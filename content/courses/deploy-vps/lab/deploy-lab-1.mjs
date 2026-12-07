/**
 * deploy-vps — 🧪 Lab 1 — Package, stamp, verify, and prune LabFlow releases / 🧪 Lab 1 — Đóng gói, đóng dấu, kiểm phiên bản và dọn bản phát hành LabFlow
 * BỔ SUNG LAB (06/12/2026): soạn Gemini (agy) theo scratchpad agy-a-lab-deploy-vps/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật,
 * khung mục LAB/DA, rubric = 10, URL 200, link bài có thật) · soát chuyên môn (Claude/Gemini, soat/deploy-lab-1.v*.md). Ghép bằng ghep-lab.mjs 2026-12-06T15:27.
 * Mã khởi đầu + lời giải chạy thật: scratchpad agy-a-lab-deploy-vps/chay/deploy-lab-1/. SINH LẠI bằng ghep-lab.mjs — sửa tay ở đây sẽ bị ghi đè.
 */
export default {
  title: "🧪 Lab 1 — Package, stamp, verify, and prune LabFlow releases|||🧪 Lab 1 — Đóng gói, đóng dấu, kiểm phiên bản và dọn bản phát hành LabFlow",
  slug: "deploy-lab-1",
  type: 'EXERCISE',
  isFreePreview: true,
  description: "Thực hành tổng hợp Chương 1 trên dự án LabFlow: kiểm kê chống rò .env, dựng tạo tác tái lập từng byte, sửa lỗi set -e và npm ci, đóng dấu /version, bắt lỗi lùi bản quên restart, và nối liên kết cứng cùng dọn đĩa an toàn.",
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Hands-on Lab · The artifact</span>
<h2>Lab 1 — Package, stamp, verify, and prune LabFlow releases</h2>
<p class="lead">Turn a messy working tree and four broken deployment scripts for <strong>LabFlow</strong> into a byte-reproducible artifact pipeline with strict build checks, build-time version stamping, rollback verification, hard-linked releases, and safe disk pruning — running live on your own machine.</p>

<h3>🎬 Scenario</h3>
<p>It is Friday evening before the mid-term demo of your team project <strong>LabFlow</strong> (a Node.js backend for booking university lab rooms and borrowing IoT equipment). A teammate hurriedly wrote four deployment scripts (<code>dong-goi.sh</code>, <code>build-release.sh</code>, <code>kiem-tra-phien-ban.sh</code>, and <code>don-ban-cu.sh</code>) to ship releases to the server. Before you touch the real VPS, you test the pipeline against a local simulated server directory (<code>may-chu/</code>) and five problems surface immediately:</p>
<ul>
  <li>A naive archive drags in <code>.env.production</code> (production database password and JWT signing key), student upload files in <code>tai-len/</code>, and an editor backup file <code>src/server.mjs.orig</code>.</li>
  <li>Two teammates package the exact same Git commit and get two different <code>sha256</code> checksums, so nobody can prove staging and production run the same bytes.</li>
  <li>The build script swallows an <code>npm ci</code> lockfile mismatch with <code>|| echo</code>, silently disabling <code>set -e</code> and exiting with code <code>0</code> on a broken build.</li>
  <li>Someone committed <code>src/phien-ban.json</code> into Git, so <code>/version</code> permanently reports the parent commit — and after a rushed rollback that forgets to restart Node, nobody notices the server is still running the broken release.</li>
  <li>Hard-linked releases take 4× the expected disk space because of <code>rsync -a</code>, a hotfix using <code>cp</code> silently corrupts older releases, and the pruning script deletes the exact release that <code>hien-tai</code> points to, leaving a dangling symlink.</li>
</ul>
<p><strong>Everyday mental models for this lab:</strong> Think of an <strong>artifact</strong> as a <em>tamper-evident sealed shipping box</em> — it holds only the finalized order (committed source code), never the vault password notebook (<code>.env</code>) or customers&#39; luggage (<code>tai-len/</code>), and carries a checksum seal (<code>sha256</code>). Think of <strong>hard links</strong> as <em>multiple doors opening into the exact same room</em> — you save space instead of building four rooms, but splashing paint through the new door (<code>cp</code> in-place write) stains the room behind every old door too; to change one release safely, build a new room and hang the door on it (<code>mv</code>). Think of <code>/version</code> as <em>asking the clerk standing behind the counter which shift they are working</em>, rather than reading the schedule sign outside the door (<code>hien-tai</code>).</p>
<p><strong>Security angle — what an attacker does with a sloppy artifact:</strong> If <code>.env.production</code> or a stray <code>.orig</code> / <code>.bak</code> file slips into a release tarball pushed to CI caches, object storage, or a web-accessible directory, anyone who downloads the archive or guesses the backup path reads database credentials and JWT secrets in plain text. Shipping only committed source via <code>git archive</code> closes that entire leak class by construction.</p>
<div class="note-ct"><strong>Real production context (cuongthai.com):</strong> On <strong>18/08/2026</strong>, Docker build cache grew to 7.6 GB on the same disk as PostgreSQL, dropping free space to 1.8 GB during <code>next build</code> and failing with <code>no space left on device</code> — that incident directly motivates <strong>Task 6</strong> (hard-linked deduplication and safe pruning). On the same day, a backend image built with the wrong Dockerfile (Alpine/musl paired with a glibc Prisma engine) passed build, push, and swap, then crash-looped and left the API returning 502 for roughly seven minutes — related real-world context for platform/runtime mismatches (here Task 3 practices the local Node/lockfile side with <code>npm ci</code> and <code>set -e</code>, while container and musl/glibc builds will be practiced in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-13-2-registry-build-o-may-khac">Chapter 13</a>).</div>
<p><strong>Lessons practiced in this lab:</strong> <a href="/courses/deploy-vps/learn?lessonSlug=deploy-1-1-cay-lam-viec-co-gi">Lesson 1.1 (working tree inventory)</a> · <a href="/courses/deploy-vps/learn?lessonSlug=deploy-1-2-tao-tac-tai-lap-duoc">Lesson 1.2 (reproducible artifacts)</a> · <a href="/courses/deploy-vps/learn?lessonSlug=deploy-1-3-tao-tac-phai-dung">Lesson 1.3 (build step, npm ci &amp; set -e)</a> · <a href="/courses/deploy-vps/learn?lessonSlug=deploy-1-4-dat-ten-ban-phat-hanh">Lesson 1.4 (UTC release naming &amp; /version)</a> · <a href="/courses/deploy-vps/learn?lessonSlug=deploy-1-5-giu-ban-cu-khong-day-dia">Lesson 1.5 (hard links &amp; safe pruning)</a>. Estimated time: <strong>60–90 minutes</strong>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Task 1</span><span class="lz-t">Audit &amp; isolate</span><span class="lz-d">Inventory the working tree, block secrets, and add <code>.gitattributes</code> (<code>export-ignore</code> + <code>eol=lf</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Task 2</span><span class="lz-t">Seal the artifact</span><span class="lz-d">Reject dirty trees with <code>git status --porcelain</code> and pack byte-identical tarballs with <code>gzip -n</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Task 3</span><span class="lz-t">Fix broken build</span><span class="lz-d">Pin Node version, remove <code>|| echo</code> so <code>set -e</code> stops on lockfile drift, and prune dev deps.</span></div>
  <div class="lz-step"><span class="lz-k">Task 4</span><span class="lz-t">Name &amp; stamp</span><span class="lz-d">Remove committed <code>phien-ban.json</code>, name releases in UTC, and stamp version metadata at build time.</span></div>
  <div class="lz-step"><span class="lz-k">Task 5</span><span class="lz-t">Catch lying rollback</span><span class="lz-d">Run LabFlow on port <code>19351</code>, flip symlink without restart, catch <code>LECH</code>, restart, verify <code>KHOP</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Task 6</span><span class="lz-t">Hard-link &amp; prune</span><span class="lz-d">Deduplicate releases via <code>rsync -rlpc --link-dest</code>, test <code>cp</code> vs <code>mv</code>, and keep the active release safe.</span></div>
</div>

<h3>🎯 Goals and done-when</h3>
<p>After completing this lab you will be able to:</p>
<ul>
  <li><strong>Classify every file</strong> in a real Node.js working tree into source, derived, runtime state, or config, and prove zero secrets enter your release archive.</li>
  <li><strong>Produce byte-reproducible artifacts</strong> across clean clones and operating systems (macOS, Linux, Windows CRLF simulation) with verifiable <code>sha256</code> digests.</li>
  <li><strong>Diagnose silent build failures</strong> caused by <code>|| echo</code> neutralizing <code>set -e</code>, lockfile drift in <code>npm ci</code>, and unpinned Node runtimes.</li>
  <li><strong>Prove what a live process is running</strong> by stamping <code>phien-ban.json</code> outside Git and matching symlink targets against <code>GET /version</code>.</li>
  <li><strong>Store multiple releases on a small disk safely</strong> using hard links (<code>-rlpc --link-dest</code>), read-only release discipline, and symlink-aware pruning.</li>
</ul>
<div class="callout ok"><p><strong>Done when (whole lab):</strong></p>
<ul>
  <li><code>git archive</code> contains <code>0</code> <code>.env*</code> files, <code>0</code> <code>*.orig</code> files, no <code>tests/</code> or <code>docs/</code>, and gives the same tar hash with <code>core.autocrlf=true</code>.</li>
  <li><code>dong-goi.sh</code> exits <code>1</code> on any untracked file and outputs identical <code>sha256</code> checksums (with gzip MTIME bytes <code>00000000</code>) across two clones run seconds apart.</li>
  <li><code>build-release.sh</code> exits <code>1</code> on wrong Node major version or lockfile mismatch, builds <code>dist/</code>, prunes <code>labflow-devtool</code>, and stamps <code>dist/phien-ban.json</code> matching <code>HEAD</code>.</li>
  <li><code>kiem-tra-phien-ban.sh</code> reports <code>LECH</code> (exit <code>1</code>) when <code>hien-tai</code> is rolled back without restarting the server on <code>127.0.0.1:19351</code>, and <code>KHOP</code> (exit <code>0</code>) after restart.</li>
  <li>Four releases linked with <code>rsync -rlpc --link-dest</code> occupy ~1× disk space (shared inode, 4 links), reject writes to old releases (<code>chmod -R a-w</code> → <code>Permission denied</code>), and <code>don-ban-cu.sh</code> refuses to delete the active symlink target.</li>
</ul></div>

<h3>🧰 Setup</h3>
<p><strong>Prerequisites:</strong> macOS, Linux, or Windows WSL2 (keep files inside the Linux filesystem <code>~/...</code>, not <code>/mnt/c</code>) with <code>git</code>, <code>rsync</code>, <code>tar</code>, <code>gzip</code>, <code>xxd</code>, and <strong>Node 22+</strong>. All outputs below were measured on the authoring machine (<strong>macOS arm64, Node v26.8.1, git 2.51.1, Apple gzip 487.40.2, openrsync</strong>); exact commit hashes, timestamps, inode numbers, and install milliseconds will differ on your machine, while invariants and exit codes stay identical. No internet access or Docker daemon is needed: the starter generator creates local offline <code>.tgz</code> packages inside <code>vendor/</code>.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">labflow-api/</span><span class="lz-v">Developer working tree (Git repo): committed source + <code>.env</code>, <code>.env.production</code>, <code>tai-len/</code>, <code>logs/</code>, <code>server.mjs.orig</code>, and <code>node_modules/</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">may-chu/phat-hanh/</span><span class="lz-v">Simulated VPS immutable releases named <code>YYYYMMDD-HHMMSS-&lt;commit&gt;</code> (read-only after build; shared via hard links).</span></div>
  <div class="lz-layer"><span class="lz-k">may-chu/hien-tai</span><span class="lz-v">Atomic symlink pointing to the active release directory (swapped with <code>mv -Tf</code> on Linux or <code>mv -hf</code> on macOS).</span></div>
  <div class="lz-layer"><span class="lz-k">may-chu/chung/</span><span class="lz-v">Server-owned state and config (<code>.env</code>, <code>tai-len/</code>, <code>logs/</code>) living strictly OUTSIDE releases so deploys never overwrite them.</span></div>
</div>



<p><strong>📦 Create the complete starter kit with one block.</strong> This web lesson has no downloadable attachment — the block below <em>is</em> the starter kit. Paste it into a terminal (macOS/Linux, or WSL2/Git Bash on Windows) from any folder — it creates <code>lab-deploy-1/</code>, moves into it, and every later command in this lab runs from there. It writes every starter file byte-for-byte identical to the copy the authors ran to measure the outputs in this lab:</p>
<pre><code class="language-bash"># 📦 Recreate the complete deploy-lab-1 starter kit (6 starter files)
mkdir -p lab-deploy-1 &amp;&amp; cd lab-deploy-1
mkdir -p chay/deploy-lab-1/khoi-dau

cat &gt; chay/deploy-lab-1/khoi-dau/build-release.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
# khoi-dau/build-release.sh — BẢN HỎNG CẦN SỬA (Nhiệm vụ 3, 4 &amp; 6)
# Dùng: bash build-release.sh &lt;tep-tar-gz&gt; &lt;thu-muc-vps&gt; &lt;commit&gt; &lt;branch&gt; [npm-cache]
set -e

TARBALL="&#36;{1:?Thieu tep tarball}"
VPS="&#36;{2:?Thieu thu muc VPS}"
COMMIT="&#36;{3:?Thieu commit}"
BRANCH="&#36;{4:-main}"
CACHE="&#36;{5:-}"

# TODO (LỖI 1): Thiếu kiểm tra phiên bản Node tối thiểu (ghim runtime, vd Node &gt;= 22 hoặc REQ_NODE_MAJOR)

# TODO (LỖI 2): Đặt tên bản bằng giờ cục bộ thay vì UTC — đổi sang date -u +%Y%m%d-%H%M%S
TEN_BAN="&#36;(date +%Y%m%d-%H%M%S)-&#36;{COMMIT}"
STAGING="&#36;VPS/_staging/&#36;TEN_BAN"
rm -rf "&#36;STAGING"
mkdir -p "&#36;STAGING" "&#36;VPS/phat-hanh"

tar -xzf "&#36;TARBALL" -C "&#36;STAGING" --strip-components=1

(
  cd "&#36;STAGING"
  if [ -n "&#36;CACHE" ]; then
    export npm_config_cache="&#36;CACHE"
  fi

  # TODO (LỖI 3): Dòng &#96;|| echo "canh bao"&#96; vô hiệu hoá set -e!
  # Khi package.json lệch package-lock.json, script vẫn chạy tiếp và thoát 0!
  npm ci --offline --no-audit --no-fund || echo "canh bao: npm ci hong, van di tiep"

  node scripts/build.mjs &gt;/dev/null
)

# TODO (LỖI 4): Chưa đóng dấu dist/phien-ban.json lúc dựng (vẫn dùng tệp cũ trong git nếu có)

# TODO (LỖI 5): Dùng rsync -a --link-dest sẽ KHÔNG nối liên kết cứng khi mtime khác nhau (do npm ci vừa tạo mới)!
# Hãy đổi sang rsync -rlpc --link-dest khi có bản trước đó, và khoá chỉ-đọc thư mục bản phát hành (chmod -R a-w).
BAN_TRUOC=&#36;(ls -1 "&#36;VPS/phat-hanh" | sort | tail -n 1 || true)
DEST="&#36;VPS/phat-hanh/&#36;TEN_BAN"
mkdir -p "&#36;DEST"
if [ -n "&#36;BAN_TRUOC" ]; then
  rsync -a --link-dest="&#36;VPS/phat-hanh/&#36;BAN_TRUOC" "&#36;STAGING/" "&#36;DEST/"
else
  rsync -a "&#36;STAGING/" "&#36;DEST/"
fi

rm -rf "&#36;STAGING"
echo "Da dung ban: &#36;TEN_BAN"
EOF

cat &gt; chay/deploy-lab-1/khoi-dau/chay-loi-khoi-dau.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
# khoi-dau/chay-loi-khoi-dau.sh — Chạy thử bộ khởi đầu để thấy tận mắt các lỗi cần sửa
set -euo pipefail

DIR="&#36;(cd "&#36;(dirname "&#36;0")" &amp;&amp; pwd)"
WORK="&#36;DIR/_tmp-loi"
trap 'rm -rf "&#36;WORK"' EXIT

bash "&#36;DIR/tao-du-an-mau.sh" "&#36;WORK" &gt;/dev/null
REPO="&#36;WORK/labflow-api"
VPS="&#36;WORK/may-chu"
CACHE="&#36;WORK/.npm-cache"

sha_file() {
  if command -v sha256sum &gt;/dev/null 2&gt;&amp;1; then
    sha256sum "&#36;1" | awk '{print &#36;1}'
  else
    shasum -a 256 "&#36;1" | awk '{print &#36;1}'
  fi
}

echo "=== LOI 1: dong-goi.sh cho qua cay ban (.env.production chua theo doi) + ra 2 ma bam khac nhau ==="
bash "&#36;DIR/dong-goi.sh" "&#36;REPO" "&#36;WORK/out1"
sleep 1.2
bash "&#36;DIR/dong-goi.sh" "&#36;REPO" "&#36;WORK/out2"
COMMIT=&#36;(git -C "&#36;REPO" rev-parse --short HEAD)
H1=&#36;(sha_file "&#36;WORK/out1/labflow-&#36;{COMMIT}.tar.gz")
H2=&#36;(sha_file "&#36;WORK/out2/labflow-&#36;{COMMIT}.tar.gz")
echo "  lan 1 sha256: &#36;H1"
echo "  lan 2 sha256: &#36;H2"
echo "  byte 5-8 (MTIME) lan 1: &#36;(xxd -p -s 4 -l 4 "&#36;WORK/out1/labflow-&#36;{COMMIT}.tar.gz")"
echo "  byte 5-8 (MTIME) lan 2: &#36;(xxd -p -s 4 -l 4 "&#36;WORK/out2/labflow-&#36;{COMMIT}.tar.gz")"
[ "&#36;H1" = "&#36;H2" ] &amp;&amp; echo "  -&gt; GIONG NHAU" || echo "  -&gt; KHAC NHAU (khong tai lap duoc!)"

echo ""
echo "=== LOI 2: build-release.sh nuot loi npm ci vi co '|| echo' ==="
# Co y lam lech package.json voi package-lock.json
node -e '
  import("node:fs").then(fs =&gt; {
    const p = process.argv[1];
    const pkg = JSON.parse(fs.readFileSync(p, "utf8"));
    pkg.dependencies["labflow-shared"] = "file:./vendor/labflow-shared-2.0.0.tgz";
    fs.writeFileSync(p, JSON.stringify(pkg, null, 2) + "&#92;n");
  });
' "&#36;REPO/package.json"
git -C "&#36;REPO" add package.json
GIT_AUTHOR_DATE="2026-09-29T01:10:00Z" GIT_COMMITTER_DATE="2026-09-29T01:10:00Z" &#92;
  git -C "&#36;REPO" commit -q -m "chore: sua tay package.json quen cap nhat lockfile"
COMMIT_LECH=&#36;(git -C "&#36;REPO" rev-parse --short HEAD)
git -C "&#36;REPO" archive --format=tar --prefix=app/ HEAD | gzip -n &gt; "&#36;WORK/lech.tar.gz"
set +e
bash "&#36;DIR/build-release.sh" "&#36;WORK/lech.tar.gz" "&#36;VPS" "&#36;COMMIT_LECH" "main" "&#36;CACHE" 2&gt;&amp;1 | grep -E 'EUSAGE|Invalid:|canh bao:|Da dung ban:'
RC=&#36;{PIPESTATUS[0]}
set -e
echo "  ma thoat cua build-release.sh (ban hong): &#36;RC"

echo ""
echo "=== LOI 3: don-ban-cu.sh xoa mat ban dang duoc hien-tai tro vao ==="
mkdir -p "&#36;VPS/phat-hanh/20260929-010100-aaa1111" "&#36;VPS/phat-hanh/20260929-010200-bbb2222" "&#36;VPS/phat-hanh/20260929-010300-ccc3333"
echo "ok" &gt; "&#36;VPS/phat-hanh/20260929-010100-aaa1111/marker.txt"
ln -sfn "&#36;VPS/phat-hanh/20260929-010100-aaa1111" "&#36;VPS/hien-tai"
echo "  truoc khi don: hien-tai -&gt; &#36;(basename "&#36;(readlink -f "&#36;VPS/hien-tai")")"
GIU=2 bash "&#36;DIR/don-ban-cu.sh" "&#36;VPS"
if [ -e "&#36;VPS/hien-tai/marker.txt" ]; then
  echo "  sau khi don: dich CON TON TAI"
else
  echo "  sau khi don: LIEN KET TREO (dangling symlink) — dich da bi xoa!"
fi
EOF

cat &gt; chay/deploy-lab-1/khoi-dau/don-ban-cu.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
# khoi-dau/don-ban-cu.sh — BẢN HỎNG CẦN SỬA (Nhiệm vụ 6)
# Dùng: GIU=2 bash don-ban-cu.sh &lt;thu-muc-vps&gt;
set -euo pipefail

VPS="&#36;{1:?Thieu thu muc VPS}"
GOC="&#36;VPS/phat-hanh"
GIU="&#36;{GIU:-2}"

# TODO (LỖI 1): Không kiểm tra bản đang được symlink hien-tai trỏ vào!
# Nếu vừa lùi bản về bản cũ nhất, script này sẽ XOÁ MẤT bản đang chạy (dangling symlink)!
# TODO (LỖI 2): &#96;head -n -&#36;GIU&#96; là cờ riêng của GNU — hỏng trên macOS BSD!
# TODO (LỖI 3): Không kiểm tra mức sàn tối thiểu (GIU_TOI_THIEU=2) và thiếu bảo vệ &#36;{GOC:?}.

ls -1 "&#36;GOC" | sort | awk -v keep="&#36;GIU" '{a[NR]=&#36;0} END {for (i=1; i&lt;=NR-keep; i++) print a[i]}' | while read -r ban; do
  [ -z "&#36;ban" ] &amp;&amp; continue
  rm -rf "&#36;GOC/&#36;ban"
  echo "da xoa &#36;ban"
done
EOF

cat &gt; chay/deploy-lab-1/khoi-dau/dong-goi.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
# khoi-dau/dong-goi.sh — BẢN HỎNG CẦN SỬA (Nhiệm vụ 2)
# Dùng: bash dong-goi.sh &lt;duong-dan-repo&gt; &lt;thu-muc-xuat&gt;
set -euo pipefail

REPO="&#36;{1:?Thieu duong dan repo}"
OUT_DIR="&#36;{2:?Thieu thu muc xuat}"
mkdir -p "&#36;OUT_DIR"

cd "&#36;REPO"

# TODO (LỖI 1): git describe --dirty KHÔNG nhìn thấy tệp chưa theo dõi (như .env.production)!
# Hãy thay bằng phép kiểm dùng git status --porcelain để từ chối mọi cây bẩn (thoát 1).
NHAN=&#36;(git describe --tags --always --dirty)
case "&#36;NHAN" in
  *-dirty)
    echo "Cay ban theo git describe. Dung." &gt;&amp;2
    exit 1
    ;;
esac

COMMIT=&#36;(git rev-parse --short HEAD)
TEN="&#36;OUT_DIR/labflow-&#36;{COMMIT}.tar.gz"

# TODO (LỖI 2): gzip không có -n sẽ ghi giờ hiện tại (MTIME) trên macOS (và với tệp có tên trên Linux),
# làm 2 lần đóng gói cùng commit ra 2 mã sha256 khác nhau!
# Đồng thời hãy ghi thêm tệp &#36;{TEN}.sha256 sau khi đóng gói.
git archive --format=tar --prefix=app/ HEAD | gzip &gt; "&#36;TEN"
echo "Da dong goi: &#36;TEN"
EOF

cat &gt; chay/deploy-lab-1/khoi-dau/kiem-tra-phien-ban.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
# khoi-dau/kiem-tra-phien-ban.sh — KHUNG KHỞI ĐẦU (Nhiệm vụ 5)
# Dùng: bash kiem-tra-phien-ban.sh &lt;thu-muc-vps&gt; [port]
set -euo pipefail

VPS="&#36;{1:?Thieu thu muc VPS}"
PORT="&#36;{2:-19351}"

# TODO 1: Đọc commit mong đợi (MONG) từ đích thực sự của symlink "&#36;VPS/hien-tai"
# Gợi ý: basename "&#36;(readlink -f "&#36;VPS/hien-tai")" rồi lấy phần cuối sau dấu '-'
MONG="TODO"

# TODO 2: Gọi HTTP GET http://127.0.0.1:&#36;{PORT}/version và rút trường .commit vào biến THAT
THAT="TODO"

echo "mong doi: &#36;MONG   dang chay: &#36;THAT"

# TODO 3: So sánh "&#36;THAT" = "&#36;MONG" -&gt; in "KHOP" (thoát 0) hoặc in "LECH ..." (thoát 1)
echo "CHUA HOAN THANH TODO"
exit 2
EOF

cat &gt; chay/deploy-lab-1/khoi-dau/tao-du-an-mau.sh &lt;&lt;'KHOI_DAU_EOF'
#!/usr/bin/env bash
# tao-du-an-mau.sh — Dựng dự án mẫu LabFlow + cây làm việc "bẩn" + thư mục máy chủ giả lập
# Dùng: bash tao-du-an-mau.sh &lt;thu-muc-lam-viec&gt;
set -euo pipefail

WORK="&#36;{1:-./lab1-work}"
if [ -d "&#36;WORK" ]; then
  chmod -R u+w "&#36;WORK" 2&gt;/dev/null || true
fi
rm -rf "&#36;WORK"
mkdir -p "&#36;WORK"
WORK="&#36;(cd "&#36;WORK" &amp;&amp; pwd)"

REPO="&#36;WORK/labflow-api"
VPS="&#36;WORK/may-chu"
CACHE="&#36;WORK/.npm-cache"
mkdir -p "&#36;REPO/src" "&#36;REPO/scripts" "&#36;REPO/tests" "&#36;REPO/docs" "&#36;REPO/vendor" "&#36;CACHE"
mkdir -p "&#36;VPS/phat-hanh" "&#36;VPS/chung/tai-len" "&#36;VPS/chung/logs"

# --- 1. Tạo hai gói nội bộ dạng .tgz để npm ci chạy 100% offline (không cần mạng) ---
make_pkg() {
  local name="&#36;1" ver="&#36;2" code="&#36;3" pad_kb="&#36;{4:-0}"
  local tmp="&#36;WORK/_pkg_&#36;{name}_&#36;{ver}"
  mkdir -p "&#36;tmp"
  cat &gt; "&#36;tmp/package.json" &lt;&lt;EOF
{
  "name": "&#36;name",
  "version": "&#36;ver",
  "type": "module",
  "main": "index.mjs"
}
EOF
  printf '%s&#92;n' "&#36;code" &gt; "&#36;tmp/index.mjs"
  if [ "&#36;pad_kb" -gt 0 ]; then
    # Tạo tệp dữ liệu ~pad_kb KB cố định (mô phỏng thư viện nặng trong node_modules)
    node -e "import('node:fs').then(fs =&gt; fs.writeFileSync(process.argv[1], Buffer.alloc(&#36;{pad_kb} * 1024, 0x41)))" "&#36;tmp/payload.bin"
  fi
  (cd "&#36;tmp" &amp;&amp; npm_config_cache="&#36;CACHE" npm pack --silent &gt;/dev/null &amp;&amp; mv "&#36;{name}-&#36;{ver}.tgz" "&#36;REPO/vendor/")
  rm -rf "&#36;tmp"
}

make_pkg "labflow-shared" "1.0.0" 'export const SCHEMA_VERSION = "v1"; export const ROOMS = ["AL-201", "DE-305", "IOT-Lab-1"];' 2048
make_pkg "labflow-shared" "2.0.0" 'export const SCHEMA_VERSION = "v2"; export const ROOMS = ["AL-201", "DE-305", "IOT-Lab-1", "AI-402"];' 2048
make_pkg "labflow-devtool" "1.0.0" 'export const TOOL = "dev-only-linter";' 1024

# --- 2. Tạo mã nguồn LabFlow API ---
cat &gt; "&#36;REPO/package.json" &lt;&lt;'EOF'
{
  "name": "labflow-api",
  "version": "1.0.0",
  "type": "module",
  "engines": {
    "node": "&gt;=22"
  },
  "scripts": {
    "build": "node scripts/build.mjs",
    "start": "node dist/server.mjs"
  },
  "dependencies": {
    "labflow-shared": "file:./vendor/labflow-shared-1.0.0.tgz"
  },
  "devDependencies": {
    "labflow-devtool": "file:./vendor/labflow-devtool-1.0.0.tgz"
  }
}
EOF

cat &gt; "&#36;REPO/scripts/build.mjs" &lt;&lt;'EOF'
import fs from 'node:fs';
import path from 'node:path';

fs.rmSync('dist', { recursive: true, force: true });
fs.mkdirSync('dist', { recursive: true });
for (const file of fs.readdirSync('src')) {
  fs.copyFileSync(path.join('src', file), path.join('dist', file));
}
console.log('Build dist/ xong.');
EOF

cat &gt; "&#36;REPO/src/server.mjs" &lt;&lt;'EOF'
import http from 'node:http';
import fs from 'node:fs';
import { SCHEMA_VERSION, ROOMS } from 'labflow-shared';

const PORT = Number(process.env.PORT || 19351);
const versionPath = new URL('./phien-ban.json', import.meta.url);

// Đọc tệp phiên bản MỘT lần lúc khởi động — phản ánh đúng tiến trình đang chạy trong RAM
const phienBan = fs.existsSync(versionPath)
  ? JSON.parse(fs.readFileSync(versionPath, 'utf8'))
  : { commit: 'unknown', built_at: 'unknown', branch: 'unknown' };

const server = http.createServer((req, res) =&gt; {
  if (req.url === '/version') {
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify(phienBan) + '&#92;n');
  }
  if (req.url === '/health') {
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ ok: true, service: 'labflow-api' }) + '&#92;n');
  }
  if (req.url === '/api/rooms') {
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ schema: SCHEMA_VERSION, rooms: ROOMS }) + '&#92;n');
  }
  res.writeHead(404, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not Found' }) + '&#92;n');
});

