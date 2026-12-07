// _lab-bo-sung.mjs — SINH TỰ ĐỘNG bởi ghep-lab.mjs (scratchpad agy-a-lab-socket-io, 06/12/2026). KHÔNG sửa tay.
// Bài LAB/ĐỀ DỰ ÁN bổ sung cho khoá đã có bài dạy + video. Bài cũ, thứ tự bài cũ và slug cũ GIỮ NGUYÊN; chỉ CHÈN thêm.
import b_io_lab_1 from './lab/io-lab-1.mjs';
import b_io_lab_2 from './lab/io-lab-2.mjs';
import b_io_lab_3 from './lab/io-lab-3.mjs';
import b_io_lab_4 from './lab/io-lab-4.mjs';
import b_io_lab_5 from './lab/io-lab-5.mjs';
import b_io_lab_6 from './lab/io-lab-6.mjs';
import b_io_lab_7 from './lab/io-lab-7.mjs';
import b_io_lab_8 from './lab/io-lab-8.mjs';
import b_io_lab_9 from './lab/io-lab-9.mjs';
import b_io_lab_10 from './lab/io-lab-10.mjs';
import b_io_du_an_cuoi_khoa from './lab/io-du-an-cuoi-khoa.mjs';

// neo = slug bài ĐẦU của chương (không phụ thuộc chỉ số chương). Lab đứng trước bài QUIZ cuối chương (không có quiz ⇒ cuối chương).
const LAB = [
  { neo: "io-1-1-connect", bai: b_io_lab_1 },
  { neo: "io-2-1-overhead", bai: b_io_lab_2 },
  { neo: "io-3-1-room", bai: b_io_lab_3 },
  { neo: "io-4-1-presence-naive", bai: b_io_lab_4 },
  { neo: "io-5-1-vi-sao", bai: b_io_lab_5 },
  { neo: "io-6-1-at-most-once", bai: b_io_lab_6 },
  { neo: "io-7-1-signalling", bai: b_io_lab_7 },
  { neo: "io-8-1-hai-ws", bai: b_io_lab_8 },
  { neo: "io-9-1-vi-sao", bai: b_io_lab_9 },
  { neo: "io-10-1-cay", bai: b_io_lab_10 },
];
const DA = { bai: b_io_du_an_cuoi_khoa, section: { title: "Final project — LabFlow Live Room (PE 3-Hour Exam & Full Cluster)|||Dự án cuối khoá — LabFlow Live Room (Đề PE 3 giờ & Bản cụm đầy đủ)", description: "Đề dự án cuối khoá kiểu PE 3 giờ + bản mở rộng 1–2 tuần xây LabFlow Live Room trên Socket.IO 4.8.3 + Redis + SQLite: xác thực 3 nguồn, phòng chat có phân quyền, ack/retry/khử trùng/backfill, presence đa tab không nháy, cụm 2 worker + sticky proxy, báo hiệu WebRTC 1–1 và trang chẩn đoán nội bộ." } };

const chen = (s, bai) => {
  if (s.lessons.some((l) => l.slug === bai.slug)) return;
  const i = s.lessons.length && s.lessons[s.lessons.length - 1].type === 'QUIZ' ? s.lessons.length - 1 : s.lessons.length;
  s.lessons.splice(i, 0, bai);
};
export function themLab(sections) {
  const out = sections.map((s) => ({ ...s, lessons: [...s.lessons] }));
  const tim = (neo) => out.find((s) => s.lessons.some((l) => l.slug === neo));
  for (const { neo, bai } of LAB) { const s = tim(neo); if (s) chen(s, bai); }
  if (DA?.neo) { const s = tim(DA.neo); if (s) chen(s, DA.bai); }
  else if (DA?.section) out.push({ ...DA.section, lessons: [DA.bai] });
  return out;
}
