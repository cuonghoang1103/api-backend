#!/usr/bin/env node
/**
 * Soạn NHÁP phần mổ xẻ, mô phỏng, nối liên tưởng, ba câu hỏi cho trang giáo trình (mục 4b) bằng Gemini (agy), rồi soát máy.
 *
 *   node scripts/soan-giao-trinh.mjs --khoa git --so 5          # nháp 5 bài chưa có, một tiến trình, lần lượt
 *   node scripts/soan-giao-trinh.mjs --khoa git --bai <slug>    # đúng một bài (soạn lại nếu còn là nháp)
 *   node scripts/soan-giao-trinh.mjs --khoa git --xem           # liệt kê bài nào có gì
 *   node scripts/soan-giao-trinh.mjs --khoa git --duyet a,b     # ĐÃ ĐỌC TAY ⇒ da-soat (máy soát trước, trượt thì không cho)
 *
 * Luật: mọi dòng log, lệnh, con số phải nằm trong bài (kiem-giao-trinh.mjs). Trượt thì gửi lỗi lại một lần; vẫn trượt thì bỏ
 * phần sai, giữ phần đúng. Kết quả LUÔN là `nhap` — trang chỉ hiện `da-soat`, mà `da-soat` chỉ do người đọc rồi gõ lệnh duyệt.
 * Bài đã `da-soat` không bao giờ bị ghi đè. Hết hạn mức (tệp cờ GEMINI_HET ghi mốc hết hạn theo giây) ⇒ dừng, lần sau chạy tiếp.
 */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { dongCuaBai, khung, kiemBai, kiemHaiNgon, motNgon } from './kiem-giao-trinh.mjs';

const MAU = /\{(le|ca|gv|tu|ai|xa|ok|nh):([^{}]*)\}/;
/** `{xa:Failed} password` ⇒ mảnh có màu. Không có dấu ⇒ để nguyên chuỗi, máy chủ tự tô. */
export function tachMau(s) {
  if (typeof s !== 'string' || !MAU.test(s)) return s;
  return s.split(/(\{(?:le|ca|gv|tu|ai|xa|ok|nh):[^{}]*\})/).filter(Boolean).map((x) => { const m = MAU.exec(x); return m && m[0] === x ? { v: m[1], t: m[2] } : { v: '', t: x }; });
}
const truong = (ds) => (ds ?? []).filter((t) => t?.t && t?.nghia).map((t) => ({ v: ['le', 'ca', 'gv', 'tu', 'ai', 'xa', 'ok', 'nh'].includes(t.v) ? t.v : '', t: String(t.t), nghia: String(t.nghia) }));

/** Trả lời của Gemini ⇒ đúng khuôn BaiSoan; phần nào hỏng khuôn thì bỏ phần đó. */
export function chuanHoa(r, ngon = 'vi') {
  const d = {};
  const cau = (r.noiLienTuong ?? []).filter((x) => x?.cau && x?.mau).slice(0, 3).map((x) => ({ cau: String(x.cau), mau: String(x.mau) }));
  if (cau.length >= 2) d.noiLienTuong = { cau };
  const muc = (r.moXe?.muc ?? []).map((m) => ({ ten: String(m.ten ?? ''), ...(m.danhSo ? { danhSo: true } : {}), ...(m.ma ? { ma: String(m.ma) } : {}), mau: tachMau(m.mau), truong: truong(m.truong) })).filter((m) => m.ten && m.mau && m.truong.length >= 2).slice(0, 4);
  if (muc.length) d.moXe = { tieuDe: r.moXe.tieuDe || (ngon === 'en' ? 'Read it piece by piece' : 'Đọc từng phần'), ...(r.moXe.gioiThieu ? { gioiThieu: r.moXe.gioiThieu } : {}), khoi: [{ kieu: 'mo-xe', muc }] };
  const mp = r.moPhong;
  if (mp?.nut?.length >= 2 && mp.nut.length <= 4 && mp.buoc?.length >= 3) {
    d.moPhong = { tieuDe: mp.tieuDe, ...(mp.gioiThieu ? { gioiThieu: mp.gioiThieu } : {}), khoi: [{
      kieu: 'buoc', nut: mp.nut.map((n) => ({ id: String(n.id), ten: String(n.ten), ...(n.phu ? { phu: String(n.phu) } : {}), ...(n.dich ? { dich: true } : {}) })),
      buoc: mp.buoc.slice(0, 12).map((b) => ({ tu: String(b.tu), den: String(b.den), nhan: String(b.nhan ?? '').slice(0, 18), ...(['duoc', 'hong'].includes(b.ketQua) ? { ketQua: b.ketQua } : {}), dong: String(b.dong ?? ''), ...(b.nhanManh ? { nhanManh: true } : {}) })),
      ...(mp.ketLuan ? { ketLuan: String(mp.ketLuan) } : {}),
    }] };
  }
  const hoi = (r.cauHoi3 ?? []).filter((q) => q?.hoi && Array.isArray(q.dapAn) && q.dapAn.length >= 3 && Number.isInteger(q.dung) && q.vi).slice(0, 3).map(({ hoi: h, dapAn, dung, vi }) => ({ hoi: h, dapAn: dapAn.map(String), dung, vi }));
  if (hoi.length >= 2) d.cauHoi3 = hoi;
  return d;
}

