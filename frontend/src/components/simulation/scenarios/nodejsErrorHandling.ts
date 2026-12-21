/**
 * Node.js · Bài 5.4 — Xử lý lỗi tập trung.
 *
 * Bài 3.5 đã cho thấy một `throw` trong handler giết cả tiến trình: mọi kết
 * nối của mọi khách đều chết vì một request chạm phải một hàng dữ liệu xấu.
 * Bài này gỡ bỏ vĩnh viễn kiểu chết đó bằng khoảng hai mươi dòng viết một
 * lần rồi thôi.
 *
 * Ba biến thể là ba mức trưởng thành của cùng một đoạn mã, và điểm gãy nằm ở
 * chỗ ít ai ngờ: `try/catch` quanh một hàm `async` KHÔNG bắt được lỗi ném ra
 * sau `await` nếu bạn quên `await` chính nó — Express 4 không hiểu Promise bị
 * từ chối, nên request treo và tiến trình nhận `unhandledRejection`.
 */

import { ShieldAlert } from 'lucide-react';
import type { ItemTone, PanelOp, PanelSpec } from '../panels';
import type { I18nText, Scenario, ScenarioOptions, SimStep } from '../types';

/* ── Mã nguồn ────────────────────────────────────────────────── */

const NAIVE_CODE = [
  '// Không có lưới an toàn nào',
  "app.get('/api/notes/:id', async (req, res) => {",
  '  const note = await db.note.findUnique(...);',
  '  res.json(note.toJSON());     // note = null → TypeError',
  '});',
  '',
  '// Express 4 KHÔNG hiểu Promise bị từ chối',
];

const CATCH_CODE = [
  '// try/catch ở TỪNG route — đúng nhưng không bền',
  "app.get('/api/notes/:id', async (req, res, next) => {",
  '  try {',
  '    const note = await db.note.findUnique(...);',
  "    if (!note) return next(new AppError('Not found', 404));",
  '    res.json(note);',
  '  } catch (err) {',
  '    next(err);                 // nhớ dòng này ở MỌI route',
  '  }',
  '});',
];

const CENTRAL_CODE = [
  '// Viết wrap một lần, áp cho TỪNG route (Express 4)',
  'const wrap = (fn) => (req, res, next) =>',
  '  Promise.resolve(fn(req, res, next)).catch(next);',
  '',
  "app.get('/api/notes/:id', wrap(async (req, res) => {",
  '  const note = await db.note.findUnique(...);',
  "  if (!note) throw new AppError('Not found', 404);",
  '  res.json(note);',
  '}));',
  '',
  'app.use((err, req, res, next) => {          // BỐN tham số',
  '  const status = err.status || 500;',
  '  logger.error({ err, requestId: req.id });',
  '  res.status(status).json({',
  '    error: { code: err.code, message: safe(err, status) },',
  '    requestId: req.id,',
  '  });',
  '});',
];

/* ── Bố cục ──────────────────────────────────────────────────── */

const panels = (opts: ScenarioOptions): PanelSpec[] => [
  {
    id: 'code',
    kind: 'code',
    title: { vi: 'Mã xử lý lỗi', en: 'The error path' },
    x: 0,
    y: 0,
    w: 470,
    h: 348,
    lines: opts.level === 'catch' ? CATCH_CODE : opts.level === 'central' ? CENTRAL_CODE : NAIVE_CODE,
  },
  {
    id: 'health',
    kind: 'meter',
    title: { vi: 'Sức khoẻ tiến trình', en: 'Process health' },
    x: 0,
    y: 360,
    w: 470,
    h: 200,
    accent: '#f43f5e',
    meters: [
      { id: 'alive', label: 'Kết nối đang phục vụ', max: 240, unit: '', accent: '#34d399' },
      { id: 'restart', label: 'Số lần tiến trình phải khởi động lại', max: 5, unit: 'lần', accent: '#f43f5e' },
    ],
  },
  {
    id: 'path',
    kind: 'lanes',
    title: { vi: 'Lỗi đi về đâu', en: 'Where the error goes' },
    x: 482,
    y: 0,
    w: 518,
    h: 300,
    lanes: [
      { id: 'handler', label: 'Handler', sub: { vi: 'nơi lỗi phát sinh', en: 'where it is thrown' }, accent: '#38bdf8' },
      { id: 'wrap', label: 'Lưới bắt', sub: { vi: 'catch / wrap', en: 'catch / wrap' }, accent: '#f59e0b' },
      { id: 'central', label: 'errorHandler', sub: { vi: 'một chỗ duy nhất', en: 'the single place' }, accent: '#34d399' },
      { id: 'crash', label: 'Không ai bắt', sub: { vi: 'unhandledRejection', en: 'unhandledRejection' }, accent: '#f43f5e' },
    ],
  },
  {
    id: 'out',
    kind: 'log',
    title: { vi: 'Client thấy gì · log thấy gì', en: 'What the client sees · what the log sees' },
    x: 482,
    y: 312,
    w: 518,
    h: 248,
    accent: '#34d399',
    maxLines: 6,
  },
];

