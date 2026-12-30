/**
 * linux-bash — 🧪 Lab 4 — Permissions, Special Bits & Diagnosing "Permission denied" on LabFlow / 🧪 Lab 4 — Siết quyền, bit đặc biệt và chẩn đoán "Permission denied" cho LabFlow
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-linux-bash/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (Claude/Gemini, soat/lnx-lab-4.v*.md). Ghép bằng ghep-lab.mjs 2026-12-07T14:07.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-linux-bash/chay/lnx-lab-4/. ĐÃ SỬA TAY 30/12/2026 theo lần chạy thật trên Ubuntu 26.04 — đừng ghép đè bằng ghep-lab.mjs.
 */
export default {
  title: "🧪 Lab 4 — Permissions, Special Bits & Diagnosing \"Permission denied\" on LabFlow|||🧪 Lab 4 — Siết quyền, bit đặc biệt và chẩn đoán \"Permission denied\" cho LabFlow",
  slug: "lnx-lab-4",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Thực hành tổng hợp Chương 4 trên dự án LabFlow v2.1: đọc 10 ký tự quyền và luật không cộng dồn, khắc phục tai nạn chmod -R 755 và làm chủ umask, kiểm toán bit đặc biệt (sticky/setgid/SUID/ACL), rà soát /etc/passwd, nhóm và luật sudoers hẹp, chẩn đoán Permission denied theo quy trình 6 bước và sửa script siết quyền hỏng 4 lỗi.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Hands-on Lab · Permissions, special bits, users, sudo &amp; Permission denied diagnosis</span>
<h2>Hardening permissions, auditing accounts, and diagnosing "Permission denied" on LabFlow</h2>
<p class="lead">Put every skill from Chapter 4 into action on one realistic staging security pass: prove how the kernel matches owner/group/other without stacking bits, recover cleanly from a teammate's <code>chmod -R 755</code> mistake and test how <code>umask</code> clears bits rather than subtracting numbers, harden sticky-bit scratch folders and audit SUID/ACL snapshots, inspect Ubuntu <code>/etc/passwd</code>, groups, and narrow <code>sudoers</code> rules, run the 6-step "Permission denied" diagnostic checklist without guessing or grabbing <code>sudo</code>, and fix four real permission bugs in a broken staging hardening script.</p>

<h3>🎬 Scenario</h3>
<p>Right after your Chapter 3 incident triage on your SWP391 project <strong>LabFlow</strong> (Express + TypeScript + Prisma + PostgreSQL + Redis behind nginx on an Ubuntu 24.04 VPS), a teammate rushed to "fix" a staging permission error before Friday's demo and left an urgent operations ticket:</p>
<blockquote><p>"We ran <code>chmod -R 755</code> on the staging release folder to clear an error, and now <code>.env</code> is world-readable while <code>package.json</code> and <code>logo.png</code> are executable. Meanwhile <code>vault/</code> refuses <code>ls</code> even though <code>cat vault/api-token.txt</code> still prints a secret, our release note has <code>r--rwxrwx</code> and even the owner gets <code>Permission denied</code>, <code>ssh-keys/</code> is rejected by OpenSSH, and <code>staging/web/api/health.json</code> is <code>0644</code> yet still fails with <code>Permission denied</code>. We also exported snapshots of <code>/etc/passwd</code>, <code>/etc/group</code>, <code>find / -perm -4000</code>, <code>sudoers</code> drafts, and four server error tickets from the VPS. Please audit everything, run the 6-step diagnosis, and fix <code>scripts/harden-broken.sh</code>."</p></blockquote>
<p>Estimated time: <strong>60–90 minutes</strong>. Every hands-on task runs inside an isolated sandbox folder <code>~/lab-lnx-4</code> with <strong>zero <code>sudo</code></strong> and zero changes outside the lab workspace.</p>
<p>This lab practises every lesson of Chapter 4: <a href="/courses/linux-bash/learn?lessonSlug=lnx-4-1-mo-hinh-quyen">4.1 — The permission model &amp; rwx on directories</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-4-2-chmod-chown-umask">4.2 — chmod, chown &amp; umask</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-4-3-bit-dac-biet">4.3 — setuid, setgid, sticky bit &amp; POSIX ACLs</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-4-4-nguoi-dung-nhom-sudo">4.4 — Users, groups &amp; sudo</a>, and <a href="/courses/linux-bash/learn?lessonSlug=lnx-4-5-chan-doan-permission-denied">4.5 — Diagnosing "Permission denied" instead of grabbing sudo</a>.</p>

<div class="note-ct"><p><strong>Real context from cuongthai.com behind this lab:</strong> On <strong>cuongthai.com</strong> (Cloudflare → nginx → Docker Compose with Next.js, Express, PostgreSQL, and Redis on a single 6 GB VPS), keeping secrets isolated is not theory. On <strong>10/10/2026</strong>, running dev/test locally with production Cloudflare R2 credentials accidentally dropped 98 test objects onto the production bucket and sent real automated emails — showing how quickly overly broad access turns a mistake into a real outage. On a VPS, least privilege starts with <code>0600</code> on <code>.env</code> and SSH private keys, dedicated service accounts with <code>/usr/sbin/nologin</code>, narrow <code>sudoers</code> rules for CI (see <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-1-cau-hinh-song-ngoai-tao-tac">Deploying to a VPS 4.1</a> and <a href="/courses/deploy-vps/learn?lessonSlug=deploy-15-1-may-ten-mien-https">15.1</a>), and never "fixing" a path-traversal error with <code>chmod -R 777</code>.</p></div>

<div class="callout ok"><p><strong>Five everyday mental models to hold throughout this lab:</strong> (1) <strong><code>rwx</code> on a file vs a directory</strong>: imagine an office building — <code>x</code> on a directory is your <em>hallway passcard</em> to walk through the corridor, <code>r</code> is the <em>directory sign board</em> listing door names, and <code>w</code> is authority to <em>add or unscrew nameplates</em> from that wall. Deleting a file (<code>unlink</code>) unscrews its nameplate from the hallway — it edits the <em>directory</em>, not the room inside! (2) <strong>Owner / group / other matching</strong>: the guard checks ONLY the <em>first</em> badge tier that matches you (Owner → Group → Other) and stops immediately — permissions never stack. (3) <strong><code>umask</code></strong> is a <em>spray-paint stencil</em>: it blocks bits from being painted onto new files (<code>666</code>) and directories (<code>777</code>); it clears bits rather than doing arithmetic subtraction. (4) <strong>Sticky bit (<code>1777</code>)</strong> is a <em>shared dorm whiteboard</em>: anyone can pin a note, but you can only erase your own note. (5) <strong><code>sudo</code></strong> is <em>borrowing the building manager's badge at the front desk</em> (signed in the logbook and limited to ONE door), whereas <code>su -</code> asks for the manager's master key.</p></div>

<div class="callout warn"><p><strong>Security &amp; attacker lens:</strong> Three classic post-compromise tricks appear inside this lab's VPS snapshots: (1) a <strong>rogue UID 0 account</strong> (<code>maint:x:0:0:…</code>) hidden in <code>/etc/passwd</code> — because the kernel checks the numeric UID <code>0</code>, not the name <code>root</code>; (2) <strong>unexpected setuid-root binaries</strong> dropped in <code>/tmp/.cache-sh</code> and <code>/srv/labflow/bin/node-helper</code> to keep root access silently; and (3) a <strong>world-writable <code>777</code> directory without the sticky bit</strong> plus a <strong><code>sudoers</code> rule allowing <code>vim</code></strong> (which escapes straight to a root shell via <code>:!sh</code>). Auditing these takes seconds with <code>awk</code>, <code>comm</code>, and <code>grep</code> once you know what to look for.</p></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Task 1</span><span class="lz-t">Permission model</span><span class="lz-d">Prove non-cumulative <code>477</code>, execute-only <code>100</code> directory, deleting a <code>444</code> file via dir <code>w</code>, and path traversal <code>x</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 2</span><span class="lz-t">chmod &amp; umask</span><span class="lz-d">Compare capital <code>X</code> before vs after <code>-R 755</code>, recover with <code>find</code>, harden SSH keys, and prove <code>umask 033</code> &amp; <code>+x</code> vs <code>a+x</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 3</span><span class="lz-t">Special bits &amp; ACL</span><span class="lz-d">Test sticky <code>1777</code>/<code>1666</code> (<code>T</code>) and <code>777</code> trap, team <code>umask 002</code> vs <code>022</code>, and audit Ubuntu SUID/special-bit/ACL snapshots.</span></div>
<div class="lz-step"><span class="lz-k">Task 4</span><span class="lz-t">Users &amp; sudoers</span><span class="lz-d">Catch a rogue UID 0 account in <code>passwd</code>, detect a <code>usermod -G</code> accident, and audit 5 <code>sudoers</code> draft rules.</span></div>
<div class="lz-step"><span class="lz-k">Task 5</span><span class="lz-t">6-step diagnosis</span><span class="lz-d">Diagnose 3 live local failures (missing dir <code>x</code>, missing script <code>x</code>, CRLF) plus 4 server tickets (AppArmor, <code>chattr +i</code>, <code>ro</code>, <code>noexec</code>).</span></div>
<div class="lz-step"><span class="lz-k">Task 6</span><span class="lz-t">Fix harden script</span><span class="lz-d">Diagnose and fix 4 real permission bugs in <code>scripts/harden-broken.sh</code> (2 marked <code>TODO</code>, 2 unmarked) and pass 4 checks.</span></div>
</div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 4 · Above the bits (4.3 / 4.5)</span><span class="lz-v">MAC policies (AppArmor on Ubuntu, SELinux on Fedora), POSIX ACLs (<code>+</code> &amp; <code>mask</code>), mount options (<code>ro</code>, <code>noexec</code>), immutable <code>chattr +i</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3 · Privilege &amp; identity (4.3–4.4)</span><span class="lz-v">UID/GID in <code>/etc/passwd</code> &amp; <code>/etc/group</code>, <code>id</code> vs <code>id $USER</code>, special bits (<code>4</code> setuid, <code>2</code> setgid, <code>1</code> sticky), narrow <code>sudoers</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2 · Changing &amp; defaults (4.2)</span><span class="lz-v">Octal vs symbolic <code>chmod</code>, capital <code>X</code>, <code>find -type d/-type f</code>, <code>chown</code>/<code>chgrp</code>, per-process <code>umask</code> stencil.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 1 · Kernel 9-bit check (4.1)</span><span class="lz-v">First-match class (Owner → Group → Other, never cumulative), path traversal <code>x</code> on every parent directory, <code>unlink()</code> needs dir <code>w</code>.</span></div>
</div>

<h3>🎯 Goals and done-when</h3>
<p>After completing this lab, you can confidently say:</p>
<ul>
<li>I can read any 10-character mode string and 4-digit octal number, predict why an owner can be blocked by <code>r--rwxrwx</code>, and explain how <code>r</code>, <code>w</code>, and <code>x</code> work on directories versus files.</li>
<li>I can recover cleanly from an accidental <code>chmod -R 755</code> using <code>find -type d</code> and <code>find -type f</code>, lock down <code>.env</code> and SSH keys, and compute exact new-file modes for any <code>umask</code> (including bitwise masks like <code>033</code>).</li>
<li>I can configure and verify sticky-bit directories (<code>1777</code>), recognize uppercase <code>S</code>/<code>T</code> warnings and the POSIX ACL <code>mask</code> trap, and audit a server's setuid binary scan against a clean baseline.</li>
<li>I can audit <code>/etc/passwd</code>, <code>/etc/group</code>, and <code>/etc/sudoers.d/</code> rules to spot UID 0 backdoors, <code>usermod -G</code> group-wipe accidents, and insecure <code>sudoers</code> entries.</li>
<li>I can apply the 6-step diagnostic workflow to distinguish bit permissions (<code>EACCES</code> 13), ownership/immutable errors (errno 1 / <code>Operation not permitted</code>), read-only mounts (<code>EROFS</code> 30), CRLF shebangs, and AppArmor/SELinux denials — fixing ONE exact root cause instead of running <code>sudo</code> or <code>chmod 777</code>.</li>
</ul>
<div class="callout ok"><p><strong>Overall lab done-when:</strong></p>
<ul>
<li>In Task 1: <code>t1-model/release-note.txt</code> has <code>2</code> lines (mode <code>0677</code>), <code>t1-model/vault</code> is restored to <code>0755</code> after reading <code>LABFLOW_STAGE_DEMO_CODE=LF-2026-OK</code>, <code>t1-model/readonly-demo/locked.conf</code> is deleted despite <code>0444</code>, and <code>t1-model/path-maze/zone/gate/db.yml</code> prints <code>db_host: pg-staging.internal</code> after changing ONLY <code>t1-model/path-maze/zone</code>.</li>
<li>In Task 2: <code>ruined-app</code> is recovered cleanly (<code>0755</code> dirs &amp; <code>deploy.sh</code>, <code>0644</code> data files, <code>0600</code> <code>.env</code>), <code>ssh-keys</code> matches OpenSSH rules (<code>0700</code> / <code>0600</code> / <code>0644</code> / <code>0600</code>), <code>umask 033</code> produces <code>0644</code> file &amp; <code>0744</code> dir, and under <code>umask 077</code>, <code>chmod +x</code> yields <code>0700</code> while <code>chmod a+x</code> yields <code>0711</code>.</li>
<li>In Task 3: <code>t3-special-bits/scratch</code> is <code>drwxrwxrwt 1777</code> with <code>test.tmp</code> created; <code>comm -23</code> flags <code>/srv/labflow/bin/node-helper</code> and <code>/tmp/.cache-sh</code>; all 4 special-bit/ACL anomalies in <code>snapshots/special-bits-audit.txt</code> are isolated.</li>
<li>In Task 4: <code>awk</code> catches rogue UID 0 user <code>maint</code>, <code>comm -23</code> flags the 3 groups <code>deploy</code> lost (<code>developers</code>, <code>docker</code>, <code>sudo</code>), and only rule <code>R1</code> passes the <code>sudoers</code> audit.</li>
<li>In Task 5 &amp; Task 6: all 3 live local cases succeed (<code>db.yml</code> readable, <code>run-job.sh</code> runs, <code>win-deploy-fixed.sh</code> runs cleanly after stripping CR), all 4 server tickets are classified, and your fixed <code>scripts/harden-broken.sh</code> exits <code>0</code> under <code>set -euo pipefail</code> passing all 4 independent verification checks.</li>
</ul></div>

<h3>🧰 Setup</h3>
<p><strong>Platform compatibility:</strong> All 6 hands-on tasks run on both <strong>macOS</strong> (<code>/bin/bash</code> 3.2.57, BSD <code>stat -f</code>, BSD <code>chmod</code>, APFS) and <strong>Ubuntu / WSL2</strong> (checked on 26.04: <code>bash</code> 5.3, and coreutils there are the Rust rewrite <em>uutils</em> 0.10; 24.04 ships <code>bash</code> 5.2 and GNU coreutils 9.4 — both use <code>stat -c</code>). Watch five real OS differences handled explicitly in this lab: (1) <strong>octal mode inspection &amp; error wording</strong>: Ubuntu uses <code>stat -c '%A %04a %n'</code> whereas macOS uses <code>stat -f '%Sp %Mp%Lp %N'</code> (note that <code>%Lp</code> alone prints only 3 digits, omitting the 4th special-bit digit!) — the starter kit provides a 6-line portable wrapper <code>bin/show-mode.sh</code> so permission modes match on both systems, while the error wording of <code>ls</code>/<code>stat</code>/<code>touch</code> differs from system to system (for example, for the same blocked folder Ubuntu 26.04 prints <code>stat: cannot statx '…': Permission denied</code>, while macOS prints <code>stat: …: stat: Permission denied</code>); (2) <strong>path walking</strong>: Ubuntu has <code>namei -l</code> while macOS does not — <code>bin/walk-path.sh</code> implements the portable <code>while [ "$p" != "." ]</code> loop from Lesson 4.5; (3) <strong>setgid on directories &amp; <code>chmod 775</code></strong>: on macOS BSD semantics, new files always inherit the directory's group even without <code>setgid</code>, and <code>chmod 775</code> strips <code>setgid</code> (and sandboxed/restricted mounts strip <code>setuid</code>/<code>setgid</code>), whereas GNU Linux preserves <code>setgid</code> on directories unless you pass <code>g-s</code> or <code>00775</code>; (4) <strong>login <code>umask</code></strong>: Ubuntu normal users get <code>0002</code> via <code>pam_umask</code> (user private groups) while macOS and Linux <code>root</code> get <code>022</code> — <code>chuan-bi.sh</code> sets <code>umask 022</code> explicitly so initial directory modes are <code>0755</code> on both systems, and Tasks 2–3 always set <code>umask</code> inside subshells <code>(umask …)</code>; and (5) <strong>Linux-only root/kernel commands</strong> (<code>useradd</code>, <code>usermod</code>, <code>visudo</code>, <code>setfacl</code>/<code>getfacl</code>, <code>namei -l</code>, <code>lsattr</code>, <code>findmnt</code>) are audited safely here via Ubuntu snapshots and collected in the <strong>🐧 Linux only</strong> section at the end of Tasks. Every expected-output block of Tasks 1–6 below comes from a real run on <strong>Ubuntu 26.04 (WSL2), <code>bash</code> 5.3, normal account, no <code>sudo</code></strong>; the same scripts were also run on macOS, where only the wording of the error lines changes.</p>
<p>If your macOS terminal opens in <code>zsh</code> (prompt ends with <code>%</code>), switch to <code>bash</code> first before starting. Keep your workspace inside <code>~/lab-lnx-4</code> on Ubuntu/WSL (never under <code>/mnt/c/…</code> on WSL, where Windows NTFS ignores normal Linux <code>chmod</code> bits unless metadata mount is enabled). Zero <code>sudo</code> is needed anywhere in Tasks 1–6.</p>

<p><strong>1. Build the complete starter kit locally.</strong> Copy and run this single block — it creates <code>~/lab-lnx-4-setup</code> containing the exact two starter scripts (<code>harden-broken.sh</code> and <code>chuan-bi.sh</code>):</p>
<pre><code class="language-bash">mkdir -p ~/lab-lnx-4-setup &amp;&amp; cd ~/lab-lnx-4-setup

cat &gt; harden-broken.sh &lt;&lt;'HARDEN_BROKEN_EOF'
#!/bin/bash
# Script siet quyen staging BI HONG (co y) cho Nhiem vu 6 — Lab Chuong 4
# Chay tu thu muc goc cua lab (vd: bash scripts/harden-broken.sh) de nhin 4 loi that,
# roi tu chan doan va sua cho den khi vuot qua ca 4 tieu chi kiem tra!

SCRIPT_DIR="$(cd "$(dirname "$0")" &amp;&amp; pwd)"
LAB_DIR="$(cd "$SCRIPT_DIR/.." &amp;&amp; pwd)"
cd "$LAB_DIR" || exit 1

echo "=== Bat dau siet quyen staging LabFlow v2.1 ==="

# TODO 1: sau khi chay, staging/release/.env va package.json van co bit chay (0755)
# va .env bi nguoi khac doc duoc (khong phai 0600)
chmod -R 755 staging/release
chmod -R u=rwX,go=rX staging/release

# Khong phai moi loi deu gan nhan TODO — doc ky output loi ben duoi de tu chan doan:
chmod 644 staging/web/api/health.json 2&gt;/dev/null || true
echo "--- Kiem tra doc staging/web/api/health.json ---"
cat staging/web/api/health.json || true

# TODO 2: kiem toan SSH bao staging/ssh-sim/ qua mo (can 0700 cho thu muc,
# 0600 cho id_ed25519 va authorized_keys, 0644 cho id_ed25519.pub)
chmod 755 staging/ssh-sim
chmod 644 staging/ssh-sim/id_ed25519 staging/ssh-sim/id_ed25519.pub staging/ssh-sim/authorized_keys

echo "--- Kiem tra ghi file tam vao staging/scratch ---"
chmod 1666 staging/scratch
touch staging/scratch/probe.tmp || true
if [ -f staging/scratch/probe.tmp ]; then
  echo "probe.tmp da duoc tao thanh cong trong staging/scratch"
fi

echo "--- Bang che do hien tai sau khi chay script ---"
bash bin/show-mode.sh &#92;
  staging/release/.env &#92;
  staging/release/package.json &#92;
  staging/release/public/logo.png &#92;
  staging/release/scripts/deploy.sh &#92;
  staging/web/api &#92;
  staging/ssh-sim &#92;
  staging/ssh-sim/id_ed25519 &#92;
  staging/ssh-sim/id_ed25519.pub &#92;
  staging/ssh-sim/authorized_keys &#92;
  staging/scratch

echo "=== Ket thuc siet quyen ==="
HARDEN_BROKEN_EOF

cat &gt; chuan-bi.sh &lt;&lt;'CHUAN_BI_EOF'
#!/bin/bash
# Dung moi truong thu hanh co lap cho Lab Chuong 4 (macOS bash 3.2 &amp; Ubuntu bash 5)
# Cach dung: bash chuan-bi.sh [thu-muc-dich]
# Mac dinh: tao thu muc ./lab ngay canh script nay (tren may hoc ban co the truyen ~/lab-lnx-4).

set -eu
umask 022

SCRIPT_DIR="$(cd "$(dirname "$0")" &amp;&amp; pwd)"
LAB_DIR="&#36;{1:-$SCRIPT_DIR/lab}"

# Rao an toan: khong bao gio xoa /, $HOME hay thu muc ngoai ten lab
case "$LAB_DIR" in
  ""|"/"|"$HOME"|"$HOME/")
    echo "Loi an toan: thu muc dich khong hop le: $LAB_DIR" &gt;&amp;2
    exit 1
    ;;
  */lab|*/lab-lnx-4|lab|lab-lnx-4)
    ;;
  *)
    echo "Loi an toan: ten thu muc dich phai ket thuc bang /lab hoac /lab-lnx-4 (nhan: $LAB_DIR)" &gt;&amp;2
    exit 1
    ;;
esac

if [ -d "$LAB_DIR" ]; then
  chmod -R u+rwX "$LAB_DIR" 2&gt;/dev/null || true
  rm -rf "&#36;{LAB_DIR:?}"
fi

mkdir -p &#92;
  "$LAB_DIR/bin" &#92;
  "$LAB_DIR/scripts" &#92;
  "$LAB_DIR/snapshots" &#92;
  "$LAB_DIR/t1-model/vault" &#92;
  "$LAB_DIR/t1-model/readonly-demo" &#92;
  "$LAB_DIR/t1-model/path-maze/zone/gate" &#92;
  "$LAB_DIR/t2-chmod-umask/clean-app/config" &#92;
  "$LAB_DIR/t2-chmod-umask/clean-app/scripts" &#92;
  "$LAB_DIR/t2-chmod-umask/ruined-app/config" &#92;
  "$LAB_DIR/t2-chmod-umask/ruined-app/scripts" &#92;
  "$LAB_DIR/t2-chmod-umask/ssh-keys" &#92;
  "$LAB_DIR/t2-chmod-umask/umask-lab" &#92;
  "$LAB_DIR/t3-special-bits/scratch" &#92;
  "$LAB_DIR/t3-special-bits/team-shared" &#92;
  "$LAB_DIR/t5-diagnose/case-a/srv/labflow/config" &#92;
  "$LAB_DIR/t5-diagnose/case-b" &#92;
  "$LAB_DIR/t5-diagnose/case-c" &#92;
  "$LAB_DIR/staging/release/public" &#92;
  "$LAB_DIR/staging/release/scripts" &#92;
  "$LAB_DIR/staging/web/api" &#92;
  "$LAB_DIR/staging/ssh-sim" &#92;
  "$LAB_DIR/staging/scratch"

# 0. Cong cu tro giup di dong (in che do 10 ky tu + 4 chu so thong nhat tren macOS BSD va Ubuntu GNU)
cat &gt; "$LAB_DIR/bin/show-mode.sh" &lt;&lt;'EOF'
#!/bin/bash
# In 10 ky tu quyen + 4 chu so he tam + ten duong dan (di dong macOS &amp; Linux)
set -eu
for target in "$@"; do
  case "$(uname -s)" in
    Darwin) stat -f '%Sp %Mp%Lp %N' "$target" ;;
    *)      stat -c '%A %04a %n' "$target" ;;
  esac
done
EOF
chmod 755 "$LAB_DIR/bin/show-mode.sh"

cat &gt; "$LAB_DIR/bin/walk-path.sh" &lt;&lt;'EOF'
#!/bin/bash
# Di doc tung thanh phan cua mot duong dan tuong doi (thay namei -l tren macOS)
set -eu
target="&#36;{1:?Can truyen duong dan tuong doi trong lab}"
p="$target"
parts=""
while [ "$p" != "." ] &amp;&amp; [ "$p" != "/" ]; do
  if [ -z "$parts" ]; then
    parts="$p"
  else
    parts="$p
$parts"
  fi
  p="$(dirname "$p")"
done
printf '%s&#92;n' "$parts" | while IFS= read -r item; do
  bash bin/show-mode.sh "$item" 2&gt;&amp;1 || true
done
EOF
chmod 755 "$LAB_DIR/bin/walk-path.sh"

# 1. Du lieu Nhiem vu 1 (Bai 4.1: mo hinh 10 ky tu, khong cong don, rwx tren thu muc, unlink, path traversal)
cat &gt; "$LAB_DIR/t1-model/deploy.sh" &lt;&lt;'EOF'
#!/bin/bash
echo "LabFlow deploy OK"
EOF
chmod 754 "$LAB_DIR/t1-model/deploy.sh"

echo "LabFlow v2.1 release note" &gt; "$LAB_DIR/t1-model/release-note.txt"
chmod 477 "$LAB_DIR/t1-model/release-note.txt"

echo "LABFLOW_STAGE_DEMO_CODE=LF-2026-OK" &gt; "$LAB_DIR/t1-model/vault/api-token.txt"
chmod 644 "$LAB_DIR/t1-model/vault/api-token.txt"
chmod 100 "$LAB_DIR/t1-model/vault"

echo "env=staging" &gt; "$LAB_DIR/t1-model/readonly-demo/locked.conf"
chmod 444 "$LAB_DIR/t1-model/readonly-demo/locked.conf"
chmod 755 "$LAB_DIR/t1-model/readonly-demo"

echo "db_host: pg-staging.internal" &gt; "$LAB_DIR/t1-model/path-maze/zone/gate/db.yml"
chmod 644 "$LAB_DIR/t1-model/path-maze/zone/gate/db.yml"
chmod 755 "$LAB_DIR/t1-model/path-maze/zone/gate"
chmod 644 "$LAB_DIR/t1-model/path-maze/zone"

# 2. Du lieu Nhiem vu 2 (Bai 4.2: chmod he tam/ky hieu, chu X hoa truoc va sau tai nan -R 755, SSH, umask)
for appdir in "$LAB_DIR/t2-chmod-umask/clean-app" "$LAB_DIR/t2-chmod-umask/ruined-app"; do
  echo "port: 4000" &gt; "$appdir/config/app.yml"
  echo '{"name":"labflow-api","version":"2.1.0"}' &gt; "$appdir/package.json"
  printf 'PNG_DEMO_HEADER&#92;n' &gt; "$appdir/logo.png"
  printf '#!/bin/bash&#92;necho "deploying labflow"&#92;n' &gt; "$appdir/scripts/deploy.sh"
  echo "APP_ENV=staging" &gt; "$appdir/.env"
done

chmod 755 "$LAB_DIR/t2-chmod-umask/clean-app" "$LAB_DIR/t2-chmod-umask/clean-app/config" "$LAB_DIR/t2-chmod-umask/clean-app/scripts"
chmod 644 "$LAB_DIR/t2-chmod-umask/clean-app/config/app.yml" "$LAB_DIR/t2-chmod-umask/clean-app/package.json" "$LAB_DIR/t2-chmod-umask/clean-app/logo.png"
chmod 755 "$LAB_DIR/t2-chmod-umask/clean-app/scripts/deploy.sh"
chmod 600 "$LAB_DIR/t2-chmod-umask/clean-app/.env"

# Gia lap dong doi da lo chay chmod -R 755 len ruined-app
chmod -R 755 "$LAB_DIR/t2-chmod-umask/ruined-app"

# Gia lap thu muc SSH bi sai quyen
echo "DEMO_SSH_PRIVATE_KEY_PLACEHOLDER_NOT_REAL" &gt; "$LAB_DIR/t2-chmod-umask/ssh-keys/id_ed25519"
echo "ssh-ed25519 AAAADEMO_PUBKEY labflow@staging" &gt; "$LAB_DIR/t2-chmod-umask/ssh-keys/id_ed25519.pub"
echo "ssh-ed25519 AAAADEMO_CI deploy@github-actions" &gt; "$LAB_DIR/t2-chmod-umask/ssh-keys/authorized_keys"
chmod 755 "$LAB_DIR/t2-chmod-umask/ssh-keys"
chmod 644 "$LAB_DIR/t2-chmod-umask/ssh-keys/id_ed25519" "$LAB_DIR/t2-chmod-umask/ssh-keys/id_ed25519.pub"
chmod 664 "$LAB_DIR/t2-chmod-umask/ssh-keys/authorized_keys"

# 3. Du lieu Nhiem vu 3 (Bai 4.3: bit dinh 1777/1666, thu muc dung chung, anh chup SUID/setgid/ACL tu Ubuntu)
chmod 755 "$LAB_DIR/t3-special-bits/scratch"
chmod 775 "$LAB_DIR/t3-special-bits/team-shared"

cat &gt; "$LAB_DIR/snapshots/suid-baseline.txt" &lt;&lt;'EOF'
/usr/bin/chfn
/usr/bin/chsh
/usr/bin/gpasswd
/usr/bin/mount
/usr/bin/newgrp
/usr/bin/passwd
/usr/bin/su
/usr/bin/sudo
/usr/bin/umount
EOF

cat &gt; "$LAB_DIR/snapshots/suid-scan.txt" &lt;&lt;'EOF'
/srv/labflow/bin/node-helper
/tmp/.cache-sh
/usr/bin/chfn
/usr/bin/chsh
/usr/bin/gpasswd
/usr/bin/mount
/usr/bin/newgrp
/usr/bin/passwd
/usr/bin/su
/usr/bin/sudo
/usr/bin/umount
EOF

cat &gt; "$LAB_DIR/snapshots/special-bits-audit.txt" &lt;&lt;'EOF'
drwxrwsr-x 2 root developers 4096 Oct 20 09:00 /srv/labflow/shared
drwxrwxrwt 2 root root 4096 Oct 20 09:00 /srv/labflow/tmp
drw-rwSr-- 2 root developers 4096 Oct 20 09:01 /srv/labflow/reports
drw-rw-rwT 2 root root 4096 Oct 20 09:01 /srv/labflow/cache
drwxrwxrwx 2 root developers 4096 Oct 20 09:02 /srv/labflow/dropbox
-rwsr-xr-x 1 root root 512 Oct 20 09:03 /srv/labflow/scripts/backup.sh
drwxr-x---+ 2 khanh khanh 4096 Oct 20 09:04 /srv/labflow/uploads
EOF

cat &gt; "$LAB_DIR/snapshots/getfacl-uploads.txt" &lt;&lt;'EOF'
# file: srv/labflow/uploads
# owner: khanh
# group: khanh
user::rwx
user:www-data:rwx               #effective:r-x
group::r-x
mask::r-x
other::---
EOF

# 4. Du lieu Nhiem vu 4 (Bai 4.4: anh chup /etc/passwd, /etc/group, tai nan usermod -G, luat sudoers)
cat &gt; "$LAB_DIR/snapshots/passwd.txt" &lt;&lt;'EOF'
root:x:0:0:root:/root:/bin/bash
daemon:x:1:1:daemon:/usr/sbin:/usr/sbin/nologin
www-data:x:33:33:www-data:/var/www:/usr/sbin/nologin
postgres:x:114:120:PostgreSQL administrator:/var/lib/postgresql:/bin/bash
labflow:x:998:998:LabFlow API service:/nonexistent:/usr/sbin/nologin
khanh:x:1000:1000:Khanh Le:/home/khanh:/bin/bash
deploy:x:1001:1001:CI Deploy User:/home/deploy:/bin/bash
intern:x:1002:1002:OJT Intern:/home/intern:/bin/bash
maint:x:0:0:Temporary Maintenance:/root:/bin/bash
EOF

cat &gt; "$LAB_DIR/snapshots/group.txt" &lt;&lt;'EOF'
root:x:0:
sudo:x:27:khanh,deploy
www-data:x:33:
docker:x:997:khanh,deploy
labflow:x:998:
khanh:x:1000:
deploy:x:1001:
intern:x:1002:
developers:x:1005:khanh,deploy,intern
webread:x:1006:www-data
EOF

