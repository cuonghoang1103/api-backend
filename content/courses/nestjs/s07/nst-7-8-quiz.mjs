/**
 * 7.8 — Kiểm tra Chương 7 (khoá nestjs, soạn 24/11/2026). 10 câu; đáp án đối chiếu output chạy thật (scratchpad/nst/lab/c7/o):
 * câu 1 71-decode (4 token giả/chết lọt 200), câu 2 71-thieu (khởi động được, /login 500), câu 3 71-jwt (Passport 401 trơn),
 * câu 4 72-thoigian (79,3 vs 2,3 ms), câu 5 72-auth (access 200 sau logout), câu 6 72-auth (tái dùng R1 ⇒ R2 cũng 401),
 * câu 7 73-nguoc (đảo guard ⇒ 7×500), câu 8 73-ha (token cũ duyệt 200; tokenVersion ⇒ 401), câu 9 74 (CASL 404 lịch người khác),
 * câu 10 75-proxy (trust proxy true ⇒ giả XFF lọt 4/4). Phân bố đáp án: A2 B3 C3 D2.
 */
export default {
  title: '7.8 — Chapter 7 quiz|||7.8 — Kiểm tra Chương 7',
  slug: 'nst-7-8-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: '10 câu tình huống về Chương 7: decode thay verify, khoá JWT đọc lúc import, Passport và guard tự viết, dò email qua thời gian trả lời, logout và access token, tái dùng refresh token, thứ tự guard toàn cục, vai trò cũ trong token, IDOR trả 404 hay 403, và trust proxy với X-Forwarded-For giả.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Check</span>
<h2>Check what stuck</h2>
<p class="lead">Ten situations, each checked against real output from this chapter (Nest 12.6, @nestjs/jwt 12.0, argon2 0.45, CASL 7.1, @nestjs/throttler 6.8). Most auth bugs pass every happy-path test, so most questions ask what a slightly wrong setup really does.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can write a JWT guard and say which checks <code>verifyAsync</code> performs.</li>
<li>I can explain why logout does not kill an access token, and what does.</li>
<li>I know in which order global guards run and why it matters.</li>
<li>I can stop IDOR with an ownership check and choose between 404 and 403.</li>
<li>I can set <code>trust proxy</code> correctly behind nginx.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Kiểm tra</span>
<h2>Xem thử đọng lại được gì</h2>
<p class="lead">Mười tình huống, câu nào cũng đã đối chiếu với output chạy thật trong chương (Nest 12.6, @nestjs/jwt 12.0, argon2 0.45, CASL 7.1, @nestjs/throttler 6.8). Phần lớn lỗi xác thực qua được mọi test đường thuận, nên phần lớn câu hỏi hỏi một cấu hình hơi lệch thật sự làm gì.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi viết được guard JWT và nói được <code>verifyAsync</code> kiểm những gì.</li>
<li>Tôi giải thích được vì sao logout không giết access token, và cái gì giết được.</li>
<li>Tôi biết guard toàn cục chạy theo thứ tự nào và vì sao điều đó quan trọng.</li>
<li>Tôi chặn được IDOR bằng phép kiểm sở hữu và chọn được giữa 404 và 403.</li>
<li>Tôi đặt đúng <code>trust proxy</code> khi đứng sau nginx.</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 900,
    questions: [
      {
        question: 'In the lesson\'s guard that only decodes the payload, which of the tested tokens got 200?|||Với guard trong bài chỉ decode payload, token nào trong phép thử nhận 200?',
        options: [
          'Only the correctly signed token|||Chỉ token ký đúng',
          'The correct token and the expired one, but not forged ones|||Token đúng và token hết hạn, không có token giả',
          'All decodable tokens including edited and expired ones|||Mọi token decode được kể cả token bị sửa và hết hạn',
          'None because decoding requires the signing secret|||Không token nào vì decode cần secret dùng để ký',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: Lesson 7.1: with GUARD=decode, "đổi roles → admin", "alg: none", "aud của dịch vụ khác" and "hết hạn 1 s" all returned 200. decode only reads base64.|||VI: Bài 7.1: với GUARD=decode, "đổi roles → admin", "alg: none", "aud của dịch vụ khác" và "hết hạn 1 s" đều trả 200. decode chỉ đọc base64.',
      },
      {
        question: 'JwtModule.register({ secret: process.env.JWT_SECRET }) while .env is loaded by ConfigModule. What happens?|||JwtModule.register({ secret: process.env.JWT_SECRET }) trong khi .env do ConfigModule nạp. Chuyện gì xảy ra?',
        options: [
          'The app refuses to start: "secretOrPrivateKey must have a value"|||Ứng dụng từ chối khởi động: "secretOrPrivateKey must have a value"',
          'The app starts; the first login returns 500|||Ứng dụng khởi động được; lần đăng nhập đầu tiên trả 500',
          'Tokens are signed with an empty secret and accepted everywhere|||Token được ký bằng khoá rỗng và được nhận ở mọi nơi',
          'Nest waits for ConfigModule automatically, so it works|||Nest tự chờ ConfigModule nên vẫn chạy đúng',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: Lesson 7.1, section 6: "ứng dụng đã khởi động", then POST /login → 500 with "secretOrPrivateKey must have a value" in the log. The object is built at import time. Use registerAsync + ConfigService.|||VI: Bài 7.1, mục 6: "ứng dụng đã khởi động", rồi POST /login → 500, log ghi "secretOrPrivateKey must have a value". Object được dựng lúc import. Dùng registerAsync + ConfigService.',
      },
      {
        question: 'The same seven tokens go through a hand-written guard and through AuthGuard(\'jwt\') from Passport. What differs?|||Cùng bảy token đi qua guard tự viết và qua AuthGuard(\'jwt\') của Passport. Khác nhau ở đâu?',
        options: [
          'Only the error bodies differ, with Passport returning a generic message|||Chỉ body lỗi khác nhau, Passport trả thông báo chung',
          'Passport accepts alg none, the hand-written guard does not|||Passport nhận alg none, guard tự viết thì không',
          'Only Passport requires a server-side session|||Chỉ Passport yêu cầu session phía server',
          'The hand-written guard skips the expiry check|||Guard tự viết bỏ qua kiểm hạn dùng',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: Lesson 7.1, section 3: both accept exactly one token and reject six; the security comes from jsonwebtoken underneath.|||VI: Bài 7.1, mục 3: cả hai nhận đúng một token và từ chối sáu; độ an toàn đến từ jsonwebtoken bên dưới.',
      },
      {
        question: 'Login returns the same message for unknown email and wrong password, but skips argon2.verify when the email does not exist. What can an attacker learn?|||Đăng nhập trả cùng câu cho email lạ và sai mật khẩu, nhưng bỏ qua argon2.verify khi email không tồn tại. Kẻ tấn công biết được gì?',
        options: [
          'Nothing — the message is identical|||Không gì cả — câu báo giống hệt',
          'Which algorithm produced the stored password hash|||Thuật toán nào tạo password hash đang lưu',
          'Which credentials the server uses to sign JWTs|||Server dùng thông tin nào để ký JWT',
          'Whether an email has an account|||Email đó có tài khoản hay không',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: Lesson 7.2: LOGIN=ngay-tho measured 79.3 ms (existing email) vs 2.3 ms (unknown). Verifying against a dummy hash made both ~57–65 ms.|||VI: Bài 7.2: LOGIN=ngay-tho đo được 79,3 ms (email có) so với 2,3 ms (email lạ). Verify với chuỗi băm giả làm cả hai còn ~57–65 ms.',
      },
      {
        question: 'Logout revokes only the refresh token. The guard checks the access JWT signature and expiry only. Ten seconds later a still-valid access token calls GET /auth/me. Result?|||Đăng xuất chỉ thu hồi refresh token. Guard chỉ kiểm chữ ký và hạn của access JWT. Mười giây sau, access token còn hạn gọi GET /auth/me. Kết quả?',
        options: [
          '401 — logout revokes every token|||401 — logout thu hồi mọi token',
          '200 because the access token remains valid|||200 vì access token còn hiệu lực',
          '403 — the user is known but logged out|||403 — biết người dùng nhưng đã đăng xuất',
          '440 because the browser session has expired|||440 vì session trình duyệt đã hết hạn',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: Lesson 7.2: "GET /me bằng access SAU logout → 200". Milestone 7 adds a tokenVersion check per request for immediate revocation.|||VI: Bài 7.2: "GET /me bằng access SAU logout → 200". Mốc 7 thêm kiểm tokenVersion ở mỗi request để thu hồi ngay.',
      },
      {
        question: 'R1 is rotated into R2. Then R1 is presented again. With reuse detection, what happens to R2?|||R1 đã được đổi thành R2. Sau đó R1 lại được gửi lên. Có phát hiện tái dùng, R2 ra sao?',
        options: [
          'R2 remains valid because only R1 was reused|||R2 vẫn hợp lệ vì chỉ R1 bị dùng lại',
          'R2 is extended because the owner is active|||R2 được gia hạn vì chủ đang hoạt động',
          'R2 is revoked along with the rest of the token family|||R2 bị thu hồi cùng toàn bộ dòng token',
          'R1 is accepted once more for compatibility|||R1 được nhận thêm một lần cho tương thích',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: Lesson 7.2: "KẺ CẮP dùng lại R1 → 401", then "chủ thật dùng R2 (mới nhất) → 401". Milestone 7 test: no active refresh token left for that user.|||VI: Bài 7.2: "KẺ CẮP dùng lại R1 → 401", rồi "chủ thật dùng R2 (mới nhất) → 401". Test mốc 7: người đó không còn refresh token nào còn hiệu lực.',
      },
      {
        question: 'providers: [{ provide: APP_GUARD, useClass: AccessGuard }, { provide: APP_GUARD, useClass: JwtAuthGuard }] — AccessGuard reads req.user.roles. What do protected routes return?|||providers: [{ provide: APP_GUARD, useClass: AccessGuard }, { provide: APP_GUARD, useClass: JwtAuthGuard }] — AccessGuard đọc req.user.roles. Các route được bảo vệ trả gì?',
        options: [
          '500 because req.user is missing|||500 vì thiếu req.user',
          'Correct results — Nest sorts guards by dependency|||Kết quả đúng — Nest tự xếp guard theo phụ thuộc',
          '401 because the JWT guard runs first|||401 vì JWT guard chạy trước',
          '200 because Nest skips the access guard|||200 vì Nest bỏ qua access guard',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: Lesson 7.3, THU_TU=nguoc: every protected route returned 500 with "Cannot read properties of undefined (reading \'roles\')"; only @Public /health stayed 200. Global guards run in providers order.|||VI: Bài 7.3, THU_TU=nguoc: mọi route được bảo vệ trả 500 với "Cannot read properties of undefined (reading \'roles\')"; chỉ /health @Public còn 200. Guard toàn cục chạy theo thứ tự providers.',
      },
      {
        question: 'A lecturer\'s valid JWT includes the lecturer role. A guard checks only token claims. The account is demoted at 8:05. What happens at 8:06 when the old token is used to approve a booking?|||JWT còn hạn chứa role giảng viên. Guard chỉ kiểm claims. Tài khoản bị hạ quyền lúc 8:05. Lúc 8:06 dùng token cũ duyệt lịch thì sao?',
        options: [
          '403 — Nest re-reads roles on every request|||403 — Nest tự đọc lại vai trò ở mỗi request',
          '401 — the token is invalid after any change|||401 — token mất hiệu lực sau mọi thay đổi',
          '409 — the role changed during the request|||409 — vai trò đổi trong lúc xử lý request',
          '200 because the token still grants the role|||200 vì token vẫn cấp role đó',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: Lesson 7.3, KICH=ha-vai-tro: "PATCH /bookings/6/approve gv → 200"; with VAI_TRO=csdl → 401 "Phiên đã bị thu hồi".|||VI: Bài 7.3, KICH=ha-vai-tro: "PATCH /bookings/6/approve gv → 200"; với VAI_TRO=csdl → 401 "Phiên đã bị thu hồi".',
      },
      {
        question: 'Student An calls GET /bookings/102, which belongs to Bình. With the CASL policy of lesson 7.4, what should An receive, and why?|||Sinh viên An gọi GET /bookings/102 của Bình. Với policy CASL của bài 7.4, An nên nhận gì, vì sao?',
        options: [
          '200 — An is logged in|||200 — An đã đăng nhập',
          '403 — to tell An the booking is someone else\'s|||403 — để báo An đây là lịch của người khác',
          '404 to hide the booking\'s existence|||404 để giấu việc lịch đặt tồn tại',
          '401 — An\'s token does not cover other users|||401 — token của An không bao người dùng khác',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: Lesson 7.4, CACH=casl: "tk-an GET /bookings/102 → 404". 403 would confirm the id exists; sequential ids then reveal how many bookings there are.|||VI: Bài 7.4, CACH=casl: "tk-an GET /bookings/102 → 404". 403 sẽ xác nhận id tồn tại; id tăng dần khi đó lộ ra có bao nhiêu lịch.',
      },
      {
        question: 'Nest runs behind one nginx that appends the client IP to X-Forwarded-For. app.set(\'trust proxy\', true). An attacker sends a new fake X-Forwarded-For with every request. What happens to a 3-per-minute IP limit?|||Nest chạy sau một nginx nối IP client vào X-Forwarded-For. app.set(\'trust proxy\', true). Kẻ tấn công gửi X-Forwarded-For giả mới ở mỗi request. Giới hạn 3 lần/phút theo IP ra sao?',
        options: [
          'It works — nginx overwrites the header|||Vẫn chạy — nginx ghi đè header',
          'The attacker bypasses the limit by changing the leftmost IP|||Kẻ tấn công vượt giới hạn bằng cách đổi IP ngoài cùng bên trái',
          'All users share the proxy address as the key|||Mọi user dùng chung địa chỉ proxy làm key',
          'Nest rejects requests with more than one X-Forwarded-For entry|||Nest từ chối request có nhiều hơn một mục X-Forwarded-For',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: With trust proxy set to true, Express used the leftmost address and all four requests passed. With one trusted hop, the proxy\'s appended client address identified the caller.|||VI: Khi trust proxy là true, Express dùng địa chỉ ngoài cùng bên trái nên cả bốn request đều qua. Khi chỉ tin một hop, địa chỉ client do proxy thêm vào giúp nhận diện người gọi.',
      },
    ],
  },
};
