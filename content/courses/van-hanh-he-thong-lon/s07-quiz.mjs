export default {
  title: "7.7 — Chapter 7 quiz|||7.7 — Kiểm tra Chương 7",
  slug: "vhl-7-7-quiz",
  type: "QUIZ", isFreePreview: true,
  description: "Tám tình huống về bản đồ dữ liệu, mã hoá, quyền truy cập, thời hạn và kiểm tra xoá.",
  content: `
<div class="ml-en">
<h2>A student asks for an explanation</h2>
<p class="lead">You have the booking record, a delivery log and a request to stop using an address for advertising. Decide what evidence you would keep.</p>
<p>Allow eighteen minutes for eight decisions. For a review, revisit lessons <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-7-1-ban-do-du-lieu">7.1</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-7-2-ma-hoa">7.2</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-7-3-bi-mat">7.3</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-7-4-quyen-toi-thieu">7.4</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-7-5-phap-ly">7.5</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-7-6-xoa-an-danh">7.6</a>.</p>
<p>For the legal questions, use the rules in Lesson 7.5 as of 31 December 2026. Review the original texts at vbpl.moj.gov.vn.</p>
</div>
<div class="ml-vi">
<h2>Sinh viên hỏi dữ liệu đã đi đâu</h2>
<p class="lead">Bạn có lượt đặt, nhật ký gửi thư và yêu cầu ngừng dùng địa chỉ để quảng cáo. Hãy chọn bằng chứng cần giữ.</p>
<p>Bạn có mười tám phút cho tám tình huống. Khi cần xem lại, mở các bài <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-7-1-ban-do-du-lieu">7.1</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-7-2-ma-hoa">7.2</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-7-3-bi-mat">7.3</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-7-4-quyen-toi-thieu">7.4</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-7-5-phap-ly">7.5</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-7-6-xoa-an-danh">7.6</a>.</p>
<p>Cập nhật ngày 31/12/2026. Đây là kiến thức nền cho người làm kỹ thuật, không thay cho tư vấn của luật sư. Tra văn bản gốc tại vbpl.moj.gov.vn.</p>
</div>
`,
  quiz: {
    timeLimitSeconds: 1080,
    questions: [
    {
        "question": "A log contains an address copied from a booking note. What should the map include?|||Nhật ký có địa chỉ chép từ ghi chú đặt phòng. Bản đồ cần ghi gì?",
        "options": [
            "Only the account table|||Chỉ bảng tài khoản",
            "The log, reader and retention period|||Nhật ký, người đọc và hạn lưu",
            "Only the form|||Chỉ biểu mẫu",
            "A count of servers|||Số máy"
        ],
        "correctIndex": 1,
        "points": 1,
        "explanation": "B identifies the extra copy and its owner. A and C omit the log. D says nothing about the data.|||B nhận diện bản sao và nơi quản lý. A và C bỏ nhật ký. D không cho biết dữ liệu đi đâu."
    },
    {
        "question": "A logical dump contains plaintext contact data although the disk is encrypted. Why?|||Tệp xuất logic có địa chỉ dạng rõ dù đĩa đã mã hoá. Vì sao?",
        "options": [
            "TLS failed.|||TLS hỏng.",
            "The disk key must have leaked.|||Chắc chắn lộ khoá đĩa.",
            "The database reads the mounted storage.|||Cơ sở dữ liệu đọc được đĩa đang gắn.",
            "The file must be corrupt.|||Tệp chắc chắn hỏng."
        ],
        "correctIndex": 2,
        "points": 1,
        "explanation": "C explains the readable export. A concerns transport. B and D assume failures without evidence.|||C giải thích bản xuất đọc được. A liên quan đường truyền. B và D giả định sự cố chưa có bằng chứng."
    },
    {
        "question": "A credential appears in a log. What should the operator do first?|||Thông tin đăng nhập xuất hiện trong nhật ký. Người trực nên làm gì trước?",
        "options": [
            "Revoke the exposed credential.|||Thu hồi thông tin đã lộ.",
            "Rename the log.|||Đổi tên nhật ký.",
            "Wait for the next release.|||Chờ lần phát hành sau.",
            "Print it in the ticket.|||In nó trong phiếu."
        ],
        "correctIndex": 0,
        "points": 1,
        "explanation": "A limits further use. B and C leave the credential usable. D creates another copy.|||A hạn chế việc dùng tiếp. B và C để thông tin còn dùng được. D tạo thêm bản sao."
    },
    {
        "question": "The application role can read all bookings. Which test checks the new row policy?|||Vai ứng dụng đọc được mọi lượt đặt. Phép thử nào kiểm chính sách dòng mới?",
        "options": [
            "Count machines.|||Đếm máy.",
            "Test only as owner.|||Chỉ thử bằng chủ bảng.",
            "Check disk encryption.|||Kiểm mã hoá đĩa.",
            "Read as two different users.|||Đọc bằng hai người dùng khác nhau."
        ],
        "correctIndex": 3,
        "points": 1,
        "explanation": "D exercises the scope. A and C test different controls. B can bypass the policy.|||D thử phạm vi quyền. A và C kiểm phần khác. B có thể bỏ qua chính sách."
    },
    {
        "question": "A deletion requires a processor. What are the response and normal completion limits under Decree 356 Article 5?|||Xoá qua bên xử lý. Theo Điều 5 Nghị định 356, hạn phản hồi và hạn thực hiện thông thường là gì?",
        "options": [
            "2 working days and 30 days|||2 ngày làm việc và 30 ngày",
            "2 days and 20 days|||2 ngày và 20 ngày",
            "10 and 15 days|||10 và 15 ngày",
            "30 and 50 days|||30 và 50 ngày"
        ],
        "correctIndex": 0,
        "points": 1,
        "explanation": "A gives the two separate limits. B uses direct deletion and loses the working-day distinction. C concerns other rights. D assumes an extension.|||A tách đúng hai hạn. B dùng hạn xoá trực tiếp và bỏ chữ làm việc. C thuộc nhóm quyền khác. D tự cộng gia hạn."
    },
    {
        "question": "A violation covered by Article 23(1) is discovered at 14:00 on Friday. What is the latest notification time for a controller?|||Bên kiểm soát phát hiện vi phạm thuộc khoản 1 Điều 23 lúc 14:00 thứ sáu. Muộn nhất báo lúc nào?",
        "options": [
            "Friday next week|||Thứ sáu tuần sau",
            "Tuesday at 14:00|||Thứ ba 14:00",
            "Monday at 14:00|||Thứ hai 14:00",
            "After the full report|||Sau báo cáo cuối"
        ],
        "correctIndex": 2,
        "points": 1,
        "explanation": "C adds 72 hours to discovery. A and B exceed the period. D uses the wrong trigger.|||C cộng 72 giờ từ lúc phát hiện. A và B quá hạn. D dùng sai mốc."
    },
    {
        "question": "A startup directly processes sensitive personal data. Can it rely on the small enterprise exception in Article 38?|||Doanh nghiệp khởi nghiệp trực tiếp xử lý dữ liệu cá nhân nhạy cảm. Có dùng được ngoại lệ Điều 38 không?",
        "options": [
            "Yes, for every duty.|||Có, cho mọi nghĩa vụ.",
            "No, this activity is excluded.|||Không, hoạt động này bị loại trừ.",
            "Only for breach reporting.|||Chỉ khi báo vi phạm.",
            "Yes, if the table is small.|||Có nếu bảng nhỏ."
        ],
        "correctIndex": 1,
        "points": 1,
        "explanation": "B follows from the exclusion. A and C exceed the scope. D confuses the nature of the data with volume.|||B đúng ngoại lệ. A và C mở rộng quá phạm vi. D nhầm loại dữ liệu với số lượng."
    },
    {
        "question": "A backup restores a deleted profile. What should happen before opening traffic?|||Bản sao lưu đem hồ sơ đã xoá trở lại. Làm gì trước khi mở cho khách?",
        "options": [
            "Resume all reminders.|||Gửi lại mọi thư nhắc.",
            "Delete the audit history.|||Xoá lịch sử kiểm toán.",
            "Assume the account is new.|||Coi là tài khoản mới.",
            "Reapply approved decisions and verify the result.|||Áp dụng lại quyết định đã duyệt rồi kiểm."
        ],
        "correctIndex": 3,
        "points": 1,
        "explanation": "D checks the restored state. A and C can reactivate the account. B destroys evidence.|||D kiểm trạng thái phục hồi. A và C có thể làm tài khoản hoạt động lại. B làm mất bằng chứng."
    }
],
  },
};
