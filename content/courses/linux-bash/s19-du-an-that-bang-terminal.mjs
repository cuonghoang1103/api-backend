/**
 * Linux & Bash — Chương 19: Làm việc trong dự án thật bằng terminal (28/12/2026). Đứng sau Chương 18 để số chương chạy liền.
 * Nội dung từng bài ở ./du-an/*.mjs, mỗi bài viết một lần cho hai thứ tiếng; output chạy thật trên macOS (bash 3.2, Node 26.8.1).
 * Mỗi bài dựng dự án mẫu trong thư mục riêng (~/thu-linux/gio-hang, gio-hang-2 … gio-hang-7, don-hang) để không ghi đè nhau.
 * Bài 19.9 (nhiều máy) thêm tối 28/12/2026; phòng tập SSH chạy thật trên macOS.
 */
import b1 from './du-an/lnx-19-1-du-an-la.mjs';
import b2 from './du-an/lnx-19-2-nano-vim.mjs';
import b3 from './du-an/lnx-19-3-vong-sua-thu.mjs';
import b4 from './du-an/lnx-19-4-chay-du-an.mjs';
import b5 from './du-an/lnx-19-5-ket-qua-dai.mjs';
import b6 from './du-an/lnx-19-6-curl-jq.mjs';
import b7 from './du-an/lnx-19-7-psql.mjs';
import lab from './du-an/lnx-19-8-lab.mjs';
import b9 from './du-an/lnx-19-9-mot-ban-phim-nhieu-may.mjs';
import quiz from './du-an/lnx-19-10-quiz.mjs';

export default {
  title: 'Chapter 19 — Working inside a real project from the terminal|||Chương 19 — Làm việc trong dự án thật bằng terminal',
  description: 'Mở một dự án lạ và tự làm hết việc bằng terminal: tìm chữ trong mã, sửa bằng nano và vim, chạy đúng một bài test, gỡ cổng bị chiếm, đọc log dài, gọi API bằng curl với jq, hỏi PostgreSQL bằng psql; cuối chương là lab cứu một dự án hỏng năm chỗ.',
  lessons: [b1, b2, b3, b4, b5, b6, b7, lab, b9, quiz],
};
