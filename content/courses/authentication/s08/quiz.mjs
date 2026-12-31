/**
 * Authentication · Chương 8 · Quiz (10 câu tình huống trên LabFlow ID v0.8). Slug giữ: auth-8-6-quiz.
 * Đáp án rải: A ×3 (câu 1, 5, 9) · B ×2 (câu 4, 8) · C ×2 (câu 3, 7) · D ×3 (câu 2, 6, 10).
 */
export default {
  title: '8.6 — Quiz: OAuth 2.1 and OpenID Connect|||8.6 — Quiz: OAuth 2.1 và OpenID Connect',
  slug: 'auth-8-6-quiz',
  type: 'QUIZ',
  isFreePreview: false,
  description: 'Mười câu tình huống trên LabFlow ID v0.8 về Chương 8: OAuth vs OIDC, bốn vai, luồng code+PKCE, PKCE chặn trộm code, state/nonce/redirect_uri, ID vs access token, bảy phép kiểm, nối theo sub — có giải thích từng câu.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Check</span>
<h2>Chapter 8 check</h2>
<p class="lead">Ten scenarios from LabFlow ID v0.8 as an OIDC provider and LabFlow API as its client. Every explanation says why the right answer is right and why the most tempting wrong one is wrong.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can say what OAuth delegates and how OIDC adds identity.</li>
<li>I can trace the authorization code + PKCE flow and say what PKCE binds.</li>
<li>I can name the attack state, nonce and redirect_uri each stop.</li>
<li>I can tell an ID token from an access token and list the seven checks.</li>
<li>I can explain why you link a federated account on the sub, not the email.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 8 · Kiểm tra</span>
<h2>Kiểm tra Chương 8</h2>
<p class="lead">Mười tình huống trên LabFlow ID v0.8 là một OIDC provider và LabFlow API là client của nó. Câu nào cũng giải thích vì sao đáp án đúng là đúng, và vì sao phương án sai hấp dẫn nhất lại sai.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi nói được OAuth uỷ quyền cái gì và OIDC thêm danh tính ra sao.</li>
<li>Tôi lần được luồng authorization code + PKCE và nói PKCE gắn gì.</li>
<li>Tôi gọi được tên cú tấn công state, nonce và redirect_uri mỗi cái chặn.</li>
<li>Tôi phân biệt được ID token với access token và liệt kê bảy phép kiểm.</li>
<li>Tôi giải thích được vì sao nối một tài khoản liên kết theo sub, không theo email.</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 900,
    questions: [
      {
        question: 'A teammate says "we use OAuth to log users in". What is the precise correction?|||Một đồng đội nói "chúng tôi dùng OAuth để đăng nhập người dùng". Chỉnh lại cho chính xác là gì?',
        options: [
          'OAuth delegates access and OIDC adds an ID token for user identity|||OAuth uỷ quyền truy cập và OIDC thêm ID token để xác định danh tính', 'OAuth and OIDC provide the same login protocol under different names|||OAuth và OIDC là cùng giao thức đăng nhập với hai tên khác nhau', 'OAuth handles login and OIDC handles mobile apps|||OAuth xử lý đăng nhập và OIDC xử lý ứng dụng di động', 'OAuth creates sessions and OIDC issues API keys|||OAuth tạo phiên và OIDC cấp API key'],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: OAuth delegates access; it never says who the user is. OIDC adds an ID token for identity, that is what "login" needs (8.1).|||VI: OAuth uỷ quyền truy cập; nó không bao giờ nói người dùng là ai. OIDC thêm một ID token cho danh tính, đó là cái "đăng nhập" cần (8.1).',
      },
      {
        question: 'In the LabFlow flow, which component is the client (relying party)?|||Trong luồng LabFlow, thành phần nào là client (relying party)?',
        options: ['LabFlow ID as the identity provider|||LabFlow ID với vai trò cung cấp danh tính', 'An as the account owner|||An với vai trò chủ tài khoản', 'The browser that carries the redirect|||Trình duyệt chuyển tiếp yêu cầu', 'LabFlow API as the relying party|||LabFlow API với vai trò bên sử dụng danh tính'],
        correctIndex: 3,
        points: 1,
        explanation: 'EN: LabFlow ID is the authorization server/provider; LabFlow API is the client that obtains tokens; An is the resource owner (8.1).|||VI: LabFlow ID là máy chủ uỷ quyền/provider; LabFlow API là client lấy token; An là chủ tài nguyên (8.1).',
      },
      {
        question: 'An attacker intercepts the authorization code from the browser. With PKCE, can they redeem it?|||Một kẻ tấn công chặn mã uỷ quyền từ trình duyệt. Với PKCE, chúng đổi được không?',
        options: [
          'Yes, the code alone proves that the login succeeded|||Có, riêng code đã chứng minh đăng nhập thành công', 'Yes, the public client id is enough to redeem the code|||Có, client id công khai đủ để đổi code', 'No, the client needs the code_verifier it kept for this login|||Không, client cần code_verifier đã giữ cho lần đăng nhập này', 'No, the provider encrypts the code for the browser|||Không, bên cung cấp mã hoá code cho trình duyệt'],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: PKCE binds the code to the verifier the client kept; without it the token endpoint returns invalid_grant (8.2).|||VI: PKCE gắn code với verifier client giữ; thiếu nó token endpoint trả invalid_grant (8.2).',
      },
      {
        question: 'What does the state parameter defend, and who checks it?|||Tham số state phòng gì, và ai kiểm nó?',
        options: [
          'ID token replay, checked by the provider|||Dùng lại ID token, bên cung cấp kiểm tra', 'Callback CSRF, checked by the client|||CSRF ở callback, client kiểm tra', 'Code theft, checked by the resource server|||Trộm code, resource server kiểm tra', 'Duplicate log entries, checked by the logging service|||Log trùng, dịch vụ ghi log kiểm tra'],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: state stops login-CSRF: the client ties it to a login it started and rejects a callback it did not issue (8.3).|||VI: state chặn login-CSRF: client gắn nó với một đăng nhập nó bắt đầu và từ chối một callback nó không phát (8.3).',
      },
      {
        question: 'A client is handed an ID token that is validly signed and unexpired, but its nonce is not the one the client sent. What should happen?|||Một client nhận một ID token ký hợp lệ và chưa hết hạn, nhưng nonce của nó không phải cái client gửi. Nên xảy ra gì?',
        options: [
          'Reject it with bad_nonce because it belongs to another login|||Từ chối với bad_nonce vì token thuộc lần đăng nhập khác', 'Accept it because the signature is valid and the token has not expired|||Chấp nhận vì chữ ký hợp lệ và token chưa hết hạn', 'Accept it with fewer permissions until the next login|||Chấp nhận với ít quyền hơn đến lần đăng nhập sau', 'Reject it only when the expiry check fails as well|||Chỉ từ chối khi kiểm tra hạn dùng cũng thất bại'],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: A valid signature is not enough; the nonce binds the token to the client\'s own login request, defeating replay (8.3, 8.4).|||VI: Một chữ ký hợp lệ chưa đủ; nonce gắn token với yêu cầu đăng nhập của chính client, đánh bại phát lại (8.3, 8.4).',
      },
      {
        question: 'The provider is asked to send the code to redirect_uri=https://app.labflow.example.evil.com. What must it do?|||Provider được yêu cầu gửi code tới redirect_uri=https://app.labflow.example.evil.com. Nó phải làm gì?',
        options: [
          'Redirect to that address with an error parameter|||Chuyển hướng đến địa chỉ đó kèm tham số lỗi', 'Accept the address because it starts with the registered domain|||Chấp nhận địa chỉ vì bắt đầu bằng tên miền đã đăng ký', 'Send the code and let the client validate the destination|||Gửi code rồi để client kiểm tra đích', 'Return 400 without redirecting because the exact address is unregistered|||Trả 400 và không chuyển hướng vì địa chỉ này chưa được đăng ký'],
        correctIndex: 3,
        points: 1,
        explanation: 'EN: Exact match only; a prefix/substring match hands the code to the attacker, and an invalid redirect must not itself be redirected to (8.3).|||VI: Chỉ khớp chính xác; một khớp tiền tố/chuỗi con trao code cho kẻ tấn công, và một redirect không hợp lệ không được tự redirect tới (8.3).',
      },
      {
        question: 'Your client reads the user\'s id out of the ACCESS token to decide who they are. What is wrong?|||Client của bạn đọc id người dùng ra từ ACCESS token để quyết định họ là ai. Sai ở đâu?',
        options: [
          'The access token identifies the user whenever its signature verifies|||Access token xác định người dùng khi chữ ký hợp lệ', 'The access token takes longer to decode than an ID token|||Access token mất nhiều thời gian giải mã hơn ID token', 'The access token may be opaque and is intended for the resource server|||Access token có thể không đọc được và dành cho resource server', 'The access token contains only the client\'s identity|||Access token chỉ chứa danh tính client'],
        correctIndex: 2,
        points: 1,
        explanation: 'EN: Authenticating with an access token is a classic bypass, it is the API\'s token, not an identity statement. Use the ID token (8.4).|||VI: Xác thực bằng một access token là một cú bypass kinh điển, đó là token của API, không phải một lời khai danh tính. Dùng ID token (8.4).',
      },
      {
        question: 'Of the seven ID-token checks, which one\'s omission lets anyone forge a token for any user?|||Trong bảy phép kiểm ID token, bỏ cái nào để ai cũng giả một token cho bất kỳ người dùng nào?',
        options: ['The expiry check for the exp claim|||Kiểm tra hạn dùng qua claim exp', 'The signature check against the provider\'s JWKS|||Kiểm tra chữ ký bằng JWKS của bên cấp', 'The issue time check for the iat claim|||Kiểm tra thời điểm cấp qua claim iat', 'The nonce check for the current login attempt|||Kiểm tra nonce của lần đăng nhập hiện tại'],
        correctIndex: 1,
        points: 1,
        explanation: 'EN: Without the signature check a forged, unsigned token is accepted, the "yeu" client\'s exact bug. Verify by kid against the JWKS (8.4, 4.4).|||VI: Không kiểm chữ ký thì một token giả, không ký được nhận, đúng lỗi của client "yếu". Kiểm theo kid với JWKS (8.4, 4.4).',
      },
      {
        question: 'You add "Sign in with LabFlow" and link accounts by matching the email in the ID token. Why is this dangerous?|||Bạn thêm "Đăng nhập bằng LabFlow" và nối tài khoản bằng cách khớp email trong ID token. Vì sao nguy hiểm?',
        options: [
          'An unverified email can link the wrong account|||Email chưa xác minh có thể liên kết nhầm tài khoản', 'An email takes too much space to index in the local database|||Email chiếm quá nhiều chỗ khi lập chỉ mục trong cơ sở dữ liệu', 'An ID token cannot carry any email claim|||ID token không chứa được claim email', 'An email uniquely identifies the user across every provider|||Email xác định duy nhất người dùng trên mọi nhà cung cấp'],
        correctIndex: 0,
        points: 1,
        explanation: 'EN: Link on the provider\'s stable sub; email-linking is a takeover unless email_verified is enforced and changes re-confirmed (8.5).|||VI: Nối theo sub ổn định của provider; nối-email là một cú chiếm trừ khi ép email_verified và xác nhận lại khi đổi (8.5).',
      },
      {
        question: 'After the ID token verifies, your client keeps calling the provider on every request to check the user is still valid. What is the better design?|||Sau khi ID token xác minh, client của bạn cứ gọi provider mỗi request để kiểm người dùng còn hợp lệ. Thiết kế tốt hơn là gì?',
        options: [
          'Check the user twice with the provider for each request|||Kiểm tra người dùng hai lần với bên cung cấp cho mỗi request', 'Use the ID token as the site\'s session cookie|||Dùng ID token làm cookie phiên của trang', 'Repeat the full OAuth login flow on each page load|||Lặp lại luồng đăng nhập OAuth đầy đủ mỗi lần tải trang', 'Start a local session after verifying the ID token|||Tạo phiên cục bộ sau khi xác minh ID token'],
        correctIndex: 3,
        points: 1,
        explanation: 'EN: The ID token is a one-time identity statement, not a session. Verify once, then run your own session; do not hammer the provider or store the token as a session (8.5).|||VI: ID token là một lời khai danh tính một lần, không phải một phiên. Xác minh một lần, rồi chạy phiên của mình; đừng dội provider hay lưu token làm phiên (8.5).',
      },
    ],
  },
};
