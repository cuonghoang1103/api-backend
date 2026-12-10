/**
 * 🖼️ Tài liệu gốc JPD113 (Nhật 1 — Bảng chữ cái + Bài 1–3, RIÊNG TƯ) — ảnh từng trang + 48 track CD + file luyện nói,
 * MÃ HOÁ rồi tải lên R2, GỘP vào danh mục chung với JPD123 (không bao giờ thay cả danh mục).
 * ─────────────────────────────────────────────────────────────────────────
 * Slide cô, bài tập, đề ôn, quiz, hướng dẫn thi nói, bài đọc, track CD Lesson 1–3: bản quyền của người khác ⇒ chỉ tài
 * khoản được phép (SACH_RIENG_USER_IDS / ADMIN / bảng cấp quyền) xem, qua `/api/v1/sach-rieng/dekiru/*`. Cùng khoá
 * `SACH_RIENG_KHOA`, cùng cách mã hoá, cùng tiền tố `rieng/sach/dekiru/` với JPD123 (tai-lieu-tai-len.mts).
 * Ảnh/âm thanh trung gian nằm NGOÀI repo.
 *
 *   npx tsx scripts/sach-rieng/jpd113-tai-len.mts --ra <thư mục tạm> [--goc <thư mục cô gửi>] [--kho] [--bo-nghe] [--lam-lai]
 *
 *   --goc      mặc định ~/Downloads/JPD113-co-1012 (cần goc/, _pdf-txt/ = bản PDF LibreOffice của ppt/doc, _track-cd/)
 *   --kho      chạy khô: chỉ đọc danh mục hiện có + dựng bản gộp + in số đếm, KHÔNG tải gì lên
 *   --bo-nghe  bỏ bước file nghe
 *
 * Track CD dùng đúng số track của đĩa (Lesson 1 = 1–16, 2 = 17–31, 3 = 32–48; JPD123 = 49–114) nên không đụng nhau.
 * File "Luyện nói Bài 1" của cô (mp3) mang số 1001 (≥ 1000 = file bổ sung, không phải track CD).
 * Cần `pdfinfo`, `pdftoppm`, `cwebp`, `ffmpeg`. CỐ Ý chạm bucket thật (tệp đã mã hoá, tiền tố rieng/sach/dekiru/).
 */
import 'dotenv/config';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { headObject, putObject } from '../../src/config/r2.js';
import { khoaTuEnv, maHoa } from '../../src/services/sachRieng/maHoa.js';
import { khoaR2, type DanhMucTaiLieu, type TaiLieuGoc } from '../../src/services/sachRieng/sachRieng.service.js';
import { demTheo, docDanhMuc, gopDanhMuc } from './_r2-rieng.mjs';

const run = promisify(execFile);
const arg = (k: string, d = '') => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1]! : d; };
const co = (k: string) => process.argv.includes(k);

const NGUON = arg('--goc', path.join(os.homedir(), 'Downloads/JPD113-co-1012'));
const GOC = path.join(NGUON, 'goc');
const PDF = path.join(NGUON, '_pdf-txt');
const RA = arg('--ra');
const KHO = co('--kho');
if (!RA) throw new Error('Thiếu --ra <thư mục tạm>');

/** Mã luyện nói Bài 1 (mp3 của cô) trong danh sách track. */
export const TRACK_LUYEN_NOI_B1 = 1001;

type Doc = Omit<TaiLieuGoc, 'soTrang'> & { pdf: string; rong: number };
const nn = (n: number) => String(n).padStart(2, '0');
/** PDF LibreOffice của một tệp ppt/doc nằm ở `_pdf-txt/<tên phẳng>.d/<tên gốc>.pdf`. */
const chuyen = (thuMuc: string, ten: string) => path.join(PDF, `${(thuMuc ? `${thuMuc}_` : '') + ten.replace(/ /g, '_')}.d`, `${ten.replace(/\.(pptx?|docx?)$/, '')}.pdf`);
const LIEN_KET_BAI: Record<number, string[]> = { 0: ['b0-'], 1: ['b1-', 's113-b1-'], 2: ['b2-', 's113-b2-'], 3: ['b3-', 's113-b3-'] };

