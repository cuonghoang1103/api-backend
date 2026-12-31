/**
 * Authentication · Chương 10 · Quiz (10 câu tình huống trên LabFlow ID v0.10). Slug giữ: auth-10-6-quiz.
 * Đáp án rải: A ×3 (câu 1, 6, 10) · B ×2 (câu 3, 7) · C ×3 (câu 2, 5, 9) · D ×2 (câu 4, 8).
 */
export default {
  title: 'Quiz: the attacks|||Quiz: các cú tấn công',
  slug: 'auth-10-6-quiz',
  type: 'QUIZ',
  isFreePreview: false,
  description: 'Mười câu tình huống trên LabFlow ID v0.10 về Chương 10: nhồi tín vật và DoS khoá-tài-khoản, relay AiTM và gắn-origin, bốn kênh cắp phiên, mệt mỏi MFA và ghép số, SIM swap, chiếm-trước và nối-theo-sub, đua TOCTOU và consume nguyên tử — có giải thích từng câu.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Check</span>
<h2>Chapter 10 check</h2>
<p class="lead">Ten scenarios on LabFlow ID v0.10 under attack. Every explanation says why the right answer is right and why the most tempting wrong one is wrong.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can defend credential stuffing without locking real users.</li>
<li>I can say why an AiTM relay defeats OTP and a passkey defeats the relay.</li>
<li>I can name the four session-theft channels and what closes each.</li>
<li>I can stop MFA fatigue and explain why SMS is the weak factor.</li>
<li>I can describe pre-hijacking and fix a TOCTOU race atomically.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 10 · Kiểm tra</span>
<h2>Kiểm tra Chương 10</h2>
<p class="lead">Mười tình huống trên LabFlow ID v0.10 bị tấn công. Câu nào cũng giải thích vì sao đáp án đúng là đúng, và vì sao phương án sai hấp dẫn nhất lại sai.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi phòng thủ được nhồi tín vật mà không khoá người thật.</li>
<li>Tôi nói được vì sao một relay AiTM đánh bại OTP và một passkey đánh bại relay.</li>
<li>Tôi gọi tên được bốn kênh cắp phiên và cái gì đóng mỗi kênh.</li>
<li>Tôi chặn được mệt mỏi MFA và giải thích vì sao SMS là yếu tố yếu.</li>
<li>Tôi mô tả được chiếm-trước và sửa một cuộc đua TOCTOU một cách nguyên tử.</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 900,
    questions: [
      {
        question: 'Your login is hit by millions of email/password pairs from an unrelated breach. What is this, and why does it work?|||Trang đăng nhập của bạn bị hàng triệu cặp email/mật khẩu từ một vụ lộ không liên quan dội vào. Đây là gì, và vì sao nó chạy?',
        options: [
          'Credential stuffing exploiting password reuse|||Credential stuffing lợi dụng việc dùng lại mật khẩu', 'Brute force guessing every possible password for one account|||Brute force đoán mọi mật khẩu có thể cho một tài khoản', 'SQL injection changing the login query|||SQL injection làm đổi truy vấn đăng nhập', 'Phishing tricking users into entering passwords|||Phishing lừa người dùng nhập mật khẩu'],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: Replaying leaked pairs is credential stuffing; the bet is password reuse, the leak came from elsewhere (10.1).|||VI: Phát lại các cặp rò là nhồi tín vật; cái cược là dùng lại mật khẩu, vụ lộ đến từ nơi khác (10.1).',
      },
      {
        question: 'A teammate proposes "lock the account after 5 failed logins" to stop stuffing. What is the problem?|||Một đồng đội đề xuất "khoá tài khoản sau 5 lần đăng nhập sai" để chặn nhồi. Vấn đề là gì?',
        options: [
          'Counting failures adds too much work per request|||Đếm số lần lỗi làm mỗi request tốn thêm quá nhiều công', 'Five failures allow too many attempts for a login attack|||Năm lần lỗi cho phép thử quá nhiều lần khi tấn công đăng nhập', 'Attackers can deliberately lock legitimate users out|||Kẻ tấn công có thể cố ý khoá người dùng hợp lệ', 'The lockout blocks stolen passwords even on the first try|||Khoá tài khoản chặn mật khẩu bị lộ ngay lần thử đầu'],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: Lockout turns against real users: fail an account five times and it is locked, no password needed. Defend the IP/spread, challenge the account (10.1).|||VI: Khoá quay ngược vào người thật: làm sai một tài khoản năm lần là nó bị khoá, không cần mật khẩu. Phòng thủ IP/độ lan, thách đố tài khoản (10.1).',
      },
      {
        question: 'A user signs in on a fake domain through a relay to LabFlow ID. They have TOTP enabled. What happens?|||Người dùng đăng nhập trên tên miền giả qua bên chuyển tiếp tới LabFlow ID. Họ đã bật TOTP. Điều gì xảy ra?',
        options: [
          'The changing TOTP code blocks the relay|||Mã TOTP thay đổi nên chặn được bên chuyển tiếp', 'The relay forwards both factors and steals the session|||Bên chuyển tiếp gửi cả hai yếu tố rồi lấy phiên', 'TLS keeps the submitted credentials hidden from the relay|||TLS giấu thông tin đăng nhập khỏi bên chuyển tiếp', 'The browser alerts the user to the misspelled domain|||Trình duyệt cảnh báo người dùng về tên miền sai chính tả'],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: A TOTP code is a replayable secret; the relay forwards it in real time and keeps the session. OTP is not phishing-resistant (10.2).|||VI: Một mã TOTP là một bí mật phát lại được; relay chuyển nó theo thời gian thực và giữ phiên. OTP không kháng lừa đảo (10.2).',
      },
      {
        question: 'Why does a passkey defeat the AiTM relay that TOTP does not?|||Vì sao một passkey đánh bại relay AiTM mà TOTP không?',
        options: [
          'The longer code expires before the relay can forward it|||Mã dài hơn hết hạn trước khi được chuyển tiếp', 'The phone stores the passkey outside the browser|||Điện thoại lưu passkey ngoài trình duyệt', 'The relay cannot copy the user\'s biometric data|||Bên chuyển tiếp không sao chép được dữ liệu sinh trắc học', 'The signed origin fails the server\'s expectedOrigin check|||Origin đã ký không khớp expectedOrigin mà máy chủ kiểm tra'],
        correctIndex: 3,
        points: 1,
        explanation: 'EN: Origin binding, the WebAuthn signature is over the domain the browser is on (the phishing one), and the real RP demands its own origin (10.2, 7.4).|||VI: Gắn origin, chữ ký WebAuthn là trên tên miền trình duyệt đang ở (tên miền lừa đảo), và RP thật đòi origin của mình (10.2, 7.4).',
      },
      {
        question: 'Which storage choice keeps the session token out of script reads, plain HTTP traffic and URLs?|||Cách lưu nào tránh để script đọc token phiên, tránh gửi token qua HTTP thường và tránh đưa token vào URL?',
        options: [
          'In localStorage shared across tabs|||Trong localStorage dùng chung giữa các tab', 'In the URL query string of each request|||Trong query string của từng request', 'In a __Host-, HttpOnly, Secure cookie|||Trong cookie có __Host-, HttpOnly và Secure', 'In a JavaScript variable held in memory|||Trong biến JavaScript giữ trong bộ nhớ'],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: HttpOnly prevents direct script reads, Secure restricts transmission to HTTPS and the cookie keeps the token out of URLs. An injected script can still send requests as the user (3.2, 10.3).|||VI: HttpOnly ngăn script đọc trực tiếp, Secure giới hạn việc gửi qua HTTPS và cookie giữ token ngoài URL. Script bị chèn vẫn có thể gửi request dưới danh tính người dùng (3.2, 10.3).',
      },
      {
        question: 'An attacker with the victim\'s password spams "Approve this login?" prompts until the victim taps yes. What stops this?|||Một kẻ tấn công có mật khẩu nạn nhân spam lời nhắc "Duyệt lần đăng nhập này?" cho tới khi nạn nhân bấm có. Cái gì chặn được?',
        options: [
          'Require the user to match a number on the login screen|||Yêu cầu đối chiếu số khi xác nhận', 'Send prompts faster to get a quick decision|||Gửi thông báo nhanh hơn để sớm có quyết định', 'Let users approve repeated prompts with one tap|||Cho người dùng duyệt nhiều thông báo bằng một lần bấm', 'Switch to SMS to prevent repeated login attempts|||Đổi sang SMS để ngăn thử đăng nhập nhiều lần'],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: The number is on the attacker\'s screen, which the victim never sees, so a tap is not enough. SMS would be weaker, not stronger (10.4).|||VI: Số nằm trên màn hình kẻ tấn công, cái nạn nhân không thấy, nên một cái bấm không đủ. SMS sẽ yếu hơn, không mạnh hơn (10.4).',
      },
      {
        question: 'Why is SMS considered the weak second factor?|||Vì sao SMS bị coi là yếu tố thứ hai yếu?',
        options: [
          'A text message cannot carry a long enough code|||Tin nhắn không chứa được mã đủ dài', 'A SIM swap can redirect codes to another phone|||Đổi SIM có thể chuyển mã sang điện thoại khác', 'Sending a text message costs money for each login|||Gửi tin nhắn tốn phí cho mỗi lần đăng nhập', 'A phone in silent mode cannot receive an SMS code|||Điện thoại im lặng không nhận được mã SMS'],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: SMS was never built for auth: a SIM swap, a relay, or SS7 interception all defeat it. Prefer TOTP/passkeys; SMS is a fallback (10.4).|||VI: SMS chưa bao giờ dựng cho xác thực: một SIM swap, một relay, hay chặn SS7 đều đánh bại nó. Ưu tiên TOTP/passkey; SMS là dự phòng (10.4).',
      },
      {
        question: 'A user clicks "Sign in with Google"; a local account with that email already exists, unverified. The naive server attaches the Google login to it. What is the risk?|||Một người dùng bấm "Đăng nhập bằng Google"; một tài khoản local với email đó đã tồn tại, chưa xác minh. Máy chủ ngây thơ gắn đăng nhập Google vào nó. Rủi ro là gì?',
        options: [
          'The user gets a second account with the same address|||Người dùng có thêm tài khoản cùng địa chỉ', 'The provider replaces the local password with a Google password|||Bên cung cấp thay mật khẩu cục bộ bằng mật khẩu Google', 'The user receives two copies of the verification email|||Người dùng nhận hai bản email xác minh', 'The creator of the unverified account may retain access|||Người tạo tài khoản chưa xác minh có thể vẫn truy cập được'],
        correctIndex: 3,
        points: 1,
        explanation: 'EN: An attacker can pre-register the victim\'s email unverified; merging hands them a verified account. Discard the stale record; link on the stable sub (10.5, 8.5).|||VI: Một kẻ tấn công có thể đăng ký trước email nạn nhân chưa xác minh; gộp trao cho họ một tài khoản đã xác minh. Bỏ bản ghi cũ; nối theo sub ổn định (10.5, 8.5).',
      },
      {
        question: 'Two requests redeem the same one-time reset token simultaneously and both succeed. Which database change ensures only one can consume the token?|||Hai request dùng cùng token đặt lại một lần và đều thành công. Thay đổi nào ở cơ sở dữ liệu đảm bảo chỉ một request dùng được token?',
        options: [
          'Delay each request to avoid overlapping writes|||Trì hoãn từng request để tránh ghi cùng lúc', 'Read the token twice before updating its status|||Đọc token hai lần trước khi cập nhật trạng thái', 'Mark it used with a single conditional update|||Đánh dấu đã dùng bằng một UPDATE có điều kiện', 'Store a separate copy in each browser tab|||Lưu bản sao riêng ở từng tab trình duyệt'],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: A TOCTOU race: both pass the check before either writes. An atomic UPDATE serialised by the DB lets exactly one win (10.5).|||VI: Một cuộc đua TOCTOU: cả hai qua phép kiểm trước khi một trong hai ghi. Một UPDATE nguyên tử do DB tuần tự hoá để đúng một thắng (10.5).',
      },
      {
        question: 'Across Chapter 10, what single idea explains why a strong login is not enough on its own?|||Suốt Chương 10, một ý tưởng duy nhất nào giải thích vì sao một đăng nhập mạnh một mình là chưa đủ?',
        options: [
          'Attackers can bypass login through weaker session controls|||Kẻ tấn công có thể đi vòng qua đăng nhập khi quản lý phiên yếu', 'Attackers can guess every password if login attempts are fast enough|||Kẻ tấn công có thể đoán mọi mật khẩu nếu thử đăng nhập đủ nhanh', 'Encryption weakens each time an account signs in|||Mã hoá yếu đi sau mỗi lần tài khoản đăng nhập', 'Users bypass password rules by changing the account email|||Người dùng bỏ qua quy tắc mật khẩu bằng cách đổi email'],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: Every attack in the chapter bypasses the login, session theft, AiTM, fatigue, pre-hijacking, races. Audit every path IN, not just the front door (10.1–10.5).|||VI: Mọi cú tấn công trong chương vượt qua đăng nhập, cắp phiên, AiTM, mệt mỏi, chiếm-trước, đua. Soát mọi đường VÀO, không chỉ cửa trước (10.1–10.5).',
      },
    ],
  },
};