/** Bỏ những phần còn lỗi, giữ phần sạch. Trả lại [bản sạch, lỗi]. */
export function locSach(d, html, ngon = null) {
  const { dichTu, ...phan } = d;
  const ra = {}; const loi = [];
  for (const [k, v] of Object.entries(phan)) { const l = kiemBai({ [k]: v, dichTu }, html, ngon); if (l.length) loi.push(...l); else ra[k] = v; }
  return [ra, loi];
}
/** Hai thứ tiếng: phần nào sai ở một thứ tiếng, thiếu, hay lệch khung thì bỏ ở CẢ HAI — không để người đọc bản này thiếu thứ bản kia có. */
export function locHaiNgon(r, html) {
  const dichTu = r?.dichTu && typeof r.dichTu === 'object' ? Object.fromEntries(Object.entries(r.dichTu).filter(([a, b]) => a && typeof b === 'string').map(([a, b]) => [a.trim(), b.trim()])) : undefined;
  const [vi, l1] = locSach(chuanHoa(r?.vi ?? {}), html, 'vi');
  const [en, l2] = locSach({ ...chuanHoa(r?.en ?? {}, 'en'), ...(dichTu ? { dichTu } : {}) }, html, 'en');
  const loi = [...l1.map((x) => `[vi] ${x}`), ...l2.map((x) => `[en] ${x}`)];
  for (const k of new Set([...Object.keys(vi), ...Object.keys(en)])) {
    if (vi[k] && en[k] && khung({ [k]: vi[k] }) === khung({ [k]: en[k] })) continue;
    if (vi[k] && en[k]) loi.push(`${k}: hai thứ tiếng khác khung (số mục, số bước, đáp án đúng, màu phải y hệt nhau)`);
    delete vi[k]; delete en[k];
  }
  if (dichTu && Object.keys(en).length) en.dichTu = dichTu;
  return [Object.keys(vi).length ? { vi, en } : {}, loi];
}

