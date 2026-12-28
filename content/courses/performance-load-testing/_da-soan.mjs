// _da-soan.mjs — SINH TỰ ĐỘNG bởi ghep.mjs (scratchpad agy-a-performance-load-testing). Chương đã soạn thay chỗ chương khung cùng chỉ số.
import c0 from './s00-why-performance-is-a-feature.mjs';
import c1 from './s01-measuring-correctly.mjs';
import c2 from './s02-test-types-and-workload-models.mjs';
import c3 from './s03-k6-fundamentals.mjs';
import c4 from './s04-k6-in-depth-scenarios-ramps-and-ci.mjs';
import c5 from './s05-jmeter-gatling-and-other-tools.mjs';
import c6 from './s06-profiling-node-js.mjs';
import c7 from './s07-profiling-java-and-spring-boot.mjs';
import c8 from './s08-the-database-under-load.mjs';
import c9 from './s09-caching-and-cdn.mjs';
import c10 from './s10-the-host-containers-and-the-network-path.mjs';
import c11 from './s11-frontend-performance-essentials.mjs';
import c12 from './s12-capacity-planning-and-preventing-regress.mjs';
import c13 from './s13-interviews-and-certifications.mjs';
import c14 from './s14-capstone-load-test-and-optimise-an-api-l.mjs';
const DA = { 0: c0, 1: c1, 2: c2, 3: c3, 4: c4, 5: c5, 6: c6, 7: c7, 8: c8, 9: c9, 10: c10, 11: c11, 12: c12, 13: c13, 14: c14 };
export function daSoan(sections) { return sections.map((s, i) => DA[i] ?? s); }
