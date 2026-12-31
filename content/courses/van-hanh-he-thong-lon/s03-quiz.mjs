export default {
  title: "3.7 — Chapter 3 quiz|||3.7 — Kiểm tra Chương 3",
  slug: "vhl-3-7-quiz",
  type: "QUIZ",
  isFreePreview: true,
  description: "Tám tình huống trong ngày mở đăng ký, từ lúc nhận dự báo tới lúc đối soát số chỗ và thu hồi máy bổ sung.",
  content: `
<div class="ml-en">
<h2>Would you open registration at eight?</h2>
<p class="lead">The registrar is waiting for your answer. You have eighteen minutes to work through eight decisions, from the first reminder to the last booking. Treat the numbers as observations from this exercise.</p>
<p>Write down what each count represents before you calculate. In particular, keep people, attempts and occupied seats separate. For a timing question, sketch the order in which the service sees events. A single line on paper is often enough to spot the moment a promise becomes unsafe.</p>
<p>Aim for seven correct answers. If you miss a question, use the explanation to choose a test to run again. The first two questions draw on <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-1-giai-phau-dinh">the retry experiment</a> and <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-2-chan-cua">the waiting room</a>. Questions 3 and 4 concern <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-3-hang-doi-dem">the booking desk</a>.</p>
<p>For questions 5 and 6, compare the outcomes in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-4-bo-tai">the admission test</a> and <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-5-cong-tac">the switch rehearsal</a>. The last two use <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-6-dien-tap-dinh">the opening plan</a>.</p>
<p>After the quiz, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-1-nguon-su-co">Lesson 4.1</a> looks at the changes that can put a running service at risk.</p>
</div>
<div class="ml-vi">
<h2>Đúng tám giờ, bạn có cho mở đăng ký không?</h2>
<p class="lead">Phòng đào tạo đang đợi bạn trả lời. Bạn có mười tám phút để xử lý tám tình huống, từ lúc gửi lời nhắc đầu tiên tới lượt đặt phòng cuối. Các số liệu đều thuộc buổi diễn tập này.</p>
<p>Trước khi tính, bạn ghi xem từng số đang đếm gì. Tách số người, số lượt gọi và số ghế đã có chủ. Với câu hỏi về thời gian, thử vẽ thứ tự những gì máy chủ nhìn thấy. Chỉ một dòng trên giấy cũng có thể giúp bạn nhận ra lúc nào hệ thống bắt đầu hứa quá sức mình.</p>
<p>Đặt mục tiêu đúng bảy câu. Nếu sai, đọc lời giải rồi chọn phép thử cần chạy lại. Hai câu đầu dùng <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-1-giai-phau-dinh">thí nghiệm thử lại</a> và <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-2-chan-cua">phòng chờ</a>. Câu 3 và 4 xoay quanh <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-3-hang-doi-dem">quầy nhận đơn</a>.</p>
<p>Với câu 5 và 6, xem lại <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-4-bo-tai">phép thử bỏ tải</a> và <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-5-cong-tac">lần thử công tắc</a>. Hai câu cuối dùng <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-6-dien-tap-dinh">kế hoạch mở cổng</a>.</p>
<p>Làm xong, bạn sang <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-1-nguon-su-co">Bài 4.1</a> để xem những thay đổi nào có thể khiến hệ thống đang chạy gặp sự cố.</p>
</div>
`,
  quiz: {
    timeLimitSeconds: 1080,
    questions: [
      {
        question: "A cohort of 2,000 students sends 5,200 booking calls. The gateway records 1,800 successful bookings. Which figures describe amplification and extra calls, assuming one intended booking per student?|||Một nhóm 2.000 sinh viên gửi 5.200 lượt gọi đặt phòng. Cổng API ghi nhận 1.800 lượt đặt thành công. Mỗi người chỉ định đặt một lần. Hệ số khuếch đại và số lượt gọi thêm là bao nhiêu?",
        options: [
          "2.89 and 3,400|||2,89 và 3.400",
          "2.6 and 3,200|||2,6 và 3.200",
          "1.6 and 3,200|||1,6 và 3.200",
          "2.6 and 200|||2,6 và 200",
        ],
        correctIndex: 1,
        points: 1,
        explanation: "B uses 5,200 ÷ 2,000 and subtracts the 2,000 original calls. A uses successes as its denominator. C counts only the extra calls in the ratio. D gives the number of students without a successful booking.|||B lấy 5.200 chia 2.000 và trừ 2.000 lượt đầu. A dùng số thành công làm mẫu số. C chỉ tính phần gọi thêm trong tỉ số. D là số sinh viên chưa đặt thành công.",
      },
      {
        question: "The booking service can handle 240 writes per second. Routine traffic takes 60. Each entrant makes three immediate writes. Two entrances share the remaining capacity equally. What initial rate would you set at each entrance?|||Dịch vụ chịu được 240 lệnh ghi mỗi giây. Việc thường ngày dùng 60. Mỗi người vào ghi ngay ba lần. Hai cửa chia đều phần còn lại. Bạn đặt tốc độ ban đầu ở mỗi cửa là bao nhiêu?",
        options: [
          "120 people per second|||120 người mỗi giây",
          "80 people per second|||80 người mỗi giây",
          "60 people per second|||60 người mỗi giây",
          "30 people per second|||30 người mỗi giây",
        ],
        correctIndex: 3,
        points: 1,
        explanation: "D gives (240 − 60) ÷ 3 ÷ 2 = 30. A splits the full write capacity without accounting for work per entrant. B ignores routine traffic and the second entrance. C allocates the full remaining allowance to each entrance.|||D tính (240 − 60) ÷ 3 ÷ 2 = 30. A chia đôi toàn bộ sức ghi mà quên số lệnh mỗi người. B bỏ qua việc thường ngày và cửa thứ hai. C cấp toàn bộ phần còn lại cho từng cửa.",
      },
      {
        question: "A room has 80 seats, 69 confirmed bookings and 9 live holds. Five new requests arrive together. All five see the same availability snapshot. What should the reservation service do?|||Phòng có 80 ghế, 69 lượt đã xác nhận và 9 lượt giữ còn hạn. Năm yêu cầu mới cùng tới, đều thấy cùng một bản chụp số chỗ trống. Dịch vụ giữ chỗ nên làm gì?",
        options: [
          "Accept at most two using an atomic check and hold.|||Kiểm tra và giữ chỗ nguyên tử, nhận tối đa hai lượt.",
          "Accept five because the workers run in order.|||Nhận cả năm vì worker làm theo thứ tự.",
          "Accept five and release the earliest three holds.|||Nhận cả năm rồi trả ba lượt giữ sớm nhất.",
          "Confirm all five because eleven seats are unconfirmed.|||Nhận cả năm vì còn mười một chỗ chưa xác nhận.",
        ],
        correctIndex: 0,
        points: 1,
        explanation: "A preserves 69 + 9 + 2 = 80. B changes the order without protecting stock. C breaks live holds. D ignores reserved seats awaiting confirmation.|||A giữ đúng 69 + 9 + 2 = 80. B chỉ đổi thứ tự xử lý. C phá các cam kết còn hạn. D bỏ qua chỗ đang giữ chờ xác nhận.",
      },
      {
        question: "The oldest order has waited four seconds. Its hold expires after five seconds and the final write takes two. Which action limits new work and protects the validity of the final confirmation?|||Đơn cũ nhất đã đợi bốn giây. Chỗ giữ hết hạn sau năm giây, lệnh ghi cuối cần hai giây. Cách nào vừa giảm việc mới vừa tránh xác nhận chỗ đã hết hạn?",
        options: [
          "Size the queue for twice as many waiting jobs.|||Tăng sức chứa để hàng đợi nhận được gấp đôi số đơn.",
          "Send a confirmation before the write.|||Gửi xác nhận trước khi ghi.",
          "Slow admissions and recheck the hold.|||Giảm lượt vào, kiểm lại hạn giữ.",
          "Resubmit every pending job before its hold expires.|||Gửi lại mọi đơn đang chờ trước khi hết hạn giữ.",
        ],
        correctIndex: 2,
        points: 1,
        explanation: "C limits new pressure and prevents a late worker from confirming an expired hold. Only one second remains. A lets more work wait. B promises a result before it exists. D creates extra work at the busiest time.|||C giảm áp lực mới và ngăn worker xác nhận lượt đã hết hạn. Chỉ còn một giây. A cho thêm việc xếp hàng. B hứa trước khi có kết quả. D tạo thêm việc lúc đông nhất.",
      },
      {
        question: "Two trials each send 100 core calls. Trial A finishes 30 on time and 70 late. Trial B finishes 45 on time, refuses 55 early and has no late completions. What should the team report?|||Hai lần thử đều gửi 100 lượt lõi. A có 30 lượt kịp, 70 lượt trễ. B có 45 lượt kịp, từ chối sớm 55 lượt và không có lượt trễ. Nên báo cáo thế nào?",
        options: [
          "A is better because it returns no 503s.|||A tốt hơn vì không có 503.",
          "B improves timely completion by 15 percentage points and still refuses 55 requests.|||B tăng tỉ lệ kịp hạn 15 điểm phần trăm và vẫn từ chối 55 lượt.",
          "B succeeds on all accepted requests, so its overall success rate is 100%.|||B xử lý kịp mọi lượt đã nhận nên tỉ lệ thành công chung đạt 100%.",
          "Both serve the same number because both answer 100 calls.|||Hai lần phục vụ như nhau vì đều trả lời 100 lượt.",
        ],
        correctIndex: 1,
        points: 1,
        explanation: "B compares 45% with 30% of the original attempts. A ignores missed deadlines. C drops the refusals from the denominator. D treats every answer as equally useful.|||B so 45% với 30% trên tổng lượt ban đầu. A bỏ qua lượt trễ. C bỏ lượt từ chối khỏi mẫu số. D coi mọi câu trả lời đều có ích như nhau.",
      },
      {
        question: "At 08:00:00 the operator disables a chart. The last connected machine applies the update at 08:00:03. A disconnected machine last renewed permission at 07:59:59 with a six-second lease. What is the first time all machines should stop starting new chart work?|||Lúc 08:00:00 người trực tắt biểu đồ. Máy cuối còn kết nối áp dụng lúc 08:00:03. Máy mất liên lạc gia hạn lần cuối lúc 07:59:59 với hạn sáu giây. Mốc đầu tiên mọi máy phải ngừng tạo việc mới cho biểu đồ là lúc nào?",
        options: ["08:00:03", "08:00:04", "08:00:05", "08:00:06"],
        correctIndex: 2,
        points: 1,
        explanation: "C adds six seconds to the last renewal. A covers connected machines only. B is one second early. D starts the lease at the command instead of the last renewal. Running work can finish later.|||C cộng sáu giây từ lúc gia hạn cuối. A chỉ tính máy còn kết nối. B sớm một giây. D tính từ lúc ra lệnh thay vì lúc gia hạn. Việc đang chạy có thể kết thúc muộn hơn.",
      },
      {
        question: "Students get the timetable link at 07:40. Starting machines takes five minutes, testing readiness takes two and the team reserves three for a failed check. Booking opens at 08:00. What is the latest planned start for timetable machines?|||Sinh viên nhận đường dẫn xem lịch lúc 07:40. Khởi động mất năm phút, kiểm tra sẵn sàng mất hai phút và đội chừa ba phút xử lý nếu kiểm tra trượt. Mở đặt phòng lúc 08:00. Máy phục vụ lịch phải khởi động muộn nhất lúc nào theo kế hoạch?",
        options: ["07:30", "07:33", "07:35", "07:50"],
        correctIndex: 0,
        points: 1,
        explanation: "A counts back ten minutes from the first public link. B omits the reserve. C allows only startup time. D counts back from booking and misses the earlier readers.|||A lùi mười phút từ lúc gửi đường dẫn đầu tiên. B bỏ phần dự phòng. C chỉ tính lúc khởi động. D đếm ngược từ giờ đặt phòng nên bỏ lỡ người xem lịch sớm.",
      },
      {
        question: "The peak forecast was 800 requests per second at the edge. The edge saw 1,000 in the busiest second, while 700 reached the origin. Bookings are still pending. Which conclusion fits?|||Dự báo đỉnh tại biên là 800 lượt mỗi giây. Tầng biên đếm được 1.000 lượt trong giây đông nhất, 700 lượt tới máy gốc. Vẫn còn đơn chờ. Kết luận nào hợp lý?",
        options: [
          "The origin saw 12.5% less than forecast, so demand fell and we can remove machines.|||Máy gốc nhận ít hơn dự báo 12,5% nên nhu cầu giảm và có thể rút máy.",
          "All 300 requests missing from the origin failed.|||Cả 300 lượt không tới máy gốc đều thất bại.",
          "Demand was 20% above forecast and the event is over.|||Nhu cầu cao hơn dự báo 20% và sự kiện đã xong.",
          "Demand exceeded forecast by 25%. Check the backlog before scaling down.|||Nhu cầu vượt 25%. Kiểm hàng tồn trước khi giảm máy.",
        ],
        correctIndex: 3,
        points: 1,
        explanation: "D uses (1,000 − 800) ÷ 800 = 25%. A uses origin traffic as demand. B ignores cache hits and waiting-room responses. C divides by actual arrivals and overlooks unfinished work.|||D tính (1.000 − 800) ÷ 800 = 25%. A lấy tải máy gốc làm nhu cầu. B bỏ qua lượt trúng bộ đệm và phản hồi của phòng chờ. C chia cho số thực tế và bỏ sót việc chưa xong.",
      },
    ],
  },
};
