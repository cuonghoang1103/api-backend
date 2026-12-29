/**
 * Khung chung của nap-bai-doc.mjs, nap-bai-nghe.mjs và nap-hoi-dap.mjs. Mặc định XEM THỬ; chỉ `--ghi` mới đụng CSDL.
 *   --chi-tiet          in từng chỗ khác nhau trước → sau      --tieng en|zh|ja    chỉ một tiếng
 *   --ghi               ghi; bản cũ lưu ra tệp trước khi ghi   --sao-luu <thư mục> nơi để tệp sao lưu (mặc định: thư mục đang đứng)
 *   --hoan-tac <tệp>    xem thử hoàn tác; thêm --ghi để làm thật
 *   --ep                đè cả bài đã có người sửa tay (vẫn có sao lưu)
 * Khớp theo tiếng + tựa (hỏi đáp không có tựa nên khớp theo câu hỏi: `khoa`). Bài cũ giữ id, thứ tự, tựa (tiến độ gắn theo id); bài mới xếp nối đuôi. KHÔNG BAO GIỜ XOÁ: hoàn tác trả
 * bài cũ về bản trước, còn bài mới thì in id để người quản trị tự xoá nếu muốn.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { Prisma, PrismaClient } from '@prisma/client';
import 'dotenv/config';

export const CAC_TIENG = ['en', 'zh', 'ja'];

const chuTron = (x) => (x ?? '').toString().replace(/<\/p>/g, '\n').replace(/<[^>]*>/g, '').trim();
const tachDong = (x) => chuTron(x).split(/\n+|(?<=[。！？])|(?<=[.!?]["”]?)\s+/).map((s) => s.trim()).filter(Boolean);
/** Các dòng khác nhau giữa bản đang có và bản sẽ ghi, cho mắt người đọc. */
export function khacNhau(cu, moi) {
  const ra = [];
  for (const [cot, v] of Object.entries(moi)) {
    const c = cu[cot];
    if (cot === 'questions') {
      ra.push(`câu hỏi: ${c?.length ?? 0} câu → ${v?.length ?? 0} câu, có lựa chọn ${c?.filter((q) => q.options).length ?? 0} → ${v?.filter((q) => q.options).length ?? 0}, có lời giải ${c?.filter((q) => q.explanation).length ?? 0} → ${v?.filter((q) => q.explanation).length ?? 0}`);
    } else if (cot === 'content' || cot === 'transcript' || cot === 'translation' || cot === 'answer' || cot === 'meaningVi') {
      const a = tachDong(c), b = tachDong(v), sa = new Set(a), sb = new Set(b);
      const mat = a.filter((x) => !sb.has(x)), them = b.filter((x) => !sa.has(x));
      if (!mat.length && !them.length) ra.push(`${cot}: chữ không đổi${cot === 'content' ? ', thêm phần soạn (tựa Việt, cách đọc, bảng từ)' : ''}`);
      else ra.push(`${cot}:`, ...mat.map((x) => `  - ${x}`), ...them.map((x) => `  + ${x}`));
    } else ra.push(`${cot}: ${c ?? '(trống)'} → ${v}`);
  }
  return ra;
}

