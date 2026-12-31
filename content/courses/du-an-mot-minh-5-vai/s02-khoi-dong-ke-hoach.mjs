/**
 * Chương 2 — Khởi động & lập kế hoạch (mũ PM) (khoá "Đồ án một mình đóng 5 vai" — du-an-mot-minh-5-vai).
 * Gồm 6 bài kiến thức (2.1–2.6), 1 bài Lab thực hành trên CT Work LF #2 (2.7, dm5-2-lab) và bài kiểm tra 10 câu (2.8, dm5-2-quiz).
 */
import { Q } from './_chung.mjs';
import B1 from './s02/b1-charter-pham-vi.mjs';
import B2 from './s02/b2-wbs-ct-work.mjs';
import B3 from './s02/b3-uoc-luong-lich.mjs';
import B4 from './s02/b4-quan-ly-rui-ro-raid.mjs';
import B5 from './s02/b5-truyen-thong-quan-tri.mjs';
import B6 from './s02/b6-report1-report2.mjs';
import B7 from './s02/b7-lab.mjs';

const QUIZ2 = [
  Q('dm5-2-q1',
    'What is the main lesson of the $170M FBI Virtual Case File failure (DOJ OIG 05-07 & IEEE Spectrum, 2005) for a PM wearing hat C1 at project kickoff?|||Bài học chính từ thất bại 170 triệu USD của dự án FBI Virtual Case File (DOJ OIG 05-07 & IEEE Spectrum, 2005) dành cho PM đội mũ C1 lúc khởi động là gì?',
    [
      'Avoid web interfaces to reduce scope|||Tránh giao diện web để giảm phạm vi',
      'Limit scope and approve changes before adding work|||Giới hạn phạm vi rồi duyệt thay đổi trước khi thêm việc',
      'Code first and confirm the scope later|||Code trước rồi xác nhận phạm vi sau',
      'Mark all features as mandatory so the schedule reflects the complete scope|||Đánh dấu mọi tính năng bắt buộc để lịch phản ánh đủ phạm vi',
    ],
    1,
    'Unfrozen scope and hundreds of uncontrolled mid-build requirement changes doomed FBI VCF (2001–2005). Locking a 1-page Charter + ≤ 60% Must-have hour cap + explicit Exclusions prevents scope collapse. Lesson 2.1.|||Phạm vi không khoá và hàng trăm lần đổi yêu cầu tự phát giữa chừng đã đánh chìm FBI VCF (2001–2005). Khoá Charter 1 trang + trần ≤ 60% giờ Must-have + mục Loại trừ rõ ràng giúp chặn vỡ phạm vi. Bài 2.1.'),

  Q('dm5-2-q2',
    'A Medium screen is worth 120 LOC. Compare four screens at L1 (50%) with three at L2 (75%). Which plan earns more, and how much?|||Một màn Medium có giá trị 120 LOC. So sánh bốn màn L1 (50%) với ba màn L2 (75%). Kế hoạch nào đạt nhiều LOC hơn và được bao nhiêu?',
    [
      'Four L1 screens earn 480 LOC|||Bốn màn L1 đạt 480 LOC',
      'Three L2 screens earn 270 LOC|||Ba màn L2 đạt 270 LOC',
      'Three L2 screens earn 180 LOC|||Ba màn L2 đạt 180 LOC',
      'Four L1 screens earn 360 LOC|||Bốn màn L1 đạt 360 LOC',
    ],
    1,
    'Smaller, deeper scope at Quality L2 (75%: 1 happy + ≥ 3 unhappy cases) yields MORE LOC points and far fewer Leakages (bugs found by the lecturer after submission that deduct points and must be fixed first) than bloated L1 screens. Lesson 2.1.|||Phạm vi gọn hơn nhưng đạt sâu Quality L2 (75%: 1 happy + ≥ 3 unhappy case) mang lại NHIỀU điểm LOC hơn và ít Leakage hơn hẳn (lỗi GV tìm ra sau khi nộp, bị trừ điểm và phải sửa trước) so với ôm nhiều màn L1 làm dở. Bài 2.1.'),

  Q('dm5-2-q3',
    'Which WBS structure obeys BOTH the PMI 100% Rule AND SWP391 Vertical-Slice grading?|||Cấu trúc WBS nào tuân thủ ĐỒNG THỜI cả Quy tắc 100% của PMI lẫn luật chấm Miền dọc của SWP391?',
    [
      'Group tasks by backend and frontend layers|||Nhóm việc theo tầng backend và frontend',
      'Group by workflow, then requirement, then role tasks|||Nhóm theo luồng, rồi yêu cầu, rồi việc của từng vai',
      'Group each screen by layer and assign separate LOC owners to its frontend and backend|||Chia mỗi màn theo tầng và giao LOC riêng cho frontend và backend',
      'Group only the UI screens by workflow|||Chỉ nhóm các màn UI theo luồng',
    ],
    1,
    'A deliverable-oriented WBS covers 100% of in-scope work (screens, Non-UI jobs N1–N6, docs, CI, tests) and assigns each Req vertically to one LOC owner under the Single-Name Rule, with independent cross-hat review. Lesson 2.2.|||WBS hướng sản phẩm bàn giao phủ đủ 100% việc trong phạm vi (màn hình, job Non-UI N1–N6, hồ sơ, CI, test) và giao dọc từng Req cho một chủ LOC theo Luật Một Tên Duy Nhất, kèm review chéo độc lập. Bài 2.2.'),

  Q('dm5-2-q4',
    'Why is attaching a real CT Work ticket ID (e.g., LF-22) to every Git branch and commit a strong change-management & audit habit aligned with ISO/IEC 27001?|||Vì sao gắn mã thẻ CT Work thật (vd LF-22) vào mọi nhánh và commit Git lại là thói quen kiểm soát thay đổi & kiểm toán tốt phù hợp ISO/IEC 27001?',
    [
      'It lets Git verify that each commit belongs to the correct project automatically|||Nó giúp Git tự kiểm tra mỗi commit thuộc đúng dự án',
      'It links changes to approved work and review|||Nó nối thay đổi với công việc được duyệt và review',
      'It increases the LOC score for every ticket|||Nó tăng điểm LOC cho mỗi ticket',
      'It protects the repository against leaks|||Nó bảo vệ repository khỏi rò rỉ',
    ],
    1,
    'ISO/IEC 27001 Annex A.8.32 requires a formal change-control process (authorization, testing, review); linking branches, PRs, and commits to approved tickets is a common engineering practice to prove traceability when auditors sample changes. Lesson 2.2.|||ISO/IEC 27001 Phụ lục A.8.32 yêu cầu có quy trình kiểm soát thay đổi chính thức; gắn mã thẻ đã duyệt vào nhánh, PR và commit là cách phổ biến để chứng minh truy vết khi kiểm toán viên lấy mẫu thay đổi. Bài 2.2.'),

  Q('dm5-2-q5',
    'You estimate 24 raw study hours in Week 4 (with a 0.75 focus factor) and want a healthy 15–20% schedule buffer. Roughly how many hours of planned work should you commit to Week 4?|||Bạn có 24 giờ học thô ở Tuần 4 (hệ số tập trung 0,75) và muốn giữ bộ đệm 15–20% lành mạnh. Bạn nên cam kết khoảng bao nhiêu giờ khối lượng kế hoạch cho Tuần 4?',
    [
      'About 24 hours|||Khoảng 24 giờ',
      'About 18 hours|||Khoảng 18 giờ',
      'About 14.5–15 hours|||Khoảng 14,5–15 giờ',
      'About 12–13 hours|||Khoảng 12–13 giờ',
    ],
    2,
    '24 raw hours × 0.75 = 18 real focus hours; loading at 80–85% (~14.5–15h) leaves a real 15–20% buffer against Planning Fallacy and unexpected debugging while keeping Sunday as a light review (≤ 1h) and rest day. Lesson 2.3.|||24 giờ thô × 0,75 = 18 giờ tập trung thật; xếp tải 80–85% (~14,5–15 giờ) chừa ra đúng 15–20% bộ đệm chống Ngụy biện Lập kế hoạch và lỗi phát sinh mà vẫn giữ Chủ nhật là ngày review nhẹ (≤ 1 giờ) và nghỉ ngơi phần còn lại. Bài 2.3.'),

  Q('dm5-2-q6',
    'On LabFlow AI, why does Gate G0 (Week 2 PostgreSQL exclusion-constraint spike) sit BEFORE building 20 CRUD screens, and why is S22 on the Critical Path while S47 PDF export is not?|||Trên LabFlow AI, vì sao Cổng nội bộ G0 (spike ràng buộc chống trùng PostgreSQL ở Tuần 2) được đặt TRƯỚC khi làm 20 màn CRUD, và vì sao S22 nằm trên Đường găng còn S47 xuất PDF thì không?',
    [
      'Booking depends on G0, while S47 has scheduling slack|||Đặt phòng phụ thuộc G0, còn S47 có thời gian dự phòng',
      'G0 is a prerequisite for creating any table|||G0 là điều kiện để tạo bất kỳ bảng nào',
      'S47 needs more coding effort so it must come after every CRUD screen|||S47 cần nhiều công hơn nên phải làm sau mọi màn CRUD',
      'G0 is only for infrastructure work|||G0 chỉ dành cho công việc hạ tầng',
    ],
    0,
    'Front-loading technical unknowns into Gate G0 avoids a Sydney Opera House-style rework disaster, and knowing your Critical Path tells you which delays actually threaten the gate. Lesson 2.3.|||Kéo rủi ro kỹ thuật lên Cổng G0 tránh cảnh đập đi xây lại kiểu Nhà hát Sydney, và nắm rõ Đường găng giúp bạn biết cú trễ nào thật sự đe doạ mốc nộp. Bài 2.3.'),

  Q('dm5-2-q7',
    'In a RAID Log, your lecturer has NOT yet confirmed whether PostgreSQL is allowed instead of MySQL, and meanwhile your Week-11 feedback says "Email Service is missing from the Student UC diagram." How should you classify those two items?|||Trong sổ RAID, giảng viên CHƯA xác nhận có cho dùng PostgreSQL thay MySQL hay không, còn trong góp ý Tuần 11 thầy ghi "Thiếu Email Service trong sơ đồ UC Student." Bạn phân loại hai mục này thế nào?',
    [
      'Both are defects because each one can prevent the lecturer from accepting the report|||Cả hai là defect vì đều có thể khiến giảng viên từ chối báo cáo',
      'Database approval is an assumption, missing actors are an issue|||Duyệt cơ sở dữ liệu là giả định, thiếu actor là vấn đề đã xảy ra',
      'Both are Risks that you can ignore until Week 10|||Cả hai đều là Rủi ro có thể mặc kệ tới Tuần 10',
      'PostgreSQL approval is an Exclusion; the lecturer feedback is an Assumption|||Duyệt PostgreSQL là Exclusion; góp ý thầy là Assumption',
    ],
    1,
    'Separating Risks (future), Assumptions (unverified beliefs), Issues (active problems right now), and Dependencies (waiting on external approval) keeps RAID sharp and actionable, avoiding TSB Bank 2018-style blind spots. Lesson 2.4.|||Tách rạch ròi Risk (tương lai), Assumption (giả định chưa kiểm), Issue (vấn đề đang xảy ra) và Dependency (chờ bên ngoài) giữ cho sổ RAID sắc nét và hành động được, tránh điểm mù kiểu TSB Bank 2018. Bài 2.4.'),

  Q('dm5-2-q8',
    'On Wednesday of Week 5, you realize a nasty bug + midterm exam will push your Iteration-2 Critical Path back by 2 days. Following the Communication & Escalation Ladder (Lesson 2.5), what should you do?|||Vào thứ Tư Tuần 5, bạn nhận ra một bug nặng + lịch thi giữa kỳ sẽ làm Đường găng Iteration 2 trễ 2 ngày. Theo Thang Leo thang Truyền thông (Bài 2.5), bạn nên làm gì?',
    [
      'Wait for the next review to mention the slip|||Đợi buổi review sau mới báo chậm',
      'Report the delay and promise to recover without changing any commitments|||Báo chậm rồi hứa bù tiến độ mà không đổi cam kết nào',
      'Report the slip and propose a scope trade-off|||Báo chậm tiến độ và đề xuất điều chỉnh phạm vi',
      'Remove failing tests to recover time|||Bỏ test lỗi để lấy lại thời gian',
    ],
    2,
    'The No-Surprises Rule & Hourensou mean surfacing risks early with structured trade-off options, never hiding delays or dumping raw problems upward. Lesson 2.5.|||Luật Không bất ngờ & Hourensou đòi hỏi báo sớm kèm phương án đánh đổi có cấu trúc, không giấu trễ và cũng không đẩy vấn đề thô lên trên. Bài 2.5.'),

  Q('dm5-2-q9',
    'What is the right build order between Report 2 Project Tracking (Excel) and Report 2 Project Management Plan (Word), and what are two real template traps you must fix in the Excel workbook?|||Thứ tự dựng đúng giữa Report 2 Project Tracking (Excel) và Report 2 Project Management Plan (Word) là gì, và hai cái bẫy kỹ thuật thật nào bạn phải sửa trong file Excel mẫu?',
    [
      'Start with Word and leave the spreadsheet formulas untouched to preserve the template|||Làm Word trước và giữ nguyên công thức Excel để bảo toàn mẫu',
      'Start with Excel, remove the dropdown from column G and repair the broken WBS formulas|||Làm Excel trước, bỏ danh sách chọn ở cột G rồi sửa công thức lỗi ở WBS',
      'Delete the Q&A and Issues sheets to make the Excel file shorter|||Xoá bớt sheet Q&A và Issues cho file Excel gọn hơn',
      'Type "Completed" into Actual Effort and keep 5 fake student names in RACI|||Gõ chữ "Completed" vào cột Actual Effort và giữ 5 tên sinh viên giả trong RACI',
    ],
    1,
    'Excel Tracking is the numerical source of truth for PMP §1.1 & §1.2; clearing Scope col G validation and repairing WBS #REF! summary cells eliminates two of the most common submission bugs. Lesson 2.6.|||Excel Tracking là nguồn số liệu chuẩn cho PMP §1.1 & §1.2; xoá Data Validation lỗi ở cột G Scope và sửa ô tổng #REF! của WBS loại bỏ hai lỗi kỹ thuật phổ biến nhất khi nộp bài. Bài 2.6.'),

  Q('dm5-2-q10',
    'Before exporting Report 1 and Report 2 to PDF for submission, what should hat C5 (QA) run to prevent template contamination and hidden PII/metadata leaks?|||Trước khi xuất Report 1 và Report 2 sang PDF để nộp, mũ C5 (QA) cần chạy kiểm tra gì để chặn nhiễm bẩn tệp mẫu và rò rỉ PII/siêu dữ liệu ẩn?',
    [
      'Export to PDF first because conversion removes template data and hidden authors|||Xuất PDF trước vì chuyển đổi sẽ xoá dữ liệu mẫu và tên tác giả ẩn',
      'Audit the reports, screenshots and document metadata|||Rà báo cáo, ảnh chụp màn hình và metadata tài liệu',
      'Add covers and check the project name|||Thêm bìa rồi kiểm tra tên dự án',
      'Review only the final change log|||Chỉ rà nhật ký thay đổi cuối',
    ],
    1,
    'A 10-minute C5 Red-Pen + Document Inspector pass catches leftover sample text, broken TOCs, formula drift, and hidden metadata before your lecturer ever sees the file. Lesson 2.6 & Lab 2.7.|||10 phút soát Bút đỏ + Document Inspector dưới mũ C5 bắt sạch chữ mẫu cũ, mục lục lệch trang, sai công thức và siêu dữ liệu ẩn trước khi giảng viên mở file. Bài 2.6 & Lab 2.7.'),
];