const DS: Doc[] = [];
const them = (d: Omit<Doc, 'khoa' | 'lienKet' | 'rong'> & { lienKet?: string[]; rong?: number }) =>
  DS.push({ khoa: 'JPD113', lienKet: d.lienKet ?? (d.bai !== undefined ? LIEN_KET_BAI[d.bai] : []), rong: d.rong ?? 1100, ...d } as Doc);

// ── Bảng chữ cái (Bài 0): Slot 1–8 ────────────────────────────────────
const CHU_CAI: Array<[number, string, string]> = [
  [1, 'Slot 1.ppt', 'Tổng quan môn + Hiragana'], [2, 'Slot 2.ppt', 'Hiragana tiếp, âm đục/bán đục, chào hỏi 2'],
  [3, 'Slot 3.ppt', 'Âm ghép, âm mũi, chào hỏi 3'], [4, 'Slot 4.ppt', 'Âm dài, âm ngắt'],
  [5, 'Slot 5.pptx', 'Luyện Hiragana, chào hỏi (tiếp)'], [6, 'Slot 6 .ppt', 'Giới thiệu Katakana'],
  [7, 'Slot 7.pptx', 'Katakana (tiếp)'], [8, 'Slot 8 cs.ppt', 'Ôn Katakana: âm đục, trường âm'],
];
for (const [n, f, ten] of CHU_CAI) them({ id: `jpd113-slot-${nn(n)}`, nhom: 'jpd113-chu-cai', ten: `Slot ${n} — ${ten}`, pdf: chuyen('Bang_chu_cai', f), bai: 0, rong: 1280 });
them({ id: 'jpd113-on-chu-cai', nhom: 'jpd113-chu-cai', ten: 'Ôn tập chữ cái', pdf: chuyen('', 'On tap chu cai.doc'), bai: 0 });
them({ id: 'jpd113-on-hiragana', nhom: 'jpd113-chu-cai', ten: 'Ôn tập Hiragana cơ bản', pdf: chuyen('', 'Ôn tập Hiragana cơ bản.docx'), bai: 0 });
them({ id: 'jpd113-doc-chu-cai', nhom: 'jpd113-chu-cai', ten: 'Bài đọc — chỉ có chữ cái', pdf: chuyen('', 'Bài đọc_Chỉ có chữ cái.docx'), bai: 0 });

