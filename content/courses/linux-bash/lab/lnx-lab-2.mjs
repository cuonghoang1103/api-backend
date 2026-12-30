/**
 * linux-bash — 🧪 Lab 2 — Releasing, Archiving & Cleaning Up LabFlow Safely / 🧪 Lab 2 — Phát hành, dọn rác và sao lưu LabFlow an toàn
 * BỔ SUNG LAB (30/12/2026): bản nháp soạn 12/2026, sửa tay + chạy thật từng khối trên Ubuntu 26.04 (WSL2, bash 5.3, uutils coreutils 0.10). Sửa tay trực tiếp ở đây.
 */
export default {
  title: "🧪 Lab 2 — Releasing, Archiving & Cleaning Up LabFlow Safely|||🧪 Lab 2 — Phát hành, dọn rác và sao lưu LabFlow an toàn",
  slug: "lnx-lab-2",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Thực hành tổng hợp Chương 2 trong ca phát hành bản v2.1 của LabFlow: sao lưu giữ mtime bằng cp -a, làm chủ glob/extglob/nullglob, truy vấn và dọn cây dự án bằng find + -prune + xargs -0, sửa script phát hành hỏng, tráo symlink nguyên tử và đóng gói tar không bỏ sót .env.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Hands-on Lab · Files, globs, find, links &amp; archives</span>
<h2>Releasing, archiving, and cleaning up LabFlow safely</h2>
<p class="lead">Put every skill from Chapter 2 into one realistic release ticket: back up configs without wiping timestamps, tame shell globs and dotfiles, query and clean a noisy Node.js tree with <code>find -prune</code> and <code>xargs -0</code>, swap releases atomically with symlinks, fix a broken release script with four classic production traps, and unpack tar archives without falling for a tar bomb or losing <code>.env</code>.</p>

<h3>🎬 Scenario</h3>
<p>Continuing from Lab 1 on your SWP391 project <strong>LabFlow</strong> (Express + TypeScript + Prisma + PostgreSQL), Friday morning brings your first staging release ticket for <strong>v2.1</strong>:</p>
<blockquote><p>"Release <code>v2.1</code> arrived as a tarball, and someone also dropped a mysterious <code>incoming-drop.tar.gz</code> into <code>archives/</code>. Before switching traffic over, we need a timestamp-preserving backup of <code>config/</code>, a safe cleanup of old temp files inside <code>workspace/</code> (without scanning <code>node_modules/</code> or choking on filenames with spaces), and an atomic switch of <code>srv-labflow/current</code> to <code>v2.1</code>. A teammate drafted <code>scripts/release-broken.sh</code>, but running it lost <code>.env</code> in the backup, crashed on spaces, printed a terrifying <code>rm -rf /*</code> line, and left <code>current</code> stuck on <code>v2.0</code>. Please audit, run the tasks step by step, and fix the release script."</p></blockquote>
<p>Estimated time: <strong>60–90 minutes</strong>. Everything runs inside an isolated folder <code>~/lab-lnx-2</code>: nothing outside that folder is edited, and no task needs <code>sudo</code> or an extra install.</p>
<p>This lab practises every lesson of Chapter 2: <a href="/courses/linux-bash/learn?lessonSlug=lnx-2-1-tao-chep-chuyen-xoa">2.1 — Safe create, copy, move &amp; delete</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-2-2-glob-ky-tu-dai-dien">2.2 — Globs &amp; shell expansion</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-2-3-find">2.3 — find, -prune &amp; xargs -0</a>, and <a href="/courses/linux-bash/learn?lessonSlug=lnx-2-4-lien-ket-va-nen">2.4 — Links, atomic deploys &amp; tar</a>.</p>

<div class="callout ok"><p><strong>Everyday mental models to hold while working:</strong> (1) <strong>Shell glob expansion</strong> is like a clerk printing a list of 50 sheets and handing them to the shredder (<code>rm</code>) — the shredder never saw the star <code>*</code>, only the final list; running <code>echo</code> first lets you read the list before shredding. (2) <strong>Hard link vs. symlink</strong>: the data (inode) is a storage room; a <em>hard link</em> is a second door opening straight into the same room, whereas a <em>symlink</em> is a hallway sign pointing to a door name (remove the door name and the sign points to thin air). (3) <strong>Atomic deploy</strong>: stock a brand-new shop right beside the old one, verify it, then flip one "Main Entrance" sign in a single instant. (4) <strong>tar vs. compression</strong>: <code>tar</code> packs items into one cardboard box keeping all labels intact; <code>gzip</code>/<code>zstd</code>/<code>xz</code> vacuum-seals the whole box at once.</p></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Task 1</span><span class="lz-t">Safe copy &amp; trash</span><span class="lz-d">Run idempotent <code>mkdir -p</code>, prove <code>cp -a</code> preserves <code>mtime</code>, avoid trailing-slash traps with <code>src/.</code>, stage deletes in <code>.trash/</code>, and guard empty variables.</span></div>
<div class="lz-step"><span class="lz-k">Task 2</span><span class="lz-t">Tame globs &amp; extglob</span><span class="lz-d">Contrast globs with brace expansion, tame empty matches with <code>nullglob</code>, filter dotfiles with <code>extglob</code>, spot glob vs. regex bugs, and remove <code>-rf</code> safely.</span></div>
<div class="lz-step"><span class="lz-k">Task 3</span><span class="lz-t">Query with find</span><span class="lz-d">Prune <code>node_modules</code> and <code>.git</code>, combine <code>-maxdepth</code>/<code>-o</code>/<code>-mtime</code>/<code>-newer</code>, fix spaces via <code>-print0 | xargs -0</code>, compare <code>&#92;;</code> vs. <code>+</code>, and preview with <code>-print</code> before <code>-delete</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 4</span><span class="lz-t">Links &amp; atomic swap</span><span class="lz-d">Inspect hard vs. soft link inodes, find dangling links, remove a dir symlink without <code>/</code>, and swap <code>current</code> atomically between <code>v2.0</code> and <code>v2.1</code>.</span></div>
<div class="lz-step"><span class="lz-k">Task 5</span><span class="lz-t">Fix broken release</span><span class="lz-d">Diagnose and fix all 4 real bugs in <code>scripts/release-broken.sh</code> (two marked <code>TODO</code>, two unmarked) until every check passes cleanly.</span></div>
<div class="lz-step"><span class="lz-k">Task 6</span><span class="lz-t">Master tar &amp; zgrep</span><span class="lz-d">Catch a tar bomb with <code>-t</code>, strip outer folders with <code>--strip-components=1</code>, pack <code>.tar.gz</code> keeping <code>.env</code>, and search <code>.gz</code> logs without unpacking.</span></div>
</div>

<h3>🎯 Goals and done-when</h3>
<p>After completing this lab, you can confidently say:</p>
<ul>
<li>I can copy trees with <code>cp -a src/. dst/</code> so timestamps, dotfiles, and folder depth match across macOS BSD and Ubuntu GNU, and guard destructive commands with <code>&#36;{VAR:?}</code> and a staging trash directory.</li>
<li>I can predict what the shell expands before a command starts, prevent literal-glob loop bugs with <code>nullglob</code>, select inverted patterns with <code>extglob</code>, separate glob from regex, and safely remove dash-prefixed filenames.</li>
<li>I can build safe, fast <code>find</code> queries using <code>-prune</code>, parenthesised <code>-o</code>, <code>-print0 | xargs -0</code>, <code>-exec … {} +</code>, and the <code>-print</code>-before-<code>-delete</code> habit.</li>
<li>I can distinguish hard links from symlinks via <code>stat</code>, locate dangling links, and execute an atomic release switch and rollback without dropping nested symlinks.</li>
<li>I can inspect unknown archives with <code>tar -t</code> before extracting, use <code>--strip-components=1</code> and <code>-C dir .</code> so <code>.env</code> is never lost, and search compressed logs with <code>zgrep</code> / <code>gzip -dc</code>.</li>
</ul>
<div class="callout ok"><p><strong>Overall lab done-when:</strong></p>
<ul>
<li><code>backups/daily/config-a/app.yml</code> preserves <code>2025-09-01 09:00</code> while <code>config-r/app.yml</code> carries today's timestamp, and <code>backups/staging/dst-clean/</code> contains <code>.env.local</code>.</li>
<li><code>danger-box/-rf</code> is gone while <code>danger-box/keep.txt</code> remains intact; <code>workspace/uploads/stale-cache.tmp</code> is deleted while <code>Bien ban kiem thu.tmp</code> survives for Task 5.</li>
<li><code>scripts/release-broken.sh</code> after your fixes reports <code>1</code> match for <code>.env</code> inside <code>staging-backup.tar.gz</code>, lists <code>workspace/uploads/Bien ban kiem thu.tmp</code> cleanly, empties <code>tmp-cache/</code> safely with <code>0</code> files left, and switches <code>srv-labflow/current</code> to <code>releases/v2.1</code>.</li>
<li><code>unpacked/drop-box/</code> safely isolates the tar bomb, <code>unpacked/v2.1-flat/</code> holds <code>bin</code>, <code>config</code>, and <code>version.txt</code> directly, <code>unpacked/restored-ws/</code> includes <code>.env</code> without <code>node_modules</code>, and <code>zgrep -c ERROR</code> prints <code>3</code>.</li>
</ul></div>

<h3>🧰 Setup</h3>
<p><strong>Platform compatibility:</strong> Every expected-output block below was captured from a real run on <strong>Ubuntu 26.04 (WSL2)</strong>: <code>bash</code> 5.3, <code>tar</code> 1.35, a normal account, no <code>sudo</code>. The same blocks also run on Ubuntu 24.04 and on <strong>macOS</strong> (<code>/bin/bash</code> 3.2, BSD tools). Where the two systems need different options, <code>stat</code> (<code>-c</code> vs. <code>-f</code>) and <code>mv</code> (<code>-T</code> vs. <code>-h</code>) are wrapped in <code>case "$(uname -s)"</code>, so you can paste the block unchanged. Timestamps, inode numbers and the folder list under <code>/</code> belong to your own machine and will differ. On macOS the error wording and the order of names can differ too; each task says where. Steps that only exist on Linux are tagged <strong>🐧 Linux only</strong>.</p>
<p>If your macOS terminal opens in <code>zsh</code> (prompt ends with <code>%</code>), type <code>bash</code> first so the <code>shopt</code> commands (<code>nullglob</code>, <code>dotglob</code>, <code>extglob</code>) work as shown.</p>

<p><strong>1. Build the complete starter kit locally.</strong> Copy and run this single block in your terminal — it creates <code>~/lab-lnx-2-setup</code> containing the exact two starter scripts (<code>release-broken.sh</code> and <code>chuan-bi.sh</code>):</p>
<pre><code class="language-bash">mkdir -p ~/lab-lnx-2-setup &amp;&amp; cd ~/lab-lnx-2-setup

cat &gt; release-broken.sh &lt;&lt;'RELEASE_BROKEN_EOF'
#!/bin/bash
# Script phat hanh BI HONG (co y) cho Nhiem vu 5 — Lab Chuong 2
# Chay thu tu thu muc goc cua lab de nhin 4 loi that, roi tu chan doan va sua!

SCRIPT_DIR="$(cd "$(dirname "$0")" &amp;&amp; pwd)"
LAB_DIR="$(cd "$SCRIPT_DIR/.." &amp;&amp; pwd)"
cd "$LAB_DIR" || exit 1

echo "=== Bat dau phat hanh LabFlow v2.1 ==="

# TODO 1: goi sao luu staging-backup.tar.gz dang thieu file an (.env) — vi sao?
mkdir -p backups
(cd workspace &amp;&amp; tar -czf ../backups/staging-backup.tar.gz --exclude=node_modules *)
echo "So dong .env trong ban sao luu:"
tar -tzf backups/staging-backup.tar.gz | grep -c '&#92;.env$' || true

# Khong phai moi loi deu gan nhan TODO — doc ky output loi o hai buoc duoi:
echo "Liet ke cac file .tmp trong workspace:"
find workspace -name "*.tmp" | xargs ls -1

OLD_CACHE=""
echo "Lenh don cache se chay:"
echo rm -rf "$OLD_CACHE"/*

# TODO 2: cap nhat symlink current sang releases/v2.1 nhung current van dung yen o v2.0!
ln -sf releases/v2.1 srv-labflow/current
echo "current hien tro toi: $(readlink srv-labflow/current)"
echo "Ben trong srv-labflow/releases/v2.0:"
ls -1 srv-labflow/releases/v2.0

echo "=== Ket thuc phat hanh ==="
RELEASE_BROKEN_EOF

cat &gt; chuan-bi.sh &lt;&lt;'CHUAN_BI_EOF'
#!/bin/bash
# Dung moi truong thu hanh co lap cho Lab Chuong 2 (macOS bash 3.2 &amp; Ubuntu bash 5)
# Cach dung: bash chuan-bi.sh [thu-muc-dich]
# Mac dinh: tao thu muc ./lab ngay canh script nay (tren may hoc ban co the truyen ~/lab-lnx-2).

set -eu

SCRIPT_DIR="$(cd "$(dirname "$0")" &amp;&amp; pwd)"
LAB_DIR="&#36;{1:-$SCRIPT_DIR/lab}"

# Rao an toan: khong bao gio xoa /, $HOME hay thu muc ngoai ten lab
case "$LAB_DIR" in
  ""|"/"|"$HOME"|"$HOME/")
    echo "Loi an toan: thu muc dich khong hop le: $LAB_DIR" &gt;&amp;2
    exit 1
    ;;
  */lab|*/lab-lnx-2|lab|lab-lnx-2)
    ;;
  *)
    echo "Loi an toan: ten thu muc dich phai ket thuc bang /lab hoac /lab-lnx-2 (nhan: $LAB_DIR)" &gt;&amp;2
    exit 1
    ;;
esac

if [ -d "$LAB_DIR" ]; then
  rm -rf "&#36;{LAB_DIR:?}"
fi

mkdir -p &#92;
  "$LAB_DIR/config" &#92;
  "$LAB_DIR/logs-pool" &#92;
  "$LAB_DIR/danger-box" &#92;
  "$LAB_DIR/workspace/src/api" &#92;
  "$LAB_DIR/workspace/uploads" &#92;
  "$LAB_DIR/workspace/node_modules/fake-pkg" &#92;
  "$LAB_DIR/workspace/.git" &#92;
  "$LAB_DIR/links-lab/trash-demo" &#92;
  "$LAB_DIR/srv-labflow/releases/v2.0" &#92;
  "$LAB_DIR/srv-labflow/releases/v2.1" &#92;
  "$LAB_DIR/archives" &#92;
  "$LAB_DIR/tmp-cache" &#92;
  "$LAB_DIR/scripts"

# 1. config/ cho Nhiem vu 1 (co file an va mtime co dinh nam 2025)
cat &gt; "$LAB_DIR/config/app.yml" &lt;&lt;'EOF'
service: labflow-api
version: 2.0.0
port: 4000
EOF
touch -t 202509010900 "$LAB_DIR/config/app.yml"

cat &gt; "$LAB_DIR/config/.env.local" &lt;&lt;'EOF'
DB_URL=postgres://labflow@127.0.0.1:5432/labflow_dev
EOF
touch -t 202509010900 "$LAB_DIR/config/.env.local"

printf 'old draft 1&#92;n' &gt; "$LAB_DIR/config/draft-1.tmp"
printf 'old draft 2&#92;n' &gt; "$LAB_DIR/config/draft-2.tmp"

# 2. logs-pool/ va danger-box/ cho Nhiem vu 2 (glob, dotfile, extglob, regex, ten bat dau bang '-')
i=1
while [ "$i" -le 20 ]; do
  num=$(printf '%02d' "$i")
  printf '2026-10-%s INFO labflow ok&#92;n' "$num" &gt; "$LAB_DIR/logs-pool/app-$num.log"
  i=$((i + 1))
done
printf '2026-10-21 WARN manual check&#92;n' &gt; "$LAB_DIR/logs-pool/app-A.log"
printf 'item-01 microscope&#92;n' &gt; "$LAB_DIR/logs-pool/catalog.txt"
printf '# LabFlow Logs Pool&#92;n' &gt; "$LAB_DIR/logs-pool/README.md"
printf 'LOG_RETENTION_DAYS=14&#92;n' &gt; "$LAB_DIR/logs-pool/.env"

printf 'do not treat my name as flags!&#92;n' &gt; "$LAB_DIR/danger-box/-rf"
printf 'safe note inside danger-box&#92;n' &gt; "$LAB_DIR/danger-box/keep.txt"

# 3. workspace/ cho Nhiem vu 3 va 5 (find, -prune, -mtime, dau cach, 250 file trong node_modules)
cat &gt; "$LAB_DIR/workspace/.env" &lt;&lt;'EOF'
NODE_ENV=staging
DATABASE_URL=postgres://labflow:secret@127.0.0.1:5432/labflow
EOF
cat &gt; "$LAB_DIR/workspace/package.json" &lt;&lt;'EOF'
{
  "name": "labflow-api",
  "version": "2.1.0"
}
EOF
printf 'export const version = "2.1.0";&#92;n' &gt; "$LAB_DIR/workspace/src/index.ts"
printf 'export function listLabs() { return []; }&#92;n' &gt; "$LAB_DIR/workspace/src/api/labs.ts"
printf 'export function listLoans() { return []; }&#92;n' &gt; "$LAB_DIR/workspace/src/api/loans.ts"
printf 'ref: refs/heads/main&#92;n' &gt; "$LAB_DIR/workspace/.git/HEAD"
printf 'fake git object&#92;n' &gt; "$LAB_DIR/workspace/.git/fake.ts"

# File lon va file ten co dau cach trong uploads/
dd if=/dev/zero of="$LAB_DIR/workspace/uploads/Bao cao lab 2.pdf" bs=1024 count=4 2&gt;/dev/null
printf 'temporary review file&#92;n' &gt; "$LAB_DIR/workspace/uploads/Bien ban kiem thu.tmp"
printf 'old backup chunk&#92;n' &gt; "$LAB_DIR/workspace/uploads/old-export.bak"
printf 'stale cache temp&#92;n' &gt; "$LAB_DIR/workspace/uploads/stale-cache.tmp"
# Dat mtime cu (nam 2025) cho 2 file de luyen -mtime +2 va -newer
touch -t 202510010800 "$LAB_DIR/workspace/uploads/old-export.bak"
touch -t 202510010800 "$LAB_DIR/workspace/uploads/stale-cache.tmp"

# 250 file trong node_modules de chung minh -prune va so sanh -exec &#92;; vs +
i=1
while [ "$i" -le 250 ]; do
  printf 'module.exports = %d;&#92;n' "$i" &gt; "$LAB_DIR/workspace/node_modules/fake-pkg/mod-$i.js"
  i=$((i + 1))
done
printf 'export type FakeType = string;&#92;n' &gt; "$LAB_DIR/workspace/node_modules/fake-pkg/types.ts"

# 4. links-lab/ va srv-labflow/ cho Nhiem vu 4 va 5 (inode, hard link, symlink, deploy nguyen tu)
printf 'LabFlow v2.1: them booking lock va sua loi upload.&#92;n' &gt; "$LAB_DIR/links-lab/release-notes.txt"
printf 'du lieu quan trong KHONG duoc mat&#92;n' &gt; "$LAB_DIR/links-lab/trash-demo/keep.txt"
ln -s trash-demo "$LAB_DIR/links-lab/link-demo"

printf 'LabFlow v2.0.0 (ban cu)&#92;n' &gt; "$LAB_DIR/srv-labflow/releases/v2.0/version.txt"
printf 'LabFlow v2.1.0 (ban moi)&#92;n' &gt; "$LAB_DIR/srv-labflow/releases/v2.1/version.txt"
ln -s releases/v2.0 "$LAB_DIR/srv-labflow/current"

# 5. tmp-cache/ cho buoc don cache an toan trong Nhiem vu 5
printf 'stale-1&#92;n' &gt; "$LAB_DIR/tmp-cache/cache-1.tmp"
printf 'stale-2&#92;n' &gt; "$LAB_DIR/tmp-cache/cache-2.tmp"

# 6. Kho nen mau cho Nhiem vu 6 (1 bom tar, 1 ban phat hanh co thu muc boc ngoai, 1 file log de gzip)
STAGE="$LAB_DIR/.stage-archives"
mkdir -p "$STAGE/bomb" "$STAGE/rel/labflow-v2.1/bin" "$STAGE/rel/labflow-v2.1/config"

printf 'file 1 tu bom tar&#92;n' &gt; "$STAGE/bomb/readme-drop.txt"
printf 'file 2 tu bom tar&#92;n' &gt; "$STAGE/bomb/notes-drop.txt"
printf 'PORT=4001&#92;n' &gt; "$STAGE/bomb/extra.conf"
tar -czf "$LAB_DIR/archives/incoming-drop.tar.gz" -C "$STAGE/bomb" readme-drop.txt notes-drop.txt extra.conf

printf 'LabFlow v2.1.0 (tu ban phat hanh tar)&#92;n' &gt; "$STAGE/rel/labflow-v2.1/version.txt"
printf '#!/bin/sh&#92;necho "labflow v2.1"&#92;n' &gt; "$STAGE/rel/labflow-v2.1/bin/labflow"
printf 'MODE=staging&#92;n' &gt; "$STAGE/rel/labflow-v2.1/config/staging.env"
tar -czf "$LAB_DIR/archives/labflow-v2.1.tar.gz" -C "$STAGE/rel" labflow-v2.1

rm -rf "&#36;{STAGE:?}"

cat &gt; "$LAB_DIR/archives/staging-api.log" &lt;&lt;'EOF'
2026-10-20T01:00:01Z INFO GET /api/v1/labs 200 12ms
2026-10-20T01:00:05Z ERROR Prisma P1001 Can not reach database server
2026-10-20T01:00:08Z INFO GET /api/v1/loans 200 18ms
2026-10-20T01:00:12Z ERROR Redis ECONNREFUSED 127.0.0.1:6379
2026-10-20T01:00:15Z INFO POST /api/v1/bookings 201 25ms
2026-10-20T01:00:19Z ERROR GET /api/v1/gifs 404 Not Found
EOF

# 7. Script phat hanh BI HONG cho Nhiem vu 5
cp "$SCRIPT_DIR/release-broken.sh" "$LAB_DIR/scripts/release-broken.sh"
chmod +x "$LAB_DIR/scripts/release-broken.sh"

echo "Da dung san tap Lab Chuong 2 tai: $LAB_DIR"
CHUAN_BI_EOF</code></pre>

<p><strong>2. Run the setup script to create your isolated workspace <code>~/lab-lnx-2</code>:</strong></p>
<pre><code class="language-bash">cd ~/lab-lnx-2-setup
bash chuan-bi.sh ~/lab-lnx-2
cd ~/lab-lnx-2</code></pre>
<div class="callout warn"><p><strong>Re-running <code>chuan-bi.sh</code> = wipe and start from zero · Follow Tasks 1 → 6 in order:</strong> <code>chuan-bi.sh</code> runs <code>rm -rf "&#36;{LAB_DIR:?}"</code> before rebuilding <code>~/lab-lnx-2</code>, so re-running it erases everything you have done in the lab — only run it again if you intentionally want a clean reset. Also work through <strong>Tasks 1 → 6 in sequence</strong>: Task 5 relies on the workspace state left by Task 3 (which deletes <code>workspace/uploads/stale-cache.tmp</code>) and Task 4 (which rolls <code>srv-labflow/current</code> back to <code>releases/v2.0</code>). Skipping ahead or re-running a destructive task mid-way will make your output differ (for example, <code>stale-cache.tmp</code> will still appear in Task 5, or <code>release-notes.txt</code> will already be missing if Task 4 was run before).</p></div>

<p><strong>3. Check that the tools you need are there.</strong> All of them come with Ubuntu and macOS. You should see one path per tool:</p>
<pre><code class="language-bash">command -v find xargs tar gzip zgrep file</code></pre>

<p><strong>Starting directory tree inside <code>~/lab-lnx-2</code>:</strong></p>
<pre><code class="language-text">lab-lnx-2/
├── archives/
│   ├── incoming-drop.tar.gz       # TAR BOMB — no outer directory! (Task 6)
│   ├── labflow-v2.1.tar.gz        # release tarball wrapped in labflow-v2.1/ (Task 6)
│   └── staging-api.log            # log file for gzip -k and zgrep (Task 6)
├── config/
│   ├── .env.local                 # hidden dotfile, mtime 2025-09-01
│   ├── app.yml                    # mtime 2025-09-01 (Task 1)
│   ├── draft-1.tmp
│   └── draft-2.tmp
├── danger-box/
│   ├── -rf                        # filename starting with '-'! (Task 2)
│   └── keep.txt
├── links-lab/
│   ├── link-demo -&gt; trash-demo    # directory symlink (Task 4)
│   ├── release-notes.txt          # source for hard link &amp; symlink test (Task 4)
│   └── trash-demo/keep.txt
├── logs-pool/
│   ├── .env                       # hidden dotfile (Task 2)
│   ├── README.md
│   ├── app-01.log .. app-20.log   # zero-padded log series
│   ├── app-A.log                  # non-digit suffix
│   └── catalog.txt                # regex trap for grep '.log'!
├── scripts/
│   └── release-broken.sh          # BROKEN release script with 4 bugs (Task 5)
├── srv-labflow/
│   ├── current -&gt; releases/v2.0   # relative symlink for atomic swap (Tasks 4 &amp; 5)
│   └── releases/ (v2.0/, v2.1/)
├── tmp-cache/                     # stale cache files for safe cleanup (Task 5)
└── workspace/
    ├── .env                       # hidden dotfile that tar * misses!
    ├── .git/ (HEAD, fake.ts)      # must be pruned by find (Task 3)
    ├── node_modules/fake-pkg/     # 250 .js files + types.ts (-prune &amp; -exec +)
    ├── package.json
    ├── src/ (index.ts, api/labs.ts, api/loans.ts)
    └── uploads/
        ├── Bao cao lab 2.pdf      # 4 KiB, spaces in name
        ├── Bien ban kiem thu.tmp  # recent, spaces in name (breaks find | xargs!)
        ├── old-export.bak         # mtime Oct 2025 (-mtime +2)
        └── stale-cache.tmp        # mtime Oct 2025 (-mtime +2)</code></pre>

<h3>🛠 Tasks</h3>

