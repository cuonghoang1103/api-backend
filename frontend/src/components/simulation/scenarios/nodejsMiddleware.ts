/**
 * Node.js · Bài 5.3 — Middleware: sợi dây chuyền mọi request đi qua.
 *
 * Bài giảng nói một câu đáng để dựng hẳn một kịch bản: middleware có ĐÚNG BA
 * cách kết thúc hợp lệ — gọi `next()`, tự trả lời, hoặc `next(err)` — và một
 * cách thứ tư BẤT HỢP PHÁP là không làm gì cả. Cách thứ tư mới là thứ khó
 * thấy nhất khi đọc mã, vì một dòng `next()` thiếu thì trông hệt như không
 * có gì sai.
 *
 * Ba biến thể ứng với ba kết cục, chạy trên cùng một dây chuyền để người xem
 * so sánh được: đường đi đổi, còn danh sách middleware thì không.
 */

import { Link2 } from 'lucide-react';
import type { ItemTone, PanelOp, PanelSpec } from '../panels';
import type { I18nText, Scenario, ScenarioOptions, SimStep } from '../types';

/* ── Mã nguồn ────────────────────────────────────────────────── */

const OK_CODE = [
  "app.use((req, res, next) => { log('1. logger'); next(); });",
  "app.use(express.json());",
  "app.use('/api', (req, res, next) => {",
  "  log('2. /api/*');",
  '  req.user = verify(req);  // giả định: { id: 7 }',
  '  next();',
  '});',
  '',
  "app.get('/api/notes',",
  "  (req, res, next) => { log('3. route-level'); next(); },",
  "  (req, res) => { log('4. handler'); res.json({ ok: true }); });",
  '',
  "app.use((req, res, next) => { log('X. sau routes'); next(); });",
  'app.use(notFound);',
  'app.use(errorHandler);   // BỐN tham số',
];

const HANG_CODE = [
  "app.use((req, res, next) => { log('1. logger'); next(); });",
  "app.use(express.json());",
  '',
  "app.use('/api', (req, res, next) => {",
  "  log('2. /api/* — kiểm tra gì đó…');",
  '  // ⚠️ quên next() — không lỗi, không cảnh báo',
  '});',
  '',
  "app.get('/api/notes', (req, res) => res.json({ ok: true }));",
];

const ERR_CODE = [
  "app.use((req, res, next) => { log('1. logger'); next(); });",
  "app.use(express.json());",
  '',
  "app.get('/api/notes/:id', async (req, res, next) => {",
  '  const note = await db.note.find(req.params.id);',
  '  if (note) return res.json(note);',
  '  const err = new Error("Note not found");',
  '  err.status = 404;',
  '  next(err);         // tới error handler kế tiếp',
  '});',
  '',
  'app.use(notFound);       // BỊ BỎ QUA',
  'app.use((err, req, res, next) => {   // BỐN tham số',
  '  const status = err.status || 500;',
  '  const msg = status < 500 ? err.message : "Lỗi server";',
  '  res.status(status).json({ error: msg });',
  '});',
];

/* ── Bố cục ──────────────────────────────────────────────────── */

const CHAIN_LANES = [
  { id: 'logger', label: '1 · logger', sub: { vi: 'app.use — mọi request', en: 'app.use — every request' }, accent: '#7f92b4' },
  { id: 'json', label: '2 · express.json()', sub: { vi: 'điền req.body nếu có JSON', en: 'fills req.body if JSON is sent' }, accent: '#7f92b4' },
  { id: 'api', label: "3 · app.use('/api')", sub: { vi: 'chỉ dưới /api', en: 'only under /api' }, accent: '#38bdf8' },
  { id: 'route', label: '4 · route-level', sub: { vi: 'chỉ route này', en: 'this route only' }, accent: '#38bdf8' },
  { id: 'handler', label: '5 · handler', sub: { vi: 'res.json — dây DỪNG', en: 'res.json — the chain STOPS' }, accent: '#34d399' },
  { id: 'notfound', label: '6 · notFound', sub: { vi: 'chỉ tới nếu chưa ai trả lời', en: 'only if nothing responded' }, accent: '#f59e0b' },
  { id: 'error', label: '7 · errorHandler', sub: { vi: 'CHỈ tới bằng next(err)', en: 'reached ONLY via next(err)' }, accent: '#f43f5e' },
];

