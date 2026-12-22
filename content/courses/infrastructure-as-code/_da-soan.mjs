// _da-soan.mjs — SINH TỰ ĐỘNG bởi ghep.mjs (scratchpad agy-a-infrastructure-as-code). Chương đã soạn thay chỗ chương khung cùng chỉ số.
import c0 from './s00-why-infrastructure-should-be-code.mjs';
import c1 from './s01-iac-concepts-and-choosing-tools.mjs';
import c2 from './s02-terraform-fundamentals.mjs';
import c3 from './s03-variables-expressions-and-dependencies.mjs';
import c4 from './s04-state-the-heart-and-the-danger.mjs';
import c5 from './s05-modules-and-environments.mjs';
import c6 from './s06-living-with-existing-infrastructure-impo.mjs';
import c7 from './s07-ansible-fundamentals.mjs';
import c8 from './s08-ansible-at-scale.mjs';
import c9 from './s09-images-and-bootstrapping-packer-and-clou.mjs';
import c10 from './s10-testing-security-and-policy-for-iac.mjs';
import c11 from './s11-iac-in-ci-cd-and-gitops.mjs';
import c12 from './s12-capstone-rebuild-a-real-stack-from-nothi.mjs';
import c13 from './s13-interviews-and-certifications.mjs';
const DA = { 0: c0, 1: c1, 2: c2, 3: c3, 4: c4, 5: c5, 6: c6, 7: c7, 8: c8, 9: c9, 10: c10, 11: c11, 12: c12, 13: c13 };
export function daSoan(sections) { return sections.map((s, i) => DA[i] ?? s); }