/* ── Tiện ích ────────────────────────────────────────────────── */

const lines = (v: number[]): PanelOp => ({ p: 'code', op: 'lines', value: v });
const out = (label: string, tone: 'ok' | 'warn' | 'err' | 'muted' = 'ok'): PanelOp => ({ p: 'out', op: 'push', item: { label, tone } });
const at = (id: string | null): PanelOp => ({ p: 'path', op: 'active', value: id });
const put = (lane: string, label: string, sub: string, tone: ItemTone = 'ok'): PanelOp => ({
  p: 'path',
  op: 'push',
  lane,
  item: { id: `p_${lane}`, label, sub, tone },
});
const gauge = (key: string, value: number, label?: string, tone?: 'ok' | 'warn' | 'err'): PanelOp => ({ p: 'health', op: 'value', key, value, label, tone });

type Push = (id: string, title: I18nText, detail: I18nText, duration: number, ops: PanelOp[], extra?: Partial<SimStep>) => void;

function collector(): { steps: SimStep[]; push: Push } {
  const steps: SimStep[] = [];
  const push: Push = (id, title, detail, duration, ops, extra = {}) => {
    steps.push({ id, title, detail, kind: 'INTERNAL', duration, ops, ...extra });
  };
  return { steps, push };
}

/* ────────────────────────────────────────────────────────────
   A — KHÔNG CÓ LƯỚI
   ──────────────────────────────────────────────────────────── */

