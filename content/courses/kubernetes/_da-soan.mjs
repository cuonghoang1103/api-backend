// _da-soan.mjs — SINH TỰ ĐỘNG bởi ghep.mjs (scratchpad agy-a-kubernetes). Chương đã soạn thay chỗ chương khung cùng chỉ số.
import c0 from './s00-why-kubernetes.mjs';
import c1 from './s01-pods-and-kubectl.mjs';
import c2 from './s02-deployments.mjs';
import c3 from './s03-services-and-networking.mjs';
import c4 from './s04-configuration-and-secrets.mjs';
import c5 from './s05-storage-and-stateful-apps.mjs';
import c6 from './s06-health-resources-and-scaling.mjs';
import c7 from './s07-packaging-and-delivery.mjs';
import c8 from './s08-security.mjs';
import c9 from './s09-observability-and-debugging.mjs';
import c10 from './s10-managed-kubernetes-and-the-interview.mjs';
import c11 from './s11-capstone-the-booking-app-on-kubernetes.mjs';
import c12 from './s12-extension-extending-kubernetes-crds-oper.mjs';
const DA = { 0: c0, 1: c1, 2: c2, 3: c3, 4: c4, 5: c5, 6: c6, 7: c7, 8: c8, 9: c9, 10: c10, 11: c11, 12: c12 };
export function daSoan(sections) { return sections.map((s, i) => DA[i] ?? s); }