// ── Bài 1–3: slide từng slot + bài tập sách BT ───────────────────────
const SLOT_BAI: Array<[number, string, number, string]> = [
  [10, 'Slot 10.pptx', 1, 'Bài 1 はじめまして (mở đầu)'], [11, 'Slot 11.pptx', 1, 'Bài 1 (tiếp)'], [12, 'Slot 12.pptx', 1, 'Bài 1 (tiếp)'],
  [13, 'Slot 13 CS.pptx', 1, 'Bài 1 — 私の誕生日, luyện tập'], [14, 'Slot 14 .pptx', 1, 'Bài 1 — ôn tập'],
  [17, 'Slot 17.pptx', 2, 'Bài 2 買い物・食事 (mở đầu)'], [18, 'Slot 18.ppt', 2, 'Bài 2 (tiếp)'], [19, 'Slot 19.ppt', 2, 'Bài 2 (tiếp)'],
  [20, 'Slot 20.ppt', 2, 'Bài 2 (tiếp)'], [21, 'Slot 21.ppt', 2, 'Bài 2 (tiếp)'],
  [24, 'Slot 24.pptx', 3, 'Bài 3 スケジュール (mở đầu)'], [26, 'Slot 26.pptx', 3, 'Bài 3 (tiếp)'], [27, 'Slot 27.pptx', 3, 'Bài 3 (tiếp)'],
  [28, 'Slot 28.pptx', 3, 'Bài 3 (tiếp)'], [29, 'Slot 29.pptx', 3, 'Bài 3 — どんな毎日？ チャレンジ 5–6'],
];
for (const [n, f, b, ten] of SLOT_BAI) them({ id: `jpd113-slot-${nn(n)}`, nhom: `jpd113-bai-${b}`, ten: `Slot ${n} — ${ten}`, pdf: chuyen(`Bai_${b}`, f), bai: b, rong: 1280 });
them({ id: 'jpd113-slot-22-1', nhom: 'jpd113-bai-2', ten: 'Slot 22 (tiết 1) — Bài 2 nhà hàng, ôn tập', pdf: chuyen('Bai_2', 'Slot 22 (tiet 1).ppt'), bai: 2, rong: 1280 });
them({ id: 'jpd113-slot-22-2', nhom: 'jpd113-bai-2', ten: 'Slot 22 (tiết 2) — Chữ Hán Bài 2', pdf: chuyen('Bai_2', 'Slot 22 (tiet 2) chu Han Bai 2.pptx'), bai: 2, rong: 1280 });
for (const b of [1, 2, 3]) {
  const tv = b === 1 ? 'Bản sao của Dekiru Shokyu Sach BT Tu vung Bai 1.pdf' : `Dekiru Shokyu Sach BT Tu vung Bai ${b}.pdf`;
  them({ id: `jpd113-bt-tu-vung-${nn(b)}`, nhom: `jpd113-bai-${b}`, ten: `Sách BT — từ vựng Bài ${b}`, pdf: path.join(GOC, `Bai ${b}`, tv), bai: b });
  them({ id: `jpd113-bt-ngu-phap-${nn(b)}`, nhom: `jpd113-bai-${b}`, ten: `Sách BT — ngữ pháp Bài ${b}`, pdf: path.join(GOC, `Bai ${b}`, `Dekiru Shokyu Sach BT Ngu phap Bai ${b}.pdf`), bai: b });
}
them({ id: 'jpd113-nghe-quiz-b2', nhom: 'jpd113-bai-2', ten: '聴解クイズ 2課 — quiz nghe Bài 2', pdf: chuyen('Bai_2', '聴解クイズ2 課.docx'), bai: 2 });
// "Ôn tập bài 3.docx" có HAI bản giống hệt (gốc + trong Bai 3/, cùng md5) ⇒ một mục.
them({ id: 'jpd113-on-tap-b3', nhom: 'jpd113-bai-3', ten: 'Ôn tập Bài 3', pdf: chuyen('Bai_3', 'Ôn tập bài 3.docx'), bai: 3 });

// ── Ôn thi giữa kỳ / cuối kỳ ──────────────────────────────────────────
const ON = ['on113-', 's113-b3-07-'];
them({ id: 'jpd113-slot-30', nhom: 'jpd113-on-thi', ten: 'Slot 30 — Ôn tập tổng hợp Bài 1–3', pdf: chuyen('', 'Slot 30 On tap tong hop.pptx'), lienKet: ON, rong: 1280 });
them({ id: 'jpd113-on-tap-1-3', nhom: 'jpd113-on-thi', ten: 'Ôn tập Bài 1–3', pdf: chuyen('', 'On tap 1-3.doc'), lienKet: ON });
them({ id: 'jpd113-on-giua-ky', nhom: 'jpd113-on-thi', ten: 'Ôn tập giữa kỳ Nhật 1', pdf: chuyen('', 'Ôn tập giữa kỳ Nhật 1.doc'), lienKet: ON });
them({ id: 'jpd113-on-chu-han', nhom: 'jpd113-on-thi', ten: 'Ôn tập chữ Hán JPD113', pdf: chuyen('', 'Ôn tập chữ Hán 113.docx'), lienKet: [...ON, 'b1-kanji', 'b2-kanji', 'b3-kanji'] });
them({ id: 'jpd113-quiz-giua-ky', nhom: 'jpd113-on-thi', ten: 'Quiz ôn tập giữa kỳ JPD113', pdf: path.join(GOC, 'Quiz_On tap giua ky_JPD113.pdf'), lienKet: ON });
them({ id: 'jpd113-quiz-cuoi-ky', nhom: 'jpd113-on-thi', ten: 'Quiz ôn tập cuối kỳ JPD113', pdf: path.join(GOC, 'Quiz_Ôn tập cuối kỳ_JPD113.pdf'), lienKet: ON });

