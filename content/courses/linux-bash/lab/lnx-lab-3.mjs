/**
 * linux-bash — 🧪 Lab 3 — Incident Triage, Log Pipelines & Stream Editing for LabFlow / 🧪 Lab 3 — Điều tra sự cố, ống dẫn log và xử lý văn bản cho LabFlow
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-linux-bash/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (Claude/Gemini, soat/lnx-lab-3.v*.md). Ghép bằng ghep-lab.mjs 2026-12-07T08:08.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-linux-bash/chay/lnx-lab-3/. SINH LẠI bằng ghep-lab.mjs — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 3 — Incident Triage, Log Pipelines & Stream Editing for LabFlow|||🧪 Lab 3 — Điều tra sự cố, ống dẫn log và xử lý văn bản cho LabFlow",
  slug: "lnx-lab-3",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Thực hành tổng hợp Chương 3 trong ca điều tra bão lỗi 500/502 của LabFlow v2.1: làm chủ dòng chuẩn và chuyển hướng (2>&1, tee, noclobber, heredoc, fd 3), ống dẫn/PIPESTATUS/pipefail/xargs -0, lọc sự cố bằng grep -E/-F/-Fxf, ghép bộ công cụ nhỏ (cut/sort/uniq/tr/comm/join/diff/patch), sửa cấu hình bằng sed và báo cáo một lượt bằng awk, rồi sửa script điều tra hỏng 4 lỗi.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 3 · Hands-on Lab · Streams, pipes, grep, small tools, sed &amp; awk</span>
<h2>Incident triage, log pipelines, and stream editing for LabFlow</h2>
<p class="lead">Put every skill from Chapter 3 to work in one realistic post-release incident: capture stdout and stderr without losing error traces, build crash-proof pipelines with <code>pipefail</code> and <code>xargs -0</code>, hunt 500/502 errors with <code>grep</code>, repair Windows CRLF files and reconcile server diffs with small Unix tools, patch configs cleanly with <code>sed</code>, produce a single-pass executive report with <code>awk</code>, and debug a teammate's broken triage script containing four real production traps.</p>

<h3>🎬 Scenario</h3>
<p>Continuing from Lab 2 on your SWP391 project <strong>LabFlow</strong> (Express + TypeScript + Prisma + PostgreSQL + Redis behind nginx), 08:15 AM Monday brings an urgent incident ticket right after the <code>v2.1</code> rollout:</p>
<blockquote><p>"Users are reporting intermittent <code>500</code> and <code>502</code> errors on <code>/api/v1/bookings</code> and a <code>404</code> on <code>/api/v1/gifs</code>. Our CI health probe log shows zero warnings even though errors flash on screen; a Windows teammate pushed <code>scripts/crlf-helper.sh</code> that refuses to run on Linux/macOS; we still do not know which packages are missing on staging or which IP is hammering our endpoints; and <code>scripts/triage-broken.sh</code> fails on macOS while printing <code>0</code> errors and broken IP rankings. Please run a full command-line triage, patch the staging config safely, produce a morning summary report, and fix <code>scripts/triage-broken.sh</code>."</p></blockquote>
<p>Estimated time: <strong>60–90 minutes</strong>. Everything runs inside an isolated sandbox folder <code>~/lab-lnx-3</code> — zero edits outside your lab workspace and zero <code>sudo</code>.</p>
<p>This lab practises every lesson of Chapter 3: <a href="/courses/linux-bash/learn?lessonSlug=lnx-3-1-dong-chuan-chuyen-huong">3.1 — Standard streams &amp; redirection</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-3-2-ong-dan">3.2 — Pipes, PIPESTATUS &amp; xargs</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-3-3-grep-regex">3.3 — grep &amp; regular expressions</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-3-4-bo-cong-cu-nho">3.4 — Small Unix tools &amp; diff/patch</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-3-5-sed">3.5 — sed stream editing</a>, and <a href="/courses/linux-bash/learn?lessonSlug=lnx-3-6-awk">3.6 — awk single-pass reporting</a>.</p>

<div class="note-ct"><p><strong>Real incidents from cuongthai.com behind this scenario:</strong> On <strong>18/08/2026</strong>, building the backend image from the wrong Dockerfile (Alpine/musl base with a glibc Prisma engine) passed CI green but sent the container into a crash loop, leaving the API returning <strong>502 for roughly seven minutes</strong>. Earlier, on <strong>02/07/2026</strong>, production ran a stale build missing route <code>/api/v1/gifs</code> and returned <strong>404</strong>, which led to adding a post-deploy smoke test that blocks 404s. When an incident like this hits, you need to answer fast "what broke, which route died, and which IP was affected?" — and that is the job of the Chapter 3 toolkit you are practising here.</p></div>

<div class="callout ok"><p><strong>Four everyday mental models to hold throughout this lab:</strong> (1) <strong>stdin / stdout / stderr (fd 0, 1, 2)</strong> are a factory's <em>receiving dock</em> (fd 0), <em>shipping dock</em> (fd 1), and <em>alarm bell</em> (fd 2) — the alarm is wired separately on purpose so error bells do not get packed inside customer boxes. (2) <strong>A pipe (<code>|</code>)</strong> is a <em>live conveyor belt</em> linking two workers running at the exact same moment (a 64 KB kernel memory buffer, zero disk temp files). (3) <strong><code>sed</code></strong> is a <em>clerk standing beside the conveyor belt</em> rewriting each envelope as it passes by without ever stopping the line or opening the whole warehouse. (4) <strong><code>awk</code></strong> is an <em>accountant scanning a ledger line by line</em>, tallying subtotals into labeled notebooks (associative arrays) in a single pass.</p></div>

<div class="callout warn"><p><strong>Security &amp; attacker lens:</strong> In the logs below, IP <code>198.51.100.77</code> (<code>scanner-bot</code>) is probing <code>/api/v1/admin</code> (403), <code>/api/v1/gifs</code> (404), and triggering 500/502s. In real ops, attackers also drop weird filenames with spaces or leading dashes, or try log/argument injection. Quoting variables, passing shell values into <code>awk</code> strictly via <code>-v</code>, using <code>grep -F</code> for literal IPs, and delimiting <code>xargs</code> with NUL bytes (<code>-0</code>) are not style nitpicks — they are your first line of defence against accidental data loss and argument injection.</p></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Task 1</span><span class="lz-t">Streams &amp; redirection</span><span class="lz-d">Reproduce <code>sort f &gt; f</code> data loss, fix <code>2&gt;&amp;1</code> order, chain <code>tee -a</code>, test <code>noclobber</code>, heredocs, and custom <code>fd 3</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 2</span><span class="lz-t">Pipes &amp; xargs -0</span><span class="lz-d">Observe <code>SIGPIPE</code> (141), catch hidden errors with <code>pipefail</code>, escape the subshell <code>while</code> trap, diff with <code>&lt;(sort)</code>, and tame spaces with <code>xargs -0</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 3</span><span class="lz-t">Hunt with grep</span><span class="lz-d">Use <code>-F</code> for literal IPs, <code>-E/-B/-A/-o</code> for stack traces and status codes, exclude <code>node_modules</code>, intersect IPs with <code>-Fxf</code>, and spot the BSD <code>$</code> trap.</span></div>
<div class="lz-step"><span class="lz-k">Task 4</span><span class="lz-t">Small tools &amp; diff</span><span class="lz-d">Fix multi-space <code>cut</code>, sort with <code>-h/-V/-k</code>, catch duplicates with <code>uniq -d</code>, strip Windows CRLF, run <code>comm</code>/<code>join</code>, and verify <code>diff -u</code> + <code>patch</code> + <code>cmp -s</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 5</span><span class="lz-t">sed &amp; awk reports</span><span class="lz-d">Dry-run and apply portable <code>sed -i.bak</code> with address ranges and <code>&#92;&amp;</code>, then build single-pass <code>awk</code> bandwidth, hourly, and <code>NR==FNR</code> reports.</span></div>
<div class="lz-step"><span class="lz-k">Task 6</span><span class="lz-t">Fix triage script</span><span class="lz-d">Diagnose and fix all 4 real bugs in <code>scripts/triage-broken.sh</code> (2 marked <code>TODO</code>, 2 unmarked) and pass 4 independent checks.</span></div>
</div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 1 · Wiring (3.1)</span><span class="lz-v">fd 0/1/2, <code>&gt; file 2&gt;&amp;1</code>, <code>tee -a</code>, <code>noclobber</code>, <code>&lt;&lt;'EOF'</code>, <code>exec 3&gt;</code> — wire inputs &amp; outputs before the command starts.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 · Plumbing (3.2)</span><span class="lz-v"><code>|</code>, <code>set -o pipefail</code>, <code>PIPESTATUS</code>, <code>&lt;(cmd)</code>, <code>tr '&#92;n' '&#92;0' | xargs -0</code> — stream concurrently without silent failures.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 · Filter &amp; Shape (3.3–3.4)</span><span class="lz-v"><code>grep -E/-F/-Fxf</code>, <code>cut</code>, <code>tr</code>, <code>sort -h/-V/-k</code>, <code>uniq -c/-d</code>, <code>comm</code>, <code>join</code>, <code>diff -u</code> — slice, clean, and compare streams.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 4 · Edit &amp; Tally (3.5–3.6)</span><span class="lz-v"><code>sed -E</code> / <code>-i.bak</code> for line-by-line edits; POSIX <code>awk</code> associative arrays &amp; <code>NR==FNR</code> for single-pass aggregation.</span></div>
</div>

<h3>🎯 Goals and done-when</h3>
<p>After completing this lab, you can confidently say:</p>
<ul>
<li>I can wire <code>stdout</code>, <code>stderr</code>, <code>tee</code>, heredocs, and custom file descriptors without accidentally truncating input files or leaking error logs in CI.</li>
<li>I can build safe pipelines using <code>set -o pipefail</code>, <code>PIPESTATUS</code>, process substitution <code>&lt;(…)</code>, and NUL-delimited <code>xargs -0</code> without falling for the bash subshell variable-loss trap.</li>
<li>I can choose the right <code>grep</code> mode (<code>-F</code>, <code>-E</code>, <code>-Fxf</code>, context flags <code>-B/-A</code>, exit codes <code>0/1/2</code>) and write portable patterns that behave identically on macOS BSD <code>grep</code> and Ubuntu GNU <code>grep</code>.</li>
<li>I can combine <code>tr</code>, <code>cut</code>, <code>sort</code>, <code>uniq</code>, <code>comm</code>, <code>join</code>, <code>paste</code>, <code>column</code>, <code>diff -u</code>, <code>patch</code>, and <code>cmp -s</code> to repair CRLF files, spot duplicates, join CSVs, and verify config changes.</li>
<li>I can dry-run and apply portable <code>sed -i.bak</code> edits safely (avoiding the unescaped <code>&amp;</code> and inode-change traps) and write POSIX <code>awk</code> one-liners that aggregate logs and join lookup tables in a single pass.</li>
</ul>
<div class="callout ok"><p><strong>Overall lab done-when:</strong></p>
<ul>
<li><code>work/services-oops.txt</code> has <code>0</code> lines while <code>work/services-safe.txt</code> has all 5 sorted services; <code>work/ci-ok.log</code> holds <code>4</code> lines vs <code>2</code> in <code>work/ci-miss.log</code>; <code>work/audit-fd3.log</code> holds your 2 audit entries.</li>
<li>Your <code>grep</code> queries report <code>6</code> case-insensitive error/fatal lines, <code>2</code> matching blocked IPs via <code>-Fxf</code>, and exit codes <code>0</code>, <code>1</code>, <code>2</code> in sequence.</li>
<li><code>work/lf-helper.sh</code> runs cleanly after <code>tr -d '&#92;r'</code>; <code>comm -23</code> finds <code>jq</code>, <code>postgresql</code>, <code>ripgrep</code>; <code>cmp -s work/nginx.patched.conf config/nginx.new.conf</code> exits <code>0</code>.</li>
<li><code>work/labflow-edited.conf</code> upgrades both URLs to <code>https://</code>, changes <code>release_date</code> to <code>20/10/2026</code>, updates <code>timeout=60</code> and inserts <code>keepalive=32</code> inside <code>[upstream]</code> only while leaving <code>[worker]</code> untouched; <code>awk</code> reports <code>requests=16 err_4xx_5xx=7 err_5xx=4 err_rate=43.8% total_bytes=31707</code>.</li>
<li><code>scripts/triage-broken.sh</code> after your fixes prints <code>2</code> WARN/ERROR lines in <code>work/triage-probe.log</code>, <code>5</code> API ERROR/FATAL lines, <code>mode=prod&amp;audit=1</code> (commented line untouched), and Top 3 IPs led by <code>6 198.51.100.77</code>.</li>
</ul></div>

<h3>🧰 Setup</h3>
<p><strong>Platform compatibility:</strong> Every hands-on task runs cleanly on both <strong>macOS</strong> (<code>/bin/bash</code> 3.2.57, BSD <code>grep</code>/<code>sed</code>/<code>awk</code>/<code>paste</code>/<code>column</code>/<code>stat</code>) and <strong>Ubuntu 24.04 / WSL2</strong> (<code>bash</code> 5.2, GNU coreutils 9.4, GNU <code>grep</code>/<code>sed</code>, <code>mawk</code>). Notice five real cross-platform quirks handled explicitly in this lab: (1) <code>/bin/bash</code> 3.2 on macOS has no <code>&amp;&gt;&gt;</code>, <code>|&amp;</code>, or <code>shopt -s lastpipe</code> — we use portable <code>&gt;&gt; f 2&gt;&amp;1</code> and <code>2&gt;&amp;1 |</code>; (2) BSD <code>paste</code> requires a trailing <code>-</code> for stdin (<code>paste -sd, -</code>); (3) BSD <code>sed -i</code> requires a backup suffix — we use portable <code>sed -i.bak</code>, POSIX <code>[[:space:]]</code>, and a real newline after <code>a&#92;</code>; (4) <code>stat</code> in Task 5 is wrapped in <code>case "$(uname -s)"</code> (<code>-f %i</code> vs <code>-c %i</code>); and (5) macOS <code>uniq -c</code> pads counts with 3 spaces whereas GNU pads with 6 spaces (only the count and value matter). On minimal Linux containers lacking <code>patch</code> or <code>file</code>, you can verify the diff directly with <code>diff -u</code> and check CR bytes with <code>LC_ALL=C grep -c &#36;'&#92;r'</code>. Features exclusive to Linux/GNU are collected in the <strong>🐧 Linux only</strong> block at the end of Tasks. Every <code>.out</code> block below was captured from real runs on the authoring machine (<strong>macOS arm64, <code>/bin/bash</code> 3.2.57, BSD tools</strong>).</p>
<p>If your macOS terminal opens in <code>zsh</code> (prompt ends with <code>%</code>), switch to <code>bash</code> first before running the tasks so <code>PIPESTATUS</code> and the subshell pipe behaviour in Task 2 match bash exactly. All commands stay strictly inside <code>~/lab-lnx-3</code> and never use <code>sudo</code>.</p>

<p><strong>1. Build the complete starter kit locally.</strong> Copy and run this single block — it creates <code>~/lab-lnx-3-setup</code> containing the exact two starter scripts (<code>triage-broken.sh</code> and <code>chuan-bi.sh</code>):</p>
<pre><code class="language-bash">mkdir -p ~/lab-lnx-3-setup &amp;&amp; cd ~/lab-lnx-3-setup

cat &gt; triage-broken.sh &lt;&lt;'TRIAGE_BROKEN_EOF'
#!/bin/bash
# Script phan tich su co BI HONG (co y) cho Nhiem vu 6 — Lab Chuong 3
# Chay thu tu thu muc goc cua lab de nhin 4 loi that, roi tu chan doan va sua!

SCRIPT_DIR="$(cd "$(dirname "$0")" &amp;&amp; pwd)"
LAB_DIR="$(cd "$SCRIPT_DIR/.." &amp;&amp; pwd)"
cd "$LAB_DIR" || exit 1

echo "=== Bat dau ra soat su co LabFlow v2.1 ==="

# TODO 1: work/triage-probe.log chi dem duoc 0 dong WARN/ERROR du tren man hinh co in loi
bash bin/health-probe.sh 2&gt;&amp;1 &gt; work/triage-probe.log
echo "So dong WARN/ERROR trong triage-probe.log:"
grep -cE 'WARN|ERROR' work/triage-probe.log || true

# Khong phai moi loi deu gan nhan TODO — doc ky output ben duoi de tu bat loi:
err_count=0
grep -E "ERROR|FATAL" logs/labflow-api.log | while read -r _; do
  err_count=$((err_count + 1))
done
echo "Tong so dong ERROR/FATAL trong labflow-api.log:"
echo "$err_count"

# TODO 2: can doi mode=dev thanh mode=prod&amp;audit=1 trong work/app-patch.env nhung lenh nay hong tren Mac va ra sai gia tri tren Linux
cp config/labflow.conf work/app-patch.env
sed -i 's/mode=dev/mode=prod&amp;audit=1/' work/app-patch.env || true
echo "Dong mode sau khi sua:"
grep '^mode=' work/app-patch.env || true

echo "Top 3 IP goi nhieu nhat:"
awk "{print $1}" logs/nginx-access.log | uniq -c | sort -rn | head -3

echo "=== Ket thuc ra soat ==="
TRIAGE_BROKEN_EOF

cat &gt; chuan-bi.sh &lt;&lt;'CHUAN_BI_EOF'
#!/bin/bash
# Dung moi truong thu hanh co lap cho Lab Chuong 3 (macOS bash 3.2 &amp; Ubuntu bash 5)
# Cach dung: bash chuan-bi.sh [thu-muc-dich]
# Mac dinh: tao thu muc ./lab ngay canh script nay (tren may hoc ban co the truyen ~/lab-lnx-3).

set -eu

SCRIPT_DIR="$(cd "$(dirname "$0")" &amp;&amp; pwd)"
LAB_DIR="&#36;{1:-$SCRIPT_DIR/lab}"

# Rao an toan: khong bao gio xoa /, $HOME hay thu muc ngoai ten lab
case "$LAB_DIR" in
  ""|"/"|"$HOME"|"$HOME/")
    echo "Loi an toan: thu muc dich khong hop le: $LAB_DIR" &gt;&amp;2
    exit 1
    ;;
  */lab|*/lab-lnx-3|lab|lab-lnx-3)
    ;;
  *)
    echo "Loi an toan: ten thu muc dich phai ket thuc bang /lab hoac /lab-lnx-3 (nhan: $LAB_DIR)" &gt;&amp;2
    exit 1
    ;;
esac

if [ -d "$LAB_DIR" ]; then
  rm -rf "&#36;{LAB_DIR:?}"
fi

mkdir -p &#92;
  "$LAB_DIR/bin" &#92;
  "$LAB_DIR/config" &#92;
  "$LAB_DIR/data" &#92;
  "$LAB_DIR/lists" &#92;
  "$LAB_DIR/logs" &#92;
  "$LAB_DIR/scripts" &#92;
  "$LAB_DIR/src/api" &#92;
  "$LAB_DIR/src/node_modules/fake-dep" &#92;
  "$LAB_DIR/src/.git" &#92;
  "$LAB_DIR/work"

# 1. bin/health-probe.sh cho Nhiem vu 1, 2 va 6 (ghi ca stdout lan stderr)
cat &gt; "$LAB_DIR/bin/health-probe.sh" &lt;&lt;'EOF'
#!/bin/bash
echo "OK service=nginx status=200"
echo "WARN slow_query=1840ms endpoint=/api/v1/bookings" &gt;&amp;2
echo "OK service=redis ping=PONG"
echo "ERROR prisma=P1001 db_connect_failed" &gt;&amp;2
EOF
chmod +x "$LAB_DIR/bin/health-probe.sh"

# 2. lists/ cho Nhiem vu 1, 2, 3, 4 va 5
printf 'worker&#92;nnginx&#92;nredis&#92;napi&#92;npostgres&#92;n' &gt; "$LAB_DIR/lists/services.txt"
printf 'curl&#92;ngit&#92;njq&#92;nnginx&#92;npostgresql&#92;nripgrep&#92;n' &gt; "$LAB_DIR/lists/required.txt"
printf 'nginx&#92;ncurl&#92;ngit&#92;nhtop&#92;nvim&#92;n' &gt; "$LAB_DIR/lists/installed.txt"
printf '%s&#92;n' 'summary.log' 'Bien ban su co.log' 'metrics.log' &gt; "$LAB_DIR/lists/report-names.txt"
printf '198.51.100.77&#92;n203.0.113.99&#92;n192.0.2.55&#92;n' &gt; "$LAB_DIR/lists/blocked-ips.txt"
printf '203.0.113.45&#92;n198.51.100.77&#92;n192.0.2.19&#92;n203.0.113.99&#92;n198.51.100.12&#92;n' &gt; "$LAB_DIR/lists/seen-ips.txt"
printf '/health&#92;n/metrics&#92;n/ready&#92;n/api/v1/labs&#92;n' &gt; "$LAB_DIR/lists/keep-routes.txt"

cat &gt; "$LAB_DIR/lists/disk-usage.txt" &lt;&lt;'EOF'
nginx-cache     512K
postgres-data   2G
api-logs        14M
redis-dump      3K
uploads-tmp     840K
EOF

printf 'v2.10&#92;nv2.2&#92;nv2.9&#92;nv2.1&#92;n' &gt; "$LAB_DIR/lists/releases.txt"

cat &gt; "$LAB_DIR/lists/ip-owners.txt" &lt;&lt;'EOF'
203.0.113.45 fptu-campus-nat
198.51.100.77 scanner-bot
192.0.2.19 qa-staging
198.51.100.12 student-wifi
EOF

# 3. logs/ cho Nhiem vu 2, 3, 4, 5 va 6
cat &gt; "$LAB_DIR/logs/labflow-api.log" &lt;&lt;'EOF'
2026-10-20 08:14:01 INFO  server listening on :4000
2026-10-20 08:14:05 INFO  handling POST /api/v1/bookings
2026-10-20 08:14:05 ERROR PrismaClientInitializationError: Can not reach database server
2026-10-20 08:14:05 ERROR   at connectPool (src/db.ts:41)
2026-10-20 08:14:05 ERROR   at createBooking (src/api/bookings.ts:88)
2026-10-20 08:14:09 WARN  slow query 1840ms on table bookings
2026-10-20 08:14:12 INFO  GET /api/v1/labs 200 42ms
2026-10-20 08:14:15 error retry 1/3 for redis queue job 4021
2026-10-20 08:14:18 WARN  upstream timeout 620ms on /api/v1/loans
2026-10-20 08:14:21 FATAL worker exited due to memory limit
2026-10-20 08:14:25 INFO  GET /health 200 5ms
2026-10-20 08:14:30 ERROR GET /api/v1/gifs 404 route not mounted
EOF

cat &gt; "$LAB_DIR/logs/nginx-access.log" &lt;&lt;'EOF'
203.0.113.45 - - [20/Oct/2026:08:14:01 +0000] "GET /api/v1/labs HTTP/1.1" 200 5120
198.51.100.77 - - [20/Oct/2026:08:14:02 +0000] "POST /api/v1/bookings HTTP/1.1" 500 312
203.0.113.45 - - [20/Oct/2026:08:14:03 +0000] "GET /api/v1/labs HTTP/1.1" 200 5120
192.0.2.19 - - [20/Oct/2026:08:14:04 +0000] "GET /api/v1/auth/me HTTP/1.1" 401 64
198.51.100.77 - - [20/Oct/2026:08:14:05 +0000] "POST /api/v1/bookings HTTP/1.1" 502 180
203.0.113.45 - - [20/Oct/2026:08:14:06 +0000] "GET /api/v1/loans HTTP/1.1" 200 2400
198.51.100.12 - - [20/Oct/2026:08:14:07 +0000] "GET /api/v1/labs HTTP/1.1" 200 5120
198.51.100.77 - - [20/Oct/2026:08:14:08 +0000] "GET /api/v1/gifs HTTP/1.1" 404 153
198.51.100.77 - - [20/Oct/2026:08:14:09 +0000] "GET /api/v1/loans HTTP/1.1" 502 180
203.0.113.45 - - [20/Oct/2026:09:01:01 +0000] "GET /api/v1/labs HTTP/1.1" 200 5120
192.0.2.19 - - [20/Oct/2026:09:02:02 +0000] "POST /api/v1/bookings HTTP/1.1" 201 96
198.51.100.77 - - [20/Oct/2026:09:03:03 +0000] "GET /api/v1/bookings HTTP/1.1" 502 180
203.0.113.45 - - [20/Oct/2026:09:04:04 +0000] "GET /api/v1/loans HTTP/1.1" 200 2400
198.51.100.12 - - [20/Oct/2026:09:05:05 +0000] "GET /health HTTP/1.1" 200 32
198.51.100.12 - - [20/Oct/2026:09:05:30 +0000] "GET /api/v1/labs HTTP/1.1" 200 5120
198.51.100.77 - - [20/Oct/2026:09:06:06 +0000] "GET /api/v1/admin HTTP/1.1" 403 110
EOF

cat &gt; "$LAB_DIR/logs/ip-trap.log" &lt;&lt;'EOF'
2026-10-20 08:01:00 INFO  upstream host=10.0.1.5 ok
2026-10-20 08:01:02 INFO  session token=10x0y1z5 ok
2026-10-20 08:01:05 WARN  retry host=10.0.1.5 timeout
EOF

# 4. data/ cho Nhiem vu 4 (cut, sort, uniq -d, join, column)
cat &gt; "$LAB_DIR/data/bookings.csv" &lt;&lt;'EOF'
booking_id,room,student_id,minutes
BK-1001,LAB-A1,SE1802,90
BK-1003,LAB-B2,SE1801,60
BK-1002,LAB-A1,SE1803,120
BK-1003,LAB-B2,SE1801,60
BK-1004,LAB-C1,SE1802,45
EOF

cat &gt; "$LAB_DIR/data/students.csv" &lt;&lt;'EOF'
SE1803,Chi
SE1801,An
SE1802,Binh
SE1804,Dung
EOF

cat &gt; "$LAB_DIR/data/loans.csv" &lt;&lt;'EOF'
SE1802,Oscilloscope-01
SE1801,RaspberryPi-04
SE1801,Multimeter-02
SE1803,ESP32-Kit-07
EOF

# 5. config/ cho Nhiem vu 4 (diff/patch/cmp) va Nhiem vu 5, 6 (sed)
cat &gt; "$LAB_DIR/config/nginx.old.conf" &lt;&lt;'EOF'
server {
    listen 80;
    server_name labflow.local;
    client_max_body_size 1m;
    proxy_read_timeout 30s;
}
EOF

cat &gt; "$LAB_DIR/config/nginx.new.conf" &lt;&lt;'EOF'
server {
    listen 80;
    server_name labflow.local;
    client_max_body_size 10m;
    proxy_read_timeout 60s;
    add_header X-Frame-Options SAMEORIGIN;
}
EOF

cat &gt; "$LAB_DIR/config/labflow.conf" &lt;&lt;'EOF'
# LabFlow staging configuration
# Do not edit API_URL manually without running dry-run first

API_URL=http://staging.labflow.local/api
BACKUP_URL=http://staging.labflow.local/api http://backup.labflow.local/api
# mode=dev (commented sample - must NOT be modified)
mode=dev
release_date=2026-10-20

[upstream]
timeout=30
retries=1
[/upstream]

[worker]
timeout=30
retries=1
[/worker]
EOF

# 6. src/ cho Nhiem vu 3 (grep -rn --include --exclude-dir)
cat &gt; "$LAB_DIR/src/index.ts" &lt;&lt;'EOF'
// TODO: wire graceful shutdown before v2.2
export const appName = "labflow-api";
EOF

cat &gt; "$LAB_DIR/src/api/bookings.ts" &lt;&lt;'EOF'
// FIXME: enforce Prisma transaction lock on room slot
export function createBooking() { return true; }
EOF

cat &gt; "$LAB_DIR/src/api/health.ts" &lt;&lt;'EOF'
export function healthCheck() { return { ok: true }; }
EOF

cat &gt; "$LAB_DIR/src/node_modules/fake-dep/index.ts" &lt;&lt;'EOF'
// TODO: noisy third-party dependency line that grep must skip
export const dep = 1;
EOF

cat &gt; "$LAB_DIR/src/.git/fake.ts" &lt;&lt;'EOF'
// TODO: internal git file that grep must skip
EOF

# 7. scripts/crlf-helper.sh (co tinh chua &#92;r&#92;n kieu Windows cho Nhiem vu 4)
printf '#!/bin/bash&#92;r&#92;n' &gt; "$LAB_DIR/scripts/crlf-helper.sh"
printf 'echo "LabFlow CRLF helper ok"&#92;r&#92;n' &gt;&gt; "$LAB_DIR/scripts/crlf-helper.sh"
chmod +x "$LAB_DIR/scripts/crlf-helper.sh"

# 8. Chep triage-broken.sh tu khoi-dau vao $LAB_DIR/scripts/
cp "$SCRIPT_DIR/triage-broken.sh" "$LAB_DIR/scripts/triage-broken.sh"
chmod +x "$LAB_DIR/scripts/triage-broken.sh"

echo "Da dung xong moi truong Lab Chuong 3 tai: $LAB_DIR"
CHUAN_BI_EOF

chmod +x chuan-bi.sh triage-broken.sh</code></pre>

<p><strong>2. Create your isolated workspace and enter it:</strong></p>
<pre><code class="language-bash">bash ~/lab-lnx-3-setup/chuan-bi.sh ~/lab-lnx-3
cd ~/lab-lnx-3</code></pre>

<div class="callout warn"><p><strong>Important:</strong> Re-running <code>chuan-bi.sh ~/lab-lnx-3</code> wipes and rebuilds <code>~/lab-lnx-3</code> from scratch (handy if you want a clean reset, but do not run it mid-lab unless you want to start over). Complete <strong>Tasks 1 → 6 in order</strong> inside <code>~/lab-lnx-3</code>.</p></div>

<p><strong>3. Inspect the starter workspace layout:</strong></p>
<pre><code class="language-text">~/lab-lnx-3/
├── bin/
│   └── health-probe.sh        # writes 2 OK lines to stdout, 1 WARN + 1 ERROR to stderr
├── config/
│   ├── labflow.conf           # staging config (comments, http:// URLs, [upstream]/[worker], mode=dev)
│   ├── nginx.old.conf         # previous nginx server block
│   └── nginx.new.conf         # hardened nginx server block
├── data/
│   ├── bookings.csv           # booking export with header + duplicate ID BK-1003
│   ├── students.csv           # unsorted student ID,name CSV
│   └── loans.csv              # unsorted student ID,equipment CSV
├── lists/
│   ├── services.txt           # unsorted service list for sort &gt; file vs sort -o
│   ├── required.txt           # packages expected on VPS
│   ├── installed.txt          # packages currently installed on VPS
│   ├── report-names.txt       # filenames including "Bien ban su co.log" (spaces)
│   ├── blocked-ips.txt        # known abusive IPs for grep -Fxf
│   ├── seen-ips.txt           # IPs seen during the spike
│   ├── keep-routes.txt        # routes for BSD vs GNU grep $ anchor test
│   ├── disk-usage.txt         # space-aligned service sizes for cut/tr/sort -h
│   ├── releases.txt           # version strings for sort -V
│   └── ip-owners.txt          # IP-to-owner table for awk NR==FNR lookup
├── logs/
│   ├── labflow-api.log        # 12 lines of LabFlow Express/Prisma/Redis incident logs
│   ├── nginx-access.log       # 16 lines of nginx access logs across hours 08 and 09
│   └── ip-trap.log            # 3 lines with 10.0.1.5 and 10x0y1z5 for grep -F
├── scripts/
│   ├── crlf-helper.sh         # Windows CRLF (&#92;r&#92;n) script to diagnose and fix
│   └── triage-broken.sh       # teammate's broken triage script (4 real bugs)
├── src/
│   ├── index.ts               # TODO comment
│   ├── api/bookings.ts        # FIXME comment
│   ├── api/health.ts          # clean file
│   ├── node_modules/fake-dep/index.ts  # fake TODO to exclude
│   └── .git/fake.ts           # fake TODO to exclude
└── work/                      # your scratch output folder</code></pre>

