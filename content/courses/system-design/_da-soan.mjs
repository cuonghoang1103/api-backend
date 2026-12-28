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
import c10 from './s10-case-study-search-recommendations-and-le.mjs';
import c11 from './s11-case-study-media-upload-and-video-stream.mjs';
import c12 from './s12-design-docs-reviews-and-evolving-archite.mjs';
import c13 from './s13-capstone-design-labflow-ai-for-scale.mjs';
const DA = { 0: c0, 1: c1, 2: c2, 3: c3, 4: c4, 5: c5, 6: c6, 7: c7, 8: c8, 9: c9, 10: c10, 11: c11, 12: c12, 13: c13 };
export function daSoan(sections) { return sections.map((s, i) => DA[i] ?? s); }
