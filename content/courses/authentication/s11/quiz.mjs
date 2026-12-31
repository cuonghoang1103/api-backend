/**
 * Authentication · Chương 11 · Quiz (10 câu tình huống trên LabFlow ID v0.11). Slug giữ: auth-11-6-quiz.
 * Đáp án rải: A ×3 (câu 1, 5, 9) · B ×2 (câu 3, 8) · C ×3 (câu 2, 6, 10) · D ×2 (câu 4, 7).
 */
export default {
  title: 'Quiz: running it|||Quiz: vận hành nó',
  slug: 'auth-11-6-quiz',
  type: 'QUIZ',
  isFreePreview: false,
  description: 'Mười câu tình huống trên LabFlow ID v0.11 về Chương 11: bí mật tới tiến trình, hỏng nhanh, xoay khoá chồng lấn, rate limit chung + hỏng mở, audit log allow-list, sáu tín hiệu + runbook, mệt mỏi cảnh báo — có giải thích từng câu.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Check</span>
<h2>Chapter 11 check</h2>
<p class="lead">Ten scenarios on operating LabFlow ID v0.11. Every explanation says why the right answer is right and why the most tempting wrong one is wrong.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can get secrets to a process and fail fast on a missing one.</li>
<li>I can rotate a signing key with no mass logout.</li>
<li>I can explain why the rate-limit counter must be shared and fail open.</li>
<li>I can write an audit entry that keeps enough and leaks nothing.</li>
<li>I can route a signal through a runbook and say why paging on everything fails.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 11 · Kiểm tra</span>
<h2>Kiểm tra Chương 11</h2>
<p class="lead">Mười tình huống về vận hành LabFlow ID v0.11. Câu nào cũng giải thích vì sao đáp án đúng là đúng, và vì sao phương án sai hấp dẫn nhất lại sai.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi đưa được bí mật tới một tiến trình và hỏng nhanh khi thiếu một cái.</li>
<li>Tôi xoay được một khoá ký mà không đá hàng loạt.</li>
<li>Tôi giải thích được vì sao cái đếm giới hạn tần suất phải chung và hỏng mở.</li>
<li>Tôi viết được một mục audit giữ đủ và không rò gì.</li>
<li>Tôi định tuyến được một tín hiệu qua runbook và nói vì sao page mọi thứ thất bại.</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 900,
    questions: [
      {
        question: 'A LabFlow instance boots with SESSION_SECRET unset. What should happen, and why?|||Một instance LabFlow boot với SESSION_SECRET chưa đặt. Nên xảy ra gì, và vì sao?',
        options: [
          'Stop startup and report the missing SESSION_SECRET before serving requests|||Dừng khởi động và báo thiếu SESSION_SECRET trước khi nhận request', 'Start with a random secret generated for this instance|||Khởi động với secret ngẫu nhiên tạo riêng cho instance này', 'Start and log the full environment to identify missing settings|||Khởi động rồi ghi log mọi biến môi trường để tìm cấu hình thiếu', 'Start with a default secret from the source code|||Khởi động với secret mặc định trong mã nguồn'],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: Fail fast at startup; a half-configured process fails later, harder to trace. A random or hardcoded secret is worse, sessions break on restart, or the default is public (11.1).|||VI: Hỏng nhanh lúc khởi động; một tiến trình nửa-cấu-hình hỏng sau, khó lần hơn. Một secret ngẫu nhiên hay hardcode còn tệ hơn, phiên vỡ khi khởi động lại, hoặc mặc định là công khai (11.1).',
      },
      {
        question: 'A secret was committed to the repo and removed in the next commit. Is it safe now?|||Một bí mật bị commit vào kho và gỡ trong commit sau. Nó an toàn chưa?',
        options: [
          'Yes, the latest version no longer contains the secret|||Có, phiên bản mới nhất đã bỏ secret', 'Yes, private repositories hide the old commit from readers|||Có, repository riêng tư giấu commit cũ khỏi người đọc', 'No, the history still contains it, so rotate the secret|||Không, lịch sử vẫn chứa secret nên bạn thay secret mới', 'No, but only if somebody cloned the repository before the removal|||Không, nhưng chỉ khi có người clone repository trước khi xoá'],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: The earlier commit still holds the secret on every clone/fork; editing or private-repo status does not undo that. Rotate the secret (11.1).|||VI: Commit trước vẫn giữ bí mật trên mọi clone/fork; sửa hay kho riêng không gỡ điều đó. Xoay bí mật (11.1).',
      },
      {
        question: 'You rotate the JWT signing key k1 → k2 by swapping the key and restarting. What breaks?|||Bạn xoay khoá ký JWT k1 → k2 bằng cách tráo khoá và khởi động lại. Cái gì hỏng?',
        options: [
          'The restart preserves all tokens signed before the rotation|||Khởi động lại giữ hiệu lực mọi token ký trước khi đổi khoá', 'Tokens signed with k1 stop verifying when the old key disappears|||Token ký bằng k1 lập tức không qua xác minh', 'Tokens issued in the last minute lose their validity|||Token cấp trong phút cuối mất hiệu lực', 'The JWKS endpoint stops serving keys after the restart|||Endpoint JWKS ngừng cấp khoá sau khi khởi động lại'],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: A hard swap invalidates all old-key tokens at once. Keep both keys live during an overlap: sign with k2, still verify k1 until its tokens expire, then retire k1 (11.2).|||VI: Một cú tráo cứng vô hiệu mọi token khoá cũ cùng lúc. Giữ cả hai khoá sống trong một cửa sổ: ký bằng k2, vẫn xác minh k1 tới khi token của nó hết hạn, rồi cho k1 nghỉ (11.2).',
      },
      {
        question: 'During rotation, why publish the new key in JWKS (introduce) before signing with it (activate)?|||Trong lúc xoay, vì sao công bố khoá mới trong JWKS (introduce) trước khi ký bằng nó (activate)?',
        options: [
          'To reduce the size of the key set before signing|||Để giảm kích thước tập khoá trước khi ký', 'To let the signer read the private key from JWKS|||Để bên ký đọc khoá riêng từ JWKS', 'To let clients stop checking tokens signed with the old key|||Để client ngừng kiểm tra token ký bằng khoá cũ', 'To give verifiers time to fetch the new public key|||Để bên xác minh có thời gian lấy khoá công khai mới'],
        correctIndex: 3,
        points: 1,
        explanation: 'EN: A verifier that has not yet fetched the new key rejects a token with its kid. Introducing first gives every client time to learn it (11.2).|||VI: Một bộ xác minh chưa lấy khoá mới sẽ từ chối một token mang kid của nó. Giới thiệu trước cho mọi client thời gian học nó (11.2).',
      },
      {
        question: 'Your login limiter is an in-memory counter set to 100/min, running on 4 instances. What is the real limit?|||Bộ giới hạn đăng nhập của bạn là một cái đếm trong bộ nhớ đặt 100/phút, chạy trên 4 instance. Giới hạn thật là bao nhiêu?',
        options: [
          'About 400/min because each instance counts separately|||Khoảng 400/phút vì từng instance đếm riêng', 'About 100/min because the load balancer shares the count|||Khoảng 100/phút vì bộ cân bằng tải chia sẻ bộ đếm', 'About 25/min because the limit is split among instances|||Khoảng 25/phút vì hạn mức chia cho các instance', 'Unlimited because memory counters reset on each request|||Không giới hạn vì bộ đếm trong bộ nhớ đặt lại mỗi request'],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: Each of 4 nodes allows up to 100 of its ~1/4 of the traffic, so ~400 total. The counter must be shared (Redis) to hold the real limit (11.3).|||VI: Mỗi trong 4 node cho tới 100 của ~1/4 lưu lượng của nó, nên ~400 tổng. Cái đếm phải chung (Redis) để giữ giới hạn thật (11.3).',
      },
      {
        question: 'Redis (the rate-limit store) goes down. What should the limiter do, and why?|||Redis (kho giới hạn tần suất) sập. Bộ giới hạn nên làm gì, và vì sao?',
        options: [
          'Block all requests to preserve the configured limit|||Chặn mọi request để giữ hạn mức đã đặt', 'Stop the process so the load balancer removes it|||Dừng tiến trình để bộ cân bằng tải loại nó ra', 'Allow requests because blocking them would cause a total login outage|||Cho qua request để tránh ngừng đăng nhập toàn hệ thống', 'Use separate counters to maintain the exact global limit|||Dùng bộ đếm riêng để giữ đúng hạn mức toàn hệ thống'],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: A limiter that fails closed blocks every login when the counter cannot be read, the protection becomes the outage. Fail open and lose only the throttle (11.3).|||VI: Một bộ giới hạn hỏng đóng chặn mọi đăng nhập khi cái đếm không đọc được, bảo vệ thành sự cố. Hỏng mở và chỉ mất cái kìm (11.3).',
      },
      {
        question: 'A teammate logs the full event object "for completeness", including the reset token and new password. What is wrong?|||Một đồng đội log cả object sự kiện "cho đầy đủ", gồm token đặt lại và mật khẩu mới. Sai ở đâu?',
        options: [
          'The log needs extra fields to identify the user|||Log cần thêm trường để xác định người dùng', 'The log file grows faster than storage can handle|||File log tăng nhanh hơn khả năng lưu trữ', 'The logger spends more time formatting the message|||Trình ghi log mất thêm thời gian định dạng thông báo', 'The log exposes both credentials to its readers|||Người đọc log thấy cả hai thông tin xác thực'],
        correctIndex: 3,
        points: 1,
        explanation: 'EN: A logged secret is a second breach, read by everyone with log access and retained for months. Allow-list the safe fields; never log a token, password, cookie or OTP (11.4).|||VI: Một bí mật bị log là một vụ rò thứ hai, đọc bởi mọi ai có quyền log và giữ hàng tháng. Allow-list các trường an toàn; không bao giờ log một token, mật khẩu, cookie hay OTP (11.4).',
      },
      {
        question: 'Why use an allow-list, not a deny-list, when deciding what an audit entry may contain?|||Vì sao dùng một allow-list, không phải deny-list, khi quyết định một mục audit được chứa gì?',
        options: [
          'It reduces the cost of evaluating every audit record|||Nó giảm chi phí kiểm tra từng bản ghi audit', 'It excludes new fields until explicitly approved|||Nó bỏ qua trường mới đến khi được duyệt rõ ràng', 'It handles nested values that deny-lists cannot filter|||Nó xử lý giá trị lồng nhau mà deny-list không lọc được', 'It allows more fields to be stored in each event|||Nó cho phép lưu nhiều trường hơn trong từng sự kiện'],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: A deny-list blocks only what you listed, so a new field is logged by default; an allow-list is safe by construction, only named fields pass (11.4, 1.5).|||VI: Một deny-list chỉ chặn cái bạn liệt kê, nên một trường mới được log mặc định; một allow-list an toàn theo cấu trúc, chỉ các trường đặt tên qua (11.4, 1.5).',
      },
      {
        question: 'Monitoring fires a "refresh-reuse spike". What does the runbook do, and why that?|||Giám sát nổ một "đợt tái-dùng-refresh". Runbook làm gì, và vì sao vậy?',
        options: [
          'Alert the on-call engineer immediately about possible session theft|||Báo người trực về nguy cơ mất phiên đăng nhập', 'Ignore the spike because token rotation normally causes it|||Bỏ qua đột biến vì xoay token thường gây ra hiện tượng này', 'Record the spike because the login limiter has handled it|||Ghi nhận đột biến vì bộ giới hạn đăng nhập đã xử lý', 'Wait until the next business day to review the failed logins|||Chờ ngày làm việc kế tiếp để xem đăng nhập lỗi'],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: Refresh-reuse means stolen tokens being replayed (Chapter 5); it is one of the two page-worthy signals (the other is a 5xx spike). It needs a human now (11.5).|||VI: Tái-dùng-refresh nghĩa là token bị trộm đang phát lại (Chương 5); nó là một trong hai tín hiệu đáng-page (cái kia là đợt 5xx). Nó cần một con người ngay (11.5).',
      },
      {
        question: 'Your runbook pages the on-call on every signal, including routine admin actions. What is the risk?|||Runbook của bạn page người trực mọi tín hiệu, gồm cả hành động admin thường lệ. Rủi ro là gì?',
        options: [
          'The alert device wears out from frequent use|||Thiết bị báo động mau hỏng vì dùng thường xuyên', 'The team becomes safer with more notifications|||Nhóm an toàn hơn khi nhận nhiều thông báo', 'The team may miss real alerts through fatigue|||Nhóm có thể bỏ lỡ cảnh báo thật vì quá tải', 'The audit store fills up with repeated notifications|||Kho audit đầy vì thông báo lặp lại'],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: Paging on everything trains the on-call to ignore the pager, so the real alert is missed. Page only for a human-now; investigate or auto the rest (11.5, 10.4).|||VI: Page mọi thứ huấn luyện người trực lờ chuông, nên cảnh báo thật bị bỏ lỡ. Page chỉ cho việc-cần-người-ngay; investigate hay auto phần còn lại (11.5, 10.4).',
      },
    ],
  },
};
