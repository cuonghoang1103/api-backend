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
            "Only the account table and its authorised readers|||Chỉ bảng tài khoản và người được phép đọc bảng ấy",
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
            "A clear address in the export proves the disk key was leaked.|||Địa chỉ dạng rõ trong bản xuất chứng minh khoá đĩa đã bị lộ.",
            "The database can read the mounted disk.|||Máy chủ đọc được ổ đã gắn.",
            "The file must be corrupt.|||Tệp chắc chắn hỏng."
        ],
        "correctIndex": 2,
        "points": 1,
        "explanation": "Disk encryption protects stored bytes. The database can read the mounted disk and export values in plain text. A concerns transport, B assumes a key leak and D assumes corruption.|||Mã hoá ổ bảo vệ dữ liệu lưu trên ổ. Cơ sở dữ liệu đọc được ổ đã gắn và có thể xuất giá trị dạng rõ. A nói về đường truyền. B tự suy ra lộ khoá, D tự suy ra tệp hỏng."
    },
    {
        "question": "A credential appears in a log. Which action immediately limits further use of that credential?|||Thông tin đăng nhập xuất hiện trong nhật ký. Thao tác nào chặn ngay việc tiếp tục dùng thông tin ấy?",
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
        "question": "An application role can read all bookings. A new row policy should restrict each student to their own bookings. Which test exercises that rule?|||Vai ứng dụng đọc được mọi lượt đặt. Chính sách mới chỉ cho sinh viên xem lượt đặt của mình. Phép thử nào kiểm đúng quy tắc ấy?",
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
        "question": "A valid deletion request must go through a processor. Under Article 5 of Decree 356, what are the response and completion deadlines without an extension?|||Yêu cầu xoá hợp lệ phải qua bên xử lý. Theo Điều 5 Nghị định 356, hạn phản hồi và hạn thực hiện khi chưa gia hạn là bao lâu?",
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
        "question": "A startup processes sensitive personal data. Can it use the Article 38 exemptions for small businesses and startups?|||Doanh nghiệp khởi nghiệp xử lý dữ liệu cá nhân nhạy cảm. Có được hưởng miễn trừ dành cho doanh nghiệp nhỏ và khởi nghiệp theo Điều 38 không?",
        "options": [
            "Yes, for every duty.|||Có, cho mọi nghĩa vụ.",
            "No, sensitive data is excluded.|||Không, dữ liệu nhạy cảm bị loại trừ.",
            "Only for breach reporting.|||Chỉ khi báo vi phạm.",
            "Yes, if the number of data subjects is below the threshold.|||Có nếu số chủ thể dữ liệu còn dưới ngưỡng quy định."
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
            "Treat the restored account as a new registration and wait for another deletion request.|||Coi tài khoản phục hồi là đăng ký mới rồi đợi người dùng gửi yêu cầu xoá lần nữa.",
            "Reapply approved deletions and verify.|||Xoá lại theo quyết định đã duyệt rồi kiểm."
        ],
        "correctIndex": 3,
        "points": 1,
        "explanation": "D checks the restored state. A and C can reactivate the account. B destroys evidence.|||D kiểm trạng thái phục hồi. A và C có thể làm tài khoản hoạt động lại. B làm mất bằng chứng."
    }
],
  },
};
