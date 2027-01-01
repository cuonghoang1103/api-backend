/**
 * Chương 11 — Hồ sơ cuối & bảo vệ 8–9 điểm (khoá "Đồ án một mình đóng 5 vai" — du-an-mot-minh-5-vai).
 * Gồm 5 bài kiến thức (11.1–11.5), 1 bài Lab tổng duyệt bảo vệ trên CT Work LF #2 (11.6, dm5-11-lab) và bài kiểm tra 10 câu (11.7, dm5-11-quiz).
 */
import { Q } from './_chung.mjs';
import B1 from './s11/b1-report7-rtm.mjs';
import B2 from './s11/b2-slide-demo-plan-b.mjs';
import B3 from './s11/b3-hoi-dong-5-vai.mjs';
import B4 from './s11/b4-rubric-tong-duyet.mjs';
import B5 from './s11/b5-trung-thuc-5-vai-ai.mjs';
import B6 from './s11/b6-lab.mjs';

const QUIZ11 = [
  Q('dm5-11-q1',
    'When pasting frozen Report 1–6 sections into the Report 7 template in Word, which paste mode keeps tables/images intact while preserving Report 7\'s uniform fonts and headings?|||Khi dán nội dung bản cuối Report 1–6 vào file mẫu Report 7 trong Word, chế độ dán nào vừa giữ nguyên bảng/ảnh vừa ăn đúng font và style Heading đồng nhất của Report 7?',
    [
      'Keep Text Only (strips all tables and images so you can retype them)|||Keep Text Only (xoá sạch bảng và ảnh để gõ lại từ đầu)',
      'Keep Source Formatting so every imported section retains its original headings|||Dùng Keep Source Formatting để từng phần giữ tiêu đề gốc',
      'Use Destination Styles, apply heading styles and refresh the cross-references|||Dùng Destination Styles, áp dụng kiểu tiêu đề rồi cập nhật tham chiếu chéo',
      'Screenshot every page of Report 1–6 and paste them as PNG images into Report 7|||Chụp màn hình từng trang Report 1–6 rồi dán dạng ảnh PNG vào Report 7',
    ],
    2,
    'Use Destination Styles preserves tables/images while enforcing Report 7\'s typography cleanly; real Heading styles + F9 keep TOC and Figure/Table numbering error-free. Lesson 11.1.|||Use Destination Styles giữ nguyên bảng/ảnh mà vẫn ăn đúng kiểu chữ Report 7; dùng Heading thật + F9 giúp Mục lục và số Figure/Table không bao giờ lỗi. Bài 11.1.'),

  Q('dm5-11-q2',
    'In your final 14-column bidirectional Requirement Traceability Matrix (RTM), what do (A) a blank SDS § cell on a "Coded" or "Tested" UC row, and (B) an "Orphan Test" (a test linked to zero UC/BR) indicate?|||Trong Ma trận truy vết yêu cầu hai chiều (RTM) 14 cột cuối cùng, (A) một ô SDS § trống trên dòng UC đã "Coded" hoặc "Tested" và (B) một "Test mồ côi" (không trỏ về UC/BR nào) báo hiệu điều gì?',
    [
      'A cosmetic gap and a test that already covers the entire workflow|||Lỗi hình thức và test đã phủ cả luồng',
      'A missing design link and a test with no requirement linked to it|||Thiếu liên kết thiết kế và có test chưa nối với yêu cầu nào',
      'An unnecessary feature and a test proving full coverage|||Tính năng thừa và test chứng minh độ phủ đầy đủ',
      'A missing test result and a requirement without a design diagram|||Thiếu kết quả test và yêu cầu chưa có sơ đồ thiết kế',
    ],
    1,
    'Forward traceability (UC → SDS → Code → Test) catches missing SDS at Coded or Tested and missing System Tests at Tested before submission; backward traceability (Test → UC/BR) catches orphan tests or SRS gaps (ISO/IEC/IEEE 29148). Lesson 11.1.|||Truy vết xuôi (UC → SDS → Code → Test) bắt thiếu SDS ở Coded hoặc Tested và thiếu kiểm thử hệ thống ở Tested trước khi nộp; truy vết ngược (Test → UC/BR) bắt test mồ côi hoặc lỗ hổng SRS (ISO/IEC/IEEE 29148). Bài 11.1.'),

  Q('dm5-11-q3',
    'Which slide design follows Michael Alley\'s Assertion–Evidence method best for a 15-minute rehearsal?|||Cách thiết kế slide nào tuân thủ đúng phương pháp Khẳng định – Bằng chứng (Assertion–Evidence, Michael Alley) cho bài tập trình bày 15 phút?',
    [
      'Show a topic heading and a list of every database design choice|||Đặt tên chủ đề làm tiêu đề rồi liệt kê mọi lựa chọn thiết kế cơ sở dữ liệu',
      'Show a claim as the headline with a visual proving it|||Đặt kết luận làm tiêu đề kèm hình minh chứng',
      'Use a diagram without a headline|||Dùng sơ đồ không có tiêu đề',
      'Use slides to read the full report aloud|||Dùng slide để đọc nguyên báo cáo',
    ],
    1,
    'Assertion–Evidence pairs a 1-sentence claim headline with high-contrast visual proof and verifiable source footers, while keeping slides concise so Live Demo starts by minute 5:15. Lesson 11.2.|||Khẳng định – Bằng chứng ghép tiêu đề một câu khẳng định với bằng chứng trực quan sắc nét kèm nguồn kiểm chứng, giữ slide gọn để Demo bắt đầu chậm nhất ở phút 5:15. Bài 11.2.'),

  Q('dm5-11-q4',
    'Halfway through your live demo, the auditorium Wi-Fi gets congested or blocks your broker/API port (congestion much like Apple\'s 2010 WWDC Wi-Fi incident). What is the RIGHT execution of the 30-Second Plan B Protocol?|||Giữa buổi demo trực tiếp, Wi-Fi hội trường bị nghẽn hoặc chặn cổng broker/API (nghẽn mạng như sự cố Wi-Fi tại WWDC 2010 của Apple). Cách thực hiện ĐÚNG Giao thức Kế hoạch B 30 giây là gì?',
    [
      'Edit the network settings until the demo works|||Sửa cấu hình mạng đến khi demo chạy',
      'Explain the failure, try one fallback and label any recording|||Nói rõ lỗi, thử một phương án dự phòng và báo nếu dùng video',
      'Show the recording without comment so the audience sees a seamless demo|||Chiếu video mà không nói gì để người xem thấy demo liền mạch',
      'Change the database directly during the demo|||Đổi dữ liệu trực tiếp trong lúc demo',
    ],
    1,
    'Examiners respect calm, transparent recovery within 30 seconds, ALWAYS declare explicitly that Plan-B video is pre-recorded from the same release tag (passing video off as live is deception). Lesson 11.2.|||Hội đồng đánh giá cao xử lý bình tĩnh, minh bạch trong 30 giây, LUÔN nói rõ video Plan B là bản quay sẵn từ cùng tag đã nộp (chiếu video giả làm demo sống là hành vi che giấu). Bài 11.2.'),

  Q('dm5-11-q5',
    'During Q&A, an examiner asks a Hat C2 question (backed by Hat C5 test proof): "How do you guarantee a Student cannot query staff-only SOPs through your RAG Lab Assistant?" Which response follows the 40-second PREP + Evidence Cockpit method?|||Lúc Q&A, giám khảo hỏi câu thuộc mũ C2 (kèm bằng chứng test của mũ C5): "Làm sao em chắc sinh viên không hỏi ra được tài liệu SOP chỉ dành cho nhân viên qua trợ lý RAG?" Câu trả lời nào đúng khuôn PREP 40 giây + Buồng lái Bằng chứng?',
    [
      '“We send every document and ask the model to ignore restricted content”|||“Mình gửi mọi tài liệu rồi yêu cầu mô hình bỏ qua nội dung hạn chế”',
      '“We filter by role before retrieval and can show a test that excludes staff documents”|||“Mình lọc theo vai trò trước khi truy xuất và có test chứng minh tài liệu nhân viên bị loại”',
      '"That is a backend question, not my role, so I cannot answer it."|||"Câu này thuộc phần backend, không phải vai em nên em không trả lời được ạ."',
      '"We hide the Staff Docs tab in React so students cannot see them."|||"Em ẩn tab Tài liệu nhân viên trên React nên sinh viên không thấy được ạ."',
    ],
    1,
    'Point → Reason → Evidence opened in ≤ 10s (course drill standard) → Honest Limit in ≤ 40s, proving real pre-prompt SQL authorization rather than fragile prompt-only promises. Lesson 11.3.|||Khẳng định → Lý do → Bằng chứng mở trong ≤ 10 giây (chuẩn luyện của khoá) → Giới hạn trung thực trong ≤ 40 giây, chứng minh lọc quyền SQL trước prompt thay vì chỉ dặn miệng LLM. Bài 11.3.'),

  Q('dm5-11-q6',
    'Midway through Q&A, an examiner challenges you: "Change the max length of Purpose from 250 to 100 characters right now." What is the safest, highest-scoring 3-minute live-edit sequence?|||Giữa buổi Q&A, hội đồng yêu cầu: "Đổi độ dài tối đa trường Purpose từ 250 xuống 100 ký tự ngay bây giờ." Quy trình sửa sống 3 phút an toàn và ăn điểm cao nhất là gì?',
    [
      'Edit only the input\'s maxLength and show the browser rejecting longer text|||Chỉ sửa maxLength của ô nhập rồi cho xem trình duyệt chặn chữ dài hơn',
      'Edit files directly on your clean release tag without a scratch branch and skip testing|||Sửa thẳng lên bản checkout tag sạch không tách nhánh và bỏ qua chạy test',
      'Create a branch, update all affected layers and verify the limit|||Tạo nhánh, sửa các tầng liên quan rồi kiểm tra giới hạn',
      'Refuse to touch the IDE because Code Freeze forbids any edits|||Từ chối mở IDE vì Code Freeze cấm mọi thao tác sửa',
    ],
    2,
    'Isolating on a scratch branch protects your clean tag while narrating & editing Backend + Frontend + Boundary Test proves genuine full-stack code ownership. Lesson 11.3.|||Tách nhánh nháp bảo vệ bản tag sạch, còn nói và sửa đủ Backend + Frontend + Test biên chứng minh bạn thật sự làm chủ code full-stack. Bài 11.3.'),

  Q('dm5-11-q7',
    'How should you treat SWP391\'s 20/20/40/20 Final Presentation weights when preparing for a SEP490 Capstone defense?|||Bạn nên đối xử thế nào với bộ trọng số 20/20/40/20 của Final Presentation SWP391 khi chuẩn bị bảo vệ đồ án tốt nghiệp SEP490?',
    [
      'Reuse the SWP391 weights because both courses assess the final presentation|||Dùng lại trọng số SWP391 vì cả hai môn đều chấm thuyết trình cuối',
      'Confirm the SEP490 rubric with the supervisor|||Xác nhận rubric SEP490 với người hướng dẫn',
      'Ignore the grading rubric until the defense|||Bỏ qua rubric đến lúc bảo vệ',
      'Apply a fixed score per screen|||Gán điểm cố định cho từng màn hình',
    ],
    1,
    'Never fabricate or assume internal school weights, verify exact SEP490 rules with your supervisor while self-assessing quality against universal engineering & research standards. Lesson 11.4.|||Không tự đoán quy định nội bộ trường, luôn hỏi thầy luật SEP490 thật, đồng thời tự đánh giá chất lượng theo 5 trụ cột kỹ thuật và chuẩn đánh giá nghiên cứu. Bài 11.4.'),

  Q('dm5-11-q8',
    'Which of the following is an instant "Defense Red Flag" in SEP490 research claims (Lesson 11.4)?|||Điều nào sau đây là một "Cờ đỏ" nghiêm trọng ngay lập tức khi trình bày phần nghiên cứu SEP490 (Bài 11.4)?',
    [
      'Reporting a low recall score with a dataset version and a reproducible test|||Báo recall thấp kèm phiên bản dữ liệu và test chạy lại được',
      'Claiming 95% accuracy without explaining the dataset, baseline or evaluation method|||Tuyên bố độ chính xác 95% mà thiếu mô tả dữ liệu, mốc so sánh và cách đánh giá',
      'Explicitly listing "single ESP32 bench & self-authored eval set" inside Limitations|||Ghi thẳng "một bench ESP32 & tập eval tự soạn" vào mục Limitations',
      'Showing a live fallback where turning off the AI gateway leaves core booking working|||Demo sống chế độ fallback: tắt AI gateway nhưng đặt phòng lõi vẫn chạy bình thường',
    ],
    1,
    'Unsourced accuracy claims without sample size or baseline comparisons immediately signal pseudo-research to capstone committees. Lesson 11.4.|||Tuyên bố độ chính xác không nguồn, không cỡ mẫu và không có baseline so sánh lập tức bật cờ đỏ "làm màu" trước hội đồng tốt nghiệp. Bài 11.4.'),

  Q('dm5-11-q9',
    'What is the core integrity lesson of the real federal court case Mata v. Avianca, Inc. (SDNY, June 2023) for students defending a capstone project?|||Bài học liêm chính cốt lõi từ vụ án liên bang có thật Mata v. Avianca, Inc. (SDNY, tháng 6/2023) dành cho sinh viên bảo vệ đồ án là gì?',
    [
      'Trust generated citations when the text includes a case name and a date|||Tin trích dẫn do AI tạo khi có tên vụ kiện và ngày tháng',
      'Verify generated claims and citations before submission|||Kiểm tra thông tin và trích dẫn do AI tạo trước khi nộp',
      'Remove any reference to AI from the report|||Xoá mọi nhắc đến AI trong báo cáo',
      'Check citations only for legal projects|||Chỉ kiểm tra trích dẫn ở dự án pháp lý',
    ],
    1,
    'Declare AI mentor/review use transparently (Use of AI Tools + Template5 with real Verified/Rejected rows) and verify 100% of every citation, metric, and code line you submit. Lesson 11.5.|||Công khai minh bạch việc dùng AI làm mentor/phản biện (đoạn Use of AI Tools + Template5 kèm dòng đã Kiểm chứng/Từ chối thật) và xác minh 100% mọi trích dẫn, số đo, dòng code nộp lên. Bài 11.5.'),

  Q('dm5-11-q10',
    'An examiner asks: "Why does CT Work show five roles (C1–C5) if you built this alone, and which part is new vs. inherited from SWP391?" What is the strongest, most honest response?|||Giám khảo hỏi: "Em làm một mình sao trên CT Work lại có đủ 5 vai C1–C5, và phần nào mới so với SWP391?" Câu trả lời trung thực và thuyết phục nhất là gì?',
    [
      'Present each role as a separate contributor based on the task assignments|||Trình bày từng vai như một người đóng góp riêng dựa vào phân công',
      'Backdate Git commits under 5 different emails so GitHub matches CT Work|||Chỉnh lùi ngày commit Git bằng 5 email khác nhau để GitHub khớp với CT Work',
      'Explain the solo rotation and show which changes are new and which were inherited|||Giải thích cách đổi vai khi làm một mình rồi chỉ rõ phần mới và phần kế thừa',
      'Say "I don\'t remember which part was SWP391" and quickly change the slide|||Nói "Em không nhớ phần nào của SWP391" rồi chuyển nhanh sang slide khác',
    ],
    2,
    'Full transparency (1 person 5 hats simulating cross-role review + honest Limitations + 1 real Git author + exact Git tag diff v1 vs. v2 + live code ownership) turns potential suspicion into rock-solid engineering credibility. Lesson 11.5 & Lab 11.6.|||Minh bạch tuyệt đối (1 người 5 mũ mô phỏng review chéo + ghi trung thực vào Limitations + 1 tác giả Git thật + diff rõ ràng giữa tag v1 và v2 + sẵn sàng mở/sửa code sống) biến nghi ngờ thành điểm cộng uy tín kỹ thuật. Bài 11.5 & Lab 11.6.'),
];