const panels = (opts: ScenarioOptions): PanelSpec[] => [
  {
    id: 'code',
    kind: 'code',
    title: { vi: 'app.js — thứ tự khai báo LÀ thứ tự chạy', en: 'app.js — declaration order IS execution order' },
    x: 0,
    y: 0,
    w: 452,
    h: 330,
    lines: opts.flow === 'hang' ? HANG_CODE : opts.flow === 'error' ? ERR_CODE : OK_CODE,
  },
  {
    id: 'req',
    kind: 'table',
    title: { vi: 'Đối tượng req lớn dần qua từng chặng', en: 'The req object grows along the chain' },
    x: 0,
    y: 342,
    w: 452,
    h: 218,
    accent: '#22d3ee',
    columns: [
      { key: 'k', label: 'thuộc tính', flex: 1 },
      { key: 'v', label: 'giá trị', flex: 1.5 },
    ],
  },
  {
    id: 'chain',
    kind: 'lanes',
    title: { vi: 'Dây chuyền middleware', en: 'The middleware chain' },
    hint: { vi: 'mỗi mắt xích có ĐÚNG ba cách kết thúc', en: 'each link has exactly three legal endings' },
    x: 464,
    y: 0,
    w: 536,
    h: 362,
    lanes: CHAIN_LANES,
  },
  {
    id: 'out',
    kind: 'log',
    title: { vi: 'Nhật ký + phản hồi', en: 'Log + response' },
    x: 464,
    y: 374,
    w: 536,
    h: 186,
    accent: '#34d399',
    maxLines: 5,
  },
];

/* ── Tiện ích ────────────────────────────────────────────────── */

