// _da-soan.mjs — SINH TỰ ĐỘNG bởi ghep.mjs (scratchpad agy-a-web-security). Chương đã soạn thay chỗ chương khung cùng chỉ số.
import c0 from './s00-security-as-a-developer-skill.mjs';
import c1 from './s01-injection.mjs';
import c2 from './s02-cross-site-scripting-xss.mjs';
import c3 from './s03-broken-access-control.mjs';
import c4 from './s04-authentication-and-sessions.mjs';
import c5 from './s05-csrf-cors-and-clickjacking.mjs';
import c6 from './s06-server-side-request-forgery-and-file-upl.mjs';
import c7 from './s07-secrets-and-configuration.mjs';
import c8 from './s08-supply-chain-and-dependencies.mjs';
import c9 from './s09-logging-monitoring-and-incident-response.mjs';
import c10 from './s10-security-review-for-your-project.mjs';
import c11 from './s11-capstone-break-and-fix-an-app.mjs';
const DA = { 0: c0, 1: c1, 2: c2, 3: c3, 4: c4, 5: c5, 6: c6, 7: c7, 8: c8, 9: c9, 10: c10, 11: c11 };
export function daSoan(sections) { return sections.map((s, i) => DA[i] ?? s); }
