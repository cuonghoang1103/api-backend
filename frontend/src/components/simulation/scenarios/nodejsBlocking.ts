/**
 * Node.js · Bài 2.4 — Chặn event loop, đo bằng số thật.
 *
 * Hai bài trước là lý thuyết về thứ tự. Bài này là phép đo, và nó dùng đúng
 * hai thí nghiệm trong giáo trình cùng đúng những con số đã chạy ra:
 *
 *   A. Nhịp tim 100ms + một vòng lặp 3e9 đồng bộ.
 *      → tính xong sau 2871ms, nhịp tim trễ TỐI ĐA 2873ms. Gần như cùng một
 *        con số: thời gian tính là thời gian vòng lặp không chạy được gì khác.
 *   Điều kiện đo (giáo trình s02-runtime.mjs): Node v22.21.0, máy 10 nhân,
 *   một lần chạy. Máy khác ra số khác — hình dạng mới là bài học.
 *   B. Tám lời gọi `crypto.pbkdf2` vào threadpool 4 luồng.
 *      → 49 · 54 · 61 · 63 ms rồi 100 · 113 · 121 · 131 ms. Hai đợt sóng
 *        sạch sẽ — nhìn thấy tận mắt cái pool bốn luồng.
 *
 * Biểu đồ đường là thứ bắt buộc phải có ở đây: bài học NẰM trong hình dạng
 * của đường trễ, không nằm trong một con số đơn lẻ.
 */

import { Activity } from 'lucide-react';
import type { PanelOp, PanelSpec } from '../panels';
import type { I18nText, Scenario, ScenarioOptions, SimStep } from '../types';

/* ── Mã nguồn ────────────────────────────────────────────────── */

const BLOCK_CODE = [
  'let prev = Date.now(), max = 0;',
  '',
  'setInterval(() => {',
  '  const late = Date.now() - prev - 100;   // lẽ ra ~0',
  '  if (late > max) max = late;',
  '  prev = Date.now();',
  '}, 100);',
  '',
  'setTimeout(() => {',
  '  let s = 0;',
  '  for (let i = 0; i < 3e9; i++) s += i;   // nặng CPU, ĐỒNG BỘ',
  '}, 300);',
];

const POOL_CODE = [
  'const t = Date.now();',
  '',
  'for (let i = 1; i <= 8; i++) {',
  "  crypto.pbkdf2('pw', 'salt', 200000, 64, 'sha512',",
  "    () => log('task', i, 'xong sau', Date.now() - t, 'ms'));",
  '}',
  '',
  '// pbkdf2 là BẤT ĐỒNG BỘ, nhưng thật sự nặng CPU',
  '// → libuv đẩy nó xuống threadpool, mặc định 4 luồng',
];

/* ── Bố cục ──────────────────────────────────────────────────── */

const blockPanels: PanelSpec[] = [
  {
    id: 'code',
    kind: 'code',
    title: { vi: 'Thí nghiệm', en: 'The experiment' },
    x: 0,
    y: 0,
    w: 424,
    h: 300,
    lines: BLOCK_CODE,
  },
  {
    id: 'gauges',
    kind: 'meter',
    title: { vi: 'Đo tại chỗ', en: 'Live gauges' },
    x: 0,
    y: 312,
    w: 424,
    h: 248,
    accent: '#f43f5e',
    meters: [
      {
        id: 'lag',
        label: 'Độ trễ nhịp tim (event loop lag)',
        max: 3000,
        unit: 'ms',
        threshold: 100,
        thresholdLabel: 'ngưỡng báo động',
        accent: '#f43f5e',
      },
      { id: 'served', label: 'Request phục vụ được trong lúc này', max: 200, unit: '', accent: '#34d399' },
    ],
  },
  {
    id: 'lag',
    kind: 'chart',
    mode: 'line',
    title: { vi: 'Nhịp tim đến trễ bao nhiêu', en: 'How late each heartbeat arrives' },
    hint: { vi: 'lẽ ra phải là một đường phẳng sát 0', en: 'should be a flat line near zero' },
    x: 436,
    y: 0,
    w: 564,
    h: 300,
    accent: '#f43f5e',
    unit: 'ms',
    max: 3200,
    xMax: 3600,
    xLabel: { vi: 'thời gian (ms)', en: 'time (ms)' },
    series: [{ id: 'late', label: 'trễ (ms)', accent: '#f43f5e' }],
  },
  {
    id: 'out',
    kind: 'log',
    title: { vi: 'Kết quả in ra', en: 'Program output' },
    x: 436,
    y: 312,
    w: 564,
    h: 248,
    accent: '#34d399',
    maxLines: 6,
  },
];