const LOI_NHAC = (ten, bai, baiEn, loi) => `Bạn soạn phần minh hoạ cho một bài học lập trình bằng HAI thứ tiếng: tiếng Việt (vi) và tiếng Anh (en). CHỈ trả lời bằng MỘT khối JSON, không lời dẫn, không mở tệp nào.

Luật cứng, máy sẽ đối chiếu từng ký tự:
1. KHÔNG BỊA. Mọi dòng log, lệnh, mã, con số, địa chỉ phải chép từ bài bên dưới. Được bỏ bớt đầu, đuôi của một dòng; không được đổi, gộp hai dòng, hay thêm.
2. Bài không có thứ phù hợp cho phần nào thì để phần đó là null. Thà thiếu còn hơn gượng.
3. Câu ngắn, tiếng Việt thường ngày, đúng kỹ thuật. Không dấu gạch ngang dài, không biểu tượng cảm xúc, không khen.
4. Bản "en" viết như giáo trình của người bản ngữ: tự nhiên, ngắn, đúng thuật ngữ; KHÔNG dịch từng chữ. Không còn một chữ tiếng Việt nào. Dòng log, lệnh trong bản "en" chép từ BÀI TIẾNG ANH.
5. "vi" và "en" cùng một khung: cùng số mục, số mảnh, số bước, cùng id, cùng màu, cùng "dung", cùng thứ tự đáp án.
6. Nếu chương trình của bài in ra chữ tiếng Việt thì ở bản "en" được dịch dòng đó (giữ nguyên mọi con số, địa chỉ) và PHẢI kê vào "dichTu": {"dòng tiếng Anh": "dòng gốc y nguyên trong bài"}. Không có thì để {}.

Trả về {"vi": <khuôn>, "en": <khuôn>, "dichTu": {}}. Khuôn:
{
 "noiLienTuong": [{"cau":"một vế của liên tưởng đời thường CÓ TRONG BÀI","mau":"dòng log/lệnh/mã tương ứng trong bài"}],   // 2-3 cặp, chỉ khi bài có liên tưởng
 "moXe": {"tieuDe":"...","gioiThieu":"...","muc":[{"ten":"tên nút, tối đa 3 chữ","mau":"một mẫu 1-10 dòng chép từ bài","ma":"ngôn ngữ nếu là mã nguồn, vd sql","danhSo":false,"truong":[{"t":"mảnh nằm nguyên văn trong mau","v":"","nghia":"giải nghĩa 1-2 câu"}]}]},   // 1-4 mẫu, mỗi mẫu 2-7 mảnh
 "moPhong": {"tieuDe":"...","gioiThieu":"...","nut":[{"id":"a","ten":"tên ngắn","phu":"địa chỉ hay tên máy","dich":false}],"buoc":[{"tu":"a","den":"b","nhan":"tối đa 2 chữ","ketQua":"duoc|hong|","dong":"dòng log/lệnh/kết quả chép từ bài","nhanManh":false}],"ketLuan":"..."},   // việc diễn ra theo THỨ TỰ giữa 2-4 bên; 3-12 bước; nhanManh chỉ cho dòng đáng báo động
 "cauHoi3": [{"hoi":"...","dapAn":["...","...","..."],"dung":0,"vi":"vì sao, 1-2 câu"}]   // 3 câu kiểm tra HIỂU, không hỏi thuộc lòng, đáp án sai phải hợp lý và dài ngang đáp án đúng, "vi" không nhắc thứ tự phương án
}
Màu "v": le lệnh/chương trình, ca cờ/tên trường/cách làm, gv giá trị/con số, tu đường dẫn/địa chỉ/dịch vụ, ai người/tiến trình, xa hỏng, ok được, nh giờ/phụ. Không chắc thì để "".
${loi?.length ? `\nLần trước máy bắt được các lỗi sau, sửa hết:\n${loi.slice(0, 20).map((x) => `- ${x}`).join('\n')}\n` : ''}
BÀI: ${ten}
"""
${bai}
"""

BÀI TIẾNG ANH:
"""
${baiEn}
"""`;

const vi = (s) => (s ?? '').split('|||').pop().trim();
/** Thân bài một thứ tiếng dạng chữ, bỏ lời slide, cắt bớt cho vừa một lượt. */
function chuBai(html, ngon) {
  return dongCuaBai(motNgon(html, ngon)).filter((d) => !/^📑/.test(d)).join('\n').slice(0, 24_000);
}
const HET = process.env.GEMINI_HET || path.join(os.homedir(), 'Documents/claude-scratch-ae6/gemini-het');
const hetHanMuc = () => { try { return Number(fs.readFileSync(HET, 'utf8')) * 1000 > Date.now(); } catch { return false; } };

