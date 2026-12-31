/**
 * 16.8 — Kiểm tra Chương 16 (soạn 24/11/2026, agent lgz). 10 câu; đáp số dựa trên output thật OUT['s16/*'].
 * Phân bố đáp án: A ×2 (3, 8) · B ×3 (1, 5, 9) · C ×3 (2, 6, 10) · D ×2 (4, 7).
 */
export default {
  title: '16.8 — Chapter 16 quiz|||16.8 — Kiểm tra Chương 16',
  slug: 'log-16-8-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: 'Mười câu: Ubuntu giữ auth.log bao lâu, Loki mặc định giữ mãi, tiền nạp so với tiền lưu trên CloudWatch, lấy mẫu đúng cách, bảy bản sao bí mật của pino-http, record Java in mật khẩu, việc đầu tiên khi token lọt vào log, chattr +a và root, chuỗi băm cần mốc bên ngoài, Object Lock COMPLIANCE.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 16 · Quiz</span>
<h2>Running logs well</h2>
<p class="lead">Ten questions built on the real output of this chapter. For each one, ask: is this about how long, how much, what must never be there, or who can change it?</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can say how long a default Ubuntu keeps <code>auth.log</code>, and what Loki keeps by default.</li>
<li>I can estimate GB/day from rps, lines per request and bytes per line.</li>
<li>I know the six ways secrets get into logs and the fix for each.</li>
<li>I know what to do first when a secret is found in a log.</li>
<li>I can explain what chattr +a, a hash chain and Object Lock each protect against — and what not.</li>
<li>I can list the ten sections of a logging policy.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 16 · Kiểm tra</span>
<h2>Vận hành log cho đúng</h2>
<p class="lead">Mười câu dựa trên output thật của chương. Với mỗi câu, tự hỏi: nó nói về giữ bao lâu, tốn bao nhiêu, cái gì không được có, hay ai sửa được?</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi nói được Ubuntu mặc định giữ <code>auth.log</code> bao lâu, và Loki mặc định giữ gì.</li>
<li>Tôi ước lượng được GB/ngày từ rps, số dòng mỗi request và byte mỗi dòng.</li>
<li>Tôi biết sáu đường bí mật lọt vào log và cách chặn từng đường.</li>
<li>Tôi biết việc đầu tiên phải làm khi thấy bí mật trong log.</li>
<li>Tôi giải thích được chattr +a, chuỗi băm và Object Lock mỗi thứ chống được gì — và không chống được gì.</li>
<li>Tôi kể được mười mục của một chính sách log.</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 900,
    questions: [
      {
        question: 'A lab server rotates auth.log weekly and retains four archives. With regular rotation and no backup, what remains from six weeks ago?|||Server lab xoay auth.log hàng tuần và giữ bốn bản cũ. Nếu xoay đều và không sao lưu thì còn gì từ sáu tuần trước?',
        options: [
          'All entries survive because rotation only compresses|||Mọi mục còn vì xoay log chỉ nén file',
          'The six-week-old entries have rotated out|||Mục sáu tuần trước đã bị loại khi xoay log',
          'Only failed login entries survive rotation|||Chỉ mục đăng nhập lỗi còn sau khi xoay',
          'The journal determines which files logrotate keeps|||Journal quyết định file nào logrotate giữ',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: Lesson 16.1 printed the real defaults: weekly + rotate 4 ≈ four weeks, then deleted. Security logs need ≥ 12 months, off the machine (Decree 333/2026, PCI DSS 10.5.1).|||VI: Bài 16.1 in cấu hình mặc định thật: weekly + rotate 4 ≈ bốn tuần rồi xoá. Log bảo mật cần ≥ 12 tháng và nằm ngoài máy (Nghị định 333/2026, PCI DSS 10.5.1).',
      },
      {
        question: 'You run Loki with its sample configuration. `-print-config-stderr` shows `retention_enabled: false` and `retention_period: 0s`. What does that mean?|||Bạn chạy Loki với cấu hình mẫu. `-print-config-stderr` cho thấy `retention_enabled: false` và `retention_period: 0s`. Nghĩa là gì?',
        options: [
          'All logs are deleted immediately after ingestion|||Mọi log bị xoá ngay sau khi nhận',
          'All logs move directly to cold storage|||Mọi log chuyển thẳng sang kho lưu trữ lạnh',
          'Automatic retention deletion is disabled|||Tự xoá theo thời hạn lưu đang tắt',
          'Loki inherits the local journal’s retention period|||Loki dùng hạn lưu của journal cục bộ',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: 0s means "no limit". Real output from Loki 3.7.10 in lesson 16.1.|||VI: 0s nghĩa là "không giới hạn". Output thật của Loki 3.7.10 ở bài 16.1.',
      },
      {
        question: 'A lab bills $0.70 per GB ingested and $0.03 per GB-month stored. It ingests 79 GB and retains 12 GB for a month. What dominates and how can you cut it?|||Lab tính 0,70 USD mỗi GB nhận và 0,03 USD mỗi GB lưu một tháng. Hệ thống nhận 79 GB, lưu 12 GB trong tháng. Khoản nào lớn nhất và giảm thế nào?',
        options: [
          'Ingestion, so reduce unnecessary lines at the source|||Phí nhận log, nên giảm dòng thừa tại nguồn',
          'Storage, so shorten retention from 30 to 7 days|||Phí lưu log, nên giảm hạn lưu từ 30 xuống 7 ngày',
          'Both equally, so compress only after storage|||Hai khoản bằng nhau, nên chỉ nén sau khi lưu',
          'Neither, because all 79 GB fit the free allowance|||Không khoản nào vì cả 79 GB nằm trong mức miễn phí',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: Lesson 16.2, real Price List API: 79 × 0.70 ≈ 56 USD ingestion vs well under 1 USD storage. Ingestion is charged on what goes in.|||VI: Bài 16.2, Price List API thật: 79 × 0,70 ≈ 56 USD tiền nạp so với chưa tới 1 USD tiền lưu. Tiền nạp tính trên lượng chảy vào.',
      },
      {
        question: 'How do you reduce paid log volume while preserving errors and estimating successful traffic?|||Làm sao giảm lượng log tính phí mà vẫn giữ lỗi và ước lượng lưu lượng thành công?',
        options: [
          'Sample ten percent of all requests including failures|||Lấy mẫu 10% mọi request kể cả lỗi',
          'Keep only failures and drop all successful requests|||Chỉ giữ lỗi và bỏ mọi request thành công',
          'Sample by IP and keep all requests from selected users|||Lấy mẫu theo IP rồi giữ mọi request từ người được chọn',
          'Keep all failures and sample ordinary successes|||Giữ mọi lỗi và lấy mẫu lượt thành công thông thường',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: Lesson 16.2: 1012 → 59 lines, all 12 errors kept, 47 of 400 successes (~10 %). Counting sampled lines needs ×10.|||VI: Bài 16.2: 1012 → 59 dòng, giữ đủ 12 lỗi, 47 trên 400 request thành công (~10 %). Đếm dòng đã lấy mẫu phải nhân 10.',
      },
      {
        question: 'In the pino-http lab, three sensitive values occur in request metadata and one in the body. Why are there seven occurrences across two lines?|||Trong lab pino-http, ba giá trị nhạy cảm nằm trong metadata request và một trong body. Vì sao hai dòng có bảy lần xuất hiện?',
        options: [
          'Both lines include an identical copy of the full body|||Cả hai dòng chứa bản sao giống nhau của cả body',
          'Both lines include metadata and one includes the body|||Cả hai dòng có metadata, một dòng có body',
          'The client sent two independent login requests|||Client gửi hai request đăng nhập độc lập',
          'The search counted the same line twice|||Lệnh tìm kiếm đếm cùng một dòng hai lần',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: The custom line and automatic completion line both include the request. Three metadata values occur twice each, and the body contributes one more.|||VI: Dòng tuỳ chỉnh và dòng báo hoàn tất tự động đều chứa request. Ba giá trị metadata xuất hiện hai lần mỗi giá trị, còn body đóng góp thêm một lần.',
      },
      {
        question: 'A Java record contains a password. What happens if you log the record with a {} placeholder, and how should you avoid exposure?|||Java record chứa mật khẩu. Khi ghi log record với placeholder {} thì sao và làm sao tránh lộ?',
        options: [
          'The generated toString prints only the class name|||toString tự sinh chỉ in tên lớp',
          'SLF4J automatically masks fields named password|||SLF4J tự che trường có tên password',
          'toString includes the password, so log safe fields only|||toString chứa mật khẩu nên chỉ log trường an toàn',
          'Java rejects records as arguments to logging calls|||Java từ chối record làm đối số khi ghi log',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: The default record representation includes every component. Log only fields needed for diagnosis and keep secrets out of the logger.|||VI: Biểu diễn mặc định của record chứa mọi thành phần. Chỉ ghi các trường cần để chẩn đoán và tránh đưa bí mật vào logger.',
      },
      {
        question: 'A monitoring tool finds an active API key in a shared log. What first prevents further use of the leaked key?|||Công cụ giám sát tìm thấy API key còn hiệu lực trong log dùng chung. Làm gì trước để ngăn dùng tiếp khoá đã lộ?',
        options: [
          'Delete the local log file before changing anything|||Xoá file log cục bộ trước khi đổi bất cứ thứ gì',
          'Mask the matching line in the current log|||Che dòng khớp trong log hiện tại',
          'Open a ticket for the next maintenance window|||Mở ticket cho đợt bảo trì tiếp theo',
          'Revoke the exposed key and issue a replacement|||Thu hồi khoá bị lộ và cấp khoá thay thế',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: Deleting a log does not un-leak a secret: it may already be in the central store, backups or someone\'s laptop. Lesson 16.3 and Lab 16 task 4.|||VI: Xoá log không làm bí mật "hết lộ": nó có thể đã nằm ở kho trung tâm, bản sao lưu hay laptop của ai đó. Bài 16.3 và việc 4 của Lab 16.',
      },
      {
        question: 'What did the lesson’s filesystem test show after chattr +a on a log file?|||Phép thử hệ thống file trong bài cho thấy gì sau chattr +a trên file log?',
        options: [
          'Appending works but renaming and truncation fail|||Ghi thêm được nhưng đổi tên và truncate lỗi',
          'Every write fails until the attribute is removed|||Mọi lượt ghi lỗi đến khi bỏ thuộc tính',
          'Appending and renaming work but deletion fails|||Ghi thêm và đổi tên được nhưng xoá bị lỗi',
          'Only root can overwrite the file in place|||Chỉ root có thể ghi đè trực tiếp file',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: Append-only stops accidents and non-root attackers; against root, the log must already be elsewhere (shipped, immutable).|||VI: Chỉ-ghi-thêm chặn tai nạn và kẻ tấn công không có root; muốn chống root, log phải đã nằm ở nơi khác (đã gửi đi, bất biến).',
      },
      {
        question: 'How can you detect a rewritten log if its internal consistency checks all pass?|||Làm sao phát hiện log bị viết lại nếu mọi kiểm tra nhất quán nội bộ đều qua?',
        options: [
          'Compare the file size with its current timestamps|||So dung lượng file với timestamp hiện tại',
          'Compare the chain with a previously saved external anchor|||So chuỗi với mốc bên ngoài đã lưu từ trước',
          'Recalculate the chain using only the current file|||Tính lại chuỗi chỉ từ file hiện tại',
          'Run the same local check twice and compare results|||Chạy cùng phép kiểm cục bộ hai lần rồi so kết quả',
        ],
        correctIndex: 1, points: 1,
        explanation: 'An independently stored record of the earlier state provides a reference for comparison.|||Bản ghi độc lập về trạng thái trước đó là mốc để đối chiếu.',
      },
      {
        question: 'A MinIO version has 30 days of COMPLIANCE retention. The shipper has only s3:PutObject. Which statement holds during retention?|||Một phiên bản MinIO có hạn lưu COMPLIANCE 30 ngày. Dịch vụ gửi log chỉ có s3:PutObject. Điều gì đúng trong thời gian lưu?',
        options: [
          'The administrator can remove any version immediately|||Quản trị viên có thể xoá ngay mọi phiên bản',
          'The shipper can read back every uploaded object|||Dịch vụ gửi log có thể đọc lại mọi object đã tải lên',
          'The protected version cannot be deleted before day 30|||Phiên bản được bảo vệ không thể xoá trước ngày 30',
          'The shipper can shorten the retention period after upload|||Dịch vụ gửi log có thể rút ngắn hạn lưu sau khi tải lên',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: Real output in 16.4: "Insufficient permissions" for the shipper on cat/rm; "is WORM protected and cannot be overwritten" for the admin. GOVERNANCE can be bypassed by a privileged user; COMPLIANCE cannot.|||VI: Output thật ở 16.4: bộ gửi bị "Insufficient permissions" khi cat/rm; quản trị viên bị "is WORM protected and cannot be overwritten". GOVERNANCE người có quyền đặc biệt vượt được; COMPLIANCE thì không.',
      },
    ],
  },
};
