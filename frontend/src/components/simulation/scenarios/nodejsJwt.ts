/**
 * Node.js · Bài 8.2 — JWT, refresh token và xoay vòng.
 *
 * Số đo lấy nguyên từ giáo trình (chạy thật trên máy chủ của khoá học):
 *
 *   jwt.sign   10.000 lần = 279 ms → 35.807 lần/giây
 *   jwt.verify 10.000 lần = 383 ms → 26.113 lần/giây  (0,038 ms mỗi lần)
 *   argon2 (bài 8.1)                →     30 lần/giây  (33 ms mỗi lần)
 *   → chênh khoảng 870 lần: đó là TOÀN BỘ lý lẽ của token.
 *
 *   token dài 228 ký tự · access 15 phút · refresh 30 ngày · 256 bit ngẫu nhiên
 *
 * Ba chế độ = ba câu hỏi khác nhau, không phải ba mức độ khó:
 *   anatomy — JWT là gì, và ba đòn tấn công vào nó (decode ≠ verify là đòn
 *             duy nhất thành công, vì nó tấn công người viết code chứ không
 *             tấn công thuật toán).
 *   rotate  — refresh token dùng một lần biến vụ trộm thành sự kiện PHÁT HIỆN
 *             được. Bảng `RefreshSession` là nhân vật chính.
 *   expired — sự cố có thật tháng 7/2026: token 24h, cookie 7 ngày, không có
 *             route refresh ⇒ phiên chết câm trong sáu trên bảy ngày.
 */

import { KeyRound } from 'lucide-react';
import type { ItemTone, PanelOp, PanelSpec } from '../panels';
import type { I18nText, Scenario, ScenarioOptions, SimStep } from '../types';

/* ── Mã nguồn ────────────────────────────────────────────────── */

const ANATOMY_CODE = [
  "jwt.sign({ sub: '1', role: 'USER', tv: 0 }, SECRET, {",
  "  expiresIn: '15m',",
  "  issuer: 'cuongthai-api',",
  "  audience: 'cuongthai-web',",
  '});',
  '',
  '// máy chủ quyết định thuật toán, KHÔNG đọc từ token',
  'jwt.verify(token, SECRET, {',
  "  algorithms: ['HS256'],",
  "  issuer: 'cuongthai-api', audience: 'cuongthai-web',",
  '});',
];

const ROTATE_CODE = [
  '// refresh token KHÔNG phải JWT: 256 bit ngẫu nhiên,',
  '// lưu vào CSDL dưới dạng SHA-256',
  "newRefreshToken = () => crypto.randomBytes(32).toString('base64url');",
  '',
  '// mỗi refresh chỉ dùng ĐƯỢC MỘT LẦN',
  'if (session.usedAt || session.revokedAt) {',
  '  await prisma.refreshSession.updateMany({',
  '    where: { familyId: session.familyId, revokedAt: null },',
  '    data: { revokedAt: new Date() },',
  '  });',
  "  throw new AppError(401, 'REFRESH_REUSE_DETECTED');",
  '}',
];

const EXPIRED_CODE = [
  '# ba thiết lập, tách riêng ra thì cái nào cũng hợp lý',
  'JWT_EXPIRES_IN=24h            # access token chết sau 1 ngày',
  'cookie backend_token: 7 ngày  # cái cookie chở nó sống 1 tuần',
  '/auth/refresh                 # … không tồn tại',
  '',
  '// cách chữa: bắt 401 → refresh MỘT lần → phát lại request',
  'if (err.response?.status === 401 && !cfg._retried) {',
  '  cfg._retried = true;',
  "  await api.post('/auth/refresh');",
  '  return api(cfg);',
  '}',
];

/* ── Bố cục ──────────────────────────────────────────────────── */