server.listen(PORT, '127.0.0.1', () =&gt; {
  console.log(&#96;labflow-api lang nghe tren 127.0.0.1:&#36;{PORT} (commit=&#36;{phienBan.commit})&#96;);
});
EOF

cat &gt; "&#36;REPO/tests/rooms.test.mjs" &lt;&lt;'EOF'
import assert from 'node:assert/strict';
assert.equal(1 + 1, 2);
console.log('rooms test ok');
EOF

cat &gt; "&#36;REPO/docs/architecture.md" &lt;&lt;'EOF'
# LabFlow Architecture Notes
Tai lieu noi bo SWP391 — khong can gui len VPS production.
EOF

# .gitignore cố ý THIẾU .env.production, *.orig và src/phien-ban.json
cat &gt; "&#36;REPO/.gitignore" &lt;&lt;'EOF'
node_modules/
dist/
.env
tai-len/
logs/
EOF

# Sinh package-lock.json khớp 1.0.0
(cd "&#36;REPO" &amp;&amp; npm_config_cache="&#36;CACHE" npm install --package-lock-only --offline --no-audit --no-fund &gt;/dev/null 2&gt;&amp;1)

# --- 3. Khởi tạo repo git với 2 commit (commit 2 cố ý commit nhầm phien-ban.json gọi tên commit CHA) ---
(
  cd "&#36;REPO"
  git init -q -b main
  git config user.name "LabFlow Dev"
  git config user.email "dev@labflow.local"
  git add .
  GIT_AUTHOR_DATE="2026-09-29T01:00:00Z" GIT_COMMITTER_DATE="2026-09-29T01:00:00Z" &#92;
    git commit -q -m "feat: khoi tao labflow-api"
  git tag v1.0.0

  CHA=&#36;(git rev-parse --short HEAD)
  cat &gt; src/phien-ban.json &lt;&lt;EOF
{"commit":"&#36;CHA","built_at":"2026-09-29T01:02:00Z","branch":"main"}
EOF
  git add src/phien-ban.json
  GIT_AUTHOR_DATE="2026-09-29T01:05:00Z" GIT_COMMITTER_DATE="2026-09-29T01:05:00Z" &#92;
    git commit -q -m "chore: them phien-ban.json (sai cach - commit vao git)"
)

# --- 4. Gài các tệp rác / bí mật / trạng thái lúc chạy vào cây làm việc ---
cat &gt; "&#36;REPO/.env" &lt;&lt;'EOF'
DATABASE_URL=postgres://dev:devpass@localhost:5432/labflow_dev
JWT_SECRET=dev-secret-chi-dung-tren-laptop
EOF

cat &gt; "&#36;REPO/.env.production" &lt;&lt;'EOF'
DATABASE_URL=postgres://prod:mat-khau-production-khong-duoc-lo@db:5432/labflow
JWT_SECRET=khoa-ky-jwt-production-bi-mat
EOF

mkdir -p "&#36;REPO/tai-len" "&#36;REPO/logs"
printf 'FAKE-JPEG-BIEN-BAN-MUON-THIET-BI&#92;n' &gt; "&#36;REPO/tai-len/bien-ban-al201.jpg"
printf '2026-09-29T01:06:00Z INFO server started&#92;n' &gt; "&#36;REPO/logs/app.log"
cp "&#36;REPO/src/server.mjs" "&#36;REPO/src/server.mjs.orig"

# Cài node_modules trong cây làm việc để mô phỏng laptop dev thật
(cd "&#36;REPO" &amp;&amp; npm_config_cache="&#36;CACHE" npm ci --offline --no-audit --no-fund &gt;/dev/null 2&gt;&amp;1)

# --- 5. Chuẩn bị trạng thái &amp; cấu hình trên "VPS" giả lập (chung/) ---
cat &gt; "&#36;VPS/chung/.env" &lt;&lt;'EOF'
DATABASE_URL=postgres://prod:real-server-only@127.0.0.1:5432/labflow
PORT=19351
EOF
printf 'ANH-SINH-VIEN-TAI-LEN-TREN-SERVER&#92;n' &gt; "&#36;VPS/chung/tai-len/anh-that-tren-vps.jpg"

echo "Da dung xong moi truong lab tai: &#36;WORK"
echo "  Repo: &#36;REPO"
echo "  VPS:  &#36;VPS"
KHOI_DAU_EOF</code></pre>

<p>Starter files live in <code>chay/deploy-lab-1/khoi-dau/</code>. <strong>Always run all commands in Tasks 1–6 from the workspace root directory</strong> (the folder containing <code>chay/deploy-lab-1/</code> and <code>./lab1-work/</code>). First, generate the sample workspace, copy the four starter scripts into <code>./lab1-work/scripts/</code> (where you will edit them, keeping <code>khoi-dau/</code> untouched as a reference — if you prefer editing in place, swap <code>./lab1-work/scripts/</code> for <code>chay/deploy-lab-1/khoi-dau/</code>), and run the bug-reproduction script to see all three built-in bugs fail live:</p>
<pre><code class="language-bash"># 1. Generate the sample LabFlow workspace + simulated VPS directory
bash chay/deploy-lab-1/khoi-dau/tao-du-an-mau.sh ./lab1-work

# 2. Copy the 4 starter scripts into ./lab1-work/scripts/ to edit during Tasks 2-6
mkdir -p ./lab1-work/scripts
cp chay/deploy-lab-1/khoi-dau/dong-goi.sh chay/deploy-lab-1/khoi-dau/build-release.sh chay/deploy-lab-1/khoi-dau/kiem-tra-phien-ban.sh chay/deploy-lab-1/khoi-dau/don-ban-cu.sh ./lab1-work/scripts/

# 3. Run the starter bug-reproduction harness to observe the failures first-hand
bash chay/deploy-lab-1/khoi-dau/chay-loi-khoi-dau.sh</code></pre>
<p>Expected output from the broken starter kit (measured on macOS arm64, Node v26.8.1 — your commit hashes, sha256 digests, and timestamps will differ):</p>
<div class="out">=== LOI 1: dong-goi.sh cho qua cay ban (.env.production chua theo doi) + ra 2 ma bam khac nhau ===
…
  lan 1 sha256: 2970f5e946fcab11dab2e076f65b2a8e69f5e99baf676e4292c75d1c0f885a59
  lan 2 sha256: 5dd6d38d6478e5748ecef1fbd022a6de487e369e4b8ba047fa0aa5e7d6a25dc6
  byte 5-8 (MTIME) lan 1: f577156b
  byte 5-8 (MTIME) lan 2: f677156b
  -&gt; KHAC NHAU (khong tai lap duoc!)

=== LOI 2: build-release.sh nuot loi npm ci vi co '|| echo' ===
npm error code EUSAGE
npm error Invalid: lock file's labflow-shared@1.0.0 does not satisfy labflow-shared@2.0.0
canh bao: npm ci hong, van di tiep
Da dung ban: 20261206-215759-08a7952
  ma thoat cua build-release.sh (ban hong): 0

=== LOI 3: don-ban-cu.sh xoa mat ban dang duoc hien-tai tro vao ===
  truoc khi don: hien-tai -&gt; 20260929-010100-aaa1111
da xoa 20260929-010100-aaa1111
da xoa 20260929-010200-bbb2222
  sau khi don: LIEN KET TREO (dangling symlink) — dich da bi xoa!</div>
<p>Look at <code>chay/deploy-lab-1/khoi-dau/dong-goi.sh</code> and <code>chay/deploy-lab-1/khoi-dau/kiem-tra-phien-ban.sh</code> to see the <code>TODO</code> markers you will fix step by step:</p>
<pre><code class="language-bash"><span class="tok-comment"># Excerpt from khoi-dau/dong-goi.sh (has 2 deliberate bugs marked TODO)</span>
NHAN=$(git describe --tags --always --dirty)
case "$NHAN" in
  *-dirty) echo "Cay ban theo git describe. Dung." &gt;&amp;2; exit 1 ;;
esac
COMMIT=$(git rev-parse --short HEAD)
TEN="$OUT_DIR/labflow-&#36;{COMMIT}.tar.gz"
git archive --format=tar --prefix=app/ HEAD | gzip &gt; "$TEN"</code></pre>
<pre><code class="language-bash"><span class="tok-comment"># Excerpt from khoi-dau/kiem-tra-phien-ban.sh (skeleton with TODOs)</span>
MONG="TODO"   <span class="tok-comment"># TODO 1: read commit from readlink -f "$VPS/hien-tai"</span>
THAT="TODO"   <span class="tok-comment"># TODO 2: GET http://127.0.0.1:&#36;{PORT}/version and extract .commit</span>
echo "mong doi: $MONG   dang chay: $THAT"
<span class="tok-comment"># TODO 3: compare "$THAT" = "$MONG" -&gt; print KHOP (exit 0) or LECH (exit 1)</span></code></pre>

<h3>🛠 Tasks</h3>

<h4>Task 1 — Inventory the working tree, block leaks, and add <code>.gitattributes</code></h4>
<p><strong>Why:</strong> As covered in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-1-1-cay-lam-viec-co-gi">Lesson 1.1</a> and <a href="/courses/deploy-vps/learn?lessonSlug=deploy-1-2-tao-tac-tai-lap-duoc">Lesson 1.2</a>, a working tree holds four different categories of files, and exclude lists drift the moment someone adds <code>.env.production</code> without updating <code>.gitignore</code>.</p>
<p><strong>What to do (run from the workspace root directory):</strong></p>
<ol>
  <li>Inspect <code>./lab1-work/labflow-api</code> with the 5-minute inventory (<code>git -C ./lab1-work/labflow-api status --porcelain --ignored</code> and <code>find</code> for <code>.env*</code>). Label each <code>??</code> and <code>!!</code> entry as <em>source</em>, <em>derived</em>, <em>runtime state</em>, <em>config</em>, or <em>junk</em> using the question: <em>"If this path is deleted on the server, do I lose anything?"</em> — then check your labels against the collapsible sample table below.</li>
  <li>Compare entry counts and leaked <code>.env*</code> / <code>*.orig</code> counts across three packaging methods: raw <code>tar -czf</code>, <code>rsync -an --exclude-from=.gitignore --exclude=.git</code>, and <code>git archive --format=tar --prefix=app/ HEAD | gzip -n</code>.</li>
  <li>Create <code>./lab1-work/labflow-api/.gitattributes</code> with <code>* text=auto eol=lf</code> (blocks Windows CRLF drift) plus <code>export-ignore</code> rules for <code>tests/</code>, <code>docs/</code>, <code>*.test.mjs</code>, and <code>.gitattributes</code>. Also harden <code>./lab1-work/labflow-api/.gitignore</code> with <code>.env*</code>, <code>!.env.example</code>, <code>*.orig</code>, and <code>src/phien-ban.json</code>, then commit both files and verify the archive contents and CRLF invariance.</li>
</ol>
<pre><code class="language-bash"><span class="tok-comment"># 1A &amp; 1B. Run from the workspace root (subshells keep your shell at the root)</span>
git -C ./lab1-work/labflow-api status --porcelain --ignored
(cd ./lab1-work/labflow-api &amp;&amp; find . -name '.env*' -not -path './.git/*' | sort)

<span class="tok-comment"># 1C. Compare raw tar vs rsync --exclude-from=.gitignore vs git archive</span>
(cd ./lab1-work/labflow-api &amp;&amp; tar -czf ../tho.tgz .)
printf "tar tho:                     %4s muc | .env*: %s | *.orig: %s&#92;n" &#92;
  "$(tar -tzf ./lab1-work/tho.tgz | wc -l | tr -d ' ')" &#92;
  "$(tar -tzf ./lab1-work/tho.tgz | grep -c '&#92;.env' || true)" &#92;
  "$(tar -tzf ./lab1-work/tho.tgz | grep -c '&#92;.orig$' || true)"

RSYNC_LIST=$(cd ./lab1-work/labflow-api &amp;&amp; rsync -an --out-format="%n" --exclude-from=.gitignore --exclude=.git ./ ../rsync-dich/)
printf "rsync --exclude-from=.gitig: %4s muc | .env*: %s | *.orig: %s&#92;n" &#92;
  "$(printf '%s&#92;n' "$RSYNC_LIST" | grep -v '^$' | wc -l | tr -d ' ')" &#92;
  "$(printf '%s&#92;n' "$RSYNC_LIST" | grep -c '&#92;.env' || true)" &#92;
  "$(printf '%s&#92;n' "$RSYNC_LIST" | grep -c '&#92;.orig$' || true)"

git -C ./lab1-work/labflow-api archive --format=tar --prefix=app/ HEAD | gzip -n &gt; ./lab1-work/ga.tgz
printf "git archive (truoc attr):    %4s muc | .env*: %s | *.orig: %s&#92;n" &#92;
  "$(tar -tzf ./lab1-work/ga.tgz | wc -l | tr -d ' ')" &#92;
  "$(tar -tzf ./lab1-work/ga.tgz | grep -c '&#92;.env' || true)" &#92;
  "$(tar -tzf ./lab1-work/ga.tgz | grep -c '&#92;.orig$' || true)"

<span class="tok-comment"># 1D. After creating &amp; committing .gitattributes and updated .gitignore, verify contents &amp; CRLF</span>
git -C ./lab1-work/labflow-api archive --format=tar --prefix=app/ HEAD | gzip -n | tar -tzf - | sort
git -C ./lab1-work/labflow-api archive --format=tar HEAD | shasum -a 256 | awk '{print substr($1,1,16)}'
git -C ./lab1-work/labflow-api -c core.autocrlf=true archive --format=tar HEAD | shasum -a 256 | awk '{print substr($1,1,16)}'</code></pre>
<p>Expected output (captured from the reference runner <code>chay/deploy-lab-1/giai/chay-nhiem-vu-1-2-3-6.sh</code>, which adds <code>=== ... ===</code> section headers; when running commands individually, match the entry counts, leak counts, archive list, and the two identical hash prefixes at the end):</p>
<div class="out">=== 1A. Kiem ke 5 phut: tep chua theo doi (??) va bi bo qua (!!) ===
?? .env.production
?? src/server.mjs.orig
!! .env
!! logs/
!! node_modules/
!! tai-len/

=== 1B. Tim moi tep .env* trong cay lam viec ===
./.env
./.env.production

=== 1C. So sanh 3 cach dong goi tren cung thu muc ===
  tar tho:                       112 muc | .env*: 2 | *.orig: 1
  rsync --exclude-from=.gitig:    19 muc | .env*: 1 | *.orig: 1
  git archive (truoc attr):       17 muc | .env*: 0 | *.orig: 0

=== 1D. Them .gitattributes (export-ignore + eol=lf) va sua .gitignore ===
  Noi dung tao tac sau .gitattributes:
app/
app/.gitignore
app/package-lock.json
app/package.json
app/scripts/
app/scripts/build.mjs
app/src/
app/src/phien-ban.json
app/src/server.mjs
app/vendor/
app/vendor/labflow-devtool-1.0.0.tgz
app/vendor/labflow-shared-1.0.0.tgz
app/vendor/labflow-shared-2.0.0.tgz
  Kiem tra core.autocrlf=true (gia lap Windows) khi da co '* text=auto eol=lf':
    mac dinh:            eb693bdcc0f011bb
    core.autocrlf=true:  eb693bdcc0f011bb
    -&gt; GIONG HET (khong dinh CRLF)</div>
<details><summary>Sample classification table for Step 1 (open after labeling yourself)</summary>
  <table>
    <thead>
      <tr><th>Path</th><th>Flag</th><th>Category</th><th>Why ("deleted on server" test)</th></tr>
    </thead>
    <tbody>
      <tr><td><code>.env.production</code></td><td><code>??</code></td><td>Config</td><td>Production DB password &amp; JWT secret — lives only in <code>may-chu/chung/.env</code>, never in Git or the artifact.</td></tr>
      <tr><td><code>src/server.mjs.orig</code></td><td><code>??</code></td><td>Junk (none of the 4 groups)</td><td>Editor/merge backup leftover — delete it and ignore <code>*.orig</code>; never ship.</td></tr>
      <tr><td><code>.env</code></td><td><code>!!</code></td><td>Config</td><td>Local developer credentials — stays on your laptop, never shipped.</td></tr>
      <tr><td><code>logs/</code></td><td><code>!!</code></td><td>Runtime state</td><td>Written while the process runs — on the server lives outside releases in <code>may-chu/chung/logs/</code>.</td></tr>
      <tr><td><code>node_modules/</code></td><td><code>!!</code></td><td>Derived</td><td>Rebuilt deterministically from <code>package-lock.json</code> via <code>npm ci</code> — never committed or copied across OSes.</td></tr>
      <tr><td><code>tai-len/</code></td><td><code>!!</code></td><td>Runtime state</td><td>Student uploaded files — deleting it on the server loses user data permanently; lives in <code>may-chu/chung/tai-len/</code>.</td></tr>
    </tbody>
  </table>
</details>
<p>Notice <code>app/src/phien-ban.json</code> still appears in the archive because it was wrongly committed into Git earlier — you will remove it in Task 4.</p>
<p><strong>Done when:</strong> You have classified all 6 <code>??</code>/<code>!!</code> entries and checked against the sample table, <code>git archive</code> has <code>0</code> <code>.env*</code> and <code>0</code> <code>*.orig</code> files, neither <code>tests/</code> nor <code>docs/</code> appears in <code>tar -tzf</code>, and the default vs <code>core.autocrlf=true</code> tar hashes are identical.</p>

<h4>Task 2 — Build a byte-reproducible artifact and enforce clean-tree checks</h4>
<p><strong>Why:</strong> In <a href="/courses/deploy-vps/learn?lessonSlug=deploy-1-2-tao-tac-tai-lap-duoc">Lesson 1.2</a> and <a href="/courses/deploy-vps/learn?lessonSlug=deploy-1-4-dat-ten-ban-phat-hanh">Lesson 1.4</a>, you saw two traps: Apple <code>gzip</code> on macOS writes the current timestamp into header bytes 5–8 (<code>MTIME</code>) even when reading from stdin, and <code>git describe --dirty</code> ignores untracked files completely.</p>
<p><strong>What to do (edit <code>./lab1-work/scripts/dong-goi.sh</code>, run commands from the workspace root):</strong></p>
<ol>
  <li>Edit <code>./lab1-work/scripts/dong-goi.sh</code> so it rejects any dirty working tree using <code>[ -n "$(git status --porcelain)" ]</code> (printing the dirty files to <code>stderr</code> and exiting <code>1</code>).</li>
  <li>Replace <code>gzip</code> with <code>gzip -n</code> and write a matching <code>.sha256</code> file (supporting both Linux <code>sha256sum</code> and macOS <code>shasum -a 256</code>).</li>
  <li>Test the failure branch by creating an untracked file <code>nhap-tam.txt</code>: verify <code>git describe --tags --always --dirty</code> misses it while <code>./lab1-work/scripts/dong-goi.sh</code> exits <code>1</code>. Then remove untracked files, clone the repo twice 1.2 seconds apart, run <code>./lab1-work/scripts/dong-goi.sh</code> on both clones, and inspect header bytes 5–8 with <code>xxd -p -s 4 -l 4</code>.</li>
</ol>
<pre><code class="language-bash"><span class="tok-comment"># 1. Verify dirty-tree rejection with an untracked file</span>
touch ./lab1-work/labflow-api/nhap-tam.txt
git -C ./lab1-work/labflow-api describe --tags --always --dirty
bash ./lab1-work/scripts/dong-goi.sh ./lab1-work/labflow-api ./lab1-work/pkg-ban; echo "exit=$?"
rm -f ./lab1-work/labflow-api/nhap-tam.txt ./lab1-work/labflow-api/src/server.mjs.orig

<span class="tok-comment"># 2. Clone twice 1.2s apart and verify byte-identical artifacts</span>
git clone -q ./lab1-work/labflow-api ./lab1-work/clone-1
sleep 1.2
git clone -q ./lab1-work/labflow-api ./lab1-work/clone-2
bash ./lab1-work/scripts/dong-goi.sh ./lab1-work/clone-1 ./lab1-work/out-a
sleep 1.2
bash ./lab1-work/scripts/dong-goi.sh ./lab1-work/clone-2 ./lab1-work/out-b
xxd -p -s 4 -l 4 ./lab1-work/out-a/labflow-*.tar.gz
xxd -p -s 4 -l 4 ./lab1-work/out-b/labflow-*.tar.gz</code></pre>
<p>Expected output (captured from <code>chay-nhiem-vu-1-2-3-6.sh</code> with section headers; your commit ID and <code>sha256</code> digest will differ if you created extra commits, but exit code <code>1</code> on the dirty tree, identical digests across both clones, and <code>00000000</code> in bytes 5–8 must match):</p>
<div class="out">=== 2A. git describe --dirty BO SOT tep chua theo doi, git status --porcelain BAT DUOC ===
  git describe --tags --always --dirty: v1.0.0-2-gc64e0dc
  git status --porcelain:
    ?? nhap-tam.txt
  Chay giai/dong-goi.sh khi cay con tep chua theo doi:
    LOI: Cay lam viec con thay doi hoac tep chua theo doi. Dung dong goi.
    ?? nhap-tam.txt
  ma thoat khi cay ban: 1

=== 2B. Hai ban clone sach cach nhau 1.2 giay -&gt; dong goi bang giai/dong-goi.sh ===
  Lan 1 (clone-1):
    bd6afe726c26bc009eec03fdc6c6f073d5efc7b1e172add56805c769b92036bd  labflow-c64e0dc.tar.gz
  Lan 2 (clone-2):
    bd6afe726c26bc009eec03fdc6c6f073d5efc7b1e172add56805c769b92036bd  labflow-c64e0dc.tar.gz
  Header gzip byte 5-8 (MTIME) lan 1: 00000000
  Header gzip byte 5-8 (MTIME) lan 2: 00000000
  -&gt; GIONG HET TOI TUNG BYTE (tai lap duoc)</div>
<p><em>Note on Linux vs macOS when archiving built directories:</em> If you must package a generated <code>dist/</code> folder with GNU <code>tar</code> on a Linux VPS, pin metadata via <code>SOURCE_DATE_EPOCH=$(git log -1 --format=%ct)</code> and <code>--sort=name --mtime="@&#36;{SOURCE_DATE_EPOCH}" --owner=0 --group=0 --numeric-owner</code> plus <code>gzip -n</code> (macOS <code>bsdtar</code> does not support <code>--sort=name</code> or <code>--mtime</code>).</p>
<p><strong>Done when:</strong> <code>./lab1-work/scripts/dong-goi.sh</code> exits <code>1</code> whenever <code>nhap-tam.txt</code> exists, produces two identical <code>sha256</code> digests across two clones, and <code>xxd -p -s 4 -l 4</code> prints <code>00000000</code>.</p>

<h4>Task 3 — Incident debug #1: fix broken <code>set -e</code>, lockfile mismatch, and unpinned Node</h4>
<p><strong>Why:</strong> <a href="/courses/deploy-vps/learn?lessonSlug=deploy-1-3-tao-tac-phai-dung">Lesson 1.3</a> showed two silent killers: a lockfile never pins the Node runtime version, and writing <code>npm ci || echo "canh bao"</code> disables <code>set -e</code> for that command so the script builds a half-broken release and exits <code>0</code>.</p>
<p><strong>What to do (edit <code>./lab1-work/scripts/build-release.sh</code>, run commands from the workspace root):</strong></p>
<ol>
  <li>Upgrade <code>./lab1-work/scripts/build-release.sh</code> to start with <code>set -euo pipefail</code>.</li>
  <li>Add a Node runtime check at the top (rejecting Node major &lt; 22, or != <code>REQ_NODE_MAJOR</code> when specified for testing).</li>
  <li>Remove <code>|| echo "canh bao: npm ci hong, van di tiep"</code> so <code>npm ci --offline --no-audit --no-fund --ignore-scripts</code> aborts immediately with exit <code>1</code> on any mismatch. After <code>node scripts/build.mjs</code> (in your own real project outside a restricted sandbox you can also invoke <code>npm run build</code>), run <code>npm prune --omit=dev --offline --no-audit --no-fund</code> so <code>labflow-devtool</code> is stripped from the final release.</li>
  <li>Test all three paths using the full sequence below: (a) forced wrong Node major (<code>REQ_NODE_MAJOR=20</code>) → exit <code>1</code>; (b) clone to <code>clone-lech</code>, mutate <code>package.json</code> to <code>labflow-shared-2.0.0.tgz</code> without updating <code>package-lock.json</code>, commit, pack into <code>out-lech/</code>, and build → <code>EUSAGE</code> and exit <code>1</code>; (c) clean matching lockfile → builds <code>dist/</code> and leaves only <code>labflow-shared</code> in <code>node_modules/</code>.</li>
</ol>
<pre><code class="language-bash"><span class="tok-comment"># Read the clean commit hash packaged in Task 2</span>
COMMIT=$(git -C ./lab1-work/labflow-api rev-parse --short HEAD)

<span class="tok-comment"># 3A. Test runtime pin guard (expected: exit 1)</span>
REQ_NODE_MAJOR=20 bash ./lab1-work/scripts/build-release.sh "./lab1-work/out-a/labflow-&#36;{COMMIT}.tar.gz" ./lab1-work/may-chu "$COMMIT" main ./lab1-work/.npm-cache
echo "exit=$?"

<span class="tok-comment"># 3B. Create a clone with package.json drifting from package-lock.json, pack, and build (expected: EUSAGE + exit 1)</span>
rm -rf ./lab1-work/clone-lech ./lab1-work/out-lech
git clone -q ./lab1-work/labflow-api ./lab1-work/clone-lech
node -e '
  const fs = require("node:fs");
  const p = process.argv[1];
  const pkg = JSON.parse(fs.readFileSync(p, "utf8"));
  pkg.dependencies["labflow-shared"] = "file:./vendor/labflow-shared-2.0.0.tgz";
  fs.writeFileSync(p, JSON.stringify(pkg, null, 2) + "&#92;n");
' ./lab1-work/clone-lech/package.json
git -C ./lab1-work/clone-lech config user.name "LabFlow Dev"
git -C ./lab1-work/clone-lech config user.email "dev@labflow.local"
git -C ./lab1-work/clone-lech commit -am "chore: lech lockfile"
COMMIT_LECH=$(git -C ./lab1-work/clone-lech rev-parse --short HEAD)
bash ./lab1-work/scripts/dong-goi.sh ./lab1-work/clone-lech ./lab1-work/out-lech
bash ./lab1-work/scripts/build-release.sh "./lab1-work/out-lech/labflow-&#36;{COMMIT_LECH}.tar.gz" ./lab1-work/may-chu "$COMMIT_LECH" main ./lab1-work/.npm-cache
echo "exit=$?"

<span class="tok-comment"># 3C. Test clean build + prune devDependencies</span>
bash ./lab1-work/scripts/build-release.sh "./lab1-work/out-a/labflow-&#36;{COMMIT}.tar.gz" ./lab1-work/may-chu "$COMMIT" main ./lab1-work/.npm-cache
ls -1 ./lab1-work/may-chu/phat-hanh/*/node_modules</code></pre>
<p>Expected output (captured from <code>chay-nhiem-vu-1-2-3-6.sh</code> on macOS arm64, Node v26.8.1 — your Node version, release timestamp, and install ms will match your machine; focus on exit codes <code>1</code>, <code>EUSAGE</code>, and <code>labflow-shared</code> being the only remaining package):</p>
<div class="out">=== 3A. Chot kiem phien ban Node: ep sai REQ_NODE_MAJOR=20 ===
  Sai phien ban Node: v26.8.1 (yeu cau v20.x)
  ma thoat: 1

=== 3B. Lam lech package.json voi package-lock.json -&gt; giai/build-release.sh PHAI dung (exit 1) ===
  npm error code EUSAGE
  npm error &#96;npm ci&#96; can only install packages when your package.json and package-lock.json or npm-shrinkwrap.json are in sync. Please update your lock file with &#96;npm install&#96; before continuing.
  npm error Invalid: lock file's labflow-shared@1.0.0 does not satisfy labflow-shared@2.0.0
  ma thoat cua giai/build-release.sh khi lockfile lech: 1

=== 3C. Dung ban sach voi lockfile khop + tia devDependencies ===
  added 2 packages in 168ms
  Build dist/ xong.
  removed 1 package in 139ms
  Da dung ban sach: 20260929-011500-c64e0dc
  Cac goi con lai trong node_modules sau npm prune --omit=dev:
    labflow-shared</div>
<p><strong>Done when:</strong> Wrong Node major exits <code>1</code>, lockfile mismatch prints <code>EUSAGE</code> and exits <code>1</code> without modifying <code>package-lock.json</code>, and the clean build leaves only <code>labflow-shared</code> inside <code>node_modules/</code> (no <code>labflow-devtool</code>).</p>

<h4>Task 4 — Name releases in UTC and stamp <code>/version</code> outside Git</h4>
<p><strong>Why:</strong> <a href="/courses/deploy-vps/learn?lessonSlug=deploy-1-4-dat-ten-ban-phat-hanh">Lesson 1.4</a> proved the chicken-and-egg flaw: a version file committed into Git always names an older commit (its parent at commit time). Naming folders in local time also breaks sorting when laptops (UTC+7) and servers (UTC) disagree.</p>
<p><strong>What to do (edit <code>./lab1-work/scripts/build-release.sh</code>, run commands from the workspace root):</strong></p>
<ol>
  <li>Inspect <code>./lab1-work/labflow-api</code>: compare <code>git rev-parse --short HEAD</code> and <code>git log --oneline -n 3</code> against the <code>commit</code> field inside the committed <code>src/phien-ban.json</code>. Confirm that <code>commit</code> in the file differs from <code>HEAD</code> and names an older commit (on a freshly generated repo it matches <code>HEAD~1</code>; continuing sequentially after Task 1&#39;s commit, it matches <code>HEAD~2</code>).</li>
  <li>Remove <code>src/phien-ban.json</code> from Git tracking (<code>git rm --cached src/phien-ban.json</code>), keep it in <code>.gitignore</code> (it is a derived file — category 2!), and commit.</li>
  <li>Update <code>./lab1-work/scripts/build-release.sh</code> to name every release using UTC: <code>&#36;(date -u +%Y%m%d-%H%M%S)-&#36;{COMMIT}</code>, and write <code>dist/phien-ban.json</code> <em>at build time</em> with exactly three safe fields: <code>commit</code>, <code>built_at</code> (<code>date -u +%Y-%m-%dT%H:%M:%SZ</code>), and <code>branch</code> (never secrets, env vars, or dependency lists).</li>
  <li>Clear any test release left over from Task 3C, then run the 3-step loop below to make 3 commits to <code>src/server.mjs</code>, package and build all 3 releases into <code>./lab1-work/may-chu/phat-hanh/</code> with <code>sleep 1</code> between builds (so consecutive builds do not land in the same <code>HHMMSS</code> second and fall back to random commit-hash sorting), and verify <code>ls -1 may-chu/phat-hanh | sort</code> lists them oldest-to-newest.</li>
</ol>
<pre><code class="language-bash"><span class="tok-comment"># 1. Prove the committed version file differs from HEAD and names an older commit</span>
git -C ./lab1-work/labflow-api rev-parse --short HEAD
git -C ./lab1-work/labflow-api log --oneline -n 3
cat ./lab1-work/labflow-api/src/phien-ban.json

<span class="tok-comment"># 2. Untrack src/phien-ban.json so it is stamped only at build time</span>
git -C ./lab1-work/labflow-api rm --cached src/phien-ban.json
rm -f ./lab1-work/labflow-api/src/phien-ban.json
git -C ./lab1-work/labflow-api commit -m "chore: stop tracking phien-ban.json"

<span class="tok-comment"># 3. Build 3 consecutive UTC-named releases (sleep 1 avoids colliding HHMMSS seconds)</span>
chmod -R u+w ./lab1-work/may-chu/phat-hanh 2&gt;/dev/null || true
rm -rf ./lab1-work/may-chu/phat-hanh/*
for step in 1 2 3; do
  printf '// deploy step %s&#92;n' "$step" &gt;&gt; ./lab1-work/labflow-api/src/server.mjs
  git -C ./lab1-work/labflow-api add src/server.mjs
  git -C ./lab1-work/labflow-api commit -q -m "feat: cap nhat labflow buoc $step"
  C_STEP=$(git -C ./lab1-work/labflow-api rev-parse --short HEAD)
  bash ./lab1-work/scripts/dong-goi.sh ./lab1-work/labflow-api ./lab1-work/pkgs
  bash ./lab1-work/scripts/build-release.sh "./lab1-work/pkgs/labflow-&#36;{C_STEP}.tar.gz" ./lab1-work/may-chu "$C_STEP" main ./lab1-work/.npm-cache
  sleep 1
done

<span class="tok-comment"># 4. Verify chronological order and stamped phien-ban.json inside each release</span>
ls -1 ./lab1-work/may-chu/phat-hanh | sort
head -n 1 ./lab1-work/may-chu/phat-hanh/*/dist/phien-ban.json</code></pre>
<p>Expected output (captured from <code>chay/deploy-lab-1/giai/chay-nhiem-vu-4-5.sh</code>, which runs on a fresh repo so <code>src/phien-ban.json</code> matches <code>HEAD~1</code> — on your sequential repo after Task 1 it will match <code>HEAD~2</code>, still ≠ <code>HEAD</code>; likewise, the <code>20260929-013100-…</code> timestamps below were pinned via <code>RELEASE_NAME</code> by the runner, whereas on your machine the date and UTC time prefix will reflect your real UTC clock):</p>
<div class="out">=== 4A. Loi con-ga-qua-trung: src/phien-ban.json bi commit trong git ===
  HEAD hien tai:                       b2977b0
  commit ghi trong src/phien-ban.json: 51e3e67
  cha cua HEAD (HEAD~1):               51e3e67
  -&gt; LECH: tep commit vao git LUON goi ten commit CHA