<h3>🛠 Tasks</h3>

<h4>Task 1 — Master streams, redirection order, tee, noclobber &amp; fd 3 (Lesson 3.1)</h4>
<p><strong>Why this step:</strong> Before debugging pipelines or log parsers, you must know what the shell wires up <em>before</em> a command starts (<a href="/courses/linux-bash/learn?lessonSlug=lnx-3-1-dong-chuan-chuyen-huong">Lesson 3.1</a>). In LabFlow's CI, a single misplaced <code>2&gt;&amp;1</code> hid Prisma database errors, and overwriting a file you are still reading from wipes it to 0 bytes instantly.</p>
<p><strong>What to do:</strong> Inside <code>~/lab-lnx-3</code>, run the five checks below in order. Steps 1, 4, and 5 are guided demos; in <strong><code>TODO 1A</code></strong> (Step 2) and <strong><code>TODO 1B</code></strong> (Step 3), write the redirection and <code>tee</code> commands yourself so your output matches the expected block below: (1) prove <code>sort f &gt; f</code> destroys a copy of <code>lists/services.txt</code>, then sort safely with <code>sort -o</code>; (2) capture both stdout and stderr of <code>bin/health-probe.sh</code> into <code>work/ci-ok.log</code> (<code>TODO 1A</code>) and compare with the wrong-order <code>2&gt;&amp;1 &gt; work/ci-miss.log</code>; (3) stream and archive simultaneously into <code>work/live-run.log</code> while counting <code>WARN|ERROR</code> lines (<code>TODO 1B</code>); (4) enable <code>noclobber</code> and override intentionally with <code>&gt;|</code>; (5) compare unquoted <code>&lt;&lt;EOF</code> vs quoted <code>&lt;&lt;'EOF'</code>, count words with <code>&lt;&lt;&lt;</code>, and write an audit trail on <code>fd 3</code>.</p>
<pre><code class="language-bash">echo "--- 1. Tai nan sort file &gt; file va cach sua bang sort -o ---"
cp lists/services.txt work/services-oops.txt
sort work/services-oops.txt &gt; work/services-oops.txt
echo "So dong services-oops.txt sau sort &gt; cung file:"
wc -l &lt; work/services-oops.txt | tr -d ' '

cp lists/services.txt work/services-safe.txt
sort -o work/services-safe.txt work/services-safe.txt
echo "Noi dung services-safe.txt sau sort -o:"
cat work/services-safe.txt

echo "--- 2. Thu tu 2&gt;&amp;1 quyet dinh co bat duoc stderr khong ---"
# TODO 1A: Run bash bin/health-probe.sh so BOTH stdout and stderr go into work/ci-ok.log (wc -l must print 4)
echo "So dong ci-ok.log (&gt; file 2&gt;&amp;1):"
wc -l &lt; work/ci-ok.log | tr -d ' '

echo "Chay sai thu tu (2&gt;&amp;1 &gt; file) - stderr lot ra man hinh:"
bash bin/health-probe.sh 2&gt;&amp;1 &gt; work/ci-miss.log
echo "So dong ci-miss.log (2&gt;&amp;1 &gt; file):"
wc -l &lt; work/ci-miss.log | tr -d ' '

echo "--- 3. tee -a vua ghi log vua chay tiep qua ong ---"
rm -f work/live-run.log
# TODO 1B: Run bash bin/health-probe.sh, merge stderr into the pipe, append all 4 lines to work/live-run.log with tee -a, and count WARN|ERROR lines with grep -cE (must print 2)
echo "So dong trong work/live-run.log:"
wc -l &lt; work/live-run.log | tr -d ' '

echo "--- 4. noclobber (day an toan cho &gt;) va ep ghi de bang &gt;| ---"
if ! bash -c 'set -o noclobber; echo "overwrite-attempt" &gt; work/ci-ok.log' 2&gt;&amp;1; then
  echo "noclobber da chan ghi de thanh cong"
fi
set -o noclobber
echo "intentional-reset" &gt;| work/reset-demo.log
echo "overwrite-forced" &gt;| work/reset-demo.log
set +o noclobber
cat work/reset-demo.log

echo "--- 5. Heredoc &lt;&lt;EOF vs &lt;&lt;'EOF', here-string &lt;&lt;&lt;, va fd 3 ---"
PORT=4000
cat &lt;&lt;EOF &gt; work/tpl-expanded.env
SERVICE=labflow
PORT=$PORT
EOF
cat &lt;&lt;'EOF' &gt; work/tpl-literal.env
SERVICE=labflow
PORT=$PORT
EOF
echo "Heredoc khong nhay (khai trien bien):"
cat work/tpl-expanded.env
echo "Heredoc co nhay 'EOF' (giu nguyen van):"
cat work/tpl-literal.env

echo "Here-string dem tu:"
wc -w &lt;&lt;&lt; "nginx express prisma postgres redis" | tr -d ' '

exec 3&gt; work/audit-fd3.log
echo "buoc-1: khoi tao hoan tat" &gt;&amp;3
echo "buoc-2: kiem tra fd 3 xong" &gt;&amp;3
exec 3&gt;&amp;-
echo "Noi dung vach kiem toan fd 3:"
cat work/audit-fd3.log</code></pre>
<p><strong>Expected output</strong> (captured on macOS arm64, <code>/bin/bash</code> 3.2.57 — on Ubuntu/WSL the <code>noclobber</code> line may prefix <code>bash: line 1: …</code>):</p>
<div class="out">--- 1. Tai nan sort file &gt; file va cach sua bang sort -o ---
So dong services-oops.txt sau sort &gt; cung file:
0
Noi dung services-safe.txt sau sort -o:
api
nginx
postgres
redis
worker
--- 2. Thu tu 2&gt;&amp;1 quyet dinh co bat duoc stderr khong ---
So dong ci-ok.log (&gt; file 2&gt;&amp;1):
4
Chay sai thu tu (2&gt;&amp;1 &gt; file) - stderr lot ra man hinh:
WARN slow_query=1840ms endpoint=/api/v1/bookings
ERROR prisma=P1001 db_connect_failed
So dong ci-miss.log (2&gt;&amp;1 &gt; file):
2
--- 3. tee -a vua ghi log vua chay tiep qua ong ---
2
So dong trong work/live-run.log:
4
--- 4. noclobber (day an toan cho &gt;) va ep ghi de bang &gt;| ---
bash: work/ci-ok.log: cannot overwrite existing file
noclobber da chan ghi de thanh cong
overwrite-forced
--- 5. Heredoc &lt;&lt;EOF vs &lt;&lt;'EOF', here-string &lt;&lt;&lt;, va fd 3 ---
Heredoc khong nhay (khai trien bien):
SERVICE=labflow
PORT=4000
Heredoc co nhay 'EOF' (giu nguyen van):
SERVICE=labflow
PORT=$PORT
Here-string dem tu:
5
Noi dung vach kiem toan fd 3:
buoc-1: khoi tao hoan tat
buoc-2: kiem tra fd 3 xong</div>
<p><strong>Done when:</strong> <code>work/services-oops.txt</code> has <code>0</code> lines while <code>work/services-safe.txt</code> prints all 5 services sorted <code>api</code> → <code>worker</code>; <code>work/ci-ok.log</code> has <code>4</code> lines while <code>work/ci-miss.log</code> has only <code>2</code> (with <code>WARN</code> and <code>ERROR</code> leaking to the screen); <code>tee -a</code> passes <code>2</code> matches to <code>grep</code> while saving all <code>4</code> lines; <code>noclobber</code> prints <code>cannot overwrite existing file</code>; <code>tpl-expanded.env</code> shows <code>PORT=4000</code> while <code>tpl-literal.env</code> keeps <code>PORT=$PORT</code>; and <code>work/audit-fd3.log</code> holds 2 lines.</p>

<h4>Task 2 — Pipes, SIGPIPE, pipefail, subshell trap, process substitution &amp; xargs -0 (Lesson 3.2)</h4>
<p><strong>Why this step:</strong> A pipe launches every stage at the same time (<a href="/courses/linux-bash/learn?lessonSlug=lnx-3-2-ong-dan">Lesson 3.2</a>). Without <code>pipefail</code>, a broken first stage exits <code>0</code> silently; without redirection or process substitution, a <code>while read</code> loop after a pipe loses its counter in bash; and plain <code>xargs</code> splits filenames containing spaces like <code>Bien ban su co.log</code> into four bogus arguments.</p>
<p><strong>What to do:</strong> Run the six experiments below in <code>~/lab-lnx-3</code> (make sure you are in <code>bash</code>, not <code>zsh</code>, so Step 4 shows the real bash subshell behaviour). Steps 1, 2, 3, and 5 are guided demos; fill in <strong><code>TODO 2A</code></strong> (feed <code>grep -E 'ERROR|FATAL' logs/labflow-api.log</code> into a <code>while read -r _</code> counter without losing <code>err_count</code> in a subshell) and <strong><code>TODO 2B</code></strong> (convert newlines in <code>lists/report-names.txt</code> to NUL bytes and pass them safely to <code>xargs -0</code> with <code>-n1</code> and <code>-I{}</code> so <code>Bien ban su co.log</code> stays intact):</p>
<pre><code class="language-bash">echo "--- 1. Ong dan chay song song va SIGPIPE (ma 141) ---"
yes | head -3
st=("&#36;{PIPESTATUS[@]}")
echo "PIPESTATUS cua yes | head -3: &#36;{st[*]}"

echo "--- 2. Ma thoat chuoi ong: mac dinh vs set -o pipefail ---"
grep -q "FATAL" logs/khong-ton-tai.log 2&gt;/dev/null | cat
st=("&#36;{PIPESTATUS[@]}")
echo "Mac dinh khong pipefail: exit=&#36;{st[1]} | PIPESTATUS=&#36;{st[*]}"

set -o pipefail
grep -q "FATAL" logs/khong-ton-tai.log 2&gt;/dev/null | cat
rc=$?
set +o pipefail
echo "Khi bat pipefail: exit=$rc"

echo "--- 3. stderr khong di qua ong neu thieu 2&gt;&amp;1 ---"
echo "Khong gop stderr:"
bash bin/health-probe.sh 2&gt;/dev/null | grep -cE 'WARN|ERROR' || true
echo "Co gop 2&gt;&amp;1 |:"
bash bin/health-probe.sh 2&gt;&amp;1 | grep -cE 'WARN|ERROR'

echo "--- 4. Cai bay shell con: cat | while vs chuyen huong &lt; va &lt; &lt;(...) ---"
count=0
cat logs/labflow-api.log | while read -r _; do
  count=$((count + 1))
done
echo "Dem bang ong (bi mat bien trong shell con): $count"

count=0
while read -r _; do
  count=$((count + 1))
done &lt; logs/labflow-api.log
echo "Dem bang chuyen huong &lt; file: $count"

err_count=0
# TODO 2A: Count lines from grep -E 'ERROR|FATAL' logs/labflow-api.log using while read -r _ without a pipe subshell (must print 5)
echo "Dem bang thay the tien trinh &lt; &lt;(grep ...): $err_count"

echo "--- 5. Thay the tien trinh &lt;(sort ...) so hai danh sach khong can file tam ---"
diff -u &lt;(LC_ALL=C sort lists/required.txt) &lt;(LC_ALL=C sort lists/installed.txt) | grep -E '^[+-][^+-]' || true

echo "--- 6. xargs: vo vi dau cach vs an toan voi NUL, -I{} va -P 4 ---"
echo "xargs thuong bi che ten file co dau cach:"
xargs -n1 echo "FILE:" &lt; lists/report-names.txt
printf '%s&#92;n' "An toan bang tr '&#92;&#92;n' '&#92;&#92;0' | xargs -0:"
# TODO 2B (part 1): Turn newlines in lists/report-names.txt into NUL bytes and pass to xargs -0 -n1 echo "FILE:" (Bien ban su co.log must stay on 1 line)
echo "xargs -I{} dat tham so giua lenh:"
# TODO 2B (part 2): Same NUL stream into xargs -0 -I{} echo "mv '{}' 'archive/{}'"
echo "xargs -P 4 chay song song (sap xep de kiem tra):"
printf 'task-1&#92;ntask-2&#92;ntask-3&#92;ntask-4&#92;n' | xargs -P 4 -n1 echo "DONE:" | LC_ALL=C sort</code></pre>
<p><strong>Expected output</strong> (captured on macOS arm64, <code>/bin/bash</code> 3.2.57):</p>
<div class="out">--- 1. Ong dan chay song song va SIGPIPE (ma 141) ---
y
y
y
PIPESTATUS cua yes | head -3: 141 0
--- 2. Ma thoat chuoi ong: mac dinh vs set -o pipefail ---
Mac dinh khong pipefail: exit=0 | PIPESTATUS=2 0
Khi bat pipefail: exit=2
--- 3. stderr khong di qua ong neu thieu 2&gt;&amp;1 ---
Khong gop stderr:
0
Co gop 2&gt;&amp;1 |:
2
--- 4. Cai bay shell con: cat | while vs chuyen huong &lt; va &lt; &lt;(...) ---
Dem bang ong (bi mat bien trong shell con): 0
Dem bang chuyen huong &lt; file: 12
Dem bang thay the tien trinh &lt; &lt;(grep ...): 5
--- 5. Thay the tien trinh &lt;(sort ...) so hai danh sach khong can file tam ---
-jq
+htop
-postgresql
-ripgrep
+vim
--- 6. xargs: vo vi dau cach vs an toan voi NUL, -I{} va -P 4 ---
xargs thuong bi che ten file co dau cach:
FILE: summary.log
FILE: Bien
FILE: ban
FILE: su
FILE: co.log
FILE: metrics.log
An toan bang tr '&#92;n' '&#92;0' | xargs -0:
FILE: summary.log
FILE: Bien ban su co.log
FILE: metrics.log
xargs -I{} dat tham so giua lenh:
mv 'summary.log' 'archive/summary.log'
mv 'Bien ban su co.log' 'archive/Bien ban su co.log'
mv 'metrics.log' 'archive/metrics.log'
xargs -P 4 chay song song (sap xep de kiem tra):
DONE: task-1
DONE: task-2
DONE: task-3
DONE: task-4</div>
<p><strong>Done when:</strong> <code>PIPESTATUS</code> for <code>yes | head -3</code> is <code>141 0</code>; without <code>pipefail</code> the pipeline reports <code>exit=0</code> despite <code>PIPESTATUS=2 0</code>, while <code>set -o pipefail</code> surfaces <code>exit=2</code>; merging stderr via <code>2&gt;&amp;1 |</code> raises the match count from <code>0</code> to <code>2</code>; the piped <code>while</code> loop prints <code>0</code> while <code>&lt; file</code> prints <code>12</code> and <code>&lt; &lt;(grep …)</code> prints <code>5</code>; <code>tr '&#92;n' '&#92;0' | xargs -0</code> keeps <code>Bien ban su co.log</code> intact as one line; and <code>xargs -P 4</code> finishes all 4 parallel tasks.</p>

<h4>Task 3 — Hunt incident traces with grep, ERE/BRE/fixed strings &amp; exit codes (Lesson 3.3)</h4>
<p><strong>Why this step:</strong> During a 500/502 outage, you need answers in seconds without false positives (<a href="/courses/linux-bash/learn?lessonSlug=lnx-3-3-grep-regex">Lesson 3.3</a>). Plain <code>grep</code> treats dots as wildcards, recursive <code>grep</code> without <code>--exclude-dir</code> wastes 95% of its time scanning <code>node_modules</code>, and forgetting that exit code <code>2</code> means "missing file" turns broken monitoring scripts into silent lies.</p>
<p><strong>What to do:</strong> Run the six incident-hunting queries across <code>logs/</code>, <code>lists/</code>, and <code>src/</code>. Steps 1, 2, 5, and 6 are guided; write <strong><code>TODO 3A</code></strong> (recursive <code>grep</code> on <code>src/</code> for <code>TODO|FIXME</code> in <code>*.ts</code> files only, excluding <code>node_modules</code> and <code>.git</code>) and <strong><code>TODO 3B</code></strong> (whole-line literal set intersection of <code>lists/blocked-ips.txt</code> and <code>lists/seen-ips.txt</code>) yourself:</p>
<pre><code class="language-bash">echo "--- 1. grep -F (chuoi co dinh) vs grep thuong (dau cham la ky tu bat ky) ---"
echo "Khong co -F (khop nham 10x0y1z5):"
grep "10.0.1.5" logs/ip-trap.log
echo "Co -F (chi dung IP 10.0.1.5):"
grep -F "10.0.1.5" logs/ip-trap.log

echo "--- 2. -E, -i, -c, -n, -w, -oE va co ngu canh -B/-A ---"
echo "Tong dong ERROR hoac FATAL (khong phan biet hoa thuong):"
grep -ciE "error|fatal" logs/labflow-api.log
echo "Chi dong co tu 'error' viet thuong (nguyen tu -w):"
grep -wn "error" logs/labflow-api.log
echo "Ngu canh loi Prisma (-B1 -A2):"
grep -n -B1 -A2 "PrismaClientInitializationError" logs/labflow-api.log
echo "Rut rieng do tre ms (-oE):"
grep -oE "[0-9]+ms" logs/labflow-api.log
echo "Thong ke ma trang thai 4xx/5xx tu nginx-access.log:"
grep -oE '" [45][0-9]{2} ' logs/nginx-access.log | LC_ALL=C sort | uniq -c

echo "--- 3. Tim trong kho ma src/ bo qua node_modules va .git ---"
# TODO 3A: Recursively search src/ with line numbers for TODO or FIXME in *.ts files only, excluding node_modules and .git, piped to LC_ALL=C sort (expected 2 hits)

echo "--- 4. Giao tap hop nhanh bang grep -Fxf ---"
# TODO 3B: With one grep command, print lines from lists/seen-ips.txt that exactly match whole literal lines in lists/blocked-ips.txt (expected 2 IPs)

echo "--- 5. Ba muc ma thoat cua grep -q: 0 (thay), 1 (khong thay), 2 (loi file) ---"
grep -q "FATAL" logs/labflow-api.log; echo "FATAL exit=$?"
grep -q "PANIC" logs/labflow-api.log; echo "PANIC exit=$?"
grep -qs "FATAL" logs/khong-ton-tai.log; echo "missing exit=$?"

echo "--- 6. Bay BSD grep voi dau neo &#92;$ truoc &#92;| vs dang di dong -vE ---"
echo "BRE voi &#92;&#92;| va &#92;$ (tren macOS BSD bo sot /health va /metrics):"
/usr/bin/grep -v '/health$&#92;|/metrics$&#92;|/ready$' lists/keep-routes.txt
echo "Dung -vE (chay giong nhau tren ca macOS lan Ubuntu):"
/usr/bin/grep -vE '/health$|/metrics$|/ready$' lists/keep-routes.txt</code></pre>
<p><strong>Expected output</strong> (captured on macOS arm64 with BSD <code>grep 2.6.0-FreeBSD</code> — note that in Step 6 on Ubuntu GNU <code>grep</code>, both the BRE command and <code>-vE</code> output only <code>/api/v1/labs</code>, whereas macOS BSD <code>grep</code> leaks <code>/health</code> and <code>/metrics</code> under BRE; also GNU <code>uniq -c</code> pads counts with 6 spaces instead of 3):</p>
<div class="out">--- 1. grep -F (chuoi co dinh) vs grep thuong (dau cham la ky tu bat ky) ---
Khong co -F (khop nham 10x0y1z5):
2026-10-20 08:01:00 INFO  upstream host=10.0.1.5 ok
2026-10-20 08:01:02 INFO  session token=10x0y1z5 ok
2026-10-20 08:01:05 WARN  retry host=10.0.1.5 timeout
Co -F (chi dung IP 10.0.1.5):
2026-10-20 08:01:00 INFO  upstream host=10.0.1.5 ok
2026-10-20 08:01:05 WARN  retry host=10.0.1.5 timeout
--- 2. -E, -i, -c, -n, -w, -oE va co ngu canh -B/-A ---
Tong dong ERROR hoac FATAL (khong phan biet hoa thuong):
6
Chi dong co tu 'error' viet thuong (nguyen tu -w):
8:2026-10-20 08:14:15 error retry 1/3 for redis queue job 4021
Ngu canh loi Prisma (-B1 -A2):
2-2026-10-20 08:14:05 INFO  handling POST /api/v1/bookings
3:2026-10-20 08:14:05 ERROR PrismaClientInitializationError: Can not reach database server
4-2026-10-20 08:14:05 ERROR   at connectPool (src/db.ts:41)
5-2026-10-20 08:14:05 ERROR   at createBooking (src/api/bookings.ts:88)
Rut rieng do tre ms (-oE):
1840ms
42ms
620ms
5ms
Thong ke ma trang thai 4xx/5xx tu nginx-access.log:
   1 " 401 
   1 " 403 
   1 " 404 
   1 " 500 
   3 " 502 
--- 3. Tim trong kho ma src/ bo qua node_modules va .git ---
src/api/bookings.ts:1:// FIXME: enforce Prisma transaction lock on room slot
src/index.ts:1:// TODO: wire graceful shutdown before v2.2
--- 4. Giao tap hop nhanh bang grep -Fxf ---
198.51.100.77
203.0.113.99
--- 5. Ba muc ma thoat cua grep -q: 0 (thay), 1 (khong thay), 2 (loi file) ---
FATAL exit=0
PANIC exit=1
missing exit=2
--- 6. Bay BSD grep voi dau neo $ truoc &#92;| vs dang di dong -vE ---
BRE voi &#92;| va $ (tren macOS BSD bo sot /health va /metrics):
/health
/metrics
/api/v1/labs
Dung -vE (chay giong nhau tren ca macOS lan Ubuntu):
/api/v1/labs</div>
<p><strong>Done when:</strong> <code>grep -F "10.0.1.5"</code> returns only the 2 real IP lines (skipping <code>10x0y1z5</code>); <code>-ciE "error|fatal"</code> returns <code>6</code>; <code>-B1 -A2</code> shows the <code>POST /api/v1/bookings</code> trigger line plus the 2 stack frames; <code>src/</code> search returns only 2 lines (zero hits inside <code>node_modules/</code> or <code>.git/</code>); <code>grep -Fxf</code> prints <code>198.51.100.77</code> and <code>203.0.113.99</code>; the three <code>grep -q</code> checks exit <code>0</code>, <code>1</code>, <code>2</code>; and <code>-vE</code> prints only <code>/api/v1/labs</code> on both macOS and Ubuntu.</p>

<h4>Task 4 — Small Unix tools, CRLF repair, comm/join/paste &amp; diff/patch/cmp (Lesson 3.4)</h4>
<p><strong>Why this step:</strong> Ten tiny commands replace spreadsheets and throwaway scripts (<a href="/courses/linux-bash/learn?lessonSlug=lnx-3-4-bo-cong-cu-nho">Lesson 3.4</a>). Here you fix the multi-space <code>cut</code> bug, sort human sizes and release versions accurately, catch duplicate booking IDs, repair a teammate's Windows CRLF script, reconcile staging packages with <code>comm</code>, LEFT JOIN student loans with <code>join -a1</code>, and verify an nginx config patch byte-for-byte with <code>diff -u</code> + <code>patch</code> + <code>cmp -s</code>.</p>
<p><strong>What to do:</strong> First test running <code>./scripts/crlf-helper.sh</code> directly once (on macOS bash 3.2 it fails with <code>/bin/bash^M: bad interpreter: No such file or directory</code>; on Ubuntu 24.04 bash 5.2 it fails with <code>cannot execute: required file not found</code>), then execute the six workflows below. Write <strong><code>TODO 4A</code></strong> (strip CR bytes from <code>scripts/crlf-helper.sh</code> into <code>work/lf-helper.sh</code>) and <strong><code>TODO 4B</code></strong> (use <code>comm</code> with sorted inputs to find missing and extra VPS packages, then collapse missing packages into one comma-separated line with portable <code>paste</code>) yourself:</p>
<pre><code class="language-bash">echo "--- 1. cut bi vo voi nhieu dau cach vs tr -s va awk ---"
echo "cut -d' ' -f2 (ra dong trong):"
cut -d' ' -f2 lists/disk-usage.txt
echo "tr -s ' ' | cut -d' ' -f2 (chuan):"
tr -s ' ' &lt; lists/disk-usage.txt | cut -d' ' -f2

echo "--- 2. sort -h, sort -V, sort -k2,2n, uniq -d va chuoi 5 chang ---"
echo "Sap xep dung luong dung sort -h -k2,2:"
sort -k2,2h lists/disk-usage.txt
echo "Sap xep phien ban dung sort -V:"
sort -V lists/releases.txt | paste -sd' ' -
echo "Tim booking_id trung trong data/bookings.csv (bo dong tieu de bang tail -n +2):"
tail -n +2 data/bookings.csv | cut -d, -f1 | LC_ALL=C sort | uniq -d
echo "Sap xep booking theo so phut giam dan (-t, -k4,4nr):"
tail -n +2 data/bookings.csv | sort -t, -k4,4nr | head -3
echo "Top 3 endpoint trong nginx-access.log (chuoi 5 chang):"
awk '{print $7}' logs/nginx-access.log | LC_ALL=C sort | uniq -c | sort -rn | head -3

printf '%s&#92;n' "--- 3. Sua file dinh CRLF cua Windows bang tr -d '&#92;&#92;r' ---"
file scripts/crlf-helper.sh
echo "So dong chua ky tu CR truoc khi sua:"
LC_ALL=C grep -c $'&#92;r' scripts/crlf-helper.sh
# TODO 4A: Strip all &#92;r bytes from scripts/crlf-helper.sh into work/lf-helper.sh so ./work/lf-helper.sh prints "LabFlow CRLF helper ok"
chmod +x work/lf-helper.sh
./work/lf-helper.sh

echo "--- 4. comm, join (-a1 LEFT JOIN), paste va column ---"
echo "Goi con THIEU tren VPS (comm -23):"
# TODO 4B (part 1): Print packages in lists/required.txt that are missing from lists/installed.txt using comm -23 (remember sort + LC_ALL=C)
echo "Goi da cai nhung KHONG can (comm -13):"
# TODO 4B (part 2): Print packages in lists/installed.txt that are not in lists/required.txt using comm -13
echo "LEFT JOIN sinh vien voi thiet bi muon (join -t, -a1):"
join -t, -a1 &lt;(LC_ALL=C sort -t, -k1,1 data/students.csv) &lt;(LC_ALL=C sort -t, -k1,1 data/loans.csv) | column -t -s,
echo "Don danh sach goi con thieu thanh 1 dong (paste -sd, -):"
# TODO 4B (part 3): Pipe the missing-packages list into paste to output jq,postgresql,ripgrep (portable on macOS BSD &amp; Ubuntu GNU)

echo "--- 5. diff -u, patch va cmp -s (chu y ma thoat 0/1/2) ---"
diff -u config/nginx.old.conf config/nginx.new.conf &gt; work/nginx.patch || true
echo "So dong them va bo trong patch:"
echo "added=$(grep -c '^+[^+]' work/nginx.patch) removed=$(grep -c '^-[^-]' work/nginx.patch)"
cp config/nginx.old.conf work/nginx.patched.conf
patch -s work/nginx.patched.conf &lt; work/nginx.patch
cmp -s work/nginx.patched.conf config/nginx.new.conf &amp;&amp; echo "cmp -s: KHOP 100% (exit=0)"
diff -q config/nginx.old.conf config/nginx.new.conf &gt;/dev/null; echo "diff -q 2 file khac nhau: exit=$?"

echo "--- 6. Byte vs ky tu UTF-8 (wc -c vs wc -m) ---"
echo "wc -c cua 'Phòng': $(printf 'Phòng' | wc -c | tr -d ' ')"
echo "wc -m UTF-8 cua 'Phòng': $(printf 'Phòng' | LC_ALL=C.UTF-8 wc -m | tr -d ' ')"</code></pre>
<p><strong>Expected output</strong> (captured on macOS arm64, <code>/bin/bash</code> 3.2.57 — note that <code>uniq -c</code> indentation and <code>column</code> column spacing may differ slightly by a space or two on GNU coreutils):</p>
<div class="out">--- 1. cut bi vo voi nhieu dau cach vs tr -s va awk ---
cut -d' ' -f2 (ra dong trong):





tr -s ' ' | cut -d' ' -f2 (chuan):
512K
2G
14M
3K
840K
--- 2. sort -h, sort -V, sort -k2,2n, uniq -d va chuoi 5 chang ---
Sap xep dung luong dung sort -h -k2,2:
redis-dump      3K
nginx-cache     512K
uploads-tmp     840K
api-logs        14M
postgres-data   2G
Sap xep phien ban dung sort -V:
v2.1 v2.2 v2.9 v2.10
Tim booking_id trung trong data/bookings.csv (bo dong tieu de bang tail -n +2):
BK-1003
Sap xep booking theo so phut giam dan (-t, -k4,4nr):
BK-1002,LAB-A1,SE1803,120
BK-1001,LAB-A1,SE1802,90
BK-1003,LAB-B2,SE1801,60
Top 3 endpoint trong nginx-access.log (chuoi 5 chang):
   5 /api/v1/labs
   4 /api/v1/bookings
   3 /api/v1/loans
--- 3. Sua file dinh CRLF cua Windows bang tr -d '&#92;r' ---
scripts/crlf-helper.sh: Bourne-Again shell script text executable, ASCII text, with CRLF line terminators
So dong chua ky tu CR truoc khi sua:
2
LabFlow CRLF helper ok
--- 4. comm, join (-a1 LEFT JOIN), paste va column ---
Goi con THIEU tren VPS (comm -23):
jq
postgresql
ripgrep
Goi da cai nhung KHONG can (comm -13):
htop
vim
LEFT JOIN sinh vien voi thiet bi muon (join -t, -a1):
SE1801  An    Multimeter-02
SE1801  An    RaspberryPi-04
SE1802  Binh  Oscilloscope-01
SE1803  Chi   ESP32-Kit-07
SE1804  Dung
Don danh sach goi con thieu thanh 1 dong (paste -sd, -):
jq,postgresql,ripgrep
--- 5. diff -u, patch va cmp -s (chu y ma thoat 0/1/2) ---
So dong them va bo trong patch:
added=3 removed=2
cmp -s: KHOP 100% (exit=0)
diff -q 2 file khac nhau: exit=1
--- 6. Byte vs ky tu UTF-8 (wc -c vs wc -m) ---
wc -c cua 'Phòng': 6
wc -m UTF-8 cua 'Phòng': 5</div>
<p><strong>Done when:</strong> <code>cut -d' ' -f2</code> outputs blank lines while <code>tr -s ' ' | cut -d' ' -f2</code> prints all 5 sizes; <code>sort -k2,2h</code> puts <code>3K</code> first and <code>2G</code> last; <code>sort -V</code> orders <code>v2.1 v2.2 v2.9 v2.10</code>; <code>uniq -d</code> catches <code>BK-1003</code>; Top 3 endpoints are <code>5 /api/v1/labs</code>, <code>4 /api/v1/bookings</code>, <code>3 /api/v1/loans</code>; <code>./work/lf-helper.sh</code> prints <code>LabFlow CRLF helper ok</code>; <code>comm -23</code> lists <code>jq</code>, <code>postgresql</code>, <code>ripgrep</code>; <code>join -a1</code> keeps <code>SE1804 Dung</code> even with no loan; <code>cmp -s</code> confirms 100% match after <code>patch</code> while <code>diff -q</code> exits <code>1</code>; and <code>"Phòng"</code> measures <code>6</code> bytes vs <code>5</code> UTF-8 characters.</p>