<h4>Task 1 — Safe backups, trailing-slash traps, and a staging trash guard</h4>
<p><strong>Why this step matters:</strong> Overwriting a config silently, losing original modification timestamps on a backup, or expanding an empty variable inside <code>rm -rf "$DIR"/*</code> are the top causes of real data loss (<a href="/courses/linux-bash/learn?lessonSlug=lnx-2-1-tao-chep-chuyen-xoa">Lesson 2.1</a>). Notice that <code>cp -r src/ dst/</code> behaves <em>differently</em> on macOS BSD (copies contents) vs. Ubuntu GNU (still nests <code>dst/src</code>), so you need the one portable habit <code>cp -a src/. dst/</code> that works identically everywhere.</p>
<p><strong>What to do:</strong></p>
<ol>
<li>Create <code>backups/daily</code> and <code>backups/staging</code> in one command using <code>mkdir -p</code> and brace expansion, then run the exact same command a second time to verify it is <em>idempotent</em> (exit status <code>0</code>).</li>
<li>Back up <code>config/</code> twice — once with <code>cp -r</code> (<code>backups/daily/config-r</code>) and once with <code>cp -a</code> (<code>backups/daily/config-a</code>) — and compare the <code>mtime</code> of <code>app.yml</code> across all three copies using <code>stat</code> (wrapped in <code>case "$(uname -s)"</code> so it runs identically on Ubuntu and macOS).</li>
<li>Reproduce <em>both</em> copy traps: first run <code>cp -r config backups/staging/dst-demo</code> <strong>twice</strong> so <code>config/</code> nests inside <code>dst-demo/</code>; next create <code>backups/staging/dst-slash</code> and run <code>cp -r config/ backups/staging/dst-slash/</code> with a trailing slash on the source (on macOS BSD it copies the inner files directly; on Ubuntu GNU it <em>still</em> creates <code>dst-slash/config/</code>!). Finally create <code>backups/staging/dst-clean</code> and copy the contents of <code>config/</code> (including hidden <code>.env.local</code>) portably with <code>cp -a config/. backups/staging/dst-clean/</code>.</li>
<li>Preview temporary files with <code>ls -1 config/*.tmp</code>, then move them into a local holding zone <code>.trash/</code> instead of running <code>rm</code> right away.</li>
<li>Prove that <code>&#36;{CLEAN_DIR:?chua dat CLEAN_DIR}</code> and <code>set -u</code> abort <em>before</em> <code>rm</code> runs when a variable is empty or unset (remember: <code>rm --preserve-root</code> blocks <code>/</code>, NOT <code>/*</code>!).</li>
</ol>
<pre><code class="language-bash">cd ~/lab-lnx-2

# 1. mkdir -p + brace expansion, and prove idempotence by running twice
echo "--- 1. mkdir -p + ngoac nhon va tinh idempotent ---"
mkdir -p backups/{daily,staging}
mkdir -p backups/{daily,staging}
echo "exit=$?"
ls -1 backups

# 2. Compare mtime preserved by cp -a vs. stamped "now" by cp -r
echo "--- 2. So sanh mtime giua cp -r va cp -a ---"
cp -r config backups/daily/config-r
cp -a config backups/daily/config-a
case "$(uname -s)" in
  Darwin) stat -f "%Sm  %N" -t "%Y-%m-%d %H:%M" config/app.yml backups/daily/config-r/app.yml backups/daily/config-a/app.yml ;;
  *)      stat --printf="%y  %n&#92;n" config/app.yml backups/daily/config-r/app.yml backups/daily/config-a/app.yml ;;
esac

# 3. Destination-exists trap, trailing-slash trap (BSD vs. GNU), and portable config/.
echo "--- 3. Bay dau gach cheo cuoi &amp; cach chep noi dung portable ---"
cp -r config backups/staging/dst-demo
cp -r config backups/staging/dst-demo     # 2nd run: dst-demo exists -&gt; config nests inside!
echo "Lan 2 (dst-demo da co san -&gt; config chui vao ben trong):"
ls -1 backups/staging/dst-demo

mkdir -p backups/staging/dst-slash
cp -r config/ backups/staging/dst-slash/  # trailing slash: contents on macOS BSD, config/ on Ubuntu GNU!
echo "Chep bang config/ (macOS BSD chep noi dung; Ubuntu GNU van tao config/ ben trong):"
ls -A backups/staging/dst-slash | sort

mkdir -p backups/staging/dst-clean
cp -a config/. backups/staging/dst-clean/ # portable on BOTH macOS BSD and Ubuntu GNU
echo "Chep bang config/. (giu ca .env.local, giong nhau tren BSD va GNU):"
ls -A backups/staging/dst-clean | sort

# 4. Safe staging trash instead of rm
echo "--- 4. Khu tam giu (.trash) va chot bien rong ---"
ls -1 config/*.tmp
mkdir -p .trash
mv config/*.tmp .trash/
echo "Con lai trong config/:"
ls -A config | sort
echo "Trong .trash/:"
ls -1 .trash | sort

# 5. Prove empty-variable guards stop rm -rf /* before rm ever starts
echo "--- 5. Chung minh chot bien rong chan rm -rf /* ---"
bash -c 'CLEAN_DIR=""; echo rm -rf "&#36;{CLEAN_DIR:?chua dat CLEAN_DIR}"/*'
bash -c 'set -u; echo rm -rf "$UNSET_DIR"/*'</code></pre>
<p><strong>Expected output</strong> (real run on Ubuntu 26.04; lines such as <code>--- n. … ---</code> are printed by the <code>echo</code> commands in the block, so you will not see them if you type the commands one by one. On macOS: times show only hours and minutes, <code>dst-slash</code> lists the four inner files instead of <code>config</code>, and the last two messages have no <code>line 1:</code>):</p>
<div class="out">--- 1. mkdir -p + ngoac nhon va tinh idempotent ---
exit=0
daily
staging
--- 2. So sanh mtime giua cp -r va cp -a ---
2025-09-01 09:00:00.000000000 +0700  config/app.yml
2026-12-30 13:39:11.120587740 +0700  backups/daily/config-r/app.yml
2025-09-01 09:00:00.000000000 +0700  backups/daily/config-a/app.yml
--- 3. Bay dau gach cheo cuoi &amp; cach chep noi dung portable ---
Lan 2 (dst-demo da co san -&gt; config chui vao ben trong):
app.yml
config
draft-1.tmp
draft-2.tmp
Chep bang config/ (macOS BSD chep noi dung; Ubuntu GNU van tao config/ ben trong):
config
Chep bang config/. (giu ca .env.local, giong nhau tren BSD va GNU):
.env.local
app.yml
draft-1.tmp
draft-2.tmp
--- 4. Khu tam giu (.trash) va chot bien rong ---
config/draft-1.tmp
config/draft-2.tmp
Con lai trong config/:
.env.local
app.yml
Trong .trash/:
draft-1.tmp
draft-2.tmp
--- 5. Chung minh chot bien rong chan rm -rf /* ---
bash: line 1: CLEAN_DIR: chua dat CLEAN_DIR
bash: line 1: UNSET_DIR: unbound variable</div>
<p><strong><code>mv -n</code> does not behave the same everywhere:</strong> when the target already exists, Ubuntu 26.04 and macOS skip the move silently and return <code>0</code>, while Ubuntu 24.04 (GNU coreutils 9.4) prints <code>not replacing …</code> and returns <code>1</code>, which stops a script running under <code>set -e</code>. So never rely on the exit code of <code>mv -n</code>; test with <code>[ -e target ]</code> first. Ubuntu also has <code>cp --backup=numbered</code>, the optional <code>trash-cli</code> package (<code>trash-put</code>/<code>trash-restore</code>), and <code>tail -F</code> to follow a log across rotation.</p>
<p><strong>Done when:</strong> <code>mkdir -p</code> returns <code>exit=0</code> on its second run; <code>config-a/app.yml</code> keeps <code>2025-09-01 09:00</code> while <code>config-r/app.yml</code> shows today's time; you observed how <code>cp -r config/ backups/staging/dst-slash/</code> diverges between BSD (inner files) and GNU (<code>config/</code>) whereas <code>backups/staging/dst-clean/</code> reliably contains <code>.env.local</code> and all inner files on both OSes; <code>config/</code> has no <code>.tmp</code> files left while <code>.trash/</code> holds both drafts; and both guard subshells stop with an error instead of printing <code>rm -rf /*</code>.</p>

<h4>Task 2 — Taming globs: shell expansion, brace vs. glob, <code>nullglob</code>, dotfiles, <code>extglob</code>, quoting, and dash-prefixed names</h4>
<p><strong>Why this step matters:</strong> Commands like <code>rm</code> never see <code>*</code> — the shell expands globs <em>first</em> (<a href="/courses/linux-bash/learn?lessonSlug=lnx-2-2-glob-ky-tu-dai-dien">Lesson 2.2</a>). Misunderstanding empty globs breaks <code>for</code> loops, forgetting how dotfiles behave hides <code>.env</code>, confusing glob with regex matches the wrong filenames, forgetting quotes around <code>find -name *.ts</code> breaks commands whenever the current directory has multiple matches, and a filename named <code>-rf</code> turns <code>rm *</code> into recursive deletion.</p>
<p><strong>What to do:</strong></p>
<ol>
<li>Inside <code>logs-pool/</code>, use <code>echo</code> to preview <code>app-0?.log</code>, <code>app-0[1-5].log</code>, <code>app-[!0-9]*.log</code>, and the POSIX class <code>app-[[:digit:]][[:digit:]].log</code> (count matches with <code>wc -w | tr -d ' '</code>). Then run <code>echo preview-{01..03}.tmp</code> to prove brace expansion generates text even though zero <code>.tmp</code> files exist on disk. <em>Bash version note:</em> macOS <code>/bin/bash</code> 3.2 prints <code>preview-1.tmp preview-2.tmp preview-3.tmp</code> (no zero-padding), while Ubuntu bash 5.2 pads <code>preview-01.tmp preview-02.tmp preview-03.tmp</code>.</li>
<li>Run a <code>for f in *.csv</code> loop with default bash settings to watch the literal string <code>*.csv</code> enter the loop, then enable <code>shopt -s nullglob</code> so the loop cleanly runs <strong>0 iterations</strong> (remember <code>shopt -s failglob</code> errors immediately when interactive, and <code>zsh</code> errors by default with <code>no matches found</code>).</li>
<li>Compare <code>echo *</code> (skips <code>.env</code>) against <code>echo .[!.]*</code> (safe on both bash 3.2, where <code>.*</code> still matches <code>.</code> and <code>..</code>, and bash 5.2, where <code>globskipdots</code> is on by default). Then turn on <code>shopt -s extglob</code> on its <strong>own preceding line</strong> and run <code>echo !(*.log)</code> both before and after <code>shopt -s dotglob</code>. (Remember: <code>globstar</code> <code>**</code> exists on Ubuntu bash 5.2 and zsh, not on macOS <code>/bin/bash</code> 3.2 — use <code>find</code> for portable recursion.)</li>
<li>Contrast glob and regex directly: run <code>ls -1 | grep '.log'</code> (watch <code>catalog.txt</code> falsely match because <code>.</code> is any character and regex is unanchored!) vs. <code>ls -1 | grep -E '&#92;.log$'</code>.</li>
<li>Practice <strong>blocking expansion with quotes</strong>: still inside <code>logs-pool/</code>, compare <code>echo "*.log"</code> (prints literal <code>*.log</code>) vs. unquoted <code>echo *.log | wc -w | tr -d ' '</code> (expands to 21 filenames). Then move into <code>workspace/src/api/</code> (which holds <em>two</em> <code>.ts</code> files: <code>labs.ts</code> and <code>loans.ts</code>) and run unquoted <code>find . -name *.ts</code> to see the shell expand it into an invalid <code>find</code> command, followed by quoted <code>find . -name "*.ts" | sort</code>.</li>
<li>Move into <code>danger-box/</code> and safely remove <code>-rf</code> using <code>rm -- -rf</code> (or <code>rm ./-rf</code>) so <code>keep.txt</code> stays untouched.</li>
</ol>
<pre><code class="language-bash">cd ~/lab-lnx-2/logs-pool

# 1. Wildcards (?, [...], [!0-9], POSIX class) vs. brace expansion
echo "--- 1. Shell khai trien glob vs ngoac nhon ---"
echo app-0?.log
echo app-0[1-5].log
echo app-[!0-9]*.log
echo app-[[:digit:]][[:digit:]].log | wc -w | tr -d ' '
echo preview-{01..03}.tmp

# 2. Unmatched glob: bash default vs. nullglob
echo "--- 2. Glob khong khop: mac dinh vs nullglob ---"
for f in *.csv; do echo "mac-dinh: $f"; done

shopt -s nullglob
for f in *.csv; do echo "nullglob: $f"; done
echo "vong lap nullglob ket thuc (0 luot)"
shopt -u nullglob

# 3. Hidden dotfiles and extglob !(*.log) — shopt MUST be on an earlier line!
echo "--- 3. File an (dotfile) va extglob !(*.log) ---"
echo "Chi * (khong thay .env):"
echo *
echo "Chi .[!.]* (bo qua . va .. tren ca bash 3.2 lan 5.2):"
echo .[!.]*

shopt -s extglob
echo "extglob !(*.log) — chua bat dotglob:"
echo !(*.log)
shopt -s dotglob
echo "extglob !(*.log) — da bat dotglob:"
echo !(*.log)
shopt -u dotglob extglob

# 4. Glob vs. Regex: unanchored '.' in grep matches catalog.txt!
echo "--- 4. Glob vs Regex (grep) ---"
echo "grep '.log' (khop nham catalog.txt):"
ls -1 | grep '.log' | tail -n 3
echo "grep -E '&#92;.log$' (neo cuoi, dung):"
ls -1 | grep -E '&#92;.log$' | tail -n 3

# 5. Blocking shell expansion with quotes: echo "*.log" vs. *.log and find -name *.ts
echo "--- 5. Chan khai trien bang dau nhay: echo va find -name ---"
echo "Co nhay (shell khong khai trien):"
echo "*.log"
echo "Khong nhay (shell khai trien thanh 21 file .log):"
echo *.log | wc -w | tr -d ' '

cd ~/lab-lnx-2/workspace/src/api
echo "find . -name *.ts thieu nhay (vo khi cwd co nhieu file .ts):"
find . -name *.ts
echo 'find . -name "*.ts" co nhay (dung):'
find . -name "*.ts" | sort

# 6. Safely remove a filename starting with '-' inside danger-box/
echo "--- 6. Ten file bat dau bang '-' trong danger-box/ ---"
cd ~/lab-lnx-2/danger-box
ls -1
rm -- -rf
echo "Sau khi xoa bang rm -- -rf:"
ls -1</code></pre>
<p><strong>Expected output</strong> (real run on Ubuntu 26.04 with <code>LANG=C.UTF-8</code>, where uppercase <code>README.md</code> sorts first; with <code>en_US.UTF-8</code> or on macOS it may come last. On macOS, bash 3.2 prints <code>preview-1.tmp preview-2.tmp preview-3.tmp</code>, and <code>find</code> says <code>find: loans.ts: unknown primary or operator</code>):</p>
<div class="out">--- 1. Shell khai trien glob vs ngoac nhon ---
app-01.log app-02.log app-03.log app-04.log app-05.log app-06.log app-07.log app-08.log app-09.log
app-01.log app-02.log app-03.log app-04.log app-05.log
app-A.log
20
preview-01.tmp preview-02.tmp preview-03.tmp
--- 2. Glob khong khop: mac dinh vs nullglob ---
mac-dinh: *.csv
vong lap nullglob ket thuc (0 luot)
--- 3. File an (dotfile) va extglob !(*.log) ---
Chi * (khong thay .env):
README.md app-01.log app-02.log app-03.log app-04.log app-05.log app-06.log app-07.log app-08.log app-09.log app-10.log app-11.log app-12.log app-13.log app-14.log app-15.log app-16.log app-17.log app-18.log app-19.log app-20.log app-A.log catalog.txt
Chi .[!.]* (bo qua . va .. tren ca bash 3.2 lan 5.2):
.env
extglob !(*.log) — chua bat dotglob:
README.md catalog.txt
extglob !(*.log) — da bat dotglob:
.env README.md catalog.txt
--- 4. Glob vs Regex (grep) ---
grep '.log' (khop nham catalog.txt):
app-20.log
app-A.log
catalog.txt
grep -E '&#92;.log$' (neo cuoi, dung):
app-19.log
app-20.log
app-A.log
--- 5. Chan khai trien bang dau nhay: echo va find -name ---
Co nhay (shell khong khai trien):
*.log
Khong nhay (shell khai trien thanh 21 file .log):
21
find . -name *.ts thieu nhay (vo khi cwd co nhieu file .ts):
find: paths must precede expression: &#96;loans.ts'
find: possible unquoted pattern after predicate &#96;-name'?
find . -name "*.ts" co nhay (dung):
./labs.ts
./loans.ts
--- 6. Ten file bat dau bang '-' trong danger-box/ ---
-rf
keep.txt
Sau khi xoa bang rm -- -rf:
keep.txt</div>
<p><strong>Done when:</strong> <code>app-[[:digit:]][[:digit:]].log</code> counts <code>20</code> files; <code>nullglob</code> runs <code>0</code> loop iterations; <code>extglob</code> prints <code>catalog.txt</code> and <code>README.md</code> without <code>dotglob</code> and adds <code>.env</code> with <code>dotglob</code>; <code>grep -E '&#92;.log$'</code> excludes <code>catalog.txt</code>; <code>echo "*.log"</code> prints literal <code>*.log</code> vs. <code>21</code> unquoted, and <code>find . -name "*.ts"</code> returns <code>./labs.ts</code> and <code>./loans.ts</code> after the unquoted version fails; and <code>danger-box/</code> contains only <code>keep.txt</code>.</p>

<h4>Task 3 — Querying and cleaning <code>workspace/</code> with <code>find</code>: <code>-prune</code>, <code>-maxdepth</code>, <code>-mtime</code>/<code>-newer</code>, <code>xargs -0</code>, and <code>-exec +</code></h4>
<p><strong>Why this step matters:</strong> Glob only sees one directory; <code>find</code> is a full query engine evaluated left-to-right with short-circuiting (<a href="/courses/linux-bash/learn?lessonSlug=lnx-2-3-find">Lesson 2.3</a>). Pruning <code>node_modules</code> can speed searches by over 10× (Lesson 2.3 measured 4.1 s → 0.3 s on 62,000 files), batching with <code>+</code> instead of <code>&#92;;</code> can be ~100× faster (Lesson 2.3 measured 3 s → 0.03 s on 5,000 files), and <code>-print0 | xargs -0</code> is the only unambiguous separator when filenames contain spaces.</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Starting path (always explicit)</div><div class="lz-nsub">Write <code>find workspace …</code> or <code>find . …</code> — GNU defaults to <code>.</code>, but macOS BSD <code>find</code> rejects a missing path.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Positional options first</div><div class="lz-nsub">Put <code>-maxdepth 2</code> <em>before</em> tests; placing it later triggers a warning in GNU find and misleads readers.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tests &amp; logic (short-circuit left → right)</div><div class="lz-nsub">Implicit AND; wrap OR in escaped parentheses <code>&#92;( … -o … &#92;)</code>; always quote <code>-name "*.ts"</code>; prune noisy trees with <code>-prune -o</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Action at the very end</div><div class="lz-nsub"><code>-prune</code>/<code>-delete</code>/<code>-exec</code> disable the implicit <code>-print</code>. Always preview with <code>-print</code> before replacing with <code>-delete</code>!</div></div></div>
</div>

<p><strong>What to do:</strong></p>
<ol>
<li>Find every TypeScript source file in <code>workspace/</code> while pruning <code>node_modules</code> and <code>.git</code> completely (remember <code>-print</code> at the end, or pruned paths will leak into the output!).</li>
<li>Practice <code>-maxdepth 2</code> placed <em>before</em> tests with parenthesised <code>-o</code> (find <code>package.json</code> and <code>.env</code>), filter by size (<code>-size +1k</code>), find old files with <code>-mtime +2</code> (whole 24-hour periods), and build a portable cutoff timestamp with <code>touch -t 202601010000 .moc-2026</code> + <code>-newer</code> (then remove <code>.moc-2026</code>).</li>
<li>Reproduce the classic space-splitting failure with <code>find workspace/uploads -type f -name "*.tmp" | xargs ls -1</code>, then fix it cleanly with <code>-print0 | xargs -0</code>.</li>
<li>Prove why <code>-exec … {} +</code> crushes <code>-exec … {} &#92;;</code> on the 250 files in <code>workspace/node_modules</code>: count how many <code>sh</code> processes spawn with <code>&#92;;</code> (250) versus how many filenames a single <code>sh</code> process receives with <code>+</code> (250 in 1 process).</li>
<li>Follow the golden cleanup rule: preview stale <code>.tmp</code> files older than 2 days using <code>-print</code>, verify only <code>stale-cache.tmp</code> is listed (leaving <code>Bien ban kiem thu.tmp</code> intact!), then replace <code>-print</code> with <code>-delete</code> at the very end.</li>
</ol>
<pre><code class="language-bash">cd ~/lab-lnx-2

# 1. Find .ts files while pruning node_modules and .git (note -print at the end!)
echo "--- 1. Tim file .ts bang -prune (bo qua node_modules va .git) ---"
find workspace &#92;( -name node_modules -o -name .git &#92;) -prune -o -type f -name "*.ts" -print | sort

# 2. -maxdepth BEFORE tests, parenthesised -o, -size, -mtime +2, and -newer
echo "--- 2. -maxdepth truoc phep thu, ghep -o co ngoac, -size va -mtime +2 ---"
find workspace -maxdepth 2 -type f &#92;( -name "*.json" -o -name ".env" &#92;) | sort
echo "File lon hon 1 KiB trong uploads/:"
find workspace/uploads -type f -size +1k | sort
echo "File cu hon 2 ngay (-mtime +2) trong uploads/:"
find workspace/uploads -type f -mtime +2 | sort

# Portable cutoff timestamp (works on both macOS BSD and Ubuntu GNU):
echo "Dung moc thoi gian voi -newer (touch -t portable):"
touch -t 202601010000 .moc-2026
find workspace/uploads -type f -newer .moc-2026 | sort
rm -f .moc-2026

# 3. Spaces in filenames: broken find | xargs vs. safe -print0 | xargs -0
echo "--- 3. Ten file co dau cach: find | xargs (vo) vs -print0 | xargs -0 (dung) ---"
echo "Cach VO (thieu -print0/-0):"
find workspace/uploads -type f -name "*.tmp" | xargs ls -1
echo "Cach DUNG (-print0 | xargs -0):"
find workspace/uploads -type f -name "*.tmp" -print0 | xargs -0 ls -1 | sort
# Note: on Ubuntu/WSL (GNU xargs), add -r (xargs -0 -r ...) so empty input runs nothing.

# 4. Count processes spawned: -exec &#92;; (250 processes) vs. -exec + (1 process)
echo "--- 4. So so lan khoi chay tien trinh: -exec &#92;; vs -exec + (250 file trong node_modules) ---"
count_semi=$(find workspace/node_modules -type f -name "*.js" -exec sh -c 'echo $#' _ {} &#92;; | wc -l | tr -d ' ')
count_plus=$(find workspace/node_modules -type f -name "*.js" -exec sh -c 'echo $#' _ {} +)
echo "So tien trinh voi &#92;;: $count_semi (moi tien trinh 1 file)"
echo "So file trong 1 tien trinh voi +: $count_plus"

# 5. Golden rule: -print FIRST, verify, THEN replace with -delete at the END
echo "--- 5. Thoi quen vang: -print truoc, roi moi -delete o cuoi ---"
echo "Danh sach .tmp cu hon 2 ngay (xem truoc bang -print):"
find workspace/uploads -type f -name "*.tmp" -mtime +2 -print
find workspace/uploads -type f -name "*.tmp" -mtime +2 -delete
echo "Con lai trong workspace/uploads/ sau khi xoa:"
ls -1 workspace/uploads | sort</code></pre>
<p><strong>Expected output</strong> (real run on Ubuntu 26.04; <code>find</code> does not promise any order unless you add <code>| sort</code>. On macOS the four error lines read <code>ls: ban: No such file or directory</code>):</p>
<div class="out">--- 1. Tim file .ts bang -prune (bo qua node_modules va .git) ---
workspace/src/api/labs.ts
workspace/src/api/loans.ts
workspace/src/index.ts
--- 2. -maxdepth truoc phep thu, ghep -o co ngoac, -size va -mtime +2 ---
workspace/.env
workspace/package.json
File lon hon 1 KiB trong uploads/:
workspace/uploads/Bao cao lab 2.pdf
File cu hon 2 ngay (-mtime +2) trong uploads/:
workspace/uploads/old-export.bak
workspace/uploads/stale-cache.tmp
Dung moc thoi gian voi -newer (touch -t portable):
workspace/uploads/Bao cao lab 2.pdf
workspace/uploads/Bien ban kiem thu.tmp
--- 3. Ten file co dau cach: find | xargs (vo) vs -print0 | xargs -0 (dung) ---
Cach VO (thieu -print0/-0):
ls: cannot access 'workspace/uploads/Bien': No such file or directory
ls: cannot access 'ban': No such file or directory
ls: cannot access 'kiem': No such file or directory
ls: cannot access 'thu.tmp': No such file or directory
workspace/uploads/stale-cache.tmp
Cach DUNG (-print0 | xargs -0):
workspace/uploads/Bien ban kiem thu.tmp
workspace/uploads/stale-cache.tmp
--- 4. So so lan khoi chay tien trinh: -exec &#92;; vs -exec + (250 file trong node_modules) ---
So tien trinh voi &#92;;: 250 (moi tien trinh 1 file)
So file trong 1 tien trinh voi +: 250
--- 5. Thoi quen vang: -print truoc, roi moi -delete o cuoi ---
Danh sach .tmp cu hon 2 ngay (xem truoc bang -print):
workspace/uploads/stale-cache.tmp
Con lai trong workspace/uploads/ sau khi xoa:
Bao cao lab 2.pdf
Bien ban kiem thu.tmp
old-export.bak</div>
<p><strong>Done when:</strong> <code>-prune</code> lists only the 3 files under <code>workspace/src/</code> (zero files from <code>node_modules/</code> or <code>.git/</code>); <code>-print0 | xargs -0</code> lists <code>workspace/uploads/Bien ban kiem thu.tmp</code> as one unbroken line; <code>&#92;;</code> spawns <code>250</code> processes while <code>+</code> passes all <code>250</code> paths to <code>1</code> process; and <code>workspace/uploads/</code> still keeps <code>Bao cao lab 2.pdf</code>, <code>Bien ban kiem thu.tmp</code>, and <code>old-export.bak</code> while <code>stale-cache.tmp</code> is gone.</p>

<h4>Task 4 — Hard links, symlinks, dangling links, and atomic <code>releases/current</code> deploys</h4>
<p><strong>Why this step matters:</strong> Understanding that a filename is only a directory entry pointing to an inode explains hard links, dangling symlinks, instant <code>mv</code>, and zero-downtime atomic deployments (<a href="/courses/linux-bash/learn?lessonSlug=lnx-2-4-lien-ket-va-nen">Lesson 2.4</a>). One misplaced trailing slash (<code>rm -r link/</code>) or one missing <code>-n</code> flag (<code>ln -sf</code>) causes real production outages.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Directory entry</span><span class="lz-v">Maps a human name to an inode number: <code>release-notes.txt</code> and <code>release-notes.hard</code> both point to the <em>same</em> inode (link count = 2).</span></div>
<div class="lz-layer"><span class="lz-k">Symlink (type l)</span><span class="lz-v">Its own tiny inode whose content is a path string (<code>release-notes.txt</code>, 17 bytes). If the target disappears, it becomes a <em>dangling link</em>.</span></div>
<div class="lz-layer"><span class="lz-k">Inode</span><span class="lz-v">Holds metadata (size, permissions, timestamps, link count) and pointers to data blocks — stores NO filename.</span></div>
<div class="lz-layer"><span class="lz-k">Atomic swap</span><span class="lz-v"><code>ln -sfn releases/v2.1 current.new</code> + <code>mv -T</code> (GNU) / <code>mv -h</code> (BSD) calls one atomic <code>rename()</code>: readers see either <code>v2.0</code> or <code>v2.1</code>, never a missing path.</span></div>
</div>

<p><strong>What to do:</strong></p>
<ol>
<li>Inside <code>links-lab/</code>, create a hard link (<code>ln release-notes.txt release-notes.hard</code>) and a symlink (<code>ln -s release-notes.txt release-notes.sym</code>). Inspect them with <code>stat</code>: verify the hard link shares the exact inode with <code>links=2</code>, while the symlink has its own inode and size <code>17</code> (the exact length of <code>release-notes.txt</code>).</li>
<li>Try creating a hard link to the directory <code>trash-demo</code> and observe the kernel rejecting it.</li>
<li>Delete <code>release-notes.txt</code> with <code>rm</code>. Prove <code>cat release-notes.hard</code> still reads the data while <code>cat release-notes.sym</code> fails, then catch the dangling link portably using <code>find -L . -maxdepth 1 -type l</code> (on Ubuntu GNU, <code>find . -xtype l</code> also works).</li>
<li>Remove the directory symlink <code>link-demo</code> <strong>without</strong> a trailing slash (<code>rm link-demo</code>) and confirm <code>trash-demo/keep.txt</code> is untouched. (Never run <code>rm -r link-demo/</code> with a trailing slash — Tab completion loves adding that slash, and <code>rm -r</code> would wipe the real target directory!)</li>
<li>In <code>~/lab-lnx-2</code>, swap <code>srv-labflow/current</code> atomically from <code>releases/v2.0</code> to <code>releases/v2.1</code> using <code>ln -sfn</code> + <code>mv -h</code> (macOS BSD) or <code>mv -T</code> (Ubuntu GNU). Verify with <code>readlink</code> and <code>cat</code>, then <strong>roll back atomically to <code>releases/v2.0</code></strong> so <code>srv-labflow/</code> is reset for Task 5.</li>
</ol>
<pre><code class="language-bash">cd ~/lab-lnx-2/links-lab

# 1. Create a hard link and a symlink, then compare inodes and link counts
echo "--- 1. Tao hard link va symlink, soi inode + so lien ket ---"
ln release-notes.txt release-notes.hard
ln -s release-notes.txt release-notes.sym
case "$(uname -s)" in
  Darwin) stat -f "inode=%i  links=%l  size=%z  name=%N%SY" release-notes.txt release-notes.hard release-notes.sym ;;
  *)      stat -c "inode=%i  links=%h  size=%s  name=%N" release-notes.txt release-notes.hard release-notes.sym ;;
esac

# 2. Prove the kernel forbids hard links to directories
echo "--- 2. Thu tao hard link toi thu muc (kernel tu choi) ---"
ln trash-demo trash-hard

# 3. Delete the original name: hard link survives, symlink becomes dangling
echo "--- 3. Xoa ten goc: hard link con song, symlink thanh link treo ---"
rm release-notes.txt
cat release-notes.hard
cat release-notes.sym
# Portable dangling-symlink search (both BSD and GNU); on GNU you can also run: find . -xtype l
echo "Tim link treo (chay duoc ca BSD lan GNU):"
find -L . -maxdepth 1 -type l

# 4. Remove a directory symlink WITHOUT a trailing slash
echo "--- 4. Go symlink KHONG co dau gach cheo cuoi (giu nguyen thu muc that) ---"
rm link-demo
echo "trash-demo/keep.txt van nguyen:"
cat trash-demo/keep.txt

# 5. Atomic release swap to v2.1, then atomic rollback to v2.0
echo "--- 5. Deploy nguyen tu len v2.1 roi quay lui ve v2.0 ---"
cd ~/lab-lnx-2
echo "Ban dau: $(readlink srv-labflow/current) -&gt; $(cat srv-labflow/current/version.txt)"

ln -sfn releases/v2.1 srv-labflow/current.new
case "$(uname -s)" in
  Darwin) mv -h srv-labflow/current.new srv-labflow/current ;;
  *)      mv -T srv-labflow/current.new srv-labflow/current ;;
esac
echo "Sau khi phat hanh: $(readlink srv-labflow/current) -&gt; $(cat srv-labflow/current/version.txt)"

# Roll back to v2.0 (also leaves srv-labflow ready for Task 5):
ln -sfn releases/v2.0 srv-labflow/current.new
case "$(uname -s)" in
  Darwin) mv -h srv-labflow/current.new srv-labflow/current ;;
  *)      mv -T srv-labflow/current.new srv-labflow/current ;;
esac
echo "Sau khi quay lui: $(readlink srv-labflow/current) -&gt; $(cat srv-labflow/current/version.txt)"</code></pre>
<p><strong>Expected output</strong> (real run on Ubuntu 26.04; your inode numbers will differ. On macOS, <code>ln</code> says <code>Is a directory</code> instead of <code>hard link not allowed for directory</code>):</p>
<div class="out">--- 1. Tao hard link va symlink, soi inode + so lien ket ---
inode=128693  links=2  size=51  name='release-notes.txt'
inode=128693  links=2  size=51  name='release-notes.hard'
inode=128429  links=1  size=17  name='release-notes.sym' -&gt; 'release-notes.txt'
--- 2. Thu tao hard link toi thu muc (kernel tu choi) ---
ln: trash-demo: hard link not allowed for directory
--- 3. Xoa ten goc: hard link con song, symlink thanh link treo ---
LabFlow v2.1: them booking lock va sua loi upload.
cat: release-notes.sym: No such file or directory
Tim link treo (chay duoc ca BSD lan GNU):
./release-notes.sym
--- 4. Go symlink KHONG co dau gach cheo cuoi (giu nguyen thu muc that) ---
trash-demo/keep.txt van nguyen:
du lieu quan trong KHONG duoc mat
--- 5. Deploy nguyen tu len v2.1 roi quay lui ve v2.0 ---
Ban dau: releases/v2.0 -&gt; LabFlow v2.0.0 (ban cu)
Sau khi phat hanh: releases/v2.1 -&gt; LabFlow v2.1.0 (ban moi)
Sau khi quay lui: releases/v2.0 -&gt; LabFlow v2.0.0 (ban cu)</div>
<p><strong>Done when:</strong> <code>release-notes.txt</code> and <code>release-notes.hard</code> share the same inode with <code>links=2</code>; <code>release-notes.sym</code> has a different inode and size <code>17</code>; <code>find -L . -maxdepth 1 -type l</code> outputs <code>./release-notes.sym</code>; <code>trash-demo/keep.txt</code> survives after <code>rm link-demo</code>; and <code>srv-labflow/current</code> cleanly switches to <code>releases/v2.1</code> and rolls back to <code>releases/v2.0</code>.</p>

<h4>Task 5 — Debug &amp; fix a real incident: 4 Chapter 2 traps inside <code>scripts/release-broken.sh</code></h4>
<p><strong>Why this step matters:</strong> Reviewing and fixing a teammate's broken deployment script before it hits production is one of the highest-value skills you will use on the job. <code>scripts/release-broken.sh</code> combines one classic trap from each lesson of Chapter 2 (2.1–2.4) — and just like real incidents, <strong>only two bugs are marked with <code># TODO</code>; the other two are unmarked</strong> so you must diagnose them from the actual error output.</p>
<p><strong>What to do:</strong></p>
<ol>
<li>From <code>~/lab-lnx-2</code>, run <code>bash scripts/release-broken.sh</code> and read <strong>every line</strong> of output carefully. Identify all <strong>four</strong> failures:
  <ul>
    <li><em>Symptom 1 (marked <code>TODO 1</code>):</em> <code>.env</code> count inside <code>backups/staging-backup.tar.gz</code> is <code>0</code>! Why did <code>tar -czf … *</code> miss it?</li>
    <li><em>Symptom 2 (unmarked):</em> <code>find … | xargs ls -1</code> explodes into <code>No such file or directory</code> on <code>Bien</code>, <code>ban</code>, <code>kiem</code>, <code>thu.tmp</code>.</li>
    <li><em>Symptom 3 (unmarked):</em> Look at what <code>echo rm -rf "$OLD_CACHE"/*</code> printed — every top-level directory on your machine! Why did that happen, and what guard must protect it before deleting files inside <code>tmp-cache/</code>?</li>
    <li><em>Symptom 4 (marked <code>TODO 2</code>):</em> <code>srv-labflow/current</code> is still stuck on <code>releases/v2.0</code>, and a stray <code>v2.1</code> symlink appeared <em>inside</em> <code>srv-labflow/releases/v2.0/</code>!</li>
  </ul>
</li>
<li>Clean up the stray link created by the broken run: <code>rm -f srv-labflow/releases/v2.0/v2.1</code>.</li>
<li>Edit <code>scripts/release-broken.sh</code> to fix all four symptoms cleanly and portably (so it runs on both macOS BSD and Ubuntu GNU) — diagnose each root cause from Tasks 1–4 first, and only open Hint 1 → Hint 2 → Hint 3 in order if you get stuck.</li>
<li>Re-run <code>bash scripts/release-broken.sh</code>, then verify all four required outcomes independently using the self-check commands below (your own script's informational <code>echo</code> lines do not have to match the reference solution word for word).</li>
</ol>
<pre><code class="language-bash">cd ~/lab-lnx-2

# 1. Run the broken starter script to inspect all 4 bugs
bash scripts/release-broken.sh

# 2. Clean up the stray symlink that ln -sf dropped inside releases/v2.0/
rm -f srv-labflow/releases/v2.0/v2.1</code></pre>
<p><strong>Stop here.</strong> Open <code>scripts/release-broken.sh</code> in an editor and fix the four symptoms. Only then run the next block:</p>
<pre><code class="language-bash">cd ~/lab-lnx-2
# 3. Edit scripts/release-broken.sh to fix all 4 bugs, then re-run:
bash scripts/release-broken.sh

# 4. Verify all 4 required outcomes independently (does not depend on custom echo text):
echo "--- 4. Tu kiem chung 4 gia tri doc lap ---"
tar -tzf backups/staging-backup.tar.gz | grep -c '&#92;.env$'
ls -A tmp-cache | wc -l | tr -d ' '
readlink srv-labflow/current
cat srv-labflow/current/version.txt</code></pre>
<p><strong>What the broken script prints BEFORE your fixes</strong> (real run on Ubuntu 26.04; the folder names after <code>rm -rf</code> are your own machine's root folders, and the four <code>ls</code> errors can come in another order. Just confirm all 4 symptoms are there):</p>
<div class="out">=== Bat dau phat hanh LabFlow v2.1 ===
So dong .env trong ban sao luu:
0
Liet ke cac file .tmp trong workspace:
ls: cannot access 'workspace/uploads/Bien': No such file or directory
ls: cannot access 'ban': No such file or directory
ls: cannot access 'kiem': No such file or directory
ls: cannot access 'thu.tmp': No such file or directory
Lenh don cache se chay:
rm -rf /bin /boot /dev /etc /home /init /lib /lib64 /lost+found /media /mnt /opt /proc /root /run /sbin /snap /srv /sys /tmp /usr /var
current hien tro toi: releases/v2.0
Ben trong srv-labflow/releases/v2.0:
v2.1
version.txt
=== Ket thuc phat hanh ===</div>
<p><strong>Expected results AFTER your fixes</strong> (the script run below comes from the reference solution — your own informational <code>echo</code> wording, such as printing the remaining <code>tmp-cache</code> count, may differ; what matters is zero errors plus the exact four independent check values under <code>--- 4. … ---</code>):</p>
<div class="out">=== Bat dau phat hanh LabFlow v2.1 ===
So dong .env trong ban sao luu:
1
Liet ke cac file .tmp trong workspace:
workspace/uploads/Bien ban kiem thu.tmp
So file con lai trong tmp-cache: 0
current hien tro toi: releases/v2.1
LabFlow v2.1.0 (ban moi)
=== Ket thuc phat hanh ===
--- 4. Tu kiem chung 4 gia tri doc lap ---
1
0
releases/v2.1
LabFlow v2.1.0 (ban moi)</div>
<p><strong>Done when:</strong> <code>tar -tzf backups/staging-backup.tar.gz | grep -c '&#92;.env$'</code> outputs <code>1</code>; <code>workspace/uploads/Bien ban kiem thu.tmp</code> prints cleanly on one line with zero errors; <code>ls -A tmp-cache | wc -l</code> outputs <code>0</code> without touching anything outside <code>tmp-cache/</code>; <code>readlink srv-labflow/current</code> outputs <code>releases/v2.1</code>; and <code>cat srv-labflow/current/version.txt</code> prints <code>LabFlow v2.1.0 (ban moi)</code>.</p>

<h4>Task 6 — Mastering <code>tar</code> &amp; <code>z*</code> tools: tar bombs, <code>--strip-components=1</code>, <code>.tar.gz</code> that keeps <code>.env</code>, and searching <code>.gz</code> logs</h4>
<p><strong>Why this step matters:</strong> Extracting an unknown archive blindly can scatter hundreds of files across your working directory (a <em>tar bomb</em>), packing with <code>*</code> drops hidden files, and unpacking a multi-gigabyte <code>.gz</code> log just to count errors can fill a VPS disk (<a href="/courses/linux-bash/learn?lessonSlug=lnx-2-4-lien-ket-va-nen">Lesson 2.4</a>). Remember Lesson 2.4's benchmark on Ubuntu 24.04 (156.3 MB <code>/usr</code> tree): <code>zstd</code> compressed roughly 10× faster than <code>gzip</code> (0.40 s vs. 3.9 s) while producing a smaller file (40.8 MB vs. 44.2 MB), whereas <code>xz</code> was smallest (28.1 MB) when bandwidth matters most (always add <code>-T0</code> for multi-core speed).</p>
<p><strong>What to do:</strong></p>
<ol>
<li>Inspect <code>archives/incoming-drop.tar.gz</code> with <code>tar -tzf</code> <em>before</em> extracting — spot that it has no outer wrapper folder (tar bomb!). Create <code>unpacked/drop-box</code> and extract safely inside it with <code>-C</code>.</li>
<li>Inspect <code>archives/labflow-v2.1.tar.gz</code> with <code>tar -tzf</code>, peek directly at <code>labflow-v2.1/version.txt</code> without writing anything to disk using <code>-O</code>, then extract directly into <code>unpacked/v2.1-flat</code> stripping the outer <code>labflow-v2.1/</code> directory via <code>--strip-components=1</code>.</li>
<li>Archive <code>workspace/</code> into <code>archives/workspace-clean.tar.gz</code> using <code>-caf</code> (picks the compressor from the file extension), excluding <code>node_modules</code> and <code>.git</code>, and using <code>-C workspace .</code> so <code>.env</code> is included. Check the format with <code>file</code>, read it back through a pipe with an explicit compression flag (<code>cat … | tar -tzf -</code>), then restore it into <code>unpacked/restored-ws/</code> and confirm <code>.env</code> is there.</li>
<li>Compress <code>archives/staging-api.log</code> with <code>gzip -k</code> (<code>-k</code> keeps the original!), then count <code>ERROR</code> lines directly inside the <code>.gz</code> file using <code>zgrep -c ERROR</code> and print matching lines via <code>gzip -dc … | grep ERROR</code> without decompressing to disk.</li>
</ol>
<pre><code class="language-bash">cd ~/lab-lnx-2

# 1. ALWAYS list (-t) before extracting (-x): catch the tar bomb and extract into a box
echo "--- 1. Soi bom tar bang -tzf truoc khi bung, roi bung vao hop rieng ---"
tar -tzf archives/incoming-drop.tar.gz | sort
mkdir -p unpacked/drop-box
tar -xzf archives/incoming-drop.tar.gz -C unpacked/drop-box
ls -1 unpacked/drop-box | sort

# 2. Peek one file to stdout (-O) and strip the outer folder (--strip-components=1)
echo "--- 2. Doc 1 file khong ghi dia (-O) va bung lot lop boc (--strip-components=1) ---"
tar -tzf archives/labflow-v2.1.tar.gz | sort
echo "Noi dung version.txt doc truc tiep bang -O:"
tar -xzf archives/labflow-v2.1.tar.gz -O labflow-v2.1/version.txt
mkdir -p unpacked/v2.1-flat
tar -xzf archives/labflow-v2.1.tar.gz -C unpacked/v2.1-flat --strip-components=1
ls -1 unpacked/v2.1-flat | sort

# 3. Pack workspace into .tar.gz (keeps .env, excludes node_modules and .git)
echo "--- 3. Dong goi workspace ra .tar.gz (co .env, bo node_modules va .git) ---"
tar -caf archives/workspace-clean.tar.gz --exclude=node_modules --exclude=.git -C workspace .
file archives/workspace-clean.tar.gz
echo "Kiem bang ong dan (ghi ro -z khi doc tu stdin):"
cat archives/workspace-clean.tar.gz | tar -tzf - | sort

echo "Khoi phuc vao hop moi va xac nhan .env co mat:"
mkdir -p unpacked/restored-ws
tar -xf archives/workspace-clean.tar.gz -C unpacked/restored-ws
ls -A unpacked/restored-ws | sort

# 4. Compress a single log while keeping the original (gzip -k) and search without unpacking
echo "--- 4. Nen le giu file goc (gzip -k) va tim truc tiep trong .gz (zgrep/zcat) ---"
gzip -k -f archives/staging-api.log
ls -1 archives/staging-api.log* | sort
echo "So dong ERROR trong file nen:"
zgrep -c ERROR archives/staging-api.log.gz
# Portable stream decompression (macOS BSD zcat appends .Z; gzip -dc works on BOTH macOS and Ubuntu):
echo "Cac dong ERROR (doc qua gzip -dc / zcat, khong bung ra dia):"
gzip -dc archives/staging-api.log.gz | grep ERROR
# On Ubuntu/WSL (GNU), "zcat archives/staging-api.log.gz | grep ERROR" also works directly.</code></pre>
<p><strong>Expected output</strong> (real run on Ubuntu 26.04):</p>
<div class="out">--- 1. Soi bom tar bang -tzf truoc khi bung, roi bung vao hop rieng ---
extra.conf
notes-drop.txt
readme-drop.txt
extra.conf
notes-drop.txt
readme-drop.txt
--- 2. Doc 1 file khong ghi dia (-O) va bung lot lop boc (--strip-components=1) ---
labflow-v2.1/
labflow-v2.1/bin/
labflow-v2.1/bin/labflow
labflow-v2.1/config/
labflow-v2.1/config/staging.env
labflow-v2.1/version.txt
Noi dung version.txt doc truc tiep bang -O:
LabFlow v2.1.0 (tu ban phat hanh tar)
bin
config
version.txt
--- 3. Dong goi workspace ra .tar.gz (co .env, bo node_modules va .git) ---
archives/workspace-clean.tar.gz: gzip compressed data, from Unix, original size modulo 2^32 20480
Kiem bang ong dan (ghi ro -z khi doc tu stdin):
./
./.env
./package.json
./src/
./src/api/
./src/api/labs.ts
./src/api/loans.ts
./src/index.ts
./uploads/
./uploads/Bao cao lab 2.pdf
./uploads/Bien ban kiem thu.tmp
./uploads/old-export.bak
Khoi phuc vao hop moi va xac nhan .env co mat:
.env
package.json
src
uploads
--- 4. Nen le giu file goc (gzip -k) va tim truc tiep trong .gz (zgrep/zcat) ---
archives/staging-api.log
archives/staging-api.log.gz
So dong ERROR trong file nen:
3
Cac dong ERROR (doc qua gzip -dc / zcat, khong bung ra dia):
2026-10-20T01:00:05Z ERROR Prisma P1001 Can not reach database server
2026-10-20T01:00:12Z ERROR Redis ECONNREFUSED 127.0.0.1:6379
2026-10-20T01:00:19Z ERROR GET /api/v1/gifs 404 Not Found</div>
<div class="callout ok"><p><strong>Optional: the same archive with <code>zstd</code>.</strong> <code>tar</code> does not compress <code>.tar.zst</code> by itself, it calls a separate program named <code>zstd</code>, which a fresh Ubuntu 26.04 does not have. Installing it needs <code>sudo apt-get install -y zstd</code> (macOS: <code>brew install zstd</code>). We ran the block below on macOS only; on Ubuntu 26.04 we only confirmed the error you get when <code>zstd</code> is missing.</p></div>
<pre><code class="language-bash">tar -caf archives/workspace-clean.tar.zst --exclude=node_modules --exclude=.git -C workspace .
file archives/workspace-clean.tar.zst                        # Zstandard compressed data …
cat archives/workspace-clean.tar.zst | tar --zstd -tf - | sort   # same list as the .tar.gz above</code></pre>
<p><strong>🐧 Linux only (extra options from Chapter 2):</strong> these options do not exist in the BSD tools on macOS. They run in a scratch folder <code>backups/gnu-demo/</code>, so your real <code>config/app.yml</code> stays untouched:</p>
<pre><code class="language-bash">mkdir -p backups/gnu-demo
echo old &gt; backups/gnu-demo/demo.yml; echo new &gt; backups/gnu-demo/new.yml
cp --backup=numbered backups/gnu-demo/new.yml backups/gnu-demo/demo.yml  # creates demo.yml.~1~ (keeps config/app.yml intact)
echo A &gt; backups/gnu-demo/a.txt; echo B &gt; backups/gnu-demo/b.txt
mv -n backups/gnu-demo/a.txt backups/gnu-demo/b.txt; echo "exit=$?"      # 26.04: 0, target kept; 24.04: 1
find . -xtype l                               # GNU shortcut for dangling symlinks
find workspace -name node_modules -prune -o -type f -printf '%s&#92;t%p&#92;n' | sort -n    # GNU custom format (BSD find has no -printf)
shopt -s globstar
echo workspace/**/*.ts                        # bash 4+/5.2 recursive glob (not in macOS /bin/bash 3.2)
shopt -u globstar</code></pre>
<p><strong>Expected output</strong> (real run on Ubuntu 26.04):</p>
<div class="out">exit=0
./links-lab/release-notes.sym
16	workspace/.git/fake.ts
17	workspace/uploads/old-export.bak
21	workspace/.git/HEAD
22	workspace/uploads/Bien ban kiem thu.tmp
32	workspace/src/index.ts
42	workspace/src/api/labs.ts
43	workspace/src/api/loans.ts
50	workspace/package.json
79	workspace/.env
4096	workspace/uploads/Bao cao lab 2.pdf
workspace/node_modules/fake-pkg/types.ts workspace/src/api/labs.ts workspace/src/api/loans.ts workspace/src/index.ts</div>
<p><strong>Done when:</strong> <code>unpacked/drop-box/</code> contains the 3 dropped files (and your lab root stayed clean); <code>unpacked/v2.1-flat/</code> directly holds <code>bin</code>, <code>config</code>, and <code>version.txt</code>; <code>file archives/workspace-clean.tar.gz</code> reports <code>gzip compressed data</code>; <code>unpacked/restored-ws/</code> includes <code>.env</code> and excludes <code>node_modules</code>; both <code>staging-api.log</code> and <code>staging-api.log.gz</code> exist; and <code>zgrep -c ERROR</code> prints <code>3</code>.</p>

