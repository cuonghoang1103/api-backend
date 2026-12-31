export default {
  title: "10.5 — Chapter 10 quiz|||10.5 — Kiểm tra Chương 10",
  slug: "vhl-10-5-quiz",
  type: "QUIZ", isFreePreview: true,
  description: "Tám tình huống về thời hạn hỗ trợ, nâng PostgreSQL, kiểm hợp đồng và bảo trì chỉ đọc.",
  content: `
<div class="ml-en">
<h2>Can the service reopen?</h2>
<p class="lead">The maintenance window is approaching. Use the dated support snapshot and the rehearsal evidence to decide whether each step is ready.</p>
<p>Allow eighteen minutes for eight decisions. For a review, revisit lessons <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-10-1-vong-doi">10.1</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-10-2-nang-cap-pg">10.2</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-10-3-nang-cap-runtime">10.3</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-10-4-cua-so-bao-tri">10.4</a>.</p>
<p>Continue with <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-11-1-nguyen-tac">Lesson 11.1</a> to test resilience under controlled failures.</p>
</div>
<div class="ml-vi">
<h2>Có thể mở lại dịch vụ chưa?</h2>
<p class="lead">Giờ bảo trì sắp tới. Dùng bảng hỗ trợ có ngày tra và bằng chứng diễn tập để quyết định từng bước đã sẵn sàng chưa.</p>
<p>Bạn có mười tám phút cho tám tình huống. Khi cần xem lại, mở các bài <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-10-1-vong-doi">10.1</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-10-2-nang-cap-pg">10.2</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-10-3-nang-cap-runtime">10.3</a>, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-10-4-cua-so-bao-tri">10.4</a>.</p>
<p>Sang <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-11-1-nguyen-tac">Bài 11.1</a>, bạn sẽ thử sức chịu lỗi có kiểm soát.</p>
</div>
`,
  quiz: {
    timeLimitSeconds: 1080,
    questions: [
    {
        "question": "On 31 December 2026, which database branch in this list had already reached the end of support?|||Ngày 31/12/2026, nhánh cơ sở dữ liệu nào trong danh sách đã hết hỗ trợ?",
        "options": [
            "PostgreSQL 15",
            "PostgreSQL 14",
            "PostgreSQL 17",
            "PostgreSQL 18"
        ],
        "correctIndex": 1,
        "points": 1,
        "explanation": "B ended support on 12 November 2026. A, C and D have later dates in the snapshot.|||B hết hỗ trợ 12/11/2026. A, C và D có mốc muộn hơn trong bảng."
    },
    {
        "question": "A branch ends support in 120 days. Which planning group does the script choose?|||Một nhánh còn 120 ngày hỗ trợ. Mã xếp nhóm nào?",
        "options": [
            "90 days|||90 ngày",
            "365 days|||365 ngày",
            "Already expired|||Đã hết hạn",
            "180 days|||180 ngày"
        ],
        "correctIndex": 3,
        "points": 1,
        "explanation": "D is the first limit that includes 120. A is too short, B is a later group and C requires a negative count.|||D là mốc đầu chứa 120. A quá ngắn, B là nhóm sau, C cần số âm."
    },
    {
        "question": "The source has no data checksums. The empty target has them enabled. What fixes the failed upgrade check without changing the source?|||Cụm cũ không dùng tổng kiểm dữ liệu, cụm mới còn trống có dùng. Cách nào sửa lỗi kiểm nâng cấp mà không đổi cụm cũ?",
        "options": [
            "Reinitialise the empty target with matching settings.|||Dựng lại đích trống với thiết lập khớp.",
            "Start the source cluster with the new binaries to update its checksums.|||Khởi động cụm nguồn bằng chương trình mới để cập nhật tổng kiểm.",
            "Skip the check.|||Bỏ phép kiểm.",
            "Change the live data files.|||Sửa tệp dữ liệu đang dùng."
        ],
        "correctIndex": 0,
        "points": 1,
        "explanation": "A matches the lab. B uses incompatible binaries, C hides the fault and D touches the wrong data.|||A đúng bài thử. B dùng chương trình không tương thích, C che lỗi, D sửa sai nơi."
    },
    {
        "question": "The upgraded cluster has started in link mode. What is the safe recovery source?|||Cụm nâng đã bật ở chế độ liên kết. Nguồn phục hồi an toàn là gì?",
        "options": [
            "The shared old files|||Tệp cũ dùng chung",
            "The running new instance alone|||Chỉ máy mới đang chạy",
            "An independent tested backup|||Bản sao riêng đã thử",
            "The upgrade log alone|||Chỉ nhật ký nâng cấp"
        ],
        "correctIndex": 2,
        "points": 1,
        "explanation": "C provides separate data. A may have changed. B is the current system and D contains no independent data copy.|||C có dữ liệu riêng. A có thể đã đổi. B là hệ thống hiện tại, D không chứa bản dữ liệu độc lập."
    },
    {
        "question": "Logical replication has copied five bookings. Which check still matters before the first new insert?|||Nhân bản logic đã chép năm lượt đặt. Trước khi chèn mới cần kiểm gì?",
        "options": [
            "Only the number of sockets|||Chỉ số socket",
            "The sequence state|||Trạng thái sequence",
            "Only the server name|||Chỉ tên máy",
            "Only the CPU idle time|||Chỉ thời gian CPU rảnh"
        ],
        "correctIndex": 1,
        "points": 1,
        "explanation": "B avoids reusing an ID. A, C and D do not establish the next allocated value.|||B giúp tránh cấp lại mã. A, C và D không cho biết giá trị cấp tiếp."
    },
    {
        "question": "A native module loads in the builder but fails in the deployed image. What is the most informative comparison?|||Mô-đun native nạp được ở nơi dựng nhưng lỗi trong ảnh chạy. Nên so gì?",
        "options": [
            "The build date alone|||Chỉ ngày dựng",
            "The image name length|||Độ dài tên ảnh",
            "The number of tests|||Số phép kiểm",
            "Runtime libraries and architecture|||Thư viện chạy và kiến trúc"
        ],
        "correctIndex": 3,
        "points": 1,
        "explanation": "D tests binary compatibility. A, B and C cannot establish the required runtime interfaces.|||D kiểm tương thích nhị phân. A, B và C không xác định được giao diện cần lúc chạy."
    },
    {
        "question": "The read-only switch is on and a write admitted earlier is still active. What should you do before maintenance?|||Đã bật chỉ đọc mà lệnh ghi nhận trước vẫn chạy. Nên làm gì trước bảo trì?",
        "options": [
            "Wait for active writes and verify the count.|||Đợi xong rồi kiểm số bên ghi.",
            "Assume that the read-only switch cancelled all active writes.|||Coi như bật chỉ đọc đã huỷ mọi lệnh ghi đang chạy.",
            "Reopen new writes.|||Mở lại lệnh ghi mới.",
            "Delete its audit entry.|||Xoá nhật ký của lệnh."
        ],
        "correctIndex": 0,
        "points": 1,
        "explanation": "A verifies draining. B misunderstands admission, C adds work and D erases evidence.|||A kiểm việc đã rút cạn. B hiểu sai khâu nhận, C thêm việc, D xoá bằng chứng."
    },
    {
        "question": "A client receives 503 with Retry-After: 60. What does that header advise?|||Bên gọi nhận 503 kèm Retry-After: 60. Tiêu đề này khuyên bên gọi làm gì?",
        "options": [
            "The write has committed.|||Lệnh ghi đã xác nhận.",
            "The outage lasts exactly one minute.|||Sự cố kéo dài đúng một phút.",
            "Wait 60 seconds before retrying.|||Đợi 60 giây rồi thử lại.",
            "The service is permanently closed.|||Dịch vụ đã đóng vĩnh viễn."
        ],
        "correctIndex": 2,
        "points": 1,
        "explanation": "C describes the retry advice. A assumes a commit, B turns an estimate into a promise and D contradicts temporary unavailability.|||C đúng lời hẹn thử lại. A tự suy ra giao dịch, B biến ước tính thành lời hứa, D trái với tình trạng tạm thời."
    }
],
  },
};