<h4>Task 5 — Safe stream editing with sed and single-pass reporting with awk (Lessons 3.5 &amp; 3.6)</h4>
<p><strong>Why this step:</strong> When you must edit a config reproducibly or aggregate a multi-gigabyte log without sorting it onto disk, <a href="/courses/linux-bash/learn?lessonSlug=lnx-3-5-sed">Lesson 3.5 (<code>sed</code>)</a> and <a href="/courses/linux-bash/learn?lessonSlug=lnx-3-6-awk">Lesson 3.6 (<code>awk</code>)</a> are your heavy hitters. Everything below is written in portable POSIX style so it runs identically on macOS BSD <code>sed</code>/<code>awk</code>, Ubuntu GNU <code>sed</code>/<code>mawk</code>, and Fedora <code>gawk</code>.</p>
<p><strong>What to do:</strong> In Part A, run the guided <code>sed</code> commands (comment stripping, URL dry-run, inode check, <code>keepalive=32</code>, <code>&#92;&amp;</code>, and <code>3q</code>) and complete <strong><code>TODO 5A</code></strong> yourself: reformat <code>release_date=YYYY-MM-DD</code> to <code>DD/MM/YYYY</code> using capture groups and raise <code>timeout=30</code> → <code>60</code> inside <code>[upstream]…[/upstream]</code> <em>only</em> (leaving <code>[worker]</code> untouched). In Part B, run Steps 4–7 and complete <strong><code>TODO 5B</code></strong> yourself: write a single two-file POSIX <code>awk</code> (<code>NR==FNR</code>) query joining <code>lists/ip-owners.txt</code> with <code>logs/nginx-access.log</code> to report error counts (<code>$9 &gt;= 400</code>) by IP and owner.</p>
<pre><code class="language-bash">echo "=== PHAN A: sed ==="
echo "--- 1. Boc chu thich va dong trong (dung [[:space:]] di dong) ---"
sed -E '/^[[:space:]]*#/d; /^[[:space:]]*$/d' config/labflow.conf

echo "--- 2. Doi dau phan cach | cho URL, them g va nhom bat giu ngay ---"
cp config/labflow.conf work/labflow-edited.conf
echo "Chay thu (-n ...p) nang http:// len https:// (co g):"
sed -n -E 's|http://|https://|gp' work/labflow-edited.conf

echo "Ap dung sua tai cho di dong (-i.bak) va doi dinh dang ngay + tang timeout trong [upstream]:"
get_inode() {
  case "$(uname -s)" in
    Darwin) stat -f %i "$1" ;;
    *)      stat -c %i "$1" ;;
  esac
}
ino_before=$(get_inode work/labflow-edited.conf)
sed -i.bak -E 's|http://|https://|g' work/labflow-edited.conf
ino_after=$(get_inode work/labflow-edited.conf)
if [ "$ino_before" != "$ino_after" ]; then
  echo "sed -i.bak da tao inode moi (khac inode ban dau)"
fi
# TODO 5A (part 1): Use portable sed -i.bak2 -E with capture groups to change release_date=2026-10-20 to release_date=20/10/2026 in work/labflow-edited.conf
# TODO 5A (part 2): Use portable sed -i.bak3 with an address range (/^&#92;[upstream&#92;]/,/^&#92;[&#92;/upstream&#92;]/) to change timeout=30 to timeout=60 ONLY inside [upstream]
sed -i.bak4 '/^&#92;[upstream&#92;]/a&#92;
keepalive=32' work/labflow-edited.conf

echo "Ket qua work/labflow-edited.conf sau khi bo chu thich:"
sed -E '/^[[:space:]]*#/d; /^[[:space:]]*$/d' work/labflow-edited.conf

echo "--- 3. Thoat ky tu &amp; trong phan thay the va thoat som q ---"
echo "mode=dev" | sed 's/mode=dev/mode=prod&#92;&amp;audit=1/'
echo "Doc dung dong 1..3 cua labflow-api.log roi dung ngay (3q):"
sed -n '1,3p;3q' logs/labflow-api.log

echo "=== PHAN B: awk (POSIX - chay nhu nhau tren BSD awk, mawk va gawk) ==="
echo "--- 4. Tong quan nginx-access.log trong 1 luot doc (BEGIN/END + +0) ---"
awk '
  { total++; bytes += $10 }
  $9 &gt;= 400 { err++ }
  $9 &gt;= 500 { s5xx++ }
  END {
    printf "requests=%d err_4xx_5xx=%d err_5xx=%d err_rate=%.1f%% total_bytes=%d&#92;n",
      total+0, err+0, s5xx+0, (total ? (err+0)*100/total : 0), bytes+0
  }
' logs/nginx-access.log

echo "--- 5. Bang thong (byte) theo tung IP (mang lien ket + printf + sort) ---"
awk '{b[$1] += $10; c[$1]++} END {for (ip in b) printf "%-15s %3d req %7d bytes&#92;n", ip, c[ip], b[ip]}' logs/nginx-access.log | sort -k4,4nr

echo "--- 6. So request theo gio bang -F'[:[]' ---"
awk -F'[:[]' '{h[$3]++} END {for (x in h) printf "gio %s: %d req&#92;n", x, h[x]}' logs/nginx-access.log | LC_ALL=C sort

echo "--- 7. Endpoint khong trung giu thu tu (!seen) va truyen bien bang -v ---"
awk '!seen[$7]++ {print $7}' logs/nginx-access.log
min_bytes=4000
echo "So request co phan hoi &gt;= $min_bytes bytes:"
awk -v min="$min_bytes" '$10 &gt;= min {n++} END {print n+0}' logs/nginx-access.log

echo "--- 8. Tra cuu hai file bang NR==FNR (gan nhan chu IP vao bao cao loi &gt;=400) ---"
# TODO 5B: Write one POSIX awk command reading lists/ip-owners.txt (NR==FNR) then logs/nginx-access.log to count $9 &gt;= 400 errors per IP, look up owner (default "unknown"), printf "%-15s %-16s %d errors&#92;n", and pipe to sort -k3,3nr -k1,1</code></pre>
<p><strong>Expected output</strong> (captured on macOS arm64 with BSD <code>sed</code> and <code>bwk awk 20200816</code> — identical on Ubuntu 24.04 <code>mawk</code> and Fedora <code>gawk</code>):</p>
<div class="out">=== PHAN A: sed ===
--- 1. Boc chu thich va dong trong (dung [[:space:]] di dong) ---
API_URL=http://staging.labflow.local/api
BACKUP_URL=http://staging.labflow.local/api http://backup.labflow.local/api
mode=dev
release_date=2026-10-20
[upstream]
timeout=30
retries=1
[/upstream]
[worker]
timeout=30
retries=1
[/worker]
--- 2. Doi dau phan cach | cho URL, them g va nhom bat giu ngay ---
Chay thu (-n ...p) nang http:// len https:// (co g):
API_URL=https://staging.labflow.local/api
BACKUP_URL=https://staging.labflow.local/api https://backup.labflow.local/api
Ap dung sua tai cho di dong (-i.bak) va doi dinh dang ngay + tang timeout trong [upstream]:
sed -i.bak da tao inode moi (khac inode ban dau)
Ket qua work/labflow-edited.conf sau khi bo chu thich:
API_URL=https://staging.labflow.local/api
BACKUP_URL=https://staging.labflow.local/api https://backup.labflow.local/api
mode=dev
release_date=20/10/2026
[upstream]
keepalive=32
timeout=60
retries=1
[/upstream]
[worker]
timeout=30
retries=1
[/worker]
--- 3. Thoat ky tu &amp; trong phan thay the va thoat som q ---
mode=prod&amp;audit=1
Doc dung dong 1..3 cua labflow-api.log roi dung ngay (3q):
2026-10-20 08:14:01 INFO  server listening on :4000
2026-10-20 08:14:05 INFO  handling POST /api/v1/bookings
2026-10-20 08:14:05 ERROR PrismaClientInitializationError: Can not reach database server
=== PHAN B: awk (POSIX - chay nhu nhau tren BSD awk, mawk va gawk) ===
--- 4. Tong quan nginx-access.log trong 1 luot doc (BEGIN/END + +0) ---
requests=16 err_4xx_5xx=7 err_5xx=4 err_rate=43.8% total_bytes=31707
--- 5. Bang thong (byte) theo tung IP (mang lien ket + printf + sort) ---
203.0.113.45      5 req   20160 bytes
198.51.100.12     3 req   10272 bytes
198.51.100.77     6 req    1115 bytes
192.0.2.19        2 req     160 bytes
--- 6. So request theo gio bang -F'[:[]' ---
gio 08: 9 req
gio 09: 7 req
--- 7. Endpoint khong trung giu thu tu (!seen) va truyen bien bang -v ---
/api/v1/labs
/api/v1/bookings
/api/v1/auth/me
/api/v1/loans
/api/v1/gifs
/health
/api/v1/admin
So request co phan hoi &gt;= 4000 bytes:
5
--- 8. Tra cuu hai file bang NR==FNR (gan nhan chu IP vao bao cao loi &gt;=400) ---
198.51.100.77   scanner-bot      6 errors
192.0.2.19      qa-staging       1 errors</div>
<p><strong>Done when:</strong> <code>work/labflow-edited.conf</code> upgrades both URLs on <code>BACKUP_URL</code> to <code>https://</code>, proves <code>sed -i.bak</code> created a new inode, changes <code>release_date</code> to <code>20/10/2026</code>, sets <code>timeout=60</code> and <code>keepalive=32</code> inside <code>[upstream]</code> while <code>[worker]</code> stays <code>timeout=30</code>; the escaped <code>&#92;&amp;</code> command outputs literal <code>mode=prod&amp;audit=1</code>; and the <code>awk</code> report prints <code>requests=16 err_4xx_5xx=7 err_5xx=4 err_rate=43.8% total_bytes=31707</code>, puts <code>203.0.113.45</code> first in bytes (<code>20160</code>), counts <code>9</code> requests at hour 08 and <code>7</code> at hour 09, finds <code>5</code> responses <code>&gt;= 4000</code> bytes, and attributes <code>6 errors</code> to <code>198.51.100.77 (scanner-bot)</code>.</p>

<h4>Task 6 — Diagnose and fix four real bugs in scripts/triage-broken.sh (Synthesis)</h4>
<p><strong>Why this step:</strong> Reading broken output and tracing it back to exact shell mechanics is the #1 skill in on-call work and OJT. A teammate pushed <code>scripts/triage-broken.sh</code> containing <strong>four classic Chapter 3 bugs</strong>: two carry a symptom-only <code># TODO</code> comment, and <strong>two have no marker at all</strong> so you must catch them directly from the wrong output.</p>
<p><strong>Step 1 — Run the broken script first and study every line of output:</strong></p>
<pre><code class="language-bash">bash scripts/triage-broken.sh</code></pre>
<p><strong>Observed broken output</strong> (captured on macOS arm64, <code>/bin/bash</code> 3.2.57 — note: on Ubuntu 24.04 GNU <code>sed</code>, instead of <code>sed: ork/app-patch.env: No such file or directory</code>, <code>sed -i</code> runs silently and corrupts the line into <code>mode=prodmode=devaudit=1</code>!):</p>
<div class="out">=== Bat dau ra soat su co LabFlow v2.1 ===
WARN slow_query=1840ms endpoint=/api/v1/bookings
ERROR prisma=P1001 db_connect_failed
So dong WARN/ERROR trong triage-probe.log:
0
Tong so dong ERROR/FATAL trong labflow-api.log:
0
sed: ork/app-patch.env: No such file or directory
Dong mode sau khi sua:
mode=dev
Top 3 IP goi nhieu nhat:
   1 203.0.113.45 - - [20/Oct/2026:09:04:04 +0000] "GET /api/v1/loans HTTP/1.1" 200 2400
   1 203.0.113.45 - - [20/Oct/2026:09:01:01 +0000] "GET /api/v1/labs HTTP/1.1" 200 5120
   1 203.0.113.45 - - [20/Oct/2026:08:14:06 +0000] "GET /api/v1/loans HTTP/1.1" 200 2400
