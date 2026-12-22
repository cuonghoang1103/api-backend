// _da-soan.mjs — SINH TỰ ĐỘNG bởi ghep.mjs (scratchpad agy-a-kubernetes-admin-cka). Chương đã soạn thay chỗ chương khung cùng chỉ số.
import c0 from './s00-why-administer-the-cluster-itself.mjs';
import c1 from './s01-the-control-plane-from-the-inside.mjs';
import c2 from './s02-building-a-cluster-with-kubeadm.mjs';
import c3 from './s03-cluster-lifecycle-upgrades-and-maintenan.mjs';
import c4 from './s04-etcd-backup-restore-and-care.mjs';
import c5 from './s05-cluster-pki-access-and-control-plane-sec.mjs';
import c6 from './s06-cluster-networking.mjs';
import c7 from './s07-scheduling.mjs';
import c8 from './s08-resources-quotas-and-multi-tenancy.mjs';
import c9 from './s09-storage-from-the-admin-side.mjs';
import c10 from './s10-troubleshooting-the-cluster.mjs';
import c11 from './s11-extending-the-cluster.mjs';
import c12 from './s12-the-cka-exam-and-interviews.mjs';
import c13 from './s13-final-project-build-upgrade-back-up-and-.mjs';
const DA = { 0: c0, 1: c1, 2: c2, 3: c3, 4: c4, 5: c5, 6: c6, 7: c7, 8: c8, 9: c9, 10: c10, 11: c11, 12: c12, 13: c13 };
export function daSoan(sections) { return sections.map((s, i) => DA[i] ?? s); }
