// _lab-bo-sung.mjs — SINH TỰ ĐỘNG bởi ghep-lab.mjs (scratchpad agy-a-lab-observability-monitoring, 06/12/2026). KHÔNG sửa tay.
// Bài LAB/ĐỀ DỰ ÁN bổ sung cho khoá đã có bài dạy + video. Bài cũ, thứ tự bài cũ và slug cũ GIỮ NGUYÊN; chỉ CHÈN thêm.
import b_obs_lab_1 from './lab/obs-lab-1.mjs';
import b_obs_lab_2 from './lab/obs-lab-2.mjs';
import b_obs_lab_4 from './lab/obs-lab-4.mjs';
import b_obs_lab_5 from './lab/obs-lab-5.mjs';
import b_obs_lab_6 from './lab/obs-lab-6.mjs';
import b_obs_lab_7 from './lab/obs-lab-7.mjs';
import b_obs_lab_8 from './lab/obs-lab-8.mjs';
import b_obs_lab_9 from './lab/obs-lab-9.mjs';
import b_obs_lab_10 from './lab/obs-lab-10.mjs';
import b_obs_lab_11 from './lab/obs-lab-11.mjs';

// neo = slug bài ĐẦU của chương (không phụ thuộc chỉ số chương). Lab đứng trước bài QUIZ cuối chương (không có quiz ⇒ cuối chương).
const LAB = [
  { neo: "obs-1-1-tu-console-toi-json", bai: b_obs_lab_1 },
  { neo: "obs-2-1-docker-bat-log", bai: b_obs_lab_2 },
  { neo: "obs-4-1-bon-loai-chi-so", bai: b_obs_lab_4 },
  { neo: "obs-5-1-tre-vong-lap", bai: b_obs_lab_5 },
  { neo: "obs-6-1-span-la-gi", bai: b_obs_lab_6 },
  { neo: "obs-7-1-loi-khong-phai-log", bai: b_obs_lab_7 },
  { neo: "obs-8-1-bon-luot-tham-do", bai: b_obs_lab_8 },
  { neo: "obs-9-1-loi-hua-danh-thuc", bai: b_obs_lab_9 },
  { neo: "obs-10-1-danh-cho-ai", bai: b_obs_lab_10 },
  { neo: "obs-11-1-nam-phut-dau", bai: b_obs_lab_11 },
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