=== Ket thuc ra soat ===</div>
<p><strong>Step 2 — Diagnose and fix all four bugs in <code>scripts/triage-broken.sh</code>:</strong> Open <code>scripts/triage-broken.sh</code> in your editor and repair all four defective stages so the script runs cleanly on <strong>both macOS BSD and Ubuntu GNU</strong>: capture stderr into <code>work/triage-probe.log</code>, report the true <code>ERROR|FATAL</code> count, update only the active <code>^mode=dev$</code> line to literal <code>mode=prod&amp;audit=1</code> (without touching the commented <code># mode=dev</code> line or leaving <code>.bak</code> trash behind), print the real Top 3 IPs by request count, and enable <code>set -euo pipefail</code> at the top of the script.</p>
<div class="callout warn"><p><strong>Tip on when to add <code>set -euo pipefail</code>:</strong> If you add <code>set -euo pipefail</code> <em>before</em> fixing the <code>awk</code> line and re-run <code>bash scripts/triage-broken.sh</code>, bash aborts immediately with <code>$1: unbound variable</code> (different from the broken output in Step 1). That error is actually <code>set -u</code> catching one of the four bugs for you: inside double quotes, bash tries to expand its own empty argument <code>$1</code> before <code>awk</code> ever runs. If you prefer testing each of the four fixes one by one first, add <code>set -euo pipefail</code> as your final edit and re-run to confirm a clean exit <code>0</code>.</p></div>
<p><strong>Step 3 — Re-run your fixed script and run 4 independent verification checks:</strong></p>
<pre><code class="language-bash">bash scripts/triage-broken.sh

echo "--- Kiem chung doc lap 4 tieu chi ---"
echo "1. So dong trong work/triage-probe.log (ca OK + WARN + ERROR):"
wc -l &lt; work/triage-probe.log | tr -d ' '
echo "2. Dong mode= trong work/app-patch.env va kiem dong chu thich con nguyen:"
grep 'mode=' work/app-patch.env
echo "3. Kiem tra bang awk don luot (khop Top 1 IP):"
awk '{c[$1]++} END {for (ip in c) print c[ip], ip}' logs/nginx-access.log | sort -rn | head -1
echo "4. Doi chieu so dong ERROR/FATAL trong logs/labflow-api.log:"
grep -cE "ERROR|FATAL" logs/labflow-api.log</code></pre>
<p><strong>Expected output after your fix</strong> (captured on macOS arm64, <code>/bin/bash</code> 3.2.57 — descriptive <code>echo</code> labels do not need to match word-for-word, and GNU <code>uniq -c</code> uses 6-space padding):</p>
<div class="out">=== Bat dau ra soat su co LabFlow v2.1 ===
So dong WARN/ERROR trong triage-probe.log:
2
Tong so dong ERROR/FATAL trong labflow-api.log:
5
Dong mode sau khi sua:
mode=prod&amp;audit=1
Top 3 IP goi nhieu nhat:
   6 198.51.100.77
   5 203.0.113.45
   3 198.51.100.12
=== Ket thuc ra soat ===
--- Kiem chung doc lap 4 tieu chi ---
1. So dong trong work/triage-probe.log (ca OK + WARN + ERROR):
4
2. Dong mode= trong work/app-patch.env va kiem dong chu thich con nguyen:
# mode=dev (commented sample - must NOT be modified)
mode=prod&amp;audit=1
3. Kiem tra bang awk don luot (khop Top 1 IP):
6 198.51.100.77
4. Doi chieu so dong ERROR/FATAL trong logs/labflow-api.log:
5</div>
<p><strong>Done when:</strong> Running <code>bash scripts/triage-broken.sh</code> exits <code>0</code> with <code>set -euo pipefail</code> enabled and zero leaked stderr warnings on screen, reports <code>2</code> WARN/ERROR lines in <code>work/triage-probe.log</code> (check 1: <code>4</code> lines total), sets active <code>mode=prod&amp;audit=1</code> while leaving <code># mode=dev …</code> untouched (check 2), outputs Top 3 IPs as <code>6 198.51.100.77</code>, <code>5 203.0.113.45</code>, <code>3 198.51.100.12</code> (check 3: matches the single-pass <code>awk</code> check), and prints <code>5</code> for <code>ERROR|FATAL</code> count (check 4: matches <code>grep -cE "ERROR|FATAL" logs/labflow-api.log</code>).</p>

<div class="callout ok"><p><strong>🐧 Linux only (Ubuntu 24.04 / WSL2 — optional exploration, not run on macOS authoring machine):</strong> If you are on Ubuntu or WSL2, try these Linux/GNU-only Chapter 3 commands inside <code>~/lab-lnx-3</code> (on macOS, <code>/proc</code> does not exist, <code>/bin/bash</code> 3.2 rejects <code>&amp;&gt;&gt;</code>/<code>|&amp;</code>, BSD <code>grep</code> rejects <code>-P</code>, BSD <code>xargs</code> rejects <code>-d</code>, BSD <code>column</code> rejects <code>-o</code>, and <code>tac</code> is absent):</p>
<pre><code class="language-bash"># 1. Inspect kernel file-descriptor wiring (Linux /proc/self/fd; on macOS use ls -l /dev/fd/)
ls -l /proc/self/fd
ls -l /proc/self/fd &gt; work/fd-out.txt 2&gt;/dev/null; cat work/fd-out.txt
ls -l /proc/self/fd | cat

# 2. Bash 4+ / Ubuntu 24.04 shorthands (syntax error on macOS /bin/bash 3.2!)
bash bin/health-probe.sh &amp;&gt;&gt; work/all-append.log
bash bin/health-probe.sh |&amp; grep -cE 'WARN|ERROR'

# 3. GNU grep -P (PCRE lookahead), GNU xargs -d, GNU column -o, tac, ripgrep
grep -oP '&#92;d+(?=ms)' logs/labflow-api.log
xargs -d '&#92;n' -n1 echo "FILE:" &lt; lists/report-names.txt
column -t -s, -o ' | ' data/students.csv
tac lists/services.txt
rg -t ts "TODO|FIXME" src/</code></pre>
<p>For reference, here is the real Ubuntu 24.04 output of <code>ls -l /proc/self/fd</code> (quoted verbatim from <a href="/courses/linux-bash/learn?lessonSlug=lnx-3-1-dong-chuan-chuyen-huong">Lesson 3.1</a>):</p>
<pre><code class="language-text">lrwx------ 1 an an 64 Sep 28 09:22 0 -&gt; /dev/pts/0
lrwx------ 1 an an 64 Sep 28 09:22 1 -&gt; /dev/pts/0
lrwx------ 1 an an 64 Sep 28 09:22 2 -&gt; /dev/pts/0
…
lrwx------ 1 an an 64 Sep 28 09:22 0 -&gt; /dev/pts/0
l-wx------ 1 an an 64 Sep 28 09:22 1 -&gt; /home/an/thu-linux/ch3/out.txt
l-wx------ 1 an an 64 Sep 28 09:22 2 -&gt; /dev/null
…
l-wx------ 1 an an 64 Sep 28 09:22 1 -&gt; pipe:[2972559]</code></pre>
</div>

<h3>⚠️ Common mistakes</h3>
<div class="callout warn"><p><strong>Read after trying Task 6 on your own:</strong> The entries below directly explain the root causes and fixes for the four bugs in <code>scripts/triage-broken.sh</code> (as well as common pitfalls in the <code>TODO</code> steps of Tasks 1–5). Attempt your own diagnosis first, then come back here to compare.</p></div>
<ol>
<li><strong>Symptom:</strong> CI log file misses compiler or database errors while errors flash on the terminal.<br><strong>Cause:</strong> Writing <code>cmd 2&gt;&amp;1 &gt; file.log</code>. The shell processes redirections left to right: <code>2&gt;&amp;1</code> points fd 2 to the terminal (where fd 1 currently points), and only then moves fd 1 to <code>file.log</code>.<br><strong>Fix:</strong> Always put <code>2&gt;&amp;1</code> <em>last</em>: <code>cmd &gt; file.log 2&gt;&amp;1</code> (note: <code>&amp;&gt;</code> has existed since bash 3.2 — it is bash-specific syntax, not POSIX <code>sh</code>; only <code>&amp;&gt;&gt;</code> and <code>|&amp;</code> require bash 4+).</li>
<li><strong>Symptom:</strong> A <code>while read</code> counter works interactively on your Mac terminal (prints <code>5</code>), then prints <code>0</code> on the Ubuntu VPS.<br><strong>Cause:</strong> macOS terminal defaults to <code>zsh</code>, which runs the last stage of a pipe in the current shell; <code>bash</code> runs every pipeline stage in a subshell, discarding variable updates when the subshell exits.<br><strong>Fix:</strong> Test scripts with <code>bash script.sh</code> and feed loops via redirection (<code>&lt; file</code>) or process substitution (<code>&lt; &lt;(cmd)</code>) instead of piping into <code>while</code>.</li>
<li><strong>Symptom:</strong> <code>sed -i 's/a/b&amp;c/' file</code> throws a bizarre <code>No such file or directory</code> error on macOS, or writes <code>bac</code> (duplicated match) on Linux, or fails to update a config bind-mounted into Docker.<br><strong>Cause:</strong> Three traps in one command: BSD <code>sed -i</code> mandates a backup suffix; unescaped <code>&amp;</code> in the replacement expands to the entire matched text; and <code>sed -i</code> writes a <em>new</em> file and renames it (creating a new inode, which single-file Docker bind mounts and hard links do not follow).<br><strong>Fix:</strong> Use portable <code>sed -i.bak</code> (and delete <code>.bak</code> after verifying) or <code>perl -pi -e</code>, escape ampersands as <code>&#92;&amp;</code>, and for single-file bind mounts overwrite in place via <code>sed … f &gt; f.tmp &amp;&amp; cat f.tmp &gt; f</code>.</li>
<li><strong>Symptom:</strong> <code>awk "{print $1}" access.log | uniq -c</code> prints whole log lines with count <code>1</code>.<br><strong>Cause:</strong> Double quotes let bash expand <code>$1</code> (empty) before <code>awk</code> starts, turning <code>{print $1}</code> into <code>{print }</code> (print full line); and <code>uniq -c</code> only collapses <em>adjacent</em> duplicate lines.<br><strong>Fix:</strong> Always wrap <code>awk</code> programs in <strong>single quotes</strong>, pass shell variables strictly via <code>-v var="$val"</code>, and always run <code>LC_ALL=C sort</code> before <code>uniq</code> (or count directly in an <code>awk</code> associative array).</li>
<li><strong>Symptom:</strong> A script with <code>set -e</code> aborts unexpectedly on <code>diff -q a b</code> or treats a missing log file in <code>grep -q</code> as "zero errors".<br><strong>Cause:</strong> Both <code>grep</code> and <code>diff</code> use 3-level exit codes: <code>0</code> (match / identical), <code>1</code> (no match / files differ — <em>not</em> an error!), and <code>2</code> (actual error such as missing file).<br><strong>Fix:</strong> Wrap expected-difference calls in <code>if diff -q …</code> or <code>|| true</code>, and check explicitly for exit code <code>2</code> when running <code>grep -q</code> in health checks.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — Running <code>sort file &gt; file</code> or <code>sed 's/a/b/' file &gt; file</code> destroys your data immediately.</strong> Because the shell opens redirections <em>before</em> launching the command, <code>&gt; file</code> truncates the file to 0 bytes before <code>sort</code> or <code>sed</code> reads a single byte. Never read and write the same path with <code>&gt;</code>; use <code>sort -o file file</code>, a temporary file plus <code>&amp;&amp; mv</code>, or <code>sed -i.bak</code>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Relying on <code>sudo echo "10.0.0.5 db" &gt;&gt; /etc/hosts</code> or BSD BRE <code>$</code> before <code>&#92;|</code>.</strong> <code>sudo</code> elevates <code>echo</code>, not your shell's <code>&gt;&gt;</code> redirection, so writing fails with <code>Permission denied</code> — use <code>echo … | sudo tee -a /etc/hosts</code> instead. Likewise, on macOS BSD <code>grep</code>, writing <code>grep -v '/health$&#92;|/metrics$'</code> treats the first <code>$</code> as a literal dollar sign and silently leaks <code>/health</code> — always write <code>grep -vE '/health$|/metrics$'</code>.</p></div>

<h3>💡 Hints</h3>
<details><summary>Hint 1 — High-level guiding questions for Tasks 1–6 (no answers revealed)</summary>
<p>Before reaching for a specific flag, ask these four diagnostic questions on any <code>TODO</code> step you are stuck on or any broken output line from <code>scripts/triage-broken.sh</code>:</p>
<ol>
<li><strong>Who interprets each token or operator first — the shell or the command?</strong> (Look at operator order, quoting, special replacement symbols, and how whitespace splits arguments.)</li>
<li><strong>Which stream is the text actually travelling on?</strong> (Are the lines you care about entering the file, entering the next stage, or leaking to your screen?)</li>
<li><strong>Does each stage see the variable scope and input preconditions it expects?</strong> (Check whether a counter is updated in the same process that prints it, and what input contract each text filter assumes.)</li>
<li><strong>Does this flag or syntax behave identically on macOS BSD and Ubuntu GNU?</strong> (Read every single line of <code>triage-broken.sh</code> output slowly — two bugs have no <code>TODO</code> tag, yet their output is visibly impossible.)</li>
</ol>
</details>
<details><summary>Hint 2 — Targeted pointers for Tasks 1–5 TODOs and Task 6's four bugs</summary>
<p><strong>Tasks 1–5 <code>TODO</code> steps:</strong></p>
<ul>
<li><strong>TODO 1A &amp; 1B (Task 1):</strong> For 1A, redirect fd 1 to <code>work/ci-ok.log</code> <em>before</em> duplicating fd 2 onto fd 1. For 1B, merge stderr into stdout <em>before</em> the first <code>|</code>, pipe into <code>tee -a work/live-run.log</code>, then pipe into <code>grep -cE 'WARN|ERROR'</code>.</li>
<li><strong>TODO 2A &amp; 2B (Task 2):</strong> For 2A, feed the <code>while read -r _</code> loop from the right using process substitution <code>&lt; &lt;(…)</code> instead of piping into <code>while</code>. For 2B, replace newlines with NUL bytes via <code>tr '&#92;n' '&#92;0'</code> and tell <code>xargs</code> to split only on NUL bytes with <code>-0</code>.</li>
<li><strong>TODO 3A &amp; 3B (Task 3):</strong> For 3A, combine <code>-rnE</code> with <code>--include="*.ts"</code> and two <code>--exclude-dir=…</code> flags. For 3B, combine <code>-F</code> (literal strings, so dots are not wildcards), <code>-x</code> (match whole lines), and <code>-f</code> (read patterns from <code>lists/blocked-ips.txt</code>).</li>
<li><strong>TODO 4A &amp; 4B (Task 4):</strong> For 4A, delete CR bytes using <code>tr -d '&#92;r'</code> with stdin/stdout redirection. For 4B, remember <code>comm</code> requires both inputs sorted under the exact same locale (<code>LC_ALL=C sort</code>): suppress columns 2 and 3 (<code>-23</code>) for missing packages, suppress columns 1 and 3 (<code>-13</code>) for extra packages, and join lines with <code>paste -sd, -</code> (trailing <code>-</code> required on BSD).</li>
<li><strong>TODO 5A &amp; 5B (Task 5):</strong> For 5A, use <code>sed -i.bak2 -E</code> with three parenthesized groups <code>([0-9]{4})-([0-9]{2})-([0-9]{2})</code> reordered as <code>&#92;3/&#92;2/&#92;1</code>, and scope <code>s/^timeout=30$/timeout=60/</code> to the address range <code>/^&#92;[upstream&#92;]/,/^&#92;[&#92;/upstream&#92;]/</code>. For 5B, in <code>awk</code>, test <code>NR==FNR</code> to load <code>owner[$1] = $2; next</code> from the first file, count <code>err[$1]++</code> when <code>$9 &gt;= 400</code> on the second file, and print in <code>END</code>.</li>
</ul>
<p><strong>Task 6 — all four bugs in <code>scripts/triage-broken.sh</code>:</strong></p>
<ul>
<li><strong>Bug 1 (TODO 1):</strong> Look at the order of the two redirections on the <code>health-probe.sh</code> line — fd 2 was copied <em>before</em> fd 1 pointed to the log file.</li>
<li><strong>Bug 2 (unmarked):</strong> Look at how <code>grep … | while read</code> updates <code>err_count</code>. In bash, the right side of <code>|</code> runs in a subshell whose variables disappear when the loop finishes. Feed the loop from the right side instead of piping into it.</li>
<li><strong>Bug 3 (TODO 2):</strong> Look closely at the <code>sed</code> command: (a) how does in-place editing work identically on both BSD macOS and GNU Linux? (b) what special meaning does an unescaped <code>&amp;</code> have in the replacement part of <code>s///</code>? (c) what stops <code>s/mode=dev/.../</code> from accidentally matching the commented line <code># mode=dev</code>?</li>
<li><strong>Bug 4 (unmarked):</strong> Look at the quotes around the <code>awk</code> program (bash ate <code>$1</code> before <code>awk</code> ever saw it — which is also why <code>set -u</code> fails with <code>$1: unbound variable</code>!), and look at what is missing between <code>awk</code> and <code>uniq -c</code>.</li>
</ul>
</details>
<details><summary>Hint 3 — Nearly complete portable templates for Tasks 1–5 TODOs and Task 6</summary>
<p><strong>Tasks 1–5 <code>TODO</code> skeletons:</strong></p>
<pre><code class="language-bash"># TODO 1A / 1B:
bash bin/health-probe.sh &gt; work/ci-ok.log 2&gt;&amp;1
bash bin/health-probe.sh 2&gt;&amp;1 | tee -a work/live-run.log | grep -cE '...'

# TODO 2A / 2B:
while read -r _; do err_count=$((err_count + 1)); done &lt; &lt;(grep -E '...' logs/labflow-api.log)
tr '&#92;n' '&#92;0' &lt; lists/report-names.txt | xargs -0 -n1 echo "FILE:"

# TODO 3A / 3B:
grep -rnE --include="*.ts" --exclude-dir=node_modules --exclude-dir=.git "TODO|FIXME" src/ | LC_ALL=C sort
grep -Fxf lists/blocked-ips.txt lists/seen-ips.txt

# TODO 4A / 4B:
tr -d '&#92;r' &lt; scripts/crlf-helper.sh &gt; work/lf-helper.sh
comm -23 &lt;(LC_ALL=C sort lists/required.txt) &lt;(LC_ALL=C sort lists/installed.txt)
comm -23 &lt;(LC_ALL=C sort lists/required.txt) &lt;(LC_ALL=C sort lists/installed.txt) | paste -sd, -

# TODO 5A / 5B:
sed -i.bak2 -E 's|^release_date=([0-9]{4})-([0-9]{2})-([0-9]{2})$|release_date=&#92;3/&#92;2/&#92;1|' work/labflow-edited.conf
sed -i.bak3 '/^&#92;[upstream&#92;]/,/^&#92;[&#92;/upstream&#92;]/s/^timeout=30$/timeout=60/' work/labflow-edited.conf
awk 'NR==FNR { owner[$1]=$2; next } $9 &gt;= 400 { err[$1]++ } END { ... }' lists/ip-owners.txt logs/nginx-access.log | sort -k3,3nr -k1,1</code></pre>
<p><strong>Task 6 — portable fixes for the 4 bugs:</strong></p>
<pre><code class="language-bash"># 1. Put 2&gt;&amp;1 LAST:
bash bin/health-probe.sh &gt; work/triage-probe.log 2&gt;&amp;1

# 2. Avoid subshell with process substitution:
err_count=0
while read -r _; do
  err_count=$((err_count + 1))
done &lt; &lt;(grep -E "ERROR|FATAL" logs/labflow-api.log)

# 3. Portable -i.bak + anchor ^...$ + escaped &#92;&amp;:
sed -i.bak 's/^mode=dev$/mode=prod&#92;&amp;audit=1/' work/app-patch.env
rm -f work/app-patch.env.bak

# 4. Single quotes for awk + LC_ALL=C sort BEFORE uniq -c:
awk '{print $1}' logs/nginx-access.log | LC_ALL=C sort | uniq -c | sort -rn | head -3</code></pre>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<table>
<thead><tr><th>Criterion</th><th>Points</th><th>How to self-check</th></tr></thead>
<tbody>
<tr><td>Task 1 — Streams, redirection order, <code>tee</code>, <code>noclobber</code>, heredoc &amp; fd 3</td><td>1.5</td><td><code>work/services-safe.txt</code> sorted (5 lines), <code>ci-ok.log</code> = 4 vs <code>ci-miss.log</code> = 2, <code>noclobber</code> blocks overwrite, <code>tpl-literal.env</code> keeps <code>$PORT</code>, <code>audit-fd3.log</code> has 2 lines.</td></tr>
<tr><td>Task 2 — Pipes, <code>SIGPIPE</code>, <code>pipefail</code>, subshell fix, <code>&lt;(…)</code> &amp; <code>xargs -0</code></td><td>1.5</td><td><code>PIPESTATUS</code> = <code>141 0</code>, <code>pipefail</code> catches exit <code>2</code>, <code>&lt; &lt;(grep …)</code> prints <code>5</code>, <code>tr '&#92;n' '&#92;0' | xargs -0</code> keeps <code>Bien ban su co.log</code> on 1 line.</td></tr>
<tr><td>Task 3 — <code>grep</code> dialects, context, code exclusion, <code>-Fxf</code> &amp; exit codes</td><td>1.5</td><td><code>grep -F</code> skips <code>10x0y1z5</code>, <code>-ciE</code> = 6, <code>src/</code> returns 2 lines (no <code>node_modules</code>), <code>-Fxf</code> returns 2 IPs, <code>-q</code> exits 0/1/2, <code>-vE</code> returns <code>/api/v1/labs</code>.</td></tr>
<tr><td>Task 4 — Small tools, CRLF fix, <code>comm</code>/<code>join</code>/<code>paste</code> &amp; <code>diff</code>/<code>patch</code>/<code>cmp</code></td><td>1.5</td><td><code>sort -h</code>/<code>-V</code> accurate, <code>uniq -d</code> catches <code>BK-1003</code>, <code>work/lf-helper.sh</code> runs cleanly, <code>comm -23</code> = 3 missing packages, <code>join -a1</code> keeps <code>SE1804</code>, <code>cmp -s</code> exits <code>0</code>.</td></tr>
<tr><td>Task 5 — Portable <code>sed</code> edits &amp; single-pass POSIX <code>awk</code> reports</td><td>2</td><td><code>labflow-edited.conf</code> has <code>https://</code> on both URLs, <code>20/10/2026</code>, <code>timeout=60</code> + <code>keepalive=32</code> in <code>[upstream]</code> only; <code>awk</code> summary metrics, bandwidth, hourly, and <code>NR==FNR</code> numbers match.</td></tr>
<tr><td>Task 6 — All 4 bugs in <code>scripts/triage-broken.sh</code> fixed cleanly &amp; portably</td><td>2</td><td>Script exits <code>0</code> with <code>set -euo pipefail</code>, prints <code>2</code> WARN/ERROR, <code>5</code> API errors, <code>mode=prod&amp;audit=1</code> (comment untouched), and Top 3 IPs led by <code>6 198.51.100.77</code>, passing all 4 independent checks (<code>shellcheck</code> is optional and ungraded; covered in a later chapter).</td></tr>
<tr><td><strong>Total</strong></td><td><strong>10</strong></td><td>Pass threshold: ≥ 8/10, with all 4 bugs in Task 6 resolved.</td></tr>
</tbody>
</table>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
<p><strong>1. Complete commands for all <code>TODO</code> steps in Tasks 1–5:</strong></p>
<pre><code class="language-bash"># === Task 1 TODOs ===
# TODO 1A — capture BOTH stdout and stderr into work/ci-ok.log (2&gt;&amp;1 last)
bash bin/health-probe.sh &gt; work/ci-ok.log 2&gt;&amp;1
# TODO 1B — merge stderr into pipe, save with tee -a, count WARN|ERROR
bash bin/health-probe.sh 2&gt;&amp;1 | tee -a work/live-run.log | grep -cE 'WARN|ERROR'

# === Task 2 TODOs ===
# TODO 2A — count ERROR|FATAL lines without losing err_count in a pipe subshell
err_count=0
while read -r _; do
  err_count=$((err_count + 1))
done &lt; &lt;(grep -E 'ERROR|FATAL' logs/labflow-api.log)
# TODO 2B — NUL-delimited xargs -0 (safe for "Bien ban su co.log")
tr '&#92;n' '&#92;0' &lt; lists/report-names.txt | xargs -0 -n1 echo "FILE:"
tr '&#92;n' '&#92;0' &lt; lists/report-names.txt | xargs -0 -I{} echo "mv '{}' 'archive/{}'"

# === Task 3 TODOs ===
# TODO 3A — search src/ for TODO|FIXME in *.ts only, excluding node_modules and .git
grep -rnE --include="*.ts" --exclude-dir=node_modules --exclude-dir=.git "TODO|FIXME" src/ | LC_ALL=C sort
# TODO 3B — fast whole-line literal intersection of blocked IPs vs seen IPs
grep -Fxf lists/blocked-ips.txt lists/seen-ips.txt

# === Task 4 TODOs ===
# TODO 4A — strip Windows CR bytes
tr -d '&#92;r' &lt; scripts/crlf-helper.sh &gt; work/lf-helper.sh
# TODO 4B — missing packages, extra packages, and comma-joined single line
comm -23 &lt;(LC_ALL=C sort lists/required.txt) &lt;(LC_ALL=C sort lists/installed.txt)
comm -13 &lt;(LC_ALL=C sort lists/required.txt) &lt;(LC_ALL=C sort lists/installed.txt)
comm -23 &lt;(LC_ALL=C sort lists/required.txt) &lt;(LC_ALL=C sort lists/installed.txt) | paste -sd, -

# === Task 5 TODOs ===
# TODO 5A — capture-group date reformat + scoped [upstream] timeout update
sed -i.bak2 -E 's|^release_date=([0-9]{4})-([0-9]{2})-([0-9]{2})$|release_date=&#92;3/&#92;2/&#92;1|' work/labflow-edited.conf
sed -i.bak3 '/^&#92;[upstream&#92;]/,/^&#92;[&#92;/upstream&#92;]/s/^timeout=30$/timeout=60/' work/labflow-edited.conf
# TODO 5B — two-file POSIX awk lookup (NR==FNR)
awk '
  NR==FNR { owner[$1] = $2; next }
  $9 &gt;= 400 { err[$1]++ }
  END {
    for (ip in err) {
      lbl = (ip in owner) ? owner[ip] : "unknown"
      printf "%-15s %-16s %d errors&#92;n", ip, lbl, err[ip]
    }
  }
' lists/ip-owners.txt logs/nginx-access.log | sort -k3,3nr -k1,1</code></pre>

<p><strong>2. Complete fixed script for Task 6 (<code>scripts/triage-broken.sh</code> — runs identically on macOS <code>/bin/bash</code> 3.2 and Ubuntu <code>bash</code> 5.2):</strong></p>
<pre><code class="language-bash">#!/bin/bash
# Ban DA SUA cua scripts/triage-broken.sh — Lab Chuong 3
# Chay portable tren ca macOS (/bin/bash 3.2, BSD) lan Ubuntu 24.04 (bash 5.2, GNU)

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" &amp;&amp; pwd)"
LAB_DIR="$(cd "$SCRIPT_DIR/.." &amp;&amp; pwd)"
cd "$LAB_DIR" || exit 1

echo "=== Bat dau ra soat su co LabFlow v2.1 ==="

# 1. Dat 2&gt;&amp;1 o CUOI de bat ca stdout lan stderr vao work/triage-probe.log
bash bin/health-probe.sh &gt; work/triage-probe.log 2&gt;&amp;1
echo "So dong WARN/ERROR trong triage-probe.log:"
grep -cE 'WARN|ERROR' work/triage-probe.log

# 2. Dung thay the tien trinh &lt; &lt;(...) thay vi ong dan | while de bien khong bi mat trong shell con
err_count=0
while read -r _; do
  err_count=$((err_count + 1))
done &lt; &lt;(grep -E "ERROR|FATAL" logs/labflow-api.log)
echo "Tong so dong ERROR/FATAL trong labflow-api.log:"
echo "$err_count"

# 3. Dung sed -i.bak (di dong GNU &amp; BSD) va thoat &#92;&amp; trong phan thay the, neo dau dong ^mode=
cp config/labflow.conf work/app-patch.env
sed -i.bak 's/^mode=dev$/mode=prod&#92;&amp;audit=1/' work/app-patch.env
rm -f work/app-patch.env.bak
echo "Dong mode sau khi sua:"
grep '^mode=' work/app-patch.env

# 4. Boc chuong trinh awk trong nhay DON va sap xep bang sort TRUOC uniq -c
echo "Top 3 IP goi nhieu nhat:"
awk '{print $1}' logs/nginx-access.log | LC_ALL=C sort | uniq -c | sort -rn | head -3

echo "=== Ket thuc ra soat ==="</code></pre>

<p><strong>Why each decision matters:</strong></p>
<ul>
<li><code>set -euo pipefail</code> stops the triage script the instant any command or early pipeline stage fails instead of printing misleading zeroes.</li>
<li><code>&gt; work/triage-probe.log 2&gt;&amp;1</code> redirects fd 1 first and copies fd 1's target to fd 2 second, capturing both <code>OK</code> and <code>WARN</code>/<code>ERROR</code> lines cleanly in POSIX-portable form (note: <code>&amp;&gt;</code> has existed since bash 3.2 as bash-specific syntax, not POSIX <code>sh</code>; only <code>&amp;&gt;&gt;</code> and <code>|&amp;</code> require bash 4+).</li>
<li><code>while read -r _; do … done &lt; &lt;(grep -E "ERROR|FATAL" logs/labflow-api.log)</code> runs the <code>while</code> loop in the <em>current</em> shell, so <code>err_count</code> survives the loop on both bash 3.2 and bash 5.2.</li>
<li><code>sed -i.bak 's/^mode=dev$/mode=prod&#92;&amp;audit=1/'</code> solves three bugs at once: <code>-i.bak</code> works identically on BSD and GNU <code>sed</code>; <code>^…$</code> anchors the match so <code># mode=dev</code> is never touched; and <code>&#92;&amp;</code> inserts a literal ampersand instead of re-inserting <code>mode=dev</code>.</li>
<li><code>awk '{print $1}' logs/nginx-access.log | LC_ALL=C sort | uniq -c | sort -rn | head -3</code> keeps <code>$1</code> safe from bash expansion via single quotes and guarantees byte-consistent grouping via <code>LC_ALL=C sort</code> before <code>uniq -c</code>.</li>
</ul>

<p><strong>3. Verified output from running the fixed script with all 4 independent checks (Task 6) and the Task 5 <code>sed</code> + <code>awk</code> report:</strong></p>
<div class="out">=== Bat dau ra soat su co LabFlow v2.1 ===
So dong WARN/ERROR trong triage-probe.log:
2
Tong so dong ERROR/FATAL trong labflow-api.log:
5
Dong mode sau khi sua:
mode=prod&amp;audit=1
Top 3 IP goi nhieu nhat:
   6 198.51.100.77
   5 203.0.113.45
   3 198.51.100.12
=== Ket thuc ra soat ===
--- Kiem chung doc lap 4 tieu chi ---
1. So dong trong work/triage-probe.log (ca OK + WARN + ERROR):
4
2. Dong mode= trong work/app-patch.env va kiem dong chu thich con nguyen:
# mode=dev (commented sample - must NOT be modified)
mode=prod&amp;audit=1
3. Kiem tra bang awk don luot (khop Top 1 IP):
6 198.51.100.77
4. Doi chieu so dong ERROR/FATAL trong logs/labflow-api.log:
5
…
=== PHAN A: sed ===
--- 1. Boc chu thich va dong trong (dung [[:space:]] di dong) ---
API_URL=http://staging.labflow.local/api
BACKUP_URL=http://staging.labflow.local/api http://backup.labflow.local/api
mode=dev
release_date=2026-10-20
[upstream]
timeout=30
retries=1
[/upstream]
[worker]
timeout=30
retries=1
[/worker]
--- 2. Doi dau phan cach | cho URL, them g va nhom bat giu ngay ---
Chay thu (-n ...p) nang http:// len https:// (co g):
API_URL=https://staging.labflow.local/api
BACKUP_URL=https://staging.labflow.local/api https://backup.labflow.local/api
Ap dung sua tai cho di dong (-i.bak) va doi dinh dang ngay + tang timeout trong [upstream]:
sed -i.bak da tao inode moi (khac inode ban dau)
Ket qua work/labflow-edited.conf sau khi bo chu thich:
API_URL=https://staging.labflow.local/api
BACKUP_URL=https://staging.labflow.local/api https://backup.labflow.local/api
mode=dev
release_date=20/10/2026
[upstream]
keepalive=32
timeout=60
retries=1
[/upstream]
[worker]
timeout=30
retries=1
[/worker]
--- 3. Thoat ky tu &amp; trong phan thay the va thoat som q ---
mode=prod&amp;audit=1
Doc dung dong 1..3 cua labflow-api.log roi dung ngay (3q):
2026-10-20 08:14:01 INFO  server listening on :4000
2026-10-20 08:14:05 INFO  handling POST /api/v1/bookings
2026-10-20 08:14:05 ERROR PrismaClientInitializationError: Can not reach database server
=== PHAN B: awk (POSIX - chay nhu nhau tren BSD awk, mawk va gawk) ===
--- 4. Tong quan nginx-access.log trong 1 luot doc (BEGIN/END + +0) ---
requests=16 err_4xx_5xx=7 err_5xx=4 err_rate=43.8% total_bytes=31707
--- 5. Bang thong (byte) theo tung IP (mang lien ket + printf + sort) ---
203.0.113.45      5 req   20160 bytes
198.51.100.12     3 req   10272 bytes
198.51.100.77     6 req    1115 bytes
192.0.2.19        2 req     160 bytes
--- 6. So request theo gio bang -F'[:[]' ---
gio 08: 9 req
gio 09: 7 req
--- 7. Endpoint khong trung giu thu tu (!seen) va truyen bien bang -v ---
/api/v1/labs
/api/v1/bookings
/api/v1/auth/me
/api/v1/loans
/api/v1/gifs
/health
/api/v1/admin
So request co phan hoi &gt;= 4000 bytes:
5
--- 8. Tra cuu hai file bang NR==FNR (gan nhan chu IP vao bao cao loi &gt;=400) ---
198.51.100.77   scanner-bot      6 errors
192.0.2.19      qa-staging       1 errors</div>
</details>

<h3>🚀 Extra challenge</h3>
<ol>
<li><strong>Estimate p95 latency from <code>logs/labflow-api.log</code> in one pipeline:</strong> Extract all millisecond values (<code>1840ms</code>, <code>42ms</code>, <code>620ms</code>, <code>5ms</code>), strip the <code>ms</code> suffix with <code>sed</code>, sort numerically with <code>sort -n</code>, and use POSIX <code>awk</code> to print the count, minimum, and p95 (nearest-rank index <code>ceil(0.95 * n)</code>) — connecting straight to <a href="/courses/deploy-vps/learn?lessonSlug=deploy-9-2-trung-binh">Deploying to a VPS 9.2 — Averages lie too</a>. <em>Done when:</em> your pipeline outputs <code>n=4</code>, <code>min=5</code>, and <code>p95=1840</code> without any temp files.</li>
<li><strong>Measure the stdout block-buffering trap live in 6 seconds:</strong> Run <code>t0=$SECONDS; (echo "ERROR 1"; sleep 3; echo "ERROR 2") | grep ERROR | while read -r l; do echo "sec $((SECONDS-t0)): $l"; done</code>, then repeat adding <code>--line-buffered</code> to <code>grep</code>. <em>Done when:</em> the first run prints both lines together at second <code>3</code> (held in grep's block buffer), while the second run prints <code>ERROR 1</code> immediately at second <code>0</code> and <code>ERROR 2</code> at second <code>3</code>.</li>
<li><strong>Preserve inodes for single-file Docker bind mounts:</strong> Create <code>cp config/labflow.conf work/bind-orig.conf</code> and a hard link <code>ln work/bind-orig.conf work/bind-view.conf</code> (simulating a container reading the old inode), and check their shared inode number with <code>ls -li work/bind-*.conf</code>. First edit <code>work/bind-orig.conf</code> with <code>sed -i.bak 's/^mode=dev$/mode=prod/' work/bind-orig.conf</code> and verify with <code>ls -li work/bind-*.conf</code> that the two files now have <em>different</em> inodes and <code>work/bind-view.conf</code> still holds the <em>old</em> value. Next, rebuild the shared-inode pair cleanly (a plain <code>cp</code> cannot reconnect two detached inodes): <code>rm -f work/bind-orig.conf work/bind-view.conf work/bind-orig.conf.bak; cp config/labflow.conf work/bind-orig.conf; ln work/bind-orig.conf work/bind-view.conf</code>, confirm matching inodes with <code>ls -li work/bind-*.conf</code>, then edit in place via <code>sed 's/^mode=dev$/mode=prod/' work/bind-orig.conf &gt; work/bind.tmp &amp;&amp; cat work/bind.tmp &gt; work/bind-orig.conf</code> and re-check <code>ls -li work/bind-*.conf</code>. <em>Done when:</em> <code>work/bind-view.conf</code> reflects <code>mode=prod</code> immediately and <code>ls -li work/bind-*.conf</code> shows both files still share the exact same inode number.</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p>During OJT at FPT Software or backend/DevOps roles, you will spend hours triaging staging and production logs over SSH where there is no GUI spreadsheet or IDE. Every skill here — safe redirection in CI, crash-proof pipelines, fast <code>grep</code> context hunting, CRLF repair, diff/patch verification, portable <code>sed</code>, and single-pass <code>awk</code> reports — shows up in day-one tickets and technical interviews.</p>
<p><strong>Common interview questions (with concise model answers):</strong></p>
<ol>
<li><strong>"What is the difference between <code>cmd &gt; app.log 2&gt;&amp;1</code> and <code>cmd 2&gt;&amp;1 &gt; app.log</code>, and why does <code>sudo echo x &gt;&gt; /etc/hosts</code> fail?"</strong><br><em>Model answer:</em> The shell evaluates redirections left to right before starting the command. <code>&gt; app.log 2&gt;&amp;1</code> points fd 1 to <code>app.log</code> first, then copies that target to fd 2 (both go to the file); reversing them points fd 2 to the terminal before moving fd 1, so errors escape. <code>sudo echo x &gt;&gt; /etc/hosts</code> fails because <code>sudo</code> elevates <code>echo</code>, while the unprivileged parent shell still opens <code>/etc/hosts</code> for <code>&gt;&gt;</code>; pipe into <code>sudo tee -a /etc/hosts</code> instead.</li>
<li><strong>"Why can a pipeline exit <code>0</code> when its first stage fails, and why does <code>cat f | while read …</code> lose counter variables in bash?"</strong><br><em>Model answer:</em> By default a pipeline's exit status is solely its last command's status; enable <code>set -o pipefail</code> (or inspect <code>&#36;{PIPESTATUS[@]}</code> immediately) to catch earlier failures. In bash, each pipeline stage executes in a subshell, so variable mutations inside <code>| while read</code> die when that subshell exits (whereas macOS <code>zsh</code> runs the last stage in the current shell, masking the bug until deployment). Feed the loop with <code>&lt; file</code> or <code>&lt; &lt;(cmd)</code>.</li>
<li><strong>"When would you replace <code>awk '{print $1}' | sort | uniq -c</code> with pure <code>awk</code>, and why can <code>sed -i</code> break a Docker container config?"</strong><br><em>Model answer:</em> <code>sort | uniq -c</code> must sort the entire input (spilling to disk on multi-GB logs — e.g. 41 s vs 9 s on a 2.1 GB log in Lesson 3.6), whereas an <code>awk</code> associative array hashes only distinct keys in a single streaming pass. <code>sed -i</code> writes a new temp file and renames it over the original, creating a new inode; a Docker single-file bind mount stays pinned to the old inode and keeps serving stale config unless you overwrite the existing file's bytes in place.</li>
</ol>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">File descriptor (fd 0/1/2)</span><span class="v">Small integer handle for an open stream: <code>0</code> = stdin, <code>1</code> = stdout, <code>2</code> = stderr; extra descriptors like <code>3</code> can be opened via <code>exec</code>.</span></div>
<div class="kv"><span class="k">SIGPIPE (exit 141)</span><span class="v">Signal 13 sent by the kernel when a process writes to a pipe whose reader has closed (<code>128 + 13 = 141</code>).</span></div>
<div class="kv"><span class="k">pipefail / PIPESTATUS</span><span class="v">Shell option making a pipeline fail if any stage fails; array storing every stage's exit code.</span></div>
<div class="kv"><span class="k">Process substitution <code>&lt;(cmd)</code></span><span class="v">Exposes a command's stdout as a virtual filename (e.g. <code>/dev/fd/63</code>) for tools like <code>diff</code>, <code>comm</code>, and <code>join</code>.</span></div>
<div class="kv"><span class="k">BRE / ERE / Fixed (<code>-F</code>)</span><span class="v"><code>grep</code> matching modes: basic regex (default), extended regex (<code>-E</code>, portable default), and literal text (<code>-F</code>).</span></div>
<div class="kv"><span class="k">CRLF (<code>&#92;r&#92;n</code>)</span><span class="v">Windows line endings that break Unix shebangs (<code>/bin/bash^M</code>) until stripped with <code>tr -d '&#92;r'</code>.</span></div>
<div class="kv"><span class="k">Unified diff &amp; patch</span><span class="v">Line-by-line delta format (<code>diff -u</code>) that can be audited and reapplied reproducibly with <code>patch</code> and verified with <code>cmp -s</code>.</span></div>
<div class="kv"><span class="k">Associative array (<code>awk</code>)</span><span class="v">String-keyed hash map created on first use (<code>count[$1]++</code>) for single-pass grouping, summing, and deduplication (<code>!seen[$0]++</code>).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Wire streams deliberately: remember <code>&gt;</code> truncates before the command starts (never <code>sort f &gt; f</code>), put <code>2&gt;&amp;1</code> last, quote heredocs as <code>&lt;&lt;'EOF'</code> for literal <code>$</code>, and use <code>tee -a</code> to watch and save at once.</li>
<li>Treat pipes as concurrent processes: guard scripts with <code>set -euo pipefail</code>, capture <code>PIPESTATUS</code> immediately, avoid <code>| while read</code> subshell loss with <code>&lt; &lt;(…)</code>, and pair <code>tr '&#92;n' '&#92;0' | xargs -0</code> whenever spaces can appear.</li>
<li>Pick the right text tool for the job: <code>grep -F</code> for literal IPs/versions, <code>grep -E</code> for portable regex, <code>tr</code>/<code>sort -h/-V/-k</code>/<code>uniq -d</code>/<code>comm</code>/<code>join</code>/<code>diff -u</code> for shaping and comparing, portable <code>sed -i.bak</code> with <code>&#92;&amp;</code> for stream edits, and single-quoted POSIX <code>awk</code> (<code>-v</code>, associative arrays, <code>NR==FNR</code>) for single-pass reports.</li>
<li>Keep macOS BSD and Ubuntu GNU differences in muscle memory: no <code>&amp;&gt;&gt;</code>/<code>|&amp;</code> in bash 3.2, no <code>$</code> before <code>&#92;|</code> in BSD BRE <code>grep</code>, trailing <code>-</code> in BSD <code>paste</code>, <code>-i.bak</code> and <code>[[:space:]]</code> in BSD <code>sed</code>, and POSIX-only functions in <code>awk</code>.</li>
<li>Next step: take <a href="/courses/linux-bash/learn?lessonSlug=lnx-3-7-quiz">3.7 — Chapter 3 Quiz</a>, continue to <a href="/courses/linux-bash/learn?lessonSlug=lnx-4-1-mo-hinh-quyen">Chapter 4 — Permissions, users &amp; sudo</a>, or dive deeper into real log triage in <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-2-3-awk-sort-uniq">Reading &amp; Mastering Logs 2.3</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-9-3-log">Deploying to a VPS 9.3</a>, <a href="/courses/git/learn?lessonSlug=git-14-4-windows-crlf">Git 14.4 (Windows CRLF)</a>, and kernel fd/bind-mount mechanics in <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-9-5-fd">OS for Developers 9.2</a>, <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-9-6-mount">9.5</a>, and <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-11-6-errno-tin-hieu">11.5 (SIGPIPE/EPIPE)</a>.</li>
</ul>
<a class="link-card" href="https://www.gnu.org/software/bash/manual/bash.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GNU Bash Reference Manual</span><span class="lc-sub">Official reference for redirections, heredocs, pipelines, PIPESTATUS, pipefail, and process substitution.</span></span>
</a>
<a class="link-card" href="https://man7.org/linux/man-pages/dir_section_1.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Linux man-pages — Section 1 (User Commands)</span><span class="lc-sub">Manual pages for grep(1), sed(1), awk(1), cut(1), sort(1), uniq(1), tr(1), comm(1), join(1), paste(1), diff(1), patch(1), and xargs(1).</span></span>
</a>
<a class="link-card" href="https://man7.org/linux/man-pages/" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">Linux man-pages project (man7.org)</span><span class="lc-sub">Kernel and system manuals including pipe(7), proc(5) for /proc/self/fd, and signal(7) for SIGPIPE.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 3 · Lab thực hành · Dòng chuẩn, ống dẫn, grep, bộ công cụ nhỏ, sed &amp; awk</span>
<h2>Điều tra sự cố, ống dẫn log và xử lý văn bản cho LabFlow</h2>
<p class="lead">Gom toàn bộ kỹ năng Chương 3 vào một ca trực sự cố thật ngay sau đợt phát hành <code>v2.1</code> của LabFlow: bắt trọn <code>stdout</code> và <code>stderr</code> không rơi mất lỗi, dựng ống dẫn chống hỏng ngầm bằng <code>pipefail</code> và <code>xargs -0</code>, truy vết bão 500/502 bằng <code>grep</code>, sửa file CRLF từ Windows và đối chiếu cấu hình bằng bộ công cụ nhỏ, vá cấu hình an toàn bằng <code>sed</code>, lên báo cáo một lượt đọc bằng <code>awk</code>, rồi tự tay bắt và sửa đủ 4 lỗi trong script điều tra hỏng của đồng đội.</p>

<h3>🎬 Bối cảnh</h3>
<p>Nối tiếp Lab 2 trên đồ án SWP391 <strong>LabFlow</strong> (Express + TypeScript + Prisma + PostgreSQL + Redis phía sau nginx), 08:15 sáng thứ Hai ngay sau khi lên bản <code>v2.1</code>, nhóm nhận một ticket khẩn:</p>
<blockquote><p>"Người dùng đang dính lỗi <code>500</code> và <code>502</code> rải rác trên <code>/api/v1/bookings</code> và lỗi <code>404</code> trên <code>/api/v1/gifs</code>. Log kiểm tra sức khoẻ trên CI lại ghi 0 cảnh báo dù trên màn hình rõ ràng có dòng lỗi; một bạn dùng Windows vừa đẩy <code>scripts/crlf-helper.sh</code> chạy không nổi trên Mac/Linux; nhóm cũng chưa rõ VPS staging còn thiếu gói nào và IP nào đang dội API; còn script <code>scripts/triage-broken.sh</code> thì nổ lỗi trên Mac, in ra <code>0</code> lỗi API và xếp hạng IP sai bét. Bạn điều tra trọn gói bằng dòng lệnh, vá cấu hình staging an toàn, xuất báo cáo buổi sáng và sửa dứt điểm <code>scripts/triage-broken.sh</code> giúp nhóm nhé!"</p></blockquote>
<p>Thời lượng dự kiến: <strong>60–90 phút</strong>. Mọi thao tác chạy gọn trong thư mục cô lập <code>~/lab-lnx-3</code> — không sửa bất kỳ file nào ngoài sân tập và hoàn toàn không dùng <code>sudo</code>.</p>
<p>Lab này luyện trực tiếp trọn bộ sáu bài nền của Chương 3: <a href="/courses/linux-bash/learn?lessonSlug=lnx-3-1-dong-chuan-chuyen-huong">3.1 — Ba dòng chuẩn và chuyển hướng</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-3-2-ong-dan">3.2 — Ống dẫn, PIPESTATUS và xargs</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-3-3-grep-regex">3.3 — grep và regex vừa đủ</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-3-4-bo-cong-cu-nho">3.4 — Bộ công cụ nhỏ và diff/patch</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-3-5-sed">3.5 — sed sửa dòng dữ liệu</a>, và <a href="/courses/linux-bash/learn?lessonSlug=lnx-3-6-awk">3.6 — awk báo cáo một lượt đọc</a>.</p>

<div class="note-ct"><p><strong>Chuyện thật ở cuongthai.com phía sau tình huống này:</strong> Ngày <strong>18/08/2026</strong>, một lần build ảnh backend bằng nhầm Dockerfile (nền Alpine/musl trong khi Prisma engine cần glibc) qua CI xanh lè nhưng đẩy lên VPS làm container khởi động lại vô tận, khiến <strong>API chết 502 khoảng bảy phút</strong>. Trước đó ngày <strong>02/07/2026</strong>, production chạy nhầm bản build cũ chưa gắn route <code>/api/v1/gifs</code> trả <strong>404</strong>, buộc phải thêm cửa kiểm sau deploy (smoke-test) chặn 404. Gặp sự cố kiểu này, bạn cần trả lời nhanh "hỏng ở đâu, route nào chết, IP nào bị ảnh hưởng?", và đó là việc của bộ công cụ Chương 3 mà bạn sắp thực hành.</p></div>

<div class="callout ok"><p><strong>Bốn liên tưởng đời thường cần giữ trong đầu suốt bài lab:</strong> (1) <strong><code>stdin / stdout / stderr</code> (fd 0, 1, 2)</strong> giống như <em>cửa nhận hàng</em> (fd 0), <em>cửa giao hàng</em> (fd 1) và <em>chuông báo lỗi</em> (fd 2) của một xưởng — chuông báo lỗi được tách dây riêng có chủ đích để tiếng còi không bị đóng gói nhầm vào thùng hàng gửi đi. (2) <strong>Ống dẫn (pipe, <code>|</code>)</strong> là <em>băng chuyền nối các trạm làm việc chạy cùng lúc</em> (bộ đệm 64 KB trong RAM nhân, không tạo file tạm trên đĩa). (3) <strong><code>sed</code></strong> là <em>người thợ đứng cạnh băng chuyền</em> sửa từng phong bì chạy ngang qua mà không phải dừng dây chuyền hay mở toàn bộ kho hàng. (4) <strong><code>awk</code></strong> là <em>kế toán đọc sổ từng dòng</em>, vừa đọc vừa cộng dồn vào từng cuốn sổ con có nhãn (mảng liên kết) trong đúng một lượt duyệt.</p></div>

<div class="callout warn"><p><strong>Góc bảo mật &amp; kẻ xấu:</strong> Trong file log bên dưới, IP <code>198.51.100.77</code> (<code>scanner-bot</code>) đang quét dò <code>/api/v1/admin</code> (403), <code>/api/v1/gifs</code> (404) và gây bão 500/502. Khi vận hành thật, kẻ xấu còn có thể tải lên tên file chứa dấu cách, dấu gạch ngang hoặc chuỗi lạ để phá script dọn dẹp / đọc log (argument injection — chèn tham số độc hại). Đặt biến trong nháy, truyền giá trị vào <code>awk</code> chỉ bằng <code>-v</code>, dùng <code>grep -F</code> khi tìm IP nguyên văn, và ngăn cách <code>xargs</code> bằng byte NUL (<code>-0</code>) không phải chuyện cầu kỳ mà là hàng rào bảo vệ dữ liệu thật.</p></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Nhiệm vụ 1</span><span class="lz-t">Dòng chuẩn &amp; chuyển hướng</span><span class="lz-d">Tái hiện tai nạn <code>sort f &gt; f</code>, sửa thứ tự <code>2&gt;&amp;1</code>, nối <code>tee -a</code>, thử <code>noclobber</code>, heredoc và mở <code>fd 3</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 2</span><span class="lz-t">Ống dẫn &amp; xargs -0</span><span class="lz-d">Xem <code>SIGPIPE</code> (141), bắt lỗi ngầm bằng <code>pipefail</code>, thoát bẫy shell con <code>while</code>, so bằng <code>&lt;(sort)</code> và sửa dấu cách bằng <code>xargs -0</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 3</span><span class="lz-t">Truy vết bằng grep</span><span class="lz-d">Dùng <code>-F</code> cho IP, <code>-E/-B/-A/-o</code> rút vệt lỗi và mã HTTP, loại <code>node_modules</code>, giao IP bằng <code>-Fxf</code> và nhìn tận mắt bẫy <code>$</code> của BSD.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 4</span><span class="lz-t">Công cụ nhỏ &amp; diff</span><span class="lz-d">Sửa lỗi <code>cut</code> nhiều dấu cách, xếp bằng <code>-h/-V/-k</code>, bắt ID trùng bằng <code>uniq -d</code>, chữa file CRLF, chạy <code>comm</code>/<code>join</code> và kiểm <code>diff -u</code> + <code>patch</code> + <code>cmp -s</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 5</span><span class="lz-t">Vá bằng sed &amp; báo cáo awk</span><span class="lz-d">Chạy thử và vá di động bằng <code>sed -i.bak</code> theo vùng địa chỉ + <code>&#92;&amp;</code>, rồi viết báo cáo một lượt đọc bằng <code>awk</code> POSIX và <code>NR==FNR</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 6</span><span class="lz-t">Sửa script điều tra hỏng</span><span class="lz-d">Tự chẩn đoán và sửa đủ 4 lỗi thật trong <code>scripts/triage-broken.sh</code> (2 lỗi gắn <code>TODO</code>, 2 lỗi ẩn) và qua 4 phép kiểm độc lập.</span></div>
</div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 1 · Đấu dây (3.1)</span><span class="lz-v">fd 0/1/2, <code>&gt; file 2&gt;&amp;1</code>, <code>tee -a</code>, <code>noclobber</code>, <code>&lt;&lt;'EOF'</code>, <code>exec 3&gt;</code> — nối đầu vào/ra TRƯỚC khi lệnh khởi chạy.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · Băng chuyền (3.2)</span><span class="lz-v"><code>|</code>, <code>set -o pipefail</code>, <code>PIPESTATUS</code>, <code>&lt;(lệnh)</code>, <code>tr '&#92;n' '&#92;0' | xargs -0</code> — chảy song song không để lọt lỗi ngầm.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 · Lọc &amp; Đối chiếu (3.3–3.4)</span><span class="lz-v"><code>grep -E/-F/-Fxf</code>, <code>cut</code>, <code>tr</code>, <code>sort -h/-V/-k</code>, <code>uniq -c/-d</code>, <code>comm</code>, <code>join</code>, <code>diff -u</code> — cắt, dọn và so sánh dòng dữ liệu.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 4 · Sửa &amp; Tổng hợp (3.5–3.6)</span><span class="lz-v"><code>sed -E</code> / <code>-i.bak</code> sửa từng dòng chạy qua; <code>awk</code> POSIX với mảng liên kết và <code>NR==FNR</code> tổng hợp trong một lượt đọc.</span></div>
</div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<p>Làm xong bài lab này, bạn tự tin khẳng định được:</p>
<ul>
<li>Tôi đấu nối được <code>stdout</code>, <code>stderr</code>, <code>tee</code>, heredoc và bộ mô tả file tuỳ biến (<code>fd 3</code>) mà không lỡ tay cắt trắng file đầu vào hay đánh rơi dòng lỗi trên CI.</li>
<li>Tôi dựng được chuỗi ống an toàn với <code>set -o pipefail</code>, <code>PIPESTATUS</code>, thay thế tiến trình <code>&lt;(…)</code> và <code>xargs -0</code> cắt theo byte NUL mà không dính bẫy mất biến trong shell con của bash.</li>
<li>Tôi chọn đúng phương ngữ <code>grep</code> (<code>-F</code>, <code>-E</code>, <code>-Fxf</code>, cờ ngữ cảnh <code>-B/-A</code>, mã thoát <code>0/1/2</code>) và viết mẫu chạy giống hệt nhau trên cả BSD <code>grep</code> của Mac lẫn GNU <code>grep</code> của Ubuntu.</li>
<li>Tôi ghép trơn tru <code>tr</code>, <code>cut</code>, <code>sort</code>, <code>uniq</code>, <code>comm</code>, <code>join</code>, <code>paste</code>, <code>column</code>, <code>diff -u</code>, <code>patch</code> và <code>cmp -s</code> để chữa file CRLF, bắt bản ghi trùng, nối bảng CSV và kiểm chứng bản vá cấu hình.</li>
<li>Tôi biết chạy thử rồi sửa cấu hình di động bằng <code>sed -i.bak</code> (tránh bẫy <code>&amp;</code> không thoát và bẫy đổi inode), đồng thời viết được câu lệnh <code>awk</code> POSIX tổng hợp log và tra cứu hai file trong đúng một lượt đọc.</li>
</ul>
<div class="callout ok"><p><strong>Tiêu chí đạt của cả lab:</strong></p>
<ul>
<li><code>work/services-oops.txt</code> còn <code>0</code> dòng trong khi <code>work/services-safe.txt</code> có đủ 5 dịch vụ đã xếp; <code>work/ci-ok.log</code> có <code>4</code> dòng so với <code>2</code> dòng ở <code>work/ci-miss.log</code>; <code>work/audit-fd3.log</code> ghi đủ 2 dòng kiểm toán.</li>
<li>Các phép tìm <code>grep</code> đếm đúng <code>6</code> dòng lỗi/chết (không phân biệt hoa thường), giao <code>-Fxf</code> ra đúng <code>2</code> IP bị chặn, và kiểm <code>-q</code> cho ra ba mã thoát <code>0</code>, <code>1</code>, <code>2</code>.</li>
<li><code>work/lf-helper.sh</code> chạy mượt sau khi lọc bằng <code>tr -d '&#92;r'</code>; <code>comm -23</code> chỉ ra đúng 3 gói thiếu (<code>jq</code>, <code>postgresql</code>, <code>ripgrep</code>); <code>cmp -s work/nginx.patched.conf config/nginx.new.conf</code> trả mã <code>0</code>.</li>
<li><code>work/labflow-edited.conf</code> nâng đủ cả hai URL lên <code>https://</code>, đổi <code>release_date</code> thành <code>20/10/2026</code>, tăng <code>timeout=60</code> và chèn <code>keepalive=32</code> chỉ trong khối <code>[upstream]</code> (khối <code>[worker]</code> giữ nguyên); <code>awk</code> in <code>requests=16 err_4xx_5xx=7 err_5xx=4 err_rate=43.8% total_bytes=31707</code>.</li>
<li><code>scripts/triage-broken.sh</code> sau khi bạn sửa báo <code>2</code> dòng WARN/ERROR trong <code>work/triage-probe.log</code>, <code>5</code> dòng ERROR/FATAL của API, <code>mode=prod&amp;audit=1</code> (dòng chú thích còn nguyên), và Top 3 IP dẫn đầu bằng <code>6 198.51.100.77</code>.</li>
</ul></div>

<h3>🧰 Chuẩn bị</h3>
<p><strong>Tương thích nền tảng:</strong> Toàn bộ 6 nhiệm vụ chạy mượt trên cả <strong>macOS</strong> (<code>/bin/bash</code> 3.2.57, công cụ BSD <code>grep</code>/<code>sed</code>/<code>awk</code>/<code>paste</code>/<code>column</code>/<code>stat</code>) lẫn <strong>Ubuntu 24.04 / WSL2</strong> (<code>bash</code> 5.2, GNU coreutils 9.4, GNU <code>grep</code>/<code>sed</code>, <code>mawk</code>). Có năm khác biệt thực tế giữa GNU và BSD đã được xử lý tường minh ngay trong bài: (1) <code>/bin/bash</code> 3.2 trên Mac không có <code>&amp;&gt;&gt;</code>, <code>|&amp;</code> hay <code>shopt -s lastpipe</code> — ta dùng dạng chạy mọi nơi <code>&gt;&gt; f 2&gt;&amp;1</code> và <code>2&gt;&amp;1 |</code>; (2) <code>paste</code> BSD bắt buộc có dấu <code>-</code> cuối khi đọc stdin (<code>paste -sd, -</code>); (3) <code>sed -i</code> BSD bắt buộc có hậu tố sao lưu — ta dùng dạng di động <code>sed -i.bak</code>, lớp POSIX <code>[[:space:]]</code> và xuống dòng thật sau <code>a&#92;</code>; (4) lệnh <code>stat</code> ở Nhiệm vụ 5 được bọc sẵn <code>case "$(uname -s)"</code> (<code>-f %i</code> vs <code>-c %i</code>); và (5) <code>uniq -c</code> trên Mac đệm 3 dấu cách đầu dòng còn GNU đệm 6 dấu cách (chỉ cần đúng con số và giá trị). Trên container Linux tối giản nếu thiếu <code>patch</code> hoặc <code>file</code>, bạn vẫn kiểm chứng được trực tiếp bằng <code>diff -u</code> và <code>LC_ALL=C grep -c &#36;'&#92;r'</code>. Những tính năng chỉ có trên Linux/GNU được gom riêng trong hộp <strong>🐧 Chỉ Linux</strong> ở cuối phần Các nhiệm vụ. Mọi khối <code>.out</code> dưới đây đều được chép từ lần chạy thật trên máy soạn (<strong>macOS arm64, <code>/bin/bash</code> 3.2.57, công cụ BSD</strong>).</p>
<p>Nếu terminal trên máy Mac mở mặc định bằng <code>zsh</code> (dấu nhắc kết thúc bằng <code>%</code>), hãy gõ <code>bash</code> trước khi làm bài để <code>PIPESTATUS</code> và bẫy shell con ở Nhiệm vụ 2 hành xử đúng như bash trên VPS. Mọi lệnh chỉ thao tác trong <code>~/lab-lnx-3</code> và không bao giờ dùng <code>sudo</code>.</p>

<p><strong>1. Dựng trọn bộ khởi đầu ngay trên máy bạn.</strong> Chép và chạy đúng MỘT khối lệnh này — nó tạo thư mục <code>~/lab-lnx-3-setup</code> chứa đủ hai script khởi đầu (<code>triage-broken.sh</code> và <code>chuan-bi.sh</code>):</p>
<pre><code class="language-bash">mkdir -p ~/lab-lnx-3-setup &amp;&amp; cd ~/lab-lnx-3-setup

cat &gt; triage-broken.sh &lt;&lt;'TRIAGE_BROKEN_EOF'
#!/bin/bash
# Script phan tich su co BI HONG (co y) cho Nhiem vu 6 — Lab Chuong 3
# Chay thu tu thu muc goc cua lab de nhin 4 loi that, roi tu chan doan va sua!

SCRIPT_DIR="$(cd "$(dirname "$0")" &amp;&amp; pwd)"
LAB_DIR="$(cd "$SCRIPT_DIR/.." &amp;&amp; pwd)"
cd "$LAB_DIR" || exit 1

echo "=== Bat dau ra soat su co LabFlow v2.1 ==="

# TODO 1: work/triage-probe.log chi dem duoc 0 dong WARN/ERROR du tren man hinh co in loi
bash bin/health-probe.sh 2&gt;&amp;1 &gt; work/triage-probe.log
echo "So dong WARN/ERROR trong triage-probe.log:"
grep -cE 'WARN|ERROR' work/triage-probe.log || true

# Khong phai moi loi deu gan nhan TODO — doc ky output ben duoi de tu bat loi:
err_count=0
grep -E "ERROR|FATAL" logs/labflow-api.log | while read -r _; do
  err_count=$((err_count + 1))
done
echo "Tong so dong ERROR/FATAL trong labflow-api.log:"
echo "$err_count"

# TODO 2: can doi mode=dev thanh mode=prod&amp;audit=1 trong work/app-patch.env nhung lenh nay hong tren Mac va ra sai gia tri tren Linux
cp config/labflow.conf work/app-patch.env
sed -i 's/mode=dev/mode=prod&amp;audit=1/' work/app-patch.env || true
echo "Dong mode sau khi sua:"
grep '^mode=' work/app-patch.env || true

echo "Top 3 IP goi nhieu nhat:"
awk "{print $1}" logs/nginx-access.log | uniq -c | sort -rn | head -3

echo "=== Ket thuc ra soat ==="
TRIAGE_BROKEN_EOF

cat &gt; chuan-bi.sh &lt;&lt;'CHUAN_BI_EOF'
#!/bin/bash
# Dung moi truong thu hanh co lap cho Lab Chuong 3 (macOS bash 3.2 &amp; Ubuntu bash 5)
# Cach dung: bash chuan-bi.sh [thu-muc-dich]
# Mac dinh: tao thu muc ./lab ngay canh script nay (tren may hoc ban co the truyen ~/lab-lnx-3).

set -eu

SCRIPT_DIR="$(cd "$(dirname "$0")" &amp;&amp; pwd)"
LAB_DIR="&#36;{1:-$SCRIPT_DIR/lab}"

# Rao an toan: khong bao gio xoa /, $HOME hay thu muc ngoai ten lab
case "$LAB_DIR" in
  ""|"/"|"$HOME"|"$HOME/")
    echo "Loi an toan: thu muc dich khong hop le: $LAB_DIR" &gt;&amp;2
    exit 1
    ;;
  */lab|*/lab-lnx-3|lab|lab-lnx-3)
    ;;
  *)
    echo "Loi an toan: ten thu muc dich phai ket thuc bang /lab hoac /lab-lnx-3 (nhan: $LAB_DIR)" &gt;&amp;2
    exit 1
    ;;
esac

if [ -d "$LAB_DIR" ]; then
  rm -rf "&#36;{LAB_DIR:?}"
fi

mkdir -p &#92;
  "$LAB_DIR/bin" &#92;
  "$LAB_DIR/config" &#92;
  "$LAB_DIR/data" &#92;
  "$LAB_DIR/lists" &#92;
  "$LAB_DIR/logs" &#92;
  "$LAB_DIR/scripts" &#92;
  "$LAB_DIR/src/api" &#92;
  "$LAB_DIR/src/node_modules/fake-dep" &#92;
  "$LAB_DIR/src/.git" &#92;
  "$LAB_DIR/work"

# 1. bin/health-probe.sh cho Nhiem vu 1, 2 va 6 (ghi ca stdout lan stderr)
cat &gt; "$LAB_DIR/bin/health-probe.sh" &lt;&lt;'EOF'
#!/bin/bash
echo "OK service=nginx status=200"
echo "WARN slow_query=1840ms endpoint=/api/v1/bookings" &gt;&amp;2
echo "OK service=redis ping=PONG"
echo "ERROR prisma=P1001 db_connect_failed" &gt;&amp;2
EOF
chmod +x "$LAB_DIR/bin/health-probe.sh"

# 2. lists/ cho Nhiem vu 1, 2, 3, 4 va 5
printf 'worker&#92;nnginx&#92;nredis&#92;napi&#92;npostgres&#92;n' &gt; "$LAB_DIR/lists/services.txt"
printf 'curl&#92;ngit&#92;njq&#92;nnginx&#92;npostgresql&#92;nripgrep&#92;n' &gt; "$LAB_DIR/lists/required.txt"
printf 'nginx&#92;ncurl&#92;ngit&#92;nhtop&#92;nvim&#92;n' &gt; "$LAB_DIR/lists/installed.txt"
printf '%s&#92;n' 'summary.log' 'Bien ban su co.log' 'metrics.log' &gt; "$LAB_DIR/lists/report-names.txt"
printf '198.51.100.77&#92;n203.0.113.99&#92;n192.0.2.55&#92;n' &gt; "$LAB_DIR/lists/blocked-ips.txt"
printf '203.0.113.45&#92;n198.51.100.77&#92;n192.0.2.19&#92;n203.0.113.99&#92;n198.51.100.12&#92;n' &gt; "$LAB_DIR/lists/seen-ips.txt"
printf '/health&#92;n/metrics&#92;n/ready&#92;n/api/v1/labs&#92;n' &gt; "$LAB_DIR/lists/keep-routes.txt"

cat &gt; "$LAB_DIR/lists/disk-usage.txt" &lt;&lt;'EOF'
nginx-cache     512K
postgres-data   2G
api-logs        14M
redis-dump      3K
uploads-tmp     840K
EOF

printf 'v2.10&#92;nv2.2&#92;nv2.9&#92;nv2.1&#92;n' &gt; "$LAB_DIR/lists/releases.txt"

cat &gt; "$LAB_DIR/lists/ip-owners.txt" &lt;&lt;'EOF'
203.0.113.45 fptu-campus-nat
198.51.100.77 scanner-bot
192.0.2.19 qa-staging
198.51.100.12 student-wifi
EOF

# 3. logs/ cho Nhiem vu 2, 3, 4, 5 va 6
cat &gt; "$LAB_DIR/logs/labflow-api.log" &lt;&lt;'EOF'
2026-10-20 08:14:01 INFO  server listening on :4000
2026-10-20 08:14:05 INFO  handling POST /api/v1/bookings
2026-10-20 08:14:05 ERROR PrismaClientInitializationError: Can not reach database server
2026-10-20 08:14:05 ERROR   at connectPool (src/db.ts:41)
2026-10-20 08:14:05 ERROR   at createBooking (src/api/bookings.ts:88)
2026-10-20 08:14:09 WARN  slow query 1840ms on table bookings
2026-10-20 08:14:12 INFO  GET /api/v1/labs 200 42ms
2026-10-20 08:14:15 error retry 1/3 for redis queue job 4021
2026-10-20 08:14:18 WARN  upstream timeout 620ms on /api/v1/loans
2026-10-20 08:14:21 FATAL worker exited due to memory limit
2026-10-20 08:14:25 INFO  GET /health 200 5ms
2026-10-20 08:14:30 ERROR GET /api/v1/gifs 404 route not mounted
EOF

cat &gt; "$LAB_DIR/logs/nginx-access.log" &lt;&lt;'EOF'
203.0.113.45 - - [20/Oct/2026:08:14:01 +0000] "GET /api/v1/labs HTTP/1.1" 200 5120
198.51.100.77 - - [20/Oct/2026:08:14:02 +0000] "POST /api/v1/bookings HTTP/1.1" 500 312
203.0.113.45 - - [20/Oct/2026:08:14:03 +0000] "GET /api/v1/labs HTTP/1.1" 200 5120
192.0.2.19 - - [20/Oct/2026:08:14:04 +0000] "GET /api/v1/auth/me HTTP/1.1" 401 64
198.51.100.77 - - [20/Oct/2026:08:14:05 +0000] "POST /api/v1/bookings HTTP/1.1" 502 180
203.0.113.45 - - [20/Oct/2026:08:14:06 +0000] "GET /api/v1/loans HTTP/1.1" 200 2400
198.51.100.12 - - [20/Oct/2026:08:14:07 +0000] "GET /api/v1/labs HTTP/1.1" 200 5120
198.51.100.77 - - [20/Oct/2026:08:14:08 +0000] "GET /api/v1/gifs HTTP/1.1" 404 153
198.51.100.77 - - [20/Oct/2026:08:14:09 +0000] "GET /api/v1/loans HTTP/1.1" 502 180
203.0.113.45 - - [20/Oct/2026:09:01:01 +0000] "GET /api/v1/labs HTTP/1.1" 200 5120
192.0.2.19 - - [20/Oct/2026:09:02:02 +0000] "POST /api/v1/bookings HTTP/1.1" 201 96
198.51.100.77 - - [20/Oct/2026:09:03:03 +0000] "GET /api/v1/bookings HTTP/1.1" 502 180
203.0.113.45 - - [20/Oct/2026:09:04:04 +0000] "GET /api/v1/loans HTTP/1.1" 200 2400
198.51.100.12 - - [20/Oct/2026:09:05:05 +0000] "GET /health HTTP/1.1" 200 32
198.51.100.12 - - [20/Oct/2026:09:05:30 +0000] "GET /api/v1/labs HTTP/1.1" 200 5120
198.51.100.77 - - [20/Oct/2026:09:06:06 +0000] "GET /api/v1/admin HTTP/1.1" 403 110
EOF

cat &gt; "$LAB_DIR/logs/ip-trap.log" &lt;&lt;'EOF'
2026-10-20 08:01:00 INFO  upstream host=10.0.1.5 ok
2026-10-20 08:01:02 INFO  session token=10x0y1z5 ok
2026-10-20 08:01:05 WARN  retry host=10.0.1.5 timeout
EOF

# 4. data/ cho Nhiem vu 4 (cut, sort, uniq -d, join, column)
cat &gt; "$LAB_DIR/data/bookings.csv" &lt;&lt;'EOF'
booking_id,room,student_id,minutes
BK-1001,LAB-A1,SE1802,90
BK-1003,LAB-B2,SE1801,60
BK-1002,LAB-A1,SE1803,120
BK-1003,LAB-B2,SE1801,60
BK-1004,LAB-C1,SE1802,45
EOF

cat &gt; "$LAB_DIR/data/students.csv" &lt;&lt;'EOF'
SE1803,Chi
SE1801,An
SE1802,Binh
SE1804,Dung
EOF

cat &gt; "$LAB_DIR/data/loans.csv" &lt;&lt;'EOF'
SE1802,Oscilloscope-01
SE1801,RaspberryPi-04
SE1801,Multimeter-02
SE1803,ESP32-Kit-07
EOF

# 5. config/ cho Nhiem vu 4 (diff/patch/cmp) va Nhiem vu 5, 6 (sed)
cat &gt; "$LAB_DIR/config/nginx.old.conf" &lt;&lt;'EOF'
server {
    listen 80;
    server_name labflow.local;
    client_max_body_size 1m;
    proxy_read_timeout 30s;
}
EOF

cat &gt; "$LAB_DIR/config/nginx.new.conf" &lt;&lt;'EOF'
server {
    listen 80;
    server_name labflow.local;
    client_max_body_size 10m;
    proxy_read_timeout 60s;
    add_header X-Frame-Options SAMEORIGIN;
}
EOF

cat &gt; "$LAB_DIR/config/labflow.conf" &lt;&lt;'EOF'
# LabFlow staging configuration
# Do not edit API_URL manually without running dry-run first

API_URL=http://staging.labflow.local/api
BACKUP_URL=http://staging.labflow.local/api http://backup.labflow.local/api
# mode=dev (commented sample - must NOT be modified)
mode=dev
release_date=2026-10-20

[upstream]
timeout=30
retries=1
[/upstream]

[worker]
timeout=30
retries=1
[/worker]
EOF

# 6. src/ cho Nhiem vu 3 (grep -rn --include --exclude-dir)
cat &gt; "$LAB_DIR/src/index.ts" &lt;&lt;'EOF'
// TODO: wire graceful shutdown before v2.2
export const appName = "labflow-api";
EOF

cat &gt; "$LAB_DIR/src/api/bookings.ts" &lt;&lt;'EOF'
// FIXME: enforce Prisma transaction lock on room slot
export function createBooking() { return true; }
EOF

cat &gt; "$LAB_DIR/src/api/health.ts" &lt;&lt;'EOF'
export function healthCheck() { return { ok: true }; }
EOF

cat &gt; "$LAB_DIR/src/node_modules/fake-dep/index.ts" &lt;&lt;'EOF'
// TODO: noisy third-party dependency line that grep must skip
export const dep = 1;
EOF

cat &gt; "$LAB_DIR/src/.git/fake.ts" &lt;&lt;'EOF'
// TODO: internal git file that grep must skip
EOF

# 7. scripts/crlf-helper.sh (co tinh chua &#92;r&#92;n kieu Windows cho Nhiem vu 4)
printf '#!/bin/bash&#92;r&#92;n' &gt; "$LAB_DIR/scripts/crlf-helper.sh"
printf 'echo "LabFlow CRLF helper ok"&#92;r&#92;n' &gt;&gt; "$LAB_DIR/scripts/crlf-helper.sh"
chmod +x "$LAB_DIR/scripts/crlf-helper.sh"

# 8. Chep triage-broken.sh tu khoi-dau vao $LAB_DIR/scripts/
cp "$SCRIPT_DIR/triage-broken.sh" "$LAB_DIR/scripts/triage-broken.sh"
chmod +x "$LAB_DIR/scripts/triage-broken.sh"

echo "Da dung xong moi truong Lab Chuong 3 tai: $LAB_DIR"
CHUAN_BI_EOF

chmod +x chuan-bi.sh triage-broken.sh</code></pre>

<p><strong>2. Khởi tạo sân tập cô lập và bước vào trong đó:</strong></p>
<pre><code class="language-bash">bash ~/lab-lnx-3-setup/chuan-bi.sh ~/lab-lnx-3
cd ~/lab-lnx-3</code></pre>

<div class="callout warn"><p><strong>Lưu ý quan trọng:</strong> Chạy lại <code>chuan-bi.sh ~/lab-lnx-3</code> sẽ xoá sạch và dựng lại sân tập từ đầu (rất tiện nếu bạn muốn làm lại, nhưng đừng chạy giữa chừng kẻo mất kết quả các nhiệm vụ trước). Hãy làm đúng thứ tự <strong>Nhiệm vụ 1 → 6</strong> từ bên trong <code>~/lab-lnx-3</code>.</p></div>

<p><strong>3. Nhìn tổng quan cây thư mục khởi đầu:</strong></p>
<pre><code class="language-text">~/lab-lnx-3/
├── bin/
│   └── health-probe.sh        # ghi 2 dòng OK ra stdout, 1 WARN + 1 ERROR ra stderr
├── config/
│   ├── labflow.conf           # cấu hình staging (chú thích, URL http://, [upstream]/[worker], mode=dev)
│   ├── nginx.old.conf         # cấu hình nginx bản cũ
│   └── nginx.new.conf         # cấu hình nginx bản đã siết
├── data/
│   ├── bookings.csv           # bản xuất đặt phòng có dòng tiêu đề + ID trùng BK-1003
│   ├── students.csv           # danh sách mã sinh viên,tên (chưa sắp)
│   └── loans.csv              # danh sách mã sinh viên,thiết bị mượn (chưa sắp)
├── lists/
│   ├── services.txt           # danh sách dịch vụ chưa sắp cho sort &gt; file vs sort -o
│   ├── required.txt           # gói bắt buộc phải có trên VPS
│   ├── installed.txt          # gói thực tế đang cài trên VPS
│   ├── report-names.txt       # danh sách tên file có "Bien ban su co.log" (chứa dấu cách)
│   ├── blocked-ips.txt        # danh sách IP xấu cho grep -Fxf
│   ├── seen-ips.txt           # danh sách IP xuất hiện trong đợt sự cố
│   ├── keep-routes.txt        # danh sách route thử bẫy neo $ trên BSD grep
│   ├── disk-usage.txt         # bảng dung lượng căn bằng nhiều dấu cách cho cut/tr/sort -h
│   ├── releases.txt           # danh sách phiên bản cho sort -V
│   └── ip-owners.txt          # bảng ánh xạ IP → chủ sở hữu cho awk NR==FNR
├── logs/
│   ├── labflow-api.log        # 12 dòng log ứng dụng Express/Prisma/Redis lúc sự cố
│   ├── nginx-access.log       # 16 dòng access log nginx trong khung giờ 08 và 09
│   └── ip-trap.log            # 3 dòng có 10.0.1.5 và 10x0y1z5 để thử grep -F
├── scripts/
│   ├── crlf-helper.sh         # script dính kết thúc dòng CRLF (&#92;r&#92;n) kiểu Windows
│   └── triage-broken.sh       # script điều tra hỏng 4 lỗi của bạn cùng nhóm
├── src/
│   ├── index.ts               # có chú thích TODO
│   ├── api/bookings.ts        # có chú thích FIXME
│   ├── api/health.ts          # file sạch
│   ├── node_modules/fake-dep/index.ts  # TODO giả cần loại trừ
│   └── .git/fake.ts           # TODO giả cần loại trừ
└── work/                      # thư mục làm việc để bạn lưu log, patch và bản sửa</code></pre>

<h3>🛠 Các nhiệm vụ</h3>

<h4>Nhiệm vụ 1 — Làm chủ dòng chuẩn, thứ tự chuyển hướng, tee, noclobber và fd 3 (Bài 3.1)</h4>
<p><strong>Vì sao làm bước này:</strong> Trước khi ghép ống dẫn hay lọc log, bạn cần nắm chắc shell đấu dây gì <em>trước khi</em> chương trình khởi chạy (<a href="/courses/linux-bash/learn?lessonSlug=lnx-3-1-dong-chuan-chuyen-huong">Bài 3.1</a>). Trên CI của LabFlow, chỉ một lần đặt ngược <code>2&gt;&amp;1</code> làm rơi sạch lỗi Prisma, còn ghi đè bằng <code>&gt;</code> lên đúng file đang đọc sẽ xoá trắng file về 0 byte trong chớp mắt.</p>
<p><strong>Việc phải làm:</strong> Từ trong <code>~/lab-lnx-3</code>, thực hiện lần lượt năm kiểm chứng dưới đây. Bước 1, 4 và 5 là phần minh hoạ có sẵn; ở <strong><code>TODO 1A</code></strong> (Bước 2) và <strong><code>TODO 1B</code></strong> (Bước 3), bạn tự viết lệnh chuyển hướng và lệnh <code>tee</code> sao cho khớp đúng output mong đợi bên dưới: (1) dựng lại tai nạn <code>sort f &gt; f</code> trên bản sao của <code>lists/services.txt</code> rồi sửa đúng bằng <code>sort -o</code>; (2) gom trọn cả stdout lẫn stderr của <code>bin/health-probe.sh</code> vào <code>work/ci-ok.log</code> (<code>TODO 1A</code>) rồi so với bản sai thứ tự <code>2&gt;&amp;1 &gt; work/ci-miss.log</code>; (3) vừa ghi file vào <code>work/live-run.log</code> vừa đếm số dòng <code>WARN|ERROR</code> qua ống (<code>TODO 1B</code>); (4) bật dây an toàn <code>noclobber</code> rồi ép ghi đè có chủ đích bằng <code>&gt;|</code>; (5) so heredoc không nháy <code>&lt;&lt;EOF</code> với có nháy <code>&lt;&lt;'EOF'</code>, đếm từ bằng here-string <code>&lt;&lt;&lt;</code>, và ghi vệt kiểm toán riêng qua <code>fd 3</code>.</p>
<pre><code class="language-bash">echo "--- 1. Tai nan sort file &gt; file va cach sua bang sort -o ---"
cp lists/services.txt work/services-oops.txt
sort work/services-oops.txt &gt; work/services-oops.txt
echo "So dong services-oops.txt sau sort &gt; cung file:"
wc -l &lt; work/services-oops.txt | tr -d ' '

cp lists/services.txt work/services-safe.txt
sort -o work/services-safe.txt work/services-safe.txt
echo "Noi dung services-safe.txt sau sort -o:"
cat work/services-safe.txt

echo "--- 2. Thu tu 2&gt;&amp;1 quyet dinh co bat duoc stderr khong ---"
# TODO 1A: Chay bash bin/health-probe.sh sao cho CA stdout lan stderr ghi vao work/ci-ok.log (wc -l phai ra 4)
echo "So dong ci-ok.log (&gt; file 2&gt;&amp;1):"
wc -l &lt; work/ci-ok.log | tr -d ' '

echo "Chay sai thu tu (2&gt;&amp;1 &gt; file) - stderr lot ra man hinh:"
bash bin/health-probe.sh 2&gt;&amp;1 &gt; work/ci-miss.log
echo "So dong ci-miss.log (2&gt;&amp;1 &gt; file):"
wc -l &lt; work/ci-miss.log | tr -d ' '

echo "--- 3. tee -a vua ghi log vua chay tiep qua ong ---"
rm -f work/live-run.log
# TODO 1B: Chay bash bin/health-probe.sh, gop stderr vao ong, ghi noi 4 dong vao work/live-run.log bang tee -a va dem dong WARN|ERROR bang grep -cE (phai ra 2)
echo "So dong trong work/live-run.log:"
wc -l &lt; work/live-run.log | tr -d ' '

echo "--- 4. noclobber (day an toan cho &gt;) va ep ghi de bang &gt;| ---"
if ! bash -c 'set -o noclobber; echo "overwrite-attempt" &gt; work/ci-ok.log' 2&gt;&amp;1; then
  echo "noclobber da chan ghi de thanh cong"
fi
set -o noclobber
echo "intentional-reset" &gt;| work/reset-demo.log
echo "overwrite-forced" &gt;| work/reset-demo.log
set +o noclobber
cat work/reset-demo.log

echo "--- 5. Heredoc &lt;&lt;EOF vs &lt;&lt;'EOF', here-string &lt;&lt;&lt;, va fd 3 ---"
PORT=4000
cat &lt;&lt;EOF &gt; work/tpl-expanded.env
SERVICE=labflow
PORT=$PORT
EOF
cat &lt;&lt;'EOF' &gt; work/tpl-literal.env
SERVICE=labflow
PORT=$PORT
EOF
echo "Heredoc khong nhay (khai trien bien):"
cat work/tpl-expanded.env
echo "Heredoc co nhay 'EOF' (giu nguyen van):"
cat work/tpl-literal.env

echo "Here-string dem tu:"
wc -w &lt;&lt;&lt; "nginx express prisma postgres redis" | tr -d ' '

exec 3&gt; work/audit-fd3.log
echo "buoc-1: khoi tao hoan tat" &gt;&amp;3
echo "buoc-2: kiem tra fd 3 xong" &gt;&amp;3
exec 3&gt;&amp;-
echo "Noi dung vach kiem toan fd 3:"
cat work/audit-fd3.log</code></pre>
<p><strong>Output mong đợi</strong> (ghi trên macOS arm64, <code>/bin/bash</code> 3.2.57 — trên Ubuntu/WSL dòng <code>noclobber</code> có thể thêm tiền tố <code>bash: line 1: …</code>):</p>
<div class="out">--- 1. Tai nan sort file &gt; file va cach sua bang sort -o ---
So dong services-oops.txt sau sort &gt; cung file:
0
Noi dung services-safe.txt sau sort -o:
api
nginx
postgres
redis
worker
--- 2. Thu tu 2&gt;&amp;1 quyet dinh co bat duoc stderr khong ---
So dong ci-ok.log (&gt; file 2&gt;&amp;1):
4
Chay sai thu tu (2&gt;&amp;1 &gt; file) - stderr lot ra man hinh:
WARN slow_query=1840ms endpoint=/api/v1/bookings
ERROR prisma=P1001 db_connect_failed
So dong ci-miss.log (2&gt;&amp;1 &gt; file):
2
--- 3. tee -a vua ghi log vua chay tiep qua ong ---
2
So dong trong work/live-run.log:
4
--- 4. noclobber (day an toan cho &gt;) va ep ghi de bang &gt;| ---
bash: work/ci-ok.log: cannot overwrite existing file
noclobber da chan ghi de thanh cong
overwrite-forced
--- 5. Heredoc &lt;&lt;EOF vs &lt;&lt;'EOF', here-string &lt;&lt;&lt;, va fd 3 ---
Heredoc khong nhay (khai trien bien):
SERVICE=labflow
PORT=4000
Heredoc co nhay 'EOF' (giu nguyen van):
SERVICE=labflow
PORT=$PORT
Here-string dem tu:
5
Noi dung vach kiem toan fd 3:
buoc-1: khoi tao hoan tat
buoc-2: kiem tra fd 3 xong</div>
<p><strong>Đạt khi:</strong> <code>work/services-oops.txt</code> còn <code>0</code> dòng trong khi <code>work/services-safe.txt</code> in đủ 5 dịch vụ theo thứ tự <code>api</code> → <code>worker</code>; <code>work/ci-ok.log</code> có <code>4</code> dòng còn <code>work/ci-miss.log</code> chỉ có <code>2</code> dòng (hai dòng <code>WARN</code> và <code>ERROR</code> thoát ra màn hình); <code>tee -a</code> đưa đúng <code>2</code> dòng khớp cho <code>grep</code> đồng thời giữ đủ <code>4</code> dòng trong <code>work/live-run.log</code>; <code>noclobber</code> in <code>cannot overwrite existing file</code>; <code>tpl-expanded.env</code> ghi <code>PORT=4000</code> còn <code>tpl-literal.env</code> giữ nguyên <code>PORT=$PORT</code>; và <code>work/audit-fd3.log</code> có đủ 2 dòng kiểm toán.</p>

<h4>Nhiệm vụ 2 — Ống dẫn, SIGPIPE, pipefail, bẫy shell con, thay thế tiến trình và xargs -0 (Bài 3.2)</h4>
<p><strong>Vì sao làm bước này:</strong> Hai chương trình nối bằng <code>|</code> chạy đồng thời qua bộ đệm nhân (<a href="/courses/linux-bash/learn?lessonSlug=lnx-3-2-ong-dan">Bài 3.2</a>). Thiếu <code>pipefail</code> thì khâu đầu chết ngầm mà cả dòng vẫn thoát <code>0</code>; thiếu chuyển hướng hoặc thay thế tiến trình thì vòng <code>while read</code> sau dấu ống làm mất sạch biến đếm trong bash; còn <code>xargs</code> trần sẽ xé tên file <code>Bien ban su co.log</code> thành bốn tham số vô nghĩa.</p>
<p><strong>Việc phải làm:</strong> Chạy sáu thí nghiệm dưới đây trong <code>~/lab-lnx-3</code> (đảm bảo đang ở <code>bash</code> chứ không phải <code>zsh</code> để bước 4 hiện đúng bẫy shell con của bash). Bước 1, 2, 3 và 5 là minh hoạ có sẵn; bạn tự viết <strong><code>TODO 2A</code></strong> (đếm số dòng <code>ERROR|FATAL</code> từ <code>logs/labflow-api.log</code> bằng vòng <code>while read -r _</code> mà không bị mất biến <code>err_count</code> trong shell con) và <strong><code>TODO 2B</code></strong> (đổi ký tự xuống dòng của <code>lists/report-names.txt</code> thành byte NUL rồi đưa vào <code>xargs -0</code> với <code>-n1</code> và <code>-I{}</code> để giữ nguyên <code>Bien ban su co.log</code>):</p>
<pre><code class="language-bash">echo "--- 1. Ong dan chay song song va SIGPIPE (ma 141) ---"
yes | head -3
st=("&#36;{PIPESTATUS[@]}")
echo "PIPESTATUS cua yes | head -3: &#36;{st[*]}"

echo "--- 2. Ma thoat chuoi ong: mac dinh vs set -o pipefail ---"
grep -q "FATAL" logs/khong-ton-tai.log 2&gt;/dev/null | cat
st=("&#36;{PIPESTATUS[@]}")
echo "Mac dinh khong pipefail: exit=&#36;{st[1]} | PIPESTATUS=&#36;{st[*]}"

set -o pipefail
grep -q "FATAL" logs/khong-ton-tai.log 2&gt;/dev/null | cat
rc=$?
set +o pipefail
echo "Khi bat pipefail: exit=$rc"

echo "--- 3. stderr khong di qua ong neu thieu 2&gt;&amp;1 ---"
echo "Khong gop stderr:"
bash bin/health-probe.sh 2&gt;/dev/null | grep -cE 'WARN|ERROR' || true
echo "Co gop 2&gt;&amp;1 |:"
bash bin/health-probe.sh 2&gt;&amp;1 | grep -cE 'WARN|ERROR'

echo "--- 4. Cai bay shell con: cat | while vs chuyen huong &lt; va &lt; &lt;(...) ---"
count=0
cat logs/labflow-api.log | while read -r _; do
  count=$((count + 1))
done
echo "Dem bang ong (bi mat bien trong shell con): $count"

count=0
while read -r _; do
  count=$((count + 1))
done &lt; logs/labflow-api.log
echo "Dem bang chuyen huong &lt; file: $count"

err_count=0
# TODO 2A: Dem so dong tu grep -E 'ERROR|FATAL' logs/labflow-api.log bang while read -r _ khong qua shell con (phai ra 5)
echo "Dem bang thay the tien trinh &lt; &lt;(grep ...): $err_count"

echo "--- 5. Thay the tien trinh &lt;(sort ...) so hai danh sach khong can file tam ---"
diff -u &lt;(LC_ALL=C sort lists/required.txt) &lt;(LC_ALL=C sort lists/installed.txt) | grep -E '^[+-][^+-]' || true

echo "--- 6. xargs: vo vi dau cach vs an toan voi NUL, -I{} va -P 4 ---"
echo "xargs thuong bi che ten file co dau cach:"
xargs -n1 echo "FILE:" &lt; lists/report-names.txt
printf '%s&#92;n' "An toan bang tr '&#92;&#92;n' '&#92;&#92;0' | xargs -0:"
# TODO 2B (phan 1): Doi ky tu xuong dong trong lists/report-names.txt sang byte NUL roi dua vao xargs -0 -n1 echo "FILE:" (Bien ban su co.log phai giu nguyen tren 1 dong)
echo "xargs -I{} dat tham so giua lenh:"
# TODO 2B (phan 2): Cung dong NUL do dua vao xargs -0 -I{} echo "mv '{}' 'archive/{}'"
echo "xargs -P 4 chay song song (sap xep de kiem tra):"
printf 'task-1&#92;ntask-2&#92;ntask-3&#92;ntask-4&#92;n' | xargs -P 4 -n1 echo "DONE:" | LC_ALL=C sort</code></pre>
<p><strong>Output mong đợi</strong> (ghi trên macOS arm64, <code>/bin/bash</code> 3.2.57):</p>
<div class="out">--- 1. Ong dan chay song song va SIGPIPE (ma 141) ---
y
y
y
PIPESTATUS cua yes | head -3: 141 0
--- 2. Ma thoat chuoi ong: mac dinh vs set -o pipefail ---
Mac dinh khong pipefail: exit=0 | PIPESTATUS=2 0
Khi bat pipefail: exit=2
--- 3. stderr khong di qua ong neu thieu 2&gt;&amp;1 ---
Khong gop stderr:
0
Co gop 2&gt;&amp;1 |:
2
--- 4. Cai bay shell con: cat | while vs chuyen huong &lt; va &lt; &lt;(...) ---
Dem bang ong (bi mat bien trong shell con): 0
Dem bang chuyen huong &lt; file: 12
Dem bang thay the tien trinh &lt; &lt;(grep ...): 5
--- 5. Thay the tien trinh &lt;(sort ...) so hai danh sach khong can file tam ---
-jq
+htop
-postgresql
-ripgrep
+vim
--- 6. xargs: vo vi dau cach vs an toan voi NUL, -I{} va -P 4 ---
xargs thuong bi che ten file co dau cach:
FILE: summary.log
FILE: Bien
FILE: ban
FILE: su
FILE: co.log
FILE: metrics.log
An toan bang tr '&#92;n' '&#92;0' | xargs -0:
FILE: summary.log
FILE: Bien ban su co.log
FILE: metrics.log
xargs -I{} dat tham so giua lenh:
mv 'summary.log' 'archive/summary.log'
mv 'Bien ban su co.log' 'archive/Bien ban su co.log'
mv 'metrics.log' 'archive/metrics.log'
xargs -P 4 chay song song (sap xep de kiem tra):
DONE: task-1
DONE: task-2
DONE: task-3
DONE: task-4</div>
<p><strong>Đạt khi:</strong> <code>PIPESTATUS</code> của <code>yes | head -3</code> là <code>141 0</code>; khi tắt <code>pipefail</code> chuỗi ống báo <code>exit=0</code> dù <code>PIPESTATUS=2 0</code>, còn bật <code>set -o pipefail</code> trả đúng <code>exit=2</code>; gộp <code>2&gt;&amp;1 |</code> đẩy số dòng khớp từ <code>0</code> lên <code>2</code>; vòng <code>while</code> sau ống in <code>0</code> còn <code>&lt; file</code> in <code>12</code> và <code>&lt; &lt;(grep …)</code> in <code>5</code>; <code>tr '&#92;n' '&#92;0' | xargs -0</code> giữ nguyên <code>Bien ban su co.log</code> trên một dòng; và <code>xargs -P 4</code> hoàn thành đủ 4 việc song song.</p>

<h4>Nhiệm vụ 3 — Truy vết sự cố bằng grep, các phương ngữ regex và mã thoát 0/1/2 (Bài 3.3)</h4>
<p><strong>Vì sao làm bước này:</strong> Giữa ca sự cố 500/502, bạn cần tìm ra đúng nguyên nhân trong vài giây mà không dính kết quả giả (<a href="/courses/linux-bash/learn?lessonSlug=lnx-3-3-grep-regex">Bài 3.3</a>). <code>grep</code> trần coi dấu chấm là ký tự bất kỳ, <code>grep -rn</code> quên <code>--exclude-dir</code> đốt tới 95% thời gian đọc <code>node_modules</code>, và nhầm mã thoát <code>2</code> ("thiếu file") thành "không có lỗi" sẽ làm hỏng mọi script cảnh báo.</p>
<p><strong>Việc phải làm:</strong> Chạy sáu phép truy vết trên <code>logs/</code>, <code>lists/</code> và <code>src/</code>. Bước 1, 2, 5 và 6 là phần hướng dẫn có sẵn; bạn tự viết <strong><code>TODO 3A</code></strong> (tìm đệ quy trong <code>src/</code> kèm số dòng cho <code>TODO|FIXME</code> chỉ ở các file <code>*.ts</code> và loại trừ <code>node_modules</code> cùng <code>.git</code>) và <strong><code>TODO 3B</code></strong> (lấy giao nguyên dòng, nguyên văn giữa <code>lists/blocked-ips.txt</code> và <code>lists/seen-ips.txt</code>):</p>
<pre><code class="language-bash">echo "--- 1. grep -F (chuoi co dinh) vs grep thuong (dau cham la ky tu bat ky) ---"
echo "Khong co -F (khop nham 10x0y1z5):"
grep "10.0.1.5" logs/ip-trap.log
echo "Co -F (chi dung IP 10.0.1.5):"
grep -F "10.0.1.5" logs/ip-trap.log

echo "--- 2. -E, -i, -c, -n, -w, -oE va co ngu canh -B/-A ---"
echo "Tong dong ERROR hoac FATAL (khong phan biet hoa thuong):"
grep -ciE "error|fatal" logs/labflow-api.log
echo "Chi dong co tu 'error' viet thuong (nguyen tu -w):"
grep -wn "error" logs/labflow-api.log
echo "Ngu canh loi Prisma (-B1 -A2):"
grep -n -B1 -A2 "PrismaClientInitializationError" logs/labflow-api.log
echo "Rut rieng do tre ms (-oE):"
grep -oE "[0-9]+ms" logs/labflow-api.log
echo "Thong ke ma trang thai 4xx/5xx tu nginx-access.log:"
grep -oE '" [45][0-9]{2} ' logs/nginx-access.log | LC_ALL=C sort | uniq -c

echo "--- 3. Tim trong kho ma src/ bo qua node_modules va .git ---"
# TODO 3A: Tim de quy trong src/ kem so dong cho TODO hoac FIXME chi trong file *.ts, bo qua node_modules va .git, noi qua LC_ALL=C sort (ra dung 2 dong)

echo "--- 4. Giao tap hop nhanh bang grep -Fxf ---"
# TODO 3B: Dung mot lenh grep in ra cac dong trong lists/seen-ips.txt khop nguyen dong, nguyen van voi lists/blocked-ips.txt (ra dung 2 IP)

echo "--- 5. Ba muc ma thoat cua grep -q: 0 (thay), 1 (khong thay), 2 (loi file) ---"
grep -q "FATAL" logs/labflow-api.log; echo "FATAL exit=$?"
grep -q "PANIC" logs/labflow-api.log; echo "PANIC exit=$?"
grep -qs "FATAL" logs/khong-ton-tai.log; echo "missing exit=$?"

echo "--- 6. Bay BSD grep voi dau neo &#92;$ truoc &#92;| vs dang di dong -vE ---"
echo "BRE voi &#92;&#92;| va &#92;$ (tren macOS BSD bo sot /health va /metrics):"
/usr/bin/grep -v '/health$&#92;|/metrics$&#92;|/ready$' lists/keep-routes.txt
echo "Dung -vE (chay giong nhau tren ca macOS lan Ubuntu):"
/usr/bin/grep -vE '/health$|/metrics$|/ready$' lists/keep-routes.txt</code></pre>
<p><strong>Output mong đợi</strong> (ghi trên macOS arm64 với BSD <code>grep 2.6.0-FreeBSD</code> — lưu ý ở bước 6 trên Ubuntu GNU <code>grep</code>, cả bản BRE lẫn <code>-vE</code> đều chỉ in <code>/api/v1/labs</code>, còn BSD <code>grep</code> trên Mac làm lọt <code>/health</code> và <code>/metrics</code> ở bản BRE; ngoài ra GNU <code>uniq -c</code> đệm 6 dấu cách thay vì 3):</p>
<div class="out">--- 1. grep -F (chuoi co dinh) vs grep thuong (dau cham la ky tu bat ky) ---
Khong co -F (khop nham 10x0y1z5):
2026-10-20 08:01:00 INFO  upstream host=10.0.1.5 ok
2026-10-20 08:01:02 INFO  session token=10x0y1z5 ok
2026-10-20 08:01:05 WARN  retry host=10.0.1.5 timeout
Co -F (chi dung IP 10.0.1.5):
2026-10-20 08:01:00 INFO  upstream host=10.0.1.5 ok
2026-10-20 08:01:05 WARN  retry host=10.0.1.5 timeout
--- 2. -E, -i, -c, -n, -w, -oE va co ngu canh -B/-A ---
Tong dong ERROR hoac FATAL (khong phan biet hoa thuong):
6
Chi dong co tu 'error' viet thuong (nguyen tu -w):
8:2026-10-20 08:14:15 error retry 1/3 for redis queue job 4021
Ngu canh loi Prisma (-B1 -A2):
2-2026-10-20 08:14:05 INFO  handling POST /api/v1/bookings
3:2026-10-20 08:14:05 ERROR PrismaClientInitializationError: Can not reach database server
4-2026-10-20 08:14:05 ERROR   at connectPool (src/db.ts:41)
5-2026-10-20 08:14:05 ERROR   at createBooking (src/api/bookings.ts:88)
Rut rieng do tre ms (-oE):
1840ms
42ms
620ms
5ms
Thong ke ma trang thai 4xx/5xx tu nginx-access.log:
   1 " 401 
   1 " 403 
   1 " 404 
   1 " 500 
   3 " 502 
--- 3. Tim trong kho ma src/ bo qua node_modules va .git ---
src/api/bookings.ts:1:// FIXME: enforce Prisma transaction lock on room slot
src/index.ts:1:// TODO: wire graceful shutdown before v2.2
--- 4. Giao tap hop nhanh bang grep -Fxf ---
198.51.100.77
203.0.113.99
--- 5. Ba muc ma thoat cua grep -q: 0 (thay), 1 (khong thay), 2 (loi file) ---
FATAL exit=0
PANIC exit=1
missing exit=2
--- 6. Bay BSD grep voi dau neo $ truoc &#92;| vs dang di dong -vE ---
BRE voi &#92;| va $ (tren macOS BSD bo sot /health va /metrics):
/health
/metrics
/api/v1/labs
Dung -vE (chay giong nhau tren ca macOS lan Ubuntu):
/api/v1/labs</div>
<p><strong>Đạt khi:</strong> <code>grep -F "10.0.1.5"</code> chỉ trả đúng 2 dòng IP thật (bỏ qua <code>10x0y1z5</code>); <code>-ciE "error|fatal"</code> ra <code>6</code>; <code>-B1 -A2</code> hiện dòng yêu cầu <code>POST /api/v1/bookings</code> ngay trước và 2 dòng vệt gọi hàm ngay sau; tìm trong <code>src/</code> trả đúng 2 dòng (không dính <code>node_modules/</code> hay <code>.git/</code>); <code>grep -Fxf</code> in <code>198.51.100.77</code> và <code>203.0.113.99</code>; ba lệnh <code>grep -q</code> trả lần lượt <code>0</code>, <code>1</code>, <code>2</code>; và <code>-vE</code> chỉ còn lại <code>/api/v1/labs</code> trên cả Mac lẫn Ubuntu.</p>

<h4>Nhiệm vụ 4 — Bộ công cụ nhỏ, sửa file CRLF, comm/join/paste và diff/patch/cmp (Bài 3.4)</h4>
<p><strong>Vì sao làm bước này:</strong> Mười lệnh nhỏ này thay được cả bảng tính lẫn script viết tay (<a href="/courses/linux-bash/learn?lessonSlug=lnx-3-4-bo-cong-cu-nho">Bài 3.4</a>). Bạn sẽ xử lý điểm yếu nhiều dấu cách của <code>cut</code>, sắp xếp dung lượng và số phiên bản chuẩn xác, bắt trùng mã đặt phòng, chữa script dính CRLF từ Windows, đối chiếu gói trên VPS bằng <code>comm</code>, thực hiện LEFT JOIN bằng <code>join -a1</code>, và kiểm chứng bản vá cấu hình nginx từng byte một bằng <code>diff -u</code> + <code>patch</code> + <code>cmp -s</code>.</p>
<p><strong>Việc phải làm:</strong> Trước hết chạy thử trực tiếp <code>./scripts/crlf-helper.sh</code> một lần để tận mắt thấy lỗi (trên macOS bash 3.2 báo <code>/bin/bash^M: bad interpreter: No such file or directory</code>; trên Ubuntu 24.04 bash 5.2 báo <code>cannot execute: required file not found</code>), rồi chạy sáu cụm lệnh dưới đây. Bạn tự viết <strong><code>TODO 4A</code></strong> (lọc bỏ byte CR từ <code>scripts/crlf-helper.sh</code> sang <code>work/lf-helper.sh</code>) và <strong><code>TODO 4B</code></strong> (dùng <code>comm</code> trên hai đầu vào đã sắp để tìm gói còn thiếu và gói cài thừa trên VPS, rồi dồn danh sách gói thiếu thành một dòng phân cách dấu phẩy bằng <code>paste</code> di động):</p>
<pre><code class="language-bash">echo "--- 1. cut bi vo voi nhieu dau cach vs tr -s va awk ---"
echo "cut -d' ' -f2 (ra dong trong):"
cut -d' ' -f2 lists/disk-usage.txt
echo "tr -s ' ' | cut -d' ' -f2 (chuan):"
tr -s ' ' &lt; lists/disk-usage.txt | cut -d' ' -f2

echo "--- 2. sort -h, sort -V, sort -k2,2n, uniq -d va chuoi 5 chang ---"
echo "Sap xep dung luong dung sort -h -k2,2:"
sort -k2,2h lists/disk-usage.txt
echo "Sap xep phien ban dung sort -V:"
sort -V lists/releases.txt | paste -sd' ' -
echo "Tim booking_id trung trong data/bookings.csv (bo dong tieu de bang tail -n +2):"
tail -n +2 data/bookings.csv | cut -d, -f1 | LC_ALL=C sort | uniq -d
echo "Sap xep booking theo so phut giam dan (-t, -k4,4nr):"
tail -n +2 data/bookings.csv | sort -t, -k4,4nr | head -3
echo "Top 3 endpoint trong nginx-access.log (chuoi 5 chang):"
awk '{print $7}' logs/nginx-access.log | LC_ALL=C sort | uniq -c | sort -rn | head -3

printf '%s&#92;n' "--- 3. Sua file dinh CRLF cua Windows bang tr -d '&#92;&#92;r' ---"
file scripts/crlf-helper.sh
echo "So dong chua ky tu CR truoc khi sua:"
LC_ALL=C grep -c $'&#92;r' scripts/crlf-helper.sh
# TODO 4A: Xoa toan bo byte &#92;r tu scripts/crlf-helper.sh ghi sang work/lf-helper.sh de ./work/lf-helper.sh in ra "LabFlow CRLF helper ok"
chmod +x work/lf-helper.sh
./work/lf-helper.sh

echo "--- 4. comm, join (-a1 LEFT JOIN), paste va column ---"
echo "Goi con THIEU tren VPS (comm -23):"
# TODO 4B (phan 1): In cac goi co trong lists/required.txt nhung THIEU trong lists/installed.txt bang comm -23 (nho sap xep voi LC_ALL=C)
echo "Goi da cai nhung KHONG can (comm -13):"
# TODO 4B (phan 2): In cac goi co trong lists/installed.txt nhung KHONG co trong lists/required.txt bang comm -13
echo "LEFT JOIN sinh vien voi thiet bi muon (join -t, -a1):"
join -t, -a1 &lt;(LC_ALL=C sort -t, -k1,1 data/students.csv) &lt;(LC_ALL=C sort -t, -k1,1 data/loans.csv) | column -t -s,
echo "Don danh sach goi con thieu thanh 1 dong (paste -sd, -):"
# TODO 4B (phan 3): Dua danh sach goi con thieu vao paste de in ra jq,postgresql,ripgrep (chay duoc tren ca macOS BSD lan Ubuntu GNU)

echo "--- 5. diff -u, patch va cmp -s (chu y ma thoat 0/1/2) ---"
diff -u config/nginx.old.conf config/nginx.new.conf &gt; work/nginx.patch || true
echo "So dong them va bo trong patch:"
echo "added=$(grep -c '^+[^+]' work/nginx.patch) removed=$(grep -c '^-[^-]' work/nginx.patch)"
cp config/nginx.old.conf work/nginx.patched.conf
patch -s work/nginx.patched.conf &lt; work/nginx.patch
cmp -s work/nginx.patched.conf config/nginx.new.conf &amp;&amp; echo "cmp -s: KHOP 100% (exit=0)"
diff -q config/nginx.old.conf config/nginx.new.conf &gt;/dev/null; echo "diff -q 2 file khac nhau: exit=$?"

echo "--- 6. Byte vs ky tu UTF-8 (wc -c vs wc -m) ---"
echo "wc -c cua 'Phòng': $(printf 'Phòng' | wc -c | tr -d ' ')"
echo "wc -m UTF-8 cua 'Phòng': $(printf 'Phòng' | LC_ALL=C.UTF-8 wc -m | tr -d ' ')"</code></pre>
<p><strong>Output mong đợi</strong> (ghi trên macOS arm64, <code>/bin/bash</code> 3.2.57 — khoảng đệm của <code>uniq -c</code> và độ rộng cột của <code>column</code> trên GNU coreutils có thể chênh một vài dấu cách):</p>
<div class="out">--- 1. cut bi vo voi nhieu dau cach vs tr -s va awk ---
cut -d' ' -f2 (ra dong trong):





tr -s ' ' | cut -d' ' -f2 (chuan):
512K
2G
14M
3K
840K
--- 2. sort -h, sort -V, sort -k2,2n, uniq -d va chuoi 5 chang ---
Sap xep dung luong dung sort -h -k2,2:
redis-dump      3K
nginx-cache     512K
uploads-tmp     840K
api-logs        14M
postgres-data   2G
Sap xep phien ban dung sort -V:
v2.1 v2.2 v2.9 v2.10
Tim booking_id trung trong data/bookings.csv (bo dong tieu de bang tail -n +2):
BK-1003
Sap xep booking theo so phut giam dan (-t, -k4,4nr):
BK-1002,LAB-A1,SE1803,120
BK-1001,LAB-A1,SE1802,90
BK-1003,LAB-B2,SE1801,60
Top 3 endpoint trong nginx-access.log (chuoi 5 chang):
   5 /api/v1/labs
   4 /api/v1/bookings
   3 /api/v1/loans
--- 3. Sua file dinh CRLF cua Windows bang tr -d '&#92;r' ---
scripts/crlf-helper.sh: Bourne-Again shell script text executable, ASCII text, with CRLF line terminators
So dong chua ky tu CR truoc khi sua:
2
LabFlow CRLF helper ok
--- 4. comm, join (-a1 LEFT JOIN), paste va column ---
Goi con THIEU tren VPS (comm -23):
jq
postgresql
ripgrep
Goi da cai nhung KHONG can (comm -13):
htop
vim
LEFT JOIN sinh vien voi thiet bi muon (join -t, -a1):
SE1801  An    Multimeter-02
SE1801  An    RaspberryPi-04
SE1802  Binh  Oscilloscope-01
SE1803  Chi   ESP32-Kit-07
SE1804  Dung
Don danh sach goi con thieu thanh 1 dong (paste -sd, -):
jq,postgresql,ripgrep
--- 5. diff -u, patch va cmp -s (chu y ma thoat 0/1/2) ---
So dong them va bo trong patch:
added=3 removed=2
cmp -s: KHOP 100% (exit=0)
diff -q 2 file khac nhau: exit=1
--- 6. Byte vs ky tu UTF-8 (wc -c vs wc -m) ---
wc -c cua 'Phòng': 6
wc -m UTF-8 cua 'Phòng': 5</div>
<p><strong>Đạt khi:</strong> <code>cut -d' ' -f2</code> in dòng trống trong khi <code>tr -s ' ' | cut -d' ' -f2</code> lấy đủ 5 cỡ dung lượng; <code>sort -k2,2h</code> đặt <code>3K</code> lên đầu và <code>2G</code> xuống cuối; <code>sort -V</code> xếp đúng <code>v2.1 v2.2 v2.9 v2.10</code>; <code>uniq -d</code> bắt ra <code>BK-1003</code>; Top 3 endpoint là <code>5 /api/v1/labs</code>, <code>4 /api/v1/bookings</code>, <code>3 /api/v1/loans</code>; <code>./work/lf-helper.sh</code> in <code>LabFlow CRLF helper ok</code>; <code>comm -23</code> liệt kê <code>jq</code>, <code>postgresql</code>, <code>ripgrep</code>; <code>join -a1</code> giữ lại cả <code>SE1804 Dung</code> dù chưa mượn thiết bị; <code>cmp -s</code> xác nhận khớp 100% sau <code>patch</code> trong khi <code>diff -q</code> thoát mã <code>1</code>; và chuỗi <code>"Phòng"</code> đếm ra <code>6</code> byte so với <code>5</code> ký tự UTF-8.</p>

<h4>Nhiệm vụ 5 — Vá cấu hình an toàn bằng sed và báo cáo một lượt đọc bằng awk (Bài 3.5 &amp; 3.6)</h4>
<p><strong>Vì sao làm bước này:</strong> Khi cần vá cấu hình lặp lại được mà không mở trình soạn thảo, hoặc tổng hợp log hàng gigabyte trong một lượt đọc không tốn đĩa sắp xếp, <a href="/courses/linux-bash/learn?lessonSlug=lnx-3-5-sed">Bài 3.5 (<code>sed</code>)</a> và <a href="/courses/linux-bash/learn?lessonSlug=lnx-3-6-awk">Bài 3.6 (<code>awk</code>)</a> là hai vũ khí mạnh nhất. Toàn bộ lệnh bên dưới viết chuẩn POSIX nên chạy hệt nhau trên BSD <code>sed</code>/<code>awk</code> của Mac, GNU <code>sed</code>/<code>mawk</code> của Ubuntu và <code>gawk</code> của Fedora.</p>
<p><strong>Việc phải làm:</strong> Ở Phần A, chạy các bước <code>sed</code> hướng dẫn (bóc chú thích, chạy thử URL, kiểm tra inode, chèn <code>keepalive=32</code>, thoát <code>&#92;&amp;</code> và <code>3q</code>) và tự viết <strong><code>TODO 5A</code></strong>: đổi định dạng ngày <code>release_date=YYYY-MM-DD</code> sang <code>DD/MM/YYYY</code> bằng nhóm bắt giữ và tăng <code>timeout=30</code> → <code>60</code> chỉ trong vùng <code>[upstream]…[/upstream]</code> (giữ nguyên <code>[worker]</code>). Ở Phần B, chạy Bước 4–7 rồi tự viết <strong><code>TODO 5B</code></strong>: một câu <code>awk</code> POSIX đọc hai file (<code>NR==FNR</code>) ghép <code>lists/ip-owners.txt</code> với <code>logs/nginx-access.log</code> để thống kê số lỗi <code>$9 &gt;= 400</code> kèm tên chủ IP.</p>
<pre><code class="language-bash">echo "=== PHAN A: sed ==="
echo "--- 1. Boc chu thich va dong trong (dung [[:space:]] di dong) ---"
sed -E '/^[[:space:]]*#/d; /^[[:space:]]*$/d' config/labflow.conf

echo "--- 2. Doi dau phan cach | cho URL, them g va nhom bat giu ngay ---"
cp config/labflow.conf work/labflow-edited.conf
echo "Chay thu (-n ...p) nang http:// len https:// (co g):"
sed -n -E 's|http://|https://|gp' work/labflow-edited.conf

echo "Ap dung sua tai cho di dong (-i.bak) va doi dinh dang ngay + tang timeout trong [upstream]:"
get_inode() {
  case "$(uname -s)" in
    Darwin) stat -f %i "$1" ;;
    *)      stat -c %i "$1" ;;
  esac
}
ino_before=$(get_inode work/labflow-edited.conf)
sed -i.bak -E 's|http://|https://|g' work/labflow-edited.conf
ino_after=$(get_inode work/labflow-edited.conf)
if [ "$ino_before" != "$ino_after" ]; then
  echo "sed -i.bak da tao inode moi (khac inode ban dau)"
