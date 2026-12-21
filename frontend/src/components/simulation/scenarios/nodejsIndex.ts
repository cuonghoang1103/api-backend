/**
 * Node.js · Bài 7.5 — Chỉ mục, và cách đọc EXPLAIN ANALYZE.
 *
 * Mọi số đo lấy nguyên từ giáo trình (s07-prisma.mjs: Node v22.21.0,
 * PostgreSQL 15.4, Prisma 7.9.1, máy local), đo trên bảng "Note" 751.000 dòng,
 * sau một lệnh `ANALYZE` tường minh. Mỗi con số là MỘT lần chạy — không suy
 * ra cho workload khác:
 *
 *   trước chỉ mục : 28,618 ms · 30.233 trang 8KB (≈236MB) · Sort top-N heapsort
 *   sau chỉ mục   :  0,129 ms ·      5 trang     · KHÔNG còn node Sort
 *                   → nhanh hơn ~222 lần (28,618 / 0,129) trong lần đo này
 *
 *   ghi 50.000 dòng:  2 chỉ mục 336ms · 3 chỉ mục 382ms (+14%) · 6 chỉ mục 552ms (+64%)
 *   chỉ mục vô hiệu:  slug =        0,065 ms  (Index Scan)
 *                     lower(slug) = 71,771 ms (Seq Scan — chậm hơn 1100 lần)
 *                     LIKE '%4242' 35,947 ms
 *                     count(*)     40,018 ms
 *
 * Kế hoạch thực thi là nhân vật chính của bài này, nên panel log được đặt to
 * nhất và các dòng plan được đẩy vào ĐÚNG THỨ TỰ NÓ CHẠY (từ trong ra ngoài)
 * chứ không theo thứ tự in ra — đó chính là kỹ năng bài học muốn dạy.
 */

import { Search } from 'lucide-react';
import type { PanelOp, PanelSpec } from '../panels';
import type { I18nText, Scenario, ScenarioOptions, SimStep } from '../types';

/* ── Mã nguồn ────────────────────────────────────────────────── */

const QUERY_CODE = [
  'EXPLAIN (ANALYZE, BUFFERS)',
  'SELECT id, title FROM "Note"',
  ' WHERE "authorId" = 7',
  ' ORDER BY "createdAt" DESC',
  ' LIMIT 20;',
  '',
  '-- bảng có 751.000 dòng, đã chạy ANALYZE',
];

const INDEX_CODE = [
  '// chỉ mục là một phần của mô hình dữ liệu,',
  '// không phải bản vá nóng trên production',
  'model Note {',
  '  …',
  '  @@index([authorId, createdAt(sort: Desc)])',
  '}',
  '',
  '$ npx prisma migrate dev --name index_note_author_created',
  '# production: npx prisma migrate deploy',
];

const WRITE_CODE = [
  '-- chèn 50.000 dòng vào cùng một bảng,',
  '-- chỉ khác số chỉ mục đang có trên bảng đó',
  '',
  '2 chỉ mục  (pk + unique slug)',
  '3 chỉ mục  (+ authorId,createdAt)',
  '6 chỉ mục  (+ title, pinned, updatedAt)',
  '',
  '-- chỉ mục nào không ai dùng?',
  'SELECT * FROM pg_stat_user_indexes',
  ' WHERE idx_scan = 0;',
];

const DEFEAT_CODE = [
  "WHERE slug = 'bulk-4242'",
  '',
  "WHERE lower(slug) = 'bulk-4242'",
  '',
  "WHERE slug LIKE '%4242'",
  '',
  "WHERE title = 'Ghi chú số 4242'",
  '',
  'SELECT count(*) FROM "Note";',
];

/* ── Bố cục ──────────────────────────────────────────────────── */

const panels = (opts: ScenarioOptions): PanelSpec[] => {
  const writes = opts.mode === 'writes';
  return [
    {
      id: 'code',
      kind: 'code',
      title: { vi: 'Truy vấn', en: 'The query' },
      x: 0,
      y: 0,
      w: 436,
      h: 252,
      lines:
        opts.mode === 'after' ? INDEX_CODE : writes ? WRITE_CODE : opts.mode === 'defeated' ? DEFEAT_CODE : QUERY_CODE,
    },
    {
      id: 'gauges',
      kind: 'meter',
      title: { vi: 'Cái giá của một lần chạy', en: 'What one execution costs' },
      hint: { vi: 'bảng "Note" · 751.000 dòng', en: '"Note" table · 751,000 rows' },
      x: 0,
      y: 264,
      w: 436,
      h: 296,
      accent: '#f59e0b',
      meters: [
        { id: 'ms', label: 'Execution Time', max: 75, unit: 'ms', threshold: 1, thresholdLabel: 'ngưỡng dễ chịu', accent: '#f43f5e' },
        { id: 'pages', label: 'Lượt chạm khối 8KB (Buffers)', max: 30_233, unit: 'khối', accent: '#f59e0b' },
        { id: 'thrown', label: 'Dòng đọc lên rồi vứt đi', max: 500_000, unit: 'dòng', accent: '#a78bfa' },
      ],
    },
    {
      id: 'plan',
      kind: 'log',
      title: { vi: 'Kế hoạch thực thi', en: 'The execution plan' },
      file: 'EXPLAIN (ANALYZE, BUFFERS)',
      x: 448,
      y: 0,
      w: 552,
      h: 244,
      accent: '#34d399',
      maxLines: 11,
    },
    {
      id: 'cost',
      kind: 'chart',
      mode: 'bar',
      title: writes
        ? { vi: 'Chèn 50.000 dòng (ms)', en: 'Inserting 50,000 rows (ms)' }
        : { vi: 'Cùng một truy vấn, cùng một bảng (ms)', en: 'Same query, same table (ms)' },
      x: 448,
      y: 256,
      w: 552,
      h: 304,
      accent: '#f43f5e',
      unit: 'ms',
      max: writes ? 620 : 78,
    },
  ];
};

