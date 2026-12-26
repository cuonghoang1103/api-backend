/**
 * SWP391 · nhánh "React + Spring Boot + PostgreSQL" (thêm 26/12/2026) — đặt CUỐI danh sách sections (exam_chapter_map lưu sortOrder).
 * Dành cho nhóm đã được giảng viên duyệt công nghệ; các chương chính vẫn dạy Servlet/JSP + MySQL theo guide.
 * Ghép từ nhanhSpring-1…5.mjs; mã và output ở nhanhSpring-ma.mjs (sinh từ dự án mẫu đã chạy thật).
 */
import { bi } from './_slides.mjs';
import { R1, songNgu } from './nhanhSpring-1.mjs';
import { R2 } from './nhanhSpring-2.mjs';
import { R3 } from './nhanhSpring-3.mjs';
import { R4 } from './nhanhSpring-4.mjs';
import { R5, QR } from './nhanhSpring-5.mjs';

const dung = ({ than, ...bai }) => ({ ...bai, content: songNgu(bi, than(true), than(false)) });

export default {
  title: 'React + Spring Boot + PostgreSQL track (only when your teacher has approved this stack)|||Nhánh React + Spring Boot + PostgreSQL (chỉ khi giảng viên đã duyệt công nghệ này)',
  description: 'Cho nhóm được dùng công nghệ khác với guide: có nên chọn không và xin duyệt thế nào, dựng khung dự án, một chức năng trọn vẹn từ yêu cầu tới test với mã chạy thật, SDS điền sẵn, demo và hỏi đáp.',
  lessons: [...[R1, R2, R3, R4, R5].map(dung), QR],
};