cat &gt; "$LAB_DIR/snapshots/group-after-accident.txt" &lt;&lt;'EOF'
root:x:0:
sudo:x:27:khanh
www-data:x:33:
docker:x:997:khanh
labflow:x:998:
khanh:x:1000:
deploy:x:1001:
intern:x:1002:
developers:x:1005:khanh,intern
webread:x:1006:www-data,deploy
EOF

cat &gt; "$LAB_DIR/snapshots/sudoers-draft.rules" &lt;&lt;'EOF'
R1|deploy ALL=(root) NOPASSWD: /usr/bin/systemctl restart labflow-api
R2|deploy ALL=(root) NOPASSWD /usr/bin/systemctl status labflow-api
R3|deploy ALL=(root) NOPASSWD: systemctl reload nginx
R4|intern ALL=(root) NOPASSWD: ALL
R5|%developers ALL=(root) /usr/bin/vim /etc/nginx/nginx.conf
EOF

# 5. Du lieu Nhiem vu 5 (Bai 4.5: 3 ca song trong lab + 4 phieu su co may chu trong snapshot)
echo "database_url=postgres://labflow@localhost:5432/labflow" &gt; "$LAB_DIR/t5-diagnose/case-a/srv/labflow/config/db.yml"
chmod 644 "$LAB_DIR/t5-diagnose/case-a/srv/labflow/config/db.yml"
chmod 755 "$LAB_DIR/t5-diagnose/case-a/srv/labflow/config"
chmod 600 "$LAB_DIR/t5-diagnose/case-a/srv/labflow"

cat &gt; "$LAB_DIR/t5-diagnose/case-b/run-job.sh" &lt;&lt;'EOF'
#!/bin/bash
echo "LabFlow nightly cleanup OK"
EOF
chmod 644 "$LAB_DIR/t5-diagnose/case-b/run-job.sh"

printf '#!/bin/bash&#92;r&#92;necho "LabFlow deploy helper OK"&#92;r&#92;n' &gt; "$LAB_DIR/t5-diagnose/case-c/win-deploy.sh"
chmod 755 "$LAB_DIR/t5-diagnose/case-c/win-deploy.sh"

cat &gt; "$LAB_DIR/snapshots/incident-tickets.log" &lt;&lt;'EOF'
[TICKET-1] service=mysqld err="Permission denied" detail="audit: type=1400 apparmor=DENIED operation=open profile=/usr/sbin/mysqld name=/srv/backup/dump.sql requested_mask=r"
[TICKET-2] service=root-ops err="errno=1" detail="lsattr /etc/labflow/app.conf -&gt; ----i----------------- /etc/labflow/app.conf"
[TICKET-3] service=api-log err="Read-only file system" detail="findmnt -O ro -&gt; / overlay ro,relatime"
[TICKET-4] service=ci-tmp err="Permission denied exit=126" detail="mount /tmp -&gt; tmpfs on /tmp (rw,nosuid,nodev,noexec); sh /tmp/probe.sh succeeds"
EOF

# 6. Du lieu Nhiem vu 6 (Bai tong hop: sua scripts/harden-broken.sh)
echo "APP_ENV=staging" &gt; "$LAB_DIR/staging/release/.env"
echo '{"name":"labflow-api","version":"2.1.0"}' &gt; "$LAB_DIR/staging/release/package.json"
printf 'PNG_DEMO_HEADER&#92;n' &gt; "$LAB_DIR/staging/release/public/logo.png"
cat &gt; "$LAB_DIR/staging/release/scripts/deploy.sh" &lt;&lt;'EOF'
#!/bin/bash
echo "Staging deploy script ready"
EOF
chmod 600 "$LAB_DIR/staging/release/.env"
chmod 644 "$LAB_DIR/staging/release/package.json" "$LAB_DIR/staging/release/public/logo.png"
chmod 755 "$LAB_DIR/staging/release/scripts/deploy.sh"

echo '{"status":"ok","service":"labflow"}' &gt; "$LAB_DIR/staging/web/api/health.json"
chmod 644 "$LAB_DIR/staging/web/api/health.json"
chmod 644 "$LAB_DIR/staging/web/api"

echo "DEMO_SSH_PRIVATE_KEY_PLACEHOLDER_NOT_REAL" &gt; "$LAB_DIR/staging/ssh-sim/id_ed25519"
echo "ssh-ed25519 AAAADEMO_PUBKEY labflow@staging" &gt; "$LAB_DIR/staging/ssh-sim/id_ed25519.pub"
echo "ssh-ed25519 AAAADEMO_CI deploy@github-actions" &gt; "$LAB_DIR/staging/ssh-sim/authorized_keys"
chmod 755 "$LAB_DIR/staging/ssh-sim"
chmod 644 "$LAB_DIR/staging/ssh-sim/id_ed25519" "$LAB_DIR/staging/ssh-sim/id_ed25519.pub"
chmod 664 "$LAB_DIR/staging/ssh-sim/authorized_keys"

chmod 1666 "$LAB_DIR/staging/scratch"

cp "$SCRIPT_DIR/harden-broken.sh" "$LAB_DIR/scripts/harden-broken.sh"
chmod 755 "$LAB_DIR/scripts/harden-broken.sh"

echo "Da dung san tap Lab Chuong 4 tai: $LAB_DIR"
CHUAN_BI_EOF

bash chuan-bi.sh ~/lab-lnx-4 &amp;&amp; cd ~/lab-lnx-4</code></pre>
<div class="callout warn"><p><strong>Warning before re-running <code>chuan-bi.sh</code>:</strong> Running <code>bash ~/lab-lnx-4-setup/chuan-bi.sh ~/lab-lnx-4</code> again executes <code>rm -rf ~/lab-lnx-4</code> and wipes all your completed work in Tasks 1–6. Whenever you need a fresh untouched copy (for example, to test an audit script against the original broken staging tree in the Extra challenge), build it in a separate folder instead: <code>bash ~/lab-lnx-4-setup/chuan-bi.sh /tmp/thu/lab</code>.</p></div>

<p><strong>2. Starter directory tree inside <code>~/lab-lnx-4</code>:</strong></p>
<pre><code class="language-text">~/lab-lnx-4/
├── bin/               show-mode.sh, walk-path.sh (portable macOS/Ubuntu helpers)
├── scripts/           harden-broken.sh (Task 6 — 4 real bugs: 2 TODO, 2 unmarked)
├── snapshots/         Ubuntu 24.04 VPS audit snapshots (passwd, group, sudoers, SUID, ACL, tickets)
├── t1-model/          deploy.sh (754), release-note.txt (477), vault/ (100), readonly-demo/, path-maze/
├── t2-chmod-umask/    clean-app/, ruined-app/ (post -R 755), ssh-keys/, umask-lab/
├── t3-special-bits/   scratch/, team-shared/
├── t5-diagnose/       case-a/ (blocked dir), case-b/ (no x), case-c/ (CRLF script)
└── staging/           release/, web/api/, ssh-sim/, scratch/</code></pre>

<h3>🛠 Tasks</h3>

<h4>Task 1 — Read the 10 characters and prove how the kernel checks rwx on files vs directories</h4>
<p><strong>Why this step:</strong> Half of all "Permission denied" confusion vanishes once you internalize three facts from <a href="/courses/linux-bash/learn?lessonSlug=lnx-4-1-mo-hinh-quyen">Lesson 4.1</a>: (1) the kernel checks only the <em>first</em> matching class (Owner → Group → Other) and never adds permissions across classes; (2) on a directory, <code>r</code> lists names, <code>w</code> creates/deletes/renames entries, and <code>x</code> lets you traverse through it; and (3) every single parent directory along a path needs <code>x</code>.</p>
<p><strong>What to do:</strong> Run from inside <code>~/lab-lnx-4</code>. Inspect <code>t1-model/deploy.sh</code>, <code>release-note.txt</code>, and <code>vault</code> (also try raw <code>stat -f '%Sp %Mp%Lp %N'</code> on macOS or <code>stat -c '%A %04a %n'</code> on Ubuntu). Then prove all four kernel behaviors, completing <strong>TODO 1A</strong> and <strong>TODO 1B</strong> yourself:</p>
<pre><code class="language-bash"># 1. Read 10-char mode strings and 4-digit octal numbers
bash bin/show-mode.sh t1-model/deploy.sh t1-model/release-note.txt t1-model/vault

# 2. Prove non-cumulative matching: file is 0477 (r--rwxrwx) — owner still cannot append!
bash -c 'echo "extra line" &gt;&gt; t1-model/release-note.txt' 2&gt;&amp;1 || true
# TODO 1A: grant write permission ONLY to the owner of t1-model/release-note.txt
# (do not touch group/other), then append "extra line", print line count, and show its mode.

# 3. Execute-only directory 0100 (d--x------): ls fails, yet cat of a known filename succeeds!
ls t1-model/vault 2&gt;&amp;1 || true
cat t1-model/vault/api-token.txt
chmod 755 t1-model/vault
bash bin/show-mode.sh t1-model/vault

# 4. Deleting a file edits the DIRECTORY (unlink), not the file: 0444 inside 0755 dir
bash bin/show-mode.sh t1-model/readonly-demo t1-model/readonly-demo/locked.conf
rm -f t1-model/readonly-demo/locked.conf
test ! -e t1-model/readonly-demo/locked.conf &amp;&amp; echo "locked.conf da bi xoa du mang che do 0444"

# 5. Every path component needs x: read fails even though db.yml is 0644!
cat t1-model/path-maze/zone/gate/db.yml 2&gt;&amp;1 || true
bash bin/walk-path.sh t1-model/path-maze/zone/gate/db.yml
# TODO 1B: change ONE permission bit on the blocked parent directory ONLY (do not touch db.yml),
# then cat t1-model/path-maze/zone/gate/db.yml and inspect both the directory and db.yml.</code></pre>
<p><strong>Expected output (real run on Ubuntu 26.04; on macOS the modes are identical and only the error wording differs — e.g. <code>ls: t1-model/vault: Permission denied</code>; header lines <code>=== … ===</code> were added by us to mark each part, your terminal will not print them):</strong></p>
<div class="out">=== 1. Doc 10 ky tu va che do he tam ===
-rwxr-xr-- 0754 t1-model/deploy.sh
-r--rwxrwx 0477 t1-model/release-note.txt
d--x------ 0100 t1-model/vault
=== 2. Quy tac khong cong don: chu file 477 (r--rwxrwx) khong ghi duoc ===
bash: line 1: t1-model/release-note.txt: Permission denied
2
-rw-rwxrwx 0677 t1-model/release-note.txt
=== 3. Thu muc 100 (d--x------): ls bi tu choi, cat biet ten van doc duoc ===
ls: cannot open directory 't1-model/vault': Permission denied
LABFLOW_STAGE_DEMO_CODE=LF-2026-OK
drwxr-xr-x 0755 t1-model/vault
=== 4. Xoa file la sua THU MUC (unlink): file 444 trong thu muc 755 van bi xoa ===
drwxr-xr-x 0755 t1-model/readonly-demo
-r--r--r-- 0444 t1-model/readonly-demo/locked.conf
locked.conf da bi xoa du mang che do 0444
=== 5. Moi thanh phan tren duong dan can bit x ===
cat: t1-model/path-maze/zone/gate/db.yml: Permission denied
drwxr-xr-x 0755 t1-model
drwxr-xr-x 0755 t1-model/path-maze
drw-r--r-- 0644 t1-model/path-maze/zone
stat: cannot statx 't1-model/path-maze/zone/gate': Permission denied
stat: cannot statx 't1-model/path-maze/zone/gate/db.yml': Permission denied
db_host: pg-staging.internal
drwxr--r-- 0744 t1-model/path-maze/zone
-rw-r--r-- 0644 t1-model/path-maze/zone/gate/db.yml</div>
<p><strong>Done when:</strong> Appending to <code>release-note.txt</code> first fails with <code>Permission denied</code> and succeeds (<code>2</code> lines, mode <code>0677</code>) after TODO 1A; <code>ls t1-model/vault</code> fails while <code>cat t1-model/vault/api-token.txt</code> prints <code>LABFLOW_STAGE_DEMO_CODE=LF-2026-OK</code>; <code>locked.conf</code> is removed despite <code>0444</code>; and <code>cat t1-model/path-maze/zone/gate/db.yml</code> prints <code>db_host: pg-staging.internal</code> after changing only <code>t1-model/path-maze/zone</code> (<code>0744</code>) while <code>db.yml</code> remains <code>0644</code>.</p>

<h4>Task 2 — Master chmod (octal, symbolic, capital X), recover from chmod -R 755, and prove umask</h4>
<p><strong>Why this step:</strong> <a href="/courses/linux-bash/learn?lessonSlug=lnx-4-2-chmod-chown-umask">Lesson 4.2</a> warns about three mistakes every developer makes at least once: running <code>chmod -R 755</code> (making images and <code>.env</code> executable), believing capital <code>X</code> can undo an already-set execute bit (or forgetting that <code>go=rX</code> widens <code>.env</code> from <code>600</code> to <code>644</code>!), and computing <code>umask</code> by arithmetic subtraction instead of bitwise clearing. You will prove all three live — plus lock down an SSH folder to OpenSSH's standard permissions.</p>
<p><strong>What to do:</strong> Complete <strong>TODO 2A</strong> (clean recovery of <code>ruined-app</code> + SSH hardening) and <strong>TODO 2B</strong> (live <code>umask</code> sweep including <code>033</code>, plus <code>+x</code> vs <code>a+x</code> under <code>umask 077</code>):</p>
<pre><code class="language-bash"># 1. Capital X BEFORE an accident (clean-app): dirs &amp; deploy.sh get x, data files stay 0644
# Watch out: go=rX also widened .env from 0600 to 0644 — you must re-tighten secrets!
chmod -R u=rwX,go=rX t2-chmod-umask/clean-app
bash bin/show-mode.sh t2-chmod-umask/clean-app/config t2-chmod-umask/clean-app/config/app.yml &#92;
  t2-chmod-umask/clean-app/package.json t2-chmod-umask/clean-app/logo.png &#92;
  t2-chmod-umask/clean-app/scripts/deploy.sh t2-chmod-umask/clean-app/.env
chmod 600 t2-chmod-umask/clean-app/.env
bash bin/show-mode.sh t2-chmod-umask/clean-app/.env

# 2. Capital X AFTER chmod -R 755 (ruined-app): every file ALREADY has x, so X keeps x on all 5 files!
chmod -R u=rwX,go=rX t2-chmod-umask/ruined-app
find t2-chmod-umask/ruined-app -type f -perm -u+x | LC_ALL=C sort

# TODO 2A:
# (a) Reset t2-chmod-umask/ruined-app cleanly: all directories 755, all regular files 644,
#     then restore 755 ONLY on scripts/deploy.sh and 600 on .env.
# (b) Harden t2-chmod-umask/ssh-keys/ to OpenSSH standard permissions:
#     directory 700, id_ed25519 and authorized_keys 600, id_ed25519.pub 644.
# Verify both with bin/show-mode.sh.

# TODO 2B:
# (a) In subshells so your current shell umask stays untouched, loop m over: 022 077 002 027 033
#     and create t2-chmod-umask/umask-lab/f$m (file) and d$m (dir). Show all 10 modes.
# (b) In one subshell with umask 077, create p-plus.sh and p-all.sh; run chmod +x on p-plus.sh
#     and chmod a+x on p-all.sh. Show both modes to prove +x respects umask while a+x ignores it.</code></pre>
<p><strong>Expected output (header lines <code>=== … ===</code> and label lines like <code>Sau chmod -R …</code> were added by us to mark each part, your terminal will not print them):</strong></p>
<div class="out">=== 1. Chu X hoa TRUOC tai nan (tren clean-app) ===
Sau chmod -R u=rwX,go=rX (chu y .env bi mo thanh 0644):
drwxr-xr-x 0755 t2-chmod-umask/clean-app/config
-rw-r--r-- 0644 t2-chmod-umask/clean-app/config/app.yml
-rw-r--r-- 0644 t2-chmod-umask/clean-app/package.json
-rw-r--r-- 0644 t2-chmod-umask/clean-app/logo.png
-rwxr-xr-x 0755 t2-chmod-umask/clean-app/scripts/deploy.sh
-rw-r--r-- 0644 t2-chmod-umask/clean-app/.env
-rw------- 0600 t2-chmod-umask/clean-app/.env
=== 2. Tai nan chmod -R 755 tren ruined-app: vi sao u=rwX,go=rX KHONG cuu duoc ===
File thuong van con bit x sau u=rwX,go=rX:
t2-chmod-umask/ruined-app/.env
t2-chmod-umask/ruined-app/config/app.yml
t2-chmod-umask/ruined-app/logo.png
t2-chmod-umask/ruined-app/package.json
t2-chmod-umask/ruined-app/scripts/deploy.sh
=== 3. Khoi phuc sach ruined-app bang find -type d / -type f ===
drwxr-xr-x 0755 t2-chmod-umask/ruined-app/config
-rw-r--r-- 0644 t2-chmod-umask/ruined-app/config/app.yml
-rw-r--r-- 0644 t2-chmod-umask/ruined-app/package.json
-rw-r--r-- 0644 t2-chmod-umask/ruined-app/logo.png
-rwxr-xr-x 0755 t2-chmod-umask/ruined-app/scripts/deploy.sh
-rw------- 0600 t2-chmod-umask/ruined-app/.env
=== 4. Siet quyen thu muc SSH (700 / 600 / 644 / 600) ===
drwx------ 0700 t2-chmod-umask/ssh-keys
-rw------- 0600 t2-chmod-umask/ssh-keys/id_ed25519
-rw-r--r-- 0644 t2-chmod-umask/ssh-keys/id_ed25519.pub
-rw------- 0600 t2-chmod-umask/ssh-keys/authorized_keys
=== 5. umask la mat na XOA bit, KHONG phai phep tru (gom ca 033) ===
drwxrwxr-x 0775 t2-chmod-umask/umask-lab/d002
-rw-rw-r-- 0664 t2-chmod-umask/umask-lab/f002
drwxr-xr-x 0755 t2-chmod-umask/umask-lab/d022
-rw-r--r-- 0644 t2-chmod-umask/umask-lab/f022
drwxr-x--- 0750 t2-chmod-umask/umask-lab/d027
-rw-r----- 0640 t2-chmod-umask/umask-lab/f027
drwxr--r-- 0744 t2-chmod-umask/umask-lab/d033
-rw-r--r-- 0644 t2-chmod-umask/umask-lab/f033
drwx------ 0700 t2-chmod-umask/umask-lab/d077
-rw------- 0600 t2-chmod-umask/umask-lab/f077
=== 6. +x ton trong umask, a+x bo qua umask (duoi umask 077) ===
-rwx------ 0700 t2-chmod-umask/umask-lab/p-plus.sh
-rwx--x--x 0711 t2-chmod-umask/umask-lab/p-all.sh</div>
<p><strong>Done when:</strong> <code>ruined-app</code> has <code>0755</code> only on directories and <code>scripts/deploy.sh</code>, <code>0644</code> on <code>app.yml</code>/<code>package.json</code>/<code>logo.png</code>, and <code>0600</code> on <code>.env</code>; <code>ssh-keys</code> shows <code>0700</code>, <code>0600</code>, <code>0644</code>, <code>0600</code>; <code>f033</code> is <code>0644</code> and <code>d033</code> is <code>0744</code> (proving bitwise mask, NOT <code>666-033=633</code>); and <code>p-plus.sh</code> is <code>0700</code> while <code>p-all.sh</code> is <code>0711</code>.</p>
<p><em>Note on <code>chown</code> and <code>chgrp</code> (Lesson 4.2):</em> Changing file <em>owner</em> always requires <code>root</code> (even to give away your own file — to prevent disk-quota abuse), while <code>chgrp</code> works without <code>root</code> only for groups you already belong to (check yours with <code>id -Gn</code>). On GNU Linux (Ubuntu/WSL), scripts using recursive <code>chmod</code>/<code>chown</code> should pass <code>--preserve-root</code> so an empty variable <code>"$APP_DIR/"</code> can never collapse into <code>/</code> (macOS BSD <code>chmod</code> does not have <code>--preserve-root</code>, <code>-c</code>, or <code>--reference</code>).</p>

<h4>Task 3 — Special bits (sticky, setgid, setuid), uppercase S/T warnings, and auditing SUID &amp; ACL snapshots</h4>
<p><strong>Why this step:</strong> <a href="/courses/linux-bash/learn?lessonSlug=lnx-4-3-bit-dac-biet">Lesson 4.3</a> introduces the 4th octal digit (<code>4</code> setuid, <code>2</code> setgid, <code>1</code> sticky) plus POSIX ACLs (<code>+</code>). In real production work you need three habits: (1) always pair world-writable scratch folders with the sticky bit (<code>1777</code>, never bare <code>777</code>) and recognize uppercase <code>S</code>/<code>T</code> as a missing-<code>x</code> misconfiguration; (2) remember the shared-folder triple (<code>chgrp</code> + <code>chmod 2775</code> + <code>umask 002</code>) — setgid alone does not make new files group-writable if <code>umask</code> is <code>022</code>; and (3) audit <code>find / -perm -4000</code> and ACL masks on any VPS you inherit.</p>
<p><strong>What to do:</strong> Run the live sticky-bit and shared-folder <code>umask</code> tests in <code>t3-special-bits/</code>, then complete <strong>TODO 3A</strong> and <strong>TODO 3B</strong> to audit the Ubuntu 24.04 VPS snapshots in <code>snapshots/</code>:</p>
<pre><code class="language-bash"># 1. Live sticky bit (1777), uppercase T trap (1666), and proving chmod 777 strips t
chmod 1777 t3-special-bits/scratch
bash bin/show-mode.sh t3-special-bits/scratch

chmod 1666 t3-special-bits/scratch
bash bin/show-mode.sh t3-special-bits/scratch
touch t3-special-bits/scratch/test.tmp 2&gt;&amp;1 || true

chmod 777 t3-special-bits/scratch
bash bin/show-mode.sh t3-special-bits/scratch

chmod 1777 t3-special-bits/scratch
touch t3-special-bits/scratch/test.tmp
bash bin/show-mode.sh t3-special-bits/scratch
test -f t3-special-bits/scratch/test.tmp &amp;&amp; echo "test.tmp: OK"

# 2. Shared team directory: umask 002 (group writable) vs umask 022 (group read-only!)
(umask 002 &amp;&amp; touch t3-special-bits/team-shared/tu-khanh-ok.md)
(umask 022 &amp;&amp; touch t3-special-bits/team-shared/tu-intern-readonly.md)
bash bin/show-mode.sh t3-special-bits/team-shared/tu-khanh-ok.md t3-special-bits/team-shared/tu-intern-readonly.md

# TODO 3A: Compare snapshots/suid-scan.txt against snapshots/suid-baseline.txt (sorted under LC_ALL=C)
# so ONLY the unexpected SUID binaries on the LabFlow VPS are printed.

# TODO 3B: Inspect snapshots/special-bits-audit.txt and snapshots/getfacl-uploads.txt with grep to list:
# (1) lines with uppercase S or T (special bit without x),
# (2) any world-writable directory drwxrwxrwx missing the sticky bit,
# (3) any shell script (*.sh) with setuid (which Linux ignores!),
# (4) the directory marked with ACL '+', plus the user:www-data and mask lines from getfacl-uploads.txt.</code></pre>
<p><strong>Expected output (real run on Ubuntu 26.04; on macOS the modes are identical and only the <code>touch</code> error wording differs; header/label lines like <code>=== … ===</code>, <code>Sau chmod 777 …</code>, and <code>-- …</code> were added by us to mark each part, your terminal will not print them):</strong></p>
<div class="out">=== 1. Bit dinh (1777), chu T hoa (1666) va bay chmod 777 go mat bit dinh ===
drwxrwxrwt 1777 t3-special-bits/scratch
drw-rw-rwT 1666 t3-special-bits/scratch
touch: setting times of 't3-special-bits/scratch/test.tmp': Permission denied
Sau chmod 777 (mat chu t):
drwxrwxrwx 0777 t3-special-bits/scratch
Sau khi khoi phuc 1777:
drwxrwxrwt 1777 t3-special-bits/scratch
test.tmp: OK
=== 2. Trong thu muc dung chung, umask quyet dinh nhom co ghi duoc khong ===
-rw-rw-r-- 0664 t3-special-bits/team-shared/tu-khanh-ok.md
-rw-r--r-- 0644 t3-special-bits/team-shared/tu-intern-readonly.md
=== 3. Kiem toan danh sach SUID tu VPS Ubuntu (tim file la ngoai chuan) ===
/srv/labflow/bin/node-helper
/tmp/.cache-sh
=== 4. Phat hien bat thuong bit dac biet trong snapshots/special-bits-audit.txt ===
-- Chu S hoa / T hoa (thieu bit x):
drw-rwSr-- 2 root developers 4096 Oct 20 09:01 /srv/labflow/reports
drw-rw-rwT 2 root root 4096 Oct 20 09:01 /srv/labflow/cache
-- Thu muc 777 khong co bit dinh:
drwxrwxrwx 2 root developers 4096 Oct 20 09:02 /srv/labflow/dropbox
-- Script shell gan setuid (nhan Linux bo qua):
-rwsr-xr-x 1 root root 512 Oct 20 09:03 /srv/labflow/scripts/backup.sh
-- Muc co dau + (ACL POSIX) va bay mask::r-x trong getfacl:
drwxr-x---+ 2 khanh khanh 4096 Oct 20 09:04 /srv/labflow/uploads
user:www-data:rwx               #effective:r-x
mask::r-x</div>
<p><strong>Done when:</strong> <code>t3-special-bits/scratch</code> shows <code>drw-rw-rwT 1666</code> (blocking <code>touch</code>), loses <code>t</code> under <code>chmod 777</code>, and ends at <code>drwxrwxrwt 1777</code> with <code>test.tmp: OK</code>; <code>tu-khanh-ok.md</code> is <code>0664</code> vs <code>tu-intern-readonly.md</code> at <code>0644</code>; TODO 3A prints exactly 2 rogue binaries (<code>/srv/labflow/bin/node-helper</code> and <code>/tmp/.cache-sh</code>); and TODO 3B isolates all 5 flagged lines in <code>special-bits-audit.txt</code> plus the <code>#effective:r-x</code> ACL mask trap.</p>
<p><em>Why setuid/setgid live demos are in the Linux-only block below:</em> On macOS (BSD semantics), new files inherit the directory's group automatically without <code>setgid</code>, <code>chmod 775</code> clears <code>setgid</code> (unlike GNU Linux, which preserves it unless you pass <code>g-s</code> or <code>00775</code>), and sandboxed/restricted environments strip <code>setuid</code>/<code>setgid</code> bits silently — see the <strong>🐧 Linux only</strong> block for the live Ubuntu commands and the outputs quoted from the lessons.</p>

<h4>Task 4 — Audit users, groups, usermod -G accidents, and narrow sudoers rules</h4>
<p><strong>Why this step:</strong> <a href="/courses/linux-bash/learn?lessonSlug=lnx-4-4-nguoi-dung-nhom-sudo">Lesson 4.4</a> demystifies accounts: a Linux user is just a 7-field line in <code>/etc/passwd</code> plus supplementary memberships in <code>/etc/group</code>. Because the kernel checks numeric UID <code>0</code> (not the username <code>root</code>), a stray UID 0 line is a full root backdoor; forgetting <code>-a</code> in <code>usermod -aG</code> wipes a user's existing groups (locking admins out of <code>sudo</code>!); and sloppy <code>sudoers</code> entries either break <code>sudo</code> completely (missing colon after <code>NOPASSWD</code>) or grant accidental root shells (<code>ALL</code> or <code>vim</code>).</p>
<p><strong>What to do:</strong> First inspect your own live account with <code>id</code> and <code>id -Gn</code> (notice your UID is <code>501</code> on macOS vs <code>1000</code> on Ubuntu/WSL — never hardcode usernames in scripts!). Then complete <strong>TODO 4A</strong> and <strong>TODO 4B</strong> against the LabFlow Ubuntu 24.04 snapshots in <code>snapshots/</code>:</p>
<pre><code class="language-bash"># 0. Inspect your own current process identity (values depend on your machine)
id
id -Gn

# 1. Security check from Lesson 4.4: UID 0 must appear on EXACTLY ONE line (root)!
awk -F: '$3 == 0 {print $1, "uid=" $3, "shell=" $7}' snapshots/passwd.txt

# 2. Separate system service accounts (0 &lt; UID &lt; 1000) from human accounts (UID &gt;= 1000)
awk -F: '$3 &gt; 0 &amp;&amp; $3 &lt; 1000 {printf "%-10s uid=%-4s shell=%s&#92;n", $1, $3, $7}' snapshots/passwd.txt
awk -F: '$3 &gt;= 1000 {printf "%-10s uid=%-4s gid=%-4s home=%-14s shell=%s&#92;n", $1, $3, $4, $6, $7}' snapshots/passwd.txt

# TODO 4A:
# (a) Join snapshots/passwd.txt (primary GID in field 4) with snapshots/group.txt (supplementary
#     members in field 4) using POSIX awk NR==FNR to print deploy's primary and supplementary groups.
# (b) Compare deploy's supplementary groups in snapshots/group.txt vs snapshots/group-after-accident.txt
#     (after someone ran usermod -G webread deploy without -a) to list the exact groups deploy lost.

# TODO 4B:
# Audit all 5 draft rules in snapshots/sudoers-draft.rules (format: R1|rule) with awk to classify each
# rule as syntax error (missing colon after NOPASSWD), non-absolute command path, dangerous ALL,
# dangerous editor shell escape (vim), or valid narrow CI rule.</code></pre>
<p><strong>Expected output (steps 1–4 on snapshots; header lines <code>=== … ===</code> and <code>-- …</code> were added by us to mark each part, your terminal will not print them):</strong></p>
<div class="out">=== 1. Kiem tra UID 0 duy nhat (bat tai khoan cua hau) ===
root uid=0 shell=/bin/bash
maint uid=0 shell=/bin/bash
=== 2. Phan loai tai khoan he thong (UID &lt; 1000) va nguoi that (UID &gt;= 1000) ===
-- Tai khoan he thong (UID &gt; 0 va &lt; 1000):
daemon     uid=1    shell=/usr/sbin/nologin
www-data   uid=33   shell=/usr/sbin/nologin
postgres   uid=114  shell=/bin/bash
labflow    uid=998  shell=/usr/sbin/nologin
-- Tai khoan nguoi dung (UID &gt;= 1000):
khanh      uid=1000 gid=1000 home=/home/khanh    shell=/bin/bash
deploy     uid=1001 gid=1001 home=/home/deploy   shell=/bin/bash
intern     uid=1002 gid=1002 home=/home/intern   shell=/bin/bash
=== 3. Ghep nhom chinh (passwd) + nhom phu (group) cho deploy, va bat tai nan usermod -G ===
-- Truoc tai nan:
supplementary=sudo(27)
supplementary=docker(997)
primary=deploy(1001)
supplementary=developers(1005)
-- Nhom bi mat sau khi chay nham usermod -G webread deploy:
developers
docker
sudo
=== 4. Kiem toan 5 luat sudoers trong snapshots/sudoers-draft.rules ===
R1: DAT - luat hep dung chuan (deploy ALL=(root) NOPASSWD: /usr/bin/systemctl restart labflow-api)
R2: LOI CU PHAP - thieu dau hai cham sau NOPASSWD
R3: LOI - duong dan lenh khong tuyet doi
R4: NGUY HIEM - cap ALL (full root khong mat khau)
R5: NGUY HIEM - vim cho thoat ra shell root (:!sh)</div>
<p><strong>Done when:</strong> Step 1 exposes two UID 0 lines (<code>root</code> and backdoor <code>maint</code>); Step 2 confirms <code>labflow</code> is a system account (<code>uid=998</code>, <code>/usr/sbin/nologin</code>); TODO 4A shows <code>deploy</code>'s primary group <code>deploy(1001)</code> + supplementary groups <code>sudo(27)</code>, <code>docker(997)</code>, <code>developers(1005)</code> and proves <code>usermod -G webread deploy</code> silently wiped <code>developers</code>, <code>docker</code>, and <code>sudo</code>; and TODO 4B approves ONLY <code>R1</code> while rejecting <code>R2</code>–<code>R5</code> with the exact reason. (Remember: on a real server, always save narrow rules under <code>/etc/sudoers.d/labflow-ci</code> — no dot or <code>~</code> in the filename, mode <code>0440</code>, validated with <code>visudo -c</code>, tested with <code>sudo -l -U deploy</code> and <code>sudo -n</code>, and audited via <code>journalctl _COMM=sudo</code> — never <code>journalctl -u sudo</code>!)</p>