function buildNaive(): SimStep[] {
  const { steps, push } = collector();

  push(
    'serving',
    { vi: 'Server đang phục vụ bình thường', en: 'The server is serving normally' },
    {
      vi: 'Tình huống minh hoạ: 240 kết nối đang mở — người đang đọc, người đang gõ, người đang tải file. Mã trông sạch và đã chạy tốt suốt sáu tháng. Route `/api/notes/:id` nhận request, handler `async` dùng `await` để chờ cơ sở dữ liệu trả kết quả.',
      en: 'An illustrative situation: 240 open connections — people reading, typing, uploading. The code looks clean and has run fine for six months. The route `/api/notes/:id` takes the request, and an `async` handler uses `await` to wait for the database.',
    },
    2200,
    [lines([2, 3, 4]), gauge('alive', 240, '240', 'ok'), gauge('restart', 0, '0 lần', 'ok')],
    { sfx: 'click' }
  );

  push(
    'bad-row',
    { vi: 'Một request hỏi id không tồn tại', en: 'One request asks for an id that is not there' },
    {
      vi: '`findUnique` trả về `null` — hoàn toàn hợp lệ. Nhưng dòng sau gọi `note.toJSON()` trên `null`, và JavaScript ném `TypeError`. Chuyện này không cần dữ liệu xấu: chỉ cần một người bấm vào link cũ.',
      en: '`findUnique` returns `null` — perfectly legal. But the next line calls `note.toJSON()` on `null`, and JavaScript throws a `TypeError`. This needs no corrupt data: someone clicking an old link is enough.',
    },
    2500,
    [lines([4]), at('handler'), put('handler', 'TypeError', "đọc 'toJSON' của null", 'err')],
    { sfx: 'buzz' }
  );

  push(
    'unhandled',
    { vi: 'Express 4 không hiểu Promise bị từ chối', en: 'Express 4 does not understand a rejected promise' },
    {
      vi: 'Handler là hàm `async`, nên `throw` bên trong nó không phải một ngoại lệ đồng bộ — nó biến thành một Promise BỊ TỪ CHỐI (promise rejection: lời hứa kết thúc bằng lỗi). Express 4 không theo dõi Promise mà handler trả về, nên không ai bắt lời từ chối đó và request nằm treo. (Express 5 thì khác: Promise bị từ chối do handler trả về được tự chuyển sang `next(err)`.)',
      en: 'The handler is `async`, so a `throw` inside it is not a synchronous exception — it becomes a REJECTED promise (a promise that settled with an error). Express 4 does not watch the promise a handler returns, so nobody catches that rejection and the request hangs. (Express 5 differs: a rejected promise returned by a handler is forwarded to `next(err)` automatically.)',
    },
    2800,
    [
      lines([7]),
      at('crash'),
      put('crash', 'unhandledRejection', 'không middleware nào nhận', 'err'),
      out('⚠ UnhandledPromiseRejection', 'err'),
    ],
    {
      sfx: 'error',
      teachingNote: {
        vi: 'Nhấn: trên Express 4, lỗi KHÔNG tới errorHandler — nó rơi ra ngoài Express hoàn toàn.',
        en: 'Stress: on Express 4 the error never reaches errorHandler — it falls outside Express entirely.',
      },
    }
  );

  push(
    'die',
    { vi: 'Node 15 trở đi, chế độ mặc định: tiến trình CHẾT', en: 'Node 15 and later, default mode: the process DIES' },
    {
      vi: 'Từ Node 15, chế độ mặc định `--unhandled-rejections=throw`: Node phát sự kiện `unhandledRejection`; nếu không có listener nào cho sự kiện đó thì lời từ chối bị ném như một ngoại lệ không ai bắt, và tiến trình thoát. (Có listener, hoặc chạy chế độ `warn`, thì tiến trình sống nhưng request vẫn treo.) Khi tiến trình thoát, các kết nối nó đang giữ đứt theo — trong tình huống minh hoạ là cả 240: người đang gõ dở có thể mất bài, người đang tải file phải tải lại. Một request hỏng ảnh hưởng mọi người trên tiến trình đó.',
      en: 'Since Node 15 the default mode is `--unhandled-rejections=throw`: Node emits `unhandledRejection`; if nothing listens for it, the rejection is raised as an uncaught exception and the process exits. (With a listener, or in `warn` mode, the process survives but the request still hangs.) When the process exits, the connections it holds drop with it — all 240 in this illustration: someone mid-edit may lose their work, someone uploading starts over. One bad request hurts everyone on that process.',
    },
    2800,
    [gauge('alive', 0, '0 — đứt hết', 'err'), gauge('restart', 1, '1 lần', 'err'), out('✗ tiến trình thoát · 240 kết nối đứt', 'err')],
    { sfx: 'error' }
  );

  push(
    'verdict',
    { vi: 'Đây là kiểu chết cần gỡ bỏ vĩnh viễn', en: 'This is the failure mode to remove permanently' },
    {
      vi: 'Có thể vá bằng `try/catch` ở từng route — đúng, nhưng phải nhớ ở MỌI route, mãi mãi, kể cả route người khác viết vào thứ Sáu. Chọn hai biến thể sau để xem đường đi từ "đúng nhưng mong manh" tới "ít phải nhớ hơn nhiều".',
      en: 'You can patch it with `try/catch` per route — correct, but you must remember it on EVERY route, forever, including the one a colleague adds on a Friday. The next two variants walk from "correct but fragile" to "far less to remember".',
    },
    2700,
    [lines([])],
    { sfx: 'lock' }
  );

  return steps;
}

/* ────────────────────────────────────────────────────────────
   B — try/catch Ở TỪNG ROUTE
   ──────────────────────────────────────────────────────────── */

