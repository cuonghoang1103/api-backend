import fs from 'node:fs';
import { baiHoc } from './_mml.mjs';

const day = new URL('./', import.meta.url);
const files = fs.readdirSync(day).filter(f => f.startsWith('math-ml-') && f.endsWith('.mjs'));
const mods = [];
// Bài mở đầu và cài đặt có ít việc viết mã hơn các bài còn lại.
const rieng = { 'math-ml-0-8-bat-dau-tai-day': 2, 'math-ml-0-9-bat-dau-hoc-xong': 2, 'math-ml-0-1-cai-dat': 2,
  // Bài 0.2 giữ 4 đề cũ. Sáu bài gốc có 3 đề mỗi bài, kể cả Gốc 6.
  'math-ml-0-2-neu-da-hoc-ml': 4,
  // Chương 12 là chương ôn: mỗi bài 1–2 đề.
  'math-ml-12-1-doc-paper': 2, 'math-ml-12-2-phong-van': 2, 'math-ml-12-3-hoc-tiep': 2 };
const chuong = l => l?.slug.split('-')[2];
const thieu = process.argv.includes('--dang-soan'); // cho phép dựng khi mới xong vài chương
for (const [i, l] of baiHoc.entries()) {
  if (thieu && !files.includes(l.slug + '.mjs')) continue;
  const m = (await import(new URL(l.slug + '.mjs', day))).default;
  const cuoi = chuong(l) !== '0' && chuong(baiHoc[i + 1]) !== chuong(l);
  if (m.slug !== l.slug || m.de.length !== (rieng[l.slug] ?? (cuoi ? 4 : 3))) throw Error(l.slug + ': ' + m.de.length + ' đề');
  mods.push(m);
}
if (files.length !== mods.length) throw Error('Thừa module');
const track = {
  groupSlug: 'cuongthai', slug: 'math-for-ml-practice', name: 'Math for Machine Learning',
  language: 'python', color: '#5B4BC4', docsUrl: 'https://numpy.org/doc/stable/user/absolute_beginners.html',
  status: 'PUBLISHED', level: 'BEGINNER',
  description: 'Luyện trọn khoá Toán cho Machine Learning. Sáu bài lấy lại gốc toán bắt đầu từ số âm, phân số, luỹ thừa, toạ độ, công thức và độ dốc. Sau đó bạn dùng vài dòng Python để học cộng dồn, logarit, vector, ma trận, SVD, đạo hàm, lan truyền ngược, gradient descent, xác suất, entropy, attention và sai số của số thực, rồi ghép lại thành một dự án phát hiện bất thường.',
  modules: mods.map(m => ({
    slug: m.slug, name: m.ten, level: /^math-ml-([4-9]|1\d)-/.test(m.slug) ? 'INTERMEDIATE' : 'BEGINNER',
    description: m.de.map(d => d.tieuDe.vi).join(' · '),
  })),
};
fs.writeFileSync(new URL('../_track.json', day), JSON.stringify(track, null, 2) + '\n');

// Kết quả ghi xấp xỉ ('~') tính riêng khi soạn: so với con số bộ xuất vừa ghi vào JSON.
const so = s => JSON.parse(s.replace(/\(/g, '[').replace(/,?\)/g, ']').replace(/True/g, 'true').replace(/False/g, 'false').replace(/None/g, 'null').replace(/'/g, '"'));
const gan = (a, b) => (Array.isArray(a) ? Array.isArray(b) && a.length === b.length && a.every((x, i) => gan(x, b[i]))
  : a && typeof a === 'object' ? !!b && gan(Object.keys(a), Object.keys(b)) && gan(Object.values(a), Object.values(b))
  : typeof a === 'number' ? Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(b)) : a === b);
let dem = 0, lech = 0;
for (const m of mods) {
  const tep = new URL(`../math-for-ml-practice__${m.slug}.json`, day);
  if (!fs.existsSync(tep)) continue;
  const js = JSON.parse(fs.readFileSync(tep, 'utf8')).exercises;
  for (const d of m.de) for (const [goi, mong] of d.gan) {
    const k = js.find(e => e.title === d.tieuDe.en)?.testsJson.kiem.find(x => x.goi === goi); dem++;
    if (!k || !gan(so(mong), so(k.mongDoi))) { lech++; console.log(`✗ ${m.slug} ${goi}: ghi ${mong}, JSON ${k?.mongDoi}`); }
  }
}
console.log(`${mods.length} module · ${mods.reduce((n, m) => n + m.de.length, 0)} đề · ${dem - lech}/${dem} ca ghi xấp xỉ khớp JSON`);
process.exit(lech ? 1 : 0);
