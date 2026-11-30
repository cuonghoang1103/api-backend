// _da-soan.mjs — SINH TỰ ĐỘNG bởi ghep.mjs (scratchpad agy-a-java-core-chuyen-sau). Chương đã soạn thay chỗ chương khung cùng chỉ số.
import c0 from './s00-how-to-learn-java-core-in-depth.mjs';
import c1 from './s01-the-jvm-from-the-inside.mjs';
import c2 from './s02-data-types-string-and-immutability.mjs';
import c3 from './s03-collections-from-the-inside.mjs';
const DA = { 0: c0, 1: c1, 2: c2, 3: c3 };
export function daSoan(sections) { return sections.map((s, i) => DA[i] ?? s); }
