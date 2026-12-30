// _lab-bo-sung.mjs — SINH TỰ ĐỘNG bởi ghep-lab.mjs (scratchpad agy-a-lab-linux-bash, 06/12/2026). Lab 4–7 và 2 thêm tay 30/12/2026.
// Bài LAB/ĐỀ DỰ ÁN bổ sung cho khoá đã có bài dạy + video. Bài cũ, thứ tự bài cũ và slug cũ GIỮ NGUYÊN; chỉ CHÈN thêm.
import b_lnx_lab_1 from './lab/lnx-lab-1.mjs';
import b_lnx_lab_2 from './lab/lnx-lab-2.mjs';
import b_lnx_lab_3 from './lab/lnx-lab-3.mjs';
import b_lnx_lab_4 from './lab/lnx-lab-4.mjs';
import b_lnx_lab_5 from './lab/lnx-lab-5.mjs';
import b_lnx_lab_6 from './lab/lnx-lab-6.mjs';
import b_lnx_lab_7 from './lab/lnx-lab-7.mjs';

// neo = slug bài ĐẦU của chương (không phụ thuộc chỉ số chương). Lab đứng trước bài QUIZ cuối chương (không có quiz ⇒ cuối chương).
const LAB = [
  { neo: "lnx-1-0-slides", bai: b_lnx_lab_1 },
  { neo: "lnx-2-0-slides", bai: b_lnx_lab_2 },
  { neo: "lnx-3-0-slides", bai: b_lnx_lab_3 },
  { neo: "lnx-4-0-slides", bai: b_lnx_lab_4 },
  { neo: "lnx-5-0-slides", bai: b_lnx_lab_5 },
  { neo: "lnx-6-0-slides", bai: b_lnx_lab_6 },
  { neo: "lnx-7-0-slides", bai: b_lnx_lab_7 },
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
