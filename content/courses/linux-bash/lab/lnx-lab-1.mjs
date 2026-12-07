/**
 * linux-bash — 🧪 Lab 1 — Auditing & Fixing the LabFlow Handover Workspace / 🧪 Lab 1 — Kiểm toán và sửa gói bàn giao dự án LabFlow
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-linux-bash/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (Claude/Gemini, soat/lnx-lab-1.v*.md). Ghép bằng ghep-lab.mjs 2026-12-07T08:08.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-linux-bash/chay/lnx-lab-1/. SINH LẠI bằng ghep-lab.mjs — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 1 — Auditing & Fixing the LabFlow Handover Workspace|||🧪 Lab 1 — Kiểm toán và sửa gói bàn giao dự án LabFlow",
  slug: "lnx-lab-1",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Thực hành tổng hợp Chương 1 trong tình huống bàn giao dự án LabFlow: điều hướng terminal, tự tra cứu, sửa script hỏng vì đường dẫn tương đối và dấu cách, xếp file theo cây FHS, pháp y file giả mạo và giải mã inode.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Hands-on Lab · The shell &amp; the filesystem</span>
<h2>Auditing and fixing the LabFlow handover workspace</h2>
<p class="lead">Put every skill from Chapter 1 to work in one realistic handover ticket: inspect hidden files, look up flags without leaving the terminal, fix a broken health-check script that fails outside its own folder and breaks on spaces, classify four incoming server files onto the FHS tree, expose two disguised uploads with <code>file</code> and <code>od</code>, and prove why truncating a log keeps its inode intact.</p>

<h3>🎬 Scenario</h3>
<p>Your SWP391 capstone team is building <strong>LabFlow</strong> — a lab-room booking and device-loan platform written in Express, TypeScript, Prisma, and PostgreSQL. The teammate who maintained the backend handover bundle just left for OJT (on-the-job training) and dropped an archive in the group chat before tomorrow morning's demo:</p>
<blockquote><p>"I zipped the <code>labflow-api</code> folder plus a snapshot of our server directory map. There is a <code>check-health.sh</code> script, but typing its name gives <code>command not found</code>, and running it from another folder fails with <code>No such file or directory</code>. Inside <code>reports/</code> there is a report whose filename has spaces, and inside <code>uploads/</code> alongside <code>lab-map.pdf</code> there are three odd files — one starts with a dash, and two others look suspicious. Also, yesterday someone deleted a 40 GB nginx log on the VPS and <code>df</code> still says the disk is full. Can you audit the whole package from the terminal?"</p></blockquote>
<p>Estimated time: <strong>60–90 minutes</strong>. Every step runs locally inside an isolated lab folder — zero risk to your real system, zero <code>sudo</code>.</p>
<p>This lab synthesises all four lessons of Chapter 1: <a href="/courses/linux-bash/learn?lessonSlug=lnx-1-1-dau-nhac-ba-lenh">1.1 — Prompt, navigation &amp; self-lookup</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-1-2-duong-dan">1.2 — Absolute &amp; relative paths</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-1-3-cay-thu-muc">1.3 — The Linux FHS directory tree</a>, and <a href="/courses/linux-bash/learn?lessonSlug=lnx-1-4-nhin-ky-mot-file">1.4 — Looking closely: ls -l, file, stat &amp; inodes</a>.</p>

<div class="callout ok"><p><strong>Everyday mental models to hold while working:</strong> think of the Linux filesystem as <em>one multi-storey office building with a single lobby <code>/</code></em> — an absolute path is the full street-to-room address, while a relative path is "go up one floor, turn left two rooms" (<code>../logs</code>). Think of an <strong>inode</strong> as the actual room and a <strong>filename</strong> as a nameplate on the door: removing a nameplate (<code>rm</code>) does not demolish the room while someone is still sitting inside it (an open process). And think of a <strong>file extension</strong> as a sticky label on a jar — <code>file</code> opens the lid and inspects the first bytes (the <em>magic number</em>) to see what is really inside.</p></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Task 1</span><span class="lz-t">Orient &amp; look up</span><span class="lz-d">Check prompt, expose dotfiles with <code>ls -A</code>, jump with <code>cd -</code>, query <code>type</code>, <code>help</code>, and <code>man -f</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 2</span><span class="lz-t">Tame tricky paths</span><span class="lz-d">Prove shell expands <code>~</code>, resolve paths with <code>realpath</code>, quote spaces, and handle dash-prefixed names.</span></div>
<div class="lz-step"><span class="lz-k">Task 3</span><span class="lz-t">Fix broken script</span><span class="lz-d">Debug <code>check-health.sh</code>: missing <code>./</code>, broken relative paths, unquoted spaces, and quoted <code>~</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 4</span><span class="lz-t">Map the FHS tree</span><span class="lz-d">Compare <code>/</code> on your OS, find the heaviest folder under <code>var/</code>, and file 4 items properly.</span></div>
<div class="lz-step"><span class="lz-k">Task 5</span><span class="lz-t">File forensics</span><span class="lz-d">Sort logs by size/time, catch disguised uploads via <code>file</code> and <code>od</code>, prove <code>chmod</code> updates <code>ctime</code> only.</span></div>
<div class="lz-step"><span class="lz-k">Task 6</span><span class="lz-t">Inode &amp; full disk</span><span class="lz-d">Inspect symlink inodes, read the <code>lsof +L1</code> snapshot, and verify <code>: &gt;</code> zeros a log without changing its inode.</span></div>
</div>

<h3>🎯 Goals and done-when</h3>
<p>After finishing this lab, you can say:</p>
<ul>
<li>I can orient myself in any unfamiliar project tree, spot hidden dotfiles before copying or deleting, and look up builtins vs. external commands offline with <code>type</code>, <code>help</code>, and <code>man</code>.</li>
<li>I can convert relative paths to absolute paths (<code>realpath</code>, <code>basename</code>, <code>dirname</code>) and safely handle filenames containing spaces or leading hyphens (<code>-</code>).</li>
<li>I can diagnose and fix a real shell script that fails with <code>command not found</code> or <code>No such file or directory</code> when invoked from another working directory.</li>
<li>I can place config, custom scripts, logs, and temporary files in their proper FHS locations and identify which directory under <code>/var</code> is consuming space.</li>
<li>I can read every column of <code>ls -l</code>, detect files whose extension lies about their real content using <code>file</code> and <code>od</code>, distinguish <code>mtime</code> from <code>ctime</code>, and explain why deleting an open log file does not free disk space.</li>
</ul>
<div class="callout ok"><p><strong>Overall lab done-when:</strong></p>
<ul>
<li>Your fixed <code>check-health.sh</code> prints identical clean output whether run from <code>~/lab-lnx-1</code> or from <code>~/lab-lnx-1/labflow-api/scripts</code>.</li>
<li><code>uploads/-weird-temp.log</code> is removed safely without errors, and both disguised uploads (<code>avatar-student.jpg</code> and <code>sensor-export.txt</code>) are identified by real type and magic bytes.</li>
<li><code>server-map/incoming/</code> is empty and all four files sit in their correct FHS destinations.</li>
<li>You have observed <code>Change</code> (<code>ctime</code>) advance while <code>Modify</code> (<code>mtime</code>) stays frozen in March 2025, and observed <code>: &gt;</code> drop file size from <code>10240</code> to <code>0</code> while keeping the exact same inode number.</li>
</ul></div>

<h3>🧰 Setup</h3>
<p><strong>Platform compatibility:</strong> Every hands-on task below runs on both <strong>macOS</strong> (bash 3.2 / zsh, BSD core tools) and <strong>Ubuntu 24.04 / WSL2</strong> (bash 5.2, GNU coreutils 9.4). Where GNU and BSD flags differ (<code>stat -c</code> vs. <code>stat -f</code>, <code>help -d</code> vs. <code>help -s</code>, <code>od -t x1z</code> vs. <code>od -t x1</code>), both forms are shown side by side. Steps that only exist on Linux (such as reading <code>/proc/uptime</code> or inspecting a live <code>/bin -&gt; usr/bin</code> symlink on Ubuntu) are clearly tagged <strong>🐧 Linux only</strong>. All <code>.out</code> blocks below were captured on the authoring machine (<strong>macOS arm64, <code>/bin/bash</code> 3.2.57, BSD tools</strong>) — timestamps, inode numbers, usernames, and absolute parent paths will differ on your machine.</p>
<p>If your Mac terminal opens in <code>zsh</code> (prompt ends with <code>%</code>), switch to bash for this lab by typing <code>bash</code> so <code>help</code> and bash builtins behave as shown. All commands run strictly inside <code>~/lab-lnx-1</code> — never touch system directories or use <code>sudo</code>.</p>

<p><strong>1. Create a starter folder and save BOTH files side by side.</strong> Create a working folder (for example <code>mkdir -p ~/lab-lnx-1-setup &amp;&amp; cd ~/lab-lnx-1-setup</code>) and save both <code>check-health.sh</code> and <code>chuan-bi.sh</code> into that <strong>same directory</strong> — <code>chuan-bi.sh</code> copies <code>"$SCRIPT_DIR/check-health.sh"</code> from right next to itself.</p>
<p>First, save <code>check-health.sh</code>:</p>
<pre><code class="language-bash">#!/bin/bash
# Starter check-health.sh (BROKEN on purpose for Task 3)
# The next two lines resolve the project's absolute path (variables &amp; $(...) are taught in Chapters 6-7):
SCRIPT_DIR="$(dirname "$(realpath "$0")")"
APP_DIR="$(realpath "$SCRIPT_DIR/..")"

echo "=== LabFlow health check ==="
echo "Project root: $APP_DIR"

# TODO 1: replace relative path with an absolute path using "$APP_DIR"
cat config/service.conf

# TODO 2: quote the path with spaces and make it absolute using "$APP_DIR"
cat reports/Bao cao tuan 1.txt

# Not every bug is labelled TODO — read the error output carefully to diagnose the rest:
wc -l logs/error.log
head -n 1 "~/lab-lnx-1/labflow-api/README.md"</code></pre>

<p>Next, save <code>chuan-bi.sh</code> in the <strong>same folder</strong>:</p>
<pre><code class="language-bash">#!/bin/bash
# Build an isolated practice workspace for Chapter 1 Lab (macOS bash 3.2 &amp; Ubuntu bash 5)
# Usage: bash chuan-bi.sh [target-dir]
# Default: creates ./lab beside this script (pass ~/lab-lnx-1 for this lab).

set -eu

SCRIPT_DIR="$(cd "$(dirname "$0")" &amp;&amp; pwd)"
LAB_DIR="&#36;{1:-$SCRIPT_DIR/lab}"

# Safety rail: never delete /, $HOME, or a path outside the lab folder name
case "$LAB_DIR" in
  ""|"/"|"$HOME"|"$HOME/")
    echo "Loi an toan: thu muc dich khong hop le: $LAB_DIR" &gt;&amp;2
    exit 1
    ;;
  */lab|*/lab-lnx-1|lab|lab-lnx-1)
    ;;
  *)
    echo "Loi an toan: ten thu muc dich phai ket thuc bang /lab hoac /lab-lnx-1 (nhan: $LAB_DIR)" &gt;&amp;2
    exit 1
    ;;
esac

if [ -d "$LAB_DIR" ]; then
  rm -rf "&#36;{LAB_DIR:?}"
fi

mkdir -p &#92;
  "$LAB_DIR/labflow-api/src" &#92;
  "$LAB_DIR/labflow-api/config" &#92;
  "$LAB_DIR/labflow-api/logs" &#92;
  "$LAB_DIR/labflow-api/reports" &#92;
  "$LAB_DIR/labflow-api/scripts" &#92;
  "$LAB_DIR/labflow-api/uploads" &#92;
  "$LAB_DIR/server-map/etc/labflow" &#92;
  "$LAB_DIR/server-map/usr/local/bin" &#92;
  "$LAB_DIR/server-map/var/log/labflow" &#92;
  "$LAB_DIR/server-map/var/lib/postgresql" &#92;
  "$LAB_DIR/server-map/var/cache/nginx" &#92;
  "$LAB_DIR/server-map/tmp" &#92;
  "$LAB_DIR/server-map/incoming" &#92;
  "$LAB_DIR/snapshots"

# 1. Files inside labflow-api (including hidden dotfiles)
cat &gt; "$LAB_DIR/labflow-api/.env" &lt;&lt;'EOF'
PORT=4000
NODE_ENV=development
DB_HOST=127.0.0.1
EOF

