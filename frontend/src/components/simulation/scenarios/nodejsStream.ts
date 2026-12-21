/**
 * Node.js · Bài 3.3 — Stream: thí nghiệm với file 348 MB.
 *
 * Kịch bản dùng đúng ba phép đo trong giáo trình:
 *
 *   A. Đọc nguyên file rồi đếm dòng → RAM 37 MB lên 395 MB, 3.662 ms.
 *   B. Cùng phép đếm bằng stream    → RAM đỉnh 120 MB, 2.544 ms.
 *      (Nhanh hơn CHỨ KHÔNG chậm hơn — đọc khúc đầu là bắt đầu đếm được,
 *      không phải ngồi chờ 348 MB về hết.)
 *   C. pipeline read → gzip → write  → 1.169 ms, đỉnh 75 MB, 348 → 15 MB.
 *
 * Điều kiện đo (giáo trình s03-core-modules.mjs): Node v22.21.0, file mẫu
 * 348 MB, một lần chạy. Các mốc TRUNG GIAN (240 MB lúc đang nạp, 118 MB giữa
 * chừng…) là nội suy cho hoạt ảnh, không phải số đo — lời giảng phải nói rõ.
 *
 * Đồng hồ đo mức là nguyên thuỷ chính ở đây: bài học nằm ở CHIỀU CAO của cột
 * RAM, và ở chỗ nó đi ngang thay vì leo dốc.
 */

import { Waves } from 'lucide-react';
import type { PanelOp, PanelSpec } from '../panels';
import type { I18nText, Scenario, ScenarioOptions, SimStep } from '../types';

/* ── Mã nguồn ────────────────────────────────────────────────── */

const BUFFER_CODE = [
  "const data = fs.readFileSync(file);   // TOÀN BỘ file vào RAM",
  '',
  'let dong = 0;',
  'for (const ch of data) if (ch === 10) dong++;',
  '',
  "log('RAM sau :', mb(), 'MB');",
];

const STREAM_CODE = [
  'fs.createReadStream(file)',
  "  .on('data', (chunk) => {   // Buffer ≤ 64 KiB",
  '    for (const ch of chunk) if (ch === 10) dong++;',
  '  })',
  "  .on('end', () => log('đỉnh RAM:', peak, 'MB'));",
];

const PIPE_CODE = [
  "import { pipeline } from 'node:stream/promises';",
  "import { createGzip } from 'node:zlib';",
  '',
  'await pipeline(',
  '  createReadStream(src),',
  '  createGzip(),',
  "  createWriteStream(src + '.gz'),",
  ');',
];

/* ── Bố cục ──────────────────────────────────────────────────── */

const panels = (opts: ScenarioOptions): PanelSpec[] => [
  {
    id: 'code',
    kind: 'code',
    title: { vi: 'Cách làm', en: 'The approach' },
    x: 0,
    y: 0,
    w: 440,
    h: 232,
    lines: opts.mode === 'stream' ? STREAM_CODE : opts.mode === 'pipe' ? PIPE_CODE : BUFFER_CODE,
  },
  {
    id: 'gauges',
    kind: 'meter',
    title: { vi: 'Bộ nhớ tiến trình (RSS)', en: 'Process memory (RSS)' },
    hint: { vi: 'file nguồn: 348 MB', en: 'source file: 348 MB' },
    x: 0,
    y: 244,
    w: 440,
    h: 316,
    accent: '#38bdf8',
    meters: [
      {
        id: 'ram',
        label: 'RAM đang dùng',
        max: 420,
        unit: 'MB',
        threshold: 348,
        thresholdLabel: 'cỡ file 348 MB',
        accent: '#38bdf8',
      },
      { id: 'read', label: 'Đã đọc từ đĩa', max: 348, unit: 'MB', accent: '#34d399' },
      { id: 'time', label: 'Thời gian trôi qua', max: 4000, unit: 'ms', accent: '#f59e0b' },
    ],
  },
  {
    id: 'flow',
    kind: 'lanes',
    title: {
      vi: opts.mode === 'pipe' ? 'Dây chuyền: đọc → nén → ghi' : 'Dữ liệu đi qua đâu',
      en: opts.mode === 'pipe' ? 'The pipeline: read → gzip → write' : 'Where the data goes',
    },
    hint: {
      vi: opts.mode === 'buffer' ? 'nguyên file phải nằm trong RAM' : 'từng khúc tối đa 64 KiB',
      en: opts.mode === 'buffer' ? 'the whole file must sit in RAM' : 'chunks of up to 64 KiB',
    },
    x: 452,
    y: 0,
    w: 548,
    h: 300,
    lanes:
      opts.mode === 'pipe'
        ? [
            { id: 'read', label: 'Readable', sub: { vi: 'createReadStream', en: 'createReadStream' }, accent: '#34d399' },
            { id: 'gzip', label: 'Transform', sub: { vi: 'createGzip', en: 'createGzip' }, accent: '#a855f7' },
            { id: 'write', label: 'Writable', sub: { vi: 'createWriteStream', en: 'createWriteStream' }, accent: '#f59e0b' },
          ]
        : [
            { id: 'disk', label: 'Đĩa', sub: { vi: 'big.log · 348 MB', en: 'big.log · 348 MB' }, accent: '#7f92b4' },
            { id: 'ram', label: 'RAM', sub: { vi: 'vùng nhớ tiến trình', en: 'process memory' }, accent: '#38bdf8' },
            { id: 'work', label: 'Đếm dòng', sub: { vi: 'ch === 10', en: 'ch === 10' }, accent: '#34d399' },
          ],
  },
  {
    id: 'out',
    kind: 'log',
    title: { vi: 'Kết quả in ra', en: 'Program output' },
    x: 452,
    y: 312,
    w: 548,
    h: 248,
    accent: '#34d399',
    maxLines: 6,
  },
];

