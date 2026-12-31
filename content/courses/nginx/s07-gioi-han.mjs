import G07_1 from './giang/ngx-07-1.mjs';
import G07_2 from './giang/ngx-07-2.mjs';
import G07_3 from './giang/ngx-07-3.mjs';
import G07_4 from './giang/ngx-07-4.mjs';
import G07_5 from './giang/ngx-07-5.mjs';
const REF = '?ref=%2Fcourses%2Fnginx%2Flearn&reflabel=Nginx';

export default {
  title: 'Chapter 7 — Limits: rate, connections, and size|||Chương 7 — Giới hạn: tần suất, kết nối và kích thước',
  description: 'Nginx là chỗ duy nhất trong hệ thống nhìn thấy MỌI request trước khi có gì đắt đỏ xảy ra, nên nó là chỗ đúng để đặt giới hạn. Chương này đo từng cái: ba chế độ burst cho ra ba hành vi khác hẳn nhau, và một chỉ thị mà ai cũng tưởng là chống được đòn nhỏ giọt thì đo ra là KHÔNG.',
  lessons: [

    /* ─────────────────────────── 7.1 ─────────────────────────── */
    {
      title: '7.1 — limit_req: three burst modes, three different sites|||7.1 — limit_req: ba chế độ burst, ba cái site khác hẳn nhau',
      slug: 'nginx-7-1-limit-req',
      type: 'LESSON',
      description: 'Cùng một mức 2r/s, ba cách viết, và ba kết quả không giống nhau chút nào: một cách đá chín trên mười request, một cách cho qua cả mười nhưng bắt chờ 4,51 giây, một cách cho sáu cái đầu đi ngay (một theo mức cộng năm của burst) rồi đá phần còn lại. Bài này đo cả ba rồi chỉ ra cái nào hợp với cái gì.',
      content: `
${G07_1}
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.1</span>
<h2>limit_req: three burst modes, three different sites</h2>
<p class="lead">Rate limiting looks like one setting with a number in it. It is three settings, and the difference between them is the difference between a site that rejects a normal user and one that absorbs a burst without anyone noticing.</p>

<h3>Same rate, three spellings, ten rapid requests</h3>
<pre><code class="language-bash">limit_req_zone \$binary_remote_addr zone=cham:10m rate=2r/s;

location /a/ { limit_req zone=cham; }                    <span class="tok-comment"># no burst</span>
location /b/ { limit_req zone=cham burst=5; }            <span class="tok-comment"># burst, with queueing</span>
location /c/ { limit_req zone=cham burst=5 nodelay; }    <span class="tok-comment"># burst, no waiting</span></code></pre>
<div class="out">Ban 10 request lien tiep that nhanh:

A) khong burst    200 503 503 503 503 503 503 503 503 503
B) burst=5        200 200 200 200 200 200 200 200 200 200   (mat 4,51s)
C) burst=5 nodelay 200 200 200 200 200 200 503 503 503 503  (mat 0,04s)</div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">A</span><span class="lz-t">No burst is a leaky bucket with no bucket</span><span class="lz-d">The rate is 2 per second, so requests must arrive at least 500ms apart. Ten in a row means one is served and nine are refused. Almost no real client behaves this politely, which is why this form rejects legitimate users.</span></div>
  <div class="lz-step"><span class="lz-k">B</span><span class="lz-t">burst= holds them and releases at the rate</span><span class="lz-d">All ten succeeded, spread over 4.51 seconds — which is what 2 per second looks like. Nobody was refused; some people waited. That is a very different user experience from A, from one word of config.</span></div>
  <div class="lz-step"><span class="lz-k">C</span><span class="lz-t">nodelay serves the burst immediately, then refuses</span><span class="lz-d">SIX instant successes in 0.04 seconds — the one the rate allows plus the five of the burst — then <code>503</code>. The bucket still refills at 2 per second, so this absorbs a spike without delay and still holds the long-run average.</span></div>
  <div class="lz-step"><span class="lz-k">·</span><span class="lz-t">The average is identical in all three</span><span class="lz-d">Two requests per second, always. What changes is what happens to the eleventh request in a second — refused, delayed, or served from a bucket that has to refill.</span></div>
</div>
<div class="kv-grid">
  <div class="kv"><span class="k">nodelay is right for interactive traffic</span><span class="v">A page that fires six API calls on load should not have five of them queued behind a rate limiter. <code>burst=20 nodelay</code> lets a normal page load through untouched while still stopping a script running flat out.</span></div>
  <div class="kv"><span class="k">Queueing is right for expensive backends</span><span class="v">If each request costs the backend real work — a report, an image resize, an LLM call — delaying is better than refusing, because the client gets its answer and your backend is never asked to do more than it can. The cost is held connections, which is why it pairs with a sane <code>limit_conn</code>.</span></div>
  <div class="kv"><span class="k">No burst at all is almost always wrong</span><span class="v">Row A refused nine of ten requests from one ordinary client. The only place it fits is an endpoint where a second request within 500ms is definitionally abuse — a password reset email, an SMS send.</span></div>
  <div class="kv"><span class="k">delay=N is the middle setting nobody uses</span><span class="v"><code>burst=20 delay=5</code> serves the first five instantly and queues the next fifteen. It is the best of both for a page-load burst followed by a script, and it is worth reaching for once the simple forms are not fitting.</span></div>
</div>

<h3>The status code, and what the log says</h3>
<div class="out">mac dinh                     : 200 503 503 503
limit_req_status 429         : 200 200 429 429 429

error.log: limiting requests, excess: 0.990 by zone "cham", client: 127.0.0.1</div>
<div class="pitfall">
<p><strong>Trap — the default rejection status is <code>503</code>, which tells the client the wrong thing.</strong> <code>503 Service Unavailable</code> means "the server is having trouble" — monitoring counts it as an error, well-behaved clients back off as if you are down, and a CDN may treat it as an origin failure. What you meant is <code>429 Too Many Requests</code>: the server is fine, this client asked too often. Set <code>limit_req_status 429;</code> and <code>limit_conn_status 429;</code> in every config that limits anything. It costs one line, it makes your own error dashboards honest, and it lets clients implement the retry behaviour the status is designed to trigger. Adding a <code>Retry-After</code> header alongside it is the difference between a client retrying sensibly and a client retrying immediately forever.</p>
</div>
<pre><code class="language-bash">http {
  limit_req_zone \$binary_remote_addr zone=chung:10m rate=10r/s;
  limit_req_status  429;          <span class="tok-comment"># NOT 503</span>
  limit_conn_status 429;

  server {
    <span class="tok-comment"># Routes a human clicks: let a full page load through, block scripts</span>
    location /api/ {
      limit_req zone=chung burst=20 nodelay;
      add_header Retry-After 1 always;
      proxy_pass http://api;
    }

    <span class="tok-comment"># EXPENSIVE routes: queue rather than refuse</span>
    location /api/bao-cao {
      limit_req zone=chung burst=5;      <span class="tok-comment"># with waiting</span>
      proxy_pass http://api;
    }
  }
}</code></pre>

<h3>Reading the rate you set</h3>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-lname">rate=Nr/s is a refill rate, not a quota</span><span class="lz-lnote">Nginx implements a leaky bucket: the bucket drains at the rate and <code>burst</code> is its size. "10 requests per second" does not mean a counter reset each second — it means one token every 100ms.</span></div>
  <div class="lz-layer"><span class="lz-lname">rate=30r/m exists and is often what you want</span><span class="lz-lnote">For anything measured in requests per minute — sending an email, an expensive export — the minute form is clearer than converting to a fraction. Both are the same mechanism.</span></div>
  <div class="lz-layer"><span class="lz-lname">Two zones can apply to one location</span><span class="lz-lnote">A generous per-second limit plus a strict per-hour one, both listed in the same block, both enforced. That is how you allow a normal burst while still stopping a slow-and-steady scraper.</span></div>
  <div class="lz-layer"><span class="lz-lname">limit_req_log_level warn makes it visible</span><span class="lz-lnote">Rejections log at <code>error</code> by default, which buries them among real errors. Setting it to <code>warn</code>, or logging <code>\$limit_req_status</code> in the access log, lets you see how often the limit fires before a user tells you.</span></div>
</div>
<div class="note-ct">
<p><strong>How to pick the numbers.</strong> Do not start from a guess — look at your access log and count requests per IP per second at the 99th percentile of normal traffic. Set the rate somewhat above that and the burst to cover one page load. Then watch the rejection count for a week. A limit that never fires is not protecting anything, and a limit that fires on real users is worse than none, and the log tells you which one you have.</p>
</div>

<h3>🔬 Run it yourself</h3>
<p>Rate <code>2r/s</code> per IP in front of a STATIC FILE, three spellings on three ports, a script that fires N requests in a row or at once — then the <code>return</code> trap, <code>delay=</code>, and 429 — on nginx/1.24.0:</p>
<pre><code class="language-bash">pid       /srv/logs/nginx.pid;
error_log /srv/logs/error.log;
events {}
http {
  access_log off;
  root /srv/site;                                           <span class="tok-comment">  # tệp tĩnh: limit_req chạy ở pha preaccess, SAU return</span>
  limit_req_zone $binary_remote_addr zone=cham:10m rate=2r/s; <span class="tok-comment">  # 2 request/giây mỗi IP = 1 cái mỗi 500 ms</span>
  server { listen 8080; location / { limit_req zone=cham;                  } } <span class="tok-comment">  # A</span>
  server { listen 8081; location / { limit_req zone=cham burst=5;          } } <span class="tok-comment">  # B</span>
  server { listen 8082; location / { limit_req zone=cham burst=5 nodelay;  } } <span class="tok-comment">  # C</span>
  server { listen 8083; location / { limit_req zone=cham burst=1 nodelay; limit_req_status 429; } }
}</code></pre>
<pre><code class="language-bash"><span class="tok-comment"># ban.sh</span>
<span class="tok-comment">#!/bin/bash</span>
<span class="tok-comment"># ban.sh &lt;cổng&gt; &lt;số request&gt; [song] — bắn N request (lần lượt, hoặc "song" = cùng lúc), in mã trạng thái + tổng thời gian</span>
p=$1; n=$2; s=$(date +%s%N)
if [ "$3" = song ]; then for i in $(seq $n); do curl -s -o /dev/null -w '%{http_code}\\n' http://127.0.0.1:$p/ &amp; done | sort | uniq -c | awk '{printf "%s x %s   ", $1, $2}'; wait
else for i in $(seq $n); do curl -s -o /dev/null -w '%{http_code} ' http://127.0.0.1:$p/; done; fi
printf '(mat %s s)\\n' $(awk -v a=$s -v b=$(date +%s%N) 'BEGIN{printf "%.2f", (b-a)/1e9}')</code></pre>
<pre><code class="language-bash">pid       /srv/logs/ret.pid;
error_log /srv/logs/ret.log;
events {}
http {
  access_log off;
  limit_req_zone $binary_remote_addr zone=r2:10m rate=2r/s;
  server { listen 8089; location / { limit_req zone=r2; return 200 "ok\\n"; } }
}</code></pre>
<pre><code class="language-bash">pid       /srv/logs/delay.pid;
error_log /srv/logs/delay.log;
events {}
http {
  access_log off;
  root /srv/site;
  limit_req_zone $binary_remote_addr zone=d2:10m rate=2r/s;
  server { listen 8084; location / { limit_req zone=d2 burst=8 delay=3; } } <span class="tok-comment">  # 3 cái đầu của đợt dồn đi ngay, phần sau xếp hàng</span>
}</code></pre>
<pre><code class="language-bash"><span class="tok-comment"># tung.sh</span>
<span class="tok-comment">#!/bin/bash</span>
<span class="tok-comment"># tung.sh &lt;cổng&gt; &lt;số request&gt; — bắn N request CÙNG LÚC, in thời gian + mã của TỪNG cái (xếp theo thời gian)</span>
for i in $(seq $2); do curl -s -o /dev/null -w '%{time_total} %{http_code}\\n' http://127.0.0.1:$1/ &amp; done | sort -n | awk '{printf "  #%-2d %5.2f s  %s\\n", NR, $1, $2}'; wait</code></pre>
<div class="out">$ printf 'limit_req + return 200 : '; bash ban.sh 8089 10
limit_req + return 200 : 200 200 200 200 200 200 200 200 200 200 (mat 0.04 s)
$ printf 'A) khong burst      '; bash ban.sh 8080 10; sleep 3
A) khong burst      200 503 503 503 503 503 503 503 503 503 (mat 0.04 s)
$ printf 'B) burst=5          '; bash ban.sh 8081 10; sleep 3
B) burst=5          200 200 200 200 200 200 200 200 200 200 (mat 4.51 s)
$ printf 'C) burst=5 nodelay  '; bash ban.sh 8082 10; sleep 3
C) burst=5 nodelay  200 200 200 200 200 200 503 503 503 503 (mat 0.04 s)
$ printf 'B) burst=5, 10 CUNG LUC         '; bash ban.sh 8081 10 song; sleep 3
B) burst=5, 10 CUNG LUC         6 x 200   4 x 503   (mat 2.51 s)
$ printf 'C) burst=5 nodelay, 10 CUNG LUC '; bash ban.sh 8082 10 song; sleep 3
C) burst=5 nodelay, 10 CUNG LUC 6 x 200   4 x 503   (mat 0.01 s)
$ echo 'burst=8 delay=3, 10 CUNG LUC:'; bash tung.sh 8084 10
burst=8 delay=3, 10 CUNG LUC:
  #1   0.00 s  503
  #2   0.00 s  200
  #3   0.00 s  200
  #4   0.00 s  200
  #5   0.00 s  200
  #6   0.51 s  200
  #7   1.00 s  200
  #8   1.50 s  200
  #9   2.00 s  200
  #10  2.50 s  200
$ : &gt; /srv/logs/error.log; printf 'mac dinh           : '; bash ban.sh 8080 4; sleep 3
mac dinh           : 200 503 503 503 (mat 0.04 s)
$ printf 'limit_req_status 429: '; bash ban.sh 8083 5
limit_req_status 429: 200 200 429 429 429 (mat 0.02 s)
$ grep -m1 -o 'limiting requests.*zone "cham"' /srv/logs/error.log
limiting requests, excess: 0.990 by zone "cham"</div>
<p>⚠ The first line is the trap: <code>limit_req</code> in the same location as <code>return 200</code> limited NOTHING — 10 of 10 passed — because <code>return</code> answers in the rewrite phase, before the preaccess phase where <code>limit_req</code> runs. Test limits on a real file or a real <code>proxy_pass</code>. In a row: A 1×200 + 9×503; B all ten in 4.51 s; C six at once (1 + burst 5) then 503. At once, B and C both accepted 6 and refused 4 — B took 2.51 s, C 0.01 s. <code>burst=8 delay=3</code>: four answered at once, five released every 0.5 s up to 2.50 s, one refused.</p>
<h3>🔗 Related lessons in other courses</h3>
<a class="link-card lien-ket-cheo" href="/courses/ddos-protection/learn?lessonSlug=ddos-10-2-thuat-toan" target="_blank" rel="noopener"><span class="lc-ico">🛡️</span><span class="lc-body"><span class="lc-title">DDoS Protection · 10.2 — Algorithms: fixed window, sliding log, sliding window, token bucket, GCRA</span><span class="lc-sub">How the leaky bucket compares with the other rate-limit algorithms</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit" target="_blank" rel="noopener"><span class="lc-ico">🔌</span><span class="lc-body"><span class="lc-title">API Design · 5.3 — Rate limiting and quotas: token bucket, RateLimit headers, the proxy trap</span><span class="lc-sub">429, Retry-After and RateLimit headers seen from the API</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/ddos-protection/learn?lessonSlug=ddos-9-1-neu-da-hoc-nginx" target="_blank" rel="noopener"><span class="lc-ico">🛡️</span><span class="lc-body"><span class="lc-title">DDoS Protection · 9.1 — If you took the Nginx course: limit_req and limit_conn in one page</span><span class="lc-sub">This chapter condensed, from the defender's side</span></span></a>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k"><code>limit_req_zone</code></span><span class="v">Declares a shared-memory zone and the refill rate (e.g. <code>rate=2r/s</code>) a limit draws on.</span></div>
  <div class="kv"><span class="k"><code>limit_req</code></span><span class="v">Applies a named zone to a location; <code>burst</code> and <code>nodelay</code> change how a spike is handled.</span></div>
  <div class="kv"><span class="k"><code>burst=</code></span><span class="v">The bucket size — how many over-rate requests are queued instead of refused.</span></div>
  <div class="kv"><span class="k"><code>nodelay</code></span><span class="v">Serve the whole burst immediately, then refuse, instead of spacing it out.</span></div>
  <div class="kv"><span class="k"><code>delay=N</code></span><span class="v">Serve the first N of a burst instantly and queue the rest — the middle setting.</span></div>
  <div class="kv"><span class="k"><code>limit_req_status</code></span><span class="v">The code returned on rejection; set it to <code>429</code>, not the default <code>503</code>.</span></div>
</div>
<h3>📌 Summary</h3>
<ul><li>The rate is a leaky-bucket refill rate (one token every 1/rate seconds), not a per-second counter reset.</li><li>Same rate, three forms: no burst refuses almost everyone, <code>burst=</code> queues and delays, <code>burst nodelay</code> serves the spike then refuses.</li><li>The long-run average is identical in all three; only the handling of the over-rate request changes.</li><li>Use <code>nodelay</code> for interactive page loads, queueing for expensive backends, no burst almost never.</li><li>Default rejection is <code>503</code> (looks like an outage) — set <code>limit_req_status 429</code> and add <code>Retry-After</code>.</li></ul>

<h3>Learning sources for this lesson</h3>
<a class="link-card" href="https://nginx.org/en/docs/http/ngx_http_limit_req_module.html" target="_blank" rel="noopener"><span class="lc-ico">🚦</span><span class="lc-body"><span class="lc-title">nginx — the limit_req module</span><span class="lc-sub">nginx.org · burst, nodelay, delay and the leaky-bucket description</span></span></a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Status/429" target="_blank" rel="noopener"><span class="lc-ico">🛑</span><span class="lc-body"><span class="lc-title">MDN — 429 Too Many Requests</span><span class="lc-sub">developer.mozilla.org · Including Retry-After and what clients do with it</span></span></a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Leaky_bucket" target="_blank" rel="noopener"><span class="lc-ico">🪣</span><span class="lc-body"><span class="lc-title">Leaky bucket</span><span class="lc-sub">wikipedia.org · The algorithm behind all three rows above</span></span></a>
<a class="link-card" href="/courses/redis/learn${REF}"><span class="lc-ico">🧱</span><span class="lc-body"><span class="lc-title">CuongThai course — Redis</span><span class="lc-sub">Rate limiting in the application, and when the proxy is the wrong layer for it</span></span></a>
<a class="link-card codelab" href="/code-lab/tracks/nginx${REF}"><span class="lc-ico">🧪</span><span class="lc-body"><span class="lc-title">Code Lab — track "Nginx"</span><span class="lc-sub">Fire ten rapid requests at each of the three modes and reproduce all three rows</span></span></a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.1</span>
<h2>limit_req: ba chế độ burst, ba cái site khác hẳn nhau</h2>
<p class="lead">Giới hạn tần suất trông như MỘT thiết lập có một con số bên trong. Nó là BA thiết lập, và khác biệt giữa chúng là khác biệt giữa một site đá một người dùng bình thường ra và một site nuốt trọn một đợt dồn mà chẳng ai để ý.</p>

<h3>Cùng một mức, ba cách viết, mười request liên tiếp</h3>
<pre><code class="language-bash">limit_req_zone \$binary_remote_addr zone=cham:10m rate=2r/s;

location /a/ { limit_req zone=cham; }                    <span class="tok-comment"># không burst</span>
location /b/ { limit_req zone=cham burst=5; }            <span class="tok-comment"># burst, có xếp hàng</span>
location /c/ { limit_req zone=cham burst=5 nodelay; }    <span class="tok-comment"># burst, không chờ</span></code></pre>
<div class="out">Ban 10 request lien tiep that nhanh:

A) khong burst    200 503 503 503 503 503 503 503 503 503
B) burst=5        200 200 200 200 200 200 200 200 200 200   (mat 4,51s)
C) burst=5 nodelay 200 200 200 200 200 200 503 503 503 503  (mat 0,04s)</div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">A</span><span class="lz-t">Không burst là một cái xô rỉ mà KHÔNG có xô</span><span class="lz-d">Mức là 2 mỗi giây, nên request phải tới cách nhau ít nhất 500ms. Mười cái liên tiếp nghĩa là MỘT được phục vụ và CHÍN bị từ chối. Gần như không client thật nào lịch sự tới thế, và đó là lý do dạng này đá cả người dùng hợp lệ.</span></div>
  <div class="lz-step"><span class="lz-k">B</span><span class="lz-t">burst= GIỮ chúng lại rồi thả ra theo đúng mức</span><span class="lz-d">Cả mười đều thành công, trải trên 4,51 giây — đó chính là hình dáng của "2 mỗi giây". KHÔNG ai bị từ chối; một số người phải chờ. Đó là một trải nghiệm rất khác so với A, chỉ từ MỘT chữ trong cấu hình.</span></div>
  <div class="lz-step"><span class="lz-k">C</span><span class="lz-t">nodelay phục vụ cả đợt dồn NGAY, rồi mới từ chối</span><span class="lz-d">SÁU cú thành công tức thì trong 0,04 giây — một cái theo mức cộng năm cái của burst — rồi tới <code>503</code>. Cái xô vẫn được rót lại ở mức 2 mỗi giây, nên cách này nuốt được một cú dồn mà không bắt ai chờ và vẫn giữ được mức trung bình dài hạn.</span></div>
  <div class="lz-step"><span class="lz-k">·</span><span class="lz-t">Mức TRUNG BÌNH thì giống hệt nhau ở cả ba</span><span class="lz-d">Hai request mỗi giây, luôn luôn. Cái ĐỔI là chuyện gì xảy ra với request thứ mười một trong một giây — bị từ chối, bị bắt chờ, hay được phục vụ từ một cái xô rồi phải rót lại.</span></div>
</div>
<div class="kv-grid">
  <div class="kv"><span class="k">nodelay đúng cho lưu lượng TƯƠNG TÁC</span><span class="v">Một trang bắn sáu lời gọi API lúc nạp thì không nên có năm cái bị xếp hàng sau một bộ giới hạn. <code>burst=20 nodelay</code> cho một lượt nạp trang bình thường đi qua nguyên vẹn mà vẫn chặn được một script chạy hết ga.</span></div>
  <div class="kv"><span class="k">Xếp hàng đúng cho backend ĐẮT ĐỎ</span><span class="v">Nếu mỗi request tốn của backend công việc thật — một báo cáo, một lượt đổi cỡ ảnh, một lời gọi LLM — thì BẮT CHỜ tốt hơn TỪ CHỐI, vì client vẫn nhận được câu trả lời và backend không bao giờ bị bắt làm nhiều hơn sức nó. Cái giá là những kết nối bị giữ, và đó là lý do nó đi cặp với một <code>limit_conn</code> tỉnh táo.</span></div>
  <div class="kv"><span class="k">Không burst gì cả thì gần như luôn SAI</span><span class="v">Dòng A từ chối chín trên mười request của MỘT client bình thường. Chỗ duy nhất nó hợp là một điểm cuối mà request thứ hai trong vòng 500ms tự nó đã là lạm dụng — một cú gửi email đặt lại mật khẩu, một cú gửi SMS.</span></div>
  <div class="kv"><span class="k">delay=N là thiết lập ở GIỮA mà chẳng ai dùng</span><span class="v"><code>burst=20 delay=5</code> phục vụ năm cái đầu tức thì rồi xếp hàng mười lăm cái sau. Nó là cái tốt nhất của cả hai cho một đợt dồn lúc nạp trang rồi tới một con script, và nó đáng với tới khi hai dạng đơn giản kia không vừa.</span></div>
</div>

<h3>Mã trạng thái, và log nói gì</h3>
<div class="out">mac dinh                     : 200 503 503 503
limit_req_status 429         : 200 200 429 429 429

error.log: limiting requests, excess: 0.990 by zone "cham", client: 127.0.0.1</div>
<div class="pitfall">
<p><strong>Bẫy — mã từ chối MẶC ĐỊNH là <code>503</code>, và nó nói với client một điều SAI.</strong> <code>503 Service Unavailable</code> nghĩa là "máy chủ đang gặp trục trặc" — hệ giám sát đếm nó là LỖI, những client cư xử tử tế thì lùi lại như thể bạn đang chết, và một CDN có thể coi đó là máy gốc hỏng. Thứ bạn MUỐN nói là <code>429 Too Many Requests</code>: máy chủ vẫn ổn, chỉ là client này hỏi quá nhiều. Hãy đặt <code>limit_req_status 429;</code> và <code>limit_conn_status 429;</code> vào MỌI cấu hình có giới hạn bất cứ thứ gì. Nó tốn một dòng, nó làm bảng lỗi của chính bạn thật thà, và nó cho client cài đặt đúng cái hành vi thử-lại mà mã trạng thái ấy sinh ra để kích hoạt. Thêm một header <code>Retry-After</code> đi kèm là khác biệt giữa một client thử lại có ý thức và một client thử lại ngay lập tức mãi mãi.</p>
</div>
<pre><code class="language-bash">http {
  limit_req_zone \$binary_remote_addr zone=chung:10m rate=10r/s;
  limit_req_status  429;          <span class="tok-comment"># KHÔNG phải 503</span>
  limit_conn_status 429;

  server {
    <span class="tok-comment"># Tuyến người dùng bấm: cho cả trang nạp qua, chặn script</span>
    location /api/ {
      limit_req zone=chung burst=20 nodelay;
      add_header Retry-After 1 always;
      proxy_pass http://api;
    }

    <span class="tok-comment"># Tuyến ĐẮT: xếp hàng chứ đừng từ chối</span>
    location /api/bao-cao {
      limit_req zone=chung burst=5;      <span class="tok-comment"># có chờ</span>
      proxy_pass http://api;
    }
  }
}</code></pre>

<h3>Đọc cái mức mà bạn vừa đặt</h3>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-lname">rate=Nr/s là tốc độ RÓT LẠI, không phải một hạn ngạch</span><span class="lz-lnote">Nginx cài đặt một cái xô rỉ: cái xô rỉ ra theo tốc độ đó và <code>burst</code> là DUNG TÍCH của nó. "10 request mỗi giây" KHÔNG nghĩa là một cái đếm được đặt lại mỗi giây — nó nghĩa là một cái thẻ mỗi 100ms.</span></div>
  <div class="lz-layer"><span class="lz-lname">rate=30r/m có tồn tại và nó thường là thứ bạn muốn</span><span class="lz-lnote">Với bất cứ thứ gì đo theo request mỗi PHÚT — gửi một email, một lượt xuất dữ liệu đắt đỏ — thì dạng phút rõ ràng hơn là đi quy về một phân số. Cả hai đều là cùng một cơ chế.</span></div>
  <div class="lz-layer"><span class="lz-lname">HAI vùng có thể cùng áp cho MỘT location</span><span class="lz-lnote">Một giới hạn theo giây rộng rãi cộng một giới hạn theo giờ chặt chẽ, cùng liệt kê trong một khối, cùng được thi hành. Đó là cách bạn cho phép một đợt dồn bình thường mà vẫn chặn được một con bọ cào chậm-mà-đều.</span></div>
  <div class="lz-layer"><span class="lz-lname">limit_req_log_level warn làm nó HIỆN ra</span><span class="lz-lnote">Mặc định các lần từ chối ghi ở mức <code>error</code>, và như thế thì chúng chìm nghỉm giữa những lỗi thật. Đặt nó thành <code>warn</code>, hoặc ghi <code>\$limit_req_status</code> vào access log, cho bạn thấy cái giới hạn nổ bao nhiêu lần TRƯỚC khi có người dùng đi báo.</span></div>
</div>
<div class="note-ct">
<p><strong>Chọn con số thế nào.</strong> Đừng bắt đầu từ một phỏng đoán — hãy soi access log và đếm số request theo từng IP theo từng giây ở phân vị 99 của lưu lượng BÌNH THƯỜNG. Đặt mức cao hơn con số đó một chút và đặt burst đủ phủ MỘT lượt nạp trang. Rồi theo dõi số lần từ chối trong một tuần. Một giới hạn KHÔNG BAO GIỜ nổ thì chẳng bảo vệ cái gì, còn một giới hạn nổ vào người dùng thật thì tệ hơn là không có, và cái log nói cho bạn biết mình đang có cái nào.</p>
</div>

<h3>🔬 Tự chạy lại</h3>
<p>Mức <code>2r/s</code> mỗi IP đặt trước một TỆP TĨNH, ba cách viết trên ba cổng, một script bắn N request lần lượt hoặc cùng lúc — rồi cái bẫy <code>return</code>, <code>delay=</code>, và 429 — trên nginx/1.24.0:</p>
<pre><code class="language-bash">pid       /srv/logs/nginx.pid;
error_log /srv/logs/error.log;
events {}
http {
  access_log off;
  root /srv/site;                                           <span class="tok-comment">  # tệp tĩnh: limit_req chạy ở pha preaccess, SAU return</span>
  limit_req_zone $binary_remote_addr zone=cham:10m rate=2r/s; <span class="tok-comment">  # 2 request/giây mỗi IP = 1 cái mỗi 500 ms</span>
  server { listen 8080; location / { limit_req zone=cham;                  } } <span class="tok-comment">  # A</span>
  server { listen 8081; location / { limit_req zone=cham burst=5;          } } <span class="tok-comment">  # B</span>
  server { listen 8082; location / { limit_req zone=cham burst=5 nodelay;  } } <span class="tok-comment">  # C</span>
  server { listen 8083; location / { limit_req zone=cham burst=1 nodelay; limit_req_status 429; } }
}</code></pre>
<pre><code class="language-bash"><span class="tok-comment"># ban.sh</span>
<span class="tok-comment">#!/bin/bash</span>
<span class="tok-comment"># ban.sh &lt;cổng&gt; &lt;số request&gt; [song] — bắn N request (lần lượt, hoặc "song" = cùng lúc), in mã trạng thái + tổng thời gian</span>
p=$1; n=$2; s=$(date +%s%N)
if [ "$3" = song ]; then for i in $(seq $n); do curl -s -o /dev/null -w '%{http_code}\\n' http://127.0.0.1:$p/ &amp; done | sort | uniq -c | awk '{printf "%s x %s   ", $1, $2}'; wait
else for i in $(seq $n); do curl -s -o /dev/null -w '%{http_code} ' http://127.0.0.1:$p/; done; fi
printf '(mat %s s)\\n' $(awk -v a=$s -v b=$(date +%s%N) 'BEGIN{printf "%.2f", (b-a)/1e9}')</code></pre>
<pre><code class="language-bash">pid       /srv/logs/ret.pid;
error_log /srv/logs/ret.log;
events {}
http {
  access_log off;
  limit_req_zone $binary_remote_addr zone=r2:10m rate=2r/s;
  server { listen 8089; location / { limit_req zone=r2; return 200 "ok\\n"; } }
}</code></pre>
<pre><code class="language-bash">pid       /srv/logs/delay.pid;
error_log /srv/logs/delay.log;
events {}
http {
  access_log off;
  root /srv/site;
  limit_req_zone $binary_remote_addr zone=d2:10m rate=2r/s;
  server { listen 8084; location / { limit_req zone=d2 burst=8 delay=3; } } <span class="tok-comment">  # 3 cái đầu của đợt dồn đi ngay, phần sau xếp hàng</span>
}</code></pre>
<pre><code class="language-bash"><span class="tok-comment"># tung.sh</span>
<span class="tok-comment">#!/bin/bash</span>
<span class="tok-comment"># tung.sh &lt;cổng&gt; &lt;số request&gt; — bắn N request CÙNG LÚC, in thời gian + mã của TỪNG cái (xếp theo thời gian)</span>
for i in $(seq $2); do curl -s -o /dev/null -w '%{time_total} %{http_code}\\n' http://127.0.0.1:$1/ &amp; done | sort -n | awk '{printf "  #%-2d %5.2f s  %s\\n", NR, $1, $2}'; wait</code></pre>
<div class="out">$ printf 'limit_req + return 200 : '; bash ban.sh 8089 10
limit_req + return 200 : 200 200 200 200 200 200 200 200 200 200 (mat 0.04 s)
$ printf 'A) khong burst      '; bash ban.sh 8080 10; sleep 3
A) khong burst      200 503 503 503 503 503 503 503 503 503 (mat 0.04 s)
$ printf 'B) burst=5          '; bash ban.sh 8081 10; sleep 3
B) burst=5          200 200 200 200 200 200 200 200 200 200 (mat 4.51 s)
$ printf 'C) burst=5 nodelay  '; bash ban.sh 8082 10; sleep 3
C) burst=5 nodelay  200 200 200 200 200 200 503 503 503 503 (mat 0.04 s)
$ printf 'B) burst=5, 10 CUNG LUC         '; bash ban.sh 8081 10 song; sleep 3
B) burst=5, 10 CUNG LUC         6 x 200   4 x 503   (mat 2.51 s)
$ printf 'C) burst=5 nodelay, 10 CUNG LUC '; bash ban.sh 8082 10 song; sleep 3
C) burst=5 nodelay, 10 CUNG LUC 6 x 200   4 x 503   (mat 0.01 s)
$ echo 'burst=8 delay=3, 10 CUNG LUC:'; bash tung.sh 8084 10
burst=8 delay=3, 10 CUNG LUC:
  #1   0.00 s  503
  #2   0.00 s  200
  #3   0.00 s  200
  #4   0.00 s  200
  #5   0.00 s  200
  #6   0.51 s  200
  #7   1.00 s  200
  #8   1.50 s  200
  #9   2.00 s  200
  #10  2.50 s  200
$ : &gt; /srv/logs/error.log; printf 'mac dinh           : '; bash ban.sh 8080 4; sleep 3
mac dinh           : 200 503 503 503 (mat 0.04 s)
$ printf 'limit_req_status 429: '; bash ban.sh 8083 5
limit_req_status 429: 200 200 429 429 429 (mat 0.02 s)
$ grep -m1 -o 'limiting requests.*zone "cham"' /srv/logs/error.log
limiting requests, excess: 0.990 by zone "cham"</div>
<p>⚠ Dòng đầu là cái bẫy: <code>limit_req</code> đặt cùng location với <code>return 200</code> KHÔNG giới hạn gì cả — 10 trên 10 qua — vì <code>return</code> trả lời ở pha rewrite, trước pha preaccess nơi <code>limit_req</code> chạy. Hãy thử giới hạn trên một tệp thật hoặc một <code>proxy_pass</code> thật. Lần lượt: A 1×200 + 9×503; B cả mười trong 4,51 s; C sáu cái tức thì (1 + burst 5) rồi 503. Cùng lúc, B và C đều nhận 6 từ chối 4 — B mất 2,51 s, C 0,01 s. <code>burst=8 delay=3</code>: bốn cái trả lời ngay, năm cái nhả ra mỗi 0,5 s tới 2,50 s, một cái bị từ chối.</p>
<h3>🔗 Bài liên quan ở khoá khác</h3>
<a class="link-card lien-ket-cheo" href="/courses/ddos-protection/learn?lessonSlug=ddos-10-2-thuat-toan" target="_blank" rel="noopener"><span class="lc-ico">🛡️</span><span class="lc-body"><span class="lc-title">DDoS Protection · 10.2 — Thuật toán: cửa sổ cố định, nhật ký trượt, cửa sổ trượt, token bucket, GCRA</span><span class="lc-sub">Cái xô rỉ so với các thuật toán giới hạn tần suất khác</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit" target="_blank" rel="noopener"><span class="lc-ico">🔌</span><span class="lc-body"><span class="lc-title">API Design · 5.3 — Giới hạn tần suất và hạn mức: xô token, header RateLimit, bẫy proxy</span><span class="lc-sub">429, Retry-After và header RateLimit nhìn từ phía API</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/ddos-protection/learn?lessonSlug=ddos-9-1-neu-da-hoc-nginx" target="_blank" rel="noopener"><span class="lc-ico">🛡️</span><span class="lc-body"><span class="lc-title">DDoS Protection · 9.1 — Nếu đã học khoá Nginx: limit_req và limit_conn trong một trang</span><span class="lc-sub">Cả chương này gói lại, nhìn từ phía người phòng thủ</span></span></a>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k"><code>limit_req_zone</code></span><span class="v">Khai một vùng bộ nhớ chung và tốc độ rót lại (vd <code>rate=2r/s</code>) mà giới hạn rút từ đó.</span></div>
  <div class="kv"><span class="k"><code>limit_req</code></span><span class="v">Áp một vùng đã đặt tên vào một location; <code>burst</code> và <code>nodelay</code> đổi cách xử lý một đợt dồn.</span></div>
  <div class="kv"><span class="k"><code>burst=</code></span><span class="v">Dung tích cái xô — bao nhiêu request vượt mức được xếp hàng thay vì bị từ chối.</span></div>
  <div class="kv"><span class="k"><code>nodelay</code></span><span class="v">Phục vụ cả đợt dồn ngay lập tức rồi mới từ chối, thay vì giãn ra.</span></div>
  <div class="kv"><span class="k"><code>delay=N</code></span><span class="v">Phục vụ N cái đầu của đợt dồn tức thì rồi xếp hàng phần còn lại — thiết lập ở giữa.</span></div>
  <div class="kv"><span class="k"><code>limit_req_status</code></span><span class="v">Mã trả về khi từ chối; đặt <code>429</code> chứ không để mặc định <code>503</code>.</span></div>
</div>
<h3>📌 Tóm tắt</h3>
<ul><li>Mức là tốc độ rót lại kiểu xô rỉ (một thẻ mỗi 1/rate giây), không phải một bộ đếm đặt lại mỗi giây.</li><li>Cùng một mức, ba dạng: không burst từ chối gần hết, <code>burst=</code> xếp hàng và bắt chờ, <code>burst nodelay</code> phục vụ đợt dồn rồi từ chối.</li><li>Mức trung bình dài hạn giống hệt ở cả ba; chỉ cách xử lý request vượt mức là khác.</li><li>Dùng <code>nodelay</code> cho lượt nạp trang tương tác, xếp hàng cho backend đắt đỏ, không burst gần như không bao giờ.</li><li>Mặc định từ chối là <code>503</code> (trông như sự cố) — đặt <code>limit_req_status 429</code> và thêm <code>Retry-After</code>.</li></ul>

<h3>Nguồn học cho bài này</h3>
<a class="link-card" href="https://nginx.org/en/docs/http/ngx_http_limit_req_module.html" target="_blank" rel="noopener"><span class="lc-ico">🚦</span><span class="lc-body"><span class="lc-title">nginx — module limit_req</span><span class="lc-sub">nginx.org · burst, nodelay, delay và phần mô tả cái xô rỉ</span></span></a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Status/429" target="_blank" rel="noopener"><span class="lc-ico">🛑</span><span class="lc-body"><span class="lc-title">MDN — 429 Too Many Requests</span><span class="lc-sub">developer.mozilla.org · Kèm Retry-After và client làm gì với nó</span></span></a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Leaky_bucket" target="_blank" rel="noopener"><span class="lc-ico">🪣</span><span class="lc-body"><span class="lc-title">Leaky bucket</span><span class="lc-sub">wikipedia.org · Thuật toán đứng sau cả ba dòng ở trên</span></span></a>
<a class="link-card" href="/courses/redis/learn${REF}"><span class="lc-ico">🧱</span><span class="lc-body"><span class="lc-title">Khoá CuongThai — Redis</span><span class="lc-sub">Giới hạn tần suất trong ứng dụng, và khi nào proxy là SAI tầng cho việc đó</span></span></a>
<a class="link-card codelab" href="/code-lab/tracks/nginx${REF}"><span class="lc-ico">🧪</span><span class="lc-body"><span class="lc-title">Code Lab — chặng "Nginx"</span><span class="lc-sub">Bắn mười request nhanh vào từng chế độ trong ba chế độ và dựng lại đủ ba dòng</span></span></a>
</div>
`,
    },

    /* ─────────────────────────── 7.2 ─────────────────────────── */
    {
      title: '7.2 — What to key the limit on, and the key that can be forged|||7.2 — Khoá giới hạn theo cái gì, và cái khoá giả mạo được',
      slug: 'nginx-7-2-khoa-gioi-han',
      type: 'LESSON',
      description: 'Ba phép đo cho thấy hai cách khoá phổ biến nhất đều SAI theo hai hướng ngược nhau: khoá theo địa chỉ TCP thì năm người dùng sau một proxy dùng chung một hạn mức, còn khoá theo X-Forwarded-For thì kẻ tấn công đổi header mỗi request và đi qua tám trên tám lần.',
      content: `
${G07_2}
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.2</span>
<h2>What to key the limit on, and the key that can be forged</h2>
<p class="lead">A rate limit is a counter and a key. Lesson 7.1 was about the counter. The key is where limits actually fail, and both of the obvious choices fail — in opposite directions, measurably.</p>

<h3>Three measurements, one config each</h3>
<div class="out">A) limit_req_zone $binary_remote_addr ...
   Nam "nguoi dung" khac nhau, tat ca den qua CUNG mot proxy:
     1:200  2:200  3:200  4:429  5:429
     ^ ba nguoi cuoi bi chan vi ho DUNG CHUNG mot khoa

B) limit_req_zone $ip_that ...   (lay tu X-Forwarded-For qua map)
   Cung nam nguoi do:
     1:200  2:200  3:200  4:200  5:200
     ^ ai cung qua — moi nguoi mot khoa rieng. Dung nhu y muon.

C) Cung cau hinh B, nhung mot ke tan cong TU DOI X-Forwarded-For:
     200 200 200 200 200 200 200 200
     ^ TAM tren TAM. Gioi han bi vo hieu HOAN TOAN.</div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">$binary_remote_addr is the TCP peer, and it cannot be forged</span><span class="lz-d">That makes it the correct key at the edge. It is also four bytes instead of a variable-length string, which is why it exists — <code>\$remote_addr</code> would work identically and use more zone memory for nothing.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Behind a proxy it becomes the proxy's address</span><span class="lz-d">Row A. Every user of a corporate network, a mobile carrier NAT, or your own CDN arrives with the same value, so they share one bucket and the busiest of them exhausts it for everyone else. This is the failure that looks like "our rate limit is too strict" and is actually the wrong key.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Reading X-Forwarded-For directly is worse</span><span class="lz-d">Row C. The header is client input (Lesson 3.2), so an attacker changes it per request and every request gets a fresh bucket. The limit is not weakened — it is gone, and the config still looks like it has one.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">The answer is to fix $remote_addr itself</span><span class="lz-d"><code>set_real_ip_from</code> with the addresses of proxies you actually operate, plus <code>real_ip_header X-Forwarded-For</code>. Nginx then rewrites <code>\$remote_addr</code> to the real client, so <code>\$binary_remote_addr</code> is both correct and unforgeable — and every limit keyed on it is too.</span></div>
</div>
<pre><code class="language-bash"><span class="tok-comment"># RIGHT: fix $remote_addr itself, then key on it</span>
set_real_ip_from 10.0.0.0/8;          <span class="tok-comment"># ONLY the proxies YOU operate</span>
set_real_ip_from 172.16.0.0/12;
real_ip_header   X-Forwarded-For;
real_ip_recursive on;

limit_req_zone \$binary_remote_addr zone=theo-ip:10m rate=10r/s;

<span class="tok-comment"># WRONG: reading the header directly (line C above — forgeable)</span>
<span class="tok-comment"># map $http_x_forwarded_for $ip_that { ... }</span>
<span class="tok-comment"># limit_req_zone $ip_that zone=... </span></code></pre>
<div class="callout warn">
<p><strong>And <code>set_real_ip_from</code> must list only proxies you control.</strong> Lesson 3.2 measured what happens when it is too wide: a forged <code>X-Forwarded-For</code> from an address inside the trusted range rewrote <code>\$remote_addr</code> to whatever the client claimed. That puts you back in row C with extra steps. The list should contain the specific addresses or ranges of your CDN and your own load balancers, and nothing else — never <code>0.0.0.0/0</code>, and never a whole private range because "it is internal anyway".</p>
</div>

<h3>Other keys, and when they are the right one</h3>
<div class="out">D) limit_req_zone $uri ...   — moi DUONG DAN mot han muc rieng
     /uri/a x4: 200 200 200 429
     /uri/b x4: 200 200 200 429
     ^ hai duong dan KHONG dung chung han muc</div>
<div class="kv-grid">
  <div class="kv"><span class="k">Key on the API key or user ID for authenticated APIs</span><span class="v"><code>limit_req_zone \$http_x_api_key zone=...</code> gives each customer their own quota regardless of where they connect from. It is only sound if the key is validated somewhere — an unvalidated header is row C again, with a different header name.</span></div>
  <div class="kv"><span class="k">Key on $uri to protect one expensive endpoint from itself</span><span class="v">Row D. Useful when the thing you are protecting is a backend resource rather than a user — a search index, a report generator — and you want a global ceiling on it no matter who asks.</span></div>
  <div class="kv"><span class="k">Key on a subnet to blunt a distributed source</span><span class="v"><code>map \$remote_addr \$mang { "~^(?&lt;a&gt;\\\\d+\\\\.\\\\d+\\\\.\\\\d+)\\\\." \$a; }</code> keys a /24 together. It catches a cloud range hammering you from many addresses, at the cost of grouping genuinely unrelated users on the same subnet.</span></div>
  <div class="kv"><span class="k">An empty key disables the limit for that request</span><span class="v">If the variable evaluates to empty, the limit does not apply. That is the idiom for exempting traffic — <code>map \$http_x_api_key \$gioi_han { default \$binary_remote_addr; "khoa-noi-bo" ""; }</code> — and it is also a way to accidentally exempt everyone if the variable is usually empty.</span></div>
</div>

<h3>Sizing the zone</h3>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-lname">10m holds roughly 160,000 IPv4 keys</span><span class="lz-lnote">Each entry is about 64 bytes on 64-bit. That is plenty for most sites, and cheap enough that guessing high costs nothing — the zone is allocated once at startup, not per request.</span></div>
  <div class="lz-layer"><span class="lz-lname">A full zone evicts old entries and logs it</span><span class="lz-lnote">When there is no room, Nginx removes the least recently used entries; if it cannot, the request is rejected and the error log says so. Seeing that message means the zone is undersized, not that you are under attack.</span></div>
  <div class="lz-layer"><span class="lz-lname">The zone is shared across workers</span><span class="lz-lnote">Which is what makes the limit a real limit — a per-worker counter with four workers would be a limit four times looser than the number you wrote. This is the same shared-memory mechanism as <code>ssl_session_cache</code> and <code>proxy_cache</code>'s keys zone.</span></div>
  <div class="lz-layer"><span class="lz-lname">It is per server, not per cluster</span><span class="lz-lnote">Three Nginx instances behind a load balancer enforce three independent limits, so the effective rate is three times what you configured. If that matters, the limit belongs in a shared store — which is the Redis pattern, not this one.</span></div>
</div>
<div class="pitfall">
<p><strong>Trap — a rate limit whose key an attacker can choose is not a rate limit, and it is worse than none, because it looks like protection in the config review.</strong> The three rows above are the whole argument: the same directive with three different keys gave correct behaviour, over-strict behaviour, and no behaviour at all. Before trusting any limit, ask one question about its key — <em>can the client change this value?</em> If the answer is yes and there is no validation behind it, the limit is decorative. Test it the way row C was tested: send eight requests that would exceed the limit, varying only the thing the key is derived from, and count how many get through.</p>
</div>
<div class="note-ct">
<p><strong>The order to set this up in.</strong> First get <code>\$remote_addr</code> right — <code>real_ip</code> configured with your actual proxy addresses, verified by logging it and checking a request from a known client shows the right value. Only then add limits keyed on it. Doing it the other way round produces a config that enforces something, just not what you intended, and the measurements in this lesson are how you find out which.</p>
</div>

<h3>🔬 Run it yourself</h3>
<p>Rate <code>1r/m</code>, <code>burst=2 nodelay</code> (so each key gets three), five "users" with different X-Forwarded-For all through one address, an attacker rotating the header, <code>real_ip</code> trusting one proxy, <code>$uri</code>, an empty key, and <code>real_ip_recursive</code> — on nginx/1.24.0:</p>
<pre><code class="language-bash">pid       /srv/logs/nginx.pid;
error_log /srv/logs/error.log;
events {}
http {
  access_log off;
  root /srv/site;
  limit_req_status 429;
  map $http_x_forwarded_for $ip_that { "" $remote_addr; ~^(?&lt;dau&gt;[^,\\s]+) $dau; } <span class="tok-comment">  # phần tử ĐẦU của X-Forwarded-For</span>
  limit_req_zone $binary_remote_addr zone=theo_ip:10m  rate=1r/m;
  limit_req_zone $ip_that            zone=theo_xff:10m rate=1r/m;
  limit_req_zone $binary_remote_addr zone=theo_ip2:10m rate=1r/m; <span class="tok-comment">  # cùng khoá với A, vùng riêng cho phép đo E</span>
  limit_req_zone $uri                zone=theo_uri:10m rate=1r/m;
  server { listen 8080; location / { limit_req zone=theo_ip  burst=2 nodelay; } }                <span class="tok-comment">  # A</span>
  server { listen 8081; location / { limit_req zone=theo_xff burst=2 nodelay; } }                <span class="tok-comment">  # B, C</span>
  server { listen 8082; set_real_ip_from 10.9.9.9; real_ip_header X-Forwarded-For;               <span class="tok-comment">  # E: chỉ tin proxy 10.9.9.9</span>
           location / { limit_req zone=theo_ip2 burst=2 nodelay; } }
  server { listen 8083; location / { limit_req zone=theo_uri burst=2 nodelay; } }                <span class="tok-comment">  # D</span>
}</code></pre>
<pre><code class="language-bash"><span class="tok-comment"># nam-nguoi.sh</span>
<span class="tok-comment">#!/bin/bash</span>
<span class="tok-comment"># nam-nguoi.sh &lt;cổng&gt; — 5 "người dùng" khác nhau (X-Forwarded-For 203.0.113.1..5), mỗi người MỘT request, đều đi qua cùng máy 127.0.0.1</span>
for i in 1 2 3 4 5; do printf '%s:%s  ' $i $(curl -s -o /dev/null -w '%{http_code}' -H "X-Forwarded-For: 203.0.113.$i" http://127.0.0.1:$1/); done; echo</code></pre>
<pre><code class="language-bash">pid       /srv/logs/them.pid;
error_log /srv/logs/them.log;
events {}
http {
  access_log off;
  root /srv/site;
  limit_req_status 429;
  map $http_x_api_key $gioi_han { default $binary_remote_addr; "khoa-noi-bo" ""; } <span class="tok-comment">  # khoá RỖNG ⇒ không giới hạn</span>
  limit_req_zone $gioi_han           zone=mien:10m rate=1r/m;
  limit_req_zone $binary_remote_addr zone=tin:10m  rate=1r/m;
  server { listen 8084; location / { limit_req zone=mien burst=2 nodelay; } }                   <span class="tok-comment">  # F: miễn trừ bằng khoá rỗng</span>
  server { listen 8085; set_real_ip_from 127.0.0.1; real_ip_header X-Forwarded-For; real_ip_recursive on; <span class="tok-comment">  # G: proxy tin cậy = 127.0.0.1</span>
           location / { limit_req zone=tin burst=2 nodelay; } }
}</code></pre>
<div class="out">$ printf 'A) khoa $binary_remote_addr : '; bash nam-nguoi.sh 8080
A) khoa $binary_remote_addr : 1:200  2:200  3:200  4:429  5:429  
$ printf 'B) khoa $ip_that (tu XFF)   : '; bash nam-nguoi.sh 8081
B) khoa $ip_that (tu XFF)   : 1:200  2:200  3:200  4:200  5:200  
$ printf 'C) B + ke tan cong DOI XFF  : '; for i in $(seq 8); do printf '%s ' $(curl -s -o /dev/null -w '%{http_code}' -H "X-Forwarded-For: 198.51.100.$RANDOM" http://127.0.0.1:8081/); done; echo
C) B + ke tan cong DOI XFF  : 200 200 200 200 200 200 200 200 
$ printf 'E) real_ip, chi tin proxy 10.9.9.9, ke tan cong doi XFF: '; for i in $(seq 5); do printf '%s ' $(curl -s -o /dev/null -w '%{http_code}' -H "X-Forwarded-For: 198.51.100.$i" http://127.0.0.1:8082/); done; echo
E) real_ip, chi tin proxy 10.9.9.9, ke tan cong doi XFF: 200 200 200 429 429 
$ for u in a b; do printf '/uri/%s x4: ' $u; for i in 1 2 3 4; do printf '%s ' $(curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:8083/uri/$u); done; echo; done
/uri/a x4: 200 200 200 429 
/uri/b x4: 200 200 200 429 
$ printf 'F) khong header         : '; for i in $(seq 5); do printf '%s ' $(curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:8084/); done; echo
F) khong header         : 200 200 200 429 429 
$ printf 'F) X-Api-Key: khoa-noi-bo: '; for i in $(seq 5); do printf '%s ' $(curl -s -o /dev/null -w '%{http_code}' -H 'X-Api-Key: khoa-noi-bo' http://127.0.0.1:8084/); done; echo
F) X-Api-Key: khoa-noi-bo: 200 200 200 200 200 
$ printf 'G) gia mao dau XFF, proxy noi IP that vao cuoi: '; for i in $(seq 5); do printf '%s ' $(curl -s -o /dev/null -w '%{http_code}' -H "X-Forwarded-For: 198.51.100.$i, 203.0.113.7" http://127.0.0.1:8085/); done; echo
G) gia mao dau XFF, proxy noi IP that vao cuoi: 200 200 200 429 429 
$ grep -m1 'zone "tin"' /srv/logs/them.log | grep -oE 'limiting.*zone "tin", client: [0-9.]+'
limiting requests, excess: 3.000 by zone "tin", client: 203.0.113.7</div>
<p>A: users 4 and 5 shared the address and got 429. B: five of five. C: the rotating attacker, eight of eight. E: trusting only <code>10.9.9.9</code>, a request from elsewhere has its header ignored — three, then 429. D: each path its own quota. F: with the internal API key the map returns an EMPTY key and nothing is limited. G: through a trusted proxy with a forged head of the header, <code>real_ip_recursive on</code> reads from the right — three, then 429, and the log names the real client <code>203.0.113.7</code>.</p>
<h3>🔗 Related lessons in other courses</h3>
<a class="link-card lien-ket-cheo" href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit" target="_blank" rel="noopener"><span class="lc-ico">🔌</span><span class="lc-body"><span class="lc-title">API Design · 5.3 — Rate limiting and quotas: token bucket, RateLimit headers, the proxy trap</span><span class="lc-sub">The same key problem from the API side</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/redis/learn?lessonSlug=rd-3-5-gioi-han-tan-suat" target="_blank" rel="noopener"><span class="lc-ico">🟥</span><span class="lc-body"><span class="lc-title">Redis · 3.5 — Rate limiting, four ways</span><span class="lc-sub">When the limit must hold across a whole cluster</span></span></a>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Rate-limit key</span><span class="v">The value a limit counts per; everything depends on whether the client can choose it.</span></div>
  <div class="kv"><span class="k"><code>\$binary_remote_addr</code></span><span class="v">The TCP peer address — compact and unforgeable, the correct key at the edge.</span></div>
  <div class="kv"><span class="k"><code>X-Forwarded-For</code></span><span class="v">A client-supplied header; keyed on directly it hands the attacker a fresh bucket per request.</span></div>
  <div class="kv"><span class="k"><code>set_real_ip_from</code> / <code>real_ip_header</code></span><span class="v">Rewrites <code>\$remote_addr</code> to the true client — but only for proxies you actually operate.</span></div>
  <div class="kv"><span class="k">Empty key</span><span class="v">A key that evaluates to empty disables the limit for that request (the exemption idiom).</span></div>
  <div class="kv"><span class="k">Zone sizing</span><span class="v"><code>10m</code> holds roughly 160,000 IPv4 entries; the zone is shared across workers, per instance.</span></div>
</div>
<h3>📌 Summary</h3>
<ul><li>A rate limit is a counter plus a key, and the key is where limits actually fail.</li><li>Keying on <code>\$binary_remote_addr</code> behind a proxy groups every user under the proxy's address (too strict).</li><li>Keying on raw <code>X-Forwarded-For</code> is forgeable — the limit silently disappears while still looking configured.</li><li>The fix is <code>real_ip</code> with only your own proxy addresses, then key on the corrected <code>\$binary_remote_addr</code>.</li><li>Before trusting any limit, ask: can the client change this value? Test by varying only the key.</li></ul>

<h3>Learning sources for this lesson</h3>
<a class="link-card" href="https://nginx.org/en/docs/http/ngx_http_limit_req_module.html#limit_req_zone" target="_blank" rel="noopener"><span class="lc-ico">🔑</span><span class="lc-body"><span class="lc-title">nginx — limit_req_zone</span><span class="lc-sub">nginx.org · The key expression, zone sizing, and the empty-key rule</span></span></a>
<a class="link-card" href="https://nginx.org/en/docs/http/ngx_http_realip_module.html" target="_blank" rel="noopener"><span class="lc-ico">🎯</span><span class="lc-body"><span class="lc-title">nginx — the real_ip module</span><span class="lc-sub">nginx.org · The fix for row A that does not create row C</span></span></a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-Forwarded-For" target="_blank" rel="noopener"><span class="lc-ico">📋</span><span class="lc-body"><span class="lc-title">MDN — X-Forwarded-For</span><span class="lc-sub">developer.mozilla.org · Why the leftmost entry is attacker-controlled</span></span></a>
<a class="link-card" href="/courses/authentication/learn${REF}"><span class="lc-ico">🔑</span><span class="lc-body"><span class="lc-title">CuongThai course — Authentication</span><span class="lc-sub">Rate limiting login attempts, and what happens when the key is wrong</span></span></a>
<a class="link-card codelab" href="/code-lab/tracks/nginx${REF}"><span class="lc-ico">🧪</span><span class="lc-body"><span class="lc-title">Code Lab — track "Nginx"</span><span class="lc-sub">Defeat your own rate limit by rotating a header, then fix it with real_ip</span></span></a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.2</span>
<h2>Khoá giới hạn theo cái gì, và cái khoá giả mạo được</h2>
<p class="lead">Một bộ giới hạn tần suất là MỘT bộ đếm và MỘT cái khoá. Bài 7.1 nói về bộ đếm. Cái KHOÁ mới là chỗ giới hạn thật sự hỏng, và cả hai lựa chọn hiển nhiên đều hỏng — theo hai hướng NGƯỢC nhau, và đo được.</p>

<h3>Ba phép đo, mỗi phép một cấu hình</h3>
<div class="out">A) limit_req_zone $binary_remote_addr ...
   Nam "nguoi dung" khac nhau, tat ca den qua CUNG mot proxy:
     1:200  2:200  3:200  4:429  5:429
     ^ ba nguoi cuoi bi chan vi ho DUNG CHUNG mot khoa

B) limit_req_zone $ip_that ...   (lay tu X-Forwarded-For qua map)
   Cung nam nguoi do:
     1:200  2:200  3:200  4:200  5:200
     ^ ai cung qua — moi nguoi mot khoa rieng. Dung nhu y muon.

C) Cung cau hinh B, nhung mot ke tan cong TU DOI X-Forwarded-For:
     200 200 200 200 200 200 200 200
     ^ TAM tren TAM. Gioi han bi vo hieu HOAN TOAN.</div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">$binary_remote_addr là địa chỉ TCP đối tác, và nó KHÔNG giả mạo được</span><span class="lz-d">Điều đó làm nó thành cái khoá ĐÚNG ở rìa mạng. Nó cũng là bốn byte thay vì một chuỗi độ dài thay đổi, và đó là lý do nó tồn tại — <code>\$remote_addr</code> chạy y hệt nhưng tốn thêm bộ nhớ vùng mà chẳng được gì.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Đứng sau một proxy thì nó thành địa chỉ CỦA PROXY</span><span class="lz-d">Dòng A. Mọi người dùng của một mạng công ty, một NAT của nhà mạng di động, hay của chính CDN nhà bạn đều tới với CÙNG một giá trị, nên họ dùng chung một cái xô và người bận rộn nhất trong số họ vét cạn nó cho mọi người còn lại. Đây là kiểu hỏng trông như "giới hạn của mình chặt quá" mà thật ra là SAI KHOÁ.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Đọc thẳng X-Forwarded-For còn tệ hơn</span><span class="lz-d">Dòng C. Cái header đó là ĐẦU VÀO của client (Bài 3.2), nên kẻ tấn công đổi nó ở mỗi request và mỗi request nhận một cái xô mới toanh. Giới hạn không phải bị YẾU đi — nó BIẾN MẤT, mà cấu hình thì vẫn trông như đang có một cái.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Câu trả lời là SỬA chính $remote_addr</span><span class="lz-d"><code>set_real_ip_from</code> với địa chỉ của những proxy bạn THẬT SỰ vận hành, cộng <code>real_ip_header X-Forwarded-For</code>. Nginx khi ấy viết lại <code>\$remote_addr</code> thành client thật, nên <code>\$binary_remote_addr</code> vừa ĐÚNG vừa KHÔNG giả mạo được — và mọi giới hạn khoá theo nó cũng vậy.</span></div>
</div>
<pre><code class="language-bash"><span class="tok-comment"># ĐÚNG: sửa chính $remote_addr, rồi khoá theo nó</span>
set_real_ip_from 10.0.0.0/8;          <span class="tok-comment"># CHỈ các proxy do BẠN vận hành</span>
set_real_ip_from 172.16.0.0/12;
real_ip_header   X-Forwarded-For;
real_ip_recursive on;

limit_req_zone \$binary_remote_addr zone=theo-ip:10m rate=10r/s;

<span class="tok-comment"># SAI: đọc thẳng header (dòng C ở trên — giả mạo được)</span>
<span class="tok-comment"># map $http_x_forwarded_for $ip_that { ... }</span>
<span class="tok-comment"># limit_req_zone $ip_that zone=... </span></code></pre>
<div class="callout warn">
<p><strong>Và <code>set_real_ip_from</code> BẮT BUỘC chỉ liệt kê những proxy bạn kiểm soát.</strong> Bài 3.2 đã đo chuyện gì xảy ra khi nó quá rộng: một cái <code>X-Forwarded-For</code> giả mạo tới từ một địa chỉ nằm trong dải được tin đã viết lại <code>\$remote_addr</code> thành bất cứ thứ gì client khai. Thế là bạn quay lại dòng C với vài bước thừa. Cái danh sách ấy nên chứa những địa chỉ hay dải CỤ THỂ của CDN và của các bộ cân bằng tải của chính bạn, và không gì khác — đừng bao giờ <code>0.0.0.0/0</code>, và đừng bao giờ cả một dải nội bộ vì "dù sao cũng là mạng trong nhà".</p>
</div>

<h3>Những cái khoá khác, và khi nào chúng là cái đúng</h3>
<div class="out">D) limit_req_zone $uri ...   — moi DUONG DAN mot han muc rieng
     /uri/a x4: 200 200 200 429
     /uri/b x4: 200 200 200 429
     ^ hai duong dan KHONG dung chung han muc</div>
<div class="kv-grid">
  <div class="kv"><span class="k">Khoá theo API key hay ID người dùng với API đã xác thực</span><span class="v"><code>limit_req_zone \$http_x_api_key zone=...</code> cho mỗi khách hàng một hạn mức riêng bất kể họ kết nối từ đâu. Nó chỉ ĐÚNG ĐẮN nếu cái khoá ấy được KIỂM ở đâu đó — một header không được kiểm chính là dòng C lần nữa, chỉ đổi tên header.</span></div>
  <div class="kv"><span class="k">Khoá theo $uri để bảo vệ một điểm cuối đắt đỏ khỏi CHÍNH NÓ</span><span class="v">Dòng D. Hữu ích khi thứ bạn đang bảo vệ là một TÀI NGUYÊN backend chứ không phải một người dùng — một chỉ mục tìm kiếm, một bộ sinh báo cáo — và bạn muốn một cái trần TOÀN CỤC cho nó bất kể ai hỏi.</span></div>
  <div class="kv"><span class="k">Khoá theo dải mạng để làm cùn một nguồn phân tán</span><span class="v"><code>map \$remote_addr \$mang { "~^(?&lt;a&gt;\\\\d+\\\\.\\\\d+\\\\.\\\\d+)\\\\." \$a; }</code> gom cả một /24 vào chung một khoá. Nó bắt được một dải máy chủ đám mây đang nện bạn từ nhiều địa chỉ, đổi lại là gom cả những người dùng thật sự không liên quan nằm chung dải.</span></div>
  <div class="kv"><span class="k">Khoá RỖNG là TẮT giới hạn cho request đó</span><span class="v">Nếu biến tính ra rỗng thì giới hạn không áp dụng. Đó là cách viết để MIỄN TRỪ lưu lượng — <code>map \$http_x_api_key \$gioi_han { default \$binary_remote_addr; "khoa-noi-bo" ""; }</code> — và nó cũng là cách để vô tình miễn trừ TẤT CẢ nếu cái biến ấy thường xuyên rỗng.</span></div>
</div>

<h3>Định cỡ cái vùng</h3>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-lname">10m chứa được chừng 160.000 khoá IPv4</span><span class="lz-lnote">Mỗi mục tốn khoảng 64 byte trên hệ 64-bit. Thế là dư dả với phần lớn site, và rẻ tới mức đoán cao lên chẳng tốn gì — cái vùng được cấp phát MỘT lần lúc khởi động, không phải theo từng request.</span></div>
  <div class="lz-layer"><span class="lz-lname">Vùng đầy thì nó ĐUỔI mục cũ và ghi log</span><span class="lz-lnote">Khi hết chỗ, Nginx gỡ bỏ những mục ít được dùng gần đây nhất; không gỡ được thì request bị từ chối và error log nói ra. Thấy thông báo đó nghĩa là vùng bị đặt QUÁ NHỎ, chứ không phải bạn đang bị tấn công.</span></div>
  <div class="lz-layer"><span class="lz-lname">Vùng được DÙNG CHUNG giữa các worker</span><span class="lz-lnote">Chính điều đó làm cho giới hạn thành một giới hạn THẬT — một bộ đếm riêng cho từng worker với bốn worker sẽ là một giới hạn LỎNG GẤP BỐN con số bạn viết. Đây vẫn là cơ chế bộ nhớ chung như <code>ssl_session_cache</code> và vùng khoá của <code>proxy_cache</code>.</span></div>
  <div class="lz-layer"><span class="lz-lname">Nó theo TỪNG máy chủ, không theo cả cụm</span><span class="lz-lnote">Ba con Nginx đứng sau một bộ cân bằng tải thi hành BA giới hạn độc lập, nên mức thực tế là GẤP BA con số bạn cấu hình. Nếu điều đó có nghĩa lý thì cái giới hạn ấy thuộc về một kho dùng chung — tức là khuôn mẫu Redis, không phải cái này.</span></div>
</div>
<div class="pitfall">
<p><strong>Bẫy — một giới hạn mà kẻ tấn công CHỌN được cái khoá thì không phải một giới hạn, và nó TỆ HƠN là không có, vì nó trông như một tuyến phòng thủ trong buổi rà soát cấu hình.</strong> Ba dòng ở trên là toàn bộ lập luận: cùng một chỉ thị với ba cái khoá khác nhau cho ra hành vi ĐÚNG, hành vi QUÁ CHẶT, và KHÔNG hành vi gì cả. Trước khi tin bất kỳ giới hạn nào, hãy hỏi một câu về cái khoá của nó — <em>client có đổi được giá trị này không?</em> Nếu câu trả lời là CÓ mà đằng sau chẳng có phép kiểm nào thì cái giới hạn ấy chỉ để trang trí. Hãy thử nó đúng cách dòng C được thử: gửi tám request đủ để vượt giới hạn, chỉ thay đổi ĐÚNG cái thứ mà khoá sinh ra từ đó, rồi đếm xem bao nhiêu cái lọt qua.</p>
</div>
<div class="note-ct">
<p><strong>Thứ tự để dựng chuyện này.</strong> TRƯỚC HẾT hãy làm cho <code>\$remote_addr</code> đúng — cấu hình <code>real_ip</code> với đúng địa chỉ proxy của bạn, xác minh bằng cách ghi nó vào log rồi kiểm một request từ một client đã biết xem có ra đúng giá trị không. RỒI mới thêm các giới hạn khoá theo nó. Làm ngược lại thì bạn có một cấu hình đang thi hành một thứ gì đó, chỉ là không phải thứ bạn định, và những phép đo trong bài này là cách bạn phát hiện ra mình đang ở ca nào.</p>
</div>

<h3>🔬 Tự chạy lại</h3>
<p>Mức <code>1r/m</code>, <code>burst=2 nodelay</code> (mỗi khoá được ba cái), năm "người dùng" mang X-Forwarded-For khác nhau cùng đi qua một địa chỉ, một kẻ tấn công xoay header, <code>real_ip</code> chỉ tin một proxy, <code>$uri</code>, khoá rỗng, và <code>real_ip_recursive</code> — trên nginx/1.24.0:</p>
<pre><code class="language-bash">pid       /srv/logs/nginx.pid;
error_log /srv/logs/error.log;
events {}
http {
  access_log off;
  root /srv/site;
  limit_req_status 429;
  map $http_x_forwarded_for $ip_that { "" $remote_addr; ~^(?&lt;dau&gt;[^,\\s]+) $dau; } <span class="tok-comment">  # phần tử ĐẦU của X-Forwarded-For</span>
  limit_req_zone $binary_remote_addr zone=theo_ip:10m  rate=1r/m;
  limit_req_zone $ip_that            zone=theo_xff:10m rate=1r/m;
  limit_req_zone $binary_remote_addr zone=theo_ip2:10m rate=1r/m; <span class="tok-comment">  # cùng khoá với A, vùng riêng cho phép đo E</span>
  limit_req_zone $uri                zone=theo_uri:10m rate=1r/m;
  server { listen 8080; location / { limit_req zone=theo_ip  burst=2 nodelay; } }                <span class="tok-comment">  # A</span>
  server { listen 8081; location / { limit_req zone=theo_xff burst=2 nodelay; } }                <span class="tok-comment">  # B, C</span>
  server { listen 8082; set_real_ip_from 10.9.9.9; real_ip_header X-Forwarded-For;               <span class="tok-comment">  # E: chỉ tin proxy 10.9.9.9</span>
           location / { limit_req zone=theo_ip2 burst=2 nodelay; } }
  server { listen 8083; location / { limit_req zone=theo_uri burst=2 nodelay; } }                <span class="tok-comment">  # D</span>
}</code></pre>
<pre><code class="language-bash"><span class="tok-comment"># nam-nguoi.sh</span>
<span class="tok-comment">#!/bin/bash</span>
<span class="tok-comment"># nam-nguoi.sh &lt;cổng&gt; — 5 "người dùng" khác nhau (X-Forwarded-For 203.0.113.1..5), mỗi người MỘT request, đều đi qua cùng máy 127.0.0.1</span>
for i in 1 2 3 4 5; do printf '%s:%s  ' $i $(curl -s -o /dev/null -w '%{http_code}' -H "X-Forwarded-For: 203.0.113.$i" http://127.0.0.1:$1/); done; echo</code></pre>
<pre><code class="language-bash">pid       /srv/logs/them.pid;
error_log /srv/logs/them.log;
events {}
http {
  access_log off;
  root /srv/site;
  limit_req_status 429;
  map $http_x_api_key $gioi_han { default $binary_remote_addr; "khoa-noi-bo" ""; } <span class="tok-comment">  # khoá RỖNG ⇒ không giới hạn</span>
  limit_req_zone $gioi_han           zone=mien:10m rate=1r/m;
  limit_req_zone $binary_remote_addr zone=tin:10m  rate=1r/m;
  server { listen 8084; location / { limit_req zone=mien burst=2 nodelay; } }                   <span class="tok-comment">  # F: miễn trừ bằng khoá rỗng</span>
  server { listen 8085; set_real_ip_from 127.0.0.1; real_ip_header X-Forwarded-For; real_ip_recursive on; <span class="tok-comment">  # G: proxy tin cậy = 127.0.0.1</span>
           location / { limit_req zone=tin burst=2 nodelay; } }
}</code></pre>
<div class="out">$ printf 'A) khoa $binary_remote_addr : '; bash nam-nguoi.sh 8080
A) khoa $binary_remote_addr : 1:200  2:200  3:200  4:429  5:429  
$ printf 'B) khoa $ip_that (tu XFF)   : '; bash nam-nguoi.sh 8081
B) khoa $ip_that (tu XFF)   : 1:200  2:200  3:200  4:200  5:200  
$ printf 'C) B + ke tan cong DOI XFF  : '; for i in $(seq 8); do printf '%s ' $(curl -s -o /dev/null -w '%{http_code}' -H "X-Forwarded-For: 198.51.100.$RANDOM" http://127.0.0.1:8081/); done; echo
C) B + ke tan cong DOI XFF  : 200 200 200 200 200 200 200 200 
$ printf 'E) real_ip, chi tin proxy 10.9.9.9, ke tan cong doi XFF: '; for i in $(seq 5); do printf '%s ' $(curl -s -o /dev/null -w '%{http_code}' -H "X-Forwarded-For: 198.51.100.$i" http://127.0.0.1:8082/); done; echo
E) real_ip, chi tin proxy 10.9.9.9, ke tan cong doi XFF: 200 200 200 429 429 
$ for u in a b; do printf '/uri/%s x4: ' $u; for i in 1 2 3 4; do printf '%s ' $(curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:8083/uri/$u); done; echo; done
/uri/a x4: 200 200 200 429 
/uri/b x4: 200 200 200 429 
$ printf 'F) khong header         : '; for i in $(seq 5); do printf '%s ' $(curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:8084/); done; echo
F) khong header         : 200 200 200 429 429 
$ printf 'F) X-Api-Key: khoa-noi-bo: '; for i in $(seq 5); do printf '%s ' $(curl -s -o /dev/null -w '%{http_code}' -H 'X-Api-Key: khoa-noi-bo' http://127.0.0.1:8084/); done; echo
F) X-Api-Key: khoa-noi-bo: 200 200 200 200 200 
$ printf 'G) gia mao dau XFF, proxy noi IP that vao cuoi: '; for i in $(seq 5); do printf '%s ' $(curl -s -o /dev/null -w '%{http_code}' -H "X-Forwarded-For: 198.51.100.$i, 203.0.113.7" http://127.0.0.1:8085/); done; echo
G) gia mao dau XFF, proxy noi IP that vao cuoi: 200 200 200 429 429 
$ grep -m1 'zone "tin"' /srv/logs/them.log | grep -oE 'limiting.*zone "tin", client: [0-9.]+'
limiting requests, excess: 3.000 by zone "tin", client: 203.0.113.7</div>
<p>A: người 4 và 5 dùng chung địa chỉ và nhận 429. B: năm trên năm. C: kẻ xoay header, tám trên tám. E: chỉ tin <code>10.9.9.9</code>, request tới từ chỗ khác bị bỏ qua header — ba cái rồi 429. D: mỗi đường dẫn một hạn mức. F: có API key nội bộ thì map trả khoá RỖNG và không gì bị giới hạn. G: đi qua proxy tin cậy với phần đầu header bị giả, <code>real_ip_recursive on</code> đọc từ bên phải — ba cái rồi 429, và log ghi đúng client thật <code>203.0.113.7</code>.</p>
<h3>🔗 Bài liên quan ở khoá khác</h3>
<a class="link-card lien-ket-cheo" href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit" target="_blank" rel="noopener"><span class="lc-ico">🔌</span><span class="lc-body"><span class="lc-title">API Design · 5.3 — Giới hạn tần suất và hạn mức: xô token, header RateLimit, bẫy proxy</span><span class="lc-sub">Cùng bài toán cái khoá, nhìn từ phía API</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/redis/learn?lessonSlug=rd-3-5-gioi-han-tan-suat" target="_blank" rel="noopener"><span class="lc-ico">🟥</span><span class="lc-body"><span class="lc-title">Redis · 3.5 — Giới hạn tần suất, bốn cách</span><span class="lc-sub">Khi giới hạn phải đúng cho cả một cụm máy</span></span></a>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Rate-limit key</span><span class="v">Giá trị mà giới hạn đếm theo; tất cả tuỳ vào việc client có chọn được nó không.</span></div>
  <div class="kv"><span class="k"><code>\$binary_remote_addr</code></span><span class="v">Địa chỉ TCP đối tác — gọn và không giả mạo được, cái khoá đúng ở rìa mạng.</span></div>
  <div class="kv"><span class="k"><code>X-Forwarded-For</code></span><span class="v">Header do client gửi; khoá thẳng theo nó là cho kẻ tấn công một cái xô mới mỗi request.</span></div>
  <div class="kv"><span class="k"><code>set_real_ip_from</code> / <code>real_ip_header</code></span><span class="v">Viết lại <code>\$remote_addr</code> thành client thật — nhưng chỉ cho proxy bạn thật sự vận hành.</span></div>
  <div class="kv"><span class="k">Khoá rỗng</span><span class="v">Khoá tính ra rỗng thì tắt giới hạn cho request đó (cách viết để miễn trừ).</span></div>
  <div class="kv"><span class="k">Định cỡ vùng</span><span class="v"><code>10m</code> chứa chừng 160.000 mục IPv4; vùng dùng chung giữa các worker, theo từng instance.</span></div>
</div>
<h3>📌 Tóm tắt</h3>
<ul><li>Một giới hạn tần suất là một bộ đếm cộng một cái khoá, và cái khoá mới là chỗ giới hạn thật sự hỏng.</li><li>Khoá theo <code>\$binary_remote_addr</code> khi đứng sau proxy gom mọi người dùng vào địa chỉ của proxy (quá chặt).</li><li>Khoá theo <code>X-Forwarded-For</code> thô thì giả mạo được — giới hạn âm thầm biến mất mà vẫn trông như đã cấu hình.</li><li>Cách chữa là <code>real_ip</code> với chỉ địa chỉ proxy của chính bạn, rồi khoá theo <code>\$binary_remote_addr</code> đã sửa.</li><li>Trước khi tin bất kỳ giới hạn nào, hãy hỏi: client đổi được giá trị này không? Thử bằng cách chỉ thay cái khoá.</li></ul>

<h3>Nguồn học cho bài này</h3>
<a class="link-card" href="https://nginx.org/en/docs/http/ngx_http_limit_req_module.html#limit_req_zone" target="_blank" rel="noopener"><span class="lc-ico">🔑</span><span class="lc-body"><span class="lc-title">nginx — limit_req_zone</span><span class="lc-sub">nginx.org · Biểu thức khoá, cách định cỡ vùng, và luật về khoá rỗng</span></span></a>
<a class="link-card" href="https://nginx.org/en/docs/http/ngx_http_realip_module.html" target="_blank" rel="noopener"><span class="lc-ico">🎯</span><span class="lc-body"><span class="lc-title">nginx — module real_ip</span><span class="lc-sub">nginx.org · Cách chữa dòng A mà KHÔNG tạo ra dòng C</span></span></a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/X-Forwarded-For" target="_blank" rel="noopener"><span class="lc-ico">📋</span><span class="lc-body"><span class="lc-title">MDN — X-Forwarded-For</span><span class="lc-sub">developer.mozilla.org · Vì sao mục ngoài cùng bên trái do kẻ tấn công điều khiển</span></span></a>
<a class="link-card" href="/courses/authentication/learn${REF}"><span class="lc-ico">🔑</span><span class="lc-body"><span class="lc-title">Khoá CuongThai — Authentication</span><span class="lc-sub">Giới hạn số lần thử đăng nhập, và chuyện gì xảy ra khi cái khoá sai</span></span></a>
<a class="link-card codelab" href="/code-lab/tracks/nginx${REF}"><span class="lc-ico">🧪</span><span class="lc-body"><span class="lc-title">Code Lab — chặng "Nginx"</span><span class="lc-sub">Tự vô hiệu hoá giới hạn của chính bạn bằng cách xoay một header, rồi vá bằng real_ip</span></span></a>
</div>
`,
    },

    /* ─────────────────────────── 7.3 ─────────────────────────── */
    {
      title: '7.3 — limit_conn, and the attack it does not stop|||7.3 — limit_conn, và cái đòn mà nó KHÔNG chặn được',
      slug: 'nginx-7-3-limit-conn',
      type: 'LESSON',
      description: 'Giới hạn số kết nối đồng thời chạy đúng như quảng cáo: sáu request chậm từ một IP thành hai cái 200 và bốn cái 503. Rồi bài này bắn hai mươi kết nối nhỏ giọt vào đúng cái khối đó — và cả hai mươi đều SỐNG, vì limit_conn không đếm chúng.',
      content: `
${G07_3}
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.3</span>
<h2>limit_conn, and the attack it does not stop</h2>
<p class="lead">Rate limiting counts requests over time. A different resource runs out first: the connection slots themselves. <code>limit_conn</code> bounds those per client, works exactly as advertised, and does nothing at all about the one attack people usually deploy it against.</p>

<h3>It works: six slow requests, one IP</h3>
<pre><code class="language-bash">limit_conn_zone \$binary_remote_addr zone=conn:10m;

location /d/ { limit_conn conn 2; proxy_pass http://api; }</code></pre>
<div class="out">6 request DONG THOI toi mot duong dan cham 1,5 giay:

  co limit_conn 2   ->  2 x 200,  4 x 503
  khong gioi han    ->  6 x 200

error.log: limiting connections by zone "ketnoi"</div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">It counts connections currently being processed</span><span class="lz-d">Not requests per second — how many are open and in flight right now for that key. Two is a strict number and it held exactly: the third through sixth were refused while the first two were still working.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">It is the right tool for slow endpoints and downloads</span><span class="lz-d">A rate limit does nothing about one client holding twenty simultaneous large downloads, because that is a low request rate. <code>limit_conn</code> is the limit that applies to duration rather than frequency.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Pair it with limit_rate for bandwidth</span><span class="lz-d"><code>limit_rate 500k;</code> caps each connection's throughput, and <code>limit_rate_after 5m;</code> lets small files go at full speed and only throttles the long tail. Together they bound what one client can consume without refusing anyone.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Set it generously — browsers open several</span><span class="lz-d">HTTP/1.1 browsers use up to six connections per origin, so <code>limit_conn 2</code> on a page-serving location would break normal browsing. Ten to twenty is a sane starting point for a site; two is for a download or streaming endpoint.</span></div>
</div>

<h3>And now the attack it does not stop</h3>
<div class="out">20 ket noi mo ra, moi cai gui MOT header moi 0,5 giay, KHONG BAO GIO
gui dong trong ket thuc header (dung khuon mau slowloris):

  client_header_timeout 60s (mac dinh), KHONG co limit_conn
     sau 8s: con song 20, bi dong 0

  client_header_timeout 60s (mac dinh), CO limit_conn 2
     sau 8s: con song 20, bi dong 0        &lt;-- limit_conn KHONG chan

  client_header_timeout 2s
     sau 8s: con song 0, bi dong 20        &lt;-- day moi la thu chan duoc</div>
<div class="pitfall">
<p><strong>Trap — <code>limit_conn</code> counts connections that have finished reading their request headers, and a slowloris connection never finishes.</strong> The middle row is the measurement: twenty dribbling connections, a limit of two per IP, and all twenty survived. They are not counted because from Nginx's point of view no request has started yet — they are still in the header-reading phase. So the directive people reach for to stop connection exhaustion is precisely the wrong one for the best-known connection-exhaustion attack. What stops it is <code>client_header_timeout</code>: with it at 2 seconds all twenty were closed. The two directives protect against different things and neither substitutes for the other.</p>
</div>
<pre><code class="language-bash">http {
  <span class="tok-comment"># Against slowloris: cut connections that never finish their headers or body</span>
  client_header_timeout 10s;      <span class="tok-comment"># default 60s — far too generous</span>
  client_body_timeout   10s;
  send_timeout          10s;      <span class="tok-comment"># the client reads the response too slowly</span>
  keepalive_timeout     30s;

  <span class="tok-comment"># Against slot exhaustion: cap the IN-FLIGHT connections per IP</span>
  limit_conn_zone \$binary_remote_addr zone=conn:10m;
  limit_conn_status 429;

  server {
    limit_conn conn 20;                <span class="tok-comment"># ordinary pages: generous</span>
    location /tai-xuong/ {
      limit_conn conn 2;               <span class="tok-comment"># file downloads: tight</span>
      limit_rate_after 5m;
      limit_rate 1m;
    }
  }
}</code></pre>
<div class="kv-grid">
  <div class="kv"><span class="k">Nginx survives slowloris better than most servers anyway</span><span class="v">Its event loop means an idle connection costs a file descriptor and a small buffer, not a thread — which is why the classic attack that killed thread-per-connection servers mostly just wastes descriptors here. The timeouts turn "mostly" into "reliably".</span></div>
  <div class="kv"><span class="k">worker_connections is the real ceiling</span><span class="v">Each idle connection consumes one slot, and when they run out the error log says <code>worker_connections are not enough</code> in those words. That message plus a lot of connections in one state is the signature of this attack.</span></div>
  <div class="kv"><span class="k">Shortening timeouts has a real cost</span><span class="v">A user on a slow mobile connection sending a large form body can legitimately take more than ten seconds. <code>client_body_timeout</code> measures the gap between reads rather than the total (same rule as Lesson 3.4), so it is safer than it looks — but test an upload from a throttled connection before going below ten seconds.</span></div>
  <div class="kv"><span class="k">limit_conn is per Nginx instance, like limit_req</span><span class="v">Three servers behind a load balancer means three times the configured connections. The zone is shared between workers, not between machines.</span></div>
</div>

<h3>What each limit actually defends</h3>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-lname">limit_req — frequency</span><span class="lz-lnote">Stops a script making a thousand fast requests. Does nothing about one slow one. This is the limit that protects your backend's throughput.</span></div>
  <div class="lz-layer"><span class="lz-lname">limit_conn — concurrency</span><span class="lz-lnote">Stops one client holding twenty slots at once with legitimate, fully-formed requests. Does nothing about connections that never complete a request. This protects your connection slots from ordinary hogging.</span></div>
  <div class="lz-layer"><span class="lz-lname">client_*_timeout — duration of incompleteness</span><span class="lz-lnote">Stops connections that are open but not progressing. This is the slowloris defence, and it is the only one of the three that addresses it — measured above, in both directions.</span></div>
  <div class="lz-layer"><span class="lz-lname">client_max_body_size and buffers — size</span><span class="lz-lnote">Stops one request consuming disk or memory out of proportion to its value. Lesson 7.4 measures it; it is the fourth axis and it is independent of all three above.</span></div>
</div>
<div class="note-ct">
<p><strong>The lesson underneath the measurement.</strong> Four directives, four different resources, and no overlap between them — but they all get described as "protecting Nginx", so people set one and assume they are covered. The middle row above is what that assumption looks like when tested: a limit correctly configured, correctly enforcing what it enforces, and completely irrelevant to the attack it was deployed against. Before trusting any limit, write down what resource it counts, then ask whether the thing you are worried about consumes that resource.</p>
</div>

<h3>🔬 Run it yourself</h3>
<p>An upstream that takes 1.5 s per request, <code>limit_conn 2</code>, six requests at once, the 20-connection dripper with and without <code>limit_conn</code> and with <code>client_header_timeout 2s</code>, then <code>limit_rate</code> on a 6 MB file — on nginx/1.24.0:</p>
<pre><code class="language-bash"><span class="tok-comment"># cham.js</span>
// upstream (cổng 9301): mỗi request mất 1,5 giây
require('http').createServer((req, res) =&gt; setTimeout(() =&gt; res.end('xong\\n'), 1500)).listen(9301, '127.0.0.1');</code></pre>
<pre><code class="language-bash">pid       /srv/logs/nginx.pid;
error_log /srv/logs/error.log;
events { worker_connections 1024; }
http {
  access_log off;
  limit_conn_zone $binary_remote_addr zone=ketnoi:10m;
  server { listen 8080; location / { limit_conn ketnoi 2; proxy_pass http://127.0.0.1:9301; } }        <span class="tok-comment">  # có limit_conn</span>
  server { listen 8081; location / { proxy_pass http://127.0.0.1:9301; } }                             <span class="tok-comment">  # không giới hạn</span>
  server { listen 8082; limit_conn ketnoi 2; location / { proxy_pass http://127.0.0.1:9301; } }        <span class="tok-comment">  # slowloris + limit_conn</span>
  server { listen 8083; client_header_timeout 2s; location / { proxy_pass http://127.0.0.1:9301; } }   <span class="tok-comment">  # slowloris + timeout 2s</span>
}</code></pre>
<pre><code class="language-bash"><span class="tok-comment"># cham-header.py</span>
<span class="tok-comment"># cham-header.py &lt;cổng&gt; — mở 20 kết nối, mỗi cái gửi MỘT dòng header mỗi 0,5 s, KHÔNG BAO GIỜ gửi dòng trống kết thúc (khuôn slowloris)</span>
import socket, sys, time
cong = int(sys.argv[1]); ds = []
for i in range(20):
    s = socket.create_connection(('127.0.0.1', cong)); s.send(b'GET / HTTP/1.1\\r\\nHost: x\\r\\n'); ds.append(s)
t0 = time.time()
while time.time() - t0 &lt; 8:
    for s in ds:
        try: s.send(b'X-a: b\\r\\n')
        except OSError: pass
    time.sleep(0.5)
song = 0
for s in ds:
    try:
        s.settimeout(0.2); s.send(b'X-a: b\\r\\n'); d = s.recv(1)
        song += 0 if d == b'' else 1
    except socket.timeout: song += 1
    except OSError: pass
print(f'sau 8s: con song {song}, bi dong {20 - song}')</code></pre>
<pre><code class="language-bash">pid       /srv/logs/rate.pid;
error_log /srv/logs/rate.log;
events {}
http {
  access_log off;
  root /srv/site;
  server { listen 8084; location / { limit_rate_after 2m; limit_rate 1m; } } <span class="tok-comment">  # 2 MB đầu hết tốc lực, phần sau 1 MB/s mỗi kết nối</span>
  server { listen 8085; }                                                     <span class="tok-comment">  # không bóp</span>
}</code></pre>
<div class="out">$ : &gt; /srv/logs/error.log; for p in 8080 8081; do printf 'cong %s: ' $p; for i in $(seq 6); do curl -s -o /dev/null -w '%{http_code}\\n' http://127.0.0.1:$p/ &amp; done | sort | uniq -c | awk '{printf "%s x %s  ", $1, $2}'; wait; echo; done
cong 8080: 2 x 200  4 x 503  
cong 8081: 6 x 200  
$ grep -m1 -o 'limiting connections by zone "ketnoi"' /srv/logs/error.log
limiting connections by zone "ketnoi"
$ for p in 8081 8082 8083; do printf 'cong %s: ' $p; python3 cham-header.py $p; done
cong 8081: sau 8s: con song 20, bi dong 0
cong 8082: sau 8s: con song 20, bi dong 0
cong 8083: sau 8s: con song 0, bi dong 20
$ for p in 8085 8084; do curl -s -o /dev/null -w "cong $p: %{size_download} byte trong %{time_total} s\\n" http://127.0.0.1:$p/to.bin; done
cong 8085: 6291456 byte trong 0.004147 s
cong 8084: 6291456 byte trong 4.245322 s</div>
<p>Two of six passed under <code>limit_conn 2</code>, all six without it. All twenty dripping connections survived 8 s with or without <code>limit_conn</code>; the 2 s header timeout closed all twenty. The 6 MB file took 0.004 s unthrottled and 4.25 s with <code>limit_rate_after 2m</code> + <code>limit_rate 1m</code> — 2 MB at full speed, then 1 MB/s.</p>
<h3>🔗 Related lessons in other courses</h3>
<a class="link-card lien-ket-cheo" href="/courses/ddos-protection/learn?lessonSlug=ddos-4-2-slowloris" target="_blank" rel="noopener"><span class="lc-ico">🛡️</span><span class="lc-body"><span class="lc-title">DDoS Protection · 4.2 — Slow attacks: Slowloris and slow POST</span><span class="lc-sub">The attack itself, and its slow-body cousin</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/ddos-protection/learn?lessonSlug=ddos-9-4-nginx-sau" target="_blank" rel="noopener"><span class="lc-ico">🛡️</span><span class="lc-body"><span class="lc-title">DDoS Protection · 9.4 — nginx beyond the basics: timeouts, buffers, keepalive and a 444</span><span class="lc-sub">The timeouts as a defence, one step further</span></span></a>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k"><code>limit_conn_zone</code> / <code>limit_conn</code></span><span class="v">Bounds the number of in-flight connections per key — counts concurrency, not frequency.</span></div>
  <div class="kv"><span class="k">In-flight connection</span><span class="v">One whose request headers are fully read and is being processed — the only kind <code>limit_conn</code> counts.</span></div>
  <div class="kv"><span class="k">Slowloris</span><span class="v">Many connections that dribble headers forever and never finish, so <code>limit_conn</code> never counts them.</span></div>
  <div class="kv"><span class="k"><code>client_header_timeout</code></span><span class="v">Cuts a connection that is slow to finish its headers — the actual slowloris defence.</span></div>
  <div class="kv"><span class="k"><code>limit_rate</code> / <code>limit_rate_after</code></span><span class="v">Caps per-connection bandwidth; lets small files run full speed and throttles the long tail.</span></div>
  <div class="kv"><span class="k"><code>worker_connections</code></span><span class="v">The real ceiling on total open connections; its exhaustion message is this attack's signature.</span></div>
</div>
<h3>📌 Summary</h3>
<ul><li><code>limit_conn</code> bounds concurrent, fully-formed connections per client — right for slow endpoints and downloads.</li><li>It does nothing about slowloris: dribbling connections are never counted because no request has started.</li><li>The slowloris defence is short <code>client_*_timeout</code> values, measured here to close all twenty connections.</li><li>Four directives guard four different resources (frequency, concurrency, duration, size) with no overlap.</li><li>Set <code>limit_conn</code> generously (browsers open up to six); reserve tight limits for download or streaming routes.</li></ul>

<h3>Learning sources for this lesson</h3>
<a class="link-card" href="https://nginx.org/en/docs/http/ngx_http_limit_conn_module.html" target="_blank" rel="noopener"><span class="lc-ico">🔗</span><span class="lc-body"><span class="lc-title">nginx — the limit_conn module</span><span class="lc-sub">nginx.org · Including the sentence about which connections are counted</span></span></a>
<a class="link-card" href="https://nginx.org/en/docs/http/ngx_http_core_module.html#client_header_timeout" target="_blank" rel="noopener"><span class="lc-ico">⏱️</span><span class="lc-body"><span class="lc-title">nginx — client timeouts</span><span class="lc-sub">nginx.org · client_header_timeout, client_body_timeout, send_timeout</span></span></a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Slowloris_(computer_security)" target="_blank" rel="noopener"><span class="lc-ico">🐌</span><span class="lc-body"><span class="lc-title">Slowloris</span><span class="lc-sub">wikipedia.org · The attack shape reproduced in the measurement above</span></span></a>
<a class="link-card" href="/courses/linux-bash/learn${REF}"><span class="lc-ico">🐧</span><span class="lc-body"><span class="lc-title">CuongThai course — Linux &amp; Bash</span><span class="lc-sub">File descriptors, ulimit, and counting sockets by state with ss</span></span></a>
<a class="link-card codelab" href="/code-lab/tracks/nginx${REF}"><span class="lc-ico">🧪</span><span class="lc-body"><span class="lc-title">Code Lab — track "Nginx"</span><span class="lc-sub">Open twenty dribbling sockets and watch limit_conn ignore every one of them</span></span></a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.3</span>
<h2>limit_conn, và cái đòn mà nó KHÔNG chặn được</h2>
<p class="lead">Giới hạn tần suất đếm số REQUEST theo thời gian. Có một tài nguyên khác cạn TRƯỚC: chính những cái slot kết nối. <code>limit_conn</code> chặn chúng theo từng client, chạy đúng như quảng cáo, và chẳng làm gì được với đúng cái đòn mà người ta thường triển khai nó để chống.</p>

<h3>Nó CHẠY: sáu request chậm, một IP</h3>
<pre><code class="language-bash">limit_conn_zone \$binary_remote_addr zone=conn:10m;

location /d/ { limit_conn conn 2; proxy_pass http://api; }</code></pre>
<div class="out">6 request DONG THOI toi mot duong dan cham 1,5 giay:

  co limit_conn 2   ->  2 x 200,  4 x 503
  khong gioi han    ->  6 x 200

error.log: limiting connections by zone "ketnoi"</div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Nó đếm những kết nối ĐANG được xử lý</span><span class="lz-d">Không phải request mỗi giây — mà là bao nhiêu cái đang MỞ và đang bay ngay lúc này cho cái khoá đó. Hai là một con số chặt và nó giữ đúng: cái thứ ba tới thứ sáu bị từ chối trong khi hai cái đầu vẫn đang làm việc.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Nó là công cụ ĐÚNG cho điểm cuối chậm và cho tải file</span><span class="lz-d">Một giới hạn tần suất chẳng làm gì được với MỘT client giữ hai mươi lượt tải file lớn cùng lúc, vì đó là tần suất THẤP. <code>limit_conn</code> là giới hạn áp lên THỜI LƯỢNG chứ không phải lên TẦN SUẤT.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Ghép nó với limit_rate cho phần băng thông</span><span class="lz-d"><code>limit_rate 500k;</code> chặn thông lượng của TỪNG kết nối, còn <code>limit_rate_after 5m;</code> cho tệp nhỏ đi hết tốc lực và chỉ bóp cái đuôi dài. Đi cùng nhau, chúng chặn được thứ mà MỘT client tiêu thụ mà không từ chối ai cả.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Hãy đặt nó RỘNG RÃI — trình duyệt mở nhiều cái</span><span class="lz-d">Trình duyệt HTTP/1.1 dùng tới sáu kết nối cho mỗi gốc, nên <code>limit_conn 2</code> trên một location phục vụ trang sẽ phá việc duyệt web bình thường. Mười tới hai mươi là điểm khởi đầu tỉnh táo cho một site; còn HAI là dành cho điểm cuối tải file hay chảy dần.</span></div>
</div>

<h3>Và giờ tới cái đòn nó KHÔNG chặn</h3>
<div class="out">20 ket noi mo ra, moi cai gui MOT header moi 0,5 giay, KHONG BAO GIO
gui dong trong ket thuc header (dung khuon mau slowloris):

  client_header_timeout 60s (mac dinh), KHONG co limit_conn
     sau 8s: con song 20, bi dong 0

  client_header_timeout 60s (mac dinh), CO limit_conn 2
     sau 8s: con song 20, bi dong 0        &lt;-- limit_conn KHONG chan

  client_header_timeout 2s
     sau 8s: con song 0, bi dong 20        &lt;-- day moi la thu chan duoc</div>
<div class="pitfall">
<p><strong>Bẫy — <code>limit_conn</code> đếm những kết nối ĐÃ ĐỌC XONG header của request, mà một kết nối slowloris thì KHÔNG BAO GIỜ đọc xong.</strong> Dòng giữa chính là phép đo: hai mươi kết nối nhỏ giọt, một giới hạn hai cái mỗi IP, và cả hai mươi đều SỐNG. Chúng không bị đếm vì dưới góc nhìn của Nginx thì CHƯA có request nào bắt đầu cả — chúng vẫn đang ở giai đoạn đọc header. Nên cái chỉ thị người ta với tới để chặn việc vét cạn kết nối lại là cái SAI hoàn toàn cho đòn vét-cạn-kết-nối nổi tiếng nhất. Thứ chặn được nó là <code>client_header_timeout</code>: đặt nó ở 2 giây thì cả hai mươi bị đóng. Hai chỉ thị này bảo vệ hai thứ KHÁC NHAU và không cái nào thay thế được cái nào.</p>
</div>
<pre><code class="language-bash">http {
  <span class="tok-comment"># Chống nhỏ giọt: cắt kết nối chưa gửi xong header/thân</span>
  client_header_timeout 10s;      <span class="tok-comment"># mặc định 60s — quá rộng rãi</span>
  client_body_timeout   10s;
  send_timeout          10s;      <span class="tok-comment"># client đọc phản hồi quá chậm</span>
  keepalive_timeout     30s;

  <span class="tok-comment"># Chống chiếm slot: giới hạn số kết nối ĐANG XỬ LÝ mỗi IP</span>
  limit_conn_zone \$binary_remote_addr zone=conn:10m;
  limit_conn_status 429;

  server {
    limit_conn conn 20;                <span class="tok-comment"># trang thường: rộng rãi</span>
    location /tai-xuong/ {
      limit_conn conn 2;               <span class="tok-comment"># tải file: chặt</span>
      limit_rate_after 5m;
      limit_rate 1m;
    }
  }
}</code></pre>
<div class="kv-grid">
  <div class="kv"><span class="k">Dù sao Nginx cũng sống sót qua slowloris tốt hơn phần lớn máy chủ khác</span><span class="v">Vòng lặp sự kiện của nó nghĩa là một kết nối đang rảnh tốn MỘT file descriptor và một cái đệm nhỏ, chứ không tốn một luồng — và đó là lý do cái đòn kinh điển từng giết các máy chủ một-luồng-một-kết-nối thì ở đây chủ yếu chỉ phí descriptor. Đám timeout biến chữ "chủ yếu" thành chữ "chắc chắn".</span></div>
  <div class="kv"><span class="k">worker_connections mới là cái trần THẬT</span><span class="v">Mỗi kết nối rảnh ngốn một slot, và khi chúng cạn thì error log nói đúng chữ <code>worker_connections are not enough</code>. Thông báo đó cộng với một đống kết nối cùng nằm ở một trạng thái chính là chữ ký của đòn này.</span></div>
  <div class="kv"><span class="k">Rút ngắn timeout có cái GIÁ thật</span><span class="v">Một người dùng trên mạng di động chậm đang gửi một thân biểu mẫu lớn có thể HỢP LỆ mà mất hơn mười giây. <code>client_body_timeout</code> đo KHOẢNG CÁCH giữa hai lần đọc chứ không đo tổng (vẫn cái luật ở Bài 3.4), nên nó an toàn hơn vẻ ngoài — nhưng hãy thử một lượt tải lên từ một kết nối bị bóp băng thông trước khi hạ xuống dưới mười giây.</span></div>
  <div class="kv"><span class="k">limit_conn tính theo TỪNG con Nginx, y như limit_req</span><span class="v">Ba máy chủ sau một bộ cân bằng tải nghĩa là GẤP BA số kết nối bạn cấu hình. Cái vùng được dùng chung giữa các WORKER, không dùng chung giữa các MÁY.</span></div>
</div>

<h3>Mỗi giới hạn THẬT SỰ bảo vệ cái gì</h3>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-lname">limit_req — TẦN SUẤT</span><span class="lz-lnote">Chặn một script bắn một nghìn request nhanh. Chẳng làm gì được với MỘT cái chậm. Đây là giới hạn bảo vệ THÔNG LƯỢNG của backend.</span></div>
  <div class="lz-layer"><span class="lz-lname">limit_conn — SỐ CÙNG LÚC</span><span class="lz-lnote">Chặn một client giữ hai mươi slot cùng lúc bằng những request hợp lệ, hoàn chỉnh. Chẳng làm gì được với những kết nối KHÔNG BAO GIỜ hoàn thành một request. Nó bảo vệ đám slot kết nối khỏi việc bị chiếm dụng thông thường.</span></div>
  <div class="lz-layer"><span class="lz-lname">client_*_timeout — THỜI LƯỢNG của sự dang dở</span><span class="lz-lnote">Chặn những kết nối đang mở mà không tiến triển. Đây là tuyến phòng thủ slowloris, và nó là cái DUY NHẤT trong ba cái lo được chuyện đó — đo ở trên, theo cả hai chiều.</span></div>
  <div class="lz-layer"><span class="lz-lname">client_max_body_size và các đệm — KÍCH THƯỚC</span><span class="lz-lnote">Chặn một request ngốn đĩa hay bộ nhớ không tương xứng với giá trị của nó. Bài 7.4 đem nó ra đo; nó là trục thứ TƯ và nó độc lập với cả ba cái trên.</span></div>
</div>
<div class="note-ct">
<p><strong>Bài học nằm dưới phép đo.</strong> Bốn chỉ thị, bốn tài nguyên khác nhau, và KHÔNG cái nào chồng lấn cái nào — nhưng tất cả đều được mô tả là "bảo vệ Nginx", nên người ta đặt MỘT cái rồi cho rằng mình đã được che chắn. Dòng giữa ở trên chính là bộ mặt của giả định đó khi đem ra thử: một giới hạn cấu hình ĐÚNG, thi hành ĐÚNG cái nó thi hành, và HOÀN TOÀN không liên quan tới cái đòn mà nó được triển khai để chống. Trước khi tin bất kỳ giới hạn nào, hãy viết ra nó ĐẾM tài nguyên gì, rồi hỏi xem cái thứ bạn đang lo có tiêu thụ tài nguyên đó không.</p>
</div>

<h3>🔬 Tự chạy lại</h3>
<p>Một upstream mất 1,5 s mỗi request, <code>limit_conn 2</code>, sáu request cùng lúc, script nhỏ giọt 20 kết nối có và không có <code>limit_conn</code> rồi với <code>client_header_timeout 2s</code>, rồi <code>limit_rate</code> trên một tệp 6 MB — trên nginx/1.24.0:</p>
<pre><code class="language-bash"><span class="tok-comment"># cham.js</span>
// upstream (cổng 9301): mỗi request mất 1,5 giây
require('http').createServer((req, res) =&gt; setTimeout(() =&gt; res.end('xong\\n'), 1500)).listen(9301, '127.0.0.1');</code></pre>
<pre><code class="language-bash">pid       /srv/logs/nginx.pid;
error_log /srv/logs/error.log;
events { worker_connections 1024; }
http {
  access_log off;
  limit_conn_zone $binary_remote_addr zone=ketnoi:10m;
  server { listen 8080; location / { limit_conn ketnoi 2; proxy_pass http://127.0.0.1:9301; } }        <span class="tok-comment">  # có limit_conn</span>
  server { listen 8081; location / { proxy_pass http://127.0.0.1:9301; } }                             <span class="tok-comment">  # không giới hạn</span>
  server { listen 8082; limit_conn ketnoi 2; location / { proxy_pass http://127.0.0.1:9301; } }        <span class="tok-comment">  # slowloris + limit_conn</span>
  server { listen 8083; client_header_timeout 2s; location / { proxy_pass http://127.0.0.1:9301; } }   <span class="tok-comment">  # slowloris + timeout 2s</span>
}</code></pre>
<pre><code class="language-bash"><span class="tok-comment"># cham-header.py</span>
<span class="tok-comment"># cham-header.py &lt;cổng&gt; — mở 20 kết nối, mỗi cái gửi MỘT dòng header mỗi 0,5 s, KHÔNG BAO GIỜ gửi dòng trống kết thúc (khuôn slowloris)</span>
import socket, sys, time
cong = int(sys.argv[1]); ds = []
for i in range(20):
    s = socket.create_connection(('127.0.0.1', cong)); s.send(b'GET / HTTP/1.1\\r\\nHost: x\\r\\n'); ds.append(s)
t0 = time.time()
while time.time() - t0 &lt; 8:
    for s in ds:
        try: s.send(b'X-a: b\\r\\n')
        except OSError: pass
    time.sleep(0.5)
song = 0
for s in ds:
    try:
        s.settimeout(0.2); s.send(b'X-a: b\\r\\n'); d = s.recv(1)
        song += 0 if d == b'' else 1
    except socket.timeout: song += 1
    except OSError: pass
print(f'sau 8s: con song {song}, bi dong {20 - song}')</code></pre>
<pre><code class="language-bash">pid       /srv/logs/rate.pid;
error_log /srv/logs/rate.log;
events {}
http {
  access_log off;
  root /srv/site;
  server { listen 8084; location / { limit_rate_after 2m; limit_rate 1m; } } <span class="tok-comment">  # 2 MB đầu hết tốc lực, phần sau 1 MB/s mỗi kết nối</span>
  server { listen 8085; }                                                     <span class="tok-comment">  # không bóp</span>
}</code></pre>
<div class="out">$ : &gt; /srv/logs/error.log; for p in 8080 8081; do printf 'cong %s: ' $p; for i in $(seq 6); do curl -s -o /dev/null -w '%{http_code}\\n' http://127.0.0.1:$p/ &amp; done | sort | uniq -c | awk '{printf "%s x %s  ", $1, $2}'; wait; echo; done
cong 8080: 2 x 200  4 x 503  
cong 8081: 6 x 200  
$ grep -m1 -o 'limiting connections by zone "ketnoi"' /srv/logs/error.log
limiting connections by zone "ketnoi"
$ for p in 8081 8082 8083; do printf 'cong %s: ' $p; python3 cham-header.py $p; done
cong 8081: sau 8s: con song 20, bi dong 0
cong 8082: sau 8s: con song 20, bi dong 0
cong 8083: sau 8s: con song 0, bi dong 20
$ for p in 8085 8084; do curl -s -o /dev/null -w "cong $p: %{size_download} byte trong %{time_total} s\\n" http://127.0.0.1:$p/to.bin; done
cong 8085: 6291456 byte trong 0.004147 s
cong 8084: 6291456 byte trong 4.245322 s</div>
<p>Hai trên sáu qua với <code>limit_conn 2</code>, không có thì cả sáu. Cả hai mươi kết nối nhỏ giọt đều sống sau 8 s, có hay không có <code>limit_conn</code>; timeout header 2 s đóng cả hai mươi. Tệp 6 MB mất 0,004 s khi không bóp và 4,25 s với <code>limit_rate_after 2m</code> + <code>limit_rate 1m</code> — 2 MB đầu hết tốc lực, rồi 1 MB/s.</p>
<h3>🔗 Bài liên quan ở khoá khác</h3>
<a class="link-card lien-ket-cheo" href="/courses/ddos-protection/learn?lessonSlug=ddos-4-2-slowloris" target="_blank" rel="noopener"><span class="lc-ico">🛡️</span><span class="lc-body"><span class="lc-title">DDoS Protection · 4.2 — Tấn công chậm: Slowloris và slow POST</span><span class="lc-sub">Chính cái đòn đó, và người anh em gửi thân chậm</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/ddos-protection/learn?lessonSlug=ddos-9-4-nginx-sau" target="_blank" rel="noopener"><span class="lc-ico">🛡️</span><span class="lc-body"><span class="lc-title">DDoS Protection · 9.4 — nginx vượt qua cơ bản: timeout, buffer, keepalive và mã 444</span><span class="lc-sub">Đám timeout như một tuyến phòng thủ, đi xa thêm một bước</span></span></a>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k"><code>limit_conn_zone</code> / <code>limit_conn</code></span><span class="v">Chặn số kết nối đang xử lý theo từng khoá — đếm sự đồng thời, không phải tần suất.</span></div>
  <div class="kv"><span class="k">Kết nối đang xử lý</span><span class="v">Cái đã đọc xong header request và đang được xử lý — loại duy nhất <code>limit_conn</code> đếm.</span></div>
  <div class="kv"><span class="k">Slowloris</span><span class="v">Nhiều kết nối nhỏ giọt header mãi mãi và không bao giờ xong, nên <code>limit_conn</code> không đếm chúng.</span></div>
  <div class="kv"><span class="k"><code>client_header_timeout</code></span><span class="v">Cắt một kết nối chậm hoàn tất header — chính là tuyến phòng thủ slowloris thật sự.</span></div>
  <div class="kv"><span class="k"><code>limit_rate</code> / <code>limit_rate_after</code></span><span class="v">Chặn băng thông mỗi kết nối; cho file nhỏ chạy hết tốc và bóp phần đuôi dài.</span></div>
  <div class="kv"><span class="k"><code>worker_connections</code></span><span class="v">Trần thật về tổng số kết nối mở; thông báo cạn của nó là dấu hiệu của đòn này.</span></div>
</div>
<h3>📌 Tóm tắt</h3>
<ul><li><code>limit_conn</code> chặn số kết nối đồng thời đã thành hình theo từng client — đúng cho endpoint chậm và tải xuống.</li><li>Nó chẳng làm gì với slowloris: kết nối nhỏ giọt không bao giờ bị đếm vì chưa request nào bắt đầu.</li><li>Phòng thủ slowloris là đặt <code>client_*_timeout</code> ngắn, đo ở đây đóng được cả hai mươi kết nối.</li><li>Bốn chỉ thị canh bốn tài nguyên khác nhau (tần suất, đồng thời, thời lượng, kích thước), không chồng nhau.</li><li>Đặt <code>limit_conn</code> rộng rãi (trình duyệt mở tới sáu); để dành giới hạn chặt cho tuyến tải xuống hoặc streaming.</li></ul>

<h3>Nguồn học cho bài này</h3>
<a class="link-card" href="https://nginx.org/en/docs/http/ngx_http_limit_conn_module.html" target="_blank" rel="noopener"><span class="lc-ico">🔗</span><span class="lc-body"><span class="lc-title">nginx — module limit_conn</span><span class="lc-sub">nginx.org · Kèm cái câu nói rõ những kết nối NÀO được đếm</span></span></a>
<a class="link-card" href="https://nginx.org/en/docs/http/ngx_http_core_module.html#client_header_timeout" target="_blank" rel="noopener"><span class="lc-ico">⏱️</span><span class="lc-body"><span class="lc-title">nginx — các timeout phía client</span><span class="lc-sub">nginx.org · client_header_timeout, client_body_timeout, send_timeout</span></span></a>
<a class="link-card" href="https://en.wikipedia.org/wiki/Slowloris_(computer_security)" target="_blank" rel="noopener"><span class="lc-ico">🐌</span><span class="lc-body"><span class="lc-title">Slowloris</span><span class="lc-sub">wikipedia.org · Hình dạng cái đòn được dựng lại trong phép đo ở trên</span></span></a>
<a class="link-card" href="/courses/linux-bash/learn${REF}"><span class="lc-ico">🐧</span><span class="lc-body"><span class="lc-title">Khoá CuongThai — Linux &amp; Bash</span><span class="lc-sub">File descriptor, ulimit, và đếm socket theo trạng thái bằng ss</span></span></a>
<a class="link-card codelab" href="/code-lab/tracks/nginx${REF}"><span class="lc-ico">🧪</span><span class="lc-body"><span class="lc-title">Code Lab — chặng "Nginx"</span><span class="lc-sub">Mở hai mươi socket nhỏ giọt và xem limit_conn phớt lờ từng cái một</span></span></a>
</div>
`,
    },

    /* ─────────────────────────── 7.4 ─────────────────────────── */
    {
      title: '7.4 — Request size, and the rejection that arrives before the upload|||7.4 — Kích thước request, và cú từ chối tới TRƯỚC lượt tải lên',
      slug: 'nginx-7-4-kich-thuoc-request',
      type: 'LESSON',
      description: 'client_max_body_size trả về 413 sau khi client mới gửi lên ĐÚNG 0 byte — nếu client khai Content-Length. Bỏ cái header đó đi và cùng một request ấy đẩy được 22,8MB lên dây trước khi bị đá. Bài này đo cả hai, và đó là khác biệt giữa một giới hạn bảo vệ băng thông và một giới hạn chỉ bảo vệ đĩa.',
      content: `
${G07_4}
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.4</span>
<h2>Request size, and the rejection that arrives before the upload</h2>
<p class="lead">A size limit sounds like the simplest of the four. It has one property worth knowing exactly, because it decides whether the limit is protecting your bandwidth or only your disk — and the answer depends on something the client chooses.</p>

<h3>Three uploads against a 20MB limit</h3>
<div class="out">client_max_body_size 20m;

  25MB, co Content-Length  -> 413, da GUI LEN 0 byte,           mat 0,0004s
  19MB, co Content-Length  -> 200, da gui len 19.000.000 byte,  mat 0,047s
  25MB, chunked (KHONG khai do dai)
                           -> 413, da GUI LEN 22.805.136 byte,  mat 0,025s
                                   ^^^^^^^^^^^^^^^^^^^^^^^^

  error.log: client intended to send too large body: 25000000 bytes
             client intended to send too large chunked body: 20967680+65524 bytes</div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">With Content-Length, the rejection is instant</span><span class="lz-d">Nginx reads the request headers, compares the declared length to the limit, and answers <code>413</code> before a single byte of body is accepted. Zero bytes uploaded, under a millisecond. The client's own upload is cancelled by the response.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">With chunked encoding it cannot know in advance</span><span class="lz-d">There is no declared length, so Nginx reads until the running total crosses the limit and only then rejects. Nearly 23MB (22,805,136 bytes) had already crossed the network. The limit still holds — nothing oversized reaches your application — but the bandwidth was spent.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">So the limit protects the backend always, and bandwidth usually</span><span class="lz-d">Which is the right way to think about it. An attacker who wants to waste your transfer costs simply omits <code>Content-Length</code>. If that matters, the defence is upstream of Nginx — a CDN or firewall rule — not this directive.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">The default is 1MB, and it is the wrong default for uploads</span><span class="lz-d"><code>client_max_body_size 1m;</code> is what you get if you say nothing, and it produces a <code>413</code> on the first photo somebody uploads. It is also the right default for an API that only receives JSON, so this is a per-location decision rather than a global one.</span></div>
</div>
<pre><code class="language-bash">http {
  client_max_body_size 1m;              <span class="tok-comment"># a tight default for the whole site</span>

  server {
    location /api/ { }                  <span class="tok-comment"># JSON: 1MB is more than enough</span>

    location /tai-len/ {
      client_max_body_size 50m;         <span class="tok-comment"># loosened ONLY here</span>
      client_body_buffer_size 128k;     <span class="tok-comment"># anything larger spills to disk</span>
      proxy_request_buffering on;       <span class="tok-comment"># read it FULLY before calling the backend</span>
      proxy_pass http://api;
    }
  }
}</code></pre>
<div class="pitfall">
<p><strong>Trap — a <code>413</code> from Nginx never reaches your application, so it never appears in your application's logs and your error tracking will not know it happened.</strong> The user sees an upload fail; your dashboard shows nothing; the backend was never called. It looks like a client-side bug and it is a one-line config difference. Two habits fix it: log <code>\$status</code> at the Nginx level into whatever aggregates your errors, so a spike of <code>413</code> is visible; and return a body the frontend can recognise — <code>error_page 413 = @qua-lon;</code> with a named location returning JSON means your upload UI can say "file too large" instead of "something went wrong". The default <code>413</code> is an HTML page, which a JSON client cannot parse and will report as a parsing error.</p>
</div>

<h3>The buffers behind it</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">client_body_buffer_size decides memory versus disk</span><span class="v">Bodies up to this size stay in memory; larger ones are written to <code>client_body_temp_path</code>. The default is two pages — 8 or 16KB — so most file uploads go through the disk. Raising it trades memory per concurrent upload for fewer writes, and the multiplication matters: 100 concurrent uploads at 1MB of buffer is 100MB.</span></div>
  <div class="kv"><span class="k">proxy_request_buffering on protects the backend</span><span class="v">The default. Nginx reads the whole body before opening the upstream connection, so a slow uploader never holds a backend worker — the mirror image of <code>proxy_buffering</code> for responses (Lesson 3.3). Turning it off is for streaming uploads, and it hands the slow-client problem straight to your application.</span></div>
  <div class="kv"><span class="k">large_client_header_buffers is a separate limit</span><span class="v">Headers, not body. The default is four buffers of 8KB, and a request exceeding it gets <code>414</code> or <code>400</code>. The usual cause is an enormous cookie or a very long URL, and the error log says <code>too big header</code> or <code>too long URI</code> in those words.</span></div>
  <div class="kv"><span class="k">The upload limit lives in two places</span><span class="v">Nginx and your application framework both have one, and the smaller wins. A <code>413</code> that persists after raising <code>client_max_body_size</code> is usually the framework's limit — Express, Nest and Multer all have their own default, and it is usually 100KB or 1MB.</span></div>
</div>

<h3>Sizing it for a real site</h3>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-lname">Start from what you actually accept</span><span class="lz-lnote">A photo from a modern phone is 3 to 12MB; a video is anything. Pick the number from the largest file you intend to support, add a margin, and enforce the real rule in the application where you can give a good error message.</span></div>
  <div class="lz-layer"><span class="lz-lname">Put the generous limit on one location only</span><span class="lz-lnote">If <code>50m</code> is at <code>http</code> level, every endpoint accepts 50MB — including the login form, which now lets one request occupy 50MB of disk before authentication has happened. Scope it to the upload route.</span></div>
  <div class="lz-layer"><span class="lz-lname">Combine it with limit_conn on the same location</span><span class="lz-lnote">A large limit plus no connection limit means one client can start twenty 50MB uploads at once. The two directives together bound the total — this is the pairing Lesson 7.3 was pointing at.</span></div>
  <div class="lz-layer"><span class="lz-lname">Check the disk the temp path is on</span><span class="lz-lnote"><code>client_body_temp_path</code> defaults to a directory under the Nginx prefix, which on many systems is the same disk as everything else. Concurrent large uploads can fill it, and a full disk takes down more than uploads.</span></div>
</div>
<div class="note-ct">
<p><strong>The measurement worth repeating on your own server.</strong> Send one request that exceeds your limit with <code>Content-Length</code>, and one without it, and compare <code>%{size_upload}</code>. The first should be zero. If both transfer the whole body, something between you and Nginx is buffering the request — a CDN, a load balancer — and your size limit is not saving the bandwidth you think it is.</p>
</div>

<h3>🔬 Run it yourself</h3>
<p>An upstream that counts the bytes it receives, <code>client_max_body_size 20m</code>, three uploads — then the default 413 vs <code>error_page 413</code>, a 20 KB body, and a 9 KB cookie and URL — on nginx/1.24.0:</p>
<pre><code class="language-bash"><span class="tok-comment"># nhan.js</span>
// upstream (cổng 9401): đọc hết thân, trả về số byte đã nhận
require('http').createServer((req, res) =&gt; { let n = 0; req.on('data', (c) =&gt; n += c.length); req.on('end', () =&gt; res.end(&#96;nhan \${n} byte\\n&#96;)); }).listen(9401, '127.0.0.1');</code></pre>
<pre><code class="language-bash">pid       /srv/logs/nginx.pid;
error_log /srv/logs/error.log;
events {}
http {
  access_log off;
  client_body_temp_path /srv/body;
  server {
    listen 8080;
    client_max_body_size 20m;
    location / { proxy_pass http://127.0.0.1:9401; }
  }
}</code></pre>
<pre><code class="language-bash">pid       /srv/logs/them.pid;
error_log /srv/logs/them.log warn;
events {}
http {
  access_log off;
  client_body_temp_path /srv/body2;
  server {
    listen 8081;
    client_max_body_size 20m;
    location / { proxy_pass http://127.0.0.1:9401; }                       <span class="tok-comment">  # 413 mặc định: trang HTML</span>
  }
  server {
    listen 8082;
    client_max_body_size 20m;
    error_page 413 = @qua_lon;                                             <span class="tok-comment">  # 413 thành JSON frontend đọc được</span>
    location / { proxy_pass http://127.0.0.1:9401; }
    location @qua_lon { default_type application/json; return 413 '{"loi":"tep_qua_lon","toi_da_mb":20}\\n'; }
  }
}</code></pre>
<div class="out">$ curl -s -o /dev/null -w '25MB, co Content-Length -&gt; %{http_code}, da GUI LEN %{size_upload} byte, mat %{time_total}s\\n' --data-binary @25mb.bin http://127.0.0.1:8080/
25MB, co Content-Length -&gt; 413, da GUI LEN 0 byte, mat 0.000419s
$ curl -s -o /dev/null -w '19MB, co Content-Length -&gt; %{http_code}, da GUI LEN %{size_upload} byte, mat %{time_total}s\\n' --data-binary @19mb.bin http://127.0.0.1:8080/
19MB, co Content-Length -&gt; 200, da GUI LEN 19000000 byte, mat 0.047076s
$ curl -s -o /dev/null -w '25MB, chunked           -&gt; %{http_code}, da GUI LEN %{size_upload} byte, mat %{time_total}s\\n' -H 'Transfer-Encoding: chunked' --data-binary @25mb.bin http://127.0.0.1:8080/
25MB, chunked           -&gt; 413, da GUI LEN 22805136 byte, mat 0.024936s
$ grep -o 'client intended to send too large[^,]*' /srv/logs/error.log | sort | uniq -c
      1 client intended to send too large body: 25000000 bytes
      1 client intended to send too large chunked body: 20967680+65524 bytes
$ curl -s --data-binary @25mb.bin http://127.0.0.1:8081/ | head -3
&lt;html&gt;
&lt;head&gt;&lt;title&gt;413 Request Entity Too Large&lt;/title&gt;&lt;/head&gt;
&lt;body&gt;
$ curl -s --data-binary @25mb.bin http://127.0.0.1:8082/
{"loi":"tep_qua_lon","toi_da_mb":20}
$ head -c 20000 /dev/zero &gt; 20kb.bin; curl -s -o /dev/null --data-binary @20kb.bin http://127.0.0.1:8081/; grep -o 'a client request body is buffered to a temporary file[^,]*' /srv/logs/them.log | head -1
a client request body is buffered to a temporary file /srv/body2/0000000001
$ printf 'cookie 9KB  -&gt; '; curl -s -o /dev/null -w '%{http_code}\\n' -H "Cookie: a=$(head -c 9000 /dev/zero | tr '\\0' x)" http://127.0.0.1:8081/
cookie 9KB  -&gt; 400
$ printf 'URI 9KB     -&gt; '; curl -s -o /dev/null -w '%{http_code}\\n' "http://127.0.0.1:8081/$(head -c 9000 /dev/zero | tr '\\0' a)"
URI 9KB     -&gt; 414</div>
<p>25MB with <code>Content-Length</code>: 413 after 0 bytes. 19MB: 200. 25MB chunked: 413 after 22,805,136 bytes — the two log lines tell them apart. The default 413 body is an HTML page (nginx 1.24 titles it <code>413 Request Entity Too Large</code>); with <code>error_page 413 = @qua_lon</code> the client got JSON. A 20 KB body was already written to a temp file. A 9 KB cookie got 400, a 9 KB URL got 414.</p>
<h3>🔗 Related lessons in other courses</h3>
<a class="link-card lien-ket-cheo" href="/courses/system-design/learn?lessonSlug=sysd-11-1-upload" target="_blank" rel="noopener"><span class="lc-ico">🏗️</span><span class="lc-body"><span class="lc-title">System Design · 11.1 — Resumable uploads straight to object storage</span><span class="lc-sub">Large files that never pass through your server</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/networking-for-developers/learn?lessonSlug=netdev-8-4-gioi-han-cdn" target="_blank" rel="noopener"><span class="lc-ico">🌐</span><span class="lc-body"><span class="lc-title">Networking for Developers · 8.4 — CDN limits: timeouts, body size and dynamic content</span><span class="lc-sub">The size limit one layer in front of nginx</span></span></a>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k"><code>client_max_body_size</code></span><span class="v">The body-size ceiling; over it Nginx returns <code>413</code>. Default 1MB.</span></div>
  <div class="kv"><span class="k">413 Payload Too Large</span><span class="v">The rejection; it never reaches your app, so it never shows in application logs.</span></div>
  <div class="kv"><span class="k">Content-Length vs chunked</span><span class="v">With a declared length the <code>413</code> is instant (0 bytes); chunked must be read until it overflows.</span></div>
  <div class="kv"><span class="k"><code>client_body_buffer_size</code></span><span class="v">Decides whether a body stays in memory or spills to a temp file on disk.</span></div>
  <div class="kv"><span class="k"><code>proxy_request_buffering</code></span><span class="v">On (default): read the whole body before calling upstream, shielding the backend from slow uploaders.</span></div>
  <div class="kv"><span class="k"><code>large_client_header_buffers</code></span><span class="v">A separate limit for headers and the URL; over it gives <code>414</code> or <code>400</code>.</span></div>
</div>
<h3>📌 Summary</h3>
<ul><li><code>client_max_body_size</code> always protects the backend; it protects bandwidth only when Content-Length is sent.</li><li>With Content-Length the <code>413</code> is instant and zero bytes upload; chunked uploads waste the bandwidth first.</li><li>The default 1MB is right for a JSON API and wrong for uploads — make it a per-location decision.</li><li>A <code>413</code> never reaches the app, so log <code>\$status</code> at Nginx and return a JSON body the frontend can parse.</li><li>The upload limit exists in both Nginx and the framework; the smaller one wins.</li></ul>

<h3>Learning sources for this lesson</h3>
<a class="link-card" href="https://nginx.org/en/docs/http/ngx_http_core_module.html#client_max_body_size" target="_blank" rel="noopener"><span class="lc-ico">📏</span><span class="lc-body"><span class="lc-title">nginx — client_max_body_size and the body buffers</span><span class="lc-sub">nginx.org · Including the note about when 413 is returned</span></span></a>
<a class="link-card" href="https://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_request_buffering" target="_blank" rel="noopener"><span class="lc-ico">📥</span><span class="lc-body"><span class="lc-title">nginx — proxy_request_buffering</span><span class="lc-sub">nginx.org · The upload-side mirror of response buffering</span></span></a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Transfer-Encoding" target="_blank" rel="noopener"><span class="lc-ico">📦</span><span class="lc-body"><span class="lc-title">MDN — Transfer-Encoding: chunked</span><span class="lc-sub">developer.mozilla.org · Why there is no Content-Length to check against</span></span></a>
<a class="link-card" href="/courses/nodejs/learn${REF}"><span class="lc-ico">🟩</span><span class="lc-body"><span class="lc-title">CuongThai course — Node.js</span><span class="lc-sub">The framework's own body limit, and why raising Nginx's alone does not help</span></span></a>
<a class="link-card codelab" href="/code-lab/tracks/nginx${REF}"><span class="lc-ico">🧪</span><span class="lc-body"><span class="lc-title">Code Lab — track "Nginx"</span><span class="lc-sub">Send an oversized upload with and without Content-Length and compare the bytes sent</span></span></a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.4</span>
<h2>Kích thước request, và cú từ chối tới TRƯỚC lượt tải lên</h2>
<p class="lead">Một giới hạn kích thước nghe như cái đơn giản nhất trong bốn cái. Nó có MỘT tính chất đáng biết cho chính xác, vì tính chất đó quyết định giới hạn ấy đang bảo vệ BĂNG THÔNG của bạn hay chỉ bảo vệ cái ĐĨA — và câu trả lời tuỳ vào một thứ do CLIENT chọn.</p>

<h3>Ba lượt tải lên với trần 20MB</h3>
<div class="out">client_max_body_size 20m;

  25MB, co Content-Length  -> 413, da GUI LEN 0 byte,           mat 0,0004s
  19MB, co Content-Length  -> 200, da gui len 19.000.000 byte,  mat 0,047s
  25MB, chunked (KHONG khai do dai)
                           -> 413, da GUI LEN 22.805.136 byte,  mat 0,025s
                                   ^^^^^^^^^^^^^^^^^^^^^^^^

  error.log: client intended to send too large body: 25000000 bytes
             client intended to send too large chunked body: 20967680+65524 bytes</div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Có Content-Length thì cú từ chối là TỨC THÌ</span><span class="lz-d">Nginx đọc header của request, so cái độ dài đã khai với cái trần, rồi đáp <code>413</code> TRƯỚC khi nhận lấy một byte thân nào. Không byte nào được tải lên, chưa tới một mili giây. Lượt tải lên của chính client bị chính cái phản hồi ấy huỷ.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Với mã hoá chunked thì nó KHÔNG biết trước được</span><span class="lz-d">Không có độ dài nào được khai, nên Nginx đọc cho tới khi tổng đang chạy vượt trần rồi mới từ chối. Gần 23MB (22.805.136 byte) đã kịp băng qua mạng. Cái giới hạn vẫn ĐỨNG — không có gì quá cỡ tới được ứng dụng của bạn — nhưng băng thông thì đã tiêu.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Nên giới hạn này LUÔN bảo vệ backend, còn băng thông thì THƯỜNG THƯỜNG</span><span class="lz-d">Đó là cách nghĩ đúng về nó. Một kẻ tấn công muốn đốt phí truyền dữ liệu của bạn chỉ việc BỎ <code>Content-Length</code> đi. Nếu điều đó có nghĩa lý thì tuyến phòng thủ nằm ở TRƯỚC Nginx — một CDN hay một luật tường lửa — chứ không phải ở chỉ thị này.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Mặc định là 1MB, và đó là mặc định SAI cho việc tải file</span><span class="lz-d"><code>client_max_body_size 1m;</code> là thứ bạn nhận nếu không nói gì, và nó sinh ra một cú <code>413</code> ngay tấm ảnh đầu tiên ai đó tải lên. Nó cũng là mặc định ĐÚNG cho một API chỉ nhận JSON, nên đây là quyết định theo TỪNG location chứ không phải toàn cục.</span></div>
</div>
<pre><code class="language-bash">http {
  client_max_body_size 1m;              <span class="tok-comment"># mặc định chặt cho toàn site</span>

  server {
    location /api/ { }                  <span class="tok-comment"># JSON: 1MB là quá đủ</span>

    location /tai-len/ {
      client_max_body_size 50m;         <span class="tok-comment"># CHỈ ở đây mới nới</span>
      client_body_buffer_size 128k;     <span class="tok-comment"># lớn hơn thì tràn ra đĩa</span>
      proxy_request_buffering on;       <span class="tok-comment"># đọc XONG rồi mới gọi backend</span>
      proxy_pass http://api;
    }
  }
}</code></pre>
<div class="pitfall">
<p><strong>Bẫy — một cú <code>413</code> do Nginx trả thì KHÔNG BAO GIỜ tới được ứng dụng của bạn, nên nó không xuất hiện trong log của ứng dụng và hệ theo dõi lỗi của bạn cũng chẳng biết là nó đã xảy ra.</strong> Người dùng thấy lượt tải lên thất bại; bảng điều khiển của bạn chẳng hiện gì; backend chưa từng bị gọi. Nó trông như một con lỗi ở phía client và nó là một khác biệt cấu hình MỘT dòng. Hai thói quen chữa được: hãy ghi <code>\$status</code> ở tầng Nginx vào bất cứ thứ gì đang gom lỗi của bạn, để một chùm <code>413</code> hiện ra được; và trả về một cái THÂN mà frontend nhận ra được — <code>error_page 413 = @qua-lon;</code> với một named location trả về JSON nghĩa là giao diện tải file của bạn nói được "tệp quá lớn" thay vì "có gì đó sai sai". Cú <code>413</code> mặc định là một trang HTML, thứ mà một client JSON không phân tích nổi và sẽ báo là lỗi phân tích cú pháp.</p>
</div>

<h3>Đám đệm đứng sau nó</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">client_body_buffer_size quyết định BỘ NHỚ hay ĐĨA</span><span class="v">Thân nhỏ hơn cỡ này thì nằm trong bộ nhớ; lớn hơn thì được ghi ra <code>client_body_temp_path</code>. Mặc định là hai trang bộ nhớ — 8 hoặc 16KB — nên phần lớn lượt tải file đều đi qua đĩa. Nâng nó lên là đổi bộ nhớ theo TỪNG lượt tải đồng thời lấy ít lượt ghi hơn, và phép nhân rất quan trọng: 100 lượt tải đồng thời với đệm 1MB là 100MB.</span></div>
  <div class="kv"><span class="k">proxy_request_buffering on bảo vệ backend</span><span class="v">Đây là mặc định. Nginx đọc TRỌN cái thân rồi mới mở kết nối lên upstream, nên một người tải lên chậm KHÔNG BAO GIỜ giữ một worker của backend — đúng hình ảnh soi gương của <code>proxy_buffering</code> ở phía phản hồi (Bài 3.3). Tắt nó đi là dành cho tải lên dạng chảy dần, và nó ném thẳng bài toán client-chậm sang cho ứng dụng của bạn.</span></div>
  <div class="kv"><span class="k">large_client_header_buffers là một giới hạn RIÊNG</span><span class="v">Cho HEADER, không phải cho thân. Mặc định là bốn cái đệm 8KB, và một request vượt qua đó nhận <code>414</code> hoặc <code>400</code>. Nguyên nhân thường gặp là một cái cookie khổng lồ hay một cái URL rất dài, và error log nói đúng chữ <code>too big header</code> hoặc <code>too long URI</code>.</span></div>
  <div class="kv"><span class="k">Giới hạn tải lên nằm ở HAI chỗ</span><span class="v">Nginx và framework của ứng dụng đều có một cái, và cái NHỎ hơn thắng. Một cú <code>413</code> vẫn còn sau khi bạn đã nâng <code>client_max_body_size</code> thì thường là giới hạn của framework — Express, Nest và Multer đều có mặc định riêng, và nó thường là 100KB hoặc 1MB.</span></div>
</div>

<h3>Định cỡ nó cho một site thật</h3>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-lname">Hãy xuất phát từ thứ bạn THẬT SỰ nhận</span><span class="lz-lnote">Một tấm ảnh từ điện thoại hiện đại là 3 tới 12MB; một cái video thì bao nhiêu cũng có. Hãy chọn con số theo tệp LỚN NHẤT bạn định hỗ trợ, cộng một khoảng dư, rồi thi hành cái luật THẬT ở trong ứng dụng nơi bạn báo lỗi tử tế được.</span></div>
  <div class="lz-layer"><span class="lz-lname">Đặt cái trần rộng rãi vào ĐÚNG MỘT location</span><span class="lz-lnote">Nếu <code>50m</code> nằm ở tầng <code>http</code> thì MỌI điểm cuối đều nhận 50MB — kể cả cái biểu mẫu đăng nhập, thứ mà giờ cho phép một request chiếm 50MB đĩa TRƯỚC KHI có bất kỳ phép xác thực nào. Hãy khoanh nó vào đúng tuyến tải file.</span></div>
  <div class="lz-layer"><span class="lz-lname">Ghép nó với limit_conn trên cùng location đó</span><span class="lz-lnote">Một cái trần lớn cộng không có giới hạn kết nối nghĩa là MỘT client mở được hai mươi lượt tải 50MB cùng lúc. Hai chỉ thị đi cùng nhau mới chặn được tổng — đó chính là cặp mà Bài 7.3 đang chỉ tới.</span></div>
  <div class="lz-layer"><span class="lz-lname">Hãy kiểm cái ĐĨA mà đường tạm nằm trên đó</span><span class="lz-lnote"><code>client_body_temp_path</code> mặc định là một thư mục nằm dưới tiền tố cài Nginx, mà trên nhiều hệ thống thì đó cũng là cái đĩa chứa mọi thứ khác. Nhiều lượt tải lớn đồng thời có thể làm đầy nó, và một cái đĩa đầy thì hạ gục nhiều thứ hơn là chỉ mỗi việc tải file.</span></div>
</div>
<div class="note-ct">
<p><strong>Phép đo đáng lặp lại trên máy chủ của bạn.</strong> Gửi một request vượt trần CÓ <code>Content-Length</code>, và một cái KHÔNG có, rồi so <code>%{size_upload}</code>. Cái đầu tiên PHẢI bằng không. Nếu cả hai đều đẩy trọn cái thân đi thì có thứ gì đó nằm giữa bạn và Nginx đang đệm cái request — một CDN, một bộ cân bằng tải — và cái giới hạn kích thước của bạn không tiết kiệm được lượng băng thông mà bạn tưởng.</p>
</div>

<h3>🔬 Tự chạy lại</h3>
<p>Một upstream đếm số byte nó nhận, <code>client_max_body_size 20m</code>, ba lượt tải lên — rồi 413 mặc định so với <code>error_page 413</code>, một thân 20 KB, và cookie cùng URL 9 KB — trên nginx/1.24.0:</p>
<pre><code class="language-bash"><span class="tok-comment"># nhan.js</span>
// upstream (cổng 9401): đọc hết thân, trả về số byte đã nhận
require('http').createServer((req, res) =&gt; { let n = 0; req.on('data', (c) =&gt; n += c.length); req.on('end', () =&gt; res.end(&#96;nhan \${n} byte\\n&#96;)); }).listen(9401, '127.0.0.1');</code></pre>
<pre><code class="language-bash">pid       /srv/logs/nginx.pid;
error_log /srv/logs/error.log;
events {}
http {
  access_log off;
  client_body_temp_path /srv/body;
  server {
    listen 8080;
    client_max_body_size 20m;
    location / { proxy_pass http://127.0.0.1:9401; }
  }
}</code></pre>
<pre><code class="language-bash">pid       /srv/logs/them.pid;
error_log /srv/logs/them.log warn;
events {}
http {
  access_log off;
  client_body_temp_path /srv/body2;
  server {
    listen 8081;
    client_max_body_size 20m;
    location / { proxy_pass http://127.0.0.1:9401; }                       <span class="tok-comment">  # 413 mặc định: trang HTML</span>
  }
  server {
    listen 8082;
    client_max_body_size 20m;
    error_page 413 = @qua_lon;                                             <span class="tok-comment">  # 413 thành JSON frontend đọc được</span>
    location / { proxy_pass http://127.0.0.1:9401; }
    location @qua_lon { default_type application/json; return 413 '{"loi":"tep_qua_lon","toi_da_mb":20}\\n'; }
  }
}</code></pre>
<div class="out">$ curl -s -o /dev/null -w '25MB, co Content-Length -&gt; %{http_code}, da GUI LEN %{size_upload} byte, mat %{time_total}s\\n' --data-binary @25mb.bin http://127.0.0.1:8080/
25MB, co Content-Length -&gt; 413, da GUI LEN 0 byte, mat 0.000419s
$ curl -s -o /dev/null -w '19MB, co Content-Length -&gt; %{http_code}, da GUI LEN %{size_upload} byte, mat %{time_total}s\\n' --data-binary @19mb.bin http://127.0.0.1:8080/
19MB, co Content-Length -&gt; 200, da GUI LEN 19000000 byte, mat 0.047076s
$ curl -s -o /dev/null -w '25MB, chunked           -&gt; %{http_code}, da GUI LEN %{size_upload} byte, mat %{time_total}s\\n' -H 'Transfer-Encoding: chunked' --data-binary @25mb.bin http://127.0.0.1:8080/
25MB, chunked           -&gt; 413, da GUI LEN 22805136 byte, mat 0.024936s
$ grep -o 'client intended to send too large[^,]*' /srv/logs/error.log | sort | uniq -c
      1 client intended to send too large body: 25000000 bytes
      1 client intended to send too large chunked body: 20967680+65524 bytes
$ curl -s --data-binary @25mb.bin http://127.0.0.1:8081/ | head -3
&lt;html&gt;
&lt;head&gt;&lt;title&gt;413 Request Entity Too Large&lt;/title&gt;&lt;/head&gt;
&lt;body&gt;
$ curl -s --data-binary @25mb.bin http://127.0.0.1:8082/
{"loi":"tep_qua_lon","toi_da_mb":20}
$ head -c 20000 /dev/zero &gt; 20kb.bin; curl -s -o /dev/null --data-binary @20kb.bin http://127.0.0.1:8081/; grep -o 'a client request body is buffered to a temporary file[^,]*' /srv/logs/them.log | head -1
a client request body is buffered to a temporary file /srv/body2/0000000001
$ printf 'cookie 9KB  -&gt; '; curl -s -o /dev/null -w '%{http_code}\\n' -H "Cookie: a=$(head -c 9000 /dev/zero | tr '\\0' x)" http://127.0.0.1:8081/
cookie 9KB  -&gt; 400
$ printf 'URI 9KB     -&gt; '; curl -s -o /dev/null -w '%{http_code}\\n' "http://127.0.0.1:8081/$(head -c 9000 /dev/zero | tr '\\0' a)"
URI 9KB     -&gt; 414</div>
<p>25MB có <code>Content-Length</code>: 413 sau 0 byte. 19MB: 200. 25MB chunked: 413 sau 22.805.136 byte — hai dòng log phân biệt được hai ca. Thân 413 mặc định là trang HTML (nginx 1.24 đặt tiêu đề <code>413 Request Entity Too Large</code>); với <code>error_page 413 = @qua_lon</code> client nhận JSON. Thân 20 KB đã bị ghi ra tệp tạm. Cookie 9 KB nhận 400, URL 9 KB nhận 414.</p>
<h3>🔗 Bài liên quan ở khoá khác</h3>
<a class="link-card lien-ket-cheo" href="/courses/system-design/learn?lessonSlug=sysd-11-1-upload" target="_blank" rel="noopener"><span class="lc-ico">🏗️</span><span class="lc-body"><span class="lc-title">System Design · 11.1 — Tải lên nối tiếp được thẳng vào lưu trữ đối tượng</span><span class="lc-sub">Tệp lớn không bao giờ đi qua máy chủ của bạn</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/networking-for-developers/learn?lessonSlug=netdev-8-4-gioi-han-cdn" target="_blank" rel="noopener"><span class="lc-ico">🌐</span><span class="lc-body"><span class="lc-title">Networking for Developers · 8.4 — Giới hạn của CDN: timeout, kích thước và nội dung động</span><span class="lc-sub">Giới hạn kích thước ở tầng đứng trước nginx</span></span></a>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k"><code>client_max_body_size</code></span><span class="v">Trần kích thước thân; vượt trần Nginx trả <code>413</code>. Mặc định 1MB.</span></div>
  <div class="kv"><span class="k">413 Payload Too Large</span><span class="v">Cú từ chối; nó không tới được ứng dụng nên không hiện trong log ứng dụng.</span></div>
  <div class="kv"><span class="k">Content-Length vs chunked</span><span class="v">Có khai độ dài thì <code>413</code> tức thì (0 byte); chunked phải đọc tới khi tràn.</span></div>
  <div class="kv"><span class="k"><code>client_body_buffer_size</code></span><span class="v">Quyết định thân nằm trong bộ nhớ hay tràn ra tệp tạm trên đĩa.</span></div>
  <div class="kv"><span class="k"><code>proxy_request_buffering</code></span><span class="v">Bật (mặc định): đọc trọn thân rồi mới gọi upstream, che backend khỏi người tải chậm.</span></div>
  <div class="kv"><span class="k"><code>large_client_header_buffers</code></span><span class="v">Giới hạn riêng cho header và URL; vượt thì trả <code>414</code> hoặc <code>400</code>.</span></div>
</div>
<h3>📌 Tóm tắt</h3>
<ul><li><code>client_max_body_size</code> luôn bảo vệ backend; chỉ bảo vệ băng thông khi client gửi Content-Length.</li><li>Có Content-Length thì <code>413</code> tức thì và tải lên 0 byte; tải chunked đốt băng thông trước đã.</li><li>Mặc định 1MB đúng cho API JSON và sai cho tải file — hãy biến nó thành quyết định theo từng location.</li><li>Cú <code>413</code> không tới được ứng dụng, nên ghi <code>\$status</code> ở Nginx và trả thân JSON mà frontend đọc được.</li><li>Giới hạn tải lên tồn tại ở cả Nginx lẫn framework; cái nhỏ hơn thắng.</li></ul>

<h3>Nguồn học cho bài này</h3>
<a class="link-card" href="https://nginx.org/en/docs/http/ngx_http_core_module.html#client_max_body_size" target="_blank" rel="noopener"><span class="lc-ico">📏</span><span class="lc-body"><span class="lc-title">nginx — client_max_body_size và các đệm thân</span><span class="lc-sub">nginx.org · Kèm ghi chú về việc khi nào 413 được trả về</span></span></a>
<a class="link-card" href="https://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_request_buffering" target="_blank" rel="noopener"><span class="lc-ico">📥</span><span class="lc-body"><span class="lc-title">nginx — proxy_request_buffering</span><span class="lc-sub">nginx.org · Ảnh soi gương phía tải-lên của việc đệm phản hồi</span></span></a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Transfer-Encoding" target="_blank" rel="noopener"><span class="lc-ico">📦</span><span class="lc-body"><span class="lc-title">MDN — Transfer-Encoding: chunked</span><span class="lc-sub">developer.mozilla.org · Vì sao không có Content-Length nào để đem ra so</span></span></a>
<a class="link-card" href="/courses/nodejs/learn${REF}"><span class="lc-ico">🟩</span><span class="lc-body"><span class="lc-title">Khoá CuongThai — Node.js</span><span class="lc-sub">Giới hạn thân của chính framework, và vì sao chỉ nâng của Nginx thì không đủ</span></span></a>
<a class="link-card codelab" href="/code-lab/tracks/nginx${REF}"><span class="lc-ico">🧪</span><span class="lc-body"><span class="lc-title">Code Lab — chặng "Nginx"</span><span class="lc-sub">Gửi một lượt tải quá cỡ có và không có Content-Length rồi so số byte đã gửi</span></span></a>
</div>
`,
    },

    /* ─────────────────────────── 7.5 ─────────────────────────── */
    {
      title: '7.5 — A protection layer, assembled and measured|||7.5 — Một lớp phòng thủ, ráp lại và đem đo',
      slug: 'nginx-7-5-lop-phong-thu',
      type: 'LESSON',
      description: 'Ghép cả bốn trục thành một cấu hình cho một API thật rồi đo từng tuyến. Kết quả đúng như thiết kế ở bốn dòng, và ở dòng thứ năm thì một lượt tải file hợp lệ ăn 429 — vì nó dùng CHUNG vùng với API, một chi tiết chỉ lộ ra khi đem đo.',
      content: `
${G07_5}
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.5</span>
<h2>A protection layer, assembled and measured</h2>
<p class="lead">Four axes, four lessons, and the only way to know they work together is to build the thing and probe it. This is that config, and one of the probes found a real interaction that reading the file would not have shown.</p>

<h3>The config</h3>
<pre><code class="language-bash">http {
  <span class="tok-comment"># 1) IDENTITY — fix $remote_addr FIRST, and only then is every limit correct (7.2)</span>
  set_real_ip_from 10.0.0.0/8;      <span class="tok-comment"># YOUR proxies only</span>
  real_ip_header    X-Forwarded-For;
  real_ip_recursive on;

  <span class="tok-comment"># 2) ZONES — one zone per purpose</span>
  limit_req_zone  \$binary_remote_addr zone=chung:10m     rate=20r/s;
  limit_req_zone  \$binary_remote_addr zone=login:10m  rate=10r/m;
  limit_req_zone  \$binary_remote_addr zone=upload:10m    rate=2r/s;
  limit_conn_zone \$binary_remote_addr zone=ket:10m;

  <span class="tok-comment"># 3) The RIGHT STATUS CODE (7.1)</span>
  limit_req_status  429;
  limit_conn_status 429;

  <span class="tok-comment"># 4) TIME — against slowloris (7.3)</span>
  client_header_timeout 10s;
  client_body_timeout   10s;
  send_timeout          10s;
  keepalive_timeout     30s;

  <span class="tok-comment"># 5) SIZE — tight by default, loosened exactly where needed (7.4)</span>
  client_max_body_size 1m;

  server {
    limit_conn ket 20;                        <span class="tok-comment"># the shared cap per IP</span>

    location /api/dang-nhap {
      limit_req zone=login burst=3 nodelay;
      add_header Retry-After 6 always;
      proxy_pass http://api;
    }
    location /api/ {
      limit_req zone=chung burst=40 nodelay;  <span class="tok-comment"># lets a full page load through</span>
      proxy_pass http://api;
    }
    location /tai-len/ {
      limit_req zone=upload burst=5;          <span class="tok-comment"># ITS OWN ZONE — see below</span>
      limit_conn ket 2;
      client_max_body_size 50m;
      proxy_pass http://api;
    }
  }
}</code></pre>

<h3>Every route, probed</h3>
<div class="out">/api/ (20r/s, burst 40 nodelay), ban 50 request LAN LUOT
   -> 200: 44   429: 6
/api/ ban 50 request CUNG LUC (50 ket noi song song)
   -> 200: 28   429: 22     (16 cai trong do do limit_conn ket 20)

/api/dang-nhap (10r/phut, burst 3 nodelay), ban 8 request
   -> 200 200 200 200 429 429 429 429
      Retry-After: 6

/tai-len/ voi than 2MB (tran 50m)   -> 200
/tai-len/ voi than 60MB             -> 413, da GUI LEN 0 byte
/api/ voi than 2MB (tran 1m)        -> 413</div>
<div class="callout ok">
<p><strong>Four of the five are exactly what the config says.</strong> The general API, probed one request after another, let 44 of 50 through and trimmed only the tail. Fired as 50 SIMULTANEOUS connections it let 28 through — and 16 of the 22 refusals came from <code>limit_conn ket 20</code>, not from the rate limit. A browser reuses six connections (one with HTTP/2) rather than opening fifty, so probe the way your clients really connect. The login route allows four attempts and then refuses with a <code>Retry-After</code> the client can act on. The upload route accepts a real file and rejects an absurd one before a byte of it leaves the client. And the same absurd file sent to the API route is rejected by the tighter default, because the generous limit is scoped to one location rather than sitting at <code>http</code> level.</p>
</div>

<h3>And the row that was not</h3>
<div class="out">Ban 45 request vao /api/, roi NGAY LAP TUC mot lan tai len 2MB:

   /tai-len/  ->  429        &lt;-- mot luot tai len HOP LE bi tu choi
   error.log: limiting requests, excess: 40.440 by zone "chung",
              request: "POST /tai-len/x"

Nghi 3 giay cho xo rot lai, roi gui LAI dung request do:
   /tai-len/  ->  200</div>
<div class="pitfall">
<p><strong>Trap — two locations that name the same <code>limit_req</code> zone share one bucket, so traffic to one can exhaust the other.</strong> The first version of the config above used <code>zone=chung</code> in both <code>/api/</code> and <code>/tai-len/</code>, and the error log names it: a <code>POST</code> to the upload route rejected "by zone chung" with an excess accumulated entirely by API calls. In production that is a user whose upload fails because the page they were on made a lot of API requests — a bug report that will be filed as "uploads are flaky" and will not reproduce when tested alone. The fix is one word: a separate zone per purpose, as the config now shows. The general rule is that a zone is a shared budget, so two things should only share one when you actively want them to compete.</p>
</div>

<h3>Two other things the probes showed</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">The body spill is visible in the error log</span><span class="v"><code>a client request body is buffered to a temporary file /tmp/.../0000000002</code> at <code>warn</code> level. That message names the file <code>client_body_buffer_size</code> was too small for, and a lot of them means the buffer is undersized for what you actually receive — Lesson 7.4's setting, with a signal to tune it by.</span></div>
  <div class="kv"><span class="k">An upstream that answers without reading the body breaks the upload</span><span class="v">One probe returned <code>502</code> with <code>writev() failed (32: Broken pipe) while sending request to upstream</code>. That was the test upstream replying and closing before Nginx finished sending 2MB — an artefact of a three-line handler, and also a real pattern: a backend that rejects a request early must still drain the body or the proxy sees a broken pipe.</span></div>
  <div class="kv"><span class="k">limit_conn at server level and location level both apply</span><span class="v">The upload route has <code>limit_conn ket 2</code> and inherits nothing — it replaces, per the array rule from Lesson 2.3. The <code>server</code>-level <code>limit_conn ket 20</code> does not stack with it; the location's own directive is the one in force.</span></div>
  <div class="kv"><span class="k">Every limit here is per Nginx instance</span><span class="v">Three servers behind a load balancer enforce three copies of each number. If the limit exists to protect a shared backend, divide the configured value by the number of instances, or move the limit to something both instances can see.</span></div>
</div>

<h3>What this layer does not do</h3>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-lname">It does not stop a distributed attack</span><span class="lz-lnote">Every limit here is per client key. Ten thousand addresses each making one request per second are, individually, all within every limit. That is what a CDN or a scrubbing service is for, and no amount of Nginx configuration substitutes for it.</span></div>
  <div class="lz-layer"><span class="lz-lname">It does not know what a request means</span><span class="lz-lnote">Nginx cannot tell a login attempt that succeeded from one that failed, so "five failed logins then lock the account" belongs in the application. The proxy limit is a blunt ceiling underneath that, not a replacement for it.</span></div>
  <div class="lz-layer"><span class="lz-lname">It does not protect what it does not see</span><span class="lz-lnote">A backend reachable on its own port bypasses all of this. Bind application servers to localhost or a private network, and check with <code>ss -ltn</code> that nothing is listening on a public interface — the strongest limit is irrelevant if there is a way around it.</span></div>
  <div class="lz-layer"><span class="lz-lname">It is not finished until you have tested it</span><span class="lz-lnote">Five probes found four correct behaviours and one wrong one. That ratio is normal, and it is the argument for probing rather than reviewing — the shared-zone bug was fully visible in the config and nobody reading it would have noticed.</span></div>
</div>
<div class="note-ct">
<p><strong>The order to build this in.</strong> Identity first (<code>real_ip</code>), because every limit keyed on the wrong address is wrong in a way that looks like it is working. Then sizes and timeouts, which have no downside and no tuning. Then rate limits, one zone per purpose, with numbers taken from your own access log. Then probe every route — including the failures — and read the error log while you do it, because it names the zone, the excess and the file in words you can act on.</p>
</div>

<h3>🔬 Run it yourself</h3>
<p>The whole layer on port 8080 and the shared-zone version on 8081, an upstream that drains the body and answers 200, every route probed — on nginx/1.24.0:</p>
<pre><code class="language-bash"><span class="tok-comment"># api.js</span>
// upstream "api" (cổng 9501): đọc hết thân rồi trả 200
require('http').createServer((req, res) =&gt; { req.on('data', () =&gt; {}); req.on('end', () =&gt; res.end('ok\\n')); }).listen(9501, '127.0.0.1');</code></pre>
<pre><code class="language-bash">pid       /srv/logs/nginx.pid;
error_log /srv/logs/error.log;
events {}
http {
  access_log off;
  upstream api { server 127.0.0.1:9501; }
  set_real_ip_from 10.0.0.0/8;        <span class="tok-comment">  # CHỈ proxy của bạn (ở lab: không ai ⇒ $remote_addr giữ nguyên)</span>
  real_ip_header    X-Forwarded-For;
  real_ip_recursive on;
  limit_req_zone  $binary_remote_addr zone=chung:10m  rate=20r/s;
  limit_req_zone  $binary_remote_addr zone=login:10m  rate=10r/m;
  limit_req_zone  $binary_remote_addr zone=upload:10m rate=2r/s;
  limit_conn_zone $binary_remote_addr zone=ket:10m;
  limit_req_status  429;
  limit_conn_status 429;
  client_header_timeout 10s;
  client_body_timeout   10s;
  send_timeout          10s;
  keepalive_timeout     30s;
  client_max_body_size 1m;
  client_body_temp_path /srv/body;
  server {                                 <span class="tok-comment">  # 8080: ĐÚNG — mỗi mục đích một vùng</span>
    listen 8080;
    limit_conn ket 20;
    location /api/dang-nhap { limit_req zone=login burst=3 nodelay; add_header Retry-After 6 always; proxy_pass http://api; }
    location /api/          { limit_req zone=chung burst=40 nodelay; proxy_pass http://api; }
    location /tai-len/      { limit_req zone=upload burst=5; limit_conn ket 2; client_max_body_size 50m; proxy_pass http://api; }
  }
  server {                                 <span class="tok-comment">  # 8081: SAI — tải lên dùng CHUNG vùng với /api/</span>
    listen 8081;
    location /api/          { limit_req zone=chung burst=40 nodelay; proxy_pass http://api; }
    location /tai-len/      { limit_req zone=chung burst=40 nodelay; client_max_body_size 50m; proxy_pass http://api; }
  }
}</code></pre>
<div class="out">$ printf '/api/ ban 50 request CUNG LUC      -&gt; '; for i in $(seq 50); do curl -s -o /dev/null -w '%{http_code}\\n' http://127.0.0.1:8080/api/x &amp; done | sort | uniq -c | awk '{printf "%s: %s   ", $2, $1}'; echo
/api/ ban 50 request CUNG LUC      -&gt; 200: 28   429: 22   
$ grep -c 'limiting connections by zone "ket"' /srv/logs/error.log | sed 's/^/  ^ tu choi boi limit_conn ket 20: /'; sleep 3
  ^ tu choi boi limit_conn ket 20: 16
$ printf '/api/ ban 50 request LAN LUOT     -&gt; '; for i in $(seq 50); do curl -s -o /dev/null -w '%{http_code}\\n' http://127.0.0.1:8080/api/x; done | sort | uniq -c | awk '{printf "%s: %s   ", $2, $1}'; echo; sleep 3
/api/ ban 50 request LAN LUOT     -&gt; 200: 44   429: 6   
$ printf '/api/dang-nhap ban 8 request      -&gt; '; for i in $(seq 8); do printf '%s ' $(curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:8080/api/dang-nhap); done; echo; curl -s -D - -o /dev/null http://127.0.0.1:8080/api/dang-nhap | tr -d '\\r' | grep -i '^retry-after'
/api/dang-nhap ban 8 request      -&gt; 200 200 200 200 429 429 429 429 
Retry-After: 6
$ curl -s -o /dev/null -w '/tai-len/ than 2MB (tran 50m)      -&gt; %{http_code}\\n' --data-binary @2mb.bin http://127.0.0.1:8080/tai-len/x; sleep 1
/tai-len/ than 2MB (tran 50m)      -&gt; 200
$ curl -s -o /dev/null -w '/tai-len/ than 60MB                -&gt; %{http_code}, da GUI LEN %{size_upload} byte\\n' --data-binary @60mb.bin http://127.0.0.1:8080/tai-len/x
/tai-len/ than 60MB                -&gt; 413, da GUI LEN 0 byte
$ curl -s -o /dev/null -w '/api/ than 2MB (tran 1m)          -&gt; %{http_code}\\n' --data-binary @2mb.bin http://127.0.0.1:8080/api/x
/api/ than 2MB (tran 1m)          -&gt; 413
$ sleep 3; : &gt; /srv/logs/error.log; for i in $(seq 45); do curl -s -o /dev/null http://127.0.0.1:8081/api/x &amp; done; wait; curl -s -o /dev/null -w 'cong 8081 (chung vung): 45 request /api/, roi tai len 2MB -&gt; %{http_code}\\n' --data-binary @2mb.bin http://127.0.0.1:8081/tai-len/x
cong 8081 (chung vung): 45 request /api/, roi tai len 2MB -&gt; 429
$ grep -m1 -oE 'limiting requests, excess: [0-9.]+ by zone "chung"' /srv/logs/error.log
limiting requests, excess: 40.440 by zone "chung"
$ sleep 3; curl -s -o /dev/null -w 'nghi 3 giay, gui LAI                           -&gt; %{http_code}\\n' --data-binary @2mb.bin http://127.0.0.1:8081/tai-len/x
nghi 3 giay, gui LAI                           -&gt; 200
$ sleep 3; for i in $(seq 45); do curl -s -o /dev/null http://127.0.0.1:8080/api/x &amp; done; wait; curl -s -o /dev/null -w 'cong 8080 (vung rieng): 45 request /api/, roi tai len 2MB -&gt; %{http_code}\\n' --data-binary @2mb.bin http://127.0.0.1:8080/tai-len/x
cong 8080 (vung rieng): 45 request /api/, roi tai len 2MB -&gt; 200</div>
<p>Fifty API requests at once: 28 passed, 22 refused, 16 of them by <code>limit_conn ket 20</code>; in a row: 44 passed, 6 refused. Login: 4×200, 4×429 with <code>Retry-After: 6</code>. Upload 2MB 200, 60MB 413 after 0 bytes; the same 2MB on <code>/api/</code> 413. Shared zone: after 45 API calls a valid upload got 429 (<code>excess: 40.440 by zone "chung"</code>), 200 three seconds later; with its own zone, 200 at once.</p>
<h3>🔗 Related lessons in other courses</h3>
<a class="link-card lien-ket-cheo" href="/courses/ddos-protection/learn?lessonSlug=ddos-4-4-logic" target="_blank" rel="noopener"><span class="lc-ico">🛡️</span><span class="lc-body"><span class="lc-title">DDoS Protection · 4.4 — Business-logic DoS: login, OTP, search, export, LLM calls</span><span class="lc-sub">What a per-IP limit cannot see: what the request means</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/ddos-protection/learn?lessonSlug=ddos-14-2-gia-co" target="_blank" rel="noopener"><span class="lc-ico">🛡️</span><span class="lc-body"><span class="lc-title">DDoS Protection · 14.2 — Hardening: edge rules, origin lock-down and app limits</span><span class="lc-sub">This layer as one piece of a whole defence</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/ddos-protection/learn?lessonSlug=ddos-9-1-neu-da-hoc-nginx" target="_blank" rel="noopener"><span class="lc-ico">🛡️</span><span class="lc-body"><span class="lc-title">DDoS Protection · 9.1 — If you took the Nginx course: limit_req and limit_conn in one page</span><span class="lc-sub">The chapter on one page</span></span></a>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Protection layer</span><span class="v">The four axes combined — identity, rate, connection, size — plus the right status code.</span></div>
  <div class="kv"><span class="k"><code>real_ip</code> (identity first)</span><span class="v">Fixing <code>\$remote_addr</code> must come first, or every limit keyed on it is wrong.</span></div>
  <div class="kv"><span class="k">Zone per purpose</span><span class="v">One <code>limit_req</code> zone for each concern; two locations sharing a zone share one bucket.</span></div>
  <div class="kv"><span class="k">Shared-zone exhaustion</span><span class="v">API traffic draining the upload route's limit because both named <code>zone=chung</code>.</span></div>
  <div class="kv"><span class="k">Probing vs reviewing</span><span class="v">Testing every route found the bug that reading the fully-visible config did not.</span></div>
  <div class="kv"><span class="k">Per-instance limit</span><span class="v">Each number is enforced once per Nginx server, not across the cluster.</span></div>
</div>
<h3>📌 Summary</h3>
<ul><li>Build in order: identity (<code>real_ip</code>), then sizes and timeouts, then rate limits, then probe every route.</li><li>Four of five routes behaved as configured; probing is how you find the fifth.</li><li>The bug: a valid upload got <code>429</code> because <code>/api/</code> and <code>/tai-len/</code> shared one <code>limit_req</code> zone — one word to fix.</li><li>A zone is a shared budget; two things should share one only when you want them to compete.</li><li>The layer stops per-client abuse, not distributed attacks, and protects nothing it does not sit in front of.</li></ul>

<h3>Learning sources for this lesson</h3>
<a class="link-card" href="https://nginx.org/en/docs/http/ngx_http_limit_req_module.html" target="_blank" rel="noopener"><span class="lc-ico">🚦</span><span class="lc-body"><span class="lc-title">nginx — limit_req and limit_conn</span><span class="lc-sub">nginx.org · The two modules the whole layer is built from</span></span></a>
<a class="link-card" href="https://blog.nginx.org/blog/rate-limiting-nginx" target="_blank" rel="noopener"><span class="lc-ico">📘</span><span class="lc-body"><span class="lc-title">nginx blog — Rate limiting with NGINX</span><span class="lc-sub">blog.nginx.org · The reference article, with the burst diagrams</span></span></a>
<a class="link-card" href="https://owasp.org/www-project-top-ten/" target="_blank" rel="noopener"><span class="lc-ico">🛡️</span><span class="lc-body"><span class="lc-title">OWASP Top Ten</span><span class="lc-sub">owasp.org · Where a proxy limit helps and where it is the wrong layer entirely</span></span></a>
<a class="link-card" href="/courses/authentication/learn${REF}"><span class="lc-ico">🔑</span><span class="lc-body"><span class="lc-title">CuongThai course — Authentication</span><span class="lc-sub">Account lockout and credential stuffing, which belong above this layer</span></span></a>
<a class="link-card codelab" href="/code-lab/tracks/nginx${REF}"><span class="lc-ico">🧪</span><span class="lc-body"><span class="lc-title">Code Lab — track "Nginx"</span><span class="lc-sub">Build the layer, then make an upload fail by hammering an unrelated endpoint</span></span></a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.5</span>
<h2>Một lớp phòng thủ, ráp lại và đem đo</h2>
<p class="lead">Bốn trục, bốn bài, và cách DUY NHẤT để biết chúng hợp tác được với nhau là dựng cái đó lên rồi đem dò. Đây là cấu hình ấy, và một trong những phép dò đã tìm ra một tương tác CÓ THẬT mà đọc file thì không thấy.</p>

<h3>Cấu hình</h3>
<pre><code class="language-bash">http {
  <span class="tok-comment"># 1) DANH TÍNH — sửa $remote_addr TRƯỚC, rồi mọi giới hạn mới đúng (7.2)</span>
  set_real_ip_from 10.0.0.0/8;      <span class="tok-comment"># CHỈ proxy của bạn</span>
  real_ip_header    X-Forwarded-For;
  real_ip_recursive on;

  <span class="tok-comment"># 2) VÙNG — mỗi mục đích một vùng riêng</span>
  limit_req_zone  \$binary_remote_addr zone=chung:10m     rate=20r/s;
  limit_req_zone  \$binary_remote_addr zone=login:10m  rate=10r/m;
  limit_req_zone  \$binary_remote_addr zone=upload:10m    rate=2r/s;
  limit_conn_zone \$binary_remote_addr zone=ket:10m;

  <span class="tok-comment"># 3) MÃ TRẢ VỀ đúng nghĩa (7.1)</span>
  limit_req_status  429;
  limit_conn_status 429;

  <span class="tok-comment"># 4) THỜI GIAN — chống nhỏ giọt (7.3)</span>
  client_header_timeout 10s;
  client_body_timeout   10s;
  send_timeout          10s;
  keepalive_timeout     30s;

  <span class="tok-comment"># 5) KÍCH THƯỚC — chặt ở mặc định, nới đúng chỗ cần (7.4)</span>
  client_max_body_size 1m;

  server {
    limit_conn ket 20;                        <span class="tok-comment"># trần chung cho mỗi IP</span>

    location /api/dang-nhap {
      limit_req zone=login burst=3 nodelay;
      add_header Retry-After 6 always;
      proxy_pass http://api;
    }
    location /api/ {
      limit_req zone=chung burst=40 nodelay;  <span class="tok-comment"># cho cả trang nạp qua</span>
      proxy_pass http://api;
    }
    location /tai-len/ {
      limit_req zone=upload burst=5;          <span class="tok-comment"># VÙNG RIÊNG — xem bên dưới</span>
      limit_conn ket 2;
      client_max_body_size 50m;
      proxy_pass http://api;
    }
  }
}</code></pre>

<h3>Từng tuyến, đem dò</h3>
<div class="out">/api/ (20r/s, burst 40 nodelay), ban 50 request LAN LUOT
   -> 200: 44   429: 6
/api/ ban 50 request CUNG LUC (50 ket noi song song)
   -> 200: 28   429: 22     (16 cai trong do do limit_conn ket 20)

/api/dang-nhap (10r/phut, burst 3 nodelay), ban 8 request
   -> 200 200 200 200 429 429 429 429
      Retry-After: 6

/tai-len/ voi than 2MB (tran 50m)   -> 200
/tai-len/ voi than 60MB             -> 413, da GUI LEN 0 byte
/api/ voi than 2MB (tran 1m)        -> 413</div>
<div class="callout ok">
<p><strong>Bốn trên năm dòng đúng CHÍNH XÁC như cấu hình nói.</strong> Cái API chung, khi dò LẦN LƯỢT, cho 44 trên 50 request qua và chỉ tỉa mất cái đuôi. Bắn thành 50 kết nối CÙNG LÚC thì chỉ 28 qua — và 16 trong 22 cú từ chối là do <code>limit_conn ket 20</code>, không phải do giới hạn tần suất. Trình duyệt dùng lại sáu kết nối (HTTP/2 chỉ một) chứ không mở năm mươi, nên hãy dò đúng cách client của bạn kết nối. Tuyến đăng nhập cho phép bốn lần thử rồi từ chối kèm một cái <code>Retry-After</code> mà client hành động theo được. Tuyến tải file nhận một tệp thật và đá một tệp phi lý TRƯỚC KHI có byte nào của nó rời khỏi client. Và đúng cái tệp phi lý ấy gửi vào tuyến API thì bị đá bởi cái mặc định chặt hơn, vì cái trần rộng rãi được KHOANH vào một location chứ không nằm ở tầng <code>http</code>.</p>
</div>

<h3>Và cái dòng KHÔNG đúng</h3>
<div class="out">Ban 45 request vao /api/, roi NGAY LAP TUC mot lan tai len 2MB:

   /tai-len/  ->  429        &lt;-- mot luot tai len HOP LE bi tu choi
   error.log: limiting requests, excess: 40.440 by zone "chung",
              request: "POST /tai-len/x"

Nghi 3 giay cho xo rot lai, roi gui LAI dung request do:
   /tai-len/  ->  200</div>
<div class="pitfall">
<p><strong>Bẫy — hai location cùng gọi tên MỘT vùng <code>limit_req</code> thì dùng CHUNG một cái xô, nên lưu lượng vào cái này có thể vét cạn cái kia.</strong> Bản đầu của cấu hình trên dùng <code>zone=chung</code> ở CẢ <code>/api/</code> lẫn <code>/tai-len/</code>, và error log gọi tên nó ra: một cú <code>POST</code> lên tuyến tải file bị từ chối "by zone chung" với phần vượt do TOÀN BỘ các lượt gọi API tích lại. Ngoài production thì đó là một người dùng có lượt tải file thất bại vì cái trang họ đang mở vừa gọi nhiều API — một báo cáo lỗi sẽ được ghi là "tải file phập phù" và sẽ KHÔNG tái hiện được khi đem thử riêng. Cách chữa là MỘT chữ: mỗi mục đích một vùng riêng, đúng như cấu hình giờ đang viết. Luật tổng quát là một VÙNG là một NGÂN SÁCH DÙNG CHUNG, nên hai thứ chỉ nên chia nhau một vùng khi bạn CHỦ ĐỘNG muốn chúng cạnh tranh nhau.</p>
</div>

<h3>Hai thứ nữa mà các phép dò cho thấy</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Việc thân tràn ra đĩa HIỆN RA trong error log</span><span class="v"><code>a client request body is buffered to a temporary file /tmp/.../0000000002</code> ở mức <code>warn</code>. Thông báo đó gọi tên đúng cái tệp mà <code>client_body_buffer_size</code> quá nhỏ để chứa, và thấy nhiều dòng như thế nghĩa là cái đệm đang bị đặt nhỏ hơn thứ bạn thật sự nhận — thiết lập ở Bài 7.4, kèm một tín hiệu để chỉnh theo.</span></div>
  <div class="kv"><span class="k">Một upstream trả lời mà KHÔNG đọc thân sẽ phá lượt tải lên</span><span class="v">Một phép dò trả về <code>502</code> kèm <code>writev() failed (32: Broken pipe) while sending request to upstream</code>. Đó là cái upstream thử nghiệm trả lời rồi đóng TRƯỚC khi Nginx gửi xong 2MB — một hệ quả của cái handler ba dòng, và cũng là một khuôn mẫu CÓ THẬT: một backend từ chối request sớm thì vẫn PHẢI hút cạn cái thân, không thì con proxy nhìn thấy một ống nước bị vỡ.</span></div>
  <div class="kv"><span class="k">limit_conn ở tầng server và ở tầng location KHÔNG cộng dồn</span><span class="v">Tuyến tải file có <code>limit_conn ket 2</code> và nó KHÔNG thừa hưởng gì — nó THAY THẾ, theo đúng luật mảng ở Bài 2.3. Cái <code>limit_conn ket 20</code> ở tầng <code>server</code> không chồng lên nó; chỉ thị của chính location mới là cái đang có hiệu lực.</span></div>
  <div class="kv"><span class="k">MỌI giới hạn ở đây đều tính theo TỪNG con Nginx</span><span class="v">Ba máy chủ sau một bộ cân bằng tải thi hành BA bản của mỗi con số. Nếu cái giới hạn ấy tồn tại để bảo vệ một backend DÙNG CHUNG thì hãy chia giá trị cấu hình cho số máy, hoặc chuyển giới hạn sang một thứ mà cả hai máy cùng nhìn thấy.</span></div>
</div>

<h3>Lớp này KHÔNG làm được gì</h3>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-lname">Nó KHÔNG chặn được một đòn phân tán</span><span class="lz-lnote">Mọi giới hạn ở đây đều theo từng KHOÁ client. Mười nghìn địa chỉ mỗi cái gửi một request mỗi giây thì XÉT RIÊNG đều nằm trong mọi giới hạn. Đó là việc của một CDN hay một dịch vụ lọc rửa, và không lượng cấu hình Nginx nào thay thế được.</span></div>
  <div class="lz-layer"><span class="lz-lname">Nó KHÔNG biết một request CÓ NGHĨA gì</span><span class="lz-lnote">Nginx không phân biệt nổi một lần đăng nhập THÀNH CÔNG với một lần THẤT BẠI, nên "năm lần sai thì khoá tài khoản" thuộc về ứng dụng. Giới hạn ở proxy là một cái trần THÔ nằm dưới đó, không phải một thứ thay thế nó.</span></div>
  <div class="lz-layer"><span class="lz-lname">Nó KHÔNG bảo vệ thứ nó KHÔNG nhìn thấy</span><span class="lz-lnote">Một backend chạm tới được qua chính cổng của nó thì đi vòng qua hết mọi thứ ở đây. Hãy buộc các máy chủ ứng dụng vào localhost hay một mạng riêng, và dùng <code>ss -ltn</code> kiểm xem không có gì đang nghe trên một giao diện công khai — cái giới hạn mạnh nhất cũng vô nghĩa nếu có một lối đi vòng.</span></div>
  <div class="lz-layer"><span class="lz-lname">Nó CHƯA XONG cho tới khi bạn đem THỬ</span><span class="lz-lnote">Năm phép dò tìm ra bốn hành vi đúng và một hành vi sai. Tỷ lệ đó là BÌNH THƯỜNG, và nó là lý lẽ cho việc ĐEM DÒ thay vì đi RÀ SOÁT — con lỗi dùng chung vùng hiện rõ mồn một trong cấu hình và chẳng ai đọc nó mà nhận ra.</span></div>
</div>
<div class="note-ct">
<p><strong>Thứ tự để dựng cái này.</strong> DANH TÍNH trước (<code>real_ip</code>), vì mọi giới hạn khoá theo sai địa chỉ đều sai theo kiểu TRÔNG như đang chạy tốt. Rồi tới kích thước và timeout, những thứ không có mặt trái và không cần chỉnh tinh. Rồi tới giới hạn tần suất, MỘT vùng cho MỘT mục đích, với con số lấy từ access log của chính bạn. Rồi ĐEM DÒ mọi tuyến — kể cả các đường hỏng — và vừa dò vừa ĐỌC error log, vì nó gọi tên cái vùng, phần vượt và cái tệp bằng những chữ mà bạn hành động theo được.</p>
</div>

<h3>🔬 Tự chạy lại</h3>
<p>Cả lớp phòng thủ ở cổng 8080 và bản dùng chung vùng ở 8081, một upstream hút hết thân rồi trả 200, dò mọi tuyến — trên nginx/1.24.0:</p>
<pre><code class="language-bash"><span class="tok-comment"># api.js</span>
// upstream "api" (cổng 9501): đọc hết thân rồi trả 200
require('http').createServer((req, res) =&gt; { req.on('data', () =&gt; {}); req.on('end', () =&gt; res.end('ok\\n')); }).listen(9501, '127.0.0.1');</code></pre>
<pre><code class="language-bash">pid       /srv/logs/nginx.pid;
error_log /srv/logs/error.log;
events {}
http {
  access_log off;
  upstream api { server 127.0.0.1:9501; }
  set_real_ip_from 10.0.0.0/8;        <span class="tok-comment">  # CHỈ proxy của bạn (ở lab: không ai ⇒ $remote_addr giữ nguyên)</span>
  real_ip_header    X-Forwarded-For;
  real_ip_recursive on;
  limit_req_zone  $binary_remote_addr zone=chung:10m  rate=20r/s;
  limit_req_zone  $binary_remote_addr zone=login:10m  rate=10r/m;
  limit_req_zone  $binary_remote_addr zone=upload:10m rate=2r/s;
  limit_conn_zone $binary_remote_addr zone=ket:10m;
  limit_req_status  429;
  limit_conn_status 429;
  client_header_timeout 10s;
  client_body_timeout   10s;
  send_timeout          10s;
  keepalive_timeout     30s;
  client_max_body_size 1m;
  client_body_temp_path /srv/body;
  server {                                 <span class="tok-comment">  # 8080: ĐÚNG — mỗi mục đích một vùng</span>
    listen 8080;
    limit_conn ket 20;
    location /api/dang-nhap { limit_req zone=login burst=3 nodelay; add_header Retry-After 6 always; proxy_pass http://api; }
    location /api/          { limit_req zone=chung burst=40 nodelay; proxy_pass http://api; }
    location /tai-len/      { limit_req zone=upload burst=5; limit_conn ket 2; client_max_body_size 50m; proxy_pass http://api; }
  }
  server {                                 <span class="tok-comment">  # 8081: SAI — tải lên dùng CHUNG vùng với /api/</span>
    listen 8081;
    location /api/          { limit_req zone=chung burst=40 nodelay; proxy_pass http://api; }
    location /tai-len/      { limit_req zone=chung burst=40 nodelay; client_max_body_size 50m; proxy_pass http://api; }
  }
}</code></pre>
<div class="out">$ printf '/api/ ban 50 request CUNG LUC      -&gt; '; for i in $(seq 50); do curl -s -o /dev/null -w '%{http_code}\\n' http://127.0.0.1:8080/api/x &amp; done | sort | uniq -c | awk '{printf "%s: %s   ", $2, $1}'; echo
/api/ ban 50 request CUNG LUC      -&gt; 200: 28   429: 22   
$ grep -c 'limiting connections by zone "ket"' /srv/logs/error.log | sed 's/^/  ^ tu choi boi limit_conn ket 20: /'; sleep 3
  ^ tu choi boi limit_conn ket 20: 16
$ printf '/api/ ban 50 request LAN LUOT     -&gt; '; for i in $(seq 50); do curl -s -o /dev/null -w '%{http_code}\\n' http://127.0.0.1:8080/api/x; done | sort | uniq -c | awk '{printf "%s: %s   ", $2, $1}'; echo; sleep 3
/api/ ban 50 request LAN LUOT     -&gt; 200: 44   429: 6   
$ printf '/api/dang-nhap ban 8 request      -&gt; '; for i in $(seq 8); do printf '%s ' $(curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:8080/api/dang-nhap); done; echo; curl -s -D - -o /dev/null http://127.0.0.1:8080/api/dang-nhap | tr -d '\\r' | grep -i '^retry-after'
/api/dang-nhap ban 8 request      -&gt; 200 200 200 200 429 429 429 429 
Retry-After: 6
$ curl -s -o /dev/null -w '/tai-len/ than 2MB (tran 50m)      -&gt; %{http_code}\\n' --data-binary @2mb.bin http://127.0.0.1:8080/tai-len/x; sleep 1
/tai-len/ than 2MB (tran 50m)      -&gt; 200
$ curl -s -o /dev/null -w '/tai-len/ than 60MB                -&gt; %{http_code}, da GUI LEN %{size_upload} byte\\n' --data-binary @60mb.bin http://127.0.0.1:8080/tai-len/x
/tai-len/ than 60MB                -&gt; 413, da GUI LEN 0 byte
$ curl -s -o /dev/null -w '/api/ than 2MB (tran 1m)          -&gt; %{http_code}\\n' --data-binary @2mb.bin http://127.0.0.1:8080/api/x
/api/ than 2MB (tran 1m)          -&gt; 413
$ sleep 3; : &gt; /srv/logs/error.log; for i in $(seq 45); do curl -s -o /dev/null http://127.0.0.1:8081/api/x &amp; done; wait; curl -s -o /dev/null -w 'cong 8081 (chung vung): 45 request /api/, roi tai len 2MB -&gt; %{http_code}\\n' --data-binary @2mb.bin http://127.0.0.1:8081/tai-len/x
cong 8081 (chung vung): 45 request /api/, roi tai len 2MB -&gt; 429
$ grep -m1 -oE 'limiting requests, excess: [0-9.]+ by zone "chung"' /srv/logs/error.log
limiting requests, excess: 40.440 by zone "chung"
$ sleep 3; curl -s -o /dev/null -w 'nghi 3 giay, gui LAI                           -&gt; %{http_code}\\n' --data-binary @2mb.bin http://127.0.0.1:8081/tai-len/x
nghi 3 giay, gui LAI                           -&gt; 200
$ sleep 3; for i in $(seq 45); do curl -s -o /dev/null http://127.0.0.1:8080/api/x &amp; done; wait; curl -s -o /dev/null -w 'cong 8080 (vung rieng): 45 request /api/, roi tai len 2MB -&gt; %{http_code}\\n' --data-binary @2mb.bin http://127.0.0.1:8080/tai-len/x
cong 8080 (vung rieng): 45 request /api/, roi tai len 2MB -&gt; 200</div>
<p>Năm mươi request API cùng lúc: 28 qua, 22 bị từ chối, 16 trong đó do <code>limit_conn ket 20</code>; lần lượt: 44 qua, 6 bị từ chối. Đăng nhập: 4×200, 4×429 kèm <code>Retry-After: 6</code>. Tải lên 2MB 200, 60MB 413 sau 0 byte; cùng 2MB vào <code>/api/</code> thì 413. Chung vùng: sau 45 lượt gọi API, một lượt tải lên hợp lệ nhận 429 (<code>excess: 40.440 by zone "chung"</code>), ba giây sau thì 200; với vùng riêng, 200 ngay.</p>
<h3>🔗 Bài liên quan ở khoá khác</h3>
<a class="link-card lien-ket-cheo" href="/courses/ddos-protection/learn?lessonSlug=ddos-4-4-logic" target="_blank" rel="noopener"><span class="lc-ico">🛡️</span><span class="lc-body"><span class="lc-title">DDoS Protection · 4.4 — DoS logic nghiệp vụ: đăng nhập, OTP, tìm kiếm, xuất file, gọi LLM</span><span class="lc-sub">Thứ mà giới hạn theo IP không thấy: request đó có nghĩa gì</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/ddos-protection/learn?lessonSlug=ddos-14-2-gia-co" target="_blank" rel="noopener"><span class="lc-ico">🛡️</span><span class="lc-body"><span class="lc-title">DDoS Protection · 14.2 — Gia cố: luật ở biên, khoá máy gốc và giới hạn trong app</span><span class="lc-sub">Lớp này là một mảnh của cả một hệ phòng thủ</span></span></a>
<a class="link-card lien-ket-cheo" href="/courses/ddos-protection/learn?lessonSlug=ddos-9-1-neu-da-hoc-nginx" target="_blank" rel="noopener"><span class="lc-ico">🛡️</span><span class="lc-body"><span class="lc-title">DDoS Protection · 9.1 — Nếu đã học khoá Nginx: limit_req và limit_conn trong một trang</span><span class="lc-sub">Cả chương gói trong một trang</span></span></a>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Lớp phòng thủ</span><span class="v">Bốn trục ghép lại — danh tính, tần suất, kết nối, kích thước — cộng mã trạng thái đúng.</span></div>
  <div class="kv"><span class="k"><code>real_ip</code> (danh tính trước)</span><span class="v">Sửa <code>\$remote_addr</code> phải làm trước, nếu không mọi giới hạn khoá theo nó đều sai.</span></div>
  <div class="kv"><span class="k">Vùng theo mục đích</span><span class="v">Một vùng <code>limit_req</code> cho mỗi mối lo; hai location dùng chung vùng thì chung một cái xô.</span></div>
  <div class="kv"><span class="k">Cạn vùng dùng chung</span><span class="v">Lưu lượng API vét cạn giới hạn của tuyến tải lên vì cả hai cùng <code>zone=chung</code>.</span></div>
  <div class="kv"><span class="k">Dò vs rà soát</span><span class="v">Thử mọi tuyến tìm ra con bug mà đọc cấu hình (hiện rõ hết) lại không thấy.</span></div>
  <div class="kv"><span class="k">Giới hạn theo từng instance</span><span class="v">Mỗi con số được thi hành một lần mỗi máy Nginx, không phải cả cụm.</span></div>
</div>
<h3>📌 Tóm tắt</h3>
<ul><li>Dựng theo thứ tự: danh tính (<code>real_ip</code>), rồi kích thước và timeout, rồi giới hạn tần suất, rồi dò mọi tuyến.</li><li>Bốn trên năm tuyến cư xử đúng như cấu hình; đem dò mới tìm ra cái thứ năm.</li><li>Con bug: một lượt tải hợp lệ ăn <code>429</code> vì <code>/api/</code> và <code>/tai-len/</code> dùng chung một vùng <code>limit_req</code> — chữa bằng một chữ.</li><li>Một vùng là ngân sách dùng chung; hai thứ chỉ nên chung khi bạn muốn chúng cạnh tranh nhau.</li><li>Lớp này chặn lạm dụng theo từng client, không chặn tấn công phân tán, và không bảo vệ thứ nó không đứng trước.</li></ul>

<h3>Nguồn học cho bài này</h3>
<a class="link-card" href="https://nginx.org/en/docs/http/ngx_http_limit_req_module.html" target="_blank" rel="noopener"><span class="lc-ico">🚦</span><span class="lc-body"><span class="lc-title">nginx — limit_req và limit_conn</span><span class="lc-sub">nginx.org · Hai module dựng nên cả cái lớp này</span></span></a>
<a class="link-card" href="https://blog.nginx.org/blog/rate-limiting-nginx" target="_blank" rel="noopener"><span class="lc-ico">📘</span><span class="lc-body"><span class="lc-title">nginx blog — Giới hạn tần suất với NGINX</span><span class="lc-sub">blog.nginx.org · Bài tham chiếu, kèm các sơ đồ về burst</span></span></a>
<a class="link-card" href="https://owasp.org/www-project-top-ten/" target="_blank" rel="noopener"><span class="lc-ico">🛡️</span><span class="lc-body"><span class="lc-title">OWASP Top Ten</span><span class="lc-sub">owasp.org · Chỗ nào giới hạn ở proxy giúp được và chỗ nào nó là SAI tầng hoàn toàn</span></span></a>
<a class="link-card" href="/courses/authentication/learn${REF}"><span class="lc-ico">🔑</span><span class="lc-body"><span class="lc-title">Khoá CuongThai — Authentication</span><span class="lc-sub">Khoá tài khoản và nhồi thông tin đăng nhập, những thứ thuộc về tầng TRÊN cái này</span></span></a>
<a class="link-card codelab" href="/code-lab/tracks/nginx${REF}"><span class="lc-ico">🧪</span><span class="lc-body"><span class="lc-title">Code Lab — chặng "Nginx"</span><span class="lc-sub">Dựng cái lớp này, rồi làm một lượt tải file thất bại bằng cách nện vào một điểm cuối chẳng liên quan</span></span></a>
</div>
`,
    },

    /* ─────────────────────────── 7.6 ─────────────────────────── */
    {
      title: '7.6 — Quiz: limits|||7.6 — Quiz: giới hạn',
      slug: 'nginx-7-6-quiz',
      type: 'QUIZ',
      description: 'Tám câu về ba chế độ burst, cái khoá giả mạo được, đòn mà limit_conn không chặn, và cú 413 tới trước lượt tải lên.',
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.6</span>
<h2>Quiz: limits</h2>
<p class="lead">Eight questions. Three of them are about limits that were configured correctly and still failed to do the thing they were deployed for, which is the most useful pattern in the chapter.</p>
<div class="callout">
<p><strong>What this chapter established.</strong> The same 2r/s written three ways gave three different sites: no burst refused nine of ten requests, <code>burst=5</code> served all ten over 4.51 seconds, and <code>burst=5 nodelay</code> served six instantly then refused — and the default rejection status is <code>503</code>, which lies to the client (7.1). The key decides everything: <code>$binary_remote_addr</code> behind a proxy made five users share one bucket, and reading <code>X-Forwarded-For</code> directly let an attacker rotate it and pass eight times out of eight — <code>real_ip</code> is the fix that avoids both (7.2). <code>limit_conn</code> held exactly at two of six concurrent slow requests, and then failed to close a single one of twenty slowloris connections, because it only counts connections that finished reading their headers; <code>client_header_timeout</code> closed all twenty (7.3). <code>client_max_body_size</code> returned <code>413</code> after zero bytes when the client declared <code>Content-Length</code>, and after 22.8MB when it did not (7.4). And assembling all of it produced one real bug: two locations sharing a <code>limit_req</code> zone, so API traffic made a legitimate upload fail (7.5).</p>
</div>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.6</span>
<h2>Quiz: giới hạn</h2>
<p class="lead">Tám câu. Ba câu nói về những giới hạn được cấu hình ĐÚNG mà vẫn KHÔNG làm được cái việc chúng được triển khai để làm, và đó là khuôn mẫu hữu ích nhất trong cả chương.</p>
<div class="callout">
<p><strong>Chương này đã xác lập điều gì.</strong> Cùng một mức 2r/s viết theo ba cách cho ra ba cái site khác nhau: không burst thì từ chối chín trên mười request, <code>burst=5</code> phục vụ cả mười trải trên 4,51 giây, còn <code>burst=5 nodelay</code> phục vụ sáu cái tức thì rồi từ chối — và mã từ chối MẶC ĐỊNH là <code>503</code>, thứ NÓI DỐI với client (7.1). Cái KHOÁ quyết định tất cả: <code>$binary_remote_addr</code> đứng sau một proxy làm năm người dùng dùng chung một cái xô, còn đọc thẳng <code>X-Forwarded-For</code> thì để kẻ tấn công xoay nó và đi qua TÁM trên TÁM — <code>real_ip</code> là cách chữa tránh được CẢ HAI (7.2). <code>limit_conn</code> giữ đúng ở mức hai trên sáu request chậm đồng thời, rồi KHÔNG đóng nổi một cái nào trong hai mươi kết nối slowloris, vì nó chỉ đếm những kết nối đã ĐỌC XONG header; <code>client_header_timeout</code> đóng cả hai mươi (7.3). <code>client_max_body_size</code> trả <code>413</code> sau KHÔNG byte nào khi client khai <code>Content-Length</code>, và sau 22,8MB khi client không khai (7.4). Và ráp tất cả lại thì lòi ra một con lỗi thật: hai location dùng CHUNG một vùng <code>limit_req</code>, nên lưu lượng API làm một lượt tải file hợp lệ thất bại (7.5).</p>
</div>
</div>
`,
      quiz: {
        timeLimitSeconds: 720,
        questions: [
          {
            question: 'A limit_req zone runs at 2r/s without burst. Ten requests for a fresh key arrive within 40 ms. What happens?|||Zone limit_req chạy ở 2r/s, không có burst. Mười request dùng cùng khoá mới đến trong 40 ms. Kết quả ra sao?',
            options: [
              'Ten accepted and zero rejected|||Nhận mười, từ chối không',
              'One accepted and nine rejected|||Nhận một, từ chối chín',
              'Two accepted and eight rejected|||Nhận hai, từ chối tám',
              'Five accepted and five rejected|||Nhận năm, từ chối năm',
            ],
            correctIndex: 1,
            points: 1,
            explanation: 'At 2r/s, successive requests need about 500 ms between them without a burst allowance. With a fresh key the first request passes and the others arrive too soon.|||Với 2r/s và không có burst, hai request liên tiếp cần cách nhau khoảng 500 ms. Khoá mới cho request đầu qua, còn các request khác đến quá sớm.',
          },
          {
            question: 'In the lesson’s ten sequential calls at 2r/s, how did burst=5 differ from burst=5 nodelay?|||Trong phép thử mười lời gọi tuần tự với 2r/s, burst=5 khác burst=5 nodelay thế nào?',
            options: [
              'Both modes queued ten requests for about 4.5 seconds|||Cả hai chế độ xếp hàng mười request khoảng 4,5 giây',
              'The delayed mode served ten and nodelay served six|||Chế độ có chờ phục vụ mười request, nodelay phục vụ sáu',
              'Both modes served six immediately and rejected four|||Cả hai chế độ phục vụ ngay sáu request rồi từ chối bốn',
              'The delayed mode served six and nodelay served ten|||Chế độ có chờ phục vụ sáu request, nodelay phục vụ mười',
            ],
            correctIndex: 1,
            points: 1,
            explanation: 'In the sequential test, burst=5 spread the requests over 4.51 s. With nodelay the first request and five excess requests passed in 0.04 s. The remaining four exceeded the burst allowance.|||Trong phép thử tuần tự, burst=5 trải các request trong 4,51 giây. Với nodelay, request đầu và năm request vượt tốc độ được xử lý trong 0,04 giây. Bốn request còn lại vượt mức burst.',
          },
          {
            question: 'Why is the default rejection status 503 a problem?|||Vì sao mã từ chối mặc định 503 lại là một vấn đề?',
            options: [
              'It prevents clients from reading Retry-After|||Nó ngăn client đọc Retry-After',
              'It can make rate limiting look like an outage|||Nó có thể khiến giới hạn tần suất trông như sự cố dịch vụ',
              'It makes browsers cache all rejected requests|||Nó khiến trình duyệt cache mọi request bị từ chối',
              'It marks a rejected request as a successful response|||Nó đánh dấu request bị từ chối là phản hồi thành công',
            ],
            correctIndex: 1,
            points: 1,
            explanation: 'HTTP 503 signals service unavailability and can raise server error alerts. HTTP 429 expresses a rate limit more precisely. Use limit_req_status 429; for request limiting.|||HTTP 503 báo dịch vụ không khả dụng và có thể kích hoạt cảnh báo lỗi máy chủ. HTTP 429 diễn tả giới hạn tần suất chính xác hơn. Dùng limit_req_status 429; cho giới hạn request.',
          },
          {
            question: 'Your rate limit keys on a value taken from X-Forwarded-For. An attacker changes that header every request. What did the measurement show?|||Giới hạn của bạn khoá theo một giá trị lấy từ X-Forwarded-For. Kẻ tấn công đổi header đó ở mỗi request. Phép đo cho thấy gì?',
            options: [
              'The header was validated against the peer IP|||Header được xác thực theo IP đầu kia',
              'Each new value received a separate rate allowance|||Mỗi giá trị mới có hạn mức tần suất riêng',
              'Every request shared the same connection allowance|||Mọi request dùng chung hạn mức kết nối',
              'Changing the header triggered a 400 response|||Đổi header khiến máy chủ trả 400',
            ],
            correctIndex: 1,
            points: 1,
            explanation: 'The eight requests passed because each supplied value created a different key. Rate limiting works per key, so untrusted request headers make poor client identifiers.|||Cả tám request đều qua vì mỗi giá trị gửi tới tạo một khoá khác nhau. Giới hạn áp dụng theo khoá nên header không đáng tin cậy khó dùng để nhận diện client.',
          },
          {
            question: 'Twenty connections from one IP have incomplete request headers. How many does limit_conn 2 reject at this stage, before header timeout?|||Hai mươi kết nối từ cùng IP chưa gửi đủ header request. limit_conn 2 từ chối bao nhiêu kết nối ở giai đoạn này, trước khi hết thời gian chờ header?',
            options: [
              'Eighteen of the twenty connections|||Mười tám trong hai mươi kết nối',
              'None of the twenty connections|||Không kết nối nào',
              'All twenty connections|||Cả hai mươi kết nối',
              'The first two connections|||Hai kết nối đầu tiên',
            ],
            correctIndex: 1,
            points: 1,
            explanation: 'limit_conn counts a connection only after the full request header has been read and processing has begun. Incomplete headers can instead hit client_header_timeout.|||limit_conn chỉ đếm kết nối sau khi đọc đủ header request và bắt đầu xử lý. Các kết nối gửi header chưa hoàn chỉnh có thể bị đóng theo client_header_timeout.',
          },
          {
            question: 'A client declares Content-Length: 25000000 and waits for 100 Continue before uploading. nginx has client_max_body_size 20m. How much of the body does the client send?|||Client khai báo Content-Length: 25000000 và chờ 100 Continue trước khi tải lên. nginx đặt client_max_body_size 20m. Client gửi bao nhiêu dữ liệu body?',
            options: [
              'The entire 25 MB body|||Toàn bộ body 25 MB',
              'No body bytes|||Không byte nào của body',
              'The first 20 MB of the body|||20 MB đầu của body',
              'One client body buffer|||Một bộ đệm body của client',
            ],
            correctIndex: 1,
            points: 1,
            explanation: 'The declared Content-Length exceeds client_max_body_size, so nginx can respond with 413 immediately. A client waiting for 100 Continue will not send the body after that rejection.|||Content-Length khai báo vượt client_max_body_size nên nginx có thể trả 413 ngay. Client đang chờ 100 Continue sẽ không gửi body sau khi bị từ chối.',
          },
          {
            question: 'A 25 MB request uses Transfer-Encoding: chunked with client_max_body_size 20m. How does nginx enforce the limit?|||Request 25 MB dùng Transfer-Encoding: chunked với client_max_body_size 20m. nginx áp dụng giới hạn thế nào?',
            options: [
              'nginx rejects the request from headers alone|||nginx từ chối request chỉ dựa vào header',
              'nginx reads chunks until the limit is exceeded|||nginx đọc từng chunk tới khi vượt giới hạn',
              'nginx requires a Content-Length for every upload|||nginx bắt buộc có Content-Length cho mọi lượt tải',
              'nginx exempts chunked bodies from the size limit|||nginx miễn giới hạn kích thước cho body dạng chunked',
            ],
            correctIndex: 1,
            points: 1,
            explanation: 'Without a declared total length, nginx checks the incoming chunks. The client can have sent more data before receiving 413. The lesson measured about 22.8 MB sent, not a fixed cutoff for all clients.|||Không có tổng độ dài khai báo, nginx kiểm tra các chunk đến. Client có thể đã gửi thêm dữ liệu trước khi nhận 413. Bài đo được khoảng 22,8 MB, không phải ngưỡng cố định cho mọi client.',
          },
          {
            question: 'Two locations share the same limit_req zone and client key, with limit_req_status 429. API calls exhaust the burst allowance. What happens to an immediate upload?|||Hai location dùng chung zone limit_req và khoá client, với limit_req_status 429. Các lời gọi API dùng hết hạn mức burst. Điều gì xảy ra khi tải tệp lên ngay sau đó?',
            options: [
              'The upload uses a fresh per-location allowance|||Lượt tải dùng hạn mức mới riêng cho location',
              'The upload receives 429 from the shared zone|||Lượt tải nhận 429 từ zone dùng chung',
              'The upload waits until the bucket refills|||Lượt tải chờ tới khi hạn mức hồi phục',
              'The upload receives 503 despite the configured status|||Lượt tải nhận 503 dù đã đặt mã khác',
            ],
            correctIndex: 1,
            points: 1,
            explanation: 'The same zone and key share the request budget across locations. When the allowance is exhausted, limit_req_status 429 sets the rejection code. Without this setting the default is 503.|||Cùng zone và khoá thì các location chia sẻ hạn mức request. Khi hết hạn mức, limit_req_status 429 đặt mã từ chối. Nếu thiếu thiết lập này, mã mặc định là 503.',
          },
        ],
      },
    },
  ],
};
