/**
 * Chương 2 — Ticket và ước lượng (khoá agile-teamwork). Soạn 24/11/2026, agent agt.
 * Mỗi bài một tệp trong ./s02/; ./s02/_ma.mjs là tệp SINH (mã lab + output thật, Node 22.22.2) bởi scratchpad/agt/lab/ch2/tao-ma.mjs.
 * Slug + title 4 bài cũ GIỮ NGUYÊN theo khung (agl-2-1 … agl-2-4); thêm agl-2-5-lab và agl-2-6-quiz (đã thêm vào khung trong ../agile-teamwork.mjs).
 */
import { Q } from './_chung.mjs';
import B1 from './s02/b1-ticket.mjs';
import B2 from './s02/b2-chia-nho.mjs';
import B3 from './s02/b3-uoc-luong.mjs';
import B4 from './s02/b4-ct-work.mjs';
import B5 from './s02/b5-lab.mjs';

const QUIZ2 = [
  Q('agl2-1', 'Which acceptance criterion is testable?|||Tiêu chí chấp nhận nào kiểm thử được?', [
    'Keep the booking page fast during busy periods|||Giữ trang đặt lịch chạy nhanh khi đông người dùng',
    'Reject a booking that overlaps TB-07’s 10:00–11:00 slot|||Từ chối đặt trùng khung 10:00–11:00 của TB-07',
    'Handle all overlapping bookings correctly for every device|||Xử lý đúng mọi lịch đặt trùng nhau trên các thiết bị',
    'Test booking conflicts before merging the feature|||Kiểm tra trùng lịch trước khi merge tính năng',
  ], 1, 'Concrete data, one action, an observable result. Lesson 2.1.|||Dữ liệu cụ thể, một hành động, một kết quả nhìn thấy được. Bài 2.1.'),
  Q('agl2-2', 'An AC says only "the Book button is disabled for devices under maintenance". What is the risk?|||Một AC chỉ ghi "nút Đặt bị khoá với thiết bị đang bảo trì". Rủi ro là gì?', [
    'The disabled button may block all API clients|||Nút bị vô hiệu có thể chặn mọi client API',
    'The API may still accept direct bookings|||API vẫn có thể nhận yêu cầu đặt trực tiếp',
    'The browser may reject bookings for other devices|||Trình duyệt có thể từ chối đặt thiết bị khác',
    'The server may mark the device as available again|||Server có thể đánh dấu thiết bị là sẵn sàng trở lại',
  ], 1, 'Write rules as server behaviour (the API returns 409). Broken access control is OWASP Top 10:2021 A01. Lesson 2.1.|||Viết luật thành hành vi máy chủ (API trả 409). Kiểm soát truy cập hỏng là OWASP Top 10:2021 A01. Bài 2.1.'),
  Q('agl2-3', 'What does the Scrum Guide 2020 say about a "Definition of Ready"?|||Scrum Guide 2020 nói gì về "Definition of Ready"?', [
    'It defines readiness as a formal commitment|||Tài liệu định nghĩa readiness là cam kết chính thức',
    'It leaves readiness checklists to teams|||Nhóm tự quyết định checklist sẵn sàng',
    'It requires a checklist of at least five items|||Tài liệu yêu cầu checklist ít nhất năm mục',
    'It replaces the Definition of Done for planning|||Tài liệu thay Definition of Done lúc lập kế hoạch',
  ], 1, 'DoR is a team agreement, not part of Scrum; keep it short. Lesson 2.1.|||DoR là thoả thuận của nhóm, không thuộc Scrum; giữ nó ngắn. Bài 2.1.'),
  Q('agl2-4', 'In lesson 2.2 the team splits LabFlow by layer (two React, two Spring, one DB/test). What did the script show?|||Ở bài 2.2 nhóm chia LabFlow theo tầng (hai React, hai Spring, một DB/test). Script cho thấy gì?', [
    'All five members had equal graded LOC and no handoffs|||Cả năm người có số dòng được chấm bằng nhau và không bàn giao',
    'Three members had zero graded LOC and 56 handoffs|||Ba người có 0 dòng được chấm và 56 lượt bàn giao',
    'Two members had zero graded LOC and 28 handoffs|||Hai người có 0 dòng được chấm và 28 lượt bàn giao',
    'One member had zero graded LOC and 14 handoffs|||Một người có 0 dòng được chấm và 14 lượt bàn giao',
  ], 1, 'The exercise assigns one owner per screen. Splitting by layer leaves some members without graded screens and creates handoffs. A full-stack slice keeps the work together.|||Bài tập giao mỗi màn hình cho một người. Chia theo tầng khiến vài thành viên không có màn để chấm và phát sinh bàn giao. Chia theo chức năng giúp một người làm trọn luồng.'),
  Q('agl2-5', 'S22 (booking wizard) is estimated at 8 points. Which split is a vertical slice?|||S22 (wizard đặt lịch) được ước 8 điểm. Cách cắt nào là lát dọc?', [
    'Build every database table for the wizard|||Dựng đủ bảng dữ liệu cho quy trình đặt lịch',
    'Book one slot with overlap checks|||Đặt một khung giờ và kiểm tra trùng',
    'Implement each wizard screen as a UI task|||Làm từng màn hình như một việc UI riêng',
    'Keep the entire wizard in one larger ticket|||Giữ cả quy trình trong một ticket lớn',
  ], 1, 'SPIDR: Paths, then Data, Rules, Interfaces — each slice demonstrable, same owner. Lesson 2.2.|||SPIDR: Paths, rồi Data, Rules, Interfaces — lát nào cũng demo được, cùng một người chủ. Bài 2.2.'),
  Q('agl2-6', 'Why is the leader told never to say their estimate first?|||Vì sao trưởng nhóm được dặn đừng bao giờ nói con số của mình trước?', [
    'The leader’s estimate is excluded from the result|||Ước lượng của trưởng nhóm bị loại khỏi kết quả',
    'It anchors others and hides disagreement|||Nó tạo mốc neo và che bất đồng',
    'Scrum assigns all estimation to the Product Owner|||Scrum giao mọi việc ước lượng cho Product Owner',
    'The meeting runs longer when the leader speaks first|||Cuộc họp kéo dài khi trưởng nhóm nói trước',
  ], 1, '200 simulated sessions: hidden risks surfaced 1.38/3 when anchored vs 2.92/3 with simultaneous reveal. Lesson 2.3.|||200 buổi mô phỏng: rủi ro ẩn lộ 1,38/3 khi bị neo so với 2,92/3 khi lật cùng lúc. Bài 2.3.'),
  Q('agl2-7', 'A ticket of 5 points is 90% done at the end of the sprint. How much does it add to velocity?|||Một ticket 5 điểm làm được 90% khi hết sprint. Nó cộng bao nhiêu vào velocity?', [
    '4.5', '5', '0', '2.5',
  ], 2, 'Velocity counts only items that met the Definition of Done. Lesson 2.3.|||Velocity chỉ đếm mục đã đạt Definition of Done. Bài 2.3.'),
  Q('agl2-8', 'With velocities 14, 21, 17 and 12, what did the lesson’s five-sprint simulation estimate?|||Với velocity 14, 21, 17 và 12, mô phỏng năm sprint trong bài ước tính gì?', [
    'About 90% for 96 points at the average pace|||Khoảng 90% cho 96 điểm theo tốc độ trung bình',
    'About 3% for 96 points and 90% for 70|||Khoảng 3% cho 96 điểm và 90% cho 70 điểm',
    'About 100% for 96 points with weekend work|||Khoảng 100% cho 96 điểm nếu làm cuối tuần',
    'About 50% for any scope over five sprints|||Khoảng 50% cho mọi phạm vi trong năm sprint',
  ], 1, 'Monte Carlo over past velocity: range + probability + the scope lever. Lesson 2.3.|||Monte Carlo trên velocity quá khứ: khoảng + xác suất + cần gạt phạm vi. Bài 2.3.'),
  Q('agl2-9', 'A QR check-in screen has grading Level 3 and an estimate of 8 points. Is that inconsistent?|||Màn hình check-in QR có Level chấm bài là 3 và ước lượng 8 điểm. Có mâu thuẫn không?', [
    'Yes, points must match the grading Level|||Có, điểm phải khớp Level dùng để chấm',
    'No, Level grades screens and points estimate effort|||Không, Level chấm màn hình, điểm đo công sức',
    'Yes, Level must increase to match the estimate|||Có, Level phải tăng theo ước lượng',
    'No, points measure hours and Level measures days|||Không, điểm đo giờ còn Level đo ngày',
  ], 1, 'Points are for planning, Levels for grading. Lesson 2.3.|||Điểm để lập kế hoạch, Level để chấm. Bài 2.3.'),
  Q('agl2-10', 'Before importing tickets into a project tracker, which step protects the backlog?|||Trước khi nhập ticket vào công cụ quản lý dự án, bước nào giúp bảo vệ backlog?', [
    'Import all drafts before checking the required fields|||Nhập mọi bản nháp trước khi kiểm tra trường bắt buộc',
    'Validate tickets and parse the exported CSV again|||Kiểm ticket rồi đọc lại CSV đã xuất bằng parser',
    'Review the column headings in a plain text editor|||Xem tiêu đề các cột trong trình soạn thảo văn bản',
    'Let the AI helper fill gaps after the import|||Để trợ lý AI điền chỗ thiếu sau khi nhập',
  ], 1, 'The Definition of Ready is enforced before import; tokens stay private; AI only proposes. Lessons 2.4–2.5.|||Definition of Ready được áp trước khi nhập; token giữ riêng; AI chỉ đề xuất. Bài 2.4–2.5.'),
];

