// _da-soan.mjs — SINH TỰ ĐỘNG bởi ghep.mjs (scratchpad agy-a-background-jobs). Chương đã soạn thay chỗ chương khung cùng chỉ số.
import c0 from './s00-why-background-work.mjs';
import c1 from './s01-bullmq-fundamentals.mjs';
import c2 from './s02-failure-retries-and-dead-letters.mjs';
import c3 from './s03-idempotency-and-exactly-once-myths.mjs';
import c4 from './s04-scheduled-and-recurring-work.mjs';
import c5 from './s05-flows-rate-limits-and-priorities.mjs';
import c6 from './s06-events-and-the-outbox-pattern.mjs';
import c7 from './s07-other-queue-systems.mjs';
import c8 from './s08-operating-queues-in-production.mjs';
import c9 from './s09-testing-and-debugging-async-systems.mjs';
import c10 from './s10-capstone-notifications-for-a-booking-app.mjs';
const DA = { 0: c0, 1: c1, 2: c2, 3: c3, 4: c4, 5: c5, 6: c6, 7: c7, 8: c8, 9: c9, 10: c10 };
export function daSoan(sections) { return sections.map((s, i) => DA[i] ?? s); }