function goiAgy(nhac) {
  const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'soan-gt-'));
  try {
    // Thư mục trống, hộp cát, chế độ chỉ lập kế hoạch: việc này chỉ cần chữ trả về, không cần quyền gì trên máy.
    const r = spawnSync(process.env.AGY || path.join(os.homedir(), '.local/bin/agy'), ['-p', nhac, '--sandbox', '--mode', 'plan', '--print-timeout', '600s', ...(process.env.AGY_MODEL ? ['--model', process.env.AGY_MODEL] : [])], { cwd: tam, encoding: 'utf8', timeout: 660_000, maxBuffer: 16e6 });
    const ra = `${r.stdout ?? ''}`;
    if (/quota|rate limit|RESOURCE_EXHAUSTED|hết hạn mức/i.test(`${ra.slice(0, 400)} ${r.stderr ?? ''}`) && !ra.includes('{')) return { het: true };
    const i = ra.indexOf('{'); const j = ra.lastIndexOf('}');
    if (i < 0 || j < i) return { loi: 'không có JSON' };
    try { return { d: JSON.parse(ra.slice(i, j + 1)) }; } catch (e) { return { loi: `JSON hỏng: ${e.message}` }; }
  } finally { fs.rmSync(tam, { recursive: true, force: true }); }
}

async function main() {
  const a = process.argv.slice(2);
  const lay = (k) => (a.includes(k) ? a[a.indexOf(k) + 1] : null);
  const khoa = lay('--khoa');
  if (!khoa) { console.error('Cần --khoa <slug>'); process.exit(2); }
  const tepF = path.join('content/lesson-preview', `${khoa}.json`);
  const tep = fs.existsSync(tepF) ? JSON.parse(fs.readFileSync(tepF, 'utf8')) : { khoa, bai: {} };
  const ghi = () => { fs.mkdirSync(path.dirname(tepF), { recursive: true }); fs.writeFileSync(tepF, JSON.stringify(tep, null, 1)); };
  const spec = (await import(pathToFileURL(path.resolve('content/courses', `${khoa}.mjs`)).href)).default;
  const bai = spec.sections.flatMap((s) => s.lessons ?? []).filter((l) => /class="ml-en/.test(l.content ?? '') && (l.type ?? 'VIDEO').toUpperCase() !== 'QUIZ' && (l.content ?? '').length > 4000 && !/bài này sẽ dạy/i.test(l.content));

  if (a.includes('--xem')) { for (const l of bai) { const b = tep.bai[l.slug]; console.log((b?.trangThai ?? '-').padEnd(8), l.slug, b ? Object.keys(b.vi ?? {}).join(' ') : ''); } return; }
  if (lay('--duyet')) {
    let hong = 0;
    for (const s of lay('--duyet').split(',')) {
      const b = tep.bai[s]; const l = bai.find((x) => x.slug === s);
      const loi = b && l ? kiemHaiNgon(b, l.content) : ['không có bản nháp'];
      if (loi.length) { hong += 1; console.log(`✗ ${s}: ${loi.join('; ')}`); } else { b.trangThai = 'da-soat'; console.log(`✓ ${s}`); }
    }
    ghi(); process.exit(hong ? 1 : 0);
  }
  const mot = lay('--bai');
  const can = bai.filter((l) => (mot ? l.slug === mot && tep.bai[l.slug]?.trangThai !== 'da-soat' : !tep.bai[l.slug])).slice(0, mot ? 1 : Number(lay('--so') ?? 5));
  for (const l of can) {
    if (hetHanMuc()) { console.log('Gemini đang hết hạn mức, dừng ở', l.slug); break; }
    const chu = chuBai(l.content, 'vi'); const chuEn = chuBai(l.content, 'en'); let loi = null; let tot = {};
    for (let lan = 0; lan < 2; lan += 1) {
      const r = goiAgy(LOI_NHAC(vi(l.title), chu, chuEn, loi));
      if (r.het) { console.log('Gemini báo hết lượt, dừng ở', l.slug); ghi(); return; }
      if (r.loi) { loi = [r.loi]; continue; }
      const [sach, l2] = locHaiNgon(r.d, l.content);
      if (Object.keys(sach.vi ?? {}).length >= Object.keys(tot.vi ?? {}).length) tot = sach;
      if (!l2.length) { loi = null; break; }
      loi = l2;
    }
    if (Object.keys(tot).length) { tep.bai[l.slug] = { trangThai: 'nhap', ...tot }; ghi(); }
    console.log(Object.keys(tot).length ? '•' : '✗', l.slug, Object.keys(tot.vi ?? {}).join(' ') || 'không giữ được phần nào', loi?.length ? `(bỏ ${loi.length} chỗ sai)` : '');
  }
}
if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) await main();
