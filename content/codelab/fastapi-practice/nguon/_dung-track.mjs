import fs from 'node:fs';
import khoa from '../../../courses/fastapi.mjs';
import { check } from './_ruff.mjs';

const day = new URL('./', import.meta.url);
const mods = [];
for (const f of fs.readdirSync(day).filter(x => /^fa-.*\.mjs$/.test(x))) {
  const m = (await import(new URL(f, day))).default;
  if (f !== m.slug + '.mjs') throw new Error('Sai tên module ' + f);
  mods.push(m);
}
const thuTu = khoa.sections.slice(0, 8).flatMap(s => s.lessons.map(l => l.slug)).filter(s => !s.endsWith('-quiz'));
for (const slug of thuTu) {
  const m = mods.find(x => x.slug === slug);
  const so = slug.endsWith('-lab') || slug.startsWith('fa-0-8-') || slug.startsWith('fa-0-9-') ? 2 : 4;
  if (m?.de.length !== so) throw new Error(slug + ' cần ' + so + ' đề');
}
for (const m of mods) if (!thuTu.includes(m.slug)) throw new Error('Bài ngoài phạm vi ' + m.slug);
mods.sort((a, b) => thuTu.indexOf(a.slug) - thuTu.indexOf(b.slug));
check(mods);
const track = {
  groupSlug: 'cuongthai', slug: 'fastapi-practice', name: 'FastAPI: bài luyện chấm thật',
  language: 'python', color: '#009688', docsUrl: 'https://fastapi.tiangolo.com', status: 'PUBLISHED', level: 'BEGINNER',
  description: 'Luyện cùng khoá FastAPI từ Mục 0 đến Chương 7. Đọc mã, đoán câu trả lời, viết API và sửa lỗi. Máy chấm gọi ứng dụng ngay trong trình duyệt bằng Python. Bạn có thể tải mã về để chạy lại trong VS Code.',
  modules: mods.map(m => ({
    slug: m.slug, name: m.ten, level: m.slug.endsWith('-lab') ? 'INTERMEDIATE' : 'BEGINNER',
    description: m.de.map(d => d.tieuDe.vi).join(' · '),
  })),
};
fs.writeFileSync(new URL('../_track.json', day), JSON.stringify(track, null, 2) + '\n');
console.log(mods.length + ' module · ' + mods.reduce((n, m) => n + m.de.length, 0) + ' đề');
