/**
 * Kịch bản 3 — Xác thực: đăng nhập, phát JWT, gọi route được bảo vệ.
 *
 * Trọng tâm sư phạm: tách bạch hai khái niệm mà người mới luôn trộn lẫn —
 * XÁC THỰC (authentication: bạn là ai) diễn ra một lần lúc đăng nhập, còn
 * PHÂN QUYỀN (authorization: bạn được làm gì) diễn ra ở MỌI request sau đó.
 * Hoạt hình cho thấy rõ: sau khi có token, đường đi tới CSDL người dùng
 * biến mất hoàn toàn — đó chính là ý nghĩa của "không trạng thái".
 */

import { KeyRound } from 'lucide-react';
import type { Scenario, SimStep } from '../types';

const nodes = [
  { id: 'client', label: 'Client', kind: 'client' as const, x: 110, y: 300, sublabel: { vi: 'Form đăng nhập', en: 'Login form' } },
  { id: 'api', label: 'API', kind: 'server' as const, x: 370, y: 300, sublabel: { vi: 'Express · route công khai', en: 'Express · public route' } },
  { id: 'auth', label: 'Auth Service', kind: 'auth' as const, x: 640, y: 130, sublabel: { vi: 'bcrypt · ký JWT', en: 'bcrypt · JWT signing' } },
  { id: 'db', label: 'Users DB', kind: 'db' as const, x: 640, y: 460, sublabel: { vi: 'Bảng users', en: 'users table' } },
  { id: 'protected', label: 'Protected API', kind: 'server' as const, x: 890, y: 300, sublabel: { vi: '/me · /admin', en: '/me · /admin' } },
];

const edges = [
  { id: 'e_client_api', from: 'client', to: 'api' },
  { id: 'e_api_auth', from: 'api', to: 'auth' },
  { id: 'e_auth_db', from: 'auth', to: 'db', curve: 70, ghost: true },
  { id: 'e_api_db', from: 'api', to: 'db' },
  { id: 'e_api_protected', from: 'api', to: 'protected', curve: -46 },
  { id: 'e_client_protected', from: 'client', to: 'protected', curve: -230 },
];

const JWT_PAYLOAD = {
  sub: 1,
  email: 'cuong@cuongthai.com',
  role: 'ADMIN',
  isPro: true,
  iat: 1753689600,
  exp: 1753776000,
};