<div class="note-ct"><strong>Real incidents from cuongthai.com:</strong> On <strong>02/07/2026</strong>, production accidentally served an older incomplete build missing the <code>/api/v1/gifs</code> route (returning 404); the actual fix was adding a post-deploy <em>smoke-test</em> calling core GET routes to block 404s. Atomic symlink swapping alone does not catch a stale or broken build — pair it with a smoke-test blocking 404s before or immediately after the swap so you can roll back on the spot. And on <strong>18/08/2026</strong>, a deploy died mid-flight with <code>no space left on device</code> when VPS free space dropped to 1.8 GB — the operational lesson is to monitor disk space and schedule regular disk cleanup (such as a weekly VPS cleanup job), where the safe cleanup and search-without-unpacking commands you practised here are your everyday tools.</div>

<h3>⚠️ Common mistakes</h3>
<div class="pitfall co-tieu-de"><p><strong>Trap — running <code>tar -czf backup.tar.gz *</code> or <code>rm -r symlink/</code> with a trailing slash.</strong> Because the shell expands <code>*</code> before <code>tar</code> runs and globs ignore leading dots, <code>tar *</code> silently drops <code>.env</code> and <code>.gitignore</code> — the archive looks healthy until recovery fails to connect to the database. Always archive the directory itself via <code>-C dir .</code>. Meanwhile, pressing Tab on a directory symlink adds a trailing <code>/</code>: <code>rm -r link/</code> follows the link and wipes every file inside the real target folder while failing only at the end. Always remove symlinks with <code>rm link</code> (no slash).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — putting <code>-delete</code> before tests in <code>find</code>, or forgetting <code>-n</code> on <code>ln -sf</code>.</strong> GNU <code>find</code> evaluates expressions strictly left-to-right and does NOT reject <code>find . -delete -name "*.log"</code> — it deletes the entire tree first and exits <code>0</code>! Always build with <code>-print</code> first and place <code>-delete</code> last. Similarly, <code>ln -sf releases/v2.1 current</code> without <code>-n</code> follows the existing directory symlink and drops a broken link inside <code>releases/v2.0/</code> while exiting <code>0</code> — your deploy script prints green while users still hit yesterday's release.</p></div>