=== 4B. Go src/phien-ban.json khoi git, them .gitignore, dung 3 ban dat ten UTC ===
  ls -1 may-chu/phat-hanh (sap xep dung thu tu thoi gian):
    20260929-013100-a9a6971
    20260929-013200-07a5526
    20260929-013300-1b799a5</div>
<p><strong>Done when:</strong> Before removing it, <code>commit</code> inside <code>src/phien-ban.json</code> ≠ <code>git rev-parse --short HEAD</code>; after removing it, <code>git ls-files src/phien-ban.json</code> prints nothing; all 3 releases built ≥1 second apart match UTC <code>YYYYMMDD-HHMMSS-&lt;short-commit&gt;</code>, sort oldest-to-newest, and each release&#39;s <code>dist/phien-ban.json</code> matches its own folder&#39;s commit hash.</p>

<h4>Task 5 — Incident debug #2: catch a rollback that forgot to restart Node</h4>
<p><strong>Why:</strong> Flipping the symlink changes files on disk, not the Node process already loaded in RAM (<a href="/courses/deploy-vps/learn?lessonSlug=deploy-1-4-dat-ten-ban-phat-hanh">Lesson 1.4</a>; atomic symlink swap from <a href="/courses/deploy-vps/learn?lessonSlug=deploy-0-4-chua-giai-quyet">Lesson 0.4</a>). Every deploy and rollback script must end by comparing symlink target vs live <code>/version</code>.</p>
<p><strong>What to do (edit <code>./lab1-work/scripts/kiem-tra-phien-ban.sh</code>, run commands from the workspace root):</strong></p>
<ol>
  <li>Define the cross-platform <code>swap_symlink</code> helper below (uses <code>mv -hf</code> on macOS Darwin and <code>mv -Tf</code> on Linux/WSL GNU so plain <code>mv -f</code> never drops <code>hien-tai.moi</code> inside the old directory, and Linux/WSL users never hit an unknown <code>-h</code> flag) and point <code>./lab1-work/may-chu/hien-tai</code> to Release 3 (<code>$REL3</code>).</li>
  <li>Start <code>PORT=19351 node ./lab1-work/may-chu/hien-tai/dist/server.mjs</code> and verify <code>GET http://127.0.0.1:19351/version</code> and <code>/api/rooms</code>.</li>
  <li>Complete <code>./lab1-work/scripts/kiem-tra-phien-ban.sh</code> so it reads <code>MONG</code> from <code>basename "$(readlink -f "$VPS/hien-tai")"</code> (last field after <code>-</code>), reads <code>THAT</code> from <code>GET http://127.0.0.1:&#36;{PORT}/version</code> inside an async IIFE with error handling (works across all Node 22.0+ releases and never dies silently under <code>set -e</code> when the server is stopped), prints <code>KHOP</code> (exit <code>0</code>) when equal, or <code>LECH …</code> (exit <code>1</code>) when different or unreachable.</li>
  <li>Simulate a 2 AM rollback mistake: flip <code>hien-tai</code> back to Release 2 (<code>$REL2</code>) <strong>without</strong> restarting Node, run <code>./lab1-work/scripts/kiem-tra-phien-ban.sh</code> (observe <code>LECH</code> and exit <code>1</code>), then restart Node from <code>hien-tai</code> and re-run (observe <code>KHOP</code> and exit <code>0</code>). Finally stop Node and run the script once more to confirm it still prints <code>LECH</code> cleanly (exit <code>1</code>) instead of crashing silently.</li>
</ol>
<pre><code class="language-bash"><span class="tok-comment"># Cross-platform atomic symlink swap (macOS BSD: mv -hf; Linux/WSL GNU: mv -Tf)</span>
swap_symlink() {
  ln -sfn "$1" ./lab1-work/may-chu/hien-tai.moi
  if [ "$(uname -s)" = "Darwin" ]; then
    mv -hf ./lab1-work/may-chu/hien-tai.moi ./lab1-work/may-chu/hien-tai
  else
    mv -Tf ./lab1-work/may-chu/hien-tai.moi ./lab1-work/may-chu/hien-tai
  fi
}

<span class="tok-comment"># Capture Release 2 and Release 3 folder names from Task 4</span>
REL2=$(ls -1 ./lab1-work/may-chu/phat-hanh | sort | sed -n 2p)
REL3=$(ls -1 ./lab1-work/may-chu/phat-hanh | sort | sed -n 3p)

<span class="tok-comment"># 1. Point hien-tai to Release 3 and start server on port 19351</span>
swap_symlink "$PWD/lab1-work/may-chu/phat-hanh/$REL3"
PORT=19351 node ./lab1-work/may-chu/hien-tai/dist/server.mjs &amp;
SERVER_PID=$!
sleep 0.5

<span class="tok-comment"># 2. Verify live Release 3</span>
bash ./lab1-work/scripts/kiem-tra-phien-ban.sh ./lab1-work/may-chu 19351

<span class="tok-comment"># 3. Flip symlink back to Release 2 WITHOUT restarting -&gt; must catch LECH (exit 1)</span>
swap_symlink "$PWD/lab1-work/may-chu/phat-hanh/$REL2"
bash ./lab1-work/scripts/kiem-tra-phien-ban.sh ./lab1-work/may-chu 19351; echo "exit=$?"

<span class="tok-comment"># 4. Restart server from hien-tai -&gt; must report KHOP (exit 0)</span>
kill "$SERVER_PID" &amp;&amp; wait "$SERVER_PID" 2&gt;/dev/null || true
PORT=19351 node ./lab1-work/may-chu/hien-tai/dist/server.mjs &amp;
SERVER_PID=$!
sleep 0.5
bash ./lab1-work/scripts/kiem-tra-phien-ban.sh ./lab1-work/may-chu 19351; echo "exit=$?"

<span class="tok-comment"># 5. Stop server and confirm the script still prints LECH cleanly (exit 1)</span>
kill "$SERVER_PID" &amp;&amp; wait "$SERVER_PID" 2&gt;/dev/null || true
bash ./lab1-work/scripts/kiem-tra-phien-ban.sh ./lab1-work/may-chu 19351; echo "exit=$?"</code></pre>
<p>Expected output (captured from <code>chay-nhiem-vu-4-5.sh</code> with section headers; your <code>built_at</code> timestamp and commit hashes will vary, while <code>KHOP</code> → <code>LECH</code> exit <code>1</code> → <code>KHOP</code> exit <code>0</code> → stopped-server <code>LECH</code> exit <code>1</code> must match):</p>
<div class="out">=== 5A. Khoi dong server o ban 3, hoi /version va kiem tra ===
  GET http://127.0.0.1:19351/version:
    {"commit":"1b799a5","built_at":"2026-12-06T15:13:37Z","branch":"main"}
  GET http://127.0.0.1:19351/api/rooms:
    {"schema":"v1","rooms":["AL-201","DE-305","IOT-Lab-1"]}
  mong doi: 1b799a5   dang chay: 1b799a5
  KHOP

=== 5B. Cu lui ban QUEN khoi dong lai (chi doi symlink ve ban 2) ===
  symlink hien-tai da tro ve: 20260929-013200-07a5526
  mong doi: 07a5526   dang chay: 1b799a5
  LECH — da trao symlink nhung tien trinh CHUA khoi dong lai
  ma thoat cua kiem-tra-phien-ban.sh: 1

=== 5C. Khoi dong lai server tu hien-tai -&gt; kiem tra lai ===
  mong doi: 07a5526   dang chay: 07a5526
  KHOP
  ma thoat sau khoi dong lai: 0

=== 5D. Tat server -&gt; kiem-tra-phien-ban.sh van in LECH ro rang (khong chet im lang) ===
  mong doi: 07a5526   dang chay: KHONG-KET-NOI
  LECH — khong goi duoc /version tren cong 19351 (server chua chay hoac loi)
  ma thoat khi server tat: 1</div>
<p><strong>Done when:</strong> <code>./lab1-work/scripts/kiem-tra-phien-ban.sh</code> exits <code>1</code> with <code>LECH</code> when only the symlink moves, exits <code>0</code> with <code>KHOP</code> after restarting Node, exits <code>1</code> with a clear <code>LECH</code> message when the server is stopped, and no background Node process remains running on port <code>19351</code>.</p>

<h4>Task 6 — Hard-link releases with <code>-rlpc</code>, enforce read-only releases, test <code>cp</code> vs <code>mv</code>, and prune safely</h4>
<p><strong>Why:</strong> Keeping old releases makes rollback instantaneous, but full copies fill small VPS disks fast (<a href="/courses/deploy-vps/learn?lessonSlug=deploy-1-5-giu-ban-cu-khong-day-dia">Lesson 1.5</a>). Meanwhile, <code>rsync -a --link-dest</code> silently fails to deduplicate freshly installed <code>node_modules/</code> because <code>-a</code> includes <code>-t</code> (preserve <code>mtime</code>), <code>cp</code> corrupts shared inodes in place unless releases are read-only, and naive pruning destroys rolled-back active releases.</p>
<p><strong>What to do (edit <code>./lab1-work/scripts/build-release.sh</code> and <code>./lab1-work/scripts/don-ban-cu.sh</code>, run commands from the workspace root):</strong></p>
<ol>
  <li>Update <code>./lab1-work/scripts/build-release.sh</code>: canonicalize <code>VPS</code> to an absolute path (<code>mkdir -p "$VPS"; VPS="$(cd "$VPS" &amp;&amp; pwd)"</code> — required because <code>rsync --link-dest</code> resolves relative paths against the destination directory, not <code>$PWD</code>!); before syncing, strip write bits on files inside staging (<code>find "$STAGING" -type f -exec chmod a-w {} +</code>) so file modes match previous read-only releases; sync from staging into <code>may-chu/phat-hanh/$TEN_BAN</code> using <code>rsync -rlpc --link-dest="$VPS/phat-hanh/$BAN_TRUOC"</code> (drops <code>-t</code>, compares by content checksum); then lock the entire release directory read-only with <code>chmod -R a-w "$DEST"</code>.</li>
  <li>Run the 4-release comparison loop below into two separate simulated VPS directories — <code>./lab1-work/vps-flag-rlpc</code> (via your fixed <code>build-release.sh</code>) and <code>./lab1-work/vps-flag-a</code> (via manual <code>rsync -a --link-dest</code>). Notice why the loop runs <code>sleep 1; touch .../payload.bin</code> on the <code>-a</code> staging directory: because our offline local <code>.tgz</code> unpacks in milliseconds preserving its archived timestamp, whereas on a real server/CI each deploy writes fresh file modification times; advancing <code>mtime</code> by 1 second faithfully reproduces real deploys. Compare <code>du -sh</code> and link counts / inodes with <code>stat</code>.</li>
  <li>Run the "sharp knife" test on writable test files (<code>hl-test/</code>) to see why read-only discipline matters: overwrite one hard-linked pair with <code>cp</code> (mutates the old file in place, same inode!) and another pair with <code>mv</code> (old file stays intact, new inode!). Then test your real read-only release directory: try appending to Release 1 (<code>&gt;&gt; .../dist/server.mjs</code>) and verify the OS blocks it with <code>Permission denied</code>.</li>
  <li>Fix <code>./lab1-work/scripts/don-ban-cu.sh</code> so it resolves <code>DANG_DUNG=$(basename "$(readlink -f "$VPS/hien-tai")")</code>, enforces <code>GIU_TOI_THIEU=2</code>, skips <code>$DANG_DUNG</code>, restores write permission on directories ONLY (<code>find "&#36;{GOC:?}/$ban" -type d -exec chmod u+w {} +</code>) right before <code>rm -rf "&#36;{GOC:?}/$ban"</code> (so deleting a read-only release succeeds without making shared hard-linked files writable!), and uses portable <code>awk</code> instead of GNU-only <code>head -n -N</code>. Point <code>hien-tai</code> to the 2nd-oldest release with <code>ln -sfn</code>, run <code>GIU=2 bash ./lab1-work/scripts/don-ban-cu.sh ./lab1-work/vps-flag-rlpc</code>, and verify the active release survives!</li>
</ol>
<pre><code class="language-bash"><span class="tok-comment"># 6A. Build 4 consecutive releases into vps-flag-rlpc (fixed build-release.sh) vs vps-flag-a (rsync -a)</span>
chmod -R u+w ./lab1-work/vps-flag-a ./lab1-work/vps-flag-rlpc 2&gt;/dev/null || true
rm -rf ./lab1-work/vps-flag-a ./lab1-work/vps-flag-rlpc ./lab1-work/pkg-hl
mkdir -p ./lab1-work/vps-flag-a/phat-hanh ./lab1-work/vps-flag-rlpc/phat-hanh

for idx in 1 2 3 4; do
  printf '// release %s&#92;n' "$idx" &gt;&gt; ./lab1-work/labflow-api/src/server.mjs
  git -C ./lab1-work/labflow-api add src/server.mjs
  git -C ./lab1-work/labflow-api commit -q -m "feat: ban phat hanh $idx"
  C_IDX=$(git -C ./lab1-work/labflow-api rev-parse --short HEAD)
  REL_NAME="$(date -u +%Y%m%d-%H%M%S)-&#36;{C_IDX}"
  bash ./lab1-work/scripts/dong-goi.sh ./lab1-work/labflow-api ./lab1-work/pkg-hl &gt;/dev/null

  <span class="tok-comment"># Way 1: fixed build-release.sh (rsync -rlpc --link-dest + chmod -R a-w)</span>
  RELEASE_NAME="$REL_NAME" bash ./lab1-work/scripts/build-release.sh "./lab1-work/pkg-hl/labflow-&#36;{C_IDX}.tar.gz" ./lab1-work/vps-flag-rlpc "$C_IDX" main ./lab1-work/.npm-cache &gt;/dev/null

  <span class="tok-comment"># Way 2: naive rsync -a --link-dest (sleep 1 + touch simulates fresh mtime on real deploys)</span>
  STG="./lab1-work/stg-a-$idx"
  rm -rf "$STG" &amp;&amp; mkdir -p "$STG"
  tar -xzf "./lab1-work/pkg-hl/labflow-&#36;{C_IDX}.tar.gz" -C "$STG" --strip-components=1
  (cd "$STG" &amp;&amp; npm_config_cache="$PWD/../.npm-cache" npm ci --offline --omit=dev --no-audit --no-fund --ignore-scripts &gt;/dev/null 2&gt;&amp;1)
  sleep 1
  touch "$STG/node_modules/labflow-shared/payload.bin"
  PREV_A="$(ls -1 ./lab1-work/vps-flag-a/phat-hanh | sort | tail -n 1 || true)"
  mkdir -p "./lab1-work/vps-flag-a/phat-hanh/$REL_NAME"
  if [ -n "$PREV_A" ]; then
    rsync -a --link-dest="$PWD/lab1-work/vps-flag-a/phat-hanh/$PREV_A" "$STG/" "./lab1-work/vps-flag-a/phat-hanh/$REL_NAME/"
  else
    rsync -a "$STG/" "./lab1-work/vps-flag-a/phat-hanh/$REL_NAME/"
  fi
  rm -rf "$STG"
done