<h4>Task 5 — Apply the 6-step "Permission denied" diagnosis (no guessing, no sudo, no 777)</h4>
<p><strong>Why this step:</strong> <a href="/courses/linux-bash/learn?lessonSlug=lnx-4-5-chan-doan-permission-denied">Lesson 4.5</a> turns guessing into a 30-second diagnostic checklist: (1) who is running it (<code>id</code>/<code>ps</code>), (2) walk the full path (<code>namei -l</code> / <code>walk-path.sh</code>), (3) reproduce as that exact user (<code>sudo -u</code> — never test as <code>root</code>!), (4) rule out non-bit causes (<code>ro</code> mount, <code>chattr +i</code>, full disk/inode, missing <code>x</code>, CRLF, <code>noexec</code>), (5) check above the bits (AppArmor/SELinux), and (6) change ONE exact thing.</p>
<p><strong>What to do:</strong> Diagnose and fix <strong>three live broken cases</strong> inside <code>t5-diagnose/</code> (Cases A, B, C — record the failure FIRST, then apply the smallest possible fix), and complete <strong>TODO 5A</strong> and <strong>TODO 5B</strong>:</p>
<pre><code class="language-bash"># Case A: db.yml is 0644 yet cat fails with Permission denied
cat t5-diagnose/case-a/srv/labflow/config/db.yml 2&gt;&amp;1 || true
bash bin/walk-path.sh t5-diagnose/case-a/srv/labflow/config/db.yml
# TODO 5A: fix ONLY the blocked parent directory with minimal privilege (do NOT chmod db.yml
# and do NOT use 777), then verify cat prints database_url=postgres://labflow@localhost:5432/labflow.

# Case B: ./run-job.sh fails with Permission denied and exit code 126
bash -c './t5-diagnose/case-b/run-job.sh; echo "exit=$?"' 2&gt;&amp;1 || true
bash bin/show-mode.sh t5-diagnose/case-b/run-job.sh
chmod u+x t5-diagnose/case-b/run-job.sh
./t5-diagnose/case-b/run-job.sh

