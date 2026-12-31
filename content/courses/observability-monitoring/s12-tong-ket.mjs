/**
 * Observability — Chương 12 — Những gì sống sót qua phép đo.
 * Song ngữ EN/VI (.ml-en / .ml-vi, số khối bằng nhau). ⚠️ KHÔNG backtick trần
 * trong content (dùng &#96;); `${` trong code escape thành \${; < > → &lt; &gt;.
 */
const REF = '?ref=%2Fcourses%2Fobservability-monitoring%2Flearn&reflabel=Observability';

export default {
  title: 'Chapter 12 — What survived measurement|||Chương 12 — Những gì sống sót qua phép đo',
  slug: 'obs-ch12-tong-ket',
  description: 'Tổng kết mọi con số đã đo, dựng cái gì trước, và bài thi cuối khoá.',
  sortOrder: 13,
  lessons: [
    {
      title: '12.1 — Every number this course measured|||12.1 — Mọi con số khoá này đã đo',
      slug: 'obs-12-1-moi-con-so',
      type: 'VIDEO',
      description: 'Mười tám phép đo trong một bảng, và tám con số đã lật ngược một niềm tin phổ biến.',
      isFreePreview: true,
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Lesson 12.1</span>
<h2>Every number this course measured</h2>
<p class="lead">This course was built on a rule: no claim about cost or behaviour without a measurement. Eighteen of them were run on Node 22.22.2 in a sandbox, and every script is in the lesson that used it. Here they all are, and then the eight that contradict something widely believed.</p>

<h3>Logs</h3>
<pre><code>ONE LOG LINE, built (lesson 1.4, N=200,000)
  bare string, no context                15 ns/line
  concat + context                       19 ns/line
  JSON.stringify (this repo's logger)   571 ns/line
  + new Date().toISOString()           1310 ns/line
  → the timestamp (~740 ns) costs MORE than the JSON

ONE LOG LINE, written (lesson 1.5, N=20,000)
  fd 1 → file                          2866 ns/line
  fd 1 → pipe (every container)        4985 ns/line
  fd 1 → /dev/null                     2303 ns/line
  → total real cost per production line: ~6,300 ns

SLOW PIPE READER (lesson 1.5, 400,000 lines)
  fast reader   RSS 43 → 55 MB,   0 bytes buffered
  slow reader   RSS 43 → 122 MB,  47,874,720 bytes buffered
  → a slow log shipper is a memory leak in your app

DOCKER'S ENVELOPE (lesson 2.1)
  your line          157 bytes
  after json-file    255 bytes    = 1.62× expansion
  → 50 rps × 5 lines/req = 5.13 GB/day

COMPRESSION (lesson 2.5, 200,000 lines)
  raw     29.9 MB      gzip -6  2.3 MB (12.8×)
                       zstd     2.1 MB (14.2×)
  → 30 days at 50 rps: 94.7 GB raw, 7.4 GB gzipped</code></pre>

<h3>Correlation and context</h3>
<pre><code>ASYNCLOCALSTORAGE (lesson 3.2, N=200,000)
  no ALS (baseline)                     238 ns/op
  ALS run() + one getStore()            915 ns/op
  ALS run() + ten getStore()            897 ns/op
  → run() costs 677 ns per request; getStore() is free
  → 0.034% of one core at 500 rps

THIS REPO, COUNTED (lesson 0.1)
  route declarations                    945
  routes files                           73  (16 import logger)
  services files                        101  (22 import logger)
  logger.*() calls                      370
  console.*() calls                      41
  requestId|correlationId|traceId          4  in 353 .ts files</code></pre>

<h3>Metrics</h3>
<pre><code>THE AVERAGE HIDES THE TAIL (lesson 4.2, n=100,000)
  mean 47.6ms  ← the only number a default dashboard shows
  p50 18.3 · p90 26.6 · p95 27.6 · p99 1098 · max 1299.7
  requests over 200ms: 3,022 (3.0%)
  → p95→p99 jumps 40×; a p95 dashboard shows a healthy service

HISTOGRAM COST AND ERROR (lessons 4.3, n=1,000,000)
  storing every sample     7.6 MB
  storing the histogram    104 bytes    = 76,923× smaller
  BUT with prom-client's default buckets:
    p95 truth 27.6ms → histogram says 46.6ms   (69% wrong)
    p99 truth 1101ms → histogram says 1507ms   (37% wrong)
  buckets chosen from the measured distribution: 6.3% worst error
  exponential buckets (factor 1.7):            18.7% worst error

CARDINALITY (lesson 4.4)
  route + method + code            224 series      0.6 MB
  + userId (10k)             2,240,000 series    6.4 GB
  + real note ids (200k)     5,600,000 series   16.0 GB
  + millisecond timestamps 2,764,800,000 series   7.9 PB</code></pre>

<h3>Node internals</h3>
<pre><code>CPU% LIES, LAG DOES NOT (lesson 5.1, 4-core machine)
  idle                 CPU 1-core   4%  ·  4-core  1.0%  · lag p99   1ms
  blocking 50ms/turn   CPU 1-core  91%  ·  4-core 22.7%  · lag p99  51ms
  blocking 200ms/turn  CPU 1-core  95%  ·  4-core 23.8%  · lag p99 201ms
  → CPU% cannot distinguish 50ms from 200ms; lag tracks exactly

  and across workloads (lesson 5.1):
  p50 stays 1.1ms in EVERY case, including the 120ms block
  → mean/p50 lag alerts catch almost nothing

MEMORY (lesson 5.2)
  400k objects then GC:  heapUsed 4 → 75 → 4 MB
                         rss      43 → 150 → 140 MB
  → V8 never returns pages; a rising rss graph is NORMAL
  200 MB of Buffers:     rss 140 → 143 MB (allocated, not touched)
  after writing to them: rss 143 → 343 MB (no new allocation)
  → external reports what you asked for; rss what is resident

GARBAGE COLLECTION (lesson 5.3)
  minor (scavenge)     50 pauses  avg 3.63ms  max  6.2ms
  incremental          16 pauses  avg 0.50ms  max  0.7ms
  major (mark-sweep)   16 pauses  avg 7.96ms  max 16.3ms
  → 317 ms frozen across 82 pauses</code></pre>

<h3>Tracing and alerting</h3>
<pre><code>TRACE VOLUME (lesson 6.1)
  one realistic trace   6 spans, 2,796 bytes (466 B/span)
  → 17.8× one log line, per request
  → 100% sampling at 50 rps: 11.25 GB/day raw, 0.88 GB gzipped

HEAD SAMPLING MISSES (lesson 6.3)
  occurrences needed for a 95% chance of catching one:
    10% sampling  →   29
     1% sampling  →  299
   0.1% sampling  → 2,995

ERROR BUDGET (lesson 9.3, 30-day window)
  99.00%  7.2 hours    99.90%  43 minutes    99.99%  4 minutes
  burn rate at 100% errors: 1000× → the 99.9% budget is gone
  in exactly those 43 minutes</code></pre>

<h3>The eight results that contradict common belief</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">The timestamp costs more than the JSON</span><span class="lz-d">740 ns of a 1,310 ns log line is <code>new Date().toISOString()</code>. Everyone optimises the serialisation; almost nobody caches the formatted second.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">AsyncLocalStorage is not slow</span><span class="lz-d">677 ns per request, and <code>getStore()</code> is unmeasurable. The reputation is real history from before Node 16, repeated ever since.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Default histogram buckets can be 69% wrong</span><span class="lz-d">And silently. The p95 a dashboard shows is a linear interpolation across whatever bucket happens to contain it.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">A rising RSS graph is healthy</span><span class="lz-d">V8 does not return freed pages. The leak signature is the rising <em>bottom</em> of the heapUsed sawtooth, which almost nobody looks at.</span></div>
  <div class="lz-step"><span class="lz-k">5</span><span class="lz-t">A blocked Node process reads as 24% CPU</span><span class="lz-d">On four cores. The dashboard your host provides shows the number that cannot see a total outage.</span></div>
  <div class="lz-step"><span class="lz-k">6</span><span class="lz-t">p50 event-loop lag stays 1.1 ms through a 120 ms block</span><span class="lz-d">Which makes the median, the mean and the single-sample <code>nodejs_eventloop_lag_seconds</code> nearly useless as an alert. Use p99.</span></div>
  <div class="lz-step"><span class="lz-k">7</span><span class="lz-t">1% sampling needs 299 occurrences</span><span class="lz-d">Head sampling discards precisely the rare failures that traces were adopted to find.</span></div>
  <div class="lz-step"><span class="lz-k">8</span><span class="lz-t">A total outage exhausts a 99.9% month in 43 minutes</span><span class="lz-d">Which is the same 43 minutes the SLO permits, arriving from the other direction — and why one bad deploy is a quarter of the budget.</span></div>
</div>

<div class="pitfall">
<p><strong>Trap — these numbers are from one sandbox, on one Node version, on hardware that is not yours.</strong> The ratios are the durable part: the timestamp dominating the log line, RSS not returning, CPU% failing to see a blocked loop, sampling arithmetic. The absolute values are not — a faster CPU changes 1,310 ns, a different kernel changes the pipe throughput, and a 16-core machine makes the CPU% lie four times worse rather than better. <strong>The specific danger is quoting an absolute from here in a design document, where it becomes a fact with no provenance and outlives the hardware it came from.</strong> Every script is in its lesson; run them on your machine, and when you write the result down, write the date, the Node version and the core count next to it — which is exactly what this repository's own documentation does for its measured LLM prices, and why those entries are still trustworthy.</p>
</div>

<h3>🧪 Practice (15–20 min) — capstone</h3>
<div class="callout ok"><ol>
<li>Run this course's opening measurements on a repo you own: count route declarations, route files, and how many import a logger (<code>grep -rl "logger" src/routes</code>).</li>
<li>Count occurrences of <code>requestId</code> / <code>correlationId</code> / <code>traceId</code> — your correlation coverage.</li>
<li>Tabulate your observability gap the way lesson 0.1 did: files that log vs files that should, and one number for each pillar (logs, metrics, traces).</li>
<li>Circle the one measurement that most contradicts what you assumed before the course.</li>
</ol>
<p><strong>Done when:</strong> you have a one-page table of real counts from your own system, and you found at least one number that surprised you.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Measured, not assumed</span><span class="v">Every claim in this course is a count or a timing, not a guess — repeat that on your own repo.</span></div>
  <div class="kv"><span class="k">Observability gap</span><span class="v">The distance between what your system could tell you and what it currently does.</span></div>
  <div class="kv"><span class="k">Correlation coverage</span><span class="v">How many of your log lines carry an id that ties them to one request.</span></div>
  <div class="kv"><span class="k">Contradiction list</span><span class="v">The results that disprove common advice — the ones worth remembering.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>The course's authority comes from measuring, not asserting; apply the same grep-and-count to your own code.</li>
<li>Eight of the measured results contradict common belief — those are the ones to keep.</li>
<li>Your observability gap is a number you can compute today, per pillar.</li>
<li>Correlation coverage (ids per log line) is usually the cheapest gap to close first.</li>
</ul>

<h3>📚 Learn deeper</h3>
<div class="link-cards">
<a class="link-card dl" href="https://nodejs.org/docs/latest/api/perf_hooks.html" target="_blank" rel="noopener">
  <span class="lc-ico">⏱️</span>
  <span class="lc-body"><span class="lc-title">Node.js — perf_hooks</span><span class="lc-sub">The measurement toolkit used throughout: hrtime, monitorEventLoopDelay, PerformanceObserver for GC.</span></span>
</a>
<a class="link-card dl" href="https://github.com/bestiejs/benchmark.js" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">benchmark.js</span><span class="lc-sub">For measurements that need statistical rigour rather than the simple warm-up-then-loop approach these lessons use.</span></span>
</a>
</div>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 12 · Bài 12.1</span>
<h2>Mọi con số khoá này đã đo</h2>
<p class="lead">Khoá học này được dựng trên một luật: không khẳng định gì về chi phí hay hành vi mà không có một phép đo. Mười tám phép đo đã chạy trên Node 22.22.2 trong một hộp cát, và mọi script đều nằm trong chính bài đã dùng nó. Đây là tất cả chúng, rồi tới tám con số mâu thuẫn với một niềm tin phổ biến.</p>

<h3>Log</h3>
<pre><code>MỘT DÒNG LOG, lúc DỰNG (bài 1.4, N=200.000)
  chuỗi trần, không ngữ cảnh             15 ns/dòng
  nối chuỗi + ngữ cảnh                   19 ns/dòng
  JSON.stringify (logger của kho này)   571 ns/dòng
  + new Date().toISOString()           1310 ns/dòng
  → dấu thời gian (~740 ns) tốn HƠN cả phần JSON

MỘT DÒNG LOG, lúc GHI (bài 1.5, N=20.000)
  fd 1 → file                          2866 ns/dòng
  fd 1 → ống (mọi container)           4985 ns/dòng
  fd 1 → /dev/null                     2303 ns/dòng
  → tổng chi phí thật mỗi dòng production: ~6.300 ns

BÊN ĐỌC ỐNG CHẬM (bài 1.5, 400.000 dòng)
  đọc nhanh   RSS 43 → 55 MB,   0 byte trong đệm
  đọc chậm    RSS 43 → 122 MB,  47.874.720 byte trong đệm
  → một trình thu log chậm là một chỗ rò rỉ bộ nhớ trong app

PHONG BÌ CỦA DOCKER (bài 2.1)
  dòng của bạn       157 byte
  sau json-file      255 byte    = phình 1,62×
  → 50 rps × 5 dòng/req = 5,13 GB/ngày

NÉN (bài 2.5, 200.000 dòng)
  thô     29,9 MB     gzip -6  2,3 MB (12,8×)
                      zstd     2,1 MB (14,2×)
  → 30 ngày ở 50 rps: 94,7 GB thô, 7,4 GB đã gzip</code></pre>

<h3>Correlation và ngữ cảnh</h3>
<pre><code>ASYNCLOCALSTORAGE (bài 3.2, N=200.000)
  không ALS (mốc)                       238 ns/thao tác
  ALS run() + một getStore()            915 ns/thao tác
  ALS run() + mười getStore()           897 ns/thao tác
  → run() tốn 677 ns mỗi request; getStore() miễn phí
  → 0,034% một nhân ở mức 500 rps

KHO NÀY, ĐẾM THẬT (bài 0.1)
  khai báo route                        945
  file routes                            73  (16 import logger)
  file services                         101  (22 import logger)
  lời gọi logger.*()                    370
  lời gọi console.*()                    41
  requestId|correlationId|traceId          4  trên 353 file .ts</code></pre>

<h3>Chỉ số</h3>
<pre><code>TRUNG BÌNH GIẤU ĐUÔI (bài 4.2, n=100.000)
  TB 47,6ms  ← con số duy nhất bảng theo dõi mặc định hiện ra
  p50 18,3 · p90 26,6 · p95 27,6 · p99 1098 · max 1299,7
  số request vượt 200ms: 3.022 (3,0%)
  → p95→p99 nhảy 40 lần; một bảng hiện p95 báo dịch vụ khoẻ mạnh

CHI PHÍ VÀ SAI SỐ HISTOGRAM (bài 4.3, n=1.000.000)
  lưu mọi mẫu              7,6 MB
  lưu histogram            104 byte    = nhỏ hơn 76.923 lần
  NHƯNG với bộ ô mặc định của prom-client:
    p95 thật 27,6ms → histogram nói 46,6ms   (sai 69%)
    p99 thật 1101ms → histogram nói 1507ms   (sai 37%)
  ô chọn theo phân bố đã đo:            sai số tệ nhất 6,3%
  ô cấp số nhân (hệ số 1,7):           sai số tệ nhất 18,7%

LỰC LƯỢNG NHÃN (bài 4.4)
  route + method + code            224 chuỗi      0,6 MB
  + userId (10k)             2.240.000 chuỗi      6,4 GB
  + id ghi chú thật (200k)   5.600.000 chuỗi     16,0 GB
  + dấu thời gian mili giây 2.764.800.000 chuỗi   7,9 PB</code></pre>

<h3>Bên trong Node</h3>
<pre><code>CPU% NÓI DỐI, ĐỘ TRỄ THÌ KHÔNG (bài 5.1, máy 4 nhân)
  nhàn rỗi           CPU 1-nhân   4%  ·  4-nhân  1,0%  · trễ p99   1ms
  chặn 50ms/vòng     CPU 1-nhân  91%  ·  4-nhân 22,7%  · trễ p99  51ms
  chặn 200ms/vòng    CPU 1-nhân  95%  ·  4-nhân 23,8%  · trễ p99 201ms
  → CPU% không phân biệt nổi 50ms với 200ms; độ trễ bám chính xác

  và trên nhiều khối lượng công việc (bài 5.1):
  p50 giữ nguyên 1,1ms ở MỌI trường hợp, kể cả lượt chặn 120ms
  → cảnh báo theo độ trễ trung bình/p50 bắt được gần như không gì

BỘ NHỚ (bài 5.2)
  400k object rồi GC:    heapUsed 4 → 75 → 4 MB
                         rss      43 → 150 → 140 MB
  → V8 không bao giờ trả trang; đồ thị rss đi lên là BÌNH THƯỜNG
  200 MB Buffer:         rss 140 → 143 MB (đã cấp phát, chưa chạm)
  sau khi ghi vào chúng: rss 143 → 343 MB (không cấp phát thêm)
  → external báo cái bạn XIN; rss báo cái đang thật sự nằm trong RAM

THU GOM RÁC (bài 5.3)
  minor (scavenge)     50 lần dừng  TB 3,63ms  max  6,2ms
  incremental          16 lần dừng  TB 0,50ms  max  0,7ms
  major (mark-sweep)   16 lần dừng  TB 7,96ms  max 16,3ms
  → 317 ms đóng băng trên 82 lần dừng</code></pre>

<h3>Trace và cảnh báo</h3>
<pre><code>LƯỢNG DỮ LIỆU TRACE (bài 6.1)
  một trace thực tế     6 span, 2.796 byte (466 B/span)
  → gấp 17,8 lần một dòng log, cho mỗi request
  → lấy mẫu 100% ở 50 rps: 11,25 GB/ngày thô, 0,88 GB đã gzip

LẤY MẪU ĐẦU BỎ SÓT (bài 6.3)
  số lần xảy ra cần có để có 95% cơ hội bắt được một cái:
    lấy mẫu 10%   →   29
    lấy mẫu 1%    →  299
    lấy mẫu 0,1%  → 2.995

NGÂN SÁCH LỖI (bài 9.3, cửa sổ 30 ngày)
  99,00%  7,2 giờ    99,90%  43 phút    99,99%  4 phút
  tốc độ đốt khi lỗi 100%: 1000× → ngân sách 99,9% biến mất
  trong đúng 43 phút đó</code></pre>

<h3>Tám kết quả mâu thuẫn với niềm tin phổ biến</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Dấu thời gian tốn hơn cả phần JSON</span><span class="lz-d">740 ns trong một dòng log 1.310 ns là <code>new Date().toISOString()</code>. Ai cũng đi tối ưu phần tuần tự hoá; gần như không ai đệm lại cái giây đã định dạng.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">AsyncLocalStorage KHÔNG chậm</span><span class="lz-d">677 ns mỗi request, và <code>getStore()</code> thì không đo được. Cái tiếng ấy là lịch sử có thật từ trước Node 16, được nhắc lại mãi từ đó.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Bộ ô histogram mặc định có thể sai 69%</span><span class="lz-d">Và sai trong im lặng. Cái p95 mà một bảng theo dõi hiện ra là một phép nội suy tuyến tính qua bất cứ cái ô nào tình cờ chứa nó.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Một đồ thị RSS đi lên là khoẻ mạnh</span><span class="lz-d">V8 không trả lại các trang đã giải phóng. Chữ ký của rò rỉ là ĐÁY của răng cưa heapUsed dâng lên, thứ gần như không ai nhìn.</span></div>
  <div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Một tiến trình Node bị chặn đọc ra là 24% CPU</span><span class="lz-d">Trên bốn nhân. Cái bảng mà nhà cung cấp máy chủ đưa cho bạn hiển thị đúng con số không nhìn thấy được một sự cố toàn phần.</span></div>
  <div class="lz-step"><span class="lz-k">6</span><span class="lz-t">p50 độ trễ vòng lặp giữ nguyên 1,1 ms xuyên qua một cú chặn 120 ms</span><span class="lz-d">Điều đó làm cho trung vị, trung bình và <code>nodejs_eventloop_lag_seconds</code> (một mẫu tức thời) gần như vô dụng khi làm cảnh báo. Hãy dùng p99.</span></div>
  <div class="lz-step"><span class="lz-k">7</span><span class="lz-t">Lấy mẫu 1% cần 299 lần xảy ra</span><span class="lz-d">Lấy mẫu đầu vứt đi chính xác những cú hỏng hiếm mà người ta dùng trace để tìm.</span></div>
  <div class="lz-step"><span class="lz-k">8</span><span class="lz-t">Một sự cố toàn phần đốt cạn tháng 99,9% trong 43 phút</span><span class="lz-d">Đúng bằng 43 phút mà SLO cho phép, đi tới từ hướng ngược lại — và đó là lý do một lần deploy hỏng là một phần tư ngân sách.</span></div>
</div>

<div class="pitfall">
<p><strong>Bẫy — những con số này đến từ MỘT hộp cát, trên MỘT phiên bản Node, trên phần cứng không phải của bạn.</strong> Phần bền vững là các TỈ LỆ: dấu thời gian lấn át dòng log, RSS không trả lại, CPU% không nhìn thấy một vòng lặp bị chặn, số học của việc lấy mẫu. Các giá trị TUYỆT ĐỐI thì không — một CPU nhanh hơn làm đổi con số 1.310 ns, một nhân hệ điều hành khác làm đổi thông lượng ống, và một cái máy 16 nhân làm cho CPU% nói dối tệ hơn bốn lần chứ không tốt hơn. <strong>Cái nguy hiểm cụ thể là trích một con số tuyệt đối từ đây vào một tài liệu thiết kế, nơi nó trở thành một sự thật không có nguồn gốc và sống lâu hơn cả cái phần cứng nó đến từ đó.</strong> Mọi script đều nằm trong bài của nó; hãy chạy chúng trên máy của bạn, và khi bạn viết kết quả xuống, hãy viết cả ngày tháng, phiên bản Node và số nhân bên cạnh — mà đó chính xác là điều tài liệu của chính kho này làm với các mức giá LLM đã đo, và là lý do những mục ấy tới nay vẫn đáng tin.</p>
</div>

<h3>🧪 Thực hành (15–20 phút) — tổng hợp</h3>
<div class="callout ok"><ol>
<li>Chạy các phép đo mở đầu của khoá này trên một kho bạn sở hữu: đếm số khai báo route, số file routes, và bao nhiêu file import logger (<code>grep -rl "logger" src/routes</code>).</li>
<li>Đếm số lần xuất hiện <code>requestId</code> / <code>correlationId</code> / <code>traceId</code> — độ phủ correlation của bạn.</li>
<li>Lập bảng khoảng-trống-quan-sát theo cách bài 0.1 đã làm: file có log so với file lẽ ra phải có, và một con số cho mỗi trụ cột (log, chỉ số, trace).</li>
<li>Khoanh tròn con số mâu thuẫn nhất với điều bạn đã giả định trước khoá học.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn có một bảng một trang gồm các con số thật từ chính hệ của bạn, và bạn tìm được ít nhất một con số làm mình bất ngờ.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Đo, không giả định</span><span class="v">Mọi khẳng định trong khoá là một con số đếm hoặc một phép bấm giờ, không phải phỏng đoán — hãy lặp lại trên kho của bạn.</span></div>
  <div class="kv"><span class="k">Khoảng trống quan sát</span><span class="v">Khoảng cách giữa cái hệ của bạn có thể cho biết và cái nó đang cho biết.</span></div>
  <div class="kv"><span class="k">Độ phủ correlation</span><span class="v">Bao nhiêu dòng log của bạn mang một id gắn chúng vào một request.</span></div>
  <div class="kv"><span class="k">Danh sách mâu thuẫn</span><span class="v">Những kết quả bác lại lời khuyên phổ biến — những cái đáng nhớ nhất.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Sức nặng của khoá đến từ việc đo, không phải việc khẳng định; hãy áp đúng cách grep-và-đếm đó lên mã của bạn.</li>
<li>Tám trong số kết quả đo được mâu thuẫn với niềm tin phổ biến — đó là những cái cần giữ lại.</li>
<li>Khoảng trống quan sát của bạn là một con số bạn có thể tính hôm nay, theo từng trụ cột.</li>
<li>Độ phủ correlation (id trên mỗi dòng log) thường là khoảng trống rẻ nhất để bịt trước.</li>
</ul>

<h3>📚 Học sâu thêm</h3>
<div class="link-cards">
<a class="link-card dl" href="https://nodejs.org/docs/latest/api/perf_hooks.html" target="_blank" rel="noopener">
  <span class="lc-ico">⏱️</span>
  <span class="lc-body"><span class="lc-title">Node.js — perf_hooks</span><span class="lc-sub">Bộ đồ nghề đo dùng xuyên suốt: hrtime, monitorEventLoopDelay, PerformanceObserver cho GC.</span></span>
</a>
<a class="link-card dl" href="https://github.com/bestiejs/benchmark.js" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">benchmark.js</span><span class="lc-sub">Cho những phép đo cần độ chặt chẽ thống kê thay vì cách hâm-nóng-rồi-lặp đơn giản mà các bài này dùng.</span></span>
</a>
</div>
</div>
`,
    },
    {
      title: '12.2 — What to build first|||12.2 — Dựng cái gì trước',
      slug: 'obs-12-2-dung-cai-gi-truoc',
      type: 'VIDEO',
      description: 'Một kế hoạch xếp thứ tự cho kho này, từ hai giờ đầu tới tháng thứ ba — và bốn thứ trong đó là sửa lỗi đã tìm ra.',
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Lesson 12.2</span>
<h2>What to build first</h2>
<p class="lead">Eleven chapters of capability is a menu, not a plan. This lesson is the ordering — for this repository specifically, and by extension for any single-service Node application on one VPS. Four of the first six items are fixing something this course found by reading the code.</p>

<h3>Hour 1–2: the four defects this course found</h3>
<pre><code>These are not features. They are bugs with names and line
numbers, each fixable in minutes.

1. docker-compose.yml healthcheck: /health → /health/live
   Lesson 8.2. Today a 20-second Postgres stall restarts
   every healthy container. One word.

2. nginx.conf: forward and log $request_id
   Lesson 3.3. Two lines. Today nginx computes an id, logs
   neither it nor Express's, so a 502 and the backend error
   that caused it cannot be joined.

3. logger.ts emit(): read the request context
   Lesson 3.2. One line, plus a 12-line requestContext.ts.
   All 370 existing logger calls gain a requestId.

4. docker-compose.yml: logging max-size/max-file on all 7 services
   Lesson 2.2. Today there is no limit anywhere, compensated
   by a weekly cron that truncates over 200 MB — on the disk
   that holds Postgres.

Everything below this line is new capability. Everything
above it is repair, and repair comes first.</code></pre>

<h3>Day 1: see one request end to end</h3>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-lname">Validate the inbound id</span><span class="lz-lnote">Lesson 3.1's pitfall: <code>/^[A-Za-z0-9_-]{8,64}$/</code> or generate your own. Length alone is not enough when the header is attacker-controlled.</span></div>
  <div class="lz-layer"><span class="lz-lname">Return requestId in the error body</span><span class="lz-lnote">Lesson 7.4. A user quoting &quot;ref V1StGXR8_Z5j&quot; turns a support conversation into an exact lookup.</span></div>
  <div class="lz-layer"><span class="lz-lname">One request-completion log line</span><span class="lz-lnote">Route, status, ms, requestId. Not one per layer — lesson 2.5's volume arithmetic is why.</span></div>
  <div class="lz-layer"><span class="lz-lname">The poor man's trace</span><span class="lz-lnote">Lesson 6.5: an array of <code>{name, ms}</code> in the context, emitted as one field. ~80 bytes, catches three of chapter 6's five shapes, no collector.</span></div>
</div>

<h3>Week 1: metrics and the one alert that matters</h3>
<pre><code>1. collectDefaultMetrics + the HTTP middleware (lessons 4.1, 5.5)
   ⚠️ req.route?.path, NOT req.path — lesson 4.4, or bot
   traffic adds permanent series to your Prometheus.
   ⚠️ /metrics bound to the internal network — lesson 4.5.

2. Histogram buckets from YOUR data, not the defaults.
   You now have a day of request logs with ms in them.
   Compute the real p50/p95/p99 once and place boundaries
   around them. Skipping this is the 69% error of lesson 4.3.

3. The external uptime check (lesson 8.5).
   A GitHub Actions cron, every 15 minutes: HTTPS reaches
   the public hostname, certificate has 14+ days, one API
   route returns non-404. This covers the four layers that
   every internal check is blind to.

4. ONE alert: the site is unreachable from outside.
   Not three. One. Get it routing to something that rings,
   and confirm by triggering it deliberately.</code></pre>

<h3>Month 1: the pipeline and the second alert</h3>
<pre><code>1. Ship logs off the machine (lesson 2.3).
   Vector, docker_logs source, tail the FILE — architecture
   A, because the disk is a buffer with tens of gigabytes
   and your heap is not (lesson 1.5).
   ⚠️ Ship EVERY container, filter at query time — lesson
   2.3's pitfall, where include_images hides the nginx log
   during a 502.
   ⚠️ Do NOT label on msg — 325 distinct values, lesson 2.4.

2. Now that rotation and shipping exist, tighten
   max-size to 20m × 2. The two constraints stop fighting.

3. An SLO, chosen honestly (lesson 9.3).
   99.5% for a one-VPS manual-deploy project is defensible.
   99.9% is ambitious. 99.99% is decoration.

4. The second alert: burn rate, two windows (lesson 9.3).
   Every threshold in it derives from the SLO you just
   picked, which is why picking it first matters.</code></pre>

<h3>Month 2–3: depth, in the order the gaps appear</h3>
<pre><code>· Sentry, 5xx only (lesson 7.1), with sendDefaultPii:false,
  a git-SHA release (lesson 7.4), and the request_id tag.
  Verify by triggering a real error and READING the event —
  message, URL, custom context, breadcrumbs (lesson 7.3).

· The three cross-tool links (lesson 10.3), in order:
  ids in logs → alert annotations → derived fields →
  exemplars. Most projects do exemplars first and never
  do ids, which is why theirs open traces with no logs.

· The two dashboards (lesson 10.1): four panels for 3am,
  fifteen for investigation, laid out symptom → process →
  dependency → context.

· OpenTelemetry ONLY when a second service you wrote enters
  the request path (lesson 6.5). The TTS container already
  exists; the moment a request routes through it, the
  trigger has fired.</code></pre>

<h3>What NOT to build, and why</h3>
<pre><code>❌ Self-hosted Sentry / Loki / Tempo on this VPS.
   Lesson 7.5: ~1 GB of RAM on a box already running seven
   containers, and event storage on the disk that had the
   disk-full outage. Your monitoring dies during the
   incident that fills its disk.

❌ A metric per feature "in case".
   Lesson 4.5. Every unused metric is a series, a panel
   nobody reads, and something that looks alarming during
   an incident because nobody knows its normal.

❌ More than three page-level alerts.
   Lesson 9.4. On a team of one, the fourth displaces
   attention from the first three.

❌ Tracing before correlation.
   Lesson 6.5. A trace whose logs cannot be found is a
   waterfall with no explanation attached.</code></pre>

<h3>The order, in one line each</h3>
<pre><code>  hour 1   fix the four defects
  day 1    one request, end to end, in the logs
  week 1   metrics, buckets from your data, one alert
  month 1  ship the logs, pick an SLO, second alert
  month 2  errors with a release, the cross-tool links
  month 3  dashboards; tracing only if a second service appears

Each stage is USEFUL ALONE. That is the property that
matters: an observability project abandoned at week 2
should leave you better off than not starting, and this
ordering guarantees that. A project that goes
"collector → tracing → dashboards → and eventually
correlation" leaves you with infrastructure and no answers.</code></pre>

<div class="pitfall">
<p><strong>Trap — every item above competes with shipping features, and the honest framing is not &quot;quality versus speed&quot;.</strong> The four hour-one fixes take under two hours together and each one removes a specific failure that has already happened to this repository or is one Postgres hiccup away. Framing that as an investment in quality invites it to lose to the next feature, permanently — and it loses in a specific way: the work only gets prioritised <em>after</em> an incident, when it is done under pressure, badly, and only for the thing that just broke. <strong>The accurate framing is that lesson 3.5 measured the difference at six steps and twenty-five minutes versus one query and forty seconds, on one incident.</strong> Two hours of work pays back on the third incident, and there will be a third incident.</p>
</div>

<h3>🧪 Practice (15–20 min) — capstone</h3>
<div class="callout ok"><ol>
<li>For your own service, write the hour 1–2 task: fix the equivalent of this repo's four found defects (e.g. an honest health check, one logger import where there is none).</li>
<li>Write the day-1 goal (see one request end to end with a correlation id) and the week-1 goal (metrics + the one alert that matters — user-facing error rate).</li>
<li>List two things NOT to build yet, and why (e.g. distributed tracing before you have a single correlated log line).</li>
<li>Put the whole plan in priority order, one line each, so it fits on a sticky note.</li>
</ol>
<p><strong>Done when:</strong> you have an ordered, one-line-each plan — hour, day, week, month — and an explicit "not yet" list.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Build order</span><span class="v">The sequence that pays back fastest: fix defects → one correlated request → metrics + one alert → pipeline.</span></div>
  <div class="kv"><span class="k">The one alert that matters</span><span class="v">User-facing error rate — the single alert worth having before any other.</span></div>
  <div class="kv"><span class="k">Not-yet list</span><span class="v">Things deliberately deferred because their prerequisites are not in place.</span></div>
  <div class="kv"><span class="k">Gaps appear in order</span><span class="v">Depth is added where the next gap shows itself, not everywhere at once.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Order beats completeness: fix the found defects first, then one correlated request, then metrics and one alert.</li>
<li>The first alert worth having is user-facing error rate; everything else can wait.</li>
<li>Keep a "not yet" list — tracing and fancy dashboards before correlation is wasted effort.</li>
<li>Add depth in the order the gaps appear, and keep the plan short enough to fit on a sticky note.</li>
</ul>

<h3>📚 Learn deeper</h3>
<div class="link-cards">
<a class="link-card dl" href="https://sre.google/workbook/implementing-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">🎚️</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — implementing SLOs</span><span class="lc-sub">The month-1 step in detail: choosing an SLI, setting a target you can hold, and deriving alerts from it.</span></span>
</a>
<a class="link-card dl" href="https://opentelemetry.io/docs/concepts/observability-primer/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">OpenTelemetry — observability primer</span><span class="lc-sub">The vendor-neutral overview of the same four pillars, useful when you reach the month-3 decision about tracing.</span></span>
</a>
</div>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 12 · Bài 12.2</span>
<h2>Dựng cái gì trước</h2>
<p class="lead">Mười một chương năng lực là một cái thực đơn, không phải một kế hoạch. Bài này là THỨ TỰ — riêng cho kho này, và mở rộng ra là cho bất cứ ứng dụng Node một-dịch-vụ nào trên một cái VPS. Bốn trong sáu hạng mục đầu tiên là đi sửa một thứ mà khoá học này tìm ra bằng cách đọc mã.</p>

<h3>Giờ 1–2: bốn khiếm khuyết khoá này tìm ra</h3>
<pre><code>Đây không phải tính năng. Đây là những cái LỖI có tên và có số
dòng, mỗi cái sửa được trong vài phút.

1. healthcheck trong docker-compose.yml: /health → /health/live
   Bài 8.2. Hôm nay một cú đứng 20 giây của Postgres khởi động
   lại mọi container khoẻ mạnh. Một từ.

2. nginx.conf: chuyển tiếp và log $request_id
   Bài 3.3. Hai dòng. Hôm nay nginx có tính ra một cái id, không
   log cái của nó lẫn cái của Express, nên một lỗi 502 và cái lỗi
   backend gây ra nó không ghép lại được.

3. emit() trong logger.ts: đọc ngữ cảnh request
   Bài 3.2. Một dòng, cộng một file requestContext.ts 12 dòng.
   Cả 370 lời gọi logger đang có đều có thêm requestId.

4. docker-compose.yml: logging max-size/max-file cho cả 7 dịch vụ
   Bài 2.2. Hôm nay không có giới hạn nào ở đâu cả, bù lại bằng
   một cron hằng tuần cắt cụt những cái quá 200 MB — trên đúng
   cái đĩa chứa Postgres.

Mọi thứ dưới lằn ranh này là NĂNG LỰC MỚI. Mọi thứ trên nó là
SỬA CHỮA, và sửa chữa đi trước.</code></pre>

<h3>Ngày 1: nhìn một request từ đầu tới cuối</h3>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-lname">Kiểm cái id đến từ ngoài</span><span class="lz-lnote">Cái bẫy ở bài 3.1: <code>/^[A-Za-z0-9_-]{8,64}$/</code> hoặc tự sinh cái của mình. Chỉ mình độ dài là chưa đủ khi cái header do phía tấn công điều khiển được.</span></div>
  <div class="lz-layer"><span class="lz-lname">Trả requestId trong phần thân lỗi</span><span class="lz-lnote">Bài 7.4. Một người dùng trích dẫn &quot;mã V1StGXR8_Z5j&quot; biến một cuộc trò chuyện hỗ trợ thành một phép tra chính xác.</span></div>
  <div class="lz-layer"><span class="lz-lname">Một dòng log kết-thúc-request</span><span class="lz-lnote">Route, status, ms, requestId. Không phải mỗi tầng một dòng — phép tính lượng dữ liệu ở bài 2.5 là lý do.</span></div>
  <div class="lz-layer"><span class="lz-lname">Trace của người nghèo</span><span class="lz-lnote">Bài 6.5: một mảng <code>{name, ms}</code> trong ngữ cảnh, phát ra thành một trường. ~80 byte, bắt được ba trong năm hình dạng của chương 6, không cần collector.</span></div>
</div>

<h3>Tuần 1: chỉ số và một cảnh báo duy nhất đáng có</h3>
<pre><code>1. collectDefaultMetrics + middleware HTTP (bài 4.1, 5.5)
   ⚠️ req.route?.path, KHÔNG phải req.path — bài 4.4, không thì
   lưu lượng bot thêm chuỗi vĩnh viễn vào Prometheus của bạn.
   ⚠️ /metrics trói vào mạng nội bộ — bài 4.5.

2. Ô histogram lấy từ DỮ LIỆU CỦA BẠN, không lấy mặc định.
   Giờ bạn đã có một ngày log request có sẵn trường ms. Hãy tính
   p50/p95/p99 thật một lần rồi đặt biên quanh chúng. Bỏ qua bước
   này chính là cái sai số 69% ở bài 4.3.

3. Phép kiểm thời gian sống từ bên ngoài (bài 8.5).
   Một cron GitHub Actions, mười lăm phút một lần: HTTPS với tới
   được tên miền công khai, chứng chỉ còn 14+ ngày, một route API
   trả về không-404. Cái này phủ bốn tầng mà mọi phép kiểm nội bộ
   đều mù.

4. MỘT cảnh báo: trang không với tới được từ bên ngoài.
   Không phải ba. Một. Hãy cho nó định tuyến tới một thứ reo được,
   rồi xác nhận bằng cách kích hoạt nó một cách có chủ ý.</code></pre>

<h3>Tháng 1: đường ống và cảnh báo thứ hai</h3>
<pre><code>1. Đưa log rời khỏi cái máy (bài 2.3).
   Vector, nguồn docker_logs, tail cái FILE — kiến trúc A, vì cái
   đĩa là một bộ đệm có hàng chục gigabyte còn heap của bạn thì
   không (bài 1.5).
   ⚠️ Thu MỌI container, lọc lúc truy vấn — cái bẫy ở bài 2.3, nơi
   include_images giấu mất log nginx đúng lúc có 502.
   ⚠️ ĐỪNG gắn nhãn theo msg — 325 giá trị khác nhau, bài 2.4.

2. Giờ đã có xoay vòng và có thu log, hãy siết max-size xuống
   20m × 2. Hai ràng buộc thôi đánh nhau.

3. Một SLO, chọn cho trung thực (bài 9.3).
   99,5% cho một dự án một-VPS deploy-thủ-công là bảo vệ được.
   99,9% là đầy tham vọng. 99,99% là đồ trang trí.

4. Cảnh báo thứ hai: tốc độ đốt, hai cửa sổ (bài 9.3).
   Mọi ngưỡng trong đó đều suy ra từ cái SLO bạn vừa chọn, và đó
   là lý do việc chọn nó trước lại quan trọng.</code></pre>

<h3>Tháng 2–3: chiều sâu, theo thứ tự các khoảng trống hiện ra</h3>
<pre><code>· Sentry, chỉ 5xx (bài 7.1), với sendDefaultPii:false, một bản
  phát hành là git SHA (bài 7.4), và cái tag request_id. Hãy xác
  minh bằng cách kích một lỗi thật rồi ĐỌC cái sự kiện — thông
  điệp, URL, ngữ cảnh tự đặt, breadcrumb (bài 7.3).

· Ba mối nối giữa các công cụ (bài 10.3), theo thứ tự:
  id trong log → annotation của cảnh báo → trường dẫn xuất →
  exemplar. Phần lớn dự án làm exemplar trước và không bao giờ
  làm phần id, và đó là lý do exemplar của họ mở ra những trace
  không có log.

· Hai cái bảng theo dõi (bài 10.1): bốn ô cho lúc 3 giờ sáng,
  mười lăm ô cho việc điều tra, bố trí theo triệu chứng → tiến
  trình → phụ thuộc → ngữ cảnh.

· OpenTelemetry CHỈ khi một dịch vụ thứ hai do bạn viết bước vào
  đường request (bài 6.5). Container TTS vốn đã tồn tại; ngay khi
  một request đi xuyên qua nó, cái kích hoạt đã nổ.</code></pre>

<h3>ĐỪNG dựng cái gì, và vì sao</h3>
<pre><code>❌ Tự dựng Sentry / Loki / Tempo trên cái VPS này.
   Bài 7.5: ~1 GB RAM trên một cái máy vốn đã chạy bảy container,
   và lưu sự kiện trên đúng cái đĩa từng có sự cố đầy đĩa. Hệ
   thống theo dõi của bạn chết trong đúng cái sự cố lấp đầy đĩa
   của nó.

❌ Một chỉ số cho mỗi tính năng "để phòng".
   Bài 4.5. Mỗi chỉ số không dùng là một chuỗi, một cái ô không ai
   đọc, và một thứ trông đáng báo động trong lúc sự cố vì chẳng ai
   biết mức bình thường của nó.

❌ Nhiều hơn ba cảnh báo cấp gọi-dậy.
   Bài 9.4. Với một đội một người, cái thứ tư lấy mất sự chú ý
   dành cho ba cái đầu.

❌ Trace trước khi có correlation.
   Bài 6.5. Một cái trace mà không tìm được log của nó là một biểu
   đồ thác không kèm lời giải thích nào.</code></pre>

<h3>Thứ tự, mỗi bước một dòng</h3>
<pre><code>  giờ 1     sửa bốn khiếm khuyết
  ngày 1    một request, từ đầu tới cuối, trong log
  tuần 1    chỉ số, ô lấy từ dữ liệu của bạn, một cảnh báo
  tháng 1   thu log đi, chọn một SLO, cảnh báo thứ hai
  tháng 2   lỗi kèm bản phát hành, các mối nối giữa công cụ
  tháng 3   bảng theo dõi; trace chỉ khi có dịch vụ thứ hai

Mỗi giai đoạn đều HỮU ÍCH KHI ĐỨNG MỘT MÌNH. Đó mới là tính chất
quan trọng: một dự án quan sát bị bỏ dở ở tuần thứ 2 vẫn phải để
bạn khá hơn so với không bắt đầu, và thứ tự này bảo đảm điều đó.
Một dự án đi theo kiểu "collector → trace → bảng theo dõi → rồi
cuối cùng mới correlation" thì để lại cho bạn một đống hạ tầng và
không câu trả lời nào.</code></pre>

<div class="pitfall">
<p><strong>Bẫy — mọi hạng mục ở trên đều cạnh tranh với việc ship tính năng, và cách đặt vấn đề trung thực KHÔNG phải là &quot;chất lượng đấu với tốc độ&quot;.</strong> Bốn cái sửa ở giờ đầu tiên cộng lại tốn dưới hai tiếng và mỗi cái đều gỡ bỏ một cú hỏng CỤ THỂ đã từng xảy ra với kho này hoặc chỉ cách một cú nấc của Postgres. Đặt vấn đề đó thành một khoản đầu tư vào chất lượng là mời gọi nó thua cái tính năng kế tiếp, vĩnh viễn — và nó thua theo một cách rất cụ thể: cái việc ấy chỉ được ưu tiên <em>SAU</em> một sự cố, khi nó được làm dưới áp lực, làm ẩu, và chỉ làm cho đúng cái thứ vừa hỏng. <strong>Cách đặt vấn đề chính xác là: bài 3.5 đã đo được khác biệt là sáu bước và hai mươi lăm phút so với một truy vấn và bốn mươi giây, chỉ trên MỘT sự cố.</strong> Hai tiếng làm việc hoàn vốn ở sự cố thứ ba, và sẽ có một sự cố thứ ba.</p>
</div>

<h3>🧪 Thực hành (15–20 phút) — tổng hợp</h3>
<div class="callout ok"><ol>
<li>Với dịch vụ của chính bạn, viết việc giờ 1–2: sửa thứ tương đương bốn khiếm khuyết kho này tìm ra (ví dụ một health check trung thực, một chỗ import logger nơi đang không có).</li>
<li>Viết mục tiêu ngày-1 (nhìn một request từ đầu tới cuối với một correlation id) và mục tiêu tuần-1 (chỉ số + một cảnh báo đáng có — tỷ lệ lỗi người dùng thấy).</li>
<li>Liệt kê hai thứ CHƯA nên dựng, và vì sao (ví dụ tracing phân tán trước khi có nổi một dòng log tương quan).</li>
<li>Đặt cả kế hoạch theo thứ tự ưu tiên, mỗi bước một dòng, để nó vừa một tờ giấy nhớ.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn có một kế hoạch theo thứ tự, mỗi bước một dòng — giờ, ngày, tuần, tháng — và một danh sách "chưa vội" rõ ràng.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Thứ tự dựng</span><span class="v">Chuỗi trả công nhanh nhất: sửa khiếm khuyết → một request tương quan → chỉ số + một cảnh báo → đường ống.</span></div>
  <div class="kv"><span class="k">Cảnh báo duy nhất đáng có</span><span class="v">Tỷ lệ lỗi người dùng thấy — cảnh báo đáng có trước mọi cái khác.</span></div>
  <div class="kv"><span class="k">Danh sách chưa-vội</span><span class="v">Những thứ cố ý hoãn vì tiền đề của chúng chưa sẵn.</span></div>
  <div class="kv"><span class="k">Khoảng trống hiện theo thứ tự</span><span class="v">Chiều sâu được thêm ở nơi khoảng trống kế tiếp lộ ra, không phải khắp nơi cùng lúc.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Thứ tự thắng sự đầy đủ: sửa các khiếm khuyết đã tìm ra trước, rồi một request tương quan, rồi chỉ số và một cảnh báo.</li>
<li>Cảnh báo đầu tiên đáng có là tỷ lệ lỗi người dùng thấy; mọi thứ khác có thể chờ.</li>
<li>Giữ một danh sách "chưa vội" — tracing và bảng điệu đà trước khi có correlation là công cốc.</li>
<li>Thêm chiều sâu theo thứ tự các khoảng trống hiện ra, và giữ kế hoạch ngắn đủ để vừa một tờ giấy nhớ.</li>
</ul>

<h3>📚 Học sâu thêm</h3>
<div class="link-cards">
<a class="link-card dl" href="https://sre.google/workbook/implementing-slos/" target="_blank" rel="noopener">
  <span class="lc-ico">🎚️</span>
  <span class="lc-body"><span class="lc-title">Sách bài tập SRE của Google — triển khai SLO</span><span class="lc-sub">Bước tháng-1 chi tiết: chọn một SLI, đặt một mục tiêu bạn giữ được, và suy cảnh báo ra từ nó.</span></span>
</a>
<a class="link-card dl" href="https://opentelemetry.io/docs/concepts/observability-primer/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">OpenTelemetry — nhập môn quan sát</span><span class="lc-sub">Bản tổng quan trung lập với nhà cung cấp về đúng bốn trụ cột ấy, hữu ích khi bạn tới quyết định tháng-3 về việc có dùng trace hay không.</span></span>
</a>
</div>
</div>
`,
    },
    {
      title: '12.3 — Final exam|||12.3 — Bài thi cuối khoá',
      slug: 'obs-12-3-thi-cuoi-khoa',
      type: 'QUIZ',
      description: 'Mười câu trải mười hai chương. Mỗi đáp án là một con số đã đo hoặc một cơ chế cụ thể.',
      content: `<div class="ml-en"><span class="eyebrow">Chapter 12 · Final exam</span><h2>Ten questions across twelve chapters</h2><p class="lead">Twenty minutes. Every answer is a measured number or a named mechanism — nothing here is a matter of taste. Six of the ten describe a system that keeps working while telling you nothing, which is the recurring subject of this course.</p></div><div class="ml-vi"><span class="eyebrow">Chương 12 · Thi cuối khoá</span><h2>Mười câu trải mười hai chương</h2><p class="lead">Hai mươi phút. Mọi đáp án đều là một con số đã đo hoặc một cơ chế có tên — không có gì ở đây là chuyện gu thẩm mỹ. Sáu trong mười câu mô tả một hệ thống vẫn chạy trong khi chẳng nói cho bạn điều gì, và đó là chủ đề lặp lại của cả khoá học này.</p></div>`,
      quiz: {
        timeLimitSeconds: 1200,
        questions: [
          {
            question: 'In the Node 22 test, which step cost most when the 1,310 ns formatting cost and the pipe write were both counted?|||Trong phép đo Node 22, bước nào tốn nhất khi tính cả 1.310 ns định dạng và thao tác ghi qua pipe?',
            options: [
              'Writing to the pipe|||Ghi qua pipe',
              'Serialising the object with JSON.stringify|||Chuyển đối tượng sang JSON bằng JSON.stringify',
              'Checking the log level in emit()|||Kiểm tra mức log trong emit()',
              'Formatting the timestamp with new Date().toISOString()|||Định dạng timestamp bằng new Date().toISOString()',
            ],
            correctIndex: 0,
            points: 1,
            explanation: 'EN: The pipe write took about 4,985 ns per line. Timestamp formatting contributed about 740 ns within the formatting stage.|||VI: Ghi qua pipe mất khoảng 4.985 ns mỗi dòng. Định dạng timestamp chiếm khoảng 740 ns trong phần định dạng.',
          },
          {
            question: 'A slow reader leaves 47.8 MB queued in process.stdout. Which memory budget is under direct pressure?|||Bên đọc chậm khiến 47,8 MB chờ trong process.stdout. Giới hạn bộ nhớ nào chịu áp lực trực tiếp?',
            options: [
              'The Node app’s memory budget|||Giới hạn bộ nhớ của ứng dụng Node',
              'The shipper’s buffer budget|||Giới hạn bộ đệm của shipper',
              'The kernel’s pipe buffer alone|||Chỉ giới hạn bộ đệm pipe của kernel',
              'The log store’s indexing cache|||Bộ nhớ đệm lập chỉ mục của kho log',
            ],
            correctIndex: 0,
            points: 1,
            explanation: 'EN: The application’s RSS rose from 43 to 122 MB in the test. Ignoring writableNeedDrain lets writes accumulate in the producer.|||VI: RSS của ứng dụng tăng từ 43 lên 122 MB trong phép thử. Bỏ qua writableNeedDrain khiến dữ liệu tích lại ở bên ghi.',
          },
          {
            question: 'The app returns X-Request-ID but none of its logs include req.id. What change makes a full-text lookup possible?|||Ứng dụng trả X-Request-ID nhưng log thiếu req.id. Thay đổi nào giúp tìm toàn văn theo id đó?',
            options: [
              'Write req.id into the request’s log entries|||Ghi req.id vào các dòng log của request',
              'Increase the length of the generated id to reduce collisions|||Tăng độ dài id sinh ra để giảm khả năng trùng',
              'Index the response header name in Loki|||Lập chỉ mục tên header phản hồi trong Loki',
              'Reuse one id for all client retries|||Dùng chung id cho mọi lần thử lại của client',
            ],
            correctIndex: 0,
            points: 1,
            explanation: 'EN: The response header and log entry must carry the same value. Check the error handler as well as successful requests.|||VI: Header phản hồi và dòng log phải chứa cùng giá trị. Hãy kiểm tra cả bộ xử lý lỗi lẫn request thành công.',
          },
          {
            question: 'Mean latency is 47.6 ms, p50 is 18.3 ms and p99 is 1,098 ms. Which interpretation follows?|||Độ trễ trung bình là 47,6 ms, p50 là 18,3 ms và p99 là 1.098 ms. Cách hiểu nào phù hợp?',
            options: [
              'The mean hides a much slower tail|||Trung bình che khuất phần đuôi chậm hơn nhiều',
              'The mean gives the time that half of requests finish within|||Trung bình cho biết thời gian mà một nửa request hoàn tất trong đó',
              'The mean is the largest observed latency|||Trung bình là độ trễ lớn nhất đã đo',
              'The mean proves every request meets a 200 ms target|||Trung bình chứng minh mọi request đạt mục tiêu 200 ms',
            ],
            correctIndex: 0,
            points: 1,
            explanation: 'EN: The median describes the halfway point. The p99 value shows why a low mean can coexist with very slow requests.|||VI: Trung vị mô tả mốc giữa. Giá trị p99 cho thấy vì sao trung bình thấp vẫn có thể đi cùng những request rất chậm.',
          },
          {
            question: 'Adding userId expands one metric from 224 to 2,240,000 series. What happens if the shared Prometheus process runs out of memory and keeps restarting?|||Thêm userId làm một metric tăng từ 224 lên 2.240.000 series. Nếu tiến trình Prometheus dùng chung hết bộ nhớ và liên tục restart thì sao?',
            options: [
              'Scrapes for other metrics can also fail|||Scrape các metric khác cũng có thể thất bại',
              'Only the metric with the new label loses samples during restarts|||Chỉ metric có label mới mất mẫu khi restart',
              'The server automatically drops the userId label|||Server tự bỏ label userId',
              'Only query speed changes|||Chỉ tốc độ truy vấn thay đổi',
            ],
            correctIndex: 0,
            points: 1,
            explanation: 'EN: The series share memory and a scrape process. Replaying the write-ahead log can also consume memory during recovery.|||VI: Các series dùng chung bộ nhớ và tiến trình scrape. Phát lại write-ahead log cũng có thể tốn bộ nhớ khi phục hồi.',
          },
          {
            question: 'What did the four-core experiment show during 200 ms JavaScript stalls?|||Phép thử trên máy bốn lõi cho thấy gì khi JavaScript nghẽn 200 ms?',
            options: [
              'Host CPU near 24% and p99 loop lag near 201 ms|||CPU máy gần 24% và p99 độ trễ loop gần 201 ms',
              'Host CPU near 100% and p99 lag near 200 ms|||CPU toàn máy gần 100% và p99 gần 200 ms',
              'Host CPU near 24% and p99 lag near 1.1 ms|||CPU toàn máy gần 24% và p99 gần 1,1 ms',
              'Host CPU near 95% and p99 lag near 51 ms|||CPU toàn máy gần 95% và p99 gần 51 ms',
            ],
            correctIndex: 0,
            points: 1,
            explanation: 'EN: One busy core is about a quarter of the host. The 1.1 ms figure was the median lag, which hid the stalls.|||VI: Một lõi bận chiếm khoảng một phần tư công suất máy. Con số 1,1 ms là trung vị độ trễ nên che khuất các lần nghẽn.',
          },
          {
            question: 'heapUsed returns to 4 MB after GC but RSS stays at 140 MB. What can you conclude about a JavaScript heap leak?|||heapUsed về 4 MB sau GC nhưng RSS còn 140 MB. Có thể kết luận gì về rò rỉ heap JavaScript?',
            options: [
              'This snapshot alone cannot establish a leak|||Chỉ ảnh chụp này chưa đủ xác nhận rò rỉ',
              'The difference proves that 136 MB of objects remain reachable|||Chênh lệch chứng minh 136 MB đối tượng vẫn còn được tham chiếu',
              'The low heapUsed rules out future growth|||heapUsed thấp loại trừ khả năng tăng về sau',
              'Any RSS above heapUsed proves a leak|||RSS cao hơn heapUsed là bằng chứng rò rỉ',
            ],
            correctIndex: 0,
            points: 1,
            explanation: 'EN: RSS includes more than live JS objects. Watch the post-GC baseline under comparable load and inspect retaining paths if it rises.|||VI: RSS bao gồm cả phần ngoài đối tượng JS còn sống. Hãy theo dõi mức nền sau GC dưới tải tương đương và xem chuỗi tham chiếu nếu mức này tăng.',
          },
          {
            question: 'A standalone Docker container checks /health with SELECT 1. Postgres stalls for 20 seconds. What can you infer without knowing probe timing or retry settings?|||Container Docker độc lập kiểm tra /health bằng SELECT 1. Postgres nghẽn 20 giây. Có thể suy ra gì khi chưa biết lịch probe và số lần thử lại?',
            options: [
              'A probe may fail, but a restart is not implied|||Probe có thể thất bại nhưng chưa thể suy ra container sẽ restart',
              'Three probes must fail and Docker will restart the process immediately|||Ba probe chắc chắn thất bại và Docker sẽ restart tiến trình ngay',
              'Exactly one probe must fail|||Đúng một probe chắc chắn thất bại',
              'Docker automatically redirects all traffic|||Docker tự động chuyển hướng mọi lưu lượng',
            ],
            correctIndex: 0,
            points: 1,
            explanation: 'EN: Timing and timeout determine which checks fail. Docker health status alone does not restart a running container.|||VI: Lịch kiểm tra và timeout quyết định lần nào thất bại. Chỉ trạng thái health của Docker không tự restart container đang chạy.',
          },
          {
            question: 'With a fresh time-based 99.9% SLO budget for 30 days, how long does a total outage take to exhaust it?|||Với ngân sách SLO theo thời gian 99,9% còn nguyên cho 30 ngày, mất dịch vụ hoàn toàn bao lâu thì dùng hết?',
            options: [
              'About 43 minutes|||Khoảng 43 phút',
              'About a week|||Khoảng một tuần',
              'About 7 hours|||Khoảng 7 giờ',
              'About 4 minutes|||Khoảng 4 phút',
            ],
            correctIndex: 0,
            points: 1,
            explanation: 'EN: The allowed downtime is 30 × 24 × 60 × 0.001 = 43.2 minutes. A complete outage consumes one minute of that allowance per minute.|||VI: Thời gian gián đoạn cho phép là 30 × 24 × 60 × 0,001 = 43,2 phút. Mỗi phút mất dịch vụ hoàn toàn tiêu hết một phút ngân sách.',
          },
          {
            question: 'A team diagnoses failures using an HTTP status, a browser network trace, restart timing and a runtime test. What do the four checks share?|||Một nhóm chẩn đoán lỗi bằng mã HTTP, trace mạng trên trình duyệt, chu kỳ restart và phép thử lúc chạy. Bốn phép kiểm có điểm chung gì?',
            options: [
              'They observe actual system behaviour|||Chúng quan sát hành vi thực tế của hệ thống',
              'They verify the code by reviewing the deployment diff|||Chúng kiểm tra mã bằng cách đọc diff của lần triển khai',
              'They rely on alert thresholds|||Chúng dựa vào ngưỡng cảnh báo',
              'They require rolling back a release|||Chúng cần rollback bản phát hành',
            ],
            correctIndex: 0,
            points: 1,
            explanation: 'EN: Each check observes an outcome that a code review can miss. Turn the observation into a repeatable check for the next release.|||VI: Mỗi phép kiểm quan sát một kết quả mà khi đọc mã có thể bỏ sót. Hãy biến quan sát đó thành phép kiểm lặp lại được cho lần phát hành sau.',
          },
        ],
      },
    },
  ],
};
