/**
 * Rà MỌI khoá Courses và môn Academy: số chương có trùng, có lùi, hai ngôn ngữ có khớp không, và số bài các nơi có cùng một phép
 * đếm không (WEB-66). Dùng đúng hàm trang web dùng: frontend/src/lib/danhSoChuong.ts.
 *
 *   npx tsx scripts/courses-ra-so-chuong.mjs            # nội dung trong repo
 *   npx tsx scripts/courses-ra-so-chuong.mjs --web      # khoá đang chạy trên web (API công khai, chỉ đọc)
 * Thoát 1 khi có khoá trùng số chương hoặc lệch số bài.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { ganMuc0Flm } from './lib/academy-muc0-flm.mjs';
import { danhSoChuong, demBai, viTriBai } from '../frontend/src/lib/danhSoChuong.ts';

const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tach = (t, nn) => { const [en, vi] = String(t ?? '').split('|||'); return (nn === 'vi' && vi ? vi : en).trim(); };

/** Các chỗ sai của một khoá. `chuong` = [{ title, lessons: [{ id, slug, lessonType }] }]. */
export function soatKhoa(chuong, tongGhi) {
  const loi = []; const ra = {};
  for (const nn of ['en', 'vi']) {
    const ds = danhSoChuong(chuong.map((c) => ({ ten: tach(c.title, nn), bai: c.lessons })), nn); ra[nn] = ds;
    const dem = new Map(); ds.forEach((x) => { if (x.so != null) dem.set(x.nhan.toLowerCase(), (dem.get(x.nhan.toLowerCase()) ?? 0) + 1); });
    for (const [k, n] of dem) if (n > 1) loi.push(`trùng "${k}" ${n} lần (${nn})`);
    const so = ds.filter((x) => x.so != null).map((x) => [x.nhan.replace(/\s*\d.*$/, ''), parseInt(x.so, 10), x.nhan]);
    so.forEach((x, i) => { const truoc = so.slice(0, i).reverse().find((y) => y[0] === x[0]); if (truoc && truoc[1] > x[1]) loi.push(`"${x[2]}" đứng sau "${truoc[2]}" (${nn})`); });
  }
  ra.en.forEach((x, i) => { if (x.so !== ra.vi[i].so) loi.push(`chương thứ ${i + 1}: bản Anh "${x.nhan}", bản Việt "${ra.vi[i].nhan}"`); });
  const phang = chuong.flatMap((c) => c.lessons ?? []).map((l, i) => ({ ...l, id: l.id ?? i + 1 }));
  const tong = demBai(phang); const cuoi = [...phang].reverse().map((l) => viTriBai(phang, l.id)).find(Boolean);
  if (tong && (cuoi?.thu !== tong || cuoi?.tong !== tong)) loi.push(`vị trí bài cuối ${cuoi?.thu}/${cuoi?.tong}, mục lục đếm ${tong}`);
  if (tongGhi != null && tongGhi !== tong) loi.push(`totalLessons ghi ${tongGhi}, đếm thật ${tong}`);
  return loi;
}

export async function docRepo() {
  const ra = []; const hong = [];
  for (const thu of ['courses', 'academy']) {
    const d = path.join(GOC, 'content', thu); if (!fs.existsSync(d)) continue;
    for (const f of fs.readdirSync(d).filter((x) => x.endsWith('.mjs') && !x.startsWith('_') && !x.includes('.test.')).sort()) {
      // Môn Academy: ghép Mục 0 và khoá FLM như lúc seed, không thì cái rà khác cái lên web.
      let m; try { m = await import(pathToFileURL(path.join(d, f)).href); if (thu === 'academy' && m.default?.course) m = { default: await ganMuc0Flm(m.default, path.join(d, f)) }; } catch (e) { hong.push(`${thu}/${f}: ${e.message.split('\n')[0].slice(0, 140)}`); continue; }
      const c = [m.default, m.default?.course, m.course, m].find((x) => Array.isArray(x?.sections));
      if (c) ra.push({ ten: `${thu}/${f}`, chuong: c.sections.map((s) => ({ title: s.title, lessons: s.lessons ?? [] })) });
      else hong.push(`${thu}/${f}: không có danh sách chương ở mức trên cùng`);
    }
  }
  return { ra, hong };
}

async function docWeb(goc) {
  const lay = async (u) => { const r = await fetch(`${goc}/api/v1${u}`, { headers: { 'user-agent': 'courses-ra-so-chuong' } }); if (!r.ok) throw new Error(`HTTP ${r.status}`); return (await r.json()).data; };
  const hong = []; const ra = new Map(); const nghi = (ms) => new Promise((ok) => setTimeout(ok, ms));
  const them = (c) => ra.set(c.slug, { ten: c.courseCode ? `${c.courseCode} (${c.slug})` : c.slug, tong: c.soBaiDuKien != null ? null : c.totalLessons, chuong: c.sections ?? [] });
  for (const ky of await lay('/academy/semesters')) { try { (await lay(`/courses/semester/${ky.id}`)).forEach(them); } catch (e) { hong.push(`kỳ ${ky.name}: ${e.message}`); } await nghi(1000); }      // Academy: mỗi kỳ một lời gọi, có sẵn chương và bài
  for (const { slug } of await lay('/courses?limit=100')) {
    if (ra.has(slug)) continue;
    try { them(await lay(`/courses/${encodeURIComponent(slug)}`)); } catch (e) { hong.push(`${slug}: ${e.message}`); }
    await nghi(300);
  }
  return { ra: [...ra.values()], hong };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const web = process.argv.includes('--web');
  const { ra, hong } = web ? await docWeb('https://cuongthai.com') : await docRepo();
  let sai = 0; const haiBo = [];
  for (const k of ra) { const loi = soatKhoa(k.chuong, k.tong ?? null); if (danhSoChuong(k.chuong.map((c) => ({ ten: tach(c.title, 'en'), bai: c.lessons })), 'en').some((x) => x.nhan === 'Further study')) haiBo.push(k.ten.replace(/^academy\/|\.mjs$/g, '')); if (loi.length) { sai += 1; console.log(`✗ ${k.ten}\n${loi.map((l) => `    ${l}`).join('\n')}`); } }
  if (haiBo.length) console.log(`\nCó hai bộ chương cùng đếm từ 1, bộ sau hiện nhãn "Học thêm", không mang số (${haiBo.length}): ${haiBo.join(' ')}`);
  if (hong.length) console.log(`\nKhông đọc được ${hong.length}:\n${hong.slice(0, 40).map((x) => `  ${x}`).join('\n')}`);
  console.log(`\n${ra.length} khoá · SAI ${sai} · không đọc được ${hong.length} (${web ? 'web đang chạy' : 'repo'})`);
  process.exit(sai ? 1 : 0);
}
