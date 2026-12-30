/**
 * linux-bash — 🧪 Lab 7 — Hardening LabFlow Deploy & Backup Scripts for 3 AM Production / 🧪 Lab 7 — Gia cố script deploy và sao lưu LabFlow chạy lúc 3 giờ sáng
 * BỔ SUNG LAB (30/12/2026): bản nháp soạn 12/2026, sửa tay + chạy thật từng khối trên Ubuntu 26.04 (WSL2, bash 5.3, uutils coreutils 0.10). Sửa tay trực tiếp ở đây.
 */
export default {
  title: "🧪 Lab 7 — Hardening LabFlow Deploy & Backup Scripts for 3 AM Production|||🧪 Lab 7 — Gia cố script deploy và sao lưu LabFlow chạy lúc 3 giờ sáng",
  slug: "lnx-lab-7",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Thực hành tổng hợp Chương 7 trên LabFlow v2.3: gia cố bộ khung set -Eeuo pipefail, trị điểm mù -e, cd hỏng trong chuỗi &&, CRLF từ Windows và readlink -f; dựng cửa trước CLI bằng getopts, while/case cờ dài, tiền kiểm và run() --dry-run; đo 6 cách script chết với trap EXIT/INT/ERR, mktemp và tính bền vững chạy lại; gỡ lỗi không rắc echo bằng bash -n, ShellCheck, PS4 + bash -x, log phân mức và env -i; sửa trọn 6 lỗi thật trong script deploy 9 khối rồi kiểm bảng kiểm 7 mục trước khi commit.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Hands-on Lab · Writing scripts for production</span>
<h2>Hardening LabFlow deploy and backup scripts to survive 3 AM without supervision</h2>
<p class="lead">Turn every lesson of Chapter 7 into muscle memory on a real release-night crisis in <strong>LabFlow v2.3</strong>: lock down strict mode (<code>set -Eeuo pipefail</code>) and expose every blind spot of <code>-e</code>, Windows CRLF line endings, and <code>cd</code> inside <code>&amp;&amp;</code>; build a four-gate CLI front door with <code>getopts</code>, a <code>while/case</code> long-option parser, preflight validation, and <code>run() --dry-run</code>; prove all six ways a script dies under <code>trap EXIT/INT/ERR</code> and <code>mktemp -d</code>; debug systematically with <code>bash -n</code>, real <code>ShellCheck</code>, <code>PS4 + bash -x</code>, leveled logs, and <code>env -i</code>; and finally hunt down and repair 6 real production bugs in a 9-block deploy script before running a 7-item pre-commit checklist.</p>

<h3>🎬 Scenario</h3>
<p>Continuing straight from your Chapter 6 work on your SWP391 project <strong>LabFlow</strong> (Express + TypeScript + Next.js + Prisma + PostgreSQL + Redis on an Ubuntu 24.04 VPS), the team tried to automate both deployment and 03:00 AM nightly backups for <strong>LabFlow v2.3</strong>. By Monday morning, five silent failures had hit the staging environment:</p>
<blockquote><p>"A teammate on Windows edited <code>scripts/sync-crlf.sh</code> — now Linux throws <code>set: pipefail^M: invalid option name</code>, and even after stripping <code>&#92;r</code>, a broken <code>cd /srv/labflow-missing &amp;&amp; ...</code> still prints <code>Deploy xong</code> and exits <code>0</code>! Meanwhile, our backup script has no proper flags or <code>--dry-run</code>, our nightly job leaves orphan temp folders whenever it fails mid-run, our <code>trap ERR</code> stayed completely silent inside <code>main()</code>, our cron report runs fine by hand yet crashes with <code>command not found</code> at 03:00 AM, and our 9-block <code>scripts/deploy-broken.sh</code> fails all 7 acceptance checks. Harden every script and make <code>verify-deploy.sh</code> pass 7/7 before tonight's freeze."</p></blockquote>
<p>Estimated time: <strong>75–100 minutes</strong>. Everything runs safely inside an isolated folder <code>~/lab-lnx-7</code> using local mock CLI tools (<code>mock-bin/lf-builder</code>, <code>lf-remote</code>, <code>lf-http</code>, <code>lf-dump</code>) with <strong>zero <code>sudo</code></strong>, zero real <code>docker</code>/<code>ssh</code>/network calls, and zero changes outside the lab workspace.</p>
<p>This lab practises every lesson of Chapter 7: <a href="/courses/linux-bash/learn?lessonSlug=lnx-7-1-khung-script">7.1 — Boilerplate: shebang, strict mode &amp; its traps</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-7-2-tham-so-kiem-tra">7.2 — Arguments, options &amp; validation</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-7-3-trap-don-dep">7.3 — trap, temp files &amp; locks: clean up no matter what</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-7-4-go-loi-script">7.4 — Debugging without sprinkling echo everywhere</a>, and <a href="/courses/linux-bash/learn?lessonSlug=lnx-7-5-script-hoan-chinh">7.5 — A complete script, and when Bash is the wrong tool</a>.</p>

<div class="note-ct"><p><strong>Real incidents from cuongthai.com behind this lab:</strong> Every safeguard in Chapter 7 maps directly to real production incidents on <strong>cuongthai.com</strong> (Cloudflare → nginx → Docker Compose on a 6 GB VPS): (1) on <strong>03/07/2026</strong> and <strong>06/07/2026</strong>, two deploy workflows raced each other after a push to <code>main</code> — producing 500 errors (DB schema lagging behind the new image), an <code>Exited (137)</code> container, and orphan containers (fixed by removing auto-deploy-on-push and running a single manual script with a fixed sequence and lock); (2) on <strong>02/07/2026</strong>, production ran an incomplete old build missing route <code>/api/v1/gifs</code> → 404 (fixed by adding the end-of-deploy <code>smoke_test</code> that rejects HTTP 404); (3) on <strong>18/08/2026</strong>, building with the wrong Dockerfile caused a 7-minute 502 outage and a separate deploy crashed mid-way with <code>no space left on device</code> when disk dropped to 1.8 GB (proving preflight checks and cleanup traps are non-negotiable); and (4) on <strong>19–20/08/2026</strong>, concurrent release runs bumped versions 11 times in 4.5 hours and double-built the same release — because queuing is not the same as rejecting overlap (<code>flock -n</code>). For the server-side deployment counterpart, see <a href="/courses/deploy-vps/learn?lessonSlug=deploy-7-1-co-shell">Deploying to a VPS 7.1–7.5</a>, <a href="/courses/git/learn?lessonSlug=git-14-4-windows-crlf">Git &amp; GitHub 14.4 (Windows CRLF &amp; .gitattributes)</a>, and <a href="/courses/github-actions/learn?lessonSlug=ga-0-1-may-toi-chay-duoc">GitHub Actions 0.1</a>.</p></div>

<div class="callout ok"><p><strong>Five everyday mental models to anchor Chapter 7:</strong> (1) <strong><code>set -Eeuo pipefail</code></strong>: a household circuit breaker that trips the millisecond a wire shorts instead of letting heat spread through the wall — while remembering the three appliances wired outside the breaker (conditions, <code>&amp;&amp;</code>/<code>||</code> lists, and <code>local x=$(...)</code>). (2) <strong>Four-gate CLI (<code>parse → validate → preflight → run</code>)</strong>: a pilot's pre-flight checklist before starting the engines — if fuel is low or a flap is stuck, abort on the runway instead of halfway over the ocean. (3) <strong><code>trap cleanup EXIT</code></strong>: telling yourself "no matter why I leave the kitchen — dinner finished, phone call, or fire alarm — turn off the stove on the way out." (4) <strong><code>flock -n</code></strong>: a restroom deadbolt that automatically unlocks the instant the person inside leaves (even if carried out) — the next person sees it locked and skips instead of barging in. (5) <strong><code>stdout</code> vs <code>stderr</code></strong>: the shipping dock (clean machine-readable value captured by <code>$(...)</code>) versus the intercom speaker (human progress logs that must never get taped onto the parcel).</p></div>

<div class="callout warn"><p><strong>Security &amp; attacker lens:</strong> Three real production vulnerabilities come straight from sloppy shell scripts: (1) <strong>Insecure temporary file / symlink attack (CWE-377)</strong> — writing to a predictable path like <code>/tmp/deploy.$$</code> lets another local user pre-create a symlink pointing to a file YOU own; your script then silently overwrites their chosen target with your privileges (always use atomic <code>mktemp -d</code> with mode <code>700</code>). (2) <strong>Credential leakage via <code>set -x</code></strong> — trace output expands every variable and writes to <code>stderr</code>, meaning tokens and database URLs land in plaintext inside systemd journals, CI logs, or cron emails (guard tracing behind <code>&#36;{DEBUG:-0}</code> and disable trace around secrets). (3) <strong>Floating tag &amp; path-guard bypass</strong> — allowing <code>latest</code> on production makes rollbacks impossible, and skipping path checks on <code>rm -rf</code> / backup targets lets <code>/</code> or <code>..</code> turn a routine job into data loss.</p></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Task 1</span><span class="lz-t">Boilerplate &amp; CRLF (7.1)</span><span class="lz-d">Prove <code>set -u</code>, <code>pipefail</code>, 3 <code>-e</code> blind spots, Windows CRLF, <code>cd</code> inside <code>&amp;&amp;</code>, and <code>readlink -f</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 2</span><span class="lz-t">CLI Front Door (7.2)</span><span class="lz-d">Measure <code>"$@"</code> vs <code>$@</code>, practise <code>getopts</code>, and complete <code>backup-cli-todo.sh</code> with 4 gates &amp; <code>--dry-run</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 3</span><span class="lz-t">Traps &amp; Idempotency (7.3)</span><span class="lz-d">Measure all 6 script deaths, <code>mktemp</code> 700, <code>trap INT</code> without <code>exit</code>, <code>set -E</code> for <code>ERR</code>, and idempotent reruns.</span></div>
<div class="lz-step"><span class="lz-k">Task 4</span><span class="lz-t">Debug Ladder (7.4)</span><span class="lz-d">Run <code>bash -n</code>, real <code>ShellCheck</code>, <code>PS4 + bash -x</code>, secret-leak proof, leveled logging, and <code>env -i</code> cron repro.</span></div>
<div class="lz-step"><span class="lz-k">Task 5</span><span class="lz-t">Fix 9-Block Deploy (7.5)</span><span class="lz-d">Diagnose &amp; repair 6 real bugs (2 <code>TODO</code>, 4 unmarked) in <code>deploy-broken.sh</code> until <code>verify-deploy.sh</code> hits 7/7.</span></div>
<div class="lz-step"><span class="lz-k">Task 6</span><span class="lz-t">Limits &amp; Checklist (7.5)</span><span class="lz-d">Prove why JSON/floats belong in Python, then run the 7-item pre-commit checklist including hostile filenames.</span></div>
</div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Rung 1 · ShellCheck</span><span class="lz-v">Static linter — catches unquoted vars (<code>SC2086</code>/<code>SC2115</code>), masked returns (<code>SC2155</code>), <code>ls</code> loops (<code>SC2045</code>), and unchecked <code>cd</code> (<code>SC2164</code>) in 1 second with zero side effects.</span></div>
<div class="lz-layer"><span class="lz-k">Rung 2 · bash -n</span><span class="lz-v">Syntax parser only — catches missing <code>fi</code>/<code>done</code>/quotes (<code>unexpected end of file</code>) BEFORE anything runs.</span></div>
<div class="lz-layer"><span class="lz-k">Rung 3 · PS4 + bash -x</span><span class="lz-v">Prints every command AFTER expansion to <code>stderr</code> with <code>file:line:func</code> — exposes empty vars and bad paths instantly.</span></div>
<div class="lz-layer"><span class="lz-k">Rung 4 · set -E + trap ERR</span><span class="lz-v">Turns silent <code>set -e</code> exits inside <code>main()</code> into exact <code>line + command</code> diagnostics (remember <code>trap - ERR</code> in <code>cleanup</code>!).</span></div>
<div class="lz-layer"><span class="lz-k">Rung 5 · env -i</span><span class="lz-v">Strips the environment to empty + explicit <code>PATH=/usr/bin:/bin</code> — reproduces "works by hand, fails in cron" in 1 second.</span></div>
<div class="lz-layer"><span class="lz-k">Last resort · echo</span><span class="lz-v">Only after rungs 1–5; temporary <code>echo</code> lines are easy to forget and pollute <code>stdout</code>.</span></div>
</div>

<h3>🎯 Goals and done-when</h3>
<p>After completing this lab, you can confidently say:</p>
<ul>
<li>I can write a production Bash header (<code>#!/usr/bin/env bash</code>, <code>set -Eeuo pipefail</code>, <code>IFS=$'&#92;n&#92;t'</code>, <code>main "$@"</code>), predict when <code>-e</code> does NOT trigger, diagnose and eliminate Windows CRLF line endings, and resolve symlinked script locations with <code>readlink -f</code>.</li>
<li>I can build a safe CLI front door using <code>getopts</code> (short flags) or a <code>while/case</code> loop (long flags + <code>--</code>), enforce the four-gate sequence (parse → validate → preflight → <code>run()</code>), separate exit code <code>2</code> (bad invocation) from <code>1</code> (runtime failure), and offer a faithful <code>--dry-run</code>.</li>
<li>I can guarantee cleanup across normal exits, errors, <code>SIGINT</code>, and <code>SIGTERM</code> with <code>mktemp -d</code> + <code>trap cleanup EXIT</code>, keep <code>trap ERR</code> alive inside functions with <code>set -E</code> (and silent inside <code>cleanup</code> via <code>trap - ERR</code>), prevent duplicate side effects on rerun (idempotency), and lock concurrent jobs with <code>flock -n</code> on Linux.</li>
<li>I can debug broken scripts without sprinkling <code>echo</code> by climbing the 5-step ladder (<code>shellcheck</code> → <code>bash -n</code> → <code>PS4 + bash -x</code> → <code>trap ERR</code> → <code>env -i</code>), keep secrets out of traces, and separate <code>stderr</code> leveled logs from <code>stdout</code> return values.</li>
<li>I can recognise when Bash is the wrong tool (JSON escaping, floating-point math, complex nested data) and offload computation to Python while keeping Bash purely as an orchestrator.</li>
</ul>
<div class="callout ok"><p><strong>Overall lab done-when:</strong></p>
<ul>
<li><strong>Task 1:</strong> You reproduced <code>PREFX: unbound variable</code>, <code>false | cat</code> with vs without <code>pipefail</code>, all 3 <code>-e</code> blind spots, Windows <code>CRLF</code> + <code>cd</code>-in-<code>&amp;&amp;</code> returning <code>0</code>, fixed <code>sync-safe.sh</code> to exit <code>1</code>, and observed <code>naive_leaf=bin</code> vs <code>real_leaf=scripts</code> via symlink <code>bin/labflow-locate</code>.</li>
<li><strong>Task 2:</strong> You reproduced <code>$@</code> splitting 3 arguments into 5 words, tested <code>getopts</code> bundling + stopping at <code>a.log -v</code>, and completed <code>scripts/backup-cli-todo.sh</code> passing all 8 CLI cases (exits <code>0, 0, 2, 2, 2, 2, 1, 0</code> and creating <code>out/labflow-keep7.tar.gz</code>).</li>
<li><strong>Task 3:</strong> You measured all 6 death modes (<code>0/1/1/130/143/137</code>, seeing <code>leftovers=1</code> ONLY for <code>SIGKILL</code>), confirmed <code>mktemp -d</code> mode <code>drwx------</code>, proved <code>trap INT</code> without <code>exit</code> keeps running (<code>rc=0</code>) vs with <code>exit 130</code>, proved <code>trap ERR</code> needs <code>set -E</code> inside <code>main()</code>, and verified idempotent reruns (<code>profile_line_count=1</code>) + portable lock contention.</li>
<li><strong>Task 4:</strong> You caught <code>line 8: unexpected end of file</code> with <code>bash -n</code>, cleaned all 6 ShellCheck findings on <code>lint-target.sh</code> to <code>rc=0</code>, traced with <code>PS4</code> + <code>DEBUG=1</code>, proved <code>set -x</code> leaks <code>TOKEN</code>, ran portable leveled logs to <code>stderr</code> with clean <code>stdout</code>, and reproduced + fixed the <code>env -i</code> cron <code>PATH</code> failure (<code>rc=127</code> → <code>0</code>).</li>
<li><strong>Task 5 &amp; Task 6:</strong> You repaired all 6 bugs in <code>scripts/deploy-broken.sh</code> so <code>bash scripts/verify-deploy.sh scripts/deploy-broken.sh</code> prints <code>TONG KET: PASS=7 FAIL=0</code>, proved <code>printf</code> JSON failure vs <code>python3</code> helper (<code>avg_ms: 42.75</code>), and passed all 7 pre-commit checklist items including 4 hostile filenames.</li>
</ul></div>

<h3>🧰 Setup</h3>
<p><strong>Platforms:</strong> We ran every block of the six tasks on <strong>Ubuntu 26.04</strong> (<code>bash</code> 5.3, WSL2) and on <strong>macOS</strong> (<code>/bin/bash</code> 3.2.57, BSD tools). The outputs shown are the Ubuntu ones. Keep these differences in mind:</p>
<ul>
<li><strong><code>/bin/bash</code> 3.2 (macOS) vs 5.x (Ubuntu/WSL2):</strong> macOS ships Bash 3.2 (2007), which lacks <code>local -</code> (Bash 4.4+), associative arrays <code>local -A</code>, and <code>&#36;{level^^}</code>. The six core tasks avoid all three, so they run on both.</li>
<li><strong><code>sed -i</code>, <code>mktemp -t</code>, and <code>df</code> (BSD vs GNU):</strong> Removing <code>&#92;r</code> in place is <code>sed -i 's/&#92;r$//' f</code> on GNU Linux vs <code>sed -i '' 's/&#92;r$//' f</code> on BSD macOS (or portable <code>tr -d '&#92;r' &lt; in &gt; out</code>). Portable <code>mktemp</code> syntax across both OSes is <code>mktemp -d "&#36;{TMPDIR:-/tmp}/labflow.XXXXXX"</code> (avoid BSD/GNU divergence in <code>mktemp -t</code>). For disk space, Ubuntu GNU uses <code>df --output=avail -BG /</code> while macOS uses <code>df -g /</code> or portable <code>df -P /</code>.</li>
<li><strong><code>flock</code> (🐧 Linux only):</strong> macOS does not ship <code>flock</code>. Task 3D builds a lock with atomic <code>mkdir</code>, which works everywhere; the <strong>🐧 Linux only</strong> section after Task 6 uses <code>flock -n</code>. The test tool <code>bats</code> from Lesson 7.4 is not needed here (on Ubuntu it needs <code>sudo apt install bats</code>).</li>
<li><strong><code>shellcheck</code>:</strong> Not included in a fresh Ubuntu. Install it with <code>sudo apt install shellcheck</code> (macOS: <code>brew install shellcheck</code>). Without it you can still finish the lab: <code>verify-deploy.sh</code> falls back to a simple <code>grep</code> check, or paste your script into the web version at shellcheck.net (never paste a script that holds real passwords).</li>
</ul>
<p>The outputs come from our run with the reference solution. On your machine the wording of <code>file</code>, of Bash error messages and of <code>shellcheck</code> may differ a little between versions; the exit codes and the numbers in "Done when" must match (one exception: <code>crlf_rc</code> is <code>1</code> on macOS).</p>

<p><strong>1. Verify required tools before starting.</strong> (If your macOS prompt ends with <code>%</code>, run <code>bash</code> first so interactive commands execute in Bash.)</p>
<pre><code class="language-bash">command -v bash python3 file sed tr tar readlink mktemp env
bash --version | head -n 1
command -v shellcheck || echo "shellcheck: chua cai (van lam duoc lab)"</code></pre>

<p><strong>2. Build the complete starter kit locally.</strong> Copy and run this single block — it creates <code>~/lab-lnx-7-setup</code> containing all four starter files (<code>backup-cli-todo.sh</code>, <code>deploy-broken.sh</code>, <code>verify-deploy.sh</code>, <code>chuan-bi.sh</code>), builds the isolated workspace <code>~/lab-lnx-7</code>, and enters it. <strong>Warning:</strong> Re-running this block resets and <strong>DELETES</strong> all edits inside <code>~/lab-lnx-7</code>; back up <code>~/lab-lnx-7/scripts/</code> first if you want to keep your work:</p>
<pre><code class="language-bash">mkdir -p ~/lab-lnx-7-setup &amp;&amp; cd ~/lab-lnx-7-setup

cat &gt; backup-cli-todo.sh &lt;&lt;'BACKUP_CLI_TODO_EOF'
#!/usr/bin/env bash
# Khung khoi dau cho Nhiem vu 2C &amp; 2D — Lab Chuong 7 (cua truoc CLI cho backup)
# Cach chay: bash scripts/backup-cli-todo.sh [tuy chon] &lt;thu-muc-nguon&gt;
#
# Yeu cau:
#   - TODO 1: Viet ham usage() (dung heredoc khai trien &#36;{SCRIPT_NAME} + it nhat 1 vi du)
#             va phan tich co dai/ngan bang while/case:
#               -h|--help         in usage va thoat 0
#               -n|--dry-run      bat che do chay thu
#               -k|--keep N       so ban giu lai (mac dinh 7); ho tro ca --keep=N
#               --                ket thuc phan co (de ten tep bat dau bang '-' van hop le)
#               -*                in loi kem ten co ra stderr va thoat ma 2
#               *                 nhan lam thu muc nguon (src_dir)
#   - TODO 2: Kiem gia tri dau vao:
#               - thieu src_dir -&gt; in usage ra stderr va thoat ma 2
#               - keep phai la so nguyen duong trong khoang 1..90; sai -&gt; bao loi goi ten --keep ra stderr va thoat ma 2
#               - tu choi duong dan nguy hiem (/, rong, hoac chua '..') -&gt; bao loi ra stderr va thoat ma 2
#   - TODO 3: Ham preflight():
#               - dung command -v kiem tar (thieu -&gt; thoat 1)
#               - kiem src_dir ton tai, la thu muc (-d) va doc duoc (-r); sai -&gt; thoat 1
#   - TODO 4: Ham boc run() dung "$@" (in "[dry-run] ..." ra stderr khi dry_run=1),
#             goi run tar -czf "out/labflow-keep&#36;{keep}.tar.gz" -- "$src_dir"
#             va in "BACKUP_READY keep=$keep src=$src_dir" ra stdout khi xong.

set -Eeuo pipefail
IFS=$'&#92;n&#92;t'

readonly SCRIPT_NAME=&#36;{0##*/}
dry_run=0
keep=7
src_dir=""

# TODO 1..4: viet usage(), run(), parse_args(), preflight() va main "$@" o day
echo "TODO ($SCRIPT_NAME): chua hoan thien cua truoc CLI (dry_run=$dry_run keep=$keep src=$src_dir)" &gt;&amp;2
exit 1
BACKUP_CLI_TODO_EOF

cat &gt; deploy-broken.sh &lt;&lt;'DEPLOY_BROKEN_EOF'
#!/usr/bin/env bash
# Script deploy production BI HONG (co y) cho Nhiem vu 5 — Lab Chuong 7
# Chay tu thu muc goc cua lab:
#   PATH="$PWD/mock-bin:$PATH" bash scripts/deploy-broken.sh --dry-run --tag v2.3 staging
#
# Co 6 loi that cua Chuong 7: 2 loi gan nhan TODO, 4 loi KHONG gan nhan!
# Hay dung: shellcheck, bash -n, PS4 + bash -x, va scripts/verify-deploy.sh de chan doan.

set -euo pipefail
IFS=$'&#92;n&#92;t'

readonly SCRIPT_DIR=$(cd "$(dirname "&#36;{BASH_SOURCE[0]}")" &amp;&amp; pwd)
readonly LAB_DIR=$(cd "$SCRIPT_DIR/.." &amp;&amp; pwd)
readonly SCRIPT_NAME=&#36;{0##*/}
readonly REGISTRY="ghcr.io/labflow"

env=""
tag="latest"
dry_run=0
tmpdir=""

log()  { printf '[%s] %s&#92;n' "$1" "&#36;{*:2}" &gt;&amp;2; }
info() { log INFO "$@"; }
warn() { log WARN "$@"; }
die()  { log ERROR "$@"; exit 1; }

cleanup() {
  local rc=$?
  [[ -n $tmpdir ]] &amp;&amp; rm -rf "$tmpdir"
  (( rc != 0 )) &amp;&amp; warn "deploy hong voi ma thoat $rc"
  return $rc
}
trap 'log ERROR "dong $LINENO: $BASH_COMMAND"' ERR

run() {
  if (( dry_run )); then
    printf '[dry-run] %s&#92;n' "$*" &gt;&amp;2
  else
    "$@"
  fi
}

usage() {
  cat &lt;&lt;EOF
Cach dung: &#36;{SCRIPT_NAME} [tuy chon] &lt;staging|production&gt;

Tuy chon:
  -t, --tag TAG   tag anh can deploy (mac dinh: latest)
  -n, --dry-run   in ra lenh se chay, khong doi gi
  -h, --help      hien tro giup

Vi du:
  &#36;{SCRIPT_NAME} --dry-run --tag v2.3 staging
  &#36;{SCRIPT_NAME} --tag v2.3 production
EOF
}

parse_args() {
  # TODO 1 (phan a): co la hien dang thoat sai ma (phai thoat ma 2 cho loi goi sai cach)
  while [[ $# -gt 0 ]]; do
    case $1 in
      -h|--help)    usage; exit 0 ;;
      -n|--dry-run) dry_run=1; shift ;;
      -t|--tag)     tag=&#36;{2:?--tag can mot gia tri}; shift 2 ;;
      --tag=*)      tag=&#36;{1#*=}; shift ;;
      --)           shift; break ;;
      -*)           die "tuy chon khong ro: $1" ;;
      *)            env=$1; shift ;;
    esac
  done

  [[ -n $env ]] || { usage &gt;&amp;2; exit 2; }
  case $env in
    staging|production|broken-host) ;;
    *) log ERROR "moi truong phai la staging hoac production, nhan duoc: $env"; exit 2 ;;
  esac
  [[ $tag =~ ^[a-zA-Z0-9._-]+$ ]] || { log ERROR "tag khong hop le: $tag"; exit 2; }
}

preflight() {
  local cmd
  for cmd in lf-builder lf-remote lf-http; do
    command -v "$cmd" &gt;/dev/null || die "can co $cmd nhung chua co tren PATH"
  done

  lf-builder info &gt;/dev/null 2&gt;&amp;1 || die "daemon lf-builder khong chay"
  [[ -r "$LAB_DIR/config/.env.$env" ]] || die "thieu hoac khong doc duoc config/.env.$env"

  # TODO 1 (phan b): hien dang cho phep deploy tag 'latest' len production!
}

build_and_push() {
  local image="$REGISTRY/labflow-api:$tag"
  echo "INFO: dang dung $image"
  run lf-builder build -t "$image" . &gt;/dev/null || return 1
  info "dang day $image"
  run lf-builder push "$image" &gt;/dev/null || return 1
  printf '%s&#92;n' "$image"
}

release() {
  local image=$1
  local host=$(grep -m1 '^DEPLOY_HOST=' "$LAB_DIR/config/.env.$env" | cut -d= -f2)
  [[ -n $host ]] || die "chua dat DEPLOY_HOST trong config/.env.$env"

  info "dang phat hanh $image len $host"
  run lf-remote "$host" "pull $image &amp;&amp; up -d" &gt;/dev/null
}

smoke_test() {
  local url=$1 code
  info "dang kiem khoi $url"
  if (( dry_run )); then
    local IFS=' '
    printf '[dry-run] lf-http %s&#92;n' "$url" &gt;&amp;2
    return 0
  fi

  code=$(lf-http "$url" || echo 000)
  case $code in
    200|401) info "tuyen da song (HTTP $code)" ;;
    404)     die "tuyen tra ve 404 — ban dung cu hoac dung do" ;;
    000)     die "khong co hoi dap tu $url" ;;
    *)       die "HTTP $code bat thuong tu $url" ;;
  esac
}

ensure_audit_line() {
  local entry="deployed env=$env tag=$tag"
  # TODO 2 (phan b): chay 2 lan dang bi nhan doi dong trong config/audit.log!
  printf '%s&#92;n' "$entry" &gt;&gt; "$LAB_DIR/config/audit.log"
}

main() {
  parse_args "$@"
  preflight

  # TODO 2 (phan a): dang tu dung duong dan tam theo $$ va chi don o cuoi ham
  tmpdir="$LAB_DIR/tmp/deploy.$$"
  mkdir -p "$tmpdir"
  printf 'image=%s&#92;n' "$tag" &gt; "$tmpdir/manifest.txt"

  local image
  image=$(build_and_push)
  release "$image"

  local health_url
  health_url=$(grep -m1 '^HEALTH_URL=' "$LAB_DIR/config/.env.$env" | cut -d= -f2)
  smoke_test "$health_url"

  if (( ! dry_run )); then
    ensure_audit_line
  fi

  rm -rf "$tmpdir"
  info "da deploy $tag len $env"
}

main "$@"
DEPLOY_BROKEN_EOF

cat &gt; verify-deploy.sh &lt;&lt;'VERIFY_DEPLOY_EOF'
#!/usr/bin/env bash
# Bo kiem tu dong 7 ca cho Nhiem vu 5 — Lab Chuong 7
# Chay tu thu muc goc cua lab:
#   bash scripts/verify-deploy.sh scripts/deploy-broken.sh

set -uo pipefail

TARGET="&#36;{1:-scripts/deploy-broken.sh}"
if [[ ! -f "$TARGET" ]]; then
  echo "LOI: khong tim thay script: $TARGET" &gt;&amp;2
  exit 2
fi

export PATH="$PWD/mock-bin:$PATH"
PASS=0
FAIL=0

ok()   { echo "CHECK $1: PASS ($2)"; PASS=$((PASS + 1)); }
fail() { echo "CHECK $1: FAIL ($2)"; FAIL=$((FAIL + 1)); }

echo "=== Kiem tra $TARGET ==="

# 1. ShellCheck sach (khong warning/error)
if command -v shellcheck &gt;/dev/null 2&gt;&amp;1; then
  sc_out=$(shellcheck -S warning "$TARGET" 2&gt;&amp;1)
  sc_rc=$?
  if [[ $sc_rc -eq 0 ]]; then
    ok "1 [shellcheck]" "0 warning/error"
  else
    sc_cnt=$(printf '%s&#92;n' "$sc_out" | grep -c '^In ' || true)
    fail "1 [shellcheck]" "con $sc_cnt vi tri warning/error"
  fi
else
  # May chua cai shellcheck: chi dem duoc loi SC2155 (khai bao gop voi $(...)) bang grep
  gop=$(grep -cE '^[[:space:]]*(readonly|local|export) [A-Za-z_]+=[$][(]' "$TARGET" || true)
  if [[ $gop -eq 0 ]]; then
    ok "1 [shellcheck]" "chua cai shellcheck, kiem thay the: 0 dong SC2155"
  else
    fail "1 [shellcheck]" "chua cai shellcheck, kiem thay the: con $gop dong SC2155"
  fi
fi

# 2. --dry-run giu nguyen moi lenh tren 1 dong (khong vo do IFS) + stdout sach (build_and_push khong ro ra stdout)
dry_err=$(bash "$TARGET" --dry-run --tag v2.3 staging 2&gt;&amp;1 &gt;/dev/null)
dry_rc=$?
if [[ $dry_rc -eq 0 ]] &#92;
  &amp;&amp; printf '%s&#92;n' "$dry_err" | grep -qF '[dry-run] lf-builder build -t ghcr.io/labflow/labflow-api:v2.3' &#92;
  &amp;&amp; printf '%s&#92;n' "$dry_err" | grep -qF 'dang phat hanh ghcr.io/labflow/labflow-api:v2.3 len staging.labflow.internal' &#92;
  &amp;&amp; ! printf '%s&#92;n' "$dry_err" | grep -qF 'INFO: dang dung'; then
  ok "2 [dry-run+stdout]" "moi lenh 1 dong, image sach"
else
  fail "2 [dry-run+stdout]" "rc=$dry_rc; lenh dry-run bi vo IFS hoac image bi dinh log stdout"
fi

# 3. Co la thoat dung ma 2
bad_rc=0
bash "$TARGET" --force staging &gt;/dev/null 2&gt;&amp;1 || bad_rc=$?
if [[ $bad_rc -eq 2 ]]; then
  ok "3 [unknown-flag]" "thoat dung ma 2"
else
  fail "3 [unknown-flag]" "ky vong ma 2, nhan ma $bad_rc"
fi

# 4. Chan tag 'latest' len production
prod_out=$(bash "$TARGET" production 2&gt;&amp;1)
prod_rc=$?
if [[ $prod_rc -ne 0 ]] &amp;&amp; printf '%s&#92;n' "$prod_out" | grep -qi 'latest'; then
  ok "4 [prod-latest-guard]" "tu choi latest len production (rc=$prod_rc)"
else
  fail "4 [prod-latest-guard]" "khong chan latest len production (rc=$prod_rc)"
fi

# 5. trap ERR no dung 1 lan khi thieu DEPLOY_HOST (co set -E va trap - ERR trong cleanup)
err_out=$(bash "$TARGET" --tag v2.3 broken-host 2&gt;&amp;1)
err_rc=$?
err_hits=$(printf '%s&#92;n' "$err_out" | grep -c '&#92;[ERROR&#92;] dong ' || true)
line1_hits=$(printf '%s&#92;n' "$err_out" | grep -c '&#92;[ERROR&#92;] dong 1:' || true)
if [[ $err_rc -ne 0 &amp;&amp; $err_hits -ge 1 &amp;&amp; $line1_hits -eq 0 ]]; then
  ok "5 [trap-ERR]" "bao dung dong loi ($err_hits dong), khong no lap dong 1"
else
  fail "5 [trap-ERR]" "rc=$err_rc err_hits=$err_hits line1_hits=$line1_hits"
fi

