/** Mục 0 — Nghề FDE. Tên chương giữ nguyên: seeder neo chương theo bài đầu tiên và tiêu đề. */
import b1 from './s00/bat-dau-1.mjs';
import b2 from './s00/bat-dau-2.mjs';
import vaiTro from './s00/vai-tro.mjs';
import motTuan from './s00/mot-tuan.mjs';
import docTin from './s00/doc-tin.mjs';
import tuCham from './s00/tu-cham.mjs';
import gapKhach from './s00/gap-khach.mjs';
import banDo from './s00/ban-do.mjs';
import quiz from './s00/quiz.mjs';

export default {
  title: 'Section 0 — The job of a forward deployed engineer|||Mục 0 — Nghề forward deployed engineer',
  description: 'What the job is, who is hiring, where you stand, and a first look at your customer’s data.|||Nghề này là gì, ai đang tuyển, bạn đang ở đâu, và lần đầu nhìn vào dữ liệu của khách.',
  lessons: [b1, b2, vaiTro, motTuan, docTin, tuCham, gapKhach, banDo, quiz],
};