<ul>
<li><strong>Symptom:</strong> packing a <code>.tar.zst</code> prints <code>/bin/sh: 1: zstd: not found</code> and leaves an empty archive; extracting one prints <code>tar (child): zstd: Cannot exec: No such file or directory</code> (macOS: <code>tar: Can't launch external program: zstd --no-check -3</code>).<br><strong>Cause:</strong> <code>tar</code> does not compress Zstandard itself, it launches a separate <code>zstd</code> program.<br><strong>Fix:</strong> Check with <code>command -v zstd</code>. If you cannot install it, use <code>.tar.gz</code> as in step 3. Delete the empty archive so nobody mistakes it for a backup.</li>
<li><strong>Symptom:</strong> <code>zcat: can't stat: archives/staging-api.log.gz (archives/staging-api.log.gz.Z): No such file or directory</code> on macOS.<br><strong>Cause:</strong> Traditional BSD <code>zcat</code> on macOS appends <code>.Z</code> unless reading stdin, unlike GNU <code>zcat</code> on Ubuntu.<br><strong>Fix:</strong> Use portable <code>gzip -dc file.gz</code> (works identically on macOS and Ubuntu), or <code>gzcat</code> on macOS / <code>zcat</code> on Ubuntu.</li>
<li><strong>Symptom:</strong> <code>syntax error near unexpected token &#96;('</code> when running <code>shopt -s extglob; echo !(*.log)</code> on one line.<br><strong>Cause:</strong> Bash parses an entire line (or function body) before executing any part of it, so <code>extglob</code> is not active yet during parsing.<br><strong>Fix:</strong> Put <code>shopt -s extglob</code> on a separate line <em>before</em> the line using <code>!(…)</code>.</li>
<li><strong>Symptom:</strong> <code>tar -cfz backup.tar.gz workspace</code> fails with <code>Cannot stat: backup.tar.gz</code> and creates a stray file named <code>z</code>.<br><strong>Cause:</strong> <code>-f</code> consumes the very next argument as the archive filename, so putting <code>z</code> after <code>f</code> names the archive <code>z</code>.<br><strong>Fix:</strong> Always keep <code>f</code> last in the flag cluster: <code>-czf</code>, <code>-xzf</code>, <code>-tzf</code>, <code>-caf</code>.</li>
<li><strong>Symptom:</strong> <code>find workspace -name *.ts</code> prints wrong results or <code>paths must precede expression</code>.<br><strong>Cause:</strong> Unquoted <code>*.ts</code> is expanded by the shell in the current directory before <code>find</code> starts.<br><strong>Fix:</strong> Always quote patterns meant for <code>find</code>: <code>find workspace -name "*.ts"</code>.</li>
</ul>

<h3>💡 Hints</h3>
<p>Try solving each task yourself first. Open Hint 1 only if you are stuck, then Hint 2, then Hint 3.</p>
<details><summary>Hint 1 — Thinking direction (no syntax spoilers)</summary>
<ul>
<li><strong>Tasks 1–2:</strong> Remember that the shell rewrites wildcards and variables <em>before</em> any command launches. Always ask two questions before running a destructive command: "What happens if this pattern matches zero files?" and "What happens if this variable is empty?"</li>
<li><strong>Tasks 3–4:</strong> Read every <code>find</code> command strictly from left to right as a short-circuiting chain of tests and actions. For links, picture the difference between two names pointing to the same room versus a signpost storing a text path.</li>
<li><strong>Tasks 5–6:</strong> In Task 5, do not stop at the two <code>TODO</code> comments — read every single line of output from the broken run from top to bottom and compare what happened against what a safe release script should do; each of the four failures maps back to one of Tasks 1–4. In Task 6, always inspect an archive's table of contents before extracting it.</li>
</ul></details>

<details><summary>Hint 2 — Key tools and patterns to combine</summary>
<ul>
<li><strong>Task 1:</strong> Compare archive mode copy vs. plain recursive copy for preserving <code>mtime</code>; use a trailing <code>/.</code> on the source directory so contents (including hidden dotfiles) copy identically on BSD and GNU; use parameter-expansion error syntax <code>&#36;{VAR:?msg}</code> to abort on empty paths.</li>
<li><strong>Task 2–3:</strong> Combine <code>shopt -s nullglob</code>, <code>extglob</code> (enabled on an earlier line), <code>dotglob</code>, and quotes around patterns meant for <code>find</code>. In <code>find</code>, remember <code>-prune</code> counts as an action (so you must add <code>-print</code> explicitly), and pair <code>-print0</code> with <code>xargs -0</code> for filenames containing spaces.</li>
<li><strong>Task 4 &amp; Task 6:</strong> Atomic symlink swap uses a temporary link + rename (<code>ln -sfn</code> + <code>mv -h</code> on macOS or <code>mv -T</code> on Ubuntu). For tar, pack with <code>-C dir .</code> instead of <code>*</code>, unpack tar bombs with <code>-C &lt;new-box&gt;</code>, strip outer directories with <code>--strip-components=1</code>, and decompress streams portably with <code>gzip -dc</code>.</li>
<li><strong>Task 5 (the 4 mechanisms to apply):</strong> (1) Archive the directory itself with <code>tar -C dir .</code> instead of shell glob <code>*</code> so dotfiles are kept; (2) separate filenames with NUL bytes via <code>-print0 | xargs -0</code>; (3) assign <code>OLD_CACHE</code> to the lab's <code>tmp-cache</code> folder, validate it with an allowlist + <code>&#36;{OLD_CACHE:?}</code> + <code>nullglob</code>, and remove only the files inside it; (4) clean up the stray link inside <code>releases/v2.0/</code> and replace <code>ln -sf</code> with <code>ln -sfn</code> to a temp link plus atomic <code>mv -h</code> (BSD) / <code>mv -T</code> (GNU).</li>
</ul></details>

<details><summary>Hint 3 — Near-solution fixes for Task 5 (both macOS and Ubuntu)</summary>
<ul>
<li><strong>Bug 1 (missing <code>.env</code>):</strong> Replace <code>(cd workspace &amp;&amp; tar -czf … *)</code> with <code>tar -czf backups/staging-backup.tar.gz --exclude=node_modules -C workspace .</code>.</li>
<li><strong>Bug 2 (spaces in filename):</strong> Replace <code>find workspace -name "*.tmp" | xargs ls -1</code> with <code>find workspace -type f -name "*.tmp" -print0 | xargs -0 ls -1</code>.</li>
<li><strong>Bug 3 (empty <code>OLD_CACHE</code>):</strong> Set <code>OLD_CACHE="$LAB_DIR/tmp-cache"</code>, guard it with a <code>case</code> check and <code>"&#36;{OLD_CACHE:?}"/*</code> under <code>shopt -s nullglob</code>, and remove only the matched files inside <code>tmp-cache/</code>.</li>
<li><strong>Bug 4 (<code>ln -sf</code> missing <code>-n</code>):</strong> First remove the stray <code>srv-labflow/releases/v2.0/v2.1</code>, then use <code>ln -sfn releases/v2.1 srv-labflow/current.new</code> followed by <code>mv -h</code> on macOS (<code>uname -s</code> = <code>Darwin</code>) or <code>mv -T</code> on Linux.</li>
</ul></details>

<h3>📊 Grading rubric (10 points)</h3>
<table>
<thead><tr><th>Criterion</th><th>Points</th><th>Self-check</th></tr></thead>
<tbody>
<tr><td>Task 1 — Safe backups, <code>cp -a</code>, trailing-slash habit &amp; empty-var guard</td><td>1.5</td><td><code>config-a/app.yml</code> preserves <code>2025-09-01 09:00</code>; <code>dst-clean/</code> includes <code>.env.local</code>; drafts moved to <code>.trash/</code>; <code>&#36;{CLEAN_DIR:?}</code> aborts cleanly.</td></tr>
<tr><td>Task 2 — Globs, brace expansion, <code>nullglob</code>, <code>extglob</code>, regex, quoting &amp; <code>-rf</code></td><td>1.5</td><td><code>nullglob</code> runs 0 turns; <code>extglob</code> selects non-logs with/without <code>dotglob</code>; <code>grep -E '&#92;.log$'</code> skips <code>catalog.txt</code>; quoting keeps <code>*.log</code> literal and fixes <code>find -name "*.ts"</code>; <code>danger-box/-rf</code> removed safely.</td></tr>
<tr><td>Task 3 — <code>find</code> with <code>-prune</code>, <code>-print0 | xargs -0</code>, <code>+</code> vs. <code>&#92;;</code> &amp; <code>-delete</code></td><td>2</td><td><code>-prune</code> returns only 3 <code>src/</code> files; <code>xargs -0</code> prints <code>Bien ban kiem thu.tmp</code> unbroken; <code>+</code> batches 250 files into 1 process; only <code>stale-cache.tmp</code> deleted.</td></tr>
<tr><td>Task 4 — Hard links, symlinks, dangling link &amp; atomic swap/rollback</td><td>1.5</td><td>Hard link shares inode and survives <code>rm</code>; dangling symlink caught; <code>rm link-demo</code> spares <code>trash-demo/keep.txt</code>; <code>current</code> swaps to <code>v2.1</code> and rolls back to <code>v2.0</code>.</td></tr>
<tr><td>Task 5 — Diagnose &amp; fix all 4 bugs in <code>scripts/release-broken.sh</code></td><td>2</td><td>Fixed script runs cleanly: <code>.env</code> count = <code>1</code>, space filename listed with 0 errors, <code>tmp-cache/</code> safely emptied (<code>0</code> left), <code>current -&gt; releases/v2.1</code>.</td></tr>
<tr><td>Task 6 — Safe <code>tar</code> inspection, <code>--strip-components=1</code>, <code>.tar.gz</code> &amp; <code>zgrep</code></td><td>1.5</td><td>Tar bomb isolated in <code>unpacked/drop-box/</code>; <code>v2.1-flat/</code> stripped cleanly; <code>.tar.gz</code> verified via pipe and restored with <code>.env</code>; <code>zgrep -c ERROR</code> prints <code>3</code>.</td></tr>
<tr><td><strong>Total</strong></td><td><strong>10</strong></td><td>Passing score: ≥ 8/10, with Task 5 fixed completely and verified.</td></tr>
</tbody>
</table>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
<p>Below is the complete portable fix for <code>scripts/release-broken.sh</code> (Task 5), why each decision matters, and the output of that fixed script on Ubuntu 26.04.</p>

<p><strong>1. Complete fixed release script (Task 5 — passes <code>shellcheck</code> and runs on both macOS BSD and Ubuntu GNU):</strong></p>
<pre><code class="language-bash">#!/bin/bash
# Loi giai cho Nhiem vu 5 — Lab Chuong 2
# Chay an toan tren ca macOS (bash 3.2, BSD) lan Ubuntu/WSL2 (bash 5, GNU).

set -eu

SCRIPT_DIR="$(cd "$(dirname "$0")" &amp;&amp; pwd)"
LAB_DIR="$(cd "$SCRIPT_DIR/.." &amp;&amp; pwd)"
cd "$LAB_DIR" || exit 1

echo "=== Bat dau phat hanh LabFlow v2.1 ==="

# 1. Dong goi ca thu muc bang "-C workspace ." de KHONG bo sot .env, dong thoi loai node_modules
mkdir -p backups
tar -czf backups/staging-backup.tar.gz --exclude=node_modules -C workspace .
echo "So dong .env trong ban sao luu:"
tar -tzf backups/staging-backup.tar.gz | grep -c '&#92;.env$'

# 2. Dung -print0 | xargs -0 de ten file co dau cach khong bi che thanh nhieu tham so
echo "Liet ke cac file .tmp trong workspace:"
find workspace -type f -name "*.tmp" -print0 | xargs -0 ls -1

# 3. Gan dung thu muc cache trong lab, bat buoc rao &#36;{OLD_CACHE:?} va dung nullglob
OLD_CACHE="$LAB_DIR/tmp-cache"
case "$OLD_CACHE" in
  "$LAB_DIR/tmp-cache") ;;
  *) echo "Loi an toan: OLD_CACHE khong hop le" &gt;&amp;2; exit 1 ;;
esac
shopt -s nullglob
cache_files=("&#36;{OLD_CACHE:?}"/*)
shopt -u nullglob
if [ "&#36;{#cache_files[@]}" -gt 0 ]; then
  rm -f -- "&#36;{cache_files[@]}"
fi
echo "So file con lai trong tmp-cache: $(find "&#36;{OLD_CACHE:?}" -mindepth 1 -maxdepth 1 | wc -l | tr -d ' ')"

# 4. Trao symlink current nguyen tu: ln -sfn tao link tam + mv -h (BSD) / mv -T (GNU)
ln -sfn releases/v2.1 srv-labflow/current.new
case "$(uname -s)" in
  Darwin) mv -h srv-labflow/current.new srv-labflow/current ;;
  *)      mv -T srv-labflow/current.new srv-labflow/current ;;
esac
echo "current hien tro toi: $(readlink srv-labflow/current)"
cat srv-labflow/current/version.txt

echo "=== Ket thuc phat hanh ==="</code></pre>

<p><strong>Why each design choice matters:</strong></p>
<ul>
<li><code>tar -czf backups/staging-backup.tar.gz --exclude=node_modules -C workspace .</code> changes directory into <code>workspace</code> and archives <code>.</code> (a path, not a glob), so <code>.env</code> and every other dotfile are always preserved while bulky dependencies stay excluded.</li>
<li><code>find workspace -type f -name "*.tmp" -print0 | xargs -0 ls -1</code> separates filenames with the NUL byte (<code>&#92;0</code>), the only byte forbidden inside Unix filenames, so spaces or newlines can never split a path.</li>
<li>Checking <code>OLD_CACHE</code> against an allowlist <em>and</em> writing <code>"&#36;{OLD_CACHE:?}"/*</code> with <code>shopt -s nullglob</code> creates two independent rails: even if a future edit breaks the variable, bash aborts before <code>rm</code> can launch; and if <code>tmp-cache/</code> is already empty, <code>nullglob</code> yields an empty array instead of deleting a literal <code>*</code>.</li>
<li>Creating a temporary symlink <code>current.new</code> with <code>ln -sfn</code> and atomically replacing <code>current</code> via <code>mv -h</code> (BSD) / <code>mv -T</code> (GNU) guarantees a single kernel <code>rename()</code> — incoming requests never observe a missing <code>current</code> path, and <code>-n</code>/<code>-h</code>/<code>-T</code> stop <code>ln</code> and <code>mv</code> from descending into the old release folder.</li>
</ul>

<p><strong>2. Output of the fixed script and the four checks (Task 5):</strong></p>
<div class="out">=== Bat dau phat hanh LabFlow v2.1 ===
So dong .env trong ban sao luu:
1
Liet ke cac file .tmp trong workspace:
workspace/uploads/Bien ban kiem thu.tmp
So file con lai trong tmp-cache: 0
current hien tro toi: releases/v2.1
LabFlow v2.1.0 (ban moi)
=== Ket thuc phat hanh ===
--- 4. Tu kiem chung 4 gia tri doc lap ---
1
0
releases/v2.1
LabFlow v2.1.0 (ban moi)</div>
</details>

<h3>🚀 Extra challenge</h3>
<ol>
<li><strong>Relative vs. absolute symlink survival test:</strong> Inside <code>~/lab-lnx-2/srv-labflow</code>, create a second symlink using an <em>absolute</em> path: <code>ln -s "$(pwd)/releases/v2.1" current-abs</code>. Archive <code>srv-labflow</code> into <code>archives/srv-test.tar.gz</code>, extract it into <code>unpacked/moved-srv/</code>, then compare <code>readlink unpacked/moved-srv/srv-labflow/current</code> vs. <code>readlink unpacked/moved-srv/srv-labflow/current-abs</code>. Explain why <code>current</code> points inside the new copy while <code>current-abs</code> still points back to the old folder. <em>Done when:</em> you can demonstrate both targets and explain why container images and backups require relative symlinks.</li>
<li><strong>Live timing benchmark of <code>-exec &#92;;</code> vs. <code>-exec +</code> vs. <code>xargs -0 -P4</code>:</strong> Generate 1,000 tiny files in a scratch folder inside <code>~/lab-lnx-2/bench</code> using a loop, then run <code>time</code> on <code>find bench -type f -exec sha256sum {} &#92;; &gt;/dev/null</code>, <code>find bench -type f -exec sha256sum {} + &gt;/dev/null</code>, and <code>find bench -type f -print0 | xargs -0 -P4 -n 250 sha256sum &gt;/dev/null</code>. Clean up <code>bench/</code> afterward. <em>Done when:</em> you record all three real wall-clock timings on your own machine and observe <code>+</code> beating <code>&#92;;</code> by an order of magnitude.</li>
<li><strong>Streaming tar backup without a temporary file:</strong> Copy <code>workspace/</code> (excluding <code>node_modules</code> and <code>.git</code>) into <code>unpacked/stream-copy/</code> with one <code>tar</code> writing into a pipe and a second <code>tar</code> reading from it, so no <code>.tar</code> file ever touches the disk. <em>Hint:</em> <code>-f -</code> means "use the pipe"; the destination folder must exist first. <em>Done when:</em> <code>ls -A unpacked/stream-copy</code> shows <code>.env</code>, <code>package.json</code>, <code>src</code>, and <code>uploads</code>, with no temporary archive created.</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p>Every task in this lab maps straight to daily backend and DevOps work during OJT or junior roles: writing safe cleanup cron jobs that never wipe the server, troubleshooting broken CI/CD or deploy scripts across macOS laptops and Ubuntu VPSes, inspecting third-party release tarballs, and performing zero-downtime symlink releases and rollbacks.</p>
<p><strong>Common interview questions (with concise model answers):</strong></p>
<ol>
<li><strong>"Why can <code>rm -rf "$DIR"/*</code> wipe a server even though GNU <code>rm</code> has <code>--preserve-root</code> enabled by default, and how do you prevent it?"</strong><br><em>Model answer:</em> If <code>DIR</code> is empty or unset, the shell expands <code>"$DIR"/*</code> into <code>/*</code> — a list of separate paths (<code>/bin</code>, <code>/etc</code>, <code>/var</code>…), not literally <code>/</code>, so <code>--preserve-root</code> does not block it. Prevent it in the shell <em>before</em> <code>rm</code> starts using <code>&#36;{DIR:?error message}</code>, <code>set -u</code>, and an explicit path guard.</li>
<li><strong>"How do you handle filenames with spaces when piping <code>find</code> into <code>xargs</code>, and why is <code>-exec … {} +</code> faster than <code>&#92;;</code>?"</strong><br><em>Model answer:</em> Use <code>find … -print0 | xargs -0</code> (plus <code>-r</code> on GNU <code>xargs</code>) because the NUL byte is the only byte forbidden in Unix filenames, so names can never be split. <code>-exec … {} +</code> batches thousands of paths into a single command invocation instead of spawning one new process per file, often cutting runtime by ~100×.</li>
<li><strong>"How does an atomic release deploy using symlinks work, and what breaks if you only run <code>ln -sf releases/v2 current</code>?"</strong><br><em>Model answer:</em> You prepare the new release alongside the old one, create a temporary symlink with <code>ln -sfn releases/v2 current.new</code>, and replace <code>current</code> via one atomic <code>rename()</code> using <code>mv -T current.new current</code> (Linux GNU; <code>mv -h</code> on BSD). Plain <code>ln -sf</code> without <code>-n</code> follows the existing directory symlink and creates a broken link inside <code>releases/v1/</code> while exiting 0, leaving <code>current</code> unchanged.</li>
</ol>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Idempotent</span><span class="v">Safe to run once or ten times with the same outcome (for example <code>mkdir -p</code>).</span></div>
<div class="kv"><span class="k">Glob expansion</span><span class="v">The shell replacing patterns like <code>*.log</code> with real matching filenames <em>before</em> the command runs.</span></div>
<div class="kv"><span class="k">Brace expansion</span><span class="v">Pure text generation like <code>{daily,staging}</code> — does not read the disk; ideal for creating paths.</span></div>
<div class="kv"><span class="k">nullglob / extglob</span><span class="v">Bash <code>shopt</code> options making unmatched globs expand to nothing (<code>nullglob</code>) and enabling inverted patterns like <code>!(*.log)</code> (<code>extglob</code>).</span></div>
<div class="kv"><span class="k">-prune</span><span class="v">A <code>find</code> action that skips descending into matching directories (like <code>node_modules</code>) entirely.</span></div>
<div class="kv"><span class="k">Hard link vs. Symlink</span><span class="v">Hard link = another name pointing to the same inode; symlink = a small file storing a path string (can become a dangling link).</span></div>
<div class="kv"><span class="k">Atomic rename</span><span class="v">Swapping a symlink in one indivisible kernel step (<code>ln -sfn</code> + <code>mv -T</code>/<code>mv -h</code>) so readers never see a half-swapped state.</span></div>
<div class="kv"><span class="k">Tar bomb</span><span class="v">An archive lacking a top-level wrapper folder that scatters files into your current directory unless checked with <code>tar -t</code> and extracted with <code>-C</code>.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Use <code>mkdir -p</code> for idempotent setup, <code>cp -a src/. dst/</code> to preserve timestamps and dotfiles across macOS and Ubuntu, a staging <code>.trash/</code> folder when unsure, and <code>&#36;{VAR:?}</code> to make <code>rm -rf /*</code> impossible.</li>
<li>Always preview globs with <code>echo</code>/<code>ls</code> first, use <code>shopt -s nullglob</code> in loops, quote patterns passed to <code>find</code>/<code>grep</code>, and handle dash-prefixed filenames with <code>--</code> or <code>./</code>.</li>
<li>Structure every <code>find</code> command as <em>path → positional options → tests → action</em>: prune <code>node_modules</code>/<code>.git</code> (with explicit <code>-print</code>), batch with <code>-exec … {} +</code>, pair <code>-print0 | xargs -0</code> for spaces, and always preview with <code>-print</code> before <code>-delete</code>.</li>
<li>Swap releases atomically with <code>ln -sfn</code> + <code>mv -T</code> (Linux) / <code>mv -h</code> (macOS), never put a trailing slash on <code>rm symlink</code>, always run <code>tar -t</code> before <code>-x</code>, pack directories with <code>-C dir .</code> to keep <code>.env</code>, and search <code>.gz</code> logs directly with <code>zgrep</code> and <code>gzip -dc</code>.</li>
<li>Next step: test your mastery on <a href="/courses/linux-bash/learn?lessonSlug=lnx-2-5-quiz">2.5 — Chapter 2 Quiz</a>, continue to <a href="/courses/linux-bash/learn?lessonSlug=lnx-3-1-dong-chuan-chuyen-huong">Chapter 3 — Streams, pipes &amp; text tools</a>, or go deeper into VFS inodes and atomic rename in <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-9-1-inode">OS for Developers 9.1</a> and <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-9-2-fsync">9.3 — Atomic rename &amp; fsync</a>.</li>
</ul>
<a class="link-card" href="https://www.gnu.org/software/bash/manual/bash.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GNU Bash Reference Manual</span><span class="lc-sub">Official reference for filename expansion (globs), brace expansion, shopt options (nullglob, dotglob, extglob, globskipdots), and parameter expansion guards.</span></span>
</a>
<a class="link-card" href="https://man7.org/linux/man-pages/dir_section_1.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Linux man-pages — Section 1 (User Commands)</span><span class="lc-sub">Reference manuals for cp(1), mv(1), rm(1), ln(1), find(1), xargs(1), tar(1), and gzip(1).</span></span>
</a>
<a class="link-card" href="https://man7.org/linux/man-pages/" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">Linux man-pages project (man7.org)</span><span class="lc-sub">Searchable online Linux manual pages including symlink(7), unlink(2), and rename(2).</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 2 · Lab thực hành · File, glob, find, liên kết &amp; kho nén</span>
<h2>Phát hành, dọn rác và sao lưu LabFlow an toàn</h2>
<p class="lead">Gom toàn bộ kỹ năng Chương 2 vào một ca phát hành thực chiến cho LabFlow: sao lưu cấu hình giữ nguyên dấu thời gian bằng <code>cp -a</code>, thuần hoá glob và file ẩn, truy vấn và dọn cây Node.js bằng <code>find -prune</code> + <code>xargs -0</code>, tráo phiên bản nguyên tử bằng symlink, chẩn đoán sửa một script phát hành dính bốn cái bẫy kinh điển, và làm chủ <code>tar</code> để không dính bom tar hay bỏ sót <code>.env</code>.</p>

<h3>🎬 Bối cảnh</h3>
<p>Nối tiếp bài kiểm toán ở Lab 1 cho đồ án SWP391 <strong>LabFlow</strong> (Express + TypeScript + Prisma + PostgreSQL), sáng thứ Sáu trưởng nhóm giao cho bạn ticket phát hành bản <strong>v2.1</strong> lên môi trường staging:</p>
<blockquote><p>"Bản <code>v2.1</code> vừa được đóng gói thành <code>labflow-v2.1.tar.gz</code>, ngoài ra có ai đó thả thêm một file lạ <code>incoming-drop.tar.gz</code> trong <code>archives/</code>. Trước khi chuyển sang <code>v2.1</code>, nhóm cần sao lưu <code>config/</code> giữ nguyên giờ sửa gốc, dọn gọn file tạm cũ trong <code>workspace/</code> (không chui vào <code>node_modules/</code> và không vỡ vì tên file có dấu cách), rồi tráo nguyên tử <code>srv-labflow/current</code> sang <code>v2.1</code>. Một bạn đã viết sẵn <code>scripts/release-broken.sh</code>, nhưng chạy thử thì gói sao lưu mất sạch <code>.env</code>, lệnh <code>find</code> nổ lỗi vì dấu cách, dòng dọn cache in ra cả <code>rm -rf /*</code> hú vía, còn <code>current</code> vẫn đứng yên ở <code>v2.0</code>. Bạn rà soát từng bước rồi sửa dứt điểm script giúp nhóm nhé!"</p></blockquote>
<p>Thời lượng dự kiến: <strong>60–90 phút</strong>. Mọi thao tác chạy gói gọn trong thư mục sân tập riêng <code>~/lab-lnx-2</code>: không sửa gì ngoài thư mục đó, không nhiệm vụ nào cần <code>sudo</code> hay cài thêm phần mềm.</p>
<p>Lab này luyện trực tiếp trọn bộ bốn bài nền của Chương 2: <a href="/courses/linux-bash/learn?lessonSlug=lnx-2-1-tao-chep-chuyen-xoa">2.1 — Tạo, chép, chuyển, xoá an toàn</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-2-2-glob-ky-tu-dai-dien">2.2 — Glob và khai triển của shell</a>, <a href="/courses/linux-bash/learn?lessonSlug=lnx-2-3-find">2.3 — find, -prune và xargs -0</a>, và <a href="/courses/linux-bash/learn?lessonSlug=lnx-2-4-lien-ket-va-nen">2.4 — Liên kết, deploy nguyên tử và tar</a>.</p>

<div class="callout ok"><p><strong>Bốn liên tưởng đời thường cần giữ trong đầu suốt bài lab:</strong> (1) <strong>Shell khai triển glob</strong> giống như thư ký in sẵn danh sách 50 tờ giấy rồi mới đưa cho nhân viên huỷ tài liệu (<code>rm</code>) — nhân viên không bao giờ thấy dấu <code>*</code>, chỉ huỷ đúng những tờ trên bàn; chạy <code>echo</code> trước chính là đọc danh sách trước khi ký lệnh huỷ. (2) <strong>Hard link (liên kết cứng) vs. Symlink (liên kết tượng trưng)</strong>: dữ liệu thật (inode) là <em>căn phòng chứa hồ sơ</em>; hard link là <em>cánh cửa thứ hai mở thẳng vào đúng căn phòng đó</em>, còn symlink là <em>tấm biển chỉ đường ghi "sang phòng 204"</em> (gỡ cửa phòng 204 thì tấm biển vẫn còn nhưng thành biển chỉ vào hư không). (3) <strong>Deploy nguyên tử</strong>: bày sẵn gian hàng mới cạnh gian hàng cũ, kiểm hàng xong mới xoay đúng một tấm biển "Lối vào chính" trong một tích tắc. (4) <strong><code>tar</code> gói ≠ nén</strong>: <code>tar</code> xếp gọn đồ vào một thùng carton giữ nguyên nhãn dán; còn <code>gzip</code>/<code>zstd</code>/<code>xz</code> hút chân không cả thùng đó một lượt.</p></div>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Nhiệm vụ 1</span><span class="lz-t">Sao lưu &amp; khu tạm giữ</span><span class="lz-d">Chạy <code>mkdir -p</code> lặp không lỗi, so <code>cp -a</code> với <code>cp -r</code>, né bẫy dấu <code>/</code> bằng <code>src/.</code>, gom rác vào <code>.trash/</code> và chặn biến rỗng.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 2</span><span class="lz-t">Thuần hoá glob</span><span class="lz-d">Phân biệt glob với ngoặc nhọn, dùng <code>nullglob</code>, lọc file ẩn + <code>extglob</code>, bắt bẫy glob vs. regex và xoá file tên <code>-rf</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 3</span><span class="lz-t">Truy vấn bằng find</span><span class="lz-d">Dùng <code>-prune</code> bỏ <code>node_modules</code>/<code>.git</code>, ghép <code>-maxdepth</code>/<code>-o</code>/<code>-mtime</code>/<code>-newer</code>, sửa dấu cách bằng <code>-print0 | xargs -0</code>, đo <code>&#92;;</code> vs. <code>+</code>, <code>-print</code> trước <code>-delete</code>.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 4</span><span class="lz-t">Liên kết &amp; tráo nguyên tử</span><span class="lz-d">Soi inode hard link vs. symlink, tìm link treo, gỡ symlink không có <code>/</code>, tráo <code>current</code> nguyên tử sang <code>v2.1</code> rồi quay lui.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 5</span><span class="lz-t">Sửa script phát hành</span><span class="lz-d">Bắt và sửa đủ 4 lỗi thật trong <code>scripts/release-broken.sh</code> (2 lỗi gắn <code>TODO</code>, 2 lỗi không gắn nhãn) tới khi chạy xanh sạch.</span></div>
<div class="lz-step"><span class="lz-k">Nhiệm vụ 6</span><span class="lz-t">Làm chủ tar &amp; zgrep</span><span class="lz-d">Phát hiện bom tar bằng <code>-t</code>, lột lớp bọc bằng <code>--strip-components=1</code>, nén <code>.tar.gz</code> giữ <code>.env</code> và lọc log <code>.gz</code> không cần bung.</span></div>
</div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<p>Làm xong bài lab này, bạn tự tin khẳng định được:</p>
<ul>
<li>Tôi sao lưu cây thư mục bằng <code>cp -a src/. dst/</code> để giữ nguyên dấu thời gian, file ẩn và cấu trúc thư mục giống hệt nhau trên cả macOS BSD lẫn Ubuntu GNU, đồng thời khoá lệnh xoá bằng <code>&#36;{VAR:?}</code> và khu tạm giữ <code>.trash/</code>.</li>
<li>Tôi đoán trước được shell sẽ khai triển gì trước khi lệnh khởi động, tránh vòng lặp lỗi khi glob không khớp bằng <code>nullglob</code>, lọc "trừ ra" bằng <code>extglob</code>, phân biệt glob với regex và xoá an toàn file tên bắt đầu bằng <code>-</code>.</li>
<li>Tôi viết được lệnh <code>find</code> nhanh và an toàn với <code>-prune</code>, ngoặc cho <code>-o</code>, <code>-print0 | xargs -0</code>, gom lô <code>-exec … {} +</code> và thói quen luôn chạy <code>-print</code> trước <code>-delete</code>.</li>
<li>Tôi phân biệt rạch ròi hard link với symlink qua <code>stat</code>, phát hiện symlink treo, và thực hiện phát hành / quay lui nguyên tử mà không tạo link rác bên trong bản cũ.</li>
<li>Tôi kiểm tra mọi kho nén lạ bằng <code>tar -t</code> trước khi bung, dùng <code>--strip-components=1</code> và <code>-C thư_mục .</code> để không bỏ sót <code>.env</code>, và tìm lỗi trực tiếp trong log nén bằng <code>zgrep</code> / <code>gzip -dc</code>.</li>
</ul>
<div class="callout ok"><p><strong>Tiêu chí đạt của cả lab:</strong></p>
<ul>
<li><code>backups/daily/config-a/app.yml</code> giữ đúng giờ <code>2025-09-01 09:00</code> trong khi <code>config-r/app.yml</code> mang giờ hôm nay, và <code>backups/staging/dst-clean/</code> có đầy đủ <code>.env.local</code>.</li>
<li><code>danger-box/-rf</code> đã bị xoá sạch trong khi <code>danger-box/keep.txt</code> còn nguyên; <code>workspace/uploads/stale-cache.tmp</code> đã được dọn còn <code>Bien ban kiem thu.tmp</code> vẫn ở lại phục vụ Nhiệm vụ 5.</li>
<li><code>scripts/release-broken.sh</code> sau khi bạn sửa báo <code>1</code> dòng khớp <code>.env</code> trong <code>staging-backup.tar.gz</code>, liệt kê sạch <code>workspace/uploads/Bien ban kiem thu.tmp</code>, dọn <code>tmp-cache/</code> về <code>0</code> file an toàn, và chuyển <code>srv-labflow/current</code> sang <code>releases/v2.1</code>.</li>
<li><code>unpacked/drop-box/</code> cô lập gọn bom tar, <code>unpacked/v2.1-flat/</code> chứa thẳng <code>bin</code>, <code>config</code>, <code>version.txt</code>, <code>unpacked/restored-ws/</code> có <code>.env</code> và không có <code>node_modules</code>, và <code>zgrep -c ERROR</code> in ra <code>3</code>.</li>
</ul></div>

<h3>🧰 Chuẩn bị</h3>
<p><strong>Chạy được trên cả Ubuntu/WSL2 và macOS:</strong> Mọi khối output mong đợi bên dưới là kết quả chạy thật trên <strong>Ubuntu 26.04 (WSL2)</strong>: <code>bash</code> 5.3, <code>tar</code> 1.35, tài khoản thường, không <code>sudo</code>. Các khối lệnh đó cũng chạy được trên Ubuntu 24.04 và trên <strong>macOS</strong> (<code>/bin/bash</code> 3.2, công cụ BSD). Chỗ nào hai hệ cần tuỳ chọn khác nhau, <code>stat</code> (<code>-c</code> so với <code>-f</code>) và <code>mv</code> (<code>-T</code> so với <code>-h</code>) đã được bọc bằng <code>case "$(uname -s)"</code> để bạn dán nguyên khối. Giờ sửa file, số inode và danh sách thư mục dưới <code>/</code> là của riêng máy bạn nên sẽ khác. Trên macOS, câu báo lỗi và thứ tự tên file cũng có thể khác; từng nhiệm vụ đều ghi rõ khác chỗ nào. Lệnh chỉ có trên Linux được gắn nhãn <strong>🐧 chỉ Linux</strong>.</p>
<p>Nếu terminal trên Mac mở bằng <code>zsh</code> (dấu nhắc kết thúc bằng <code>%</code>), hãy gõ <code>bash</code> trước để các lệnh <code>shopt</code> (<code>nullglob</code>, <code>dotglob</code>, <code>extglob</code>) chạy đúng như bài.</p>

<p><strong>1. Dựng trọn bộ tệp khởi đầu ngay trên máy bạn.</strong> Sao chép và chạy đúng một khối lệnh bên dưới trong terminal — nó tạo thư mục <code>~/lab-lnx-2-setup</code> chứa đủ hai script khởi đầu (<code>release-broken.sh</code> và <code>chuan-bi.sh</code>):</p>
<pre><code class="language-bash">mkdir -p ~/lab-lnx-2-setup &amp;&amp; cd ~/lab-lnx-2-setup

cat &gt; release-broken.sh &lt;&lt;'RELEASE_BROKEN_EOF'
#!/bin/bash
# Script phat hanh BI HONG (co y) cho Nhiem vu 5 — Lab Chuong 2
# Chay thu tu thu muc goc cua lab de nhin 4 loi that, roi tu chan doan va sua!

SCRIPT_DIR="$(cd "$(dirname "$0")" &amp;&amp; pwd)"
LAB_DIR="$(cd "$SCRIPT_DIR/.." &amp;&amp; pwd)"
cd "$LAB_DIR" || exit 1

echo "=== Bat dau phat hanh LabFlow v2.1 ==="

# TODO 1: goi sao luu staging-backup.tar.gz dang thieu file an (.env) — vi sao?
mkdir -p backups
(cd workspace &amp;&amp; tar -czf ../backups/staging-backup.tar.gz --exclude=node_modules *)
echo "So dong .env trong ban sao luu:"
tar -tzf backups/staging-backup.tar.gz | grep -c '&#92;.env$' || true

# Khong phai moi loi deu gan nhan TODO — doc ky output loi o hai buoc duoi:
echo "Liet ke cac file .tmp trong workspace:"
find workspace -name "*.tmp" | xargs ls -1

OLD_CACHE=""
echo "Lenh don cache se chay:"
echo rm -rf "$OLD_CACHE"/*

# TODO 2: cap nhat symlink current sang releases/v2.1 nhung current van dung yen o v2.0!
ln -sf releases/v2.1 srv-labflow/current
echo "current hien tro toi: $(readlink srv-labflow/current)"
echo "Ben trong srv-labflow/releases/v2.0:"
ls -1 srv-labflow/releases/v2.0

echo "=== Ket thuc phat hanh ==="
RELEASE_BROKEN_EOF

cat &gt; chuan-bi.sh &lt;&lt;'CHUAN_BI_EOF'
#!/bin/bash
# Dung moi truong thu hanh co lap cho Lab Chuong 2 (macOS bash 3.2 &amp; Ubuntu bash 5)
# Cach dung: bash chuan-bi.sh [thu-muc-dich]
# Mac dinh: tao thu muc ./lab ngay canh script nay (tren may hoc ban co the truyen ~/lab-lnx-2).

set -eu

SCRIPT_DIR="$(cd "$(dirname "$0")" &amp;&amp; pwd)"
LAB_DIR="&#36;{1:-$SCRIPT_DIR/lab}"

# Rao an toan: khong bao gio xoa /, $HOME hay thu muc ngoai ten lab
case "$LAB_DIR" in
  ""|"/"|"$HOME"|"$HOME/")
    echo "Loi an toan: thu muc dich khong hop le: $LAB_DIR" &gt;&amp;2
    exit 1
    ;;
  */lab|*/lab-lnx-2|lab|lab-lnx-2)
    ;;
  *)
    echo "Loi an toan: ten thu muc dich phai ket thuc bang /lab hoac /lab-lnx-2 (nhan: $LAB_DIR)" &gt;&amp;2
    exit 1
    ;;
