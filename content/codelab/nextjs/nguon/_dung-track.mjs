/** Dựng _track.json: node content/codelab/nextjs/nguon/_dung-track.mjs. Track `nextjs` đã có trong CSDL ⇒ chỉ thêm module mới, nối sau module cũ. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const NGUON = path.dirname(fileURLToPath(import.meta.url));
const mods = [];
for (const f of fs.readdirSync(NGUON).filter((x) => x.endsWith('.mjs') && !x.startsWith('_')).sort()) mods.push((await import(pathToFileURL(path.join(NGUON, f)).href)).default);
const en = (t) => (typeof t === 'string' ? t : t.en);
fs.writeFileSync(path.join(NGUON, '..', '_track.json'), JSON.stringify({
  groupSlug: 'cuongthai', slug: 'nextjs', name: 'Next.js', language: 'typescript', color: '#111827',
  docsUrl: 'https://nextjs.org/docs', status: 'PUBLISHED', level: 'BEGINNER',
  modules: mods.map((m) => ({ slug: m.slug, name: m.ten, level: 'INTERMEDIATE', description: `Luyện: ${m.de.map((d) => en(d.tieuDe)).join(' · ')}` })),
}, null, 2) + '\n');
console.log(`✓ _track.json: ${mods.length} module`);
