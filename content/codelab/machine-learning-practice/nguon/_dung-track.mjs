import fs from 'node:fs';
import { baiHoc } from './_ml.mjs';

const day = new URL('./', import.meta.url);
const files = fs.readdirSync(day).filter(f => f.startsWith('ml-') && f.endsWith('.mjs'));
const mods = [];
for (const [i, l] of baiHoc.entries()) {
  const file = l.slug + '.mjs';
  const m = (await import(new URL(file, day))).default;
  const last = !baiHoc[i + 1]?.slug.startsWith(l.slug.split('-').slice(0, 2).join('-') + '-');
  if (m.slug !== l.slug || m.de.length !== (last ? 4 : 3)) throw Error(file);
  mods.push(m);
}
if (files.length !== mods.length) throw Error('Thừa module');
const track = {
  groupSlug: 'cuongthai', slug: 'machine-learning-practice', name: 'Machine Learning Fundamentals',
  language: 'python', color: '#087E83', docsUrl: 'https://scikit-learn.org/stable/user_guide.html',
  status: 'PUBLISHED', level: 'BEGINNER',
  description: 'Luyện Chương 5 đến 8 và Chương 10 của khoá Machine Learning Fundamentals. Bạn chia dữ liệu, huấn luyện mô hình và kiểm tra điểm số trên những ca mới bằng Python và scikit-learn.',
  modules: mods.map(m => ({
    slug: m.slug, name: m.ten, level: /^ml-(?:[6-8]|10)-/.test(m.slug) ? 'INTERMEDIATE' : 'BEGINNER',
    description: m.de.map(d => d.tieuDe.vi).join(' · '),
  })),
};
fs.writeFileSync(new URL('../_track.json', day), JSON.stringify(track, null, 2) + '\n');
console.log(mods.length + ' module · ' + mods.reduce((n, m) => n + m.de.length, 0) + ' đề');
