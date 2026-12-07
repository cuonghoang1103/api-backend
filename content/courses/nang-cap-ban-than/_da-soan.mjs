// _da-soan.mjs — SINH TỰ ĐỘNG bởi ghep.mjs (scratchpad agy-a-nang-cap-ban-than). Chương đã soạn thay chỗ chương khung cùng chỉ số.
import c0 from './s00-why-knowing-is-not-changing.mjs';
import c1 from './s01-habits-and-discipline-that-survive-week-.mjs';
import c2 from './s02-beating-procrastination-and-last-minute-.mjs';
import c3 from './s03-confidence-from-the-inside-thoughts-and-.mjs';
import c4 from './s04-speaking-up-and-disagreeing-politely.mjs';
import c5 from './s05-starting-and-keeping-conversations.mjs';
import c6 from './s06-building-friendships-and-a-network.mjs';
import c7 from './s08-a-natural-hanoi-accent-for-central-vietn.mjs';
import c8 from './s09-capstone-your-90-day-transformation.mjs';
const DA = { 0: c0, 1: c1, 2: c2, 3: c3, 4: c4, 5: c5, 6: c6, 8: c7, 9: c8 };
export function daSoan(sections) { return sections.map((s, i) => DA[i] ?? s); }
