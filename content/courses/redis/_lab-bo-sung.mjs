// _lab-bo-sung.mjs — SINH TỰ ĐỘNG bởi ghep-lab.mjs (scratchpad agy-a-lab-redis, 06/12/2026). KHÔNG sửa tay.
// Bài LAB/ĐỀ DỰ ÁN bổ sung cho khoá đã có bài dạy + video. Bài cũ, thứ tự bài cũ và slug cũ GIỮ NGUYÊN; chỉ CHÈN thêm.
import b_rd_lab_1 from './lab/rd-lab-1.mjs';
import b_rd_lab_2 from './lab/rd-lab-2.mjs';
import b_rd_lab_3 from './lab/rd-lab-3.mjs';
import b_rd_lab_4 from './lab/rd-lab-4.mjs';
import b_rd_lab_5 from './lab/rd-lab-5.mjs';
import b_rd_lab_6 from './lab/rd-lab-6.mjs';
import b_rd_lab_7 from './lab/rd-lab-7.mjs';
import b_rd_lab_8 from './lab/rd-lab-8.mjs';
import b_rd_lab_9 from './lab/rd-lab-9.mjs';

// neo = slug bài ĐẦU của chương (không phụ thuộc chỉ số chương). Lab đứng trước bài QUIZ cuối chương (không có quiz ⇒ cuối chương).
const LAB = [
  { neo: "rd-1-1-mot-luong", bai: b_rd_lab_1 },
  { neo: "rd-2-1-dat-ten-khoa", bai: b_rd_lab_2 },
  { neo: "rd-3-1-chuoi", bai: b_rd_lab_3 },
  { neo: "rd-4-1-list", bai: b_rd_lab_4 },
  { neo: "rd-5-1-hash", bai: b_rd_lab_5 },
  { neo: "rd-6-1-bon-khuon", bai: b_rd_lab_6 },
  { neo: "rd-7-1-multi", bai: b_rd_lab_7 },
  { neo: "rd-8-1-pubsub", bai: b_rd_lab_8 },
  { neo: "rd-9-1-bo-nho-di-dau", bai: b_rd_lab_9 },
];
const DA = null;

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
