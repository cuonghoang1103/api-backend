/**
 * Kịch bản 4 — Bên trong một truy vấn cơ sở dữ liệu.
 *
 * Đây là kịch bản khó "thấy" nhất bằng lời nói và dễ thấy nhất bằng hoạt
 * hình: cùng một câu SELECT, chỉ khác chỗ có hay không có chỉ mục, mà một
 * bên chạm 4 trang dữ liệu còn một bên quét 128.000 dòng. Người xem nhìn
 * thấy quãng đường và thời lượng khác nhau rõ rệt trên cùng một sơ đồ.
 */

import { Database } from 'lucide-react';
import type { Scenario, SimStep } from '../types';

const nodes = [
  { id: 'api', label: 'API', kind: 'server' as const, x: 105, y: 300, sublabel: { vi: 'Prisma client', en: 'Prisma client' } },
  { id: 'planner', label: 'Query Planner', kind: 'db' as const, x: 340, y: 300, sublabel: { vi: 'Parse · Plan · Cost', en: 'Parse · Plan · Cost' } },
  { id: 'idx', label: 'B-Tree Index', kind: 'index' as const, x: 620, y: 130, sublabel: { vi: 'posts_author_idx', en: 'posts_author_idx' } },
  { id: 'heap', label: 'Heap / Table', kind: 'db' as const, x: 620, y: 455, sublabel: { vi: '128.000 dòng · 8KB/trang', en: '128,000 rows · 8KB pages' } },
  { id: 'wal', label: 'WAL + Buffer', kind: 'db' as const, x: 885, y: 300, sublabel: { vi: 'Nhật ký ghi trước', en: 'Write-ahead log' } },
];

const edges = [
  { id: 'e_api_planner', from: 'api', to: 'planner' },
  { id: 'e_planner_idx', from: 'planner', to: 'idx' },
  { id: 'e_planner_heap', from: 'planner', to: 'heap' },
  { id: 'e_idx_heap', from: 'idx', to: 'heap', curve: 120, ghost: true, label: { vi: 'ctid → trang', en: 'ctid → page' } },
  { id: 'e_heap_wal', from: 'heap', to: 'wal' },
  { id: 'e_idx_wal', from: 'idx', to: 'wal', ghost: true },
];