export default {
  title: 'Chapter 11 — Final Reports & 8–9 Defense|||Chương 11 — Hồ sơ cuối & bảo vệ 8–9 điểm',
  description: 'Hoàn tất bộ hồ sơ cuối nhất quán và làm chủ buổi bảo vệ mốc 8–9 điểm khi một mình đóng 5 vai: ghép Report 7 (Final Project Report) từ bản cuối Report 1–6 không vỡ định dạng + Ma trận truy vết hai chiều RTM 14 cột (ISO/IEC/IEEE 29148), dựng slide Khẳng định–Bằng chứng (Michael Alley 2013) + kịch bản demo SWP391 & SEP490 có đường lỗi sống + Kế hoạch B 30 giây, ma trận hỏi đáp PREP 40 giây qua cả 5 mũ C1–C5 + Buồng lái 6 tab + sửa code sống 3 phút, Rubric tự chấm thống nhất & Tổng duyệt 3 vòng R1–R3, nghệ thuật nói thật về "1 người 5 vai" & AI mentor, Lab tổng duyệt trọn gói trên CT Work LF #2 và Kiểm tra 10 câu.',
  lessons: [
    B1,
    B2,
    B3,
    B4,
    B5,
    B6,
    {
      title: '11.7 — Chapter 11 Quiz|||11.7 — Kiểm tra Chương 11',
      slug: 'dm5-11-quiz',
      type: 'QUIZ',
      isFreePreview: true,
      description: 'Mười câu hỏi tình huống bao trọn Chương 11: kỹ thuật ghép Report 7 (Use Destination Styles, F9, bookmark), truy vết hai chiều RTM 14 cột & test mồ côi, slide Khẳng định–Bằng chứng (vào Demo ≤ 5:15), Kế hoạch B 30 giây & công bố video quay sẵn, phản xạ PREP 40 giây & lọc quyền RAG, sửa code sống 3 phút, phân biệt thang SWP391 vs SEP490, cờ đỏ thiếu baseline, bài học Mata v. Avianca (2023) và minh bạch 1 người 5 vai / v1–v2.',
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Quiz</span>
<h2>11.7 — Check your readiness for Final Reports &amp; an 8–9 Defense</h2>
<p class="lead">Ten scenario-based questions covering Lessons 11.1–11.6 (two per lesson). Aim for at least 8/10 before moving on to Chapter 12 (After the Project, Changing Topics &amp; Enterprise Scale). Every explanation points directly back to the lesson to review.</p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 11 · Kiểm tra</span>
<h2>11.7 — Kiểm tra độ sẵn sàng Hồ sơ cuối &amp; Bảo vệ 8–9 điểm</h2>
<p class="lead">Mười câu hỏi tình huống bao trọn Bài 11.1–11.6 (mỗi bài hai câu). Hãy đặt mục tiêu đạt tối thiểu 8/10 trước khi sang Chương 12 (Sau đồ án, Đổi đề tài &amp; Lên quy mô doanh nghiệp). Mỗi giải thích đều chỉ rõ bài cần đọc lại.</p>
</div>
`,
      quiz: { timeLimitSeconds: 900, questions: QUIZ11 },
    },
  ],
};
