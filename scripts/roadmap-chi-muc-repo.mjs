/**
 * Chỉ mục bài học từ NGUỒN trong repo (content/courses, content/academy, content/course-videos) — bổ sung cho
 * roadmap-chi-muc-bai.mjs: từ 12/2026 API công khai giấu nội dung bài với khách (chỉ 2 bài đầu học thử) nên đọc API không
 * biết bài nào còn là khung "đang soạn".
 *   node scripts/roadmap-chi-muc-repo.mjs --ra <tệp.jsonl>
 * Mỗi dòng một bài: khoa, bai, ma, academy, chuong, en, vi, loai, moTa, deMuc[], doDai (ký tự phần tiếng Việt), mo, khung, soCau,
 * videoVi (có bài giảng tự làm), videoYt.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const i = process.argv.indexOf('--ra');
if (i < 0) { console.error('cần --ra <tệp.jsonl>'); process.exit(1); }
const RA = process.argv[i + 1];

const tron = (h) => String(h || '').replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<svg[\s\S]*?<\/svg>/gi, ' ')
  .replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
const tach = (s) => { const [en, vi] = String(s || '').split('|||'); return { en: (en || '').trim(), vi: (vi ?? en ?? '').trim() }; };
const nap = async (f) => (await import(pathToFileURL(f))).default;

const video = new Map();
for (const f of fs.readdirSync(path.join(R, 'content/course-videos'))) {
  if (!f.endsWith('.mjs') || f.startsWith('_')) continue;
  const m = await nap(path.join(R, 'content/course-videos', f));
  for (const [bai, v] of Object.entries(m?.lessons ?? {})) video.set(`${m.courseSlug}/${bai}`, { vi: !!(v.vi || v.en), yt: !!v.yt });
}
const out = [];
for (const [dir, academy] of [['content/courses', false], ['content/academy', true]]) {
  for (const f of fs.readdirSync(path.join(R, dir)).sort()) {
    if (!f.endsWith('.mjs') || f.startsWith('_')) continue;
    const m = await nap(path.join(R, dir, f));
    const c = m?.course ?? m ?? {}, t = tach(c.title);
    for (const s of m?.sections ?? []) for (const l of s.lessons ?? []) {
      const x = tach(l.title), h = String(l.content || ''), k = h.indexOf('class="ml-vi"'), phan = k >= 0 ? h.slice(k) : h, chu = tron(phan);
      const v = video.get(`${c.slug}/${l.slug}`);
      out.push({
        khoa: c.slug ?? null, khoaTen: t.vi || t.en, ma: c.courseCode || c.code || f.replace('.mjs', ''), academy, chuong: tach(s.title).vi, bai: l.slug,
        en: x.en, vi: x.vi, loai: l.type || 'VIDEO', moTa: tron(tach(l.description).vi).slice(0, 300),
        deMuc: [...phan.matchAll(/<h[23][^>]*>([\s\S]*?)<\/h[23]>/gi)].map((g) => tron(g[1])).filter(Boolean).slice(0, 30),
        doDai: chu.length, mo: chu.slice(0, 300), khung: /Đang soạn|đang được biên soạn/i.test(chu.slice(0, 900)) && chu.length < 2600,
        soCau: l.quiz?.questions?.length || 0, videoVi: !!v?.vi, videoYt: !!v?.yt,
      });
    }
  }
}
fs.writeFileSync(RA, out.map((x) => JSON.stringify(x, (_k, v) => (typeof v === 'string' ? v.toWellFormed() : v))).join('\n'));
console.log(`✓ ${out.length} bài · ${out.filter((x) => x.khung && !x.videoVi).length} bài còn khung ⇒ ${RA}`);