/* ── Tiện ích ────────────────────────────────────────────────── */

const lines = (v: number[]): PanelOp => ({ p: 'code', op: 'lines', value: v });
const plan = (label: string, tone: 'ok' | 'warn' | 'err' | 'muted' = 'muted'): PanelOp => ({
  p: 'plan',
  op: 'push',
  item: { label, tone },
});
const gauge = (key: string, value: number, label?: string, tone?: 'ok' | 'warn' | 'err'): PanelOp => ({
  p: 'gauges',
  op: 'value',
  key,
  value,
  label,
  tone,
});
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
   A — TRƯỚC KHI CÓ CHỈ MỤC: ĐỌC TRỌN BẢNG
   ──────────────────────────────────────────────────────────── */

function buildBefore(): SimStep[] {
  const { steps, push } = collector();

  push(
    'query',
    { vi: 'Truy vấn bình thường nhất mà một API từng chạy', en: 'The most ordinary query an API ever runs' },
    {
      vi: '"Hai mươi ghi chú mới nhất của một tác giả." Không có gì lạ trong câu SQL này, và đó chính là vấn đề — nhìn vào code thì không biết được nó tốn bao nhiêu. `EXPLAIN (ANALYZE, BUFFERS)` CHẠY THẬT câu truy vấn rồi in kế hoạch thực thi dạng cây: mỗi dòng `->` là một node (một bước). `cost=a..b` là ƯỚC LƯỢNG của bộ lập kế hoạch, tính bằng đơn vị tuỳ ý — KHÔNG phải ms (a: chi phí trước khi ra dòng đầu, b: tổng); `actual time` là ms đo thật; `rows` là số dòng; `loops` là số lần node chạy. Số trong kịch bản: một lần chạy trên máy local, PostgreSQL 15.4, sau ANALYZE.',
      en: '"The twenty most recent notes by one author." Nothing about this SQL looks unusual, and that is the problem — you cannot tell what it costs by reading it. `EXPLAIN (ANALYZE, BUFFERS)` really RUNS the query and prints the execution plan as a tree: each `->` line is a node (a step). `cost=a..b` is the planner’s ESTIMATE in arbitrary units — NOT ms (a: cost before the first row, b: total); `actual time` is measured ms; `rows` is the row count; `loops` is how many times the node ran. The numbers here: one run on a local machine, PostgreSQL 15.4, after ANALYZE.',
    },
    2400,
    [
      lines([2, 3, 4, 5]),
      gauge('ms', 0, '—'),
      gauge('pages', 0, '—'),
      gauge('thrown', 0, '—'),
      plan('Limit  (cost=33881.63..33883.97 rows=20)'),
    ],
    { sfx: 'click' }
  );

  push(
    'seqscan',
    { vi: 'Đọc từ TRONG RA NGOÀI — và trong cùng là Seq Scan', en: 'Read it INSIDE OUT — and innermost is a Seq Scan' },
    {
      vi: 'Kế hoạch in ra từ ngoài vào, nhưng dữ liệu chảy từ trong ra. Node trong cùng — Seq Scan (quét tuần tự: đọc mọi dòng của bảng) — nói: PostgreSQL đã đọc toàn bộ bảng, cùng hai worker song song (Parallel), chỉ để tìm các dòng của tác giả số 7. Phía trên, Sort sắp xếp theo `createdAt`, rồi Gather Merge gộp kết quả của các tiến trình.',
      en: 'A plan prints outside-in, but data flows inside-out. The innermost node — a Seq Scan (sequential scan: read every row of the table) — says: PostgreSQL read the whole table, with two parallel workers, just to find the rows belonging to author 7. Above it, Sort orders by `createdAt`, then Gather Merge combines the processes’ results.',
    },
    2700,
    [
      plan('  -> Gather Merge   Workers Launched: 2'),
      plan('    -> Sort   Sort Key: "createdAt" DESC'),
      plan('      -> Parallel Seq Scan on "Note"', 'err'),
      plan('           Filter: ("authorId" = 7)', 'err'),
      gauge('ms', 24.8, '24,8 ms (actual time của Seq Scan)', 'err'),
    ],
    { sfx: 'buzz' }
  );

  push(
    'removed',
    { vi: 'Rows Removed by Filter: 163660 — trung bình mỗi loop', en: 'Rows Removed by Filter: 163660 — average per loop' },
    {
      vi: 'Node này có `loops=3` (hai worker + tiến trình chính). Theo tài liệu PostgreSQL, với node chạy nhiều lần thì `rows` và các số đếm là TRUNG BÌNH mỗi lần, đã làm tròn — không có nghĩa mỗi tiến trình vứt đúng 163.660 dòng. Nhân với loops: ≈ 163.660 × 3 ≈ 491.000 dòng được đọc lên rồi bị lọc bỏ để lấy về hai mươi dòng. Đây là con số đáng tìm đầu tiên trong một kế hoạch — "đọc bao nhiêu để vứt bao nhiêu".',
      en: 'This node has `loops=3` (two workers + the leader). Per the PostgreSQL docs, for a node that runs several times `rows` and these counters are PER-LOOP AVERAGES, rounded — not each process discarding exactly 163,660 rows. Multiply by loops: ≈ 163,660 × 3 ≈ 491,000 rows read and filtered out to return twenty. This is the first number worth finding in a plan — how much was read in order to be discarded.',
    },
    2800,
    [
      plan('           Rows Removed by Filter: 163660', 'err'),
      gauge('thrown', 490_980, '≈ 491.000 dòng (163.660 × 3 loops)', 'err'),
    ],
    {
      sfx: 'error',
      teachingNote: {
        vi: 'Chỉ vào hai dòng: Seq Scan + Rows Removed lớn. Đó là dấu hiệu đầu tiên nên nhớ.',
        en: 'Point at two lines: Seq Scan + a large Rows Removed. That is the first signature to memorise.',
      },
    }
  );

  push(
    'buffers',
    { vi: 'Buffers: hit=16136 read=14097 → 30.233 lượt chạm khối 8KB', en: 'Buffers: hit=16136 read=14097 → 30,233 8KB block accesses' },
    {
      vi: 'PostgreSQL đọc dữ liệu theo khối (trang) 8KB qua shared buffers — bộ đệm của chính nó. `hit` = khối đã có sẵn trong đó; `read` = khối phải nạp vào — có thể từ đĩa thật, cũng có thể từ cache của hệ điều hành, EXPLAIN không phân biệt. Các số đếm lượt truy cập khối của node này cộng các node con (một khối có thể bị đếm nhiều lần), nên 30.233 × 8KB ≈ 236MB là lượng dữ liệu ĐI QUA, không chứng minh 236MB đọc đĩa vật lý. Dòng Sort: chỉ giữ top 20 trong một heap nhỏ (26kB).',
      en: 'PostgreSQL reads data in 8KB blocks (pages) through shared buffers — its own cache. `hit` = the block was already there; `read` = it had to be brought in — possibly from disk, possibly from the OS cache; EXPLAIN cannot tell. The counts are block accesses for this node plus its children (a block may be counted more than once), so 30,233 × 8KB ≈ 236MB is data PASSED THROUGH, not proof of 236MB of physical disk reads. The Sort line: only the top 20 are kept in a small heap (26kB).',
    },
    2700,
    [
      plan('  Buffers: shared hit=16136 read=14097', 'warn'),
      plan('  Sort Method: top-N heapsort  Memory: 26kB', 'warn'),
      gauge('pages', 30_233, '30.233 lượt khối ≈ 236MB đi qua', 'err'),
    ],
    { sfx: 'blip' }
  );

  push(
    'verdict',
    { vi: 'Execution Time: 28,618 ms — con số trung thực', en: 'Execution Time: 28.618 ms — the honest number' },
    {
      vi: '`cost` là phỏng đoán của bộ lập kế hoạch, `actual time` mới là chuyện đã xảy ra. 28 ms cho hai mươi dòng nghe còn chịu được — nhưng nếu mỗi request đều chạy truy vấn này với cùng kế hoạch, công việc lặp lại mỗi lần và tăng theo kích thước bảng. Ví dụ giả định: 50 request mỗi giây ≈ 50 lần quét trọn bảng mỗi giây, tranh CPU và I/O với mọi truy vấn khác.',
      en: '`cost` is the planner\'s guess; `actual time` is what happened. 28 ms for twenty rows sounds survivable — but if every request runs this query with the same plan, the work repeats each time and grows with the table. A hypothetical: 50 requests per second ≈ 50 full-table scans per second, competing for CPU and I/O with every other query.',
    },
    2900,
    [
      plan('Execution Time: 28.618 ms', 'err'),
      gauge('ms', 28.618, '28,618 ms', 'err'),
      bar('chưa có chỉ mục', 28.618, '28,6', 'err'),
    ],
    { sfx: 'lock' }
  );

  return steps;
}

