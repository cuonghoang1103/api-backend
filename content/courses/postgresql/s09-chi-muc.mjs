/**
 * PostgreSQL — Chương 9: Chỉ mục (MỞ Giai đoạn 3 — Hiệu năng).
 * Chỉ mục là gì + B-tree + Seq Scan vs Index Scan (đọc EXPLAIN ANALYZE) ·
 * chọn cột nào để index + chỉ mục tổ hợp & thứ tự cột + covering (INCLUDE) ·
 * khi chỉ mục KHÔNG được dùng (hàm trên cột, độ chọn lọc) + partial + chi phí ghi ·
 * các loại chỉ mục B-tree/GIN/BRIN/GiST/unique. Output CHẠY THẬT PostgreSQL 17.11 (schema ch09, video-bai-giang/src/khung/pg/that/pg-09-*.out.txt;
 * bảng event 500.000 dòng, 62 MB). max_parallel_workers_per_gather=0 để plan gọn.
 * LUẬT: < > trong code/out → &lt; &gt; (kể cả mũi tên -> của EXPLAIN → -&gt;, @> → @&gt;);
 * & → &amp;; backtick → &#96;; ${ → \${. Khối .out LUÔN đóng </div> (KHÔNG </code></pre>).
 */
import G091 from './giang/pg-09-1.mjs';
import G092 from './giang/pg-09-2.mjs';
import G093 from './giang/pg-09-3.mjs';
import G094 from './giang/pg-09-4.mjs';
import { labEmbed } from '../../_labs.mjs';

const REF = '?ref=%2Fcourses%2Fpostgresql%2Flearn&reflabel=PostgreSQL';