<span class="tok-comment"># Compare disk usage and hard-link counts/inodes (Linux: stat -c "%h lien ket  inode %i  %n")</span>
du -sh ./lab1-work/vps-flag-a/phat-hanh ./lab1-work/vps-flag-rlpc/phat-hanh
stat_fmt() { stat -c "%h lien ket  inode %i  %n" "$@" 2&gt;/dev/null || stat -f "%l lien ket  inode %i  %N" "$@"; }
stat_fmt ./lab1-work/vps-flag-rlpc/phat-hanh/*/node_modules/labflow-shared/payload.bin

<span class="tok-comment"># 6B. Sharp-knife test: cp mutates shared inode in place vs mv swaps directory entry</span>
rm -rf ./lab1-work/hl-test &amp;&amp; mkdir -p ./lab1-work/hl-test
printf 'GOC&#92;n' &gt; ./lab1-work/hl-test/ban-cu.txt
ln ./lab1-work/hl-test/ban-cu.txt ./lab1-work/hl-test/ban-moi.txt
printf 'SUA-BANG-CP&#92;n' &gt; ./lab1-work/hl-test/nguon-cp.txt
cp ./lab1-work/hl-test/nguon-cp.txt ./lab1-work/hl-test/ban-moi.txt
cat ./lab1-work/hl-test/ban-cu.txt &amp;&amp; stat_fmt ./lab1-work/hl-test/ban-cu.txt

printf 'GOC-2&#92;n' &gt; ./lab1-work/hl-test/ban-cu-2.txt
ln ./lab1-work/hl-test/ban-cu-2.txt ./lab1-work/hl-test/ban-moi-2.txt
printf 'SUA-BANG-MV&#92;n' &gt; ./lab1-work/hl-test/nguon-mv.txt
mv ./lab1-work/hl-test/nguon-mv.txt ./lab1-work/hl-test/ban-moi-2.txt
cat ./lab1-work/hl-test/ban-cu-2.txt ./lab1-work/hl-test/ban-moi-2.txt
stat_fmt ./lab1-work/hl-test/ban-cu-2.txt ./lab1-work/hl-test/ban-moi-2.txt

<span class="tok-comment"># 6C. Read-only release discipline: writing into Release 1 must fail with Permission denied</span>
BAN1=$(ls -1 ./lab1-work/vps-flag-rlpc/phat-hanh | sort | sed -n 1p)
(printf '// hotfix&#92;n' &gt;&gt; "./lab1-work/vps-flag-rlpc/phat-hanh/$BAN1/dist/server.mjs"); echo "exit=$?"

<span class="tok-comment"># 6D. Point hien-tai to the 2nd-oldest release, then run safe pruning (GIU=2)</span>
BAN2=$(ls -1 ./lab1-work/vps-flag-rlpc/phat-hanh | sort | sed -n 2p)
ln -sfn "$PWD/lab1-work/vps-flag-rlpc/phat-hanh/$BAN2" ./lab1-work/vps-flag-rlpc/hien-tai
GIU=2 bash ./lab1-work/scripts/don-ban-cu.sh ./lab1-work/vps-flag-rlpc
readlink -f ./lab1-work/vps-flag-rlpc/hien-tai
ls -1 ./lab1-work/vps-flag-rlpc/phat-hanh | sort</code></pre>
<p>Expected output (captured from <code>chay-nhiem-vu-1-2-3-6.sh</code> on macOS arm64, which summarizes the first and fourth releases as <code>ban 1</code> / <code>ban 4</code> — your inode numbers, timestamps, and commit suffixes will differ, while <code>~8.2M</code> vs <code>~2.1M</code>, 4 links sharing 1 inode, <code>cp</code> corrupting vs <code>mv</code> preserving, <code>Permission denied</code> exit <code>1</code>, and skipping the active release must match):</p>
<div class="out">=== 6A. So sanh 4 ban phat hanh: rsync -a --link-dest vs rsync -rlpc --link-dest ===
  rsync -a --link-dest (giu mtime -&gt; KHONG noi duoc):    8.2M
    1 lien ket  inode 214316754  ban 1
    1 lien ket  inode 214318386  ban 4
  rsync -rlpc --link-dest (bo -t, so ma bam -&gt; NOI HET): 2.1M
    4 lien ket  inode 214316682  ban 1
    4 lien ket  inode 214316682  ban 4

=== 6B. Luoi dao sac cua lien ket cung: cp (ghi tai cho) vs mv (thay muc thu muc) ===
  ban dau:  2 lien ket  inode 214318419 | ban-cu=GOC
  sau cp:   ban-cu=SUA-BANG-CP (BI BAN THEO! cung inode: 2 lien ket  inode 214318419)
  sau mv:   ban-cu-2=GOC-2 | ban-moi-2=SUA-BANG-MV
    ban-cu-2:  1 lien ket  inode 214318427
    ban-moi-2: 1 lien ket  inode 214318430

=== 6C. Ky luat chi-doc (chmod -R a-w): thu ghi vao ban phat hanh cu ===
  thu ghi vao 20260929-012100-c65515a/dist/server.mjs: Permission denied
  ma thoat khi thu ghi ban chi-doc: 1

=== 6D. Don ban cu an toan sau khi lui ve ban cu thu 2 (GIU=2) ===
  hien-tai -&gt; 20260929-012200-cd0edeb
  truoc khi don: 4 ban, tong 2.1M
  da xoa 20260929-012100-c65515a
  bo qua 20260929-012200-cd0edeb — dang duoc dung
  sau khi don:   3 ban, tong 2.1M
  kiem tra dich symlink hien-tai con song khong:
    OK — dich 20260929-012200-cd0edeb van nguyen ven
  Cac ban con lai:
    20260929-012200-cd0edeb
    20260929-012300-b465403
    20260929-012400-99f822f</div>
<p>Notice one subtle detail in <code>6D</code>: deleting Release 1 kept total disk usage at <code>2.1M</code> because the remaining 3 releases still hold hard links to the same <code>payload.bin</code> inode! Disk blocks are freed only when the <em>last</em> link disappears — that is why small VPS disks prune by free disk space (Chapter 8, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-4-day-dia">Lesson 8.4</a>) rather than release count alone.</p>
<p><strong>Done when:</strong> 4 releases with <code>-rlpc</code> share 1 inode (<code>4 lien ket</code>) and stay near <code>2.1M</code> (vs <code>~8.2M</code> with <code>-a</code>), your <code>cp</code> vs <code>mv</code> test demonstrates in-place mutation vs new inode, writing into Release 1 fails with <code>Permission denied</code> (exit <code>1</code>), and <code>./lab1-work/scripts/don-ban-cu.sh</code> deletes Release 1 cleanly while printing <code>bo qua ... — dang duoc dung</code> and keeping <code>hien-tai/dist/phien-ban.json</code> intact.</p>

<h3>⚠️ Common mistakes</h3>
<ul>
  <li><strong>Symptom:</strong> Running plain <code>mv -f hien-tai.moi hien-tai</code> leaves <code>hien-tai</code> pointing to the old release and drops a stray <code>hien-tai.moi</code> inside the old release folder — while copying a macOS-only <code>mv -hf</code> fails on Linux/WSL with an invalid option error. <strong>Cause:</strong> When the destination is a symlink to a directory, plain <code>mv -f</code> moves the source <em>into</em> that directory; meanwhile GNU <code>mv</code> uses <code>-T</code> and macOS BSD <code>mv</code> uses <code>-h</code>. <strong>Fix:</strong> Always wrap the swap in the cross-platform <code>uname -s</code> helper (<code>swap_symlink</code> in Task 5) that selects <code>mv -hf</code> on Darwin and <code>mv -Tf</code> on Linux/WSL.</li>
  <li><strong>Symptom:</strong> <code>sha256</code> differs every time you run <code>dong-goi.sh</code> on macOS even though you piped <code>git archive</code> into <code>gzip</code>. <strong>Cause:</strong> Apple <code>gzip</code> writes current wall-clock time into bytes 5–8 (<code>MTIME</code>) even from stdin. <strong>Fix:</strong> Always pass <code>gzip -n</code> (or use <code>git archive --format=tar.gz</code>).</li>
  <li><strong>Symptom:</strong> <code>don-ban-cu.sh</code> prints <code>head: illegal line count -- -2</code> on macOS and deletes nothing (or breaks the pipeline). <strong>Cause:</strong> Negative counts in <code>head -n -N</code> are a GNU-only extension. <strong>Fix:</strong> Use portable <code>awk</code> (as in the solution) or test on Linux.</li>
  <li><strong>Symptom:</strong> After copying <code>node_modules/</code> from a Mac laptop to an Ubuntu VPS, native dependencies like <code>esbuild</code>, <code>bcrypt</code>, or Prisma engines crash at startup. <strong>Cause:</strong> Lockfiles pin versions, never OS/CPU/libc binaries. <strong>Fix:</strong> Always run <code>npm ci</code> on the target platform or inside a container image built for that platform (covered in depth in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-13-2-registry-build-o-may-khac">Chapter 13</a>).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — adding <code>|| echo "warning"</code> to a command under <code>set -e</code> quietly turns off <code>set -e</code>.</strong> In Bash, any command on the left side of <code>||</code> or <code>&amp;&amp;</code> is exempt from <code>errexit</code>. A build script that writes <code>npm ci || echo "warn"</code> prints the warning, continues building on a stale or missing <code>node_modules/</code>, and exits <code>0</code> so CI reports green. If you want a custom message AND a hard stop, write <code>npm ci || { echo "npm ci failed" &gt;&amp;2; exit 1; }</code> — or better yet, let <code>set -euo pipefail</code> fail directly (Chapter 7, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-7-1-co-shell">Lesson 7.1</a>).</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — editing a file inside a hard-linked release with <code>cp</code> or <code>&gt;&gt;</code> rewrites history.</strong> Hard links share one inode. "Quick-patching" a config or JS file inside <code>may-chu/hien-tai/</code> using <code>cp</code> mutates the exact same blocks referenced by every older release, poisoning your rollback target. Rule: every folder inside <code>phat-hanh/</code> is strictly <strong>read-only</strong> after creation; anything writable lives in <code>chung/</code> (Chapter 4, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-1-cau-hinh-song-ngoai-tao-tac">Lesson 4.1</a>).</p></div>

<h3>💡 Hints</h3>
<p>Try solving each task yourself first. Open one hint layer at a time only if you get stuck.</p>
<details><summary>Hint 1 — Direction for Tasks 1–3 (dirty trees, gzip header, and set -e)</summary>
  <ul>
    <li>For Task 1, ask which Git configuration file controls what is ignored in the working tree vs. which file controls what <code>git archive</code> exports and how line endings are normalized across OSes.</li>
    <li>For Task 2, compare bytes 5–8 of your two <code>.tar.gz</code> files with <code>xxd -p -s 4 -l 4</code> to see which header field changes between runs (check <code>man gzip</code> for flags that omit timestamps). For dirty-tree detection, compare what <code>git describe --dirty</code> outputs vs. <code>git status --porcelain</code> when an untracked file is present.</li>
    <li>For Task 3, inspect which command sits on the left side of <code>||</code> in <code>build-release.sh</code> and recall how Bash <code>set -e</code> treats commands inside <code>||</code> lists. For pinning Node, look at the format of <code>node --version</code> (<code>vMAJOR.MINOR.PATCH</code>) and think about how to extract and compare just the major integer before running <code>npm ci</code>.</li>
  </ul>
</details>
<details><summary>Hint 2 — Direction for Tasks 4–6 (stamping, /version check, hard links, and read-only pruning)</summary>
  <ul>
    <li>For Task 4, decide <em>when</em> <code>dist/phien-ban.json</code> should be written (inside staging <em>after</em> extracting the tarball and running <code>build.mjs</code>, using UTC ISO-8601 time) and ensure it is untracked in Git.</li>
    <li>For Task 5, split the resolved release folder name from <code>readlink -f "$VPS/hien-tai"</code> on <code>-</code> to get the trailing commit hash, then query <code>http://127.0.0.1:19351/version</code> with Node&#39;s built-in <code>fetch</code> inside an async IIFE with <code>try/catch</code> so it works on Node 22.0–22.6 and still prints <code>LECH</code> if the server is stopped.</li>
    <li>For Task 6, expand <code>rsync -a</code> into its individual flags (<code>-rlptgoD</code>) to spot which single flag breaks hard-linking when <code>npm ci</code> creates fresh timestamps, and which flag compares by content instead. Remember that locking files <code>a-w</code> in staging before <code>rsync -rlpc</code> keeps permissions identical to the previous read-only release, and restoring <code>u+w</code> only on directories (<code>-type d</code>) lets <code>rm -rf</code> delete an old release without weakening permissions on shared hard-linked files.</li>
  </ul>
</details>
<details><summary>Hint 3 — Near-solution snippets (Node major check, gzip -n, atomic swap, and portable read-only pruning)</summary>
  <p>Zeroing gzip MTIME (Task 2) and parsing Node&#39;s major version before running strict <code>npm ci</code> without <code>|| echo</code> (Task 3):</p>
  <pre><code class="language-bash"><span class="tok-comment"># Task 2: omit gzip MTIME so identical tar streams yield identical sha256</span>
git archive --format=tar --prefix=app/ HEAD | gzip -n &gt; "$TEN"

<span class="tok-comment"># Task 3: extract Node major integer from "v26.8.1" -&gt; "26"</span>
NODE_VER="$(node --version)"
NODE_MAJOR="&#36;{NODE_VER#v}"
NODE_MAJOR="&#36;{NODE_MAJOR%%.*}"</code></pre>
  <p>Portable list of candidate releases to prune (all except the newest <code>$GIU</code>) without GNU-only <code>head -n -N</code>, safely removing read-only releases:</p>
  <pre><code class="language-bash">DANG_DUNG="$(basename "$(readlink -f "$VPS/hien-tai")")"
ls -1 "$GOC" | sort | awk -v keep="$GIU" '{a[NR]=$0} END {for (i=1; i&lt;=NR-keep; i++) print a[i]}' | while IFS= read -r ban; do
  [ "$ban" = "$DANG_DUNG" ] &amp;&amp; { echo "bo qua $ban — dang duoc dung" &gt;&amp;2; continue; }
  find "&#36;{GOC:?}/$ban" -type d -exec chmod u+w {} +
  rm -rf "&#36;{GOC:?}/$ban"
done</code></pre>
</details>

<h3>📊 Grading rubric (10 points)</h3>
<table>
  <thead>
    <tr><th>Criterion</th><th>Points</th><th>How to self-check</th></tr>
  </thead>
  <tbody>
    <tr><td>Task 1: Working tree audit, <code>.gitignore</code> &amp; <code>.gitattributes</code></td><td>1.5</td><td><code>git archive</code> has 0 <code>.env*</code>, 0 <code>*.orig</code>, no <code>tests/</code> or <code>docs/</code>; default vs <code>core.autocrlf=true</code> hashes match.</td></tr>
    <tr><td>Task 2: Reproducible packaging &amp; dirty-tree rejection</td><td>2</td><td><code>dong-goi.sh</code> exits <code>1</code> on untracked file; two clones 1.2s apart yield identical <code>sha256</code> and MTIME <code>00000000</code>.</td></tr>
    <tr><td>Task 3: Strict build (<code>set -euo pipefail</code>, Node check, <code>npm ci</code>, prune)</td><td>1.5</td><td>Wrong Node major exits <code>1</code>; lockfile mismatch exits <code>1</code> (<code>EUSAGE</code>); clean build prunes <code>labflow-devtool</code>.</td></tr>
    <tr><td>Task 4: UTC naming &amp; build-time version stamping</td><td>1.5</td><td><code>src/phien-ban.json</code> removed from Git; releases sort chronologically; <code>dist/phien-ban.json</code> matches folder commit.</td></tr>
    <tr><td>Task 5: Live <code>/version</code> verification catching forgotten restart</td><td>1.5</td><td><code>kiem-tra-phien-ban.sh</code> outputs <code>LECH</code> (exit <code>1</code>) before restart and <code>KHOP</code> (exit <code>0</code>) after restart on port <code>19351</code>.</td></tr>
    <tr><td>Task 6: Hard-link dedup (<code>-rlpc</code>), read-only lock, <code>cp</code> vs <code>mv</code> proof, safe pruning</td><td>2</td><td>4 releases share 1 inode (~2.1M vs ~8.2M); <code>cp</code> vs <code>mv</code> proof works; writing to Release 1 fails with <code>Permission denied</code>; <code>don-ban-cu.sh</code> skips active symlink target.</td></tr>
    <tr><td><strong>Total</strong></td><td><strong>10</strong></td><td>Run <code>chay/deploy-lab-1/giai/chay-nhiem-vu-1-2-3-6.sh</code> and <code>chay-nhiem-vu-4-5.sh</code> to verify every output end to end.</td></tr>
  </tbody>
</table>

<h3>✅ Reference solution</h3>
<details><summary>Open only after you finish</summary>
  <p>Full runnable scripts live in <code>chay/deploy-lab-1/giai/</code>. Study <strong>why</strong> each line is written the way it is rather than copying blindly.</p>

  <h4>1. <code>giai/dong-goi.sh</code> (Tasks 1 &amp; 2)</h4>
  <pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail

REPO="&#36;{1:?Thieu duong dan repo}"
OUT_DIR="&#36;{2:?Thieu thu muc xuat}"
mkdir -p "$OUT_DIR"
OUT_DIR="$(cd "$OUT_DIR" &amp;&amp; pwd)"

cd "$REPO"

<span class="tok-comment"># Reject both modified tracked files AND untracked files</span>
if [ -n "$(git status --porcelain)" ]; then
  echo "LOI: Cay lam viec con thay doi hoac tep chua theo doi. Dung dong goi." &gt;&amp;2
  git status --porcelain &gt;&amp;2
  exit 1
fi

COMMIT=$(git rev-parse --short HEAD)
TEN="$OUT_DIR/labflow-&#36;{COMMIT}.tar.gz"

<span class="tok-comment"># gzip -n zeros MTIME bytes 5-8 on both macOS Apple gzip and Linux GNU gzip</span>
git archive --format=tar --prefix=app/ HEAD | gzip -n &gt; "$TEN"

if command -v sha256sum &gt;/dev/null 2&gt;&amp;1; then
  (cd "$OUT_DIR" &amp;&amp; sha256sum "$(basename "$TEN")" | tee "$(basename "$TEN").sha256")
else
  (cd "$OUT_DIR" &amp;&amp; shasum -a 256 "$(basename "$TEN")" | tee "$(basename "$TEN").sha256")
fi</code></pre>

  <h4>2. <code>giai/build-release.sh</code> (Tasks 3, 4 &amp; 6)</h4>
  <pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail

TARBALL="&#36;{1:?Thieu tep tarball}"
VPS="&#36;{2:?Thieu thu muc VPS}"
mkdir -p "$VPS"
VPS="$(cd "$VPS" &amp;&amp; pwd)"
COMMIT="&#36;{3:?Thieu commit}"
BRANCH="&#36;{4:-main}"
CACHE="&#36;{5:-}"
MIN_NODE_MAJOR="&#36;{MIN_NODE_MAJOR:-22}"
REQ_NODE_MAJOR="&#36;{REQ_NODE_MAJOR:-}"

<span class="tok-comment"># 1. Pin and verify Node runtime before touching anything</span>
NODE_VER="$(node --version)"
NODE_MAJOR="&#36;{NODE_VER#v}"
NODE_MAJOR="&#36;{NODE_MAJOR%%.*}"
if [ -n "$REQ_NODE_MAJOR" ]; then
  if [ "$NODE_MAJOR" -ne "$REQ_NODE_MAJOR" ]; then
    echo "Sai phien ban Node: $NODE_VER (yeu cau v&#36;{REQ_NODE_MAJOR}.x)" &gt;&amp;2
    exit 1
  fi
elif [ "$NODE_MAJOR" -lt "$MIN_NODE_MAJOR" ]; then
  echo "Sai phien ban Node: $NODE_VER (yeu cau &gt;= v&#36;{MIN_NODE_MAJOR})" &gt;&amp;2
  exit 1
fi

<span class="tok-comment"># 2. UTC release name sorts chronologically with plain ls</span>
TEN_BAN="&#36;{RELEASE_NAME:-$(date -u +%Y%m%d-%H%M%S)-&#36;{COMMIT}}"
STAGING="$VPS/_staging/$TEN_BAN"
rm -rf "$STAGING"
mkdir -p "$STAGING" "$VPS/phat-hanh"

tar -xzf "$TARBALL" -C "$STAGING" --strip-components=1

<span class="tok-comment"># 3. Strict npm ci (no || echo!), build dist/, then prune devDependencies</span>
(
  cd "$STAGING"
  if [ -n "$CACHE" ]; then export npm_config_cache="$CACHE"; fi
  npm ci --offline --no-audit --no-fund --ignore-scripts
  node scripts/build.mjs
  npm prune --omit=dev --offline --no-audit --no-fund
)

<span class="tok-comment"># 4. Stamp version metadata OUTSIDE Git at build time</span>
BUILT_AT="$(date -u +%Y-%m-%dT%H:%M:%SZ)"
cat &gt; "$STAGING/dist/phien-ban.json" &lt;&lt;EOF
{"commit":"$COMMIT","built_at":"$BUILT_AT","branch":"$BRANCH"}
EOF

<span class="tok-comment"># 5. Lock file permissions in staging (matches 0444 in previous release for --link-dest),</span>
<span class="tok-comment">#    hard-link via rsync -rlpc, then lock the entire release read-only (chmod -R a-w)</span>
find "$STAGING" -type f -exec chmod a-w {} +
BAN_TRUOC="$(ls -1 "$VPS/phat-hanh" | sort | tail -n 1 || true)"
DEST="$VPS/phat-hanh/$TEN_BAN"
mkdir -p "$DEST"
if [ -n "$BAN_TRUOC" ] &amp;&amp; [ -d "$VPS/phat-hanh/$BAN_TRUOC" ]; then
  rsync -rlpc --link-dest="$VPS/phat-hanh/$BAN_TRUOC" "$STAGING/" "$DEST/"
else
  rsync -rlpc "$STAGING/" "$DEST/"
fi
chmod -R a-w "$DEST"

rm -rf "$STAGING"
echo "Da dung ban sach: $TEN_BAN"</code></pre>

  <h4>3. <code>giai/kiem-tra-phien-ban.sh</code> (Task 5)</h4>
  <pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail

VPS="&#36;{1:?Thieu thu muc VPS}"
PORT="&#36;{2:-19351}"

if [ ! -L "$VPS/hien-tai" ] &amp;&amp; [ ! -d "$VPS/hien-tai" ]; then
  echo "LOI: Khong thay symlink $VPS/hien-tai" &gt;&amp;2
  exit 1
fi

DICH="$(readlink -f "$VPS/hien-tai")"
MONG="$(basename "$DICH" | awk -F- '{print $NF}')"

<span class="tok-comment"># Async IIFE works across all Node 22+ versions (including 22.0-22.6)</span>
<span class="tok-comment"># and catches connection errors so set -e does not exit silently when server is stopped</span>
THAT="$(node -e '
  (async () =&gt; {
    try {
      const url = &#96;http://127.0.0.1:&#36;{process.argv[1]}/version&#96;;
      const res = await fetch(url);
      if (!res.ok) { process.stdout.write("KHONG-PHAN-HOI"); return; }
      const data = await res.json();
      process.stdout.write(String(data.commit ?? ""));
    } catch {
      process.stdout.write("KHONG-KET-NOI");
    }
  })();
' "$PORT")"

echo "mong doi: $MONG   dang chay: $THAT"
if [ "$THAT" = "$MONG" ]; then
  echo "KHOP"
  exit 0
elif [ "$THAT" = "KHONG-KET-NOI" ] || [ "$THAT" = "KHONG-PHAN-HOI" ]; then
  echo "LECH — khong goi duoc /version tren cong $PORT (server chua chay hoac loi)"
  exit 1
else
  echo "LECH — da trao symlink nhung tien trinh CHUA khoi dong lai"
  exit 1
fi</code></pre>

  <h4>4. <code>giai/don-ban-cu.sh</code> (Task 6)</h4>
  <pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail

VPS="&#36;{1:?Thieu thu muc VPS}"
GOC="$VPS/phat-hanh"
GIU="&#36;{GIU:-5}"
GIU_TOI_THIEU="&#36;{GIU_TOI_THIEU:-2}"

if [ "$GIU" -lt "$GIU_TOI_THIEU" ]; then
  echo "Nang GIU tu $GIU len muc san toi thieu $GIU_TOI_THIEU" &gt;&amp;2
  GIU="$GIU_TOI_THIEU"
fi

DANG_DUNG="$(basename "$(readlink -f "$VPS/hien-tai")")"
UNG_VIEN="$(ls -1 "$GOC" | sort | awk -v keep="$GIU" '{a[NR]=$0} END {for (i=1; i&lt;=NR-keep; i++) print a[i]}')"

if [ -z "$UNG_VIEN" ]; then
  echo "Khong co ban cu nao can don."
  exit 0
fi

printf '%s&#92;n' "$UNG_VIEN" | while IFS= read -r ban; do
  [ -z "$ban" ] &amp;&amp; continue
  if [ "$ban" = "$DANG_DUNG" ]; then
    echo "bo qua $ban — dang duoc dung" &gt;&amp;2
    continue
  fi
  <span class="tok-comment"># Restore write permission ONLY on directories so rm -rf works without changing shared file inode modes</span>
  find "&#36;{GOC:?}/$ban" -type d -exec chmod u+w {} +
  rm -rf "&#36;{GOC:?}/$ban"
  echo "da xoa $ban"
done</code></pre>

  <h4>Why each design decision matters</h4>
  <ul>
    <li><code>git status --porcelain</code> beats <code>git describe --dirty</code> because untracked files (like <code>.env.production</code>) never mark <code>describe</code> dirty, yet they prove the developer&#39;s directory does not match the commit cleanly.</li>
    <li><code>npm ci --ignore-scripts</code> then <code>node scripts/build.mjs</code> then <code>npm prune --omit=dev</code> handles the common TypeScript pattern: dev tools are available during build, absent in production, and no package <code>postinstall</code> script runs arbitrary code on the server.</li>
    <li>Wrapping <code>fetch</code> in <code>(async () =&gt; { try { … } catch { … } })()</code> works on all Node 22+ versions (including 22.0–22.6 where top-level <code>await</code> in <code>node -e</code> fails) and prevents <code>set -e</code> from aborting silently when the server is stopped.</li>
    <li>Running <code>find "$STAGING" -type f -exec chmod a-w {} +</code> before <code>rsync -rlpc --link-dest</code> and <code>chmod -R a-w "$DEST"</code> afterwards enforces read-only releases while keeping permissions identical so hard-linking succeeds; in <code>don-ban-cu.sh</code>, restoring <code>u+w</code> only on directories (<code>-type d</code>) lets <code>rm -rf</code> remove old releases without stripping read-only protection from shared hard-linked file inodes.</li>
    <li><code>&#36;{GOC:?}</code> makes Bash abort if <code>GOC</code> is ever empty, preventing the catastrophic <code>rm -rf /$ban</code> accident.</li>
  </ul>
  <p>Key combined verification output from running the full solution suite (<code>chay-nhiem-vu-1-2-3-6.sh</code> and <code>chay-nhiem-vu-4-5.sh</code>):</p>
  <div class="out">  Header gzip byte 5-8 (MTIME) lan 1: 00000000
  Header gzip byte 5-8 (MTIME) lan 2: 00000000
  -&gt; GIONG HET TOI TUNG BYTE (tai lap duoc)
  ma thoat cua giai/build-release.sh khi lockfile lech: 1
  mong doi: 07a5526   dang chay: 1b799a5
  LECH — da trao symlink nhung tien trinh CHUA khoi dong lai
  mong doi: 07a5526   dang chay: 07a5526
  KHOP
  rsync -rlpc --link-dest (bo -t, so ma bam -&gt; NOI HET): 2.1M
  bo qua 20260929-012200-cd0edeb — dang duoc dung</div>
</details>

<h3>🚀 Extra challenge</h3>
<ol>
  <li><strong>Verify the <code>.sha256</code> seal inside <code>build-release.sh</code>:</strong> Before extracting <code>$TARBALL</code>, require <code>&#36;{TARBALL}.sha256</code> to exist and pass checksum verification (<code>sha256sum -c</code> on Linux / <code>shasum -a 256 -c</code> on macOS). Flip 1 byte in the tarball and confirm <code>build-release.sh</code> aborts before touching <code>may-chu/</code>. <strong>Done when:</strong> untouched tarball builds cleanly; tampered tarball exits <code>1</code> with checksum mismatch.</li>
  <li><strong>Prune by free disk threshold instead of fixed count:</strong> Add a <code>CAN_MB</code> mode to <code>don-ban-cu.sh</code> using <code>df -Pm "$GOC"</code> (POSIX megabytes — works on both macOS and Linux!) that deletes the oldest non-active release while available MB &lt; <code>CAN_MB</code>, stopping strictly at <code>GIU_TOI_THIEU=2</code>. Test with an unreachable target like <code>CAN_MB=99999999</code>. <strong>Done when:</strong> script deletes down to 2 releases (keeping <code>hien-tai</code>) and stops safely instead of wiping everything.</li>
  <li><strong>Write a <code>.dockerignore</code> for LabFlow (bridge to Chapter 13):</strong> Write a <code>.dockerignore</code> that mirrors your Task 1 rules (<code>.git</code>, <code>node_modules</code>, <code>dist</code>, <code>.env*</code>, <code>!.env.example</code>, <code>tai-len</code>, <code>logs</code>, <code>*.orig</code>, <code>tests</code>, <code>docs</code>) and compare build context size on your own machine with Docker installed (this step is for your local Docker setup — not run inside this lab harness). <strong>Done when:</strong> no <code>.env*</code> or <code>.git</code> exists inside the built image&#39;s <code>/app</code>.</li>
</ol>

<h3>🏢 At work and in interviews</h3>
<p>In real Node.js / backend OJT and junior roles (outsourcing teams, product startups, or CI/CD pipelines on GitHub Actions / GitLab CI), every single step in this lab corresponds to a real ticket: auditing why secrets leaked into build artifacts, replacing <code>npm install</code> with <code>npm ci</code> in CI, adding a <code>/version</code> endpoint for on-call triage, and fixing runaway VPS disk usage.</p>
<ul>
  <li><strong>Interview Q1:</strong> <em>"Why use <code>npm ci</code> instead of <code>npm install</code> in CI/CD and production deployments?"</em><br /><strong>Sample answer:</strong> <code>npm ci</code> deletes <code>node_modules</code> and installs strictly from <code>package-lock.json</code> without modifying it; if <code>package.json</code> and the lockfile disagree, it fails loudly (<code>EUSAGE</code>, exit 1) so the deploy halts instead of silently installing a different major version and exiting 0.</li>
  <li><strong>Interview Q2:</strong> <em>"We committed a <code>version.json</code> file in Git and serve it at <code>/version</code>, but on-call noticed the hash is always one commit behind. Why, and how do you fix it?"</em><br /><strong>Sample answer:</strong> You cannot write a commit&#39;s own SHA-1/SHA-256 hash inside the files of that commit — it is a chicken-and-egg problem, so a committed version file always names the parent commit. Add it to <code>.gitignore</code> and generate (stamp) it at build time from <code>git rev-parse --short HEAD</code> (or pass it as an OCI label / build arg in Docker).</li>
  <li><strong>Interview Q3:</strong> <em>"Our server disk is 95% full, and we store releases with hard links. Why did deleting two old releases free almost zero megabytes, and what risk should a cleanup script guard against?"</em><br /><strong>Sample answer:</strong> Disk blocks of a hard-linked file are freed only when the <em>last</em> directory entry pointing to that inode is removed, so unchanged <code>node_modules</code> files stay allocated while other releases reference them. Any cleanup script must resolve <code>readlink -f current</code> first so it never deletes the active release after a rollback, and enforce a minimum floor (at least 2 releases) plus a <code>&#36;{DIR:?}</code> guard before <code>rm -rf</code>.</li>
</ul>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Artifact</span><span class="v">The exact sealed set of bytes shipped by a deploy — ideally built purely from a single Git commit.</span></div>
  <div class="kv"><span class="k">Reproducible build</span><span class="v">A build where identical inputs always produce bit-for-bit identical output across runs and machines.</span></div>
  <div class="kv"><span class="k">MTIME (gzip bytes 5–8)</span><span class="v">A 32-bit timestamp field in the gzip header; zeroed by <code>gzip -n</code> so identical streams keep identical checksums.</span></div>
  <div class="kv"><span class="k">export-ignore</span><span class="v">A <code>.gitattributes</code> rule that keeps committed files (tests, docs) out of <code>git archive</code> artifacts.</span></div>
  <div class="kv"><span class="k">npm ci</span><span class="v">Clean install from <code>package-lock.json</code> that refuses to run on lockfile drift and never rewrites the lockfile.</span></div>
  <div class="kv"><span class="k">Build-time stamping</span><span class="v">Writing <code>phien-ban.json</code> after extracting the commit so <code>/version</code> names the actual running commit rather than its parent.</span></div>
  <div class="kv"><span class="k">Hard link &amp; inode</span><span class="v">Multiple filenames pointing to one filesystem inode; saves space across releases, but in-place writes (<code>cp</code>) mutate every link.</span></div>
  <div class="kv"><span class="k">Dangling symlink</span><span class="v">A symbolic link whose target directory was deleted — causes silent outage on the next request or restart.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Start from what is <strong>included</strong> (<code>git archive</code> + <code>.gitattributes</code>), not a hand-maintained exclude list that forgets <code>.env.production</code>.</li>
  <li>Always use <code>gzip -n</code> and reject dirty trees with <code>git status --porcelain</code> so every artifact&#39;s <code>sha256</code> is reproducible and honest.</li>
  <li>Pin your Node runtime, run <code>npm ci</code> strictly under <code>set -euo pipefail</code> without <code>|| echo</code>, and prune dev dependencies after building.</li>
  <li>Name releases <code>YYYYMMDD-HHMMSS-&lt;commit&gt;</code> in UTC, stamp <code>phien-ban.json</code> outside Git, and finish every deploy/rollback by comparing <code>readlink -f hien-tai</code> against live <code>GET /version</code>.</li>
  <li>Use <code>rsync -rlpc --link-dest</code> for hard-linked releases, treat release directories as strictly read-only, and never let a pruning script delete the active symlink target.</li>
</ul>
<a class="link-card" href="https://git-scm.com/docs/git-archive" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">git-archive(1) — Official Git Documentation</span><span class="lc-sub">Full reference for --prefix, --format, export-ignore, and why archive timestamps come from the commit rather than the wall clock.</span></span>
</a>
<a class="link-card" href="https://reproducible-builds.org/docs/archives/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Reproducible Builds — Archive Metadata</span><span class="lc-sub">Explains every metadata leak in tar/gzip archives (mtime, file ordering, uid/gid, PAX headers) and how SOURCE_DATE_EPOCH fixes them.</span></span>
</a>
<a class="link-card" href="https://docs.npmjs.com/cli/v10/commands/npm-ci" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">npm ci — Official npm CLI Reference</span><span class="lc-sub">Documents exact differences from npm install, including --omit=dev, --ignore-scripts, and strict lockfile enforcement.</span></span>
</a>
<a class="link-card" href="https://datatracker.ietf.org/doc/html/rfc1952" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">RFC 1952 — GZIP File Format Specification</span><span class="lc-sub">Section 2.3.1 defines header bytes 5–8 (MTIME) and why zeroing it makes compressed streams deterministic.</span></span>
</a>
<a class="link-card" href="/courses/git/learn?lessonSlug=git-1-5-gitignore">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Git &amp; GitHub · 1.5 — .gitignore and what never gets committed</span><span class="lc-sub">Review how Git ignore rules work and why they do not protect tar, rsync, or Docker builds.</span></span>
</a>
<a class="link-card" href="/courses/linux-bash/learn?lessonSlug=lnx-2-4-lien-ket-va-nen">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Linux &amp; Bash · 2.4 — Links and archives: inodes, symlinks, and tar</span><span class="lc-sub">Deep dive into inodes and why cp mutates hard links while mv replaces the directory entry.</span></span>
</a>
<a class="link-card" href="/courses/nodejs/learn?lessonSlug=nodejs-4-2-semver-lockfile">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Node.js · 4.2 — Semver and lockfiles</span><span class="lc-sub">Explains how package-lock.json pins dependency trees and why npm ci rejects drift.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 1 · Lab thực hành · Tạo tác</span>
<h2>Lab 1 — Đóng gói, đóng dấu, kiểm phiên bản và dọn bản phát hành LabFlow</h2>
<p class="lead">Biến một cây làm việc lộn xộn cùng bốn script deploy đang hỏng của <strong>LabFlow</strong> thành một đường ống tạo tác tái lập được tới từng byte — có chốt kiểm lúc dựng, đóng dấu phiên bản ngoài git, chốt bắt lỗi lùi bản quên khởi động lại, chia sẻ đĩa bằng liên kết cứng và dọn bản cũ an toàn, chạy thật ngay trên máy bạn.</p>

<h3>🎬 Bối cảnh</h3>
<p>Tối thứ Sáu trước buổi demo giữa kỳ môn đồ án nhóm <strong>LabFlow</strong> (backend Node.js đặt phòng lab và mượn thiết bị IoT ở trường). Một bạn trong nhóm vội viết bốn script deploy (<code>dong-goi.sh</code>, <code>build-release.sh</code>, <code>kiem-tra-phien-ban.sh</code>, <code>don-ban-cu.sh</code>) để đưa mã lên máy chủ. Trước khi chạm vào VPS thật, bạn chạy thử toàn bộ quy trình lên một thư mục máy chủ giả lập ngay trên máy (<code>may-chu/</code>) và phát hiện ngay năm sự cố chết người:</p>
<ul>
  <li>Cách nén ngây thơ kéo luôn <code>.env.production</code> (mật khẩu cơ sở dữ liệu và khoá ký JWT thật), ảnh biên bản sinh viên trong <code>tai-len/</code>, và tệp sao lưu trình soạn thảo <code>src/server.mjs.orig</code> vào gói phát hành.</li>
  <li>Hai bạn trong nhóm đóng gói cùng một commit Git nhưng ra hai mã băm <code>sha256</code> khác nhau — không ai chứng minh được staging và production đang chạy cùng những byte mã.</li>
  <li>Script dựng bản nuốt lỗi lệch tệp khoá của <code>npm ci</code> bằng dòng <code>|| echo</code>, âm thầm vô hiệu hoá <code>set -e</code> rồi thoát mã <code>0</code> trên một bản dựng hỏng.</li>
  <li>Ai đó đã commit <code>src/phien-ban.json</code> vào Git khiến <code>/version</code> mãi mãi khai tên commit CHA — và sau một cú lùi bản vội quên khởi động lại Node, không có gì báo rằng tiến trình vẫn đang chạy bản hỏng.</li>
  <li>Các bản phát hành dùng liên kết cứng vẫn ngốn gấp 4 lần dung lượng đĩa vì dùng <code>rsync -a</code>; một cú vá nóng bằng <code>cp</code> làm bẩn luôn bản cũ; còn script dọn đĩa xoá nhầm đúng bản mà symlink <code>hien-tai</code> đang trỏ vào, để lại liên kết treo (dangling symlink).</li>
</ul>
<p><strong>Liên tưởng đời thường cho ba ý khó nhất của lab:</strong> Hãy hình dung <strong>tạo tác (artifact)</strong> như <em>thùng hàng niêm phong có tem mã vạch</em> — chỉ đóng đúng đơn hàng đã chốt (mã đã commit), tuyệt đối không nhét sổ mật khẩu két sắt (<code>.env</code>) hay hành lý khách gửi (<code>tai-len/</code>), và dán tem <code>sha256</code> để kho nhận kiểm tra xem thùng có bị tráo không. Hãy hình dung <strong>liên kết cứng (hard link)</strong> như <em>nhiều cánh cửa cùng mở vào một căn phòng</em> — tiết kiệm diện tích xây phòng mới, nhưng nếu ai cầm xô sơn hắt qua cánh cửa mới (<code>cp</code> ghi tại chỗ) thì mọi cánh cửa cũ mở ra cũng thấy tường bẩn; muốn sửa riêng phải xây phòng mới rồi đổi bảng cửa (<code>mv</code>). Còn endpoint <code>/version</code> giống như <em>hỏi trực tiếp nhân viên đang đứng quầy xem ca mấy</em>, thay vì chỉ nhìn tờ lịch dán ngoài cửa (<code>hien-tai</code>) khi nhân viên chưa hề giao ca.</p>
<p><strong>Góc bảo mật — kẻ xấu làm gì khi tạo tác rò tệp:</strong> Nếu <code>.env.production</code> hoặc tệp sao lưu <code>.orig</code> / <code>.bak</code> lọt vào tệp nén tạo tác rồi bị đẩy lên cache của CI, kho lưu trữ đối tượng hay thư mục web công khai, kẻ xấu chỉ cần tải gói hoặc đoán trúng đường dẫn là đọc sạch mật khẩu cơ sở dữ liệu và <code>JWT_SECRET</code> ở dạng văn bản thuần. Dựng tạo tác từ số không bằng <code>git archive</code> chặn đứng cả lớp lỗi này ngay từ gốc.</p>
<div class="note-ct"><strong>Bối cảnh sự cố thật của cuongthai.com:</strong> Ngày <strong>18/08/2026</strong>, cache build của Docker phình tới 7,6 GB trên cùng đĩa chứa PostgreSQL, khiến chỗ trống tụt xuống 1,8 GB khi chạy <code>next build</code> và chết giữa chừng với lỗi <code>no space left on device</code> — sự cố này là lý do trực tiếp cho <strong>Nhiệm vụ 6</strong> (tiết kiệm đĩa bằng liên kết cứng và dọn bản cũ an toàn). Cùng ngày hôm đó, một ảnh backend bị dựng nhầm Dockerfile (nền Alpine/musl mang engine Prisma bản glibc) nên dựng xanh, đẩy xanh, tráo xanh nhưng khởi động lại vô tận, làm API chết 502 khoảng bảy phút — đây là bối cảnh thực tế liên quan về lệch môi trường/runtime (trong lab này Nhiệm vụ 3 luyện phía cục bộ với <code>npm ci</code>, chốt phiên bản Node và <code>set -e</code>, còn phía container và musl/glibc sẽ luyện kỹ ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-13-2-registry-build-o-may-khac">Chương 13</a>).</div>
<p><strong>Các bài nền được luyện trong lab:</strong> <a href="/courses/deploy-vps/learn?lessonSlug=deploy-1-1-cay-lam-viec-co-gi">Bài 1.1 (kiểm kê cây làm việc)</a> · <a href="/courses/deploy-vps/learn?lessonSlug=deploy-1-2-tao-tac-tai-lap-duoc">Bài 1.2 (tạo tác tái lập được)</a> · <a href="/courses/deploy-vps/learn?lessonSlug=deploy-1-3-tao-tac-phai-dung">Bài 1.3 (bước dựng, npm ci &amp; set -e)</a> · <a href="/courses/deploy-vps/learn?lessonSlug=deploy-1-4-dat-ten-ban-phat-hanh">Bài 1.4 (đặt tên UTC &amp; /version)</a> · <a href="/courses/deploy-vps/learn?lessonSlug=deploy-1-5-giu-ban-cu-khong-day-dia">Bài 1.5 (liên kết cứng &amp; dọn đĩa an toàn)</a>. Thời lượng dự kiến: <strong>60–90 phút</strong>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 1</span><span class="lz-t">Kiểm kê &amp; chặn rò rỉ</span><span class="lz-d">Phân loại 4 nhóm tệp, chặn rò <code>.env.production</code>, thêm <code>.gitattributes</code> (<code>export-ignore</code> + <code>eol=lf</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 2</span><span class="lz-t">Niêm phong tạo tác</span><span class="lz-d">Từ chối cây bẩn bằng <code>git status --porcelain</code> và đóng gói tái lập tới từng byte với <code>gzip -n</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 3</span><span class="lz-t">Sửa lỗi bước dựng</span><span class="lz-d">Ghim phiên bản Node, gỡ <code>|| echo</code> để <code>set -e</code> chặn lệch lockfile, tỉa <code>devDependencies</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 4</span><span class="lz-t">Đặt tên &amp; đóng dấu</span><span class="lz-d">Gỡ <code>phien-ban.json</code> khỏi git, đặt tên bản theo giờ UTC và đóng dấu lúc dựng.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 5</span><span class="lz-t">Bắt cú lùi nói dối</span><span class="lz-d">Chạy LabFlow trên cổng <code>19351</code>, lùi symlink quên restart → bắt <code>LECH</code>, restart → <code>KHOP</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Nhiệm vụ 6</span><span class="lz-t">Liên kết cứng &amp; dọn đĩa</span><span class="lz-d">Tiết kiệm đĩa bằng <code>rsync -rlpc --link-dest</code>, thử <code>cp</code> vs <code>mv</code> và dọn chừa bản đang chạy.</span></div>
</div>

<h3>🎯 Mục tiêu và tiêu chí đạt</h3>
<p>Hoàn thành lab này, bạn làm được:</p>
<ul>
  <li><strong>Phân loại chính xác mọi tệp</strong> trong một cây làm việc Node.js thành 4 nhóm (nguồn, dẫn xuất, trạng thái lúc chạy, cấu hình) và chứng minh bằng lệnh rằng không một bí mật nào lọt vào tạo tác.</li>
  <li><strong>Dựng tạo tác tái lập tới từng byte</strong> qua nhiều lần clone và hệ điều hành khác nhau (macOS, Linux, giả lập CRLF của Windows) kèm mã băm <code>sha256</code> đối chiếu được.</li>
  <li><strong>Chẩn đoán lỗi im lặng ở bước dựng</strong> do <code>|| echo</code> tắt <code>set -e</code>, mâu thuẫn tệp khoá <code>npm ci</code>, và máy chủ lệch phiên bản Node.</li>
  <li><strong>Chứng minh tiến trình đang chạy bản nào</strong> bằng cách đóng dấu <code>phien-ban.json</code> ngoài git và đối chiếu đích symlink với <code>GET /version</code>.</li>
  <li><strong>Giữ nhiều bản phát hành trên VPS đĩa nhỏ một cách an toàn</strong> nhờ liên kết cứng (<code>-rlpc --link-dest</code>), kỷ luật chỉ-đọc và bộ dọn không bao giờ xoá bản đang chạy.</li>
</ul>
<div class="callout ok"><p><strong>Đạt khi (cả lab):</strong></p>
<ul>
  <li>Gói <code>git archive</code> có <code>0</code> tệp <code>.env*</code>, <code>0</code> tệp <code>*.orig</code>, không chứa <code>tests/</code> hay <code>docs/</code>, và cho cùng mã băm khi bật <code>core.autocrlf=true</code>.</li>
  <li><code>dong-goi.sh</code> thoát <code>1</code> khi có tệp chưa theo dõi, và cho hai mã <code>sha256</code> giống hệt (với byte 5–8 MTIME là <code>00000000</code>) trên hai bản clone cách nhau hơn một giây.</li>
  <li><code>build-release.sh</code> thoát <code>1</code> khi sai phiên bản Node hoặc lệch lockfile, dựng được <code>dist/</code>, tỉa sạch <code>labflow-devtool</code> và đóng dấu <code>dist/phien-ban.json</code> khớp <code>HEAD</code>.</li>
  <li><code>kiem-tra-phien-ban.sh</code> in <code>LECH</code> (mã thoát <code>1</code>) khi dời symlink <code>hien-tai</code> mà chưa khởi động lại server trên <code>127.0.0.1:19351</code>, và in <code>KHOP</code> (mã thoát <code>0</code>) sau khi khởi động lại.</li>
  <li>Bốn bản phát hành đồng bộ bằng <code>rsync -rlpc --link-dest</code> tốn xấp xỉ 1 bản (chung inode, 4 liên kết), chặn mọi thao tác ghi vào bản cũ (<code>chmod -R a-w</code> → <code>Permission denied</code>), và <code>don-ban-cu.sh</code> bỏ qua bản đang chạy khi dọn đĩa.</li>
</ul></div>

<h3>🧰 Chuẩn bị</h3>
<p><strong>Yêu cầu máy học:</strong> macOS, Linux hoặc Windows WSL2 (để thư mục lab trong hệ tệp Linux <code>~/...</code>, không để dưới <code>/mnt/c</code>) có sẵn <code>git</code>, <code>rsync</code>, <code>tar</code>, <code>gzip</code>, <code>xxd</code> và <strong>Node 22+</strong>. Toàn bộ output dưới đây được đo trên máy soạn (<strong>macOS arm64, Node v26.8.1, git 2.51.1, Apple gzip 487.40.2, openrsync</strong>); máy bạn sẽ có mã commit, mã băm, số inode, dấu giờ và số mili-giây cài đặt khác ở các cột đó, còn quy luật và mã thoát sẽ giống hệt. Lab chạy hoàn toàn ngoại tuyến (không cần mạng ngoài hay Docker): bộ sinh mẫu tự đóng các gói <code>.tgz</code> nội bộ ngay trong <code>vendor/</code>.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">labflow-api/</span><span class="lz-v">Cây làm việc của lập trình viên (kho Git): mã nguồn đã commit cộng thêm <code>.env</code>, <code>.env.production</code>, <code>tai-len/</code>, <code>logs/</code>, <code>server.mjs.orig</code> và <code>node_modules/</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">may-chu/phat-hanh/</span><span class="lz-v">Kho bản phát hành bất biến trên VPS giả lập, đặt tên <code>YYYYMMDD-HHMMSS-&lt;commit&gt;</code> (chỉ-đọc sau khi dựng, nối liên kết cứng giữa các bản).</span></div>
  <div class="lz-layer"><span class="lz-k">may-chu/hien-tai</span><span class="lz-v">Liên kết mềm (symlink) nguyên tử trỏ vào bản phát hành đang hoạt động (đổi bằng <code>mv -Tf</code> trên Linux hoặc <code>mv -hf</code> trên macOS).</span></div>
  <div class="lz-layer"><span class="lz-k">may-chu/chung/</span><span class="lz-v">Trạng thái lúc chạy và cấu hình phía máy chủ (<code>.env</code>, <code>tai-len/</code>, <code>logs/</code>) nằm hẳn NGOÀI thư mục bản phát hành để deploy không bao giờ ghi đè.</span></div>
</div>



<p><strong>📦 Dựng trọn bộ khởi đầu bằng một khối lệnh.</strong> Bài học trên web không có tệp đính kèm để tải — khối lệnh dưới đây <em>chính là</em> bộ khởi đầu. Dán vào terminal (macOS/Linux, hoặc WSL2/Git Bash trên Windows) từ bất kỳ thư mục nào — nó tạo <code>lab-deploy-1/</code>, chuyển vào đó, và mọi lệnh sau của lab đều chạy từ thư mục này. Nó ghi đủ mọi tệp khởi đầu, giống từng byte với bản tác giả đã chạy thử để đo các kết quả trong bài:</p>
<pre><code class="language-bash"># 📦 Dựng trọn bộ khởi đầu deploy-lab-1 (6 tệp khởi đầu)
mkdir -p lab-deploy-1 &amp;&amp; cd lab-deploy-1
mkdir -p chay/deploy-lab-1/khoi-dau

cat &gt; chay/deploy-lab-1/khoi-dau/build-release.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
# khoi-dau/build-release.sh — BẢN HỎNG CẦN SỬA (Nhiệm vụ 3, 4 &amp; 6)
# Dùng: bash build-release.sh &lt;tep-tar-gz&gt; &lt;thu-muc-vps&gt; &lt;commit&gt; &lt;branch&gt; [npm-cache]
set -e

TARBALL="&#36;{1:?Thieu tep tarball}"
VPS="&#36;{2:?Thieu thu muc VPS}"
COMMIT="&#36;{3:?Thieu commit}"
BRANCH="&#36;{4:-main}"
CACHE="&#36;{5:-}"

# TODO (LỖI 1): Thiếu kiểm tra phiên bản Node tối thiểu (ghim runtime, vd Node &gt;= 22 hoặc REQ_NODE_MAJOR)

# TODO (LỖI 2): Đặt tên bản bằng giờ cục bộ thay vì UTC — đổi sang date -u +%Y%m%d-%H%M%S
TEN_BAN="&#36;(date +%Y%m%d-%H%M%S)-&#36;{COMMIT}"
STAGING="&#36;VPS/_staging/&#36;TEN_BAN"
rm -rf "&#36;STAGING"
mkdir -p "&#36;STAGING" "&#36;VPS/phat-hanh"

tar -xzf "&#36;TARBALL" -C "&#36;STAGING" --strip-components=1

(
  cd "&#36;STAGING"
  if [ -n "&#36;CACHE" ]; then
    export npm_config_cache="&#36;CACHE"
  fi

  # TODO (LỖI 3): Dòng &#96;|| echo "canh bao"&#96; vô hiệu hoá set -e!
  # Khi package.json lệch package-lock.json, script vẫn chạy tiếp và thoát 0!
  npm ci --offline --no-audit --no-fund || echo "canh bao: npm ci hong, van di tiep"

  node scripts/build.mjs &gt;/dev/null
)

# TODO (LỖI 4): Chưa đóng dấu dist/phien-ban.json lúc dựng (vẫn dùng tệp cũ trong git nếu có)

# TODO (LỖI 5): Dùng rsync -a --link-dest sẽ KHÔNG nối liên kết cứng khi mtime khác nhau (do npm ci vừa tạo mới)!
# Hãy đổi sang rsync -rlpc --link-dest khi có bản trước đó, và khoá chỉ-đọc thư mục bản phát hành (chmod -R a-w).
BAN_TRUOC=&#36;(ls -1 "&#36;VPS/phat-hanh" | sort | tail -n 1 || true)
DEST="&#36;VPS/phat-hanh/&#36;TEN_BAN"
mkdir -p "&#36;DEST"
if [ -n "&#36;BAN_TRUOC" ]; then
  rsync -a --link-dest="&#36;VPS/phat-hanh/&#36;BAN_TRUOC" "&#36;STAGING/" "&#36;DEST/"
else
  rsync -a "&#36;STAGING/" "&#36;DEST/"
fi

rm -rf "&#36;STAGING"
echo "Da dung ban: &#36;TEN_BAN"
EOF

cat &gt; chay/deploy-lab-1/khoi-dau/chay-loi-khoi-dau.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
# khoi-dau/chay-loi-khoi-dau.sh — Chạy thử bộ khởi đầu để thấy tận mắt các lỗi cần sửa
set -euo pipefail

DIR="&#36;(cd "&#36;(dirname "&#36;0")" &amp;&amp; pwd)"
WORK="&#36;DIR/_tmp-loi"
trap 'rm -rf "&#36;WORK"' EXIT

bash "&#36;DIR/tao-du-an-mau.sh" "&#36;WORK" &gt;/dev/null
REPO="&#36;WORK/labflow-api"
VPS="&#36;WORK/may-chu"
CACHE="&#36;WORK/.npm-cache"

sha_file() {
  if command -v sha256sum &gt;/dev/null 2&gt;&amp;1; then
    sha256sum "&#36;1" | awk '{print &#36;1}'
  else
    shasum -a 256 "&#36;1" | awk '{print &#36;1}'
  fi
}

echo "=== LOI 1: dong-goi.sh cho qua cay ban (.env.production chua theo doi) + ra 2 ma bam khac nhau ==="
bash "&#36;DIR/dong-goi.sh" "&#36;REPO" "&#36;WORK/out1"
sleep 1.2
bash "&#36;DIR/dong-goi.sh" "&#36;REPO" "&#36;WORK/out2"
COMMIT=&#36;(git -C "&#36;REPO" rev-parse --short HEAD)
H1=&#36;(sha_file "&#36;WORK/out1/labflow-&#36;{COMMIT}.tar.gz")
H2=&#36;(sha_file "&#36;WORK/out2/labflow-&#36;{COMMIT}.tar.gz")
echo "  lan 1 sha256: &#36;H1"
echo "  lan 2 sha256: &#36;H2"
echo "  byte 5-8 (MTIME) lan 1: &#36;(xxd -p -s 4 -l 4 "&#36;WORK/out1/labflow-&#36;{COMMIT}.tar.gz")"
echo "  byte 5-8 (MTIME) lan 2: &#36;(xxd -p -s 4 -l 4 "&#36;WORK/out2/labflow-&#36;{COMMIT}.tar.gz")"
[ "&#36;H1" = "&#36;H2" ] &amp;&amp; echo "  -&gt; GIONG NHAU" || echo "  -&gt; KHAC NHAU (khong tai lap duoc!)"

echo ""
echo "=== LOI 2: build-release.sh nuot loi npm ci vi co '|| echo' ==="
# Co y lam lech package.json voi package-lock.json
node -e '
  import("node:fs").then(fs =&gt; {
    const p = process.argv[1];
    const pkg = JSON.parse(fs.readFileSync(p, "utf8"));
    pkg.dependencies["labflow-shared"] = "file:./vendor/labflow-shared-2.0.0.tgz";
    fs.writeFileSync(p, JSON.stringify(pkg, null, 2) + "&#92;n");
  });
' "&#36;REPO/package.json"
git -C "&#36;REPO" add package.json
GIT_AUTHOR_DATE="2026-09-29T01:10:00Z" GIT_COMMITTER_DATE="2026-09-29T01:10:00Z" &#92;
  git -C "&#36;REPO" commit -q -m "chore: sua tay package.json quen cap nhat lockfile"
COMMIT_LECH=&#36;(git -C "&#36;REPO" rev-parse --short HEAD)
git -C "&#36;REPO" archive --format=tar --prefix=app/ HEAD | gzip -n &gt; "&#36;WORK/lech.tar.gz"
set +e
bash "&#36;DIR/build-release.sh" "&#36;WORK/lech.tar.gz" "&#36;VPS" "&#36;COMMIT_LECH" "main" "&#36;CACHE" 2&gt;&amp;1 | grep -E 'EUSAGE|Invalid:|canh bao:|Da dung ban:'
RC=&#36;{PIPESTATUS[0]}
set -e
echo "  ma thoat cua build-release.sh (ban hong): &#36;RC"

echo ""
echo "=== LOI 3: don-ban-cu.sh xoa mat ban dang duoc hien-tai tro vao ==="
mkdir -p "&#36;VPS/phat-hanh/20260929-010100-aaa1111" "&#36;VPS/phat-hanh/20260929-010200-bbb2222" "&#36;VPS/phat-hanh/20260929-010300-ccc3333"
echo "ok" &gt; "&#36;VPS/phat-hanh/20260929-010100-aaa1111/marker.txt"
ln -sfn "&#36;VPS/phat-hanh/20260929-010100-aaa1111" "&#36;VPS/hien-tai"
echo "  truoc khi don: hien-tai -&gt; &#36;(basename "&#36;(readlink -f "&#36;VPS/hien-tai")")"
GIU=2 bash "&#36;DIR/don-ban-cu.sh" "&#36;VPS"
if [ -e "&#36;VPS/hien-tai/marker.txt" ]; then
  echo "  sau khi don: dich CON TON TAI"
else
  echo "  sau khi don: LIEN KET TREO (dangling symlink) — dich da bi xoa!"
fi
EOF

cat &gt; chay/deploy-lab-1/khoi-dau/don-ban-cu.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
# khoi-dau/don-ban-cu.sh — BẢN HỎNG CẦN SỬA (Nhiệm vụ 6)
# Dùng: GIU=2 bash don-ban-cu.sh &lt;thu-muc-vps&gt;
set -euo pipefail

VPS="&#36;{1:?Thieu thu muc VPS}"
GOC="&#36;VPS/phat-hanh"
GIU="&#36;{GIU:-2}"

# TODO (LỖI 1): Không kiểm tra bản đang được symlink hien-tai trỏ vào!
# Nếu vừa lùi bản về bản cũ nhất, script này sẽ XOÁ MẤT bản đang chạy (dangling symlink)!
# TODO (LỖI 2): &#96;head -n -&#36;GIU&#96; là cờ riêng của GNU — hỏng trên macOS BSD!
# TODO (LỖI 3): Không kiểm tra mức sàn tối thiểu (GIU_TOI_THIEU=2) và thiếu bảo vệ &#36;{GOC:?}.

ls -1 "&#36;GOC" | sort | awk -v keep="&#36;GIU" '{a[NR]=&#36;0} END {for (i=1; i&lt;=NR-keep; i++) print a[i]}' | while read -r ban; do
  [ -z "&#36;ban" ] &amp;&amp; continue
  rm -rf "&#36;GOC/&#36;ban"
  echo "da xoa &#36;ban"
done
EOF

cat &gt; chay/deploy-lab-1/khoi-dau/dong-goi.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
# khoi-dau/dong-goi.sh — BẢN HỎNG CẦN SỬA (Nhiệm vụ 2)
# Dùng: bash dong-goi.sh &lt;duong-dan-repo&gt; &lt;thu-muc-xuat&gt;
set -euo pipefail

REPO="&#36;{1:?Thieu duong dan repo}"
OUT_DIR="&#36;{2:?Thieu thu muc xuat}"
mkdir -p "&#36;OUT_DIR"

cd "&#36;REPO"

# TODO (LỖI 1): git describe --dirty KHÔNG nhìn thấy tệp chưa theo dõi (như .env.production)!
# Hãy thay bằng phép kiểm dùng git status --porcelain để từ chối mọi cây bẩn (thoát 1).
NHAN=&#36;(git describe --tags --always --dirty)
case "&#36;NHAN" in
  *-dirty)
    echo "Cay ban theo git describe. Dung." &gt;&amp;2
    exit 1
    ;;
esac

COMMIT=&#36;(git rev-parse --short HEAD)
TEN="&#36;OUT_DIR/labflow-&#36;{COMMIT}.tar.gz"

# TODO (LỖI 2): gzip không có -n sẽ ghi giờ hiện tại (MTIME) trên macOS (và với tệp có tên trên Linux),
# làm 2 lần đóng gói cùng commit ra 2 mã sha256 khác nhau!
# Đồng thời hãy ghi thêm tệp &#36;{TEN}.sha256 sau khi đóng gói.
git archive --format=tar --prefix=app/ HEAD | gzip &gt; "&#36;TEN"
echo "Da dong goi: &#36;TEN"
EOF

cat &gt; chay/deploy-lab-1/khoi-dau/kiem-tra-phien-ban.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
# khoi-dau/kiem-tra-phien-ban.sh — KHUNG KHỞI ĐẦU (Nhiệm vụ 5)
# Dùng: bash kiem-tra-phien-ban.sh &lt;thu-muc-vps&gt; [port]
set -euo pipefail

VPS="&#36;{1:?Thieu thu muc VPS}"
PORT="&#36;{2:-19351}"

# TODO 1: Đọc commit mong đợi (MONG) từ đích thực sự của symlink "&#36;VPS/hien-tai"
# Gợi ý: basename "&#36;(readlink -f "&#36;VPS/hien-tai")" rồi lấy phần cuối sau dấu '-'
MONG="TODO"

# TODO 2: Gọi HTTP GET http://127.0.0.1:&#36;{PORT}/version và rút trường .commit vào biến THAT
THAT="TODO"

echo "mong doi: &#36;MONG   dang chay: &#36;THAT"

# TODO 3: So sánh "&#36;THAT" = "&#36;MONG" -&gt; in "KHOP" (thoát 0) hoặc in "LECH ..." (thoát 1)
echo "CHUA HOAN THANH TODO"
exit 2
EOF

cat &gt; chay/deploy-lab-1/khoi-dau/tao-du-an-mau.sh &lt;&lt;'KHOI_DAU_EOF'
#!/usr/bin/env bash
# tao-du-an-mau.sh — Dựng dự án mẫu LabFlow + cây làm việc "bẩn" + thư mục máy chủ giả lập
# Dùng: bash tao-du-an-mau.sh &lt;thu-muc-lam-viec&gt;
set -euo pipefail

WORK="&#36;{1:-./lab1-work}"
if [ -d "&#36;WORK" ]; then
  chmod -R u+w "&#36;WORK" 2&gt;/dev/null || true
fi
rm -rf "&#36;WORK"
mkdir -p "&#36;WORK"
WORK="&#36;(cd "&#36;WORK" &amp;&amp; pwd)"

REPO="&#36;WORK/labflow-api"
VPS="&#36;WORK/may-chu"
CACHE="&#36;WORK/.npm-cache"
mkdir -p "&#36;REPO/src" "&#36;REPO/scripts" "&#36;REPO/tests" "&#36;REPO/docs" "&#36;REPO/vendor" "&#36;CACHE"
mkdir -p "&#36;VPS/phat-hanh" "&#36;VPS/chung/tai-len" "&#36;VPS/chung/logs"

# --- 1. Tạo hai gói nội bộ dạng .tgz để npm ci chạy 100% offline (không cần mạng) ---
make_pkg() {
  local name="&#36;1" ver="&#36;2" code="&#36;3" pad_kb="&#36;{4:-0}"
  local tmp="&#36;WORK/_pkg_&#36;{name}_&#36;{ver}"
  mkdir -p "&#36;tmp"
  cat &gt; "&#36;tmp/package.json" &lt;&lt;EOF
{
  "name": "&#36;name",
  "version": "&#36;ver",
  "type": "module",
  "main": "index.mjs"
}
EOF
  printf '%s&#92;n' "&#36;code" &gt; "&#36;tmp/index.mjs"
  if [ "&#36;pad_kb" -gt 0 ]; then
    # Tạo tệp dữ liệu ~pad_kb KB cố định (mô phỏng thư viện nặng trong node_modules)
    node -e "import('node:fs').then(fs =&gt; fs.writeFileSync(process.argv[1], Buffer.alloc(&#36;{pad_kb} * 1024, 0x41)))" "&#36;tmp/payload.bin"
  fi
  (cd "&#36;tmp" &amp;&amp; npm_config_cache="&#36;CACHE" npm pack --silent &gt;/dev/null &amp;&amp; mv "&#36;{name}-&#36;{ver}.tgz" "&#36;REPO/vendor/")
  rm -rf "&#36;tmp"
}

make_pkg "labflow-shared" "1.0.0" 'export const SCHEMA_VERSION = "v1"; export const ROOMS = ["AL-201", "DE-305", "IOT-Lab-1"];' 2048
make_pkg "labflow-shared" "2.0.0" 'export const SCHEMA_VERSION = "v2"; export const ROOMS = ["AL-201", "DE-305", "IOT-Lab-1", "AI-402"];' 2048
make_pkg "labflow-devtool" "1.0.0" 'export const TOOL = "dev-only-linter";' 1024

# --- 2. Tạo mã nguồn LabFlow API ---
cat &gt; "&#36;REPO/package.json" &lt;&lt;'EOF'
{
  "name": "labflow-api",
  "version": "1.0.0",
  "type": "module",
  "engines": {
    "node": "&gt;=22"
  },
  "scripts": {
    "build": "node scripts/build.mjs",
    "start": "node dist/server.mjs"
  },
  "dependencies": {
    "labflow-shared": "file:./vendor/labflow-shared-1.0.0.tgz"
  },
  "devDependencies": {
    "labflow-devtool": "file:./vendor/labflow-devtool-1.0.0.tgz"
  }
}
EOF

cat &gt; "&#36;REPO/scripts/build.mjs" &lt;&lt;'EOF'
import fs from 'node:fs';
import path from 'node:path';

fs.rmSync('dist', { recursive: true, force: true });
fs.mkdirSync('dist', { recursive: true });
for (const file of fs.readdirSync('src')) {
  fs.copyFileSync(path.join('src', file), path.join('dist', file));
}
console.log('Build dist/ xong.');
EOF

cat &gt; "&#36;REPO/src/server.mjs" &lt;&lt;'EOF'
import http from 'node:http';
import fs from 'node:fs';
import { SCHEMA_VERSION, ROOMS } from 'labflow-shared';

const PORT = Number(process.env.PORT || 19351);
const versionPath = new URL('./phien-ban.json', import.meta.url);

// Đọc tệp phiên bản MỘT lần lúc khởi động — phản ánh đúng tiến trình đang chạy trong RAM
const phienBan = fs.existsSync(versionPath)
  ? JSON.parse(fs.readFileSync(versionPath, 'utf8'))
  : { commit: 'unknown', built_at: 'unknown', branch: 'unknown' };

const server = http.createServer((req, res) =&gt; {
  if (req.url === '/version') {
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify(phienBan) + '&#92;n');
  }
  if (req.url === '/health') {
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ ok: true, service: 'labflow-api' }) + '&#92;n');
  }
  if (req.url === '/api/rooms') {
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ schema: SCHEMA_VERSION, rooms: ROOMS }) + '&#92;n');
  }
  res.writeHead(404, { 'content-type': 'application/json' });
  res.end(JSON.stringify({ error: 'Not Found' }) + '&#92;n');
});

server.listen(PORT, '127.0.0.1', () =&gt; {
  console.log(&#96;labflow-api lang nghe tren 127.0.0.1:&#36;{PORT} (commit=&#36;{phienBan.commit})&#96;);
});
EOF

cat &gt; "&#36;REPO/tests/rooms.test.mjs" &lt;&lt;'EOF'
import assert from 'node:assert/strict';
assert.equal(1 + 1, 2);
console.log('rooms test ok');
EOF

cat &gt; "&#36;REPO/docs/architecture.md" &lt;&lt;'EOF'
# LabFlow Architecture Notes
Tai lieu noi bo SWP391 — khong can gui len VPS production.
EOF

# .gitignore cố ý THIẾU .env.production, *.orig và src/phien-ban.json
cat &gt; "&#36;REPO/.gitignore" &lt;&lt;'EOF'
node_modules/
dist/
.env
tai-len/
logs/
EOF

# Sinh package-lock.json khớp 1.0.0
(cd "&#36;REPO" &amp;&amp; npm_config_cache="&#36;CACHE" npm install --package-lock-only --offline --no-audit --no-fund &gt;/dev/null 2&gt;&amp;1)

# --- 3. Khởi tạo repo git với 2 commit (commit 2 cố ý commit nhầm phien-ban.json gọi tên commit CHA) ---
(
  cd "&#36;REPO"
  git init -q -b main
  git config user.name "LabFlow Dev"
  git config user.email "dev@labflow.local"
  git add .
  GIT_AUTHOR_DATE="2026-09-29T01:00:00Z" GIT_COMMITTER_DATE="2026-09-29T01:00:00Z" &#92;
    git commit -q -m "feat: khoi tao labflow-api"
  git tag v1.0.0

  CHA=&#36;(git rev-parse --short HEAD)
  cat &gt; src/phien-ban.json &lt;&lt;EOF
{"commit":"&#36;CHA","built_at":"2026-09-29T01:02:00Z","branch":"main"}
EOF
  git add src/phien-ban.json
  GIT_AUTHOR_DATE="2026-09-29T01:05:00Z" GIT_COMMITTER_DATE="2026-09-29T01:05:00Z" &#92;
    git commit -q -m "chore: them phien-ban.json (sai cach - commit vao git)"
)

# --- 4. Gài các tệp rác / bí mật / trạng thái lúc chạy vào cây làm việc ---
cat &gt; "&#36;REPO/.env" &lt;&lt;'EOF'
DATABASE_URL=postgres://dev:devpass@localhost:5432/labflow_dev
JWT_SECRET=dev-secret-chi-dung-tren-laptop
EOF

cat &gt; "&#36;REPO/.env.production" &lt;&lt;'EOF'
DATABASE_URL=postgres://prod:mat-khau-production-khong-duoc-lo@db:5432/labflow
JWT_SECRET=khoa-ky-jwt-production-bi-mat
EOF

mkdir -p "&#36;REPO/tai-len" "&#36;REPO/logs"
printf 'FAKE-JPEG-BIEN-BAN-MUON-THIET-BI&#92;n' &gt; "&#36;REPO/tai-len/bien-ban-al201.jpg"
printf '2026-09-29T01:06:00Z INFO server started&#92;n' &gt; "&#36;REPO/logs/app.log"
cp "&#36;REPO/src/server.mjs" "&#36;REPO/src/server.mjs.orig"

# Cài node_modules trong cây làm việc để mô phỏng laptop dev thật
(cd "&#36;REPO" &amp;&amp; npm_config_cache="&#36;CACHE" npm ci --offline --no-audit --no-fund &gt;/dev/null 2&gt;&amp;1)

# --- 5. Chuẩn bị trạng thái &amp; cấu hình trên "VPS" giả lập (chung/) ---
cat &gt; "&#36;VPS/chung/.env" &lt;&lt;'EOF'
DATABASE_URL=postgres://prod:real-server-only@127.0.0.1:5432/labflow
PORT=19351
EOF
printf 'ANH-SINH-VIEN-TAI-LEN-TREN-SERVER&#92;n' &gt; "&#36;VPS/chung/tai-len/anh-that-tren-vps.jpg"

echo "Da dung xong moi truong lab tai: &#36;WORK"
echo "  Repo: &#36;REPO"
echo "  VPS:  &#36;VPS"
KHOI_DAU_EOF</code></pre>

<p>Bộ mã khởi đầu nằm tại <code>chay/deploy-lab-1/khoi-dau/</code>. <strong>Luôn chạy mọi lệnh của Nhiệm vụ 1–6 từ thư mục gốc của workspace</strong> (thư mục chứa cả <code>chay/deploy-lab-1/</code> lẫn <code>./lab1-work/</code>). Trước hết, sinh môi trường mẫu, sao chép bốn script khởi đầu vào <code>./lab1-work/scripts/</code> để sửa tại đó mà vẫn giữ nguyên <code>khoi-dau/</code> làm bản gốc đối chiếu (nếu bạn thích sửa trực tiếp trong <code>khoi-dau/</code>, chỉ cần đổi <code>./lab1-work/scripts/</code> thành <code>chay/deploy-lab-1/khoi-dau/</code> trong mọi lệnh bên dưới), rồi chạy script tái hiện lỗi để nhìn tận mắt cả ba lỗi đang có trong bộ khởi đầu:</p>
<pre><code class="language-bash"># 1. Sinh thư mục dự án mẫu LabFlow + máy chủ giả lập
bash chay/deploy-lab-1/khoi-dau/tao-du-an-mau.sh ./lab1-work

# 2. Sao chép 4 script khởi đầu vào ./lab1-work/scripts/ để sửa trong Nhiệm vụ 2-6
mkdir -p ./lab1-work/scripts
cp chay/deploy-lab-1/khoi-dau/dong-goi.sh chay/deploy-lab-1/khoi-dau/build-release.sh chay/deploy-lab-1/khoi-dau/kiem-tra-phien-ban.sh chay/deploy-lab-1/khoi-dau/don-ban-cu.sh ./lab1-work/scripts/

# 3. Chạy thử bộ khởi đầu để thấy rõ các lỗi cần sửa
bash chay/deploy-lab-1/khoi-dau/chay-loi-khoi-dau.sh</code></pre>
<p>Output chạy thật của bộ khởi đầu hỏng (đo trên máy soạn macOS arm64, Node v26.8.1 — mã commit, sha256 và dấu giờ trên máy bạn sẽ khác):</p>
<div class="out">=== LOI 1: dong-goi.sh cho qua cay ban (.env.production chua theo doi) + ra 2 ma bam khac nhau ===
…
  lan 1 sha256: 2970f5e946fcab11dab2e076f65b2a8e69f5e99baf676e4292c75d1c0f885a59
  lan 2 sha256: 5dd6d38d6478e5748ecef1fbd022a6de487e369e4b8ba047fa0aa5e7d6a25dc6
  byte 5-8 (MTIME) lan 1: f577156b
  byte 5-8 (MTIME) lan 2: f677156b
  -&gt; KHAC NHAU (khong tai lap duoc!)

=== LOI 2: build-release.sh nuot loi npm ci vi co '|| echo' ===
npm error code EUSAGE
npm error Invalid: lock file's labflow-shared@1.0.0 does not satisfy labflow-shared@2.0.0
canh bao: npm ci hong, van di tiep
Da dung ban: 20261206-215759-08a7952
  ma thoat cua build-release.sh (ban hong): 0

=== LOI 3: don-ban-cu.sh xoa mat ban dang duoc hien-tai tro vao ===
  truoc khi don: hien-tai -&gt; 20260929-010100-aaa1111
da xoa 20260929-010100-aaa1111
da xoa 20260929-010200-bbb2222
  sau khi don: LIEN KET TREO (dangling symlink) — dich da bi xoa!</div>
<p>Mở các tệp trong <code>chay/deploy-lab-1/khoi-dau/</code> (ví dụ <code>dong-goi.sh</code> và <code>kiem-tra-phien-ban.sh</code> bên dưới) để xem các chỗ đánh dấu <code>TODO</code> bạn cần xử lý qua 6 nhiệm vụ:</p>
<pre><code class="language-bash"><span class="tok-comment"># Trích khoi-dau/dong-goi.sh (có 2 lỗi cố ý đánh dấu TODO)</span>
NHAN=$(git describe --tags --always --dirty)
case "$NHAN" in
  *-dirty) echo "Cay ban theo git describe. Dung." &gt;&amp;2; exit 1 ;;
esac
COMMIT=$(git rev-parse --short HEAD)
TEN="$OUT_DIR/labflow-&#36;{COMMIT}.tar.gz"
git archive --format=tar --prefix=app/ HEAD | gzip &gt; "$TEN"</code></pre>
<pre><code class="language-bash"><span class="tok-comment"># Trích khoi-dau/kiem-tra-phien-ban.sh (khung khởi đầu cần điền TODO)</span>
MONG="TODO"   <span class="tok-comment"># TODO 1: đọc commit từ readlink -f "$VPS/hien-tai"</span>
THAT="TODO"   <span class="tok-comment"># TODO 2: gọi GET http://127.0.0.1:&#36;{PORT}/version và rút .commit</span>
echo "mong doi: $MONG   dang chay: $THAT"
<span class="tok-comment"># TODO 3: so "$THAT" = "$MONG" -&gt; in KHOP (thoát 0) hoặc LECH (thoát 1)</span></code></pre>

<h3>🛠 Các nhiệm vụ</h3>

<h4>Nhiệm vụ 1 — Kiểm kê cây làm việc, chặn rò rỉ bí mật và thêm <code>.gitattributes</code></h4>
<p><strong>Vì sao làm bước này:</strong> Như <a href="/courses/deploy-vps/learn?lessonSlug=deploy-1-1-cay-lam-viec-co-gi">Bài 1.1</a> và <a href="/courses/deploy-vps/learn?lessonSlug=deploy-1-2-tao-tac-tai-lap-duoc">Bài 1.2</a> đã chứng minh, cây làm việc chứa bốn loại thứ hoàn toàn khác nhau, và danh sách loại trừ viết tay sẽ lọt ngay lập tức khi ai đó tạo <code>.env.production</code> mà quên thêm vào <code>.gitignore</code>.</p>
<p><strong>Việc phải làm (chạy từ thư mục gốc workspace):</strong></p>
<ol>
  <li>Kiểm tra <code>./lab1-work/labflow-api</code> bằng cuộc kiểm kê năm phút (<code>git -C ./lab1-work/labflow-api status --porcelain --ignored</code> và <code>find</code> tìm <code>.env*</code>). Gắn nhãn từng dòng <code>??</code> (chưa theo dõi) và <code>!!</code> (bị bỏ qua) vào nhóm <em>nguồn</em>, <em>dẫn xuất</em>, <em>trạng thái lúc chạy</em>, <em>cấu hình</em>, hay <em>rác</em> bằng phép thử: <em>"Nếu đường dẫn này bị xoá trên máy chủ, tôi có mất gì không?"</em> — rồi đối chiếu với bảng đáp án mẫu gập gọn bên dưới.</li>
  <li>So sánh số mục và số tệp <code>.env*</code> / <code>*.orig</code> bị lọt giữa ba công cụ: <code>tar -czf</code> thô, <code>rsync -an --exclude-from=.gitignore --exclude=.git</code>, và <code>git archive --format=tar --prefix=app/ HEAD | gzip -n</code>.</li>
  <li>Tạo <code>./lab1-work/labflow-api/.gitattributes</code> có <code>* text=auto eol=lf</code> (chặn lỗi xuống dòng CRLF khi bạn cùng nhóm dựng trên Windows) cùng các dòng <code>export-ignore</code> cho <code>tests/</code>, <code>docs/</code>, <code>*.test.mjs</code> và chính <code>.gitattributes</code>. Đồng thời siết <code>./lab1-work/labflow-api/.gitignore</code> với <code>.env*</code>, <code>!.env.example</code>, <code>*.orig</code>, <code>src/phien-ban.json</code>, commit cả hai tệp rồi kiểm tra lại danh sách tệp trong gói và phép thử <code>core.autocrlf=true</code>.</li>
</ol>
<pre><code class="language-bash"><span class="tok-comment"># 1A &amp; 1B. Chạy từ thư mục gốc (dùng subshell để giữ nguyên thư mục làm việc)</span>
git -C ./lab1-work/labflow-api status --porcelain --ignored
(cd ./lab1-work/labflow-api &amp;&amp; find . -name '.env*' -not -path './.git/*' | sort)

<span class="tok-comment"># 1C. So sánh 3 cách đóng gói trên cùng cây làm việc</span>
(cd ./lab1-work/labflow-api &amp;&amp; tar -czf ../tho.tgz .)
printf "tar tho:                     %4s muc | .env*: %s | *.orig: %s&#92;n" &#92;
  "$(tar -tzf ./lab1-work/tho.tgz | wc -l | tr -d ' ')" &#92;
  "$(tar -tzf ./lab1-work/tho.tgz | grep -c '&#92;.env' || true)" &#92;
  "$(tar -tzf ./lab1-work/tho.tgz | grep -c '&#92;.orig$' || true)"

RSYNC_LIST=$(cd ./lab1-work/labflow-api &amp;&amp; rsync -an --out-format="%n" --exclude-from=.gitignore --exclude=.git ./ ../rsync-dich/)
printf "rsync --exclude-from=.gitig: %4s muc | .env*: %s | *.orig: %s&#92;n" &#92;
  "$(printf '%s&#92;n' "$RSYNC_LIST" | grep -v '^$' | wc -l | tr -d ' ')" &#92;
  "$(printf '%s&#92;n' "$RSYNC_LIST" | grep -c '&#92;.env' || true)" &#92;
  "$(printf '%s&#92;n' "$RSYNC_LIST" | grep -c '&#92;.orig$' || true)"

git -C ./lab1-work/labflow-api archive --format=tar --prefix=app/ HEAD | gzip -n &gt; ./lab1-work/ga.tgz
printf "git archive (truoc attr):    %4s muc | .env*: %s | *.orig: %s&#92;n" &#92;
  "$(tar -tzf ./lab1-work/ga.tgz | wc -l | tr -d ' ')" &#92;
  "$(tar -tzf ./lab1-work/ga.tgz | grep -c '&#92;.env' || true)" &#92;
  "$(tar -tzf ./lab1-work/ga.tgz | grep -c '&#92;.orig$' || true)"

<span class="tok-comment"># 1D. Sau khi tạo &amp; commit .gitattributes cùng .gitignore mới, kiểm tra nội dung và CRLF</span>
git -C ./lab1-work/labflow-api archive --format=tar --prefix=app/ HEAD | gzip -n | tar -tzf - | sort
git -C ./lab1-work/labflow-api archive --format=tar HEAD | shasum -a 256 | awk '{print substr($1,1,16)}'
git -C ./lab1-work/labflow-api -c core.autocrlf=true archive --format=tar HEAD | shasum -a 256 | awk '{print substr($1,1,16)}'</code></pre>
<p>Output mong đợi (chép nguyên từ script kiểm chứng <code>chay/deploy-lab-1/giai/chay-nhiem-vu-1-2-3-6.sh</code> có thêm tiêu đề <code>=== ... ===</code>; khi chạy từng lệnh lẻ ở trên, bạn chỉ cần khớp các con số mục/rò rỉ, danh sách tệp trong gói và hai chuỗi mã băm cuối giống hệt nhau):</p>
<div class="out">=== 1A. Kiem ke 5 phut: tep chua theo doi (??) va bi bo qua (!!) ===
?? .env.production
?? src/server.mjs.orig
!! .env
!! logs/
!! node_modules/
!! tai-len/

=== 1B. Tim moi tep .env* trong cay lam viec ===
./.env
./.env.production

=== 1C. So sanh 3 cach dong goi tren cung thu muc ===
  tar tho:                       112 muc | .env*: 2 | *.orig: 1
  rsync --exclude-from=.gitig:    19 muc | .env*: 1 | *.orig: 1
  git archive (truoc attr):       17 muc | .env*: 0 | *.orig: 0

=== 1D. Them .gitattributes (export-ignore + eol=lf) va sua .gitignore ===
  Noi dung tao tac sau .gitattributes:
app/
app/.gitignore
app/package-lock.json
app/package.json
app/scripts/
app/scripts/build.mjs
app/src/
app/src/phien-ban.json
app/src/server.mjs
app/vendor/
app/vendor/labflow-devtool-1.0.0.tgz
app/vendor/labflow-shared-1.0.0.tgz
app/vendor/labflow-shared-2.0.0.tgz
  Kiem tra core.autocrlf=true (gia lap Windows) khi da co '* text=auto eol=lf':
    mac dinh:            eb693bdcc0f011bb
    core.autocrlf=true:  eb693bdcc0f011bb
    -&gt; GIONG HET (khong dinh CRLF)</div>
<details><summary>Bảng đáp án mẫu phân loại 4 nhóm cho Bước 1 (mở sau khi tự gắn nhãn)</summary>
  <table>
    <thead>
      <tr><th>Đường dẫn</th><th>Cờ</th><th>Nhóm</th><th>Lý do (phép thử "xoá trên máy chủ")</th></tr>
    </thead>
    <tbody>
      <tr><td><code>.env.production</code></td><td><code>??</code></td><td>Cấu hình</td><td>Mật khẩu DB &amp; khoá ký JWT production — chỉ sống tại <code>may-chu/chung/.env</code>, không vào Git hay tạo tác.</td></tr>
      <tr><td><code>src/server.mjs.orig</code></td><td><code>??</code></td><td>Rác (không thuộc 4 nhóm hợp lệ)</td><td>Tệp sao lưu sót lại của trình soạn thảo/merge — xoá đi và chặn <code>*.orig</code>, tuyệt đối không đóng gói.</td></tr>
      <tr><td><code>.env</code></td><td><code>!!</code></td><td>Cấu hình</td><td>Bí mật môi trường phát triển cục bộ — ở lại laptop dev, không đưa lên máy chủ.</td></tr>
      <tr><td><code>logs/</code></td><td><code>!!</code></td><td>Trạng thái lúc chạy</td><td>Sinh ra trong lúc ứng dụng chạy — trên máy chủ đặt ngoài bản phát hành tại <code>may-chu/chung/logs/</code>.</td></tr>
      <tr><td><code>node_modules/</code></td><td><code>!!</code></td><td>Dẫn xuất</td><td>Dựng lại được hoàn toàn từ <code>package-lock.json</code> qua <code>npm ci</code> — không commit hay chép chéo hệ điều hành.</td></tr>
      <tr><td><code>tai-len/</code></td><td><code>!!</code></td><td>Trạng thái lúc chạy</td><td>Tệp sinh viên tải lên — xoá trên máy chủ là mất dữ liệu người dùng vĩnh viễn; đặt tại <code>may-chu/chung/tai-len/</code>.</td></tr>
    </tbody>
  </table>
</details>
<p>Hãy để ý <code>app/src/phien-ban.json</code> vẫn còn xuất hiện trong tạo tác vì trước đó nó bị commit nhầm vào git — bạn sẽ xử lý chính lỗi này ở Nhiệm vụ 4.</p>
<p><strong>Đạt khi:</strong> Bạn đã gắn nhãn đủ 6 mục <code>??</code>/<code>!!</code> và đối chiếu xong với bảng mẫu, <code>git archive</code> có <code>0</code> tệp <code>.env*</code> và <code>0</code> tệp <code>*.orig</code>, kết quả <code>tar -tzf</code> không còn <code>tests/</code> hay <code>docs/</code>, và mã băm mặc định khớp hệt mã băm khi bật <code>core.autocrlf=true</code>.</p>

<h4>Nhiệm vụ 2 — Dựng tạo tác tái lập được tới từng byte và khoá cây bẩn</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/deploy-vps/learn?lessonSlug=deploy-1-2-tao-tac-tai-lap-duoc">Bài 1.2</a> và <a href="/courses/deploy-vps/learn?lessonSlug=deploy-1-4-dat-ten-ban-phat-hanh">Bài 1.4</a> chỉ ra hai cái bẫy hay gặp nhất: <code>gzip</code> của Apple trên macOS đóng dấu giờ hiện tại vào byte 5–8 (<code>MTIME</code>) ngay cả khi đọc từ ống dẫn, còn <code>git describe --dirty</code> mù hoàn toàn với tệp chưa theo dõi.</p>
<p><strong>Việc phải làm (sửa <code>./lab1-work/scripts/dong-goi.sh</code>, chạy lệnh từ thư mục gốc workspace):</strong></p>
<ol>
  <li>Sửa <code>./lab1-work/scripts/dong-goi.sh</code> để từ chối mọi cây làm việc bẩn bằng <code>[ -n "$(git status --porcelain)" ]</code> (in các tệp bẩn ra <code>stderr</code> và thoát mã <code>1</code>).</li>
  <li>Thay <code>gzip</code> bằng <code>gzip -n</code> và ghi thêm tệp <code>.sha256</code> đi kèm (chạy được cả với <code>sha256sum</code> trên Linux lẫn <code>shasum -a 256</code> trên macOS).</li>
  <li>Thử nhánh lỗi bằng cách tạo tệp chưa theo dõi <code>nhap-tam.txt</code>: kiểm chứng <code>git describe --tags --always --dirty</code> bỏ sót nó trong khi <code>./lab1-work/scripts/dong-goi.sh</code> thoát <code>1</code>. Sau đó xoá các tệp chưa theo dõi, clone repo làm hai bản cách nhau 1,2 giây, chạy <code>./lab1-work/scripts/dong-goi.sh</code> trên cả hai rồi soi byte 5–8 bằng <code>xxd -p -s 4 -l 4</code>.</li>
</ol>
<pre><code class="language-bash"><span class="tok-comment"># 1. Kiểm thử từ chối cây bẩn khi có tệp chưa theo dõi</span>
touch ./lab1-work/labflow-api/nhap-tam.txt
git -C ./lab1-work/labflow-api describe --tags --always --dirty
bash ./lab1-work/scripts/dong-goi.sh ./lab1-work/labflow-api ./lab1-work/pkg-ban; echo "exit=$?"
rm -f ./lab1-work/labflow-api/nhap-tam.txt ./lab1-work/labflow-api/src/server.mjs.orig

<span class="tok-comment"># 2. Clone 2 bản cách nhau 1.2s rồi so mã sha256 và header gzip</span>
git clone -q ./lab1-work/labflow-api ./lab1-work/clone-1
sleep 1.2
git clone -q ./lab1-work/labflow-api ./lab1-work/clone-2
bash ./lab1-work/scripts/dong-goi.sh ./lab1-work/clone-1 ./lab1-work/out-a
sleep 1.2
bash ./lab1-work/scripts/dong-goi.sh ./lab1-work/clone-2 ./lab1-work/out-b
xxd -p -s 4 -l 4 ./lab1-work/out-a/labflow-*.tar.gz
xxd -p -s 4 -l 4 ./lab1-work/out-b/labflow-*.tar.gz</code></pre>
<p>Output mong đợi (chép từ <code>chay-nhiem-vu-1-2-3-6.sh</code> có tiêu đề mục; mã commit và chuỗi <code>sha256</code> trên máy bạn sẽ khác nếu khác lịch sử commit, nhưng mã thoát <code>1</code> khi cây bẩn, hai mã <code>sha256</code> trùng khít và byte 5–8 bằng <code>00000000</code> phải khớp):</p>
<div class="out">=== 2A. git describe --dirty BO SOT tep chua theo doi, git status --porcelain BAT DUOC ===
  git describe --tags --always --dirty: v1.0.0-2-gc64e0dc
  git status --porcelain:
    ?? nhap-tam.txt
  Chay giai/dong-goi.sh khi cay con tep chua theo doi:
    LOI: Cay lam viec con thay doi hoac tep chua theo doi. Dung dong goi.
    ?? nhap-tam.txt
  ma thoat khi cay ban: 1

=== 2B. Hai ban clone sach cach nhau 1.2 giay -&gt; dong goi bang giai/dong-goi.sh ===
  Lan 1 (clone-1):
    bd6afe726c26bc009eec03fdc6c6f073d5efc7b1e172add56805c769b92036bd  labflow-c64e0dc.tar.gz
  Lan 2 (clone-2):
    bd6afe726c26bc009eec03fdc6c6f073d5efc7b1e172add56805c769b92036bd  labflow-c64e0dc.tar.gz
  Header gzip byte 5-8 (MTIME) lan 1: 00000000
  Header gzip byte 5-8 (MTIME) lan 2: 00000000
  -&gt; GIONG HET TOI TUNG BYTE (tai lap duoc)</div>
<p><em>Lưu ý khác biệt Linux vs macOS khi buộc phải nén thư mục sinh ra như <code>dist/</code>:</em> Trên VPS Linux dùng GNU <code>tar</code>, bạn ghim siêu dữ liệu bằng <code>SOURCE_DATE_EPOCH=$(git log -1 --format=%ct)</code> cùng <code>--sort=name --mtime="@&#36;{SOURCE_DATE_EPOCH}" --owner=0 --group=0 --numeric-owner</code> rồi dẫn qua <code>gzip -n</code> (<code>bsdtar</code> trên macOS không hỗ trợ các cờ đó).</p>
<p><strong>Đạt khi:</strong> <code>./lab1-work/scripts/dong-goi.sh</code> thoát <code>1</code> mỗi khi tồn tại <code>nhap-tam.txt</code>, sinh ra hai mã <code>sha256</code> giống hệt trên hai bản clone, và <code>xxd -p -s 4 -l 4</code> trả <code>00000000</code>.</p>

<h4>Nhiệm vụ 3 — Bắt lỗi / sửa sự cố #1: <code>set -e</code> bị vô hiệu hoá, lệch lockfile và quên ghim Node</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/deploy-vps/learn?lessonSlug=deploy-1-3-tao-tac-phai-dung">Bài 1.3</a> cho thấy hai cái chết âm thầm ở bước dựng: tệp khoá (lockfile) không bao giờ ghim phiên bản Node runtime, và câu <code>npm ci || echo "canh bao"</code> vô hiệu hoá <code>set -e</code> làm script dựng tiếp trên cây hỏng rồi thoát <code>0</code>.</p>
<p><strong>Việc phải làm (sửa <code>./lab1-work/scripts/build-release.sh</code>, chạy lệnh từ thư mục gốc workspace):</strong></p>
<ol>
  <li>Đặt <code>set -euo pipefail</code> ngay đầu <code>./lab1-work/scripts/build-release.sh</code>.</li>
  <li>Thêm chốt kiểm phiên bản Node (từ chối nếu Node major &lt; 22, hoặc khác <code>REQ_NODE_MAJOR</code> khi truyền vào để kiểm thử).</li>
  <li>Xoá bỏ nhánh <code>|| echo "canh bao: npm ci hong, van di tiep"</code> để <code>npm ci --offline --no-audit --no-fund --ignore-scripts</code> dừng ngay với mã thoát <code>1</code> khi <code>package.json</code> lệch <code>package-lock.json</code>. Sau bước dựng <code>node scripts/build.mjs</code> (trên dự án thật ngoài sandbox bạn cũng có thể dùng <code>npm run build</code>), chạy <code>npm prune --omit=dev --offline --no-audit --no-fund</code> để tỉa sạch <code>labflow-devtool</code> khỏi bản phát hành cuối.</li>
  <li>Kiểm thử đủ 3 nhánh theo trọn bộ lệnh dưới đây: (a) ép sai Node (<code>REQ_NODE_MAJOR=20</code>) → thoát <code>1</code>; (b) clone sang <code>clone-lech</code>, sửa <code>package.json</code> trỏ <code>labflow-shared-2.0.0.tgz</code> mà không cập nhật <code>package-lock.json</code>, commit, đóng gói vào <code>out-lech/</code> rồi dựng → báo <code>EUSAGE</code> và thoát <code>1</code>; (c) lockfile khớp → dựng <code>dist/</code> và chỉ giữ lại <code>labflow-shared</code> trong <code>node_modules/</code>.</li>
</ol>
<pre><code class="language-bash"><span class="tok-comment"># Lấy mã commit sạch đã đóng gói ở Nhiệm vụ 2</span>
COMMIT=$(git -C ./lab1-work/labflow-api rev-parse --short HEAD)

<span class="tok-comment"># 3A. Thử chốt kiểm phiên bản Node (mong đợi: thoát 1)</span>
REQ_NODE_MAJOR=20 bash ./lab1-work/scripts/build-release.sh "./lab1-work/out-a/labflow-&#36;{COMMIT}.tar.gz" ./lab1-work/may-chu "$COMMIT" main ./lab1-work/.npm-cache
echo "exit=$?"

<span class="tok-comment"># 3B. Tạo bản clone có package.json lệch package-lock.json, đóng gói rồi dựng (mong đợi: EUSAGE + thoát 1)</span>
rm -rf ./lab1-work/clone-lech ./lab1-work/out-lech
git clone -q ./lab1-work/labflow-api ./lab1-work/clone-lech
node -e '
  const fs = require("node:fs");
  const p = process.argv[1];
  const pkg = JSON.parse(fs.readFileSync(p, "utf8"));
  pkg.dependencies["labflow-shared"] = "file:./vendor/labflow-shared-2.0.0.tgz";
  fs.writeFileSync(p, JSON.stringify(pkg, null, 2) + "&#92;n");
' ./lab1-work/clone-lech/package.json
git -C ./lab1-work/clone-lech config user.name "LabFlow Dev"
git -C ./lab1-work/clone-lech config user.email "dev@labflow.local"
git -C ./lab1-work/clone-lech commit -am "chore: lech lockfile"
COMMIT_LECH=$(git -C ./lab1-work/clone-lech rev-parse --short HEAD)
bash ./lab1-work/scripts/dong-goi.sh ./lab1-work/clone-lech ./lab1-work/out-lech
bash ./lab1-work/scripts/build-release.sh "./lab1-work/out-lech/labflow-&#36;{COMMIT_LECH}.tar.gz" ./lab1-work/may-chu "$COMMIT_LECH" main ./lab1-work/.npm-cache
echo "exit=$?"

<span class="tok-comment"># 3C. Dựng bản sạch khi lockfile khớp + kiểm tra sau khi tỉa devDependencies</span>
bash ./lab1-work/scripts/build-release.sh "./lab1-work/out-a/labflow-&#36;{COMMIT}.tar.gz" ./lab1-work/may-chu "$COMMIT" main ./lab1-work/.npm-cache
ls -1 ./lab1-work/may-chu/phat-hanh/*/node_modules</code></pre>
<p>Output mong đợi (chép từ <code>chay-nhiem-vu-1-2-3-6.sh</code> trên máy soạn macOS arm64, Node v26.8.1 — phiên bản Node, dấu giờ bản phát hành và thời gian cài ms sẽ theo máy bạn; cần khớp mã thoát <code>1</code>, lỗi <code>EUSAGE</code> và chỉ còn duy nhất <code>labflow-shared</code>):</p>
<div class="out">=== 3A. Chot kiem phien ban Node: ep sai REQ_NODE_MAJOR=20 ===
  Sai phien ban Node: v26.8.1 (yeu cau v20.x)
  ma thoat: 1