const poolPanels: PanelSpec[] = [
  {
    id: 'code',
    kind: 'code',
    title: { vi: 'Tám lời gọi cùng lúc', en: 'Eight calls at once' },
    x: 0,
    y: 0,
    w: 424,
    h: 268,
    lines: POOL_CODE,
  },
  {
    id: 'wait',
    kind: 'lanes',
    title: { vi: 'Hàng chờ threadpool', en: 'Threadpool queue' },
    hint: { vi: 'quá 4 việc là phải xếp hàng', en: 'past four, work queues up' },
    x: 0,
    y: 280,
    w: 424,
    h: 280,
    accent: '#f59e0b',
    lanes: [{ id: 'q', label: 'Xếp hàng', sub: { vi: 'chờ luồng rảnh', en: 'awaiting a free thread' }, accent: '#f59e0b' }],
  },
  {
    id: 'pool',
    kind: 'lanes',
    layout: 'cols',
    title: { vi: 'libuv threadpool — 4 luồng (mặc định)', en: 'libuv threadpool — 4 threads (default)' },
    hint: { vi: 'UV_THREADPOOL_SIZE', en: 'UV_THREADPOOL_SIZE' },
    x: 436,
    y: 0,
    w: 564,
    h: 268,
    lanes: [
      { id: 't1', label: 'luồng 1', accent: '#22d3ee' },
      { id: 't2', label: 'luồng 2', accent: '#22d3ee' },
      { id: 't3', label: 'luồng 3', accent: '#22d3ee' },
      { id: 't4', label: 'luồng 4', accent: '#22d3ee' },
    ],
  },
  {
    id: 'done',
    kind: 'chart',
    mode: 'bar',
    title: { vi: 'Mỗi task xong lúc nào (ms)', en: 'When each task finished (ms)' },
    hint: { vi: 'hai đợt sóng = bốn luồng', en: 'two waves = four threads' },
    x: 436,
    y: 280,
    w: 564,
    h: 280,
    accent: '#22d3ee',
    unit: 'ms',
    max: 150,
  },
];

/* ── Tiện ích ────────────────────────────────────────────────── */

