// _da-soan.mjs — SINH TỰ ĐỘNG bởi ghep.mjs (scratchpad agy-a-azure-devops). Chương đã soạn thay chỗ chương khung cùng chỉ số.
import c0 from './s00-azure-through-aws-eyes.mjs';
import c1 from './s01-the-azure-resource-model-and-the-aws-map.mjs';
import c2 from './s02-identity-entra-id-and-azure-rbac.mjs';
import c3 from './s03-networking.mjs';
import c4 from './s04-compute-vms-and-app-service.mjs';
import c5 from './s05-containers-acr-and-aks.mjs';
import c6 from './s06-data-storage-and-secrets.mjs';
import c7 from './s07-observability.mjs';
import c8 from './s08-azure-boards-and-azure-repos.mjs';
import c9 from './s09-azure-pipelines.mjs';
import c10 from './s10-infrastructure-as-code-on-azure.mjs';
import c11 from './s11-interviews-and-certifications.mjs';
import c12 from './s12-capstone-labflow-on-azure-end-to-end.mjs';
const DA = { 0: c0, 1: c1, 2: c2, 3: c3, 4: c4, 5: c5, 6: c6, 7: c7, 8: c8, 9: c9, 10: c10, 11: c11, 12: c12 };
export function daSoan(sections) { return sections.map((s, i) => DA[i] ?? s); }