=== 3B. Lam lech package.json voi package-lock.json -&gt; giai/build-release.sh PHAI dung (exit 1) ===
  npm error code EUSAGE
  npm error &#96;npm ci&#96; can only install packages when your package.json and package-lock.json or npm-shrinkwrap.json are in sync. Please update your lock file with &#96;npm install&#96; before continuing.
  npm error Invalid: lock file's labflow-shared@1.0.0 does not satisfy labflow-shared@2.0.0
  ma thoat cua giai/build-release.sh khi lockfile lech: 1

=== 3C. Dung ban sach voi lockfile khop + tia devDependencies ===
  added 2 packages in 168ms
  Build dist/ xong.
  removed 1 package in 139ms
  Da dung ban sach: 20260929-011500-c64e0dc
  Cac goi con lai trong node_modules sau npm prune --omit=dev:
    labflow-shared</div>
<p><strong>Đạt khi:</strong> Sai phiên bản Node thoát <code>1</code>, lệch tệp khoá in <code>EUSAGE</code> và thoát <code>1</code> mà không ghi lại <code>package-lock.json</code>, và bản dựng sạch chỉ còn duy nhất <code>labflow-shared</code> trong <code>node_modules/</code> (không còn <code>labflow-devtool</code>).</p>

<h4>Nhiệm vụ 4 — Đặt tên bản phát hành theo UTC và đóng dấu <code>/version</code> ngoài Git</h4>
<p><strong>Vì sao làm bước này:</strong> <a href="/courses/deploy-vps/learn?lessonSlug=deploy-1-4-dat-ten-ban-phat-hanh">Bài 1.4</a> chứng minh nghịch lý con-gà-quả-trứng: tệp phiên bản bị commit vào git luôn gọi tên một commit cũ hơn (commit cha tại thời điểm nó được commit). Ngoài ra, đặt tên theo giờ địa phương làm lệch thứ tự sắp xếp khi laptop ở Việt Nam (UTC+7) còn VPS chạy giờ UTC.</p>
<p><strong>Việc phải làm (sửa <code>./lab1-work/scripts/build-release.sh</code>, chạy lệnh từ thư mục gốc workspace):</strong></p>
<ol>
  <li>Kiểm tra <code>./lab1-work/labflow-api</code>: so <code>git rev-parse --short HEAD</code> và <code>git log --oneline -n 3</code> với trường <code>commit</code> trong <code>src/phien-ban.json</code>. Xác nhận <code>commit</code> trong tệp khác <code>HEAD</code> và là một commit cũ hơn (trên repo mới tinh tạo từ <code>tao-du-an-mau.sh</code> nó trùng <code>HEAD~1</code>; nếu bạn làm tuần tự sau commit của Nhiệm vụ 1, nó lùi thêm một bậc thành <code>HEAD~2</code>).</li>
  <li>Gỡ <code>src/phien-ban.json</code> khỏi git (<code>git rm --cached src/phien-ban.json</code>), giữ nó trong <code>.gitignore</code> (vì đây là tệp dẫn xuất — loại 2!) rồi commit.</li>
  <li>Sửa <code>./lab1-work/scripts/build-release.sh</code> để đặt tên mọi bản phát hành theo giờ UTC: <code>&#36;(date -u +%Y%m%d-%H%M%S)-&#36;{COMMIT}</code>, và ghi <code>dist/phien-ban.json</code> <em>ngay lúc dựng</em> với đúng ba trường an toàn: <code>commit</code>, <code>built_at</code> (<code>date -u +%Y-%m-%dT%H:%M:%SZ</code>) và <code>branch</code> (tuyệt đối không nhét biến môi trường, bí mật hay danh sách gói).</li>
  <li>Dọn bản dựng thử còn lại từ Nhiệm vụ 3C, rồi chạy vòng lặp 3 bước bên dưới để tạo 3 commit nhỏ liên tiếp trên <code>src/server.mjs</code>, đóng gói và dựng cả 3 bản vào <code>./lab1-work/may-chu/phat-hanh/</code> có chèn <code>sleep 1</code> giữa các lần dựng (tránh hai bản trùng giây <code>HHMMSS</code> làm thứ tự rơi về so sánh hash commit ngẫu nhiên), sau đó xác nhận <code>ls -1 may-chu/phat-hanh | sort</code> liệt kê đúng từ cũ tới mới.</li>
