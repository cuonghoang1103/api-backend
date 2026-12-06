// _da-soan.mjs — SINH TỰ ĐỘNG bởi ghep.mjs (scratchpad agy-a-java-core-chuyen-sau). Chương đã soạn thay chỗ chương khung cùng chỉ số.
import c0 from './s00-how-to-learn-java-core-in-depth.mjs';
import c1 from './s01-the-jvm-from-the-inside.mjs';
import c2 from './s02-data-types-string-and-immutability.mjs';
import c3 from './s03-collections-from-the-inside.mjs';
import c4 from './s04-generics-reflection-annotations-and-prox.mjs';
import c5 from './s05-exceptions-i-o-and-nio.mjs';
import c6 from './s06-lambdas-and-streams-from-the-inside.mjs';
import c7 from './s07-java-8-to-27-versions-modules-and-upgrad.mjs';
import c8 from './s08-concurrency-1-threads-the-memory-model-a.mjs';
import c9 from './s09-concurrency-2-executors-completablefutur.mjs';
import c10 from './s10-concurrency-3-liveness-virtual-threads-a.mjs';
import c11 from './s11-design-patterns-inside-the-jdk.mjs';
import c12 from './s12-performance-and-production-diagnostics.mjs';
import c13 from './s13-java-core-interviews.mjs';
import c14 from './s14-capstone-project-ctcache.mjs';
const DA = { 0: c0, 1: c1, 2: c2, 3: c3, 4: c4, 5: c5, 6: c6, 7: c7, 8: c8, 9: c9, 10: c10, 11: c11, 12: c12, 13: c13, 14: c14 };
export function daSoan(sections) { return sections.map((s, i) => DA[i] ?? s); }
