/** Sáu bài "Lấy lại gốc toán" chèn vào Mục 0, ngay sau bài 0.2. Xem _goc.mjs. */
import { goc1 } from './g1-so-am.mjs';
import { goc2 } from './g2-phan-so.mjs';
import { goc3 } from './g3-luy-thua.mjs';
import { goc4 } from './g4-truc-mui-ten.mjs';
import { goc5 } from './g5-chu-thay-so.mjs';
import { goc6 } from './g6-do-thi.mjs';

export const baiGoc = [goc1, goc2, goc3, goc4, goc5, goc6];
const SAU = 'math-ml-0-2-neu-da-hoc-ml';
const BAN_DO = 'math-ml-0-9-bat-dau-hoc-xong';

/** Chèn sáu bài gốc vào Mục 0 và sửa số bài của Mục 0 trên "Bản đồ toàn khoá" (bản đồ đếm từ khung nên chưa biết sáu bài này). */
export function themGoc([muc0, ...conLai]) {
  const i = muc0.lessons.findIndex((l) => l.slug === SAU);
  if (i < 0) throw new Error(`không thấy bài ${SAU} để chèn phần gốc toán`);
  const cu = muc0.lessons.filter((l) => !/-bat-dau-/.test(l.slug)).length + 2;
  const moi = cu + baiGoc.length;
  const lessons = muc0.lessons.map((l) => (l.slug !== BAN_DO ? l : { ...l, content: [[`<span class="lz-lnote">${cu} lessons</span>`, `<span class="lz-lnote">${moi} lessons, six of them rebuild your math basics</span>`], [`<span class="lz-lnote">${cu} bài — `, `<span class="lz-lnote">${moi} bài, có sáu bài lấy lại gốc toán — `]].reduce((t, [a, b]) => {
    if (!t.includes(a)) throw new Error('bản đồ toàn khoá đổi mẫu, sửa lại themGoc');
    return t.replace(a, b);
  }, l.content) }));
  lessons.splice(i + 1, 0, ...baiGoc);
  return [{ ...muc0, lessons }, ...conLai];
}