/* ────────────────────────────────────────────────────────────
   B — SAU KHI CÓ CHỈ MỤC: NĂM TRANG VÀ HẾT
   ──────────────────────────────────────────────────────────── */

function buildAfter(): SimStep[] {
  const { steps, push } = collector();

  push(
    'declare',
    { vi: 'Khai chỉ mục trong schema, không phải trên server', en: 'Declare the index in the schema, not on the server' },
    {
      vi: 'Chỉ mục (index) là cấu trúc phụ — ở đây là cây B-tree — giúp tìm dòng mà không đọc cả bảng. Một chỉ mục chỉ tồn tại trên production là drift (lệch giữa lược đồ khai báo và CSDL thật) — bài 7.2 đã cho thấy điều đó dẫn tới đâu. Nó đi qua migration như mọi thay đổi lược đồ khác. Lưu ý: `prisma migrate dev` là lệnh cho máy phát triển — tài liệu Prisma dặn không dùng trên production; production áp migration bằng `prisma migrate deploy` trong quy trình triển khai. Với bảng lớn đang nhận ghi, `CREATE INDEX` thường chặn ghi tới khi dựng xong; `CREATE INDEX CONCURRENTLY` tránh điều đó nhưng có lưu ý riêng.',
      en: 'An index is an auxiliary structure — here a B-tree — that finds rows without reading the whole table. An index that exists only on production is drift (the declared schema and the real database disagree) — lesson 7.2 showed where that leads. It ships through a migration like every other schema change. Note: `prisma migrate dev` is a development command — the Prisma docs say never to use it in production; production applies migrations with `prisma migrate deploy` in the deploy pipeline. On a large table taking writes, `CREATE INDEX` usually blocks writes until it finishes; `CREATE INDEX CONCURRENTLY` avoids that, with caveats of its own.',
    },
    2400,
    [
      lines([3, 4, 5, 6]),
      gauge('ms', 0, '—'),
      gauge('pages', 0, '—'),
      gauge('thrown', 0, '—'),
      plan('CREATE INDEX "Note_authorId_createdAt_idx"'),
      plan('  ON "Note"("authorId", "createdAt" DESC);'),
    ],
    { sfx: 'click' }
  );

  push(
    'scan',
    { vi: 'Index Scan — 5 trang thay vì 30.233', en: 'Index Scan — 5 pages instead of 30,233' },
    {
      vi: 'Cùng truy vấn đó, chạy lại. Index Scan: PostgreSQL đi theo cây B-tree tới đúng vùng `authorId = 7` (dòng `Index Cond`), chạm năm khối, lấy hai mươi dòng rồi dừng — vì có `LIMIT 20`. Không có dòng `Rows Removed by Filter`: không dòng nào bị đọc lên để vứt đi.',
      en: 'The same query, run again. Index Scan: PostgreSQL follows the B-tree straight to the `authorId = 7` region (the `Index Cond` line), touches five blocks, takes twenty rows and stops — because of `LIMIT 20`. There is no `Rows Removed by Filter` line: no row is read in order to be discarded.',
    },
    2700,
    [
      lines([8]),
      plan('Limit  (cost=0.42..69.59 rows=20)', 'ok'),
      plan('  Buffers: shared read=5', 'ok'),
      plan('  -> Index Scan using "Note_authorId_createdAt_idx"', 'ok'),
      plan('       Index Cond: ("authorId" = 7)', 'ok'),
      gauge('pages', 5, '5 trang', 'ok'),
      gauge('thrown', 0, '0 dòng', 'ok'),
    ],
    { sfx: 'ping' }
  );

  push(
    'nosort',
    { vi: 'Node `Sort` BIẾN MẤT — đây là phần người ta hay bỏ sót', en: 'The `Sort` node is GONE — this is the part people miss' },
    {
      vi: 'Chỉ mục lưu `createdAt` theo thứ tự giảm dần BÊN TRONG từng `authorId`, nên các dòng ra khỏi chỉ mục đã đúng thứ tự bạn yêu cầu. Không còn gì để sắp xếp — và vì thế `LIMIT 20` dừng được ngay sau 20 dòng đầu, thay vì quét cả bảng rồi mới sắp. Trong lần đo này: 28,618 / 0,129 ≈ 222 lần nhanh hơn. Đó là con số của truy vấn này trên dữ liệu này, không phải hệ số áp cho mọi workload.',
      en: 'The index stores `createdAt` in descending order WITHIN each `authorId`, so rows leave the index already in the order you asked for. Nothing is left to sort — and that is what lets `LIMIT 20` stop right after the first 20 rows instead of scanning the whole table and sorting. In this measurement: 28.618 / 0.129 ≈ 222× faster. That is this query on this data, not a factor for every workload.',
    },
    2900,
    [
      plan('Execution Time: 0.129 ms', 'ok'),
      gauge('ms', 0.129, '0,129 ms', 'ok'),
      bar('chưa có chỉ mục', 28.618, '28,6', 'err'),
      bar('có chỉ mục', 0.129, '0,129', 'ok'),
    ],
    {
      sfx: 'success',
      teachingNote: {
        vi: 'So hai cột: 28,618 → 0,129 ms · 30.233 lượt khối → 5 · và không còn Sort.',
        en: 'Compare the two bars: 28.618 → 0.129 ms · 30,233 block accesses → 5 · and no Sort.',
      },
    }
  );

  push(
    'order',
    { vi: 'Thứ tự cột trong chỉ mục là toàn bộ câu chuyện', en: 'The column order inside the index is the whole story' },
    {
      vi: 'Quy tắc kinh nghiệm phủ được nhiều chỉ mục thật: cột so sánh bằng `=` trước, rồi tới cột bạn `ORDER BY` hoặc so sánh khoảng (`>`/`<`), cuối cùng mới tới cột chỉ để lấy ra. Đảo thành `(createdAt DESC, authorId)` thì B-tree VẪN trả dòng đúng thứ tự, nên vẫn không cần Sort và nhanh với tác giả viết nhiều (giáo trình đo lại 01/11/2026 trên 1.000.000 ghi chú: 0,118 ms). Nhưng nó phải đi qua ghi chú mới hơn của mọi người khác: với tác giả chỉ có 20 ghi chú cũ, nó đọc 3.844 trang trong 30,3 ms, so với 13 trang và 0,038 ms của `(authorId, createdAt DESC)`. Planner chọn theo thống kê dữ liệu — kiểm bằng EXPLAIN thay vì tin quy tắc.',
      en: 'A rule of thumb that covers many real indexes: equality columns first, then the column you `ORDER BY` or range-scan, then anything you merely select. Reverse it to `(createdAt DESC, authorId)` and the B-tree STILL returns rows in order, so there is still no Sort and it is fast for a prolific author (the course re-measured on 1 Nov 2026 with 1,000,000 notes: 0.118 ms). But it has to walk past everyone else’s newer notes: for an author with 20 old notes it read 3,844 pages in 30.3 ms, versus 13 pages and 0.038 ms with `(authorId, createdAt DESC)`. The planner decides from data statistics — check with EXPLAIN instead of trusting the rule.',
    },
    2900,
    [lines([5]), plan('(createdAt, authorId): tác giả ít bài ⇒ 3.844 trang', 'warn')],
    { sfx: 'lock' }
  );

  return steps;
}

