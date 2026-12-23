/** Đọc kho đề ảnh và kết quả OCR, dùng chung cho dung.mjs và quet-net.mjs. */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { laFeLuuNhamPe } from '../_exam-loai.mjs';

export const DE = 'content/exams';
export const nap = async (f) => (await import(pathToFileURL(path.resolve(DE, f)).href)).default;
export const tepDe = () => fs.readdirSync(DE).filter((f) => f.endsWith('.mjs'));

export async function dsDeAnh() {
  const ra = [];
  for (const f of tepDe().filter((x) => x.endsWith('-DE-GOC.mjs'))) {
    const s = await nap(f);
    for (const e of s.exams) if ((laFeLuuNhamPe(e) || e.kind === 'FE') && e.questions.every((q) => q.kind === 'WRITE' && q.imageUrl)) ra.push({ ma: s.course.courseCode, code: e.code, anh: e.questions.map((q) => q.imageUrl) });
  }
  return ra;
}

export function docOcr(argv) {
  const i = argv.indexOf('--ocr'); const ocr = new Map(); if (i < 0) return ocr;
  for (let j = i + 1; argv[j]?.endsWith('.jsonl'); j++) for (const l of fs.readFileSync(argv[j], 'utf8').split('\n')) {
    if (!l) continue;
    let o; try { o = JSON.parse(l); } catch { continue; }
    if (!o.t) continue;
    const k = `${o.ma}|${o.code}|${o.so}`; const cu = ocr.get(k);
    if (!cu || (o.t[0]?.length ?? 0) >= (cu.t[0]?.length ?? 0)) ocr.set(k, o);
  }
  return ocr;
}