export const authScenario: Scenario = {
  id: 'auth',
  name: { vi: 'Xác thực — Đăng nhập & JWT', en: 'Authentication — Login & JWT' },
  tagline: {
    vi: 'Từ mật khẩu tới token, rồi tới route được bảo vệ. Kèm cả nhánh sai mật khẩu và token hết hạn.',
    en: 'From password to token to a protected route — including the wrong-password and expired-token branches.',
  },
  keywords: ['auth', 'xac thuc', 'dang nhap', 'login', 'jwt', 'bcrypt', 'cookie', 'httponly', 'samesite', 'csrf', 'xss', 'refresh token', '401'],
  references: [
    { title: 'OWASP Password Storage Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html', kind: 'official', note: { vi: 'bcrypt/Argon2id, cost, dò ngoại tuyến khi CSDL lộ.', en: 'bcrypt/Argon2id, work factors, offline guessing after a DB leak.' } },
    { title: 'OWASP Authentication Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html', kind: 'official', note: { vi: 'Thông báo lỗi chung chung, chống dò mật khẩu, khoá tài khoản.', en: 'Generic error messages, brute-force protection, account lockout.' } },
    { title: 'MDN — Using HTTP cookies', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies', kind: 'learn' },
    { title: 'MDN — Set-Cookie (HttpOnly, Secure, SameSite)', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Set-Cookie', kind: 'official' },
    { title: 'RFC 8725 — JSON Web Token Best Current Practices', url: 'https://www.rfc-editor.org/rfc/rfc8725.html', kind: 'official' },
    { title: 'RFC 9700 — OAuth 2.0 Security BCP, §4.14 Refresh Token Protection', url: 'https://www.rfc-editor.org/rfc/rfc9700.html#name-refresh-token-protection', kind: 'official', note: { vi: 'Bối cảnh OAuth; kịch bản này không phải OAuth, chỉ mượn ý xoay vòng + phát hiện dùng lại.', en: 'OAuth context; this scenario is not OAuth, it only borrows rotation + reuse detection.' } },
  ],
  flowLabels: {
    POST: { vi: 'Gửi đăng nhập / refresh', en: 'Login / refresh request' },
    GET: { vi: 'Gọi route được bảo vệ', en: 'Protected route call' },
    QUERY: { vi: 'Truy vấn bảng users', en: 'users table query' },
    TOKEN: { vi: 'JWT / cookie phiên', en: 'JWT / session cookie' },
    RESPONSE: { vi: 'Phản hồi 2xx', en: '2xx response' },
    ERROR: { vi: 'Lỗi 401 / sai mật khẩu', en: '401 / wrong password' },
  },
  icon: KeyRound,
  accent: '#facc15',
  lesson: {
    course: 'nodejs',
    code: '8.3',
    slug: 'nodejs-8-3-requireauth-phan-quyen',
    title: { vi: 'requireAuth, phân quyền, và xoá bỏ AUTHOR_ID = 1', en: 'requireAuth, roles, and deleting AUTHOR_ID = 1' },
  },
  nodes,
  edges,
  options: [
    {
      id: 'outcome',
      label: { vi: 'Diễn biến', en: 'Outcome' },
      defaultValue: 'success',
      choices: [
        { value: 'success', label: 'Đăng nhập thành công', color: '#34d399' },
        { value: 'wrong', label: 'Sai mật khẩu', color: '#fbbf24' },
        { value: 'expired', label: 'Token hết hạn → refresh', color: '#38bdf8' },
      ],
    },
    {
      id: 'store',
      label: { vi: 'Nơi lưu token', en: 'Token storage' },
      defaultValue: 'cookie',
      choices: [
        { value: 'cookie', label: 'httpOnly cookie', color: '#34d399', hint: { vi: 'JS không đọc được — an toàn hơn', en: 'Unreadable by JS — safer' } },
        { value: 'localStorage', label: 'localStorage', color: '#f43f5e', hint: { vi: 'Dễ bị đánh cắp qua XSS', en: 'Stealable via XSS' } },
      ],
    },
  ],

  build({ outcome = 'success', store = 'cookie' }) {
    const steps: SimStep[] = [];

    /* ── Nhánh token hết hạn (bắt đầu từ giữa câu chuyện) ────── */
    if (outcome === 'expired') {
      steps.push({
        id: 'call-protected',
        edge: 'e_client_protected',
        kind: 'GET',
        duration: 1200,
        latencyMs: 26,
        packetLabel: 'GET /me',
        title: { vi: 'Gọi route được bảo vệ bằng token cũ', en: 'Call a protected route with an old token' },
        detail: {
          vi: store === 'cookie'
            ? 'Người dùng đã đăng nhập từ hôm qua. Trình duyệt tự đính cookie backend_token (cookie sống 7 ngày) nhưng JWT bên trong chỉ sống 24 giờ. Hai đồng hồ lệch nhau: cookie còn nên giao diện tưởng vẫn đăng nhập, còn API thì từ chối (401). Cách xử lý có nhiều lựa chọn, mỗi cách một đánh đổi: refresh (như nhánh này), cho hạn cookie bằng hạn token, hoặc xoá phiên và mời đăng nhập lại.'
            : 'Người dùng đăng nhập từ hôm qua. Token nằm trong localStorage — localStorage KHÔNG tự hết hạn, nên giao diện thấy token và tưởng vẫn đăng nhập, nhưng exp bên trong (24 giờ) đã qua. Frontend tự gắn Authorization: Bearer như mọi lần; API từ chối (401).',
          en: store === 'cookie'
            ? 'The user logged in yesterday. The browser attaches the backend_token cookie (7-day lifetime) but the JWT inside lives only 24 hours. Two clocks disagree: the cookie survives so the UI believes it is signed in, while the API refuses (401). There are several fixes, each a trade-off: refresh (this branch), align the cookie lifetime with the token, or clear the session and ask to sign in again.'
            : 'The user logged in yesterday. The token sits in localStorage — localStorage never expires by itself, so the UI sees a token and believes it is signed in, but the exp inside (24 hours) has passed. The frontend attaches Authorization: Bearer as always; the API refuses (401).',
        },
        headers: store === 'cookie' ? { Cookie: 'backend_token=eyJhbGciOiJIUzI1NiIs… (exp: hôm qua)' } : { Authorization: 'Bearer eyJhbGciOiJIUzI1NiIs… (exp: hôm qua)' },
        nodeStates: { client: 'active', protected: 'processing' },
        sfx: 'swoosh',
      });
      steps.push({
        id: 'verify-expired',
        at: 'protected',
        kind: 'ERROR',
        duration: 1200,
        status: 401,
        latencyMs: 1,
        title: { vi: 'jwt.verify ném TokenExpiredError', en: 'jwt.verify throws TokenExpiredError' },
        detail: {
          vi: 'Chữ ký vẫn HỢP LỆ — token không bị sửa, chỉ là đã quá hạn. Nên phân biệt các loại lỗi: hết hạn là chuyện thường ngày; chữ ký SAI có thể do giả mạo, nhưng cũng hay do xoay/đổi khoá, cấu hình sai hoặc token của môi trường khác — ghi log và điều tra, đừng mặc định là tấn công. Phản hồi ra ngoài thì vẫn nên chung chung.',
          en: 'The signature is still VALID — the token was not altered, it simply expired. Tell the failures apart: expiry is routine; an INVALID signature may be forgery, but is just as often a rotated/changed key, a misconfiguration or a token from another environment — log and investigate, do not assume an attack. The response to the client should stay generic.',
        },
        payload: { error: 'TokenExpiredError', expiredAt: '2026-07-27T09:00:00.000Z' },
        nodeStates: { protected: 'error' },
        sfx: 'error',
      });
      steps.push({
        id: 'res-401',
        edge: 'e_client_protected',
        reverse: true,
        kind: 'ERROR',
        duration: 950,
        status: 401,
        packetLabel: '401',
        title: { vi: 'Client nhận 401', en: 'Client receives 401' },
        detail: {
          vi: 'Đây là nơi axios interceptor vào cuộc — nhưng chỉ với 401 có lý do “hết hạn” (ví dụ mã TOKEN_EXPIRED); 401 vì chữ ký sai hay tài khoản bị khoá thì refresh vô ích. Điều kiện bắt buộc: mỗi request chỉ thử refresh MỘT lần, và chính lời gọi /auth/refresh phải nằm NGOÀI interceptor — nó mà 401 thì đăng xuất, không thì hai lỗi 401 nối nhau thành vòng lặp đập vào server.',
          en: 'This is where the axios interceptor takes over — but only for a 401 whose reason is “expired” (e.g. code TOKEN_EXPIRED); refreshing after a bad-signature or locked-account 401 is pointless. Non-negotiable: retry the refresh only ONCE per request, and keep the /auth/refresh call itself OUTSIDE the interceptor — if it 401s, log out; otherwise two chained 401s loop forever against the server.',
        },
        nodeStates: { client: 'error', protected: 'idle' },
        sfx: 'buzz',
        teachingNote: {
          vi: 'Dừng lại và giảng về "refresh một lần rồi phát lại". Cũng nên nói về hàng đợi: nếu 5 request cùng 401, chỉ gọi refresh MỘT lần và cho 4 request kia chờ kết quả.',
          en: 'Pause and teach "refresh once, then replay". Mention queueing too: if five requests 401 at once, call refresh ONCE and let the other four await its result.',
        },
      });
      steps.push({
        id: 'refresh',
        edge: 'e_client_api',
        kind: 'POST',
        duration: 1100,
        packetLabel: 'POST /auth/refresh',
        headers: store === 'cookie' ? { Cookie: 'backend_token=eyJ…(exp: hôm qua)' } : { Authorization: 'Bearer eyJ…(exp: hôm qua)' },
        title: { vi: 'Gọi /auth/refresh', en: 'Call /auth/refresh' },
        detail: {
          vi: 'Kịch bản vẽ cách dự án này đang làm: server xác minh CHỮ KÝ của token cũ với tuỳ chọn ignoreExpiration, rồi kiểm lại tài khoản trong CSDL (còn tồn tại, bị khoá, quyền đổi). Bước kiểm CSDL bù một phần cho việc JWT không thu hồi được. Giới hạn cần nói rõ: dùng CHÍNH access token làm bằng chứng để làm mới nghĩa là không có refresh credential độc lập — nếu không có trần thời gian tuyệt đối, một token bị đánh cắp, dù đã hết hạn, vẫn đổi được token mới mãi. Mẫu chặt hơn: refresh token RIÊNG (ngẫu nhiên, lưu băm ở server, cookie HttpOnly đường dẫn hẹp), XOAY VÒNG mỗi lần dùng, phát hiện dùng lại, có hạn tuyệt đối (RFC 9700 §4.14 mô tả cho OAuth; ở đây chỉ mượn ý); tối thiểu nên từ chối refresh khi `iat` quá cũ.',
          en: 'The scenario draws what this project does: the server verifies the old token’s SIGNATURE with ignoreExpiration, then re-checks the account in the database (exists, locked, role changed). The DB check partly compensates for JWTs being unrevocable. State the limit: using the access token ITSELF as the proof for renewal means there is no independent refresh credential — without an absolute time cap, a stolen token, even expired, can be exchanged for new ones forever. The stricter pattern: a SEPARATE refresh token (random, stored hashed server-side, narrow-path HttpOnly cookie), ROTATED on every use, reuse detection, an absolute lifetime (RFC 9700 §4.14 describes it for OAuth; borrowed here as an idea); at minimum refuse refresh when `iat` is too old.',
        },
        nodeStates: { api: 'processing' },
        sfx: 'swoosh',
      });
      steps.push({
        id: 'refresh-db',
        edge: 'e_api_db',
        kind: 'QUERY',
        duration: 900,
        latencyMs: 6,
        packetLabel: 'SELECT user',
        title: { vi: 'Kiểm tra lại tài khoản', en: 'Re-check the account' },
        detail: {
          vi: 'Nếu tài khoản đã bị vô hiệu hoá, refresh phải thất bại. Bỏ qua bước này nghĩa là một người bị ban vẫn dùng được hệ thống cho tới khi token cuối cùng hết hạn.',
          en: 'If the account was disabled the refresh must fail. Skipping this check means a banned user keeps working until their last token naturally expires.',
        },
        nodeStates: { db: 'processing' },
        sfx: 'blip',
      });
      steps.push({
        id: 'refresh-issue',
        edge: 'e_api_db',
        reverse: true,
        kind: 'TOKEN',
        duration: 950,
        packetLabel: 'new JWT',
        title: { vi: 'Phát token mới', en: 'Issue a fresh token' },
        detail: {
          vi: store === 'cookie'
            ? 'Token mới có exp mới, được đặt lại vào cookie HttpOnly bằng Set-Cookie. Người dùng không thấy gì — phiên tự lành.'
            : 'Token mới có exp mới, trả trong thân JSON; frontend ghi đè vào localStorage. Người dùng không thấy gì — phiên tự lành (nhưng token vẫn đọc được bởi mọi script trên trang).',
          en: store === 'cookie'
            ? 'The new token carries a fresh exp and is set again in the HttpOnly cookie via Set-Cookie. The user notices nothing — the session heals itself.'
            : 'The new token carries a fresh exp and comes back in the JSON body; the frontend overwrites localStorage. The user notices nothing — the session heals (but the token stays readable by every script on the page).',
        },
        payload: { ...JWT_PAYLOAD, iat: 1753776100, exp: 1753862500 },
        nodeStates: { db: 'idle', api: 'success' },
        sfx: 'lock',
      });
      steps.push({
        id: 'refresh-res',
        edge: 'e_client_api',
        reverse: true,
        kind: 'TOKEN',
        duration: 950,
        status: 200,
        packetLabel: store === 'cookie' ? 'Set-Cookie (mới)' : '200 + token mới',
        title: { vi: 'Phản hồi refresh về trình duyệt', en: 'The refresh response reaches the browser' },
        detail: {
          vi: store === 'cookie'
            ? 'Trước: cookie chứa token đã hết hạn. Sau: Set-Cookie ghi đè bằng token mới (cùng tên, cùng Path) — JavaScript không cần và không thể đọc nó.'
            : 'Trước: localStorage giữ token đã hết hạn. Sau: thân JSON mang token mới, frontend tự ghi đè vào localStorage.',
          en: store === 'cookie'
            ? 'Before: the cookie held the expired token. After: Set-Cookie overwrites it with the new token (same name, same Path) — JavaScript neither needs nor can read it.'
            : 'Before: localStorage held the expired token. After: the JSON body carries the new token and the frontend overwrites localStorage itself.',
        },
        headers: store === 'cookie' ? { 'Set-Cookie': 'backend_token=eyJ…(mới); HttpOnly; Secure; SameSite=Lax; Path=/' } : { 'Content-Type': 'application/json' },
        payload: store === 'cookie' ? { ok: true } : { token: 'eyJ…(mới)' },
        nodeStates: { api: 'idle', client: 'success' },
        sfx: 'success',
      });
      steps.push({
        id: 'replay',
        edge: 'e_client_protected',
        kind: 'GET',
        duration: 1100,
        packetLabel: 'GET /me (retry)',
        headers: store === 'cookie' ? { Cookie: 'backend_token=eyJ…(mới)' } : { Authorization: 'Bearer eyJ…(mới)' },
        title: { vi: 'Phát lại request gốc', en: 'Replay the original request' },
        detail: {
          vi: store === 'cookie'
            ? 'Interceptor gửi lại đúng request ban đầu; trình duyệt tự đính cookie mới. Từ góc nhìn component React, lời gọi API chỉ đơn giản là… thành công.'
            : 'Interceptor gửi lại đúng request ban đầu với header Authorization chứa token mới. Từ góc nhìn component React, lời gọi API chỉ đơn giản là… thành công.',
          en: store === 'cookie'
            ? 'The interceptor resends the original request; the browser attaches the new cookie. From the React component’s view, the API call simply… succeeded.'
            : 'The interceptor resends the original request with an Authorization header carrying the new token. From the React component’s view, the API call simply… succeeded.',
        },
        nodeStates: { client: 'active', protected: 'processing' },
        sfx: 'swoosh',
      });
      steps.push({
        id: 'replay-ok',
        edge: 'e_client_protected',
        reverse: true,
        kind: 'RESPONSE',
        duration: 1000,
        status: 200,
        packetLabel: '200 OK',
        title: { vi: 'Phiên tự lành — 200 OK', en: 'Session healed — 200 OK' },
        detail: {
          vi: 'Chuỗi 401 → refresh → retry thường chỉ thêm vài trăm mili giây (con số minh hoạ) và người dùng không thấy gì. Lưu ý: chỉ phát lại tự động những request AN TOÀN để lặp (GET, hoặc POST có Idempotency-Key) — xem kịch bản Spam click.',
          en: 'The 401 → refresh → retry chain usually adds a few hundred milliseconds (illustrative) and the user notices nothing. Note: only auto-replay requests that are SAFE to repeat (GET, or POST with an Idempotency-Key) — see the Double-submit scenario.',
        },
        payload: { id: 1, email: 'cuong@cuongthai.com', role: 'ADMIN', isPro: true },
        nodeStates: { client: 'success', protected: 'success' },
        sfx: 'success',
      });
      return steps;
    }

    /* ── Đăng nhập ─────────────────────────────────────────────── */
    steps.push({
      id: 'login',
      edge: 'e_client_api',
      kind: 'POST',
      duration: 1200,
      latencyMs: 24,
      packetLabel: 'POST /auth/login',
      title: { vi: 'Gửi thông tin đăng nhập', en: 'Submit the credentials' },
      detail: {
        vi: 'Mật khẩu rời máy người dùng dưới dạng plaintext BÊN TRONG đường hầm TLS. Đây là lý do HTTPS không phải tuỳ chọn: trên HTTP, mật khẩu này ai cũng đọc được. Và tuyệt đối không bao giờ ghi thân request này vào log.',
        en: 'The password leaves the device in plaintext INSIDE the TLS tunnel. That is why HTTPS is not optional: over plain HTTP anyone could read it. And never, ever log this request body.',
      },
      payload: { email: 'cuong@cuongthai.com', password: '••••••••••' },
      headers: { 'Content-Type': 'application/json' },
      nodeStates: { client: 'active', api: 'processing' },
      sfx: 'swoosh',
    });

    steps.push({
      id: 'find-user',
      edge: 'e_api_db',
      kind: 'QUERY',
      duration: 1000,
      latencyMs: 7,
      packetLabel: 'SELECT user',
      title: { vi: 'Tìm người dùng theo email', en: 'Look the user up by email' },
      detail: {
        vi: 'Chỉ lấy về passwordHash — mật khẩu gốc KHÔNG bao giờ tồn tại trong CSDL. Nếu email không có, hệ thống vẫn nên chạy một phép so sánh bcrypt giả để thời gian phản hồi không tiết lộ email nào đã đăng ký (chống tấn công dò thời gian).',
        en: 'Only the passwordHash comes back — the raw password never exists in the database. If the email is unknown the system should still run a dummy bcrypt compare so response timing does not reveal which emails are registered (timing-attack defence).',
      },
      payload: { sql: 'SELECT id, email, password_hash, role FROM users WHERE email = $1' },
      nodeStates: { db: 'processing' },
      sfx: 'blip',
    });

    steps.push({
      id: 'row',
      edge: 'e_api_db',
      reverse: true,
      kind: 'RESPONSE',
      duration: 900,
      packetLabel: 'user row',
      title: { vi: 'Nhận bản ghi người dùng', en: 'Receive the user row' },
      detail: {
        vi: 'passwordHash có dạng $2b$12$… — 12 là “cost factor”: bcrypt chạy 2¹² vòng của bước khoá tốn kém (expensive key setup), nên mỗi lần thử tốn thời gian có chủ đích (~200ms là con số minh hoạ, tuỳ máy). Điều này làm chậm việc DÒ NGOẠI TUYẾN khi CSDL bị lộ: kẻ tấn công phải băm thử từng mật khẩu đoán, rất tốn kém với mật khẩu mạnh — nhưng mật khẩu YẾU/phổ biến vẫn bị đoán ra. bcrypt cũng chỉ dùng 72 byte đầu của mật khẩu. OWASP Password Storage Cheat Sheet hiện ưu tiên Argon2id, bcrypt (cost ≥ 10) vẫn chấp nhận được cho hệ thống cũ.',
        en: 'passwordHash looks like $2b$12$… — 12 is the “cost factor”: bcrypt runs 2¹² rounds of its expensive key setup, so each guess deliberately costs time (~200ms is illustrative, hardware-dependent). This slows OFFLINE GUESSING after a database leak: an attacker must hash each guess, which is very costly for strong passwords — but WEAK/common passwords are still found. bcrypt also only uses the first 72 bytes of the password. The OWASP Password Storage Cheat Sheet currently prefers Argon2id; bcrypt (cost ≥ 10) remains acceptable for legacy systems.',
      },
      payload: { id: 1, email: 'cuong@cuongthai.com', password_hash: '$2b$12$Kx9…', role: 'ADMIN' },
      nodeStates: { db: 'success', api: 'processing' },
      sfx: 'blip',
    });

    steps.push({
      id: 'to-auth',
      edge: 'e_api_auth',
      kind: 'INTERNAL',
      duration: 900,
      packetLabel: 'bcrypt.compare',
      title: { vi: 'So khớp mật khẩu bằng bcrypt', en: 'Compare the password with bcrypt' },
      detail: {
        vi: 'bcrypt.compare băm lại mật khẩu vừa nhập với ĐÚNG salt và cost lấy từ hash đã lưu, rồi so sánh. Không có phép “giải mã” — hàm băm là một chiều. Vì vậy rò rỉ CSDL không TỰ ĐỘNG đồng nghĩa với rò rỉ mật khẩu; nhưng kẻ có hash vẫn có thể dò ngoại tuyến, và mật khẩu yếu hoặc dùng lại ở nơi khác vẫn nguy hiểm. Rò rỉ vẫn phải xử lý như sự cố: buộc đổi mật khẩu, thu hồi phiên.',
        en: 'bcrypt.compare re-hashes the submitted password with the SAME salt and cost taken from the stored hash, then compares. There is no “decryption” — hashing is one-way. So a database leak does not AUTOMATICALLY mean leaked passwords; but whoever holds the hashes can still guess offline, and weak or reused passwords remain at risk. A leak must still be handled as an incident: force resets, revoke sessions.',
      },
      nodeStates: { auth: 'processing' },
      sfx: 'click',
    });

    if (outcome === 'wrong') {
      steps.push({
        id: 'bcrypt-fail',
        at: 'auth',
        kind: 'ERROR',
        duration: 1200,
        latencyMs: 214,
        status: 401,
        title: { vi: 'Mật khẩu KHÔNG khớp', en: 'Password does NOT match' },
        detail: {
          vi: 'Thông báo trả về phải chung chung: "Email hoặc mật khẩu không đúng". Nói rõ "sai mật khẩu" là vô tình xác nhận email đó có tồn tại — món quà miễn phí cho kẻ dò tài khoản. Đây cũng là lúc tăng bộ đếm chống dò mật khẩu (rate limit theo IP + theo tài khoản).',
          en: 'The message must stay generic: "Invalid email or password". Saying "wrong password" confirms the email exists — a free gift to anyone enumerating accounts. This is also where the brute-force counter increments (rate limit by IP and by account).',
        },
        payload: { error: 'InvalidCredentials', message: 'Email hoặc mật khẩu không đúng' },
        nodeStates: { auth: 'error' },
        sfx: 'error',
        log: { vi: 'login failed · email=cuong@… · attempt 3/5 · ip=113.161.44.9', en: 'login failed · email=cuong@… · attempt 3/5 · ip=113.161.44.9' },
        teachingNote: {
          vi: 'Chú ý độ trễ 214ms: đó là bcrypt cố tình chậm. Đừng "tối ưu" con số này xuống.',
          en: 'Note the 214ms: that is bcrypt being slow on purpose. Do not "optimise" it away.',
        },
      });
      steps.push({
        id: 'wrong-back',
        edge: 'e_api_auth',
        reverse: true,
        kind: 'ERROR',
        duration: 850,
        status: 401,
        title: { vi: 'Trả lỗi về tầng API', en: 'Error bubbles back to the API layer' },
        detail: {
          vi: 'Không phát token, không đặt cookie, không tạo phiên. Trạng thái hệ thống không thay đổi gì ngoài một dòng log và một bộ đếm.',
          en: 'No token issued, no cookie set, no session created. Nothing in the system changed except a log line and a counter.',
        },
        nodeStates: { auth: 'idle', api: 'error' },
        sfx: 'buzz',
      });
      steps.push({
        id: 'wrong-client',
        edge: 'e_client_api',
        reverse: true,
        kind: 'ERROR',
        duration: 1000,
        status: 401,
        packetLabel: '401',
        title: { vi: 'Form hiện lỗi', en: 'The form shows the error' },
        detail: {
          vi: 'Chống dò mật khẩu là CHÍNH SÁCH, không có con số chuẩn: ví dụ sau vài lần sai thì làm chậm dần (1 phút, 2 phút, 4 phút…), giới hạn theo cả tài khoản lẫn IP, thêm CAPTCHA hoặc MFA (OWASP Authentication Cheat Sheet). Khoá cứng là con dao hai lưỡi: kẻ xấu có thể cố tình nhập sai để khoá tài khoản người khác; còn chỉ giới hạn theo IP thì không chặn được dò phân tán từ nhiều IP.',
          en: 'Brute-force protection is a POLICY, there is no standard number: e.g. after a few failures slow down progressively (1 min, 2 min, 4 min…), limit per account as well as per IP, add CAPTCHA or MFA (OWASP Authentication Cheat Sheet). A hard lock is double-edged: an attacker can deliberately fail logins to lock someone out; while per-IP limits alone do not stop attempts spread over many IPs.',
        },
        payload: { error: 'InvalidCredentials', message: 'Email hoặc mật khẩu không đúng' },
        nodeStates: { api: 'idle', client: 'error' },
        sfx: 'error',
      });
      return steps;
    }

    /* ── Đăng nhập thành công ──────────────────────────────────── */
    steps.push({
      id: 'sign',
      at: 'auth',
      kind: 'TOKEN',
      duration: 1300,
      latencyMs: 208,
      title: { vi: 'Mật khẩu khớp — ký JWT', en: 'Password matches — sign the JWT' },
      detail: {
        vi: 'Token (JWS dạng compact) gồm ba phần ngăn bởi dấu chấm: header (thuật toán), payload (claims), signature. Payload chỉ ENCODE base64url, KHÔNG mã hoá — ai cũng đọc được, đừng nhét dữ liệu nhạy cảm. Chữ ký chỉ chứng minh nội dung chưa bị sửa. Khi XÁC MINH (RFC 8725 — JWT Best Current Practices), server phải: cố định thuật toán cho phép (vd. chỉ HS256, từ chối `alg: none` và nhầm lẫn HS/RS), dùng đúng khoá, kiểm `exp`/`nbf`, và kiểm `iss`/`aud` nếu có nhiều bên phát/nhận token. Khoá HS256 phải là bí mật dài, ngẫu nhiên.',
        en: 'The token (compact JWS) has three dot-separated parts: header (algorithm), payload (claims), signature. The payload is only base64url ENCODED, NOT encrypted — anyone can read it; keep sensitive data out. The signature only proves the content was not altered. When VERIFYING (RFC 8725 — JWT Best Current Practices), the server must: pin the allowed algorithm (e.g. only HS256, reject `alg: none` and HS/RS confusion), use the right key, check `exp`/`nbf`, and check `iss`/`aud` when several parties issue/consume tokens. An HS256 key must be a long random secret.',
      },
      payload: JWT_PAYLOAD,
      // Tắt đèn Users DB ngay tại đây. Từ bước này trở đi bài giảng khẳng
      // định "không còn truy vấn CSDL nào nữa" — để node CSDL còn sáng là
      // hình ảnh nói ngược lại lời giảng.
      nodeStates: { auth: 'success', db: 'idle' },
      sfx: 'lock',
      teachingNote: {
        vi: 'Mở jwt.io dán token vào cho học viên thấy tận mắt payload đọc được — khoảnh khắc "à hoá ra thế" mạnh nhất của cả buổi.',
        en: 'Paste the token into jwt.io live so learners see the readable payload — the strongest "oh!" moment of the whole session.',
      },
    });

    steps.push({
      id: 'token-back',
      edge: 'e_api_auth',
      reverse: true,
      kind: 'TOKEN',
      duration: 900,
      packetLabel: 'JWT',
      title: { vi: 'Token về tầng API', en: 'Token returns to the API layer' },
      detail: {
        vi: 'Thời hạn ngắn (15 phút đến 24 giờ) là đánh đổi: token càng sống lâu, cửa sổ nguy hiểm khi bị đánh cắp càng rộng; càng ngắn thì càng phải refresh nhiều.',
        en: 'A short lifetime (15 minutes to 24 hours) is the trade-off: the longer a token lives, the wider the damage window if stolen; the shorter it lives, the more often you refresh.',
      },
      nodeStates: { auth: 'idle', api: 'success' },
      sfx: 'blip',
    });

    steps.push({
      id: 'set-cookie',
      edge: 'e_client_api',
      reverse: true,
      kind: 'TOKEN',
      duration: 1150,
      status: 200,
      packetLabel: store === 'cookie' ? 'Set-Cookie' : '200 + token',
      title: {
        vi: store === 'cookie' ? 'Đặt cookie httpOnly' : 'Trả token trong thân JSON',
        en: store === 'cookie' ? 'Set an httpOnly cookie' : 'Return the token in the JSON body',
      },
      detail: {
        vi:
          store === 'cookie'
            ? 'HttpOnly nghĩa là JavaScript (document.cookie) KHÔNG đọc được cookie — XSS không ĐÁNH CẮP được token. Nhưng XSS vẫn nguy hiểm: script độc chạy ngay trên trang vẫn GỬI request thay người dùng (trình duyệt tự đính cookie). Secure: chỉ gửi qua HTTPS. SameSite=Lax: không gửi cookie ở request cross-site kiểu POST/iframe/fetch, nhưng VẪN gửi khi người dùng bấm link điều hướng cấp cao (GET) — nên GET không được đổi trạng thái; nó giảm nhiều CSRF nhưng không thay hẳn token CSRF/kiểm Origin cho thao tác nhạy cảm (MDN Set-Cookie). Với SPA và API cùng site, đây là lựa chọn mặc định hợp lý.'
            : 'Lưu ở localStorage nghĩa là BẤT KỲ đoạn JavaScript nào trên trang cũng đọc được token — kể cả script của thư viện quảng cáo bị chèn mã độc. Một lỗ hổng XSS duy nhất là mất toàn bộ phiên đăng nhập. Chỉ nên dùng khi thực sự không có cookie (ví dụ app native gọi API khác domain).',
        en:
          store === 'cookie'
            ? 'HttpOnly means JavaScript (document.cookie) cannot read the cookie — XSS cannot STEAL the token. But XSS is still dangerous: a malicious script on the page can still SEND requests as the user (the browser attaches the cookie). Secure: sent over HTTPS only. SameSite=Lax: not sent on cross-site POST/iframe/fetch, but STILL sent on top-level link navigations (GET) — so GET must not change state; it reduces much CSRF but does not fully replace CSRF tokens/Origin checks for sensitive actions (MDN Set-Cookie). For a same-site SPA and API, this is a sensible default.'
            : 'localStorage means ANY JavaScript on the page can read the token — including a compromised third-party ad script. A single XSS hole costs you every session. Only reach for it when cookies genuinely are not available (a native app hitting a cross-origin API).',
      },
      headers:
        store === 'cookie'
          ? { 'Set-Cookie': 'backend_token=eyJ…; HttpOnly; Secure; SameSite=Lax; Max-Age=604800; Path=/' }
          : { 'Content-Type': 'application/json' },
      payload: store === 'cookie' ? { user: { id: 1, email: 'cuong@cuongthai.com', role: 'ADMIN' } } : { token: 'eyJhbGciOiJIUzI1NiIs…', user: { id: 1, role: 'ADMIN' } },
      nodeStates: { api: 'idle', client: 'success' },
      sfx: 'success',
      teachingNote:
        store === 'localStorage'
          ? { vi: 'Đây là điểm dừng để giảng XSS: mở console gõ localStorage.getItem("token") cho học viên thấy token hiện ra ngay.', en: 'Pause here for XSS: open the console, run localStorage.getItem("token") and let learners watch it print.' }
          : undefined,
    });

    steps.push({
      id: 'protected-call',
      edge: 'e_client_protected',
      kind: 'GET',
      duration: 1200,
      latencyMs: 26,
      packetLabel: 'GET /me',
      title: { vi: 'Gọi route được bảo vệ', en: 'Call a protected route' },
      detail: {
        vi:
          store === 'cookie'
            ? 'Trình duyệt TỰ đính cookie khi request khớp ĐIỀU KIỆN của cookie: Domain/host, Path, chưa hết hạn (Max-Age/Expires), Secure ⇒ chỉ HTTPS, SameSite cho phép trong ngữ cảnh đó; với fetch/axios gọi khác origin còn cần `credentials: \'include\'`/`withCredentials` VÀ server trả CORS `Access-Control-Allow-Credentials`. Tiện lợi “tự đính” chính là lý do CSRF tồn tại, và lý do cần SameSite.'
            : 'Frontend phải tự gắn header Authorization: Bearer <token> ở mỗi lần gọi, thường thông qua một axios interceptor dùng chung.',
        en:
          store === 'cookie'
            ? 'The browser attaches the cookie automatically when the request MATCHES the cookie’s conditions: Domain/host, Path, not expired (Max-Age/Expires), Secure ⇒ HTTPS only, SameSite allows it in that context; cross-origin fetch/axios also needs `credentials: \'include\'`/`withCredentials` AND a CORS `Access-Control-Allow-Credentials` response. That “automatic” convenience is why CSRF exists, and why SameSite matters.'
            : 'The frontend must attach Authorization: Bearer <token> itself on every call, usually through one shared axios interceptor.',
      },
      headers: store === 'cookie' ? { Cookie: 'backend_token=eyJ…' } : { Authorization: 'Bearer eyJ…' },
      nodeStates: { client: 'active', protected: 'processing' },
      sfx: 'swoosh',
    });

    steps.push({
      id: 'verify',
      at: 'protected',
      kind: 'TOKEN',
      duration: 1100,
      latencyMs: 1,
      title: { vi: 'Xác minh chữ ký — 0 lần truy vấn CSDL', en: 'Verify the signature — 0 database queries' },
      detail: {
        vi: 'Nhìn sơ đồ: bước này KHÔNG có mũi tên xuống CSDL người dùng. Server kiểm chữ ký bằng khoá + kiểm thuật toán/`exp` (khoảng 0,1ms, con số minh hoạ). Đó là ý nghĩa của “stateless” và lý do JWT dễ mở rộng ngang. Cái giá: KHÔNG thu hồi được token trước hạn nếu chỉ kiểm chữ ký — đăng xuất, bị khoá tài khoản hay đổi mật khẩu đều không làm token cũ chết. Muốn thu hồi phải thêm trạng thái: thời hạn ngắn + refresh có kiểm CSDL, danh sách chặn theo `jti`, hoặc số phiên bản token lưu trong CSDL (đánh đổi lại một lần truy vấn).',
        en: 'Look at the diagram: this step has NO arrow down to the users database. The server checks the signature with the key plus the algorithm/`exp` (about 0.1ms, illustrative). That is what “stateless” means and why JWT scales horizontally. The price: a token CANNOT be revoked before expiry if you only check the signature — logout, account lock or password change do not kill old tokens. Revocation needs state: short lifetimes + a refresh that re-checks the DB, a `jti` denylist, or a token version stored in the DB (trading back one query).',
      },
      payload: JWT_PAYLOAD,
      nodeStates: { protected: 'success' },
      sfx: 'lock',
      log: { vi: 'verify ok · alg=HS256 · sub=1 · role=ADMIN · 0.11ms', en: 'verify ok · alg=HS256 · sub=1 · role=ADMIN · 0.11ms' },
    });

    steps.push({
      id: 'authorize',
      at: 'protected',
      kind: 'INTERNAL',
      duration: 1000,
      title: { vi: 'Phân quyền — được làm gì?', en: 'Authorisation — what may you do?' },
      detail: {
        vi: 'Xác thực đã xong ("bạn là user id 1"), giờ mới tới phân quyền ("user id 1 có được xoá bài của người khác không?"). Cảnh báo quan trọng: role nằm trong token là ẢNH CHỤP lúc đăng nhập. Nếu admin vừa hạ quyền một người, token cũ của người đó vẫn ghi ADMIN cho tới khi hết hạn — với thao tác nhạy cảm, hãy kiểm quyền lại từ CSDL.',
        en: 'Authentication is done ("you are user 1"); authorisation begins now ("may user 1 delete someone else\'s post?"). Important warning: the role inside the token is a SNAPSHOT taken at login. If an admin just demoted someone, their old token still claims ADMIN until it expires — for sensitive operations, re-check the role against the database.',
      },
      nodeStates: { protected: 'processing' },
      sfx: 'click',
      teachingNote: {
        vi: 'Liên hệ với lỗ hổng IDOR: kiểm "đã đăng nhập chưa" là chưa đủ, phải kiểm "tài nguyên này có phải của bạn không" ở TỪNG thao tác.',
        en: 'Tie this to IDOR: checking "are you logged in" is not enough; every operation must also check "is this resource yours".',
      },
    });

    steps.push({
      id: 'protected-res',
      edge: 'e_client_protected',
      reverse: true,
      kind: 'RESPONSE',
      duration: 1050,
      status: 200,
      packetLabel: '200 OK',
      title: { vi: 'Trả dữ liệu riêng tư', en: 'Return the private data' },
      detail: {
        vi: 'Vòng lặp khép lại. Trong ví dụ này, tới khi token hết hạn các request đều đi đường ngắn: không bcrypt, không CSDL người dùng cho bước XÁC THỰC — nhưng phân quyền theo tài nguyên và thao tác nhạy cảm vẫn có thể cần đọc CSDL (bước trước). Chữ ký hợp lệ chỉ nói token chưa bị sửa và do bên giữ khoá phát; nó không tự chứng minh người cầm là chủ token hay quyền vẫn còn đúng.',
        en: 'The loop closes. In this example, until the token expires requests take the short path: no bcrypt and no user-DB lookup for AUTHENTICATION — but resource-level authorisation and sensitive actions may still read the database (previous step). A valid signature only says the token was not altered and was issued by the key holder; it does not prove the bearer is its owner or that the permissions are still current.',
      },
      payload: { id: 1, email: 'cuong@cuongthai.com', role: 'ADMIN', isPro: true, proUntil: '2027-01-01T00:00:00.000Z' },
      nodeStates: { protected: 'success', client: 'success' },
      sfx: 'success',
    });

    return steps;
  },
};
