// _da-soan.mjs — SINH TỰ ĐỘNG bởi ghep.mjs (scratchpad agy-a-software-architecture). Chương đã soạn thay chỗ chương khung cùng chỉ số.
import c0 from './s00-why-software-architecture-is-its-own-dis.mjs';
import c1 from './s01-the-architect-s-job-and-thinking-in-trad.mjs';
import c2 from './s02-documenting-and-communicating-architectu.mjs';
import c3 from './s03-monolithic-architecture-styles.mjs';
import c4 from './s04-distributed-architecture-styles-and-choo.mjs';
import c5 from './s05-clean-hexagonal-and-onion-architecture.mjs';
import c6 from './s06-strategic-domain-driven-design.mjs';
import c7 from './s07-tactical-domain-driven-design.mjs';
import c8 from './s08-event-driven-architecture-in-depth.mjs';
import bai91 from './s09-1-neu-da-hoc.mjs';
import bai92 from './s09-2-saga-thiet-ke.mjs';
import bai93 from './s09-3-outbox-inbox.mjs';
import bai94 from './s09-4-cqrs.mjs';
import bai95 from './s09-5-event-sourcing.mjs';
import bai96 from './s09-6-workflow-engine.mjs';
const DA = { 0: c0, 1: c1, 2: c2, 3: c3, 4: c4, 5: c5, 6: c6, 7: c7, 8: c8 };
const chuong9 = new Map([
  ['swarch-9-1-neu-da-hoc', bai91],
  ['swarch-9-2-saga-thiet-ke', bai92],
  ['swarch-9-3-outbox-inbox', bai93],
  ['swarch-9-4-cqrs', bai94],
  ['swarch-9-5-event-sourcing', bai95],
  ['swarch-9-6-workflow-engine', bai96],
]);

export function daSoan(sections) {
  return sections.map((s, i) => {
    if (i !== 9) return DA[i] ?? s;
    const lessons = s.lessons.map((lesson, index) => {
      const soan = chuong9.get(lesson.slug);
      return soan ? soan(lesson, s.lessons[index + 1] ?? sections[i + 1].lessons[0]) : lesson;
    });
    return { ...s, lessons };
  });
}