cat &gt; "$LAB_DIR/labflow-api/.gitignore" &lt;&lt;'EOF'
node_modules/
.env
logs/*.log
EOF

cat &gt; "$LAB_DIR/labflow-api/README.md" &lt;&lt;'EOF'
# LabFlow API (SWP391)
Express + TypeScript + PostgreSQL backend for lab room booking and device loans.
EOF

cat &gt; "$LAB_DIR/labflow-api/package.json" &lt;&lt;'EOF'
{
  "name": "labflow-api",
  "version": "1.0.0",
  "main": "src/server.ts"
}
EOF

cat &gt; "$LAB_DIR/labflow-api/src/server.ts" &lt;&lt;'EOF'
console.log("LabFlow API listening on port 4000");
EOF

cat &gt; "$LAB_DIR/labflow-api/config/service.conf" &lt;&lt;'EOF'
SERVICE=labflow-api
PORT=4000
LOG_LEVEL=info
EOF

cat &gt; "$LAB_DIR/labflow-api/reports/Bao cao tuan 1.txt" &lt;&lt;'EOF'
LabFlow SWP391 - Tuan 1: 42 luot dat phong, 0 su co nghiem trong.
EOF

# 2. Logs with different sizes and mtimes so ls -lhS and ls -ltr produce different orders
i=1
while [ "$i" -le 220 ]; do
  printf '2025-09-10T08:00:%02dZ GET /api/v1/labs 200 14ms req=%d&#92;n' $((i % 60)) "$i"
  i=$((i + 1))
done &gt; "$LAB_DIR/labflow-api/logs/access.log"
touch -t 202509100800 "$LAB_DIR/labflow-api/logs/access.log"

i=1
while [ "$i" -le 60 ]; do
  printf '2026-02-15T10:30:%02dZ DEBUG pool idle=4 active=1 req=%d&#92;n' $((i % 60)) "$i"
  i=$((i + 1))
done &gt; "$LAB_DIR/labflow-api/logs/debug.log"
touch -t 202602151030 "$LAB_DIR/labflow-api/logs/debug.log"

cat &gt; "$LAB_DIR/labflow-api/logs/error.log" &lt;&lt;'EOF'
2026-08-20T14:12:01Z ERROR PrismaClientKnownRequestError P2002 booking_slot_unique
2026-08-20T14:14:33Z ERROR Redis ECONNREFUSED 127.0.0.1:6379
2026-08-20T14:15:09Z ERROR GET /api/v1/devices/999 404 Not Found
EOF
touch -t 202608201415 "$LAB_DIR/labflow-api/logs/error.log"

# Symlink with target length 9 bytes ("error.log")
ln -s error.log "$LAB_DIR/labflow-api/logs/current-error"
touch -h -t 202608201410 "$LAB_DIR/labflow-api/logs/current-error"

# 3. Broken starter script for Task 3
cp "$SCRIPT_DIR/check-health.sh" "$LAB_DIR/labflow-api/scripts/check-health.sh"
chmod +x "$LAB_DIR/labflow-api/scripts/check-health.sh"

# 4. uploads/: 1 real PDF, 2 disguised files, 1 dash-prefixed filename
printf '%%PDF-1.7&#92;n1 0 obj&#92;n&lt;&lt; /Type /Catalog &gt;&gt;&#92;nendobj&#92;n%%%%EOF&#92;n' &gt; "$LAB_DIR/labflow-api/uploads/lab-map.pdf"

printf '#!/bin/sh&#92;necho "not an image"&#92;n' &gt; "$LAB_DIR/labflow-api/uploads/avatar-student.jpg"
touch -t 202503010900 "$LAB_DIR/labflow-api/uploads/avatar-student.jpg"

gzip -c "$LAB_DIR/labflow-api/config/service.conf" &gt; "$LAB_DIR/labflow-api/uploads/sensor-export.txt"

printf 'temporary debug dump - safe to remove&#92;n' &gt; "$LAB_DIR/labflow-api/uploads/-weird-temp.log"

# 5. Simulated FHS tree under server-map/
dd if=/dev/zero of="$LAB_DIR/server-map/var/lib/postgresql/data.bin" bs=1024 count=48 2&gt;/dev/null
dd if=/dev/zero of="$LAB_DIR/server-map/var/cache/nginx/cache.dat" bs=1024 count=16 2&gt;/dev/null
dd if=/dev/zero of="$LAB_DIR/server-map/var/log/labflow/old-api.log" bs=1024 count=8 2&gt;/dev/null
dd if=/dev/zero of="$LAB_DIR/server-map/tmp/demo-big.log" bs=1024 count=10 2&gt;/dev/null

# 4 files waiting for FHS 5-question classification
printf 'PORT=4000&#92;nWORKERS=2&#92;n' &gt; "$LAB_DIR/server-map/incoming/labflow.conf"
printf '#!/bin/bash&#92;necho "deploying labflow"&#92;n' &gt; "$LAB_DIR/server-map/incoming/deploy-labflow"
chmod +x "$LAB_DIR/server-map/incoming/deploy-labflow"
printf '2026-08-20 GET /health 200&#92;n' &gt; "$LAB_DIR/server-map/incoming/nginx-access.log"
printf 'scratch notes - ok to lose on reboot&#92;n' &gt; "$LAB_DIR/server-map/incoming/scratch.tmp"

# 6. Illustrative full-disk scenario on Ubuntu 24.04 (lsof +L1 output verbatim from Lesson 1.4)
cat &gt; "$LAB_DIR/snapshots/incident-disk.txt" &lt;&lt;'EOF'
# Kich ban minh hoa su co dia day tren VPS Ubuntu 24.04:
# Nguoi van hanh da rm /var/log/nginx/access.log (40 GB) trong luc nginx van dang mo file.
# Ket qua du -sh /var/log/nginx chi con vai KB (vi du 4.0K) nhung df -h van bao dia gan day (vi du 98%).
# Dong output lsof +L1 duoi day duoc trich nguyen van tu bai 1.4:
COMMAND   PID   USER  FD   TYPE  DEVICE  SIZE/OFF NLINK  NODE NAME
nginx    1284   root  12w   REG     8,1 42949672960     0 1049612 /var/log/nginx/access.log (deleted)
EOF

echo "Da dung san tap Lab Chuong 1 tai: $LAB_DIR"</code></pre>

<p><strong>2. Run the setup script from that same directory</strong> (where both <code>check-health.sh</code> and <code>chuan-bi.sh</code> are saved) to build your isolated workspace:</p>
<pre><code class="language-bash">cd ~/lab-lnx-1-setup
bash chuan-bi.sh ~/lab-lnx-1
cd ~/lab-lnx-1</code></pre>

<p><strong>Starting directory tree inside <code>~/lab-lnx-1</code>:</strong></p>
<pre><code class="language-text">lab-lnx-1/
├── labflow-api/
│   ├── .env                       # hidden dotfile
│   ├── .gitignore                 # hidden dotfile
│   ├── README.md
│   ├── package.json
│   ├── config/service.conf
│   ├── logs/
│   │   ├── access.log             # ~12 KB, modified Sep 2025 (largest, oldest)
│   │   ├── debug.log              # ~3.2 KB, modified Feb 2026
│   │   ├── error.log              # 209 B, modified Aug 2026 (newest)
│   │   └── current-error -&gt; error.log
│   ├── reports/Bao cao tuan 1.txt # filename containing spaces
│   ├── scripts/check-health.sh    # BROKEN starter script (Task 3)
│   ├── src/server.ts
│   └── uploads/
│       ├── -weird-temp.log        # filename starting with '-'
│       ├── avatar-student.jpg     # disguised file!
│       ├── lab-map.pdf
│       └── sensor-export.txt      # disguised file!
├── server-map/
│   ├── etc/labflow/
│   ├── incoming/                  # 4 files waiting to be classified (Task 4)
│   ├── tmp/demo-big.log           # 10 KB file for truncate test (Task 6)
│   ├── usr/local/bin/
│   └── var/ (cache/nginx, lib/postgresql, log/labflow)
└── snapshots/incident-disk.txt    # illustrative full-disk scenario (lsof +L1 line verbatim from 1.4)</code></pre>

<h3>🛠 Tasks</h3>

<h4>Task 1 — Orient yourself, expose hidden files, and look up commands without Google</h4>
<p><strong>Why this step:</strong> On a real handover VPS, deleting a folder that "looks empty" under plain <code>ls</code> can wipe <code>.env</code> or <code>.git</code>, and guessing flags from memory wastes time. This task drills <a href="/courses/linux-bash/learn?lessonSlug=lnx-1-1-dau-nhac-ba-lenh">Lesson 1.1</a>: reading the prompt, <code>pwd</code>, <code>ls -A</code>, <code>cd -</code>, <code>type -a</code>, <code>help</code>, and <code>man -f</code>.</p>
<p><strong>What to do:</strong></p>
<ol>
<li>Check your prompt first: confirm which user you are, which host, and that the prompt ends with <code>$</code> (or <code>%</code> in zsh), <strong>not</strong> <code>#</code> (root).</li>
<li>Move into <code>labflow-api</code> (use <strong>Tab completion</strong> after typing <code>cd lab</code> so the shell proves the path exists). Run <code>pwd</code>, plain <code>ls</code>, and <code>ls -A</code> to spot the two hidden dotfiles.</li>
<li>Jump into <code>src</code>, then relative-jump to <code>../logs</code>, and predict aloud what <code>cd -</code> will print <em>before</em> pressing Enter. Verify it.</li>
<li>Look up commands purely from the terminal: ask <code>type -a cd pwd ls</code>, read the builtin summary for <code>cd</code> and <code>pwd</code> (finding the flag of <code>pwd</code> that resolves symlinks), and ask <code>man -f crontab</code> which manual section documents the cron table file format rather than the command. <em>Note for minimal Ubuntu/WSL or Docker containers:</em> if <code>man -f</code> prints <code>nothing appropriate</code> (or <code>man</code> is not installed), install/rebuild the manual database with <code>sudo apt-get update &amp;&amp; sudo apt-get install -y man-db &amp;&amp; sudo mandb</code>, or open <code>man 5 crontab</code> directly.</li>
</ol>
<pre><code class="language-bash">cd ~/lab-lnx-1/labflow-api
pwd
ls
ls -A

cd src
pwd
cd ../logs
cd -

# Self-lookup inside bash (on macOS zsh, run "bash" first because zsh has no "help"):
type -a cd pwd ls
help -s cd pwd          # bash 3.2 (macOS) &amp; bash 5.2 (Ubuntu); Ubuntu also supports "help -d cd pwd"
help pwd
man -f crontab | head -2
# Optional interactive check: run "man 5 crontab", press / to search, n for next, q to quit.</code></pre>
<p><strong>Expected output</strong> (captured on authoring macOS arm64, <code>/bin/bash</code> 3.2.57; your absolute path and Ubuntu <code>type -a ls</code> alias line will differ):</p>
<div class="out">--- 1. Dinh vi va soi file an ---
…
config
logs
package.json
README.md
reports
scripts
src
uploads
.env
.gitignore
…
--- 3. Tu tra cuu: type, help, man -f ---
cd is a shell builtin
cd is /usr/bin/cd
pwd is a shell builtin
pwd is /bin/pwd
ls is /bin/ls
cd: cd [-L|-P] [dir]
pwd: pwd [-LP]
pwd: pwd [-LP]
    Print the current working directory.  With the -P option, pwd prints
    the physical directory, without any symbolic links; the -L option
    makes pwd follow symbolic links.
crontab(1)               - maintain crontab files for individual users (V3)
crontab(5)               - tables for driving cron</div>
<p><strong>Done when:</strong> <code>ls -A</code> reveals <code>.env</code> and <code>.gitignore</code> (hidden under plain <code>ls</code>); <code>cd -</code> prints <code>…/labflow-api/src</code>; and you can state why <code>cd</code> is a shell builtin, that <code>pwd -P</code> prints the physical path without symlinks, and that section <code>5</code> documents the <code>crontab</code> file format.</p>

<h4>Task 2 — Master paths: absolute vs. relative, spaces, and filenames starting with <code>-</code></h4>
<p><strong>Why this step:</strong> Nearly every mysterious <code>No such file or directory</code> or <code>invalid option</code> error traces back to how the shell splits words and expands shortcuts before a command runs. This task practices <a href="/courses/linux-bash/learn?lessonSlug=lnx-1-2-duong-dan">Lesson 1.2</a>.</p>
<p><strong>What to do:</strong></p>
<ol>
<li>Prove that the <em>shell</em> expands <code>~</code> before <code>echo</code> ever sees it by running <code>echo ~</code> and <code>echo "~"</code>.</li>
<li>From <code>labflow-api/src</code>, resolve <code>../config/service.conf</code> into an absolute path with <code>realpath</code>, then extract just the filename (<code>basename</code>) and just the parent folder (<code>dirname</code>).</li>
<li>Read the space-containing report <code>reports/Bao cao tuan 1.txt</code> safely with double quotes.</li>
<li>Move into <code>uploads/</code>, trigger the hyphen trap on <code>-weird-temp.log</code> with plain <code>cat -weird-temp.log</code>, then read it properly using <code>--</code> and delete it cleanly using <code>./</code>.</li>
</ol>
<pre><code class="language-bash">echo ~
echo "~"

cd ~/lab-lnx-1/labflow-api/src
realpath ../config/service.conf
basename "$(realpath ../config/service.conf)"
dirname  "$(realpath ../config/service.conf)"

cd ~/lab-lnx-1/labflow-api
cat "reports/Bao cao tuan 1.txt"

cd ~/lab-lnx-1/labflow-api/uploads
cat -weird-temp.log          # watch it fail: -w is parsed as a flag!
cat -- -weird-temp.log       # -- ends option parsing
rm ./-weird-temp.log         # ./ makes it clearly a path, not a flag
ls -A</code></pre>
<p><strong>Expected output</strong> (authoring macOS; your home directory on Ubuntu/WSL will be <code>/home/&lt;user&gt;</code> instead of <code>/Users/admin</code>, and GNU <code>cat</code> prints <code>cat: invalid option -- 'w'</code>):</p>
<div class="out">--- 1. Chung minh shell khai trien ~ ---
/Users/admin
~
--- 2. realpath, basename, dirname ---
…
service.conf
…
--- 3. Ten file co dau cach ---
LabFlow SWP391 - Tuan 1: 42 luot dat phong, 0 su co nghiem trong.
--- 4. File ten bat dau bang dau '-' ---
cat: illegal option -- w
usage: cat [-belnstuv] [file ...]
temporary debug dump - safe to remove
avatar-student.jpg
lab-map.pdf
sensor-export.txt</div>
<p><strong>Done when:</strong> <code>echo ~</code> prints your real home path while <code>echo "~"</code> prints literal <code>~</code>; <code>basename</code> outputs <code>service.conf</code>; the report line prints without errors; and <code>ls -A</code> inside <code>uploads/</code> no longer lists <code>-weird-temp.log</code>.</p>

<h4>Task 3 — Real-world debugging: fix the broken <code>check-health.sh</code> script</h4>
<p><strong>Why this step:</strong> Fixing someone else's broken script is one of the highest-value day-one skills at work. Here you reproduce four classic Chapter 1 failures from <a href="/courses/linux-bash/learn?lessonSlug=lnx-1-1-dau-nhac-ba-lenh">1.1</a> and <a href="/courses/linux-bash/learn?lessonSlug=lnx-1-2-duong-dan">1.2</a> — missing <code>./</code> (because <code>.</code> is intentionally omitted from <code>PATH</code> for security — covered in depth in <a href="/courses/linux-bash/learn?lessonSlug=lnx-8-1-path">Chapter 8</a>), relative paths breaking when invoked from another directory, an unquoted filename with spaces splitting into four bogus arguments, and a tilde (<code>~</code>) trapped inside double quotes so the shell never expands it.</p>
<p><strong>What to do:</strong></p>
<ol>
<li>Reproduce Failure 1: <code>cd ~/lab-lnx-1/labflow-api/scripts</code> and type <code>check-health.sh</code> (without <code>./</code>). Observe <code>command not found</code>.</li>
<li>Reproduce the remaining failures: go up to <code>~/lab-lnx-1</code> and run <code>./labflow-api/scripts/check-health.sh</code>. Read every single error line carefully!</li>
<li>Open <code>~/lab-lnx-1/labflow-api/scripts/check-health.sh</code>. Notice that only the first two broken commands are marked with <code># TODO</code> — the last two lines (<code>wc -l</code> and <code>head -n 1</code>) have <strong>no <code># TODO</code> label</strong> so you must diagnose them yourself from the error output. Fix all four commands so every path uses <code>"$APP_DIR/…"</code> wrapped in double quotes.</li>
<li>Re-run the script from <strong>two different directories</strong>: once from <code>~/lab-lnx-1</code> (<code>./labflow-api/scripts/check-health.sh</code>) and once from <code>~/lab-lnx-1/labflow-api/scripts</code> (<code>./check-health.sh</code>).</li>
</ol>
<p><strong>Real error output BEFORE your fix</strong> (captured on macOS BSD tools):</p>
<div class="out">=== LabFlow health check ===
…
cat: config/service.conf: No such file or directory
cat: reports/Bao: No such file or directory
cat: cao: No such file or directory
cat: tuan: No such file or directory
cat: 1.txt: No such file or directory
wc: logs/error.log: open: No such file or directory
head: ~/lab-lnx-1/labflow-api/README.md: No such file or directory</div>
<p>Look closely at the four lines about <code>Bao</code>, <code>cao</code>, <code>tuan</code>, and <code>1.txt</code> above: because <code>reports/Bao cao tuan 1.txt</code> had no quotes, the shell chopped it at every space and handed <code>cat</code> <strong>four separate filenames</strong>. Then look at the last two unmarked lines: <code>wc</code> fails because <code>logs/error.log</code> is relative, and <code>head</code> looks for a literal folder named <code>~</code> because <code>~</code> inside double quotes is never expanded by the shell! <em>BSD vs. GNU note:</em> macOS BSD <code>wc</code> prints <code>wc: logs/error.log: open: No such file or directory</code>, whereas Ubuntu/WSL GNU <code>wc</code> omits <code>open:</code> and prints <code>wc: logs/error.log: No such file or directory</code>.</p>
<p><strong>Commands to verify after your fix:</strong></p>
<pre><code class="language-bash">cd ~/lab-lnx-1
./labflow-api/scripts/check-health.sh

cd ~/lab-lnx-1/labflow-api/scripts
./check-health.sh</code></pre>
<p><strong>Expected output AFTER your fix:</strong></p>
<div class="out">--- 1. Go ten script khong co ./ -&gt; command not found ---
bash: check-health.sh: command not found
--- 2. Ap dung ban sua va chay tu thu muc lab/ ---
=== LabFlow health check ===
…
SERVICE=labflow-api
PORT=4000
LOG_LEVEL=info
LabFlow SWP391 - Tuan 1: 42 luot dat phong, 0 su co nghiem trong.
…
# LabFlow API (SWP391)
--- 3. Chay lai tu thu muc scripts/ (ket qua phai y het) ---
=== LabFlow health check ===
…
SERVICE=labflow-api
PORT=4000
LOG_LEVEL=info
LabFlow SWP391 - Tuan 1: 42 luot dat phong, 0 su co nghiem trong.
…
# LabFlow API (SWP391)</div>
<p><strong>Done when:</strong> Running <code>check-health.sh</code> from both <code>~/lab-lnx-1</code> and <code>~/lab-lnx-1/labflow-api/scripts</code> exits cleanly with zero <code>No such file or directory</code> errors, prints the 3 lines of <code>service.conf</code>, prints the Week 1 report line, prints <code>3 …/logs/error.log</code>, and prints <code># LabFlow API (SWP391)</code>.</p>

<h4>Task 4 — Read the FHS directory map and classify four handover files</h4>
<p><strong>Why this step:</strong> When you SSH onto an unfamiliar VPS during an outage, knowing where configs, growing logs, database data, and custom scripts belong turns panic into a 4-folder checklist (<a href="/courses/linux-bash/learn?lessonSlug=lnx-1-3-cay-thu-muc">Lesson 1.3</a>). You will inspect your host's real <code>/</code> (read-only), measure disk usage under our simulated <code>server-map/var/</code>, and place four incoming files using the 5-question FHS rule.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">/etc</span><span class="lz-v">Human-edited plain-text configuration per machine (<code>labflow.conf</code>, nginx, sshd). Never binaries or growing data.</span></div>
<div class="lz-layer"><span class="lz-k">/usr/local/bin</span><span class="lz-v">Your own scripts and manually installed tools (<code>deploy-labflow</code>). Already on <code>PATH</code>; package managers never overwrite it (unlike <code>/usr/bin</code>).</span></div>
<div class="lz-layer"><span class="lz-k">/var</span><span class="lz-v">Variable data that grows while services run: <code>/var/log</code> (logs like <code>nginx-access.log</code>), <code>/var/lib</code> (databases), <code>/var/cache</code>. First suspect when a disk fills up.</span></div>
<div class="lz-layer"><span class="lz-k">/tmp</span><span class="lz-v">World-writable scratch space (<code>scratch.tmp</code>), wiped on reboot or by age. Never keep anything you still need tomorrow.</span></div>
<div class="lz-layer"><span class="lz-k">/proc · /sys · /dev</span><span class="lz-v">Virtual filesystems generated by the kernel on the fly (🐧 Linux only for <code>/proc</code> &amp; <code>/sys</code>) — zero bytes on disk.</span></div>
</div>

<p><strong>The 5-question FHS placement rule (from <a href="/courses/linux-bash/learn?lessonSlug=lnx-1-3-cay-thu-muc">Lesson 1.3</a>):</strong></p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Is it human-edited configuration?</div><div class="lz-nsub">→ <code>/etc</code> for system-wide config, or <code>~/.config</code> for a single user.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Does it grow while a service runs?</div><div class="lz-nsub">→ <code>/var</code> — logs in <code>/var/log</code>, application/database data in <code>/var/lib/&lt;app&gt;</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Is it a program you installed manually?</div><div class="lz-nsub">→ <code>/usr/local/bin</code>, or <code>/opt</code> if it brings its own directory tree.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Is it your own personal file?</div><div class="lz-nsub">→ <code>/home/&lt;you&gt;</code> — nothing personal belongs elsewhere.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Is it disposable scratch data?</div><div class="lz-nsub">→ <code>/tmp</code> (via <code>mktemp</code> in scripts), accepting that it may disappear at any time.</div></div></div>
</div>

<p><strong>What to do:</strong></p>
<ol>
<li>Inspect the real root entries (read-only): <code>ls -ld /etc /tmp /var /bin</code>. Notice the OS difference: on macOS, <code>/etc</code>, <code>/tmp</code>, and <code>/var</code> are symlinks into <code>/private</code> while <code>/bin</code> is a real directory; on Ubuntu 24.04/WSL2, <code>/bin -&gt; usr/bin</code> is a symlink (merged <code>/usr</code>).</li>
<li>In <code>~/lab-lnx-1</code>, rank the subdirectories of <code>server-map/var/</code> by size using <code>du -sh server-map/var/* | sort -rh</code> to identify the heaviest consumer.</li>
<li>Inspect the contents and permissions of the four files in <code>server-map/incoming/</code> (<code>ls -l server-map/incoming</code> and <code>head server-map/incoming/*</code>), match each file to the <strong>5-question FHS rule</strong> above, move each one to its proper folder under <code>server-map/</code>, and write a <strong>one-line justification per file</strong> (for example in <code>~/lab-lnx-1/fhs-reasons.txt</code>, outside <code>server-map/</code>) stating which FHS question decided its home. Verify the tree with <code>tree -L 4 server-map</code> (if <code>tree</code> is not installed on your WSL/Ubuntu, use <code>ls -R server-map</code>).</li>
</ol>
<pre><code class="language-bash">ls -ld /etc /tmp /var /bin

cd ~/lab-lnx-1
du -sh server-map/var/* | sort -rh

mv server-map/incoming/labflow.conf     server-map/etc/labflow/
mv server-map/incoming/deploy-labflow   server-map/usr/local/bin/
mv server-map/incoming/nginx-access.log server-map/var/log/labflow/
mv server-map/incoming/scratch.tmp      server-map/tmp/

tree -L 4 server-map</code></pre>
<p><strong>Expected output</strong> (captured on authoring macOS; note the <code>@</code> extended-attribute sign on macOS APFS and <code>/etc -&gt; private/etc</code>):</p>
<div class="out">--- 1. Soi thu muc goc tren may hien tai ---
drwxr-xr-x@ 39 root  wheel  1248 Nov  6 12:22 /bin
lrwxr-xr-x@  1 root  wheel    11 Nov  6 12:22 /etc -&gt; private/etc
lrwxr-xr-x@  1 root  wheel    11 Nov  6 12:22 /tmp -&gt; private/tmp
lrwxr-xr-x@  1 root  wheel    11 Nov  6 12:22 /var -&gt; private/var
--- 2. Tim thu muc nang nhat duoi server-map/var ---
 48K	server-map/var/lib
 16K	server-map/var/cache
8.0K	server-map/var/log
--- 3. Xep 4 file trong incoming/ vao dung vi tri FHS ---
Con lai trong incoming: 0
server-map
├── etc
│   └── labflow
│       └── labflow.conf
├── incoming
├── tmp
│   ├── demo-big.log
│   └── scratch.tmp
├── usr
│   └── local
│       └── bin
│           └── deploy-labflow
└── var
    ├── cache
    │   └── nginx
    │       └── cache.dat
    ├── lib
    │   └── postgresql
    │       └── data.bin
    └── log
        └── labflow
            ├── nginx-access.log
            └── old-api.log

15 directories, 8 files</div>
<p><em>Note on the <code>tree</code> summary line:</em> the directory total may differ by 1 (<code>14 directories</code> vs. <code>15 directories</code>) depending on your <code>tree</code> version (Homebrew vs. Ubuntu differ on whether the root folder <code>server-map</code> itself is counted). Just verify that <code>incoming/</code> is empty and all 4 files sit in their correct folders.</p>
<p><strong>🐧 Linux only (Ubuntu 24.04 / WSL2):</strong> On Ubuntu or WSL2, you can also verify merged <code>/usr</code> and the virtual <code>/proc</code> filesystem directly:</p>
<pre><code class="language-bash"># 🐧 Run on Ubuntu 24.04 / WSL2 (not available on macOS):
ls -ld /bin /proc /sys /tmp
cat /proc/uptime</code></pre>
<p><em>Reference Ubuntu 24.04 output excerpt from <a href="/courses/linux-bash/learn?lessonSlug=lnx-1-3-cay-thu-muc">Lesson 1.3</a> (not run on authoring macOS):</em></p>
<pre><code class="language-text">lrwxrwxrwx 1 root root 7 Apr 22  2024 /bin -&gt; usr/bin
dr-xr-xr-x 266 root root    0 Sep 28 08:39 /proc
dr-xr-xr-x  11 root root    0 Sep 28 08:41 /sys
drwxrwxrwt   1 root root 4096 Sep 28 08:44 /tmp
404389.05 4009949.29</code></pre>
<p><strong>Done when:</strong> <code>du -sh</code> puts <code>server-map/var/lib</code> first; <code>server-map/incoming/</code> has <code>0</code> files left; each of the four files sits in <code>etc/labflow/</code>, <code>usr/local/bin/</code>, <code>var/log/labflow/</code>, and <code>tmp/</code> respectively; and you have written a one-line FHS justification for each file.</p>

<h4>Task 5 — Forensics on <code>logs/</code> and <code>uploads/</code>: <code>ls -l</code>, <code>file</code>, <code>od</code>, and <code>ctime</code> vs. <code>mtime</code></h4>
<p><strong>Why this step:</strong> Extensions on Linux are just human convention — an attacker can upload a shell script renamed <code>avatar-student.jpg</code> or a compressed archive renamed <code>sensor-export.txt</code>, and anyone can set a file's <code>mtime</code> arbitrarily with <code>touch</code>, whereas <code>touch</code> cannot set <code>ctime</code> (the kernel stamps <code>ctime</code> itself, making it much harder to forge than <code>mtime</code> — only root manipulating the system clock or writing raw inode data on disk could tamper with it). This task trains every tool from <a href="/courses/linux-bash/learn?lessonSlug=lnx-1-4-nhin-ky-mot-file">Lesson 1.4</a>.</p>
<p><strong>What to do:</strong></p>
<ol>
<li>In <code>labflow-api/logs/</code>, run <code>ls -lhS</code> (largest first), <code>ls -ltr</code> (newest at the bottom right above your prompt), <code>ls -lF</code> (type markers), and <code>du -sh .</code> (actual disk total). Check why <code>current-error -&gt; error.log</code> has size <code>9</code> (the string <code>error.log</code> is 9 bytes!) and recall the <code>ls -l</code> <strong>6-month rule</strong>: files whose <code>mtime</code> is older than ~6 months relative to the run date show the <strong>year</strong>, while files newer than ~6 months show the <strong>clock time</strong> (in the Dec 2026 capture below, <code>access.log</code> from Sep 2025 shows <code>2025</code> and <code>error.log</code> from Aug 2026 shows <code>14:15</code>; if you run this lab after ~Feb 2027, <code>error.log</code> will also display its year <code>2026</code>).</li>
<li>In <code>labflow-api/uploads/</code>, run <code>file lab-map.pdf avatar-student.jpg sensor-export.txt</code> to catch the two liars. Then inspect the first 16 raw bytes of <code>sensor-export.txt</code> with <code>od</code> to see the gzip magic number <code>1f 8b</code> with your own eyes.</li>
<li>Restrict the disguised script's permissions with <code>chmod 600 avatar-student.jpg</code> (removing group/other read access from its initial <code>644</code> mode), checking <code>stat</code> right <em>before</em> and right <em>after</em> (wait 1 second in between). Observe that <strong><code>Modify</code> (<code>mtime</code>) stays frozen at <code>Mar 1 2025</code></strong> while <strong><code>Change</code> (<code>ctime</code>) jumps to right now</strong>.</li>
</ol>
<pre><code class="language-bash">cd ~/lab-lnx-1/labflow-api/logs
ls -lhS
ls -ltr
ls -lF
du -sh .

cd ~/lab-lnx-1/labflow-api/uploads
file lab-map.pdf avatar-student.jpg sensor-export.txt

# Portable (works on BOTH macOS BSD and Ubuntu GNU):
head -c 16 sensor-export.txt | od -A x -t x1
# On Ubuntu/WSL (GNU od), you may also add z for ASCII preview: od -A x -t x1z

# Inspect mtime vs ctime BEFORE and AFTER chmod 600:
# macOS (BSD stat):
stat -f "Modify: %Sm%nChange: %Sc%nMode:   %Sp (%Lp)" avatar-student.jpg
# Ubuntu/WSL (GNU stat):
# stat --printf="Modify: %y&#92;nChange: %z&#92;nMode:   %A (%a)&#92;n" avatar-student.jpg

sleep 1
chmod 600 avatar-student.jpg

# Re-run the same stat command for your OS!</code></pre>
<p><strong>Expected output — part 1 (<code>logs/</code>, captured Dec 2026 on authoring macOS; whether each file shows a year or <code>HH:MM</code> depends on the ~6-month rule relative to your current date — focus on the sort order):</strong></p>
<div class="out">--- 1. Sap xep logs/ theo co (-lhS) va theo thoi gian (-ltr) ---
total 40
-rw-r--r--@ 1 admin  wheel    12K Sep 10  2025 access.log
-rw-r--r--@ 1 admin  wheel   3.2K Feb 15  2026 debug.log
-rw-r--r--@ 1 admin  wheel   209B Aug 20 14:15 error.log
lrwxr-xr-x@ 1 admin  wheel     9B Aug 20 14:10 current-error -&gt; error.log
--- moi nhat o day (-ltr) ---
total 40
-rw-r--r--@ 1 admin  wheel  11992 Sep 10  2025 access.log
-rw-r--r--@ 1 admin  wheel   3291 Feb 15  2026 debug.log
lrwxr-xr-x@ 1 admin  wheel      9 Aug 20 14:10 current-error -&gt; error.log
-rw-r--r--@ 1 admin  wheel    209 Aug 20 14:15 error.log
--- ky hieu loai (-lF) va dung luong that (du -sh) ---
total 40
-rw-r--r--@ 1 admin  wheel  11992 Sep 10  2025 access.log
lrwxr-xr-x@ 1 admin  wheel      9 Aug 20 14:10 current-error@ -&gt; error.log
-rw-r--r--@ 1 admin  wheel   3291 Feb 15  2026 debug.log
-rw-r--r--@ 1 admin  wheel    209 Aug 20 14:15 error.log
 20K	.</div>
<p><strong>Expected output — part 2 (<code>uploads/</code> forensics &amp; <code>ctime</code> jump, authoring macOS; your <code>Change</code> clock and gzip timestamp will differ):</strong></p>
<div class="out">--- 2. Bat file noi doi duoi ten trong uploads/ ---
lab-map.pdf:        PDF document, version 1.7
avatar-student.jpg: POSIX shell script text executable, ASCII text
sensor-export.txt:  gzip compressed data, was "service.conf", last modified: Sun Dec  6 15:12:06 2026, from Unix, original size modulo 2^32 45
--- 16 byte dau cua sensor-export.txt (chu ky gzip 1f 8b) ---
0000000    1f  8b  08  08  46  7b  15  6b  00  03  73  65  72  76  69  63
0000010
--- 3. Chung minh chmod doi ctime trong khi mtime dung yen ---
Truoc chmod:
Modify: Mar  1 09:00:00 2025
Change: Dec  6 22:12:06 2026
Mode:   -rw-r--r-- (644)
Sau chmod 600:
Modify: Mar  1 09:00:00 2025
Change: Dec  6 22:12:07 2026
Mode:   -rw------- (600)</div>
<p><strong>Done when:</strong> <code>ls -lhS</code> puts <code>access.log</code> at the top while <code>ls -ltr</code> puts <code>error.log</code> at the bottom; <code>file</code> exposes <code>avatar-student.jpg</code> as a POSIX shell script and <code>sensor-export.txt</code> as gzip compressed data; <code>od</code> displays <code>1f 8b</code> as the first two bytes; and after <code>chmod 600</code>, <code>Modify</code> remains in March 2025 while <code>Change</code> advances and mode changes from <code>644</code> to <code>600</code>.</p>

<h4>Task 6 — Decode inodes, the "deleted log still fills disk" incident, and safe truncation</h4>
<p><strong>Why this step:</strong> Deleting a huge log with <code>rm</code> while nginx or Node.js still holds it open is one of the most famous 3 AM server traps (<a href="/courses/linux-bash/learn?lessonSlug=lnx-1-4-nhin-ky-mot-file">Lesson 1.4</a>; full recovery procedure in <a href="/courses/linux-bash/learn?lessonSlug=lnx-10-1-dia-day">Chapter 10</a>). You will verify symlink inodes, read an illustrative full-disk incident scenario containing the Ubuntu <code>lsof +L1</code> output from Lesson 1.4, and prove live on disk that <code>: &gt; file</code> frees the bytes while keeping the <strong>exact same inode</strong>.</p>
<p><strong>What to do:</strong></p>
<ol>
<li>In <code>labflow-api/logs/</code>, run <code>ls -li error.log current-error</code> and compare column 1 (the inode number). Confirm the symlink has its <em>own</em> inode separate from <code>error.log</code>.</li>
<li>Read the illustrative scenario in <code>~/lab-lnx-1/snapshots/incident-disk.txt</code> (its <code>lsof +L1</code> output line is quoted verbatim from Lesson 1.4) and identify: (a) which process holds the deleted file, (b) its PID, (c) the two columns that prove the file is deleted yet still consuming 40 GB (<code>NLINK = 0</code> and <code>(deleted)</code>), and (d) why in this scenario <code>du</code> reports only a few KB (e.g., <code>4.0K</code>) while <code>df</code> still reports the disk nearly full (e.g., <code>98%</code>).</li>
<li>Run the safe truncation proof on <code>server-map/tmp/demo-big.log</code>: check inode + size using BSD <code>stat -f</code> on macOS or GNU <code>stat -c</code> on Ubuntu/WSL (never run <code>stat -f</code> on Ubuntu, where <code>-f</code> means <code>--file-system</code>), truncate it in place with <code>: &gt; server-map/tmp/demo-big.log</code>, and run your OS's matching <code>stat</code> command again.</li>
</ol>
<pre><code class="language-bash">cd ~/lab-lnx-1/labflow-api/logs
ls -li error.log current-error

cd ~/lab-lnx-1
cat snapshots/incident-disk.txt

# Check inode &amp; size BEFORE truncating (pick the line for your OS):
# macOS (BSD stat):
stat -f "Inode: %i  Size: %z  Links: %l  File: %N" server-map/tmp/demo-big.log
# Ubuntu/WSL (GNU stat — do NOT use stat -f on Ubuntu, where -f means --file-system):
# stat -c "Inode: %i  Size: %s  Links: %h  File: %n" server-map/tmp/demo-big.log

: &gt; server-map/tmp/demo-big.log

# Check inode &amp; size AFTER truncating (run the matching line for your OS):
# macOS (BSD stat):
stat -f "Inode: %i  Size: %z  Links: %l  File: %N" server-map/tmp/demo-big.log
# Ubuntu/WSL (GNU stat):
# stat -c "Inode: %i  Size: %s  Links: %h  File: %n" server-map/tmp/demo-big.log</code></pre>
<p><strong>Expected output</strong> (authoring macOS; your exact inode numbers will differ, what matters is that <code>current-error</code> ≠ <code>error.log</code> and that <code>demo-big.log</code> keeps the <strong>identical</strong> inode before and after <code>: &gt;</code>):</p>
<div class="out">--- 1. Symlink co inode rieng va co bang do dai dich ---
214411398 lrwxr-xr-x@ 1 admin  wheel    9 Aug 20 14:10 current-error -&gt; error.log
214411396 -rw-r--r--@ 1 admin  wheel  209 Aug 20 14:15 error.log
--- 2. Doc anh chup su co dia day tren VPS Ubuntu 24.04 ---
# Kich ban minh hoa su co dia day tren VPS Ubuntu 24.04:
# Nguoi van hanh da rm /var/log/nginx/access.log (40 GB) trong luc nginx van dang mo file.
# Ket qua du -sh /var/log/nginx chi con vai KB (vi du 4.0K) nhung df -h van bao dia gan day (vi du 98%).
# Dong output lsof +L1 duoi day duoc trich nguyen van tu bai 1.4:
COMMAND   PID   USER  FD   TYPE  DEVICE  SIZE/OFF NLINK  NODE NAME
nginx    1284   root  12w   REG     8,1 42949672960     0 1049612 /var/log/nginx/access.log (deleted)
--- 3. Lam rong log an toan bang : &gt; (co ve 0 nhung GIU NGUYEN inode) ---
Truoc khi lam rong:
Inode: 214411407  Size: 10240  Links: 1  File: server-map/tmp/demo-big.log
Sau khi chay : &gt; server-map/tmp/demo-big.log:
Inode: 214411407  Size: 0  Links: 1  File: server-map/tmp/demo-big.log</div>
<p><strong>Done when:</strong> <code>ls -li</code> shows two different inode numbers for <code>current-error</code> and <code>error.log</code>; you can explain from <code>incident-disk.txt</code> that <code>nginx</code> (PID <code>1284</code>) holds an inode with <code>NLINK 0</code> and <code>(deleted)</code> so restarting/reloading the service (not deleting more files) frees the 40 GB; and your <code>stat</code> output proves <code>demo-big.log</code> shrank from <code>10240</code> to <code>0</code> bytes with the <strong>same inode</strong>.</p>

<div class="note-ct"><strong>Real cuongthai.com note:</strong> On 18/08/2026, a deploy on the cuongthai.com VPS aborted mid-way with <code>no space left on device</code> when free disk dropped to 1.8 GB during a Next.js build (and earlier Docker build cache had swelled to 7.6 GB on the same disk as PostgreSQL). Knowing immediately to check <code>du -sh /var/* | sort -rh</code>, verify <code>lsof +L1</code>, and empty runaway logs via <code>: &gt;</code> instead of panic-deleting is what keeps a solo VPS alive.</div>

<h3>⚠️ Common mistakes</h3>
<div class="pitfall co-tieu-de"><p><strong>Trap — assuming <code>ls</code> shows everything, or trusting a file's extension.</strong> Plain <code>ls</code> hides dotfiles like <code>.env</code> and <code>.gitignore</code>, causing people to wipe a "seemingly empty" folder or zip a project without its config. Even worse, trusting <code>avatar-student.jpg</code> or <code>sensor-export.txt</code> by name alone lets a disguised script slip past review or floods your terminal with binary garbage when you run <code>cat</code>. Always use <code>ls -A</code> when auditing a folder, and run <code>file</code> before opening any untrusted upload.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — copying GNU-only flags straight onto macOS (or assuming APFS is case-sensitive).</strong> Running <code>stat -c</code>, <code>od -t x1z</code>, <code>ls --sort=size</code>, or <code>help -d</code> (on macOS bash 3.2) fails immediately with <code>illegal option</code> / <code>invalid option</code>. Worse, macOS APFS is case-insensitive by default: <code>cat readme.md</code> opens <code>README.md</code> on your MacBook, then crashes with <code>No such file or directory</code> on the Ubuntu VPS (ext4 is case-sensitive). Always match exact casing and keep GNU vs. BSD flag pairs in mind.</p></div>

<ul>
<li><strong>Symptom:</strong> <code>zsh: command not found: help</code> when running <code>help pwd</code> on macOS.<br><strong>Cause:</strong> macOS defaults to <code>zsh</code>, which does not have bash's <code>help</code> builtin.<br><strong>Fix:</strong> Type <code>bash</code> first to enter bash (or read <code>man zshbuiltins</code> when in zsh). On macOS <code>/bin/bash</code> 3.2, use <code>help -s</code> instead of <code>help -d</code>.</li>
<li><strong>Symptom:</strong> <code>check-health.sh: command not found</code> even though <code>ls</code> shows <code>check-health.sh</code> right there with <code>-rwxr-xr-x</code>.<br><strong>Cause:</strong> The current directory <code>.</code> is intentionally excluded from <code>PATH</code> so an attacker cannot plant a fake <code>ls</code> in a shared folder.<br><strong>Fix:</strong> Invoke it explicitly with <code>./check-health.sh</code> (or an absolute path).</li>
<li><strong>Symptom:</strong> <code>cat: reports/Bao: No such file or directory</code> followed by three more errors (<code>cao</code>, <code>tuan</code>, <code>1.txt</code>).<br><strong>Cause:</strong> Unquoted spaces let the shell split one filename into four separate arguments before <code>cat</code> starts.<br><strong>Fix:</strong> Wrap the full path in double quotes: <code>cat "$APP_DIR/reports/Bao cao tuan 1.txt"</code>.</li>
<li><strong>Symptom:</strong> <code>rm -weird-temp.log</code> prints <code>illegal option -- w</code> (or <code>invalid option -- 'w'</code>).<br><strong>Cause:</strong> Any argument beginning with <code>-</code> is parsed as a command flag.<br><strong>Fix:</strong> Prefix with <code>./</code> (<code>rm ./-weird-temp.log</code>) or end option parsing with <code>--</code> (<code>rm -- -weird-temp.log</code>).</li>
</ul>

<h3>💡 Hints</h3>
<p>Try every task yourself first. Open Hint 1 only when stuck, then Hint 2, then Hint 3.</p>
<details><summary>Hint 1 — Direction for Tasks 1–3 (paths, lookup &amp; broken script)</summary>
<ul>
<li>In Task 1, use <code>type -a</code> to distinguish shell builtins (look up with <code>help</code>) from external binaries (look up with <code>man</code>), and remember that manual section <code>(1)</code> documents user commands while section <code>(5)</code> documents config file formats.</li>
<li>In Task 2, anything starting with <code>-</code> looks like a flag unless preceded by <code>./</code> or <code>--</code>.</li>
<li>In Task 3, the starter <code>check-health.sh</code> already computes <code>APP_DIR</code> as an absolute path at the top — remember that not every broken line has a <code># TODO</code> comment! Read the error output to catch both the unmarked relative path and the <code>~</code> that failed to expand inside double quotes.</li>
</ul></details>

<details><summary>Hint 2 — Direction for Tasks 4–6 (FHS, file forensics &amp; inodes)</summary>
<ul>
<li>In Task 4, apply the <strong>5-question FHS rule</strong> from Lesson 1.3 (human-edited config? grows while running? manually installed program? personal file? disposable scratch?) to each file after inspecting its contents: config → <code>etc/</code>, your own executable → <code>usr/local/bin/</code>, growing log → <code>var/log/</code>, disposable scratch → <code>tmp/</code>.</li>
<li>In Task 5, remember <code>ls -lhS</code> sorts by size while <code>ls -ltr</code> puts the newest file at the bottom. On macOS, use <code>od -A x -t x1</code> (without <code>z</code>) and <code>stat -f</code> instead of GNU <code>stat -c</code>.</li>
<li>In Task 6, <code>: &gt; file</code> truncates the existing inode to 0 bytes in place — compare the first number (<code>Inode:</code>) before and after running it (using <code>stat -f</code> on macOS or <code>stat -c</code> on Ubuntu/WSL).</li>
</ul></details>

<details><summary>Hint 3 — Almost the full fix for Task 3 and exact stat syntax</summary>
<p>Inside <code>check-health.sh</code>, fix both <code># TODO</code> lines AND the two unmarked lines below them so every file path is double-quoted with <code>"$APP_DIR/"</code> at the front: <code>cat "$APP_DIR/config/service.conf"</code>, <code>cat "$APP_DIR/reports/Bao cao tuan 1.txt"</code>, <code>wc -l "$APP_DIR/logs/error.log"</code>, and <code>head -n 1 "$APP_DIR/README.md"</code>. Make sure the file has execute permission (<code>chmod +x</code>) and run it with <code>./</code>.</p>
<p>For Task 5 &amp; 6 <code>stat</code> formatting: on macOS use <code>stat -f "Modify: %Sm%nChange: %Sc%nMode: %Sp (%Lp)" avatar-student.jpg</code> and <code>stat -f "Inode: %i Size: %z" …</code>; on Ubuntu/WSL use <code>stat --printf="Modify: %y&#92;nChange: %z&#92;nMode: %A (%a)&#92;n" avatar-student.jpg</code> and <code>stat -c "Inode: %i Size: %s" …</code>.</p>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<table>
<thead><tr><th>Criterion</th><th>Points</th><th>How to self-check</th></tr></thead>
<tbody>
<tr><td>Task 1 — Navigation, hidden dotfiles &amp; offline lookup</td><td>1.5</td><td><code>ls -A</code> lists <code>.env</code> and <code>.gitignore</code>; <code>cd -</code> returns to <code>src</code>; correctly identifies builtin <code>cd</code>/<code>pwd</code>, <code>pwd -P</code>, and <code>crontab(5)</code>.</td></tr>
<tr><td>Task 2 — Path resolution, quoting spaces &amp; dash-prefixed file</td><td>1.5</td><td><code>echo ~</code> vs <code>echo "~"</code> demonstrated; <code>realpath</code>/<code>basename</code>/<code>dirname</code> correct; report read with quotes; <code>-weird-temp.log</code> read via <code>--</code> and removed via <code>./</code>.</td></tr>
<tr><td>Task 3 — Debugging &amp; fixing <code>check-health.sh</code></td><td>2</td><td>Reproduced <code>command not found</code>, path/space errors, and unmarked bugs (<code>logs/error.log</code> &amp; quoted <code>~</code>); fixed script runs cleanly with identical output from both <code>~/lab-lnx-1</code> and <code>scripts/</code>.</td></tr>
<tr><td>Task 4 — FHS tree inspection &amp; classifying 4 files</td><td>1.5</td><td>Identified <code>var/lib</code> as heaviest via <code>du -sh | sort -rh</code>; all 4 files moved out of <code>incoming/</code> to <code>etc/labflow</code>, <code>usr/local/bin</code>, <code>var/log/labflow</code>, and <code>tmp</code> with a 1-line FHS justification each.</td></tr>
<tr><td>Task 5 — Log sorting, disguised-file forensics &amp; <code>ctime</code>/<code>mtime</code></td><td>2</td><td>Explained symlink size 9; caught <code>avatar-student.jpg</code> (script) and <code>sensor-export.txt</code> (gzip, bytes <code>1f 8b</code>); proved <code>chmod 600</code> updates <code>Change</code> only.</td></tr>
<tr><td>Task 6 — Inodes, <code>lsof +L1</code> analysis &amp; safe truncation</td><td>1.5</td><td>Verified <code>current-error</code> and <code>error.log</code> have different inodes; diagnosed PID <code>1284</code> / <code>NLINK 0</code> / <code>(deleted)</code>; verified <code>: &gt;</code> zeros size while preserving inode.</td></tr>
<tr><td><strong>Total</strong></td><td><strong>10</strong></td><td>Pass threshold: ≥ 8/10 with Task 3 (script fix) working from any directory.</td></tr>
</tbody>
</table>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
<p>Below is the complete fixed <code>check-health.sh</code>, the model FHS justifications for Task 4, and the key verified outputs.</p>

<p><strong>1. Fixed <code>check-health.sh</code> (Task 3):</strong></p>
<pre><code class="language-bash">#!/bin/bash
# Reference solution for Task 3 — Lab Chapter 1
# Works from any working directory thanks to absolute paths and double quotes.
SCRIPT_DIR="$(dirname "$(realpath "$0")")"
APP_DIR="$(realpath "$SCRIPT_DIR/..")"

echo "=== LabFlow health check ==="
echo "Project root: $APP_DIR"

# 1. Absolute path to config file
cat "$APP_DIR/config/service.conf"

# 2. Absolute path + double quotes because the filename contains spaces
cat "$APP_DIR/reports/Bao cao tuan 1.txt"

# 3. Absolute path to error log (unmarked bug)
wc -l "$APP_DIR/logs/error.log"

# 4. Replace "~/..." (tilde does not expand inside double quotes) with "$APP_DIR/..."
head -n 1 "$APP_DIR/README.md"</code></pre>

<p><strong>Why each decision matters:</strong></p>
<ul>
<li><code>realpath "$0"</code> resolves how the script was invoked into an absolute path; <code>dirname</code> strips the filename to get <code>…/labflow-api/scripts</code>; and <code>realpath "$SCRIPT_DIR/.."</code> climbs one level to <code>…/labflow-api</code>. That way the script never depends on wherever the caller happens to stand (which is also why cron jobs and systemd units break on relative paths).</li>
<li>Wrapping every path in double quotes (<code>"$APP_DIR/reports/Bao cao tuan 1.txt"</code>) stops word splitting on spaces — even if the user placed <code>lab-lnx-1</code> inside a folder whose own name contains spaces. Replacing <code>"~/lab-lnx-1/labflow-api/README.md"</code> with <code>"$APP_DIR/README.md"</code> fixes the quoted-tilde trap while keeping the script independent of where the lab directory lives.</li>
<li>In Task 4, each file maps cleanly to the 5-question FHS rule: <code>labflow.conf</code> → <code>etc/labflow/</code> (Q1: human-edited service config); <code>nginx-access.log</code> → <code>var/log/labflow/</code> (Q2: grows while the service runs); <code>deploy-labflow</code> → <code>usr/local/bin/</code> (Q3: manually installed executable — package managers never overwrite it, unlike <code>/usr/bin</code>); <code>scratch.tmp</code> → <code>tmp/</code> (Q5: disposable scratch data safe to lose on reboot).</li>
<li>In Task 5, using <code>chmod 600</code> on <code>avatar-student.jpg</code> removes group and other read access (changing its initial mode from <code>644</code> to <code>600</code> so only the owner can read/write it) while proving <code>ctime</code> tracks inode metadata changes independently of <code>mtime</code>.</li>
<li>In Task 6, <code>: &gt; server-map/tmp/demo-big.log</code> uses the shell no-op <code>:</code> with output truncation <code>&gt;</code>, resetting the existing inode to 0 bytes immediately without unlinking it from any process holding an open file descriptor.</li>
</ul>

<p><strong>2. Verified output from running the reference solution:</strong></p>
<div class="out">=== LabFlow health check ===
…
SERVICE=labflow-api
PORT=4000
LOG_LEVEL=info
LabFlow SWP391 - Tuan 1: 42 luot dat phong, 0 su co nghiem trong.
…
# LabFlow API (SWP391)
…
Truoc khi lam rong:
Inode: 214411407  Size: 10240  Links: 1  File: server-map/tmp/demo-big.log
Sau khi chay : &gt; server-map/tmp/demo-big.log:
Inode: 214411407  Size: 0  Links: 1  File: server-map/tmp/demo-big.log</div>
</details>

<h3>🚀 Extra challenge</h3>
<ol>
<li><strong>Symlink maze &amp; <code>pwd -P</code> vs. <code>pwd -L</code>:</strong> Inside <code>~/lab-lnx-1</code>, create a symlink <code>ln -s labflow-api/logs shortcut-logs</code>, run <code>cd shortcut-logs</code>, then compare <code>pwd</code> (logical, <code>-L</code>) against <code>pwd -P</code> (physical). <em>Done when:</em> <code>pwd</code> ends in <code>/shortcut-logs</code> while <code>pwd -P</code> ends in <code>/labflow-api/logs</code>.</li>
<li><strong>Case-sensitivity trap test (Ubuntu/WSL vs. macOS):</strong> Inside <code>~/lab-lnx-1/labflow-api</code>, try <code>cat readme.md</code> (all lowercase, while the real file is <code>README.md</code>). Record what happens on your Mac vs. on an Ubuntu/WSL terminal, and explain in two sentences how this causes a React/TypeScript import bug in CI/CD. <em>Done when:</em> you observe success on macOS APFS and <code>No such file or directory</code> on Ubuntu/WSL ext4.</li>
<li><strong>Find an unknown command purely with <code>apropos</code> and <code>less</code>:</strong> Without searching the web, run <code>apropos compress | grep '(1)'</code> (or <code>man -k compress | grep '(1)'</code>) to find two commands in section <code>1</code> related to compression (such as <code>gzip</code> or <code>bzip2</code>), open one in <code>man</code>, jump straight to the flag that keeps the original file using <code>/</code>, and record the flag. If <code>apropos</code> returns <code>nothing appropriate</code> because the <code>whatis</code>/man database has not been built yet, build it first (<code>sudo mandb</code> on Ubuntu/WSL, after installing <code>man-db</code> if needed) or inspect <code>man gzip</code> / <code>man bzip2</code> directly. <em>Done when:</em> you name two section-1 commands and the exact keep-original flag (for example <code>-k</code> in <code>gzip(1)</code>).</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p>Every task in this lab maps directly to your first week as an OJT or junior backend engineer: inheriting an unfamiliar repo/VPS without breaking it, fixing scripts that "worked on my machine" because of relative paths or macOS case-insensitivity, triaging disk alerts on <code>/var</code>, and verifying suspicious uploaded files before trusting them.</p>
<p><strong>Common interview questions (with concise model answers):</strong></p>
<ol>
<li><strong>"Why do you have to type <code>./deploy.sh</code> instead of <code>deploy.sh</code>, and why is <code>cd</code> a builtin?"</strong><br><em>Model answer:</em> The shell searches bare command names in <code>PATH</code>, and <code>.</code> is intentionally excluded for security so a malicious file named <code>ls</code> in a shared folder cannot hijack your shell. <code>cd</code> must be a builtin because an external program runs in a child process and cannot change its parent shell's working directory.</li>
<li><strong>"We deleted a 40 GB log file with <code>rm</code>, <code>du</code> shows 4 KB, yet <code>df</code> still reports 98% full. What happened and how do you fix it?"</strong><br><em>Model answer:</em> A running process (such as <code>nginx</code>) still holds an open file descriptor to that inode; space is only freed when both link count and open-handle count hit zero. Run <code>lsof +L1</code> to find the PID holding the <code>(deleted)</code> file and reload/restart that service; next time truncate safely with <code>: &gt; file.log</code> instead of <code>rm</code>.</li>
<li><strong>"What is the difference between <code>mtime</code> and <code>ctime</code> in <code>stat</code>? Can someone forge them?"</strong><br><em>Model answer:</em> <code>mtime</code> records the last content modification (which <code>touch</code> can set to any timestamp), whereas <code>ctime</code> records the last inode metadata change (permissions, ownership, rename) and is stamped by the kernel — <code>chmod</code> updates <code>ctime</code> without changing <code>mtime</code>. <code>touch</code> cannot set <code>ctime</code> directly, so <code>ctime</code> is much harder to forge than <code>mtime</code> (only root tampering with the system clock or writing raw inode data on disk could alter it).</li>
</ol>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Working directory</span><span class="v">The folder your shell currently stands in; every relative path resolves from here (<code>pwd</code>).</span></div>
<div class="kv"><span class="k">Dotfile</span><span class="v">A filename starting with <code>.</code> (like <code>.env</code>); hidden by plain <code>ls</code>, revealed by <code>ls -A</code>.</span></div>
<div class="kv"><span class="k">Shell builtin</span><span class="v">A command implemented inside the shell itself (<code>cd</code>, <code>pwd</code>); documented by <code>help</code>, not <code>man</code>.</span></div>
<div class="kv"><span class="k">Absolute vs. relative path</span><span class="v">Starts with <code>/</code> (same meaning anywhere — use in scripts) vs. resolved from <code>pwd</code> (for interactive typing).</span></div>
<div class="kv"><span class="k">FHS (Filesystem Hierarchy Standard)</span><span class="v">The Linux layout convention: <code>/etc</code> config, <code>/var</code> growing data, <code>/usr/local/bin</code> custom scripts, <code>/tmp</code> scratch.</span></div>
<div class="kv"><span class="k">Magic number</span><span class="v">The signature bytes at the start of a file (e.g., <code>1f 8b</code> for gzip) that <code>file</code> reads instead of trusting extensions.</span></div>
<div class="kv"><span class="k">Inode</span><span class="v">The filesystem record storing a file's metadata and data blocks; a filename is just a pointer to it.</span></div>
<div class="kv"><span class="k">mtime vs. ctime</span><span class="v">Last content change vs. last inode metadata change (<code>chmod</code> moves <code>ctime</code>, leaves <code>mtime</code> untouched).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Check your prompt, use Tab completion as a safety net, reveal dotfiles with <code>ls -A</code>, and check <code>type -a</code> before running <code>help</code> or <code>man &lt;section&gt;</code>.</li>
<li>Use relative paths for quick interactive navigation, but always use quoted absolute paths (<code>dirname</code> + <code>realpath</code> + <code>"…"</code>) in scripts, and use <code>./</code> or <code>--</code> for dash-prefixed names.</li>
<li>Place server files by the FHS rule: <code>/etc</code> for config, <code>/usr/local/bin</code> for your own scripts, <code>/var</code> for growing data/logs, and <code>/tmp</code> only for disposable files.</li>
<li>Never trust file extensions — inspect real types with <code>file</code> and raw bytes with <code>od</code>, and remember <code>ctime</code> is stamped by the kernel on inode changes (<code>touch</code> cannot set it, making it much harder to forge than <code>mtime</code>).</li>
<li>Disk space returns only when both link count and open file handles reach zero; prefer <code>: &gt; logfile</code> over <code>rm</code> on live logs. Next up: <a href="/courses/linux-bash/learn?lessonSlug=lnx-2-1-tao-chep-chuyen-xoa">Chapter 2 — Files, globs &amp; find</a>, or go deeper into inodes in <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-9-1-inode">OS for Developers 9.1</a> and <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-2-4-dia-io">2.4 — Full disk &amp; lsof</a>.</li>
</ul>
<a class="link-card" href="https://www.gnu.org/software/bash/manual/bash.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GNU Bash Reference Manual</span><span class="lc-sub">Official reference for bash builtins (cd, pwd, type, help), tilde expansion, and quoting rules.</span></span>
</a>
<a class="link-card" href="https://man7.org/linux/man-pages/man7/hier.7.html" target="_blank" rel="noopener">
  <span class="lc-ico">🗂️</span>
  <span class="lc-body"><span class="lc-title">hier(7) — Description of the filesystem hierarchy</span><span class="lc-sub">The official Linux manual page explaining every top-level FHS directory (/etc, /var, /usr/local, /proc, /tmp).</span></span>
</a>
<a class="link-card" href="https://man7.org/linux/man-pages/" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">Linux man-pages project (man7.org)</span><span class="lc-sub">Browse numbered manual sections online — including hier(7), path_resolution(7), and crontab(5).</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 1 · Lab thực hành · Shell &amp; hệ thống file</span>
<h2>Kiểm toán và sửa gói bàn giao dự án LabFlow</h2>
<p class="lead">Tự tay gom toàn bộ kỹ năng của Chương 1 vào một ca bàn giao thật: soi file ẩn, tự tra cứu cờ ngay trong terminal, sửa một script kiểm tra sức khoẻ đang hỏng vì thiếu <code>./</code>, đường dẫn tương đối và tên có dấu cách, xếp bốn file mới đúng vị trí cây FHS, bắt quả tang hai file upload nói dối phần đuôi bằng <code>file</code> và <code>od</code>, rồi chứng minh làm rỗng log bằng <code>: &gt;</code> giữ nguyên inode.</p>

<h3>🎬 Bối cảnh</h3>
<p>Nhóm đồ án SWP391 của bạn đang làm <strong>LabFlow</strong> — hệ thống đặt phòng lab và mượn thiết bị viết bằng Express, TypeScript, Prisma và PostgreSQL. Một bạn trong nhóm chuẩn bị đi OJT (thực tập doanh nghiệp) vừa gửi gói bàn giao dự án kèm ảnh chụp cây thư mục máy chủ lên nhóm chat trước buổi demo sáng mai:</p>
<blockquote><p>"Mình đóng gói thư mục <code>labflow-api</code> với một bản mô phỏng cây thư mục server của nhóm. Trong đó có script <code>check-health.sh</code> mà gõ tên nó cứ báo <code>command not found</code>, chạy từ thư mục khác thì báo <code>No such file or directory</code>. Trong <code>reports/</code> có một file báo cáo chứa dấu cách, còn trong <code>uploads/</code> ngoài <code>lab-map.pdf</code> có ba file rất kỳ — một file tên mở đầu bằng dấu gạch ngang, và hai file khác nghi giả mạo. Ngoài ra hôm qua có người xoá file log nginx 40 GB trên VPS mà <code>df</code> vẫn báo đầy đĩa. Bạn tự kiểm toán toàn bộ gói này trong terminal giúp nhóm nhé!"</p></blockquote>
<p>Thời lượng dự kiến: <strong>60–90 phút</strong>. Mọi lệnh đều chạy trong một thư mục sân tập cô lập — tuyệt đối an toàn, không chạm vào hệ thống thật và không dùng <code>sudo</code>.</p>
<p>Lab này luyện trực tiếp toàn bộ bốn bài nền của Chương 1: <a href="/courses/linux-bash/learn?lessonSlug=lnx-1-1-dau-nhac-ba-lenh">1.1 — Dấu nhắc, ba lệnh đầu tiên &amp; tự tra cứu</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-1-2-duong-dan">1.2 — Đường dẫn tuyệt đối, tương đối &amp; lối tắt</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-1-3-cay-thu-muc">1.3 — Cây thư mục FHS</a>, và <a href="/courses/linux-bash/learn?lessonSlug=lnx-1-4-nhin-ky-mot-file">1.4 — Nhìn cho kỹ: ls -l, file, stat &amp; inode</a>.</p>

<div class="callout ok"><p><strong>Ba liên tưởng đời thường cần giữ trong đầu suốt bài lab:</strong> hãy xem cây thư mục Linux như <em>một toà nhà nhiều tầng chỉ có đúng một sảnh gốc <code>/</code></em> — đường dẫn tuyệt đối là địa chỉ đầy đủ từ cổng toà nhà, còn đường dẫn tương đối là "từ phòng mình đang đứng đi lên một tầng rồi rẽ sang phòng bên" (<code>../logs</code>). Xem <strong>inode (nút chỉ mục)</strong> là căn phòng thật còn <strong>tên file</strong> chỉ là tấm biển gắn ngoài cửa: gỡ biển (<code>rm</code>) chưa phá phòng nếu vẫn còn người đang ngồi bên trong (tiến trình đang mở file). Và xem <strong>đuôi tên file</strong> như nhãn dán ngoài vỏ hộp — lệnh <code>file</code> mở nắp nhìn mấy byte đầu (<em>magic number</em> — chữ ký đầu file) để biết bên trong thật sự chứa gì.</p></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Nhiệm vụ 1</span><span class="lz-t">Định vị &amp; tra cứu</span><span class="lz-d">Đọc dấu nhắc, soi dotfile bằng <code>ls -A</code>, nhảy bằng <code>cd -</code>, tự tra <code>type</code>, <code>help</code>, <code>man -f</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 2</span><span class="lz-t">Thuần hoá đường dẫn</span><span class="lz-d">Chứng minh shell khai triển <code>~</code>, dùng <code>realpath</code>, bọc nháy dấu cách, xử lý tên mở đầu bằng <code>-</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 3</span><span class="lz-t">Sửa script bị hỏng</span><span class="lz-d">Bắt 4 lỗi thật trong <code>check-health.sh</code>: thiếu <code>./</code>, đường dẫn tương đối, quên bọc nháy và bẫy <code>~</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 4</span><span class="lz-t">Đọc bản đồ FHS</span><span class="lz-d">Soi <code>/</code> trên máy bạn, tìm mục nặng nhất dưới <code>var/</code>, xếp 4 file đúng chỗ theo luật FHS.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 5</span><span class="lz-t">Pháp y file thật</span><span class="lz-d">Sắp xếp log theo cỡ/thời gian, bắt file nói dối bằng <code>file</code> và <code>od</code>, chứng minh <code>chmod</code> chỉ đổi <code>ctime</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 6</span><span class="lz-t">Inode &amp; đĩa đầy</span><span class="lz-d">Soi inode symlink, đọc ảnh chụp <code>lsof +L1</code>, kiểm chứng <code>: &gt;</code> đưa cỡ về 0 mà giữ nguyên inode.</span></div>
</div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<p>Làm xong bài lab này, bạn tự tin khẳng định được:</p>
<ul>
<li>Tôi định vị được mình đang ở đâu trong một cây dự án lạ, phát hiện được file ẩn trước khi chép/xoá, và tự tra cứu lệnh dựng sẵn (builtin) với lệnh ngoài bằng <code>type</code>, <code>help</code>, <code>man</code> mà không cần Google.</li>
<li>Tôi đổi được đường dẫn tương đối sang tuyệt đối (<code>realpath</code>, <code>basename</code>, <code>dirname</code>) và xử lý an toàn tên file chứa dấu cách hoặc bắt đầu bằng dấu <code>-</code>.</li>
<li>Tôi chẩn đoán và sửa được một script thật đang báo <code>command not found</code> hoặc <code>No such file or directory</code> khi chạy từ thư mục khác.</li>
<li>Tôi xếp đúng vị trí file cấu hình, script tự viết, log và file tạm theo cây FHS và tìm ra thư mục nặng nhất dưới <code>/var</code>.</li>
<li>Tôi đọc được đủ 7 cột <code>ls -l</code>, phát hiện file nói dối phần đuôi bằng <code>file</code> và <code>od</code>, phân biệt được <code>mtime</code> với <code>ctime</code>, và giải thích được vì sao xoá log đang mở không làm trống đĩa.</li>
</ul>
<div class="callout ok"><p><strong>Tiêu chí đạt của cả lab:</strong></p>
<ul>
<li>Script <code>check-health.sh</code> sau khi sửa in cùng một kết quả sạch dù gọi từ <code>~/lab-lnx-1</code> hay từ <code>~/lab-lnx-1/labflow-api/scripts</code>.</li>
<li>File <code>uploads/-weird-temp.log</code> được xoá sạch không lỗi, và hai file nói dối (<code>avatar-student.jpg</code>, <code>sensor-export.txt</code>) đều bị chỉ đúng loại thật và byte chữ ký.</li>
<li>Thư mục <code>server-map/incoming/</code> trống hoàn toàn, bốn file nằm đúng bốn thư mục FHS tương ứng.</li>
<li>Bạn tận mắt thấy <code>Change</code> (<code>ctime</code>) nhảy lên hiện tại trong khi <code>Modify</code> (<code>mtime</code>) đứng yên ở tháng 3/2025, và thấy <code>: &gt;</code> đưa cỡ file từ <code>10240</code> xuống <code>0</code> byte mà giữ nguyên đúng số inode.</li>
</ul></div>

<h3>🧰 Chuẩn bị</h3>
<p><strong>Chạy được trên cả macOS và Ubuntu/WSL2:</strong> Mọi nhiệm vụ thực hành dưới đây đều chạy thật trên <strong>macOS</strong> (<code>/bin/bash</code> 3.2 / zsh, công cụ BSD) lẫn <strong>Ubuntu 24.04 / WSL2</strong> (bash 5.2, GNU coreutils 9.4). Chỗ cú pháp GNU và BSD khác nhau (<code>stat -c</code> so với <code>stat -f</code>, <code>help -d</code> so với <code>help -s</code>, <code>od -t x1z</code> so với <code>od -t x1</code>) đều ghi rõ CẢ HAI dạng. Bước chỉ có trên Linux (như đọc <code>/proc/uptime</code> hay xem symlink <code>/bin -&gt; usr/bin</code> trên Ubuntu) được gắn nhãn <strong>🐧 chỉ Linux</strong>. Mọi hộp output <code>.out</code> dưới đây được chạy thật trên máy soạn (<strong>macOS arm64, <code>/bin/bash</code> 3.2.57, công cụ BSD</strong>) — trên máy bạn, tên người dùng, đường dẫn gốc, số inode và mốc thời gian hiện tại sẽ khác.</p>
<p>Nếu terminal trên Mac mặc định mở <code>zsh</code> (dấu nhắc kết thúc bằng <code>%</code>), hãy gõ <code>bash</code> để vào shell bash trước khi làm lab để lệnh <code>help</code> và các builtin hành xử giống hệt bài. Toàn bộ lệnh chỉ thao tác trong <code>~/lab-lnx-1</code> — tuyệt đối không ghi ra ngoài và không dùng <code>sudo</code>.</p>

<p><strong>1. Tạo thư mục khởi đầu và lưu CẢ HAI tệp nằm cạnh nhau.</strong> Tạo một thư mục làm việc (ví dụ <code>mkdir -p ~/lab-lnx-1-setup &amp;&amp; cd ~/lab-lnx-1-setup</code>) và lưu cả <code>check-health.sh</code> lẫn <code>chuan-bi.sh</code> vào <strong>cùng một thư mục đó</strong> — vì <code>chuan-bi.sh</code> sẽ sao chép <code>"$SCRIPT_DIR/check-health.sh"</code> ngay bên cạnh nó.</p>
<p>Trước tiên, lưu tệp <code>check-health.sh</code> (script bị hỏng cố ý cho Nhiệm vụ 3):</p>
<pre><code class="language-bash">#!/bin/bash
# Khung khoi dau (dang LOI) cho Nhiem vu 3 — Lab Chuong 1
# 2 dong duoi tinh duong dan tuyet doi cua thu muc du an (bien va $(...) hoc o Chuong 6-7):
SCRIPT_DIR="$(dirname "$(realpath "$0")")"
APP_DIR="$(realpath "$SCRIPT_DIR/..")"

echo "=== LabFlow health check ==="
echo "Project root: $APP_DIR"

# TODO 1: thay duong dan tuong doi bang duong dan tuyet doi dung "$APP_DIR"
cat config/service.conf

# TODO 2: boc nhay kep duong dan co dau cach va dung "$APP_DIR"
cat reports/Bao cao tuan 1.txt

# Khong phai moi loi deu gan nhan TODO — doc ky output loi de tu bat tiep:
wc -l logs/error.log
head -n 1 "~/lab-lnx-1/labflow-api/README.md"</code></pre>

<p>Tiếp theo, lưu tệp <code>chuan-bi.sh</code> vào <strong>cùng thư mục đó</strong>:</p>
<pre><code class="language-bash">#!/bin/bash
# Dung moi truong thu hanh co lap cho Lab Chuong 1 (chay duoc tren macOS bash 3.2 va Ubuntu bash 5)
# Cach dung: bash chuan-bi.sh [thu-muc-dich]
# Mac dinh: tao thu muc ./lab ngay canh script nay (tren may hoc ban co the truyen ~/lab-lnx-1).

set -eu

SCRIPT_DIR="$(cd "$(dirname "$0")" &amp;&amp; pwd)"
LAB_DIR="&#36;{1:-$SCRIPT_DIR/lab}"

# Rao an toan: khong bao gio xoa /, $HOME hay thu muc ngoai ten lab
case "$LAB_DIR" in
  ""|"/"|"$HOME"|"$HOME/")
    echo "Loi an toan: thu muc dich khong hop le: $LAB_DIR" &gt;&amp;2
    exit 1
    ;;
  */lab|*/lab-lnx-1|lab|lab-lnx-1)
    ;;
  *)
    echo "Loi an toan: ten thu muc dich phai ket thuc bang /lab hoac /lab-lnx-1 (nhan: $LAB_DIR)" &gt;&amp;2
    exit 1
    ;;
