// _da-soan.mjs — SINH TỰ ĐỘNG bởi ghep.mjs (scratchpad agy-a-devsecops). Chương đã soạn thay chỗ chương khung cùng chỉ số.
import c0 from './s00-why-security-moved-into-the-pipeline.mjs';
import c1 from './s01-the-secure-development-lifecycle-and-shi.mjs';
import c2 from './s02-secrets-prevent-detect-respond.mjs';
import c3 from './s03-static-analysis-sast.mjs';
import c4 from './s04-dependencies-and-software-composition-an.mjs';
import c5 from './s05-containers-and-infrastructure-as-code-in.mjs';
import c6 from './s06-dynamic-testing-dast-and-api-security-te.mjs';
import c7 from './s07-sbom-signing-and-provenance.mjs';
import c8 from './s08-hardening-the-pipeline-itself.mjs';
import c9 from './s09-policy-as-code.mjs';
import c10 from './s10-vulnerability-management-and-metrics.mjs';
import c11 from './s11-capstone-a-full-devsecops-pipeline-for-l.mjs';
import c12 from './s12-interviews-and-certifications.mjs';
const DA = { 0: c0, 1: c1, 2: c2, 3: c3, 4: c4, 5: c5, 6: c6, 7: c7, 8: c8, 9: c9, 10: c10, 11: c11, 12: c12 };
export function daSoan(sections) { return sections.map((s, i) => DA[i] ?? s); }
