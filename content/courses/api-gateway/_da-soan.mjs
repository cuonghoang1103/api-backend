// _da-soan.mjs — SINH TỰ ĐỘNG bởi ghep.mjs (scratchpad agy-a-api-gateway). Chương đã soạn thay chỗ chương khung cùng chỉ số.
import c0 from './s00-why-a-gateway-exists.mjs';
import c1 from './s01-routing-requests-to-services.mjs';
import c2 from './s02-authentication-and-authorization-at-the-.mjs';
const DA = { 0: c0, 1: c1, 2: c2 };
export function daSoan(sections) { return sections.map((s, i) => DA[i] ?? s); }