fi
# TODO 5A (phan 1): Dung sed -i.bak2 -E kem nhom bat giu doi release_date=2026-10-20 thanh release_date=20/10/2026 trong work/labflow-edited.conf
# TODO 5A (phan 2): Dung sed -i.bak3 voi khoang dia chi (/^&#92;[upstream&#92;]/,/^&#92;[&#92;/upstream&#92;]/) doi timeout=30 thanh timeout=60 CHI trong [upstream]
sed -i.bak4 '/^&#92;[upstream&#92;]/a&#92;
keepalive=32' work/labflow-edited.conf

echo "Ket qua work/labflow-edited.conf sau khi bo chu thich:"
sed -E '/^[[:space:]]*#/d; /^[[:space:]]*$/d' work/labflow-edited.conf

echo "--- 3. Thoat ky tu &amp; trong phan thay the va thoat som q ---"
echo "mode=dev" | sed 's/mode=dev/mode=prod&#92;&amp;audit=1/'
echo "Doc dung dong 1..3 cua labflow-api.log roi dung ngay (3q):"
sed -n '1,3p;3q' logs/labflow-api.log

echo "=== PHAN B: awk (POSIX - chay nhu nhau tren BSD awk, mawk va gawk) ==="
echo "--- 4. Tong quan nginx-access.log trong 1 luot doc (BEGIN/END + +0) ---"
awk '
  { total++; bytes += $10 }
  $9 &gt;= 400 { err++ }
  $9 &gt;= 500 { s5xx++ }
  END {
    printf "requests=%d err_4xx_5xx=%d err_5xx=%d err_rate=%.1f%% total_bytes=%d&#92;n",
      total+0, err+0, s5xx+0, (total ? (err+0)*100/total : 0), bytes+0
  }
