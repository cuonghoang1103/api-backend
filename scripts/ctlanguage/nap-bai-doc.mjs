/**
 * NẠP BÀI ĐỌC ba tiếng từ content/ctlanguage/bai-doc vào `lang_reading_articles`. Chạy lại bao nhiêu lần cũng được.
 *
 *   node scripts/ctlanguage/nap-bai-doc.mjs                      # XEM THỬ, không ghi gì
 *   node scripts/ctlanguage/nap-bai-doc.mjs --ghi                # ghi; bản cũ lưu ra tệp sao lưu trước khi ghi
 *   node scripts/ctlanguage/nap-bai-doc.mjs --hoan-tac <tệp>     # xem thử hoàn tác; thêm --ghi để trả lại thật
 *   --tieng en|zh|ja   chỉ một tiếng      --sao-luu <thư mục>   nơi để tệp sao lưu (mặc định: thư mục đang đứng)
 *   --ep               đè cả bài đã có người sửa tay (vẫn có sao lưu)
 *
 * Khớp theo tiếng + tựa. Bài cũ giữ nguyên id, thứ tự, tựa (tiến độ gắn theo id); bài mới xếp nối đuôi. KHÔNG BAO GIỜ XOÁ:
 * hoàn tác trả bài cũ về bản trước, còn bài mới thì in id để người quản trị tự xoá nếu muốn.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { Prisma, PrismaClient } from '@prisma/client';
import 'dotenv/config';
import { CAC_TIENG, bamDong, dauCua, docBanGoc, docKho, goiBai, quyetDinh } from './baiDocGoi.mjs';

const args = process.argv.slice(2);
const sau = (co) => { const i = args.indexOf(co); return i < 0 ? null : args[i + 1] ?? ''; };
const GHI = args.includes('--ghi'), EP = args.includes('--ep');
const tieng = sau('--tieng'), hoanTac = sau('--hoan-tac');
const la = args.filter((a, i) => a.startsWith('--') ? !['--ghi', '--ep', '--tieng', '--hoan-tac', '--sao-luu'].includes(a) : !['--tieng', '--hoan-tac', '--sao-luu'].includes(args[i - 1]));
if (la.length || hoanTac === '' || (tieng !== null && !CAC_TIENG.includes(tieng))) { console.error('Tham số không hiểu:', la.join(' ') || args.join(' ')); process.exit(2); }

const COT = { id: true, title: true, level: true, content: true, translation: true, questions: true };
const prisma = new PrismaClient();

async function nap() {
  const goc = docBanGoc();
  const sua = [], them = [];
  const dem = { them: 0, sua: 0, giong: 0, boQua: 0 };
  for (const nn of tieng ? [tieng] : CAC_TIENG) {
    const lang = await prisma.language.findUnique({ where: { code: nn }, select: { id: true } });
    if (!lang) { console.log(`[${nn}] chưa có ngôn ngữ này trong CSDL, bỏ qua`); continue; }
    let order = ((await prisma.langReadingArticle.aggregate({ where: { languageId: lang.id }, _max: { order: true } }))._max.order ?? -1) + 1;
    for (const b of docKho(nn)) {
      const co = await prisma.langReadingArticle.findMany({ where: { languageId: lang.id, title: b.tua }, select: COT, orderBy: { id: 'asc' } });
      if (co.length > 1) { dem.boQua++; console.log(`[${nn}] ${b.cap} ${b.tua}: có ${co.length} bài trùng tựa (id ${co.map((x) => x.id).join(', ')}), KHÔNG đụng`); continue; }
      const q = quyetDinh(co[0], goiBai(b), goc[nn]?.[b.tua], EP);
      dem[q.viec]++;
      if (q.viec === 'them') them.push({ languageId: lang.id, order: order++, images: [], ...q.data });
      if (q.viec === 'sua') sua.push({ cu: co[0], data: q.data });
      const ghiChu = [q.giuBai && 'nội dung đã có người sửa, giữ nguyên', q.giuHoi && 'câu hỏi đã có người sửa, giữ nguyên'].filter(Boolean).join('; ');
      console.log(`[${nn}] ${b.cap} ${b.tua}: ${{ them: 'THÊM', sua: `CẬP NHẬT #${co[0]?.id} (${Object.keys(q.data).join(', ')})`, giong: `đã đúng #${co[0]?.id}`, boQua: `BỎ QUA #${co[0]?.id}` }[q.viec]}${ghiChu ? ` · ${ghiChu}` : ''}`);
    }
  }
  console.log(`Tổng: thêm ${dem.them}, cập nhật ${dem.sua}, đã đúng ${dem.giong}, bỏ qua ${dem.boQua}.`);
  if (!GHI) { console.log('XEM THỬ, chưa ghi gì. Thêm --ghi để ghi.'); return; }
  if (!sua.length && !them.length) return;

  const tep = path.resolve(sau('--sao-luu') || '.', `sao-luu-bai-doc-${new Date().toISOString().replace(/[:.]/g, '-')}.json`);
  const luu = { luc: new Date().toISOString(), sua: sua.map((s) => ({ cu: s.cu, bamMoi: bamDong({ ...s.cu, ...s.data }) })), them: [] };
  writeFileSync(tep, JSON.stringify(luu, null, 1), { flag: 'wx' });
  const kq = await prisma.$transaction([
    ...sua.map((s) => prisma.langReadingArticle.update({ where: { id: s.cu.id }, data: s.data, select: { id: true } })),
    ...them.map((data) => prisma.langReadingArticle.create({ data, select: { id: true, title: true } })),
  ]);
  luu.them = kq.slice(sua.length);
  writeFileSync(tep, JSON.stringify(luu, null, 1));
  console.log(`ĐÃ GHI. Bản trước khi ghi: ${tep}\nHoàn tác: node scripts/ctlanguage/nap-bai-doc.mjs --hoan-tac "${tep}" --ghi`);
}

async function traLai() {
  const luu = JSON.parse(readFileSync(hoanTac, 'utf8'));
  const viec = [];
  for (const { cu, bamMoi } of luu.sua) {
    const nay = await prisma.langReadingArticle.findUnique({ where: { id: cu.id }, select: COT });
    if (!nay) { console.log(`#${cu.id} ${cu.title}: không còn trong CSDL`); continue; }
    if (!EP && bamDong(nay).join() !== bamMoi.join()) { console.log(`#${cu.id} ${cu.title}: đã đổi sau lần nạp đó, KHÔNG đụng${dauCua(nay.content) ? '' : ' (không còn dấu của script)'}`); continue; }
    console.log(`#${cu.id} ${cu.title}: trả về bản cũ`);
    const { id, title: _t, ...data } = cu;
    // Cột Json rỗng: Prisma cần DbNull, không nhận null trần.
    for (const k of ['content', 'translation', 'questions']) if (data[k] === null) data[k] = Prisma.DbNull;
    viec.push(prisma.langReadingArticle.update({ where: { id }, data, select: { id: true } }));
  }
  if (luu.them.length) console.log(`Bài mới của lần nạp đó vẫn còn, xoá tay ở trang quản trị nếu muốn: ${luu.them.map((x) => `#${x.id} ${x.title}`).join(' · ')}`);
  if (!GHI) { console.log('XEM THỬ, chưa ghi gì. Thêm --ghi để trả lại thật.'); return; }
  await prisma.$transaction(viec);
  console.log(`Đã trả lại ${viec.length} bài.`);
}

try { await (hoanTac ? traLai() : nap()); } finally { await prisma.$disconnect(); }