export default {
  title: 'Chapter 9 — Indexes|||Chương 9 — Chỉ mục',
  description: 'Vì sao một truy vấn chậm và chỉ mục đúng làm nó nhanh ra sao: B-tree, đọc EXPLAIN ANALYZE, quét tuần tự vs quét chỉ mục, chỉ mục tổ hợp và thứ tự cột, covering index, khi chỉ mục không được dùng, độ chọn lọc, partial index, chi phí ghi, và các loại chỉ mục GIN/BRIN/GiST.',
  lessons: [
    /* ─────────────────────────── 9.1 ─────────────────────────── */
    {
      title: '9.1 — What an index is: B-tree, Seq Scan vs Index Scan|||9.1 — Chỉ mục là gì: B-tree, Seq Scan vs Index Scan',
      slug: 'postgresql-9-1-chi-muc-la-gi',
      type: 'LESSON',
      isFreePreview: true,
      description: 'Chỉ mục là một cấu trúc B-tree đã sắp xếp giúp Postgres nhảy thẳng tới dòng cần thay vì đọc cả bảng; cách đọc EXPLAIN ANALYZE để thấy Seq Scan biến thành Index Scan.',
      content: `${G091}
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.1 · Phase 3 — Performance</span>
<h2>The book index, for your table</h2>
<p class="lead">Everything so far was about getting the <em>right</em> answer. Phase 3 is about getting it <em>fast</em>. The single most important tool is the <strong>index</strong>: a separate, sorted structure that lets Postgres jump straight to the rows you asked for instead of reading the whole table. Like the index at the back of a book — you don't read all 900 pages to find "MVCC", you look it up and turn to page 412.</p>
<p>All measurements in this chapter run on a real 500,000-row table called <code>event</code> (62 MB on disk):</p>
<pre><code class="language-sql"><span class="tok-keyword">CREATE TABLE</span> event (
  id         bigint <span class="tok-keyword">GENERATED ALWAYS AS IDENTITY PRIMARY KEY</span>,
  user_id    int           <span class="tok-keyword">NOT NULL</span>,
  status     text          <span class="tok-keyword">NOT NULL</span>,   <span class="tok-comment">-- 'active' | 'done' | 'pending'</span>
  amount     numeric(10,2) <span class="tok-keyword">NOT NULL</span>,
  email      text          <span class="tok-keyword">NOT NULL</span>,
  created_at timestamptz   <span class="tok-keyword">NOT NULL</span>,
  props      jsonb         <span class="tok-keyword">NOT NULL</span>
);  <span class="tok-comment">-- 500,000 rows inserted with generate_series</span></code></pre>

<h3>Without an index: a Sequential Scan</h3>
<p>Find one row by email. There's no index on <code>email</code> yet, so Postgres has no choice but to read every row and check it. <code>EXPLAIN ANALYZE</code> runs the query and reports what actually happened:</p>
<pre><code class="language-sql"><span class="tok-keyword">EXPLAIN ANALYZE</span> <span class="tok-keyword">SELECT</span> * <span class="tok-keyword">FROM</span> event <span class="tok-keyword">WHERE</span> email = <span class="tok-string">'user250000@example.com'</span>;</code></pre>
<div class="out"> Seq Scan on event  (cost=0.00..14187.00 rows=1 width=87) (actual time=21.812..43.624 rows=1 loops=1)
   Filter: (email = 'user250000@example.com'::text)
   Rows Removed by Filter: 499999
 Planning Time: 0.139 ms
 Execution Time: 43.636 ms</div>
<p>Read that plan line by line — it's the skill this whole phase rests on:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Seq Scan on event</span><span class="v">The access method: a <strong>sequential scan</strong> — read the table top to bottom. This is what "slow" looks like on a big table.</span></div>
  <div class="kv"><span class="k">cost=0.00..14187.00</span><span class="v">The planner's <em>estimated</em> effort in arbitrary units (startup..total). Used to compare plans, not a time.</span></div>
  <div class="kv"><span class="k">actual time=21.812..43.624</span><span class="v">The <em>real</em> milliseconds this run took (first row..last row), because we used ANALYZE.</span></div>
  <div class="kv"><span class="k">Rows Removed by Filter: 499999</span><span class="v">The tell-tale sign: Postgres inspected all 500,000 rows and threw away 499,999 to find one. Pure waste.</span></div>
</div>

<h3>Add an index: an Index Scan</h3>
<p>Now build a B-tree index on <code>email</code> and run the exact same query:</p>
<pre><code class="language-sql"><span class="tok-keyword">CREATE INDEX</span> idx_event_email <span class="tok-keyword">ON</span> event(email);   <span class="tok-comment">-- builds a sorted B-tree (19 MB)</span>

<span class="tok-keyword">EXPLAIN ANALYZE</span> <span class="tok-keyword">SELECT</span> * <span class="tok-keyword">FROM</span> event <span class="tok-keyword">WHERE</span> email = <span class="tok-string">'user250000@example.com'</span>;</code></pre>
<div class="out"> Index Scan using idx_event_email on event  (cost=0.42..8.44 rows=1 width=87) (actual time=0.031..0.031 rows=1 loops=1)
   Index Cond: (email = 'user250000@example.com'::text)
 Planning Time: 0.121 ms
 Execution Time: 0.041 ms</div>
<p>The plan changed completely. <strong>Index Scan</strong> replaced Seq Scan; <code>Index Cond</code> replaced <code>Filter</code> (the condition is now satisfied <em>by the index</em>, not by inspecting rows); <code>Rows Removed by Filter</code> is gone. Execution time fell from <strong>43.6 ms to 0.041 ms — about 1,000× faster</strong> (on PostgreSQL 17.11; your times will differ, the ratio is the point). The estimated <code>cost</code> dropped from 14187 to 8.44, which is why the planner chose it.</p>

<p>Count the pages yourself on a tiny table. Without an index the scan goes on to the last page even after the row is found; LIMIT 1 lets it stop early; the index needs four pages. Below the animation is real EXPLAIN ANALYZE output from a table of one million rows.</p>
${labEmbed('dev-lab', 'scan', 'seq', 'en', 'Seq Scan or Index Scan, page by page')}

<h3>Why it's a B-tree</h3>
<p>Postgres's default index is a <strong>B-tree</strong> — a balanced tree of sorted keys. To find a value it walks from the root down through a few levels to a leaf, then follows a pointer to the table row. For 500,000 rows that's ~3 hops instead of 500,000 comparisons. The tree stays balanced as you insert, so lookups stay fast (logarithmic) no matter the size.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Root</span><span class="lz-v">One page of separator keys — "values &lt; M go left, ≥ M go right". Chosen in a couple of comparisons.</span></div>
  <div class="lz-layer"><span class="lz-k">Internal</span><span class="lz-v">More separator pages, narrowing the range with each level. A tree this size is only 3–4 levels deep.</span></div>
  <div class="lz-layer"><span class="lz-k">Leaf</span><span class="lz-v">Sorted keys + a pointer (TID) to the actual table row. Leaves are linked, so range scans read sideways.</span></div>
</div>
<div class="callout ok">A B-tree is fast for <strong>equality</strong> (<code>=</code>), <strong>ranges</strong> (<code>&lt;</code>, <code>&gt;</code>, <code>BETWEEN</code>), <code>IN</code>, prefix <code>LIKE 'abc%'</code> (when the database collation is <code>C</code>, or the index is built with <code>text_pattern_ops</code> — on an <code>en_US.utf8</code> database a plain index is skipped for <code>LIKE</code>, see the slides above), and it can also supply <strong>sorted order</strong> (<code>ORDER BY</code>) for free because its leaves are already sorted. That covers the overwhelming majority of real queries — B-tree is the right default 95% of the time.</div>
<div class="note-ct">Every primary key you've created since Chapter 3 already has a B-tree index behind it (that's how a PK enforces uniqueness and stays fast). Looking a user up by <code>id</code> has always been an Index Scan; this lesson just makes it visible — and shows you how to give the <em>other</em> columns you filter on the same treatment.</div>
<div class="pitfall"><p><strong>Trap — adding an index and assuming it is being used.</strong> Creating an index always succeeds; using it is a decision the planner makes independently, and it will refuse for reasons that are usually correct. On a small table a sequential scan is genuinely faster, so the index sits unused until the table grows. A function on the column (<code>WHERE lower(email) = …</code>) makes a plain index on <code>email</code> unusable. Out-of-date statistics can make the planner think a filter matches most rows. The only way to know is to ask: run <code>EXPLAIN</code> (Chapter 10) and look for the index name in the plan. An index nobody uses is not free — it slows every <code>INSERT</code> and <code>UPDATE</code> on that table and occupies disk, so an unused index is a cost with no benefit.</p></div>
<a class="link-card codelab" href="/code-lab/postgresql${REF}" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Practice: run EXPLAIN ANALYZE and watch a Seq Scan become an Index Scan</span><span class="lc-sub">The Code Lab track builds the 500k-row table so you can measure it yourself.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-chi-muc" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">You met this in DBI202 — lesson 8.1: Indexes &amp; query performance</span><span class="lc-sub">If you took DBI202 on Academy, this part will feel familiar. Same: an index works like a book index and speeds up queries. Different: DBI202 works on SQL Server, this course on PostgreSQL. In this lesson we add: without an index you get a Seq Scan, with one an Index Scan, why a B-tree; later lessons cover composite and covering indexes, when an index is NOT used, and GIN/BRIN/GiST. If you have not taken DBI202, no problem — this lesson stands on its own from the start.</span></span>
  <span class="lc-cta">OPEN DBI202 LESSON →</span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.1 · Giai đoạn 3 — Hiệu năng</span>
<h2>Mục lục sách, cho bảng của bạn</h2>
<p class="lead">Mọi thứ tới giờ là về lấy <em>đúng</em> câu trả lời. Giai đoạn 3 là về lấy nó <em>nhanh</em>. Công cụ quan trọng nhất là <strong>chỉ mục (index)</strong>: một cấu trúc riêng, đã sắp xếp, cho Postgres nhảy thẳng tới các dòng bạn hỏi thay vì đọc cả bảng. Như mục lục cuối sách — bạn không đọc hết 900 trang để tìm "MVCC", bạn tra nó rồi giở tới trang 412.</p>
<p>Mọi phép đo trong chương này chạy trên một bảng <code>event</code> thật 500.000 dòng (62 MB trên đĩa):</p>
<pre><code class="language-sql"><span class="tok-keyword">CREATE TABLE</span> event (
  id         bigint <span class="tok-keyword">GENERATED ALWAYS AS IDENTITY PRIMARY KEY</span>,
  user_id    int           <span class="tok-keyword">NOT NULL</span>,
  status     text          <span class="tok-keyword">NOT NULL</span>,   <span class="tok-comment">-- 'active' | 'done' | 'pending'</span>
  amount     numeric(10,2) <span class="tok-keyword">NOT NULL</span>,
  email      text          <span class="tok-keyword">NOT NULL</span>,
  created_at timestamptz   <span class="tok-keyword">NOT NULL</span>,
  props      jsonb         <span class="tok-keyword">NOT NULL</span>
);  <span class="tok-comment">-- 500.000 dòng chèn bằng generate_series</span></code></pre>

<h3>Không có chỉ mục: một Sequential Scan</h3>
<p>Tìm một dòng theo email. Chưa có chỉ mục trên <code>email</code>, nên Postgres không còn cách nào ngoài đọc mọi dòng và kiểm tra. <code>EXPLAIN ANALYZE</code> chạy truy vấn và báo cáo điều thực sự xảy ra:</p>
<pre><code class="language-sql"><span class="tok-keyword">EXPLAIN ANALYZE</span> <span class="tok-keyword">SELECT</span> * <span class="tok-keyword">FROM</span> event <span class="tok-keyword">WHERE</span> email = <span class="tok-string">'user250000@example.com'</span>;</code></pre>
<div class="out"> Seq Scan on event  (cost=0.00..14187.00 rows=1 width=87) (actual time=21.812..43.624 rows=1 loops=1)
   Filter: (email = 'user250000@example.com'::text)
   Rows Removed by Filter: 499999
 Planning Time: 0.139 ms
 Execution Time: 43.636 ms</div>
<p>Đọc plan đó từng dòng — đây là kỹ năng mà cả giai đoạn này dựa vào:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Seq Scan on event</span><span class="v">Phương pháp truy cập: một <strong>quét tuần tự</strong> — đọc bảng từ đầu tới cuối. Đây là dáng vẻ của "chậm" trên bảng lớn.</span></div>
  <div class="kv"><span class="k">cost=0.00..14187.00</span><span class="v">Công sức <em>ước lượng</em> của bộ lập kế hoạch theo đơn vị quy ước (khởi động..tổng). Dùng để so plan, không phải thời gian.</span></div>
  <div class="kv"><span class="k">actual time=21.812..43.624</span><span class="v">Số mili-giây <em>thật</em> lần chạy này (dòng đầu..dòng cuối), vì ta dùng ANALYZE.</span></div>
  <div class="kv"><span class="k">Rows Removed by Filter: 499999</span><span class="v">Dấu hiệu tố cáo: Postgres xét cả 500.000 dòng và vứt đi 499.999 để tìm một dòng. Lãng phí thuần tuý.</span></div>
</div>

<h3>Thêm chỉ mục: một Index Scan</h3>
<p>Giờ dựng một chỉ mục B-tree trên <code>email</code> rồi chạy đúng truy vấn đó:</p>
<pre><code class="language-sql"><span class="tok-keyword">CREATE INDEX</span> idx_event_email <span class="tok-keyword">ON</span> event(email);   <span class="tok-comment">-- dựng một B-tree đã sắp (19 MB)</span>

<span class="tok-keyword">EXPLAIN ANALYZE</span> <span class="tok-keyword">SELECT</span> * <span class="tok-keyword">FROM</span> event <span class="tok-keyword">WHERE</span> email = <span class="tok-string">'user250000@example.com'</span>;</code></pre>
<div class="out"> Index Scan using idx_event_email on event  (cost=0.42..8.44 rows=1 width=87) (actual time=0.031..0.031 rows=1 loops=1)
   Index Cond: (email = 'user250000@example.com'::text)
 Planning Time: 0.121 ms
 Execution Time: 0.041 ms</div>
<p>Plan đổi hoàn toàn. <strong>Index Scan</strong> thay cho Seq Scan; <code>Index Cond</code> thay cho <code>Filter</code> (điều kiện giờ được thoả mãn <em>bởi chỉ mục</em>, không phải bằng xét từng dòng); <code>Rows Removed by Filter</code> biến mất. Thời gian chạy rơi từ <strong>43,6 ms xuống 0,041 ms — nhanh khoảng 1.000×</strong> (trên PostgreSQL 17.11; thời gian trên máy bạn sẽ khác, hãy nhìn tỉ lệ). <code>cost</code> ước lượng rớt từ 14187 xuống 8,44, đó là lý do bộ lập kế hoạch chọn nó.</p>

<p>Tự đếm số trang trên một bảng tí hon. Không có chỉ mục thì lượt quét vẫn đi tới trang cuối dù đã thấy dòng cần tìm; LIMIT 1 cho phép dừng sớm; dùng chỉ mục chỉ cần bốn trang. Bên dưới là EXPLAIN ANALYZE thật trên bảng một triệu dòng.</p>
${labEmbed('dev-lab', 'scan', 'seq', 'vi', 'Seq Scan hay Index Scan, từng trang một')}

<h3>Vì sao là B-tree</h3>
<p>Chỉ mục mặc định của Postgres là một <strong>B-tree</strong> — một cây cân bằng của các khoá đã sắp. Để tìm một giá trị nó đi từ gốc xuống qua vài tầng tới một lá, rồi theo con trỏ tới dòng bảng. Với 500.000 dòng đó là ~3 bước nhảy thay vì 500.000 phép so sánh. Cây giữ cân bằng khi bạn chèn, nên tra cứu luôn nhanh (logarit) bất kể kích thước.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Gốc (Root)</span><span class="lz-v">Một trang khoá phân tách — "giá trị &lt; M sang trái, ≥ M sang phải". Chọn trong vài phép so sánh.</span></div>
  <div class="lz-layer"><span class="lz-k">Trong (Internal)</span><span class="lz-v">Thêm trang phân tách, thu hẹp khoảng ở mỗi tầng. Cây cỡ này chỉ sâu 3–4 tầng.</span></div>
  <div class="lz-layer"><span class="lz-k">Lá (Leaf)</span><span class="lz-v">Khoá đã sắp + con trỏ (TID) tới dòng bảng thật. Các lá được nối, nên quét khoảng đọc ngang.</span></div>
</div>
<div class="callout ok">Một B-tree nhanh cho <strong>bằng</strong> (<code>=</code>), <strong>khoảng</strong> (<code>&lt;</code>, <code>&gt;</code>, <code>BETWEEN</code>), <code>IN</code>, <code>LIKE 'abc%'</code> đầu chuỗi (khi collation của cơ sở dữ liệu là <code>C</code>, hoặc chỉ mục dựng với <code>text_pattern_ops</code> — trên cơ sở dữ liệu <code>en_US.utf8</code> chỉ mục thường bị bỏ qua với <code>LIKE</code>, xem slide phía trên), và nó cũng cấp <strong>thứ tự đã sắp</strong> (<code>ORDER BY</code>) miễn phí vì lá của nó đã sắp sẵn. Điều đó bao phủ áp đảo phần lớn truy vấn thật — B-tree là mặc định đúng 95% thời gian.</div>
<div class="note-ct">Mọi khoá chính bạn tạo từ Chương 3 đều đã có một chỉ mục B-tree phía sau (đó là cách một PK ép tính duy nhất và giữ nhanh). Tra một user theo <code>id</code> luôn là một Index Scan; bài này chỉ làm nó hiện ra — và chỉ cho bạn cách cho các cột <em>khác</em> mà bạn lọc theo được đối xử y hệt.</div>
<div class="pitfall"><p><strong>Bẫy — thêm một chỉ mục rồi cho rằng nó đang được dùng.</strong> Tạo chỉ mục thì luôn thành công; DÙNG nó lại là một quyết định planner tự đưa ra, và nó sẽ từ chối vì những lý do thường là đúng. Trên bảng nhỏ, quét tuần tự thật sự nhanh hơn, nên chỉ mục nằm không cho tới khi bảng lớn lên. Một hàm bọc lên cột (<code>WHERE lower(email) = …</code>) làm chỉ mục thường trên <code>email</code> thành vô dụng. Thống kê cũ có thể khiến planner tưởng bộ lọc khớp phần lớn số dòng. Cách duy nhất để biết là ĐI HỎI: chạy <code>EXPLAIN</code> (Chương 10) và tìm tên chỉ mục trong kế hoạch. Một chỉ mục không ai dùng KHÔNG miễn phí — nó làm chậm mọi lệnh <code>INSERT</code> và <code>UPDATE</code> trên bảng đó và chiếm đĩa, nên chỉ mục không dùng là một khoản chi phí không kèm lợi ích nào.</p></div>
<a class="link-card codelab" href="/code-lab/postgresql${REF}" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Thực hành: chạy EXPLAIN ANALYZE và nhìn Seq Scan thành Index Scan</span><span class="lc-sub">Track Code Lab dựng bảng 500k dòng để bạn tự đo.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-chi-muc" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Bạn đã học phần này ở DBI202 — bài 8.1: Chỉ mục &amp; hiệu năng truy vấn</span><span class="lc-sub">Nếu bạn đã học môn DBI202 ở Academy thì phần này không còn lạ. Giống: chỉ mục như mục lục sách làm truy vấn nhanh. Khác: DBI202 làm trên SQL Server, khoá này làm trên PostgreSQL. Ở bài này mình học thêm: không có chỉ mục thì Seq Scan, thêm chỉ mục thì Index Scan, vì sao là B-tree; các bài sau còn chỉ mục tổ hợp, covering, khi chỉ mục KHÔNG được dùng và các loại GIN/BRIN/GiST. Chưa học DBI202 cũng không sao — bài này tự đủ từ đầu.</span></span>
  <span class="lc-cta">MỞ BÀI DBI202 →</span>
</a>
</div>
`,
    },

    /* ─────────────────────────── 9.2 ─────────────────────────── */
    {
      title: '9.2 — Which columns, composite indexes & covering|||9.2 — Cột nào, chỉ mục tổ hợp & covering',
      slug: 'postgresql-9-2-to-hop-covering',
      type: 'LESSON',
      isFreePreview: true,
      description: 'Index các cột bạn lọc/sắp/join theo; một chỉ mục tổ hợp nhiều cột và vì sao thứ tự cột quyết định; covering index (INCLUDE) cho Index Only Scan không chạm bảng.',
      content: `${G092}
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.2</span>
<h2>What to index, and multi-column indexes</h2>
<p class="lead">Which columns deserve an index? The ones you <strong>filter</strong> on (<code>WHERE</code>), <strong>join</strong> on, and <strong>sort</strong> by. When a query uses several columns together, one <em>composite</em> index over all of them beats several single-column ones — but only if you get the column order right, which is the subtle part.</p>

<h3>A composite index serves filter + sort at once</h3>
<p>"The 5 most recent events for user 42" filters on <code>user_id</code> and sorts by <code>created_at</code>. With no helpful index, Postgres scans the table and sorts the matches:</p>
<pre><code class="language-sql"><span class="tok-keyword">EXPLAIN</span> (<span class="tok-keyword">ANALYZE</span>, <span class="tok-keyword">BUFFERS</span>, <span class="tok-keyword">COSTS OFF</span>) <span class="tok-keyword">SELECT</span> id, created_at, amount <span class="tok-keyword">FROM</span> event
<span class="tok-keyword">WHERE</span> user_id = 42 <span class="tok-keyword">ORDER BY</span> created_at <span class="tok-keyword">DESC</span> <span class="tok-keyword">LIMIT</span> 5;</code></pre>
<div class="out"> Limit (actual time=21.804..21.806 rows=5 loops=1)
   Buffers: shared hit=7885 read=59
   -&gt;  Sort (actual time=21.803..21.803 rows=5 loops=1)
         Sort Key: created_at DESC
         Sort Method: top-N heapsort  Memory: 25kB
         Buffers: shared hit=7885 read=59
         -&gt;  Seq Scan on event (actual time=0.070..21.650 rows=500 loops=1)
               Filter: (user_id = 42)
               Rows Removed by Filter: 499500
               Buffers: shared hit=7882 read=59
 Planning:
   Buffers: shared hit=53
 Planning Time: 0.123 ms
 Execution Time: 21.846 ms</div>
<p>Two costs: a Seq Scan (throwing away 499,500 rows), then a Sort. Now a <strong>composite index on both columns, in the order (filter, then sort)</strong>:</p>
<pre><code class="language-sql"><span class="tok-keyword">CREATE INDEX</span> idx_event_user_created <span class="tok-keyword">ON</span> event(user_id, created_at);
<span class="tok-comment">-- then the same EXPLAIN (ANALYZE, BUFFERS, COSTS OFF) query</span></code></pre>
<div class="out"> Limit (actual time=0.034..0.038 rows=5 loops=1)
   Buffers: shared hit=8
   -&gt;  Index Scan Backward using idx_event_user_created on event (actual time=0.033..0.037 rows=5 loops=1)
         Index Cond: (user_id = 42)
         Buffers: shared hit=8
 Planning:
   Buffers: shared hit=35
 Planning Time: 0.116 ms
 Execution Time: 0.044 ms</div>
<p>21.8 ms (~7,940 pages) → 0.044 ms (8 pages). The <code>Sort</code> node is <em>gone</em>: because the index is ordered by <code>(user_id, created_at)</code>, the rows for user 42 already come out in <code>created_at</code> order. Postgres reads the index <strong>backward</strong> and stops after 5. One index served both the filter and the sort.</p>

<h3>Column order is everything</h3>
<p>An index on <code>(user_id, created_at)</code> is like a phone book sorted by (last name, first name). It's great for "everyone named Nguyen", useless for "everyone whose first name is An" — the first name only helps <em>after</em> you've fixed the last name. Query the <strong>second</strong> column alone and the composite index can't seek:</p>
<pre><code class="language-sql"><span class="tok-keyword">EXPLAIN</span> (<span class="tok-keyword">ANALYZE</span>, <span class="tok-keyword">BUFFERS</span>, <span class="tok-keyword">COSTS OFF</span>) <span class="tok-keyword">SELECT</span> id, user_id <span class="tok-keyword">FROM</span> event
<span class="tok-keyword">WHERE</span> created_at = <span class="tok-string">'2024-06-22 14:40:00+00'</span>;   <span class="tok-comment">-- leading column user_id absent</span></code></pre>
<div class="out"> Index Scan using idx_event_user_created on event (actual time=0.089..27.371 rows=1 loops=1)
   Index Cond: (created_at = '2024-06-22 14:40:00+00'::timestamp with time zone)
   Buffers: shared hit=7 read=1914
 Planning:
   Buffers: shared hit=3
 Planning Time: 0.037 ms
 Execution Time: 27.383 ms</div>
<p>No seek: PostgreSQL 17 picked the composite index but had to walk the <em>whole</em> of it — an Index Scan that read 1,921 pages to find one row, 27 ms, no faster than reading the table (a Seq Scan, which the planner may just as well choose). Without the leading column the index was no help. <strong>Rule: put the columns you filter by <em>equality</em> first, the range/sort column last.</strong> A composite index on <code>(a, b, c)</code> can serve <code>WHERE a=</code>, <code>WHERE a= AND b=</code>, and <code>WHERE a= AND b= AND c=</code> — always a <em>left prefix</em> — but not <code>WHERE b=</code> alone.</p>

<h3>Covering index — INCLUDE, and the Index Only Scan</h3>
<p>If an index contains <em>every column a query needs</em>, Postgres can answer from the index alone and never touch the table — an <strong>Index Only Scan</strong>. Add non-key columns with <code>INCLUDE</code>:</p>
<pre><code class="language-sql"><span class="tok-keyword">CREATE INDEX</span> idx_event_user_incl <span class="tok-keyword">ON</span> event(user_id) <span class="tok-keyword">INCLUDE</span> (amount);

<span class="tok-keyword">EXPLAIN</span> (<span class="tok-keyword">ANALYZE</span>, <span class="tok-keyword">BUFFERS</span>) <span class="tok-keyword">SELECT</span> user_id, sum(amount) <span class="tok-keyword">FROM</span> event
<span class="tok-keyword">WHERE</span> user_id = 42 <span class="tok-keyword">GROUP BY</span> user_id;</code></pre>
<div class="out"> GroupAggregate  (cost=0.42..18.42 rows=1 width=36) (actual time=0.103..0.103 rows=1 loops=1)
   Buffers: shared hit=1 read=5
   -&gt;  Index Only Scan using idx_event_user_incl on event  (cost=0.42..17.16 rows=499 width=10) (actual time=0.026..0.068 rows=500 loops=1)
         Index Cond: (user_id = 42)
         Heap Fetches: 0
         Buffers: shared hit=1 read=5
 Planning:
   Buffers: shared hit=17 read=1
 Planning Time: 0.138 ms
 Execution Time: 0.120 ms</div>
<p><strong>Index Only Scan</strong> with <code>Heap Fetches: 0</code> — Postgres computed the sum reading only the index, never the table. Both <code>user_id</code> (the key) and <code>amount</code> (included) live in the index, so there was nothing left to fetch from the heap.</p>
<div class="callout ok">Index the columns you <code>WHERE</code>/<code>JOIN</code>/<code>ORDER BY</code> on. For multi-column queries, prefer <strong>one composite index</strong> with equality columns first and the range/sort column last, over several single-column indexes. Reach for <code>INCLUDE</code> when a hot query reads just a couple of extra columns — you turn it into a table-free Index Only Scan.</div>
<div class="note-ct">A feed query like "this user's posts, newest first" is exactly <code>(user_id, created_at)</code>. The site's foreign keys deserve indexes too: Postgres indexes the PK automatically but <em>not</em> the FK column on the child side — so <code>comment.note_id</code>, <code>note.user_id</code> etc. each need their own index or every join and every "delete the parent" check falls back to a Seq Scan.</div>
<h3>Column order in a composite index</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Think of it as a sorted phone book</span><span class="lz-d">An index on <code>(last_name, first_name)</code> is sorted by surname, then by given name within each surname. That is literally the layout on disk.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">The leftmost prefix rule</span><span class="lz-d">It serves queries on <code>(last_name)</code> and on <code>(last_name, first_name)</code>. It does <em>not</em> serve a query on <code>first_name</code> alone — you cannot look someone up by given name in a phone book.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Equality first, range last</span><span class="lz-d">Put columns you test with <code>=</code> before the one you test with <code>&gt;</code> or <code>BETWEEN</code>. Once a range is scanned, columns after it in the index can no longer narrow the search.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">INCLUDE for a covering index</span><span class="lz-d">Columns in <code>INCLUDE</code> are stored in the leaf pages but not used for searching. They let the query be answered from the index alone — an index-only scan, no table read.</span></div>
</div>
<div class="pitfall"><p><strong>Trap — creating one index per column and expecting them to combine.</strong> Three separate indexes on <code>user_id</code>, <code>status</code> and <code>created_at</code> do not equal one composite index on all three. PostgreSQL <em>can</em> combine them with a bitmap scan, but that is far slower than a single index that already has the rows in the right order, and it often decides not to bother. The result is three indexes slowing down every write while the query still scans. Build the composite index the query actually needs — and check with <code>EXPLAIN</code> that a bitmap heap scan turned into an index scan.</p></div>
<a class="link-card codelab" href="/code-lab/postgresql${REF}" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Practice: composite indexes, column order, and INCLUDE</span><span class="lc-sub">The Code Lab track proves the left-prefix rule with EXPLAIN.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-execution-plan" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">You met this in DBI202 — lesson 8.2: Clustered vs non-clustered indexes &amp; reading the plan</span><span class="lc-sub">If you took DBI202 on Academy, this part will feel familiar. Same: multi-column indexes and the order of columns in an index. Different: DBI202 works on SQL Server, this course on PostgreSQL. In this lesson we add: choosing which columns to index, composite and covering indexes on PostgreSQL. If you have not taken DBI202, no problem — this lesson stands on its own from the start.</span></span>
  <span class="lc-cta">OPEN DBI202 LESSON →</span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.2</span>
<h2>Index cột nào, và chỉ mục nhiều cột</h2>
<p class="lead">Cột nào đáng có chỉ mục? Những cột bạn <strong>lọc</strong> (<code>WHERE</code>), <strong>join</strong>, và <strong>sắp xếp</strong> theo. Khi một truy vấn dùng nhiều cột cùng nhau, một chỉ mục <em>tổ hợp</em> trên tất cả chúng thắng nhiều chỉ mục một-cột — nhưng chỉ khi bạn đặt đúng thứ tự cột, đó là phần tinh tế.</p>

<h3>Một chỉ mục tổ hợp phục vụ lọc + sắp cùng lúc</h3>
<p>"5 event mới nhất của user 42" lọc theo <code>user_id</code> và sắp theo <code>created_at</code>. Không có chỉ mục hữu ích, Postgres quét bảng rồi sắp các dòng khớp:</p>
<pre><code class="language-sql"><span class="tok-keyword">EXPLAIN</span> (<span class="tok-keyword">ANALYZE</span>, <span class="tok-keyword">BUFFERS</span>, <span class="tok-keyword">COSTS OFF</span>) <span class="tok-keyword">SELECT</span> id, created_at, amount <span class="tok-keyword">FROM</span> event
<span class="tok-keyword">WHERE</span> user_id = 42 <span class="tok-keyword">ORDER BY</span> created_at <span class="tok-keyword">DESC</span> <span class="tok-keyword">LIMIT</span> 5;</code></pre>
<div class="out"> Limit (actual time=21.804..21.806 rows=5 loops=1)
   Buffers: shared hit=7885 read=59
   -&gt;  Sort (actual time=21.803..21.803 rows=5 loops=1)
         Sort Key: created_at DESC
         Sort Method: top-N heapsort  Memory: 25kB
         Buffers: shared hit=7885 read=59
         -&gt;  Seq Scan on event (actual time=0.070..21.650 rows=500 loops=1)
               Filter: (user_id = 42)
               Rows Removed by Filter: 499500
               Buffers: shared hit=7882 read=59
 Planning:
   Buffers: shared hit=53
 Planning Time: 0.123 ms
 Execution Time: 21.846 ms</div>
<p>Hai chi phí: một Seq Scan (vứt đi 499.500 dòng), rồi một Sort. Giờ một <strong>chỉ mục tổ hợp trên cả hai cột, theo thứ tự (lọc, rồi sắp)</strong>:</p>
<pre><code class="language-sql"><span class="tok-keyword">CREATE INDEX</span> idx_event_user_created <span class="tok-keyword">ON</span> event(user_id, created_at);
<span class="tok-comment">-- rồi chạy lại đúng câu EXPLAIN (ANALYZE, BUFFERS, COSTS OFF)</span></code></pre>
<div class="out"> Limit (actual time=0.034..0.038 rows=5 loops=1)
   Buffers: shared hit=8
   -&gt;  Index Scan Backward using idx_event_user_created on event (actual time=0.033..0.037 rows=5 loops=1)
         Index Cond: (user_id = 42)
         Buffers: shared hit=8
 Planning:
   Buffers: shared hit=35
 Planning Time: 0.116 ms
 Execution Time: 0.044 ms</div>
<p>21,8 ms (~7.940 trang) → 0,044 ms (8 trang). Nút <code>Sort</code> <em>biến mất</em>: vì chỉ mục đã sắp theo <code>(user_id, created_at)</code>, các dòng của user 42 đã ra sẵn theo thứ tự <code>created_at</code>. Postgres đọc chỉ mục <strong>ngược (backward)</strong> và dừng sau 5 dòng. Một chỉ mục phục vụ cả lọc lẫn sắp.</p>

<h3>Thứ tự cột là tất cả</h3>
<p>Một chỉ mục trên <code>(user_id, created_at)</code> giống danh bạ sắp theo (họ, tên). Nó tuyệt cho "mọi người họ Nguyễn", vô dụng cho "mọi người tên An" — tên chỉ giúp <em>sau khi</em> bạn đã cố định họ. Hỏi cột <strong>thứ hai</strong> một mình và chỉ mục tổ hợp không thể nhảy tìm (seek):</p>
<pre><code class="language-sql"><span class="tok-keyword">EXPLAIN</span> (<span class="tok-keyword">ANALYZE</span>, <span class="tok-keyword">BUFFERS</span>, <span class="tok-keyword">COSTS OFF</span>) <span class="tok-keyword">SELECT</span> id, user_id <span class="tok-keyword">FROM</span> event
<span class="tok-keyword">WHERE</span> created_at = <span class="tok-string">'2024-06-22 14:40:00+00'</span>;   <span class="tok-comment">-- vắng cột đầu user_id</span></code></pre>
<div class="out"> Index Scan using idx_event_user_created on event (actual time=0.089..27.371 rows=1 loops=1)
   Index Cond: (created_at = '2024-06-22 14:40:00+00'::timestamp with time zone)
   Buffers: shared hit=7 read=1914
 Planning:
   Buffers: shared hit=3
 Planning Time: 0.037 ms
 Execution Time: 27.383 ms</div>
<p>Không có bước nhảy: PostgreSQL 17 chọn chỉ mục tổ hợp nhưng phải đi <em>hết</em> nó — một Index Scan đọc 1.921 trang để tìm một dòng, 27 ms, không nhanh hơn đọc cả bảng (một Seq Scan, mà bộ lập kế hoạch cũng có thể chọn luôn). Thiếu cột đầu thì chỉ mục vô ích. <strong>Luật: đặt các cột bạn lọc theo <em>bằng</em> trước, cột khoảng/sắp cuối.</strong> Một chỉ mục tổ hợp trên <code>(a, b, c)</code> phục vụ được <code>WHERE a=</code>, <code>WHERE a= AND b=</code>, và <code>WHERE a= AND b= AND c=</code> — luôn là một <em>tiền tố trái</em> — nhưng không phục vụ <code>WHERE b=</code> một mình.</p>

<h3>Covering index — INCLUDE, và Index Only Scan</h3>
<p>Nếu một chỉ mục chứa <em>mọi cột một truy vấn cần</em>, Postgres có thể trả lời từ riêng chỉ mục và không bao giờ chạm bảng — một <strong>Index Only Scan</strong>. Thêm các cột không-khoá bằng <code>INCLUDE</code>:</p>
<pre><code class="language-sql"><span class="tok-keyword">CREATE INDEX</span> idx_event_user_incl <span class="tok-keyword">ON</span> event(user_id) <span class="tok-keyword">INCLUDE</span> (amount);

<span class="tok-keyword">EXPLAIN</span> (<span class="tok-keyword">ANALYZE</span>, <span class="tok-keyword">BUFFERS</span>) <span class="tok-keyword">SELECT</span> user_id, sum(amount) <span class="tok-keyword">FROM</span> event
<span class="tok-keyword">WHERE</span> user_id = 42 <span class="tok-keyword">GROUP BY</span> user_id;</code></pre>
<div class="out"> GroupAggregate  (cost=0.42..18.42 rows=1 width=36) (actual time=0.103..0.103 rows=1 loops=1)
   Buffers: shared hit=1 read=5
   -&gt;  Index Only Scan using idx_event_user_incl on event  (cost=0.42..17.16 rows=499 width=10) (actual time=0.026..0.068 rows=500 loops=1)
         Index Cond: (user_id = 42)
         Heap Fetches: 0
         Buffers: shared hit=1 read=5
 Planning:
   Buffers: shared hit=17 read=1
 Planning Time: 0.138 ms
 Execution Time: 0.120 ms</div>
<p><strong>Index Only Scan</strong> với <code>Heap Fetches: 0</code> — Postgres tính tổng chỉ đọc chỉ mục, không hề đọc bảng. Cả <code>user_id</code> (khoá) và <code>amount</code> (được include) đều nằm trong chỉ mục, nên không còn gì phải lấy từ heap.</p>
<div class="callout ok">Index các cột bạn <code>WHERE</code>/<code>JOIN</code>/<code>ORDER BY</code>. Với truy vấn nhiều cột, ưu tiên <strong>một chỉ mục tổ hợp</strong> với cột bằng trước và cột khoảng/sắp cuối, hơn là nhiều chỉ mục một-cột. Dùng <code>INCLUDE</code> khi một truy vấn nóng chỉ đọc thêm vài cột — bạn biến nó thành một Index Only Scan không đụng bảng.</div>
<div class="note-ct">Một truy vấn feed như "bài của user này, mới nhất trước" đúng là <code>(user_id, created_at)</code>. Các khoá ngoại của trang cũng đáng có chỉ mục: Postgres tự index PK nhưng <em>không</em> tự index cột FK ở phía con — nên <code>comment.note_id</code>, <code>note.user_id</code>… mỗi cái cần chỉ mục riêng, nếu không mọi join và mọi phép kiểm "xoá cha" rơi về Seq Scan.</div>
<h3>Thứ tự cột trong một chỉ mục tổ hợp</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Hãy hình dung một cuốn danh bạ đã sắp</span><span class="lz-d">Chỉ mục trên <code>(last_name, first_name)</code> sắp theo họ, rồi theo tên trong mỗi họ. Đó đúng nghĩa đen là bố cục trên đĩa.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Luật tiền tố TRÁI NHẤT</span><span class="lz-d">Nó phục vụ truy vấn trên <code>(last_name)</code> và trên <code>(last_name, first_name)</code>. Nó KHÔNG phục vụ truy vấn chỉ trên <code>first_name</code> — bạn không tra được một người theo TÊN trong cuốn danh bạ.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Bằng trước, khoảng sau</span><span class="lz-d">Đặt các cột bạn kiểm bằng <code>=</code> TRƯỚC cột bạn kiểm bằng <code>&gt;</code> hay <code>BETWEEN</code>. Một khi đã quét theo khoảng, các cột đứng sau nó trong chỉ mục không thu hẹp tìm kiếm được nữa.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">INCLUDE để có chỉ mục phủ</span><span class="lz-d">Các cột trong <code>INCLUDE</code> được cất ở trang lá nhưng không dùng để TÌM. Chúng cho phép trả lời truy vấn CHỈ từ chỉ mục — một index-only scan, không đọc bảng.</span></div>
</div>
<div class="pitfall"><p><strong>Bẫy — tạo mỗi cột một chỉ mục rồi trông đợi chúng KẾT HỢP với nhau.</strong> Ba chỉ mục riêng trên <code>user_id</code>, <code>status</code> và <code>created_at</code> KHÔNG bằng một chỉ mục tổ hợp trên cả ba. PostgreSQL CÓ THỂ kết hợp chúng bằng bitmap scan, nhưng cách đó chậm hơn hẳn một chỉ mục đơn vốn đã có sẵn các dòng theo đúng thứ tự, và nó thường quyết định không thèm làm. Kết quả là ba chỉ mục làm chậm mọi lệnh ghi trong khi truy vấn vẫn quét. Hãy dựng đúng cái chỉ mục tổ hợp mà truy vấn cần — rồi kiểm bằng <code>EXPLAIN</code> xem bitmap heap scan đã thành index scan chưa.</p></div>
<a class="link-card codelab" href="/code-lab/postgresql${REF}" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Thực hành: chỉ mục tổ hợp, thứ tự cột, và INCLUDE</span><span class="lc-sub">Track Code Lab chứng minh luật tiền-tố-trái bằng EXPLAIN.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/introduction-to-databases/learn?lessonSlug=dbi202-execution-plan" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Bạn đã học phần này ở DBI202 — bài 8.2: Chỉ mục gom cụm vs không gom cụm &amp; đọc kế hoạch</span><span class="lc-sub">Nếu bạn đã học môn DBI202 ở Academy thì phần này không còn lạ. Giống: chỉ mục ghép nhiều cột và thứ tự cột trong chỉ mục. Khác: DBI202 làm trên SQL Server, khoá này làm trên PostgreSQL. Ở bài này mình học thêm: chọn cột nào để đánh chỉ mục, chỉ mục tổ hợp và covering index trên PostgreSQL. Chưa học DBI202 cũng không sao — bài này tự đủ từ đầu.</span></span>
  <span class="lc-cta">MỞ BÀI DBI202 →</span>
</a>
</div>
`,
    },

    /* ─────────────────────────── 9.3 ─────────────────────────── */
    {
      title: '9.3 — When indexes are NOT used, selectivity & partial indexes|||9.3 — Khi chỉ mục KHÔNG được dùng, độ chọn lọc & partial index',
      slug: 'postgresql-9-3-khong-dung-selectivity-partial',
      type: 'LESSON',
      isFreePreview: true,
      description: 'Vì sao một hàm trên cột vô hiệu hoá chỉ mục (và expression index cứu nó); vì sao bộ lập kế hoạch bỏ qua chỉ mục khi truy vấn trả về nhiều dòng (độ chọn lọc); partial index; và chi phí ghi của chỉ mục.',
      content: `${G093}
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.3</span>
<h2>Why the index you built isn't being used</h2>
<p class="lead">You add an index and the query is still slow. Almost always one of three things: a <strong>function wraps the column</strong>, the query <strong>isn't selective enough</strong> to be worth an index, or the index simply doesn't fit the predicate. Indexes also aren't free — they cost you on every write — so the last part is knowing when <em>not</em> to add one.</p>

<h3>A function on the column defeats a plain index</h3>
<p>There's an index on <code>email</code>, but wrap the column in <code>lower()</code> and Postgres can't use it — the index stores <code>email</code>, not <code>lower(email)</code>:</p>
<pre><code class="language-sql"><span class="tok-keyword">EXPLAIN</span> (<span class="tok-keyword">ANALYZE</span>, <span class="tok-keyword">COSTS OFF</span>) <span class="tok-keyword">SELECT</span> id <span class="tok-keyword">FROM</span> event <span class="tok-keyword">WHERE</span> lower(email) = <span class="tok-string">'user250000@example.com'</span>;</code></pre>
<div class="out"> Seq Scan on event (actual time=333.823..656.620 rows=1 loops=1)
   Filter: (lower(email) = 'user250000@example.com'::text)
   Rows Removed by Filter: 499999
 Planning Time: 0.172 ms
 Execution Time: 656.645 ms</div>
<p>657 ms on a busy machine — back to reading everything. The fix is an <strong>expression index</strong>: index the expression the query actually uses.</p>
<pre><code class="language-sql"><span class="tok-keyword">CREATE INDEX</span> idx_event_lower_email <span class="tok-keyword">ON</span> event(lower(email));
<span class="tok-comment">-- then EXPLAIN ANALYZE the same query (statistics for the new expression are not collected yet)</span></code></pre>
<div class="out"> Bitmap Heap Scan on event  (cost=71.80..5369.71 rows=2500 width=8) (actual time=0.031..0.031 rows=1 loops=1)
   Recheck Cond: (lower(email) = 'user250000@example.com'::text)
   Heap Blocks: exact=1
   -&gt;  Bitmap Index Scan on idx_event_lower_email  (cost=0.00..71.17 rows=2500 width=0) (actual time=0.024..0.024 rows=1 loops=1)
         Index Cond: (lower(email) = 'user250000@example.com'::text)
 Planning Time: 0.167 ms
 Execution Time: 0.049 ms</div>
<p>657 ms → 0.05 ms. Same trap bites <code>WHERE date(created_at) = ...</code>, <code>WHERE email ILIKE ...</code>, and a leading-wildcard <code>LIKE '%foo'</code> (no B-tree can seek a suffix). Match the index to the exact expression — or rewrite the query to leave the column bare.</p>

<h3>Selectivity: the planner is right to skip an index</h3>
<p>Sometimes a Seq Scan is <em>correct</em>. Our <code>status</code> column is 66% <code>'active'</code>, 1% <code>'pending'</code>. With an index on <code>status</code>, watch the planner choose differently for each. First the common value:</p>
<pre><code class="language-sql"><span class="tok-keyword">CREATE INDEX</span> idx_event_status <span class="tok-keyword">ON</span> event(status);
<span class="tok-keyword">EXPLAIN</span> (<span class="tok-keyword">ANALYZE</span>, <span class="tok-keyword">BUFFERS</span>, <span class="tok-keyword">COSTS OFF</span>) <span class="tok-keyword">SELECT</span> avg(amount) <span class="tok-keyword">FROM</span> event <span class="tok-keyword">WHERE</span> status = <span class="tok-string">'active'</span>;   <span class="tok-comment">-- 330,000 rows</span></code></pre>
<div class="out"> Aggregate (actual time=131.406..131.407 rows=1 loops=1)
   Buffers: shared hit=7941
   -&gt;  Seq Scan on event (actual time=0.013..75.986 rows=330000 loops=1)
         Filter: (status = 'active'::text)
         Rows Removed by Filter: 170000
         Buffers: shared hit=7941
 Planning:
   Buffers: shared hit=18
 Planning Time: 0.182 ms
 Execution Time: 131.430 ms</div>
<p>It <em>ignored</em> the index — and rightly so. When a query returns most of the table, hopping through an index to 330,000 scattered rows is <em>slower</em> than reading the table straight through. Now the rare value:</p>
<pre><code class="language-sql"><span class="tok-keyword">EXPLAIN</span> (<span class="tok-keyword">ANALYZE</span>, <span class="tok-keyword">BUFFERS</span>, <span class="tok-keyword">COSTS OFF</span>) <span class="tok-keyword">SELECT</span> avg(amount) <span class="tok-keyword">FROM</span> event <span class="tok-keyword">WHERE</span> status = <span class="tok-string">'pending'</span>;   <span class="tok-comment">-- 5,000 rows</span></code></pre>
<div class="out"> Aggregate (actual time=13.818..13.818 rows=1 loops=1)
   Buffers: shared hit=5007
   -&gt;  Bitmap Heap Scan on event (actual time=2.148..13.154 rows=5000 loops=1)
         Recheck Cond: (status = 'pending'::text)
         Heap Blocks: exact=5000
         Buffers: shared hit=5007
         -&gt;  Bitmap Index Scan on idx_event_status (actual time=1.346..1.346 rows=5000 loops=1)
               Index Cond: (status = 'pending'::text)
               Buffers: shared hit=7
 Planning Time: 0.380 ms
 Execution Time: 13.905 ms</div>
<p>Same index, opposite decision: 1% of rows is selective enough that the index wins — 13.9 ms instead of 131 ms. <strong>An index only helps when a query returns a small fraction of the table</strong> — indexing a low-cardinality flag you always filter to its common value is wasted disk.</p>

<h3>Partial index — index only the rows you query</h3>
<p>If you only ever query <code>status = 'pending'</code>, index <em>just those rows</em> with a <code>WHERE</code> clause on the index. It's tiny and stays out of the way of the other 99%:</p>
<pre><code class="language-sql"><span class="tok-keyword">CREATE INDEX</span> idx_event_pending <span class="tok-keyword">ON</span> event(created_at) <span class="tok-keyword">WHERE</span> status = <span class="tok-string">'pending'</span>;
<span class="tok-keyword">SELECT</span> <span class="tok-string">'idx_event_status'</span> <span class="tok-keyword">AS</span> index, pg_size_pretty(pg_relation_size(<span class="tok-string">'idx_event_status'</span>)) <span class="tok-keyword">AS</span> size
<span class="tok-keyword">UNION ALL</span> <span class="tok-keyword">SELECT</span> <span class="tok-string">'idx_event_pending'</span>, pg_size_pretty(pg_relation_size(<span class="tok-string">'idx_event_pending'</span>));</code></pre>
<div class="out">       index       |  size   
-------------------+---------
 idx_event_status  | 3408 kB
 idx_event_pending | 128 kB
(2 rows)</div>
<p>128 kB versus 3.4 MB — a <strong>27× smaller</strong> index, because it holds 5,000 rows instead of 500,000. It's used for any query whose <code>WHERE</code> implies the partial condition, e.g. "oldest pending jobs". Partial indexes are the standard tool for "hot subset" columns — unprocessed rows, soft-deleted flags, active sessions.</p>

<h3>The cost side: writes</h3>
<p>Every index must be <em>updated on every INSERT, UPDATE, and DELETE</em>. Inserting the same 100,000 rows into a bare copy of <code>event</code> versus a copy carrying all its indexes (eight at this point in the chapter; <code>CREATE TABLE … (LIKE event INCLUDING IDENTITY INCLUDING INDEXES)</code>):</p>
<div class="out">-- ev0: a copy with 0 indexes
INSERT 0 100000
Time: 87.855 ms
-- ev8: a copy with the same 8 indexes as event
INSERT 0 100000
Time: 1215.946 ms (00:01.216)
-- ~14x slower</div>
<div class="callout warn">Indexes trade write speed and disk for read speed. Eight indexes made writes ~14× slower here (88 ms → 1,216 ms), and 12 MB of data carried 27 MB of indexes. The discipline: index what you actually query, drop indexes nothing uses (<code>pg_stat_user_indexes.idx_scan = 0</code> flags them), and remember every redundant index is a tax on every write forever.</div>
<div class="note-ct">The site's "unread notifications" and "pending moderation" queues are perfect partial-index targets — a <code>WHERE read = false</code> partial index stays kilobytes even as the notifications table grows to millions. And the write-cost lesson is why the feed tables aren't blanketed in indexes: each one would slow every new post and every like.</div>
<h3>Why a perfectly good index gets ignored</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-lname">Low selectivity</span><span class="lz-lnote">The filter matches 40% of the table. Following the index means reading most of the table anyway, in random order — a sequential scan is genuinely cheaper, and the planner is right.</span></div>
<div class="lz-layer"><span class="lz-lname">A function on the column</span><span class="lz-lnote"><code>WHERE lower(email) = 'x'</code> cannot use an index on <code>email</code>. Either index the expression — <code>CREATE INDEX ON app_user (lower(email))</code> — or store the value already normalised.</span></div>
<div class="lz-layer"><span class="lz-lname">Type mismatch</span><span class="lz-lnote">Comparing a <code>bigint</code> column to a text literal forces a cast on the column side, and the index goes unused. The query still works, which is what makes it hard to spot.</span></div>
<div class="lz-layer"><span class="lz-lname">Stale statistics</span><span class="lz-lnote">After a bulk load the planner's row estimates can be wildly wrong. <code>ANALYZE</code> costs seconds and fixes plans that looked inexplicable.</span></div>
</div>
<div class="pitfall"><p><strong>Trap — a partial index whose <code>WHERE</code> does not match the query's.</strong> <code>CREATE INDEX … WHERE status = 'active'</code> is only usable when the planner can prove your query asks for a subset of that condition. <code>WHERE status = 'active'</code> works. <code>WHERE status = $1</code> with a parameter may not: a <em>custom</em> plan sees the value and can use the index, but a <em>generic</em> plan (which PostgreSQL may switch a prepared statement to after five executions) is made for any value, cannot prove anything, and skips the index — PostgreSQL 17 shows both in the slides above. This is why a partial index that works beautifully in psql does nothing from the application, where every query is parameterised. Test partial indexes through the same query path the app uses, not by hand.</p></div>
<a class="link-card codelab" href="/code-lab/postgresql${REF}" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Practice: expression indexes, selectivity, and partial indexes</span><span class="lc-sub">The Code Lab track makes the planner flip between Seq Scan and index.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/nodejs/learn?lessonSlug=nodejs-7-5-chi-muc-va-explain" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Applied in Node.js — lesson 7.5 — Indexes, and reading EXPLAIN ANALYZE</span><span class="lc-sub">The Node.js course uses this inside a real API, through Prisma. Same: why an index gets ignored (a function on the column, a cast, a leading %), selectivity, and the write cost of indexes. There you add: the same traps measured from a Node/Prisma project on 1,000,000 notes: a prefix LIKE that misses the index under en_US.utf8 and the text_pattern_ops fix, a low-selectivity index that made the query slower, what Prisma's contains/startsWith compile to. This lesson adds what that one does not: partial indexes and their parameter trap, stale statistics, unused indexes and CREATE INDEX CONCURRENTLY.</span></span>
  <span class="lc-cta">OPEN NODE.JS LESSON →</span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.3</span>
<h2>Vì sao chỉ mục bạn dựng không được dùng</h2>
<p class="lead">Bạn thêm một chỉ mục mà truy vấn vẫn chậm. Gần như luôn là một trong ba: một <strong>hàm bọc quanh cột</strong>, truy vấn <strong>không đủ chọn lọc</strong> để đáng dùng chỉ mục, hoặc chỉ mục đơn giản không khớp vị từ. Chỉ mục cũng không miễn phí — chúng tốn phí ở mỗi lần ghi — nên phần cuối là biết khi nào <em>đừng</em> thêm.</p>

<h3>Một hàm trên cột vô hiệu hoá chỉ mục thường</h3>
<p>Có một chỉ mục trên <code>email</code>, nhưng bọc cột trong <code>lower()</code> là Postgres không dùng được nó — chỉ mục lưu <code>email</code>, không phải <code>lower(email)</code>:</p>
<pre><code class="language-sql"><span class="tok-keyword">EXPLAIN</span> (<span class="tok-keyword">ANALYZE</span>, <span class="tok-keyword">COSTS OFF</span>) <span class="tok-keyword">SELECT</span> id <span class="tok-keyword">FROM</span> event <span class="tok-keyword">WHERE</span> lower(email) = <span class="tok-string">'user250000@example.com'</span>;</code></pre>
<div class="out"> Seq Scan on event (actual time=333.823..656.620 rows=1 loops=1)
   Filter: (lower(email) = 'user250000@example.com'::text)
   Rows Removed by Filter: 499999
 Planning Time: 0.172 ms
 Execution Time: 656.645 ms</div>
<p>657 ms trên một máy đang bận — lại đọc mọi thứ. Cách sửa là một <strong>expression index (chỉ mục biểu thức)</strong>: index chính biểu thức mà truy vấn dùng.</p>
<pre><code class="language-sql"><span class="tok-keyword">CREATE INDEX</span> idx_event_lower_email <span class="tok-keyword">ON</span> event(lower(email));
<span class="tok-comment">-- rồi EXPLAIN ANALYZE lại đúng câu đó (biểu thức mới chưa có thống kê)</span></code></pre>
<div class="out"> Bitmap Heap Scan on event  (cost=71.80..5369.71 rows=2500 width=8) (actual time=0.031..0.031 rows=1 loops=1)
   Recheck Cond: (lower(email) = 'user250000@example.com'::text)
   Heap Blocks: exact=1
   -&gt;  Bitmap Index Scan on idx_event_lower_email  (cost=0.00..71.17 rows=2500 width=0) (actual time=0.024..0.024 rows=1 loops=1)
         Index Cond: (lower(email) = 'user250000@example.com'::text)
 Planning Time: 0.167 ms
 Execution Time: 0.049 ms</div>
<p>657 ms → 0,05 ms. Cùng cái bẫy cắn <code>WHERE date(created_at) = ...</code>, <code>WHERE email ILIKE ...</code>, và <code>LIKE '%foo'</code> ký-tự-đại-diện-đầu (không B-tree nào nhảy tìm được hậu tố). Khớp chỉ mục với đúng biểu thức — hoặc viết lại truy vấn để cột trần.</p>

<h3>Độ chọn lọc: bộ lập kế hoạch bỏ qua chỉ mục là đúng</h3>
<p>Đôi khi một Seq Scan là <em>đúng</em>. Cột <code>status</code> của ta 66% là <code>'active'</code>, 1% là <code>'pending'</code>. Với một chỉ mục trên <code>status</code>, xem bộ lập kế hoạch chọn khác nhau cho mỗi giá trị. Trước hết giá trị phổ biến:</p>
<pre><code class="language-sql"><span class="tok-keyword">CREATE INDEX</span> idx_event_status <span class="tok-keyword">ON</span> event(status);
<span class="tok-keyword">EXPLAIN</span> (<span class="tok-keyword">ANALYZE</span>, <span class="tok-keyword">BUFFERS</span>, <span class="tok-keyword">COSTS OFF</span>) <span class="tok-keyword">SELECT</span> avg(amount) <span class="tok-keyword">FROM</span> event <span class="tok-keyword">WHERE</span> status = <span class="tok-string">'active'</span>;   <span class="tok-comment">-- 330.000 dòng</span></code></pre>
<div class="out"> Aggregate (actual time=131.406..131.407 rows=1 loops=1)
   Buffers: shared hit=7941
   -&gt;  Seq Scan on event (actual time=0.013..75.986 rows=330000 loops=1)
         Filter: (status = 'active'::text)
         Rows Removed by Filter: 170000
         Buffers: shared hit=7941
 Planning:
   Buffers: shared hit=18
 Planning Time: 0.182 ms
 Execution Time: 131.430 ms</div>
<p>Nó <em>bỏ qua</em> chỉ mục — và đúng đắn. Khi một truy vấn trả về phần lớn bảng, nhảy qua chỉ mục tới 330.000 dòng rải rác <em>chậm hơn</em> đọc bảng thẳng một mạch. Giờ giá trị hiếm:</p>
<pre><code class="language-sql"><span class="tok-keyword">EXPLAIN</span> (<span class="tok-keyword">ANALYZE</span>, <span class="tok-keyword">BUFFERS</span>, <span class="tok-keyword">COSTS OFF</span>) <span class="tok-keyword">SELECT</span> avg(amount) <span class="tok-keyword">FROM</span> event <span class="tok-keyword">WHERE</span> status = <span class="tok-string">'pending'</span>;   <span class="tok-comment">-- 5.000 dòng</span></code></pre>
<div class="out"> Aggregate (actual time=13.818..13.818 rows=1 loops=1)
   Buffers: shared hit=5007
   -&gt;  Bitmap Heap Scan on event (actual time=2.148..13.154 rows=5000 loops=1)
         Recheck Cond: (status = 'pending'::text)
         Heap Blocks: exact=5000
         Buffers: shared hit=5007
         -&gt;  Bitmap Index Scan on idx_event_status (actual time=1.346..1.346 rows=5000 loops=1)
               Index Cond: (status = 'pending'::text)
               Buffers: shared hit=7
 Planning Time: 0.380 ms
 Execution Time: 13.905 ms</div>
<p>Cùng chỉ mục, quyết định ngược lại: 1% số dòng đủ chọn lọc để chỉ mục thắng — 13,9 ms thay vì 131 ms. <strong>Một chỉ mục chỉ giúp khi truy vấn trả về một phần nhỏ của bảng</strong> — index một cờ ít giá trị mà bạn luôn lọc về giá trị phổ biến là phí đĩa.</p>

<h3>Partial index — chỉ index các dòng bạn hỏi</h3>
<p>Nếu bạn chỉ bao giờ hỏi <code>status = 'pending'</code>, hãy index <em>chỉ các dòng đó</em> bằng một mệnh đề <code>WHERE</code> trên chỉ mục. Nó tí hon và không cản đường 99% còn lại:</p>
<pre><code class="language-sql"><span class="tok-keyword">CREATE INDEX</span> idx_event_pending <span class="tok-keyword">ON</span> event(created_at) <span class="tok-keyword">WHERE</span> status = <span class="tok-string">'pending'</span>;
<span class="tok-keyword">SELECT</span> <span class="tok-string">'idx_event_status'</span> <span class="tok-keyword">AS</span> index, pg_size_pretty(pg_relation_size(<span class="tok-string">'idx_event_status'</span>)) <span class="tok-keyword">AS</span> size
<span class="tok-keyword">UNION ALL</span> <span class="tok-keyword">SELECT</span> <span class="tok-string">'idx_event_pending'</span>, pg_size_pretty(pg_relation_size(<span class="tok-string">'idx_event_pending'</span>));</code></pre>
<div class="out">       index       |  size   
-------------------+---------
 idx_event_status  | 3408 kB
 idx_event_pending | 128 kB
(2 rows)</div>
<p>128 kB so với 3,4 MB — một chỉ mục <strong>nhỏ hơn 27×</strong>, vì nó giữ 5.000 dòng thay vì 500.000. Nó được dùng cho bất kỳ truy vấn nào có <code>WHERE</code> ngụ ý điều kiện partial, ví dụ "job pending cũ nhất". Partial index là công cụ chuẩn cho các cột "tập con nóng" — dòng chưa xử lý, cờ xoá-mềm, phiên đang hoạt động.</p>

<h3>Mặt chi phí: ghi</h3>
<p>Mọi chỉ mục phải được <em>cập nhật ở mỗi INSERT, UPDATE, và DELETE</em>. Chèn cùng 100.000 dòng vào một bản sao trơ của <code>event</code> so với một bản sao mang đủ chỉ mục của nó (tám chỉ mục ở thời điểm này của chương; <code>CREATE TABLE … (LIKE event INCLUDING IDENTITY INCLUDING INDEXES)</code>):</p>
<div class="out">-- ev0: bản sao không chỉ mục
INSERT 0 100000
Time: 87.855 ms
-- ev8: bản sao có đủ 8 chỉ mục như event
INSERT 0 100000
Time: 1215.946 ms (00:01.216)
-- chậm ~14 lần</div>
<div class="callout warn">Chỉ mục đánh đổi tốc độ ghi và đĩa lấy tốc độ đọc. Tám chỉ mục làm ghi chậm ~14× ở đây (88 ms → 1.216 ms), và 12 MB dữ liệu kéo theo 27 MB chỉ mục. Kỷ luật: index thứ bạn thật sự hỏi, bỏ chỉ mục không ai dùng (<code>pg_stat_user_indexes.idx_scan = 0</code> tố cáo chúng), và nhớ mỗi chỉ mục thừa là một thứ thuế trên mọi lần ghi, mãi mãi.</div>
<div class="note-ct">Hàng đợi "thông báo chưa đọc" và "chờ kiểm duyệt" của trang là mục tiêu partial-index hoàn hảo — một partial index <code>WHERE read = false</code> ở lại cỡ kilobyte kể cả khi bảng thông báo lớn tới hàng triệu dòng. Và bài học chi phí ghi là vì sao các bảng feed không bị phủ kín chỉ mục: mỗi cái sẽ làm chậm mọi bài mới và mọi lượt like.</div>
<h3>Vì sao một chỉ mục hoàn toàn tốt lại bị lờ đi</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-lname">Tính chọn lọc thấp</span><span class="lz-lnote">Bộ lọc khớp 40% bảng. Đi theo chỉ mục nghĩa là đằng nào cũng đọc phần lớn bảng, mà lại theo thứ tự NGẪU NHIÊN — quét tuần tự thật sự rẻ hơn, và planner ĐÚNG.</span></div>
<div class="lz-layer"><span class="lz-lname">Một hàm bọc lên cột</span><span class="lz-lnote"><code>WHERE lower(email) = 'x'</code> không dùng được chỉ mục trên <code>email</code>. Hoặc đánh chỉ mục cho BIỂU THỨC — <code>CREATE INDEX ON app_user (lower(email))</code> — hoặc lưu sẵn giá trị đã chuẩn hoá.</span></div>
<div class="lz-layer"><span class="lz-lname">Lệch kiểu dữ liệu</span><span class="lz-lnote">So một cột <code>bigint</code> với một hằng chuỗi buộc phải ép kiểu Ở PHÍA CỘT, và chỉ mục thành vô dụng. Truy vấn vẫn chạy, và chính điều đó làm nó khó phát hiện.</span></div>
<div class="lz-layer"><span class="lz-lname">Thống kê cũ</span><span class="lz-lnote">Sau một đợt nạp hàng loạt, ước lượng số dòng của planner có thể sai bét. <code>ANALYZE</code> tốn vài giây và chữa được những kế hoạch trông không giải thích nổi.</span></div>
</div>
<div class="pitfall"><p><strong>Bẫy — chỉ mục bộ phận có <code>WHERE</code> không khớp với <code>WHERE</code> của truy vấn.</strong> <code>CREATE INDEX … WHERE status = 'active'</code> chỉ dùng được khi planner CHỨNG MINH ĐƯỢC truy vấn của bạn hỏi một tập con của điều kiện ấy. <code>WHERE status = 'active'</code> thì được. <code>WHERE status = $1</code> với một tham số thì có thể KHÔNG: kế hoạch <em>custom</em> thấy được giá trị và dùng được chỉ mục, nhưng kế hoạch <em>generic</em> (PostgreSQL có thể chuyển câu lệnh chuẩn bị sẵn sang nó sau năm lần chạy) lập cho mọi giá trị, không chứng minh được gì, và bỏ qua chỉ mục — PostgreSQL 17 cho thấy cả hai trong slide phía trên. Đây là lý do một chỉ mục bộ phận chạy đẹp trong psql lại không làm gì cả khi gọi từ ứng dụng, nơi mọi truy vấn đều tham số hoá. Hãy kiểm chỉ mục bộ phận QUA ĐÚNG đường truy vấn mà app dùng, đừng kiểm bằng tay.</p></div>
<a class="link-card codelab" href="/code-lab/postgresql${REF}" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Thực hành: expression index, độ chọn lọc, và partial index</span><span class="lc-sub">Track Code Lab làm bộ lập kế hoạch lật giữa Seq Scan và chỉ mục.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/nodejs/learn?lessonSlug=nodejs-7-5-chi-muc-va-explain" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Áp vào Node.js — bài 7.5 — Chỉ mục, và cách đọc EXPLAIN ANALYZE</span><span class="lc-sub">Khoá Node.js dùng đúng phần này trong một API thật, qua Prisma. Giống: vì sao chỉ mục bị bỏ qua (hàm bọc cột, ép kiểu, % ở đầu), độ chọn lọc, và chi phí ghi của chỉ mục. Ở đó học thêm: cùng các bẫy đó đo từ một dự án Node/Prisma trên 1.000.000 ghi chú: LIKE tiền tố trượt chỉ mục với en_US.utf8 và cách sửa text_pattern_ops, chỉ mục độ chọn lọc thấp làm truy vấn chậm hơn, contains/startsWith của Prisma sinh ra gì. Bài này có thứ bài kia không có: partial index và bẫy tham số, thống kê cũ, chỉ mục không ai dùng và CREATE INDEX CONCURRENTLY.</span></span>
  <span class="lc-cta">MỞ BÀI NODE.JS →</span>
</a>
</div>
`,
    },

    /* ─────────────────────────── 9.4 ─────────────────────────── */
    {
      title: '9.4 — Index types: B-tree, GIN, BRIN, GiST & unique|||9.4 — Các loại chỉ mục: B-tree, GIN, BRIN, GiST & unique',
      slug: 'postgresql-9-4-loai-chi-muc',
      type: 'LESSON',
      isFreePreview: true,
      description: 'Ngoài B-tree: GIN cho jsonb/mảng/full-text (@>), BRIN tí hon cho dữ liệu sắp tự nhiên, GiST cho khoảng/hình học, và chỉ mục unique thực thi ràng buộc.',
      content: `${G094}
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.4</span>
<h2>Beyond B-tree — the right index for the shape of data</h2>
<p class="lead">B-tree handles ordered, scalar values — the vast majority of queries. But some data needs a different structure: the "contains" question over documents and arrays, huge naturally-ordered tables, geometric overlap. Postgres ships an index type for each. You rarely need them, but when you do, nothing else works.</p>

<h3>GIN — for jsonb, arrays, and full-text</h3>
<p>A B-tree indexes a whole value; <strong>GIN</strong> (Generalized Inverted iNdex) indexes the <em>elements inside</em> a value — every key in a jsonb, every element of an array, every word (lexeme) of a document. It powers the containment operator <code>@&gt;</code>. Our <code>props</code> column holds <code>{"tags": [...]}</code>; find events tagged <code>t15</code> — first with no GIN index:</p>
<pre><code class="language-sql"><span class="tok-keyword">EXPLAIN ANALYZE</span> <span class="tok-keyword">SELECT</span> count(*) <span class="tok-keyword">FROM</span> event <span class="tok-keyword">WHERE</span> props @&gt; <span class="tok-string">'{"tags": ["t15"]}'</span>;</code></pre>
<div class="out"> Aggregate  (cost=14254.13..14254.14 rows=1 width=8) (actual time=100.839..100.840 rows=1 loops=1)
   -&gt;  Seq Scan on event  (cost=0.00..14191.00 rows=25253 width=0) (actual time=0.011..99.797 rows=25000 loops=1)
         Filter: (props @&gt; '{"tags": ["t15"]}'::jsonb)
         Rows Removed by Filter: 475000
 Planning Time: 0.053 ms
 Execution Time: 100.867 ms</div>
<pre><code class="language-sql"><span class="tok-keyword">CREATE INDEX</span> idx_event_props <span class="tok-keyword">ON</span> event <span class="tok-keyword">USING GIN</span> (props);
<span class="tok-comment">-- then the same query with EXPLAIN (ANALYZE, BUFFERS)</span></code></pre>
<div class="out"> Aggregate  (cost=8543.68..8543.69 rows=1 width=8) (actual time=15.790..15.790 rows=1 loops=1)
   Buffers: shared hit=8072
   -&gt;  Bitmap Heap Scan on event  (cost=223.88..8480.54 rows=25253 width=0) (actual time=4.287..14.868 rows=25000 loops=1)
         Recheck Cond: (props @&gt; '{"tags": ["t15"]}'::jsonb)
         Heap Blocks: exact=7937
         Buffers: shared hit=8072
         -&gt;  Bitmap Index Scan on idx_event_props  (cost=0.00..217.57 rows=25253 width=0) (actual time=3.534..3.535 rows=25000 loops=1)
               Index Cond: (props @&gt; '{"tags": ["t15"]}'::jsonb)
               Buffers: shared hit=135
 Planning:
   Buffers: shared hit=21
 Planning Time: 0.123 ms
 Execution Time: 15.807 ms</div>
<p>101 ms → 16 ms — and it scales far better as the table grows. GIN is what makes jsonb querying and full-text search practical (Chapter 13 builds on it). It's slower to build and update than B-tree, so use it where you actually query the contents.</p>

<h3>BRIN — tiny index for naturally-ordered big tables</h3>
<p><strong>BRIN</strong> (Block Range INdex) stores just the min/max value per <em>block range</em> of the table — not per row. If a column is physically sorted (append-only timestamps, sequential ids), that's enough to skip whole swaths of the table. The magic is the size. Compare a B-tree and a BRIN on <code>created_at</code>:</p>
<div class="out">         index          | size  | pages 
------------------------+-------+-------
 idx_event_created      | 11 MB |  1374
 idx_event_created_brin | 24 kB |     3
(2 rows)</div>
<p><strong>24 kB versus 11 MB</strong> — roughly 460× smaller (3 pages instead of 1,374), for the same 500,000 rows. A range query still flies:</p>
<pre><code class="language-sql"><span class="tok-keyword">CREATE INDEX</span> idx_event_created_brin <span class="tok-keyword">ON</span> event <span class="tok-keyword">USING BRIN</span> (created_at);
<span class="tok-comment">-- (run with the B-tree on created_at dropped inside BEGIN … ROLLBACK, so the planner uses the BRIN)</span>
<span class="tok-keyword">EXPLAIN</span> (<span class="tok-keyword">ANALYZE</span>, <span class="tok-keyword">BUFFERS</span>) <span class="tok-keyword">SELECT</span> count(*) <span class="tok-keyword">FROM</span> event
<span class="tok-keyword">WHERE</span> created_at <span class="tok-keyword">BETWEEN</span> <span class="tok-string">'2024-03-01'</span> <span class="tok-keyword">AND</span> <span class="tok-string">'2024-03-08'</span>;</code></pre>
<div class="out"> Aggregate  (cost=8220.02..8220.03 rows=1 width=8) (actual time=1.749..1.749 rows=1 loops=1)
   Buffers: shared hit=269
   -&gt;  Bitmap Heap Scan on event  (cost=14.64..8194.25 rows=10310 width=0) (actual time=0.232..1.381 rows=10081 loops=1)
         Recheck Cond: ((created_at &gt;= '2024-03-01 00:00:00+00'::timestamp with time zone) AND (created_at &lt;= '2024-03-08 00:00:00+00'::timestamp with time zone))
         Rows Removed by Index Recheck: 6844
         Heap Blocks: lossy=261
         Buffers: shared hit=269
         -&gt;  Bitmap Index Scan on idx_event_created_brin  (cost=0.00..12.06 rows=15907 width=0) (actual time=0.017..0.017 rows=2610 loops=1)
               Index Cond: ((created_at &gt;= '2024-03-01 00:00:00+00'::timestamp with time zone) AND (created_at &lt;= '2024-03-08 00:00:00+00'::timestamp with time zone))
               Buffers: shared hit=8
 Planning:
   Buffers: shared hit=4
 Planning Time: 0.032 ms
 Execution Time: 1.757 ms</div>
<p>BRIN is "lossy" — it narrows to a set of blocks and rechecks (<code>Recheck Cond</code>). Here: <code>lossy=261</code> pages read and 6,844 rows removed by the recheck, 1.8 ms. It only works if the column is physically ordered; on random data it degrades to a Seq Scan. Perfect for time-series and log tables that only ever append.</p>

<h3>The rest of the toolbox</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">B-tree (default)</span><span class="v">Equality, ranges, sorting, prefix LIKE (with the C collation or a <code>text_pattern_ops</code> index). Your answer 95% of the time.</span></div>
  <div class="kv"><span class="k">GIN</span><span class="v">"Contains" over composite values: jsonb <code>@&gt;</code>, array overlap <code>&amp;&amp;</code>, full-text <code>@@</code>.</span></div>
  <div class="kv"><span class="k">BRIN</span><span class="v">Huge, naturally-ordered tables. Kilobytes instead of megabytes; append-only data.</span></div>
  <div class="kv"><span class="k">GiST</span><span class="v">Geometric / range / "nearest neighbour" and overlap — PostGIS, <code>tsrange</code>, exclusion constraints ("no two bookings overlap").</span></div>
  <div class="kv"><span class="k">Hash</span><span class="v">Equality only, no ranges. Rarely worth it over B-tree; mostly a historical curiosity.</span></div>
</div>

<h3>A unique index is a constraint</h3>
<p>You've been creating these since Chapter 3 without calling them indexes. A <code>PRIMARY KEY</code> or <code>UNIQUE</code> constraint <em>is</em> a unique B-tree index — it's how Postgres both enforces uniqueness and makes the lookup fast. <code>CREATE UNIQUE INDEX</code> is the same thing spelled directly:</p>
<pre><code><span class="tok-keyword">CREATE UNIQUE INDEX</span> uq_event_email <span class="tok-keyword">ON</span> event(email);   <span class="tok-comment">-- rejects duplicates AND speeds lookups</span></code></pre>
<div class="callout ok">Reach for B-tree by default. Use <strong>GIN</strong> when you query <em>inside</em> jsonb/arrays/text, <strong>BRIN</strong> for append-only time-series where index size matters, and <strong>GiST</strong> for ranges/geometry/overlap. And remember every unique constraint you write is already an index working for you.</div>
<div class="note-ct">This maps straight onto the site: tag and jsonb-metadata search wants GIN (Chapter 13 wires up full-text this way), an events/audit-log table that only appends is the textbook BRIN case, and "these two bookings can't overlap" is a GiST exclusion constraint. That's Phase 3's foundation laid — next chapter reads the planner itself with EXPLAIN, to understand <em>why</em> it picks each of these.</div>
<h3>Five index types and the one question each answers</h3>
<div class="lz-map">
<div class="lz-stage lz-badge">
<span class="lz-node"><span class="lz-ntitle">B-tree</span><span class="lz-nsub">the default, and right ~95% of the time</span></span>
<span class="lz-nbody">Equality, ranges, sorting, <code>LIKE 'prefix%'</code> (C collation or <code>text_pattern_ops</code>). If you are not sure, this is the answer. Every other type exists for a case B-tree handles badly.</span>
</div>
<div class="lz-stage lz-badge">
<span class="lz-node"><span class="lz-ntitle">GIN</span><span class="lz-nsub">many values inside one row</span></span>
<span class="lz-nbody">Full-text search, <code>jsonb</code> containment, array membership. Slower to write than B-tree because one row updates many index entries — the cost is real on write-heavy tables.</span>
</div>
<div class="lz-stage lz-badge">
<span class="lz-node"><span class="lz-ntitle">GiST · BRIN · Hash</span><span class="lz-nsub">the specialists</span></span>
<span class="lz-nbody">GiST for geometry and ranges; BRIN for huge tables whose physical order matches the column (append-only time series), where it is tiny and remarkably effective; Hash for equality only, and rarely worth choosing over B-tree.</span>
</div>
</div>
<div class="pitfall"><p><strong>Trap — a GIN index on a column that is written constantly.</strong> GIN is superb for search and expensive to maintain: a single row update can touch dozens of index entries. On a table taking thousands of writes per second the index maintenance becomes the bottleneck, and the symptom is confusing — writes get slow while the search you added it for is beautifully fast. If that happens, <code>fastupdate</code> (on by default) batches the work but makes occasional writes very slow when the pending list flushes. The structural answer is usually to move search to a table that is written less often, or to accept a slightly stale search index updated by a background job.</p></div>
<a class="link-card codelab" href="/code-lab/postgresql${REF}" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Next chapter: EXPLAIN & the query planner</span><span class="lc-sub">Read cost estimates, join strategies, and why the planner chose the plan it did.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.4</span>
<h2>Vượt khỏi B-tree — chỉ mục đúng cho hình dạng dữ liệu</h2>
<p class="lead">B-tree xử lý các giá trị vô hướng, có thứ tự — phần lớn áp đảo truy vấn. Nhưng vài loại dữ liệu cần cấu trúc khác: câu hỏi "chứa" trên tài liệu và mảng, bảng khổng lồ sắp tự nhiên, chồng lấn hình học. Postgres có một loại chỉ mục cho mỗi thứ. Bạn hiếm khi cần chúng, nhưng khi cần, không gì khác chạy được.</p>

<h3>GIN — cho jsonb, mảng, và full-text</h3>
<p>Một B-tree index cả một giá trị; <strong>GIN</strong> (Generalized Inverted iNdex) index các <em>phần tử bên trong</em> một giá trị — mỗi khoá trong một jsonb, mỗi phần tử của một mảng, mỗi từ (lexeme) của một tài liệu. Nó cấp sức cho toán tử chứa <code>@&gt;</code>. Cột <code>props</code> của ta giữ <code>{"tags": [...]}</code>; tìm event gắn thẻ <code>t15</code> — trước hết không có chỉ mục GIN:</p>
<pre><code class="language-sql"><span class="tok-keyword">EXPLAIN ANALYZE</span> <span class="tok-keyword">SELECT</span> count(*) <span class="tok-keyword">FROM</span> event <span class="tok-keyword">WHERE</span> props @&gt; <span class="tok-string">'{"tags": ["t15"]}'</span>;</code></pre>
<div class="out"> Aggregate  (cost=14254.13..14254.14 rows=1 width=8) (actual time=100.839..100.840 rows=1 loops=1)
   -&gt;  Seq Scan on event  (cost=0.00..14191.00 rows=25253 width=0) (actual time=0.011..99.797 rows=25000 loops=1)
         Filter: (props @&gt; '{"tags": ["t15"]}'::jsonb)
         Rows Removed by Filter: 475000
 Planning Time: 0.053 ms
 Execution Time: 100.867 ms</div>
<pre><code class="language-sql"><span class="tok-keyword">CREATE INDEX</span> idx_event_props <span class="tok-keyword">ON</span> event <span class="tok-keyword">USING GIN</span> (props);
<span class="tok-comment">-- rồi chạy lại đúng câu đó với EXPLAIN (ANALYZE, BUFFERS)</span></code></pre>
<div class="out"> Aggregate  (cost=8543.68..8543.69 rows=1 width=8) (actual time=15.790..15.790 rows=1 loops=1)
   Buffers: shared hit=8072
   -&gt;  Bitmap Heap Scan on event  (cost=223.88..8480.54 rows=25253 width=0) (actual time=4.287..14.868 rows=25000 loops=1)
         Recheck Cond: (props @&gt; '{"tags": ["t15"]}'::jsonb)
         Heap Blocks: exact=7937
         Buffers: shared hit=8072
         -&gt;  Bitmap Index Scan on idx_event_props  (cost=0.00..217.57 rows=25253 width=0) (actual time=3.534..3.535 rows=25000 loops=1)
               Index Cond: (props @&gt; '{"tags": ["t15"]}'::jsonb)
               Buffers: shared hit=135
 Planning:
   Buffers: shared hit=21
 Planning Time: 0.123 ms
 Execution Time: 15.807 ms</div>
<p>101 ms → 16 ms — và co giãn tốt hơn nhiều khi bảng lớn lên. GIN là thứ làm truy vấn jsonb và full-text search khả thi (Chương 13 xây trên nó). Nó dựng và cập nhật chậm hơn B-tree, nên dùng nơi bạn thật sự hỏi nội dung.</p>

<h3>BRIN — chỉ mục tí hon cho bảng lớn sắp tự nhiên</h3>
<p><strong>BRIN</strong> (Block Range INdex) chỉ lưu giá trị min/max cho mỗi <em>dải khối (block range)</em> của bảng — không phải mỗi dòng. Nếu một cột được sắp về mặt vật lý (timestamp chỉ-thêm, id tuần tự), thế là đủ để bỏ qua cả mảng lớn của bảng. Điều kỳ diệu là kích thước. So một B-tree và một BRIN trên <code>created_at</code>:</p>
<div class="out">         index          | size  | pages 
------------------------+-------+-------
 idx_event_created      | 11 MB |  1374
 idx_event_created_brin | 24 kB |     3
(2 rows)</div>
<p><strong>24 kB so với 11 MB</strong> — nhỏ hơn khoảng 460× (3 trang thay vì 1.374), cho cùng 500.000 dòng. Một truy vấn khoảng vẫn bay:</p>
<pre><code class="language-sql"><span class="tok-keyword">CREATE INDEX</span> idx_event_created_brin <span class="tok-keyword">ON</span> event <span class="tok-keyword">USING BRIN</span> (created_at);
<span class="tok-comment">-- (chạy khi đã tạm DROP B-tree trên created_at trong BEGIN … ROLLBACK, để bộ lập kế hoạch dùng BRIN)</span>
<span class="tok-keyword">EXPLAIN</span> (<span class="tok-keyword">ANALYZE</span>, <span class="tok-keyword">BUFFERS</span>) <span class="tok-keyword">SELECT</span> count(*) <span class="tok-keyword">FROM</span> event
<span class="tok-keyword">WHERE</span> created_at <span class="tok-keyword">BETWEEN</span> <span class="tok-string">'2024-03-01'</span> <span class="tok-keyword">AND</span> <span class="tok-string">'2024-03-08'</span>;</code></pre>
<div class="out"> Aggregate  (cost=8220.02..8220.03 rows=1 width=8) (actual time=1.749..1.749 rows=1 loops=1)
   Buffers: shared hit=269
   -&gt;  Bitmap Heap Scan on event  (cost=14.64..8194.25 rows=10310 width=0) (actual time=0.232..1.381 rows=10081 loops=1)
         Recheck Cond: ((created_at &gt;= '2024-03-01 00:00:00+00'::timestamp with time zone) AND (created_at &lt;= '2024-03-08 00:00:00+00'::timestamp with time zone))
         Rows Removed by Index Recheck: 6844
         Heap Blocks: lossy=261
         Buffers: shared hit=269
         -&gt;  Bitmap Index Scan on idx_event_created_brin  (cost=0.00..12.06 rows=15907 width=0) (actual time=0.017..0.017 rows=2610 loops=1)
               Index Cond: ((created_at &gt;= '2024-03-01 00:00:00+00'::timestamp with time zone) AND (created_at &lt;= '2024-03-08 00:00:00+00'::timestamp with time zone))
               Buffers: shared hit=8
 Planning:
   Buffers: shared hit=4
 Planning Time: 0.032 ms
 Execution Time: 1.757 ms</div>
<p>BRIN là "lossy" — nó thu hẹp về một tập khối rồi kiểm lại (<code>Recheck Cond</code>). Ở đây: đọc <code>lossy=261</code> trang và loại 6.844 dòng khi kiểm lại, 1,8 ms. Nó chỉ chạy nếu cột được sắp về mặt vật lý; trên dữ liệu ngẫu nhiên nó thoái hoá thành Seq Scan. Hoàn hảo cho bảng chuỗi-thời-gian và log chỉ bao giờ thêm vào.</p>

<h3>Phần còn lại của hộp công cụ</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">B-tree (mặc định)</span><span class="v">Bằng, khoảng, sắp xếp, LIKE đầu chuỗi (với collation C hoặc chỉ mục <code>text_pattern_ops</code>). Câu trả lời của bạn 95% thời gian.</span></div>
  <div class="kv"><span class="k">GIN</span><span class="v">"Chứa" trên giá trị phức hợp: jsonb <code>@&gt;</code>, giao mảng <code>&amp;&amp;</code>, full-text <code>@@</code>.</span></div>
  <div class="kv"><span class="k">BRIN</span><span class="v">Bảng khổng lồ, sắp tự nhiên. Kilobyte thay vì megabyte; dữ liệu chỉ-thêm.</span></div>
  <div class="kv"><span class="k">GiST</span><span class="v">Hình học / khoảng / "hàng xóm gần nhất" và chồng lấn — PostGIS, <code>tsrange</code>, ràng buộc loại trừ ("không hai đặt chỗ nào chồng nhau").</span></div>
  <div class="kv"><span class="k">Hash</span><span class="v">Chỉ bằng, không khoảng. Hiếm khi đáng hơn B-tree; phần lớn là hiếu kỳ lịch sử.</span></div>
</div>

<h3>Một chỉ mục unique là một ràng buộc</h3>
<p>Bạn đã tạo những cái này từ Chương 3 mà không gọi chúng là chỉ mục. Một ràng buộc <code>PRIMARY KEY</code> hay <code>UNIQUE</code> <em>chính là</em> một chỉ mục B-tree unique — đó là cách Postgres vừa ép tính duy nhất vừa làm tra cứu nhanh. <code>CREATE UNIQUE INDEX</code> là đúng thứ đó viết trực tiếp:</p>
<pre><code><span class="tok-keyword">CREATE UNIQUE INDEX</span> uq_event_email <span class="tok-keyword">ON</span> event(email);   <span class="tok-comment">-- từ chối trùng VÀ tăng tốc tra cứu</span></code></pre>
<div class="callout ok">Mặc định chọn B-tree. Dùng <strong>GIN</strong> khi bạn hỏi <em>bên trong</em> jsonb/mảng/text, <strong>BRIN</strong> cho chuỗi-thời-gian chỉ-thêm nơi kích thước chỉ mục quan trọng, và <strong>GiST</strong> cho khoảng/hình học/chồng lấn. Và nhớ mọi ràng buộc unique bạn viết đã là một chỉ mục đang làm việc cho bạn.</div>
<div class="note-ct">Điều này ánh xạ thẳng vào trang: tìm thẻ và siêu-dữ-liệu-jsonb cần GIN (Chương 13 nối full-text theo cách này), một bảng event/nhật-ký-kiểm-toán chỉ thêm là ca BRIN kinh điển, và "hai đặt chỗ này không được chồng nhau" là một ràng buộc loại trừ GiST. Đó là nền của Giai đoạn 3 đã đặt xong — chương tới đọc chính bộ lập kế hoạch bằng EXPLAIN, để hiểu <em>vì sao</em> nó chọn mỗi cái này.</div>
<h3>Năm loại chỉ mục và câu hỏi mà mỗi loại trả lời</h3>
<div class="lz-map">
<div class="lz-stage lz-badge">
<span class="lz-node"><span class="lz-ntitle">B-tree</span><span class="lz-nsub">mặc định, và đúng ~95% số lần</span></span>
<span class="lz-nbody">Bằng, khoảng, sắp xếp, <code>LIKE 'tiền tố%'</code> (collation C hoặc <code>text_pattern_ops</code>). Nếu chưa chắc, đây là câu trả lời. Mọi loại khác tồn tại cho những trường hợp B-tree xử lý kém.</span>
</div>
<div class="lz-stage lz-badge">
<span class="lz-node"><span class="lz-ntitle">GIN</span><span class="lz-nsub">nhiều giá trị bên trong MỘT dòng</span></span>
<span class="lz-nbody">Tìm kiếm toàn văn, kiểm chứa của <code>jsonb</code>, thành viên trong mảng. Ghi chậm hơn B-tree vì một dòng cập nhật nhiều mục chỉ mục — cái giá ấy là thật trên bảng nặng ghi.</span>
</div>
<div class="lz-stage lz-badge">
<span class="lz-node"><span class="lz-ntitle">GiST · BRIN · Hash</span><span class="lz-nsub">nhóm chuyên dụng</span></span>
<span class="lz-nbody">GiST cho hình học và khoảng; BRIN cho bảng KHỔNG LỒ mà thứ tự vật lý trùng với cột (chuỗi thời gian chỉ ghi thêm), ở đó nó bé tí và hiệu quả đáng kinh ngạc; Hash chỉ cho phép bằng, và hiếm khi đáng chọn hơn B-tree.</span>
</div>
</div>
<div class="pitfall"><p><strong>Bẫy — đặt chỉ mục GIN lên một cột bị ghi liên tục.</strong> GIN tuyệt vời cho tìm kiếm và đắt để bảo trì: một lần cập nhật MỘT dòng có thể đụng tới hàng chục mục chỉ mục. Trên bảng nhận hàng nghìn lượt ghi mỗi giây, chính việc bảo trì chỉ mục thành nút thắt, và triệu chứng thì gây bối rối — GHI thì chậm đi trong khi cái TÌM KIẾM bạn thêm nó vì nó lại nhanh đẹp. Nếu gặp chuyện đó, <code>fastupdate</code> (mặc định bật) gom việc lại thành lô nhưng khiến một số lần ghi CHẬM DỮ DỘI lúc danh sách chờ được xả. Câu trả lời về mặt cấu trúc thường là chuyển phần tìm kiếm sang một bảng ít bị ghi hơn, hoặc chấp nhận một chỉ mục tìm kiếm hơi cũ do một job nền cập nhật.</p></div>
<a class="link-card codelab" href="/code-lab/postgresql${REF}" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Chương tới: EXPLAIN & bộ lập kế hoạch truy vấn</span><span class="lc-sub">Đọc ước lượng chi phí, chiến lược join, và vì sao bộ lập kế hoạch chọn plan đó.</span></span>
</a>
</div>
`,
    },

    /* ─────────────────────────── 9.5 Quiz ─────────────────────────── */
    {
      title: '9.5 — Chapter 9 quiz|||9.5 — Kiểm tra Chương 9',
      slug: 'postgresql-9-5-quiz',
      type: 'QUIZ',
      isFreePreview: true,
      description: 'Tám câu về B-tree, đọc EXPLAIN ANALYZE, chỉ mục tổ hợp & thứ tự cột, covering, độ chọn lọc, partial index, chi phí ghi, và các loại chỉ mục.',
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Quiz</span>
<h2>Check what stuck</h2>
<p class="lead">Eight questions on indexes and reading query plans. Answer from memory; the questions follow the lesson order.</p>
<div class="callout ok">Aim for 7/8. The two that matter most in real work: the left-prefix rule for composite indexes (9.2), and that an index only helps a <em>selective</em> query — the planner is right to Seq Scan a common value (9.3).</div>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Kiểm tra</span>
<h2>Xem thử đọng lại được gì</h2>
<p class="lead">Tám câu về chỉ mục và đọc plan truy vấn. Trả lời bằng trí nhớ; các câu theo thứ tự bài.</p>
<div class="callout ok">Hãy nhắm 7/8. Hai câu quan trọng nhất trong việc thật: luật tiền-tố-trái cho chỉ mục tổ hợp (9.2), và việc một chỉ mục chỉ giúp truy vấn <em>chọn lọc</em> — bộ lập kế hoạch Seq Scan một giá trị phổ biến là đúng (9.3).</div>
</div>
`,
      quiz: {
        timeLimitSeconds: 720,
        questions: [
          {
            question: 'In an EXPLAIN ANALYZE plan, "Rows Removed by Filter: 499999" on a Seq Scan tells you what?|||Trong một plan EXPLAIN ANALYZE, "Rows Removed by Filter: 499999" trên một Seq Scan cho bạn biết gì?',
            options: [
              'PostgreSQL deleted 499,999 non-matching rows from the table during the scan|||PostgreSQL đã xoá 499.999 dòng không khớp khỏi bảng khi chạy truy vấn này',
              'PostgreSQL inspected and discarded 499,999 rows that failed the condition|||PostgreSQL đã xét và loại bỏ 499.999 dòng không khớp bộ lọc truy vấn',
              'PostgreSQL found 499,999 matching rows in the table before limiting output|||PostgreSQL đã tìm thấy 499.999 dòng khớp trong bảng trước khi giới hạn',
              'PostgreSQL bypassed 499,999 rows without reading their table pages|||PostgreSQL đã bỏ qua 499.999 dòng mà không cần đọc các trang bảng',
            ],
            correctIndex: 1,
            explanation: 'On a Seq Scan, "Rows Removed by Filter: 499999" means PostgreSQL inspected 499,999 rows and discarded them for not matching the filter, which is a classic sign of a missing index on a large table. "Removed" means filtered out of the query output, not deleted from the table. It counts discarded rows rather than matching rows before a limit, and a Seq Scan reads every table page rather than skipping rows early.|||Trên một Seq Scan, "Rows Removed by Filter: 499999" cho thấy PostgreSQL đã xét 499.999 dòng rồi loại bỏ vì không khớp bộ lọc, dấu hiệu kinh điển của việc thiếu chỉ mục trên bảng lớn. "Removed" nghĩa là loại khỏi kết quả truy vấn chứ không phải xoá khỏi bảng. Con số này đếm dòng bị loại chứ không phải dòng khớp trước khi giới hạn, và Seq Scan phải đọc mọi trang bảng thay vì bỏ qua sớm.',
            points: 1,
          },
          {
            question: 'PostgreSQL\'s default index type is best for?|||Loại chỉ mục mặc định của PostgreSQL tốt nhất cho?',
            options: [
              'GIN: containment queries inside `jsonb` objects, array elements, and full-text search|||GIN: truy vấn chứa bên trong dữ liệu `jsonb`, phần tử mảng và tìm kiếm toàn văn',
              'B-tree: equality lookups, range scans, sorting, and prefix `LIKE` pattern searches|||B-tree: so sánh bằng, truy vấn khoảng, sắp xếp và khớp `LIKE` theo tiền tố',
              'GiST: geometric overlaps, nearest-neighbor lookups, and range exclusion checks|||GiST: kiểm tra chồng lấn hình học, tìm điểm gần nhất và khoảng loại trừ',
              'BRIN: compact block summaries on huge append-only tables with natural order|||BRIN: tóm tắt theo khối cho bảng rất lớn chỉ thêm vào có thứ tự tự nhiên',
            ],
            correctIndex: 1,
            explanation: 'PostgreSQL defaults to B-tree indexes, which handle equality, range comparisons, sorting, and prefix `LIKE` when using `C` collation or `text_pattern_ops`. `GIN` is built for containment inside `jsonb`, arrays, and full-text search rather than being the default. `GiST` targets geometric overlaps and range exclusions, while `BRIN` summarizes large append-only tables ordered on disk.|||Loại chỉ mục mặc định của PostgreSQL là B-tree, phù hợp cho so sánh bằng, truy vấn khoảng, sắp xếp và lọc `LIKE` theo tiền tố khi dùng collation `C` hoặc `text_pattern_ops`. `GIN` chuyên cho truy vấn chứa trong `jsonb`, mảng và tìm kiếm toàn văn chứ không phải mặc định. `GiST` dùng cho chồng lấn hình học và ràng buộc loại trừ khoảng, còn `BRIN` dành cho bảng rất lớn chỉ thêm vào có thứ tự tự nhiên.',
            points: 1,
          },
          {
            question: 'A composite index on (user_id, created_at) can efficiently serve which query?|||Một chỉ mục tổ hợp trên (user_id, created_at) phục vụ hiệu quả truy vấn nào?',
            options: [
              'WHERE created_at = X (only the second column)|||WHERE created_at = X (chỉ cột thứ hai)',
              'WHERE user_id = 42 ORDER BY created_at (a left prefix)|||WHERE user_id = 42 ORDER BY created_at (một tiền tố trái)',
              'Any query on either column alone|||Bất kỳ truy vấn nào trên một trong hai cột',
              'Only WHERE user_id = 42 AND created_at = X, nothing else|||Chỉ WHERE user_id = 42 AND created_at = X, không gì khác',
            ],
            correctIndex: 1,
            explanation: 'A composite B-tree index on `(user_id, created_at)` sorts entries by `user_id` first and then by `created_at` within each user, so `WHERE user_id = 42 ORDER BY created_at` uses the left prefix to filter and read rows already sorted. Querying `created_at` alone skips the leading column, so PostgreSQL cannot seek directly; the same holds for arbitrary single-column queries. (PostgreSQL 18 can sometimes skip-scan it when the first column has few values.) It also serves left-prefix filters like `WHERE user_id = 42`, not just exact equality on both columns.|||Chỉ mục B-tree tổ hợp trên `(user_id, created_at)` sắp xếp theo `user_id` trước rồi theo `created_at` trong từng người dùng, nên `WHERE user_id = 42 ORDER BY created_at` tận dụng tiền tố trái để vừa lọc vừa lấy thứ tự đã sắp. Lọc riêng `created_at` thiếu cột đầu nên không nhảy tìm trực tiếp được, và vì vậy nó cũng không phục vụ mọi truy vấn trên từng cột riêng lẻ. (PostgreSQL 18 đôi khi vẫn dùng được nhờ skip scan, khi cột đầu có ít giá trị.) Ngoài so bằng cả hai cột, nó vẫn phục vụ tốt các truy vấn tiền tố trái như `WHERE user_id = 42`.',
            points: 1,
          },
          {
            question: 'An "Index Only Scan" with "Heap Fetches: 0" means?|||Một "Index Only Scan" với "Heap Fetches: 0" nghĩa là?',
            options: [
              'PostgreSQL returned zero matching rows, so it skipped reading any heap pages|||PostgreSQL không tìm thấy dòng nào khớp nên bỏ qua việc đọc các trang heap',
              'PostgreSQL answered the query from the index without reading table pages|||PostgreSQL trả lời truy vấn từ chính chỉ mục mà không đọc trang bảng',
              'PostgreSQL read all required table pages from shared buffers instead of disk|||PostgreSQL đã đọc các trang bảng cần thiết từ shared buffers thay vì đĩa',
              'PostgreSQL filtered keys in the index and deferred heap reads until sorting|||PostgreSQL lọc khoá trên chỉ mục rồi hoãn việc đọc heap sang bước sắp xếp',
            ],
            correctIndex: 1,
            explanation: 'In an Index Only Scan, every column the query needs is already in the index (often via `INCLUDE`), and `Heap Fetches: 0` means PostgreSQL verified visibility from the visibility map and answered without reading table pages. It does not mean zero rows matched, since matching rows can still be returned from the index. It also does not mean heap pages were read from shared buffers or deferred until sorting, because no heap fetches occurred.|||Với Index Only Scan, mọi cột truy vấn cần đều đã nằm trong chỉ mục (thường nhờ `INCLUDE`), và `Heap Fetches: 0` nghĩa là PostgreSQL kiểm tra tính khả kiến qua visibility map rồi trả lời mà không đọc trang bảng. Điều này không có nghĩa là không có dòng nào khớp, vì các dòng khớp vẫn được trả từ chỉ mục. Nó cũng không có nghĩa là đọc trang bảng từ shared buffers hay hoãn đọc heap sang bước sắp xếp, vì không hề có lượt đọc heap nào xảy ra.',
            points: 1,
          },
          {
            question: 'Why does WHERE lower(email) = \'x\' not use a plain index on email?|||Vì sao WHERE lower(email) = \'x\' không dùng một chỉ mục thường trên email?',
            options: [
              'Calling `lower()` in `WHERE` prevents PostgreSQL from using any index on that table|||Gọi `lower()` trong `WHERE` làm PostgreSQL vô hiệu hoá mọi chỉ mục trên bảng này',
              'The index stores sorted `email` values, not the computed `lower(email)` results|||Chỉ mục lưu các giá trị `email` đã sắp xếp, không lưu kết quả `lower(email)`',
              'A plain index on `email` cannot match `lower()` unless the column uses `C` collation|||Chỉ mục thường trên `email` không khớp `lower()` trừ khi cột dùng collation `C`',
              'Plain B-tree indexes store hashed `email` values instead of sorted text keys|||Chỉ mục B-tree thường lưu giá trị băm của `email` thay vì chuỗi đã sắp xếp',
            ],
            correctIndex: 1,
            explanation: 'A plain B-tree index on `email` stores raw `email` values in sorted order, not `lower(email)`, so PostgreSQL cannot seek into it; creating an expression index on `lower(email)` followed by `ANALYZE` fixes this. Calling `lower()` in `WHERE` does not disable other indexes on the table. `C` collation affects prefix `LIKE`, not case folding with `lower()`, and B-tree indexes store sorted keys rather than hashes.|||Chỉ mục B-tree thường trên `email` lưu các giá trị `email` gốc đã sắp xếp chứ không lưu `lower(email)`, nên PostgreSQL không thể tra cứu trực tiếp; cách sửa là tạo expression index trên `lower(email)` rồi chạy `ANALYZE`. Gọi `lower()` trong `WHERE` không vô hiệu hoá mọi chỉ mục khác trên bảng. Collation `C` liên quan đến `LIKE` đầu chuỗi chứ không giải quyết `lower()`, và B-tree lưu khoá đã sắp xếp thay vì giá trị băm.',
            points: 1,
          },
          {
            question: 'The planner chooses a Seq Scan for WHERE status = \'active\' (66% of rows) but an index for \'pending\' (1%). Why?|||Bộ lập kế hoạch chọn Seq Scan cho WHERE status = \'active\' (66% dòng) nhưng chỉ mục cho \'pending\' (1%). Vì sao?',
            options: [
              'The index omits frequent values like `\'active\'` automatically to keep the index size small|||Chỉ mục tự động bỏ qua giá trị phổ biến như `\'active\'` để giữ kích thước trên đĩa nhỏ',
              'Reading `\'active\'` hits nearly every table page, so a sequential scan costs less than an index|||Lọc `\'active\'` chạm gần hết các trang bảng nên quét tuần tự tốn ít chi phí hơn dùng chỉ mục',
              'Stale table statistics prevent the planner from seeing that `\'active\'` is in the index|||Thống kê bảng bị cũ khiến bộ lập kế hoạch không thấy các mục `\'active\'` trong chỉ mục',
              'A B-tree index stops tracking duplicate `\'active\'` values once they exceed half the table|||Chỉ mục B-tree ngừng lưu giá trị trùng `\'active\'` khi chúng vượt quá một nửa số dòng',
            ],
            correctIndex: 1,
            explanation: 'Because `\'active\'` matches 66% of rows spread across almost every table page, using an index would read index pages plus nearly the entire table, making a sequential scan cheaper; `\'pending\'` at 1% is selective enough for the index to win. Plain B-tree indexes store all values including frequent duplicates rather than omitting them. This choice reflects accurate statistics in `pg_stats`, not outdated statistics.|||Vì `\'active\'` chiếm 66% số dòng và rải khắp gần như mọi trang bảng, dùng chỉ mục sẽ phải đọc thêm trang chỉ mục cộng gần hết cả bảng nên quét tuần tự rẻ hơn; còn `\'pending\'` chỉ 1% nên đủ chọn lọc để chỉ mục thắng. Chỉ mục B-tree thường lưu mọi giá trị kể cả giá trị phổ biến hay trùng lặp chứ không tự bỏ qua. Quyết định này đến từ thống kê chính xác trong `pg_stats`, không phải do thống kê bị cũ.',
            points: 1,
          },
          {
            question: 'What is the main trade-off of adding many indexes to a table?|||Đánh đổi chính của việc thêm nhiều chỉ mục vào một bảng là gì?',
            options: [
              'Read queries become slower because PostgreSQL scans all indexes before the table|||Các truy vấn đọc chậm đi vì PostgreSQL phải quét hết các chỉ mục trước khi đọc bảng',
              'Write operations become slower and disk usage grows as PostgreSQL maintains the indexes|||Các thao tác ghi chậm đi và dung lượng đĩa tăng vì PostgreSQL phải duy trì các chỉ mục',
              'Table constraints lose reliability when multiple indexes cover overlapping columns|||Các ràng buộc trên bảng mất hiệu lực khi nhiều chỉ mục cùng phủ lên những cột trùng',
              'Read queries return stale results when extra indexes fall behind recent table edits|||Các truy vấn đọc trả về dữ liệu cũ khi những chỉ mục thêm vào cập nhật chậm hơn bảng',
            ],
            correctIndex: 1,
            explanation: 'Adding many indexes grows disk usage and slows writes overall: `INSERT` adds entries to matching indexes, `UPDATE` modifies indexes when indexed columns change or a HOT update cannot happen, and `DELETE` creates dead entries that `VACUUM` must clean up later. Extra indexes do not make PostgreSQL scan all of them on reads, because the planner picks only what benefits a query. Overlapping indexes do not weaken table constraints, which are enforced independently. Indexes stay consistent with table changes in the same transaction rather than lagging behind with stale rows.|||Thêm nhiều chỉ mục làm tăng dung lượng đĩa và tạo gánh nặng cho thao tác ghi: `INSERT` chèn mục vào các chỉ mục phù hợp, `UPDATE` phải cập nhật chỉ mục khi sửa cột có chỉ mục hoặc không thể HOT update, còn `DELETE` để lại mục thừa cho `VACUUM` dọn sau. Nhiều chỉ mục không buộc PostgreSQL quét hết chúng khi đọc, vì bộ lập kế hoạch chỉ chọn chỉ mục có lợi cho truy vấn. Các chỉ mục phủ cột trùng cũng không làm mất hiệu lực ràng buộc bảng, vì ràng buộc được kiểm tra độc lập. Ngoài ra, chỉ mục được đồng bộ với thay đổi của bảng trong cùng giao dịch nên không bị chậm nhịp hay trả về dữ liệu cũ.',
            points: 1,
          },
          {
            question: 'Which index type would you use to query inside a jsonb column with the @> containment operator?|||Bạn dùng loại chỉ mục nào để truy vấn bên trong một cột jsonb với toán tử chứa @>?',
            options: [
              'B-tree|||B-tree',
              'GIN|||GIN',
              'BRIN|||BRIN',
              'Hash|||Hash',
            ],
            correctIndex: 1,
            explanation: '`GIN` (Generalized Inverted Index) indexes individual keys and elements inside composite values such as `jsonb`, arrays, and full-text documents, so it directly supports the `@>` containment operator. `B-tree` sorts whole scalar values and cannot inspect elements inside a `jsonb` document. `BRIN` stores block-level min/max summaries for huge naturally ordered tables, while `Hash` only supports exact equality on whole values.|||`GIN` (Generalized Inverted Index) đánh chỉ mục từng khoá và phần tử bên trong giá trị phức hợp như `jsonb`, mảng và văn bản toàn văn, nên hỗ trợ trực tiếp toán tử chứa `@>`. `B-tree` sắp xếp toàn bộ giá trị vô hướng nên không tra được phần tử bên trong `jsonb`. `BRIN` lưu tóm tắt theo khối cho bảng lớn có thứ tự tự nhiên, còn `Hash` chỉ hỗ trợ so sánh bằng trên cả giá trị.',
            points: 1,
          },
        ],
      },
    },
  ],
};
