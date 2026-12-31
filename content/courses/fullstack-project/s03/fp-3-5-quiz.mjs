/**
 * 3.5 — Kiểm tra Chương 3 (soạn 24/11/2026, agent fsp). BÀI THÊM (không có trong khung), slug mới fp-3-5-quiz.
 * 10 câu; đáp án dựa trên output chạy thật của bài 3.1–3.4 (argon2 0.45.2, Zod 4.6.7, jose 6.2.18, express-rate-limit 8.7.5).
 * Phân bố đáp án: A2 B3 C3 D2.
 */
export default {
  title: '3.5 — Chapter 3 quiz|||3.5 — Kiểm tra Chương 3',
  slug: 'fp-3-5-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: '10 câu tình huống: SHA-256 vs argon2id, tham số argon2 khi nhiều người đăng ký cùng lúc, mật khẩu tiếng Việt NFC/NFD, thứ tự trim trong Zod, NIST 15 ký tự, mã băm giả khi đăng nhập, thu hồi cả họ refresh token, hai tab refresh cùng lúc, router.use(requireAuth) và 404, access token sau đăng xuất.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Check</span>
<h2>Check what stuck</h2>
<p class="lead">Ten situations taken from what actually happened while building ChiaSe's authentication. Read every explanation, including for the questions you got right.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can explain why a password hash must be slow, and what the salt in my hash string is for.</li>
<li>I can draw the two-token design and say which one the server stores.</li>
<li>I can predict what happens when an old refresh token is sent again.</li>
<li>I can give one example each of 401 and 403 in ChiaSe.</li>
<li>My Checkpoint 3 passes 23/23 on a clean clone.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 3 · Kiểm tra</span>
<h2>Xem thử đọng lại được gì</h2>
<p class="lead">Mười tình huống lấy từ chính những gì đã xảy ra khi dựng phần xác thực của ChiaSe. Đọc mọi phần giải thích, kể cả câu bạn làm đúng.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi giải thích được vì sao băm mật khẩu phải chậm, và muối trong chuỗi băm của tôi dùng để làm gì.</li>
<li>Tôi vẽ được thiết kế hai token và nói được server lưu cái nào.</li>
<li>Tôi đoán trước được chuyện gì xảy ra khi một refresh token cũ được gửi lại.</li>
<li>Tôi nêu được mỗi loại một ví dụ 401 và 403 trong ChiaSe.</li>
<li>Checkpoint 3 của tôi đạt 23/23 trên bản clone sạch.</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 900,
    questions: [
      {
        question: 'A teammate says: "SHA-256 is a secure hash, so storing sha256(password + salt) is fine." What did our measurement show?|||Một bạn cùng nhóm nói: "SHA-256 là hàm băm an toàn, lưu sha256(mật khẩu + muối) là được." Phép đo của ta cho thấy gì?',
        options: [
          'SHA-256 took about 40 ms per guess like argon2id|||SHA-256 mất khoảng 40 ms mỗi lần thử như argon2id',
          'SHA-256 was faster per guess than argon2id|||SHA-256 thử nhanh hơn argon2id',
          'Adding salt made SHA-256 as slow as argon2id|||Thêm salt làm SHA-256 chậm như argon2id',
          'Both hashes slowed down equally with a random salt|||Cả hai hàm băm chậm đi như nhau với salt ngẫu nhiên',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: "Secure" for SHA-256 means collision-resistant and one-way — and fast. Speed is the attacker\'s friend: a salt stops precomputed tables, not guessing. Password hashes must be slow and memory-hard.|||VI: "An toàn" với SHA-256 nghĩa là khó đụng độ và một chiều — và nhanh. Tốc độ là bạn của kẻ tấn công: muối chặn bảng tính sẵn, không chặn việc đoán. Băm mật khẩu phải chậm và tốn bộ nhớ.',
      },
      {
        question: 'You use argon2\'s library defaults (m=64 MiB, t=3, p=4). Twenty people register at the same second. What did we measure?|||Bạn dùng mặc định của thư viện argon2 (m=64 MiB, t=3, p=4). Hai mươi người đăng ký cùng một giây. Ta đo được gì?',
        options: [
          'All 20 finished in about 187 ms thanks to async I/O|||Cả 20 lượt xong trong khoảng 187 ms nhờ I/O bất đồng bộ',
          'The process ran out of memory before any hash completed|||Tiến trình hết RAM trước khi xong lượt băm nào',
          'Four hashes ran at a time and the last took about 1.65 s|||Bốn lượt băm chạy đồng thời, lượt cuối mất khoảng 1,65 giây',
          'One hash ran at a time and the others waited in sequence|||Mỗi lần chạy một lượt băm, các lượt còn lại chờ tuần tự',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: Asynchronous does not mean free: argon2 runs on the 4-thread pool, so requests queue and memory scales with threads × m. In a 2 GB container that matters. We chose OWASP\'s minimum (19 MiB, t=2, p=1): 20th user under 300 ms.|||VI: Bất đồng bộ không có nghĩa là miễn phí: argon2 chạy trên threadpool 4 luồng, nên request xếp hàng và bộ nhớ tăng theo số luồng × m. Trong container 2 GB thì điều đó quan trọng. Ta chọn mức tối thiểu OWASP (19 MiB, t=2, p=1): người thứ 20 dưới 300 ms.',
      },
      {
        question: 'In the lesson’s test, the same visible password failed verification across devices. What differed in the input bytes?|||Trong phép thử của bài, mật khẩu nhìn giống nhau nhưng xác minh thất bại khi đổi thiết bị. Byte đầu vào khác nhau vì sao?',
        options: [
          'The keyboards produced different Unicode forms|||Hai bàn phím tạo dạng Unicode khác nhau',
          'The hash library rejects Vietnamese characters|||Thư viện băm từ chối ký tự tiếng Việt',
          'The stored salt changes on a different device|||Salt đã lưu thay đổi khi đổi thiết bị',
          'The login form rejects spaces in passwords|||Form đăng nhập từ chối dấu cách trong mật khẩu',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: We measured it: NFC 16 code units / 23 bytes, NFD 22 / 28 bytes, verify false; normalising to NFC fixed it. NIST 800-63B-4 recommends NFC. That is why bamMatKhau and khopMatKhau both call normalize("NFC").|||VI: Ta đã đo: NFC 16 đơn vị / 23 byte, NFD 22 / 28 byte, verify ra false; chuẩn hoá NFC là khớp. NIST 800-63B-4 khuyên dùng NFC. Vì vậy cả bamMatKhau lẫn khopMatKhau đều gọi normalize("NFC").',
      },
      {
        question: 'Which Zod 4 schema accepts "  An@Mail.COM " and outputs "an@mail.com"?|||Schema Zod 4 nào nhận "  An@Mail.COM " và cho ra "an@mail.com"?',
        options: [
          'z.string().pipe(z.email()).transform(s => s.trim())',
          'z.email().transform(s => s.trim().toLowerCase())',
          'z.string().toLowerCase().pipe(z.email()).transform(s => s.trim())',
          'z.string().trim().toLowerCase().pipe(z.email())',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: In our run, z.email().trim().toLowerCase() rejected the value: the email check ran before the trim. Clean first, then pipe into the email check.|||VI: Lần chạy của ta cho thấy z.email().trim().toLowerCase() từ chối giá trị này: phép kiểm email chạy trước khi cắt. Làm sạch trước, rồi mới pipe vào phép kiểm email.',
      },
      {
        question: 'Under NIST SP 800-63B-4, which password policy is right for ChiaSe, where the password is the only factor?|||Theo NIST SP 800-63B-4, chính sách mật khẩu nào đúng cho ChiaSe, nơi mật khẩu là yếu tố duy nhất?',
        options: [
          'Minimum 8, require uppercase, digit and symbol, rotate every 90 days|||Tối thiểu 8, bắt buộc chữ hoa, chữ số và ký hiệu, đổi mật khẩu mỗi 90 ngày',
          'Minimum 15, allow 64+, no character mix or periodic resets|||Tối thiểu 15, cho phép 64+, không ép trộn ký tự hay đổi định kỳ',
          'Minimum 15, cap at 16, require symbols but skip periodic changes|||Tối thiểu 15, tối đa 16, cần ký hiệu nhưng không đổi định kỳ',
          'Minimum 12, allow 64, restrict input to ASCII and rotate annually|||Tối thiểu 12, cho phép 64, giới hạn ASCII và đổi hằng năm',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: NIST requires 15 for single-factor passwords (8 only when part of MFA), should permit ≥ 64, should accept Unicode (each code point counts as one), and forbids composition rules and arbitrary periodic changes. "Abc@1234" passes the old rules and is in every cracking list.|||VI: NIST đòi 15 với mật khẩu là yếu tố duy nhất (8 chỉ khi nằm trong MFA), nên cho phép ≥ 64, nên nhận Unicode (mỗi code point tính một ký tự), và cấm luật thành phần lẫn bắt đổi định kỳ vô cớ. "Abc@1234" qua luật cũ và nằm trong mọi danh sách bẻ khoá.',
      },
      {
        question: 'Login returns the same 401 message for "unknown email" and "wrong password", but returns immediately when the email is unknown. What did we measure?|||Đăng nhập trả cùng một câu 401 cho "email không có" và "sai mật khẩu", nhưng trả ngay khi email không tồn tại. Ta đo được gì?',
        options: [
          'Both cases took about 40 ms because the message was identical|||Hai trường hợp mất khoảng 40 ms vì thông báo giống nhau',
          'The timings differed by about 0.1 ms on average|||Thời gian lệch trung bình khoảng 0,1 ms',
          'Unknown email took 4.8 ms versus 39.8 ms for a known one|||Email lạ mất 4,8 ms, email đã đăng ký mất 39,8 ms',
          'Unknown email took longer because of a full table scan|||Email lạ lâu hơn vì phải quét toàn bảng',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: Same words, different timing. Running argon2 against MA_BAM_GIA when the user is missing makes both paths pay the hash. Register does the same by hashing before INSERT (≈ 8 ms gap remained there — written down honestly).|||VI: Cùng câu chữ, khác thời gian. Chạy argon2 với MA_BAM_GIA khi không có user làm cả hai nhánh cùng trả giá phép băm. Đăng ký làm tương tự bằng cách băm trước khi INSERT (ở đó còn lệch ≈ 8 ms — đã ghi trung thực).',
      },
      {
        question: 'A copied refresh cookie is replayed after two rotations. What happens in ChiaSe?|||Cookie refresh bị sao chép rồi dùng lại sau hai lần xoay token. ChiaSe xử lý thế nào?',
        options: [
          'The server returns 401 and revokes the token family|||Server trả 401 và thu hồi cả nhóm token',
          'The server issues an access token until the cookie expires|||Server cấp access token đến khi cookie hết hạn',
          'The server returns 401 but keeps the newest token valid|||Server trả 401 nhưng token mới nhất vẫn hợp lệ',
          'The server treats the old token as a fresh login|||Server coi token cũ như lần đăng nhập mới',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: A used token reappearing signals a possible copy. The server cannot tell which holder is legitimate, so it revokes the family. The replay and the newest cookie both got 401.|||VI: Token đã dùng xuất hiện lại là dấu hiệu có bản sao. Server không biết ai là chủ hợp lệ nên thu hồi cả nhóm token. Cả lượt dùng lại lẫn cookie mới nhất đều nhận 401.',
      },
      {
        question: 'Users report "I get logged out randomly, maybe once a day". Both tabs of ChiaSe are usually open. What did dua2.mjs show?|||Người dùng báo "thỉnh thoảng bị đăng xuất, chắc ngày một lần". Họ thường mở ChiaSe ở hai tab. dua2.mjs cho thấy gì?',
        options: [
          'Both tabs failed in all 20 races|||Cả hai tab đều lỗi trong 20 lần đua',
          'The browser cleared the cookie in half the runs|||Trình duyệt xoá cookie trong một nửa số lần chạy',
          'Both tabs kept valid refresh tokens in 19 runs|||Cả hai tab giữ token refresh hợp lệ trong 19 lần chạy',
          'One of 20 races triggered family revocation|||Một trong 20 lần đua làm cả nhóm token bị thu hồi',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: A rare, timing-dependent false alarm. The conditional updateMany prevents two winners, but reuse detection cannot tell a racing tab from a thief. Chapter 6 makes the frontend send one refresh at a time (shared promise).|||VI: Một báo động giả hiếm gặp, phụ thuộc thời điểm. updateMany có điều kiện chặn được hai bên cùng thắng, nhưng phát hiện dùng lại không phân biệt được tab đang đua với kẻ trộm. Chương 6 cho frontend gửi mỗi lúc một lần refresh (promise dùng chung).',
      },
      {
        question: 'You protect routes with apiRouter.use(requireAuth) placed after the public routes. Checkpoint 2 then fails one line. Which?|||Bạn bảo vệ route bằng apiRouter.use(requireAuth) đặt sau các route công khai. Checkpoint 2 liền trượt một dòng. Dòng nào?',
        options: [
          'The public health route returns 401 instead of 200|||Route health công khai trả 401 thay vì 200',
          'Unknown routes return 401 instead of 404|||Route lạ trả 401 thay vì 404',
          'X-Powered-By reappears|||X-Powered-By xuất hiện lại',
          'Prisma reports schema drift on startup|||Prisma báo schema lệch khi khởi động',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: router.use runs for every path reaching it, existing or not, so unknown URLs never reach notFound. /health is declared before it, so it still works. We kept the 404 contract by guarding each route and added a test that calls every protected route anonymously.|||VI: router.use chạy cho mọi đường dẫn đi tới nó, có tồn tại hay không, nên URL lạ không bao giờ tới notFound. /health khai báo trước nó nên vẫn chạy. Ta giữ hợp đồng 404 bằng cách gắn bảo vệ từng route, và thêm phép thử gọi mọi route bảo vệ khi ẩn danh.',
      },
      {
        question: 'After logout returns 204, what does GET /api/me return with a still-valid access token in ChiaSe?|||Sau khi logout trả 204, GET /api/me trả gì với access token còn hạn trong ChiaSe?',
        options: [
          '401 because logout revokes all tokens|||401 vì logout thu hồi mọi token',
          '403 because the session is closed|||403 vì phiên đã đóng',
          '200 while the access token is valid|||200 khi access token còn hạn',
          '429 because logout counts toward the limit|||429 vì logout tính vào giới hạn',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: Measured: 200 after logout. Logout revokes the refresh family and clears the cookie; the stateless access token lives until exp. ChiaSe accepts this window and documents it; shorter TTL, a tokenVersion check or a deny-list are the alternatives.|||VI: Đã đo: 200 sau khi đăng xuất. Đăng xuất thu hồi họ refresh và xoá cookie; access token không trạng thái sống tới exp. ChiaSe chấp nhận khoảng hở này và ghi vào tài liệu; TTL ngắn hơn, kiểm tokenVersion hoặc danh sách chặn là các phương án khác.',
      },
    ],
  },
};
