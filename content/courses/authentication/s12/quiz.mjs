/**
 * Authentication · Chương 12 · BÀI KIỂM CUỐI KHOÁ (20 câu, cả khoá). Slug giữ: auth-12-6-kiem-cuoi-khoa.
 * Đáp án rải mỗi chữ 5 lần: A câu 1,5,9,13,17 · B 2,6,10,14,18 · C 3,7,11,15,19 · D 4,8,12,16,20.
 */
export default {
  title: 'Final exam — Authentication|||Bài kiểm cuối khoá — Authentication',
  slug: 'auth-12-6-kiem-cuoi-khoa',
  type: 'QUIZ',
  isFreePreview: false,
  description: 'Hai mươi câu tình huống trải cả khoá Authentication (Chương 1–12) trên LabFlow ID: mật mã, mật khẩu, phiên, JWT, refresh, vòng đời, MFA/passkey, OIDC, phân quyền, tấn công, vận hành, chẩn đoán — có giải thích từng câu và chỉ chương.',
  content: `
<div class="ml-en">
<span class="eyebrow">Final exam</span>
<h2>Final exam — the whole course</h2>
<p class="lead">Twenty scenarios across all twelve chapters of Authentication, on LabFlow ID. Every explanation says why the right answer is right, why the most tempting wrong one is wrong, and which chapter it comes from. 30 minutes.</p>
</div>
<div class="ml-vi">
<span class="eyebrow">Bài kiểm cuối khoá</span>
<h2>Bài kiểm cuối khoá — cả khoá học</h2>
<p class="lead">Hai mươi tình huống trải cả mười hai chương Authentication, trên LabFlow ID. Câu nào cũng giải thích vì sao đáp án đúng là đúng, vì sao phương án sai hấp dẫn nhất sai, và nó từ chương nào. 30 phút.</p>
</div>
`,
  quiz: {
    timeLimitSeconds: 1800,
    questions: [
      {
        question: 'Comparing a submitted session token to the stored one with ===, you risk what, and what fixes it?|||So một token phiên gửi lên với cái đã lưu bằng ===, bạn liều gì, và cái gì sửa nó?',
        options: [
          'Timing leaks, use a constant-time comparison for equal-length digests|||Lộ thông tin qua thời gian, dùng phép so sánh thời gian cố định', 'Timing leaks, rely on JavaScript === to keep comparisons uniform|||Lộ thông tin qua thời gian, dựa vào === để phép so sánh đều nhau', 'Type errors, convert the token to a number before comparing|||Lỗi kiểu, đổi token sang số trước khi so sánh', 'Slow checks, cache the last successful comparison|||Kiểm tra chậm, lưu cache lần so sánh thành công gần nhất'],
        correctIndex: 0, points: 1,
        explanation: 'EN: JavaScript does not guarantee constant-time string comparison. For fixed-length token digests, use a constant-time comparison such as timingSafeEqual on equal-length buffers.|||VI: JavaScript không đảm bảo thời gian so sánh chuỗi cố định. Với mã băm token có độ dài cố định, bạn dùng phép so sánh như timingSafeEqual trên hai buffer cùng độ dài.',
      },
      {
        question: 'A database dump leaks the users table. Which stored form resists cracking best?|||Một dump cơ sở dữ liệu lộ bảng users. Dạng lưu nào kháng bẻ tốt nhất?',
        options: [
          'SHA-256 with a different salt for each user|||SHA-256 với salt riêng cho từng người dùng', 'Argon2id with a per-user salt and tuned cost|||Argon2id với salt riêng và chi phí đã tinh chỉnh', 'XOR with a fixed key shared by all users|||XOR với khoá cố định dùng chung cho mọi người', 'MD5 with a global pepper and a per-user salt|||MD5 với pepper chung và salt riêng cho từng người'],
        correctIndex: 1, points: 1,
        explanation: 'EN: Fast hashes (SHA-256/MD5) fall to GPUs; argon2id is slow, memory-hard and salted per user (2.2).|||VI: Hàm nhanh (SHA-256/MD5) gục trước GPU; argon2id chậm, nặng bộ nhớ và có muối mỗi người (2.2).',
      },
      {
        question: 'Your login endpoint returns "no such email" for unknown addresses and "wrong password" for known ones. What leaks?|||Endpoint đăng nhập trả "không có email" cho địa chỉ lạ và "sai mật khẩu" cho cái biết. Cái gì rò?',
        options: [
          'The account\'s current password policy|||Chính sách mật khẩu hiện tại của tài khoản', 'The password hash of the known account|||Mã băm mật khẩu của tài khoản có thật', 'The list of registered email addresses|||Danh sách địa chỉ email đã đăng ký', 'The session id for the failed login attempt|||ID phiên của lần đăng nhập thất bại'],
        correctIndex: 2, points: 1,
        explanation: 'EN: Different messages (and timing) reveal which accounts exist; use one message and constant timing (6.4, 2.3).|||VI: Thông điệp (và thời gian) khác nhau lộ tài khoản nào tồn tại; dùng một thông điệp và thời gian hằng (6.4, 2.3).',
      },
      {
        question: 'Which storage prevents direct script reads and restricts transmission to HTTPS?|||Cách lưu nào ngăn script đọc trực tiếp và chỉ cho gửi qua HTTPS?',
        options: [
          'In localStorage shared by all tabs|||Trong localStorage dùng chung giữa các tab', 'In a query parameter of the HTTPS URL|||Trong tham số truy vấn của URL HTTPS', 'In a JavaScript variable in memory|||Trong biến JavaScript ở bộ nhớ', 'In a __Host-, HttpOnly, Secure cookie|||Trong cookie có __Host-, HttpOnly và Secure'],
        correctIndex: 3, points: 1,
        explanation: 'EN: HttpOnly blocks XSS reads, Secure blocks plaintext, __Host- scopes it; localStorage/URL/JS var are all JS-readable or leak (3.2, 10.3).|||VI: HttpOnly chặn XSS đọc, Secure chặn trần, __Host- gắn phạm vi; localStorage/URL/biến JS đều đọc-được-bằng-JS hoặc rò (3.2, 10.3).',
      },
      {
        question: 'A JWT library decodes a token with header alg:"none" and no signature. Should the server accept it?|||Một thư viện JWT giải một token với header alg:"none" và không chữ ký. Máy chủ nên nhận không?',
        options: [
          'No, reject unsigned tokens even when their claims look valid|||Không, từ chối token thiếu chữ ký mong đợi', 'Yes, accept it if the payload has the expected fields|||Có, nhận nếu payload có đủ trường mong đợi', 'Yes, accept alg:none for requests between internal services|||Có, nhận alg:none cho request giữa các service nội bộ', 'No, reject it only when the expiry time has passed|||Không, chỉ từ chối khi đã quá hạn'],
        correctIndex: 0, points: 1,
        explanation: 'EN: alg:none means "no signature", accepting it lets anyone mint any token; pin the algorithm (4.2).|||VI: alg:none nghĩa là "không chữ ký", nhận nó để ai cũng đúc bất kỳ token nào; ghim thuật toán (4.2).',
      },
      {
        question: 'A refresh token is presented that was already used (rotated away). What should happen?|||Một refresh token đã dùng rồi (đã xoay đi) được trình ra. Nên xảy ra gì?',
        options: [
          'Issue a new token because the old one was valid once|||Cấp token mới vì token cũ từng hợp lệ', 'Revoke the family and require a new login|||Thu hồi cả họ token và yêu cầu đăng nhập lại', 'Ignore the request and keep the latest token active|||Bỏ qua request rồi giữ token mới nhất còn hiệu lực', 'Extend the expiry to handle slow clients|||Gia hạn để xử lý client chậm'],
        correctIndex: 1, points: 1,
        explanation: 'EN: A replayed rotated refresh means the token was stolen; revoke the family (reuse detection) (5.2).|||VI: Một refresh đã xoay bị phát lại nghĩa là token bị trộm; thu hồi họ (phát hiện tái dùng) (5.2).',
      },
      {
        question: 'A password-reset link uses a token that can be redeemed more than once. What is the fix?|||Một link đặt lại mật khẩu dùng một token đổi được nhiều lần. Cách sửa là gì?',
        options: [
          'Increase the random token length to prevent reuse|||Tăng độ dài token ngẫu nhiên để ngăn dùng lại', 'Send two copies to let the user choose a working link|||Gửi hai bản để người dùng chọn link hoạt động', 'Consume the token once in a single atomic database update|||Dùng token một lần bằng thao tác cập nhật nguyên tử', 'Reduce the expiry to one minute to prevent reuse|||Giảm hạn dùng xuống một phút để ngăn dùng lại'],
        correctIndex: 2, points: 1,
        explanation: 'EN: A multi-use reset token is a TOCTOU risk; a one-time, atomic consume lets exactly one redemption win (6.3, 10.5).|||VI: Một token đặt lại nhiều-lần là rủi ro TOCTOU; một consume một-lần, nguyên tử để đúng một lần đổi thắng (6.3, 10.5).',
      },
      {
        question: 'An attacker runs an AiTM relay. Which authentication method resists this relay because of how it binds the login?|||Kẻ tấn công dùng relay AiTM. Phương thức xác thực nào chống được kiểu chuyển tiếp này nhờ cách ràng buộc lần đăng nhập?',
        options: [
          'TOTP because its code changes every 30 seconds|||TOTP vì mã đổi sau mỗi 30 giây', 'A password because the server stores its hash|||Mật khẩu vì máy chủ lưu mã băm', 'An SMS code because it arrives on a separate device|||Mã SMS vì nó đến thiết bị riêng', 'A passkey because the assertion binds to the origin|||Passkey vì assertion gắn với origin'],
        correctIndex: 3, points: 1,
        explanation: 'EN: The relay replays the password and the OTP; only an origin-bound passkey is rejected for the wrong origin (10.2, 7.4).|||VI: Relay phát lại mật khẩu và OTP; chỉ một passkey gắn-origin bị từ chối vì sai origin (10.2, 7.4).',
      },
      {
        question: 'A "Sign in with LabFlow" client reads the user id out of the ACCESS token to decide who they are. What is wrong?|||Một client "Đăng nhập bằng LabFlow" đọc id người dùng ra từ ACCESS token để quyết định họ là ai. Sai ở đâu?',
        options: [
          'The access token may be opaque to the client|||Access token có thể không đọc được ở client', 'The access token is too short to hold a user id|||Access token quá ngắn để chứa ID người dùng', 'The access token needs the user\'s password to decode|||Access token cần mật khẩu người dùng để giải mã', 'The access token proves identity to every client|||Access token chứng minh danh tính với mọi client'],
        correctIndex: 0, points: 1,
        explanation: 'EN: Authenticating with an access token is a classic bypass, use the ID token\'s verified claims (8.4).|||VI: Xác thực bằng một access token là một cú bypass kinh điển, dùng claim đã xác minh của ID token (8.4).',
      },
      {
        question: 'An ADMIN in tenant North requests a booking that belongs to tenant South. What must the gate return?|||ADMIN của tenant Bắc yêu cầu lượt đặt thuộc tenant Nam. Cổng kiểm tra phải trả mã nào?',
        options: [
          '200 because ADMIN bypasses the tenant check|||200 vì ADMIN bỏ qua kiểm tra tenant', '404 because the booking is outside the caller\'s tenant|||404 vì lịch nằm ngoài tenant của người gọi', '403 because the booking exists but the role lacks access|||403 vì lịch tồn tại nhưng vai trò thiếu quyền truy cập', '500 because the tenant mismatch is a server error|||500 vì sai tenant là lỗi máy chủ'],
        correctIndex: 1, points: 1,
        explanation: 'EN: Tenant is checked first (even for ADMIN) and cross-tenant answers 404 to avoid enumeration (9.4).|||VI: Tenant kiểm trước (kể cả ADMIN) và khác tenant trả 404 để tránh dò (9.4).',
      },
      {
        question: 'To stop credential stuffing without locking real users, what should the defence do on a single mistyping account?|||Để chặn nhồi mật khẩu mà không khoá người thật, phòng thủ nên làm gì với một tài khoản đơn lẻ gõ sai?',
        options: [
          'Lock the account after five failed attempts|||Khoá tài khoản sau năm lần thử lỗi', 'Send a warning email on every failed attempt|||Gửi email cảnh báo mỗi lần thử lỗi', 'Ask for a challenge without locking the account|||Yêu cầu bài kiểm tra bổ sung mà không khoá tài khoản', 'Reject logins from the account until support intervenes|||Từ chối đăng nhập đến khi hỗ trợ viên can thiệp'],
        correctIndex: 2, points: 1,
        explanation: 'EN: Account lockout lets the attacker DoS every user; challenge the account, block the IP/spread (10.1).|||VI: Khoá tài khoản để kẻ tấn công DoS mọi người; thách đố tài khoản, chặn IP/độ lan (10.1).',
      },
      {
        question: 'Your audit logging writes the whole event object, including the reset token and new password. Why is that dangerous?|||Việc log kiểm toán của bạn ghi cả object sự kiện, gồm token đặt lại và mật khẩu mới. Vì sao nguy hiểm?',
        options: [
          'The logs grow too large for the storage limit|||Log tăng quá giới hạn lưu trữ', 'The logger delays each request while writing the event|||Trình ghi log làm chậm từng request khi ghi sự kiện', 'The extra fields change the recorded event time|||Các trường thêm vào làm đổi giờ ghi nhận sự kiện', 'The logs expose a token and a plaintext password|||Log làm lộ token và mật khẩu dạng văn bản rõ'],
        correctIndex: 3, points: 1,
        explanation: 'EN: A logged secret is read by everyone with log access and kept for months; allow-list the safe fields (11.4).|||VI: Một bí mật bị log được đọc bởi mọi ai có quyền log và giữ hàng tháng; allow-list các trường an toàn (11.4).',
      },
      {
        question: 'You rotate the JWT signing key by swapping it and restarting. Users report everyone was logged out. Why?|||Bạn xoay khoá ký JWT bằng cách tráo và khởi động lại. Người dùng báo tất cả bị đăng xuất. Vì sao?',
        options: [
          'The old tokens no longer verify against the new key|||Token cũ không còn qua xác minh bằng khoá mới', 'The database lost its session records when the service restarted|||Cơ sở dữ liệu mất bản ghi phiên khi service khởi động lại', 'The restart removed the cookies from each browser|||Khởi động lại xoá cookie khỏi từng trình duyệt', 'The new key exceeds the maximum size for a JWT|||Khoá mới vượt kích thước tối đa của JWT'],
        correctIndex: 0, points: 1,
        explanation: 'EN: A hard swap invalidates all old-key tokens; keep both keys live until old tokens expire (11.2).|||VI: Một cú tráo cứng vô hiệu mọi token khoá cũ; giữ cả hai khoá sống tới khi token cũ hết hạn (11.2).',
      },
      {
        question: 'A test site returns 404 on a login route that exists in source. The running image predates the commit adding it. What explains the 404?|||Trang thử nghiệm trả 404 ở route đăng nhập có trong mã nguồn. Image đang chạy có trước commit thêm route. Vì sao có lỗi 404?',
        options: [
          'The password hasher rejected the user\'s credentials|||Bộ băm mật khẩu từ chối thông tin đăng nhập', 'The deployed build lacks the route from the source|||Bản triển khai thiếu route có trong mã nguồn', 'The caller lacks the role required to sign in|||Người gọi thiếu vai trò cần để đăng nhập', 'The session token expired before the login request|||Token phiên hết hạn trước request đăng nhập'],
        correctIndex: 1, points: 1,
        explanation: 'EN: The active image was built before the route was added. Check its version against the intended release and deploy the build containing the handler (12.1).|||VI: Image đang chạy được build trước khi thêm route. Bạn đối chiếu phiên bản với bản dự định triển khai rồi dùng bản build có handler (12.1).',
      },
      {
        question: 'Login works, then every request 401s exactly ~15 minutes later. Which failure shape is this?|||Đăng nhập chạy, rồi mọi request 401 đúng ~15 phút sau. Đây là dáng hỏng nào?',
        options: [
          'The browser blocked the cookie because of SameSite|||Trình duyệt chặn cookie vì SameSite', 'The deployed build lacks the login endpoint|||Bản triển khai thiếu endpoint đăng nhập', 'The access token expired and refresh failed|||Access token hết hạn và làm mới thất bại', 'The database stopped serving all queries|||Cơ sở dữ liệu ngừng xử lý mọi truy vấn'],
        correctIndex: 2, points: 1,
        explanation: 'EN: The exact 15-minute clock is the access-token lifetime; refresh is broken, not the login (12.2, 5.1).|||VI: Cái đồng hồ 15 phút chính xác là vòng đời access token; refresh hỏng, không phải đăng nhập (12.2, 5.1).',
      },
      {
        question: 'A teammate decodes a JWT, sees sub:"admin", and treats the request as an admin. What is the error?|||Một đồng đội giải một JWT, thấy sub:"admin", và coi request là admin. Lỗi là gì?',
        options: [
          'The token is too short to identify an administrator|||Token quá ngắn để xác định quản trị viên', 'The decoding step delays the permission check|||Bước giải mã làm chậm kiểm tra quyền', 'The JWT format reserves the name admin for the issuer|||Định dạng JWT dành tên admin cho bên cấp token', 'The code trusts claims before checking the signature|||Code tin claim trước khi kiểm tra chữ ký'],
        correctIndex: 3, points: 1,
        explanation: 'EN: Decoding reveals the claims without verifying them. Verify the signature and required claims, then check the user\'s permissions. A subject name alone does not grant a role.|||VI: Giải mã chỉ cho bạn đọc claim. Bạn cần xác minh chữ ký và các claim bắt buộc rồi kiểm tra quyền của người dùng. Riêng tên trong sub không cấp quyền quản trị.',
      },
      {
        question: 'You inherit an auth service for a security review. What do you look at first, and why?|||Bạn thừa kế một dịch vụ xác thực cho một lần soát bảo mật. Nhìn cái gì trước, và vì sao?',
        options: [
          'The authorization gate on each write route|||Cổng kiểm tra quyền trên từng route ghi dữ liệu', 'The variable names that identify each role|||Tên biến xác định từng vai trò', 'The function lengths in the login handler|||Độ dài hàm trong handler đăng nhập', 'The commit messages for recent auth changes|||Thông điệp commit của các thay đổi xác thực gần đây'],
        correctIndex: 0, points: 1,
        explanation: 'EN: Review highest-risk first; the one gate (or its absence) is where the real bugs are (12.4, 9.5).|||VI: Soát rủi-ro-cao trước; một cổng (hay sự vắng mặt của nó) là nơi lỗi thật ở (12.4, 9.5).',
      },
      {
        question: 'After verifying a federated ID token once, what should a client do for subsequent requests?|||Sau khi xác minh một ID token liên kết một lần, client nên làm gì cho các request sau?',
        options: [
          'Repeat the OAuth flow for each request|||Lặp luồng OAuth cho từng request', 'Use a local session created after login|||Dùng phiên cục bộ tạo sau khi đăng nhập', 'Store the ID token as the session cookie|||Lưu ID token làm cookie phiên', 'Ask the provider to verify every request|||Yêu cầu bên cấp xác minh từng request'],
        correctIndex: 1, points: 1,
        explanation: 'EN: The ID token is a one-time identity statement; verify once, then run your own session (8.5, 3.1).|||VI: ID token là một lời khai danh tính một lần; xác minh một lần, rồi chạy phiên của mình (8.5, 3.1).',
      },
      {
        question: 'Your rate limiter is an in-memory counter set to 100/min, running on 4 instances. What is the real limit, and the fix?|||Bộ giới hạn của bạn là một cái đếm trong bộ nhớ đặt 100/phút, chạy trên 4 instance. Giới hạn thật, và cách sửa?',
        options: [
          '25/min, add more instances to distribute requests|||25/phút, thêm instance để chia request', '100/min, keep the separate counters on each instance|||100/phút, giữ bộ đếm riêng ở từng instance', 'Up to 400/min, share one counter in Redis|||Tối đa 400/phút, dùng chung bộ đếm Redis', '0/min, store the counter in a database|||0/phút, lưu bộ đếm trong cơ sở dữ liệu'],
        correctIndex: 2, points: 1,
        explanation: 'EN: Each node counts its own ~1/4, so the real cap is ~4×; a shared counter holds the real limit (11.3).|||VI: Mỗi node đếm ~1/4 của nó, nên trần thật là ~4×; một cái đếm chung giữ giới hạn thật (11.3).',
      },
      {
        question: 'Starting a new product that needs login, what is the best default — and what did this course actually change for you?|||Bắt đầu một sản phẩm mới cần đăng nhập, mặc định tốt nhất là gì — và khoá này thật sự đổi gì cho bạn?',
        options: [
          'Build a custom login flow to control every detail|||Tự xây luồng đăng nhập để kiểm soát từng chi tiết', 'Copy an existing team\'s login code to save setup time|||Chép code đăng nhập của nhóm khác để tiết kiệm thời gian setup', 'Use a simple password check and add security after launch|||Dùng kiểm tra mật khẩu đơn giản rồi thêm bảo mật sau khi ra mắt', 'Use a vetted provider and configure it for the product|||Dùng nhà cung cấp đã thẩm định rồi cấu hình theo sản phẩm'],
        correctIndex: 3, points: 1,
        explanation: 'EN: Understand auth to adopt and operate a vetted one well, not to ship your own crypto; passkeys are the biggest real change (12.5).|||VI: Hiểu xác thực để dùng và vận hành một cái đã kiểm tốt, không phải ship mật mã của mình; passkey là thay đổi thật lớn nhất (12.5).',
      },
    ],
  },
};
