// Đếm đoạn chữ ở vế tiếng Anh của thân bài còn là tiếng Việt, theo khoá. Bỏ mã, output, chuỗi trong ngoặc kép (dữ liệu mẫu), tên riêng.
//   node scripts/quiz-viet-lai/dem-en-con-viet.mjs [--ds tep.json]   ⇒ bảng Markdown ra màn hình; --ds ghi cả danh sách đoạn để dịch.
import { readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { doanEn } from './doan-en.mjs';

const GOC = path.resolve(import.meta.dirname, '../..', 'content');
const VI = /[ăâđêôơưàáạảãèéẹẻẽìíịỉĩòóọỏõùúụủũỳýỵỷỹấầẩẫậắằẳẵặếềểễệốồổỗộớờởỡợứừửữự]/i;
// Chữ có dấu chỉ tiếng Việt mới có, hoặc từ Việt quen thuộc: để phiên âm Trung (mèimei, cípái) không bị tính.
const CHAC = /[ăđơưạảẹẻẽịỉĩọỏụủũỵỷỹấầẩẫậắằẳẵặếềểễệốồổỗộớờởỡợứừửữự]|(?<!\p{L})(?:và|là|làm|có|không|này|thì|mà|của|một|vào|cách|còn|bài)(?!\p{L})/iu;
/** Loại: 'slide' (chú thích ảnh slide) · 'the' (thẻ liên kết, nguồn) · 'khung' (đề cương bài chưa soạn) · 'than' (câu chữ của bài). null = không phải tiếng Việt. */
export function laDoanViet(chu) {
  if (/^\s*VI:/.test(chu)) return false; // bài cố ý đặt cả hai thứ tiếng
  const s = chu.replace(/&[a-z#0-9]+;/gi, ' ').replace(/`[^`]*`|"[^"]*"|“[^”]*”|'[^']{2,}'/g, ' ');
  const ngoai = s.replace(/\([^()]*\)/g, ' '); // "FIN (kết thúc)": thuật ngữ Anh kèm nghĩa Việt trong ngoặc là có chủ đích
  if (/\p{L}/u.test(ngoai) && !VI.test(ngoai)) return false;
  if (!CHAC.test(s)) return false;
  const tu = s.match(/\p{L}+/gu) || [];
  const viet = tu.filter((w) => VI.test(w));
  const thuong = viet.filter((w) => w === w.toLowerCase()); // tên riêng viết hoa thì bỏ
  if (!thuong.length || viet.length / tu.length < 0.3) return false;
  return thuong.length >= 2 || tu.length <= 4;
}
const loai = (html, vt, bai) => {
  if (/· Coming soon</.test(html)) return 'khung';
  const truoc = html.slice(Math.max(0, vt - 120), vt);
  return /class="chu-thich">[^<]*$/.test(truoc) ? 'slide' : /class="(?:lc|lz)-[a-z]+">[^<]*$/.test(truoc) || /class="lien-ket/.test(truoc) ? 'the' : 'than';
};

const bang = []; const ds = [];
for (const a of ['courses', 'academy']) for (const f of readdirSync(path.join(GOC, a)).filter((x) => x.endsWith('.mjs'))) {
  const m = await import(pathToFileURL(path.join(GOC, a, f)).href); const spec = m.default ?? m;
  const r = { khoa: `${a}/${f.slice(0, -4)}`, slide: 0, the: 0, khung: 0, than: 0, bai: 0, rieng: new Set() };
  for (const s of spec.sections || spec.course?.sections || []) for (const l of s.lessons || []) {
    if (typeof l.content !== 'string') continue; let co = 0;
    for (const [vt, chu] of doanEn(l.content)) if (laDoanViet(chu)) { const k = loai(l.content, vt); r[k]++; co++; r.rieng.add(chu.trim()); ds.push([r.khoa, l.slug, k, chu.trim()]); }
    if (co) r.bai++;
  }
  const tong = r.slide + r.the + r.khung + r.than; if (tong) bang.push({ ...r, tong });
}
bang.sort((x, y) => y.tong - x.tong);
const cong = (k) => bang.reduce((t, r) => t + r[k], 0);
console.log('| Khoá | Tổng | Câu chữ của bài | Chú thích slide | Thẻ liên kết, nguồn | Đề cương bài chưa soạn | Đoạn khác nhau | Số bài |\n|---|---|---|---|---|---|---|---|');
for (const r of bang) console.log(`| ${r.khoa} | ${r.tong} | ${r.than} | ${r.slide} | ${r.the} | ${r.khung} | ${r.rieng.size} | ${r.bai} |`);
console.log(`| **Cộng (${bang.length} khoá)** | **${cong('tong')}** | ${cong('than')} | ${cong('slide')} | ${cong('the')} | ${cong('khung')} | ${bang.reduce((t, r) => t + r.rieng.size, 0)} | ${cong('bai')} |`);
const i = process.argv.indexOf('--ds'); if (i > 0) writeFileSync(process.argv[i + 1], JSON.stringify(ds, null, 1));