# 6. Khong ro ri thu muc tam trong ./tmp khi deploy that bai giua chung (smoke_test 404)
rm -rf ./tmp/* 2&gt;/dev/null || true
TMPDIR="$PWD/tmp" LF_MOCK_HTTP=404 bash "$TARGET" --tag v2.3 staging &gt;/dev/null 2&gt;&amp;1 || true
leftovers=$(find ./tmp -mindepth 1 -maxdepth 1 2&gt;/dev/null | wc -l | tr -d ' ')
if [[ "$leftovers" -eq 0 ]] &amp;&amp; ! grep -q 'deploy&#92;.&#92;$&#92;$' "$TARGET"; then
  ok "6 [mktemp+trap-EXIT]" "khong dung &#92;$&#92;$, 0 thu muc tam sot lai sau loi 404"
else
  fail "6 [mktemp+trap-EXIT]" "con $leftovers muc trong ./tmp hoac van dung duong dan &#92;$&#92;$"
fi

# 7. Idempotent: chay deploy 2 lan khong nhan doi dong trong config/audit.log
printf '# LabFlow deploy audit log&#92;n' &gt; config/audit.log
TMPDIR="$PWD/tmp" bash "$TARGET" --tag v2.3 staging &gt;/dev/null 2&gt;&amp;1
rc1=$?
TMPDIR="$PWD/tmp" bash "$TARGET" --tag v2.3 staging &gt;/dev/null 2&gt;&amp;1
rc2=$?
dup_cnt=$(grep -cFx 'deployed env=staging tag=v2.3' config/audit.log || true)
if [[ $rc1 -eq 0 &amp;&amp; $rc2 -eq 0 &amp;&amp; $dup_cnt -eq 1 ]]; then
  ok "7 [idempotent]" "chay 2 lan, dung 1 dong audit"
else
  fail "7 [idempotent]" "rc1=$rc1 rc2=$rc2 audit_count=$dup_cnt"
fi

echo "TONG KET: PASS=$PASS FAIL=$FAIL"
[[ $FAIL -eq 0 ]]
VERIFY_DEPLOY_EOF

cat &gt; chuan-bi.sh &lt;&lt;'CHUAN_BI_EOF'
#!/usr/bin/env bash
# Dung san tap RIENG cho Lab Chuong 7 (lnx-lab-7) — du an LabFlow v2.3
# Chay: bash chuan-bi.sh [thu-muc-dich]   (mac dinh: ./lab canh script)

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" &amp;&amp; pwd)"
LAB_DIR="&#36;{1:-$SCRIPT_DIR/lab}"

# Rao an toan: chi xoa thu muc ket thuc bang lab hoac lab-lnx-7
case "$LAB_DIR" in
  /|"$HOME"|"")
    echo "LOI: tu choi xoa thu muc nguy hiem: $LAB_DIR" &gt;&amp;2
    exit 1
    ;;
  */lab|*/lab-lnx-7|lab|lab-lnx-7) ;;
  *)
    echo "LOI: thu muc dich phai ket thuc bang lab hoac lab-lnx-7: $LAB_DIR" &gt;&amp;2
    exit 1
    ;;
esac

rm -rf "&#36;{LAB_DIR:?}"
mkdir -p &#92;
  "$LAB_DIR/bin" &#92;
  "$LAB_DIR/mock-bin" &#92;
  "$LAB_DIR/config" &#92;
  "$LAB_DIR/data/uploads" &#92;
  "$LAB_DIR/scripts" &#92;
  "$LAB_DIR/backups" &#92;
  "$LAB_DIR/tmp" &#92;
  "$LAB_DIR/out"

# 1. Cac cong cu gia lap an toan trong mock-bin/ (KHONG goi docker/ssh/mang that)
cat &gt; "$LAB_DIR/mock-bin/lf-builder" &lt;&lt;'EOF'
#!/usr/bin/env bash
set -euo pipefail
cmd="&#36;{1:-}"
shift || true
case "$cmd" in
  info)
    [[ "&#36;{LF_MOCK_BUILDER_DOWN:-0}" == "1" ]] &amp;&amp; exit 1
    echo "lf-builder-daemon: ready"
    ;;
  build)
    [[ "&#36;{LF_MOCK_BUILD_FAIL:-0}" == "1" ]] &amp;&amp; { echo "build failed" &gt;&amp;2; exit 1; }
    echo "BUILT $*"
    ;;
  push)
    echo "PUSHED $*"
    ;;
  *)
    echo "lf-builder: unknown subcommand: $cmd" &gt;&amp;2
    exit 2
    ;;
esac
EOF

cat &gt; "$LAB_DIR/mock-bin/lf-remote" &lt;&lt;'EOF'
#!/usr/bin/env bash
set -euo pipefail
host="&#36;{1:?missing host}"
shift
echo "REMOTE[$host] $*"
EOF

cat &gt; "$LAB_DIR/mock-bin/lf-http" &lt;&lt;'EOF'
#!/usr/bin/env bash
set -euo pipefail
# Tra ve ma HTTP gia lap qua bien LF_MOCK_HTTP (mac dinh 200)
printf '%s&#92;n' "&#36;{LF_MOCK_HTTP:-200}"
EOF

cat &gt; "$LAB_DIR/mock-bin/lf-dump" &lt;&lt;'EOF'
#!/usr/bin/env bash
set -euo pipefail
db="&#36;{1:-labflow}"
echo "-- LabFlow dump for $db (rows=42)"
EOF

chmod +x "$LAB_DIR/mock-bin/"*

# 2. Tep cau hinh .env va du lieu mau
cat &gt; "$LAB_DIR/config/.env.staging" &lt;&lt;'EOF'
DEPLOY_HOST=staging.labflow.internal
APP_PORT=4000
HEALTH_URL=https://staging.labflow.internal/api/health
EOF

cat &gt; "$LAB_DIR/config/.env.production" &lt;&lt;'EOF'
DEPLOY_HOST=vps.labflow.internal
APP_PORT=4000
HEALTH_URL=https://labflow.internal/api/health
EOF

cat &gt; "$LAB_DIR/config/.env.broken-host" &lt;&lt;'EOF'
APP_PORT=4000
HEALTH_URL=https://broken.labflow.internal/api/health
EOF

cat &gt; "$LAB_DIR/config/audit.log" &lt;&lt;'EOF'
# LabFlow deploy audit log
EOF

cat &gt; "$LAB_DIR/data/app.log" &lt;&lt;'EOF'
2026-12-07T03:00:01 [INFO] backup job started
2026-12-07T03:00:02 [INFO] connected to postgres
2026-12-07T03:00:04 [WARN] slow query 410ms
2026-12-07T03:00:05 [INFO] snapshot archived
EOF

cat &gt; "$LAB_DIR/data/latencies.txt" &lt;&lt;'EOF'
42.5
38.2
51.0
39.3
42.75
EOF

printf 'Fix "quote" bug &amp; retry&#92;nline two&#92;n' &gt; "$LAB_DIR/data/release-note.txt"

# Ten tep hiem ac cho bang kiem truoc khi commit (7.4 / 7.5)
touch "$LAB_DIR/data/uploads/bao cao 07.txt"
touch "$LAB_DIR/data/uploads/-rf"
touch "$LAB_DIR/data/uploads/*"
touch "$LAB_DIR/data/uploads/normal.log"

# 3. Script cho Nhiem vu 1C: CRLF tu Windows + cd hong trong chuoi &amp;&amp;
printf '#!/usr/bin/env bash&#92;r&#92;nset -euo pipefail&#92;r&#92;ncd /srv/labflow-missing &amp;&amp; echo "pulling code" &amp;&amp; echo "restarting api"&#92;r&#92;necho "Deploy xong"&#92;r&#92;n' &gt; "$LAB_DIR/scripts/sync-crlf.sh"
chmod +x "$LAB_DIR/scripts/sync-crlf.sh"

# 4. Script cho Nhiem vu 1D: so sanh cd+pwd voi readlink -f qua symlink
cat &gt; "$LAB_DIR/scripts/locate-me.sh" &lt;&lt;'EOF'
#!/usr/bin/env bash
set -euo pipefail
NAIVE_DIR=$(cd "$(dirname "&#36;{BASH_SOURCE[0]}")" &amp;&amp; pwd)
REAL_DIR=$(dirname "$(readlink -f "&#36;{BASH_SOURCE[0]}")")
echo "invoked=$0"
echo "naive_leaf=&#36;{NAIVE_DIR##*/}"
echo "real_leaf=&#36;{REAL_DIR##*/}"
EOF
chmod +x "$LAB_DIR/scripts/locate-me.sh"
ln -sfn ../scripts/locate-me.sh "$LAB_DIR/bin/labflow-locate"

# 5. Script cho Nhiem vu 4A: thieu fi de bash -n bao unexpected end of file
cat &gt; "$LAB_DIR/scripts/syntax-broken.sh" &lt;&lt;'EOF'
#!/usr/bin/env bash
set -euo pipefail
if [[ -n "&#36;{1:-}" ]]; then
  echo "env=$1"
for f in data/*.log; do
  echo "$f"
done
EOF
chmod +x "$LAB_DIR/scripts/syntax-broken.sh"

# 6. Script cho Nhiem vu 4B: 5 loi kinh dien cho ShellCheck
cat &gt; "$LAB_DIR/scripts/lint-target.sh" &lt;&lt;'EOF'
#!/usr/bin/env bash
tmpdir=./tmp/build-cache
rm -rf $tmpdir/*
fetch_meta() {
  local out=$(cat data/app.log)
  echo "$out"
}
for f in $(ls data/*.log); do
  echo "$f"
done
cd data
if [ $count &gt; 5 ]; then echo nhieu; fi
EOF
chmod +x "$LAB_DIR/scripts/lint-target.sh"

# 7. Script cho Nhiem vu 4E: chay tay duoc, env -i (mo phong cron) hong
cat &gt; "$LAB_DIR/scripts/cron-report.sh" &lt;&lt;'EOF'
#!/usr/bin/env bash
set -euo pipefail
echo "HOME=&#36;{HOME:-} PATH=$PATH"
lf-dump labflow
echo "REPORT_OK"
EOF
chmod +x "$LAB_DIR/scripts/cron-report.sh"

# 8. Chep cac tep khung khoi dau va script tu kiem vao scripts/
for f in backup-cli-todo.sh deploy-broken.sh verify-deploy.sh; do
  if [[ -f "$SCRIPT_DIR/$f" ]]; then
    cp "$SCRIPT_DIR/$f" "$LAB_DIR/scripts/$f"
    chmod +x "$LAB_DIR/scripts/$f"
  fi
done

echo "DA DUNG SAN TAP: $LAB_DIR"
CHUAN_BI_EOF

chmod +x backup-cli-todo.sh deploy-broken.sh verify-deploy.sh chuan-bi.sh
bash chuan-bi.sh ~/lab-lnx-7
cd ~/lab-lnx-7</code></pre>

<p><strong>Starter workspace tree (<code>~/lab-lnx-7</code>):</strong></p>
<pre><code class="language-text">~/lab-lnx-7/
├── bin/
│   └── labflow-locate -&gt; ../scripts/locate-me.sh   # symlink for Task 1D
├── mock-bin/
│   ├── lf-builder, lf-remote, lf-http, lf-dump     # safe offline CLI mocks
├── config/
│   ├── .env.staging, .env.production, .env.broken-host
│   └── audit.log
├── data/
│   ├── app.log, latencies.txt, release-note.txt
│   └── uploads/  ('bao cao 07.txt', '-rf', '*', 'normal.log')
├── scripts/
│   ├── sync-crlf.sh          # Windows CRLF + cd inside &amp;&amp; (Task 1C)
│   ├── locate-me.sh          # cd+pwd vs readlink -f (Task 1D)
│   ├── backup-cli-todo.sh    # TODO skeleton for Task 2C/2D
│   ├── syntax-broken.sh      # missing fi for bash -n (Task 4A)
│   ├── lint-target.sh        # 6 classic ShellCheck bugs (Task 4B)
│   ├── cron-report.sh        # env -i PATH failure (Task 4E)
│   ├── deploy-broken.sh      # 6 production bugs: 2 TODO + 4 unmarked (Task 5)
│   └── verify-deploy.sh      # 7-check acceptance verifier (Task 5)
├── backups/  tmp/  out/</code></pre>

<h3>🛠 Tasks</h3>

<h4>Task 1 — Strict mode, <code>-e</code> blind spots, Windows CRLF, <code>cd</code> inside <code>&amp;&amp;</code> &amp; <code>readlink -f</code> (Lesson 7.1)</h4>
<p><strong>Why this step:</strong> A script that fails quietly and exits <code>0</code> is worse than a script that crashes loudly. Here you measure firsthand what <a href="/courses/linux-bash/learn?lessonSlug=lnx-7-1-khung-script">Lesson 7.1</a> teaches: why <code>set -u</code> and <code>pipefail</code> stop silent disasters, the three places where <code>set -e</code> intentionally does NOT stop, why a Windows teammate's <code>&#92;r&#92;n</code> breaks Bash at line 2, why <code>cd /missing &amp;&amp; ...</code> still prints "Deploy xong" with exit <code>0</code>, and why symlinked scripts need <code>readlink -f</code>.</p>
<p><strong>What to do:</strong> Run Parts 1A–1D inside <code>~/lab-lnx-7</code>. Notice on Part 1C that even after stripping <code>&#92;r</code> into <code>out/sync-lf.sh</code> (equivalent to <code>sed -i '' 's/&#92;r$//'</code> on macOS BSD or <code>sed -i 's/&#92;r$//'</code> on GNU Linux — and prevented permanently in Git by adding <code>*.sh text eol=lf</code> to <code>.gitattributes</code>), the script STILL lies and exits <code>0</code> until you rewrite <code>cd</code> as <code>cd ... || { ...; exit 1; }</code> with one step per line. Also note the deployment convention from Lesson 7.1: install finished scripts with <code>chmod +x</code> into <code>~/.local/bin/&lt;name&gt;</code> (dropping the <code>.sh</code> extension) or <code>/usr/local/bin/</code>.</p>
<pre><code class="language-bash"># 1A. Prove set -u and set -o pipefail
echo "=== 1A ==="
bash -c 'set -u; PREFIX=/srv/app; echo "$PREFX/data"'; echo "nounset_rc=$?"
bash -c 'set -e; false | cat; echo "CHAY_TIEP_KHONG_PIPEFAIL"'; echo "no_pipefail_rc=$?"
bash -c 'set -euo pipefail; false | cat; echo "KHONG_TOI_DAY"'; echo "with_pipefail_rc=$?"

# 1B. Three set -e blind spots + trailing &amp;&amp; trap + allowed failure
echo "=== 1B ==="
bash -c 'set -e; bad_fn() { local x=$(false); echo "local_che_loi: CHAY_TIEP"; }; bad_fn'
bash -c 'set -e; good_fn() { local x; x=$(false); echo "KHONG_TOI_DAY"; }; good_fn'; echo "two_line_local_rc=$?"
bash -c 'set -e; f() { false; echo "trong_if_e_bi_tat: CHAY_TIEP"; }; if f; then echo "if_branch"; fi'
bash -c 'set -e; g() { [[ -n "" ]] &amp;&amp; echo "x"; }; g; echo "KHONG_TOI_DAY"'; echo "end_and_in_func_rc=$?"
bash -c 'set -euo pipefail; err_cnt=$(grep -c ERROR data/app.log || true); echo "allowed_fail_err_cnt=$err_cnt"'

# 1C. Diagnose Windows CRLF, strip &#92;r, hit cd-in-&amp;&amp; trap, then fix safely
echo "=== 1C ==="
file scripts/sync-crlf.sh
cat -vet scripts/sync-crlf.sh
bash scripts/sync-crlf.sh 2&gt;&amp;1 | cat -v; echo "crlf_rc=&#36;{PIPESTATUS[0]}"
tr -d '&#92;r' &lt; scripts/sync-crlf.sh &gt; out/sync-lf.sh
file out/sync-lf.sh
bash out/sync-lf.sh; echo "cd_in_and_chain_rc=$?"

cat &gt; out/sync-safe.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
set -Eeuo pipefail
cd /srv/labflow-missing || { echo "ERROR: khong vao duoc /srv/labflow-missing" &gt;&amp;2; exit 1; }
echo "pulling code"
echo "restarting api"
echo "Deploy xong"
EOF
bash out/sync-safe.sh; echo "sync_safe_rc=$?"

# 1D. Locate script directory through symlink
echo "=== 1D ==="
bash scripts/locate-me.sh
bash bin/labflow-locate</code></pre>
<p><strong>Expected output</strong> (real run on Ubuntu 26.04):</p>
<div class="out">=== 1A ===
bash: line 1: PREFX: unbound variable
nounset_rc=127
CHAY_TIEP_KHONG_PIPEFAIL
no_pipefail_rc=0
with_pipefail_rc=1
=== 1B ===
local_che_loi: CHAY_TIEP
two_line_local_rc=1
trong_if_e_bi_tat: CHAY_TIEP
if_branch
end_and_in_func_rc=1
allowed_fail_err_cnt=0
=== 1C ===
scripts/sync-crlf.sh: Bourne-Again shell script, ASCII text executable, with CRLF line terminators
#!/usr/bin/env bash^M$
set -euo pipefail^M$
cd /srv/labflow-missing &amp;&amp; echo "pulling code" &amp;&amp; echo "restarting api"^M$
echo "Deploy xong"^M$
scripts/sync-crlf.sh: line 2: set: pipefail^M: invalid option name
crlf_rc=2
out/sync-lf.sh: Bourne-Again shell script, ASCII text executable
out/sync-lf.sh: line 3: cd: /srv/labflow-missing: No such file or directory
Deploy xong
cd_in_and_chain_rc=0
out/sync-safe.sh: line 3: cd: /srv/labflow-missing: No such file or directory
ERROR: khong vao duoc /srv/labflow-missing
sync_safe_rc=1
=== 1D ===
invoked=scripts/locate-me.sh
naive_leaf=scripts
real_leaf=scripts
invoked=bin/labflow-locate
naive_leaf=bin
real_leaf=scripts</div>
<p><strong>Done when:</strong> <code>PREFX: unbound variable</code> aborts with <code>nounset_rc=127</code> (that is what <code>bash -c</code> returns; the same mistake inside a script file returns <code>1</code>); <code>with_pipefail_rc=1</code> while <code>no_pipefail_rc=0</code>; <code>local_che_loi</code> continues while <code>two_line_local_rc=1</code>; <code>allowed_fail_err_cnt=0</code>; <code>cat -vet scripts/sync-crlf.sh</code> shows <code>^M$</code>; <code>out/sync-lf.sh</code> prints <code>Deploy xong</code> with <code>cd_in_and_chain_rc=0</code> while <code>out/sync-safe.sh</code> aborts with <code>sync_safe_rc=1</code>; and <code>bin/labflow-locate</code> prints <code>naive_leaf=bin</code> vs <code>real_leaf=scripts</code>.</p>

<h4>Task 2 — Front door CLI: <code>"$@"</code>, <code>getopts</code>, long options, preflight &amp; <code>--dry-run</code> (Lesson 7.2)</h4>
<p><strong>Why this step:</strong> As <a href="/courses/linux-bash/learn?lessonSlug=lnx-7-2-tham-so-kiem-tra">Lesson 7.2</a> explains, a script must validate everything at the front door BEFORE touching a single file: <strong>parse → validate values → preflight → <code>run()</code></strong>. You will first measure <code>"$@"</code> vs <code>$@</code> and <code>getopts</code> quirks (especially stopping at the first non-option argument), then complete <code>TODO 1..4</code> in <code>scripts/backup-cli-todo.sh</code> to support long flags (<code>--keep N</code>, <code>--keep=N</code>, <code>--dry-run</code>, <code>--help</code>, <code>--</code>), reject bad inputs with exit code <code>2</code> and missing runtime prerequisites with exit code <code>1</code>, and wrap <code>tar</code> inside <code>run()</code>.</p>
<p><strong>What to do:</strong> Run 2A and 2B, then edit <code>scripts/backup-cli-todo.sh</code> to implement <code>TODO 1..4</code>, and run all 8 verification cases in 2C &amp; 2D.</p>
<pre><code class="language-bash"># 2A. Measure "$@", "$*", unquoted $@, and shift
echo "=== 2A ==="
cat &gt; out/pos-demo.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
set -euo pipefail
echo "argc=$# first=$1 second=$2"
printf 'quoted_at:   '; for a in "$@"; do printf '[%s] ' "$a"; done; echo
printf 'quoted_star: [%s]&#92;n' "$*"
printf 'unquoted_at: '; for a in $@; do printf '[%s] ' "$a"; done; echo
shift
echo "after_shift: first=$1 argc=$#"
EOF
bash out/pos-demo.sh staging "bao cao 07.txt" x

# 2B. Test getopts bundling, OPTARG, silent errors (:), and stopping at non-option args
echo "=== 2B ==="
cat &gt; out/getopts-demo.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
set -euo pipefail
verbose=0; output=""; force=0
while getopts ":vo:fh" opt; do
  case $opt in
    v) verbose=1 ;;
    o) output=$OPTARG ;;
    f) force=1 ;;
    h) echo "usage: getopts-demo.sh [-vf] [-o FILE] [args...]"; exit 0 ;;
    &#92;?) echo "tuy chon khong ro: -$OPTARG" &gt;&amp;2; exit 2 ;;
    :)  echo "tuy chon -$OPTARG can mot gia tri" &gt;&amp;2; exit 2 ;;
  esac
done
shift $((OPTIND - 1))
echo "OPTIND=$OPTIND verbose=$verbose output=&#36;{output:-none} force=$force"
echo "remaining ($#): $*"
EOF
bash out/getopts-demo.sh -vf -o result.txt a.log b.log
bash out/getopts-demo.sh a.log -v
bash out/getopts-demo.sh -z; echo "bad_opt_rc=$?"
bash out/getopts-demo.sh -o; echo "missing_val_rc=$?"</code></pre>
<p><strong>Expected output</strong> (real run on Ubuntu 26.04):</p>
<div class="out">=== 2A ===
argc=3 first=staging second=bao cao 07.txt
quoted_at:   [staging] [bao cao 07.txt] [x] 
quoted_star: [staging bao cao 07.txt x]
unquoted_at: [staging] [bao] [cao] [07.txt] [x] 
after_shift: first=bao cao 07.txt argc=2
=== 2B ===
OPTIND=4 verbose=1 output=result.txt force=1
remaining (2): a.log b.log
OPTIND=1 verbose=0 output=none force=0
remaining (2): a.log -v
tuy chon khong ro: -z
bad_opt_rc=2
tuy chon -o can mot gia tri
missing_val_rc=2</div>
<p><strong>Stop here.</strong> Open <code>scripts/backup-cli-todo.sh</code> and finish <code>TODO 1..4</code>. If you have <code>shellcheck</code>, run it on the file until it is silent. Then run the 8 cases:</p>
<pre><code class="language-bash"># 2C &amp; 2D. After completing TODO 1..4 in scripts/backup-cli-todo.sh, verify all 8 cases:
echo "=== 2C &amp; 2D ==="
bash scripts/backup-cli-todo.sh --help | head -n 9
bash scripts/backup-cli-todo.sh --dry-run --keep 14 data/uploads; echo "case1_dry_long_rc=$?"
bash scripts/backup-cli-todo.sh -n --keep=3 -- data/uploads; echo "case2_dry_eq_endopts_rc=$?"
bash scripts/backup-cli-todo.sh --keep abc data/uploads; echo "case3_bad_keep_str_rc=$?"
bash scripts/backup-cli-todo.sh --keep 99 data/uploads; echo "case4_bad_keep_range_rc=$?"
bash scripts/backup-cli-todo.sh --force data/uploads; echo "case5_unknown_flag_rc=$?"
bash scripts/backup-cli-todo.sh -n /; echo "case6_unsafe_root_rc=$?"
bash scripts/backup-cli-todo.sh -n data/khong-ton-tai; echo "case7_missing_dir_rc=$?"
bash scripts/backup-cli-todo.sh -k 7 data/uploads; echo "case8_real_run_rc=$?"
ls -1 out/labflow-keep7.tar.gz</code></pre>
<p><strong>Expected output of the reference solution</strong> (real run on Ubuntu 26.04). Your wording may differ. What must match is the 8 exit codes and which case creates the archive:</p>
<div class="out">=== 2C &amp; 2D ===
Cach dung: backup-cli-todo.sh [tuy chon] &lt;thu-muc-nguon&gt;

Tuy chon:
  -k, --keep N    so ban sao luu giu lai, 1..90 (mac dinh: 7)
  -n, --dry-run   in lenh se chay, khong tao tep nao
  -h, --help      hien tro giup nay

Vi du:
  backup-cli-todo.sh --dry-run --keep 14 data/uploads
[dry-run] tar -czf out/labflow-keep14.tar.gz -- data/uploads
BACKUP_READY keep=14 src=data/uploads
case1_dry_long_rc=0
[dry-run] tar -czf out/labflow-keep3.tar.gz -- data/uploads
BACKUP_READY keep=3 src=data/uploads
case2_dry_eq_endopts_rc=0
ERROR: --keep phai la so nguyen duong, nhan duoc: abc
case3_bad_keep_str_rc=2
ERROR: --keep phai trong khoang 1..90, nhan duoc: 99
case4_bad_keep_range_rc=2
ERROR: tuy chon khong ro: --force
case5_unknown_flag_rc=2
ERROR: duong dan nguon khong an toan: /
case6_unsafe_root_rc=2
ERROR: thu muc nguon khong ton tai: data/khong-ton-tai
case7_missing_dir_rc=1
BACKUP_READY keep=7 src=data/uploads
case8_real_run_rc=0
out/labflow-keep7.tar.gz</div>
<p><strong>Done when:</strong> <code>unquoted_at</code> splits <code>"bao cao 07.txt"</code> into 3 separate words while <code>quoted_at</code> keeps <code>[bao cao 07.txt]</code> intact; <code>getopts</code> on <code>a.log -v</code> leaves <code>-v</code> in <code>remaining (2): a.log -v</code>; your completed <code>scripts/backup-cli-todo.sh</code> passes <code>shellcheck</code> cleanly, prints <code>--help</code> with at least one example expanding <code>backup-cli-todo.sh</code>, returns exit codes <code>0, 0, 2, 2, 2, 2, 1, 0</code> across cases 1–8, and produces <code>out/labflow-keep7.tar.gz</code> only on case 8 (never on dry runs).</p>

<h4>Task 3 — <code>trap EXIT/INT/ERR</code>, <code>mktemp</code>, <code>set -E</code>, 6 ways a script dies &amp; idempotency (Lesson 7.3)</h4>
<p><strong>Why this step:</strong> Cleaning up on the last line of a script fails the moment <code>set -e</code> triggers or someone hits Ctrl-C. Here you reproduce every core measurement from <a href="/courses/linux-bash/learn?lessonSlug=lnx-7-3-trap-don-dep">Lesson 7.3</a>: all 6 death modes (proving only <code>SIGKILL</code> bypasses <code>trap EXIT</code> and leaks a temp folder), <code>mktemp -d</code> creating private <code>700</code> directories safely inside <code>./tmp</code>, why a <code>trap INT</code> handler that forgets <code>exit 130</code> lets a script keep running with exit <code>0</code>, why <code>trap ERR</code> goes completely deaf inside <code>main()</code> without <code>set -E</code>, and how <code>mkdir -p</code> + <code>grep -qxF ... ||</code> + <code>ln -sfn</code> make reruns harmless (idempotent). Because macOS lacks <code>flock</code>, 3D also demonstrates a portable atomic <code>mkdir</code> lock (while the 🐧 Linux section below covers <code>flock -n 9</code>).</p>
<p><strong>What to do:</strong> Run 3A–3D inside <code>~/lab-lnx-7</code>. (We use a tiny <code>python3</code> helper to send a genuine process-group <code>SIGINT</code>/<code>SIGTERM</code>/<code>SIGKILL</code> reliably in non-interactive shells, and keep <code>TMPDIR="$PWD/tmp"</code> so even the intentional <code>SIGKILL</code> leak stays inside your lab folder.)</p>
<pre><code class="language-bash"># 3A. Create death-probe.sh (mktemp -d + immediate trap cleanup EXIT) and test 6 death modes
echo "=== 3A ==="
cat &gt; out/death-probe.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
set -Eeuo pipefail
tmpdir=$(mktemp -d "&#36;{TMPDIR:-./tmp}/probe.XXXXXX")
cleanup() {
  local rc=$?
  echo "EXIT_TRAP_RAN rc=$rc" &gt;&amp;2
  rm -rf "&#36;{tmpdir:-}"
  return "$rc"
}
trap cleanup EXIT
case "&#36;{1:-}" in
  normal) echo "done_normal" ;;
  exit1)  exit 1 ;;
  sete)   false; echo "KHONG_TOI_DAY" ;;
  wait)   sleep 2 ;;
esac
EOF
rm -rf ./tmp/*
TMPDIR="$PWD/tmp" bash out/death-probe.sh normal; echo "normal_rc=$? leftovers=$(ls -A tmp | wc -l | tr -d ' ')"
TMPDIR="$PWD/tmp" bash out/death-probe.sh exit1; echo "exit1_rc=$? leftovers=$(ls -A tmp | wc -l | tr -d ' ')"
TMPDIR="$PWD/tmp" bash out/death-probe.sh sete; echo "sete_rc=$? leftovers=$(ls -A tmp | wc -l | tr -d ' ')"

# Send real SIGINT (130), SIGTERM (143), SIGKILL (137) to process group via python3
for pair in "SIGINT:INT" "SIGTERM:TERM" "SIGKILL:KILL"; do
  lbl=&#36;{pair%%:*}; sig=&#36;{pair##*:}
  rm -rf ./tmp/*
  python3 - "$lbl" "$sig" "$PWD/tmp" &lt;&lt;'PY'
import os, signal, subprocess, sys, time
m = {"INT": signal.SIGINT, "TERM": signal.SIGTERM, "KILL": signal.SIGKILL}
p = subprocess.Popen(["bash", "out/death-probe.sh", "wait"],
    env=dict(os.environ, TMPDIR=sys.argv[3]),
    stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, start_new_session=True)
time.sleep(0.25); os.killpg(p.pid, m[sys.argv[2]])
out, _ = p.communicate(timeout=5)
rc = 128 + (-p.returncode) if p.returncode &lt; 0 else p.returncode
left = len([x for x in os.listdir(sys.argv[3]) if x.startswith("probe.")])
print(f"{sys.argv[1]:&lt;10s} rc={rc:&lt;3d} trap_ran={'yes' if 'EXIT_TRAP_RAN' in out else 'no':&lt;3s} leftovers={left}")
PY
  rm -rf ./tmp/*
done

# 3B. Verify mktemp -d permission (700) and trap INT without exit vs with exit 130
echo "=== 3B ==="
d=$(mktemp -d "&#36;{TMPDIR:-./tmp}/labflow.XXXXXX")
ls -ld "$d" | awk '{print "mktemp_perm=" substr($1,1,10)}'
rm -rf "$d"

cat &gt; out/int-no-exit.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
trap 'echo "INT_CAUGHT_NO_EXIT" &gt;&amp;2' INT
trap 'echo "EXIT_CLEANUP" &gt;&amp;2' EXIT
sleep 2
echo "AFTER_SLEEP_STILL_RUNNING"
EOF
cat &gt; out/int-with-exit.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
trap 'echo "INT_CAUGHT_EXIT_130" &gt;&amp;2; exit 130' INT
trap 'echo "EXIT_CLEANUP" &gt;&amp;2' EXIT
sleep 2
echo "AFTER_SLEEP_SHOULD_NOT_RUN"
EOF
for s in out/int-no-exit.sh out/int-with-exit.sh; do
  echo "-- $s"
  python3 - "$s" &lt;&lt;'PY'
import os, signal, subprocess, sys, time
p = subprocess.Popen(["bash", sys.argv[1]], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, start_new_session=True)
time.sleep(0.25); os.killpg(p.pid, signal.SIGINT)
out, _ = p.communicate(timeout=5)
rc = 128 + (-p.returncode) if p.returncode &lt; 0 else p.returncode
sys.stdout.write(out); print(f"exit_code={rc}")
PY
done

# 3C. Prove trap ERR is silent inside main() without set -E, active with set -E
echo "=== 3C ==="
cat &gt; out/err-demo.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
set -"&#36;{FLAGS:-e}"uo pipefail
trap 'echo "ERR_TRAP: line=$LINENO rc=$? cmd=$BASH_COMMAND" &gt;&amp;2' ERR
fail_step() { lf-builder info; }
main() {
  echo "start_main"
  LF_MOCK_BUILDER_DOWN=1 PATH="$PWD/mock-bin:$PATH" fail_step
}
main "$@"
EOF
FLAGS=e  bash out/err-demo.sh; echo "without_E_rc=$?"
FLAGS=Ee bash out/err-demo.sh; echo "with_E_rc=$?"

# 3D. Idempotent setup run twice + portable atomic mkdir lock demo
echo "=== 3D ==="
cat &gt; out/setup-idempotent.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
set -Eeuo pipefail
mkdir -p out/app-data
touch out/profile-sample.rc
line='export PATH="/opt/labflow/bin:$PATH"'
grep -qxF "$line" out/profile-sample.rc || printf '%s&#92;n' "$line" &gt;&gt; out/profile-sample.rc
ln -sfn ../scripts/locate-me.sh out/current-tool
EOF
bash out/setup-idempotent.sh &amp;&amp; bash out/setup-idempotent.sh
echo "profile_line_count=$(grep -cFx 'export PATH="/opt/labflow/bin:$PATH"' out/profile-sample.rc)"
echo "symlink_target=$(readlink out/current-tool)"

cat &gt; out/portable-lock.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
set -Eeuo pipefail
LOCKDIR="./tmp/job.lockdir"
if ! mkdir "$LOCKDIR" 2&gt;/dev/null; then
  echo "LOCK_BUSY: da co ban khac chay" &gt;&amp;2
  exit 0
fi
trap 'rmdir "$LOCKDIR" 2&gt;/dev/null || true' EXIT
echo "LOCK_ACQUIRED"; sleep 0.4; echo "LOCK_DONE"
EOF
bash out/portable-lock.sh &amp; p1=$!; sleep 0.1; bash out/portable-lock.sh; wait "$p1"</code></pre>
<p><strong>Expected output</strong> (real run on Ubuntu 26.04):</p>
<div class="out">=== 3A ===
done_normal
EXIT_TRAP_RAN rc=0
normal_rc=0 leftovers=0
EXIT_TRAP_RAN rc=1
exit1_rc=1 leftovers=0
EXIT_TRAP_RAN rc=1
sete_rc=1 leftovers=0
SIGINT     rc=130 trap_ran=yes leftovers=0
SIGTERM    rc=143 trap_ran=yes leftovers=0
SIGKILL    rc=137 trap_ran=no  leftovers=1
=== 3B ===
mktemp_perm=drwx------
-- out/int-no-exit.sh
INT_CAUGHT_NO_EXIT
AFTER_SLEEP_STILL_RUNNING
EXIT_CLEANUP
exit_code=0
-- out/int-with-exit.sh
INT_CAUGHT_EXIT_130
EXIT_CLEANUP
exit_code=130
=== 3C ===
start_main
without_E_rc=1
start_main
ERR_TRAP: line=4 rc=1 cmd=lf-builder info
with_E_rc=1
=== 3D ===
profile_line_count=1
symlink_target=../scripts/locate-me.sh
LOCK_ACQUIRED
LOCK_BUSY: da co ban khac chay
LOCK_DONE</div>
<p><strong>Done when:</strong> In 3A, <code>normal</code>/<code>exit1</code>/<code>set-e</code>/<code>SIGINT</code>(<code>130</code>)/<code>SIGTERM</code>(<code>143</code>) all run <code>EXIT</code> and report <code>leftovers=0</code>, while ONLY <code>SIGKILL</code>(<code>137</code>) reports <code>trap_ran=no leftovers=1</code>; <code>mktemp_perm=drwx------</code>; <code>int-no-exit.sh</code> prints <code>AFTER_SLEEP_STILL_RUNNING</code> and <code>exit_code=0</code> whereas <code>int-with-exit.sh</code> skips that line and exits <code>130</code>; <code>FLAGS=e</code> prints NO <code>ERR_TRAP</code> line whereas <code>FLAGS=Ee</code> reports <code>ERR_TRAP: line=4 rc=1 cmd=lf-builder info</code>; running <code>setup-idempotent.sh</code> twice yields <code>profile_line_count=1</code>; and the second concurrent <code>portable-lock.sh</code> prints <code>LOCK_BUSY</code> and exits <code>0</code>.</p>

<h4>Task 4 — Debugging without sprinkling <code>echo</code>: <code>bash -n</code>, <code>ShellCheck</code>, <code>PS4 + bash -x</code>, leveled logs &amp; <code>env -i</code> (Lesson 7.4)</h4>
<p><strong>Why this step:</strong> Random <code>echo "here 1"</code> statements waste time and accidentally stay in production stdout. Here you climb the entire 5-rung debugging ladder from <a href="/courses/linux-bash/learn?lessonSlug=lnx-7-4-go-loi-script">Lesson 7.4</a>: catching missing <code>fi</code> with <code>bash -n</code>, exposing 6 classic bugs with real <code>shellcheck -S warning</code> (SC2115, SC2155, SC2045, SC2164, SC2154, SC2071) and fixing every single one, reading an expanded trace with custom <code>PS4</code> + <code>DEBUG=1</code>, seeing <code>set -x</code> expose a secret token in plaintext, writing a portable leveled logger (<code>LOG_LEVEL=debug</code> vs <code>info</code>) that keeps <code>stdout</code> pure, and reproducing + fixing a "works by hand, fails in cron" <code>PATH</code> bug using <code>env -i</code>.</p>
<p><strong>What to do:</strong> Run 4A, run <code>shellcheck -S warning scripts/lint-target.sh</code>, create your repaired <code>scripts/lint-target-fixed.sh</code> until <code>shellcheck scripts/lint-target-fixed.sh</code> exits <code>0</code> with zero output, and run 4C–4E.</p>
<pre><code class="language-bash"># 4A. Syntax check without executing
echo "=== 4A ==="
bash -n scripts/syntax-broken.sh; echo "syntax_check_rc=$?"</code></pre>
<p><strong>Expected output</strong> (real run on Ubuntu 26.04):</p>
<div class="out">=== 4A ===
scripts/syntax-broken.sh: line 8: syntax error: unexpected end of file from &#96;if' command on line 3
syntax_check_rc=2</div>
<p><strong>4B needs <code>shellcheck</code>.</strong> It is not part of a fresh Ubuntu: install it with <code>sudo apt install shellcheck</code> (macOS: <code>brew install shellcheck</code>). If you cannot install it, read the output below and fix the six reported spots by hand.</p>
<pre><code class="language-bash"># 4B. Run ShellCheck on scripts/lint-target.sh, fix all warnings into scripts/lint-target-fixed.sh
shellcheck -S warning scripts/lint-target.sh; echo "shellcheck_broken_rc=$?"</code></pre>
<p><strong>Expected output</strong> (run on macOS with <code>shellcheck</code> 0.11.0; we did not run this one command on Ubuntu 26.04, because installing it needs <code>sudo</code>. Older versions word some lines differently):</p>
<div class="out">In scripts/lint-target.sh line 3:
rm -rf $tmpdir/*
       ^-------^ SC2115 (warning): Use "&#36;{var:?}" to ensure this never expands to /* .


In scripts/lint-target.sh line 5:
  local out=$(cat data/app.log)
        ^-^ SC2155 (warning): Declare and assign separately to avoid masking return values.


In scripts/lint-target.sh line 8:
for f in $(ls data/*.log); do
         ^--------------^ SC2045 (error): Iterating over ls output is fragile. Use globs.


In scripts/lint-target.sh line 11:
cd data
^-----^ SC2164 (warning): Use 'cd ... || exit' or 'cd ... || return' in case cd fails.

Did you mean:
cd data || exit


In scripts/lint-target.sh line 12:
if [ $count &gt; 5 ]; then echo nhieu; fi
     ^----^ SC2154 (warning): count is referenced but not assigned.
            ^-- SC2071 (error): &gt; is for string comparisons. Use -gt instead.

For more information:
  https://www.shellcheck.net/wiki/SC2045 -- Iterating over ls output is fragi...
  https://www.shellcheck.net/wiki/SC2071 -- &gt; is for string comparisons. Use ...
  https://www.shellcheck.net/wiki/SC2115 -- Use "&#36;{var:?}" to ensure this nev...
shellcheck_broken_rc=1</div>
<p><strong>Stop here.</strong> Write the repaired version into <code>scripts/lint-target-fixed.sh</code>, then run it:</p>
<pre><code class="language-bash">bash scripts/lint-target-fixed.sh; echo "lint_fixed_rc=$?"</code></pre>
<p><strong>Expected output of the reference solution</strong> (real run on Ubuntu 26.04). With <code>shellcheck</code> installed, <code>shellcheck scripts/lint-target-fixed.sh</code> must also print nothing and return <code>0</code>:</p>
<div class="out">./data/app.log
it (count=1)
in_data_files=app.log
2026-12-07T03:00:01 [INFO] backup job started
lint_fixed_rc=0</div>
<pre><code class="language-bash"># 4C. Trace with informative PS4, DEBUG=1 toggle, and secret-leak proof
echo "=== 4C ==="
cat &gt; out/trace-target.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
set -euo pipefail
[[ &#36;{DEBUG:-0} == 1 ]] &amp;&amp; set -x
check_env() {
  local env=$1
  local tag=&#36;{TAG:-latest}
  [[ -f "config/.env.$env" ]] || { echo "thieu config/.env.$env" &gt;&amp;2; return 1; }
  echo "ready env=$env tag=$tag"
}
check_env "$@"
EOF
PS4='+ &#36;{BASH_SOURCE##*/}:&#36;{LINENO}:&#36;{FUNCNAME[0]:-main}: ' bash -x out/trace-target.sh prod-missing; echo "trace_missing_rc=$?"
PS4='+ &#36;{BASH_SOURCE##*/}:&#36;{LINENO}:&#36;{FUNCNAME[0]:-main}: ' DEBUG=1 bash out/trace-target.sh staging
TOKEN="labflow-demo-secret-99" bash -xc 'printf "calling api (len=%d)&#92;n" "&#36;{#TOKEN}"; : "Authorization: Bearer $TOKEN"'

# 4D. Portable leveled logger (stderr logs, clean stdout data)
echo "=== 4D ==="
cat &gt; out/leveled-log.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
set -euo pipefail
readonly LOG_LEVEL=&#36;{LOG_LEVEL:-info}
_rank() { case $1 in debug) echo 0;; info) echo 1;; warn) echo 2;; error) echo 3;; *) echo 1;; esac; }
_log() {
  local level=$1; shift
  (( $(_rank "$level") &lt; $(_rank "$LOG_LEVEL") )) &amp;&amp; return 0
  local upper; upper=$(printf '%s' "$level" | tr '[:lower:]' '[:upper:]')
  printf '[%s] %s&#92;n' "$upper" "$*" &gt;&amp;2
}
debug() { _log debug "$@"; }; info() { _log info "$@"; }; warn() { _log warn "$@"; }
info "bat dau backup"; debug "su dung thu muc data/uploads"; warn "chua bat health-check"
printf 'DATA_PAYLOAD_OK&#92;n'
EOF
out_val=$(bash out/leveled-log.sh); echo "captured_stdout=$out_val"
LOG_LEVEL=debug bash out/leveled-log.sh &gt;/dev/null