esac

if [ -d "$LAB_DIR" ]; then
  rm -rf "&#36;{LAB_DIR:?}"
fi

mkdir -p &#92;
  "$LAB_DIR/labflow-api/src" &#92;
  "$LAB_DIR/labflow-api/config" &#92;
  "$LAB_DIR/labflow-api/logs" &#92;
  "$LAB_DIR/labflow-api/reports" &#92;
  "$LAB_DIR/labflow-api/scripts" &#92;
  "$LAB_DIR/labflow-api/uploads" &#92;
  "$LAB_DIR/server-map/etc/labflow" &#92;
  "$LAB_DIR/server-map/usr/local/bin" &#92;
  "$LAB_DIR/server-map/var/log/labflow" &#92;
  "$LAB_DIR/server-map/var/lib/postgresql" &#92;
  "$LAB_DIR/server-map/var/cache/nginx" &#92;
  "$LAB_DIR/server-map/tmp" &#92;
  "$LAB_DIR/server-map/incoming" &#92;
  "$LAB_DIR/snapshots"

# 1. File trong labflow-api (co file an bat dau bang dau cham)
cat &gt; "$LAB_DIR/labflow-api/.env" &lt;&lt;'EOF'
PORT=4000
NODE_ENV=development
DB_HOST=127.0.0.1
EOF

