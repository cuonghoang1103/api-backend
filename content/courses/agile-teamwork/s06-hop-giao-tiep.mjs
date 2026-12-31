/**
 * Chương 6 — Họp và giao tiếp (khoá agile-teamwork). Soạn 24/11/2026, agent agt.
 * Mỗi bài một tệp trong ./s06/; ./s06/_ma.mjs là tệp SINH (mã + output thật: Node 22.22.2, git 2.55.0, Google Chrome 150 headless)
 * bởi scratchpad/agt/lab/ch6/tao-ma.mjs (chạy lại tất cả: lab/ch6/chay-het.sh). Slug + title 4 bài cũ GIỮ NGUYÊN theo khung
 * (agl-6-1 … agl-6-4); thêm agl-6-5-thanh-vien (thành viên trễ/im lặng/xung đột — Mục 0 đã hứa), agl-6-6-lab, agl-6-7-quiz (đã thêm vào khung).
 */
import { Q } from './_chung.mjs';
import B1 from './s06/b1-standup.mjs';
import B2 from './s06/b2-planning-retro.mjs';
import B3 from './s06/b3-bao-cao.mjs';
import B4 from './s06/b4-tu-xa.mjs';
import B5 from './s06/b5-thanh-vien.mjs';
import B6 from './s06/b6-lab.mjs';

