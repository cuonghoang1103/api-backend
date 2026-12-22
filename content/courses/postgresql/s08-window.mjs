/**
 * PostgreSQL — Chương 8: Hàm cửa sổ (KHÉP Giai đoạn 2 — Truy vấn sâu).
 * OVER()/PARTITION BY (tổng hợp không gộp dòng) · ROW_NUMBER/RANK/DENSE_RANK +
 * top-N mỗi nhóm · LAG/LEAD + running total (cửa sổ có thứ tự) · window frame
 * ROWS BETWEEN + FIRST_VALUE + NTILE. Output chạy thật PG 15.4 (schema ch8).
 * LUẬT: < > trong code → &lt; &gt; (so sánh <=); & → &amp;; backtick → &#96;; ${ → \${.
 */
import G081 from './giang/pg-08-1.mjs';
import G082 from './giang/pg-08-2.mjs';
import G083 from './giang/pg-08-3.mjs';
import G084 from './giang/pg-08-4.mjs';

const REF = '?ref=%2Fcourses%2Fpostgresql%2Flearn&reflabel=PostgreSQL';

export default {
  title: 'Chapter 8 — Window functions|||Chương 8 — Hàm cửa sổ',
  description: 'Tính toán trên một nhóm dòng liên quan tới dòng hiện tại mà không gộp chúng lại: tổng theo phân vùng, xếp hạng (ROW_NUMBER/RANK/DENSE_RANK), so với dòng trước (LAG/LEAD), tổng luỹ tiến, khung cửa sổ và NTILE.',
  lessons: [
    /* ─────────────────────────── 8.1 ─────────────────────────── */
    {
      title: '8.1 — What a window function is: aggregate without collapsing|||8.1 — Hàm cửa sổ là gì: tổng hợp mà không gộp dòng',
      slug: 'postgresql-8-1-window-la-gi',
      type: 'LESSON',
      isFreePreview: true,
      description: 'OVER() để tính một hàm tổng hợp mà vẫn giữ mọi dòng, và PARTITION BY để tính riêng theo từng nhóm.',
      content: `${G081}
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.1</span>
<h2>The aggregate that keeps every row</h2>
<p class="lead">A <code>GROUP BY</code> collapses many rows into one summary — you lose the individual rows. A <strong>window function</strong> computes the same kind of aggregate but <em>keeps every row</em>, attaching the summary alongside. That single difference unlocks "each row next to its group's total", rankings, running totals, and row-to-row comparisons — things plain aggregation simply can't express.</p>

<h3>OVER () — a total on every row</h3>
<p>Add <code>OVER ()</code> to an aggregate and it becomes a window function: it computes over all the rows but reports on <em>each</em> one. Show every sale with the grand total and its share of it — without collapsing the eight rows into one:</p>
<pre><code class="language-sql">SELECT seller, amount,
       sum(amount) OVER ()                            AS grand_total,
       round(100.0 * amount / sum(amount) OVER (), 1) AS pct_of_total
FROM sale ORDER BY id;</code></pre>
<div class="out"> seller | amount | grand_total | pct_of_total
--------+--------+-------------+--------------
 Alice  | 100.00 |     1550.00 |          6.5
 Alice  | 150.00 |     1550.00 |          9.7
 Bob    | 200.00 |     1550.00 |         12.9
 Bob    | 150.00 |     1550.00 |          9.7
 Carol  | 300.00 |     1550.00 |         19.4
 Carol  | 250.00 |     1550.00 |         16.1
 Dave   | 180.00 |     1550.00 |         11.6
 Dave   | 220.00 |     1550.00 |         14.2
(8 rows)</div>
<p>All eight rows survived, each showing the same <code>grand_total</code> (1550) and its own <code>pct_of_total</code>. A <code>GROUP BY</code> could give you 1550, but only as a single row — you couldn't put each sale next to it. The window function does both at once.</p>

<h3>PARTITION BY — a separate window per group</h3>
<p><code>PARTITION BY</code> is the window equivalent of <code>GROUP BY</code>: it splits the rows into groups and computes the aggregate <em>within each group</em>, still keeping every row. Each sale next to its region's total:</p>
<pre><code class="language-sql">SELECT region, seller, amount,
       sum(amount) OVER (PARTITION BY region) AS region_total
FROM sale ORDER BY region, id;</code></pre>
<div class="out"> region | seller | amount | region_total
--------+--------+--------+--------------
 North  | Alice  | 100.00 |       600.00
 North  | Alice  | 150.00 |       600.00
 North  | Bob    | 200.00 |       600.00
 North  | Bob    | 150.00 |       600.00
 South  | Carol  | 300.00 |       950.00
 South  | Carol  | 250.00 |       950.00
 South  | Dave   | 180.00 |       950.00
 South  | Dave   | 220.00 |       950.00
(8 rows)</div>
<p>North's rows all show 600, South's all show 950 — the per-region total, repeated on every row of that region. This is the core idea: <strong><code>OVER (PARTITION BY ...)</code> is "group by, but keep the rows"</strong>. Everything else in this chapter is variations on it — ordering the window, ranking within it, looking at neighbours.</p>
<div class="callout ok">The mental split: use <strong><code>GROUP BY</code></strong> when you want one row per group (a summary table). Use a <strong>window function</strong> when you want to keep every detail row but add a group-level value to each — a total, a rank, a running sum. If you find yourself joining a <code>GROUP BY</code> result back to the detail rows, a window function is almost always the cleaner tool.</div>
<div class="note-ct">A leaderboard on this site — "each post with its view count <em>and</em> what share of the day's total views it got" — is one window query. Doing it with <code>GROUP BY</code> would need a separate aggregate query joined back to the posts; <code>sum(views) OVER (PARTITION BY day)</code> gives the daily total on every post row in a single pass.</div>
<h3>GROUP BY collapses; OVER does not</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-lname">GROUP BY user_id</span><span class="lz-lnote">Twelve notes become one row. The individual notes are gone — you can no longer show a title beside the count, because there is no single title left to show.</span></div>
<div class="lz-layer"><span class="lz-lname">COUNT(*) OVER (PARTITION BY user_id)</span><span class="lz-lnote">Twelve notes stay twelve rows, and each one carries the number 12 alongside it. Every original column is still available, because nothing was collapsed.</span></div>
<div class="lz-layer"><span class="lz-lname">the price</span><span class="lz-lnote">Window functions run <em>after</em> <code>WHERE</code> and <code>GROUP BY</code>, so you cannot filter on their result in <code>WHERE</code> — that is what the subquery wrapper in 8.2 is for.</span></div>
<div class="lz-layer"><span class="lz-lname">the tell</span><span class="lz-lnote">Any time you catch yourself joining a table back to an aggregate of itself, a window function is the shorter, faster answer.</span></div>
</div>
<div class="pitfall"><p><strong>Trap — <code>PARTITION BY</code> read as <code>GROUP BY</code>.</strong> The words sound like synonyms and they are not: <code>PARTITION BY</code> divides the rows into windows for the calculation and then hands every row back, while <code>GROUP BY</code> keeps one row per group and discards the rest. Write <code>SELECT title, COUNT(*) OVER (PARTITION BY user_id)</code> and you get every title with its user's total beside it; write <code>GROUP BY user_id</code> and PostgreSQL refuses to let you select <code>title</code> at all. If you are unsure which you want, ask how many rows the answer should have — one per user, or one per note.</p></div>
<a class="link-card codelab" href="/code-lab/postgresql${REF}" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Practice: OVER() and PARTITION BY on the sales table</span><span class="lc-sub">The Code Lab track sets up the data used across this chapter.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.1</span>
<h2>Phép tổng hợp giữ lại mọi dòng</h2>
<p class="lead">Một <code>GROUP BY</code> gộp nhiều dòng thành một tóm tắt — bạn mất các dòng riêng lẻ. Một <strong>hàm cửa sổ</strong> tính cùng loại tổng hợp nhưng <em>giữ mọi dòng</em>, gắn tóm tắt cạnh bên. Khác biệt duy nhất đó mở khoá "mỗi dòng cạnh tổng của nhóm nó", xếp hạng, tổng luỹ tiến, và so sánh dòng-với-dòng — những thứ tổng hợp thường đơn giản không diễn đạt được.</p>

<h3>OVER () — một tổng trên mỗi dòng</h3>
<p>Thêm <code>OVER ()</code> vào một hàm tổng hợp là nó thành một hàm cửa sổ: nó tính trên mọi dòng nhưng báo cáo trên <em>mỗi</em> dòng. Hiện mỗi giao dịch với tổng lớn và phần chia của nó — mà không gộp tám dòng thành một:</p>
<pre><code class="language-sql">SELECT seller, amount,
       sum(amount) OVER ()                            AS grand_total,
       round(100.0 * amount / sum(amount) OVER (), 1) AS pct_of_total
FROM sale ORDER BY id;</code></pre>
<div class="out"> seller | amount | grand_total | pct_of_total
--------+--------+-------------+--------------
 Alice  | 100.00 |     1550.00 |          6.5
 Alice  | 150.00 |     1550.00 |          9.7
 Bob    | 200.00 |     1550.00 |         12.9
 Bob    | 150.00 |     1550.00 |          9.7
 Carol  | 300.00 |     1550.00 |         19.4
 Carol  | 250.00 |     1550.00 |         16.1
 Dave   | 180.00 |     1550.00 |         11.6
 Dave   | 220.00 |     1550.00 |         14.2
(8 rows)</div>
<p>Cả tám dòng sống sót, mỗi dòng hiện cùng <code>grand_total</code> (1550) và <code>pct_of_total</code> của riêng nó. Một <code>GROUP BY</code> có thể cho bạn 1550, nhưng chỉ dưới dạng một dòng duy nhất — bạn không thể đặt mỗi giao dịch cạnh nó. Hàm cửa sổ làm cả hai cùng lúc.</p>

<h3>PARTITION BY — một cửa sổ riêng cho mỗi nhóm</h3>
<p><code>PARTITION BY</code> là tương đương cửa sổ của <code>GROUP BY</code>: nó chia các dòng thành nhóm và tính hàm tổng hợp <em>trong mỗi nhóm</em>, vẫn giữ mọi dòng. Mỗi giao dịch cạnh tổng của vùng nó:</p>
<pre><code class="language-sql">SELECT region, seller, amount,
       sum(amount) OVER (PARTITION BY region) AS region_total
FROM sale ORDER BY region, id;</code></pre>
<div class="out"> region | seller | amount | region_total
--------+--------+--------+--------------
 North  | Alice  | 100.00 |       600.00
 North  | Alice  | 150.00 |       600.00
 North  | Bob    | 200.00 |       600.00
 North  | Bob    | 150.00 |       600.00
 South  | Carol  | 300.00 |       950.00
 South  | Carol  | 250.00 |       950.00
 South  | Dave   | 180.00 |       950.00
 South  | Dave   | 220.00 |       950.00
(8 rows)</div>
<p>Các dòng North đều hiện 600, các dòng South đều hiện 950 — tổng theo vùng, lặp lại trên mỗi dòng của vùng đó. Đây là ý cốt lõi: <strong><code>OVER (PARTITION BY ...)</code> là "gom nhóm, nhưng giữ dòng"</strong>. Mọi thứ khác trong chương này là biến tấu của nó — sắp thứ tự cửa sổ, xếp hạng trong nó, nhìn hàng xóm.</p>
<div class="callout ok">Sự phân chia trong đầu: dùng <strong><code>GROUP BY</code></strong> khi bạn muốn một dòng cho mỗi nhóm (một bảng tóm tắt). Dùng một <strong>hàm cửa sổ</strong> khi bạn muốn giữ mọi dòng chi tiết nhưng thêm một giá trị cấp-nhóm vào mỗi dòng — một tổng, một hạng, một tổng luỹ tiến. Nếu bạn thấy mình đang join kết quả <code>GROUP BY</code> ngược lại các dòng chi tiết, một hàm cửa sổ gần như luôn là công cụ gọn hơn.</div>
<div class="note-ct">Một bảng xếp hạng trên trang này — "mỗi bài đăng với số views <em>và</em> phần chia bao nhiêu trong tổng views của ngày" — là một truy vấn cửa sổ. Làm bằng <code>GROUP BY</code> sẽ cần một truy vấn tổng hợp riêng join ngược lại các bài; <code>sum(views) OVER (PARTITION BY day)</code> cho tổng của ngày trên mỗi dòng bài trong một lượt.</div>
<h3>GROUP BY gom lại; OVER thì không</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-lname">GROUP BY user_id</span><span class="lz-lnote">Mười hai note thành một dòng. Từng note biến mất — bạn không còn hiện được một cái title cạnh con đếm nữa, vì chẳng còn cái title đơn lẻ nào để hiện.</span></div>
<div class="lz-layer"><span class="lz-lname">COUNT(*) OVER (PARTITION BY user_id)</span><span class="lz-lnote">Mười hai note VẪN là mười hai dòng, và mỗi dòng mang theo con số 12 bên cạnh. Mọi cột gốc vẫn còn dùng được, vì không có gì bị gom cả.</span></div>
<div class="lz-layer"><span class="lz-lname">cái giá</span><span class="lz-lnote">Hàm cửa sổ chạy SAU <code>WHERE</code> và <code>GROUP BY</code>, nên bạn không lọc được theo kết quả của nó trong <code>WHERE</code> — đó là việc của lớp bọc subquery ở bài 8.2.</span></div>
<div class="lz-layer"><span class="lz-lname">dấu hiệu</span><span class="lz-lnote">Bất cứ khi nào bạn bắt gặp mình đang join một bảng ngược lại với một phép tổng hợp CỦA CHÍNH NÓ, thì hàm cửa sổ là câu trả lời ngắn hơn và nhanh hơn.</span></div>
</div>
<div class="pitfall"><p><strong>Bẫy — đọc <code>PARTITION BY</code> thành <code>GROUP BY</code>.</strong> Hai chữ nghe như đồng nghĩa mà không phải: <code>PARTITION BY</code> CHIA các dòng thành các cửa sổ để tính rồi TRẢ LẠI mọi dòng, còn <code>GROUP BY</code> giữ một dòng mỗi nhóm và vứt phần còn lại. Viết <code>SELECT title, COUNT(*) OVER (PARTITION BY user_id)</code> thì bạn có MỌI title kèm tổng của user đó bên cạnh; viết <code>GROUP BY user_id</code> thì PostgreSQL từ chối cho bạn chọn <code>title</code> luôn. Nếu chưa chắc mình muốn cái nào, hãy hỏi: câu trả lời nên có BAO NHIÊU DÒNG — một dòng mỗi user, hay một dòng mỗi note?</p></div>
<a class="link-card codelab" href="/code-lab/postgresql${REF}" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Thực hành: OVER() và PARTITION BY trên bảng sale</span><span class="lc-sub">Track Code Lab dựng dữ liệu dùng xuyên suốt chương này.</span></span>
</a>
</div>
`,
    },

    /* ─────────────────────────── 8.2 ─────────────────────────── */
    {
      title: '8.2 — Ranking: ROW_NUMBER, RANK & DENSE_RANK|||8.2 — Xếp hạng: ROW_NUMBER, RANK & DENSE_RANK',
      slug: 'postgresql-8-2-ranking',
      type: 'LESSON',
      isFreePreview: true,
      description: 'Ba hàm xếp hạng và cách chúng khác nhau khi có đồng hạng, cùng mẫu "top-N mỗi nhóm".',
      content: `${G082}
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.2</span>
<h2>Numbering and ranking rows</h2>
<p class="lead">Add <code>ORDER BY</code> inside the window and you can number rows in that order — the basis of every leaderboard and "top N" query. Three functions do it, and they differ in exactly one way: how they treat ties. Knowing which to pick is the whole lesson.</p>

<h3>The three ranking functions</h3>
<p>All three rank within each region by amount (highest first). The North region has a tie — Alice and Bob both sold 150 — which is where they diverge:</p>
<pre><code class="language-sql">SELECT region, seller, amount,
       row_number() OVER (PARTITION BY region ORDER BY amount DESC) AS rn,
       rank()       OVER (PARTITION BY region ORDER BY amount DESC) AS rnk,
       dense_rank() OVER (PARTITION BY region ORDER BY amount DESC) AS drnk
FROM sale ORDER BY region, amount DESC, seller;</code></pre>
<div class="out"> region | seller | amount | rn | rnk | drnk
--------+--------+--------+----+-----+------
 North  | Bob    | 200.00 |  1 |   1 |    1
 North  | Alice  | 150.00 |  2 |   2 |    2
 North  | Bob    | 150.00 |  3 |   2 |    2
 North  | Alice  | 100.00 |  4 |   4 |    3
 South  | Carol  | 300.00 |  1 |   1 |    1
 South  | Carol  | 250.00 |  2 |   2 |    2
 South  | Dave   | 220.00 |  3 |   3 |    3
 South  | Dave   | 180.00 |  4 |   4 |    4
(8 rows)</div>
<p>Look at the North tie (two rows at 150) to see the difference:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">row_number() → 2, 3</span><span class="v">Always distinct, 1..N. Breaks ties arbitrarily. Use when you need a unique number per row (e.g. "exactly one winner").</span></div>
  <div class="kv"><span class="k">rank() → 2, 2, then 4</span><span class="v">Ties share a rank, then it <em>skips</em> — like Olympic medals (two silvers, no bronze). The next rank jumps to 4.</span></div>
  <div class="kv"><span class="k">dense_rank() → 2, 2, then 3</span><span class="v">Ties share a rank, but the next rank does <em>not</em> skip. Use for "how many distinct ranks down am I".</span></div>
</div>
<p>So after the tied pair, <code>rank</code> jumps 2 → 4 (positions 2 and 3 both taken), while <code>dense_rank</code> continues 2 → 3. <code>row_number</code> ignores the tie and just counts 2, 3. Pick by intent: unique ordering → <code>row_number</code>; standings with gaps → <code>rank</code>; standings without gaps → <code>dense_rank</code>.</p>

<h3>Top-N per group — and why you need a subquery</h3>
<p>A window function is computed <em>after</em> <code>WHERE</code>, so you can't filter on <code>rn</code> in the same query's <code>WHERE</code>. Wrap it in a CTE (or subquery), then filter. "Top 2 sales per region":</p>
<pre><code class="language-sql">WITH ranked AS (
  SELECT region, seller, amount,
         row_number() OVER (PARTITION BY region ORDER BY amount DESC) AS rn
  FROM sale
)
SELECT region, seller, amount FROM ranked WHERE rn &lt;= 2 ORDER BY region, rn;</code></pre>
<div class="out"> region | seller | amount
--------+--------+--------
 North  | Bob    | 200.00
 North  | Alice  | 150.00
 South  | Carol  | 300.00
 South  | Carol  | 250.00
(4 rows)</div>
<p>Each region kept only its top 2 by amount. This "top-N per group" is one of the most useful patterns in SQL — top 3 posts per category, best 5 customers per region, latest 2 orders per user — and this CTE-then-filter shape is how you write all of them.</p>
<div class="callout ok">Remember: a window function can't be used in the <code>WHERE</code> of the same <code>SELECT</code> (it hasn't been computed yet at filter time). Compute it in a CTE/subquery, then filter the result. This is the single most common "why won't my window filter work?" gotcha.</div>
<div class="note-ct">Leaderboards and "top N" widgets on the site are exactly this. "The 3 most-viewed posts in each category" is a <code>row_number() OVER (PARTITION BY category ORDER BY views DESC)</code> filtered to <code>rn &lt;= 3</code>. And when a tie-break matters (two posts with equal likes), the choice between <code>rank</code> and <code>dense_rank</code> decides whether the displayed positions skip or stay contiguous.</div>
<h3>Three ranking functions, three answers to a tie</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">ROW_NUMBER()</span><span class="lz-d">1, 2, 3, 4 — always distinct, ties broken arbitrarily. Use it when you need exactly one row per partition and do not care which of the tied rows wins.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">RANK()</span><span class="lz-d">1, 2, 2, 4 — ties share a rank and the next value skips. This is the sports ranking: two silver medals, no bronze.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">DENSE_RANK()</span><span class="lz-d">1, 2, 2, 3 — ties share a rank and nothing is skipped. Use it when the rank number itself is shown to a user and gaps would look like a bug.</span></div>
<div class="lz-step"><span class="lz-k">→</span><span class="lz-t">Filtering needs a wrapper</span><span class="lz-d">"Top 3 per user" cannot be written in <code>WHERE</code>, because the rank does not exist yet. Compute it in a subquery or CTE, then filter the outer query on <code>rn &lt;= 3</code>.</span></div>
</div>
<div class="pitfall"><p><strong>Trap — <code>ROW_NUMBER()</code> with an <code>ORDER BY</code> that is not deterministic.</strong> <code>ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at DESC)</code> looks precise, and it is — until two notes share a timestamp. Then which one gets rank 1 is genuinely undefined, and PostgreSQL is free to answer differently on the next run, after a <code>VACUUM</code>, or on a replica. A "latest note per user" query that flickers between two values every few days is this bug, and it is maddening to reproduce. Always add a unique tiebreaker: <code>ORDER BY created_at DESC, id DESC</code>. It costs nothing and makes the result reproducible.</p></div>
<a class="link-card codelab" href="/code-lab/postgresql${REF}" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Practice: the three rankers and top-N per group</span><span class="lc-sub">The Code Lab track uses the tie to make RANK vs DENSE_RANK click.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.2</span>
<h2>Đánh số và xếp hạng các dòng</h2>
<p class="lead">Thêm <code>ORDER BY</code> bên trong cửa sổ là bạn có thể đánh số các dòng theo thứ tự đó — nền tảng của mọi bảng xếp hạng và truy vấn "top N". Ba hàm làm việc này, và chúng khác nhau đúng một điểm: cách xử lý đồng hạng. Biết chọn cái nào là toàn bộ bài học.</p>

<h3>Ba hàm xếp hạng</h3>
<p>Cả ba xếp hạng trong mỗi vùng theo amount (cao trước). Vùng North có một đồng hạng — Alice và Bob đều bán 150 — đó là chỗ chúng rẽ nhánh:</p>
<pre><code class="language-sql">SELECT region, seller, amount,
       row_number() OVER (PARTITION BY region ORDER BY amount DESC) AS rn,
       rank()       OVER (PARTITION BY region ORDER BY amount DESC) AS rnk,
       dense_rank() OVER (PARTITION BY region ORDER BY amount DESC) AS drnk
FROM sale ORDER BY region, amount DESC, seller;</code></pre>
<div class="out"> region | seller | amount | rn | rnk | drnk
--------+--------+--------+----+-----+------
 North  | Bob    | 200.00 |  1 |   1 |    1
 North  | Alice  | 150.00 |  2 |   2 |    2
 North  | Bob    | 150.00 |  3 |   2 |    2
 North  | Alice  | 100.00 |  4 |   4 |    3
 South  | Carol  | 300.00 |  1 |   1 |    1
 South  | Carol  | 250.00 |  2 |   2 |    2
 South  | Dave   | 220.00 |  3 |   3 |    3
 South  | Dave   | 180.00 |  4 |   4 |    4
(8 rows)</div>
<p>Nhìn cặp đồng hạng ở North (hai dòng 150) để thấy khác biệt:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">row_number() → 2, 3</span><span class="v">Luôn khác nhau, 1..N. Phá đồng hạng tuỳ tiện. Dùng khi bạn cần một số duy nhất mỗi dòng (ví dụ "đúng một người thắng").</span></div>
  <div class="kv"><span class="k">rank() → 2, 2, rồi 4</span><span class="v">Đồng hạng chia chung một hạng, rồi <em>nhảy cóc</em> — như huy chương Olympic (hai bạc, không đồng). Hạng kế nhảy lên 4.</span></div>
  <div class="kv"><span class="k">dense_rank() → 2, 2, rồi 3</span><span class="v">Đồng hạng chia chung một hạng, nhưng hạng kế <em>không</em> nhảy cóc. Dùng cho "tôi ở bao nhiêu hạng khác nhau tính xuống".</span></div>
</div>
<p>Nên sau cặp đồng hạng, <code>rank</code> nhảy 2 → 4 (vị trí 2 và 3 đều bị chiếm), còn <code>dense_rank</code> tiếp 2 → 3. <code>row_number</code> phớt lờ đồng hạng và cứ đếm 2, 3. Chọn theo ý định: thứ tự duy nhất → <code>row_number</code>; bảng xếp hạng có khoảng trống → <code>rank</code>; bảng xếp hạng không khoảng trống → <code>dense_rank</code>.</p>

<h3>Top-N mỗi nhóm — và vì sao cần một subquery</h3>
<p>Một hàm cửa sổ được tính <em>sau</em> <code>WHERE</code>, nên bạn không thể lọc theo <code>rn</code> trong <code>WHERE</code> của cùng truy vấn. Hãy bọc nó trong một CTE (hoặc subquery), rồi lọc. "Top 2 giao dịch mỗi vùng":</p>
<pre><code class="language-sql">WITH ranked AS (
  SELECT region, seller, amount,
         row_number() OVER (PARTITION BY region ORDER BY amount DESC) AS rn
  FROM sale
)
SELECT region, seller, amount FROM ranked WHERE rn &lt;= 2 ORDER BY region, rn;</code></pre>
<div class="out"> region | seller | amount
--------+--------+--------
 North  | Bob    | 200.00
 North  | Alice  | 150.00
 South  | Carol  | 300.00
 South  | Carol  | 250.00
(4 rows)</div>
<p>Mỗi vùng chỉ giữ top 2 theo amount. "Top-N mỗi nhóm" này là một trong những mẫu hữu ích nhất SQL — top 3 bài mỗi danh mục, 5 khách tốt nhất mỗi vùng, 2 đơn mới nhất mỗi user — và hình CTE-rồi-lọc này là cách bạn viết tất cả chúng.</p>
<div class="callout ok">Nhớ: một hàm cửa sổ không dùng được trong <code>WHERE</code> của cùng <code>SELECT</code> (lúc lọc nó chưa được tính). Tính nó trong một CTE/subquery, rồi lọc kết quả. Đây là cái vấp "sao bộ lọc cửa sổ của tôi không chạy?" phổ biến nhất.</div>
<div class="note-ct">Bảng xếp hạng và widget "top N" trên trang đúng là cái này. "3 bài xem nhiều nhất mỗi danh mục" là một <code>row_number() OVER (PARTITION BY category ORDER BY views DESC)</code> lọc về <code>rn &lt;= 3</code>. Và khi phá đồng hạng quan trọng (hai bài bằng like), lựa chọn giữa <code>rank</code> và <code>dense_rank</code> quyết định các vị trí hiển thị nhảy cóc hay liền mạch.</div>
<h3>Ba hàm xếp hạng, ba câu trả lời cho một cú HOÀ</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">ROW_NUMBER()</span><span class="lz-d">1, 2, 3, 4 — luôn khác nhau, hoà thì phá tuỳ tiện. Dùng khi bạn cần ĐÚNG một dòng mỗi phân vùng và không quan tâm dòng nào trong số hoà thắng.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">RANK()</span><span class="lz-d">1, 2, 2, 4 — hoà thì chung hạng và giá trị kế tiếp NHẢY CÓC. Đây là cách xếp hạng thể thao: hai huy chương bạc, không có đồng.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">DENSE_RANK()</span><span class="lz-d">1, 2, 2, 3 — hoà thì chung hạng và KHÔNG nhảy cóc. Dùng khi chính con số hạng được hiện cho người dùng và khoảng trống sẽ trông như một con bug.</span></div>
<div class="lz-step"><span class="lz-k">→</span><span class="lz-t">Muốn LỌC thì cần lớp bọc</span><span class="lz-d">"Top 3 mỗi user" không viết được trong <code>WHERE</code>, vì lúc ấy thứ hạng chưa tồn tại. Tính nó trong một subquery hoặc CTE, rồi lọc ở truy vấn ngoài bằng <code>rn &lt;= 3</code>.</span></div>
</div>
<div class="pitfall"><p><strong>Bẫy — <code>ROW_NUMBER()</code> với một <code>ORDER BY</code> không tất định.</strong> <code>ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at DESC)</code> trông chính xác, và nó chính xác thật — cho tới khi hai note trùng dấu thời gian. Lúc đó cái nào nhận hạng 1 là THỰC SỰ không xác định, và PostgreSQL được phép trả lời khác ở lần chạy sau, sau một cú <code>VACUUM</code>, hoặc trên một bản sao. Một truy vấn "note mới nhất mỗi user" cứ vài ngày lại nhấp nháy giữa hai giá trị chính là con bug này, và nó điên người ở chỗ rất khó tái hiện. Luôn thêm một khoá phá hoà DUY NHẤT: <code>ORDER BY created_at DESC, id DESC</code>. Không tốn gì và làm kết quả tái lập được.</p></div>
<a class="link-card codelab" href="/code-lab/postgresql${REF}" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Thực hành: ba hàm xếp hạng và top-N mỗi nhóm</span><span class="lc-sub">Track Code Lab dùng đồng hạng để làm RANK vs DENSE_RANK sáng ra.</span></span>
</a>
</div>
`,
    },

    /* ─────────────────────────── 8.3 ─────────────────────────── */
    {
      title: '8.3 — LAG, LEAD & running totals|||8.3 — LAG, LEAD & tổng luỹ tiến',
      slug: 'postgresql-8-3-lag-running-total',
      type: 'LESSON',
      isFreePreview: true,
      description: 'So sánh mỗi dòng với dòng trước/sau bằng LAG/LEAD, và tính tổng luỹ tiến bằng một cửa sổ có thứ tự.',
      content: `${G083}
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.3</span>
<h2>Looking at neighbours, and accumulating over time</h2>
<p class="lead">Once a window is <em>ordered</em>, each row has a well-defined "previous" and "next", and a growing set of rows "so far". That gives two hugely useful tools: <code>LAG</code>/<code>LEAD</code> to compare a row with its neighbours, and a running total that accumulates down the order. Both are staples of time-series and trend reporting.</p>

<h3>Running total — an ordered SUM</h3>
<p>When a window has <code>ORDER BY</code> but no explicit frame, it defaults to "all rows from the start up to the current row" — so <code>sum()</code> over it becomes a <strong>running total</strong>. Cumulative sales per seller over time:</p>
<pre><code class="language-sql">SELECT seller, sold_on, amount,
       sum(amount) OVER (PARTITION BY seller ORDER BY sold_on) AS running_total
FROM sale ORDER BY seller, sold_on;</code></pre>
<div class="out"> seller |  sold_on   | amount | running_total
--------+------------+--------+---------------
 Alice  | 2026-01-05 | 100.00 |        100.00
 Alice  | 2026-02-10 | 150.00 |        250.00
 Bob    | 2026-01-20 | 200.00 |        200.00
 Bob    | 2026-03-01 | 150.00 |        350.00
 Carol  | 2026-01-15 | 300.00 |        300.00
 Carol  | 2026-02-20 | 250.00 |        550.00
 Dave   | 2026-02-05 | 180.00 |        180.00
 Dave   | 2026-03-10 | 220.00 |        400.00
(8 rows)</div>
<p>Each seller's <code>running_total</code> grows down their rows: Alice's 100 then 250, Bob's 200 then 350. The <code>PARTITION BY seller</code> restarts the accumulation for each seller; the <code>ORDER BY sold_on</code> defines "so far". This is the query behind every cumulative-revenue chart.</p>

<h3>LAG — compare each row to the previous one</h3>
<p><code>lag(col)</code> reaches back to the previous row in the window's order; <code>lead(col)</code> reaches forward. Perfect for "change since last time" — subtract the previous amount from the current:</p>
<pre><code class="language-sql">SELECT seller, sold_on, amount,
       lag(amount) OVER (PARTITION BY seller ORDER BY sold_on)          AS prev_amount,
       amount - lag(amount) OVER (PARTITION BY seller ORDER BY sold_on) AS change
FROM sale ORDER BY seller, sold_on;</code></pre>
<div class="out"> seller |  sold_on   | amount | prev_amount | change
--------+------------+--------+-------------+--------
 Alice  | 2026-01-05 | 100.00 |             |
 Alice  | 2026-02-10 | 150.00 |      100.00 |  50.00
 Bob    | 2026-01-20 | 200.00 |             |
 Bob    | 2026-03-01 | 150.00 |      200.00 | -50.00
 Carol  | 2026-01-15 | 300.00 |             |
 Carol  | 2026-02-20 | 250.00 |      300.00 | -50.00
 Dave   | 2026-02-05 | 180.00 |             |
 Dave   | 2026-03-10 | 220.00 |      180.00 |  40.00
(8 rows)</div>
<p>Each seller's first row has an empty <code>prev_amount</code> (there's no earlier row, so <code>lag</code> returns <code>NULL</code>), and the rest show the change from their previous sale — Bob dropped 50, Dave rose 40. <code>lag</code>/<code>lead</code> turn "compare a row to its neighbour" from an awkward self-join into one clean expression. (Pass a default to avoid the NULLs: <code>lag(amount, 1, 0)</code>.)</p>
<div class="callout ok">The key is the ordered window. <code>sum() OVER (ORDER BY ...)</code> accumulates (running total); <code>lag()</code>/<code>lead() OVER (ORDER BY ...)</code> reach to neighbours. Add <code>PARTITION BY</code> to restart per group. These replace clumsy self-joins that people used to write before window functions existed.</div>
<div class="note-ct">Growth and trend numbers on the site are these functions. "Views this week vs last week" per post is <code>lag</code> over a weekly-ordered window; the cumulative-signups line on the admin dashboard is a running <code>sum() OVER (ORDER BY day)</code>. Both would otherwise need fragile self-joins on shifted dates.</div>
<h3>Looking sideways at neighbouring rows</h3>
<div class="lz-map">
<div class="lz-stage lz-badge">
<span class="lz-node"><span class="lz-ntitle">LAG / LEAD</span><span class="lz-nsub">the previous and next row</span></span>
<span class="lz-nbody">Day-over-day change, time between two events, "did this value change from the last reading". Both take a default: <code>LAG(total, 1, 0)</code> gives 0 instead of NULL on the first row, which usually saves a <code>COALESCE</code> later.</span>
</div>
<div class="lz-stage lz-badge">
<span class="lz-node"><span class="lz-ntitle">Running total</span><span class="lz-nsub">SUM with an ordered window</span></span>
<span class="lz-nbody"><code>SUM(amount) OVER (ORDER BY day)</code> accumulates as it goes. The <code>ORDER BY</code> inside <code>OVER</code> is what turns a total into a running total — without it you get the same grand total on every row.</span>
</div>
<div class="lz-stage lz-badge">
<span class="lz-node"><span class="lz-ntitle">FIRST_VALUE / LAST_VALUE</span><span class="lz-nsub">and why LAST_VALUE surprises</span></span>
<span class="lz-nbody">With an <code>ORDER BY</code> and no explicit frame, the window ends at the <em>current row</em> — so <code>LAST_VALUE</code> returns the current row, not the partition's last. Fixing it needs an explicit frame, which is exactly what 8.4 covers.</span>
</div>
</div>
<div class="pitfall"><p><strong>Trap — a running total over a series with gaps.</strong> <code>SUM(revenue) OVER (ORDER BY day)</code> accumulates over the rows that exist, not over the calendar. If your table has no row for a day with no sales, the chart simply skips that day — the running total stays flat and correct, but the x-axis lies, and a week with three quiet days looks like a four-day week. The fix belongs before the window function: generate the full date range with <code>generate_series</code> and <code>LEFT JOIN</code> your data onto it, so every day exists as a row before you accumulate. This is one of the few genuinely good uses of a <code>CROSS JOIN</code> (5.4).</p></div>
<a class="link-card codelab" href="/code-lab/postgresql${REF}" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Practice: running totals and LAG deltas</span><span class="lc-sub">The Code Lab track builds a cumulative and a period-over-period column.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.3</span>
<h2>Nhìn hàng xóm, và tích luỹ theo thời gian</h2>
<p class="lead">Một khi cửa sổ được <em>sắp thứ tự</em>, mỗi dòng có một "trước" và "sau" xác định rõ, và một tập dòng "tới lúc này" đang lớn dần. Điều đó cho hai công cụ cực hữu ích: <code>LAG</code>/<code>LEAD</code> để so một dòng với hàng xóm, và một tổng luỹ tiến tích luỹ dọc thứ tự. Cả hai là trụ cột của báo cáo chuỗi-thời-gian và xu hướng.</p>

<h3>Tổng luỹ tiến — một SUM có thứ tự</h3>
<p>Khi một cửa sổ có <code>ORDER BY</code> nhưng không có khung tường minh, nó mặc định là "mọi dòng từ đầu tới dòng hiện tại" — nên <code>sum()</code> trên nó thành một <strong>tổng luỹ tiến</strong>. Doanh số tích luỹ mỗi người bán theo thời gian:</p>
<pre><code class="language-sql">SELECT seller, sold_on, amount,
       sum(amount) OVER (PARTITION BY seller ORDER BY sold_on) AS running_total
FROM sale ORDER BY seller, sold_on;</code></pre>
<div class="out"> seller |  sold_on   | amount | running_total
--------+------------+--------+---------------
 Alice  | 2026-01-05 | 100.00 |        100.00
 Alice  | 2026-02-10 | 150.00 |        250.00
 Bob    | 2026-01-20 | 200.00 |        200.00
 Bob    | 2026-03-01 | 150.00 |        350.00
 Carol  | 2026-01-15 | 300.00 |        300.00
 Carol  | 2026-02-20 | 250.00 |        550.00
 Dave   | 2026-02-05 | 180.00 |        180.00
 Dave   | 2026-03-10 | 220.00 |        400.00
(8 rows)</div>
<p><code>running_total</code> của mỗi người bán lớn dần theo các dòng của họ: Alice 100 rồi 250, Bob 200 rồi 350. <code>PARTITION BY seller</code> khởi động lại tích luỹ cho mỗi người bán; <code>ORDER BY sold_on</code> định nghĩa "tới lúc này". Đây là truy vấn đằng sau mọi biểu đồ doanh thu tích luỹ.</p>

<h3>LAG — so mỗi dòng với dòng trước</h3>
<p><code>lag(col)</code> với ngược lại dòng trước theo thứ tự cửa sổ; <code>lead(col)</code> với tới trước. Hoàn hảo cho "thay đổi so với lần trước" — trừ amount trước khỏi amount hiện tại:</p>
<pre><code class="language-sql">SELECT seller, sold_on, amount,
       lag(amount) OVER (PARTITION BY seller ORDER BY sold_on)          AS prev_amount,
       amount - lag(amount) OVER (PARTITION BY seller ORDER BY sold_on) AS change
FROM sale ORDER BY seller, sold_on;</code></pre>
<div class="out"> seller |  sold_on   | amount | prev_amount | change
--------+------------+--------+-------------+--------
 Alice  | 2026-01-05 | 100.00 |             |
 Alice  | 2026-02-10 | 150.00 |      100.00 |  50.00
 Bob    | 2026-01-20 | 200.00 |             |
 Bob    | 2026-03-01 | 150.00 |      200.00 | -50.00
 Carol  | 2026-01-15 | 300.00 |             |
 Carol  | 2026-02-20 | 250.00 |      300.00 | -50.00
 Dave   | 2026-02-05 | 180.00 |             |
 Dave   | 2026-03-10 | 220.00 |      180.00 |  40.00
(8 rows)</div>
<p>Dòng đầu của mỗi người bán có <code>prev_amount</code> trống (không có dòng trước, nên <code>lag</code> trả <code>NULL</code>), và phần còn lại hiện thay đổi so với giao dịch trước — Bob giảm 50, Dave tăng 40. <code>lag</code>/<code>lead</code> biến "so một dòng với hàng xóm" từ một self-join vụng về thành một biểu thức gọn. (Truyền một mặc định để tránh NULL: <code>lag(amount, 1, 0)</code>.)</p>
<div class="callout ok">Chìa khoá là cửa sổ có thứ tự. <code>sum() OVER (ORDER BY ...)</code> tích luỹ (tổng luỹ tiến); <code>lag()</code>/<code>lead() OVER (ORDER BY ...)</code> với tới hàng xóm. Thêm <code>PARTITION BY</code> để khởi động lại mỗi nhóm. Những cái này thay cho các self-join lóng ngóng mà người ta từng viết trước khi có hàm cửa sổ.</div>
<div class="note-ct">Các con số tăng trưởng và xu hướng trên trang là những hàm này. "Views tuần này vs tuần trước" mỗi bài là <code>lag</code> trên một cửa sổ sắp theo tuần; đường đăng-ký-tích-luỹ trên dashboard admin là một <code>sum() OVER (ORDER BY day)</code> luỹ tiến. Cả hai nếu không sẽ cần các self-join mong manh trên các ngày lệch.</div>
<h3>Nhìn ngang sang các dòng láng giềng</h3>
<div class="lz-map">
<div class="lz-stage lz-badge">
<span class="lz-node"><span class="lz-ntitle">LAG / LEAD</span><span class="lz-nsub">dòng trước và dòng sau</span></span>
<span class="lz-nbody">Chênh lệch ngày qua ngày, khoảng thời gian giữa hai sự kiện, "giá trị này có đổi so với lần đọc trước không". Cả hai đều nhận một giá trị mặc định: <code>LAG(total, 1, 0)</code> cho 0 thay vì NULL ở dòng đầu, thường tiết kiệm cho bạn một cú <code>COALESCE</code> về sau.</span>
</div>
<div class="lz-stage lz-badge">
<span class="lz-node"><span class="lz-ntitle">Tổng luỹ tiến</span><span class="lz-nsub">SUM với một cửa sổ CÓ THỨ TỰ</span></span>
<span class="lz-nbody"><code>SUM(amount) OVER (ORDER BY day)</code> cộng dồn khi đi tới. Chính cái <code>ORDER BY</code> BÊN TRONG <code>OVER</code> biến một con tổng thành tổng luỹ tiến — không có nó thì bạn nhận cùng một tổng lớn ở MỌI dòng.</span>
</div>
<div class="lz-stage lz-badge">
<span class="lz-node"><span class="lz-ntitle">FIRST_VALUE / LAST_VALUE</span><span class="lz-nsub">và vì sao LAST_VALUE gây bất ngờ</span></span>
<span class="lz-nbody">Có <code>ORDER BY</code> mà không khai khung tường minh thì cửa sổ KẾT THÚC Ở DÒNG HIỆN TẠI — nên <code>LAST_VALUE</code> trả về chính dòng hiện tại, không phải dòng cuối của phân vùng. Chữa nó cần một khung tường minh, đúng thứ bài 8.4 nói tới.</span>
</div>
</div>
<div class="pitfall"><p><strong>Bẫy — tổng luỹ tiến trên một chuỗi có LỖ HỔNG.</strong> <code>SUM(revenue) OVER (ORDER BY day)</code> cộng dồn trên các DÒNG ĐANG CÓ, không phải trên tờ lịch. Nếu bảng của bạn không có dòng nào cho một ngày không bán được gì, biểu đồ đơn giản là BỎ QUA ngày ấy — tổng luỹ tiến vẫn phẳng và vẫn đúng, nhưng trục x thì nói dối, và một tuần có ba ngày ế trông như một tuần bốn ngày. Cách chữa nằm TRƯỚC hàm cửa sổ: sinh trọn dải ngày bằng <code>generate_series</code> rồi <code>LEFT JOIN</code> dữ liệu vào đó, để mọi ngày đều tồn tại dưới dạng một dòng trước khi bạn cộng dồn. Đây là một trong số ít công dụng thật sự tốt của <code>CROSS JOIN</code> (5.4).</p></div>
<a class="link-card codelab" href="/code-lab/postgresql${REF}" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Thực hành: tổng luỹ tiến và độ lệch LAG</span><span class="lc-sub">Track Code Lab dựng một cột tích luỹ và một cột kỳ-này-so-kỳ-trước.</span></span>
</a>
</div>
`,
    },

    /* ─────────────────────────── 8.4 ─────────────────────────── */
    {
      title: '8.4 — Window frames, FIRST_VALUE & NTILE|||8.4 — Khung cửa sổ, FIRST_VALUE & NTILE',
      slug: 'postgresql-8-4-frame-ntile',
      type: 'LESSON',
      isFreePreview: true,
      description: 'Điều khiển chính xác dòng nào nằm trong cửa sổ bằng ROWS BETWEEN (trung bình trượt), lấy giá trị đầu nhóm với FIRST_VALUE, và chia nhóm phần trăm với NTILE.',
      content: `${G084}
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Lesson 8.4</span>
<h2>Fine control: frames, first values, and buckets</h2>
<p class="lead">Three finishing tools. A <strong>frame</strong> (<code>ROWS BETWEEN ...</code>) says exactly which rows around the current one the window covers — the key to moving averages. <code>FIRST_VALUE</code> pulls a value from the top of the window onto every row. And <code>NTILE</code> splits rows into equal buckets — quartiles, halves, percentiles. With these, window functions are complete.</p>

<h3>Frames — a sliding subset of rows</h3>
<p>The default frame with <code>ORDER BY</code> is "start of partition to current row" (that's what made the running total). Override it with <code>ROWS BETWEEN</code> to get a <em>sliding window</em> — here, the average of the current row and the one before it (a 2-row moving average):</p>
<pre><code class="language-sql">SELECT seller, sold_on, amount,
       round(avg(amount) OVER (PARTITION BY seller ORDER BY sold_on
                               ROWS BETWEEN 1 PRECEDING AND CURRENT ROW), 1) AS moving_avg2
FROM sale ORDER BY seller, sold_on;</code></pre>
<div class="out"> seller |  sold_on   | amount | moving_avg2
--------+------------+--------+-------------
 Alice  | 2026-01-05 | 100.00 |       100.0
 Alice  | 2026-02-10 | 150.00 |       125.0
 Bob    | 2026-01-20 | 200.00 |       200.0
 Bob    | 2026-03-01 | 150.00 |       175.0
 Carol  | 2026-01-15 | 300.00 |       300.0
 Carol  | 2026-02-20 | 250.00 |       275.0
 Dave   | 2026-02-05 | 180.00 |       180.0
 Dave   | 2026-03-10 | 220.00 |       200.0
(8 rows)</div>
<p>Each row's <code>moving_avg2</code> averages just it and its predecessor: Alice's second row is (100+150)/2 = 125; the first row (no predecessor) is just 100. Widen the frame — <code>ROWS BETWEEN 2 PRECEDING AND CURRENT ROW</code> — for a 3-row moving average. Frames are how you smooth noisy time series.</p>

<h3>FIRST_VALUE — the top of the window on every row</h3>
<p><code>first_value(col)</code> returns the value from the first row of the (ordered) window — handy for "compared to the best". The top seller's amount in each region, shown on every row:</p>
<pre><code class="language-sql">SELECT region, seller, amount,
       first_value(amount) OVER (PARTITION BY region ORDER BY amount DESC) AS top_amount
FROM sale ORDER BY region, amount DESC, seller;</code></pre>
<div class="out"> region | seller | amount | top_amount
--------+--------+--------+------------
 North  | Bob    | 200.00 |     200.00
 North  | Alice  | 150.00 |     200.00
 North  | Bob    | 150.00 |     200.00
 North  | Alice  | 100.00 |     200.00
 South  | Carol  | 300.00 |     300.00
 South  | Carol  | 250.00 |     300.00
 South  | Dave   | 220.00 |     300.00
 South  | Dave   | 180.00 |     300.00
(8 rows)</div>
<p>Every North row now knows its region's best was 200; every South row, 300. From here "how far behind the leader is each sale?" is just <code>top_amount - amount</code>.</p>

<h3>NTILE — split into equal buckets</h3>
<p><code>ntile(n)</code> divides the ordered rows into <code>n</code> roughly equal groups and labels each row with its bucket number — the basis of quartiles, deciles, and percentile cohorts. Split all sales into a top and bottom half by amount:</p>
<pre><code class="language-sql">SELECT seller, amount,
       ntile(2) OVER (ORDER BY amount DESC) AS half
FROM sale ORDER BY amount DESC, seller;</code></pre>
<div class="out"> seller | amount | half
--------+--------+------
 Carol  | 300.00 |    1
 Carol  | 250.00 |    1
 Dave   | 220.00 |    1
 Bob    | 200.00 |    1
 Dave   | 180.00 |    2
 Alice  | 150.00 |    2
 Bob    | 150.00 |    2
 Alice  | 100.00 |    2
(8 rows)</div>
<p>The top four amounts landed in bucket 1, the bottom four in bucket 2. <code>ntile(4)</code> would give quartiles, <code>ntile(100)</code> percentiles. It's the standard way to answer "which quartile is this customer's spend in?" without hand-computing thresholds.</p>
<div class="callout ok">The window toolkit, complete: <strong>frames</strong> (<code>ROWS BETWEEN</code>) for moving windows, <strong>ranking</strong> (<code>row_number</code>/<code>rank</code>/<code>dense_rank</code>) for standings, <strong>navigation</strong> (<code>lag</code>/<code>lead</code>/<code>first_value</code>) for neighbours and extremes, and <strong>bucketing</strong> (<code>ntile</code>) for percentiles — all keeping every row, all driven by <code>PARTITION BY</code> and <code>ORDER BY</code> in the <code>OVER</code> clause.</div>
<div class="note-ct">These close out the analytics toolkit the site uses: smoothed trend lines are moving averages via frames, "top performer in your group" badges use <code>first_value</code>, and engagement cohorts ("you're in the top 10% of readers this month") are <code>ntile</code>. That completes Phase 2 — you can now read data in every shape SQL offers. Phase 3 turns to making it fast.</div>
<h3>The frame is what most people never set</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">No ORDER BY inside OVER</span><span class="lz-d">The frame is the whole partition. <code>SUM(x) OVER (PARTITION BY u)</code> gives every row that user's grand total — the same number repeated.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">With ORDER BY, the default frame appears</span><span class="lz-d">It becomes <code>RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW</code>. You did not write it, and it is why the total starts running.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">RANGE groups peers; ROWS counts rows</span><span class="lz-d">With ties, <code>RANGE</code> includes every row sharing the current value — so all of them see the same running total. <code>ROWS</code> counts physical rows and does not. On a column with duplicates the two give different answers.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">A moving average needs an explicit frame</span><span class="lz-d"><code>ROWS BETWEEN 6 PRECEDING AND CURRENT ROW</code> is a 7-day average. Nothing about the default frame gives you this; you must say it.</span></div>
</div>
<div class="pitfall"><p><strong>Trap — a moving average that is wrong at the edges and nobody notices.</strong> <code>ROWS BETWEEN 6 PRECEDING AND CURRENT ROW</code> on day 3 of a series averages three rows, not seven — and reports it as a "7-day average". The first six points of every such chart are computed on a shorter window, which is why new products and new users always appear to start with wild swings that settle down. That settling is an artefact of the frame, not a real trend. If the distinction matters, guard it: <code>CASE WHEN COUNT(*) OVER (…same frame…) = 7 THEN AVG(…) END</code> returns NULL until a full window exists, and a gap at the start of a chart is far more honest than a number computed from three days.</p></div>
<a class="link-card codelab" href="/code-lab/postgresql${REF}" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Next chapter: indexes — making queries fast</span><span class="lc-sub">Phase 3 begins: why a query is slow and how the right index fixes it.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 8 · Bài 8.4</span>
<h2>Điều khiển tinh: khung, giá trị đầu, và nhóm chia</h2>
<p class="lead">Ba công cụ hoàn thiện. Một <strong>khung (frame)</strong> (<code>ROWS BETWEEN ...</code>) nói chính xác dòng nào quanh dòng hiện tại mà cửa sổ bao — chìa khoá cho trung bình trượt. <code>FIRST_VALUE</code> kéo một giá trị từ đỉnh cửa sổ lên mọi dòng. Và <code>NTILE</code> chia dòng thành các nhóm bằng nhau — tứ phân, một nửa, phần trăm. Với những cái này, hàm cửa sổ là đầy đủ.</p>

<h3>Khung — một tập con trượt của các dòng</h3>
<p>Khung mặc định với <code>ORDER BY</code> là "đầu phân vùng tới dòng hiện tại" (đó là cái làm nên tổng luỹ tiến). Ghi đè nó bằng <code>ROWS BETWEEN</code> để có một <em>cửa sổ trượt</em> — ở đây, trung bình của dòng hiện tại và dòng trước nó (trung bình trượt 2 dòng):</p>
<pre><code class="language-sql">SELECT seller, sold_on, amount,
       round(avg(amount) OVER (PARTITION BY seller ORDER BY sold_on
                               ROWS BETWEEN 1 PRECEDING AND CURRENT ROW), 1) AS moving_avg2
FROM sale ORDER BY seller, sold_on;</code></pre>
<div class="out"> seller |  sold_on   | amount | moving_avg2
--------+------------+--------+-------------
 Alice  | 2026-01-05 | 100.00 |       100.0
 Alice  | 2026-02-10 | 150.00 |       125.0
 Bob    | 2026-01-20 | 200.00 |       200.0
 Bob    | 2026-03-01 | 150.00 |       175.0
 Carol  | 2026-01-15 | 300.00 |       300.0
 Carol  | 2026-02-20 | 250.00 |       275.0
 Dave   | 2026-02-05 | 180.00 |       180.0
 Dave   | 2026-03-10 | 220.00 |       200.0
(8 rows)</div>
<p><code>moving_avg2</code> của mỗi dòng lấy trung bình chỉ nó và dòng liền trước: dòng thứ hai của Alice là (100+150)/2 = 125; dòng đầu (không có dòng trước) chỉ là 100. Mở rộng khung — <code>ROWS BETWEEN 2 PRECEDING AND CURRENT ROW</code> — cho trung bình trượt 3 dòng. Khung là cách bạn làm mượt chuỗi thời gian nhiễu.</p>

<h3>FIRST_VALUE — đỉnh cửa sổ trên mọi dòng</h3>
<p><code>first_value(col)</code> trả về giá trị từ dòng đầu của cửa sổ (đã sắp) — tiện cho "so với người giỏi nhất". Amount của người bán top trong mỗi vùng, hiện trên mọi dòng:</p>
<pre><code class="language-sql">SELECT region, seller, amount,
       first_value(amount) OVER (PARTITION BY region ORDER BY amount DESC) AS top_amount
FROM sale ORDER BY region, amount DESC, seller;</code></pre>
<div class="out"> region | seller | amount | top_amount
--------+--------+--------+------------
 North  | Bob    | 200.00 |     200.00
 North  | Alice  | 150.00 |     200.00
 North  | Bob    | 150.00 |     200.00
 North  | Alice  | 100.00 |     200.00
 South  | Carol  | 300.00 |     300.00
 South  | Carol  | 250.00 |     300.00
 South  | Dave   | 220.00 |     300.00
 South  | Dave   | 180.00 |     300.00
(8 rows)</div>
<p>Mọi dòng North giờ biết người giỏi nhất vùng nó là 200; mọi dòng South, 300. Từ đây "mỗi giao dịch kém người dẫn đầu bao nhiêu?" chỉ là <code>top_amount - amount</code>.</p>

<h3>NTILE — chia thành các nhóm bằng nhau</h3>
<p><code>ntile(n)</code> chia các dòng đã sắp thành <code>n</code> nhóm xấp xỉ bằng nhau và gán mỗi dòng số nhóm của nó — nền tảng của tứ phân, thập phân, và nhóm phần trăm. Chia mọi giao dịch thành nửa trên và nửa dưới theo amount:</p>
<pre><code class="language-sql">SELECT seller, amount,
       ntile(2) OVER (ORDER BY amount DESC) AS half
FROM sale ORDER BY amount DESC, seller;</code></pre>
<div class="out"> seller | amount | half
--------+--------+------
 Carol  | 300.00 |    1
 Carol  | 250.00 |    1
 Dave   | 220.00 |    1
 Bob    | 200.00 |    1
 Dave   | 180.00 |    2
 Alice  | 150.00 |    2
 Bob    | 150.00 |    2
 Alice  | 100.00 |    2
(8 rows)</div>
<p>Bốn amount cao nhất rơi vào nhóm 1, bốn thấp nhất vào nhóm 2. <code>ntile(4)</code> cho tứ phân, <code>ntile(100)</code> phần trăm. Đây là cách chuẩn để trả lời "chi tiêu của khách này ở tứ phân nào?" mà không phải tự tính ngưỡng.</p>
<div class="callout ok">Bộ công cụ cửa sổ, đầy đủ: <strong>khung</strong> (<code>ROWS BETWEEN</code>) cho cửa sổ trượt, <strong>xếp hạng</strong> (<code>row_number</code>/<code>rank</code>/<code>dense_rank</code>) cho bảng xếp hạng, <strong>điều hướng</strong> (<code>lag</code>/<code>lead</code>/<code>first_value</code>) cho hàng xóm và cực trị, và <strong>chia nhóm</strong> (<code>ntile</code>) cho phần trăm — tất cả giữ mọi dòng, tất cả điều khiển bởi <code>PARTITION BY</code> và <code>ORDER BY</code> trong mệnh đề <code>OVER</code>.</div>
<div class="note-ct">Những cái này khép lại bộ công cụ phân tích trang dùng: đường xu hướng làm mượt là trung bình trượt qua khung, huy hiệu "người giỏi nhất nhóm bạn" dùng <code>first_value</code>, và các nhóm tương tác ("bạn trong top 10% người đọc tháng này") là <code>ntile</code>. Đó khép lại Giai đoạn 2 — giờ bạn đọc được dữ liệu ở mọi hình mà SQL có. Giai đoạn 3 quay sang làm cho nó nhanh.</div>
<h3>Cái KHUNG là thứ phần lớn người ta không bao giờ đặt</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Không có ORDER BY trong OVER</span><span class="lz-d">Khung là TRỌN phân vùng. <code>SUM(x) OVER (PARTITION BY u)</code> cho mỗi dòng con tổng lớn của user ấy — cùng một con số lặp lại.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Có ORDER BY thì khung MẶC ĐỊNH hiện ra</span><span class="lz-d">Nó thành <code>RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW</code>. Bạn không viết dòng ấy, và đó là lý do con tổng bắt đầu luỹ tiến.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">RANGE gom các dòng NGANG NHAU; ROWS đếm DÒNG</span><span class="lz-d">Khi có hoà, <code>RANGE</code> gồm MỌI dòng chia sẻ giá trị hiện tại — nên tất cả chúng thấy CÙNG một tổng luỹ tiến. <code>ROWS</code> đếm dòng vật lý và không như vậy. Trên một cột có trùng lặp, hai cái cho hai câu trả lời khác nhau.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Trung bình trượt CẦN khung tường minh</span><span class="lz-d"><code>ROWS BETWEEN 6 PRECEDING AND CURRENT ROW</code> là trung bình 7 ngày. Không có gì trong khung mặc định cho bạn thứ này; bạn PHẢI nói ra.</span></div>
</div>
<div class="pitfall"><p><strong>Bẫy — một trung bình trượt sai ở HAI ĐẦU mà không ai để ý.</strong> <code>ROWS BETWEEN 6 PRECEDING AND CURRENT ROW</code> ở ngày thứ 3 của chuỗi thì lấy trung bình BA dòng, không phải bảy — và báo cáo nó là "trung bình 7 ngày". Sáu điểm đầu của MỌI biểu đồ kiểu ấy đều được tính trên một cửa sổ ngắn hơn, và đó là lý do sản phẩm mới và người dùng mới lúc nào cũng trông như khởi đầu bằng những dao động dữ dội rồi lắng dần. Cái "lắng dần" ấy là hiện vật của cái KHUNG, không phải một xu hướng thật. Nếu phân biệt ấy quan trọng, hãy chốt lại: <code>CASE WHEN COUNT(*) OVER (…cùng khung…) = 7 THEN AVG(…) END</code> trả NULL cho tới khi có đủ một cửa sổ trọn vẹn, và một khoảng trống ở đầu biểu đồ trung thực hơn nhiều so với một con số tính từ ba ngày.</p></div>
<a class="link-card codelab" href="/code-lab/postgresql${REF}" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Chương tới: chỉ mục — làm truy vấn nhanh</span><span class="lc-sub">Giai đoạn 3 bắt đầu: vì sao một truy vấn chậm và chỉ mục đúng sửa nó ra sao.</span></span>
</a>
</div>
`,
    },

    /* ─────────────────────────── 8.5 Quiz ─────────────────────────── */
    {
      title: '8.5 — Chapter 8 quiz|||8.5 — Kiểm tra Chương 8',
      slug: 'postgresql-8-5-quiz',
      type: 'QUIZ',
      isFreePreview: true,
      description: 'Tám câu về OVER/PARTITION BY, ba hàm xếp hạng, top-N, LAG & tổng luỹ tiến, khung cửa sổ và NTILE.',
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Quiz</span>
<h2>Check what stuck</h2>
<p class="lead">Eight questions on window functions. Answer from memory; the questions follow the lesson order.</p>
<div class="callout ok">Aim for 7/8. The two that matter most in real work: window vs GROUP BY — keeping rows (8.1) — and the fact that a window function can't be filtered in WHERE, so top-N needs a CTE (8.2).</div>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 8 · Kiểm tra</span>
<h2>Xem thử đọng lại được gì</h2>
<p class="lead">Tám câu về hàm cửa sổ. Trả lời bằng trí nhớ; các câu theo thứ tự bài.</p>
<div class="callout ok">Hãy nhắm 7/8. Hai câu quan trọng nhất trong việc thật: cửa sổ vs GROUP BY — giữ dòng (8.1) — và việc một hàm cửa sổ không lọc được trong WHERE, nên top-N cần một CTE (8.2).</div>
</div>
`,
      quiz: {
        timeLimitSeconds: 720,
        questions: [
          {
            question: 'How does a window function differ from GROUP BY?|||Một hàm cửa sổ khác GROUP BY thế nào?',
            options: [
              'It evaluates before `WHERE` and removes unmatched rows from the result|||Nó chạy trước mệnh đề `WHERE` và loại các dòng không khớp khỏi bảng kết quả',
              'It computes values across `OVER` rows while keeping every input row|||Nó tính giá trị trên các dòng trong `OVER` nhưng giữ lại mọi dòng gốc',
              'It sorts the output table with `ORDER BY` instead of computing totals|||Nó sắp xếp lại bảng kết quả bằng `ORDER BY` thay vì tính các giá trị tổng',
              'It replaces `SELECT` columns with one collapsed summary per group|||Nó thay các cột `SELECT` bằng một dòng tóm tắt đã gộp cho mỗi nhóm',
            ],
            correctIndex: 1,
            explanation: 'A window function evaluates aggregates, rankings, or row comparisons across the window defined by `OVER` while preserving every input row. Unlike `GROUP BY`, it does not collapse rows into one summary per group or hide detail columns. It runs after `WHERE` and `GROUP BY` rather than filtering rows beforehand, and it computes per-row values instead of replacing the query\'s final `ORDER BY`.|||Hàm cửa sổ tính tổng hợp, xếp hạng hoặc so sánh trên tập dòng do `OVER` xác định nhưng vẫn giữ nguyên mọi dòng đầu vào. Khác với `GROUP BY`, nó không gộp các dòng thành một dòng tóm tắt hay làm mất cột chi tiết. Nó chạy sau `WHERE` và `GROUP BY` chứ không lọc bỏ dòng trước, và tạo giá trị cho từng dòng thay vì thay thế `ORDER BY` cuối câu.',
            points: 1,
          },
          {
            question: 'OVER (PARTITION BY region) does what?|||OVER (PARTITION BY region) làm gì?',
            options: [
              'Sorts the final query rows by `region` in ascending alphabetical order|||Sắp xếp các dòng kết quả cuối theo `region` theo thứ tự tăng dần',
              'Computes the function separately within each `region` on every row|||Tính hàm cửa sổ riêng biệt trong từng `region` và giữ mọi dòng',
              'Collapses all rows in each `region` into one summary output row|||Gộp các dòng trong mỗi `region` thành một dòng tóm tắt chung',
              'Filters the query result to keep rows from one `region` value|||Lọc kết quả để giữ lại các dòng thuộc một giá trị `region`',
            ],
            correctIndex: 1,
            explanation: '`PARTITION BY region` splits rows into separate windows per region so the function calculates independently within each group while keeping every row. It is not the same as collapsing rows into one summary per region, which is what `GROUP BY` does. It also does not filter the result down to a single region or guarantee the final query output order without an outer `ORDER BY`.|||`PARTITION BY region` chia các dòng thành từng cửa sổ riêng theo từng `region` để hàm tính độc lập trong mỗi nhóm nhưng vẫn giữ đủ mọi dòng. Nó không gộp các dòng thành một dòng tóm tắt duy nhất như `GROUP BY`. Mệnh đề này cũng không lọc bỏ các `region` khác và không đảm bảo thứ tự sắp xếp của bảng kết quả cuối nếu thiếu `ORDER BY` bên ngoài.',
            points: 1,
          },
          {
            question: 'With a tie, RANK gives 2, 2, then ... and DENSE_RANK gives 2, 2, then ...?|||Khi đồng hạng, RANK cho 2, 2, rồi ... và DENSE_RANK cho 2, 2, rồi ...?',
            options: [
              '`RANK` moves to 3 while `DENSE_RANK` jumps ahead to 4|||`RANK` tăng liền sang 3 và `DENSE_RANK` bỏ trống lên 4',
              '`RANK` skips to 4 while `DENSE_RANK` continues to 3|||`RANK` nhảy cóc tới 4 còn `DENSE_RANK` đi tiếp số 3',
              'Both `RANK` and `DENSE_RANK` continue right to 3|||Cả `RANK` và `DENSE_RANK` đều tiếp tục bằng số 3',
              'Both `RANK` and `DENSE_RANK` skip directly to 4|||Cả `RANK` và `DENSE_RANK` đều nhảy cóc lên số 4',
            ],
            correctIndex: 1,
            explanation: 'When two rows tie at rank 2, `RANK` skips the occupied third position and assigns 4 to the next row, like Olympic medals with two silvers and no bronze. `DENSE_RANK` does not leave gaps, so it continues with 3 because only two distinct values came before. Swapping those two behaviors or claiming both give 3 or both give 4 misses the exact gap rule that separates them.|||Khi hai dòng đồng hạng 2, `RANK` bỏ qua vị trí thứ 3 đã bị chiếm và nhảy lên 4 cho dòng kế tiếp, giống hai huy chương bạc rồi không có đồng. `DENSE_RANK` không để khoảng trống nên đi tiếp số 3 vì phía trước mới có hai giá trị khác nhau. Đảo ngược hai hành vi này hoặc cho rằng cả hai cùng ra 3 hay cùng ra 4 đều nhầm quy tắc nhảy cóc.',
            points: 1,
          },
          {
            question: 'ROW_NUMBER() differs from RANK() how?|||ROW_NUMBER() khác RANK() ra sao?',
            options: [
              '`ROW_NUMBER()` assigns a distinct number to each row, even on ties|||`ROW_NUMBER()` gán số riêng biệt cho từng dòng, kể cả khi đồng hạng',
              '`ROW_NUMBER()` gives tied rows the same rank without skipping|||`ROW_NUMBER()` cho các dòng đồng hạng cùng số mà không nhảy cóc',
              '`ROW_NUMBER()` skips the next rank value whenever ties occur|||`ROW_NUMBER()` nhảy bỏ qua hạng kế tiếp khi có dòng đồng hạng',
              '`ROW_NUMBER()` requires grouping rows into partitions first|||`ROW_NUMBER()` yêu cầu chia các dòng theo phân vùng để chạy',
            ],
            correctIndex: 0,
            explanation: '`ROW_NUMBER()` gives every row a distinct sequential integer starting at 1, breaking ties arbitrarily unless you add a unique tiebreaker in `ORDER BY`. Giving tied rows the same rank without gaps is what `DENSE_RANK()` does, while skipping the next number on ties is `RANK()`\'s own behavior. `PARTITION BY` is optional for `ROW_NUMBER()`, so omitting it simply numbers the whole result as one window.|||`ROW_NUMBER()` gán một số nguyên tăng dần riêng biệt cho từng dòng bắt đầu từ 1, và phá đồng hạng tuỳ ý nếu bạn không thêm khoá phá hoà duy nhất trong `ORDER BY`. Cho các dòng đồng hạng cùng hạng mà không nhảy số là việc của `DENSE_RANK()`, còn nhảy bỏ qua hạng kế tiếp là cách làm của `RANK()`. `PARTITION BY` không bắt buộc với `ROW_NUMBER()`, vì bỏ trống nó vẫn đánh số toàn bảng như một cửa sổ.',
            points: 1,
          },
          {
            question: 'To get the top 2 rows per group by a window rank, you must?|||Để lấy top 2 dòng mỗi nhóm theo một hạng cửa sổ, bạn phải?',
            options: [
              'Filter the rank directly in the `WHERE` clause of the same `SELECT`|||Lọc trực tiếp cột hạng trong mệnh đề `WHERE` của cùng `SELECT`',
              'Compute the rank in a CTE or subquery, then filter in the outer `WHERE`|||Tính hạng trong CTE hoặc truy vấn con, rồi lọc ở `WHERE` bên ngoài',
              'Filter the rank column in a `HAVING` clause of the same `SELECT`|||Lọc cột hạng trong mệnh đề `HAVING` của cùng một câu `SELECT`',
              'Add `LIMIT 2` at the end after ordering rows by the rank column|||Thêm `LIMIT 2` ở cuối câu sau khi đã sắp xếp theo cột hạng',
            ],
            correctIndex: 1,
            explanation: 'Window functions are evaluated after `WHERE`, `GROUP BY`, and `HAVING`, so PostgreSQL rejects window functions and `SELECT` aliases in both `WHERE` and `HAVING` of the same query. Computing the rank in a CTE or subquery turns it into a normal column that an outer `WHERE` can filter. Using `LIMIT 2` at the end only keeps two rows for the entire result, not two per group.|||Hàm cửa sổ được tính sau `WHERE`, `GROUP BY` và `HAVING`, nên PostgreSQL báo lỗi nếu bạn lọc theo hàm cửa sổ hay bí danh `SELECT` ngay trong `WHERE` hoặc `HAVING` của cùng truy vấn. Tính hạng trong CTE hoặc truy vấn con biến nó thành cột thường để `WHERE` bên ngoài lọc được. Thêm `LIMIT 2` ở cuối chỉ giữ hai dòng cho toàn bộ kết quả chứ không phải hai dòng mỗi nhóm.',
            points: 1,
          },
          {
            question: 'sum(amount) OVER (PARTITION BY seller ORDER BY sold_on) produces?|||sum(amount) OVER (PARTITION BY seller ORDER BY sold_on) tạo ra?',
            options: [
              'The full partition total for each `seller` repeated on every row|||Tổng trọn vẹn của từng `seller` lặp lại giống nhau trên mọi dòng',
              'A running total per `seller` accumulated in `sold_on` order|||Tổng luỹ tiến của từng `seller` cộng dồn theo ngày `sold_on`',
              'The grand total across all table rows sorted by `sold_on` date|||Tổng chung của toàn bộ bảng dữ liệu được sắp xếp theo `sold_on`',
              'One collapsed total row per `seller` ordered by their `sold_on`|||Một dòng tổng đã gộp cho mỗi `seller` sắp theo ngày `sold_on`',
            ],
            correctIndex: 1,
            explanation: 'Adding `ORDER BY sold_on` inside `OVER` activates the default window frame from the start of each partition up to the current row (and its peers), turning `sum(amount)` into a running total that restarts for each `seller`. Without `ORDER BY`, every row would repeat the seller\'s full total; without `PARTITION BY`, it would span the whole table. Because it is a window function, it keeps all rows instead of collapsing them into one per seller.|||Thêm `ORDER BY sold_on` trong `OVER` kích hoạt khung mặc định từ đầu phân vùng tới dòng hiện tại (và các dòng ngang hàng), biến `sum(amount)` thành tổng luỹ tiến bắt đầu lại theo từng `seller`. Thiếu `ORDER BY` mới ra tổng trọn vẹn lặp trên mọi dòng của phân vùng, còn thiếu `PARTITION BY` mới tính chung toàn bảng. Vì là hàm cửa sổ, nó giữ đủ mọi dòng thay vì gộp thành một dòng mỗi `seller`.',
            points: 1,
          },
          {
            question: 'lag(amount) OVER (ORDER BY sold_on) returns, for the first row of a partition?|||lag(amount) OVER (ORDER BY sold_on) trả về, cho dòng đầu của một phân vùng?',
            options: [
              'The number `0` as a default output value|||Giá trị số `0` như kết quả mặc định trả về',
              'A `NULL` value as the default output|||Giá trị `NULL` làm kết quả được trả về',
              'The `amount` value from the very last row|||Giá trị `amount` của dòng cuối phân vùng',
              'An out-of-range error from a `lag()` call|||Một lỗi vượt phạm vi từ lời gọi `lag()`',
            ],
            correctIndex: 1,
            explanation: '`lag(amount)` looks back one row in the ordered partition, so on the first row there is no preceding row and it returns `NULL` by default. It does not return `0` unless you pass a third default argument such as `lag(amount, 1, 0)`. It also does not wrap around to the partition\'s last row or raise an out-of-range error when no previous row exists.|||`lag(amount)` đọc lùi một dòng theo thứ tự phân vùng, nên ở dòng đầu không có dòng phía trước và kết quả mặc định là `NULL`. Hàm không tự trả `0` trừ khi bạn truyền tham số mặc định thứ ba như `lag(amount, 1, 0)`. Nó cũng không vòng xuống lấy `amount` của dòng cuối phân vùng hay báo lỗi vượt phạm vi khi thiếu dòng trước.',
            points: 1,
          },
          {
            question: 'ntile(4) OVER (ORDER BY amount DESC) does what?|||ntile(4) OVER (ORDER BY amount DESC) làm gì?',
            options: [
              'Filters the ordered output to return the 4 rows with the highest amounts|||Lọc kết quả đã sắp xếp để giữ lại 4 dòng có giá trị cao nhất trong bảng',
              'Splits the ordered rows into 4 roughly equal buckets and labels each|||Chia các dòng đã sắp thành 4 nhóm xấp xỉ đều nhau và gắn số từng dòng',
              'Computes a sliding 4-row moving average across the ordered result rows|||Tính trung bình trượt trên mỗi khung 4 dòng liên tiếp theo thứ tự giảm',
              'Assigns tied ranks from 1 to 4 based on equal descending values|||Xếp hạng từ 1 đến 4 và giữ các dòng có giá trị bằng nhau chung hạng',
            ],
            correctIndex: 1,
            explanation: '`ntile(4)` divides the ordered rows into 4 roughly equal buckets (quartiles) and labels each row from 1 to 4, putting any remainder rows into the earlier buckets. Unlike `LIMIT 4`, it keeps every row instead of returning just the top 4. It does not compute a 4-row moving average (which needs `avg()` with a `ROWS BETWEEN` frame), and it splits by position rather than grouping equal values into the same rank.|||`ntile(4)` chia các dòng đã sắp thành 4 nhóm xấp xỉ đều nhau (tứ phân vị) và gắn nhãn từ 1 đến 4 cho từng dòng, phần dư được cộng vào các nhóm đầu. Khác với `LIMIT 4`, nó giữ lại mọi dòng chứ không chỉ trả về 4 dòng cao nhất. Hàm này không tính trung bình trượt 4 dòng (cần `avg()` kèm khung `ROWS BETWEEN`) và cắt theo vị trí dòng thay vì gom các giá trị bằng nhau vào cùng hạng.',
            points: 1,
          },
        ],
      },
    },
  ],
};