' logs/nginx-access.log

echo "--- 5. Bang thong (byte) theo tung IP (mang lien ket + printf + sort) ---"
awk '{b[$1] += $10; c[$1]++} END {for (ip in b) printf "%-15s %3d req %7d bytes&#92;n", ip, c[ip], b[ip]}' logs/nginx-access.log | sort -k4,4nr

echo "--- 6. So request theo gio bang -F'[:[]' ---"
awk -F'[:[]' '{h[$3]++} END {for (x in h) printf "gio %s: %d req&#92;n", x, h[x]}' logs/nginx-access.log | LC_ALL=C sort

echo "--- 7. Endpoint khong trung giu thu tu (!seen) va truyen bien bang -v ---"
awk '!seen[$7]++ {print $7}' logs/nginx-access.log
min_bytes=4000
echo "So request co phan hoi &gt;= $min_bytes bytes:"
awk -v min="$min_bytes" '$10 &gt;= min {n++} END {print n+0}' logs/nginx-access.log

echo "--- 8. Tra cuu hai file bang NR==FNR (gan nhan chu IP vao bao cao loi &gt;=400) ---"
# TODO 5B: Viet mot lenh awk POSIX doc lists/ip-owners.txt (NR==FNR) roi logs/nginx-access.log de dem loi $9 &gt;= 400 theo IP, tra nhan chu IP (mac dinh "unknown"), in "%-15s %-16s %d errors&#92;n", va noi qua sort -k3,3nr -k1,1</code></pre>
<p><strong>Output mong đợi</strong> (ghi trên macOS arm64 với BSD <code>sed</code> và <code>bwk awk 20200816</code> — kết quả giống hệt trên Ubuntu 24.04 <code>mawk</code> và Fedora <code>gawk</code>):</p>
<div class="out">=== PHAN A: sed ===
--- 1. Boc chu thich va dong trong (dung [[:space:]] di dong) ---
API_URL=http://staging.labflow.local/api
BACKUP_URL=http://staging.labflow.local/api http://backup.labflow.local/api
mode=dev
release_date=2026-10-20
[upstream]
timeout=30
retries=1
[/upstream]
[worker]
timeout=30
retries=1
[/worker]
--- 2. Doi dau phan cach | cho URL, them g va nhom bat giu ngay ---
Chay thu (-n ...p) nang http:// len https:// (co g):
API_URL=https://staging.labflow.local/api
BACKUP_URL=https://staging.labflow.local/api https://backup.labflow.local/api
Ap dung sua tai cho di dong (-i.bak) va doi dinh dang ngay + tang timeout trong [upstream]:
sed -i.bak da tao inode moi (khac inode ban dau)
Ket qua work/labflow-edited.conf sau khi bo chu thich:
API_URL=https://staging.labflow.local/api
BACKUP_URL=https://staging.labflow.local/api https://backup.labflow.local/api
mode=dev
release_date=20/10/2026
[upstream]
keepalive=32
timeout=60
retries=1
[/upstream]
[worker]
timeout=30
retries=1
[/worker]
--- 3. Thoat ky tu &amp; trong phan thay the va thoat som q ---
mode=prod&amp;audit=1
Doc dung dong 1..3 cua labflow-api.log roi dung ngay (3q):
2026-10-20 08:14:01 INFO  server listening on :4000
2026-10-20 08:14:05 INFO  handling POST /api/v1/bookings
2026-10-20 08:14:05 ERROR PrismaClientInitializationError: Can not reach database server
=== PHAN B: awk (POSIX - chay nhu nhau tren BSD awk, mawk va gawk) ===
--- 4. Tong quan nginx-access.log trong 1 luot doc (BEGIN/END + +0) ---
requests=16 err_4xx_5xx=7 err_5xx=4 err_rate=43.8% total_bytes=31707
--- 5. Bang thong (byte) theo tung IP (mang lien ket + printf + sort) ---
203.0.113.45      5 req   20160 bytes
198.51.100.12     3 req   10272 bytes
198.51.100.77     6 req    1115 bytes
192.0.2.19        2 req     160 bytes
--- 6. So request theo gio bang -F'[:[]' ---
gio 08: 9 req
gio 09: 7 req
--- 7. Endpoint khong trung giu thu tu (!seen) va truyen bien bang -v ---
/api/v1/labs
/api/v1/bookings
/api/v1/auth/me
/api/v1/loans
/api/v1/gifs
/health
/api/v1/admin
So request co phan hoi &gt;= 4000 bytes:
5
--- 8. Tra cuu hai file bang NR==FNR (gan nhan chu IP vao bao cao loi &gt;=400) ---
198.51.100.77   scanner-bot      6 errors
192.0.2.19      qa-staging       1 errors</div>
<p><strong>Đạt khi:</strong> <code>work/labflow-edited.conf</code> nâng cả hai URL trên dòng <code>BACKUP_URL</code> lên <code>https://</code>, xác nhận <code>sed -i.bak</code> đã tạo inode mới, đổi <code>release_date</code> thành <code>20/10/2026</code>, đổi <code>timeout=60</code> và thêm <code>keepalive=32</code> chỉ trong <code>[upstream]</code> trong khi <code>[worker]</code> vẫn là <code>timeout=30</code>; phép thoát <code>&#92;&amp;</code> in đúng chữ <code>mode=prod&amp;audit=1</code>; và phần <code>awk</code> in <code>requests=16 err_4xx_5xx=7 err_5xx=4 err_rate=43.8% total_bytes=31707</code>, xếp <code>203.0.113.45</code> đầu bảng băng thông (<code>20160</code> byte), đếm <code>9</code> request giờ 08 và <code>7</code> request giờ 09, tìm <code>5</code> phản hồi <code>&gt;= 4000</code> byte, và gán đúng <code>6 errors</code> cho <code>198.51.100.77 (scanner-bot)</code>.</p>

