export default {
  title: "4.6 — Chapter 4 quiz|||4.6 — Kiểm tra Chương 4",
  slug: "vhl-4-6-quiz",
  type: "QUIZ",
  isFreePreview: true,
  description: "Tám tình huống về sổ thay đổi, tắt êm, canary, khoá bảng và lùi cấu hình.",
  content: `
<div class="ml-en">
<h2>Would you let the release continue?</h2>
<p class="lead">A booking service is changing its application, database and configuration. You have eighteen minutes to make eight decisions. In each case, consider what the user can still do while the team works.</p>
<p>For the first three questions, revisit <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-1-nguon-su-co">the change history</a> and <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-2-blue-green">the shutdown test</a>. Questions four and five use <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-3-canary">the canary rule</a>. The last three draw on <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-4-migration">the database exercise</a> and <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-5-cau-hinh">the configuration receiver</a>.</p>
<p>Aim for seven correct answers. If you miss one, write down the evidence that would change your decision. Next, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-1-nhan-ban">Lesson 5.1</a> follows a write from the primary database to a replica.</p>
</div>
<div class="ml-vi">
<h2>Bạn có cho phát hành tiếp không?</h2>
<p class="lead">Dịch vụ đặt phòng đang đổi cả ứng dụng, cơ sở dữ liệu và cấu hình. Bạn có mười tám phút để quyết định trong tám tình huống. Mỗi lần chọn, hãy nghĩ xem trong lúc đội mình làm việc, người dùng còn làm được gì.</p>
<p>Ba câu đầu dùng <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-1-nguon-su-co">sổ thay đổi</a> và <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-2-blue-green">phép thử tắt máy</a>. Câu bốn và năm dựa vào <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-3-canary">luật canary</a>. Ba câu cuối dùng <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-4-migration">bài thực hành cơ sở dữ liệu</a> và <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-5-cau-hinh">bên nhận cấu hình</a>.</p>
<p>Đặt mục tiêu đúng bảy câu. Nếu sai, ghi lại bằng chứng nào sẽ khiến bạn đổi quyết định. Sang <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-1-nhan-ban">Bài 5.1</a>, bạn sẽ lần theo lệnh ghi từ cơ sở dữ liệu chính tới bản sao.</p>
</div>
`,
  quiz: {
    timeLimitSeconds: 1080,
    questions: [
      {
        question: "Only western bookings fail. A supplier changed the western route at 09:00. An internal change at 09:01 affected only the east. What is the most informative next test?|||Chỉ phía tây đặt phòng lỗi. Nhà cung cấp đổi đường phía tây lúc 09:00. Thay đổi nội bộ lúc 09:01 chỉ tác động phía đông. Phép thử nào cho nhiều thông tin nhất?",
        options: [
          "Undo the latest internal change.|||Lùi thay đổi nội bộ mới nhất.",
          "Test the old western route.|||Thử lại phía tây qua đường cũ.",
          "Restart every application process.|||Khởi động lại mọi tiến trình ứng dụng.",
          "Wait for a new supplier notice.|||Đợi thông báo mới của nhà cung cấp.",
        ],
        correctIndex: 1, points: 1,
        explanation: "B isolates a candidate that matches the affected scope. A changes the east. C changes too many things together. D leaves the hypothesis untested.|||B thử riêng đầu mối đúng phạm vi. A đổi phía đông. C đổi quá nhiều thứ cùng lúc. D chưa kiểm được giả thuyết.",
      },
      {
        question: "Eight machines each serve 100 calls per second. Demand is 650. You must survive one additional failure. How many machines can you take out for a rolling change without adding capacity?|||Tám máy mỗi máy chịu 100 lượt mỗi giây. Nhu cầu là 650. Phải chịu được thêm một máy hỏng. Không tăng máy thì được rút bao nhiêu máy để thay cuốn chiếu?",
        options: ["0", "1", "2", "3"],
        correctIndex: 0, points: 1,
        explanation: "A leaves seven machines after the failure, enough for 700 calls. B leaves six, C five and D four. All three fall below 650.|||A còn bảy máy sau sự cố, đủ cho 700 lượt. B còn sáu, C còn năm, D còn bốn. Cả ba đều dưới 650.",
      },
      {
        question: "The old server sent 200 for every download before shutdown. Which measure detects the loss seen in the lab?|||Máy cũ gửi 200 cho mọi lượt tải trước lúc tắt. Phép đo nào phát hiện lượt rơi như trong lab?",
        options: [
          "The number of headers sent.|||Số phần đầu phản hồi đã gửi.",
          "The number of running processes.|||Số tiến trình còn chạy.",
          "The number of route changes.|||Số lần chuyển đường.",
          "Complete bodies received by clients.|||Số nội dung khách nhận đủ.",
        ],
        correctIndex: 3, points: 1,
        explanation: "D checks the end of the transfer. A counts replies that may be incomplete. B and C measure infrastructure activity rather than delivery.|||D kiểm đến cuối lượt tải. A tính cả phản hồi có thể thiếu. B và C đo hoạt động hạ tầng mà chưa biết khách nhận được gì.",
      },
      {
        question: "At one percent, the new build has zero failures in 50 requests after a minute. The rule requires 500 observations and ten minutes. What should happen?|||Ở bậc 1%, bản mới có 50 lượt không lỗi sau một phút. Luật yêu cầu 500 lượt và mười phút. Nên làm gì?",
        options: [
          "Advance to ten percent.|||Mở lên mười phần trăm.",
          "Roll back immediately.|||Lùi ngay.",
          "Hold the current share.|||Giữ tỉ lệ hiện tại.",
          "Promote to everyone.|||Mở cho tất cả.",
        ],
        correctIndex: 2, points: 1,
        explanation: "C waits for both conditions. A and D advance without enough evidence. B treats insufficient evidence as a confirmed fault.|||C đợi đủ cả hai điều kiện. A và D mở rộng khi thiếu bằng chứng. B coi mẫu nhỏ như lỗi đã xác nhận.",
      },
      {
        question: "The new build has six bad outcomes in 1,000 completed bookings after ten minutes. The reference failure rate is 0.2%. The minimum SLI is 99% and the allowed difference is 0.5 percentage points. What does the rule say?|||Bản mới có sáu lượt xấu trong 1.000 lượt hoàn tất sau mười phút. Mốc lỗi là 0,2%. SLI tối thiểu 99%, chênh lệch cho phép 0,5 điểm phần trăm. Luật cho kết quả gì?",
        options: [
          "Stop because the SLI is below target.|||Dừng vì SLI dưới mục tiêu.",
          "Advance. Both tests pass.|||Mở rộng vì đạt cả hai ngưỡng.",
          "Wait because there are fewer than 500 calls.|||Chờ vì chưa đủ 500 lượt.",
          "Stop because the difference is 0.6 percentage points.|||Dừng vì mức chênh là 0,6 điểm phần trăm.",
        ],
        correctIndex: 1, points: 1,
        explanation: "B follows from 0.6% failures, 99.4% good outcomes and a difference of 0.4 points. A misreads the SLI. C miscounts the sample. D uses the failure rate as the difference.|||B đúng vì lỗi 0,6%, lượt tốt 99,4% và chênh 0,4 điểm. A đọc sai SLI. C đếm sai mẫu. D lấy tỉ lệ lỗi làm chênh lệch.",
      },
      {
        question: "A migration runner wraps every file in a transaction. What must change for CREATE INDEX CONCURRENTLY?|||Công cụ migration bọc mỗi tệp trong giao dịch. Cần đổi gì để chạy CREATE INDEX CONCURRENTLY?",
        options: [
          "Increase the lock timeout.|||Tăng hạn đợi khoá.",
          "Add a second worker.|||Thêm worker thứ hai.",
          "Run it after a batch in the same transaction.|||Chạy sau một lô trong cùng giao dịch.",
          "Run it outside a transaction block.|||Chạy ngoài khối giao dịch.",
        ],
        correctIndex: 3, points: 1,
        explanation: "D satisfies the command's requirement. A changes waiting time. B changes capacity. C still leaves the command inside the transaction.|||D đúng yêu cầu của lệnh. A đổi thời gian đợi. B đổi sức xử lý. C vẫn để lệnh trong giao dịch.",
      },
      {
        question: "A batch with SKIP LOCKED returns zero rows while another writer is active. Which check can reveal unfinished backfill work?|||Lô dùng SKIP LOCKED trả không dòng nào khi bên ghi khác còn chạy. Phép kiểm nào phát hiện việc lấp dữ liệu còn dở?",
        options: [
          "Count rows still missing the value.|||Đếm dòng còn thiếu giá trị.",
          "Remove the old read path now.|||Bỏ ngay đường đọc cũ.",
          "Delete the working index.|||Xoá chỉ mục đang dùng.",
          "Increase the number of regions.|||Tăng số vùng.",
        ],
        correctIndex: 0, points: 1,
        explanation: "A can reveal skipped work. B assumes completion too early. C and D cannot establish whether the data is complete.|||A có thể tìm ra việc bị bỏ qua. B kết luận xong quá sớm. C và D không xác minh được dữ liệu đã đủ.",
      },
      {
        question: "Revision 8 is active and harmful. Revision 7 had the correct limit. The receiver accepts only strictly increasing revision numbers. What should you publish?|||Bản 8 đang gây lỗi. Bản 7 có giới hạn đúng. Bên nhận chỉ chấp nhận số phiên bản lớn hơn bản đang dùng. Bạn phát gì?",
        options: [
          "Revision 7 unchanged.|||Bản 7 nguyên vẹn.",
          "Revision 8 with a different value.|||Bản 8 với giá trị khác.",
          "Revision 9 with the limit from 7.|||Bản 9 mang giới hạn của bản 7.",
          "Revision 6 with the limit from 8.|||Bản 6 mang giới hạn của bản 8.",
        ],
        correctIndex: 2, points: 1,
        explanation: "C restores the good setting while advancing the sequence. A and D are older. B reuses the current revision and will be rejected.|||C khôi phục giá trị tốt với số tăng lên. A và D đều cũ hơn. B dùng lại số hiện hành nên bị từ chối.",
      },
    ],
  },
};