export default {
  title: 'Chapter 2 — Project Kickoff & Planning (PM Hat)|||Chương 2 — Khởi động & lập kế hoạch (mũ PM)',
  description: 'Trọn bộ kỹ năng khởi động & lập kế hoạch dự án dưới mũ PM (C1): Project Charter & khoá phạm vi (MoSCoW trần 60% giờ, MaxLOC/Quality L2, Limitations vs Exclusions, OWASP API9 Shadow API), dựng WBS theo Quy tắc 100% & ánh xạ 46 Req × 5 việc lên CT Work, ước lượng & lập lịch 3 iteration (PERT, Phép thử tải, Đường găng, Gate G0/M1–M3, Bộ đệm & Feature Freeze), quản lý rủi ro RAID sống từ Ngày 1, kế hoạch truyền thông & quản trị (GV = Khách hàng/Nhà tài trợ), viết chuẩn Report 1 & Report 2 (PMP + Tracking 6 sheet kèm sửa 3 bẫy mẫu & 10 lỗi bút đỏ), Lab khởi động trên CT Work LF #2 và Kiểm tra 10 câu.',
  lessons: [
    B1,
    B2,
    B3,
    B4,
    B5,
    B6,
    B7,
    {
      title: '2.8 — Chapter 2 Quiz|||2.8 — Kiểm tra Chương 2',
      slug: 'dm5-2-quiz',
      type: 'QUIZ',
      isFreePreview: true,
      description: 'Mười câu hỏi tình huống bao trọn Chương 2: bài học FBI Virtual Case File 2005, phép toán MaxLOC & Quality L2 + Leakage, WBS Quy tắc 100% & ISO 27001 A.8.32 truy vết thay đổi, Phép thử tải & Đường găng + Gate G0, phân loại RAID (TSB Bank 2018), Thang leo thang truyền thông, thứ tự dựng Tracking → PMP + sửa bẫy Excel và soát Bút đỏ C5.',
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Quiz</span>
<h2>2.8 — Check your mastery of Project Kickoff &amp; Planning</h2>
<p class="lead">Ten scenario-based questions covering Lessons 2.1–2.7. Aim for at least 8/10 before moving on to Chapter 3 (Weekly Operating Rhythm &amp; Enterprise Reporting). Every explanation points directly back to the lesson to review.</p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Kiểm tra</span>
<h2>2.8 — Kiểm tra độ nắm vững Khởi động &amp; Lập kế hoạch (mũ PM)</h2>
<p class="lead">Mười câu hỏi tình huống bao trọn Bài 2.1–2.7. Hãy đặt mục tiêu đạt tối thiểu 8/10 trước khi sang Chương 3 (Nhịp vận hành &amp; Báo cáo như doanh nghiệp). Mỗi giải thích đều chỉ rõ bài cần đọc lại.</p>
</div>
`,
      quiz: { timeLimitSeconds: 900, questions: QUIZ2 },
    },
  ],
};
