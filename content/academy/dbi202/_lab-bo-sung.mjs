// _lab-bo-sung.mjs — SINH TỰ ĐỘNG bởi ghep-lab-academy.mjs (scratchpad agy-a-lab-dbi202, 06/12/2026). KHÔNG sửa tay.
// Bài LAB/ĐỀ DỰ ÁN bổ sung cho môn đã có bài dạy + video. Bài cũ, thứ tự bài cũ và slug cũ GIỮ NGUYÊN; chỉ CHÈN thêm.
import b_dbi202_lab_6 from './lab/dbi202-lab-6.mjs';

// neo = slug bài ĐẦU của section (không phụ thuộc chỉ số). Lab đứng trước bài QUIZ cuối section (không có quiz ⇒ cuối section).
const LAB = [
  { neo: "dbi202-slide-dbi7-3", bai: b_dbi202_lab_6 },
];
const DA = null;

const chen = (s, bai, cuoi = false) => {
  if (s.lessons.some((l) => l.slug === bai.slug)) return;
  const i = !cuoi && s.lessons.length && String(s.lessons[s.lessons.length - 1].type).toUpperCase() === 'QUIZ' ? s.lessons.length - 1 : s.lessons.length;
  s.lessons.splice(i, 0, bai);
};
export function themLab(sections) {
  const out = sections.map((s) => ({ ...s, lessons: [...s.lessons] }));
  const tim = (neo) => out.find((s) => s.lessons.some((l) => l.slug === neo));
  for (const { neo, bai } of LAB) { const s = tim(neo); if (s) chen(s, bai); }
  if (DA?.neo) { const s = tim(DA.neo); if (s) chen(s, DA.bai, DA.cuoi); }
  else if (DA?.section) out.push({ ...DA.section, lessons: [DA.bai] });
  return out;
}