# 4E. Reproduce "works by hand, fails in cron" with env -i, then fix PATH explicitly
echo "=== 4E ==="
PATH="$PWD/mock-bin:$PATH" bash scripts/cron-report.sh | grep -v '^HOME='
env -i PATH=/usr/bin:/bin bash scripts/cron-report.sh; echo "env_i_broken_rc=$?"
cat &gt; out/cron-report-fixed.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
set -Eeuo pipefail
SCRIPT_DIR=$(cd "$(dirname "&#36;{BASH_SOURCE[0]}")" &amp;&amp; pwd)
LAB_DIR=$(cd "$SCRIPT_DIR/.." &amp;&amp; pwd)
export PATH="$LAB_DIR/mock-bin:/usr/local/bin:/usr/bin:/bin"
lf-dump labflow
echo "REPORT_OK"
EOF
env -i PATH=/usr/bin:/bin bash out/cron-report-fixed.sh</code></pre>
<p><strong>Expected output</strong> (real run on Ubuntu 26.04):</p>
<div class="out">=== 4C ===
+ trace-target.sh:2:main: set -euo pipefail
+ trace-target.sh:3:main: [[ 0 == 1 ]]
+ trace-target.sh:10:main: check_env prod-missing
+ trace-target.sh:5:check_env: local env=prod-missing
+ trace-target.sh:6:check_env: local tag=latest
+ trace-target.sh:7:check_env: [[ -f config/.env.prod-missing ]]
+ trace-target.sh:7:check_env: echo 'thieu config/.env.prod-missing'
thieu config/.env.prod-missing
+ trace-target.sh:7:check_env: return 1
trace_missing_rc=1
+ trace-target.sh:10:main: check_env staging
+ trace-target.sh:5:check_env: local env=staging
+ trace-target.sh:6:check_env: local tag=latest
+ trace-target.sh:7:check_env: [[ -f config/.env.staging ]]
+ trace-target.sh:8:check_env: echo 'ready env=staging tag=latest'
ready env=staging tag=latest
+ printf 'calling api (len=%d)&#92;n' 22
calling api (len=22)
+ : 'Authorization: Bearer labflow-demo-secret-99'
=== 4D ===
[INFO] bat dau backup
[WARN] chua bat health-check
captured_stdout=DATA_PAYLOAD_OK
[INFO] bat dau backup
[DEBUG] su dung thu muc data/uploads
[WARN] chua bat health-check
=== 4E ===
-- LabFlow dump for labflow (rows=42)
REPORT_OK
HOME= PATH=/usr/bin:/bin
scripts/cron-report.sh: line 4: lf-dump: command not found
env_i_broken_rc=127
-- LabFlow dump for labflow (rows=42)
REPORT_OK</div>
<p><strong>Done when:</strong> <code>bash -n scripts/syntax-broken.sh</code> flags line 8 with <code>syntax_check_rc=2</code> (and you can point to the missing <code>fi</code> after line 4); <code>shellcheck scripts/lint-target-fixed.sh</code> prints nothing and exits <code>0</code>; <code>PS4</code> trace prints <code>trace-target.sh:7:check_env: return 1</code>; the token demo visibly prints <code>Bearer labflow-demo-secret-99</code>; <code>captured_stdout=DATA_PAYLOAD_OK</code> contains zero log lines while <code>LOG_LEVEL=debug</code> shows <code>[DEBUG]</code> on <code>stderr</code>; and <code>env -i PATH=/usr/bin:/bin bash out/cron-report-fixed.sh</code> prints <code>REPORT_OK</code> instead of <code>command not found</code> (<code>127</code>).</p>

<h4>Task 5 — Capstone bug hunt: repair all 6 real bugs in 9-block <code>scripts/deploy-broken.sh</code> (Lesson 7.5)</h4>
<p><strong>Why this step:</strong> Now you assemble the entire chapter in one realistic incident, modeled on <a href="/courses/linux-bash/learn?lessonSlug=lnx-7-5-script-hoan-chinh">Lesson 7.5</a>'s 9-block deploy script. <code>scripts/deploy-broken.sh</code> has <strong>6 real Chapter 7 bugs</strong>: only <strong>2 are marked with <code>TODO</code></strong>; the other <strong>4 are completely unmarked</strong> so you must diagnose them using <code>shellcheck</code>, <code>verify-deploy.sh</code>, and reading the broken dry-run/error output yourself!</p>
<p><strong>What to do:</strong> Run <code>verify-deploy.sh</code> first to capture the baseline <code>PASS=0 FAIL=7</code>, inspect the ShellCheck and dry-run failures, then edit <code>scripts/deploy-broken.sh</code> until all 7 checks pass. Read each FAIL line as a symptom, form a guess, change one thing, run the verifier again. Hint 2 narrows the area if you stay stuck for more than 15 minutes.</p>
<pre><code class="language-bash"># Step 1: Run the 7-check verifier BEFORE fixing anything
bash scripts/verify-deploy.sh scripts/deploy-broken.sh</code></pre>
<p><strong>Output BEFORE your fixes</strong> (real run on Ubuntu 26.04 without <code>shellcheck</code>; with it, CHECK 1 says <code>con 3 vi tri warning/error</code>):</p>
<div class="out">=== Kiem tra scripts/deploy-broken.sh ===
CHECK 1 [shellcheck]: FAIL (chua cai shellcheck, kiem thay the: con 3 dong SC2155)
CHECK 2 [dry-run+stdout]: FAIL (rc=0; lenh dry-run bi vo IFS hoac image bi dinh log stdout)
CHECK 3 [unknown-flag]: FAIL (ky vong ma 2, nhan ma 1)
CHECK 4 [prod-latest-guard]: FAIL (khong chan latest len production (rc=0))
CHECK 5 [trap-ERR]: FAIL (rc=1 err_hits=0 line1_hits=0)
CHECK 6 [mktemp+trap-EXIT]: FAIL (con 1 muc trong ./tmp hoac van dung duong dan $$)
CHECK 7 [idempotent]: FAIL (rc1=0 rc2=0 audit_count=2)
TONG KET: PASS=0 FAIL=7</div>
<pre><code class="language-bash"># Step 2: Inspect ShellCheck warnings and broken --dry-run output
if command -v shellcheck &gt;/dev/null; then shellcheck -S warning scripts/deploy-broken.sh; fi
PATH="$PWD/mock-bin:$PATH" bash scripts/deploy-broken.sh --dry-run --tag v2.3 staging</code></pre>
<div class="out">[dry-run] lf-builder
build
-t
ghcr.io/labflow/labflow-api:v2.3
.
[INFO] dang day ghcr.io/labflow/labflow-api:v2.3
[dry-run] lf-builder
push
ghcr.io/labflow/labflow-api:v2.3
[INFO] dang phat hanh INFO: dang dung ghcr.io/labflow/labflow-api:v2.3
ghcr.io/labflow/labflow-api:v2.3 len staging.labflow.internal
[dry-run] lf-remote
staging.labflow.internal
pull INFO: dang dung ghcr.io/labflow/labflow-api:v2.3
ghcr.io/labflow/labflow-api:v2.3 &amp;&amp; up -d
[INFO] dang kiem khoi https://staging.labflow.internal/api/health
[dry-run] lf-http https://staging.labflow.internal/api/health
[INFO] da deploy v2.3 len staging</div>
<p><strong>Stop here.</strong> Edit <code>scripts/deploy-broken.sh</code> until all 6 bugs are gone (2 marked <code>TODO</code>, 4 unmarked). Check again after every fix, then run the four commands below:</p>
<pre><code class="language-bash">bash scripts/verify-deploy.sh scripts/deploy-broken.sh
PATH="$PWD/mock-bin:$PATH" bash scripts/deploy-broken.sh --dry-run --tag v2.3 staging
PATH="$PWD/mock-bin:$PATH" bash scripts/deploy-broken.sh --tag v2.3 broken-host; echo "broken_host_rc=$?"
PATH="$PWD/mock-bin:$PATH" bash scripts/deploy-broken.sh production; echo "prod_latest_rc=$?"</code></pre>
<p><strong>Expected output of the reference solution</strong> (real run on Ubuntu 26.04). The line numbers after <code>dong</code> depend on your file; the 7 PASS lines do not:</p>
<div class="out">=== Kiem tra scripts/deploy-broken.sh ===
CHECK 1 [shellcheck]: PASS (chua cai shellcheck, kiem thay the: 0 dong SC2155)
CHECK 2 [dry-run+stdout]: PASS (moi lenh 1 dong, image sach)
CHECK 3 [unknown-flag]: PASS (thoat dung ma 2)
CHECK 4 [prod-latest-guard]: PASS (tu choi latest len production (rc=1))
CHECK 5 [trap-ERR]: PASS (bao dung dong loi (2 dong), khong no lap dong 1)
CHECK 6 [mktemp+trap-EXIT]: PASS (khong dung $$, 0 thu muc tam sot lai sau loi 404)
CHECK 7 [idempotent]: PASS (chay 2 lan, dung 1 dong audit)
TONG KET: PASS=7 FAIL=0
[INFO] dang dung ghcr.io/labflow/labflow-api:v2.3
[dry-run] lf-builder build -t ghcr.io/labflow/labflow-api:v2.3 .
[INFO] dang day ghcr.io/labflow/labflow-api:v2.3
[dry-run] lf-builder push ghcr.io/labflow/labflow-api:v2.3
[INFO] dang phat hanh ghcr.io/labflow/labflow-api:v2.3 len staging.labflow.internal
[dry-run] lf-remote staging.labflow.internal pull ghcr.io/labflow/labflow-api:v2.3 &amp;&amp; up -d
[INFO] dang kiem khoi https://staging.labflow.internal/api/health
[dry-run] lf-http https://staging.labflow.internal/api/health
[INFO] da deploy v2.3 len staging
[INFO] dang dung ghcr.io/labflow/labflow-api:v2.3
[INFO] dang day ghcr.io/labflow/labflow-api:v2.3
[ERROR] dong 104: cut -d= -f2
[ERROR] dong 104: host=$(grep -m1 '^DEPLOY_HOST=' "$LAB_DIR/config/.env.$env" | cut -d= -f2)
[WARN] deploy hong voi ma thoat 1
broken_host_rc=1
[ERROR] tu choi phat hanh 'latest' len production — hay truyen --tag tuong minh
[WARN] deploy hong voi ma thoat 1
prod_latest_rc=1</div>
<p><strong>Done when:</strong> <code>bash scripts/verify-deploy.sh scripts/deploy-broken.sh</code> prints <code>TONG KET: PASS=7 FAIL=0</code> and exits <code>0</code>; <code>--dry-run</code> keeps every command on a single line with a clean <code>ghcr.io/labflow/labflow-api:v2.3</code> image name; <code>broken-host</code> reports the exact failing line without a bogus <code>dong 1</code> repeat; and <code>production</code> without <code>--tag</code> is rejected loudly before touching any step.</p>

<h4>Task 6 — When Bash is the wrong tool &amp; the 7-item pre-commit checklist (Lesson 7.5)</h4>
<p><strong>Why this step:</strong> Production judgment means knowing BOTH how to harden Bash AND when to stop using Bash. As <a href="/courses/linux-bash/learn?lessonSlug=lnx-7-5-script-hoan-chinh">Lesson 7.5</a> warns, building JSON with <code>printf</code> is a red flag and Bash cannot compute decimal averages (<code>42.5</code>, <code>38.2</code>, …). The practical sweet spot is keeping Bash for orchestration while offloading JSON/float logic to a tiny <code>python3</code> helper. Finally, you run the chapter's complete 7-item pre-commit checklist — including hostile filenames (<code>'bao cao 07.txt'</code>, <code>'-rf'</code>, <code>'*'</code>, <code>'normal.log'</code>).</p>
<p><strong>What to do:</strong> Run 6A and 6B inside <code>~/lab-lnx-7</code> against your repaired deploy script.</p>
<pre><code class="language-bash"># 6A. Prove printf JSON fails on quotes/newlines, then offload JSON &amp; float math to python3
echo "=== 6A ==="
note=$(cat data/release-note.txt)
printf '{"note":"%s"}&#92;n' "$note" | python3 -m json.tool &gt;/dev/null 2&gt;&amp;1; echo "printf_json_valid_rc=$?"

good_json=$(python3 -c '
import json, sys
note = open(sys.argv[1], encoding="utf-8").read().strip()
nums = [float(x) for x in open(sys.argv[2], encoding="utf-8") if x.strip()]
print(json.dumps({"note": note, "count": len(nums),
  "avg_ms": round(sum(nums)/len(nums), 2), "max_ms": round(max(nums), 2)}, sort_keys=True))
' data/release-note.txt data/latencies.txt)
printf '%s&#92;n' "$good_json" | python3 -m json.tool &gt;/dev/null; echo "python_json_valid_rc=$?"
echo "manifest=$good_json"

# 6B. Run the 7-item pre-commit checklist on your repaired deploy script
echo "=== 6B ==="
TARGET=scripts/deploy-broken.sh
if command -v shellcheck &gt;/dev/null; then shellcheck "$TARGET" &amp;&amp; echo "ITEM 1 [shellcheck]: OK"; else echo "ITEM 1 [shellcheck]: SKIP"; fi
bash -n "$TARGET" &amp;&amp; echo "ITEM 2 [bash -n]: OK"
bash "$TARGET" --help | grep -q 'Vi du:' &amp;&amp; echo "ITEM 3 [--help]: OK"
rc_empty=0; bash "$TARGET" &gt;/dev/null 2&gt;&amp;1 || rc_empty=$?
rc_flag=0;  bash "$TARGET" --nope staging &gt;/dev/null 2&gt;&amp;1 || rc_flag=$?
rc_dep=0;   env -i PATH=/usr/bin:/bin bash "$TARGET" --tag v2.3 staging &gt;/dev/null 2&gt;&amp;1 || rc_dep=$?
echo "ITEM 4 [bad-inputs]: empty_rc=$rc_empty flag_rc=$rc_flag missing_dep_rc=$rc_dep"
printf '# LabFlow deploy audit log&#92;n' &gt; config/audit.log
PATH="$PWD/mock-bin:$PATH" TMPDIR="$PWD/tmp" bash "$TARGET" --tag v2.3 staging &gt;/dev/null 2&gt;&amp;1
PATH="$PWD/mock-bin:$PATH" TMPDIR="$PWD/tmp" bash "$TARGET" --tag v2.3 staging &gt;/dev/null 2&gt;&amp;1
echo "ITEM 5 [idempotent]: audit_count=$(grep -cFx 'deployed env=staging tag=v2.3' config/audit.log)"
rm -rf ./tmp/* 2&gt;/dev/null || true
PATH="$PWD/mock-bin:$PATH" TMPDIR="$PWD/tmp" LF_MOCK_HTTP=404 bash "$TARGET" --tag v2.3 staging &gt;/dev/null 2&gt;&amp;1 || true
echo "ITEM 6 [cleanup]: tmp_leftovers=$(find ./tmp -mindepth 1 -maxdepth 1 2&gt;/dev/null | wc -l | tr -d ' ')"
bash scripts/backup-cli-todo.sh -k 5 data/uploads &gt;/dev/null
tar -tzf out/labflow-keep5.tar.gz | sort
echo "ITEM 7 [hostile-names]: packed=$(tar -tzf out/labflow-keep5.tar.gz | grep -vc '/$')"</code></pre>
<p><strong>Expected output</strong> (real run on Ubuntu 26.04):</p>
<div class="out">=== 6A ===
printf_json_valid_rc=1
python_json_valid_rc=0
manifest={"avg_ms": 42.75, "count": 5, "max_ms": 51.0, "note": "Fix &#92;"quote&#92;" bug &amp; retry&#92;nline two"}
=== 6B ===
ITEM 1 [shellcheck]: SKIP
ITEM 2 [bash -n]: OK
ITEM 3 [--help]: OK
ITEM 4 [bad-inputs]: empty_rc=2 flag_rc=2 missing_dep_rc=1
ITEM 5 [idempotent]: audit_count=1
ITEM 6 [cleanup]: tmp_leftovers=0
data/uploads/
data/uploads/*
data/uploads/-rf
data/uploads/bao cao 07.txt
data/uploads/normal.log
ITEM 7 [hostile-names]: packed=4</div>
<p><strong>Done when:</strong> <code>printf_json_valid_rc=1</code> (proving naive <code>printf</code> produced invalid JSON on quotes/newlines), <code>python_json_valid_rc=0</code> with <code>"avg_ms": 42.75</code> and <code>"max_ms": 51.0</code>, and all 7 pre-commit items pass (<code>ITEM 1..3: OK</code> (ITEM 1 says <code>SKIP</code> without <code>shellcheck</code>), <code>empty_rc=2 flag_rc=2 missing_dep_rc=1</code>, <code>audit_count=1</code>, <code>tmp_leftovers=0</code>, <code>packed=4</code>).</p>

<h4>🐧 Linux only — <code>flock -n</code>, <code>local -</code>, <code>local -A</code>, GNU <code>sed</code> and <code>df</code></h4>
<p>These need Linux tools or Bash 4.4+, so they do not run with <code>/bin/bash</code> 3.2 on macOS. Run them in <code>~/lab-lnx-7</code>; none of them needs <code>sudo</code>:</p>
<pre><code class="language-bash"># 1. flock -n: a second copy skips instead of overlapping
cat &gt; out/khoa.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
set -Eeuo pipefail
exec 9&gt; tmp/labflow-backup.lock
flock -n 9 || { echo "LOCK_BUSY: da co ban khac chay" &gt;&amp;2; exit 0; }
echo "LOCK_ACQUIRED"; sleep 1; echo "LOCK_DONE"
EOF
bash out/khoa.sh &amp; p1=$!; sleep 0.3; bash out/khoa.sh; wait "$p1"
bash out/khoa.sh    # the lock is free again
# In crontab: flock -n FILE COMMAND

# 2. local - : set -x turns itself off when the function returns
debug_only_here() { local -; set -x; echo "traced inside function only"; }
debug_only_here
echo "no trace here"
show_port() { local -A port=([api]=4000 [web]=3000); echo "&#36;{1^^}=&#36;{port[$1]}"; }
show_port api

# 3. GNU sed -i takes no suffix; GNU df --output=avail
cp scripts/sync-crlf.sh out/sync-sed.sh
sed -i 's/&#92;r$//' out/sync-sed.sh
file out/sync-sed.sh
echo "free_gb=$(df --output=avail -BG / | tail -1 | tr -dc '0-9')"</code></pre>
<p><strong>Expected output</strong> (real run on Ubuntu 26.04; the free space is that of your own disk):</p>
<div class="out">LOCK_ACQUIRED
LOCK_BUSY: da co ban khac chay
LOCK_DONE
LOCK_ACQUIRED
LOCK_DONE
+ echo 'traced inside function only'
traced inside function only
no trace here
API=4000
out/sync-sed.sh: Bourne-Again shell script, ASCII text executable
free_gb=951</div>
<p>The second <code>khoa.sh</code> gives up at once because the first one still holds the lock; the third gets it, since the kernel frees a <code>flock</code> lock once every process holding file descriptor 9 has ended, even after <code>kill -9</code>. Child processes hold it too: if you kill <code>khoa.sh</code> while its <code>sleep</code> is still running, the lock stays busy until <code>sleep</code> ends. The <code>mkdir</code> lock of Task 3D cannot do that: after <code>kill -9</code> the folder stays and every later run is refused.</p>
<p>For deeper Bash 4+/5 arrays, coprocesses, and professional CLI patterns, you will continue in <a href="/courses/linux-bash/learn?lessonSlug=lnx-13-4-script-chuyen-nghiep">Lesson 13.4</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-8-1-path">Chapter 8 (PATH)</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-11-2-cron-timer">Chapter 11 (cron &amp; timers)</a>, and <a href="/courses/linux-bash/learn?lessonSlug=lnx-15-1-macos-zsh-bsd">Chapter 15 (macOS/BSD vs Linux)</a>.</p>

<h3>⚠️ Common mistakes</h3>
<div class="pitfall co-tieu-de"><p><strong>Trap — Assuming <code>set -euo pipefail</code> catches every failure automatically.</strong> Adding <code>set -e</code> creates false confidence if you still chain critical steps with <code>cd /missing &amp;&amp; git pull &amp;&amp; ...</code>, assign with <code>local out=$(cmd)</code> / <code>readonly DIR=$(cmd)</code>, or call a function inside <code>if fn; then</code>. In all three cases, <code>-e</code> is disabled by design — your script prints "Deploy done" and exits <code>0</code> while production never updated. Always put one critical command per line, write <code>cd ... || die</code>, separate <code>local</code>/<code>readonly</code> from <code>$(...)</code>, and verify with <code>shellcheck</code>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Leaving <code>set -x</code> enabled or registering <code>trap cleanup EXIT</code> carelessly.</strong> First, <code>set -x</code> prints every command <em>after</em> variable expansion to <code>stderr</code> — leaking API tokens and database passwords into systemd journals and cron emails; always gate it behind <code>[[ &#36;{DEBUG:-0} == 1 ]] &amp;&amp; set -x</code> and turn it off around credentials. Second, inside <code>cleanup()</code> you MUST capture <code>local rc=$?</code> on line 1, call <code>trap - ERR</code> (otherwise <code>set -E</code> triggers a bogus second <code>ERR</code> on line 1 when <code>cleanup</code> returns non-zero!), and guard unset variables with <code>&#36;{tmpdir:-}</code> so <code>set -u</code> never breaks cleanup itself.</p></div>

<ul>
<li><strong>Forgetting <code>local IFS=' '</code> inside <code>run()</code> when strict mode sets <code>IFS=$'&#92;n&#92;t'</code>:</strong> <em>Symptom:</em> <code>[dry-run]</code> prints one word per line instead of one command per line. <em>Cause:</em> <code>"$*"</code> joins arguments using the FIRST character of <code>IFS</code>, which is now newline. <em>Fix:</em> Put <code>local IFS=' '</code> right before <code>printf '[dry-run] %s&#92;n' "$*" &gt;&amp;2</code>.</li>
<li><strong>Logging progress to <code>stdout</code> inside a function whose return value is captured with <code>$(...)</code>:</strong> <em>Symptom:</em> <code>image=$(build_and_push)</code> captures <code>INFO: dang dung ...</code> glued onto the image name, breaking <code>release "$image"</code>. <em>Cause:</em> Using <code>echo</code> (fd 1) instead of <code>info</code> (fd 2, <code>&gt;&amp;2</code>). <em>Fix:</em> All human logs go to <code>stderr</code>; only the machine return value goes to <code>stdout</code>.</li>
<li><strong>Forgetting <code>shift $((OPTIND - 1))</code> after <code>getopts</code>, or passing flags after positional args:</strong> <em>Symptom:</em> Script tries to open a file literally named <code>-v</code>, or ignores flags placed after a filename. <em>Cause:</em> <code>getopts</code> leaves consumed flags in <code>"$@"</code> until shifted, and POSIX <code>getopts</code> stops at the first non-option argument. <em>Fix:</em> Always run <code>shift $((OPTIND - 1))</code> right after <code>while getopts</code>, or use a <code>while/case</code> loop when long options and flexible flag positions are needed.</li>
<li><strong>Dropping <code>|| return 1</code> inside a function called with <code>$(...)</code>:</strong> <em>Symptom:</em> the build fails, yet the script goes on to release and ends with code <code>0</code>. <em>Cause:</em> the subshell of <code>$(...)</code> does not inherit <code>-e</code>, so <code>build_and_push()</code> keeps running after the failed command and its last <code>printf</code> returns <code>0</code>. <em>Fix:</em> keep the two <code>|| return 1</code> already in the file, or turn on <code>shopt -s inherit_errexit</code> (Bash 4.4+, so not on macOS 3.2). Try it: delete them, then run with <code>LF_MOCK_BUILD_FAIL=1</code> in front.</li>
<li><strong>Using <code>trap "echo line $LINENO" ERR</code> with double quotes instead of single quotes:</strong> <em>Symptom:</em> Every error reports the line number of the <code>trap</code> declaration instead of the failing line. <em>Cause:</em> Double quotes expand <code>$LINENO</code> once at registration time. <em>Fix:</em> Always wrap trap commands in single quotes: <code>trap 'log ERROR "dong $LINENO: $BASH_COMMAND"' ERR</code>.</li>
</ul>

<h3>💡 Hints</h3>
<p>Work through Tasks 2, 4B, and 5 yourself first. Open one hint layer at a time only if you get stuck.</p>

<details><summary>Hint 1 — Direction of thought (no syntax spoilers)</summary>
<p>Start every bug hunt in this lab by trusting tools rather than your eyes. In Task 2, think of the four gates in strict order: read flags first, check values and path safety second, check tools and directory readability third, and only execute the archive command last. In Task 5, run the static linter and the 7-check verifier first: each failing check points to one lesson of Chapter 7. Decide which lesson it is before you touch the file.</p>
</details>

<details><summary>Hint 2 — Narrowing down the 4 unmarked bugs in Task 5</summary>
<ul>
<li><strong>Bug A (Check 1):</strong> Run <code>shellcheck -S warning scripts/deploy-broken.sh</code> — it flags three exact lines where declaration and command substitution are combined on one expression (<code>SC2155</code>).</li>
<li><strong>Bug B (Check 2, <code>--dry-run</code> lines break apart):</strong> Every word of <code>lf-builder build ...</code> lands on its own line. Look at <code>IFS</code> near the top of the file and at <code>"$*"</code> inside <code>run()</code>.</li>
<li><strong>Bug C (Check 2, dirty image name):</strong> The line <code>dang phat hanh ...</code> contains an extra <code>INFO: dang dung ...</code>. Which stream does <code>build_and_push()</code> print its message to, and who captures that stream?</li>
<li><strong>Bug D (Check 5):</strong> Run the <code>broken-host</code> case: <code>trap ERR</code> stays silent because the <code>set</code> line lacks one capital letter. After you add it, run the case again and see whether <code>ERR</code> fires a second time at <code>dong 1</code> while <code>cleanup()</code> runs.</li>
<li><strong>The 2 marked <code>TODO</code> bugs (Checks 3, 4, 6, 7):</strong> Follow the comments in <code>parse_args()</code>, <code>preflight()</code>, <code>ensure_audit_line()</code> and <code>main()</code>. Remember the exit trap for cleanup, and check whether the line already exists before you append to <code>config/audit.log</code>.</li>
</ul>
</details>

<details><summary>Hint 3 — Exact changes needed for Task 2 and Task 5</summary>
<ul>
<li><strong>Task 2 (<code>backup-cli-todo.sh</code>):</strong> In <code>parse_args</code>, handle <code>-h|--help</code>, <code>-n|--dry-run</code>, <code>-k|--keep</code> (check <code>$# -ge 2</code>, <code>shift 2</code>), <code>--keep=*</code> (<code>&#36;{1#*=}</code>), <code>--</code> (<code>shift; break</code>), <code>-*</code> (exit <code>2</code>); any other word is <code>src_dir</code>. After the loop, if <code>src_dir</code> is still empty and <code>$#</code> is above 0 (the folder came after <code>--</code>), take <code>src_dir=$1; shift</code>; anything left over means exit <code>2</code>. Validate <code>[[ $keep =~ ^[0-9]+$ ]]</code> and <code>(( 10#$keep &gt;= 1 &amp;&amp; 10#$keep &lt;= 90 ))</code>; reject <code>/|""|*../*|*/..|..</code> with exit <code>2</code>. In <code>preflight</code>, check <code>command -v tar</code>, <code>[[ -d "$src_dir" ]]</code>, and <code>[[ -r "$src_dir" ]]</code> (exit <code>1</code>). In <code>run</code>, put <code>local IFS=' '</code> before <code>printf '[dry-run] %s&#92;n' "$*" &gt;&amp;2</code>.</li>
<li><strong>Task 5 (<code>deploy-broken.sh</code>):</strong>
  <ol>
    <li>Change <code>set -euo pipefail</code> → <code>set -Eeuo pipefail</code>.</li>
    <li>Split <code>SCRIPT_DIR=$(...); readonly SCRIPT_DIR</code>, <code>LAB_DIR=$(...); readonly LAB_DIR</code>, and inside <code>release()</code> write <code>local image=$1 host</code> then <code>host=$(...)</code> on the next line.</li>
    <li>Add <code>trap - ERR</code> as the second line of <code>cleanup()</code>, guard <code>[[ -n &#36;{tmpdir:-} ]]</code>, and register <code>trap cleanup EXIT</code>.</li>
    <li>Add <code>local IFS=' '</code> inside <code>run()</code> before <code>printf</code>.</li>
    <li>Change <code>echo "INFO: dang dung $image"</code> in <code>build_and_push()</code> to <code>info "dang dung $image"</code> (so it goes to <code>stderr</code>).</li>
    <li>In <code>parse_args()</code> change <code>-*) die ...</code> to <code>log ERROR "tuy chon khong ro: $1"; exit 2</code>; in <code>preflight()</code> reject <code>[[ $env == production &amp;&amp; $tag == latest ]]</code>; in <code>main()</code> use <code>tmpdir=$(mktemp -d "&#36;{TMPDIR:-$LAB_DIR/tmp}/labflow-deploy.XXXXXX")</code> and remove the manual <code>rm -rf "$tmpdir"</code>; in <code>ensure_audit_line()</code> use <code>grep -qxF "$entry" "$LAB_DIR/config/audit.log" || printf '%s&#92;n' "$entry" &gt;&gt; "$LAB_DIR/config/audit.log"</code>.</li>
  </ol>
</li>
</ul>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<table>
<thead><tr><th>Criterion</th><th>Points</th><th>How to self-verify</th></tr></thead>
<tbody>
<tr><td><strong>Task 1 — Strict mode, CRLF &amp; symlinks (7.1)</strong></td><td>1.5</td><td>Reproduced <code>set -u</code>, <code>pipefail</code>, 3 <code>-e</code> blind spots, CRLF <code>^M$</code>, <code>cd</code>-in-<code>&amp;&amp;</code> returning <code>0</code>, fixed <code>sync-safe.sh</code> (exit <code>1</code>), and <code>naive_leaf=bin</code> vs <code>real_leaf=scripts</code>.</td></tr>
<tr><td><strong>Task 2 — Front door CLI &amp; <code>--dry-run</code> (7.2)</strong></td><td>1.5</td><td>Measured <code>"$@"</code> vs <code>$@</code> &amp; <code>getopts</code>; completed <code>backup-cli-todo.sh</code> passing <code>shellcheck</code> and all 8 CLI cases (exits <code>0,0,2,2,2,2,1,0</code>).</td></tr>
<tr><td><strong>Task 3 — Traps, <code>mktemp</code> &amp; idempotency (7.3)</strong></td><td>1.5</td><td>Measured all 6 death modes (<code>leftovers=1</code> only on <code>SIGKILL</code>), <code>drwx------</code>, <code>trap INT</code> with/without <code>exit 130</code>, <code>set -E</code> for <code>ERR</code>, <code>profile_line_count=1</code>, and lock contention.</td></tr>
<tr><td><strong>Task 4 — 5-step debug ladder (7.4)</strong></td><td>1.5</td><td><code>bash -n</code> caught line 8; <code>lint-target-fixed.sh</code> passes <code>shellcheck</code> (<code>rc=0</code>); <code>PS4</code> trace &amp; token leak observed; leveled log kept stdout clean; <code>env -i</code> cron fix passed.</td></tr>
<tr><td><strong>Task 5 — Repaired 9-block deploy script (7.5)</strong></td><td>2.5</td><td>All 6 bugs fixed (2 <code>TODO</code> + 4 unmarked); <code>bash scripts/verify-deploy.sh scripts/deploy-broken.sh</code> prints <code>TONG KET: PASS=7 FAIL=0</code> and exits <code>0</code>.</td></tr>
<tr><td><strong>Task 6 — Bash limits &amp; 7-item checklist (7.5)</strong></td><td>1.5</td><td>Proved <code>printf</code> JSON failure vs <code>python3</code> valid JSON + <code>avg_ms=42.75</code>; all 7 pre-commit checklist items green including 4 hostile filenames.</td></tr>
<tr><td><strong>Total</strong></td><td><strong>10</strong></td><td>Every script passes <code>shellcheck</code> and runs reproducibly inside <code>~/lab-lnx-7</code>.</td></tr>
</tbody>
</table>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
<p>Below are the complete reference implementations for the three files you edit/author (<code>backup-cli-todo.sh</code> for Task 2, <code>lint-target-fixed.sh</code> for Task 4B, and <code>deploy-broken.sh</code> for Task 5), all passing <code>shellcheck 0.11.0</code> with zero warnings and running on both macOS (<code>/bin/bash</code> 3.2.57) and Ubuntu 26.04 (<code>bash</code> 5.3).</p>

<p><strong>1. Task 2C/2D — <code>scripts/backup-cli-todo.sh</code>:</strong> Separates parse (exit <code>2</code>), value &amp; path guards (exit <code>2</code>), runtime preflight (exit <code>1</code>), and execution wrapped in <code>run()</code> with <code>local IFS=' '</code> and <code>--</code> before <code>"$src_dir"</code> so filenames starting with <code>-</code> never turn into <code>tar</code> flags.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Loi giai cho Nhiem vu 2C &amp; 2D — Lab Chuong 7 (cua truoc CLI cho backup)
# Chay: bash scripts/backup-cli-todo.sh [tuy chon] &lt;thu-muc-nguon&gt;

set -Eeuo pipefail
IFS=$'&#92;n&#92;t'

readonly SCRIPT_NAME=&#36;{0##*/}
dry_run=0
keep=7
src_dir=""

usage() {
  cat &lt;&lt;EOF
Cach dung: &#36;{SCRIPT_NAME} [tuy chon] &lt;thu-muc-nguon&gt;

Tuy chon:
  -k, --keep N    so ban sao luu giu lai, 1..90 (mac dinh: 7)
  -n, --dry-run   in lenh se chay, khong tao tep nao
  -h, --help      hien tro giup nay

Vi du:
  &#36;{SCRIPT_NAME} --dry-run --keep 14 data/uploads
  &#36;{SCRIPT_NAME} -n -k 3 -- ./data/uploads
EOF
}

run() {
  if (( dry_run )); then
    local IFS=' '
    printf '[dry-run] %s&#92;n' "$*" &gt;&amp;2
  else
    "$@"
  fi
}

parse_args() {
  while [[ $# -gt 0 ]]; do
    case $1 in
      -h|--help)    usage; exit 0 ;;
      -n|--dry-run) dry_run=1; shift ;;
      -k|--keep)
        [[ $# -ge 2 ]] || { echo "ERROR: --keep can mot gia tri" &gt;&amp;2; exit 2; }
        keep=$2; shift 2 ;;
      --keep=*)     keep=&#36;{1#*=}; shift ;;
      --)           shift; break ;;
      -*)           echo "ERROR: tuy chon khong ro: $1" &gt;&amp;2; exit 2 ;;
      *)
        if [[ -z $src_dir ]]; then
          src_dir=$1; shift
        else
          echo "ERROR: thua tham so vi tri: $1" &gt;&amp;2; exit 2
        fi
        ;;
    esac
  done

  if [[ $# -gt 0 &amp;&amp; -z $src_dir ]]; then
    src_dir=$1; shift
  fi
  if [[ $# -gt 0 ]]; then
    echo "ERROR: thua tham so vi tri: $1" &gt;&amp;2; exit 2
  fi

  [[ -n $src_dir ]] || { usage &gt;&amp;2; exit 2; }

  # Kiem gia tri: keep la so nguyen 1..90
  [[ $keep =~ ^[0-9]+$ ]] || { echo "ERROR: --keep phai la so nguyen duong, nhan duoc: $keep" &gt;&amp;2; exit 2; }
  local keep_num=$((10#$keep))
  (( keep_num &gt;= 1 &amp;&amp; keep_num &lt;= 90 )) || { echo "ERROR: --keep phai trong khoang 1..90, nhan duoc: $keep" &gt;&amp;2; exit 2; }
  keep=$keep_num

  # Kiem duong dan an toan: tu choi / va ..
  case "$src_dir" in
    /|""|*../*|*/..|..)
      echo "ERROR: duong dan nguon khong an toan: $src_dir" &gt;&amp;2
      exit 2
      ;;
  esac
}

preflight() {
  command -v tar &gt;/dev/null 2&gt;&amp;1 || { echo "ERROR: thieu lenh tar" &gt;&amp;2; exit 1; }
  [[ -d "$src_dir" ]] || { echo "ERROR: thu muc nguon khong ton tai: $src_dir" &gt;&amp;2; exit 1; }
  [[ -r "$src_dir" ]] || { echo "ERROR: khong doc duoc thu muc nguon: $src_dir" &gt;&amp;2; exit 1; }
}

main() {
  parse_args "$@"
  preflight
  mkdir -p out
  run tar -czf "out/labflow-keep&#36;{keep}.tar.gz" -- "$src_dir"
  echo "BACKUP_READY keep=$keep src=$src_dir"
}

main "$@"</code></pre>

<p><strong>2. Task 4B — <code>scripts/lint-target-fixed.sh</code>:</strong> Fixes all six ShellCheck findings: <code>&#36;{tmpdir:?}/*</code> (SC2115), two-line <code>local out; out=$(...)</code> (SC2155), safe glob <code>./data/*.log</code> with <code>[[ -e "$f" ]] || continue</code> instead of <code>$(ls)</code> (SC2045/SC2035), checked <code>cd data || exit 1</code> (SC2164), and numeric <code>(( count &gt; 5 ))</code> instead of <code>[ $count &gt; 5 ]</code> (SC2071/SC2154).</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Loi giai cho Nhiem vu 4B — da sua toan bo canh bao/loi ShellCheck cua lint-target.sh
set -Eeuo pipefail

tmpdir="./tmp/build-cache"
mkdir -p "$tmpdir"
rm -rf "&#36;{tmpdir:?}/"*

fetch_meta() {
  local out
  out=$(cat data/app.log)
  printf '%s&#92;n' "$out"
}

count=0
for f in ./data/*.log; do
  [[ -e "$f" ]] || continue
  printf '%s&#92;n' "$f"
  count=$((count + 1))
done

if (( count &gt; 5 )); then
  echo "nhieu"
else
  echo "it (count=$count)"
fi

(
  cd data || exit 1
  printf 'in_data_files=%s&#92;n' "$(ls -1 app.log)"
)

fetch_meta | head -n 1</code></pre>

<p><strong>3. Task 5 — <code>scripts/deploy-broken.sh</code> (complete 9-block production script):</strong> Fixes all 6 bugs — <code>set -Eeuo pipefail</code>, separated <code>readonly</code>/<code>local</code> assignments (SC2155), <code>trap - ERR</code> + <code>trap cleanup EXIT</code>, <code>local IFS=' '</code> in <code>run()</code>, <code>info</code> (stderr) in <code>build_and_push()</code>, exit <code>2</code> on bad flags + <code>production</code>/<code>latest</code> guard, atomic <code>mktemp -d</code>, and idempotent <code>grep -qxF ... ||</code> audit logging.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Loi giai hoan chinh cho Nhiem vu 5 — Lab Chuong 7 (9 khoi production script)
# Chay tu thu muc goc cua lab:
#   PATH="$PWD/mock-bin:$PATH" bash scripts/deploy-broken.sh --dry-run --tag v2.3 staging

set -Eeuo pipefail
IFS=$'&#92;n&#92;t'

SCRIPT_DIR=$(cd "$(dirname "&#36;{BASH_SOURCE[0]}")" &amp;&amp; pwd); readonly SCRIPT_DIR
LAB_DIR=$(cd "$SCRIPT_DIR/.." &amp;&amp; pwd); readonly LAB_DIR
readonly SCRIPT_NAME=&#36;{0##*/}
readonly REGISTRY="ghcr.io/labflow"

env=""
tag="latest"
dry_run=0
tmpdir=""

log()  { printf '[%s] %s&#92;n' "$1" "&#36;{*:2}" &gt;&amp;2; }
info() { log INFO "$@"; }
warn() { log WARN "$@"; }
die()  { log ERROR "$@"; exit 1; }

cleanup() {
  local rc=$?
  trap - ERR
  [[ -n &#36;{tmpdir:-} ]] &amp;&amp; rm -rf "$tmpdir"
  (( rc != 0 )) &amp;&amp; warn "deploy hong voi ma thoat $rc"
  return "$rc"
}
trap cleanup EXIT
trap 'log ERROR "dong $LINENO: $BASH_COMMAND"' ERR

run() {
  if (( dry_run )); then
    local IFS=' '
    printf '[dry-run] %s&#92;n' "$*" &gt;&amp;2
  else
    "$@"
  fi
}

usage() {
  cat &lt;&lt;EOF
Cach dung: &#36;{SCRIPT_NAME} [tuy chon] &lt;staging|production&gt;

Tuy chon:
  -t, --tag TAG   tag anh can deploy (mac dinh: latest)
  -n, --dry-run   in ra lenh se chay, khong doi gi
  -h, --help      hien tro giup

Vi du:
  &#36;{SCRIPT_NAME} --dry-run --tag v2.3 staging
  &#36;{SCRIPT_NAME} --tag v2.3 production
EOF
}

parse_args() {
  while [[ $# -gt 0 ]]; do
    case $1 in
      -h|--help)    usage; exit 0 ;;
      -n|--dry-run) dry_run=1; shift ;;
      -t|--tag)     tag=&#36;{2:?--tag can mot gia tri}; shift 2 ;;
      --tag=*)      tag=&#36;{1#*=}; shift ;;
      --)           shift; break ;;
      -*)           log ERROR "tuy chon khong ro: $1"; exit 2 ;;
      *)            env=$1; shift ;;
    esac
  done

  [[ -n $env ]] || { usage &gt;&amp;2; exit 2; }
  case $env in
    staging|production|broken-host) ;;
    *) log ERROR "moi truong phai la staging hoac production, nhan duoc: $env"; exit 2 ;;
  esac
  [[ $tag =~ ^[a-zA-Z0-9._-]+$ ]] || { log ERROR "tag khong hop le: $tag"; exit 2; }
}

