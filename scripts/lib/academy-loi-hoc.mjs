/**
 * LỐI HỌC cho các buổi FLM chưa có bài giảng riêng: thay câu "sẽ bổ sung sau" bằng link tới bài trên web đã dạy đúng nội dung buổi đó.
 * Dữ liệu: content/academy/_loi-hoc/<MÃ>.mjs. Tên bài lấy từ chính khoá đích nên không chép tay (khoá đổi tên bài thì ở đây đổi theo).
 * Khối này KHÔNG phải bài giảng: buổi vẫn tính là "chưa soạn" (services/khoaDaSoan.ts đếm từ 4.000 byte), test chặn không cho vượt ngưỡng.
 * Bài đích không còn ⇒ bỏ link đó (không để link chết); scripts/loi-hoc.test.mjs báo đỏ trước khi phát hành.
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const NOTE = /<div class="ml-en"><div class="note-ct">📝 Detailed lecture and 🎬 video for this session: coming later\.[^<]*<\/div><\/div>\s*<div class="ml-vi"><div class="note-ct">📝 Bài giảng chi tiết và 🎬 video cho buổi này: sẽ bổ sung sau\.[^<]*<\/div><\/div>/;
const tach = (s) => { const [en, vi] = String(s).split('|||'); return [en.trim(), (vi ?? en).trim()]; };
const thoat = (s) => s.replace(/&(?![a-z#0-9]+;)/gi, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** slug khoá → { ten, bai: Map(slug bài → tiêu đề) }; quét tên tệp một lần, chỉ nạp khoá được trỏ tới. */
export async function napKhoaDich(goc, slugs) {
  const ra = new Map(); const can = new Set(slugs);
  for (const thu of ['academy', 'courses']) {
    const d = path.join(goc, thu); if (!fs.existsSync(d)) continue;
    for (const f of fs.readdirSync(d)) {
      if (!f.endsWith('.mjs') || f.startsWith('_') || !can.size) continue;
      const p = path.join(d, f); const s = fs.readFileSync(p, 'utf8');
      const trung = [...can].find((x) => new RegExp(`slug['"]?\\s*:\\s*['"]${x}['"]`).test(s)); if (!trung) continue;
      const spec = (await import(pathToFileURL(p).href)).default;
      if ((spec.course?.slug ?? spec.slug) !== trung) continue;
      const bai = new Map(); for (const c of spec.sections || spec.course.sections || []) for (const l of c.lessons || []) bai.set(l.slug, l.title);
      ra.set(trung, { ten: spec.course.title, bai }); can.delete(trung);
    }
  }
  return ra;
}

export async function docLoiHoc(dir, ma) {
  const f = path.join(dir, '_loi-hoc', `${ma}.mjs`);
  return fs.existsSync(f) ? (await import(pathToFileURL(f).href)).default : null;
}

/** Có ghi chú (lab, JavaFX, Hibernate kiểu cũ…) = web KHÔNG dạy trọn buổi ⇒ câu mở đầu nói đúng như vậy, không nói "dạy cùng nội dung". */
const MO = {
  du: ['No lecture here yet. These lessons teach the same content, in this order:', 'Buổi này chưa có bài giảng riêng. Các bài sau dạy cùng nội dung, học theo thứ tự:'],
  phan: ['No lecture here yet. These lessons help with part of this session:', 'Buổi này chưa có bài giảng riêng. Các bài sau giúp một phần của buổi:'],
};
const khoi = (links, ghiChu, i) => `<div class="ml-${i ? 'vi' : 'en'}"><h3>${i ? 'Học buổi này ở đâu' : 'Where to study this session'}</h3>
<p>${MO[ghiChu ? 'phan' : 'du'][i]}</p>
<ol>${links.map(([khoa, bai, tenKhoa, tenBai]) => `<li><a href="/courses/${khoa}/learn?lessonSlug=${bai}">${thoat(tach(tenBai)[i])}</a> (${thoat(tach(tenKhoa)[i])})</li>`).join('')}</ol>${ghiChu ? `\n<p>${thoat(tach(ghiChu)[i])}</p>` : ''}</div>`;

/** Trả sections mới (không sửa bản gốc). */
export async function ganLoiHoc(sections, dir, ma) {
  const loi = await docLoiHoc(dir, ma); if (!loi) return sections;
  const dich = await napKhoaDich(path.dirname(dir), new Set(loi.flatMap(([, b]) => b.map((x) => x.split('/')[0]))));
  const theoBuoi = new Map(loi.map(([n, b, g]) => [n, [b, g]]));
  return sections.map((s) => ({ ...s, lessons: (s.lessons || []).map((l) => {
    const m = /-flm-b(\d+)$/.exec(l.slug || ''); const muc = m && theoBuoi.get(Number(m[1])); if (!muc || !NOTE.test(l.content || '')) return l;
    const links = muc[0].map((x) => { const [k, b] = x.split('/'); const d = dich.get(k); return d?.bai.has(b) ? [k, b, d.ten, d.bai.get(b)] : null; }).filter(Boolean);
    return links.length ? { ...l, content: l.content.replace(NOTE, () => `${khoi(links, muc[1], 0)}\n${khoi(links, muc[1], 1)}`) } : l;
  }) }));
}