# Case C: win-deploy.sh ALREADY has 0755, yet running it fails!
bash bin/show-mode.sh t5-diagnose/case-c/win-deploy.sh
bash -c './t5-diagnose/case-c/win-deploy.sh' 2&gt;&amp;1 || true
LC_ALL=C grep -c &#36;'&#92;r' t5-diagnose/case-c/win-deploy.sh
# TODO 5B:
# (a) Strip Windows CR bytes into t5-diagnose/case-c/win-deploy-fixed.sh, make it 755, and run it.
# (b) Classify all 4 server tickets in snapshots/incident-tickets.log with awk, naming the root cause
#     (AppArmor MAC, chattr +i immutable / errno 1, read-only mount EROFS 30, or noexec mount) and fix.</code></pre>
<p><strong>Expected output (real run on Ubuntu 26.04; modes match on macOS thanks to <code>umask 022</code> in <code>chuan-bi.sh</code>, only the <code>stat</code> error wording differs; on Case C, bash 5.3 on Ubuntu 26.04 and bash 3.2 on macOS both report <code>/bin/bash^M: bad interpreter: No such file or directory</code>, whereas bash 5.2 on Ubuntu 24.04 reports <code>cannot execute: required file not found</code> — same cause, different words; header lines <code>=== … ===</code> and <code>So dong chua ky tu CR …</code> were added by us to mark each part, your terminal will not print them):</strong></p>
<div class="out">=== Case A: db.yml la 0644 nhung cat bao Permission denied ===
cat: t5-diagnose/case-a/srv/labflow/config/db.yml: Permission denied
drwxr-xr-x 0755 t5-diagnose
drwxr-xr-x 0755 t5-diagnose/case-a
drwxr-xr-x 0755 t5-diagnose/case-a/srv
drw------- 0600 t5-diagnose/case-a/srv/labflow
stat: cannot statx 't5-diagnose/case-a/srv/labflow/config': Permission denied
stat: cannot statx 't5-diagnose/case-a/srv/labflow/config/db.yml': Permission denied
database_url=postgres://labflow@localhost:5432/labflow
drwx------ 0700 t5-diagnose/case-a/srv/labflow
-rw-r--r-- 0644 t5-diagnose/case-a/srv/labflow/config/db.yml
=== Case B: ./run-job.sh bao Permission denied (ma thoat 126) ===
bash: line 1: ./t5-diagnose/case-b/run-job.sh: Permission denied
exit=126
-rw-r--r-- 0644 t5-diagnose/case-b/run-job.sh
LabFlow nightly cleanup OK
=== Case C: win-deploy.sh DA CO 0755 nhung chay van hong (CRLF) ===
-rwxr-xr-x 0755 t5-diagnose/case-c/win-deploy.sh
bash: ./t5-diagnose/case-c/win-deploy.sh: /bin/bash^M: bad interpreter: No such file or directory
So dong chua ky tu CR (&#92;r):
2
LabFlow deploy helper OK
=== Case D: Phan loai 4 phieu su co may chu trong snapshots/incident-tickets.log ===
TICKET-1 =&gt; MAC (AppArmor) chan mo file -&gt; sua ho so AppArmor hoac chuyen duong dan hop le
TICKET-2 =&gt; Thuoc tinh bat bien (chattr +i, errno 1) -&gt; sudo chattr -i /etc/labflow/app.conf
TICKET-3 =&gt; He thong file gan chi-doc (EROFS 30) -&gt; kiem dmesg I/O error, khong dung chmod
TICKET-4 =&gt; Diem gan /tmp co co noexec -&gt; chuyen script ra khoi /tmp hoac chay qua trinh thong dich</div>
<p><strong>Done when:</strong> Case A prints <code>database_url=postgres://labflow@localhost:5432/labflow</code> after setting <code>t5-diagnose/case-a/srv/labflow</code> to <code>0700</code> (with <code>db.yml</code> untouched at <code>0644</code>); Case B prints <code>LabFlow nightly cleanup OK</code>; Case C detects <code>2</code> CR lines and <code>win-deploy-fixed.sh</code> prints <code>LabFlow deploy helper OK</code>; and Case D classifies all 4 tickets cleanly.</p>

<h4>Task 6 — Debug and fix scripts/harden-broken.sh (4 real bugs: 2 TODO, 2 unmarked)</h4>
<p><strong>Why this step:</strong> On the job, you rarely write a hardening script from scratch — you inherit a teammate's half-working script that silently leaks secrets or crashes with <code>Permission denied</code>. First run <code>bash scripts/harden-broken.sh</code> AS-IS from <code>~/lab-lnx-4</code> and read EVERY line of its broken output carefully:</p>
<pre><code class="language-bash">bash scripts/harden-broken.sh</code></pre>
<p><strong>Actual broken output (captured directly from the starter script):</strong></p>
<div class="out">=== Bat dau siet quyen staging LabFlow v2.1 ===
--- Kiem tra doc staging/web/api/health.json ---
cat: staging/web/api/health.json: Permission denied
--- Kiem tra ghi file tam vao staging/scratch ---
touch: setting times of 'staging/scratch/probe.tmp': Permission denied
--- Bang che do hien tai sau khi chay script ---
-rwxr-xr-x 0755 staging/release/.env
-rwxr-xr-x 0755 staging/release/package.json
-rwxr-xr-x 0755 staging/release/public/logo.png
-rwxr-xr-x 0755 staging/release/scripts/deploy.sh
drw-r--r-- 0644 staging/web/api
drwxr-xr-x 0755 staging/ssh-sim
-rw-r--r-- 0644 staging/ssh-sim/id_ed25519
-rw-r--r-- 0644 staging/ssh-sim/id_ed25519.pub
-rw-r--r-- 0644 staging/ssh-sim/authorized_keys
drw-rw-rwT 1666 staging/scratch
=== Ket thuc siet quyen ===</div>
<p><strong>What to do:</strong> Inspect <code>scripts/harden-broken.sh</code>. Notice that ONLY two bugs have <code># TODO</code> comments (describing symptoms, not answers) while <strong>two more real bugs have NO <code>TODO</code> tag</strong> — read the two <code>Permission denied</code> lines and the mode table above to pinpoint them! Fix all four bugs in <code>scripts/harden-broken.sh</code>, add <code>set -euo pipefail</code> at the top (removing the <code>|| true</code> masks once fixed, while keeping the <code>echo "probe.tmp da duoc tao thanh cong trong staging/scratch"</code> confirmation right after <code>touch</code>), and run these 4 independent checks:</p>
<pre><code class="language-bash">bash scripts/harden-broken.sh

echo "--- Kiem chung doc lap 4 tieu chi ---"
echo "1. Chi duy nhat scripts/deploy.sh co bit chay trong staging/release:"
find staging/release -type f -perm -u+x | LC_ALL=C sort
echo "2. Che do .env (phai 0600) va staging/web/api (phai 0755):"
bash bin/show-mode.sh staging/release/.env staging/web/api
echo "3. Kiem tra chay duoc deploy.sh va doc duoc health.json:"
./staging/release/scripts/deploy.sh
cat staging/web/api/health.json
echo "4. Che do SSH va scratch (phai giu bit dinh 1777 + probe.tmp ton tai):"
bash bin/show-mode.sh staging/ssh-sim staging/ssh-sim/id_ed25519 staging/ssh-sim/authorized_keys staging/scratch
test -f staging/scratch/probe.tmp &amp;&amp; echo "probe.tmp: OK"</code></pre>
<p><strong>Expected output after all 4 fixes:</strong></p>
<div class="out">=== Bat dau siet quyen staging LabFlow v2.1 ===
--- Kiem tra doc staging/web/api/health.json ---
{"status":"ok","service":"labflow"}
--- Kiem tra ghi file tam vao staging/scratch ---
probe.tmp da duoc tao thanh cong trong staging/scratch
--- Bang che do hien tai sau khi chay script ---
-rw------- 0600 staging/release/.env
-rw-r--r-- 0644 staging/release/package.json
-rw-r--r-- 0644 staging/release/public/logo.png
-rwxr-xr-x 0755 staging/release/scripts/deploy.sh
drwxr-xr-x 0755 staging/web/api
drwx------ 0700 staging/ssh-sim
-rw------- 0600 staging/ssh-sim/id_ed25519
-rw-r--r-- 0644 staging/ssh-sim/id_ed25519.pub
-rw------- 0600 staging/ssh-sim/authorized_keys
drwxrwxrwt 1777 staging/scratch
=== Ket thuc siet quyen ===
--- Kiem chung doc lap 4 tieu chi ---
1. Chi duy nhat scripts/deploy.sh co bit chay trong staging/release:
staging/release/scripts/deploy.sh
2. Che do .env (phai 0600) va staging/web/api (phai 0755):
-rw------- 0600 staging/release/.env
drwxr-xr-x 0755 staging/web/api
3. Kiem tra chay duoc deploy.sh va doc duoc health.json:
Staging deploy script ready
{"status":"ok","service":"labflow"}
4. Che do SSH va scratch (phai giu bit dinh 1777 + probe.tmp ton tai):
drwx------ 0700 staging/ssh-sim
-rw------- 0600 staging/ssh-sim/id_ed25519
-rw------- 0600 staging/ssh-sim/authorized_keys
drwxrwxrwt 1777 staging/scratch
probe.tmp: OK</div>
<p><strong>Done when:</strong> <code>bash scripts/harden-broken.sh</code> exits <code>0</code> under <code>set -euo pipefail</code> with zero <code>Permission denied</code> errors; Check 1 lists ONLY <code>staging/release/scripts/deploy.sh</code>; Check 2 prints <code>0600</code> for <code>.env</code> and <code>0755</code> for <code>staging/web/api</code>; Check 3 runs <code>deploy.sh</code> and prints <code>{"status":"ok","service":"labflow"}</code>; and Check 4 confirms <code>0700</code>/<code>0600</code>/<code>0600</code> for SSH plus <code>drwxrwxrwt 1777</code> for <code>staging/scratch</code> with <code>probe.tmp: OK</code>.</p>

<div class="callout ok"><p><strong>🐧 Linux only (Ubuntu / WSL2 — optional, needs <code>sudo</code>):</strong> <strong>Not run while writing this lab</strong> — the test account has no <code>sudo</code>, so the commands that need it were only checked against the official manuals; <code>namei -l</code> and <code>findmnt -O ro</code> were run for real on Ubuntu 26.04. On Ubuntu/WSL (inside a throwaway test VM or container — never on a production VPS), you can practise the root/kernel-only Chapter 4 commands live. Step 0 creates the sample groups, folders, files, and <code>acl</code> package needed on a clean machine, and Step 5 cleans them up afterwards:</p>
<pre><code class="language-bash"># 0. Pre-setup on a clean test VM/container (packages, groups, sample folders &amp; files)
sudo apt-get update &amp;&amp; sudo apt-get install -y acl
sudo groupadd -f developers
sudo groupadd -f docker
mkdir -p ~/lnx4-linux-demo &amp;&amp; cd ~/lnx4-linux-demo
mkdir -p uploads &amp;&amp; chmod 750 uploads
cat &gt; /tmp/deploy.rule &lt;&lt;'EOF'
deploy ALL=(root) NOPASSWD: /usr/bin/systemctl restart labflow-api
EOF
sudo mkdir -p /srv/app/config /etc/labflow
sudo touch /srv/app/config/db.yml /etc/labflow/app.conf

# 1. GNU chmod preserves setgid on directories unless you use g-s or 00775 (macOS strips it!)
sudo mkdir -p /srv/shared &amp;&amp; sudo chgrp developers /srv/shared &amp;&amp; sudo chmod 2775 /srv/shared
sudo chmod 775 /srv/shared;   ls -ld /srv/shared    # still drwxrwsr-x on GNU!
sudo chmod 0775 /srv/shared;  ls -ld /srv/shared    # STILL drwxrwsr-x on GNU!
sudo chmod 00775 /srv/shared; ls -ld /srv/shared    # now drwxrwxr-x (or chmod g-s)

# 2. POSIX ACL + the chmod mask trap (uses uploads created in step 0)
sudo setfacl -m u:www-data:rwx uploads
ls -ld uploads &amp;&amp; getfacl -c uploads
chmod 750 uploads &amp;&amp; getfacl -c uploads    # mask::r-x, user:www-data:rwx #effective:r-x

# 3. Real account management, usermod -aG, visudo -c, sudo -n, and journalctl _COMM=sudo
sudo useradd -m -s /bin/bash -G developers -c "Deploy user" deploy
sudo usermod -aG docker deploy   # ALWAYS -aG, NEVER bare -G!
sudo visudo -cf /tmp/deploy.rule
sudo -l -U deploy
sudo -n id -un                   # fails fast in CI instead of hanging for a password
sudo journalctl _COMM=sudo --since today

# 4. Path walk, read-only mounts, immutable flag, and AppArmor/SELinux
namei -l /srv/app/config/db.yml
findmnt -O ro                    # safer than mount | grep '(ro,'
lsattr /etc/labflow/app.conf
sudo dmesg -T | grep -i 'apparmor&#92;|denied' | tail -5

# 5. Cleanup after testing (remove demo user, folders, and sample files)
cd ~
sudo userdel -r deploy
sudo rm -rf /srv/shared /srv/app /etc/labflow /tmp/deploy.rule ~/lnx4-linux-demo</code></pre>
<p>For reference, here are real Ubuntu 24.04 outputs quoted verbatim from <a href="/courses/linux-bash/learn?lessonSlug=lnx-4-3-bit-dac-biet">Lesson 4.3</a> (GNU <code>chmod</code> preserving <code>setgid</code> + <code>getfacl</code>) and <a href="/courses/linux-bash/learn?lessonSlug=lnx-4-5-chan-doan-permission-denied">Lesson 4.5</a> (<code>namei -l</code>):</p>
<pre><code class="language-text"># Ubuntu 24.04 — Lesson 4.3: chmod 775 / 0775 / 00775 on a 2775 directory
drwxrwsr-x 3 root developers 4096 Sep 28 09:30 /srv/shared
drwxrwsr-x 3 root developers 4096 Sep 28 09:30 /srv/shared
drwxrwxr-x 3 root developers 4096 Sep 28 09:30 /srv/shared

# Ubuntu 24.04 — Lesson 4.3: getfacl -c uploads after setfacl -m u:www-data:rwx
drwxrwx---+ 2 an an 4096 Sep 28 09:32 uploads
user::rwx
user:www-data:rwx
group::r-x
mask::rwx
other::---

# Ubuntu 24.04 — Lesson 4.5: namei -l /srv/app/config/db.yml
f: /srv/app/config/db.yml
drwxr-xr-x root root /
drwxr-xr-x root root srv
drwxr-x--- an   an   app
drwxr-xr-x an   an   config
-rw-r--r-- an   an   db.yml</code></pre>
</div>

<h3>⚠️ Common mistakes</h3>
<div class="callout warn"><p><strong>Try Task 6 on your own before reading:</strong> The mistakes below directly explain the root causes behind Task 6's four bugs and the trickiest <code>TODO</code> steps in Tasks 1–5.</p></div>
<ol>
<li><strong>Symptom:</strong> After a teammate runs <code>chmod -R 755 staging/release</code>, you run <code>chmod -R u=rwX,go=rX staging/release</code> expecting data files to lose <code>x</code> and <code>.env</code> to stay private — yet <code>.env</code> and <code>logo.png</code> stay <code>0755</code>.<br><strong>Cause:</strong> Capital <code>X</code> grants execute to directories AND to any file that <em>already has</em> an execute bit. Once <code>-R 755</code> marked every file executable, <code>X</code> preserves it; worse, <code>go=rX</code> widens a <code>600</code> file to <code>644</code>.<br><strong>Fix:</strong> Reset explicitly with <code>find dir -type d -exec chmod 755 {} +</code> and <code>find dir -type f -exec chmod 644 {} +</code>, then restore <code>755</code> only on real scripts and <code>600</code> on secrets.</li>
<li><strong>Symptom:</strong> <code>cat staging/web/api/health.json</code> fails with <code>Permission denied</code> even though <code>ls -l</code> shows <code>-rw-r--r--</code> (<code>0644</code>) on <code>health.json</code>.<br><strong>Cause:</strong> One of the parent directories along the path (<code>staging/web/api</code>, mode <code>0644</code>) is missing the <code>x</code> traverse bit. Re-running <code>chmod</code> on the file does nothing.<br><strong>Fix:</strong> Walk the entire path with <code>namei -l</code> (Linux) or <code>bash bin/walk-path.sh</code> (portable), find the blocked parent, and grant <code>x</code> to the permission class that matches the failing process. Here you are the <em>owner</em> of <code>staging/web/api</code> (<code>0644</code>), so the kernel checks ONLY owner bits: run minimal <code>chmod u+x</code> (<code>0744</code>) or standard <code>chmod 755</code> — running <code>chmod o+x</code> would yield <code>0645</code> and STILL fail with <code>Permission denied</code> for the owner! Reserve <code>chmod o+x</code> / <code>751</code> for cases like <code>www-data</code> when it is neither owner nor in the directory's group.</li>
<li><strong>Symptom:</strong> <code>ls -ld staging/scratch</code> displays <code>drw-rw-rwT</code> (uppercase <code>T</code>) and <code>touch staging/scratch/probe.tmp</code> fails with <code>Permission denied</code> — then running <code>chmod 777 staging/scratch</code> makes <code>touch</code> work but fails the security audit.<br><strong>Cause:</strong> Mode <code>1666</code> sets sticky bit <code>1</code> without execute bit <code>x</code> (hence uppercase <code>T</code>), blocking traversal. Bare <code>chmod 777</code> restores <code>x</code> but <em>strips</em> the sticky bit, letting any user delete anyone else's temp files!<br><strong>Fix:</strong> Always pass all 4 digits: <code>chmod 1777 staging/scratch</code> (yielding <code>drwxrwxrwt</code>).</li>
<li><strong>Symptom:</strong> After <code>sudo usermod -G docker $USER</code> you lose <code>sudo</code> access, OR after <code>sudo usermod -aG docker $USER</code> you still get <code>permission denied</code> on <code>docker.sock</code>.<br><strong>Cause:</strong> Two distinct traps: bare <code>-G</code> <em>replaces</em> your entire supplementary group list instead of appending (<code>-aG</code>); and even with <code>-aG</code>, your currently running shell keeps the group snapshot copied at login until you log out and back in (or run <code>newgrp docker</code>). Compare <code>id</code> (current process) vs <code>id $USER</code> (fresh from <code>/etc/group</code>).<br><strong>Fix:</strong> Always type <code>usermod -aG</code>, and re-login (or restart a systemd service) so the new process picks up the updated group list.</li>
<li><strong>Symptom:</strong> A script has <code>-rwxr-xr-x</code> (<code>0755</code>), yet <code>./win-deploy.sh</code> fails with <code>bad interpreter: No such file or directory</code> (macOS, Ubuntu 26.04) or <code>cannot execute: required file not found</code> (Ubuntu 24.04, bash 5.2).<br><strong>Cause:</strong> Windows CRLF line endings turned the shebang into <code>#!/bin/bash&#92;r</code> — the kernel literally looks for a binary named <code>bash&#92;r</code> and fails. No amount of <code>chmod</code> fixes this.<br><strong>Fix:</strong> Check with <code>LC_ALL=C grep -c &#36;'&#92;r'</code> and strip CR bytes via <code>tr -d '&#92;r' &lt; in.sh &gt; out.sh</code> (or <code>dos2unix</code>).</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — Testing a permission bug with <code>sudo</code> or "fixing" it with <code>chmod -R 777</code>.</strong> Running <code>sudo cat /srv/app/config/db.yml</code> proves NOTHING about why <code>www-data</code> failed, because <code>root</code> (EUID 0) bypasses all read/write bit checks — always reproduce with the <em>actual failing user</em> (<code>sudo -u www-data …</code>). And <code>chmod -R 777</code> hides the real bug while making your entire app world-writable to every process on the host.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Running <code>chmod 750</code> on an ACL-enabled directory or putting <code>setuid</code> on a shell script.</strong> On a directory with POSIX ACLs (<code>+</code> in <code>ls -l</code>), the group digit of <code>chmod</code> overwrites the ACL <code>mask</code> — silently capping <code>user:www-data:rwx</code> down to <code>#effective:r-x</code> and breaking uploads! And setting <code>chmod 4755 script.sh</code> does NOTHING on Linux because the kernel ignores <code>setuid</code> on interpreted scripts to prevent TOCTOU race conditions; use a narrow <code>sudoers</code> rule instead.</p></div>

<h3>💡 Hints</h3>
<details><summary>Hint 1 — High-level diagnostic questions (no answers revealed)</summary>
<p>Before checking any flag, ask these four questions on whichever <code>TODO</code> step or Task 6 failure has you stuck:</p>
<ol>
<li><strong>Which permission class is the kernel actually reading, and is the failure on the file or on a parent directory?</strong> (Walk the path from top to bottom before touching the file.)</li>
<li><strong>Did a previous command already set a bit that makes a relative/conditional mode stop working?</strong> (Look at what bits exist BEFORE running your <code>chmod</code>.)</li>
<li><strong>Does an uppercase letter (<code>S</code> or <code>T</code>) or a trailing <code>+</code> appear in the 10-character mode?</strong> (Both are built-in warnings that something deeper than basic <code>rwx</code> is active.)</li>
<li><strong>Is the error truly a bit permission issue, or a non-bit cause?</strong> (Check shebang bytes, mount options, immutable attributes, and MAC logs — and read EVERY line of <code>harden-broken.sh</code> output, including the two errors without <code>TODO</code> tags.)</li>
</ol>
</details>
<details><summary>Hint 2 — Targeted pointers for Tasks 1–5 TODOs and Task 6's four bugs</summary>
<p><strong>Tasks 1–5 <code>TODO</code> steps:</strong></p>
<ul>
<li><strong>TODO 1A &amp; 1B (Task 1):</strong> For 1A, use symbolic <code>u+w</code> on <code>t1-model/release-note.txt</code> so group/other stay untouched. For 1B, <code>walk-path.sh</code> stops at <code>t1-model/path-maze/zone</code> (mode <code>0644</code>); give the owner traverse permission (<code>u+x</code>) on <code>zone</code> only.</li>
<li><strong>TODO 2A &amp; 2B (Task 2):</strong> For 2A, run two <code>find</code> commands (<code>-type d -exec chmod 755 {} +</code> and <code>-type f -exec chmod 644 {} +</code>), then set <code>755</code> on <code>deploy.sh</code> and <code>600</code> on <code>.env</code>; for <code>ssh-keys</code>, set <code>700</code> dir, <code>600</code> on <code>id_ed25519</code> and <code>authorized_keys</code>, <code>644</code> on <code>.pub</code>. For 2B, put <code>(umask "$m" &amp;&amp; touch … &amp;&amp; mkdir -p …)</code> inside parentheses so your parent shell's <code>umask</code> never changes.</li>
<li><strong>TODO 3A &amp; 3B (Task 3):</strong> For 3A, use <code>comm -23</code> with two <code>&lt;(LC_ALL=C sort …)</code> inputs (entries in scan minus baseline). For 3B, match <code>^.{3}[ST]|^.{6}[ST]|^.{9}[ST]</code> for uppercase <code>S/T</code>, <code>^drwxrwxrwx </code> for bare 777 dirs, <code>^-rws.*&#92;.sh$</code> for SUID scripts, and <code>^[^ ]+&#92;+ </code> for ACL-marked paths.</li>
<li><strong>TODO 4A &amp; 4B (Task 4):</strong> For 4A, remember <code>NR==FNR { if ($1=="deploy") pgid=$4; next }</code> so lines from <code>passwd.txt</code> never fall through to the second file's rules! For 4B, split on <code>-F'|'</code> and test each rule against missing colon (<code>/NOPASSWD[^:]/</code>), bare <code>ALL</code>, <code>/vim</code>, and non-absolute command paths.</li>
<li><strong>TODO 5A &amp; 5B (Task 5):</strong> For 5A, <code>t5-diagnose/case-a/srv/labflow</code> is <code>0600</code>; add <code>u+x</code> so it becomes <code>0700</code>. For 5B, strip CR with <code>tr -d '&#92;r'</code> and classify each ticket in <code>snapshots/incident-tickets.log</code> by matching <code>apparmor=DENIED</code>, <code>----i</code>, <code>Read-only</code>, and <code>noexec</code>.</li>
</ul>
<p><strong>Task 6 — all four bugs in <code>scripts/harden-broken.sh</code>:</strong></p>
<ul>
<li><strong>Bug 1 (TODO 1):</strong> Remove <code>chmod -R 755</code> and <code>chmod -R u=rwX,go=rX</code>; reset <code>staging/release</code> explicitly with <code>find -type d</code> (<code>755</code>) and <code>find -type f</code> (<code>644</code>), then restore <code>755</code> on <code>scripts/deploy.sh</code> and <code>600</code> on <code>.env</code>.</li>
<li><strong>Bug 2 (unmarked):</strong> <code>staging/web/api</code> is <code>drw-r--r--</code> (<code>0644</code>) — missing <code>x</code>! Fix the directory to <code>755</code> before reading <code>health.json</code>.</li>
<li><strong>Bug 3 (TODO 2):</strong> Set <code>staging/ssh-sim</code> to <code>700</code>, <code>id_ed25519</code> and <code>authorized_keys</code> to <code>600</code>, and <code>id_ed25519.pub</code> to <code>644</code>.</li>
<li><strong>Bug 4 (unmarked):</strong> <code>staging/scratch</code> was set to <code>1666</code> (<code>drw-rw-rwT</code> — uppercase <code>T</code>, no <code>x</code>!). Fix it to <code>1777</code> (NOT <code>777</code>, which would drop the sticky bit!).</li>
</ul>
</details>
<details><summary>Hint 3 — Nearly complete portable templates for Tasks 1–5 TODOs and Task 6</summary>
<p><strong>Tasks 1–5 <code>TODO</code> skeletons:</strong></p>
<pre><code class="language-bash"># TODO 1A / 1B:
chmod u+w t1-model/release-note.txt
chmod u+x t1-model/path-maze/zone

# TODO 2A / 2B:
find t2-chmod-umask/ruined-app -type d -exec chmod 755 {} +
find t2-chmod-umask/ruined-app -type f -exec chmod 644 {} +
chmod 755 t2-chmod-umask/ruined-app/scripts/deploy.sh
chmod 600 t2-chmod-umask/ruined-app/.env
for m in 022 077 002 027 033; do
  (umask "$m" &amp;&amp; touch "t2-chmod-umask/umask-lab/f$m" &amp;&amp; mkdir -p "t2-chmod-umask/umask-lab/d$m")
done

# TODO 3A / 3B:
comm -23 &lt;(LC_ALL=C sort snapshots/suid-scan.txt) &lt;(LC_ALL=C sort snapshots/suid-baseline.txt)
grep -E '^.{3}[ST]|^.{6}[ST]|^.{9}[ST]' snapshots/special-bits-audit.txt
grep '^drwxrwxrwx ' snapshots/special-bits-audit.txt

# TODO 4A / 4B:
awk -F: 'NR==FNR { if ($1=="deploy") pgid=$4; next } $3==pgid { ... } $4 ~ /(^|,)deploy(,|$)/ { ... }' snapshots/passwd.txt snapshots/group.txt
comm -23 &lt;(awk -F: '$4 ~ /(^|,)deploy(,|$)/ {print $1}' snapshots/group.txt | LC_ALL=C sort) &#92;
         &lt;(awk -F: '$4 ~ /(^|,)deploy(,|$)/ {print $1}' snapshots/group-after-accident.txt | LC_ALL=C sort)

# TODO 5A / 5B:
chmod u+x t5-diagnose/case-a/srv/labflow
tr -d '&#92;r' &lt; t5-diagnose/case-c/win-deploy.sh &gt; t5-diagnose/case-c/win-deploy-fixed.sh &amp;&amp; chmod 755 t5-diagnose/case-c/win-deploy-fixed.sh</code></pre>
<p><strong>Task 6 — portable fixes for the 4 bugs:</strong></p>
<pre><code class="language-bash"># 1. Replace chmod -R 755 / u=rwX,go=rX with explicit find resets:
find staging/release -type d -exec chmod 755 {} +
find staging/release -type f -exec chmod 644 {} +
chmod 755 staging/release/scripts/deploy.sh
chmod 600 staging/release/.env

# 2. Fix blocked parent directory staging/web/api:
chmod 755 staging/web/api

# 3. Fix SSH permissions:
chmod 700 staging/ssh-sim
chmod 600 staging/ssh-sim/id_ed25519 staging/ssh-sim/authorized_keys
chmod 644 staging/ssh-sim/id_ed25519.pub

# 4. Fix uppercase T (1666) to sticky + exec (1777):
chmod 1777 staging/scratch</code></pre>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<table>
<thead><tr><th>Criterion</th><th>Points</th><th>How to self-check</th></tr></thead>
<tbody>
<tr><td>Task 1 — 10-char mode, non-cumulative <code>477</code>, dir <code>100</code>, <code>unlink</code>, &amp; path <code>x</code></td><td>1.5</td><td><code>release-note.txt</code> fixed to <code>0677</code> (2 lines), <code>vault/api-token.txt</code> read despite <code>100</code>, <code>locked.conf</code> deleted despite <code>0444</code>, <code>db.yml</code> read after fixing only <code>zone</code>.</td></tr>
<tr><td>Task 2 — Capital <code>X</code>, <code>find</code> recovery, SSH hardening, &amp; <code>umask</code> proofs</td><td>1.5</td><td><code>ruined-app</code> clean (<code>0600</code> <code>.env</code>, <code>0755</code> <code>deploy.sh</code>, <code>0644</code> data), <code>ssh-keys</code> <code>0700/0600/0644/0600</code>, <code>f033=0644</code> &amp; <code>d033=0744</code>, <code>+x=0700</code> vs <code>a+x=0711</code>.</td></tr>
<tr><td>Task 3 — Sticky bit <code>1777</code>/<code>1666</code>/<code>777</code>, team <code>umask</code>, &amp; SUID/ACL audit</td><td>1.5</td><td><code>scratch</code> ends at <code>drwxrwxrwt 1777</code> with <code>test.tmp</code>, <code>comm -23</code> flags 2 rogue SUIDs, <code>grep</code> catches <code>S</code>/<code>T</code>, bare <code>777</code>, SUID <code>.sh</code>, and ACL <code>mask::r-x</code>.</td></tr>
<tr><td>Task 4 — <code>passwd</code> UID 0 audit, <code>group</code> join / <code>-G</code> diff, &amp; <code>sudoers</code> review</td><td>1.5</td><td><code>maint</code> UID 0 caught, <code>deploy</code> primary + 3 lost supplementary groups identified, only <code>R1</code> passes the 5-rule <code>sudoers</code> audit.</td></tr>
<tr><td>Task 5 — 6-step diagnosis (3 live local cases + 4 server tickets)</td><td>2</td><td>Case A fixed by 1 dir bit (<code>0700</code>), Case B fixed by <code>u+x</code>, Case C stripped of CR and runs cleanly, all 4 tickets mapped to exact root causes.</td></tr>
<tr><td>Task 6 — All 4 bugs in <code>scripts/harden-broken.sh</code> fixed cleanly &amp; portably</td><td>2</td><td>Script exits <code>0</code> under <code>set -euo pipefail</code>, passes all 4 independent checks (only <code>deploy.sh</code> executable, <code>.env</code> <code>0600</code>, <code>health.json</code> readable, SSH hardened, <code>scratch</code> <code>1777</code>).</td></tr>
<tr><td><strong>Total</strong></td><td><strong>10</strong></td><td>Pass threshold: ≥ 8/10, with all 4 bugs in Task 6 resolved.</td></tr>
</tbody>
</table>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
<p><strong>1. Complete commands for all <code>TODO</code> steps in Tasks 1–5:</strong></p>
<pre><code class="language-bash"># === Task 1 TODOs ===
# TODO 1A — grant owner write only, append, count lines, inspect mode
chmod u+w t1-model/release-note.txt
echo "extra line" &gt;&gt; t1-model/release-note.txt
wc -l &lt; t1-model/release-note.txt | tr -d ' '
bash bin/show-mode.sh t1-model/release-note.txt

# TODO 1B — add traverse bit ONLY to blocked parent directory t1-model/path-maze/zone
chmod u+x t1-model/path-maze/zone
cat t1-model/path-maze/zone/gate/db.yml
bash bin/show-mode.sh t1-model/path-maze/zone t1-model/path-maze/zone/gate/db.yml

# === Task 2 TODOs ===
# TODO 2A — clean recovery of ruined-app + OpenSSH hardening
find t2-chmod-umask/ruined-app -type d -exec chmod 755 {} +
find t2-chmod-umask/ruined-app -type f -exec chmod 644 {} +
chmod 755 t2-chmod-umask/ruined-app/scripts/deploy.sh
chmod 600 t2-chmod-umask/ruined-app/.env
bash bin/show-mode.sh &#92;
  t2-chmod-umask/ruined-app/config &#92;
  t2-chmod-umask/ruined-app/config/app.yml &#92;
  t2-chmod-umask/ruined-app/package.json &#92;
  t2-chmod-umask/ruined-app/logo.png &#92;
  t2-chmod-umask/ruined-app/scripts/deploy.sh &#92;
  t2-chmod-umask/ruined-app/.env
chmod 700 t2-chmod-umask/ssh-keys
chmod 600 t2-chmod-umask/ssh-keys/id_ed25519 t2-chmod-umask/ssh-keys/authorized_keys
chmod 644 t2-chmod-umask/ssh-keys/id_ed25519.pub
bash bin/show-mode.sh &#92;
  t2-chmod-umask/ssh-keys &#92;
  t2-chmod-umask/ssh-keys/id_ed25519 &#92;
  t2-chmod-umask/ssh-keys/id_ed25519.pub &#92;
  t2-chmod-umask/ssh-keys/authorized_keys

# TODO 2B — umask bitwise sweep (including 033) + +x vs a+x under umask 077
for m in 022 077 002 027 033; do
  (umask "$m" &amp;&amp; touch "t2-chmod-umask/umask-lab/f$m" &amp;&amp; mkdir -p "t2-chmod-umask/umask-lab/d$m")
done
bash bin/show-mode.sh &#92;
  t2-chmod-umask/umask-lab/d002 t2-chmod-umask/umask-lab/f002 &#92;
  t2-chmod-umask/umask-lab/d022 t2-chmod-umask/umask-lab/f022 &#92;
  t2-chmod-umask/umask-lab/d027 t2-chmod-umask/umask-lab/f027 &#92;
  t2-chmod-umask/umask-lab/d033 t2-chmod-umask/umask-lab/f033 &#92;
  t2-chmod-umask/umask-lab/d077 t2-chmod-umask/umask-lab/f077
(
  umask 077
  touch t2-chmod-umask/umask-lab/p-plus.sh t2-chmod-umask/umask-lab/p-all.sh
  chmod +x t2-chmod-umask/umask-lab/p-plus.sh
  chmod a+x t2-chmod-umask/umask-lab/p-all.sh
)
bash bin/show-mode.sh t2-chmod-umask/umask-lab/p-plus.sh t2-chmod-umask/umask-lab/p-all.sh

# === Task 3 TODOs ===
# TODO 3A — unexpected SUID binaries vs clean Ubuntu baseline
comm -23 &lt;(LC_ALL=C sort snapshots/suid-scan.txt) &lt;(LC_ALL=C sort snapshots/suid-baseline.txt)

# TODO 3B — special-bit and ACL anomalies
grep -E '^.{3}[ST]|^.{6}[ST]|^.{9}[ST]' snapshots/special-bits-audit.txt
grep '^drwxrwxrwx ' snapshots/special-bits-audit.txt
grep -E '^-rws.*&#92;.sh$' snapshots/special-bits-audit.txt
grep -E '^[^ ]+&#92;+ ' snapshots/special-bits-audit.txt
grep -E '^(user:www-data|mask):' snapshots/getfacl-uploads.txt

# === Task 4 TODOs ===
# TODO 4A — join primary + supplementary groups for deploy, and catch usermod -G loss
awk -F: '
  NR==FNR { if ($1=="deploy") pgid=$4; next }
  $3==pgid { printf "primary=%s(%s)&#92;n", $1, $3 }
  $4 ~ /(^|,)deploy(,|$)/ { printf "supplementary=%s(%s)&#92;n", $1, $3 }
' snapshots/passwd.txt snapshots/group.txt
comm -23 &#92;
  &lt;(awk -F: '$4 ~ /(^|,)deploy(,|$)/ {print $1}' snapshots/group.txt | LC_ALL=C sort) &#92;
  &lt;(awk -F: '$4 ~ /(^|,)deploy(,|$)/ {print $1}' snapshots/group-after-accident.txt | LC_ALL=C sort)

# TODO 4B — audit 5 sudoers draft rules
awk -F'|' '
  {
    id = $1; rule = $2
    if (rule ~ /NOPASSWD[^:]/) {
      print id ": LOI CU PHAP - thieu dau hai cham sau NOPASSWD"
    } else if (rule ~ /:[[:space:]]*ALL[[:space:]]*$/) {
      print id ": NGUY HIEM - cap ALL (full root khong mat khau)"
    } else if (rule ~ /&#92;/vim([[:space:]]|$)/) {
      print id ": NGUY HIEM - vim cho thoat ra shell root (:!sh)"
    } else if (rule !~ /(&#92;)|NOPASSWD:)[[:space:]]*&#92;//) {
      print id ": LOI - duong dan lenh khong tuyet doi"
    } else {
      print id ": DAT - luat hep dung chuan (" rule ")"
    }
  }
' snapshots/sudoers-draft.rules

# === Task 5 TODOs ===
# TODO 5A — fix only blocked parent directory
chmod u+x t5-diagnose/case-a/srv/labflow
cat t5-diagnose/case-a/srv/labflow/config/db.yml
bash bin/show-mode.sh t5-diagnose/case-a/srv/labflow t5-diagnose/case-a/srv/labflow/config/db.yml

# TODO 5B — strip CRLF and classify 4 server tickets
tr -d '&#92;r' &lt; t5-diagnose/case-c/win-deploy.sh &gt; t5-diagnose/case-c/win-deploy-fixed.sh
chmod 755 t5-diagnose/case-c/win-deploy-fixed.sh
./t5-diagnose/case-c/win-deploy-fixed.sh
awk '
  /apparmor=DENIED/ { print "TICKET-1 =&gt; MAC (AppArmor) chan mo file -&gt; sua ho so AppArmor hoac chuyen duong dan hop le" }
  /----i/           { print "TICKET-2 =&gt; Thuoc tinh bat bien (chattr +i, errno 1) -&gt; sudo chattr -i /etc/labflow/app.conf" }
  /Read-only/       { print "TICKET-3 =&gt; He thong file gan chi-doc (EROFS 30) -&gt; kiem dmesg I/O error, khong dung chmod" }
  /noexec/          { print "TICKET-4 =&gt; Diem gan /tmp co co noexec -&gt; chuyen script ra khoi /tmp hoac chay qua trinh thong dich" }
' snapshots/incident-tickets.log</code></pre>

<p><strong>2. Complete fixed script for Task 6 (<code>scripts/harden-broken.sh</code> — runs identically on macOS <code>/bin/bash</code> 3.2 and Ubuntu 26.04 <code>bash</code> 5.3):</strong></p>
<pre><code class="language-bash">#!/bin/bash
# Ban DA SUA cua scripts/harden-broken.sh — Lab Chuong 4
# Chay portable tren ca macOS (/bin/bash 3.2, BSD) lan Ubuntu (bash 5.x)

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" &amp;&amp; pwd)"
LAB_DIR="$(cd "$SCRIPT_DIR/.." &amp;&amp; pwd)"
cd "$LAB_DIR" || exit 1

echo "=== Bat dau siet quyen staging LabFlow v2.1 ==="

# 1. Dat lai sach bang find -type d (755) va -type f (644), roi tra dung 755 cho script va 600 cho .env
find staging/release -type d -exec chmod 755 {} +
find staging/release -type f -exec chmod 644 {} +
chmod 755 staging/release/scripts/deploy.sh
chmod 600 staging/release/.env

# 2. Cap bit x di xuyen cho thu muc cha staging/web/api (truoc do 0644 chan doc health.json)
chmod 755 staging/web/api
chmod 644 staging/web/api/health.json
echo "--- Kiem tra doc staging/web/api/health.json ---"
cat staging/web/api/health.json

# 3. Siet quyen thu muc SSH dung chuan OpenSSH (700 thu muc, 600 khoa rieng &amp; authorized_keys, 644 .pub)
chmod 700 staging/ssh-sim
chmod 600 staging/ssh-sim/id_ed25519 staging/ssh-sim/authorized_keys
chmod 644 staging/ssh-sim/id_ed25519.pub

# 4. Dat 1777 cho staging/scratch (giu bit dinh t VA bat bit x de tao file duoc; KHONG ha ve 777)
echo "--- Kiem tra ghi file tam vao staging/scratch ---"
chmod 1777 staging/scratch
touch staging/scratch/probe.tmp
echo "probe.tmp da duoc tao thanh cong trong staging/scratch"

echo "--- Bang che do hien tai sau khi chay script ---"
bash bin/show-mode.sh &#92;
  staging/release/.env &#92;
  staging/release/package.json &#92;
  staging/release/public/logo.png &#92;
  staging/release/scripts/deploy.sh &#92;
  staging/web/api &#92;
  staging/ssh-sim &#92;
  staging/ssh-sim/id_ed25519 &#92;
  staging/ssh-sim/id_ed25519.pub &#92;
  staging/ssh-sim/authorized_keys &#92;
  staging/scratch

echo "=== Ket thuc siet quyen ==="</code></pre>

<p><strong>Why each decision matters:</strong></p>
<ul>
<li><code>set -euo pipefail</code> guarantees that any unexpected <code>Permission denied</code> aborts deployment immediately instead of silently shipping broken staging permissions.</li>
<li><code>find staging/release -type d -exec chmod 755 {} +</code> paired with <code>-type f -exec chmod 644 {} +</code> cleanly erases any stray execute bits on data files and makes re-runs idempotent, before explicitly restoring <code>755</code> only on <code>deploy.sh</code> and <code>600</code> on <code>.env</code>.</li>
<li>Fixing <code>staging/web/api</code> to <code>755</code> restores the missing traverse bit <code>x</code> so <code>health.json</code> is reachable without ever touching unnecessary global permissions.</li>
<li>Setting <code>600</code> on the private key <code>id_ed25519</code> is a <strong>hard requirement</strong> of the OpenSSH client (if group or other has any access, <code>ssh</code> ignores the private key with <code>UNPROTECTED PRIVATE KEY FILE</code>). Setting <code>700</code> on <code>staging/ssh-sim</code> (<code>~/.ssh</code>) and <code>600</code> on <code>authorized_keys</code> is the <strong>recommended OpenSSH standard</strong> — having <code>~/.ssh</code> at <code>755</code> or <code>authorized_keys</code> at <code>644</code> does not make the client reject a private key, whereas <code>sshd</code> with <code>StrictModes yes</code> (the default) blocks key login whenever group or other can <em>write</em> to <code>~</code>, <code>~/.ssh</code>, or <code>authorized_keys</code> (such as <code>664</code> here).</li>
<li>Setting <code>1777</code> on <code>staging/scratch</code> replaces the broken uppercase <code>T</code> (<code>1666</code>) with a working execute bit while preserving the sticky bit <code>t</code> so teammates cannot delete each other's temporary files.</li>
</ul>

<p><strong>3. Verified output from running the fixed script with all 4 independent checks:</strong></p>
<div class="out">=== Bat dau siet quyen staging LabFlow v2.1 ===
--- Kiem tra doc staging/web/api/health.json ---
{"status":"ok","service":"labflow"}
--- Kiem tra ghi file tam vao staging/scratch ---
probe.tmp da duoc tao thanh cong trong staging/scratch
--- Bang che do hien tai sau khi chay script ---
-rw------- 0600 staging/release/.env
-rw-r--r-- 0644 staging/release/package.json
-rw-r--r-- 0644 staging/release/public/logo.png
-rwxr-xr-x 0755 staging/release/scripts/deploy.sh
drwxr-xr-x 0755 staging/web/api
drwx------ 0700 staging/ssh-sim
-rw------- 0600 staging/ssh-sim/id_ed25519
-rw-r--r-- 0644 staging/ssh-sim/id_ed25519.pub
-rw------- 0600 staging/ssh-sim/authorized_keys
drwxrwxrwt 1777 staging/scratch
=== Ket thuc siet quyen ===
--- Kiem chung doc lap 4 tieu chi ---
1. Chi duy nhat scripts/deploy.sh co bit chay trong staging/release:
staging/release/scripts/deploy.sh
2. Che do .env (phai 0600) va staging/web/api (phai 0755):
-rw------- 0600 staging/release/.env
drwxr-xr-x 0755 staging/web/api
3. Kiem tra chay duoc deploy.sh va doc duoc health.json:
Staging deploy script ready
{"status":"ok","service":"labflow"}
4. Che do SSH va scratch (phai giu bit dinh 1777 + probe.tmp ton tai):
drwx------ 0700 staging/ssh-sim
-rw------- 0600 staging/ssh-sim/id_ed25519
-rw------- 0600 staging/ssh-sim/authorized_keys
drwxrwxrwt 1777 staging/scratch
probe.tmp: OK</div>
</details>

<h3>🚀 Extra challenge</h3>
<ol>
<li><strong>Write a portable pre-deploy permission gate script (<code>scripts/audit-staging.sh</code>):</strong> Accept an optional lab directory path (defaulting to the current directory <code>.</code>) and, without modifying any files, check four invariants inside <code>&lt;dir&gt;/staging/</code>, exiting non-zero if any check fails: (a) <code>staging/release/.env</code> is exactly <code>0600</code>, (b) zero non-<code>.sh</code> files in <code>staging/release</code> have any execute bit (<code>-perm -u+x</code>), (c) <code>staging/ssh-sim</code> is <code>0700</code> and <code>id_ed25519</code> is <code>0600</code>, and (d) <code>staging/scratch</code> ends with lowercase <code>t</code> (sticky + execute). <strong>Do NOT re-run <code>chuan-bi.sh ~/lab-lnx-4</code></strong> (that would wipe your completed work!). Instead, build a separate broken copy with <code>bash ~/lab-lnx-4-setup/chuan-bi.sh /tmp/thu/lab</code>, run <code>bash /tmp/thu/lab/scripts/harden-broken.sh</code>, and point your audit script at <code>/tmp/thu/lab</code>. <em>Done when:</em> <code>bash ~/lab-lnx-4/scripts/audit-staging.sh /tmp/thu/lab</code> fails with clear error messages, and <code>bash ~/lab-lnx-4/scripts/audit-staging.sh ~/lab-lnx-4</code> exits <code>0</code> with <code>AUDIT PASS</code>.</li>
<li><strong>Inspect real ACLs on your own OS (safely inside <code>~/lab-lnx-4</code>):</strong> On <strong>macOS</strong>, test NFSv4 ACLs on a throwaway file using <code>cd ~/lab-lnx-4/t3-special-bits &amp;&amp; touch acl-test.txt &amp;&amp; chmod +a "everyone deny write" acl-test.txt &amp;&amp; ls -le acl-test.txt</code>, then clear it with <code>chmod -N acl-test.txt</code>. On <strong>Ubuntu/WSL</strong> (with package <code>acl</code> installed), run <code>cd ~/lab-lnx-4/t3-special-bits &amp;&amp; mkdir -p acl-test &amp;&amp; setfacl -m u:$USER:rwx acl-test &amp;&amp; chmod 750 acl-test &amp;&amp; getfacl -c acl-test</code> and watch <code>getfacl -c</code> print <code>#effective:r-x</code>. <em>Done when:</em> you see the trailing <code>+</code> appear in <code>ls -l</code> and understand how ACLs interact with <code>chmod</code> on your OS.</li>
<li><strong>Read-only security audit of your own machine (zero changes):</strong> Run <code>find /usr/bin -perm -4000 -type f 2&gt;/dev/null | sort</code> (compare what you see against Lesson 4.3's Ubuntu list — notice <code>/usr/bin/sudo</code> itself!) and inspect <code>ls -ld ~/.ssh</code> if you have SSH keys configured. On macOS, also run <code>dscl . -read /Users/"$USER" UniqueID PrimaryGroupID</code> (Lesson 4.4) to see where macOS stores user IDs instead of <code>/etc/passwd</code>. <em>Done when:</em> you can explain why every single binary returned by your <code>find</code> command needs setuid and confirm <code>~/.ssh</code> (if present) is <code>700</code>.</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p>In OJT at FPT Software and junior backend/DevOps interviews, Linux permissions and "Permission denied" debugging are among the fastest ways interviewers separate developers who truly understand Linux from those who blindly type <code>sudo</code> or <code>chmod 777</code>. Every day on a VPS you deal with nginx (<code>www-data</code>) reading app assets, Node.js/Docker containers writing upload folders, GitHub Actions CI restarting a single systemd unit via narrow <code>sudoers</code>, and keeping <code>.env</code> / SSH keys locked at <code>0600</code>.</p>
<p><strong>Common interview questions (with concise model answers):</strong></p>
<ol>
<li><strong>"A file <code>/srv/app/config/db.yml</code> is <code>-rw-r--r--</code> (644), yet nginx (<code>www-data</code>) gets <code>Permission denied</code>. Why, and how do you diagnose and fix it without <code>777</code>?"</strong><br><em>Model answer:</em> Reading a file requires execute/traverse (<code>x</code>) on <em>every</em> parent directory along the path. I would check nginx's worker identity (<code>ps -o user,cmd -C nginx</code> / <code>id www-data</code>), walk the path with <code>namei -l /srv/app/config/db.yml</code> to spot the blocked parent (e.g. <code>/srv/app</code> at <code>750</code>), reproduce with <code>sudo -u www-data cat …</code> (never <code>sudo cat</code>), and grant minimal traverse access such as <code>chmod o+x /srv/app</code> (<code>751</code>) or a shared read group.</li>
<li><strong>"Why can a normal user delete a <code>444</code> (read-only) file owned by <code>root</code>, and how does <code>/tmp</code> stop users from deleting each other's files?"</strong><br><em>Model answer:</em> Deleting a file calls <code>unlink()</code>, which modifies the <em>directory's</em> name-to-inode table — so it checks <code>w</code> on the parent directory, not the file. <code>/tmp</code> is world-writable (<code>1777</code>, <code>drwxrwxrwt</code>) and uses the <strong>sticky bit</strong> (<code>1000</code>), which adds one rule: only the file's owner, the directory's owner, or <code>root</code> may unlink or rename entries inside it.</li>
<li><strong>"You added yourself to the <code>docker</code> group with <code>usermod</code>, yet either <code>docker ps</code> still says <code>permission denied</code> OR you lost <code>sudo</code> access. Explain both bugs."</strong><br><em>Model answer:</em> Losing <code>sudo</code> happens when you run bare <code>usermod -G docker $USER</code> instead of <code>usermod -aG docker $USER</code> — omitting <code>-a</code> overwrites all supplementary groups. Still seeing <code>permission denied</code> after <code>-aG</code> happens because group membership is copied into a process at login; the running shell keeps its old list (<code>id</code> differs from <code>id $USER</code>) until you log out and back in or open a subshell with <code>newgrp docker</code>.</li>
</ol>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">First-match class (Owner/Group/Other)</span><span class="v">The kernel checks only the first matching tier (EUID vs owner, then groups, then other) and stops — bits never stack.</span></div>
<div class="kv"><span class="k">Traverse bit (<code>x</code> on a directory)</span><span class="v">Permission to pass through a directory to reach paths inside; required on every parent component of a path.</span></div>
<div class="kv"><span class="k">Capital <code>X</code> (<code>chmod u=rwX,go=rX</code>)</span><span class="v">Grants execute only to directories and files that already have an execute bit — useful BEFORE <code>-R 755</code>, useless after.</span></div>
<div class="kv"><span class="k"><code>umask</code> (permission mask)</span><span class="v">Per-process bitwise stencil clearing bits from default <code>666</code> (files) / <code>777</code> (dirs); inherited by child processes and services.</span></div>
<div class="kv"><span class="k">Special bits (<code>4</code> setuid / <code>2</code> setgid / <code>1</code> sticky)</span><span class="v">4th octal digit shown as <code>s/S</code> and <code>t/T</code>; uppercase warns that the underlying <code>x</code> bit is missing.</span></div>
<div class="kv"><span class="k">POSIX ACL &amp; <code>mask</code> (<code>+</code>)</span><span class="v">Per-user/group entries via <code>setfacl</code>/<code>getfacl</code>; <code>chmod</code>'s group digit alters the ACL <code>mask</code> ceiling.</span></div>
<div class="kv"><span class="k">Narrow <code>sudoers</code> (<code>visudo</code>)</span><span class="v">Scoped privilege rules in <code>/etc/sudoers.d/</code> (mode <code>0440</code>, absolute paths, <code>NOPASSWD:</code> with colon), checked with <code>visudo -c</code> and <code>sudo -n</code>.</span></div>
<div class="kv"><span class="k"><code>EACCES</code> (13) vs errno 1 vs <code>EROFS</code> (30)</span><span class="v">Three distinct failure messages: bit denial (<code>Permission denied</code>), ownership/immutable/sticky (<code>Operation not permitted</code>), and read-only mount (<code>Read-only file system</code>).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Never stack permissions mentally: the kernel picks the first matching class (Owner → Group → Other), checks <code>x</code> on every directory along the path, and checks directory <code>w</code> (not file <code>w</code>) for deletion (<code>unlink</code>).</li>
<li>Never run <code>chmod -R 755</code> or <code>chmod -R 777</code> on an app tree; use <code>find -type d</code> / <code>find -type f</code> to reset cleanly, lock <code>.env</code> and SSH private keys to <code>0600</code> (<code>~/.ssh</code> to <code>0700</code>), and remember <code>umask</code> clears bits rather than subtracting numbers.</li>
<li>Pair every world-writable directory with the sticky bit (<code>1777</code>), every shared Linux team directory with <code>chgrp</code> + <code>2775</code> + <code>umask 002</code>, treat uppercase <code>S/T</code> as a misconfiguration alarm, and audit <code>find / -perm -4000</code> on inherited servers.</li>
<li>Audit <code>/etc/passwd</code> for stray UID <code>0</code> lines, always pass <code>-aG</code> to <code>usermod</code>, re-login after group changes, and keep CI privilege scoped to narrow <code>/etc/sudoers.d/</code> rules verified with <code>visudo -c</code> and <code>sudo -n</code>.</li>
<li>Diagnose "Permission denied" with the 6-step method (who → path → reproduce as that user → non-bit causes → AppArmor/SELinux → fix ONE thing) — and dive deeper into kernel internals in <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-9-4-quyen">OS for Developers 9.6</a>, <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-9-7-capabilities">9.7</a>, and <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-13-3-leo-thang">13.3</a> (plus <code>~/.bashrc</code> <code>umask</code> in <a href="/courses/linux-bash/learn?lessonSlug=lnx-8-2-file-khoi-dong">Chapter 8</a> and systemd <code>UMask=</code> in <a href="/courses/linux-bash/learn?lessonSlug=lnx-11-1-systemd-unit">Chapter 11</a>).</li>
</ul>

<a class="link-card" href="https://man7.org/linux/man-pages/dir_section_1.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Linux man-pages — Section 1 (User commands: chmod, chown, id, namei, stat, su)</span><span class="lc-sub">Official reference for every permission, ownership, and path-walking command practised in this lab, including GNU chmod's setgid preservation rule on directories.</span></span>
</a>
<a class="link-card" href="https://man7.org/linux/man-pages/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Linux man-pages project — path_resolution(7), inode(7), capabilities(7), passwd(5)</span><span class="lc-sub">Authoritative kernel and file-format manuals explaining path traversal checks, special mode bits, Linux capabilities, and account file formats.</span></span>
</a>
<a class="link-card" href="https://www.gnu.org/software/bash/manual/bash.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐚</span>
  <span class="lc-body"><span class="lc-title">GNU Bash Reference Manual — umask, subshells, and exit status 126</span><span class="lc-sub">Official Bash manual covering the umask builtin, subshell isolation for temporary umask tests, and shell exit codes (126 = found but not executable).</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Lab thực hành · Quyền, bit đặc biệt, người dùng, sudo &amp; chẩn đoán Permission denied</span>
<h2>Siết quyền, kiểm toán tài khoản và chẩn đoán "Permission denied" cho LabFlow</h2>
<p class="lead">Đưa toàn bộ kỹ năng Chương 4 vào một ca siết bảo mật staging thật: tự tay chứng minh nhân hệ điều hành chọn lớp quyền không cộng dồn, khắc phục sạch tai nạn <code>chmod -R 755</code> và chứng minh <code>umask</code> (mặt nạ quyền) xoá bit chứ không trừ số, cấu hình thư mục bit dính (sticky bit) và kiểm toán ảnh chụp SUID/ACL, rà soát <code>/etc/passwd</code>, nhóm và luật <code>sudoers</code> hẹp, chạy quy trình 6 bước chẩn đoán "Permission denied" thay vì đoán mò hay vớ lấy <code>sudo</code>, rồi tự bắt và sửa 4 lỗi quyền có thật trong script siết quyền staging bị hỏng.</p>

<h3>🎬 Bối cảnh</h3>
<p>Nối tiếp ca điều tra sự cố ở Lab 3 trên đồ án SWP391 <strong>LabFlow</strong> (Express + TypeScript + Prisma + PostgreSQL + Redis phía sau nginx trên một VPS Ubuntu 24.04), một bạn cùng nhóm vội "chữa cháy" lỗi quyền trên môi trường staging trước buổi demo thứ Sáu và để lại một phiếu sự cố (ticket) khẩn:</p>
<blockquote><p>"Nhóm vừa chạy <code>chmod -R 755</code> lên cả thư mục phát hành staging để sửa một lỗi, giờ tệp <code>.env</code> thì ai trên máy cũng đọc được còn <code>package.json</code> và <code>logo.png</code> đều mang bit chạy. Trong khi đó thư mục <code>vault/</code> từ chối lệnh <code>ls</code> nhưng <code>cat vault/api-token.txt</code> vẫn in ra mã bí mật, tệp ghi chú phát hành mang <code>r--rwxrwx</code> mà chính chủ lại bị báo <code>Permission denied</code>, thư mục <code>ssh-keys/</code> bị OpenSSH từ chối, còn <code>staging/web/api/health.json</code> đang là <code>0644</code> mà đọc vẫn báo <code>Permission denied</code>. Nhóm cũng đã xuất ảnh chụp <code>/etc/passwd</code>, <code>/etc/group</code>, danh sách <code>find / -perm -4000</code>, bản nháp luật <code>sudoers</code> và bốn phiếu lỗi máy chủ từ VPS. Nhờ bạn kiểm toán toàn bộ, chẩn đoán theo quy trình 6 bước và sửa lại <code>scripts/harden-broken.sh</code>."</p></blockquote>
<p>Thời lượng dự kiến: <strong>60–90 phút</strong>. Mọi nhiệm vụ chạy hoàn toàn bên trong một sân tập cô lập <code>~/lab-lnx-4</code> — <strong>không dùng <code>sudo</code></strong> và không đụng tới bất kỳ tệp nào bên ngoài thư mục lab.</p>
<p>Bài lab này luyện trực tiếp cả năm bài của Chương 4: <a href="/courses/linux-bash/learn?lessonSlug=lnx-4-1-mo-hinh-quyen">4.1 — Mô hình quyền &amp; rwx trên thư mục</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-4-2-chmod-chown-umask">4.2 — chmod, chown và umask</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-4-3-bit-dac-biet">4.3 — setuid, setgid, bit dính &amp; ACL POSIX</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-4-4-nguoi-dung-nhom-sudo">4.4 — Người dùng, nhóm và sudo</a> và <a href="/courses/linux-bash/learn?lessonSlug=lnx-4-5-chan-doan-permission-denied">4.5 — Chẩn đoán "Permission denied" thay vì vớ lấy sudo</a>.</p>

<div class="note-ct"><p><strong>Gắn với vận hành thật của cuongthai.com:</strong> Trên <strong>cuongthai.com</strong> (Cloudflare → nginx → Docker Compose gồm Next.js, Express, PostgreSQL và Redis trên một VPS 6 GB RAM), giữ chặt ranh giới quyền không phải chuyện lý thuyết. Ngày <strong>10/10/2026</strong>, việc chạy dev/test ở máy cá nhân với khoá Cloudflare R2 thật đã vô tình ghi rác 98 tệp test lên bucket production và gửi email báo cáo thật ra ngoài — cho thấy quyền quá rộng biến một thao tác nhầm thành sự cố thật nhanh cỡ nào. Trên VPS, nguyên tắc quyền tối thiểu (least privilege) bắt đầu từ chế độ <code>0600</code> cho <code>.env</code> và khoá riêng SSH, tài khoản dịch vụ riêng với shell <code>/usr/sbin/nologin</code>, luật <code>sudoers</code> hẹp cho CI (xem thêm <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-1-cau-hinh-song-ngoai-tao-tac">Deploy lên VPS 4.1</a> và <a href="/courses/deploy-vps/learn?lessonSlug=deploy-15-1-may-ten-mien-https">15.1</a>), và tuyệt đối không "chữa" lỗi đi xuyên đường dẫn bằng <code>chmod -R 777</code>.</p></div>

<div class="callout ok"><p><strong>Năm liên tưởng đời thường cầm theo suốt bài lab:</strong> (1) <strong><code>rwx</code> trên file so với thư mục</strong>: hãy tưởng tượng một toà nhà văn phòng — <code>x</code> trên thư mục là <em>thẻ từ đi xuyên hành lang</em>, <code>r</code> là <em>bảng danh bạ treo tường</em> liệt kê tên các phòng, còn <code>w</code> là quyền <em>gắn thêm hoặc tháo biển tên</em> khỏi bảng đó. Xoá một file (<code>unlink</code> — gỡ liên kết) là tháo biển tên khỏi hành lang — tức là sửa <em>thư mục</em>, không phải sửa căn phòng bên trong! (2) <strong>Quy tắc chọn lớp chủ / nhóm / khác</strong>: bác bảo vệ chỉ kiểm ĐÚNG <em>thẻ khớp đầu tiên</em> (Chủ → Nhóm → Khác) rồi dừng ngay — quyền không bao giờ cộng dồn. (3) <strong><code>umask</code> (mặt nạ quyền)</strong> là <em>tấm khuôn che sơn xịt</em>: nó che bớt những bit không cho phun lên file mới (<code>666</code>) và thư mục mới (<code>777</code>); nó xoá bit chứ không làm phép trừ số học. (4) <strong>Bit dính — sticky bit (<code>1777</code>)</strong> là <em>bảng ghi chú chung của ký túc xá</em>: ai cũng dán giấy nhớ lên được, nhưng bạn chỉ gỡ được tờ giấy của chính mình. (5) <strong><code>sudo</code></strong> là <em>mượn thẻ quản lý toà nhà ở quầy lễ tân</em> (có ký sổ theo dõi và chỉ mở đúng MỘT cửa), còn <code>su -</code> là xin luôn chìa vạn năng của quản lý.</p></div>

<div class="callout warn"><p><strong>Góc kẻ xấu / bảo mật thực chiến:</strong> Trong bộ ảnh chụp VPS của lab có sẵn ba chiêu kinh điển kẻ tấn công dùng sau khi đột nhập: (1) <strong>tài khoản cửa hậu mang UID 0</strong> (<code>maint:x:0:0:…</code>) giấu trong <code>/etc/passwd</code> — vì nhân kiểm con số UID <code>0</code> chứ không nhìn tên <code>root</code>; (2) <strong>tệp thực thi setuid-root lạ</strong> thả trong <code>/tmp/.cache-sh</code> và <code>/srv/labflow/bin/node-helper</code> để giữ quyền root âm thầm; và (3) <strong>thư mục <code>777</code> không có bit dính</strong> cộng thêm <strong>luật <code>sudoers</code> cho chạy <code>vim</code></strong> (chỉ cần gõ <code>:!sh</code> bên trong <code>vim</code> là thoát thẳng ra shell root). Kiểm toán cả ba chỉ mất vài giây bằng <code>awk</code>, <code>comm</code> và <code>grep</code> khi bạn biết phải nhìn vào đâu.</p></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Nhiệm vụ 1</span><span class="lz-t">Mô hình quyền</span><span class="lz-d">Chứng minh <code>477</code> không cộng dồn, thư mục <code>100</code> chỉ có <code>x</code>, xoá file <code>444</code> nhờ <code>w</code> của thư mục và <code>x</code> xuyên đường dẫn.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 2</span><span class="lz-t">chmod &amp; umask</span><span class="lz-d">So chữ <code>X</code> hoa trước và sau tai nạn <code>-R 755</code>, khôi phục bằng <code>find</code>, siết SSH và chứng minh <code>umask 033</code>, <code>+x</code> vs <code>a+x</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 3</span><span class="lz-t">Bit đặc biệt &amp; ACL</span><span class="lz-d">Thử bit dính <code>1777</code>/<code>1666</code> (<code>T</code> hoa) và bẫy <code>777</code>, <code>umask 002</code> vs <code>022</code>, và kiểm toán ảnh chụp SUID/ACL Ubuntu.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 4</span><span class="lz-t">Tài khoản &amp; sudoers</span><span class="lz-d">Bắt tài khoản UID 0 lạ trong <code>passwd</code>, phát hiện tai nạn <code>usermod -G</code> và rà soát 5 luật <code>sudoers</code> nháp.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 5</span><span class="lz-t">Chẩn đoán 6 bước</span><span class="lz-d">Bắt đúng 3 ca lỗi sống (thiếu <code>x</code> thư mục, thiếu <code>x</code> script, CRLF) và phân loại 4 phiếu sự cố (AppArmor, <code>chattr +i</code>, <code>ro</code>, <code>noexec</code>).</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 6</span><span class="lz-t">Sửa script siết quyền</span><span class="lz-d">Chẩn đoán và sửa trọn 4 lỗi quyền trong <code>scripts/harden-broken.sh</code> (2 gắn <code>TODO</code>, 2 không gắn nhãn) rồi kiểm 4 tiêu chí.</span></div>
</div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Tầng 4 · Phía trên các bit (4.3 / 4.5)</span><span class="lz-v">Kiểm soát truy cập bắt buộc MAC (AppArmor trên Ubuntu, SELinux trên Fedora), ACL POSIX (dấu <code>+</code> &amp; <code>mask</code>), tuỳ chọn gắn (<code>ro</code>, <code>noexec</code>), thuộc tính bất biến <code>chattr +i</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 3 · Đặc quyền &amp; danh tính (4.3–4.4)</span><span class="lz-v">UID/GID trong <code>/etc/passwd</code> &amp; <code>/etc/group</code>, <code>id</code> so với <code>id $USER</code>, bit đặc biệt (<code>4</code> setuid, <code>2</code> setgid, <code>1</code> dính), luật <code>sudoers</code> hẹp.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 2 · Đổi quyền &amp; mặc định (4.2)</span><span class="lz-v"><code>chmod</code> hệ tám và ký hiệu, chữ <code>X</code> hoa, <code>find -type d/-type f</code>, <code>chown</code>/<code>chgrp</code>, mặt nạ <code>umask</code> theo từng tiến trình.</span></div>
<div class="lz-layer"><span class="lz-k">Tầng 1 · Kiểm 9 bit của nhân (4.1)</span><span class="lz-v">Chọn lớp khớp đầu tiên (Chủ → Nhóm → Khác, không cộng dồn), kiểm bit <code>x</code> đi xuyên trên mọi thư mục cha, <code>unlink()</code> cần <code>w</code> của thư mục.</span></div>
</div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<p>Sau khi hoàn thành bài lab, bạn có thể tự tin nói:</p>
<ul>
<li>Tôi đọc được mọi chuỗi 10 ký tự quyền và số hệ tám (octal) 4 chữ số, giải thích được vì sao chính chủ vẫn bị chặn bởi <code>r--rwxrwx</code> và phân biệt rõ <code>r</code>, <code>w</code>, <code>x</code> trên thư mục so với trên file.</li>
<li>Tôi khắc phục sạch một tai nạn <code>chmod -R 755</code> bằng <code>find -type d</code> và <code>find -type f</code>, khoá chặt <code>.env</code> và thư mục SSH đúng chuẩn OpenSSH, và tính chính xác chế độ file mới cho mọi <code>umask</code> (kể cả mặt nạ kiểu <code>033</code>).</li>
<li>Tôi cấu hình và kiểm tra được thư mục có bit dính (<code>1777</code>), nhận ra ngay cảnh báo chữ hoa <code>S</code>/<code>T</code> cùng bẫy mặt nạ (<code>mask</code>) của ACL POSIX, và rà soát được danh sách tệp setuid so với danh sách chuẩn.</li>
<li>Tôi kiểm toán được <code>/etc/passwd</code>, <code>/etc/group</code> và các luật <code>/etc/sudoers.d/</code> để bắt tài khoản cửa hậu UID 0, tai nạn xoá nhóm <code>usermod -G</code> và các luật <code>sudoers</code> nguy hiểm.</li>
<li>Tôi áp dụng được quy trình 6 bước để phân biệt lỗi bit quyền (<code>EACCES</code> 13), lỗi quyền sở hữu/bất biến (mã lỗi 1 / <code>Operation not permitted</code>), đĩa gắn chỉ-đọc (<code>EROFS</code> 30), CRLF và AppArmor/SELinux — sửa đúng MỘT nguyên nhân gốc thay vì vớ lấy <code>sudo</code> hay <code>chmod 777</code>.</li>
</ul>
<div class="callout ok"><p><strong>Tiêu chí đạt của cả bài lab:</strong></p>
<ul>
<li>Nhiệm vụ 1: <code>t1-model/release-note.txt</code> có <code>2</code> dòng (chế độ <code>0677</code>), <code>t1-model/vault</code> trả về <code>0755</code> sau khi đọc được <code>LABFLOW_STAGE_DEMO_CODE=LF-2026-OK</code>, <code>t1-model/readonly-demo/locked.conf</code> bị xoá dù là <code>0444</code>, và <code>t1-model/path-maze/zone/gate/db.yml</code> in <code>db_host: pg-staging.internal</code> sau khi chỉ đổi <code>t1-model/path-maze/zone</code>.</li>
<li>Nhiệm vụ 2: <code>ruined-app</code> sạch hoàn toàn (<code>0755</code> cho thư mục &amp; <code>deploy.sh</code>, <code>0644</code> cho file dữ liệu, <code>0600</code> cho <code>.env</code>), <code>ssh-keys</code> đúng chuẩn OpenSSH (<code>0700</code> / <code>0600</code> / <code>0644</code> / <code>0600</code>), <code>umask 033</code> tạo ra file <code>0644</code> &amp; thư mục <code>0744</code>, và dưới <code>umask 077</code> thì <code>chmod +x</code> cho <code>0700</code> còn <code>chmod a+x</code> cho <code>0711</code>.</li>
<li>Nhiệm vụ 3: <code>t3-special-bits/scratch</code> đạt <code>drwxrwxrwt 1777</code> và tạo được <code>test.tmp</code>; <code>comm -23</code> bắt đúng 2 tệp SUID lạ (<code>/srv/labflow/bin/node-helper</code> và <code>/tmp/.cache-sh</code>); phân lọc đủ cả 4 nhóm bất thường bit đặc biệt/ACL trong <code>snapshots/special-bits-audit.txt</code>.</li>
<li>Nhiệm vụ 4: <code>awk</code> bắt được tài khoản UID 0 lạ <code>maint</code>, <code>comm -23</code> liệt kê đủ 3 nhóm <code>deploy</code> bị mất (<code>developers</code>, <code>docker</code>, <code>sudo</code>), và chỉ duy nhất luật <code>R1</code> đạt kiểm toán <code>sudoers</code>.</li>
<li>Nhiệm vụ 5 &amp; Nhiệm vụ 6: cả 3 ca lỗi sống đều chạy xanh (đọc được <code>db.yml</code>, chạy được <code>run-job.sh</code>, chạy được <code>win-deploy-fixed.sh</code> sau khi bỏ CR), phân loại đủ 4 phiếu sự cố máy chủ, và <code>scripts/harden-broken.sh</code> sau khi sửa thoát <code>0</code> với <code>set -euo pipefail</code>, qua đủ cả 4 phép kiểm độc lập.</li>
</ul></div>

<h3>🧰 Chuẩn bị</h3>
<p><strong>Tương thích nền tảng:</strong> Toàn bộ 6 nhiệm vụ thực hành chạy được trên cả <strong>macOS</strong> (<code>/bin/bash</code> 3.2.57, công cụ BSD <code>stat -f</code>, BSD <code>chmod</code>, hệ tệp APFS) lẫn <strong>Ubuntu / WSL2</strong> (đã kiểm trên 26.04: <code>bash</code> 5.3, bộ lệnh coreutils ở đó là bản viết lại bằng Rust tên <em>uutils</em> 0.10; còn 24.04 dùng <code>bash</code> 5.2 và GNU coreutils 9.4 — cả hai đều dùng <code>stat -c</code>). Có năm khác biệt thật giữa hai hệ điều hành đã được xử lý rõ trong lab: (1) <strong>đọc chế độ hệ tám &amp; câu báo lỗi</strong>: Ubuntu dùng <code>stat -c '%A %04a %n'</code> còn macOS dùng <code>stat -f '%Sp %Mp%Lp %N'</code> (chú ý <code>%Lp</code> đứng một mình chỉ in 3 chữ số, bỏ mất chữ số thứ tư của bit đặc biệt!) — bộ khởi đầu có sẵn tệp bọc di động 6 dòng <code>bin/show-mode.sh</code> để các chế độ quyền khớp nhau trên cả hai máy, còn câu báo lỗi của <code>ls</code>/<code>stat</code>/<code>touch</code> thì mỗi hệ một kiểu chữ (ví dụ cùng một thư mục bị chặn, Ubuntu 26.04 in <code>stat: cannot statx '…': Permission denied</code>, macOS in <code>stat: …: stat: Permission denied</code>); (2) <strong>đi dọc đường dẫn</strong>: Ubuntu có <code>namei -l</code> còn macOS không có — <code>bin/walk-path.sh</code> cài đúng vòng lặp <code>while [ "$p" != "." ]</code> di động từ Bài 4.5; (3) <strong>setgid trên thư mục &amp; <code>chmod 775</code></strong>: theo ngữ nghĩa BSD của macOS, file mới luôn tự lấy nhóm của thư mục mà không cần <code>setgid</code>, và <code>chmod 775</code> gỡ luôn <code>setgid</code> (cũng như môi trường hộp cát/gắn giới hạn sẽ tước bit <code>setuid</code>/<code>setgid</code>), trong khi GNU Linux giữ nguyên <code>setgid</code> của thư mục trừ khi bạn dùng <code>g-s</code> hoặc <code>00775</code>; (4) <strong><code>umask</code> lúc đăng nhập</strong>: người dùng thường trên Ubuntu nhận <code>0002</code> nhờ <code>pam_umask</code> (nhóm riêng của người dùng — user private group), còn macOS và <code>root</code> Linux nhận <code>022</code> — <code>chuan-bi.sh</code> đặt tường minh <code>umask 022</code> để các thư mục ban đầu đều là <code>0755</code> trên cả hai máy, còn Nhiệm vụ 2–3 luôn đặt <code>umask</code> trong shell con <code>(umask …)</code>; và (5) <strong>các lệnh chỉ Linux / cần root</strong> (<code>useradd</code>, <code>usermod</code>, <code>visudo</code>, <code>setfacl</code>/<code>getfacl</code>, <code>namei -l</code>, <code>lsattr</code>, <code>findmnt</code>) được kiểm toán an toàn tại đây qua ảnh chụp Ubuntu và gom riêng trong mục <strong>🐧 Chỉ Linux</strong> ở cuối phần Nhiệm vụ. Mọi khối output mong đợi của Nhiệm vụ 1–6 bên dưới là kết quả chạy thật trên <strong>Ubuntu 26.04 (WSL2), <code>bash</code> 5.3, tài khoản thường, không <code>sudo</code></strong>; cùng bộ script đó cũng đã chạy trên macOS, chỉ khác câu chữ ở các dòng báo lỗi.</p>
<p>Nếu terminal trên macOS đang mở sẵn bằng <code>zsh</code> (dấu nhắc kết thúc bằng <code>%</code>), hãy gõ <code>bash</code> trước khi làm bài. Trên WSL2, luôn đặt thư mục lab trong hệ tệp Linux <code>~/lab-lnx-4</code> (không đặt dưới <code>/mnt/c/…</code> vì hệ tệp Windows không áp bit <code>chmod</code> Linux khi chưa bật <code>metadata</code>). Không lệnh nào trong Nhiệm vụ 1–6 cần <code>sudo</code>.</p>

<p><strong>1. Dựng trọn bộ khởi đầu ngay trên máy bạn.</strong> Chép và chạy đúng MỘT khối lệnh sau — nó tạo <code>~/lab-lnx-4-setup</code> chứa nguyên vẹn hai tệp khởi đầu (<code>harden-broken.sh</code> và <code>chuan-bi.sh</code>), rồi dựng sân tập <code>~/lab-lnx-4</code>:</p>
<pre><code class="language-bash">mkdir -p ~/lab-lnx-4-setup &amp;&amp; cd ~/lab-lnx-4-setup

cat &gt; harden-broken.sh &lt;&lt;'HARDEN_BROKEN_EOF'
#!/bin/bash
# Script siet quyen staging BI HONG (co y) cho Nhiem vu 6 — Lab Chuong 4
# Chay tu thu muc goc cua lab (vd: bash scripts/harden-broken.sh) de nhin 4 loi that,
# roi tu chan doan va sua cho den khi vuot qua ca 4 tieu chi kiem tra!

SCRIPT_DIR="$(cd "$(dirname "$0")" &amp;&amp; pwd)"
LAB_DIR="$(cd "$SCRIPT_DIR/.." &amp;&amp; pwd)"
cd "$LAB_DIR" || exit 1

echo "=== Bat dau siet quyen staging LabFlow v2.1 ==="

# TODO 1: sau khi chay, staging/release/.env va package.json van co bit chay (0755)
# va .env bi nguoi khac doc duoc (khong phai 0600)
chmod -R 755 staging/release
chmod -R u=rwX,go=rX staging/release

# Khong phai moi loi deu gan nhan TODO — doc ky output loi ben duoi de tu chan doan:
chmod 644 staging/web/api/health.json 2&gt;/dev/null || true
echo "--- Kiem tra doc staging/web/api/health.json ---"
cat staging/web/api/health.json || true

# TODO 2: kiem toan SSH bao staging/ssh-sim/ qua mo (can 0700 cho thu muc,
# 0600 cho id_ed25519 va authorized_keys, 0644 cho id_ed25519.pub)
chmod 755 staging/ssh-sim
chmod 644 staging/ssh-sim/id_ed25519 staging/ssh-sim/id_ed25519.pub staging/ssh-sim/authorized_keys

echo "--- Kiem tra ghi file tam vao staging/scratch ---"
chmod 1666 staging/scratch
touch staging/scratch/probe.tmp || true
if [ -f staging/scratch/probe.tmp ]; then
  echo "probe.tmp da duoc tao thanh cong trong staging/scratch"
fi

echo "--- Bang che do hien tai sau khi chay script ---"
bash bin/show-mode.sh &#92;
  staging/release/.env &#92;
  staging/release/package.json &#92;
  staging/release/public/logo.png &#92;
  staging/release/scripts/deploy.sh &#92;
  staging/web/api &#92;
  staging/ssh-sim &#92;
  staging/ssh-sim/id_ed25519 &#92;
  staging/ssh-sim/id_ed25519.pub &#92;
  staging/ssh-sim/authorized_keys &#92;
  staging/scratch

echo "=== Ket thuc siet quyen ==="
HARDEN_BROKEN_EOF

cat &gt; chuan-bi.sh &lt;&lt;'CHUAN_BI_EOF'
#!/bin/bash
# Dung moi truong thu hanh co lap cho Lab Chuong 4 (macOS bash 3.2 &amp; Ubuntu bash 5)
# Cach dung: bash chuan-bi.sh [thu-muc-dich]
# Mac dinh: tao thu muc ./lab ngay canh script nay (tren may hoc ban co the truyen ~/lab-lnx-4).

set -eu
umask 022

SCRIPT_DIR="$(cd "$(dirname "$0")" &amp;&amp; pwd)"
LAB_DIR="&#36;{1:-$SCRIPT_DIR/lab}"

# Rao an toan: khong bao gio xoa /, $HOME hay thu muc ngoai ten lab
case "$LAB_DIR" in
  ""|"/"|"$HOME"|"$HOME/")
    echo "Loi an toan: thu muc dich khong hop le: $LAB_DIR" &gt;&amp;2
    exit 1
    ;;
  */lab|*/lab-lnx-4|lab|lab-lnx-4)
    ;;
  *)
    echo "Loi an toan: ten thu muc dich phai ket thuc bang /lab hoac /lab-lnx-4 (nhan: $LAB_DIR)" &gt;&amp;2
    exit 1
    ;;
esac

if [ -d "$LAB_DIR" ]; then
  chmod -R u+rwX "$LAB_DIR" 2&gt;/dev/null || true
  rm -rf "&#36;{LAB_DIR:?}"
fi

mkdir -p &#92;
  "$LAB_DIR/bin" &#92;
  "$LAB_DIR/scripts" &#92;
  "$LAB_DIR/snapshots" &#92;
  "$LAB_DIR/t1-model/vault" &#92;
  "$LAB_DIR/t1-model/readonly-demo" &#92;
  "$LAB_DIR/t1-model/path-maze/zone/gate" &#92;
  "$LAB_DIR/t2-chmod-umask/clean-app/config" &#92;
  "$LAB_DIR/t2-chmod-umask/clean-app/scripts" &#92;
  "$LAB_DIR/t2-chmod-umask/ruined-app/config" &#92;
  "$LAB_DIR/t2-chmod-umask/ruined-app/scripts" &#92;
  "$LAB_DIR/t2-chmod-umask/ssh-keys" &#92;
  "$LAB_DIR/t2-chmod-umask/umask-lab" &#92;
  "$LAB_DIR/t3-special-bits/scratch" &#92;
  "$LAB_DIR/t3-special-bits/team-shared" &#92;
  "$LAB_DIR/t5-diagnose/case-a/srv/labflow/config" &#92;
  "$LAB_DIR/t5-diagnose/case-b" &#92;
  "$LAB_DIR/t5-diagnose/case-c" &#92;
  "$LAB_DIR/staging/release/public" &#92;
  "$LAB_DIR/staging/release/scripts" &#92;
  "$LAB_DIR/staging/web/api" &#92;
  "$LAB_DIR/staging/ssh-sim" &#92;
  "$LAB_DIR/staging/scratch"

# 0. Cong cu tro giup di dong (in che do 10 ky tu + 4 chu so thong nhat tren macOS BSD va Ubuntu GNU)
cat &gt; "$LAB_DIR/bin/show-mode.sh" &lt;&lt;'EOF'
#!/bin/bash
# In 10 ky tu quyen + 4 chu so he tam + ten duong dan (di dong macOS &amp; Linux)
set -eu
for target in "$@"; do
  case "$(uname -s)" in
    Darwin) stat -f '%Sp %Mp%Lp %N' "$target" ;;
    *)      stat -c '%A %04a %n' "$target" ;;
  esac