function buildCatch(): SimStep[] {
  const { steps, push } = collector();

  push(
    'wrap',
    { vi: 'Bọc thân handler bằng try/catch — hai đường chuyển lỗi', en: 'Wrap the handler body in try/catch — two error paths' },
    {
      vi: 'Có HAI đường đưa lỗi tới Express ở đây. (1) Lỗi đã biết trước: `note` là `null` thì handler KHÔNG ném gì cả — nó tự tạo `AppError` 404 rồi `return next(…)` ngay (dòng 5). (2) Lỗi bất ngờ: nếu `await` ném (mất kết nối CSDL chẳng hạn), khối `catch` bắt và gọi `next(err)` (dòng 7–8). Request trong ví dụ đi đường (1).',
      en: 'There are TWO ways errors reach Express here. (1) An expected error: when `note` is `null` the handler throws NOTHING — it builds a 404 `AppError` and calls `return next(…)` right away (line 5). (2) An unexpected error: if the `await` throws (the database connection drops, say), the `catch` block catches it and calls `next(err)` (lines 7–8). The request in this example takes path (1).',
    },
    2400,
    [lines([3, 4, 5]), at('handler'), put('handler', 'next(AppError 404)', 'note = null · không throw', 'warn'), gauge('alive', 240, '240', 'ok'), gauge('restart', 0, '0 lần', 'ok')],
    { sfx: 'click' }
  );

  push(
    'forward',
    { vi: 'next(err) đưa lỗi tới errorHandler', en: 'next(err) forwards to the errorHandler' },
    {
      vi: 'Dù đi đường nào, lỗi cũng tới cùng một chỗ: bỏ qua mọi middleware thường, tới error handler bốn tham số `(err, req, res, next)` (bài 5.3). Client nhận 404 (không tìm thấy — lỗi phía yêu cầu) gọn gàng thay vì một kết nối treo; lỗi bất ngờ ở đường (2) sẽ thành 500 (lỗi phía server).',
      en: 'Whichever path it takes, the error lands in the same place: skipping every ordinary middleware, into the four-parameter error handler `(err, req, res, next)` (lesson 5.3). The client gets a clean 404 (not found — a client-side error) instead of a hanging connection; an unexpected error on path (2) becomes a 500 (a server-side error).',
    },
    2500,
    [lines([5, 7, 8]), at('wrap'), put('wrap', 'next(err)', 'đường (1) hoặc catch (2)', 'ok'), put('central', 'res.status(404)', 'trả lời gọn', 'ok'), out('→ 404 { error: "Not found" }', 'warn')],
    { sfx: 'ping' }
  );

  push(
    'cost',
    { vi: 'Cái giá: phải nhớ ở MỌI route', en: 'The cost: you must remember it on EVERY route' },
    {
      vi: 'Sáu dòng lặp lại ở mỗi route. Sáu mươi route là ba trăm sáu mươi dòng chỉ để làm cùng một việc — và chỉ cần MỘT route quên là kiểu chết ở biến thể trước quay lại y nguyên, ở đúng chỗ không ai để ý.',
      en: 'Six lines repeated on every route. Sixty routes is three hundred and sixty lines doing the same thing — and it takes just ONE route forgetting to bring back the previous failure mode, in exactly the place nobody is watching.',
    },
    2800,
    [put('wrap', 'lặp lại × 60 route', 'chỉ cần quên 1 lần', 'warn')],
    {
      sfx: 'buzz',
      teachingNote: {
        vi: 'Hỏi lớp: ai review pull request sẽ nhận ra một route thiếu try/catch?',
        en: 'Ask the class: would a reviewer notice one route missing its try/catch?',
      },
    }
  );

  push(
    'verdict',
    { vi: 'Đúng, nhưng dựa vào trí nhớ con người', en: 'Correct, but it depends on human memory' },
    {
      vi: 'Một quy ước phải nhớ thì sớm muộn cũng có người quên. Biến thể cuối thu nó lại: logic bắt lỗi viết MỘT lần trong `wrap`, mỗi route chỉ còn bọc thêm một từ — vẫn phải nhớ, nhưng ngắn hơn nhiều và dễ soát hơn. (Trên Express 5, Promise bị từ chối được bắt sẵn nên không cần `wrap`.)',
      en: 'A convention you must remember is a convention somebody eventually forgets. The last variant shrinks it: the catching logic is written ONCE inside `wrap`, and each route only adds one word around its handler — still something to remember, but far shorter and easier to review. (On Express 5 rejected promises are caught for you, so `wrap` is not needed.)',
    },
    2600,
    [lines([])],
    { sfx: 'blip' }
  );

  return steps;
}

/* ────────────────────────────────────────────────────────────
   C — TẬP TRUNG
   ──────────────────────────────────────────────────────────── */

