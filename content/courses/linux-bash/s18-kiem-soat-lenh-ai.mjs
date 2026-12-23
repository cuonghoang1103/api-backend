/**
 * Linux & Bash — Chương 18: Đọc và kiểm soát lệnh AI chạy (23/12/2026). Đứng sau Phụ lục (17.x) để số chương chạy liền.
 * Nội dung từng bài ở ./ai/*.mjs, mỗi bài viết một lần cho hai thứ tiếng; mọi output chạy thật bằng ./ai/_chay.mjs (macOS, bash 3.2).
 * Slide theo từng bài, hai thứ tiếng (deck lx-18-1 … lx-18-4), tự chèn đầu bài từ ../giang; chương này không có bài 18.0 slide riêng.
 */
import b1 from './ai/b1.mjs';
import b2 from './ai/b2.mjs';
import b3 from './ai/b3.mjs';
import b4 from './ai/b4.mjs';
import lab from './ai/b5-lab.mjs';
import quiz from './ai/b6-quiz.mjs';

export default {
  title: 'Chapter 18 — Reading and controlling the commands an AI runs|||Chương 18 — Đọc và kiểm soát lệnh AI chạy',
  description: 'Terminal, shell, kernel là ai và làm gì; AI chạm vào máy bạn bằng cách nào; mổ một lệnh dài thành mảnh; năm câu hỏi trước khi cho chạy; lab mười lệnh AI đề nghị, trong đó bốn lệnh có vấn đề.',
  lessons: [b1, b2, b3, b4, lab, quiz],
};