cat &gt; "$LAB_DIR/labflow-api/.gitignore" &lt;&lt;'EOF'
node_modules/
.env
logs/*.log
EOF

cat &gt; "$LAB_DIR/labflow-api/README.md" &lt;&lt;'EOF'
# LabFlow API (SWP391)
Express + TypeScript + PostgreSQL backend for lab room booking and device loans.
EOF

cat &gt; "$LAB_DIR/labflow-api/package.json" &lt;&lt;'EOF'
{
  "name": "labflow-api",
  "version": "1.0.0",
  "main": "src/server.ts"
}
EOF

cat &gt; "$LAB_DIR/labflow-api/src/server.ts" &lt;&lt;'EOF'
console.log("LabFlow API listening on port 4000");
EOF

cat &gt; "$LAB_DIR/labflow-api/config/service.conf" &lt;&lt;'EOF'
SERVICE=labflow-api
PORT=4000
LOG_LEVEL=info
EOF

cat &gt; "$LAB_DIR/labflow-api/reports/Bao cao tuan 1.txt" &lt;&lt;'EOF'
LabFlow SWP391 - Tuan 1: 42 luot dat phong, 0 su co nghiem trong.
EOF

# 2. Log voi kich thuoc va thoi gian sua khac nhau de ls -lhS va ls -ltr cho thu tu khac nhau
i=1
while [ "$i" -le 220 ]; do
  printf '2025-09-10T08:00:%02dZ GET /api/v1/labs 200 14ms req=%d&#92;n' $((i % 60)) "$i"
  i=$((i + 1))
done &gt; "$LAB_DIR/labflow-api/logs/access.log"
touch -t 202509100800 "$LAB_DIR/labflow-api/logs/access.log"

i=1
while [ "$i" -le 60 ]; do
  printf '2026-02-15T10:30:%02dZ DEBUG pool idle=4 active=1 req=%d&#92;n' $((i % 60)) "$i"
  i=$((i + 1))
done &gt; "$LAB_DIR/labflow-api/logs/debug.log"
touch -t 202602151030 "$LAB_DIR/labflow-api/logs/debug.log"

cat &gt; "$LAB_DIR/labflow-api/logs/error.log" &lt;&lt;'EOF'
2026-08-20T14:12:01Z ERROR PrismaClientKnownRequestError P2002 booking_slot_unique
2026-08-20T14:14:33Z ERROR Redis ECONNREFUSED 127.0.0.1:6379
2026-08-20T14:15:09Z ERROR GET /api/v1/devices/999 404 Not Found
EOF
touch -t 202608201415 "$LAB_DIR/labflow-api/logs/error.log"

# Symlink dai dung 9 ky tu ("error.log")
ln -s error.log "$LAB_DIR/labflow-api/logs/current-error"
touch -h -t 202608201410 "$LAB_DIR/labflow-api/logs/current-error"

# 3. Script khoi dau bi hong cho Nhiem vu 3
cp "$SCRIPT_DIR/check-health.sh" "$LAB_DIR/labflow-api/scripts/check-health.sh"
chmod +x "$LAB_DIR/labflow-api/scripts/check-health.sh"

# 4. Thu muc uploads: 1 file PDF that, 2 file noi doi duoi ten, 1 file ten bat dau bang dau '-'
printf '%%PDF-1.7&#92;n1 0 obj&#92;n&lt;&lt; /Type /Catalog &gt;&gt;&#92;nendobj&#92;n%%%%EOF&#92;n' &gt; "$LAB_DIR/labflow-api/uploads/lab-map.pdf"

printf '#!/bin/sh&#92;necho "not an image"&#92;n' &gt; "$LAB_DIR/labflow-api/uploads/avatar-student.jpg"
touch -t 202503010900 "$LAB_DIR/labflow-api/uploads/avatar-student.jpg"

gzip -c "$LAB_DIR/labflow-api/config/service.conf" &gt; "$LAB_DIR/labflow-api/uploads/sensor-export.txt"

printf 'temporary debug dump - safe to remove&#92;n' &gt; "$LAB_DIR/labflow-api/uploads/-weird-temp.log"

# 5. Mo phong cay FHS trong server-map/
dd if=/dev/zero of="$LAB_DIR/server-map/var/lib/postgresql/data.bin" bs=1024 count=48 2&gt;/dev/null
dd if=/dev/zero of="$LAB_DIR/server-map/var/cache/nginx/cache.dat" bs=1024 count=16 2&gt;/dev/null
dd if=/dev/zero of="$LAB_DIR/server-map/var/log/labflow/old-api.log" bs=1024 count=8 2&gt;/dev/null
dd if=/dev/zero of="$LAB_DIR/server-map/tmp/demo-big.log" bs=1024 count=10 2&gt;/dev/null

# 4 file cho phan loai theo luat FHS 5 cau hoi
printf 'PORT=4000&#92;nWORKERS=2&#92;n' &gt; "$LAB_DIR/server-map/incoming/labflow.conf"
printf '#!/bin/bash&#92;necho "deploying labflow"&#92;n' &gt; "$LAB_DIR/server-map/incoming/deploy-labflow"
chmod +x "$LAB_DIR/server-map/incoming/deploy-labflow"
printf '2026-08-20 GET /health 200&#92;n' &gt; "$LAB_DIR/server-map/incoming/nginx-access.log"
printf 'scratch notes - ok to lose on reboot&#92;n' &gt; "$LAB_DIR/server-map/incoming/scratch.tmp"

# 6. Kich ban minh hoa su co dia day tren VPS Ubuntu 24.04 (dong lsof +L1 trich nguyen van tu bai 1.4)
cat &gt; "$LAB_DIR/snapshots/incident-disk.txt" &lt;&lt;'EOF'
# Kich ban minh hoa su co dia day tren VPS Ubuntu 24.04:
# Nguoi van hanh da rm /var/log/nginx/access.log (40 GB) trong luc nginx van dang mo file.
# Ket qua du -sh /var/log/nginx chi con vai KB (vi du 4.0K) nhung df -h van bao dia gan day (vi du 98%).
# Dong output lsof +L1 duoi day duoc trich nguyen van tu bai 1.4:
COMMAND   PID   USER  FD   TYPE  DEVICE  SIZE/OFF NLINK  NODE NAME
nginx    1284   root  12w   REG     8,1 42949672960     0 1049612 /var/log/nginx/access.log (deleted)
EOF

echo "Da dung san tap Lab Chuong 1 tai: $LAB_DIR"</code></pre>

<p><strong>2. Chạy script dựng sân tập từ đúng thư mục đó</strong> (nơi chứa cả <code>check-health.sh</code> và <code>chuan-bi.sh</code>) để dựng mới toàn bộ <code>~/lab-lnx-1</code>:</p>
<pre><code class="language-bash">cd ~/lab-lnx-1-setup
bash chuan-bi.sh ~/lab-lnx-1
cd ~/lab-lnx-1</code></pre>

<p><strong>Cây thư mục khởi đầu trong <code>~/lab-lnx-1</code>:</strong></p>
<pre><code class="language-text">lab-lnx-1/
├── labflow-api/
│   ├── .env                       # file an (dotfile)
│   ├── .gitignore                 # file an (dotfile)
│   ├── README.md
│   ├── package.json
│   ├── config/service.conf
│   ├── logs/
│   │   ├── access.log             # ~12 KB, sua thang 9/2025 (to nhat, cu nhat)
│   │   ├── debug.log              # ~3.2 KB, sua thang 2/2026
│   │   ├── error.log              # 209 B, sua thang 8/2026 (moi nhat)
│   │   └── current-error -&gt; error.log
│   ├── reports/Bao cao tuan 1.txt # ten file co dau cach
│   ├── scripts/check-health.sh    # script khoi dau BI HONG (Nhiem vu 3)
│   ├── src/server.ts
│   └── uploads/
│       ├── -weird-temp.log        # ten file bat dau bang dau '-'
│       ├── avatar-student.jpg     # file noi doi duoi ten!
│       ├── lab-map.pdf
│       └── sensor-export.txt      # file noi doi duoi ten!
├── server-map/
│   ├── etc/labflow/
│   ├── incoming/                  # 4 file cho phan loai theo FHS (Nhiem vu 4)
│   ├── tmp/demo-big.log           # file 10 KB de thu lam rong giu inode (Nhiem vu 6)
│   ├── usr/local/bin/
│   └── var/ (cache/nginx, lib/postgresql, log/labflow)
└── snapshots/incident-disk.txt    # kich ban minh hoa dia day (dong lsof +L1 nguyen van tu bai 1.4)</code></pre>

<h3>🛠 Các nhiệm vụ</h3>

<h4>Nhiệm vụ 1 — Định vị, soi file ẩn và tự tra cứu không cần Google</h4>
<p><strong>Vì sao làm bước này:</strong> Khi nhận một máy chủ hay kho mã lạ, xoá nhầm một thư mục "trông có vẻ trống" dưới lệnh <code>ls</code> thường làm bay mất <code>.env</code> hoặc <code>.git</code>; còn đoán mò cờ lệnh thì rất mất giờ. Nhiệm vụ này luyện <a href="/courses/linux-bash/learn?lessonSlug=lnx-1-1-dau-nhac-ba-lenh">Bài 1.1</a>: đọc dấu nhắc, <code>pwd</code>, <code>ls -A</code>, <code>cd -</code>, <code>type -a</code>, <code>help</code> và <code>man -f</code>.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
<li>Đọc dấu nhắc (<em>prompt</em>) trước khi gõ: xác nhận bạn đang là người dùng thường (<code>$</code> trong bash, <code>%</code> trong zsh), <strong>không phải</strong> <code>#</code> (root).</li>
<li>Di chuyển vào <code>labflow-api</code> (gõ <code>cd lab</code> rồi bấm <strong>Tab</strong> để shell tự hoàn thành — xác nhận thư mục có thật). Chạy <code>pwd</code>, <code>ls</code> rồi <code>ls -A</code> để tìm hai file dấu chấm (<em>dotfile</em>) bị giấu.</li>
<li>Vào <code>src</code>, nhảy tương đối sang <code>../logs</code>, rồi đoán to xem <code>cd -</code> sẽ in gì <em>trước khi</em> bấm Enter. Kiểm lại.</li>
<li>Tự tra cứu hoàn toàn trong terminal: hỏi <code>type -a cd pwd ls</code>, xem hướng dẫn builtin của <code>cd</code> và <code>pwd</code> (tìm cờ giúp <code>pwd</code> đi xuyên qua symlink), và hỏi <code>man -f crontab</code> xem mục man số mấy mô tả định dạng file cấu hình bảng lịch cron thay vì câu lệnh. <em>Lưu ý trên Ubuntu/WSL tối giản hoặc container Docker:</em> nếu <code>man -f</code> báo <code>nothing appropriate</code> (hoặc chưa có <code>man</code>), hãy cài/dựng cơ sở dữ liệu trang hướng dẫn bằng <code>sudo apt-get update &amp;&amp; sudo apt-get install -y man-db &amp;&amp; sudo mandb</code>, hoặc mở thẳng <code>man 5 crontab</code>.</li>
</ol>
<pre><code class="language-bash">cd ~/lab-lnx-1/labflow-api
pwd
ls
ls -A

cd src
pwd
cd ../logs
cd -

# Tu tra cuu trong bash (tren macOS zsh, hay go "bash" truoc vi zsh khong co "help"):
type -a cd pwd ls
help -s cd pwd          # chay ca bash 3.2 (macOS) va bash 5.2 (Ubuntu); Ubuntu dung them duoc "help -d cd pwd"
help pwd
man -f crontab | head -2
# Thu tuong tac: go "man 5 crontab", bam / de tim, n sang ket qua tiep, q de thoat.</code></pre>
<p><strong>Output mong đợi</strong> (output trên máy soạn macOS arm64, <code>/bin/bash</code> 3.2.57; đường dẫn gốc của bạn sẽ khác và trên Ubuntu <code>type -a ls</code> có thêm dòng alias <code>ls --color=auto</code>):</p>
<div class="out">--- 1. Dinh vi va soi file an ---
…
config
logs
package.json
README.md
reports
scripts
src
uploads
.env
.gitignore
…
--- 3. Tu tra cuu: type, help, man -f ---
cd is a shell builtin
cd is /usr/bin/cd
pwd is a shell builtin
pwd is /bin/pwd
ls is /bin/ls
cd: cd [-L|-P] [dir]
pwd: pwd [-LP]
pwd: pwd [-LP]
    Print the current working directory.  With the -P option, pwd prints
    the physical directory, without any symbolic links; the -L option
    makes pwd follow symbolic links.
crontab(1)               - maintain crontab files for individual users (V3)
crontab(5)               - tables for driving cron</div>
<p><strong>Đạt khi:</strong> <code>ls -A</code> hiện ra <code>.env</code> và <code>.gitignore</code> (mà <code>ls</code> trơn giấu đi); <code>cd -</code> in ra <code>…/labflow-api/src</code>; và bạn nêu được vì sao <code>cd</code> là builtin của shell, cờ <code>-P</code> của <code>pwd</code> in đường dẫn vật lý bỏ symlink, và mục <code>5</code> mô tả định dạng file <code>crontab</code>.</p>

<h4>Nhiệm vụ 2 — Thuần hoá đường dẫn: tuyệt đối, tương đối, dấu cách và tên mở đầu bằng <code>-</code></h4>
<p><strong>Vì sao làm bước này:</strong> Gần như mọi lỗi <code>No such file or directory</code> hay <code>invalid option</code> khó hiểu đều xuất phát từ cách shell chẻ từ theo dấu cách và khai triển lối tắt trước khi lệnh chạy. Nhiệm vụ này luyện <a href="/courses/linux-bash/learn?lessonSlug=lnx-1-2-duong-dan">Bài 1.2</a>.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
<li>Chứng minh <em>shell</em> là thứ khai triển dấu <code>~</code> trước khi lệnh <code>echo</code> nhìn thấy nó bằng cặp lệnh <code>echo ~</code> và <code>echo "~"</code>.</li>
<li>Đứng trong <code>labflow-api/src</code>, đổi đường dẫn tương đối <code>../config/service.conf</code> thành đường dẫn tuyệt đối bằng <code>realpath</code>, rồi tách riêng tên file bằng <code>basename</code> và thư mục cha bằng <code>dirname</code>.</li>
<li>Đọc file báo cáo có dấu cách <code>reports/Bao cao tuan 1.txt</code> bằng cách bọc nháy kép.</li>
<li>Vào <code>uploads/</code>, thử gõ <code>cat -weird-temp.log</code> để tận mắt thấy lỗi parse cờ, rồi đọc đúng bằng <code>--</code> và xoá an toàn bằng <code>./</code>.</li>
</ol>
<pre><code class="language-bash">echo ~
echo "~"

cd ~/lab-lnx-1/labflow-api/src
realpath ../config/service.conf
basename "$(realpath ../config/service.conf)"
dirname  "$(realpath ../config/service.conf)"

cd ~/lab-lnx-1/labflow-api
cat "reports/Bao cao tuan 1.txt"

cd ~/lab-lnx-1/labflow-api/uploads
cat -weird-temp.log          # xem no vo: -w bi hieu nham la co!
cat -- -weird-temp.log       # -- bao ket thuc phan co
rm ./-weird-temp.log         # ./ khang dinh day la duong dan, khong phai co
ls -A</code></pre>
<p><strong>Output mong đợi</strong> (trên máy soạn macOS; thư mục nhà trên Ubuntu/WSL sẽ là <code>/home/&lt;user&gt;</code> thay cho <code>/Users/admin</code>, và GNU <code>cat</code> báo <code>cat: invalid option -- 'w'</code>):</p>
<div class="out">--- 1. Chung minh shell khai trien ~ ---
/Users/admin
~
--- 2. realpath, basename, dirname ---
…
service.conf
…
--- 3. Ten file co dau cach ---
LabFlow SWP391 - Tuan 1: 42 luot dat phong, 0 su co nghiem trong.
--- 4. File ten bat dau bang dau '-' ---
cat: illegal option -- w
usage: cat [-belnstuv] [file ...]
temporary debug dump - safe to remove
avatar-student.jpg
lab-map.pdf
sensor-export.txt</div>
<p><strong>Đạt khi:</strong> <code>echo ~</code> in đường dẫn thư mục nhà thật còn <code>echo "~"</code> giữ nguyên ký tự <code>~</code>; <code>basename</code> ra <code>service.conf</code>; dòng báo cáo tuần 1 in ra sạch sẽ; và <code>ls -A</code> trong <code>uploads/</code> không còn <code>-weird-temp.log</code>.</p>

<h4>Nhiệm vụ 3 — Bắt lỗi &amp; sửa sự cố thật: script <code>check-health.sh</code> lỗi <code>command not found</code>, sai thư mục, vỡ dấu cách và bẫy <code>~</code></h4>
<p><strong>Vì sao làm bước này:</strong> Nhận lại một script hỏng từ đồng đội rồi tự chẩn đoán và sửa chạy ổn định là kỹ năng đi làm quan trọng nhất. Bạn sẽ trực tiếp tái hiện và sửa bốn lỗi kinh điển của <a href="/courses/linux-bash/learn?lessonSlug=lnx-1-1-dau-nhac-ba-lenh">Bài 1.1</a> và <a href="/courses/linux-bash/learn?lessonSlug=lnx-1-2-duong-dan">Bài 1.2</a>: thiếu <code>./</code> (vì <code>.</code> cố ý không nằm trong <code>PATH</code> để chống kẻ xấu thả lệnh giả — sẽ học sâu ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-8-1-path">Chương 8</a>), đường dẫn tương đối vỡ khi gọi từ chỗ khác, đường dẫn có dấu cách thiếu nháy kép bị chẻ thành bốn tham số rời, và dấu <code>~</code> bị nhốt trong nháy kép nên shell không khai triển.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
<li>Tái hiện lỗi 1: <code>cd ~/lab-lnx-1/labflow-api/scripts</code> rồi gõ trần <code>check-health.sh</code> (không có <code>./</code>). Ghi nhận thông báo <code>command not found</code>.</li>
<li>Tái hiện các lỗi còn lại: đứng ở <code>~/lab-lnx-1</code> và chạy <code>./labflow-api/scripts/check-health.sh</code>. Đọc kỹ từng dòng lỗi!</li>
<li>Mở <code>~/lab-lnx-1/labflow-api/scripts/check-health.sh</code>. Chú ý chỉ có hai lệnh đầu được gắn nhãn <code># TODO</code> — hai lệnh cuối (<code>wc -l</code> và <code>head -n 1</code>) <strong>cố ý không có nhãn <code># TODO</code></strong> để bạn tự đọc output lỗi và chẩn đoán. Sửa cả bốn lệnh sang đường dẫn tuyệt đối dùng <code>"$APP_DIR/…"</code> và bọc nháy kép đầy đủ. (Cách viết biến và thay thế lệnh <code>$(...)</code> sẽ học bài bản ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-6-1-bien-thay-the-lenh">Chương 6</a> và <a href="/courses/linux-bash/learn?lessonSlug=lnx-7-1-khung-script">Chương 7</a> — ở đây khung đã tính sẵn <code>APP_DIR</code> cho bạn.)</li>
<li>Chạy kiểm chứng lại từ <strong>hai thư mục khác nhau</strong>: một lần từ <code>~/lab-lnx-1</code> (<code>./labflow-api/scripts/check-health.sh</code>) và một lần từ <code>~/lab-lnx-1/labflow-api/scripts</code> (<code>./check-health.sh</code>).</li>
</ol>
<p><strong>Output lỗi thật TRƯỚC khi bạn sửa</strong> (ghi trên macOS công cụ BSD):</p>
<div class="out">=== LabFlow health check ===
…
cat: config/service.conf: No such file or directory
cat: reports/Bao: No such file or directory
cat: cao: No such file or directory
cat: tuan: No such file or directory
cat: 1.txt: No such file or directory
wc: logs/error.log: open: No such file or directory
head: ~/lab-lnx-1/labflow-api/README.md: No such file or directory</div>
<p>Hãy nhìn kỹ bốn dòng báo lỗi về <code>Bao</code>, <code>cao</code>, <code>tuan</code> và <code>1.txt</code> ở trên: vì <code>reports/Bao cao tuan 1.txt</code> không có dấu nháy, shell đã chẻ nó theo dấu cách và đưa cho <code>cat</code> <strong>bốn tên file không tồn tại</strong>. Tiếp theo nhìn hai dòng không gắn <code>TODO</code> ở cuối: <code>wc</code> lỗi vì <code>logs/error.log</code> là đường dẫn tương đối, còn <code>head</code> đi tìm một thư mục tên nguyên văn là <code>~</code> vì dấu <code>~</code> nằm trong nháy kép không được shell khai triển! <em>Lưu ý khác biệt BSD/GNU:</em> <code>wc</code> bản BSD trên macOS in <code>wc: logs/error.log: open: No such file or directory</code>, còn <code>wc</code> bản GNU trên Ubuntu/WSL bỏ chữ <code>open:</code> và chỉ in <code>wc: logs/error.log: No such file or directory</code>.</p>
<p><strong>Lệnh kiểm chứng sau khi sửa xong:</strong></p>
<pre><code class="language-bash">cd ~/lab-lnx-1
./labflow-api/scripts/check-health.sh

cd ~/lab-lnx-1/labflow-api/scripts
./check-health.sh</code></pre>
<p><strong>Output mong đợi SAU khi sửa:</strong></p>
<div class="out">--- 1. Go ten script khong co ./ -&gt; command not found ---
bash: check-health.sh: command not found
--- 2. Ap dung ban sua va chay tu thu muc lab/ ---
=== LabFlow health check ===
…
SERVICE=labflow-api
PORT=4000
LOG_LEVEL=info
LabFlow SWP391 - Tuan 1: 42 luot dat phong, 0 su co nghiem trong.
…
# LabFlow API (SWP391)
--- 3. Chay lai tu thu muc scripts/ (ket qua phai y het) ---
=== LabFlow health check ===
…
SERVICE=labflow-api
PORT=4000
LOG_LEVEL=info
LabFlow SWP391 - Tuan 1: 42 luot dat phong, 0 su co nghiem trong.
…
# LabFlow API (SWP391)</div>
<p><strong>Đạt khi:</strong> Chạy <code>check-health.sh</code> từ cả <code>~/lab-lnx-1</code> lẫn <code>~/lab-lnx-1/labflow-api/scripts</code> đều không còn dòng lỗi <code>No such file or directory</code> nào, in đủ 3 dòng cấu hình <code>service.conf</code>, dòng báo cáo tuần 1, số dòng <code>3 …/logs/error.log</code> và dòng đầu <code># LabFlow API (SWP391)</code>.</p>

<h4>Nhiệm vụ 4 — Đọc bản đồ cây FHS và xếp đúng chỗ bốn file bàn giao</h4>
<p><strong>Vì sao làm bước này:</strong> Khi SSH vào một VPS lạ giữa lúc sự cố, nắm chắc tấm bản đồ FHS (<em>Filesystem Hierarchy Standard</em> — tiêu chuẩn cây thư mục Linux) biến câu "chẳng biết cái gì ở đâu" thành đúng bốn thư mục cần kiểm (<a href="/courses/linux-bash/learn?lessonSlug=lnx-1-3-cay-thu-muc">Bài 1.3</a>). Bạn sẽ soi thư mục <code>/</code> trên chính máy bạn (chỉ đọc), đo dung lượng dưới cây mô phỏng <code>server-map/var/</code>, rồi phân loại bốn file chờ trong <code>incoming/</code> theo luật 5 câu hỏi.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">/etc</span><span class="lz-v">Cấu hình văn bản thuần do người quản trị sửa riêng theo từng máy (<code>labflow.conf</code>, nginx, sshd). Không chứa file chạy hay dữ liệu phình to.</span></div>
<div class="lz-layer"><span class="lz-k">/usr/local/bin</span><span class="lz-v">Script và công cụ do bạn tự cài tay (<code>deploy-labflow</code>). Đã có sẵn trong <code>PATH</code> và trình quản lý gói không bao giờ ghi đè (khác với <code>/usr/bin</code>).</span></div>
<div class="lz-layer"><span class="lz-k">/var</span><span class="lz-v">Dữ liệu biến động phình ra khi dịch vụ chạy: <code>/var/log</code> (log như <code>nginx-access.log</code>), <code>/var/lib</code> (CSDL), <code>/var/cache</code>. Nghi phạm số 1 khi đĩa đầy.</span></div>
<div class="lz-layer"><span class="lz-k">/tmp</span><span class="lz-v">Thư mục tạm ai cũng ghi được (<code>scratch.tmp</code>), bị dọn khi khởi động lại hoặc theo tuổi. Tuyệt đối không cất thứ ngày mai còn cần.</span></div>
<div class="lz-layer"><span class="lz-k">/proc · /sys · /dev</span><span class="lz-v">Hệ thống file ảo do nhân sinh ra lúc đọc (🐧 chỉ Linux với <code>/proc</code> và <code>/sys</code>) — không chiếm đĩa.</span></div>
</div>

<p><strong>Luật 5 câu hỏi đặt file theo FHS (từ <a href="/courses/linux-bash/learn?lessonSlug=lnx-1-3-cay-thu-muc">Bài 1.3</a>):</strong></p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Có phải cấu hình do con người sửa không?</div><div class="lz-nsub">→ <code>/etc</code> cho cả hệ thống, hoặc <code>~/.config</code> cho một người dùng.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Nó có phình ra khi dịch vụ chạy không?</div><div class="lz-nsub">→ <code>/var</code> — log ở <code>/var/log</code>, dữ liệu ứng dụng/CSDL ở <code>/var/lib/&lt;ứng dụng&gt;</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Có phải chương trình bạn cài tay không?</div><div class="lz-nsub">→ <code>/usr/local/bin</code>, hoặc <code>/opt</code> nếu nó mang theo cây thư mục riêng.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Có phải của riêng bạn không?</div><div class="lz-nsub">→ <code>/home/&lt;bạn&gt;</code> — không thứ gì mang tính cá nhân thuộc về nơi khác.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Có phải thứ vứt đi không?</div><div class="lz-nsub">→ <code>/tmp</code> (qua <code>mktemp</code> trong script), và chấp nhận rằng nó có thể biến mất bất cứ lúc nào.</div></div></div>
</div>

<p><strong>Việc phải làm:</strong></p>
<ol>
<li>Soi nhanh cây gốc trên máy thật (chỉ đọc): <code>ls -ld /etc /tmp /var /bin</code>. Ghi nhận khác biệt hệ điều hành: trên macOS, <code>/etc</code>, <code>/tmp</code>, <code>/var</code> là symlink vào <code>/private</code> còn <code>/bin</code> là thư mục thật; trên Ubuntu 24.04/WSL2, <code>/bin -&gt; usr/bin</code> là symlink (gộp <code>/usr</code>).</li>
<li>Trong <code>~/lab-lnx-1</code>, xếp hạng dung lượng các thư mục con của <code>server-map/var/</code> bằng <code>du -sh server-map/var/* | sort -rh</code> để chỉ ra thư mục nặng nhất.</li>
<li>Soi nội dung và quyền của bốn file trong <code>server-map/incoming/</code> (<code>ls -l server-map/incoming</code> và <code>head server-map/incoming/*</code>), đối chiếu từng file với <strong>luật 5 câu hỏi FHS</strong> ở trên, di chuyển đúng chỗ vào cây <code>server-map/</code>, rồi viết <strong>một dòng lý do cho mỗi file</strong> (ví dụ lưu vào <code>~/lab-lnx-1/fhs-reasons.txt</code>, nằm ngoài <code>server-map/</code>) nêu rõ câu hỏi FHS nào quyết định vị trí đó. Kiểm lại cây bằng <code>tree -L 4 server-map</code> (nếu máy Ubuntu/WSL chưa cài <code>tree</code>, dùng <code>ls -R server-map</code>).</li>
</ol>
<pre><code class="language-bash">ls -ld /etc /tmp /var /bin

cd ~/lab-lnx-1
du -sh server-map/var/* | sort -rh

mv server-map/incoming/labflow.conf     server-map/etc/labflow/
mv server-map/incoming/deploy-labflow   server-map/usr/local/bin/
mv server-map/incoming/nginx-access.log server-map/var/log/labflow/
mv server-map/incoming/scratch.tmp      server-map/tmp/

tree -L 4 server-map</code></pre>
<p><strong>Output mong đợi</strong> (trên máy soạn macOS; chú ý dấu <code>@</code> thuộc tính mở rộng APFS và các symlink <code>-&gt; private/...</code>):</p>
<div class="out">--- 1. Soi thu muc goc tren may hien tai ---
drwxr-xr-x@ 39 root  wheel  1248 Nov  6 12:22 /bin
lrwxr-xr-x@  1 root  wheel    11 Nov  6 12:22 /etc -&gt; private/etc
lrwxr-xr-x@  1 root  wheel    11 Nov  6 12:22 /tmp -&gt; private/tmp
lrwxr-xr-x@  1 root  wheel    11 Nov  6 12:22 /var -&gt; private/var
--- 2. Tim thu muc nang nhat duoi server-map/var ---
 48K	server-map/var/lib
 16K	server-map/var/cache
8.0K	server-map/var/log
--- 3. Xep 4 file trong incoming/ vao dung vi tri FHS ---
Con lai trong incoming: 0
server-map
├── etc
│   └── labflow
│       └── labflow.conf
├── incoming
├── tmp
│   ├── demo-big.log
│   └── scratch.tmp
├── usr
│   └── local
│       └── bin
│           └── deploy-labflow
└── var
    ├── cache
    │   └── nginx
    │       └── cache.dat
    ├── lib
    │   └── postgresql
    │       └── data.bin
    └── log
        └── labflow
            ├── nginx-access.log
            └── old-api.log

15 directories, 8 files</div>
<p><em>Lưu ý dòng tổng của <code>tree</code>:</em> con số tổng thư mục có thể lệch 1 (<code>14 directories</code> so với <code>15 directories</code>) tùy phiên bản <code>tree</code> (bản Homebrew và Ubuntu có thể khác nhau ở chỗ có tính thư mục gốc <code>server-map</code> hay không). Bạn chỉ cần kiểm <code>incoming/</code> trống và đủ 4 file nằm đúng chỗ.</p>
<p><strong>🐧 Chỉ Linux (Ubuntu 24.04 / WSL2):</strong> Nếu bạn chạy trên Ubuntu hoặc WSL2, hãy chạy thêm hai lệnh sau để tận mắt thấy <code>/bin -&gt; usr/bin</code> và file ảo <code>/proc/uptime</code>:</p>
<pre><code class="language-bash"># 🐧 Chay tren Ubuntu 24.04 / WSL2 (khong co /proc tren macOS):
ls -ld /bin /proc /sys /tmp
cat /proc/uptime</code></pre>
<p><em>Output Ubuntu 24.04 tham khảo trích nguyên văn từ <a href="/courses/linux-bash/learn?lessonSlug=lnx-1-3-cay-thu-muc">Bài 1.3</a> (không chạy trên máy soạn macOS):</em></p>
<pre><code class="language-text">lrwxrwxrwx 1 root root 7 Apr 22  2024 /bin -&gt; usr/bin
dr-xr-xr-x 266 root root    0 Sep 28 08:39 /proc
dr-xr-xr-x  11 root root    0 Sep 28 08:41 /sys
drwxrwxrwt   1 root root 4096 Sep 28 08:44 /tmp
404389.05 4009949.29</code></pre>
<p><strong>Đạt khi:</strong> <code>du -sh</code> xếp <code>server-map/var/lib</code> đứng đầu; <code>server-map/incoming/</code> còn <code>0</code> file; bốn file nằm đúng ở <code>etc/labflow/</code>, <code>usr/local/bin/</code>, <code>var/log/labflow/</code> và <code>tmp/</code>; và bạn đã ghi đủ một dòng lý do theo luật 5 câu hỏi FHS cho từng file.</p>

<h4>Nhiệm vụ 5 — Pháp y <code>logs/</code> và <code>uploads/</code>: <code>ls -l</code>, <code>file</code>, <code>od</code> và bẫy <code>ctime</code> vs. <code>mtime</code></h4>
<p><strong>Vì sao làm bước này:</strong> Trên Linux, phần đuôi file chỉ là quy ước cho con người — kẻ xấu hoàn toàn có thể đổi tên một shell script thành <code>avatar-student.jpg</code> hay file nén thành <code>sensor-export.txt</code>, và ai cũng có thể dùng <code>touch</code> để đặt lại <code>mtime</code> tuỳ ý, còn <code>touch</code> không đặt được <code>ctime</code> — <code>ctime</code> do nhân (kernel) tự đóng dấu, nên khó làm giả hơn <code>mtime</code> rất nhiều (trừ khi root chỉnh đồng hồ hệ thống hoặc ghi thẳng lên inode trên đĩa). Nhiệm vụ này luyện trọn bộ <a href="/courses/linux-bash/learn?lessonSlug=lnx-1-4-nhin-ky-mot-file">Bài 1.4</a>.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
<li>Trong <code>labflow-api/logs/</code>, chạy <code>ls -lhS</code> (to nhất lên đầu), <code>ls -ltr</code> (mới nhất nằm sát đáy ngay trên dấu nhắc), <code>ls -lF</code> (ký hiệu loại file) và <code>du -sh .</code> (tổng dung lượng thật). Giải thích vì sao <code>current-error -&gt; error.log</code> có cỡ đúng <code>9</code> byte (độ dài chuỗi <code>error.log</code>) và nhớ <strong>quy tắc 6 tháng của <code>ls -l</code></strong>: file có <code>mtime</code> cũ hơn ~6 tháng tính từ lúc chạy sẽ hiện <strong>năm</strong>, còn mới hơn ~6 tháng sẽ hiện <strong>giờ phút</strong> (trong lần chạy tháng 12/2026 bên dưới, <code>access.log</code> tháng 9/2025 hiện <code>2025</code> còn <code>error.log</code> tháng 8/2026 hiện <code>14:15</code>; nếu bạn chạy sau khoảng tháng 2/2027, <code>error.log</code> cũng sẽ chuyển sang hiện năm <code>2026</code>).</li>
<li>Trong <code>labflow-api/uploads/</code>, chạy <code>file lab-map.pdf avatar-student.jpg sensor-export.txt</code> để lật mặt hai file nói dối. Tiếp đó soi 16 byte đầu của <code>sensor-export.txt</code> bằng <code>od</code> để tận mắt thấy chữ ký gzip <code>1f 8b</code>.</li>
<li>Thu hẹp quyền đọc của script giả mạo bằng <code>chmod 600 avatar-student.jpg</code> (bỏ quyền đọc của group và other từ mode <code>644</code> ban đầu), chạy <code>stat</code> ngay <em>trước</em> và ngay <em>sau</em> (chờ 1 giây ở giữa). Kiểm chứng <strong><code>Modify</code> (<code>mtime</code>) đứng yên ở <code>Mar 1 2025</code></strong> trong khi <strong><code>Change</code> (<code>ctime</code>) nhảy lên thời điểm hiện tại</strong>.</li>
</ol>
<pre><code class="language-bash">cd ~/lab-lnx-1/labflow-api/logs
ls -lhS
ls -ltr
ls -lF
du -sh .

cd ~/lab-lnx-1/labflow-api/uploads
file lab-map.pdf avatar-student.jpg sensor-export.txt

# Cu phap kha chuyen (chay duoc tren CA macOS BSD lan Ubuntu GNU):
head -c 16 sensor-export.txt | od -A x -t x1
# Tren Ubuntu/WSL (GNU od), ban co the them z de xem kem chu ASCII: od -A x -t x1z

# Soi mtime va ctime TRUOC va SAU chmod 600:
# Tren macOS (BSD stat):
stat -f "Modify: %Sm%nChange: %Sc%nMode:   %Sp (%Lp)" avatar-student.jpg
# Tren Ubuntu/WSL (GNU stat):
# stat --printf="Modify: %y&#92;nChange: %z&#92;nMode:   %A (%a)&#92;n" avatar-student.jpg

sleep 1
chmod 600 avatar-student.jpg

# Chay lai dung lenh stat tuong ung may ban!</code></pre>
<p><strong>Output mong đợi — phần 1 (<code>logs/</code>, chạy tháng 12/2026 trên máy soạn macOS; mỗi file hiện năm hay giờ <code>HH:MM</code> phụ thuộc quy tắc ~6 tháng so với ngày bạn chạy — hãy đối chiếu thứ tự sắp xếp):</strong></p>
<div class="out">--- 1. Sap xep logs/ theo co (-lhS) va theo thoi gian (-ltr) ---
total 40
-rw-r--r--@ 1 admin  wheel    12K Sep 10  2025 access.log
-rw-r--r--@ 1 admin  wheel   3.2K Feb 15  2026 debug.log
-rw-r--r--@ 1 admin  wheel   209B Aug 20 14:15 error.log
lrwxr-xr-x@ 1 admin  wheel     9B Aug 20 14:10 current-error -&gt; error.log
--- moi nhat o day (-ltr) ---
total 40
-rw-r--r--@ 1 admin  wheel  11992 Sep 10  2025 access.log
-rw-r--r--@ 1 admin  wheel   3291 Feb 15  2026 debug.log
lrwxr-xr-x@ 1 admin  wheel      9 Aug 20 14:10 current-error -&gt; error.log
-rw-r--r--@ 1 admin  wheel    209 Aug 20 14:15 error.log
--- ky hieu loai (-lF) va dung luong that (du -sh) ---
total 40
-rw-r--r--@ 1 admin  wheel  11992 Sep 10  2025 access.log
lrwxr-xr-x@ 1 admin  wheel      9 Aug 20 14:10 current-error@ -&gt; error.log
-rw-r--r--@ 1 admin  wheel   3291 Feb 15  2026 debug.log
-rw-r--r--@ 1 admin  wheel    209 Aug 20 14:15 error.log
 20K	.</div>
<p><strong>Output mong đợi — phần 2 (pháp y <code>uploads/</code> &amp; bước nhảy <code>ctime</code>, trên máy soạn macOS; mốc giờ <code>Change</code> và timestamp của file gzip trên máy bạn sẽ khác):</strong></p>
<div class="out">--- 2. Bat file noi doi duoi ten trong uploads/ ---
lab-map.pdf:        PDF document, version 1.7
avatar-student.jpg: POSIX shell script text executable, ASCII text
sensor-export.txt:  gzip compressed data, was "service.conf", last modified: Sun Dec  6 15:12:06 2026, from Unix, original size modulo 2^32 45
--- 16 byte dau cua sensor-export.txt (chu ky gzip 1f 8b) ---
0000000    1f  8b  08  08  46  7b  15  6b  00  03  73  65  72  76  69  63
0000010
--- 3. Chung minh chmod doi ctime trong khi mtime dung yen ---
Truoc chmod:
Modify: Mar  1 09:00:00 2025
Change: Dec  6 22:12:06 2026
Mode:   -rw-r--r-- (644)
Sau chmod 600:
Modify: Mar  1 09:00:00 2025
Change: Dec  6 22:12:07 2026
Mode:   -rw------- (600)</div>
<p><strong>Đạt khi:</strong> <code>ls -lhS</code> đưa <code>access.log</code> lên đầu còn <code>ls -ltr</code> đưa <code>error.log</code> xuống đáy; <code>file</code> chỉ ra <code>avatar-student.jpg</code> là POSIX shell script và <code>sensor-export.txt</code> là gzip compressed data; <code>od</code> hiện hai byte đầu <code>1f 8b</code>; và sau <code>chmod 600</code>, <code>Modify</code> giữ nguyên tháng 3/2025 còn <code>Change</code> nhích lên và quyền đổi từ <code>644</code> sang <code>600</code>.</p>

<h4>Nhiệm vụ 6 — Giải mã inode, sự cố "xoá log 40 GB mà đĩa vẫn đầy" và lệnh làm rỗng an toàn</h4>
<p><strong>Vì sao làm bước này:</strong> Xoá một file log khổng lồ bằng <code>rm</code> trong lúc nginx hay Node.js vẫn đang giữ nó mở là cái bẫy 3 giờ sáng kinh điển nhất trên VPS (<a href="/courses/linux-bash/learn?lessonSlug=lnx-1-4-nhin-ky-mot-file">Bài 1.4</a>; quy trình xử lý đầy đủ sẽ học ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-10-1-dia-day">Chương 10</a>). Bạn sẽ kiểm inode của symlink, đọc kịch bản minh hoạ sự cố đầy đĩa có chứa dòng output <code>lsof +L1</code> nguyên văn từ Bài 1.4, và tự tay chứng minh <code>: &gt; file</code> đưa kích thước về 0 byte mà <strong>giữ nguyên đúng số inode</strong>.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
<li>Trong <code>labflow-api/logs/</code>, chạy <code>ls -li error.log current-error</code> và đối chiếu cột 1 (số inode). Xác nhận symlink có số inode <em>riêng</em>, khác với <code>error.log</code>.</li>
<li>Đọc kịch bản minh hoạ trong <code>~/lab-lnx-1/snapshots/incident-disk.txt</code> (dòng <code>lsof +L1</code> trong đó được trích nguyên văn từ Bài 1.4) và chỉ ra: (a) tiến trình nào đang giữ file đã xoá, (b) PID của nó, (c) hai dấu hiệu chứng tỏ file đã bị <code>rm</code> nhưng vẫn chiếm 40 GB (<code>NLINK = 0</code> và chữ <code>(deleted)</code>), và (d) vì sao trong tình huống đó <code>du</code> chỉ báo vài KB (ví dụ <code>4.0K</code>) còn <code>df</code> vẫn báo đĩa gần đầy (ví dụ <code>98%</code>).</li>
<li>Làm thí nghiệm làm rỗng an toàn trên <code>server-map/tmp/demo-big.log</code>: xem inode và kích thước bằng biến thể BSD <code>stat -f</code> trên macOS hoặc biến thể GNU <code>stat -c</code> trên Ubuntu/WSL (không dùng <code>stat -f</code> trên Ubuntu vì ở đó <code>-f</code> nghĩa là <code>--file-system</code>), chạy <code>: &gt; server-map/tmp/demo-big.log</code>, rồi chạy lại đúng biến thể <code>stat</code> của hệ bạn.</li>
</ol>
<pre><code class="language-bash">cd ~/lab-lnx-1/labflow-api/logs
ls -li error.log current-error

cd ~/lab-lnx-1
cat snapshots/incident-disk.txt

# Xem inode va co TRUOC khi lam rong (chon dung dong theo he dieu hanh cua ban):
# Tren macOS (BSD stat):
stat -f "Inode: %i  Size: %z  Links: %l  File: %N" server-map/tmp/demo-big.log
# Tren Ubuntu/WSL (GNU stat — KHONG dung stat -f tren Ubuntu vi -f la --file-system):
# stat -c "Inode: %i  Size: %s  Links: %h  File: %n" server-map/tmp/demo-big.log

: &gt; server-map/tmp/demo-big.log

# Xem lai inode va co SAU khi lam rong (chay lai dung bien the theo may ban):
# Tren macOS (BSD stat):
stat -f "Inode: %i  Size: %z  Links: %l  File: %N" server-map/tmp/demo-big.log
# Tren Ubuntu/WSL (GNU stat):
# stat -c "Inode: %i  Size: %s  Links: %h  File: %n" server-map/tmp/demo-big.log</code></pre>
<p><strong>Output mong đợi</strong> (trên máy soạn macOS; con số inode trên máy bạn sẽ khác — điều cần đối chiếu là <code>current-error</code> ≠ <code>error.log</code> và <code>demo-big.log</code> giữ <strong>cùng một số inode</strong> trước và sau <code>: &gt;</code>):</p>
<div class="out">--- 1. Symlink co inode rieng va co bang do dai dich ---
214411398 lrwxr-xr-x@ 1 admin  wheel    9 Aug 20 14:10 current-error -&gt; error.log
214411396 -rw-r--r--@ 1 admin  wheel  209 Aug 20 14:15 error.log
--- 2. Doc anh chup su co dia day tren VPS Ubuntu 24.04 ---
# Kich ban minh hoa su co dia day tren VPS Ubuntu 24.04:
# Nguoi van hanh da rm /var/log/nginx/access.log (40 GB) trong luc nginx van dang mo file.
# Ket qua du -sh /var/log/nginx chi con vai KB (vi du 4.0K) nhung df -h van bao dia gan day (vi du 98%).
# Dong output lsof +L1 duoi day duoc trich nguyen van tu bai 1.4:
COMMAND   PID   USER  FD   TYPE  DEVICE  SIZE/OFF NLINK  NODE NAME
nginx    1284   root  12w   REG     8,1 42949672960     0 1049612 /var/log/nginx/access.log (deleted)
--- 3. Lam rong log an toan bang : &gt; (co ve 0 nhung GIU NGUYEN inode) ---
Truoc khi lam rong:
Inode: 214411407  Size: 10240  Links: 1  File: server-map/tmp/demo-big.log
Sau khi chay : &gt; server-map/tmp/demo-big.log:
Inode: 214411407  Size: 0  Links: 1  File: server-map/tmp/demo-big.log</div>
<p><strong>Đạt khi:</strong> <code>ls -li</code> in hai số inode khác nhau cho <code>current-error</code> và <code>error.log</code>; bạn đọc đúng từ <code>incident-disk.txt</code> rằng <code>nginx</code> (PID <code>1284</code>) đang giữ file có <code>NLINK 0</code> và <code>(deleted)</code> nên phải khởi động lại/reload dịch vụ chứ không phải xoá thêm file; và <code>stat</code> chứng minh <code>demo-big.log</code> giảm từ <code>10240</code> xuống <code>0</code> byte mà <strong>số inode giữ nguyên</strong>.</p>

<div class="note-ct"><strong>Chuyện thật ở cuongthai.com:</strong> Ngày 18/08/2026, một lần deploy trên VPS cuongthai.com chết giữa chừng với lỗi <code>no space left on device</code> khi đĩa trống tụt còn 1,8 GB lúc build Next.js (và trước đó cache build Docker từng phình 7,6 GB ngay trên đĩa chứa PostgreSQL). Phản xạ kiểm <code>du -sh /var/* | sort -rh</code>, soi <code>lsof +L1</code>, và làm rỗng log bằng <code>: &gt;</code> thay vì hoảng lên <code>rm</code> bừa là kỹ năng cứu một chiếc VPS chạy thật.</div>

<h3>⚠️ Lỗi hay gặp</h3>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng <code>ls</code> hiện hết mọi thứ, hoặc tin vào phần đuôi tên file.</strong> <code>ls</code> trơn giấu sạch các dotfile như <code>.env</code> và <code>.gitignore</code>, khiến nhiều bạn xoá một thư mục "tưởng là trống" hoặc nén dự án thiếu mất cấu hình. Nguy hiểm hơn, tin <code>avatar-student.jpg</code> là ảnh hay <code>sensor-export.txt</code> là chữ chỉ vì nhìn đuôi sẽ khiến bạn bỏ lọt shell script giả mạo hoặc làm ngập terminal bằng rác nhị phân khi <code>cat</code>. Luôn dùng <code>ls -A</code> khi kiểm thư mục, và chạy <code>file</code> trước khi mở bất kỳ file lạ nào.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — bê nguyên cờ GNU sang macOS (hoặc quên APFS không phân biệt chữ hoa/thường).</strong> Gõ <code>stat -c</code>, <code>od -t x1z</code>, <code>ls --sort=size</code> hay <code>help -d</code> (trên bash 3.2 của Mac) sẽ bị từ chối ngay với <code>illegal option</code> / <code>invalid option</code>. Lặng lẽ hơn nữa, APFS mặc định trên Mac không phân biệt hoa thường: <code>cat readme.md</code> mở ngon <code>README.md</code> trên MacBook, nhưng đẩy lên VPS Ubuntu (ext4 phân biệt hoa thường) là sập ngay với <code>No such file or directory</code>. Luôn gõ đúng hoa thường và nhớ cặp cờ GNU/BSD.</p></div>

<ul>
<li><strong>Triệu chứng:</strong> <code>zsh: command not found: help</code> khi gõ <code>help pwd</code> trên macOS.<br><strong>Nguyên nhân:</strong> macOS mặc định chạy <code>zsh</code>, không có builtin <code>help</code> của bash.<br><strong>Cách sửa:</strong> Gõ <code>bash</code> để chuyển vào bash trước (hoặc xem <code>man zshbuiltins</code> nếu ở zsh). Trên <code>/bin/bash</code> 3.2 của Mac, dùng <code>help -s</code> thay cho <code>help -d</code>.</li>
<li><strong>Triệu chứng:</strong> <code>check-health.sh: command not found</code> dù <code>ls -l</code> rõ ràng thấy file có quyền <code>-rwxr-xr-x</code>.<br><strong>Nguyên nhân:</strong> Thư mục hiện tại <code>.</code> cố ý không nằm trong <code>PATH</code> để kẻ xấu không thả được file <code>ls</code> giả vào thư mục dùng chung.<br><strong>Cách sửa:</strong> Gọi rõ ràng bằng <code>./check-health.sh</code> (hoặc đường dẫn tuyệt đối).</li>
<li><strong>Triệu chứng:</strong> <code>cat: reports/Bao: No such file or directory</code> kèm ba lỗi liên tiếp (<code>cao</code>, <code>tuan</code>, <code>1.txt</code>).<br><strong>Nguyên nhân:</strong> Thiếu dấu nháy làm shell chẻ tên file có dấu cách thành bốn tham số tách biệt trước khi gọi <code>cat</code>.<br><strong>Cách sửa:</strong> Bọc toàn bộ đường dẫn trong nháy kép: <code>cat "$APP_DIR/reports/Bao cao tuan 1.txt"</code>.</li>
<li><strong>Triệu chứng:</strong> <code>rm -weird-temp.log</code> báo <code>illegal option -- w</code> (hoặc <code>invalid option -- 'w'</code>).<br><strong>Nguyên nhân:</strong> Bất cứ tham số nào mở đầu bằng <code>-</code> đều bị lệnh hiểu là một cờ tuỳ chọn.<br><strong>Cách sửa:</strong> Thêm <code>./</code> phía trước (<code>rm ./-weird-temp.log</code>) hoặc chặn danh sách cờ bằng <code>--</code> (<code>rm -- -weird-temp.log</code>).</li>
</ul>

<h3>💡 Gợi ý</h3>
<p>Tự làm trước khi mở. Kẹt mới mở Gợi ý 1, rồi 2, rồi 3.</p>
<details><summary>Gợi ý 1 — Hướng nghĩ cho Nhiệm vụ 1–3 (đường dẫn, tra cứu &amp; sửa script)</summary>
<ul>
<li>Ở Nhiệm vụ 1, dùng <code>type -a</code> để phân biệt lệnh builtin của shell (tra bằng <code>help</code>) với chương trình ngoài (tra bằng <code>man</code>), và nhớ số mục phân biệt lệnh người dùng <code>(1)</code> với định dạng file cấu hình <code>(5)</code>.</li>
<li>Ở Nhiệm vụ 2, mọi tên mở đầu bằng <code>-</code> đều trông như cờ trừ khi có <code>./</code> hoặc <code>--</code> đứng trước.</li>
<li>Ở Nhiệm vụ 3, hai dòng đầu của <code>check-health.sh</code> đã tính sẵn đường dẫn tuyệt đối <code>APP_DIR</code> rồi — nhớ rằng không phải mọi dòng lỗi đều có nhãn <code># TODO</code>! Đọc kỹ output lỗi để bắt nốt dòng đường dẫn tương đối và dòng <code>~</code> bị nhốt trong nháy kép.</li>
</ul></details>

<details><summary>Gợi ý 2 — Hướng nghĩ cho Nhiệm vụ 4–6 (FHS, pháp y file &amp; inode)</summary>
<ul>
<li>Ở Nhiệm vụ 4, áp dụng <strong>luật 5 câu hỏi FHS</strong> của Bài 1.3 (cấu hình con người sửa? phình ra khi dịch vụ chạy? chương trình cài tay? file cá nhân? thứ vứt đi?) sau khi soi nội dung từng file trong <code>incoming/</code>: cấu hình → <code>etc/</code>, script tự viết → <code>usr/local/bin/</code>, log phình dần → <code>var/log/</code>, nháp vứt đi → <code>tmp/</code>.</li>
<li>Ở Nhiệm vụ 5, nhớ <code>ls -lhS</code> xếp theo cỡ, còn <code>ls -ltr</code> đẩy file mới nhất xuống đáy. Trên macOS, dùng <code>od -A x -t x1</code> (bỏ chữ <code>z</code>) và <code>stat -f</code> thay cho <code>stat -c</code> của GNU.</li>
<li>Ở Nhiệm vụ 6, lệnh <code>: &gt; file</code> cắt rỗng đúng cái inode sẵn có về 0 byte tại chỗ — hãy đối chiếu con số <code>Inode:</code> trước và sau khi chạy (dùng <code>stat -f</code> trên macOS hoặc <code>stat -c</code> trên Ubuntu/WSL).</li>
</ul></details>

<details><summary>Gợi ý 3 — Gần lời giải cho Nhiệm vụ 3 và cú pháp stat hai hệ</summary>
<p>Trong <code>check-health.sh</code>, sửa cả hai dòng <code># TODO</code> LẪN hai dòng chưa gắn nhãn bên dưới để mọi đường dẫn đều bọc nháy kép có <code>"$APP_DIR/"</code> đứng đầu: <code>cat "$APP_DIR/config/service.conf"</code>, <code>cat "$APP_DIR/reports/Bao cao tuan 1.txt"</code>, <code>wc -l "$APP_DIR/logs/error.log"</code> và <code>head -n 1 "$APP_DIR/README.md"</code>. Đảm bảo file có bit chạy (<code>chmod +x</code>) và gọi bằng <code>./</code>.</p>
<p>Cú pháp <code>stat</code> ở Nhiệm vụ 5 &amp; 6: trên macOS dùng <code>stat -f "Modify: %Sm%nChange: %Sc%nMode: %Sp (%Lp)" avatar-student.jpg</code> và <code>stat -f "Inode: %i Size: %z" …</code>; trên Ubuntu/WSL dùng <code>stat --printf="Modify: %y&#92;nChange: %z&#92;nMode: %A (%a)&#92;n" avatar-student.jpg</code> và <code>stat -c "Inode: %i Size: %s" …</code>.</p>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<table>
<thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr></thead>
<tbody>
<tr><td>Nhiệm vụ 1 — Điều hướng, soi file ẩn &amp; tự tra cứu</td><td>1.5</td><td><code>ls -A</code> hiện <code>.env</code> và <code>.gitignore</code>; <code>cd -</code> quay lại <code>src</code>; chỉ đúng builtin <code>cd</code>/<code>pwd</code>, <code>pwd -P</code> và <code>crontab(5)</code>.</td></tr>
<tr><td>Nhiệm vụ 2 — Đường dẫn, bọc nháy dấu cách &amp; file mở đầu bằng <code>-</code></td><td>1.5</td><td>Chứng minh <code>echo ~</code> vs <code>echo "~"</code>; đúng <code>realpath</code>/<code>basename</code>/<code>dirname</code>; đọc được file báo cáo; đọc <code>-weird-temp.log</code> bằng <code>--</code> và xoá bằng <code>./</code>.</td></tr>
<tr><td>Nhiệm vụ 3 — Bắt lỗi &amp; sửa <code>check-health.sh</code></td><td>2</td><td>Tái hiện đủ lỗi <code>command not found</code>, lỗi đường dẫn/dấu cách và các lỗi chưa gắn <code>TODO</code> (<code>logs/error.log</code> &amp; <code>~</code> trong nháy kép); bản sửa chạy ra cùng output sạch từ cả <code>~/lab-lnx-1</code> lẫn <code>scripts/</code>.</td></tr>
<tr><td>Nhiệm vụ 4 — Soi cây FHS &amp; phân loại 4 file</td><td>1.5</td><td>Tìm đúng <code>var/lib</code> nặng nhất bằng <code>du -sh | sort -rh</code>; xếp đủ 4 file khỏi <code>incoming/</code> vào <code>etc/labflow</code>, <code>usr/local/bin</code>, <code>var/log/labflow</code> và <code>tmp</code> kèm 1 dòng lý do FHS cho mỗi file.</td></tr>
<tr><td>Nhiệm vụ 5 — Sắp xếp log, pháp y file giả &amp; <code>ctime</code>/<code>mtime</code></td><td>2</td><td>Giải thích đúng cỡ symlink 9 byte; bắt đúng <code>avatar-student.jpg</code> (script) và <code>sensor-export.txt</code> (gzip, byte <code>1f 8b</code>); chứng minh <code>chmod 600</code> chỉ làm nhảy <code>Change</code>.</td></tr>
<tr><td>Nhiệm vụ 6 — Inode, đọc <code>lsof +L1</code> &amp; làm rỗng an toàn</td><td>1.5</td><td>Xác nhận <code>current-error</code> và <code>error.log</code> khác inode; đọc đúng PID <code>1284</code> / <code>NLINK 0</code> / <code>(deleted)</code>; chứng minh <code>: &gt;</code> giảm cỡ về 0 mà giữ nguyên inode.</td></tr>
<tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td>Mức đạt: ≥ 8/10, trong đó Nhiệm vụ 3 (sửa script) bắt buộc chạy đúng từ mọi thư mục.</td></tr>
</tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
<p>Dưới đây là bản sửa hoàn chỉnh của <code>check-health.sh</code>, lý do FHS mẫu cho Nhiệm vụ 4 và các kết quả đối chiếu chính.</p>

<p><strong>1. Bản sửa đầy đủ <code>check-health.sh</code> (Nhiệm vụ 3):</strong></p>
<pre><code class="language-bash">#!/bin/bash
# Loi giai cho Nhiem vu 3 — Lab Chuong 1
# Script chay dung tu bat ky thu muc nao nho dung duong dan tuyet doi va boc nhay kep.
SCRIPT_DIR="$(dirname "$(realpath "$0")")"
APP_DIR="$(realpath "$SCRIPT_DIR/..")"

echo "=== LabFlow health check ==="
echo "Project root: $APP_DIR"

# 1. Duong dan tuyet doi toi file cau hinh
cat "$APP_DIR/config/service.conf"

# 2. Duong dan tuyet doi + boc nhay kep vi ten file co dau cach
cat "$APP_DIR/reports/Bao cao tuan 1.txt"

# 3. Duong dan tuyet doi toi file log loi (loi chua gan TODO)
wc -l "$APP_DIR/logs/error.log"

# 4. Thay "~/..." (dau ~ trong nhay kep khong duoc khai trien) bang "$APP_DIR/..."
head -n 1 "$APP_DIR/README.md"</code></pre>

<p><strong>Vì sao mỗi quyết định lại quan trọng:</strong></p>
<ul>
<li><code>realpath "$0"</code> đổi đường dẫn script lúc gọi thành đường dẫn tuyệt đối; <code>dirname</code> lấy thư mục chứa nó (<code>…/labflow-api/scripts</code>); rồi <code>realpath "$SCRIPT_DIR/.."</code> đi lên một cấp tới <code>…/labflow-api</code>. Nhờ vậy script không bao giờ lệ thuộc vào thư mục mà người gọi (hay cron/systemd) đang đứng.</li>
<li>Bọc nháy kép mọi đường dẫn (<code>"$APP_DIR/reports/Bao cao tuan 1.txt"</code>) chặn shell cắt từ theo dấu cách — an toàn ngay cả khi chính thư mục cha ngoài cùng của người dùng có chứa dấu cách. Đổi <code>"~/lab-lnx-1/labflow-api/README.md"</code> thành <code>"$APP_DIR/README.md"</code> vừa sửa bẫy <code>~</code> nằm trong nháy kép, vừa giúp script không bị cứng vào vị trí thư mục lab.</li>
<li>Ở Nhiệm vụ 4, mỗi file khớp thẳng với luật 5 câu hỏi FHS: <code>labflow.conf</code> → <code>etc/labflow/</code> (Câu 1: cấu hình dịch vụ do người sửa); <code>nginx-access.log</code> → <code>var/log/labflow/</code> (Câu 2: phình ra khi dịch vụ chạy); <code>deploy-labflow</code> → <code>usr/local/bin/</code> (Câu 3: chương trình bạn cài tay — trình quản lý gói không ghi đè như ở <code>/usr/bin</code>); <code>scratch.tmp</code> → <code>tmp/</code> (Câu 5: file nháp vứt đi, chấp nhận mất khi khởi động lại).</li>
<li>Ở Nhiệm vụ 5, <code>chmod 600</code> bỏ quyền đọc của group và other khỏi <code>avatar-student.jpg</code> (đổi mode từ <code>644</code> ban đầu sang <code>600</code> để chỉ chủ sở hữu được đọc/ghi), đồng thời chứng minh <code>ctime</code> ghi lại mọi thay đổi siêu dữ liệu inode độc lập với <code>mtime</code>.</li>
<li>Ở Nhiệm vụ 6, <code>: &gt; server-map/tmp/demo-big.log</code> dùng lệnh rỗng <code>:</code> kèm dấu chuyển hướng ghi đè <code>&gt;</code>, cắt chính cái inode đang có về 0 byte ngay lập tức mà không gỡ liên kết tên khỏi tiến trình đang giữ file mở.</li>
</ul>

<p><strong>2. Output thật từ lần chạy bộ lời giải:</strong></p>
<div class="out">=== LabFlow health check ===
…
SERVICE=labflow-api
PORT=4000
LOG_LEVEL=info
LabFlow SWP391 - Tuan 1: 42 luot dat phong, 0 su co nghiem trong.
…
# LabFlow API (SWP391)
…
Truoc khi lam rong:
Inode: 214411407  Size: 10240  Links: 1  File: server-map/tmp/demo-big.log
Sau khi chay : &gt; server-map/tmp/demo-big.log:
Inode: 214411407  Size: 0  Links: 1  File: server-map/tmp/demo-big.log</div>
</details>

<h3>🚀 Thử thách thêm</h3>
<ol>
<li><strong>Mê cung symlink và <code>pwd -P</code> so với <code>pwd -L</code>:</strong> Trong <code>~/lab-lnx-1</code>, tạo liên kết tượng trưng <code>ln -s labflow-api/logs shortcut-logs</code>, chạy <code>cd shortcut-logs</code>, rồi so <code>pwd</code> (logic, <code>-L</code>) với <code>pwd -P</code> (vật lý). <em>Đạt khi:</em> <code>pwd</code> kết thúc bằng <code>/shortcut-logs</code> còn <code>pwd -P</code> kết thúc bằng <code>/labflow-api/logs</code>.</li>
<li><strong>Tái hiện bẫy hoa–thường giữa Mac và VPS Linux:</strong> Trong <code>~/lab-lnx-1/labflow-api</code>, thử gõ <code>cat readme.md</code> (chữ thường hết, trong khi file thật là <code>README.md</code>). So kết quả trên máy Mac với Ubuntu/WSL và giải thích trong hai câu vì sao chuyện này gây lỗi <code>import</code> TypeScript/React lúc build trên CI/CD Linux. <em>Đạt khi:</em> thấy Mac APFS mở được còn Ubuntu/WSL ext4 báo <code>No such file or directory</code>.</li>
<li><strong>Tìm lệnh chưa biết hoàn toàn bằng <code>apropos</code> và <code>less</code>:</strong> Không mở trình duyệt, chạy <code>apropos compress | grep '(1)'</code> (hoặc <code>man -k compress | grep '(1)'</code>) để tìm hai lệnh thuộc mục <code>1</code> liên quan tới nén file (ví dụ <code>gzip</code> hoặc <code>bzip2</code>), mở trang <code>man</code> của một lệnh, dùng phím <code>/</code> nhảy thẳng tới cờ giữ lại file gốc và ghi ra đúng cái cờ đó. Nếu <code>apropos</code> báo <code>nothing appropriate</code> do máy chưa dựng cơ sở dữ liệu <code>whatis</code>/man, hãy chạy <code>sudo mandb</code> trên Ubuntu/WSL (cài <code>man-db</code> trước nếu thiếu), hoặc tra thẳng <code>man gzip</code> / <code>man bzip2</code>. <em>Đạt khi:</em> nêu đúng hai lệnh mục 1 và đúng cờ giữ file gốc (ví dụ <code>-k</code> trong <code>gzip(1)</code>).</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p>Từng nhiệm vụ trong bài lab này trùng khớp trực tiếp với tuần đầu đi OJT hoặc làm backend junior: tiếp nhận kho mã và VPS lạ mà không làm hỏng dữ liệu, sửa script "chạy máy em được mà máy bạn lỗi" vì đường dẫn tương đối hay khác biệt hoa–thường trên macOS, chẩn đoán cảnh báo đầy đĩa dưới <code>/var</code>, và kiểm định file người dùng tải lên thay vì tin đuôi tên.</p>
<p><strong>Câu hỏi phỏng vấn hay gặp (kèm trả lời mẫu ngắn):</strong></p>
<ol>
<li><strong>"Vì sao phải gõ <code>./deploy.sh</code> mà không gõ <code>deploy.sh</code>, và vì sao <code>cd</code> phải là builtin?"</strong><br><em>Trả lời mẫu:</em> Shell chỉ tìm tên lệnh trần trong các thư mục của <code>PATH</code>, và <code>.</code> cố ý không nằm trong đó vì lý do bảo mật (chặn kẻ xấu thả file <code>ls</code> giả vào thư mục chung). Còn <code>cd</code> buộc phải là builtin vì một chương trình ngoài chạy thành tiến trình con thì không đổi được thư mục làm việc của shell cha.</li>
<li><strong>"Team vừa <code>rm</code> file log 40 GB, <code>du</code> báo 4 KB nhưng <code>df</code> vẫn báo đầy 98%. Chuyện gì đang xảy ra và xử lý thế nào?"</strong><br><em>Trả lời mẫu:</em> Một tiến trình đang chạy (như <code>nginx</code>) vẫn giữ mở file descriptor trỏ tới inode đó; dung lượng chỉ được giải phóng khi cả số liên kết lẫn số tiến trình mở cùng về 0. Dùng <code>lsof +L1</code> tìm PID đang giữ file <code>(deleted)</code> rồi reload/restart dịch vụ đó; lần sau làm rỗng bằng <code>: &gt; file.log</code> thay cho <code>rm</code>.</li>
<li><strong>"<code>mtime</code> khác <code>ctime</code> trong <code>stat</code> ở điểm nào? Có làm giả được không?"</strong><br><em>Trả lời mẫu:</em> <code>mtime</code> là lần sửa nội dung cuối cùng (có thể chỉnh tuỳ ý bằng <code>touch</code>), còn <code>ctime</code> là lần đổi siêu dữ liệu inode cuối cùng (quyền, chủ sở hữu, đổi tên) do kernel tự đóng dấu thời điểm hiện tại — <code>chmod</code> làm nhảy <code>ctime</code> mà giữ nguyên <code>mtime</code>. <code>touch</code> không đặt được <code>ctime</code> trực tiếp nên <code>ctime</code> khó làm giả hơn <code>mtime</code> nhiều (chỉ root chỉnh đồng hồ hệ thống hoặc ghi thẳng lên inode trên đĩa mới can thiệp được).</li>
</ol>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Working directory (thư mục làm việc)</span><span class="v">Thư mục shell đang đứng; mọi đường dẫn tương đối tính từ đây (xem bằng <code>pwd</code>).</span></div>
<div class="kv"><span class="k">Dotfile (file dấu chấm / file ẩn)</span><span class="v">File có tên bắt đầu bằng <code>.</code> (như <code>.env</code>); <code>ls</code> trơn giấu đi, <code>ls -A</code> hiện ra.</span></div>
<div class="kv"><span class="k">Shell builtin (lệnh dựng sẵn của shell)</span><span class="v">Lệnh nằm ngay trong shell (<code>cd</code>, <code>pwd</code>); tra bằng <code>help</code> chứ không phải <code>man</code>.</span></div>
<div class="kv"><span class="k">Absolute vs. relative path (đường dẫn tuyệt đối vs. tương đối)</span><span class="v">Bắt đầu bằng <code>/</code> (đứng đâu cũng như nhau — dùng trong script) so với tính từ <code>pwd</code> (tiện gõ tay).</span></div>
<div class="kv"><span class="k">FHS (Filesystem Hierarchy Standard — tiêu chuẩn cây thư mục)</span><span class="v">Quy ước vị trí trên Linux: <code>/etc</code> cấu hình, <code>/var</code> dữ liệu phình to, <code>/usr/local/bin</code> script tự viết, <code>/tmp</code> đồ tạm.</span></div>
<div class="kv"><span class="k">Magic number (chữ ký đầu file)</span><span class="v">Vài byte nhận dạng ở đầu file (như <code>1f 8b</code> của gzip) mà lệnh <code>file</code> đọc thay vì tin đuôi tên.</span></div>
<div class="kv"><span class="k">Inode (nút chỉ mục)</span><span class="v">Bản ghi của hệ thống file lưu siêu dữ liệu và vị trí dữ liệu; tên file chỉ là con trỏ trỏ tới nó.</span></div>
<div class="kv"><span class="k">mtime vs. ctime (thời gian sửa nội dung vs. đổi inode)</span><span class="v"><code>mtime</code> đổi khi sửa nội dung; <code>ctime</code> đổi khi sửa quyền/chủ/tên (<code>chmod</code> đẩy <code>ctime</code>, giữ nguyên <code>mtime</code>).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Đọc dấu nhắc trước khi gõ, bấm Tab để tự kiểm chứng đường dẫn có thật, dùng <code>ls -A</code> để không bỏ sót dotfile, và hỏi <code>type -a</code> trước khi mở <code>help</code> hay <code>man &lt;mục&gt;</code>.</li>
<li>Gõ tay dùng đường dẫn tương đối, nhưng trong script luôn dùng đường dẫn tuyệt đối bọc nháy kép (<code>dirname</code> + <code>realpath</code> + <code>"…"</code>), và dùng <code>./</code> hoặc <code>--</code> cho tên mở đầu bằng <code>-</code>.</li>
<li>Đặt file trên máy chủ theo luật FHS: <code>/etc</code> cho cấu hình, <code>/usr/local/bin</code> cho script tự viết, <code>/var</code> cho log và dữ liệu phình dần, <code>/tmp</code> chỉ cho đồ bỏ đi.</li>
<li>Đừng tin phần đuôi tên file — kiểm tra bằng <code>file</code> và <code>od</code>, đồng thời nhớ <code>ctime</code> do kernel tự đóng dấu khi inode đổi (<code>touch</code> không đặt được nên khó làm giả hơn <code>mtime</code>).</li>
<li>Chỗ trống chỉ quay về khi cả số liên kết lẫn số tiến trình mở file cùng về 0; ưu tiên <code>: &gt; file.log</code> thay vì <code>rm</code> trên log đang sống. Bước tiếp theo: <a href="/courses/linux-bash/learn?lessonSlug=lnx-2-1-tao-chep-chuyen-xoa">Chương 2 — Thao tác file, glob &amp; find</a>, hoặc đào sâu inode ở <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-9-1-inode">OS for Developers 9.1</a> và <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-2-4-dia-io">2.4 — Đầy đĩa &amp; lsof</a>.</li>
</ul>
<a class="link-card" href="https://www.gnu.org/software/bash/manual/bash.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GNU Bash Reference Manual</span><span class="lc-sub">Tài liệu gốc về các lệnh builtin (cd, pwd, type, help), khai triển dấu ~ và quy tắc bọc nháy của bash.</span></span>
</a>
<a class="link-card" href="https://man7.org/linux/man-pages/man7/hier.7.html" target="_blank" rel="noopener">
  <span class="lc-ico">🗂️</span>
  <span class="lc-body"><span class="lc-title">hier(7) — Mô tả toàn bộ cây thư mục Linux</span><span class="lc-sub">Trang man chính thức giải thích từng thư mục gốc FHS (/etc, /var, /usr/local, /proc, /tmp).</span></span>
</a>
<a class="link-card" href="https://man7.org/linux/man-pages/" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">Linux man-pages project (man7.org)</span><span class="lc-sub">Tra cứu trực tuyến mọi trang man chia theo mục — gồm hier(7), path_resolution(7) và crontab(5).</span></span>
</a>
</div>
`,
};