/* ────────────────────────────────────────────────────────────
   C — THUẾ GHI: CHỈ MỤC KHÔNG MIỄN PHÍ
   ──────────────────────────────────────────────────────────── */

function buildWrites(): SimStep[] {
  const { steps, push } = collector();

  push(
    'two',
    { vi: '2 chỉ mục — 336 ms cho 50.000 dòng', en: '2 indexes — 336 ms per 50,000 rows' },
    {
      vi: 'Mốc chuẩn: khoá chính và một `unique` trên `slug`. Hai chỉ mục này đỡ cho ràng buộc (không trùng id, không trùng slug), nên không bỏ được. Mỗi cấu hình: chèn 50.000 dòng, đo một lần trên máy local.',
      en: 'The baseline: the primary key plus a `unique` on `slug`. These two back constraints (no duplicate id, no duplicate slug), so they cannot go. Each configuration: insert 50,000 rows, measured once on a local machine.',
    },
    2400,
    [
      lines([4]),
      gauge('ms', 0, '—'),
      gauge('pages', 0, '—'),
      gauge('thrown', 0, '—'),
      bar('2 chỉ mục', 336, '336', 'ok'),
      plan('2 chỉ mục (pk + unique slug)      336ms / 50k dòng'),
    ],
    { sfx: 'click' }
  );

  push(
    'three',
    { vi: '3 chỉ mục — 382 ms (+14%)', en: '3 indexes — 382 ms (+14%)' },
    {
      vi: 'Thêm đúng cái chỉ mục hữu ích ở phần trước. Trong phép đo này: chèn hàng loạt chậm đi 14%, truy vấn ở phần trước nhanh lên khoảng 222 lần, và kích thước chỉ mục của bảng từ 47MB lên 62MB. Đó là một cuộc đổi chác dễ chấp nhận — nhưng phải BIẾT là mình đang đổi chác.',
      en: 'This adds exactly the useful index from the previous mode. In this measurement: bulk inserts get 14% slower, the earlier query gets about 222× faster, and the table’s index size grows from 47MB to 62MB. That is an easy trade — but you should know you are making one.',
    },
    2600,
    [
      lines([5]),
      bar('3 chỉ mục', 382, '382', 'warn'),
      plan('3 chỉ mục (+ authorId,createdAt)  382ms   (+14%)', 'warn'),
      plan('kích thước chỉ mục: 47MB → 62MB', 'warn'),
    ],
    { sfx: 'blip' }
  );

  push(
    'six',
    { vi: '6 chỉ mục — 552 ms (+64%), mua về con số không', en: '6 indexes — 552 ms (+64%), buying nothing' },
    {
      vi: 'Ba chỉ mục thêm vào "cho chắc" trên `title`, `pinned`, `updatedAt` không làm truy vấn nào trong bài nhanh hơn, mà làm phép chèn này chậm thêm 44% so với bộ hữu ích (552 / 382). Vì sao: mỗi `INSERT` phải thêm một mục vào TỪNG chỉ mục. `UPDATE` thì tuỳ — nếu không sửa cột nào mà chỉ mục tham chiếu và trang còn chỗ, PostgreSQL dùng HOT (heap-only tuple) và không cần mục chỉ mục mới; ngược lại mọi chỉ mục đều nhận mục mới. `DELETE` không gỡ mục chỉ mục ngay — VACUUM dọn sau, cũng tốn công.',
      en: 'Three speculative indexes on `title`, `pinned` and `updatedAt` made no query in this lesson faster and made this insert 44% slower than the useful set (552 / 382). Why: every `INSERT` adds an entry to EACH index. `UPDATE` depends — if no column referenced by an index changes and the page has room, PostgreSQL uses HOT (heap-only tuple) and needs no new index entries; otherwise every index gets a new entry. `DELETE` does not remove index entries right away — VACUUM cleans them later, which also costs work.',
    },
    2900,
    [
      lines([6]),
      bar('6 chỉ mục', 552, '552', 'err'),
      plan('6 chỉ mục (+ title, pinned, updatedAt) 552ms (+64%)', 'err'),
    ],
    {
      sfx: 'error',
      teachingNote: {
        vi: '"Thêm chỉ mục cho mọi cột xuất hiện trong WHERE" là lời khuyên tồi: hãy cân chi phí ghi, dung lượng và lợi ích đọc bằng số đo.',
        en: '"Index every column that appears in a WHERE" is bad advice: weigh write cost, size and read benefit with measurements.',
      },
    }
  );

  push(
    'rule',
    { vi: 'Luật: chỉ mục đi kèm bằng chứng, trong cùng một pull request', en: 'The rule: an index arrives with its evidence, in the same pull request' },
    {
      vi: 'Chỉ mục hoá đúng những truy vấn chậm mà bạn ĐO ĐƯỢC, xác nhận bằng `EXPLAIN ANALYZE` rằng kế hoạch đã đổi. `pg_stat_user_indexes.idx_scan` = 0 là ứng viên để XEM XÉT, chưa phải lệnh xoá: kiểm thống kê được reset từ khi nào, chỉ mục có đỡ ràng buộc UNIQUE/khoá chính không, có truy vấn hiếm (báo cáo cuối tháng) hay replica nào dùng không (số đếm là của từng máy); xoá thì cũng đi qua migration và đo lại. Ví dụ hay gặp: bảng mà job nền ghi hàng nghìn dòng — chỉ mục thừa ở đó làm job chậm đi mà không giúp truy vấn nào.',
      en: 'Index the slow queries you actually MEASURED and confirm with `EXPLAIN ANALYZE` that the plan changed. `pg_stat_user_indexes.idx_scan` = 0 marks a candidate to REVIEW, not an order to drop: check when statistics were last reset, whether the index backs a UNIQUE/primary-key constraint, whether a rare query (month-end report) or a replica uses it (counters are per server); dropping also goes through a migration and gets re-measured. A common case: a table a background job inserts thousands of rows into — surplus indexes there slow the job and help no query.',
    },
    3000,
    [lines([9, 10]), plan('idx_scan = 0 → ứng viên để xem xét, chưa phải lệnh xoá', 'warn')],
    { sfx: 'lock' }
  );

  return steps;
}