</ol>
<pre><code class="language-bash"><span class="tok-comment"># 1. Chứng minh commit trong src/phien-ban.json khác HEAD và là một commit cũ hơn</span>
git -C ./lab1-work/labflow-api rev-parse --short HEAD
git -C ./lab1-work/labflow-api log --oneline -n 3
cat ./lab1-work/labflow-api/src/phien-ban.json

<span class="tok-comment"># 2. Gỡ src/phien-ban.json khỏi git để đóng dấu lúc dựng</span>
git -C ./lab1-work/labflow-api rm --cached src/phien-ban.json
rm -f ./lab1-work/labflow-api/src/phien-ban.json
git -C ./lab1-work/labflow-api commit -m "chore: stop tracking phien-ban.json"

<span class="tok-comment"># 3. Dựng 3 bản phát hành đặt tên UTC liên tiếp (sleep 1 tránh trùng giây HHMMSS)</span>
chmod -R u+w ./lab1-work/may-chu/phat-hanh 2&gt;/dev/null || true
rm -rf ./lab1-work/may-chu/phat-hanh/*
for step in 1 2 3; do
  printf '// deploy step %s&#92;n' "$step" &gt;&gt; ./lab1-work/labflow-api/src/server.mjs
  git -C ./lab1-work/labflow-api add src/server.mjs
  git -C ./lab1-work/labflow-api commit -q -m "feat: cap nhat labflow buoc $step"
  C_STEP=$(git -C ./lab1-work/labflow-api rev-parse --short HEAD)
  bash ./lab1-work/scripts/dong-goi.sh ./lab1-work/labflow-api ./lab1-work/pkgs
  bash ./lab1-work/scripts/build-release.sh "./lab1-work/pkgs/labflow-&#36;{C_STEP}.tar.gz" ./lab1-work/may-chu "$C_STEP" main ./lab1-work/.npm-cache
  sleep 1
done

<span class="tok-comment"># 4. Kiểm tra thứ tự thời gian và tệp phien-ban.json được đóng dấu trong từng bản</span>
ls -1 ./lab1-work/may-chu/phat-hanh | sort
head -n 1 ./lab1-work/may-chu/phat-hanh/*/dist/phien-ban.json</code></pre>
<p>Output mong đợi (chép từ <code>chay/deploy-lab-1/giai/chay-nhiem-vu-4-5.sh</code> chạy trên repo mới tinh nên <code>src/phien-ban.json</code> trùng <code>HEAD~1</code> — trên repo làm tuần tự sau Nhiệm vụ 1 của bạn nó sẽ trùng <code>HEAD~2</code>, vẫn ≠ <code>HEAD</code>; tương tự, phần ngày giờ <code>20260929-013100-…</code> dưới đây là giờ được script giải ép bằng <code>RELEASE_NAME</code> cho ổn định, còn trên máy bạn phần ngày giờ UTC trong tên bản sẽ theo đồng hồ thật của máy bạn):</p>
<div class="out">=== 4A. Loi con-ga-qua-trung: src/phien-ban.json bi commit trong git ===
  HEAD hien tai:                       b2977b0
  commit ghi trong src/phien-ban.json: 51e3e67
  cha cua HEAD (HEAD~1):               51e3e67
  -&gt; LECH: tep commit vao git LUON goi ten commit CHA

