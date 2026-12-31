import { baiA } from './_bai-a.mjs';
import { baiB } from './_bai-b.mjs';
import { baiC } from './_bai-c.mjs';
import { baiD } from './_bai-d.mjs';
import { baiE } from './_bai-e.mjs';
import { baiF } from './_bai-f.mjs';

/** slug → hàm dựng bài. Mỗi nhóm chương một tệp để nhiều người soạn cùng lúc không giẫm nhau. Bài chưa soạn giữ khung. */
const daViet = { ...baiA, ...baiB, ...baiC, ...baiD, ...baiE, ...baiF };

export const daSoan = (sections) => sections.map((s) => ({ ...s, lessons: s.lessons.map((l) => daViet[l.slug]?.(l) ?? l) }));
