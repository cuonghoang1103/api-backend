/**
 * PostgreSQL — Chương 14: Kết nối, pool & vận hành (Giai đoạn 4 — Trên production).
 * Giá kết nối đo thật bằng driver pg: 6,765 ms/truy vấn khi mở mới vs 0,425 ms khi tái
 * dùng (15,9×), pool max 10 → 0,442 ms · cạn kết nối THẬT ở đúng 100 (role thường: 97):
 * "sorry, too many clients already" · bài toán 12 client × pool 10 = 120 > 100 của
 * chính cuongthai.com (nêu ở s00-intro) · autovacuum ngưỡng 50 + 0,2×n ·
 * pg_stat_statements: truy vấn 2 lượt ăn 103,3 ms; câu rẻ gọi 20.005 lượt ăn 1.048,5 ms.
 * Output CHẠY THẬT trên PostgreSQL 17.11 (agent c14 chạy lại 26/10/2026; trước đó 16.13).
 * Slide + giảng: giang/pg-14-1…4.mjs (deck pg-14-1…4).
 * LUẬT: < > trong code/out → &lt; &gt;; & → &amp;; backtick → &#96;; ${ → \${.
 * Khối .out LUÔN đóng </div> (KHÔNG </code></pre>).
 */
import G141 from './giang/pg-14-1.mjs';
import G142 from './giang/pg-14-2.mjs';
import G143 from './giang/pg-14-3.mjs';
import G144 from './giang/pg-14-4.mjs';

const REF = '?ref=%2Fcourses%2Fpostgresql%2Flearn&reflabel=PostgreSQL';