const lines = (v: number[]): PanelOp => ({ p: 'code', op: 'lines', value: v });
const out = (label: string, tone: 'ok' | 'warn' | 'err' | 'muted' = 'ok'): PanelOp => ({ p: 'out', op: 'push', item: { label, tone } });
const at = (id: string | null): PanelOp => ({ p: 'chain', op: 'active', value: id });
const ran = (lane: string, label: string, sub: string, tone: ItemTone = 'ok'): PanelOp => ({
  p: 'chain',
  op: 'push',
  lane,
  item: { id: `m_${lane}`, label, sub, tone },
});
const field = (id: string, k: string, v: string, tone: 'ok' | 'warn' | 'info' = 'ok'): PanelOp => ({
  p: 'req',
  op: 'push',
  item: { id, label: k, cells: [k, v], tone },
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
   A — ĐI HẾT DÂY CHUYỀN
   ──────────────────────────────────────────────────────────── */

function buildOk(): SimStep[] {
  const { steps, push } = collector();

  push(
    'arrive',
    { vi: 'GET /api/notes tới nơi', en: 'GET /api/notes arrives' },
    {
      vi: 'Request là yêu cầu client gửi lên (phương thức + đường dẫn + header + có thể có body); response là thứ server trả về. Middleware là hàm `(req, res, next)` chen giữa hai đầu; handler là hàm cuối cùng trả lời; route là cặp phương thức + đường dẫn. Express không "tìm route" trước: nó đi lần lượt từ ĐẦU dây chuyền theo thứ tự khai báo, mắt nào khớp đường dẫn (và phương thức, với `app.get`/`app.post`) thì chạy, không khớp thì bỏ qua — rồi mắt đang chạy quyết định có đi tiếp hay không.',
      en: 'A request is what the client sends (method + path + headers + maybe a body); a response is what the server sends back. Middleware is a `(req, res, next)` function sitting between the two; a handler is the final function that answers; a route is a method + path pair. Express does not "find the route" first: it walks from the START of the chain in declaration order, runs each link whose path (and method, for `app.get`/`app.post`) matches, skips the rest — and the running link decides whether to carry on.',
    },
    2200,
    [lines([1]), at('logger'), field('f_url', 'req.url', '/api/notes'), field('f_m', 'req.method', 'GET')],
    { sfx: 'click' }
  );

  push(
    'logger',
    { vi: 'Mắt 1 — logger gọi next()', en: 'Link 1 — the logger calls next()' },
    {
      vi: '`app.use` không có đường dẫn nghĩa là "mọi request". Nó ghi log rồi gọi `next()` — cách kết thúc phổ biến nhất: "tôi xong rồi, đi tiếp đi".',
      en: '`app.use` with no path means "every request". It logs, then calls `next()` — the most common ending: "I am done, carry on".',
    },
    2100,
    [ran('logger', 'next()', 'đi tiếp', 'ok'), out('1. logger')],
    { sfx: 'blip' }
  );

  push(
    'json',
    { vi: 'Mắt 2 — express.json() điền req.body', en: 'Link 2 — express.json() fills req.body' },
    {
      vi: '`express.json()` chỉ phân tích body khi request CÓ body và `Content-Type` khớp `application/json`; khi đó `req.body` là object đã đọc. Ở Express 5 (bản giáo trình dùng), không có body, sai Content-Type hoặc thiếu parser thì `req.body` là `undefined` — Express 4 với body-parser 1.x thì cho `{}`. Request GET này không có body, nên `req.body` vẫn là `undefined`. Đây là gốc của câu hỏi "vì sao req.body rỗng" mà người mới học Express hay gặp.',
      en: '`express.json()` only parses a body when the request HAS one and its `Content-Type` matches `application/json`; then `req.body` is the parsed object. On Express 5 (the version the course uses), no body, a mismatched Content-Type or no parser leaves `req.body` as `undefined` — Express 4 with body-parser 1.x gives `{}`. This GET has no body, so `req.body` stays `undefined`. That is the root of the "why is req.body empty" question beginners keep running into.',
    },
    2200,
    [lines([2]), at('json'), ran('json', 'next()', 'không có body để đọc', 'ok'), field('f_b', 'req.body', 'undefined (GET, không body — Express 5)', 'info')],
    { sfx: 'blip' }
  );

  push(
    'api',
    { vi: 'Mắt 3 — chỉ chạy dưới /api', en: 'Link 3 — only runs under /api' },
    {
      vi: '`app.use("/api", …)` là middleware CÓ PHẠM VI: chạy cho mọi phương thức, miễn đường dẫn bắt đầu bằng `/api`. Một request tới `/health` bỏ qua mắt này hoàn toàn. Đây là chỗ đặt xác thực cho cả một nhánh URL: ví dụ gắn `req.user` (ở đây giả định hàm `verify` trả về `{ id: 7 }`) để các mắt sau dùng.',
      en: '`app.use("/api", …)` is path-scoped middleware: it runs for any method as long as the path starts with `/api`. A request to `/health` skips this link entirely. This is where authentication for a whole URL branch belongs: for example attaching `req.user` (here we assume `verify` returns `{ id: 7 }`) for later links to use.',
    },
    2300,
    [lines([3, 4, 5, 6, 7]), at('api'), ran('api', 'next()', 'khớp tiền tố /api', 'ok'), field('f_u', 'req.user', '{ id: 7 } (giả định từ verify)'), out('2. /api/*')],
    { sfx: 'ping' }
  );

  push(
    'route',
    { vi: 'Mắt 4 — middleware riêng của route', en: 'Link 4 — route-level middleware' },
    {
      vi: 'Đặt giữa đường dẫn và handler trong `app.get(path, mw, handler)`. Chỉ chạy cho đúng route này (GET + `/api/notes`). Thường là kiểm quyền chi tiết dựa trên `req.user` mà mắt trước đã gắn: "người này có được xem ghi chú này không".',
      en: 'Sits between the path and the handler in `app.get(path, mw, handler)`. Runs for this route only (GET + `/api/notes`). Typically fine-grained authorisation based on the `req.user` an earlier link attached: "may this person see this note".',
    },
    2200,
    [lines([9, 10]), at('route'), ran('route', 'next()', 'kiểm quyền xong', 'ok'), out('3. route-level')],
    { sfx: 'ping' }
  );

  push(
    'handler',
    { vi: 'Mắt 5 — handler trả lời, dây chuyền DỪNG', en: 'Link 5 — the handler responds, the chain STOPS' },
    {
      vi: 'Cách kết thúc thứ hai: tự gửi phản hồi. `res.json()` gửi response; dây chuyền dừng ở đây vì handler này KHÔNG gọi `next()` — không phải vì `res.json()` tự cấm các mắt sau (gọi `next()` sau khi đã trả lời thì mắt sau vẫn chạy, chỉ là không được gửi phản hồi lần hai). Nên các middleware phía dưới, kể cả `notFound`, không chạy. Đó là lý do `notFound` phải đứng sau cùng.',
      en: 'The second legal ending: send a response yourself. `res.json()` sends the response; the chain stops here because this handler does NOT call `next()` — not because `res.json()` forbids later links (call `next()` after responding and later links still run, they just must not respond a second time). So every middleware below, including `notFound`, does not run. That is why `notFound` has to sit last.',
    },
    2600,
    [lines([11]), at('handler'), ran('handler', 'res.json()', 'dây chuyền dừng tại đây', 'ok'), out('4. handler'), out('→ 200 { ok: true }', 'ok')],
    {
      sfx: 'success',
      teachingNote: {
        vi: 'Nhấn mạnh: "X. sau routes" KHÔNG in ra — chỉ chỗ trống trong nhật ký.',
        en: 'Stress: "X. after routes" never prints — point at the gap in the log.',
      },
    }
  );

  push(
    'skipped',
    { vi: 'Phần còn lại không bao giờ chạy', en: 'The rest never runs' },
    {
      vi: 'Dòng `X. sau routes` không hề xuất hiện trong nhật ký, dù nó nằm trong file. `notFound` và `errorHandler` cũng vậy. Chúng không "bị lỗi" — chúng chỉ nằm sau một mắt xích đã trả lời rồi.',
      en: 'The line `X. after routes` never appears in the log, even though it is right there in the file. Same for `notFound` and `errorHandler`. They are not broken — they simply sit below a link that already answered.',
    },
    2500,
    [
      lines([13, 14, 15]),
      at(null),
      ran('notfound', 'KHÔNG chạy', 'đã có phản hồi rồi', 'warn'),
      ran('error', 'KHÔNG chạy', 'chỉ tới bằng next(err)', 'warn'),
    ],
    { sfx: 'blip' }
  );

  push(
    'verdict',
    { vi: 'Ba cách kết thúc hợp lệ', en: 'Three legal endings' },
    {
      vi: '`next()` đi tiếp · tự trả lời thì dừng · `next(err)` nhảy tới error handler. Có một cách thứ tư SAI: không làm gì cả. Chọn biến thể "Quên next()" để xem nó trông như thế nào — cảnh báo trước: nó trông như không có gì.',
      en: '`next()` carries on · responding stops the chain · `next(err)` jumps to the error handler. There is a fourth, ILLEGAL ending: doing none of them. Pick the "Forgot next()" variant to see what that looks like — fair warning: it looks like nothing.',
    },
    2700,
    [lines([])],
    { sfx: 'lock' }
  );

  return steps;
}

/* ────────────────────────────────────────────────────────────
   B — QUÊN next(): REQUEST TREO
   ──────────────────────────────────────────────────────────── */

function buildHang(): SimStep[] {
  const { steps, push } = collector();

  push(
    'arrive',
    { vi: 'Cùng một request, cùng dây chuyền', en: 'Same request, same chain' },
    {
      vi: 'Không có gì khác ở hai mắt đầu. Hãy nhìn kỹ mắt thứ ba trong khung mã — nó thiếu đúng một dòng.',
      en: 'The first two links behave identically. Look closely at the third one in the source — it is missing exactly one line.',
    },
    2200,
    [lines([1]), at('logger'), field('f_url', 'req.url', '/api/notes')],
    { sfx: 'click' }
  );

  push(
    'first-two',
    { vi: 'Hai mắt đầu chạy bình thường', en: 'The first two links run normally' },
    {
      vi: 'Logger ghi log rồi `next()`. `express.json()` đọc thân request rồi `next()`. Tới đây mọi thứ vẫn hoàn hảo.',
      en: 'The logger logs, then `next()`. `express.json()` parses the body, then `next()`. Everything is still perfect.',
    },
    2200,
    [lines([2]), at('json'), ran('logger', 'next()', 'đi tiếp'), ran('json', 'next()', 'đi tiếp'), out('1. logger')],
    { sfx: 'blip' }
  );

  push(
    'forgot',
    { vi: 'Mắt 3 chạy xong… rồi thôi', en: 'Link 3 runs… and then nothing' },
    {
      vi: 'Nó ghi log, làm việc của nó, rồi hàm kết thúc. Không gọi `next()`, cũng không gửi phản hồi. Express KHÔNG có cách nào biết đây là lỗi — với nó, mắt xích này chỉ đơn giản là chưa xong việc.',
      en: 'It logs, does its job, and the function returns. It never calls `next()` and never sends a response. Express has NO way to know this is a bug — as far as it knows, this link simply has not finished yet.',
    },
    2600,
    [lines([4, 5, 6, 7]), at('api'), ran('api', 'hàm trả về', 'không next(), không res', 'err'), out('2. /api/* — kiểm tra gì đó…', 'warn')],
    {
      sfx: 'buzz',
      teachingNote: {
        vi: 'Hỏi lớp: nhìn vào mã, chỗ nào báo cho bạn biết có gì sai? Câu trả lời: không chỗ nào.',
        en: 'Ask the class: reading the code, what tells you something is wrong? Answer: nothing does.',
      },
    }
  );

  push(
    'hanging',
    { vi: 'Request nằm đó — không lỗi, không log của handler, không phản hồi', en: 'The request just sits there — no error, no handler log, no response' },
    {
      vi: 'Handler không bao giờ được gọi. Trình duyệt quay vòng chờ. Nhật ký có dòng của logger và của `/api`, rồi dừng — dòng log của handler không bao giờ xuất hiện. Không có ngoại lệ nào ném ra, nên công cụ bắt lỗi như Sentry cũng không có gì để báo.',
      en: 'The handler is never called. The browser spins. The log has the logger line and the `/api` line, then stops — the handler’s line never appears. No exception is thrown, so an error tracker like Sentry has nothing to report.',
    },
    2800,
    [at('api'), ran('route', 'không bao giờ tới', '', 'muted'), ran('handler', 'không bao giờ tới', '', 'muted'), out('(im lặng…)', 'muted')],
    { sfx: 'buzz' }
  );

  push(
    'timeout',
    { vi: 'Một lúc sau (ví dụ 30 giây): client bỏ cuộc', en: 'A while later (say 30 seconds): the client gives up' },
    {
      vi: 'Bao lâu thì bỏ cuộc là do client, proxy và cấu hình server quyết định — 30 giây ở đây chỉ là ví dụ. Người dùng thấy lỗi mạng hoặc hết giờ. Phía server, kết nối có thể còn mở tới khi server hết hạn chờ, hoặc đóng sớm khi client ngắt. Trong lúc đó mỗi request treo giữ một socket và ít bộ nhớ; treo đủ nhiều thì cạn tài nguyên — ngưỡng bao nhiêu tuỳ cấu hình, giao thức và máy.',
      en: 'How long before giving up is decided by the client, proxies and server settings — 30 seconds here is only an example. The user sees a network or timeout error. Server-side, the connection may stay open until the server’s own timeout, or close early when the client disconnects. Meanwhile every hung request holds a socket and some memory; enough of them exhaust resources — where that limit sits depends on configuration, protocol and machine.',
    },
    2600,
    [ran('api', 'TREO', 'giữ socket tới khi hết giờ / client ngắt', 'err'), out('✗ client: hết giờ chờ (ví dụ 30s)', 'err')],
    { sfx: 'error' }
  );

  push(
    'verdict',
    { vi: 'Cách bắt: nhìn nhật ký tìm chỗ ĐỨT', en: 'How to catch it: look for the BREAK in the log' },
    {
      vi: 'Lỗi này thường không để lại dấu vết nào ngoài một dãy log dừng giữa chừng. Mẹo thực chiến: gắn một ID tương quan (request id) vào mọi dòng log, log khi VÀO mỗi middleware và khi response xong hoặc kết nối đóng (sự kiện `finish` / `close` của `res`). Request có log vào mà không có `finish` là bị nuốt; mắt xích cuối cùng có log là nơi ĐẦU TIÊN cần nghi — chưa tự chứng minh nó là thủ phạm. Đừng ghi mật khẩu, token hay dữ liệu cá nhân vào log.',
      en: 'This bug usually leaves no trace except a log sequence that stops halfway. The practical trick: put a correlation id (request id) on every log line, log on ENTRY to each middleware and when the response finishes or the connection closes (`res` `finish` / `close` events). A request with entry logs but no `finish` was swallowed; the last link that logged is the FIRST suspect — not proof of guilt on its own. Never log passwords, tokens or personal data.',
    },
    2900,
    [lines([]), at(null)],
    { sfx: 'lock' }
  );

  return steps;
}

/* ────────────────────────────────────────────────────────────
   C — next(err): NHẢY THẲNG TỚI ERROR HANDLER
   ──────────────────────────────────────────────────────────── */

function buildError(): SimStep[] {
  const { steps, push } = collector();

  push(
    'arrive',
    { vi: 'Vẫn dây chuyền đó, tới handler', en: 'Same chain, down to the handler' },
    {
      vi: 'Request `GET /api/notes/999` khớp route `/api/notes/:id` — `:id` là tham số đường dẫn, nên `req.params.id` là chuỗi `"999"`. Hai mắt đầu chạy như thường. Handler tra ghi chú trong cơ sở dữ liệu và không tìm thấy.',
      en: 'The request `GET /api/notes/999` matches the route `/api/notes/:id` — `:id` is a path parameter, so `req.params.id` is the string `"999"`. The first two links run as usual. The handler looks the note up in the database and finds nothing.',
    },
    2200,
    [lines([1, 2]), at('logger'), ran('logger', 'next()', 'đi tiếp'), ran('json', 'next()', 'đi tiếp'), field('f_url', 'req.url', '/api/notes/999'), field('f_id', 'req.params.id', '"999"')],
    { sfx: 'click' }
  );

  push(
    'throw',
    { vi: 'next(err) — cách kết thúc thứ ba', en: 'next(err) — the third legal ending' },
    {
      vi: 'Truyền một đối số cho `next()` (trừ chuỗi đặc biệt `"route"`/`"router"`) là đổi hẳn ý nghĩa: Express coi request này đang có lỗi, BỎ QUA mọi middleware và route THƯỜNG còn lại, và đi tới error handler kế tiếp theo thứ tự khai báo.',
      en: 'Passing an argument to `next()` (other than the special strings `"route"`/`"router"`) changes its meaning entirely: Express treats this request as failed, SKIPS every remaining ordinary middleware and route, and moves to the next error handler in declaration order.',
    },
    2500,
    [lines([4, 5, 7, 8, 9]), at('handler'), ran('handler', 'next(err)', 'Error: Note not found', 'err'), field('f_e', 'err.status', '404', 'warn')],
    { sfx: 'buzz' }
  );

  push(
    'skip',
    { vi: 'Mọi middleware thường bị BỎ QUA', en: 'Every normal middleware is SKIPPED' },
    {
      vi: '`notFound` nằm ngay dưới và không hề chạy. Express bỏ qua tất cả middleware ba tham số cho tới khi gặp một cái có BỐN tham số. Số lượng tham số chính là tín hiệu — không có cờ, không có đăng ký gì đặc biệt.',
      en: '`notFound` sits right below and never runs. Express skips every three-argument middleware until it meets one with FOUR arguments. The parameter count IS the signal — no flag, no special registration.',
    },
    2700,
    [lines([12]), at('notfound'), ran('notfound', 'BỊ BỎ QUA', 'chỉ có 3 tham số', 'muted')],
    {
      sfx: 'blip',
      teachingNote: {
        vi: 'Đây là chỗ hay sai: viết error handler với 3 tham số thì nó không bao giờ chạy.',
        en: 'Common mistake: writing the error handler with 3 parameters means it never runs.',
      },
    }
  );

  push(
    'handle',
    { vi: 'errorHandler — bốn tham số mới được nhận lỗi', en: 'errorHandler — four parameters, and only then' },
    {
      vi: '`(err, req, res, next)`. Đây là chỗ CHUNG biến các lỗi đã được chuyển vào Express — qua `next(err)`, `throw` đồng bộ trong handler, hay Promise bị từ chối mà Express 5 tự bắt — thành response. Không còn mỗi route trả một hình dạng lỗi khác nhau. Để ý dòng `msg`: lỗi 4xx mang thông điệp viết cho người dùng nên trả được; lỗi 5xx thì giấu chi tiết nội bộ, chỉ ghi vào log.',
      en: '`(err, req, res, next)`. This is the SHARED place that turns errors already handed to Express — via `next(err)`, a synchronous `throw` in a handler, or a rejected promise Express 5 catches for you — into a response. No two routes returning differently-shaped errors. Note the `msg` line: a 4xx carries a message written for the user, so it can be sent; a 5xx hides internal detail and only goes to the log.',
    },
    2700,
    [lines([13, 14, 15, 16, 17]), at('error'), ran('error', 'res.status(404)', 'một chỗ duy nhất', 'ok'), out('→ 404 { error: "Note not found" }', 'warn')],
    { sfx: 'success' }
  );

  push(
    'verdict',
    { vi: 'Một đường thoát, một hình dạng lỗi', en: 'One escape hatch, one error shape' },
    {
      vi: 'Mọi lỗi được chuyển vào Express từ route và middleware đều đổ về đây, nên sửa MỘT chỗ là đổi được cách cả API báo lỗi: thêm mã lỗi, thêm request-id, giấu chi tiết ở production. Lưu ý: đó không phải mọi lỗi của ứng dụng — lỗi ném trong callback bạn tự lên lịch (`setTimeout`, event emitter) nằm ngoài luồng request và không tự tới đây. Bài 5.4 dựng error handler đó bằng khoảng hai mươi dòng dùng chung.',
      en: 'Every error handed to Express by routes and middleware funnels here, so changing ONE place changes how the whole API reports failure: add an error code, add a request id, hide details in production. Note: that is not every error in the application — an error thrown in a callback you scheduled yourself (`setTimeout`, an event emitter) lives outside the request flow and does not get here on its own. Lesson 5.4 builds that handler in about twenty shared lines.',
    },
    2900,
    [lines([]), at(null)],
    { sfx: 'lock' }
  );

  return steps;
}

/* ── Kịch bản ────────────────────────────────────────────────── */

export const nodejsMiddlewareScenario: Scenario = {
  id: 'nodejs-middleware',
  name: { vi: 'Middleware — sợi dây chuyền mọi request đi qua', en: 'Middleware — the chain every request walks' },
  tagline: {
    vi: 'Middleware có đúng ba cách kết thúc hợp lệ, và một cách thứ tư bất hợp pháp làm request treo mà không để lại lỗi nào. Xem cả ba đường đi trên cùng một dây chuyền.',
    en: 'Middleware has exactly three legal endings, and a fourth illegal one that hangs the request without leaving any error behind. Watch all three paths on one chain.',
  },
  icon: Link2,
  accent: '#38bdf8',
  group: 'nodejs',
  keywords: ['express', 'middleware', 'next', 'next(err)', 'error handler', 'req.body', 'express.json', 'route', 'notFound', 'request treo', 'quen next'],
  flowLabels: {
    INTERNAL: { vi: 'Bước trong dây chuyền Express', en: 'Step in the Express chain' },
  },
  references: [
    {
      title: 'Express 5 — Using middleware',
      url: 'https://expressjs.com/en/5x/guide/using-middleware/',
      kind: 'official',
      note: { vi: 'Middleware cấp ứng dụng / route, next(), next("route")', en: 'Application- and route-level middleware, next(), next("route")' },
    },
    {
      title: 'Express 5 — Error handling',
      url: 'https://expressjs.com/en/5x/guide/error-handling/',
      kind: 'official',
      note: { vi: 'next(err) bỏ qua middleware thường; Promise bị từ chối tự gọi next', en: 'next(err) skips ordinary middleware; rejected promises call next' },
    },
    {
      title: 'Express 5 API — express.json()',
      url: 'https://expressjs.com/en/5x/api/express/#expressjson',
      kind: 'official',
      note: { vi: 'req.body là undefined khi không có body / sai Content-Type', en: 'req.body is undefined with no body / mismatched Content-Type' },
    },
  ],
  lesson: {
    course: 'nodejs',
    code: '5.3',
    slug: 'nodejs-5-3-middleware',
    title: { vi: 'Middleware: sợi dây chuyền mọi request đi qua', en: 'Middleware: the chain every request walks' },
  },
  nodes: [],
  edges: [],
  panels,
  options: [
    {
      id: 'flow',
      label: { vi: 'Request kết thúc thế nào', en: 'How the request ends' },
      defaultValue: 'ok',
      choices: [
        {
          value: 'ok',
          label: 'Đi hết dây chuyền',
          fullLabel: 'next() → next() → res.json()',
          color: '#34d399',
          hint: { vi: 'và vì sao notFound không chạy', en: 'and why notFound never runs' },
        },
        {
          value: 'hang',
          label: 'Quên next()',
          fullLabel: 'Cách kết thúc thứ tư — sai',
          color: '#f43f5e',
          hint: { vi: 'treo tới khi hết giờ, không lỗi', en: 'hangs until a timeout, no error' },
        },
        {
          value: 'error',
          label: 'next(err)',
          fullLabel: 'Nhảy thẳng tới error handler',
          color: '#f59e0b',
          hint: { vi: 'bỏ qua middleware thường, tới error handler', en: 'skips ordinary middleware to the error handler' },
        },
      ],
    },
  ],
  build: (opts: ScenarioOptions): SimStep[] =>
    opts.flow === 'hang' ? buildHang() : opts.flow === 'error' ? buildError() : buildOk(),
};
