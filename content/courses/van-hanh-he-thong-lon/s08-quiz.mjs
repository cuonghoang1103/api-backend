export default {
  title: "8.5 — Chapter 8 quiz|||8.5 — Kiểm tra Chương 8",
  slug: "vhl-8-5-quiz",
  type: "QUIZ", isFreePreview: true,
  description: "Tám tình huống về bản vá, luật biên, quyền quản trị và khoanh vùng dữ liệu bị lộ.",
  content: `
<div class="ml-en">
<h2>A shift on the security team</h2>
<p class="lead">You have a patch notice, a new edge rule and an export that must be stopped. Use the evidence available at each step.</p>
<p>Allow eighteen minutes for eight decisions. For a review, revisit lessons <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-8-1-va-loi">8.1</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-8-2-waf-ddos">8.2</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-8-3-truy-cap">8.3</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-8-4-lo-du-lieu">8.4</a>.</p>
<p>Continue with <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-9-1-tin-hieu-vang">Lesson 9.1</a> to build a dashboard for the service.</p>
</div>
<div class="ml-vi">
<h2>Một ca trực bảo mật</h2>
<p class="lead">Bạn nhận thông báo vá lỗi, một luật biên mới và tin cần dừng việc xuất dữ liệu. Hãy dùng bằng chứng có ở từng thời điểm.</p>
<p>Bạn có mười tám phút cho tám tình huống. Khi cần xem lại, mở các bài <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-8-1-va-loi">8.1</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-8-2-waf-ddos">8.2</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-8-3-truy-cap">8.3</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-8-4-lo-du-lieu">8.4</a>.</p>
<p>Sang <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-9-1-tin-hieu-vang">Bài 9.1</a>, bạn sẽ dựng bảng theo dõi dịch vụ.</p>
</div>
`,
  quiz: {
    timeLimitSeconds: 1080,
    questions: [
    {
        "question": "The web image is patched. A worker still uses the old image. What is the next action?|||Ảnh web đã vá. Worker vẫn dùng ảnh cũ. Làm gì tiếp?",
        "options": [
            "Close the ticket.|||Đóng phiếu.",
            "Delete the inventory.|||Xoá danh mục.",
            "Check and replace the affected worker.|||Kiểm và thay worker còn lỗi.",
            "Wait for the next alert.|||Đợi cảnh báo sau."
        ],
        "correctIndex": 2,
        "points": 1,
        "explanation": "C addresses the running artifact. A and D leave it in use. B removes the evidence.|||C xử lý bản đang chạy. A và D để bản cũ hoạt động. B làm mất bằng chứng."
    },
    {
        "question": "What does a KEV entry contribute to prioritisation?|||Một mục KEV giúp gì khi xếp thứ tự vá?",
        "options": [
            "Evidence of exploitation|||Bằng chứng đã bị khai thác",
            "Proof of a successful local patch|||Bằng chứng đã vá tại chỗ",
            "A list of your users|||Danh sách người dùng",
            "A guarantee of downtime|||Bảo đảm có gián đoạn"
        ],
        "correctIndex": 0,
        "points": 1,
        "explanation": "A is the relevant signal. B needs deployment evidence. C and D cannot be inferred from the catalog.|||A là tín hiệu phù hợp. B cần bằng chứng triển khai. C và D không suy ra được từ danh mục."
    },
    {
        "question": "A rule rejects 12 valid requests out of 600 valid submissions. What is the observed false-positive rate?|||Luật chặn nhầm 12 trong 600 lượt hợp lệ. Tỉ lệ quan sát được là bao nhiêu?",
        "options": [
            "0.2%",
            "12%",
            "50%",
            "2%"
        ],
        "correctIndex": 3,
        "points": 1,
        "explanation": "D is 12 ÷ 600 × 100. A shifts the decimal. B uses the count as a percentage. C is unrelated to this sample.|||D bằng 12 ÷ 600 × 100. A sai dấu thập phân. B dùng số đếm làm phần trăm. C không khớp mẫu."
    },
    {
        "question": "The link to the origin is saturated. Which measure can protect that link?|||Đường truyền tới máy gốc đã đầy. Biện pháp nào bảo vệ được đường ấy?",
        "options": [
            "A database index|||Chỉ mục cơ sở dữ liệu",
            "Filtering upstream|||Lọc ở phía trước đoạn nghẽn",
            "A longer application timeout|||Tăng hạn chờ ứng dụng",
            "A smaller report template|||Thu nhỏ mẫu báo cáo"
        ],
        "correctIndex": 1,
        "points": 1,
        "explanation": "B acts before the constrained link. A, C and D act on the far side of the bottleneck.|||B tác động trước đoạn nghẽn. A, C và D đều ở phía sau."
    },
    {
        "question": "An SSH config file says password login is off. What checks the effective value?|||Tệp SSH ghi đã tắt đăng nhập mật khẩu. Kiểm giá trị có hiệu lực bằng gì?",
        "options": [
            "The effective settings from sshd -T|||Thiết lập hiệu lực từ sshd -T",
            "The file name|||Tên tệp",
            "A public key comment|||Ghi chú khoá công khai",
            "The number of operators|||Số người trực"
        ],
        "correctIndex": 0,
        "points": 1,
        "explanation": "A reads the effective configuration. B and C describe files or keys. D counts people.|||A đọc cấu hình có hiệu lực. B và C mô tả tệp hoặc khoá. D đếm người."
    },
    {
        "question": "A former operator's account is disabled but a session remains open. What is missing?|||Đã vô hiệu tài khoản người cũ nhưng phiên vẫn mở. Còn thiếu gì?",
        "options": [
            "A new dashboard|||Bảng điều khiển mới",
            "A larger log|||Nhật ký lớn hơn",
            "Session revocation and verification|||Thu hồi phiên và kiểm lại",
            "A different hostname|||Tên máy khác"
        ],
        "correctIndex": 2,
        "points": 1,
        "explanation": "C addresses the remaining path. A, B and D do not end the active session.|||C xử lý đường còn mở. A, B và D không kết thúc phiên."
    },
    {
        "question": "A faulty export will run in five minutes. Which action comes first?|||Tệp xuất gửi sai nơi sẽ chạy sau năm phút. Làm gì trước?",
        "options": [
            "Erase all logs.|||Xoá toàn bộ nhật ký.",
            "Wait for the final count.|||Đợi đếm xong.",
            "Restart unrelated services.|||Khởi động lại dịch vụ khác.",
            "Pause the affected delivery and verify.|||Dừng đường gửi liên quan rồi kiểm."
        ],
        "correctIndex": 3,
        "points": 1,
        "explanation": "D limits further exposure. A destroys evidence. B delays containment. C can interrupt unrelated work.|||D hạn chế gửi thêm. A phá bằng chứng. B trì hoãn chặn. C có thể làm gián đoạn việc khác."
    },
    {
        "question": "The export log shows four successful sends to references 1, 1, 2 and 3. What can you report?|||Nhật ký có bốn lượt gửi thành công cho mã 1, 1, 2 và 3. Có thể báo gì?",
        "options": [
            "Four people opened the file.|||Bốn người đã mở tệp.",
            "Four sends for three distinct subjects.|||Bốn lượt gửi liên quan ba chủ thể.",
            "Three people read the file.|||Ba người đã đọc tệp.",
            "One person was involved.|||Có một người liên quan."
        ],
        "correctIndex": 1,
        "points": 1,
        "explanation": "B counts events and distinct references. A and C assume readership. D ignores two references.|||B đếm lượt và mã riêng. A và C tự suy ra người đọc. D bỏ hai mã."
    }
],
  },
};