<h4>Nhiệm vụ 6 — Chẩn đoán và sửa 4 lỗi thật trong scripts/triage-broken.sh (Tổng hợp)</h4>
<p><strong>Vì sao làm bước này:</strong> Đọc output hỏng rồi truy ngược ra cơ chế shell là kỹ năng quan trọng nhất khi trực hệ thống và đi thực tập OJT. Bạn cùng nhóm đã đẩy lên <code>scripts/triage-broken.sh</code> dính <strong>bốn lỗi kinh điển của Chương 3</strong>: hai lỗi có dòng <code># TODO</code> chỉ ghi triệu chứng, còn <strong>hai lỗi không hề đánh dấu</strong> để bạn tự phát hiện từ output sai.</p>
<p><strong>Bước 1 — Chạy thử script hỏng trước và đọc kỹ từng dòng output:</strong></p>
<pre><code class="language-bash">bash scripts/triage-broken.sh</code></pre>
<p><strong>Output lỗi quan sát được</strong> (ghi trên macOS arm64, <code>/bin/bash</code> 3.2.57 — lưu ý: trên Ubuntu 24.04 dùng GNU <code>sed</code>, thay vì dòng <code>sed: ork/app-patch.env: No such file or directory</code>, lệnh <code>sed -i</code> sẽ chạy êm và phá dòng cấu hình thành <code>mode=prodmode=devaudit=1</code>!):</p>
<div class="out">=== Bat dau ra soat su co LabFlow v2.1 ===
WARN slow_query=1840ms endpoint=/api/v1/bookings
ERROR prisma=P1001 db_connect_failed
So dong WARN/ERROR trong triage-probe.log:
0
Tong so dong ERROR/FATAL trong labflow-api.log:
0
sed: ork/app-patch.env: No such file or directory
Dong mode sau khi sua:
mode=dev
Top 3 IP goi nhieu nhat:
   1 203.0.113.45 - - [20/Oct/2026:09:04:04 +0000] "GET /api/v1/loans HTTP/1.1" 200 2400
   1 203.0.113.45 - - [20/Oct/2026:09:01:01 +0000] "GET /api/v1/labs HTTP/1.1" 200 5120
   1 203.0.113.45 - - [20/Oct/2026:08:14:06 +0000] "GET /api/v1/loans HTTP/1.1" 200 2400