=== 4B. Go src/phien-ban.json khoi git, them .gitignore, dung 3 ban dat ten UTC ===
  ls -1 may-chu/phat-hanh (sap xep dung thu tu thoi gian):
    20260929-013100-a9a6971
    20260929-013200-07a5526
    20260929-013300-1b799a5</div>
<p><strong>Đạt khi:</strong> Trước khi gỡ, <code>commit</code> trong <code>src/phien-ban.json</code> ≠ <code>git rev-parse --short HEAD</code>; sau khi gỡ, <code>git ls-files src/phien-ban.json</code> trả rỗng; cả 3 bản dựng cách nhau ≥1 giây đều đúng định dạng UTC <code>YYYYMMDD-HHMMSS-&lt;commit&gt;</code>, sắp xếp đúng thứ tự từ cũ tới mới, và <code>dist/phien-ban.json</code> trong từng thư mục khớp đúng commit ở tên thư mục đó.</p>

<h4>Nhiệm vụ 5 — Bắt lỗi / sửa sự cố #2: cú lùi bản quên khởi động lại tiến trình</h4>
<p><strong>Vì sao làm bước này:</strong> Dời symlink chỉ đổi con trỏ trên đĩa, không đổi mã đang chạy trong RAM (<a href="/courses/deploy-vps/learn?lessonSlug=deploy-1-4-dat-ten-ban-phat-hanh">Bài 1.4</a>; cách đổi symlink nguyên tử từ <a href="/courses/deploy-vps/learn?lessonSlug=deploy-0-4-chua-giai-quyet">Bài 0.4</a>). Mọi lần deploy hoặc lùi bản phải khép lại bằng phép so đích symlink với <code>/version</code> đang sống.</p>
<p><strong>Việc phải làm (sửa <code>./lab1-work/scripts/kiem-tra-phien-ban.sh</code>, chạy lệnh từ thư mục gốc workspace):</strong></p>
<ol>
  <li>Khai báo hàm đa nền tảng <code>swap_symlink</code> bên dưới (tự rẽ nhánh <code>uname -s</code>: dùng <code>mv -hf</code> trên macOS Darwin và <code>mv -Tf</code> trên Linux/WSL GNU để tránh cả lỗi <code>mv -f</code> nhét <code>hien-tai.moi</code> vào thư mục cũ lẫn lỗi GNU <code>mv</code> không hiểu cờ <code>-h</code>), lấy tên Bản 2 (<code>$REL2</code>) và Bản 3 (<code>$REL3</code>) từ <code>may-chu/phat-hanh</code>, rồi trỏ <code>./lab1-work/may-chu/hien-tai</code> vào Bản 3.</li>
  <li>Khởi động server <code>PORT=19351 node ./lab1-work/may-chu/hien-tai/dist/server.mjs</code> và kiểm tra <code>GET http://127.0.0.1:19351/version</code> cùng <code>/api/rooms</code>.</li>
  <li>Hoàn thiện <code>./lab1-work/scripts/kiem-tra-phien-ban.sh</code>: rút <code>MONG</code> từ <code>basename "$(readlink -f "$VPS/hien-tai")"</code> (trường cuối sau dấu <code>-</code>), rút <code>THAT</code> từ <code>GET http://127.0.0.1:&#36;{PORT}/version</code> bọc trong hàm <code>async</code> tự gọi (chạy được trên mọi bản Node 22.0+ kể cả 22.0–22.6) có bắt lỗi kết nối để không chết im lặng dưới <code>set -e</code> khi server đang tắt, in <code>KHOP</code> (thoát <code>0</code>) nếu bằng nhau, hoặc in <code>LECH …</code> (thoát <code>1</code>) nếu lệch hay không gọi được.</li>
  <li>Diễn tập sự cố 2 giờ sáng: dời symlink <code>hien-tai</code> về Bản 2 (<code>$REL2</code>) nhưng <strong>quên</strong> khởi động lại Node, chạy <code>./lab1-work/scripts/kiem-tra-phien-ban.sh</code> (thấy <code>LECH</code> và thoát <code>1</code>), rồi khởi động lại Node từ <code>hien-tai</code> và chạy lại (thấy <code>KHOP</code> và thoát <code>0</code>). Cuối cùng tắt Node và chạy script thêm một lần để xác nhận nó vẫn in rõ <code>LECH</code> (thoát <code>1</code>) thay vì chết im lặng.</li>
</ol>
<pre><code class="language-bash"><span class="tok-comment"># Hàm đổi symlink nguyên tử đa nền tảng (macOS BSD: mv -hf; Linux/WSL GNU: mv -Tf)</span>
swap_symlink() {
  ln -sfn "$1" ./lab1-work/may-chu/hien-tai.moi
  if [ "$(uname -s)" = "Darwin" ]; then
    mv -hf ./lab1-work/may-chu/hien-tai.moi ./lab1-work/may-chu/hien-tai
  else
    mv -Tf ./lab1-work/may-chu/hien-tai.moi ./lab1-work/may-chu/hien-tai
  fi
}

<span class="tok-comment"># Lấy tên thư mục Bản 2 và Bản 3 đã dựng ở Nhiệm vụ 4</span>
REL2=$(ls -1 ./lab1-work/may-chu/phat-hanh | sort | sed -n 2p)
REL3=$(ls -1 ./lab1-work/may-chu/phat-hanh | sort | sed -n 3p)

<span class="tok-comment"># 1. Trỏ hien-tai vào Bản 3 và khởi động server trên cổng 19351</span>
swap_symlink "$PWD/lab1-work/may-chu/phat-hanh/$REL3"
PORT=19351 node ./lab1-work/may-chu/hien-tai/dist/server.mjs &amp;
SERVER_PID=$!
sleep 0.5

<span class="tok-comment"># 2. Kiểm tra Bản 3 đang chạy</span>
bash ./lab1-work/scripts/kiem-tra-phien-ban.sh ./lab1-work/may-chu 19351

<span class="tok-comment"># 3. Dời symlink về Bản 2 nhưng QUÊN khởi động lại -&gt; phải bắt LECH (thoát 1)</span>
swap_symlink "$PWD/lab1-work/may-chu/phat-hanh/$REL2"
bash ./lab1-work/scripts/kiem-tra-phien-ban.sh ./lab1-work/may-chu 19351; echo "exit=$?"

<span class="tok-comment"># 4. Khởi động lại server từ hien-tai -&gt; phải báo KHOP (thoát 0)</span>
kill "$SERVER_PID" &amp;&amp; wait "$SERVER_PID" 2&gt;/dev/null || true
PORT=19351 node ./lab1-work/may-chu/hien-tai/dist/server.mjs &amp;
SERVER_PID=$!
sleep 0.5
bash ./lab1-work/scripts/kiem-tra-phien-ban.sh ./lab1-work/may-chu 19351; echo "exit=$?"

<span class="tok-comment"># 5. Tắt server và kiểm chứng script vẫn in LECH rõ ràng (thoát 1)</span>
kill "$SERVER_PID" &amp;&amp; wait "$SERVER_PID" 2&gt;/dev/null || true
bash ./lab1-work/scripts/kiem-tra-phien-ban.sh ./lab1-work/may-chu 19351; echo "exit=$?"</code></pre>
<p>Output mong đợi (chép từ <code>chay-nhiem-vu-4-5.sh</code> có tiêu đề mục; cột <code>built_at</code> và mã commit trên máy bạn sẽ khác, nhưng chuỗi <code>KHOP</code> → <code>LECH</code> thoát <code>1</code> → <code>KHOP</code> thoát <code>0</code> → server tắt vẫn in <code>LECH</code> thoát <code>1</code> phải trùng khớp):</p>
<div class="out">=== 5A. Khoi dong server o ban 3, hoi /version va kiem tra ===
  GET http://127.0.0.1:19351/version:
    {"commit":"1b799a5","built_at":"2026-12-06T15:13:37Z","branch":"main"}
  GET http://127.0.0.1:19351/api/rooms:
    {"schema":"v1","rooms":["AL-201","DE-305","IOT-Lab-1"]}
  mong doi: 1b799a5   dang chay: 1b799a5
  KHOP

=== 5B. Cu lui ban QUEN khoi dong lai (chi doi symlink ve ban 2) ===
  symlink hien-tai da tro ve: 20260929-013200-07a5526
  mong doi: 07a5526   dang chay: 1b799a5
  LECH — da trao symlink nhung tien trinh CHUA khoi dong lai
  ma thoat cua kiem-tra-phien-ban.sh: 1

=== 5C. Khoi dong lai server tu hien-tai -&gt; kiem tra lai ===
  mong doi: 07a5526   dang chay: 07a5526
  KHOP
  ma thoat sau khoi dong lai: 0

=== 5D. Tat server -&gt; kiem-tra-phien-ban.sh van in LECH ro rang (khong chet im lang) ===
  mong doi: 07a5526   dang chay: KHONG-KET-NOI
  LECH — khong goi duoc /version tren cong 19351 (server chua chay hoac loi)
  ma thoat khi server tat: 1</div>
<p><strong>Đạt khi:</strong> <code>./lab1-work/scripts/kiem-tra-phien-ban.sh</code> thoát <code>1</code> kèm dòng <code>LECH</code> khi chỉ đổi symlink, thoát <code>0</code> kèm dòng <code>KHOP</code> sau khi khởi động lại Node, thoát <code>1</code> kèm dòng <code>LECH</code> rõ ràng khi server tắt, và không còn tiến trình Node chạy ngầm nào giữ cổng <code>19351</code>.</p>

<h4>Nhiệm vụ 6 — Nối liên kết cứng bằng <code>-rlpc</code>, khoá chỉ-đọc, thử <code>cp</code> vs <code>mv</code> và dọn bản cũ an toàn</h4>
<p><strong>Vì sao làm bước này:</strong> Giữ các bản cũ giúp lùi bản trong vài mili-giây, nhưng chép đầy đủ sẽ làm đầy đĩa VPS nhỏ (<a href="/courses/deploy-vps/learn?lessonSlug=deploy-1-5-giu-ban-cu-khong-day-dia">Bài 1.5</a>). Tuy nhiên, <code>rsync -a --link-dest</code> không nối được <code>node_modules/</code> vừa cài mới vì <code>-a</code> bao gồm <code>-t</code> (giữ <code>mtime</code>); <code>cp</code> ghi tại chỗ làm bẩn mọi bản dùng chung inode nếu thư mục bản phát hành không khoá chỉ-đọc; còn script dọn ngây thơ sẽ xoá mất đúng bản đang chạy sau khi lùi bản.</p>
<p><strong>Việc phải làm (sửa <code>./lab1-work/scripts/build-release.sh</code> và <code>./lab1-work/scripts/don-ban-cu.sh</code>, chạy lệnh từ thư mục gốc workspace):</strong></p>
<ol>
  <li>Sửa <code>./lab1-work/scripts/build-release.sh</code>: chuẩn hoá <code>VPS</code> sang đường dẫn tuyệt đối (<code>mkdir -p "$VPS"; VPS="$(cd "$VPS" &amp;&amp; pwd)"</code> — bắt buộc vì <code>rsync --link-dest</code> tính đường dẫn tương đối theo thư mục đích chứ không phải <code>$PWD</code>!); trước khi đồng bộ, bỏ quyền ghi trên các tệp trong thư mục tạm (<code>find "$STAGING" -type f -exec chmod a-w {} +</code>) để quyền khớp <code>0444</code> với bản trước khi nối cứng; đồng bộ vào <code>may-chu/phat-hanh/$TEN_BAN</code> bằng <code>rsync -rlpc --link-dest="$VPS/phat-hanh/$BAN_TRUOC"</code> (bỏ <code>-t</code>, so nội dung bằng mã băm); rồi khoá chỉ-đọc toàn bộ thư mục bản phát hành vừa dựng bằng <code>chmod -R a-w "$DEST"</code>.</li>
  <li>Chạy vòng lặp dựng 4 bản phát hành liên tiếp dưới đây vào hai thư mục VPS giả lập riêng biệt — <code>./lab1-work/vps-flag-rlpc</code> (qua <code>build-release.sh</code> đã sửa) và <code>./lab1-work/vps-flag-a</code> (dùng <code>rsync -a --link-dest</code> thủ công). Hãy chú ý lý do vòng lặp phải chạy <code>sleep 1; touch .../payload.bin</code> cho nhánh <code>-a</code>: vì gói <code>.tgz</code> nội bộ của lab giải nén trong vài mili-giây và giữ nguyên dấu giờ trong gói, trong khi ngoài đời mỗi lần deploy/build đều tạo <code>mtime</code> mới theo thời điểm chạy; ép <code>mtime</code> nhích 1 giây mô phỏng trung thực hành vi deploy thật. Sau đó so <code>du -sh</code> và số liên kết / inode bằng <code>stat</code>.</li>
  <li>Chạy phép thử "lưỡi dao sắc" trên các tệp thử có quyền ghi (<code>hl-test/</code>) để thấy vì sao phải khoá chỉ-đọc: ghi đè một cặp nối cứng bằng <code>cp</code> (bản cũ bị đổi nội dung theo, cùng inode!) và ghi đè cặp kia bằng <code>mv</code> (bản cũ còn nguyên, tách inode mới!). Tiếp đó kiểm chứng <strong>kỷ luật chỉ-đọc</strong> ngay trên bản phát hành thật: thử ghi thêm vào Bản 1 (<code>&gt;&gt; .../dist/server.mjs</code>) và thấy hệ điều hành chặn lại với <code>Permission denied</code>.</li>
  <li>Sửa <code>./lab1-work/scripts/don-ban-cu.sh</code>: luôn đọc <code>DANG_DUNG=$(basename "$(readlink -f "$VPS/hien-tai")")</code> trước, giữ mức sàn tối thiểu <code>GIU_TOI_THIEU=2</code>, bỏ qua <code>$DANG_DUNG</code>, chỉ mở lại quyền ghi trên thư mục (<code>find "&#36;{GOC:?}/$ban" -type d -exec chmod u+w {} +</code>) ngay trước <code>rm -rf "&#36;{GOC:?}/$ban"</code> (giúp xoá được bản chỉ-đọc mà không làm mất quyền chỉ-đọc trên inode tệp nối cứng đang dùng chung!), và dùng <code>awk</code> thay cho <code>head -n -N</code> của riêng GNU. Dùng <code>ln -sfn</code> trỏ <code>hien-tai</code> về bản cũ thứ hai, chạy <code>GIU=2 bash ./lab1-work/scripts/don-ban-cu.sh ./lab1-work/vps-flag-rlpc</code> và xác nhận bản đang chạy vẫn nguyên vẹn!</li>
</ol>
<pre><code class="language-bash"><span class="tok-comment"># 6A. Dựng 4 bản liên tiếp vào vps-flag-rlpc (build-release.sh đã sửa) vs vps-flag-a (rsync -a)</span>
chmod -R u+w ./lab1-work/vps-flag-a ./lab1-work/vps-flag-rlpc 2&gt;/dev/null || true
rm -rf ./lab1-work/vps-flag-a ./lab1-work/vps-flag-rlpc ./lab1-work/pkg-hl
mkdir -p ./lab1-work/vps-flag-a/phat-hanh ./lab1-work/vps-flag-rlpc/phat-hanh

for idx in 1 2 3 4; do
  printf '// release %s&#92;n' "$idx" &gt;&gt; ./lab1-work/labflow-api/src/server.mjs
  git -C ./lab1-work/labflow-api add src/server.mjs
  git -C ./lab1-work/labflow-api commit -q -m "feat: ban phat hanh $idx"
  C_IDX=$(git -C ./lab1-work/labflow-api rev-parse --short HEAD)
  REL_NAME="$(date -u +%Y%m%d-%H%M%S)-&#36;{C_IDX}"
  bash ./lab1-work/scripts/dong-goi.sh ./lab1-work/labflow-api ./lab1-work/pkg-hl &gt;/dev/null

  <span class="tok-comment"># Cách 1: build-release.sh đã sửa (rsync -rlpc --link-dest + chmod -R a-w)</span>
  RELEASE_NAME="$REL_NAME" bash ./lab1-work/scripts/build-release.sh "./lab1-work/pkg-hl/labflow-&#36;{C_IDX}.tar.gz" ./lab1-work/vps-flag-rlpc "$C_IDX" main ./lab1-work/.npm-cache &gt;/dev/null

  <span class="tok-comment"># Cách 2: rsync -a --link-dest ngây thơ (sleep 1 + touch mô phỏng mtime mới như deploy thật)</span>
  STG="./lab1-work/stg-a-$idx"
  rm -rf "$STG" &amp;&amp; mkdir -p "$STG"
  tar -xzf "./lab1-work/pkg-hl/labflow-&#36;{C_IDX}.tar.gz" -C "$STG" --strip-components=1
  (cd "$STG" &amp;&amp; npm_config_cache="$PWD/../.npm-cache" npm ci --offline --omit=dev --no-audit --no-fund --ignore-scripts &gt;/dev/null 2&gt;&amp;1)
  sleep 1
  touch "$STG/node_modules/labflow-shared/payload.bin"
  PREV_A="$(ls -1 ./lab1-work/vps-flag-a/phat-hanh | sort | tail -n 1 || true)"
  mkdir -p "./lab1-work/vps-flag-a/phat-hanh/$REL_NAME"
  if [ -n "$PREV_A" ]; then
    rsync -a --link-dest="$PWD/lab1-work/vps-flag-a/phat-hanh/$PREV_A" "$STG/" "./lab1-work/vps-flag-a/phat-hanh/$REL_NAME/"
  else
    rsync -a "$STG/" "./lab1-work/vps-flag-a/phat-hanh/$REL_NAME/"
  fi
  rm -rf "$STG"
done

