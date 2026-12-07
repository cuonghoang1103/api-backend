// _da-soan.mjs — SINH TỰ ĐỘNG bởi ghep.mjs (scratchpad agy-a-system-design). Chương đã soạn thay chỗ chương khung cùng chỉ số.
import c0 from './s00-what-system-design-really-is.mjs';
import c1 from './s01-estimation-and-cost.mjs';
import c2 from './s02-from-one-server-to-a-million-users.mjs';
import c3 from './s03-building-blocks-and-their-trade-offs.mjs';
import c4 from './s04-case-study-url-shortener-at-scale.mjs';
import c5 from './s05-case-study-a-distributed-rate-limiter.mjs';
import c6 from './s06-case-study-news-feed-and-notifications.mjs';
import c7 from './s07-case-study-chat-and-presence.mjs';
import c8 from './s08-case-study-payments-and-wallets.mjs';
import c9 from './s09-case-study-ticket-booking-without-double.mjs';
const DA = { 0: c0, 1: c1, 2: c2, 3: c3, 4: c4, 5: c5, 6: c6, 7: c7, 8: c8, 9: c9 };
export function daSoan(sections) { return sections.map((s, i) => DA[i] ?? s); }