done
EOF
chmod 755 "$LAB_DIR/bin/show-mode.sh"

cat &gt; "$LAB_DIR/bin/walk-path.sh" &lt;&lt;'EOF'
#!/bin/bash
# Di doc tung thanh phan cua mot duong dan tuong doi (thay namei -l tren macOS)
set -eu
target="&#36;{1:?Can truyen duong dan tuong doi trong lab}"
p="$target"
parts=""
while [ "$p" != "." ] &amp;&amp; [ "$p" != "/" ]; do
  if [ -z "$parts" ]; then
    parts="$p"
  else
    parts="$p
$parts"
  fi
  p="$(dirname "$p")"
done
printf '%s&#92;n' "$parts" | while IFS= read -r item; do
  bash bin/show-mode.sh "$item" 2&gt;&amp;1 || true
done
EOF
chmod 755 "$LAB_DIR/bin/walk-path.sh"

# 1. Du lieu Nhiem vu 1 (Bai 4.1: mo hinh 10 ky tu, khong cong don, rwx tren thu muc, unlink, path traversal)
cat &gt; "$LAB_DIR/t1-model/deploy.sh" &lt;&lt;'EOF'
#!/bin/bash
echo "LabFlow deploy OK"
EOF
chmod 754 "$LAB_DIR/t1-model/deploy.sh"

echo "LabFlow v2.1 release note" &gt; "$LAB_DIR/t1-model/release-note.txt"
chmod 477 "$LAB_DIR/t1-model/release-note.txt"

echo "LABFLOW_STAGE_DEMO_CODE=LF-2026-OK" &gt; "$LAB_DIR/t1-model/vault/api-token.txt"
chmod 644 "$LAB_DIR/t1-model/vault/api-token.txt"
chmod 100 "$LAB_DIR/t1-model/vault"

echo "env=staging" &gt; "$LAB_DIR/t1-model/readonly-demo/locked.conf"
chmod 444 "$LAB_DIR/t1-model/readonly-demo/locked.conf"
chmod 755 "$LAB_DIR/t1-model/readonly-demo"

echo "db_host: pg-staging.internal" &gt; "$LAB_DIR/t1-model/path-maze/zone/gate/db.yml"
chmod 644 "$LAB_DIR/t1-model/path-maze/zone/gate/db.yml"
chmod 755 "$LAB_DIR/t1-model/path-maze/zone/gate"
chmod 644 "$LAB_DIR/t1-model/path-maze/zone"

# 2. Du lieu Nhiem vu 2 (Bai 4.2: chmod he tam/ky hieu, chu X hoa truoc va sau tai nan -R 755, SSH, umask)
for appdir in "$LAB_DIR/t2-chmod-umask/clean-app" "$LAB_DIR/t2-chmod-umask/ruined-app"; do
  echo "port: 4000" &gt; "$appdir/config/app.yml"
  echo '{"name":"labflow-api","version":"2.1.0"}' &gt; "$appdir/package.json"
  printf 'PNG_DEMO_HEADER&#92;n' &gt; "$appdir/logo.png"
  printf '#!/bin/bash&#92;necho "deploying labflow"&#92;n' &gt; "$appdir/scripts/deploy.sh"
  echo "APP_ENV=staging" &gt; "$appdir/.env"
done

chmod 755 "$LAB_DIR/t2-chmod-umask/clean-app" "$LAB_DIR/t2-chmod-umask/clean-app/config" "$LAB_DIR/t2-chmod-umask/clean-app/scripts"
chmod 644 "$LAB_DIR/t2-chmod-umask/clean-app/config/app.yml" "$LAB_DIR/t2-chmod-umask/clean-app/package.json" "$LAB_DIR/t2-chmod-umask/clean-app/logo.png"
chmod 755 "$LAB_DIR/t2-chmod-umask/clean-app/scripts/deploy.sh"
chmod 600 "$LAB_DIR/t2-chmod-umask/clean-app/.env"

# Gia lap dong doi da lo chay chmod -R 755 len ruined-app
chmod -R 755 "$LAB_DIR/t2-chmod-umask/ruined-app"

# Gia lap thu muc SSH bi sai quyen
echo "DEMO_SSH_PRIVATE_KEY_PLACEHOLDER_NOT_REAL" &gt; "$LAB_DIR/t2-chmod-umask/ssh-keys/id_ed25519"
echo "ssh-ed25519 AAAADEMO_PUBKEY labflow@staging" &gt; "$LAB_DIR/t2-chmod-umask/ssh-keys/id_ed25519.pub"
echo "ssh-ed25519 AAAADEMO_CI deploy@github-actions" &gt; "$LAB_DIR/t2-chmod-umask/ssh-keys/authorized_keys"
chmod 755 "$LAB_DIR/t2-chmod-umask/ssh-keys"
chmod 644 "$LAB_DIR/t2-chmod-umask/ssh-keys/id_ed25519" "$LAB_DIR/t2-chmod-umask/ssh-keys/id_ed25519.pub"
chmod 664 "$LAB_DIR/t2-chmod-umask/ssh-keys/authorized_keys"

# 3. Du lieu Nhiem vu 3 (Bai 4.3: bit dinh 1777/1666, thu muc dung chung, anh chup SUID/setgid/ACL tu Ubuntu)
chmod 755 "$LAB_DIR/t3-special-bits/scratch"
chmod 775 "$LAB_DIR/t3-special-bits/team-shared"

cat &gt; "$LAB_DIR/snapshots/suid-baseline.txt" &lt;&lt;'EOF'
/usr/bin/chfn
/usr/bin/chsh
/usr/bin/gpasswd
/usr/bin/mount
/usr/bin/newgrp
/usr/bin/passwd
/usr/bin/su
/usr/bin/sudo
/usr/bin/umount
EOF

cat &gt; "$LAB_DIR/snapshots/suid-scan.txt" &lt;&lt;'EOF'
/srv/labflow/bin/node-helper
/tmp/.cache-sh
/usr/bin/chfn
/usr/bin/chsh
/usr/bin/gpasswd
/usr/bin/mount
/usr/bin/newgrp
/usr/bin/passwd
/usr/bin/su
/usr/bin/sudo
/usr/bin/umount
EOF

cat &gt; "$LAB_DIR/snapshots/special-bits-audit.txt" &lt;&lt;'EOF'
drwxrwsr-x 2 root developers 4096 Oct 20 09:00 /srv/labflow/shared
drwxrwxrwt 2 root root 4096 Oct 20 09:00 /srv/labflow/tmp
drw-rwSr-- 2 root developers 4096 Oct 20 09:01 /srv/labflow/reports
drw-rw-rwT 2 root root 4096 Oct 20 09:01 /srv/labflow/cache
drwxrwxrwx 2 root developers 4096 Oct 20 09:02 /srv/labflow/dropbox
-rwsr-xr-x 1 root root 512 Oct 20 09:03 /srv/labflow/scripts/backup.sh
drwxr-x---+ 2 khanh khanh 4096 Oct 20 09:04 /srv/labflow/uploads
EOF

cat &gt; "$LAB_DIR/snapshots/getfacl-uploads.txt" &lt;&lt;'EOF'
# file: srv/labflow/uploads
# owner: khanh
# group: khanh
user::rwx
user:www-data:rwx               #effective:r-x
group::r-x
mask::r-x
other::---
EOF

# 4. Du lieu Nhiem vu 4 (Bai 4.4: anh chup /etc/passwd, /etc/group, tai nan usermod -G, luat sudoers)
cat &gt; "$LAB_DIR/snapshots/passwd.txt" &lt;&lt;'EOF'
root:x:0:0:root:/root:/bin/bash
daemon:x:1:1:daemon:/usr/sbin:/usr/sbin/nologin
www-data:x:33:33:www-data:/var/www:/usr/sbin/nologin
postgres:x:114:120:PostgreSQL administrator:/var/lib/postgresql:/bin/bash
labflow:x:998:998:LabFlow API service:/nonexistent:/usr/sbin/nologin
khanh:x:1000:1000:Khanh Le:/home/khanh:/bin/bash
deploy:x:1001:1001:CI Deploy User:/home/deploy:/bin/bash
intern:x:1002:1002:OJT Intern:/home/intern:/bin/bash
maint:x:0:0:Temporary Maintenance:/root:/bin/bash
EOF

cat &gt; "$LAB_DIR/snapshots/group.txt" &lt;&lt;'EOF'
root:x:0:
sudo:x:27:khanh,deploy
www-data:x:33:
docker:x:997:khanh,deploy
labflow:x:998:
khanh:x:1000:
deploy:x:1001:
intern:x:1002:
developers:x:1005:khanh,deploy,intern
webread:x:1006:www-data
EOF

cat &gt; "$LAB_DIR/snapshots/group-after-accident.txt" &lt;&lt;'EOF'
root:x:0:
sudo:x:27:khanh
www-data:x:33:
docker:x:997:khanh
labflow:x:998:
khanh:x:1000:
deploy:x:1001:
intern:x:1002:
developers:x:1005:khanh,intern
webread:x:1006:www-data,deploy
EOF

cat &gt; "$LAB_DIR/snapshots/sudoers-draft.rules" &lt;&lt;'EOF'
R1|deploy ALL=(root) NOPASSWD: /usr/bin/systemctl restart labflow-api
R2|deploy ALL=(root) NOPASSWD /usr/bin/systemctl status labflow-api
R3|deploy ALL=(root) NOPASSWD: systemctl reload nginx
R4|intern ALL=(root) NOPASSWD: ALL
R5|%developers ALL=(root) /usr/bin/vim /etc/nginx/nginx.conf
EOF

# 5. Du lieu Nhiem vu 5 (Bai 4.5: 3 ca song trong lab + 4 phieu su co may chu trong snapshot)
echo "database_url=postgres://labflow@localhost:5432/labflow" &gt; "$LAB_DIR/t5-diagnose/case-a/srv/labflow/config/db.yml"
chmod 644 "$LAB_DIR/t5-diagnose/case-a/srv/labflow/config/db.yml"
chmod 755 "$LAB_DIR/t5-diagnose/case-a/srv/labflow/config"
chmod 600 "$LAB_DIR/t5-diagnose/case-a/srv/labflow"

cat &gt; "$LAB_DIR/t5-diagnose/case-b/run-job.sh" &lt;&lt;'EOF'
#!/bin/bash
echo "LabFlow nightly cleanup OK"
EOF
chmod 644 "$LAB_DIR/t5-diagnose/case-b/run-job.sh"

printf '#!/bin/bash&#92;r&#92;necho "LabFlow deploy helper OK"&#92;r&#92;n' &gt; "$LAB_DIR/t5-diagnose/case-c/win-deploy.sh"
chmod 755 "$LAB_DIR/t5-diagnose/case-c/win-deploy.sh"

cat &gt; "$LAB_DIR/snapshots/incident-tickets.log" &lt;&lt;'EOF'
[TICKET-1] service=mysqld err="Permission denied" detail="audit: type=1400 apparmor=DENIED operation=open profile=/usr/sbin/mysqld name=/srv/backup/dump.sql requested_mask=r"
[TICKET-2] service=root-ops err="errno=1" detail="lsattr /etc/labflow/app.conf -&gt; ----i----------------- /etc/labflow/app.conf"
[TICKET-3] service=api-log err="Read-only file system" detail="findmnt -O ro -&gt; / overlay ro,relatime"
[TICKET-4] service=ci-tmp err="Permission denied exit=126" detail="mount /tmp -&gt; tmpfs on /tmp (rw,nosuid,nodev,noexec); sh /tmp/probe.sh succeeds"
EOF

# 6. Du lieu Nhiem vu 6 (Bai tong hop: sua scripts/harden-broken.sh)
echo "APP_ENV=staging" &gt; "$LAB_DIR/staging/release/.env"
echo '{"name":"labflow-api","version":"2.1.0"}' &gt; "$LAB_DIR/staging/release/package.json"
printf 'PNG_DEMO_HEADER&#92;n' &gt; "$LAB_DIR/staging/release/public/logo.png"
cat &gt; "$LAB_DIR/staging/release/scripts/deploy.sh" &lt;&lt;'EOF'
#!/bin/bash
echo "Staging deploy script ready"
EOF
chmod 600 "$LAB_DIR/staging/release/.env"
chmod 644 "$LAB_DIR/staging/release/package.json" "$LAB_DIR/staging/release/public/logo.png"
chmod 755 "$LAB_DIR/staging/release/scripts/deploy.sh"

echo '{"status":"ok","service":"labflow"}' &gt; "$LAB_DIR/staging/web/api/health.json"
chmod 644 "$LAB_DIR/staging/web/api/health.json"
chmod 644 "$LAB_DIR/staging/web/api"

echo "DEMO_SSH_PRIVATE_KEY_PLACEHOLDER_NOT_REAL" &gt; "$LAB_DIR/staging/ssh-sim/id_ed25519"
echo "ssh-ed25519 AAAADEMO_PUBKEY labflow@staging" &gt; "$LAB_DIR/staging/ssh-sim/id_ed25519.pub"
echo "ssh-ed25519 AAAADEMO_CI deploy@github-actions" &gt; "$LAB_DIR/staging/ssh-sim/authorized_keys"
chmod 755 "$LAB_DIR/staging/ssh-sim"
chmod 644 "$LAB_DIR/staging/ssh-sim/id_ed25519" "$LAB_DIR/staging/ssh-sim/id_ed25519.pub"
chmod 664 "$LAB_DIR/staging/ssh-sim/authorized_keys"

chmod 1666 "$LAB_DIR/staging/scratch"

