// _da-soan.mjs — SINH TỰ ĐỘNG bởi ghep.mjs (scratchpad agy-a-jenkins-gitlab-ci). Chương đã soạn thay chỗ chương khung cùng chỉ số.
import c0 from './s00-why-jenkins-and-gitlab-ci-still-matter.mjs';
import c1 from './s01-jenkins-architecture.mjs';
import c2 from './s02-declarative-jenkinsfile.mjs';
import c3 from './s03-agents-docker-and-kubernetes.mjs';
import c4 from './s04-credentials-and-secrets-in-jenkins.mjs';
import c5 from './s05-jenkins-at-team-scale.mjs';
import c6 from './s06-gitlab-ci-fundamentals.mjs';
import c7 from './s07-gitlab-ci-in-depth.mjs';
import c8 from './s08-delivering-with-gitlab.mjs';
import c9 from './s09-porting-one-pipeline-across-three-platfo.mjs';
import c10 from './s10-operating-ci-platforms.mjs';
import c11 from './s11-interviews.mjs';
import c12 from './s12-capstone-labflow-delivery-on-jenkins-and.mjs';
const DA = { 0: c0, 1: c1, 2: c2, 3: c3, 4: c4, 5: c5, 6: c6, 7: c7, 8: c8, 9: c9, 10: c10, 11: c11, 12: c12 };
export function daSoan(sections) { return sections.map((s, i) => DA[i] ?? s); }