esac

if [ -d "$LAB_DIR" ]; then
  rm -rf "&#36;{LAB_DIR:?}"
fi

mkdir -p &#92;
  "$LAB_DIR/config" &#92;
  "$LAB_DIR/logs-pool" &#92;
  "$LAB_DIR/danger-box" &#92;
  "$LAB_DIR/workspace/src/api" &#92;
  "$LAB_DIR/workspace/uploads" &#92;
  "$LAB_DIR/workspace/node_modules/fake-pkg" &#92;
  "$LAB_DIR/workspace/.git" &#92;
  "$LAB_DIR/links-lab/trash-demo" &#92;
  "$LAB_DIR/srv-labflow/releases/v2.0" &#92;
  "$LAB_DIR/srv-labflow/releases/v2.1" &#92;
  "$LAB_DIR/archives" &#92;
  "$LAB_DIR/tmp-cache" &#92;
  "$LAB_DIR/scripts"

# 1. config/ cho Nhiem vu 1 (co file an va mtime co dinh nam 2025)
cat &gt; "$LAB_DIR/config/app.yml" &lt;&lt;'EOF'
service: labflow-api
version: 2.0.0
port: 4000
EOF
touch -t 202509010900 "$LAB_DIR/config/app.yml"

cat &gt; "$LAB_DIR/config/.env.local" &lt;&lt;'EOF'
DB_URL=postgres://labflow@127.0.0.1:5432/labflow_dev
EOF
touch -t 202509010900 "$LAB_DIR/config/.env.local"

printf 'old draft 1&#92;n' &gt; "$LAB_DIR/config/draft-1.tmp"
printf 'old draft 2&#92;n' &gt; "$LAB_DIR/config/draft-2.tmp"

# 2. logs-pool/ va danger-box/ cho Nhiem vu 2 (glob, dotfile, extglob, regex, ten bat dau bang '-')
i=1
while [ "$i" -le 20 ]; do
  num=$(printf '%02d' "$i")
  printf '2026-10-%s INFO labflow ok&#92;n' "$num" &gt; "$LAB_DIR/logs-pool/app-$num.log"
  i=$((i + 1))
done
printf '2026-10-21 WARN manual check&#92;n' &gt; "$LAB_DIR/logs-pool/app-A.log"
printf 'item-01 microscope&#92;n' &gt; "$LAB_DIR/logs-pool/catalog.txt"
printf '# LabFlow Logs Pool&#92;n' &gt; "$LAB_DIR/logs-pool/README.md"
printf 'LOG_RETENTION_DAYS=14&#92;n' &gt; "$LAB_DIR/logs-pool/.env"

printf 'do not treat my name as flags!&#92;n' &gt; "$LAB_DIR/danger-box/-rf"
printf 'safe note inside danger-box&#92;n' &gt; "$LAB_DIR/danger-box/keep.txt"

# 3. workspace/ cho Nhiem vu 3 va 5 (find, -prune, -mtime, dau cach, 250 file trong node_modules)
cat &gt; "$LAB_DIR/workspace/.env" &lt;&lt;'EOF'
NODE_ENV=staging
DATABASE_URL=postgres://labflow:secret@127.0.0.1:5432/labflow
EOF
cat &gt; "$LAB_DIR/workspace/package.json" &lt;&lt;'EOF'
{
  "name": "labflow-api",
  "version": "2.1.0"
}
EOF
printf 'export const version = "2.1.0";&#92;n' &gt; "$LAB_DIR/workspace/src/index.ts"
printf 'export function listLabs() { return []; }&#92;n' &gt; "$LAB_DIR/workspace/src/api/labs.ts"
printf 'export function listLoans() { return []; }&#92;n' &gt; "$LAB_DIR/workspace/src/api/loans.ts"
printf 'ref: refs/heads/main&#92;n' &gt; "$LAB_DIR/workspace/.git/HEAD"
printf 'fake git object&#92;n' &gt; "$LAB_DIR/workspace/.git/fake.ts"

# File lon va file ten co dau cach trong uploads/
dd if=/dev/zero of="$LAB_DIR/workspace/uploads/Bao cao lab 2.pdf" bs=1024 count=4 2&gt;/dev/null
printf 'temporary review file&#92;n' &gt; "$LAB_DIR/workspace/uploads/Bien ban kiem thu.tmp"
printf 'old backup chunk&#92;n' &gt; "$LAB_DIR/workspace/uploads/old-export.bak"
printf 'stale cache temp&#92;n' &gt; "$LAB_DIR/workspace/uploads/stale-cache.tmp"
# Dat mtime cu (nam 2025) cho 2 file de luyen -mtime +2 va -newer
touch -t 202510010800 "$LAB_DIR/workspace/uploads/old-export.bak"
touch -t 202510010800 "$LAB_DIR/workspace/uploads/stale-cache.tmp"

# 250 file trong node_modules de chung minh -prune va so sanh -exec &#92;; vs +
i=1
while [ "$i" -le 250 ]; do
  printf 'module.exports = %d;&#92;n' "$i" &gt; "$LAB_DIR/workspace/node_modules/fake-pkg/mod-$i.js"
  i=$((i + 1))
done
printf 'export type FakeType = string;&#92;n' &gt; "$LAB_DIR/workspace/node_modules/fake-pkg/types.ts"

# 4. links-lab/ va srv-labflow/ cho Nhiem vu 4 va 5 (inode, hard link, symlink, deploy nguyen tu)
printf 'LabFlow v2.1: them booking lock va sua loi upload.&#92;n' &gt; "$LAB_DIR/links-lab/release-notes.txt"
printf 'du lieu quan trong KHONG duoc mat&#92;n' &gt; "$LAB_DIR/links-lab/trash-demo/keep.txt"
ln -s trash-demo "$LAB_DIR/links-lab/link-demo"

printf 'LabFlow v2.0.0 (ban cu)&#92;n' &gt; "$LAB_DIR/srv-labflow/releases/v2.0/version.txt"
printf 'LabFlow v2.1.0 (ban moi)&#92;n' &gt; "$LAB_DIR/srv-labflow/releases/v2.1/version.txt"
ln -s releases/v2.0 "$LAB_DIR/srv-labflow/current"

# 5. tmp-cache/ cho buoc don cache an toan trong Nhiem vu 5
printf 'stale-1&#92;n' &gt; "$LAB_DIR/tmp-cache/cache-1.tmp"
printf 'stale-2&#92;n' &gt; "$LAB_DIR/tmp-cache/cache-2.tmp"

# 6. Kho nen mau cho Nhiem vu 6 (1 bom tar, 1 ban phat hanh co thu muc boc ngoai, 1 file log de gzip)
STAGE="$LAB_DIR/.stage-archives"
mkdir -p "$STAGE/bomb" "$STAGE/rel/labflow-v2.1/bin" "$STAGE/rel/labflow-v2.1/config"

printf 'file 1 tu bom tar&#92;n' &gt; "$STAGE/bomb/readme-drop.txt"
printf 'file 2 tu bom tar&#92;n' &gt; "$STAGE/bomb/notes-drop.txt"
printf 'PORT=4001&#92;n' &gt; "$STAGE/bomb/extra.conf"
tar -czf "$LAB_DIR/archives/incoming-drop.tar.gz" -C "$STAGE/bomb" readme-drop.txt notes-drop.txt extra.conf

printf 'LabFlow v2.1.0 (tu ban phat hanh tar)&#92;n' &gt; "$STAGE/rel/labflow-v2.1/version.txt"
printf '#!/bin/sh&#92;necho "labflow v2.1"&#92;n' &gt; "$STAGE/rel/labflow-v2.1/bin/labflow"
printf 'MODE=staging&#92;n' &gt; "$STAGE/rel/labflow-v2.1/config/staging.env"
tar -czf "$LAB_DIR/archives/labflow-v2.1.tar.gz" -C "$STAGE/rel" labflow-v2.1

rm -rf "&#36;{STAGE:?}"

cat &gt; "$LAB_DIR/archives/staging-api.log" &lt;&lt;'EOF'
2026-10-20T01:00:01Z INFO GET /api/v1/labs 200 12ms
2026-10-20T01:00:05Z ERROR Prisma P1001 Can not reach database server
2026-10-20T01:00:08Z INFO GET /api/v1/loans 200 18ms
2026-10-20T01:00:12Z ERROR Redis ECONNREFUSED 127.0.0.1:6379
2026-10-20T01:00:15Z INFO POST /api/v1/bookings 201 25ms
2026-10-20T01:00:19Z ERROR GET /api/v1/gifs 404 Not Found
EOF

# 7. Script phat hanh BI HONG cho Nhiem vu 5
cp "$SCRIPT_DIR/release-broken.sh" "$LAB_DIR/scripts/release-broken.sh"
chmod +x "$LAB_DIR/scripts/release-broken.sh"

echo "Da dung san tap Lab Chuong 2 tai: $LAB_DIR"
CHUAN_BI_EOF</code></pre>

<p><strong>2. Chạy script dựng sân tập để tạo thư mục cô lập <code>~/lab-lnx-2</code>:</strong></p>
<pre><code class="language-bash">cd ~/lab-lnx-2-setup
bash chuan-bi.sh ~/lab-lnx-2
cd ~/lab-lnx-2</code></pre>
<div class="callout warn"><p><strong>Chạy lại <code>chuan-bi.sh</code> = xoá làm lại từ đầu · Làm đúng thứ tự 1 → 6:</strong> Script <code>chuan-bi.sh</code> chạy <code>rm -rf "&#36;{LAB_DIR:?}"</code> rồi dựng lại <code>~/lab-lnx-2</code>, nên chạy lại nó sẽ <strong>xoá hết kết quả bạn đã làm</strong> — chỉ chạy lại khi bạn cố tình muốn dọn sạch để làm lại từ đầu. Đồng thời hãy <strong>làm đúng thứ tự Nhiệm vụ 1 → 6</strong>: Nhiệm vụ 5 phụ thuộc trạng thái mà Nhiệm vụ 3 (đã xoá <code>workspace/uploads/stale-cache.tmp</code>) và Nhiệm vụ 4 (đã quay lui <code>srv-labflow/current</code> về <code>releases/v2.0</code>) để lại. Nếu bỏ qua nhiệm vụ trước hoặc chạy lại ngang chừng một bước đã xoá file, output sẽ lệch (ví dụ <code>stale-cache.tmp</code> vẫn xuất hiện ở Nhiệm vụ 5, hoặc thiếu <code>release-notes.txt</code> nếu Nhiệm vụ 4 đã chạy qua).</p></div>

<p><strong>3. Kiểm tra đủ công cụ.</strong> Tất cả đều có sẵn trên Ubuntu và macOS. Mỗi công cụ phải in ra một đường dẫn:</p>
<pre><code class="language-bash">command -v find xargs tar gzip zgrep file</code></pre>

<p><strong>Cây thư mục khởi đầu trong <code>~/lab-lnx-2</code>:</strong></p>
<pre><code class="language-text">lab-lnx-2/
├── archives/
│   ├── incoming-drop.tar.gz       # BOM TAR — khong co thu muc boc ngoai! (Nhiem vu 6)
│   ├── labflow-v2.1.tar.gz        # ban phat hanh co thu muc boc labflow-v2.1/ (Nhiem vu 6)
│   └── staging-api.log            # file log de luyen gzip -k va zgrep (Nhiem vu 6)
├── config/
│   ├── .env.local                 # file an, mtime 2025-09-01
│   ├── app.yml                    # mtime 2025-09-01 (Nhiem vu 1)
│   ├── draft-1.tmp
│   └── draft-2.tmp
├── danger-box/
│   ├── -rf                        # ten file bat dau bang dau '-'! (Nhiem vu 2)
│   └── keep.txt
├── links-lab/
│   ├── link-demo -&gt; trash-demo    # symlink tro thu muc (Nhiem vu 4)
│   ├── release-notes.txt          # file goc de thu hard link &amp; symlink (Nhiem vu 4)
│   └── trash-demo/keep.txt
├── logs-pool/
│   ├── .env                       # file an (Nhiem vu 2)
│   ├── README.md
│   ├── app-01.log .. app-20.log   # chuoi log co dem so 0
│   ├── app-A.log                  # hau to khong phai chu so
│   └── catalog.txt                # bay regex cho grep '.log'!
├── scripts/
│   └── release-broken.sh          # script phat hanh BI HONG 4 loi (Nhiem vu 5)
├── srv-labflow/
│   ├── current -&gt; releases/v2.0   # symlink tuong doi de trao nguyen tu (Nhiem vu 4 &amp; 5)
│   └── releases/ (v2.0/, v2.1/)
├── tmp-cache/                     # file cache cu de don an toan (Nhiem vu 5)
└── workspace/
    ├── .env                       # file an ma tar * hay bo sot!
    ├── .git/ (HEAD, fake.ts)      # can bo qua bang -prune (Nhiem vu 3)
    ├── node_modules/fake-pkg/     # 250 file .js + types.ts (-prune &amp; -exec +)
    ├── package.json
    ├── src/ (index.ts, api/labs.ts, api/loans.ts)
    └── uploads/
        ├── Bao cao lab 2.pdf      # 4 KiB, ten co dau cach
        ├── Bien ban kiem thu.tmp  # moi tao, ten co dau cach (lam vo find | xargs!)
        ├── old-export.bak         # mtime thang 10/2025 (-mtime +2)
        └── stale-cache.tmp        # mtime thang 10/2025 (-mtime +2)</code></pre>

<h3>🛠 Các nhiệm vụ</h3>

