export default {
  "title": "11.5 — Chapter 11 quiz|||11.5 — Kiểm tra Chương 11",
  "slug": "vhl-11-5-quiz",
  "type": "QUIZ",
  "isFreePreview": true,
  "description": "Tám tình huống về giới hạn thử lỗi, đo tác động và nghiệm thu sau diễn tập.",
  "content": `
<div class="ml-en">
<h2>Would you continue the run?</h2>
<p class="lead">The observer reports a change. Decide what you can conclude and when you should withdraw the fault.</p>
<p>Allow eighteen minutes for eight decisions. Revisit lessons <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-11-1-nguyen-tac">11.1</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-11-2-tiem-loi">11.2</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-11-3-mau-ben">11.3</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-11-4-tai-va-loi">11.4</a>.</p>
<p><a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-1-meta-2021">Next lesson</a> looks at recovery paths in a real outage.</p>
</div>
<div class="ml-vi">
<h2>Có nên thử tiếp không?</h2>
<p class="lead">Bộ quan sát vừa báo có thay đổi. Bạn cần quyết định đã kết luận được gì và lúc nào phải gỡ lỗi.</p>
<p>Bạn có mười tám phút cho tám tình huống. Xem lại các bài <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-11-1-nguyen-tac">11.1</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-11-2-tiem-loi">11.2</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-11-3-mau-ben">11.3</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-11-4-tai-va-loi">11.4</a>.</p>
<p><a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-1-meta-2021">Bài kế tiếp</a> xem đường khôi phục trong một sự cố thật.</p>
</div>
`,
  "quiz": {
    "timeLimitSeconds": 1080,
    "questions": [
      {
        "question": "Both groups fall below the agreed stop threshold. What should you do first?|||Cả nhóm thử lẫn đối chứng đều xuống dưới ngưỡng dừng đã thống nhất. Bạn làm gì trước?",
        "options": [
          "Raise the limit|||Nới ngưỡng",
          "Declare a successful trial|||Báo thử thành công",
          "Undo the injected fault|||Gỡ lỗi vừa tạo",
          "Swap the groups|||Đổi vai hai nhóm"
        ],
        "correctIndex": 2,
        "points": 1,
        "explanation": "The stop rule applies even when the cause is uncertain. Investigate shared dependencies afterwards.|||Điều kiện dừng vẫn có hiệu lực dù chưa biết nguyên nhân. Sau đó hãy kiểm các phụ thuộc dùng chung."
      },
      {
        "question": "Which observation best captures room-list quality?|||Số nào phản ánh tốt nhất chất lượng danh sách phòng?",
        "options": [
          "Correct lists delivered on time|||Danh sách đúng và kịp",
          "Free memory|||Bộ nhớ trống",
          "Open sockets|||Socket đang mở",
          "Reader restarts|||Số lần khởi động lại"
        ],
        "correctIndex": 0,
        "points": 1,
        "explanation": "Only the first measures what the student receives. The others help diagnose problems.|||Chỉ phương án đầu đo điều sinh viên nhận được. Những số còn lại giúp chẩn đoán."
      },
      {
        "question": "A proxy holds the reply to a write. What should the client assume?|||Proxy giữ câu trả lời lệnh ghi. Bên gọi nên hiểu thế nào?",
        "options": [
          "The write failed|||Lệnh ghi đã hỏng",
          "The room is free|||Phòng còn trống",
          "The server never saw it|||Máy chủ chưa nhận",
          "The write may have committed|||Lệnh có thể đã ghi xong"
        ],
        "correctIndex": 3,
        "points": 1,
        "explanation": "The delay follows processing. Check the original request key before considering another write.|||Độ trễ nằm sau bước xử lý. Tra khoá yêu cầu gốc trước khi tính chuyện ghi lại."
      },
      {
        "question": "All twenty requests time out at 500 ms. What is the p95 of successful durations?|||Cả 20 lượt đều hết hạn ở 500 ms. p95 của lượt thành công là bao nhiêu?",
        "options": [
          "0 ms",
          "Undefined|||Chưa xác định",
          "500 ms, the configured timeout|||500 ms, bằng hạn chờ đã đặt",
          "20 ms"
        ],
        "correctIndex": 1,
        "points": 1,
        "explanation": "The successful sample is empty. A timeout limit cannot supply a missing observation.|||Mẫu thành công rỗng. Hạn chờ không thay thế được số đo còn thiếu."
      },
      {
        "question": "Ten processes each allow four concurrent reads. What is their combined ceiling on concurrent reads?|||Mười tiến trình, mỗi nơi cho bốn lượt đọc đồng thời. Trần chung cho số lượt đọc đồng thời là bao nhiêu?",
        "options": [
          "4",
          "40",
          "14",
          "400"
        ],
        "correctIndex": 1,
        "points": 1,
        "explanation": "Multiply the independent process limits. A shared downstream cap could reduce actual throughput.|||Nhân các giới hạn riêng. Trần chung phía sau có thể làm lượng thực tế thấp hơn."
      },
      {
        "question": "A breaker opens after five failures. There is no fallback. Which metric can improve immediately?|||Cầu dao mở sau năm lỗi, chưa có kết quả thay thế. Số nào có thể tốt lên ngay?",
        "options": [
          "The number of completed bookings|||Số lượt đặt phòng đã hoàn tất",
          "Data freshness|||Độ mới dữ liệu",
          "Storage space|||Chỗ trống trên ổ",
          "Calls reaching the dependency|||Lượt gọi tới dịch vụ phụ thuộc"
        ],
        "correctIndex": 3,
        "points": 1,
        "explanation": "Refusing subsequent calls reduces pressure. It does not complete the missing operation.|||Từ chối các lượt sau giúp giảm tải. Thao tác người dùng cần vẫn chưa xong."
      },
      {
        "question": "Demand is 90 per second and capacity falls to 60 for five seconds. How many requests accumulate?|||Mỗi giây tới 90 lượt, sức phục vụ giảm còn 60 trong năm giây. Tồn bao nhiêu?",
        "options": [
          "150",
          "30",
          "300",
          "450"
        ],
        "correctIndex": 0,
        "points": 1,
        "explanation": "The deficit is thirty per second. Multiply by five intervals.|||Mỗi giây thiếu chỗ cho 30 lượt. Nhân với năm giây."
      },
      {
        "question": "What proves a recovery change helped during the same peak?|||Bằng chứng nào cho thấy sửa đổi giúp hồi phục nhanh hơn ở cùng đỉnh tải?",
        "options": [
          "A new ticket|||Phiếu mới",
          "Lower idle CPU|||CPU lúc vắng thấp hơn",
          "A shorter drain with all work accounted for|||Dọn hàng nhanh hơn và đối chiếu đủ việc",
          "An earlier alert with no change in recovery time|||Cảnh báo sớm hơn, thời gian hồi phục giữ nguyên"
        ],
        "correctIndex": 2,
        "points": 1,
        "explanation": "Reconcile the work to exclude apparent improvement from lost requests. Detection alone says little about recovery.|||Đối chiếu đủ việc để loại khả năng nhanh hơn do mất lượt. Phát hiện sớm chưa cho biết lúc nào hồi phục."
      }
    ]
  }
};