=== Ket thuc ra soat ===</div>
<p><strong>Bước 2 — Chẩn đoán và sửa đủ bốn lỗi trong <code>scripts/triage-broken.sh</code>:</strong> Mở <code>scripts/triage-broken.sh</code> và sửa trọn 4 chặng lỗi sao cho script chạy đúng trên <strong>cả macOS BSD lẫn Ubuntu GNU</strong>: gom trọn stderr vào <code>work/triage-probe.log</code>, in đúng số dòng <code>ERROR|FATAL</code>, đổi duy nhất dòng đang hiệu lực <code>^mode=dev$</code> sang đúng chuỗi <code>mode=prod&amp;audit=1</code> (không đụng dòng chú thích <code># mode=dev</code> và không để rác <code>.bak</code>), liệt kê đúng Top 3 IP gọi nhiều nhất, và bật <code>set -euo pipefail</code> ở đầu script.</p>
<div class="callout warn"><p><strong>Lưu ý thời điểm thêm <code>set -euo pipefail</code>:</strong> Nếu bạn thêm <code>set -euo pipefail</code> <em>trước</em> khi sửa dòng <code>awk</code> rồi chạy thử <code>bash scripts/triage-broken.sh</code>, script sẽ chết ngay với thông báo <code>$1: unbound variable</code> (khác với output hỏng ở Bước 1). Đó chính là <code>set -u</code> đang bắt hộ bạn một trong bốn lỗi cần sửa: vì chương trình <code>awk</code> bị bọc trong nháy kép, bash tự khai triển biến đối số <code>$1</code> đang rỗng trước khi <code>awk</code> kịp chạy. Nếu muốn thử sửa từng lỗi một trước, hãy thêm dòng <code>set -euo pipefail</code> sau cùng rồi chạy lại để xác nhận script thoát mã <code>0</code>.</p></div>
<p><strong>Bước 3 — Chạy lại script đã sửa kèm 4 phép kiểm độc lập:</strong></p>
<pre><code class="language-bash">bash scripts/triage-broken.sh

echo "--- Kiem chung doc lap 4 tieu chi ---"
echo "1. So dong trong work/triage-probe.log (ca OK + WARN + ERROR):"
wc -l &lt; work/triage-probe.log | tr -d ' '
echo "2. Dong mode= trong work/app-patch.env va kiem dong chu thich con nguyen:"
grep 'mode=' work/app-patch.env
echo "3. Kiem tra bang awk don luot (khop Top 1 IP):"
awk '{c[$1]++} END {for (ip in c) print c[ip], ip}' logs/nginx-access.log | sort -rn | head -1
echo "4. Doi chieu so dong ERROR/FATAL trong logs/labflow-api.log:"
grep -cE "ERROR|FATAL" logs/labflow-api.log</code></pre>
<p><strong>Output mong đợi sau khi sửa</strong> (ghi trên macOS arm64, <code>/bin/bash</code> 3.2.57 — các dòng nhãn <code>echo</code> mô tả không bắt buộc giống từng chữ, và GNU <code>uniq -c</code> đệm 6 dấu cách):</p>
<div class="out">=== Bat dau ra soat su co LabFlow v2.1 ===
So dong WARN/ERROR trong triage-probe.log:
2
Tong so dong ERROR/FATAL trong labflow-api.log:
5
Dong mode sau khi sua:
mode=prod&amp;audit=1
Top 3 IP goi nhieu nhat:
   6 198.51.100.77
   5 203.0.113.45
   3 198.51.100.12
=== Ket thuc ra soat ===
--- Kiem chung doc lap 4 tieu chi ---
1. So dong trong work/triage-probe.log (ca OK + WARN + ERROR):
4
2. Dong mode= trong work/app-patch.env va kiem dong chu thich con nguyen:
# mode=dev (commented sample - must NOT be modified)
mode=prod&amp;audit=1
3. Kiem tra bang awk don luot (khop Top 1 IP):
6 198.51.100.77
4. Doi chieu so dong ERROR/FATAL trong logs/labflow-api.log:
5</div>
<p><strong>Đạt khi:</strong> Chạy <code>bash scripts/triage-broken.sh</code> thoát mã <code>0</code> dưới <code>set -euo pipefail</code> và không có dòng cảnh báo nào thoát ra màn hình, báo <code>2</code> dòng WARN/ERROR trong <code>work/triage-probe.log</code> (phép kiểm 1: tổng <code>4</code> dòng), đặt đúng <code>mode=prod&amp;audit=1</code> trong khi dòng <code># mode=dev …</code> còn nguyên (phép kiểm 2), in Top 3 IP là <code>6 198.51.100.77</code>, <code>5 203.0.113.45</code>, <code>3 198.51.100.12</code> (phép kiểm 3: khớp <code>awk</code> một lượt đọc), và in <code>5</code> dòng <code>ERROR|FATAL</code> (phép kiểm 4: khớp <code>grep -cE "ERROR|FATAL" logs/labflow-api.log</code>).</p>

<div class="callout ok"><p><strong>🐧 Chỉ Linux (Ubuntu 24.04 / WSL2 — phần mở rộng, không chạy trên máy soạn macOS):</strong> Nếu bạn đang dùng Ubuntu hoặc WSL2, hãy chạy thêm các lệnh chỉ có trên Linux/GNU của Chương 3 ngay trong <code>~/lab-lnx-3</code> (trên macOS không có <code>/proc</code>, <code>/bin/bash</code> 3.2 báo lỗi cú pháp với <code>&amp;&gt;&gt;</code>/<code>|&amp;</code>, BSD <code>grep</code> không có <code>-P</code>, BSD <code>xargs</code> không có <code>-d</code>, BSD <code>column</code> không có <code>-o</code>, và thiếu <code>tac</code>):</p>
<pre><code class="language-bash"># 1. Nhin tan mat bang day noi fd cua nhan (Linux /proc/self/fd; tren macOS dung ls -l /dev/fd/)
ls -l /proc/self/fd
ls -l /proc/self/fd &gt; work/fd-out.txt 2&gt;/dev/null; cat work/fd-out.txt
ls -l /proc/self/fd | cat

# 2. Loi tat chi co tu bash 4+ / Ubuntu 24.04 (bao syntax error tren /bin/bash 3.2 cua macOS!)
bash bin/health-probe.sh &amp;&gt;&gt; work/all-append.log
bash bin/health-probe.sh |&amp; grep -cE 'WARN|ERROR'

# 3. GNU grep -P (nhin truoc PCRE), GNU xargs -d, GNU column -o, tac, ripgrep
grep -oP '&#92;d+(?=ms)' logs/labflow-api.log
xargs -d '&#92;n' -n1 echo "FILE:" &lt; lists/report-names.txt
column -t -s, -o ' | ' data/students.csv
tac lists/services.txt
rg -t ts "TODO|FIXME" src/</code></pre>
<p>Để đối chiếu, đây là output Ubuntu 24.04 thật của <code>ls -l /proc/self/fd</code> (trích nguyên văn từ <a href="/courses/linux-bash/learn?lessonSlug=lnx-3-1-dong-chuan-chuyen-huong">Bài 3.1</a>):</p>
<pre><code class="language-text">lrwx------ 1 an an 64 Sep 28 09:22 0 -&gt; /dev/pts/0
lrwx------ 1 an an 64 Sep 28 09:22 1 -&gt; /dev/pts/0
lrwx------ 1 an an 64 Sep 28 09:22 2 -&gt; /dev/pts/0
…
lrwx------ 1 an an 64 Sep 28 09:22 0 -&gt; /dev/pts/0
l-wx------ 1 an an 64 Sep 28 09:22 1 -&gt; /home/an/thu-linux/ch3/out.txt
l-wx------ 1 an an 64 Sep 28 09:22 2 -&gt; /dev/null
…
l-wx------ 1 an an 64 Sep 28 09:22 1 -&gt; pipe:[2972559]</code></pre>
</div>

<h3>⚠️ Lỗi hay gặp</h3>
<div class="callout warn"><p><strong>Đọc sau khi đã tự thử Nhiệm vụ 6:</strong> Các mục dưới đây nêu thẳng nguyên nhân gốc và cách sửa của cả bốn lỗi trong <code>scripts/triage-broken.sh</code> (cũng như các bẫy ở những bước <code>TODO</code> của Nhiệm vụ 1–5). Hãy tự chẩn đoán trước rồi mới quay lại đây đối chiếu.</p></div>
<ol>
<li><strong>Triệu chứng:</strong> File log CI mất sạch cảnh báo / lỗi trình biên dịch dù trên terminal vẫn thấy dòng lỗi.<br><strong>Nguyên nhân:</strong> Viết ngược thứ tự thành <code>cmd 2&gt;&amp;1 &gt; file.log</code>. Shell xử lý chuyển hướng từ trái sang phải: <code>2&gt;&amp;1</code> chĩa fd 2 vào chỗ fd 1 ĐANG trỏ (là terminal), rồi sau đó mới dời fd 1 vào <code>file.log</code>.<br><strong>Cách sửa:</strong> Luôn đặt <code>2&gt;&amp;1</code> ở <em>cuối cùng</em>: <code>cmd &gt; file.log 2&gt;&amp;1</code> (lưu ý: <code>&amp;&gt;</code> có từ bash 3.2 — cú pháp riêng của bash, không phải POSIX <code>sh</code>; chỉ <code>&amp;&gt;&gt;</code> và <code>|&amp;</code> mới cần bash 4+).</li>
<li><strong>Triệu chứng:</strong> Vòng đếm <code>while read</code> chạy thử trong terminal máy Mac in đúng <code>5</code>, nhưng đưa lên VPS Ubuntu lại in <code>0</code>.<br><strong>Nguyên nhân:</strong> Terminal Mac chạy mặc định <code>zsh</code>, vốn chạy khâu cuối của ống trong shell hiện tại; còn <code>bash</code> chạy mọi khâu ống trong một shell con riêng, biến đếm bị huỷ ngay khi shell con thoát.<br><strong>Cách sửa:</strong> Luôn thử script bằng <code>bash script.sh</code> và rót dữ liệu vào vòng lặp bằng chuyển hướng (<code>&lt; file</code>) hoặc thay thế tiến trình (<code>&lt; &lt;(lệnh)</code>) thay vì ống dẫn.</li>
<li><strong>Triệu chứng:</strong> <code>sed -i 's/a/b&amp;c/' file</code> báo lỗi lạ <code>No such file or directory</code> trên Mac, hoặc ghi ra <code>bac</code> (nhân đôi đoạn khớp) trên Linux, hoặc sửa xong mà container Docker bind-mount vẫn đọc nội dung cũ.<br><strong>Nguyên nhân:</strong> Ba cái bẫy chồng lên nhau: BSD <code>sed -i</code> bắt buộc có hậu tố sao lưu; dấu <code>&amp;</code> không thoát trong phần thay thế biến thành toàn bộ chuỗi vừa khớp; và <code>sed -i</code> thực chất tạo file tạm mới rồi đổi tên đè lên (đổi sang inode mới, khiến bind-mount 1 file đơn hoặc hard link vẫn bám inode cũ).<br><strong>Cách sửa:</strong> Dùng dạng di động <code>sed -i.bak</code> (rồi xoá <code>.bak</code> sau khi kiểm) hoặc <code>perl -pi -e</code>, luôn thoát <code>&#92;&amp;</code>, và khi gặp bind-mount 1 file đơn hãy ghi đè dữ liệu tại chỗ bằng <code>sed … f &gt; f.tmp &amp;&amp; cat f.tmp &gt; f</code>.</li>
<li><strong>Triệu chứng:</strong> <code>awk "{print $1}" access.log | uniq -c</code> in ra nguyên cả dòng log với số đếm toàn <code>1</code>.<br><strong>Nguyên nhân:</strong> Nháy kép làm bash khai triển <code>$1</code> (đang rỗng) trước khi <code>awk</code> chạy, biến lệnh thành <code>{print }</code> (in nguyên dòng); và <code>uniq -c</code> chỉ gộp các dòng trùng <em>nằm kề nhau</em>.<br><strong>Cách sửa:</strong> Luôn bọc chương trình <code>awk</code> trong <strong>nháy đơn</strong>, đưa biến shell vào chỉ bằng <code>-v bien="$gia_tri"</code>, và luôn chạy <code>LC_ALL=C sort</code> trước <code>uniq</code> (hoặc cộng dồn thẳng bằng mảng liên kết của <code>awk</code>).</li>
<li><strong>Triệu chứng:</strong> Script bật <code>set -e</code> tự chết ngang ở <code>diff -q a b</code>, hoặc lệnh <code>grep -q</code> gặp file log đã bị xoay vòng biến mất nhưng bị hiểu nhầm thành "không có lỗi".<br><strong>Nguyên nhân:</strong> Cả <code>grep</code> lẫn <code>diff</code> đều trả mã thoát 3 mức: <code>0</code> (khớp / giống hệt), <code>1</code> (không khớp / hai file khác nhau — <em>không phải lỗi</em>), và <code>2</code> (lỗi thật như thiếu file).<br><strong>Cách sửa:</strong> Đặt <code>diff -q</code> trong <code>if diff -q …</code> hoặc thêm <code>|| true</code> khi khác biệt là điều bình thường, và tách riêng kiểm tra mã <code>2</code> cho <code>grep -q</code> trong các script kiểm tra sức khoẻ.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chạy <code>sort file &gt; file</code> hay <code>sed 's/a/b/' file &gt; file</code> làm mất sạch dữ liệu ngay lập tức.</strong> Vì shell dựng chuyển hướng <em>trước khi</em> chạy lệnh, dấu <code>&gt; file</code> cắt trắng file về 0 byte trước khi <code>sort</code> hay <code>sed</code> kịp đọc byte đầu tiên. Không bao giờ vừa đọc vừa ghi cùng một đường dẫn bằng <code>&gt;</code>; hãy dùng <code>sort -o file file</code>, file tạm kèm <code>&amp;&amp; mv</code>, hoặc <code>sed -i.bak</code>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Gõ <code>sudo echo "10.0.0.5 db" &gt;&gt; /etc/hosts</code> hoặc viết <code>$</code> trước <code>&#92;|</code> trong BSD BRE <code>grep</code>.</strong> <code>sudo</code> chỉ nâng quyền cho <code>echo</code> chứ không nâng quyền cho dấu <code>&gt;&gt;</code> của shell, nên vẫn thất bại với <code>Permission denied</code> — phải viết <code>echo … | sudo tee -a /etc/hosts</code>. Tương tự, trên BSD <code>grep</code> của Mac, lệnh <code>grep -v '/health$&#92;|/metrics$'</code> coi dấu <code>$</code> đầu là ký tự đô-la thường và âm thầm làm lọt <code>/health</code> — luôn viết <code>grep -vE '/health$|/metrics$'</code>.</p></div>

<h3>💡 Gợi ý</h3>
<details><summary>Gợi ý 1 — Câu hỏi định hướng cho Nhiệm vụ 1–6 (chưa lộ đáp án)</summary>
<p>Trước khi tra cứu cờ lệnh, hãy tự hỏi đúng bốn câu hỏi chẩn đoán này cho từng bước <code>TODO</code> bị vướng hoặc từng dòng output sai của <code>scripts/triage-broken.sh</code>:</p>
<ol>
<li><strong>Ai xử lý ký tự hay toán tử này trước — shell hay chính lệnh đó?</strong> (Hãy để ý thứ tự toán tử, cách bọc nháy, ký tự đặc biệt trong phần thay thế và cách tách tham số theo khoảng trắng.)</li>
<li><strong>Dữ liệu thực sự đang đi trên luồng nào?</strong> (Những dòng bạn cần đang chảy vào file, chảy sang lệnh kế tiếp, hay thoát thẳng ra màn hình?)</li>
<li><strong>Mỗi chặng có đang nhận đúng phạm vi biến và điều kiện đầu vào mà nó đòi hỏi không?</strong> (Kiểm tra xem biến đếm có được cập nhật trong cùng tiến trình in nó ra không, và bộ lọc kế tiếp giả định gì về dữ liệu đầu vào.)</li>
<li><strong>Cờ hay cú pháp này có hành xử giống nhau trên cả macOS BSD lẫn Ubuntu GNU không?</strong> (Hãy đọc chậm từng dòng output hỏng của <code>triage-broken.sh</code> — hai lỗi không hề gắn nhãn <code>TODO</code> đều cho ra kết quả sai rành rành.)</li>
</ol>
</details>
<details><summary>Gợi ý 2 — Định vị từng TODO của Nhiệm vụ 1–5 và 4 lỗi trong scripts/triage-broken.sh</summary>
<p><strong>Các bước <code>TODO</code> ở Nhiệm vụ 1–5:</strong></p>
<ul>
<li><strong>TODO 1A &amp; 1B (Nhiệm vụ 1):</strong> Với 1A, trỏ fd 1 vào <code>work/ci-ok.log</code> <em>trước</em> rồi mới nhân bản fd 2 sang fd 1. Với 1B, gộp stderr vào stdout <em>trước</em> dấu <code>|</code> đầu tiên, nối sang <code>tee -a work/live-run.log</code> rồi nối tiếp sang <code>grep -cE 'WARN|ERROR'</code>.</li>
<li><strong>TODO 2A &amp; 2B (Nhiệm vụ 2):</strong> Với 2A, rót dữ liệu vào vòng <code>while read -r _</code> từ bên phải bằng thay thế tiến trình <code>&lt; &lt;(…)</code> thay vì nối ống vào <code>while</code>. Với 2B, đổi ký tự xuống dòng sang byte NUL bằng <code>tr '&#92;n' '&#92;0'</code> rồi bảo <code>xargs</code> chỉ tách theo byte NUL bằng cờ <code>-0</code>.</li>
<li><strong>TODO 3A &amp; 3B (Nhiệm vụ 3):</strong> Với 3A, ghép <code>-rnE</code> cùng <code>--include="*.ts"</code> và hai cờ <code>--exclude-dir=…</code>. Với 3B, ghép <code>-F</code> (chuỗi nguyên văn để dấu chấm không thành ký tự bất kỳ), <code>-x</code> (khớp nguyên dòng) và <code>-f</code> (đọc mẫu từ <code>lists/blocked-ips.txt</code>).</li>
<li><strong>TODO 4A &amp; 4B (Nhiệm vụ 4):</strong> Với 4A, xoá byte CR bằng <code>tr -d '&#92;r'</code> kèm chuyển hướng đầu vào/ra. Với 4B, nhớ <code>comm</code> đòi cả hai đầu vào đã sắp theo cùng locale (<code>LC_ALL=C sort</code>): ẩn cột 2 và 3 (<code>-23</code>) cho gói thiếu, ẩn cột 1 và 3 (<code>-13</code>) cho gói thừa, rồi nối dòng bằng <code>paste -sd, -</code> (BSD bắt buộc có dấu <code>-</code> ở cuối).</li>
<li><strong>TODO 5A &amp; 5B (Nhiệm vụ 5):</strong> Với 5A, dùng <code>sed -i.bak2 -E</code> với ba nhóm bắt giữ <code>([0-9]{4})-([0-9]{2})-([0-9]{2})</code> đảo thành <code>&#92;3/&#92;2/&#92;1</code>, và giới hạn lệnh <code>s/^timeout=30$/timeout=60/</code> trong khoảng địa chỉ <code>/^&#92;[upstream&#92;]/,/^&#92;[&#92;/upstream&#92;]/</code>. Với 5B, trong <code>awk</code> dùng điều kiện <code>NR==FNR</code> để nạp <code>owner[$1] = $2; next</code> từ file đầu, đếm <code>err[$1]++</code> khi <code>$9 &gt;= 400</code> ở file thứ hai, rồi in trong khối <code>END</code>.</li>
</ul>
<p><strong>Nhiệm vụ 6 — khoanh đúng 4 lỗi trong <code>scripts/triage-broken.sh</code>:</strong></p>
<ul>
<li><strong>Lỗi 1 (TODO 1):</strong> Nhìn thứ tự hai phép chuyển hướng trên dòng chạy <code>health-probe.sh</code> — fd 2 bị sao chép địa chỉ <em>trước khi</em> fd 1 được trỏ vào file log.</li>
<li><strong>Lỗi 2 (chưa gắn nhãn):</strong> Nhìn cách <code>grep … | while read</code> tăng biến <code>err_count</code>. Trong bash, vế phải của <code>|</code> chạy trong shell con nên mọi thay đổi biến biến mất khi vòng lặp kết thúc. Hãy rót dữ liệu vào từ bên phải vòng lặp thay vì dùng ống dẫn.</li>
<li><strong>Lỗi 3 (TODO 2):</strong> Soi kỹ lệnh <code>sed</code> ở ba điểm: (a) sửa tại chỗ thế nào để chạy được trên cả BSD Mac lẫn GNU Linux? (b) ký tự <code>&amp;</code> đứng trần trong phần thay thế của <code>s///</code> có nghĩa đặc biệt gì? (c) làm sao chặn <code>s/mode=dev/.../</code> không sửa nhầm dòng chú thích <code># mode=dev</code>?</li>
<li><strong>Lỗi 4 (chưa gắn nhãn):</strong> Soi dấu nháy bọc quanh chương trình <code>awk</code> (bash đã nuốt mất <code>$1</code> trước khi <code>awk</code> kịp nhìn thấy — đó cũng là lý do bật <code>set -u</code> sẽ báo <code>$1: unbound variable</code>!), và xem giữa <code>awk</code> với <code>uniq -c</code> đang thiếu khâu bắt buộc nào.</li>
</ul>
</details>
<details><summary>Gợi ý 3 — Khung lệnh di động gần sát lời giải cho Nhiệm vụ 1–5 và Nhiệm vụ 6</summary>
<p><strong>Khung lệnh cho các <code>TODO</code> Nhiệm vụ 1–5:</strong></p>
<pre><code class="language-bash"># TODO 1A / 1B:
bash bin/health-probe.sh &gt; work/ci-ok.log 2&gt;&amp;1
bash bin/health-probe.sh 2&gt;&amp;1 | tee -a work/live-run.log | grep -cE '...'

# TODO 2A / 2B:
while read -r _; do err_count=$((err_count + 1)); done &lt; &lt;(grep -E '...' logs/labflow-api.log)
tr '&#92;n' '&#92;0' &lt; lists/report-names.txt | xargs -0 -n1 echo "FILE:"

# TODO 3A / 3B:
grep -rnE --include="*.ts" --exclude-dir=node_modules --exclude-dir=.git "TODO|FIXME" src/ | LC_ALL=C sort
grep -Fxf lists/blocked-ips.txt lists/seen-ips.txt

# TODO 4A / 4B:
tr -d '&#92;r' &lt; scripts/crlf-helper.sh &gt; work/lf-helper.sh
comm -23 &lt;(LC_ALL=C sort lists/required.txt) &lt;(LC_ALL=C sort lists/installed.txt)
comm -23 &lt;(LC_ALL=C sort lists/required.txt) &lt;(LC_ALL=C sort lists/installed.txt) | paste -sd, -

# TODO 5A / 5B:
sed -i.bak2 -E 's|^release_date=([0-9]{4})-([0-9]{2})-([0-9]{2})$|release_date=&#92;3/&#92;2/&#92;1|' work/labflow-edited.conf
sed -i.bak3 '/^&#92;[upstream&#92;]/,/^&#92;[&#92;/upstream&#92;]/s/^timeout=30$/timeout=60/' work/labflow-edited.conf
awk 'NR==FNR { owner[$1]=$2; next } $9 &gt;= 400 { err[$1]++ } END { ... }' lists/ip-owners.txt logs/nginx-access.log | sort -k3,3nr -k1,1</code></pre>
<p><strong>Nhiệm vụ 6 — cú pháp di động cho 4 lỗi:</strong></p>
<pre><code class="language-bash"># 1. Dat 2&gt;&amp;1 o CUOI:
bash bin/health-probe.sh &gt; work/triage-probe.log 2&gt;&amp;1

# 2. Tranh shell con bang thay the tien trinh:
err_count=0
while read -r _; do
  err_count=$((err_count + 1))
done &lt; &lt;(grep -E "ERROR|FATAL" logs/labflow-api.log)

# 3. Dang di dong -i.bak + neo ^...$ + thoat &#92;&amp;:
sed -i.bak 's/^mode=dev$/mode=prod&#92;&amp;audit=1/' work/app-patch.env
rm -f work/app-patch.env.bak

# 4. Nhay don cho awk + LC_ALL=C sort TRUOC uniq -c:
awk '{print $1}' logs/nginx-access.log | LC_ALL=C sort | uniq -c | sort -rn | head -3</code></pre>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<table>
<thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr></thead>
<tbody>
<tr><td>Nhiệm vụ 1 — Dòng chuẩn, thứ tự <code>2&gt;&amp;1</code>, <code>tee</code>, <code>noclobber</code>, heredoc &amp; fd 3</td><td>1.5</td><td><code>work/services-safe.txt</code> xếp đúng 5 dòng, <code>ci-ok.log</code> = 4 vs <code>ci-miss.log</code> = 2, <code>noclobber</code> chặn ghi đè, <code>tpl-literal.env</code> giữ <code>$PORT</code>, <code>audit-fd3.log</code> có 2 dòng.</td></tr>
<tr><td>Nhiệm vụ 2 — Ống dẫn, <code>SIGPIPE</code>, <code>pipefail</code>, thoát bẫy shell con, <code>&lt;(…)</code> &amp; <code>xargs -0</code></td><td>1.5</td><td><code>PIPESTATUS</code> = <code>141 0</code>, <code>pipefail</code> bắt mã <code>2</code>, <code>&lt; &lt;(grep …)</code> in <code>5</code>, <code>tr '&#92;n' '&#92;0' | xargs -0</code> giữ nguyên <code>Bien ban su co.log</code> trên 1 dòng.</td></tr>
<tr><td>Nhiệm vụ 3 — Phương ngữ <code>grep</code>, ngữ cảnh, loại thư mục, <code>-Fxf</code> &amp; mã thoát</td><td>1.5</td><td><code>grep -F</code> bỏ qua <code>10x0y1z5</code>, <code>-ciE</code> = 6, tìm trong <code>src/</code> ra 2 dòng (không dính <code>node_modules</code>), <code>-Fxf</code> ra 2 IP, <code>-q</code> trả 0/1/2, <code>-vE</code> in đúng <code>/api/v1/labs</code>.</td></tr>
<tr><td>Nhiệm vụ 4 — Công cụ nhỏ, chữa CRLF, <code>comm</code>/<code>join</code>/<code>paste</code> &amp; <code>diff</code>/<code>patch</code>/<code>cmp</code></td><td>1.5</td><td><code>sort -h</code>/<code>-V</code> chuẩn, <code>uniq -d</code> bắt <code>BK-1003</code>, <code>work/lf-helper.sh</code> chạy sạch, <code>comm -23</code> ra 3 gói thiếu, <code>join -a1</code> giữ <code>SE1804</code>, <code>cmp -s</code> thoát <code>0</code>.</td></tr>
<tr><td>Nhiệm vụ 5 — Vá cấu hình di động bằng <code>sed</code> &amp; báo cáo một lượt bằng <code>awk</code> POSIX</td><td>2</td><td><code>labflow-edited.conf</code> nâng cả 2 URL lên <code>https://</code>, <code>20/10/2026</code>, <code>timeout=60</code> + <code>keepalive=32</code> chỉ trong <code>[upstream]</code>; toàn bộ số liệu báo cáo, băng thông, theo giờ và <code>NR==FNR</code> của <code>awk</code> khớp.</td></tr>
<tr><td>Nhiệm vụ 6 — Sửa trọn 4 lỗi trong <code>scripts/triage-broken.sh</code> chạy di động</td><td>2</td><td>Script thoát <code>0</code> dưới <code>set -euo pipefail</code>, báo <code>2</code> WARN/ERROR, <code>5</code> lỗi API, <code>mode=prod&amp;audit=1</code> (chú thích còn nguyên), và Top 3 IP dẫn đầu bằng <code>6 198.51.100.77</code>, qua đủ 4 phép kiểm độc lập (<code>shellcheck</code> là tuỳ chọn, không tính điểm; công cụ học ở chương sau).</td></tr>
<tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td>Mức đạt: ≥ 8/10 và đã sửa xanh sạch đủ 4 lỗi ở Nhiệm vụ 6.</td></tr>
</tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
<p><strong>1. Toàn bộ lệnh lời giải cho các bước <code>TODO</code> ở Nhiệm vụ 1–5:</strong></p>
<pre><code class="language-bash"># === TODO Nhiem vu 1 ===
# TODO 1A — bat CA stdout lan stderr vao work/ci-ok.log (2&gt;&amp;1 o cuoi)
bash bin/health-probe.sh &gt; work/ci-ok.log 2&gt;&amp;1
# TODO 1B — gop stderr vao ong, luu bang tee -a, dem WARN|ERROR
bash bin/health-probe.sh 2&gt;&amp;1 | tee -a work/live-run.log | grep -cE 'WARN|ERROR'

# === TODO Nhiem vu 2 ===
# TODO 2A — dem dong ERROR|FATAL khong mat bien err_count trong shell con
err_count=0
while read -r _; do
  err_count=$((err_count + 1))
done &lt; &lt;(grep -E 'ERROR|FATAL' logs/labflow-api.log)
# TODO 2B — xargs -0 tach theo byte NUL (an toan cho "Bien ban su co.log")
tr '&#92;n' '&#92;0' &lt; lists/report-names.txt | xargs -0 -n1 echo "FILE:"
tr '&#92;n' '&#92;0' &lt; lists/report-names.txt | xargs -0 -I{} echo "mv '{}' 'archive/{}'"

# === TODO Nhiem vu 3 ===
# TODO 3A — tim TODO|FIXME chi trong *.ts thuoc src/, bo qua node_modules va .git
grep -rnE --include="*.ts" --exclude-dir=node_modules --exclude-dir=.git "TODO|FIXME" src/ | LC_ALL=C sort
# TODO 3B — giao tap hop nguyen dong, nguyen van giua IP chan va IP thay
grep -Fxf lists/blocked-ips.txt lists/seen-ips.txt

# === TODO Nhiem vu 4 ===
# TODO 4A — xoa byte CR cua Windows
tr -d '&#92;r' &lt; scripts/crlf-helper.sh &gt; work/lf-helper.sh
# TODO 4B — goi con thieu, goi thua, va don thanh 1 dong phan cach dau phay
comm -23 &lt;(LC_ALL=C sort lists/required.txt) &lt;(LC_ALL=C sort lists/installed.txt)
comm -13 &lt;(LC_ALL=C sort lists/required.txt) &lt;(LC_ALL=C sort lists/installed.txt)
comm -23 &lt;(LC_ALL=C sort lists/required.txt) &lt;(LC_ALL=C sort lists/installed.txt) | paste -sd, -

# === TODO Nhiem vu 5 ===
# TODO 5A — dao ngay bang nhom bat giu + doi timeout chi trong [upstream]
sed -i.bak2 -E 's|^release_date=([0-9]{4})-([0-9]{2})-([0-9]{2})$|release_date=&#92;3/&#92;2/&#92;1|' work/labflow-edited.conf
sed -i.bak3 '/^&#92;[upstream&#92;]/,/^&#92;[&#92;/upstream&#92;]/s/^timeout=30$/timeout=60/' work/labflow-edited.conf
# TODO 5B — tra cuu hai file bang awk POSIX (NR==FNR)
awk '
  NR==FNR { owner[$1] = $2; next }
  $9 &gt;= 400 { err[$1]++ }
  END {
    for (ip in err) {
      lbl = (ip in owner) ? owner[ip] : "unknown"
      printf "%-15s %-16s %d errors&#92;n", ip, lbl, err[ip]
    }
  }
' lists/ip-owners.txt logs/nginx-access.log | sort -k3,3nr -k1,1</code></pre>

<p><strong>2. Toàn bộ script đã sửa cho Nhiệm vụ 6 (<code>scripts/triage-broken.sh</code> — chạy y hệt trên cả <code>/bin/bash</code> 3.2 macOS lẫn <code>bash</code> 5.2 Ubuntu):</strong></p>
<pre><code class="language-bash">#!/bin/bash
# Ban DA SUA cua scripts/triage-broken.sh — Lab Chuong 3
# Chay portable tren ca macOS (/bin/bash 3.2, BSD) lan Ubuntu 24.04 (bash 5.2, GNU)

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" &amp;&amp; pwd)"
LAB_DIR="$(cd "$SCRIPT_DIR/.." &amp;&amp; pwd)"
cd "$LAB_DIR" || exit 1

echo "=== Bat dau ra soat su co LabFlow v2.1 ==="

# 1. Dat 2&gt;&amp;1 o CUOI de bat ca stdout lan stderr vao work/triage-probe.log
bash bin/health-probe.sh &gt; work/triage-probe.log 2&gt;&amp;1
echo "So dong WARN/ERROR trong triage-probe.log:"
grep -cE 'WARN|ERROR' work/triage-probe.log

# 2. Dung thay the tien trinh &lt; &lt;(...) thay vi ong dan | while de bien khong bi mat trong shell con
err_count=0
while read -r _; do
  err_count=$((err_count + 1))
done &lt; &lt;(grep -E "ERROR|FATAL" logs/labflow-api.log)
echo "Tong so dong ERROR/FATAL trong labflow-api.log:"
echo "$err_count"

# 3. Dung sed -i.bak (di dong GNU &amp; BSD) va thoat &#92;&amp; trong phan thay the, neo dau dong ^mode=
cp config/labflow.conf work/app-patch.env
sed -i.bak 's/^mode=dev$/mode=prod&#92;&amp;audit=1/' work/app-patch.env
rm -f work/app-patch.env.bak
echo "Dong mode sau khi sua:"
grep '^mode=' work/app-patch.env

# 4. Boc chuong trinh awk trong nhay DON va sap xep bang sort TRUOC uniq -c
echo "Top 3 IP goi nhieu nhat:"
awk '{print $1}' logs/nginx-access.log | LC_ALL=C sort | uniq -c | sort -rn | head -3

echo "=== Ket thuc ra soat ==="</code></pre>

<p><strong>Vì sao từng quyết định là bắt buộc:</strong></p>
<ul>
<li><code>set -euo pipefail</code> chặn script điều tra ngay khoảnh khắc bất kỳ lệnh hay khâu đầu nào của chuỗi ống thất bại, tránh in ra những con số 0 giả tạo.</li>
<li><code>&gt; work/triage-probe.log 2&gt;&amp;1</code> trỏ fd 1 vào file log trước rồi mới sao chép địa chỉ đó cho fd 2, hứng trọn cả dòng <code>OK</code> lẫn <code>WARN</code>/<code>ERROR</code> theo chuẩn POSIX (lưu ý: <code>&amp;&gt;</code> có từ bash 3.2 nhưng là cú pháp riêng của bash, không phải POSIX <code>sh</code>; chỉ <code>&amp;&gt;&gt;</code> và <code>|&amp;</code> mới cần bash 4+).</li>
<li><code>while read -r _; do … done &lt; &lt;(grep -E "ERROR|FATAL" logs/labflow-api.log)</code> chạy vòng <code>while</code> ngay trong shell hiện tại nên biến <code>err_count</code> giữ được giá trị thật trên cả bash 3.2 lẫn bash 5.2.</li>
<li><code>sed -i.bak 's/^mode=dev$/mode=prod&#92;&amp;audit=1/'</code> giải quyết đồng thời ba bẫy: <code>-i.bak</code> chạy được ở cả BSD lẫn GNU <code>sed</code>; neo <code>^…$</code> bảo vệ dòng chú thích <code># mode=dev</code> không bị sửa nhầm; và <code>&#92;&amp;</code> chèn đúng ký tự <code>&amp;</code> thay vì chèn lại chữ <code>mode=dev</code>.</li>
<li><code>awk '{print $1}' logs/nginx-access.log | LC_ALL=C sort | uniq -c | sort -rn | head -3</code> bảo vệ <code>$1</code> bằng nháy đơn và đảm bảo các IP trùng nằm kề nhau theo thứ tự byte nhất quán trước khi đưa vào <code>uniq -c</code>.</li>
</ul>

<p><strong>3. Output đã kiểm chứng từ lần chạy script sửa xong kèm đủ 4 phép kiểm độc lập (Nhiệm vụ 6) và báo cáo <code>sed</code> + <code>awk</code> (Nhiệm vụ 5):</strong></p>
<div class="out">=== Bat dau ra soat su co LabFlow v2.1 ===
So dong WARN/ERROR trong triage-probe.log:
2
Tong so dong ERROR/FATAL trong labflow-api.log:
5
Dong mode sau khi sua:
mode=prod&amp;audit=1
Top 3 IP goi nhieu nhat:
   6 198.51.100.77
   5 203.0.113.45
   3 198.51.100.12
=== Ket thuc ra soat ===
--- Kiem chung doc lap 4 tieu chi ---
1. So dong trong work/triage-probe.log (ca OK + WARN + ERROR):
4
2. Dong mode= trong work/app-patch.env va kiem dong chu thich con nguyen:
# mode=dev (commented sample - must NOT be modified)
mode=prod&amp;audit=1
3. Kiem tra bang awk don luot (khop Top 1 IP):
6 198.51.100.77
4. Doi chieu so dong ERROR/FATAL trong logs/labflow-api.log:
5
…
=== PHAN A: sed ===
--- 1. Boc chu thich va dong trong (dung [[:space:]] di dong) ---
API_URL=http://staging.labflow.local/api
BACKUP_URL=http://staging.labflow.local/api http://backup.labflow.local/api
mode=dev
release_date=2026-10-20
[upstream]
timeout=30
retries=1
[/upstream]
[worker]
timeout=30
retries=1
[/worker]
--- 2. Doi dau phan cach | cho URL, them g va nhom bat giu ngay ---
Chay thu (-n ...p) nang http:// len https:// (co g):
API_URL=https://staging.labflow.local/api
BACKUP_URL=https://staging.labflow.local/api https://backup.labflow.local/api
Ap dung sua tai cho di dong (-i.bak) va doi dinh dang ngay + tang timeout trong [upstream]:
sed -i.bak da tao inode moi (khac inode ban dau)
Ket qua work/labflow-edited.conf sau khi bo chu thich:
API_URL=https://staging.labflow.local/api
BACKUP_URL=https://staging.labflow.local/api https://backup.labflow.local/api
mode=dev
release_date=20/10/2026
[upstream]
keepalive=32
timeout=60
retries=1
[/upstream]
[worker]
timeout=30
retries=1
[/worker]
--- 3. Thoat ky tu &amp; trong phan thay the va thoat som q ---
mode=prod&amp;audit=1
Doc dung dong 1..3 cua labflow-api.log roi dung ngay (3q):
2026-10-20 08:14:01 INFO  server listening on :4000
2026-10-20 08:14:05 INFO  handling POST /api/v1/bookings
2026-10-20 08:14:05 ERROR PrismaClientInitializationError: Can not reach database server
=== PHAN B: awk (POSIX - chay nhu nhau tren BSD awk, mawk va gawk) ===
--- 4. Tong quan nginx-access.log trong 1 luot doc (BEGIN/END + +0) ---
requests=16 err_4xx_5xx=7 err_5xx=4 err_rate=43.8% total_bytes=31707
--- 5. Bang thong (byte) theo tung IP (mang lien ket + printf + sort) ---
203.0.113.45      5 req   20160 bytes
198.51.100.12     3 req   10272 bytes
198.51.100.77     6 req    1115 bytes
192.0.2.19        2 req     160 bytes
--- 6. So request theo gio bang -F'[:[]' ---
gio 08: 9 req
gio 09: 7 req
--- 7. Endpoint khong trung giu thu tu (!seen) va truyen bien bang -v ---
/api/v1/labs
/api/v1/bookings
/api/v1/auth/me
/api/v1/loans
/api/v1/gifs
/health
/api/v1/admin
So request co phan hoi &gt;= 4000 bytes:
5
--- 8. Tra cuu hai file bang NR==FNR (gan nhan chu IP vao bao cao loi &gt;=400) ---
198.51.100.77   scanner-bot      6 errors
192.0.2.19      qa-staging       1 errors</div>
</details>

<h3>🚀 Thử thách thêm</h3>
<ol>
<li><strong>Ước lượng độ trễ phân vị p95 từ <code>logs/labflow-api.log</code> trong một chuỗi ống:</strong> Rút mọi giá trị mili-giây (<code>1840ms</code>, <code>42ms</code>, <code>620ms</code>, <code>5ms</code>), bỏ chữ <code>ms</code> bằng <code>sed</code>, xếp tăng dần theo số bằng <code>sort -n</code>, rồi dùng <code>awk</code> POSIX in ra số mẫu, giá trị nhỏ nhất và p95 (chỉ số gần nhất <code>ceil(0.95 * n)</code>) — nối thẳng sang bài <a href="/courses/deploy-vps/learn?lessonSlug=deploy-9-2-trung-binh">Deploy lên VPS 9.2 — Trung bình cũng NÓI DỐI</a>. <em>Đạt khi:</em> chuỗi ống in <code>n=4</code>, <code>min=5</code> và <code>p95=1840</code> không cần tạo file tạm.</li>
<li><strong>Đo trực tiếp cái bẫy đệm theo khối (block buffering) trong 6 giây:</strong> Chạy <code>t0=$SECONDS; (echo "ERROR 1"; sleep 3; echo "ERROR 2") | grep ERROR | while read -r l; do echo "giay $((SECONDS-t0)): $l"; done</code>, rồi lặp lại có thêm <code>--line-buffered</code> cho <code>grep</code>. <em>Đạt khi:</em> lần đầu cả hai dòng cùng đổ ra ở giây thứ <code>3</code> (bị giữ trong bộ đệm của grep), còn lần sau <code>ERROR 1</code> ra ngay ở giây <code>0</code> và <code>ERROR 2</code> ra ở giây <code>3</code>.</li>
<li><strong>Giữ nguyên inode khi sửa file bind-mount đơn cho Docker:</strong> Tạo <code>cp config/labflow.conf work/bind-orig.conf</code> và một liên kết cứng <code>ln work/bind-orig.conf work/bind-view.conf</code> (mô phỏng container đang giữ inode cũ), rồi xem số inode chung bằng <code>ls -li work/bind-*.conf</code>. Sửa <code>work/bind-orig.conf</code> bằng <code>sed -i.bak 's/^mode=dev$/mode=prod/' work/bind-orig.conf</code> rồi kiểm tra bằng <code>ls -li work/bind-*.conf</code> để thấy hai file đã tách sang hai inode <em>khác nhau</em> và <code>work/bind-view.conf</code> vẫn giữ nguyên giá trị <em>cũ</em>. Tiếp theo, dựng lại cặp file chung inode (chỉ dùng <code>cp</code> sẽ không nối lại liên kết cứng đã tách): <code>rm -f work/bind-orig.conf work/bind-view.conf work/bind-orig.conf.bak; cp config/labflow.conf work/bind-orig.conf; ln work/bind-orig.conf work/bind-view.conf</code>, đối chiếu số inode trùng nhau bằng <code>ls -li work/bind-*.conf</code>, rồi sửa tại chỗ bằng <code>sed 's/^mode=dev$/mode=prod/' work/bind-orig.conf &gt; work/bind.tmp &amp;&amp; cat work/bind.tmp &gt; work/bind-orig.conf</code> và chạy lại <code>ls -li work/bind-*.conf</code>. <em>Đạt khi:</em> <code>work/bind-view.conf</code> đổi ngay sang <code>mode=prod</code> và <code>ls -li work/bind-*.conf</code> cho thấy cả hai file vẫn dùng chung đúng một số inode.</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p>Khi đi thực tập OJT tại FPT Software hoặc làm backend/DevOps, bạn sẽ thường xuyên SSH vào máy chủ staging/production để điều tra sự cố lúc không có bảng tính hay giao diện đồ hoạ. Toàn bộ bộ kỹ năng hôm nay — bắt đúng log CI, dựng ống dẫn không nuốt lỗi, săn dấu vết bằng <code>grep</code>, xử lý file CRLF từ đồng đội Windows, kiểm chứng bản vá <code>diff</code>/<code>patch</code>, sửa cấu hình bằng <code>sed</code> và tổng hợp log bằng <code>awk</code> — xuất hiện thẳng trong việc hằng ngày lẫn vòng phỏng vấn kỹ thuật.</p>
<p><strong>Câu hỏi phỏng vấn hay gặp (kèm trả lời mẫu ngắn):</strong></p>
<ol>
<li><strong>"<code>cmd &gt; app.log 2&gt;&amp;1</code> khác gì <code>cmd 2&gt;&amp;1 &gt; app.log</code>, và vì sao <code>sudo echo x &gt;&gt; /etc/hosts</code> thất bại?"</strong><br><em>Trả lời mẫu:</em> Shell xử lý chuyển hướng từ trái sang phải trước khi chạy lệnh. <code>&gt; app.log 2&gt;&amp;1</code> trỏ fd 1 vào <code>app.log</code> trước rồi mới chép địa chỉ đó sang fd 2 (cả hai cùng vào file); đảo ngược lại làm fd 2 trỏ vào terminal trước khi fd 1 dời sang file, nên lỗi thoát ra ngoài. Còn <code>sudo echo x &gt;&gt; /etc/hosts</code> hỏng vì <code>sudo</code> nâng quyền cho <code>echo</code>, nhưng chính shell thường mới là bên mở file cho <code>&gt;&gt;</code>; sửa chuẩn bằng <code>echo x | sudo tee -a /etc/hosts</code>.</li>
<li><strong>"Vì sao chuỗi ống có thể trả mã <code>0</code> dù khâu đầu hỏng, và vì sao <code>cat f | while read …</code> làm mất biến đếm trong bash?"</strong><br><em>Trả lời mẫu:</em> Mặc định mã thoát của chuỗi ống chỉ là mã thoát của khâu cuối; bật <code>set -o pipefail</code> (hoặc đọc ngay <code>&#36;{PIPESTATUS[@]}</code>) để bắt khâu đầu hỏng. Trong bash, mỗi khâu ống chạy ở một shell con riêng nên biến sửa trong <code>| while read</code> bị huỷ khi shell con thoát (trong khi <code>zsh</code> trên Mac chạy khâu cuối ở shell hiện tại nên giấu lỗi tới tận khi deploy). Sửa bằng cách rót đầu vào qua <code>&lt; file</code> hoặc <code>&lt; &lt;(lệnh)</code>.</li>
<li><strong>"Khi nào nên thay <code>awk '{print $1}' | sort | uniq -c</code> bằng <code>awk</code> thuần, và vì sao <code>sed -i</code> có thể không tác dụng lên container Docker?"</strong><br><em>Trả lời mẫu:</em> <code>sort | uniq -c</code> phải sắp xếp toàn bộ dữ liệu (dễ tràn ra đĩa với log vài GB — bài 3.6 đo trên log 2,1 GB mất 41 giây so với 9 giây của <code>awk</code>), còn mảng liên kết của <code>awk</code> chỉ lưu bảng băm các khoá khác nhau trong một lượt đọc. <code>sed -i</code> tạo file tạm mới rồi đổi tên đè lên, sinh inode mới; container Docker bind-mount đúng một file đơn vẫn bám inode cũ nên không thấy thay đổi trừ khi ghi đè trực tiếp nội dung vào inode cũ.</li>
</ol>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">File descriptor — fd 0/1/2 (bộ mô tả file)</span><span class="v">Số nguyên nhỏ đại diện luồng đang mở: <code>0</code> = stdin, <code>1</code> = stdout, <code>2</code> = stderr; có thể mở thêm <code>fd 3</code> bằng <code>exec</code>.</span></div>
<div class="kv"><span class="k">SIGPIPE — exit 141 (tín hiệu ống vỡ)</span><span class="v">Tín hiệu số 13 nhân gửi cho tiến trình ghi vào ống không còn ai đọc (mã thoát <code>128 + 13 = 141</code>).</span></div>
<div class="kv"><span class="k">pipefail / PIPESTATUS (bắt lỗi chuỗi ống)</span><span class="v">Tuỳ chọn làm chuỗi ống thất bại nếu bất kỳ khâu nào hỏng; mảng lưu mã thoát của từng khâu.</span></div>
<div class="kv"><span class="k">Process substitution <code>&lt;(lệnh)</code> (thay thế tiến trình)</span><span class="v">Biến stdout của một lệnh thành một tên file ảo (vd <code>/dev/fd/63</code>) để đưa vào <code>diff</code>, <code>comm</code>, <code>join</code>.</span></div>
<div class="kv"><span class="k">BRE / ERE / Fixed <code>-F</code> (phương ngữ khớp mẫu)</span><span class="v">Ba chế độ của <code>grep</code>: regex cơ bản (mặc định), regex mở rộng (<code>-E</code>, nên dùng mặc định) và chuỗi nguyên văn (<code>-F</code>).</span></div>
<div class="kv"><span class="k">CRLF <code>&#92;r&#92;n</code> (kết thúc dòng Windows)</span><span class="v">Cặp ký tự cuối dòng làm vỡ shebang Unix (<code>/bin/bash^M</code>) cho tới khi lọc bỏ bằng <code>tr -d '&#92;r'</code>.</span></div>
<div class="kv"><span class="k">Unified diff &amp; patch (diff hợp nhất &amp; bản vá)</span><span class="v">Định dạng chênh lệch từng dòng (<code>diff -u</code>) để rà soát, áp lại bằng <code>patch</code> và kiểm khớp bằng <code>cmp -s</code>.</span></div>
<div class="kv"><span class="k">Associative array (mảng liên kết trong <code>awk</code>)</span><span class="v">Mảng đánh chỉ số bằng chuỗi tạo ngay lần đầu dùng (<code>count[$1]++</code>) để nhóm, cộng dồn và bỏ trùng (<code>!seen[$0]++</code>) trong một lượt đọc.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Đấu nối luồng có chủ đích: nhớ dấu <code>&gt;</code> cắt trắng file trước khi lệnh chạy (không bao giờ <code>sort f &gt; f</code>), đặt <code>2&gt;&amp;1</code> ở cuối, bọc <code>&lt;&lt;'EOF'</code> khi cần giữ nguyên <code>$</code>, và dùng <code>tee -a</code> khi muốn vừa xem vừa lưu.</li>
<li>Xem ống dẫn là các tiến trình chạy song song: bật <code>set -euo pipefail</code>, lưu <code>PIPESTATUS</code> ngay, tránh bẫy shell con của <code>| while read</code> bằng <code>&lt; &lt;(…)</code>, và luôn dùng <code>tr '&#92;n' '&#92;0' | xargs -0</code> khi tên file có thể chứa dấu cách.</li>
<li>Chọn đúng công cụ văn bản: <code>grep -F</code> cho IP/phiên bản nguyên văn, <code>grep -E</code> cho regex di động, <code>tr</code>/<code>sort -h/-V/-k</code>/<code>uniq -d</code>/<code>comm</code>/<code>join</code>/<code>diff -u</code> để dọn và đối chiếu, <code>sed -i.bak</code> kèm <code>&#92;&amp;</code> để sửa dòng chảy, và <code>awk</code> POSIX bọc nháy đơn (<code>-v</code>, mảng liên kết, <code>NR==FNR</code>) cho báo cáo một lượt đọc.</li>
<li>Nhớ nằm lòng các điểm lệch macOS BSD vs Ubuntu GNU: bash 3.2 thiếu <code>&amp;&gt;&gt;</code>/<code>|&amp;</code>, BSD BRE <code>grep</code> hỏng neo <code>$</code> trước <code>&#92;|</code>, BSD <code>paste</code> đòi <code>-</code> ở cuối, BSD <code>sed</code> đòi <code>-i.bak</code> và <code>[[:space:]]</code>, còn <code>awk</code> di động chỉ dùng chuẩn POSIX.</li>
<li>Bước tiếp theo: làm <a href="/courses/linux-bash/learn?lessonSlug=lnx-3-7-quiz">3.7 — Kiểm tra Chương 3</a>, chuyển sang <a href="/courses/linux-bash/learn?lessonSlug=lnx-4-1-mo-hinh-quyen">Chương 4 — Quyền, người dùng &amp; sudo</a>, hoặc đào sâu thêm về điều tra log thực chiến ở <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-2-3-awk-sort-uniq">Đọc &amp; Làm chủ Log 2.3</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-9-3-log">Deploy lên VPS 9.3</a>, <a href="/courses/git/learn?lessonSlug=git-14-4-windows-crlf">Git 14.4 (CRLF Windows)</a>, và cơ chế nhân fd / bind-mount / SIGPIPE ở <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-9-5-fd">OS for Developers 9.2</a>, <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-9-6-mount">9.5</a> và <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-11-6-errno-tin-hieu">11.5</a>.</li>
</ul>
<a class="link-card" href="https://www.gnu.org/software/bash/manual/bash.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GNU Bash Reference Manual</span><span class="lc-sub">Tài liệu chính thức về chuyển hướng (Redirections), heredoc, ống dẫn, PIPESTATUS, pipefail và thay thế tiến trình.</span></span>
</a>
<a class="link-card" href="https://man7.org/linux/man-pages/dir_section_1.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Linux man-pages — Mục 1 (Lệnh người dùng)</span><span class="lc-sub">Trang hướng dẫn chuẩn của grep(1), sed(1), awk(1), cut(1), sort(1), uniq(1), tr(1), comm(1), join(1), paste(1), diff(1), patch(1) và xargs(1).</span></span>
</a>
<a class="link-card" href="https://man7.org/linux/man-pages/" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">Dự án Linux man-pages (man7.org)</span><span class="lc-sub">Tài liệu nhân và hệ thống gồm pipe(7) về bộ đệm 64 KB, proc(5) cho /proc/self/fd và signal(7) cho SIGPIPE.</span></span>
</a>
</div>
`,
};
