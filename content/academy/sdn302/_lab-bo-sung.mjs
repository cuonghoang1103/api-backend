// _lab-bo-sung.mjs — SINH TỰ ĐỘNG bởi ghep-lab.mjs (scratchpad agy-a-lab-sdn302, 06/12/2026). KHÔNG sửa tay.
// Bài LAB/ĐỀ DỰ ÁN bổ sung cho khoá đã có bài dạy + video. Bài cũ, thứ tự bài cũ và slug cũ GIỮ NGUYÊN; chỉ CHÈN thêm.
import b_sdn302_lab_1 from './lab/sdn302-lab-1.mjs';
import b_sdn302_lab_2 from './lab/sdn302-lab-2.mjs';
import b_sdn302_lab_3 from './lab/sdn302-lab-3.mjs';
import b_sdn302_lab_4 from './lab/sdn302-lab-4.mjs';
import b_sdn302_lab_5 from './lab/sdn302-lab-5.mjs';
import b_sdn302_lab_6 from './lab/sdn302-lab-6.mjs';
import b_sdn302_lab_8 from './lab/sdn302-lab-8.mjs';
import b_sdn302_du_an_cuoi_khoa from './lab/sdn302-du-an-cuoi-khoa.mjs';

// neo = slug bài ĐẦU của chương (không phụ thuộc chỉ số chương). Lab đứng trước bài QUIZ cuối chương (không có quiz ⇒ cuối chương).
const LAB = [
  { neo: "sdn302-goc-1-1-back-end", bai: b_sdn302_lab_1 },
  { neo: "sdn302-goc-3-1-expressjs", bai: b_sdn302_lab_2 },
  { neo: "sdn302-goc-3-2-nosql-mongodb", bai: b_sdn302_lab_3 },
  { neo: "sdn302-goc-6-restful-api", bai: b_sdn302_lab_4 },
  { neo: "sdn302-goc-9-10-auth", bai: b_sdn302_lab_5 },
  { neo: "sdn302-goc-15-16-baas", bai: b_sdn302_lab_6 },
  { neo: "sdn302-goc-17-19-nestjs-hono", bai: b_sdn302_lab_8 },
];
const DA = { bai: b_sdn302_du_an_cuoi_khoa, neo: "sdn302-final-exam-pe" };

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