preflight() {
  local cmd
  for cmd in lf-builder lf-remote lf-http; do
    command -v "$cmd" &gt;/dev/null || die "can co $cmd nhung chua co tren PATH"
  done

  lf-builder info &gt;/dev/null 2&gt;&amp;1 || die "daemon lf-builder khong chay"
  [[ -r "$LAB_DIR/config/.env.$env" ]] || die "thieu hoac khong doc duoc config/.env.$env"

  if [[ $env == production &amp;&amp; $tag == latest ]]; then
    die "tu choi phat hanh 'latest' len production — hay truyen --tag tuong minh"
  fi
}

build_and_push() {
  local image="$REGISTRY/labflow-api:$tag"
  info "dang dung $image"
  run lf-builder build -t "$image" . &gt;/dev/null || return 1
  info "dang day $image"
  run lf-builder push "$image" &gt;/dev/null || return 1
  printf '%s&#92;n' "$image"
}

release() {
  local image=$1 host
  host=$(grep -m1 '^DEPLOY_HOST=' "$LAB_DIR/config/.env.$env" | cut -d= -f2)
  [[ -n $host ]] || die "chua dat DEPLOY_HOST trong config/.env.$env"

  info "dang phat hanh $image len $host"
  run lf-remote "$host" "pull $image &amp;&amp; up -d" &gt;/dev/null
}

smoke_test() {
  local url=$1 code
  info "dang kiem khoi $url"
  if (( dry_run )); then
    local IFS=' '
    printf '[dry-run] lf-http %s&#92;n' "$url" &gt;&amp;2
    return 0
  fi

  code=$(lf-http "$url" || echo 000)
  case $code in
    200|401) info "tuyen da song (HTTP $code)" ;;
    404)     die "tuyen tra ve 404 — ban dung cu hoac dung do" ;;
    000)     die "khong co hoi dap tu $url" ;;
    *)       die "HTTP $code bat thuong tu $url" ;;
  esac
}

ensure_audit_line() {
  local entry="deployed env=$env tag=$tag"
  grep -qxF "$entry" "$LAB_DIR/config/audit.log" &#92;
    || printf '%s&#92;n' "$entry" &gt;&gt; "$LAB_DIR/config/audit.log"
}

main() {
  parse_args "$@"
  preflight

  tmpdir=$(mktemp -d "&#36;{TMPDIR:-$LAB_DIR/tmp}/labflow-deploy.XXXXXX")
  printf 'image=%s&#92;n' "$tag" &gt; "$tmpdir/manifest.txt"

  local image
  image=$(build_and_push)
  release "$image"

  local health_url
  health_url=$(grep -m1 '^HEALTH_URL=' "$LAB_DIR/config/.env.$env" | cut -d= -f2)
  smoke_test "$health_url"

  if (( ! dry_run )); then
    ensure_audit_line
  fi

  info "da deploy $tag len $env"
}

main "$@"</code></pre>

<p>The acceptance output of this script is the last output block of Task 5.</p>
</details>

