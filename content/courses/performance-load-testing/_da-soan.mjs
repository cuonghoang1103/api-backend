// _da-soan.mjs — SINH TỰ ĐỘNG bởi ghep.mjs (scratchpad agy-a-performance-load-testing). Chương đã soạn thay chỗ chương khung cùng chỉ số.
import c0 from './s00-why-performance-is-a-feature.mjs';
import c1 from './s01-measuring-correctly.mjs';
import c2 from './s02-test-types-and-workload-models.mjs';
import c3 from './s03-k6-fundamentals.mjs';
import c4 from './s05-jmeter-gatling-and-other-tools.mjs';
const DA = { 0: c0, 1: c1, 2: c2, 3: c3, 5: c4 };
export function daSoan(sections) { return sections.map((s, i) => DA[i] ?? s); }
