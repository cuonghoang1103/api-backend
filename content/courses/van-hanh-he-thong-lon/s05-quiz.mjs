export default {
  title: "5.6 — Chapter 5 quiz|||5.6 — Kiểm tra Chương 5",
  slug: "vhl-5-6-quiz",
  type: "QUIZ", isFreePreview: true,
  description: "Tám tình huống về độ trễ, chuyển dự phòng, sức chứa kết nối, khoá và bảo trì.",
  content: `
<div class="ml-en">
<h2>A busy shift at the booking desk</h2>
<p class="lead">A student sees an old timetable just as the primary goes offline. The support team wants an answer before admissions reopen.</p>
<p>You have eighteen minutes for eight decisions. Write down a calculation or an observation before choosing. If you are unsure, revisit lessons <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-1-nhan-ban">5.1</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-2-failover">5.2</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-3-ket-noi">5.3</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-4-truy-van-cham">5.4</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-5-bao-tri">5.5</a>.</p>
<p>Aim for seven correct answers. In Chapter 6 you will test what happens when neither copy is available.</p>
</div>
<div class="ml-vi">
<h2>Một ca trực ở quầy đặt phòng</h2>
<p class="lead">Một bạn thấy lịch cũ đúng lúc máy chính mất liên lạc. Bên hỗ trợ cần câu trả lời trước khi mở lại đăng ký.</p>
<p>Bạn có mười tám phút cho tám tình huống. Hãy ghi lại phép tính hoặc bằng chứng trước khi chọn. Nếu còn phân vân, xem lại các bài <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-1-nhan-ban">5.1</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-2-failover">5.2</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-3-ket-noi">5.3</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-4-truy-van-cham">5.4</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-5-bao-tri">5.5</a>.</p>
<p>Đặt mục tiêu đúng bảy câu. Sang Chương 6 bạn sẽ thử trường hợp cả hai bản đều không dùng được.</p>
</div>
`,
  quiz: {
    timeLimitSeconds: 1080,
    questions: [
    {
        "question": "The standby received the target LSN but replay is behind it. Where should an immediate confirmation read go?|||Bản sao đã nhận WAL tới mốc nhưng phát lại còn chậm. Đọc xác nhận ngay ở đâu?",
        "options": [
            "Any standby|||Bản sao bất kỳ",
            "The primary|||Máy chính",
            "The old cache|||Bộ đệm cũ",
            "The reporting replica|||Bản sao báo cáo"
        ],
        "correctIndex": 1,
        "points": 1,
        "explanation": "B can see the committed record. A and D have no replay guarantee. C can be stale.|||B thấy bản ghi đã xác nhận. A và D chưa chắc đã phát lại. C có thể cũ."
    },
    {
        "question": "WAL arrives at 18 MiB/s and replay handles 12 MiB/s. How much backlog is added in ten seconds?|||WAL tới 18 MiB/s, phát lại 12 MiB/s. Mười giây tồn thêm bao nhiêu?",
        "options": [
            "12 MiB",
            "18 MiB",
            "30 MiB",
            "60 MiB"
        ],
        "correctIndex": 3,
        "points": 1,
        "explanation": "D is (18 − 12) × 10. A and B are rates for one second. C adds rates instead of taking their difference.|||D bằng (18 − 12) × 10. A và B là lượng trong một giây. C cộng tốc độ thay vì lấy hiệu."
    },
    {
        "question": "An old writer can restart automatically. What should precede promotion?|||Máy ghi cũ có thể tự khởi động lại. Trước khi thăng cấp cần gì?",
        "options": [
            "Fence the old writer.|||Chặn máy ghi cũ.",
            "A new application build|||Bản ứng dụng mới",
            "Change DNS and wait for the old address to expire.|||Đổi DNS rồi đợi địa chỉ cũ hết hạn lưu.",
            "A larger cache|||Bộ đệm lớn hơn"
        ],
        "correctIndex": 0,
        "points": 1,
        "explanation": "A prevents simultaneous writers. B and D do not isolate a server. C leaves existing connections open.|||A ngăn hai nơi cùng ghi. B và D không cô lập máy. C để kết nối cũ mở."
    },
    {
        "question": "Detection takes eight seconds, fencing five, promotion three and reconnecting four. What is the sequential interruption?|||Phát hiện mất tám giây, dựng rào năm, thăng cấp ba, nối lại bốn. Nối tiếp thì gián đoạn bao lâu?",
        "options": [
            "3 s",
            "7 s",
            "20 s",
            "16 s"
        ],
        "correctIndex": 2,
        "points": 1,
        "explanation": "C adds all four parts. A counts promotion only. B adds promotion and reconnection. D leaves out reconnecting.|||C cộng cả bốn bước. A chỉ tính thăng cấp. B thêm nối lại. D bỏ nối lại."
    },
    {
        "question": "Five machines run four processes each. Each process can open six sessions. Two more machines overlap during release. What is the peak allowance?|||Năm máy mỗi máy bốn tiến trình, mỗi tiến trình mở tối đa sáu phiên. Thêm hai máy chạy chồng lúc phát hành. Trần là bao nhiêu?",
        "options": [
            "120",
            "168",
            "42",
            "28"
        ],
        "correctIndex": 1,
        "points": 1,
        "explanation": "B is 7 × 4 × 6. A omits the new machines, C omits the process count and D counts processes only.|||B bằng 7 × 4 × 6. A bỏ máy mới, C bỏ số tiến trình, D chỉ đếm tiến trình."
    },
    {
        "question": "A session is idle in a transaction and blocking other requests. What should you do before intervening?|||Một phiên đang rảnh trong giao dịch và chặn các lượt khác. Trước khi can thiệp, bạn nên làm gì?",
        "options": [
            "Cancel a random query|||Huỷ câu bất kỳ",
            "Restart every client sharing the pool.|||Khởi động lại mọi ứng dụng dùng chung nhóm.",
            "Raise pool limits|||Tăng trần nhóm",
            "Check the owner and blocked sessions.|||Kiểm người phụ trách và các phiên bị chặn."
        ],
        "correctIndex": 3,
        "points": 1,
        "explanation": "D establishes impact. A may stop unrelated work. B can cause a storm. C leaves the transaction open.|||D xác định tác động. A có thể dừng nhầm việc. B dễ gây bão. C vẫn để giao dịch mở."
    },
    {
        "question": "A lookup takes 4 ms and runs 50,000 times. A report takes 12 seconds once. Which total is larger?|||Tra cứu mất 4 ms và chạy 50.000 lần. Báo cáo mất 12 giây một lần. Tổng nào lớn hơn?",
        "options": [
            "Lookup, 200 s|||Tra cứu, 200 giây",
            "Report, 12 s|||Báo cáo, 12 giây",
            "Both, 12 s|||Cả hai, 12 giây",
            "Lookup, 0.2 s|||Tra cứu, 0,2 giây"
        ],
        "correctIndex": 0,
        "points": 1,
        "explanation": "A converts 200,000 milliseconds to seconds. B compares one call, C assumes equality and D converts the units incorrectly.|||A đổi 200.000 mili giây sang giây. B chỉ so một lượt, C cho rằng bằng nhau, D đổi sai đơn vị."
    },
    {
        "question": "A table grows 4 GiB each week. The remaining budget is 24 GiB. What interval fits the same trend?|||Bảng tăng 4 GiB mỗi tuần. Ngân sách còn 24 GiB. Giữ nhịp ấy thì còn bao lâu?",
        "options": [
            "4 weeks|||4 tuần",
            "24 weeks|||24 tuần",
            "6 weeks|||6 tuần",
            "96 weeks|||96 tuần"
        ],
        "correctIndex": 2,
        "points": 1,
        "explanation": "C divides capacity by growth. A and B quote individual inputs. D multiplies them.|||C chia dung lượng cho tốc độ tăng. A và B lấy riêng số đầu vào. D nhân hai số."
    }
],
  },
};
