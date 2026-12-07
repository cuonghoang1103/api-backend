// _da-soan.mjs — SINH TỰ ĐỘNG bởi ghep.mjs (scratchpad agy-a-software-architecture). Chương đã soạn thay chỗ chương khung cùng chỉ số.
import c0 from './s00-why-software-architecture-is-its-own-dis.mjs';
import c1 from './s01-the-architect-s-job-and-thinking-in-trad.mjs';
import c2 from './s02-documenting-and-communicating-architectu.mjs';
import c3 from './s03-monolithic-architecture-styles.mjs';
import c4 from './s04-distributed-architecture-styles-and-choo.mjs';
import c5 from './s05-clean-hexagonal-and-onion-architecture.mjs';
import c6 from './s06-strategic-domain-driven-design.mjs';
import c7 from './s07-tactical-domain-driven-design.mjs';
import c8 from './s08-event-driven-architecture-in-depth.mjs';
const DA = { 0: c0, 1: c1, 2: c2, 3: c3, 4: c4, 5: c5, 6: c6, 7: c7, 8: c8 };
export function daSoan(sections) { return sections.map((s, i) => DA[i] ?? s); }