function buildCentral(): SimStep[] {
  const { steps, push } = collector();

  push(
    'wrapper',
    { vi: 'Một hàm bọc, ba dòng, viết một lần', en: 'One wrapper, three lines, written once' },
    {
      vi: '`wrap` biến một handler `async` thành handler mà Express 4 hiểu: Promise nó trả về được bọc trong `Promise.resolve` rồi `.catch(next)`. Mọi `throw` trong hàm `async` đó — trước hay sau `await` — đều chảy về `next(err)`. Giới hạn: chỉ bắt lỗi nằm trên chuỗi Promise mà handler trả về; việc bất đồng bộ tách rời (một `setTimeout`, một Promise không được `await`) thì vẫn lọt.',
      en: '`wrap` turns an `async` handler into one Express 4 understands: the promise it returns goes through `Promise.resolve` and then `.catch(next)`. Every `throw` inside that `async` function — before or after an `await` — flows into `next(err)`. Limit: it only catches errors on the promise chain the handler returns; detached async work (a `setTimeout`, a promise nobody awaits) still escapes.',
    },
    2500,
    [lines([2, 3]), gauge('alive', 240, '240', 'ok'), gauge('restart', 0, '0 lần', 'ok')],
    { sfx: 'click' }
  );

  push(
    'throw',
    { vi: 'Handler chỉ việc throw — không try, không catch', en: 'The handler just throws — no try, no catch' },
    {
      vi: 'Thân handler ngắn lại và đọc đúng như ý định: "không tìm thấy thì ném lỗi 404". Không còn sáu dòng nghi thức che mất bốn dòng logic.',
      en: 'The handler body shrinks and reads exactly like the intent: "if it is not there, throw a 404". No more six lines of ceremony hiding four lines of logic.',
    },
    2500,
    [lines([5, 6, 7, 8, 9]), at('handler'), put('handler', "throw AppError(404)", 'không cần try', 'ok')],
    { sfx: 'ping' }
  );

  push(
    'auto',
    { vi: 'Lưới bắt tự động cho route đã bọc', en: 'The net catches automatically on wrapped routes' },
    {
      vi: 'Với route đã bọc, lỗi trong chuỗi Promise của handler tự về `.catch(next)`. Vẫn còn một quy ước: phải bọc TỪNG route. Nhưng thiếu `wrap(` dễ nhận ra khi review hơn thiếu sáu dòng try/catch — và có thể nhờ lint, test hoặc lên Express 5 để khỏi phụ thuộc trí nhớ. Đây là khác biệt giữa "phải nhớ nhiều" và "phải nhớ ít, dễ kiểm".',
      en: 'On a wrapped route, errors on the handler’s promise chain flow into `.catch(next)` by themselves. One convention remains: EACH route must be wrapped. But a missing `wrap(` is easier to spot in review than six missing try/catch lines — and lint, tests or moving to Express 5 can take memory out of it. That is the difference between "remember a lot" and "remember a little, easy to check".',
    },
    2600,
    [at('wrap'), put('wrap', '.catch(next)', 'tự động, route đã bọc', 'ok')],
    { sfx: 'ping' }
  );

  push(
    'shape',
    { vi: 'Một chỗ quyết định hình dạng MỌI lỗi', en: 'One place decides the shape of EVERY error' },
    {
      vi: 'Thêm mã lỗi, gắn `requestId` để tra log, giấu chi tiết ở production nhưng giữ nguyên ở dev — mọi thứ đó sửa ở MỘT chỗ và có hiệu lực cho mọi lỗi tới được đây. Error middleware chỉ xử lý lỗi được chuyển tới nó, và chỉ gửi được response khi response chưa bắt đầu gửi (đã gửi header rồi thì nên `next(err)` để Express đóng kết nối). Client phần lớn chỉ phải học một hình dạng lỗi.',
      en: 'Add an error code, attach a `requestId` for log lookup, hide details in production but keep them in dev — all of it changes in ONE place and applies to every error that reaches it. Error middleware only handles errors handed to it, and can only respond if the response has not started (headers already sent ⇒ call `next(err)` and let Express close the connection). Clients mostly learn just one error shape.',
    },
    2800,
    [
      lines([11, 12, 13, 14, 15, 16, 17, 18]),
      at('central'),
      put('central', 'res.status(err.status)', 'một hình dạng duy nhất', 'ok'),
      out('→ 404 { error: { code: "NOT_FOUND" }, requestId: "mJumRwAigpAO" }', 'warn'),
      out('log: level=error requestId=mJumRwAigpAO', 'muted'),
    ],
    { sfx: 'success' }
  );

  push(
    'verdict',
    { vi: 'Hai mươi dòng, viết một lần, dùng chung', en: 'Twenty lines, written once, shared' },
    {
      vi: 'Một hàng `null` không còn làm chết tiến trình theo kiểu ở biến thể đầu, với điều kiện lỗi đi qua handler đã bọc (hoặc Express 5). Lỗi ngoài luồng request — callback tự lên lịch, lỗi lúc khởi động, hết bộ nhớ — vẫn có thể làm tiến trình chết, nên production vẫn cần trình quản lý tiến trình tự khởi động lại. Khi có sự cố lúc 3 giờ sáng, `requestId` trong phản hồi dẫn tới đúng dòng log — chi tiết ở bài 15.2.',
      en: 'One `null` row no longer kills the process the way it did in the first variant, provided the error flows through a wrapped handler (or Express 5). Errors outside the request flow — self-scheduled callbacks, start-up failures, running out of memory — can still kill it, so production still needs a process manager that restarts it. When something breaks at 3am, the `requestId` in the response leads to the right log line — lesson 15.2 covers that.',
    },
    2900,
    [at(null), lines([])],
    { sfx: 'lock' }
  );

  return steps;
}