/* ────────────────────────────────────────────────────────────
   D — BỐN CÁCH CHỈ MỤC ÂM THẦM VÔ HIỆU
   ──────────────────────────────────────────────────────────── */

function buildDefeated(): SimStep[] {
  const { steps, push } = collector();

  push(
    'works',
    { vi: 'Có chỉ mục và dùng được — 0,065 ms', en: 'Indexed and usable — 0.065 ms' },
    {
      vi: '`slug` có `unique`, và truy vấn so sánh thẳng cột với một giá trị. Index Scan, xong. Các truy vấn tiếp theo chạy trên đúng bảng này — và cách viết điều kiện khiến chỉ mục không dùng được cho chúng. "Không dùng được" ở đây nghĩa là điều kiện không khớp chỉ mục; bản thân chỉ mục vẫn hợp lệ (không phải trạng thái INVALID trong `pg_index`).',
      en: '`slug` is unique, and the query compares the bare column with a value. Index Scan, done. The next queries run on this same table — and the way their conditions are written means the index cannot serve them. "Cannot serve" means the condition does not match the index; the index itself is still valid (not the INVALID state in `pg_index`).',
    },
    2400,
    [
      lines([1]),
      gauge('ms', 0.065, '0,065 ms', 'ok'),
      gauge('pages', 4, '4 trang', 'ok'),
      gauge('thrown', 0, '0 dòng', 'ok'),
      bar('slug =', 0.065, '0,065', 'ok'),
      plan("WHERE slug = 'bulk-4242'        Index Scan   0.065 ms", 'ok'),
    ],
    { sfx: 'ping' }
  );

  push(
    'fn',
    { vi: 'Một hàm bọc quanh cột — chậm hơn 1100 lần', en: 'A function around the column — 1100× slower' },
    {
      vi: '`lower(slug)` KHÔNG phải là `slug`. Cây B-Tree lưu giá trị thô, nên nó không dùng được cho một biểu thức. Truy vấn trông chỉ khác đúng năm ký tự, và chi phí đi từ 0,065 ms lên 71,771 ms. Cách chữa: lưu sẵn một cột đã chuẩn hoá, hoặc tạo chỉ mục biểu thức trên `lower(slug)`.',
      en: '`lower(slug)` is not `slug`. A B-tree stores the raw value, so it cannot serve an expression. The query differs by five characters and the cost goes from 0.065 ms to 71.771 ms. Fix: store a normalised column, or create an expression index on `lower(slug)`.',
    },
    2900,
    [
      lines([3]),
      gauge('ms', 71.771, '71,771 ms', 'err'),
      gauge('pages', 30_233, '30.233 trang', 'err'),
      gauge('thrown', 750_999, '750.999 dòng', 'err'),
      bar('lower(slug) =', 71.771, '71,8', 'err'),
      plan("WHERE lower(slug) = …   Parallel Seq Scan  71.771 ms", 'err'),
    ],
    {
      sfx: 'error',
      teachingNote: {
        vi: 'Bẫy rất hay gặp: chỉ mục vẫn tồn tại, chỉ là không dùng được cho điều kiện viết kiểu này.',
        en: 'A very common trap: the index still exists, it just cannot serve a condition written this way.',
      },
    }
  );

  push(
    'like',
    { vi: 'Dấu sao đứng đầu — B-Tree sắp xếp theo TIỀN TỐ', en: 'A leading wildcard — a B-tree sorts by PREFIX' },
    {
      vi: "`LIKE '%4242'` không dùng được B-Tree, vì chỉ mục xếp theo tiền tố. `LIKE 'bulk%'` dùng được KHI chỉ mục hợp collation: với collation mặc định en_US.utf8 giáo trình vẫn thấy Seq Scan (55,7 ms), tới khi có chỉ mục `(slug text_pattern_ops)` mới thành Index Scan (0,11 ms). Trong Prisma, `contains` dịch thành `LIKE '%…%'` và `mode: 'insensitive'` dịch thành `ILIKE` — cả hai không dùng được B-tree thường, trên bảng lớn là quét bảng. Tìm chuỗi con: chỉ mục trigram (`pg_trgm`, GIN/GiST) hỗ trợ `LIKE`/`ILIKE` dạng chứa; còn full-text search là tìm theo TỪ (có tách từ, gốc từ), không phải tìm chuỗi con.",
      en: "`LIKE '%4242'` cannot use a B-tree, because the index is sorted by prefix. `LIKE 'bulk%'` can — IF the index fits the collation: with the default en_US.utf8 collation the course still saw a Seq Scan (55.7 ms) until an index on `(slug text_pattern_ops)` made it an Index Scan (0.11 ms). In Prisma, `contains` compiles to `LIKE '%…%'` and `mode: 'insensitive'` compiles to `ILIKE` — neither can use a plain B-tree, so on a big table they scan. For substring search, a trigram index (`pg_trgm`, GIN/GiST) supports `LIKE`/`ILIKE` contains-patterns; full-text search matches WORDS (tokenised, stemmed), not substrings.",
    },
    2800,
    [
      lines([5]),
      gauge('ms', 35.947, '35,947 ms', 'err'),
      bar("LIKE '%4242'", 35.947, '35,9', 'err'),
      plan("WHERE slug LIKE '%4242'  Parallel Seq Scan  35.947 ms", 'err'),
    ],
    { sfx: 'buzz' }
  );

  push(
    'others',
    { vi: 'Không có chỉ mục, lệch kiểu, hoặc lọc quá lỏng', en: 'No index, mismatched types, or too little selectivity' },
    {
      vi: '`title` đơn giản là không có chỉ mục: 31,801 ms. Lệch kiểu thì kết quả tuỳ kiểu cụ thể: cột `text` so với số (`slug = 4242`) thường báo lỗi `operator does not exist: text = integer`; còn cột số nguyên so với số thập phân (`"authorId" = 7.0`, kiểu numeric) thì cột bị ép sang numeric và chỉ mục trên nó không dùng được — kiểm bằng EXPLAIN. Còn `pinned` (hai giá trị): planner ước lượng theo thống kê; nếu điều kiện khớp phần lớn bảng (ví dụ 40%), đọc qua chỉ mục thường đắt hơn đọc thẳng nên nó chọn Seq Scan. Ít giá trị không tự quyết định: nếu chỉ 1% dòng có `pinned = true` thì chỉ mục vẫn có thể được dùng.',
      en: '`title` simply has no index: 31.801 ms. With mismatched types the outcome depends on the exact types: a `text` column against a number (`slug = 4242`) usually errors with `operator does not exist: text = integer`; an integer column against a decimal (`"authorId" = 7.0`, numeric) gets the column cast to numeric, and its index cannot be used — check with EXPLAIN. As for `pinned` (two values): the planner estimates from statistics; if the condition matches most of the table (say 40%), reading through the index is usually dearer than reading straight through, so it picks a Seq Scan. Few distinct values do not decide it alone: if only 1% of rows have `pinned = true`, the index may still be used.',
    },
    2800,
    [
      lines([7]),
      gauge('ms', 31.801, '31,801 ms', 'err'),
      bar('title = (không có chỉ mục)', 31.801, '31,8', 'err'),
      plan('WHERE title = …    Parallel Seq Scan   31.801 ms', 'err'),
    ],
    { sfx: 'blip' }
  );

  push(
    'count',
    { vi: '`count(*)` cũng không miễn phí — 40,018 ms', en: '`count(*)` is not free either — 40.018 ms' },
    {
      vi: 'Vì MVCC (mỗi giao dịch thấy một ảnh chụp dữ liệu riêng), các giao dịch có thể thấy số dòng khác nhau, nên PostgreSQL không giữ sẵn một con số đếm chính xác: `count(*)` phải quét bảng hoặc một chỉ mục phù hợp theo ảnh chụp của giao dịch, mỗi lần được gọi. Một endpoint danh sách trả về `{ items, total }` trả cái giá này ở mỗi trang. Với bảng lớn, hoặc bỏ con số chính xác khỏi hợp đồng API, hoặc lấy ước lượng: `SELECT reltuples FROM pg_class WHERE relname = \'Note\'` — vài micro-giây. Nhưng `reltuples` chỉ là ước lượng CẢ BẢNG do ANALYZE/VACUUM cập nhật: có thể cũ, và không dùng được cho tổng sau `WHERE`.',
      en: 'Because of MVCC (each transaction sees its own snapshot), transactions can see different row counts, so PostgreSQL keeps no exact stored count: `count(*)` must scan the table or a suitable index under the transaction’s snapshot, every time. A list endpoint returning `{ items, total }` pays this on each page. For big tables either drop the exact total from the API contract, or take an estimate: `SELECT reltuples FROM pg_class WHERE relname = \'Note\'` — microseconds. But `reltuples` is only a WHOLE-TABLE estimate refreshed by ANALYZE/VACUUM: it can be stale, and it cannot give a total after a `WHERE`.',
    },
    3000,
    [
      lines([9]),
      gauge('ms', 40.018, '40,018 ms', 'err'),
      bar('count(*)', 40.018, '40,0', 'err'),
      plan('SELECT count(*)    Parallel Seq Scan   40.018 ms', 'err'),
      plan('reltuples ≈ 751000   →   vài micro-giây', 'ok'),
    ],
    { sfx: 'lock' }
  );

  return steps;
}