<h4>Nhiệm vụ 1 — Sao lưu an toàn, bẫy dấu gạch chéo cuối và lưới an toàn khi xoá</h4>
<p><strong>Vì sao làm bước này:</strong> Ghi đè cấu hình trong im lặng, làm mất sạch dấu thời gian gốc khi sao lưu, hoặc để một biến rỗng lọt vào <code>rm -rf "$DIR"/*</code> là những nguyên nhân mất dữ liệu phổ biến nhất (<a href="/courses/linux-bash/learn?lessonSlug=lnx-2-1-tao-chep-chuyen-xoa">Bài 2.1</a>). Đặc biệt, <code>cp -r src/ dst/</code> hành xử <em>trái ngược nhau</em> giữa macOS BSD (chép nội dung bên trong) và Ubuntu GNU (vẫn tạo <code>dst/src</code>), nên bạn cần luyện đúng thói quen <code>cp -a src/. dst/</code> chạy giống nhau ở mọi máy.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
<li>Tạo <code>backups/daily</code> và <code>backups/staging</code> trong một dòng bằng <code>mkdir -p</code> + khai triển ngoặc nhọn (<em>brace expansion</em>), rồi chạy lại đúng lệnh đó lần thứ hai để chứng minh tính <em>idempotent</em> (chạy lại không lỗi, mã thoát <code>0</code>).</li>
<li>Sao lưu <code>config/</code> theo hai cách — <code>cp -r</code> (<code>backups/daily/config-r</code>) và <code>cp -a</code> (<code>backups/daily/config-a</code>) — rồi dùng <code>stat</code> (đã bọc <code>case "$(uname -s)"</code> để chạy được ngay trên cả Ubuntu lẫn macOS) so <code>mtime</code> của <code>app.yml</code> ở cả ba chỗ.</li>
<li>Tái hiện <em>cả hai</em> cái bẫy chép thư mục: đầu tiên chạy <code>cp -r config backups/staging/dst-demo</code> <strong>hai lần</strong> để thấy <code>config/</code> chui lọt vào trong <code>dst-demo/</code>; tiếp đó tạo <code>backups/staging/dst-slash</code> rồi chạy <code>cp -r config/ backups/staging/dst-slash/</code> có dấu gạch chéo cuối ở phía nguồn (trên macOS BSD nó chép thẳng các file bên trong ra ngoài, còn trên Ubuntu GNU nó <em>vẫn</em> tạo thêm thư mục <code>dst-slash/config/</code>!). Cuối cùng tạo <code>backups/staging/dst-clean</code> và chép phần <em>bên trong</em> của <code>config/</code> (gồm cả file ẩn <code>.env.local</code>) theo cách chạy giống hệt nhau trên cả Mac lẫn Ubuntu: <code>cp -a config/. backups/staging/dst-clean/</code>.</li>
<li>Nhìn trước file nháp bằng <code>ls -1 config/*.tmp</code> rồi chuyển sang khu tạm giữ <code>.trash/</code> thay vì <code>rm</code> thẳng tay.</li>
<li>Chứng minh <code>&#36;{CLEAN_DIR:?chua dat CLEAN_DIR}</code> và <code>set -u</code> dừng lệnh <em>trước khi</em> <code>rm</code> kịp chạy khi biến rỗng hoặc chưa đặt (nhớ: <code>rm --preserve-root</code> chỉ chặn <code>/</code>, KHÔNG chặn <code>/*</code>!).</li>
</ol>
<pre><code class="language-bash">cd ~/lab-lnx-2

# 1. mkdir -p + ngoac nhon, chay lap 2 lan de chung minh tinh idempotent
echo "--- 1. mkdir -p + ngoac nhon va tinh idempotent ---"
mkdir -p backups/{daily,staging}
mkdir -p backups/{daily,staging}
echo "exit=$?"
ls -1 backups

# 2. So sanh mtime duoc cp -a giu nguyen so voi cp -r dong dau "bay gio"
echo "--- 2. So sanh mtime giua cp -r va cp -a ---"
cp -r config backups/daily/config-r
cp -a config backups/daily/config-a
case "$(uname -s)" in
  Darwin) stat -f "%Sm  %N" -t "%Y-%m-%d %H:%M" config/app.yml backups/daily/config-r/app.yml backups/daily/config-a/app.yml ;;
  *)      stat --printf="%y  %n&#92;n" config/app.yml backups/daily/config-r/app.yml backups/daily/config-a/app.yml ;;
esac

# 3. Bay dich da ton tai, bay dau gach cheo cuoi (BSD vs. GNU) va dang portable config/.
echo "--- 3. Bay dau gach cheo cuoi &amp; cach chep noi dung portable ---"
cp -r config backups/staging/dst-demo
cp -r config backups/staging/dst-demo     # lan 2: dst-demo da co -&gt; config chui vao ben trong!
echo "Lan 2 (dst-demo da co san -&gt; config chui vao ben trong):"
ls -1 backups/staging/dst-demo

mkdir -p backups/staging/dst-slash
cp -r config/ backups/staging/dst-slash/  # dau / cuoi: macOS BSD chep noi dung, Ubuntu GNU van tao config/!
echo "Chep bang config/ (macOS BSD chep noi dung; Ubuntu GNU van tao config/ ben trong):"
ls -A backups/staging/dst-slash | sort

mkdir -p backups/staging/dst-clean
cp -a config/. backups/staging/dst-clean/ # chay giong het tren CA macOS BSD lan Ubuntu GNU
echo "Chep bang config/. (giu ca .env.local, giong nhau tren BSD va GNU):"
ls -A backups/staging/dst-clean | sort

# 4. Chuyen khu tam giu (.trash) thay vi rm ngay
echo "--- 4. Khu tam giu (.trash) va chot bien rong ---"
ls -1 config/*.tmp
mkdir -p .trash
mv config/*.tmp .trash/
echo "Con lai trong config/:"
ls -A config | sort
echo "Trong .trash/:"
ls -1 .trash | sort

# 5. Chung minh chot bien rong chan dung rm -rf /* truoc khi rm kip khoi dong
echo "--- 5. Chung minh chot bien rong chan rm -rf /* ---"
bash -c 'CLEAN_DIR=""; echo rm -rf "&#36;{CLEAN_DIR:?chua dat CLEAN_DIR}"/*'
bash -c 'set -u; echo rm -rf "$UNSET_DIR"/*'</code></pre>
<p><strong>Output mong đợi</strong> (chạy thật trên Ubuntu 26.04; các dòng dạng <code>--- n. … ---</code> do lệnh <code>echo</code> trong khối in ra, gõ lẻ từng lệnh thì bạn không thấy chúng. Trên macOS: giờ chỉ hiện tới phút, <code>dst-slash</code> in bốn file bên trong thay vì <code>config</code>, và hai câu báo lỗi cuối không có <code>line 1:</code>):</p>
<div class="out">--- 1. mkdir -p + ngoac nhon va tinh idempotent ---
exit=0
daily
staging
--- 2. So sanh mtime giua cp -r va cp -a ---
2025-09-01 09:00:00.000000000 +0700  config/app.yml
2026-12-30 13:39:11.120587740 +0700  backups/daily/config-r/app.yml
2025-09-01 09:00:00.000000000 +0700  backups/daily/config-a/app.yml
--- 3. Bay dau gach cheo cuoi &amp; cach chep noi dung portable ---
Lan 2 (dst-demo da co san -&gt; config chui vao ben trong):
app.yml
config
draft-1.tmp
draft-2.tmp
Chep bang config/ (macOS BSD chep noi dung; Ubuntu GNU van tao config/ ben trong):
config
Chep bang config/. (giu ca .env.local, giong nhau tren BSD va GNU):
.env.local
app.yml
draft-1.tmp
draft-2.tmp
--- 4. Khu tam giu (.trash) va chot bien rong ---
config/draft-1.tmp
config/draft-2.tmp
Con lai trong config/:
.env.local
app.yml
Trong .trash/:
draft-1.tmp
draft-2.tmp
--- 5. Chung minh chot bien rong chan rm -rf /* ---
bash: line 1: CLEAN_DIR: chua dat CLEAN_DIR
bash: line 1: UNSET_DIR: unbound variable</div>
<p><strong><code>mv -n</code> không giống nhau ở mọi máy:</strong> khi đích đã tồn tại, Ubuntu 26.04 và macOS lặng lẽ bỏ qua rồi trả mã <code>0</code>, còn Ubuntu 24.04 (GNU coreutils 9.4) in <code>not replacing …</code> và trả mã <code>1</code>, làm dừng script đang bật <code>set -e</code>. Vì vậy đừng dựa vào mã thoát của <code>mv -n</code>, hãy kiểm <code>[ -e đích ]</code> trước. Ubuntu còn có <code>cp --backup=numbered</code>, gói cài thêm <code>trash-cli</code> (<code>trash-put</code>/<code>trash-restore</code>), và <code>tail -F</code> để theo dõi log xuyên qua các lần xoay vòng.</p>
<p><strong>Đạt khi:</strong> Lần chạy thứ hai của <code>mkdir -p</code> trả <code>exit=0</code>; <code>config-a/app.yml</code> giữ đúng <code>2025-09-01 09:00</code> còn <code>config-r/app.yml</code> mang giờ hôm nay; bạn tận mắt thấy <code>cp -r config/ backups/staging/dst-slash/</code> lệch nhau giữa BSD (4 file bên trong) và GNU (thư mục <code>config/</code>) trong khi <code>backups/staging/dst-clean/</code> luôn chứa đủ <code>.env.local</code> và các file bên trong trên cả hai hệ; <code>config/</code> không còn file <code>.tmp</code> nào và cả hai file nằm trong <code>.trash/</code>; và hai lệnh thử biến rỗng đều báo lỗi dừng lại thay vì in <code>rm -rf /*</code>.</p>

<h4>Nhiệm vụ 2 — Thuần hoá glob: shell khai triển, ngoặc nhọn vs. glob, <code>nullglob</code>, dotfile, <code>extglob</code>, dấu nháy và bẫy dấu <code>-</code></h4>
<p><strong>Vì sao làm bước này:</strong> Lệnh <code>rm</code> chưa bao giờ nhìn thấy dấu <code>*</code> — chính <em>shell</em> khai triển glob (mẫu tên file) thành danh sách đường dẫn thật trước khi gọi lệnh (<a href="/courses/linux-bash/learn?lessonSlug=lnx-2-2-glob-ky-tu-dai-dien">Bài 2.2</a>). Hiểu sai glob không khớp làm hỏng vòng lặp <code>for</code>, quên cơ chế file ẩn làm rơi <code>.env</code>, nhầm glob với regex làm chọn nhầm file, quên dấu nháy quanh <code>find -name *.ts</code> làm nổ lệnh ngay khi thư mục hiện tại có nhiều file khớp, còn một file tên <code>-rf</code> biến <code>rm *</code> thành xoá đệ quy không hỏi.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
<li>Trong <code>logs-pool/</code>, dùng <code>echo</code> xem trước kết quả của <code>app-0?.log</code>, <code>app-0[1-5].log</code>, <code>app-[!0-9]*.log</code> và lớp POSIX <code>app-[[:digit:]][[:digit:]].log</code> (đếm bằng <code>wc -w | tr -d ' '</code>). Sau đó chạy <code>echo preview-{01..03}.tmp</code> để chứng minh ngoặc nhọn sinh chuỗi thuần tuý dù chẳng có file <code>.tmp</code> nào trên đĩa. <em>Khác biệt phiên bản bash:</em> <code>/bin/bash</code> 3.2 trên macOS in <code>preview-1.tmp preview-2.tmp preview-3.tmp</code> (chưa có đệm số 0), còn bash 5.2 trên Ubuntu/WSL in <code>preview-01.tmp preview-02.tmp preview-03.tmp</code>.</li>
<li>Chạy vòng lặp <code>for f in *.csv</code> ở trạng thái mặc định để tự thấy chuỗi nguyên văn <code>*.csv</code> lọt vào vòng lặp, rồi bật <code>shopt -s nullglob</code> để vòng lặp chạy đúng <strong>0 lượt</strong> (nhớ: <code>shopt -s failglob</code> báo lỗi ngay khi gõ tay, còn <code>zsh</code> mặc định báo <code>no matches found</code>).</li>
<li>So <code>echo *</code> (bỏ qua <code>.env</code>) với <code>echo .[!.]*</code> (chạy an toàn trên cả bash 3.2 — nơi <code>.*</code> vẫn khớp <code>.</code> và <code>..</code> — lẫn bash 5.2 có sẵn <code>globskipdots</code>). Tiếp đó bật <code>shopt -s extglob</code> ở <strong>một dòng riêng phía trước</strong> rồi chạy <code>echo !(*.log)</code> trước và sau khi bật <code>shopt -s dotglob</code>. (Nhớ: <code>globstar</code> <code>**</code> chỉ có từ bash 4+/Ubuntu 5.2 và zsh, không có trên <code>/bin/bash</code> 3.2 của Mac — muốn đệ quy chạy ở mọi nơi thì dùng <code>find</code>.)</li>
<li>So trực tiếp glob với regex (biểu thức chính quy): chạy <code>ls -1 | grep '.log'</code> (nhìn <code>catalog.txt</code> bị khớp nhầm vì dấu <code>.</code> trong regex là ký tự bất kỳ và không có neo!) đối chiếu với <code>ls -1 | grep -E '&#92;.log$'</code>.</li>
<li>Thực hành <strong>chặn khai triển bằng dấu nháy</strong>: ngay trong <code>logs-pool/</code>, so <code>echo "*.log"</code> (in nguyên chữ <code>*.log</code>) với <code>echo *.log | wc -w | tr -d ' '</code> (khai triển thành 21 tên file). Sau đó vào <code>workspace/src/api/</code> (nơi có sẵn <em>hai</em> file <code>.ts</code> là <code>labs.ts</code> và <code>loans.ts</code>) rồi chạy thử <code>find . -name *.ts</code> thiếu nháy để tự thấy shell khai triển làm hỏng lệnh <code>find</code>, rồi đối chiếu với bản bọc nháy đúng <code>find . -name "*.ts" | sort</code>.</li>
<li>Vào <code>danger-box/</code> và xoá an toàn file tên <code>-rf</code> bằng <code>rm -- -rf</code> (hoặc <code>rm ./-rf</code>) mà vẫn giữ nguyên <code>keep.txt</code>.</li>
</ol>
<pre><code class="language-bash">cd ~/lab-lnx-2/logs-pool

# 1. Ky tu dai dien (?, [...], [!0-9], lop POSIX) so voi ngoac nhon
echo "--- 1. Shell khai trien glob vs ngoac nhon ---"
echo app-0?.log
echo app-0[1-5].log
echo app-[!0-9]*.log
echo app-[[:digit:]][[:digit:]].log | wc -w | tr -d ' '
echo preview-{01..03}.tmp

# 2. Glob khong khop: mac dinh cua bash so voi nullglob
echo "--- 2. Glob khong khop: mac dinh vs nullglob ---"
for f in *.csv; do echo "mac-dinh: $f"; done

shopt -s nullglob
for f in *.csv; do echo "nullglob: $f"; done
echo "vong lap nullglob ket thuc (0 luot)"
shopt -u nullglob

# 3. File an (dotfile) va extglob !(*.log) — shopt BAT BUOC nam o dong truoc!
echo "--- 3. File an (dotfile) va extglob !(*.log) ---"
echo "Chi * (khong thay .env):"
echo *
echo "Chi .[!.]* (bo qua . va .. tren ca bash 3.2 lan 5.2):"
echo .[!.]*

shopt -s extglob
echo "extglob !(*.log) — chua bat dotglob:"
echo !(*.log)
shopt -s dotglob
echo "extglob !(*.log) — da bat dotglob:"
echo !(*.log)
shopt -u dotglob extglob

# 4. Glob so voi Regex: dau '.' trong grep khop nham catalog.txt!
echo "--- 4. Glob vs Regex (grep) ---"
echo "grep '.log' (khop nham catalog.txt):"
ls -1 | grep '.log' | tail -n 3
echo "grep -E '&#92;.log$' (neo cuoi, dung):"
ls -1 | grep -E '&#92;.log$' | tail -n 3

# 5. Chan khai trien cua shell bang dau nhay: echo "*.log" vs. *.log va find -name *.ts
echo "--- 5. Chan khai trien bang dau nhay: echo va find -name ---"
echo "Co nhay (shell khong khai trien):"
echo "*.log"
echo "Khong nhay (shell khai trien thanh 21 file .log):"
echo *.log | wc -w | tr -d ' '

cd ~/lab-lnx-2/workspace/src/api
echo "find . -name *.ts thieu nhay (vo khi cwd co nhieu file .ts):"
find . -name *.ts
echo 'find . -name "*.ts" co nhay (dung):'
find . -name "*.ts" | sort

# 6. Xoa an toan ten file bat dau bang '-' trong danger-box/
echo "--- 6. Ten file bat dau bang '-' trong danger-box/ ---"
cd ~/lab-lnx-2/danger-box
ls -1
rm -- -rf
echo "Sau khi xoa bang rm -- -rf:"
ls -1</code></pre>
<p><strong>Output mong đợi</strong> (chạy thật trên Ubuntu 26.04 với <code>LANG=C.UTF-8</code>, chữ hoa <code>README.md</code> xếp đầu; với <code>en_US.UTF-8</code> hoặc trên macOS nó có thể xuống cuối. Trên macOS, bash 3.2 in <code>preview-1.tmp preview-2.tmp preview-3.tmp</code>, còn <code>find</code> báo <code>find: loans.ts: unknown primary or operator</code>):</p>
<div class="out">--- 1. Shell khai trien glob vs ngoac nhon ---
app-01.log app-02.log app-03.log app-04.log app-05.log app-06.log app-07.log app-08.log app-09.log
app-01.log app-02.log app-03.log app-04.log app-05.log
app-A.log
20
preview-01.tmp preview-02.tmp preview-03.tmp
--- 2. Glob khong khop: mac dinh vs nullglob ---
mac-dinh: *.csv
vong lap nullglob ket thuc (0 luot)
--- 3. File an (dotfile) va extglob !(*.log) ---
Chi * (khong thay .env):
README.md app-01.log app-02.log app-03.log app-04.log app-05.log app-06.log app-07.log app-08.log app-09.log app-10.log app-11.log app-12.log app-13.log app-14.log app-15.log app-16.log app-17.log app-18.log app-19.log app-20.log app-A.log catalog.txt
Chi .[!.]* (bo qua . va .. tren ca bash 3.2 lan 5.2):
.env
extglob !(*.log) — chua bat dotglob:
README.md catalog.txt
extglob !(*.log) — da bat dotglob:
.env README.md catalog.txt
--- 4. Glob vs Regex (grep) ---
grep '.log' (khop nham catalog.txt):
app-20.log
app-A.log
catalog.txt
grep -E '&#92;.log$' (neo cuoi, dung):
app-19.log
app-20.log
app-A.log
--- 5. Chan khai trien bang dau nhay: echo va find -name ---
Co nhay (shell khong khai trien):
*.log
Khong nhay (shell khai trien thanh 21 file .log):
21
find . -name *.ts thieu nhay (vo khi cwd co nhieu file .ts):
find: paths must precede expression: &#96;loans.ts'
find: possible unquoted pattern after predicate &#96;-name'?
find . -name "*.ts" co nhay (dung):
./labs.ts
./loans.ts
--- 6. Ten file bat dau bang '-' trong danger-box/ ---
-rf
keep.txt
Sau khi xoa bang rm -- -rf:
keep.txt</div>
<p><strong>Đạt khi:</strong> <code>app-[[:digit:]][[:digit:]].log</code> đếm đúng <code>20</code> file; sau khi bật <code>nullglob</code> vòng lặp <code>*.csv</code> chạy <code>0</code> lượt; <code>extglob</code> in <code>catalog.txt</code> và <code>README.md</code> khi tắt <code>dotglob</code> và thêm <code>.env</code> khi bật <code>dotglob</code>; <code>grep -E '&#92;.log$'</code> loại sạch <code>catalog.txt</code>; <code>echo "*.log"</code> in nguyên chữ <code>*.log</code> so với <code>21</code> khi không nháy, còn <code>find . -name "*.ts"</code> trả về <code>./labs.ts</code> và <code>./loans.ts</code> sau khi bản thiếu nháy báo lỗi; và <code>danger-box/</code> chỉ còn lại <code>keep.txt</code>.</p>

<h4>Nhiệm vụ 3 — Truy vấn và dọn <code>workspace/</code> bằng <code>find</code>: <code>-prune</code>, <code>-maxdepth</code>, <code>-mtime</code>/<code>-newer</code>, <code>xargs -0</code> và <code>-exec +</code></h4>
<p><strong>Vì sao làm bước này:</strong> Glob chỉ nhìn trong một thư mục, còn <code>find</code> là cả một ngôn ngữ truy vấn hệ thống file tính từ trái sang phải có ngắt mạch (<em>short-circuit</em>) (<a href="/courses/linux-bash/learn?lessonSlug=lnx-2-3-find">Bài 2.3</a>). Tỉa <code>node_modules</code> bằng <code>-prune</code> giúp tìm nhanh hơn hơn 10 lần (Bài 2.3 đo thật 4,1 s → 0,3 s trên 62.000 file), gom lô bằng <code>+</code> thay <code>&#92;;</code> nhanh hơn khoảng 100 lần (Bài 2.3 đo thật 3 s → 0,03 s trên 5.000 file), còn cặp <code>-print0 | xargs -0</code> là cách duy nhất tách tên file chứa dấu cách không bao giờ nhầm.</p>

<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Đường dẫn xuất phát (luôn ghi rõ)</div><div class="lz-nsub">Viết <code>find workspace …</code> hay <code>find . …</code> — GNU tự hiểu là <code>.</code>, nhưng <code>find</code> BSD trên macOS báo lỗi ngay nếu thiếu.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tuỳ chọn vị trí đặt đầu tiên</div><div class="lz-nsub">Đặt <code>-maxdepth 2</code> <em>trước</em> mọi phép thử; đặt sau sẽ bị GNU <code>find</code> cảnh báo và làm người đọc hiểu sai phạm vi.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Phép thử &amp; logic (ngắt mạch trái → phải)</div><div class="lz-nsub">Mặc định nối bằng VÀ; phép HOẶC <code>-o</code> bắt buộc bọc ngoặc <code>&#92;( … -o … &#92;)</code>; luôn bọc nháy <code>-name "*.ts"</code>; tỉa thư mục rác bằng <code>-prune -o</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Hành động đặt cuối cùng</div><div class="lz-nsub"><code>-prune</code>/<code>-delete</code>/<code>-exec</code> làm biến mất <code>-print</code> ngầm định. Luôn chạy <code>-print</code> trước rồi mới thay bằng <code>-delete</code>!</div></div></div>
</div>

<p><strong>Việc phải làm:</strong></p>
<ol>
<li>Tìm toàn bộ file mã nguồn <code>.ts</code> trong <code>workspace/</code> mà bỏ qua hoàn toàn <code>node_modules</code> và <code>.git</code> bằng <code>-prune</code> (nhớ thêm <code>-print</code> ở cuối, nếu không đường dẫn bị tỉa sẽ lọt ra!).</li>
<li>Thực hành <code>-maxdepth 2</code> đặt <em>trước</em> phép thử kết hợp <code>-o</code> có ngoặc (tìm <code>package.json</code> và <code>.env</code>), lọc theo cỡ (<code>-size +1k</code>), tìm file cũ với <code>-mtime +2</code> (đếm theo chu kỳ 24 giờ trọn), và tạo mốc thời gian khả chuyển bằng <code>touch -t 202601010000 .moc-2026</code> + <code>-newer</code> (xong xoá <code>.moc-2026</code>).</li>
<li>Tái hiện lỗi vỡ tên có dấu cách bằng <code>find workspace/uploads -type f -name "*.tmp" | xargs ls -1</code>, rồi sửa triệt để bằng <code>-print0 | xargs -0</code>.</li>
<li>Chứng minh tại sao <code>-exec … {} +</code> bỏ xa <code>-exec … {} &#92;;</code> trên 250 file trong <code>workspace/node_modules</code>: đếm số tiến trình <code>sh</code> được khởi chạy với <code>&#92;;</code> (250 tiến trình) so với số tên file mà <strong>1 tiến trình</strong> <code>sh</code> nhận được với <code>+</code> (cả 250 tên một lượt).</li>
<li>Giữ đúng thói quen vàng: in danh sách file <code>.tmp</code> cũ hơn 2 ngày bằng <code>-print</code> trước, xác nhận chỉ có <code>stale-cache.tmp</code> (giữ lại <code>Bien ban kiem thu.tmp</code>!), rồi mới đổi <code>-print</code> thành <code>-delete</code> ở cuối lệnh.</li>
</ol>
<pre><code class="language-bash">cd ~/lab-lnx-2

# 1. Tim file .ts bang -prune bo qua node_modules va .git (nho -print o cuoi!)
echo "--- 1. Tim file .ts bang -prune (bo qua node_modules va .git) ---"
find workspace &#92;( -name node_modules -o -name .git &#92;) -prune -o -type f -name "*.ts" -print | sort

# 2. -maxdepth TRUOC phep thu, ghep -o co ngoac, -size, -mtime +2 va -newer
echo "--- 2. -maxdepth truoc phep thu, ghep -o co ngoac, -size va -mtime +2 ---"
find workspace -maxdepth 2 -type f &#92;( -name "*.json" -o -name ".env" &#92;) | sort
echo "File lon hon 1 KiB trong uploads/:"
find workspace/uploads -type f -size +1k | sort
echo "File cu hon 2 ngay (-mtime +2) trong uploads/:"
find workspace/uploads -type f -mtime +2 | sort

# Tao moc thoi gian kha chuyen (chay duoc tren CA macOS BSD lan Ubuntu GNU):
echo "Dung moc thoi gian voi -newer (touch -t portable):"
touch -t 202601010000 .moc-2026
find workspace/uploads -type f -newer .moc-2026 | sort
rm -f .moc-2026

# 3. Ten file co dau cach: find | xargs (vo) so voi -print0 | xargs -0 (dung)
echo "--- 3. Ten file co dau cach: find | xargs (vo) vs -print0 | xargs -0 (dung) ---"
echo "Cach VO (thieu -print0/-0):"
find workspace/uploads -type f -name "*.tmp" | xargs ls -1
echo "Cach DUNG (-print0 | xargs -0):"
find workspace/uploads -type f -name "*.tmp" -print0 | xargs -0 ls -1 | sort
# Luu y: tren Ubuntu/WSL (GNU xargs), them -r (xargs -0 -r ...) de dau vao rong khong chay gi.

# 4. Dem so tien trinh khoi chay: -exec &#92;; (250 tien trinh) so voi -exec + (1 tien trinh)
echo "--- 4. So so lan khoi chay tien trinh: -exec &#92;; vs -exec + (250 file trong node_modules) ---"
count_semi=$(find workspace/node_modules -type f -name "*.js" -exec sh -c 'echo $#' _ {} &#92;; | wc -l | tr -d ' ')
count_plus=$(find workspace/node_modules -type f -name "*.js" -exec sh -c 'echo $#' _ {} +)
echo "So tien trinh voi &#92;;: $count_semi (moi tien trinh 1 file)"
echo "So file trong 1 tien trinh voi +: $count_plus"

# 5. Thoi quen vang: chay -print TRUOC, doc ky, ROI MOI thay bang -delete o CUOI
echo "--- 5. Thoi quen vang: -print truoc, roi moi -delete o cuoi ---"
echo "Danh sach .tmp cu hon 2 ngay (xem truoc bang -print):"
find workspace/uploads -type f -name "*.tmp" -mtime +2 -print
find workspace/uploads -type f -name "*.tmp" -mtime +2 -delete
echo "Con lai trong workspace/uploads/ sau khi xoa:"
ls -1 workspace/uploads | sort</code></pre>
<p><strong>Output mong đợi</strong> (chạy thật trên Ubuntu 26.04; <code>find</code> không hứa hẹn thứ tự nào nếu bạn không thêm <code>| sort</code>. Trên macOS bốn dòng lỗi có dạng <code>ls: ban: No such file or directory</code>):</p>
<div class="out">--- 1. Tim file .ts bang -prune (bo qua node_modules va .git) ---
workspace/src/api/labs.ts
workspace/src/api/loans.ts
workspace/src/index.ts
--- 2. -maxdepth truoc phep thu, ghep -o co ngoac, -size va -mtime +2 ---
workspace/.env
workspace/package.json
File lon hon 1 KiB trong uploads/:
workspace/uploads/Bao cao lab 2.pdf
File cu hon 2 ngay (-mtime +2) trong uploads/:
workspace/uploads/old-export.bak
workspace/uploads/stale-cache.tmp
Dung moc thoi gian voi -newer (touch -t portable):
workspace/uploads/Bao cao lab 2.pdf
workspace/uploads/Bien ban kiem thu.tmp
--- 3. Ten file co dau cach: find | xargs (vo) vs -print0 | xargs -0 (dung) ---
Cach VO (thieu -print0/-0):
ls: cannot access 'workspace/uploads/Bien': No such file or directory
ls: cannot access 'ban': No such file or directory
ls: cannot access 'kiem': No such file or directory
ls: cannot access 'thu.tmp': No such file or directory
workspace/uploads/stale-cache.tmp
Cach DUNG (-print0 | xargs -0):
workspace/uploads/Bien ban kiem thu.tmp
workspace/uploads/stale-cache.tmp
--- 4. So so lan khoi chay tien trinh: -exec &#92;; vs -exec + (250 file trong node_modules) ---
So tien trinh voi &#92;;: 250 (moi tien trinh 1 file)
So file trong 1 tien trinh voi +: 250
--- 5. Thoi quen vang: -print truoc, roi moi -delete o cuoi ---
Danh sach .tmp cu hon 2 ngay (xem truoc bang -print):
workspace/uploads/stale-cache.tmp
Con lai trong workspace/uploads/ sau khi xoa:
Bao cao lab 2.pdf
Bien ban kiem thu.tmp
old-export.bak</div>
<p><strong>Đạt khi:</strong> <code>-prune</code> chỉ trả về đúng 3 file dưới <code>workspace/src/</code> (không dính file nào từ <code>node_modules/</code> hay <code>.git/</code>); <code>-print0 | xargs -0</code> in trọn <code>workspace/uploads/Bien ban kiem thu.tmp</code> trên một dòng; <code>&#92;;</code> tạo <code>250</code> tiến trình còn <code>+</code> gom cả <code>250</code> đường dẫn vào <code>1</code> tiến trình; và <code>workspace/uploads/</code> còn nguyên <code>Bao cao lab 2.pdf</code>, <code>Bien ban kiem thu.tmp</code>, <code>old-export.bak</code> trong khi <code>stale-cache.tmp</code> đã sạch.</p>

<h4>Nhiệm vụ 4 — Hard link, symlink, phát hiện link treo và deploy nguyên tử <code>releases/current</code></h4>
<p><strong>Vì sao làm bước này:</strong> Hiểu rằng tên file chỉ là một mục thư mục trỏ vào số inode giúp bạn hiểu thông suốt từ hard link, symlink treo, <code>mv</code> tức thì cho tới deploy không gián đoạn (<em>zero-downtime atomic deploy</em>) (<a href="/courses/linux-bash/learn?lessonSlug=lnx-2-4-lien-ket-va-nen">Bài 2.4</a>). Chỉ một dấu gạch chéo thừa (<code>rm -r link/</code>) hay quên một chữ <code>-n</code> (<code>ln -sf</code>) là đủ gây sự cố production thật.</p>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Mục thư mục</span><span class="lz-v">Nối một cái tên với một số inode: <code>release-notes.txt</code> và <code>release-notes.hard</code> cùng trỏ vào <em>một</em> inode (số liên kết = 2).</span></div>
<div class="lz-layer"><span class="lz-k">Symlink (loại l)</span><span class="lz-v">Có inode riêng tí hon chứa chuỗi đường dẫn (<code>release-notes.txt</code>, dài đúng 17 byte). Đích mất là nó thành <em>link treo (dangling link)</em>.</span></div>
<div class="lz-layer"><span class="lz-k">Inode</span><span class="lz-v">Giữ siêu dữ liệu (cỡ, quyền, thời gian, số liên kết) và con trỏ tới khối dữ liệu — KHÔNG lưu tên file.</span></div>
<div class="lz-layer"><span class="lz-k">Tráo nguyên tử</span><span class="lz-v"><code>ln -sfn releases/v2.1 current.new</code> + <code>mv -T</code> (GNU) / <code>mv -h</code> (BSD) gọi đúng một lời gọi nhân <code>rename()</code> nguyên tử: người đọc thấy hoặc <code>v2.0</code> hoặc <code>v2.1</code>, không bao giờ thấy đường dẫn mất hút.</span></div>
</div>

<p><strong>Việc phải làm:</strong></p>
<ol>
<li>Trong <code>links-lab/</code>, tạo một hard link (<code>ln release-notes.txt release-notes.hard</code>) và một symlink (<code>ln -s release-notes.txt release-notes.sym</code>). Soi bằng <code>stat</code>: xác nhận hard link có cùng số inode và <code>links=2</code>, còn symlink có inode riêng và kích thước đúng <code>17</code> byte (độ dài chuỗi <code>release-notes.txt</code>).</li>
<li>Thử tạo hard link trỏ vào thư mục <code>trash-demo</code> để tận mắt thấy nhân từ chối.</li>
<li>Xoá <code>release-notes.txt</code> bằng <code>rm</code>. Kiểm chứng <code>cat release-notes.hard</code> vẫn đọc bình thường còn <code>cat release-notes.sym</code> báo lỗi, rồi tìm link treo theo cách chạy được trên cả BSD lẫn GNU: <code>find -L . -maxdepth 1 -type l</code> (trên Ubuntu GNU dùng thêm được <code>find . -xtype l</code>).</li>
<li>Gỡ symlink <code>link-demo</code> <strong>không kèm</strong> dấu gạch chéo cuối (<code>rm link-demo</code>) và xác nhận <code>trash-demo/keep.txt</code> vẫn nguyên vẹn. (Tuyệt đối không gõ <code>rm -r link-demo/</code> có dấu gạch chéo cuối — phím Tab rất hay tự thêm dấu <code>/</code>, và <code>rm -r</code> sẽ xoá sạch nội dung thư mục thật!)</li>
<li>Tại <code>~/lab-lnx-2</code>, tráo nguyên tử <code>srv-labflow/current</code> từ <code>releases/v2.0</code> sang <code>releases/v2.1</code> bằng <code>ln -sfn</code> + <code>mv -h</code> (macOS BSD) hoặc <code>mv -T</code> (Ubuntu GNU). Kiểm bằng <code>readlink</code> và <code>cat</code>, rồi <strong>quay lui nguyên tử về <code>releases/v2.0</code></strong> để <code>srv-labflow/</code> sẵn sàng cho Nhiệm vụ 5.</li>
</ol>
<pre><code class="language-bash">cd ~/lab-lnx-2/links-lab

# 1. Tao hard link va symlink, roi so inode + so lien ket
echo "--- 1. Tao hard link va symlink, soi inode + so lien ket ---"
ln release-notes.txt release-notes.hard
ln -s release-notes.txt release-notes.sym
case "$(uname -s)" in
  Darwin) stat -f "inode=%i  links=%l  size=%z  name=%N%SY" release-notes.txt release-notes.hard release-notes.sym ;;
  *)      stat -c "inode=%i  links=%h  size=%s  name=%N" release-notes.txt release-notes.hard release-notes.sym ;;
esac

# 2. Chung minh kernel cam tao hard link toi thu muc
echo "--- 2. Thu tao hard link toi thu muc (kernel tu choi) ---"
ln trash-demo trash-hard

# 3. Xoa ten goc: hard link van doc duoc, symlink thanh link treo
echo "--- 3. Xoa ten goc: hard link con song, symlink thanh link treo ---"
rm release-notes.txt
cat release-notes.hard
cat release-notes.sym
# Tim link treo (chay duoc CA BSD lan GNU); tren Ubuntu GNU dung them duoc: find . -xtype l
echo "Tim link treo (chay duoc ca BSD lan GNU):"
find -L . -maxdepth 1 -type l

# 4. Go symlink tro thu muc KHONG co dau gach cheo cuoi
echo "--- 4. Go symlink KHONG co dau gach cheo cuoi (giu nguyen thu muc that) ---"
rm link-demo
echo "trash-demo/keep.txt van nguyen:"
cat trash-demo/keep.txt

# 5. Phat hanh nguyen tu len v2.1, roi quay lui ve v2.0
echo "--- 5. Deploy nguyen tu len v2.1 roi quay lui ve v2.0 ---"
cd ~/lab-lnx-2
echo "Ban dau: $(readlink srv-labflow/current) -&gt; $(cat srv-labflow/current/version.txt)"

ln -sfn releases/v2.1 srv-labflow/current.new
case "$(uname -s)" in
  Darwin) mv -h srv-labflow/current.new srv-labflow/current ;;
  *)      mv -T srv-labflow/current.new srv-labflow/current ;;
esac
echo "Sau khi phat hanh: $(readlink srv-labflow/current) -&gt; $(cat srv-labflow/current/version.txt)"

# Quay lui ve v2.0 (dong thoi dua srv-labflow ve trang thai san sang cho Nhiem vu 5):
ln -sfn releases/v2.0 srv-labflow/current.new
case "$(uname -s)" in
  Darwin) mv -h srv-labflow/current.new srv-labflow/current ;;
  *)      mv -T srv-labflow/current.new srv-labflow/current ;;
esac
echo "Sau khi quay lui: $(readlink srv-labflow/current) -&gt; $(cat srv-labflow/current/version.txt)"</code></pre>
<p><strong>Output mong đợi</strong> (chạy thật trên Ubuntu 26.04; số inode trên máy bạn sẽ khác. Trên macOS, <code>ln</code> báo <code>Is a directory</code> thay cho <code>hard link not allowed for directory</code>):</p>
<div class="out">--- 1. Tao hard link va symlink, soi inode + so lien ket ---
inode=128693  links=2  size=51  name='release-notes.txt'
inode=128693  links=2  size=51  name='release-notes.hard'
inode=128429  links=1  size=17  name='release-notes.sym' -&gt; 'release-notes.txt'
--- 2. Thu tao hard link toi thu muc (kernel tu choi) ---
ln: trash-demo: hard link not allowed for directory
--- 3. Xoa ten goc: hard link con song, symlink thanh link treo ---
LabFlow v2.1: them booking lock va sua loi upload.
cat: release-notes.sym: No such file or directory
Tim link treo (chay duoc ca BSD lan GNU):
./release-notes.sym
--- 4. Go symlink KHONG co dau gach cheo cuoi (giu nguyen thu muc that) ---
trash-demo/keep.txt van nguyen:
du lieu quan trong KHONG duoc mat
--- 5. Deploy nguyen tu len v2.1 roi quay lui ve v2.0 ---
Ban dau: releases/v2.0 -&gt; LabFlow v2.0.0 (ban cu)
Sau khi phat hanh: releases/v2.1 -&gt; LabFlow v2.1.0 (ban moi)
Sau khi quay lui: releases/v2.0 -&gt; LabFlow v2.0.0 (ban cu)</div>
<p><strong>Đạt khi:</strong> <code>release-notes.txt</code> và <code>release-notes.hard</code> có cùng số inode và <code>links=2</code>; <code>release-notes.sym</code> khác inode và nặng <code>17</code> byte; <code>find -L . -maxdepth 1 -type l</code> trả về <code>./release-notes.sym</code>; <code>trash-demo/keep.txt</code> còn nguyên sau <code>rm link-demo</code>; và <code>srv-labflow/current</code> chuyển sang <code>releases/v2.1</code> rồi quay lui về <code>releases/v2.0</code> trơn tru.</p>

<h4>Nhiệm vụ 5 — Bắt lỗi &amp; sửa sự cố thật: 4 cái bẫy Chương 2 trong <code>scripts/release-broken.sh</code></h4>
<p><strong>Vì sao làm bước này:</strong> Đọc và vá một script phát hành bị lỗi của đồng đội trước khi nó chạy trên VPS là kỹ năng đi làm đáng giá nhất. <code>scripts/release-broken.sh</code> gài đúng bốn cái bẫy thật tương ứng bốn bài Chương 2 (2.1–2.4) — và giống hệt ngoài đời, <strong>chỉ có hai lỗi được đánh dấu <code># TODO</code>, còn hai lỗi cố ý không gắn nhãn</strong> để bạn tự đọc output lỗi và chẩn đoán.</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
<li>Đứng tại <code>~/lab-lnx-2</code>, chạy <code>bash scripts/release-broken.sh</code> và đọc kỹ <strong>từng dòng output</strong>. Bắt cho ra đủ <strong>4 triệu chứng</strong>:
  <ul>
    <li><em>Triệu chứng 1 (gắn <code>TODO 1</code>):</em> Số dòng <code>.env</code> trong <code>backups/staging-backup.tar.gz</code> là <code>0</code>! Vì sao lệnh <code>tar -czf … *</code> bỏ sót nó?</li>
    <li><em>Triệu chứng 2 (không gắn TODO):</em> Lệnh <code>find … | xargs ls -1</code> nổ liên tiếp <code>No such file or directory</code> cho <code>Bien</code>, <code>ban</code>, <code>kiem</code>, <code>thu.tmp</code>.</li>
    <li><em>Triệu chứng 3 (không gắn TODO):</em> Nhìn dòng <code>echo rm -rf "$OLD_CACHE"/*</code> vừa in ra — toàn bộ thư mục gốc của máy! Vì sao lại ra nông nỗi đó, và cần rào an toàn nào trước khi xoá file trong <code>tmp-cache/</code>?</li>
    <li><em>Triệu chứng 4 (gắn <code>TODO 2</code>):</em> <code>srv-labflow/current</code> vẫn kẹt ở <code>releases/v2.0</code>, trong khi một symlink rác <code>v2.1</code> lại mọc ra <em>bên trong</em> <code>srv-labflow/releases/v2.0/</code>!</li>
  </ul>
</li>
<li>Dọn link rác mà lần chạy lỗi vừa thả vào bản cũ: <code>rm -f srv-labflow/releases/v2.0/v2.1</code>.</li>
<li>Mở <code>scripts/release-broken.sh</code> và sửa dứt điểm cả bốn triệu chứng sao cho chạy sạch và khả chuyển (chạy được trên cả macOS BSD lẫn Ubuntu GNU) — tự chẩn đoán nguyên nhân gốc từ Nhiệm vụ 1–4 trước, kẹt mới mở lần lượt Gợi ý 1 → Gợi ý 2 → Gợi ý 3.</li>
<li>Chạy lại <code>bash scripts/release-broken.sh</code>, sau đó tự kiểm chứng độc lập cả bốn kết quả bắt buộc bằng bốn lệnh kiểm ở bước 4 bên dưới (các dòng <code>echo</code> mô tả bạn tự viết trong script không cần giống từng chữ với lời giải tham khảo).</li>
</ol>
<pre><code class="language-bash">cd ~/lab-lnx-2

# 1. Chay ban khoi dau bi hong de nhin ro ca 4 loi
bash scripts/release-broken.sh

# 2. Don symlink rac ma ln -sf vua tha vao ben trong releases/v2.0/
rm -f srv-labflow/releases/v2.0/v2.1</code></pre>
<p><strong>Dừng ở đây.</strong> Mở <code>scripts/release-broken.sh</code> bằng trình soạn thảo và sửa đủ bốn triệu chứng. Sửa xong mới chạy khối tiếp theo:</p>
<pre><code class="language-bash">cd ~/lab-lnx-2
# 3. Sua scripts/release-broken.sh de va du 4 loi, roi chay lai kiem chung:
bash scripts/release-broken.sh

# 4. Tu kiem chung doc lap ca 4 ket qua bat buoc (khong phu thuoc dong echo ban tu viet):
echo "--- 4. Tu kiem chung 4 gia tri doc lap ---"
tar -tzf backups/staging-backup.tar.gz | grep -c '&#92;.env$'
ls -A tmp-cache | wc -l | tr -d ' '
readlink srv-labflow/current
cat srv-labflow/current/version.txt</code></pre>
<p><strong>Script hỏng in ra gì TRƯỚC khi bạn sửa</strong> (chạy thật trên Ubuntu 26.04; các tên sau <code>rm -rf</code> là thư mục gốc của chính máy bạn, và bốn dòng lỗi <code>ls</code> có thể đổi thứ tự. Chỉ cần thấy đủ cả 4 triệu chứng):</p>
<div class="out">=== Bat dau phat hanh LabFlow v2.1 ===
So dong .env trong ban sao luu:
0
Liet ke cac file .tmp trong workspace:
ls: cannot access 'workspace/uploads/Bien': No such file or directory
ls: cannot access 'ban': No such file or directory
ls: cannot access 'kiem': No such file or directory
ls: cannot access 'thu.tmp': No such file or directory
Lenh don cache se chay:
rm -rf /bin /boot /dev /etc /home /init /lib /lib64 /lost+found /media /mnt /opt /proc /root /run /sbin /snap /srv /sys /tmp /usr /var
current hien tro toi: releases/v2.0
Ben trong srv-labflow/releases/v2.0:
v2.1
version.txt
=== Ket thuc phat hanh ===</div>
<p><strong>Kết quả mong đợi SAU khi bạn sửa xong</strong> (đoạn chạy script bên dưới lấy từ lời giải tham khảo — các dòng <code>echo</code> mô tả của bạn, chẳng hạn dòng đếm số file còn lại trong <code>tmp-cache</code>, có thể khác; điều quan trọng là không còn lỗi nào và 4 giá trị kiểm độc lập dưới mục <code>--- 4. … ---</code> khớp chính xác):</p>
<div class="out">=== Bat dau phat hanh LabFlow v2.1 ===
So dong .env trong ban sao luu:
1
Liet ke cac file .tmp trong workspace:
workspace/uploads/Bien ban kiem thu.tmp
So file con lai trong tmp-cache: 0
current hien tro toi: releases/v2.1
LabFlow v2.1.0 (ban moi)
=== Ket thuc phat hanh ===
--- 4. Tu kiem chung 4 gia tri doc lap ---
1
0
releases/v2.1
LabFlow v2.1.0 (ban moi)</div>
<p><strong>Đạt khi:</strong> <code>tar -tzf backups/staging-backup.tar.gz | grep -c '&#92;.env$'</code> trả về <code>1</code>; <code>workspace/uploads/Bien ban kiem thu.tmp</code> in trọn một dòng không lỗi; <code>ls -A tmp-cache | wc -l</code> trả về <code>0</code> mà không đụng bất cứ gì ngoài <code>tmp-cache/</code>; <code>readlink srv-labflow/current</code> trả về <code>releases/v2.1</code>; và <code>cat srv-labflow/current/version.txt</code> in <code>LabFlow v2.1.0 (ban moi)</code>.</p>

<h4>Nhiệm vụ 6 — Làm chủ <code>tar</code> và họ <code>z*</code>: bắt bom tar, <code>--strip-components=1</code>, <code>.tar.gz</code> đủ <code>.env</code> và tìm trong log <code>.gz</code></h4>
<p><strong>Vì sao làm bước này:</strong> Bung mù một file nén lạ có thể phun tung toé hàng trăm file ra thư mục đang đứng (<em>bom tar — tar bomb</em>), nén bằng <code>*</code> làm rơi file ẩn, còn bung một file log <code>.gz</code> nặng vài GB chỉ để đếm lỗi có thể làm đầy đĩa VPS (<a href="/courses/linux-bash/learn?lessonSlug=lnx-2-4-lien-ket-va-nen">Bài 2.4</a>). Nhớ lại phép đo thật trên Ubuntu 24.04 trong Bài 2.4 (cây <code>/usr</code> 156,3 MB): <code>zstd</code> nén nhanh hơn <code>gzip</code> khoảng 10 lần (0,40 s so với 3,9 s) mà file còn nhỏ hơn (40,8 MB so với 44,2 MB), còn <code>xz</code> nhỏ nhất (28,1 MB) khi cần tiết kiệm băng thông tải công khai (nhớ thêm <code>-T0</code> để chạy đa nhân).</p>
<p><strong>Việc phải làm:</strong></p>
<ol>
<li>Soi <code>archives/incoming-drop.tar.gz</code> bằng <code>tar -tzf</code> <em>trước khi</em> bung — phát hiện nó không có thư mục bọc chung (bom tar!). Tạo hộp riêng <code>unpacked/drop-box</code> rồi bung vào đó bằng <code>-C</code>.</li>
<li>Soi <code>archives/labflow-v2.1.tar.gz</code> bằng <code>tar -tzf</code>, đọc nhanh nội dung <code>labflow-v2.1/version.txt</code> thẳng ra stdout mà không ghi gì xuống đĩa nhờ cờ <code>-O</code>, rồi bung thẳng vào <code>unpacked/v2.1-flat</code> và lột bỏ lớp bọc <code>labflow-v2.1/</code> bằng <code>--strip-components=1</code>.</li>
<li>Đóng gói <code>workspace/</code> thành <code>archives/workspace-clean.tar.gz</code> bằng <code>-caf</code> (tự chọn cách nén theo đuôi file), loại bỏ <code>node_modules</code> và <code>.git</code>, dùng <code>-C workspace .</code> để không bỏ sót <code>.env</code>. Kiểm tra định dạng bằng <code>file</code>, đọc lại qua ống dẫn với cờ nén ghi rõ (<code>cat … | tar -tzf -</code>), rồi khôi phục vào <code>unpacked/restored-ws/</code> và xác nhận <code>.env</code> có mặt.</li>
<li>Nén lẻ <code>archives/staging-api.log</code> bằng <code>gzip -k</code> (cờ <code>-k</code> giữ lại bản gốc!), sau đó đếm số dòng <code>ERROR</code> trực tiếp bên trong file <code>.gz</code> bằng <code>zgrep -c ERROR</code> và lọc các dòng lỗi bằng <code>gzip -dc … | grep ERROR</code> mà không cần giải nén ra đĩa.</li>
</ol>
<pre><code class="language-bash">cd ~/lab-lnx-2

# 1. LUON liet ke (-t) truoc khi bung (-x): bat bom tar va bung vao hop rieng
echo "--- 1. Soi bom tar bang -tzf truoc khi bung, roi bung vao hop rieng ---"
tar -tzf archives/incoming-drop.tar.gz | sort
mkdir -p unpacked/drop-box
tar -xzf archives/incoming-drop.tar.gz -C unpacked/drop-box
ls -1 unpacked/drop-box | sort

# 2. Doc 1 file ra stdout (-O) va lot lop thu muc boc ngoai (--strip-components=1)
echo "--- 2. Doc 1 file khong ghi dia (-O) va bung lot lop boc (--strip-components=1) ---"
tar -tzf archives/labflow-v2.1.tar.gz | sort
echo "Noi dung version.txt doc truc tiep bang -O:"
tar -xzf archives/labflow-v2.1.tar.gz -O labflow-v2.1/version.txt
mkdir -p unpacked/v2.1-flat
tar -xzf archives/labflow-v2.1.tar.gz -C unpacked/v2.1-flat --strip-components=1
ls -1 unpacked/v2.1-flat | sort

# 3. Dong goi workspace ra .tar.gz (giu .env, bo node_modules va .git)
echo "--- 3. Dong goi workspace ra .tar.gz (co .env, bo node_modules va .git) ---"
tar -caf archives/workspace-clean.tar.gz --exclude=node_modules --exclude=.git -C workspace .
file archives/workspace-clean.tar.gz
echo "Kiem bang ong dan (ghi ro -z khi doc tu stdin):"
cat archives/workspace-clean.tar.gz | tar -tzf - | sort

echo "Khoi phuc vao hop moi va xac nhan .env co mat:"
mkdir -p unpacked/restored-ws
tar -xf archives/workspace-clean.tar.gz -C unpacked/restored-ws
ls -A unpacked/restored-ws | sort

# 4. Nen le giu file goc (gzip -k) va tim truc tiep khong can bung ra dia
echo "--- 4. Nen le giu file goc (gzip -k) va tim truc tiep trong .gz (zgrep/zcat) ---"
gzip -k -f archives/staging-api.log
ls -1 archives/staging-api.log* | sort
echo "So dong ERROR trong file nen:"
zgrep -c ERROR archives/staging-api.log.gz
# Cach giai nen qua ong dan chay duoc tren CA macOS lan Ubuntu (zcat BSD tren Mac tu them duoi .Z):
echo "Cac dong ERROR (doc qua gzip -dc / zcat, khong bung ra dia):"
gzip -dc archives/staging-api.log.gz | grep ERROR
# Tren Ubuntu/WSL (GNU), ban cung dung thang duoc: zcat archives/staging-api.log.gz | grep ERROR</code></pre>
<p><strong>Output mong đợi</strong> (chạy thật trên Ubuntu 26.04):</p>
<div class="out">--- 1. Soi bom tar bang -tzf truoc khi bung, roi bung vao hop rieng ---
extra.conf
notes-drop.txt
readme-drop.txt
extra.conf
notes-drop.txt
readme-drop.txt
--- 2. Doc 1 file khong ghi dia (-O) va bung lot lop boc (--strip-components=1) ---
labflow-v2.1/
labflow-v2.1/bin/
labflow-v2.1/bin/labflow
labflow-v2.1/config/
labflow-v2.1/config/staging.env
labflow-v2.1/version.txt
Noi dung version.txt doc truc tiep bang -O:
LabFlow v2.1.0 (tu ban phat hanh tar)
bin
config
version.txt
--- 3. Dong goi workspace ra .tar.gz (co .env, bo node_modules va .git) ---
archives/workspace-clean.tar.gz: gzip compressed data, from Unix, original size modulo 2^32 20480
Kiem bang ong dan (ghi ro -z khi doc tu stdin):
./
./.env
./package.json
./src/
./src/api/
./src/api/labs.ts
./src/api/loans.ts
./src/index.ts
./uploads/
./uploads/Bao cao lab 2.pdf
./uploads/Bien ban kiem thu.tmp
./uploads/old-export.bak
Khoi phuc vao hop moi va xac nhan .env co mat:
.env
package.json
src
uploads
--- 4. Nen le giu file goc (gzip -k) va tim truc tiep trong .gz (zgrep/zcat) ---
archives/staging-api.log
archives/staging-api.log.gz
So dong ERROR trong file nen:
3
Cac dong ERROR (doc qua gzip -dc / zcat, khong bung ra dia):
2026-10-20T01:00:05Z ERROR Prisma P1001 Can not reach database server
2026-10-20T01:00:12Z ERROR Redis ECONNREFUSED 127.0.0.1:6379
2026-10-20T01:00:19Z ERROR GET /api/v1/gifs 404 Not Found</div>
<div class="callout ok"><p><strong>Làm thêm nếu muốn: cùng gói đó nhưng nén bằng <code>zstd</code>.</strong> <code>tar</code> không tự nén <code>.tar.zst</code> mà gọi một chương trình riêng tên <code>zstd</code>, và Ubuntu 26.04 mới cài không có sẵn nó. Muốn cài phải dùng <code>sudo apt-get install -y zstd</code> (macOS: <code>brew install zstd</code>). Khối bên dưới chúng tôi chỉ chạy trên macOS; trên Ubuntu 26.04 mới kiểm được câu báo lỗi khi thiếu <code>zstd</code>.</p></div>
<pre><code class="language-bash">tar -caf archives/workspace-clean.tar.zst --exclude=node_modules --exclude=.git -C workspace .
file archives/workspace-clean.tar.zst                        # Zstandard compressed data …
cat archives/workspace-clean.tar.zst | tar --zstd -tf - | sort   # danh sach giong ban .tar.gz o tren</code></pre>
<p><strong>🐧 Chỉ Linux (các tuỳ chọn thêm của Chương 2):</strong> công cụ BSD trên macOS không có những tuỳ chọn này. Khối dưới chạy trong thư mục nháp <code>backups/gnu-demo/</code> nên không đụng tới <code>config/app.yml</code> thật:</p>
<pre><code class="language-bash">mkdir -p backups/gnu-demo
echo old &gt; backups/gnu-demo/demo.yml; echo new &gt; backups/gnu-demo/new.yml
cp --backup=numbered backups/gnu-demo/new.yml backups/gnu-demo/demo.yml  # tao demo.yml.~1~ (giu nguyen config/app.yml)
echo A &gt; backups/gnu-demo/a.txt; echo B &gt; backups/gnu-demo/b.txt
mv -n backups/gnu-demo/a.txt backups/gnu-demo/b.txt; echo "exit=$?"      # 26.04: 0, giu nguyen dich; 24.04: 1
find . -xtype l                               # loi tat cua GNU de tim symlink treo
find workspace -name node_modules -prune -o -type f -printf '%s&#92;t%p&#92;n' | sort -n    # dinh dang tuy chinh cua GNU (find BSD khong co -printf)
shopt -s globstar
echo workspace/**/*.ts                        # glob de quy cua bash 4+/5.2 (khong co trong /bin/bash 3.2 tren macOS)
shopt -u globstar</code></pre>
<p><strong>Output mong đợi</strong> (chạy thật trên Ubuntu 26.04):</p>
<div class="out">exit=0
./links-lab/release-notes.sym
16	workspace/.git/fake.ts
17	workspace/uploads/old-export.bak
21	workspace/.git/HEAD
22	workspace/uploads/Bien ban kiem thu.tmp
32	workspace/src/index.ts
42	workspace/src/api/labs.ts
43	workspace/src/api/loans.ts
50	workspace/package.json
79	workspace/.env
4096	workspace/uploads/Bao cao lab 2.pdf
workspace/node_modules/fake-pkg/types.ts workspace/src/api/labs.ts workspace/src/api/loans.ts workspace/src/index.ts</div>
<p><strong>Đạt khi:</strong> <code>unpacked/drop-box/</code> chứa gọn 3 file của bom tar (thư mục gốc lab vẫn sạch); <code>unpacked/v2.1-flat/</code> chứa trực tiếp <code>bin</code>, <code>config</code>, <code>version.txt</code>; <code>file archives/workspace-clean.tar.gz</code> báo <code>gzip compressed data</code>; <code>unpacked/restored-ws/</code> có <code>.env</code> và không có <code>node_modules</code>; cả <code>staging-api.log</code> lẫn <code>staging-api.log.gz</code> cùng tồn tại; và <code>zgrep -c ERROR</code> in ra <code>3</code>.</p>

