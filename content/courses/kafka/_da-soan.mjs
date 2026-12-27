// _da-soan.mjs — SINH TỰ ĐỘNG bởi ghep.mjs (scratchpad agy-a-kafka). Chương đã soạn thay chỗ chương khung cùng chỉ số.
import c0 from './s00-why-kafka-exists.mjs';
import c1 from './s01-core-concepts.mjs';
import c2 from './s02-producers.mjs';
import c3 from './s05-designing-topics-and-events.mjs';
const DA = { 0: c0, 1: c1, 2: c2, 5: c3 };
export function daSoan(sections) { return sections.map((s, i) => DA[i] ?? s); }
