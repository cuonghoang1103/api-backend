// Kiểm kê khai hình minh hoạ bài học + lộ trình (22/12/2026): content/lesson-images/<khoá>.json, content/roadmap-images/<slug>.json.
//   node scripts/hinh/kiem-hinh-bai.mjs [--mang]     --mang: gọi HEAD từng ảnh (200, image/webp, bản 1600 < 200 KB)
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const GOC = path.resolve(import.meta.dirname, '../..');
const MANG = process.argv.includes('--mang');
// Cùng quy tắc slug với scripts/course-seed.mjs
const slugify = (t) => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[đĐ]/g, 'd').toLowerCase().trim().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-');
let loi = 0, tong = 0;
const bao = (s) => { loi++; console.error('✗', s); };
const urls = [];

for (const [thu, tien] of [['lesson-images', 'lesson-hinh'], ['roadmap-images', 'roadmap-hinh']]) {
  const dir = path.join(GOC, 'content', thu);
  for (const f of existsSync(dir) ? readdirSync(dir).filter((x) => x.endsWith('.json')).sort() : []) {
    const khoa = f.slice(0, -5);
    const K = JSON.parse(readFileSync(path.join(dir, f), 'utf8'));
    let hopLe = null;
    if (thu === 'lesson-images') {
      const tep = ['courses', 'academy'].map((d) => path.join(GOC, 'content', d, `${khoa}.mjs`)).find((p) => existsSync(p));
      if (!tep) { bao(`${thu}/${f}: không có khoá này`); continue; }
      const spec = (await import(pathToFileURL(tep).href)).default;
      hopLe = new Set((spec.sections || []).flatMap((s) => (s.lessons || []).map((l) => l.slug || slugify(l.title))));
    }
    for (const [slug, h] of Object.entries(K)) {
      tong++;
      if (hopLe && !hopLe.has(slug)) bao(`${khoa}/${slug}: không có bài này`);
      for (const c of ['url', 'url800', 'rong', 'cao', 'loiNhac', 'bamMoTa']) if (!h[c]) bao(`${khoa}/${slug}: thiếu ${c}`);
      for (const c of ['alt', 'chuThich']) for (const n of ['vi', 'en']) if (!h[c]?.[n]) bao(`${khoa}/${slug}: thiếu ${c}.${n}`);
      for (const c of ['url', 'url800']) {
        if (!h[c]?.startsWith(`https://media.cuongthai.com/${tien}/${khoa}/`)) bao(`${khoa}/${slug}: ${c} sai chỗ`);
        urls.push([`${khoa}/${slug}`, h[c], c === 'url' ? 200_000 : 100_000]);
      }
    }
    console.log(`${thu}/${khoa}: ${Object.keys(K).length}${hopLe ? ` / ${hopLe.size} bài` : ''}`);
  }
}
if (MANG) {
  const viec = async () => {
    for (let x = urls.pop(); x; x = urls.pop()) {
      const r = await fetch(x[1], { method: 'HEAD' }).catch(() => null);
      if (r?.status !== 200 || !/webp/.test(r.headers.get('content-type') || '')) bao(`${x[0]}: ${r?.status ?? 'không nối được'} ${x[1]}`);
      else if (Number(r.headers.get('content-length')) > x[2]) bao(`${x[0]}: nặng ${r.headers.get('content-length')} B`);
    }
  };
  await Promise.all(Array.from({ length: 8 }, viec));
}
console.log(loi ? `✗ ${loi} lỗi / ${tong} hình` : `✓ ${tong} hình đạt`);
process.exit(loi ? 1 : 0);
