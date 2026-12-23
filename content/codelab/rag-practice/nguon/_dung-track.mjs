/** Dựng _track.json của rag-practice từ các module: CODELAB_PY=<python 3.13+> node content/codelab/rag-practice/nguon/_dung-track.mjs */
import fs from 'node:fs';

const day = new URL('./', import.meta.url);
const mods = [];
for (const f of fs.readdirSync(day).filter((x) => /^rag-.*\.mjs$/.test(x))) mods.push((await import(new URL(f, day))).default);
const khoa = (await import(new URL('../../../courses/rag-vector-search.mjs', day))).default;
const thuTu = khoa.sections.flatMap((s) => s.lessons.map((l) => l.slug));
for (const m of mods) if (!thuTu.includes(m.slug)) throw new Error(`module ${m.slug}: khoá không có bài này`);
mods.sort((a, b) => thuTu.indexOf(a.slug) - thuTu.indexOf(b.slug));
const track = {
  groupSlug: 'cuongthai', slug: 'rag-practice', name: 'RAG & Vector Search: bài luyện chấm thật', language: 'sql', color: '#8B5CF6',
  docsUrl: 'https://github.com/pgvector/pgvector', status: 'PUBLISHED', level: 'INTERMEDIATE',
  description: 'Bộ luyện đi kèm khoá RAG, Embeddings & Vector Search, trên kho quy định bịa của công ty Sao Mai. Đề SQL chạy trên PostgreSQL có pgvector, đề Python chạy bằng Python thật, tất cả ngay trong trình duyệt. Không cần cài gì, không gọi mô hình nào.',
  modules: mods.map((m) => ({ slug: m.slug, name: m.ten, level: Number(m.ten.split('.')[0]) < 3 ? 'BEGINNER' : Number(m.ten.split('.')[0]) < 9 ? 'INTERMEDIATE' : 'ADVANCED', description: `Luyện: ${m.de.map((d) => d.tieuDe.vi).join(' · ')}` })),
};
fs.writeFileSync(new URL('../_track.json', day), `${JSON.stringify(track, null, 2)}\n`);
console.log(`${mods.length} module · ${mods.reduce((n, m) => n + m.de.length, 0)} đề`);
