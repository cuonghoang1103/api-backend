export default {
  "title": "12.6 — Chapter 12 quiz|||12.6 — Kiểm tra Chương 12",
  "slug": "vhl-12-6-quiz",
  "type": "QUIZ",
  "isFreePreview": true,
  "description": "Tám tình huống về đường phục hồi, cập nhật dữ liệu, ghi đồng thời, sao lưu và chuyển kho.",
  "content": `
<div class="ml-en">
<h2>Where would you intervene?</h2>
<p class="lead">Use the incident accounts and the local exercises to choose a check for each failure mechanism.</p>
<p>Allow eighteen minutes for eight decisions. Revisit lessons <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-1-meta-2021">12.1</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-2-crowdstrike-2024">12.2</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-3-cloudflare-aws">12.3</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-4-gitlab-2017">12.4</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-5-discord-ticketmaster">12.5</a>.</p>
<p><a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-13-1-chuan-bi">Next lesson</a> starts the LabFlow project.</p>
</div>
<div class="ml-vi">
<h2>Bạn sẽ chặn ở đâu?</h2>
<p class="lead">Dựa vào báo cáo sự cố và phép thử trên máy để chọn cách kiểm từng cơ chế gây lỗi.</p>
<p>Bạn có mười tám phút cho tám tình huống. Xem lại các bài <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-1-meta-2021">12.1</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-2-crowdstrike-2024">12.2</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-3-cloudflare-aws">12.3</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-4-gitlab-2017">12.4</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-5-discord-ticketmaster">12.5</a>.</p>
<p><a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-13-1-chuan-bi">Bài kế tiếp</a> mở đầu dự án LabFlow.</p>
</div>
`,
  "quiz": {
    "timeLimitSeconds": 1080,
    "questions": [
      {
        "question": "A spare console uses the same directory as the primary. What is the best rehearsal?|||Bảng dự phòng dùng chung danh bạ với bảng chính. Nên diễn tập thế nào?",
        "options": [
          "Count console addresses|||Đếm địa chỉ",
          "Try a read during directory loss|||Thử đọc khi mất danh bạ",
          "Open both consoles in a fresh browser session while the directory is healthy|||Mở cả hai bảng trong phiên trình duyệt mới khi danh bạ còn hoạt động",
          "Review cache size|||Xem kích thước bộ nhớ đệm"
        ],
        "correctIndex": 1,
        "points": 1,
        "explanation": "A shared dependency can disable both paths. Exercise the spare under that condition.|||Phụ thuộc chung có thể làm mất cả hai đường. Thử đường dự phòng ngay trong tình huống ấy."
      },
      {
        "question": "Why did the earlier IPC rules work despite the input mismatch?|||Vì sao quy tắc IPC trước đó vẫn chạy dù lệch đầu vào?",
        "options": [
          "The reader had 21 values|||Bộ đọc có 21 giá trị",
          "Every host was offline|||Mọi máy đều ngoại tuyến",
          "The update was a new executable|||Bản cập nhật thay chương trình",
          "The last wildcard skipped the lookup|||Dấu đại diện cuối bỏ qua phép đọc"
        ],
        "correctIndex": 3,
        "points": 1,
        "explanation": "The concrete comparison needed a value the reader did not have.|||Phép so giá trị cụ thể cần đầu vào mà bộ đọc thiếu."
      },
      {
        "question": "Four of five machines report healthy starts. The fifth has not reported. What should the release controller do?|||Bốn trong năm máy báo khởi động tốt. Máy thứ năm chưa báo kết quả. Bộ điều khiển phát hành nên làm gì?",
        "options": [
          "Hold the next batch and investigate|||Giữ đợt sau và tìm hiểu",
          "Ignore the silent machine|||Bỏ qua máy im lặng",
          "Count only successful replies|||Chỉ đếm câu trả lời tốt",
          "Ship to all remaining machines|||Gửi cho mọi máy còn lại"
        ],
        "correctIndex": 0,
        "points": 1,
        "explanation": "The missing report could indicate a failed startup. Delivery alone gives no assurance.|||Thiếu báo cáo có thể do khởi động hỏng. Giao gói xong chưa đủ để kết luận."
      },
      {
        "question": "What should a generator check before publishing the feature file?|||Bộ dựng cần kiểm gì trước khi phát tệp đặc trưng?",
        "options": [
          "Only the filename|||Chỉ tên tệp",
          "The upload speed|||Tốc độ tải lên",
          "Reader limits and duplicate entries|||Giới hạn bộ đọc và mục trùng",
          "Only the creation date|||Chỉ ngày tạo"
        ],
        "correctIndex": 2,
        "points": 1,
        "explanation": "The reader limits the number of features. A duplicate can increase that count.|||Bộ đọc giới hạn số đặc trưng. Mục trùng có thể làm số ấy tăng."
      },
      {
        "question": "A delayed writer already checked its version. What protects the current state?|||Bên ghi chậm đã kiểm phiên bản. Cách nào bảo vệ trạng thái hiện tại?",
        "options": [
          "More writers to finish publishing sooner|||Thêm bên ghi để phát xong sớm hơn",
          "A faster cleanup|||Dọn nhanh hơn",
          "A longer delay|||Đợi lâu hơn",
          "A version condition at the write|||Kiểm phiên bản lúc ghi"
        ],
        "correctIndex": 3,
        "points": 1,
        "explanation": "A newer plan may have arrived during the delay. The condition must use current state.|||Trong lúc chờ có thể đã có bản mới. Điều kiện cần dựa trên trạng thái hiện tại."
      },
      {
        "question": "A backup file arrived today. What demonstrates that it meets the recovery target?|||Tệp sao lưu vừa tới hôm nay. Điều gì chứng minh đạt mục tiêu phục hồi?",
        "options": [
          "An upload completed within the backup window|||Tải lên thành công trong giờ sao lưu",
          "A timed restore with data checks|||Phục hồi có bấm giờ và kiểm dữ liệu",
          "A green scheduler|||Bộ lập lịch báo xanh",
          "A recent filename|||Tên tệp mới"
        ],
        "correctIndex": 1,
        "points": 1,
        "explanation": "Verify the age of the recovered data and the elapsed recovery time.|||Kiểm tuổi dữ liệu phục hồi được và thời gian phục hồi thực tế."
      },
      {
        "question": "Ninety callers need one page and ten need another. All requests for each page overlap on one instance and share the same permissions. How many storage calls does the coalescing fixture make?|||Chín mươi người cần một trang, mười người cần trang khác. Mỗi nhóm gọi đồng thời trên cùng tiến trình và có cùng quyền. Lab gom gửi bao nhiêu lượt xuống kho?",
        "options": [
          "100",
          "90",
          "2",
          "1"
        ],
        "correctIndex": 2,
        "points": 1,
        "explanation": "There are two distinct keys. Each starts one query for all its waiting callers.|||Có hai khoá khác nhau. Mỗi khoá sinh một truy vấn phục vụ mọi người đang đợi."
      },
      {
        "question": "What can the reported Ticketmaster sales count establish by itself?|||Riêng số vé Ticketmaster công bố cho biết gì?",
        "options": [
          "The volume of tickets sold|||Lượng vé bán được",
          "Peak requests per second|||Đỉnh lượt gọi mỗi giây",
          "The number of repeated reads|||Số lượt đọc trùng",
          "The number of distinct buyers|||Số người mua khác nhau"
        ],
        "correctIndex": 0,
        "points": 1,
        "explanation": "A ticket count measures sales. Traffic and buyer counts need other evidence.|||Số vé đo lượng bán. Lưu lượng và số người mua cần bằng chứng khác."
      }
    ]
  }
};