<h3>🚀 Extra challenge</h3>
<ol>
<li><strong>Pin the release commit SHA at start (preventing the 23/09/2026 <code>cuongthai.com</code> incident):</strong> Initialise a tiny local Git repo inside <code>~/lab-lnx-7</code>, capture <code>RELEASE_SHA=$(git rev-parse --short HEAD); readonly RELEASE_SHA</code> once inside <code>main()</code> before any build step, write it into both <code>$tmpdir/manifest.txt</code> and <code>config/audit.log</code>, and add a preflight check rejecting a dirty working tree (<code>[[ -z $(git status --porcelain) ]]</code>). <strong>Done when:</strong> Creating an uncommitted file causes <code>deploy-broken.sh</code> to abort in <code>preflight()</code> with exit <code>1</code>, committing allows deploy, and <code>shellcheck</code> still exits <code>0</code>.</li>
<li><strong>Write an automated negative-path test suite:</strong> Add a <code>scripts/test-smoke.sh</code> harness that tests 5 failure paths automatically: <code>LF_MOCK_BUILDER_DOWN=1</code> (preflight exit <code>1</code>), <code>LF_MOCK_BUILD_FAIL=1</code> (build failure triggers <code>trap ERR</code> and cleans <code>./tmp</code>), <code>LF_MOCK_HTTP=404</code> (smoke-test rejects stale build), <code>LF_MOCK_HTTP=000</code> (unreachable host), and <code>LF_MOCK_HTTP=401</code> (passes because auth-protected route is alive). <strong>Done when:</strong> All 5 cases print <code>OK</code> and <code>./tmp</code> has <code>0</code> leftover directories afterward.</li>
<li><strong>Poor-man's profiler via <code>PS4</code>:</strong> Set <code>PS4='+ $(date +%s) &#36;{BASH_SOURCE##*/}:&#36;{LINENO}:&#36;{FUNCNAME[0]:-main}: '</code> (use <code>date +%s.%N</code> on Linux or macOS 27), capture a trace with <code>PATH="$PWD/mock-bin:$PATH" PS4='…' bash -x scripts/deploy-broken.sh --dry-run --tag v2.3 staging 2&gt; out/trace-profile.log</code> (put your <code>PS4</code> in place of <code>…</code>), and verify that <code>stdout</code> stayed completely empty while every traced step in <code>out/trace-profile.log</code> carries a timestamp, filename, line number, and function name. <strong>Done when:</strong> <code>out/trace-profile.log</code> contains timestamped <code>deploy-broken.sh:</code> lines and <code>stdout</code> is 0 bytes.</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p>At a company (such as during your FPT Software OJT or maintaining <code>cuongthai.com</code>), Chapter 7 skills show up every week: writing CI/CD deploy wrappers, nightly database/object-storage backup cron scripts, idempotent bootstrap scripts, and triaging "works on my laptop, fails in GitHub Actions / cron at 3 AM" tickets.</p>
<ul>
<li><strong>Interview Q1: "We put <code>set -euo pipefail</code> at the top of our deploy script — why did it still report success when <code>cd</code> or a helper function failed?"</strong><br><strong>Model answer:</strong> <code>set -e</code> intentionally does not trigger inside conditional lists (<code>cd /missing &amp;&amp; git pull</code>), inside <code>if fn; then</code> (which disables <code>-e</code> for the entire function body), or when a command substitution is masked by a declaration built-in (<code>local x=$(cmd)</code> / <code>readonly x=$(cmd)</code>). Fix by writing one critical command per line (<code>cd ... || exit 1</code>), declaring and assigning on separate lines, and gating merges with <code>shellcheck</code>.</li>
<li><strong>Interview Q2: "Our script uses <code>trap ... ERR</code> inside <code>main()</code>, why doesn't it log anything when a command fails — and how do you guarantee temp files are deleted on Ctrl-C?"</strong><br><strong>Model answer:</strong> Functions do not inherit the <code>ERR</code> trap unless <code>set -E</code> (<code>errtrace</code>) is enabled; and inside <code>cleanup()</code> you must add <code>trap - ERR</code> so returning a non-zero exit code doesn't fire <code>ERR</code> a second time. For temp cleanup, create with atomic <code>mktemp -d</code> and immediately register <code>trap cleanup EXIT</code> (capturing <code>local rc=$?</code> on line 1 and guarding unset vars with <code>&#36;{tmpdir:-}</code>) — <code>EXIT</code> covers normal exit, <code>set -e</code>, <code>SIGINT</code>, and <code>SIGTERM</code> (everything except <code>SIGKILL</code>).</li>
<li><strong>Interview Q3: "A backup script works when I run it over SSH, but fails every night under cron — how do you diagnose it in 60 seconds?"</strong><br><strong>Model answer:</strong> Run it locally under <code>env -i PATH=/usr/bin:/bin bash -x ./script.sh</code> with a <code>file:line:func</code> <code>PS4</code>. Cron runs with a minimal <code>PATH</code> and no interactive profile, so tools in <code>/usr/local/bin</code> trigger exit <code>127</code> (<code>command not found</code>). Fix by setting an explicit <code>PATH</code> or absolute binary paths inside the script, and wrap the cron entry with <code>flock -n</code> so slow runs never pile up.</li>
</ul>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Strict mode (<code>set -Eeuo pipefail</code>)</span><span class="v">Fail fast on errors (<code>-e</code>), unset vars (<code>-u</code>), broken pipes (<code>pipefail</code>), and propagate <code>ERR</code> traps into functions (<code>-E</code>).</span></div>
<div class="kv"><span class="k">CRLF (<code>&#92;r&#92;n</code>)</span><span class="v">Windows line endings; the invisible <code>&#92;r</code> breaks Bash shebangs, <code>set -o pipefail</code>, and paths — prevent with <code>.gitattributes</code>.</span></div>
<div class="kv"><span class="k">Preflight &amp; <code>--dry-run</code></span><span class="v">Checking all inputs, tools, and files before modifying anything, plus a <code>run()</code> wrapper that prints exact commands without running them.</span></div>
<div class="kv"><span class="k"><code>trap EXIT</code> / <code>trap ERR</code></span><span class="v">Pseudo-signal hooks: <code>EXIT</code> runs cleanup on any exit except <code>SIGKILL</code>; <code>ERR</code> reports failing line and <code>$BASH_COMMAND</code> (needs <code>set -E</code> in functions).</span></div>
<div class="kv"><span class="k"><code>mktemp -d</code> &amp; CWE-377</span><span class="v">Atomically creates an unpredictable private (<code>700</code>) temp directory, preventing symlink overwrite attacks against <code>/tmp/script.$$</code>.</span></div>
<div class="kv"><span class="k">Idempotent &amp; <code>flock -n</code></span><span class="v">Idempotent steps make reruns harmless (<code>mkdir -p</code>, <code>grep -qxF ... ||</code>, <code>ln -sfn</code>); <code>flock -n</code> uses a kernel fd lock to stop overlapping runs.</span></div>
<div class="kv"><span class="k"><code>ShellCheck</code> &amp; <code>PS4</code></span><span class="v"><code>ShellCheck</code> statically catches quoting/<code>SC2155</code>/<code>SC2164</code> bugs; <code>PS4</code> prefixes every <code>set -x</code> line with <code>file:line:func</code>.</span></div>
<div class="kv"><span class="k"><code>env -i</code></span><span class="v">Launches a script with an empty environment plus only the variables you name — the fastest way to reproduce cron failures locally.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Start every production script with <code>#!/usr/bin/env bash</code>, <code>set -Eeuo pipefail</code>, <code>IFS=$'&#92;n&#92;t'</code>, and <code>main "$@"</code> — and remember the three blind spots of <code>-e</code> (conditions/<code>&amp;&amp;</code>, pipes without <code>pipefail</code>, and <code>local</code>/<code>readonly x=$(...)</code>).</li>
<li>Enforce four front-door gates in order: parse flags (<code>getopts</code> or <code>while/case</code> + <code>--</code>) → validate values (exit <code>2</code>) → preflight runtime dependencies (exit <code>1</code>) → execute via <code>run()</code> (with <code>local IFS=' '</code> so <code>--dry-run</code> stays on one line).</li>
<li>Create temporary folders with portable <code>mktemp -d "&#36;{TMPDIR:-/tmp}/name.XXXXXX"</code>, register <code>trap cleanup EXIT</code> immediately (capturing <code>local rc=$?</code> and running <code>trap - ERR</code>), write idempotent steps, and guard Linux cron/deploy jobs with <code>flock -n 9</code>.</li>
<li>Debug in order — <code>shellcheck</code> → <code>bash -n</code> → <code>PS4 + bash -x</code> (gated by <code>DEBUG=1</code>, never around secrets) → <code>trap ERR</code> → <code>env -i</code> — keeping logs on <code>stderr</code> and clean return data on <code>stdout</code>.</li>
<li>Use Bash to orchestrate programs, not to assemble JSON with <code>printf</code> or do floating-point math — delegate data work to Python/Node and run the 7-item pre-commit checklist before committing.</li>
</ul>
<a class="link-card" href="https://www.gnu.org/software/bash/manual/bash.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">GNU Bash Reference Manual</span><span class="lc-sub">Authoritative specification for set -Eeuo pipefail, getopts, shift, trap EXIT/ERR, IFS, and PS4 trace variables.</span></span>
</a>
<a class="link-card" href="https://www.shellcheck.net/wiki/" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">ShellCheck Wiki — Every SC Rule Explained</span><span class="lc-sub">Detailed breakdown of SC2086, SC2115, SC2155, SC2164, SC2045, and SC2071 with broken examples and fixes.</span></span>
</a>
<a class="link-card" href="https://man7.org/linux/man-pages/dir_section_1.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Linux man-pages — Section 1 (User Commands)</span><span class="lc-sub">Official manuals for flock(1), mktemp(1), env(1), readlink(1), and sed(1) on Linux production servers.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Lab thực hành · Viết script cho production</span>
<h2>Gia cố script deploy và sao lưu LabFlow chạy an toàn lúc 3 giờ sáng</h2>
<p class="lead">Đưa toàn bộ kỹ năng Chương 7 vào một tình huống sự cố thật trên <strong>LabFlow v2.3</strong>: dựng bộ khung nghiêm ngặt (<code>set -Eeuo pipefail</code>) và tự tay đo ba điểm mù của <code>-e</code>, lỗi xuống dòng Windows CRLF cùng bẫy <code>cd</code> trong chuỗi <code>&amp;&amp;</code>; xây cửa trước CLI bốn chốt bằng <code>getopts</code>, vòng <code>while/case</code> cờ dài, tiền kiểm và <code>run() --dry-run</code>; đo cả sáu cách một script chết dưới <code>trap EXIT/INT/ERR</code> và <code>mktemp -d</code>; gỡ lỗi có hệ thống bằng <code>bash -n</code>, <code>ShellCheck</code> thật, <code>PS4 + bash -x</code>, ghi log phân mức và <code>env -i</code>; rồi tự chẩn đoán và sửa trọn 6 lỗi production trong một script deploy 9 khối trước khi chạy bảng kiểm 7 mục trước khi commit.</p>

<h3>🎬 Bối cảnh</h3>
<p>Nối tiếp phần xử lý dấu nháy và vòng lặp ở Lab 6 cho đồ án SWP391 <strong>LabFlow</strong> (Express + TypeScript + Next.js + Prisma + PostgreSQL + Redis chạy trên VPS Ubuntu 24.04), cuối tuần vừa rồi nhóm bắt đầu tự động hoá deploy và sao lưu lúc 3 giờ sáng cho bản <strong>LabFlow v2.3</strong>. Sáng thứ Hai, năm sự cố âm thầm ập tới cùng lúc trên staging:</p>
<blockquote><p>"Một bạn dùng Windows vừa sửa <code>scripts/sync-crlf.sh</code> — giờ Linux báo <code>set: pipefail^M: invalid option name</code>, mà kể cả khi xoá <code>&#92;r</code> xong thì lệnh <code>cd /srv/labflow-missing &amp;&amp; ...</code> hỏng vẫn in <code>Deploy xong</code> rồi thoát mã <code>0</code>! Trong khi đó, script backup chưa có cờ dài hay <code>--dry-run</code>, job chạy đêm cứ để sót thư mục tạm mỗi lần lỗi giữa chừng, bẫy <code>trap ERR</code> câm hoàn toàn trong <code>main()</code>, script báo cáo chạy tay thì xanh mà cron 3 giờ sáng báo <code>command not found</code>, còn script deploy 9 khối <code>scripts/deploy-broken.sh</code> đang trượt cả 7/7 phép kiểm nghiệm thu. Hãy gia cố lại toàn bộ và làm <code>verify-deploy.sh</code> đạt 7/7 trước giờ chốt bản tối nay."</p></blockquote>
<p>Thời lượng dự kiến: <strong>75–100 phút</strong>. Mọi nhiệm vụ chạy hoàn toàn an toàn trong thư mục sân tập riêng <code>~/lab-lnx-7</code> với bộ lệnh giả lập cục bộ (<code>mock-bin/lf-builder</code>, <code>lf-remote</code>, <code>lf-http</code>, <code>lf-dump</code>) — <strong>không dùng <code>sudo</code></strong>, không gọi <code>docker</code>/<code>ssh</code>/mạng thật, không đụng tới bất kỳ tệp nào ngoài thư mục lab.</p>
<p>Lab này luyện trọn vẹn cả 5 bài của Chương 7: <a href="/courses/linux-bash/learn?lessonSlug=lnx-7-1-khung-script">7.1 — Bộ khung: shebang, chế độ nghiêm ngặt, và những cái bẫy của nó</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-7-2-tham-so-kiem-tra">7.2 — Tham số, tuỳ chọn và kiểm tính hợp lệ</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-7-3-trap-don-dep">7.3 — trap, file tạm và khoá: dọn dẹp bất kể chuyện gì xảy ra</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-7-4-go-loi-script">7.4 — Gỡ lỗi một script mà không phải rắc echo khắp nơi</a>, và <a href="/courses/linux-bash/learn?lessonSlug=lnx-7-5-script-hoan-chinh">7.5 — Một script hoàn chỉnh, và khi nào bash là công cụ sai</a>.</p>

<div class="note-ct"><p><strong>Sự cố thật trên cuongthai.com đứng sau lab này:</strong> Mọi chốt an toàn của Chương 7 đều xuất phát từ những lần vỡ thật trên <strong>cuongthai.com</strong> (Cloudflare → nginx → Docker Compose trên VPS 6 GB RAM): (1) ngày <strong>03/07/2026</strong> và <strong>06/07/2026</strong>, hai quy trình deploy tự chạy khi push lên <code>main</code> đua nhau ⇒ feed trả lỗi 500 vì schema CSDL đi sau ảnh mới, container chết <code>Exited (137)</code> và sinh container mồ côi (cách sửa: bỏ deploy-khi-push, chỉ deploy bằng một script chạy tay theo trình tự cố định có khoá); (2) ngày <strong>02/07/2026</strong>, production chạy bản build cũ dựng dở không gắn route <code>/api/v1/gifs</code> ⇒ 404 (hệ quả là thêm chốt <code>smoke_test</code> chặn 404 ở cuối script deploy); (3) ngày <strong>18/08/2026</strong>, dựng nhầm Dockerfile làm API chết 502 khoảng bảy phút, và một lần deploy khác chết giữa chừng vì <code>no space left on device</code> khi đĩa tụt còn 1,8 GB (chứng minh tiền kiểm và bẫy dọn rác là bắt buộc); và (4) ngày <strong>19–20/08/2026</strong>, nhiều phiên cùng bấm phát hành làm tăng số phiên bản 11 lần trong 4,5 giờ và dựng chồng hai lượt lên cùng một bản — vì xếp hàng khác hẳn với chặn chạy chồng (<code>flock -n</code>). Xem thêm phía triển khai máy chủ ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-7-1-co-shell">Deploy lên VPS 7.1–7.5</a>, <a href="/courses/git/learn?lessonSlug=git-14-4-windows-crlf">Git &amp; GitHub 14.4 (Windows CRLF &amp; .gitattributes)</a>, và <a href="/courses/github-actions/learn?lessonSlug=ga-0-1-may-toi-chay-duoc">GitHub Actions 0.1</a>.</p></div>

<div class="callout ok"><p><strong>Năm liên tưởng đời thường để nhớ trọn Chương 7:</strong> (1) <strong><code>set -Eeuo pipefail</code></strong>: cầu dao tự ngắt điện ngay giây đầu chập mạch thay vì để cháy lan cả nhà — nhưng vẫn nhớ ba ổ cắm đấu ngoài cầu dao (điều kiện, chuỗi <code>&amp;&amp;</code>/<code>||</code>, và <code>local x=$(...)</code>). (2) <strong>Cửa trước bốn chốt (<code>phân tích → kiểm giá trị → tiền kiểm → chạy</code>)</strong>: bảng kiểm cất cánh của phi công trước khi nổ máy — thiếu nhiên liệu hay kẹt cánh tà thì dừng ngay trên đường băng, không chờ bay ra giữa biển. (3) <strong><code>trap cleanup EXIT</code></strong>: lời dặn "có chuyện gì cũng phải tắt bếp trước khi rời phòng" — dù nấu xong, mất điện hay chuông báo cháy. (4) <strong><code>flock -n</code></strong>: chốt cửa phòng họp có khoá tự nhả ngay khi người bên trong rời đi (dù bằng cách nào) — người tới sau thấy cửa khoá thì quay về thay vì xông vào làm chồng việc. (5) <strong><code>stdout</code> vs <code>stderr</code></strong>: cửa giao hàng (trả đúng dữ liệu sạch cho <code>$(...)</code> hứng) và loa báo tiến độ (log cho người đọc, tuyệt đối không dán lẫn lên kiện hàng).</p></div>

<div class="callout warn"><p><strong>Góc kẻ xấu / bảo mật:</strong> Ba lỗ hổng thật hay sinh ra từ script viết ẩu: (1) <strong>Tấn công liên kết tượng trưng vào file tạm đoán được (symlink attack — CWE-377)</strong> — tự ghép đường dẫn <code>/tmp/deploy.$$</code> cho phép người dùng cục bộ khác tạo sẵn symlink trỏ vào một file bạn có quyền ghi, khiến script của bạn tự tay ghi đè file đích của họ bằng quyền của bạn (luôn dùng <code>mktemp -d</code> nguyên tử quyền <code>700</code>). (2) <strong>Lộ bí mật qua <code>set -x</code></strong> — vệt lần vết in ra giá trị <em>sau khai triển</em> trên <code>stderr</code>, đưa thẳng token và chuỗi kết nối DB dạng chữ thường vào journal của systemd, log CI hay email cron (luôn bọc sau chốt <code>&#36;{DEBUG:-0}</code> và tắt quanh đoạn xử lý mật khẩu). (3) <strong>Vượt chốt đường dẫn &amp; nhãn trôi <code>latest</code></strong> — cho phép đẩy <code>latest</code> lên production làm mất khả năng tái lập/quay lui, còn bỏ qua kiểm tra <code>/</code> hay <code>..</code> biến một script dọn dẹp/sao lưu thành công cụ phá dữ liệu.</p></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Nhiệm vụ 1</span><span class="lz-t">Bộ khung &amp; CRLF (7.1)</span><span class="lz-d">Đo <code>set -u</code>, <code>pipefail</code>, 3 điểm mù <code>-e</code>, CRLF Windows, <code>cd</code> trong <code>&amp;&amp;</code> và <code>readlink -f</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 2</span><span class="lz-t">Cửa trước CLI (7.2)</span><span class="lz-d">Đo <code>"$@"</code> vs <code>$@</code>, thực hành <code>getopts</code>, và hoàn thiện <code>backup-cli-todo.sh</code> đủ 4 chốt &amp; <code>--dry-run</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 3</span><span class="lz-t">Trap &amp; chạy lại (7.3)</span><span class="lz-d">Đo 6 cách script chết, quyền <code>mktemp</code> 700, <code>trap INT</code> quên <code>exit</code>, <code>set -E</code> cho <code>ERR</code> và idempotent.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 4</span><span class="lz-t">Thang gỡ lỗi (7.4)</span><span class="lz-d">Chạy <code>bash -n</code>, <code>ShellCheck</code> thật, <code>PS4 + bash -x</code>, chứng minh lộ bí mật, log phân mức và <code>env -i</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 5</span><span class="lz-t">Sửa deploy 9 khối (7.5)</span><span class="lz-d">Chẩn đoán &amp; sửa 6 lỗi thật (2 <code>TODO</code>, 4 ẩn) trong <code>deploy-broken.sh</code> tới khi <code>verify-deploy.sh</code> đạt 7/7.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 6</span><span class="lz-t">Giới hạn &amp; bảng kiểm (7.5)</span><span class="lz-d">Chứng minh JSON/số thập phân nên giao Python, rồi chạy bảng kiểm 7 mục gồm 4 tên tệp hiểm ác.</span></div>
</div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Bậc 1 · ShellCheck</span><span class="lz-v">Công cụ soi mã tĩnh (linter) — bắt biến thiếu nháy (<code>SC2086</code>/<code>SC2115</code>), che mã thoát (<code>SC2155</code>), duyệt <code>ls</code> (<code>SC2045</code>), <code>cd</code> trần (<code>SC2164</code>) trong 1 giây không tác dụng phụ.</span></div>
<div class="lz-layer"><span class="lz-k">Bậc 2 · bash -n</span><span class="lz-v">Chỉ kiểm cú pháp (syntax check) — bắt thiếu <code>fi</code>/<code>done</code>/nháy (<code>unexpected end of file</code>) TRƯỚC KHI chạy bất cứ lệnh nào.</span></div>
<div class="lz-layer"><span class="lz-k">Bậc 3 · PS4 + bash -x</span><span class="lz-v">In mọi lệnh SAU KHI khai triển ra <code>stderr</code> kèm <code>file:dòng:hàm</code> — biến lỗi "tưởng biến có giá trị X" thành hiện nguyên hình.</span></div>
<div class="lz-layer"><span class="lz-k">Bậc 4 · set -E + trap ERR</span><span class="lz-v">Biến vụ chết im lặng dưới <code>set -e</code> trong <code>main()</code> thành báo cáo rõ <code>dòng + lệnh</code> (nhớ <code>trap - ERR</code> đầu <code>cleanup</code>!).</span></div>
<div class="lz-layer"><span class="lz-k">Bậc 5 · env -i</span><span class="lz-v">Chạy trong môi trường rỗng + <code>PATH=/usr/bin:/bin</code> — tái hiện lỗi "chạy tay được, cron hỏng" trong 1 giây.</span></div>
<div class="lz-layer"><span class="lz-k">Cuối cùng · echo</span><span class="lz-v">Chỉ dùng sau bậc 1–5; rắc <code>echo</code> rất dễ quên xoá và làm bẩn <code>stdout</code>.</span></div>
</div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<p>Hoàn thành lab này, bạn làm được năm việc cốt lõi sau:</p>
<ul>
<li>Tôi viết được phần đầu chuẩn production (<code>#!/usr/bin/env bash</code>, <code>set -Eeuo pipefail</code>, <code>IFS=$'&#92;n&#92;t'</code>, <code>main "$@"</code>), đoán đúng mọi ca mà <code>-e</code> KHÔNG dừng, chẩn đoán và xử lý dứt điểm CRLF từ Windows, và tìm đúng thư mục thật của script qua symlink bằng <code>readlink -f</code>.</li>
<li>Tôi dựng được cửa trước CLI an toàn bằng <code>getopts</code> (cờ ngắn) hoặc vòng <code>while/case</code> (cờ dài + <code>--</code>), giữ đúng thứ tự 4 chốt (phân tích → kiểm giá trị → tiền kiểm → <code>run()</code>), tách rõ mã thoát <code>2</code> (gọi sai) với <code>1</code> (chạy hỏng) và hỗ trợ <code>--dry-run</code> trung thực.</li>
<li>Tôi đảm bảo dọn dẹp qua mọi kiểu thoát trừ <code>SIGKILL</code> bằng <code>mktemp -d</code> + <code>trap cleanup EXIT</code>, bật <code>set -E</code> để <code>trap ERR</code> nổ được trong hàm (và <code>trap - ERR</code> trong <code>cleanup</code>), viết thao tác bền vững khi chạy lại (idempotent — chạy lại không hỏng), và biết khoá chống chạy chồng bằng <code>flock -n</code> trên Linux.</li>
<li>Tôi gỡ lỗi một script hỏng không cần rắc <code>echo</code> nhờ thang 5 bậc (<code>shellcheck</code> → <code>bash -n</code> → <code>PS4 + bash -x</code> → <code>trap ERR</code> → <code>env -i</code>), không để lộ bí mật vào vệt trace, và tách rạch ròi log phân mức trên <code>stderr</code> khỏi dữ liệu trả về trên <code>stdout</code>.</li>
<li>Tôi nhận biết được khi nào nên thôi dùng Bash (dựng JSON, tính số thập phân, dữ liệu lồng sâu) để giao phần tính toán sang Python mà vẫn giữ Bash làm lớp điều phối gọn sạch.</li>
</ul>
<div class="callout ok"><p><strong>Tiêu chí đạt chung của cả lab:</strong></p>
<ul>
<li><strong>Nhiệm vụ 1:</strong> Tái hiện được <code>PREFX: unbound variable</code>, <code>false | cat</code> có/không có <code>pipefail</code>, cả 3 điểm mù của <code>-e</code>, lỗi <code>CRLF</code> + <code>cd</code> trong <code>&amp;&amp;</code> trả mã <code>0</code>, sửa <code>sync-safe.sh</code> thoát mã <code>1</code>, và thấy <code>naive_leaf=bin</code> so với <code>real_leaf=scripts</code> qua symlink <code>bin/labflow-locate</code>.</li>
<li><strong>Nhiệm vụ 2:</strong> Tái hiện được <code>$@</code> trần chẻ 3 tham số thành 5 từ, thử <code>getopts</code> gộp cờ + dừng ở <code>a.log -v</code>, và hoàn thiện <code>scripts/backup-cli-todo.sh</code> qua sạch <code>shellcheck</code> cùng đủ 8 ca kiểm CLI (mã thoát <code>0, 0, 2, 2, 2, 2, 1, 0</code> và tạo <code>out/labflow-keep7.tar.gz</code>).</li>
<li><strong>Nhiệm vụ 3:</strong> Đo được cả 6 kiểu chết (<code>0/1/1/130/143/137</code>, chỉ duy nhất <code>SIGKILL</code> để sót <code>leftovers=1</code>), xác nhận <code>mktemp -d</code> có quyền <code>drwx------</code>, chứng minh <code>trap INT</code> quên <code>exit</code> chạy tiếp (<code>rc=0</code>) so với <code>exit 130</code>, chứng minh <code>trap ERR</code> cần <code>set -E</code> trong <code>main()</code>, và xác nhận chạy 2 lần <code>profile_line_count=1</code> + khoá chặn bản thứ hai.</li>
<li><strong>Nhiệm vụ 4:</strong> Bắt được <code>line 8: unexpected end of file</code> bằng <code>bash -n</code>, sửa sạch cả 6 lỗi <code>ShellCheck</code> trên <code>lint-target.sh</code> tới <code>rc=0</code>, trace bằng <code>PS4</code> + <code>DEBUG=1</code>, thấy tận mắt <code>set -x</code> lộ <code>TOKEN</code>, chạy log phân mức ra <code>stderr</code> giữ sạch <code>stdout</code>, và tái hiện + sửa lỗi <code>PATH</code> của cron bằng <code>env -i</code> (<code>rc=127</code> → <code>0</code>).</li>
<li><strong>Nhiệm vụ 5 &amp; 6:</strong> Sửa trọn 6 lỗi trong <code>scripts/deploy-broken.sh</code> sao cho <code>bash scripts/verify-deploy.sh scripts/deploy-broken.sh</code> in <code>TONG KET: PASS=7 FAIL=0</code>, chứng minh <code>printf</code> JSON hỏng so với <code>python3</code> (<code>avg_ms: 42.75</code>), và đạt đủ 7 mục bảng kiểm trước khi commit gồm 4 tên tệp hiểm ác.</li>
</ul></div>

<h3>🧰 Chuẩn bị</h3>
<p><strong>Nền tảng:</strong> Mọi khối lệnh của sáu nhiệm vụ đã được chạy thật trên <strong>Ubuntu 26.04</strong> (<code>bash</code> 5.3, WSL2) và trên <strong>macOS</strong> (<code>/bin/bash</code> 3.2.57, công cụ BSD). Output in trong bài là của Ubuntu. Nhớ mấy chỗ hai hệ khác nhau:</p>
<ul>
<li><strong><code>/bin/bash</code> 3.2 (macOS) và 5.x (Ubuntu/WSL2):</strong> macOS vẫn kèm Bash 3.2 (2007), chưa có <code>local -</code> (Bash 4.4+), mảng liên kết <code>local -A</code> và <code>&#36;{level^^}</code>. Sáu nhiệm vụ chính tránh cả ba thứ đó nên chạy được ở cả hai hệ.</li>
<li><strong><code>sed -i</code>, <code>mktemp -t</code> và <code>df</code> (BSD vs GNU):</strong> Xoá <code>&#92;r</code> tại chỗ là <code>sed -i 's/&#92;r$//' f</code> trên GNU Linux và <code>sed -i '' 's/&#92;r$//' f</code> trên BSD macOS (hoặc dùng <code>tr -d '&#92;r' &lt; in &gt; out</code> chạy giống nhau ở mọi nơi). Cú pháp <code>mktemp</code> chạy được cả hai nơi là <code>mktemp -d "&#36;{TMPDIR:-/tmp}/labflow.XXXXXX"</code> (tránh khác biệt giữa <code>mktemp -t</code> của BSD và GNU). Xem đĩa trống trên Ubuntu dùng <code>df --output=avail -BG /</code>, còn trên macOS dùng <code>df -g /</code> hoặc dạng khả chuyển <code>df -P /</code>.</li>
<li><strong><code>flock</code> (🐧 chỉ Linux):</strong> macOS không có sẵn <code>flock</code>. Nhiệm vụ 3D dựng khoá bằng <code>mkdir</code> nguyên tử, chạy được ở mọi nơi; mục <strong>🐧 Chỉ Linux</strong> sau Nhiệm vụ 6 dùng <code>flock -n</code>. Công cụ viết test <code>bats</code> của Bài 7.4 không cần cho lab này (trên Ubuntu phải <code>sudo apt install bats</code>).</li>
<li><strong><code>shellcheck</code>:</strong> Ubuntu mới cài không có sẵn. Cài bằng <code>sudo apt install shellcheck</code> (macOS: <code>brew install shellcheck</code>). Không cài vẫn làm hết được lab: <code>verify-deploy.sh</code> tự chuyển sang phép kiểm đơn giản bằng <code>grep</code>, hoặc bạn dán script lên bản web shellcheck.net (đừng bao giờ dán script có mật khẩu thật).</li>
</ul>
<p>Output trong bài lấy từ lần chạy thật với lời giải tham khảo. Trên máy bạn, câu chữ của <code>file</code>, của thông báo lỗi Bash và của <code>shellcheck</code> có thể lệch đôi chút theo phiên bản; các mã thoát và con số nêu ở "Đạt khi" thì phải khớp (riêng <code>crlf_rc</code> trên macOS là <code>1</code>).</p>

<p><strong>1. Kiểm công cụ cần thiết trước khi bắt đầu.</strong> (Nếu dấu nhắc trên macOS kết thúc bằng <code>%</code>, hãy gõ <code>bash</code> trước để các lệnh tương tác chạy bằng Bash chứ không phải zsh.)</p>
<pre><code class="language-bash">command -v bash python3 file sed tr tar readlink mktemp env
bash --version | head -n 1
command -v shellcheck || echo "shellcheck: chua cai (van lam duoc lab)"</code></pre>

<p><strong>2. Dựng trọn bộ khởi đầu ngay trên máy bạn.</strong> Sao chép và chạy nguyên khối lệnh bên dưới — nó tạo thư mục <code>~/lab-lnx-7-setup</code> chứa đủ bốn tệp khởi đầu (<code>backup-cli-todo.sh</code>, <code>deploy-broken.sh</code>, <code>verify-deploy.sh</code>, <code>chuan-bi.sh</code>), dựng sân tập biệt lập <code>~/lab-lnx-7</code>, rồi đi vào đó. <strong>Cảnh báo:</strong> Chạy lại khối này sẽ <strong>XOÁ SẠCH</strong> bài bạn đang sửa trong <code>~/lab-lnx-7</code>; hãy sao lưu <code>~/lab-lnx-7/scripts/</code> trước nếu muốn giữ lại:</p>
<pre><code class="language-bash">mkdir -p ~/lab-lnx-7-setup &amp;&amp; cd ~/lab-lnx-7-setup

cat &gt; backup-cli-todo.sh &lt;&lt;'BACKUP_CLI_TODO_EOF'
#!/usr/bin/env bash
# Khung khoi dau cho Nhiem vu 2C &amp; 2D — Lab Chuong 7 (cua truoc CLI cho backup)
# Cach chay: bash scripts/backup-cli-todo.sh [tuy chon] &lt;thu-muc-nguon&gt;
#
# Yeu cau:
#   - TODO 1: Viet ham usage() (dung heredoc khai trien &#36;{SCRIPT_NAME} + it nhat 1 vi du)
#             va phan tich co dai/ngan bang while/case:
#               -h|--help         in usage va thoat 0
#               -n|--dry-run      bat che do chay thu
#               -k|--keep N       so ban giu lai (mac dinh 7); ho tro ca --keep=N
#               --                ket thuc phan co (de ten tep bat dau bang '-' van hop le)
#               -*                in loi kem ten co ra stderr va thoat ma 2
#               *                 nhan lam thu muc nguon (src_dir)
#   - TODO 2: Kiem gia tri dau vao:
#               - thieu src_dir -&gt; in usage ra stderr va thoat ma 2
#               - keep phai la so nguyen duong trong khoang 1..90; sai -&gt; bao loi goi ten --keep ra stderr va thoat ma 2
#               - tu choi duong dan nguy hiem (/, rong, hoac chua '..') -&gt; bao loi ra stderr va thoat ma 2
#   - TODO 3: Ham preflight():
#               - dung command -v kiem tar (thieu -&gt; thoat 1)
#               - kiem src_dir ton tai, la thu muc (-d) va doc duoc (-r); sai -&gt; thoat 1
#   - TODO 4: Ham boc run() dung "$@" (in "[dry-run] ..." ra stderr khi dry_run=1),
#             goi run tar -czf "out/labflow-keep&#36;{keep}.tar.gz" -- "$src_dir"
#             va in "BACKUP_READY keep=$keep src=$src_dir" ra stdout khi xong.

set -Eeuo pipefail
IFS=$'&#92;n&#92;t'

readonly SCRIPT_NAME=&#36;{0##*/}
dry_run=0
keep=7
src_dir=""

# TODO 1..4: viet usage(), run(), parse_args(), preflight() va main "$@" o day
echo "TODO ($SCRIPT_NAME): chua hoan thien cua truoc CLI (dry_run=$dry_run keep=$keep src=$src_dir)" &gt;&amp;2
exit 1
BACKUP_CLI_TODO_EOF

cat &gt; deploy-broken.sh &lt;&lt;'DEPLOY_BROKEN_EOF'
#!/usr/bin/env bash
# Script deploy production BI HONG (co y) cho Nhiem vu 5 — Lab Chuong 7
# Chay tu thu muc goc cua lab:
#   PATH="$PWD/mock-bin:$PATH" bash scripts/deploy-broken.sh --dry-run --tag v2.3 staging
#
# Co 6 loi that cua Chuong 7: 2 loi gan nhan TODO, 4 loi KHONG gan nhan!
# Hay dung: shellcheck, bash -n, PS4 + bash -x, va scripts/verify-deploy.sh de chan doan.

set -euo pipefail
IFS=$'&#92;n&#92;t'

readonly SCRIPT_DIR=$(cd "$(dirname "&#36;{BASH_SOURCE[0]}")" &amp;&amp; pwd)
readonly LAB_DIR=$(cd "$SCRIPT_DIR/.." &amp;&amp; pwd)
readonly SCRIPT_NAME=&#36;{0##*/}
readonly REGISTRY="ghcr.io/labflow"

env=""
tag="latest"
dry_run=0
tmpdir=""

log()  { printf '[%s] %s&#92;n' "$1" "&#36;{*:2}" &gt;&amp;2; }
info() { log INFO "$@"; }
warn() { log WARN "$@"; }
die()  { log ERROR "$@"; exit 1; }

cleanup() {
  local rc=$?
  [[ -n $tmpdir ]] &amp;&amp; rm -rf "$tmpdir"
  (( rc != 0 )) &amp;&amp; warn "deploy hong voi ma thoat $rc"
  return $rc
}
trap 'log ERROR "dong $LINENO: $BASH_COMMAND"' ERR

run() {
  if (( dry_run )); then
    printf '[dry-run] %s&#92;n' "$*" &gt;&amp;2
  else
    "$@"
  fi
}

usage() {
  cat &lt;&lt;EOF
Cach dung: &#36;{SCRIPT_NAME} [tuy chon] &lt;staging|production&gt;

Tuy chon:
  -t, --tag TAG   tag anh can deploy (mac dinh: latest)
  -n, --dry-run   in ra lenh se chay, khong doi gi
  -h, --help      hien tro giup

Vi du:
  &#36;{SCRIPT_NAME} --dry-run --tag v2.3 staging
  &#36;{SCRIPT_NAME} --tag v2.3 production
EOF
}

parse_args() {
  # TODO 1 (phan a): co la hien dang thoat sai ma (phai thoat ma 2 cho loi goi sai cach)
  while [[ $# -gt 0 ]]; do
    case $1 in
      -h|--help)    usage; exit 0 ;;
      -n|--dry-run) dry_run=1; shift ;;
      -t|--tag)     tag=&#36;{2:?--tag can mot gia tri}; shift 2 ;;
      --tag=*)      tag=&#36;{1#*=}; shift ;;
      --)           shift; break ;;
      -*)           die "tuy chon khong ro: $1" ;;
      *)            env=$1; shift ;;
    esac
  done

  [[ -n $env ]] || { usage &gt;&amp;2; exit 2; }
  case $env in
    staging|production|broken-host) ;;
    *) log ERROR "moi truong phai la staging hoac production, nhan duoc: $env"; exit 2 ;;
  esac
  [[ $tag =~ ^[a-zA-Z0-9._-]+$ ]] || { log ERROR "tag khong hop le: $tag"; exit 2; }
}

preflight() {
  local cmd
  for cmd in lf-builder lf-remote lf-http; do
    command -v "$cmd" &gt;/dev/null || die "can co $cmd nhung chua co tren PATH"
  done

  lf-builder info &gt;/dev/null 2&gt;&amp;1 || die "daemon lf-builder khong chay"
  [[ -r "$LAB_DIR/config/.env.$env" ]] || die "thieu hoac khong doc duoc config/.env.$env"

  # TODO 1 (phan b): hien dang cho phep deploy tag 'latest' len production!
}

build_and_push() {
  local image="$REGISTRY/labflow-api:$tag"
  echo "INFO: dang dung $image"
  run lf-builder build -t "$image" . &gt;/dev/null || return 1
  info "dang day $image"
  run lf-builder push "$image" &gt;/dev/null || return 1
  printf '%s&#92;n' "$image"
}

release() {
  local image=$1
  local host=$(grep -m1 '^DEPLOY_HOST=' "$LAB_DIR/config/.env.$env" | cut -d= -f2)
  [[ -n $host ]] || die "chua dat DEPLOY_HOST trong config/.env.$env"

  info "dang phat hanh $image len $host"
  run lf-remote "$host" "pull $image &amp;&amp; up -d" &gt;/dev/null
}

smoke_test() {
  local url=$1 code
  info "dang kiem khoi $url"
  if (( dry_run )); then
    local IFS=' '
    printf '[dry-run] lf-http %s&#92;n' "$url" &gt;&amp;2
    return 0
  fi

  code=$(lf-http "$url" || echo 000)
  case $code in
    200|401) info "tuyen da song (HTTP $code)" ;;
    404)     die "tuyen tra ve 404 — ban dung cu hoac dung do" ;;
    000)     die "khong co hoi dap tu $url" ;;
    *)       die "HTTP $code bat thuong tu $url" ;;
  esac
}

ensure_audit_line() {
  local entry="deployed env=$env tag=$tag"
  # TODO 2 (phan b): chay 2 lan dang bi nhan doi dong trong config/audit.log!
  printf '%s&#92;n' "$entry" &gt;&gt; "$LAB_DIR/config/audit.log"
}

main() {
  parse_args "$@"
  preflight

  # TODO 2 (phan a): dang tu dung duong dan tam theo $$ va chi don o cuoi ham
  tmpdir="$LAB_DIR/tmp/deploy.$$"
  mkdir -p "$tmpdir"
  printf 'image=%s&#92;n' "$tag" &gt; "$tmpdir/manifest.txt"

  local image
  image=$(build_and_push)
  release "$image"

  local health_url
  health_url=$(grep -m1 '^HEALTH_URL=' "$LAB_DIR/config/.env.$env" | cut -d= -f2)
  smoke_test "$health_url"

  if (( ! dry_run )); then
    ensure_audit_line
  fi

  rm -rf "$tmpdir"
  info "da deploy $tag len $env"
}

main "$@"
DEPLOY_BROKEN_EOF

cat &gt; verify-deploy.sh &lt;&lt;'VERIFY_DEPLOY_EOF'
#!/usr/bin/env bash
# Bo kiem tu dong 7 ca cho Nhiem vu 5 — Lab Chuong 7
# Chay tu thu muc goc cua lab:
#   bash scripts/verify-deploy.sh scripts/deploy-broken.sh

set -uo pipefail

TARGET="&#36;{1:-scripts/deploy-broken.sh}"
if [[ ! -f "$TARGET" ]]; then
  echo "LOI: khong tim thay script: $TARGET" &gt;&amp;2
  exit 2
fi

export PATH="$PWD/mock-bin:$PATH"
PASS=0
FAIL=0

ok()   { echo "CHECK $1: PASS ($2)"; PASS=$((PASS + 1)); }
fail() { echo "CHECK $1: FAIL ($2)"; FAIL=$((FAIL + 1)); }

echo "=== Kiem tra $TARGET ==="

# 1. ShellCheck sach (khong warning/error)
if command -v shellcheck &gt;/dev/null 2&gt;&amp;1; then
  sc_out=$(shellcheck -S warning "$TARGET" 2&gt;&amp;1)
  sc_rc=$?
  if [[ $sc_rc -eq 0 ]]; then
    ok "1 [shellcheck]" "0 warning/error"
  else
    sc_cnt=$(printf '%s&#92;n' "$sc_out" | grep -c '^In ' || true)
    fail "1 [shellcheck]" "con $sc_cnt vi tri warning/error"
  fi
else
  # May chua cai shellcheck: chi dem duoc loi SC2155 (khai bao gop voi $(...)) bang grep
  gop=$(grep -cE '^[[:space:]]*(readonly|local|export) [A-Za-z_]+=[$][(]' "$TARGET" || true)
  if [[ $gop -eq 0 ]]; then
    ok "1 [shellcheck]" "chua cai shellcheck, kiem thay the: 0 dong SC2155"
  else
    fail "1 [shellcheck]" "chua cai shellcheck, kiem thay the: con $gop dong SC2155"
  fi
fi

# 2. --dry-run giu nguyen moi lenh tren 1 dong (khong vo do IFS) + stdout sach (build_and_push khong ro ra stdout)
dry_err=$(bash "$TARGET" --dry-run --tag v2.3 staging 2&gt;&amp;1 &gt;/dev/null)
dry_rc=$?
if [[ $dry_rc -eq 0 ]] &#92;
  &amp;&amp; printf '%s&#92;n' "$dry_err" | grep -qF '[dry-run] lf-builder build -t ghcr.io/labflow/labflow-api:v2.3' &#92;
  &amp;&amp; printf '%s&#92;n' "$dry_err" | grep -qF 'dang phat hanh ghcr.io/labflow/labflow-api:v2.3 len staging.labflow.internal' &#92;
  &amp;&amp; ! printf '%s&#92;n' "$dry_err" | grep -qF 'INFO: dang dung'; then
  ok "2 [dry-run+stdout]" "moi lenh 1 dong, image sach"
else
  fail "2 [dry-run+stdout]" "rc=$dry_rc; lenh dry-run bi vo IFS hoac image bi dinh log stdout"
fi

# 3. Co la thoat dung ma 2
bad_rc=0
bash "$TARGET" --force staging &gt;/dev/null 2&gt;&amp;1 || bad_rc=$?
if [[ $bad_rc -eq 2 ]]; then
  ok "3 [unknown-flag]" "thoat dung ma 2"
else
  fail "3 [unknown-flag]" "ky vong ma 2, nhan ma $bad_rc"
fi

# 4. Chan tag 'latest' len production
prod_out=$(bash "$TARGET" production 2&gt;&amp;1)
prod_rc=$?
if [[ $prod_rc -ne 0 ]] &amp;&amp; printf '%s&#92;n' "$prod_out" | grep -qi 'latest'; then
  ok "4 [prod-latest-guard]" "tu choi latest len production (rc=$prod_rc)"
else
  fail "4 [prod-latest-guard]" "khong chan latest len production (rc=$prod_rc)"
fi

# 5. trap ERR no dung 1 lan khi thieu DEPLOY_HOST (co set -E va trap - ERR trong cleanup)
err_out=$(bash "$TARGET" --tag v2.3 broken-host 2&gt;&amp;1)
err_rc=$?
err_hits=$(printf '%s&#92;n' "$err_out" | grep -c '&#92;[ERROR&#92;] dong ' || true)
line1_hits=$(printf '%s&#92;n' "$err_out" | grep -c '&#92;[ERROR&#92;] dong 1:' || true)
if [[ $err_rc -ne 0 &amp;&amp; $err_hits -ge 1 &amp;&amp; $line1_hits -eq 0 ]]; then
  ok "5 [trap-ERR]" "bao dung dong loi ($err_hits dong), khong no lap dong 1"
else
  fail "5 [trap-ERR]" "rc=$err_rc err_hits=$err_hits line1_hits=$line1_hits"
fi

# 6. Khong ro ri thu muc tam trong ./tmp khi deploy that bai giua chung (smoke_test 404)
rm -rf ./tmp/* 2&gt;/dev/null || true
TMPDIR="$PWD/tmp" LF_MOCK_HTTP=404 bash "$TARGET" --tag v2.3 staging &gt;/dev/null 2&gt;&amp;1 || true
leftovers=$(find ./tmp -mindepth 1 -maxdepth 1 2&gt;/dev/null | wc -l | tr -d ' ')
if [[ "$leftovers" -eq 0 ]] &amp;&amp; ! grep -q 'deploy&#92;.&#92;$&#92;$' "$TARGET"; then
  ok "6 [mktemp+trap-EXIT]" "khong dung &#92;$&#92;$, 0 thu muc tam sot lai sau loi 404"
else
  fail "6 [mktemp+trap-EXIT]" "con $leftovers muc trong ./tmp hoac van dung duong dan &#92;$&#92;$"
fi

# 7. Idempotent: chay deploy 2 lan khong nhan doi dong trong config/audit.log
printf '# LabFlow deploy audit log&#92;n' &gt; config/audit.log
TMPDIR="$PWD/tmp" bash "$TARGET" --tag v2.3 staging &gt;/dev/null 2&gt;&amp;1
rc1=$?
TMPDIR="$PWD/tmp" bash "$TARGET" --tag v2.3 staging &gt;/dev/null 2&gt;&amp;1
rc2=$?
dup_cnt=$(grep -cFx 'deployed env=staging tag=v2.3' config/audit.log || true)
if [[ $rc1 -eq 0 &amp;&amp; $rc2 -eq 0 &amp;&amp; $dup_cnt -eq 1 ]]; then
  ok "7 [idempotent]" "chay 2 lan, dung 1 dong audit"
else
  fail "7 [idempotent]" "rc1=$rc1 rc2=$rc2 audit_count=$dup_cnt"
fi

echo "TONG KET: PASS=$PASS FAIL=$FAIL"
[[ $FAIL -eq 0 ]]
VERIFY_DEPLOY_EOF

cat &gt; chuan-bi.sh &lt;&lt;'CHUAN_BI_EOF'
#!/usr/bin/env bash
# Dung san tap RIENG cho Lab Chuong 7 (lnx-lab-7) — du an LabFlow v2.3
# Chay: bash chuan-bi.sh [thu-muc-dich]   (mac dinh: ./lab canh script)

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" &amp;&amp; pwd)"
LAB_DIR="&#36;{1:-$SCRIPT_DIR/lab}"

# Rao an toan: chi xoa thu muc ket thuc bang lab hoac lab-lnx-7
case "$LAB_DIR" in
  /|"$HOME"|"")
    echo "LOI: tu choi xoa thu muc nguy hiem: $LAB_DIR" &gt;&amp;2
    exit 1
    ;;
  */lab|*/lab-lnx-7|lab|lab-lnx-7) ;;
  *)
    echo "LOI: thu muc dich phai ket thuc bang lab hoac lab-lnx-7: $LAB_DIR" &gt;&amp;2
    exit 1
    ;;
esac

rm -rf "&#36;{LAB_DIR:?}"
mkdir -p &#92;
  "$LAB_DIR/bin" &#92;
  "$LAB_DIR/mock-bin" &#92;
  "$LAB_DIR/config" &#92;
  "$LAB_DIR/data/uploads" &#92;
  "$LAB_DIR/scripts" &#92;
  "$LAB_DIR/backups" &#92;
  "$LAB_DIR/tmp" &#92;
  "$LAB_DIR/out"

# 1. Cac cong cu gia lap an toan trong mock-bin/ (KHONG goi docker/ssh/mang that)
cat &gt; "$LAB_DIR/mock-bin/lf-builder" &lt;&lt;'EOF'
#!/usr/bin/env bash
set -euo pipefail
cmd="&#36;{1:-}"
shift || true
case "$cmd" in
  info)
    [[ "&#36;{LF_MOCK_BUILDER_DOWN:-0}" == "1" ]] &amp;&amp; exit 1
    echo "lf-builder-daemon: ready"
    ;;
  build)
    [[ "&#36;{LF_MOCK_BUILD_FAIL:-0}" == "1" ]] &amp;&amp; { echo "build failed" &gt;&amp;2; exit 1; }
    echo "BUILT $*"
    ;;
  push)
    echo "PUSHED $*"
    ;;
  *)
    echo "lf-builder: unknown subcommand: $cmd" &gt;&amp;2
    exit 2
    ;;
