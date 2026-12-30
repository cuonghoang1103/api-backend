/**
 * linux-bash — 🧪 Lab 6 — Safe Quoting, Pure-Bash Expansion, Guards & Loops for LabFlow / 🧪 Lab 6 — Dấu nháy an toàn, khai triển Bash thuần, chốt chặn và vòng lặp cho LabFlow
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-linux-bash/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (Claude/Gemini, soat/lnx-lab-6.v*.md). Ghép bằng ghep-lab.mjs 2026-12-07T14:07.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-linux-bash/chay/lnx-lab-6/. ĐÃ SỬA TAY 30/12/2026 theo lần chạy thật trên Ubuntu 26.04 — đừng ghép đè bằng ghep-lab.mjs.
 */
export default {
  title: "🧪 Lab 6 — Safe Quoting, Pure-Bash Expansion, Guards & Loops for LabFlow|||🧪 Lab 6 — Dấu nháy an toàn, khai triển Bash thuần, chốt chặn và vòng lặp cho LabFlow",
  slug: "lnx-lab-6",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Thực hành tổng hợp Chương 6 trên LabFlow v2.2: sửa ranh giới biến, chia nguyên, hệ tám 08, export và SCRIPT_DIR qua symlink; thuần hoá cắt từ và nổ glob trên tên file hiểm ác bằng dấu nháy, mảng và IFS; xử lý chuỗi bằng khai triển tham số Bash thuần kèm đo tốc độ với basename; viết chốt chặn trước deploy bằng case, regex, (( )) và phép thử file; trị sạch bẫy CRLF/pipe/local trong vòng lặp và hàm, rồi sửa 5 lỗi thật trong script đóng gói phát hành hỏng.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Hands-on Lab · Variables, quoting, parameter expansion, exit codes, loops &amp; functions</span>
<h2>Hardening LabFlow release &amp; upload scripts with safe quoting, pure-Bash expansion, guards &amp; loops</h2>
<p class="lead">Put every skill from Chapter 6 to work on a real release-night crisis in LabFlow v2.2: fix broken variable boundaries, integer division, octal month <code>08</code>, <code>export</code> scope, and symlink <code>SCRIPT_DIR</code>; tame word splitting and glob explosion on hostile student filenames with quotes, arrays, and single-command <code>IFS</code>; transform paths, URLs, Git refs, and config vars in pure Bash (and benchmark it live against <code>basename</code>); master exit codes, <code>PIPESTATUS</code>, <code>[[ ]]</code>, numeric <code>(( ))</code>, and <code>case</code> pre-flight guards; eliminate silent data loss from pipes, Windows CRLF, missing trailing newlines, stdin-eating commands, and missing <code>local</code>; and finally diagnose and repair 5 real bugs in a broken release packager script.</p>

<h3>🎬 Scenario</h3>
<p>Building right on top of your Chapter 5 process and signal work for your SWP391 project <strong>LabFlow</strong> (Express + TypeScript + Next.js + Prisma + PostgreSQL + Redis behind nginx on an Ubuntu 24.04 VPS), Sunday night's <strong>LabFlow v2.2</strong> release rehearsal hit five Bash scripting bugs in a row:</p>
<blockquote><p>"Our release helper prints an empty prefix instead of <code>labflow_v2</code>, shows <code>0%</code> progress when 37 of 80 chunks are uploaded, crashes every August on <code>month=08</code>, drops <code>RELEASE_STAGE</code> inside child steps, and resolves the wrong directory when called via its symlink in <code>bin/</code>. Worse, lecturers and students uploaded files named <code>Bao cao Lab 06.pdf</code>, <code>it's draft.txt</code>, <code>-n</code>, and a literal <code>*</code> — our unquoted wrapper shattered the spaces and exploded <code>*</code> into the entire directory! Meanwhile, an empty <code>DATABASE_URL=</code> slipped past validation, a string comparison let <code>100%</code> disk usage pass a <code>90%</code> limit, and a teammate's Windows-edited <code>hosts.txt</code>/<code>targets.csv</code> lost its final host and left hidden <code>&#92;r</code> characters that broke role matching. Fix our pre-flight guard and repair all 5 failures in <code>scripts/release-packager-broken.sh</code> before Monday's demo."</p></blockquote>
<p>Estimated time: <strong>60–90 minutes</strong>. Every task runs safely inside an isolated folder <code>~/lab-lnx-6</code> with <strong>zero <code>sudo</code></strong>, zero <code>docker</code> commands, zero network calls, and zero modifications outside the lab folder.</p>
<p>This lab practises every lesson of Chapter 6: <a href="/courses/linux-bash/learn?lessonSlug=lnx-6-1-bien-thay-the-lenh">6.1 — Variables, command substitution &amp; arithmetic</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-6-2-dau-nhay">6.2 — Quoting: the one rule that stops scripts from breaking</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-6-3-khai-trien-tham-so">6.3 — Parameter expansion: string handling without leaving Bash</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-6-4-ma-thoat-dieu-kien">6.4 — Exit status, conditionals &amp; case</a>, and <a href="/courses/linux-bash/learn?lessonSlug=lnx-6-5-vong-lap-ham">6.5 — Loops &amp; functions</a>.</p>

<div class="note-ct"><p><strong>Real incidents from cuongthai.com behind this lab:</strong> On <strong>cuongthai.com</strong> (Cloudflare → nginx → Docker Compose on a 6 GB VPS), three real failures directly motivate Chapter 6's scripting habits: (1) on <strong>23/09/2026</strong>, a deploy script pushed live <code>HEAD</code> at push time instead of capturing and freezing the commit SHA variable at script start — leaking 26 undeployed commits to GitHub (fixed by capturing the SHA once into a variable and pushing only that exact SHA); (2) on <strong>10/10/2026</strong>, local dev/test ran with real production R2 keys, leaving 98 test files to clean up manually on the production bucket, and an automated run sent real report emails causing dozens of bounces to fake addresses (fixed in production by adding a storage and email sandbox whenever the environment is not production — mandatory and auto-enabled in tests; a sharp reminder that even a set, non-empty variable can point at the wrong environment if you do not isolate non-production contexts); and (3) on <strong>18/08/2026</strong>, building with the wrong Dockerfile caused a 7-minute 502 outage, proving that automated pre-flight checks must fail loudly with non-zero exit codes before anything ships. For related real-world setups, see <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-3-env-khong-phai-mot-dinh-dang">Deploying to a VPS 4.3 (.env files)</a>, <a href="/courses/git/learn?lessonSlug=git-14-4-windows-crlf">Git &amp; GitHub 14.4 (Windows CRLF)</a>, <a href="/courses/docker/learn?lessonSlug=dk-4-3-cmd-entrypoint">Docker 4.3 (entrypoint <code>exec "$@"</code>)</a>, and <a href="/courses/github-actions/learn?lessonSlug=ga-2-4-buoc-ma-thoat">GitHub Actions 2.4 (exit codes in CI)</a>.</p></div>

<div class="callout ok"><p><strong>Five everyday mental models to keep in mind throughout this lab:</strong> (1) <strong>Environment variable (<code>export</code>)</strong>: a handover note you tape to the next shift worker's clipboard at <code>fork</code> time — shell variables stay in your own pocket, exported variables are copied forward, and anything the child writes on its copy never travels back to you. (2) <strong>6-step expansion order &amp; quoting</strong>: Bash is a packaging conveyor belt that rewrites your command BEFORE any program runs; double quotes <code>"..."</code> are packing tape wrapped around a box so the word-splitting knife (step 4) and glob expander (step 5) cannot slice it open or turn <code>*</code> into every file in the room. (3) <strong>Pure-Bash parameter expansion (<code>&#36;{...}</code>)</strong>: using the Swiss army knife already in your pocket instead of calling an external courier (<code>fork</code> + <code>exec</code> of <code>basename</code> or <code>sed</code>) on every loop iteration. (4) <strong>Exit status &amp; <code>if</code></strong>: every command hands back a numbered receipt — <code>0</code> means "job succeeded" and <code>1–255</code> are specific failure tickets; <code>if</code> does not evaluate booleans, it runs a real command and checks whether the receipt is <code>0</code>. (5) <strong>Pipe subshell in <code>while read</code></strong>: asking an assistant in a closed room to tally inventory — when they finish, the room closes and their clipboard disappears; redirect <code>&lt; file</code> or <code>&lt; &lt;(cmd)</code> so YOU hold the clipboard in the current shell.</p></div>

<div class="callout warn"><p><strong>Security &amp; attacker lens:</strong> Three real vulnerabilities come directly from Chapter 6 mistakes: (1) <strong>argument injection &amp; glob weaponisation</strong> — an attacker who uploads a file named <code>-rf</code> or passes <code>*</code> into an unquoted <code>rm $file</code> turns a cleanup script into a directory wiper (always double-quote <code>"$file"</code> and place <code>--</code> before filenames); (2) <strong>arithmetic code injection</strong> — inside Bash <code>(( ))</code> and <code>[[ $a -gt $b ]]</code>, an unvalidated string is evaluated as a variable name or arithmetic expression (a crafted value like <code>x[$(cmd)]</code> can execute commands!), so ALWAYS validate digits with <code>[[ $val =~ ^[0-9]+$ ]]</code> before treating input as a number; and (3) <strong>empty-variable guard bypass</strong> — writing <code>&#36;{DATABASE_URL?missing}</code> without a colon passes silently when <code>.env</code> contains an empty <code>DATABASE_URL=</code>, letting a script proceed with blank credentials or target paths (always use <code>:?</code>).</p></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Task 1</span><span class="lz-t">Vars &amp; math (6.1)</span><span class="lz-d">Fix <code>&#36;{app}_v2</code>, integer <code>%</code>, octal <code>10#08</code>, <code>export</code> vs shell var, <code>declare -i</code>, <code>read -r</code>, and symlink <code>SCRIPT_DIR</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 2</span><span class="lz-t">Quoting &amp; arrays (6.2)</span><span class="lz-d">Trigger word splitting + glob explosion on <code>uploads/</code>, inspect 6-step order, build commands with arrays &amp; local <code>IFS</code>, test <code>[[ ]]</code> RHS quoting.</span></div>
<div class="lz-step"><span class="lz-k">Task 3</span><span class="lz-t">Expansion (6.3)</span><span class="lz-d">Test 3 states (<code>:-</code>/<code>-</code>/<code>:?</code>/<code>:+</code>), trim paths/URLs/refs with <code>#</code>/<code>%</code>/<code>//</code>, slice &amp; UTF-8 locale, validate <code>&#36;{!LF_@}</code>, benchmark vs <code>basename</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 4</span><span class="lz-t">Exit &amp; guards (6.4)</span><span class="lz-d">Measure <code>0/1/126/127/44</code> &amp; <code>PIPESTATUS</code>, prove <code>a &amp;&amp; b || c</code> and <code>"10" &lt; "9"</code> traps, complete <code>scripts/preflight-todo.sh</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 5</span><span class="lz-t">Loops &amp; funcs (6.5)</span><span class="lz-d">Fix <code>{1..$n}</code>, globs, <code>find -print0</code>, CRLF + missing LF + pipe + stdin-eating bugs on <code>hosts.txt</code>, <code>local</code> scoping, and <code>xargs -0 -P 4</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 6</span><span class="lz-t">Fix packager</span><span class="lz-d">Diagnose &amp; repair 5 Chapter 6 bugs in <code>scripts/release-packager-broken.sh</code> (2 <code>TODO</code>, 3 unmarked) → <code>PASS=5 FAIL=0</code>.</span></div>
</div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Step 1 · Brace expansion</span><span class="lz-v"><code>{api,worker}.log</code> and <code>{1..5}</code> run FIRST — before any variable exists (so <code>{1..$n}</code> stays literal in Bash).</span></div>
<div class="lz-layer"><span class="lz-k">Step 2 · Tilde expansion</span><span class="lz-v">Unquoted <code>~</code> expands to <code>$HOME</code>; quoted <code>"~/x"</code> stays literal.</span></div>
<div class="lz-layer"><span class="lz-k">Step 3 · $var, &#36;{...}, $(...), $((...))</span><span class="lz-v">Parameter expansion, command substitution, and arithmetic run left-to-right; results are NOT brace-expanded again.</span></div>
<div class="lz-layer"><span class="lz-k">Step 4 · Word splitting (IFS)</span><span class="lz-v">ONLY unquoted results of Step 3 are sliced on <code>IFS</code> (space, tab, newline). <strong>Double quotes turn this off.</strong></span></div>
<div class="lz-layer"><span class="lz-k">Step 5 · Pathname expansion (glob)</span><span class="lz-v">Unquoted <code>*</code>, <code>?</code>, <code>[...]</code> expand into matching filenames. <strong>Double quotes turn this off.</strong></span></div>
<div class="lz-layer"><span class="lz-k">Step 6 · Quote removal</span><span class="lz-v">Syntactic quotes are stripped last — the executed program never sees the quotes you typed.</span></div>
</div>

<h3>🎯 Goals and done-when</h3>
<p>After completing this lab, you can confidently say:</p>
<ul>
<li>I can explain every step of Bash's 6-step expansion order and predict exactly what an unquoted variable, command substitution, or <code>$@</code> will turn into before running it.</li>
<li>I can avoid the classic Bash arithmetic traps (integer truncation, octal leading zeros like <code>08</code>), control shell vs exported variables cleanly, and locate a script's real directory across symlinks using <code>readlink -f</code>.</li>
<li>I can parse, trim, substitute, slice, and validate strings and config prefixes in pure Bash (<code>&#36;{...}</code>) without spawning external <code>basename</code>/<code>sed</code> processes inside loops, and know which features require Bash 4+/5.2 vs portable Bash 3.2.</li>
<li>I can write strict pre-flight guards using <code>case</code>, <code>[[ ]]</code>, regex <code>=~</code> + <code>BASH_REMATCH</code>, numeric <code>(( ))</code>, and file tests (<code>-f</code>, <code>-s</code>, <code>-r</code>, <code>-nt</code>) returning conventional exit codes (<code>0</code>, <code>1</code>, <code>2</code>).</li>
<li>I can iterate safely over hostile filenames (glob + <code>[[ -e ]]</code>, <code>find -print0</code>) and dirty Windows text files (<code>while IFS= read -r ... || [[ -n ... ]]</code> + stripping <code>&#92;r</code> + redirecting <code>&lt; file</code> / <code>&lt; &lt;(cmd)</code>), write bug-free functions with <code>local</code> and separated assignment/<code>$(...)</code>, and run bounded parallel jobs with <code>xargs -0 -P</code>.</li>
</ul>
<div class="callout ok"><p><strong>Overall lab done-when:</strong></p>
<ul>
<li><strong>Task 1:</strong> You reproduced <code>[$app_v2]</code> vs <code>[&#36;{app}_v2]</code>, fixed <code>0%</code> → <code>46%</code> and <code>08</code> → <code>9</code> with <code>10#</code>, proved shell vs <code>export</code> scope with <code>declare -p</code>, preserved backslashes with <code>read -r</code>, and observed <code>naive_basename=bin</code> vs <code>real_basename=scripts</code> through the symlink <code>bin/labflow-meta</code>.</li>
<li><strong>Task 2:</strong> You reproduced <code>bad-wrap.sh</code> shattering 6 hostile files into <code>argc=15</code> while <code>good-wrap.sh</code> preserves <code>argc=6</code>, built an argument array safely, parsed <code>config/users.colon</code> with single-command <code>IFS=':'</code>, and verified that quoting the right-hand side of <code>==</code> or <code>=~</code> in <code>[[ ]]</code> disables pattern/regex matching.</li>
<li><strong>Task 3:</strong> You printed the 3-state expansion table (<code>unset</code>/<code>empty</code>/<code>set</code>), caught empty <code>DATABASE_URL=</code> with <code>:?</code>, built <code>labflow:release-labflow-v2.2</code> from a Git ref, verified UTF-8 (<code>5</code>) vs <code>LC_ALL=C</code> (<code>9</code>) length on <code>đường</code>, iterated all <code>&#36;{!LF_@}</code> variables indirectly, and saw pure Bash beat <code>basename</code> by a large factor in <code>bin/bench-basename.sh</code>.</li>
<li><strong>Task 4:</strong> You measured exit codes <code>0/1/127/126/44</code> and <code>PIPESTATUS</code> <code>1 0</code>, proved the <code>a &amp;&amp; b || c</code> and <code>"10" &lt; "9"</code> traps, and completed <code>scripts/preflight-todo.sh</code> passing all 7 test cases (exits <code>2, 2, 1, 1, 1, 0, 1</code>, including <code>095</code> to verify base-10 <code>10#</code>).</li>
<li><strong>Task 5 &amp; Task 6:</strong> You fixed all 4 silent loop bugs on <code>config/hosts.txt</code> (pipe subshell, CRLF, missing trailing newline, stdin-eating command), proved <code>local</code> and 2-line <code>local out; out=$(...) || return 1</code>, ran 4 items in parallel via <code>xargs -0 -P 4</code>, and repaired all 5 bugs in <code>scripts/release-packager-broken.sh</code> so it prints <code>PASS=5 FAIL=0</code> and exits <code>0</code>.</li>
</ul></div>

<h3>🧰 Setup</h3>
<p><strong>Platform compatibility:</strong> All 6 hands-on tasks run cleanly on both <strong>macOS</strong> (<code>/bin/bash</code> 3.2.57, BSD tools, Python 3) and <strong>Ubuntu / WSL2</strong> (checked on 26.04: <code>bash</code> 5.3, Python 3; 24.04 ships <code>bash</code> 5.2). Pay attention to five real cross-platform differences handled explicitly in this lab:</p>
<ul>
<li><strong>macOS <code>zsh</code> vs <code>bash</code>:</strong> Your macOS terminal opens in <code>zsh</code> by default (prompt ends with <code>%</code>). <code>zsh</code> does NOT word-split unquoted <code>$v</code>, expands <code>{1..$n}</code>, reads <code>08</code> as base 10, and indexes arrays from <code>1</code>. Always run <code>bash</code> first or invoke scripts via <code>bash script.sh</code> — testing a Bash snippet by pasting into <code>zsh</code> gives false confidence!</li>
<li><strong>Bash 3.2 (macOS) vs Bash 4+/5.2 (Ubuntu/WSL2):</strong> <code>/bin/bash</code> on macOS is version 3.2 (2007), which does NOT have <code>declare -l/-u</code>, <code>&#36;{s^^}</code>/<code>&#36;{s,,}</code>, <code>&#36;{v@Q}</code>, negative array subscripts <code>&#36;{a[-1]}</code>, <code>mapfile</code>/<code>readarray</code>, or Bash 5.2's <code>patsub_replacement</code> (<code>&amp;</code> in <code>&#36;{v/a/b}</code>). Our portable tasks use <code>tr '[:upper:]' '[:lower:]'</code> and <code>while IFS= read -r</code> so they run identically everywhere; all Bash 4+/5.2 features are covered in the dedicated <strong>🐧 Linux / Bash 4+ &amp; 5.2 only</strong> section at the end of Tasks.</li>
<li><strong><code>cat -vet</code> vs <code>cat -A</code>:</strong> GNU Linux has <code>cat -A</code> (equivalent to <code>-vET</code>), while macOS BSD <code>cat</code> rejects <code>-A</code> (<code>illegal option -- A</code>). Use portable <code>cat -vet</code> — it works identically on both macOS and Ubuntu to display tabs (<code>^I</code>), Windows CR (<code>^M</code>), and line endings (<code>$</code>).</li>
<li><strong><code>ls</code> exit code &amp; <code>df</code> flags:</strong> On missing path, macOS BSD <code>ls</code> exits <code>1</code> while GNU Linux <code>ls</code> exits <code>2</code>. For disk usage, Ubuntu GNU supports <code>df --output=pcent /</code> while macOS requires portable <code>df -P / | awk 'NR==2 {print $5}'</code>.</li>
<li><strong><code>sed -i</code> &amp; <code>/bin/sh</code>:</strong> GNU uses <code>sed -i 's/&#92;r$//' file</code> while BSD macOS uses <code>sed -i '' 's/&#92;r$//' file</code> (pure Bash <code>&#36;{line%$'&#92;r'}</code> avoids <code>sed</code> completely). On Ubuntu, <code>/bin/sh</code> is <code>dash</code> (no <code>[[ ]]</code>, no <code>==</code> in <code>[ ]</code>), whereas on macOS <code>/bin/sh</code> is <code>/bin/bash</code> 3.2 in POSIX mode — always run Bash scripts with <code>bash</code>, never <code>sh</code>.</li>
</ul>
<p>Every expected-output block in this lab was captured from a real run on <strong>Ubuntu 26.04 (WSL2), <code>bash</code> 5.3, normal account, no <code>sudo</code></strong>. Exact benchmark milliseconds in Task 3D will vary on your machine, and on Ubuntu/WSL2 or under a different locale (for example <code>LC_ALL=C</code>, where <code>./*</code> sorts before <code>./-n</code> and uppercase <code>Bao…</code> sorts before lowercase <code>archive…</code>/<code>api</code>), the line order of filenames in Task 2A (<code>./*</code> glob) and Task 5D (<code>sort</code>) may differ — you only need the exact <code>argc</code> count and the same complete set of names.</p>

<p><strong>1. Verify required tools before starting.</strong> (If your macOS prompt ends with <code>%</code>, type <code>bash</code> first so interactive commands behave like Bash.)</p>
<pre><code class="language-bash">command -v bash python3 awk grep tr find xargs
bash --version | head -n 1</code></pre>

<p><strong>2. Build the complete starter kit locally.</strong> Copy and run this single block — it creates <code>~/lab-lnx-6-setup</code> containing all three starter files (<code>preflight-todo.sh</code>, <code>release-packager-broken.sh</code>, <code>chuan-bi.sh</code>), builds the isolated workspace <code>~/lab-lnx-6</code>, and enters it. <strong>Warning:</strong> Re-running this block will <strong>DELETE</strong> all of your completed work inside <code>~/lab-lnx-6</code> (including your edited <code>scripts/preflight-todo.sh</code> and <code>scripts/release-packager-broken.sh</code>); back up <code>~/lab-lnx-6/scripts/</code> first if you need to reset the lab:</p>
<pre><code class="language-bash">mkdir -p ~/lab-lnx-6-setup &amp;&amp; cd ~/lab-lnx-6-setup

cat &gt; preflight-todo.sh &lt;&lt;'PREFLIGHT_TODO_EOF'
#!/bin/bash
# Khung khoi dau cho Nhiem vu 4C — Lab Chuong 6 (chot chan truoc deploy)
# Cach chay: bash scripts/preflight-todo.sh &lt;env&gt; &lt;disk_pct&gt; &lt;config_file&gt;
#
# Yeu cau:
#   - TODO 1: kiem tra phai co dung 3 tham so; neu sai, in huong dan ra stderr va thoat ma 2
#   - TODO 2: chi chap nhan env la staging hoac production; gia tri khac in loi ra stderr va thoat ma 2
#   - TODO 3: kiem tra disk_pct chi gom chu so (khong de chu thuong bi tinh thanh 0) va nho hon 90;
#             neu khong hop le hoac &gt;= 90, in loi ra stderr va thoat ma 1
#   - TODO 4: kiem tra config_file ton tai, la file thuong, khac rong va doc duoc;
#             kiem tra src/app.ts co moi hon dist/app.js khong de gan build_needed=yes/no;
#             neu hop le het thi in "PREFLIGHT_OK env=&lt;env&gt; disk=&lt;disk&gt;% build=&lt;yes|no&gt;" va thoat 0

set -u

env_name="&#36;{1:-}"
disk_pct="&#36;{2:-}"
cfg_file="&#36;{3:-}"

# TODO 1..4: viet cac chot chan o day
echo "TODO: chua cai dat chot chan preflight (env=$env_name disk=$disk_pct cfg=$cfg_file)" &gt;&amp;2
exit 1
PREFLIGHT_TODO_EOF

cat &gt; release-packager-broken.sh &lt;&lt;'PACKAGER_BROKEN_EOF'
#!/bin/bash
# Script dong goi ban phat hanh BI HONG (co y) cho Nhiem vu 6 — Lab Chuong 6
# Chay tu thu muc goc cua lab: bash scripts/release-packager-broken.sh
# Co 5 loi that cua Chuong 6: 2 loi gan nhan TODO, 3 loi KHONG gan nhan de ban tu chan doan!

set -u

SCRIPT_DIR="$(cd "$(dirname "$0")" &amp;&amp; pwd)"
LAB_DIR="$(cd "$SCRIPT_DIR/.." &amp;&amp; pwd)"
cd "$LAB_DIR" || exit 1

PASS_COUNT=0
FAIL_COUNT=0

echo "=== Kiem tra quy trinh dong goi LabFlow v2.2 ==="

# ------------------------------------------------------------------
# PHAN 1: Tinh thang ke tiep tu release_month="08" va % tien do (60/80)
# ------------------------------------------------------------------
release_month="08"
next_month=$( (echo $((release_month + 1))) 2&gt;&amp;1 )
month_rc=$?
done_chunks=60
total_chunks=80
progress_pct=$((done_chunks / total_chunks * 100))

if [ "$month_rc" -eq 0 ] &amp;&amp; [ "$next_month" = "9" ] &amp;&amp; [ "$progress_pct" -eq 75 ]; then
  echo "CHECK 1 [arithmetic]: PASS (next_month=$next_month progress=&#36;{progress_pct}%)"
  PASS_COUNT=$((PASS_COUNT + 1))
else
  echo "CHECK 1 [arithmetic]: FAIL (rc=$month_rc next_month=[$next_month] progress=&#36;{progress_pct}%)"
  FAIL_COUNT=$((FAIL_COUNT + 1))
fi

# ------------------------------------------------------------------
# PHAN 2: Dem tat ca 6 file trong uploads/ (co dau cach, nhay don, dau -, dau *)
# ------------------------------------------------------------------
found_files=0
missing_files=0
for f in $(ls uploads); do
  if [ -e "uploads/$f" ]; then
    found_files=$((found_files + 1))
  else
    missing_files=$((missing_files + 1))
  fi
done

if [ "$found_files" -eq 6 ] &amp;&amp; [ "$missing_files" -eq 0 ]; then
  echo "CHECK 2 [uploads-glob]: PASS (found=$found_files missing=$missing_files)"
  PASS_COUNT=$((PASS_COUNT + 1))
else
  echo "CHECK 2 [uploads-glob]: FAIL (found=$found_files missing=$missing_files)"
  FAIL_COUNT=$((FAIL_COUNT + 1))
fi

# ------------------------------------------------------------------
# PHAN 3: Chan cau hinh thieu/rong va chan o dia day
# TODO 1: CHECK 3 van cho qua DATABASE_URL rong trong config/env.blank-url
#         va khong chan duoc muc dia 100% khi nguong la 90%
# ------------------------------------------------------------------
blank_blocked=0
if ! (
  # shellcheck disable=SC1091
  . config/env.blank-url
  : "&#36;{DATABASE_URL?DATABASE_URL is required}"
) &gt;/dev/null 2&gt;&amp;1; then
  blank_blocked=1
fi

used_pct=100
limit_pct=90
disk_blocked=0
if [[ "$used_pct" &gt; "$limit_pct" ]]; then
  disk_blocked=1
fi

if [ "$blank_blocked" -eq 1 ] &amp;&amp; [ "$disk_blocked" -eq 1 ]; then
  echo "CHECK 3 [config-disk-guard]: PASS (blank_blocked=1 disk_blocked=1)"
  PASS_COUNT=$((PASS_COUNT + 1))
else
  echo "CHECK 3 [config-disk-guard]: FAIL (blank_blocked=$blank_blocked disk_blocked=$disk_blocked)"
  FAIL_COUNT=$((FAIL_COUNT + 1))
fi

# ------------------------------------------------------------------
# PHAN 4: Doc du 4 may trong config/targets.csv (co CRLF va thieu &#92;n cuoi)
# ------------------------------------------------------------------
target_count=0
worker_seen=0
cache_seen=0
cat config/targets.csv | while IFS=, read -r host role; do
  target_count=$((target_count + 1))
  if [ "$role" = "worker" ]; then
    worker_seen=1
  fi
  if [ "$host" = "cache-01" ] &amp;&amp; [ "$role" = "cache" ]; then
    cache_seen=1
  fi
done

if [ "$target_count" -eq 4 ] &amp;&amp; [ "$worker_seen" -eq 1 ] &amp;&amp; [ "$cache_seen" -eq 1 ]; then
  echo "CHECK 4 [csv-loop-crlf]: PASS (targets=$target_count worker=$worker_seen cache=$cache_seen)"
  PASS_COUNT=$((PASS_COUNT + 1))
else
  echo "CHECK 4 [csv-loop-crlf]: FAIL (targets=$target_count worker=$worker_seen cache=$cache_seen)"
  FAIL_COUNT=$((FAIL_COUNT + 1))
fi

# ------------------------------------------------------------------
# PHAN 5: Ham doc manifest phai bao loi khi file thieu va khong de bien dem i
# TODO 2: read_manifest khong tra loi khi file manifest khong ton tai,
#         va bien dem i cua vong goi bi nhay tu 1 thanh 99 sau khi goi ham
# ------------------------------------------------------------------
read_manifest() {
  local sum=$(cat "$1" 2&gt;/dev/null) || return 1
  i=99
  printf '%s&#92;n' "$sum"
}

missing_caught=0
if ! read_manifest "manifests/does-not-exist.sha256" &gt;/dev/null; then
  missing_caught=1
fi

i=1
valid_sum=$(read_manifest "manifests/v2.2.sha256")
read_manifest "manifests/v2.2.sha256" &gt;/dev/null
caller_i_after="$i"

if [ "$missing_caught" -eq 1 ] &amp;&amp; [ -n "$valid_sum" ] &amp;&amp; [ "$caller_i_after" -eq 1 ]; then
  echo "CHECK 5 [function-local-rc]: PASS (missing_caught=1 caller_i=$caller_i_after)"
  PASS_COUNT=$((PASS_COUNT + 1))
else
  echo "CHECK 5 [function-local-rc]: FAIL (missing_caught=$missing_caught caller_i=$caller_i_after)"
  FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo "=== KET QUA: PASS=$PASS_COUNT FAIL=$FAIL_COUNT ==="
[ "$FAIL_COUNT" -eq 0 ]
PACKAGER_BROKEN_EOF

cat &gt; chuan-bi.sh &lt;&lt;'CHUAN_BI_EOF'
#!/bin/bash
# Dung san tap RIENG cho Lab Chuong 6 (lnx-lab-6) — du an LabFlow v2.2
# Chay: bash chuan-bi.sh [thu-muc-dich]   (mac dinh: ./lab canh script)

set -eu

SCRIPT_DIR="$(cd "$(dirname "$0")" &amp;&amp; pwd)"
LAB_DIR="&#36;{1:-$SCRIPT_DIR/lab}"

# Rao an toan: chi xoa thu muc co ten lab hoac lab-lnx-6
case "$LAB_DIR" in
  /|"$HOME"|"")
    echo "LOI: tu choi xoa thu muc nguy hiem: $LAB_DIR" &gt;&amp;2
    exit 1
    ;;
  */lab|*/lab-lnx-6|lab|lab-lnx-6) ;;
  *)
    echo "LOI: thu muc dich phai ket thuc bang lab hoac lab-lnx-6: $LAB_DIR" &gt;&amp;2
    exit 1
    ;;
esac

rm -rf "&#36;{LAB_DIR:?}"
mkdir -p &#92;
  "$LAB_DIR/bin" &#92;
  "$LAB_DIR/uploads" &#92;
  "$LAB_DIR/config" &#92;
  "$LAB_DIR/logs" &#92;
  "$LAB_DIR/src" &#92;
  "$LAB_DIR/dist" &#92;
  "$LAB_DIR/manifests" &#92;
  "$LAB_DIR/scripts" &#92;
  "$LAB_DIR/out"

# 1. Cac cong cu nho trong bin/
cat &gt; "$LAB_DIR/bin/show-args.sh" &lt;&lt;'EOF'
#!/bin/bash
# In dung so luong va tung tham so nhan duoc (co nhay kep)
echo "argc=$#"
for a in "$@"; do
  printf '[%s]&#92;n' "$a"
done
EOF

cat &gt; "$LAB_DIR/bin/bad-wrap.sh" &lt;&lt;'EOF'
#!/bin/bash
# Script boc HONG (co y) dung $@ khong nhay cho Nhiem vu 2
SCRIPT_DIR="$(cd "$(dirname "$0")" &amp;&amp; pwd)"
# shellcheck disable=SC2068
"$SCRIPT_DIR/show-args.sh" $@
EOF

cat &gt; "$LAB_DIR/bin/good-wrap.sh" &lt;&lt;'EOF'
#!/bin/bash
# Script boc DUNG dung "$@" cho Nhiem vu 2
SCRIPT_DIR="$(cd "$(dirname "$0")" &amp;&amp; pwd)"
"$SCRIPT_DIR/show-args.sh" "$@"
EOF

cat &gt; "$LAB_DIR/bin/bench-basename.sh" &lt;&lt;'EOF'
#!/bin/bash
# Do toc do basename (fork tien trinh ngoai) so voi &#36;{p##*/} (Bash thuan) tren 300 vong
set -eu
p="/srv/labflow/uploads/bao-cao-v2.2.tar.gz"
n="&#36;{1:-300}"

t_ext=$(python3 - "$p" "$n" &lt;&lt;'PY'
import subprocess, sys, time
p, n = sys.argv[1], int(sys.argv[2])
t0 = time.perf_counter()
subprocess.run(
    ["/bin/bash", "-c", 'p="$1"; n="$2"; for ((i=0; i&lt;n; i++)); do basename "$p" &gt;/dev/null; done', "_", p, str(n)],
    check=True,
)
print(f"{(time.perf_counter() - t0)*1000:.1f}")
PY
)

t_pure=$(python3 - "$p" "$n" &lt;&lt;'PY'
import subprocess, sys, time
p, n = sys.argv[1], int(sys.argv[2])
t0 = time.perf_counter()
subprocess.run(
    ["/bin/bash", "-c", 'p="$1"; n="$2"; for ((i=0; i&lt;n; i++)); do x="&#36;{p##*/}"; done', "_", p, str(n)],
    check=True,
)
print(f"{(time.perf_counter() - t0)*1000:.1f}")
PY
)

ratio=$(python3 - "$t_ext" "$t_pure" &lt;&lt;'PY'
import sys
a, b = float(sys.argv[1]), max(float(sys.argv[2]), 0.1)
print(f"{a/b:.1f}")
PY
)

echo "iterations=$n basename_ms=$t_ext pure_bash_ms=$t_pure speedup=&#36;{ratio}x"
EOF

cat &gt; "$LAB_DIR/bin/fake-worker.sh" &lt;&lt;'EOF'
#!/bin/bash
# Tac vu mau chay 0.2 giay cho phan chay song song xargs -P (Nhiem vu 5D)
item="$1"
sleep 0.2
printf 'done:%s&#92;n' "$item"
EOF

cat &gt; "$LAB_DIR/scripts/release-meta.sh" &lt;&lt;'EOF'
#!/bin/bash
# Minh hoa khac biet SCRIPT_DIR khi goi qua lien ket tuong trung (Bai 6.1)
NAIVE_DIR="$(cd "$(dirname "&#36;{BASH_SOURCE[0]}")" &amp;&amp; pwd)"
REAL_PATH="$(readlink -f "&#36;{BASH_SOURCE[0]}")"
REAL_DIR="$(dirname "$REAL_PATH")"
echo "naive_basename=&#36;{NAIVE_DIR##*/}"
echo "real_basename=&#36;{REAL_DIR##*/}"
EOF

ln -s ../scripts/release-meta.sh "$LAB_DIR/bin/labflow-meta"

chmod +x &#92;
  "$LAB_DIR/bin/show-args.sh" &#92;
  "$LAB_DIR/bin/bad-wrap.sh" &#92;
  "$LAB_DIR/bin/good-wrap.sh" &#92;
  "$LAB_DIR/bin/bench-basename.sh" &#92;
  "$LAB_DIR/bin/fake-worker.sh" &#92;
  "$LAB_DIR/scripts/release-meta.sh"

# 2. Thu muc uploads/ voi 6 ten file hiem ac (dau cach, nhay don, dau -, dau *, nhieu cham)
printf 'LabFlow Q3 PDF report&#92;n' &gt; "$LAB_DIR/uploads/Bao cao Lab 06.pdf"
printf 'Draft notes with quote&#92;n' &gt; "$LAB_DIR/uploads/it's draft.txt"
printf 'Leading dash file&#92;n' &gt; "$LAB_DIR/uploads/-n"
printf 'Literal asterisk file&#92;n' &gt; "$LAB_DIR/uploads/*"
printf '# Release notes v2.2&#92;n' &gt; "$LAB_DIR/uploads/notes.md"
printf 'dummy tarball bytes&#92;n' &gt; "$LAB_DIR/uploads/archive.tar.gz"

# 3. Cac file cau hinh va du lieu trong config/
cat &gt; "$LAB_DIR/config/env.staging" &lt;&lt;'EOF'
LF_ENV=staging
LF_DB_HOST=db-stg.internal
LF_DB_PORT=5432
LF_DB_NAME=labflow_stg
DATABASE_URL=postgres://app@db-stg.internal:5432/labflow_stg
EOF

: &gt; "$LAB_DIR/config/env.empty"

cat &gt; "$LAB_DIR/config/env.blank-url" &lt;&lt;'EOF'
LF_ENV=staging
DATABASE_URL=
EOF

cat &gt; "$LAB_DIR/config/users.colon" &lt;&lt;'EOF'
khanh:x:1001:1001:Khanh Le:/home/khanh:/bin/bash
minh:x:1002:1002:Minh Le:/home/minh:/bin/zsh
bot:x:1003:1003:CI Bot:/srv/bot:/usr/sbin/nologin
EOF

# File hosts.txt tu Windows Notepad: co CRLF (&#92;r&#92;n), dau cach dau dong, &#92;, va THIEU &#92;n cuoi!
printf '  web-01&#92;r&#92;nlab node 02&#92;r&#92;nC:&#92;&#92;lab&#92;&#92;sync&#92;r&#92;ncache-01' &gt; "$LAB_DIR/config/hosts.txt"

# File targets.csv cho Nhiem vu 6: co CRLF va THIEU &#92;n cuoi
printf 'web-01,app&#92;r&#92;nlab node 02,worker&#92;r&#92;ndb-01,db&#92;r&#92;ncache-01,cache' &gt; "$LAB_DIR/config/targets.csv"

# 4. Cac file log trong logs/
cat &gt; "$LAB_DIR/logs/api.log" &lt;&lt;'EOF'
2026-08-22T08:00:01Z INFO api started
2026-08-22T08:01:10Z WARN slow query 420ms
2026-08-22T08:02:15Z ERROR42 upstream timeout
2026-08-22T08:03:00Z ERROR502 bad gateway
EOF

: &gt; "$LAB_DIR/logs/empty.log"

cat &gt; "$LAB_DIR/logs/worker.log" &lt;&lt;'EOF'
2026-08-22T08:00:02Z INFO worker started
2026-08-22T08:05:44Z FATAL pool exhausted
2026-08-22T08:05:45Z INFO retrying
EOF

# 5. File nguon va file build de thu -nt / -ot (dat moc thoi gian co dinh)
printf 'export const version = "2.2.0";&#92;n' &gt; "$LAB_DIR/dist/app.js"
printf 'export const version: string = "2.2.1";&#92;n' &gt; "$LAB_DIR/src/app.ts"
touch -t 202608220800 "$LAB_DIR/dist/app.js"
touch -t 202608220805 "$LAB_DIR/src/app.ts"

# 6. Manifest cho Nhiem vu 6
printf 'a7f3c912b4d8e001  labflow-v2.2.tar.gz&#92;n' &gt; "$LAB_DIR/manifests/v2.2.sha256"

# 7. Chep cac khung khoi dau cho Nhiem vu 4C va Nhiem vu 6
cp "$SCRIPT_DIR/preflight-todo.sh" "$LAB_DIR/scripts/preflight-todo.sh"
cp "$SCRIPT_DIR/release-packager-broken.sh" "$LAB_DIR/scripts/release-packager-broken.sh"
chmod +x "$LAB_DIR/scripts/preflight-todo.sh" "$LAB_DIR/scripts/release-packager-broken.sh"

echo "Da dung san tap Lab Chuong 6 tai: $LAB_DIR"
CHUAN_BI_EOF

chmod +x chuan-bi.sh preflight-todo.sh release-packager-broken.sh
bash chuan-bi.sh ~/lab-lnx-6
cd ~/lab-lnx-6</code></pre>

<p><strong>3. Inspect the starter workspace tree</strong> (6 hostile upload files, 5 config files, 3 logs, <code>src/</code> vs <code>dist/</code> timestamps, symlink <code>bin/labflow-meta</code>, and your two scripts to edit):</p>
<pre><code class="language-text">~/lab-lnx-6/
├── bin/
│   ├── bench-basename.sh          # Task 3D speed benchmark (basename vs pure Bash)
│   ├── bad-wrap.sh                # Task 2A broken wrapper (unquoted $@)
│   ├── fake-worker.sh             # Task 5D 0.2s parallel worker
│   ├── good-wrap.sh               # Task 2A safe wrapper ("$@")
│   ├── labflow-meta -&gt; ../scripts/release-meta.sh   # Task 1D symlink
│   └── show-args.sh               # Prints argc and each [arg]
├── config/
│   ├── env.blank-url              # DATABASE_URL= (empty string!)
│   ├── env.empty                  # 0-byte config file
│   ├── env.staging                # Valid LF_* + DATABASE_URL config
│   ├── hosts.txt                  # Windows CRLF + spaces + backslash + NO final LF
│   ├── targets.csv                # Task 6 CSV with CRLF + NO final LF
│   └── users.colon                # Colon-delimited user rows for IFS=':'
├── dist/app.js                    # Older mtime (08:00)
├── logs/                          # api.log, empty.log (0 bytes), worker.log (FATAL)
├── manifests/v2.2.sha256          # Checksum file for Task 5C &amp; Task 6
├── out/                           # Scratch output folder inside lab
├── scripts/
│   ├── preflight-todo.sh          # Task 4C starter template (TODO 1..4)
│   ├── release-meta.sh            # Symlink target for Task 1D
│   └── release-packager-broken.sh # Task 6 bug-hunt script (5 real bugs!)
├── src/app.ts                     # Newer mtime (08:05)
└── uploads/                       # 6 hostile files: -n, *, archive.tar.gz,
                                   # "Bao cao Lab 06.pdf", "it's draft.txt", notes.md</code></pre>

<h3>🛠 Tasks</h3>

<h4>Task 1 — Fix variable boundaries, integer/octal math, <code>export</code> scope &amp; symlink <code>SCRIPT_DIR</code></h4>
<p><strong>Why:</strong> Every bug in LabFlow's release helper traces back to <a href="/courses/linux-bash/learn?lessonSlug=lnx-6-1-bien-thay-the-lenh">Lesson 6.1</a>: Bash reads variable names greedily until an invalid character, truncates integer division toward zero, treats leading <code>0</code> digits as octal, copies only <code>export</code>ed variables across <code>fork</code> (<a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-1-2-fork-exec">OS 1.2</a>), and resolves <code>BASH_SOURCE[0]</code> to the symlink path instead of the real script unless you resolve it with <code>readlink -f</code>.</p>
<p><strong>What to do:</strong> Run the four checks below from <code>~/lab-lnx-6</code> to reproduce each failure and verify its fix:</p>
<pre><code class="language-bash"># 1A: Boundary braces, trailing-newline stripping in $(...), stderr &amp; $?
echo "--- 1A: Gan bien, ranh gioi ngoac nhon &amp; thay the lenh ---"
app="labflow"
echo "without_braces=[&#36;{app_v2:-}] with_braces=[&#36;{app}_v2]"
x=$(printf 'v2.2&#92;n&#92;n&#92;n')
printf 'trimmed=[%s]&#92;n' "$x"
y=$(ls /khong-ton-tai-lab6 2&gt;/dev/null)
echo "cmdsub_rc=$? y=[$y]"

# 1B: Integer division order, negative truncation, power, and octal month "08"
echo "--- 1B: So hoc so nguyen &amp; bay he tam 08 ---"
done_chunks=37
total_chunks=80
echo "wrong_pct=$((done_chunks / total_chunks * 100))% right_pct=$((done_chunks * 100 / total_chunks))%"
echo "neg_div=$((-7 / 2)) pow2_10=$((2**10))"
month="08"
octal_msg=$( (echo $((month + 1))) 2&gt;&amp;1 )
echo "octal_rc=$? base10_next=$((10#$month + 1))"
printf 'octal_err_contains_base=%s&#92;n' "$( [[ $octal_msg == *"value too great for base"* ]] &amp;&amp; echo yes || echo no )"

# 1C: Shell var vs exported env var, one-shot override, declare -p / -i, read -r
echo "--- 1C: Bien shell vs bien moi truong, declare &amp; read -r ---"
local_tag="draft"
export RELEASE_STAGE="staging"
bash -c 'echo "child_env: local=[$local_tag] stage=[$RELEASE_STAGE]"'
RELEASE_STAGE="production" bash -c 'echo "oneshot_env: stage=[$RELEASE_STAGE]"'
declare -p local_tag RELEASE_STAGE
declare -i num=5
num+=3
num="num*2"
echo "declare_int=$num"
printf 'C:&#92;&#92;lab&#92;&#92;sync&#92;n' | {
  read -r win_path
  printf 'read_r=[%s]&#92;n' "$win_path"
}

# 1D: Invoking scripts/release-meta.sh through symlink bin/labflow-meta
echo "--- 1D: SCRIPT_DIR qua lien ket tuong trung ---"
bash bin/labflow-meta</code></pre>
<p><strong>Expected output</strong> (real run on Ubuntu 26.04; on macOS, <code>ls</code> gives <code>cmdsub_rc=1</code> instead of <code>2</code>):</p>
<div class="out">--- 1A: Gan bien, ranh gioi ngoac nhon &amp; thay the lenh ---
without_braces=[] with_braces=[labflow_v2]
trimmed=[v2.2]
cmdsub_rc=2 y=[]
--- 1B: So hoc so nguyen &amp; bay he tam 08 ---
wrong_pct=0% right_pct=46%
neg_div=-3 pow2_10=1024
octal_rc=1 base10_next=9
octal_err_contains_base=yes
--- 1C: Bien shell vs bien moi truong, declare &amp; read -r ---
child_env: local=[] stage=[staging]
oneshot_env: stage=[production]
declare -- local_tag="draft"
declare -x RELEASE_STAGE="staging"
declare_int=16
read_r=[C:&#92;lab&#92;sync]
--- 1D: SCRIPT_DIR qua lien ket tuong trung ---
naive_basename=bin
real_basename=scripts</div>
<p><strong>Done when:</strong> <code>with_braces=[labflow_v2]</code>, <code>trimmed=[v2.2]</code>, <code>cmdsub_rc</code> is non-zero (<code>1</code> on macOS, <code>2</code> on Ubuntu/WSL2) while <code>y=[]</code>, <code>wrong_pct=0%</code> vs <code>right_pct=46%</code>, <code>octal_err_contains_base=yes</code> and <code>base10_next=9</code>, <code>child_env</code> shows <code>local=[]</code> and <code>stage=[staging]</code> while <code>oneshot_env</code> shows <code>[production]</code>, <code>read_r=[C:&#92;lab&#92;sync]</code> keeps both backslashes, and <code>bin/labflow-meta</code> shows <code>naive_basename=bin</code> vs <code>real_basename=scripts</code>.</p>

<h4>Task 2 — Tame word splitting, glob explosion, arrays, local <code>IFS</code> &amp; <code>[[ ]]</code> quoting</h4>
<p><strong>Why:</strong> Missing double quotes is the #1 root cause of broken Bash scripts (<a href="/courses/linux-bash/learn?lessonSlug=lnx-6-2-dau-nhay">Lesson 6.2</a>). When <code>uploads/</code> contains spaces, quotes, a leading dash <code>-n</code>, and a literal <code>*</code>, you can watch Bash's 6-step expansion order tear an unquoted wrapper apart in real time — and also see the two exact places inside <code>[[ ]]</code> where adding quotes actually <em>changes</em> semantics.</p>
<p><strong>What to do:</strong> Run <code>bad-wrap.sh</code> vs <code>good-wrap.sh</code> inside <code>uploads/</code>, trace all 6 expansion steps with <code>printf '[%s]&#92;n'</code>, build a command with an array, parse <code>config/users.colon</code> with single-command <code>IFS=':'</code>, and test RHS quoting inside <code>[[ ]]</code>:</p>
<pre><code class="language-bash"># 2A: Compare unquoted $@ (bad-wrap.sh) vs quoted "$@" (good-wrap.sh) on hostile files
echo "--- 2A: Cat tu &amp; no glob khi thieu nhay ---"
(
  cd uploads || exit 1
  echo "bad-wrap (khong nhay):"
  ../bin/bad-wrap.sh ./*
  echo "good-wrap (co nhay):"
  ../bin/good-wrap.sh ./*
)

# 2B: Trace the 6-step expansion order, 3 quote styles, and "$*" vs "$@"
echo "--- 2B: Thu tu khai trien 6 buoc &amp; ba loai nhay ---"
ext="log"
v='x logs/*.log'
printf '[%s]&#92;n' {api,worker}."$ext" $((6*7)) $v '*'
svc="labflow"
printf 'dq=[%s]&#92;nsq=[%s]&#92;nesc=[%s]&#92;n' "svc=$svc" 'svc=$svc' "price=&#92;$5"
echo 'literal $SVC is '"$svc"
show_star() { printf 'star=[%s]&#92;n' "$*"; }
show_star "Bao cao Lab 06.pdf" "notes.md"

# 2C: Build command flags in an array + parse colon rows with single-command IFS
echo "--- 2C: Mang dung lenh an toan &amp; IFS cuc bo ---"
args=(--env staging --file "Bao cao Lab 06.pdf")
args+=(--retries 3)
echo "array_len=&#36;{#args[@]}"
bash bin/show-args.sh "&#36;{args[@]}"
while IFS=':' read -r user _ uid _ _ _ user_shell; do
  printf 'user=%s uid=%s shell=%s&#92;n' "$user" "$uid" "$user_shell"
done &lt; config/users.colon

# 2D: Two places where quoting CHANGES meaning: RHS of == and =~ inside [[ ]]
echo "--- 2D: Cho them nhay DOI NGHIA trong [[ ]] ---"
f="api.log"
[[ $f == *.log ]] &amp;&amp; echo "glob_unquoted=MATCH"
[[ $f == "*.log" ]] || echo "glob_quoted=NO_MATCH"
re='^ERROR([0-9]+)$'
[[ "ERROR42" =~ $re ]] &amp;&amp; echo "regex_unquoted=MATCH(&#36;{BASH_REMATCH[1]})"
[[ "ERROR42" =~ "$re" ]] || echo "regex_quoted=NO_MATCH"</code></pre>
<p><strong>Expected output:</strong> Notice why <code>bad-wrap.sh</code> jumped from 6 files to <code>argc=15</code>: <code>./*</code> expanded in Step 5 into ALL 6 files a second time, <code>Bao cao Lab 06.pdf</code> split into 4 arguments, and <code>it's draft.txt</code> split into 2! (Also note we passed <code>./*</code> rather than bare <code>*</code> so the file named <code>-n</code> cannot be misinterpreted as an option flag!)</p>
<div class="out">--- 2A: Cat tu &amp; no glob khi thieu nhay ---
bad-wrap (khong nhay):
argc=15
[./*]
[./-n]
[./Bao cao Lab 06.pdf]
[./archive.tar.gz]
[./it's draft.txt]
[./notes.md]
[./-n]
[./Bao]
[cao]
[Lab]
[06.pdf]
[./archive.tar.gz]
[./it's]
[draft.txt]
[./notes.md]
good-wrap (co nhay):
argc=6
[./*]
[./-n]
[./Bao cao Lab 06.pdf]
[./archive.tar.gz]
[./it's draft.txt]
[./notes.md]
--- 2B: Thu tu khai trien 6 buoc &amp; ba loai nhay ---
[api.log]
[worker.log]
[42]
[x]
[logs/api.log]
[logs/empty.log]
[logs/worker.log]
[*]
dq=[svc=labflow]
sq=[svc=$svc]
esc=[price=$5]
literal $SVC is labflow
star=[Bao cao Lab 06.pdf notes.md]
--- 2C: Mang dung lenh an toan &amp; IFS cuc bo ---
array_len=6
argc=6
[--env]
[staging]
[--file]
[Bao cao Lab 06.pdf]
[--retries]
[3]
user=khanh uid=1001 shell=/bin/bash
user=minh uid=1002 shell=/bin/zsh
user=bot uid=1003 shell=/usr/sbin/nologin
--- 2D: Cho them nhay DOI NGHIA trong [[ ]] ---
glob_unquoted=MATCH
glob_quoted=NO_MATCH
regex_unquoted=MATCH(42)
regex_quoted=NO_MATCH</div>
<p><strong>Done when:</strong> <code>bad-wrap.sh</code> prints <code>argc=15</code> while <code>good-wrap.sh</code> prints <code>argc=6</code> with all 6 filenames intact (line order may vary by locale); <code>args</code> passes <code>argc=6</code> with <code>[Bao cao Lab 06.pdf]</code> as one single argument; all 3 users print with correct UIDs and shells while global <code>IFS</code> remains untouched; and 2D prints <code>glob_unquoted=MATCH</code>, <code>glob_quoted=NO_MATCH</code>, <code>regex_unquoted=MATCH(42)</code>, and <code>regex_quoted=NO_MATCH</code>. (Bonus: run <code>bash -x bin/bad-wrap.sh uploads/*</code> once to watch <code>xtrace</code> reveal the exact post-expansion words!)</p>

<h4>Task 3 — Master pure-Bash parameter expansion &amp; benchmark it against <code>basename</code></h4>
<p><strong>Why:</strong> Every <code>basename</code>, <code>dirname</code>, or <code>sed</code> inside a loop forks a brand-new OS process (<a href="/courses/linux-bash/learn?lessonSlug=lnx-6-3-khai-trien-tham-so">Lesson 6.3</a>). Pure-Bash parameter expansion (<code>&#36;{...}</code>) handles defaults, fail-fast config guards, prefix/suffix trimming, substitution, slicing, and indirect variable audits in microseconds — zero subshells required.</p>
<p><strong>What to do:</strong> Run all four parts from <code>~/lab-lnx-6</code>: inspect the 3 variable states and the <code>:?</code> vs <code>?</code> trap on <code>config/env.blank-url</code>; trim paths, trailing-slash edge cases, URLs, and Git refs; check slicing (<code>&#36;{s: -4}</code> vs <code>&#36;{s:-4}</code>), UTF-8 vs <code>LC_ALL=C</code> length, and indirect <code>&#36;{!LF_@}</code> config validation; then run <code>bin/bench-basename.sh 300</code> to measure the live speedup on your own machine:</p>
<pre><code class="language-bash"># 3A: Unset vs empty vs set + := side effect + :? vs ? on config/env.blank-url
echo "--- 3A: Ba trang thai (chua dat / rong / co gia tri) &amp; :? vs ? ---"
for st in unset empty set; do
  unset v
  case "$st" in
    empty) v="" ;;
    set) v="val" ;;
  esac
  printf '%-6s :-[%s] -[%s] :+[%s] +[%s]&#92;n' "$st" "&#36;{v:-D}" "&#36;{v-D}" "&#36;{v:+A}" "&#36;{v+A}"
done
unset color
: "&#36;{color:=green}"
echo "assigned_default=$color"
(
  . config/env.blank-url
  echo "no_colon_check=[&#36;{DATABASE_URL?missing}]"
)
if ! (
  . config/env.blank-url
  : "&#36;{DATABASE_URL:?DATABASE_URL is empty or unset}"
) 2&gt; out/err-blank.txt; then
  echo "colon_check_rc=1 msg=$(grep -o 'DATABASE_URL is .*' out/err-blank.txt)"
fi

# 3B: Prefix/suffix trimming (#/##, %/%%) + substitution (/, //, /#, /%) + Git ref -&gt; Docker tag
echo "--- 3B: Xen (#/##, %/%%) &amp; thay the (/, //, /#, /%) ---"
p="/srv/labflow/uploads/archive.tar.gz"
printf 'base=[%s] dir=[%s] lshort=[%s] rlong=[%s]&#92;n' "&#36;{p##*/}" "&#36;{p%/*}" "&#36;{p#*/}" "&#36;{p%%/*}"
trail="/srv/labflow/"
echo "trailing_slash: pure=[&#36;{trail##*/}] basename=[$(basename "$trail")]"
f="archive.tar.gz"
echo "ext: drop1=[&#36;{f%.*}] dropall=[&#36;{f%%.*}] ext=[&#36;{f##*.}]"
url="https://cuongthai.com/api/v1/rooms"
echo "url: no_proto=[&#36;{url#*://}] tail=[&#36;{url##*/}]"
ref="refs/heads/release/LabFlow-v2.2"
branch="&#36;{ref#refs/heads/}"
tag=$(printf '%s' "&#36;{branch//&#92;//-}" | tr '[:upper:]' '[:lower:]')
echo "docker_tag=labflow:&#36;{tag}"
s="hello world"
echo "&#36;{s/o/0} &#36;{s/#hello/HI} &#36;{s/%world/WORLD}"

# 3C: Length, slicing, space before -4, UTF-8 vs LC_ALL=C, indirect &#36;{!LF_@}
echo "--- 3C: Do dai, cat lat, locale UTF-8 &amp; gian tiep &#92;&#36;{!LF_@} ---"
s="deployment"
echo "len=&#36;{#s} head=&#36;{s:0:6} tail=&#36;{s: -4} default_trap=&#36;{s:-4}"
u="đường"
c_len=$(LC_ALL=C /bin/bash -c 'u="đường"; echo "&#36;{#u}"')
echo "utf8_len=&#36;{#u} c_byte_len=&#36;{c_len}"
(
  . config/env.staging
  echo "lf_keys=&#36;{!LF_@}"
  for var in "&#36;{!LF_@}"; do
    : "&#36;{!var:?$var is empty}"
    printf '  %s=%s&#92;n' "$var" "&#36;{!var}"
  done
)

# 3D: Live benchmark: 300 forks of basename vs 300 pure-Bash &#36;{p##*/} expansions
echo "--- 3D: Do toc do basename vs Bash thuan ---"
bash bin/bench-basename.sh 300</code></pre>
<p><strong>Expected output</strong> (benchmark in 3D measured on Ubuntu 26.04 (WSL2) while the machine was busy with other work — your exact <code>basename_ms</code>, <code>pure_bash_ms</code>, and <code>speedup</code> will differ on your CPU/OS):</p>
<div class="out">--- 3A: Ba trang thai (chua dat / rong / co gia tri) &amp; :? vs ? ---
unset  :-[D] -[D] :+[] +[]
empty  :-[D] -[] :+[] +[A]
set    :-[val] -[val] :+[A] +[A]
assigned_default=green
no_colon_check=[]
colon_check_rc=1 msg=DATABASE_URL is empty or unset
--- 3B: Xen (#/##, %/%%) &amp; thay the (/, //, /#, /%) ---
base=[archive.tar.gz] dir=[/srv/labflow/uploads] lshort=[srv/labflow/uploads/archive.tar.gz] rlong=[]
trailing_slash: pure=[] basename=[labflow]
ext: drop1=[archive.tar] dropall=[archive] ext=[gz]
url: no_proto=[cuongthai.com/api/v1/rooms] tail=[rooms]
docker_tag=labflow:release-labflow-v2.2
hell0 world HI world hello WORLD
--- 3C: Do dai, cat lat, locale UTF-8 &amp; gian tiep &#36;{!LF_@} ---
len=10 head=deploy tail=ment default_trap=deployment
utf8_len=5 c_byte_len=9
lf_keys=LF_DB_HOST LF_DB_NAME LF_DB_PORT LF_ENV
  LF_DB_HOST=db-stg.internal
  LF_DB_NAME=labflow_stg
  LF_DB_PORT=5432
  LF_ENV=staging
--- 3D: Do toc do basename vs Bash thuan ---
iterations=300 basename_ms=1385.4 pure_bash_ms=4.4 speedup=314.9x</div>
<p><strong>Done when:</strong> 3A prints the exact 3-state matrix and proves <code>?</code> prints <code>no_colon_check=[]</code> while <code>:?</code> catches empty <code>DATABASE_URL=</code> with <code>colon_check_rc=1 msg=DATABASE_URL is empty or unset</code>; 3B produces <code>docker_tag=labflow:release-labflow-v2.2</code>, <code>hell0 world HI world hello WORLD</code> (showing <code>/</code>, <code>/#</code>, and <code>/%</code>), and the trailing-slash divergence (<code>pure=[]</code> vs <code>basename=[labflow]</code>); 3C prints <code>tail=ment</code> vs <code>default_trap=deployment</code>, <code>utf8_len=5 c_byte_len=9</code>, and validates all 4 <code>LF_*</code> keys; and 3D confirms pure Bash is dramatically faster than calling <code>basename</code> (do not require the exact <code>314.9x</code> number).</p>

<h4>Task 4 — Measure exit codes, avoid comparison traps &amp; build the pre-flight guard</h4>
<p><strong>Why:</strong> CI pipelines and deploy scripts live and die by exit codes (<a href="/courses/linux-bash/learn?lessonSlug=lnx-6-4-ma-thoat-dieu-kien">Lesson 6.4</a>). Here you measure the real special exit codes, see why <code>false | true</code> returns <code>0</code> unless you inspect <code>PIPESTATUS</code>, prove why <code>a &amp;&amp; b || c</code> is NOT <code>if/else</code> and why <code>[[ 10 &gt; 9 ]]</code> fails lexicographically, and then turn <code>scripts/preflight-todo.sh</code> into a rock-solid pre-flight gate.</p>
<p><strong>What to do (Parts 4A &amp; 4B):</strong> Run the diagnostics below first:</p>
<pre><code class="language-bash"># 4A: Exit codes 0/1/127/126/44, PIPESTATUS, and the a &amp;&amp; b || c trap
echo "--- 4A: Ma thoat, PIPESTATUS &amp; bay a &amp;&amp; b || c ---"
grep -q ERROR42 logs/api.log
echo "grep_hit=$?"
grep -q NOPE logs/api.log
echo "grep_miss=$?"
khonglenh_lab6 2&gt;/dev/null
echo "not_found=$?"
printf '#!/bin/bash&#92;necho hi&#92;n' &gt; out/noexec.sh
chmod 644 out/noexec.sh
./out/noexec.sh 2&gt;/dev/null
echo "noexec=$?"
bash -c 'exit 300'
echo "exit_300_mod256=$?"
false | true
echo "pipe_rc=$? pipestatus=&#36;{PIPESTATUS[*]}"
[[ -f logs/api.log ]] &amp;&amp; false || echo "trap_hit=else_ran_when_middle_failed"

# 4B: [[ ]] with empty var, string &gt; vs numeric (( )), unvalidated -gt, and BASH_REMATCH
echo "--- 4B: [[ ]] vs [ ], so chuoi vs so nguyen &amp; BASH_REMATCH ---"
empty=""
[[ $empty == "yes" ]] || echo "empty_in_double_bracket=SAFE"
a=10
b=9
[[ $a &gt; $b ]] &amp;&amp; echo "str_compare=10_gt_9" || echo "str_compare=10_lt_9_LEXICOGRAPHIC"
(( a &gt; b )) &amp;&amp; echo "num_compare=10_gt_9_TRUE"
( set +u; [[ $a -gt not_a_num ]] &amp;&amp; echo "unvalidated_word_as_zero=TRUE" )
first_err=$(grep -m1 ERROR logs/api.log)
re='ERROR([0-9]+)'
[[ $first_err =~ $re ]] &amp;&amp; echo "regex_code=&#36;{BASH_REMATCH[1]}"</code></pre>
<p><strong>What to do (Part 4C):</strong> Open <code>scripts/preflight-todo.sh</code> and implement <code>TODO 1</code> through <code>TODO 4</code>:</p>
<ul>
<li><strong>TODO 1:</strong> Require exactly 3 arguments (<code>&lt;staging|production&gt; &lt;disk_pct&gt; &lt;config_file&gt;</code>); otherwise print a usage line to stderr and exit <code>2</code>.</li>
<li><strong>TODO 2:</strong> Accept only <code>staging</code> or <code>production</code> via <code>case</code>; anything else prints an error to stderr and exits <code>2</code>.</li>
<li><strong>TODO 3:</strong> Validate that <code>disk_pct</code> consists strictly of digits (so non-numeric input like <code>abc</code> is rejected instead of becoming <code>0</code> in arithmetic!), and verify it is strictly below <code>90</code> (hint: watch out for octal leading zeros like <code>08</code>!); otherwise print an error to stderr and exit <code>1</code>.</li>
<li><strong>TODO 4:</strong> Verify <code>config_file</code> exists as a regular file, is non-empty, and is readable by the current user; otherwise print an error to stderr and exit <code>1</code>. Check whether <code>src/app.ts</code> is newer than <code>dist/app.js</code> to set <code>build_needed=yes</code> or <code>no</code>, then print <code>PREFLIGHT_OK env=&lt;env&gt; disk=&lt;disk&gt;% build=&lt;yes|no&gt;</code> and exit <code>0</code>.</li>
</ul>
<p>Test your completed <code>scripts/preflight-todo.sh</code> against all 7 cases (case 7 checks a leading-zero percentage <code>095</code> — without <code>10#</code>, Bash's <code>(( ))</code> fails on octal and falls straight through to <code>PREFLIGHT_OK</code>!):</p>
<pre><code class="language-bash">echo "--- 4C: Kiem thu chot chan preflight-todo.sh (ban da sua) ---"
bash scripts/preflight-todo.sh 2&gt;&amp;1
echo "case1_argc_rc=$?"

bash scripts/preflight-todo.sh prod 42 config/env.staging 2&gt;&amp;1
echo "case2_bad_env_rc=$?"

bash scripts/preflight-todo.sh staging abc config/env.staging 2&gt;&amp;1
echo "case3_bad_disk_rc=$?"

bash scripts/preflight-todo.sh staging 95 config/env.staging 2&gt;&amp;1
echo "case4_high_disk_rc=$?"

bash scripts/preflight-todo.sh staging 42 config/env.empty 2&gt;&amp;1
echo "case5_empty_cfg_rc=$?"

bash scripts/preflight-todo.sh staging 42 config/env.staging 2&gt;&amp;1
echo "case6_ok_rc=$?"

bash scripts/preflight-todo.sh staging 095 config/env.staging 2&gt;&amp;1
echo "case7_octal_disk_rc=$?"</code></pre>
<p><strong>Expected output:</strong></p>
<div class="out">--- 4A: Ma thoat, PIPESTATUS &amp; bay a &amp;&amp; b || c ---
grep_hit=0
grep_miss=1
not_found=127
noexec=126
exit_300_mod256=44
pipe_rc=0 pipestatus=1 0
trap_hit=else_ran_when_middle_failed
--- 4B: [[ ]] vs [ ], so chuoi vs so nguyen &amp; BASH_REMATCH ---
empty_in_double_bracket=SAFE
str_compare=10_lt_9_LEXICOGRAPHIC
num_compare=10_gt_9_TRUE
unvalidated_word_as_zero=TRUE
regex_code=42
--- 4C: Kiem thu chot chan preflight-todo.sh (ban da sua) ---
usage: scripts/preflight-todo.sh &lt;staging|production&gt; &lt;disk_pct&gt; &lt;config_file&gt;
case1_argc_rc=2
error: invalid env: prod (expected staging or production)
case2_bad_env_rc=2
error: disk_pct must be a non-negative integer: abc
case3_bad_disk_rc=1
error: disk usage too high (95% &gt;= 90%)
case4_high_disk_rc=1
error: config file missing, empty, or unreadable: config/env.empty
case5_empty_cfg_rc=1
PREFLIGHT_OK env=staging disk=42% build=yes
case6_ok_rc=0
error: disk usage too high (095% &gt;= 90%)
case7_octal_disk_rc=1</div>
<p><strong>Done when:</strong> 4A reproduces <code>0, 1, 127, 126, 44</code> and <code>pipestatus=1 0</code>; 4B proves <code>10_lt_9_LEXICOGRAPHIC</code>, <code>unvalidated_word_as_zero=TRUE</code>, and <code>regex_code=42</code>; and your edited <code>scripts/preflight-todo.sh</code> returns exit codes <code>2, 2, 1, 1, 1, 0, 1</code> across all 7 test cases, printing <code>PREFLIGHT_OK env=staging disk=42% build=yes</code> on case 6 and rejecting <code>095</code> with exit code <code>1</code> on case 7 (error message wording in cases 1–5 and 7 may be your own as long as it goes to stderr and exits with the exact code).</p>

<h4>Task 5 — Write loss-free loops, clean CRLF data, scope functions &amp; run bounded parallel jobs</h4>
<p><strong>Why:</strong> Loops and functions are where silent bugs hide best (<a href="/courses/linux-bash/learn?lessonSlug=lnx-6-5-vong-lap-ham">Lesson 6.5</a>): none of the four line-reading traps print a single error message, forgetting <code>local</code> silently destroys a caller's loop counter, and writing <code>local out=$(...) || return 1</code> silently swallows failures.</p>
<p><strong>What to do:</strong> Run Parts 5A–5D from <code>~/lab-lnx-6</code> to compare every broken pattern side-by-side against its safe replacement:</p>
<pre><code class="language-bash"># 5A: {1..$n} trap vs C-style for, guarded glob, and NUL-safe find -print0
echo "--- 5A: Khoang {1..&#92;$n}, glob + chot [[ -e ]] &amp; find -print0 ---"
n=3
printf 'brace_with_var='
for i in {1..$n}; do printf '[%s]' "$i"; done
printf '&#92;n'
printf 'c_style_for='
for ((i = 1; i &lt;= n; i++)); do printf '[%s]' "$i"; done
printf '&#92;n'

no_match=0
for f in uploads/*.xyz; do
  [[ -e $f ]] || continue
  no_match=$((no_match + 1))
done
echo "nonmatching_glob_guarded=$no_match"

find_count=0
while IFS= read -r -d '' f; do
  find_count=$((find_count + 1))
done &lt; &lt;(find uploads -type f -print0)
echo "find_print0_count=$find_count"

# 5B: Four silent data-loss traps on Windows-edited config/hosts.txt
echo "--- 5B: Ba bay mat du lieu tren config/hosts.txt (CRLF, thieu LF cuoi, pipe, stdin) ---"
echo "raw_cat_vet:"
cat -vet config/hosts.txt
printf '&#92;n'

pipe_cnt=0
cat config/hosts.txt | while IFS= read -r h; do
  : "$h"
  pipe_cnt=$((pipe_cnt + 1))
done
echo "pipe_subshell_cnt=$pipe_cnt"

good_cnt=0
while IFS= read -r h || [[ -n $h ]]; do
  h="&#36;{h%$'&#92;r'}"
  good_cnt=$((good_cnt + 1))
  printf '  host[%d]=[%s]&#92;n' "$good_cnt" "$h"
done &lt; config/hosts.txt
echo "fixed_redirect_cnt=$good_cnt"

err_cnt=0
while IFS= read -r line; do
  : "$line"
  err_cnt=$((err_cnt + 1))
done &lt; &lt;(grep ERROR logs/api.log)
echo "procsub_err_cnt=$err_cnt"

eaten_cnt=0
while IFS= read -r h || [[ -n $h ]]; do
  cat &gt;/dev/null
  eaten_cnt=$((eaten_cnt + 1))
done &lt; config/hosts.txt
echo "stdin_eaten_cnt=$eaten_cnt"

safe_cnt=0
while IFS= read -r h || [[ -n $h ]]; do
  cat &gt;/dev/null &lt;/dev/null
  safe_cnt=$((safe_cnt + 1))
done &lt; config/hosts.txt
echo "stdin_guarded_cnt=$safe_cnt"

# 5C: continue/break + single redirection for the whole loop + local/return traps
echo "--- 5C: continue/break, chuyen huong ca vong lap &amp; ham local ---"
for f in logs/*.log; do
  [[ -s $f ]] || continue
  echo "checking:&#36;{f##*/}"
  if grep -q FATAL "$f"; then
    echo "fatal_found:&#36;{f##*/}"
    break
  fi
done &gt; out/log-summary.txt
cat out/log-summary.txt

bad_fn() {
  i=99
  local out=$(cat "manifests/missing.sha256" 2&gt;/dev/null) || return 1
  printf '%s&#92;n' "$out"
}

good_fn() {
  local i=99
  local out
  : "$i"
  out=$(cat "$1" 2&gt;/dev/null) || return 1
  printf '%s&#92;n' "$out"
}

i=1
bad_fn &gt;/dev/null
echo "after_bad_fn: rc=$? caller_i=$i"

i=1
good_fn "manifests/missing.sha256" &gt;/dev/null
echo "after_good_fn_missing: rc=$? caller_i=$i"

val=$(good_fn "manifests/v2.2.sha256")
echo "after_good_fn_ok: rc=$? val=&#36;{val%% *}"

# 5D: Bounded parallelism with xargs -0 -P 4 (safe for filenames with spaces!)
echo "--- 5D: Chay song song co gioi han bang xargs -0 -P 4 ---"
printf '%s&#92;0' "api" "web" "worker" "Bao cao Lab 06.pdf" &#92;
  | xargs -0 -P 4 -I{} bash bin/fake-worker.sh "{}" &#92;
  | sort</code></pre>
<p><strong>Expected output:</strong></p>
<div class="out">--- 5A: Khoang {1..$n}, glob + chot [[ -e ]] &amp; find -print0 ---
brace_with_var=[{1..3}]
c_style_for=[1][2][3]
nonmatching_glob_guarded=0
find_print0_count=6
--- 5B: Ba bay mat du lieu tren config/hosts.txt (CRLF, thieu LF cuoi, pipe, stdin) ---
raw_cat_vet:
  web-01^M$
lab node 02^M$
C:&#92;lab&#92;sync^M$
cache-01
pipe_subshell_cnt=0
  host[1]=[  web-01]
  host[2]=[lab node 02]
  host[3]=[C:&#92;lab&#92;sync]
  host[4]=[cache-01]
fixed_redirect_cnt=4
procsub_err_cnt=2
stdin_eaten_cnt=1
stdin_guarded_cnt=4
--- 5C: continue/break, chuyen huong ca vong lap &amp; ham local ---
checking:api.log
checking:worker.log
fatal_found:worker.log
after_bad_fn: rc=0 caller_i=99
after_good_fn_missing: rc=1 caller_i=1
after_good_fn_ok: rc=0 val=a7f3c912b4d8e001
--- 5D: Chay song song co gioi han bang xargs -0 -P 4 ---
done:Bao cao Lab 06.pdf
done:api
done:web
done:worker</div>
<p><strong>Done when:</strong> 5A confirms <code>brace_with_var=[{1..3}]</code> vs <code>c_style_for=[1][2][3]</code>, <code>nonmatching_glob_guarded=0</code>, and <code>find_print0_count=6</code>; 5B shows <code>^M$</code> and missing <code>$</code> on <code>cache-01</code>, <code>pipe_subshell_cnt=0</code> vs <code>fixed_redirect_cnt=4</code> with leading spaces and backslashes intact, <code>procsub_err_cnt=2</code>, and <code>stdin_eaten_cnt=1</code> vs <code>stdin_guarded_cnt=4</code>; 5C skips <code>empty.log</code>, breaks on <code>worker.log</code>, and shows <code>bad_fn</code> returning <code>rc=0 caller_i=99</code> while <code>good_fn</code> returns <code>rc=1 caller_i=1</code> on missing file and <code>val=a7f3c912b4d8e001</code> on valid file; and 5D prints all 4 <code>done:...</code> lines including <code>done:Bao cao Lab 06.pdf</code> (sort order may vary by locale).</p>

<h4>Task 6 — Bug-hunt &amp; repair: fix all 5 Chapter 6 bugs in <code>scripts/release-packager-broken.sh</code></h4>
<p><strong>Why:</strong> On the job, you spend far more time reading and fixing someone else's broken script than writing from scratch. <code>scripts/release-packager-broken.sh</code> combines 5 real failures spanning Lessons 6.1–6.5. Only <strong>2</strong> bugs are marked with <code>TODO</code> comments (describing symptoms only); the other <strong>3</strong> are <strong>unmarked</strong> so you must diagnose them yourself from the failure output and code!</p>
<p><strong>Step 1 — Run the broken script first to see all 5 failures:</strong></p>
<pre><code class="language-bash">bash scripts/release-packager-broken.sh</code></pre>
<p><strong>Actual broken output:</strong></p>
<div class="out">=== Kiem tra quy trinh dong goi LabFlow v2.2 ===
CHECK 1 [arithmetic]: FAIL (rc=1 next_month=[scripts/release-packager-broken.sh: line 21: 08: value too great for base (error token is "08")] progress=0%)
CHECK 2 [uploads-glob]: FAIL (found=3 missing=15)
CHECK 3 [config-disk-guard]: FAIL (blank_blocked=0 disk_blocked=0)
CHECK 4 [csv-loop-crlf]: FAIL (targets=0 worker=0 cache=0)
CHECK 5 [function-local-rc]: FAIL (missing_caught=0 caller_i=99)
=== KET QUA: PASS=0 FAIL=5 ===</div>
<p><strong>Step 2 — Diagnose and repair all 5 checks inside <code>scripts/release-packager-broken.sh</code>:</strong></p>
<ol>
<li><strong>CHECK 1 (unmarked):</strong> Currently fails with <code>rc=1</code>, an error inside <code>next_month=[...]</code>, and <code>progress=0%</code>. Diagnose both expressions in <code>PHAN 1</code> so it passes with <code>next_month=9</code> and <code>progress=75%</code>.</li>
<li><strong>CHECK 2 (unmarked):</strong> Currently reports <code>found=3 missing=15</code> even though <code>uploads/</code> only holds 6 files. Diagnose <code>PHAN 2</code> so it passes with <code>found=6 missing=0</code>.</li>
<li><strong>CHECK 3 (<code>TODO 1</code>):</strong> Make the guard reject empty <code>DATABASE_URL=</code> in <code>config/env.blank-url</code> AND reject <code>used_pct=100</code> against <code>limit_pct=90</code> numerically.</li>
<li><strong>CHECK 4 (unmarked):</strong> Currently reports <code>targets=0 worker=0 cache=0</code> even though <code>config/targets.csv</code> has 4 rows including <code>worker</code> and <code>cache-01,cache</code>. Inspect both the raw file bytes and <code>PHAN 4</code> so it passes with <code>targets=4 worker=1 cache=1</code>.</li>
<li><strong>CHECK 5 (<code>TODO 2</code>):</strong> Fix <code>read_manifest()</code> so missing files truly return exit code <code>1</code> AND calling the function never overwrites the caller's loop counter <code>i</code>.</li>
</ol>
<p><strong>Step 3 — Re-run and verify all 5 checks pass (and optionally run <code>shellcheck scripts/release-packager-broken.sh</code> if installed — previewing <a href="/courses/linux-bash/learn?lessonSlug=lnx-7-4-go-loi-script">Lesson 7.4</a>!):</strong></p>
<pre><code class="language-bash">bash scripts/release-packager-broken.sh
echo "final_exit=$?"</code></pre>
<p><strong>Expected output after fixing all 5 bugs:</strong></p>
<div class="out">=== Kiem tra quy trinh dong goi LabFlow v2.2 ===
CHECK 1 [arithmetic]: PASS (next_month=9 progress=75%)
CHECK 2 [uploads-glob]: PASS (found=6 missing=0)
CHECK 3 [config-disk-guard]: PASS (blank_blocked=1 disk_blocked=1)
CHECK 4 [csv-loop-crlf]: PASS (targets=4 worker=1 cache=1)
CHECK 5 [function-local-rc]: PASS (missing_caught=1 caller_i=1)
=== KET QUA: PASS=5 FAIL=0 ===</div>
<p><strong>Done when:</strong> <code>bash scripts/release-packager-broken.sh</code> prints <code>PASS</code> on all five checks, ends with <code>=== KET QUA: PASS=5 FAIL=0 ===</code>, and exits with status <code>0</code>.</p>

<div class="callout warn">
<p><strong>🐧 Linux / Bash 4+ &amp; 5.2 only (run on Ubuntu / WSL2 — does NOT run on macOS <code>/bin/bash</code> 3.2):</strong></p>
<p>Your production VPS (Ubuntu 24.04) runs <code>bash 5.2</code> and <code>/bin/sh -&gt; dash</code>. If you try these on a separate Ubuntu/WSL2 machine, re-run the setup block from <strong>🧰 Setup</strong> on that machine first and then <code>cd ~/lab-lnx-6</code> (snippet 3 reads <code>config/hosts.txt</code>). Do not run these on macOS <code>/bin/bash</code> 3.2, where <code>declare -l</code>, <code>&#36;{s^^}</code>, <code>&#36;{v@Q}</code>, and <code>mapfile</code> return errors:</p>
<pre><code class="language-bash"># 1. Bash 4+/5.1+ case conversion, declare -l, and @Q shell-safe quoting (Lessons 6.1 &amp; 6.3)
declare -l low="LabFlow-V2"
echo "$low"
s="deployment"
echo "&#36;{s^^} | &#36;{s,,} | &#36;{s^}"
v="it's &#92;"x&#92;" &#92;$y"
echo "&#36;{v@Q}"

# 2. Bash 5.2 patsub_replacement trap: unquoted &amp; in replacement expands to matched text! (Lesson 6.3)
q="a=1&amp;b=2"; u="x?QUERY"
echo "&#36;{u/QUERY/$q}"
echo "&#36;{u/QUERY/"$q"}"

# 3. mapfile -t: read lines into an array cleanly without a loop (Bash 4+, Lesson 6.5)
mapfile -t hosts &lt; config/hosts.txt
hosts=("&#36;{hosts[@]%$'&#92;r'}")
echo "count=&#36;{#hosts[@]} first=[&#36;{hosts[0]}]"

# 4. Ubuntu /bin/sh is dash — rejects == inside [ ] and [[ ]] (Lesson 6.4)
sh -c '[ a == a ] &amp;&amp; echo ok'
sh -c '[[ a == a ]]'

# 5. GNU df --output=pcent vs portable df -P (Lesson 6.4)
df --output=pcent / | tail -1 | tr -dc 0-9; echo "%"</code></pre>
<p>Note on snippet 3: <code>mapfile -t</code> strips only <code>&#92;n</code>, leaving Windows <code>&#92;r</code> inside elements of <code>hosts</code> (which would move the cursor back to column 0 and make <code>]</code> overwrite the <code>c</code> of <code>count</code>), so <code>hosts=("&#36;{hosts[@]%$'&#92;r'}")</code> strips trailing <code>&#92;r</code> from every element before printing.</p>
<p><strong>Expected output</strong> (real run on Ubuntu 26.04; the last line is your own disk usage, so it will differ. Read again in <a href="/courses/linux-bash/learn?lessonSlug=lnx-6-3-khai-trien-tham-so">Lesson 6.3</a> and <a href="/courses/linux-bash/learn?lessonSlug=lnx-6-4-ma-thoat-dieu-kien">Lesson 6.4</a> — note how on macOS <code>/bin/bash</code> 3.2, <code>&#36;{u/QUERY/$q}</code> prints <code>x?a=1&amp;b=2</code>, whereas Bash 5.2 and newer turns <code>&amp;</code> into <code>QUERY</code> unless <code>"$q"</code> is quoted!):</p>
<pre><code class="language-text">labflow-v2
DEPLOYMENT | deployment | Deployment
'it'&#92;''s "x" $y'
x?a=1QUERYb=2
x?a=1&amp;b=2
count=4 first=[  web-01]
sh: 1: [: a: unexpected operator
sh: 1: [[: not found
1%</code></pre>
</div>

<h3>⚠️ Common mistakes</h3>
<div class="pitfall co-tieu-de"><p><strong>Trap — Testing a Bash script by pasting lines into macOS <code>zsh</code>.</strong> macOS terminals open in <code>zsh</code> by default. In <code>zsh</code>, unquoted <code>$v</code> does NOT word-split, <code>{1..$n}</code> works, <code>$((08))</code> equals <code>8</code>, and arrays start at index <code>1</code>. A snippet that looks fine in your Mac terminal can explode immediately when run by <code>#!/usr/bin/env bash</code> on Ubuntu CI. <strong>Fix:</strong> Always test scripts with <code>bash script.sh</code> (never paste into <code>zsh</code> and never run <code>sh script.sh</code>).</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — Writing <code>local out=$(risky_cmd) || return 1</code> inside a function.</strong> Bash runs <code>risky_cmd</code>, passes its output to the builtin <code>local</code>, and sets <code>$?</code> to the exit status of <code>local</code> — which is ALWAYS <code>0</code>! The failure disappears completely and <code>return 1</code> never executes. <strong>Fix:</strong> Split declaration and assignment onto two lines: <code>local out</code> followed by <code>out=$(risky_cmd) || return 1</code>.</p></div>
<ul>
<li><strong>Symptom:</strong> Script prints <code>bash: name: command not found</code> on line <code>name = "Binh"</code>. <strong>Cause:</strong> Spaces around <code>=</code> make Bash parse <code>name</code> as a command with arguments <code>=</code> and <code>Binh</code>. <strong>Fix:</strong> Write <code>name="Binh"</code> with zero spaces around <code>=</code>.</li>
<li><strong>Symptom:</strong> <code>[ $a &gt; $b ]</code> silently prints "true" AND creates an empty file named <code>9</code> in your working directory! <strong>Cause:</strong> Inside POSIX <code>[ ]</code>, unescaped <code>&gt;</code> is a stdout redirection operator, not a comparison; inside <code>[[ ]]</code>, <code>&gt;</code> is lexicographic string comparison where <code>"10" &lt; "9"</code>. <strong>Fix:</strong> Use <code>(( a &gt; b ))</code> for integer comparisons after validating digits with <code>[[ $a =~ ^[0-9]+$ ]]</code>.</li>
<li><strong>Symptom:</strong> <code>cat file | while read -r line; do ((n++)); done; echo "$n"</code> always prints <code>0</code>, and the last line disappears. <strong>Cause:</strong> The pipe runs <code>while</code> in a subshell (so <code>n</code> dies when the loop ends), and <code>read</code> returns exit status <code>1</code> when hitting EOF without a trailing newline. <strong>Fix:</strong> Redirect into the loop and test non-empty partial lines: <code>while IFS= read -r line || [[ -n $line ]]; do ... done &lt; file</code> (or <code>&lt; &lt;(cmd)</code> for command output).</li>
<li><strong>Symptom:</strong> <code>&#36;{s:-4}</code> prints the entire string instead of its last 4 characters. <strong>Cause:</strong> Without a space before <code>-4</code>, Bash parses <code>:-</code> as the default-value operator! <strong>Fix:</strong> Always put a space before negative offsets: <code>&#36;{s: -4}</code>.</li>
<li><strong>Symptom:</strong> Script passes on clean test filenames (<code>a.txt</code>, <code>b.txt</code>) then blows up in production when a user uploads <code>Bao cao Q3.pdf</code> or a file starting with <code>-</code>. <strong>Cause:</strong> Unquoted variable/<code>$(ls)</code> word splitting and option parsing. <strong>Fix:</strong> Iterate over globs (<code>for f in uploads/*</code> + <code>[[ -e $f ]] || continue</code>), double-quote every <code>"$f"</code>, and pass <code>--</code> before paths (<code>rm -- "$f"</code>).</li>
</ul>

<h3>💡 Hints</h3>
<details><summary>Hint 1 — Thinking direction (no syntax spoilers)</summary>
<p><strong>For Task 4C (<code>preflight-todo.sh</code>):</strong> Treat your script like an airport security checkpoint: check argument count first, check the allowed environment names second, verify the disk percentage is genuinely numeric BEFORE comparing it against 90, and check the config file attributes before comparing file timestamps. Every failed check should speak to stderr and exit immediately with the right convention (<code>2</code> for bad usage/arguments, <code>1</code> for runtime/environment failure).</p>
<p><strong>For Task 6 (<code>release-packager-broken.sh</code>):</strong> Read each <code>FAIL</code> line as a direct clue to one Chapter 6 lesson: CHECK 1 is about number bases and integer division order (Lesson 6.1); CHECK 2 is about why you must never loop over <code>ls</code> output (Lesson 6.2 &amp; 6.5); CHECK 3 is about the difference between "unset" and "empty" plus text vs numeric comparison (Lesson 6.3 &amp; 6.4); CHECK 4 combines three separate line-reading bugs on a Windows-edited file (Lesson 6.5); CHECK 5 is about function variable visibility and which command sets <code>$?</code> (Lesson 6.1 &amp; 6.5).</p>
</details>

<details><summary>Hint 2 — Pinpointing the exact mechanism for each bug</summary>
<ul>
<li><strong>Task 4C:</strong> Use <code>case "$env_name" in staging|production) ;; *) ... ;; esac</code> for the environment check; store regex <code>re_digits='^[0-9]+$'</code> and test <code>[[ ! $disk_pct =~ $re_digits ]]</code> (unquoted RHS!); use <code>(( 10#$disk_pct &gt;= 90 ))</code>; combine file tests inside one <code>[[ ! -f $cfg_file || ! -s $cfg_file || ! -r $cfg_file ]]</code>; and compare timestamps with <code>[[ src/app.ts -nt dist/app.js ]]</code>.</li>
<li><strong>Task 6 CHECK 1:</strong> Leading <code>0</code> in <code>release_month="08"</code> is parsed as octal (invalid digit <code>8</code>), and integer division <code>60 / 80</code> truncates to <code>0</code> before multiplying by <code>100</code>. Force base-10 with <code>10#</code> before <code>$release_month</code>, and multiply by <code>100</code> BEFORE dividing by <code>total_chunks</code>.</li>
<li><strong>Task 6 CHECK 2:</strong> Unquoted <code>$(ls uploads)</code> undergoes word splitting (breaking spaces) and re-globbing (expanding literal <code>*</code>). Replace <code>for f in $(ls uploads)</code> with a direct glob <code>for f in uploads/*</code> plus the empty-glob guard <code>[[ -e $f ]] || continue</code> (note <code>$f</code> already includes the <code>uploads/</code> prefix!).</li>
<li><strong>Task 6 CHECK 3:</strong> Add the missing colon (<code>:?</code> instead of <code>?</code>) so empty <code>DATABASE_URL=</code> triggers the error, and replace <code>[[ "$used_pct" &gt; "$limit_pct" ]]</code> with numeric <code>(( used_pct &gt; limit_pct ))</code>.</li>
<li><strong>Task 6 CHECK 4:</strong> Three bugs stack up here: the pipe runs <code>while</code> in a subshell (so counters stay <code>0</code> in the parent shell), the final line lacks a trailing newline (so <code>read</code> returns <code>1</code> and drops <code>cache-01</code>), and Windows <code>&#92;r</code> sticks to <code>role</code> (so <code>"worker&#92;r" != "worker"</code>). Remove <code>cat config/targets.csv |</code> and feed the file with <code>done &lt; config/targets.csv</code>; add <code>|| [[ -n $host || -n $role ]]</code> to keep the final line; strip trailing carriage return from both fields using <code>&#36;{role%$'&#92;r'}</code>.</li>
<li><strong>Task 6 CHECK 5:</strong> Declare <code>local sum i</code> on its own line, then assign <code>sum=$(cat "$1" 2&gt;/dev/null) || return 1</code> on the next line.</li>
</ul>
</details>

<details><summary>Hint 3 — Near-solution code fragments</summary>
<pre><code class="language-bash"># Task 4C core checks:
re_digits='^[0-9]+$'
if [[ ! $disk_pct =~ $re_digits ]]; then ... exit 1; fi
if (( 10#$disk_pct &gt;= 90 )); then ... exit 1; fi
if [[ ! -f $cfg_file || ! -s $cfg_file || ! -r $cfg_file ]]; then ... exit 1; fi
[[ src/app.ts -nt dist/app.js ]] &amp;&amp; build_needed="yes"

# Task 6 CHECK 4 safe CSV loop:
while IFS=, read -r host role || [[ -n $host || -n $role ]]; do
  host="&#36;{host%$'&#92;r'}"
  role="&#36;{role%$'&#92;r'}"
  ...
done &lt; config/targets.csv

# Task 6 CHECK 5 safe function:
read_manifest() {
  local sum i
  sum=$(cat "$1" 2&gt;/dev/null) || return 1
  i=99
  : "$i"
  printf '%s&#92;n' "$sum"
}</code></pre>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<table>
<thead><tr><th>Criterion</th><th>Points</th><th>How to self-check</th></tr></thead>
<tbody>
<tr><td>Task 1 — Variables, arithmetic, <code>export</code> &amp; symlink <code>SCRIPT_DIR</code></td><td>1.5</td><td>Output shows <code>[labflow_v2]</code>, <code>right_pct=46%</code>, <code>base10_next=9</code>, <code>child_env</code> hiding unexported var, <code>read_r=[C:&#92;lab&#92;sync]</code>, and <code>naive_basename=bin</code> vs <code>real_basename=scripts</code>.</td></tr>
<tr><td>Task 2 — Quoting, 6-step order, arrays, <code>IFS</code> &amp; <code>[[ ]]</code> RHS</td><td>1.5</td><td><code>bad-wrap.sh</code> hits <code>argc=15</code> vs <code>good-wrap.sh</code> <code>argc=6</code>; array passes <code>[Bao cao Lab 06.pdf]</code> intact; <code>users.colon</code> parsed cleanly; <code>==</code>/<code>=~</code> unquoted matches while quoted fails.</td></tr>
<tr><td>Task 3 — Pure-Bash parameter expansion &amp; benchmark</td><td>1.5</td><td>3-state table matches; <code>:?</code> blocks empty <code>DATABASE_URL=</code>; <code>docker_tag=labflow:release-labflow-v2.2</code>; <code>utf8_len=5</code> vs <code>c_byte_len=9</code>; all 4 <code>LF_*</code> keys validated via <code>&#36;{!LF_@}</code>; pure Bash beats <code>basename</code>.</td></tr>
<tr><td>Task 4 — Exit codes, comparison traps &amp; <code>preflight-todo.sh</code></td><td>1.5</td><td>Measured <code>0/1/127/126/44</code> &amp; <code>PIPESTATUS</code> <code>1 0</code>; <code>preflight-todo.sh</code> passes all 7 cases (including <code>095</code>) with exact exit codes <code>2, 2, 1, 1, 1, 0, 1</code> and prints <code>PREFLIGHT_OK env=staging disk=42% build=yes</code>.</td></tr>
<tr><td>Task 5 — Safe loops, CRLF/LF/pipe/stdin fixes, <code>local</code> &amp; <code>xargs -P</code></td><td>1.5</td><td><code>find_print0_count=6</code>; <code>hosts.txt</code> reads <code>fixed_redirect_cnt=4</code> preserving spaces/backslashes/final line; <code>stdin_guarded_cnt=4</code>; <code>good_fn</code> returns <code>rc=1 caller_i=1</code>; <code>xargs -0 -P 4</code> completes all 4 items.</td></tr>
<tr><td>Task 6 — Repair all 5 bugs in <code>release-packager-broken.sh</code></td><td>2.5</td><td>Running <code>bash scripts/release-packager-broken.sh</code> prints <code>PASS</code> on CHECK 1–5, ends with <code>=== KET QUA: PASS=5 FAIL=0 ===</code>, and exits <code>0</code> (bonus: <code>shellcheck</code> reports 0 issues).</td></tr>
<tr><td><strong>Total</strong></td><td><strong>10</strong></td><td>All 6 tasks verified in <code>~/lab-lnx-6</code> with zero edits outside the lab directory.</td></tr>
</tbody>
</table>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
<p><strong>1. Complete reference solution for Task 4C (<code>scripts/preflight-todo.sh</code>):</strong></p>
<pre><code class="language-bash">#!/bin/bash
# Loi giai cho Nhiem vu 4C — Lab Chuong 6 (chot chan truoc deploy)
# Cach chay: bash scripts/preflight-todo.sh &lt;env&gt; &lt;disk_pct&gt; &lt;config_file&gt;

set -u

if [[ $# -ne 3 ]]; then
  echo "usage: $0 &lt;staging|production&gt; &lt;disk_pct&gt; &lt;config_file&gt;" &gt;&amp;2
  exit 2
fi

env_name="$1"
disk_pct="$2"
cfg_file="$3"

case "$env_name" in
  staging|production) ;;
  *)
    echo "error: invalid env: $env_name (expected staging or production)" &gt;&amp;2
    exit 2
    ;;
esac

re_digits='^[0-9]+$'
if [[ ! $disk_pct =~ $re_digits ]]; then
  echo "error: disk_pct must be a non-negative integer: $disk_pct" &gt;&amp;2
  exit 1
fi

if (( 10#$disk_pct &gt;= 90 )); then
  echo "error: disk usage too high (&#36;{disk_pct}% &gt;= 90%)" &gt;&amp;2
  exit 1
fi

if [[ ! -f $cfg_file || ! -s $cfg_file || ! -r $cfg_file ]]; then
  echo "error: config file missing, empty, or unreadable: $cfg_file" &gt;&amp;2
  exit 1
fi

build_needed="no"
if [[ src/app.ts -nt dist/app.js ]]; then
  build_needed="yes"
fi

echo "PREFLIGHT_OK env=&#36;{env_name} disk=&#36;{disk_pct}% build=&#36;{build_needed}"
exit 0</code></pre>
<p><strong>Why each decision matters:</strong> Using <code>exit 2</code> for wrong argument count or invalid <code>env</code> follows Unix CLI convention ("caller misuse"), while <code>exit 1</code> signals runtime/environment failure. Checking <code>[[ ! $disk_pct =~ $re_digits ]]</code> with an <em>unquoted</em> regex variable blocks non-numeric strings (and prevents arithmetic injection!) before <code>(( 10#$disk_pct &gt;= 90 ))</code> evaluates the number in base 10. Combining <code>-f</code>, <code>-s</code>, and <code>-r</code> guarantees the config is a real, non-empty, readable file, and <code>-nt</code> checks modification timestamps directly in Bash without calling <code>stat</code>.</p>

<p><strong>2. Complete reference solution for Task 6 (<code>scripts/release-packager-broken.sh</code>):</strong></p>
<pre><code class="language-bash">#!/bin/bash
# Loi giai cho Nhiem vu 6 — Lab Chuong 6 (da sua du 5 loi)
# Chay tu thu muc goc cua lab: bash scripts/release-packager-broken.sh

set -u

SCRIPT_DIR="$(cd "$(dirname "$0")" &amp;&amp; pwd)"
LAB_DIR="$(cd "$SCRIPT_DIR/.." &amp;&amp; pwd)"
cd "$LAB_DIR" || exit 1

PASS_COUNT=0
FAIL_COUNT=0

echo "=== Kiem tra quy trinh dong goi LabFlow v2.2 ==="

# ------------------------------------------------------------------
# PHAN 1: Ep he 10 bang 10# cho thang 08 va nhan truoc khi chia nguyen
# ------------------------------------------------------------------
release_month="08"
next_month=$((10#$release_month + 1))
month_rc=$?
done_chunks=60
total_chunks=80
progress_pct=$((done_chunks * 100 / total_chunks))

if (( month_rc == 0 &amp;&amp; next_month == 9 &amp;&amp; progress_pct == 75 )); then
  echo "CHECK 1 [arithmetic]: PASS (next_month=$next_month progress=&#36;{progress_pct}%)"
  PASS_COUNT=$((PASS_COUNT + 1))
else
  echo "CHECK 1 [arithmetic]: FAIL (rc=$month_rc next_month=[$next_month] progress=&#36;{progress_pct}%)"
  FAIL_COUNT=$((FAIL_COUNT + 1))
fi

# ------------------------------------------------------------------
# PHAN 2: Lap qua glob truc tiep (khong dung $(ls)) + chot [[ -e ]]
# ------------------------------------------------------------------
found_files=0
missing_files=0
for f in uploads/*; do
  [[ -e $f ]] || continue
  found_files=$((found_files + 1))
done

if (( found_files == 6 &amp;&amp; missing_files == 0 )); then
  echo "CHECK 2 [uploads-glob]: PASS (found=$found_files missing=$missing_files)"
  PASS_COUNT=$((PASS_COUNT + 1))
else
  echo "CHECK 2 [uploads-glob]: FAIL (found=$found_files missing=$missing_files)"
  FAIL_COUNT=$((FAIL_COUNT + 1))
fi

# ------------------------------------------------------------------
# PHAN 3: Dung :? de chan ca bien rong va (( )) de so sanh so
# ------------------------------------------------------------------
blank_blocked=0
if ! (
  # shellcheck disable=SC1091
  . config/env.blank-url
  : "&#36;{DATABASE_URL:?DATABASE_URL is required}"
) &gt;/dev/null 2&gt;&amp;1; then
  blank_blocked=1
fi

used_pct=100
limit_pct=90
disk_blocked=0
if (( used_pct &gt; limit_pct )); then
  disk_blocked=1
fi

if (( blank_blocked == 1 &amp;&amp; disk_blocked == 1 )); then
  echo "CHECK 3 [config-disk-guard]: PASS (blank_blocked=1 disk_blocked=1)"
  PASS_COUNT=$((PASS_COUNT + 1))
else
  echo "CHECK 3 [config-disk-guard]: FAIL (blank_blocked=$blank_blocked disk_blocked=$disk_blocked)"
  FAIL_COUNT=$((FAIL_COUNT + 1))
fi

# ------------------------------------------------------------------
# PHAN 4: Chuyen huong &lt; thay vi ong dan, giu dong cuoi thieu &#92;n, go &#92;r
# ------------------------------------------------------------------
target_count=0
worker_seen=0
cache_seen=0
while IFS=, read -r host role || [[ -n $host || -n $role ]]; do
  host="&#36;{host%$'&#92;r'}"
  role="&#36;{role%$'&#92;r'}"
  target_count=$((target_count + 1))
  if [[ $role == "worker" ]]; then
    worker_seen=1
  fi
  if [[ $host == "cache-01" &amp;&amp; $role == "cache" ]]; then
    cache_seen=1
  fi
done &lt; config/targets.csv

if (( target_count == 4 &amp;&amp; worker_seen == 1 &amp;&amp; cache_seen == 1 )); then
  echo "CHECK 4 [csv-loop-crlf]: PASS (targets=$target_count worker=$worker_seen cache=$cache_seen)"
  PASS_COUNT=$((PASS_COUNT + 1))
else
  echo "CHECK 4 [csv-loop-crlf]: FAIL (targets=$target_count worker=$worker_seen cache=$cache_seen)"
  FAIL_COUNT=$((FAIL_COUNT + 1))
fi

# ------------------------------------------------------------------
# PHAN 5: Tach local sum ra dong rieng de giu $? va khai bao local i
# ------------------------------------------------------------------
read_manifest() {
  local sum i
  sum=$(cat "$1" 2&gt;/dev/null) || return 1
  i=99
  : "$i"
  printf '%s&#92;n' "$sum"
}

missing_caught=0
if ! read_manifest "manifests/does-not-exist.sha256" &gt;/dev/null; then
  missing_caught=1
fi

i=1
valid_sum=$(read_manifest "manifests/v2.2.sha256")
read_manifest "manifests/v2.2.sha256" &gt;/dev/null
caller_i_after="$i"

if (( missing_caught == 1 &amp;&amp; caller_i_after == 1 )) &amp;&amp; [[ -n $valid_sum ]]; then
  echo "CHECK 5 [function-local-rc]: PASS (missing_caught=1 caller_i=$caller_i_after)"
  PASS_COUNT=$((PASS_COUNT + 1))
else
  echo "CHECK 5 [function-local-rc]: FAIL (missing_caught=$missing_caught caller_i=$caller_i_after)"
  FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo "=== KET QUA: PASS=$PASS_COUNT FAIL=$FAIL_COUNT ==="
(( FAIL_COUNT == 0 ))</code></pre>
<p><strong>Why each of the 5 fixes works:</strong></p>
<ul>
<li><strong>CHECK 1:</strong> <code>10#$release_month</code> forces base-10 interpretation so <code>"08"</code> (August) never triggers an octal syntax error; multiplying <code>done_chunks * 100</code> before dividing by <code>total_chunks</code> avoids integer truncation to <code>0</code>.</li>
<li><strong>CHECK 2:</strong> <code>for f in uploads/*</code> lets Bash expand the glob directly into intact array-like words without word splitting or re-globbing the literal <code>*</code> file; <code>[[ -e $f ]] || continue</code> protects against empty directories where an unexpanded glob would survive as literal text.</li>
<li><strong>CHECK 3:</strong> <code>&#36;{DATABASE_URL:?...}</code> (with colon) treats both unset AND empty strings as errors, catching <code>DATABASE_URL=</code> in <code>.env</code>; <code>(( used_pct &gt; limit_pct ))</code> performs true integer comparison (<code>100 &gt; 90</code> is true) instead of lexicographic string comparison (<code>"100" &gt; "90"</code> is false).</li>
<li><strong>CHECK 4:</strong> Redirecting <code>done &lt; config/targets.csv</code> keeps the loop inside the current shell so counters survive; <code>|| [[ -n $host || -n $role ]]</code> processes the last row even without a trailing newline; <code>&#36;{host%$'&#92;r'}</code> and <code>&#36;{role%$'&#92;r'}</code> strip Windows CR characters in pure Bash.</li>
<li><strong>CHECK 5:</strong> Declaring <code>local sum i</code> first keeps <code>i=99</code> private to <code>read_manifest</code> (protecting the caller's <code>i=1</code>), and placing <code>sum=$(cat "$1" 2&gt;/dev/null) || return 1</code> on its own line preserves <code>cat</code>'s non-zero exit code instead of letting <code>local</code> overwrite <code>$?</code> with <code>0</code>.</li>
</ul>

<p><strong>Verified output of the repaired script (<code>bash scripts/release-packager-broken.sh</code>):</strong></p>
<div class="out">=== Kiem tra quy trinh dong goi LabFlow v2.2 ===
CHECK 1 [arithmetic]: PASS (next_month=9 progress=75%)
CHECK 2 [uploads-glob]: PASS (found=6 missing=0)
CHECK 3 [config-disk-guard]: PASS (blank_blocked=1 disk_blocked=1)
CHECK 4 [csv-loop-crlf]: PASS (targets=4 worker=1 cache=1)
CHECK 5 [function-local-rc]: PASS (missing_caught=1 caller_i=1)
=== KET QUA: PASS=5 FAIL=0 ===</div>
</details>

<h3>🚀 Extra challenge</h3>
<ol>
<li><strong>Pure-Bash hostile-filename normaliser:</strong> Write a script <code>scripts/normalize-names.sh</code> that copies (do not delete!) all 6 files from <code>uploads/</code> into <code>out/clean-uploads/</code>, renaming each file using ONLY pure-Bash parameter expansion (no <code>sed</code>, no <code>basename</code>, no <code>tr</code> for spaces/quotes — replace spaces with <code>_</code>, strip single quotes, prefix leading-dash names with <code>file_</code>, and replace literal <code>*</code> with <code>star</code>). <strong>Done when:</strong> <code>out/clean-uploads/</code> has 6 files with identical byte contents and zero spaces, quotes, leading dashes, or asterisks in any filename.</li>
<li><strong>Portable <code>.env</code> schema validator:</strong> Write <code>scripts/check-env.sh &lt;env_file&gt;</code> that sources an env file in a subshell, iterates over all <code>&#36;{!LF_@}</code> variables to ensure none are empty, checks <code>LF_DB_PORT</code> is an integer between <code>1</code> and <code>65535</code> (using regex + <code>(( ))</code>), and verifies <code>DATABASE_URL</code> starts with <code>postgres://</code> using <code>[[ == postgres://* ]]</code>. <strong>Done when:</strong> It exits <code>0</code> on <code>config/env.staging</code>, exits <code>1</code> on <code>config/env.blank-url</code>, and exits <code>1</code> on a crafted copy where <code>LF_DB_PORT=99999</code> or <code>LF_DB_PORT=abc</code>.</li>
<li><strong>Bounded parallel checksum verifier:</strong> Generate 12 dummy files in <code>out/batch/</code> (including 3 filenames containing spaces), compute their SHA-256 checksums using <code>find out/batch -type f -print0 | xargs -0 -P 4 ...</code> (use <code>sha256sum</code> on Linux/macOS or <code>shasum -a 256</code>), and compare wall-clock time of <code>-P 1</code> vs <code>-P 4</code> when each item sleeps <code>0.15s</code>. <strong>Done when:</strong> All 12 files (including spaces) produce valid checksums and <code>-P 4</code> finishes noticeably faster than <code>-P 1</code>.</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p><strong>Where this shows up on the job:</strong> Every backend, DevOps, and OJT intern team writes and maintains wrapper scripts for CI/CD (GitHub Actions steps, Docker entrypoints using <code>exec "$@"</code>, migration wrappers, backup/cron jobs, and release checklists). Knowing Chapter 6 is the exact line between someone who blindly copy-pastes Stack Overflow one-liners and someone who can spot a subtle <code>local x=$(...)</code>, CRLF, or unquoted glob bug during a 3 a.m. incident or PR review. Next up, <a href="/courses/linux-bash/learn?lessonSlug=lnx-7-1-khung-script">Chapter 7</a> turns these fundamentals into hardened production scripts with <code>set -euo pipefail</code>, <code>trap</code>, and <code>shellcheck</code>; <a href="/courses/linux-bash/learn?lessonSlug=lnx-13-1-mang-mang-ket-hop">Chapter 13</a> adds associative arrays and advanced streams; and <a href="/courses/linux-bash/learn?lessonSlug=lnx-15-1-macos-zsh-bsd">Chapter 15</a> dives deeper into macOS <code>zsh</code>/BSD vs WSL2.</p>
<p><strong>Three interview questions you will actually hear:</strong></p>
<ol>
<li><strong>"Why do experienced engineers ban <code>for f in $(ls *.txt)</code> and insist on <code>"$@"</code> instead of <code>$@</code>?"</strong><br><em>Model answer:</em> Command substitution and unquoted <code>$@</code> pass through Bash's word splitting (on <code>IFS</code>) and pathname expansion (globbing). A single filename with a space breaks into multiple loop iterations, and a filename containing <code>*</code> expands into every file in the directory. Looping directly over a glob (<code>for f in *.txt</code> with <code>[[ -e $f ]] || continue</code>) or <code>find -print0 | while IFS= read -r -d '' f</code>, and forwarding arguments with <code>"$@"</code>, preserves every filename byte-for-byte.</li>
<li><strong>"Why did <code>cat file | while read -r line; do ((count++)); done; echo "$count"</code> print <code>0</code>?"</strong><br><em>Model answer:</em> In Bash, each stage of a pipeline runs in its own subshell. Incrementing <code>count</code> inside the right-hand subshell modifies a copy that vanishes when the loop exits. Feeding the loop via redirection (<code>done &lt; file</code>) or process substitution (<code>done &lt; &lt;(cmd)</code>) keeps <code>while</code> in the current shell so variable updates survive.</li>
<li><strong>"What is the bug in <code>local rev=$(git rev-parse HEAD) || return 1</code> inside a Bash function?"</strong><br><em>Model answer:</em> <code>local</code> is itself a command whose exit status overrides <code>$?</code> from the command substitution. Even if <code>git</code> fails, <code>local</code> succeeds with exit code <code>0</code>, so <code>|| return 1</code> never triggers. Always declare and assign on two separate lines: <code>local rev; rev=$(git rev-parse HEAD) || return 1</code>.</li>
</ol>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Word splitting</span><span class="v">Step 4 of Bash expansion: slicing unquoted expansion results into separate arguments along <code>IFS</code> characters; disabled by double quotes.</span></div>
<div class="kv"><span class="k">IFS (Internal Field Separator)</span><span class="v">Characters used to split fields (default: space, tab, newline); best overridden for a single command like <code>IFS=':' read -r ...</code>.</span></div>
<div class="kv"><span class="k">Parameter expansion</span><span class="v">Pure-Bash <code>&#36;{...}</code> operators for defaults (<code>:-</code>, <code>:?</code>), glob trimming (<code>#</code>, <code>%</code>), substitution (<code>/</code>, <code>//</code>), slicing, and indirect lookup (<code>&#36;{!v}</code>).</span></div>
<div class="kv"><span class="k">Command substitution</span><span class="v"><code>$(cmd)</code> runs <code>cmd</code> in a subshell, captures stdout, strips trailing newlines, lets stderr pass through, and preserves exit status in <code>$?</code>.</span></div>
<div class="kv"><span class="k">Exit status / PIPESTATUS</span><span class="v">0–255 number returned by every command (0 = success); <code>PIPESTATUS[@]</code> stores the exit code of every stage in the last pipeline.</span></div>
<div class="kv"><span class="k">Process substitution</span><span class="v"><code>&lt;(cmd)</code> exposes a command's stdout as a readable file path so <code>while read</code> stays in the parent shell instead of a pipe subshell.</span></div>
<div class="kv"><span class="k">CRLF</span><span class="v">Windows line ending (<code>&#92;r&#92;n</code>); Bash treats <code>&#92;r</code> as literal data unless stripped (<code>&#36;{v%$'&#92;r'}</code> or <code>dos2unix</code>) and inspected via <code>cat -vet</code>.</span></div>
<div class="kv"><span class="k">local scope</span><span class="v">Restricts a variable to the current Bash function; without <code>local</code>, every variable is global and can clobber callers.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Default to <code>"&#36;{var}"</code>, <code>$(cmd)</code>, <code>"$@"</code>, and <code>"&#36;{arr[@]}"</code> everywhere — double quotes shut down word splitting and globbing while braces lock variable boundaries.</li>
<li>Bash arithmetic is integer-only (multiply before dividing!) and treats leading <code>0</code> as octal — always write <code>10#$month</code> when parsing zero-padded dates, and validate digits with <code>[[ =~ ^[0-9]+$ ]]</code> before comparing numerically with <code>(( ))</code>.</li>
<li>Use pure-Bash <code>&#36;{VAR:?msg}</code> (with colon!) to fail fast on both unset and empty config, and use <code>#</code>/<code>##</code>/<code>%</code>/<code>%%</code>/<code>//</code> to avoid forking <code>basename</code>/<code>sed</code> inside loops.</li>
<li>Remember <code>if</code> runs a command and checks exit code <code>0</code>; use <code>[[ ]]</code> (never <code>[ ]</code>) in Bash scripts, keep the right-hand side of <code>==</code>/<code>=~</code> unquoted for patterns/regex, and never fake <code>if/else</code> with <code>a &amp;&amp; b || c</code>.</li>
<li>Never parse <code>$(ls)</code>: iterate globs with <code>[[ -e $f ]] || continue</code> or <code>find -print0</code>; read lines with <code>while IFS= read -r line || [[ -n $line ]]</code> fed by <code>&lt; file</code> or <code>&lt; &lt;(cmd)</code>, stripping <code>&#92;r</code> when files touch Windows.</li>
<li>Inside functions, declare every variable <code>local</code>, return status via <code>return</code> and data via stdout, and ALWAYS split <code>local out</code> and <code>out=$(cmd) || return 1</code> onto two lines.</li>
</ul>
<a class="link-card" href="https://www.gnu.org/software/bash/manual/bash.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">GNU Bash Reference Manual</span><span class="lc-sub">Authoritative specification for the 6-step expansion order, quoting, parameter expansion, conditional expressions, loops, and functions.</span></span>
</a>
<a class="link-card" href="https://man7.org/linux/man-pages/dir_section_1.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Linux man-pages — Section 1 (User Commands)</span><span class="lc-sub">Reference manual pages for bash, test, find, xargs, cat, tr, df, and readlink across standard Linux environments.</span></span>
</a>
<a class="link-card" href="https://man7.org/linux/man-pages/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Linux man-pages Project</span><span class="lc-sub">Full upstream documentation for Linux commands, exit conventions, locales, and environment inheritance.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Lab thực hành · Biến, dấu nháy, khai triển tham số, mã thoát, vòng lặp &amp; hàm</span>
<h2>Gia cố script phát hành và xử lý upload cho LabFlow bằng dấu nháy an toàn, khai triển Bash thuần, chốt chặn và vòng lặp</h2>
<p class="lead">Đưa toàn bộ kỹ năng Chương 6 vào một ca sự cố tối Chủ nhật trước buổi demo LabFlow v2.2: sửa ranh giới tên biến, phép chia số nguyên, bẫy tháng <code>08</code> hệ tám, phạm vi <code>export</code> và <code>SCRIPT_DIR</code> qua liên kết tượng trưng; thuần hoá phép cắt từ và nổ glob trên tên file hiểm ác của sinh viên bằng dấu nháy, mảng và <code>IFS</code> cục bộ; xử lý đường dẫn, URL, nhánh Git và biến cấu hình bằng khai triển tham số Bash thuần (và tự đo tốc độ so với <code>basename</code>); nắm chắc mã thoát, <code>PIPESTATUS</code>, <code>[[ ]]</code>, so sánh số <code>(( ))</code> và chốt chặn <code>case</code>; triệt tiêu mất dữ liệu âm thầm từ ống dẫn, ký tự CRLF của Windows, dòng cuối thiếu xuống dòng, lệnh nuốt stdin và quên <code>local</code>; và cuối cùng tự tay chẩn đoán, sửa sạch 5 lỗi thật trong một script đóng gói phát hành bị hỏng.</p>

<h3>🎬 Bối cảnh</h3>
<p>Nối tiếp phần xử lý tiến trình và tín hiệu ở Lab Chương 5 cho đồ án SWP391 <strong>LabFlow</strong> (Express + TypeScript + Next.js + Prisma + PostgreSQL + Redis đứng sau nginx trên VPS Ubuntu 24.04), tối Chủ nhật lúc chạy thử quy trình phát hành <strong>LabFlow v2.2</strong>, cả chuỗi 5 lỗi script Bash bùng ra cùng lúc:</p>
<blockquote><p>"Script phụ trợ phát hành in ra tiền tố rỗng thay vì <code>labflow_v2</code>, báo tiến độ <code>0%</code> dù đã tải lên 37/80 mảnh, sập mỗi khi sang tháng Tám vì <code>month=08</code>, làm mất biến <code>RELEASE_STAGE</code> trong bước con, và trỏ nhầm thư mục gốc khi gọi qua liên kết tượng trưng trong <code>bin/</code>. Tệ hơn, giảng viên và sinh viên tải lên các file mang tên <code>Bao cao Lab 06.pdf</code>, <code>it's draft.txt</code>, <code>-n</code> và cả một file tên đúng chữ <code>*</code> — script bọc thiếu nháy cắt nát dấu cách và làm <code>*</code> nổ tung ra cả thư mục! Cùng lúc đó, một biến <code>DATABASE_URL=</code> để trống lọt qua chốt kiểm, phép so chuỗi để mức đĩa <code>100%</code> vượt qua ngưỡng <code>90%</code>, còn file <code>hosts.txt</code>/<code>targets.csv</code> do bạn cùng nhóm sửa bằng Notepad trên Windows vừa rớt mất máy cuối cùng vừa dính ký tự ẩn <code>&#92;r</code> làm hỏng hết phép khớp vai trò. Cần viết lại chốt chặn trước deploy và sửa sạch 5 lỗi trong <code>scripts/release-packager-broken.sh</code> trước buổi demo sáng mai."</p></blockquote>
<p>Thời lượng dự kiến: <strong>60–90 phút</strong>. Mọi nhiệm vụ chạy an toàn trọn vẹn trong thư mục riêng <code>~/lab-lnx-6</code>, <strong>không dùng <code>sudo</code></strong>, không gọi lệnh <code>docker</code>, không nối mạng ngoài và không đụng tới bất kỳ file nào ngoài thư mục lab.</p>
<p>Lab này luyện trọn bộ 5 bài của Chương 6: <a href="/courses/linux-bash/learn?lessonSlug=lnx-6-1-bien-thay-the-lenh">6.1 — Biến, thay thế lệnh và số học</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-6-2-dau-nhay">6.2 — Dấu nháy: luật duy nhất làm script thôi vỡ</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-6-3-khai-trien-tham-so">6.3 — Khai triển tham số: xử lý chuỗi mà không phải rời khỏi bash</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-6-4-ma-thoat-dieu-kien">6.4 — Mã thoát, điều kiện và case</a>, và <a href="/courses/linux-bash/learn?lessonSlug=lnx-6-5-vong-lap-ham">6.5 — Vòng lặp và hàm</a>.</p>

<div class="note-ct"><p><strong>Sự cố thật trên cuongthai.com đứng sau lab này:</strong> Trên chính <strong>cuongthai.com</strong> (Cloudflare → nginx → Docker Compose trên một VPS 6 GB), ba sự cố thật gắn thẳng với thói quen viết script của Chương 6: (1) ngày <strong>23/09/2026</strong>, script deploy đẩy <code>HEAD</code> tại thời điểm đẩy thay vì chốt mã commit (SHA) vào biến ngay từ lúc bắt đầu — khiến 26 commit chưa deploy lọt lên GitHub (cách sửa: gán SHA một lần ngay đầu script và chỉ đẩy đúng SHA đó); (2) ngày <strong>10/10/2026</strong>, chạy dev/test ở máy cá nhân với khoá R2 thật khiến rác test nằm trên bucket production (phải dọn tay 98 tệp), và một lượt chạy tự động gửi email báo cáo thật ra ngoài gây hàng chục thư bị trả về tới địa chỉ giả (cách sửa thực tế là dựng "hộp cát" lưu trữ và email khi không phải production — ở chế độ test thì bắt buộc và tự bật; bài học là ngay cả khi biến đã đặt và khác rỗng, nó vẫn có thể trỏ nhầm môi trường nếu không cô lập ngữ cảnh chạy); và (3) ngày <strong>18/08/2026</strong>, dựng nhầm Dockerfile làm API chết 502 khoảng bảy phút, chứng minh mọi chốt kiểm trước deploy phải dừng ồn ào với mã thoát khác 0 trước khi cho phép phát hành. Đọc thêm liên hệ thực tế ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-3-env-khong-phai-mot-dinh-dang">Deploy lên VPS 4.3 (tệp .env)</a>, <a href="/courses/git/learn?lessonSlug=git-14-4-windows-crlf">Git &amp; GitHub 14.4 (CRLF trên Windows)</a>, <a href="/courses/docker/learn?lessonSlug=dk-4-3-cmd-entrypoint">Docker 4.3 (entrypoint <code>exec "$@"</code>)</a> và <a href="/courses/github-actions/learn?lessonSlug=ga-2-4-buoc-ma-thoat">GitHub Actions 2.4 (mã thoát trong CI)</a>.</p></div>

<div class="callout ok"><p><strong>Năm liên tưởng đời thường nên giữ trong đầu suốt lab này:</strong> (1) <strong>Biến môi trường (environment variable, <code>export</code>)</strong>: tờ giấy dặn dò dán lên kẹp hồ sơ trao cho người ca sau lúc <code>fork</code> — biến shell chỉ nằm trong túi bạn, chỉ biến đã <code>export</code> mới được chép sang ca sau, và người ca sau có viết thêm gì lên bản sao của họ cũng không bao giờ quay ngược lại tờ giấy của bạn. (2) <strong>Thứ tự khai triển 6 bước &amp; dấu nháy (quoting)</strong>: Bash là dây chuyền đóng gói viết lại dòng lệnh TRƯỚC khi chương trình thật chạy; cặp nháy kép <code>"..."</code> là lớp băng keo quấn kín kiện hàng để dao cắt từ (word splitting, bước 4) và máy nổ glob (pathname expansion, bước 5) không rạch tung gói hàng hay biến dấu <code>*</code> thành mọi file trong phòng. (3) <strong>Khai triển tham số Bash thuần (parameter expansion, <code>&#36;{...}</code>)</strong>: dùng con dao đa năng có sẵn trong túi thay vì gọi xe giao hàng ngoài (khởi chạy tiến trình mới cho <code>basename</code>/<code>sed</code>) ở mỗi vòng lặp. (4) <strong>Mã thoát (exit status) &amp; <code>if</code></strong>: mọi lệnh xong việc đều trả lại một phiếu số — <code>0</code> là "xong êm đẹp", còn <code>1–255</code> là các mã lỗi cụ thể; <code>if</code> không xét giá trị đúng/sai kiểu lập trình, nó CHẠY THẬT một lệnh rồi nhìn xem phiếu trả về có phải số <code>0</code> hay không. (5) <strong>Shell con trong ống dẫn (pipe subshell)</strong>: nhờ trợ lý sang phòng khác kiểm kho hộ — kiểm xong phòng đóng cửa, sổ đếm của trợ lý biến mất theo; hãy chuyển hướng <code>&lt; file</code> hoặc <code>&lt; &lt;(lệnh)</code> để chính BẠN cầm sổ đếm trong shell hiện tại.</p></div>

<div class="callout warn"><p><strong>Góc bảo mật &amp; kẻ xấu lợi dụng chỗ này thế nào:</strong> Ba lỗ hổng thật mọc thẳng từ các lỗi Chương 6: (1) <strong>tiêm tham số &amp; vũ khí hoá glob (argument injection &amp; globbing)</strong> — kẻ xấu tải lên một file tên <code>-rf</code> hoặc truyền chuỗi <code>*</code> vào lệnh thiếu nháy <code>rm $file</code> có thể biến script dọn rác thành lệnh xoá sạch cả thư mục (luôn nháy kép <code>"$file"</code> và chặn cờ bằng <code>--</code>); (2) <strong>tiêm lệnh qua biểu thức số học chưa kiểm</strong> — trong <code>(( ))</code> và <code>[[ $a -gt $b ]]</code> của Bash, một chuỗi lạ từ người dùng được hiểu như tên biến/biểu thức số học (một giá trị cố tình chế kiểu <code>x[$(lệnh)]</code> có thể chạy lệnh thật!), nên LUÔN kiểm chữ số bằng <code>[[ $val =~ ^[0-9]+$ ]]</code> trước khi so sánh số; và (3) <strong>lách chốt kiểm biến rỗng</strong> — viết <code>&#36;{DATABASE_URL?missing}</code> thiếu dấu hai chấm sẽ âm thầm cho qua dòng <code>DATABASE_URL=</code> rỗng trong file <code>.env</code>, để script chạy tiếp với thông số trắng (luôn dùng <code>:?</code>).</p></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Nhiệm vụ 1</span><span class="lz-t">Biến &amp; số học (6.1)</span><span class="lz-d">Sửa <code>&#36;{app}_v2</code>, chia nguyên <code>%</code>, hệ tám <code>10#08</code>, <code>export</code> vs biến shell, <code>declare -i</code>, <code>read -r</code> và symlink <code>SCRIPT_DIR</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 2</span><span class="lz-t">Dấu nháy &amp; mảng (6.2)</span><span class="lz-d">Tái hiện cắt từ + nổ glob trên <code>uploads/</code>, soi 6 bước khai triển, dựng lệnh bằng mảng &amp; <code>IFS</code> cục bộ, thử nháy vế phải <code>[[ ]]</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 3</span><span class="lz-t">Khai triển (6.3)</span><span class="lz-d">Thử 3 trạng thái (<code>:-</code>/<code>-</code>/<code>:?</code>/<code>:+</code>), xén path/URL/ref bằng <code>#</code>/<code>%</code>/<code>//</code>, cắt lát &amp; locale UTF-8, duyệt <code>&#36;{!LF_@}</code>, đo tốc độ với <code>basename</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 4</span><span class="lz-t">Mã thoát &amp; chốt (6.4)</span><span class="lz-d">Đo <code>0/1/126/127/44</code> &amp; <code>PIPESTATUS</code>, chứng minh bẫy <code>a &amp;&amp; b || c</code> và <code>"10" &lt; "9"</code>, hoàn thiện <code>scripts/preflight-todo.sh</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 5</span><span class="lz-t">Vòng lặp &amp; hàm (6.5)</span><span class="lz-d">Sửa <code>{1..$n}</code>, glob, <code>find -print0</code>, bẫy CRLF + thiếu LF + pipe + nuốt stdin trên <code>hosts.txt</code>, <code>local</code> và <code>xargs -0 -P 4</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 6</span><span class="lz-t">Sửa script đóng gói</span><span class="lz-d">Chẩn đoán &amp; sửa sạch 5 lỗi Chương 6 trong <code>scripts/release-packager-broken.sh</code> (2 <code>TODO</code>, 3 không gắn nhãn) → <code>PASS=5 FAIL=0</code>.</span></div>
</div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Bước 1 · Ngoặc nhọn (brace expansion)</span><span class="lz-v"><code>{api,worker}.log</code> và <code>{1..5}</code> chạy ĐẦU TIÊN — trước cả khi biến tồn tại (nên <code>{1..$n}</code> giữ nguyên chữ trong Bash).</span></div>
<div class="lz-layer"><span class="lz-k">Bước 2 · Dấu ngã (tilde expansion)</span><span class="lz-v"><code>~</code> không nháy nở thành <code>$HOME</code>; <code>"~/x"</code> có nháy thì giữ nguyên chữ.</span></div>
<div class="lz-layer"><span class="lz-k">Bước 3 · $biến, &#36;{...}, $(...), $((...))</span><span class="lz-v">Khai triển tham số, thay thế lệnh và số học chạy từ trái sang phải; kết quả KHÔNG nở ngoặc nhọn lại lần nữa.</span></div>
<div class="lz-layer"><span class="lz-k">Bước 4 · Cắt từ (word splitting, IFS)</span><span class="lz-v">CHỈ kết quả không nháy của Bước 3 bị cắt theo <code>IFS</code> (dấu cách, tab, xuống dòng). <strong>Nháy kép tắt bước này.</strong></span></div>
<div class="lz-layer"><span class="lz-k">Bước 5 · Glob (pathname expansion)</span><span class="lz-v"><code>*</code>, <code>?</code>, <code>[...]</code> không nháy nở thành các tên file khớp. <strong>Nháy kép tắt bước này.</strong></span></div>
<div class="lz-layer"><span class="lz-k">Bước 6 · Bỏ dấu nháy (quote removal)</span><span class="lz-v">Dấu nháy cú pháp bị gỡ sau cùng — chương trình được chạy không bao giờ thấy cặp nháy bạn gõ.</span></div>
</div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<p>Hoàn thành lab này, bạn có thể tự tin nói:</p>
<ul>
<li>Tôi giải thích được từng bước trong thứ tự khai triển 6 bước của Bash và đoán đúng trước khi bấm Enter xem một biến, <code>$(...)</code> hay <code>$@</code> thiếu nháy sẽ nở ra những tham số nào.</li>
<li>Tôi tránh được các bẫy số học kinh điển của Bash (chia nguyên cắt phần lẻ, số 0 đầu hệ tám như <code>08</code>), phân biệt rõ biến shell với biến môi trường <code>export</code>, và tìm đúng thư mục thật của script qua liên kết tượng trưng bằng <code>readlink -f</code>.</li>
<li>Tôi biết cắt, xén, thay thế, đo độ dài và kiểm biến cấu hình theo tiền tố ngay trong Bash thuần (<code>&#36;{...}</code>) mà không cần gọi <code>basename</code>/<code>sed</code> trong vòng lặp, đồng thời biết tính năng nào đòi Bash 4+/5.2 so với Bash 3.2 di động.</li>
<li>Tôi viết được chốt chặn đầu script (guard clause) chặt chẽ bằng <code>case</code>, <code>[[ ]]</code>, regex <code>=~</code> + <code>BASH_REMATCH</code>, so sánh số <code>(( ))</code> và các phép thử file (<code>-f</code>, <code>-s</code>, <code>-r</code>, <code>-nt</code>) trả đúng mã thoát theo quy ước (<code>0</code>, <code>1</code>, <code>2</code>).</li>
<li>Tôi lặp an toàn qua tên file hiểm ác (glob + <code>[[ -e ]]</code>, <code>find -print0</code>) và file văn bản từ Windows (<code>while IFS= read -r ... || [[ -n ... ]]</code> + gỡ <code>&#92;r</code> + chuyển hướng <code>&lt; file</code> / <code>&lt; &lt;(lệnh)</code>), viết hàm chuẩn với <code>local</code> và tách dòng <code>local out; out=$(...) || return 1</code>, và chạy song song có giới hạn bằng <code>xargs -0 -P</code>.</li>
</ul>
<div class="callout ok"><p><strong>Tiêu chí đạt cả lab:</strong></p>
<ul>
<li><strong>Nhiệm vụ 1:</strong> Tái hiện được <code>[$app_v2]</code> vs <code>[&#36;{app}_v2]</code>, sửa <code>0%</code> → <code>46%</code> và <code>08</code> → <code>9</code> bằng <code>10#</code>, chứng minh phạm vi biến shell vs <code>export</code> bằng <code>declare -p</code>, giữ nguyên gạch chéo ngược với <code>read -r</code>, và thấy <code>naive_basename=bin</code> vs <code>real_basename=scripts</code> qua liên kết <code>bin/labflow-meta</code>.</li>
<li><strong>Nhiệm vụ 2:</strong> Chứng kiến <code>bad-wrap.sh</code> phá 6 file hiểm ác thành <code>argc=15</code> còn <code>good-wrap.sh</code> giữ nguyên <code>argc=6</code>, dựng mảng tham số an toàn, tách <code>config/users.colon</code> bằng <code>IFS=':'</code> cục bộ, và xác nhận đặt nháy vế phải của <code>==</code> hay <code>=~</code> trong <code>[[ ]]</code> sẽ tắt chế độ khớp mẫu/regex.</li>
<li><strong>Nhiệm vụ 3:</strong> In đúng bảng 3 trạng thái (<code>unset</code>/<code>empty</code>/<code>set</code>), chặn được <code>DATABASE_URL=</code> rỗng bằng <code>:?</code>, dựng đúng <code>labflow:release-labflow-v2.2</code> từ nhánh Git, đo <code>utf8_len=5</code> vs <code>c_byte_len=9</code> trên chữ <code>đường</code>, duyệt đủ 4 biến <code>&#36;{!LF_@}</code> gián tiếp, và thấy Bash thuần vượt xa <code>basename</code> trong <code>bin/bench-basename.sh</code>.</li>
<li><strong>Nhiệm vụ 4:</strong> Đo thật mã <code>0/1/127/126/44</code> và <code>PIPESTATUS</code> <code>1 0</code>, chứng minh bẫy <code>a &amp;&amp; b || c</code> và <code>"10" &lt; "9"</code>, và hoàn thiện <code>scripts/preflight-todo.sh</code> vượt qua cả 7 ca thử (mã thoát <code>2, 2, 1, 1, 1, 0, 1</code>, gồm cả ca <code>095</code> kiểm ép hệ mười <code>10#</code>).</li>
<li><strong>Nhiệm vụ 5 &amp; 6:</strong> Sửa trọn 4 bẫy đọc dòng trên <code>config/hosts.txt</code> (shell con của pipe, CRLF, thiếu LF cuối, lệnh nuốt stdin), chứng minh <code>local</code> và tách 2 dòng <code>local out; out=$(...) || return 1</code>, chạy song song 4 mục bằng <code>xargs -0 -P 4</code>, và sửa sạch 5 lỗi trong <code>scripts/release-packager-broken.sh</code> để in <code>PASS=5 FAIL=0</code> và thoát mã <code>0</code>.</li>
</ul></div>

<h3>🧰 Chuẩn bị</h3>
<p><strong>Tương thích macOS và Ubuntu / WSL2:</strong> Toàn bộ 6 nhiệm vụ thực hành chạy trơn tru trên cả <strong>macOS</strong> (<code>/bin/bash</code> 3.2.57, công cụ BSD, Python 3) lẫn <strong>Ubuntu / WSL2</strong> (đã kiểm trên 26.04: <code>bash</code> 5.3, Python 3; 24.04 dùng <code>bash</code> 5.2). Chú ý năm điểm khác nhau thật giữa các hệ mà lab đã xử lý rõ:</p>
<ul>
<li><strong>macOS <code>zsh</code> so với <code>bash</code>:</strong> Terminal macOS mặc định mở <code>zsh</code> (dấu nhắc kết thúc bằng <code>%</code>). <code>zsh</code> KHÔNG cắt từ với biến <code>$v</code> thiếu nháy, khai triển được <code>{1..$n}</code>, đọc <code>08</code> là hệ mười, và đánh chỉ số mảng từ <code>1</code>. Hãy gõ <code>bash</code> trước khi thực hành tương tác và luôn chạy script bằng <code>bash script.sh</code> — dán thử vào <code>zsh</code> sẽ cho cảm giác "chạy ngon" giả tạo!</li>
<li><strong>Bash 3.2 (macOS) so với Bash 4+/5.2 (Ubuntu/WSL2):</strong> <code>/bin/bash</code> sẵn trên macOS là bản 3.2 (năm 2007), KHÔNG có <code>declare -l/-u</code>, <code>&#36;{s^^}</code>/<code>&#36;{s,,}</code>, <code>&#36;{v@Q}</code>, chỉ số mảng âm <code>&#36;{a[-1]}</code>, <code>mapfile</code>/<code>readarray</code>, hay tuỳ chọn <code>patsub_replacement</code> (dấu <code>&amp;</code> trong <code>&#36;{v/a/b}</code>) của Bash 5.2. Các bước di động trong lab dùng <code>tr '[:upper:]' '[:lower:]'</code> và vòng <code>while IFS= read -r</code> để chạy giống nhau mọi máy; mọi tính năng Bash 4+/5.2 đều có phần riêng ở mục <strong>🐧 Chỉ Linux / Bash 4+ &amp; 5.2</strong> cuối phần Nhiệm vụ.</li>
<li><strong><code>cat -vet</code> so với <code>cat -A</code>:</strong> GNU Linux có <code>cat -A</code> (tương đương <code>-vET</code>), còn BSD <code>cat</code> trên macOS từ chối <code>-A</code> (<code>illegal option -- A</code>). Dùng <code>cat -vet</code> chạy giống hệt trên cả hai hệ để soi tab (<code>^I</code>), ký tự CR của Windows (<code>^M</code>) và dấu cuối dòng (<code>$</code>).</li>
<li><strong>Mã thoát <code>ls</code> &amp; cờ <code>df</code>:</strong> Khi đường dẫn không tồn tại, BSD <code>ls</code> trên macOS thoát mã <code>1</code> còn GNU <code>ls</code> trên Ubuntu thoát mã <code>2</code>. Để đọc phần trăm đĩa, Ubuntu GNU có <code>df --output=pcent /</code> còn dạng di động chạy cả hai hệ là <code>df -P / | awk 'NR==2 {print $5}'</code>.</li>
<li><strong><code>sed -i</code> &amp; <code>/bin/sh</code>:</strong> Sửa tại chỗ trên GNU là <code>sed -i 's/&#92;r$//' file</code> còn trên BSD macOS là <code>sed -i '' 's/&#92;r$//' file</code> (gỡ trực tiếp trong Bash bằng <code>&#36;{line%$'&#92;r'}</code> khỏi cần <code>sed</code>). Trên Ubuntu, <code>/bin/sh</code> là <code>dash</code> (không có <code>[[ ]]</code>, không có <code>==</code> trong <code>[ ]</code>), còn trên macOS <code>/bin/sh</code> gọi <code>/bin/bash</code> 3.2 ở chế độ POSIX — luôn chạy script Bash bằng <code>bash</code>, đừng gọi <code>sh</code>.</li>
</ul>
<p>Mọi khối output mong đợi bên dưới đều là kết quả chạy thật trên <strong>Ubuntu 26.04 (WSL2), <code>bash</code> 5.3, tài khoản thường, không <code>sudo</code></strong>. Riêng con số mili-giây đo tốc độ ở Nhiệm vụ 3D sẽ khác tuỳ CPU/HĐH máy bạn; ngoài ra trên Ubuntu/WSL2 hoặc khi locale khác nhau (ví dụ <code>LC_ALL=C</code> xếp <code>./*</code> trước <code>./-n</code> và chữ hoa <code>Bao…</code> trước chữ thường <code>archive…</code>/<code>api</code>), thứ tự dòng ở 2A (glob <code>./*</code>) và 5D (<code>sort</code>) có thể khác — bạn chỉ cần đúng số <code>argc</code> và đủ tập tên file.</p>

<p><strong>1. Kiểm tra công cụ sẵn có trước khi bắt đầu.</strong> (Nếu dấu nhắc trên Mac kết thúc bằng <code>%</code>, gõ <code>bash</code> rồi Enter trước để vào Bash.)</p>
<pre><code class="language-bash">command -v bash python3 awk grep tr find xargs
bash --version | head -n 1</code></pre>

<p><strong>2. Dựng trọn bộ khởi đầu ngay trên máy bạn.</strong> Sao chép và chạy đúng một khối lệnh này — nó tạo thư mục <code>~/lab-lnx-6-setup</code> chứa đủ ba tệp khởi đầu (<code>preflight-todo.sh</code>, <code>release-packager-broken.sh</code>, <code>chuan-bi.sh</code>), dựng sân tập cô lập <code>~/lab-lnx-6</code>, rồi đi vào đó. <strong>Cảnh báo:</strong> Chạy lại khối này sẽ <strong>XOÁ</strong> toàn bộ bài bạn đã làm trong <code>~/lab-lnx-6</code> (gồm cả <code>scripts/preflight-todo.sh</code> và <code>scripts/release-packager-broken.sh</code> đã sửa); hãy sao lưu <code>~/lab-lnx-6/scripts/</code> trước nếu muốn dựng lại từ đầu:</p>
<pre><code class="language-bash">mkdir -p ~/lab-lnx-6-setup &amp;&amp; cd ~/lab-lnx-6-setup

cat &gt; preflight-todo.sh &lt;&lt;'PREFLIGHT_TODO_EOF'
#!/bin/bash
# Khung khoi dau cho Nhiem vu 4C — Lab Chuong 6 (chot chan truoc deploy)
# Cach chay: bash scripts/preflight-todo.sh &lt;env&gt; &lt;disk_pct&gt; &lt;config_file&gt;
#
# Yeu cau:
#   - TODO 1: kiem tra phai co dung 3 tham so; neu sai, in huong dan ra stderr va thoat ma 2
#   - TODO 2: chi chap nhan env la staging hoac production; gia tri khac in loi ra stderr va thoat ma 2
#   - TODO 3: kiem tra disk_pct chi gom chu so (khong de chu thuong bi tinh thanh 0) va nho hon 90;
#             neu khong hop le hoac &gt;= 90, in loi ra stderr va thoat ma 1
#   - TODO 4: kiem tra config_file ton tai, la file thuong, khac rong va doc duoc;
#             kiem tra src/app.ts co moi hon dist/app.js khong de gan build_needed=yes/no;
#             neu hop le het thi in "PREFLIGHT_OK env=&lt;env&gt; disk=&lt;disk&gt;% build=&lt;yes|no&gt;" va thoat 0

set -u

env_name="&#36;{1:-}"
disk_pct="&#36;{2:-}"
cfg_file="&#36;{3:-}"

# TODO 1..4: viet cac chot chan o day
echo "TODO: chua cai dat chot chan preflight (env=$env_name disk=$disk_pct cfg=$cfg_file)" &gt;&amp;2
exit 1
PREFLIGHT_TODO_EOF

cat &gt; release-packager-broken.sh &lt;&lt;'PACKAGER_BROKEN_EOF'
#!/bin/bash
# Script dong goi ban phat hanh BI HONG (co y) cho Nhiem vu 6 — Lab Chuong 6
# Chay tu thu muc goc cua lab: bash scripts/release-packager-broken.sh
# Co 5 loi that cua Chuong 6: 2 loi gan nhan TODO, 3 loi KHONG gan nhan de ban tu chan doan!

set -u

SCRIPT_DIR="$(cd "$(dirname "$0")" &amp;&amp; pwd)"
LAB_DIR="$(cd "$SCRIPT_DIR/.." &amp;&amp; pwd)"
cd "$LAB_DIR" || exit 1

PASS_COUNT=0
FAIL_COUNT=0

echo "=== Kiem tra quy trinh dong goi LabFlow v2.2 ==="

# ------------------------------------------------------------------
# PHAN 1: Tinh thang ke tiep tu release_month="08" va % tien do (60/80)
# ------------------------------------------------------------------
release_month="08"
next_month=$( (echo $((release_month + 1))) 2&gt;&amp;1 )
month_rc=$?
done_chunks=60
total_chunks=80
progress_pct=$((done_chunks / total_chunks * 100))

if [ "$month_rc" -eq 0 ] &amp;&amp; [ "$next_month" = "9" ] &amp;&amp; [ "$progress_pct" -eq 75 ]; then
  echo "CHECK 1 [arithmetic]: PASS (next_month=$next_month progress=&#36;{progress_pct}%)"
  PASS_COUNT=$((PASS_COUNT + 1))
else
  echo "CHECK 1 [arithmetic]: FAIL (rc=$month_rc next_month=[$next_month] progress=&#36;{progress_pct}%)"
  FAIL_COUNT=$((FAIL_COUNT + 1))
fi

# ------------------------------------------------------------------
# PHAN 2: Dem tat ca 6 file trong uploads/ (co dau cach, nhay don, dau -, dau *)
# ------------------------------------------------------------------
found_files=0
missing_files=0
for f in $(ls uploads); do
  if [ -e "uploads/$f" ]; then
    found_files=$((found_files + 1))
  else
    missing_files=$((missing_files + 1))
  fi
done

if [ "$found_files" -eq 6 ] &amp;&amp; [ "$missing_files" -eq 0 ]; then
  echo "CHECK 2 [uploads-glob]: PASS (found=$found_files missing=$missing_files)"
  PASS_COUNT=$((PASS_COUNT + 1))
else
  echo "CHECK 2 [uploads-glob]: FAIL (found=$found_files missing=$missing_files)"
  FAIL_COUNT=$((FAIL_COUNT + 1))
fi

# ------------------------------------------------------------------
# PHAN 3: Chan cau hinh thieu/rong va chan o dia day
# TODO 1: CHECK 3 van cho qua DATABASE_URL rong trong config/env.blank-url
#         va khong chan duoc muc dia 100% khi nguong la 90%
# ------------------------------------------------------------------
blank_blocked=0
if ! (
  # shellcheck disable=SC1091
  . config/env.blank-url
  : "&#36;{DATABASE_URL?DATABASE_URL is required}"
) &gt;/dev/null 2&gt;&amp;1; then
  blank_blocked=1
fi

used_pct=100
limit_pct=90
disk_blocked=0
if [[ "$used_pct" &gt; "$limit_pct" ]]; then
  disk_blocked=1
fi

if [ "$blank_blocked" -eq 1 ] &amp;&amp; [ "$disk_blocked" -eq 1 ]; then
  echo "CHECK 3 [config-disk-guard]: PASS (blank_blocked=1 disk_blocked=1)"
  PASS_COUNT=$((PASS_COUNT + 1))
else
  echo "CHECK 3 [config-disk-guard]: FAIL (blank_blocked=$blank_blocked disk_blocked=$disk_blocked)"
  FAIL_COUNT=$((FAIL_COUNT + 1))
fi

# ------------------------------------------------------------------
# PHAN 4: Doc du 4 may trong config/targets.csv (co CRLF va thieu &#92;n cuoi)
# ------------------------------------------------------------------
target_count=0
worker_seen=0
cache_seen=0
cat config/targets.csv | while IFS=, read -r host role; do
  target_count=$((target_count + 1))
  if [ "$role" = "worker" ]; then
    worker_seen=1
  fi
  if [ "$host" = "cache-01" ] &amp;&amp; [ "$role" = "cache" ]; then
    cache_seen=1
  fi
done

if [ "$target_count" -eq 4 ] &amp;&amp; [ "$worker_seen" -eq 1 ] &amp;&amp; [ "$cache_seen" -eq 1 ]; then
  echo "CHECK 4 [csv-loop-crlf]: PASS (targets=$target_count worker=$worker_seen cache=$cache_seen)"
  PASS_COUNT=$((PASS_COUNT + 1))
else
  echo "CHECK 4 [csv-loop-crlf]: FAIL (targets=$target_count worker=$worker_seen cache=$cache_seen)"
  FAIL_COUNT=$((FAIL_COUNT + 1))
fi

# ------------------------------------------------------------------
# PHAN 5: Ham doc manifest phai bao loi khi file thieu va khong de bien dem i
# TODO 2: read_manifest khong tra loi khi file manifest khong ton tai,
#         va bien dem i cua vong goi bi nhay tu 1 thanh 99 sau khi goi ham
# ------------------------------------------------------------------
read_manifest() {
  local sum=$(cat "$1" 2&gt;/dev/null) || return 1
  i=99
  printf '%s&#92;n' "$sum"
}

missing_caught=0
if ! read_manifest "manifests/does-not-exist.sha256" &gt;/dev/null; then
  missing_caught=1
fi

i=1
valid_sum=$(read_manifest "manifests/v2.2.sha256")
read_manifest "manifests/v2.2.sha256" &gt;/dev/null
caller_i_after="$i"

if [ "$missing_caught" -eq 1 ] &amp;&amp; [ -n "$valid_sum" ] &amp;&amp; [ "$caller_i_after" -eq 1 ]; then
  echo "CHECK 5 [function-local-rc]: PASS (missing_caught=1 caller_i=$caller_i_after)"
  PASS_COUNT=$((PASS_COUNT + 1))
else
  echo "CHECK 5 [function-local-rc]: FAIL (missing_caught=$missing_caught caller_i=$caller_i_after)"
  FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo "=== KET QUA: PASS=$PASS_COUNT FAIL=$FAIL_COUNT ==="
[ "$FAIL_COUNT" -eq 0 ]
PACKAGER_BROKEN_EOF

cat &gt; chuan-bi.sh &lt;&lt;'CHUAN_BI_EOF'
#!/bin/bash
# Dung san tap RIENG cho Lab Chuong 6 (lnx-lab-6) — du an LabFlow v2.2
# Chay: bash chuan-bi.sh [thu-muc-dich]   (mac dinh: ./lab canh script)

set -eu

SCRIPT_DIR="$(cd "$(dirname "$0")" &amp;&amp; pwd)"
LAB_DIR="&#36;{1:-$SCRIPT_DIR/lab}"

# Rao an toan: chi xoa thu muc co ten lab hoac lab-lnx-6
case "$LAB_DIR" in
  /|"$HOME"|"")
    echo "LOI: tu choi xoa thu muc nguy hiem: $LAB_DIR" &gt;&amp;2
    exit 1
    ;;
  */lab|*/lab-lnx-6|lab|lab-lnx-6) ;;
  *)
    echo "LOI: thu muc dich phai ket thuc bang lab hoac lab-lnx-6: $LAB_DIR" &gt;&amp;2
    exit 1
    ;;
esac

rm -rf "&#36;{LAB_DIR:?}"
mkdir -p &#92;
  "$LAB_DIR/bin" &#92;
  "$LAB_DIR/uploads" &#92;
  "$LAB_DIR/config" &#92;
  "$LAB_DIR/logs" &#92;
  "$LAB_DIR/src" &#92;
  "$LAB_DIR/dist" &#92;
  "$LAB_DIR/manifests" &#92;
  "$LAB_DIR/scripts" &#92;
  "$LAB_DIR/out"

# 1. Cac cong cu nho trong bin/
cat &gt; "$LAB_DIR/bin/show-args.sh" &lt;&lt;'EOF'
#!/bin/bash
# In dung so luong va tung tham so nhan duoc (co nhay kep)
echo "argc=$#"
for a in "$@"; do
  printf '[%s]&#92;n' "$a"
done
EOF

cat &gt; "$LAB_DIR/bin/bad-wrap.sh" &lt;&lt;'EOF'
#!/bin/bash
# Script boc HONG (co y) dung $@ khong nhay cho Nhiem vu 2
SCRIPT_DIR="$(cd "$(dirname "$0")" &amp;&amp; pwd)"
# shellcheck disable=SC2068
"$SCRIPT_DIR/show-args.sh" $@
EOF

cat &gt; "$LAB_DIR/bin/good-wrap.sh" &lt;&lt;'EOF'
#!/bin/bash
# Script boc DUNG dung "$@" cho Nhiem vu 2
SCRIPT_DIR="$(cd "$(dirname "$0")" &amp;&amp; pwd)"
"$SCRIPT_DIR/show-args.sh" "$@"
EOF

cat &gt; "$LAB_DIR/bin/bench-basename.sh" &lt;&lt;'EOF'
#!/bin/bash
# Do toc do basename (fork tien trinh ngoai) so voi &#36;{p##*/} (Bash thuan) tren 300 vong
set -eu
p="/srv/labflow/uploads/bao-cao-v2.2.tar.gz"
n="&#36;{1:-300}"

t_ext=$(python3 - "$p" "$n" &lt;&lt;'PY'
import subprocess, sys, time
p, n = sys.argv[1], int(sys.argv[2])
t0 = time.perf_counter()
subprocess.run(
    ["/bin/bash", "-c", 'p="$1"; n="$2"; for ((i=0; i&lt;n; i++)); do basename "$p" &gt;/dev/null; done', "_", p, str(n)],
    check=True,
)
print(f"{(time.perf_counter() - t0)*1000:.1f}")
PY
)

t_pure=$(python3 - "$p" "$n" &lt;&lt;'PY'
import subprocess, sys, time
p, n = sys.argv[1], int(sys.argv[2])
t0 = time.perf_counter()
subprocess.run(
    ["/bin/bash", "-c", 'p="$1"; n="$2"; for ((i=0; i&lt;n; i++)); do x="&#36;{p##*/}"; done', "_", p, str(n)],
    check=True,
)
print(f"{(time.perf_counter() - t0)*1000:.1f}")
PY
)

ratio=$(python3 - "$t_ext" "$t_pure" &lt;&lt;'PY'
import sys
a, b = float(sys.argv[1]), max(float(sys.argv[2]), 0.1)
print(f"{a/b:.1f}")
PY
)

echo "iterations=$n basename_ms=$t_ext pure_bash_ms=$t_pure speedup=&#36;{ratio}x"
EOF

cat &gt; "$LAB_DIR/bin/fake-worker.sh" &lt;&lt;'EOF'
#!/bin/bash
# Tac vu mau chay 0.2 giay cho phan chay song song xargs -P (Nhiem vu 5D)
item="$1"
sleep 0.2
printf 'done:%s&#92;n' "$item"
EOF

cat &gt; "$LAB_DIR/scripts/release-meta.sh" &lt;&lt;'EOF'
#!/bin/bash
# Minh hoa khac biet SCRIPT_DIR khi goi qua lien ket tuong trung (Bai 6.1)
NAIVE_DIR="$(cd "$(dirname "&#36;{BASH_SOURCE[0]}")" &amp;&amp; pwd)"
REAL_PATH="$(readlink -f "&#36;{BASH_SOURCE[0]}")"
REAL_DIR="$(dirname "$REAL_PATH")"
echo "naive_basename=&#36;{NAIVE_DIR##*/}"
echo "real_basename=&#36;{REAL_DIR##*/}"
EOF

ln -s ../scripts/release-meta.sh "$LAB_DIR/bin/labflow-meta"

chmod +x &#92;
  "$LAB_DIR/bin/show-args.sh" &#92;
  "$LAB_DIR/bin/bad-wrap.sh" &#92;
  "$LAB_DIR/bin/good-wrap.sh" &#92;
  "$LAB_DIR/bin/bench-basename.sh" &#92;
  "$LAB_DIR/bin/fake-worker.sh" &#92;
  "$LAB_DIR/scripts/release-meta.sh"

# 2. Thu muc uploads/ voi 6 ten file hiem ac (dau cach, nhay don, dau -, dau *, nhieu cham)
printf 'LabFlow Q3 PDF report&#92;n' &gt; "$LAB_DIR/uploads/Bao cao Lab 06.pdf"
printf 'Draft notes with quote&#92;n' &gt; "$LAB_DIR/uploads/it's draft.txt"
printf 'Leading dash file&#92;n' &gt; "$LAB_DIR/uploads/-n"
printf 'Literal asterisk file&#92;n' &gt; "$LAB_DIR/uploads/*"
printf '# Release notes v2.2&#92;n' &gt; "$LAB_DIR/uploads/notes.md"
printf 'dummy tarball bytes&#92;n' &gt; "$LAB_DIR/uploads/archive.tar.gz"

# 3. Cac file cau hinh va du lieu trong config/
cat &gt; "$LAB_DIR/config/env.staging" &lt;&lt;'EOF'
LF_ENV=staging
LF_DB_HOST=db-stg.internal
LF_DB_PORT=5432
LF_DB_NAME=labflow_stg
DATABASE_URL=postgres://app@db-stg.internal:5432/labflow_stg
EOF

: &gt; "$LAB_DIR/config/env.empty"

cat &gt; "$LAB_DIR/config/env.blank-url" &lt;&lt;'EOF'
LF_ENV=staging
DATABASE_URL=
EOF

cat &gt; "$LAB_DIR/config/users.colon" &lt;&lt;'EOF'
khanh:x:1001:1001:Khanh Le:/home/khanh:/bin/bash
minh:x:1002:1002:Minh Le:/home/minh:/bin/zsh
bot:x:1003:1003:CI Bot:/srv/bot:/usr/sbin/nologin
EOF

# File hosts.txt tu Windows Notepad: co CRLF (&#92;r&#92;n), dau cach dau dong, &#92;, va THIEU &#92;n cuoi!
printf '  web-01&#92;r&#92;nlab node 02&#92;r&#92;nC:&#92;&#92;lab&#92;&#92;sync&#92;r&#92;ncache-01' &gt; "$LAB_DIR/config/hosts.txt"

# File targets.csv cho Nhiem vu 6: co CRLF va THIEU &#92;n cuoi
printf 'web-01,app&#92;r&#92;nlab node 02,worker&#92;r&#92;ndb-01,db&#92;r&#92;ncache-01,cache' &gt; "$LAB_DIR/config/targets.csv"

# 4. Cac file log trong logs/
cat &gt; "$LAB_DIR/logs/api.log" &lt;&lt;'EOF'
2026-08-22T08:00:01Z INFO api started
2026-08-22T08:01:10Z WARN slow query 420ms
2026-08-22T08:02:15Z ERROR42 upstream timeout
2026-08-22T08:03:00Z ERROR502 bad gateway
EOF

: &gt; "$LAB_DIR/logs/empty.log"

cat &gt; "$LAB_DIR/logs/worker.log" &lt;&lt;'EOF'
2026-08-22T08:00:02Z INFO worker started
2026-08-22T08:05:44Z FATAL pool exhausted
2026-08-22T08:05:45Z INFO retrying
EOF

# 5. File nguon va file build de thu -nt / -ot (dat moc thoi gian co dinh)
printf 'export const version = "2.2.0";&#92;n' &gt; "$LAB_DIR/dist/app.js"
printf 'export const version: string = "2.2.1";&#92;n' &gt; "$LAB_DIR/src/app.ts"
touch -t 202608220800 "$LAB_DIR/dist/app.js"
touch -t 202608220805 "$LAB_DIR/src/app.ts"

# 6. Manifest cho Nhiem vu 6
printf 'a7f3c912b4d8e001  labflow-v2.2.tar.gz&#92;n' &gt; "$LAB_DIR/manifests/v2.2.sha256"

# 7. Chep cac khung khoi dau cho Nhiem vu 4C va Nhiem vu 6
cp "$SCRIPT_DIR/preflight-todo.sh" "$LAB_DIR/scripts/preflight-todo.sh"
cp "$SCRIPT_DIR/release-packager-broken.sh" "$LAB_DIR/scripts/release-packager-broken.sh"
chmod +x "$LAB_DIR/scripts/preflight-todo.sh" "$LAB_DIR/scripts/release-packager-broken.sh"

echo "Da dung san tap Lab Chuong 6 tai: $LAB_DIR"
CHUAN_BI_EOF

chmod +x chuan-bi.sh preflight-todo.sh release-packager-broken.sh
bash chuan-bi.sh ~/lab-lnx-6
cd ~/lab-lnx-6</code></pre>

<p><strong>3. Nhìn nhanh cấu trúc sân tập <code>~/lab-lnx-6</code></strong> (6 file upload hiểm ác, 6 file cấu hình/dữ liệu, 3 file log, cặp <code>src/</code> vs <code>dist/</code> có dấu thời gian cố định, liên kết <code>bin/labflow-meta</code> và 2 script bạn sẽ tự sửa):</p>
<pre><code class="language-text">~/lab-lnx-6/
├── bin/
│   ├── bench-basename.sh          # Do toc do Nh.vu 3D (basename vs Bash thuan)
│   ├── bad-wrap.sh                # Script boc hong (khong nhay $@) cho Nh.vu 2A
│   ├── fake-worker.sh             # Tac vu mau 0.2s cho Nh.vu 5D
│   ├── good-wrap.sh               # Script boc dung ("$@") cho Nh.vu 2A
│   ├── labflow-meta -&gt; ../scripts/release-meta.sh   # Lien ket cho Nh.vu 1D
│   └── show-args.sh               # In argc va tung [tham so]
├── config/
│   ├── env.blank-url              # DATABASE_URL= (chuoi rong!)
│   ├── env.empty                  # File cau hinh 0 byte
│   ├── env.staging                # Cau hinh hop le co LF_* va DATABASE_URL
│   ├── hosts.txt                  # CRLF Windows + dau cach + &#92; + THIEU LF cuoi
│   ├── targets.csv                # CSV Nh.vu 6 co CRLF + THIEU LF cuoi
│   └── users.colon                # Dong phan cach dau : cho IFS=':'
├── dist/app.js                    # Moc thoi gian cu hon (08:00)
├── logs/                          # api.log, empty.log (0 byte), worker.log (FATAL)
├── manifests/v2.2.sha256          # File ma bam cho Nh.vu 5C va Nh.vu 6
├── out/                           # Thu muc tam trong lab
├── scripts/
│   ├── preflight-todo.sh          # Khung Nh.vu 4C (TODO 1..4)
│   ├── release-meta.sh            # Dich cua lien ket Nh.vu 1D
│   └── release-packager-broken.sh # Script hong Nh.vu 6 (5 loi that!)
├── src/app.ts                     # Moc thoi gian moi hon (08:05)
└── uploads/                       # 6 file hiem: -n, *, archive.tar.gz,
                                   # "Bao cao Lab 06.pdf", "it's draft.txt", notes.md</code></pre>

<h3>🛠 Các nhiệm vụ</h3>

<h4>Nhiệm vụ 1 — Sửa ranh giới biến, số học nguyên/hệ tám, phạm vi <code>export</code> và <code>SCRIPT_DIR</code> qua symlink</h4>
<p><strong>Vì sao làm bước này:</strong> Cả chuỗi lỗi trong script phụ trợ phát hành của LabFlow đều xuất phát từ <a href="/courses/linux-bash/learn?lessonSlug=lnx-6-1-bien-thay-the-lenh">Bài 6.1</a>: Bash đọc tên biến tham lam tới tận ký tự không hợp lệ, phép chia số nguyên cắt bỏ phần lẻ về phía 0, chữ số <code>0</code> đứng đầu bị hiểu là hệ tám (octal), chỉ biến đã <code>export</code> mới sang tiến trình con lúc <code>fork</code> (<a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-1-2-fork-exec">OS 1.2</a>), và <code>BASH_SOURCE[0]</code> trỏ tới chính liên kết tượng trưng chứ không phải file thật trừ khi giải qua <code>readlink -f</code>.</p>
<p><strong>Việc phải làm:</strong> Chạy lần lượt 4 phần 1A–1D ngay trong <code>~/lab-lnx-6</code> để tận mắt tái hiện từng lỗi và kiểm chứng cách sửa:</p>
<pre><code class="language-bash"># 1A: Ngoac nhon chot ranh gioi ten bien, $(...) cat &#92;n cuoi, stderr &amp; $?
echo "--- 1A: Gan bien, ranh gioi ngoac nhon &amp; thay the lenh ---"
app="labflow"
echo "without_braces=[&#36;{app_v2:-}] with_braces=[&#36;{app}_v2]"
x=$(printf 'v2.2&#92;n&#92;n&#92;n')
printf 'trimmed=[%s]&#92;n' "$x"
y=$(ls /khong-ton-tai-lab6 2&gt;/dev/null)
echo "cmdsub_rc=$? y=[$y]"

# 1B: Thu tu chia so nguyen, cat so am, luy thua va bay thang "08" he tam
echo "--- 1B: So hoc so nguyen &amp; bay he tam 08 ---"
done_chunks=37
total_chunks=80
echo "wrong_pct=$((done_chunks / total_chunks * 100))% right_pct=$((done_chunks * 100 / total_chunks))%"
echo "neg_div=$((-7 / 2)) pow2_10=$((2**10))"
month="08"
octal_msg=$( (echo $((month + 1))) 2&gt;&amp;1 )
echo "octal_rc=$? base10_next=$((10#$month + 1))"
printf 'octal_err_contains_base=%s&#92;n' "$( [[ $octal_msg == *"value too great for base"* ]] &amp;&amp; echo yes || echo no )"

# 1C: Bien shell vs bien moi truong, ghi de 1 lenh, declare -p / -i, read -r
echo "--- 1C: Bien shell vs bien moi truong, declare &amp; read -r ---"
local_tag="draft"
export RELEASE_STAGE="staging"
bash -c 'echo "child_env: local=[$local_tag] stage=[$RELEASE_STAGE]"'
RELEASE_STAGE="production" bash -c 'echo "oneshot_env: stage=[$RELEASE_STAGE]"'
declare -p local_tag RELEASE_STAGE
declare -i num=5
num+=3
num="num*2"
echo "declare_int=$num"
printf 'C:&#92;&#92;lab&#92;&#92;sync&#92;n' | {
  read -r win_path
  printf 'read_r=[%s]&#92;n' "$win_path"
}

# 1D: Goi scripts/release-meta.sh qua lien ket tuong trung bin/labflow-meta
echo "--- 1D: SCRIPT_DIR qua lien ket tuong trung ---"
bash bin/labflow-meta</code></pre>
<p><strong>Output mong đợi</strong> (chạy thật trên Ubuntu 26.04; trên macOS, <code>ls</code> trả <code>cmdsub_rc=1</code> thay vì <code>2</code>):</p>
<div class="out">--- 1A: Gan bien, ranh gioi ngoac nhon &amp; thay the lenh ---
without_braces=[] with_braces=[labflow_v2]
trimmed=[v2.2]
cmdsub_rc=2 y=[]
--- 1B: So hoc so nguyen &amp; bay he tam 08 ---
wrong_pct=0% right_pct=46%
neg_div=-3 pow2_10=1024
octal_rc=1 base10_next=9
octal_err_contains_base=yes
--- 1C: Bien shell vs bien moi truong, declare &amp; read -r ---
child_env: local=[] stage=[staging]
oneshot_env: stage=[production]
declare -- local_tag="draft"
declare -x RELEASE_STAGE="staging"
declare_int=16
read_r=[C:&#92;lab&#92;sync]
--- 1D: SCRIPT_DIR qua lien ket tuong trung ---
naive_basename=bin
real_basename=scripts</div>
<p><strong>Đạt khi:</strong> In ra <code>with_braces=[labflow_v2]</code>, <code>trimmed=[v2.2]</code>, <code>cmdsub_rc</code> khác 0 (<code>1</code> trên macOS hoặc <code>2</code> trên Ubuntu/WSL2) kèm <code>y=[]</code>, <code>wrong_pct=0%</code> so với <code>right_pct=46%</code>, <code>octal_err_contains_base=yes</code> và <code>base10_next=9</code>, <code>child_env</code> hiện <code>local=[]</code> và <code>stage=[staging]</code> còn <code>oneshot_env</code> hiện <code>[production]</code>, <code>read_r=[C:&#92;lab&#92;sync]</code> giữ nguyên hai dấu gạch chéo ngược, và <code>bin/labflow-meta</code> chỉ rõ <code>naive_basename=bin</code> khác <code>real_basename=scripts</code>.</p>

<h4>Nhiệm vụ 2 — Thuần hoá cắt từ, nổ glob, mảng, <code>IFS</code> cục bộ và dấu nháy trong <code>[[ ]]</code></h4>
<p><strong>Vì sao làm bước này:</strong> Thiếu dấu nháy kép là nguồn gây lỗi số một của script shell (<a href="/courses/linux-bash/learn?lessonSlug=lnx-6-2-dau-nhay">Bài 6.2</a>). Khi thư mục <code>uploads/</code> chứa dấu cách, nháy đơn, tên bắt đầu bằng <code>-n</code> và một file tên đúng chữ <code>*</code>, bạn sẽ nhìn tận mắt dây chuyền 6 bước của Bash xé nát script bọc thiếu nháy ra sao — đồng thời nắm đúng hai chỗ trong <code>[[ ]]</code> mà thêm nháy vào lại ĐỔI nghĩa.</p>
<p><strong>Việc phải làm:</strong> So sánh <code>bad-wrap.sh</code> với <code>good-wrap.sh</code> ngay trong <code>uploads/</code>, soi 6 bước khai triển bằng <code>printf '[%s]&#92;n'</code>, dựng lệnh bằng mảng, đọc <code>config/users.colon</code> bằng <code>IFS=':'</code> một dòng, rồi thử đặt nháy vế phải của <code>==</code> và <code>=~</code>:</p>
<pre><code class="language-bash"># 2A: So sanh $@ khong nhay (bad-wrap.sh) voi "$@" co nhay (good-wrap.sh) tren file hiem
echo "--- 2A: Cat tu &amp; no glob khi thieu nhay ---"
(
  cd uploads || exit 1
  echo "bad-wrap (khong nhay):"
  ../bin/bad-wrap.sh ./*
  echo "good-wrap (co nhay):"
  ../bin/good-wrap.sh ./*
)

# 2B: Soi du 6 buoc khai trien, 3 loai dau nhay va "$*" so voi "$@"
echo "--- 2B: Thu tu khai trien 6 buoc &amp; ba loai nhay ---"
ext="log"
v='x logs/*.log'
printf '[%s]&#92;n' {api,worker}."$ext" $((6*7)) $v '*'
svc="labflow"
printf 'dq=[%s]&#92;nsq=[%s]&#92;nesc=[%s]&#92;n' "svc=$svc" 'svc=$svc' "price=&#92;$5"
echo 'literal $SVC is '"$svc"
show_star() { printf 'star=[%s]&#92;n' "$*"; }
show_star "Bao cao Lab 06.pdf" "notes.md"

# 2C: Dung co lenh bang mang + tach dong dau hai cham bang IFS cuc bo
echo "--- 2C: Mang dung lenh an toan &amp; IFS cuc bo ---"
args=(--env staging --file "Bao cao Lab 06.pdf")
args+=(--retries 3)
echo "array_len=&#36;{#args[@]}"
bash bin/show-args.sh "&#36;{args[@]}"
while IFS=':' read -r user _ uid _ _ _ user_shell; do
  printf 'user=%s uid=%s shell=%s&#92;n' "$user" "$uid" "$user_shell"
done &lt; config/users.colon

# 2D: Hai cho them nhay lam DOI NGHIA: ve phai cua == va =~ trong [[ ]]
echo "--- 2D: Cho them nhay DOI NGHIA trong [[ ]] ---"
f="api.log"
[[ $f == *.log ]] &amp;&amp; echo "glob_unquoted=MATCH"
[[ $f == "*.log" ]] || echo "glob_quoted=NO_MATCH"
re='^ERROR([0-9]+)$'
[[ "ERROR42" =~ $re ]] &amp;&amp; echo "regex_unquoted=MATCH(&#36;{BASH_REMATCH[1]})"
[[ "ERROR42" =~ "$re" ]] || echo "regex_quoted=NO_MATCH"</code></pre>
<p><strong>Output mong đợi:</strong> Để ý lý do <code>bad-wrap.sh</code> vọt từ 6 file thành <code>argc=15</code>: tên file <code>./*</code> bị khai triển glob lần hai ở Bước 5 thành đủ 6 file nữa, <code>Bao cao Lab 06.pdf</code> vỡ làm 4 mảnh, còn <code>it's draft.txt</code> vỡ làm 2! (Cũng để ý ta dùng <code>./*</code> thay vì <code>*</code> trần để file tên <code>-n</code> không bị hiểu nhầm là một cờ tuỳ chọn!)</p>
<div class="out">--- 2A: Cat tu &amp; no glob khi thieu nhay ---
bad-wrap (khong nhay):
argc=15
[./*]
[./-n]
[./Bao cao Lab 06.pdf]
[./archive.tar.gz]
[./it's draft.txt]
[./notes.md]
[./-n]
[./Bao]
[cao]
[Lab]
[06.pdf]
[./archive.tar.gz]
[./it's]
[draft.txt]
[./notes.md]
good-wrap (co nhay):
argc=6
[./*]
[./-n]
[./Bao cao Lab 06.pdf]
[./archive.tar.gz]
[./it's draft.txt]
[./notes.md]
--- 2B: Thu tu khai trien 6 buoc &amp; ba loai nhay ---
[api.log]
[worker.log]
[42]
[x]
[logs/api.log]
[logs/empty.log]
[logs/worker.log]
[*]
dq=[svc=labflow]
sq=[svc=$svc]
esc=[price=$5]
literal $SVC is labflow
star=[Bao cao Lab 06.pdf notes.md]
--- 2C: Mang dung lenh an toan &amp; IFS cuc bo ---
array_len=6
argc=6
[--env]
[staging]
[--file]
[Bao cao Lab 06.pdf]
[--retries]
[3]
user=khanh uid=1001 shell=/bin/bash
user=minh uid=1002 shell=/bin/zsh
user=bot uid=1003 shell=/usr/sbin/nologin
--- 2D: Cho them nhay DOI NGHIA trong [[ ]] ---
glob_unquoted=MATCH
glob_quoted=NO_MATCH
regex_unquoted=MATCH(42)
regex_quoted=NO_MATCH</div>
<p><strong>Đạt khi:</strong> <code>bad-wrap.sh</code> in <code>argc=15</code> trong khi <code>good-wrap.sh</code> giữ nguyên <code>argc=6</code> với đủ 6 tên nguyên vẹn (thứ tự dòng có thể khác theo locale); mảng <code>args</code> truyền <code>argc=6</code> giữ nguyên <code>[Bao cao Lab 06.pdf]</code> thành một tham số duy nhất; cả 3 dòng trong <code>users.colon</code> tách đúng UID và shell mà không làm đổi <code>IFS</code> toàn cục; và 2D in đủ 4 dòng <code>glob_unquoted=MATCH</code>, <code>glob_quoted=NO_MATCH</code>, <code>regex_unquoted=MATCH(42)</code> và <code>regex_quoted=NO_MATCH</code>. (Khuyến khích chạy thử thêm <code>bash -x bin/bad-wrap.sh uploads/*</code> một lần để thấy chế độ vết <code>xtrace</code> in ra đúng danh sách từ sau khai triển!)</p>

<h4>Nhiệm vụ 3 — Thành thạo khai triển tham số Bash thuần và đo tốc độ so với <code>basename</code></h4>
<p><strong>Vì sao làm bước này:</strong> Mỗi lần gọi <code>basename</code>, <code>dirname</code> hay <code>sed</code> bên trong một vòng lặp là một lần nhân hệ điều hành phải <code>fork</code> + <code>exec</code> một tiến trình mới (<a href="/courses/linux-bash/learn?lessonSlug=lnx-6-3-khai-trien-tham-so">Bài 6.3</a>). Khai triển tham số Bash thuần (<code>&#36;{...}</code>) xử lý mặc định, chốt chặn cấu hình, xén đầu/đuôi, thay thế chuỗi, cắt lát và duyệt biến theo tiền tố ngay trong bộ nhớ của shell — nhanh gấp hàng chục tới hàng trăm lần.</p>
<p><strong>Việc phải làm:</strong> Chạy trọn 4 phần 3A–3D trong <code>~/lab-lnx-6</code>: soi bảng 3 trạng thái và bẫy <code>:?</code> vs <code>?</code> trên <code>config/env.blank-url</code>; xén đường dẫn, ca biên có dấu <code>/</code> ở cuối, URL và tên nhánh Git; kiểm cắt lát (<code>&#36;{s: -4}</code> vs <code>&#36;{s:-4}</code>), độ dài tiếng Việt giữa UTF-8 và <code>LC_ALL=C</code>, duyệt gián tiếp <code>&#36;{!LF_@}</code>; rồi chạy <code>bin/bench-basename.sh 300</code> để tự đo độ chênh tốc độ trên máy bạn:</p>
<pre><code class="language-bash"># 3A: Chua dat vs rong vs co gia tri + tac dung phu := + :? vs ? tren config/env.blank-url
echo "--- 3A: Ba trang thai (chua dat / rong / co gia tri) &amp; :? vs ? ---"
for st in unset empty set; do
  unset v
  case "$st" in
    empty) v="" ;;
    set) v="val" ;;
  esac
  printf '%-6s :-[%s] -[%s] :+[%s] +[%s]&#92;n' "$st" "&#36;{v:-D}" "&#36;{v-D}" "&#36;{v:+A}" "&#36;{v+A}"
done
unset color
: "&#36;{color:=green}"
echo "assigned_default=$color"
(
  . config/env.blank-url
  echo "no_colon_check=[&#36;{DATABASE_URL?missing}]"
)
if ! (
  . config/env.blank-url
  : "&#36;{DATABASE_URL:?DATABASE_URL is empty or unset}"
) 2&gt; out/err-blank.txt; then
  echo "colon_check_rc=1 msg=$(grep -o 'DATABASE_URL is .*' out/err-blank.txt)"
fi

# 3B: Xen dau/duoi (#/##, %/%%) + thay the (/, //, /#, /%) + nhanh Git -&gt; tag Docker
echo "--- 3B: Xen (#/##, %/%%) &amp; thay the (/, //, /#, /%) ---"
p="/srv/labflow/uploads/archive.tar.gz"
printf 'base=[%s] dir=[%s] lshort=[%s] rlong=[%s]&#92;n' "&#36;{p##*/}" "&#36;{p%/*}" "&#36;{p#*/}" "&#36;{p%%/*}"
trail="/srv/labflow/"
echo "trailing_slash: pure=[&#36;{trail##*/}] basename=[$(basename "$trail")]"
f="archive.tar.gz"
echo "ext: drop1=[&#36;{f%.*}] dropall=[&#36;{f%%.*}] ext=[&#36;{f##*.}]"
url="https://cuongthai.com/api/v1/rooms"
echo "url: no_proto=[&#36;{url#*://}] tail=[&#36;{url##*/}]"
ref="refs/heads/release/LabFlow-v2.2"
branch="&#36;{ref#refs/heads/}"
tag=$(printf '%s' "&#36;{branch//&#92;//-}" | tr '[:upper:]' '[:lower:]')
echo "docker_tag=labflow:&#36;{tag}"
s="hello world"
echo "&#36;{s/o/0} &#36;{s/#hello/HI} &#36;{s/%world/WORLD}"

# 3C: Do dai, cat lat, dau cach truoc -4, UTF-8 vs LC_ALL=C, gian tiep &#36;{!LF_@}
echo "--- 3C: Do dai, cat lat, locale UTF-8 &amp; gian tiep &#92;&#36;{!LF_@} ---"
s="deployment"
echo "len=&#36;{#s} head=&#36;{s:0:6} tail=&#36;{s: -4} default_trap=&#36;{s:-4}"
u="đường"
c_len=$(LC_ALL=C /bin/bash -c 'u="đường"; echo "&#36;{#u}"')
echo "utf8_len=&#36;{#u} c_byte_len=&#36;{c_len}"
(
  . config/env.staging
  echo "lf_keys=&#36;{!LF_@}"
  for var in "&#36;{!LF_@}"; do
    : "&#36;{!var:?$var is empty}"
    printf '  %s=%s&#92;n' "$var" "&#36;{!var}"
  done
)

# 3D: Do toc do that: 300 lan fork basename so voi 300 lan &#36;{p##*/} Bash thuan
echo "--- 3D: Do toc do basename vs Bash thuan ---"
bash bin/bench-basename.sh 300</code></pre>
<p><strong>Output mong đợi</strong> (số đo phần 3D đo trên Ubuntu 26.04 (WSL2) lúc máy đang bận việc khác — giá trị mili-giây và hệ số trên máy bạn sẽ khác):</p>
<div class="out">--- 3A: Ba trang thai (chua dat / rong / co gia tri) &amp; :? vs ? ---
unset  :-[D] -[D] :+[] +[]
empty  :-[D] -[] :+[] +[A]
set    :-[val] -[val] :+[A] +[A]
assigned_default=green
no_colon_check=[]
colon_check_rc=1 msg=DATABASE_URL is empty or unset
--- 3B: Xen (#/##, %/%%) &amp; thay the (/, //, /#, /%) ---
base=[archive.tar.gz] dir=[/srv/labflow/uploads] lshort=[srv/labflow/uploads/archive.tar.gz] rlong=[]
trailing_slash: pure=[] basename=[labflow]
ext: drop1=[archive.tar] dropall=[archive] ext=[gz]
url: no_proto=[cuongthai.com/api/v1/rooms] tail=[rooms]
docker_tag=labflow:release-labflow-v2.2
hell0 world HI world hello WORLD
--- 3C: Do dai, cat lat, locale UTF-8 &amp; gian tiep &#36;{!LF_@} ---
len=10 head=deploy tail=ment default_trap=deployment
utf8_len=5 c_byte_len=9
lf_keys=LF_DB_HOST LF_DB_NAME LF_DB_PORT LF_ENV
  LF_DB_HOST=db-stg.internal
  LF_DB_NAME=labflow_stg
  LF_DB_PORT=5432
  LF_ENV=staging
--- 3D: Do toc do basename vs Bash thuan ---
iterations=300 basename_ms=1385.4 pure_bash_ms=4.4 speedup=314.9x</div>
<p><strong>Đạt khi:</strong> 3A in đúng bảng 3 trạng thái và chứng minh <code>?</code> in <code>no_colon_check=[]</code> còn <code>:?</code> bắt gọn <code>DATABASE_URL=</code> rỗng với <code>colon_check_rc=1 msg=DATABASE_URL is empty or unset</code>; 3B ra đúng <code>docker_tag=labflow:release-labflow-v2.2</code>, dòng thay thế <code>hell0 world HI world hello WORLD</code> (kiểm đủ <code>/</code>, <code>/#</code>, <code>/%</code>) và thấy ca biên dấu <code>/</code> cuối (<code>pure=[]</code> so với <code>basename=[labflow]</code>); 3C in <code>tail=ment</code> khác <code>default_trap=deployment</code>, <code>utf8_len=5 c_byte_len=9</code> và duyệt kiểm đủ 4 biến <code>LF_*</code>; còn 3D cho thấy Bash thuần nhanh hơn rõ rệt so với <code>basename</code> (không cần khớp đúng con số <code>314.9x</code>).</p>

<h4>Nhiệm vụ 4 — Đo mã thoát thật, tránh bẫy so sánh và hoàn thiện chốt chặn trước deploy</h4>
<p><strong>Vì sao làm bước này:</strong> Mọi pipeline CI và script deploy đều quyết định sống chết dựa trên mã thoát (<a href="/courses/linux-bash/learn?lessonSlug=lnx-6-4-ma-thoat-dieu-kien">Bài 6.4</a>). Ở đây bạn tự đo các mã thoát đặc biệt, thấy vì sao <code>false | true</code> vẫn trả <code>0</code> nếu không đọc <code>PIPESTATUS</code>, chứng minh bẫy <code>a &amp;&amp; b || c</code> không phải <code>if/else</code> và bẫy so chuỗi <code>[[ 10 &gt; 9 ]]</code>, rồi biến <code>scripts/preflight-todo.sh</code> thành một cổng kiểm duyệt trước deploy hoàn chỉnh.</p>
<p><strong>Việc phải làm (Phần 4A &amp; 4B):</strong> Chạy trước hai phần chẩn đoán này:</p>
<pre><code class="language-bash"># 4A: Cac ma thoat 0/1/127/126/44, PIPESTATUS va bay a &amp;&amp; b || c
echo "--- 4A: Ma thoat, PIPESTATUS &amp; bay a &amp;&amp; b || c ---"
grep -q ERROR42 logs/api.log
echo "grep_hit=$?"
grep -q NOPE logs/api.log
echo "grep_miss=$?"
khonglenh_lab6 2&gt;/dev/null
echo "not_found=$?"
printf '#!/bin/bash&#92;necho hi&#92;n' &gt; out/noexec.sh
chmod 644 out/noexec.sh
./out/noexec.sh 2&gt;/dev/null
echo "noexec=$?"
bash -c 'exit 300'
echo "exit_300_mod256=$?"
false | true
echo "pipe_rc=$? pipestatus=&#36;{PIPESTATUS[*]}"
[[ -f logs/api.log ]] &amp;&amp; false || echo "trap_hit=else_ran_when_middle_failed"

# 4B: [[ ]] voi bien rong, so chuoi &gt; vs so nguyen (( )), -gt chua kiem va BASH_REMATCH
echo "--- 4B: [[ ]] vs [ ], so chuoi vs so nguyen &amp; BASH_REMATCH ---"
empty=""
[[ $empty == "yes" ]] || echo "empty_in_double_bracket=SAFE"
a=10
b=9
[[ $a &gt; $b ]] &amp;&amp; echo "str_compare=10_gt_9" || echo "str_compare=10_lt_9_LEXICOGRAPHIC"
(( a &gt; b )) &amp;&amp; echo "num_compare=10_gt_9_TRUE"
( set +u; [[ $a -gt not_a_num ]] &amp;&amp; echo "unvalidated_word_as_zero=TRUE" )
first_err=$(grep -m1 ERROR logs/api.log)
re='ERROR([0-9]+)'
[[ $first_err =~ $re ]] &amp;&amp; echo "regex_code=&#36;{BASH_REMATCH[1]}"</code></pre>
<p><strong>Việc phải làm (Phần 4C):</strong> Mở tệp <code>scripts/preflight-todo.sh</code> và tự viết đủ <code>TODO 1</code> đến <code>TODO 4</code>:</p>
<ul>
<li><strong>TODO 1:</strong> Đòi đúng 3 tham số (<code>&lt;staging|production&gt; &lt;disk_pct&gt; &lt;config_file&gt;</code>); nếu không đủ/thừa, in dòng hướng dẫn ra stderr và thoát mã <code>2</code>.</li>
<li><strong>TODO 2:</strong> Chỉ chấp nhận <code>staging</code> hoặc <code>production</code> bằng <code>case</code>; mọi giá trị khác báo lỗi ra stderr và thoát mã <code>2</code>.</li>
<li><strong>TODO 3:</strong> Kiểm tra <code>disk_pct</code> chỉ gồm chữ số (chặn chuỗi chữ như <code>abc</code> để số học không tự hiểu thành <code>0</code>!), và đảm bảo nhỏ hơn hẳn <code>90</code> (nhớ xử lý cả trường hợp có số <code>0</code> đứng đầu như <code>08</code>!); nếu sai hoặc <code>&gt;= 90</code> thì báo lỗi ra stderr và thoát mã <code>1</code>.</li>
<li><strong>TODO 4:</strong> Kiểm tra <code>config_file</code> tồn tại là file thường, khác rỗng và người dùng hiện tại đọc được; nếu không thì báo lỗi ra stderr và thoát mã <code>1</code>. Kiểm tra <code>src/app.ts</code> có mới hơn <code>dist/app.js</code> không để gán <code>build_needed=yes</code> hoặc <code>no</code>, sau cùng in <code>PREFLIGHT_OK env=&lt;env&gt; disk=&lt;disk&gt;% build=&lt;yes|no&gt;</code> và thoát mã <code>0</code>.</li>
</ul>
<p>Chạy thử <code>scripts/preflight-todo.sh</code> qua đủ 7 ca kiểm (ca 7 kiểm số có <code>0</code> đứng đầu là <code>095</code> — nếu thiếu <code>10#</code>, biểu thức <code>(( ))</code> sẽ báo lỗi hệ tám rồi lọt thẳng tới <code>PREFLIGHT_OK</code>!):</p>
<pre><code class="language-bash">echo "--- 4C: Kiem thu chot chan preflight-todo.sh (ban da sua) ---"
bash scripts/preflight-todo.sh 2&gt;&amp;1
echo "case1_argc_rc=$?"

bash scripts/preflight-todo.sh prod 42 config/env.staging 2&gt;&amp;1
echo "case2_bad_env_rc=$?"

bash scripts/preflight-todo.sh staging abc config/env.staging 2&gt;&amp;1
echo "case3_bad_disk_rc=$?"

bash scripts/preflight-todo.sh staging 95 config/env.staging 2&gt;&amp;1
echo "case4_high_disk_rc=$?"

bash scripts/preflight-todo.sh staging 42 config/env.empty 2&gt;&amp;1
echo "case5_empty_cfg_rc=$?"

bash scripts/preflight-todo.sh staging 42 config/env.staging 2&gt;&amp;1
echo "case6_ok_rc=$?"

bash scripts/preflight-todo.sh staging 095 config/env.staging 2&gt;&amp;1
echo "case7_octal_disk_rc=$?"</code></pre>
<p><strong>Output mong đợi:</strong></p>
<div class="out">--- 4A: Ma thoat, PIPESTATUS &amp; bay a &amp;&amp; b || c ---
grep_hit=0
grep_miss=1
not_found=127
noexec=126
exit_300_mod256=44
pipe_rc=0 pipestatus=1 0
trap_hit=else_ran_when_middle_failed
--- 4B: [[ ]] vs [ ], so chuoi vs so nguyen &amp; BASH_REMATCH ---
empty_in_double_bracket=SAFE
str_compare=10_lt_9_LEXICOGRAPHIC
num_compare=10_gt_9_TRUE
unvalidated_word_as_zero=TRUE
regex_code=42
--- 4C: Kiem thu chot chan preflight-todo.sh (ban da sua) ---
usage: scripts/preflight-todo.sh &lt;staging|production&gt; &lt;disk_pct&gt; &lt;config_file&gt;
case1_argc_rc=2
error: invalid env: prod (expected staging or production)
case2_bad_env_rc=2
error: disk_pct must be a non-negative integer: abc
case3_bad_disk_rc=1
error: disk usage too high (95% &gt;= 90%)
case4_high_disk_rc=1
error: config file missing, empty, or unreadable: config/env.empty
case5_empty_cfg_rc=1
PREFLIGHT_OK env=staging disk=42% build=yes
case6_ok_rc=0
error: disk usage too high (095% &gt;= 90%)
case7_octal_disk_rc=1</div>
<p><strong>Đạt khi:</strong> 4A đo đúng <code>0, 1, 127, 126, 44</code> và <code>pipestatus=1 0</code>; 4B chứng minh <code>10_lt_9_LEXICOGRAPHIC</code>, <code>unvalidated_word_as_zero=TRUE</code> và <code>regex_code=42</code>; còn <code>scripts/preflight-todo.sh</code> bạn viết trả đúng 7 mã thoát <code>2, 2, 1, 1, 1, 0, 1</code>, in đúng <code>PREFLIGHT_OK env=staging disk=42% build=yes</code> ở ca 6 và chặn được <code>095</code> với mã thoát <code>1</code> ở ca 7 (câu chữ báo lỗi ca 1–5 và 7 có thể tự diễn đạt miễn đi ra stderr và đúng mã thoát).</p>

<h4>Nhiệm vụ 5 — Viết vòng lặp không mất dữ liệu, gỡ CRLF, giữ phạm vi hàm <code>local</code> và chạy song song có giới hạn</h4>
<p><strong>Vì sao làm bước này:</strong> Vòng lặp và hàm là nơi lỗi âm thầm nguy hiểm nhất cư ngụ (<a href="/courses/linux-bash/learn?lessonSlug=lnx-6-5-vong-lap-ham">Bài 6.5</a>): cả bốn bẫy đọc dòng đều KHÔNG in ra một dòng báo lỗi nào, quên <code>local</code> âm thầm phá biến đếm của người gọi, còn viết <code>local out=$(...) || return 1</code> âm thầm nuốt sạch lỗi.</p>
<p><strong>Việc phải làm:</strong> Chạy 5A–5D từ <code>~/lab-lnx-6</code> để đặt từng kiểu viết hỏng cạnh bản viết chuẩn:</p>
<pre><code class="language-bash"># 5A: Bay {1..$n} vs for kieu C, glob co chot [[ -e ]] va find -print0 an toan NUL
echo "--- 5A: Khoang {1..&#92;$n}, glob + chot [[ -e ]] &amp; find -print0 ---"
n=3
printf 'brace_with_var='
for i in {1..$n}; do printf '[%s]' "$i"; done
printf '&#92;n'
printf 'c_style_for='
for ((i = 1; i &lt;= n; i++)); do printf '[%s]' "$i"; done
printf '&#92;n'

no_match=0
for f in uploads/*.xyz; do
  [[ -e $f ]] || continue
  no_match=$((no_match + 1))
done
echo "nonmatching_glob_guarded=$no_match"

find_count=0
while IFS= read -r -d '' f; do
  find_count=$((find_count + 1))
done &lt; &lt;(find uploads -type f -print0)
echo "find_print0_count=$find_count"

# 5B: Bon bay mat du lieu am tham tren config/hosts.txt tu Windows
echo "--- 5B: Ba bay mat du lieu tren config/hosts.txt (CRLF, thieu LF cuoi, pipe, stdin) ---"
echo "raw_cat_vet:"
cat -vet config/hosts.txt
printf '&#92;n'

pipe_cnt=0
cat config/hosts.txt | while IFS= read -r h; do
  : "$h"
  pipe_cnt=$((pipe_cnt + 1))
done
echo "pipe_subshell_cnt=$pipe_cnt"

good_cnt=0
while IFS= read -r h || [[ -n $h ]]; do
  h="&#36;{h%$'&#92;r'}"
  good_cnt=$((good_cnt + 1))
  printf '  host[%d]=[%s]&#92;n' "$good_cnt" "$h"
done &lt; config/hosts.txt
echo "fixed_redirect_cnt=$good_cnt"

err_cnt=0
while IFS= read -r line; do
  : "$line"
  err_cnt=$((err_cnt + 1))
done &lt; &lt;(grep ERROR logs/api.log)
echo "procsub_err_cnt=$err_cnt"

eaten_cnt=0
while IFS= read -r h || [[ -n $h ]]; do
  cat &gt;/dev/null
  eaten_cnt=$((eaten_cnt + 1))
done &lt; config/hosts.txt
echo "stdin_eaten_cnt=$eaten_cnt"

safe_cnt=0
while IFS= read -r h || [[ -n $h ]]; do
  cat &gt;/dev/null &lt;/dev/null
  safe_cnt=$((safe_cnt + 1))
done &lt; config/hosts.txt
echo "stdin_guarded_cnt=$safe_cnt"

# 5C: continue/break + chuyen huong ca vong lap 1 lan + bay local/return trong ham
echo "--- 5C: continue/break, chuyen huong ca vong lap &amp; ham local ---"
for f in logs/*.log; do
  [[ -s $f ]] || continue
  echo "checking:&#36;{f##*/}"
  if grep -q FATAL "$f"; then
    echo "fatal_found:&#36;{f##*/}"
    break
  fi
done &gt; out/log-summary.txt
cat out/log-summary.txt

bad_fn() {
  i=99
  local out=$(cat "manifests/missing.sha256" 2&gt;/dev/null) || return 1
  printf '%s&#92;n' "$out"
}

good_fn() {
  local i=99
  local out
  : "$i"
  out=$(cat "$1" 2&gt;/dev/null) || return 1
  printf '%s&#92;n' "$out"
}

i=1
bad_fn &gt;/dev/null
echo "after_bad_fn: rc=$? caller_i=$i"

i=1
good_fn "manifests/missing.sha256" &gt;/dev/null
echo "after_good_fn_missing: rc=$? caller_i=$i"

val=$(good_fn "manifests/v2.2.sha256")
echo "after_good_fn_ok: rc=$? val=&#36;{val%% *}"

# 5D: Chay song song co gioi han bang xargs -0 -P 4 (an toan voi dau cach!)
echo "--- 5D: Chay song song co gioi han bang xargs -0 -P 4 ---"
printf '%s&#92;0' "api" "web" "worker" "Bao cao Lab 06.pdf" &#92;
  | xargs -0 -P 4 -I{} bash bin/fake-worker.sh "{}" &#92;
  | sort</code></pre>
<p><strong>Output mong đợi:</strong></p>
<div class="out">--- 5A: Khoang {1..$n}, glob + chot [[ -e ]] &amp; find -print0 ---
brace_with_var=[{1..3}]
c_style_for=[1][2][3]
nonmatching_glob_guarded=0
find_print0_count=6
--- 5B: Ba bay mat du lieu tren config/hosts.txt (CRLF, thieu LF cuoi, pipe, stdin) ---
raw_cat_vet:
  web-01^M$
lab node 02^M$
C:&#92;lab&#92;sync^M$
cache-01
pipe_subshell_cnt=0
  host[1]=[  web-01]
  host[2]=[lab node 02]
  host[3]=[C:&#92;lab&#92;sync]
  host[4]=[cache-01]
fixed_redirect_cnt=4
procsub_err_cnt=2
stdin_eaten_cnt=1
stdin_guarded_cnt=4
--- 5C: continue/break, chuyen huong ca vong lap &amp; ham local ---
checking:api.log
checking:worker.log
fatal_found:worker.log
after_bad_fn: rc=0 caller_i=99
after_good_fn_missing: rc=1 caller_i=1
after_good_fn_ok: rc=0 val=a7f3c912b4d8e001
--- 5D: Chay song song co gioi han bang xargs -0 -P 4 ---
done:Bao cao Lab 06.pdf
done:api
done:web
done:worker</div>
<p><strong>Đạt khi:</strong> 5A xác nhận <code>brace_with_var=[{1..3}]</code> vs <code>c_style_for=[1][2][3]</code>, <code>nonmatching_glob_guarded=0</code> và <code>find_print0_count=6</code>; 5B soi ra <code>^M$</code> và dòng <code>cache-01</code> thiếu <code>$</code>, <code>pipe_subshell_cnt=0</code> so với <code>fixed_redirect_cnt=4</code> giữ nguyên thụt lề đầu dòng và dấu <code>&#92;</code>, <code>procsub_err_cnt=2</code> và <code>stdin_eaten_cnt=1</code> vs <code>stdin_guarded_cnt=4</code>; 5C bỏ qua <code>empty.log</code>, dừng ở <code>worker.log</code>, và cho thấy <code>bad_fn</code> trả <code>rc=0 caller_i=99</code> còn <code>good_fn</code> trả <code>rc=1 caller_i=1</code> khi thiếu file và <code>val=a7f3c912b4d8e001</code> khi đủ file; 5D in đủ 4 dòng <code>done:...</code> gồm cả <code>done:Bao cao Lab 06.pdf</code> (thứ tự sắp xếp có thể khác tuỳ locale).</p>

<h4>Nhiệm vụ 6 — Bắt lỗi &amp; sửa sự cố: chữa sạch 5 lỗi Chương 6 trong <code>scripts/release-packager-broken.sh</code></h4>
<p><strong>Vì sao làm bước này:</strong> Khi đi làm, bạn đọc và sửa script hỏng của đồng đội nhiều gấp mấy lần viết mới từ đầu. <code>scripts/release-packager-broken.sh</code> dồn 5 lỗi thật phủ trọn Bài 6.1–6.5. Chỉ có <strong>2</strong> lỗi được gắn chú thích <code>TODO</code> (chỉ nêu triệu chứng); <strong>3</strong> lỗi còn lại <strong>không gắn nhãn</strong> để bạn tự đọc output lỗi và lần ra thủ phạm!</p>
<p><strong>Bước 1 — Chạy script hỏng để nhìn cả 5 điểm sập:</strong></p>
<pre><code class="language-bash">bash scripts/release-packager-broken.sh</code></pre>
<p><strong>Output lỗi thật lúc chưa sửa:</strong></p>
<div class="out">=== Kiem tra quy trinh dong goi LabFlow v2.2 ===
CHECK 1 [arithmetic]: FAIL (rc=1 next_month=[scripts/release-packager-broken.sh: line 21: 08: value too great for base (error token is "08")] progress=0%)
CHECK 2 [uploads-glob]: FAIL (found=3 missing=15)
CHECK 3 [config-disk-guard]: FAIL (blank_blocked=0 disk_blocked=0)
CHECK 4 [csv-loop-crlf]: FAIL (targets=0 worker=0 cache=0)
CHECK 5 [function-local-rc]: FAIL (missing_caught=0 caller_i=99)
=== KET QUA: PASS=0 FAIL=5 ===</div>
<p><strong>Bước 2 — Chẩn đoán và sửa cả 5 phần trong <code>scripts/release-packager-broken.sh</code>:</strong></p>
<ol>
<li><strong>CHECK 1 (không gắn nhãn):</strong> Hiện đang thất bại với <code>rc=1</code>, thông báo lỗi trong <code>next_month=[...]</code> và <code>progress=0%</code>. Tự chẩn đoán hai phép tính trong <code>PHAN 1</code> để kết quả đạt <code>next_month=9</code> và <code>progress=75%</code>.</li>
<li><strong>CHECK 2 (không gắn nhãn):</strong> Hiện báo <code>found=3 missing=15</code> dù <code>uploads/</code> chỉ có đúng 6 file. Chẩn đoán <code>PHAN 2</code> để đạt <code>found=6 missing=0</code>.</li>
<li><strong>CHECK 3 (<code>TODO 1</code>):</strong> Làm cho chốt kiểm chặn được <code>DATABASE_URL=</code> rỗng trong <code>config/env.blank-url</code> VÀ chặn được mức đĩa <code>used_pct=100</code> vượt ngưỡng <code>limit_pct=90</code> theo đúng nghĩa số học.</li>
<li><strong>CHECK 4 (không gắn nhãn):</strong> Hiện báo <code>targets=0 worker=0 cache=0</code> dù <code>config/targets.csv</code> có đủ 4 dòng gồm cả <code>worker</code> và <code>cache-01,cache</code>. Tự kiểm tra cả byte thô của tệp lẫn <code>PHAN 4</code> để đạt <code>targets=4 worker=1 cache=1</code>.</li>
<li><strong>CHECK 5 (<code>TODO 2</code>):</strong> Sửa hàm <code>read_manifest()</code> để khi thiếu file manifest thì trả về mã thoát <code>1</code> thật sự, VÀ không ghi đè lên biến đếm <code>i</code> của bên gọi.</li>
</ol>
<p><strong>Bước 3 — Chạy lại để kiểm chứng cả 5 phần xanh (tuỳ chọn: chạy thêm <code>shellcheck scripts/release-packager-broken.sh</code> nếu máy đã cài — làm quen trước <a href="/courses/linux-bash/learn?lessonSlug=lnx-7-4-go-loi-script">Bài 7.4</a>!):</strong></p>
<pre><code class="language-bash">bash scripts/release-packager-broken.sh
echo "final_exit=$?"</code></pre>
<p><strong>Output mong đợi sau khi sửa xong đủ 5 lỗi:</strong></p>
<div class="out">=== Kiem tra quy trinh dong goi LabFlow v2.2 ===
CHECK 1 [arithmetic]: PASS (next_month=9 progress=75%)
CHECK 2 [uploads-glob]: PASS (found=6 missing=0)
CHECK 3 [config-disk-guard]: PASS (blank_blocked=1 disk_blocked=1)
CHECK 4 [csv-loop-crlf]: PASS (targets=4 worker=1 cache=1)
CHECK 5 [function-local-rc]: PASS (missing_caught=1 caller_i=1)
=== KET QUA: PASS=5 FAIL=0 ===</div>
<p><strong>Đạt khi:</strong> <code>bash scripts/release-packager-broken.sh</code> in <code>PASS</code> đủ 5 dòng CHECK 1–5, kết thúc bằng <code>=== KET QUA: PASS=5 FAIL=0 ===</code> và thoát mã <code>0</code>.</p>

<div class="callout warn">
<p><strong>🐧 Chỉ Linux / Bash 4+ &amp; 5.2 (chạy trên Ubuntu / WSL2 — KHÔNG chạy được trên <code>/bin/bash</code> 3.2 của macOS):</strong></p>
<p>VPS production của bạn (Ubuntu 24.04) chạy <code>bash 5.2</code> và <code>/bin/sh -&gt; dash</code>. Nếu thử trên WSL2 hoặc VPS Ubuntu khác máy chính, hãy chạy lại khối dựng ở mục <strong>🧰 Chuẩn bị</strong> trên máy Ubuntu/WSL2 đó, rồi <code>cd ~/lab-lnx-6</code> (vì đoạn 3 đọc <code>config/hosts.txt</code>). Không chạy trên macOS <code>/bin/bash</code> 3.2 vì các lệnh <code>declare -l</code>, <code>&#36;{s^^}</code>, <code>&#36;{v@Q}</code> và <code>mapfile</code> sẽ báo lỗi:</p>
<pre><code class="language-bash"># 1. Doi hoa/thuong Bash 4+, declare -l va @Q dat nhay an toan (Bai 6.1 &amp; 6.3)
declare -l low="LabFlow-V2"
echo "$low"
s="deployment"
echo "&#36;{s^^} | &#36;{s,,} | &#36;{s^}"
v="it's &#92;"x&#92;" &#92;$y"
echo "&#36;{v@Q}"

# 2. Bay patsub_replacement cua Bash 5.2: dau &amp; khong nhay no thanh doan vua khop! (Bai 6.3)
q="a=1&amp;b=2"; u="x?QUERY"
echo "&#36;{u/QUERY/$q}"
echo "&#36;{u/QUERY/"$q"}"

# 3. mapfile -t: doc tung dong vao mang gon gang khong can vong lap (Bash 4+, Bai 6.5)
mapfile -t hosts &lt; config/hosts.txt
hosts=("&#36;{hosts[@]%$'&#92;r'}")
echo "count=&#36;{#hosts[@]} first=[&#36;{hosts[0]}]"

# 4. Ubuntu /bin/sh la dash — tu choi == trong [ ] va [[ ]] (Bai 6.4)
sh -c '[ a == a ] &amp;&amp; echo ok'
sh -c '[[ a == a ]]'

# 5. GNU df --output=pcent so voi dang di dong df -P (Bai 6.4)
df --output=pcent / | tail -1 | tr -dc 0-9; echo "%"</code></pre>
<p>Lưu ý ở đoạn 3: <code>mapfile -t</code> chỉ cắt <code>&#92;n</code> mà giữ nguyên ký tự <code>&#92;r</code> của Windows (khiến con trỏ quay về đầu dòng và dấu <code>]</code> đè lên chữ <code>c</code> của <code>count</code>), nên dòng <code>hosts=("&#36;{hosts[@]%$'&#92;r'}")</code> gỡ sạch <code>&#92;r</code> ở cuối mọi phần tử trước khi in.</p>
<p><strong>Output mong đợi</strong> (chạy thật trên Ubuntu 26.04; dòng cuối là mức dùng đĩa của máy bạn nên sẽ khác. Xem lại <a href="/courses/linux-bash/learn?lessonSlug=lnx-6-3-khai-trien-tham-so">Bài 6.3</a> và <a href="/courses/linux-bash/learn?lessonSlug=lnx-6-4-ma-thoat-dieu-kien">Bài 6.4</a> — để ý trên macOS <code>/bin/bash</code> 3.2, <code>&#36;{u/QUERY/$q}</code> in ra nguyên <code>x?a=1&amp;b=2</code>, nhưng từ Bash 5.2 trở lên thì dấu <code>&amp;</code> biến thành <code>QUERY</code> trừ khi bạn nháy kép <code>"$q"</code>!):</p>
<pre><code class="language-text">labflow-v2
DEPLOYMENT | deployment | Deployment
'it'&#92;''s "x" $y'
x?a=1QUERYb=2
x?a=1&amp;b=2
count=4 first=[  web-01]
sh: 1: [: a: unexpected operator
sh: 1: [[: not found
1%</code></pre>
</div>

<h3>⚠️ Lỗi hay gặp</h3>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Dán thử lệnh Bash vào terminal mặc định (<code>zsh</code>) trên macOS rồi tưởng script đã đúng.</strong> Terminal Mac mở bằng <code>zsh</code>. Trong <code>zsh</code>, <code>$v</code> thiếu nháy KHÔNG bị cắt từ, <code>{1..$n}</code> chạy ngon, <code>$((08))</code> ra <code>8</code> và mảng bắt đầu từ chỉ số <code>1</code>. Một đoạn mã chạy êm trong terminal Mac có thể vỡ ngay lập tức khi chạy dưới <code>#!/usr/bin/env bash</code> trên Ubuntu CI. <strong>Cách sửa:</strong> Luôn chạy thử bằng <code>bash script.sh</code> (đừng thử bằng <code>zsh</code> và đừng gọi <code>sh script.sh</code>).</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Viết <code>local out=$(risky_cmd) || return 1</code> trong hàm.</strong> Bash chạy <code>risky_cmd</code>, đưa kết quả cho lệnh dựng sẵn <code>local</code>, rồi gán <code>$?</code> theo mã thoát của <code>local</code> — thứ LUÔN trả về <code>0</code>! Lỗi biến mất hoàn toàn và <code>return 1</code> không bao giờ chạy. <strong>Cách sửa:</strong> Tách khai báo và phép gán ra hai dòng riêng: <code>local out</code> rồi xuống dòng <code>out=$(risky_cmd) || return 1</code>.</p></div>
<ul>
<li><strong>Triệu chứng:</strong> Script báo <code>bash: name: command not found</code> ở dòng <code>name = "Binh"</code>. <strong>Nguyên nhân:</strong> Dấu cách quanh <code>=</code> làm Bash tưởng <code>name</code> là một lệnh nhận hai tham số <code>=</code> và <code>Binh</code>. <strong>Cách sửa:</strong> Viết liền <code>name="Binh"</code> không dấu cách hai bên dấu <code>=</code>.</li>
<li><strong>Triệu chứng:</strong> <code>[ $a &gt; $b ]</code> âm thầm báo đúng VÀ tự đẻ ra một file rỗng tên <code>9</code> ngay trong thư mục! <strong>Nguyên nhân:</strong> Trong <code>[ ]</code> chuẩn POSIX, dấu <code>&gt;</code> trần là phép chuyển hướng stdout chứ không phải phép so sánh; còn trong <code>[[ ]]</code>, <code>&gt;</code> so theo thứ tự từ điển nên <code>"10" &lt; "9"</code>. <strong>Cách sửa:</strong> Dùng <code>(( a &gt; b ))</code> cho mọi phép so sánh số, sau khi đã kiểm chữ số bằng <code>[[ $a =~ ^[0-9]+$ ]]</code>.</li>
<li><strong>Triệu chứng:</strong> <code>cat file | while read -r line; do ((n++)); done; echo "$n"</code> luôn in <code>0</code> và rớt mất dòng cuối. <strong>Nguyên nhân:</strong> Ống dẫn đẩy <code>while</code> sang một shell con (xong vòng thì <code>n</code> chết theo), còn <code>read</code> trả mã <code>1</code> khi gặp cuối file không có ký tự xuống dòng. <strong>Cách sửa:</strong> Chuyển hướng vào vòng lặp và thêm điều kiện giữ dòng cuối: <code>while IFS= read -r line || [[ -n $line ]]; do ... done &lt; file</code> (hoặc <code>&lt; &lt;(lệnh)</code> cho output của lệnh).</li>
<li><strong>Triệu chứng:</strong> <code>&#36;{s:-4}</code> in nguyên cả chuỗi thay vì 4 ký tự cuối. <strong>Nguyên nhân:</strong> Thiếu dấu cách trước <code>-4</code> làm Bash đọc <code>:-</code> thành toán tử giá trị mặc định! <strong>Cách sửa:</strong> Luôn chèn một dấu cách trước vị trí âm: <code>&#36;{s: -4}</code>.</li>
<li><strong>Triệu chứng:</strong> Script chạy êm với tên file sạch (<code>a.txt</code>, <code>b.txt</code>) rồi vỡ tan trên production khi người dùng tải lên <code>Bao cao Q3.pdf</code> hoặc file bắt đầu bằng dấu <code>-</code>. <strong>Nguyên nhân:</strong> Cắt từ trên biến/<code>$(ls)</code> thiếu nháy và nhầm tên file thành cờ tuỳ chọn. <strong>Cách sửa:</strong> Lặp trực tiếp qua glob (<code>for f in uploads/*</code> kèm <code>[[ -e $f ]] || continue</code>), luôn nháy kép <code>"$f"</code> và đặt <code>--</code> trước đường dẫn (<code>rm -- "$f"</code>).</li>
</ul>

<h3>💡 Gợi ý</h3>
<details><summary>Gợi ý 1 — Hướng nghĩ (chưa lộ cú pháp đáp án)</summary>
<p><strong>Cho Nhiệm vụ 4C (<code>preflight-todo.sh</code>):</strong> Hãy coi script như cửa kiểm tra an ninh sân bay: kiểm số lượng tham số trước, kiểm tên môi trường hợp lệ thứ hai, kiểm mức phần trăm đĩa thật sự là con số TRƯỚC khi so với ngưỡng 90, rồi kiểm đủ thuộc tính của file cấu hình trước khi so thời gian sửa file. Mỗi chốt hỏng đều in lý do ra stderr và dừng ngay với đúng mã quy ước (<code>2</code> khi gọi sai cách/sai tham số, <code>1</code> khi lỗi điều kiện môi trường).</p>
<p><strong>Cho Nhiệm vụ 6 (<code>release-packager-broken.sh</code>):</strong> Đọc từng dòng <code>FAIL</code> như một mũi tên chỉ thẳng về đúng một bài trong Chương 6: CHECK 1 dính tới hệ cơ số và thứ tự chia số nguyên (Bài 6.1); CHECK 2 là hậu quả của việc lặp trên output lệnh liệt kê thư mục (Bài 6.2 &amp; 6.5); CHECK 3 là ranh giới giữa "chưa đặt" với "rỗng" cộng phép so chuỗi vs so số (Bài 6.3 &amp; 6.4); CHECK 4 gộp ba lỗi đọc dòng kinh điển trên file sửa từ Windows (Bài 6.5); CHECK 5 liên quan đến tầm vực biến trong hàm và lệnh nào thật sự quyết định <code>$?</code> (Bài 6.1 &amp; 6.5).</p>
</details>

<details><summary>Gợi ý 2 — Gọi tên đúng cơ chế cho từng lỗi</summary>
<ul>
<li><strong>Nhiệm vụ 4C:</strong> Dùng <code>case "$env_name" in staging|production) ;; *) ... ;; esac</code> cho môi trường; gán regex <code>re_digits='^[0-9]+$'</code> rồi kiểm <code>[[ ! $disk_pct =~ $re_digits ]]</code> (vế phải KHÔNG nháy!); kiểm trần đĩa bằng <code>(( 10#$disk_pct &gt;= 90 ))</code>; gom phép thử file vào một <code>[[ ! -f $cfg_file || ! -s $cfg_file || ! -r $cfg_file ]]</code>; và so thời gian sửa bằng <code>[[ src/app.ts -nt dist/app.js ]]</code>.</li>
<li><strong>Nhiệm vụ 6 CHECK 1:</strong> Số <code>0</code> đầu trong <code>release_month="08"</code> bị Bash đọc thành hệ tám (chữ số <code>8</code> không hợp lệ), còn phép chia nguyên <code>60 / 80</code> bị cắt về <code>0</code> trước khi nhân <code>100</code>. Hãy ép hệ mười bằng <code>10#</code> trước <code>$release_month</code>, và nhân <code>100</code> TRƯỚC khi chia cho <code>total_chunks</code>.</li>
<li><strong>Nhiệm vụ 6 CHECK 2:</strong> <code>$(ls uploads)</code> không nháy bị cắt từ (vỡ dấu cách) và nổ glob lần hai (với file tên <code>*</code>). Bỏ <code>for f in $(ls uploads)</code>, thay bằng glob trực tiếp <code>for f in uploads/*</code> kèm chốt <code>[[ -e $f ]] || continue</code> (để ý <code>$f</code> lúc này đã chứa sẵn tiền tố <code>uploads/</code> rồi!).</li>
<li><strong>Nhiệm vụ 6 CHECK 3:</strong> Thêm dấu hai chấm (<code>:?</code> thay cho <code>?</code>) để <code>DATABASE_URL=</code> rỗng cũng bị chặn, và đổi <code>[[ "$used_pct" &gt; "$limit_pct" ]]</code> thành so sánh số <code>(( used_pct &gt; limit_pct ))</code>.</li>
<li><strong>Nhiệm vụ 6 CHECK 4:</strong> Ba lỗi chồng lên nhau: ống dẫn đẩy <code>while</code> sang shell con (nên biến đếm về <code>0</code> ở shell cha), dòng cuối thiếu ký tự xuống dòng (nên <code>read</code> trả <code>1</code> và bỏ sót <code>cache-01</code>), và ký tự <code>&#92;r</code> của Windows dính cuối cột <code>role</code> (khiến <code>"worker&#92;r" != "worker"</code>). Bỏ <code>cat config/targets.csv |</code>, chuyển thành <code>done &lt; config/targets.csv</code>; thêm <code>|| [[ -n $host || -n $role ]]</code> để giữ dòng cuối; gỡ <code>&#92;r</code> cuối cả hai trường bằng <code>&#36;{role%$'&#92;r'}</code>.</li>
<li><strong>Nhiệm vụ 6 CHECK 5:</strong> Khai báo <code>local sum i</code> trên một dòng riêng, rồi gán <code>sum=$(cat "$1" 2&gt;/dev/null) || return 1</code> ở dòng ngay dưới.</li>
</ul>
</details>

<details><summary>Gợi ý 3 — Mảnh mã gần lời giải</summary>
<pre><code class="language-bash"># Task 4C core checks:
re_digits='^[0-9]+$'
if [[ ! $disk_pct =~ $re_digits ]]; then ... exit 1; fi
if (( 10#$disk_pct &gt;= 90 )); then ... exit 1; fi
if [[ ! -f $cfg_file || ! -s $cfg_file || ! -r $cfg_file ]]; then ... exit 1; fi
[[ src/app.ts -nt dist/app.js ]] &amp;&amp; build_needed="yes"

# Task 6 CHECK 4 safe CSV loop:
while IFS=, read -r host role || [[ -n $host || -n $role ]]; do
  host="&#36;{host%$'&#92;r'}"
  role="&#36;{role%$'&#92;r'}"
  ...
done &lt; config/targets.csv

# Task 6 CHECK 5 safe function:
read_manifest() {
  local sum i
  sum=$(cat "$1" 2&gt;/dev/null) || return 1
  i=99
  : "$i"
  printf '%s&#92;n' "$sum"
}</code></pre>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<table>
<thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự chấm</th></tr></thead>
<tbody>
<tr><td>Nhiệm vụ 1 — Biến, số học, <code>export</code> &amp; symlink <code>SCRIPT_DIR</code></td><td>1.5</td><td>Output ra đúng <code>[labflow_v2]</code>, <code>right_pct=46%</code>, <code>base10_next=9</code>, <code>child_env</code> ẩn biến chưa export, <code>read_r=[C:&#92;lab&#92;sync]</code>, và <code>naive_basename=bin</code> khác <code>real_basename=scripts</code>.</td></tr>
<tr><td>Nhiệm vụ 2 — Dấu nháy, 6 bước khai triển, mảng, <code>IFS</code> &amp; vế phải <code>[[ ]]</code></td><td>1.5</td><td><code>bad-wrap.sh</code> vọt lên <code>argc=15</code> còn <code>good-wrap.sh</code> giữ <code>argc=6</code>; mảng truyền trọn <code>[Bao cao Lab 06.pdf]</code>; <code>users.colon</code> tách sạch; <code>==</code>/<code>=~</code> không nháy khớp còn có nháy thì không khớp.</td></tr>
<tr><td>Nhiệm vụ 3 — Khai triển tham số Bash thuần &amp; đo tốc độ</td><td>1.5</td><td>Đúng bảng 3 trạng thái; <code>:?</code> chặn <code>DATABASE_URL=</code> rỗng; ra <code>docker_tag=labflow:release-labflow-v2.2</code>; <code>utf8_len=5</code> vs <code>c_byte_len=9</code>; duyệt đủ 4 biến <code>&#36;{!LF_@}</code>; Bash thuần vượt xa <code>basename</code>.</td></tr>
<tr><td>Nhiệm vụ 4 — Mã thoát, bẫy so sánh &amp; <code>preflight-todo.sh</code></td><td>1.5</td><td>Đo đúng <code>0/1/127/126/44</code> &amp; <code>PIPESTATUS</code> <code>1 0</code>; <code>preflight-todo.sh</code> qua đủ 7 ca (gồm cả <code>095</code>) với đúng mã <code>2, 2, 1, 1, 1, 0, 1</code> và in <code>PREFLIGHT_OK env=staging disk=42% build=yes</code>.</td></tr>
<tr><td>Nhiệm vụ 5 — Vòng lặp an toàn, sửa CRLF/LF/pipe/stdin, <code>local</code> &amp; <code>xargs -P</code></td><td>1.5</td><td><code>find_print0_count=6</code>; đọc <code>hosts.txt</code> ra <code>fixed_redirect_cnt=4</code> giữ nguyên dấu cách/gạch chéo/dòng cuối; <code>stdin_guarded_cnt=4</code>; <code>good_fn</code> trả <code>rc=1 caller_i=1</code>; <code>xargs -0 -P 4</code> xong đủ 4 mục.</td></tr>
<tr><td>Nhiệm vụ 6 — Sửa đủ 5 lỗi trong <code>release-packager-broken.sh</code></td><td>2.5</td><td>Chạy <code>bash scripts/release-packager-broken.sh</code> in <code>PASS</code> đủ CHECK 1–5, kết thúc bằng <code>=== KET QUA: PASS=5 FAIL=0 ===</code> và thoát mã <code>0</code> (cộng điểm tự tin nếu <code>shellcheck</code> báo 0 lỗi).</td></tr>
<tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td>Hoàn thành trọn 6 nhiệm vụ trong <code>~/lab-lnx-6</code>, không đụng file nào ngoài thư mục lab.</td></tr>
</tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
<p><strong>1. Lời giải đầy đủ Nhiệm vụ 4C (<code>scripts/preflight-todo.sh</code>):</strong></p>
<pre><code class="language-bash">#!/bin/bash
# Loi giai cho Nhiem vu 4C — Lab Chuong 6 (chot chan truoc deploy)
# Cach chay: bash scripts/preflight-todo.sh &lt;env&gt; &lt;disk_pct&gt; &lt;config_file&gt;

set -u

if [[ $# -ne 3 ]]; then
  echo "usage: $0 &lt;staging|production&gt; &lt;disk_pct&gt; &lt;config_file&gt;" &gt;&amp;2
  exit 2
fi

env_name="$1"
disk_pct="$2"
cfg_file="$3"

case "$env_name" in
  staging|production) ;;
  *)
    echo "error: invalid env: $env_name (expected staging or production)" &gt;&amp;2
    exit 2
    ;;
esac

re_digits='^[0-9]+$'
if [[ ! $disk_pct =~ $re_digits ]]; then
  echo "error: disk_pct must be a non-negative integer: $disk_pct" &gt;&amp;2
  exit 1
fi

if (( 10#$disk_pct &gt;= 90 )); then
  echo "error: disk usage too high (&#36;{disk_pct}% &gt;= 90%)" &gt;&amp;2
  exit 1
fi

if [[ ! -f $cfg_file || ! -s $cfg_file || ! -r $cfg_file ]]; then
  echo "error: config file missing, empty, or unreadable: $cfg_file" &gt;&amp;2
  exit 1
fi

build_needed="no"
if [[ src/app.ts -nt dist/app.js ]]; then
  build_needed="yes"
fi

echo "PREFLIGHT_OK env=&#36;{env_name} disk=&#36;{disk_pct}% build=&#36;{build_needed}"
exit 0</code></pre>
<p><strong>Vì sao chọn từng dòng như vậy:</strong> Thoát mã <code>2</code> cho sai số tham số hoặc sai tên môi trường tuân theo quy ước CLI Unix ("người gọi dùng sai cách"), còn mã <code>1</code> báo lỗi điều kiện môi trường lúc chạy. Kiểm <code>[[ ! $disk_pct =~ $re_digits ]]</code> với biến regex <em>không nháy</em> chặn chuỗi chữ (và chặn luôn lỗ hổng tiêm biểu thức số học!) trước khi <code>(( 10#$disk_pct &gt;= 90 ))</code> so sánh ở hệ mười. Gom <code>-f</code>, <code>-s</code> và <code>-r</code> bảo đảm file cấu hình là file thường, khác rỗng và đọc được, còn <code>-nt</code> so thời gian sửa trực tiếp ngay trong Bash không cần gọi <code>stat</code>.</p>

<p><strong>2. Lời giải đầy đủ Nhiệm vụ 6 (<code>scripts/release-packager-broken.sh</code>):</strong></p>
<pre><code class="language-bash">#!/bin/bash
# Loi giai cho Nhiem vu 6 — Lab Chuong 6 (da sua du 5 loi)
# Chay tu thu muc goc cua lab: bash scripts/release-packager-broken.sh

set -u

SCRIPT_DIR="$(cd "$(dirname "$0")" &amp;&amp; pwd)"
LAB_DIR="$(cd "$SCRIPT_DIR/.." &amp;&amp; pwd)"
cd "$LAB_DIR" || exit 1

PASS_COUNT=0
FAIL_COUNT=0

echo "=== Kiem tra quy trinh dong goi LabFlow v2.2 ==="

# ------------------------------------------------------------------
# PHAN 1: Ep he 10 bang 10# cho thang 08 va nhan truoc khi chia nguyen
# ------------------------------------------------------------------
release_month="08"
next_month=$((10#$release_month + 1))
month_rc=$?
done_chunks=60
total_chunks=80
progress_pct=$((done_chunks * 100 / total_chunks))

if (( month_rc == 0 &amp;&amp; next_month == 9 &amp;&amp; progress_pct == 75 )); then
  echo "CHECK 1 [arithmetic]: PASS (next_month=$next_month progress=&#36;{progress_pct}%)"
  PASS_COUNT=$((PASS_COUNT + 1))
else
  echo "CHECK 1 [arithmetic]: FAIL (rc=$month_rc next_month=[$next_month] progress=&#36;{progress_pct}%)"
  FAIL_COUNT=$((FAIL_COUNT + 1))
fi

# ------------------------------------------------------------------
# PHAN 2: Lap qua glob truc tiep (khong dung $(ls)) + chot [[ -e ]]
# ------------------------------------------------------------------
found_files=0
missing_files=0
for f in uploads/*; do
  [[ -e $f ]] || continue
  found_files=$((found_files + 1))
done

if (( found_files == 6 &amp;&amp; missing_files == 0 )); then
  echo "CHECK 2 [uploads-glob]: PASS (found=$found_files missing=$missing_files)"
  PASS_COUNT=$((PASS_COUNT + 1))
else
  echo "CHECK 2 [uploads-glob]: FAIL (found=$found_files missing=$missing_files)"
  FAIL_COUNT=$((FAIL_COUNT + 1))
fi

# ------------------------------------------------------------------
# PHAN 3: Dung :? de chan ca bien rong va (( )) de so sanh so
# ------------------------------------------------------------------
blank_blocked=0
if ! (
  # shellcheck disable=SC1091
  . config/env.blank-url
  : "&#36;{DATABASE_URL:?DATABASE_URL is required}"
) &gt;/dev/null 2&gt;&amp;1; then
  blank_blocked=1
fi

used_pct=100
limit_pct=90
disk_blocked=0
if (( used_pct &gt; limit_pct )); then
  disk_blocked=1
fi

if (( blank_blocked == 1 &amp;&amp; disk_blocked == 1 )); then
  echo "CHECK 3 [config-disk-guard]: PASS (blank_blocked=1 disk_blocked=1)"
  PASS_COUNT=$((PASS_COUNT + 1))
else
  echo "CHECK 3 [config-disk-guard]: FAIL (blank_blocked=$blank_blocked disk_blocked=$disk_blocked)"
  FAIL_COUNT=$((FAIL_COUNT + 1))
fi

# ------------------------------------------------------------------
# PHAN 4: Chuyen huong &lt; thay vi ong dan, giu dong cuoi thieu &#92;n, go &#92;r
# ------------------------------------------------------------------
target_count=0
worker_seen=0
cache_seen=0
while IFS=, read -r host role || [[ -n $host || -n $role ]]; do
  host="&#36;{host%$'&#92;r'}"
  role="&#36;{role%$'&#92;r'}"
  target_count=$((target_count + 1))
  if [[ $role == "worker" ]]; then
    worker_seen=1
  fi
  if [[ $host == "cache-01" &amp;&amp; $role == "cache" ]]; then
    cache_seen=1
  fi
done &lt; config/targets.csv

if (( target_count == 4 &amp;&amp; worker_seen == 1 &amp;&amp; cache_seen == 1 )); then
  echo "CHECK 4 [csv-loop-crlf]: PASS (targets=$target_count worker=$worker_seen cache=$cache_seen)"
  PASS_COUNT=$((PASS_COUNT + 1))
else
  echo "CHECK 4 [csv-loop-crlf]: FAIL (targets=$target_count worker=$worker_seen cache=$cache_seen)"
  FAIL_COUNT=$((FAIL_COUNT + 1))
fi

# ------------------------------------------------------------------
# PHAN 5: Tach local sum ra dong rieng de giu $? va khai bao local i
# ------------------------------------------------------------------
read_manifest() {
  local sum i
  sum=$(cat "$1" 2&gt;/dev/null) || return 1
  i=99
  : "$i"
  printf '%s&#92;n' "$sum"
}

missing_caught=0
if ! read_manifest "manifests/does-not-exist.sha256" &gt;/dev/null; then
  missing_caught=1
fi

i=1
valid_sum=$(read_manifest "manifests/v2.2.sha256")
read_manifest "manifests/v2.2.sha256" &gt;/dev/null
caller_i_after="$i"

if (( missing_caught == 1 &amp;&amp; caller_i_after == 1 )) &amp;&amp; [[ -n $valid_sum ]]; then
  echo "CHECK 5 [function-local-rc]: PASS (missing_caught=1 caller_i=$caller_i_after)"
  PASS_COUNT=$((PASS_COUNT + 1))
else
  echo "CHECK 5 [function-local-rc]: FAIL (missing_caught=$missing_caught caller_i=$caller_i_after)"
  FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo "=== KET QUA: PASS=$PASS_COUNT FAIL=$FAIL_COUNT ==="
(( FAIL_COUNT == 0 ))</code></pre>
<p><strong>Giải thích vì sao mỗi cách sửa giải quyết dứt điểm lỗi:</strong></p>
<ul>
<li><strong>CHECK 1:</strong> <code>10#$release_month</code> ép hệ mười để tháng <code>"08"</code> không bao giờ dính lỗi cú pháp hệ tám; nhân <code>done_chunks * 100</code> trước khi chia cho <code>total_chunks</code> tránh phép chia số nguyên cắt cụt về <code>0</code>.</li>
<li><strong>CHECK 2:</strong> <code>for f in uploads/*</code> để chính Bash khai triển glob thành danh sách từ nguyên vẹn mà không cắt dấu cách hay khai triển glob lần hai lên file tên <code>*</code>; <code>[[ -e $f ]] || continue</code> bảo vệ khi thư mục trống để chữ <code>uploads/*</code> không lọt vào thân vòng lặp.</li>
<li><strong>CHECK 3:</strong> <code>&#36;{DATABASE_URL:?...}</code> (có dấu hai chấm) coi cả biến chưa đặt LẪN biến rỗng là lỗi, chặn đứng dòng <code>DATABASE_URL=</code> trong <code>.env</code>; <code>(( used_pct &gt; limit_pct ))</code> so sánh số nguyên thật (<code>100 &gt; 90</code> đúng) thay vì so chuỗi từ điển (<code>"100" &gt; "90"</code> sai).</li>
<li><strong>CHECK 4:</strong> Chuyển hướng <code>done &lt; config/targets.csv</code> giữ vòng lặp lại trong shell hiện tại để biến đếm không bị mất; <code>|| [[ -n $host || -n $role ]]</code> vớt được dòng cuối thiếu ký tự xuống dòng; <code>&#36;{host%$'&#92;r'}</code> và <code>&#36;{role%$'&#92;r'}</code> gỡ sạch ký tự CR của Windows ngay trong Bash thuần.</li>
<li><strong>CHECK 5:</strong> Khai báo <code>local sum i</code> trước giúp <code>i=99</code> chỉ sống nội bộ trong <code>read_manifest</code> (không đè lên <code>i=1</code> của bên gọi), và tách <code>sum=$(cat "$1" 2&gt;/dev/null) || return 1</code> ra dòng riêng để giữ nguyên mã thoát khác 0 của <code>cat</code> thay vì bị lệnh <code>local</code> ghi đè thành <code>0</code>.</li>
</ul>

<p><strong>Output chạy thật của bản đã sửa (<code>bash scripts/release-packager-broken.sh</code>):</strong></p>
<div class="out">=== Kiem tra quy trinh dong goi LabFlow v2.2 ===
CHECK 1 [arithmetic]: PASS (next_month=9 progress=75%)
CHECK 2 [uploads-glob]: PASS (found=6 missing=0)
CHECK 3 [config-disk-guard]: PASS (blank_blocked=1 disk_blocked=1)
CHECK 4 [csv-loop-crlf]: PASS (targets=4 worker=1 cache=1)
CHECK 5 [function-local-rc]: PASS (missing_caught=1 caller_i=1)
=== KET QUA: PASS=5 FAIL=0 ===</div>
</details>

<h3>🚀 Thử thách thêm</h3>
<ol>
<li><strong>Chuẩn hoá tên file hiểm ác bằng Bash thuần:</strong> Viết script <code>scripts/normalize-names.sh</code> sao chép (không xoá!) đủ 6 file trong <code>uploads/</code> sang <code>out/clean-uploads/</code>, đổi tên từng file CHỈ bằng khai triển tham số Bash (không dùng <code>sed</code>, không dùng <code>basename</code>, không dùng <code>tr</code> cho dấu cách/nháy — thay dấu cách bằng <code>_</code>, xoá dấu nháy đơn, thêm tiền tố <code>file_</code> cho tên bắt đầu bằng <code>-</code>, và đổi dấu <code>*</code> nguyên văn thành <code>star</code>). <strong>Đạt khi:</strong> <code>out/clean-uploads/</code> có đủ 6 file giữ nguyên nội dung từng byte và không còn dấu cách, dấu nháy đơn, dấu gạch đầu tên hay dấu sao nào.</li>
<li><strong>Bộ kiểm lược đồ <code>.env</code> di động:</strong> Viết <code>scripts/check-env.sh &lt;file_env&gt;</code> nạp file cấu hình trong một shell con, duyệt toàn bộ <code>&#36;{!LF_@}</code> đảm bảo không biến nào rỗng, kiểm <code>LF_DB_PORT</code> là số nguyên trong khoảng <code>1..65535</code> (dùng regex + <code>(( ))</code>), và kiểm <code>DATABASE_URL</code> bắt đầu bằng <code>postgres://</code> dùng <code>[[ == postgres://* ]]</code>. <strong>Đạt khi:</strong> Thoát <code>0</code> với <code>config/env.staging</code>, thoát <code>1</code> với <code>config/env.blank-url</code>, và thoát <code>1</code> với bản sao sửa thành <code>LF_DB_PORT=99999</code> hoặc <code>LF_DB_PORT=abc</code>.</li>
<li><strong>Tính mã băm song song có giới hạn:</strong> Tạo 12 file mẫu trong <code>out/batch/</code> (gồm 3 tên có dấu cách), tính SHA-256 bằng <code>find out/batch -type f -print0 | xargs -0 -P 4 ...</code> (dùng <code>sha256sum</code> hoặc <code>shasum -a 256</code>), và so thời gian thực tế giữa <code>-P 1</code> với <code>-P 4</code> khi mỗi lượt có kèm <code>sleep 0.15</code>. <strong>Đạt khi:</strong> Cả 12 file (kể cả tên có dấu cách) đều ra mã băm hợp lệ và <code>-P 4</code> kết thúc nhanh hơn rõ rệt so với <code>-P 1</code>.</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p><strong>Lab này ứng với việc gì khi đi làm:</strong> Mọi đội backend, DevOps hay sinh viên OJT đều phải đọc, viết và bảo trì các script bọc cho CI/CD (bước GitHub Actions, script entrypoint Docker kết thúc bằng <code>exec "$@"</code>, script chạy migration, sao lưu định kỳ và kiểm duyệt phát hành). Nắm vững Chương 6 là ranh giới giữa người chỉ biết chép lệnh từ mạng và kỹ sư nhìn phát ra ngay lỗi <code>local x=$(...)</code>, CRLF hay glob thiếu nháy khi soát PR hoặc xử lý sự cố lúc 3 giờ sáng. Bước tiếp theo, <a href="/courses/linux-bash/learn?lessonSlug=lnx-7-1-khung-script">Chương 7</a> nâng cấp bộ kỹ năng này thành script production với <code>set -euo pipefail</code>, <code>trap</code> và <code>shellcheck</code>; <a href="/courses/linux-bash/learn?lessonSlug=lnx-13-1-mang-mang-ket-hop">Chương 13</a> mở rộng thêm mảng kết hợp và luồng nâng cao; còn <a href="/courses/linux-bash/learn?lessonSlug=lnx-15-1-macos-zsh-bsd">Chương 15</a> đi sâu vào khác biệt giữa macOS <code>zsh</code>/BSD và WSL2.</p>
<p><strong>Ba câu phỏng vấn hay gặp (kèm trả lời mẫu ngắn):</strong></p>
<ol>
<li><strong>"Vì sao kỹ sư có kinh nghiệm cấm viết <code>for f in $(ls *.txt)</code> và bắt buộc dùng <code>"$@"</code> thay cho <code>$@</code>?"</strong><br><em>Trả lời mẫu:</em> Thay thế lệnh và <code>$@</code> không nháy đều đi qua bước cắt từ (theo <code>IFS</code>) và khai triển glob của Bash. Một tên file có dấu cách bị xẻ thành nhiều vòng lặp, còn một file có dấu <code>*</code> sẽ nở thành toàn bộ thư mục. Lặp trực tiếp qua glob (<code>for f in *.txt</code> kèm chốt <code>[[ -e $f ]] || continue</code>) hoặc <code>find -print0 | while IFS= read -r -d '' f</code>, và chuyển tiếp tham số bằng <code>"$@"</code> giữ nguyên vẹn từng tên file.</li>
<li><strong>"Tại sao <code>cat file | while read -r line; do ((count++)); done; echo "$count"</code> lại in ra <code>0</code>?"</strong><br><em>Trả lời mẫu:</em> Trong Bash, mỗi chặng của ống dẫn chạy trong một shell con (subshell) riêng. Việc tăng <code>count</code> trong shell con bên phải chỉ sửa bản sao của biến và biến mất ngay khi vòng lặp kết thúc. Cấp dữ liệu bằng chuyển hướng (<code>done &lt; file</code>) hoặc thay thế tiến trình (<code>done &lt; &lt;(lệnh)</code>) giữ vòng <code>while</code> lại trong shell hiện tại để biến sống sót.</li>
<li><strong>"Đoạn <code>local rev=$(git rev-parse HEAD) || return 1</code> trong một hàm Bash bị lỗi gì?"</strong><br><em>Trả lời mẫu:</em> Bản thân <code>local</code> là một lệnh và mã thoát của nó ghi đè lên <code>$?</code> của phép thay thế lệnh. Dù <code>git</code> thất bại, <code>local</code> vẫn trả về <code>0</code> nên nhánh <code>|| return 1</code> không bao giờ kích hoạt. Luôn tách khai báo và gán ra hai dòng: <code>local rev; rev=$(git rev-parse HEAD) || return 1</code>.</li>
</ol>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Word splitting (cắt từ)</span><span class="v">Bước 4 trong khai triển Bash: cắt kết quả không nháy thành nhiều tham số tại các ký tự <code>IFS</code>; bị tắt bởi dấu nháy kép.</span></div>
<div class="kv"><span class="k">IFS (dấu phân tách trường)</span><span class="v">Bộ ký tự dùng để cắt từ (mặc định: dấu cách, tab, xuống dòng); nên đặt cục bộ cho đúng một lệnh như <code>IFS=':' read -r ...</code>.</span></div>
<div class="kv"><span class="k">Parameter expansion (khai triển tham số)</span><span class="v">Các toán tử <code>&#36;{...}</code> ngay trong Bash cho giá trị mặc định (<code>:-</code>, <code>:?</code>), xén theo glob (<code>#</code>, <code>%</code>), thay thế (<code>/</code>, <code>//</code>), cắt lát và đọc gián tiếp (<code>&#36;{!v}</code>).</span></div>
<div class="kv"><span class="k">Command substitution (thay thế lệnh)</span><span class="v"><code>$(lệnh)</code> chạy lệnh trong shell con, bắt stdout, bỏ các ký tự xuống dòng ở cuối, để stderr chảy ra ngoài và giữ mã thoát trong <code>$?</code>.</span></div>
<div class="kv"><span class="k">Exit status / PIPESTATUS (mã thoát / mã từng chặng)</span><span class="v">Con số 0–255 mọi lệnh trả về (0 = thành công); mảng <code>PIPESTATUS[@]</code> lưu mã thoát của từng chặng trong ống dẫn vừa chạy.</span></div>
<div class="kv"><span class="k">Process substitution (thay thế tiến trình)</span><span class="v"><code>&lt;(lệnh)</code> biến stdout của lệnh thành một đường dẫn đọc được để <code>while read</code> ở lại shell cha thay vì rơi vào shell con của ống dẫn.</span></div>
<div class="kv"><span class="k">CRLF (xuống dòng kiểu Windows)</span><span class="v">Cặp ký tự <code>&#92;r&#92;n</code>; Bash coi <code>&#92;r</code> như dữ liệu thường trừ khi gỡ đi (<code>&#36;{v%$'&#92;r'}</code> hoặc <code>dos2unix</code>), soi được bằng <code>cat -vet</code>.</span></div>
<div class="kv"><span class="k">local scope (tầm vực cục bộ)</span><span class="v">Giới hạn biến chỉ sống trong hàm Bash hiện tại; thiếu <code>local</code> thì mọi biến đều là toàn cục và dễ giẫm lên biến của bên gọi.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Mặc định viết <code>"&#36;{var}"</code>, <code>$(lệnh)</code>, <code>"$@"</code> và <code>"&#36;{arr[@]}"</code> ở mọi nơi — nháy kép chặn cắt từ và glob, còn ngoặc nhọn chốt ranh giới tên biến.</li>
<li>Số học của Bash chỉ có số nguyên (hãy nhân trước khi chia!) và coi số <code>0</code> đứng đầu là hệ tám — luôn ép <code>10#$month</code> cho ngày/tháng đệm 0, và kiểm chữ số bằng <code>[[ =~ ^[0-9]+$ ]]</code> trước khi so sánh số với <code>(( ))</code>.</li>
<li>Dùng <code>&#36;{VAR:?thông điệp}</code> (có dấu hai chấm!) để dừng sớm với cả biến thiếu lẫn biến rỗng, và dùng <code>#</code>/<code>##</code>/<code>%</code>/<code>%%</code>/<code>//</code> để khỏi gọi <code>basename</code>/<code>sed</code> trong vòng lặp.</li>
<li>Nhớ rằng <code>if</code> chạy một lệnh thật rồi nhìn mã thoát <code>0</code>; dùng <code>[[ ]]</code> (không dùng <code>[ ]</code>) trong script Bash, để vế phải của <code>==</code>/<code>=~</code> không nháy khi khớp mẫu/regex, và đừng dùng <code>a &amp;&amp; b || c</code> thay cho <code>if/else</code>.</li>
<li>Tuyệt đối không phân tích <code>$(ls)</code>: lặp file qua glob kèm <code>[[ -e $f ]] || continue</code> hoặc <code>find -print0</code>; đọc dòng bằng <code>while IFS= read -r line || [[ -n $line ]]</code> từ <code>&lt; file</code> hoặc <code>&lt; &lt;(lệnh)</code>, gỡ <code>&#92;r</code> khi file đi qua Windows.</li>
<li>Trong hàm, khai báo <code>local</code> cho mọi biến, trả trạng thái qua <code>return</code> và dữ liệu qua stdout, và LUÔN tách <code>local out</code> với <code>out=$(lệnh) || return 1</code> thành hai dòng riêng.</li>
</ul>
<a class="link-card" href="https://www.gnu.org/software/bash/manual/bash.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">GNU Bash Reference Manual</span><span class="lc-sub">Tài liệu gốc chuẩn mực cho thứ tự khai triển 6 bước, dấu nháy, khai triển tham số, biểu thức điều kiện, vòng lặp và hàm.</span></span>
</a>
<a class="link-card" href="https://man7.org/linux/man-pages/dir_section_1.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Linux man-pages — Mục 1 (Lệnh người dùng)</span><span class="lc-sub">Trang tra cứu chuẩn cho bash, test, find, xargs, cat, tr, df và readlink trên hệ thống Linux.</span></span>
</a>
<a class="link-card" href="https://man7.org/linux/man-pages/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Dự án Linux man-pages</span><span class="lc-sub">Kho tài liệu chính thống về lệnh Linux, quy ước mã thoát, locale và cơ chế thừa kế môi trường.</span></span>
</a>
</div>
`,
};
