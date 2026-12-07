// _da-soan.mjs — SINH TỰ ĐỘNG bởi ghep.mjs (scratchpad agy-a-PRN232). Bài MỚI đi sâu: nối vào section có sẵn (vao = chỉ số section gốc)
// hoặc chèn section mới (trước section truocTitle, không có thì cuối). Bài cũ + slug cũ GIỮ NGUYÊN.
import c0 from './d00.mjs';
const CH = [c0];
export function daSoan(sections) {
  const s = sections.map((x) => ({ ...x, lessons: [...(x.lessons || [])] }));
  const goc = s.slice();
  for (const c of CH) if (typeof c.vao === 'number') goc[c.vao].lessons.push(...c.lessons);
  for (const c of CH) {
    if (typeof c.vao === 'number') continue;
    const sec = { title: c.title, description: c.description, lessons: c.lessons };
    const k = c.truocTitle ? s.findIndex((x) => x.title === c.truocTitle) : -1;
    if (k >= 0) s.splice(k, 0, sec); else s.push(sec);
  }
  return s;
}