<div class="note-ct"><strong>Chuyện thật ở cuongthai.com:</strong> Ngày <strong>02/07/2026</strong>, production từng phục vụ nhầm một bản build cũ dựng dở thiếu route <code>/api/v1/gifs</code> (trả về 404); cách sửa thật sự là thêm bước <em>smoke-test</em> sau deploy gọi các route GET cốt lõi để chặn 404. Riêng việc tráo symlink nguyên tử không tự bắt được bản build cũ hay hỏng — cần ghép cùng smoke-test chặn 404 trước hoặc ngay sau khi tráo để quay lui tại chỗ. Còn ngày <strong>18/08/2026</strong>, một lần deploy chết giữa chừng với lỗi <code>no space left on device</code> khi dung lượng trống trên VPS tụt còn 1,8 GB — bài học vận hành là phải theo dõi dung lượng đĩa và lên lịch dọn đĩa định kỳ (như job dọn đĩa VPS hằng tuần), nơi các lệnh dọn file an toàn và tra cứu log nén không cần bung bạn vừa luyện là công cụ dùng hằng ngày.</div>

<h3>⚠️ Lỗi hay gặp</h3>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — nén dự án bằng <code>tar -czf backup.tar.gz *</code> hoặc gỡ symlink kèm dấu gạch chéo <code>rm -r link/</code>.</strong> Vì shell khai triển <code>*</code> trước khi <code>tar</code> chạy mà glob lại bỏ qua dấu chấm đứng đầu, <code>tar *</code> âm thầm bỏ sót <code>.env</code> và <code>.gitignore</code> — file nén trông hoàn hảo cho tới khi khôi phục lên VPS mà app không kết nối được CSDL. Luôn đóng gói cả thư mục bằng <code>-C thư_mục .</code>. Còn với symlink trỏ thư mục, phím Tab rất hay tự thêm dấu <code>/</code> ở cuối: <code>rm -r link/</code> chui vào xoá sạch dữ liệu bên trong thư mục thật rồi mới báo lỗi ở phút chót. Muốn gỡ symlink, luôn gõ <code>rm link</code> không có dấu <code>/</code>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — đặt <code>-delete</code> trước phép thử trong <code>find</code>, hoặc quên <code>-n</code> khi cập nhật symlink bằng <code>ln -sf</code>.</strong> GNU <code>find</code> tính biểu thức chặt chẽ từ trái sang phải và KHÔNG hề chặn <code>find . -delete -name "*.log"</code> — nó xoá sạch cả cây thư mục trước rồi thoát mã 0! Luôn dựng lệnh bằng <code>-print</code> trước và đặt <code>-delete</code> ở vị trí cuối cùng. Tương tự, <code>ln -sf releases/v2.1 current</code> thiếu cờ <code>-n</code> sẽ đi theo symlink cũ rồi tạo một link hỏng bên trong <code>releases/v2.0/</code> và vẫn trả mã 0 — script deploy báo xanh trong khi người dùng vẫn vào bản cũ.</p></div>

