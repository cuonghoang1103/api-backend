// _da-soan.mjs — SINH TỰ ĐỘNG bởi ghep.mjs (scratchpad agy-a-MAS291). Bài MỚI đi sâu: nối vào section có sẵn (vao = chỉ số section gốc)
// hoặc chèn section mới (trước section truocTitle, không có thì cuối). Bài cũ + slug cũ GIỮ NGUYÊN.
import c0 from './d00.mjs';
import c1 from './d01.mjs';
import c2 from './d02.mjs';
import c3 from './d03.mjs';
import c4 from './d04.mjs';
import c5 from './d05.mjs';
import c6 from './d06.mjs';
import c7 from './d07.mjs';
import c8 from './d08.mjs';
import c9 from './d09.mjs';
import c10 from './d10.mjs';
import c11 from './d11.mjs';
import c12 from './d12.mjs';
const CH = [c0, c1, c2, c3, c4, c5, c6, c7, c8, c9, c10, c11, c12];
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