const QUIZ6 = [
  Q('agl6-1', 'According to the 2020 Scrum Guide, what must a Daily Scrum produce?|||Theo Scrum Guide 2020, Daily Scrum phải tạo ra gì?', [
    'Answers to the three standard questions|||Câu trả lời cho ba câu hỏi thông dụng',
    'A status report for the Scrum Master|||Báo cáo tiến độ cho Scrum Master',
    'An actionable plan for the next day|||Kế hoạch hành động cho ngày tới',
    'An updated chart of remaining work|||Biểu đồ công việc còn lại đã cập nhật',
  ], 2, 'The three questions were removed in 2020; structure is the team’s choice. Lesson 6.1.|||Ba câu hỏi đã bị bỏ năm 2020; cấu trúc do đội chọn. Bài 6.1.'),
  Q('agl6-2', 'On 22/02 C4 wrote "carrying on with S30, not blocked". What did the data show?|||Ngày 22/02 C4 viết "làm tiếp S30, không vướng". Dữ liệu cho thấy gì?', [
    'The card was moving normally with daily commits|||Thẻ tiến triển đều với commit hằng ngày',
    'The card was blocked with no commits for three days|||Thẻ bị chặn, ba ngày không có commit',
    'The member was absent for three working days|||Thành viên vắng mặt ba ngày làm việc',
    'The PR had been waiting for review since 18 February|||PR chờ review từ ngày 18/02',
  ], 1, 'Words vs data — ask privately the same evening. Lesson 6.1.|||Lời nói và dữ liệu lệch nhau — hỏi riêng ngay tối đó. Bài 6.1.'),
  Q('agl6-3', 'The first version of standup.mjs flagged C2 as "4 working days without a commit" on 26/02. Why was that wrong?|||Bản đầu standup.mjs báo C2 "4 ngày làm việc không commit" ngày 26/02. Vì sao sai?', [
    'The member committed under another Git identity|||Thành viên commit bằng danh tính Git khác',
    'The script counted weekends as workdays|||Script tính cuối tuần là ngày làm việc',
    'Two announced absences counted as workdays|||Hai ngày nghỉ đã báo bị tính là ngày làm',
    'The repository lacked the latest commits|||Kho mã thiếu các commit mới nhất',
  ], 2, 'Data without context accuses innocent people; never post the warning list. Lesson 6.1.|||Dữ liệu thiếu ngữ cảnh buộc tội người vô can; không bao giờ dán danh sách cảnh báo. Bài 6.1.'),
  Q('agl6-4', 'Capacity is 43.5 points; the team wants 59. What is the best planning outcome?|||Năng lực 43,5 điểm; nhóm muốn 59. Kết quả planning tốt nhất là gì?', [
    'Commit 59 points and work weekends to catch up|||Chốt 59 điểm rồi làm cuối tuần để kịp',
    'Commit about 43 points and flag deferred work now|||Chốt khoảng 43 điểm và báo việc dời ngay',
    'Commit 59 points and report any gaps at the end|||Chốt 59 điểm rồi báo phần thiếu vào cuối đợt',
    'Commit 30 points and leave the rest unplanned|||Chốt 30 điểm rồi để phần còn lại chưa lên lịch',
  ], 1, 'Promising more does not add points; it delays bad news until nobody can help. Lessons 6.2, 6.3.|||Hứa nhiều không tạo thêm điểm; nó chỉ dời tin xấu tới lúc không ai giúp được. Bài 6.2, 6.3.'),
  Q('agl6-5', 'Why can a priority cutoff fail when each person is graded on their own contribution?|||Vì sao cắt phạm vi theo ưu tiên có thể thất bại khi từng người được chấm theo đóng góp riêng?', [
    'It forces all tasks to have equal priority|||Nó buộc mọi việc có cùng ưu tiên',
    'It can leave individual workloads uneven|||Nó có thể chia việc không đều giữa các cá nhân',
    'It prevents the team from adding story points|||Nó ngăn nhóm cộng điểm story',
    'It transfers planning to the supervisor|||Nó chuyển việc lập kế hoạch cho người giám sát',
  ], 1, 'can-bang.mjs: C2 +5.1 in exam week, C3 −6.1, C5’s only screen 5 points. Lesson 6.2.|||can-bang.mjs: C2 +5,1 trong tuần thi, C3 −6,1, màn duy nhất của C5 chỉ 5 điểm. Bài 6.2.'),
  Q('agl6-6', 'Which retro action is most likely to become a "zombie"?|||Hành động retro nào dễ thành "xác sống" nhất?', [
    'CI blocks merges whenever tests fail|||CI chặn merge mỗi khi test lỗi',
    'Everyone should try to review faster|||Mọi người nên cố review nhanh hơn',
    'C1 checks PRs waiting over one workday|||C1 kiểm các PR chờ quá một ngày làm việc',
    'C2 moves the QR component by Friday|||C2 chuyển component QR trước thứ Sáu',
  ], 1, 'No owner, no date, no ticket, not measurable — it came back in the next retro. Lesson 6.2.|||Không chủ, không hạn, không ticket, không đo được — nó quay lại ở retro sau. Bài 6.2.'),
  Q('agl6-7', 'A good weekly report to the supervisor…|||Một báo cáo tuần tốt gửi giảng viên…', [
    'Saves urgent news for the weekly report|||Để tin khẩn đến báo cáo tuần',
    'Leads with risks and records prior decisions|||Nêu rủi ro trước rồi ghi quyết định đã có',
    'Reports green status until a deadline slips|||Báo xanh cho tới khi trễ hạn',
    'Ranks members by individual commit counts|||Xếp hạng thành viên theo số commit',
  ], 1, 'Against watermelon reports. Lesson 6.3.|||Chống báo cáo "dưa hấu". Bài 6.3.'),
  Q('agl6-8', 'C2 wrote on PR #29: "migration V3 looks a bit odd, can you check?" and approved. What would have made it useful?|||C2 viết ở PR #29: "migration V3 hơi lạ, bạn xem lại được không?" rồi duyệt. Viết thế nào mới có ích?', [
    'Add a warning emoji and approve after reading the diff|||Thêm emoji cảnh báo rồi duyệt sau khi đọc diff',
    'Explain the V4 conflict and request V5 before approval|||Nêu xung đột với V4 và yêu cầu V5 trước khi duyệt',
    'Notify everyone and let the author decide after merge|||Báo cả nhóm rồi để tác giả quyết sau merge',
    'Attach a screenshot and approve the migration|||Đính kèm ảnh rồi duyệt migration',
  ], 1, 'Vague worries are easy to ignore; the staging incident followed. Lesson 6.4.|||Lo ngại mơ hồ rất dễ bị bỏ qua; sự cố staging xảy ra sau đó. Bài 6.4.'),
  Q('agl6-9', 'A message that looks like the team leader asks you on chat for the GitHub token "urgently, for the demo". What do you do?|||Một tin nhắn trông như của trưởng nhóm xin token GitHub "gấp, để demo". Bạn làm gì?', [
    'Send the token by direct message for the demo|||Gửi token qua tin nhắn riêng cho buổi demo',
    'Send the token and rotate it after the demo|||Gửi token rồi đổi sau buổi demo',
    'Verify through a trusted second channel|||Xác minh qua kênh tin cậy khác',
    'Share it in the team chat for visibility|||Chia sẻ trong chat nhóm để mọi người biết',
  ], 2, 'Arup 2024: a whole video call of deepfakes, about US$25.6 million. Lesson 6.4.|||Arup 2024: cả cuộc gọi video toàn deepfake, khoảng 25,6 triệu USD. Bài 6.4.'),
  Q('agl6-10', 'A member’s only card has had no commit for five working days. What is the right next step?|||Thẻ duy nhất của một thành viên đã năm ngày làm việc không có commit. Bước tiếp theo đúng là gì?', [
    'Take over the screen to meet the deadline|||Nhận làm thay màn hình để kịp hạn',
    'Raise the delay in the team chat first|||Nêu chậm tiến độ trong chat nhóm trước',
    'Discuss the cause privately and agree on a checkpoint|||Trao đổi riêng về nguyên nhân rồi hẹn mốc kiểm tra',
    'Report the member to the supervisor immediately|||Báo ngay thành viên đó với người giám sát',
  ], 2, 'Step 2 of the ladder; doing it yourself hides the problem and removes their LOC. Lesson 6.5.|||Bậc 2 của bậc thang; tự làm thay giấu vấn đề và xoá LOC của bạn ấy. Bài 6.5.'),
];

