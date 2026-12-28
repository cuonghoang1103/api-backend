// _da-soan.mjs — SINH TỰ ĐỘNG bởi ghep.mjs (scratchpad agy-a-api-gateway). Chương đã soạn thay chỗ chương khung cùng chỉ số.
import c0 from './s00-why-a-gateway-exists.mjs';
import c1 from './s01-routing-requests-to-services.mjs';
import c2 from './s02-authentication-and-authorization-at-the-.mjs';
import c3 from './s03-protecting-the-system-rate-limiting-and-.mjs';
import c4 from './s04-transforming-and-caching.mjs';
import c5 from './s05-observability-at-the-front-door.mjs';
import c6 from './s06-versioning-and-safe-releases.mjs';
import c7 from './s07-choosing-a-gateway.mjs';
import c8 from './s08-real-incidents-and-security.mjs';
import c9 from './s09-interviews-and-capstone.mjs';
const DA = { 0: c0, 1: c1, 2: c2, 3: c3, 4: c4, 5: c5, 6: c6, 7: c7, 8: c8, 9: c9 };
export function daSoan(sections) { return sections.map((s, i) => DA[i] ?? s); }