/* ── Tiện ích ────────────────────────────────────────────────── */

const lines = (v: number[]): PanelOp => ({ p: 'code', op: 'lines', value: v });
const out = (label: string, tone: 'ok' | 'warn' | 'err' | 'muted' = 'ok'): PanelOp => ({ p: 'out', op: 'push', item: { label, tone } });
const gauge = (key: string, value: number, label?: string, tone?: 'ok' | 'warn' | 'err'): PanelOp => ({
  p: 'gauges',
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
   A — ĐỌC NGUYÊN FILE
   ──────────────────────────────────────────────────────────── */

function buildBuffered(): SimStep[] {
  const { steps, push } = collector();

  push(
    'before',
    { vi: 'Trước khi bắt đầu: 37 MB', en: 'Before we start: 37 MB' },
    {
      vi: 'Đồng hồ trên đo RSS (Resident Set Size) — lượng RAM thật hệ điều hành đang cấp cho tiến trình, gồm heap JavaScript, Buffer, mã đã nạp… Một tiến trình Node gần như rỗng chiếm khoảng 37 MB. Việc cần làm: đếm số dòng trong một file log 348 MB. Cách hiển nhiên nhất là đọc nó ra rồi đếm. Số đo trong kịch bản lấy từ giáo trình (Node v22.21.0, một lần chạy) — máy khác sẽ khác.',
      en: 'The gauge measures RSS (Resident Set Size) — the real RAM the OS has given the process, covering the JavaScript heap, Buffers, loaded code… A nearly empty Node process sits at about 37 MB. The task: count the lines in a 348 MB log file. The obvious approach is to read it and count. The numbers come from the course (Node v22.21.0, a single run) — other machines will differ.',
    },
    2200,
    [
      lines([1]),
      gauge('ram', 37, '37 MB', 'ok'),
      gauge('read', 0, '0 MB'),
      gauge('time', 0, '0 ms'),
      { p: 'flow', op: 'push', lane: 'disk', item: { id: 'f', label: 'big.log', sub: '348 MB · 6 triệu dòng', tone: 'idle' } },
      out('RAM trước : 37 MB'),
    ],
    { sfx: 'click' }
  );

  push(
    'loading',
    { vi: 'readFileSync — nạp toàn bộ vào bộ nhớ', en: 'readFileSync — the entire file into memory' },
    {
      vi: '`readFileSync` cấp MỘT Buffer (vùng nhớ byte thô) to bằng cả file rồi đổ dữ liệu vào. Không có gì được đếm cho tới khi byte cuối cùng về tới nơi. Trong lúc đó RSS phình lên xấp xỉ cỡ file. Chữ `Sync` (đồng bộ) còn có nghĩa thứ hai: cả event loop đứng im suốt quãng này. Các số trên đồng hồ ở bước này là nội suy cho hoạt ảnh, không phải số đo.',
      en: '`readFileSync` allocates ONE Buffer (a block of raw bytes) as big as the whole file and fills it. Nothing gets counted until the last byte has arrived. Meanwhile RSS swells by roughly the file size. And `Sync` (synchronous) carries a second meaning: the whole event loop stands still throughout. The gauge values at this step are interpolated for the animation, not measurements.',
    },
    2600,
    [
      gauge('ram', 240, '≈ 240 MB (nội suy)', 'warn'),
      gauge('read', 240, '≈ 240 MB'),
      gauge('time', 2400, '≈ 2.400 ms', 'warn'),
      { p: 'flow', op: 'push', lane: 'ram', item: { id: 'blob', label: 'toàn bộ 348 MB', sub: 'một Buffer duy nhất', tone: 'warn' } },
    ],
    { sfx: 'stream' }
  );

  push(
    'peak',
    { vi: 'RAM 395 MB — gấp hơn 10 lần lúc đầu', en: 'RAM 395 MB — more than 10× the start' },
    {
      vi: 'Số đo: 395 MB ≈ 348 MB của Buffer + 37 MB nền + khoảng 10 MB phần khác (cấp phát khi chạy vòng đếm, trang nhớ của mã đã nạp…). RSS là con số hệ điều hành báo, không cộng trừ khít từng byte. Trên một VPS 512 MB, tiến trình bắt đầu sát giới hạn — bị OOM killer (cơ chế hệ điều hành giết tiến trình khi hết RAM) hạ hay không còn tuỳ giới hạn container, swap và tiến trình khác. Với `readFileSync`, hai request tới cùng tiến trình chạy LẦN LƯỢT (request thứ hai chờ thêm cả 3,6 s); còn với `fs.readFile` bất đồng bộ hoặc nhiều tiến trình, hai bản 348 MB có thể cùng nằm trong RAM — gần 800 MB.',
      en: 'Measured: 395 MB ≈ 348 MB of Buffer + 37 MB baseline + about 10 MB of other things (allocations during the counting loop, pages of loaded code…). RSS is what the OS reports; it does not add up byte for byte. On a 512 MB VPS the process is now close to the limit — whether the OOM killer (the OS mechanism that kills a process when RAM runs out) takes it depends on the container limit, swap and other processes. With `readFileSync`, two requests to the same process run ONE AFTER ANOTHER (the second waits another 3.6 s); with async `fs.readFile` or several processes, two 348 MB copies can sit in RAM at once — nearly 800 MB.',
    },
    2600,
    [gauge('ram', 395, '395 MB', 'err'), gauge('read', 348, '348 MB', 'ok'), gauge('time', 3200, '≈ 3.200 ms', 'warn'), out('RAM sau  : 395 MB', 'err')],
    {
      sfx: 'buzz',
      teachingNote: {
        vi: 'Hỏi lớp: VPS của bạn có bao nhiêu RAM? File lớn nhất người dùng tải lên là bao nhiêu?',
        en: 'Ask the class: how much RAM does your VPS have? How big is the largest file a user can upload?',
      },
    }
  );

  push(
    'count',
    { vi: 'Giờ mới đếm — xong sau 3.662 ms', en: 'Only now does it count — done in 3,662 ms' },
    {
      vi: 'Mã đếm byte `10` (ký tự xuống dòng LF) — bằng số dòng khi mọi dòng, kể cả dòng cuối, kết thúc bằng LF như file mẫu này; dòng cuối thiếu LF thì phải cộng 1. Kết quả: sáu triệu. Đúng, nhưng cái giá là giữ nguyên file trong bộ nhớ suốt quãng đó chỉ để đếm ký tự xuống dòng.',
      en: 'The code counts byte `10` (the LF newline) — equal to the line count when every line, including the last, ends in LF as in this sample file; if the last line lacks one, add 1. Result: six million. Correct, but the price was holding the whole file in memory the entire time just to count newline characters.',
    },
    2500,
    [
      lines([3, 4]),
      { p: 'flow', op: 'push', lane: 'work', item: { label: 'đếm 6.000.000', sub: 'ch === 10', tone: 'ok' } },
      gauge('time', 3662, '3.662 ms', 'err'),
      out('dòng: 6000000 | thời gian: 3662 ms', 'warn'),
    ],
    { sfx: 'ping' }
  );

  push(
    'verdict',
    { vi: 'Chi phí tỉ lệ THUẬN với cỡ file', en: 'Cost scales WITH file size' },
    {
      vi: 'Đây là một hình dạng rất nguy hiểm trong backend: chạy ngon với file mẫu 2 MB lúc phát triển, sập khi khách hàng tải lên file 2 GB (đọc nguyên file trên 2 GiB còn bị Node từ chối hẳn với lỗi `ERR_FS_FILE_TOO_LARGE` — tài liệu ghi cho `fs.readFile()`). Chọn "Đọc bằng stream" để xem cùng phép đếm ấy tốn bao nhiêu.',
      en: 'This is a very dangerous shape in backend work: fine with the 2 MB sample in development, down when a customer uploads 2 GB (reading a whole file over 2 GiB is refused outright with `ERR_FS_FILE_TOO_LARGE` — documented for `fs.readFile()`). Pick "Read with a stream" to see what the same count costs.',
    },
    2700,
    [lines([])],
    { sfx: 'error' }
  );

  return steps;
}

/* ────────────────────────────────────────────────────────────
   B — ĐỌC BẰNG STREAM
   ──────────────────────────────────────────────────────────── */

function buildStream(): SimStep[] {
  const { steps, push } = collector();

  push(
    'open',
    { vi: 'Mở luồng đọc, chưa đọc gì cả', en: 'Open the stream, read nothing yet' },
    {
      vi: 'Stream (luồng) là cách xử lý dữ liệu theo từng khúc (chunk) thay vì đợi đủ cả khối. `createReadStream` tạo một Readable stream: nó mở file và đưa dữ liệu tới dần. Mỗi sự kiện `data` trao cho bạn một Buffer tối đa `highWaterMark` byte — mặc định 64 KiB với `fs.createReadStream` (khúc cuối có thể nhỏ hơn).',
      en: 'A stream processes data chunk by chunk instead of waiting for the whole thing. `createReadStream` creates a Readable stream: it opens the file and delivers data progressively. Each `data` event hands you a Buffer of at most `highWaterMark` bytes — 64 KiB by default for `fs.createReadStream` (the last chunk may be smaller).',
    },
    2300,
    [
      lines([1, 2]),
      gauge('ram', 37, '37 MB', 'ok'),
      gauge('read', 0, '0 MB'),
      gauge('time', 0, '0 ms'),
      { p: 'flow', op: 'push', lane: 'disk', item: { id: 'f', label: 'big.log', sub: '348 MB', tone: 'idle' } },
      out('RAM trước : 37 MB'),
    ],
    { sfx: 'click' }
  );

  push(
    'chunk-1',
    { vi: 'Khúc đầu tiên: 64 KiB', en: 'First chunk: 64 KiB' },
    {
      vi: 'Đếm bắt đầu NGAY từ khúc đầu — không phải chờ 348 MB về hết. Trong thí nghiệm này, đó là một lý do stream xong sớm hơn: trong khi JavaScript đếm khúc hiện tại, libuv có thể đã đọc khúc kế tiếp, nên đọc đĩa và đếm chồng lên nhau. Khúc 64 KiB chứa khoảng 1.100 dòng (file trung bình ~58 byte/dòng).',
      en: 'Counting starts on the very first chunk — no waiting for 348 MB to arrive. In this experiment that is one reason streaming finished sooner: while JavaScript counts the current chunk, libuv may already be reading the next, so disk reads and counting overlap. A 64 KiB chunk holds about 1,100 lines (the file averages ~58 bytes per line).',
    },
    2300,
    [
      lines([2, 3]),
      { p: 'flow', op: 'push', lane: 'ram', item: { id: 'c1', label: 'chunk', sub: '≤ 64 KiB', tone: 'ok' } },
      { p: 'flow', op: 'push', lane: 'work', item: { label: 'đếm 1.100 dòng', tone: 'ok' } },
      gauge('ram', 38, '≈ 38 MB (minh hoạ)', 'ok'),
      gauge('read', 0.0625, '64 KiB'),
      gauge('time', 1, '≈ 1 ms (minh hoạ)'),
    ],
    { sfx: 'blip' }
  );

  push(
    'chunk-n',
    { vi: 'Khúc cũ được thu hồi, khúc mới vào chỗ đó', en: 'The old chunk is freed, the new one takes its place' },
    {
      vi: 'Đây là điểm mấu chốt: chương trình KHÔNG giữ cả file. Tại một thời điểm có thể có vài khúc — khúc đang đếm, khúc trong bộ đệm nội bộ của stream, và những khúc đã đếm xong nhưng bộ dọn rác (GC) chưa thu hồi; vì thế RSS vẫn lên tới cả trăm MB chứ không chỉ 64 KiB. Nhưng phần đó bị chặn trên, không leo theo cỡ file: cột RAM đi gần như ngang. Số trên đồng hồ giữa chừng là nội suy (3.400.000 dòng ≈ 200/348 của 6 triệu).',
      en: 'This is the crux: the program does NOT hold the whole file. At any moment there may be a few chunks — the one being counted, some in the stream’s internal buffer, and finished ones the garbage collector (GC) has not reclaimed yet; that is why RSS still reaches about a hundred MB rather than 64 KiB. But that amount is bounded and does not climb with file size: the RAM bar stays nearly flat. Mid-run gauge values are interpolated (3,400,000 lines ≈ 200/348 of 6 million).',
    },
    2600,
    [
      { p: 'flow', op: 'clear', lane: 'ram' },
      { p: 'flow', op: 'push', lane: 'ram', item: { id: 'c2', label: 'chunk', sub: '≤ 64 KiB', tone: 'ok' } },
      { p: 'flow', op: 'clear', lane: 'work' },
      { p: 'flow', op: 'push', lane: 'work', item: { label: 'đếm 3.400.000 dòng', tone: 'ok' } },
      gauge('ram', 118, '≈ 118 MB (nội suy)', 'ok'),
      gauge('read', 200, '≈ 200 MB'),
      gauge('time', 1500, '≈ 1.500 ms'),
    ],
    {
      sfx: 'stream',
      teachingNote: {
        vi: 'Chỉ vào cột RAM: nó gần như ĐỨNG YÊN trong khi cột "đã đọc" chạy tới 348.',
        en: 'Point at the RAM bar: it nearly STAYS PUT while the "read" bar runs to 348.',
      },
    }
  );

  push(
    'done',
    { vi: 'Đỉnh RAM 120 MB · xong sau 2.544 ms', en: 'Peak RAM 120 MB · done in 2,544 ms' },
    {
      vi: 'Cùng sáu triệu dòng. Trong thí nghiệm này 395 MB xuống 120 MB, và 3.662 ms xuống 2.544 ms — vừa nhẹ hơn vừa nhanh hơn. Đừng coi đó là luật: tốc độ còn tuỳ máy, phiên bản Node, file có nằm sẵn trong cache của hệ điều hành không, và việc làm trên mỗi khúc. Stream cũng có giá: mã phức tạp hơn (một dòng hay một ký tự nhiều byte có thể bị cắt ngang giữa hai khúc), và phải xử lý lỗi giữa chừng.',
      en: 'The same six million lines. In this experiment 395 MB dropped to 120 MB and 3,662 ms to 2,544 ms — lighter AND faster. Do not treat that as a law: speed also depends on the machine, the Node version, whether the file is already in the OS cache, and the work done per chunk. Streams have a price too: more complex code (a line or a multi-byte character can be split across two chunks), and errors mid-way must be handled.',
    },
    2700,
    [
      lines([5]),
      { p: 'flow', op: 'clear', lane: 'ram' },
      { p: 'flow', op: 'clear', lane: 'work' },
      { p: 'flow', op: 'push', lane: 'work', item: { label: 'đếm 6.000.000 dòng', tone: 'ok' } },
      gauge('ram', 120, '120 MB — ĐỈNH', 'ok'),
      gauge('read', 348, '348 MB', 'ok'),
      gauge('time', 2544, '2.544 ms', 'ok'),
      out('đỉnh RAM  : 120 MB', 'ok'),
      out('dòng: 6000000 | thời gian: 2544 ms', 'ok'),
    ],
    { sfx: 'success' }
  );

  push(
    'verdict',
    { vi: 'Bộ nhớ gần như không còn phụ thuộc cỡ file', en: 'Memory barely depends on file size any more' },
    {
      vi: 'Với cùng cách đếm, file 2 GB nhiều khả năng cũng chỉ cần bộ nhớ cỡ như trên — không phải đúng từng MB, vì RSS còn tuỳ GC và bộ đệm. Đó là lý do server nên chảy file từ kho lưu trữ ra response (hoặc trao link ký sẵn để client tải thẳng từ kho) thay vì đọc cả file vào biến: phục vụ một video 500 MB theo kiểu đọc hết có thể cần tới 500 MB RAM cho mỗi lượt tải đang diễn ra, nếu các bản đó không được dùng chung.',
      en: 'With the same counting approach, a 2 GB file most likely needs about the same memory — not to the MB, because RSS also depends on GC and buffering. That is why a server should stream files from storage to the response (or hand out a signed link so the client downloads straight from storage) instead of reading the whole file into a variable: serving a 500 MB video the buffered way can cost up to 500 MB of RAM per in-flight download, unless those copies are shared.',
    },
    2800,
    [lines([])],
    { sfx: 'lock' }
  );

  return steps;
}

/* ────────────────────────────────────────────────────────────
   C — PIPELINE: ĐỌC → NÉN → GHI
   ──────────────────────────────────────────────────────────── */

function buildPipeline(): SimStep[] {
  const { steps, push } = collector();

  push(
    'setup',
    { vi: 'Ba luồng nối vào nhau', en: 'Three streams chained together' },
    {
      vi: 'Readable (nguồn đọc) đọc từ đĩa, Transform (vừa nhận vừa phát, biến đổi dữ liệu) nén bằng gzip (định dạng nén phổ biến, gói trong module `zlib`), Writable (đích ghi) ghi ra file mới. Dữ liệu chảy một chiều qua cả ba, mỗi lần một ít, nên KHÔNG lúc nào cả file nằm nguyên vẹn trong bộ nhớ.',
      en: 'A Readable (the source) reads from disk, a Transform (both receives and emits, changing the data) compresses it with gzip (a common compression format, from the `zlib` module), a Writable (the destination) writes a new file. Data flows one way through all three, a little at a time, so the whole file is NEVER in memory at once.',
    },
    2400,
    [
      lines([4, 5, 6, 7, 8]),
      gauge('ram', 37, '37 MB', 'ok'),
      gauge('read', 0, '0 MB'),
      gauge('time', 0, '0 ms'),
      out('nguồn: 348.0 MB'),
    ],
    { sfx: 'click' }
  );

  push(
    'flowing',
    { vi: 'Ba chặng cùng chạy một lúc', en: 'All three stages run at once' },
    {
      vi: 'Ba chặng CÓ THỂ chồng lên nhau: trong khi chặng ghi đang xả dữ liệu ra đĩa thì chặng nén xử lý phần sau và chặng đọc lấy phần sau nữa. Nhãn n / n+1 / n+2 là hình minh hoạ — khúc ra khỏi gzip không ứng một-một với khúc đọc vào, và thứ tự chạy thật do libuv và zlib quyết định. Số trên đồng hồ ở bước này là nội suy.',
      en: 'The three stages CAN overlap: while the write stage flushes data to disk, gzip works on later data and the read stage fetches later still. The n / n+1 / n+2 labels are an illustration — chunks leaving gzip do not map one-to-one to chunks read in, and the real ordering is up to libuv and zlib. Gauge values at this step are interpolated.',
    },
    2600,
    [
      { p: 'flow', op: 'push', lane: 'read', item: { id: 'p_read', label: 'chunk n+2', sub: '≤ 64 KiB', tone: 'ok' } },
      { p: 'flow', op: 'push', lane: 'gzip', item: { id: 'p_gzip', label: 'chunk n+1', sub: 'đang nén', tone: 'info' } },
      { p: 'flow', op: 'push', lane: 'write', item: { id: 'p_write', label: 'chunk n', sub: 'đang ghi', tone: 'warn' } },
      gauge('ram', 68, '≈ 68 MB (nội suy)', 'ok'),
      gauge('read', 180, '≈ 180 MB'),
      gauge('time', 600, '≈ 600 ms'),
    ],
    { sfx: 'stream' }
  );

  push(
    'backpressure',
    { vi: 'Áp lực ngược — thứ làm cho stream hoạt động được', en: 'Backpressure — what makes streams work' },
    {
      vi: 'Áp lực ngược (backpressure) là tín hiệu "chậm lại" truyền NGƯỢC chiều dữ liệu, từng chặng một. Khi bộ đệm của một chặng đạt ngưỡng `highWaterMark`, `write()` vào chặng đó trả về `false`; `pipeline` (qua cơ chế pipe) liền tạm dừng chặng phía trước cho tới khi chặng sau phát sự kiện `drain` ("đã vơi, gửi tiếp"). `highWaterMark` là NGƯỠNG để dừng hỏi thêm, không phải trần RAM tuyệt đối. Không có cơ chế này thì dữ liệu chất đống trong RAM — đúng cái vụ nổ mà ta dùng stream để tránh.',
      en: 'Backpressure is a "slow down" signal travelling AGAINST the data flow, stage by stage. When a stage’s buffer reaches its `highWaterMark`, `write()` into it returns `false`; `pipeline` (via the pipe mechanism) then pauses the stage upstream until the downstream stage emits `drain` ("drained, send more"). `highWaterMark` is a THRESHOLD for asking for more, not a hard memory cap. Without it, data piles up in memory — the exact blow-up streams were meant to avoid.',
    },
    2800,
    [
      { p: 'flow', op: 'tone', lane: 'write', key: 'p_write', tone: 'err', sub: 'write() = false' },
      { p: 'flow', op: 'tone', lane: 'read', key: 'p_read', tone: 'muted', sub: 'tự tạm dừng' },
      gauge('ram', 75, '75 MB — vẫn phẳng', 'ok'),
    ],
    {
      sfx: 'buzz',
      teachingNote: {
        vi: 'Đây là câu trả lời cho "tại sao stream không làm tràn RAM khi đích chậm".',
        en: 'This answers "why streams do not blow up RAM when the destination is slow".',
      },
    }
  );

  push(
    'done',
    { vi: '348 MB → 15 MB trong 1.169 ms, đỉnh 75 MB', en: '348 MB → 15 MB in 1,169 ms, peak 75 MB' },
    {
      vi: 'Số đo giáo trình: nén xong cả file trong 1.169 ms, RSS đỉnh 75 MB. Tỉ lệ 348 → 15 MB là vì file log lặp lại rất nhiều; nội dung khác, mức nén khác hay máy khác sẽ ra tỉ lệ và thời gian khác. Nén cũng là việc khác hẳn đếm dòng, nên đừng so thời gian của nhánh này với hai nhánh kia. Nếu làm theo kiểu đọc hết thì cần 348 MB cho bản gốc, cộng thêm chỗ cho bản nén.',
      en: 'Course measurement: the whole file compressed in 1,169 ms with a 75 MB RSS peak. The 348 → 15 MB ratio comes from a very repetitive log file; other content, compression levels or machines give different ratios and times. Compressing is also a different job from counting lines, so do not compare this branch’s time with the other two. The buffered way would need 348 MB for the original, plus room for the compressed copy.',
    },
    2700,
    [
      { p: 'flow', op: 'clear' },
      gauge('ram', 75, '75 MB — ĐỈNH', 'ok'),
      gauge('read', 348, '348 MB', 'ok'),
      gauge('time', 1169, '1.169 ms', 'ok'),
      out('nén xong trong 1169 ms | đỉnh RAM: 75 MB', 'ok'),
      out('gốc: 348.0 MB → nén: 15.0 MB', 'ok'),
    ],
    { sfx: 'success' }
  );

  push(
    'verdict',
    { vi: 'Nên ưu tiên pipeline hơn a.pipe(b).pipe(c)', en: 'Prefer pipeline over a.pipe(b).pipe(c)' },
    {
      vi: '`.pipe()` KHÔNG chuyển lỗi dọc dây chuyền và không tự dọn: theo tài liệu Node, nếu Readable báo lỗi thì đích Writable không tự đóng — bạn phải tự đóng từng stream, không thì có thể rò bộ nhớ hoặc file descriptor. Viết tay cẩn thận vẫn được, chỉ dễ sót. `pipeline` gọi `destroy` cho các stream khi có lỗi (trừ stream đã kết thúc hoặc đã đóng) và cho bạn MỘT chỗ để bắt lỗi. Lưu ý của tài liệu: nó có thể để lại listener trên stream sau khi xong, và với HTTP thì huỷ stream request có thể đóng luôn socket trước khi kịp gửi phản hồi.',
      en: '`.pipe()` does NOT forward errors along the chain and does not clean up: per the Node docs, if the Readable errors the Writable destination is not closed automatically — you must close each stream yourself or risk leaking memory or file descriptors. Careful manual handling works, it is just easy to miss. `pipeline` calls `destroy` on the streams when an error occurs (except streams that already ended or closed) and gives you ONE place to catch errors. Caveats from the docs: it can leave listeners attached afterwards, and with HTTP, destroying the request stream can close the socket before a response is sent.',
    },
    3000,
    [lines([1, 2])],
    { sfx: 'lock' }
  );

  return steps;
}

/* ── Kịch bản ────────────────────────────────────────────────── */

export const nodejsStreamScenario: Scenario = {
  id: 'nodejs-stream',
  name: { vi: 'Stream — thí nghiệm file 348 MB', en: 'Streams — the 348 MB experiment' },
  tagline: {
    vi: 'Cùng một phép đếm dòng (số đo giáo trình, Node 22): đọc hết file tốn 395 MB RAM và 3.662 ms, đọc bằng stream tốn 120 MB và 2.544 ms. Trong thí nghiệm này nhẹ hơn VÀ nhanh hơn — xem vì sao, và khi nào thì không.',
    en: 'The same line count (course measurement, Node 22): reading the whole file costs 395 MB and 3,662 ms; streaming costs 120 MB and 2,544 ms. In this experiment lighter AND faster — see why, and when it is not.',
  },
  icon: Waves,
  accent: '#38bdf8',
  group: 'nodejs',
  keywords: ['stream', 'luong', 'readFileSync', 'createReadStream', 'pipeline', 'pipe', 'gzip', 'backpressure', 'ap luc nguoc', 'highWaterMark', 'drain', 'RSS', 'RAM', 'buffer', 'chunk'],
  flowLabels: {
    INTERNAL: { vi: 'Bước trong tiến trình Node', en: 'Step inside the Node process' },
  },
  references: [
    {
      title: 'Node.js Stream — Buffering',
      url: 'https://nodejs.org/api/stream.html#buffering',
      kind: 'official',
      note: { vi: 'Node v26 docs: highWaterMark là ngưỡng, không phải giới hạn; write() trả false', en: 'Node v26 docs: highWaterMark is a threshold, not a limit; write() returns false' },
    },
    {
      title: 'stream.pipeline(source[, ...transforms], destination, callback)',
      url: 'https://nodejs.org/api/stream.html#streampipelinesource-transforms-destination-callback',
      kind: 'official',
      note: { vi: 'destroy khi lỗi, ngoại lệ, listener còn sót, lưu ý HTTP', en: 'destroy on error, exceptions, dangling listeners, HTTP caveat' },
    },
    {
      title: 'fs.createReadStream(path[, options])',
      url: 'https://nodejs.org/api/fs.html#fscreatereadstreampath-options',
      kind: 'official',
      note: { vi: 'highWaterMark mặc định 64 * 1024', en: 'Default highWaterMark 64 * 1024' },
    },
    {
      title: 'Backpressuring in Streams',
      url: 'https://nodejs.org/en/learn/modules/backpressuring-in-streams',
      kind: 'learn',
    },
  ],
  lesson: {
    course: 'nodejs',
    code: '3.3',
    slug: 'nodejs-3-3-stream',
    title: { vi: 'Stream: thí nghiệm với file 348 MB', en: 'Streams: the 348 MB experiment' },
  },
  nodes: [],
  edges: [],
  panels,
  options: [
    {
      id: 'mode',
      label: { vi: 'Cách xử lý file 348 MB', en: 'How to process the 348 MB file' },
      defaultValue: 'buffer',
      choices: [
        {
          value: 'buffer',
          label: 'Đọc hết vào RAM',
          fullLabel: 'readFileSync — 395 MB, 3.662 ms',
          color: '#f43f5e',
          hint: { vi: 'chi phí tỉ lệ thuận cỡ file', en: 'cost scales with file size' },
        },
        {
          value: 'stream',
          label: 'Đọc bằng stream',
          fullLabel: 'createReadStream — 120 MB, 2.544 ms',
          color: '#34d399',
          hint: { vi: 'RAM gần như đi ngang theo cỡ file', en: 'RAM stays nearly flat as files grow' },
        },
        {
          value: 'pipe',
          label: 'pipeline + gzip',
          fullLabel: 'đọc → nén → ghi, 348 MB còn 15 MB',
          color: '#a855f7',
          hint: { vi: 'ba chặng có thể chạy chồng lên nhau', en: 'three stages that can overlap' },
        },
      ],
    },
  ],
  build: (opts: ScenarioOptions): SimStep[] =>
    opts.mode === 'stream' ? buildStream() : opts.mode === 'pipe' ? buildPipeline() : buildBuffered(),
};
