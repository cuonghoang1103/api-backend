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
import bai101 from './s10-1-dong-bo-bat-dong-bo.mjs';
import bai102 from './s10-2-gateway-bff.mjs';
import bai103 from './s10-3-anti-pattern.mjs';
import bai104 from './s10-4-strangler.mjs';
import bai105 from './s10-5-contract-test.mjs';
import bai111 from './s11-1-atam.mjs';
import bai112 from './s11-2-atam-rut-gon.mjs';
import bai113 from './s11-3-fitness-function.mjs';
import bai114 from './s11-4-no-ky-thuat.mjs';
import bai115 from './s11-5-kata.mjs';
import bai121 from './s12-1-conway-team-topologies.mjs';
import bai122 from './s12-2-ra-quyet-dinh.mjs';
import bai123 from './s12-3-giao-tiep.mjs';
import bai124 from './s12-4-quan-tri.mjs';
import bai125 from './s12-5-nghe-nghiep.mjs';
import bai131 from './s13-1-isaqb.mjs';
import bai132 from './s13-2-togaf-cloud.mjs';
import bai133 from './s13-3-cau-hoi.mjs';
import bai134 from './s13-4-kata-phong-van.mjs';
import bai141 from './s14-1-kham-pha-mien.mjs';
import bai142 from './s14-2-kien-truc.mjs';
import bai143 from './s14-3-xay-dung.mjs';
import bai144 from './s14-4-danh-gia.mjs';
import bai145 from './s14-5-bao-ve.mjs';
const DA = { 0: c0, 1: c1, 2: c2, 3: c3, 4: c4, 5: c5, 6: c6, 7: c7, 8: c8 };
const baiRieng = new Map([
  ['swarch-9-1-neu-da-hoc', bai91],
  ['swarch-9-2-saga-thiet-ke', bai92],
  ['swarch-9-3-outbox-inbox', bai93],
  ['swarch-9-4-cqrs', bai94],
  ['swarch-9-5-event-sourcing', bai95],
  ['swarch-9-6-workflow-engine', bai96],
  ['swarch-10-1-dong-bo-bat-dong-bo', bai101],
  ['swarch-10-2-gateway-bff', bai102],
  ['swarch-10-3-anti-pattern', bai103],
  ['swarch-10-4-strangler', bai104],
  ['swarch-10-5-contract-test', bai105],
  ['swarch-11-1-atam', bai111],
  ['swarch-11-2-atam-rut-gon', bai112],
  ['swarch-11-3-fitness-function', bai113],
  ['swarch-11-4-no-ky-thuat', bai114],
  ['swarch-11-5-kata', bai115],
  ['swarch-12-1-conway-team-topologies', bai121],
  ['swarch-12-2-ra-quyet-dinh', bai122],
  ['swarch-12-3-giao-tiep', bai123],
  ['swarch-12-4-quan-tri', bai124],
  ['swarch-12-5-nghe-nghiep', bai125],
  ['swarch-13-1-isaqb', bai131],
  ['swarch-13-2-togaf-cloud', bai132],
  ['swarch-13-3-cau-hoi', bai133],
  ['swarch-13-4-kata-phong-van', bai134],
  ['swarch-14-1-kham-pha-mien', bai141],
  ['swarch-14-2-kien-truc', bai142],
  ['swarch-14-3-xay-dung', bai143],
  ['swarch-14-4-danh-gia', bai144],
  ['swarch-14-5-bao-ve', bai145],
]);

export function daSoan(sections) {
  return sections.map((s, i) => {
    if (i < 9 || i > 14) return DA[i] ?? s;
    const lessons = s.lessons.map((lesson, index) => {
      const soan = baiRieng.get(lesson.slug);
      if (!soan) return lesson;
      const next = s.lessons[index + 1];
      return soan(lesson, next?.type === 'QUIZ' && !sections[i + 1] ? undefined : next);
    });
    return { ...s, lessons };
  });
}