esac
EOF

cat &gt; "$LAB_DIR/mock-bin/lf-remote" &lt;&lt;'EOF'
#!/usr/bin/env bash
set -euo pipefail
host="&#36;{1:?missing host}"
shift
echo "REMOTE[$host] $*"
EOF

cat &gt; "$LAB_DIR/mock-bin/lf-http" &lt;&lt;'EOF'
#!/usr/bin/env bash
set -euo pipefail
# Tra ve ma HTTP gia lap qua bien LF_MOCK_HTTP (mac dinh 200)
printf '%s&#92;n' "&#36;{LF_MOCK_HTTP:-200}"
EOF

cat &gt; "$LAB_DIR/mock-bin/lf-dump" &lt;&lt;'EOF'
#!/usr/bin/env bash
set -euo pipefail
db="&#36;{1:-labflow}"
echo "-- LabFlow dump for $db (rows=42)"
EOF

chmod +x "$LAB_DIR/mock-bin/"*

# 2. Tep cau hinh .env va du lieu mau
cat &gt; "$LAB_DIR/config/.env.staging" &lt;&lt;'EOF'
DEPLOY_HOST=staging.labflow.internal
APP_PORT=4000
HEALTH_URL=https://staging.labflow.internal/api/health
EOF

cat &gt; "$LAB_DIR/config/.env.production" &lt;&lt;'EOF'
DEPLOY_HOST=vps.labflow.internal
APP_PORT=4000
HEALTH_URL=https://labflow.internal/api/health
EOF

cat &gt; "$LAB_DIR/config/.env.broken-host" &lt;&lt;'EOF'
APP_PORT=4000
HEALTH_URL=https://broken.labflow.internal/api/health
EOF

cat &gt; "$LAB_DIR/config/audit.log" &lt;&lt;'EOF'
# LabFlow deploy audit log
EOF

cat &gt; "$LAB_DIR/data/app.log" &lt;&lt;'EOF'
2026-12-07T03:00:01 [INFO] backup job started
2026-12-07T03:00:02 [INFO] connected to postgres
2026-12-07T03:00:04 [WARN] slow query 410ms
2026-12-07T03:00:05 [INFO] snapshot archived
EOF

cat &gt; "$LAB_DIR/data/latencies.txt" &lt;&lt;'EOF'
42.5
38.2
51.0
39.3
42.75
EOF

printf 'Fix "quote" bug &amp; retry&#92;nline two&#92;n' &gt; "$LAB_DIR/data/release-note.txt"

# Ten tep hiem ac cho bang kiem truoc khi commit (7.4 / 7.5)
touch "$LAB_DIR/data/uploads/bao cao 07.txt"
touch "$LAB_DIR/data/uploads/-rf"
touch "$LAB_DIR/data/uploads/*"
touch "$LAB_DIR/data/uploads/normal.log"

# 3. Script cho Nhiem vu 1C: CRLF tu Windows + cd hong trong chuoi &amp;&amp;
printf '#!/usr/bin/env bash&#92;r&#92;nset -euo pipefail&#92;r&#92;ncd /srv/labflow-missing &amp;&amp; echo "pulling code" &amp;&amp; echo "restarting api"&#92;r&#92;necho "Deploy xong"&#92;r&#92;n' &gt; "$LAB_DIR/scripts/sync-crlf.sh"
chmod +x "$LAB_DIR/scripts/sync-crlf.sh"

# 4. Script cho Nhiem vu 1D: so sanh cd+pwd voi readlink -f qua symlink
cat &gt; "$LAB_DIR/scripts/locate-me.sh" &lt;&lt;'EOF'
#!/usr/bin/env bash
set -euo pipefail
NAIVE_DIR=$(cd "$(dirname "&#36;{BASH_SOURCE[0]}")" &amp;&amp; pwd)
REAL_DIR=$(dirname "$(readlink -f "&#36;{BASH_SOURCE[0]}")")
echo "invoked=$0"
echo "naive_leaf=&#36;{NAIVE_DIR##*/}"
echo "real_leaf=&#36;{REAL_DIR##*/}"
EOF
chmod +x "$LAB_DIR/scripts/locate-me.sh"
ln -sfn ../scripts/locate-me.sh "$LAB_DIR/bin/labflow-locate"

# 5. Script cho Nhiem vu 4A: thieu fi de bash -n bao unexpected end of file
cat &gt; "$LAB_DIR/scripts/syntax-broken.sh" &lt;&lt;'EOF'
#!/usr/bin/env bash
set -euo pipefail
if [[ -n "&#36;{1:-}" ]]; then
  echo "env=$1"
for f in data/*.log; do
  echo "$f"
done
EOF
chmod +x "$LAB_DIR/scripts/syntax-broken.sh"

# 6. Script cho Nhiem vu 4B: 5 loi kinh dien cho ShellCheck
cat &gt; "$LAB_DIR/scripts/lint-target.sh" &lt;&lt;'EOF'
#!/usr/bin/env bash
tmpdir=./tmp/build-cache
rm -rf $tmpdir/*
fetch_meta() {
  local out=$(cat data/app.log)
  echo "$out"
}
for f in $(ls data/*.log); do
  echo "$f"
done
cd data
if [ $count &gt; 5 ]; then echo nhieu; fi
EOF
chmod +x "$LAB_DIR/scripts/lint-target.sh"

# 7. Script cho Nhiem vu 4E: chay tay duoc, env -i (mo phong cron) hong
cat &gt; "$LAB_DIR/scripts/cron-report.sh" &lt;&lt;'EOF'
#!/usr/bin/env bash
set -euo pipefail
echo "HOME=&#36;{HOME:-} PATH=$PATH"
lf-dump labflow
echo "REPORT_OK"
EOF
chmod +x "$LAB_DIR/scripts/cron-report.sh"

# 8. Chep cac tep khung khoi dau va script tu kiem vao scripts/
for f in backup-cli-todo.sh deploy-broken.sh verify-deploy.sh; do
  if [[ -f "$SCRIPT_DIR/$f" ]]; then
    cp "$SCRIPT_DIR/$f" "$LAB_DIR/scripts/$f"
    chmod +x "$LAB_DIR/scripts/$f"
  fi
done

echo "DA DUNG SAN TAP: $LAB_DIR"
CHUAN_BI_EOF

chmod +x backup-cli-todo.sh deploy-broken.sh verify-deploy.sh chuan-bi.sh
bash chuan-bi.sh ~/lab-lnx-7
cd ~/lab-lnx-7</code></pre>

<p><strong>Cây thư mục sân tập khởi đầu (<code>~/lab-lnx-7</code>):</strong></p>
<pre><code class="language-text">~/lab-lnx-7/
├── bin/
│   └── labflow-locate -&gt; ../scripts/locate-me.sh   # symlink cho Nhiệm vụ 1D
├── mock-bin/
│   ├── lf-builder, lf-remote, lf-http, lf-dump     # công cụ giả lập an toàn, không mạng
├── config/
│   ├── .env.staging, .env.production, .env.broken-host
│   └── audit.log
├── data/
│   ├── app.log, latencies.txt, release-note.txt
│   └── uploads/  ('bao cao 07.txt', '-rf', '*', 'normal.log')
├── scripts/
│   ├── sync-crlf.sh          # CRLF từ Windows + cd trong &amp;&amp; (Nhiệm vụ 1C)
│   ├── locate-me.sh          # cd+pwd vs readlink -f (Nhiệm vụ 1D)
│   ├── backup-cli-todo.sh    # khung có TODO cho Nhiệm vụ 2C/2D
│   ├── syntax-broken.sh      # thiếu fi cho bash -n (Nhiệm vụ 4A)
│   ├── lint-target.sh        # 6 lỗi ShellCheck kinh điển (Nhiệm vụ 4B)
│   ├── cron-report.sh        # lỗi PATH dưới env -i (Nhiệm vụ 4E)
│   ├── deploy-broken.sh      # 6 lỗi production: 2 TODO + 4 ẩn (Nhiệm vụ 5)
│   └── verify-deploy.sh      # bộ kiểm tự động 7 ca (Nhiệm vụ 5)
├── backups/  tmp/  out/</code></pre>

<h3>🛠 Các nhiệm vụ</h3>

<h4>Nhiệm vụ 1 — Chế độ nghiêm ngặt, điểm mù của <code>-e</code>, CRLF từ Windows, <code>cd</code> trong <code>&amp;&amp;</code> &amp; <code>readlink -f</code> (Bài 7.1)</h4>
<p><strong>Vì sao làm bước này:</strong> Một script âm thầm bỏ qua lỗi rồi thoát mã <code>0</code> nguy hiểm hơn nhiều so với một script dừng ngay và kêu to. Ở đây bạn tự đo mọi tình huống then chốt của <a href="/courses/linux-bash/learn?lessonSlug=lnx-7-1-khung-script">Bài 7.1</a>: vì sao <code>set -u</code> và <code>pipefail</code> chặn thảm hoạ gõ sai/ống hỏng, ba chỗ mà <code>set -e</code> chủ ý KHÔNG dừng (cộng bẫy <code>&amp;&amp;</code> ở dòng cuối hàm), vì sao tệp CRLF từ Windows làm vỡ ngay dòng 2, vì sao <code>cd /missing &amp;&amp; ...</code> vẫn in "Deploy xong" kèm mã <code>0</code>, và vì sao script gọi qua liên kết tượng trưng (symlink) cần <code>readlink -f</code>.</p>
<p><strong>Việc phải làm:</strong> Chạy lần lượt 1A–1D trong <code>~/lab-lnx-7</code>. Ở mục 1C, để ý rằng ngay cả sau khi gỡ <code>&#92;r</code> sang <code>out/sync-lf.sh</code> (tương đương <code>sed -i '' 's/&#92;r$//'</code> trên macOS BSD hoặc <code>sed -i 's/&#92;r$//'</code> trên GNU Linux — và chặn tái diễn lâu dài trong Git bằng dòng <code>*.sh text eol=lf</code> trong <code>.gitattributes</code>), script VẪN nói dối và thoát <code>0</code> cho tới khi bạn viết lại <code>cd ... || { ...; exit 1; }</code> và đặt mỗi bước trên một dòng riêng. Cũng nhớ quy ước đặt script của Bài 7.1: cấp quyền <code>chmod +x</code> rồi đặt vào <code>~/.local/bin/&lt;tên&gt;</code> (bỏ đuôi <code>.sh</code>) hoặc <code>/usr/local/bin/</code>.</p>
<pre><code class="language-bash"># 1A. Chung minh set -u va set -o pipefail
echo "=== 1A ==="
bash -c 'set -u; PREFIX=/srv/app; echo "$PREFX/data"'; echo "nounset_rc=$?"
bash -c 'set -e; false | cat; echo "CHAY_TIEP_KHONG_PIPEFAIL"'; echo "no_pipefail_rc=$?"
bash -c 'set -euo pipefail; false | cat; echo "KHONG_TOI_DAY"'; echo "with_pipefail_rc=$?"

# 1B. Ba diem mu cua set -e + bay &amp;&amp; cuoi ham + lenh duoc phep that bai
echo "=== 1B ==="
bash -c 'set -e; bad_fn() { local x=$(false); echo "local_che_loi: CHAY_TIEP"; }; bad_fn'
bash -c 'set -e; good_fn() { local x; x=$(false); echo "KHONG_TOI_DAY"; }; good_fn'; echo "two_line_local_rc=$?"
bash -c 'set -e; f() { false; echo "trong_if_e_bi_tat: CHAY_TIEP"; }; if f; then echo "if_branch"; fi'
bash -c 'set -e; g() { [[ -n "" ]] &amp;&amp; echo "x"; }; g; echo "KHONG_TOI_DAY"'; echo "end_and_in_func_rc=$?"
bash -c 'set -euo pipefail; err_cnt=$(grep -c ERROR data/app.log || true); echo "allowed_fail_err_cnt=$err_cnt"'

# 1C. Chan doan CRLF tu Windows, go &#92;r, thay bay cd trong &amp;&amp;, roi sua dut diem
echo "=== 1C ==="
file scripts/sync-crlf.sh
cat -vet scripts/sync-crlf.sh
bash scripts/sync-crlf.sh 2&gt;&amp;1 | cat -v; echo "crlf_rc=&#36;{PIPESTATUS[0]}"
tr -d '&#92;r' &lt; scripts/sync-crlf.sh &gt; out/sync-lf.sh
file out/sync-lf.sh
bash out/sync-lf.sh; echo "cd_in_and_chain_rc=$?"

cat &gt; out/sync-safe.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
set -Eeuo pipefail
cd /srv/labflow-missing || { echo "ERROR: khong vao duoc /srv/labflow-missing" &gt;&amp;2; exit 1; }
echo "pulling code"
echo "restarting api"
echo "Deploy xong"
EOF
bash out/sync-safe.sh; echo "sync_safe_rc=$?"

# 1D. Tim thu muc that cua script qua symlink
echo "=== 1D ==="
bash scripts/locate-me.sh
bash bin/labflow-locate</code></pre>
<p><strong>Output mong đợi</strong> (chạy thật trên Ubuntu 26.04):</p>
<div class="out">=== 1A ===
bash: line 1: PREFX: unbound variable
nounset_rc=127
CHAY_TIEP_KHONG_PIPEFAIL
no_pipefail_rc=0
with_pipefail_rc=1
=== 1B ===
local_che_loi: CHAY_TIEP
two_line_local_rc=1
trong_if_e_bi_tat: CHAY_TIEP
if_branch
end_and_in_func_rc=1
allowed_fail_err_cnt=0
=== 1C ===
scripts/sync-crlf.sh: Bourne-Again shell script, ASCII text executable, with CRLF line terminators
#!/usr/bin/env bash^M$
set -euo pipefail^M$
cd /srv/labflow-missing &amp;&amp; echo "pulling code" &amp;&amp; echo "restarting api"^M$
echo "Deploy xong"^M$
scripts/sync-crlf.sh: line 2: set: pipefail^M: invalid option name
crlf_rc=2
out/sync-lf.sh: Bourne-Again shell script, ASCII text executable
out/sync-lf.sh: line 3: cd: /srv/labflow-missing: No such file or directory
Deploy xong
cd_in_and_chain_rc=0
out/sync-safe.sh: line 3: cd: /srv/labflow-missing: No such file or directory
ERROR: khong vao duoc /srv/labflow-missing
sync_safe_rc=1
=== 1D ===
invoked=scripts/locate-me.sh
naive_leaf=scripts
real_leaf=scripts
invoked=bin/labflow-locate
naive_leaf=bin
real_leaf=scripts</div>
<p><strong>Đạt khi:</strong> <code>PREFX: unbound variable</code> dừng ngay với <code>nounset_rc=127</code> (mã của <code>bash -c</code>; cùng lỗi đó nằm trong một tệp script thì mã là <code>1</code>); <code>with_pipefail_rc=1</code> trong khi <code>no_pipefail_rc=0</code>; <code>local_che_loi</code> chạy tiếp còn <code>two_line_local_rc=1</code>; <code>allowed_fail_err_cnt=0</code>; <code>cat -vet scripts/sync-crlf.sh</code> hiện rõ <code>^M$</code>; <code>out/sync-lf.sh</code> in <code>Deploy xong</code> với <code>cd_in_and_chain_rc=0</code> còn <code>out/sync-safe.sh</code> dừng với <code>sync_safe_rc=1</code>; và <code>bin/labflow-locate</code> in <code>naive_leaf=bin</code> so với <code>real_leaf=scripts</code>.</p>

<h4>Nhiệm vụ 2 — Cửa trước CLI: <code>"$@"</code>, <code>getopts</code>, cờ dài, tiền kiểm và <code>--dry-run</code> (Bài 7.2)</h4>
<p><strong>Vì sao làm bước này:</strong> Như <a href="/courses/linux-bash/learn?lessonSlug=lnx-7-2-tham-so-kiem-tra">Bài 7.2</a> nhấn mạnh, script production phải kiểm hết ở cửa trước TRƯỚC KHI đụng tới dữ liệu: <strong>phân tích → kiểm giá trị → tiền kiểm → <code>run()</code></strong>. Bạn đo trước sự khác nhau giữa <code>"$@"</code> và <code>$@</code> trần cùng thói quen của <code>getopts</code> (đặc biệt là dừng ở tham số đầu không phải cờ), rồi hoàn thiện <code>TODO 1..4</code> trong <code>scripts/backup-cli-todo.sh</code> để nhận cờ dài (<code>--keep N</code>, <code>--keep=N</code>, <code>--dry-run</code>, <code>--help</code>, <code>--</code>), trả mã <code>2</code> cho mọi lỗi gọi sai và mã <code>1</code> khi thiếu tài nguyên lúc chạy, đồng thời bọc lệnh <code>tar</code> trong <code>run()</code>.</p>
<p><strong>Việc phải làm:</strong> Chạy 2A và 2B, sau đó sửa <code>scripts/backup-cli-todo.sh</code> để cài đủ <code>TODO 1..4</code>, rồi chạy đủ 8 ca kiểm ở 2C &amp; 2D.</p>
<pre><code class="language-bash"># 2A. Do that "$@", "$*", $@ khong nhay va shift
echo "=== 2A ==="
cat &gt; out/pos-demo.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
set -euo pipefail
echo "argc=$# first=$1 second=$2"
printf 'quoted_at:   '; for a in "$@"; do printf '[%s] ' "$a"; done; echo
printf 'quoted_star: [%s]&#92;n' "$*"
printf 'unquoted_at: '; for a in $@; do printf '[%s] ' "$a"; done; echo
shift
echo "after_shift: first=$1 argc=$#"
EOF
bash out/pos-demo.sh staging "bao cao 07.txt" x

# 2B. Thu getopts: gop co, OPTARG, che do im lang (:), va dung o tham so thuong
echo "=== 2B ==="
cat &gt; out/getopts-demo.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
set -euo pipefail
verbose=0; output=""; force=0
while getopts ":vo:fh" opt; do
  case $opt in
    v) verbose=1 ;;
    o) output=$OPTARG ;;
    f) force=1 ;;
    h) echo "usage: getopts-demo.sh [-vf] [-o FILE] [args...]"; exit 0 ;;
    &#92;?) echo "tuy chon khong ro: -$OPTARG" &gt;&amp;2; exit 2 ;;
    :)  echo "tuy chon -$OPTARG can mot gia tri" &gt;&amp;2; exit 2 ;;
  esac
done
shift $((OPTIND - 1))
echo "OPTIND=$OPTIND verbose=$verbose output=&#36;{output:-none} force=$force"
echo "remaining ($#): $*"
EOF
bash out/getopts-demo.sh -vf -o result.txt a.log b.log
bash out/getopts-demo.sh a.log -v
bash out/getopts-demo.sh -z; echo "bad_opt_rc=$?"
bash out/getopts-demo.sh -o; echo "missing_val_rc=$?"</code></pre>
<p><strong>Output mong đợi</strong> (chạy thật trên Ubuntu 26.04):</p>
<div class="out">=== 2A ===
argc=3 first=staging second=bao cao 07.txt
quoted_at:   [staging] [bao cao 07.txt] [x] 
quoted_star: [staging bao cao 07.txt x]
unquoted_at: [staging] [bao] [cao] [07.txt] [x] 
after_shift: first=bao cao 07.txt argc=2
=== 2B ===
OPTIND=4 verbose=1 output=result.txt force=1
remaining (2): a.log b.log
OPTIND=1 verbose=0 output=none force=0
remaining (2): a.log -v
tuy chon khong ro: -z
bad_opt_rc=2
tuy chon -o can mot gia tri
missing_val_rc=2</div>
<p><strong>Dừng ở đây.</strong> Mở <code>scripts/backup-cli-todo.sh</code> và làm xong <code>TODO 1..4</code>. Máy có <code>shellcheck</code> thì chạy nó trên tệp này tới khi không còn cảnh báo. Xong mới chạy 8 ca kiểm:</p>
<pre><code class="language-bash"># 2C &amp; 2D. Sau khi hoan thien TODO 1..4 trong scripts/backup-cli-todo.sh, kiem du 8 ca:
echo "=== 2C &amp; 2D ==="
bash scripts/backup-cli-todo.sh --help | head -n 9
bash scripts/backup-cli-todo.sh --dry-run --keep 14 data/uploads; echo "case1_dry_long_rc=$?"
bash scripts/backup-cli-todo.sh -n --keep=3 -- data/uploads; echo "case2_dry_eq_endopts_rc=$?"
bash scripts/backup-cli-todo.sh --keep abc data/uploads; echo "case3_bad_keep_str_rc=$?"
bash scripts/backup-cli-todo.sh --keep 99 data/uploads; echo "case4_bad_keep_range_rc=$?"
bash scripts/backup-cli-todo.sh --force data/uploads; echo "case5_unknown_flag_rc=$?"
bash scripts/backup-cli-todo.sh -n /; echo "case6_unsafe_root_rc=$?"
bash scripts/backup-cli-todo.sh -n data/khong-ton-tai; echo "case7_missing_dir_rc=$?"
bash scripts/backup-cli-todo.sh -k 7 data/uploads; echo "case8_real_run_rc=$?"
ls -1 out/labflow-keep7.tar.gz</code></pre>
<p><strong>Output mong đợi của lời giải tham khảo</strong> (chạy thật trên Ubuntu 26.04). Câu chữ của bạn có thể khác. Phải khớp là 8 mã thoát và ca nào tạo ra tệp nén:</p>
<div class="out">=== 2C &amp; 2D ===
Cach dung: backup-cli-todo.sh [tuy chon] &lt;thu-muc-nguon&gt;

Tuy chon:
  -k, --keep N    so ban sao luu giu lai, 1..90 (mac dinh: 7)
  -n, --dry-run   in lenh se chay, khong tao tep nao
  -h, --help      hien tro giup nay

Vi du:
  backup-cli-todo.sh --dry-run --keep 14 data/uploads
[dry-run] tar -czf out/labflow-keep14.tar.gz -- data/uploads
BACKUP_READY keep=14 src=data/uploads
case1_dry_long_rc=0
[dry-run] tar -czf out/labflow-keep3.tar.gz -- data/uploads
BACKUP_READY keep=3 src=data/uploads
case2_dry_eq_endopts_rc=0
ERROR: --keep phai la so nguyen duong, nhan duoc: abc
case3_bad_keep_str_rc=2
ERROR: --keep phai trong khoang 1..90, nhan duoc: 99
case4_bad_keep_range_rc=2
ERROR: tuy chon khong ro: --force
case5_unknown_flag_rc=2
ERROR: duong dan nguon khong an toan: /
case6_unsafe_root_rc=2
ERROR: thu muc nguon khong ton tai: data/khong-ton-tai
case7_missing_dir_rc=1
BACKUP_READY keep=7 src=data/uploads
case8_real_run_rc=0
out/labflow-keep7.tar.gz</div>
<p><strong>Đạt khi:</strong> <code>unquoted_at</code> chẻ <code>"bao cao 07.txt"</code> thành 3 từ rời trong khi <code>quoted_at</code> giữ nguyên <code>[bao cao 07.txt]</code>; <code>getopts</code> trên <code>a.log -v</code> để sót <code>-v</code> trong <code>remaining (2): a.log -v</code>; bản <code>scripts/backup-cli-todo.sh</code> bạn hoàn thiện qua sạch <code>shellcheck</code>, <code>--help</code> có ít nhất một ví dụ khai triển đúng tên <code>backup-cli-todo.sh</code>, 8 ca trả đúng chuỗi mã thoát <code>0, 0, 2, 2, 2, 2, 1, 0</code>, và <code>out/labflow-keep7.tar.gz</code> chỉ xuất hiện ở ca 8 (không tạo khi chạy thử).</p>

<h4>Nhiệm vụ 3 — <code>trap EXIT/INT/ERR</code>, <code>mktemp</code>, <code>set -E</code>, 6 cách script chết và tính bền vững chạy lại (Bài 7.3)</h4>
<p><strong>Vì sao làm bước này:</strong> Dọn file tạm ở dòng cuối sẽ vỡ ngay khi dính <code>set -e</code> hoặc Ctrl-C. Bạn tái hiện trực tiếp toàn bộ phép đo của <a href="/courses/linux-bash/learn?lessonSlug=lnx-7-3-trap-don-dep">Bài 7.3</a>: đo 6 cách một script kết thúc (chứng minh chỉ <code>SIGKILL</code> vượt qua <code>trap EXIT</code> và để sót thư mục tạm), xác nhận <code>mktemp -d</code> tạo thư mục riêng tư quyền <code>700</code>, thấy tận mắt bẫy <code>trap INT</code> quên <code>exit 130</code> làm script chạy tiếp tới mã <code>0</code>, chứng minh <code>trap ERR</code> câm trong <code>main()</code> nếu thiếu <code>set -E</code>, và kiểm tính bền vững khi chạy lại (idempotent) bằng <code>mkdir -p</code> + <code>grep -qxF ... ||</code> + <code>ln -sfn</code>. Do macOS không có <code>flock</code>, mục 3D minh hoạ khoá loại trừ khả chuyển bằng <code>mkdir</code> nguyên tử (còn mục 🐧 Chỉ Linux bên dưới trình bày <code>flock -n 9</code>).</p>
<p><strong>Việc phải làm:</strong> Chạy 3A–3D trong <code>~/lab-lnx-7</code>. (Đoạn <code>python3</code> nhỏ dùng để gửi đúng tín hiệu <code>SIGINT</code>/<code>SIGTERM</code>/<code>SIGKILL</code> tới cả nhóm tiến trình như terminal thật, và <code>TMPDIR="$PWD/tmp"</code> giữ ngay cả thư mục sót của ca <code>SIGKILL</code> nằm gọn bên trong thư mục lab.)</p>
<pre><code class="language-bash"># 3A. Tao death-probe.sh (mktemp -d + trap cleanup EXIT ngay sau) va do 6 cach chet
echo "=== 3A ==="
cat &gt; out/death-probe.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
set -Eeuo pipefail
tmpdir=$(mktemp -d "&#36;{TMPDIR:-./tmp}/probe.XXXXXX")
cleanup() {
  local rc=$?
  echo "EXIT_TRAP_RAN rc=$rc" &gt;&amp;2
  rm -rf "&#36;{tmpdir:-}"
  return "$rc"
}
trap cleanup EXIT
case "&#36;{1:-}" in
  normal) echo "done_normal" ;;
  exit1)  exit 1 ;;
  sete)   false; echo "KHONG_TOI_DAY" ;;
  wait)   sleep 2 ;;
esac
EOF
rm -rf ./tmp/*
TMPDIR="$PWD/tmp" bash out/death-probe.sh normal; echo "normal_rc=$? leftovers=$(ls -A tmp | wc -l | tr -d ' ')"
TMPDIR="$PWD/tmp" bash out/death-probe.sh exit1; echo "exit1_rc=$? leftovers=$(ls -A tmp | wc -l | tr -d ' ')"
TMPDIR="$PWD/tmp" bash out/death-probe.sh sete; echo "sete_rc=$? leftovers=$(ls -A tmp | wc -l | tr -d ' ')"

# Gui tin hieu SIGINT (130), SIGTERM (143), SIGKILL (137) toi nhom tien trinh bang python3
for pair in "SIGINT:INT" "SIGTERM:TERM" "SIGKILL:KILL"; do
  lbl=&#36;{pair%%:*}; sig=&#36;{pair##*:}
  rm -rf ./tmp/*
  python3 - "$lbl" "$sig" "$PWD/tmp" &lt;&lt;'PY'
import os, signal, subprocess, sys, time
m = {"INT": signal.SIGINT, "TERM": signal.SIGTERM, "KILL": signal.SIGKILL}
p = subprocess.Popen(["bash", "out/death-probe.sh", "wait"],
    env=dict(os.environ, TMPDIR=sys.argv[3]),
    stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, start_new_session=True)
time.sleep(0.25); os.killpg(p.pid, m[sys.argv[2]])
out, _ = p.communicate(timeout=5)
rc = 128 + (-p.returncode) if p.returncode &lt; 0 else p.returncode
left = len([x for x in os.listdir(sys.argv[3]) if x.startswith("probe.")])
print(f"{sys.argv[1]:&lt;10s} rc={rc:&lt;3d} trap_ran={'yes' if 'EXIT_TRAP_RAN' in out else 'no':&lt;3s} leftovers={left}")
PY
  rm -rf ./tmp/*
done

# 3B. Kiem quyen mktemp -d (700) va bay trap INT quen exit so voi co exit 130
echo "=== 3B ==="
d=$(mktemp -d "&#36;{TMPDIR:-./tmp}/labflow.XXXXXX")
ls -ld "$d" | awk '{print "mktemp_perm=" substr($1,1,10)}'
rm -rf "$d"

cat &gt; out/int-no-exit.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
trap 'echo "INT_CAUGHT_NO_EXIT" &gt;&amp;2' INT
trap 'echo "EXIT_CLEANUP" &gt;&amp;2' EXIT
sleep 2
echo "AFTER_SLEEP_STILL_RUNNING"
EOF
cat &gt; out/int-with-exit.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
trap 'echo "INT_CAUGHT_EXIT_130" &gt;&amp;2; exit 130' INT
trap 'echo "EXIT_CLEANUP" &gt;&amp;2' EXIT
sleep 2
echo "AFTER_SLEEP_SHOULD_NOT_RUN"
EOF
for s in out/int-no-exit.sh out/int-with-exit.sh; do
  echo "-- $s"
  python3 - "$s" &lt;&lt;'PY'
import os, signal, subprocess, sys, time
p = subprocess.Popen(["bash", sys.argv[1]], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, start_new_session=True)
time.sleep(0.25); os.killpg(p.pid, signal.SIGINT)
out, _ = p.communicate(timeout=5)
rc = 128 + (-p.returncode) if p.returncode &lt; 0 else p.returncode
sys.stdout.write(out); print(f"exit_code={rc}")
PY
done

# 3C. Chung minh trap ERR cam trong main() khi thieu set -E, va no khi co set -E
echo "=== 3C ==="
cat &gt; out/err-demo.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
set -"&#36;{FLAGS:-e}"uo pipefail
trap 'echo "ERR_TRAP: line=$LINENO rc=$? cmd=$BASH_COMMAND" &gt;&amp;2' ERR
fail_step() { lf-builder info; }
main() {
  echo "start_main"
  LF_MOCK_BUILDER_DOWN=1 PATH="$PWD/mock-bin:$PATH" fail_step
}
main "$@"
EOF
FLAGS=e  bash out/err-demo.sh; echo "without_E_rc=$?"
FLAGS=Ee bash out/err-demo.sh; echo "with_E_rc=$?"

# 3D. Chay 2 lan ben vung (idempotent) + minh hoa khoa mkdir kha chuyen
echo "=== 3D ==="
cat &gt; out/setup-idempotent.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
set -Eeuo pipefail
mkdir -p out/app-data
touch out/profile-sample.rc
line='export PATH="/opt/labflow/bin:$PATH"'
grep -qxF "$line" out/profile-sample.rc || printf '%s&#92;n' "$line" &gt;&gt; out/profile-sample.rc
ln -sfn ../scripts/locate-me.sh out/current-tool
EOF
bash out/setup-idempotent.sh &amp;&amp; bash out/setup-idempotent.sh
echo "profile_line_count=$(grep -cFx 'export PATH="/opt/labflow/bin:$PATH"' out/profile-sample.rc)"
echo "symlink_target=$(readlink out/current-tool)"

cat &gt; out/portable-lock.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
set -Eeuo pipefail
LOCKDIR="./tmp/job.lockdir"
if ! mkdir "$LOCKDIR" 2&gt;/dev/null; then
  echo "LOCK_BUSY: da co ban khac chay" &gt;&amp;2
  exit 0
fi
trap 'rmdir "$LOCKDIR" 2&gt;/dev/null || true' EXIT
echo "LOCK_ACQUIRED"; sleep 0.4; echo "LOCK_DONE"
EOF
bash out/portable-lock.sh &amp; p1=$!; sleep 0.1; bash out/portable-lock.sh; wait "$p1"</code></pre>
<p><strong>Output mong đợi</strong> (chạy thật trên Ubuntu 26.04):</p>
<div class="out">=== 3A ===
done_normal
EXIT_TRAP_RAN rc=0
normal_rc=0 leftovers=0
EXIT_TRAP_RAN rc=1
exit1_rc=1 leftovers=0
EXIT_TRAP_RAN rc=1
sete_rc=1 leftovers=0
SIGINT     rc=130 trap_ran=yes leftovers=0
SIGTERM    rc=143 trap_ran=yes leftovers=0
SIGKILL    rc=137 trap_ran=no  leftovers=1
=== 3B ===
mktemp_perm=drwx------
-- out/int-no-exit.sh
INT_CAUGHT_NO_EXIT
AFTER_SLEEP_STILL_RUNNING
EXIT_CLEANUP
exit_code=0
-- out/int-with-exit.sh
INT_CAUGHT_EXIT_130
EXIT_CLEANUP
exit_code=130
=== 3C ===
start_main
without_E_rc=1
start_main
ERR_TRAP: line=4 rc=1 cmd=lf-builder info
with_E_rc=1
=== 3D ===
profile_line_count=1
symlink_target=../scripts/locate-me.sh
LOCK_ACQUIRED
LOCK_BUSY: da co ban khac chay
LOCK_DONE</div>
<p><strong>Đạt khi:</strong> Ở 3A, 5 ca <code>normal</code>/<code>exit1</code>/<code>set-e</code>/<code>SIGINT</code>(<code>130</code>)/<code>SIGTERM</code>(<code>143</code>) đều chạy bẫy <code>EXIT</code> và cho <code>leftovers=0</code>, chỉ duy nhất <code>SIGKILL</code>(<code>137</code>) cho <code>trap_ran=no leftovers=1</code>; <code>mktemp_perm=drwx------</code>; <code>int-no-exit.sh</code> in <code>AFTER_SLEEP_STILL_RUNNING</code> với <code>exit_code=0</code> còn <code>int-with-exit.sh</code> dừng ngay với <code>exit_code=130</code>; <code>FLAGS=e</code> không in dòng <code>ERR_TRAP</code> còn <code>FLAGS=Ee</code> gọi đúng <code>ERR_TRAP: line=4 rc=1 cmd=lf-builder info</code>; chạy <code>setup-idempotent.sh</code> hai lần cho <code>profile_line_count=1</code>; và bản <code>portable-lock.sh</code> chạy chồng thứ hai in <code>LOCK_BUSY</code> rồi thoát <code>0</code>.</p>

<h4>Nhiệm vụ 4 — Gỡ lỗi không rắc <code>echo</code>: <code>bash -n</code>, <code>ShellCheck</code>, <code>PS4 + bash -x</code>, log phân mức và <code>env -i</code> (Bài 7.4)</h4>
<p><strong>Vì sao làm bước này:</strong> Rắc <code>echo "toi day 1"</code> vừa chậm vừa dễ sót vào stdout production. Bạn leo đủ 5 bậc thang gỡ lỗi của <a href="/courses/linux-bash/learn?lessonSlug=lnx-7-4-go-loi-script">Bài 7.4</a>: bắt lỗi thiếu <code>fi</code> bằng <code>bash -n</code>, soi 6 lỗi kinh điển bằng <code>shellcheck -S warning</code> thật (SC2115, SC2155, SC2045, SC2164, SC2154, SC2071) rồi sửa sạch tới mã <code>0</code>, đọc vệt trace có <code>PS4</code> file:dòng:hàm cùng công tắc <code>DEBUG=1</code>, chứng kiến <code>set -x</code> làm lộ token dạng chữ thường, viết hàm log phân mức khả chuyển (<code>LOG_LEVEL=debug</code> vs <code>info</code>) giữ sạch <code>stdout</code>, và tái hiện + chữa lỗi "chạy tay được, cron hỏng" bằng <code>env -i</code>.</p>
<p><strong>Việc phải làm:</strong> Chạy 4A, chạy <code>shellcheck -S warning scripts/lint-target.sh</code>, viết bản đã sửa vào <code>scripts/lint-target-fixed.sh</code> tới khi <code>shellcheck scripts/lint-target-fixed.sh</code> im lặng và thoát <code>0</code>, rồi chạy 4C–4E.</p>
<pre><code class="language-bash"># 4A. Kiem cu phap khong can chay
echo "=== 4A ==="
bash -n scripts/syntax-broken.sh; echo "syntax_check_rc=$?"</code></pre>
<p><strong>Output mong đợi</strong> (chạy thật trên Ubuntu 26.04):</p>
<div class="out">=== 4A ===
scripts/syntax-broken.sh: line 8: syntax error: unexpected end of file from &#96;if' command on line 3
syntax_check_rc=2</div>
<p><strong>Mục 4B cần <code>shellcheck</code>.</strong> Ubuntu mới cài không có sẵn, cài bằng <code>sudo apt install shellcheck</code> (macOS: <code>brew install shellcheck</code>). Không cài được thì đọc output bên dưới rồi tự sửa tay sáu chỗ nó báo.</p>
<pre><code class="language-bash"># 4B. Chay ShellCheck tren scripts/lint-target.sh, sua sach canh bao vao scripts/lint-target-fixed.sh
shellcheck -S warning scripts/lint-target.sh; echo "shellcheck_broken_rc=$?"</code></pre>
<p><strong>Output mong đợi</strong> (chạy trên macOS với <code>shellcheck</code> 0.11.0; riêng lệnh này chưa chạy trên Ubuntu 26.04 vì cài nó cần <code>sudo</code>. Bản cũ hơn có thể khác chữ vài dòng):</p>
<div class="out">In scripts/lint-target.sh line 3:
rm -rf $tmpdir/*
       ^-------^ SC2115 (warning): Use "&#36;{var:?}" to ensure this never expands to /* .


In scripts/lint-target.sh line 5:
  local out=$(cat data/app.log)
        ^-^ SC2155 (warning): Declare and assign separately to avoid masking return values.


In scripts/lint-target.sh line 8:
for f in $(ls data/*.log); do
         ^--------------^ SC2045 (error): Iterating over ls output is fragile. Use globs.


In scripts/lint-target.sh line 11:
cd data
^-----^ SC2164 (warning): Use 'cd ... || exit' or 'cd ... || return' in case cd fails.

Did you mean:
cd data || exit


In scripts/lint-target.sh line 12:
if [ $count &gt; 5 ]; then echo nhieu; fi
     ^----^ SC2154 (warning): count is referenced but not assigned.
            ^-- SC2071 (error): &gt; is for string comparisons. Use -gt instead.

For more information:
  https://www.shellcheck.net/wiki/SC2045 -- Iterating over ls output is fragi...
  https://www.shellcheck.net/wiki/SC2071 -- &gt; is for string comparisons. Use ...
  https://www.shellcheck.net/wiki/SC2115 -- Use "&#36;{var:?}" to ensure this nev...
shellcheck_broken_rc=1</div>
<p><strong>Dừng ở đây.</strong> Viết bản đã sửa vào <code>scripts/lint-target-fixed.sh</code> rồi chạy thử:</p>
<pre><code class="language-bash">bash scripts/lint-target-fixed.sh; echo "lint_fixed_rc=$?"</code></pre>
<p><strong>Output mong đợi của lời giải tham khảo</strong> (chạy thật trên Ubuntu 26.04). Nếu đã cài <code>shellcheck</code>, lệnh <code>shellcheck scripts/lint-target-fixed.sh</code> cũng phải im lặng và trả mã <code>0</code>:</p>
<div class="out">./data/app.log
it (count=1)
in_data_files=app.log
2026-12-07T03:00:01 [INFO] backup job started
lint_fixed_rc=0</div>
<pre><code class="language-bash"># 4C. Lan vet voi PS4 co file:dong:ham, cong tac DEBUG=1, va bang chung set -x lo bi mat
echo "=== 4C ==="
cat &gt; out/trace-target.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
set -euo pipefail
[[ &#36;{DEBUG:-0} == 1 ]] &amp;&amp; set -x
check_env() {
  local env=$1
  local tag=&#36;{TAG:-latest}
  [[ -f "config/.env.$env" ]] || { echo "thieu config/.env.$env" &gt;&amp;2; return 1; }
  echo "ready env=$env tag=$tag"
}
check_env "$@"
EOF
PS4='+ &#36;{BASH_SOURCE##*/}:&#36;{LINENO}:&#36;{FUNCNAME[0]:-main}: ' bash -x out/trace-target.sh prod-missing; echo "trace_missing_rc=$?"
PS4='+ &#36;{BASH_SOURCE##*/}:&#36;{LINENO}:&#36;{FUNCNAME[0]:-main}: ' DEBUG=1 bash out/trace-target.sh staging
TOKEN="labflow-demo-secret-99" bash -xc 'printf "calling api (len=%d)&#92;n" "&#36;{#TOKEN}"; : "Authorization: Bearer $TOKEN"'

# 4D. Ghi log phan muc kha chuyen (log ra stderr, du lieu sach o stdout)
echo "=== 4D ==="
cat &gt; out/leveled-log.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
set -euo pipefail
readonly LOG_LEVEL=&#36;{LOG_LEVEL:-info}
_rank() { case $1 in debug) echo 0;; info) echo 1;; warn) echo 2;; error) echo 3;; *) echo 1;; esac; }
_log() {
  local level=$1; shift
  (( $(_rank "$level") &lt; $(_rank "$LOG_LEVEL") )) &amp;&amp; return 0
  local upper; upper=$(printf '%s' "$level" | tr '[:lower:]' '[:upper:]')
  printf '[%s] %s&#92;n' "$upper" "$*" &gt;&amp;2
}
debug() { _log debug "$@"; }; info() { _log info "$@"; }; warn() { _log warn "$@"; }
info "bat dau backup"; debug "su dung thu muc data/uploads"; warn "chua bat health-check"
printf 'DATA_PAYLOAD_OK&#92;n'
EOF
out_val=$(bash out/leveled-log.sh); echo "captured_stdout=$out_val"
LOG_LEVEL=debug bash out/leveled-log.sh &gt;/dev/null

