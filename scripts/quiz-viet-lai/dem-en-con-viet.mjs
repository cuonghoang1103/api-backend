// Đếm đoạn chữ người đọc bản tiếng Anh còn thấy bằng tiếng Việt, theo khoá: trong khối ml-en VÀ ngoài cả hai khối. Bỏ mã, output, chuỗi trong ngoặc kép (dữ liệu mẫu), tên riêng.
// Đoạn CỐ Ý để tiếng Việt (bảng MIEN bên dưới, mỗi nhóm có lý do) đếm riêng, không tính vào số còn phải dịch.
//   node scripts/quiz-viet-lai/dem-en-con-viet.mjs [--ds tep.json]   ⇒ bảng Markdown ra màn hình; --ds ghi cả danh sách đoạn để dịch.
import { readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { doanEn } from './doan-en.mjs';

const GOC = path.resolve(import.meta.dirname, '../..', 'content');
const VI = /[ăâđêôơưàáạảãèéẹẻẽìíịỉĩòóọỏõùúụủũỳýỵỷỹấầẩẫậắằẳẵặếềểễệốồổỗộớờởỡợứừửữự]/i;
// Chữ có dấu chỉ tiếng Việt mới có, hoặc từ Việt quen thuộc: để phiên âm Trung (mèimei, cípái) không bị tính.
const CHAC = /[ăđơưạảẹẻẽịỉĩọỏụủũỵỷỹấầẩẫậắằẳẵặếềểễệốồổỗộớờởỡợứừửữự]|(?<!\p{L})(?:và|là|làm|có|không|này|thì|mà|của|một|vào|cách|còn|bài)(?!\p{L})/iu;
/** Loại: 'ngoai' (đứng ngoài hai khối ngôn ngữ của bài song ngữ) · 'don' (bài không chia khối, chỉ có một thứ tiếng) · 'slide' (chú thích ảnh slide) · 'the' (thẻ liên kết, nguồn) · 'khung' (đề cương bài chưa soạn) · 'than' (câu chữ của bài). null = không phải tiếng Việt. */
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

/** Tiêu đề cột và hàng tiêu đề của ô bảng đang chứa vị trí vt; ngoài bảng ⇒ rỗng. */
function oBang(h, vt) {
  const b = h.lastIndexOf('<table', vt); if (b < 0 || h.lastIndexOf('</table', vt) > b) return { cot: '', dau: [] };
  const sach = (x) => x.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').trim();
  const dau = [...(h.slice(b, h.indexOf('</table', vt)).match(/<tr[^>]*>([^]*?)<\/tr>/)?.[1] ?? '').matchAll(/<t[hd][^>]*>([^]*?)(?=<\/t[hd]>)/g)].map((m) => sach(m[1]));
  const cot = [...h.slice(h.lastIndexOf('<tr', vt), vt).matchAll(/<t[hd][\s>]/g)].length - 1;
  return { cot: dau[cot] ?? '', dau };
}
const COT_NGHIA = /^(?:in vietnamese|vietnamese|short vi meaning|tiếng việt|chủ đề \(việt\)|vietnamese meaning|meaning \(vietnamese\)|câu hỏi \(dịch\)|quy tắc nghiệp vụ \(tiếng việt\)|nghĩa|translation)$/i;
/** Danh sách miễn: [mã, lý do, phép thử]. c = { khoa, slug, html, vt, chu, truoc, sau, cot, dau, ma }. */
export const MIEN = [
  ['nghĩa', 'cột nghĩa tiếng Việt của bảng thuật ngữ, bảng từ "Key terms (EN – VI)", cột dịch đề cương FLM: người đọc bản tiếng Anh cần đúng cột đó', (c) => COT_NGHIA.test(c.cot) || (c.khoa === 'courses/web-foundations' && /class="v">(?:(?!<\/span>)[^])*$/.test(c.truoc))],
  ['dạy tiếng', 'tên thanh điệu, tiểu từ, cặp từ tập đọc của bài luyện giọng (nang-cap-ban-than chương 8); cột phiên âm kiểu Việt của bài phát âm tiếng Anh', (c) => (c.khoa === 'courses/nang-cap-ban-than' && /^ncbt-8-/.test(c.slug) && !/class="lc-/.test(c.truoc.slice(-24))) || /^say it like$/i.test(c.cot)],
  ['dữ liệu mẫu', 'giá trị trong CSDL/kết quả truy vấn (tên phòng ban, món, sản phẩm), mẫu tài liệu dự án có tiêu đề hai thứ tiếng, chuỗi giao diện chép đúng từ mã của bài', (c) => (c.khoa === 'academy/DBI202' && c.dau.length > 0 && !VI.test(c.dau.join(' '))) || (c.khoa === 'courses/agile-teamwork' && c.dau.length > 1 && c.dau.filter((x) => / \/ /.test(x)).length >= c.dau.length / 2) || (c.chu.includes(' ') && c.ma.includes(c.chu) && /<(?:t[dh]|em)[^>]*>$/.test(c.truoc))],
  ['từ được giảng', 'từ tiếng Việt đặt trong <em> rồi giải nghĩa ngay sau: "<em>tắt</em> = off", "<em>đặt lịch</em> (booking)"', (c) => (/<em>$/.test(c.truoc) && /^<\/em>\s*[=(]/.test(c.sau)) || (/<\/em>\s*$/.test(c.truoc) && /^= /.test(c.chu))],
  ['trích nguyên văn', 'câu gốc tiếng Việt của thầy, ghi rõ "Original (Vietnamese)" và có bản dịch ngay cạnh', (c) => /Original \(Vietnamese\)(?:(?!<\/blockquote>)[^])*$/.test(c.html.slice(Math.max(0, c.vt - 900), c.vt))],
  ['tên riêng', 'tên môn chép nguyên văn FLM; tên mục của trang /projects/labflow-ai, trang chỉ có bản tiếng Việt', (c) => /^value \(flm\)$/i.test(c.cot) || /href="\/projects\/labflow-ai"[^>]*>$/.test(c.truoc)],
];

const bang = []; const ds = []; const mien = Object.fromEntries(MIEN.map(([m]) => [m, 0]));
for (const a of ['courses', 'academy']) for (const f of readdirSync(path.join(GOC, a)).filter((x) => x.endsWith('.mjs'))) {
  const m = await import(pathToFileURL(path.join(GOC, a, f)).href); const spec = m.default ?? m;
  const r = { khoa: `${a}/${f.slice(0, -4)}`, slide: 0, the: 0, khung: 0, than: 0, ngoai: 0, don: 0, mien: 0, bai: 0, rieng: new Set() };
  for (const s of spec.sections || spec.course?.sections || []) for (const l of s.lessons || []) {
    if (typeof l.content !== 'string') continue; let co = 0; let ma = null;
    const html = l.content; const songNgu = /ml-(?:en|vi)\b/.test(html);
    const xet = (vt, chu, ngoai) => {
      if (!laDoanViet(chu)) return;
      ma ??= [...html.matchAll(/<pre[^]*?<\/pre>/g)].map((x) => x[0]).join('\n'); const goc = loai(html, vt); const k = !ngoai || goc === 'khung' ? goc : songNgu ? 'ngoai' : 'don';
      const vtChu = vt + chu.search(/\S/); const c = { khoa: r.khoa, slug: l.slug, html, vt, chu: chu.trim(), truoc: html.slice(Math.max(0, vt - 160), vtChu), sau: html.slice(vt + chu.length, vt + chu.length + 40), ma, ...oBang(html, vt) };
      const ly = k !== 'khung' && MIEN.find(([, , f]) => f(c))?.[0]; if (ly) { r.mien++; mien[ly]++; return; }
      r[k]++; co++; r.rieng.add(chu.trim()); ds.push([r.khoa, l.slug, k, chu.trim()]);
    };
    for (const [vt, chu] of doanEn(html)) xet(vt, chu, false);
    for (const [vt, chu] of doanEn(html, { ngoai: true })) xet(vt, chu, true);
    if (co) r.bai++;
  }
  const tong = r.slide + r.the + r.khung + r.than + r.ngoai + r.don; if (tong || r.mien) bang.push({ ...r, tong });
}
bang.sort((x, y) => y.tong - x.tong);
const cong = (k) => bang.reduce((t, r) => t + r[k], 0);
console.log('| Khoá | Tổng | Câu chữ của bài | Chú thích slide | Thẻ liên kết, nguồn | Đề cương bài chưa soạn | Ngoài hai khối | Bài một thứ tiếng | Đoạn khác nhau | Số bài | Cố ý để tiếng Việt |\n|---|---|---|---|---|---|---|---|---|---|---|');
for (const r of bang) console.log(`| ${r.khoa} | ${r.tong} | ${r.than} | ${r.slide} | ${r.the} | ${r.khung} | ${r.ngoai} | ${r.don} | ${r.rieng.size} | ${r.bai} | ${r.mien} |`);
console.log(`| **Cộng (${bang.length} khoá)** | **${cong('tong')}** | ${cong('than')} | ${cong('slide')} | ${cong('the')} | ${cong('khung')} | ${cong('ngoai')} | ${cong('don')} | ${bang.reduce((t, r) => t + r.rieng.size, 0)} | ${cong('bai')} | ${cong('mien')} |`);
console.log('\n| Nhóm cố ý để tiếng Việt | Đoạn | Lý do |\n|---|---|---|'); for (const [m, l] of MIEN) console.log(`| ${m} | ${mien[m]} | ${l.replace(/</g, '&lt;')} |`);
const i = process.argv.indexOf('--ds'); if (i > 0) writeFileSync(process.argv[i + 1], JSON.stringify(ds, null, 1));
