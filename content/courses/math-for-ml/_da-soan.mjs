import { baiA } from './_bai-a.mjs';
import { baiB } from './_bai-b.mjs';
import { baiC } from './_bai-c.mjs';
import { baiD } from './_bai-d.mjs';
import { themGoc } from './_bai-goc.mjs';
import { ganQuiz } from '../_chung/quizChuong.mjs';
import { quiz } from './_quiz.mjs';
import { chenNhoLai } from './_chen-nho-lai.mjs';

/** slug → hàm dựng bài. Mỗi nhóm chương một tệp để nhiều người soạn cùng lúc không giẫm nhau. Bài chưa soạn giữ khung. */
const daViet = { ...baiA, ...baiB, ...baiC, ...baiD };

export const daSoan = (sections) => ganQuiz(themGoc(sections.map((s) => ({ ...s, lessons: s.lessons.map((l) => chenNhoLai(daViet[l.slug]?.(l) ?? l)) }))), 'math-ml', quiz);