/* ── Kịch bản ────────────────────────────────────────────────── */

export const nodejsIndexScenario: Scenario = {
  id: 'nodejs-index-explain',
  name: { vi: 'Chỉ mục và EXPLAIN ANALYZE', en: 'Indexes and EXPLAIN ANALYZE' },
  tagline: {
    vi: 'Cùng một truy vấn trên 751.000 dòng (số đo giáo trình, PostgreSQL 15.4): chưa có chỉ mục thì 28,618 ms và 30.233 lượt chạm khối; có chỉ mục đúng thì 0,129 ms và năm khối — nhanh hơn ~222 lần trong lần đo này, vì chỉ mục trả dòng đã đúng thứ tự nên LIMIT dừng ngay sau 20 dòng. Kèm cái giá phải trả khi ghi và bốn cách viết điều kiện khiến chỉ mục không dùng được.',
    en: 'The same query over 751,000 rows (course measurement, PostgreSQL 15.4): with no index, 28.618 ms and 30,233 block accesses; with the right index, 0.129 ms and five blocks — ~222× faster in this run, because the index returns rows already ordered so LIMIT stops after 20. Plus the write tax, and four ways a condition can stop an index from being used.',
  },
  icon: Search,
  accent: '#34d399',
  group: 'nodejs',
  keywords: ['chi muc', 'index', 'explain', 'explain analyze', 'ke hoach thuc thi', 'query plan', 'seq scan', 'index scan', 'b-tree', 'postgresql', 'prisma', 'buffers', 'HOT', 'pg_trgm', 'count(*)', 'reltuples'],
  flowLabels: {
    INTERNAL: { vi: 'Bước của PostgreSQL', en: 'PostgreSQL step' },
  },
  references: [
    {
      title: 'PostgreSQL — 14.1 Using EXPLAIN',
      url: 'https://www.postgresql.org/docs/current/using-explain.html',
      kind: 'official',
      note: { vi: 'Bản 19: cost là đơn vị tuỳ ý, loops & số trung bình, BUFFERS', en: 'v19: cost units, loops & per-loop averages, BUFFERS' },
    },
    {
      title: 'PostgreSQL — 11.4 Indexes and ORDER BY',
      url: 'https://www.postgresql.org/docs/current/indexes-ordering.html',
      kind: 'official',
      note: { vi: 'Chỉ mục đáp ứng ORDER BY, quét ngược, lợi ích với LIMIT', en: 'Indexes satisfying ORDER BY, backward scans, LIMIT' },
    },
    {
      title: 'PostgreSQL — 66.7 Heap-Only Tuples (HOT)',
      url: 'https://www.postgresql.org/docs/current/storage-hot.html',
      kind: 'official',
      note: { vi: 'Khi nào UPDATE không cần mục chỉ mục mới', en: 'When an UPDATE needs no new index entries' },
    },
    {
      title: 'PostgreSQL — 11.7 Indexes on Expressions',
      url: 'https://www.postgresql.org/docs/current/indexes-expressional.html',
      kind: 'official',
      note: { vi: 'Chỉ mục trên lower(col)', en: 'An index on lower(col)' },
    },
    {
      title: 'PostgreSQL — pg_trgm: Index Support',
      url: 'https://www.postgresql.org/docs/current/pgtrgm.html#PGTRGM-INDEX',
      kind: 'official',
      note: { vi: 'GIN/GiST trigram hỗ trợ LIKE/ILIKE dạng chứa', en: 'GIN/GiST trigram indexes for contains-style LIKE/ILIKE' },
    },
  ],
  lesson: {
    course: 'nodejs',
    code: '7.5',
    slug: 'nodejs-7-5-chi-muc-va-explain',
    title: { vi: 'Chỉ mục, và cách đọc EXPLAIN ANALYZE', en: 'Indexes, and reading EXPLAIN ANALYZE' },
  },
  nodes: [],
  edges: [],
  panels,
  options: [
    {
      id: 'mode',
      label: { vi: 'Xem gì', en: 'What to watch' },
      defaultValue: 'before',
      choices: [
        {
          value: 'before',
          label: 'Chưa có chỉ mục',
          fullLabel: 'Seq Scan — 28,618 ms, ≈ 491.000 dòng bị lọc bỏ',
          color: '#f43f5e',
          hint: { vi: 'đọc trọn bảng để lấy hai mươi dòng', en: 'the whole table read to return twenty rows' },
        },
        {
          value: 'after',
          label: 'Có chỉ mục',
          fullLabel: 'Index Scan — 0,129 ms, 5 trang, hết Sort',
          color: '#34d399',
          hint: { vi: 'nhanh hơn ~222 lần trong lần đo này', en: '~222× faster in this run' },
        },
        {
          value: 'writes',
          label: 'Thuế ghi',
          fullLabel: 'Chèn 50.000 dòng: 336 → 382 → 552 ms',
          color: '#f59e0b',
          hint: { vi: 'chỉ mục không miễn phí', en: 'indexes are not free' },
        },
        {
          value: 'defeated',
          label: 'Chỉ mục không dùng được',
          fullLabel: 'lower() · LIKE %… · lệch kiểu · count(*)',
          color: '#a78bfa',
          hint: { vi: 'chỉ mục vẫn còn đó, điều kiện không khớp nó', en: 'the index is still there, the condition does not match it' },
        },
      ],
    },
  ],
  build: (opts: ScenarioOptions): SimStep[] =>
    opts.mode === 'after'
      ? buildAfter()
      : opts.mode === 'writes'
        ? buildWrites()
        : opts.mode === 'defeated'
          ? buildDefeated()
          : buildBefore(),
};
