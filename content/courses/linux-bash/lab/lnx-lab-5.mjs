/**
 * linux-bash — 🧪 Lab 5 — Process Forensics, Resource Triage, Signals & Background Jobs on LabFlow / 🧪 Lab 5 — Kiểm soát tiến trình, chẩn đoán tải/RAM, tín hiệu và chạy nền cho LabFlow
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-linux-bash/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (Claude/Gemini, soat/lnx-lab-5.v*.md). Ghép bằng ghep-lab.mjs 2026-12-07T14:07.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-linux-bash/chay/lnx-lab-5/. ĐÃ SỬA TAY 30/12/2026 theo lần chạy thật trên Ubuntu 26.04 — đừng ghép đè bằng ghep-lab.mjs.
 */
export default {
  title: "🧪 Lab 5 — Process Forensics, Resource Triage, Signals & Background Jobs on LabFlow|||🧪 Lab 5 — Kiểm soát tiến trình, chẩn đoán tải/RAM, tín hiệu và chạy nền cho LabFlow",
  slug: "lnx-lab-5",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Thực hành tổng hợp Chương 5 trên dự án LabFlow v2.1: đọc cây tiến trình/trạng thái S-T-Z và dọn xác sống qua tiến trình cha, chẩn đoán 4 cảnh báo tải/RAM/OOM 137 và thử nice/renice/ulimit -n, đo 128+N và diệt server Node đổi tên theo cổng, viết worker tắt êm bằng trap, sửa bẫy wait trần/nohup và gỡ 4 lỗi thực chiến trong script deploy hỏng.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Hands-on Lab · Processes, load/RAM triage, signals &amp; background jobs</span>
<h2>Controlling processes, triaging load/RAM alerts, and fixing signal &amp; job bugs on LabFlow</h2>
<p class="lead">Put every skill from Chapter 5 to work during a Friday-night production drill on LabFlow: inspect live process trees and reap a real zombie through its parent instead of hammering <code>kill -9</code>, triage four Ubuntu VPS health alerts (CPU-bound, disk I/O <code>wa</code>, OOM exit <code>137</code>, and hypervisor <code>st</code>) plus test <code>nice</code>/<code>renice</code> and <code>ulimit -n</code>, decode <code>128 + N</code> exit codes and stop a renamed Node.js server by port, build a graceful <code>trap</code> worker that cleans up locks and child processes, untangle the bare <code>wait</code> trap and <code>nohup</code> under <code>SIGHUP</code>, and repair four real process/signal bugs in a broken deploy runner.</p>

<h3>🎬 Scenario</h3>
<p>Right after your Chapter 4 permission hardening pass on your SWP391 project <strong>LabFlow</strong> (Express + TypeScript + Next.js + Prisma + PostgreSQL + Redis behind nginx on an Ubuntu 24.04 VPS), Friday night's staging load test triggered a chain of process and resource alerts:</p>
<blockquote><p>"One worker keeps leaving <code>&lt;defunct&gt;</code> zombies and a teammate tried <code>kill -9</code> on them ten times with zero effect. Four alert snapshots arrived from the VPS — someone panicked because <code>free</code> RAM dropped to 182 MiB while another service vanished silently with <code>Exited (137)</code> and a third threw <code>Too many open files</code>. Locally, Next.js renamed its process to <code>labflow-next (v2.1.0)</code> so <code>pkill -f</code> misses it and leaves the port stuck with <code>EADDRINUSE</code>. Finally, our new <code>scripts/deploy-runner-broken.sh</code> fails all four health checks: parallel builds report exit <code>127</code> even when they pass, the lock worker leaves <code>run/release.lock</code> behind on <code>SIGTERM</code>, the old server refuses to release port <code>20206</code>, and the background log-compaction job dies on <code>SIGHUP</code> while leaking stderr to the screen."</p></blockquote>
<p>Estimated time: <strong>60–90 minutes</strong>. Every live task runs safely inside an isolated folder <code>~/lab-lnx-5</code> using <strong>zero <code>sudo</code></strong>, zero <code>docker</code> commands, and localhost-only test ports (<code>20205</code>–<code>20206</code>) with automatic self-termination fuses.</p>
<p>This lab practises every lesson of Chapter 5: <a href="/courses/linux-bash/learn?lessonSlug=lnx-5-1-tien-trinh-la-gi">5.1 — What a process is and how to inspect it</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-5-2-top-tai-bo-nho">5.2 — Looking at a running system: top, load average &amp; memory</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-5-3-tin-hieu">5.3 — Signals: what Ctrl-C actually sends</a>, and <a href="/courses/linux-bash/learn?lessonSlug=lnx-5-4-job-chay-nen">5.4 — Jobs, backgrounding &amp; surviving terminal disconnect</a>.</p>

<div class="note-ct"><p><strong>Real incidents from cuongthai.com behind this lab:</strong> On <strong>cuongthai.com</strong> (Cloudflare → nginx → Docker Compose on a single 6 GB VPS), Chapter 5 concepts explain three real failures: (1) building Docker images directly on the 6 GB VPS in parallel was executed by the Linux OOM killer with <code>Exited (137)</code> (= <code>128 + 9</code>, <code>SIGKILL</code>), which is why image builds were moved to a 12-core / 31 GB home machine so the VPS only pulls images and swaps containers; (2) on <strong>06/07/2026</strong>, two racing deploys recreating the backend container caused <code>Exited (137)</code> plus orphan containers; and (3) an <code>Upstream stream ended without a terminal response event</code> error was nearly misdiagnosed as a broken AI model until checking what else was running concurrently on the machine showed a competing benchmark saturating load. For deeper OS internals and VPS shutdown handling, see <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-8-4-exit137">OS for Developers 8.4 (exit 137)</a> and <a href="/courses/deploy-vps/learn?lessonSlug=deploy-3-2-tat-tu-te">Deploying to a VPS 3.2 (graceful shutdown)</a>.</p></div>

<div class="callout ok"><p><strong>Five everyday mental models to keep in mind throughout this lab:</strong> (1) <strong>Process &amp; Zombie</strong>: a process is an employee on shift wearing badge number <code>PID</code> under supervisor <code>PPID</code>; a <em>zombie</em> (<code>Z</code>) has already finished work and clocked out, leaving only their timecard on the board until the supervisor signs it off (<code>wait()</code>) — firing the timecard with <code>kill -9</code> does nothing; you must call the supervisor. (2) <strong>Load average</strong>: the checkout queue length at a supermarket with <code>nproc</code> cashiers — load <code>4.0</code> on 4 cores means all 4 cashiers are busy with nobody waiting (100% healthy, NOT 400% overloaded!), while load <code>11.2</code> with idle CPU means customers are stuck waiting for the card terminal (<code>D</code> state / disk I/O). (3) <strong>RAM <code>buff/cache</code> vs <code>available</code></strong>: <code>buff/cache</code> is desk space temporarily holding open reference books — <code>free</code> looks near zero, but <code>available</code> is the desk space you can clear in one second for a new task. (4) <strong>Signals</strong>: walkie-talkie calls — <code>SIGTERM</code> says "please close the register and clock out", <code>SIGHUP</code> says "the phone line dropped / reload the menu", while <code>SIGKILL</code> yanks the building's main power breaker with zero cleanup. (5) <strong><code>&amp;</code> vs <code>nohup</code> vs <code>tmux</code> vs <code>systemd</code></strong>: <code>&amp;</code> frees your hands during your current shift, <code>nohup</code>/<code>disown</code> lets the work continue after you leave the room, <code>tmux</code> is a live desk you can walk away from and sit back down at later, and <code>systemd</code> (<a href="/courses/linux-bash/learn?lessonSlug=lnx-11-1-systemd-unit">Chapter 11</a>) is a 24/7 operations manager who restarts the service even after a power outage.</p></div>

<div class="callout warn"><p><strong>Security &amp; attacker lens:</strong> Three real attack/abuse patterns live inside Chapter 5's world: (1) <strong>process-name spoofing</strong> — malware or rogue miners overwrite <code>argv[0]</code> / <code>process.title</code> to look like <code>nginx</code> or <code>systemd</code> so naive <code>ps</code>/<code>pkill</code> misses them (caught by inspecting open ports with <code>lsof</code>/<code>ss</code> and reading the real binary symlink <code>/proc/PID/exe</code> on Linux); (2) <strong>deleted-but-open binaries or logs</strong> — attackers unlink their payload right after launch so <code>ls</code> shows nothing, yet <code>/proc/PID/fd/</code> and <code>/proc/PID/exe</code> still expose <code>(deleted)</code>; and (3) <strong>resource exhaustion (DoS)</strong> — a fork bomb fills the process table unless capped by <code>ulimit -u</code>, and leaked file descriptors crash an API with <code>EMFILE</code> (<code>Errno 24</code>) well before CPU or RAM runs out.</p></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Task 1</span><span class="lz-t">Tree &amp; zombie</span><span class="lz-d">Read <code>$$</code>/<code>$PPID</code>/PID 1, drive <code>S → T → S</code>, prove <code>kill -9</code> fails on a live zombie, reap via parent, audit <code>/proc</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 2</span><span class="lz-t">Load, RAM &amp; ulimit</span><span class="lz-d">Test <code>nice</code>/<code>renice</code>, trigger <code>Errno 24</code> in a subshell, and classify 4 Ubuntu VPS alerts with <code>awk</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 3</span><span class="lz-t">Signals &amp; port kill</span><span class="lz-d">Measure <code>128+N</code>, prove the script <code>SIGINT</code> trap, compare <code>pgrep -x</code> vs <code>-lf</code>, stop renamed Node on <code>20205</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 4</span><span class="lz-t">Graceful trap</span><span class="lz-d">Reproduce a stale lock without <code>trap</code>, then build <code>worker-graceful-todo.sh</code> to handle signals and clean up immediately.</span></div>
<div class="lz-step"><span class="lz-k">Task 5</span><span class="lz-t">wait &amp; nohup</span><span class="lz-d">Reproduce &amp; fix the bare <code>wait</code> trap (exit <code>127</code>), prove <code>&amp;</code> vs <code>nohup</code> on <code>SIGHUP</code>, practise <code>Ctrl-Z</code>/<code>tmux</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 6</span><span class="lz-t">Fix deploy runner</span><span class="lz-d">Diagnose &amp; fix 4 Chapter 5 bugs in <code>scripts/deploy-runner-broken.sh</code> (2 marked <code>TODO</code>, 2 unmarked) → 4/4 PASS.</span></div>
</div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 4 · Persistence &amp; sessions (5.4)</span><span class="lz-v">Job control (<code>Ctrl-Z</code>, <code>jobs</code>, <code>bg</code>, <code>fg</code>), parallel <code>$!</code> + per-PID <code>wait</code>, SIGHUP detachment (<code>nohup</code>, <code>disown -h</code>, <code>setsid</code>, <code>tmux</code>), <code>systemd</code> across reboots.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 · Signals &amp; shutdown (5.3)</span><span class="lz-v"><code>SIGTERM</code> → grace period → <code>SIGKILL</code> escalation, exit codes <code>128+N</code>, <code>trap</code> + <code>&amp; wait</code>, stopping renamed processes by port (<code>lsof</code>/<code>ss</code>).</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 · System resources (5.2)</span><span class="lz-v">Load average ÷ <code>nproc</code>, <code>%Cpu(s)</code> (<code>us</code>/<code>wa</code>/<code>st</code>), <code>nice</code>/<code>renice</code>, RAM <code>available</code> vs <code>free</code>, swap <code>si</code>/<code>so</code>, OOM killer (<code>137</code>), <code>ulimit -n</code> (<code>EMFILE</code>).</span></div>
<div class="lz-layer"><span class="lz-k">Layer 1 · Kernel process model (5.1)</span><span class="lz-v">PID/PPID tree rooted at PID 1, <code>fork → redirect → exec → wait</code>, states <code>R/S/D/T/Z</code>, reaping zombies, <code>/proc/PID/</code> on Linux.</span></div>
</div>

<h3>🎯 Goals and done-when</h3>
<p>After completing this lab, you can confidently say:</p>
<ul>
<li>I can trace any process's parent chain, distinguish <code>TIME</code> from <code>etime</code>, toggle <code>S</code>/<code>T</code> states, explain why <code>kill -9</code> cannot remove a <code>Z</code> zombie, and audit Linux <code>/proc/PID/status</code> and <code>(deleted)</code> open file descriptors.</li>
<li>I can classify a slow or crashed server in 30 seconds by reading load average against core count, <code>wa</code> and <code>st</code>, memory <code>available</code>, swap <code>si</code>/<code>so</code>, and <code>dmesg</code> OOM lines — and reproduce <code>nice</code>/<code>renice</code> limits and <code>Errno 24</code> (<code>ulimit -n</code>) safely.</li>
<li>I can decode any <code>128 + N</code> exit code via <code>kill -l</code>, avoid the non-interactive script <code>SIGINT</code> and <code>pkill -f</code> traps, and stop a renamed server cleanly by port using an escalation ladder instead of reaching for <code>kill -9</code> first.</li>
<li>I can write a graceful Bash worker with signal traps so lock files and child processes are cleaned up immediately on <code>SIGTERM</code>/<code>SIGINT</code> without stalling on long waits, while surviving <code>SIGHUP</code>.</li>
<li>I can wait for parallel background jobs per PID (avoiding the bare <code>wait</code> exit-<code>127</code> bug), redirect stdout+stderr before <code>&amp;</code>, keep jobs alive across <code>SIGHUP</code> with <code>nohup</code>/<code>disown -h</code>/<code>tmux</code>, and know when a real service belongs in <code>systemd</code>.</li>
</ul>
<div class="callout ok"><p><strong>Overall lab done-when:</strong></p>
<ul>
<li><strong>Task 1:</strong> You drove <code>sleep</code> through <code>S → T → S</code>, proved <code>kill -9</code> leaves the <code>Z</code>/<code>&lt;defunct&gt;</code> child untouched while terminating its parent lets PID 1 reap it, and extracted both <code>(deleted)</code> open log fds (PIDs <code>813</code> and <code>5012</code>) from <code>snapshots/proc-deleted-fds.txt</code>.</li>
<li><strong>Task 2:</strong> You raised niceness to <code>18</code> and observed <code>Permission denied</code> when trying to lower it to <code>10</code>, hit <code>[Errno 24] Too many open files</code> inside a <code>ulimit -n 20</code> subshell without altering the parent shell, and classified all 4 VPS alerts accurately (<code>CPU_BOUND</code>, <code>DISK_IO_BOTTLENECK</code>, <code>MEMORY_OOM_THRASHING</code>, <code>CPU_STEAL_HYPERVISOR</code>).</li>
<li><strong>Task 3:</strong> You measured <code>129/130/131/137/143</code> with <code>set -m</code>, proved background <code>sleep</code> ignores <code>kill -INT</code> without <code>set -m</code>, confirmed <code>pgrep</code> misses <code>fake-next</code> after <code>process.title</code> renaming, and stopped the server gracefully via port <code>20205</code> (exit <code>0</code>, port freed).</li>
<li><strong>Task 4:</strong> Your completed <code>scripts/worker-graceful-todo.sh</code> survives <code>SIGHUP</code>, exits <code>143</code> in under 2 seconds on <code>SIGTERM</code> (and <code>130</code> on foreground <code>Ctrl-C</code> / <code>SIGINT</code>), deletes <code>run/demo.lock</code>, and cleans up its <code>sleep 20</code> child.</li>
<li><strong>Task 5 &amp; Task 6:</strong> You fixed the bare <code>wait</code> trap so only <code>test-suite</code> reports exit <code>3</code>, proved <code>nohup</code> survives <code>SIGHUP</code> with stderr in <code>run/nohup-job.log</code> while plain <code>&amp;</code> dies with <code>129</code>, and repaired all 4 bugs in <code>scripts/deploy-runner-broken.sh</code> so it prints <code>PASS=4 FAIL=0</code> and exits <code>0</code>.</li>
</ul></div>

<h3>🧰 Setup</h3>
<p><strong>Platform compatibility:</strong> All 6 hands-on tasks run on both <strong>macOS</strong> (<code>/bin/bash</code> 3.2.57, BSD <code>ps</code>/<code>renice</code>/<code>pgrep</code>, <code>lsof</code>, Node 22+, Python 3) and <strong>Ubuntu / WSL2</strong> (checked on 26.04: <code>bash</code> 5.3, procps, <code>ss</code>, Node 22, Python 3; 24.04 ships <code>bash</code> 5.2). Watch six real OS differences handled explicitly in this lab: (1) <strong>PID 1 &amp; <code>/proc</code></strong>: Ubuntu runs <code>systemd</code> and exposes <code>/proc/PID/</code>, while macOS runs <code>/sbin/launchd</code> and has NO <code>/proc</code> (Task 1 audits Ubuntu <code>/proc</code> snapshots so it works everywhere); (2) <strong>CPU count</strong>: Ubuntu has <code>nproc</code> while macOS uses <code>sysctl -n hw.ncpu</code> — <code>bin/cpu-count.sh</code> handles both; (3) <strong><code>renice</code> flag trap</strong>: on Linux GNU <code>renice</code>, both <code>renice -n 18 -p PID</code> and <code>renice 18 -p PID</code> set priority TO 18, whereas on macOS BSD <code>renice</code>, <code>-n 18</code> is a <em>relative increment</em> (<code>+18</code>)! Using <code>renice 18 -p PID</code> (without <code>-n</code>) sets absolute priority <code>18</code> portably on both OSes; (4) <strong>signal numbers</strong>: <code>HUP=1, INT=2, QUIT=3, KILL=9, TERM=15</code> match everywhere, while <code>STOP/TSTP/CONT/USR1</code> have different numbers on Linux vs macOS — always pass signal <em>names</em> (<code>-TERM</code>, <code>-STOP</code>, <code>-CONT</code>); (5) <strong><code>pgrep</code> flags &amp; ancestors</strong>: Ubuntu <code>pgrep -af</code> shows full command lines and does NOT exclude parent shells (so <code>bash -c 'pkill -f "sleep 9999"'</code> kills itself with exit <code>143</code>!), whereas macOS BSD <code>pgrep -lf</code> lists command lines and excludes ancestors unless <code>-a</code> is added; and (6) <strong>Linux-only tools</strong> (<code>/proc</code>, <code>ps --forest</code>, <code>top -bn1</code>, <code>free -h</code>, <code>vmstat</code>, <code>ss</code>, <code>fuser -k</code>, <code>prlimit</code>, <code>dmesg</code>, <code>setsid</code>, <code>docker --init</code>) are covered via realistic snapshots in Tasks 1–2 plus a dedicated <strong>🐧 Linux only</strong> section at the end of Tasks. Every expected-output block of Tasks 1–6 below comes from a real run on <strong>Ubuntu 26.04 (WSL2), <code>bash</code> 5.3, Node 22, normal account, no <code>sudo</code></strong> — PIDs, uptime, load, and CPU core count will differ on your machine.</p>
<p>If your macOS terminal opens in <code>zsh</code> (prompt ends with <code>%</code>), switch to <code>bash</code> first before starting. Keep your workspace inside <code>~/lab-lnx-5</code>. Zero <code>sudo</code> is needed anywhere in Tasks 1–6.</p>

<p><strong>1. Verify required tools before building the lab.</strong> Make sure <code>bash</code>, <code>node</code>, <code>python3</code>, and <code>ss</code> (on macOS: <code>lsof</code>) are all installed. The command must print one path per tool; a tool with no path is missing. <code>node</code> is the one a fresh Ubuntu/WSL2 usually lacks. Without a port tool, an empty answer would look like a "free port", so the Task 6 deploy script also stops early when both are missing:</p>
<pre><code class="language-bash">command -v bash node python3 ss   # macOS: command -v bash node python3 lsof
# If something is missing on Ubuntu/WSL2, install it first:
# sudo apt-get update &amp;&amp; sudo apt-get install -y nodejs python3 iproute2 procps psmisc</code></pre>

<p><strong>2. Build the complete starter kit locally.</strong> Copy and run this single block — it creates <code>~/lab-lnx-5-setup</code> with all three starter scripts (<code>worker-graceful-todo.sh</code>, <code>deploy-runner-broken.sh</code>, <code>chuan-bi.sh</code>), builds <code>~/lab-lnx-5</code>, and enters it:</p>
<pre><code class="language-bash">mkdir -p ~/lab-lnx-5-setup &amp;&amp; cd ~/lab-lnx-5-setup

cat &gt; worker-graceful-todo.sh &lt;&lt;'WORKER_TODO_EOF'
#!/bin/bash
# Khung khoi dau cho Nhiem vu 4 — Lab Chuong 5 (worker tat em bang trap)
# Yeu cau:
#   - Tao file khoa run/demo.lock chua PID hien tai ($$)
#   - # TODO 1: bo qua SIGHUP de lenh reload/gac may khong cat ngang cong viec
#   - # TODO 2: bat SIGTERM (thoat ma 143) va SIGINT (thoat ma 130)
#   - # TODO 3: khi thoat theo BAT KY duong nao (EXIT), in thong bao don dep,
#               xoa run/demo.lock va dung tien trinh con sleep dang cho (neu con)
#   - # TODO 4: cho 20 giay theo cach de tin hieu ngat duoc NGAY LAP TUC
#               (khong bi treo den het 20 giay)

set -u

LOCK_FILE="run/demo.lock"

mkdir -p run
echo "$$" &gt; "$LOCK_FILE"
echo "worker started (pid=$$, lock=$LOCK_FILE)"

# TODO 1..4: hoan thien cac dong xu ly tin hieu, don dep va cho o ben duoi
sleep 20
echo "worker finished normally"
WORKER_TODO_EOF

cat &gt; deploy-runner-broken.sh &lt;&lt;'DEPLOY_BROKEN_EOF'
#!/bin/bash
# Script chay deploy BI HONG (co y) cho Nhiem vu 6 — Lab Chuong 5
# Chay tu thu muc goc cua lab (vd: bash scripts/deploy-runner-broken.sh)
# Co 4 loi that cua Chuong 5: 2 loi gan nhan TODO, 2 loi KHONG gan nhan de ban tu chan doan tu output!

set -u

SCRIPT_DIR="$(cd "$(dirname "$0")" &amp;&amp; pwd)"
LAB_DIR="$(cd "$SCRIPT_DIR/.." &amp;&amp; pwd)"
cd "$LAB_DIR" || exit 1

if ! command -v ss &gt;/dev/null 2&gt;&amp;1 &amp;&amp; ! command -v lsof &gt;/dev/null 2&gt;&amp;1; then
  echo "LOI: thieu ss (Ubuntu/WSL2: sudo apt-get install -y iproute2) hoac lsof (macOS co san)" &gt;&amp;2
  exit 1
fi

mkdir -p run
SRV_PID=""
MAINT_PID=""

# Don dep moi truong sau khi kiem tra de khong de sot tien trinh nen tren may nguoi hoc
cleanup_harness() {
  if [ -n "$SRV_PID" ] &amp;&amp; kill -0 "$SRV_PID" 2&gt;/dev/null; then
    kill -TERM "$SRV_PID" 2&gt;/dev/null || true
    wait "$SRV_PID" 2&gt;/dev/null || true
  fi
  if [ -n "$MAINT_PID" ] &amp;&amp; kill -0 "$MAINT_PID" 2&gt;/dev/null; then
    kill -TERM "$MAINT_PID" 2&gt;/dev/null || true
    wait "$MAINT_PID" 2&gt;/dev/null || true
  fi
}
trap cleanup_harness EXIT

PASS_COUNT=0
FAIL_COUNT=0

echo "=== Bat dau kiem tra deploy LabFlow v2.1 ==="

# ------------------------------------------------------------------
# PHAN 1: Chay 3 buoc kiem tra truoc deploy song song
# TODO 1: ca 3 buoc deu thanh cong (exit 0) nhung script van bao failed=2
#         kem loi "wait: pid ... is not a child of this shell"
# ------------------------------------------------------------------
( sleep 0.2; echo "  [build] api-build ok" ) &amp;
p1=$!
( sleep 0.3; echo "  [build] web-build ok" ) &amp;
p2=$!
( sleep 0.1; echo "  [build] migrate-check ok" ) &amp;
p3=$!

wait
build_fail=0
for p in "$p1" "$p2" "$p3"; do
  if ! wait "$p"; then
    build_fail=$((build_fail + 1))
  fi
done
if [ "$build_fail" -eq 0 ]; then
  echo "CHECK 1 [parallel-wait]: PASS (failed=0)"
  PASS_COUNT=$((PASS_COUNT + 1))
else
  echo "CHECK 1 [parallel-wait]: FAIL (failed=$build_fail)"
  FAIL_COUNT=$((FAIL_COUNT + 1))
fi

# ------------------------------------------------------------------
# PHAN 2: Worker giu khoa release can tat em khi nhan SIGTERM
# TODO 2: khi gui SIGTERM, worker khong don run/release.lock
#         (hoac khong phan hoi ngay vi bi chan trong lenh sleep tien canh)
# ------------------------------------------------------------------
rm -f run/release.lock
bash -c '
  touch run/release.lock
  sleep 15
  echo "done"
' &amp;
wp=$!
sleep 0.2
kill -TERM "$wp" 2&gt;/dev/null || true
sleep 0.3
if kill -0 "$wp" 2&gt;/dev/null; then
  kill -KILL "$wp" 2&gt;/dev/null || true
  wait "$wp" 2&gt;/dev/null || true
  echo "CHECK 2 [graceful-lock]: FAIL (worker did not stop cleanly)"
  FAIL_COUNT=$((FAIL_COUNT + 1))
elif [ -f run/release.lock ]; then
  wait "$wp" 2&gt;/dev/null || true
  echo "CHECK 2 [graceful-lock]: FAIL (run/release.lock was left behind)"
  FAIL_COUNT=$((FAIL_COUNT + 1))
else
  wait "$wp" 2&gt;/dev/null || true
  echo "CHECK 2 [graceful-lock]: PASS (worker stopped cleanly and removed run/release.lock)"
  PASS_COUNT=$((PASS_COUNT + 1))
fi
rm -f run/release.lock

# ------------------------------------------------------------------
# PHAN 3: Dung server cu dang giu cong 20206 truoc khi bat ban moi
# (Khong gan nhan TODO — doc output de tu chan doan)
# ------------------------------------------------------------------
node bin/fake-next.js 20206 &gt; run/next-20206.log 2&gt;&amp;1 &amp;
SRV_PID=$!
tries=0
while [ "$tries" -lt 20 ]; do
  if [ -n "$(bash bin/port-pid.sh 20206)" ]; then
    break
  fi
  sleep 0.1
  tries=$((tries + 1))
done

pkill -f "fake-next" 2&gt;/dev/null || true
sleep 0.3

if [ -z "$(bash bin/port-pid.sh 20206)" ]; then
  echo "CHECK 3 [stop-by-port]: PASS (port 20206 freed gracefully)"
  PASS_COUNT=$((PASS_COUNT + 1))
else
  echo "CHECK 3 [stop-by-port]: FAIL (port 20206 still occupied)"
  FAIL_COUNT=$((FAIL_COUNT + 1))
fi

# ------------------------------------------------------------------
# PHAN 4: Chay job nen don log phai song sot qua SIGHUP va ghi du stdout+stderr
# (Khong gan nhan TODO — doc output de tu chan doan)
# ------------------------------------------------------------------
rm -f run/maint.log
python3 bin/run-hup-default.py bash bin/maint-job.sh &gt; run/maint.log &amp; 2&gt;&amp;1
MAINT_PID=$!
sleep 0.3
kill -HUP "$MAINT_PID" 2&gt;/dev/null || true
sleep 0.3

alive="no"
if kill -0 "$MAINT_PID" 2&gt;/dev/null; then
  alive="yes"
fi
stderr_in_log="no"
if grep -q '&#92;[stderr&#92;] compaction progress' run/maint.log 2&gt;/dev/null; then
  stderr_in_log="yes"
fi
redir_before_bg="no"
if grep -v '^[[:space:]]*#' "$0" | grep -Eq 'bin/maint-job&#92;.sh.*(&gt;[[:space:]]*"?run/maint&#92;.log"?[[:space:]]+2&gt;&amp;1|&amp;&gt;[[:space:]]*"?run/maint&#92;.log"?)[[:space:]]*&amp;'; then
  redir_before_bg="yes"
fi

if [ "$alive" = "yes" ] &amp;&amp; [ "$stderr_in_log" = "yes" ] &amp;&amp; [ "$redir_before_bg" = "yes" ]; then
  echo "CHECK 4 [detached-log]: PASS (alive=$alive stderr_in_log=$stderr_in_log redir_before_bg=$redir_before_bg)"
  PASS_COUNT=$((PASS_COUNT + 1))
else
  echo "CHECK 4 [detached-log]: FAIL (alive=$alive stderr_in_log=$stderr_in_log redir_before_bg=$redir_before_bg)"
  FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo "=== Tong ket: PASS=$PASS_COUNT FAIL=$FAIL_COUNT ==="
[ "$FAIL_COUNT" -eq 0 ]
DEPLOY_BROKEN_EOF

cat &gt; chuan-bi.sh &lt;&lt;'CHUAN_BI_EOF'
#!/bin/bash
# Dung moi truong thu hanh co lap cho Lab Chuong 5 (macOS bash 3.2 &amp; Ubuntu bash 5)
# Cach dung: bash chuan-bi.sh [thu-muc-dich]
# Mac dinh: tao thu muc ./lab ngay canh script nay (tren may hoc ban co the truyen ~/lab-lnx-5).

set -eu
umask 022

SCRIPT_DIR="$(cd "$(dirname "$0")" &amp;&amp; pwd)"
LAB_DIR="&#36;{1:-$SCRIPT_DIR/lab}"

# Rao an toan: chi xoa thu muc dich neu ten ket thuc bang lab hoac lab-lnx-5
case "$LAB_DIR" in
  */lab|*/lab-lnx-5|lab|lab-lnx-5) ;;
  *)
    echo "LOI: thu muc dich phai ket thuc bang 'lab' hoac 'lab-lnx-5' (nhan duoc: $LAB_DIR)" &gt;&amp;2
    exit 1
    ;;
esac

if [ -d "$LAB_DIR" ]; then
  rm -rf "&#36;{LAB_DIR:?}"
fi

mkdir -p &#92;
  "$LAB_DIR/bin" &#92;
  "$LAB_DIR/scripts" &#92;
  "$LAB_DIR/run" &#92;
  "$LAB_DIR/snapshots/vps-alerts"

# --- 1. Cong cu ho tro chay song cho Nhien vu 1..6 ---

cat &gt; "$LAB_DIR/bin/spawn-zombie.py" &lt;&lt;'EOF'
#!/usr/bin/env python3
"""Tao 1 tien trinh con thoat som nhung cha khong wait() trong 60 giay -&gt; tao xac song (Z)."""
import os
import subprocess
import sys
import time

child = subprocess.Popen(["/bin/sleep", "0.1"])
print(f"parent_pid={os.getpid()}", flush=True)
print(f"child_pid={child.pid}", flush=True)
try:
    time.sleep(60)
finally:
    try:
        child.wait(timeout=1)
    except Exception:
        pass
EOF

cat &gt; "$LAB_DIR/bin/hit-nofile.py" &lt;&lt;'EOF'
#!/usr/bin/env python3
"""Mo file lien tuc cho den khi cham tran ulimit -n -&gt; in Errno 24 (EMFILE)."""
files = []
try:
    for _ in range(200):
        files.append(open("/dev/null", "rb"))
    print(f"opened={len(files)} error=NONE")
except OSError as exc:
    print(f"opened={len(files)} error={type(exc).__name__}: {exc}")
finally:
    for fh in files:
        try:
            fh.close()
        except Exception:
            pass
EOF

cat &gt; "$LAB_DIR/bin/fake-next.js" &lt;&lt;'EOF'
// Server HTTP gia lap Next.js doi ten tien trinh (process.title) — chi nghe 127.0.0.1
const http = require("node:http");

const port = Number(process.argv[2] || 20205);
process.title = "labflow-next (v2.1.0)";

const server = http.createServer((req, res) =&gt; {
  res.writeHead(200, { "content-type": "text/plain" });
  res.end("LabFlow Next.js v2.1.0 ok&#92;n");
});