export const databaseScenario: Scenario = {
  id: 'database',
  name: { vi: 'Truy vấn CSDL — Chỉ mục & Ghi', en: 'Database query — Index & Write' },
  tagline: {
    vi: 'Cùng một câu lệnh, có chỉ mục và không có chỉ mục: nhìn tận mắt vì sao chênh nhau hàng trăm lần.',
    en: 'The same statement with and without an index: watch exactly where the hundredfold difference comes from.',
  },
  icon: Database,
  accent: '#60a5fa',
  keywords: ['database', 'csdl', 'sql', 'postgres', 'index', 'chi muc', 'b-tree', 'transaction', 'giao dich', 'mvcc', 'wal', 'pool', 'lock'],
  // Mượn màu luồng HTTP; đặt tên đúng chuyện CSDL (xem types.ts › flowLabels).
  flowLabels: {
    QUERY: { vi: 'Truy vấn SQL', en: 'SQL query' },
    PUT: { vi: 'Khoá / sửa dòng (UPDATE)', en: 'Lock / update row' },
    POST: { vi: 'Ghi dòng mới (INSERT)', en: 'Insert row' },
    CACHE_MISS: { vi: 'Chờ · đọc chậm', en: 'Waiting · slow read' },
    RESPONSE: { vi: 'Kết quả trả về', en: 'Result returned' },
    ERROR: { vi: 'Chậm: quét toàn bảng', en: 'Slow: full table scan' },
    INTERNAL: { vi: 'Xử lý trong CSDL', en: 'Work inside the DB' },
    ACK: { vi: 'COMMIT · flush WAL', en: 'COMMIT · WAL flush' },
  },
  lesson: {
    course: 'nodejs',
    code: '7.1',
    slug: 'nodejs-7-1-ket-noi-va-pool',
    title: { vi: 'Vì sao cần cơ sở dữ liệu, và một kết nối thật', en: 'Why a database, and what a real connection is' },
  },
  references: [
    {
      title: 'PostgreSQL 19 — §14.1 Using EXPLAIN',
      url: 'https://www.postgresql.org/docs/current/using-explain.html',
      kind: 'official',
      note: { vi: 'Đọc kế hoạch, cost là đơn vị ước lượng, EXPLAIN ANALYZE chạy thật câu lệnh', en: 'Reading plans, cost is an estimate unit, EXPLAIN ANALYZE really executes the statement' },
    },
    {
      title: 'PostgreSQL 19 — EXPLAIN (tuỳ chọn BUFFERS)',
      url: 'https://www.postgresql.org/docs/current/sql-explain.html',
      kind: 'official',
      note: { vi: 'shared hit = trang có sẵn trong bộ đệm; read = phải xin từ OS (có thể từ page cache, chưa chắc là đĩa)', en: 'shared hit = page already cached; read = requested from the OS (may come from page cache, not necessarily disk)' },
    },
    {
      title: 'PostgreSQL 19 — §11.9 Index-Only Scans and Covering Indexes',
      url: 'https://www.postgresql.org/docs/current/indexes-index-only-scans.html',
      kind: 'official',
      note: { vi: 'Visibility map, INCLUDE', en: 'Visibility map, INCLUDE' },
    },
    {
      title: 'PostgreSQL 19 — CREATE INDEX: Building Indexes Concurrently',
      url: 'https://www.postgresql.org/docs/current/sql-createindex.html#SQL-CREATEINDEX-CONCURRENTLY',
      kind: 'official',
      note: { vi: 'Hai lần quét bảng, không chạy trong khối giao dịch, thất bại để lại chỉ mục INVALID', en: 'Two table scans, not inside a transaction block, failure leaves an INVALID index' },
    },
    {
      title: 'PostgreSQL 19 — §28.3 Write-Ahead Logging (WAL)',
      url: 'https://www.postgresql.org/docs/current/wal-intro.html',
      kind: 'official',
      note: { vi: 'WAL flush trước khi ghi trang dữ liệu; một fsync có thể phục vụ nhiều giao dịch', en: 'WAL is flushed before data pages; one fsync can commit many transactions' },
    },
    {
      title: 'PostgreSQL 19 — §28.1 Reliability',
      url: 'https://www.postgresql.org/docs/current/wal-reliability.html',
      kind: 'official',
      note: { vi: 'Độ bền phụ thuộc bộ đệm ghi của ổ đĩa/bộ điều khiển', en: 'Durability depends on drive/controller write caches' },
    },
    {
      title: 'PostgreSQL 19 — §28.4 Asynchronous Commit',
      url: 'https://www.postgresql.org/docs/current/wal-async-commit.html',
      kind: 'official',
      note: { vi: 'synchronous_commit = off: có thể mất vài giao dịch cuối khi sập', en: 'synchronous_commit = off: the latest transactions may be lost on a crash' },
    },
    {
      title: 'PostgreSQL 19 — §19.5 Write Ahead Log: commit_delay',
      url: 'https://www.postgresql.org/docs/current/runtime-config-wal.html#GUC-COMMIT-DELAY',
      kind: 'official',
      note: { vi: 'Group commit: nhiều giao dịch dùng chung một lần flush WAL', en: 'Group commit: many transactions share one WAL flush' },
    },
    {
      title: 'PostgreSQL 19 — §19.4.5 Background Writer',
      url: 'https://www.postgresql.org/docs/current/runtime-config-resource.html#RUNTIME-CONFIG-RESOURCE-BACKGROUND-WRITER',
      kind: 'official',
      note: { vi: 'Trang bẩn được bgwriter/checkpointer ghi ra sau', en: 'Dirty pages are written later by bgwriter/checkpointer' },
    },
    {
      title: 'PostgreSQL 19 — §13.2 Transaction Isolation (Read Committed)',
      url: 'https://www.postgresql.org/docs/current/transaction-iso.html#XACT-READ-COMMITTED',
      kind: 'official',
      note: { vi: 'Người cập nhật thứ hai chờ, rồi kiểm lại WHERE trên phiên bản mới; REPEATABLE READ báo lỗi tuần tự hoá', en: 'The second updater waits, then re-checks WHERE on the new version; REPEATABLE READ raises a serialization error' },
    },
    {
      title: 'PostgreSQL 19 — §13.3 Explicit Locking (row locks, deadlocks)',
      url: 'https://www.postgresql.org/docs/current/explicit-locking.html#LOCKING-ROWS',
      kind: 'official',
    },
    {
      title: 'PostgreSQL 19 — SELECT: The Locking Clause (NOWAIT, SKIP LOCKED)',
      url: 'https://www.postgresql.org/docs/current/sql-select.html#SQL-FOR-UPDATE-SHARE',
      kind: 'official',
    },
    {
      title: 'PostgreSQL 19 — §5.5 Constraints: CHECK',
      url: 'https://www.postgresql.org/docs/current/ddl-constraints.html#DDL-CONSTRAINTS-CHECK-CONSTRAINTS',
      kind: 'official',
      note: { vi: 'Bất biến "số dư không âm" phải được khai báo hoặc kiểm bằng logic', en: 'A "balance never negative" invariant must be declared or enforced by logic' },
    },
    {
      title: 'PostgreSQL wiki — Number Of Database Connections',
      url: 'https://wiki.postgresql.org/wiki/Number_Of_Database_Connections',
      kind: 'learn',
      note: { vi: 'Công thức khởi điểm cho kích thước pool — phải đo lại', en: 'Starting formula for pool size — measure afterwards' },
    },
  ],
  nodes,
  edges,
  options: [
    {
      id: 'op',
      label: { vi: 'Thao tác', en: 'Operation' },
      defaultValue: 'read',
      choices: [
        { value: 'read', label: 'SELECT (đọc)', color: '#10b981' },
        { value: 'write', label: 'INSERT (ghi)', color: '#22d3ee' },
        { value: 'tx', label: 'Giao dịch + khoá', color: '#f59e0b', hint: { vi: 'Hai phiên A/B tranh cùng một dòng (tuỳ chọn Chỉ mục không áp cho nhánh này)', en: 'Sessions A/B contend on one row (the Index option does not apply here)' } },
      ],
    },
    {
      id: 'indexed',
      label: { vi: 'Chỉ mục', en: 'Index' },
      defaultValue: 'yes',
      choices: [
        { value: 'yes', label: 'Có chỉ mục', color: '#2dd4bf' },
        { value: 'no', label: 'Không có chỉ mục', color: '#f43f5e', hint: { vi: 'Buộc phải quét toàn bảng', en: 'Forces a sequential scan' } },
      ],
    },
  ],

  build({ op = 'read', indexed = 'yes' }) {
    const steps: SimStep[] = [];
    const hasIdx = indexed === 'yes';

    steps.push({
      id: 'send',
      edge: 'e_api_planner',
      kind: op === 'write' ? 'POST' : 'QUERY',
      duration: 1000,
      latencyMs: 1,
      packetLabel: op === 'read' ? 'SELECT …' : op === 'write' ? 'INSERT …' : 'BEGIN (A, B)',
      title: { vi: 'Câu lệnh rời ứng dụng', en: 'The statement leaves the application' },
      detail: {
        vi:
          'Prisma mượn một kết nối từ POOL (bể kết nối: các kết nối tới Postgres mở sẵn, dùng xong trả lại thay vì mở mới mỗi lần). Kích thước pool hay bị đặt sai: quá lớn thì hàng trăm kết nối tranh CPU/khoá của Postgres và mọi thứ chậm đi. Một điểm khởi đầu kinh nghiệm hay được trích (wiki PostgreSQL, HikariCP) là khoảng (số nhân CPU × 2) + số đĩa — rồi phải đo với tải thật để chỉnh.' +
          (op === 'tx' ? ' Nhánh này có HAI request chạy song song, mỗi request mượn MỘT kết nối riêng ⇒ hai PHIÊN (session) độc lập, gọi là phiên A và phiên B. Sơ đồ chỉ vẽ một đường API → CSDL nên cả hai phiên đi chung đường đó; xem nhãn "A:"/"B:" trên gói tin và trường `session` trong thân dữ liệu.' : '') +
          ' Mọi con số thời gian, số trang, số dòng trong kịch bản này là MINH HOẠ để thấy tỉ lệ, không phải số đo trên một máy cụ thể.',
        en:
          'Prisma borrows a connection from the POOL (pre-opened Postgres connections that are returned after use instead of opening a new one each time). Pool size is often set wrong: too large and hundreds of connections fight over Postgres CPU/locks and everything slows down. A commonly quoted rule-of-thumb starting point (PostgreSQL wiki, HikariCP) is roughly (CPU cores × 2) + disks — then measure under real load and adjust.' +
          (op === 'tx' ? ' This branch has TWO concurrent requests, each borrowing ITS OWN connection ⇒ two independent SESSIONS, called session A and session B. The diagram draws a single API → DB path, so both sessions share it; watch the "A:"/"B:" packet labels and the `session` field in the payload.' : '') +
          ' Every timing, page count and row count in this scenario is ILLUSTRATIVE, to show proportions — not a measurement on a specific machine.',
      },
      payload:
        op === 'read'
          ? { sql: 'SELECT * FROM posts WHERE author_id = $1 ORDER BY created_at DESC LIMIT 20', params: [7] }
          : op === 'write'
            ? { sql: 'INSERT INTO posts (author_id, title, body) VALUES ($1,$2,$3) RETURNING id', params: [7, 'Bài mới', '…'] }
            : {
                wallet: { id: 1, balance: 100000 },
                sessionA: ['BEGIN', 'SELECT balance FROM wallets WHERE id = 1 FOR UPDATE', 'UPDATE wallets SET balance = $1 WHERE id = 1', 'COMMIT'],
                sessionB: ['BEGIN', 'SELECT balance FROM wallets WHERE id = 1 FOR UPDATE', '… (kiểm số dư) …', 'ROLLBACK'],
                bothWithdraw: 100000,
              },
      nodeStates: { api: 'active', planner: 'processing' },
      sfx: 'swoosh',
    });

    steps.push({
      id: 'plan',
      at: 'planner',
      kind: 'INTERNAL',
      duration: 1100,
      latencyMs: 0.4,
      title: { vi: 'Phân tích cú pháp và lập kế hoạch', en: 'Parse, then plan' },
      detail: {
        vi: 'SQL là ngôn ngữ KHAI BÁO: bạn nói muốn gì, PLANNER (bộ lập kế hoạch/tối ưu) tự quyết định làm thế nào. Nó ước lượng chi phí của từng phương án dựa trên thống kê thu thập bởi ANALYZE. Thống kê cũ là nguyên nhân rất hay gặp khiến kế hoạch đột nhiên tệ đi dù truy vấn không đổi.',
        en: 'SQL is DECLARATIVE: you state what you want, the PLANNER (optimiser) decides how. It costs each candidate plan using statistics gathered by ANALYZE. Stale statistics are a very common reason a plan suddenly degrades while the query itself never changed.',
      },
      nodeStates: { planner: 'processing' },
      sfx: 'click',
    });

    /* ── Nhánh giao dịch + khoá ────────────────────────────────── */
    // Hai phiên A/B tranh một dòng ví (số dư 100.000đ, mỗi phiên muốn rút
    // 100.000đ). Thứ tự bước = thứ tự thời gian thật: A khoá → B chờ → A sửa
    // → A COMMIT → B chạy tiếp và thấy giá trị mới (rà soát 21/12: trước đây
    // thiếu bước UPDATE của A nên lời "giá trị đã trừ" không có hình đi kèm).
    if (op === 'tx') {
      steps.push({
        id: 'tx-begin',
        at: 'planner',
        kind: 'INTERNAL',
        duration: 1000,
        title: { vi: 'BEGIN — phiên A và phiên B cùng mở giao dịch', en: 'BEGIN — sessions A and B both open a transaction' },
        detail: {
          vi: 'Hai request rút tiền chạy song song: phiên A và phiên B cùng muốn rút 100.000đ từ ví id = 1 đang có 100.000đ. GIAO DỊCH = một nhóm lệnh được áp dụng cả hoặc không gì cả; thay đổi của A chưa phiên nào khác thấy cho tới khi A COMMIT. Postgres dùng MVCC (đa phiên bản): UPDATE tạo PHIÊN BẢN mới của dòng thay vì ghi đè, và mỗi lệnh đọc nhìn dữ liệu qua một SNAPSHOT (ảnh chụp những giao dịch đã commit tại thời điểm đó). Nhờ vậy lệnh ĐỌC THƯỜNG (SELECT không kèm FOR UPDATE/SHARE) không chờ khoá của người ghi, và người ghi không chặn nó. Nhưng chính vì không chờ, nếu B chỉ đọc thường thì B thấy số dư CŨ 100.000đ — đó là mầm của lỗi lost update ở bước sau.',
          en: 'Two withdrawals run concurrently: sessions A and B both want to withdraw 100,000 from wallet id = 1, which holds 100,000. A TRANSACTION is a group of statements applied all-or-nothing; A’s changes are invisible to every other session until A COMMITs. Postgres uses MVCC (multi-version concurrency control): an UPDATE creates a new VERSION of the row instead of overwriting it, and every read sees data through a SNAPSHOT (a picture of which transactions had committed at that moment). So PLAIN READS (SELECT without FOR UPDATE/SHARE) do not wait for writers’ locks, and writers do not block them. But precisely because it does not wait, a plain read by B would see the OLD balance of 100,000 — the seed of the lost update in the next step.',
        },
        payload: { wallet: { id: 1, balance: 100000 }, sessionA: 'BEGIN', sessionB: 'BEGIN', isolation: 'READ COMMITTED (mặc định / default)' },
        nodeStates: { planner: 'active' },
        sfx: 'blip',
      });
      steps.push({
        id: 'tx-lock',
        edge: 'e_planner_heap',
        kind: 'PUT',
        duration: 1100,
        latencyMs: 3,
        packetLabel: 'A: SELECT … FOR UPDATE',
        title: { vi: 'Phiên A: SELECT … FOR UPDATE — khoá dòng ví', en: 'Session A: SELECT … FOR UPDATE — lock the wallet row' },
        detail: {
          vi: 'A đọc số dư và đồng thời đặt KHOÁ DÒNG mức FOR UPDATE: tới khi A kết thúc giao dịch, phiên khác muốn UPDATE/DELETE/SELECT FOR UPDATE/FOR SHARE dòng này phải chờ (đọc thường vẫn không chờ). A nhận về 100.000đ. Vì sao cần: theo kiểu ĐỌC – TÍNH – GHI (đọc số dư ra ứng dụng, tính 100.000 − 100.000, rồi UPDATE giá trị mới), nếu không khoá thì A và B có thể cùng đọc 100.000đ, cùng thấy đủ tiền và cùng cho rút — 200.000đ ra khỏi một ví chỉ có 100.000đ. Đó là LOST UPDATE (hai lần ghi đè lên nhau, một lần “biến mất”). FOR UPDATE là MỘT cách chữa, không phải cách duy nhất — bước cuối so với UPDATE có điều kiện và SERIALIZABLE.',
          en: 'A reads the balance and at the same time takes a FOR UPDATE ROW LOCK: until A’s transaction ends, any other session that wants to UPDATE/DELETE/SELECT FOR UPDATE/FOR SHARE this row must wait (plain reads still do not). A gets 100,000 back. Why: in a READ – COMPUTE – WRITE pattern (read the balance into the app, compute 100,000 − 100,000, then UPDATE the new value), without the lock A and B could both read 100,000, both see enough money and both approve — 200,000 leaving a wallet that holds 100,000. That is a LOST UPDATE (two writes overwrite each other and one “vanishes”). FOR UPDATE is ONE fix, not the only one — the last step compares it with a conditional UPDATE and SERIALIZABLE.',
        },
        payload: { session: 'A', sql: 'SELECT balance FROM wallets WHERE id = 1 FOR UPDATE', returns: { balance: 100000 }, lock: 'FOR UPDATE · wallets id=1' },
        nodeStates: { heap: 'processing' },
        sfx: 'lock',
        teachingNote: {
          vi: 'Điểm dừng đắt giá nhất của kịch bản CSDL: giảng lost update bằng ví dụ ví tiền, ai cũng hiểu ngay. Vẽ lên bảng hai cột A | B và giá trị số dư sau từng lệnh.',
          en: 'The most valuable pause in the database scenario: explain lost updates with the wallet example — it lands instantly. Draw two columns A | B on the board with the balance after each statement.',
        },
      });
      steps.push({
        id: 'tx-wait',
        at: 'heap',
        kind: 'CACHE_MISS',
        duration: 1400,
        latencyMs: 840,
        title: { vi: 'Phiên B: cùng câu lệnh đó — phải CHỜ khoá của A', en: 'Session B: the same statement — has to WAIT for A’s lock' },
        detail: {
          vi: 'B chạy đúng câu SELECT … FOR UPDATE trên dòng id = 1 và bị chặn vì khoá dòng của A xung đột với yêu cầu của B. B không lỗi, chỉ đứng chờ tới khi A COMMIT hoặc ROLLBACK. Nhưng chờ không phải kết cục duy nhất: nếu B đặt `lock_timeout` hoặc `statement_timeout`, hoặc viết `FOR UPDATE NOWAIT`, nó nhận LỖI thay vì chờ (ứng dụng phải xử lý: báo bận hoặc thử lại); `SKIP LOCKED` thì bỏ qua dòng đang bị khoá (hợp với hàng đợi việc, không hợp với ví tiền). Giữ giao dịch mở càng lâu thì hàng chờ càng dài — nên giao dịch phải NGẮN, không gọi API bên ngoài khi đang giữ khoá. 840ms là con số minh hoạ: B chờ đúng bằng thời gian A còn giữ khoá.',
          en: 'B runs the very same SELECT … FOR UPDATE on row id = 1 and blocks, because A’s row lock conflicts with B’s request. B does not fail, it waits until A COMMITs or ROLLs BACK. Waiting is not the only outcome though: if B sets `lock_timeout` or `statement_timeout`, or writes `FOR UPDATE NOWAIT`, it gets an ERROR instead of waiting (the app must handle it: report busy or retry); `SKIP LOCKED` skips locked rows (fine for job queues, wrong for a wallet). The longer a transaction stays open the longer the queue — so keep transactions SHORT and never call an external API while holding a lock. 840ms is illustrative: B waits exactly as long as A keeps the lock.',
        },
        payload: { session: 'B', sql: 'SELECT balance FROM wallets WHERE id = 1 FOR UPDATE', state: 'waiting for A', alternatives: ['NOWAIT → lỗi ngay / immediate error', 'lock_timeout → lỗi sau thời hạn / error after timeout'] },
        nodeStates: { heap: 'waiting' },
        sfx: 'buzz',
        log: { vi: 'pg_stat_activity: pid 8821 (B) · wait_event_type=Lock · wait_event=transactionid', en: 'pg_stat_activity: pid 8821 (B) · wait_event_type=Lock · wait_event=transactionid' },
      });
      steps.push({
        id: 'tx-update',
        edge: 'e_planner_heap',
        kind: 'PUT',
        duration: 1100,
        latencyMs: 2,
        packetLabel: 'A: UPDATE balance = 0',
        title: { vi: 'Phiên A: UPDATE — số dư 100.000đ → 0đ', en: 'Session A: UPDATE — balance 100,000 → 0' },
        detail: {
          vi: 'Trong lúc B vẫn chờ, A kiểm 100.000đ ≥ 100.000đ (đủ tiền) rồi ghi giá trị mới mà ứng dụng vừa tính. UPDATE tạo một phiên bản mới của dòng (balance = 0) và ghi bản ghi WAL mô tả thay đổi. Phiên bản mới này hiện chỉ A thấy; mọi phiên khác đọc thường vẫn thấy 100.000đ cho tới khi A COMMIT.',
          en: 'While B is still waiting, A checks 100,000 ≥ 100,000 (enough money) and writes the value the app just computed. The UPDATE creates a new version of the row (balance = 0) and a WAL record describing it. Only A sees the new version for now; every other plain reader still sees 100,000 until A COMMITs.',
        },
        payload: { session: 'A', sql: 'UPDATE wallets SET balance = $1 WHERE id = 1', params: [0], before: 100000, after: 0, visibleToOthers: false },
        nodeStates: { heap: 'processing' },
        sfx: 'click',
      });
      steps.push({
        id: 'tx-wal',
        edge: 'e_heap_wal',
        kind: 'ACK',
        duration: 1000,
        latencyMs: 6,
        packetLabel: 'A: COMMIT',
        title: { vi: 'Phiên A: COMMIT — flush WAL rồi nhả khoá', en: 'Session A: COMMIT — flush the WAL, release the lock' },
        detail: {
          vi: 'COMMIT làm thay đổi của A thành chính thức và nhả khoá dòng. WAL (Write-Ahead Log, nhật ký ghi trước) là nơi Postgres ghi mô tả thay đổi TRƯỚC khi sửa tệp dữ liệu. Với mặc định `synchronous_commit = on`, COMMIT chỉ trả về sau khi bản ghi WAL đã được FLUSH bền xuống thiết bị lưu trữ (fsync hoặc phương thức `wal_sync_method` tương đương) — vì vậy một commit thường tốn cỡ mili giây, tuỳ ổ đĩa; khi nhiều phiên commit cùng lúc, một lần flush có thể phục vụ nhiều giao dịch (group commit). Đặt `synchronous_commit = off` thì COMMIT trả về sớm hơn, đổi lại có thể mất vài giao dịch cuối nếu sập (CSDL vẫn nhất quán). Con số thời gian là minh hoạ.',
          en: 'COMMIT makes A’s change official and releases the row lock. The WAL (Write-Ahead Log) is where Postgres records a description of each change BEFORE touching the data files. With the default `synchronous_commit = on`, COMMIT returns only after the WAL record is durably FLUSHED to storage (fsync or the equivalent `wal_sync_method`) — which is why a commit typically costs milliseconds, depending on the disk; when many sessions commit at once, one flush can serve several transactions (group commit). With `synchronous_commit = off` COMMIT returns sooner, at the price of possibly losing the last few transactions on a crash (the database stays consistent). Timings are illustrative.',
        },
        payload: { session: 'A', sql: 'COMMIT', walFlushed: true, lockReleased: true, committedBalance: 0 },
        nodeStates: { wal: 'processing', heap: 'success' },
        sfx: 'ping',
      });
      steps.push({
        id: 'tx-b-go',
        at: 'heap',
        kind: 'RESPONSE',
        duration: 1000,
        title: { vi: 'Phiên B chạy tiếp — thấy 0đ, từ chối rút', en: 'Session B resumes — sees 0, refuses the withdrawal' },
        detail: {
          vi: 'Khoá vừa nhả, câu SELECT … FOR UPDATE của B chạy tiếp. Ở mức cô lập mặc định READ COMMITTED, Postgres trả cho B phiên bản MỚI NHẤT đã commit của dòng: 0đ. B kiểm 0đ < 100.000đ ⇒ báo “không đủ số dư” và ROLLBACK. Tính đúng đắn được giữ; cái giá là thời gian chờ. Nếu B chạy ở REPEATABLE READ hoặc SERIALIZABLE, B nhận lỗi “could not serialize access due to concurrent update” và ứng dụng phải THỬ LẠI CẢ GIAO DỊCH từ đầu (không chỉ câu lệnh lỗi). Còn DEADLOCK chỉ xảy ra khi có VÒNG CHỜ (A chờ khoá B đang giữ trong khi B chờ khoá A đang giữ): khoá hai dòng theo thứ tự ngược nhau làm vòng chờ CÓ THỂ xảy ra chứ không chắc xảy ra. Postgres phát hiện vòng chờ (kiểm sau `deadlock_timeout`, mặc định 1s) và huỷ một giao dịch — giao dịch đó cũng thử lại được. Khoá theo một thứ tự cố định (vd. id tăng dần) tránh được vòng chờ.',
          en: 'The lock is released and B’s SELECT … FOR UPDATE continues. At the default READ COMMITTED level Postgres hands B the LATEST committed version of the row: 0. B checks 0 < 100,000 ⇒ reports “insufficient balance” and ROLLs BACK. Correctness holds; the price is the waiting time. Had B run at REPEATABLE READ or SERIALIZABLE, it would get “could not serialize access due to concurrent update” and the app must RETRY THE WHOLE TRANSACTION from the start (not just the failed statement). A DEADLOCK needs a WAIT CYCLE (A waits for a lock B holds while B waits for a lock A holds): locking two rows in opposite orders makes a cycle POSSIBLE, not certain. Postgres detects the cycle (checked after `deadlock_timeout`, 1s by default) and aborts one transaction — which can also be retried. Locking in a fixed order (e.g. ascending id) prevents the cycle.',
        },
        payload: { session: 'B', returns: { balance: 0 }, check: '0 < 100000 → không đủ / insufficient', action: 'ROLLBACK' },
        nodeStates: { heap: 'success', wal: 'success' },
        sfx: 'success',
      });
      steps.push({
        id: 'tx-done',
        edge: 'e_api_planner',
        reverse: true,
        kind: 'RESPONSE',
        duration: 950,
        packetLabel: 'A ok · B từ chối',
        title: { vi: 'Kết quả: đúng một lần rút thành công, số dư 0đ', en: 'Result: exactly one withdrawal succeeds, balance 0' },
        detail: {
          vi: 'A rút được, B bị từ chối, số dư cuối 0đ — không âm. Tóm ACID qua ví dụ, đúng phạm vi của nó: Atomicity — mỗi giao dịch được cả hoặc không gì cả; Consistency — CSDL chỉ giữ những bất biến BẠN KHAI BÁO (ràng buộc) cộng logic bạn viết: “số dư không âm” KHÔNG tự có — ở đây nó đến từ phép kiểm của ứng dụng, và nên thêm lưới an toàn `CHECK (balance >= 0)`; Isolation — B không thấy trạng thái dở dang của A; Durability — sau COMMIT, thay đổi sống qua sập máy NẾU `fsync`/`synchronous_commit` bật và ổ đĩa thật sự ghi bền khi được yêu cầu flush. Cách khác không cần đọc–tính–ghi: một UPDATE CÓ ĐIỀU KIỆN chạy nguyên tử — `UPDATE wallets SET balance = balance - 100000 WHERE id = 1 AND balance >= 100000` rồi xem số dòng bị ảnh hưởng (0 dòng = không đủ tiền; ở READ COMMITTED, lệnh thứ hai chờ rồi kiểm lại điều kiện trên phiên bản mới). Hoặc chạy cả giao dịch ở SERIALIZABLE và thử lại khi gặp lỗi tuần tự hoá.',
          en: 'A withdraws, B is refused, the final balance is 0 — never negative. ACID through this example, within its real scope: Atomicity — each transaction applies all or nothing; Consistency — the database only keeps the invariants YOU DECLARE (constraints) plus the logic you write: “balance never negative” does NOT come for free — here it comes from the app’s check, and a `CHECK (balance >= 0)` safety net is worth adding; Isolation — B never saw A half-done; Durability — after COMMIT the change survives a crash IF `fsync`/`synchronous_commit` are on and the drive really persists data when asked to flush. An alternative without read–compute–write: a CONDITIONAL UPDATE that runs atomically — `UPDATE wallets SET balance = balance - 100000 WHERE id = 1 AND balance >= 100000`, then check the affected row count (0 rows = insufficient funds; under READ COMMITTED the second statement waits, then re-checks the condition on the new version). Or run the whole transaction at SERIALIZABLE and retry on serialization errors.',
        },
        payload: {
          finalBalance: 0,
          A: 'COMMIT (rút 100.000 / withdrew 100,000)',
          B: 'ROLLBACK (không đủ số dư / insufficient)',
          alternatives: [
            'UPDATE … SET balance = balance - 100000 WHERE id = 1 AND balance >= 100000  -- kiểm rowCount',
            'SERIALIZABLE + thử lại cả giao dịch / retry the whole transaction',
            'CHECK (balance >= 0) -- lưới an toàn / safety net',
          ],
        },
        nodeStates: { planner: 'idle', api: 'success' },
        sfx: 'success',
        teachingNote: {
          vi: 'So sánh hai cách: FOR UPDATE (đọc–tính–ghi, khoá trước khi đọc) và UPDATE có điều kiện (một câu lệnh, CSDL tự kiểm lại điều kiện sau khi chờ). Hỏi lớp: khi nào cần đọc giá trị ra ứng dụng trước (vd. tính phí phức tạp) thì cách nào hợp hơn?',
          en: 'Compare the two approaches: FOR UPDATE (read–compute–write, lock before reading) versus a conditional UPDATE (one statement, the database re-checks the condition after waiting). Ask the room: when the app must read the value first (e.g. a complex fee), which fits better?',
        },
      });
      return steps;
    }

    /* ── Nhánh ĐỌC ─────────────────────────────────────────────── */
    if (op === 'read') {
      if (hasIdx) {
        steps.push({
          id: 'plan-idx',
          at: 'planner',
          kind: 'INTERNAL',
          duration: 950,
          title: { vi: 'Kế hoạch: Index Scan', en: 'Plan chosen: Index Scan' },
          detail: {
            vi: 'Bộ tối ưu ước lượng Index Scan tốn cost=8.4 còn Seq Scan tốn cost=2841 (cost là ĐƠN VỊ ƯỚC LƯỢNG tương đối của planner, không phải mili giây; hai con số ở đây là minh hoạ). Nó chọn phương án rẻ hơn. INDEX (chỉ mục) là cấu trúc phụ — ở đây là cây B-Tree theo author_id — giúp tìm dòng mà không phải đọc cả bảng. Lưu ý: với bảng nhỏ hoặc khi truy vấn lấy về phần lớn số dòng, Seq Scan mới là lựa chọn đúng — chỉ mục không phải lúc nào cũng thắng.',
            en: 'The optimiser prices an Index Scan at cost=8.4 versus cost=2841 for a Seq Scan (cost is the planner’s relative ESTIMATE UNIT, not milliseconds; both numbers are illustrative), and takes the cheaper one. An INDEX is an auxiliary structure — here a B-Tree on author_id — that finds rows without reading the whole table. Note: on a small table, or when the query returns most of the rows, a Seq Scan is genuinely the right plan — indexes do not always win.',
          },
          payload: { plan: 'Index Scan using posts_author_idx', estimatedCost: 8.4, alternative: { plan: 'Seq Scan', cost: 2841 } },
          nodeStates: { planner: 'success' },
          sfx: 'click',
        });
        steps.push({
          id: 'idx-walk',
          edge: 'e_planner_idx',
          kind: 'QUERY',
          duration: 1100,
          latencyMs: 0.6,
          packetLabel: 'author_id = 7',
          title: { vi: 'Đi xuống cây B-Tree', en: 'Descend the B-Tree' },
          detail: {
            vi: 'Cây B-Tree của 128.000 dòng chỉ sâu khoảng 3 tầng (số tầng tuỳ độ rộng khoá và số mục mỗi trang). Mỗi tầng là một lần đọc trang 8 KB: root → internal → leaf. Vài lần đọc trang thay vì duyệt cả 1.842 trang của bảng — số tầng tăng theo LOGARIT của số dòng chứ không tuyến tính. Đó là toàn bộ “phép màu”.',
            en: 'A B-Tree over 128,000 rows is only about three levels deep (the depth depends on key width and entries per page). Each level is one 8 KB page read: root → internal → leaf. A few page reads instead of walking all 1,842 pages of the table — depth grows with the LOGARITHM of the row count, not linearly. That is the entire “trick”.',
          },
          payload: { depth: 3, pagesRead: 3, matchingCtids: 20 },
          nodeStates: { idx: 'processing' },
          sfx: 'blip',
        });
        steps.push({
          id: 'idx-fetch',
          edge: 'e_idx_heap',
          kind: 'QUERY',
          duration: 1050,
          latencyMs: 1.2,
          packetLabel: '20 × ctid',
          title: { vi: 'Nhảy tới đúng trang chứa dữ liệu', en: 'Jump straight to the right heap pages' },
          detail: {
            vi: 'Lá của chỉ mục B-Tree chứa ctid — địa chỉ (trang, vị trí) của bản ghi trong bảng (heap). Postgres theo ctid tới đúng trang. Nếu chỉ mục chứa sẵn mọi cột truy vấn cần (vd. tạo bằng `INCLUDE`), kế hoạch có thể là INDEX-ONLY SCAN — nhưng bước thăm heap KHÔNG tự biến mất: Postgres vẫn phải biết dòng đó có hiển thị với giao dịch hiện tại không, nên tra VISIBILITY MAP; trang nào chưa được đánh dấu all-visible (vd. vừa bị sửa, VACUUM chưa chạy) thì vẫn phải đọc heap. Ngoài ra loại chỉ mục phải hỗ trợ index-only scan (B-Tree có; GIN không), và bộ tối ưu có chọn hay không còn tuỳ dữ liệu. (Nguồn: PostgreSQL docs §11.9 Index-Only Scans and Covering Indexes.)',
            en: 'B-Tree leaf entries hold the ctid — the (page, offset) address of the row in the table (heap). Postgres follows it to the right page. If the index holds every column the query needs (e.g. built with `INCLUDE`), the plan may be an INDEX-ONLY SCAN — but the heap visit does NOT simply disappear: Postgres must still know whether the row is visible to the current transaction, so it checks the VISIBILITY MAP; any page not marked all-visible (e.g. recently modified, not yet vacuumed) still needs a heap read. The index type must also support index-only scans (B-Tree does; GIN does not), and whether the planner picks one depends on the data. (Source: PostgreSQL docs §11.9 Index-Only Scans and Covering Indexes.)',
          },
          nodeStates: { idx: 'success', heap: 'processing' },
          sfx: 'swoosh',
        });
        steps.push({
          id: 'read-done',
          at: 'heap',
          kind: 'RESPONSE',
          duration: 1000,
          latencyMs: 2.1,
          title: { vi: 'Đọc 4 trang · 2,1ms (minh hoạ)', en: '4 pages read · 2.1ms (illustrative)' },
          detail: {
            vi: 'Ví dụ giả định 20 dòng của tác giả 7 nằm gọn trong 1 trang heap: 3 trang chỉ mục + 1 trang heap = 4 trang; nếu các dòng rải rác thì có thể tới ~20 trang heap. Cả 4 trang đều nằm sẵn trong shared_buffers — BUFFER là bộ đệm RAM của Postgres chứa các trang 8 KB vừa dùng. Trong EXPLAIN (ANALYZE, BUFFERS): `shared hit` = trang đã có sẵn trong bộ đệm; `read` = trang phải xin hệ điều hành — có thể lấy từ page cache của OS, chưa chắc chạm đĩa vật lý (muốn biết thời gian I/O thật thì bật `track_io_timing` và xem công cụ của OS). Tỷ lệ trúng bộ đệm là MỘT chỉ số sức khoẻ hữu ích, không phải chỉ số duy nhất.',
            en: 'The example assumes author 7’s 20 rows fit in one heap page: 3 index pages + 1 heap page = 4 pages; if the rows were scattered it could be ~20 heap pages. All 4 pages are already in shared_buffers — a BUFFER is Postgres’s RAM cache of recently used 8 KB pages. In EXPLAIN (ANALYZE, BUFFERS): `shared hit` = the page was already cached; `read` = the page was requested from the OS — it may come from the OS page cache, not necessarily the physical disk (for real I/O timing enable `track_io_timing` and use OS tools). Buffer hit ratio is ONE useful health metric, not the only one.',
          },
          payload: { rows: 20, buffers: { hit: 4, read: 0 }, executionTime: '2.1ms' },
          nodeStates: { heap: 'success' },
          sfx: 'ping',
          log: { vi: 'Index Scan using posts_author_idx · rows=20 · Buffers: shared hit=4 · 2.1 ms (minh hoạ)', en: 'Index Scan using posts_author_idx · rows=20 · Buffers: shared hit=4 · 2.1 ms (illustrative)' },
        });
      } else {
        steps.push({
          id: 'plan-seq',
          at: 'planner',
          kind: 'CACHE_MISS',
          duration: 1000,
          title: { vi: 'Không có chỉ mục — buộc Seq Scan', en: 'No index — forced Seq Scan' },
          detail: {
            vi: 'Không có chỉ mục dùng được trên author_id, phương án chính còn lại là Seq Scan (bảng lớn thì có thể là Parallel Seq Scan, nhiều tiến trình cùng quét): đọc mọi trang của bảng và kiểm điều kiện trên từng dòng. Chi phí tăng xấp xỉ theo kích thước bảng. Với 128.000 dòng nó có thể vẫn đủ nhanh; khi bảng lớn gấp nhiều lần, truy vấn chậm theo và có thể thành nút cổ chai nếu được gọi thường xuyên — “bao nhiêu thì quá chậm” phải đo, vì nó tuỳ phần cứng, bộ đệm, số lần gọi và yêu cầu độ trễ.',
            en: 'With no usable index on author_id, the main remaining plan is a Seq Scan (on a large table possibly a Parallel Seq Scan, several processes scanning together): read every page of the table and test the predicate on each row. Cost grows roughly with table size. At 128,000 rows it may still be fast enough; as the table grows many times larger the query slows with it and can become a bottleneck if called often — “how big is too slow” must be measured, as it depends on hardware, caching, call frequency and latency targets.',
          },
          payload: { plan: 'Seq Scan on posts', estimatedCost: 2841, filter: 'author_id = 7' },
          nodeStates: { planner: 'error' },
          sfx: 'buzz',
        });
        steps.push({
          id: 'seq-scan',
          edge: 'e_planner_heap',
          kind: 'CACHE_MISS',
          duration: 2000,
          latencyMs: 412,
          packetLabel: 'quét 128.000 dòng',
          title: { vi: 'Quét toàn bảng — 128.000 dòng', en: 'Full table scan — 128,000 rows' },
          detail: {
            vi: 'Hoạt hình chậm lại ở đây để GỢI Ý chênh lệch — tỉ lệ thật trong ví dụ (412ms ÷ 2,1ms ≈ 196 lần) không vẽ vừa khung hình. Trong ví dụ, Postgres duyệt 1.842 trang (302 trang trúng shared_buffers, 1.540 trang phải xin từ hệ điều hành — có thể từ page cache, chưa chắc từ đĩa) và kiểm 128.000 dòng để giữ lại 20 dòng: ~99,98% số dòng đọc ra bị bỏ. (“Kiểm từng dòng” là cách nói đơn giản hoá: Postgres đọc theo trang 8 KB rồi kiểm điều kiện trên các dòng trong trang.)',
            en: 'The animation slows down here to HINT at the gap — the real ratio in the example (412ms ÷ 2.1ms ≈ 196×) does not fit on screen. In the example Postgres walks 1,842 pages (302 found in shared_buffers, 1,540 requested from the OS — maybe from page cache, not necessarily disk) and tests 128,000 rows to keep 20: ~99.98% of the rows read are discarded. (“Testing every row” is a simplification: Postgres reads 8 KB pages and tests the rows inside each page.)',
          },
          nodeStates: { heap: 'processing' },
          sfx: 'buzz',
          teachingNote: {
            vi: 'Điểm chốt: 2,1ms so với 412ms — chênh gần 200 lần chỉ vì một dòng CREATE INDEX. Đây là số MINH HOẠ, không phải số đo. Tự tái lập: tạo bảng ~128.000 dòng bằng generate_series, chạy ANALYZE, rồi so EXPLAIN (ANALYZE, BUFFERS) trước/sau khi tạo chỉ mục; ghi lại phiên bản Postgres, shared_buffers, phần cứng và chạy vài lần (bộ đệm lạnh/nóng cho kết quả khác nhau). Tỉ lệ thật tuỳ dữ liệu và máy.',
            en: 'The punchline: 2.1ms versus 412ms — a ~200× gap created by one CREATE INDEX line. These are ILLUSTRATIVE numbers, not measurements. Reproduce it: build a ~128,000-row table with generate_series, run ANALYZE, then compare EXPLAIN (ANALYZE, BUFFERS) before/after creating the index; record the Postgres version, shared_buffers and hardware, and run several times (cold vs warm cache differ). The real ratio depends on data and machine.',
          },
        });
        steps.push({
          id: 'seq-done',
          at: 'heap',
          kind: 'ERROR',
          duration: 1100,
          latencyMs: 412,
          title: { vi: 'Xong sau 412ms — chậm hơn ~196 lần (minh hoạ)', en: 'Done after 412ms — ~196× slower (illustrative)' },
          detail: {
            vi: 'Kết quả vẫn ĐÚNG (20 dòng), chỉ chậm. Cách sửa: tạo chỉ mục posts_author_idx ON posts(author_id, created_at DESC). CREATE INDEX thường chặn GHI (INSERT/UPDATE/DELETE) vào bảng suốt lúc dựng, đọc vẫn chạy. Trên bảng đang phục vụ thì hay dùng CREATE INDEX CONCURRENTLY: không chặn ghi trong lúc dựng, nhưng KHÔNG phải không có khoá (vẫn giữ khoá SHARE UPDATE EXCLUSIVE — xung đột với VACUUM, ANALYZE, DDL khác) và có giá: quét bảng HAI lần và phải chờ các giao dịch đang chạy kết thúc nên lâu hơn, tốn CPU/I/O hơn; không chạy được trong khối giao dịch (BEGIN … COMMIT — để ý công cụ migration hay tự bọc giao dịch); thất bại giữa chừng (deadlock, trùng giá trị với chỉ mục UNIQUE…) để lại chỉ mục INVALID — không dùng để truy vấn nhưng vẫn tốn chi phí cập nhật, phải DROP rồi làm lại hoặc REINDEX CONCURRENTLY. Bảng nhỏ hoặc khi có cửa sổ bảo trì thì CREATE INDEX thường cũng được. Và mỗi chỉ mục làm chậm ghi, tốn dung lượng — đừng đánh tràn lan.',
            en: 'The result is still CORRECT (20 rows), just slow. The fix: create posts_author_idx ON posts(author_id, created_at DESC). A plain CREATE INDEX blocks WRITES (INSERT/UPDATE/DELETE) to the table for the whole build; reads keep working. On a live table CREATE INDEX CONCURRENTLY is the usual choice: it does not block writes during the build, but it is NOT lock-free (it holds a SHARE UPDATE EXCLUSIVE lock — conflicting with VACUUM, ANALYZE and other DDL) and it has costs: two table scans plus waiting for running transactions to finish, so it is slower and uses more CPU/I/O; it cannot run inside a transaction block (BEGIN … COMMIT — watch for migration tools that wrap everything in one); and if it fails part-way (deadlock, a duplicate in a UNIQUE index…) it leaves an INVALID index — ignored by queries but still paying update overhead — which you must DROP and retry or REINDEX CONCURRENTLY. On small tables or during a maintenance window a plain CREATE INDEX is often fine. And every index slows writes and costs disk — do not index everything.',
          },
          payload: { rows: 20, buffers: { hit: 302, read: 1540 }, executionTime: '412ms' },
          nodeStates: { heap: 'error' },
          sfx: 'error',
          log: { vi: 'Seq Scan on posts · rows=20 · Rows Removed by Filter: 127980 · Buffers: shared hit=302 read=1540 · 412 ms (minh hoạ)', en: 'Seq Scan on posts · rows=20 · Rows Removed by Filter: 127980 · Buffers: shared hit=302 read=1540 · 412 ms (illustrative)' },
        });
      }

      steps.push({
        id: 'read-back',
        edge: 'e_api_planner',
        reverse: true,
        kind: 'RESPONSE',
        duration: 950,
        packetLabel: '20 rows',
        title: { vi: 'Trả kết quả về ứng dụng', en: 'Return the rows to the application' },
        detail: {
          vi: `Tổng thời gian truy vấn (minh hoạ): ${hasIdx ? '2,1ms' : '412ms'}. Đây là kết quả trả qua giao thức của Postgres, chưa phải phản hồi HTTP. Công cụ để tự kiểm chứng: đặt EXPLAIN (ANALYZE, BUFFERS) trước câu lệnh — nó in kế hoạch thực tế, thời gian và số trang hit/read. Lưu ý ANALYZE CHẠY THẬT câu lệnh: với INSERT/UPDATE/DELETE hãy bọc trong BEGIN … ROLLBACK. Kế hoạch có thể khác khi dữ liệu, thống kê hoặc tham số đổi — không có “một kế hoạch duy nhất” cho mọi lúc.`,
          en: `Total query time (illustrative): ${hasIdx ? '2.1ms' : '412ms'}. This is a result over the Postgres wire protocol, not an HTTP response yet. The tool to verify it yourself: prefix the statement with EXPLAIN (ANALYZE, BUFFERS) — it prints the actual plan, timings and hit/read pages. Note ANALYZE REALLY RUNS the statement: wrap INSERT/UPDATE/DELETE in BEGIN … ROLLBACK. Plans can change as data, statistics or parameters change — there is no “one plan forever”.`,
        },
        nodeStates: { planner: 'idle', api: 'success' },
        sfx: 'success',
      });
      return steps;
    }

    /* ── Nhánh GHI ─────────────────────────────────────────────── */
    // Thứ tự đúng (rà soát 21/12): ghi tuple → cập nhật chỉ mục → COMMIT flush
    // WAL. Mục chỉ mục được chèn TRONG lúc chạy câu INSERT, trước COMMIT —
    // bản cũ vẽ nó sau bước fsync, như thể chỉ mục được sửa sau khi đã bền.
    steps.push({
      id: 'write-heap',
      edge: 'e_planner_heap',
      kind: 'POST',
      duration: 1050,
      latencyMs: 0.8,
      packetLabel: 'tuple mới',
      title: { vi: 'Ghi dòng mới vào trang dữ liệu', en: 'Write the new tuple into a heap page' },
      detail: {
        vi: 'Postgres chọn một trang còn chỗ (tra Free Space Map); nếu trang đó chưa nằm trong shared_buffers thì phải ĐỌC nó vào trước. Bản ghi (tuple) được đặt vào trang trong RAM — chưa ghi tệp dữ liệu — và trang đó thành “bẩn” (dirty). Đồng thời một bản ghi WAL mô tả thay đổi được tạo trong bộ đệm WAL. Trang bẩn được ghi ra tệp dữ liệu VỀ SAU — bởi background writer, bởi checkpointer lúc checkpoint, hoặc bởi chính một tiến trình phục vụ khi cần chỗ trống trong bộ đệm — không phải lúc COMMIT.',
        en: 'Postgres picks a page with free space (via the Free Space Map); if that page is not in shared_buffers it must READ it in first. The tuple goes into the page in RAM — not yet into the data file — and the page becomes dirty. A WAL record describing the change is created in the WAL buffers at the same time. Dirty pages reach the data files LATER — via the background writer, the checkpointer at checkpoint time, or a backend process that needs a free buffer — not at COMMIT.',
      },
      nodeStates: { heap: 'processing' },
      sfx: 'click',
    });

    if (hasIdx) {
      steps.push({
        id: 'idx-update',
        edge: 'e_planner_idx',
        kind: 'POST',
        duration: 1000,
        latencyMs: 1.1,
        packetLabel: 'chèn mục chỉ mục',
        title: { vi: 'Mọi chỉ mục cũng phải cập nhật — trước COMMIT', en: 'Every index must be updated too — before COMMIT' },
        detail: {
          vi: 'Đây là mặt trái của chỉ mục mà ít người nói tới: câu INSERT phải chèn thêm một mục vào MỖI chỉ mục của bảng (cũng sinh bản ghi WAL riêng), ngay trong lúc chạy câu lệnh, trước khi COMMIT. Một bảng có 6 chỉ mục thì mỗi INSERT sửa 7 cấu trúc (1 heap + 6 chỉ mục) chứ không phải 1. Chỉ mục làm đọc nhanh lên và làm ghi chậm đi — luôn phải cân theo tỷ lệ đọc/ghi thực tế của bảng đó.',
          en: 'The rarely mentioned downside of indexes: the INSERT must add an entry to EVERY index on the table (each with its own WAL record), while the statement runs, before COMMIT. A table with six indexes turns one INSERT into seven structure changes (1 heap + 6 indexes), not one. Indexes buy read speed with write speed — always weigh them against that table\'s real read/write ratio.',
        },
        nodeStates: { idx: 'processing' },
        sfx: 'blip',
      });
    }

    steps.push({
      id: 'wal',
      edge: 'e_heap_wal',
      kind: 'ACK',
      duration: 1200,
      latencyMs: 5.4,
      packetLabel: 'COMMIT · WAL flush',
      title: { vi: 'COMMIT: flush WAL — thường là phần đắt nhất', en: 'COMMIT: WAL flush — usually the expensive part' },
      detail: {
        vi: 'Nguyên tắc write-ahead (PostgreSQL 19 docs §28.3): thay đổi trên tệp dữ liệu chỉ được ghi ra SAU KHI bản ghi WAL mô tả nó đã được flush xuống lưu trữ bền. Nhờ đó, lúc COMMIT KHÔNG cần ép mọi trang dữ liệu xuống đĩa — chỉ cần flush WAL (với `synchronous_commit = on`, mặc định); nếu mất điện, Postgres khởi động lại và phát lại WAL (REDO) để dựng lại trạng thái đúng. Với giao dịch nhỏ trên ổ đĩa thường, lần flush này hay chiếm phần lớn độ trễ COMMIT — nhưng không phải “toàn bộ chi phí ghi”: còn tìm trang, đọc trang vào bộ đệm nếu thiếu, cập nhật chỉ mục, kiểm ràng buộc, và I/O ghi trang về sau. Tốc độ flush tuỳ phần cứng: ổ có bộ đệm ghi được bảo vệ (pin/tụ) nhanh hơn nhiều.',
        en: 'The write-ahead rule (PostgreSQL 19 docs §28.3): changes to the data files may be written only AFTER the WAL records describing them have been flushed to durable storage. So COMMIT does NOT have to force every data page to disk — only the WAL is flushed (with `synchronous_commit = on`, the default); after a power cut Postgres restarts and replays the WAL (REDO) back to a correct state. For a small transaction on an ordinary disk this flush is often most of the COMMIT latency — but not “the whole cost of a write”: there is also finding the page, reading it into the cache if missing, index maintenance, constraint checks, and the page write-out later. Flush speed depends on hardware: drives with a protected (battery/capacitor-backed) write cache are much faster.',
      },
      nodeStates: { wal: 'processing' },
      sfx: 'ping',
      teachingNote: {
        vi: 'Vì sao gom 1.000 INSERT vào MỘT giao dịch thường nhanh hơn 1.000 giao dịch riêng: cần một lần flush WAL lúc COMMIT thay vì TỐI ĐA 1.000 lần. “Tối đa” vì khi nhiều phiên commit cùng lúc, một lần flush có thể phục vụ nhiều giao dịch (group commit; `commit_delay` tăng cơ hội gom). Đừng nói chắc “1.000 giao dịch = 1.000 fsync”.',
        en: 'Why 1,000 INSERTs in ONE transaction usually beat 1,000 separate ones: one WAL flush at COMMIT instead of UP TO 1,000. “Up to” because when many sessions commit together, one flush can serve several transactions (group commit; `commit_delay` raises the chance of batching). Never state flatly “1,000 transactions = 1,000 fsyncs”.',
      },
    });

    steps.push({
      id: 'commit',
      at: 'wal',
      kind: 'RESPONSE',
      duration: 1000,
      latencyMs: 0.3,
      title: { vi: 'COMMIT trả về — thay đổi trở nên bền vững', en: 'COMMIT returns — the change becomes durable' },
      detail: {
        vi: 'Từ khoảnh khắc COMMIT trả về (WAL đã flush), dữ liệu sống qua sập máy — với điều kiện `fsync` bật và ổ đĩa thật sự ghi bền khi được yêu cầu (bộ đệm ghi của ổ/bộ điều khiển có pin/tụ, hoặc đã tắt bộ đệm ghi không an toàn). AI THẤY dòng mới phụ thuộc SNAPSHOT: một câu lệnh bắt đầu sau commit (mức READ COMMITTED) sẽ thấy; một giao dịch REPEATABLE READ/SERIALIZABLE đã chụp snapshot từ trước thì KHÔNG thấy cho tới khi nó kết thúc. Chữ D trong ACID dựa vào lần flush WAL ở bước trước — và vào cấu hình + phần cứng.',
        en: 'From the moment COMMIT returns (WAL flushed) the data survives a crash — provided `fsync` is on and the drive really persists data when asked (a battery/capacitor-backed drive/controller cache, or unsafe write caching disabled). WHO SEES the new row depends on the SNAPSHOT: a statement that starts after the commit (at READ COMMITTED) sees it; a REPEATABLE READ/SERIALIZABLE transaction whose snapshot was taken earlier does NOT until it ends. The D in ACID rests on the WAL flush in the previous step — and on configuration + hardware.',
      },
      nodeStates: { wal: 'success', heap: 'success' },
      sfx: 'success',
    });

    steps.push({
      id: 'write-back',
      edge: 'e_api_planner',
      reverse: true,
      kind: 'RESPONSE',
      duration: 950,
      packetLabel: 'RETURNING id',
      title: { vi: 'Trả về id vừa tạo', en: 'Return the generated id' },
      detail: {
        vi: 'RETURNING id giúp lấy khoá chính ngay trong cùng một vòng gọi, thay vì phải SELECT lại. Tổng thời gian ghi khoảng 7,6ms — trong đó 5,4ms là flush WAL (số minh hoạ; trên SSD có bộ đệm ghi được bảo vệ có thể dưới 1ms, trên ổ mạng có thể lâu hơn nhiều). Đây là kết quả qua giao thức Postgres; API sẽ tự quyết định trả HTTP 201 cho client.',
        en: 'RETURNING id hands back the primary key within the same round trip instead of a follow-up SELECT. Total write time about 7.6ms, of which 5.4ms was the WAL flush (illustrative; on an SSD with a protected write cache it can be under 1ms, on network storage much longer). This is a Postgres protocol result; the API then decides to answer the client with HTTP 201.',
      },
      payload: { id: 128441, createdAt: '2026-07-28T09:20:11.442Z' },
      nodeStates: { planner: 'idle', api: 'success' },
      sfx: 'ping',
    });

    return steps;
  },
};
