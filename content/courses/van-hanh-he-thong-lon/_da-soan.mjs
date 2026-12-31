// _da-soan.mjs — SINH TỰ ĐỘNG bởi ghep.mjs (scratchpad agy-a-van-hanh-he-thong-lon). Chương đã soạn thay chỗ chương khung cùng chỉ số.
import c0 from './s00-what-running-a-big-system-really-means.mjs';
import c1 from './s01-slis-slos-and-error-budgets-in-daily-ope.mjs';
import c2 from './s02-capacity-planning-and-cost.mjs';
import c3 from './s03-surviving-the-peak.mjs';
import c4 from './s04-safe-change.mjs';
import c5 from './s05-database-operations.mjs';
import c6 from './s06-backups-and-dr.mjs';
import c7 from './s07-data-protection-and-privacy.mjs';
import c8 from './s08-security-operations.mjs';
import c9 from './s09-observability-at-scale.mjs';
import c10 from './s10-upgrades-and-maintenance.mjs';
import c11 from './s11-chaos-engineering-and-resilience-testing.mjs';
import c12 from './s12-learning-from-real-outages-of-large-systems.mjs';
import c13 from './s13-capstone.mjs';
const DA = { 0: c0, 1: c1, 2: c2, 3: c3, 4: c4, 5: c5, 6: c6, 7: c7, 8: c8, 9: c9, 10: c10, 11: c11, 12: c12, 13: c13 };
export function daSoan(sections) { return sections.map((s, i) => DA[i] ?? s); }
