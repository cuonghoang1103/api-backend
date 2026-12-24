/** Dựng _track.json của agents-practice từ các module: CODELAB_PY=<python 3.13+> node content/codelab/agents-practice/nguon/_dung-track.mjs */
import fs from 'node:fs';

const day = new URL('./', import.meta.url);
const mods = [];
for (const f of fs.readdirSync(day).filter((x) => /^agt-.*\.mjs$/.test(x))) mods.push((await import(new URL(f, day))).default);
const khoa = (await import(new URL('../../../courses/ai-agents.mjs', day))).default;
const thuTu = khoa.sections.flatMap((s) => s.lessons.map((l) => l.slug));
for (const m of mods) if (!thuTu.includes(m.slug)) throw new Error(`module ${m.slug}: khoá không có bài này`);
mods.sort((a, b) => thuTu.indexOf(a.slug) - thuTu.indexOf(b.slug));
const track = {
  groupSlug: 'cuongthai', slug: 'agents-practice', name: 'AI Agents: bài luyện chấm thật', language: 'python', color: '#0EA5E9',
  docsUrl: 'https://modelcontextprotocol.io', status: 'PUBLISHED', level: 'INTERMEDIATE',
  description: 'Bộ luyện đi kèm khoá AI Agents. Mỗi đề là một mẩu của agent viết bằng Python: đọc câu trả lời của mô hình, đạp phanh, dựng cửa, chấm hai điểm, chạy tiếp sau khi sập. Mô hình trong đề đều là mô hình giả, chấm ngay trong trình duyệt. Không cần cài gì, không tốn tiền.',
  modules: mods.map((m) => ({ slug: m.slug, name: m.ten, level: Number(m.ten.split('.')[0]) < 3 ? 'BEGINNER' : Number(m.ten.split('.')[0]) < 9 ? 'INTERMEDIATE' : 'ADVANCED', description: `Luyện: ${m.de.map((d) => d.tieuDe.vi).join(' · ')}` })),
};
fs.writeFileSync(new URL('../_track.json', day), `${JSON.stringify(track, null, 2)}\n`);
console.log(`${mods.length} module · ${mods.reduce((n, m) => n + m.de.length, 0)} đề`);
