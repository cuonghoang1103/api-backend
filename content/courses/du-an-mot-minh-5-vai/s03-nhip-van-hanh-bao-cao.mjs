/**
 * Chương 3 — Nhịp vận hành & báo cáo như doanh nghiệp (khoá "Đồ án một mình đóng 5 vai" — du-an-mot-minh-5-vai).
 * Gồm 6 bài kiến thức (3.1–3.6), 1 bài Lab thực hành trên CT Work LF #2 (3.7, dm5-3-lab) và bài kiểm tra 12 câu (3.8, dm5-3-quiz).
 */
import { Q } from './_chung.mjs';
import B1 from './s03/b1-nhip-ngay.mjs';
import B2 from './s03/b2-nhip-tuan-weekly-report.mjs';
import B3 from './s03/b3-bao-cao-rag-dashboard.mjs';
import B4 from './s03/b4-xu-ly-tre-escalation.mjs';
import B5 from './s03/b5-quan-ly-thay-doi-cr.mjs';
import B6 from './s03/b6-hop-bien-ban-action-item.mjs';
import B7 from './s03/b7-lab.mjs';

const QUIZ3 = [
  Q('dm5-3-q1',
    'During your 7-minute Morning Boot on CT Work, why should you walk the board RIGHT-TO-LEFT (3_Done [In Review] → 2_Doing [In Progress] → Blocked → 1_To Do) instead of pulling from 1_To Do first?|||Trong 7 phút khởi động buổi sáng trên CT Work, vì sao bạn nên đi bảng TỪ PHẢI SANG TRÁI (3_Done [In Review] → 2_Doing [In Progress] → Blocked → 1_To Do) thay vì kéo thẻ mới từ 1_To Do trước?',
    [
      'To load the cards in the order CT Work uses when calculating progress|||Để tải thẻ theo thứ tự CT Work dùng khi tính tiến độ',
      'To finish work and clear the review queue first|||Để hoàn tất việc và xử lý hàng đợi review trước',
      'To approve your own PR without review|||Để tự duyệt PR mà bỏ qua review',
      'To save new tasks for the last week|||Để dành việc mới cho tuần cuối',
    ],
    1,
    'Walking right-to-left enforces "Stop Starting, Start Finishing", caps WIP ≤ 2, and clears review bottlenecks before pulling new work. Lesson 3.1.|||Đi bảng từ phải sang trái giữ luật "Ngừng mở mới, lo đóng cũ", khoá trần WIP ≤ 2 và xả tắc nghẽn review trước khi kéo việc mới. Bài 3.1.'),

  Q('dm5-3-q2',
    'You have been stuck for 2 full focused hours debugging a PostgreSQL constraint exception on LF-22. Under the 2h/24h Blocker Protocol and security hygiene rules, what should you do?|||Bạn đã kẹt tròn 2 giờ tập trung gỡ lỗi ngoại lệ ràng buộc PostgreSQL trên thẻ LF-22. Theo Quy tắc Blocker 2h/24h và nguyên tắc vệ sinh bảo mật, bạn nên làm gì?',
    [
      'Keep debugging alone until the day ends to avoid interrupting the reviewer|||Tiếp tục tự gỡ lỗi đến hết ngày để khỏi làm gián đoạn người review',
      'Paste your entire .env file and database password into the CT Work comment so AI or teammates can reproduce it faster|||Dán toàn bộ tệp .env và mật khẩu DB vào bình luận CT Work để AI hoặc đồng đội dễ tái hiện hơn',
      'Log the blocker, ask with a minimal example and a redacted log, then switch tasks|||Ghi việc bị chặn, hỏi kèm ví dụ tối giản và log đã che dữ liệu rồi chuyển việc',
      'Drag LF-22 straight to Closed (Done) and disable the PostgreSQL constraint temporarily|||Kéo thẳng LF-22 sang Closed (Done) và tạm tắt ràng buộc PostgreSQL đi',
    ],
    2,
    'The 2h/24h rule stops silent time-burning while strict log redaction prevents credentials from leaking permanently into ticket history. Lesson 3.1.|||Quy tắc 2h/24h chặn đốt thời gian vô ích, còn che log bảo vệ mật khẩu/token khỏi rò rỉ vĩnh viễn vào lịch sử thẻ. Bài 3.1.'),

  Q('dm5-3-q3',
    'Under the SEP490 / enterprise reporting framework (from W11 onward), what is the correct weekly order during your 60-minute Sunday Closing, and how should you treat drafts from CT Work weekly_report_generate?|||Theo khung báo cáo SEP490 / doanh nghiệp (từ Tuần 11 trở đi), thứ tự đúng trong buổi Chốt tuần Chủ nhật 60 phút là gì, và bạn nên đối xử thế nào với bản nháp từ weekly_report_generate của CT Work?',
    [
      'Draft the report first and adjust the recorded hours to match the summary|||Soạn báo cáo trước rồi chỉnh giờ đã ghi cho khớp bản tổng kết',
      'Check work logs, draft the report and verify it before submission|||Kiểm tra log công việc, soạn báo cáo rồi đối chiếu trước khi nộp',
      'Overwrite the last report with current totals|||Ghi đè báo cáo trước bằng tổng mới',
      'Round each daily log to a full day|||Làm tròn mỗi log ngày thành một ngày công',
    ],
    1,
    'Reconciling CT Work → Tracking → Weekly Report (1 new sheet/week, never overwriting old sheets) with C5 verification prevents Mars Climate Orbiter-style cross-document drift. Lesson 3.2.|||Đối khớp CT Work → Tracking → Weekly Report (1 sheet mới/tuần, không sửa đè tuần cũ) kèm kiểm chứng C5 ngăn lệch số liệu kiểu Mars Climate Orbiter. Bài 3.2.'),

  Q('dm5-3-q4',
    'Your lecturer gives 3 concrete comments during your weekly review with the lecturer. According to the 2-Hour Conversion Rule, what must happen right after the meeting?|||Giảng viên đưa ra 3 góp ý cụ thể trong buổi review tuần với giảng viên. Theo Luật Chuyển hoá 2 giờ, bạn phải làm gì ngay sau buổi họp?',
    [
      'Keep the comments in meeting notes and revisit them at the next meeting|||Giữ góp ý trong biên bản rồi xem lại ở cuộc họp kế',
      'Track every comment as work until verified closed|||Theo dõi từng góp ý đến khi xác nhận đã xử lý',
      'Replace the old report with a new summary|||Thay báo cáo cũ bằng bản tổng kết mới',
      'Record only comments that need code changes|||Chỉ ghi góp ý cần sửa code',
    ],
    1,
    'Turning every lecturer comment into tracked cards + Issues + Weekly Block II within 2 hours guarantees closed feedback loops and avoids repeat penalties next week. Lesson 3.2.|||Biến mọi góp ý của thầy thành thẻ việc + Issues + Khối II Weekly trong 2 giờ bảo đảm khép kín vòng phản hồi và tránh bị trừ điểm vì lặp lỗi cũ tuần sau. Bài 3.2.'),

  Q('dm5-3-q5',
    'Your project has Schedule = RED (Critical Path slipped 3 days), Scope = GREEN, Quality = GREEN, and Effort = AMBER. What is the honest Overall Project RAG status?|||Dự án của bạn có Tiến độ = ĐỎ (Đường găng trễ 3 ngày), Phạm vi = XANH, Chất lượng = XANH, và Công sức = VÀNG. Trạng thái RAG Tổng trung thực của dự án là màu nào?',
    [
      'GREEN because half the dimensions are green|||GREEN vì một nửa các mặt đều xanh',
      'AMBER because two green dimensions balance out the schedule delay|||AMBER vì hai mặt xanh bù cho tiến độ chậm',
      'RED because the schedule slipped on the critical path and sets the overall status|||RED vì tiến độ là mặt yếu nhất',
      'AMBER because only effort affects the overall score|||AMBER vì chỉ công sức ảnh hưởng điểm chung',
    ],
    2,
    'Overall RAG equals the worst dimension, never average away a Red Critical Path slip (avoiding Watermelon Reporting). Lesson 3.3.|||RAG tổng bằng chiều tệ nhất, không bao giờ chia trung bình để che một cú trượt Đường găng Đỏ (tránh Báo cáo Dưa hấu). Bài 3.3.'),

  Q('dm5-3-q6',
    'Under Earned-Stage Weights (0/20/50/75/100) for honest % Complete, you finished coding S22 Create Reservation (Complex, 240 LOC) and its unit tests pass, but you have NOT yet merged, run integration/concurrency tests, or verified 3 unhappy cases. What % Complete is S22?|||Theo Trọng số theo Chặng (0/20/50/75/100) để tính % hoàn thành trung thực, bạn đã code xong S22 Đặt lịch (Complex, 240 LOC) và unit test xanh, nhưng CHƯA merge, chưa chạy test tích hợp/đồng thời và chưa kiểm 3 unhappy case. S22 đang ở mức bao nhiêu %?',
    [
      '95% because most of the effort went into writing the implementation|||95% vì phần lớn công sức đã dành cho viết code',
      '50% because coding is complete but testing remains|||50% vì đã code xong nhưng còn kiểm thử',
      '100% because the code compiles locally|||100% vì code biên dịch được trên máy',
      '20% because only the design is finished|||20% vì mới hoàn thành thiết kế',
    ],
    1,
    'Capping Coded at 50% avoids Tom Cargill\'s Ninety-Ninety Rule illusion; only C5-verified Tested/Done with updated docs counts as 100%. Lesson 3.3.|||Khoá trần Coded ở 50% tránh ảo giác Quy luật 90–90 của Tom Cargill; chỉ khi C5 xác nhận Tested/Done kèm cập nhật hồ sơ mới được tính 100%. Bài 3.3.'),

  Q('dm5-3-q7',
    'On CT Work\'s Cumulative Flow Diagram (CFD), you notice the "In Review" (3_Done) band has grown twice as thick over 4 days while the "Done" (Closed) line has gone flat. What is happening and what is your immediate PM action?|||Trên biểu đồ Dòng chảy Tích luỹ (CFD) của CT Work, bạn thấy dải "In Review" (cột 3_Done) phình dày gấp đôi suốt 4 ngày trong khi đường "Done" (Closed) đi ngang. Chuyện gì đang xảy ra và PM cần làm gì ngay?',
    [
      'Pull more development tasks to keep the review team supplied with work|||Kéo thêm việc phát triển để nhóm review có đủ việc',
      'Stop pulling work and clear the review queue|||Ngừng kéo việc mới rồi xử lý hàng đợi review',
      'Delete the CFD chart because it looks ugly|||Xoá biểu đồ CFD vì trông xấu mắt',
      'Skip code review and merge all PRs unreviewed so the band shrinks|||Bỏ qua code review và merge tất cả PR chưa kiểm để dải đó mỏng lại',
    ],
    1,
    'A widening CFD band pinpoints the exact bottleneck stage; swarming C5 to clear reviews restores smooth flow without compromising quality. Lesson 3.3.|||Một dải CFD phình to chỉ đích danh đúng công đoạn đang tắc cổ chai; dồn lực C5 xả hàng chờ review giúp khôi phục dòng chảy mà không hạ chất lượng. Bài 3.3.'),

  Q('dm5-3-q8',
    'Midterms cut your Iter-2 Week-6 focus hours by 30%. Which recovery move is SAFE and maximizes your SWP391 grade & product safety, and which move is a HIGH-RISK trap to avoid?|||Lịch thi giữa kỳ cắt 30% quỹ giờ tập trung Tuần 6 (Iter 2) của bạn. Phương án phục hồi nào AN TOÀN giúp tối ưu điểm SWP391 & độ an toàn sản phẩm, và phương án nào là BẪY NGUY HIỂM phải tránh?',
    [
      'Safe: trim access checks, risky: delay an optional feature until the next iteration|||An toàn: bớt kiểm tra quyền, rủi ro: dời tính năng phụ sang vòng sau',
      'Safe: work through the night, risky: report the shortfall before the milestone|||An toàn: làm xuyên đêm, rủi ro: báo thiếu giờ trước mốc nộp',
      'Safe: defer optional scope and tell the lecturer early, risky: cut tests or access checks|||An toàn: dời phần tuỳ chọn và báo sớm, rủi ro: cắt test hoặc kiểm tra quyền',
      'Safe: hide the delay, risky: update the WBS and discuss the trade-off|||An toàn: giấu tiến độ chậm, rủi ro: cập nhật WBS và bàn cách đánh đổi',
    ],
    2,
    'Deferring optional Iter-2 scope protects Quality L2 (higher LOC + zero Leakages) and preserves RBAC security, whereas cutting tests/auth or sleep triggers Leakage spirals and OWASP A01 / API5 holes. Lesson 3.4.|||Dời phần phụ của Iter 2 bảo vệ trọn Quality L2 (điểm LOC cao hơn + 0 Leakage) và giữ nguyên bảo mật RBAC, còn cắt test/phân quyền hay cắt ngủ dẫn tới vòng xoáy Leakage và lỗ hổng OWASP A01 / API5. Bài 3.4.'),

  Q('dm5-3-q9',
    'What is the core change-management lesson of the 1996 Ariane 5 Flight 501 disaster (ESA/CNES Inquiry Board Report) for a student handling a mid-iteration requirement change?|||Bài học cốt lõi về quản lý thay đổi từ thảm hoạ tên lửa Ariane 5 chuyến 501 năm 1996 (Báo cáo ESA/CNES) dành cho sinh viên khi xử lý thay đổi yêu cầu giữa iteration là gì?',
    [
      'Keep the original limits whenever you reuse a component to avoid changing its behaviour|||Giữ giới hạn cũ khi dùng lại thành phần để tránh đổi hành vi',
      'Analyse the impact on requirements, code and tests before approving a baseline change|||Phân tích ảnh hưởng đến yêu cầu, code và test trước khi duyệt đổi baseline',
      'Only aerospace rockets need Change Requests; web apps can skip them|||Chỉ tên lửa vũ trụ mới cần Change Request; ứng dụng web cứ bỏ qua',
      'Always hard-code numeric limits inside Java controllers for speed|||Luôn viết cứng các con số giới hạn trong Java controller cho nhanh',
    ],
    1,
    'Ariane 5 reused Ariane 4 software without analyzing altered velocity assumptions. Running a 6-Dimension Impact Analysis before approving any CR prevents hidden cascading failures. Lesson 3.5.|||Ariane 5 tái dùng phần mềm Ariane 4 mà không phân tích tác động của giả định vận tốc đổi mới. Chạy Phân tích Ảnh hưởng 6 chiều trước khi duyệt CR chặn đứt lỗi dây chuyền ngầm. Bài 3.5.'),

  Q('dm5-3-q10',
    'Your lecturer approves CR-01 modifying BR-07 (cancel cutoff 2h → 4h). Which full Baseline Ripple sequence prevents spec-vs-code mismatches at Final Defense and aligns with the spirit of ISO/IEC 27001 A.8.32?|||Giảng viên duyệt CR-01 sửa BR-07 (hạn huỷ 2h → 4h). Chuỗi Lan truyền Đường cơ sở nào tránh lỗi lệch đặc tả-sản phẩm lúc Bảo vệ cuối và phù hợp tinh thần kiểm soát ISO/IEC 27001 A.8.32?',
    [
      'Change the Java condition first and update the documents after the next release|||Sửa điều kiện Java trước rồi cập nhật tài liệu sau bản phát hành kế',
      'Update the baseline, trace affected items, implement and retest|||Cập nhật baseline, truy vết phần bị ảnh hưởng, sửa rồi kiểm tra lại',
      'Delete BR-07 from SRS so there is no rule to mismatch|||Xoá luôn BR-07 khỏi SRS để không còn luật nào bị lệch',
      'Rename UC-14 to a brand-new name without updating WBS or SDS|||Đổi tên UC-14 sang tên mới toanh mà không sửa WBS hay SDS',
    ],
    1,
    'Updating SRS Record of Changes (A/M/D), tracing affected tests via RTM, and running targeted C5 regression keeps code, docs, and security controls 100% aligned. Lesson 3.5.|||Cập nhật Record of Changes (A/M/D), tra đủ test bị ảnh hưởng qua RTM và chạy hồi quy dưới mũ C5 giữ code, hồ sơ và kiểm soát bảo mật khớp 100%. Bài 3.5.'),

  Q('dm5-3-q11',
    'You are running a 25-minute Solo Retrospective on CT Work retros/ on Sunday evening. Which output represents a genuine, data-driven enterprise retrospective?|||Bạn đang chạy buổi Retrospective Solo 25 phút trên trang retros/ của CT Work tối Chủ nhật. Đầu ra nào thể hiện đúng chuẩn một buổi retro dựa trên dữ liệu kiểu doanh nghiệp?',
    [
      'Write a full account of the week and keep the improvements in the meeting notes|||Viết lại cả tuần rồi giữ các ý cải tiến trong biên bản họp',
      'Turn up to two measurable actions into backlog cards|||Tạo thẻ backlog cho tối đa hai hành động đo được',
      'Skip the retro because you work alone|||Bỏ retro vì bạn làm một mình',
      'Copy the previous week\'s action list|||Chép danh sách hành động tuần trước',
    ],
    1,
    'Data-first inspection + capping output at ≤ 2 testable Action Cards actually improves your process week over week without retro fatigue. Lesson 3.6.|||Đọc dữ liệu trước + giới hạn tối đa 2 thẻ Action kiểm chứng được giúp quy trình thật sự tiến bộ mỗi tuần mà không bị ngộp. Bài 3.6.'),

  Q('dm5-3-q12',
    'Before starting a recorded Google Meet demo / CT Work meeting transcript with your lecturer or external UAT testers, which two security & professionalism rules are mandatory?|||Trước khi bấm ghi hình Google Meet / bật transcript trên CT Work meetings trong buổi demo với giảng viên hoặc người test UAT, hai quy tắc bảo mật & chuyên nghiệp nào là bắt buộc?',
    [
      'Record first and ask for approval when sharing the transcript with the team|||Ghi hình trước rồi xin duyệt khi chia sẻ bản chép lời với nhóm',
      'Get consent and remove private data before recording|||Xin đồng ý rồi loại dữ liệu riêng tư trước khi ghi hình',
      'Read the report aloud instead of showing the app|||Đọc báo cáo thay vì trình chiếu ứng dụng',
      'Share a personal account for the demo|||Chia sẻ tài khoản cá nhân để demo',
    ],
    1,
    'Explicit recording consent, screen-sharing hygiene, and protecting confidential transcripts are non-negotiable habits at university and enterprise outsourcing accounts alike. Lesson 3.6.|||Xin phép trước khi ghi hình, vệ sinh màn hình chia sẻ và bảo vệ transcript bí mật là thói quen bắt buộc từ đại học tới các dự án doanh nghiệp lớn. Bài 3.6.'),
];

