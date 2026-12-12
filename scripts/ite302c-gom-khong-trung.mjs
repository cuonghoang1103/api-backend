import fs from 'fs';
const dec = s => s.replace(/&#39;|&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
const chuan = s => dec(String(s).replace(/<[^>]+>/g, ' ')).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const enOf = p => { const m = [...String(p).matchAll(/<div class="ml-en">([\s\S]*?)<\/div>/g)].map(x => x[1]).filter(t => !/Seen in/.test(t)); return chuan(m.length ? m.join(' ') : String(p).split('|||')[0]); };
const goc = (await import('/Users/admin/Downloads/api-backend/content/exams/ITE302c-TRUNG-LAP.mjs')).default;
const bo = new Set(goc.exams[0].questions.map(q => enOf(q.prompt)));
const chon = [], da = new Set();
for (let k = 1; k <= 12; k++) {
  const qs = (await import(`/Users/admin/Downloads/api-backend/content/exams/ITE302c-FE${k}.mjs`)).default.exams[0].questions;
  for (const q of qs) { const key = enOf(q.prompt); if (bo.has(key) || da.has(key)) continue; da.add(key);
    chon.push({ ...q, prompt: `<div class="ml-vi"><p>📄 <b>Chỉ có ở đề FE${k}</b></p></div><div class="ml-en"><p>📄 <b>Only in paper FE${k}</b></p></div>` + q.prompt }); }
}
const diem = +(10 / chon.length).toFixed(3);
chon.forEach(q => { q.points = diem; });
const e0 = goc.exams[0];
const de = { course: goc.course, exams: [{ ...e0, code: 'KHONG-TRUNG',
  title: `ITE302c — Non-duplicate questions from 12 papers (${chon.length} questions)|||ITE302c — Đề câu KHÔNG TRÙNG gom từ 12 đề (${chon.length} câu)`,
  description: `Every question that appears in only ONE of the 12 FE papers (the complement of the duplicate set). Practise these after the duplicate set: together they cover all 12 papers.|||Mọi câu chỉ xuất hiện ở ĐÚNG MỘT trong 12 đề FE (phần bù của bộ câu trùng). Luyện sau bộ câu trùng — hai bộ cộng lại phủ trọn 12 đề.`,
  durationMinutes: Math.max(60, Math.round(chon.length)), questions: chon }] };
fs.writeFileSync('/Users/admin/Downloads/api-backend/content/exams/ITE302c-KHONG-TRUNG.mjs',
  `// Sinh 12/12/2026 (scripts/ite302c-gom-khong-trung.mjs): câu của ITE302c-FE1…FE12 KHÔNG nằm trong ITE302c-TRUNG-LAP (khớp đề bài tiếng Anh), mỗi câu một lần.\nexport default ${JSON.stringify(de, null, 2)};\n`);
console.log('so cau', chon.length, 'diem/cau', diem, 'multi', chon.filter(q => q.correctIndexes.length > 1).length);