const panels = (opts: ScenarioOptions): PanelSpec[] => {
  const mode = opts.mode === 'rotate' || opts.mode === 'expired' ? opts.mode : 'anatomy';

  const code: PanelSpec = {
    id: 'code',
    kind: 'code',
    title: { vi: 'Đoạn mã', en: 'The code' },
    x: 0,
    y: 0,
    w: 452,
    h: 300,
    lines: mode === 'rotate' ? ROTATE_CODE : mode === 'expired' ? EXPIRED_CODE : ANATOMY_CODE,
  };

  const log: PanelSpec = {
    id: 'log',
    kind: 'log',
    title:
      mode === 'expired'
        ? { vi: 'Nhật ký của client', en: "The client's log" }
        : { vi: 'Chạy thật trên máy chủ', en: 'Run for real on the server' },
    file: mode === 'anatomy' ? 'node jwt-lab.js' : 'curl -i',
    x: 0,
    y: 312,
    w: 452,
    h: 248,
    accent: '#38bdf8',
    maxLines: 7,
  };

  if (mode === 'rotate') {
    return [
      code,
      log,
      {
        id: 'db',
        kind: 'table',
        title: { vi: 'Bảng RefreshSession', en: 'The RefreshSession table' },
        hint: { vi: 'một lần đăng nhập = một HỌ token', en: 'one login = one token FAMILY' },
        x: 464,
        y: 0,
        w: 536,
        h: 560,
        accent: '#34d399',
        columns: [
          { key: 'fam', label: 'familyId', flex: 1.1 },
          { key: 'hash', label: 'tokenHash', flex: 1.4 },
          { key: 'used', label: 'used', flex: 0.6, align: 'right' },
          { key: 'rev', label: 'revoked', flex: 0.8, align: 'right' },
        ],
      },
    ];
  }

  if (mode === 'expired') {
    return [
      code,
      log,
      {
        id: 'cost',
        kind: 'chart',
        mode: 'bar',
        title: { vi: 'Hai cái đồng hồ khác nhau (giờ)', en: 'Two different clocks (hours)' },
        hint: { vi: 'không có gì tự giữ chúng khớp nhau', en: 'nothing keeps them in sync for you' },
        x: 464,
        y: 0,
        w: 536,
        h: 300,
        accent: '#f43f5e',
        unit: 'giờ',
        max: 180,
      },
      {
        id: 'db',
        kind: 'table',
        title: { vi: 'Ba thiết lập, mỗi cái đều "hợp lý"', en: 'Three settings, each "reasonable"' },
        x: 464,
        y: 312,
        w: 536,
        h: 248,
        accent: '#f59e0b',
        columns: [
          { key: 'k', label: 'thiết lập', flex: 1.2 },
          { key: 'v', label: 'giá trị', flex: 1.6 },
        ],
      },
    ];
  }

  return [
    code,
    log,
    {
      id: 'db',
      kind: 'table',
      title: { vi: 'Ba phần của một JWT', en: 'The three parts of a JWT' },
      hint: { vi: 'tổng cộng 228 ký tự', en: '228 characters in total' },
      x: 464,
      y: 0,
      w: 536,
      h: 300,
      accent: '#a78bfa',
      columns: [
        { key: 'part', label: 'phần', flex: 0.9 },
        { key: 'val', label: 'nội dung', flex: 2.1 },
      ],
    },
    {
      id: 'cost',
      kind: 'chart',
      mode: 'bar',
      title: { vi: 'Giá một lần kiểm danh tính (ms)', en: 'The price of one identity check (ms)' },
      hint: { vi: 'vì sao token tồn tại, gói gọn trong hai cột', en: 'why tokens exist, in two bars' },
      x: 464,
      y: 312,
      w: 536,
      h: 248,
      accent: '#34d399',
      unit: 'ms',
      max: 36,
    },
  ];
};

/* ── Tiện ích ────────────────────────────────────────────────── */

const lines = (v: number[]): PanelOp => ({ p: 'code', op: 'lines', value: v });
const log = (label: string, tone: 'ok' | 'warn' | 'err' | 'muted' = 'muted'): PanelOp => ({
  p: 'log',
  op: 'push',
  item: { label, tone },
});
interface Row {
  id: string;
  cells: string[];
  tone?: ItemTone;
}

/**
 * Vẽ LẠI trọn bảng.
 *
 * `push` với một `id` đã tồn tại sẽ ĐẺ RA DÒNG THỨ HAI chứ không ghi đè —
 * mà bảng ở đây thay đổi chính GIÁ TRỊ Ô (used f→t, revoked f→t), thứ mà op
 * `tone` không đụng tới được. Nên mỗi lần bảng đổi là dọn sạch rồi đẩy lại
 * toàn bộ: vẫn tất định, và trình vẽ cho dòng cũ mờ đi trong đúng một bước.
 */
const table = (rows: Row[]): PanelOp[] => [
  { p: 'db', op: 'clear' },
  { p: 'db', op: 'push', item: rows.map((r) => ({ id: r.id, label: r.cells[0], cells: r.cells, tone: r.tone })) },
];
const bar = (key: string, value: number, label: string, tone: 'ok' | 'warn' | 'err'): PanelOp => ({
  p: 'cost',
  op: 'value',
  key,
  value,
  label,
  tone,
});

type Push = (id: string, title: I18nText, detail: I18nText, duration: number, ops: PanelOp[], extra?: Partial<SimStep>) => void;

function collector(): { steps: SimStep[]; push: Push } {
  const steps: SimStep[] = [];
  const push: Push = (id, title, detail, duration, ops, extra = {}) => {
    steps.push({ id, title, detail, kind: 'INTERNAL', duration, ops, ...extra });
  };
  return { steps, push };
}

/* ────────────────────────────────────────────────────────────
   A — MỔ MỘT JWT, VÀ BA ĐÒN TẤN CÔNG
   ──────────────────────────────────────────────────────────── */