cp "$SCRIPT_DIR/harden-broken.sh" "$LAB_DIR/scripts/harden-broken.sh"
chmod 755 "$LAB_DIR/scripts/harden-broken.sh"

echo "Da dung san tap Lab Chuong 4 tai: $LAB_DIR"
CHUAN_BI_EOF

bash chuan-bi.sh ~/lab-lnx-4 &amp;&amp; cd ~/lab-lnx-4</code></pre>
<div class="callout warn"><p><strong>Cảnh báo trước khi chạy lại <code>chuan-bi.sh</code>:</strong> Chạy lại <code>bash ~/lab-lnx-4-setup/chuan-bi.sh ~/lab-lnx-4</code> sẽ gọi <code>rm -rf ~/lab-lnx-4</code> và xoá sạch toàn bộ bài làm của bạn ở Nhiệm vụ 1–6. Khi cần một bản dựng nguyên gốc (ví dụ để thử script kiểm toán trên bộ staging hỏng ở phần Thử thách thêm), hãy dựng vào một thư mục khác: <code>bash ~/lab-lnx-4-setup/chuan-bi.sh /tmp/thu/lab</code>.</p></div>

<p><strong>2. Cây thư mục khởi đầu trong <code>~/lab-lnx-4</code>:</strong></p>
<pre><code class="language-text">~/lab-lnx-4/
├── bin/               show-mode.sh, walk-path.sh (trợ giúp di động macOS/Ubuntu)
├── scripts/           harden-broken.sh (Nhiệm vụ 6 — 4 lỗi thật: 2 TODO, 2 không gắn nhãn)
├── snapshots/         Ảnh chụp kiểm toán VPS Ubuntu 24.04 (passwd, group, sudoers, SUID, ACL, phiếu lỗi)
├── t1-model/          deploy.sh (754), release-note.txt (477), vault/ (100), readonly-demo/, path-maze/
├── t2-chmod-umask/    clean-app/, ruined-app/ (sau tai nạn -R 755), ssh-keys/, umask-lab/
├── t3-special-bits/   scratch/, team-shared/
├── t5-diagnose/       case-a/ (chặn ở thư mục cha), case-b/ (thiếu x), case-c/ (script CRLF)
└── staging/           release/, web/api/, ssh-sim/, scratch/</code></pre>

<h3>🛠 Các nhiệm vụ</h3>

<h4>Nhiệm vụ 1 — Đọc 10 ký tự và chứng minh cách nhân kiểm rwx trên file so với thư mục</h4>
<p><strong>Vì sao làm bước này:</strong> Nửa số lần bối rối trước "Permission denied" biến mất khi bạn nắm chắc ba sự thật của <a href="/courses/linux-bash/learn?lessonSlug=lnx-4-1-mo-hinh-quyen">Bài 4.1</a>: (1) nhân chỉ kiểm ĐÚNG lớp khớp đầu tiên (Chủ → Nhóm → Khác) và không bao giờ cộng dồn; (2) trên thư mục, <code>r</code> liệt kê tên, <code>w</code> tạo/xoá/đổi tên mục, còn <code>x</code> cho đi xuyên qua; và (3) MỌI thư mục cha dọc theo đường dẫn đều phải có bit <code>x</code>.</p>
<p><strong>Việc phải làm:</strong> Chạy từ bên trong <code>~/lab-lnx-4</code>. Đọc 10 ký tự của <code>deploy.sh</code>, <code>release-note.txt</code> và <code>vault</code> (thử cả lệnh trần <code>stat -f '%Sp %Mp%Lp %N'</code> trên macOS hoặc <code>stat -c '%A %04a %n'</code> trên Ubuntu). Sau đó tự tay chứng minh bốn quy tắc của nhân và điền <strong>TODO 1A</strong>, <strong>TODO 1B</strong>:</p>
<pre><code class="language-bash"># 1. Doc 10 ky tu quyen va 4 chu so he tam
bash bin/show-mode.sh t1-model/deploy.sh t1-model/release-note.txt t1-model/vault

# 2. Chung minh quy tac khong cong don: file la 0477 (r--rwxrwx) — chinh chu van khong ghi duoc!
bash -c 'echo "extra line" &gt;&gt; t1-model/release-note.txt' 2&gt;&amp;1 || true
# TODO 1A: chi cap them quyen ghi cho CHU so huu cua t1-model/release-note.txt
# (giu nguyen nhom/khac), roi noi them dong "extra line", in so dong va in lai che do.

# 3. Thu muc chi co bit x — 0100 (d--x------): ls bi tu choi, nhung cat biet ten van doc duoc!
ls t1-model/vault 2&gt;&amp;1 || true
cat t1-model/vault/api-token.txt
chmod 755 t1-model/vault
bash bin/show-mode.sh t1-model/vault

# 4. Xoa file la sua THU MUC (unlink), khong phai file: file 0444 nam trong thu muc 0755
bash bin/show-mode.sh t1-model/readonly-demo t1-model/readonly-demo/locked.conf
rm -f t1-model/readonly-demo/locked.conf
test ! -e t1-model/readonly-demo/locked.conf &amp;&amp; echo "locked.conf da bi xoa du mang che do 0444"

# 5. Moi thanh phan tren duong dan deu can bit x: doc that bai du db.yml la 0644!
cat t1-model/path-maze/zone/gate/db.yml 2&gt;&amp;1 || true
bash bin/walk-path.sh t1-model/path-maze/zone/gate/db.yml
# TODO 1B: doi DUNG MOT bit quyen tren thu muc cha dang chan (KHONG dung toi db.yml),
# sau do cat t1-model/path-maze/zone/gate/db.yml va in lai che do cua ca thu muc lan db.yml.</code></pre>
<p><strong>Output mong đợi (chạy thật trên Ubuntu 26.04; trên macOS các chế độ quyền giống hệt, chỉ khác câu báo lỗi — ví dụ <code>ls: t1-model/vault: Permission denied</code>; các dòng tiêu đề <code>=== … ===</code> được thêm vào để đánh dấu từng phần, terminal của bạn không in ra chúng):</strong></p>
<div class="out">=== 1. Doc 10 ky tu va che do he tam ===
-rwxr-xr-- 0754 t1-model/deploy.sh
-r--rwxrwx 0477 t1-model/release-note.txt
d--x------ 0100 t1-model/vault
=== 2. Quy tac khong cong don: chu file 477 (r--rwxrwx) khong ghi duoc ===
bash: line 1: t1-model/release-note.txt: Permission denied
2
-rw-rwxrwx 0677 t1-model/release-note.txt
=== 3. Thu muc 100 (d--x------): ls bi tu choi, cat biet ten van doc duoc ===
ls: cannot open directory 't1-model/vault': Permission denied
LABFLOW_STAGE_DEMO_CODE=LF-2026-OK
drwxr-xr-x 0755 t1-model/vault
=== 4. Xoa file la sua THU MUC (unlink): file 444 trong thu muc 755 van bi xoa ===
drwxr-xr-x 0755 t1-model/readonly-demo
-r--r--r-- 0444 t1-model/readonly-demo/locked.conf
locked.conf da bi xoa du mang che do 0444
=== 5. Moi thanh phan tren duong dan can bit x ===
cat: t1-model/path-maze/zone/gate/db.yml: Permission denied
drwxr-xr-x 0755 t1-model
drwxr-xr-x 0755 t1-model/path-maze
drw-r--r-- 0644 t1-model/path-maze/zone
stat: cannot statx 't1-model/path-maze/zone/gate': Permission denied
stat: cannot statx 't1-model/path-maze/zone/gate/db.yml': Permission denied
db_host: pg-staging.internal
drwxr--r-- 0744 t1-model/path-maze/zone
-rw-r--r-- 0644 t1-model/path-maze/zone/gate/db.yml</div>
<p><strong>Đạt khi:</strong> Lần nối dòng đầu vào <code>release-note.txt</code> báo <code>Permission denied</code> rồi thành công (<code>2</code> dòng, chế độ <code>0677</code>) sau TODO 1A; <code>ls t1-model/vault</code> hỏng trong khi <code>cat t1-model/vault/api-token.txt</code> in <code>LABFLOW_STAGE_DEMO_CODE=LF-2026-OK</code>; <code>locked.conf</code> bị xoá dù là <code>0444</code>; và <code>cat t1-model/path-maze/zone/gate/db.yml</code> in <code>db_host: pg-staging.internal</code> sau khi chỉ sửa <code>t1-model/path-maze/zone</code> (<code>0744</code>), giữ nguyên <code>db.yml</code> là <code>0644</code>.</p>

<h4>Nhiệm vụ 2 — Làm chủ chmod (hệ tám, ký hiệu, chữ X hoa), khắc phục chmod -R 755 và chứng minh umask</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/linux-bash/learn?lessonSlug=lnx-4-2-chmod-chown-umask">Bài 4.2</a> chỉ ra ba cái bẫy gần như ai mới đi làm cũng dính: chạy <code>chmod -R 755</code> làm mọi ảnh và <code>.env</code> đều chạy được, tưởng chữ <code>X</code> hoa cứu được sau khi đã lỡ tay (hoặc quên rằng <code>go=rX</code> mở toang <code>.env</code> từ <code>600</code> thành <code>644</code>!), và tính <code>umask</code> bằng phép trừ số học thay vì xoá bit. Bạn sẽ tự chứng minh cả ba ngay bây giờ — kèm siết thư mục khoá SSH đúng chuẩn OpenSSH.</p>
<p><strong>Việc phải làm:</strong> Hoàn thành <strong>TODO 2A</strong> (khôi phục sạch <code>ruined-app</code> + siết <code>ssh-keys</code>) và <strong>TODO 2B</strong> (quét 5 mức <code>umask</code> gồm cả <code>033</code>, cùng thí nghiệm <code>+x</code> so với <code>a+x</code> dưới <code>umask 077</code>):</p>
<pre><code class="language-bash"># 1. Chu X hoa TRUOC tai nan (clean-app): thu muc &amp; deploy.sh co x, file du lieu giu 0644
# Can than: go=rX da mo .env tu 0600 thanh 0644 — phai khoa lai 0600 cho file bi mat!
chmod -R u=rwX,go=rX t2-chmod-umask/clean-app
bash bin/show-mode.sh t2-chmod-umask/clean-app/config t2-chmod-umask/clean-app/config/app.yml &#92;
  t2-chmod-umask/clean-app/package.json t2-chmod-umask/clean-app/logo.png &#92;
  t2-chmod-umask/clean-app/scripts/deploy.sh t2-chmod-umask/clean-app/.env
chmod 600 t2-chmod-umask/clean-app/.env
bash bin/show-mode.sh t2-chmod-umask/clean-app/.env

# 2. Chu X hoa SAU chmod -R 755 (ruined-app): moi file DA co x, nen X giu nguyen bit x o ca 5 file!
chmod -R u=rwX,go=rX t2-chmod-umask/ruined-app
find t2-chmod-umask/ruined-app -type f -perm -u+x | LC_ALL=C sort

# TODO 2A:
# (a) Dat lai sach t2-chmod-umask/ruined-app: moi thu muc 755, moi file thuong 644,
#     sau do tra lai 755 CHI cho scripts/deploy.sh va 600 cho .env.
# (b) Siet quyen t2-chmod-umask/ssh-keys/ dung chuan OpenSSH:
#     thu muc 700, id_ed25519 va authorized_keys 600, id_ed25519.pub 644.
# Kiem lai ca hai bang bin/show-mode.sh.

# TODO 2B:
# (a) Chay trong shell con (...) de khong doi umask cua terminal hien tai, lap m qua: 022 077 002 027 033
#     de tao file t2-chmod-umask/umask-lab/f$m va thu muc d$m. In che do cua ca 10 muc.
# (b) Trong mot shell con co umask 077, tao p-plus.sh va p-all.sh; chay chmod +x len p-plus.sh
#     va chmod a+x len p-all.sh. In che do ca hai de chung minh +x ton trong umask con a+x bo qua.</code></pre>
<p><strong>Output mong đợi (các dòng tiêu đề <code>=== … ===</code> và nhãn phụ như <code>Sau chmod -R …</code> được thêm vào để đánh dấu từng phần, terminal của bạn không in ra chúng):</strong></p>
<div class="out">=== 1. Chu X hoa TRUOC tai nan (tren clean-app) ===
Sau chmod -R u=rwX,go=rX (chu y .env bi mo thanh 0644):
drwxr-xr-x 0755 t2-chmod-umask/clean-app/config
-rw-r--r-- 0644 t2-chmod-umask/clean-app/config/app.yml
-rw-r--r-- 0644 t2-chmod-umask/clean-app/package.json
-rw-r--r-- 0644 t2-chmod-umask/clean-app/logo.png
-rwxr-xr-x 0755 t2-chmod-umask/clean-app/scripts/deploy.sh
-rw-r--r-- 0644 t2-chmod-umask/clean-app/.env
-rw------- 0600 t2-chmod-umask/clean-app/.env
=== 2. Tai nan chmod -R 755 tren ruined-app: vi sao u=rwX,go=rX KHONG cuu duoc ===
File thuong van con bit x sau u=rwX,go=rX:
t2-chmod-umask/ruined-app/.env
t2-chmod-umask/ruined-app/config/app.yml
t2-chmod-umask/ruined-app/logo.png
t2-chmod-umask/ruined-app/package.json
t2-chmod-umask/ruined-app/scripts/deploy.sh
=== 3. Khoi phuc sach ruined-app bang find -type d / -type f ===
drwxr-xr-x 0755 t2-chmod-umask/ruined-app/config
-rw-r--r-- 0644 t2-chmod-umask/ruined-app/config/app.yml
-rw-r--r-- 0644 t2-chmod-umask/ruined-app/package.json
-rw-r--r-- 0644 t2-chmod-umask/ruined-app/logo.png
-rwxr-xr-x 0755 t2-chmod-umask/ruined-app/scripts/deploy.sh
-rw------- 0600 t2-chmod-umask/ruined-app/.env
=== 4. Siet quyen thu muc SSH (700 / 600 / 644 / 600) ===
drwx------ 0700 t2-chmod-umask/ssh-keys
-rw------- 0600 t2-chmod-umask/ssh-keys/id_ed25519
-rw-r--r-- 0644 t2-chmod-umask/ssh-keys/id_ed25519.pub
-rw------- 0600 t2-chmod-umask/ssh-keys/authorized_keys
=== 5. umask la mat na XOA bit, KHONG phai phep tru (gom ca 033) ===
drwxrwxr-x 0775 t2-chmod-umask/umask-lab/d002
-rw-rw-r-- 0664 t2-chmod-umask/umask-lab/f002
drwxr-xr-x 0755 t2-chmod-umask/umask-lab/d022
-rw-r--r-- 0644 t2-chmod-umask/umask-lab/f022
drwxr-x--- 0750 t2-chmod-umask/umask-lab/d027
-rw-r----- 0640 t2-chmod-umask/umask-lab/f027
drwxr--r-- 0744 t2-chmod-umask/umask-lab/d033
-rw-r--r-- 0644 t2-chmod-umask/umask-lab/f033
drwx------ 0700 t2-chmod-umask/umask-lab/d077
-rw------- 0600 t2-chmod-umask/umask-lab/f077
=== 6. +x ton trong umask, a+x bo qua umask (duoi umask 077) ===
-rwx------ 0700 t2-chmod-umask/umask-lab/p-plus.sh
-rwx--x--x 0711 t2-chmod-umask/umask-lab/p-all.sh</div>
<p><strong>Đạt khi:</strong> <code>ruined-app</code> chỉ còn <code>0755</code> ở các thư mục và <code>scripts/deploy.sh</code>, <code>0644</code> ở <code>app.yml</code>/<code>package.json</code>/<code>logo.png</code>, và <code>0600</code> ở <code>.env</code>; <code>ssh-keys</code> hiện <code>0700</code>, <code>0600</code>, <code>0644</code>, <code>0600</code>; <code>f033</code> ra <code>0644</code> và <code>d033</code> ra <code>0744</code> (chứng minh xoá bit, KHÔNG phải <code>666-033=633</code>); và <code>p-plus.sh</code> ra <code>0700</code> còn <code>p-all.sh</code> ra <code>0711</code>.</p>
<p><em>Lưu ý về <code>chown</code> và <code>chgrp</code> (Bài 4.2):</em> Đổi <em>chủ sở hữu</em> luôn bắt buộc có quyền <code>root</code> (kể cả khi bạn muốn cho đi file của chính mình — tránh đổ hạn mức đĩa sang người khác), còn <code>chgrp</code> chạy không cần <code>root</code> nhưng chỉ đổi được sang nhóm mà bạn đang thuộc (xem bằng <code>id -Gn</code>). Trên GNU Linux (Ubuntu/WSL), mọi script gọi <code>chmod -R</code>/<code>chown -R</code> nên thêm <code>--preserve-root</code> để lỡ biến <code>"$APP_DIR/"</code> rỗng thì không sụp thành <code>/</code> (<code>chmod</code> BSD trên macOS không có <code>--preserve-root</code>, <code>-c</code> hay <code>--reference</code>).</p>

<h4>Nhiệm vụ 3 — Bit đặc biệt (dính, setgid, setuid), cảnh báo chữ S/T hoa và kiểm toán ảnh chụp SUID &amp; ACL</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/linux-bash/learn?lessonSlug=lnx-4-3-bit-dac-biet">Bài 4.3</a> giới thiệu chữ số hệ tám thứ tư (<code>4</code> setuid, <code>2</code> setgid, <code>1</code> bit dính — sticky bit) cùng ACL POSIX (danh sách kiểm soát truy cập, hiện dấu <code>+</code>). Khi vận hành thật, bạn cần thuộc ba phản xạ: (1) mọi thư mục cả thế giới ghi được bắt buộc mang bit dính (<code>1777</code>, không bao giờ là <code>777</code> trần) và chữ hoa <code>S</code>/<code>T</code> là đèn báo thiếu bit <code>x</code>; (2) nhớ bộ ba thư mục dùng chung (<code>chgrp</code> + <code>chmod 2775</code> + <code>umask 002</code>) — riêng setgid không làm file mới cho nhóm ghi được nếu <code>umask</code> vẫn là <code>022</code>; và (3) luôn rà soát <code>find / -perm -4000</code> cùng mặt nạ ACL trên bất kỳ VPS nào bạn tiếp quản.</p>
<p><strong>Việc phải làm:</strong> Chạy thử trực tiếp bit dính và <code>umask</code> thư mục dùng chung trong <code>t3-special-bits/</code>, rồi hoàn thành <strong>TODO 3A</strong> và <strong>TODO 3B</strong> để kiểm toán ảnh chụp VPS Ubuntu 24.04 trong <code>snapshots/</code>:</p>
<pre><code class="language-bash"># 1. Thu bit dinh (1777), bay chu T hoa (1666) va chung minh chmod 777 go mat chu t
chmod 1777 t3-special-bits/scratch
bash bin/show-mode.sh t3-special-bits/scratch

chmod 1666 t3-special-bits/scratch
bash bin/show-mode.sh t3-special-bits/scratch
touch t3-special-bits/scratch/test.tmp 2&gt;&amp;1 || true

chmod 777 t3-special-bits/scratch
bash bin/show-mode.sh t3-special-bits/scratch

chmod 1777 t3-special-bits/scratch
touch t3-special-bits/scratch/test.tmp
bash bin/show-mode.sh t3-special-bits/scratch
test -f t3-special-bits/scratch/test.tmp &amp;&amp; echo "test.tmp: OK"

# 2. Trong thu muc dung chung: umask 002 (nhom ghi duoc) so voi umask 022 (nhom chi doc!)
(umask 002 &amp;&amp; touch t3-special-bits/team-shared/tu-khanh-ok.md)
(umask 022 &amp;&amp; touch t3-special-bits/team-shared/tu-intern-readonly.md)
bash bin/show-mode.sh t3-special-bits/team-shared/tu-khanh-ok.md t3-special-bits/team-shared/tu-intern-readonly.md

# TODO 3A: So sanh snapshots/suid-scan.txt voi snapshots/suid-baseline.txt (sap xep voi LC_ALL=C)
# de CHI in ra cac tep SUID la xuat hien ngoai danh sach chuan tren VPS LabFlow.

# TODO 3B: Dung grep tren snapshots/special-bits-audit.txt va snapshots/getfacl-uploads.txt de loc ra:
# (1) cac dong mang chu S hoa hoac T hoa (bit dac biet nhung thieu bit x),
# (2) thu muc ca the gioi ghi duoc drwxrwxrwx ma thieu bit dinh,
# (3) script shell (*.sh) gan setuid (nhan Linux bo qua hoan toan!),
# (4) thu muc co dau + (ACL POSIX), kem dong user:www-data va mask trong getfacl-uploads.txt.</code></pre>
<p><strong>Output mong đợi (chạy thật trên Ubuntu 26.04; trên macOS chế độ quyền giống hệt, chỉ khác câu báo lỗi của <code>touch</code>; các dòng tiêu đề/nhãn phụ như <code>=== … ===</code>, <code>Sau chmod 777 …</code> và <code>-- …</code> được thêm vào để đánh dấu từng phần, terminal của bạn không in ra chúng):</strong></p>
<div class="out">=== 1. Bit dinh (1777), chu T hoa (1666) va bay chmod 777 go mat bit dinh ===
drwxrwxrwt 1777 t3-special-bits/scratch
drw-rw-rwT 1666 t3-special-bits/scratch
touch: setting times of 't3-special-bits/scratch/test.tmp': Permission denied
Sau chmod 777 (mat chu t):
drwxrwxrwx 0777 t3-special-bits/scratch
Sau khi khoi phuc 1777:
drwxrwxrwt 1777 t3-special-bits/scratch
test.tmp: OK
=== 2. Trong thu muc dung chung, umask quyet dinh nhom co ghi duoc khong ===
-rw-rw-r-- 0664 t3-special-bits/team-shared/tu-khanh-ok.md
-rw-r--r-- 0644 t3-special-bits/team-shared/tu-intern-readonly.md
=== 3. Kiem toan danh sach SUID tu VPS Ubuntu (tim file la ngoai chuan) ===
/srv/labflow/bin/node-helper
/tmp/.cache-sh
=== 4. Phat hien bat thuong bit dac biet trong snapshots/special-bits-audit.txt ===
-- Chu S hoa / T hoa (thieu bit x):
drw-rwSr-- 2 root developers 4096 Oct 20 09:01 /srv/labflow/reports
drw-rw-rwT 2 root root 4096 Oct 20 09:01 /srv/labflow/cache
-- Thu muc 777 khong co bit dinh:
drwxrwxrwx 2 root developers 4096 Oct 20 09:02 /srv/labflow/dropbox
-- Script shell gan setuid (nhan Linux bo qua):
-rwsr-xr-x 1 root root 512 Oct 20 09:03 /srv/labflow/scripts/backup.sh
-- Muc co dau + (ACL POSIX) va bay mask::r-x trong getfacl:
drwxr-x---+ 2 khanh khanh 4096 Oct 20 09:04 /srv/labflow/uploads
user:www-data:rwx               #effective:r-x
mask::r-x</div>
<p><strong>Đạt khi:</strong> <code>t3-special-bits/scratch</code> hiện <code>drw-rw-rwT 1666</code> (chặn <code>touch</code>), mất chữ <code>t</code> sau <code>chmod 777</code>, rồi kết thúc ở <code>drwxrwxrwt 1777</code> kèm <code>test.tmp: OK</code>; <code>tu-khanh-ok.md</code> là <code>0664</code> còn <code>tu-intern-readonly.md</code> là <code>0644</code>; TODO 3A bắt đúng 2 tệp lạ (<code>/srv/labflow/bin/node-helper</code> và <code>/tmp/.cache-sh</code>); và TODO 3B lọc đủ 5 dòng bất thường trong <code>special-bits-audit.txt</code> cùng bẫy <code>#effective:r-x</code> của mặt nạ ACL.</p>
<p><em>Vì sao phần chạy sống setuid/setgid nằm ở mục 🐧 Chỉ Linux bên dưới:</em> Trên macOS (ngữ nghĩa BSD), file mới luôn tự kế thừa nhóm của thư mục mà không cần <code>setgid</code>, lệnh <code>chmod 775</code> gỡ luôn <code>setgid</code> (trái với GNU Linux vốn giữ lại trừ khi bạn gõ <code>g-s</code> hoặc <code>00775</code>), và các môi trường hộp cát/gắn hạn chế sẽ tự tước bit <code>setuid</code>/<code>setgid</code> — hãy xem mục <strong>🐧 Chỉ Linux</strong> bên dưới để thấy trọn bộ lệnh Ubuntu và output trích từ bài học để đối chiếu.</p>

<h4>Nhiệm vụ 4 — Kiểm toán người dùng, nhóm, tai nạn usermod -G và luật sudoers hẹp</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/linux-bash/learn?lessonSlug=lnx-4-4-nguoi-dung-nhom-sudo">Bài 4.4</a> giải mã tài khoản Linux: một người dùng chỉ là một dòng 7 trường trong <code>/etc/passwd</code> cùng danh sách nhóm phụ trong <code>/etc/group</code>. Vì nhân kiểm con số UID <code>0</code> (không phải cái tên <code>root</code>), một dòng UID 0 lạ chính là cửa hậu toàn quyền; quên chữ <code>-a</code> trong <code>usermod -aG</code> sẽ xoá sạch các nhóm phụ cũ (khoá quản trị viên khỏi <code>sudo</code>!); còn luật <code>sudoers</code> viết ẩu có thể làm <code>sudo</code> tê liệt hoàn toàn (thiếu dấu hai chấm sau <code>NOPASSWD</code>) hoặc mở đường leo thang root (<code>ALL</code> hay <code>vim</code>).</p>
<p><strong>Việc phải làm:</strong> Trước hết chạy <code>id</code> và <code>id -Gn</code> để xem danh tính thật của chính bạn (lưu ý UID người đầu tiên trên macOS là <code>501</code> còn trên Ubuntu/WSL là <code>1000</code> — đừng bao giờ viết cứng tên người dùng vào script!). Sau đó hoàn thành <strong>TODO 4A</strong> và <strong>TODO 4B</strong> trên ảnh chụp VPS Ubuntu 24.04 trong <code>snapshots/</code>:</p>
<pre><code class="language-bash"># 0. Xem danh tinh cua chinh tien trinh hien tai (gia tri tuy may ban)
id
id -Gn

# 1. Phep kiem an ninh tu Bai 4.4: UID 0 CHI duoc xuat hien dung MOT dong (root)!
awk -F: '$3 == 0 {print $1, "uid=" $3, "shell=" $7}' snapshots/passwd.txt

# 2. Tach tai khoan dich vu he thong (0 &lt; UID &lt; 1000) khoi tai khoan con nguoi (UID &gt;= 1000)
awk -F: '$3 &gt; 0 &amp;&amp; $3 &lt; 1000 {printf "%-10s uid=%-4s shell=%s&#92;n", $1, $3, $7}' snapshots/passwd.txt
awk -F: '$3 &gt;= 1000 {printf "%-10s uid=%-4s gid=%-4s home=%-14s shell=%s&#92;n", $1, $3, $4, $6, $7}' snapshots/passwd.txt

# TODO 4A:
# (a) Ghep snapshots/passwd.txt (GID nhom chinh o truong 4) voi snapshots/group.txt (thanh vien phu
#     o truong 4) bang awk NR==FNR de in ra nhom chinh va cac nhom phu cua deploy.
# (b) So danh sach nhom phu cua deploy giua snapshots/group.txt va snapshots/group-after-accident.txt
#     (sau khi co nguoi chay nham usermod -G webread deploy thieu -a) de liet ke cac nhom bi mat.

# TODO 4B:
# Kiem toan ca 5 luat nhap trong snapshots/sudoers-draft.rules (dang R1|luat) bang awk de phan loai:
# loi cu phap (thieu dau : sau NOPASSWD), duong dan khong tuyet doi, nguy hiem cap ALL,
# nguy hiem trinh soan thao thoat shell (vim), hay luat CI hep dung chuan.</code></pre>
<p><strong>Output mong đợi (bước 1–4 trên ảnh chụp; các dòng tiêu đề <code>=== … ===</code> và <code>-- …</code> được thêm vào để đánh dấu từng phần, terminal của bạn không in ra chúng):</strong></p>
<div class="out">=== 1. Kiem tra UID 0 duy nhat (bat tai khoan cua hau) ===
root uid=0 shell=/bin/bash
maint uid=0 shell=/bin/bash
=== 2. Phan loai tai khoan he thong (UID &lt; 1000) va nguoi that (UID &gt;= 1000) ===
-- Tai khoan he thong (UID &gt; 0 va &lt; 1000):
daemon     uid=1    shell=/usr/sbin/nologin
www-data   uid=33   shell=/usr/sbin/nologin
postgres   uid=114  shell=/bin/bash
labflow    uid=998  shell=/usr/sbin/nologin
-- Tai khoan nguoi dung (UID &gt;= 1000):
khanh      uid=1000 gid=1000 home=/home/khanh    shell=/bin/bash
deploy     uid=1001 gid=1001 home=/home/deploy   shell=/bin/bash
intern     uid=1002 gid=1002 home=/home/intern   shell=/bin/bash
=== 3. Ghep nhom chinh (passwd) + nhom phu (group) cho deploy, va bat tai nan usermod -G ===
-- Truoc tai nan:
supplementary=sudo(27)
supplementary=docker(997)
primary=deploy(1001)
supplementary=developers(1005)
-- Nhom bi mat sau khi chay nham usermod -G webread deploy:
developers
docker
sudo
=== 4. Kiem toan 5 luat sudoers trong snapshots/sudoers-draft.rules ===
R1: DAT - luat hep dung chuan (deploy ALL=(root) NOPASSWD: /usr/bin/systemctl restart labflow-api)
R2: LOI CU PHAP - thieu dau hai cham sau NOPASSWD
R3: LOI - duong dan lenh khong tuyet doi
R4: NGUY HIEM - cap ALL (full root khong mat khau)
R5: NGUY HIEM - vim cho thoat ra shell root (:!sh)</div>
<p><strong>Đạt khi:</strong> Bước 1 lộ hai dòng UID 0 (<code>root</code> và cửa hậu <code>maint</code>); Bước 2 xác nhận <code>labflow</code> là tài khoản dịch vụ (<code>uid=998</code>, <code>/usr/sbin/nologin</code>); TODO 4A in nhóm chính <code>deploy(1001)</code> + ba nhóm phụ <code>sudo(27)</code>, <code>docker(997)</code>, <code>developers(1005)</code> và chỉ ra <code>usermod -G webread deploy</code> làm bay sạch <code>developers</code>, <code>docker</code>, <code>sudo</code>; và TODO 4B chỉ duyệt duy nhất <code>R1</code>, bác <code>R2</code>–<code>R5</code> với đúng nguyên nhân. (Nhớ rằng trên máy chủ thật: luôn lưu luật hẹp trong <code>/etc/sudoers.d/labflow-ci</code> — tên tệp không chứa dấu chấm hay <code>~</code>, chế độ <code>0440</code>, kiểm cú pháp bằng <code>visudo -c</code>, kiểm quyền bằng <code>sudo -l -U deploy</code> và <code>sudo -n</code>, và tra log bằng <code>journalctl _COMM=sudo</code> — không bao giờ dùng <code>journalctl -u sudo</code>!)</p>

<h4>Nhiệm vụ 5 — Áp dụng quy trình 6 bước chẩn đoán "Permission denied" (không đoán mò, không sudo, không 777)</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/linux-bash/learn?lessonSlug=lnx-4-5-chan-doan-permission-denied">Bài 4.5</a> biến việc đoán mò thành bảng kiểm 30 giây: (1) ai đang chạy (<code>id</code>/<code>ps</code>), (2) đi dọc cả đường dẫn (<code>namei -l</code> / <code>walk-path.sh</code>), (3) dựng lại bằng đúng người dùng đó (<code>sudo -u</code> — đừng bao giờ thử bằng <code>root</code>!), (4) loại trừ nguyên nhân KHÔNG phải bit quyền (gắn <code>ro</code>, bất biến <code>chattr +i</code>, hết đĩa/inode, thiếu <code>x</code>, CRLF, <code>noexec</code>), (5) kiểm phía trên các bit (AppArmor/SELinux), và (6) sửa đúng MỘT thứ.</p>
<p><strong>Việc phải làm:</strong> Chẩn đoán và sửa <strong>ba ca hỏng sống</strong> trong <code>t5-diagnose/</code> (Ca A, B, C — ghi nhận lỗi TRƯỚC, rồi mới sửa tối thiểu), và hoàn thành <strong>TODO 5A</strong>, <strong>TODO 5B</strong>:</p>
<pre><code class="language-bash"># Ca A: db.yml la 0644 nhung cat van bao Permission denied
cat t5-diagnose/case-a/srv/labflow/config/db.yml 2&gt;&amp;1 || true
bash bin/walk-path.sh t5-diagnose/case-a/srv/labflow/config/db.yml
# TODO 5A: sua CHI thu muc cha dang chan voi quyen toi thieu (KHONG chmod db.yml va KHONG dung 777),
# roi kiem lai cat in ra database_url=postgres://labflow@localhost:5432/labflow.

