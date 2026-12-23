/** Ghi bản tiếng Anh của mô tả khoá, chương, bài ra content/courses-en/forward-deployed-engineer.json. Chạy lại mỗi khi sửa mô tả. */
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { GOC } from '../forward-deployed-engineer.mjs';

const bam = (s) => createHash('sha256').update(s.normalize('NFC').replace(/\s+/g, ' ').trim()).digest('hex').slice(0, 16);
const ra = {};
const them = (s) => { if (s?.includes('|||')) { const [en, vi] = s.split('|||'); ra[bam(vi)] = en; } };
const { course: c, sections } = GOC;
[c.description, c.shortDescription, c.whatYouLearn, c.requirements].forEach(them);
sections.forEach((s) => { them(s.description); s.lessons.forEach((l) => them(l.description)); });
const tep = new URL('../../courses-en/forward-deployed-engineer.json', import.meta.url);
writeFileSync(tep, `{\n${Object.keys(ra).sort().map((k) => `${JSON.stringify(k)}: ${JSON.stringify(ra[k])}`).join(',\n')}\n}\n`);
console.log(Object.keys(ra).length, 'câu');
