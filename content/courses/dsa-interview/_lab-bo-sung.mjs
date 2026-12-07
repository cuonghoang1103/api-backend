// _lab-bo-sung.mjs — SINH TỰ ĐỘNG bởi ghep-lab.mjs (scratchpad agy-a-lab-dsa-interview, 06/12/2026). KHÔNG sửa tay.
// Bài LAB/ĐỀ DỰ ÁN bổ sung cho khoá đã có bài dạy + video. Bài cũ, thứ tự bài cũ và slug cũ GIỮ NGUYÊN; chỉ CHÈN thêm.
import b_dsa_lab_1 from './lab/dsa-lab-1.mjs';
import b_dsa_lab_2 from './lab/dsa-lab-2.mjs';
import b_dsa_lab_3 from './lab/dsa-lab-3.mjs';
import b_dsa_lab_4 from './lab/dsa-lab-4.mjs';
import b_dsa_lab_5 from './lab/dsa-lab-5.mjs';
import b_dsa_lab_6 from './lab/dsa-lab-6.mjs';
import b_dsa_lab_7 from './lab/dsa-lab-7.mjs';
import b_dsa_lab_8 from './lab/dsa-lab-8.mjs';
import b_dsa_lab_9 from './lab/dsa-lab-9.mjs';
import b_dsa_du_an_cuoi_khoa from './lab/dsa-du-an-cuoi-khoa.mjs';

// neo = slug bài ĐẦU của chương (không phụ thuộc chỉ số chương). Lab đứng trước bài QUIZ cuối chương (không có quiz ⇒ cuối chương).
const LAB = [
  { neo: "dsa-1-1-hash-map", bai: b_dsa_lab_1 },
  { neo: "dsa-2-1-hai-con-tro", bai: b_dsa_lab_2 },
  { neo: "dsa-3-1-stack", bai: b_dsa_lab_3 },
  { neo: "dsa-4-1-co-ban", bai: b_dsa_lab_4 },
  { neo: "dsa-5-1-duyet", bai: b_dsa_lab_5 },
  { neo: "dsa-6-1-heap", bai: b_dsa_lab_6 },
  { neo: "dsa-7-1-bieu-dien", bai: b_dsa_lab_7 },
  { neo: "dsa-8-1-mau", bai: b_dsa_lab_8 },
  { neo: "dsa-9-1-nhap-mon", bai: b_dsa_lab_9 },
];
const DA = { bai: b_dsa_du_an_cuoi_khoa, section: { title: "Final project — LabFlow OJT PE: 90-Min OA & 45-Min Mock Interview|||Dự án cuối khoá — Đề PE OJT LabFlow: OA 90 phút & Phỏng vấn thử 45 phút", description: "Đề dự án cuối khoá kiểu PE tổng hợp cả 12 chương DSA phỏng vấn: 4 bài OA stdin/stdout trong 90 phút kèm máy chấm tự động test hiện/ẩn/stress và 100 ca đối chiếu, 4 ca bắt lỗi code review, 4 phép đo hiệu năng thật và kịch bản phỏng vấn thử 45 phút." } };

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