<ul>
<li><strong>Triệu chứng:</strong> đóng gói <code>.tar.zst</code> thì báo <code>/bin/sh: 1: zstd: not found</code> và để lại kho nén rỗng; bung <code>.tar.zst</code> thì báo <code>tar (child): zstd: Cannot exec: No such file or directory</code> (macOS: <code>tar: Can't launch external program: zstd --no-check -3</code>).<br><strong>Nguyên nhân:</strong> <code>tar</code> không tự nén Zstandard mà gọi một chương trình <code>zstd</code> riêng.<br><strong>Cách sửa:</strong> Kiểm bằng <code>command -v zstd</code>. Không cài được thì dùng <code>.tar.gz</code> như bước 3. Nhớ xoá kho nén rỗng để không ai tưởng đó là bản sao lưu.</li>
<li><strong>Triệu chứng:</strong> <code>zcat: can't stat: archives/staging-api.log.gz (archives/staging-api.log.gz.Z): No such file or directory</code> trên macOS.<br><strong>Nguyên nhân:</strong> <code>zcat</code> bản BSD trên macOS mặc định tự nối đuôi <code>.Z</code> nếu truyền tên file làm tham số, khác với GNU <code>zcat</code> trên Ubuntu.<br><strong>Cách sửa:</strong> Dùng <code>gzip -dc file.gz</code> (chạy y hệt trên cả macOS lẫn Ubuntu), hoặc dùng <code>gzcat</code> trên macOS / <code>zcat</code> trên Ubuntu.</li>
<li><strong>Triệu chứng:</strong> <code>syntax error near unexpected token &#96;('</code> khi viết <code>shopt -s extglob; echo !(*.log)</code> trên cùng một dòng.<br><strong>Nguyên nhân:</strong> Bash phân tích cú pháp toàn bộ dòng (hoặc cả hàm) trước khi chạy phần nào, nên lúc phân tích thì <code>extglob</code> chưa được bật.<br><strong>Cách sửa:</strong> Đặt <code>shopt -s extglob</code> ở một dòng riêng <em>phía trước</em> dòng dùng <code>!(…)</code>.</li>
<li><strong>Triệu chứng:</strong> <code>tar -cfz backup.tar.gz workspace</code> báo lỗi <code>Cannot stat: backup.tar.gz</code> và sinh ra một file lạ tên <code>z</code>.<br><strong>Nguyên nhân:</strong> Cờ <code>-f</code> lấy ngay tham số đứng kế nó làm tên kho nén, nên đặt <code>z</code> sau <code>f</code> biến <code>z</code> thành tên file.<br><strong>Cách sửa:</strong> Luôn giữ chữ <code>f</code> đứng cuối cụm cờ: <code>-czf</code>, <code>-xzf</code>, <code>-tzf</code>, <code>-caf</code>.</li>
<li><strong>Triệu chứng:</strong> <code>find workspace -name *.ts</code> trả sai kết quả hoặc báo <code>paths must precede expression</code>.<br><strong>Nguyên nhân:</strong> Thiếu dấu nháy làm shell khai triển <code>*.ts</code> ngay ở thư mục hiện tại trước khi đưa cho <code>find</code>.<br><strong>Cách sửa:</strong> Luôn bọc nháy mọi mẫu dành cho <code>find</code>: <code>find workspace -name "*.ts"</code>.</li>
</ul>

<h3>💡 Gợi ý</h3>
<p>Tự làm trước khi mở. Kẹt mới mở Gợi ý 1, rồi 2, rồi 3.</p>
<details><summary>Gợi ý 1 — Hướng nghĩ (chưa lộ cú pháp)</summary>
<ul>
<li><strong>Nhiệm vụ 1–2:</strong> Luôn nhớ shell viết lại ký tự đại diện và biến <em>trước khi</em> lệnh thật sự chạy. Trước mọi lệnh có thể phá dữ liệu, hãy tự hỏi hai câu: "Nếu mẫu này không khớp file nào thì sao?" và "Nếu biến đường dẫn bị rỗng thì sao?"</li>
<li><strong>Nhiệm vụ 3–4:</strong> Đọc mọi lệnh <code>find</code> từ trái sang phải như một chuỗi điều kiện có ngắt mạch. Với liên kết, hình dung khác biệt giữa hai cái tên cùng trỏ vào một căn phòng thật so với một tấm biển chỉ đường lưu chuỗi chữ.</li>
<li><strong>Nhiệm vụ 5–6:</strong> Ở Nhiệm vụ 5, đừng dừng lại ở hai dòng có nhãn <code>TODO</code> — hãy đọc kỹ từng dòng output của lần chạy lỗi từ trên xuống dưới rồi đối chiếu chuyện vừa xảy ra với hành vi đúng của một script phát hành an toàn; mỗi triệu chứng trong bốn lỗi đều ánh xạ ngược về một bài trong Nhiệm vụ 1–4. Ở Nhiệm vụ 6, luôn xem mục lục bên trong kho nén trước khi giải nén.</li>
</ul></details>

<details><summary>Gợi ý 2 — Nhóm công cụ và nguyên tắc cần ghép</summary>
<ul>
<li><strong>Nhiệm vụ 1:</strong> So sánh chế độ sao lưu giữ nguyên siêu dữ liệu với chép đệ quy thường; dùng hậu tố <code>/.</code> ở phía thư mục nguồn để chép nội dung (gồm cả dotfile) giống nhau giữa BSD và GNU; dùng cú pháp kiểm biến rỗng <code>&#36;{BIEN:?thong bao}</code> để dừng trước khi <code>rm</code> chạy.</li>
<li><strong>Nhiệm vụ 2–3:</strong> Kết hợp <code>shopt -s nullglob</code>, <code>extglob</code> (bật ở dòng trước đó), <code>dotglob</code> và dấu nháy bọc mọi mẫu đưa cho <code>find</code>. Với <code>find</code>, nhớ <code>-prune</code> là một hành động nên cần thêm <code>-print</code> ở cuối, và luôn ghép <code>-print0</code> với <code>xargs -0</code> khi tên file có dấu cách.</li>
<li><strong>Nhiệm vụ 4 &amp; Nhiệm vụ 6:</strong> Tráo symlink nguyên tử gồm hai bước: tạo link tạm bằng <code>ln -sfn</code> rồi đổi tên đè bằng <code>mv -h</code> (macOS) hoặc <code>mv -T</code> (Ubuntu). Với <code>tar</code>, đóng gói bằng <code>-C thư_mục .</code> thay cho <code>*</code>, bung bom tar bằng <code>-C &lt;hộp-mới&gt;</code>, lột lớp bọc bằng <code>--strip-components=1</code>, và giải nén qua ống dẫn khả chuyển bằng <code>gzip -dc</code>.</li>
<li><strong>Nhiệm vụ 5 (4 cơ chế cần áp dụng):</strong> (1) Đóng gói chính thư mục bằng <code>tar -C thư_mục .</code> thay vì glob <code>*</code> để giữ nguyên file ẩn; (2) tách tên file bằng byte NUL qua <code>-print0 | xargs -0</code>; (3) gán <code>OLD_CACHE</code> vào thư mục <code>tmp-cache</code> của lab, kiểm tra bằng danh sách cho phép + <code>&#36;{OLD_CACHE:?}</code> + <code>nullglob</code> rồi chỉ xoá các file bên trong; (4) dọn link rác trong <code>releases/v2.0/</code> và thay <code>ln -sf</code> bằng <code>ln -sfn</code> tạo link tạm cộng <code>mv -h</code> (BSD) / <code>mv -T</code> (GNU) nguyên tử.</li>
</ul></details>

<details><summary>Gợi ý 3 — Gần lời giải cho Nhiệm vụ 5 (cả macOS lẫn Ubuntu)</summary>
<ul>
<li><strong>Lỗi 1 (thiếu <code>.env</code>):</strong> Thay <code>(cd workspace &amp;&amp; tar -czf … *)</code> bằng <code>tar -czf backups/staging-backup.tar.gz --exclude=node_modules -C workspace .</code>.</li>
<li><strong>Lỗi 2 (tên file có dấu cách):</strong> Thay <code>find workspace -name "*.tmp" | xargs ls -1</code> bằng <code>find workspace -type f -name "*.tmp" -print0 | xargs -0 ls -1</code>.</li>
<li><strong>Lỗi 3 (biến <code>OLD_CACHE</code> rỗng):</strong> Gán <code>OLD_CACHE="$LAB_DIR/tmp-cache"</code>, thêm chốt kiểm <code>case</code> + <code>"&#36;{OLD_CACHE:?}"/*</code> kèm <code>shopt -s nullglob</code> rồi xoá riêng các file bên trong <code>tmp-cache/</code>.</li>
<li><strong>Lỗi 4 (<code>ln -sf</code> thiếu <code>-n</code>):</strong> Xoá link rác <code>srv-labflow/releases/v2.0/v2.1</code> trước, rồi dùng <code>ln -sfn releases/v2.1 srv-labflow/current.new</code> kết hợp <code>mv -h</code> trên macOS (<code>uname -s</code> = <code>Darwin</code>) hoặc <code>mv -T</code> trên Linux.</li>
</ul></details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<table>
<thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr></thead>
<tbody>
<tr><td>Nhiệm vụ 1 — Sao lưu an toàn, <code>cp -a</code>, dấu <code>/</code> cuối &amp; chốt biến rỗng</td><td>1.5</td><td><code>config-a/app.yml</code> giữ <code>2025-09-01 09:00</code>; <code>dst-clean/</code> có <code>.env.local</code>; hai file nháp nằm trong <code>.trash/</code>; <code>&#36;{CLEAN_DIR:?}</code> chặn đứng lỗi.</td></tr>
<tr><td>Nhiệm vụ 2 — Glob, ngoặc nhọn, <code>nullglob</code>, <code>extglob</code>, regex, dấu nháy &amp; <code>-rf</code></td><td>1.5</td><td><code>nullglob</code> chạy 0 lượt; <code>extglob</code> lọc chuẩn khi bật/tắt <code>dotglob</code>; <code>grep -E '&#92;.log$'</code> loại <code>catalog.txt</code>; dấu nháy giữ nguyên <code>*.log</code> và sửa <code>find -name "*.ts"</code>; xoá sạch <code>danger-box/-rf</code>.</td></tr>
<tr><td>Nhiệm vụ 3 — <code>find</code> với <code>-prune</code>, <code>-print0 | xargs -0</code>, <code>+</code> vs. <code>&#92;;</code> &amp; <code>-delete</code></td><td>2</td><td><code>-prune</code> chỉ trả về 3 file trong <code>src/</code>; <code>xargs -0</code> in trọn <code>Bien ban kiem thu.tmp</code>; <code>+</code> gom 250 file vào 1 tiến trình; chỉ xoá <code>stale-cache.tmp</code>.</td></tr>
<tr><td>Nhiệm vụ 4 — Hard link, symlink, link treo &amp; tráo/quay lui nguyên tử</td><td>1.5</td><td>Hard link trùng inode và sống sau <code>rm</code>; bắt đúng link treo; <code>rm link-demo</code> giữ nguyên <code>trash-demo/keep.txt</code>; tráo <code>v2.1</code> và quay lui <code>v2.0</code> thành công.</td></tr>
<tr><td>Nhiệm vụ 5 — Bắt lỗi &amp; sửa đủ 4 lỗi trong <code>scripts/release-broken.sh</code></td><td>2</td><td>Bản sửa chạy sạch: số dòng <code>.env</code> = <code>1</code>, liệt kê file có dấu cách không lỗi, <code>tmp-cache/</code> còn <code>0</code> file, <code>current -&gt; releases/v2.1</code>.</td></tr>
<tr><td>Nhiệm vụ 6 — Soi <code>tar</code> an toàn, <code>--strip-components=1</code>, <code>.tar.gz</code> &amp; <code>zgrep</code></td><td>1.5</td><td>Cô lập bom tar vào <code>unpacked/drop-box/</code>; <code>v2.1-flat/</code> lột bọc chuẩn; <code>.tar.gz</code> kiểm qua ống dẫn và khôi phục đủ <code>.env</code>; <code>zgrep -c ERROR</code> ra <code>3</code>.</td></tr>
<tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td>Mức đạt: ≥ 8/10, trong đó Nhiệm vụ 5 (sửa script phát hành) bắt buộc chạy sạch hoàn toàn.</td></tr>
</tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
<p>Dưới đây là bản sửa đầy đủ và khả chuyển cho <code>scripts/release-broken.sh</code> (Nhiệm vụ 5), giải thích vì sao từng quyết định lại quan trọng, và output thật khi chạy bản sửa đó trên Ubuntu 26.04.</p>

<p><strong>1. Bản sửa đầy đủ script phát hành (Nhiệm vụ 5 — đạt <code>shellcheck</code>, chạy trên cả macOS BSD lẫn Ubuntu GNU):</strong></p>
<pre><code class="language-bash">#!/bin/bash
# Loi giai cho Nhiem vu 5 — Lab Chuong 2
# Chay an toan tren ca macOS (bash 3.2, BSD) lan Ubuntu/WSL2 (bash 5, GNU).

set -eu

SCRIPT_DIR="$(cd "$(dirname "$0")" &amp;&amp; pwd)"
LAB_DIR="$(cd "$SCRIPT_DIR/.." &amp;&amp; pwd)"
cd "$LAB_DIR" || exit 1

echo "=== Bat dau phat hanh LabFlow v2.1 ==="

# 1. Dong goi ca thu muc bang "-C workspace ." de KHONG bo sot .env, dong thoi loai node_modules
mkdir -p backups
tar -czf backups/staging-backup.tar.gz --exclude=node_modules -C workspace .
echo "So dong .env trong ban sao luu:"
tar -tzf backups/staging-backup.tar.gz | grep -c '&#92;.env$'

# 2. Dung -print0 | xargs -0 de ten file co dau cach khong bi che thanh nhieu tham so
echo "Liet ke cac file .tmp trong workspace:"
find workspace -type f -name "*.tmp" -print0 | xargs -0 ls -1

# 3. Gan dung thu muc cache trong lab, bat buoc rao &#36;{OLD_CACHE:?} va dung nullglob
OLD_CACHE="$LAB_DIR/tmp-cache"
case "$OLD_CACHE" in
  "$LAB_DIR/tmp-cache") ;;
  *) echo "Loi an toan: OLD_CACHE khong hop le" &gt;&amp;2; exit 1 ;;
esac
shopt -s nullglob
cache_files=("&#36;{OLD_CACHE:?}"/*)
shopt -u nullglob
if [ "&#36;{#cache_files[@]}" -gt 0 ]; then
  rm -f -- "&#36;{cache_files[@]}"
fi
echo "So file con lai trong tmp-cache: $(find "&#36;{OLD_CACHE:?}" -mindepth 1 -maxdepth 1 | wc -l | tr -d ' ')"

# 4. Trao symlink current nguyen tu: ln -sfn tao link tam + mv -h (BSD) / mv -T (GNU)
ln -sfn releases/v2.1 srv-labflow/current.new
case "$(uname -s)" in
  Darwin) mv -h srv-labflow/current.new srv-labflow/current ;;
  *)      mv -T srv-labflow/current.new srv-labflow/current ;;
esac
echo "current hien tro toi: $(readlink srv-labflow/current)"
cat srv-labflow/current/version.txt

echo "=== Ket thuc phat hanh ==="</code></pre>

<p><strong>Vì sao mỗi quyết định lại quan trọng:</strong></p>
<ul>
<li><code>tar -czf backups/staging-backup.tar.gz --exclude=node_modules -C workspace .</code> chuyển vào trong <code>workspace</code> rồi đóng gói <code>.</code> (một đường dẫn thật chứ không phải glob), nên <code>.env</code> và mọi file ẩn luôn đi theo bản sao lưu trong khi <code>node_modules</code> được loại gọn.</li>
<li><code>find workspace -type f -name "*.tmp" -print0 | xargs -0 ls -1</code> dùng byte NUL (<code>&#92;0</code>) làm dấu tách — byte duy nhất bị hệ thống file cấm trong tên file — nên dấu cách hay xuống dòng không bao giờ làm vỡ tham số.</li>
<li>Vừa kiểm <code>OLD_CACHE</code> bằng <code>case</code> vừa bọc <code>"&#36;{OLD_CACHE:?}"/*</code> kèm <code>shopt -s nullglob</code> tạo hai lớp rào độc lập: biến có bị gõ nhầm hay để trống thì bash dừng ngay trước khi <code>rm</code> khởi động, còn khi <code>tmp-cache/</code> đã trống thì mảng rỗng nên không bao giờ truyền dấu <code>*</code> trần cho <code>rm</code>.</li>
<li>Tạo symlink tạm <code>current.new</code> bằng <code>ln -sfn</code> rồi đổi tên đè vào <code>current</code> bằng <code>mv -h</code> (BSD) / <code>mv -T</code> (GNU) thực hiện đúng một lời gọi nhân <code>rename()</code> nguyên tử: request đến không bao giờ gặp trạng thái mất đường dẫn <code>current</code>, và <code>-n</code>/<code>-h</code>/<code>-T</code> ngăn <code>ln</code> và <code>mv</code> chui vào trong thư mục bản cũ.</li>
</ul>

<p><strong>2. Output của bản sửa và bốn lệnh tự kiểm (Nhiệm vụ 5):</strong></p>
<div class="out">=== Bat dau phat hanh LabFlow v2.1 ===
So dong .env trong ban sao luu:
1
Liet ke cac file .tmp trong workspace:
workspace/uploads/Bien ban kiem thu.tmp
So file con lai trong tmp-cache: 0
current hien tro toi: releases/v2.1
LabFlow v2.1.0 (ban moi)
=== Ket thuc phat hanh ===
--- 4. Tu kiem chung 4 gia tri doc lap ---
1
0
releases/v2.1
LabFlow v2.1.0 (ban moi)</div>
</details>

<h3>🚀 Thử thách thêm</h3>
<ol>
<li><strong>Thí nghiệm sống sót của symlink tương đối so với tuyệt đối:</strong> Trong <code>~/lab-lnx-2/srv-labflow</code>, tạo thêm một symlink dùng đường dẫn <em>tuyệt đối</em>: <code>ln -s "$(pwd)/releases/v2.1" current-abs</code>. Nén <code>srv-labflow</code> thành <code>archives/srv-test.tar.gz</code>, bung ra <code>unpacked/moved-srv/</code>, rồi so <code>readlink unpacked/moved-srv/srv-labflow/current</code> với <code>readlink unpacked/moved-srv/srv-labflow/current-abs</code>. Giải thích vì sao <code>current</code> tự trỏ vào bản sao mới còn <code>current-abs</code> vẫn chỉ ngược về thư mục cũ. <em>Đạt khi:</em> in ra được cả hai đích và giải thích rõ vì sao ảnh container và bản sao lưu phải ưu tiên symlink tương đối.</li>
<li><strong>Tự đo tốc độ thật của <code>-exec &#92;;</code> so với <code>-exec +</code> và <code>xargs -0 -P4</code>:</strong> Tự tạo 1.000 file nhỏ trong thư mục nháp <code>~/lab-lnx-2/bench</code> bằng vòng lặp, rồi dùng <code>time</code> đo lần lượt <code>find bench -type f -exec sha256sum {} &#92;; &gt;/dev/null</code>, <code>find bench -type f -exec sha256sum {} + &gt;/dev/null</code> và <code>find bench -type f -print0 | xargs -0 -P4 -n 250 sha256sum &gt;/dev/null</code> (đo xong dọn <code>bench/</code>). <em>Đạt khi:</em> ghi lại đủ 3 thời gian thật trên máy bạn và tận mắt thấy <code>+</code> nhanh hơn <code>&#92;;</code> theo bậc độ lớn.</li>
<li><strong>Chép cây qua ống dẫn <code>tar</code> không cần file tạm:</strong> Sao chép <code>workspace/</code> (loại <code>node_modules</code> và <code>.git</code>) sang <code>unpacked/stream-copy/</code> bằng một lệnh <code>tar</code> ghi vào ống dẫn và một lệnh <code>tar</code> thứ hai đọc từ ống dẫn đó, không có file <code>.tar</code> nào nằm trên đĩa. <em>Gợi ý:</em> <code>-f -</code> nghĩa là "dùng ống dẫn"; thư mục đích phải có sẵn trước. <em>Đạt khi:</em> <code>ls -A unpacked/stream-copy</code> có đủ <code>.env</code>, <code>package.json</code>, <code>src</code> và <code>uploads</code> mà không có file nén tạm nào.</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p>Toàn bộ sáu nhiệm vụ của bài lab này khớp thẳng với công việc hằng ngày khi đi OJT hoặc làm backend/DevOps junior: viết job dọn dẹp đĩa chạy định kỳ an toàn, sửa script CI/CD hoặc deploy "chạy trên Mac được mà lên VPS Ubuntu lại lỗi", kiểm duyệt kho phát hành của bên thứ ba, và thực hiện deploy/quay lui không gián đoạn bằng symlink.</p>
<p><strong>Câu hỏi phỏng vấn hay gặp (kèm trả lời mẫu ngắn):</strong></p>
<ol>
<li><strong>"Vì sao <code>rm -rf "$DIR"/*</code> vẫn có thể xoá sạch máy dù GNU <code>rm</code> đã bật sẵn <code>--preserve-root</code>, và phòng thế nào?"</strong><br><em>Trả lời mẫu:</em> Khi <code>DIR</code> rỗng hoặc chưa đặt, shell khai triển <code>"$DIR"/*</code> thành <code>/*</code> — tức một danh sách nhiều thư mục riêng (<code>/bin</code>, <code>/etc</code>, <code>/var</code>…) chứ không phải đúng đường dẫn <code>/</code>, nên <code>--preserve-root</code> cho qua hết. Cách chặn thật nằm ở shell <em>trước khi</em> <code>rm</code> chạy: dùng <code>&#36;{DIR:?thông báo}</code>, <code>set -u</code> và kiểm tra đường dẫn nằm trong thư mục cho phép.</li>
<li><strong>"Xử lý tên file có dấu cách thế nào khi nối <code>find</code> với <code>xargs</code>, và vì sao <code>-exec … {} +</code> nhanh hơn <code>&#92;;</code> nhiều lần?"</strong><br><em>Trả lời mẫu:</em> Dùng cặp <code>find … -print0 | xargs -0</code> (thêm <code>-r</code> trên GNU <code>xargs</code>) vì byte NUL là byte duy nhất không bao giờ được phép nằm trong tên file Unix nên không thể tách nhầm. Còn <code>-exec … {} +</code> gom hàng nghìn đường dẫn vào một lần khởi chạy chương trình thay vì mở một tiến trình mới cho từng file, giúp giảm thời gian chạy tới khoảng 100 lần.</li>
<li><strong>"Deploy nguyên tử bằng symlink hoạt động ra sao, và chuyện gì xảy ra nếu chỉ gõ <code>ln -sf releases/v2 current</code>?"</strong><br><em>Trả lời mẫu:</em> Dựng thư mục bản mới cạnh bản cũ, tạo symlink tạm bằng <code>ln -sfn releases/v2 current.new</code> rồi thay thế <code>current</code> bằng một lệnh <code>rename()</code> nguyên tử <code>mv -T current.new current</code> (trên Linux GNU; macOS BSD dùng <code>mv -h</code>). Nếu chỉ dùng <code>ln -sf</code> thiếu <code>-n</code>, <code>ln</code> sẽ chui vào thư mục đích hiện tại và tạo một link hỏng bên trong <code>releases/v1/</code> mà vẫn thoát mã 0, để nguyên <code>current</code> ở bản cũ.</li>
</ol>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Idempotent (chạy lại vẫn vậy)</span><span class="v">Chạy một lần hay nhiều lần đều cho cùng kết quả mà không báo lỗi, ví dụ <code>mkdir -p</code>.</span></div>
<div class="kv"><span class="k">Glob expansion (khai triển glob)</span><span class="v">Việc shell tự thay mẫu như <code>*.log</code> bằng các tên file có thật <em>trước khi</em> lệnh khởi chạy.</span></div>
<div class="kv"><span class="k">Brace expansion (khai triển ngoặc nhọn)</span><span class="v">Sinh văn bản thuần tuý như <code>{daily,staging}</code> không đọc đĩa; dùng để TẠO thay vì CHỌN.</span></div>
<div class="kv"><span class="k">nullglob / extglob</span><span class="v">Tuỳ chọn <code>shopt</code> của bash: <code>nullglob</code> biến glob không khớp thành rỗng; <code>extglob</code> mở cú pháp trừ ra như <code>!(*.log)</code>.</span></div>
<div class="kv"><span class="k">-prune (tỉa nhánh trong find)</span><span class="v">Hành động bảo <code>find</code> không bước vào thư mục khớp (như <code>node_modules</code>), giúp tăng tốc hàng chục lần.</span></div>
<div class="kv"><span class="k">Hard link vs. Symlink (liên kết cứng vs. tượng trưng)</span><span class="v">Hard link là thêm tên trỏ vào cùng inode; symlink là file nhỏ lưu chuỗi đường dẫn (có thể trở thành link treo).</span></div>
<div class="kv"><span class="k">Atomic rename (đổi tên nguyên tử)</span><span class="v">Tráo symlink trong một bước nhân không chia cắt (<code>ln -sfn</code> + <code>mv -T</code>/<code>mv -h</code>) để không ai thấy trạng thái dở dang.</span></div>
<div class="kv"><span class="k">Tar bomb (bom tar)</span><span class="v">Kho nén không có thư mục bọc chung, bung ra làm file văng tung toé nếu quên kiểm bằng <code>tar -t</code> và bung vào hộp riêng bằng <code>-C</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Dùng <code>mkdir -p</code> để chạy lại an toàn, <code>cp -a src/. dst/</code> để giữ nguyên dấu thời gian và file ẩn giống hệt nhau trên cả Mac lẫn Ubuntu, dùng khu tạm giữ <code>.trash/</code> khi chưa chắc và chốt <code>&#36;{VAR:?}</code> để chặn <code>rm -rf /*</code>.</li>
<li>Luôn chạy <code>echo</code>/<code>ls</code> trước khi chạy lệnh phá huỷ với glob, bật <code>shopt -s nullglob</code> trong vòng lặp, bọc nháy mọi mẫu đưa cho <code>find</code>/<code>grep</code>, và xử lý file tên bắt đầu bằng <code>-</code> bằng <code>--</code> hoặc <code>./</code>.</li>
<li>Viết mọi lệnh <code>find</code> theo đúng 4 phần <em>đường dẫn → tuỳ chọn vị trí → phép thử → hành động</em>: tỉa <code>node_modules</code>/<code>.git</code> bằng <code>-prune</code> (nhớ <code>-print</code> cuối), gom lô <code>-exec … {} +</code>, ghép <code>-print0 | xargs -0</code> cho dấu cách và luôn chạy <code>-print</code> trước <code>-delete</code>.</li>
<li>Tráo phiên bản nguyên tử bằng <code>ln -sfn</code> + <code>mv -T</code> (Linux) / <code>mv -h</code> (macOS), không bao giờ thêm dấu <code>/</code> khi gỡ symlink bằng <code>rm</code>, luôn chạy <code>tar -t</code> trước <code>-x</code>, đóng gói bằng <code>-C thư_mục .</code> để giữ <code>.env</code> và lọc log <code>.gz</code> trực tiếp bằng <code>zgrep</code> và <code>gzip -dc</code>.</li>
<li>Bước tiếp theo: làm bài <a href="/courses/linux-bash/learn?lessonSlug=lnx-2-5-quiz">2.5 — Kiểm tra Chương 2</a>, học tiếp <a href="/courses/linux-bash/learn?lessonSlug=lnx-3-1-dong-chuan-chuyen-huong">Chương 3 — Văn bản, ống dẫn &amp; chuyển hướng</a>, hoặc đào sâu inode và đổi tên nguyên tử ở <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-9-1-inode">OS for Developers 9.1</a> và <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-9-2-fsync">9.3 — Đổi tên nguyên tử &amp; fsync</a>.</li>
</ul>
<a class="link-card" href="https://www.gnu.org/software/bash/manual/bash.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GNU Bash Reference Manual</span><span class="lc-sub">Tài liệu gốc về khai triển glob, khai triển ngoặc nhọn, các tuỳ chọn shopt (nullglob, dotglob, extglob, globskipdots) và chốt biến rỗng.</span></span>
</a>
<a class="link-card" href="https://man7.org/linux/man-pages/dir_section_1.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛠️</span>
  <span class="lc-body"><span class="lc-title">Linux man-pages — Mục 1 (Lệnh người dùng)</span><span class="lc-sub">Trang hướng dẫn chính thức của cp(1), mv(1), rm(1), ln(1), find(1), xargs(1), tar(1) và gzip(1).</span></span>
</a>
<a class="link-card" href="https://man7.org/linux/man-pages/" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">Linux man-pages project (man7.org)</span><span class="lc-sub">Tra cứu trực tuyến toàn bộ trang man Linux, bao gồm symlink(7), unlink(2) và rename(2).</span></span>
</a>
</div>
`,
};