export default {
  title: 'Chapter 14 — Connections, pooling & operating|||Chương 14 — Kết nối, pool & vận hành',
  description: 'Chương đầu tiên không nói về việc viết SQL mà về việc GIỮ CHO một cơ sở dữ liệu sống. Một kết nối tốn bao nhiêu, vì sao hết kết nối là kiểu sập phổ biến nhất của một app Node.js, pool ở tầng app so với PgBouncer, autovacuum và bloat, và ba khung nhìn thống kê trả lời được câu hỏi "sao nó chậm thế".',
  lessons: [
    /* ─────────────────────────── 14.1 ─────────────────────────── */
    {
      title: '14.1 — What a connection costs|||14.1 — Một kết nối tốn những gì',
      slug: 'postgresql-14-1-gia-ket-noi',
      type: 'LESSON',
      isFreePreview: true,
      description: 'PostgreSQL cấp cho mỗi kết nối một TIẾN TRÌNH của hệ điều hành, chứ không phải một luồng. Đo thật bằng driver pg: mở kết nối mới cho từng truy vấn đắt gấp 15,9 lần tái dùng, và máy chủ từ chối ở đúng kết nối thứ 100 (role thường: 97) bằng một thông báo bạn sẽ nhận ra.',
      content: `${G141}
<div class="ml-en">
<span class="eyebrow">Chapter 14 · Lesson 14.1 · Phase 4 — In production</span>
<h2>One connection is one process</h2>
<p class="lead">Everything so far assumed you had a connection. This chapter is about the connection itself, and it starts with the fact that shapes every decision downstream: <strong>PostgreSQL forks an operating-system process for each client connection.</strong> Not a thread, not a lightweight handle — a real process with its own memory.</p>
<p>That is a deliberate design choice with real benefits (a crashing backend cannot corrupt the others), and it makes connections expensive enough that managing them is a first-class production concern.</p>

<h3>Measure it</h3>
<p>Three ways of running 50 trivial queries from Node.js with the <code>pg</code> driver, against the same local server:</p>
<pre><code class="language-javascript"><span class="tok-comment">// A. một kết nối MỚI cho mỗi truy vấn</span>
<span class="tok-keyword">for</span> (<span class="tok-keyword">let</span> i = 0; i &lt; 50; i++) {
  <span class="tok-keyword">const</span> c = <span class="tok-keyword">new</span> pg.Client(CFG);
  <span class="tok-keyword">await</span> c.connect(); <span class="tok-keyword">await</span> c.query(<span class="tok-string">'SELECT 1'</span>); <span class="tok-keyword">await</span> c.end();
}
<span class="tok-comment">// B. MỘT kết nối, tái dùng</span>
<span class="tok-comment">// C. pool (max 10)</span></code></pre>
<div class="out">A. new connection per query :   338.25 ms for 50 → 6.765 ms/query
B. one connection, reused   :    21.27 ms for 50 → 0.425 ms/query
C. pool (max 10)            :    22.09 ms for 50 → 0.442 ms/query

→ opening a new connection costs 15.9× a reused one</div>
<p>Read the middle number: the query itself takes <strong>0.425 ms</strong>. Opening a connection to run it takes <strong>6.8 ms</strong> — so about 94% of the time was setup, on a server on the same machine (PostgreSQL 17.11 in Docker, node-postgres 8.13.1) with no real network in between. Across a real network, TLS handshake included, the gap is wider.</p>
<p>Line C is the important one. A pool costs 0.442 ms — essentially the same as a hand-managed single connection — while still letting many requests run at once. <strong>That is the whole argument for pooling, in one measurement.</strong></p>

<h3>The wall: max_connections</h3>
<p>The server will not fork processes forever. Ask it where the limit is:</p>
<pre><code class="language-sql"><span class="tok-keyword">SHOW</span> max_connections;
<span class="tok-keyword">SHOW</span> superuser_reserved_connections;</code></pre>
<div class="out"> max_connections 
-----------------
 100
(1 row)

 superuser_reserved_connections 
--------------------------------
 3
(1 row)</div>
<p>100 is the default, and it is what cuongthai.com runs in production. Now open connections in a loop until it refuses:</p>
<div class="out">[postgres] opened 100 connections before failing
ERROR 53300: sorry, too many clients already

[app] opened 97 connections before failing
ERROR 53300: remaining connection slots are reserved for roles with the SUPERUSER attribute</div>
<p><code>sorry, too many clients already</code> is one of the most recognisable failures in production PostgreSQL, and it does not degrade gracefully — every new request fails instantly, including the one you would use to investigate. That is what <code>superuser_reserved_connections</code> protects: three slots kept back so an administrator can still get in and see what happened. (The first loop reached 100 because it connected <em>as</em> a superuser and so could use the reserve; the same loop as an ordinary role <code>app</code> stopped at 97 with a different message — both are SQLSTATE 53300.)</p>

<h3>The arithmetic that causes it</h3>
<p>The limit is not usually reached by one greedy client. It is reached by multiplication:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Each process has its own pool</span><span class="lz-d">A pool size of 10 is per Node.js process, not per application. Two containers means two pools.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Count every process that connects</span><span class="lz-d">Web containers, background workers, cron jobs, a migration runner, your own <code>psql</code>, a metrics exporter, and any admin tool.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Multiply, then compare</span><span class="lz-d">cuongthai.com's own case, from Chapter 0: <strong>12 clients × pool 10 = 120 &gt; the 100-connection limit.</strong> The system is over-subscribed at rest — it only survives because all 12 are rarely busy at once, which is precisely why the failure arrives during a traffic spike rather than during testing.</span></div>
</div>
<div class="callout warn">The dangerous property of this bug is that it is invisible until it is total. Under normal load the pools sit half-empty and nothing looks wrong. The first time every client is busy simultaneously, the 101st connection fails — and because a failing health check often triggers a restart, which opens fresh connections, the system can drive itself further into the wall.</div>

<h3>Check your real usage</h3>
<pre><code class="language-sql"><span class="tok-keyword">SELECT</span> count(*) <span class="tok-keyword">AS</span> dang_dung,
       (<span class="tok-keyword">SELECT</span> setting::int <span class="tok-keyword">FROM</span> pg_settings <span class="tok-keyword">WHERE</span> name=<span class="tok-string">'max_connections'</span>) <span class="tok-keyword">AS</span> toi_da
<span class="tok-keyword">FROM</span> pg_stat_activity;</code></pre>
<div class="out"> dang_dung | toi_da
-----------+--------
        11 |    100
(1 row)</div>
<p>Careful: unfiltered, <code>pg_stat_activity</code> also lists PostgreSQL's own helper processes — the 11 above were 6 client connections plus 5 helpers; add <code>WHERE backend_type = 'client backend'</code>. Run that against production and group it by <code>usename</code> and <code>application_name</code> to find out who is actually holding the connections. Very often the answer is a service nobody remembered was connected.</p>
<div class="pitfall"><p><strong>Trap — "fixing" connection exhaustion by raising <code>max_connections</code>.</strong> It looks like the obvious remedy and it is usually the wrong one. Every connection slot costs memory whether used or not, and each <em>active</em> backend can allocate <code>work_mem</code> — potentially several times over for a query with multiple sorts or hashes. Raising the limit to 500 on a 6 GB VPS converts a clean "too many clients" error into the operating-system OOM killer terminating the postmaster, which is a far worse outage: the first failure refuses new work while protecting what is running, the second takes the database down entirely. Beyond roughly a few hundred backends, PostgreSQL also spends a growing share of its time on cross-process bookkeeping, so throughput <em>falls</em> as you add connections. The real fixes are the next lesson's: pool properly, size the pools to what the server can serve, and put PgBouncer in front when process count is genuinely large.</p></div>
<a class="link-card codelab" href="/code-lab/postgresql${REF}" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Practice: measure the 15.9× yourself, then hit the wall on purpose</span><span class="lc-sub">The Code Lab track ships the Node.js script that produced both outputs.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/nodejs/learn?lessonSlug=nodejs-7-1-ket-noi-va-pool" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Applied in Node.js — lesson 7.1 — Why a database, and what one connection really costs</span><span class="lc-sub">The Node.js course uses this inside a real API, through Prisma. Same: one process per connection (seen with ps), what opening a connection costs, and the server refusing connection 101. There you add: the same limits measured from a Node API: 8.36 ms vs 0.41 ms per query, 97 slots for a normal role vs 100 for a superuser, 12 PrismaClient × pool 10 failing with 53300, a client created per request, the slow first request. This lesson adds what that one does not: the database side: a backend's memory, the connection handshake, and the multiplication that exhausts connections in production.</span></span>
  <span class="lc-cta">OPEN NODE.JS LESSON →</span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/api-design/learn?lessonSlug=api-12-2-xay-dung" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Applied in API Design — lesson 12.3: one pool, transactions and rules the database enforces</span><span class="lc-sub">The same budget in an API running on two instances: 2 × 10 + a worker’s 10 + the relay + a migration runner = 32 of 97 slots; a pool that waits forever vs one that gives up after 500 ms and answers 503; one transaction per booking.</span></span>
  <span class="lc-cta">OPEN LESSON →</span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 14 · Bài 14.1 · Giai đoạn 4 — Trên production</span>
<h2>Một kết nối là một TIẾN TRÌNH</h2>
<p class="lead">Mọi thứ tới giờ đều giả định rằng bạn ĐÃ có một kết nối. Chương này nói về chính cái kết nối đó, và nó bắt đầu bằng sự thật định hình mọi quyết định phía sau: <strong>PostgreSQL fork một TIẾN TRÌNH của hệ điều hành cho mỗi kết nối client.</strong> Không phải một luồng, không phải một handle nhẹ — một tiến trình thật với bộ nhớ riêng.</p>
<p>Đó là một lựa chọn thiết kế có chủ đích và có lợi ích thật (một backend sập không làm hỏng những cái khác), và nó làm cho kết nối đắt đủ để việc QUẢN LÝ chúng trở thành mối bận tâm hạng nhất trên production.</p>

<h3>Đo nó</h3>
<p>Ba cách chạy 50 truy vấn tầm thường từ Node.js bằng driver <code>pg</code>, tới cùng một máy chủ cục bộ:</p>
<pre><code class="language-javascript"><span class="tok-comment">// A. một kết nối MỚI cho mỗi truy vấn</span>
<span class="tok-keyword">for</span> (<span class="tok-keyword">let</span> i = 0; i &lt; 50; i++) {
  <span class="tok-keyword">const</span> c = <span class="tok-keyword">new</span> pg.Client(CFG);
  <span class="tok-keyword">await</span> c.connect(); <span class="tok-keyword">await</span> c.query(<span class="tok-string">'SELECT 1'</span>); <span class="tok-keyword">await</span> c.end();
}
<span class="tok-comment">// B. MỘT kết nối, tái dùng</span>
<span class="tok-comment">// C. pool (max 10)</span></code></pre>
<div class="out">A. new connection per query :   338.25 ms for 50 → 6.765 ms/query
B. one connection, reused   :    21.27 ms for 50 → 0.425 ms/query
C. pool (max 10)            :    22.09 ms for 50 → 0.442 ms/query

→ opening a new connection costs 15.9× a reused one</div>
<p>Đọc con số ở giữa: bản thân truy vấn tốn <strong>0,425 ms</strong>. Mở một kết nối để chạy nó tốn <strong>6,8 ms</strong> — tức khoảng 94% thời gian là khâu chuẩn bị, trên một máy chủ nằm CÙNG máy (PostgreSQL 17.11 trong Docker, node-postgres 8.13.1), không có mạng thật ở giữa. Qua mạng thật, kèm bắt tay TLS, khoảng cách còn rộng hơn.</p>
<p>Dòng C mới là dòng quan trọng. Một pool tốn 0,442 ms — gần như đúng bằng một kết nối đơn tự quản — mà vẫn cho phép nhiều request chạy cùng lúc. <strong>Đó là toàn bộ lý lẽ cho việc dùng pool, gói trong một phép đo.</strong></p>

<h3>Bức tường: max_connections</h3>
<p>Máy chủ sẽ không fork tiến trình mãi mãi. Hỏi nó xem giới hạn nằm ở đâu:</p>
<pre><code class="language-sql"><span class="tok-keyword">SHOW</span> max_connections;
<span class="tok-keyword">SHOW</span> superuser_reserved_connections;</code></pre>
<div class="out"> max_connections 
-----------------
 100
(1 row)

 superuser_reserved_connections 
--------------------------------
 3
(1 row)</div>
<p>100 là mặc định, và đó cũng là con số cuongthai.com đang chạy trên production. Giờ mở kết nối trong một vòng lặp cho tới khi nó từ chối:</p>
<div class="out">[postgres] opened 100 connections before failing
ERROR 53300: sorry, too many clients already

[app] opened 97 connections before failing
ERROR 53300: remaining connection slots are reserved for roles with the SUPERUSER attribute</div>
<p><code>sorry, too many clients already</code> là một trong những kiểu hỏng dễ nhận ra nhất của PostgreSQL trên production, và nó KHÔNG suy giảm mềm — mọi request mới đều hỏng ngay lập tức, kể cả cái mà bạn định dùng để đi điều tra. Đó chính là thứ mà <code>superuser_reserved_connections</code> bảo vệ: ba suất được giữ lại để một quản trị viên vẫn vào được và xem chuyện gì đã xảy ra. (Vòng lặp đầu chạm được 100 vì nó kết nối VỚI TƯ CÁCH superuser nên dùng được cả phần dự trữ; cùng vòng lặp đó bằng role thường <code>app</code> dừng ở 97 với một thông báo khác — cả hai đều là mã 53300.)</p>

<h3>Phép tính gây ra nó</h3>
<p>Giới hạn thường không bị chạm bởi MỘT client tham lam. Nó bị chạm bởi PHÉP NHÂN:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Mỗi tiến trình có pool RIÊNG</span><span class="lz-d">Pool cỡ 10 là tính theo từng tiến trình Node.js, không phải theo cả ứng dụng. Hai container nghĩa là hai pool.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Đếm MỌI tiến trình có kết nối</span><span class="lz-d">Container web, worker chạy nền, job cron, bộ chạy migration, chính cái <code>psql</code> của bạn, một exporter đo đạc, và mọi công cụ quản trị.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Nhân lên, rồi so</span><span class="lz-d">Chính trường hợp của cuongthai.com, nêu ở Chương 0: <strong>12 client × pool 10 = 120 &gt; giới hạn 100 kết nối.</strong> Hệ thống đã vượt mức ngay khi đứng yên — nó chỉ sống được vì hiếm khi cả 12 cùng bận một lúc, và đó chính xác là lý do sự cố tới vào lúc lưu lượng tăng vọt chứ không phải lúc đang test.</span></div>
</div>
<div class="callout warn">Tính chất nguy hiểm của con bug này là nó VÔ HÌNH cho tới khi nó TOÀN PHẦN. Ở tải bình thường các pool nằm vơi một nửa và chẳng có gì trông có vẻ sai. Lần đầu tiên mọi client cùng bận đồng thời, kết nối thứ 101 hỏng — và vì một health check hỏng thường kích hoạt restart, mà restart thì mở kết nối mới, hệ thống có thể tự lái mình đâm sâu hơn vào tường.</div>

<h3>Kiểm mức dùng THẬT của bạn</h3>
<pre><code class="language-sql"><span class="tok-keyword">SELECT</span> count(*) <span class="tok-keyword">AS</span> dang_dung,
       (<span class="tok-keyword">SELECT</span> setting::int <span class="tok-keyword">FROM</span> pg_settings <span class="tok-keyword">WHERE</span> name=<span class="tok-string">'max_connections'</span>) <span class="tok-keyword">AS</span> toi_da
<span class="tok-keyword">FROM</span> pg_stat_activity;</code></pre>
<div class="out"> dang_dung | toi_da
-----------+--------
        11 |    100
(1 row)</div>
<p>Cẩn thận: không lọc thì <code>pg_stat_activity</code> liệt kê cả các tiến trình trợ thủ của PostgreSQL — con số 11 ở trên là 6 kết nối client cộng 5 tiến trình trợ thủ; thêm <code>WHERE backend_type = 'client backend'</code>. Chạy câu đó trên production rồi gom nhóm theo <code>usename</code> và <code>application_name</code> để tìm xem AI đang thật sự giữ các kết nối. Rất thường xuyên câu trả lời là một service mà không ai nhớ là nó còn đang cắm vào.</p>
<div class="pitfall"><p><strong>Bẫy — "sửa" việc cạn kết nối bằng cách TĂNG <code>max_connections</code>.</strong> Nó trông như phương thuốc hiển nhiên và thường là phương thuốc SAI. Mỗi suất kết nối tốn bộ nhớ dù có dùng hay không, và mỗi backend ĐANG HOẠT ĐỘNG có thể cấp phát <code>work_mem</code> — có khi vài lần cho một truy vấn có nhiều phép sắp hoặc băm. Nâng giới hạn lên 500 trên một VPS 6 GB là biến một lỗi "too many clients" sạch sẽ thành việc OOM killer của hệ điều hành giết postmaster, và đó là sự cố TỆ HƠN NHIỀU: lỗi thứ nhất từ chối việc mới trong khi vẫn bảo vệ những gì đang chạy, lỗi thứ hai hạ gục cả cơ sở dữ liệu. Vượt quá khoảng vài trăm backend, PostgreSQL còn tiêu ngày càng nhiều thời gian cho việc sổ sách giữa các tiến trình, nên thông lượng GIẢM khi bạn thêm kết nối. Cách sửa thật nằm ở bài sau: dùng pool cho đúng, chỉnh cỡ pool theo đúng cái máy chủ phục vụ nổi, và đặt PgBouncer phía trước khi số tiến trình thật sự lớn.</p></div>
<a class="link-card codelab" href="/code-lab/postgresql${REF}" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Thực hành: tự đo con số 15,9 lần, rồi cố tình đâm vào tường</span><span class="lc-sub">Nhánh Code Lab kèm sẵn script Node.js đã sinh ra cả hai output.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/nodejs/learn?lessonSlug=nodejs-7-1-ket-noi-va-pool" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Áp vào Node.js — bài 7.1 — Vì sao cần cơ sở dữ liệu, và một kết nối thật sự tốn gì</span><span class="lc-sub">Khoá Node.js dùng đúng phần này trong một API thật, qua Prisma. Giống: mỗi kết nối là một tiến trình (thấy bằng ps), mở một kết nối tốn gì, và máy chủ từ chối kết nối thứ 101. Ở đó học thêm: cùng các giới hạn đó đo từ một API Node: 8,36 ms vs 0,41 ms mỗi truy vấn, 97 chỗ cho vai thường vs 100 cho superuser, 12 PrismaClient × pool 10 hỏng với 53300, client tạo trong mỗi request, request đầu chậm. Bài này có thứ bài kia không có: phía cơ sở dữ liệu: bộ nhớ của một backend, màn bắt tay kết nối, và phép nhân làm cạn kết nối trên production.</span></span>
  <span class="lc-cta">MỞ BÀI NODE.JS →</span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/api-design/learn?lessonSlug=api-12-2-xay-dung" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Áp vào API Design — bài 12.3: một pool, transaction và luật do CSDL giữ</span><span class="lc-sub">Cùng ngân sách đó trong một API chạy hai instance: 2 × 10 + 10 của worker + relay + bộ chạy migration = 32 trên 97 chỗ; pool chờ mãi so với pool bỏ cuộc sau 500 ms và trả 503; mỗi lượt đặt một transaction.</span></span>
  <span class="lc-cta">MỞ BÀI →</span>
</a>
</div>
`,
    },

    /* ─────────────────────────── 14.2 ─────────────────────────── */
    {
      title: '14.2 — Pooling: in the app, and in front of it|||14.2 — Pool: trong app, và đứng trước app',
      slug: 'postgresql-14-2-pool-pgbouncer',
      type: 'LESSON',
      description: 'Cách chỉnh cỡ pool cho đúng (công thức, và vì sao pool LỚN thường làm mọi thứ CHẬM đi), khi nào app pool là đủ và khi nào cần PgBouncer, ba chế độ của PgBouncer, và đúng những tính năng bị hỏng ở chế độ transaction.',
      content: `${G142}
<div class="ml-en">
<span class="eyebrow">Chapter 14 · Lesson 14.2 · Phase 4 — In production</span>
<h2>Two layers, two different jobs</h2>
<p class="lead">The previous lesson measured why you pool. This one is about how much, and about the second pooler you may or may not need. Getting this wrong is the difference between a database that shrugs off a traffic spike and one that falls over during it.</p>

<h3>Sizing: smaller than you think</h3>
<p>The instinct is that a bigger pool serves more users. It does not, past a point — because a connection that is <em>waiting</em> for a CPU or a disk is not doing work, it is adding contention. The widely used starting formula:</p>
<div class="out">pool_size ≈ (số nhân CPU × 2) + số đĩa hiệu dụng</div>
<p>On a 4-core VPS with SSD storage that lands around <strong>9–10</strong>, which is why 10 is such a common default. The point is not the formula's precision — it is the direction it points. A pool of 100 against a 4-core server does not give you 100× the throughput; it gives you 100 processes competing for 4 cores, more context switching, more lock contention, and worse latency for everyone.</p>
<div class="callout ok">A request waiting 3 ms for a pool slot and then running in 1 ms is <strong>faster</strong> than 100 requests all starting immediately and each taking 200 ms because they are fighting each other. Queueing is a feature. The pool's job is to protect the database from the application.</div>

<h3>Then multiply, and compare to the limit</h3>
<p>From lesson 14.1, the arithmetic that actually matters:</p>
<div class="out">tổng kết nối = (số tiến trình kết nối) × (pool mỗi tiến trình)

cuongthai.com:  12 × 10 = 120   >   max_connections = 100   ❌</div>
<p>Two honest ways out. Either shrink the pools until the product fits under the limit with headroom — 12 × 6 = 72 leaves room for <code>psql</code>, migrations and the reserve — or put a pooler in front so the 120 application-side connections share far fewer real ones.</p>

<div class="callout warn"><p><strong>Prisma 7 reads its pool settings somewhere else.</strong> The pool now belongs to the driver adapter, and node-postgres ignores <code>connection_limit</code> and <code>pool_timeout</code> in the URL without a word. Measured on 23 December 2026 with Prisma 7.10.1: the URL said <code>connection_limit=2</code>, yet 12 half-second queries finished in 1.0 second, so the pool was still the <code>pg</code> default of 10. On Prisma 7 set it in code: <code>new PrismaPg({ connectionString, max: 10, connectionTimeoutMillis: 10_000 })</code>. By default <code>connectionTimeoutMillis</code> waits for ever.</p></div>

<h3>PgBouncer: a pool for the pools</h3>
<p>An application pool holds real PostgreSQL connections open. <strong>PgBouncer</strong> sits between the application and the database and multiplexes: hundreds of client connections, a handful of server connections. It is a tiny single-process daemon, and for a fleet of processes it is the standard answer.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t"><code>session</code> mode</span><span class="lz-d">A server connection is tied to a client for its whole session. Safe — everything works exactly as without PgBouncer — but it barely multiplexes, so it buys little.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t"><code>transaction</code> mode</span><span class="lz-d">A server connection is assigned per <em>transaction</em> and returned immediately after <code>COMMIT</code>. This is where the huge ratios come from (500 clients over 20 server connections), and it is what almost everyone runs. It also breaks things — see below.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t"><code>statement</code> mode</span><span class="lz-d">A server connection per statement. Multi-statement transactions are impossible. Very rarely the right choice.</span></div>
</div>

<h3>What transaction mode breaks</h3>
<p>Because consecutive transactions from one client can land on different backends, anything that lives in <em>session</em> state stops being reliable:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-lname">Prepared statements</span><span class="lz-lnote">Prepared on one backend, invisible on the next. This is the source of Prisma's <code>prepared statement "s0" does not exist</code> (or <code>… already exists</code>) errors behind PgBouncer — measured: 181 of 200 queries failed with error 26000 through PgBouncer 1.23.1 in transaction mode, 0 with <code>pgbouncer=true</code> — the fix is <code>pgbouncer=true</code> in the connection URL, which disables the prepared-statement cache.</span></div>
<div class="lz-layer"><span class="lz-lname"><code>SET</code> / session variables</span><span class="lz-lnote"><code>SET search_path</code>, <code>SET TIME ZONE</code>, <code>SET ROLE</code> apply to whichever backend happened to serve that transaction. Use the <code>SET LOCAL</code> form inside an explicit transaction instead.</span></div>
<div class="lz-layer"><span class="lz-lname">Advisory locks &amp; temp tables</span><span class="lz-lnote">Session-scoped advisory locks and <code>CREATE TEMP TABLE</code> both bind to a backend you no longer control. Use transaction-scoped advisory locks (<code>pg_advisory_xact_lock</code>) or drop the pattern.</span></div>
<div class="lz-layer"><span class="lz-lname"><code>LISTEN</code>/<code>NOTIFY</code></span><span class="lz-lnote">Does not work at all in transaction mode — <code>LISTEN</code> is inherently session-scoped. Notification consumers need a direct connection that bypasses PgBouncer.</span></div>
</div>
<div class="callout warn">Migrations deserve a direct connection too. Prisma explicitly supports this: <code>DATABASE_URL</code> through PgBouncer for the application, <code>DIRECT_URL</code> straight to PostgreSQL for <code>prisma migrate</code>. A migration that takes advisory locks or runs long DDL through a transaction-mode pooler is asking for a failure that is hard to diagnose afterwards.</div>

<h3>Deciding</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">→</span><span class="lz-t">App pool only</span><span class="lz-d">A handful of processes, and (processes × pool) fits comfortably under <code>max_connections</code>. Simplest thing that works — do not add a component you do not need.</span></div>
<div class="lz-step"><span class="lz-k">→</span><span class="lz-t">Add PgBouncer</span><span class="lz-d">Many processes, serverless or autoscaling workloads where process count is unpredictable, or you have already tuned pools down and still do not fit. Run it in <code>transaction</code> mode, set <code>pgbouncer=true</code> for Prisma, and keep a direct URL for migrations and any listener.</span></div>
</div>
<div class="pitfall"><p><strong>Trap — adding PgBouncer without shrinking the application pools.</strong> PgBouncer limits how many <em>server</em> connections exist; it does nothing about how many client connections your app opens toward it. Twelve processes with pool 10 still open 120 connections — they now terminate at PgBouncer instead of PostgreSQL, and if <code>default_pool_size</code> is smaller, requests queue there instead. That is often exactly what you want, but the failure mode has simply moved: instead of <code>too many clients already</code> you get client-side timeouts waiting for a PgBouncer slot, with no error in the PostgreSQL log at all, so the first place you look is the one place with no evidence. Watch <code>SHOW POOLS;</code> on the PgBouncer admin console (<code>cl_waiting</code> is the number to alarm on) and size <code>default_pool_size</code> against the CPU formula above, not against your client count.</p></div>
<a class="link-card codelab" href="/code-lab/postgresql${REF}" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Practice: compute your own pool budget, then break a prepared statement on purpose</span><span class="lc-sub">The Code Lab track walks through the Prisma + PgBouncer configuration.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/java-web-application-development/learn?lessonSlug=prj301-transaction-pool" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">You met this in PRJ301 — lesson 5.4: Transactions &amp; connection pool</span><span class="lc-sub">If you took PRJ301 on Academy, this part will feel familiar. Same: the connection pool: keep connections open and lend them out. Different: Academy configures the pool in Tomcat; Courses looks at pools from the database side. In this lesson we add: a pool inside the app vs a pool in front of it (PgBouncer), what one connection costs (lesson 14.1). If you have not taken PRJ301, no problem — this lesson stands on its own from the start.</span></span>
  <span class="lc-cta">OPEN PRJ301 LESSON →</span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/nodejs/learn?lessonSlug=nodejs-7-1-ket-noi-va-pool" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Applied in Node.js — lesson 7.1 — Why a database, and what one connection really costs</span><span class="lc-sub">The Node.js course uses this inside a real API, through Prisma. Same: a connection pool, how big it should be, and PgBouncer in front of PostgreSQL. There you add: pool sizes 1/5/10/20 measured with the real backends counted in pg_stat_activity, one PrismaClient per process, and installing Prisma 7 as it really runs today. This lesson adds what that one does not: Prisma's connection_limit / pool_timeout with a real timeout, PgBouncer with 150 clients on 10 connections, and every transaction-mode trap.</span></span>
  <span class="lc-cta">OPEN NODE.JS LESSON →</span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 14 · Bài 14.2 · Giai đoạn 4 — Trên production</span>
<h2>Hai tầng, hai công việc khác nhau</h2>
<p class="lead">Bài trước đã ĐO vì sao phải dùng pool. Bài này nói về BAO NHIÊU, và về cái pool thứ hai mà bạn có thể cần hoặc không. Làm sai chỗ này là khác biệt giữa một cơ sở dữ liệu nhún vai trước một đợt tăng lưu lượng và một cái đổ gục ngay trong đợt đó.</p>

<h3>Chỉnh cỡ: NHỎ hơn bạn tưởng</h3>
<p>Bản năng mách rằng pool lớn hơn thì phục vụ được nhiều người hơn. KHÔNG phải vậy, khi đã qua một ngưỡng — vì một kết nối đang <em>CHỜ</em> CPU hoặc đĩa thì không làm việc, nó chỉ thêm tranh chấp. Công thức khởi điểm được dùng rộng rãi:</p>
<div class="out">pool_size ≈ (số nhân CPU × 2) + số đĩa hiệu dụng</div>
<p>Trên một VPS 4 nhân với ổ SSD, con số rơi vào khoảng <strong>9–10</strong>, và đó là lý do 10 là một mặc định phổ biến đến thế. Điểm mấu chốt không phải độ chính xác của công thức — mà là HƯỚNG nó chỉ. Một pool 100 trên máy chủ 4 nhân không cho bạn thông lượng gấp 100 lần; nó cho bạn 100 tiến trình giành nhau 4 nhân, nhiều chuyển ngữ cảnh hơn, nhiều tranh chấp khoá hơn, và độ trễ TỆ HƠN cho tất cả mọi người.</p>
<div class="callout ok">Một request chờ 3 ms để có suất pool rồi chạy trong 1 ms thì <strong>NHANH HƠN</strong> 100 request cùng khởi động ngay lập tức mà mỗi cái mất 200 ms vì chúng đang đánh nhau. Xếp hàng là một TÍNH NĂNG. Việc của pool là BẢO VỆ cơ sở dữ liệu khỏi ứng dụng.</div>

<h3>Rồi nhân lên, và so với giới hạn</h3>
<p>Từ bài 14.1, phép tính thật sự quan trọng:</p>
<div class="out">tổng kết nối = (số tiến trình kết nối) × (pool mỗi tiến trình)

cuongthai.com:  12 × 10 = 120   >   max_connections = 100   ❌</div>
<p>Có hai lối ra trung thực. Hoặc thu nhỏ các pool cho tới khi tích số lọt xuống dưới giới hạn và còn dư chỗ — 12 × 6 = 72 chừa chỗ cho <code>psql</code>, migration và phần dự trữ — hoặc đặt một bộ pool phía trước để 120 kết nối phía ứng dụng dùng chung ít kết nối thật hơn nhiều.</p>

<div class="callout warn"><p><strong>Prisma 7 đọc cấu hình bể ở chỗ khác.</strong> Bể nay thuộc về driver adapter, và node-postgres lờ <code>connection_limit</code> lẫn <code>pool_timeout</code> trên URL mà không báo gì. Đo ngày 23/12/2026 với Prisma 7.10.1: URL ghi <code>connection_limit=2</code>, vậy mà 12 truy vấn nửa giây xong trong 1,0 giây, tức bể vẫn là 10 kết nối mặc định của <code>pg</code>. Ở Prisma 7 hãy đặt trong mã: <code>new PrismaPg({ connectionString, max: 10, connectionTimeoutMillis: 10_000 })</code>. Mặc định của <code>connectionTimeoutMillis</code> là chờ mãi.</p></div>

<h3>PgBouncer: một pool cho các pool</h3>
<p>Pool của ứng dụng giữ mở các kết nối PostgreSQL THẬT. <strong>PgBouncer</strong> đứng giữa ứng dụng và cơ sở dữ liệu rồi ghép kênh: hàng trăm kết nối client, một nhúm kết nối máy chủ. Nó là một daemon một-tiến-trình bé xíu, và với một đàn tiến trình thì nó là câu trả lời tiêu chuẩn.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Chế độ <code>session</code></span><span class="lz-d">Một kết nối máy chủ bị buộc vào một client suốt cả phiên. An toàn — mọi thứ chạy y như khi không có PgBouncer — nhưng nó gần như không ghép kênh, nên mua được rất ít.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Chế độ <code>transaction</code></span><span class="lz-d">Một kết nối máy chủ được gán theo từng <em>GIAO DỊCH</em> và trả lại NGAY sau <code>COMMIT</code>. Đây là chỗ sinh ra các tỉ lệ khổng lồ (500 client trên 20 kết nối máy chủ), và là thứ gần như ai cũng chạy. Nó CŨNG làm hỏng vài thứ — xem bên dưới.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Chế độ <code>statement</code></span><span class="lz-d">Một kết nối máy chủ cho mỗi câu lệnh. Giao dịch nhiều câu lệnh là bất khả. Rất hiếm khi là lựa chọn đúng.</span></div>
</div>

<h3>Chế độ transaction làm hỏng những gì</h3>
<p>Vì các giao dịch liên tiếp từ MỘT client có thể rơi vào những backend KHÁC NHAU, mọi thứ sống trong trạng thái <em>PHIÊN</em> đều thôi đáng tin:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-lname">Prepared statement</span><span class="lz-lnote">Chuẩn bị ở backend này, vô hình ở backend sau. Đây là nguồn gốc của lỗi <code>prepared statement "s0" does not exist</code> (hoặc <code>… already exists</code>) của Prisma khi đứng sau PgBouncer — đo thật: 181/200 truy vấn lỗi 26000 qua PgBouncer 1.23.1 ở transaction mode, 0 lỗi khi có <code>pgbouncer=true</code> — cách sửa là <code>pgbouncer=true</code> trong URL kết nối, nó tắt bộ đệm prepared statement.</span></div>
<div class="lz-layer"><span class="lz-lname"><code>SET</code> / biến phiên</span><span class="lz-lnote"><code>SET search_path</code>, <code>SET TIME ZONE</code>, <code>SET ROLE</code> áp lên đúng cái backend TÌNH CỜ phục vụ giao dịch đó. Hãy dùng dạng <code>SET LOCAL</code> bên trong một giao dịch tường minh thay thế.</span></div>
<div class="lz-layer"><span class="lz-lname">Advisory lock &amp; bảng tạm</span><span class="lz-lnote">Advisory lock phạm vi phiên và <code>CREATE TEMP TABLE</code> đều buộc vào một backend mà bạn không còn kiểm soát. Hãy dùng advisory lock phạm vi giao dịch (<code>pg_advisory_xact_lock</code>) hoặc bỏ hẳn mẫu đó.</span></div>
<div class="lz-layer"><span class="lz-lname"><code>LISTEN</code>/<code>NOTIFY</code></span><span class="lz-lnote">HOÀN TOÀN không chạy ở chế độ transaction — <code>LISTEN</code> vốn dĩ thuộc phạm vi phiên. Bên tiêu thụ thông báo cần một kết nối TRỰC TIẾP đi vòng qua PgBouncer.</span></div>
</div>
<div class="callout warn">Migration cũng xứng đáng có kết nối trực tiếp. Prisma hỗ trợ điều này một cách tường minh: <code>DATABASE_URL</code> đi qua PgBouncer cho ứng dụng, <code>DIRECT_URL</code> đi thẳng vào PostgreSQL cho <code>prisma migrate</code>. Một migration lấy advisory lock hoặc chạy DDL dài xuyên qua một bộ pool chế độ transaction là đang cầu một kiểu hỏng rất khó chẩn đoán về sau.</div>

<h3>Quyết định</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">→</span><span class="lz-t">Chỉ pool ở app</span><span class="lz-d">Một nhúm tiến trình, và (tiến trình × pool) lọt thoải mái dưới <code>max_connections</code>. Thứ đơn giản nhất mà chạy được — đừng thêm một thành phần bạn không cần.</span></div>
<div class="lz-step"><span class="lz-k">→</span><span class="lz-t">Thêm PgBouncer</span><span class="lz-d">Nhiều tiến trình, tải kiểu serverless hoặc tự co giãn nơi số tiến trình không đoán được, hoặc bạn đã hạ pool xuống rồi mà vẫn không lọt. Chạy nó ở chế độ <code>transaction</code>, đặt <code>pgbouncer=true</code> cho Prisma, và giữ một URL trực tiếp cho migration và cho mọi bên lắng nghe.</span></div>
</div>
<div class="pitfall"><p><strong>Bẫy — thêm PgBouncer mà KHÔNG thu nhỏ pool của ứng dụng.</strong> PgBouncer giới hạn số kết nối <em>MÁY CHỦ</em> tồn tại; nó không làm gì với số kết nối client mà app của bạn mở về phía nó. Mười hai tiến trình với pool 10 vẫn mở 120 kết nối — giờ chúng kết thúc ở PgBouncer thay vì ở PostgreSQL, và nếu <code>default_pool_size</code> nhỏ hơn thì request xếp hàng ở ĐÓ. Đó thường đúng là điều bạn muốn, nhưng kiểu hỏng chỉ đơn giản là ĐÃ DI CHUYỂN: thay vì <code>too many clients already</code> bạn nhận timeout phía client khi chờ một suất PgBouncer, mà log của PostgreSQL thì KHÔNG có lỗi nào cả — nên chỗ đầu tiên bạn nhìn vào lại đúng là chỗ không có bằng chứng. Hãy theo dõi <code>SHOW POOLS;</code> ở bảng quản trị của PgBouncer (<code>cl_waiting</code> là con số cần đặt cảnh báo) và chỉnh <code>default_pool_size</code> theo công thức CPU ở trên, chứ không theo số client của bạn.</p></div>
<a class="link-card codelab" href="/code-lab/postgresql${REF}" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Thực hành: tự tính ngân sách pool, rồi cố tình làm hỏng một prepared statement</span><span class="lc-sub">Nhánh Code Lab dẫn qua cấu hình Prisma + PgBouncer.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/java-web-application-development/learn?lessonSlug=prj301-transaction-pool" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Bạn đã học phần này ở PRJ301 — bài 5.4: Giao dịch &amp; connection pool</span><span class="lc-sub">Nếu bạn đã học môn PRJ301 ở Academy thì phần này không còn lạ. Giống: connection pool: giữ sẵn kết nối và cho mượn. Khác: Academy cấu hình pool ở Tomcat; Courses nhìn pool từ phía cơ sở dữ liệu. Ở bài này mình học thêm: pool nằm trong app và pool đứng trước app (PgBouncer), một kết nối tốn những gì (bài 14.1). Chưa học PRJ301 cũng không sao — bài này tự đủ từ đầu.</span></span>
  <span class="lc-cta">MỞ BÀI PRJ301 →</span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/nodejs/learn?lessonSlug=nodejs-7-1-ket-noi-va-pool" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Áp vào Node.js — bài 7.1 — Vì sao cần cơ sở dữ liệu, và một kết nối thật sự tốn gì</span><span class="lc-sub">Khoá Node.js dùng đúng phần này trong một API thật, qua Prisma. Giống: connection pool, cỡ pool bao nhiêu là đủ, và PgBouncer đứng trước PostgreSQL. Ở đó học thêm: cỡ pool 1/5/10/20 đo thật kèm số backend đếm từ pg_stat_activity, mỗi tiến trình một PrismaClient, và cài Prisma 7 đúng như nó chạy hôm nay. Bài này có thứ bài kia không có: connection_limit / pool_timeout của Prisma với một lần hết giờ thật, PgBouncer cho 150 client trên 10 kết nối, và từng bẫy của transaction mode.</span></span>
  <span class="lc-cta">MỞ BÀI NODE.JS →</span>
</a>
</div>
`,
    },

    /* ─────────────────────────── 14.3 ─────────────────────────── */
    {
      title: '14.3 — VACUUM, autovacuum and bloat|||14.3 — VACUUM, autovacuum và bloat',
      slug: 'postgresql-14-3-vacuum-bloat',
      type: 'LESSON',
      description: 'Cái giá của MVCC từ Chương 11, giờ là việc phải VẬN HÀNH. Ngưỡng autovacuum tính ra được (50 + 0,2×n) và vì sao nó quá thưa với bảng lớn, autovacuum chạy thật đo được, truy vấn tìm bảng phình, và mối nguy transaction ID wraparound.',
      content: `${G143}
<div class="ml-en">
<span class="eyebrow">Chapter 14 · Lesson 14.3 · Phase 4 — In production</span>
<h2>The maintenance MVCC makes necessary</h2>
<p class="lead">Chapter 11 showed that an <code>UPDATE</code> leaves the old row version behind, and that a 100,000-row table grew from 4,608 kB to 13 MB after two rounds of updates. That was the mechanism. This lesson is the operations: who cleans it up, when they decide to, and what happens when they cannot keep up.</p>

<h3>Autovacuum's actual threshold</h3>
<p>Autovacuum is a background process that vacuums tables when they have accumulated enough dead rows. "Enough" is computed, and you can read the inputs:</p>
<pre><code class="language-sql"><span class="tok-keyword">SELECT</span> name, setting, unit <span class="tok-keyword">FROM</span> pg_settings
<span class="tok-keyword">WHERE</span> name <span class="tok-keyword">LIKE</span> <span class="tok-string">'autovacuum%'</span> <span class="tok-keyword">ORDER BY</span> name;</code></pre>
<div class="out">                 name                  |  setting  | unit 
---------------------------------------+-----------+------
 autovacuum                            | on        | 
 autovacuum_analyze_scale_factor       | 0.1       | 
 autovacuum_analyze_threshold          | 50        | 
 autovacuum_freeze_max_age             | 200000000 | 
 autovacuum_max_workers                | 3         | 
 autovacuum_multixact_freeze_max_age   | 400000000 | 
 autovacuum_naptime                    | 60        | s
 autovacuum_vacuum_cost_delay          | 2         | ms
 autovacuum_vacuum_cost_limit          | -1        | 
 autovacuum_vacuum_insert_scale_factor | 0.2       | 
 autovacuum_vacuum_insert_threshold    | 1000      | 
 autovacuum_vacuum_scale_factor        | 0.2       | 
 autovacuum_vacuum_threshold           | 50        | 
 autovacuum_work_mem                   | -1        | kB
(14 rows)</div>
<p>The rule is:</p>
<div class="out">ngưỡng = autovacuum_vacuum_threshold + autovacuum_vacuum_scale_factor × số_dòng
       = 50 + 0.2 × số_dòng</div>
<p>Work that through for a table with a million rows:</p>
<div class="out">ngưỡng = 50 + 0.2 × 1 000 000 = 200 050 dead tuple</div>
<p><strong>Two hundred thousand dead rows before autovacuum even considers the table.</strong> On a small table that is fine. On a large, frequently-updated one it means the table is allowed to bloat by 20% before anything happens — and each pass then has more work to do, so it takes longer and interferes more. This is the single most common autovacuum misconfiguration, and it is a default, not a mistake anyone made.</p>

<h3>Watch it fire</h3>
<p>Give a small table an aggressive threshold, make 1,000 rows dead, and wait:</p>
<pre><code class="language-sql"><span class="tok-keyword">ALTER TABLE</span> av_demo <span class="tok-keyword">SET</span> (autovacuum_vacuum_threshold = 100, autovacuum_vacuum_scale_factor = 0);
<span class="tok-keyword">UPDATE</span> av_demo <span class="tok-keyword">SET</span> v = v || <span class="tok-string">'!'</span>;   <span class="tok-comment">-- 1000 dòng chết</span></code></pre>
<div class="out">[0s] autovacuum_count=0 · n_dead_tup=1000 · last_autovacuum=chưa
[5s] autovacuum_count=0 · n_dead_tup=1000 · last_autovacuum=chưa
[11s] autovacuum_count=0 · n_dead_tup=1000 · last_autovacuum=chưa
[16s] autovacuum_count=0 · n_dead_tup=1000 · last_autovacuum=chưa
[21s] autovacuum_count=0 · n_dead_tup=1000 · last_autovacuum=chưa
[26s] autovacuum_count=0 · n_dead_tup=1000 · last_autovacuum=chưa
[34s] autovacuum_count=0 · n_dead_tup=1000 · last_autovacuum=chưa
[39s] autovacuum_count=0 · n_dead_tup=1000 · last_autovacuum=chưa
[45s] autovacuum_count=0 · n_dead_tup=1000 · last_autovacuum=chưa
[50s] autovacuum_count=1 · n_dead_tup=0 · last_autovacuum=01:15:43

 n_live_tup | n_dead_tup | autovacuum_count |        last_autovacuum        
------------+------------+------------------+-------------------------------
       1000 |          0 |                1 | 2026-10-26 01:15:43.772259+07</div>
<p>Nothing for 45 seconds, done at about 50 (PostgreSQL 17.11, polled every 5 s). Autovacuum wakes every <code>autovacuum_naptime</code> (60 s) and checks; it is not instant and it is not meant to be. Note the per-table <code>ALTER TABLE … SET</code> — <strong>tuning autovacuum per table is the right move</strong>, far better than changing the global default and affecting tables that were fine.</p>
<div class="callout ok">For a large, write-heavy table, a scale factor of 0.01 with a threshold of 1,000 means "vacuum after about 1% churn" instead of 20%. More frequent, much smaller passes. Set it on the two or three tables that actually churn, and leave the rest at the defaults.</div>

<h3>Finding what is bloated</h3>
<p>One query, safe to run on production, answers "which table needs attention":</p>
<pre><code class="language-sql"><span class="tok-keyword">SELECT</span> relname, n_live_tup, n_dead_tup,
       <span class="tok-keyword">CASE WHEN</span> n_live_tup &gt; 0
            <span class="tok-keyword">THEN</span> round(100.0 * n_dead_tup / n_live_tup, 1)
            <span class="tok-keyword">ELSE</span> 0 <span class="tok-keyword">END</span> <span class="tok-keyword">AS</span> phan_tram_chet,
       pg_size_pretty(pg_relation_size(relid)) <span class="tok-keyword">AS</span> kich_thuoc,
       last_autovacuum
<span class="tok-keyword">FROM</span> pg_stat_user_tables
<span class="tok-keyword">WHERE</span> schemaname = <span class="tok-string">'ch14'</span> <span class="tok-keyword">AND</span> n_dead_tup &gt; 0
<span class="tok-keyword">ORDER BY</span> n_dead_tup <span class="tok-keyword">DESC</span> <span class="tok-keyword">LIMIT</span> 5;</code></pre>
<div class="out"> relname  | n_live_tup | n_dead_tup | phan_tram_chet | kich_thuoc |        last_autovacuum        
----------+------------+------------+----------------+------------+-------------------------------
 don_hang |     200000 |      50000 |           25.0 | 14 MB      | 
 av_demo  |       1000 |        300 |           30.0 | 104 kB     | 2026-10-26 01:15:43.772259+07
(2 rows)</div>
<p>Sustained high <code>phan_tram_chet</code> on a table means autovacuum is not keeping up with it — either the threshold is too high for its churn rate, or something is preventing cleanup entirely.</p>

<h3>VACUUM vs VACUUM FULL, again</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-lname"><code>VACUUM</code></span><span class="lz-lnote">Marks dead space reusable by the same table. Usually does <strong>not</strong> shrink the file (Chapter 11 measured this: 13 MB before, 13 MB after); only empty pages at the very end can be cut off. Does not block reads or writes. This is what autovacuum runs.</span></div>
<div class="lz-layer"><span class="lz-lname"><code>VACUUM FULL</code></span><span class="lz-lnote">Rewrites the table, returning space to the OS. Takes <code>ACCESS EXCLUSIVE</code> — blocks everything, including <code>SELECT</code> — and needs room for a second copy. Never routine.</span></div>
<div class="lz-layer"><span class="lz-lname"><code>pg_repack</code></span><span class="lz-lnote">An extension that achieves what <code>VACUUM FULL</code> does without the long exclusive lock. On a busy production table this is the tool you want.</span></div>
<div class="lz-layer"><span class="lz-lname"><code>ANALYZE</code></span><span class="lz-lnote">A different job that autovacuum also does: refreshing the planner statistics from Chapter 10. Bad plans right after a bulk load are usually missing <code>ANALYZE</code>, not missing indexes.</span></div>
</div>

<div class="pitfall"><p><strong>Trap — transaction ID wraparound, the failure that stops writes entirely.</strong> Row visibility uses a 32-bit transaction counter, so it wraps. <code>VACUUM</code> has a second job besides cleaning dead rows: <em>freezing</em> old rows so they stay visible after the counter wraps. If vacuuming is blocked long enough, PostgreSQL starts warning, then refuses all new transactions with <em>database is not accepting commands to avoid wraparound data loss</em> — a full write outage (reads still work). Recovery in PostgreSQL 17: end whatever holds the horizon, then run <code>VACUUM</code> in each affected database in normal multi-user mode — since PostgreSQL 16 the documentation no longer recommends single-user mode; lesson 14.3's slides reproduce the whole thing for real. Three things block vacuum and all were met earlier in this course: a long-running transaction or an <code>idle in transaction</code> session pinning an old snapshot (11.1), an abandoned replication slot holding WAL (Chapter 15), and a prepared transaction nobody committed. Monitor it with one query — <code>SELECT datname, age(datfrozenxid) FROM pg_database ORDER BY 2 DESC;</code> — and treat a rising number as urgent, not interesting. Default <code>autovacuum_freeze_max_age</code> is 200 million; the hard stop comes 3 million transactions before the 2.1-billion wraparound point (warnings start about 40 million earlier).</p></div>
<a class="link-card codelab" href="/code-lab/postgresql${REF}" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Practice: tune a table's autovacuum and watch it fire within a minute</span><span class="lc-sub">The Code Lab track reproduces the threshold arithmetic and the bloat query.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 14 · Bài 14.3 · Giai đoạn 4 — Trên production</span>
<h2>Việc bảo trì mà MVCC bắt buộc phải có</h2>
<p class="lead">Chương 11 đã chỉ ra rằng một lệnh <code>UPDATE</code> để lại phiên bản dòng cũ phía sau, và một bảng 100.000 dòng phình từ 4.608 kB lên 13 MB sau hai lượt cập nhật. Đó là CƠ CHẾ. Bài này là VẬN HÀNH: ai dọn nó, họ quyết định dọn lúc nào, và chuyện gì xảy ra khi họ theo không kịp.</p>

<h3>Ngưỡng THẬT của autovacuum</h3>
<p>Autovacuum là một tiến trình nền, nó vacuum các bảng khi chúng đã tích đủ dòng chết. "Đủ" là một con số ĐƯỢC TÍNH, và bạn đọc được các đầu vào:</p>
<pre><code class="language-sql"><span class="tok-keyword">SELECT</span> name, setting, unit <span class="tok-keyword">FROM</span> pg_settings
<span class="tok-keyword">WHERE</span> name <span class="tok-keyword">LIKE</span> <span class="tok-string">'autovacuum%'</span> <span class="tok-keyword">ORDER BY</span> name;</code></pre>
<div class="out">                 name                  |  setting  | unit 
---------------------------------------+-----------+------
 autovacuum                            | on        | 
 autovacuum_analyze_scale_factor       | 0.1       | 
 autovacuum_analyze_threshold          | 50        | 
 autovacuum_freeze_max_age             | 200000000 | 
 autovacuum_max_workers                | 3         | 
 autovacuum_multixact_freeze_max_age   | 400000000 | 
 autovacuum_naptime                    | 60        | s
 autovacuum_vacuum_cost_delay          | 2         | ms
 autovacuum_vacuum_cost_limit          | -1        | 
 autovacuum_vacuum_insert_scale_factor | 0.2       | 
 autovacuum_vacuum_insert_threshold    | 1000      | 
 autovacuum_vacuum_scale_factor        | 0.2       | 
 autovacuum_vacuum_threshold           | 50        | 
 autovacuum_work_mem                   | -1        | kB
(14 rows)</div>
<p>Quy tắc là:</p>
<div class="out">ngưỡng = autovacuum_vacuum_threshold + autovacuum_vacuum_scale_factor × số_dòng
       = 50 + 0,2 × số_dòng</div>
<p>Tính thử cho một bảng một triệu dòng:</p>
<div class="out">ngưỡng = 50 + 0,2 × 1 000 000 = 200 050 dead tuple</div>
<p><strong>HAI TRĂM NGHÌN dòng chết trước khi autovacuum thậm chí NGÓ tới cái bảng.</strong> Với bảng nhỏ thì ổn. Với một bảng lớn và bị cập nhật thường xuyên, nó nghĩa là bảng được phép phình 20% trước khi có bất cứ chuyện gì xảy ra — và mỗi lượt dọn khi đó lại có nhiều việc hơn, nên nó lâu hơn và cản trở nhiều hơn. Đây là kiểu cấu hình sai autovacuum phổ biến nhất, và nó là một MẶC ĐỊNH, chứ không phải lỗi do ai gây ra.</p>

<h3>Nhìn nó chạy</h3>
<p>Cho một bảng nhỏ một ngưỡng gắt, làm 1.000 dòng chết đi, rồi chờ:</p>
<pre><code class="language-sql"><span class="tok-keyword">ALTER TABLE</span> av_demo <span class="tok-keyword">SET</span> (autovacuum_vacuum_threshold = 100, autovacuum_vacuum_scale_factor = 0);
<span class="tok-keyword">UPDATE</span> av_demo <span class="tok-keyword">SET</span> v = v || <span class="tok-string">'!'</span>;   <span class="tok-comment">-- 1000 dòng chết</span></code></pre>
<div class="out">[0s] autovacuum_count=0 · n_dead_tup=1000 · last_autovacuum=chưa
[5s] autovacuum_count=0 · n_dead_tup=1000 · last_autovacuum=chưa
[11s] autovacuum_count=0 · n_dead_tup=1000 · last_autovacuum=chưa
[16s] autovacuum_count=0 · n_dead_tup=1000 · last_autovacuum=chưa
[21s] autovacuum_count=0 · n_dead_tup=1000 · last_autovacuum=chưa
[26s] autovacuum_count=0 · n_dead_tup=1000 · last_autovacuum=chưa
[34s] autovacuum_count=0 · n_dead_tup=1000 · last_autovacuum=chưa
[39s] autovacuum_count=0 · n_dead_tup=1000 · last_autovacuum=chưa
[45s] autovacuum_count=0 · n_dead_tup=1000 · last_autovacuum=chưa
[50s] autovacuum_count=1 · n_dead_tup=0 · last_autovacuum=01:15:43

 n_live_tup | n_dead_tup | autovacuum_count |        last_autovacuum        
------------+------------+------------------+-------------------------------
       1000 |          0 |                1 | 2026-10-26 01:15:43.772259+07</div>
<p>Suốt 45 giây chưa có gì, tới khoảng giây 50 thì xong (PostgreSQL 17.11, hỏi mỗi 5 giây). Autovacuum thức dậy mỗi <code>autovacuum_naptime</code> (60 giây) rồi kiểm tra; nó không tức thì và cũng không cần phải tức thì. Để ý cái <code>ALTER TABLE … SET</code> theo TỪNG BẢNG — <strong>chỉnh autovacuum theo từng bảng mới là nước đi đúng</strong>, tốt hơn nhiều so với đổi mặc định toàn cục rồi ảnh hưởng tới những bảng vốn đang ổn.</p>
<div class="callout ok">Với một bảng lớn nặng ghi, scale factor 0,01 kèm ngưỡng 1.000 nghĩa là "vacuum sau khoảng 1% biến động" thay vì 20%. Dọn thường xuyên hơn, mỗi lượt nhỏ hơn NHIỀU. Hãy đặt nó cho hai hoặc ba bảng THẬT SỰ biến động, và để yên phần còn lại ở mặc định.</div>

<h3>Tìm xem cái nào đang phình</h3>
<p>Một truy vấn, chạy an toàn trên production, trả lời "bảng nào cần để mắt":</p>
<pre><code class="language-sql"><span class="tok-keyword">SELECT</span> relname, n_live_tup, n_dead_tup,
       <span class="tok-keyword">CASE WHEN</span> n_live_tup &gt; 0
            <span class="tok-keyword">THEN</span> round(100.0 * n_dead_tup / n_live_tup, 1)
            <span class="tok-keyword">ELSE</span> 0 <span class="tok-keyword">END</span> <span class="tok-keyword">AS</span> phan_tram_chet,
       pg_size_pretty(pg_relation_size(relid)) <span class="tok-keyword">AS</span> kich_thuoc,
       last_autovacuum
<span class="tok-keyword">FROM</span> pg_stat_user_tables
<span class="tok-keyword">WHERE</span> schemaname = <span class="tok-string">'ch14'</span> <span class="tok-keyword">AND</span> n_dead_tup &gt; 0
<span class="tok-keyword">ORDER BY</span> n_dead_tup <span class="tok-keyword">DESC</span> <span class="tok-keyword">LIMIT</span> 5;</code></pre>
<div class="out"> relname  | n_live_tup | n_dead_tup | phan_tram_chet | kich_thuoc |        last_autovacuum        
----------+------------+------------+----------------+------------+-------------------------------
 don_hang |     200000 |      50000 |           25.0 | 14 MB      | 
 av_demo  |       1000 |        300 |           30.0 | 104 kB     | 2026-10-26 01:15:43.772259+07
(2 rows)</div>
<p><code>phan_tram_chet</code> cao KÉO DÀI trên một bảng nghĩa là autovacuum đang theo không kịp nó — hoặc ngưỡng quá cao so với nhịp biến động, hoặc có thứ gì đó đang chặn hẳn việc dọn dẹp.</p>

<h3>VACUUM và VACUUM FULL, một lần nữa</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-lname"><code>VACUUM</code></span><span class="lz-lnote">Đánh dấu chỗ chết là dùng lại được BỞI CHÍNH bảng đó. Thường <strong>KHÔNG</strong> co nhỏ file (Chương 11 đã đo: trước 13 MB, sau vẫn 13 MB); chỉ cắt được những trang trống hẳn ở cuối file. Không chặn đọc hay ghi. Đây là thứ autovacuum chạy.</span></div>
<div class="lz-layer"><span class="lz-lname"><code>VACUUM FULL</code></span><span class="lz-lnote">Viết lại cả bảng, trả chỗ về cho hệ điều hành. Lấy khoá <code>ACCESS EXCLUSIVE</code> — chặn MỌI thứ, kể cả <code>SELECT</code> — và cần chỗ trống cho một bản sao thứ hai. Không bao giờ là việc thường ngày.</span></div>
<div class="lz-layer"><span class="lz-lname"><code>pg_repack</code></span><span class="lz-lnote">Một phần mở rộng đạt được điều <code>VACUUM FULL</code> làm mà KHÔNG cần cái khoá độc quyền dài. Trên một bảng production bận rộn thì đây mới là công cụ bạn muốn.</span></div>
<div class="lz-layer"><span class="lz-lname"><code>ANALYZE</code></span><span class="lz-lnote">Một việc KHÁC mà autovacuum cũng làm: làm mới thống kê cho bộ lập kế hoạch ở Chương 10. Plan tồi ngay sau một đợt nạp dữ liệu lớn thường là do THIẾU <code>ANALYZE</code>, chứ không phải thiếu chỉ mục.</span></div>
</div>

<div class="pitfall"><p><strong>Bẫy — transaction ID wraparound, kiểu hỏng CHẶN ĐỨNG mọi lệnh ghi.</strong> Khả năng nhìn thấy của một dòng dùng một bộ đếm giao dịch 32 bit, nên nó QUAY VÒNG. <code>VACUUM</code> có một việc thứ hai ngoài dọn dòng chết: <em>ĐÓNG BĂNG</em> các dòng cũ để chúng vẫn nhìn thấy được sau khi bộ đếm quay vòng. Nếu việc vacuum bị chặn đủ lâu, PostgreSQL bắt đầu cảnh báo, rồi TỪ CHỐI mọi giao dịch mới với dòng <em>database is not accepting commands to avoid wraparound data loss</em> — một sự cố mất ghi toàn phần (đọc vẫn được). Cách cứu ở PostgreSQL 17: kết thúc thứ đang ghim đường chân trời, rồi chạy <code>VACUUM</code> trong từng database bị ảnh hưởng ở chế độ nhiều người dùng bình thường — từ PostgreSQL 16 tài liệu không còn khuyên dùng chế độ một-người-dùng; phần slide của bài 14.3 tái hiện thật toàn bộ chuyện này. Ba thứ chặn vacuum, và cả ba đều đã gặp trong khoá này: một giao dịch chạy dài hoặc một phiên <code>idle in transaction</code> đang ghim ảnh chụp cũ (11.1), một replication slot bị bỏ rơi đang giữ WAL (Chương 15), và một prepared transaction không ai commit. Hãy giám sát bằng một truy vấn — <code>SELECT datname, age(datfrozenxid) FROM pg_database ORDER BY 2 DESC;</code> — và coi con số đang tăng là chuyện KHẨN CẤP, chứ không phải chuyện thú vị. Mặc định <code>autovacuum_freeze_max_age</code> là 200 triệu; điểm dừng cứng đến khi còn 3 triệu giao dịch trước mốc wraparound 2,1 tỉ (cảnh báo bắt đầu sớm hơn khoảng 40 triệu).</p></div>
<a class="link-card codelab" href="/code-lab/postgresql${REF}" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Thực hành: chỉnh autovacuum cho một bảng và nhìn nó chạy trong vòng một phút</span><span class="lc-sub">Nhánh Code Lab tái hiện phép tính ngưỡng và truy vấn tìm bloat.</span></span>
</a>
</div>
`,
    },

    /* ─────────────────────────── 14.4 ─────────────────────────── */
    {
      title: '14.4 — Monitoring: answering "why is it slow?"|||14.4 — Giám sát: trả lời câu "sao nó chậm thế?"',
      slug: 'postgresql-14-4-giam-sat',
      type: 'LESSON',
      description: 'Ba khung nhìn trả lời được câu hỏi đó: pg_stat_activity cho "ngay lúc này", pg_stat_statements cho "theo thời gian" — đo thật: một truy vấn rẻ 0,05 ms gọi 20.005 lượt ăn 1.048,5 ms, gấp mười truy vấn LIKE chậm — và pg_stat_user_indexes cho các chỉ mục không ai dùng.',
      content: `${G144}
<div class="ml-en">
<span class="eyebrow">Chapter 14 · Lesson 14.4 · Phase 4 — In production</span>
<h2>Three views, and what each one answers</h2>
<p class="lead">"The site is slow" is not a diagnosis. PostgreSQL ships with enough introspection to turn it into one, and the whole skill is knowing which view answers which question. There are three you will use constantly.</p>

<h3>pg_stat_activity — what is happening right now</h3>
<pre><code class="language-sql"><span class="tok-keyword">SELECT</span> pid, application_name <span class="tok-keyword">AS</span> app, state,
       wait_event_type <span class="tok-keyword">AS</span> loai_cho, wait_event <span class="tok-keyword">AS</span> cho,
       round(extract(epoch <span class="tok-keyword">FROM</span> now() - query_start)::numeric, 1) <span class="tok-keyword">AS</span> giay,
       left(query, 30) <span class="tok-keyword">AS</span> query
<span class="tok-keyword">FROM</span> pg_stat_activity
<span class="tok-keyword">WHERE</span> backend_type = <span class="tok-string">'client backend'</span> <span class="tok-keyword">AND</span> pid &lt;&gt; pg_backend_pid()
<span class="tok-keyword">ORDER BY</span> giay <span class="tok-keyword">DESC</span>;</code></pre>
<div class="out"> pid |   app    |             state             | loai_cho |      cho      | giay |             query              
-----+----------+-------------------------------+----------+---------------+------+--------------------------------
 232 | bao-cao  | active                        | Timeout  | PgSleep       |  6.3 | SELECT pg_sleep(90) AS bao_cao
 240 | web-quen | idle in transaction           | Client   | ClientRead    |  6.2 | UPDATE hang SET n = n + 1 WHER
 250 | loi      | idle in transaction (aborted) | Client   | ClientRead    |  5.2 | SELECT 1/0;
 260 | pool     | idle                          | Client   | ClientRead    |  5.1 | SELECT 1;
 270 | web-2    | active                        | Lock     | transactionid |  4.1 | UPDATE hang SET n = n + 1 WHER
(5 rows)</div>
<p>Five real sessions on a scratch PostgreSQL 17.11 server: a report sleeping, a web request that opened a transaction and went quiet, one whose transaction failed, an idle pool connection, and a web request waiting for a row lock (<code>Lock</code> / <code>transactionid</code>) held by the quiet one — <code>pg_blocking_pids(270)</code> returns <code>{240}</code>. The <code>state</code> column is the one to read first:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-lname"><code>active</code></span><span class="lz-lnote">Running a query right now. If several are active and slow, look at <code>wait_event</code> — a row of <code>Lock</code> waits means contention (Chapter 11), <code>IO</code> means disk.</span></div>
<div class="lz-layer"><span class="lz-lname"><code>idle</code></span><span class="lz-lnote">Connected, doing nothing, holding no transaction. Harmless — this is what a healthy pool looks like at rest.</span></div>
<div class="lz-layer"><span class="lz-lname"><code>idle in transaction</code></span><span class="lz-lnote">The dangerous one. An open transaction doing nothing: holding locks, and blocking vacuum everywhere once it has written or keeps a snapshot (11.1, 14.3). Any of these older than a few minutes is a bug.</span></div>
<div class="lz-layer"><span class="lz-lname"><code>idle in transaction (aborted)</code></span><span class="lz-lnote">Same, plus the transaction has already errored — the state from lesson 11.1 where every further command is refused. The application is not handling an error somewhere.</span></div>
</div>
<p>Two things you can do from here: <code>pg_cancel_backend(pid)</code> cancels the running query and is safe; <code>pg_terminate_backend(pid)</code> kills the whole connection and is the blunter tool. Use cancel first.</p>

<h3>pg_stat_statements — what has been expensive over time</h3>
<p>This is an extension and it must be preloaded, which requires a restart — do it before you need it:</p>
<pre><code class="language-sql"><span class="tok-comment"># postgresql.conf</span>
shared_preload_libraries = <span class="tok-string">'pg_stat_statements'</span>
<span class="tok-comment"># rồi khởi động lại, rồi:</span>
<span class="tok-keyword">CREATE EXTENSION</span> pg_stat_statements;</code></pre>
<p>Then it answers the question that matters. A workload of eight queries — five cheap ones, two expensive ones, one aggregate:</p>
<pre><code class="language-sql"><span class="tok-keyword">SELECT</span> calls,
       round(total_exec_time::numeric,1) <span class="tok-keyword">AS</span> tong_ms,
       round(mean_exec_time::numeric,2)  <span class="tok-keyword">AS</span> tb_ms,
       rows, left(query,52) <span class="tok-keyword">AS</span> truy_van
<span class="tok-keyword">FROM</span> pg_stat_statements
<span class="tok-keyword">ORDER BY</span> total_exec_time <span class="tok-keyword">DESC</span> <span class="tok-keyword">LIMIT</span> 5;</code></pre>
<div class="out"> calls | tong_ms | tb_ms | rows |                  truy_van
-------+---------+-------+------+--------------------------------------------
     2 |   103.3 | 51.65 |    2 | SELECT count(*) FROM big WHERE val LIKE $1
     1 |    34.5 | 34.48 |    1 | SELECT sum(id) FROM big
     5 |     0.5 |  0.10 |    5 | SELECT count(*) FROM big WHERE bucket = $1
(3 rows)</div>
<p>(PostgreSQL 17.11; the real query also had <code>WHERE query LIKE '%FROM big%'</code> to hide its own bookkeeping.) The <code>LIKE</code> query ran <strong>twice</strong> and consumed <strong>103.3 ms</strong>; the indexed query ran <strong>five times</strong> and consumed <strong>0.5 ms</strong>. Now let the cheap one run the way a busy page would — pgbench, 20,000 times — and ask again:</p>
<div class="out"> calls | tong_ms | tb_ms | rows  |                  truy_van
-------+---------+-------+-------+--------------------------------------------
 20005 |  1048.5 |  0.05 | 20005 | SELECT count(*) FROM big WHERE bucket = $1
     2 |   103.3 | 51.65 |     2 | SELECT count(*) FROM big WHERE val LIKE $1
     1 |    34.5 | 34.48 |     1 | SELECT sum(id) FROM big</div>
<p>The 0.05 ms query now costs ten times the slow-looking one. Sort by <code>calls</code> or by <code>mean_exec_time</code> alone and you would optimise the wrong one.</p>
<div class="callout ok"><strong>Always order by <code>total_exec_time</code>.</strong> It is the only column that captures real impact — a 2 ms query called 100,000 times matters more than a 3-second report run nightly, and neither <code>calls</code> nor <code>mean_exec_time</code> alone will tell you that. Notice too that literals are replaced with <code>$1</code>: the same query with different values is grouped into one row, which is what makes the totals meaningful.</div>

<h3>pg_stat_user_indexes — indexes nobody uses</h3>
<p>Chapter 9 warned that an unused index is pure cost: it slows every write and occupies disk while helping nothing. This finds them:</p>
<pre><code class="language-sql"><span class="tok-keyword">SELECT</span> relname, indexrelname, idx_scan,
       pg_size_pretty(pg_relation_size(indexrelid)) <span class="tok-keyword">AS</span> kich_thuoc
<span class="tok-keyword">FROM</span> pg_stat_user_indexes
<span class="tok-keyword">WHERE</span> idx_scan = 0
<span class="tok-keyword">ORDER BY</span> pg_relation_size(indexrelid) <span class="tok-keyword">DESC</span>;</code></pre>
<p><code>idx_scan = 0</code> means it has never been used since statistics were last reset. Two cautions before you drop anything: the counters reset when you run <code>pg_stat_reset()</code> or restore the database, so check <code>stats_reset</code> in <code>pg_stat_database</code> first; and a unique index may exist to enforce a constraint rather than to speed a query, so an unused one can still be doing essential work.</p>

<h3>A short list worth alarming on</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Connections used vs <code>max_connections</code></span><span class="lz-d">Alarm well before 100% — at 80% you still have time to act (14.1).</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Oldest transaction age</span><span class="lz-d"><code>max(now()-xact_start)</code>. Catches the stuck transaction that blocks vacuum before it causes bloat, not after.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Dead-tuple ratio on your busiest tables</span><span class="lz-d">From 14.3. Rising and staying high means autovacuum is losing.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t"><code>age(datfrozenxid)</code></span><span class="lz-d">The wraparound counter. Boring for years, then an outage — which is exactly why it belongs on a dashboard.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Cache hit ratio</span><span class="lz-d"><code>SELECT sum(blks_hit)*100.0/sum(blks_hit+blks_read) FROM pg_stat_database;</code> — a healthy OLTP database sits above 99%. A sustained drop means the working set stopped fitting in RAM.</span></div>
</div>
<div class="pitfall"><p><strong>Trap — installing pg_stat_statements during the incident.</strong> It needs <code>shared_preload_libraries</code>, which needs a <strong>restart</strong> — so the moment you most want the data is the moment you cannot get it without making the outage worse, and even after the restart the view starts empty, having recorded nothing about what just happened. Enable it on day one, when a restart costs nothing. The same logic applies to <code>log_min_duration_statement</code> (log every query slower than, say, 500 ms) and <code>log_lock_waits</code>: both are cheap, both are set-and-forget, and both answer questions that are unanswerable afterwards. Observability you switch on during the fire only tells you about the next fire.</p></div>
<a class="link-card codelab" href="/code-lab/postgresql${REF}" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Practice: run a mixed workload, then find the expensive query by total time</span><span class="lc-sub">The Code Lab track reproduces the 103.3 ms vs 1,048.5 ms result.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 14 · Bài 14.4 · Giai đoạn 4 — Trên production</span>
<h2>Ba khung nhìn, và mỗi cái trả lời điều gì</h2>
<p class="lead">"Trang web chậm" không phải một CHẨN ĐOÁN. PostgreSQL có sẵn đủ công cụ tự soi để biến nó thành chẩn đoán, và toàn bộ kỹ năng nằm ở chỗ biết khung nhìn nào trả lời câu hỏi nào. Có ba cái bạn sẽ dùng liên tục.</p>

<h3>pg_stat_activity — chuyện gì đang xảy ra NGAY LÚC NÀY</h3>
<pre><code class="language-sql"><span class="tok-keyword">SELECT</span> pid, application_name <span class="tok-keyword">AS</span> app, state,
       wait_event_type <span class="tok-keyword">AS</span> loai_cho, wait_event <span class="tok-keyword">AS</span> cho,
       round(extract(epoch <span class="tok-keyword">FROM</span> now() - query_start)::numeric, 1) <span class="tok-keyword">AS</span> giay,
       left(query, 30) <span class="tok-keyword">AS</span> query
<span class="tok-keyword">FROM</span> pg_stat_activity
<span class="tok-keyword">WHERE</span> backend_type = <span class="tok-string">'client backend'</span> <span class="tok-keyword">AND</span> pid &lt;&gt; pg_backend_pid()
<span class="tok-keyword">ORDER BY</span> giay <span class="tok-keyword">DESC</span>;</code></pre>
<div class="out"> pid |   app    |             state             | loai_cho |      cho      | giay |             query              
-----+----------+-------------------------------+----------+---------------+------+--------------------------------
 232 | bao-cao  | active                        | Timeout  | PgSleep       |  6.3 | SELECT pg_sleep(90) AS bao_cao
 240 | web-quen | idle in transaction           | Client   | ClientRead    |  6.2 | UPDATE hang SET n = n + 1 WHER
 250 | loi      | idle in transaction (aborted) | Client   | ClientRead    |  5.2 | SELECT 1/0;
 260 | pool     | idle                          | Client   | ClientRead    |  5.1 | SELECT 1;
 270 | web-2    | active                        | Lock     | transactionid |  4.1 | UPDATE hang SET n = n + 1 WHER
(5 rows)</div>
<p>Năm phiên thật trên một máy nháp PostgreSQL 17.11: một báo cáo đang ngủ, một request web mở giao dịch rồi im lặng, một phiên có giao dịch đã lỗi, một kết nối pool đang rảnh, và một request web đang chờ khoá dòng (<code>Lock</code> / <code>transactionid</code>) do phiên im lặng kia giữ — <code>pg_blocking_pids(270)</code> trả về <code>{240}</code>. Cột <code>state</code> là cột phải đọc trước tiên:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-lname"><code>active</code></span><span class="lz-lnote">Đang chạy một truy vấn ngay lúc này. Nếu nhiều cái cùng active và cùng chậm, hãy nhìn <code>wait_event</code> — một dãy chờ <code>Lock</code> nghĩa là tranh chấp (Chương 11), <code>IO</code> nghĩa là đĩa.</span></div>
<div class="lz-layer"><span class="lz-lname"><code>idle</code></span><span class="lz-lnote">Đang kết nối, không làm gì, không giữ giao dịch nào. Vô hại — một pool khoẻ mạnh lúc rảnh trông đúng như vậy.</span></div>
<div class="lz-layer"><span class="lz-lname"><code>idle in transaction</code></span><span class="lz-lnote">Cái NGUY HIỂM. Một giao dịch đang mở mà không làm gì: đang giữ khoá, và chặn cả vacuum ở khắp nơi nếu nó đã ghi hay còn giữ ảnh chụp (11.1, 14.3). Bất kỳ cái nào già hơn vài phút đều là một con bug.</span></div>
<div class="lz-layer"><span class="lz-lname"><code>idle in transaction (aborted)</code></span><span class="lz-lnote">Y như trên, cộng thêm việc giao dịch ĐÃ lỗi — đúng cái trạng thái ở bài 11.1 nơi mọi lệnh tiếp theo đều bị từ chối. Ứng dụng đang không xử lý một lỗi ở đâu đó.</span></div>
</div>
<p>Hai việc bạn làm được từ đây: <code>pg_cancel_backend(pid)</code> huỷ truy vấn đang chạy và AN TOÀN; <code>pg_terminate_backend(pid)</code> giết cả kết nối và là công cụ thô bạo hơn. Hãy dùng cancel trước.</p>

<h3>pg_stat_statements — cái gì đã ĐẮT theo thời gian</h3>
<p>Đây là một phần mở rộng và nó phải được nạp trước, tức là cần KHỞI ĐỘNG LẠI — hãy làm việc đó TRƯỚC khi bạn cần tới nó:</p>
<pre><code class="language-sql"><span class="tok-comment"># postgresql.conf</span>
shared_preload_libraries = <span class="tok-string">'pg_stat_statements'</span>
<span class="tok-comment"># rồi khởi động lại, rồi:</span>
<span class="tok-keyword">CREATE EXTENSION</span> pg_stat_statements;</code></pre>
<p>Rồi nó trả lời câu hỏi thật sự quan trọng. Một khối việc gồm tám truy vấn — năm cái rẻ, hai cái đắt, một phép tổng hợp:</p>
<pre><code class="language-sql"><span class="tok-keyword">SELECT</span> calls,
       round(total_exec_time::numeric,1) <span class="tok-keyword">AS</span> tong_ms,
       round(mean_exec_time::numeric,2)  <span class="tok-keyword">AS</span> tb_ms,
       rows, left(query,52) <span class="tok-keyword">AS</span> truy_van
<span class="tok-keyword">FROM</span> pg_stat_statements
<span class="tok-keyword">ORDER BY</span> total_exec_time <span class="tok-keyword">DESC</span> <span class="tok-keyword">LIMIT</span> 5;</code></pre>
<div class="out"> calls | tong_ms | tb_ms | rows |                  truy_van
-------+---------+-------+------+--------------------------------------------
     2 |   103.3 | 51.65 |    2 | SELECT count(*) FROM big WHERE val LIKE $1
     1 |    34.5 | 34.48 |    1 | SELECT sum(id) FROM big
     5 |     0.5 |  0.10 |    5 | SELECT count(*) FROM big WHERE bucket = $1
(3 rows)</div>
<p>(PostgreSQL 17.11; câu thật có thêm <code>WHERE query LIKE '%FROM big%'</code> để giấu phần sổ sách của chính nó.) Truy vấn <code>LIKE</code> chạy <strong>HAI</strong> lượt và ngốn <strong>103,3 ms</strong>; truy vấn có chỉ mục chạy <strong>NĂM</strong> lượt và ngốn <strong>0,5 ms</strong>. Giờ cho câu rẻ chạy đúng như một trang web đông khách — pgbench, 20.000 lượt — rồi hỏi lại:</p>
<div class="out"> calls | tong_ms | tb_ms | rows  |                  truy_van
-------+---------+-------+-------+--------------------------------------------
 20005 |  1048.5 |  0.05 | 20005 | SELECT count(*) FROM big WHERE bucket = $1
     2 |   103.3 | 51.65 |     2 | SELECT count(*) FROM big WHERE val LIKE $1
     1 |    34.5 | 34.48 |     1 | SELECT sum(id) FROM big</div>
<p>Câu 0,05 ms giờ tốn gấp mười câu trông có vẻ chậm. Chỉ sắp theo <code>calls</code> hay theo <code>mean_exec_time</code> thì bạn sẽ đi tối ưu nhầm cái.</p>
<div class="callout ok"><strong>LUÔN sắp theo <code>total_exec_time</code>.</strong> Đó là cột DUY NHẤT nắm được tác động thật — một truy vấn 2 ms gọi 100.000 lần quan trọng hơn một báo cáo 3 giây chạy mỗi đêm, và cả <code>calls</code> lẫn <code>mean_exec_time</code> đứng một mình đều không nói cho bạn biết điều đó. Cũng để ý các hằng số đã bị thay bằng <code>$1</code>: cùng một truy vấn với giá trị khác nhau được gom vào MỘT dòng, và chính điều đó làm các con số tổng có ý nghĩa.</div>

<h3>pg_stat_user_indexes — những chỉ mục KHÔNG AI dùng</h3>
<p>Chương 9 đã cảnh báo rằng một chỉ mục không ai dùng là chi phí thuần: nó làm chậm mọi lệnh ghi và chiếm đĩa mà chẳng giúp gì. Câu này tìm ra chúng:</p>
<pre><code class="language-sql"><span class="tok-keyword">SELECT</span> relname, indexrelname, idx_scan,
       pg_size_pretty(pg_relation_size(indexrelid)) <span class="tok-keyword">AS</span> kich_thuoc
<span class="tok-keyword">FROM</span> pg_stat_user_indexes
<span class="tok-keyword">WHERE</span> idx_scan = 0
<span class="tok-keyword">ORDER BY</span> pg_relation_size(indexrelid) <span class="tok-keyword">DESC</span>;</code></pre>
<p><code>idx_scan = 0</code> nghĩa là nó chưa từng được dùng kể từ lần thống kê được reset gần nhất. Hai điều cần cẩn trọng trước khi xoá bất cứ thứ gì: các bộ đếm bị reset khi bạn chạy <code>pg_stat_reset()</code> hoặc khôi phục cơ sở dữ liệu, nên hãy kiểm <code>stats_reset</code> trong <code>pg_stat_database</code> trước; và một chỉ mục unique có thể tồn tại để THỰC THI một ràng buộc chứ không phải để tăng tốc truy vấn, nên một cái "không được dùng" vẫn có thể đang làm việc thiết yếu.</p>

<h3>Một danh sách ngắn đáng đặt cảnh báo</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Kết nối đang dùng so với <code>max_connections</code></span><span class="lz-d">Cảnh báo TRƯỚC 100% một quãng xa — ở 80% bạn vẫn còn thời gian để hành động (14.1).</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Tuổi của giao dịch già nhất</span><span class="lz-d"><code>max(now()-xact_start)</code>. Bắt được cái giao dịch kẹt đang chặn vacuum TRƯỚC khi nó gây bloat, chứ không phải sau.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Tỉ lệ dead tuple trên các bảng bận nhất</span><span class="lz-d">Từ bài 14.3. Tăng rồi ở lì trên cao nghĩa là autovacuum đang thua.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t"><code>age(datfrozenxid)</code></span><span class="lz-d">Bộ đếm wraparound. Nhàm chán suốt nhiều năm, rồi thành một sự cố — và đó CHÍNH LÀ lý do nó thuộc về một bảng điều khiển.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Tỉ lệ trúng cache</span><span class="lz-d"><code>SELECT sum(blks_hit)*100.0/sum(blks_hit+blks_read) FROM pg_stat_database;</code> — một cơ sở dữ liệu OLTP khoẻ nằm trên 99%. Tụt kéo dài nghĩa là tập dữ liệu làm việc đã thôi vừa với RAM.</span></div>
</div>
<div class="pitfall"><p><strong>Bẫy — cài pg_stat_statements NGAY TRONG lúc đang có sự cố.</strong> Nó cần <code>shared_preload_libraries</code>, mà cái đó cần <strong>KHỞI ĐỘNG LẠI</strong> — nên đúng cái lúc bạn thèm dữ liệu nhất lại là lúc bạn không lấy được nó mà không làm sự cố tệ thêm, và ngay cả sau khi khởi động lại thì khung nhìn cũng bắt đầu từ RỖNG, chẳng ghi lại gì về chuyện vừa xảy ra. Hãy bật nó từ NGÀY ĐẦU, khi một lần khởi động lại chẳng tốn gì. Cùng logic đó áp cho <code>log_min_duration_statement</code> (ghi log mọi truy vấn chậm hơn, ví dụ, 500 ms) và <code>log_lock_waits</code>: cả hai đều rẻ, cả hai đều bật-rồi-quên, và cả hai đều trả lời những câu hỏi mà sau đó thì không thể trả lời được nữa. Thứ quan trắc bạn bật lên GIỮA đám cháy chỉ kể cho bạn nghe về đám cháy LẦN SAU.</p></div>
<a class="link-card codelab" href="/code-lab/postgresql${REF}" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Thực hành: chạy một khối việc hỗn hợp, rồi tìm ra truy vấn đắt theo TỔNG thời gian</span><span class="lc-sub">Nhánh Code Lab tái hiện kết quả 103,3 ms so với 1.048,5 ms.</span></span>
</a>
</div>
`,
    },

    /* ─────────────────────────── 14.5 ─────────────────────────── */
    {
      title: '14.5 — Chapter 14 quiz|||14.5 — Kiểm tra Chương 14',
      slug: 'postgresql-14-5-quiz',
      type: 'QUIZ',
      isFreePreview: true,
      description: 'Tám câu về giá kết nối, max_connections, chỉnh cỡ pool, PgBouncer transaction mode, ngưỡng autovacuum, wraparound, và đọc pg_stat_statements.',
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 14 · Quiz</span>
<h2>Check what stuck</h2>
<p class="lead">Eight questions on connections, pooling and operations. Answer from memory; the questions follow the lesson order.</p>
<div class="callout ok">Aim for 7/8. The two that matter most in real work: why raising <code>max_connections</code> is the wrong fix (14.1), and why <code>pg_stat_statements</code> must be ordered by <code>total_exec_time</code> (14.4).</div>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 14 · Kiểm tra</span>
<h2>Xem thử đọng lại được gì</h2>
<p class="lead">Tám câu về kết nối, pool và vận hành. Trả lời bằng trí nhớ; các câu theo thứ tự bài.</p>
<div class="callout ok">Hãy nhắm 7/8. Hai câu quan trọng nhất trong việc thật: vì sao TĂNG <code>max_connections</code> là cách sửa SAI (14.1), và vì sao <code>pg_stat_statements</code> phải sắp theo <code>total_exec_time</code> (14.4).</div>
</div>
`,
      quiz: {
        timeLimitSeconds: 720,
        questions: [
          {
            question: 'PostgreSQL allocates what per client connection?|||PostgreSQL cấp phát cái gì cho mỗi kết nối client?',
            options: [
              'A lightweight worker thread inside the main postmaster process|||Một luồng làm việc nhẹ chạy trong tiến trình chính postmaster',
              'A full operating-system backend process with its own private memory|||Một tiến trình backend đầy đủ của hệ điều hành có vùng bộ nhớ riêng',
              'A dedicated buffer slot reserved inside the shared memory pool|||Một suất bộ đệm cố định được giữ riêng trong vùng bộ nhớ chung',
              'A passive socket handle that spawns a worker upon the first query|||Một kết nối chờ chưa tạo tiến trình cho tới khi có truy vấn đầu',
            ],
            correctIndex: 1,
            explanation: 'When a client connects, `postmaster` calls `fork()` to spawn a full OS backend process with its own private memory for sorting, hashing, and local caches. This process-per-connection design isolates private session memory and ordinary query errors (`ERROR`), while making connections costly in RAM and CPU and strictly limited. PostgreSQL does not use a thread-per-connection model like MySQL, nor does it simply reserve a `shared_buffers` slot, as all backends share `shared_buffers`. The backend process is also created immediately at connect time rather than waiting for the first query.|||Khi có client kết nối, `postmaster` gọi `fork()` để tạo một tiến trình backend đầy đủ của hệ điều hành với vùng bộ nhớ riêng cho sắp xếp, băm và bộ đệm cục bộ. Thiết kế này giúp tách biệt vùng nhớ riêng và lỗi truy vấn thông thường (`ERROR`) giữa các phiên, nhưng làm kết nối tốn RAM, CPU và bị giới hạn chặt. PostgreSQL không dùng mô hình luồng nhẹ như MySQL, cũng không chỉ cấp một suất trong `shared_buffers` vì mọi backend đều dùng chung vùng đệm đó. Tiến trình backend được tạo ngay khi kết nối chứ không đợi tới câu truy vấn đầu tiên.',
            points: 1,
          },
          {
            question: 'Measured: a query takes 0.425 ms reused, but 6.765 ms when a new connection is opened for it. What does that mean in practice?|||Đo được: một truy vấn tốn 0,425 ms khi tái dùng kết nối, nhưng 6,765 ms khi mở kết nối mới cho nó. Trong thực tế điều đó nghĩa là gì?',
            options: [
              'The query itself is slow on cold sessions and needs an index to cut planning overhead|||Bản thân câu truy vấn chậm ở phiên mới và cần thêm chỉ mục để giảm chi phí lập kế hoạch',
              'About 94% of the time goes to connection setup, so pooling makes reuse nearly free|||Khoảng 94% thời gian tốn cho việc thiết lập kết nối nên dùng pool gần như miễn phí',
              'The server is misconfigured and adds a 6 ms lock wait before running each query|||Máy chủ bị cấu hình sai nên thêm 6 ms chờ khoá trước khi chạy từng câu truy vấn',
              'Fresh connections pay a one-time warmup cost and soon overtake reused connections|||Kết nối mới tốn chi phí khởi động ban đầu rồi sẽ chạy nhanh hơn kết nối tái dùng',
            ],
            correctIndex: 1,
            explanation: 'Opening a new connection takes 6.765 ms for TCP/TLS handshakes, SCRAM-SHA-256 authentication, `fork()`, and backend initialization, while the query itself takes 0.425 ms. That means about 94% of the time is setup overhead, which a pool amortizes once (measured at 0.442 ms per query). The SQL itself is already fast at 0.425 ms, so indexing or rewriting will not fix connection cost. This 6 ms gap is normal OS and protocol overhead rather than a server lock misconfiguration, and every brand-new connection pays the setup cost again instead of overtaking reused ones.|||Mở kết nối mới tốn 6,765 ms cho bắt tay TCP/TLS, xác thực SCRAM-SHA-256, gọi `fork()` và khởi tạo backend, trong khi bản thân câu truy vấn chỉ mất 0,425 ms. Tức khoảng 94% thời gian là khâu chuẩn bị, và pool chỉ trả chi phí này một lần (đo thực tế 0,442 ms/câu). Bản thân câu SQL đã rất nhanh nên thêm chỉ mục không giải quyết được chi phí mở kết nối. Khoảng chênh ~6 ms là bản chất giao thức và hệ điều hành chứ không phải lỗi chờ khoá do cấu hình sai, và mỗi kết nối mới đều phải trả lại chi phí đó nên không thể nhanh hơn kết nối tái dùng.',
            points: 1,
          },
          {
            question: 'Your app hits "sorry, too many clients already". Why is raising max_connections to 500 usually wrong?|||App của bạn gặp "sorry, too many clients already". Vì sao tăng max_connections lên 500 thường là SAI?',
            options: [
              'Raising `max_connections` divides `shared_buffers` per slot and hurts cache hit ratios|||Tăng `max_connections` sẽ chia nhỏ `shared_buffers` cho từng suất và làm giảm trúng đệm',
              'Extra backends allocate `work_mem`, risking OOM crashes and cutting throughput via contention|||Nhiều backend cấp phát `work_mem` dễ bị OOM killer hạ gục và làm giảm thông lượng khi tranh CPU',
              'Changing `max_connections` forces a full cluster rebuild instead of a simple server restart|||Đổi `max_connections` đòi hỏi phải khởi tạo lại cả cụm dữ liệu thay vì khởi động lại máy chủ',
              'Opening 500 slots pauses `autovacuum` workers until active client sessions drop below 100|||Mở 500 suất sẽ làm `autovacuum` phải tạm dừng cho tới khi số phiên đang chạy giảm dưới 100',
            ],
            correctIndex: 1,
            explanation: 'Every connection slot costs RAM, and each active backend can allocate `work_mem` multiple times per query for sorts or hashes. On a small VPS, raising `max_connections` to 500 trades a clean 53300 error for the OS OOM killer terminating `postmaster`, while hundreds of processes fighting over a few CPU cores also reduce throughput; use right-sized pools or PgBouncer instead. `shared_buffers` is shared across backends rather than split per slot. Changing `max_connections` only requires a server restart, not a cluster rebuild, and it does not pause `autovacuum` workers.|||Mỗi suất kết nối đều tốn RAM và mỗi backend đang chạy có thể cấp phát `work_mem` nhiều lần cho các phép sắp xếp hoặc băm. Trên VPS nhỏ, tăng `max_connections` lên 500 biến lỗi 53300 sạch sẽ thành việc OOM killer giết `postmaster`, còn hàng trăm tiến trình tranh nhau vài nhân CPU lại làm giảm thông lượng; nên chỉnh cỡ pool hoặc dùng PgBouncer. `shared_buffers` được dùng chung chứ không bị chia nhỏ theo từng suất. Đổi `max_connections` chỉ cần khởi động lại máy chủ chứ không phải dựng lại cụm, và nó cũng không làm tạm dừng `autovacuum`.',
            points: 1,
          },
          {
            question: 'cuongthai.com runs 12 client processes with pool size 10 against max_connections=100. What is the problem?|||cuongthai.com chạy 12 tiến trình client với pool cỡ 10 trên max_connections=100. Vấn đề là gì?',
            options: [
              'All 12 processes share one pool of 10 slots, leaving 90 server slots unused at peak load|||Cả 12 tiến trình dùng chung một pool 10 suất nên 90 suất máy chủ bị bỏ phí lúc cao tải',
              'Total demand reaches 120 slots across 12 pools, exceeding 100 and failing under spikes|||Tổng nhu cầu đạt 120 suất qua 12 pool, vượt mức 100 và sẽ lỗi khi lưu lượng tăng vọt',
              'Each pool size of 10 is far too small and should be raised to 100 to match the server limit|||Cỡ pool 10 ở mỗi tiến trình là quá nhỏ và cần tăng lên 100 để khớp với giới hạn máy chủ',
              'The first 10 processes claim all 100 slots on startup, blocking the last 2 right away|||Mười tiến trình đầu chiếm đủ 100 suất khi chạy và chặn ngay 2 tiến trình còn lại',
            ],
            correctIndex: 1,
            explanation: 'Each client process maintains its own separate pool, so total potential demand is 12 × 10 = 120 connections against a limit of 100 (really 97 for non-superusers). The system looks fine at low load because pools stay partly empty, but fails with error 53300 during a traffic spike when all 12 processes get busy at once. Pools are not shared across OS processes, and raising each pool to 100 would multiply the oversubscription to 1,200. Pools also open connections lazily as traffic arrives rather than locking all 100 slots on startup.|||Mỗi tiến trình client giữ một pool riêng nên tổng nhu cầu tối đa là 12 × 10 = 120 kết nối, vượt giới hạn 100 (thực tế còn 97 cho role thường). Hệ thống sống sót lúc rảnh vì hiếm khi cả 12 tiến trình cùng bận, nhưng sẽ gặp lỗi 53300 khi lưu lượng tăng đột biến. Các pool không dùng chung giữa các tiến trình, còn tăng mỗi pool lên 100 sẽ đẩy tổng nhu cầu lên tới 1.200. Pool cũng không chiếm trọn 100 suất ngay khi khởi động mà mở dần theo tải thực tế.',
            points: 1,
          },
          {
            question: 'Behind PgBouncer in transaction mode, which of these stops working reliably?|||Đứng sau PgBouncer ở chế độ transaction, thứ nào sau đây thôi hoạt động đáng tin?',
            options: [
              'Multi-statement transactions using `BEGIN`, `COMMIT`, and `ROLLBACK` blocks|||Giao dịch nhiều câu lệnh có dùng khối `BEGIN`, `COMMIT` và `ROLLBACK`',
              'Session state like prepared statements, `SET`, temp tables, and `LISTEN`|||Trạng thái phiên như prepared statement, `SET`, bảng tạm và `LISTEN`',
              'Transaction-scoped settings like `SET LOCAL` and `pg_advisory_xact_lock` calls|||Thiết lập phạm vi giao dịch như `SET LOCAL` và khoá `pg_advisory_xact_lock`',
              'Ordinary `SELECT` queries, B-tree index scans, and standard `JOIN` queries|||Câu `SELECT` thông thường, quét chỉ mục B-tree và các phép `JOIN` chuẩn',
            ],
            correctIndex: 1,
            explanation: 'In transaction mode, PgBouncer returns the backend to the pool after `COMMIT` or `ROLLBACK`, so consecutive transactions from one client can hit different backends. Session state breaks: `SET` variables, temp tables, session advisory locks, `LISTEN/NOTIFY`, and prepared statements (unless disabled client-side, like `pgbouncer=true` in Prisma, or tracked by PgBouncer\'s `max_prepared_statements`). Multi-statement transactions stay pinned to one backend until they end. `SET LOCAL`, `pg_advisory_xact_lock`, and ordinary `SELECT`, `JOIN`, and index queries all work reliably.|||Ở chế độ transaction, PgBouncer trả backend về pool ngay sau `COMMIT` hoặc `ROLLBACK`, nên các giao dịch liên tiếp của cùng một client có thể rơi vào các backend khác nhau. Mọi thứ gắn với trạng thái phiên đều mất tin cậy: biến `SET`, bảng tạm, advisory lock phạm vi phiên, `LISTEN/NOTIFY` và prepared statement (trừ khi tắt ở phía client như tham số `pgbouncer=true` của Prisma, hoặc bật cấu hình `max_prepared_statements` trên PgBouncer). Giao dịch nhiều câu lệnh vẫn giữ chung một backend cho tới khi kết thúc. `SET LOCAL`, `pg_advisory_xact_lock` và câu `SELECT`, `JOIN`, chỉ mục đều chạy bình thường.',
            points: 1,
          },
          {
            question: 'With defaults, when does autovacuum first consider a 1,000,000-row table?|||Với các giá trị mặc định, autovacuum ngó tới một bảng 1.000.000 dòng lần đầu khi nào?',
            options: [
              'After 50 dead tuples accumulate, using the base vacuum threshold without table scaling|||Sau khi tích luỹ 50 dead tuple theo ngưỡng cơ sở mà không nhân tỉ lệ theo kích cỡ bảng',
              'After 200,050 dead tuples accumulate, using 50 plus 20% of the 1,000,000 live rows|||Sau khi tích luỹ 200.050 dead tuple, tính bằng 50 cộng 20% của 1.000.000 dòng sống',
              'Every 60 seconds when the launcher wakes up, vacuuming the table on a fixed schedule|||Cứ mỗi 60 giây khi launcher thức dậy, tiến hành dọn dẹp bảng theo lịch trình cố định',
              'After 1,000 dead tuples accumulate, matching the default insert threshold setting|||Sau khi tích luỹ 1.000 dead tuple theo đúng ngưỡng chèn mặc định của PostgreSQL',
            ],
            correctIndex: 1,
            explanation: 'By default, autovacuum triggers when dead tuples exceed `autovacuum_vacuum_threshold` (50) plus `autovacuum_vacuum_scale_factor` (0.2) times live rows: 50 + 0.2 × 1,000,000 = 200,050. Because a large table can bloat by ~20% first, tune hot tables individually with `ALTER TABLE ... SET (...)` (for example, scale factor 0.01). Using 50 alone ignores the 20% scale factor, and the 1,000 insert threshold also adds a 20% scale factor and applies to inserts. The 60-second `autovacuum_naptime` is how often the launcher checks tables, not a fixed vacuum schedule.|||Mặc định, autovacuum chạy khi số dead tuple vượt `autovacuum_vacuum_threshold` (50) cộng `autovacuum_vacuum_scale_factor` (0,2) nhân số dòng sống: 50 + 0,2 × 1.000.000 = 200.050. Vì bảng lớn có thể phình ~20% trước khi được dọn, nên chỉnh riêng bảng nóng bằng `ALTER TABLE ... SET (...)` (ví dụ hệ số 0,01). Lấy mốc 50 bỏ quên phần tỉ lệ 20%, còn ngưỡng 1.000 cũng cộng thêm 20% và áp dụng cho thao tác chèn. Chu kỳ 60 giây của `autovacuum_naptime` là tần suất launcher đi kiểm tra chứ không phải lịch dọn cố định.',
            points: 1,
          },
          {
            question: 'What is transaction ID wraparound and what causes it?|||Transaction ID wraparound là gì và cái gì gây ra nó?',
            options: [
              'WAL segments loop and overwrite unarchived logs when disk storage runs low on the primary|||Các tệp WAL quay vòng ghi đè log chưa lưu trữ khi dung lượng đĩa trên máy chủ chính bị đầy',
              'The 32-bit XID counter wraps when blocked vacuum cannot freeze rows, halting writes|||Bộ đếm XID 32 bit quay vòng do vacuum bị chặn đóng băng dòng cũ nên máy chủ ngừng ghi',
              'Standby replicas fall behind primary sequence numbers when streaming replication drops out|||Các bản sao đọc bị tụt lại sau số thứ tự giao dịch của máy chính khi kết nối nhân bản bị đứt',
              'Primary key sequences overflow 32-bit integers when heavy inserts skip index cleanup|||Chuỗi khoá chính 32 bit bị tràn giới hạn số nguyên khi lệnh chèn dày đặc bỏ qua dọn chỉ mục',
            ],
            correctIndex: 1,
            explanation: 'PostgreSQL tracks row visibility with a 32-bit transaction ID (XID) counter, so `VACUUM` must freeze old rows before ~2.1 billion transactions pass. If `VACUUM` is blocked by a long transaction, an abandoned replication slot, or an uncommitted prepared transaction, PostgreSQL refuses new writes to prevent data loss (reads still work); monitor `age(datfrozenxid)` to catch it early. It is not a WAL disk-full overwrite, nor a replica-only lag issue (it hits the primary directly), nor a primary-key `SERIAL` integer overflow, which is unrelated to MVCC freezing.|||PostgreSQL theo dõi khả năng nhìn thấy dòng bằng bộ đếm XID 32 bit nên `VACUUM` phải đóng băng dòng cũ trước mốc ~2,1 tỉ giao dịch. Nếu `VACUUM` bị chặn bởi giao dịch chạy dài, replication slot bỏ rơi hay prepared transaction chưa commit, máy chủ sẽ từ chối mọi lệnh ghi để tránh mất dữ liệu (vẫn đọc được); hãy theo dõi `age(datfrozenxid)` để phòng ngừa. Đây không phải lỗi đầy đĩa ghi đè WAL, không chỉ xảy ra ở bản sao vì nó đánh thẳng vào máy chính, và cũng khác với lỗi tràn số nguyên của khoá chính.',
            points: 1,
          },
          {
            question: 'In pg_stat_statements a query with 2 calls shows 103.3 ms total; another with 5 calls shows 0.5 ms total. Which do you optimise, and which column should you sort by?|||Trong pg_stat_statements, một truy vấn 2 lượt gọi hiện 103,3 ms tổng; cái khác 5 lượt gọi hiện 0,5 ms tổng. Bạn tối ưu cái nào, và nên sắp theo cột nào?',
            options: [
              'Optimize the 5-call query and sort by `calls` to target frequent queries|||Tối ưu câu 5 lượt và sắp theo `calls` để xử lý câu được gọi nhiều nhất',
              'Optimize the 2-call query and sort by `total_exec_time` to target real load|||Tối ưu câu 2 lượt và sắp theo `total_exec_time` để nhắm đúng tải thực tế',
              'Optimize the 5-call query and sort by `rows` to reduce returned row count|||Tối ưu câu 5 lượt và sắp theo `rows` để giảm lượng dòng trả về ứng dụng',
              'Optimize the 2-call query and sort by `mean_exec_time` to gauge overall DB load|||Tối ưu câu 2 lượt và sắp theo `mean_exec_time` để đo tải chung của hệ thống',
            ],
            correctIndex: 1,
            explanation: 'Sort `pg_stat_statements` by `total_exec_time` because total time equals `calls` multiplied by `mean_exec_time`, capturing actual database load; here the 2-call query uses 103.3 ms versus 0.5 ms. Sorting by `calls` alone wastes effort on cheap queries like the 0.5 ms one unless their call count makes their total time dominate. Sorting by `mean_exec_time` cannot measure overall database load because it ignores call frequency and misses a fast query called 20,000 times. Sorting by `rows` measures output volume rather than execution cost.|||Hãy sắp `pg_stat_statements` theo `total_exec_time` vì tổng thời gian bằng `calls` nhân `mean_exec_time`, phản ánh đúng tải thật của cơ sở dữ liệu; ở đây truy vấn chạy 2 lượt ngốn 103,3 ms so với 0,5 ms. Chỉ sắp theo `calls` dễ tốn công tối ưu truy vấn rất rẻ như loại 0,5 ms khi tổng thời gian của nó không đáng kể. Sắp theo `mean_exec_time` không đo được tải chung của hệ thống vì bỏ qua số lượt gọi, dễ bỏ sót truy vấn nhanh nhưng gọi 20.000 lần. Còn cột `rows` chỉ phản ánh lượng dòng trả về chứ không đo chi phí thực thi.',
            points: 1,
          },
        ],
      },
    },
  ],
};