# 4E. Tai hien 'chay tay duoc, cron hong' bang env -i, roi dat PATH tuong minh
echo "=== 4E ==="
PATH="$PWD/mock-bin:$PATH" bash scripts/cron-report.sh | grep -v '^HOME='
env -i PATH=/usr/bin:/bin bash scripts/cron-report.sh; echo "env_i_broken_rc=$?"
cat &gt; out/cron-report-fixed.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
set -Eeuo pipefail
SCRIPT_DIR=$(cd "$(dirname "&#36;{BASH_SOURCE[0]}")" &amp;&amp; pwd)
LAB_DIR=$(cd "$SCRIPT_DIR/.." &amp;&amp; pwd)
export PATH="$LAB_DIR/mock-bin:/usr/local/bin:/usr/bin:/bin"
lf-dump labflow
echo "REPORT_OK"
EOF
env -i PATH=/usr/bin:/bin bash out/cron-report-fixed.sh</code></pre>
<p><strong>Output mong đợi</strong> (chạy thật trên Ubuntu 26.04):</p>
<div class="out">=== 4C ===
+ trace-target.sh:2:main: set -euo pipefail
+ trace-target.sh:3:main: [[ 0 == 1 ]]
+ trace-target.sh:10:main: check_env prod-missing
+ trace-target.sh:5:check_env: local env=prod-missing
+ trace-target.sh:6:check_env: local tag=latest
+ trace-target.sh:7:check_env: [[ -f config/.env.prod-missing ]]
+ trace-target.sh:7:check_env: echo 'thieu config/.env.prod-missing'
thieu config/.env.prod-missing
+ trace-target.sh:7:check_env: return 1
trace_missing_rc=1
+ trace-target.sh:10:main: check_env staging
+ trace-target.sh:5:check_env: local env=staging
+ trace-target.sh:6:check_env: local tag=latest
+ trace-target.sh:7:check_env: [[ -f config/.env.staging ]]
+ trace-target.sh:8:check_env: echo 'ready env=staging tag=latest'
ready env=staging tag=latest
+ printf 'calling api (len=%d)&#92;n' 22
calling api (len=22)
+ : 'Authorization: Bearer labflow-demo-secret-99'
=== 4D ===
[INFO] bat dau backup
[WARN] chua bat health-check
captured_stdout=DATA_PAYLOAD_OK
[INFO] bat dau backup
[DEBUG] su dung thu muc data/uploads
[WARN] chua bat health-check
=== 4E ===
-- LabFlow dump for labflow (rows=42)
REPORT_OK
HOME= PATH=/usr/bin:/bin
scripts/cron-report.sh: line 4: lf-dump: command not found
env_i_broken_rc=127
-- LabFlow dump for labflow (rows=42)
REPORT_OK</div>
<p><strong>Đạt khi:</strong> <code>bash -n scripts/syntax-broken.sh</code> báo dòng 8 với <code>syntax_check_rc=2</code> (và bạn chỉ ra được chỗ thiếu <code>fi</code> ngay sau dòng 4); <code>shellcheck scripts/lint-target-fixed.sh</code> không in gì và thoát <code>0</code>; vệt <code>PS4</code> hiện rõ <code>trace-target.sh:7:check_env: return 1</code>; phép thử token in rõ <code>Bearer labflow-demo-secret-99</code>; <code>captured_stdout=DATA_PAYLOAD_OK</code> không lẫn dòng log nào trong khi <code>LOG_LEVEL=debug</code> in <code>[DEBUG]</code> ra <code>stderr</code>; và <code>env -i PATH=/usr/bin:/bin bash out/cron-report-fixed.sh</code> in <code>REPORT_OK</code> thay vì <code>command not found</code> (<code>127</code>).</p>

<h4>Nhiệm vụ 5 — Bắt lỗi tổng hợp: sửa trọn 6 lỗi thật trong script deploy 9 khối <code>scripts/deploy-broken.sh</code> (Bài 7.5)</h4>
<p><strong>Vì sao làm bước này:</strong> Đây là bài tập thực chiến gộp toàn bộ Chương 7, dựng theo mẫu script deploy 9 khối của <a href="/courses/linux-bash/learn?lessonSlug=lnx-7-5-script-hoan-chinh">Bài 7.5</a>. Tệp <code>scripts/deploy-broken.sh</code> mang đúng <strong>6 lỗi production có thật</strong>: chỉ <strong>2 lỗi được đánh dấu <code>TODO</code></strong>, còn <strong>4 lỗi hoàn toàn KHÔNG gắn nhãn</strong> để bạn tự dùng <code>shellcheck</code>, <code>verify-deploy.sh</code> và output lỗi chẩn đoán như lúc trực sự cố thật!</p>
<p><strong>Việc phải làm:</strong> Chạy <code>verify-deploy.sh</code> trước để thấy hiện trạng <code>PASS=0 FAIL=7</code>, đọc cảnh báo <code>shellcheck</code> và output <code>--dry-run</code> bị hỏng, rồi sửa dần <code>scripts/deploy-broken.sh</code> cho tới khi đạt 7/7. Hãy đọc mỗi dòng FAIL như một triệu chứng, đoán nguyên nhân, sửa một chỗ rồi chạy lại bộ kiểm. Bí quá 15 phút thì mở Gợi ý 2 để khoanh vùng.</p>
<pre><code class="language-bash"># Buoc 1: Chay bo kiem 7 ca TRUOC khi sua bat cu gi
bash scripts/verify-deploy.sh scripts/deploy-broken.sh</code></pre>
<p><strong>Output TRƯỚC khi sửa</strong> (chạy thật trên Ubuntu 26.04, máy chưa có <code>shellcheck</code>; có rồi thì CHECK 1 ghi <code>con 3 vi tri warning/error</code>):</p>
<div class="out">=== Kiem tra scripts/deploy-broken.sh ===
CHECK 1 [shellcheck]: FAIL (chua cai shellcheck, kiem thay the: con 3 dong SC2155)
CHECK 2 [dry-run+stdout]: FAIL (rc=0; lenh dry-run bi vo IFS hoac image bi dinh log stdout)
CHECK 3 [unknown-flag]: FAIL (ky vong ma 2, nhan ma 1)
CHECK 4 [prod-latest-guard]: FAIL (khong chan latest len production (rc=0))
CHECK 5 [trap-ERR]: FAIL (rc=1 err_hits=0 line1_hits=0)
CHECK 6 [mktemp+trap-EXIT]: FAIL (con 1 muc trong ./tmp hoac van dung duong dan $$)
CHECK 7 [idempotent]: FAIL (rc1=0 rc2=0 audit_count=2)
TONG KET: PASS=0 FAIL=7</div>
<pre><code class="language-bash"># Buoc 2: Soi canh bao ShellCheck va xem output --dry-run bi hong
if command -v shellcheck &gt;/dev/null; then shellcheck -S warning scripts/deploy-broken.sh; fi
PATH="$PWD/mock-bin:$PATH" bash scripts/deploy-broken.sh --dry-run --tag v2.3 staging</code></pre>
<div class="out">[dry-run] lf-builder
build
-t
ghcr.io/labflow/labflow-api:v2.3
.
[INFO] dang day ghcr.io/labflow/labflow-api:v2.3
[dry-run] lf-builder
push
ghcr.io/labflow/labflow-api:v2.3
[INFO] dang phat hanh INFO: dang dung ghcr.io/labflow/labflow-api:v2.3
ghcr.io/labflow/labflow-api:v2.3 len staging.labflow.internal
[dry-run] lf-remote
staging.labflow.internal
pull INFO: dang dung ghcr.io/labflow/labflow-api:v2.3
ghcr.io/labflow/labflow-api:v2.3 &amp;&amp; up -d
[INFO] dang kiem khoi https://staging.labflow.internal/api/health
[dry-run] lf-http https://staging.labflow.internal/api/health
[INFO] da deploy v2.3 len staging</div>
<p><strong>Dừng ở đây.</strong> Sửa <code>scripts/deploy-broken.sh</code> tới khi hết cả 6 lỗi (2 lỗi có <code>TODO</code>, 4 lỗi không gắn nhãn). Sửa xong lỗi nào chạy lại bộ kiểm lỗi đó, cuối cùng chạy bốn lệnh dưới:</p>
<pre><code class="language-bash">bash scripts/verify-deploy.sh scripts/deploy-broken.sh
PATH="$PWD/mock-bin:$PATH" bash scripts/deploy-broken.sh --dry-run --tag v2.3 staging
PATH="$PWD/mock-bin:$PATH" bash scripts/deploy-broken.sh --tag v2.3 broken-host; echo "broken_host_rc=$?"
PATH="$PWD/mock-bin:$PATH" bash scripts/deploy-broken.sh production; echo "prod_latest_rc=$?"</code></pre>
<p><strong>Output mong đợi của lời giải tham khảo</strong> (chạy thật trên Ubuntu 26.04). Số dòng sau chữ <code>dong</code> tuỳ tệp của bạn; 7 dòng PASS thì phải khớp:</p>
<div class="out">=== Kiem tra scripts/deploy-broken.sh ===
CHECK 1 [shellcheck]: PASS (chua cai shellcheck, kiem thay the: 0 dong SC2155)
CHECK 2 [dry-run+stdout]: PASS (moi lenh 1 dong, image sach)
CHECK 3 [unknown-flag]: PASS (thoat dung ma 2)
CHECK 4 [prod-latest-guard]: PASS (tu choi latest len production (rc=1))
CHECK 5 [trap-ERR]: PASS (bao dung dong loi (2 dong), khong no lap dong 1)
CHECK 6 [mktemp+trap-EXIT]: PASS (khong dung $$, 0 thu muc tam sot lai sau loi 404)
CHECK 7 [idempotent]: PASS (chay 2 lan, dung 1 dong audit)
TONG KET: PASS=7 FAIL=0
[INFO] dang dung ghcr.io/labflow/labflow-api:v2.3
[dry-run] lf-builder build -t ghcr.io/labflow/labflow-api:v2.3 .
[INFO] dang day ghcr.io/labflow/labflow-api:v2.3
[dry-run] lf-builder push ghcr.io/labflow/labflow-api:v2.3
[INFO] dang phat hanh ghcr.io/labflow/labflow-api:v2.3 len staging.labflow.internal
[dry-run] lf-remote staging.labflow.internal pull ghcr.io/labflow/labflow-api:v2.3 &amp;&amp; up -d
[INFO] dang kiem khoi https://staging.labflow.internal/api/health
[dry-run] lf-http https://staging.labflow.internal/api/health
[INFO] da deploy v2.3 len staging
[INFO] dang dung ghcr.io/labflow/labflow-api:v2.3
[INFO] dang day ghcr.io/labflow/labflow-api:v2.3
[ERROR] dong 104: cut -d= -f2
[ERROR] dong 104: host=$(grep -m1 '^DEPLOY_HOST=' "$LAB_DIR/config/.env.$env" | cut -d= -f2)
[WARN] deploy hong voi ma thoat 1
broken_host_rc=1
[ERROR] tu choi phat hanh 'latest' len production — hay truyen --tag tuong minh
[WARN] deploy hong voi ma thoat 1
prod_latest_rc=1</div>
<p><strong>Đạt khi:</strong> <code>bash scripts/verify-deploy.sh scripts/deploy-broken.sh</code> in <code>TONG KET: PASS=7 FAIL=0</code> và thoát mã <code>0</code>; <code>--dry-run</code> giữ mỗi lệnh trên một dòng duy nhất với tên ảnh sạch <code>ghcr.io/labflow/labflow-api:v2.3</code>; ca <code>broken-host</code> báo đúng dòng hỏng và không nổ lặp <code>dong 1</code>; còn chạy <code>production</code> thiếu <code>--tag</code> bị từ chối rõ ràng trước khi làm bất cứ việc gì.</p>

<h4>Nhiệm vụ 6 — Khi nào nên thôi dùng Bash &amp; bảng kiểm 7 mục trước khi commit (Bài 7.5)</h4>
<p><strong>Vì sao làm bước này:</strong> Người viết script có kinh nghiệm biết cả cách gia cố Bash LẪN lúc nào phải dừng dùng Bash. Như <a href="/courses/linux-bash/learn?lessonSlug=lnx-7-5-script-hoan-chinh">Bài 7.5</a> chỉ rõ, dựng JSON bằng <code>printf</code> là cờ đỏ và Bash không tính được trung bình số thập phân (<code>42.5</code>, <code>38.2</code>…). Điểm cân bằng đẹp nhất là giữ Bash làm lớp điều phối và gọi một đoạn <code>python3</code> nhỏ cho phần dữ liệu/số thực. Cuối cùng, bạn chạy trọn bảng kiểm 7 mục trước khi commit — kể cả thư mục chứa 4 tên tệp hiểm ác (<code>'bao cao 07.txt'</code>, <code>'-rf'</code>, <code>'*'</code>, <code>'normal.log'</code>).</p>
<p><strong>Việc phải làm:</strong> Chạy 6A và 6B trong <code>~/lab-lnx-7</code> trên chính script deploy bạn vừa sửa ở Nhiệm vụ 5.</p>
<pre><code class="language-bash"># 6A. Chung minh printf JSON vo khi gap nhay kep/xuong dong, roi chuyen JSON &amp; so thap phan sang python3
echo "=== 6A ==="
note=$(cat data/release-note.txt)
printf '{"note":"%s"}&#92;n' "$note" | python3 -m json.tool &gt;/dev/null 2&gt;&amp;1; echo "printf_json_valid_rc=$?"

good_json=$(python3 -c '
import json, sys
note = open(sys.argv[1], encoding="utf-8").read().strip()
nums = [float(x) for x in open(sys.argv[2], encoding="utf-8") if x.strip()]
print(json.dumps({"note": note, "count": len(nums),
  "avg_ms": round(sum(nums)/len(nums), 2), "max_ms": round(max(nums), 2)}, sort_keys=True))
' data/release-note.txt data/latencies.txt)
printf '%s&#92;n' "$good_json" | python3 -m json.tool &gt;/dev/null; echo "python_json_valid_rc=$?"
echo "manifest=$good_json"

# 6B. Chay bang kiem 7 muc truoc khi commit tren script deploy da sua
echo "=== 6B ==="
TARGET=scripts/deploy-broken.sh
if command -v shellcheck &gt;/dev/null; then shellcheck "$TARGET" &amp;&amp; echo "ITEM 1 [shellcheck]: OK"; else echo "ITEM 1 [shellcheck]: SKIP"; fi
bash -n "$TARGET" &amp;&amp; echo "ITEM 2 [bash -n]: OK"
bash "$TARGET" --help | grep -q 'Vi du:' &amp;&amp; echo "ITEM 3 [--help]: OK"
rc_empty=0; bash "$TARGET" &gt;/dev/null 2&gt;&amp;1 || rc_empty=$?
rc_flag=0;  bash "$TARGET" --nope staging &gt;/dev/null 2&gt;&amp;1 || rc_flag=$?
rc_dep=0;   env -i PATH=/usr/bin:/bin bash "$TARGET" --tag v2.3 staging &gt;/dev/null 2&gt;&amp;1 || rc_dep=$?
echo "ITEM 4 [bad-inputs]: empty_rc=$rc_empty flag_rc=$rc_flag missing_dep_rc=$rc_dep"
printf '# LabFlow deploy audit log&#92;n' &gt; config/audit.log
PATH="$PWD/mock-bin:$PATH" TMPDIR="$PWD/tmp" bash "$TARGET" --tag v2.3 staging &gt;/dev/null 2&gt;&amp;1
PATH="$PWD/mock-bin:$PATH" TMPDIR="$PWD/tmp" bash "$TARGET" --tag v2.3 staging &gt;/dev/null 2&gt;&amp;1
echo "ITEM 5 [idempotent]: audit_count=$(grep -cFx 'deployed env=staging tag=v2.3' config/audit.log)"
rm -rf ./tmp/* 2&gt;/dev/null || true
PATH="$PWD/mock-bin:$PATH" TMPDIR="$PWD/tmp" LF_MOCK_HTTP=404 bash "$TARGET" --tag v2.3 staging &gt;/dev/null 2&gt;&amp;1 || true
echo "ITEM 6 [cleanup]: tmp_leftovers=$(find ./tmp -mindepth 1 -maxdepth 1 2&gt;/dev/null | wc -l | tr -d ' ')"
bash scripts/backup-cli-todo.sh -k 5 data/uploads &gt;/dev/null
tar -tzf out/labflow-keep5.tar.gz | sort
echo "ITEM 7 [hostile-names]: packed=$(tar -tzf out/labflow-keep5.tar.gz | grep -vc '/$')"</code></pre>
<p><strong>Output mong đợi</strong> (chạy thật trên Ubuntu 26.04):</p>
<div class="out">=== 6A ===
printf_json_valid_rc=1
python_json_valid_rc=0
manifest={"avg_ms": 42.75, "count": 5, "max_ms": 51.0, "note": "Fix &#92;"quote&#92;" bug &amp; retry&#92;nline two"}
=== 6B ===
ITEM 1 [shellcheck]: SKIP
ITEM 2 [bash -n]: OK
ITEM 3 [--help]: OK
ITEM 4 [bad-inputs]: empty_rc=2 flag_rc=2 missing_dep_rc=1
ITEM 5 [idempotent]: audit_count=1
ITEM 6 [cleanup]: tmp_leftovers=0
data/uploads/
data/uploads/*
data/uploads/-rf
data/uploads/bao cao 07.txt
data/uploads/normal.log
ITEM 7 [hostile-names]: packed=4</div>
<p><strong>Đạt khi:</strong> <code>printf_json_valid_rc=1</code> (chứng minh <code>printf</code> dựng JSON sai khi gặp nháy kép/xuống dòng), <code>python_json_valid_rc=0</code> với <code>"avg_ms": 42.75</code> và <code>"max_ms": 51.0</code>, và đủ 7 mục bảng kiểm đều đạt (<code>ITEM 1..3: OK</code> (ITEM 1 ghi <code>SKIP</code> nếu máy chưa có <code>shellcheck</code>), <code>empty_rc=2 flag_rc=2 missing_dep_rc=1</code>, <code>audit_count=1</code>, <code>tmp_leftovers=0</code>, <code>packed=4</code>).</p>

<h4>🐧 Chỉ Linux — <code>flock -n</code>, <code>local -</code>, <code>local -A</code>, <code>sed</code> và <code>df</code> bản GNU</h4>
<p>Các lệnh này cần công cụ Linux hoặc Bash 4.4+, nên không chạy được với <code>/bin/bash</code> 3.2 của macOS. Chạy trong <code>~/lab-lnx-7</code>, không lệnh nào cần <code>sudo</code>:</p>
<pre><code class="language-bash"># 1. flock -n: ban thu hai bo qua thay vi chay chong
cat &gt; out/khoa.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
set -Eeuo pipefail
exec 9&gt; tmp/labflow-backup.lock
flock -n 9 || { echo "LOCK_BUSY: da co ban khac chay" &gt;&amp;2; exit 0; }
echo "LOCK_ACQUIRED"; sleep 1; echo "LOCK_DONE"
EOF
bash out/khoa.sh &amp; p1=$!; sleep 0.3; bash out/khoa.sh; wait "$p1"
bash out/khoa.sh    # khoa da duoc nha
# Trong crontab: flock -n TEP_KHOA LENH

# 2. local - : set -x tu tat khi ra khoi ham
debug_only_here() { local -; set -x; echo "traced inside function only"; }
debug_only_here
echo "no trace here"
show_port() { local -A port=([api]=4000 [web]=3000); echo "&#36;{1^^}=&#36;{port[$1]}"; }
show_port api

# 3. sed -i ban GNU khong can duoi; df --output=avail chi ban GNU co
cp scripts/sync-crlf.sh out/sync-sed.sh
sed -i 's/&#92;r$//' out/sync-sed.sh
file out/sync-sed.sh
echo "free_gb=$(df --output=avail -BG / | tail -1 | tr -dc '0-9')"</code></pre>
<p><strong>Output mong đợi</strong> (chạy thật trên Ubuntu 26.04; dung lượng trống là của ổ đĩa máy bạn):</p>
<div class="out">LOCK_ACQUIRED
LOCK_BUSY: da co ban khac chay
LOCK_DONE
LOCK_ACQUIRED
LOCK_DONE
+ echo 'traced inside function only'
traced inside function only
no trace here
API=4000
out/sync-sed.sh: Bourne-Again shell script, ASCII text executable
free_gb=951</div>
<p>Bản <code>khoa.sh</code> thứ hai bỏ cuộc ngay vì bản đầu còn giữ khoá; bản thứ ba lấy được khoá, vì nhân tự nhả khoá <code>flock</code> khi mọi tiến trình còn giữ mô tả tệp số 9 đã kết thúc, kể cả bị <code>kill -9</code>. Tiến trình con cũng giữ khoá: giết <code>khoa.sh</code> lúc <code>sleep</code> của nó còn chạy thì khoá vẫn bận tới khi <code>sleep</code> xong. Khoá <code>mkdir</code> ở Nhiệm vụ 3D không làm được vậy: sau <code>kill -9</code> thư mục khoá còn nguyên và mọi lần chạy sau đều bị từ chối.</p>
<p>Để đi sâu thêm về mảng liên kết Bash 4+/5, đồng thời và thiết kế CLI chuyên nghiệp, bạn sẽ học tiếp ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-13-4-script-chuyen-nghiep">Bài 13.4</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-8-1-path">Chương 8 (PATH)</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-11-2-cron-timer">Chương 11 (cron &amp; timer)</a> và <a href="/courses/linux-bash/learn?lessonSlug=lnx-15-1-macos-zsh-bsd">Chương 15 (macOS/BSD vs Linux)</a>.</p>

<h3>⚠️ Lỗi hay gặp</h3>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tin rằng thêm <code>set -euo pipefail</code> là mọi lỗi đều tự dừng.</strong> Chế độ nghiêm ngặt tạo cảm giác an toàn giả nếu bạn vẫn nối lệnh quan trọng bằng <code>cd /missing &amp;&amp; git pull &amp;&amp; ...</code>, gán kiểu <code>local out=$(cmd)</code> / <code>readonly DIR=$(cmd)</code>, hoặc gọi hàm bên trong <code>if fn; then</code>. Ở cả ba chỗ đó, <code>-e</code> chủ ý bị tắt — script vẫn in "Deploy xong" kèm mã <code>0</code> dù production chưa hề đổi. Hãy tách mỗi bước quan trọng một dòng, viết <code>cd ... || die</code>, tách khai báo <code>local</code>/<code>readonly</code> khỏi <code>$(...)</code> và luôn soi qua <code>shellcheck</code>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Quên tắt <code>set -x</code> trên production hoặc viết <code>cleanup()</code> cẩu thả.</strong> Thứ nhất, <code>set -x</code> in mọi lệnh <em>sau khai triển</em> ra <code>stderr</code>, làm lộ token và mật khẩu DB dạng chữ thường vào journal của systemd và email cron — luôn bọc sau <code>[[ &#36;{DEBUG:-0} == 1 ]] &amp;&amp; set -x</code> và tắt quanh đoạn xử lý thông tin xác thực. Thứ hai, bên trong <code>cleanup()</code> BẮT BUỘC bắt <code>local rc=$?</code> ở dòng đầu, gọi <code>trap - ERR</code> (nếu không <code>set -E</code> sẽ làm bẫy <code>ERR</code> nổ thêm lần hai ở dòng 1 khi <code>cleanup</code> trả mã khác 0!), và bọc biến bằng <code>&#36;{tmpdir:-}</code> để <code>set -u</code> không phá chính hàm dọn dẹp.</p></div>

<ul>
<li><strong>Quên <code>local IFS=' '</code> trong <code>run()</code> khi đầu script đã đặt <code>IFS=$'&#92;n&#92;t'</code>:</strong> <em>Triệu chứng:</em> Dòng <code>[dry-run]</code> vỡ ra mỗi từ một dòng. <em>Nguyên nhân:</em> <code>"$*"</code> nối các tham số bằng ký tự ĐẦU TIÊN của <code>IFS</code>, mà lúc này lại là dấu xuống dòng. <em>Cách sửa:</em> Đặt <code>local IFS=' '</code> ngay trước <code>printf '[dry-run] %s&#92;n' "$*" &gt;&amp;2</code>.</li>
<li><strong>In log tiến độ ra <code>stdout</code> trong hàm được gọi bằng <code>val=$(hàm)</code>:</strong> <em>Triệu chứng:</em> <code>image=$(build_and_push)</code> hứng cả chữ <code>INFO: dang dung ...</code> dính vào tên ảnh, làm hỏng <code>release "$image"</code>. <em>Nguyên nhân:</em> Dùng <code>echo</code> (fd 1) thay vì <code>info</code> (fd 2, <code>&gt;&amp;2</code>). <em>Cách sửa:</em> Mọi thông báo cho người đọc đi ra <code>stderr</code>; chỉ giá trị trả về sạch đi ra <code>stdout</code>.</li>
<li><strong>Quên <code>shift $((OPTIND - 1))</code> sau <code>getopts</code>, hoặc đặt cờ sau tên file:</strong> <em>Triệu chứng:</em> Script cố mở một file tên là <code>-v</code>, hoặc bỏ qua cờ đứng sau tên file. <em>Nguyên nhân:</em> <code>getopts</code> không tự xoá cờ khỏi <code>"$@"</code> và theo chuẩn POSIX nó dừng ngay ở tham số đầu tiên không phải cờ. <em>Cách sửa:</em> Luôn chạy <code>shift $((OPTIND - 1))</code> ngay sau vòng <code>getopts</code>, hoặc dùng vòng <code>while/case</code> khi cần cờ dài và vị trí cờ linh hoạt.</li>
<li><strong>Bỏ mất <code>|| return 1</code> trong hàm được gọi bằng <code>$(...)</code>:</strong> <em>Triệu chứng:</em> build hỏng mà script vẫn phát hành tiếp rồi kết thúc với mã <code>0</code>. <em>Nguyên nhân:</em> shell con của <code>$(...)</code> không thừa hưởng <code>-e</code>, nên <code>build_and_push()</code> chạy tiếp sau lệnh hỏng, và lệnh <code>printf</code> cuối hàm trả về <code>0</code>. <em>Cách sửa:</em> giữ nguyên hai chỗ <code>|| return 1</code> có sẵn trong tệp, hoặc bật <code>shopt -s inherit_errexit</code> (Bash 4.4+, nên macOS 3.2 không có). Thử ngay: xoá hai chỗ đó đi rồi chạy với <code>LF_MOCK_BUILD_FAIL=1</code> đặt ở đầu lệnh.</li>
<li><strong>Viết <code>trap "echo dong $LINENO" ERR</code> bằng nháy kép thay vì nháy đơn:</strong> <em>Triệu chứng:</em> Lỗi ở bất kỳ đâu cũng báo đúng một số dòng cố định. <em>Nguyên nhân:</em> Nháy kép khai triển <code>$LINENO</code> ngay lúc đăng ký bẫy. <em>Cách sửa:</em> Luôn dùng nháy đơn <code>trap 'log ERROR "dong $LINENO: $BASH_COMMAND"' ERR</code> để biến chỉ khai triển lúc lỗi thật sự nổ.</li>
</ul>

<h3>💡 Gợi ý</h3>
<p>Hãy tự làm Nhiệm vụ 2, 4B và 5 trước. Kẹt ở đâu mới mở từng bậc gợi ý.</p>

<details><summary>Gợi ý 1 — Hướng nghĩ (chưa lộ cú pháp)</summary>
<p>Với mọi nhiệm vụ sửa lỗi trong lab này, hãy để công cụ chẩn đoán lên tiếng trước thay vì ngồi đọc chay bằng mắt. Ở Nhiệm vụ 2, hãy xếp đủ bốn cửa theo đúng thứ tự: đọc cờ trước, kiểm giá trị và độ an toàn đường dẫn thứ hai, kiểm lệnh và quyền đọc thư mục thứ ba, rồi mới chạy lệnh nén cuối cùng. Ở Nhiệm vụ 5, chạy công cụ soi mã tĩnh và bộ kiểm 7 ca trước: mỗi ca trượt trỏ về một bài của Chương 7. Hãy đoán xem đó là bài nào trước khi sửa tệp.</p>
</details>

<details><summary>Gợi ý 2 — Khoanh vùng 4 lỗi không gắn nhãn ở Nhiệm vụ 5</summary>
<ul>
<li><strong>Lỗi A (CHECK 1):</strong> Chạy <code>shellcheck -S warning scripts/deploy-broken.sh</code> — công cụ chỉ thẳng ba dòng đang gộp khai báo với thay thế lệnh trên cùng một biểu thức (<code>SC2155</code>).</li>
<li><strong>Lỗi B (CHECK 2, dòng <code>--dry-run</code> bị vỡ):</strong> Từng từ của <code>lf-builder build ...</code> rơi xuống một dòng riêng. Xem biến <code>IFS</code> đầu tệp và <code>"$*"</code> trong <code>run()</code>.</li>
<li><strong>Lỗi C (CHECK 2, tên ảnh bị bẩn):</strong> Dòng <code>dang phat hanh ...</code> dính thêm chuỗi <code>INFO: dang dung ...</code>. <code>build_and_push()</code> in câu đó ra luồng nào, và ai đang hứng luồng ấy?</li>
<li><strong>Lỗi D (CHECK 5):</strong> Chạy ca <code>broken-host</code>: bẫy <code>ERR</code> im lặng vì dòng <code>set</code> thiếu đúng một chữ in hoa. Thêm xong thì chạy lại, xem <code>ERR</code> có nổ thêm lần nữa ở <code>dong 1</code> lúc <code>cleanup()</code> chạy không.</li>
<li><strong>Hai lỗi có gắn <code>TODO</code> (CHECK 3, 4, 6, 7):</strong> Làm theo ghi chú trong <code>parse_args()</code>, <code>preflight()</code>, <code>ensure_audit_line()</code> và <code>main()</code>. Nhớ đăng ký bẫy dọn dẹp khi thoát, và kiểm dòng đã có chưa trước khi ghi nối vào <code>config/audit.log</code>.</li>
</ul>
</details>

<details><summary>Gợi ý 3 — Chi tiết gần lời giải cho Nhiệm vụ 2 và Nhiệm vụ 5</summary>
<ul>
<li><strong>Nhiệm vụ 2 (<code>backup-cli-todo.sh</code>):</strong> Trong <code>parse_args</code>, xử lý <code>-h|--help</code>, <code>-n|--dry-run</code>, <code>-k|--keep</code> (kiểm <code>$# -ge 2</code>, <code>shift 2</code>), <code>--keep=*</code> (<code>&#36;{1#*=}</code>), <code>--</code> (<code>shift; break</code>), <code>-*</code> (thoát <code>2</code>); từ nào khác thì là <code>src_dir</code>. Hết vòng lặp mà <code>src_dir</code> còn rỗng và <code>$#</code> lớn hơn 0 (thư mục nằm sau <code>--</code>) thì lấy <code>src_dir=$1; shift</code>; còn thừa tham số thì thoát <code>2</code>. Kiểm <code>[[ $keep =~ ^[0-9]+$ ]]</code> và <code>(( 10#$keep &gt;= 1 &amp;&amp; 10#$keep &lt;= 90 ))</code>; từ chối <code>/|""|*../*|*/..|..</code> với mã <code>2</code>. Trong <code>preflight</code>, kiểm <code>command -v tar</code>, <code>[[ -d "$src_dir" ]]</code> và <code>[[ -r "$src_dir" ]]</code> (thoát <code>1</code>). Trong <code>run</code>, đặt <code>local IFS=' '</code> trước <code>printf '[dry-run] %s&#92;n' "$*" &gt;&amp;2</code>.</li>
<li><strong>Nhiệm vụ 5 (<code>deploy-broken.sh</code>):</strong>
  <ol>
    <li>Đổi <code>set -euo pipefail</code> thành <code>set -Eeuo pipefail</code>.</li>
    <li>Tách <code>SCRIPT_DIR=$(...); readonly SCRIPT_DIR</code>, <code>LAB_DIR=$(...); readonly LAB_DIR</code>, và trong <code>release()</code> viết <code>local image=$1 host</code> rồi mới gán <code>host=$(...)</code> ở dòng sau.</li>
    <li>Thêm <code>trap - ERR</code> ngay dòng thứ hai trong <code>cleanup()</code>, bọc <code>[[ -n &#36;{tmpdir:-} ]]</code> và đăng ký <code>trap cleanup EXIT</code>.</li>
    <li>Thêm <code>local IFS=' '</code> bên trong <code>run()</code> trước <code>printf</code>.</li>
    <li>Đổi <code>echo "INFO: dang dung $image"</code> trong <code>build_and_push()</code> thành <code>info "dang dung $image"</code> (đi ra <code>stderr</code>).</li>
    <li>Trong <code>parse_args()</code> đổi nhánh <code>-*</code> sang <code>log ERROR "tuy chon khong ro: $1"; exit 2</code>; trong <code>preflight()</code> chặn <code>[[ $env == production &amp;&amp; $tag == latest ]]</code>; trong <code>main()</code> dùng <code>tmpdir=$(mktemp -d "&#36;{TMPDIR:-$LAB_DIR/tmp}/labflow-deploy.XXXXXX")</code> và bỏ <code>rm -rf "$tmpdir"</code> thủ công ở cuối; trong <code>ensure_audit_line()</code> dùng <code>grep -qxF "$entry" "$LAB_DIR/config/audit.log" || printf '%s&#92;n' "$entry" &gt;&gt; "$LAB_DIR/config/audit.log"</code>.</li>
  </ol>
</li>
</ul>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<table>
<thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr></thead>
<tbody>
<tr><td><strong>Nhiệm vụ 1 — Bộ khung, CRLF &amp; symlink (7.1)</strong></td><td>1.5</td><td>Tái hiện được <code>set -u</code>, <code>pipefail</code>, 3 điểm mù <code>-e</code>, CRLF <code>^M$</code>, <code>cd</code> trong <code>&amp;&amp;</code> thoát <code>0</code>, sửa <code>sync-safe.sh</code> (thoát <code>1</code>) và <code>naive_leaf=bin</code> vs <code>real_leaf=scripts</code>.</td></tr>
<tr><td><strong>Nhiệm vụ 2 — Cửa trước CLI &amp; <code>--dry-run</code> (7.2)</strong></td><td>1.5</td><td>Đo <code>"$@"</code> vs <code>$@</code> và <code>getopts</code>; hoàn thiện <code>backup-cli-todo.sh</code> sạch <code>shellcheck</code> và qua đủ 8 ca kiểm (mã <code>0,0,2,2,2,2,1,0</code>).</td></tr>
<tr><td><strong>Nhiệm vụ 3 — Trap, <code>mktemp</code> &amp; idempotent (7.3)</strong></td><td>1.5</td><td>Đo đủ 6 cách chết (chỉ <code>SIGKILL</code> còn <code>leftovers=1</code>), quyền <code>drwx------</code>, <code>trap INT</code> quên/có <code>exit 130</code>, <code>set -E</code> cho <code>ERR</code>, <code>profile_line_count=1</code> và khoá chặn chạy chồng.</td></tr>
<tr><td><strong>Nhiệm vụ 4 — Thang gỡ lỗi 5 bậc (7.4)</strong></td><td>1.5</td><td><code>bash -n</code> bắt dòng 8; <code>lint-target-fixed.sh</code> sạch <code>shellcheck</code> (<code>rc=0</code>); đọc được trace <code>PS4</code> &amp; thấy lộ token; log phân mức giữ sạch stdout; sửa xong ca <code>env -i</code>.</td></tr>
<tr><td><strong>Nhiệm vụ 5 — Sửa script deploy 9 khối (7.5)</strong></td><td>2.5</td><td>Sửa đủ 6 lỗi (2 <code>TODO</code> + 4 ẩn); <code>bash scripts/verify-deploy.sh scripts/deploy-broken.sh</code> in <code>TONG KET: PASS=7 FAIL=0</code> và thoát mã <code>0</code>.</td></tr>
<tr><td><strong>Nhiệm vụ 6 — Giới hạn Bash &amp; bảng kiểm 7 mục (7.5)</strong></td><td>1.5</td><td>Chứng minh <code>printf</code> JSON hỏng so với <code>python3</code> JSON hợp lệ + <code>avg_ms=42.75</code>; cả 7 mục bảng kiểm trước commit đều xanh gồm 4 tên tệp hiểm ác.</td></tr>
<tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td>Mọi script đã sửa qua sạch <code>shellcheck</code> và chạy tái lập được trong <code>~/lab-lnx-7</code>.</td></tr>
</tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
<p>Dưới đây là lời giải đầy đủ cho ba tệp bạn tự viết/sửa (<code>backup-cli-todo.sh</code> cho Nhiệm vụ 2, <code>lint-target-fixed.sh</code> cho Nhiệm vụ 4B và <code>deploy-broken.sh</code> cho Nhiệm vụ 5) — cả ba đã chạy qua <code>shellcheck 0.11.0</code> đạt 0 cảnh báo và chạy thật trên cả macOS (<code>/bin/bash</code> 3.2.57) lẫn Ubuntu 26.04 (<code>bash</code> 5.3).</p>

<p><strong>1. Nhiệm vụ 2C/2D — <code>scripts/backup-cli-todo.sh</code>:</strong> Tách rạch ròi phân tích cờ (mã <code>2</code>), kiểm giá trị và đường dẫn an toàn (mã <code>2</code>), tiền kiểm công cụ/thư mục lúc chạy (mã <code>1</code>), và bọc lệnh <code>tar</code> trong <code>run()</code> có <code>local IFS=' '</code> kèm dấu <code>--</code> trước <code>"$src_dir"</code> để tên bắt đầu bằng <code>-</code> không biến thành cờ.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Loi giai cho Nhiem vu 2C &amp; 2D — Lab Chuong 7 (cua truoc CLI cho backup)
# Chay: bash scripts/backup-cli-todo.sh [tuy chon] &lt;thu-muc-nguon&gt;

set -Eeuo pipefail
IFS=$'&#92;n&#92;t'

readonly SCRIPT_NAME=&#36;{0##*/}
dry_run=0
keep=7
src_dir=""

usage() {
  cat &lt;&lt;EOF
Cach dung: &#36;{SCRIPT_NAME} [tuy chon] &lt;thu-muc-nguon&gt;

Tuy chon:
  -k, --keep N    so ban sao luu giu lai, 1..90 (mac dinh: 7)
  -n, --dry-run   in lenh se chay, khong tao tep nao
  -h, --help      hien tro giup nay

Vi du:
  &#36;{SCRIPT_NAME} --dry-run --keep 14 data/uploads
  &#36;{SCRIPT_NAME} -n -k 3 -- ./data/uploads
EOF
}

run() {
  if (( dry_run )); then
    local IFS=' '
    printf '[dry-run] %s&#92;n' "$*" &gt;&amp;2
  else
    "$@"
  fi
}

parse_args() {
  while [[ $# -gt 0 ]]; do
    case $1 in
      -h|--help)    usage; exit 0 ;;
      -n|--dry-run) dry_run=1; shift ;;
      -k|--keep)
        [[ $# -ge 2 ]] || { echo "ERROR: --keep can mot gia tri" &gt;&amp;2; exit 2; }
        keep=$2; shift 2 ;;
      --keep=*)     keep=&#36;{1#*=}; shift ;;
      --)           shift; break ;;
      -*)           echo "ERROR: tuy chon khong ro: $1" &gt;&amp;2; exit 2 ;;
      *)
        if [[ -z $src_dir ]]; then
          src_dir=$1; shift
        else
          echo "ERROR: thua tham so vi tri: $1" &gt;&amp;2; exit 2
        fi
        ;;
    esac
  done

  if [[ $# -gt 0 &amp;&amp; -z $src_dir ]]; then
    src_dir=$1; shift
  fi
  if [[ $# -gt 0 ]]; then
    echo "ERROR: thua tham so vi tri: $1" &gt;&amp;2; exit 2
  fi

  [[ -n $src_dir ]] || { usage &gt;&amp;2; exit 2; }

  # Kiem gia tri: keep la so nguyen 1..90
  [[ $keep =~ ^[0-9]+$ ]] || { echo "ERROR: --keep phai la so nguyen duong, nhan duoc: $keep" &gt;&amp;2; exit 2; }
  local keep_num=$((10#$keep))
  (( keep_num &gt;= 1 &amp;&amp; keep_num &lt;= 90 )) || { echo "ERROR: --keep phai trong khoang 1..90, nhan duoc: $keep" &gt;&amp;2; exit 2; }
  keep=$keep_num

  # Kiem duong dan an toan: tu choi / va ..
  case "$src_dir" in
    /|""|*../*|*/..|..)
      echo "ERROR: duong dan nguon khong an toan: $src_dir" &gt;&amp;2
      exit 2
      ;;
  esac
}

preflight() {
  command -v tar &gt;/dev/null 2&gt;&amp;1 || { echo "ERROR: thieu lenh tar" &gt;&amp;2; exit 1; }
  [[ -d "$src_dir" ]] || { echo "ERROR: thu muc nguon khong ton tai: $src_dir" &gt;&amp;2; exit 1; }
  [[ -r "$src_dir" ]] || { echo "ERROR: khong doc duoc thu muc nguon: $src_dir" &gt;&amp;2; exit 1; }
}

main() {
  parse_args "$@"
  preflight
  mkdir -p out
  run tar -czf "out/labflow-keep&#36;{keep}.tar.gz" -- "$src_dir"
  echo "BACKUP_READY keep=$keep src=$src_dir"
}

main "$@"</code></pre>

<p><strong>2. Nhiệm vụ 4B — <code>scripts/lint-target-fixed.sh</code>:</strong> Xử lý trọn vẹn cả 6 phát hiện của ShellCheck: <code>&#36;{tmpdir:?}/*</code> (SC2115), tách hai dòng <code>local out; out=$(...)</code> (SC2155), dùng glob an toàn <code>./data/*.log</code> kèm <code>[[ -e "$f" ]] || continue</code> thay cho <code>$(ls)</code> (SC2045/SC2035), kiểm <code>cd data || exit 1</code> (SC2164), và so số bằng <code>(( count &gt; 5 ))</code> thay cho <code>[ $count &gt; 5 ]</code> (SC2071/SC2154).</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Loi giai cho Nhiem vu 4B — da sua toan bo canh bao/loi ShellCheck cua lint-target.sh
set -Eeuo pipefail

tmpdir="./tmp/build-cache"
mkdir -p "$tmpdir"
rm -rf "&#36;{tmpdir:?}/"*

fetch_meta() {
  local out
  out=$(cat data/app.log)
  printf '%s&#92;n' "$out"
}

count=0
for f in ./data/*.log; do
  [[ -e "$f" ]] || continue
  printf '%s&#92;n' "$f"
  count=$((count + 1))
done

if (( count &gt; 5 )); then
  echo "nhieu"
else
  echo "it (count=$count)"
fi

(
  cd data || exit 1
  printf 'in_data_files=%s&#92;n' "$(ls -1 app.log)"
)

fetch_meta | head -n 1</code></pre>

<p><strong>3. Nhiệm vụ 5 — <code>scripts/deploy-broken.sh</code> (script production 9 khối hoàn chỉnh):</strong> Khắc phục trọn 6 lỗi — bật <code>set -Eeuo pipefail</code>, tách gán trước khi <code>readonly</code>/<code>local</code> (SC2155), thêm <code>trap - ERR</code> + <code>trap cleanup EXIT</code>, đặt <code>local IFS=' '</code> trong <code>run()</code>, đổi <code>echo</code> sang <code>info</code> (stderr) trong <code>build_and_push()</code>, trả mã <code>2</code> cho cờ lạ + chặn <code>production</code> dùng <code>latest</code>, tạo thư mục tạm nguyên tử bằng <code>mktemp -d</code>, và ghi <code>audit.log</code> bền vững chạy lại bằng <code>grep -qxF ... ||</code>.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Loi giai hoan chinh cho Nhiem vu 5 — Lab Chuong 7 (9 khoi production script)
# Chay tu thu muc goc cua lab:
#   PATH="$PWD/mock-bin:$PATH" bash scripts/deploy-broken.sh --dry-run --tag v2.3 staging

set -Eeuo pipefail
IFS=$'&#92;n&#92;t'

SCRIPT_DIR=$(cd "$(dirname "&#36;{BASH_SOURCE[0]}")" &amp;&amp; pwd); readonly SCRIPT_DIR
LAB_DIR=$(cd "$SCRIPT_DIR/.." &amp;&amp; pwd); readonly LAB_DIR
readonly SCRIPT_NAME=&#36;{0##*/}
readonly REGISTRY="ghcr.io/labflow"

env=""
tag="latest"
dry_run=0
tmpdir=""

log()  { printf '[%s] %s&#92;n' "$1" "&#36;{*:2}" &gt;&amp;2; }
info() { log INFO "$@"; }
warn() { log WARN "$@"; }
die()  { log ERROR "$@"; exit 1; }

cleanup() {
  local rc=$?
  trap - ERR
  [[ -n &#36;{tmpdir:-} ]] &amp;&amp; rm -rf "$tmpdir"
  (( rc != 0 )) &amp;&amp; warn "deploy hong voi ma thoat $rc"
  return "$rc"
}
trap cleanup EXIT
trap 'log ERROR "dong $LINENO: $BASH_COMMAND"' ERR

run() {
  if (( dry_run )); then
    local IFS=' '
    printf '[dry-run] %s&#92;n' "$*" &gt;&amp;2
  else
    "$@"
  fi
}

usage() {
  cat &lt;&lt;EOF
Cach dung: &#36;{SCRIPT_NAME} [tuy chon] &lt;staging|production&gt;

Tuy chon:
  -t, --tag TAG   tag anh can deploy (mac dinh: latest)
  -n, --dry-run   in ra lenh se chay, khong doi gi
  -h, --help      hien tro giup

Vi du:
  &#36;{SCRIPT_NAME} --dry-run --tag v2.3 staging
  &#36;{SCRIPT_NAME} --tag v2.3 production
EOF
}

parse_args() {
  while [[ $# -gt 0 ]]; do
    case $1 in
      -h|--help)    usage; exit 0 ;;
      -n|--dry-run) dry_run=1; shift ;;
      -t|--tag)     tag=&#36;{2:?--tag can mot gia tri}; shift 2 ;;
      --tag=*)      tag=&#36;{1#*=}; shift ;;
      --)           shift; break ;;
      -*)           log ERROR "tuy chon khong ro: $1"; exit 2 ;;
      *)            env=$1; shift ;;
    esac
  done

  [[ -n $env ]] || { usage &gt;&amp;2; exit 2; }
  case $env in
    staging|production|broken-host) ;;
    *) log ERROR "moi truong phai la staging hoac production, nhan duoc: $env"; exit 2 ;;
  esac
  [[ $tag =~ ^[a-zA-Z0-9._-]+$ ]] || { log ERROR "tag khong hop le: $tag"; exit 2; }
}

