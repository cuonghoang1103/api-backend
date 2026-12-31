import fs from 'node:fs';
import { baiHoc } from './_tk.mjs';

const day = new URL('./', import.meta.url);
const files = fs.readdirSync(day).filter(f => f.startsWith('stats-ds-') && f.endsWith('.mjs'));
const mods = [];
for (const [i, l] of baiHoc.entries()) {
  const file = l.slug + '.mjs';
  const m = (await import(new URL(file, day))).default;
  const last = !baiHoc[i + 1]?.slug.startsWith(l.slug.split('-').slice(0, 3).join('-') + '-');
  if (m.slug !== l.slug || m.de.length !== (last ? 4 : 3)) throw Error(file);
  mods.push(m);
}
if (files.length !== mods.length) throw Error('Thừa module');
const track = {
  groupSlug: 'cuongthai', slug: 'statistics-practice', name: 'Thống kê và Khoa học dữ liệu',
  language: 'python', color: '#087E83', docsUrl: 'https://docs.python.org/3/library/statistics.html',
  status: 'PUBLISHED', level: 'BEGINNER',
  description: 'Luyện Mục 0 và Chương 1 đến 12 của khoá Thống kê và Khoa học dữ liệu. Bạn đọc số, viết hàm Python, kiểm tra báo cáo và thử lại trên máy mình. Mỗi chương kết thúc bằng một bài tổng hợp.',
  modules: mods.map(m => ({
    slug: m.slug, name: m.ten, level: /^stats-ds-(?:[3-9]|1[0-2])-/.test(m.slug) ? 'INTERMEDIATE' : 'BEGINNER',
    description: m.de.map(d => d.tieuDe.vi).join(' · '),
  })),
};
fs.writeFileSync(new URL('../_track.json', day), JSON.stringify(track, null, 2) + '\n');
console.log(mods.length + ' module · ' + mods.reduce((n, m) => n + m.de.length, 0) + ' đề');