// ── Thi nói ───────────────────────────────────────────────────────────
const NOI = ['on113-noi-mau', 'on113-doc-to', 'on113-cau-truc', 's113-b3-07-'];
them({ id: 'jpd113-thi-noi-huong-dan', nhom: 'jpd113-thi-noi', ten: 'Hướng dẫn ôn thi nói JPD113 (gửi GV & SV)', pdf: path.join(GOC, '04 Hướng dẫn ôn thi (Gửi gv giảng dạy và sv) 250617.pdf'), lienKet: NOI });
them({ id: 'jpd113-thi-noi-chao-hoi', nhom: 'jpd113-thi-noi', ten: 'Câu chào hỏi — thi nói', pdf: chuyen('', 'Câu chào hỏi_Thi Nói.docx'), lienKet: [...NOI, 'b0-chao-hoi'] });
them({ id: 'jpd113-thi-noi-gioi-thieu', nhom: 'jpd113-thi-noi', ten: 'Giới thiệu bản thân', pdf: chuyen('', 'Gioi thieu ban than.docx'), lienKet: [...NOI, 'b1-noi'] });
them({ id: 'jpd113-thi-noi-bai-doc', nhom: 'jpd113-thi-noi', ten: 'Bài đọc ôn thi nói cuối kỳ', pdf: chuyen('', 'Bài đọc ôn thi nói cuối kỳ.docx'), lienKet: NOI });
them({ id: 'jpd113-doc-b1-2', nhom: 'jpd113-thi-noi', ten: 'Bài đọc có chữ Hán Bài 1–2', pdf: chuyen('', 'Bài đọc_CH bài 1,2.docx'), lienKet: [...NOI, 'b1-kanji', 'b2-kanji'] });
// "New words list - Dekiru Nihongo Beginner.pdf" giống hệt bản JPD123 (cùng md5) ⇒ đã có ở mục `tu-moi-dekiru`, không chép lại.

const coSan = async (f: string) => { try { return (await stat(f)).size > 0; } catch { return false; } };
async function dong<T>(ds: T[], n: number, f: (x: T, i: number) => Promise<void>) {
  let i = 0;
  await Promise.all(Array.from({ length: n }, async () => { while (i < ds.length) { const k = i++; await f(ds[k]!, k); } }));
}