/** @param {{ten:string, lenh:string, bang:string, cot:string[], cotJson:string[], docKho:(nn:string)=>any[], goi:(b:any)=>any, bamDong:(d:any)=>string[], quyetDinh:Function, banGoc:()=>any, macDinh?:object, khoa?:string}} o */
export async function chayNap(o) {
  const args = process.argv.slice(2);
  const CO = ['--ghi', '--ep', '--chi-tiet'], CO_GT = ['--tieng', '--hoan-tac', '--sao-luu'];
  const sau = (co) => { const i = args.indexOf(co); return i < 0 ? null : args[i + 1] ?? ''; };
  const [GHI, EP, CHI_TIET] = CO.map((c) => args.includes(c));
  const [tieng, hoanTac, saoLuu] = CO_GT.map(sau);
  const la = args.filter((a, i) => !CO.includes(a) && !CO_GT.includes(a) && !CO_GT.includes(args[i - 1]));
  if (la.length || hoanTac === '' || saoLuu === '' || (tieng !== null && !CAC_TIENG.includes(tieng))) { console.error('Tham số không hiểu:', la.join(' ') || args.join(' ')); process.exit(2); }

  const KHOA = o.khoa ?? 'title';
  const COT = Object.fromEntries(['id', KHOA, ...o.cot].map((c) => [c, true]));
  const prisma = new PrismaClient();
  const bang = prisma[o.bang];

  async function nap() {
    const goc = o.banGoc();
    const sua = [], them = [], dem = { them: 0, sua: 0, giong: 0, boQua: 0 }, cham = new Set();
    for (const nn of tieng ? [tieng] : CAC_TIENG) {
      const lang = await prisma.language.findUnique({ where: { code: nn }, select: { id: true } });
      if (!lang) { console.log(`[${nn}] chưa có ngôn ngữ này trong CSDL, bỏ qua`); continue; }
      const truoc = await bang.count({ where: { languageId: lang.id } });
      const demThem = dem.them;
      let order = ((await bang.aggregate({ where: { languageId: lang.id }, _max: { order: true } }))._max.order ?? -1) + 1;
      for (const b of o.docKho(nn)) {
        const co = await bang.findMany({ where: { languageId: lang.id, [KHOA]: b.tua }, select: COT, orderBy: { id: 'asc' } });
        if (co.length > 1) { dem.boQua++; console.log(`[${nn}] ${b.cap} ${b.tua}: có ${co.length} bài trùng tựa (id ${co.map((x) => x.id).join(', ')}), KHÔNG đụng`); continue; }
        const q = o.quyetDinh(co[0], o.goi(b), goc[nn]?.[b.tua], EP);
        dem[q.viec]++;
        if (q.viec === 'them') them.push({ ...o.macDinh, languageId: lang.id, order: order++, ...q.data });
        if (q.viec === 'sua') { sua.push({ cu: co[0], data: q.data }); Object.keys(q.data).forEach((k) => cham.add(k)); }
        const ghiChu = [q.giuBai && 'nội dung đã có người sửa, giữ nguyên', q.giuHoi && 'câu hỏi đã có người sửa, giữ nguyên'].filter(Boolean).join('; ');
        console.log(`[${nn}] ${b.cap} ${b.tua}: ${{ them: 'THÊM', sua: `CẬP NHẬT #${co[0]?.id} (${Object.keys(q.data).join(', ')})`, giong: `đã đúng #${co[0]?.id}`, boQua: `BỎ QUA #${co[0]?.id}` }[q.viec]}${ghiChu ? ` · ${ghiChu}` : ''}`);
        if (CHI_TIET && q.viec === 'sua') for (const d of khacNhau(co[0], q.data)) console.log(`      ${d}`);
      }
      console.log(`[${nn}] số ${o.ten}: đang có ${truoc}, sau khi ghi ${truoc + dem.them - demThem}`);
    }
    console.log(`Tổng: thêm ${dem.them}, cập nhật ${dem.sua}${cham.size ? ` (cột ${[...cham].join(', ')})` : ''}, đã đúng ${dem.giong}, bỏ qua ${dem.boQua}.`);
    if (!GHI) { console.log('XEM THỬ, chưa ghi gì. Thêm --ghi để ghi.'); return; }
    if (!sua.length && !them.length) return;

    const tep = path.resolve(saoLuu || '.', `sao-luu-${o.lenh}-${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
    const luu = { bang: o.bang, luc: new Date().toISOString(), sua: sua.map((s) => ({ cu: s.cu, bamMoi: o.bamDong({ ...s.cu, ...s.data }) })), them: [] };
    writeFileSync(tep, JSON.stringify(luu, null, 1), { flag: 'wx' });
    const kq = await prisma.$transaction([
      ...sua.map((s) => bang.update({ where: { id: s.cu.id }, data: s.data, select: { id: true } })),
      ...them.map((data) => bang.create({ data, select: { id: true, [KHOA]: true } })),
    ]);
    luu.them = kq.slice(sua.length);
    writeFileSync(tep, JSON.stringify(luu, null, 1));
    console.log(`ĐÃ GHI. Bản trước khi ghi: ${tep}\nHoàn tác: node scripts/ctlanguage/${o.lenh}.mjs --hoan-tac "${tep}" --ghi`);
  }

  async function traLai() {
    const luu = JSON.parse(readFileSync(hoanTac, 'utf8'));
    if (luu.bang && luu.bang !== o.bang) { console.error(`Tệp này là bản sao lưu của bảng ${luu.bang}, không phải ${o.bang}.`); process.exitCode = 2; return; }
    const viec = [];
    for (const { cu, bamMoi } of luu.sua) {
      const nay = await bang.findUnique({ where: { id: cu.id }, select: COT });
      if (!nay) { console.log(`#${cu.id} ${cu[KHOA]}: không còn trong CSDL`); continue; }
      if (!EP && o.bamDong(nay).join() !== bamMoi.join()) { console.log(`#${cu.id} ${cu[KHOA]}: đã đổi sau lần nạp đó, KHÔNG đụng`); continue; }
      console.log(`#${cu.id} ${cu[KHOA]}: trả về bản cũ`);
      const data = Object.fromEntries(o.cot.map((k) => [k, cu[k]]));
      // Cột Json rỗng: Prisma cần DbNull, không nhận null trần.
      for (const k of o.cotJson) if (data[k] === null) data[k] = Prisma.DbNull;
      viec.push({ where: { id: cu.id }, data });
    }
    if (luu.them.length) console.log(`Bài mới của lần nạp đó vẫn còn, xoá tay ở trang quản trị nếu muốn: ${luu.them.map((x) => `#${x.id} ${x[KHOA]}`).join(' · ')}`);
    if (!GHI) { console.log(`XEM THỬ, sẽ trả lại ${viec.length} bài. Thêm --ghi để làm thật.`); return; }
    await prisma.$transaction(viec.map((v) => bang.update({ ...v, select: { id: true } })));
    console.log(`Đã trả lại ${viec.length} bài.`);
  }

  try { await (hoanTac ? traLai() : nap()); } finally { await prisma.$disconnect(); }
}