# Ca B: ./run-job.sh bao Permission denied va ma thoat 126
bash -c './t5-diagnose/case-b/run-job.sh; echo "exit=$?"' 2&gt;&amp;1 || true
bash bin/show-mode.sh t5-diagnose/case-b/run-job.sh
chmod u+x t5-diagnose/case-b/run-job.sh
./t5-diagnose/case-b/run-job.sh

# Ca C: win-deploy.sh DA CO 0755, nhung chay van hong!
bash bin/show-mode.sh t5-diagnose/case-c/win-deploy.sh
bash -c './t5-diagnose/case-c/win-deploy.sh' 2&gt;&amp;1 || true
LC_ALL=C grep -c &#36;'&#92;r' t5-diagnose/case-c/win-deploy.sh
# TODO 5B:
# (a) Bo byte CR (Windows) sang t5-diagnose/case-c/win-deploy-fixed.sh, dat 755 va chay no.
# (b) Phan loai ca 4 phieu su co may chu trong snapshots/incident-tickets.log bang awk, goi dung
#     nguyen nhan goc (MAC AppArmor, bat bien chattr +i / ma loi 1, gan chi-doc EROFS 30, hoac noexec) va cach sua.</code></pre>
<p><strong>Output mong đợi (chạy thật trên Ubuntu 26.04; trên macOS chế độ quyền giống hệt nhờ <code>umask 022</code> trong <code>chuan-bi.sh</code>, chỉ câu báo lỗi của <code>stat</code> khác chữ; ở Ca C, bash 5.3 trên Ubuntu 26.04 và bash 3.2 trên macOS đều báo <code>/bin/bash^M: bad interpreter: No such file or directory</code>, còn bash 5.2 trên Ubuntu 24.04 báo <code>cannot execute: required file not found</code> — cùng một nguyên nhân, khác câu chữ; các dòng tiêu đề <code>=== … ===</code> và <code>So dong chua ky tu CR …</code> được thêm vào để đánh dấu từng phần, terminal của bạn không in ra chúng):</strong></p>
<div class="out">=== Case A: db.yml la 0644 nhung cat bao Permission denied ===
cat: t5-diagnose/case-a/srv/labflow/config/db.yml: Permission denied
drwxr-xr-x 0755 t5-diagnose
drwxr-xr-x 0755 t5-diagnose/case-a
drwxr-xr-x 0755 t5-diagnose/case-a/srv
drw------- 0600 t5-diagnose/case-a/srv/labflow
stat: cannot statx 't5-diagnose/case-a/srv/labflow/config': Permission denied
stat: cannot statx 't5-diagnose/case-a/srv/labflow/config/db.yml': Permission denied
database_url=postgres://labflow@localhost:5432/labflow
drwx------ 0700 t5-diagnose/case-a/srv/labflow
-rw-r--r-- 0644 t5-diagnose/case-a/srv/labflow/config/db.yml
=== Case B: ./run-job.sh bao Permission denied (ma thoat 126) ===
bash: line 1: ./t5-diagnose/case-b/run-job.sh: Permission denied
exit=126
-rw-r--r-- 0644 t5-diagnose/case-b/run-job.sh
LabFlow nightly cleanup OK
=== Case C: win-deploy.sh DA CO 0755 nhung chay van hong (CRLF) ===
-rwxr-xr-x 0755 t5-diagnose/case-c/win-deploy.sh
bash: ./t5-diagnose/case-c/win-deploy.sh: /bin/bash^M: bad interpreter: No such file or directory
So dong chua ky tu CR (&#92;r):
2
LabFlow deploy helper OK
=== Case D: Phan loai 4 phieu su co may chu trong snapshots/incident-tickets.log ===
TICKET-1 =&gt; MAC (AppArmor) chan mo file -&gt; sua ho so AppArmor hoac chuyen duong dan hop le
TICKET-2 =&gt; Thuoc tinh bat bien (chattr +i, errno 1) -&gt; sudo chattr -i /etc/labflow/app.conf
TICKET-3 =&gt; He thong file gan chi-doc (EROFS 30) -&gt; kiem dmesg I/O error, khong dung chmod
TICKET-4 =&gt; Diem gan /tmp co co noexec -&gt; chuyen script ra khoi /tmp hoac chay qua trinh thong dich</div>
<p><strong>Đạt khi:</strong> Ca A in ra <code>database_url=postgres://labflow@localhost:5432/labflow</code> sau khi đổi <code>t5-diagnose/case-a/srv/labflow</code> thành <code>0700</code> (giữ nguyên <code>db.yml</code> ở <code>0644</code>); Ca B in <code>LabFlow nightly cleanup OK</code>; Ca C đếm đúng <code>2</code> dòng chứa CR và <code>win-deploy-fixed.sh</code> in <code>LabFlow deploy helper OK</code>; và Ca D phân loại chuẩn đủ cả 4 phiếu sự cố.</p>

<h4>Nhiệm vụ 6 — Bắt lỗi và sửa scripts/harden-broken.sh (4 lỗi thật: 2 TODO, 2 không gắn nhãn)</h4>
<p><strong>Vì sao làm bước này:</strong> Đi làm thật, bạn ít khi viết script siết quyền từ tờ giấy trắng — bạn thường kế thừa script chạy dở dang của đồng đội, vừa làm hở bí mật vừa văng <code>Permission denied</code>. Trước hết hãy chạy NGUYÊN BẢN <code>bash scripts/harden-broken.sh</code> từ <code>~/lab-lnx-4</code> và đọc kỹ TỪNG DÒNG lỗi:</p>
<pre><code class="language-bash">bash scripts/harden-broken.sh</code></pre>
<p><strong>Output hỏng thật (chạy nguyên văn từ script khởi đầu):</strong></p>
<div class="out">=== Bat dau siet quyen staging LabFlow v2.1 ===
--- Kiem tra doc staging/web/api/health.json ---
cat: staging/web/api/health.json: Permission denied
--- Kiem tra ghi file tam vao staging/scratch ---
touch: setting times of 'staging/scratch/probe.tmp': Permission denied
--- Bang che do hien tai sau khi chay script ---
-rwxr-xr-x 0755 staging/release/.env
-rwxr-xr-x 0755 staging/release/package.json
-rwxr-xr-x 0755 staging/release/public/logo.png
-rwxr-xr-x 0755 staging/release/scripts/deploy.sh
drw-r--r-- 0644 staging/web/api
drwxr-xr-x 0755 staging/ssh-sim
-rw-r--r-- 0644 staging/ssh-sim/id_ed25519
-rw-r--r-- 0644 staging/ssh-sim/id_ed25519.pub
-rw-r--r-- 0644 staging/ssh-sim/authorized_keys
drw-rw-rwT 1666 staging/scratch
=== Ket thuc siet quyen ===</div>
<p><strong>Việc phải làm:</strong> Mở <code>scripts/harden-broken.sh</code>. Để ý chỉ có 2 lỗi được gắn chú thích <code># TODO</code> (chỉ mô tả triệu chứng, không ghi đáp án) còn <strong>2 lỗi thật nữa KHÔNG gắn nhãn <code>TODO</code></strong> — hãy đọc kỹ hai dòng <code>Permission denied</code> và bảng chế độ ở trên để tự tìm ra chúng! Sửa trọn cả 4 lỗi trong <code>scripts/harden-broken.sh</code>, thêm <code>set -euo pipefail</code> ở đầu tệp (bỏ các <code>|| true</code> che lỗi sau khi đã sửa, giữ nguyên dòng xác nhận <code>echo "probe.tmp da duoc tao thanh cong trong staging/scratch"</code> ngay sau <code>touch</code>), rồi chạy 4 phép kiểm độc lập sau:</p>
<pre><code class="language-bash">bash scripts/harden-broken.sh

echo "--- Kiem chung doc lap 4 tieu chi ---"
echo "1. Chi duy nhat scripts/deploy.sh co bit chay trong staging/release:"
find staging/release -type f -perm -u+x | LC_ALL=C sort
echo "2. Che do .env (phai 0600) va staging/web/api (phai 0755):"
bash bin/show-mode.sh staging/release/.env staging/web/api
echo "3. Kiem tra chay duoc deploy.sh va doc duoc health.json:"
./staging/release/scripts/deploy.sh
cat staging/web/api/health.json
echo "4. Che do SSH va scratch (phai giu bit dinh 1777 + probe.tmp ton tai):"
bash bin/show-mode.sh staging/ssh-sim staging/ssh-sim/id_ed25519 staging/ssh-sim/authorized_keys staging/scratch
test -f staging/scratch/probe.tmp &amp;&amp; echo "probe.tmp: OK"</code></pre>
<p><strong>Output mong đợi sau khi sửa đủ cả 4 lỗi:</strong></p>
<div class="out">=== Bat dau siet quyen staging LabFlow v2.1 ===
--- Kiem tra doc staging/web/api/health.json ---
{"status":"ok","service":"labflow"}
--- Kiem tra ghi file tam vao staging/scratch ---
probe.tmp da duoc tao thanh cong trong staging/scratch
--- Bang che do hien tai sau khi chay script ---
-rw------- 0600 staging/release/.env
-rw-r--r-- 0644 staging/release/package.json
-rw-r--r-- 0644 staging/release/public/logo.png
-rwxr-xr-x 0755 staging/release/scripts/deploy.sh
drwxr-xr-x 0755 staging/web/api
drwx------ 0700 staging/ssh-sim
-rw------- 0600 staging/ssh-sim/id_ed25519
-rw-r--r-- 0644 staging/ssh-sim/id_ed25519.pub
-rw------- 0600 staging/ssh-sim/authorized_keys
drwxrwxrwt 1777 staging/scratch
=== Ket thuc siet quyen ===
--- Kiem chung doc lap 4 tieu chi ---
1. Chi duy nhat scripts/deploy.sh co bit chay trong staging/release:
staging/release/scripts/deploy.sh
2. Che do .env (phai 0600) va staging/web/api (phai 0755):
-rw------- 0600 staging/release/.env
drwxr-xr-x 0755 staging/web/api
3. Kiem tra chay duoc deploy.sh va doc duoc health.json:
Staging deploy script ready
{"status":"ok","service":"labflow"}
4. Che do SSH va scratch (phai giu bit dinh 1777 + probe.tmp ton tai):
drwx------ 0700 staging/ssh-sim
-rw------- 0600 staging/ssh-sim/id_ed25519
-rw------- 0600 staging/ssh-sim/authorized_keys
drwxrwxrwt 1777 staging/scratch
probe.tmp: OK</div>
<p><strong>Đạt khi:</strong> <code>bash scripts/harden-broken.sh</code> thoát <code>0</code> dưới <code>set -euo pipefail</code> mà không còn bất kỳ dòng <code>Permission denied</code> nào; Kiểm tra 1 chỉ liệt kê duy nhất <code>staging/release/scripts/deploy.sh</code>; Kiểm tra 2 in <code>0600</code> cho <code>.env</code> và <code>0755</code> cho <code>staging/web/api</code>; Kiểm tra 3 chạy được <code>deploy.sh</code> và in <code>{"status":"ok","service":"labflow"}</code>; và Kiểm tra 4 xác nhận <code>0700</code>/<code>0600</code>/<code>0600</code> cho SSH cùng <code>drwxrwxrwt 1777</code> cho <code>staging/scratch</code> kèm <code>probe.tmp: OK</code>.</p>

<div class="callout ok"><p><strong>🐧 Chỉ Linux (Ubuntu / WSL2 — thực hành mở rộng, cần <code>sudo</code>):</strong> <strong>Phần này chưa chạy thử khi soạn lab</strong> — tài khoản thử không có <code>sudo</code>, nên các lệnh cần quyền root chỉ mới đối chiếu với tài liệu chính thức; riêng <code>namei -l</code> và <code>findmnt -O ro</code> đã chạy thật trên Ubuntu 26.04. Trên máy Ubuntu/WSL (trong máy ảo hoặc container vứt đi — tuyệt đối không thử trên VPS production), bạn hãy gõ trực tiếp các lệnh cần quyền root/nhân Linux của Chương 4. Bước 0 dựng sẵn các nhóm, thư mục, tệp mẫu và gói <code>acl</code> cần thiết trên máy sạch, còn Bước 5 dọn gọn sau khi thử xong:</p>
<pre><code class="language-bash"># 0. Dung truoc tren may thu sach (goi acl, nhom, thu muc va tep mau)
sudo apt-get update &amp;&amp; sudo apt-get install -y acl
sudo groupadd -f developers
sudo groupadd -f docker
mkdir -p ~/lnx4-linux-demo &amp;&amp; cd ~/lnx4-linux-demo
mkdir -p uploads &amp;&amp; chmod 750 uploads
cat &gt; /tmp/deploy.rule &lt;&lt;'EOF'
deploy ALL=(root) NOPASSWD: /usr/bin/systemctl restart labflow-api
EOF
sudo mkdir -p /srv/app/config /etc/labflow
sudo touch /srv/app/config/db.yml /etc/labflow/app.conf

# 1. chmod cua GNU giu nguyen setgid tren thu muc tru khi dung g-s hoac 00775 (macOS thi go luon!)
sudo mkdir -p /srv/shared &amp;&amp; sudo chgrp developers /srv/shared &amp;&amp; sudo chmod 2775 /srv/shared
sudo chmod 775 /srv/shared;   ls -ld /srv/shared    # van drwxrwsr-x tren GNU!
sudo chmod 0775 /srv/shared;  ls -ld /srv/shared    # VAN drwxrwsr-x tren GNU!
sudo chmod 00775 /srv/shared; ls -ld /srv/shared    # gio moi thanh drwxrwxr-x (hoac chmod g-s)

# 2. ACL POSIX + bay mat na chmod (dung thu muc uploads vua tao o buoc 0)
sudo setfacl -m u:www-data:rwx uploads
ls -ld uploads &amp;&amp; getfacl -c uploads
chmod 750 uploads &amp;&amp; getfacl -c uploads    # mask::r-x, user:www-data:rwx #effective:r-x

# 3. Quan ly tai khoan that, usermod -aG, visudo -c, sudo -n va journalctl _COMM=sudo
sudo useradd -m -s /bin/bash -G developers -c "Deploy user" deploy
sudo usermod -aG docker deploy   # LUON dung -aG, KHONG BAO GIO dung -G tran!
sudo visudo -cf /tmp/deploy.rule
sudo -l -U deploy
sudo -n id -un                   # hong ngay trong CI thay vi treo cho mat khau
sudo journalctl _COMM=sudo --since today

# 4. Di doc duong dan, diem gan chi-doc, thuoc tinh bat bien va AppArmor/SELinux
namei -l /srv/app/config/db.yml
findmnt -O ro                    # an toan hon mount | grep '(ro,'
lsattr /etc/labflow/app.conf
sudo dmesg -T | grep -i 'apparmor&#92;|denied' | tail -5

# 5. Don sach sau khi thu (xoa tai khoan, thu muc va tep mau da tao)
cd ~
sudo userdel -r deploy
sudo rm -rf /srv/shared /srv/app /etc/labflow /tmp/deploy.rule ~/lnx4-linux-demo</code></pre>
<p>Để đối chiếu, dưới đây là output Ubuntu 24.04 thật trích nguyên văn từ <a href="/courses/linux-bash/learn?lessonSlug=lnx-4-3-bit-dac-biet">Bài 4.3</a> (GNU <code>chmod</code> giữ <code>setgid</code> + <code>getfacl</code>) và <a href="/courses/linux-bash/learn?lessonSlug=lnx-4-5-chan-doan-permission-denied">Bài 4.5</a> (<code>namei -l</code>):</p>
<pre><code class="language-text"># Ubuntu 24.04 — trích từ Bài 4.3: chmod 775 / 0775 / 00775 trên thư mục 2775
drwxrwsr-x 3 root developers 4096 Sep 28 09:30 /srv/shared
drwxrwsr-x 3 root developers 4096 Sep 28 09:30 /srv/shared
drwxrwxr-x 3 root developers 4096 Sep 28 09:30 /srv/shared

# Ubuntu 24.04 — trích từ Bài 4.3: getfacl -c uploads sau setfacl -m u:www-data:rwx
drwxrwx---+ 2 an an 4096 Sep 28 09:32 uploads
user::rwx
user:www-data:rwx
group::r-x
mask::rwx
other::---

# Ubuntu 24.04 — trích từ Bài 4.5: namei -l /srv/app/config/db.yml
f: /srv/app/config/db.yml
drwxr-xr-x root root /
drwxr-xr-x root root srv
drwxr-x--- an   an   app
drwxr-xr-x an   an   config
-rw-r--r-- an   an   db.yml</code></pre>
</div>

<h3>⚠️ Lỗi hay gặp</h3>
<div class="callout warn"><p><strong>Hãy tự làm Nhiệm vụ 6 trước khi đọc mục này:</strong> Các mục dưới đây giải thích thẳng nguyên nhân và cách sửa cho cả 4 lỗi của <code>scripts/harden-broken.sh</code> cũng như những bẫy khó nhất ở Nhiệm vụ 1–5.</p></div>
<ol>
<li><strong>Triệu chứng:</strong> Sau khi đồng đội lỡ chạy <code>chmod -R 755 staging/release</code>, bạn chạy tiếp <code>chmod -R u=rwX,go=rX staging/release</code> tưởng file dữ liệu sẽ mất bit <code>x</code> và <code>.env</code> vẫn kín — nhưng <code>.env</code> và <code>logo.png</code> vẫn đứng nguyên <code>0755</code>.<br><strong>Nguyên nhân:</strong> Chữ <code>X</code> hoa cấp quyền chạy cho thư mục VÀ cho mọi file <em>vốn đã có sẵn</em> bit chạy. Một khi <code>-R 755</code> đã gắn <code>x</code> lên mọi file thì <code>X</code> giữ nguyên tất cả; tệ hơn nữa, <code>go=rX</code> còn mở một file <code>600</code> thành <code>644</code>.<br><strong>Cách sửa:</strong> Đặt lại tường minh bằng <code>find dir -type d -exec chmod 755 {} +</code> và <code>find dir -type f -exec chmod 644 {} +</code>, rồi trả lại bằng tay <code>755</code> chỉ cho script thật và <code>600</code> cho file bí mật.</li>
<li><strong>Triệu chứng:</strong> <code>cat staging/web/api/health.json</code> báo <code>Permission denied</code> dù <code>ls -l</code> nói <code>health.json</code> đang là <code>-rw-r--r--</code> (<code>0644</code>).<br><strong>Nguyên nhân:</strong> Một thư mục cha nằm dọc đường dẫn (<code>staging/web/api</code>, chế độ <code>0644</code>) đang thiếu bit đi xuyên qua <code>x</code>. Chạy <code>chmod</code> lên chính <code>health.json</code> hoàn toàn vô tác dụng.<br><strong>Cách sửa:</strong> Đi dọc đường dẫn bằng <code>namei -l</code> (Linux) hoặc <code>bash bin/walk-path.sh</code> (di động), gọi tên đúng thư mục đang chặn rồi cấp <code>x</code> cho đúng lớp quyền mà tiến trình đang khớp. Ở ca này bạn là <em>chủ sở hữu</em> của <code>staging/web/api</code> (<code>0644</code>), nên nhân chỉ xét lớp chủ: chạy tối thiểu <code>chmod u+x</code> (<code>0744</code>) hoặc chuẩn <code>chmod 755</code> — chạy <code>chmod o+x</code> chỉ ra <code>0645</code> và chủ vẫn bị <code>Permission denied</code>! Chỉ dùng <code>chmod o+x</code> / <code>751</code> cho ca như <code>www-data</code> khi nó không phải chủ và cũng không thuộc nhóm thư mục.</li>
<li><strong>Triệu chứng:</strong> <code>ls -ld staging/scratch</code> hiện <code>drw-rw-rwT</code> (chữ <code>T</code> hoa) và <code>touch staging/scratch/probe.tmp</code> báo <code>Permission denied</code> — sau đó bạn chạy <code>chmod 777 staging/scratch</code> thì <code>touch</code> chạy được nhưng rớt kiểm toán bảo mật.<br><strong>Nguyên nhân:</strong> Chế độ <code>1666</code> bật bit dính <code>1</code> mà thiếu bit <code>x</code> (nên hiện <code>T</code> hoa), làm không ai bước vào tạo file được. Còn <code>chmod 777</code> trần tuy trả lại <code>x</code> nhưng lại <em>gỡ mất</em> bit dính, để ai cũng xoá được file tạm của người khác!<br><strong>Cách sửa:</strong> Luôn viết đủ 4 chữ số: <code>chmod 1777 staging/scratch</code> (ra <code>drwxrwxrwt</code>).</li>
<li><strong>Triệu chứng:</strong> Chạy <code>sudo usermod -G docker $USER</code> xong thì mất luôn quyền <code>sudo</code>, HOẶC chạy đúng <code>sudo usermod -aG docker $USER</code> rồi mà <code>docker ps</code> vẫn báo <code>permission denied</code>.<br><strong>Nguyên nhân:</strong> Hai bẫy khác nhau: <code>-G</code> trần <em>thay thế</em> toàn bộ danh sách nhóm phụ thay vì nối thêm (<code>-aG</code>); còn dù có <code>-aG</code>, shell đang chạy vẫn giữ bản chép nhóm lúc bạn đăng nhập cho tới khi đăng xuất vào lại (hoặc chạy <code>newgrp docker</code>). Hãy so <code>id</code> (tiến trình hiện tại) với <code>id $USER</code> (đọc mới từ <code>/etc/group</code>).<br><strong>Cách sửa:</strong> Luôn gõ <code>usermod -aG</code>, rồi đăng xuất đăng nhập lại (hoặc khởi động lại dịch vụ systemd) để tiến trình mới nhận danh sách nhóm mới.</li>
<li><strong>Triệu chứng:</strong> Script đã có <code>-rwxr-xr-x</code> (<code>0755</code>), nhưng <code>./win-deploy.sh</code> vẫn hỏng với <code>bad interpreter: No such file or directory</code> (macOS, Ubuntu 26.04) hoặc <code>cannot execute: required file not found</code> (Ubuntu 24.04, bash 5.2).<br><strong>Nguyên nhân:</strong> Ký tự xuống dòng CRLF kiểu Windows biến dòng đầu thành <code>#!/bin/bash&#92;r</code> — nhân đi tìm đúng một chương trình tên <code>bash&#92;r</code> và không thấy. <code>chmod</code> bao nhiêu lần cũng vô ích.<br><strong>Cách sửa:</strong> Kiểm bằng <code>LC_ALL=C grep -c &#36;'&#92;r'</code> rồi xoá byte CR bằng <code>tr -d '&#92;r' &lt; in.sh &gt; out.sh</code> (hoặc <code>dos2unix</code>).</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Thử lỗi quyền bằng <code>sudo</code> hoặc "chữa cháy" bằng <code>chmod -R 777</code>.</strong> Chạy <code>sudo cat /srv/app/config/db.yml</code> KHÔNG chứng minh được gì về việc <code>www-data</code> có đọc được hay không, vì <code>root</code> (EUID 0) bỏ qua mọi bit đọc/ghi — hãy luôn dựng lại bằng <em>đúng danh tính đang hỏng</em> (<code>sudo -u www-data …</code>). Còn <code>chmod -R 777</code> che mất lỗi gốc và biến cả ứng dụng thành nơi mọi tiến trình trên máy đều ghi đè được.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chạy <code>chmod 750</code> trên thư mục có ACL hoặc đặt <code>setuid</code> lên script shell.</strong> Trên thư mục mang ACL POSIX (dấu <code>+</code> trong <code>ls -l</code>), chữ số nhóm của <code>chmod</code> sửa <em>mặt nạ</em> (<code>mask</code>) — âm thầm hạ trần <code>user:www-data:rwx</code> xuống <code>#effective:r-x</code> làm hỏng tính năng tải lên! Còn <code>chmod 4755 script.sh</code> hoàn toàn vô tác dụng trên Linux vì nhân bỏ qua <code>setuid</code> trên script thông dịch để tránh lỗ hổng tranh chấp TOCTOU; hãy dùng luật <code>sudoers</code> hẹp thay thế.</p></div>

<h3>💡 Gợi ý</h3>
<details><summary>Gợi ý 1 — Câu hỏi định hướng cho Nhiệm vụ 1–6 (chưa lộ đáp án)</summary>
<p>Trước khi tra tên cờ cụ thể, hãy tự hỏi bốn câu sau ở bất kỳ bước <code>TODO</code> hay lỗi Nhiệm vụ 6 nào bạn đang kẹt:</p>
<ol>
<li><strong>Nhân đang kiểm lớp quyền nào, và cửa bị khoá nằm ở chính file hay ở một thư mục cha?</strong> (Hãy đi dọc đường dẫn từ trên xuống trước khi sửa file.)</li>
<li><strong>Một lệnh trước đó có đã bật sẵn bit nào khiến lệnh sửa tương đối/có điều kiện mất tác dụng không?</strong> (Nhìn trạng thái bit TRƯỚC khi gõ <code>chmod</code>.)</li>
<li><strong>Trong chuỗi 10 ký tự có xuất hiện chữ hoa (<code>S</code> hoặc <code>T</code>) hay dấu <code>+</code> cuối chuỗi không?</strong> (Cả hai đều là đèn cảnh báo dựng sẵn rằng có tầng quyền khác đang chặn.)</li>
<li><strong>Lỗi này có thật sự là do bit quyền, hay do nguyên nhân ngoài bit?</strong> (Kiểm byte dòng shebang, tuỳ chọn gắn đĩa, thuộc tính bất biến, log MAC — và đọc TỪNG DÒNG output của <code>harden-broken.sh</code>, kể cả hai lỗi không có nhãn <code>TODO</code>.)</li>
</ol>
</details>
<details><summary>Gợi ý 2 — Điểm ngắm cho các bước TODO (Nhiệm vụ 1–5) và 4 lỗi của Nhiệm vụ 6</summary>
<p><strong>Các bước <code>TODO</code> của Nhiệm vụ 1–5:</strong></p>
<ul>
<li><strong>TODO 1A &amp; 1B (Nhiệm vụ 1):</strong> Ở 1A, dùng chế độ ký hiệu <code>u+w</code> trên <code>t1-model/release-note.txt</code> để giữ nguyên nhóm/khác. Ở 1B, <code>walk-path.sh</code> dừng lại ở <code>t1-model/path-maze/zone</code> (chế độ <code>0644</code>); chỉ cần cấp quyền đi xuyên cho chủ (<code>u+x</code>) trên đúng thư mục <code>zone</code>.</li>
<li><strong>TODO 2A &amp; 2B (Nhiệm vụ 2):</strong> Ở 2A, chạy hai lệnh <code>find</code> (<code>-type d -exec chmod 755 {} +</code> và <code>-type f -exec chmod 644 {} +</code>), rồi đặt <code>755</code> cho <code>deploy.sh</code> và <code>600</code> cho <code>.env</code>; với <code>ssh-keys</code> đặt <code>700</code> cho thư mục, <code>600</code> cho <code>id_ed25519</code> và <code>authorized_keys</code>, <code>644</code> cho <code>.pub</code>. Ở 2B, bọc <code>(umask "$m" &amp;&amp; touch … &amp;&amp; mkdir -p …)</code> trong ngoặc đơn để không đổi <code>umask</code> của shell chính.</li>
<li><strong>TODO 3A &amp; 3B (Nhiệm vụ 3):</strong> Ở 3A, dùng <code>comm -23</code> với hai đầu vào <code>&lt;(LC_ALL=C sort …)</code> (có trong bản quét nhưng không có trong danh sách chuẩn). Ở 3B, lọc <code>^.{3}[ST]|^.{6}[ST]|^.{9}[ST]</code> cho <code>S/T</code> hoa, <code>^drwxrwxrwx </code> cho thư mục 777 trần, <code>^-rws.*&#92;.sh$</code> cho script SUID, và <code>^[^ ]+&#92;+ </code> cho mục có ACL.</li>
<li><strong>TODO 4A &amp; 4B (Nhiệm vụ 4):</strong> Ở 4A, nhớ viết <code>NR==FNR { if ($1=="deploy") pgid=$4; next }</code> để mọi dòng của tệp thứ nhất đều <code>next</code>, không lọt xuống luật của tệp thứ hai! Ở 4B, tách bằng <code>-F'|'</code> rồi kiểm lần lượt: thiếu dấu hai chấm (<code>/NOPASSWD[^:]/</code>), <code>ALL</code> trần, <code>/vim</code> và đường dẫn không bắt đầu bằng <code>/</code>.</li>
<li><strong>TODO 5A &amp; 5B (Nhiệm vụ 5):</strong> Ở 5A, <code>t5-diagnose/case-a/srv/labflow</code> đang là <code>0600</code>; thêm <code>u+x</code> thành <code>0700</code>. Ở 5B, bỏ CR bằng <code>tr -d '&#92;r'</code> và phân loại 4 phiếu trong <code>snapshots/incident-tickets.log</code> theo bốn mẫu <code>apparmor=DENIED</code>, <code>----i</code>, <code>Read-only</code>, <code>noexec</code>.</li>
</ul>
<p><strong>Nhiệm vụ 6 — cả 4 lỗi trong <code>scripts/harden-broken.sh</code>:</strong></p>
<ul>
<li><strong>Lỗi 1 (TODO 1):</strong> Bỏ <code>chmod -R 755</code> và <code>chmod -R u=rwX,go=rX</code>; đặt lại <code>staging/release</code> tường minh bằng <code>find -type d</code> (<code>755</code>) và <code>find -type f</code> (<code>644</code>), rồi trả lại <code>755</code> cho <code>scripts/deploy.sh</code> và <code>600</code> cho <code>.env</code>.</li>
<li><strong>Lỗi 2 (không gắn nhãn):</strong> <code>staging/web/api</code> đang là <code>drw-r--r--</code> (<code>0644</code>) — thiếu bit <code>x</code>! Đặt thư mục này thành <code>755</code> trước khi đọc <code>health.json</code>.</li>
<li><strong>Lỗi 3 (TODO 2):</strong> Đặt <code>staging/ssh-sim</code> thành <code>700</code>, <code>id_ed25519</code> và <code>authorized_keys</code> thành <code>600</code>, còn <code>id_ed25519.pub</code> thành <code>644</code>.</li>
<li><strong>Lỗi 4 (không gắn nhãn):</strong> <code>staging/scratch</code> bị đặt <code>1666</code> (<code>drw-rw-rwT</code> — chữ <code>T</code> hoa, thiếu <code>x</code>!). Sửa thành <code>1777</code> (KHÔNG hạ về <code>777</code> vì sẽ mất bit dính!).</li>
</ul>
</details>
<details><summary>Gợi ý 3 — Khung lệnh di động gần hoàn chỉnh cho TODO Nhiệm vụ 1–5 và Nhiệm vụ 6</summary>
<p><strong>Khung <code>TODO</code> Nhiệm vụ 1–5:</strong></p>
<pre><code class="language-bash"># TODO 1A / 1B:
chmod u+w t1-model/release-note.txt
chmod u+x t1-model/path-maze/zone

# TODO 2A / 2B:
find t2-chmod-umask/ruined-app -type d -exec chmod 755 {} +
find t2-chmod-umask/ruined-app -type f -exec chmod 644 {} +
chmod 755 t2-chmod-umask/ruined-app/scripts/deploy.sh
chmod 600 t2-chmod-umask/ruined-app/.env
for m in 022 077 002 027 033; do
  (umask "$m" &amp;&amp; touch "t2-chmod-umask/umask-lab/f$m" &amp;&amp; mkdir -p "t2-chmod-umask/umask-lab/d$m")
done

# TODO 3A / 3B:
comm -23 &lt;(LC_ALL=C sort snapshots/suid-scan.txt) &lt;(LC_ALL=C sort snapshots/suid-baseline.txt)
grep -E '^.{3}[ST]|^.{6}[ST]|^.{9}[ST]' snapshots/special-bits-audit.txt
grep '^drwxrwxrwx ' snapshots/special-bits-audit.txt

# TODO 4A / 4B:
awk -F: 'NR==FNR { if ($1=="deploy") pgid=$4; next } $3==pgid { ... } $4 ~ /(^|,)deploy(,|$)/ { ... }' snapshots/passwd.txt snapshots/group.txt
comm -23 &lt;(awk -F: '$4 ~ /(^|,)deploy(,|$)/ {print $1}' snapshots/group.txt | LC_ALL=C sort) &#92;
         &lt;(awk -F: '$4 ~ /(^|,)deploy(,|$)/ {print $1}' snapshots/group-after-accident.txt | LC_ALL=C sort)

# TODO 5A / 5B:
chmod u+x t5-diagnose/case-a/srv/labflow
tr -d '&#92;r' &lt; t5-diagnose/case-c/win-deploy.sh &gt; t5-diagnose/case-c/win-deploy-fixed.sh &amp;&amp; chmod 755 t5-diagnose/case-c/win-deploy-fixed.sh</code></pre>
<p><strong>Nhiệm vụ 6 — cách sửa di động cho cả 4 lỗi:</strong></p>
<pre><code class="language-bash"># 1. Thay chmod -R 755 / u=rwX,go=rX bang hai lenh find tuong minh:
find staging/release -type d -exec chmod 755 {} +
find staging/release -type f -exec chmod 644 {} +
chmod 755 staging/release/scripts/deploy.sh
chmod 600 staging/release/.env

# 2. Sua thu muc cha dang chan staging/web/api:
chmod 755 staging/web/api

# 3. Sua quyen thu muc SSH:
chmod 700 staging/ssh-sim
chmod 600 staging/ssh-sim/id_ed25519 staging/ssh-sim/authorized_keys
chmod 644 staging/ssh-sim/id_ed25519.pub

# 4. Sua chu T hoa (1666) thanh bit dinh + bit x (1777):
chmod 1777 staging/scratch</code></pre>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<table>
<thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr></thead>
<tbody>
<tr><td>Nhiệm vụ 1 — Đọc 10 ký tự, <code>477</code> không cộng dồn, thư mục <code>100</code>, <code>unlink</code> &amp; <code>x</code> đường dẫn</td><td>1.5</td><td><code>release-note.txt</code> lên <code>0677</code> (2 dòng), đọc được <code>vault/api-token.txt</code> dù <code>100</code>, xoá được <code>locked.conf</code> <code>0444</code>, đọc được <code>db.yml</code> sau khi chỉ sửa <code>zone</code>.</td></tr>
<tr><td>Nhiệm vụ 2 — Chữ <code>X</code> hoa, khôi phục bằng <code>find</code>, siết SSH &amp; chứng minh <code>umask</code></td><td>1.5</td><td><code>ruined-app</code> sạch (<code>0600</code> <code>.env</code>, <code>0755</code> <code>deploy.sh</code>, <code>0644</code> dữ liệu), <code>ssh-keys</code> <code>0700/0600/0644/0600</code>, <code>f033=0644</code> &amp; <code>d033=0744</code>, <code>+x=0700</code> vs <code>a+x=0711</code>.</td></tr>
<tr><td>Nhiệm vụ 3 — Bit dính <code>1777</code>/<code>1666</code>/<code>777</code>, <code>umask</code> nhóm &amp; kiểm toán SUID/ACL</td><td>1.5</td><td><code>scratch</code> về <code>drwxrwxrwt 1777</code> tạo được <code>test.tmp</code>, <code>comm -23</code> bắt 2 tệp SUID lạ, <code>grep</code> bắt đủ <code>S</code>/<code>T</code>, <code>777</code> trần, SUID <code>.sh</code> và ACL <code>mask::r-x</code>.</td></tr>
<tr><td>Nhiệm vụ 4 — Kiểm toán UID 0 trong <code>passwd</code>, ghép <code>group</code> / lỗi <code>-G</code> &amp; duyệt <code>sudoers</code></td><td>1.5</td><td>Bắt được <code>maint</code> UID 0, chỉ đúng nhóm chính + 3 nhóm phụ <code>deploy</code> bị mất, và chỉ duyệt duy nhất <code>R1</code> trong 5 luật <code>sudoers</code>.</td></tr>
<tr><td>Nhiệm vụ 5 — Quy trình 6 bước (3 ca sống + 4 phiếu sự cố máy chủ)</td><td>2</td><td>Ca A sửa 1 bit thư mục (<code>0700</code>), Ca B sửa bằng <code>u+x</code>, Ca C xoá CR chạy xanh, phân loại chuẩn đủ 4 phiếu sự cố.</td></tr>
<tr><td>Nhiệm vụ 6 — Sửa trọn 4 lỗi trong <code>scripts/harden-broken.sh</code> sạch &amp; di động</td><td>2</td><td>Script thoát <code>0</code> dưới <code>set -euo pipefail</code>, qua đủ 4 phép kiểm độc lập (chỉ <code>deploy.sh</code> có bit chạy, <code>.env</code> <code>0600</code>, đọc được <code>health.json</code>, SSH chuẩn, <code>scratch</code> <code>1777</code>).</td></tr>
<tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td>Mức đạt: ≥ 8/10, trong đó sửa trọn cả 4 lỗi ở Nhiệm vụ 6.</td></tr>
</tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
<p><strong>1. Lệnh đầy đủ cho toàn bộ các bước <code>TODO</code> ở Nhiệm vụ 1–5:</strong></p>
<pre><code class="language-bash"># === Nhiem vu 1 TODOs ===
# TODO 1A — chi cap quyen ghi cho chu, noi dong, dem dong va xem che do
chmod u+w t1-model/release-note.txt
echo "extra line" &gt;&gt; t1-model/release-note.txt
wc -l &lt; t1-model/release-note.txt | tr -d ' '
bash bin/show-mode.sh t1-model/release-note.txt

# TODO 1B — chi them bit x di xuyen cho thu muc cha bi chan t1-model/path-maze/zone
chmod u+x t1-model/path-maze/zone
cat t1-model/path-maze/zone/gate/db.yml
bash bin/show-mode.sh t1-model/path-maze/zone t1-model/path-maze/zone/gate/db.yml

# === Nhiem vu 2 TODOs ===
# TODO 2A — khoi phuc sach ruined-app + siet quyen OpenSSH
find t2-chmod-umask/ruined-app -type d -exec chmod 755 {} +
find t2-chmod-umask/ruined-app -type f -exec chmod 644 {} +
chmod 755 t2-chmod-umask/ruined-app/scripts/deploy.sh
chmod 600 t2-chmod-umask/ruined-app/.env
bash bin/show-mode.sh &#92;
  t2-chmod-umask/ruined-app/config &#92;
  t2-chmod-umask/ruined-app/config/app.yml &#92;
  t2-chmod-umask/ruined-app/package.json &#92;
  t2-chmod-umask/ruined-app/logo.png &#92;
  t2-chmod-umask/ruined-app/scripts/deploy.sh &#92;
  t2-chmod-umask/ruined-app/.env
chmod 700 t2-chmod-umask/ssh-keys
chmod 600 t2-chmod-umask/ssh-keys/id_ed25519 t2-chmod-umask/ssh-keys/authorized_keys
chmod 644 t2-chmod-umask/ssh-keys/id_ed25519.pub
bash bin/show-mode.sh &#92;
  t2-chmod-umask/ssh-keys &#92;
  t2-chmod-umask/ssh-keys/id_ed25519 &#92;
  t2-chmod-umask/ssh-keys/id_ed25519.pub &#92;
  t2-chmod-umask/ssh-keys/authorized_keys

# TODO 2B — quet 5 muc umask (gom 033) + so sanh +x voi a+x duoi umask 077
for m in 022 077 002 027 033; do
  (umask "$m" &amp;&amp; touch "t2-chmod-umask/umask-lab/f$m" &amp;&amp; mkdir -p "t2-chmod-umask/umask-lab/d$m")
done
bash bin/show-mode.sh &#92;
  t2-chmod-umask/umask-lab/d002 t2-chmod-umask/umask-lab/f002 &#92;
  t2-chmod-umask/umask-lab/d022 t2-chmod-umask/umask-lab/f022 &#92;
  t2-chmod-umask/umask-lab/d027 t2-chmod-umask/umask-lab/f027 &#92;
  t2-chmod-umask/umask-lab/d033 t2-chmod-umask/umask-lab/f033 &#92;
  t2-chmod-umask/umask-lab/d077 t2-chmod-umask/umask-lab/f077
(
  umask 077
  touch t2-chmod-umask/umask-lab/p-plus.sh t2-chmod-umask/umask-lab/p-all.sh
  chmod +x t2-chmod-umask/umask-lab/p-plus.sh
  chmod a+x t2-chmod-umask/umask-lab/p-all.sh
)
bash bin/show-mode.sh t2-chmod-umask/umask-lab/p-plus.sh t2-chmod-umask/umask-lab/p-all.sh

# === Nhiem vu 3 TODOs ===
# TODO 3A — tim tep SUID la ngoai danh sach chuan Ubuntu
comm -23 &lt;(LC_ALL=C sort snapshots/suid-scan.txt) &lt;(LC_ALL=C sort snapshots/suid-baseline.txt)

# TODO 3B — loc 4 nhom bat thuong bit dac biet va ACL
grep -E '^.{3}[ST]|^.{6}[ST]|^.{9}[ST]' snapshots/special-bits-audit.txt
grep '^drwxrwxrwx ' snapshots/special-bits-audit.txt
grep -E '^-rws.*&#92;.sh$' snapshots/special-bits-audit.txt
grep -E '^[^ ]+&#92;+ ' snapshots/special-bits-audit.txt
grep -E '^(user:www-data|mask):' snapshots/getfacl-uploads.txt

# === Nhiem vu 4 TODOs ===
# TODO 4A — ghep nhom chinh + nhom phu cho deploy, va bat cac nhom mat do usermod -G
awk -F: '
  NR==FNR { if ($1=="deploy") pgid=$4; next }
  $3==pgid { printf "primary=%s(%s)&#92;n", $1, $3 }
  $4 ~ /(^|,)deploy(,|$)/ { printf "supplementary=%s(%s)&#92;n", $1, $3 }
' snapshots/passwd.txt snapshots/group.txt
comm -23 &#92;
  &lt;(awk -F: '$4 ~ /(^|,)deploy(,|$)/ {print $1}' snapshots/group.txt | LC_ALL=C sort) &#92;
  &lt;(awk -F: '$4 ~ /(^|,)deploy(,|$)/ {print $1}' snapshots/group-after-accident.txt | LC_ALL=C sort)

# TODO 4B — kiem toan 5 luat sudoers nhap
awk -F'|' '
  {
    id = $1; rule = $2
    if (rule ~ /NOPASSWD[^:]/) {
      print id ": LOI CU PHAP - thieu dau hai cham sau NOPASSWD"
    } else if (rule ~ /:[[:space:]]*ALL[[:space:]]*$/) {
      print id ": NGUY HIEM - cap ALL (full root khong mat khau)"
    } else if (rule ~ /&#92;/vim([[:space:]]|$)/) {
      print id ": NGUY HIEM - vim cho thoat ra shell root (:!sh)"
    } else if (rule !~ /(&#92;)|NOPASSWD:)[[:space:]]*&#92;//) {
      print id ": LOI - duong dan lenh khong tuyet doi"
    } else {
      print id ": DAT - luat hep dung chuan (" rule ")"
    }
  }
' snapshots/sudoers-draft.rules

# === Nhiem vu 5 TODOs ===
# TODO 5A — chi sua thu muc cha dang chan
chmod u+x t5-diagnose/case-a/srv/labflow
cat t5-diagnose/case-a/srv/labflow/config/db.yml
bash bin/show-mode.sh t5-diagnose/case-a/srv/labflow t5-diagnose/case-a/srv/labflow/config/db.yml

# TODO 5B — bo CRLF va phan loai 4 phieu su co may chu
tr -d '&#92;r' &lt; t5-diagnose/case-c/win-deploy.sh &gt; t5-diagnose/case-c/win-deploy-fixed.sh
chmod 755 t5-diagnose/case-c/win-deploy-fixed.sh
./t5-diagnose/case-c/win-deploy-fixed.sh
awk '
  /apparmor=DENIED/ { print "TICKET-1 =&gt; MAC (AppArmor) chan mo file -&gt; sua ho so AppArmor hoac chuyen duong dan hop le" }
  /----i/           { print "TICKET-2 =&gt; Thuoc tinh bat bien (chattr +i, errno 1) -&gt; sudo chattr -i /etc/labflow/app.conf" }
  /Read-only/       { print "TICKET-3 =&gt; He thong file gan chi-doc (EROFS 30) -&gt; kiem dmesg I/O error, khong dung chmod" }
  /noexec/          { print "TICKET-4 =&gt; Diem gan /tmp co co noexec -&gt; chuyen script ra khoi /tmp hoac chay qua trinh thong dich" }
' snapshots/incident-tickets.log</code></pre>

<p><strong>2. Bản đã sửa hoàn chỉnh của Nhiệm vụ 6 (<code>scripts/harden-broken.sh</code> — chạy giống hệt nhau trên macOS <code>/bin/bash</code> 3.2 và Ubuntu 26.04 <code>bash</code> 5.3):</strong></p>
<pre><code class="language-bash">#!/bin/bash
# Ban DA SUA cua scripts/harden-broken.sh — Lab Chuong 4
# Chay portable tren ca macOS (/bin/bash 3.2, BSD) lan Ubuntu (bash 5.x)

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" &amp;&amp; pwd)"
LAB_DIR="$(cd "$SCRIPT_DIR/.." &amp;&amp; pwd)"
cd "$LAB_DIR" || exit 1

echo "=== Bat dau siet quyen staging LabFlow v2.1 ==="

# 1. Dat lai sach bang find -type d (755) va -type f (644), roi tra dung 755 cho script va 600 cho .env
find staging/release -type d -exec chmod 755 {} +
find staging/release -type f -exec chmod 644 {} +
chmod 755 staging/release/scripts/deploy.sh
chmod 600 staging/release/.env

# 2. Cap bit x di xuyen cho thu muc cha staging/web/api (truoc do 0644 chan doc health.json)
chmod 755 staging/web/api
chmod 644 staging/web/api/health.json
echo "--- Kiem tra doc staging/web/api/health.json ---"
cat staging/web/api/health.json

# 3. Siet quyen thu muc SSH dung chuan OpenSSH (700 thu muc, 600 khoa rieng &amp; authorized_keys, 644 .pub)
chmod 700 staging/ssh-sim
chmod 600 staging/ssh-sim/id_ed25519 staging/ssh-sim/authorized_keys
chmod 644 staging/ssh-sim/id_ed25519.pub

# 4. Dat 1777 cho staging/scratch (giu bit dinh t VA bat bit x de tao file duoc; KHONG ha ve 777)
echo "--- Kiem tra ghi file tam vao staging/scratch ---"
chmod 1777 staging/scratch
touch staging/scratch/probe.tmp
echo "probe.tmp da duoc tao thanh cong trong staging/scratch"

echo "--- Bang che do hien tai sau khi chay script ---"
bash bin/show-mode.sh &#92;
  staging/release/.env &#92;
  staging/release/package.json &#92;
  staging/release/public/logo.png &#92;
  staging/release/scripts/deploy.sh &#92;
  staging/web/api &#92;
  staging/ssh-sim &#92;
  staging/ssh-sim/id_ed25519 &#92;
  staging/ssh-sim/id_ed25519.pub &#92;
  staging/ssh-sim/authorized_keys &#92;
  staging/scratch

echo "=== Ket thuc siet quyen ==="</code></pre>

<p><strong>Vì sao mỗi quyết định lại quan trọng:</strong></p>
<ul>
<li><code>set -euo pipefail</code> đảm bảo bất kỳ lỗi <code>Permission denied</code> bất ngờ nào sẽ dừng ngay quy trình deploy thay vì âm thầm đẩy bộ quyền hỏng lên staging.</li>
<li>Cặp <code>find staging/release -type d -exec chmod 755 {} +</code> và <code>-type f -exec chmod 644 {} +</code> dọn sạch mọi bit <code>x</code> lạc chỗ trên file dữ liệu và chạy lặp lại bao nhiêu lần cũng ra cùng một kết quả (idempotent), rồi mới mở lại tường minh <code>755</code> cho riêng <code>deploy.sh</code> và <code>600</code> cho <code>.env</code>.</li>
<li>Sửa <code>staging/web/api</code> lên <code>755</code> trả lại bit <code>x</code> đi xuyên qua để <code>health.json</code> đọc được mà không cần mở quyền thừa lên các thư mục khác.</li>
<li>Đặt <code>600</code> cho khoá riêng <code>id_ed25519</code> là <strong>yêu cầu bắt buộc</strong> của máy khách OpenSSH (chỉ cần nhóm hoặc người khác có bất kỳ quyền truy cập nào, <code>ssh</code> sẽ từ chối dùng khoá riêng với cảnh báo <code>UNPROTECTED PRIVATE KEY FILE</code>). Còn đặt <code>700</code> cho <code>staging/ssh-sim</code> (<code>~/.ssh</code>) và <code>600</code> cho <code>authorized_keys</code> là <strong>chuẩn khuyến nghị</strong> — <code>~/.ssh</code> ở <code>755</code> hay <code>authorized_keys</code> ở <code>644</code> không làm máy khách từ chối khoá riêng, nhưng trên máy chủ <code>sshd</code> với <code>StrictModes yes</code> (mặc định) sẽ chặn đăng nhập bằng khoá nếu nhóm hoặc người khác <em>ghi</em> được vào <code>~</code>, <code>~/.ssh</code> hoặc <code>authorized_keys</code> (như <code>664</code> ở ca này).</li>
<li>Đặt <code>1777</code> cho <code>staging/scratch</code> thay chữ <code>T</code> hoa hỏng (<code>1666</code>) bằng bit <code>x</code> chạy được trong khi vẫn giữ chặt bit dính <code>t</code> để các thành viên không xoá nhầm tệp tạm của nhau.</li>
</ul>

<p><strong>3. Output kiểm chứng chạy thật của bản đã sửa kèm 4 phép kiểm độc lập:</strong></p>
<div class="out">=== Bat dau siet quyen staging LabFlow v2.1 ===
--- Kiem tra doc staging/web/api/health.json ---
{"status":"ok","service":"labflow"}
--- Kiem tra ghi file tam vao staging/scratch ---
probe.tmp da duoc tao thanh cong trong staging/scratch
--- Bang che do hien tai sau khi chay script ---
-rw------- 0600 staging/release/.env
-rw-r--r-- 0644 staging/release/package.json
-rw-r--r-- 0644 staging/release/public/logo.png
-rwxr-xr-x 0755 staging/release/scripts/deploy.sh
drwxr-xr-x 0755 staging/web/api
drwx------ 0700 staging/ssh-sim
-rw------- 0600 staging/ssh-sim/id_ed25519
-rw-r--r-- 0644 staging/ssh-sim/id_ed25519.pub
-rw------- 0600 staging/ssh-sim/authorized_keys
drwxrwxrwt 1777 staging/scratch
=== Ket thuc siet quyen ===
--- Kiem chung doc lap 4 tieu chi ---
1. Chi duy nhat scripts/deploy.sh co bit chay trong staging/release:
staging/release/scripts/deploy.sh
2. Che do .env (phai 0600) va staging/web/api (phai 0755):
-rw------- 0600 staging/release/.env
drwxr-xr-x 0755 staging/web/api
3. Kiem tra chay duoc deploy.sh va doc duoc health.json:
Staging deploy script ready
{"status":"ok","service":"labflow"}
4. Che do SSH va scratch (phai giu bit dinh 1777 + probe.tmp ton tai):
drwx------ 0700 staging/ssh-sim
-rw------- 0600 staging/ssh-sim/id_ed25519
-rw------- 0600 staging/ssh-sim/authorized_keys
drwxrwxrwt 1777 staging/scratch
probe.tmp: OK</div>
</details>

<h3>🚀 Thử thách thêm</h3>
<ol>
<li><strong>Viết script cổng kiểm quyền trước khi deploy (<code>scripts/audit-staging.sh</code>):</strong> Nhận một đối số tuỳ chọn là đường dẫn thư mục lab (mặc định là thư mục hiện tại <code>.</code>) và không sửa bất kỳ tệp nào, chỉ kiểm tra 4 bất biến trong <code>&lt;dir&gt;/staging/</code> rồi thoát mã khác 0 nếu vi phạm: (a) <code>staging/release/.env</code> đúng bằng <code>0600</code>, (b) không có file nào ngoài <code>*.sh</code> trong <code>staging/release</code> mang bit chạy (<code>-perm -u+x</code>), (c) <code>staging/ssh-sim</code> là <code>0700</code> và <code>id_ed25519</code> là <code>0600</code>, và (d) <code>staging/scratch</code> kết thúc bằng chữ <code>t</code> thường (vừa dính vừa có <code>x</code>). <strong>KHÔNG chạy lại <code>chuan-bi.sh ~/lab-lnx-4</code></strong> (sẽ xoá mất bài làm của bạn!). Thay vào đó, dựng một bản hỏng riêng bằng <code>bash ~/lab-lnx-4-setup/chuan-bi.sh /tmp/thu/lab</code>, chạy <code>bash /tmp/thu/lab/scripts/harden-broken.sh</code>, rồi cho script kiểm toán kiểm thư mục <code>/tmp/thu/lab</code>. <em>Đạt khi:</em> <code>bash ~/lab-lnx-4/scripts/audit-staging.sh /tmp/thu/lab</code> báo lỗi rõ từng mục vi phạm, còn <code>bash ~/lab-lnx-4/scripts/audit-staging.sh ~/lab-lnx-4</code> thoát <code>0</code> và in <code>AUDIT PASS</code>.</li>
<li><strong>Thử ACL thật trên chính hệ điều hành của bạn (an toàn trong <code>~/lab-lnx-4</code>):</strong> Trên <strong>macOS</strong>, thử ACL kiểu NFSv4 trên một tệp nháp bằng <code>cd ~/lab-lnx-4/t3-special-bits &amp;&amp; touch acl-test.txt &amp;&amp; chmod +a "everyone deny write" acl-test.txt &amp;&amp; ls -le acl-test.txt</code>, rồi gỡ bằng <code>chmod -N acl-test.txt</code>. Trên <strong>Ubuntu/WSL</strong> (đã cài gói <code>acl</code>), chạy <code>cd ~/lab-lnx-4/t3-special-bits &amp;&amp; mkdir -p acl-test &amp;&amp; setfacl -m u:$USER:rwx acl-test &amp;&amp; chmod 750 acl-test &amp;&amp; getfacl -c acl-test</code> và quan sát <code>getfacl -c</code> in ra <code>#effective:r-x</code>. <em>Đạt khi:</em> bạn tận mắt thấy dấu <code>+</code> xuất hiện trong <code>ls -l</code> và hiểu cơ chế tương tác giữa ACL với <code>chmod</code> trên máy mình.</li>
<li><strong>Kiểm toán chỉ-đọc trên chính máy của bạn (không đổi bất cứ thứ gì):</strong> Chạy <code>find /usr/bin -perm -4000 -type f 2&gt;/dev/null | sort</code> (so với danh sách Ubuntu ở Bài 4.3 — để ý chính <code>/usr/bin/sudo</code>!) và kiểm tra <code>ls -ld ~/.ssh</code> nếu bạn đã có khoá SSH. Trên macOS, chạy thêm <code>dscl . -read /Users/"$USER" UniqueID PrimaryGroupID</code> (Bài 4.4) để thấy macOS lưu UID ở Open Directory thay vì <code>/etc/passwd</code>. <em>Đạt khi:</em> bạn giải thích được vì sao từng chương trình hiện ra cần <code>setuid</code> và xác nhận <code>~/.ssh</code> (nếu có) đúng chế độ <code>700</code>.</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p>Khi đi OJT (thực tập) tại FPT Software hoặc phỏng vấn vị trí backend/DevOps fresher, câu hỏi về quyền Linux và cách chẩn đoán "Permission denied" là bài thử nhanh nhất để phân biệt người thật sự hiểu hệ điều hành với người chỉ biết gõ bừa <code>sudo</code> hoặc <code>chmod 777</code>. Hằng ngày trên VPS bạn sẽ gặp nginx (<code>www-data</code>) đọc tệp tĩnh, container Node.js/Docker ghi thư mục tải lên, GitHub Actions CI khởi động lại đúng một dịch vụ systemd qua luật <code>sudoers</code> hẹp, và khoá chặt <code>.env</code> / khoá SSH ở <code>0600</code>.</p>
<p><strong>Ba câu phỏng vấn hay gặp (kèm câu trả lời mẫu ngắn):</strong></p>
<ol>
<li><strong>"Tệp <code>/srv/app/config/db.yml</code> có quyền <code>-rw-r--r--</code> (644), nhưng nginx (<code>www-data</code>) vẫn báo <code>Permission denied</code>. Vì sao, và bạn chẩn đoán rồi sửa thế nào mà không dùng <code>777</code>?"</strong><br><em>Trả lời mẫu:</em> Muốn đọc một tệp thì <em>mọi</em> thư mục cha trên đường dẫn đều phải có bit đi xuyên qua (<code>x</code>). Em sẽ kiểm danh tính worker của nginx (<code>ps -o user,cmd -C nginx</code> / <code>id www-data</code>), chạy <code>namei -l /srv/app/config/db.yml</code> để chỉ ra thư mục cha đang chặn (ví dụ <code>/srv/app</code> là <code>750</code>), dựng lại lỗi bằng <code>sudo -u www-data cat …</code> (không bao giờ thử bằng <code>sudo cat</code>), rồi cấp quyền tối thiểu như <code>chmod o+x /srv/app</code> (<code>751</code>) hoặc dùng một nhóm đọc chung.</li>
<li><strong>"Vì sao một người dùng thường vẫn xoá được một tệp chỉ-đọc <code>444</code> do <code>root</code> sở hữu, và <code>/tmp</code> chặn người dùng xoá tệp của nhau bằng cách nào?"</strong><br><em>Trả lời mẫu:</em> Xoá tệp gọi lời gọi hệ thống <code>unlink()</code>, thao tác sửa bảng tên-tới-inode của <em>thư mục cha</em> — nên nhân kiểm bit <code>w</code> trên thư mục chứ không phải trên tệp. Thư mục <code>/tmp</code> cho cả thế giới ghi (<code>1777</code>, <code>drwxrwxrwt</code>) và dùng <strong>bit dính (sticky bit, <code>1000</code>)</strong>: chỉ chủ tệp, chủ thư mục hoặc <code>root</code> mới được xoá hay đổi tên mục bên trong.</li>
<li><strong>"Bạn vừa thêm mình vào nhóm <code>docker</code> bằng <code>usermod</code>, nhưng sau đó hoặc <code>docker ps</code> vẫn báo <code>permission denied</code>, HOẶC bạn mất luôn quyền <code>sudo</code>. Giải thích cả hai tình huống."</strong><br><em>Trả lời mẫu:</em> Mất <code>sudo</code> xảy ra khi gõ <code>usermod -G docker $USER</code> thiếu cờ <code>-a</code> — nó ghi đè toàn bộ danh sách nhóm phụ thay vì nối thêm (<code>-aG</code>). Còn đã gõ đúng <code>-aG</code> mà vẫn bị <code>permission denied</code> là vì danh sách nhóm được chép vào tiến trình lúc đăng nhập; shell hiện tại giữ bản cũ (<code>id</code> khác <code>id $USER</code>) cho tới khi đăng xuất vào lại hoặc mở shell con bằng <code>newgrp docker</code>.</li>
</ol>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">First-match class (chọn lớp khớp đầu tiên)</span><span class="v">Nhân chỉ kiểm đúng lớp đầu tiên khớp (Chủ → Nhóm → Khác) rồi dừng — quyền không bao giờ cộng dồn.</span></div>
<div class="kv"><span class="k">Traverse bit (bit đi xuyên qua <code>x</code> trên thư mục)</span><span class="v">Quyền bước qua một thư mục để tới tên bên trong; bắt buộc có trên mọi thư mục cha của đường dẫn.</span></div>
<div class="kv"><span class="k">Capital <code>X</code> (chữ <code>X</code> hoa trong <code>chmod</code>)</span><span class="v">Cấp bit chạy chỉ cho thư mục và file vốn đã có sẵn bit chạy — hữu ích TRƯỚC tai nạn <code>-R 755</code>, vô dụng sau đó.</span></div>
<div class="kv"><span class="k"><code>umask</code> (mặt nạ quyền mặc định)</span><span class="v">Mặt nạ xoá bit theo từng tiến trình áp lên <code>666</code> (file) / <code>777</code> (thư mục); được tiến trình con và dịch vụ kế thừa.</span></div>
<div class="kv"><span class="k">Special bits (bit đặc biệt: <code>4</code> setuid / <code>2</code> setgid / <code>1</code> dính)</span><span class="v">Chữ số hệ tám thứ tư hiện thành <code>s/S</code> và <code>t/T</code>; chữ hoa cảnh báo thiếu bit <code>x</code> nền bên dưới.</span></div>
<div class="kv"><span class="k">POSIX ACL &amp; <code>mask</code> (danh sách kiểm soát truy cập &amp; mặt nạ)</span><span class="v">Cấp quyền riêng theo người dùng/nhóm qua <code>setfacl</code>/<code>getfacl</code> (dấu <code>+</code>); chữ số nhóm của <code>chmod</code> đổi trần <code>mask</code>.</span></div>
<div class="kv"><span class="k">Narrow <code>sudoers</code> (luật <code>sudo</code> hẹp qua <code>visudo</code>)</span><span class="v">Luật đặt trong <code>/etc/sudoers.d/</code> (chế độ <code>0440</code>, đường dẫn tuyệt đối, <code>NOPASSWD:</code> có dấu hai chấm), kiểm bằng <code>visudo -c</code> và <code>sudo -n</code>.</span></div>
<div class="kv"><span class="k"><code>EACCES</code> (13) vs mã lỗi 1 vs <code>EROFS</code> (30)</span><span class="v">Ba câu báo lỗi khác bản chất: bit quyền chặn (<code>Permission denied</code>), chủ sở hữu/bất biến/dính (<code>Operation not permitted</code>) và đĩa gắn chỉ-đọc (<code>Read-only file system</code>).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Không bao giờ cộng dồn quyền trong đầu: nhân chọn lớp khớp đầu tiên (Chủ → Nhóm → Khác), kiểm bit <code>x</code> trên từng thư mục dọc đường dẫn, và kiểm bit <code>w</code> của thư mục (không phải của file) khi xoá (<code>unlink</code>).</li>
<li>Không bao giờ chạy <code>chmod -R 755</code> hay <code>chmod -R 777</code> lên cả cây ứng dụng; hãy dùng <code>find -type d</code> / <code>find -type f</code> để đặt lại sạch sẽ, khoá <code>.env</code> và khoá riêng SSH ở <code>0600</code> (<code>~/.ssh</code> ở <code>0700</code>), và nhớ <code>umask</code> xoá bit chứ không trừ số.</li>
<li>Mọi thư mục cả thế giới ghi được phải có bit dính (<code>1777</code>), thư mục dùng chung trên Linux cần bộ ba <code>chgrp</code> + <code>2775</code> + <code>umask 002</code>, coi chữ hoa <code>S/T</code> là báo động cấu hình sai, và luôn rà <code>find / -perm -4000</code> trên máy chủ mới tiếp quản.</li>
<li>Kiểm tra <code>/etc/passwd</code> bảo đảm chỉ có một dòng UID <code>0</code>, luôn dùng <code>usermod -aG</code>, đăng nhập lại sau khi đổi nhóm, và giới hạn quyền CI bằng luật hẹp trong <code>/etc/sudoers.d/</code> đã kiểm qua <code>visudo -c</code> và <code>sudo -n</code>.</li>
<li>Chẩn đoán "Permission denied" theo đúng 6 bước (ai → đường dẫn → thử bằng đúng người dùng đó → nguyên nhân ngoài bit → AppArmor/SELinux → sửa đúng MỘT thứ) — đào sâu tầng nhân hơn nữa ở <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-9-4-quyen">OS for Developers 9.6</a>, <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-9-7-capabilities">9.7</a> và <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-13-3-leo-thang">13.3</a> (cùng <code>umask</code> trong <code>~/.bashrc</code> ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-8-2-file-khoi-dong">Chương 8</a> và <code>UMask=</code> của systemd ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-11-1-systemd-unit">Chương 11</a>).</li>
</ul>

<a class="link-card" href="https://man7.org/linux/man-pages/dir_section_1.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Linux man-pages — Mục 1 (Lệnh người dùng: chmod, chown, id, namei, stat, su)</span><span class="lc-sub">Tài liệu chính thống cho mọi lệnh quyền, chủ sở hữu và đi dọc đường dẫn trong lab, gồm cả quy tắc GNU chmod giữ nguyên setgid trên thư mục.</span></span>
</a>
<a class="link-card" href="https://man7.org/linux/man-pages/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Dự án Linux man-pages — path_resolution(7), inode(7), capabilities(7), passwd(5)</span><span class="lc-sub">Bộ trang man chuẩn về cách nhân kiểm bit x dọc đường dẫn, bảng đầy đủ bit đặc biệt, capability thay thế setuid và cấu trúc tệp tài khoản.</span></span>
</a>
<a class="link-card" href="https://www.gnu.org/software/bash/manual/bash.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐚</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chuẩn GNU Bash — umask, shell con và mã thoát 126</span><span class="lc-sub">Tài liệu chính thức của Bash về lệnh dựng sẵn umask, cô lập shell con khi thử mặt nạ quyền và mã thoát 126 (tìm thấy tệp nhưng không chạy được).</span></span>
</a>
</div>
`,
};