export default {
  title: 'Chapter 2 — Tickets and estimation|||Chương 2 — Ticket và ước lượng',
  description: 'Từ user story tới việc làm được trong vài ngày: ticket có tiêu chí Given/When/Then bám luật nghiệp vụ và script soát Definition of Ready chạy thật; chia theo màn hình/lát dọc với đếm LOC SWP391 từng người (chia theo tầng ⇒ 3 người 0 LOC); story point, planning poker mô phỏng 200 buổi, velocity và dự báo Monte Carlo; vận hành trên CT Work; lab backlog iteration 1 cho LabFlow.',
  lessons: [B1, B2, B3, B4, B5,
    {
      title: '2.6 — Chapter 2 quiz|||2.6 — Kiểm tra Chương 2',
      slug: 'agl-2-6-quiz',
      type: 'QUIZ',
      isFreePreview: true,
      description: 'Mười câu: tiêu chí kiểm thử được, luật phải nằm ở máy chủ, Definition of Ready trong Scrum Guide, chia theo tầng hay theo màn, lát cắt dọc, hiệu ứng mỏ neo, velocity chỉ đếm Done, dự báo có xác suất, điểm khác Level LOC, nhập ticket an toàn.',
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Quiz</span>
<h2>Check what stuck</h2>
<p class="lead">Ten questions drawn from the tickets, scripts and numbers of this chapter. Every explanation names the lesson to reread.</p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Kiểm tra</span>
<h2>Xem thử đọng lại được gì</h2>
<p class="lead">Mười câu lấy từ chính các ticket, script và con số trong chương. Lời giải câu nào cũng chỉ ra bài cần đọc lại.</p>
</div>
`,
      quiz: { timeLimitSeconds: 900, questions: QUIZ2 },
    },
  ],
};
