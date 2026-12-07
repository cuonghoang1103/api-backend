// _lab-bo-sung.mjs — SINH TỰ ĐỘNG bởi ghep-lab-academy.mjs (scratchpad agy-a-lab-prf192, 06/12/2026). KHÔNG sửa tay.
// Bài LAB/ĐỀ DỰ ÁN bổ sung cho môn đã có bài dạy + video. Bài cũ, thứ tự bài cũ và slug cũ GIỮ NGUYÊN; chỉ CHÈN thêm.
import b_prf192_lab_1 from './lab/prf192-lab-1.mjs';
import b_prf192_lab_2 from './lab/prf192-lab-2.mjs';
import b_prf192_lab_3 from './lab/prf192-lab-3.mjs';
import b_prf192_lab_4 from './lab/prf192-lab-4.mjs';
import b_prf192_lab_5 from './lab/prf192-lab-5.mjs';
import b_prf192_lab_6 from './lab/prf192-lab-6.mjs';
import b_prf192_lab_7 from './lab/prf192-lab-7.mjs';
import b_prf192_lab_8 from './lab/prf192-lab-8.mjs';
import b_prf192_lab_9 from './lab/prf192-lab-9.mjs';
import b_prf192_lab_10 from './lab/prf192-lab-10.mjs';
import b_prf192_du_an_cuoi_khoa from './lab/prf192-du-an-cuoi-khoa.mjs';

// neo = slug bài ĐẦU của section (không phụ thuộc chỉ số). Lab đứng trước bài QUIZ cuối section (không có quiz ⇒ cuối section).
const LAB = [
  { neo: "prf192-1-0a-slides-nhap-mon-lap-trinh", bai: b_prf192_lab_1 },
  { neo: "prf192-2-0a-slides-bien-kieu-du-lieu", bai: b_prf192_lab_2 },
  { neo: "prf192-3-0-slides-bieu-thuc-toan-tu", bai: b_prf192_lab_3 },
  { neo: "prf192-4-0a-slides-cau-truc-re-nhanh", bai: b_prf192_lab_4 },
  { neo: "prf192-5-0a-slides-module-cohesion-coupling", bai: b_prf192_lab_5 },
  { neo: "prf192-6-0a-slides-con-tro-co-ban", bai: b_prf192_lab_6 },
  { neo: "prf192-7-0a-slides-thu-vien-chuan", bai: b_prf192_lab_7 },
  { neo: "prf192-8-0a-slides-mang-mot-chieu", bai: b_prf192_lab_8 },
  { neo: "prf192-9-0a-slides-chuoi-nhap-xuat", bai: b_prf192_lab_9 },
  { neo: "prf192-10-0a-slides-tep-tin-mo-tep", bai: b_prf192_lab_10 },
];
const DA = { bai: b_prf192_du_an_cuoi_khoa, neo: "prf192-final-exam-pe", cuoi: true };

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
