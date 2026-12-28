// _da-soan.mjs — SINH TỰ ĐỘNG. Chương đã soạn thay chỗ chương khung cùng chỉ số.
import c0 from './s00-aiming-higher.mjs';
import c1 from './s01-how-each-company-hires.mjs';
import c2 from './s02-coding-rounds-under-time-pressure.mjs';
import c3 from './s03-advanced-algorithms-for-hard-rounds.mjs';
import c4 from './s04-system-design-for-new-grads-and-mid-leve.mjs';
import c5 from './s05-devops-and-sre-loops.mjs';
import c6 from './s06-ml-and-ai-engineer-loops.mjs';
import c7 from './s07-behavioral-in-depth.mjs';
import c8 from './s08-interviewing-in-english.mjs';
import c9 from './s09-offers-compensation-and-moving-abroad.mjs';
import c10 from './s10-the-multi-year-ladder.mjs';
import c11 from './s11-interview-simulations.mjs';
import c12 from './s12-capstone-your-full-application-kit-and-f.mjs';
const DA = { 0: c0, 1: c1, 2: c2, 3: c3, 4: c4, 5: c5, 6: c6, 7: c7, 8: c8, 9: c9, 10: c10, 11: c11, 12: c12 };
export function daSoan(sections) { return sections.map((s, i) => DA[i] ?? s); }
