// _da-soan.mjs — SINH TỰ ĐỘNG bởi ghep.mjs (scratchpad agy-a-kafka). Chương đã soạn thay chỗ chương khung cùng chỉ số.
import c0 from './s00-why-kafka-exists.mjs';
import c1 from './s01-core-concepts.mjs';
import c2 from './s02-producers.mjs';
import c3 from './s03-consumers-and-consumer-groups.mjs';
import c4 from './s04-delivery-guarantees.mjs';
import c5 from './s05-designing-topics-and-events.mjs';
import c6 from './s06-kafka-with-spring-boot-and-node-js.mjs';
import c7 from './s07-kafka-connect-and-change-data-capture.mjs';
import c8 from './s08-stream-processing.mjs';
import c9 from './s09-operating-kafka-in-production.mjs';
import c10 from './s10-kafka-compared-and-interviews.mjs';
import c11 from './s11-capstone-an-event-driven-order-system.mjs';
const DA = { 0: c0, 1: c1, 2: c2, 3: c3, 4: c4, 5: c5, 6: c6, 7: c7, 8: c8, 9: c9, 10: c10, 11: c11 };
export function daSoan(sections) { return sections.map((s, i) => DA[i] ?? s); }