export default {
  title: 'Chapter 3 — Operating Rhythm & Enterprise Reporting|||Chương 3 — Nhịp vận hành & báo cáo như doanh nghiệp',
  description: 'Vận hành dự án xuyên suốt theo nhịp doanh nghiệp trên CT Work (LF #2): Nhịp ngày 15 phút (đi bảng từ phải sang trái, bảng đối chiếu cột CT Work, WIP ≤ 2, Solo Standup 5 dòng, log giờ tập trung thật 0,5h, quy tắc Blocker 2h/24h); Nhịp tuần Chốt Chủ nhật 60 phút tách rõ SWP391 (PT26 + Template6) và SEP490 từ W11 (Project Tracking 6 sheet + Weekly Report 5 khối I–V) + Luật Chuyển hoá 2 giờ sau review GV; Báo cáo trạng thái bằng số liệu (RAG 4 chiều loại bỏ Báo cáo Dưa hấu, % trọng số 0/20/50/75/100 tránh Quy luật 90–90, đọc Burndown/Velocity/CFD & chặn Goodhart); Xử lý khi trễ (5 tín hiệu sớm, 4 đòn bẩy an toàn vs 2 bẫy nguy hiểm, Escalation Hourensou 5 phần); Quản lý thay đổi CR (Phân tích ảnh hưởng 6 chiều, Baseline Ripple vào SRS Record of Changes & RTM, tinh thần ISO 27001 A.8.32); Họp Planning/Review/Retro dữ liệu & Biên bản MoM 6 phần; Lab vận hành trọn tuần và Kiểm tra 12 câu.',
  lessons: [
    B1,
    B2,
    B3,
    B4,
    B5,
    B6,
    B7,
    {
      title: '3.8 — Chapter 3 Quiz|||3.8 — Kiểm tra Chương 3',
      slug: 'dm5-3-quiz',
      type: 'QUIZ',
      isFreePreview: true,
      description: 'Mười hai câu hỏi tình huống bao trọn Chương 3: đi bảng từ phải sang trái & WIP, quy tắc Blocker 2h/24h & vệ sinh log, Chốt tuần Chủ nhật & kiểm chứng weekly_report_generate, Luật Chuyển hoá 2 giờ, RAG tổng chống Báo cáo Dưa hấu, % trọng số 0/20/50/75/100 chống Quy luật 90–90, đọc tắc cổ chai CFD, cứu trễ an toàn vs bẫy tắt bảo mật/test, bài học Ariane 5 & Phân tích ảnh hưởng 6 chiều + RTM, Retro dựa trên dữ liệu và vệ sinh ghi hình cuộc họp.',
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Quiz</span>
<h2>3.8 — Check your mastery of Operating Rhythm &amp; Enterprise Reporting</h2>
<p class="lead">Twelve scenario-based questions covering Lessons 3.1–3.7. Aim for at least 10/12 before moving on to Chapter 4 (Requirements Engineering under hat C2 BA). Every explanation links back to the exact lesson to review.</p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Kiểm tra</span>
<h2>3.8 — Kiểm tra độ nắm vững Nhịp vận hành &amp; Báo cáo như doanh nghiệp</h2>
<p class="lead">Mười hai câu hỏi tình huống bao trọn Bài 3.1–3.7. Hãy đặt mục tiêu đạt tối thiểu 10/12 trước khi bước sang Chương 4 (Phân tích yêu cầu dưới mũ C2 BA). Mỗi lời giải đều chỉ rõ bài cần đọc lại.</p>
</div>
`,
      quiz: { timeLimitSeconds: 900, questions: QUIZ3 },
    },
  ],
};