const lines = (v: number[]): PanelOp => ({ p: 'code', op: 'lines', value: v });
const out = (label: string, tone: 'ok' | 'warn' | 'err' | 'muted' = 'ok'): PanelOp => ({
  p: 'out',
  op: 'push',
  item: { label, tone },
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
   A — CHẶN EVENT LOOP
   ──────────────────────────────────────────────────────────── */

function buildBlocking(): SimStep[] {
  const { steps, push } = collector();

  push(
    'setup',
    { vi: 'Đặt một nhịp tim 100ms', en: 'Set a 100ms heartbeat' },
    {
      vi: 'Event loop (vòng lặp sự kiện) là luồng chính chạy JavaScript: nó lần lượt gọi từng callback đang chờ. Kỹ thuật đo đơn giản nhất: một `setInterval` 100ms tự ghi lại xem nó ĐẾN MUỘN bao nhiêu. Con số đó — độ trễ event loop (event loop lag) — là một chỉ số sức khoẻ đứng cạnh độ trễ phản hồi, thông lượng, tỉ lệ lỗi và mức dùng CPU/RAM; điểm riêng của nó là chỉ thẳng ra vòng lặp có đang bị chiếm hay không. (Node có sẵn `perf_hooks.monitorEventLoopDelay()` để đo chính xác hơn.)',
      en: 'The event loop is the main thread that runs JavaScript: it calls each waiting callback in turn. The simplest measurement: a 100ms `setInterval` that records how LATE it actually arrives. That number — event loop lag — is one health metric alongside response latency, throughput, error rate and CPU/RAM use; what sets it apart is that it points straight at whether the loop is being hogged. (Node ships `perf_hooks.monitorEventLoopDelay()` for a more precise reading.)',
    },
    2200,
    [lines([3, 4, 5, 6, 7]), { p: 'gauges', op: 'value', key: 'lag', value: 0, label: '0 ms', tone: 'ok' }, { p: 'gauges', op: 'value', key: 'served', value: 0, label: '—' }],
    { sfx: 'click' }
  );

  push(
    'healthy',
    { vi: 'Ba nhịp đầu: đúng giờ', en: 'First three beats: on time' },
    {
      vi: 'Không có gì cạnh tranh, vòng lặp rảnh rỗi ngủ ở pha poll. Nhịp tim đến đúng hạn, trễ 0–1ms. Đây là hình dạng của một tiến trình khoẻ.',
      en: 'Nothing competes, the loop idles asleep in poll. Beats land on time, 0–1ms late. This is what a healthy process looks like.',
    },
    2100,
    [
      { p: 'lag', op: 'point', key: 'late', x: 100, y: 1 },
      { p: 'lag', op: 'point', key: 'late', x: 200, y: 0 },
      { p: 'lag', op: 'point', key: 'late', x: 300, y: 1 },
      { p: 'gauges', op: 'value', key: 'lag', value: 1, label: '1 ms', tone: 'ok' },
      out('nhịp 100ms · trễ 1ms'),
      out('nhịp 200ms · trễ 0ms'),
    ],
    { sfx: 'blip' }
  );

  push(
    'start',
    { vi: 'Vòng lặp 3 tỉ phép cộng bắt đầu', en: 'Three billion additions begin' },
    {
      vi: 'Callback của `setTimeout` lên ngăn xếp lời gọi (call stack) và bắt đầu đếm. Nó ĐỒNG BỘ — nghĩa là nó không trả ngăn xếp lại cho tới khi đếm xong. Từ giây phút này, event loop không quay được vòng nào nữa: không callback JavaScript nào khác được chạy.',
      en: 'The `setTimeout` callback takes the call stack and starts counting. It is SYNCHRONOUS — it will not give the stack back until it finishes. From this instant, the event loop cannot turn: no other JavaScript callback gets to run.',
    },
    2400,
    [lines([9, 10, 11, 12]), out('→ bắt đầu tính toán nặng (đồng bộ)…', 'warn'), { p: 'gauges', op: 'value', key: 'lag', value: 300, label: '300 ms', tone: 'warn' }],
    {
      sfx: 'buzz',
      teachingNote: {
        vi: 'Nhấn: "đồng bộ" ở đây không phải chi tiết cú pháp — nó là toàn bộ vấn đề.',
        en: 'Stress: "synchronous" here is not a syntax detail — it is the entire problem.',
      },
    }
  );

  push(
    'climbing',
    { vi: 'Nhịp tim ngừng đập', en: 'The heartbeat stops' },
    {
      vi: 'Không có nhịp nào tới nữa. Không phải vì timer bị huỷ — mà vì pha timers không được chạy. Vì thế biểu đồ cũng KHÔNG có điểm nào trong quãng này: chính đoạn mã đo cũng chạy trên vòng lặp đang bị chặn. Kim đồng hồ bên trái chỉ là ƯỚC TÍNH thời gian đã trôi; mẫu đo thật chỉ xuất hiện khi vòng lặp chạy lại.',
      en: 'No further beats arrive. Not because the timer was cancelled — because the timers phase never runs. So the chart gets NO points during this stretch either: the measuring code runs on the same blocked loop. The gauge on the left is only an ESTIMATE of elapsed time; a real sample appears only once the loop runs again.',
    },
    2600,
    [
      { p: 'gauges', op: 'value', key: 'lag', value: 1800, label: '≈ 1.800 ms (ước tính)', tone: 'err' },
      { p: 'gauges', op: 'value', key: 'served', value: 0, label: '0', tone: 'err' },
    ],
    { sfx: 'buzz' }
  );

  push(
    'peak',
    { vi: 'Tính xong sau 2.871ms · trễ tối đa 2.873ms', en: 'Done after 2,871ms · max lag 2,873ms' },
    {
      vi: 'Vòng lặp chạy lại, nhịp tim đầu tiên ghi được mẫu đo: trễ 2.873 ms. Đọc hai con số CÙNG NHAU: chỉ chênh 2 ms. Ở đây gần bằng vì khối tính bắt đầu sát một nhịp; nói chung độ trễ ≈ thời gian bị chặn, lệch thêm tối đa khoảng một chu kỳ nhịp (100 ms). Suốt quãng đó tiến trình không chạy được callback nào khác: request mới không được xử lý (hệ điều hành vẫn xếp hàng kết nối, nhưng JS không đọc tới), kết quả truy vấn CSDL đã về cũng nằm chờ, health check không được trả lời. Luồng threadpool và tiến trình khác thì vẫn chạy. Số đo giáo trình: Node v22.21.0, máy 10 nhân, một lần chạy.',
      en: 'The loop runs again and the first heartbeat records a real sample: 2,873 ms late. Read the two numbers TOGETHER: just 2 ms apart. They are this close because the computation started right next to a beat; in general the lag ≈ the blocked time, off by up to about one beat period (100 ms). Throughout, the process could run no other callback: new requests were not processed (the OS still queues connections, but JS never reads them), database results that arrived sat waiting, health checks went unanswered. Threadpool threads and other processes keep running. Course measurement: Node v22.21.0, 10-core machine, a single run.',
    },
    2800,
    [
      { p: 'lag', op: 'point', key: 'late', x: 3171, y: 2873 },
      { p: 'gauges', op: 'value', key: 'lag', value: 2873, label: '2.873 ms', tone: 'err' },
      out('→ tính xong sau 2871 ms', 'warn'),
      out('→ nhịp tim bị trễ TỐI ĐA: 2873 ms', 'err'),
    ],
    {
      sfx: 'error',
      teachingNote: {
        vi: 'Câu chốt: 2871 ≈ 2873. Thời gian tính đồng bộ ≈ thời gian vòng lặp chết.',
        en: 'The punchline: 2871 ≈ 2873. Synchronous compute time ≈ dead loop time.',
      },
    }
  );

  push(
    'recover',
    { vi: 'Ngăn xếp trống — vòng lặp sống lại', en: 'Stack empty — the loop revives' },
    {
      vi: 'Nhịp tim đập lại ngay, như chưa từng có chuyện gì. Trong thí nghiệm này không có lỗi hay ngoại lệ nào trong log. Ngoài đời khoảng lặng ấy có thể kéo theo lỗi gián tiếp — client hết thời gian chờ, health check báo đỏ, load balancer rút máy — nhưng chính tiến trình không ghi dòng nào nói vì sao. Chỉ số trễ vòng lặp chỉ thẳng vào nguyên nhân.',
      en: 'The heartbeat resumes at once, as if nothing happened. In this experiment no error or exception reaches the logs. In real life the silence can cause indirect failures — client timeouts, red health checks, a load balancer pulling the node — but the process itself logs nothing that says why. A loop-lag metric points straight at the cause.',
    },
    2300,
    [
      { p: 'lag', op: 'point', key: 'late', x: 3300, y: 1 },
      { p: 'gauges', op: 'value', key: 'lag', value: 1, label: '1 ms', tone: 'ok' },
      out('nhịp 3300ms · trễ 1ms'),
    ],
    { sfx: 'success' }
  );

  push(
    'queue',
    { vi: 'Và nếu có 200 người cùng gọi?', en: 'And if 200 users call at once?' },
    {
      vi: 'Phép tính minh hoạ, giả định: 200 request cùng tới MỘT tiến trình, mỗi lần mất 2,871 s đồng bộ, xử lý lần lượt, không timeout, không có instance khác. Khi đó họ KHÔNG mỗi người chờ 2,9 s — họ xếp hàng: người thứ 200 chờ 199 lượt (≈ 571 s) rồi mới bắt đầu, xong sau ≈ 574 s — gần MƯỜI PHÚT. Thực tế client hoặc proxy thường cắt kết nối trước đó, nên người dùng thấy lỗi hết giờ thay vì kết quả. Đó là cách một endpoint chặn vòng lặp kéo sập cả API, và vì sao câu “máy tôi chạy nhanh mà” với một người dùng chẳng chứng minh được gì.',
      en: 'An illustrative calculation, assuming: 200 requests hit ONE process, each costs 2.871 s of synchronous work, served one after another, no timeouts, no other instances. Then they do NOT each wait 2.9 s — they queue: the 200th waits 199 turns (≈ 571 s) before starting and finishes after ≈ 574 s — nearly TEN MINUTES. In reality a client or proxy usually cuts the connection first, so users see a timeout instead of a result. This is how one loop-blocking endpoint takes down an entire API, and why “it is fast on my machine with one user” proves nothing.',
    },
    2900,
    [
      { p: 'gauges', op: 'value', key: 'served', value: 1, label: '1 / 200', tone: 'err' },
      { p: 'gauges', op: 'value', key: 'lag', value: 3000, label: '≈ 10 phút cho người thứ 200', tone: 'err' },
      out('người thứ 200 xong sau ≈ 574 s (minh hoạ)', 'err'),
    ],
    { sfx: 'error' }
  );

  push(
    'verdict',
    { vi: 'Chờ thì gần như miễn phí, NGHĨ thì không', en: 'Waiting is almost free, THINKING is not' },
    {
      vi: 'Trong lúc `await` một việc I/O — truy vấn CSDL, gọi HTTP, đọc file bất đồng bộ — vòng lặp rảnh tay chạy callback của người khác. Nhưng `await` không làm phần ĐỒNG BỘ trước hay sau nó hết chặn: đoạn mã chạy tiếp sau `await` vẫn chạy trên vòng lặp, và I/O bất đồng bộ vẫn có thể cạn tài nguyên khác (pool kết nối CSDL, threadpool). Thứ chặn vòng lặp là việc nặng CPU chạy đồng bộ: vòng lặp lớn, `JSON.parse` payload khổng lồ, mật mã đồng bộ (`pbkdf2Sync`), `fs.readFileSync`, và regex quay lui (ReDoS — giáo trình đo một chuỗi ~30 ký tự treo vòng lặp 7 giây, mỗi ký tự thêm vào gần gấp đôi thời gian).',
      en: 'While you `await` I/O — a database query, an HTTP call, an async file read — the loop is free to run other people’s callbacks. But `await` does not stop the SYNCHRONOUS code before or after it from blocking: the continuation after `await` still runs on the loop, and async I/O can still exhaust other resources (the DB connection pool, the threadpool). What blocks the loop is CPU-heavy synchronous work: big loops, `JSON.parse` on a huge payload, synchronous crypto (`pbkdf2Sync`), `fs.readFileSync`, and backtracking regex (ReDoS — the course measured a ~30-character string hanging the loop for 7 seconds, each extra character nearly doubling it).',
    },
    3000,
    [lines([])],
    { sfx: 'lock' }
  );

  return steps;
}

/* ────────────────────────────────────────────────────────────
   B — THREADPOOL BỐN LUỒNG
   ──────────────────────────────────────────────────────────── */

/** Kết quả đo thật trong giáo trình: hai đợt sóng rõ rệt. */
const WAVE_1 = [
  { task: 1, thread: 't1', ms: 49 },
  { task: 3, thread: 't2', ms: 54 },
  { task: 4, thread: 't3', ms: 61 },
  { task: 2, thread: 't4', ms: 63 },
];
const WAVE_2 = [
  { task: 5, thread: 't1', ms: 100 },
  { task: 6, thread: 't2', ms: 113 },
  { task: 7, thread: 't3', ms: 121 },
  { task: 8, thread: 't4', ms: 131 },
];

function buildPool(): SimStep[] {
  const { steps, push } = collector();

  push(
    'fire',
    { vi: 'Bắn tám lời gọi pbkdf2 cùng lúc', en: 'Fire eight pbkdf2 calls at once' },
    {
      vi: 'PBKDF2 là hàm băm mật khẩu cố ý chậm (ở đây lặp 200.000 vòng SHA-512); mỗi lời gọi là một task. `crypto.pbkdf2` là BẤT ĐỒNG BỘ — nó không chặn vòng lặp. Nhưng nó thật sự nặng CPU, nên libuv (thư viện C bên dưới Node) đẩy việc xuống threadpool: một nhóm luồng phụ, mỗi luồng (thread) là một dòng thực thi mà CPU chạy được song song với luồng khác. Mặc định pool có bốn luồng; đổi bằng biến môi trường `UV_THREADPOOL_SIZE`, đặt trước khi tiến trình khởi động.',
      en: 'PBKDF2 is a deliberately slow password hash (here 200,000 rounds of SHA-512); each call is one task. `crypto.pbkdf2` is ASYNCHRONOUS — it does not block the loop. But it is genuinely CPU-heavy, so libuv (the C library under Node) hands the work to the threadpool: a group of helper threads, each thread being a line of execution the CPU can run in parallel with others. The default pool has four threads; change it with the `UV_THREADPOOL_SIZE` environment variable, set before the process starts.',
    },
    2400,
    [
      lines([3, 4, 5, 6]),
      ...[1, 2, 3, 4, 5, 6, 7, 8].map(
        (i): PanelOp => ({ p: 'wait', op: 'push', lane: 'q', item: { id: `t${i}`, label: `task ${i}`, tone: 'warn' } })
      ),
    ],
    { sfx: 'click' }
  );

  push(
    'wave1-start',
    { vi: 'Bốn việc đầu chiếm bốn luồng', en: 'The first four take all four threads' },
    {
      vi: 'Task 1 tới 4 rời hàng chờ và có thể chạy song song thật nếu máy còn đủ nhân CPU rảnh (máy đo có 10 nhân); luồng nào chạy trên nhân nào là việc của bộ lập lịch hệ điều hành. Bốn task còn lại nằm trong hàng đợi (queue): không còn luồng nào rảnh.',
      en: 'Tasks 1 through 4 leave the queue and can run genuinely in parallel if enough CPU cores are free (the test machine had 10); which thread runs on which core is up to the OS scheduler. The other four stay in the queue: there is no free thread.',
    },
    2400,
    [
      { p: 'wait', op: 'shift', lane: 'q', n: 4 },
      ...WAVE_1.map(
        (w): PanelOp => ({
          p: 'pool',
          op: 'push',
          lane: w.thread,
          item: { id: `run${w.task}`, label: `task ${w.task}`, sub: 'đang băm', tone: 'active' },
        })
      ),
    ],
    { sfx: 'stream' }
  );

  push(
    'wave1-done',
    { vi: 'Đợt sóng thứ nhất: 49 · 54 · 61 · 63 ms', en: 'First wave: 49 · 54 · 61 · 63 ms' },
    {
      vi: 'Bốn task xong gần như cùng lúc, chênh nhau mười mấy mili giây — đúng kiểu bốn việc y hệt nhau chạy song song. Cột của biểu đồ là thời điểm task xong, tính bằng mili giây (ms) từ lúc bắn lời gọi. Số đo giáo trình: Node v22.21.0, máy 10 nhân, một lần chạy — máy khác sẽ ra số khác.',
      en: 'Four tasks finish nearly together, a dozen milliseconds apart — what four identical jobs running in parallel look like. Each bar is the moment a task finished, in milliseconds (ms) since the calls were fired. Course measurement: Node v22.21.0, 10-core machine, a single run — other machines will differ.',
    },
    2500,
    [
      ...WAVE_1.flatMap((w): PanelOp[] => [
        { p: 'pool', op: 'clear', lane: w.thread },
        { p: 'done', op: 'value', key: `task ${w.task}`, value: w.ms, label: `${w.ms}`, tone: 'ok' },
      ]),
    ],
    { sfx: 'ping' }
  );

  push(
    'wave2-start',
    { vi: 'Luồng rảnh ra, bốn việc còn lại mới được vào', en: 'Threads free up, the other four finally start' },
    {
      vi: 'Đây là chỗ nhìn thấy cái pool. Task 5–8 không chậm vì bản thân chúng chậm — chúng chỉ ĐỨNG CHỜ luồng rảnh. Thật ra mỗi luồng xong việc là lấy ngay task kế tiếp (task 5 bắt đầu khoảng 49 ms, không chờ cả đợt); hình gom lại thành hai đợt cho dễ nhìn.',
      en: 'This is where the pool becomes visible. Tasks 5–8 are not slow in themselves — they simply WAITED for a free thread. In reality each thread picks up the next task the moment it finishes (task 5 starts around 49 ms, not after the whole wave); the picture groups them into two waves for readability.',
    },
    2400,
    [
      { p: 'wait', op: 'shift', lane: 'q', n: 4 },
      ...WAVE_2.map(
        (w): PanelOp => ({
          p: 'pool',
          op: 'push',
          lane: w.thread,
          item: { id: `run${w.task}`, label: `task ${w.task}`, sub: 'đang băm', tone: 'active' },
        })
      ),
    ],
    { sfx: 'stream' }
  );

  push(
    'wave2-done',
    { vi: 'Đợt sóng thứ hai: 100 · 113 · 121 · 131 ms', en: 'Second wave: 100 · 113 · 121 · 131 ms' },
    {
      vi: 'Hai cụm cột tách bạch trên biểu đồ, khớp với một pool bốn luồng. Riêng số đo chỉ GỢI Ý giới hạn song song là 4 (nó không loại trừ nguyên nhân khác, ví dụ chỉ có bốn nhân rảnh); ghép với tài liệu Node — mặc định 4 luồng — mới thành kết luận.',
      en: 'Two clean clusters on the chart, matching a four-thread pool. The measurements alone only SUGGEST a parallelism limit of 4 (they cannot rule out other causes, such as only four free cores); combined with the Node docs — 4 threads by default — they make a conclusion.',
    },
    2600,
    [
      ...WAVE_2.flatMap((w): PanelOp[] => [
        { p: 'pool', op: 'clear', lane: w.thread },
        { p: 'done', op: 'value', key: `task ${w.task}`, value: w.ms, label: `${w.ms}`, tone: 'warn' },
      ]),
    ],
    {
      sfx: 'ping',
      teachingNote: {
        vi: 'Chỉ vào khoảng trống giữa 63 và 100ms — đó chính là cái pool.',
        en: 'Point at the gap between 63 and 100ms — that gap IS the pool.',
      },
    }
  );

  push(
    'verdict',
    { vi: 'Nâng pool thì hai đợt sóng có thể biến mất', en: 'Raise the pool and the waves can vanish' },
    {
      vi: 'Giáo trình chạy `UV_THREADPOOL_SIZE=8 node pool.js` trên máy 10 nhân và thấy cả tám task xong trong một đợt. Đó là quan sát trên máy ấy, không phải bảo đảm: nếu số luồng vượt số nhân rảnh thì các luồng giành nhau CPU và từng task chậm đi; pool lại dùng chung cho mật mã, `fs`, `dns.lookup`, zlib — tăng pool không mặc nhiên nhanh hơn, phải đo. Và nó chỉ giúp việc libuv nhận: vòng lặp `for` của bạn chạy trên luồng chính, không biến môi trường nào cứu được. Lựa chọn khi đó: worker threads (luồng JavaScript riêng — khác với threadpool của libuv), chia nhỏ việc để nhường vòng lặp, hoặc tách tiến trình; chọn theo khối việc, chi phí khởi tạo và chi phí chuyển dữ liệu — bài 2.5.',
      en: 'The course ran `UV_THREADPOOL_SIZE=8 node pool.js` on a 10-core machine and saw all eight finish in one wave. That is an observation on that machine, not a guarantee: with more threads than free cores they fight over CPU and each task slows down; the pool is also shared by crypto, `fs`, `dns.lookup` and zlib — a bigger pool is not automatically faster, measure it. And it only helps work libuv accepts: your own `for` loop runs on the main thread, and no environment variable can save it. The options then: worker threads (separate JavaScript threads — not the libuv threadpool), partitioning the work so the loop gets turns, or a separate process; choose by workload, start-up cost and data-transfer cost — lesson 2.5.',
    },
    3000,
    [lines([8, 9])],
    { sfx: 'lock' }
  );

  return steps;
}

/* ── Kịch bản ────────────────────────────────────────────────── */

export const nodejsBlockingScenario: Scenario = {
  id: 'nodejs-blocking',
  name: { vi: 'Chặn event loop — đo bằng số thật', en: 'Blocking the loop — measured' },
  tagline: {
    vi: 'Phép tính mất 2.871ms, nhịp tim trễ 2.873ms — gần như cùng một con số (số đo giáo trình, Node 22). Xem thời gian tính toán biến thành thời gian chết, rồi nhìn threadpool bốn luồng hiện ra trong số đo.',
    en: 'The computation took 2,871ms, the heartbeat was 2,873ms late — nearly the same number (course measurement, Node 22). Watch compute time become dead time, then see the four-thread pool show up in the numbers.',
  },
  icon: Activity,
  accent: '#f43f5e',
  group: 'nodejs',
  keywords: ['event loop', 'vong lap su kien', 'chan', 'blocking', 'lag', 'do tre', 'threadpool', 'libuv', 'UV_THREADPOOL_SIZE', 'pbkdf2', 'worker threads', 'ReDoS', 'nhip tim'],
  // Mọi bước dùng kind INTERNAL chỉ để lấy màu xám — đặt tên đúng nghĩa (xem types.ts).
  flowLabels: {
    INTERNAL: { vi: 'Bước trong tiến trình Node', en: 'Step inside the Node process' },
  },
  references: [
    {
      title: 'Don’t Block the Event Loop (or the Worker Pool)',
      url: 'https://nodejs.org/en/learn/asynchronous-work/dont-block-the-event-loop',
      kind: 'official',
      note: { vi: 'Node.js Learn — ReDoS, JSON DoS, partitioning, offloading', en: 'Node.js Learn — ReDoS, JSON DoS, partitioning, offloading' },
    },
    {
      title: 'Node.js CLI — UV_THREADPOOL_SIZE=size',
      url: 'https://nodejs.org/api/cli.html#uv_threadpool_sizesize',
      kind: 'official',
      note: { vi: 'Node v26 docs: mặc định 4, API nào dùng threadpool', en: 'Node v26 docs: default 4, which APIs use the threadpool' },
    },
    {
      title: 'crypto.pbkdf2()',
      url: 'https://nodejs.org/api/crypto.html#cryptopbkdf2password-salt-iterations-keylen-digest-callback',
      kind: 'official',
    },
    {
      title: 'perf_hooks.monitorEventLoopDelay()',
      url: 'https://nodejs.org/api/perf_hooks.html#perf_hooksmonitoreventloopdelayoptions',
      kind: 'official',
      note: { vi: 'Đo độ trễ event loop bằng API có sẵn', en: 'Built-in event loop delay histogram' },
    },
  ],
  lesson: {
    course: 'nodejs',
    code: '2.4',
    slug: 'nodejs-2-4-chan-event-loop',
    title: { vi: 'Chặn event loop: đo bằng số thật', en: 'Blocking the loop: measured' },
  },
  nodes: [],
  edges: [],
  panels: (opts: ScenarioOptions) => (opts.demo === 'pool' ? poolPanels : blockPanels),
  options: [
    {
      id: 'demo',
      label: { vi: 'Thí nghiệm', en: 'Experiment' },
      defaultValue: 'block',
      choices: [
        {
          value: 'block',
          label: 'Nhịp tim & vòng lặp 3e9',
          fullLabel: 'Đo độ trễ event loop',
          color: '#f43f5e',
          hint: { vi: 'thời gian tính = thời gian chết', en: 'compute time is dead time' },
        },
        {
          value: 'pool',
          label: 'Threadpool 4 luồng',
          fullLabel: '8 × crypto.pbkdf2 — hai đợt sóng',
          color: '#22d3ee',
          hint: { vi: 'nhìn thấy pool bằng số đo', en: 'see the pool in the numbers' },
        },
      ],
    },
  ],
  build: (opts: ScenarioOptions): SimStep[] => (opts.demo === 'pool' ? buildPool() : buildBlocking()),
};