const shutdown = (sig) =&gt; {
  console.log(&#96;graceful: &#36;{sig} received, closing LabFlow server on &#36;{port}&#96;);
  server.close(() =&gt; process.exit(0));
};

process.on("SIGTERM", () =&gt; shutdown("SIGTERM"));
process.on("SIGINT", () =&gt; shutdown("SIGINT"));

server.listen(port, "127.0.0.1", () =&gt; {
  console.log(&#96;listening:127.0.0.1:&#36;{port}&#96;);
});

// Cau chi an toan: tu thoat sau 20 giay de khong bao gio treo tren may nguoi hoc
setTimeout(() =&gt; process.exit(0), 20000);
EOF

cat &gt; "$LAB_DIR/bin/worker-nontrap.sh" &lt;&lt;'EOF'
#!/bin/bash
# Worker khong co trap — khi bi kill -TERM se de sot run/demo.lock
mkdir -p run
echo "$$" &gt; run/demo.lock
echo "worker-nontrap started (lock=run/demo.lock)"
sleep 20 &amp;
wait
EOF

cat &gt; "$LAB_DIR/bin/parallel-bare-wait.sh" &lt;&lt;'EOF'
#!/bin/bash
# Minh hoa bay wait tran (Bai 5.4): wait tran tra 0 va quen cac PID truoc do
( sleep 0.2; echo "build-api ok" ) &amp;
p1=$!
( sleep 0.3; echo "build-web ok" ) &amp;
p2=$!
( sleep 0.1; echo "test-suite failed"; exit 3 ) &amp;
p3=$!

wait
echo "bare wait exit=$?"

failed=0
for p in "$p1" "$p2" "$p3"; do
  wait "$p"
  rc=$?
  if [ "$rc" -ne 0 ]; then
    echo "job pid=$p failed with rc=$rc"
    failed=1
  fi
done
echo "summary_failed=$failed"
EOF

cat &gt; "$LAB_DIR/bin/maint-job.sh" &lt;&lt;'EOF'
#!/bin/bash
# Job don log gia lap: in ra ca stdout va stderr, tu thoat sau 8 giay
echo "[stdout] compaction started"
echo "[stderr] compaction progress: 42%" &gt;&amp;2
sleep 8
echo "[stdout] compaction done"
EOF

cat &gt; "$LAB_DIR/bin/run-hup-default.py" &lt;&lt;'EOF'
#!/usr/bin/env python3
"""Dat lai SIGHUP ve mac dinh (SIG_DFL) truoc khi exec — giong terminal tuong tac."""
import os
import signal
import sys

if len(sys.argv) &lt; 2:
    sys.exit(2)
signal.signal(signal.SIGHUP, signal.SIG_DFL)
os.execvp(sys.argv[1], sys.argv[1:])
EOF

cat &gt; "$LAB_DIR/bin/port-pid.sh" &lt;&lt;'EOF'
#!/bin/bash
# In PID dang nghe (LISTEN) tren cong TCP $1; khong in gi neu cong trong.
# Linux hoi ss, macOS hoi lsof: lsof 4.99 tren Ubuntu 26.04 bo sot tien trinh
# doi ten co dau "(" bi cat cut, vd "next-server (v1".
if command -v ss &gt;/dev/null 2&gt;&amp;1; then
  ss -ltnpH "sport = :$1" | grep -o 'pid=[0-9]*' | cut -d= -f2 | sort -u
else
  lsof -tiTCP:"$1" -sTCP:LISTEN 2&gt;/dev/null | sort -u
fi
EOF

cat &gt; "$LAB_DIR/bin/cpu-count.sh" &lt;&lt;'EOF'
#!/bin/bash
# In so nhan CPU di dong tren ca Ubuntu/WSL2 (nproc) va macOS (sysctl)
if command -v nproc &gt;/dev/null 2&gt;&amp;1; then
  nproc
else
  sysctl -n hw.ncpu
fi
EOF

chmod +x &#92;
  "$LAB_DIR/bin/spawn-zombie.py" &#92;
  "$LAB_DIR/bin/hit-nofile.py" &#92;
  "$LAB_DIR/bin/worker-nontrap.sh" &#92;
  "$LAB_DIR/bin/parallel-bare-wait.sh" &#92;
  "$LAB_DIR/bin/maint-job.sh" &#92;
  "$LAB_DIR/bin/run-hup-default.py" &#92;
  "$LAB_DIR/bin/port-pid.sh" &#92;
  "$LAB_DIR/bin/cpu-count.sh"

# --- 2. Anh chup /proc va 4 canh bao VPS Ubuntu 24.04 (kich ban minh hoa LabFlow) ---

cat &gt; "$LAB_DIR/snapshots/proc-812-status.txt" &lt;&lt;'EOF'
Name:	nginx
Umask:	0022
State:	S (sleeping)
Tgid:	812
Pid:	812
PPid:	1
Uid:	0	0	0	0
VmSize:	141240 kB
VmRSS:	34120 kB
Threads:	1
SigBlk:	0000000000000000
SigIgn:	0000000000001000
SigCgt:	0000000180014a03
EOF

cat &gt; "$LAB_DIR/snapshots/proc-deleted-fds.txt" &lt;&lt;'EOF'
lrwx------ 1 root     root     64 Dec 06 23:05 /proc/812/fd/6 -&gt; /var/log/nginx/error.log
lrwx------ 1 www-data www-data 64 Dec 06 23:10 /proc/813/fd/7 -&gt; /var/log/nginx/labflow-access.log (deleted)
lrwx------ 1 postgres postgres 64 Dec 06 23:10 /proc/901/fd/9 -&gt; /var/lib/postgresql/16/main/pg_wal/0000000100000002000000A1
lrwx------ 1 deploy   deploy   64 Dec 06 23:12 /proc/5012/fd/12 -&gt; /var/log/labflow/api-20261206.log (deleted)
lrwx------ 1 deploy   deploy   64 Dec 06 23:12 /proc/5012/fd/21 -&gt; socket:[98412]
EOF

cat &gt; "$LAB_DIR/snapshots/vps-alerts/alert-a-cpu.txt" &lt;&lt;'EOF'
# Alert A — LabFlow VPS (Ubuntu 24.04, 4 vCPU, 8 GiB RAM)
nproc: 4
uptime: 21:14:02 up 18 days, 4:10, 1 user, load average: 9.40, 8.80, 6.10
%Cpu(s): 88.2 us, 4.1 sy, 0.0 ni, 7.2 id, 0.3 wa, 0.0 hi, 0.2 si, 0.0 st
Mem: total=7.8Gi used=2.6Gi free=320Mi buff_cache=4.9Gi available=4.9Gi
Swap: total=2.0Gi used=120Mi free=1.9Gi
vmstat_line2: r=9 b=0 si=0 so=0 us=88 sy=4 id=7 wa=0 st=0
state_D_count: 0
dmesg_oom: none
EOF

cat &gt; "$LAB_DIR/snapshots/vps-alerts/alert-b-io.txt" &lt;&lt;'EOF'
# Alert B — LabFlow VPS (Ubuntu 24.04, 4 vCPU, 8 GiB RAM)
nproc: 4
uptime: 22:05:19 up 18 days, 5:01, 1 user, load average: 11.20, 10.50, 8.90
%Cpu(s): 3.1 us, 1.5 sy, 0.0 ni, 52.4 id, 42.8 wa, 0.0 hi, 0.2 si, 0.0 st
Mem: total=7.8Gi used=3.1Gi free=410Mi buff_cache=4.3Gi available=4.2Gi
Swap: total=2.0Gi used=210Mi free=1.8Gi
vmstat_line2: r=1 b=6 si=0 so=0 us=3 sy=2 id=52 wa=43 st=0
state_D_count: 6
dmesg_oom: none
EOF

cat &gt; "$LAB_DIR/snapshots/vps-alerts/alert-c-mem.txt" &lt;&lt;'EOF'
# Alert C — LabFlow VPS (Ubuntu 24.04, 4 vCPU, 8 GiB RAM)
nproc: 4
uptime: 03:14:55 up 18 days, 10:11, 1 user, load average: 4.80, 3.90, 2.10
%Cpu(s): 12.4 us, 8.1 sy, 0.0 ni, 41.2 id, 38.0 wa, 0.0 hi, 0.3 si, 0.0 st
Mem: total=7.8Gi used=7.5Gi free=64Mi buff_cache=240Mi available=110Mi
Swap: total=2.0Gi used=1.8Gi free=200Mi
vmstat_line2: r=2 b=3 si=380 so=620 us=12 sy=8 id=41 wa=38 st=0
state_D_count: 3
dmesg_oom: [Fri Dec 06 03:14:52 2026] Out of memory: Killed process 5012 (node) total-vm:4210488kB, anon-rss:3841204kB
EOF

cat &gt; "$LAB_DIR/snapshots/vps-alerts/alert-d-steal.txt" &lt;&lt;'EOF'
# Alert D — LabFlow VPS (Ubuntu 24.04, 4 vCPU, 8 GiB RAM)
nproc: 4
uptime: 14:32:10 up 18 days, 21:28, 1 user, load average: 3.60, 3.50, 3.40
%Cpu(s): 14.0 us, 1.3 sy, 0.0 ni, 54.0 id, 0.4 wa, 0.0 hi, 0.1 si, 30.2 st
Mem: total=7.8Gi used=2.1Gi free=182Mi buff_cache=5.5Gi available=5.4Gi
Swap: total=2.0Gi used=0B free=2.0Gi
vmstat_line2: r=2 b=0 si=0 so=0 us=14 sy=1 id=54 wa=0 st=30
state_D_count: 0
dmesg_oom: none
EOF

# --- 3. Chep cac script khung co TODO va script hong vao lab/scripts/ ---

cp "$SCRIPT_DIR/worker-graceful-todo.sh" "$LAB_DIR/scripts/worker-graceful-todo.sh"
cp "$SCRIPT_DIR/deploy-runner-broken.sh" "$LAB_DIR/scripts/deploy-runner-broken.sh"
chmod +x "$LAB_DIR/scripts/worker-graceful-todo.sh" "$LAB_DIR/scripts/deploy-runner-broken.sh"

echo "Da dung xong thu muc lab tai: $LAB_DIR"
ls -la "$LAB_DIR"
CHUAN_BI_EOF

chmod +x chuan-bi.sh worker-graceful-todo.sh deploy-runner-broken.sh
bash chuan-bi.sh ~/lab-lnx-5
cd ~/lab-lnx-5</code></pre>

<p><strong>3. Workspace tree created inside <code>~/lab-lnx-5</code>:</strong></p>
<pre><code class="language-text">~/lab-lnx-5/
├── bin/
│   ├── cpu-count.sh           # portable nproc (Linux) / sysctl -n hw.ncpu (macOS)
│   ├── fake-next.js           # Node HTTP server renaming process.title on 127.0.0.1:&lt;port&gt;
│   ├── hit-nofile.py          # opens /dev/null until EMFILE (Errno 24)
│   ├── maint-job.sh           # writes stdout + stderr and sleeps 8s
│   ├── parallel-bare-wait.sh  # reproduces the Lesson 5.4 bare wait trap
│   ├── port-pid.sh            # PID listening on a port: ss (Linux) / lsof (macOS)
│   ├── run-hup-default.py     # resets SIGHUP to SIG_DFL before exec (matches interactive SSH)
│   ├── spawn-zombie.py        # spawns a short child without wait() for 60s -&gt; live Z process
│   └── worker-nontrap.sh      # worker without trap -&gt; leaves stale run/demo.lock
├── run/                       # runtime lock &amp; log files created during the lab
├── scripts/
│   ├── deploy-runner-broken.sh   # Task 6: 4 real Chapter 5 bugs (2 TODO, 2 unmarked)
│   └── worker-graceful-todo.sh   # Task 4: starter template with TODO 1..4
└── snapshots/
    ├── proc-812-status.txt    # Ubuntu /proc/812/status sample (nginx)
    ├── proc-deleted-fds.txt   # Ubuntu ls -l /proc/*/fd/* sample with (deleted) logs
    └── vps-alerts/
        ├── alert-a-cpu.txt    # 4 LabFlow VPS incident snapshots for Task 2
        ├── alert-b-io.txt
        ├── alert-c-mem.txt
        └── alert-d-steal.txt</code></pre>

<h3>🛠 Tasks</h3>

<h4>Task 1 — Process tree, states (S / T / Z), reaping a live zombie &amp; /proc audit</h4>
<p><strong>Why this step:</strong> Before stopping or tuning anything on a server, you must read its live state accurately (<a href="/courses/linux-bash/learn?lessonSlug=lnx-5-1-tien-trinh-la-gi">Lesson 5.1</a>). In particular, confusing <code>TIME</code> (CPU seconds) with <code>etime</code> (wall-clock age) causes false alarms, and trying to <code>kill -9</code> a zombie wastes incident minutes because a zombie is already dead — only its parent (or PID 1 after the parent dies) can reap it.</p>
<p><strong>What to do:</strong> Run inside <code>~/lab-lnx-5</code>:</p>
<ol>
<li>Print your shell's <code>PID</code>, <code>PPID</code>, and <code>COMM</code>, plus PID 1.</li>
<li>Start <code>sleep 15 &amp;</code>, compare <code>TIME</code> vs <code>ELAPSED</code> (<code>etime</code>), freeze it with <code>kill -STOP</code> (state becomes <code>T</code>), resume it with <code>kill -CONT</code> (returns to <code>S</code>), then stop it with <code>kill -TERM</code>.</li>
<li>Launch <code>bin/spawn-zombie.py</code> (it holds the zombie alive for 60 seconds so you can type line-by-line or paste the whole block), capture <code>parent_pid</code> and <code>child_pid</code>, inspect the zombie (<code>Z</code> / <code>&lt;defunct&gt;</code>), prove <code>kill -9 "$z_child"</code> leaves the <code>Z</code> row intact, query its parent with <code>ps -o ppid= -p "$z_child"</code>, stop the parent with <code>kill -TERM</code>, and verify with <code>ps -p "$z_child"</code> that PID 1 reaped the zombie immediately.</li>
<li>Audit the two Ubuntu <code>/proc</code> snapshots (<code>snapshots/proc-812-status.txt</code> and <code>snapshots/proc-deleted-fds.txt</code>) to inspect <code>VmRSS</code>, signal masks (<code>SigIgn</code>/<code>SigCgt</code>), and find which two PIDs hold <code>(deleted)</code> log files open (tying back to <a href="/courses/linux-bash/learn?lessonSlug=lnx-1-4-nhin-ky-mot-file">Lesson 1.4</a>).</li>
</ol>
<pre><code class="language-bash">echo "=== 1A: PID, PPID &amp; PID 1 ==="
ps -o pid,ppid,comm -p "$$"
ps -o pid,comm -p 1

echo "=== 1B: S -&gt; T -&gt; S and TIME vs etime ==="
sleep 15 &amp;
sp=$!
sleep 0.1
ps -o pid,ppid,stat,time,etime,comm -p "$sp"
kill -STOP "$sp"
sleep 0.1
ps -o pid,stat,comm -p "$sp"
kill -CONT "$sp"
sleep 0.1
ps -o pid,stat,comm -p "$sp"
kill -TERM "$sp" 2&gt;/dev/null || true
wait "$sp" 2&gt;/dev/null || true

echo "=== 1C: Live zombie (Z), kill -9 fails, reap via parent ==="
rm -f run/zombie.info
python3 bin/spawn-zombie.py &gt; run/zombie.info &amp;
wait_i=0
while [ "$wait_i" -lt 20 ]; do
  if [ "$(wc -l &lt; run/zombie.info)" -ge 2 ]; then
    break
  fi
  sleep 0.1
  wait_i=$((wait_i + 1))
done
sleep 0.3

z_parent="$(awk -F= '/^parent_pid=/{print $2}' run/zombie.info)"
z_child="$(awk -F= '/^child_pid=/{print $2}' run/zombie.info)"

echo "--- Before kill -9 ---"
ps -o pid,ppid,stat,comm -p "$z_child"

kill -9 "$z_child" 2&gt;/dev/null || true
sleep 0.2
echo "--- After kill -9 (still Z!) ---"
ps -o pid,ppid,stat,comm -p "$z_child"

real_ppid="$(ps -o ppid= -p "$z_child" | tr -d ' ')"
echo "zombie parent: ppid=$real_ppid (matches parent_pid=$z_parent)"

kill -TERM "$real_ppid" 2&gt;/dev/null || true
wait "$z_parent" 2&gt;/dev/null || true
sleep 0.2
ps -p "$z_child" &gt;/dev/null 2&gt;&amp;1 || echo "zombie reaped"

echo "=== 1D: Audit Ubuntu /proc snapshots ==="
grep -E '^(Name|State|Pid|PPid|VmRSS|SigIgn|SigCgt):' snapshots/proc-812-status.txt
echo "--- Deleted files still held open ---"
grep '(deleted)' snapshots/proc-deleted-fds.txt | awk '{print $3, $9, $11}'</code></pre>
<p><strong>Expected output</strong> (real run on Ubuntu 26.04 — your PIDs will differ. Typed directly in a terminal, <code>STAT</code> may carry a trailing <code>+</code>, which only means "foreground group". On macOS, PID 1 is <code>/sbin/launchd</code> and a zombie is listed as <code>&lt;defunct&gt;</code>):</p>
<div class="out">=== 1A: PID, PPID &amp; PID 1 ===
    PID    PPID COMMAND
  45396   45395 bash
    PID COMMAND
      1 systemd
=== 1B: S -&gt; T -&gt; S and TIME vs etime ===
    PID    PPID STAT     TIME     ELAPSED COMMAND
  45428   45396 S    00:00:00       00:00 sleep
    PID STAT COMMAND
  45428 T    sleep
    PID STAT COMMAND
  45428 S    sleep
=== 1C: Live zombie (Z), kill -9 fails, reap via parent ===
--- Before kill -9 ---
    PID    PPID STAT COMMAND
  45440   45436 Z    sleep
--- After kill -9 (still Z!) ---
    PID    PPID STAT COMMAND
  45440   45436 Z    sleep
zombie parent: ppid=45436 (matches parent_pid=45436)
zombie reaped
=== 1D: Audit Ubuntu /proc snapshots ===
Name:	nginx
State:	S (sleeping)
Pid:	812
PPid:	1
VmRSS:	34120 kB
SigIgn:	0000000000001000
SigCgt:	0000000180014a03
--- Deleted files still held open ---
www-data /proc/813/fd/7 /var/log/nginx/labflow-access.log
deploy /proc/5012/fd/12 /var/log/labflow/api-20261206.log</div>
<p><strong>Done when:</strong> <code>ps</code> shows <code>sleep</code> transitioning <code>S → T → S</code>; after <code>kill -9 "$z_child"</code> the child still appears with state <code>Z</code> (<code>&lt;defunct&gt;</code>); after stopping its parent via <code>ps -o ppid=</code>, the zombie disappears from the process table; and your <code>grep '(deleted)'</code> output flags both <code>/proc/813/fd/7</code> (<code>www-data</code>) and <code>/proc/5012/fd/12</code> (<code>deploy</code>).</p>

<h4>Task 2 — System triage: load average, nice/renice, ulimit -n &amp; 4 VPS alerts</h4>
<p><strong>Why this step:</strong> The two numbers most often misread on a Linux server are <em>load average</em> and <em>free memory</em> (<a href="/courses/linux-bash/learn?lessonSlug=lnx-5-2-top-tai-bo-nho">Lesson 5.2</a>). Reading them together with <code>nproc</code>, <code>wa</code>, <code>st</code>, <code>si/so</code>, and <code>dmesg</code> separates four completely different incidents in 30 seconds.</p>
<p><strong>What to do:</strong></p>
<ol>
<li>Check your local CPU count (<code>bash bin/cpu-count.sh</code>) and <code>uptime</code> — remember to always divide load average by core count and read the 1m → 5m → 15m trend.</li>
<li>Start a polite background job with <code>nice -n 10 sleep 15 &amp;</code>, confirm its elevated <code>NI</code> and the <code>N</code> flag in <code>STAT</code>, raise its niceness further with <code>renice 18 -p "$np"</code>, then try lowering it back to <code>10</code> (non-root gets <code>Permission denied</code>). Clean up the <code>sleep</code>.</li>
<li>Inside a subshell <code>( ulimit -n 20; python3 bin/hit-nofile.py )</code>, reproduce <code>[Errno 24] Too many open files</code> (<code>EMFILE</code>) and prove the parent shell's <code>ulimit -n</code> stayed untouched.</li>
<li>Run an <code>awk</code> triage pass over all four Ubuntu VPS incident snapshots in <code>snapshots/vps-alerts/alert-*.txt</code> (illustrative LabFlow scenario snapshots) and classify each one into <code>CPU_BOUND</code>, <code>DISK_IO_BOTTLENECK</code>, <code>MEMORY_OOM_THRASHING</code>, or <code>CPU_STEAL_HYPERVISOR</code>. Notice why Alert D is NOT a memory outage even though <code>free=182Mi</code>!</li>
</ol>
<pre><code class="language-bash">echo "=== 2A: CPU cores &amp; local uptime ==="
echo "CPU cores: $(bash bin/cpu-count.sh)"
uptime

echo "=== 2B: nice &amp; renice (raising NI works, lowering NI is denied) ==="
nice -n 10 sleep 15 &amp;
np=$!
sleep 0.1
echo "--- After nice -n 10 ---"
ps -o pid,ni,stat,comm -p "$np"

renice 18 -p "$np" &gt;/dev/null 2&gt;&amp;1 || true
echo "--- After renice 18 ---"
ps -o pid,ni,stat,comm -p "$np"

echo "--- Attempt renice 10 (non-root -&gt; denied) ---"
renice 10 -p "$np" 2&gt;&amp;1 || true
kill -TERM "$np" 2&gt;/dev/null || true
wait "$np" 2&gt;/dev/null || true

echo "=== 2C: Hit ulimit -n inside subshell (parent unchanged) ==="
parent_before="$(ulimit -n)"
(
  ulimit -n 20
  echo "subshell ulimit -n = $(ulimit -n)"
  python3 bin/hit-nofile.py
)
echo "parent ulimit -n unchanged: before=$parent_before after=$(ulimit -n)"

echo "=== 2D: Classify 4 Ubuntu VPS alert snapshots ==="
for f in snapshots/vps-alerts/alert-*.txt; do
  awk '
    /^nproc:/         { cores=$2 }
    /^uptime:/        { sub(/^.*load average: /, ""); split($0, a, ","); load1=a[1]+0 }
    /^%Cpu&#92;(s&#92;):/     { for (i=1; i&lt;=NF; i++) { if ($i=="us,") us=$(i-1)+0; if ($i=="wa,") wa=$(i-1)+0; if ($i=="st") st=$(i-1)+0 } }
    /^Mem:/           { for (i=1; i&lt;=NF; i++) { if ($i ~ /^free=/) { free_m=$i; sub(/^free=/, "", free_m) } if ($i ~ /^available=/) { avail=$i; sub(/^available=/, "", avail) } } }
    /^vmstat_line2:/  { for (i=1; i&lt;=NF; i++) { if ($i ~ /^si=/) { si=$i; sub(/^si=/, "", si); si+=0 } if ($i ~ /^so=/) { so=$i; sub(/^so=/, "", so); so+=0 } } }
    /^state_D_count:/ { dcnt=$2+0 }
    /^dmesg_oom:/     { oom=($2 != "none" ? "YES" : "NO") }
    END {
      verdict="HEALTHY"
      if (oom == "YES" || si &gt; 0 || so &gt; 0) verdict="MEMORY_OOM_THRASHING"
      else if (st &gt;= 10)                    verdict="CPU_STEAL_HYPERVISOR"
      else if (wa &gt;= 10 || dcnt &gt;= 3)       verdict="DISK_IO_BOTTLENECK"
      else if (load1 &gt; cores &amp;&amp; us &gt;= 70)   verdict="CPU_BOUND"
      printf "%s | cores=%d load1=%.2f us=%.1f%% wa=%.1f%% st=%.1f%% free=%s avail=%s si/so=%d/%d D=%d oom=%s =&gt; %s&#92;n", &#92;
        FILENAME, cores, load1, us, wa, st, free_m, avail, si, so, dcnt, oom, verdict
    }
  ' "$f"
done</code></pre>
<p><strong>Expected output</strong> (real run on Ubuntu 26.04 — CPU core count, <code>uptime</code>, PID, and the <code>ulimit</code> numbers will differ on your machine; <code>NI</code> is <code>10</code> because the shell itself starts at <code>0</code>):</p>
<div class="out">=== 2A: CPU cores &amp; local uptime ===
CPU cores: 16
 13:32:07 up  2:50,  1 user,  load average: 15.71, 15.86, 12.89
=== 2B: nice &amp; renice (raising NI works, lowering NI is denied) ===
--- After nice -n 10 ---
    PID  NI STAT COMMAND
  45460  10 SN   sleep
--- After renice 18 ---
    PID  NI STAT COMMAND
  45460  18 SN   sleep
--- Attempt renice 10 (non-root -&gt; denied) ---
renice: failed to set priority for 45460 (process ID): Permission denied
=== 2C: Hit ulimit -n inside subshell (parent unchanged) ===
subshell ulimit -n = 20
opened=16 error=OSError: [Errno 24] Too many open files: '/dev/null'
parent ulimit -n unchanged: before=10240 after=10240
=== 2D: Classify 4 Ubuntu VPS alert snapshots ===
snapshots/vps-alerts/alert-a-cpu.txt | cores=4 load1=9.40 us=88.2% wa=0.3% st=0.0% free=320Mi avail=4.9Gi si/so=0/0 D=0 oom=NO =&gt; CPU_BOUND
snapshots/vps-alerts/alert-b-io.txt | cores=4 load1=11.20 us=3.1% wa=42.8% st=0.0% free=410Mi avail=4.2Gi si/so=0/0 D=6 oom=NO =&gt; DISK_IO_BOTTLENECK
snapshots/vps-alerts/alert-c-mem.txt | cores=4 load1=4.80 us=12.4% wa=38.0% st=0.0% free=64Mi avail=110Mi si/so=380/620 D=3 oom=YES =&gt; MEMORY_OOM_THRASHING
snapshots/vps-alerts/alert-d-steal.txt | cores=4 load1=3.60 us=14.0% wa=0.4% st=30.2% free=182Mi avail=5.4Gi si/so=0/0 D=0 oom=NO =&gt; CPU_STEAL_HYPERVISOR</div>
<p><strong>Done when:</strong> <code>renice 18</code> raises <code>NI</code> to <code>18</code> and <code>renice 10</code> fails with <code>Permission denied</code>; the subshell prints <code>OSError: [Errno 24] Too many open files</code> while parent <code>ulimit -n</code> is unchanged; and your <code>awk</code> triage classifies <code>alert-a-cpu.txt</code> → <code>CPU_BOUND</code>, <code>alert-b-io.txt</code> → <code>DISK_IO_BOTTLENECK</code>, <code>alert-c-mem.txt</code> → <code>MEMORY_OOM_THRASHING</code> (with OOM killer PID 5012 = exit 137), and <code>alert-d-steal.txt</code> → <code>CPU_STEAL_HYPERVISOR</code>.</p>

<h4>Task 3 — Signals, 128 + N, the script SIGINT trap &amp; stopping a renamed server by port</h4>
<p><strong>Why this step:</strong> Every crash code above 128 encodes the exact signal that killed the process (<a href="/courses/linux-bash/learn?lessonSlug=lnx-5-3-tin-hieu">Lesson 5.3</a>). Meanwhile, two subtle traps break real scripts: non-interactive shells ignore <code>SIGINT</code> on background jobs, and frameworks like Next.js overwrite <code>process.title</code> so <code>pkill -f</code> misses them completely.</p>
<p><strong>What to do:</strong></p>
<ol>
<li>Measure <code>128 + N</code> for <code>HUP</code> (<code>129</code>), <code>INT</code> (<code>130</code>), <code>QUIT</code> (<code>131</code>), <code>KILL</code> (<code>137</code>), and <code>TERM</code> (<code>143</code>) using <code>set -m</code> (wrapped in <code>bin/run-hup-default.py</code> so <code>SIGHUP</code> uses default terminal behavior even inside non-interactive runners) and verify <code>kill -l "$rc"</code> decodes each back to its signal name.</li>
<li>Prove the non-interactive script trap: run <code>sleep 1 &amp;</code> inside <code>bash -c</code> WITHOUT <code>set -m</code>, send <code>kill -INT</code>, and watch it ignore <code>SIGINT</code> and finish with exit <code>0</code> — then repeat with <code>kill -TERM</code> and watch it stop immediately with <code>143</code>.</li>
<li>Compare <code>pgrep -x</code> (exact program name) against full command-line matching — <strong>Ubuntu (procps) uses <code>pgrep -af</code>, macOS (BSD) uses <code>pgrep -lf</code></strong> (on Ubuntu, <code>pgrep -lf</code> only prints <code>PID bash</code> without the command arguments!) — on a background <code>bash -c 'sleep 10; echo labflow_backup_tag'</code> to see why <code>pgrep</code> MUST be inspected before <code>pkill -f</code>. Also note that on Ubuntu (procps), <code>pgrep -x</code> warns if a pattern exceeds 15 characters (the Linux <code>/proc/PID/comm</code> limit) unless redirected.</li>
<li>Start <code>node bin/fake-next.js 20205</code> (which sets <code>process.title = "labflow-next (v2.1.0)"</code> and listens on <code>127.0.0.1:20205</code>). Confirm <code>pgrep -f "fake-next"</code> misses it (rc=<code>1</code>), locate the exact PID via <code>bash bin/port-pid.sh 20205</code>, inspect its spoofed name with <code>ps</code>, stop it politely with <code>kill -TERM</code>, verify graceful exit <code>0</code> in <code>run/next-20205.log</code>, and confirm port <code>20205</code> is free.</li>
</ol>
<pre><code class="language-bash">echo "=== 3A: Measure 128 + N for 5 classic signals (with set -m) ==="
python3 bin/run-hup-default.py /bin/bash -c '
set -m
for s in HUP INT QUIT KILL TERM; do
  sleep 5 &amp; p=$!; sleep 0.1
  kill "-$s" "$p"; wait "$p" 2&gt;/dev/null; rc=$?
  echo "SIG$s -&gt; rc=$rc (kill -l $rc = $(kill -l "$rc"))"
done
' 2&gt;/dev/null

echo "=== 3B: Non-interactive script trap (background job ignores SIGINT, obeys SIGTERM) ==="
/bin/bash -c 'sleep 1 &amp; p=$!; sleep 0.1; kill -INT "$p"; wait "$p"; echo "no set -m, after kill -INT -&gt; rc=$? (sleep ran to completion)"'
/bin/bash -c 'sleep 10 &amp; p=$!; sleep 0.1; kill -TERM "$p"; wait "$p" 2&gt;/dev/null; echo "no set -m, after kill -TERM -&gt; rc=$? (stopped immediately)"'

echo "=== 3C: Compare pgrep -x vs pgrep -af (Ubuntu) / pgrep -lf (macOS) ==="
/bin/bash -c 'sleep 10; echo labflow_backup_tag' &gt;/dev/null 2&gt;&amp;1 &amp;
sib=$!; sleep 0.2
# Note: Ubuntu (procps) warns when -x pattern &gt; 15 chars (/proc/PID/comm limit)
pgrep -x "labflow_backup_tag" &gt;/dev/null 2&gt;&amp;1 || echo "pgrep -x labflow_backup_tag -&gt; missed (rc=$?, process name is bash)"
# Ubuntu (procps) uses pgrep -af; macOS (BSD) uses pgrep -lf (on Ubuntu, -lf only prints "PID bash")
pgrep -af "labflow_backup_tag" | head -3   # Ubuntu; on macOS run: pgrep -lf "labflow_backup_tag" | head -3
kill -TERM "$sib" 2&gt;/dev/null || true; wait "$sib" 2&gt;/dev/null || true

echo "=== 3D: Renamed Node server (labflow-next) -&gt; pgrep misses -&gt; graceful stop by port 20205 ==="
rm -f run/next-20205.log
node bin/fake-next.js 20205 &gt; run/next-20205.log 2&gt;&amp;1 &amp;
np=$!
tries=0
while [ "$tries" -lt 20 ]; do
  if [ -n "$(bash bin/port-pid.sh 20205)" ]; then
    break
  fi
  sleep 0.1
  tries=$((tries + 1))
done
pgrep -f "fake-next" &gt;/dev/null 2&gt;&amp;1 || echo "pgrep -f fake-next: missed (rc=$?)"
port_pid="$(bash bin/port-pid.sh 20205)"
echo "port 20205 is held by pid=$port_pid (matches node pid? $([ "$port_pid" = "$np" ] &amp;&amp; echo YES || echo NO))"
ps -o pid,comm,args -p "$port_pid"
kill -TERM "$port_pid"; wait "$np" 2&gt;/dev/null; echo "node graceful exit=$?"
cat run/next-20205.log
[ -n "$(bash bin/port-pid.sh 20205)" ] || echo "port 20205 is free"</code></pre>
<p><strong>Expected output</strong> (real run on Ubuntu 26.04 — PIDs will differ; on macOS, use <code>pgrep -lf</code> in 3C to see the full command line):</p>
<div class="out">=== 3A: Measure 128 + N for 5 classic signals (with set -m) ===
SIGHUP -&gt; rc=129 (kill -l 129 = HUP)
SIGINT -&gt; rc=130 (kill -l 130 = INT)
SIGQUIT -&gt; rc=131 (kill -l 131 = QUIT)
SIGKILL -&gt; rc=137 (kill -l 137 = KILL)
SIGTERM -&gt; rc=143 (kill -l 143 = TERM)
=== 3B: Non-interactive script trap (background job ignores SIGINT, obeys SIGTERM) ===
no set -m, after kill -INT -&gt; rc=0 (sleep ran to completion)
no set -m, after kill -TERM -&gt; rc=143 (stopped immediately)
=== 3C: Compare pgrep -x vs pgrep -af (Ubuntu) / pgrep -lf (macOS) ===
pgrep -x labflow_backup_tag -&gt; missed (rc=1, process name is bash)
45496 /bin/bash -c sleep 10; echo labflow_backup_tag
=== 3D: Renamed Node server (labflow-next) -&gt; pgrep misses -&gt; graceful stop by port 20205 ===
pgrep -f fake-next: missed (rc=1)
port 20205 is held by pid=45503 (matches node pid? YES)
    PID COMMAND         COMMAND
  45503 labflow-next (v labflow-next (v2.1.0)
node graceful exit=0
listening:127.0.0.1:20205
graceful: SIGTERM received, closing LabFlow server on 20205
port 20205 is free</div>
<div class="callout warn"><p><strong>Real trap we hit while testing this lab: <code>lsof</code> said "nobody" while the port was busy.</strong> Linux keeps only the first 15 characters of a process name, so <code>labflow-next (v2.1.0)</code> becomes <code>labflow-next (v</code> — with an opening bracket that never closes. On Ubuntu 26.04, <code>lsof</code> 4.99.4 then skips the whole process: <code>lsof -tiTCP:20205 -sTCP:LISTEN</code> prints nothing although the server is still listening. A real Next.js server (<code>next-server (v15…)</code>) is hit the same way. <code>ss -ltnp</code> and <code>fuser</code> find it correctly, which is why <code>bin/port-pid.sh</code> asks <code>ss</code> on Linux and keeps <code>lsof</code> for macOS. Rule to remember: an empty answer is not proof that a port is free — check with a second tool.</p></div>
<p><strong>Done when:</strong> All 5 signals produce exact exit codes <code>129</code>, <code>130</code>, <code>131</code>, <code>137</code>, <code>143</code>; without <code>set -m</code>, <code>kill -INT</code> exits <code>0</code> while <code>kill -TERM</code> exits <code>143</code>; <code>pgrep -f "fake-next"</code> misses the renamed Node server while <code>bash bin/port-pid.sh 20205</code> finds it; and <code>kill -TERM</code> prints <code>graceful: SIGTERM received</code>, exits <code>0</code>, and frees port <code>20205</code>.</p>

<h4>Task 4 — Graceful shutdown with trap: cleaning lock files and child jobs</h4>
<p><strong>Why this step:</strong> Reaching for <code>kill -9</code> — or writing a script without <code>trap</code> — leaves behind stale lock files that block the next deploy and orphan child processes (<a href="/courses/linux-bash/learn?lessonSlug=lnx-5-3-tin-hieu">Lesson 5.3</a>; you will expand this pattern in <a href="/courses/linux-bash/learn?lessonSlug=lnx-7-3-trap-don-dep">Lesson 7.3</a>). Remember the crucial Bash rule: <em>Bash only runs signal traps between commands</em>, so if a script sits in a long blocking foreground command, an incoming <code>SIGTERM</code> will stall until that command finishes unless you structure the wait so Bash can be interrupted immediately.</p>
<p><strong>What to do:</strong></p>
<ol>
<li>Run <code>bin/worker-nontrap.sh</code> in the background, send <code>kill -TERM</code>, and verify it exits <code>143</code> while leaving <code>run/demo.lock</code> behind on disk. Remove the stale lock.</li>
<li>Open <code>scripts/worker-graceful-todo.sh</code> and satisfy the four behavioral requirements in <code>TODO 1..4</code> (check Hints 1–3 below only if you get stuck on exact syntax):
  <ul>
    <li>Ignore <code>SIGHUP</code> so a reload/hangup does not interrupt the worker.</li>
    <li>Handle <code>SIGTERM</code> (exit <code>143</code>) and <code>SIGINT</code> (exit <code>130</code>) separately so the exit status accurately reflects which signal arrived.</li>
    <li>Ensure that on ANY exit path (normal finish, <code>SIGTERM</code>, or <code>SIGINT</code>), a cleanup routine runs once to print a cleanup message, delete <code>run/demo.lock</code>, and stop any still-running child sleep process.</li>
    <li>Restructure the 20-second wait so an incoming signal interrupts the worker <strong>immediately</strong> (under 2 seconds) instead of blocking for the full 20 seconds.</li>
  </ul>
</li>
<li>Test your edited <code>scripts/worker-graceful-todo.sh</code> with block <strong>4B</strong> below: verify it survives <code>kill -HUP</code>, exits <code>143</code> on <code>kill -TERM</code> in <strong>under 2 seconds</strong> (measured with <code>SECONDS=0</code>), removes <code>run/demo.lock</code>, and leaves no child <code>sleep</code> process alive (checking that a child PID actually existed before <code>SIGTERM</code>!).</li>
<li>Verify <code>SIGINT</code> (exit <code>130</code>) interactively with block <strong>4C</strong> in the foreground using <code>Ctrl-C</code> — do NOT try testing <code>kill -INT</code> on a <code>&amp;</code> background job from a script, because Task 3B proved non-interactive background jobs ignore <code>SIGINT</code>!</li>
</ol>
<pre><code class="language-bash">echo "=== 4A: Worker WITHOUT trap leaves stale run/demo.lock ==="
rm -f run/demo.lock
bash bin/worker-nontrap.sh &amp;
wp=$!; sleep 0.2
kill -TERM "$wp" 2&gt;/dev/null || true
wait "$wp" 2&gt;/dev/null; echo "worker-nontrap exit=$?"
if [ -f run/demo.lock ]; then
  echo "STALE LOCK STILL EXISTS: run/demo.lock"
  rm -f run/demo.lock
fi

echo "=== 4B: Test scripts/worker-graceful-todo.sh (survives SIGHUP, exits 143 immediately on SIGTERM) ==="
python3 bin/run-hup-default.py bash scripts/worker-graceful-todo.sh &amp;
gp=$!; sleep 0.3

kill -HUP "$gp" 2&gt;/dev/null || true
sleep 0.2
kill -0 "$gp" 2&gt;/dev/null &amp;&amp; echo "after SIGHUP: worker is still alive"

child_before="$(pgrep -P "$gp" 2&gt;/dev/null || true)"
SECONDS=0
kill -TERM "$gp" 2&gt;/dev/null || true
wait "$gp" 2&gt;/dev/null; rc_term=$?
elapsed=$SECONDS
echo "after SIGTERM: exit=$rc_term (kill -l = $(kill -l "$rc_term")) elapsed=&#36;{elapsed}s"

if [ "$elapsed" -lt 2 ]; then
  echo "immediate shutdown: PASS (&#36;{elapsed}s &lt; 2s)"
else
  echo "immediate shutdown: FAIL (&#36;{elapsed}s &gt;= 2s, trap blocked by foreground sleep)"
fi
[ ! -f run/demo.lock ] &amp;&amp; echo "lock removed: run/demo.lock does not exist"
if [ -z "$child_before" ]; then
  echo "FAIL: no child sleep process found before SIGTERM"
elif kill -0 "$child_before" 2&gt;/dev/null; then
  echo "FAIL: child sleep $child_before still alive"
else
  echo "child sleep cleaned up cleanly (pid=$child_before)"
fi</code></pre>
<p><strong>Expected output for 4A–4B</strong> (real run on Ubuntu 26.04 — PIDs will differ):</p>
<div class="out">=== 4A: Worker WITHOUT trap leaves stale run/demo.lock ===
worker-nontrap started (lock=run/demo.lock)
worker-nontrap exit=143
STALE LOCK STILL EXISTS: run/demo.lock
=== 4B: Test scripts/worker-graceful-todo.sh (survives SIGHUP, exits 143 immediately on SIGTERM) ===
worker started (pid=45610, lock=run/demo.lock)
after SIGHUP: worker is still alive
cleanup: removing run/demo.lock and stopping child
after SIGTERM: exit=143 (kill -l = TERM) elapsed=0s
immediate shutdown: PASS (0s &lt; 2s)
lock removed: run/demo.lock does not exist
child sleep cleaned up cleanly (pid=45613)</div>
<p><strong>4C. Interactive foreground test for <code>SIGINT</code> (exit <code>130</code>):</strong> Run this directly in your terminal so <code>Ctrl-C</code> delivers a real foreground <code>SIGINT</code>:</p>
<pre><code class="language-bash"># 4C. Run worker in the FOREGROUND of an interactive terminal, then press Ctrl-C after 1-2s:
bash scripts/worker-graceful-todo.sh
# Immediately after Ctrl-C returns your prompt, check exit code (expect 130) &amp; lock file:
echo "after Ctrl-C: exit=$? (expected 130)"
ls run/demo.lock 2&gt;&amp;1 || echo "lock removed"</code></pre>
<p><strong>Done when:</strong> <code>worker-nontrap.sh</code> leaves <code>run/demo.lock</code> after <code>SIGTERM</code>; block 4B shows your edited <code>scripts/worker-graceful-todo.sh</code> survives <code>SIGHUP</code>, prints <code>immediate shutdown: PASS</code> (<code>elapsed &lt; 2s</code>) with <code>exit=143</code> on <code>SIGTERM</code>, removes <code>run/demo.lock</code>, and cleans up a verified non-empty <code>child_before</code> sleep PID; and in 4C, pressing <code>Ctrl-C</code> exits immediately with <code>130</code> and no <code>run/demo.lock</code> left behind.</p>

<h4>Task 5 — Parallel jobs, the bare wait trap &amp; surviving SIGHUP (nohup / disown / tmux)</h4>
<p><strong>Why this step:</strong> Running build steps in parallel with <code>&amp;</code> saves minutes, but a single bare <code>wait</code> silently hides failures AND makes Bash forget earlier PIDs (<a href="/courses/linux-bash/learn?lessonSlug=lnx-5-4-job-chay-nen">Lesson 5.4</a>). Just as important: <code>&amp;</code> only gives your prompt back — it does NOT detach from your terminal session, so closing SSH sends <code>SIGHUP</code> and kills the job unless you use <code>nohup</code>, <code>disown -h</code>, <code>setsid</code>, or <code>tmux</code>.</p>
<p><strong>What to do:</strong></p>
<ol>
<li>Run <code>bash bin/parallel-bare-wait.sh</code> and read why <code>bare wait exit=0</code> followed by <code>wait: pid … is not a child of this shell</code> (exit <code>127</code>) falsely flags two passing builds as broken while only the last PID (<code>$!</code>) still reports <code>3</code>.</li>
<li>Run the fixed per-PID <code>wait</code> loop (NO bare <code>wait</code>) and verify <code>build-api</code> (<code>0</code>), <code>build-web</code> (<code>0</code>), and ONLY <code>test-suite</code> fails with <code>3</code>.</li>
<li>Launch two copies of <code>bin/maint-job.sh</code> under default <code>SIGHUP</code> handling — one with plain <code>&amp;</code>, one with <code>nohup … &gt; run/nohup-job.log 2&gt;&amp;1 &amp;</code> (remember: <code>2&gt;&amp;1</code> BEFORE <code>&amp;</code>, per <a href="/courses/linux-bash/learn?lessonSlug=lnx-3-1-dong-chuan-chuyen-huong">Lesson 3.1</a> &amp; 5.4). Send <code>kill -HUP</code> to both: confirm plain <code>&amp;</code> dies with <code>129</code> (<code>HUP</code>), while <code>nohup</code> survives and captures both stdout and stderr in <code>run/nohup-job.log</code>. Stop the surviving job with <code>kill -TERM</code>.</li>
<li>In your own interactive terminal, run the short interactive job-control &amp; <code>tmux</code> drill below (remember: interactive <code>Ctrl-Z</code>/<code>fg</code>/<code>bg</code> require a real TTY, not a non-interactive script).</li>
</ol>
<pre><code class="language-bash">echo "=== 5A: Reproduce bare wait trap (bin/parallel-bare-wait.sh) ==="
bash bin/parallel-bare-wait.sh 2&gt;&amp;1

echo "=== 5B: Wait per PID so ONLY the failing job (exit 3) is flagged ==="
( sleep 0.2; echo "build-api ok" ) &amp; p1=$!
( sleep 0.3; echo "build-web ok" ) &amp; p2=$!
( sleep 0.1; echo "test-suite failed"; exit 3 ) &amp; p3=$!

failed=0
for name_pid in "build-api:$p1" "build-web:$p2" "test-suite:$p3"; do
  name="&#36;{name_pid%%:*}"; pid="&#36;{name_pid#*:}"
  wait "$pid"; rc=$?
  if [ "$rc" -ne 0 ]; then
    echo "FAILED: $name exited with rc=$rc"
    failed=1
  else
    echo "OK: $name exited with rc=0"
  fi
done
echo "fixed_summary_failed=$failed"

echo "=== 5C: Compare plain &amp; vs nohup under SIGHUP ==="
rm -f run/plain.log run/nohup-job.log
(
  python3 bin/run-hup-default.py bash bin/maint-job.sh &gt; run/plain.log 2&gt;&amp;1 &amp;
  plain_pid=$!
  python3 bin/run-hup-default.py nohup bash bin/maint-job.sh &gt; run/nohup-job.log 2&gt;&amp;1 &amp;
  nohup_pid=$!

  sleep 0.3
  kill -HUP "$plain_pid" "$nohup_pid" 2&gt;/dev/null || true
  sleep 0.3

  if kill -0 "$plain_pid" 2&gt;/dev/null; then
    echo "plain &amp; after SIGHUP: alive"
  else
    wait "$plain_pid" 2&gt;/dev/null; rc_plain=$?
    echo "plain &amp; after SIGHUP: DEAD (rc=$rc_plain, sig=$(kill -l "$rc_plain"))"
  fi

  if kill -0 "$nohup_pid" 2&gt;/dev/null; then
    echo "nohup &amp; after SIGHUP: SURVIVED"
    kill -TERM "$nohup_pid" 2&gt;/dev/null || true
    wait "$nohup_pid" 2&gt;/dev/null || true
  else
    echo "nohup &amp; after SIGHUP: DEAD"
  fi
) 2&gt;/dev/null

echo "--- Contents of run/nohup-job.log (both stdout &amp; stderr) ---"
cat run/nohup-job.log</code></pre>
<p><strong>Expected output</strong> (real run on Ubuntu 26.04 — PIDs and parallel print order may vary slightly):</p>
<div class="out">=== 5A: Reproduce bare wait trap (bin/parallel-bare-wait.sh) ===
test-suite failed
build-api ok
build-web ok
bare wait exit=0
bin/parallel-bare-wait.sh: line 15: wait: pid 45620 is not a child of this shell
job pid=45620 failed with rc=127
bin/parallel-bare-wait.sh: line 15: wait: pid 45621 is not a child of this shell
job pid=45621 failed with rc=127
job pid=45623 failed with rc=3
summary_failed=1
=== 5B: Wait per PID so ONLY the failing job (exit 3) is flagged ===
test-suite failed
build-api ok
OK: build-api exited with rc=0
build-web ok
OK: build-web exited with rc=0
FAILED: test-suite exited with rc=3
fixed_summary_failed=1
=== 5C: Compare plain &amp; vs nohup under SIGHUP ===
plain &amp; after SIGHUP: DEAD (rc=129, sig=HUP)
nohup &amp; after SIGHUP: SURVIVED
--- Contents of run/nohup-job.log (both stdout &amp; stderr) ---
[stdout] compaction started
[stderr] compaction progress: 42%</div>
<p><strong>Interactive terminal drill (run by hand in your own terminal):</strong></p>
<pre><code class="language-bash"># Run these manually inside an interactive bash/zsh terminal:
sleep 300            # press Ctrl-Z
jobs -l              # shows [1]+ &lt;PID&gt; Stopped sleep 300
bg                   # resume in background
disown -h %1         # shield %1 from SIGHUP if terminal closes
kill %1              # stop cleanly with SIGTERM

# And for long remote work over SSH (Ubuntu/WSL2 or macOS with tmux installed):
tmux new -s labflow
# inside tmux: run your long build/migration, then press Ctrl-B then d to detach
tmux ls
tmux attach -t labflow
tmux kill-session -t labflow</code></pre>
<p><strong>Done when:</strong> In 5B, <code>build-api</code> and <code>build-web</code> report <code>rc=0</code> while ONLY <code>test-suite</code> reports <code>rc=3</code> (<code>fixed_summary_failed=1</code>); in 5C, plain <code>&amp;</code> dies with <code>rc=129</code> while <code>nohup</code> prints <code>SURVIVED</code> and <code>run/nohup-job.log</code> contains both <code>[stdout] compaction started</code> and <code>[stderr] compaction progress: 42%</code>; and you have suspended, backgrounded, disowned, and stopped a live <code>sleep</code> in your interactive terminal.</p>

<h4>Task 6 — Debug &amp; repair scripts/deploy-runner-broken.sh (4 real Chapter 5 bugs)</h4>
<p><strong>Why this step:</strong> On the job, you rarely write a process manager from scratch — you inherit a flaky deploy script whose failures only appear under load or disconnect. Here, <code>scripts/deploy-runner-broken.sh</code> contains <strong>four real bugs from Chapter 5</strong>: two are labeled with symptom-only <code># TODO 1</code> / <code># TODO 2</code> comments, and <strong>two are completely unmarked</strong> so you must diagnose them from the failure output.</p>
<p><strong>What to do:</strong></p>
<ol>
<li>Run <code>bash scripts/deploy-runner-broken.sh</code> from <code>~/lab-lnx-5</code> and inspect all four <code>FAIL</code> lines carefully.</li>
<li>Diagnose each failure from the symptoms and output:
  <ul>
    <li><strong>CHECK 1 (<code>parallel-wait</code>):</strong> All three build steps print <code>ok</code>, yet the check reports <code>FAIL (failed=2)</code> with <code>wait: pid … is not a child of this shell</code> — diagnose why earlier exit codes are lost and fix the wait logic.</li>
    <li><strong>CHECK 2 (<code>graceful-lock</code>):</strong> Sending <code>SIGTERM</code> leaves <code>run/release.lock</code> behind (or stalls instead of stopping cleanly within the short grace window) — make the worker react immediately to <code>SIGTERM</code>, remove <code>run/release.lock</code>, and clean up its child process.</li>
    <li><strong>CHECK 3 (<code>stop-by-port</code>, unmarked):</strong> Port <code>20206</code> stays occupied after Section 3 tries to stop the server — diagnose why the existing stop command misses the running process and replace it with a reliable, graceful shutdown strategy that frees port <code>20206</code> (escalating to forced termination only if the server refuses to exit after a short grace period).</li>
    <li><strong>CHECK 4 (<code>detached-log</code>, unmarked):</strong> Look closely at BOTH the leaked line printed right above <code>CHECK 4</code> and the <code>FAIL (alive=no stderr_in_log=no redir_before_bg=no)</code> line — diagnose the TWO separate bugs on the launch line for <code>bin/maint-job.sh</code> so the job survives <code>SIGHUP</code> AND captures both stdout and stderr in <code>run/maint.log</code> with proper redirection order. (Notice the harness verifies <code>redir_before_bg</code> directly in the script so an interactive terminal cannot accidentally mask a misplaced redirection bug!)</li>
  </ul>
</li>
<li>Re-run <code>bash scripts/deploy-runner-broken.sh</code> until it prints <code>PASS=4 FAIL=0</code> and exits <code>0</code> (and passes <code>shellcheck</code> if installed).</li>
</ol>
<pre><code class="language-bash"># Run the broken starter script first from ~/lab-lnx-5 to inspect all 4 failures:
bash scripts/deploy-runner-broken.sh
echo "exit_code=$?"

# After diagnosing and fixing all 4 bugs in scripts/deploy-runner-broken.sh, re-run:
bash scripts/deploy-runner-broken.sh
echo "exit_code=$?"</code></pre>
<p><strong>Initial broken output</strong> (real run of starter <code>scripts/deploy-runner-broken.sh</code> on Ubuntu 26.04 — notice all 4 failures AND the leaked stderr line; your terminal may also print a <code>Terminated</code> line for the killed worker):</p>
<div class="out">=== Bat dau kiem tra deploy LabFlow v2.1 ===
  [build] migrate-check ok
  [build] api-build ok
  [build] web-build ok
scripts/deploy-runner-broken.sh: line 54: wait: pid 45647 is not a child of this shell
scripts/deploy-runner-broken.sh: line 54: wait: pid 45648 is not a child of this shell
CHECK 1 [parallel-wait]: FAIL (failed=2)
CHECK 2 [graceful-lock]: FAIL (run/release.lock was left behind)
CHECK 3 [stop-by-port]: FAIL (port 20206 still occupied)
[stderr] compaction progress: 42%
scripts/deploy-runner-broken.sh: line 133: 45737 Hangup                     python3 bin/run-hup-default.py bash bin/maint-job.sh &gt; run/maint.log
CHECK 4 [detached-log]: FAIL (alive=no stderr_in_log=no redir_before_bg=no)
=== Tong ket: PASS=0 FAIL=4 ===
exit_code=1</div>
<p><strong>Expected output after fixing all 4 bugs:</strong></p>
<div class="out">=== Bat dau kiem tra deploy LabFlow v2.1 ===
  [build] migrate-check ok
  [build] api-build ok
  [build] web-build ok
CHECK 1 [parallel-wait]: PASS (failed=0)
CHECK 2 [graceful-lock]: PASS (worker stopped cleanly and removed run/release.lock)
CHECK 3 [stop-by-port]: PASS (port 20206 freed gracefully)
CHECK 4 [detached-log]: PASS (alive=yes stderr_in_log=yes redir_before_bg=yes)
=== Tong ket: PASS=4 FAIL=0 ===
exit_code=0</div>
<p><strong>Done when:</strong> Running <code>bash scripts/deploy-runner-broken.sh</code> prints <code>PASS</code> on all four checks (<code>parallel-wait</code>, <code>graceful-lock</code>, <code>stop-by-port</code>, <code>detached-log</code>), prints <code>PASS=4 FAIL=0</code>, exits <code>0</code>, and leaves zero stray processes on port <code>20206</code> or in <code>ps</code>.</p>

<h4>🐧 Linux only — Run live on Ubuntu / WSL2 (optional bonus verification)</h4>
<p>The commands below rely on Linux-only kernel interfaces (<code>/proc</code>, <code>prlimit</code>, <code>dmesg</code>), GNU <code>procps</code> (<code>ps --forest</code>, <code>top -bn1</code>, <code>free -h</code>, <code>vmstat</code>, <code>pgrep -af</code>), <code>util-linux</code> (<code>setsid</code>), <code>iproute2</code>/<code>psmisc</code> (<code>ss</code>, <code>fuser</code>), or Docker (<code>--init</code>, <code>--memory 64m</code>). They do NOT run on macOS without Linux/Docker. While writing this lab, blocks 1–3 were run for real on Ubuntu 26.04 except the two <code>sudo</code> lines; those two lines and the Docker block 4 were <strong>not run</strong> (no <code>sudo</code>, no Docker on the test machine) and were only checked against the manuals:</p>
<pre><code class="language-bash"># 1. Live /proc inspection &amp; process tree (Lesson 5.1)
ps -o pid,ppid,stat,cmd --forest
readlink /proc/$$/exe /proc/$$/cwd
grep -E '^(Name|State|VmRSS|SigIgn|SigCgt):' /proc/$$/status
sudo ls -l /proc/*/fd/* 2&gt;/dev/null | grep '(deleted)'

# 2. 30-second server triage &amp; live prlimit (Lesson 5.2)
nproc
cat /proc/loadavg
top -bn1 | head -5
free -h
vmstat 1 3
grep -i 'open files' /proc/$$/limits
prlimit --pid $$ --nofile=512:1024
sudo dmesg -T | grep -i 'killed process'

# 3. Linux procps pkill -f self-match, ss &amp; fuser on an ISOLATED test port 20207 (Lesson 5.3)
# WARNING: NEVER run fuser -k on a real/production port (e.g. :3000) — bare 'fuser -k' sends SIGKILL to whatever listens there!
# Start our own disposable test server from ~/lab-lnx-5 on localhost port 20207 only:
bash -c 'pgrep -af "sleep 1000"; echo ---'
bash -c 'pkill -f "sleep 9999"; echo "never printed"'; echo $?   # 143 on Ubuntu!
cd ~/lab-lnx-5
node bin/fake-next.js 20207 &gt; run/next-20207.log 2&gt;&amp;1 &amp;
sleep 0.5
ss -ltnp 'sport = :20207'
fuser -k -TERM 20207/tcp
sleep 0.3
ss -ltnp 'sport = :20207'

# 4. Container PID 1 zombie (--init vs no init) &amp; OOM 137 experiments (Lessons 5.1–5.3 — run on your own Docker host)
docker run -d --name lab5-noinit ubuntu:24.04 sleep infinity
docker run -d --init --name lab5-init ubuntu:24.04 sleep infinity
# Spawn an orphaned child inside each container (Lesson 5.1 pattern) and count Z zombies:
for c in lab5-noinit lab5-init; do
  echo "=== $c ==="
  docker exec "$c" bash -c '
    apt-get update -qq &amp;&amp; apt-get install -y -qq procps &gt;/dev/null
    bash -c "sleep 1 &amp; exec sleep 600" &amp;
    parent=$!
    sleep 2
    kill -KILL "$parent" 2&gt;/dev/null || true
    wait "$parent" 2&gt;/dev/null || true
    sleep 0.5
    ps -o pid,ppid,stat,cmd --ppid 1
    echo -n "zombie_count="; ps -eo stat | grep -c ^Z || true
  '
done
# OOM killer (exit 137) inside a 64 MB container:
docker run --name lx05-oom --memory 64m --memory-swap 64m ubuntu:24.04 bash -c &#92;
  'head -c 300M /dev/zero | tail -n 1 &gt;/dev/null'
docker inspect -f '{{.State.OOMKilled}} {{.State.ExitCode}}' lx05-oom
# Clean up all 3 test containers:
docker rm -f lab5-noinit lab5-init lx05-oom</code></pre>
<div class="callout warn"><p><strong>Block 5 — Four ways to detach vs <code>SIGHUP</code> (<a href="/courses/linux-bash/learn?lessonSlug=lnx-5-4-job-chay-nen">Lesson 5.4</a>):</strong> Run the three blocks below <strong>one by one</strong>, NOT pasted together. Bash on Ubuntu enables <em>bracketed paste</em>, so pasting <code>bash</code> and <code>kill -HUP $$</code> in one block makes your parent shell queue <code>kill -HUP $$</code> and drop your SSH/WSL session after the child shell exits. First, type <code>bash</code>, press Enter, and wait for the new prompt before pasting the next block:</p></div>
<pre><code class="language-bash">bash</code></pre>
<p><strong>Inside the new child <code>bash</code> prompt</strong>, paste the block below to start all four test jobs and send <code>SIGHUP</code> to ONLY that child shell (it exits and returns you to your parent shell):</p>
<pre><code class="language-bash">sleep 501 &amp;
nohup sleep 502 &amp;
sleep 503 &amp; disown -h %+
setsid sleep 504 &amp;
kill -HUP $$   # terminates ONLY the child bash and returns you to your parent shell</code></pre>
<p><strong>Back in your parent shell</strong> (or another terminal), inspect which <code>sleep</code> jobs survived, then clean them up:</p>
<pre><code class="language-bash">ps -o pid,ppid,sid,tty,stat,cmd -C sleep
# kill -TERM PID_502 PID_503 PID_504   (replace with real PIDs, remove the leading #)</code></pre>
<p><strong>Reference Ubuntu 24.04 output quoted verbatim from <a href="/courses/linux-bash/learn?lessonSlug=lnx-5-1-tien-trinh-la-gi">Lesson 5.1</a></strong> (<code>ps --forest</code> &amp; <code>readlink /proc/$!/exe /proc/$!/cwd</code>):</p>
<pre><code class="language-text">    PID    PPID STAT CMD
   3736    3735 S     &#92;_ bash --norc -i
   3739    3736 S         &#92;_ bash
   3744    3739 S             &#92;_ sleep 1000
   3746    3739 R+            &#92;_ ps -o pid,ppid,stat,cmd --forest
/usr/bin/sleep
/home/an</code></pre>
<p><strong>Reference Ubuntu 24.04 output quoted verbatim from <a href="/courses/linux-bash/learn?lessonSlug=lnx-5-2-top-tai-bo-nho">Lesson 5.2</a></strong> (<code>nproc</code>, <code>/proc/loadavg</code>, <code>free -h</code>, <code>vmstat 1 3</code>, <code>ulimit -n</code>, <code>/proc/$$/limits</code> — remember to skip line 1 of <code>vmstat</code> because it is the average since boot!):</p>
<pre><code class="language-text">10
0.16 0.17 0.20 1/707 3762
               total        used        free      shared  buff/cache   available
Mem:           7.7Gi       2.9Gi       1.8Gi        88Mi       3.3Gi       4.8Gi
Swap:          1.0Gi       427Mi       596Mi
procs -----------memory---------- ---swap-- -----io---- -system-- -------cpu-------
 r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st gu
 0  0 437836 1907744 1358740 2067396    6    8    76   311 1131    1  0  0 99  0  0  0
 0  0 437836 1912196 1358740 2067396    0    0     0     0  823  801  0  0 100  0  0  0
 2  0 437836 1912196 1358740 2067396    0    0     0     0  626  578  0  0 99  0  0  0
1048576
1048576
Max open files            1048576              1048576              files</code></pre>
<p><strong>Reference Ubuntu 24.04 output quoted verbatim from <a href="/courses/linux-bash/learn?lessonSlug=lnx-5-3-tin-hieu">Lesson 5.3</a></strong> (Linux <code>procps</code> <code>pgrep -af</code> / <code>pkill -f</code> matching its own parent <code>bash -c</code> and exiting <code>143</code>):</p>
<pre><code class="language-text">2961 sleep 1000
3041 bash -c pgrep -af "sleep 1000"; echo ---
---
143</code></pre>
<p><strong>Reference Ubuntu 24.04 output quoted verbatim from <a href="/courses/linux-bash/learn?lessonSlug=lnx-5-4-job-chay-nen">Lesson 5.4</a></strong> (after <code>kill -HUP $$</code>: bare <code>&amp;</code> died as <code>Z</code>, <code>nohup</code> &amp; <code>disown -h</code> survived inside old SID <code>3504</code>, <code>setsid</code> survived in its own SID <code>3515</code>):</p>
<pre><code class="language-text">   3507       1    3504 ?        Z    [sleep] 
   3509       1    3504 ?        S    sleep 502
   3510       1    3504 ?        S    sleep 503
   3515       1    3515 ?        Ss   sleep 504</code></pre>

<h3>⚠️ Common mistakes</h3>

<div class="pitfall co-tieu-de"><p><strong>Trap — Reaching for <code>kill -9</code> first (or using it on zombies and state-<code>D</code> processes).</strong> <code>SIGKILL</code> bypasses every shutdown handler: databases need crash recovery, files stay half-written, lock files like <code>run/release.lock</code> block the next deploy, and child jobs become orphans. Worse, <code>kill -9</code> does NOTHING to a zombie (already dead — reap via its parent) or a state-<code>D</code> disk-sleep process (blocked inside the kernel). Always escalate: <code>kill -TERM</code> → wait → verify with <code>kill -0</code> → only then <code>kill -KILL</code>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Adding <code>trap cleanup EXIT</code> while leaving a long command in the foreground.</strong> In Bash, signal traps execute <em>between</em> commands. If your script runs <code>sleep 300</code> in the foreground, a <code>SIGTERM</code> waits the entire 300 seconds before running your trap! Run blocking waits as <code>sleep 300 &amp; CHILD_PID=$!; wait "$CHILD_PID"</code> because <code>wait</code> is interrupted immediately by signals — and remember to kill <code>$CHILD_PID</code> inside your <code>EXIT</code> handler.</p></div>

<ol>
<li><strong>Panicking over low <code>free</code> RAM or raw load average without <code>nproc</code>:</strong> <em>Symptom:</em> Alert fires because <code>free=182Mi</code> or load is <code>4.0</code>. <em>Cause:</em> Linux uses idle RAM as reclaimable <code>buff/cache</code>, and load average is queue length, not a percentage. <em>Fix:</em> Always alert on <code>available</code> + <code>vmstat</code> <code>si/so</code> (from line 2 onward), and divide load average by <code>nproc</code> while checking <code>wa</code> and <code>st</code>.</li>
<li><strong>Putting <code>2&gt;&amp;1</code> AFTER <code>&amp;</code> in a background command:</strong> <em>Symptom:</em> <code>cmd &gt; app.log &amp; 2&gt;&amp;1</code> still dumps stderr to the terminal. <em>Cause:</em> <code>&amp;</code> terminates the first command list, so <code>2&gt;&amp;1</code> becomes an empty second command! <em>Fix:</em> Always place redirections BEFORE <code>&amp;</code>: <code>nohup cmd &gt; app.log 2&gt;&amp;1 &amp;</code>.</li>
<li><strong>Calling a bare <code>wait</code> before checking individual PIDs:</strong> <em>Symptom:</em> <code>wait</code> returns <code>0</code> even when one job failed, and later <code>wait "$p1"</code> prints <code>is not a child of this shell</code> (exit <code>127</code>). <em>Cause:</em> Bare <code>wait</code> always returns <code>0</code> and clears Bash's saved statuses for earlier jobs (keeping only the latest <code>$!</code>). <em>Fix:</em> Store every PID in variables and loop <code>wait "$p"</code> without any bare <code>wait</code> before it.</li>
<li><strong>Using numeric signals or GNU <code>renice -n</code> blindly on macOS:</strong> <em>Symptom:</em> <code>kill -19</code> sends <code>CONT</code> instead of <code>STOP</code> on macOS, or <code>renice -n 15 -p PID</code> adds <code>+15</code> instead of setting priority to <code>15</code>. <em>Cause:</em> BSD signal numbers (above 15) and BSD <code>renice -n</code> differ from Linux GNU. <em>Fix:</em> Always use signal names (<code>-TERM</code>, <code>-STOP</code>, <code>-CONT</code>, <code>-USR1</code>) and portable absolute <code>renice 15 -p PID</code>.</li>
</ol>

<h3>💡 Hints</h3>
<p>Try solving Tasks 4 and 6 on your own first. Open one hint layer at a time only when stuck.</p>

<details><summary>Hint 1 — High-level direction for Tasks 4 &amp; 6</summary>
<p>For <strong>Task 4</strong>, separate <em>reacting to a signal</em> (deciding which exit code to leave with) from <em>cleaning up resources</em> (always running once on shell exit). Also ask yourself: why does Bash wait before running a signal handler if a long command is sitting in the foreground?</p>
<p>For <strong>Task 6</strong>, match each of the four <code>FAIL</code> lines directly to one Chapter 5 lesson: Check 1 is the parallel-waiting trap from 5.4; Check 2 is the exact same graceful lock pattern from Task 4 (5.3); Check 3 fails because the Node server changed how its name looks in the process list (5.3); and Check 4 has TWO small mistakes on a single launch line (5.4 + 3.1) — read the terminal line printed right above <code>CHECK 4</code>!</p>
</details>

<details><summary>Hint 2 — Concrete patterns for each broken check</summary>
<ul>
<li><strong>Task 4 (<code>worker-graceful-todo.sh</code>):</strong> Define a <code>cleanup()</code> function that deletes <code>"$LOCK_FILE"</code> and terminates <code>"$CHILD_PID"</code> if alive (<code>kill -0</code>). Attach <code>cleanup</code> to <code>EXIT</code>, trap <code>TERM</code> to <code>exit 143</code>, trap <code>INT</code> to <code>exit 130</code>, ignore <code>HUP</code> with an empty trap string <code>''</code>, and start <code>sleep 20</code> in the background before waiting on its PID.</li>
<li><strong>Task 6 — Check 1:</strong> Delete the standalone <code>wait</code> line right above the <code>for p in "$p1" "$p2" "$p3"</code> loop so each PID is reaped exactly once.</li>
<li><strong>Task 6 — Check 2:</strong> Inside the inline <code>bash -c '…'</code> worker, add <code>trap cleanup EXIT</code> (removing <code>run/release.lock</code> and stopping its child), <code>trap "exit 143" TERM INT</code>, and run <code>sleep 15 &amp; child=$!; wait "$child"</code>.</li>
<li><strong>Task 6 — Check 3:</strong> Replace <code>pkill -f "fake-next"</code> with a lookup by listening TCP port (<code>bash bin/port-pid.sh 20206</code>), send <code>kill -TERM</code>, poll in a short loop until the port clears, and only fall back to <code>kill -KILL</code> if still listening after the grace period.</li>
<li><strong>Task 6 — Check 4:</strong> Insert <code>nohup</code> right before <code>bash bin/maint-job.sh</code> AND move <code>2&gt;&amp;1</code> BEFORE the trailing <code>&amp;</code> (note: when run interactively in a TTY, <code>nohup</code> automatically redirects stderr to stdout, which is why the harness checks <code>redir_before_bg</code> directly in the script so leaving <code>&amp; 2&gt;&amp;1</code> behind cannot sneak past!).</li>
</ul>
</details>

<details><summary>Hint 3 — Exact fix snippets (almost the full solution)</summary>
<pre><code class="language-bash"># Task 4 core block:
trap cleanup EXIT
trap 'exit 143' TERM
trap 'exit 130' INT
trap '' HUP
sleep 20 &amp;
CHILD_PID=$!
wait "$CHILD_PID"

# Task 6 Check 3 (port lookup + escalation):
port_pids="$(bash bin/port-pid.sh 20206)"
for pid in $port_pids; do kill -TERM "$pid" 2&gt;/dev/null || true; done
# poll up to 2s, then escalate to kill -KILL only if still listening

# Task 6 Check 4 (nohup + 2&gt;&amp;1 BEFORE &amp;):
python3 bin/run-hup-default.py nohup bash bin/maint-job.sh &gt; run/maint.log 2&gt;&amp;1 &amp;</code></pre>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<table>
<thead><tr><th>Criterion</th><th>Points</th><th>How to self-check</th></tr></thead>
<tbody>
<tr><td>Task 1 — Process tree, <code>S → T → S</code>, zombie reaping &amp; <code>/proc</code> audit</td><td>1.5</td><td>Proved <code>kill -9</code> keeps <code>Z</code> alive, reaped via parent PID, and identified PIDs <code>813</code> &amp; <code>5012</code> holding <code>(deleted)</code> logs.</td></tr>
<tr><td>Task 2 — <code>nice</code>/<code>renice</code>, subshell <code>ulimit -n</code> &amp; 4 VPS alerts triage</td><td>2</td><td>Saw <code>Permission denied</code> lowering <code>NI</code>, reproduced <code>Errno 24</code> in subshell only, classified all 4 alerts accurately.</td></tr>
<tr><td>Task 3 — <code>128+N</code>, script <code>SIGINT</code> trap, <code>pgrep</code> &amp; stop renamed Node by port</td><td>1.5</td><td>Measured <code>129/130/131/137/143</code>, proved non-interactive <code>SIGINT</code> ignore, stopped <code>labflow-next</code> cleanly via port <code>20205</code> (exit <code>0</code>).</td></tr>
<tr><td>Task 4 — Graceful <code>worker-graceful-todo.sh</code> with <code>trap</code> &amp; child cleanup</td><td>1.5</td><td>Survives <code>SIGHUP</code>, exits <code>143</code> immediately on <code>SIGTERM</code>, deletes <code>run/demo.lock</code>, zero orphan <code>sleep</code>.</td></tr>
<tr><td>Task 5 — Fixed per-PID <code>wait</code> &amp; <code>nohup</code> survival under <code>SIGHUP</code></td><td>1.5</td><td>Only <code>test-suite</code> reports <code>rc=3</code> (no exit <code>127</code>), plain <code>&amp;</code> dies <code>129</code> while <code>nohup</code> survives with stderr in log.</td></tr>
<tr><td>Task 6 — All 4 bugs fixed in <code>scripts/deploy-runner-broken.sh</code></td><td>2</td><td><code>bash scripts/deploy-runner-broken.sh</code> prints <code>PASS=4 FAIL=0</code>, exits <code>0</code>, leaves no stray processes.</td></tr>
<tr><td><strong>Total</strong></td><td><strong>10</strong></td><td>Score ≥ 8/10 means you are ready for the Chapter 5 quiz and Chapter 6 scripting.</td></tr>
</tbody>
</table>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
<p><strong>Task 4 — Complete fixed worker (save into <code>scripts/worker-graceful-todo.sh</code>, or as <code>scripts/worker-graceful-fixed.sh</code> if you want a separate copy):</strong> Every design choice matters: <code>trap cleanup EXIT</code> centralizes cleanup so it runs on normal exit, <code>SIGTERM</code>, and <code>SIGINT</code> without duplicating code; separate <code>TERM</code> (<code>143</code>) and <code>INT</code> (<code>130</code>) traps preserve accurate <code>128+N</code> status codes; <code>trap '' HUP</code> ignores hangup; and <code>sleep 20 &amp; CHILD_PID=$!; wait "$CHILD_PID"</code> ensures signals wake Bash immediately instead of waiting 20 seconds.</p>
<pre><code class="language-bash">#!/bin/bash
# Loi giai Nhiem vu 4 — Lab Chuong 5 (worker tat em bang trap)
# Dung duoc tren ca macOS /bin/bash 3.2 va Ubuntu bash 5.x

set -u

LOCK_FILE="run/demo.lock"
CHILD_PID=""

cleanup() {
  echo "cleanup: removing $LOCK_FILE and stopping child"
  rm -f "$LOCK_FILE"
  if [ -n "$CHILD_PID" ] &amp;&amp; kill -0 "$CHILD_PID" 2&gt;/dev/null; then
    kill -TERM "$CHILD_PID" 2&gt;/dev/null || true
    wait "$CHILD_PID" 2&gt;/dev/null || true
  fi
}

trap cleanup EXIT
trap 'exit 143' TERM
trap 'exit 130' INT
trap '' HUP

mkdir -p run
echo "$$" &gt; "$LOCK_FILE"
echo "worker started (pid=$$, lock=$LOCK_FILE)"

sleep 20 &amp;
CHILD_PID=$!
wait "$CHILD_PID"
echo "worker finished normally"</code></pre>

<p><strong>Task 6 — Complete fixed deploy runner (save into <code>scripts/deploy-runner-broken.sh</code>, or as <code>scripts/deploy-runner-fixed.sh</code>):</strong> Removes the bare <code>wait</code> in Section 1, adds <code>EXIT</code>/<code>TERM</code> traps plus <code>&amp; wait</code> in Section 2, replaces name-based <code>pkill -f</code> with port-based <code>bash bin/port-pid.sh 20206</code> + <code>TERM → wait → KILL</code> escalation in Section 3, and fixes Section 4 with <code>nohup … &gt; run/maint.log 2&gt;&amp;1 &amp;</code>.</p>
<pre><code class="language-bash">#!/bin/bash
# Loi giai Nhiem vu 6 — Lab Chuong 5 (da sua du 4 loi Chuong 5)
# Chay tu thu muc goc cua lab (vd: bash scripts/deploy-runner-fixed.sh)

set -u

SCRIPT_DIR="$(cd "$(dirname "$0")" &amp;&amp; pwd)"
LAB_DIR="$(cd "$SCRIPT_DIR/.." &amp;&amp; pwd)"
cd "$LAB_DIR" || exit 1

if ! command -v ss &gt;/dev/null 2&gt;&amp;1 &amp;&amp; ! command -v lsof &gt;/dev/null 2&gt;&amp;1; then
  echo "LOI: thieu ss (Ubuntu/WSL2: sudo apt-get install -y iproute2) hoac lsof (macOS co san)" &gt;&amp;2
  exit 1
fi

mkdir -p run
SRV_PID=""
MAINT_PID=""

cleanup_harness() {
  if [ -n "$SRV_PID" ] &amp;&amp; kill -0 "$SRV_PID" 2&gt;/dev/null; then
    kill -TERM "$SRV_PID" 2&gt;/dev/null || true
    wait "$SRV_PID" 2&gt;/dev/null || true
  fi
  if [ -n "$MAINT_PID" ] &amp;&amp; kill -0 "$MAINT_PID" 2&gt;/dev/null; then
    kill -TERM "$MAINT_PID" 2&gt;/dev/null || true
    wait "$MAINT_PID" 2&gt;/dev/null || true
  fi
}
trap cleanup_harness EXIT

PASS_COUNT=0
FAIL_COUNT=0

echo "=== Bat dau kiem tra deploy LabFlow v2.1 ==="

# ------------------------------------------------------------------
# PHAN 1 (sua TODO 1): Bo lenh "wait" tran — cho tung PID de giu dung ma thoat
# ------------------------------------------------------------------
( sleep 0.2; echo "  [build] api-build ok" ) &amp;
p1=$!
( sleep 0.3; echo "  [build] web-build ok" ) &amp;
p2=$!
( sleep 0.1; echo "  [build] migrate-check ok" ) &amp;
p3=$!

build_fail=0
for p in "$p1" "$p2" "$p3"; do
  if ! wait "$p"; then
    build_fail=$((build_fail + 1))
  fi
done
if [ "$build_fail" -eq 0 ]; then
  echo "CHECK 1 [parallel-wait]: PASS (failed=0)"
  PASS_COUNT=$((PASS_COUNT + 1))
else
  echo "CHECK 1 [parallel-wait]: FAIL (failed=$build_fail)"
  FAIL_COUNT=$((FAIL_COUNT + 1))
fi

# ------------------------------------------------------------------
# PHAN 2 (sua TODO 2): Dat trap EXIT/TERM + "sleep 15 &amp; child=$!; wait $child"
# ------------------------------------------------------------------
rm -f run/release.lock
bash -c '
  child=""
  cleanup() {
    rm -f run/release.lock
    if [ -n "$child" ] &amp;&amp; kill -0 "$child" 2&gt;/dev/null; then
      kill -TERM "$child" 2&gt;/dev/null || true
    fi
  }
  trap cleanup EXIT
  trap "exit 143" TERM INT
  touch run/release.lock
  sleep 15 &amp;
  child=$!
  wait "$child"
  echo "done"
' &amp;
wp=$!
sleep 0.2
kill -TERM "$wp" 2&gt;/dev/null || true
sleep 0.3
if kill -0 "$wp" 2&gt;/dev/null; then
  kill -KILL "$wp" 2&gt;/dev/null || true
  wait "$wp" 2&gt;/dev/null || true
  echo "CHECK 2 [graceful-lock]: FAIL (worker did not stop cleanly)"
  FAIL_COUNT=$((FAIL_COUNT + 1))
elif [ -f run/release.lock ]; then
  wait "$wp" 2&gt;/dev/null || true
  echo "CHECK 2 [graceful-lock]: FAIL (run/release.lock was left behind)"
  FAIL_COUNT=$((FAIL_COUNT + 1))
else
  wait "$wp" 2&gt;/dev/null || true
  echo "CHECK 2 [graceful-lock]: PASS (worker stopped cleanly and removed run/release.lock)"
  PASS_COUNT=$((PASS_COUNT + 1))
fi
rm -f run/release.lock

# ------------------------------------------------------------------
# PHAN 3 (sua loi 3 khong gan nhan): Tim dung PID theo cong 20206 + thang leo TERM -&gt; KILL
# ------------------------------------------------------------------
node bin/fake-next.js 20206 &gt; run/next-20206.log 2&gt;&amp;1 &amp;
SRV_PID=$!
tries=0
while [ "$tries" -lt 20 ]; do
  if [ -n "$(bash bin/port-pid.sh 20206)" ]; then
    break
  fi
  sleep 0.1
  tries=$((tries + 1))
done

port_pids="$(bash bin/port-pid.sh 20206)"
if [ -n "$port_pids" ]; then
  for pid in $port_pids; do
    kill -TERM "$pid" 2&gt;/dev/null || true
  done
  wait_tries=0
  while [ "$wait_tries" -lt 20 ]; do
    if [ -z "$(bash bin/port-pid.sh 20206)" ]; then
      break
    fi
    sleep 0.1
    wait_tries=$((wait_tries + 1))
  done
  # Leo thang sang SIGKILL chi khi het thoi gian an han ma tien trinh van con song
  leftover="$(bash bin/port-pid.sh 20206)"
  if [ -n "$leftover" ]; then
    for pid in $leftover; do
      kill -KILL "$pid" 2&gt;/dev/null || true
    done
    sleep 0.2
  fi
fi

if [ -z "$(bash bin/port-pid.sh 20206)" ]; then
  echo "CHECK 3 [stop-by-port]: PASS (port 20206 freed gracefully)"
  PASS_COUNT=$((PASS_COUNT + 1))
else
  echo "CHECK 3 [stop-by-port]: FAIL (port 20206 still occupied)"
  FAIL_COUNT=$((FAIL_COUNT + 1))
fi

# ------------------------------------------------------------------
# PHAN 4 (sua loi 4 khong gan nhan): Dung nohup + chuyen huong "2&gt;&amp;1" TRUOC dau "&amp;"
# ------------------------------------------------------------------
rm -f run/maint.log
python3 bin/run-hup-default.py nohup bash bin/maint-job.sh &gt; run/maint.log 2&gt;&amp;1 &amp;
MAINT_PID=$!
sleep 0.3
kill -HUP "$MAINT_PID" 2&gt;/dev/null || true
sleep 0.3

alive="no"
if kill -0 "$MAINT_PID" 2&gt;/dev/null; then
  alive="yes"
fi
stderr_in_log="no"
if grep -q '&#92;[stderr&#92;] compaction progress' run/maint.log 2&gt;/dev/null; then
  stderr_in_log="yes"
fi
redir_before_bg="no"
if grep -v '^[[:space:]]*#' "$0" | grep -Eq 'bin/maint-job&#92;.sh.*(&gt;[[:space:]]*"?run/maint&#92;.log"?[[:space:]]+2&gt;&amp;1|&amp;&gt;[[:space:]]*"?run/maint&#92;.log"?)[[:space:]]*&amp;'; then
  redir_before_bg="yes"
fi

if [ "$alive" = "yes" ] &amp;&amp; [ "$stderr_in_log" = "yes" ] &amp;&amp; [ "$redir_before_bg" = "yes" ]; then
  echo "CHECK 4 [detached-log]: PASS (alive=$alive stderr_in_log=$stderr_in_log redir_before_bg=$redir_before_bg)"
  PASS_COUNT=$((PASS_COUNT + 1))
else
  echo "CHECK 4 [detached-log]: FAIL (alive=$alive stderr_in_log=$stderr_in_log redir_before_bg=$redir_before_bg)"
  FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo "=== Tong ket: PASS=$PASS_COUNT FAIL=$FAIL_COUNT ==="
[ "$FAIL_COUNT" -eq 0 ]</code></pre>

<p><strong>Reference verification output for Task 6:</strong></p>
<div class="out">=== Bat dau kiem tra deploy LabFlow v2.1 ===
  [build] migrate-check ok
  [build] api-build ok
  [build] web-build ok
CHECK 1 [parallel-wait]: PASS (failed=0)
CHECK 2 [graceful-lock]: PASS (worker stopped cleanly and removed run/release.lock)
CHECK 3 [stop-by-port]: PASS (port 20206 freed gracefully)
CHECK 4 [detached-log]: PASS (alive=yes stderr_in_log=yes redir_before_bg=yes)
=== Tong ket: PASS=4 FAIL=0 ===
exit_code=0</div>

<p><strong>Task 1–5 automated solution scripts (portable macOS <code>/bin/bash</code> 3.2 &amp; Ubuntu 26.04 <code>bash</code> 5.3, <code>shellcheck</code>-clean; Task 4 runner tests <code>scripts/worker-graceful-todo.sh</code> after you save the fixed worker above into it):</strong></p>
<pre><code class="language-bash"># === Task 1 ===
#!/bin/bash
# Solution script Task 1 — Lab Chapter 5: process tree, states S/T/Z, zombie reaping &amp; /proc audit
set -eu

echo "=== 1A: PID, PPID &amp; PID 1 ==="
ps -o pid,ppid,comm -p "$$"
ps -o pid,comm -p 1

echo "=== 1B: S -&gt; T -&gt; S and TIME vs etime ==="
sleep 15 &amp;
sp=$!
sleep 0.1
ps -o pid,ppid,stat,time,etime,comm -p "$sp"
kill -STOP "$sp"
sleep 0.1
ps -o pid,stat,comm -p "$sp"
kill -CONT "$sp"
sleep 0.1
ps -o pid,stat,comm -p "$sp"
kill -TERM "$sp" 2&gt;/dev/null || true
wait "$sp" 2&gt;/dev/null || true

echo "=== 1C: Live zombie (Z), kill -9 fails, reap via parent ==="
rm -f run/zombie.info
python3 bin/spawn-zombie.py &gt; run/zombie.info &amp;
wait_i=0
while [ "$wait_i" -lt 20 ]; do
  if [ "$(wc -l &lt; run/zombie.info)" -ge 2 ]; then
    break
  fi
  sleep 0.1
  wait_i=$((wait_i + 1))
done
sleep 0.3

z_parent="$(awk -F= '/^parent_pid=/{print $2}' run/zombie.info)"
z_child="$(awk -F= '/^child_pid=/{print $2}' run/zombie.info)"

echo "--- Before kill -9 ---"
ps -o pid,ppid,stat,comm -p "$z_child"

kill -9 "$z_child" 2&gt;/dev/null || true
sleep 0.2
echo "--- After kill -9 (still Z!) ---"
ps -o pid,ppid,stat,comm -p "$z_child"

real_ppid="$(ps -o ppid= -p "$z_child" | tr -d ' ')"
echo "zombie parent: ppid=$real_ppid (matches parent_pid=$z_parent)"

kill -TERM "$real_ppid" 2&gt;/dev/null || true
wait "$z_parent" 2&gt;/dev/null || true
sleep 0.2
ps -p "$z_child" &gt;/dev/null 2&gt;&amp;1 || echo "zombie reaped"

echo "=== 1D: Audit Ubuntu /proc snapshots ==="
grep -E '^(Name|State|Pid|PPid|VmRSS|SigIgn|SigCgt):' snapshots/proc-812-status.txt
echo "--- Deleted files still held open ---"
grep '(deleted)' snapshots/proc-deleted-fds.txt | awk '{print $3, $9, $11}'

# === Task 2 ===
#!/bin/bash
# Solution script Task 2 — Lab Chapter 5: load average, nice/renice, ulimit -n &amp; 4 VPS alerts
set -eu

echo "=== 2A: CPU cores &amp; local uptime ==="
echo "CPU cores: $(bash bin/cpu-count.sh)"
uptime

echo "=== 2B: nice &amp; renice (raising NI works, lowering NI is denied) ==="
nice -n 10 sleep 15 &amp;
np=$!
sleep 0.1
echo "--- After nice -n 10 ---"
ps -o pid,ni,stat,comm -p "$np"

renice 18 -p "$np" &gt;/dev/null 2&gt;&amp;1 || true
echo "--- After renice 18 ---"
ps -o pid,ni,stat,comm -p "$np"

echo "--- Attempt renice 10 (non-root -&gt; denied) ---"
renice 10 -p "$np" 2&gt;&amp;1 || true
kill -TERM "$np" 2&gt;/dev/null || true
wait "$np" 2&gt;/dev/null || true

echo "=== 2C: Hit ulimit -n inside subshell (parent unchanged) ==="
parent_before="$(ulimit -n)"
(
  ulimit -n 20
  echo "subshell ulimit -n = $(ulimit -n)"
  python3 bin/hit-nofile.py
)
echo "parent ulimit -n unchanged: before=$parent_before after=$(ulimit -n)"

echo "=== 2D: Classify 4 Ubuntu VPS alert snapshots ==="
for f in snapshots/vps-alerts/alert-*.txt; do
  awk '
    /^nproc:/         { cores=$2 }
    /^uptime:/        { sub(/^.*load average: /, ""); split($0, a, ","); load1=a[1]+0 }
    /^%Cpu&#92;(s&#92;):/     { for (i=1; i&lt;=NF; i++) { if ($i=="us,") us=$(i-1)+0; if ($i=="wa,") wa=$(i-1)+0; if ($i=="st") st=$(i-1)+0 } }
    /^Mem:/           { for (i=1; i&lt;=NF; i++) { if ($i ~ /^free=/) { free_m=$i; sub(/^free=/, "", free_m) } if ($i ~ /^available=/) { avail=$i; sub(/^available=/, "", avail) } } }
    /^vmstat_line2:/  { for (i=1; i&lt;=NF; i++) { if ($i ~ /^si=/) { si=$i; sub(/^si=/, "", si); si+=0 } if ($i ~ /^so=/) { so=$i; sub(/^so=/, "", so); so+=0 } } }
    /^state_D_count:/ { dcnt=$2+0 }
    /^dmesg_oom:/     { oom=($2 != "none" ? "YES" : "NO") }
    END {
      verdict="HEALTHY"
      if (oom == "YES" || si &gt; 0 || so &gt; 0) verdict="MEMORY_OOM_THRASHING"
      else if (st &gt;= 10)                    verdict="CPU_STEAL_HYPERVISOR"
      else if (wa &gt;= 10 || dcnt &gt;= 3)       verdict="DISK_IO_BOTTLENECK"
      else if (load1 &gt; cores &amp;&amp; us &gt;= 70)   verdict="CPU_BOUND"
      printf "%s | cores=%d load1=%.2f us=%.1f%% wa=%.1f%% st=%.1f%% free=%s avail=%s si/so=%d/%d D=%d oom=%s =&gt; %s&#92;n", &#92;
        FILENAME, cores, load1, us, wa, st, free_m, avail, si, so, dcnt, oom, verdict
    }
  ' "$f"
done

# === Task 3 ===
#!/bin/bash
# Solution script Task 3 — Lab Chapter 5: 128+N, script SIGINT trap, pgrep &amp; kill by port
set -u

echo "=== 3A: Measure 128 + N for 5 classic signals (with set -m) ==="
# shellcheck disable=SC2016
python3 bin/run-hup-default.py /bin/bash -c '
set -m
for s in HUP INT QUIT KILL TERM; do
  sleep 5 &amp; p=$!; sleep 0.1
  kill "-$s" "$p"; wait "$p" 2&gt;/dev/null; rc=$?
  echo "SIG$s -&gt; rc=$rc (kill -l $rc = $(kill -l "$rc"))"
done
' 2&gt;/dev/null

echo "=== 3B: Non-interactive script trap (background job ignores SIGINT, obeys SIGTERM) ==="
# shellcheck disable=SC2016
/bin/bash -c 'sleep 1 &amp; p=$!; sleep 0.1; kill -INT "$p"; wait "$p"; echo "no set -m, after kill -INT -&gt; rc=$? (sleep ran to completion)"'
# shellcheck disable=SC2016
/bin/bash -c 'sleep 10 &amp; p=$!; sleep 0.1; kill -TERM "$p"; wait "$p" 2&gt;/dev/null; echo "no set -m, after kill -TERM -&gt; rc=$? (stopped immediately)"'

echo "=== 3C: Compare pgrep -x vs pgrep -af (Ubuntu) / pgrep -lf (macOS) ==="
/bin/bash -c 'sleep 10; echo labflow_backup_tag' &gt;/dev/null 2&gt;&amp;1 &amp;
sib=$!; sleep 0.2
# Note: Ubuntu (procps) warns when -x pattern &gt; 15 chars (/proc/PID/comm limit)
pgrep -x "labflow_backup_tag" &gt;/dev/null 2&gt;&amp;1 || echo "pgrep -x labflow_backup_tag -&gt; missed (rc=$?, process name is bash)"
# Ubuntu (procps) uses pgrep -af; macOS (BSD) uses pgrep -lf (on Ubuntu, -lf only prints "PID bash")
pgrep -af "labflow_backup_tag" | head -3   # Ubuntu; on macOS run: pgrep -lf "labflow_backup_tag" | head -3
kill -TERM "$sib" 2&gt;/dev/null || true; wait "$sib" 2&gt;/dev/null || true

echo "=== 3D: Renamed Node server (labflow-next) -&gt; pgrep misses -&gt; graceful stop by port 20205 ==="
rm -f run/next-20205.log
node bin/fake-next.js 20205 &gt; run/next-20205.log 2&gt;&amp;1 &amp;
np=$!
tries=0
while [ "$tries" -lt 20 ]; do
  if [ -n "$(bash bin/port-pid.sh 20205)" ]; then
    break
  fi
  sleep 0.1
  tries=$((tries + 1))
done
pgrep -f "fake-next" &gt;/dev/null 2&gt;&amp;1 || echo "pgrep -f fake-next: missed (rc=$?)"
port_pid="$(bash bin/port-pid.sh 20205)"
echo "port 20205 is held by pid=$port_pid (matches node pid? $([ "$port_pid" = "$np" ] &amp;&amp; echo YES || echo NO))"
ps -o pid,comm,args -p "$port_pid"
kill -TERM "$port_pid"; wait "$np" 2&gt;/dev/null; echo "node graceful exit=$?"
cat run/next-20205.log
[ -n "$(bash bin/port-pid.sh 20205)" ] || echo "port 20205 is free"

# === Task 4 runner ===
#!/bin/bash
# Solution test script Task 4 — Lab Chapter 5: graceful trap EXIT/TERM/INT/HUP + immediate shutdown &amp; child cleanup
set -u

echo "=== 4A: Worker WITHOUT trap leaves stale run/demo.lock ==="
rm -f run/demo.lock
bash bin/worker-nontrap.sh &amp;
wp=$!; sleep 0.2
kill -TERM "$wp" 2&gt;/dev/null || true
wait "$wp" 2&gt;/dev/null; echo "worker-nontrap exit=$?"
if [ -f run/demo.lock ]; then
  echo "STALE LOCK STILL EXISTS: run/demo.lock"
  rm -f run/demo.lock
fi

echo "=== 4B: Test scripts/worker-graceful-todo.sh (survives SIGHUP, exits 143 immediately on SIGTERM) ==="
python3 bin/run-hup-default.py bash scripts/worker-graceful-todo.sh &amp;
gp=$!; sleep 0.3

kill -HUP "$gp" 2&gt;/dev/null || true
sleep 0.2
kill -0 "$gp" 2&gt;/dev/null &amp;&amp; echo "after SIGHUP: worker is still alive"

child_before="$(pgrep -P "$gp" 2&gt;/dev/null || true)"
SECONDS=0
kill -TERM "$gp" 2&gt;/dev/null || true
wait "$gp" 2&gt;/dev/null; rc_term=$?
elapsed=$SECONDS
echo "after SIGTERM: exit=$rc_term (kill -l = $(kill -l "$rc_term")) elapsed=&#36;{elapsed}s"

if [ "$elapsed" -lt 2 ]; then
  echo "immediate shutdown: PASS (&#36;{elapsed}s &lt; 2s)"
else
  echo "immediate shutdown: FAIL (&#36;{elapsed}s &gt;= 2s, trap blocked by foreground sleep)"
fi
[ ! -f run/demo.lock ] &amp;&amp; echo "lock removed: run/demo.lock does not exist"
if [ -z "$child_before" ]; then
  echo "FAIL: no child sleep process found before SIGTERM"
elif kill -0 "$child_before" 2&gt;/dev/null; then
  echo "FAIL: child sleep $child_before still alive"
else
  echo "child sleep cleaned up cleanly (pid=$child_before)"
fi

# === Task 5 ===
#!/bin/bash
# Solution script Task 5 — Lab Chapter 5: bare wait trap, per-PID wait &amp; nohup under SIGHUP
set -u

echo "=== 5A: Reproduce bare wait trap (bin/parallel-bare-wait.sh) ==="
bash bin/parallel-bare-wait.sh 2&gt;&amp;1

echo "=== 5B: Wait per PID so ONLY the failing job (exit 3) is flagged ==="
( sleep 0.2; echo "build-api ok" ) &amp; p1=$!
( sleep 0.3; echo "build-web ok" ) &amp; p2=$!
( sleep 0.1; echo "test-suite failed"; exit 3 ) &amp; p3=$!

failed=0
for name_pid in "build-api:$p1" "build-web:$p2" "test-suite:$p3"; do
  name="&#36;{name_pid%%:*}"; pid="&#36;{name_pid#*:}"
  wait "$pid"; rc=$?
  if [ "$rc" -ne 0 ]; then
    echo "FAILED: $name exited with rc=$rc"
    failed=1
  else
    echo "OK: $name exited with rc=0"
  fi
done
echo "fixed_summary_failed=$failed"

echo "=== 5C: Compare plain &amp; vs nohup under SIGHUP ==="
rm -f run/plain.log run/nohup-job.log
(
  python3 bin/run-hup-default.py bash bin/maint-job.sh &gt; run/plain.log 2&gt;&amp;1 &amp;
  plain_pid=$!
  python3 bin/run-hup-default.py nohup bash bin/maint-job.sh &gt; run/nohup-job.log 2&gt;&amp;1 &amp;
  nohup_pid=$!

  sleep 0.3
  kill -HUP "$plain_pid" "$nohup_pid" 2&gt;/dev/null || true
  sleep 0.3

  if kill -0 "$plain_pid" 2&gt;/dev/null; then
    echo "plain &amp; after SIGHUP: alive"
  else
    wait "$plain_pid" 2&gt;/dev/null; rc_plain=$?
    echo "plain &amp; after SIGHUP: DEAD (rc=$rc_plain, sig=$(kill -l "$rc_plain"))"
  fi

  if kill -0 "$nohup_pid" 2&gt;/dev/null; then
    echo "nohup &amp; after SIGHUP: SURVIVED"
    kill -TERM "$nohup_pid" 2&gt;/dev/null || true
    wait "$nohup_pid" 2&gt;/dev/null || true
  else
    echo "nohup &amp; after SIGHUP: DEAD"
  fi
) 2&gt;/dev/null

echo "--- Contents of run/nohup-job.log (both stdout &amp; stderr) ---"
cat run/nohup-job.log</code></pre>
</details>

<h3>🚀 Extra challenge</h3>
<ol>
<li><strong>Live reload on <code>SIGHUP</code> (like nginx):</strong> Modify <code>scripts/worker-graceful-todo.sh</code> so instead of ignoring <code>SIGHUP</code> with <code>trap '' HUP</code>, it catches <code>SIGHUP</code>, re-reads a config value (e.g. <code>INTERVAL=</code>) from <code>run/worker.conf</code>, logs <code>reloaded config: INTERVAL=…</code>, and keeps running without dropping its lock file. <em>Done when:</em> editing <code>run/worker.conf</code> and sending <code>kill -HUP</code> prints the updated value while the PID and <code>run/demo.lock</code> remain unchanged.</li>
<li><strong>Write a reusable <code>bin/graceful-stop-port.sh &lt;port&gt; [grace_seconds]</code> helper:</strong> Accept a port and timeout (default 5s), find the listening PID, send <code>SIGTERM</code>, poll every <code>0.2s</code> with <code>kill -0</code>, print how many seconds shutdown took, and escalate to <code>SIGKILL</code> only after the grace period expires (exiting <code>0</code> if freed cleanly, <code>1</code> if no process listened, <code>2</code> if <code>SIGKILL</code> was needed). <em>Done when:</em> it returns <code>0</code> on <code>fake-next.js</code> (graceful) and returns <code>2</code> on a test script that intentionally ignores <code>SIGTERM</code> (<code>trap '' TERM</code>).</li>
<li><strong>Linux container PID 1 &amp; OOM lab (Ubuntu/WSL2 with Docker):</strong> Run block 4 in the 🐧 Linux-only section on your own Docker host: spawn an orphaned child inside <code>lab5-noinit</code> vs <code>lab5-init</code> via <code>docker exec</code>, compare <code>ps --ppid 1</code> and <code>zombie_count</code>, run the 64 MB OOM container, inspect <code>OOMKilled</code> + <code>ExitCode</code>, and clean up with <code>docker rm -f lab5-noinit lab5-init lx05-oom</code>. <em>Done when:</em> you observe <code>zombie_count=1</code> in <code>lab5-noinit</code> vs <code>zombie_count=0</code> in <code>lab5-init</code>, observe <code>true 137</code> from <code>docker inspect</code> on <code>lx05-oom</code>, remove all 3 containers, and explain how <code>init: true</code> in <code>compose.yaml</code> prevents zombie buildup and 10-second <code>docker stop</code> delays.</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p>In real backend/DevOps roles (including FPT Software OJT and operating your own VPS like cuongthai.com), Chapter 5 shows up every single week: debugging why a container exited with <code>137</code> at 3 AM, triaging whether a slow API is CPU-bound, disk-bound, swapping, or suffering noisy-neighbor CPU steal, stopping a stuck port cleanly during deploys, and running long database migrations inside <code>tmux</code> so campus/office Wi-Fi drops do not leave a half-migrated schema.</p>
<ul>
<li><strong>Interview Q1: "A container or Node.js process on production vanished with exit code 137 and nothing in app logs. What happened and how do you verify?"</strong><br><em>Sample answer:</em> "<code>137 = 128 + 9</code> means it was killed by <code>SIGKILL</code> — uncatchable, so the app never had a chance to log anything. The top two causes are the Linux OOM killer (out of memory / cgroup limit) or an orchestrator/<code>docker stop</code> grace-period timeout after the app ignored <code>SIGTERM</code>. I verify immediately with <code>dmesg -T | grep -i 'killed process'</code>, <code>journalctl -k</code>, or <code>docker inspect</code> (<code>State.OOMKilled</code>), then check RSS trends and add a <code>SIGTERM</code> handler plus proper memory limits."</li>
<li><strong>Interview Q2: "<code>free -h</code> shows only 150 MiB free out of 8 GiB RAM, and load average is 8.0 on a 4-core VPS while CPU idle is 65%. What is actually wrong?"</strong><br><em>Sample answer:</em> "Low <code>free</code> RAM by itself is normal — I check <code>available</code> and <code>vmstat</code> <code>si/so</code> (from line 2 onward) to see if memory is truly tight. Meanwhile, load 8.0 on 4 cores with 65% idle CPU is a classic disk/network I/O bottleneck, because Linux counts uninterruptible sleep (<code>D</code> state) in load average. I check <code>%Cpu(s)</code> <code>wa</code>, count <code>D</code> processes, and inspect disk I/O (<a href="/courses/linux-bash/learn?lessonSlug=lnx-12-3-no-cham">Chapter 12</a>) instead of scaling CPU."</li>
<li><strong>Interview Q3: "You see 50 zombie (<code>Z</code>) processes in <code>ps aux</code>. Will <code>kill -9</code> clear them? Why or why not?"</strong><br><em>Sample answer:</em> "No — a zombie has already exited and freed its memory; only its exit status remains in the process table waiting for its parent to call <code>wait()</code>. You must find the parent via <code>ps -o ppid= -p &lt;zpid&gt;</code> and fix or restart the parent. Once the parent dies, PID 1 adopts and reaps the zombies — which is why containers need <code>--init</code> (<code>tini</code>) when the main app does not reap orphans."</li>
</ul>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">PID / PPID</span><span class="v">Process ID and Parent Process ID — every running process sits in one tree rooted at PID 1 (<code>systemd</code> on Linux, <code>launchd</code> on macOS).</span></div>
<div class="kv"><span class="k">Zombie (<code>Z</code> / <code>&lt;defunct&gt;</code>)</span><span class="v">A dead child whose exit status has not yet been reaped by its parent via <code>wait()</code>; immune to <code>kill -9</code>.</span></div>
<div class="kv"><span class="k">Load average</span><span class="v">1-, 5-, and 15-minute average demand queue (running + runnable + Linux <code>D</code>-state I/O waiters); always divide by core count.</span></div>
<div class="kv"><span class="k"><code>wa</code> (iowait) &amp; <code>st</code> (steal)</span><span class="v">CPU time spent waiting on disk I/O (<code>wa</code>) or taken by the VPS hypervisor for other tenants (<code>st</code>).</span></div>
<div class="kv"><span class="k">Available memory &amp; OOM killer</span><span class="v">Reclaimable RAM (<code>free</code> + drop-ready <code>buff/cache</code>); when exhausted, the kernel sends uncatchable <code>SIGKILL</code> (exit <code>137</code>).</span></div>
<div class="kv"><span class="k"><code>ulimit -n</code> / <code>EMFILE</code></span><span class="v">Per-process open file descriptor ceiling (soft/hard); exceeding it triggers <code>[Errno 24] Too many open files</code>.</span></div>
<div class="kv"><span class="k">Exit code <code>128 + N</code></span><span class="v">Shell convention for signal death: <code>129</code> HUP, <code>130</code> INT, <code>137</code> KILL/OOM, <code>143</code> TERM (decoded via <code>kill -l</code>).</span></div>
<div class="kv"><span class="k">Session / <code>SIGHUP</code> / <code>tmux</code></span><span class="v">Closing a terminal sends <code>SIGHUP</code> to the session; detach with <code>nohup</code>/<code>disown -h</code>/<code>tmux</code>, or use <code>systemd</code> to survive reboots.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Inspect processes accurately with <code>ps -o</code> (prefer <code>etime</code> over <code>TIME</code>, <code>RSS</code> over <code>VSZ</code>), reap zombies via their parent (<code>ps -o ppid=</code>), and audit <code>/proc/PID/</code> on Linux to catch <code>(deleted)</code> open files.</li>
<li>Triage servers in 30 seconds by reading load average ÷ CPU cores, <code>wa</code>/<code>st</code>, memory <code>available</code>, <code>vmstat</code> <code>si/so</code> (skip line 1), and <code>dmesg</code> OOM entries — never panic over low <code>free</code> RAM alone.</li>
<li>Decode <code>128 + N</code> with <code>kill -l</code>, use signal names across macOS/Linux, always inspect with <code>pgrep</code> before <code>pkill -f</code>, and stop renamed servers by port (Linux: <code>ss -ltnp 'sport = :PORT'</code>; macOS: <code>lsof -tiTCP:PORT -sTCP:LISTEN</code>) using <code>TERM → wait → KILL</code> escalation.</li>
<li>Write graceful Bash workers with <code>trap cleanup EXIT</code>, explicit signal traps, and <code>sleep … &amp; wait</code> so lock files and child jobs never leak.</li>
<li>Wait on parallel background jobs per PID (never a bare <code>wait</code> before checking PIDs), place <code>2&gt;&amp;1</code> before <code>&amp;</code>, use <code>tmux</code> for long interactive remote work, and move permanent services to <code>systemd</code> (<a href="/courses/linux-bash/learn?lessonSlug=lnx-11-1-systemd-unit">Chapter 11</a>).</li>
</ul>

<a class="link-card" href="https://man7.org/linux/man-pages/dir_section_1.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Linux man-pages — Section 1 (ps, top, pgrep, pkill, nice, renice, nohup, kill)</span><span class="lc-sub">Official reference for every user-space process inspection, priority, and signal-sending command practised in this lab.</span></span>
</a>
<a class="link-card" href="https://man7.org/linux/man-pages/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Linux man-pages project — signal(7), proc(5), credentials(7), fork(2), execve(2)</span><span class="lc-sub">Authoritative kernel manuals explaining signal masks, /proc/PID files, process groups/sessions, and how fork + exec + wait create every process.</span></span>
</a>
<a class="link-card" href="https://www.gnu.org/software/bash/manual/bash.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐚</span>
  <span class="lc-body"><span class="lc-title">GNU Bash Reference Manual — Job Control, Signals, trap, wait &amp; ulimit</span><span class="lc-sub">Official Bash specification covering non-interactive SIGINT ignoring, trap execution between commands, wait status retention, and ulimit builtins.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Lab thực hành · Tiến trình, chẩn đoán tải/RAM, tín hiệu &amp; chạy nền</span>
<h2>Kiểm soát tiến trình, chẩn đoán cảnh báo tải/RAM và sửa lỗi tín hiệu–job cho LabFlow</h2>
<p class="lead">Đưa toàn bộ kỹ năng Chương 5 vào một ca diễn tập sự cố tối thứ Sáu trên dự án LabFlow: đọc cây tiến trình sống và thu dọn một xác sống (zombie) thật qua tiến trình cha thay vì gõ <code>kill -9</code> vô ích, phân loại bốn cảnh báo sức khoẻ VPS Ubuntu (nghẽn CPU, nghẽn đĩa <code>wa</code>, OOM mã <code>137</code> và bị cướp CPU <code>st</code>) kèm thử <code>nice</code>/<code>renice</code> và <code>ulimit -n</code>, giải mã mã thoát <code>128 + N</code> và dừng server Node.js tự đổi tên theo cổng, viết worker tắt êm bằng <code>trap</code> dọn sạch file khoá lẫn tiến trình con, gỡ bẫy <code>wait</code> trần và kiểm chứng <code>nohup</code> dưới <code>SIGHUP</code>, rồi sửa bốn lỗi tiến trình/tín hiệu thật trong một script deploy đang hỏng.</p>

<h3>🎬 Bối cảnh</h3>
<p>Ngay sau đợt siết quyền ở Lab Chương 4 cho đồ án SWP391 <strong>LabFlow</strong> (Express + TypeScript + Next.js + Prisma + PostgreSQL + Redis sau nginx trên một VPS Ubuntu 24.04), bài kiểm thử tải tối thứ Sáu đã làm nổ ra một loạt sự cố về tiến trình và tài nguyên:</p>
<blockquote><p>"Một worker cứ để lại tiến trình <code>&lt;defunct&gt;</code> (xác sống) mà bạn cùng nhóm bấm <code>kill -9</code> chục lần vẫn không mất. Trên VPS gửi về bốn ảnh chụp cảnh báo — có người hoảng lên vì RAM <code>free</code> tụt còn 182 MiB, một dịch vụ khác tự biến mất với <code>Exited (137)</code> mà không kịp ghi log, còn dịch vụ thứ ba báo <code>Too many open files</code>. Dưới máy dev, Next.js tự đổi tên tiến trình thành <code>labflow-next (v2.1.0)</code> khiến <code>pkill -f</code> bắn trượt và để kẹt cổng <code>EADDRINUSE</code>. Cuối cùng, script <code>scripts/deploy-runner-broken.sh</code> vừa viết trượt sạch cả 4 bài kiểm: ba bước build song song đều xanh mà vẫn báo lỗi mã <code>127</code>, worker giữ khoá để sót <code>run/release.lock</code> khi nhận <code>SIGTERM</code>, server cũ không chịu nhả cổng <code>20206</code>, và job nền dọn log chết ngay khi nhận <code>SIGHUP</code> trong khi lại làm rò stderr ra màn hình."</p></blockquote>
<p>Thời lượng dự kiến: <strong>60–90 phút</strong>. Mọi nhiệm vụ chạy sống đều gói gọn trong thư mục cô lập <code>~/lab-lnx-5</code>, <strong>không dùng <code>sudo</code></strong>, không gọi <code>docker</code>, và chỉ mở cổng thử cục bộ (<code>20205</code>–<code>20206</code> trên <code>127.0.0.1</code>) có sẵn cầu chì tự tắt.</p>
<p>Lab này luyện trọn bộ 4 bài nền của Chương 5: <a href="/courses/linux-bash/learn?lessonSlug=lnx-5-1-tien-trinh-la-gi">5.1 — Tiến trình là gì, và nhìn vào nó bằng cách nào</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-5-2-top-tai-bo-nho">5.2 — Nhìn một hệ thống đang chạy: top, tải trung bình và bộ nhớ</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-5-3-tin-hieu">5.3 — Tín hiệu: Ctrl-C thật ra gửi cái gì</a>, và <a href="/courses/linux-bash/learn?lessonSlug=lnx-5-4-job-chay-nen">5.4 — Job, chạy nền, và sống sót khi terminal đóng lại</a>.</p>

<div class="note-ct"><p><strong>Sự cố thật từ cuongthai.com đứng sau lab này:</strong> Trên <strong>cuongthai.com</strong> (Cloudflare → nginx → Docker Compose trên một VPS 6 GB RAM), kiến thức Chương 5 giải thích trực tiếp ba sự cố thật: (1) dựng ảnh Docker song song ngay trên VPS 6 GB từng bị OOM killer (kẻ giết khi hết bộ nhớ) hành quyết với <code>Exited (137)</code> (= <code>128 + 9</code>, <code>SIGKILL</code>), đó là lý do việc dựng ảnh được chuyển về máy nhà 12 nhân / 31 GB còn VPS chỉ kéo ảnh về và tráo container; (2) ngày <strong>06/07/2026</strong>, hai lượt deploy chạy đua tạo lại container backend đã gây <code>Exited (137)</code> kèm container mồ côi; và (3) lỗi <code>Upstream stream ended without a terminal response event</code> từng suýt bị đổ oan là "model AI hỏng" cho tới khi kiểm cái gì đang chạy chồng mới thấy một phép đo khác đang tranh tải. Muốn đào sâu tầng nhân và tắt êm trên VPS, xem thêm <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-8-4-exit137">OS for Developers 8.4 (sự cố exit 137)</a> và <a href="/courses/deploy-vps/learn?lessonSlug=deploy-3-2-tat-tu-te">Deploy lên VPS 3.2 (tắt tử tế)</a>.</p></div>

<div class="callout ok"><p><strong>Năm liên tưởng đời thường để giữ trong đầu suốt lab:</strong> (1) <strong>Tiến trình &amp; Xác sống (zombie)</strong>: tiến trình là một nhân viên đang làm ca mang số thẻ <code>PID</code> dưới quản lý <code>PPID</code>; <em>xác sống</em> (<code>Z</code>) là người đã hết ca và ra về rồi, chỉ còn tờ phiếu chấm công treo trên bảng chờ quản lý ký nhận (<code>wait()</code>) — gọi bộ đàm đuổi việc tờ phiếu đó bằng <code>kill -9</code> chẳng có tác dụng gì, phải gọi người quản lý. (2) <strong>Tải trung bình (load average)</strong>: chiều dài hàng xếp chờ ở quầy thu ngân siêu thị có <code>nproc</code> nhân viên — tải <code>4,0</code> trên 4 nhân nghĩa là 4 quầy đều có khách và không ai phải chờ (100% công suất, KHÔNG phải quá tải 400%!), còn tải <code>11,2</code> mà CPU rỗi nghĩa là khách kẹt chờ máy quẹt thẻ hỏng (trạng thái <code>D</code> / chờ đĩa). (3) <strong>RAM <code>buff/cache</code> so với <code>available</code></strong>: <code>buff/cache</code> là mặt bàn đang mượn để trải sẵn sách tham khảo — nhìn <code>free</code> thấy gần bằng 0 nhưng <code>available</code> mới là phần mặt bàn bạn dọn sạch được trong một giây khi có việc mới. (4) <strong>Tín hiệu (signal)</strong>: cuộc gọi bộ đàm — <code>SIGTERM</code> là "nhờ đóng quầy, lưu sổ rồi về", <code>SIGHUP</code> là "đứt đường dây / đọc lại thực đơn", còn <code>SIGKILL</code> là giật thẳng cầu dao tổng không cho dọn gì. (5) <strong><code>&amp;</code> · <code>nohup</code> · <code>tmux</code> · <code>systemd</code></strong>: <code>&amp;</code> giúp rảnh tay trong ca của bạn; <code>nohup</code>/<code>disown</code> giúp việc chạy tiếp khi bạn rời phòng; <code>tmux</code> là một bàn làm việc sống trên máy chủ để đi ra rồi quay lại ngồi đúng chỗ cũ; còn <code>systemd</code> (<a href="/courses/linux-bash/learn?lessonSlug=lnx-11-1-systemd-unit">Chương 11</a>) là quản lý trực 24/7 tự dựng dịch vụ dậy kể cả sau khi mất điện.</p></div>

<div class="callout warn"><p><strong>Góc nhìn an ninh &amp; kẻ xấu:</strong> Ba chiêu tấn công kinh điển gắn liền với Chương 5: (1) <strong>giả mạo tên tiến trình</strong> — mã độc đào coin hay tiến trình lạ tự sửa <code>argv[0]</code> / <code>process.title</code> thành <code>nginx</code> hay <code>systemd</code> để qua mắt lệnh <code>ps</code>/<code>pkill</code> ngây thơ (bị vạch mặt khi dò theo cổng bằng <code>lsof</code>/<code>ss</code> và đọc liên kết file nhị phân thật <code>/proc/PID/exe</code> trên Linux); (2) <strong>xoá file ngay sau khi chạy</strong> — kẻ xấu chạy payload rồi <code>rm</code> ngay để <code>ls</code> không thấy gì, nhưng <code>/proc/PID/fd/</code> và <code>/proc/PID/exe</code> vẫn phơi chữ <code>(deleted)</code>; và (3) <strong>vắt kiệt tài nguyên (DoS)</strong> — fork bomb làm cạn bảng PID nếu không có trần <code>ulimit -u</code>, còn rò rỉ bộ mô tả file làm sập API bằng <code>EMFILE</code> (<code>Errno 24</code>) ngay cả khi CPU và RAM còn dư.</p></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Nhiệm vụ 1</span><span class="lz-t">Cây &amp; xác sống</span><span class="lz-d">Đọc <code>$$</code>/<code>$PPID</code>/PID 1, đẩy <code>S → T → S</code>, chứng minh <code>kill -9</code> bất lực với xác sống, dọn qua cha, soi <code>/proc</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 2</span><span class="lz-t">Tải, RAM &amp; ulimit</span><span class="lz-d">Thử <code>nice</code>/<code>renice</code>, chạm <code>Errno 24</code> trong subshell, và phân loại 4 cảnh báo VPS Ubuntu bằng <code>awk</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 3</span><span class="lz-t">Tín hiệu &amp; cổng</span><span class="lz-d">Đo <code>128+N</code>, chứng minh bẫy <code>SIGINT</code> trong script, so <code>pgrep -x</code> vs <code>-lf</code>, tắt êm server Node đổi tên trên cổng <code>20205</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 4</span><span class="lz-t">Tắt êm với trap</span><span class="lz-d">Thấy file khoá sót khi thiếu <code>trap</code>, rồi hoàn thiện <code>worker-graceful-todo.sh</code> để xử lý tín hiệu và dọn dẹp tức thì.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 5</span><span class="lz-t">wait &amp; nohup</span><span class="lz-d">Tái hiện &amp; sửa bẫy <code>wait</code> trần (mã <code>127</code>), chứng minh <code>&amp;</code> vs <code>nohup</code> khi gặp <code>SIGHUP</code>, luyện <code>Ctrl-Z</code>/<code>tmux</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 6</span><span class="lz-t">Sửa deploy script</span><span class="lz-d">Chẩn đoán &amp; sửa 4 lỗi Chương 5 trong <code>scripts/deploy-runner-broken.sh</code> (2 <code>TODO</code>, 2 không gắn nhãn) → đạt 4/4 PASS.</span></div>
</div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 4 · Sống sót &amp; phiên (5.4)</span><span class="lz-v">Điều khiển job (<code>Ctrl-Z</code>, <code>jobs</code>, <code>bg</code>, <code>fg</code>), song song <code>$!</code> + <code>wait</code> từng PID, tách rời khỏi SIGHUP (<code>nohup</code>, <code>disown -h</code>, <code>setsid</code>, <code>tmux</code>), <code>systemd</code> qua khởi động lại.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 · Tín hiệu &amp; tắt êm (5.3)</span><span class="lz-v">Thang leo <code>SIGTERM</code> → chờ → <code>SIGKILL</code>, mã thoát <code>128+N</code>, <code>trap</code> + <code>&amp; wait</code>, dừng tiến trình đổi tên theo cổng (<code>lsof</code>/<code>ss</code>).</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · Tài nguyên hệ thống (5.2)</span><span class="lz-v">Tải trung bình ÷ <code>nproc</code>, <code>%Cpu(s)</code> (<code>us</code>/<code>wa</code>/<code>st</code>), <code>nice</code>/<code>renice</code>, RAM <code>available</code> vs <code>free</code>, swap <code>si</code>/<code>so</code>, OOM killer (<code>137</code>), <code>ulimit -n</code> (<code>EMFILE</code>).</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 1 · Mô hình tiến trình (5.1)</span><span class="lz-v">Cây PID/PPID gốc PID 1, <code>fork → nối fd → exec → wait</code>, năm trạng thái <code>R/S/D/T/Z</code>, thu dọn xác sống, <code>/proc/PID/</code> trên Linux.</span></div>
</div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<p>Làm xong lab này, bạn có thể tự tin nói:</p>
<ul>
<li>Tôi đọc được cây cha–con, phân biệt <code>TIME</code> với <code>etime</code>, đảo qua lại <code>S</code>/<code>T</code>, giải thích được vì sao <code>kill -9</code> không diệt được xác sống <code>Z</code>, và kiểm toán được <code>/proc/PID/status</code> cùng file <code>(deleted)</code> đang mở.</li>
<li>Tôi phân loại được một máy chủ chậm hay vừa sập trong 30 giây bằng tải trung bình chia số nhân, cột <code>wa</code> và <code>st</code>, RAM <code>available</code>, <code>si</code>/<code>so</code> và log OOM <code>dmesg</code> — đồng thời tự thử được giới hạn <code>nice</code>/<code>renice</code> và <code>Errno 24</code> (<code>ulimit -n</code>).</li>
<li>Tôi giải mã được mọi mã thoát <code>128 + N</code> bằng <code>kill -l</code>, tránh được bẫy <code>SIGINT</code> trong script và bẫy <code>pkill -f</code>, và dừng gọn một server tự đổi tên theo đúng cổng bằng thang leo thay vì vớ ngay <code>kill -9</code>.</li>
<li>Tôi viết được một worker Bash tắt êm bằng bẫy tín hiệu để file khoá lẫn tiến trình con luôn được dọn sạch tức thì khi nhận <code>SIGTERM</code>/<code>SIGINT</code> mà không bị treo chờ, đồng thời sống qua <code>SIGHUP</code>.</li>
<li>Tôi biết chờ các job song song theo từng PID (tránh bẫy <code>wait</code> trần trả mã <code>127</code>), đặt <code>2&gt;&amp;1</code> trước dấu <code>&amp;</code>, giữ job sống qua <code>SIGHUP</code> bằng <code>nohup</code>/<code>disown -h</code>/<code>tmux</code>, và biết lúc nào phải đưa dịch vụ sang <code>systemd</code>.</li>
</ul>
<div class="callout ok"><p><strong>Đạt khi (toàn bộ lab):</strong></p>
<ul>
<li><strong>Nhiệm vụ 1:</strong> Đẩy được <code>sleep</code> qua <code>S → T → S</code>, chứng minh <code>kill -9</code> giữ nguyên dòng <code>Z</code>/<code>&lt;defunct&gt;</code> còn dừng cha thì PID 1 thu dọn sạch, và lọc ra đúng 2 PID (<code>813</code> và <code>5012</code>) đang giữ file log <code>(deleted)</code> trong <code>snapshots/proc-deleted-fds.txt</code>.</li>
<li><strong>Nhiệm vụ 2:</strong> Nâng <code>NI</code> lên <code>18</code> rồi thấy <code>Permission denied</code> khi thử hạ về <code>10</code>, chạm <code>[Errno 24] Too many open files</code> trong subshell <code>ulimit -n 20</code> mà không đổi trần của shell cha, và phân loại đúng cả 4 cảnh báo VPS (<code>CPU_BOUND</code>, <code>DISK_IO_BOTTLENECK</code>, <code>MEMORY_OOM_THRASHING</code>, <code>CPU_STEAL_HYPERVISOR</code>).</li>
<li><strong>Nhiệm vụ 3:</strong> Đo được đủ 5 mã <code>129/130/131/137/143</code> với <code>set -m</code>, chứng minh <code>sleep</code> chạy nền lờ <code>kill -INT</code> khi thiếu <code>set -m</code>, xác nhận <code>pgrep</code> hụt <code>fake-next</code> sau khi đổi <code>process.title</code>, và tắt êm nó theo cổng <code>20205</code> (mã <code>0</code>, cổng trống).</li>
<li><strong>Nhiệm vụ 4:</strong> File <code>scripts/worker-graceful-todo.sh</code> bạn sửa sống sót qua <code>SIGHUP</code>, thoát dưới 2 giây với mã <code>143</code> khi nhận <code>SIGTERM</code> (và <code>130</code> khi bấm <code>Ctrl-C</code> / <code>SIGINT</code> ở tiền cảnh), xoá sạch <code>run/demo.lock</code>, và dọn gọn tiến trình con <code>sleep 20</code>.</li>
<li><strong>Nhiệm vụ 5 &amp; Nhiệm vụ 6:</strong> Sửa bẫy <code>wait</code> trần để chỉ <code>test-suite</code> báo mã <code>3</code>, chứng minh <code>nohup</code> sống qua <code>SIGHUP</code> và ghi đủ stderr vào <code>run/nohup-job.log</code> trong khi <code>&amp;</code> trần chết mã <code>129</code>, và sửa trọn 4 lỗi trong <code>scripts/deploy-runner-broken.sh</code> để in <code>PASS=4 FAIL=0</code> và thoát mã <code>0</code>.</li>
</ul></div>

<h3>🧰 Chuẩn bị</h3>
<p><strong>Tương thích hệ điều hành:</strong> Cả 6 nhiệm vụ thực hành đều chạy thật trên <strong>macOS</strong> (<code>/bin/bash</code> 3.2.57, công cụ BSD <code>ps</code>/<code>renice</code>/<code>pgrep</code>, <code>lsof</code>, Node 22+, Python 3) lẫn <strong>Ubuntu / WSL2</strong> (đã kiểm trên 26.04: <code>bash</code> 5.3, procps, <code>ss</code>, Node 22, Python 3; 24.04 dùng <code>bash</code> 5.2). Chú ý sáu khác biệt OS thật được xử lý tường minh trong bài: (1) <strong>PID 1 &amp; <code>/proc</code></strong>: Ubuntu dùng <code>systemd</code> và có <code>/proc/PID/</code>, còn macOS dùng <code>/sbin/launchd</code> và KHÔNG có <code>/proc</code> (Nhiệm vụ 1 kiểm toán ảnh chụp <code>/proc</code> để chạy được mọi nơi); (2) <strong>đếm nhân CPU</strong>: Ubuntu có <code>nproc</code> còn macOS dùng <code>sysctl -n hw.ncpu</code> — <code>bin/cpu-count.sh</code> bọc sẵn cả hai; (3) <strong>bẫy cờ của <code>renice</code></strong>: trên Linux GNU, cả <code>renice -n 18 -p PID</code> lẫn <code>renice 18 -p PID</code> đều đặt độ nhã nhặn BẰNG 18, còn trên macOS BSD thì <code>-n 18</code> là <em>cộng thêm</em> (<code>+18</code>)! Gõ <code>renice 18 -p PID</code> (không <code>-n</code>) đặt mức tuyệt đối <code>18</code> chạy đúng cả hai hệ điều hành; (4) <strong>số hiệu tín hiệu</strong>: <code>HUP=1, INT=2, QUIT=3, KILL=9, TERM=15</code> giống nhau mọi nơi, còn <code>STOP/TSTP/CONT/USR1</code> mang số khác giữa Linux và macOS — luôn gọi theo <em>tên</em> (<code>-TERM</code>, <code>-STOP</code>, <code>-CONT</code>); (5) <strong>cờ <code>pgrep</code> &amp; tổ tiên</strong>: trên Ubuntu <code>pgrep -af</code> in cả dòng lệnh và KHÔNG loại shell cha (nên <code>bash -c 'pkill -f "sleep 9999"'</code> tự giết mình với mã <code>143</code>!), còn trên macOS BSD <code>pgrep -lf</code> in dòng lệnh và mặc định loại tổ tiên trừ khi thêm <code>-a</code>; và (6) <strong>công cụ chỉ có trên Linux</strong> (<code>/proc</code>, <code>ps --forest</code>, <code>top -bn1</code>, <code>free -h</code>, <code>vmstat</code>, <code>ss</code>, <code>fuser -k</code>, <code>prlimit</code>, <code>dmesg</code>, <code>setsid</code>, <code>docker --init</code>) được luyện qua ảnh chụp ở Nhiệm vụ 1–2 và gom riêng ở mục <strong>🐧 Chỉ Linux</strong> cuối phần Các nhiệm vụ. Mọi khối output mong đợi của Nhiệm vụ 1–6 bên dưới là kết quả chạy thật trên <strong>Ubuntu 26.04 (WSL2), <code>bash</code> 5.3, Node 22, tài khoản thường, không <code>sudo</code></strong> — PID, <code>uptime</code>, tải máy và số nhân CPU trên máy bạn sẽ khác.</p>
<p>Nếu terminal trên macOS mở mặc định bằng <code>zsh</code> (dấu nhắc kết thúc bằng <code>%</code>), hãy gõ <code>bash</code> trước khi bắt đầu. Làm mọi bước bên trong <code>~/lab-lnx-5</code>. Không cần <code>sudo</code> ở bất kỳ đâu trong Nhiệm vụ 1–6.</p>

<p><strong>1. Kiểm tra đủ công cụ trước khi dựng lab.</strong> Đảm bảo máy có sẵn <code>bash</code>, <code>node</code>, <code>python3</code> và <code>ss</code> (trên macOS là <code>lsof</code>). Lệnh dưới phải in ra mỗi công cụ một đường dẫn; công cụ nào không có dòng nào là đang thiếu. Ubuntu/WSL2 mới cài thường thiếu <code>node</code>. Nếu không có công cụ xem cổng thì kết quả rỗng rất dễ bị hiểu nhầm là "cổng trống", nên script deploy của Nhiệm vụ 6 cũng dừng sớm khi thiếu cả hai:</p>
<pre><code class="language-bash">command -v bash node python3 ss   # macOS: command -v bash node python3 lsof
# Nếu thiếu món nào trên Ubuntu/WSL2, cài trước bằng:
# sudo apt-get update &amp;&amp; sudo apt-get install -y nodejs python3 iproute2 procps psmisc</code></pre>

<p><strong>2. Dựng trọn bộ khởi đầu ngay trên máy bạn.</strong> Sao chép và chạy một khối lệnh duy nhất bên dưới — nó tạo <code>~/lab-lnx-5-setup</code> chứa đủ ba script khởi đầu (<code>worker-graceful-todo.sh</code>, <code>deploy-runner-broken.sh</code>, <code>chuan-bi.sh</code>), dựng thư mục sân tập <code>~/lab-lnx-5</code> rồi đi thẳng vào đó:</p>
<pre><code class="language-bash">mkdir -p ~/lab-lnx-5-setup &amp;&amp; cd ~/lab-lnx-5-setup

cat &gt; worker-graceful-todo.sh &lt;&lt;'WORKER_TODO_EOF'
#!/bin/bash
# Khung khoi dau cho Nhiem vu 4 — Lab Chuong 5 (worker tat em bang trap)
# Yeu cau:
#   - Tao file khoa run/demo.lock chua PID hien tai ($$)
#   - # TODO 1: bo qua SIGHUP de lenh reload/gac may khong cat ngang cong viec
#   - # TODO 2: bat SIGTERM (thoat ma 143) va SIGINT (thoat ma 130)
#   - # TODO 3: khi thoat theo BAT KY duong nao (EXIT), in thong bao don dep,
#               xoa run/demo.lock va dung tien trinh con sleep dang cho (neu con)
#   - # TODO 4: cho 20 giay theo cach de tin hieu ngat duoc NGAY LAP TUC
#               (khong bi treo den het 20 giay)

set -u

LOCK_FILE="run/demo.lock"

mkdir -p run
echo "$$" &gt; "$LOCK_FILE"
echo "worker started (pid=$$, lock=$LOCK_FILE)"

# TODO 1..4: hoan thien cac dong xu ly tin hieu, don dep va cho o ben duoi
sleep 20
echo "worker finished normally"
WORKER_TODO_EOF

cat &gt; deploy-runner-broken.sh &lt;&lt;'DEPLOY_BROKEN_EOF'
#!/bin/bash
# Script chay deploy BI HONG (co y) cho Nhiem vu 6 — Lab Chuong 5
# Chay tu thu muc goc cua lab (vd: bash scripts/deploy-runner-broken.sh)
# Co 4 loi that cua Chuong 5: 2 loi gan nhan TODO, 2 loi KHONG gan nhan de ban tu chan doan tu output!

set -u

SCRIPT_DIR="$(cd "$(dirname "$0")" &amp;&amp; pwd)"
LAB_DIR="$(cd "$SCRIPT_DIR/.." &amp;&amp; pwd)"
cd "$LAB_DIR" || exit 1

if ! command -v ss &gt;/dev/null 2&gt;&amp;1 &amp;&amp; ! command -v lsof &gt;/dev/null 2&gt;&amp;1; then
  echo "LOI: thieu ss (Ubuntu/WSL2: sudo apt-get install -y iproute2) hoac lsof (macOS co san)" &gt;&amp;2
  exit 1
fi

mkdir -p run
SRV_PID=""
MAINT_PID=""

# Don dep moi truong sau khi kiem tra de khong de sot tien trinh nen tren may nguoi hoc
cleanup_harness() {
  if [ -n "$SRV_PID" ] &amp;&amp; kill -0 "$SRV_PID" 2&gt;/dev/null; then
    kill -TERM "$SRV_PID" 2&gt;/dev/null || true
    wait "$SRV_PID" 2&gt;/dev/null || true
  fi
  if [ -n "$MAINT_PID" ] &amp;&amp; kill -0 "$MAINT_PID" 2&gt;/dev/null; then
    kill -TERM "$MAINT_PID" 2&gt;/dev/null || true
    wait "$MAINT_PID" 2&gt;/dev/null || true
  fi
}
trap cleanup_harness EXIT

PASS_COUNT=0
FAIL_COUNT=0

echo "=== Bat dau kiem tra deploy LabFlow v2.1 ==="

# ------------------------------------------------------------------
# PHAN 1: Chay 3 buoc kiem tra truoc deploy song song
# TODO 1: ca 3 buoc deu thanh cong (exit 0) nhung script van bao failed=2
#         kem loi "wait: pid ... is not a child of this shell"
# ------------------------------------------------------------------
( sleep 0.2; echo "  [build] api-build ok" ) &amp;
p1=$!
( sleep 0.3; echo "  [build] web-build ok" ) &amp;
p2=$!
( sleep 0.1; echo "  [build] migrate-check ok" ) &amp;
p3=$!

wait
build_fail=0
for p in "$p1" "$p2" "$p3"; do
  if ! wait "$p"; then
    build_fail=$((build_fail + 1))
  fi
done
if [ "$build_fail" -eq 0 ]; then
  echo "CHECK 1 [parallel-wait]: PASS (failed=0)"
  PASS_COUNT=$((PASS_COUNT + 1))
else
  echo "CHECK 1 [parallel-wait]: FAIL (failed=$build_fail)"
  FAIL_COUNT=$((FAIL_COUNT + 1))
fi

# ------------------------------------------------------------------
# PHAN 2: Worker giu khoa release can tat em khi nhan SIGTERM
# TODO 2: khi gui SIGTERM, worker khong don run/release.lock
#         (hoac khong phan hoi ngay vi bi chan trong lenh sleep tien canh)
# ------------------------------------------------------------------
rm -f run/release.lock
bash -c '
  touch run/release.lock
  sleep 15
  echo "done"
' &amp;
wp=$!
sleep 0.2
kill -TERM "$wp" 2&gt;/dev/null || true
sleep 0.3
if kill -0 "$wp" 2&gt;/dev/null; then
  kill -KILL "$wp" 2&gt;/dev/null || true
  wait "$wp" 2&gt;/dev/null || true
  echo "CHECK 2 [graceful-lock]: FAIL (worker did not stop cleanly)"
  FAIL_COUNT=$((FAIL_COUNT + 1))
elif [ -f run/release.lock ]; then
  wait "$wp" 2&gt;/dev/null || true
  echo "CHECK 2 [graceful-lock]: FAIL (run/release.lock was left behind)"
  FAIL_COUNT=$((FAIL_COUNT + 1))
else
  wait "$wp" 2&gt;/dev/null || true
  echo "CHECK 2 [graceful-lock]: PASS (worker stopped cleanly and removed run/release.lock)"
  PASS_COUNT=$((PASS_COUNT + 1))
fi
rm -f run/release.lock

# ------------------------------------------------------------------
# PHAN 3: Dung server cu dang giu cong 20206 truoc khi bat ban moi
# (Khong gan nhan TODO — doc output de tu chan doan)
# ------------------------------------------------------------------
node bin/fake-next.js 20206 &gt; run/next-20206.log 2&gt;&amp;1 &amp;
SRV_PID=$!
tries=0
while [ "$tries" -lt 20 ]; do
  if [ -n "$(bash bin/port-pid.sh 20206)" ]; then
    break
  fi
  sleep 0.1
  tries=$((tries + 1))
done

pkill -f "fake-next" 2&gt;/dev/null || true
sleep 0.3

if [ -z "$(bash bin/port-pid.sh 20206)" ]; then
  echo "CHECK 3 [stop-by-port]: PASS (port 20206 freed gracefully)"
  PASS_COUNT=$((PASS_COUNT + 1))
else
  echo "CHECK 3 [stop-by-port]: FAIL (port 20206 still occupied)"
  FAIL_COUNT=$((FAIL_COUNT + 1))
fi

# ------------------------------------------------------------------
# PHAN 4: Chay job nen don log phai song sot qua SIGHUP va ghi du stdout+stderr
# (Khong gan nhan TODO — doc output de tu chan doan)
# ------------------------------------------------------------------
rm -f run/maint.log
python3 bin/run-hup-default.py bash bin/maint-job.sh &gt; run/maint.log &amp; 2&gt;&amp;1
MAINT_PID=$!
sleep 0.3
kill -HUP "$MAINT_PID" 2&gt;/dev/null || true
sleep 0.3

alive="no"
if kill -0 "$MAINT_PID" 2&gt;/dev/null; then
  alive="yes"
fi
stderr_in_log="no"
if grep -q '&#92;[stderr&#92;] compaction progress' run/maint.log 2&gt;/dev/null; then
  stderr_in_log="yes"
fi
redir_before_bg="no"
if grep -v '^[[:space:]]*#' "$0" | grep -Eq 'bin/maint-job&#92;.sh.*(&gt;[[:space:]]*"?run/maint&#92;.log"?[[:space:]]+2&gt;&amp;1|&amp;&gt;[[:space:]]*"?run/maint&#92;.log"?)[[:space:]]*&amp;'; then
  redir_before_bg="yes"
fi

if [ "$alive" = "yes" ] &amp;&amp; [ "$stderr_in_log" = "yes" ] &amp;&amp; [ "$redir_before_bg" = "yes" ]; then
  echo "CHECK 4 [detached-log]: PASS (alive=$alive stderr_in_log=$stderr_in_log redir_before_bg=$redir_before_bg)"
  PASS_COUNT=$((PASS_COUNT + 1))
else
  echo "CHECK 4 [detached-log]: FAIL (alive=$alive stderr_in_log=$stderr_in_log redir_before_bg=$redir_before_bg)"
  FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo "=== Tong ket: PASS=$PASS_COUNT FAIL=$FAIL_COUNT ==="
[ "$FAIL_COUNT" -eq 0 ]
DEPLOY_BROKEN_EOF

cat &gt; chuan-bi.sh &lt;&lt;'CHUAN_BI_EOF'
#!/bin/bash
# Dung moi truong thu hanh co lap cho Lab Chuong 5 (macOS bash 3.2 &amp; Ubuntu bash 5)
# Cach dung: bash chuan-bi.sh [thu-muc-dich]
# Mac dinh: tao thu muc ./lab ngay canh script nay (tren may hoc ban co the truyen ~/lab-lnx-5).

set -eu
umask 022

SCRIPT_DIR="$(cd "$(dirname "$0")" &amp;&amp; pwd)"
LAB_DIR="&#36;{1:-$SCRIPT_DIR/lab}"

# Rao an toan: chi xoa thu muc dich neu ten ket thuc bang lab hoac lab-lnx-5
case "$LAB_DIR" in
  */lab|*/lab-lnx-5|lab|lab-lnx-5) ;;
  *)
    echo "LOI: thu muc dich phai ket thuc bang 'lab' hoac 'lab-lnx-5' (nhan duoc: $LAB_DIR)" &gt;&amp;2
    exit 1
    ;;
esac

if [ -d "$LAB_DIR" ]; then
  rm -rf "&#36;{LAB_DIR:?}"
fi

mkdir -p &#92;
  "$LAB_DIR/bin" &#92;
  "$LAB_DIR/scripts" &#92;
  "$LAB_DIR/run" &#92;
  "$LAB_DIR/snapshots/vps-alerts"

# --- 1. Cong cu ho tro chay song cho Nhien vu 1..6 ---

cat &gt; "$LAB_DIR/bin/spawn-zombie.py" &lt;&lt;'EOF'
#!/usr/bin/env python3
"""Tao 1 tien trinh con thoat som nhung cha khong wait() trong 60 giay -&gt; tao xac song (Z)."""
import os
import subprocess
import sys
import time

child = subprocess.Popen(["/bin/sleep", "0.1"])
print(f"parent_pid={os.getpid()}", flush=True)
print(f"child_pid={child.pid}", flush=True)
try:
    time.sleep(60)
finally:
    try:
        child.wait(timeout=1)
    except Exception:
        pass
EOF

cat &gt; "$LAB_DIR/bin/hit-nofile.py" &lt;&lt;'EOF'
#!/usr/bin/env python3
"""Mo file lien tuc cho den khi cham tran ulimit -n -&gt; in Errno 24 (EMFILE)."""
files = []
try:
    for _ in range(200):
        files.append(open("/dev/null", "rb"))
    print(f"opened={len(files)} error=NONE")
except OSError as exc:
    print(f"opened={len(files)} error={type(exc).__name__}: {exc}")
finally:
    for fh in files:
        try:
            fh.close()
        except Exception:
            pass
EOF

cat &gt; "$LAB_DIR/bin/fake-next.js" &lt;&lt;'EOF'
// Server HTTP gia lap Next.js doi ten tien trinh (process.title) — chi nghe 127.0.0.1
const http = require("node:http");

const port = Number(process.argv[2] || 20205);
process.title = "labflow-next (v2.1.0)";

const server = http.createServer((req, res) =&gt; {
  res.writeHead(200, { "content-type": "text/plain" });
  res.end("LabFlow Next.js v2.1.0 ok&#92;n");
});

const shutdown = (sig) =&gt; {
  console.log(&#96;graceful: &#36;{sig} received, closing LabFlow server on &#36;{port}&#96;);
  server.close(() =&gt; process.exit(0));
};

process.on("SIGTERM", () =&gt; shutdown("SIGTERM"));
process.on("SIGINT", () =&gt; shutdown("SIGINT"));

server.listen(port, "127.0.0.1", () =&gt; {
  console.log(&#96;listening:127.0.0.1:&#36;{port}&#96;);
});

// Cau chi an toan: tu thoat sau 20 giay de khong bao gio treo tren may nguoi hoc
setTimeout(() =&gt; process.exit(0), 20000);
EOF

cat &gt; "$LAB_DIR/bin/worker-nontrap.sh" &lt;&lt;'EOF'
#!/bin/bash
# Worker khong co trap — khi bi kill -TERM se de sot run/demo.lock
mkdir -p run
echo "$$" &gt; run/demo.lock
echo "worker-nontrap started (lock=run/demo.lock)"
sleep 20 &amp;
wait
EOF

cat &gt; "$LAB_DIR/bin/parallel-bare-wait.sh" &lt;&lt;'EOF'
#!/bin/bash
# Minh hoa bay wait tran (Bai 5.4): wait tran tra 0 va quen cac PID truoc do
( sleep 0.2; echo "build-api ok" ) &amp;
p1=$!
( sleep 0.3; echo "build-web ok" ) &amp;
p2=$!
( sleep 0.1; echo "test-suite failed"; exit 3 ) &amp;
p3=$!

wait
echo "bare wait exit=$?"

failed=0
for p in "$p1" "$p2" "$p3"; do
  wait "$p"
  rc=$?
  if [ "$rc" -ne 0 ]; then
    echo "job pid=$p failed with rc=$rc"
    failed=1
  fi
done
echo "summary_failed=$failed"
EOF

cat &gt; "$LAB_DIR/bin/maint-job.sh" &lt;&lt;'EOF'
#!/bin/bash
# Job don log gia lap: in ra ca stdout va stderr, tu thoat sau 8 giay
echo "[stdout] compaction started"
echo "[stderr] compaction progress: 42%" &gt;&amp;2
sleep 8
echo "[stdout] compaction done"
EOF

cat &gt; "$LAB_DIR/bin/run-hup-default.py" &lt;&lt;'EOF'
#!/usr/bin/env python3
"""Dat lai SIGHUP ve mac dinh (SIG_DFL) truoc khi exec — giong terminal tuong tac."""
import os
import signal
import sys

if len(sys.argv) &lt; 2:
    sys.exit(2)
signal.signal(signal.SIGHUP, signal.SIG_DFL)
os.execvp(sys.argv[1], sys.argv[1:])
EOF

cat &gt; "$LAB_DIR/bin/port-pid.sh" &lt;&lt;'EOF'
#!/bin/bash
# In PID dang nghe (LISTEN) tren cong TCP $1; khong in gi neu cong trong.
# Linux hoi ss, macOS hoi lsof: lsof 4.99 tren Ubuntu 26.04 bo sot tien trinh
# doi ten co dau "(" bi cat cut, vd "next-server (v1".
if command -v ss &gt;/dev/null 2&gt;&amp;1; then
  ss -ltnpH "sport = :$1" | grep -o 'pid=[0-9]*' | cut -d= -f2 | sort -u
else
  lsof -tiTCP:"$1" -sTCP:LISTEN 2&gt;/dev/null | sort -u
fi
EOF

cat &gt; "$LAB_DIR/bin/cpu-count.sh" &lt;&lt;'EOF'
#!/bin/bash
# In so nhan CPU di dong tren ca Ubuntu/WSL2 (nproc) va macOS (sysctl)
if command -v nproc &gt;/dev/null 2&gt;&amp;1; then
  nproc
else
  sysctl -n hw.ncpu
fi
EOF

chmod +x &#92;
  "$LAB_DIR/bin/spawn-zombie.py" &#92;
  "$LAB_DIR/bin/hit-nofile.py" &#92;
  "$LAB_DIR/bin/worker-nontrap.sh" &#92;
  "$LAB_DIR/bin/parallel-bare-wait.sh" &#92;
  "$LAB_DIR/bin/maint-job.sh" &#92;
  "$LAB_DIR/bin/run-hup-default.py" &#92;
  "$LAB_DIR/bin/port-pid.sh" &#92;
  "$LAB_DIR/bin/cpu-count.sh"

# --- 2. Anh chup /proc va 4 canh bao VPS Ubuntu 24.04 (kich ban minh hoa LabFlow) ---

cat &gt; "$LAB_DIR/snapshots/proc-812-status.txt" &lt;&lt;'EOF'
Name:	nginx
Umask:	0022
State:	S (sleeping)
Tgid:	812
Pid:	812
PPid:	1
Uid:	0	0	0	0
VmSize:	141240 kB
VmRSS:	34120 kB
Threads:	1
SigBlk:	0000000000000000
SigIgn:	0000000000001000
SigCgt:	0000000180014a03
EOF

cat &gt; "$LAB_DIR/snapshots/proc-deleted-fds.txt" &lt;&lt;'EOF'
lrwx------ 1 root     root     64 Dec 06 23:05 /proc/812/fd/6 -&gt; /var/log/nginx/error.log
lrwx------ 1 www-data www-data 64 Dec 06 23:10 /proc/813/fd/7 -&gt; /var/log/nginx/labflow-access.log (deleted)
lrwx------ 1 postgres postgres 64 Dec 06 23:10 /proc/901/fd/9 -&gt; /var/lib/postgresql/16/main/pg_wal/0000000100000002000000A1
lrwx------ 1 deploy   deploy   64 Dec 06 23:12 /proc/5012/fd/12 -&gt; /var/log/labflow/api-20261206.log (deleted)
lrwx------ 1 deploy   deploy   64 Dec 06 23:12 /proc/5012/fd/21 -&gt; socket:[98412]
EOF

cat &gt; "$LAB_DIR/snapshots/vps-alerts/alert-a-cpu.txt" &lt;&lt;'EOF'
# Alert A — LabFlow VPS (Ubuntu 24.04, 4 vCPU, 8 GiB RAM)
nproc: 4
uptime: 21:14:02 up 18 days, 4:10, 1 user, load average: 9.40, 8.80, 6.10
%Cpu(s): 88.2 us, 4.1 sy, 0.0 ni, 7.2 id, 0.3 wa, 0.0 hi, 0.2 si, 0.0 st
Mem: total=7.8Gi used=2.6Gi free=320Mi buff_cache=4.9Gi available=4.9Gi
Swap: total=2.0Gi used=120Mi free=1.9Gi
vmstat_line2: r=9 b=0 si=0 so=0 us=88 sy=4 id=7 wa=0 st=0
state_D_count: 0
dmesg_oom: none
EOF

cat &gt; "$LAB_DIR/snapshots/vps-alerts/alert-b-io.txt" &lt;&lt;'EOF'
# Alert B — LabFlow VPS (Ubuntu 24.04, 4 vCPU, 8 GiB RAM)
nproc: 4
uptime: 22:05:19 up 18 days, 5:01, 1 user, load average: 11.20, 10.50, 8.90
%Cpu(s): 3.1 us, 1.5 sy, 0.0 ni, 52.4 id, 42.8 wa, 0.0 hi, 0.2 si, 0.0 st
Mem: total=7.8Gi used=3.1Gi free=410Mi buff_cache=4.3Gi available=4.2Gi
Swap: total=2.0Gi used=210Mi free=1.8Gi
vmstat_line2: r=1 b=6 si=0 so=0 us=3 sy=2 id=52 wa=43 st=0
state_D_count: 6
dmesg_oom: none
EOF

cat &gt; "$LAB_DIR/snapshots/vps-alerts/alert-c-mem.txt" &lt;&lt;'EOF'
# Alert C — LabFlow VPS (Ubuntu 24.04, 4 vCPU, 8 GiB RAM)
nproc: 4
uptime: 03:14:55 up 18 days, 10:11, 1 user, load average: 4.80, 3.90, 2.10
%Cpu(s): 12.4 us, 8.1 sy, 0.0 ni, 41.2 id, 38.0 wa, 0.0 hi, 0.3 si, 0.0 st
Mem: total=7.8Gi used=7.5Gi free=64Mi buff_cache=240Mi available=110Mi
Swap: total=2.0Gi used=1.8Gi free=200Mi
vmstat_line2: r=2 b=3 si=380 so=620 us=12 sy=8 id=41 wa=38 st=0
state_D_count: 3
dmesg_oom: [Fri Dec 06 03:14:52 2026] Out of memory: Killed process 5012 (node) total-vm:4210488kB, anon-rss:3841204kB
EOF

cat &gt; "$LAB_DIR/snapshots/vps-alerts/alert-d-steal.txt" &lt;&lt;'EOF'
# Alert D — LabFlow VPS (Ubuntu 24.04, 4 vCPU, 8 GiB RAM)
nproc: 4
uptime: 14:32:10 up 18 days, 21:28, 1 user, load average: 3.60, 3.50, 3.40
%Cpu(s): 14.0 us, 1.3 sy, 0.0 ni, 54.0 id, 0.4 wa, 0.0 hi, 0.1 si, 30.2 st
Mem: total=7.8Gi used=2.1Gi free=182Mi buff_cache=5.5Gi available=5.4Gi
Swap: total=2.0Gi used=0B free=2.0Gi
vmstat_line2: r=2 b=0 si=0 so=0 us=14 sy=1 id=54 wa=0 st=30
state_D_count: 0
dmesg_oom: none
EOF

# --- 3. Chep cac script khung co TODO va script hong vao lab/scripts/ ---

cp "$SCRIPT_DIR/worker-graceful-todo.sh" "$LAB_DIR/scripts/worker-graceful-todo.sh"
cp "$SCRIPT_DIR/deploy-runner-broken.sh" "$LAB_DIR/scripts/deploy-runner-broken.sh"
chmod +x "$LAB_DIR/scripts/worker-graceful-todo.sh" "$LAB_DIR/scripts/deploy-runner-broken.sh"

echo "Da dung xong thu muc lab tai: $LAB_DIR"
ls -la "$LAB_DIR"
CHUAN_BI_EOF

chmod +x chuan-bi.sh worker-graceful-todo.sh deploy-runner-broken.sh
bash chuan-bi.sh ~/lab-lnx-5
cd ~/lab-lnx-5</code></pre>

<p><strong>3. Cây thư mục sân tập được tạo trong <code>~/lab-lnx-5</code>:</strong></p>
<pre><code class="language-text">~/lab-lnx-5/
├── bin/
│   ├── cpu-count.sh           # đếm nhân CPU di động: nproc (Linux) / sysctl -n hw.ncpu (macOS)
│   ├── fake-next.js           # server HTTP Node tự đổi process.title trên 127.0.0.1:&lt;cổng&gt;
│   ├── hit-nofile.py          # mở /dev/null liên tục tới khi chạm EMFILE (Errno 24)
│   ├── maint-job.sh           # ghi cả stdout lẫn stderr và ngủ 8 giây
│   ├── parallel-bare-wait.sh  # tái hiện bẫy wait trần của Bài 5.4
│   ├── port-pid.sh            # PID đang nghe trên một cổng: ss (Linux) / lsof (macOS)
│   ├── run-hup-default.py     # đặt lại SIGHUP về mặc định (giống phiên SSH tương tác)
│   ├── spawn-zombie.py        # sinh con thoát sớm mà không wait() trong 60 giây -&gt; xác sống Z
│   └── worker-nontrap.sh      # worker không có trap -&gt; để sót run/demo.lock
├── run/                       # nơi chứa file khoá và log sinh ra khi làm lab
├── scripts/
│   ├── deploy-runner-broken.sh   # Nhiệm vụ 6: 4 lỗi thật Chương 5 (2 TODO, 2 không gắn nhãn)
│   └── worker-graceful-todo.sh   # Nhiệm vụ 4: khung khởi đầu có TODO 1..4
└── snapshots/
    ├── proc-812-status.txt    # ảnh chụp /proc/812/status của nginx trên Ubuntu
    ├── proc-deleted-fds.txt   # ảnh chụp ls -l /proc/*/fd/* có 2 file log (deleted)
    └── vps-alerts/
        ├── alert-a-cpu.txt    # 4 ảnh chụp cảnh báo VPS LabFlow cho Nhiệm vụ 2
        ├── alert-b-io.txt
        ├── alert-c-mem.txt
        └── alert-d-steal.txt</code></pre>

<h3>🛠 Các nhiệm vụ</h3>

<h4>Nhiệm vụ 1 — Cây tiến trình, trạng thái (S / T / Z), dọn xác sống và kiểm toán /proc</h4>
<p><strong>Vì sao làm bước này:</strong> Trước khi dừng hay chỉnh bất kỳ tiến trình nào trên máy chủ, bạn phải đọc đúng trạng thái sống của nó (<a href="/courses/linux-bash/learn?lessonSlug=lnx-5-1-tien-trinh-la-gi">Bài 5.1</a>). Đặc biệt, nhầm cột <code>TIME</code> (giây CPU) thành <code>etime</code> (tuổi theo đồng hồ) gây báo động giả, còn bấm <code>kill -9</code> lên xác sống chỉ tốn thời gian vì nó đã chết rồi — chỉ cha nó (hoặc PID 1 khi cha chết) mới thu dọn được.</p>
<p><strong>Việc phải làm:</strong> Chạy trong <code>~/lab-lnx-5</code>:</p>
<ol>
<li>In <code>PID</code>, <code>PPID</code>, <code>COMM</code> của shell hiện tại và của PID 1.</li>
<li>Chạy <code>sleep 15 &amp;</code>, nhìn hai cột <code>TIME</code> và <code>ELAPSED</code> (<code>etime</code>), đóng băng nó bằng <code>kill -STOP</code> (trạng thái thành <code>T</code>), đánh thức lại bằng <code>kill -CONT</code> (về lại <code>S</code>), rồi dừng bằng <code>kill -TERM</code>.</li>
<li>Chạy <code>bin/spawn-zombie.py</code> (giữ xác sống suốt 60 giây để bạn có đủ thời gian gõ từng dòng hoặc dán cả khối một lần), lấy <code>parent_pid</code> và <code>child_pid</code>, xem dòng xác sống (<code>Z</code> / <code>&lt;defunct&gt;</code>), chứng minh <code>kill -9 "$z_child"</code> vẫn để nguyên dòng <code>Z</code>, tra cha của nó bằng <code>ps -o ppid= -p "$z_child"</code>, dừng cha bằng <code>kill -TERM</code> rồi kiểm lại bằng <code>ps -p "$z_child"</code> để xác nhận PID 1 đã dọn sạch xác sống.</li>
<li>Kiểm toán hai ảnh chụp <code>/proc</code> của VPS Ubuntu (<code>snapshots/proc-812-status.txt</code> và <code>snapshots/proc-deleted-fds.txt</code>) để đọc <code>VmRSS</code>, mặt nạ tín hiệu (<code>SigIgn</code>/<code>SigCgt</code>) và chỉ mặt 2 PID đang giữ file log <code>(deleted)</code> làm đầy đĩa (nối lại <a href="/courses/linux-bash/learn?lessonSlug=lnx-1-4-nhin-ky-mot-file">Bài 1.4</a>).</li>
</ol>
<pre><code class="language-bash">echo "=== 1A: PID, PPID &amp; PID 1 ==="
ps -o pid,ppid,comm -p "$$"
ps -o pid,comm -p 1

echo "=== 1B: S -&gt; T -&gt; S and TIME vs etime ==="
sleep 15 &amp;
sp=$!
sleep 0.1
ps -o pid,ppid,stat,time,etime,comm -p "$sp"
kill -STOP "$sp"
sleep 0.1
ps -o pid,stat,comm -p "$sp"
kill -CONT "$sp"
sleep 0.1
ps -o pid,stat,comm -p "$sp"
kill -TERM "$sp" 2&gt;/dev/null || true
wait "$sp" 2&gt;/dev/null || true

echo "=== 1C: Live zombie (Z), kill -9 fails, reap via parent ==="
rm -f run/zombie.info
python3 bin/spawn-zombie.py &gt; run/zombie.info &amp;
wait_i=0
while [ "$wait_i" -lt 20 ]; do
  if [ "$(wc -l &lt; run/zombie.info)" -ge 2 ]; then
    break
  fi
  sleep 0.1
  wait_i=$((wait_i + 1))
done
sleep 0.3

z_parent="$(awk -F= '/^parent_pid=/{print $2}' run/zombie.info)"
z_child="$(awk -F= '/^child_pid=/{print $2}' run/zombie.info)"

echo "--- Before kill -9 ---"
ps -o pid,ppid,stat,comm -p "$z_child"

kill -9 "$z_child" 2&gt;/dev/null || true
sleep 0.2
echo "--- After kill -9 (still Z!) ---"
ps -o pid,ppid,stat,comm -p "$z_child"

real_ppid="$(ps -o ppid= -p "$z_child" | tr -d ' ')"
echo "zombie parent: ppid=$real_ppid (matches parent_pid=$z_parent)"

kill -TERM "$real_ppid" 2&gt;/dev/null || true
wait "$z_parent" 2&gt;/dev/null || true
sleep 0.2
ps -p "$z_child" &gt;/dev/null 2&gt;&amp;1 || echo "zombie reaped"

echo "=== 1D: Audit Ubuntu /proc snapshots ==="
grep -E '^(Name|State|Pid|PPid|VmRSS|SigIgn|SigCgt):' snapshots/proc-812-status.txt
echo "--- Deleted files still held open ---"
grep '(deleted)' snapshots/proc-deleted-fds.txt | awk '{print $3, $9, $11}'</code></pre>
<p><strong>Output mong đợi</strong> (chạy thật trên Ubuntu 26.04 — PID trên máy bạn sẽ khác. Gõ thẳng trong terminal thì cột <code>STAT</code> có thể kèm dấu <code>+</code> ở cuối, nghĩa là "nhóm chạy ở tiền cảnh", không phải lỗi. Trên macOS, PID 1 là <code>/sbin/launchd</code> và xác sống hiện tên <code>&lt;defunct&gt;</code>):</p>
<div class="out">=== 1A: PID, PPID &amp; PID 1 ===
    PID    PPID COMMAND
  45396   45395 bash
    PID COMMAND
      1 systemd
=== 1B: S -&gt; T -&gt; S and TIME vs etime ===
    PID    PPID STAT     TIME     ELAPSED COMMAND
  45428   45396 S    00:00:00       00:00 sleep
    PID STAT COMMAND
  45428 T    sleep
    PID STAT COMMAND
  45428 S    sleep
=== 1C: Live zombie (Z), kill -9 fails, reap via parent ===
--- Before kill -9 ---
    PID    PPID STAT COMMAND
  45440   45436 Z    sleep
--- After kill -9 (still Z!) ---
    PID    PPID STAT COMMAND
  45440   45436 Z    sleep
zombie parent: ppid=45436 (matches parent_pid=45436)
zombie reaped
=== 1D: Audit Ubuntu /proc snapshots ===
Name:	nginx
State:	S (sleeping)
Pid:	812
PPid:	1
VmRSS:	34120 kB
SigIgn:	0000000000001000
SigCgt:	0000000180014a03
--- Deleted files still held open ---
www-data /proc/813/fd/7 /var/log/nginx/labflow-access.log
deploy /proc/5012/fd/12 /var/log/labflow/api-20261206.log</div>
<p><strong>Đạt khi:</strong> <code>ps</code> cho thấy <code>sleep</code> đổi trạng thái <code>S → T → S</code>; sau <code>kill -9 "$z_child"</code> tiến trình con vẫn nằm ở trạng thái <code>Z</code> (<code>&lt;defunct&gt;</code>); sau khi dừng cha tìm được từ <code>ps -o ppid=</code>, xác sống biến mất khỏi bảng tiến trình; và lệnh <code>grep '(deleted)'</code> bắt đúng cả <code>/proc/813/fd/7</code> (<code>www-data</code>) lẫn <code>/proc/5012/fd/12</code> (<code>deploy</code>).</p>

<h4>Nhiệm vụ 2 — Chẩn đoán hệ thống: tải trung bình, nice/renice, ulimit -n và 4 cảnh báo VPS</h4>
<p><strong>Vì sao làm bước này:</strong> Hai con số bị hiểu nhầm nhiều nhất trên máy chủ Linux là <em>tải trung bình</em> và <em>bộ nhớ <code>free</code></em> (<a href="/courses/linux-bash/learn?lessonSlug=lnx-5-2-top-tai-bo-nho">Bài 5.2</a>). Đọc chúng cùng <code>nproc</code>, <code>wa</code>, <code>st</code>, <code>si/so</code> và <code>dmesg</code> giúp tách rạch ròi bốn kiểu sự cố có bốn cách chữa hoàn toàn khác nhau chỉ trong 30 giây.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
<li>Đếm số nhân CPU cục bộ (<code>bash bin/cpu-count.sh</code>) và xem <code>uptime</code> — luôn chia tải trung bình cho số nhân và đọc xu hướng 1 phút → 5 phút → 15 phút.</li>
<li>Khởi chạy việc nền lịch sự <code>nice -n 10 sleep 15 &amp;</code>, kiểm cột <code>NI</code> và chữ <code>N</code> trong <code>STAT</code>, nâng độ nhã nhặn tiếp bằng <code>renice 18 -p "$np"</code>, rồi thử hạ ngược xuống <code>10</code> để tận mắt thấy người dùng thường bị từ chối (<code>Permission denied</code>). Dọn tiến trình <code>sleep</code>.</li>
<li>Trong một shell con <code>( ulimit -n 20; python3 bin/hit-nofile.py )</code>, tái hiện lỗi <code>[Errno 24] Too many open files</code> (<code>EMFILE</code>) và xác nhận <code>ulimit -n</code> của shell cha không hề bị đổi.</li>
<li>Chạy vòng lặp <code>awk</code> phân tích cả 4 ảnh chụp cảnh báo VPS Ubuntu trong <code>snapshots/vps-alerts/alert-*.txt</code> (kịch bản minh hoạ cho LabFlow) và gán nhãn chính xác: <code>CPU_BOUND</code>, <code>DISK_IO_BOTTLENECK</code>, <code>MEMORY_OOM_THRASHING</code>, <code>CPU_STEAL_HYPERVISOR</code>. Để ý vì sao Cảnh báo D KHÔNG phải sự cố hết RAM dù <code>free=182Mi</code>!</li>
</ol>
<pre><code class="language-bash">echo "=== 2A: CPU cores &amp; local uptime ==="
echo "CPU cores: $(bash bin/cpu-count.sh)"
uptime

echo "=== 2B: nice &amp; renice (raising NI works, lowering NI is denied) ==="
nice -n 10 sleep 15 &amp;
np=$!
sleep 0.1
echo "--- After nice -n 10 ---"
ps -o pid,ni,stat,comm -p "$np"

renice 18 -p "$np" &gt;/dev/null 2&gt;&amp;1 || true
echo "--- After renice 18 ---"
ps -o pid,ni,stat,comm -p "$np"

echo "--- Attempt renice 10 (non-root -&gt; denied) ---"
renice 10 -p "$np" 2&gt;&amp;1 || true
kill -TERM "$np" 2&gt;/dev/null || true
wait "$np" 2&gt;/dev/null || true

echo "=== 2C: Hit ulimit -n inside subshell (parent unchanged) ==="
parent_before="$(ulimit -n)"
(
  ulimit -n 20
  echo "subshell ulimit -n = $(ulimit -n)"
  python3 bin/hit-nofile.py
)
echo "parent ulimit -n unchanged: before=$parent_before after=$(ulimit -n)"

echo "=== 2D: Classify 4 Ubuntu VPS alert snapshots ==="
for f in snapshots/vps-alerts/alert-*.txt; do
  awk '
    /^nproc:/         { cores=$2 }
    /^uptime:/        { sub(/^.*load average: /, ""); split($0, a, ","); load1=a[1]+0 }
    /^%Cpu&#92;(s&#92;):/     { for (i=1; i&lt;=NF; i++) { if ($i=="us,") us=$(i-1)+0; if ($i=="wa,") wa=$(i-1)+0; if ($i=="st") st=$(i-1)+0 } }
    /^Mem:/           { for (i=1; i&lt;=NF; i++) { if ($i ~ /^free=/) { free_m=$i; sub(/^free=/, "", free_m) } if ($i ~ /^available=/) { avail=$i; sub(/^available=/, "", avail) } } }
    /^vmstat_line2:/  { for (i=1; i&lt;=NF; i++) { if ($i ~ /^si=/) { si=$i; sub(/^si=/, "", si); si+=0 } if ($i ~ /^so=/) { so=$i; sub(/^so=/, "", so); so+=0 } } }
    /^state_D_count:/ { dcnt=$2+0 }
    /^dmesg_oom:/     { oom=($2 != "none" ? "YES" : "NO") }
    END {
      verdict="HEALTHY"
      if (oom == "YES" || si &gt; 0 || so &gt; 0) verdict="MEMORY_OOM_THRASHING"
      else if (st &gt;= 10)                    verdict="CPU_STEAL_HYPERVISOR"
      else if (wa &gt;= 10 || dcnt &gt;= 3)       verdict="DISK_IO_BOTTLENECK"
      else if (load1 &gt; cores &amp;&amp; us &gt;= 70)   verdict="CPU_BOUND"
      printf "%s | cores=%d load1=%.2f us=%.1f%% wa=%.1f%% st=%.1f%% free=%s avail=%s si/so=%d/%d D=%d oom=%s =&gt; %s&#92;n", &#92;
        FILENAME, cores, load1, us, wa, st, free_m, avail, si, so, dcnt, oom, verdict
    }
  ' "$f"
done</code></pre>
<p><strong>Output mong đợi</strong> (chạy thật trên Ubuntu 26.04 — số nhân CPU, <code>uptime</code>, PID và các con số <code>ulimit</code> trên máy bạn sẽ khác; <code>NI</code> ra <code>10</code> vì bản thân shell khởi đầu ở mức <code>0</code>):</p>
<div class="out">=== 2A: CPU cores &amp; local uptime ===
CPU cores: 16
 13:32:07 up  2:50,  1 user,  load average: 15.71, 15.86, 12.89
=== 2B: nice &amp; renice (raising NI works, lowering NI is denied) ===
--- After nice -n 10 ---
    PID  NI STAT COMMAND
  45460  10 SN   sleep
--- After renice 18 ---
    PID  NI STAT COMMAND
  45460  18 SN   sleep
--- Attempt renice 10 (non-root -&gt; denied) ---
renice: failed to set priority for 45460 (process ID): Permission denied
=== 2C: Hit ulimit -n inside subshell (parent unchanged) ===
subshell ulimit -n = 20
opened=16 error=OSError: [Errno 24] Too many open files: '/dev/null'
parent ulimit -n unchanged: before=10240 after=10240
=== 2D: Classify 4 Ubuntu VPS alert snapshots ===
snapshots/vps-alerts/alert-a-cpu.txt | cores=4 load1=9.40 us=88.2% wa=0.3% st=0.0% free=320Mi avail=4.9Gi si/so=0/0 D=0 oom=NO =&gt; CPU_BOUND
snapshots/vps-alerts/alert-b-io.txt | cores=4 load1=11.20 us=3.1% wa=42.8% st=0.0% free=410Mi avail=4.2Gi si/so=0/0 D=6 oom=NO =&gt; DISK_IO_BOTTLENECK
snapshots/vps-alerts/alert-c-mem.txt | cores=4 load1=4.80 us=12.4% wa=38.0% st=0.0% free=64Mi avail=110Mi si/so=380/620 D=3 oom=YES =&gt; MEMORY_OOM_THRASHING
snapshots/vps-alerts/alert-d-steal.txt | cores=4 load1=3.60 us=14.0% wa=0.4% st=30.2% free=182Mi avail=5.4Gi si/so=0/0 D=0 oom=NO =&gt; CPU_STEAL_HYPERVISOR</div>
<p><strong>Đạt khi:</strong> <code>renice 18</code> đặt được <code>NI=18</code> và <code>renice 10</code> báo <code>Permission denied</code>; subshell in <code>OSError: [Errno 24] Too many open files</code> trong khi <code>ulimit -n</code> của shell cha giữ nguyên; và bảng phân loại <code>awk</code> ra đúng <code>alert-a-cpu.txt</code> → <code>CPU_BOUND</code>, <code>alert-b-io.txt</code> → <code>DISK_IO_BOTTLENECK</code>, <code>alert-c-mem.txt</code> → <code>MEMORY_OOM_THRASHING</code> (OOM giết PID 5012 = mã 137), <code>alert-d-steal.txt</code> → <code>CPU_STEAL_HYPERVISOR</code>.</p>

<h4>Nhiệm vụ 3 — Tín hiệu, mã thoát 128 + N, bẫy SIGINT trong script và diệt server đổi tên theo cổng</h4>
<p><strong>Vì sao làm bước này:</strong> Mọi mã thoát lớn hơn 128 đều gọi tên chính tín hiệu đã giết tiến trình (<a href="/courses/linux-bash/learn?lessonSlug=lnx-5-3-tin-hieu">Bài 5.3</a>). Đồng thời có hai cái bẫy rất dễ dính ngoài đời: shell không tương tác mặc định lờ <code>SIGINT</code> ở job nền, còn các framework như Next.js tự đổi <code>process.title</code> khiến <code>pkill -f</code> bắn trượt hoàn toàn.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
<li>Đo thật <code>128 + N</code> cho 5 tín hiệu <code>HUP</code> (<code>129</code>), <code>INT</code> (<code>130</code>), <code>QUIT</code> (<code>131</code>), <code>KILL</code> (<code>137</code>), <code>TERM</code> (<code>143</code>) bằng <code>set -m</code> (chạy qua <code>bin/run-hup-default.py</code> để <code>SIGHUP</code> giữ hành vi mặc định như terminal thật) và kiểm <code>kill -l "$rc"</code> dịch ngược lại đúng tên tín hiệu.</li>
<li>Chứng minh bẫy script không tương tác: chạy <code>sleep 1 &amp;</code> trong <code>bash -c</code> KHÔNG có <code>set -m</code>, gửi <code>kill -INT</code> rồi thấy nó lờ đi và chạy hết ra mã <code>0</code> — sau đó gửi <code>kill -TERM</code> và thấy nó dừng tức thì với mã <code>143</code>.</li>
<li>So sánh <code>pgrep -x</code> (khớp đúng tên chương trình) với tìm theo cả dòng lệnh — <strong>Ubuntu (procps) dùng <code>pgrep -af</code>, macOS (BSD) dùng <code>pgrep -lf</code></strong> (trên Ubuntu, <code>pgrep -lf</code> chỉ in <code>PID bash</code> chứ không in tham số dòng lệnh!) — trên một lệnh nền <code>bash -c 'sleep 10; echo labflow_backup_tag'</code> để hiểu vì sao LUÔN phải chạy <code>pgrep</code> trước <code>pkill -f</code>. Lưu ý thêm: trên Ubuntu (procps), <code>pgrep -x</code> sẽ cảnh báo nếu mẫu dài hơn 15 ký tự (giới hạn tên trong <code>/proc/PID/comm</code>) nếu không chuyển hướng stderr.</li>
<li>Khởi chạy <code>node bin/fake-next.js 20205</code> (tự đổi tên thành <code>labflow-next (v2.1.0)</code> và nghe <code>127.0.0.1:20205</code>). Xác nhận <code>pgrep -f "fake-next"</code> bắn trượt (rc=<code>1</code>), tìm đúng PID theo cổng bằng <code>bash bin/port-pid.sh 20205</code>, soi tên giả bằng <code>ps</code>, tắt êm bằng <code>kill -TERM</code>, kiểm dòng <code>graceful: SIGTERM received</code> trong <code>run/next-20205.log</code> và xác nhận cổng <code>20205</code> đã trống.</li>
</ol>
<pre><code class="language-bash">echo "=== 3A: Measure 128 + N for 5 classic signals (with set -m) ==="
python3 bin/run-hup-default.py /bin/bash -c '
set -m
for s in HUP INT QUIT KILL TERM; do
  sleep 5 &amp; p=$!; sleep 0.1
  kill "-$s" "$p"; wait "$p" 2&gt;/dev/null; rc=$?
  echo "SIG$s -&gt; rc=$rc (kill -l $rc = $(kill -l "$rc"))"
done
' 2&gt;/dev/null

echo "=== 3B: Non-interactive script trap (background job ignores SIGINT, obeys SIGTERM) ==="
/bin/bash -c 'sleep 1 &amp; p=$!; sleep 0.1; kill -INT "$p"; wait "$p"; echo "no set -m, after kill -INT -&gt; rc=$? (sleep ran to completion)"'
/bin/bash -c 'sleep 10 &amp; p=$!; sleep 0.1; kill -TERM "$p"; wait "$p" 2&gt;/dev/null; echo "no set -m, after kill -TERM -&gt; rc=$? (stopped immediately)"'

echo "=== 3C: Compare pgrep -x vs pgrep -af (Ubuntu) / pgrep -lf (macOS) ==="
/bin/bash -c 'sleep 10; echo labflow_backup_tag' &gt;/dev/null 2&gt;&amp;1 &amp;
sib=$!; sleep 0.2
# Lưu ý: Ubuntu (procps) cảnh báo khi mẫu -x dài hơn 15 ký tự (giới hạn /proc/PID/comm)
pgrep -x "labflow_backup_tag" &gt;/dev/null 2&gt;&amp;1 || echo "pgrep -x labflow_backup_tag -&gt; missed (rc=$?, process name is bash)"
# Ubuntu dùng pgrep -af, macOS dùng pgrep -lf (trên Ubuntu, -lf chỉ in "PID bash")
pgrep -af "labflow_backup_tag" | head -3   # Ubuntu; trên macOS chạy: pgrep -lf "labflow_backup_tag" | head -3
kill -TERM "$sib" 2&gt;/dev/null || true; wait "$sib" 2&gt;/dev/null || true

echo "=== 3D: Renamed Node server (labflow-next) -&gt; pgrep misses -&gt; graceful stop by port 20205 ==="
rm -f run/next-20205.log
node bin/fake-next.js 20205 &gt; run/next-20205.log 2&gt;&amp;1 &amp;
np=$!
tries=0
while [ "$tries" -lt 20 ]; do
  if [ -n "$(bash bin/port-pid.sh 20205)" ]; then
    break
  fi
  sleep 0.1
  tries=$((tries + 1))
done
pgrep -f "fake-next" &gt;/dev/null 2&gt;&amp;1 || echo "pgrep -f fake-next: missed (rc=$?)"
port_pid="$(bash bin/port-pid.sh 20205)"
echo "port 20205 is held by pid=$port_pid (matches node pid? $([ "$port_pid" = "$np" ] &amp;&amp; echo YES || echo NO))"
ps -o pid,comm,args -p "$port_pid"
kill -TERM "$port_pid"; wait "$np" 2&gt;/dev/null; echo "node graceful exit=$?"
cat run/next-20205.log
[ -n "$(bash bin/port-pid.sh 20205)" ] || echo "port 20205 is free"</code></pre>
<p><strong>Output mong đợi</strong> (chạy thật trên Ubuntu 26.04 — PID trên máy bạn sẽ khác; trên macOS, dùng <code>pgrep -lf</code> ở mục 3C để thấy đủ dòng lệnh):</p>
<div class="out">=== 3A: Measure 128 + N for 5 classic signals (with set -m) ===
SIGHUP -&gt; rc=129 (kill -l 129 = HUP)
SIGINT -&gt; rc=130 (kill -l 130 = INT)
SIGQUIT -&gt; rc=131 (kill -l 131 = QUIT)
SIGKILL -&gt; rc=137 (kill -l 137 = KILL)
SIGTERM -&gt; rc=143 (kill -l 143 = TERM)
=== 3B: Non-interactive script trap (background job ignores SIGINT, obeys SIGTERM) ===
no set -m, after kill -INT -&gt; rc=0 (sleep ran to completion)
no set -m, after kill -TERM -&gt; rc=143 (stopped immediately)
=== 3C: Compare pgrep -x vs pgrep -af (Ubuntu) / pgrep -lf (macOS) ===
pgrep -x labflow_backup_tag -&gt; missed (rc=1, process name is bash)
45496 /bin/bash -c sleep 10; echo labflow_backup_tag
=== 3D: Renamed Node server (labflow-next) -&gt; pgrep misses -&gt; graceful stop by port 20205 ===
pgrep -f fake-next: missed (rc=1)
port 20205 is held by pid=45503 (matches node pid? YES)
    PID COMMAND         COMMAND
  45503 labflow-next (v labflow-next (v2.1.0)
node graceful exit=0
listening:127.0.0.1:20205
graceful: SIGTERM received, closing LabFlow server on 20205
port 20205 is free</div>
<div class="callout warn"><p><strong>Bẫy thật gặp lúc chạy thử lab này: <code>lsof</code> trả lời "không có ai" trong khi cổng đang bận.</strong> Linux chỉ giữ 15 ký tự đầu của tên tiến trình, nên <code>labflow-next (v2.1.0)</code> bị cắt thành <code>labflow-next (v</code> — có dấu mở ngoặc mà không có dấu đóng. Trên Ubuntu 26.04, <code>lsof</code> 4.99.4 gặp cái tên đó thì bỏ qua luôn cả tiến trình: <code>lsof -tiTCP:20205 -sTCP:LISTEN</code> không in gì dù server vẫn đang nghe. Server Next.js thật (<code>next-server (v15…)</code>) cũng dính y như vậy. <code>ss -ltnp</code> và <code>fuser</code> thì vẫn tìm đúng, vì thế <code>bin/port-pid.sh</code> hỏi <code>ss</code> trên Linux và chỉ dùng <code>lsof</code> trên macOS. Điều cần nhớ: kết quả rỗng chưa chứng minh được cổng đang trống — hãy kiểm lại bằng công cụ thứ hai.</p></div>
<p><strong>Đạt khi:</strong> Cả 5 tín hiệu trả đúng mã <code>129</code>, <code>130</code>, <code>131</code>, <code>137</code>, <code>143</code>; khi thiếu <code>set -m</code>, <code>kill -INT</code> ra <code>0</code> còn <code>kill -TERM</code> ra <code>143</code>; <code>pgrep -f "fake-next"</code> hụt còn <code>bash bin/port-pid.sh 20205</code> tìm trúng PID; và <code>kill -TERM</code> in <code>graceful: SIGTERM received</code>, thoát mã <code>0</code> và giải phóng cổng <code>20205</code>.</p>

<h4>Nhiệm vụ 4 — Tắt êm bằng trap: dọn sạch file khoá lẫn tiến trình con</h4>
<p><strong>Vì sao làm bước này:</strong> Vớ lấy <code>kill -9</code> — hoặc viết script không có <code>trap</code> — sẽ để lại file khoá cũ chặn lần deploy sau cùng hàng loạt tiến trình con mồ côi (<a href="/courses/linux-bash/learn?lessonSlug=lnx-5-3-tin-hieu">Bài 5.3</a>; bạn sẽ học sâu hơn ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-7-3-trap-don-dep">Bài 7.3</a>). Ghi nhớ quy tắc sống còn của Bash: <em>Bash chỉ chạy trap ở giữa hai lệnh</em>, nên nếu script đứng chờ một lệnh dài ở tiền cảnh thì cú <code>SIGTERM</code> sẽ bị treo cho đến hết lệnh đó trừ khi bạn tổ chức bước chờ sao cho tín hiệu ngắt được ngay lập tức.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
<li>Chạy nền <code>bin/worker-nontrap.sh</code>, gửi <code>kill -TERM</code> và xác nhận nó thoát mã <code>143</code> nhưng để sót <code>run/demo.lock</code> trên đĩa. Xoá file khoá đó đi.</li>
<li>Mở <code>scripts/worker-graceful-todo.sh</code> và đáp ứng bốn yêu cầu hành vi trong <code>TODO 1..4</code> (chỉ mở Gợi ý 1–3 bên dưới nếu bạn kẹt ở cú pháp):
  <ul>
    <li>Bỏ qua <code>SIGHUP</code> để lệnh gác máy/nạp lại không cắt ngang công việc.</li>
    <li>Bắt riêng <code>SIGTERM</code> (thoát <code>143</code>) và <code>SIGINT</code> (thoát <code>130</code>) để mã thoát phản ánh đúng tín hiệu đã tới.</li>
    <li>Bảo đảm dù thoát theo BẤT KỲ đường nào (chạy xong bình thường, <code>SIGTERM</code> hay <code>SIGINT</code>), một hàm dọn dẹp đều chạy đúng một lần để in thông báo dọn dẹp, xoá <code>run/demo.lock</code> và dừng tiến trình con <code>sleep</code> nếu vẫn còn sống.</li>
    <li>Tổ chức lại bước chờ 20 giây sao cho tín hiệu tới sẽ ngắt worker <strong>ngay lập tức</strong> (dưới 2 giây) thay vì treo chờ hết 20 giây.</li>
  </ul>
</li>
<li>Kiểm thử <code>scripts/worker-graceful-todo.sh</code> vừa sửa bằng khối <strong>4B</strong> bên dưới: xác nhận nó sống qua <code>kill -HUP</code>, thoát mã <code>143</code> khi nhận <code>kill -TERM</code> trong <strong>dưới 2 giây</strong> (đo bằng <code>SECONDS=0</code>), xoá sạch <code>run/demo.lock</code> và không để sót <code>sleep</code> con (kiểm rõ <code>child_before</code> không rỗng trước khi kết luận!).</li>
<li>Kiểm thử <code>SIGINT</code> (mã thoát <code>130</code>) trực tiếp ở tiền cảnh bằng khối <strong>4C</strong> với phím <code>Ctrl-C</code> — ĐỪNG thử gửi <code>kill -INT</code> cho job <code>&amp;</code> từ trong script, vì Nhiệm vụ 3B đã chứng minh job nền trong shell không tương tác mặc định lờ <code>SIGINT</code>!</li>
</ol>
<pre><code class="language-bash">echo "=== 4A: Worker WITHOUT trap leaves stale run/demo.lock ==="
rm -f run/demo.lock
bash bin/worker-nontrap.sh &amp;
wp=$!; sleep 0.2
kill -TERM "$wp" 2&gt;/dev/null || true
wait "$wp" 2&gt;/dev/null; echo "worker-nontrap exit=$?"
if [ -f run/demo.lock ]; then
  echo "STALE LOCK STILL EXISTS: run/demo.lock"
  rm -f run/demo.lock
fi

echo "=== 4B: Test scripts/worker-graceful-todo.sh (survives SIGHUP, exits 143 immediately on SIGTERM) ==="
python3 bin/run-hup-default.py bash scripts/worker-graceful-todo.sh &amp;
gp=$!; sleep 0.3

kill -HUP "$gp" 2&gt;/dev/null || true
sleep 0.2
kill -0 "$gp" 2&gt;/dev/null &amp;&amp; echo "after SIGHUP: worker is still alive"

child_before="$(pgrep -P "$gp" 2&gt;/dev/null || true)"
SECONDS=0
kill -TERM "$gp" 2&gt;/dev/null || true
wait "$gp" 2&gt;/dev/null; rc_term=$?
elapsed=$SECONDS
echo "after SIGTERM: exit=$rc_term (kill -l = $(kill -l "$rc_term")) elapsed=&#36;{elapsed}s"

if [ "$elapsed" -lt 2 ]; then
  echo "immediate shutdown: PASS (&#36;{elapsed}s &lt; 2s)"
else
  echo "immediate shutdown: FAIL (&#36;{elapsed}s &gt;= 2s, trap blocked by foreground sleep)"
fi
[ ! -f run/demo.lock ] &amp;&amp; echo "lock removed: run/demo.lock does not exist"
if [ -z "$child_before" ]; then
  echo "FAIL: no child sleep process found before SIGTERM"
elif kill -0 "$child_before" 2&gt;/dev/null; then
  echo "FAIL: child sleep $child_before still alive"
else
  echo "child sleep cleaned up cleanly (pid=$child_before)"
fi</code></pre>
<p><strong>Output mong đợi cho 4A–4B</strong> (chạy thật trên Ubuntu 26.04 — PID trên máy bạn sẽ khác):</p>
<div class="out">=== 4A: Worker WITHOUT trap leaves stale run/demo.lock ===
worker-nontrap started (lock=run/demo.lock)
worker-nontrap exit=143
STALE LOCK STILL EXISTS: run/demo.lock
=== 4B: Test scripts/worker-graceful-todo.sh (survives SIGHUP, exits 143 immediately on SIGTERM) ===
worker started (pid=45610, lock=run/demo.lock)
after SIGHUP: worker is still alive
cleanup: removing run/demo.lock and stopping child
after SIGTERM: exit=143 (kill -l = TERM) elapsed=0s
immediate shutdown: PASS (0s &lt; 2s)
lock removed: run/demo.lock does not exist
child sleep cleaned up cleanly (pid=45613)</div>
<p><strong>4C. Kiểm thử tương tác ở tiền cảnh cho <code>SIGINT</code> (mã <code>130</code>):</strong> Gõ trực tiếp trên terminal để <code>Ctrl-C</code> gửi <code>SIGINT</code> thật tới tiến trình tiền cảnh:</p>
<pre><code class="language-bash"># 4C. Chạy worker ở TIỀN CẢNH trên terminal tương tác, đợi 1–2 giây rồi bấm Ctrl-C:
bash scripts/worker-graceful-todo.sh
# Ngay khi dấu nhắc quay lại, kiểm mã thoát (mong đợi 130) và kiểm file khoá đã biến mất:
echo "after Ctrl-C: exit=$? (expected 130)"
ls run/demo.lock 2&gt;&amp;1 || echo "lock removed"</code></pre>
<p><strong>Đạt khi:</strong> <code>worker-nontrap.sh</code> để sót <code>run/demo.lock</code> sau <code>SIGTERM</code>; khối 4B cho thấy <code>scripts/worker-graceful-todo.sh</code> bạn sửa sống sót qua <code>SIGHUP</code>, in <code>immediate shutdown: PASS</code> (<code>elapsed &lt; 2s</code>) với <code>exit=143</code> khi nhận <code>SIGTERM</code>, xoá sạch <code>run/demo.lock</code> và dọn gọn PID <code>sleep</code> con đã xác nhận tồn tại (<code>child_before</code> không rỗng); và ở 4C, bấm <code>Ctrl-C</code> thoát ngay với mã <code>130</code> và không còn <code>run/demo.lock</code>.</p>

<h4>Nhiệm vụ 5 — Job song song, bẫy wait trần và sống sót qua SIGHUP (nohup / disown / tmux)</h4>
<p><strong>Vì sao làm bước này:</strong> Chạy song song các bước build bằng <code>&amp;</code> tiết kiệm hàng phút, nhưng chỉ một dòng <code>wait</code> trần sẽ giấu sạch lỗi VÀ làm Bash quên mất trạng thái của các PID trước đó (<a href="/courses/linux-bash/learn?lessonSlug=lnx-5-4-job-chay-nen">Bài 5.4</a>). Quan trọng không kém: dấu <code>&amp;</code> chỉ trả lại dấu nhắc chứ KHÔNG tách khỏi phiên terminal, nên rớt SSH sẽ gửi <code>SIGHUP</code> giết job trừ khi bạn dùng <code>nohup</code>, <code>disown -h</code>, <code>setsid</code> hoặc <code>tmux</code>.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
<li>Chạy <code>bash bin/parallel-bare-wait.sh</code> và đọc kỹ vì sao <code>bare wait exit=0</code> kéo theo <code>wait: pid … is not a child of this shell</code> (mã <code>127</code>) biến hai bản build thành công thành báo hỏng, chỉ còn PID cuối (<code>$!</code>) giữ đúng mã <code>3</code>.</li>
<li>Chạy vòng lặp <code>wait</code> từng PID (KHÔNG có <code>wait</code> trần) và kiểm chứng <code>build-api</code> (<code>0</code>), <code>build-web</code> (<code>0</code>), và CHỈ <code>test-suite</code> báo hỏng với mã <code>3</code>.</li>
<li>Khởi chạy hai bản <code>bin/maint-job.sh</code> dưới <code>SIGHUP</code> mặc định — một bản dùng <code>&amp;</code> trần, một bản dùng <code>nohup … &gt; run/nohup-job.log 2&gt;&amp;1 &amp;</code> (nhớ: <code>2&gt;&amp;1</code> đứng TRƯỚC <code>&amp;</code> theo <a href="/courses/linux-bash/learn?lessonSlug=lnx-3-1-dong-chuan-chuyen-huong">Bài 3.1</a> &amp; 5.4). Gửi <code>kill -HUP</code> cho cả hai: xác nhận bản <code>&amp;</code> trần chết mã <code>129</code> (<code>HUP</code>), còn bản <code>nohup</code> sống sót và ghi đủ cả stdout lẫn stderr vào <code>run/nohup-job.log</code>. Dừng bản còn sống bằng <code>kill -TERM</code>.</li>
<li>Trên chính terminal tương tác của bạn, gõ tay bài tập điều khiển job &amp; <code>tmux</code> bên dưới (nhớ: <code>Ctrl-Z</code>/<code>fg</code>/<code>bg</code> cần terminal thật, không chạy trong script tự động).</li>
</ol>
<pre><code class="language-bash">echo "=== 5A: Reproduce bare wait trap (bin/parallel-bare-wait.sh) ==="
bash bin/parallel-bare-wait.sh 2&gt;&amp;1

echo "=== 5B: Wait per PID so ONLY the failing job (exit 3) is flagged ==="
( sleep 0.2; echo "build-api ok" ) &amp; p1=$!
( sleep 0.3; echo "build-web ok" ) &amp; p2=$!
( sleep 0.1; echo "test-suite failed"; exit 3 ) &amp; p3=$!

failed=0
for name_pid in "build-api:$p1" "build-web:$p2" "test-suite:$p3"; do
  name="&#36;{name_pid%%:*}"; pid="&#36;{name_pid#*:}"
  wait "$pid"; rc=$?
  if [ "$rc" -ne 0 ]; then
    echo "FAILED: $name exited with rc=$rc"
    failed=1
  else
    echo "OK: $name exited with rc=0"
  fi
done
echo "fixed_summary_failed=$failed"

echo "=== 5C: Compare plain &amp; vs nohup under SIGHUP ==="
rm -f run/plain.log run/nohup-job.log
(
  python3 bin/run-hup-default.py bash bin/maint-job.sh &gt; run/plain.log 2&gt;&amp;1 &amp;
  plain_pid=$!
  python3 bin/run-hup-default.py nohup bash bin/maint-job.sh &gt; run/nohup-job.log 2&gt;&amp;1 &amp;
  nohup_pid=$!

  sleep 0.3
  kill -HUP "$plain_pid" "$nohup_pid" 2&gt;/dev/null || true
  sleep 0.3

  if kill -0 "$plain_pid" 2&gt;/dev/null; then
    echo "plain &amp; after SIGHUP: alive"
  else
    wait "$plain_pid" 2&gt;/dev/null; rc_plain=$?
    echo "plain &amp; after SIGHUP: DEAD (rc=$rc_plain, sig=$(kill -l "$rc_plain"))"
  fi

  if kill -0 "$nohup_pid" 2&gt;/dev/null; then
    echo "nohup &amp; after SIGHUP: SURVIVED"
    kill -TERM "$nohup_pid" 2&gt;/dev/null || true
    wait "$nohup_pid" 2&gt;/dev/null || true
  else
    echo "nohup &amp; after SIGHUP: DEAD"
  fi
) 2&gt;/dev/null

echo "--- Contents of run/nohup-job.log (both stdout &amp; stderr) ---"
cat run/nohup-job.log</code></pre>
<p><strong>Output mong đợi</strong> (chạy thật trên Ubuntu 26.04 — PID và thứ tự in giữa 3 job song song có thể hơi khác):</p>
<div class="out">=== 5A: Reproduce bare wait trap (bin/parallel-bare-wait.sh) ===
test-suite failed
build-api ok
build-web ok
bare wait exit=0
bin/parallel-bare-wait.sh: line 15: wait: pid 45620 is not a child of this shell
job pid=45620 failed with rc=127
bin/parallel-bare-wait.sh: line 15: wait: pid 45621 is not a child of this shell
job pid=45621 failed with rc=127
job pid=45623 failed with rc=3
summary_failed=1
=== 5B: Wait per PID so ONLY the failing job (exit 3) is flagged ===
test-suite failed
build-api ok
OK: build-api exited with rc=0
build-web ok
OK: build-web exited with rc=0
FAILED: test-suite exited with rc=3
fixed_summary_failed=1
=== 5C: Compare plain &amp; vs nohup under SIGHUP ===
plain &amp; after SIGHUP: DEAD (rc=129, sig=HUP)
nohup &amp; after SIGHUP: SURVIVED
--- Contents of run/nohup-job.log (both stdout &amp; stderr) ---
[stdout] compaction started
[stderr] compaction progress: 42%</div>
<p><strong>Luyện tương tác gõ tay trong terminal của bạn:</strong></p>
<pre><code class="language-bash"># Run these manually inside an interactive bash/zsh terminal:
sleep 300            # press Ctrl-Z
jobs -l              # shows [1]+ &lt;PID&gt; Stopped sleep 300
bg                   # resume in background
disown -h %1         # shield %1 from SIGHUP if terminal closes
kill %1              # stop cleanly with SIGTERM

# And for long remote work over SSH (Ubuntu/WSL2 or macOS with tmux installed):
tmux new -s labflow
# inside tmux: run your long build/migration, then press Ctrl-B then d to detach
tmux ls
tmux attach -t labflow
tmux kill-session -t labflow</code></pre>
<p><strong>Đạt khi:</strong> Ở 5B, <code>build-api</code> và <code>build-web</code> báo <code>rc=0</code> còn CHỈ <code>test-suite</code> báo <code>rc=3</code> (<code>fixed_summary_failed=1</code>); ở 5C, <code>&amp;</code> trần chết mã <code>129</code> còn <code>nohup</code> in <code>SURVIVED</code> và <code>run/nohup-job.log</code> có đủ cả <code>[stdout] compaction started</code> lẫn <code>[stderr] compaction progress: 42%</code>; và bạn đã tự tay treo, đẩy nền, <code>disown -h</code> rồi dừng một <code>sleep</code> trên terminal tương tác.</p>

<h4>Nhiệm vụ 6 — Bắt lỗi và sửa scripts/deploy-runner-broken.sh (4 lỗi thật của Chương 5)</h4>
<p><strong>Vì sao làm bước này:</strong> Khi đi làm, bạn hiếm khi viết công cụ quản lý tiến trình từ giấy trắng — đa phần bạn kế thừa một script deploy chập chờn chỉ lộ lỗi khi chạy song song hoặc lúc ngắt kết nối. Script <code>scripts/deploy-runner-broken.sh</code> có sẵn <strong>bốn lỗi thật của Chương 5</strong>: hai lỗi gắn nhãn <code># TODO 1</code> / <code># TODO 2</code> chỉ nêu triệu chứng, và <strong>hai lỗi KHÔNG gắn nhãn</strong> để bạn tự chẩn đoán từ output lỗi.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
<li>Chạy <code>bash scripts/deploy-runner-broken.sh</code> từ <code>~/lab-lnx-5</code> và đọc kỹ cả 4 dòng <code>FAIL</code>.</li>
<li>Chẩn đoán từng lỗi từ triệu chứng và output:
  <ul>
    <li><strong>CHECK 1 (<code>parallel-wait</code>):</strong> Cả ba bước build đều in <code>ok</code> nhưng kết quả vẫn là <code>FAIL (failed=2)</code> kèm lỗi <code>wait: pid … is not a child of this shell</code> — tìm hiểu vì sao mã thoát các job trước bị mất rồi sửa phần chờ.</li>
    <li><strong>CHECK 2 (<code>graceful-lock</code>):</strong> Gửi <code>SIGTERM</code> xong vẫn sót <code>run/release.lock</code> (hoặc worker bị treo không dừng gọn trong thời gian ân hạn ngắn) — sửa để worker phản ứng tức thì với <code>SIGTERM</code>, xoá <code>run/release.lock</code> và dọn tiến trình con của nó.</li>
    <li><strong>CHECK 3 (<code>stop-by-port</code>, không gắn nhãn):</strong> Cổng <code>20206</code> vẫn bị chiếm sau khi Phần 3 cố dừng server — chẩn đoán vì sao lệnh dừng hiện tại bắn trượt tiến trình đang chạy và thay bằng chiến lược tắt êm đáng tin cậy để giải phóng cổng <code>20206</code> (chỉ ép dừng khi server không chịu thoát sau một khoảng ân hạn ngắn).</li>
    <li><strong>CHECK 4 (<code>detached-log</code>, không gắn nhãn):</strong> Soi thật kỹ CẢ dòng chữ văng ra màn hình ngay phía trên <code>CHECK 4</code> lẫn dòng tổng kết <code>FAIL (alive=no stderr_in_log=no redir_before_bg=no)</code> — chẩn đoán HAI lỗi riêng biệt trên cùng dòng khởi chạy <code>bin/maint-job.sh</code> rồi sửa cả hai để job vừa sống qua <code>SIGHUP</code> vừa ghi đủ stdout lẫn stderr vào <code>run/maint.log</code> với đúng thứ tự chuyển hướng. (Để ý harness kiểm thêm <code>redir_before_bg</code> ngay trong script để terminal tương tác không vô tình che lấp lỗi đặt sai vị trí chuyển hướng!)</li>
  </ul>
</li>
<li>Chạy lại <code>bash scripts/deploy-runner-broken.sh</code> cho tới khi in <code>PASS=4 FAIL=0</code> và thoát mã <code>0</code> (cũng có thể kiểm thêm bằng <code>shellcheck</code> nếu đã cài).</li>
</ol>
<pre><code class="language-bash"># Run the broken starter script first from ~/lab-lnx-5 to inspect all 4 failures:
bash scripts/deploy-runner-broken.sh
echo "exit_code=$?"

# After diagnosing and fixing all 4 bugs in scripts/deploy-runner-broken.sh, re-run:
bash scripts/deploy-runner-broken.sh
echo "exit_code=$?"</code></pre>
<p><strong>Output hỏng ban đầu</strong> (chạy thật bản khởi đầu <code>scripts/deploy-runner-broken.sh</code> trên Ubuntu 26.04 — để ý cả 4 dòng FAIL lẫn dòng stderr bị rò ra màn hình; terminal của bạn có thể in thêm một dòng <code>Terminated</code> cho worker vừa bị dừng):</p>
<div class="out">=== Bat dau kiem tra deploy LabFlow v2.1 ===
  [build] migrate-check ok
  [build] api-build ok
  [build] web-build ok
scripts/deploy-runner-broken.sh: line 54: wait: pid 45647 is not a child of this shell
scripts/deploy-runner-broken.sh: line 54: wait: pid 45648 is not a child of this shell
CHECK 1 [parallel-wait]: FAIL (failed=2)
CHECK 2 [graceful-lock]: FAIL (run/release.lock was left behind)
CHECK 3 [stop-by-port]: FAIL (port 20206 still occupied)
[stderr] compaction progress: 42%
scripts/deploy-runner-broken.sh: line 133: 45737 Hangup                     python3 bin/run-hup-default.py bash bin/maint-job.sh &gt; run/maint.log
CHECK 4 [detached-log]: FAIL (alive=no stderr_in_log=no redir_before_bg=no)
=== Tong ket: PASS=0 FAIL=4 ===
exit_code=1</div>
<p><strong>Output mong đợi sau khi sửa đủ cả 4 lỗi:</strong></p>
<div class="out">=== Bat dau kiem tra deploy LabFlow v2.1 ===
  [build] migrate-check ok
  [build] api-build ok
  [build] web-build ok
CHECK 1 [parallel-wait]: PASS (failed=0)
CHECK 2 [graceful-lock]: PASS (worker stopped cleanly and removed run/release.lock)
CHECK 3 [stop-by-port]: PASS (port 20206 freed gracefully)
CHECK 4 [detached-log]: PASS (alive=yes stderr_in_log=yes redir_before_bg=yes)
=== Tong ket: PASS=4 FAIL=0 ===
exit_code=0</div>
<p><strong>Đạt khi:</strong> Chạy <code>bash scripts/deploy-runner-broken.sh</code> in <code>PASS</code> ở cả 4 mục (<code>parallel-wait</code>, <code>graceful-lock</code>, <code>stop-by-port</code>, <code>detached-log</code>), tổng kết <code>PASS=4 FAIL=0</code>, thoát mã <code>0</code>, và không để sót tiến trình nào trên cổng <code>20206</code> hay trong <code>ps</code>.</p>

<h4>🐧 Chỉ Linux — Chạy sống trên Ubuntu / WSL2 (tuỳ chọn kiểm chứng thêm)</h4>
<p>Các lệnh dưới đây dựa vào giao diện nhân chỉ có trên Linux (<code>/proc</code>, <code>prlimit</code>, <code>dmesg</code>), bộ công cụ GNU <code>procps</code> (<code>ps --forest</code>, <code>top -bn1</code>, <code>free -h</code>, <code>vmstat</code>, <code>pgrep -af</code>), <code>util-linux</code> (<code>setsid</code>), <code>iproute2</code>/<code>psmisc</code> (<code>ss</code>, <code>fuser</code>), hoặc Docker (<code>--init</code>, <code>--memory 64m</code>). Chúng KHÔNG chạy được trên macOS nếu không có Linux/Docker. Khi soạn lab, khối 1–3 đã chạy thật trên Ubuntu 26.04, trừ hai dòng <code>sudo</code>; hai dòng đó và khối 4 (Docker) <strong>chưa chạy</strong> vì máy thử không có <code>sudo</code> lẫn Docker, chỉ mới đối chiếu với tài liệu:</p>
<pre><code class="language-bash"># 1. Live /proc inspection &amp; process tree (Lesson 5.1)
ps -o pid,ppid,stat,cmd --forest
readlink /proc/$$/exe /proc/$$/cwd
grep -E '^(Name|State|VmRSS|SigIgn|SigCgt):' /proc/$$/status
sudo ls -l /proc/*/fd/* 2&gt;/dev/null | grep '(deleted)'

# 2. 30-second server triage &amp; live prlimit (Lesson 5.2)
nproc
cat /proc/loadavg
top -bn1 | head -5
free -h
vmstat 1 3
grep -i 'open files' /proc/$$/limits
prlimit --pid $$ --nofile=512:1024
sudo dmesg -T | grep -i 'killed process'

# 3. Linux procps pkill -f self-match, ss &amp; fuser on an ISOLATED test port 20207 (Lesson 5.3)
# WARNING: NEVER run fuser -k on a real/production port (e.g. :3000) — bare 'fuser -k' sends SIGKILL to whatever listens there!
# Start our own disposable test server from ~/lab-lnx-5 on localhost port 20207 only:
bash -c 'pgrep -af "sleep 1000"; echo ---'
bash -c 'pkill -f "sleep 9999"; echo "never printed"'; echo $?   # 143 on Ubuntu!
cd ~/lab-lnx-5
node bin/fake-next.js 20207 &gt; run/next-20207.log 2&gt;&amp;1 &amp;
sleep 0.5
ss -ltnp 'sport = :20207'
fuser -k -TERM 20207/tcp
sleep 0.3
ss -ltnp 'sport = :20207'

# 4. Container PID 1 zombie (--init vs no init) &amp; OOM 137 experiments (Lessons 5.1–5.3 — run on your own Docker host)
docker run -d --name lab5-noinit ubuntu:24.04 sleep infinity
docker run -d --init --name lab5-init ubuntu:24.04 sleep infinity
# Spawn an orphaned child inside each container (Lesson 5.1 pattern) and count Z zombies:
for c in lab5-noinit lab5-init; do
  echo "=== $c ==="
  docker exec "$c" bash -c '
    apt-get update -qq &amp;&amp; apt-get install -y -qq procps &gt;/dev/null
    bash -c "sleep 1 &amp; exec sleep 600" &amp;
    parent=$!
    sleep 2
    kill -KILL "$parent" 2&gt;/dev/null || true
    wait "$parent" 2&gt;/dev/null || true
    sleep 0.5
    ps -o pid,ppid,stat,cmd --ppid 1
    echo -n "zombie_count="; ps -eo stat | grep -c ^Z || true
  '
done
# OOM killer (exit 137) inside a 64 MB container:
docker run --name lx05-oom --memory 64m --memory-swap 64m ubuntu:24.04 bash -c &#92;
  'head -c 300M /dev/zero | tail -n 1 &gt;/dev/null'
docker inspect -f '{{.State.OOMKilled}} {{.State.ExitCode}}' lx05-oom
# Clean up all 3 test containers:
docker rm -f lab5-noinit lab5-init lx05-oom</code></pre>
<div class="callout warn"><p><strong>Khối 5 — Bốn cách tách khỏi phiên khi gặp <code>SIGHUP</code> (<a href="/courses/linux-bash/learn?lessonSlug=lnx-5-4-job-chay-nen">Bài 5.4</a>):</strong> Chạy <strong>từng khối một</strong> bên dưới, KHÔNG dán gộp. Bash trên Ubuntu bật <em>bracketed paste</em>, nên nếu dán chung <code>bash</code> với <code>kill -HUP $$</code> thì shell cha sẽ xếp hàng chạy tiếp <code>kill -HUP $$</code> sau khi bạn thoát shell con và làm rớt phiên SSH/WSL. Trước tiên, gõ <code>bash</code>, Enter, đợi dấu nhắc mới rồi mới dán khối tiếp theo:</p></div>
<pre><code class="language-bash">bash</code></pre>
<p><strong>Bên trong dấu nhắc của shell con <code>bash</code> vừa mở</strong>, dán khối sau để tạo đủ bốn job thử nghiệm rồi gửi <code>SIGHUP</code> cho CHỈ shell con này (shell con thoát và trả bạn về lại shell cha):</p>
<pre><code class="language-bash">sleep 501 &amp;
nohup sleep 502 &amp;
sleep 503 &amp; disown -h %+
setsid sleep 504 &amp;
kill -HUP $$   # chỉ dừng shell con và trả bạn về shell cha</code></pre>
<p><strong>Khi đã quay lại shell cha</strong> (hoặc ở một terminal khác), kiểm tra những tiến trình <code>sleep</code> nào còn sống rồi dọn sạch:</p>
<pre><code class="language-bash">ps -o pid,ppid,sid,tty,stat,cmd -C sleep
# kill -TERM PID_502 PID_503 PID_504   (thay bằng PID thật, bỏ dấu #)</code></pre>
<p><strong>Output tham khảo trên Ubuntu 24.04 trích nguyên văn từ <a href="/courses/linux-bash/learn?lessonSlug=lnx-5-1-tien-trinh-la-gi">Bài 5.1</a></strong> (<code>ps --forest</code> &amp; <code>readlink /proc/$!/exe /proc/$!/cwd</code>):</p>
<pre><code class="language-text">    PID    PPID STAT CMD
   3736    3735 S     &#92;_ bash --norc -i
   3739    3736 S         &#92;_ bash
   3744    3739 S             &#92;_ sleep 1000
   3746    3739 R+            &#92;_ ps -o pid,ppid,stat,cmd --forest
/usr/bin/sleep
/home/an</code></pre>
<p><strong>Output tham khảo trên Ubuntu 24.04 trích nguyên văn từ <a href="/courses/linux-bash/learn?lessonSlug=lnx-5-2-top-tai-bo-nho">Bài 5.2</a></strong> (<code>nproc</code>, <code>/proc/loadavg</code>, <code>free -h</code>, <code>vmstat 1 3</code>, <code>ulimit -n</code>, <code>/proc/$$/limits</code> — nhớ bỏ qua dòng 1 của <code>vmstat</code> vì đó là trung bình từ lúc khởi động máy!):</p>
<pre><code class="language-text">10
0.16 0.17 0.20 1/707 3762
               total        used        free      shared  buff/cache   available
Mem:           7.7Gi       2.9Gi       1.8Gi        88Mi       3.3Gi       4.8Gi
Swap:          1.0Gi       427Mi       596Mi
procs -----------memory---------- ---swap-- -----io---- -system-- -------cpu-------
 r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st gu
 0  0 437836 1907744 1358740 2067396    6    8    76   311 1131    1  0  0 99  0  0  0
 0  0 437836 1912196 1358740 2067396    0    0     0     0  823  801  0  0 100  0  0  0
 2  0 437836 1912196 1358740 2067396    0    0     0     0  626  578  0  0 99  0  0  0
1048576
1048576
Max open files            1048576              1048576              files</code></pre>
<p><strong>Output tham khảo trên Ubuntu 24.04 trích nguyên văn từ <a href="/courses/linux-bash/learn?lessonSlug=lnx-5-3-tin-hieu">Bài 5.3</a></strong> (<code>pgrep -af</code> / <code>pkill -f</code> của GNU <code>procps</code> khớp trúng chính shell cha <code>bash -c</code> và thoát mã <code>143</code>):</p>
<pre><code class="language-text">2961 sleep 1000
3041 bash -c pgrep -af "sleep 1000"; echo ---
---
143</code></pre>
<p><strong>Output tham khảo trên Ubuntu 24.04 trích nguyên văn từ <a href="/courses/linux-bash/learn?lessonSlug=lnx-5-4-job-chay-nen">Bài 5.4</a></strong> (sau <code>kill -HUP $$</code>: <code>&amp;</code> trần chết thành <code>Z</code>, <code>nohup</code> &amp; <code>disown -h</code> sống trong phiên cũ <code>3504</code>, còn <code>setsid</code> sống trong phiên riêng <code>3515</code>):</p>
<pre><code class="language-text">   3507       1    3504 ?        Z    [sleep] 
   3509       1    3504 ?        S    sleep 502
   3510       1    3504 ?        S    sleep 503
   3515       1    3515 ?        Ss   sleep 504</code></pre>

<h3>⚠️ Lỗi hay gặp</h3>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Vớ ngay <code>kill -9</code> làm phương án đầu tiên (hoặc bắn nó vào xác sống và tiến trình trạng thái <code>D</code>).</strong> <code>SIGKILL</code> bỏ qua mọi bộ xử lý tắt êm: cơ sở dữ liệu phải chạy khôi phục sau sự cố, file ghi dở dang, file khoá như <code>run/release.lock</code> nằm lại chặn lượt deploy sau, và tiến trình con thành mồ côi. Tệ hơn, <code>kill -9</code> VÔ TÁC DỤNG với xác sống (đã chết rồi — phải dọn qua cha) lẫn tiến trình trạng thái <code>D</code> (đang kẹt I/O trong nhân). Luôn leo thang có chủ đích: <code>kill -TERM</code> → chờ → kiểm bằng <code>kill -0</code> → chỉ khi kẹt cứng mới <code>kill -KILL</code>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đặt <code>trap cleanup EXIT</code> nhưng vẫn để lệnh chờ dài ở tiền cảnh.</strong> Trong Bash, bẫy tín hiệu chỉ chạy <em>giữa hai lệnh</em>. Nếu script chạy <code>sleep 300</code> ở tiền cảnh, cú <code>SIGTERM</code> sẽ phải chờ trọn 300 giây rồi mới chạy hàm dọn dẹp! Hãy viết <code>sleep 300 &amp; CHILD_PID=$!; wait "$CHILD_PID"</code> vì lệnh <code>wait</code> bị tín hiệu ngắt ngay lập tức — và nhớ dừng <code>$CHILD_PID</code> trong hàm <code>EXIT</code>.</p></div>

<ol>
<li><strong>Hoảng vì RAM <code>free</code> thấp hoặc đọc tải trung bình mà quên chia cho <code>nproc</code>:</strong> <em>Triệu chứng:</em> Báo động kêu dù máy đang chạy êm vì <code>free=182Mi</code> hoặc tải là <code>4,0</code>. <em>Nguyên nhân:</em> Linux mượn RAM rỗi làm <code>buff/cache</code> thu hồi được ngay, còn tải trung bình là số việc xếp hàng chứ không phải phần trăm. <em>Cách sửa:</em> Luôn giám sát <code>available</code> kèm cột <code>si/so</code> của <code>vmstat</code> (từ dòng 2 trở đi), và chia tải trung bình cho <code>nproc</code> song song với việc nhìn <code>wa</code> và <code>st</code>.</li>
<li><strong>Đặt <code>2&gt;&amp;1</code> SAU dấu <code>&amp;</code> ở lệnh chạy nền:</strong> <em>Triệu chứng:</em> <code>lenh &gt; app.log &amp; 2&gt;&amp;1</code> vẫn để lỗi văng ra màn hình. <em>Nguyên nhân:</em> Dấu <code>&amp;</code> kết thúc luôn câu lệnh thứ nhất, biến <code>2&gt;&amp;1</code> thành một câu lệnh rỗng thứ hai! <em>Cách sửa:</em> Mọi phép chuyển hướng phải đứng TRƯỚC <code>&amp;</code>: <code>nohup lenh &gt; app.log 2&gt;&amp;1 &amp;</code>.</li>
<li><strong>Gọi <code>wait</code> trần trước khi kiểm từng PID:</strong> <em>Triệu chứng:</em> <code>wait</code> trả về <code>0</code> kể cả khi có job hỏng, rồi vòng <code>wait "$p1"</code> phía sau báo <code>is not a child of this shell</code> (mã <code>127</code>). <em>Nguyên nhân:</em> <code>wait</code> trần luôn trả <code>0</code> và làm Bash quên sạch trạng thái các job trước đó (chỉ giữ mỗi <code>$!</code> gần nhất). <em>Cách sửa:</em> Lưu từng PID vào biến rồi chỉ lặp <code>wait "$p"</code>, tuyệt đối không chèn <code>wait</code> trần ở trên.</li>
<li><strong>Gõ số hiệu tín hiệu hoặc <code>renice -n</code> kiểu Linux lên macOS:</strong> <em>Triệu chứng:</em> <code>kill -19</code> trên macOS lại gửi <code>CONT</code> thay vì <code>STOP</code>, còn <code>renice -n 15 -p PID</code> cộng thêm <code>+15</code> thay vì đặt thành <code>15</code>. <em>Nguyên nhân:</em> Số hiệu tín hiệu BSD (ngoài 1/2/3/9/15) và cờ <code>-n</code> của BSD <code>renice</code> khác Linux GNU. <em>Cách sửa:</em> Luôn dùng tên tín hiệu (<code>-TERM</code>, <code>-STOP</code>, <code>-CONT</code>, <code>-USR1</code>) và dạng di động <code>renice 15 -p PID</code>.</li>
</ol>

<h3>💡 Gợi ý</h3>
<p>Hãy tự làm Nhiệm vụ 4 và Nhiệm vụ 6 trước. Chỉ mở từng bậc gợi ý khi thật sự kẹt.</p>

<details><summary>Gợi ý 1 — Hướng nghĩ cho Nhiệm vụ 4 và Nhiệm vụ 6</summary>
<p>Với <strong>Nhiệm vụ 4</strong>, hãy tách đôi hai việc: <em>phản ứng khi tín hiệu tới</em> (quyết định thoát với mã mấy) và <em>dọn dẹp tài nguyên</em> (luôn chạy đúng một lần khi shell kết thúc). Đồng thời tự hỏi: vì sao Bash lại chậm chạy bộ xử lý tín hiệu nếu một lệnh ngủ dài đang đứng ở tiền cảnh?</p>
<p>Với <strong>Nhiệm vụ 6</strong>, ghép từng dòng <code>FAIL</code> vào đúng một bài của Chương 5: Check 1 là bẫy chờ song song của Bài 5.4; Check 2 chính là mẫu dọn file khoá tắt êm ở Nhiệm vụ 4 (Bài 5.3); Check 3 trượt vì server Node đã tự đổi tên hiển thị trong bảng tiến trình (Bài 5.3); còn Check 4 dính CÙNG LÚC hai lỗi nhỏ trên một dòng khởi chạy (Bài 5.4 + Bài 3.1) — đọc lại dòng chữ văng ra màn hình ngay phía trên <code>CHECK 4</code>!</p>
</details>

<details><summary>Gợi ý 2 — Mẫu xử lý cụ thể cho từng chỗ hỏng</summary>
<ul>
<li><strong>Nhiệm vụ 4 (<code>worker-graceful-todo.sh</code>):</strong> Viết hàm <code>cleanup()</code> xoá <code>"$LOCK_FILE"</code> và dừng <code>"$CHILD_PID"</code> nếu còn sống (<code>kill -0</code>). Gắn <code>cleanup</code> cho <code>EXIT</code>, bẫy <code>TERM</code> gọi <code>exit 143</code>, bẫy <code>INT</code> gọi <code>exit 130</code>, lờ <code>HUP</code> bằng chuỗi rỗng <code>''</code>, và chạy <code>sleep 20</code> ở hậu cảnh rồi <code>wait</code> theo PID của nó.</li>
<li><strong>Nhiệm vụ 6 — Check 1:</strong> Xoá dòng <code>wait</code> đứng riêng ngay phía trên vòng <code>for p in "$p1" "$p2" "$p3"</code> để mỗi PID chỉ bị thu đúng một lần.</li>
<li><strong>Nhiệm vụ 6 — Check 2:</strong> Bên trong đoạn <code>bash -c '…'</code>, thêm <code>trap cleanup EXIT</code> (xoá <code>run/release.lock</code> và tắt tiến trình con), <code>trap "exit 143" TERM INT</code>, và đổi thành <code>sleep 15 &amp; child=$!; wait "$child"</code>.</li>
<li><strong>Nhiệm vụ 6 — Check 3:</strong> Thay <code>pkill -f "fake-next"</code> bằng tìm PID theo cổng TCP đang nghe (<code>bash bin/port-pid.sh 20206</code>), gửi <code>kill -TERM</code>, lặp kiểm trong khoảng 2 giây tới khi cổng trống, chỉ leo sang <code>kill -KILL</code> nếu hết ân hạn mà vẫn còn nghe.</li>
<li><strong>Nhiệm vụ 6 — Check 4:</strong> Chèn <code>nohup</code> ngay trước <code>bash bin/maint-job.sh</code> VÀ chuyển <code>2&gt;&amp;1</code> lên TRƯỚC dấu <code>&amp;</code> cuối dòng (lưu ý: khi chạy từ terminal tương tác, <code>nohup</code> tự dẫn stderr đang gắn TTY vào cùng chỗ với stdout — đó là lý do harness kiểm thêm <code>redir_before_bg</code> trực tiếp trên dòng lệnh để lỗi <code>&amp; 2&gt;&amp;1</code> không bị lọt!).</li>
</ul>
</details>

<details><summary>Gợi ý 3 — Mảnh mã sửa gần như đầy đủ</summary>
<pre><code class="language-bash"># Khung cốt lõi Nhiệm vụ 4:
trap cleanup EXIT
trap 'exit 143' TERM
trap 'exit 130' INT
trap '' HUP
sleep 20 &amp;
CHILD_PID=$!
wait "$CHILD_PID"

# Nhiệm vụ 6 — Check 3 (tìm theo cổng + thang leo):
port_pids="$(bash bin/port-pid.sh 20206)"
for pid in $port_pids; do kill -TERM "$pid" 2&gt;/dev/null || true; done
# chờ tối đa 2 giây, chỉ leo sang kill -KILL nếu vẫn còn nghe cổng

# Nhiệm vụ 6 — Check 4 (nohup + 2&gt;&amp;1 đứng TRƯỚC &amp;):
python3 bin/run-hup-default.py nohup bash bin/maint-job.sh &gt; run/maint.log 2&gt;&amp;1 &amp;</code></pre>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<table>
<thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr></thead>
<tbody>
<tr><td>Nhiệm vụ 1 — Cây tiến trình, <code>S → T → S</code>, dọn xác sống &amp; kiểm toán <code>/proc</code></td><td>1.5</td><td>Chứng minh <code>kill -9</code> giữ nguyên <code>Z</code>, dọn sạch qua PPID cha, lọc đúng 2 PID <code>813</code> &amp; <code>5012</code> giữ log <code>(deleted)</code>.</td></tr>
<tr><td>Nhiệm vụ 2 — <code>nice</code>/<code>renice</code>, subshell <code>ulimit -n</code> &amp; phân loại 4 cảnh báo VPS</td><td>2</td><td>Thấy <code>Permission denied</code> khi hạ <code>NI</code>, chạm <code>Errno 24</code> trong subshell không đổi cha, gán đúng nhãn cả 4 cảnh báo.</td></tr>
<tr><td>Nhiệm vụ 3 — <code>128+N</code>, bẫy <code>SIGINT</code> trong script, <code>pgrep</code> &amp; diệt server Node theo cổng</td><td>1.5</td><td>Đo đúng <code>129/130/131/137/143</code>, thấy job nền lờ <code>SIGINT</code>, tắt êm <code>labflow-next</code> qua cổng <code>20205</code> (mã <code>0</code>).</td></tr>
<tr><td>Nhiệm vụ 4 — Viết <code>worker-graceful-todo.sh</code> tắt êm bằng <code>trap</code> &amp; dọn con</td><td>1.5</td><td>Sống qua <code>SIGHUP</code>, thoát ngay <code>143</code> khi nhận <code>SIGTERM</code>, xoá <code>run/demo.lock</code>, không sót <code>sleep</code> con.</td></tr>
<tr><td>Nhiệm vụ 5 — Sửa bẫy <code>wait</code> trần &amp; chứng minh <code>nohup</code> sống qua <code>SIGHUP</code></td><td>1.5</td><td>Chỉ <code>test-suite</code> báo <code>rc=3</code> (không còn <code>127</code>), <code>&amp;</code> trần chết <code>129</code> còn <code>nohup</code> sống và ghi đủ stderr vào log.</td></tr>
<tr><td>Nhiệm vụ 6 — Sửa đủ 4 lỗi trong <code>scripts/deploy-runner-broken.sh</code></td><td>2</td><td>Chạy <code>bash scripts/deploy-runner-broken.sh</code> in <code>PASS=4 FAIL=0</code>, thoát mã <code>0</code>, không để sót tiến trình nền.</td></tr>
<tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td>Đạt ≥ 8/10 là bạn đủ vững cho bài kiểm tra Chương 5 và bước sang lập trình Bash ở Chương 6.</td></tr>
</tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
<p><strong>Nhiệm vụ 4 — Toàn văn worker đã sửa (lưu đè vào <code>scripts/worker-graceful-todo.sh</code>, hoặc lưu riêng thành <code>scripts/worker-graceful-fixed.sh</code> nếu muốn giữ bản gốc):</strong> Từng chi tiết đều có lý do: <code>trap cleanup EXIT</code> gom việc dọn dẹp về đúng một chỗ (chạy dù thoát bình thường, <code>SIGTERM</code> hay <code>SIGINT</code>); bẫy riêng <code>TERM</code> (<code>143</code>) và <code>INT</code> (<code>130</code>) giữ đúng quy ước <code>128+N</code>; <code>trap '' HUP</code> bỏ qua gác máy; và cụm <code>sleep 20 &amp; CHILD_PID=$!; wait "$CHILD_PID"</code> giúp Bash thức dậy ngay khi tín hiệu tới thay vì chờ hết 20 giây.</p>
<pre><code class="language-bash">#!/bin/bash
# Loi giai Nhiem vu 4 — Lab Chuong 5 (worker tat em bang trap)
# Dung duoc tren ca macOS /bin/bash 3.2 va Ubuntu bash 5.x

set -u

LOCK_FILE="run/demo.lock"
CHILD_PID=""

cleanup() {
  echo "cleanup: removing $LOCK_FILE and stopping child"
  rm -f "$LOCK_FILE"
  if [ -n "$CHILD_PID" ] &amp;&amp; kill -0 "$CHILD_PID" 2&gt;/dev/null; then
    kill -TERM "$CHILD_PID" 2&gt;/dev/null || true
    wait "$CHILD_PID" 2&gt;/dev/null || true
  fi
}

trap cleanup EXIT
trap 'exit 143' TERM
trap 'exit 130' INT
trap '' HUP

mkdir -p run
echo "$$" &gt; "$LOCK_FILE"
echo "worker started (pid=$$, lock=$LOCK_FILE)"

sleep 20 &amp;
CHILD_PID=$!
wait "$CHILD_PID"
echo "worker finished normally"</code></pre>

<p><strong>Nhiệm vụ 6 — Toàn văn deploy runner đã sửa (lưu đè vào <code>scripts/deploy-runner-broken.sh</code>, hoặc lưu riêng thành <code>scripts/deploy-runner-fixed.sh</code>):</strong> Bỏ dòng <code>wait</code> trần ở Phần 1, đặt trap <code>EXIT</code>/<code>TERM</code> kèm <code>&amp; wait</code> ở Phần 2, thay <code>pkill -f</code> bị trượt bằng tra PID theo cổng <code>bash bin/port-pid.sh 20206</code> + thang leo <code>TERM → chờ → KILL</code> ở Phần 3, và sửa Phần 4 thành <code>nohup … &gt; run/maint.log 2&gt;&amp;1 &amp;</code>.</p>
<pre><code class="language-bash">#!/bin/bash
# Loi giai Nhiem vu 6 — Lab Chuong 5 (da sua du 4 loi Chuong 5)
# Chay tu thu muc goc cua lab (vd: bash scripts/deploy-runner-fixed.sh)

set -u

SCRIPT_DIR="$(cd "$(dirname "$0")" &amp;&amp; pwd)"
LAB_DIR="$(cd "$SCRIPT_DIR/.." &amp;&amp; pwd)"
cd "$LAB_DIR" || exit 1

if ! command -v ss &gt;/dev/null 2&gt;&amp;1 &amp;&amp; ! command -v lsof &gt;/dev/null 2&gt;&amp;1; then
  echo "LOI: thieu ss (Ubuntu/WSL2: sudo apt-get install -y iproute2) hoac lsof (macOS co san)" &gt;&amp;2
  exit 1
fi

mkdir -p run
SRV_PID=""
MAINT_PID=""

cleanup_harness() {
  if [ -n "$SRV_PID" ] &amp;&amp; kill -0 "$SRV_PID" 2&gt;/dev/null; then
    kill -TERM "$SRV_PID" 2&gt;/dev/null || true
    wait "$SRV_PID" 2&gt;/dev/null || true
  fi
  if [ -n "$MAINT_PID" ] &amp;&amp; kill -0 "$MAINT_PID" 2&gt;/dev/null; then
    kill -TERM "$MAINT_PID" 2&gt;/dev/null || true
    wait "$MAINT_PID" 2&gt;/dev/null || true
  fi
}
trap cleanup_harness EXIT

PASS_COUNT=0
FAIL_COUNT=0

echo "=== Bat dau kiem tra deploy LabFlow v2.1 ==="

# ------------------------------------------------------------------
# PHAN 1 (sua TODO 1): Bo lenh "wait" tran — cho tung PID de giu dung ma thoat
# ------------------------------------------------------------------
( sleep 0.2; echo "  [build] api-build ok" ) &amp;
p1=$!
( sleep 0.3; echo "  [build] web-build ok" ) &amp;
p2=$!
( sleep 0.1; echo "  [build] migrate-check ok" ) &amp;
p3=$!

build_fail=0
for p in "$p1" "$p2" "$p3"; do
  if ! wait "$p"; then
    build_fail=$((build_fail + 1))
  fi
done
if [ "$build_fail" -eq 0 ]; then
  echo "CHECK 1 [parallel-wait]: PASS (failed=0)"
  PASS_COUNT=$((PASS_COUNT + 1))
else
  echo "CHECK 1 [parallel-wait]: FAIL (failed=$build_fail)"
  FAIL_COUNT=$((FAIL_COUNT + 1))
fi

# ------------------------------------------------------------------
# PHAN 2 (sua TODO 2): Dat trap EXIT/TERM + "sleep 15 &amp; child=$!; wait $child"
# ------------------------------------------------------------------
rm -f run/release.lock
bash -c '
  child=""
  cleanup() {
    rm -f run/release.lock
    if [ -n "$child" ] &amp;&amp; kill -0 "$child" 2&gt;/dev/null; then
      kill -TERM "$child" 2&gt;/dev/null || true
    fi
  }
  trap cleanup EXIT
  trap "exit 143" TERM INT
  touch run/release.lock
  sleep 15 &amp;
  child=$!
  wait "$child"
  echo "done"
' &amp;
wp=$!
sleep 0.2
kill -TERM "$wp" 2&gt;/dev/null || true
sleep 0.3
if kill -0 "$wp" 2&gt;/dev/null; then
  kill -KILL "$wp" 2&gt;/dev/null || true
  wait "$wp" 2&gt;/dev/null || true
  echo "CHECK 2 [graceful-lock]: FAIL (worker did not stop cleanly)"
  FAIL_COUNT=$((FAIL_COUNT + 1))
elif [ -f run/release.lock ]; then
  wait "$wp" 2&gt;/dev/null || true
  echo "CHECK 2 [graceful-lock]: FAIL (run/release.lock was left behind)"
  FAIL_COUNT=$((FAIL_COUNT + 1))
else
  wait "$wp" 2&gt;/dev/null || true
  echo "CHECK 2 [graceful-lock]: PASS (worker stopped cleanly and removed run/release.lock)"
  PASS_COUNT=$((PASS_COUNT + 1))
fi
rm -f run/release.lock

# ------------------------------------------------------------------
# PHAN 3 (sua loi 3 khong gan nhan): Tim dung PID theo cong 20206 + thang leo TERM -&gt; KILL
# ------------------------------------------------------------------
node bin/fake-next.js 20206 &gt; run/next-20206.log 2&gt;&amp;1 &amp;
SRV_PID=$!
tries=0
while [ "$tries" -lt 20 ]; do
  if [ -n "$(bash bin/port-pid.sh 20206)" ]; then
    break
  fi
  sleep 0.1
  tries=$((tries + 1))
done

port_pids="$(bash bin/port-pid.sh 20206)"
if [ -n "$port_pids" ]; then
  for pid in $port_pids; do
    kill -TERM "$pid" 2&gt;/dev/null || true
  done
  wait_tries=0
  while [ "$wait_tries" -lt 20 ]; do
    if [ -z "$(bash bin/port-pid.sh 20206)" ]; then
      break
    fi
    sleep 0.1
    wait_tries=$((wait_tries + 1))
  done
  # Leo thang sang SIGKILL chi khi het thoi gian an han ma tien trinh van con song
  leftover="$(bash bin/port-pid.sh 20206)"
  if [ -n "$leftover" ]; then
    for pid in $leftover; do
      kill -KILL "$pid" 2&gt;/dev/null || true
    done
    sleep 0.2
  fi
fi

if [ -z "$(bash bin/port-pid.sh 20206)" ]; then
  echo "CHECK 3 [stop-by-port]: PASS (port 20206 freed gracefully)"
  PASS_COUNT=$((PASS_COUNT + 1))
else
  echo "CHECK 3 [stop-by-port]: FAIL (port 20206 still occupied)"
  FAIL_COUNT=$((FAIL_COUNT + 1))
fi

# ------------------------------------------------------------------
# PHAN 4 (sua loi 4 khong gan nhan): Dung nohup + chuyen huong "2&gt;&amp;1" TRUOC dau "&amp;"
# ------------------------------------------------------------------
rm -f run/maint.log
python3 bin/run-hup-default.py nohup bash bin/maint-job.sh &gt; run/maint.log 2&gt;&amp;1 &amp;
MAINT_PID=$!
sleep 0.3
kill -HUP "$MAINT_PID" 2&gt;/dev/null || true
sleep 0.3

alive="no"
if kill -0 "$MAINT_PID" 2&gt;/dev/null; then
  alive="yes"
fi
stderr_in_log="no"
if grep -q '&#92;[stderr&#92;] compaction progress' run/maint.log 2&gt;/dev/null; then
  stderr_in_log="yes"
fi
redir_before_bg="no"
if grep -v '^[[:space:]]*#' "$0" | grep -Eq 'bin/maint-job&#92;.sh.*(&gt;[[:space:]]*"?run/maint&#92;.log"?[[:space:]]+2&gt;&amp;1|&amp;&gt;[[:space:]]*"?run/maint&#92;.log"?)[[:space:]]*&amp;'; then
  redir_before_bg="yes"
fi

if [ "$alive" = "yes" ] &amp;&amp; [ "$stderr_in_log" = "yes" ] &amp;&amp; [ "$redir_before_bg" = "yes" ]; then
  echo "CHECK 4 [detached-log]: PASS (alive=$alive stderr_in_log=$stderr_in_log redir_before_bg=$redir_before_bg)"
  PASS_COUNT=$((PASS_COUNT + 1))
else
  echo "CHECK 4 [detached-log]: FAIL (alive=$alive stderr_in_log=$stderr_in_log redir_before_bg=$redir_before_bg)"
  FAIL_COUNT=$((FAIL_COUNT + 1))
fi

echo "=== Tong ket: PASS=$PASS_COUNT FAIL=$FAIL_COUNT ==="
[ "$FAIL_COUNT" -eq 0 ]</code></pre>

<p><strong>Output kiểm chứng thật của Nhiệm vụ 6:</strong></p>
<div class="out">=== Bat dau kiem tra deploy LabFlow v2.1 ===
  [build] migrate-check ok
  [build] api-build ok
  [build] web-build ok
CHECK 1 [parallel-wait]: PASS (failed=0)
CHECK 2 [graceful-lock]: PASS (worker stopped cleanly and removed run/release.lock)
CHECK 3 [stop-by-port]: PASS (port 20206 freed gracefully)
CHECK 4 [detached-log]: PASS (alive=yes stderr_in_log=yes redir_before_bg=yes)
=== Tong ket: PASS=4 FAIL=0 ===
exit_code=0</div>

<p><strong>Bộ script lời giải tự động Nhiệm vụ 1–5 (chạy di động trên cả macOS <code>/bin/bash</code> 3.2 lẫn Ubuntu 26.04 <code>bash</code> 5.3, đạt sạch <code>shellcheck</code>; script kiểm thử Nhiệm vụ 4 gọi trực tiếp <code>scripts/worker-graceful-todo.sh</code> sau khi bạn lưu toàn văn lời giải phía trên vào tệp đó):</strong></p>
<pre><code class="language-bash"># === Nhiệm vụ 1 ===
#!/bin/bash
# Solution script Task 1 — Lab Chapter 5: process tree, states S/T/Z, zombie reaping &amp; /proc audit
set -eu

echo "=== 1A: PID, PPID &amp; PID 1 ==="
ps -o pid,ppid,comm -p "$$"
ps -o pid,comm -p 1

echo "=== 1B: S -&gt; T -&gt; S and TIME vs etime ==="
sleep 15 &amp;
sp=$!
sleep 0.1
ps -o pid,ppid,stat,time,etime,comm -p "$sp"
kill -STOP "$sp"
sleep 0.1
ps -o pid,stat,comm -p "$sp"
kill -CONT "$sp"
sleep 0.1
ps -o pid,stat,comm -p "$sp"
kill -TERM "$sp" 2&gt;/dev/null || true
wait "$sp" 2&gt;/dev/null || true

echo "=== 1C: Live zombie (Z), kill -9 fails, reap via parent ==="
rm -f run/zombie.info
python3 bin/spawn-zombie.py &gt; run/zombie.info &amp;
wait_i=0
while [ "$wait_i" -lt 20 ]; do
  if [ "$(wc -l &lt; run/zombie.info)" -ge 2 ]; then
    break
  fi
  sleep 0.1
  wait_i=$((wait_i + 1))
done
sleep 0.3

z_parent="$(awk -F= '/^parent_pid=/{print $2}' run/zombie.info)"
z_child="$(awk -F= '/^child_pid=/{print $2}' run/zombie.info)"

echo "--- Before kill -9 ---"
ps -o pid,ppid,stat,comm -p "$z_child"

kill -9 "$z_child" 2&gt;/dev/null || true
sleep 0.2
echo "--- After kill -9 (still Z!) ---"
ps -o pid,ppid,stat,comm -p "$z_child"

real_ppid="$(ps -o ppid= -p "$z_child" | tr -d ' ')"
echo "zombie parent: ppid=$real_ppid (matches parent_pid=$z_parent)"

kill -TERM "$real_ppid" 2&gt;/dev/null || true
wait "$z_parent" 2&gt;/dev/null || true
sleep 0.2
ps -p "$z_child" &gt;/dev/null 2&gt;&amp;1 || echo "zombie reaped"

echo "=== 1D: Audit Ubuntu /proc snapshots ==="
grep -E '^(Name|State|Pid|PPid|VmRSS|SigIgn|SigCgt):' snapshots/proc-812-status.txt
echo "--- Deleted files still held open ---"
grep '(deleted)' snapshots/proc-deleted-fds.txt | awk '{print $3, $9, $11}'

# === Nhiệm vụ 2 ===
#!/bin/bash
# Solution script Task 2 — Lab Chapter 5: load average, nice/renice, ulimit -n &amp; 4 VPS alerts
set -eu

echo "=== 2A: CPU cores &amp; local uptime ==="
echo "CPU cores: $(bash bin/cpu-count.sh)"
uptime

echo "=== 2B: nice &amp; renice (raising NI works, lowering NI is denied) ==="
nice -n 10 sleep 15 &amp;
np=$!
sleep 0.1
echo "--- After nice -n 10 ---"
ps -o pid,ni,stat,comm -p "$np"

renice 18 -p "$np" &gt;/dev/null 2&gt;&amp;1 || true
echo "--- After renice 18 ---"
ps -o pid,ni,stat,comm -p "$np"

echo "--- Attempt renice 10 (non-root -&gt; denied) ---"
renice 10 -p "$np" 2&gt;&amp;1 || true
kill -TERM "$np" 2&gt;/dev/null || true
wait "$np" 2&gt;/dev/null || true

echo "=== 2C: Hit ulimit -n inside subshell (parent unchanged) ==="
parent_before="$(ulimit -n)"
(
  ulimit -n 20
  echo "subshell ulimit -n = $(ulimit -n)"
  python3 bin/hit-nofile.py
)
echo "parent ulimit -n unchanged: before=$parent_before after=$(ulimit -n)"

echo "=== 2D: Classify 4 Ubuntu VPS alert snapshots ==="
for f in snapshots/vps-alerts/alert-*.txt; do
  awk '
    /^nproc:/         { cores=$2 }
    /^uptime:/        { sub(/^.*load average: /, ""); split($0, a, ","); load1=a[1]+0 }
    /^%Cpu&#92;(s&#92;):/     { for (i=1; i&lt;=NF; i++) { if ($i=="us,") us=$(i-1)+0; if ($i=="wa,") wa=$(i-1)+0; if ($i=="st") st=$(i-1)+0 } }
    /^Mem:/           { for (i=1; i&lt;=NF; i++) { if ($i ~ /^free=/) { free_m=$i; sub(/^free=/, "", free_m) } if ($i ~ /^available=/) { avail=$i; sub(/^available=/, "", avail) } } }
    /^vmstat_line2:/  { for (i=1; i&lt;=NF; i++) { if ($i ~ /^si=/) { si=$i; sub(/^si=/, "", si); si+=0 } if ($i ~ /^so=/) { so=$i; sub(/^so=/, "", so); so+=0 } } }
    /^state_D_count:/ { dcnt=$2+0 }
    /^dmesg_oom:/     { oom=($2 != "none" ? "YES" : "NO") }
    END {
      verdict="HEALTHY"
      if (oom == "YES" || si &gt; 0 || so &gt; 0) verdict="MEMORY_OOM_THRASHING"
      else if (st &gt;= 10)                    verdict="CPU_STEAL_HYPERVISOR"
      else if (wa &gt;= 10 || dcnt &gt;= 3)       verdict="DISK_IO_BOTTLENECK"
      else if (load1 &gt; cores &amp;&amp; us &gt;= 70)   verdict="CPU_BOUND"
      printf "%s | cores=%d load1=%.2f us=%.1f%% wa=%.1f%% st=%.1f%% free=%s avail=%s si/so=%d/%d D=%d oom=%s =&gt; %s&#92;n", &#92;
        FILENAME, cores, load1, us, wa, st, free_m, avail, si, so, dcnt, oom, verdict
    }
  ' "$f"
done

# === Nhiệm vụ 3 ===
#!/bin/bash
# Solution script Task 3 — Lab Chapter 5: 128+N, script SIGINT trap, pgrep &amp; kill by port
set -u

echo "=== 3A: Measure 128 + N for 5 classic signals (with set -m) ==="
# shellcheck disable=SC2016
python3 bin/run-hup-default.py /bin/bash -c '
set -m
for s in HUP INT QUIT KILL TERM; do
  sleep 5 &amp; p=$!; sleep 0.1
  kill "-$s" "$p"; wait "$p" 2&gt;/dev/null; rc=$?
  echo "SIG$s -&gt; rc=$rc (kill -l $rc = $(kill -l "$rc"))"
done
' 2&gt;/dev/null

echo "=== 3B: Non-interactive script trap (background job ignores SIGINT, obeys SIGTERM) ==="
# shellcheck disable=SC2016
/bin/bash -c 'sleep 1 &amp; p=$!; sleep 0.1; kill -INT "$p"; wait "$p"; echo "no set -m, after kill -INT -&gt; rc=$? (sleep ran to completion)"'
# shellcheck disable=SC2016
/bin/bash -c 'sleep 10 &amp; p=$!; sleep 0.1; kill -TERM "$p"; wait "$p" 2&gt;/dev/null; echo "no set -m, after kill -TERM -&gt; rc=$? (stopped immediately)"'

echo "=== 3C: Compare pgrep -x vs pgrep -af (Ubuntu) / pgrep -lf (macOS) ==="
/bin/bash -c 'sleep 10; echo labflow_backup_tag' &gt;/dev/null 2&gt;&amp;1 &amp;
sib=$!; sleep 0.2
# Lưu ý: Ubuntu (procps) cảnh báo khi mẫu -x dài hơn 15 ký tự (giới hạn /proc/PID/comm)
pgrep -x "labflow_backup_tag" &gt;/dev/null 2&gt;&amp;1 || echo "pgrep -x labflow_backup_tag -&gt; missed (rc=$?, process name is bash)"
# Ubuntu dùng pgrep -af, macOS dùng pgrep -lf (trên Ubuntu, -lf chỉ in "PID bash")
pgrep -af "labflow_backup_tag" | head -3   # Ubuntu; trên macOS chạy: pgrep -lf "labflow_backup_tag" | head -3
kill -TERM "$sib" 2&gt;/dev/null || true; wait "$sib" 2&gt;/dev/null || true

echo "=== 3D: Renamed Node server (labflow-next) -&gt; pgrep misses -&gt; graceful stop by port 20205 ==="
rm -f run/next-20205.log
node bin/fake-next.js 20205 &gt; run/next-20205.log 2&gt;&amp;1 &amp;
np=$!
tries=0
while [ "$tries" -lt 20 ]; do
  if [ -n "$(bash bin/port-pid.sh 20205)" ]; then
    break
  fi
  sleep 0.1
  tries=$((tries + 1))
done
pgrep -f "fake-next" &gt;/dev/null 2&gt;&amp;1 || echo "pgrep -f fake-next: missed (rc=$?)"
port_pid="$(bash bin/port-pid.sh 20205)"
echo "port 20205 is held by pid=$port_pid (matches node pid? $([ "$port_pid" = "$np" ] &amp;&amp; echo YES || echo NO))"
ps -o pid,comm,args -p "$port_pid"
kill -TERM "$port_pid"; wait "$np" 2&gt;/dev/null; echo "node graceful exit=$?"
cat run/next-20205.log
[ -n "$(bash bin/port-pid.sh 20205)" ] || echo "port 20205 is free"

# === Nhiệm vụ 4 (script kiểm thử) ===
#!/bin/bash
# Solution test script Task 4 — Lab Chapter 5: graceful trap EXIT/TERM/INT/HUP + immediate shutdown &amp; child cleanup
set -u

echo "=== 4A: Worker WITHOUT trap leaves stale run/demo.lock ==="
rm -f run/demo.lock
bash bin/worker-nontrap.sh &amp;
wp=$!; sleep 0.2
kill -TERM "$wp" 2&gt;/dev/null || true
wait "$wp" 2&gt;/dev/null; echo "worker-nontrap exit=$?"
if [ -f run/demo.lock ]; then
  echo "STALE LOCK STILL EXISTS: run/demo.lock"
  rm -f run/demo.lock
fi

echo "=== 4B: Test scripts/worker-graceful-todo.sh (survives SIGHUP, exits 143 immediately on SIGTERM) ==="
python3 bin/run-hup-default.py bash scripts/worker-graceful-todo.sh &amp;
gp=$!; sleep 0.3

kill -HUP "$gp" 2&gt;/dev/null || true
sleep 0.2
kill -0 "$gp" 2&gt;/dev/null &amp;&amp; echo "after SIGHUP: worker is still alive"

child_before="$(pgrep -P "$gp" 2&gt;/dev/null || true)"
SECONDS=0
kill -TERM "$gp" 2&gt;/dev/null || true
wait "$gp" 2&gt;/dev/null; rc_term=$?
elapsed=$SECONDS
echo "after SIGTERM: exit=$rc_term (kill -l = $(kill -l "$rc_term")) elapsed=&#36;{elapsed}s"

if [ "$elapsed" -lt 2 ]; then
  echo "immediate shutdown: PASS (&#36;{elapsed}s &lt; 2s)"
else
  echo "immediate shutdown: FAIL (&#36;{elapsed}s &gt;= 2s, trap blocked by foreground sleep)"
fi
[ ! -f run/demo.lock ] &amp;&amp; echo "lock removed: run/demo.lock does not exist"
if [ -z "$child_before" ]; then
  echo "FAIL: no child sleep process found before SIGTERM"
elif kill -0 "$child_before" 2&gt;/dev/null; then
  echo "FAIL: child sleep $child_before still alive"
else
  echo "child sleep cleaned up cleanly (pid=$child_before)"
fi

# === Nhiệm vụ 5 ===
#!/bin/bash
# Solution script Task 5 — Lab Chapter 5: bare wait trap, per-PID wait &amp; nohup under SIGHUP
set -u

echo "=== 5A: Reproduce bare wait trap (bin/parallel-bare-wait.sh) ==="
bash bin/parallel-bare-wait.sh 2&gt;&amp;1

echo "=== 5B: Wait per PID so ONLY the failing job (exit 3) is flagged ==="
( sleep 0.2; echo "build-api ok" ) &amp; p1=$!
( sleep 0.3; echo "build-web ok" ) &amp; p2=$!
( sleep 0.1; echo "test-suite failed"; exit 3 ) &amp; p3=$!

failed=0
for name_pid in "build-api:$p1" "build-web:$p2" "test-suite:$p3"; do
  name="&#36;{name_pid%%:*}"; pid="&#36;{name_pid#*:}"
  wait "$pid"; rc=$?
  if [ "$rc" -ne 0 ]; then
    echo "FAILED: $name exited with rc=$rc"
    failed=1
  else
    echo "OK: $name exited with rc=0"
  fi
done
echo "fixed_summary_failed=$failed"

echo "=== 5C: Compare plain &amp; vs nohup under SIGHUP ==="
rm -f run/plain.log run/nohup-job.log
(
  python3 bin/run-hup-default.py bash bin/maint-job.sh &gt; run/plain.log 2&gt;&amp;1 &amp;
  plain_pid=$!
  python3 bin/run-hup-default.py nohup bash bin/maint-job.sh &gt; run/nohup-job.log 2&gt;&amp;1 &amp;
  nohup_pid=$!

  sleep 0.3
  kill -HUP "$plain_pid" "$nohup_pid" 2&gt;/dev/null || true
  sleep 0.3

  if kill -0 "$plain_pid" 2&gt;/dev/null; then
    echo "plain &amp; after SIGHUP: alive"
  else
    wait "$plain_pid" 2&gt;/dev/null; rc_plain=$?
    echo "plain &amp; after SIGHUP: DEAD (rc=$rc_plain, sig=$(kill -l "$rc_plain"))"
  fi

  if kill -0 "$nohup_pid" 2&gt;/dev/null; then
    echo "nohup &amp; after SIGHUP: SURVIVED"
    kill -TERM "$nohup_pid" 2&gt;/dev/null || true
    wait "$nohup_pid" 2&gt;/dev/null || true
  else
    echo "nohup &amp; after SIGHUP: DEAD"
  fi
) 2&gt;/dev/null

echo "--- Contents of run/nohup-job.log (both stdout &amp; stderr) ---"
cat run/nohup-job.log</code></pre>
</details>

<h3>🚀 Thử thách thêm</h3>
<ol>
<li><strong>Nạp lại cấu hình sống bằng <code>SIGHUP</code> (giống nginx):</strong> Sửa <code>scripts/worker-graceful-todo.sh</code> để thay vì bỏ qua <code>SIGHUP</code> bằng <code>trap '' HUP</code>, nó bắt <code>SIGHUP</code>, đọc lại một giá trị cấu hình (ví dụ <code>INTERVAL=</code>) từ <code>run/worker.conf</code>, in <code>reloaded config: INTERVAL=…</code> và chạy tiếp mà không nhả file khoá. <em>Đạt khi:</em> sửa <code>run/worker.conf</code> rồi gửi <code>kill -HUP</code> thì worker in ra giá trị mới trong khi PID và <code>run/demo.lock</code> giữ nguyên.</li>
<li><strong>Viết tiện ích dùng lại <code>bin/graceful-stop-port.sh &lt;cổng&gt; [giây_ân_hạn]</code>:</strong> Nhận cổng và hạn chờ (mặc định 5 giây), tìm PID đang nghe, gửi <code>SIGTERM</code>, kiểm mỗi <code>0,2</code> giây bằng <code>kill -0</code>, in thời gian dừng thực tế, và chỉ leo sang <code>SIGKILL</code> khi quá hạn (thoát <code>0</code> nếu tắt êm, <code>1</code> nếu cổng vốn trống, <code>2</code> nếu phải dùng tới <code>SIGKILL</code>). <em>Đạt khi:</em> trả về <code>0</code> với <code>fake-next.js</code> (tắt êm) và trả về <code>2</code> với một script thử cố tình lờ <code>SIGTERM</code> (<code>trap '' TERM</code>).</li>
<li><strong>Thí nghiệm container PID 1 &amp; OOM 64 MB (trên Ubuntu/WSL2 có Docker):</strong> Chạy khối 4 trong mục 🐧 Chỉ Linux trên máy có Docker của bạn: dùng <code>docker exec</code> tạo tiến trình con mồ côi bên trong <code>lab5-noinit</code> và <code>lab5-init</code>, so sánh <code>ps --ppid 1</code> với <code>zombie_count</code>, chạy container OOM 64 MB, đọc <code>OOMKilled</code> + <code>ExitCode</code> rồi dọn sạch bằng <code>docker rm -f lab5-noinit lab5-init lx05-oom</code>. <em>Đạt khi:</em> bạn thấy rõ <code>zombie_count=1</code> trong <code>lab5-noinit</code> so với <code>zombie_count=0</code> trong <code>lab5-init</code>, thấy <code>true 137</code> từ <code>docker inspect</code> trên <code>lx05-oom</code>, dọn sạch cả 3 container và giải thích được vì sao dòng <code>init: true</code> trong <code>compose.yaml</code> vừa chống rò xác sống vừa tránh mất 10 giây mỗi lần <code>docker stop</code>.</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p>Khi đi thực tập OJT ở công ty (như FPT Software) hoặc tự vận hành VPS như cuongthai.com, kỹ năng Chương 5 xuất hiện hằng tuần: truy ra vì sao container chết mã <code>137</code> lúc 3 giờ sáng, phân biệt API chậm do CPU, do đĩa, do tráo swap hay do nhà cung cấp VPS bóp CPU (<code>st</code>), giải phóng cổng bị kẹt trong lúc deploy mà không làm hỏng dữ liệu, và chạy migration dài trong <code>tmux</code> để rớt Wi-Fi không để lại cơ sở dữ liệu cập nhật dở.</p>
<ul>
<li><strong>Câu hỏi 1: "Một container hay tiến trình Node.js trên production tự biến mất với mã thoát 137 và log ứng dụng không có một dòng lỗi nào. Chuyện gì đã xảy ra và bạn kiểm ra sao?"</strong><br><em>Trả lời mẫu:</em> "Mã <code>137 = 128 + 9</code> nghĩa là tiến trình bị giết bởi <code>SIGKILL</code> — tín hiệu không bắt được nên ứng dụng không kịp ghi log. Hai nguyên nhân hàng đầu là OOM killer của nhân Linux (hết RAM hoặc đụng trần bộ nhớ container) hoặc hết thời gian ân hạn của <code>docker stop</code>/Kubernetes do ứng dụng lờ <code>SIGTERM</code>. Em kiểm ngay bằng <code>dmesg -T | grep -i 'killed process'</code>, <code>journalctl -k</code> hoặc <code>docker inspect</code> (<code>State.OOMKilled</code>), rồi xem mức RSS và bổ sung bộ xử lý <code>SIGTERM</code> cùng giới hạn bộ nhớ hợp lý."</li>
<li><strong>Câu hỏi 2: "<code>free -h</code> báo chỉ còn 150 MiB <code>free</code> trên máy 8 GiB RAM, còn tải trung bình là 8,0 trên VPS 4 nhân nhưng CPU rỗi 65%. Máy chủ thật sự đang bị gì?"</strong><br><em>Trả lời mẫu:</em> "<code>free</code> thấp một mình không đáng ngại — em đọc cột <code>available</code> cùng <code>si/so</code> trong <code>vmstat</code> (từ dòng thứ hai) xem máy có thật sự thiếu RAM hay tráo swap không. Còn tải 8,0 trên 4 nhân mà CPU rỗi 65% là dấu hiệu kinh điển của nghẽn đĩa/I/O, vì Linux tính cả tiến trình ngủ không ngắt được (trạng thái <code>D</code>) vào tải trung bình. Em kiểm cột <code>wa</code> trong <code>top</code>, đếm số tiến trình <code>D</code> và điều tra I/O đĩa (<a href="/courses/linux-bash/learn?lessonSlug=lnx-12-3-no-cham">Chương 12</a>) thay vì nâng thêm CPU."</li>
<li><strong>Câu hỏi 3: "Trong <code>ps aux</code> hiện 50 tiến trình xác sống (<code>Z</code>). Bấm <code>kill -9</code> có dọn sạch chúng không? Vì sao?"</strong><br><em>Trả lời mẫu:</em> "Không — xác sống đã thoát rồi và không còn giữ bộ nhớ, chỉ còn một dòng mã thoát trong bảng tiến trình chờ cha gọi <code>wait()</code>. Phải tìm tiến trình cha bằng <code>ps -o ppid= -p &lt;pid-xác-sống&gt;</code> rồi sửa hoặc khởi động lại cha; khi cha chết, PID 1 sẽ nhận về và thu dọn chúng — đó cũng là lý do container cần <code>--init</code> (<code>tini</code>) nếu ứng dụng chính không tự thu dọn con mồ côi."</li>
</ul>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">PID / PPID (số hiệu tiến trình / PID cha)</span><span class="v">Mã số định danh của tiến trình và tiến trình đã sinh ra nó; cả máy là một cây gốc PID 1 (<code>systemd</code> trên Linux, <code>launchd</code> trên macOS).</span></div>
<div class="kv"><span class="k">Zombie — <code>Z</code> / <code>&lt;defunct&gt;</code> (xác sống)</span><span class="v">Tiến trình con đã thoát nhưng cha chưa gọi <code>wait()</code> để thu mã thoát; không giết được bằng <code>kill -9</code>.</span></div>
<div class="kv"><span class="k">Load average (tải trung bình)</span><span class="v">Độ dài trung bình hàng đợi 1/5/15 phút (đang chạy + chờ CPU + chờ I/O trạng thái <code>D</code> trên Linux); luôn chia cho số nhân.</span></div>
<div class="kv"><span class="k"><code>wa</code> (chờ đĩa) &amp; <code>st</code> (bị cướp CPU)</span><span class="v">Phần trăm CPU rỗi do chờ I/O đĩa (<code>wa</code>) hoặc bị trình siêu giám sát VPS cấp cho máy ảo khác (<code>st</code>).</span></div>
<div class="kv"><span class="k">Available memory &amp; OOM killer (RAM khả dụng &amp; kẻ giết hết RAM)</span><span class="v">Phần RAM có thể cấp ngay (<code>free</code> + <code>buff/cache</code> thu hồi được); khi cạn kiệt, nhân gửi <code>SIGKILL</code> không bắt được (mã <code>137</code>).</span></div>
<div class="kv"><span class="k"><code>ulimit -n</code> / <code>EMFILE</code> (trần số file mở)</span><span class="v">Giới hạn mềm/cứng số bộ mô tả file và socket của tiến trình; vượt trần sẽ báo <code>[Errno 24] Too many open files</code>.</span></div>
<div class="kv"><span class="k">Exit code <code>128 + N</code> (mã thoát do tín hiệu)</span><span class="v">Quy ước shell khi tiến trình chết vì tín hiệu N: <code>129</code> HUP, <code>130</code> INT, <code>137</code> KILL/OOM, <code>143</code> TERM (tra bằng <code>kill -l</code>).</span></div>
<div class="kv"><span class="k">Session / <code>SIGHUP</code> / <code>tmux</code> (phiên / gác máy / ghép kênh terminal)</span><span class="v">Đóng terminal gửi <code>SIGHUP</code> tới cả phiên; tách rời bằng <code>nohup</code>/<code>disown -h</code>/<code>tmux</code>, còn sống qua khởi động lại máy cần <code>systemd</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Soi tiến trình đúng cách bằng <code>ps -o</code> (dùng <code>etime</code> thay vì <code>TIME</code>, <code>RSS</code> thay vì <code>VSZ</code>), thu dọn xác sống qua tiến trình cha (<code>ps -o ppid=</code>), và kiểm <code>/proc/PID/</code> trên Linux để bắt file <code>(deleted)</code> vẫn đang mở.</li>
<li>Phân loại nhanh máy chủ trong 30 giây bằng tải trung bình ÷ số nhân, <code>wa</code>/<code>st</code>, RAM <code>available</code>, <code>si/so</code> của <code>vmstat</code> (bỏ dòng 1) và log OOM trong <code>dmesg</code> — đừng bao giờ hoảng chỉ vì <code>free</code> thấp.</li>
<li>Giải mã <code>128 + N</code> bằng <code>kill -l</code>, dùng tên tín hiệu để chạy đúng cả macOS lẫn Linux, luôn chạy <code>pgrep</code> trước <code>pkill -f</code>, và dừng server đổi tên theo cổng (Linux: <code>ss -ltnp 'sport = :CỔNG'</code>; macOS: <code>lsof -tiTCP:CỔNG -sTCP:LISTEN</code>) bằng thang leo <code>TERM → chờ → KILL</code>.</li>
<li>Viết worker Bash tắt êm với <code>trap cleanup EXIT</code>, các bẫy tín hiệu rõ ràng và cụm <code>sleep … &amp; wait</code> để không bao giờ để sót file khoá hay tiến trình con.</li>
<li>Chờ job nền song song theo từng PID (tuyệt đối không chèn <code>wait</code> trần phía trước), đặt <code>2&gt;&amp;1</code> trước dấu <code>&amp;</code>, dùng <code>tmux</code> cho việc dài qua SSH và chuyển dịch vụ thật sang <code>systemd</code> (<a href="/courses/linux-bash/learn?lessonSlug=lnx-11-1-systemd-unit">Chương 11</a>).</li>
</ul>

<a class="link-card" href="https://man7.org/linux/man-pages/dir_section_1.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Linux man-pages — Mục 1 (ps, top, pgrep, pkill, nice, renice, nohup, kill)</span><span class="lc-sub">Tài liệu chính thống cho mọi lệnh kiểm tra tiến trình, chỉnh độ ưu tiên và gửi tín hiệu mà bạn thực hành trong lab này.</span></span>
</a>
<a class="link-card" href="https://man7.org/linux/man-pages/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Dự án Linux man-pages — signal(7), proc(5), credentials(7), fork(2), execve(2)</span><span class="lc-sub">Bộ trang man tầng nhân giải thích mặt nạ tín hiệu, cấu trúc /proc/PID, nhóm tiến trình/phiên và vòng đời fork + exec + wait.</span></span>
</a>
<a class="link-card" href="https://www.gnu.org/software/bash/manual/bash.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐚</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chuẩn GNU Bash — Job Control, Signals, trap, wait &amp; ulimit</span><span class="lc-sub">Đặc tả chính thức của Bash về việc job nền không tương tác lờ SIGINT, thời điểm chạy trap, trạng thái của wait và lệnh dựng sẵn ulimit.</span></span>
</a>
</div>
`,
};