function buildAnatomy(): SimStep[] {
  const { steps, push } = collector();

  const parts = (header: Row, payload: Row): Row[] => [
    header,
    payload,
    { id: 's', cells: ['signature', 'bSTHNBX71bo7BNN7cx7Rcc7C-nXU5WuI_8Vr-cZld2g'], tone: 'ok' },
  ];
  const HEADER_OK: Row = { id: 'h', cells: ['header', 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9'], tone: 'info' };
  const PAYLOAD_RAW: Row = { id: 'p', cells: ['payload', 'eyJzdWIiOiIxIiwicm9sZSI6IlVTRVIiLCJ0diI6MCwi…'] };
  const PAYLOAD_READ: Row = { id: 'p', cells: ['payload', '{"sub":"1","role":"USER","exp":1785173316}'], tone: 'warn' };

  push(
    'sign',
    { vi: 'Ký một access token — 228 ký tự, ba phần', en: 'Sign an access token — 228 characters, three parts' },
    {
      vi: 'Ví dụ này là JWS ký bằng HS256 (loại JWT phổ biến nhất; JWE là loại JWT được MÃ HOÁ, không bàn ở đây). Header nói thuật toán đã ký. Payload là các claim: ai (sub), tới khi nào (exp)… Signature là HMAC (một MAC dùng khoá bí mật chung) của hai phần trên — nó chứng minh hai phần kia chưa bị sửa và do bên giữ khoá phát; nó KHÔNG chứng minh người cầm token là chủ của nó, hay quyền ghi trong đó còn đúng.',
      en: 'This example is a JWS signed with HS256 (the most common kind of JWT; a JWE is an ENCRYPTED JWT, not covered here). The header names the signing algorithm. The payload holds claims: who (sub), until when (exp)… The signature is an HMAC (a MAC using a shared secret key) over those two parts — it proves they were not altered and were issued by the key holder; it does NOT prove the bearer owns the token, or that the permissions inside are still current.',
    },
    2500,
    [
      lines([1, 2, 3, 4, 5]),
      ...table(parts(HEADER_OK, PAYLOAD_RAW)),
      // Cột argon2 dựng sẵn từ bước đầu: bước cuối chỉ thả cột `jwt.verify`
      // bé xíu vào cạnh nó, và tỉ lệ 870 lần tự hiện ra bằng hình.
      bar('argon2 (8.1)', 33, '33', 'err'),
      log('độ dài toàn token: 228 ký tự'),
    ],
    { sfx: 'click' }
  );

  push(
    'readable',
    { vi: 'Base64url là mã hoá KÝ TỰ, không phải mã hoá bảo mật', en: 'Base64url is character encoding, not encryption' },
    {
      vi: 'Với JWS như ví dụ này, bất kỳ ai cầm token — kể cả trình duyệt, kể cả người đọc log của bạn — đều đọc được mọi claim mà không cần khoá nào. Chữ ký bảo đảm tính TOÀN VẸN, không bảo đảm tính BÍ MẬT (muốn bí mật thì phải dùng JWE hoặc đừng đặt dữ liệu đó vào token). Đừng đặt vào payload thứ bạn không dám in ra màn hình cho người dùng xem.',
      en: 'With a JWS like this one, anyone holding the token — the browser, whoever reads your logs — can read every claim without any key. The signature guarantees INTEGRITY, not SECRECY (for secrecy use JWE, or keep that data out of the token). Never put in the payload anything you would not print on the user’s screen.',
    },
    2800,
    [
      ...table(parts(HEADER_OK, PAYLOAD_READ)),
      log('Buffer.from(payload, "base64url").toString()', 'warn'),
      log('→ {"sub":"1","role":"USER","exp":1785173316}', 'warn'),
    ],
    {
      sfx: 'buzz',
      teachingNote: {
        vi: 'Không số điện thoại, không địa chỉ, không ghi chú nội bộ, không id của người khác.',
        en: 'No phone numbers, no addresses, no internal notes, no other people\'s ids.',
      },
    }
  );

  push(
    'attack1',
    { vi: 'Đòn 1 — sửa payload thành role: ADMIN', en: 'Attack 1 — edit the payload to role: ADMIN' },
    {
      vi: 'Cách thử hiển nhiên: đổi vai trò rồi gắn lại chữ ký cũ. Bị chặn, và đây là phần JWT làm thật sự tốt — chữ ký phủ đúng lên `header.payload`, đổi một byte là chữ ký hỏng, và kẻ tấn công không tính lại được nếu không có khoá bí mật.',
      en: 'The obvious attempt: change the role and reattach the old signature. Blocked — and this is the part JWT genuinely does well. The signature covers `header.payload` exactly, so one changed byte breaks it, and the attacker cannot recompute it without the secret.',
    },
    2600,
    [log('jwt.verify → JsonWebTokenError: invalid signature', 'ok')],
    { sfx: 'lock' }
  );

  push(
    'attack2',
    { vi: 'Đòn 2 — dùng `decode` thay vì `verify`. Đòn này THẮNG.', en: 'Attack 2 — use `decode` instead of `verify`. This one WINS.' },
    {
      vi: '`jwt.decode()` không bao giờ kiểm chữ ký: nó chỉ tách và đọc payload. Đọc để hiển thị hay ghi log thì được, miễn coi dữ liệu đó là CHƯA ĐƯỢC TIN. Sai lầm chết người là DÙNG payload chưa xác minh để quyết định danh tính hay quyền — khi đó ai cũng tự nặn được payload (kể cả header `alg: none`). Lỗi này lặp lại trong dự án thật vì hai hàm nằm cạnh nhau trong cùng một thư viện.',
      en: '`jwt.decode()` never checks the signature: it just splits and reads the payload. Reading it for display or logging is fine, as long as the data is treated as UNTRUSTED. The fatal mistake is USING an unverified payload to decide identity or permissions — then anyone can forge a payload (even with an `alg: none` header). It keeps happening in real projects because the two functions sit side by side in the same library.',
    },
    3000,
    [
      ...table(
        parts({ id: 'h', cells: ['header', '{"alg":"none"} — token tự khai KHÔNG cần chữ ký'], tone: 'err' }, {
          id: 'p',
          cells: ['payload', '{"sub":"1","role":"ADMIN"}'],
          tone: 'err',
        })
      ),
      log('jwt.decode(token giả) → { role: "ADMIN" }  ✗', 'err'),
      log('bộ kiểm TỰ VIẾT tin header.alg → ADMIN, 2 lần', 'err'),
    ],
    {
      sfx: 'error',
      teachingNote: {
        vi: 'Hãy grep `jwt.decode` trong repo của bạn ngay hôm nay.',
        en: 'Go grep your repo for `jwt.decode` today.',
      },
    }
  );

  push(
    'pin',
    { vi: 'Chốt thuật toán: máy chủ quyết định, token không có quyền bỏ phiếu', en: 'Pin the algorithm: the server decides, the token gets no vote' },
    {
      vi: 'Chính sách xác minh do MÁY CHỦ đặt (RFC 8725 §3): chốt thuật toán cho phép (`algorithms: ["HS256"]`), chỉ dùng khoá tin cậy đúng cho thuật toán đó, kiểm `exp`/`nbf`, và `issuer`/`audience` khi có nhiều hệ thống — chặn một token HỢP LỆ do hệ thống khác của bạn phát ra bị đem sang đây dùng lại. Xác minh xong mới tới phân quyền: token hợp lệ không có nghĩa là được làm mọi việc.',
      en: 'The verification policy is set by the SERVER (RFC 8725 §3): pin the allowed algorithm (`algorithms: ["HS256"]`), use only the trusted key meant for that algorithm, check `exp`/`nbf`, and `issuer`/`audience` when several systems exist — stopping a VALID token minted by another of your systems from being replayed here. Authorisation comes after verification: a valid token does not mean permission to do everything.',
    },
    2700,
    [
      lines([8, 9, 10, 11]),
      ...table(
        parts({ id: 'h', cells: ['header', '{"alg":"HS256"} — do MÁY CHỦ chốt'], tone: 'ok' }, PAYLOAD_READ)
      ),
      log('audience sai → jwt audience invalid  ✓', 'ok'),
    ],
    { sfx: 'ping' }
  );

  push(
    'cost',
    { vi: '0,038 ms so với 33 ms — số đo minh hoạ, hai việc khác nhau', en: '0.038 ms versus 33 ms — an illustrative measurement of two different jobs' },
    {
      vi: 'Số đo MỘT lần trên máy chủ của bài (vòng lặp 10.000 lần, không chuẩn hoá warm-up hay môi trường): 26.113 lần `jwt.verify` mỗi giây, so với khoảng 30 lần băm argon2 mỗi giây ở bài 8.1. Hai việc khác bản chất — một bên CỐ TÌNH chậm để chống dò mật khẩu — nên “870 lần” chỉ là minh hoạ độ chênh, không phải phép so sánh chuẩn. Ý chính: trả câu hỏi đắt MỘT lần lúc đăng nhập, rồi trả lời câu rẻ ở các request sau mà không cần tra phiên trong CSDL — đổi lại là khó thu hồi (xem nhánh Xoay vòng); session lưu CSDL thì thu hồi dễ, tốn một lần tra cứu.',
      en: 'A SINGLE measurement on the lesson’s server (a 10,000-iteration loop, no controlled warm-up or environment): 26,113 `jwt.verify` calls per second versus roughly 30 argon2 hashes per second from lesson 8.1. The two jobs differ in kind — one is DELIBERATELY slow to resist password guessing — so “870×” only illustrates the gap, it is not a fair benchmark. The point: pay the expensive question ONCE at login, then answer the cheap one on later requests without a session lookup — at the cost of hard revocation (see the Rotation branch); DB-backed sessions revoke easily for one lookup.',
    },
    2900,
    [
      bar('jwt.verify', 0.038, '0,038', 'ok'),
      log('sign   10.000 lần = 279ms → 35.807/giây'),
      log('verify 10.000 lần = 383ms → 26.113/giây', 'ok'),
    ],
    { sfx: 'success' }
  );

  return steps;
}

/* ────────────────────────────────────────────────────────────
   B — XOAY VÒNG: DÙNG LẠI NGHĨA LÀ BỊ TRỘM
   ──────────────────────────────────────────────────────────── */

function buildRotate(): SimStep[] {
  const { steps, push } = collector();

  // Họ có từ lần ĐĂNG KÝ — nằm đó suốt kịch bản để thấy rõ: thu hồi diễn ra
  // theo HỌ, không theo người dùng, nên thiết bị khác không bị đá ra.
  const SIGNUP: Row = { id: 'r0', cells: ['91accd90', 'f76370bfd058', 'f', 'f'], tone: 'info' };

  push(
    'why',
    { vi: 'Vấn đề: bạn không lấy lại được một JWT đã phát', en: 'The problem: you cannot take back a JWT you issued' },
    {
      vi: 'Một nhân viên bị cho nghỉ. Bạn xoá tài khoản lúc 09:00. Access token của họ ký lúc 08:58, hết hạn 09:13 — nếu máy chủ CHỈ kiểm chữ ký, suốt mười lăm phút nó vẫn hợp lệ, vì bước kiểm không chạm cơ sở dữ liệu. Đó là đặc tính của kiểm cục bộ không trạng thái. Muốn cắt ngay thì phải thêm trạng thái, mỗi cách một giá: danh sách chặn theo `jti`, số phiên bản token trong CSDL, introspection, hoặc đổi khoá (đá văng MỌI người). Bảng RefreshSession bên phải còn TRỐNG là đúng: chưa ai đăng nhập ở bước này.',
      en: 'An employee is let go. You delete the account at 09:00. Their access token was signed at 08:58 and expires at 09:13 — if the server ONLY checks the signature, it stays valid for fifteen minutes, because the check never touches the database. That is the nature of stateless local verification. To cut it off immediately you must add state, each at a cost: a `jti` denylist, a token version in the DB, introspection, or rotating the key (which logs EVERYONE out). The RefreshSession table on the right is EMPTY on purpose: nobody has logged in yet at this step.',
    },
    2700,
    [lines([1, 2, 3]), log('xoá tài khoản 09:00 · token hợp lệ tới 09:13', 'warn')],
    { sfx: 'buzz' }
  );

  push(
    'login',
    { vi: 'Đăng nhập — một họ token mới bắt đầu', en: 'Login — a new token family begins' },
    {
      vi: 'Access token 15 phút: không thu hồi được nếu chỉ kiểm chữ ký, nhưng cửa sổ thiệt hại hẹp. Refresh token 30 ngày trong thiết kế VÍ DỤ này: 256 bit ngẫu nhiên, không phải JWT (opaque), và chỉ chuỗi băm SHA-256 của nó được lưu — rò bảng CSDL thì kẻ trộm có chuỗi băm chứ không có token. Đây là một cách làm hợp lý, không phải cách duy nhất.',
      en: 'A 15-minute access token: not revocable if you only check the signature, but the damage window is narrow. The 30-day refresh token in this EXAMPLE design: 256 random bits, not a JWT (opaque), and only its SHA-256 hash is stored — leak the table and the thief has hashes, not tokens. A reasonable design, not the only one.',
    },
    2800,
    [
      lines([3]),
      ...table([SIGNUP, { id: 'r1', cells: ['9e7d363c', '4eac0fe14bee', 'f', 'f'], tone: 'ok' }]),
      log('POST /auth/login → access(15p) + refresh(30 ngày)', 'ok'),
    ],
    { sfx: 'click' }
  );

  push(
    'rotate',
    { vi: 'Refresh — token cũ bị đánh dấu đã dùng, cặp mới ra đời', en: 'Refresh — the old token is marked used, a new pair is born' },
    {
      vi: 'Mỗi refresh token chỉ dùng được MỘT lần. Đổi xong là `usedAt` được đóng dấu và một dòng mới cùng `familyId` xuất hiện. Hai thao tác này phải NGUYÊN TỬ (một transaction, hoặc `UPDATE … WHERE usedAt IS NULL` rồi kiểm số dòng bị ảnh hưởng) — không thì hai request đồng thời cùng đổi được một token. Đăng nhập tạo họ mới; refresh nối dài họ cũ.',
      en: 'Each refresh token works exactly ONCE. On exchange `usedAt` is stamped and a new row with the same `familyId` appears. These two operations must be ATOMIC (one transaction, or `UPDATE … WHERE usedAt IS NULL` and check the affected row count) — otherwise two concurrent requests could both redeem the same token. Login starts a new family; refresh extends the old one.',
    },
    2800,
    [
      lines([5, 6]),
      ...table([
        SIGNUP,
        { id: 'r1', cells: ['9e7d363c', '4eac0fe14bee', 't', 'f'], tone: 'warn' },
        { id: 'r2', cells: ['9e7d363c', 'e577914aeebb', 'f', 'f'], tone: 'ok' },
      ]),
      log('refresh cũ : RHCbHImxHOB--VPJgYj-5hNf…'),
      log('refresh mới: r5GHhbTjHy50mAxEuVz9No39…  (đã XOAY)', 'ok'),
    ],
    { sfx: 'blip' }
  );

  push(
    'reuse',
    { vi: 'Refresh cũ bị trình LẠI — dấu hiệu bị trộm (hoặc retry/race)', en: 'The old refresh is presented AGAIN — a sign of theft (or a retry/race)' },
    {
      vi: 'Hai bên cùng cầm một token thì bên nào refresh sau sẽ trình ra một token ĐÃ DÙNG RỒI. Máy chủ không phân biệt được ai là kẻ trộm, nên đốt cả họ: mọi dòng còn sống trong `familyId` đó bị thu hồi bằng một câu `UPDATE`. Lưu ý: “dùng lại” không phải lúc nào cũng là trộm — app gửi refresh hai lần do mạng chập chờn, mất phản hồi rồi thử lại, hay hai tab cùng refresh cũng trông y hệt; nhiều hệ thống cho một khoảng ân hạn ngắn hoặc trả lại đúng cặp vừa cấp để tránh đá văng người dùng oan.',
      en: 'If two parties hold the same token, whoever refreshes second presents an ALREADY-USED token. The server cannot tell who the thief is, so it burns the whole family: every live row in that `familyId` is revoked with one `UPDATE`. Note: “reuse” is not always theft — an app sending refresh twice on a flaky network, a lost response followed by a retry, or two tabs refreshing at once look identical; many systems allow a short grace window or return the pair just issued to avoid logging users out unfairly.',
    },
    3000,
    [
      lines([6, 7, 8, 9, 10, 11]),
      ...table([
        SIGNUP,
        { id: 'r1', cells: ['9e7d363c', '4eac0fe14bee', 't', 't'], tone: 'err' },
        { id: 'r2', cells: ['9e7d363c', 'e577914aeebb', 'f', 't'], tone: 'err' },
      ]),
      log('HTTP 401 REFRESH_REUSE_DETECTED (thu hồi 2 phiên)', 'err'),
    ],
    {
      sfx: 'error',
      teachingNote: {
        vi: 'Đọc hai dòng đỏ cùng nhau: token của kẻ trộm VÀ token của nạn nhân đều bị thu hồi.',
        en: 'Read the two red rows together: the thief\'s token AND the victim\'s both get revoked.',
      },
    }
  );

  push(
    'verdict',
    { vi: 'Nạn nhân đăng nhập lại; họ token bị trộm đã chết', en: 'The victim logs in again; the stolen family is dead' },
    {
      vi: 'Người dùng thật đăng nhập lại bằng mật khẩu — thứ kẻ trộm không có. Dòng đầu tiên (một họ khác, từ lần đăng ký) vẫn sống: thu hồi theo HỌ chứ không theo người dùng, nên thiết bị khác không bị đá ra. Giới hạn cần nói thật: việc phát hiện chỉ xảy ra khi token cũ được trình lại; trước đó kẻ trộm có thể đã refresh và dùng phiên, và access token đã cấp vẫn sống tới khi hết hạn. Thu hồi theo họ GIẢM thiệt hại, không bảo đảm không có thiệt hại (RFC 9700 §4.14 — bối cảnh OAuth, ở đây chỉ mượn ý).',
      en: 'The real user signs in again with their password — which the thief lacks. The first row (a different family, from signup) survives: revocation is per FAMILY, not per user, so other devices stay signed in. The honest limit: detection only happens when the old token is presented again; before that the thief may already have refreshed and used the session, and issued access tokens live until they expire. Family revocation REDUCES damage, it does not guarantee none (RFC 9700 §4.14 — OAuth context, borrowed here as an idea).',
    },
    3000,
    [
      lines([]),
      ...table([
        { ...SIGNUP, tone: 'ok' },
        { id: 'r1', cells: ['9e7d363c', '4eac0fe14bee', 't', 't'], tone: 'muted' },
        { id: 'r2', cells: ['9e7d363c', 'e577914aeebb', 'f', 't'], tone: 'muted' },
        { id: 'r3', cells: ['c41f80ab', '5b0a9d2ce133', 'f', 'f'], tone: 'ok' },
      ]),
      log('91accd90 · used=f · revoked=f  ← thiết bị khác còn sống', 'ok'),
      log('người dùng thật đăng nhập lại → họ c41f80ab', 'ok'),
    ],
    { sfx: 'success' }
  );

  return steps;
}

/* ────────────────────────────────────────────────────────────
   C — SỰ CỐ THẬT: PHIÊN CHẾT MÀ KHÔNG BÁO
   ──────────────────────────────────────────────────────────── */

function buildExpired(): SimStep[] {
  const { steps, push } = collector();

  push(
    'settings',
    { vi: 'Ba thiết lập, tách riêng ra thì cái nào cũng hợp lý', en: 'Three settings, each reasonable on its own' },
    {
      vi: 'Access token sống 24 giờ: hợp lý. Cookie chở nó sống 7 ngày: hợp lý. Không có route refresh: chưa ai cần tới. Không có dòng cấu hình nào SAI — chỉ là ba cái đúng đặt cạnh nhau.',
      en: 'The access token lives 24 hours: reasonable. The cookie carrying it lives 7 days: reasonable. No refresh route: nobody needed one yet. Not one line of config is WRONG — they are three right answers placed side by side.',
    },
    2600,
    [
      lines([2, 3, 4]),
      ...table([
        { id: 'a', cells: ['JWT_EXPIRES_IN', '24h'] },
        { id: 'b', cells: ['cookie backend_token', '7 ngày'] },
        { id: 'c', cells: ['/auth/refresh', 'không tồn tại'], tone: 'warn' },
      ]),
      bar('access token', 24, '24h', 'warn'),
      bar('cookie', 168, '168h', 'err'),
    ],
    { sfx: 'click' }
  );

  push(
    'gap',
    { vi: 'Sáu trên bảy ngày nằm trong khe hở', en: 'Six days out of seven fall in the gap' },
    {
      vi: 'Trình duyệt trung thành gửi đi một token mà máy chủ đã coi là hết hạn, và không có cách nào gia hạn. Người dùng thấy một giao diện ĐANG-ĐĂNG-NHẬP mà bấm nút nào cũng hỏng. Đây là sự cố có thật của chính dự án này (ghi trong sổ sự cố của repo, 02/07/2026: JWT_EXPIRES_IN=24h trong khi cookie backend_token sống 7 ngày và chưa có /auth/refresh dùng được).',
      en: 'The browser dutifully sends a token the server already considers expired, with no way to renew it. The user sees a SIGNED-IN interface where every button fails. This is a real incident from this very project (recorded in the repo’s incident log, 2 July 2026: JWT_EXPIRES_IN=24h while the backend_token cookie lived 7 days and no working /auth/refresh existed).',
    },
    2900,
    [
      ...table([
        { id: 'a', cells: ['JWT_EXPIRES_IN', '24h — token chết ở đây'], tone: 'err' },
        { id: 'b', cells: ['cookie backend_token', '7 ngày — trình duyệt vẫn gửi'], tone: 'err' },
        { id: 'c', cells: ['/auth/refresh', 'không tồn tại → không gia hạn được'], tone: 'err' },
      ]),
      bar('khe hở', 144, '144h', 'err'),
      log('ngay sau đăng nhập : HTTP 200'),
      log('sau 4 giây         : HTTP 401 TOKEN_EXPIRED', 'err'),
      log('cookie vẫn còn nguyên trong máy: 1', 'warn'),
    ],
    {
      sfx: 'error',
      teachingNote: {
        vi: 'Tuổi thọ token và tuổi thọ cookie là HAI cái đồng hồ, không có gì tự giữ chúng khớp.',
        en: 'Token lifetime and cookie lifetime are TWO clocks; nothing keeps them in sync for you.',
      },
    }
  );

  push(
    'fix',
    { vi: 'Cách chữa: bắt 401 → refresh MỘT lần → phát lại request', en: 'The fix: catch the 401 → refresh ONCE → replay the request' },
    {
      vi: 'Cách dự án chọn: thêm refresh. Chữ “một lần” là quan trọng — mỗi request chỉ thử refresh một lần, chỉ với 401 do HẾT HẠN (chữ ký sai, tài khoản bị khoá thì refresh vô ích), và chính lời gọi refresh nằm ngoài vòng bắt 401. Nhiều request cùng 401 thì dùng chung một lượt refresh. Refresh cần bằng chứng RIÊNG (refresh token trong cookie HttpOnly, Secure, SameSite, Path hẹp), không phải access token đã hết hạn. Chỉ tự phát lại request an toàn/idempotent. Refresh cũng hỏng thì mới đăng xuất thật.',
      en: 'The project’s choice: add refresh. “Once” matters — each request tries refresh only once, only for an EXPIRED 401 (a bad signature or locked account makes refresh pointless), and the refresh call itself sits outside the 401 handler. Concurrent 401s share one refresh. Refresh needs its OWN proof (a refresh token in an HttpOnly, Secure, SameSite, narrow-Path cookie), not the expired access token. Only auto-replay safe/idempotent requests. Only if refresh also fails do you really log out.',
    },
    2900,
    [
      lines([6, 7, 8, 9, 10, 11]),
      ...table([
        { id: 'a', cells: ['JWT_EXPIRES_IN', '15m — cố tình ngắn'], tone: 'ok' },
        { id: 'b', cells: ['refresh token', '30 ngày — thu hồi được'], tone: 'ok' },
        { id: 'c', cells: ['/auth/refresh', 'POST — bắc cầu qua khe hở'], tone: 'ok' },
      ]),
      log('401 → POST /auth/refresh → phát lại: HTTP 200', 'ok'),
    ],
    { sfx: 'success' }
  );

  push(
    'rule',
    { vi: 'Bài học: hai đồng hồ phải được xử lý có chủ đích', en: 'The lesson: the two clocks must be handled deliberately' },
    {
      vi: 'Hai đồng hồ lệch nhau mà không ai xử lý là một phiên chết không báo — loại lỗi tệ nhất, vì cả người dùng lẫn giám sát đều không thấy gì bất thường. Có nhiều cách chữa, mỗi cách một đánh đổi: cho hai hạn bằng nhau; khi nhận 401 thì xoá trạng thái đăng nhập và mời đăng nhập lại; hoặc thêm route refresh bắc qua khoảng chênh (phức tạp hơn, cần bảo vệ refresh token).',
      en: 'Two mismatched clocks that nobody handles make a session die silently — the worst kind of bug, because neither users nor monitoring see anything odd. There are several fixes, each a trade-off: make the lifetimes equal; on a 401 clear the signed-in state and ask the user to sign in again; or add a refresh route bridging the gap (more complex, and the refresh token must be protected).',
    },
    2800,
    [lines([]), bar('access + refresh', 168, '168h', 'ok')],
    { sfx: 'lock' }
  );

  return steps;
}

/* ── Kịch bản ────────────────────────────────────────────────── */

export const nodejsJwtScenario: Scenario = {
  id: 'nodejs-jwt-refresh',
  name: { vi: 'JWT, refresh token và xoay vòng', en: 'JWT, refresh tokens and rotation' },
  tagline: {
    vi: 'Kiểm một JWT (số đo minh hoạ ~0,038 ms) không cần tra phiên trong CSDL — rẻ hơn hẳn băm mật khẩu. Cái giá: chỉ kiểm chữ ký thì không thu hồi được nó trước hạn. Access ngắn cộng refresh xoay vòng biến một vụ trộm token thành sự kiện PHÁT HIỆN được.',
    en: 'Verifying a JWT (illustrative ~0.038 ms) needs no session lookup — far cheaper than hashing a password. The price: with a signature check alone you cannot revoke it early. A short access token plus a rotating refresh turns a stolen token into a DETECTABLE event.',
  },
  icon: KeyRound,
  accent: '#a78bfa',
  group: 'nodejs',
  lesson: {
    course: 'nodejs',
    code: '8.2',
    slug: 'nodejs-8-2-jwt-access-refresh',
    title: { vi: 'JWT, refresh token và xoay vòng', en: 'JWT, refresh tokens and rotation' },
  },
  keywords: ['jwt', 'jws', 'hs256', 'refresh token', 'xoay vong', 'rotation', 'reuse detection', 'decode', 'verify', 'thu hoi', 'revoke'],
  references: [
    { title: 'RFC 7519 — JSON Web Token (JWT)', url: 'https://www.rfc-editor.org/rfc/rfc7519.html', kind: 'official' },
    { title: 'RFC 8725 — JWT Best Current Practices (§3 thuật toán, issuer, audience)', url: 'https://www.rfc-editor.org/rfc/rfc8725.html', kind: 'official' },
    { title: 'RFC 9700 — OAuth 2.0 Security BCP, §4.14 Refresh Token Protection', url: 'https://www.rfc-editor.org/rfc/rfc9700.html#name-refresh-token-protection', kind: 'official', note: { vi: 'Bối cảnh OAuth; mô hình trong bài không phải OAuth.', en: 'OAuth context; the lesson’s model is not OAuth.' } },
    { title: 'OWASP JSON Web Token Cheat Sheet (Java, áp dụng chung)', url: 'https://cheatsheetseries.owasp.org/cheatsheets/JSON_Web_Token_for_Java_Cheat_Sheet.html', kind: 'learn' },
    { title: 'jsonwebtoken (npm) — verify vs decode', url: 'https://github.com/auth0/node-jsonwebtoken#readme', kind: 'official' },
  ],
  nodes: [],
  edges: [],
  panels,
  options: [
    {
      id: 'mode',
      label: { vi: 'Xem gì', en: 'What to watch' },
      defaultValue: 'anatomy',
      choices: [
        {
          value: 'anatomy',
          label: 'Mổ token',
          fullLabel: 'Ba phần, ba đòn tấn công — decode ≠ verify',
          color: '#a78bfa',
          hint: { vi: 'đòn duy nhất thắng là đòn nhắm vào người viết code', en: 'the only winning attack targets the developer' },
        },
        {
          value: 'rotate',
          label: 'Xoay vòng',
          fullLabel: 'Refresh dùng một lần + thu hồi cả họ',
          color: '#34d399',
          hint: { vi: 'dùng lại thường là dấu hiệu bị trộm — phát hiện được', en: 'reuse usually signals theft — and it is detectable' },
        },
        {
          value: 'expired',
          label: 'Sự cố thật',
          fullLabel: 'Token 24h, cookie 7 ngày, không có refresh',
          color: '#f43f5e',
          hint: { vi: 'phiên chết câm suốt 6/7 ngày', en: 'the session dies silently for 6 days out of 7' },
        },
      ],
    },
  ],
  build: (opts: ScenarioOptions): SimStep[] =>
    opts.mode === 'rotate' ? buildRotate() : opts.mode === 'expired' ? buildExpired() : buildAnatomy(),
};