async function main() {
  const khoa = khoaTuEnv();
  if (!khoa) throw new Error('Thiếu SACH_RIENG_KHOA trong .env');
  const goiLen = async (key: string, du: Buffer) => putObject(key, maHoa(du, khoa), 'application/octet-stream', 'private, no-store');
  await mkdir(path.join(RA, 'tam'), { recursive: true });

  // 0. Danh mục hiện có (JPD123…) — đọc hỏng thì DỪNG, không bao giờ ghi đè lên thứ không đọc được.
  const cu = await docDanhMuc(khoaR2.taiLieuDanhMuc, khoa);
  await writeFile(path.join(RA, 'danh-muc-truoc.json'), JSON.stringify(cu, null, 1));
  const tongTrang = (d: DanhMucTaiLieu) => d.taiLieu.reduce((a, x) => a + x.soTrang, 0);
  console.log(`• danh mục TRƯỚC: ${cu.taiLieu.length} tài liệu · ${tongTrang(cu)} trang · ${cu.track.length} track · ${cu.lienNgoai.length} link`);
  console.log(`  theo môn: ${demTheo(cu.taiLieu, (d) => d.khoa ?? 'JPD123(cũ)')}`);

  const ids = DS.map((d) => d.id);
  if (new Set(ids).size !== ids.length) throw new Error('id tài liệu trùng');

  // 1. Ảnh trang từng tài liệu.
  const taiLieu: TaiLieuGoc[] = [];
  for (const d of DS) {
    if (!(await coSan(d.pdf))) throw new Error(`Không thấy tệp: ${d.pdf}`);
    const { stdout } = await run('pdfinfo', [d.pdf]);
    const soTrang = Number(/Pages:\s+(\d+)/.exec(stdout)?.[1]);
    if (!soTrang) throw new Error(`Không đọc được số trang: ${d.pdf}`);
    const { pdf, rong, ...muc } = d;
    taiLieu.push({ ...muc, soTrang });
    if (KHO) continue;
    const thuMuc = path.join(RA, 'anh', d.id);
    await mkdir(thuMuc, { recursive: true });
    let moi = 0;
    await dong(Array.from({ length: soTrang }, (_, k) => k + 1), 6, async (p) => {
      const key = khoaR2.taiLieu(d.id, p);
      if (!co('--lam-lai') && await headObject(key)) return;
      const tam = path.join(RA, 'tam', `${d.id}-${p}`);
      const webp = path.join(thuMuc, `p-${String(p).padStart(3, '0')}.webp`);
      await run('pdftoppm', ['-f', String(p), '-l', String(p), '-scale-to-x', String(rong), '-scale-to-y', '-1', '-png', '-singlefile', pdf, tam]);
      await run('cwebp', ['-quiet', '-q', '72', `${tam}.png`, '-o', webp]);
      await rm(`${tam}.png`, { force: true });
      await goiLen(key, await readFile(webp));
      moi++;
    });
    console.log(`✓ ${d.id}: ${soTrang} trang (${moi} mới)`);
  }

  // 2. File nghe: wma/mp3 → m4a (AAC mono 80k, như JPD123) rồi mã hoá.
  const tracks: number[] = [];
  if (!co('--bo-nghe')) {
    const am: Array<[number, string]> = [];
    for (const L of [1, 2, 3]) {
      const thu = path.join(NGUON, '_track-cd', `Lesson ${L}`);
      for (const f of (await readdir(thu)).filter((x) => x.endsWith('.wma')).sort()) am.push([Number(/Track\s*(\d+)/.exec(f)![1]), path.join(thu, f)]);
    }
    am.push([TRACK_LUYEN_NOI_B1, path.join(GOC, 'Luyen noi_Bai 1.mp3')]);
    const so = am.map(([n]) => n);
    if (so.filter((n) => n < 1000).join(',') !== Array.from({ length: 48 }, (_, k) => k + 1).join(',')) throw new Error(`Track CD không đủ 1–48: ${so.join(',')}`);
    for (const [n, f] of am) {
      tracks.push(n);
      if (KHO) continue;
      const key = khoaR2.amNghe(n);
      if (!co('--lam-lai') && await headObject(key)) continue;
      const m4a = path.join(RA, 'tam', `t${n}.m4a`);
      await run('ffmpeg', ['-loglevel', 'error', '-y', '-i', f, '-vn', '-ac', '1', '-c:a', 'aac', '-b:a', '80k', m4a]);
      await goiLen(key, await readFile(m4a));
      await rm(m4a, { force: true });
    }
    console.log(`✓ file nghe: ${tracks.length} (${tracks.filter((n) => n < 1000).length} track CD + ${tracks.filter((n) => n >= 1000).length} bổ sung)`);
  }

  // 3. Gộp danh mục (giữ mọi mục JPD123) rồi ghi.
  const gop = gopDanhMuc(cu, { taiLieu, lienNgoai: [], track: tracks });
  const cuJpd123 = cu.taiLieu.filter((d) => (d.khoa ?? 'JPD123') === 'JPD123');
  const sauJpd123 = gop.taiLieu.filter((d) => (d.khoa ?? 'JPD123') === 'JPD123');
  if (JSON.stringify(cuJpd123) !== JSON.stringify(sauJpd123)) throw new Error('Mục JPD123 bị đổi sau khi gộp — dừng.');
  await writeFile(path.join(RA, 'danh-muc-sau.json'), JSON.stringify(gop, null, 1));
  console.log(`• danh mục SAU: ${gop.taiLieu.length} tài liệu · ${tongTrang(gop)} trang · ${gop.track.length} track · ${gop.lienNgoai.length} link`);
  console.log(`  theo môn: ${demTheo(gop.taiLieu, (d) => d.khoa ?? 'JPD123(cũ)')} · JPD123 giữ nguyên ${sauJpd123.length}/${cuJpd123.length}`);
  console.log(`  JPD113 mới: ${taiLieu.length} tài liệu · ${taiLieu.reduce((a, x) => a + x.soTrang, 0)} trang · theo nhóm ${demTheo(taiLieu, (d) => d.nhom)}`);
  if (KHO) { console.log('(chạy khô — không ghi danh mục)'); return; }
  await goiLen(khoaR2.taiLieuDanhMuc, Buffer.from(JSON.stringify(gop)));
  console.log('✓ đã ghi danh mục gộp');
  await rm(path.join(RA, 'tam'), { recursive: true, force: true });
}
main().then(() => process.exit(0)).catch((e) => { console.error('❌', e.message); process.exit(1); });