/* ── Kịch bản ────────────────────────────────────────────────── */

export const nodejsErrorHandlingScenario: Scenario = {
  id: 'nodejs-error-handling',
  name: { vi: 'Xử lý lỗi tập trung', en: 'Centralised error handling' },
  tagline: {
    vi: 'Trên Express 4 + Node ≥ 15 (chế độ mặc định), một request hỏi id không tồn tại có thể làm chết cả tiến trình và đứt mọi kết nối (minh hoạ: 240). Xem ba mức: không lưới, try/catch từng route, và wrap + một error handler dùng chung.',
    en: 'On Express 4 + Node ≥ 15 (default mode), one request for a missing id can kill the process and drop every connection (illustration: 240). Watch three levels: no net, per-route try/catch, and wrap + one shared error handler.',
  },
  icon: ShieldAlert,
  accent: '#f43f5e',
  group: 'nodejs',
  keywords: ['xu ly loi', 'error handling', 'errorHandler', 'next(err)', 'try catch', 'async', 'unhandledRejection', 'promise rejection', 'express 4', 'express 5', 'wrap', 'AppError', '404', '500'],
  flowLabels: {
    INTERNAL: { vi: 'Bước trong tiến trình Node', en: 'Step inside the Node process' },
  },
  references: [
    {
      title: 'Express 5 — Error handling',
      url: 'https://expressjs.com/en/5x/guide/error-handling/',
      kind: 'official',
      note: { vi: 'Lỗi đồng bộ, Promise bị từ chối, callback; error handler bốn tham số; headersSent', en: 'Sync errors, rejected promises, callbacks; four-argument handlers; headersSent' },
    },
    {
      title: 'Node.js CLI — --unhandled-rejections=mode',
      url: 'https://nodejs.org/api/cli.html#--unhandled-rejectionsmode',
      kind: 'official',
      note: { vi: 'Node v26 docs: mặc định throw từ v15.0.0', en: 'Node v26 docs: default throw since v15.0.0' },
    },
    {
      title: 'Moving to Express 5',
      url: 'https://expressjs.com/en/guide/migrating-5.html',
      kind: 'official',
      note: { vi: 'Khác biệt Express 4 → 5', en: 'Express 4 → 5 differences' },
    },
  ],
  lesson: {
    course: 'nodejs',
    code: '5.4',
    slug: 'nodejs-5-4-xu-ly-loi',
    title: { vi: 'Xử lý lỗi tập trung', en: 'Centralised error handling' },
  },
  nodes: [],
  edges: [],
  panels,
  options: [
    {
      id: 'level',
      label: { vi: 'Mức bảo vệ', en: 'Level of protection' },
      defaultValue: 'naive',
      choices: [
        {
          value: 'naive',
          label: 'Không lưới',
          fullLabel: 'async throw → tiến trình chết',
          color: '#f43f5e',
          hint: { vi: '240 kết nối đứt vì một hàng null', en: '240 connections dropped over one null row' },
        },
        {
          value: 'catch',
          label: 'try/catch từng route',
          fullLabel: 'Đúng, nhưng phải nhớ ở mọi route',
          color: '#f59e0b',
          hint: { vi: 'quên một lần là lỗi cũ quay lại', en: 'forget once and the old failure returns' },
        },
        {
          value: 'central',
          label: 'wrap + errorHandler',
          fullLabel: 'Viết wrap một lần, bọc từng route',
          color: '#34d399',
          hint: { vi: 'một hình dạng lỗi cho cả API', en: 'one error shape for the whole API' },
        },
      ],
    },
  ],
  build: (opts: ScenarioOptions): SimStep[] =>
    opts.level === 'catch' ? buildCatch() : opts.level === 'central' ? buildCentral() : buildNaive(),
};
