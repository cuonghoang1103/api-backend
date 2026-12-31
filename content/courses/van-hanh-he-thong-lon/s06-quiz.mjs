export default {
  title: "6.5 — Chapter 6 quiz|||6.5 — Kiểm tra Chương 6",
  slug: "vhl-6-5-quiz",
  type: "QUIZ", isFreePreview: true,
  description: "Tám tình huống chọn điểm phục hồi, dự toán thời gian, kiểm tra kho WAL và diễn tập mất vùng.",
  content: `
<div class="ml-en">
<h2>When can we reopen?</h2>
<p class="lead">A booking service has lost its primary site. The team has a base backup, an archive and a recovery plan. Decide what still needs checking before you let students in.</p>
<p>You have eighteen minutes for eight decisions. Write down a calculation or an observation before choosing. If you are unsure, revisit lessons <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-6-1-rpo-rto-quy-mo">6.1</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-6-2-pitr">6.2</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-6-3-dr">6.3</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-6-4-dien-tap-dr">6.4</a>.</p>
<p>Aim for seven correct answers. Continue with <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-7-1-ban-do-du-lieu">Lesson 7.1</a> to trace where personal data travels.</p>
</div>
<div class="ml-vi">
<h2>Khi nào được mở lại?</h2>
<p class="lead">Dịch vụ đặt phòng mất vùng chính. Đội có bản nền, kho WAL và kế hoạch phục hồi. Bạn quyết định còn phải kiểm gì trước khi cho sinh viên vào.</p>
<p>Bạn có mười tám phút cho tám tình huống. Hãy ghi lại phép tính hoặc bằng chứng trước khi chọn. Nếu còn phân vân, xem lại các bài <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-6-1-rpo-rto-quy-mo">6.1</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-6-2-pitr">6.2</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-6-3-dr">6.3</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-6-4-dien-tap-dr">6.4</a>.</p>
<p>Đặt mục tiêu đúng bảy câu. Sang <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-7-1-ban-do-du-lieu">Bài 7.1</a>, bạn sẽ lần theo đường đi của dữ liệu cá nhân.</p>
</div>
`,
  quiz: {
    timeLimitSeconds: 1080,
    questions: [
    {
        "question": "The latest recoverable point is 09:56. Failure starts at 10:00 and bookings work again at 10:35. Which pair describes the observed gap and outage?|||Mốc phục hồi mới nhất là 09:56. Sự cố bắt đầu lúc 10:00 và đặt phòng được lại lúc 10:35. Khoảng lùi và gián đoạn quan sát được là bao nhiêu?",
        "options": [
            "4 and 35 minutes|||4 và 35 phút",
            "35 and 4 minutes|||35 và 4 phút",
            "39 and 35 minutes|||39 và 35 phút",
            "4 and 39 minutes|||4 và 39 phút"
        ],
        "correctIndex": 0,
        "points": 1,
        "explanation": "A measures each interval from the failure. B reverses them. C and D use the full 39 minutes between the recovery point and reopening.|||A tính từng khoảng từ lúc sự cố. B đảo thứ tự. C và D dùng cả 39 phút từ mốc phục hồi tới lúc mở lại."
    },
    {
        "question": "A restore processes 60 GiB in ten minutes. What is the provisional estimate for 600 GiB at the same rate?|||Phục hồi 60 GiB trong mười phút. Giữ nguyên tốc độ thì ước tính 600 GiB mất bao lâu?",
        "options": [
            "10 minutes|||10 phút",
            "60 minutes|||60 phút",
            "100 minutes|||100 phút",
            "600 minutes|||600 phút"
        ],
        "correctIndex": 2,
        "points": 1,
        "explanation": "C multiplies ten minutes by the size ratio of ten. A assumes no increase. B and D use sizes as durations. The estimate still needs a larger test.|||C nhân mười phút với tỉ lệ kích thước bằng mười. A coi thời gian giữ nguyên. B và D lấy dung lượng làm thời gian. Vẫn cần thử ở kích thước lớn hơn."
    },
    {
        "question": "A booking committed after the base backup and before a mistaken deletion. Which observation confirms that the recovered database includes that booking?|||Một lượt đặt được xác nhận sau bản nền và trước lúc xoá nhầm. Bằng chứng nào xác nhận dữ liệu phục hồi có lượt đặt ấy?",
        "options": [
            "The backup file exists at the destination.|||Tệp sao lưu có mặt ở nơi nhận.",
            "The recovered store contains the confirmed booking.|||Kho phục hồi còn lượt đặt đã xác nhận.",
            "The primary is offline.|||Máy chính đã tắt.",
            "The command started.|||Lệnh đã chạy."
        ],
        "correctIndex": 1,
        "points": 1,
        "explanation": "B shows replay passed the booking and preserved it. A, C and D do not establish the recovered contents.|||B cho thấy đã phát lại qua lượt đặt và giữ được nó. A, C và D chưa chứng minh nội dung phục hồi."
    },
    {
        "question": "The most recent WAL file is present but a required segment in the middle is missing. What should you do?|||Tệp WAL cuối còn nguyên nhưng thiếu đoạn cần thiết ở giữa. Làm gì?",
        "options": [
            "Skip the missing segment and apply the final WAL file directly.|||Bỏ qua đoạn thiếu rồi áp dụng thẳng tệp WAL cuối cùng.",
            "Rename the newest file.|||Đổi tên tệp mới nhất.",
            "Report the target as reached.|||Báo đã tới mốc.",
            "Find the missing segment or another recovery path.|||Tìm đoạn thiếu hoặc cách phục hồi khác."
        ],
        "correctIndex": 3,
        "points": 1,
        "explanation": "D preserves the need for a continuous history. A and B cannot supply missing records. C claims an unverified outcome.|||D giữ yêu cầu lịch sử liên tục. A và B không bổ sung được bản ghi thiếu. C báo kết quả chưa kiểm."
    },
    {
        "question": "A small but working service already runs in the recovery region. It must expand before it can carry peak traffic. Which approach fits?|||Vùng phục hồi đã có dịch vụ thu nhỏ chạy được. Cần tăng máy trước khi chịu đỉnh. Phương án nào phù hợp?",
        "options": [
            "Backup and restore",
            "Warm standby",
            "Pilot light",
            "Multi-site active/active"
        ],
        "correctIndex": 1,
        "points": 1,
        "explanation": "B has a working smaller service. A starts from copies. C keeps the core ready but needs more components. D normally serves users in several sites.|||B có dịch vụ thu nhỏ hoạt động. A dựng từ bản sao. C giữ phần lõi nhưng còn phải bật thêm thành phần. D thường phục vụ khách ở nhiều nơi."
    },
    {
        "question": "Two sites each handle 400 requests per second. One fails. The survivor can handle 500. How many additional requests accumulate in ten seconds at the same demand?|||Hai nơi mỗi nơi nhận 400 lượt mỗi giây. Một nơi hỏng. Nơi còn lại chịu 500. Giữ nhu cầu cũ thì mười giây tồn thêm bao nhiêu lượt?",
        "options": [
            "3,000|||3.000",
            "500",
            "4,000|||4.000",
            "8,000|||8.000"
        ],
        "correctIndex": 0,
        "points": 1,
        "explanation": "A is (800 − 500) × 10. B is the surviving rate. C counts one site's original demand. D counts all arrivals.|||A bằng (800 − 500) × 10. B là sức nơi còn lại. C tính nhu cầu ban đầu một nơi. D đếm mọi lượt tới."
    },
    {
        "question": "A dump restores with no error. The expected count matches, but a known booking is missing. What is the safest conclusion?|||Tệp phục hồi không lỗi. Số dòng khớp nhưng thiếu lượt đặt đã biết. Kết luận nào an toàn?",
        "options": [
            "The file is complete.|||Tệp đã đủ.",
            "The service is ready because the row counts match.|||Có thể mở dịch vụ vì số dòng đã khớp.",
            "Data validation failed.|||Kiểm dữ liệu trượt.",
            "The account must be deleted.|||Phải xoá tài khoản."
        ],
        "correctIndex": 2,
        "points": 1,
        "explanation": "C follows from the missing record. A and B rely on a count alone. D has no basis in the evidence.|||C đúng vì thiếu bản ghi. A và B chỉ dựa vào số đếm. D không có căn cứ."
    },
    {
        "question": "Both recovery regions use the same identity service. Which test best reveals a dependency on the failed region?|||Hai vùng dùng chung dịch vụ xác thực. Phép thử nào phát hiện rõ nhất phụ thuộc vào vùng hỏng?",
        "options": [
            "Read a cached page.|||Đọc trang đã lưu.",
            "Check disk size.|||Xem dung lượng đĩa.",
            "Use an existing session that was authenticated before isolation.|||Dùng phiên đã xác thực từ trước khi cô lập vùng.",
            "Sign in during isolation.|||Đăng nhập mới lúc cô lập."
        ],
        "correctIndex": 3,
        "points": 1,
        "explanation": "D requires the identity path. A and C can bypass it. B measures storage, not service availability.|||D cần đường xác thực. A và C có thể bỏ qua đường ấy. B đo kho lưu trữ, chưa kiểm khả năng phục vụ."
    }
],
  },
};