preflight() {
  local cmd
  for cmd in lf-builder lf-remote lf-http; do
    command -v "$cmd" &gt;/dev/null || die "can co $cmd nhung chua co tren PATH"
  done

  lf-builder info &gt;/dev/null 2&gt;&amp;1 || die "daemon lf-builder khong chay"
  [[ -r "$LAB_DIR/config/.env.$env" ]] || die "thieu hoac khong doc duoc config/.env.$env"

  if [[ $env == production &amp;&amp; $tag == latest ]]; then
    die "tu choi phat hanh 'latest' len production — hay truyen --tag tuong minh"
  fi
}

build_and_push() {
  local image="$REGISTRY/labflow-api:$tag"
  info "dang dung $image"
  run lf-builder build -t "$image" . &gt;/dev/null || return 1
  info "dang day $image"
  run lf-builder push "$image" &gt;/dev/null || return 1
  printf '%s&#92;n' "$image"
}

release() {
  local image=$1 host
  host=$(grep -m1 '^DEPLOY_HOST=' "$LAB_DIR/config/.env.$env" | cut -d= -f2)
  [[ -n $host ]] || die "chua dat DEPLOY_HOST trong config/.env.$env"

  info "dang phat hanh $image len $host"
  run lf-remote "$host" "pull $image &amp;&amp; up -d" &gt;/dev/null
}

smoke_test() {
  local url=$1 code
  info "dang kiem khoi $url"
  if (( dry_run )); then
    local IFS=' '
    printf '[dry-run] lf-http %s&#92;n' "$url" &gt;&amp;2
    return 0
  fi

  code=$(lf-http "$url" || echo 000)
  case $code in
    200|401) info "tuyen da song (HTTP $code)" ;;
    404)     die "tuyen tra ve 404 — ban dung cu hoac dung do" ;;
    000)     die "khong co hoi dap tu $url" ;;
    *)       die "HTTP $code bat thuong tu $url" ;;
  esac
}

ensure_audit_line() {
  local entry="deployed env=$env tag=$tag"
  grep -qxF "$entry" "$LAB_DIR/config/audit.log" &#92;
    || printf '%s&#92;n' "$entry" &gt;&gt; "$LAB_DIR/config/audit.log"
}

main() {
  parse_args "$@"
  preflight

  tmpdir=$(mktemp -d "&#36;{TMPDIR:-$LAB_DIR/tmp}/labflow-deploy.XXXXXX")
  printf 'image=%s&#92;n' "$tag" &gt; "$tmpdir/manifest.txt"

  local image
  image=$(build_and_push)
  release "$image"

  local health_url
  health_url=$(grep -m1 '^HEALTH_URL=' "$LAB_DIR/config/.env.$env" | cut -d= -f2)
  smoke_test "$health_url"

  if (( ! dry_run )); then
    ensure_audit_line
  fi

  info "da deploy $tag len $env"
}

main "$@"</code></pre>

<p>Output nghiệm thu của script này chính là khối output cuối cùng ở Nhiệm vụ 5.</p>
</details>

<h3>🚀 Thử thách thêm</h3>
<ol>
<li><strong>Chốt mã commit SHA ngay đầu script (ngăn sự cố ngày 23/09/2026 trên <code>cuongthai.com</code>):</strong> Khởi tạo một kho Git nhỏ trong <code>~/lab-lnx-7</code>, chốt <code>RELEASE_SHA=$(git rev-parse --short HEAD); readonly RELEASE_SHA</code> đúng một lần trong <code>main()</code> trước khi build, ghi SHA đó vào cả <code>$tmpdir/manifest.txt</code> lẫn <code>config/audit.log</code>, và thêm chốt tiền kiểm từ chối cây làm việc bẩn (<code>[[ -z $(git status --porcelain) ]]</code>). <strong>Đạt khi:</strong> Tạo một tệp chưa commit thì <code>deploy-broken.sh</code> dừng ngay ở <code>preflight()</code> với mã <code>1</code>, commit xong thì deploy qua được, và <code>shellcheck</code> vẫn thoát mã <code>0</code>.</li>
<li><strong>Viết bộ kiểm tự động các ca hỏng (negative-path tests):</strong> Viết thêm <code>scripts/test-smoke.sh</code> tự động kiểm 5 tình huống lỗi/biên: <code>LF_MOCK_BUILDER_DOWN=1</code> (tiền kiểm thoát <code>1</code>), <code>LF_MOCK_BUILD_FAIL=1</code> (hỏng build kích hoạt <code>trap ERR</code> và dọn sạch <code>./tmp</code>), <code>LF_MOCK_HTTP=404</code> (chốt kiểm khói chặn bản dựng cũ), <code>LF_MOCK_HTTP=000</code> (mất kết nối), và <code>LF_MOCK_HTTP=401</code> (vẫn ĐẠT vì route cần đăng nhập đang sống). <strong>Đạt khi:</strong> Cả 5 ca in <code>OK</code> và sau khi chạy xong <code>./tmp</code> còn <code>0</code> thư mục sót.</li>
<li><strong>Bộ đo thời gian thô sơ bằng <code>PS4</code>:</strong> Đặt <code>PS4='+ $(date +%s) &#36;{BASH_SOURCE##*/}:&#36;{LINENO}:&#36;{FUNCNAME[0]:-main}: '</code> (dùng <code>date +%s.%N</code> trên Linux hoặc macOS 27), hứng vệt trace bằng <code>PATH="$PWD/mock-bin:$PATH" PS4='…' bash -x scripts/deploy-broken.sh --dry-run --tag v2.3 staging 2&gt; out/trace-profile.log</code> (thay <code>…</code> bằng <code>PS4</code> của bạn), rồi xác nhận <code>stdout</code> rỗng hoàn toàn trong khi mọi dòng trong <code>out/trace-profile.log</code> đều có mốc thời gian, tên file, số dòng và tên hàm. <strong>Đạt khi:</strong> <code>out/trace-profile.log</code> có các dòng <code>deploy-broken.sh:</code> kèm dấu thời gian và <code>stdout</code> là 0 byte.</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p>Khi đi thực tập OJT (như ở FPT Software) hay tự vận hành <code>cuongthai.com</code>, kỹ năng Chương 7 xuất hiện hằng tuần: viết script bọc bước deploy trong CI/CD, script cron sao lưu PostgreSQL/R2 ban đêm, script bootstrap máy mới chạy lại không hỏng, và xử lý ticket "chạy trên máy em bình thường, lên GitHub Actions / cron 3 giờ sáng thì chết".</p>
<ul>
<li><strong>Câu phỏng vấn 1: "Đầu script deploy đã có <code>set -euo pipefail</code> rồi, vì sao <code>cd</code> hỏng hoặc một hàm hỏng mà CI vẫn báo xanh (mã 0)?"</strong><br><strong>Trả lời mẫu:</strong> <code>set -e</code> chủ ý không kích hoạt trong danh sách điều kiện (<code>cd /missing &amp;&amp; git pull</code>), trong hàm được gọi từ <code>if fn; then</code> (tắt <code>-e</code> cho cả thân hàm), và khi lệnh bị che bởi <code>local x=$(cmd)</code> hay <code>readonly x=$(cmd)</code>. Cách xử lý là viết mỗi bước quan trọng một dòng (<code>cd ... || exit 1</code>), tách khai báo và gán thành hai dòng, và bật <code>shellcheck</code> trong CI.</li>
<li><strong>Câu phỏng vấn 2: "Vì sao <code>trap ... ERR</code> không in gì khi đặt trong <code>main()</code>, và làm sao đảm bảo file tạm luôn được dọn khi bấm Ctrl-C?"</strong><br><strong>Trả lời mẫu:</strong> Hàm không thừa hưởng bẫy <code>ERR</code> nếu thiếu <code>set -E</code> (<code>errtrace</code>); và trong <code>cleanup()</code> cần thêm <code>trap - ERR</code> ở đầu để tránh <code>ERR</code> nổ lần hai ở dòng 1 khi hàm dọn dẹp trả mã khác 0. Để dọn file tạm chắc chắn, tạo bằng <code>mktemp -d</code> rồi đăng ký <code>trap cleanup EXIT</code> ngay dòng kế (lưu <code>local rc=$?</code> đầu tiên và bảo vệ biến bằng <code>&#36;{tmpdir:-}</code>) — <code>EXIT</code> chạy cho mọi kiểu thoát trừ <code>SIGKILL</code>.</li>
<li><strong>Câu phỏng vấn 3: "Script sao lưu chạy tay qua SSH thì chạy ngon, đưa vào cron lúc 3 giờ sáng lại hỏng — bạn chẩn đoán trong 60 giây bằng cách nào?"</strong><br><strong>Trả lời mẫu:</strong> Chạy thử cục bộ dưới <code>env -i PATH=/usr/bin:/bin bash -x ./script.sh</code> kèm <code>PS4</code> có <code>file:dòng:hàm</code>. Cron chạy với <code>PATH</code> rất ngắn và không nạp <code>~/.bashrc</code>, nên công cụ ở <code>/usr/local/bin</code> báo mã <code>127</code> (<code>command not found</code>). Sửa bằng cách đặt <code>PATH</code> tường minh hoặc đường dẫn tuyệt đối trong script, và bọc lệnh cron bằng <code>flock -n</code> để tránh nhiều bản chạy chồng nhau.</li>
</ul>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Strict mode (chế độ nghiêm ngặt <code>set -Eeuo pipefail</code>)</span><span class="v">Dừng sớm khi lỗi (<code>-e</code>), cấm biến chưa gán (<code>-u</code>), ống hỏng cả ống (<code>pipefail</code>), và truyền bẫy <code>ERR</code> vào trong hàm (<code>-E</code>).</span></div>
<div class="kv"><span class="k">CRLF (xuống dòng kiểu Windows <code>&#92;r&#92;n</code>)</span><span class="v">Ký tự <code>&#92;r</code> ẩn làm hỏng shebang, <code>set -o pipefail</code> và đường dẫn trên Linux — chặn từ gốc bằng <code>.gitattributes</code>.</span></div>
<div class="kv"><span class="k">Preflight &amp; Dry run (tiền kiểm &amp; chạy thử)</span><span class="v">Kiểm đủ tham số, công cụ và file trước khi thay đổi gì, kèm hàm <code>run()</code> in đúng lệnh sẽ chạy mà không thực thi.</span></div>
<div class="kv"><span class="k">Trap EXIT / ERR (bẫy khi thoát / khi lỗi)</span><span class="v">Tín hiệu giả của Bash: <code>EXIT</code> luôn dọn dẹp mọi kiểu thoát trừ <code>SIGKILL</code>; <code>ERR</code> báo dòng và <code>$BASH_COMMAND</code> (cần <code>set -E</code> trong hàm).</span></div>
<div class="kv"><span class="k"><code>mktemp -d</code> &amp; Symlink attack (tấn công liên kết, CWE-377)</span><span class="v">Tạo thư mục tạm nguyên tử quyền <code>700</code> với tên ngẫu nhiên, chặn kẻ xấu tạo sẵn symlink ở <code>/tmp/script.$$</code>.</span></div>
<div class="kv"><span class="k">Idempotent &amp; <code>flock -n</code> (bền khi chạy lại &amp; khoá file)</span><span class="v">Chạy lần hai vô hại (<code>mkdir -p</code>, <code>grep -qxF ... ||</code>, <code>ln -sfn</code>); <code>flock -n</code> dùng khoá fd của nhân để chặn hai bản chạy chồng.</span></div>
<div class="kv"><span class="k">Linter <code>ShellCheck</code> &amp; <code>PS4</code> (soi mã tĩnh &amp; tiền tố trace)</span><span class="v"><code>ShellCheck</code> phát hiện lỗi nháy/<code>SC2155</code>/<code>SC2164</code> trước khi chạy; <code>PS4</code> gắn <code>file:dòng:hàm</code> vào từng dòng <code>set -x</code>.</span></div>
<div class="kv"><span class="k"><code>env -i</code> (môi trường trống)</span><span class="v">Chạy script trong môi trường rỗng chỉ kèm các biến chỉ định — cách nhanh nhất tái hiện môi trường tối giản của cron.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Mở đầu mọi script production bằng <code>#!/usr/bin/env bash</code>, <code>set -Eeuo pipefail</code>, <code>IFS=$'&#92;n&#92;t'</code> và <code>main "$@"</code> — luôn nhớ ba điểm mù của <code>-e</code> (điều kiện/<code>&amp;&amp;</code>, ống thiếu <code>pipefail</code>, và <code>local</code>/<code>readonly x=$(...)</code>).</li>
<li>Giữ đúng bốn cửa trước khi đụng dữ liệu: phân tích cờ (<code>getopts</code> hoặc <code>while/case</code> + <code>--</code>) → kiểm giá trị (mã <code>2</code>) → tiền kiểm công cụ/tài nguyên (mã <code>1</code>) → thực thi qua <code>run()</code> (có <code>local IFS=' '</code> để <code>--dry-run</code> không vỡ dòng).</li>
<li>Tạo thư mục tạm khả chuyển bằng <code>mktemp -d "&#36;{TMPDIR:-/tmp}/name.XXXXXX"</code>, đặt <code>trap cleanup EXIT</code> ngay lập tức (lưu <code>local rc=$?</code> và gọi <code>trap - ERR</code>), viết bước chạy lại không hỏng, và dùng <code>flock -n 9</code> cho job cron/deploy trên Linux.</li>
<li>Gỡ lỗi theo thang 5 bậc — <code>shellcheck</code> → <code>bash -n</code> → <code>PS4 + bash -x</code> (chỉ bật qua <code>DEBUG=1</code>, tránh xa bí mật) → <code>trap ERR</code> → <code>env -i</code> — luôn đưa log ra <code>stderr</code> và dữ liệu trả về sạch ra <code>stdout</code>.</li>
<li>Dùng Bash để điều phối các lệnh, đừng ép Bash dựng JSON bằng <code>printf</code> hay tính số thập phân — giao phần xử lý dữ liệu cho Python/Node và chạy đủ bảng kiểm 7 mục trước khi commit.</li>
</ul>
<a class="link-card" href="https://www.gnu.org/software/bash/manual/bash.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">GNU Bash Reference Manual</span><span class="lc-sub">Tài liệu gốc chuẩn mực cho set -Eeuo pipefail, getopts, shift, trap EXIT/ERR, IFS và biến trace PS4.</span></span>
</a>
<a class="link-card" href="https://www.shellcheck.net/wiki/" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">ShellCheck Wiki — Giải thích từng mã luật SC</span><span class="lc-sub">Phân tích chi tiết SC2086, SC2115, SC2155, SC2164, SC2045, SC2071 kèm ví dụ hỏng và cách sửa chuẩn.</span></span>
</a>
<a class="link-card" href="https://man7.org/linux/man-pages/dir_section_1.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Linux man-pages — Mục 1 (Lệnh người dùng)</span><span class="lc-sub">Trang hướng dẫn chính thức của flock(1), mktemp(1), env(1), readlink(1) và sed(1) trên máy chủ Linux.</span></span>
</a>
</div>
`,
};