export default {
  title: 'Chapter 6 — Meetings and communication|||Chương 6 — Họp và giao tiếp',
  description: 'Phía trưởng nhóm của họp và giao tiếp, chạy thật trên dữ liệu sprint 2 LabFlow (nhật ký sự kiện + CSV CT Work + repo git dựng lại): chuẩn bị daily bằng script đi bảng từ phải sang trái, bắt "không vướng"/"sắp xong" lệch dữ liệu (và bản đầu đổ oan bạn đi thi); planning theo năng lực 43,5 điểm vs mong muốn 59, cân tải theo người; retro có Prime Directive, soát hành động "xác sống"; báo cáo tuần cho giảng viên sinh từ git + bảng + sổ rủi ro, luật màu, soát 8 luật (Challenger 1986); tin nhắn tự đủ + Chrome thật cho lỗi camera, Arup deepfake 2024; thành viên trễ/im lặng/xung đột: bậc thang, 1:1 SBI, phát lại cảnh báo sớm; lab mốc dự án: bộ giao tiếp trong repo.',
  lessons: [B1, B2, B3, B4, B5, B6,
    {
      title: '6.7 — Chapter 6 quiz|||6.7 — Kiểm tra Chương 6',
      slug: 'agl-6-7-quiz',
      type: 'QUIZ',
      isFreePreview: true,
      description: 'Mười câu: đầu ra của Daily Scrum, lời nói lệch dữ liệu, ngày vắng đã báo, cam kết theo năng lực, cân tải theo người, hành động xác sống, báo cáo tuần, lo ngại mơ hồ ở PR, xác minh kênh thứ hai, bậc thang xử lý thành viên.',
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Quiz</span>
<h2>Check what stuck</h2>
<p class="lead">Ten questions drawn from the real runs of this chapter. Every explanation names the lesson to reread.</p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Kiểm tra</span>
<h2>Xem thử đọng lại được gì</h2>
<p class="lead">Mười câu lấy từ chính các lần chạy thật trong chương. Lời giải câu nào cũng chỉ ra bài cần đọc lại.</p>
</div>
`,
      quiz: { timeLimitSeconds: 900, questions: QUIZ6 },
    },
  ],
};
