export default {
  title: "9.5 — Chapter 9 quiz|||9.5 — Kiểm tra Chương 9",
  slug: "vhl-9-5-quiz",
  type: "QUIZ", isFreePreview: true,
  description: "Tám tình huống về phân vị, nhóm cảnh báo, lấy mẫu và kiểm hướng dẫn trực.",
  content: `
<div class="ml-en">
<h2>A noisy shift</h2>
<p class="lead">The booking page is slow and the team has received hundreds of notifications. Decide what you can infer from the measurements and what you still need to check.</p>
<p>Allow eighteen minutes for eight decisions. For a review, revisit lessons <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-9-1-tin-hieu-vang">9.1</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-9-2-met-canh-bao">9.2</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-9-3-chi-phi-quan-sat">9.3</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-9-4-runbook-truc">9.4</a>.</p>
<p>Continue with <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-10-1-vong-doi">Lesson 10.1</a> to plan upgrades.</p>
</div>
<div class="ml-vi">
<h2>Một ca trực ồn ào</h2>
<p class="lead">Trang đặt phòng chậm, đội nhận hàng trăm thông báo. Hãy quyết định điều nào suy ra được từ số đo và điều nào còn cần kiểm.</p>
<p>Bạn có mười tám phút cho tám tình huống. Khi cần xem lại, mở các bài <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-9-1-tin-hieu-vang">9.1</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-9-2-met-canh-bao">9.2</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-9-3-chi-phi-quan-sat">9.3</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-9-4-runbook-truc">9.4</a>.</p>
<p>Sang <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-10-1-vong-doi">Bài 10.1</a>, bạn sẽ lập lịch nâng cấp.</p>
</div>
`,
  quiz: {
    timeLimitSeconds: 1080,
    questions: [
    {
        "question": "A thousand requests include 979 at 10 ms and 21 at 800 ms. What is the nearest-rank p99?|||Một nghìn lượt gồm 979 lượt mất 10 ms và 21 lượt mất 800 ms. P99 theo hạng làm tròn lên bằng bao nhiêu?",
        "options": [
            "10 ms",
            "26.59 ms|||26,59 ms",
            "405 ms",
            "800 ms"
        ],
        "correctIndex": 3,
        "points": 1,
        "explanation": "D is the value at rank 990. A is the median, B the mean and C the mean of two instance percentiles in the lab.|||D ở hạng 990. A là trung vị, B là trung bình, C là trung bình hai p99 trong lab."
    },
    {
        "question": "A pool has ten busy slots and seven waiting borrowers. Which signal describes the line?|||Nhóm kết nối có mười chỗ bận và bảy người chờ. Tín hiệu nào mô tả hàng đợi?",
        "options": [
            "Traffic alone|||Chỉ lưu lượng",
            "Saturation|||Độ bão hoà",
            "Response size|||Kích thước phản hồi",
            "Version count|||Số phiên bản"
        ],
        "correctIndex": 1,
        "points": 1,
        "explanation": "B describes demand beyond available capacity. A measures arrivals. C and D describe different properties.|||B mô tả nhu cầu vượt chỗ sẵn có. A đo lượt đến. C và D đo thứ khác."
    },
    {
        "question": "A service allows one failure per thousand. There are 15 failures per thousand in the hour and none in the last five minutes. Both windows must reach 10×. What happens?|||Dịch vụ cho phép một lỗi mỗi nghìn lượt. Cả giờ có 15 lỗi mỗi nghìn, năm phút cuối không lỗi. Cả hai cửa sổ phải đạt 10 lần. Điều gì xảy ra?",
        "options": [
            "No page yet.|||Chưa gọi người.",
            "The rule pages twice, once for each time window.|||Luật gọi hai lần, mỗi cửa sổ một lần.",
            "Every owner gets a page.|||Mọi đội nhận tin.",
            "The history is erased.|||Lịch sử bị xoá."
        ],
        "correctIndex": 0,
        "points": 1,
        "explanation": "A follows because the short ratio is zero. B and C ignore the joint condition. D is unrelated to notification.|||A đúng vì tỉ lệ ngắn bằng không. B và C bỏ qua điều kiện cùng đạt. D không liên quan tới gửi tin."
    },
    {
        "question": "A database fault explains two dependent alerts. Mail delivery also fails independently. Which incidents should the router keep visible?|||Lỗi cơ sở dữ liệu giải thích hai cảnh báo phụ thuộc. Gửi thư cũng lỗi độc lập. Bộ định tuyến cần giữ sự cố nào?",
        "options": [
            "Keep only the database incident and suppress every other alert.|||Chỉ giữ sự cố cơ sở dữ liệu, ghìm hết cảnh báo còn lại.",
            "Only the mail page|||Chỉ tin gửi thư",
            "Both incidents|||Cả hai sự cố",
            "A silence for every service|||Tắt tiếng mọi dịch vụ"
        ],
        "correctIndex": 2,
        "points": 1,
        "explanation": "C preserves the independent problem. A and B lose a fault. D can hide both.|||C giữ sự cố độc lập. A và B làm mất một lỗi. D có thể che cả hai."
    },
    {
        "question": "A metric has 60 label combinations. A user ID label is added, and each of 2,000 users exercises all 60 combinations. How many distinct series can result?|||Một chỉ số có 60 tổ hợp nhãn. Thêm nhãn mã người dùng, mỗi người trong 2.000 người dùng hết cả 60 tổ hợp. Có thể sinh bao nhiêu chuỗi khác nhau?",
        "options": [
            "60",
            "2,000|||2.000",
            "120,000|||120.000",
            "2,060|||2.060"
        ],
        "correctIndex": 2,
        "points": 1,
        "explanation": "C multiplies the combinations by users. A and B omit a dimension. D adds the counts.|||C nhân tổ hợp với người dùng. A và B bỏ một chiều. D cộng hai số."
    },
    {
        "question": "A tail sampler retains all failed traces and 98 successful ones. It kept 100 traces from 1,000 requests. What was the original error rate?|||Bộ lấy mẫu cuối giữ mọi vết lỗi và 98 vết thành công. Tổng cộng giữ 100 vết từ 1.000 lượt. Tỉ lệ lỗi gốc là bao nhiêu?",
        "options": [
            "2.0%|||2,0%",
            "0.2%|||0,2%",
            "98%",
            "20.0%|||20,0%"
        ],
        "correctIndex": 1,
        "points": 1,
        "explanation": "B divides two by a thousand. A uses the selected sample. C and D do not follow from the original counts.|||B lấy hai chia một nghìn. A dùng mẫu đã chọn. C và D không khớp số gốc."
    },
    {
        "question": "A runbook exists but the on-call role cannot open it. What test would catch this?|||Có tệp hướng dẫn nhưng vai trực không mở được. Phép thử nào bắt lỗi?",
        "options": [
            "Count headings.|||Đếm tiêu đề.",
            "Check file size.|||Kiểm dung lượng.",
            "Ask the author to open it.|||Nhờ tác giả mở.",
            "Open as the intended recipient.|||Mở bằng quyền người nhận."
        ],
        "correctIndex": 3,
        "points": 1,
        "explanation": "D tests the actual identity. A and B measure the file. C can succeed with broader privileges.|||D thử đúng danh tính. A và B đo tệp. C có thể qua nhờ quyền rộng hơn."
    },
    {
        "question": "Eight out of twelve alerts reached the right team with a useful first action. What percentage met both criteria, rounded to one decimal place?|||Tám trên mười hai cảnh báo tới đúng đội với hành động đầu hữu ích. Bao nhiêu phần trăm đạt cả hai điều kiện, làm tròn tới một chữ số thập phân?",
        "options": [
            "66.7%|||66,7%",
            "100%",
            "8%",
            "12%"
        ],
        "correctIndex": 0,
        "points": 1,
        "explanation": "A uses all pages as the denominator. B ignores failures. C and D treat counts as percentages.|||A dùng mọi tin làm mẫu số. B bỏ lượt lỗi. C và D lấy số đếm làm phần trăm."
    }
],
  },
};