<span class="tok-comment"># So dung lượng đĩa và số liên kết / inode (tự thích ứng cả Linux GNU lẫn macOS BSD)</span>
du -sh ./lab1-work/vps-flag-a/phat-hanh ./lab1-work/vps-flag-rlpc/phat-hanh
stat_fmt() { stat -c "%h lien ket  inode %i  %n" "$@" 2&gt;/dev/null || stat -f "%l lien ket  inode %i  %N" "$@"; }
stat_fmt ./lab1-work/vps-flag-rlpc/phat-hanh/*/node_modules/labflow-shared/payload.bin

<span class="tok-comment"># 6B. Phép thử lưỡi dao sắc: cp ghi tại chỗ (làm bẩn bản cũ) vs mv đổi mục thư mục (inode mới)</span>
rm -rf ./lab1-work/hl-test &amp;&amp; mkdir -p ./lab1-work/hl-test
printf 'GOC&#92;n' &gt; ./lab1-work/hl-test/ban-cu.txt
ln ./lab1-work/hl-test/ban-cu.txt ./lab1-work/hl-test/ban-moi.txt
printf 'SUA-BANG-CP&#92;n' &gt; ./lab1-work/hl-test/nguon-cp.txt
cp ./lab1-work/hl-test/nguon-cp.txt ./lab1-work/hl-test/ban-moi.txt
cat ./lab1-work/hl-test/ban-cu.txt &amp;&amp; stat_fmt ./lab1-work/hl-test/ban-cu.txt

printf 'GOC-2&#92;n' &gt; ./lab1-work/hl-test/ban-cu-2.txt
ln ./lab1-work/hl-test/ban-cu-2.txt ./lab1-work/hl-test/ban-moi-2.txt
printf 'SUA-BANG-MV&#92;n' &gt; ./lab1-work/hl-test/nguon-mv.txt
mv ./lab1-work/hl-test/nguon-mv.txt ./lab1-work/hl-test/ban-moi-2.txt
cat ./lab1-work/hl-test/ban-cu-2.txt ./lab1-work/hl-test/ban-moi-2.txt
stat_fmt ./lab1-work/hl-test/ban-cu-2.txt ./lab1-work/hl-test/ban-moi-2.txt

<span class="tok-comment"># 6C. Kiểm chứng kỷ luật chỉ-đọc: thử ghi vào Bản 1 phải báo Permission denied</span>
BAN1=$(ls -1 ./lab1-work/vps-flag-rlpc/phat-hanh | sort | sed -n 1p)
(printf '// hotfix&#92;n' &gt;&gt; "./lab1-work/vps-flag-rlpc/phat-hanh/$BAN1/dist/server.mjs"); echo "exit=$?"

<span class="tok-comment"># 6D. Trỏ hien-tai về bản cũ thứ hai rồi chạy bộ dọn an toàn (GIU=2)</span>
BAN2=$(ls -1 ./lab1-work/vps-flag-rlpc/phat-hanh | sort | sed -n 2p)
ln -sfn "$PWD/lab1-work/vps-flag-rlpc/phat-hanh/$BAN2" ./lab1-work/vps-flag-rlpc/hien-tai
GIU=2 bash ./lab1-work/scripts/don-ban-cu.sh ./lab1-work/vps-flag-rlpc
readlink -f ./lab1-work/vps-flag-rlpc/hien-tai
ls -1 ./lab1-work/vps-flag-rlpc/phat-hanh | sort</code></pre>
<p>Output mong đợi (chép từ <code>chay-nhiem-vu-1-2-3-6.sh</code> trên máy soạn macOS arm64 — script giải rút gọn nhãn bản đầu và bản cuối thành <code>ban 1</code> / <code>ban 4</code>; số inode, dấu giờ và đuôi commit trên máy bạn sẽ khác, nhưng tỷ lệ <code>~8.2M</code> so với <code>~2.1M</code>, 4 liên kết chung 1 inode, <code>cp</code> làm bẩn vs <code>mv</code> giữ nguyên, <code>Permission denied</code> thoát <code>1</code>, và việc bỏ qua bản đang chạy phải khớp):</p>
<div class="out">=== 6A. So sanh 4 ban phat hanh: rsync -a --link-dest vs rsync -rlpc --link-dest ===
  rsync -a --link-dest (giu mtime -&gt; KHONG noi duoc):    8.2M
    1 lien ket  inode 214316754  ban 1
    1 lien ket  inode 214318386  ban 4
  rsync -rlpc --link-dest (bo -t, so ma bam -&gt; NOI HET): 2.1M
    4 lien ket  inode 214316682  ban 1
    4 lien ket  inode 214316682  ban 4

=== 6B. Luoi dao sac cua lien ket cung: cp (ghi tai cho) vs mv (thay muc thu muc) ===
  ban dau:  2 lien ket  inode 214318419 | ban-cu=GOC
  sau cp:   ban-cu=SUA-BANG-CP (BI BAN THEO! cung inode: 2 lien ket  inode 214318419)
  sau mv:   ban-cu-2=GOC-2 | ban-moi-2=SUA-BANG-MV
    ban-cu-2:  1 lien ket  inode 214318427
    ban-moi-2: 1 lien ket  inode 214318430

=== 6C. Ky luat chi-doc (chmod -R a-w): thu ghi vao ban phat hanh cu ===
  thu ghi vao 20260929-012100-c65515a/dist/server.mjs: Permission denied
  ma thoat khi thu ghi ban chi-doc: 1

=== 6D. Don ban cu an toan sau khi lui ve ban cu thu 2 (GIU=2) ===
  hien-tai -&gt; 20260929-012200-cd0edeb
  truoc khi don: 4 ban, tong 2.1M
  da xoa 20260929-012100-c65515a
  bo qua 20260929-012200-cd0edeb — dang duoc dung
  sau khi don:   3 ban, tong 2.1M
  kiem tra dich symlink hien-tai con song khong:
    OK — dich 20260929-012200-cd0edeb van nguyen ven
  Cac ban con lai:
    20260929-012200-cd0edeb
    20260929-012300-b465403
    20260929-012400-99f822f</div>
<p>Chú ý chi tiết đắt giá ở mục <code>6D</code>: sau khi xoá Bản 1, tổng dung lượng vẫn là <code>2.1M</code> vì 3 bản còn lại vẫn còn giữ liên kết cứng tới cùng inode của <code>payload.bin</code>! Các khối đĩa chỉ thật sự được giải phóng khi cái tên <em>cuối cùng</em> bị xoá — đó là lý do VPS đĩa nhỏ cần dọn theo dung lượng trống (Chương 8, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-4-day-dia">Bài 8.4</a>) chứ không chỉ đếm số bản.</p>
<p><strong>Đạt khi:</strong> 4 bản dùng <code>-rlpc</code> chia sẻ chung 1 inode (<code>4 lien ket</code>) và tốn quanh <code>2.1M</code> (so với <code>~8.2M</code> khi dùng <code>-a</code>), phép thử <code>cp</code> vs <code>mv</code> chứng minh rõ ghi tại chỗ so với tạo inode mới, thử ghi vào Bản 1 báo <code>Permission denied</code> (thoát <code>1</code>), và <code>./lab1-work/scripts/don-ban-cu.sh</code> xoá sạch Bản 1 trong khi in <code>bo qua ... — dang duoc dung</code> và giữ nguyên vẹn <code>hien-tai/dist/phien-ban.json</code>.</p>

<h3>⚠️ Lỗi hay gặp</h3>
<ul>
  <li><strong>Triệu chứng:</strong> Chạy <code>mv -f hien-tai.moi hien-tai</code> trơn làm <code>hien-tai</code> vẫn trỏ bản cũ và nhét một tệp <code>hien-tai.moi</code> lạc vào bên trong thư mục bản cũ — còn nếu chép nguyên <code>mv -hf</code> của macOS sang Linux/WSL thì GNU <code>mv</code> báo lỗi không hiểu cờ <code>-h</code>. <strong>Nguyên nhân:</strong> Khi đích là symlink trỏ vào thư mục, <code>mv -f</code> trơn di chuyển nguồn <em>vào trong</em> thư mục đích; trong khi GNU <code>mv</code> dùng <code>-T</code> còn macOS BSD <code>mv</code> dùng <code>-h</code>. <strong>Cách sửa:</strong> Luôn bọc thao tác đổi symlink trong hàm rẽ nhánh <code>uname -s</code> (<code>swap_symlink</code> ở Nhiệm vụ 5) để tự chọn <code>mv -hf</code> trên Darwin và <code>mv -Tf</code> trên Linux/WSL.</li>
  <li><strong>Triệu chứng:</strong> Mã <code>sha256</code> đổi mỗi lần chạy <code>dong-goi.sh</code> trên macOS dù đã dẫn ống <code>git archive | gzip</code>. <strong>Nguyên nhân:</strong> <code>gzip</code> của Apple ghi giờ hiện tại vào byte 5–8 (<code>MTIME</code>) kể cả khi đọc từ ống dẫn. <strong>Cách sửa:</strong> Luôn truyền <code>gzip -n</code> (hoặc dùng <code>git archive --format=tar.gz</code>).</li>
  <li><strong>Triệu chứng:</strong> <code>don-ban-cu.sh</code> báo <code>head: illegal line count -- -2</code> trên macOS rồi không xoá gì. <strong>Nguyên nhân:</strong> Số âm trong <code>head -n -N</code> là phần mở rộng riêng của GNU. <strong>Cách sửa:</strong> Dùng <code>awk</code> (như trong lời giải) để chạy đồng nhất cả macOS lẫn Linux.</li>
  <li><strong>Triệu chứng:</strong> Chép <code>node_modules/</code> từ laptop Mac lên VPS Ubuntu khiến các gói có mã máy như <code>esbuild</code>, <code>bcrypt</code> hay engine Prisma sập ngay lúc chạy. <strong>Nguyên nhân:</strong> Tệp khoá ghim phiên bản, KHÔNG ghim nhị phân theo hệ điều hành/CPU/thư viện C. <strong>Cách sửa:</strong> Luôn chạy <code>npm ci</code> trên đúng nền tảng đích hoặc bên trong ảnh Docker dựng cho nền tảng đó (học kỹ ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-13-2-registry-build-o-may-khac">Chương 13</a>).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thêm <code>|| echo "canh bao"</code> vào sau một lệnh dưới <code>set -e</code> sẽ âm thầm TẮT <code>set -e</code>.</strong> Trong Bash, mọi lệnh đứng vế trái của <code>||</code> hoặc <code>&amp;&amp;</code> đều được miễn trừ khỏi <code>errexit</code>. Script viết <code>npm ci || echo "canh bao"</code> sẽ in cảnh báo, chạy tiếp bước dựng trên cây cài dở rồi thoát <code>0</code> khiến CI tưởng xanh. Muốn vừa có thông báo riêng VỪA dừng hẳn thì viết <code>npm ci || { echo "npm ci hong" &gt;&amp;2; exit 1; }</code> — hoặc cứ để <code>set -euo pipefail</code> dừng thẳng (xem kỹ ở Chương 7, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-7-1-co-shell">Bài 7.1</a>).</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — sửa nóng tệp bên trong bản phát hành nối liên kết cứng bằng <code>cp</code> hoặc <code>&gt;&gt;</code> sẽ viết lại quá khứ.</strong> Các liên kết cứng dùng chung một inode. Một cú "vá nhanh" bằng <code>cp</code> lên tệp trong <code>may-chu/hien-tai/</code> sẽ sửa đúng các khối dữ liệu mà mọi bản cũ hơn đang trỏ vào, làm hỏng luôn đích lùi bản của bạn. Luật bất di bất dịch: mọi thư mục trong <code>phat-hanh/</code> là <strong>chỉ-đọc</strong> ngay sau khi tạo; mọi thứ cần ghi sống hẳn ngoài <code>chung/</code> (Chương 4, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-1-cau-hinh-song-ngoai-tao-tac">Bài 4.1</a>).</p></div>

<h3>💡 Gợi ý</h3>
<p>Hãy tự làm trước. Chỉ mở từng tầng gợi ý một khi thật sự bị kẹt.</p>
<details><summary>Gợi ý 1 — Hướng nghĩ cho Nhiệm vụ 1–3 (cây bẩn, header gzip và set -e)</summary>
  <ul>
    <li>Ở Nhiệm vụ 1, hãy phân biệt tệp cấu hình Git nào quyết định thứ bị bỏ qua trong cây làm việc, còn tệp nào quyết định thứ <code>git archive</code> xuất ra và cách chuẩn hoá ký tự xuống dòng giữa các hệ điều hành.</li>
    <li>Ở Nhiệm vụ 2, hãy so byte 5–8 của hai gói <code>.tar.gz</code> bằng <code>xxd -p -s 4 -l 4</code> để tìm xem trường nào trong header đang đổi giữa hai lần chạy (tra <code>man gzip</code> tìm cờ không ghi dấu giờ). Để bắt cây bẩn, hãy so kết quả <code>git describe --dirty</code> với <code>git status --porcelain</code> khi trong thư mục có tệp chưa theo dõi.</li>
    <li>Ở Nhiệm vụ 3, hãy xem lệnh nào đang đứng vế trái của <code>||</code> trong <code>build-release.sh</code> và nhớ lại quy tắc <code>set -e</code> của Bash đối với danh sách <code>||</code>. Để ghim Node, hãy nhìn định dạng chuỗi trả về từ <code>node --version</code> (<code>vMAJOR.MINOR.PATCH</code>) và nghĩ cách tách lấy mỗi số major nguyên trước khi gọi <code>npm ci</code>.</li>
  </ul>
</details>
<details><summary>Gợi ý 2 — Hướng nghĩ cho Nhiệm vụ 4–6 (đóng dấu, kiểm /version, liên kết cứng và dọn bản chỉ-đọc)</summary>
  <ul>
    <li>Ở Nhiệm vụ 4, hãy xác định <em>thời điểm</em> ghi <code>dist/phien-ban.json</code> (bên trong thư mục tạm <em>sau khi</em> giải nén tạo tác và chạy <code>build.mjs</code>, dùng giờ UTC ISO-8601) và bảo đảm tệp không còn bị Git theo dõi.</li>
    <li>Ở Nhiệm vụ 5, tách lấy tên thư mục đích thật từ <code>readlink -f "$VPS/hien-tai"</code> theo dấu <code>-</code> để lấy mã commit ở cuối, rồi gọi <code>http://127.0.0.1:19351/version</code> bằng <code>fetch</code> có sẵn của Node bọc trong hàm <code>async</code> tự gọi có <code>try/catch</code> để chạy được cả trên Node 22.0–22.6 và vẫn in <code>LECH</code> khi server đang tắt.</li>
    <li>Ở Nhiệm vụ 6, hãy bung cờ <code>rsync -a</code> ra thành các cờ thành phần (<code>-rlptgoD</code>) để thấy cờ nào làm hỏng nối cứng khi <code>npm ci</code> tạo mốc giờ mới, và cờ nào so bằng nội dung. Nhớ rằng bỏ quyền ghi trên tệp trong thư mục tạm trước <code>rsync -rlpc</code> giúp khớp quyền với bản chỉ-đọc trước đó, còn mở lại <code>u+w</code> chỉ riêng cho thư mục (<code>-type d</code>) giúp <code>rm -rf</code> xoá được bản cũ mà không làm mất quyền chỉ-đọc của các tệp nối cứng dùng chung.</li>
  </ul>
</details>
<details><summary>Gợi ý 3 — Khung gần lời giải (tách phiên bản Node, gzip -n, và dọn bản chỉ-đọc đa nền tảng)</summary>
  <p>Tắt MTIME của gzip (Nhiệm vụ 2) và tách số major của Node trước khi chạy <code>npm ci</code> nghiêm ngặt không có <code>|| echo</code> (Nhiệm vụ 3):</p>
  <pre><code class="language-bash"><span class="tok-comment"># Nhiệm vụ 2: bỏ MTIME của gzip để cùng luồng tar luôn cho cùng sha256</span>
git archive --format=tar --prefix=app/ HEAD | gzip -n &gt; "$TEN"

<span class="tok-comment"># Nhiệm vụ 3: rút số nguyên major của Node từ "v26.8.1" -&gt; "26"</span>
NODE_VER="$(node --version)"
NODE_MAJOR="&#36;{NODE_VER#v}"
NODE_MAJOR="&#36;{NODE_MAJOR%%.*}"</code></pre>
  <p>Lọc danh sách ứng viên cần dọn (bỏ lại <code>$GIU</code> bản mới nhất) mà không cần cờ GNU <code>head -n -N</code>, xoá an toàn cả thư mục chỉ-đọc:</p>
  <pre><code class="language-bash">DANG_DUNG="$(basename "$(readlink -f "$VPS/hien-tai")")"
ls -1 "$GOC" | sort | awk -v keep="$GIU" '{a[NR]=$0} END {for (i=1; i&lt;=NR-keep; i++) print a[i]}' | while IFS= read -r ban; do
  [ "$ban" = "$DANG_DUNG" ] &amp;&amp; { echo "bo qua $ban — dang duoc dung" &gt;&amp;2; continue; }
  find "&#36;{GOC:?}/$ban" -type d -exec chmod u+w {} +
  rm -rf "&#36;{GOC:?}/$ban"
done</code></pre>
</details>

<h3>📊 Rubric chấm (10 điểm)</h3>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Điểm</th><th>Cách tự kiểm</th></tr>
  </thead>
  <tbody>
    <tr><td>Nhiệm vụ 1: Kiểm kê cây làm việc, <code>.gitignore</code> &amp; <code>.gitattributes</code></td><td>1.5</td><td><code>git archive</code> có 0 <code>.env*</code>, 0 <code>*.orig</code>, bỏ <code>tests/</code> và <code>docs/</code>; mã băm mặc định và <code>core.autocrlf=true</code> trùng nhau.</td></tr>
    <tr><td>Nhiệm vụ 2: Đóng gói tái lập tới từng byte &amp; khoá cây bẩn</td><td>2</td><td><code>dong-goi.sh</code> thoát <code>1</code> khi có tệp chưa theo dõi; 2 bản clone cách 1,2s ra cùng <code>sha256</code> và MTIME <code>00000000</code>.</td></tr>
    <tr><td>Nhiệm vụ 3: Bước dựng nghiêm ngặt (<code>set -euo pipefail</code>, chốt Node, <code>npm ci</code>, tỉa dev)</td><td>1.5</td><td>Sai Node thoát <code>1</code>; lệch lockfile thoát <code>1</code> (<code>EUSAGE</code>); dựng sạch tỉa mất <code>labflow-devtool</code>.</td></tr>
    <tr><td>Nhiệm vụ 4: Đặt tên UTC &amp; đóng dấu phiên bản lúc dựng</td><td>1.5</td><td>Gỡ <code>src/phien-ban.json</code> khỏi git; tên bản sắp đúng thứ tự thời gian; <code>dist/phien-ban.json</code> khớp tên thư mục.</td></tr>
    <tr><td>Nhiệm vụ 5: Chốt kiểm <code>/version</code> bắt cú lùi bản quên restart</td><td>1.5</td><td><code>kiem-tra-phien-ban.sh</code> báo <code>LECH</code> (thoát <code>1</code>) trước khi restart và <code>KHOP</code> (thoát <code>0</code>) sau khi restart trên cổng <code>19351</code>.</td></tr>
    <tr><td>Nhiệm vụ 6: Liên kết cứng (<code>-rlpc</code>), khoá chỉ-đọc, thử <code>cp</code> vs <code>mv</code>, dọn bản cũ an toàn</td><td>2</td><td>4 bản chung 1 inode (~2,1M so với ~8,2M); chứng minh <code>cp</code> vs <code>mv</code> đúng; thử ghi Bản 1 báo <code>Permission denied</code>; <code>don-ban-cu.sh</code> chừa đích <code>hien-tai</code>.</td></tr>
    <tr><td><strong>Tổng</strong></td><td><strong>10</strong></td><td>Chạy <code>chay/deploy-lab-1/giai/chay-nhiem-vu-1-2-3-6.sh</code> và <code>chay-nhiem-vu-4-5.sh</code> để đối chiếu trọn bộ kết quả.</td></tr>
  </tbody>
</table>

<h3>✅ Lời giải tham khảo</h3>
<details><summary>Chỉ mở sau khi làm xong</summary>
  <p>Các tệp lời giải chạy thật nằm trọn trong <code>chay/deploy-lab-1/giai/</code>. Hãy đọc kỹ <strong>vì sao</strong> mỗi dòng tồn tại thay vì chỉ chép lại.</p>

  <h4>1. <code>giai/dong-goi.sh</code> (Nhiệm vụ 1 &amp; 2)</h4>
  <pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail

REPO="&#36;{1:?Thieu duong dan repo}"
OUT_DIR="&#36;{2:?Thieu thu muc xuat}"
mkdir -p "$OUT_DIR"
OUT_DIR="$(cd "$OUT_DIR" &amp;&amp; pwd)"

cd "$REPO"

<span class="tok-comment"># Từ chối cả tệp đã sửa lẫn tệp chưa theo dõi</span>
if [ -n "$(git status --porcelain)" ]; then
  echo "LOI: Cay lam viec con thay doi hoac tep chua theo doi. Dung dong goi." &gt;&amp;2
  git status --porcelain &gt;&amp;2
  exit 1
fi

COMMIT=$(git rev-parse --short HEAD)
TEN="$OUT_DIR/labflow-&#36;{COMMIT}.tar.gz"

<span class="tok-comment"># gzip -n ghi 00000000 vào MTIME (byte 5-8) trên cả Apple gzip lẫn GNU gzip</span>
git archive --format=tar --prefix=app/ HEAD | gzip -n &gt; "$TEN"

if command -v sha256sum &gt;/dev/null 2&gt;&amp;1; then
  (cd "$OUT_DIR" &amp;&amp; sha256sum "$(basename "$TEN")" | tee "$(basename "$TEN").sha256")
else
  (cd "$OUT_DIR" &amp;&amp; shasum -a 256 "$(basename "$TEN")" | tee "$(basename "$TEN").sha256")
fi</code></pre>

  <h4>2. <code>giai/build-release.sh</code> (Nhiệm vụ 3, 4 &amp; 6)</h4>
  <pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail

TARBALL="&#36;{1:?Thieu tep tarball}"
VPS="&#36;{2:?Thieu thu muc VPS}"
mkdir -p "$VPS"
VPS="$(cd "$VPS" &amp;&amp; pwd)"
COMMIT="&#36;{3:?Thieu commit}"
BRANCH="&#36;{4:-main}"
CACHE="&#36;{5:-}"
MIN_NODE_MAJOR="&#36;{MIN_NODE_MAJOR:-22}"
REQ_NODE_MAJOR="&#36;{REQ_NODE_MAJOR:-}"

<span class="tok-comment"># 1. Chốt kiểm phiên bản Node trước khi đụng vào bất kỳ thứ gì</span>
NODE_VER="$(node --version)"
NODE_MAJOR="&#36;{NODE_VER#v}"
NODE_MAJOR="&#36;{NODE_MAJOR%%.*}"
if [ -n "$REQ_NODE_MAJOR" ]; then
  if [ "$NODE_MAJOR" -ne "$REQ_NODE_MAJOR" ]; then
    echo "Sai phien ban Node: $NODE_VER (yeu cau v&#36;{REQ_NODE_MAJOR}.x)" &gt;&amp;2
    exit 1
  fi
elif [ "$NODE_MAJOR" -lt "$MIN_NODE_MAJOR" ]; then
  echo "Sai phien ban Node: $NODE_VER (yeu cau &gt;= v&#36;{MIN_NODE_MAJOR})" &gt;&amp;2
  exit 1
fi

<span class="tok-comment"># 2. Tên bản phát hành theo giờ UTC sắp xếp đúng thứ tự thời gian bằng ls</span>
TEN_BAN="&#36;{RELEASE_NAME:-$(date -u +%Y%m%d-%H%M%S)-&#36;{COMMIT}}"
STAGING="$VPS/_staging/$TEN_BAN"
rm -rf "$STAGING"
mkdir -p "$STAGING" "$VPS/phat-hanh"

tar -xzf "$TARBALL" -C "$STAGING" --strip-components=1

<span class="tok-comment"># 3. npm ci nghiêm ngặt (không || echo!), dựng dist/, rồi tỉa devDependencies</span>
(
  cd "$STAGING"
  if [ -n "$CACHE" ]; then export npm_config_cache="$CACHE"; fi
  npm ci --offline --no-audit --no-fund --ignore-scripts
  node scripts/build.mjs
  npm prune --omit=dev --offline --no-audit --no-fund
)

<span class="tok-comment"># 4. Đóng dấu phiên bản NGOÀI git ngay lúc dựng</span>
BUILT_AT="$(date -u +%Y-%m-%dT%H:%M:%SZ)"
cat &gt; "$STAGING/dist/phien-ban.json" &lt;&lt;EOF
{"commit":"$COMMIT","built_at":"$BUILT_AT","branch":"$BRANCH"}
EOF

<span class="tok-comment"># 5. Khoá quyền tệp trong staging (khớp 0444 với bản trước khi --link-dest),</span>
<span class="tok-comment">#    nối liên kết cứng bằng rsync -rlpc, rồi khoá chỉ-đọc cả thư mục bản phát hành (chmod -R a-w)</span>
find "$STAGING" -type f -exec chmod a-w {} +
BAN_TRUOC="$(ls -1 "$VPS/phat-hanh" | sort | tail -n 1 || true)"
DEST="$VPS/phat-hanh/$TEN_BAN"
mkdir -p "$DEST"
if [ -n "$BAN_TRUOC" ] &amp;&amp; [ -d "$VPS/phat-hanh/$BAN_TRUOC" ]; then
  rsync -rlpc --link-dest="$VPS/phat-hanh/$BAN_TRUOC" "$STAGING/" "$DEST/"
else
  rsync -rlpc "$STAGING/" "$DEST/"
fi
chmod -R a-w "$DEST"

rm -rf "$STAGING"
echo "Da dung ban sach: $TEN_BAN"</code></pre>

  <h4>3. <code>giai/kiem-tra-phien-ban.sh</code> (Nhiệm vụ 5)</h4>
  <pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail

VPS="&#36;{1:?Thieu thu muc VPS}"
PORT="&#36;{2:-19351}"

if [ ! -L "$VPS/hien-tai" ] &amp;&amp; [ ! -d "$VPS/hien-tai" ]; then
  echo "LOI: Khong thay symlink $VPS/hien-tai" &gt;&amp;2
  exit 1
fi

DICH="$(readlink -f "$VPS/hien-tai")"
MONG="$(basename "$DICH" | awk -F- '{print $NF}')"

<span class="tok-comment"># Hàm async tự gọi chạy được trên mọi Node 22+ (kể cả 22.0-22.6)</span>
<span class="tok-comment"># và bắt lỗi kết nối để set -e không làm script chết im lặng khi server tắt</span>
THAT="$(node -e '
  (async () =&gt; {
    try {
      const url = &#96;http://127.0.0.1:&#36;{process.argv[1]}/version&#96;;
      const res = await fetch(url);
      if (!res.ok) { process.stdout.write("KHONG-PHAN-HOI"); return; }
      const data = await res.json();
      process.stdout.write(String(data.commit ?? ""));
    } catch {
      process.stdout.write("KHONG-KET-NOI");
    }
  })();
' "$PORT")"

echo "mong doi: $MONG   dang chay: $THAT"
if [ "$THAT" = "$MONG" ]; then
  echo "KHOP"
  exit 0
elif [ "$THAT" = "KHONG-KET-NOI" ] || [ "$THAT" = "KHONG-PHAN-HOI" ]; then
  echo "LECH — khong goi duoc /version tren cong $PORT (server chua chay hoac loi)"
  exit 1
else
  echo "LECH — da trao symlink nhung tien trinh CHUA khoi dong lai"
  exit 1
fi</code></pre>

  <h4>4. <code>giai/don-ban-cu.sh</code> (Nhiệm vụ 6)</h4>
  <pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail

VPS="&#36;{1:?Thieu thu muc VPS}"
GOC="$VPS/phat-hanh"
GIU="&#36;{GIU:-5}"
GIU_TOI_THIEU="&#36;{GIU_TOI_THIEU:-2}"

if [ "$GIU" -lt "$GIU_TOI_THIEU" ]; then
  echo "Nang GIU tu $GIU len muc san toi thieu $GIU_TOI_THIEU" &gt;&amp;2
  GIU="$GIU_TOI_THIEU"
fi

DANG_DUNG="$(basename "$(readlink -f "$VPS/hien-tai")")"
UNG_VIEN="$(ls -1 "$GOC" | sort | awk -v keep="$GIU" '{a[NR]=$0} END {for (i=1; i&lt;=NR-keep; i++) print a[i]}')"

if [ -z "$UNG_VIEN" ]; then
  echo "Khong co ban cu nao can don."
  exit 0
fi

printf '%s&#92;n' "$UNG_VIEN" | while IFS= read -r ban; do
  [ -z "$ban" ] &amp;&amp; continue
  if [ "$ban" = "$DANG_DUNG" ]; then
    echo "bo qua $ban — dang duoc dung" &gt;&amp;2
    continue
  fi
  <span class="tok-comment"># Chỉ mở lại quyền ghi trên thư mục (-type d) để rm -rf xoá được mà không đổi quyền inode tệp nối cứng dùng chung</span>
  find "&#36;{GOC:?}/$ban" -type d -exec chmod u+w {} +
  rm -rf "&#36;{GOC:?}/$ban"
  echo "da xoa $ban"
done</code></pre>

  <h4>Vì sao từng quyết định thiết kế lại quan trọng</h4>
  <ul>
    <li><code>git status --porcelain</code> mạnh hơn <code>git describe --dirty</code> vì tệp chưa theo dõi (như <code>.env.production</code>) không làm <code>describe</code> báo bẩn, trong khi nó cho thấy cây làm việc đang khác với commit sạch.</li>
    <li>Chuỗi <code>npm ci --ignore-scripts</code> → <code>node scripts/build.mjs</code> → <code>npm prune --omit=dev</code> giải đúng bài toán TypeScript/linter phổ biến: công cụ dev vẫn có mặt lúc dựng, biến mất trên production, và không script <code>postinstall</code> nào chạy mã lạ trên máy chủ.</li>
    <li>Bọc <code>fetch</code> trong <code>(async () =&gt; { try { … } catch { … } })()</code> chạy ổn trên mọi phiên bản Node 22+ (kể cả 22.0–22.6 nơi <code>await</code> cấp cao nhất trong <code>node -e</code> gây lỗi cú pháp) và ngăn <code>set -e</code> làm script chết im lặng khi server đang tắt.</li>
    <li>Chạy <code>find "$STAGING" -type f -exec chmod a-w {} +</code> trước <code>rsync -rlpc --link-dest</code> rồi <code>chmod -R a-w "$DEST"</code> sau đó vừa khoá chỉ-đọc toàn bộ bản phát hành vừa giữ quyền tệp khớp nhau để nối cứng thành công; còn trong <code>don-ban-cu.sh</code>, chỉ mở lại <code>u+w</code> trên thư mục (<code>-type d</code>) giúp <code>rm -rf</code> xoá được bản cũ mà không làm mất quyền chỉ-đọc của các inode tệp nối cứng đang dùng chung.</li>
    <li><code>&#36;{GOC:?}</code> ép shell dừng ngay nếu biến <code>GOC</code> vì lý do nào đó bị rỗng, chặn thảm hoạ <code>rm -rf /$ban</code>.</li>
  </ul>
  <p>Tóm lược các dòng kiểm chứng cốt lõi từ hai script chạy lời giải (<code>chay-nhiem-vu-1-2-3-6.sh</code> và <code>chay-nhiem-vu-4-5.sh</code>):</p>
  <div class="out">  Header gzip byte 5-8 (MTIME) lan 1: 00000000
  Header gzip byte 5-8 (MTIME) lan 2: 00000000
  -&gt; GIONG HET TOI TUNG BYTE (tai lap duoc)
  ma thoat cua giai/build-release.sh khi lockfile lech: 1
  mong doi: 07a5526   dang chay: 1b799a5
  LECH — da trao symlink nhung tien trinh CHUA khoi dong lai
  mong doi: 07a5526   dang chay: 07a5526
  KHOP
  rsync -rlpc --link-dest (bo -t, so ma bam -&gt; NOI HET): 2.1M
  bo qua 20260929-012200-cd0edeb — dang duoc dung</div>
</details>

<h3>🚀 Thử thách thêm</h3>
<ol>
  <li><strong>Kiểm tra tem <code>.sha256</code> ngay trong <code>build-release.sh</code>:</strong> Trước khi giải nén <code>$TARBALL</code>, bắt buộc tệp <code>&#36;{TARBALL}.sha256</code> phải tồn tại và qua phép kiểm toàn vẹn (<code>sha256sum -c</code> trên Linux / <code>shasum -a 256 -c</code> trên macOS). Thử sửa đúng 1 byte trong tệp nén và kiểm chứng <code>build-release.sh</code> dừng ngay trước khi chạm vào <code>may-chu/</code>. <strong>Đạt khi:</strong> tệp nguyên vẹn dựng xanh; tệp bị sửa 1 byte thoát <code>1</code> kèm lỗi lệch mã băm.</li>
  <li><strong>Dọn đĩa theo ngưỡng dung lượng trống thay vì số bản cố định:</strong> Thêm chế độ <code>CAN_MB</code> vào <code>don-ban-cu.sh</code> dùng <code>df -Pm "$GOC"</code> (chuẩn POSIX theo megabyte — chạy được trên cả macOS lẫn Linux!), lặp xoá bản cũ nhất không phải bản đang chạy khi chỗ trống &lt; <code>CAN_MB</code>, và dừng cứng tại mức sàn <code>GIU_TOI_THIEU=2</code>. Thử truyền ngưỡng bất khả thi <code>CAN_MB=99999999</code>. <strong>Đạt khi:</strong> script dừng lại khi còn 2 bản (có mặt <code>hien-tai</code>) thay vì xoá trắng.</li>
  <li><strong>Viết <code>.dockerignore</code> cho LabFlow (nối sang Chương 13):</strong> Viết một <code>.dockerignore</code> tương ứng bộ luật Nhiệm vụ 1 (<code>.git</code>, <code>node_modules</code>, <code>dist</code>, <code>.env*</code>, <code>!.env.example</code>, <code>tai-len</code>, <code>logs</code>, <code>*.orig</code>, <code>tests</code>, <code>docs</code>) và tự đo kích thước build context trên máy có Docker của bạn (bước này không chạy trong bộ chấm máy soạn vì không gọi Docker). <strong>Đạt khi:</strong> không còn <code>.env*</code> hay <code>.git</code> bên trong <code>/app</code> của ảnh đã dựng.</li>
</ol>

<h3>🏢 Ở công ty và khi phỏng vấn</h3>
<p>Khi đi thực tập OJT hoặc làm backend Node.js ở công ty outsourcing / product, toàn bộ 6 nhiệm vụ trong lab này chính là những ticket bạn sẽ gặp ngoài đời: rà soát vì sao bí mật lọt vào artifact CI, thay <code>npm install</code> bằng <code>npm ci</code> trong pipeline, bổ sung route <code>/version</code> cho đội trực sự cố (on-call), và xử lý cảnh báo đĩa VPS đầy 90%.</p>
<ul>
  <li><strong>Câu phỏng vấn 1:</strong> <em>"Vì sao trên CI/CD và khi deploy production phải dùng <code>npm ci</code> thay vì <code>npm install</code>?"</em><br /><strong>Trả lời mẫu:</strong> <code>npm ci</code> xoá <code>node_modules</code> rồi cài chính xác theo <code>package-lock.json</code> và không bao giờ sửa tệp khoá; nếu <code>package.json</code> và tệp khoá lệch nhau, nó báo lỗi <code>EUSAGE</code> và thoát <code>1</code> để dừng deploy thay vì âm thầm cài một bản major khác rồi thoát <code>0</code>.</li>
  <li><strong>Câu phỏng vấn 2:</strong> <em>"Nhóm em commit tệp <code>version.json</code> vào git rồi trả ra ở <code>/version</code>, nhưng trực sự cố thấy mã commit lúc nào cũng cũ hơn 1 commit. Vì sao và sửa thế nào?"</em><br /><strong>Trả lời mẫu:</strong> Bạn không thể ghi mã băm của chính một commit vào bên trong nội dung của commit đó (bài toán con-gà-quả-trứng), nên tệp commit trong git luôn gọi tên commit cha. Cách sửa là cho tệp đó vào <code>.gitignore</code> và sinh (đóng dấu) nó lúc dựng từ <code>git rev-parse --short HEAD</code> (hoặc truyền qua nhãn OCI / build arg nếu dùng Docker).</li>
  <li><strong>Câu phỏng vấn 3:</strong> <em>"VPS gần đầy đĩa, các bản phát hành cũ nối bằng liên kết cứng. Vì sao xoá 2 bản cũ mà dung lượng trống gần như không tăng, và script dọn bản cũ cần chốt chặn gì?"</em><br /><strong>Trả lời mẫu:</strong> Các khối dữ liệu của tệp nối cứng chỉ được giải phóng khi liên kết cuối cùng tới inode đó bị xoá, nên các tệp <code>node_modules</code> không đổi vẫn nằm trên đĩa chừng nào bản khác còn dùng chung. Mọi script dọn phải đọc <code>readlink -f hien-tai</code> trước để không xoá nhầm bản đang chạy sau khi lùi bản, giữ mức sàn tối thiểu (ít nhất 2 bản) và có chốt <code>&#36;{GOC:?}</code> trước <code>rm -rf</code>.</li>
</ul>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Artifact (tạo tác)</span><span class="v">Tập byte chính xác được đóng gói và gửi lên máy chủ — lý tưởng là sinh ra thuần tuý từ đúng một commit Git.</span></div>
  <div class="kv"><span class="k">Reproducible build (bản dựng tái lập được)</span><span class="v">Bản dựng mà cùng đầu vào luôn cho ra đầu ra giống nhau tới từng bit qua mọi lần chạy và mọi máy.</span></div>
  <div class="kv"><span class="k">MTIME (giờ sửa trong header gzip, byte 5–8)</span><span class="v">Trường dấu thời gian 32 bit ở đầu tệp gzip; <code>gzip -n</code> ghi 4 byte không để cùng nội dung luôn ra cùng mã băm.</span></div>
  <div class="kv"><span class="k">export-ignore (bỏ khi xuất)</span><span class="v">Luật trong <code>.gitattributes</code> giữ các tệp đã commit (test, tài liệu) ra khỏi gói tạo tác của <code>git archive</code>.</span></div>
  <div class="kv"><span class="k">npm ci (cài sạch từ tệp khoá)</span><span class="v">Cài đúng <code>package-lock.json</code>, từ chối chạy ngay nếu lệch <code>package.json</code> và không bao giờ ghi lại tệp khoá.</span></div>
  <div class="kv"><span class="k">Build-time stamping (đóng dấu lúc dựng)</span><span class="v">Ghi <code>phien-ban.json</code> sau khi giải nén commit để <code>/version</code> khai đúng commit đang chạy chứ không phải commit cha.</span></div>
  <div class="kv"><span class="k">Hard link &amp; inode (liên kết cứng &amp; nút chỉ mục)</span><span class="v">Nhiều tên tệp trỏ chung một inode trên hệ tệp; tiết kiệm đĩa giữa các bản phát hành nhưng ghi tại chỗ bằng <code>cp</code> sẽ sửa tất cả.</span></div>
  <div class="kv"><span class="k">Dangling symlink (liên kết mềm treo)</span><span class="v">Symlink mà thư mục đích đã bị xoá mất — gây sập âm thầm ở request hoặc lần khởi động lại kế tiếp.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Khởi đầu từ danh sách <strong>được bao gồm</strong> (<code>git archive</code> + <code>.gitattributes</code>), không dựa vào danh sách loại trừ viết tay dễ quên <code>.env.production</code>.</li>
  <li>Luôn dùng <code>gzip -n</code> và khoá cây bẩn bằng <code>git status --porcelain</code> để mã băm <code>sha256</code> của tạo tác vừa tái lập được vừa trung thực.</li>
  <li>Ghim phiên bản Node, chạy <code>npm ci</code> nghiêm ngặt dưới <code>set -euo pipefail</code> không có <code>|| echo</code>, và tỉa <code>devDependencies</code> sau khi dựng.</li>
  <li>Đặt tên bản <code>YYYYMMDD-HHMMSS-&lt;commit&gt;</code> theo giờ UTC, đóng dấu <code>phien-ban.json</code> ngoài git, và khép lại mọi lần deploy/lùi bản bằng phép so <code>readlink -f hien-tai</code> với <code>GET /version</code>.</li>
  <li>Dùng <code>rsync -rlpc --link-dest</code> cho các bản phát hành nối cứng, coi thư mục bản phát hành là chỉ-đọc, và luôn chừa đích của <code>hien-tai</code> khi dọn đĩa.</li>
</ul>
<a class="link-card" href="https://git-scm.com/docs/git-archive" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">git-archive(1) — Tài liệu chính thức của Git</span><span class="lc-sub">Tra cứu --prefix, --format, export-ignore và vì sao dấu giờ trong tệp nén lấy từ commit thay vì đồng hồ máy.</span></span>
</a>
<a class="link-card" href="https://reproducible-builds.org/docs/archives/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Reproducible Builds — Siêu dữ liệu trong tệp nén</span><span class="lc-sub">Giải thích từng thứ rò rỉ vào tệp tar/gzip (mtime, thứ tự đọc, uid/gid, header PAX) và cách SOURCE_DATE_EPOCH xử lý.</span></span>
</a>
<a class="link-card" href="https://docs.npmjs.com/cli/v10/commands/npm-ci" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">npm ci — Tài liệu chính thức của npm CLI</span><span class="lc-sub">Liệt kê rõ khác biệt với npm install, gồm --omit=dev, --ignore-scripts và cơ chế từ chối khi lệch lockfile.</span></span>
</a>
<a class="link-card" href="https://datatracker.ietf.org/doc/html/rfc1952" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">RFC 1952 — Đặc tả định dạng tệp GZIP</span><span class="lc-sub">Mục 2.3.1 định nghĩa byte 5–8 (MTIME) và lý do ghi bốn byte không giúp luồng nén trở nên tất định.</span></span>
</a>
<a class="link-card" href="/courses/git/learn?lessonSlug=git-1-5-gitignore">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Git &amp; GitHub · 1.5 — .gitignore, và thứ không bao giờ được commit</span><span class="lc-sub">Ôn lại luật .gitignore và vì sao nó không bảo vệ được tar, rsync hay Docker build.</span></span>
</a>
<a class="link-card" href="/courses/linux-bash/learn?lessonSlug=lnx-2-4-lien-ket-va-nen">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Linux &amp; Bash · 2.4 — Liên kết và kho nén: inode, symlink, và tar</span><span class="lc-sub">Hiểu sâu về inode và vì sao cp sửa liên kết cứng tại chỗ còn mv thay mục thư mục.</span></span>
</a>
<a class="link-card" href="/courses/nodejs/learn?lessonSlug=nodejs-4-2-semver-lockfile">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Node.js · 4.2 — Semver và lockfile</span><span class="lc-sub">Giải thích cách package-lock.json khoá cây phụ thuộc và vì sao npm ci từ chối khi lệch.</span></span>
</a>
</div>
`,
};
