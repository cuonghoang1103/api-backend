/**
 * jenkins-gitlab-ci — Chapter 10 — Operating CI platforms / Chương 10 — Vận hành nền CI
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-jenkins-gitlab-ci/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-09T02:33. GIỮ slug + title chương (seeder neo bằng chúng).
 */
import { SL } from './_slides.mjs';
export default {
  title: "Chapter 10 — Operating CI platforms|||Chương 10 — Vận hành nền CI",
  description: "Giữ cho Jenkins và runner sống, nhanh, an toàn.",
  lessons: [
    {
      title: "10.1 — Backing up and upgrading Jenkins without losing a weekend|||10.1 — Sao lưu và nâng cấp Jenkins mà không mất cuối tuần",
      slug: "jgc-10-1-sao-luu-nang-cap",
      type: "LESSON",
      isFreePreview: true,
      description: "Sao lưu JENKINS_HOME có kê khai và kiểm phục hồi, chọn bản LTS, thử nâng cấp trên bản sao cô lập và lập kế hoạch quay lui.",
      content: `${SL('jgc-10-1')}
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.1 · Backup and upgrade</span>
<h2>A Jenkins upgrade is safe when you know the way back before you press the button</h2>
<p class="lead">This lesson answers: how to back up so that a restore really works, which Jenkins release to pick, where to rehearse the upgrade, and how to go back when it fails. At the end you can write a one-page upgrade ticket that your mentor can approve.</p>

<p>An internship situation: Friday afternoon, a security advisory arrives for the project's Jenkins. The owner says: "Draft an upgrade plan, we review it tomorrow". If you only write "change the image and restart", a failure costs the whole team a weekend. A good plan answers four questions: <em>what do we keep, which release do we move to, where do we try it, how do we go back</em>.</p>

<div class="callout ok"><p>↪ Already learned in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-2-phuc-hoi">Deploy VPS 10.2 — restore is the number that matters</a> and <a href="/courses/docker/learn?lessonSlug=dk-7-5-sao-luu">Docker 7.5 — backup, restore, move</a>: a backup is worth something only after a test restore, and container data lives in a volume (storage managed by Docker).</p></div>
<p>In this course, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-3-jenkins-home">lesson 1.3</a> shows what is inside JENKINS_HOME, and <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-3-plugin">lesson 5.3</a> is about upgrading <em>plugins</em>. This lesson joins them into one upgrade of the whole controller, with a way back.</p>

<h3>Picture it: repairing the dispatch office while cars are still driving</h3>
<p>The Jenkins controller is like a taxi dispatch office. An upgrade replaces the dispatch computer. A professional does not pull the plug and plug in the new one. They copy the books, set up the new machine next door to try it, book a quiet hour, and keep the old machine ready.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · Keep</span><span class="lz-t">Backup with a manifest</span><span class="lz-d">Archive the data, record the running core version, store the key apart.</span></div>
<div class="lz-step"><span class="lz-k">2 · Choose</span><span class="lz-t">Target LTS release</span><span class="lz-d">Read the upgrade guide and check Java.</span></div>
<div class="lz-step"><span class="lz-k">3 · Rehearse</span><span class="lz-t">Isolated copy</span><span class="lz-d">Restore from the archive of step 1, run the new image.</span></div>
<div class="lz-step"><span class="lz-k">4 · Upgrade</span><span class="lz-t">Announced time slot</span><span class="lz-d">Wait for builds, take a last backup, change the image.</span></div>
<div class="lz-step"><span class="lz-k">5 · Decide</span><span class="lz-t">Keep or go back</span><span class="lz-d">Not passing at the deadline means go back, no "one more fix".</span></div>
</div>

<h3>Back up the right parts: archive, key and manifest</h3>
<p>The rule from lesson 1.3 in short: keep the configuration, <code>jobs/</code>, plugin files <code>.jpi</code>/<code>.hpi</code> and <code>secrets/</code>; skip <code>war/</code>, <code>cache/</code>, <code>tools/</code>, <code>workspace/</code>. About <code>secrets/master.key</code> (the root key that opens every secret) the Jenkins backup page is strict: never include it in your backup, keep it somewhere else.</p>
<p>What is new here is the <strong>manifest</strong> (a list saying what the archive contains). When you need to go back, the first question is "which Jenkins version was this archive taken from?". If you did not record it, you are guessing.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">main archive</span><span class="lz-v">Compressed JENKINS_HOME without rebuildable files and without master.key.</span></div>
<div class="lz-layer"><span class="lz-k">manifest</span><span class="lz-v">Core version, Docker image name, plugin list, checksums (the "fingerprint" of a file).</span></div>
<div class="lz-layer"><span class="lz-k">master.key</span><span class="lz-v">Another place; whoever can read the archive cannot automatically read it.</span></div>
<div class="lz-layer"><span class="lz-k">off the machine</span><span class="lz-v">The archive must leave the controller's disk. If the disk dies, a copy on it dies too.</span></div>
</div>
<p>Moving copies off the machine and rotating them is covered in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-7-ra-khoi-may">Deploy VPS 10.7</a>.</p>

<h3>Try it 1: backup with a manifest on a fake folder</h3>
<p>Create <code>jgc-lab/b101</code>. The first file builds a fake JENKINS_HOME, small enough to read completely. Node 22 is enough; <code>tar</code> ships with macOS, Linux and Windows 10 or later. Program messages are in Vietnamese; the text explains them.</p>
<p><code>00-dung-nha.mjs</code> (build the fake home):</p>
<pre><code class="language-javascript">// Build a small FAKE JENKINS_HOME to practise on (not produced by Jenkins)
import fs from 'node:fs';
import path from 'node:path';

fs.rmSync('nha', { recursive: true, force: true });
const put = (file, text) =&gt; {
  fs.mkdirSync(path.dirname(&#96;nha/&#36;{file}&#96;), { recursive: true });
  fs.writeFileSync(&#96;nha/&#36;{file}&#96;, text);
};

put('config.xml', '&lt;hudson&gt;&lt;version&gt;2.568.3&lt;/version&gt;&lt;/hudson&gt;&#92;n');
put('credentials.xml', '&lt;!-- gia --&gt;&#92;n');
put('secrets/master.key', 'khoa-gia&#92;n');
put('secrets/hudson.util.Secret', 'khoa-du-lieu-gia&#92;n');
put('jobs/labflow-test/config.xml', '&lt;flow-definition/&gt;&#92;n');
put('jobs/labflow-test/nextBuildNumber', '42&#92;n');
put('jobs/labflow-test/builds/41/log', 'Finished: SUCCESS&#92;n');
put('plugins/git.jpi', 'goi-plugin-gia&#92;n');
put('plugins/git/WEB-INF/x.class', 'giai-nen&#92;n');
put('workspace/labflow-test/app.js', 'checkout lai duoc&#92;n');
put('war/index.html', 'giai nen&#92;n');
console.log('đã dựng JENKINS_HOME giả ở thư mục nha/');</code></pre>
<p><code>01-sao-luu.mjs</code> (back up):</p>
<pre><code class="language-javascript">// Backup WITH A MANIFEST: which core, which plugins, which checksum per file
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

const home = 'nha';
const boQua = /^(war|cache|tools|workspace)&#92;/|^plugins&#92;/[^/]+&#92;/|^secrets&#92;/master&#92;.key$/;
const sha = (file) =&gt; crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');

const tep = fs.readdirSync(home, { recursive: true, withFileTypes: true })
  .filter((e) =&gt; e.isFile())
  .map((e) =&gt; path.relative(home, path.join(e.parentPath, e.name)).split(path.sep).join('/'))
  .filter((p) =&gt; !boQua.test(p))
  .sort();

// On a real Jenkins these come from the API; here: read from the fake file and typed by hand
const core = fs.readFileSync(&#96;&#36;{home}/config.xml&#96;, 'utf8').match(/&lt;version&gt;(.+?)&lt;&#92;/version&gt;/)[1];
const keKhai = {
  core,
  image: &#96;jenkins/jenkins:&#36;{core}-jdk21&#96;,
  plugins: ['git:5.11.0'],
  files: Object.fromEntries(tep.map((p) =&gt; [p, sha(&#96;&#36;{home}/&#36;{p}&#96;)])),
};

fs.rmSync('goi', { recursive: true, force: true });
fs.mkdirSync('goi');
fs.writeFileSync('goi/ke-khai.json', JSON.stringify(keKhai, null, 2));
fs.writeFileSync('goi/ds.txt', tep.join('&#92;n') + '&#92;n');
execFileSync('tar', ['-czf', 'goi/jenkins-home.tgz', '-C', home, '-T', path.resolve('goi/ds.txt')],
  { env: { ...process.env, COPYFILE_DISABLE: '1' } });
fs.writeFileSync('goi/jenkins-home.tgz.sha256', &#96;&#36;{sha('goi/jenkins-home.tgz')}  jenkins-home.tgz&#92;n&#96;);

console.log(&#96;lõi: &#36;{keKhai.core}   ảnh: &#36;{keKhai.image}&#96;);
console.log(&#96;số tệp trong gói: &#36;{tep.length}&#96;);
for (const p of tep) console.log('  ' + p);
console.log('master.key trong gói?', tep.includes('secrets/master.key') ? 'CÓ (sai)' : 'không');</code></pre>
<p>Run <code>node 00-dung-nha.mjs</code>, then <code>node 01-sao-luu.mjs</code> (authoring machine: macOS arm64, Node 26.8.1):</p>
<div class="out">đã dựng JENKINS_HOME giả ở thư mục nha/</div>
<div class="out">lõi: 2.568.3   ảnh: jenkins/jenkins:2.568.3-jdk21
số tệp trong gói: 7
  config.xml
  credentials.xml
  jobs/labflow-test/builds/41/log
  jobs/labflow-test/config.xml
  jobs/labflow-test/nextBuildNumber
  plugins/git.jpi
  secrets/hudson.util.Secret
master.key trong gói? không</div>
<p>Seven files remain. <code>workspace/</code>, <code>war/</code>, the unpacked plugin folder and <code>master.key</code> stay out (the last line says master.key is not in the archive). The plugin list in this example is typed by hand; on a real Jenkins you take it from the API (command further down).</p>

<h3>Try it 2: the restore is the real test</h3>
<p><code>02-kiem-phuc-hoi.mjs</code> unpacks the archive elsewhere and compares every checksum:</p>
<pre><code class="language-javascript">// An archive is trustworthy only after it is UNPACKED and compared
import fs from 'node:fs';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

const sha = (file) =&gt; crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const keKhai = JSON.parse(fs.readFileSync('goi/ke-khai.json', 'utf8'));

function kiem(ten, lamHong = () =&gt; {}) {
  fs.rmSync('phuc-hoi', { recursive: true, force: true });
  fs.mkdirSync('phuc-hoi');
  console.log(&#96;== &#36;{ten}&#96;);
  execFileSync('tar', ['-xzf', 'goi/jenkins-home.tgz', '-C', 'phuc-hoi']);
  lamHong('phuc-hoi');
  const loi = [];
  for (const [p, bam] of Object.entries(keKhai.files)) {
    if (!fs.existsSync(&#96;phuc-hoi/&#36;{p}&#96;)) loi.push(&#96;THIẾU  &#36;{p}&#96;);
    else if (sha(&#96;phuc-hoi/&#36;{p}&#96;) !== bam) loi.push(&#96;KHÁC   &#36;{p}&#96;);
  }
  if (!fs.existsSync('phuc-hoi/secrets/master.key'))
    loi.push('THIẾU  secrets/master.key (trả về từ chỗ cất riêng)');
  console.log(loi.length ? loi.join('&#92;n') : &#96;ĐẠT: &#36;{Object.keys(keKhai.files).length} tệp khớp mã băm, có master.key&#96;);
}

const traKhoa = (dir) =&gt; fs.copyFileSync('nha/secrets/master.key', &#96;&#36;{dir}/secrets/master.key&#96;);

kiem('lần 1: giải gói, quên khoá');
kiem('lần 2: giải gói + trả master.key', traKhoa);
kiem('lần 3: một tệp bị cắt cụt, một tệp mất', (dir) =&gt; {
  traKhoa(dir);
  fs.writeFileSync(&#96;&#36;{dir}/jobs/labflow-test/config.xml&#96;, '&lt;flow-defi');
  fs.rmSync(&#96;&#36;{dir}/jobs/labflow-test/nextBuildNumber&#96;);
});</code></pre>
<div class="out">== lần 1: giải gói, quên khoá
THIẾU  secrets/master.key (trả về từ chỗ cất riêng)
== lần 2: giải gói + trả master.key
ĐẠT: 7 tệp khớp mã băm, có master.key
== lần 3: một tệp bị cắt cụt, một tệp mất
KHÁC   jobs/labflow-test/config.xml
THIẾU  jobs/labflow-test/nextBuildNumber</div>
<p>Run 1 (key forgotten) shows the price of storing the key apart: the restore procedure <em>must</em> contain a "put the key back" step, written in the runbook (operating handbook). Run 2 passes. Run 3 catches a truncated file ("KHÁC" = different) and a lost one ("THIẾU" = missing) that <code>ls</code> alone would not reveal.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "the nightly backup job is green, so we have a backup".</strong> Green only says the command ended without an error. It does not say that the archive has all files, has the key, or that Jenkins can start from it. Avoid it: restore into a test Jenkins on a schedule and log in. The GitLab.com incident of 31 January 2017 is a real lesson: data was deleted by mistake on the primary database server, and several backup mechanisms did not work the way people assumed.</p></div>

<h3>When to copy, so the files agree</h3>
<p>Jenkins writes several related files (<code>build.xml</code>, the log, <code>nextBuildNumber</code>). Copying while it writes can give you each file from a different moment. Two solid ways:</p>
<ul>
<li><strong>Snapshot</strong> (an instant picture of a disk or filesystem): the Jenkins documentation says this gives the highest consistency. The infrastructure team usually owns it.</li>
<li><strong>Stop briefly, then copy</strong>: fine for a lab or a small Jenkins. Before stopping, open <strong>Manage Jenkins → Prepare for Shutdown</strong> (no new builds) and wait for running builds.</li>
</ul>
<p>A script for the lab of <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a>, saved as <code>jgc-lab/b101/sao-luu-docker.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Back up the lab Jenkins volume: stop, copy, start again. Run inside jgc-lab/b101.
set -euo pipefail
umask 077

# --giu-dung (keep stopped): after a good copy LEAVE Jenkins stopped (use right before an upgrade)
CHE_DO=&#36;{1:-}
if [[ -n $CHE_DO &amp;&amp; $CHE_DO != --giu-dung ]]; then
  echo "tham số lạ: $CHE_DO" &gt;&amp;2
  exit 2
fi

COMPOSE=../lab/compose.yaml
VOL=jgc-lab_jenkins_home
IMAGE=$(docker compose -f "$COMPOSE" config --images | grep '^jenkins/jenkins')
OUT="$PWD/sao-luu/$(date +%Y%m%d-%H%M%S)"
mkdir -p "$OUT/goi" "$OUT/khoa-cat-rieng"

echo "$IMAGE" &gt; "$OUT/goi/anh.txt"
docker compose -f "$COMPOSE" stop jenkins
trap 'docker compose -f "$COMPOSE" start jenkins' EXIT

docker run --rm --user root -v "$VOL:/src:ro" -v "$OUT:/out" --entrypoint bash "$IMAGE" -c '
  set -euo pipefail
  cd /src
  tar -czf /out/goi/jenkins-home.tgz &#92;
    --exclude=./war --exclude=./cache --exclude=./tools --exclude=./workspace &#92;
    --exclude="./plugins/*/*" --exclude=./secrets/master.key .
  cp secrets/master.key /out/khoa-cat-rieng/master.key
'
(cd "$OUT/goi" &amp;&amp; shasum -a 256 jenkins-home.tgz &gt; jenkins-home.tgz.sha256)
if [[ $CHE_DO == --giu-dung ]]; then
  trap - EXIT # reached only when every step above succeeded
  echo "Jenkins vẫn đang DỪNG"
fi
echo "xong: $OUT"</code></pre>
<p>Run without an argument and Jenkins starts again after the copy: use this for daily backups and for the test copy. Add <code>--giu-dung</code> ("keep stopped") and after a <em>successful</em> copy Jenkins stays down: use it right before the real upgrade. If the copy fails, Jenkins is started again in both modes.</p>
<p>The script writes the image name to <code>anh.txt</code> and a checksum of the archive: that is the minimum manifest. Take the plugin version list from the API <em>before</em> running it (the <code>curl</code> command in the before/after section) and store it next to the archive.</p>
<p>The authoring machine checked syntax with <code>shellcheck</code> (a script linter) and <code>bash -n</code>, without running Docker ("sạch" = clean, "cú pháp đúng" = syntax OK):</p>
<div class="out">shellcheck sao-luu-docker.sh: sạch
bash -n sao-luu-docker.sh: cú pháp đúng
shellcheck 04-so-sanh.sh: sạch
bash -n 04-so-sanh.sh: cú pháp đúng</div>
<p>The stop/start branches were run against a <strong>fake</strong> <code>docker</code> command (a small script that only prints what it was asked to do, file <code>09-thu-giu-dung.sh</code> of this lesson). It checks the control flow, not the real volume copy. The four cases are: no argument, <code>--giu-dung</code> with a good copy, <code>--giu-dung</code> with a failing copy, and a mistyped argument. In the output, the lines in square brackets come from the fake command and the last line of each case is the exit code:</p>
<div class="out">== không tham số
  [docker giả] stop jenkins
  [docker giả] chép xong
xong: (thư mục sao lưu)
  [docker giả] start jenkins
  mã thoát: 0
== --giu-dung, chép được
  [docker giả] stop jenkins
  [docker giả] chép xong
Jenkins vẫn đang DỪNG
xong: (thư mục sao lưu)
  mã thoát: 0
== --giu-dung, chép lỗi
  [docker giả] stop jenkins
  [docker giả] chép LỖI
  [docker giả] start jenkins
  mã thoát: 1
== gõ nhầm tham số
tham số lạ: --giu-dun
  mã thoát: 2</div>
<pre><code class="language-bash">cd jgc-lab/b101
bash sao-luu-docker.sh
ls sao-luu/*/goi sao-luu/*/khoa-cat-rieng</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine does not use Docker for this course) — on your machine you should see:</strong> run without an argument as above, Jenkins stops and starts again by itself, even if the copy step fails (thanks to <code>trap</code>: a command scheduled to run when the script exits). Folder <code>goi/</code> holds <code>jenkins-home.tgz</code>, the <code>.sha256</code> file and <code>anh.txt</code>; <code>khoa-cat-rieng/</code> holds <code>master.key</code>. <strong>Done when:</strong> <code>tar -tzf</code> on that archive lists neither <code>master.key</code> nor <code>workspace/</code>.</p></div>
<div class="callout danger"><p><strong>A backup archive is a safe.</strong> It holds encrypted secrets, job configuration and the user list. Do not commit it to Git, do not send it in chat. The two folders in the script are only temporary: move them to two different places.</p></div>

<h3>The LTS line: which release to pick</h3>
<p>Jenkins ships two lines. <strong>Weekly</strong> gets new features first. <strong>LTS</strong> (Long-Term Support) only receives important bug and security fixes, so teams use it for production (the live environment). According to the LTS page: about every 12 weeks the community picks a recent weekly as the <strong>baseline</strong>; each baseline gets three minor releases <code>.1</code>, <code>.2</code>, <code>.3</code> in four-week cycles.</p>
<table>
<thead><tr><th>The number</th><th>Meaning</th><th>Docker image tag</th></tr></thead>
<tbody>
<tr><td><code>2.580</code> (two parts)</td><td>weekly</td><td><code>latest</code> is the weekly line</td></tr>
<tr><td><code>2.580.3</code> (three parts)</td><td>LTS: baseline 2.580, minor 3</td><td><code>2.580.3-jdk21</code> (pins the exact release)</td></tr>
</tbody>
</table>
<p>The Jenkins <strong>upgrade guide</strong> is written step by step. If you skip several LTS lines, read <em>every</em> section in between. Java is a second gate: from LTS 2.555.1 the controller runs only on Java 21 or 25. The requirement also applies to agents (build machines) and CLI clients. The JDK that builds your application is a separate matter.</p>
<p><code>03-lts.mjs</code> turns those rules into an answer for one upgrade:</p>
<pre><code class="language-javascript">// Read version numbers: where we are, how many LTS lines to the target, which guides to read
// Release dates copied by hand from jenkins.io/changelog-stable (read 9 December 2026)
const lts = {
  '2.541.1': '2026-01-21', '2.541.2': '2026-02-18', '2.541.3': '2026-03-18',
  '2.555.1': '2026-04-15', '2.555.2': '2026-05-13', '2.555.3': '2026-06-10',
  '2.568.1': '2026-07-08', '2.568.2': '2026-08-05', '2.568.3': '2026-09-02',
  '2.580.1': '2026-09-30', '2.580.2': '2026-10-28', '2.580.3': '2026-11-25',
};
const kenh = (v) =&gt; (v.split('.').length === 3 ? 'LTS' : 'weekly');
const dong = (v) =&gt; v.split('.').slice(0, 2).join('.');
const cacDong = [...new Set(Object.keys(lts).map(dong))];

function keHoach(hienTai, dich, java) {
  console.log(&#96;== &#36;{hienTai} (Java &#36;{java}) -&gt; &#36;{dich}&#96;);
  if (kenh(hienTai) === 'weekly') console.log('  đang ở kênh weekly: chỉ chuyển sang LTS có baseline LỚN HƠN số này');
  const qua = cacDong.slice(cacDong.indexOf(dong(hienTai)) + 1, cacDong.indexOf(dong(dich)) + 1);
  console.log(&#96;  số dòng LTS phải đi qua: &#36;{qua.length}&#96;);
  for (const d of qua) console.log(&#96;  đọc https://www.jenkins.io/doc/upgrade-guide/&#36;{d}&#96;);
  const [a, b] = [lts[hienTai], lts[dich]].map(Date.parse);
  console.log(&#96;  khoảng cách giữa hai bản: &#36;{Math.round((b - a) / 86400000)} ngày&#96;);
  // jenkins.io: from LTS 2.555.1 the controller needs Java 21 or 25
  const canJava21 = cacDong.indexOf(dong(dich)) &gt;= cacDong.indexOf('2.555');
  if (canJava21 &amp;&amp; java &lt; 21) console.log('  CHẶN: bản đích cần Java 21 hoặc 25 cho controller và mọi agent');
}

console.log('2.580 là kênh', kenh('2.580'), '| 2.580.3 là kênh', kenh('2.580.3'));
keHoach('2.541.2', '2.580.3', 17);
keHoach('2.568.3', '2.580.3', 21);</code></pre>
<div class="out">2.580 là kênh weekly | 2.580.3 là kênh LTS
== 2.541.2 (Java 17) -&gt; 2.580.3
  số dòng LTS phải đi qua: 3
  đọc https://www.jenkins.io/doc/upgrade-guide/2.555
  đọc https://www.jenkins.io/doc/upgrade-guide/2.568
  đọc https://www.jenkins.io/doc/upgrade-guide/2.580
  khoảng cách giữa hai bản: 280 ngày
  CHẶN: bản đích cần Java 21 hoặc 25 cho controller và mọi agent
== 2.568.3 (Java 21) -&gt; 2.580.3
  số dòng LTS phải đi qua: 1
  đọc https://www.jenkins.io/doc/upgrade-guide/2.580
  khoảng cách giữa hai bản: 84 ngày</div>
<p>The first case is blocked by Java ("CHẶN" = blocked): if you upgrade the controller and forget the agents, they cannot reconnect and builds queue forever. It must pass through 3 LTS lines; the second case only 1. The date table in the script is a snapshot of 9 December 2026; open the changelog for newer releases when you study.</p>
<p><strong>What if</strong> you are far behind and an urgent advisory arrives? The real example from lesson 5.3 is CVE-2024-23897 (arbitrary file read through the CLI). Then do two things in parallel: apply the temporary mitigation from the advisory now, and schedule the upgrade. Do not jump blindly across several lines in a panic.</p>

<h3>Rehearse on a copy that cannot reach the outside</h3>
<p>The copy carries <em>real secrets</em> and real jobs. A scheduled job in the copy could deploy to production. Lesson 5.3 used Prepare for Shutdown to block new builds. This lesson adds a layer: put the test Jenkins on an <strong>internal network</strong> (a Docker network with no route out). Nginx sits in between as the front door so your browser can still open it.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Your browser</div><div class="lz-nsub">127.0.0.1:8082</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">cua-vao (nginx, "front door")</div><div class="lz-nsub">Sits on both networks and only forwards inwards.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">jenkins-thu (test Jenkins)</div><div class="lz-nsub">Only on network co-lap (isolated): no SSH, webhook, registry or Internet.</div></div></div>
</div>
<p><code>nang-cap-thu.compose.yaml</code>:</p>
<pre><code class="language-yaml">name: jgc-thu
services:
  jenkins-thu:
    image: jenkins/jenkins:2.580.3-jdk21
    environment:
      TRY_UPGRADE_IF_NO_MARKER: "true"
      PLUGINS_FORCE_UPGRADE: "true"
    volumes:
      - jgc-thu_home:/var/jenkins_home
    networks: [co-lap]

  cua-vao:
    image: nginx:1.28-alpine
    depends_on: [jenkins-thu]
    ports:
      - "127.0.0.1:8082:80"
    volumes:
      - ./cua-vao.conf:/etc/nginx/conf.d/default.conf:ro
    networks: [co-lap, ra-may]

volumes:
  jgc-thu_home:
    external: true

networks:
  co-lap:
    internal: true
  ra-may: {}</code></pre>
<p><code>cua-vao.conf</code>:</p>
<pre><code class="language-text">server {
  listen 80;
  location / {
    proxy_pass http://jenkins-thu:8080;
    proxy_set_header Host $http_host;
  }
}</code></pre>
<p>The two variables <code>TRY_UPGRADE_IF_NO_MARKER</code> and <code>PLUGINS_FORCE_UPGRADE</code> were explained in lesson 5.3: the real upgrade must use exactly the settings you rehearsed. Check the file before starting it with <code>07-soi-compose.mjs</code> (needs <code>npm i js-yaml@4</code>):</p>
<pre><code class="language-javascript">// Read the test Compose file: can Jenkins reach outside, are images pinned
import fs from 'node:fs';
import yaml from 'js-yaml';

const c = yaml.load(fs.readFileSync(new URL('nang-cap-thu.compose.yaml', import.meta.url), 'utf8'));
console.log('khoá cấp cao:', Object.keys(c).join(', '));
for (const [ten, s] of Object.entries(c.services)) {
  const raNgoai = (s.networks ?? ['default']).some((n) =&gt; !c.networks[n]?.internal);
  const ghim = /:&#92;d+&#92;.&#92;d+/.test(s.image);
  console.log(&#96;&#36;{ten.padEnd(12)} ảnh ghim: &#36;{ghim ? 'có' : 'KHÔNG'} | có mạng đi ra: &#36;{raNgoai ? 'có' : 'không'} | mở cổng: &#36;{(s.ports ?? ['không']).join(' ')}&#96;);
}</code></pre>
<div class="out">khoá cấp cao: name, services, volumes, networks
jenkins-thu  ảnh ghim: có | có mạng đi ra: không | mở cổng: không
cua-vao      ảnh ghim: có | có mạng đi ra: có | mở cổng: 127.0.0.1:8082:80</div>
<p>Read it as: the test Jenkins has a pinned image, no outbound network and no published port; only the front door has both. The key step: load the test copy <em>from the backup archive itself</em>, not from the live volume. One effort, two results: you rehearse the upgrade and the restore.</p>
<p>Before unpacking, <strong>verify the checksum</strong> of the archive against the <code>.sha256</code> file the script wrote. Unpack only when you see <code>jenkins-home.tgz: OK</code>. The <code>&amp;&amp;</code> in the commands below does that for you: if the check fails, the chained commands do not run. Here is a real run on the fake archive of Try it 1, once intact and once deliberately truncated. The line starting with an arrow says whether unpacking is allowed:</p>
<div class="out">== gói lành
jenkins-home.tgz: OK
-&gt; được giải gói
== gói bị cắt cụt
jenkins-home.tgz: FAILED
shasum: WARNING: 1 computed checksum did NOT match
-&gt; DỪNG, không giải gói</div>
<pre><code class="language-bash">cd jgc-lab/b101
B="$PWD/sao-luu/REPLACE-WITH-YOUR-FOLDER"
docker volume create jgc-thu_home
(cd "$B/goi" &amp;&amp; shasum -a 256 -c jenkins-home.tgz.sha256) &amp;&amp;
docker run --rm --user root -v jgc-thu_home:/dst -v "$B:/in:ro" &#92;
  --entrypoint bash jenkins/jenkins:2.580.3-jdk21 -c '
    set -e
    tar -xzf /in/goi/jenkins-home.tgz -C /dst
    cp /in/khoa-cat-rieng/master.key /dst/secrets/master.key
    chown -R jenkins:jenkins /dst' &amp;&amp;
docker compose -f nang-cap-thu.compose.yaml up -d
docker compose -f nang-cap-thu.compose.yaml logs -f jenkins-thu</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine does not use Docker for this course) — on your machine you should see:</strong> the log reaches the line saying Jenkins is ready; <code>127.0.0.1:8082</code> accepts your old account; the job list is complete; agents are offline (correct, the network is isolated). The lab already runs 2.580.3: if the changelog has a newer release, change the tag in the Compose file; if not, still do it as a restore drill. <strong>Done when:</strong> you can log in and <code>docker compose -f nang-cap-thu.compose.yaml exec jenkins-thu curl -sS -m 5 https://www.jenkins.io</code> fails (no way out).</p></div>

<h3>"It starts" is not "it passes": compare before and after</h3>
<p>Fetch the plugin list from the original and from the copy through the API (a token replaces the password, created on your account page; never write it into a file):</p>
<pre><code class="language-bash">Q='pluginManager/api/json?tree=plugins[shortName,version,active]'
curl -s -g -u "$JENKINS_USER:$JENKINS_TOKEN" "http://127.0.0.1:8080/$Q" &gt; truoc.json
curl -s -g -u "$JENKINS_USER:$JENKINS_TOKEN" "http://127.0.0.1:8082/$Q" &gt; sau.json</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Jenkins) — on your machine you should see:</strong> two JSON files with a <code>plugins</code> array. <strong>Done when:</strong> <code>jq '.plugins | length' truoc.json sau.json</code> prints two numbers greater than 0.</p></div>
<p>To practise the comparison now, use two files of <em>made-up data</em>. <code>truoc.json</code> (before) and <code>sau.json</code> (after):</p>
<pre><code class="language-json">{ "plugins": [
  { "shortName": "git", "version": "5.7.0", "active": true },
  { "shortName": "workflow-aggregator", "version": "600.v1", "active": true },
  { "shortName": "mau-plugin-cu", "version": "1.2", "active": true },
  { "shortName": "mailer", "version": "500.v1", "active": true }
] }</code></pre>
<pre><code class="language-json">{ "plugins": [
  { "shortName": "git", "version": "5.11.0", "active": true },
  { "shortName": "workflow-aggregator", "version": "608.v2", "active": true },
  { "shortName": "mau-plugin-cu", "version": "1.2", "active": false },
  { "shortName": "script-security", "version": "1400.v3", "active": true }
] }</code></pre>
<p><code>04-so-sanh.sh</code> (needs <code>jq</code>, a JSON tool):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Compare the plugin list BEFORE and AFTER, from two JSON files shaped like the pluginManager API
set -euo pipefail
cd "$(dirname "$0")"

phang() {
  jq -r '.plugins[] | "&#92;(.shortName) &#92;(.version) &#92;(if .active then "chay" else "KHONG-NAP" end)"' "$1" | sort
}

echo "-- khác nhau (&lt; trước, &gt; sau) --"
diff &lt;(phang truoc.json) &lt;(phang sau.json) || true

echo "-- plugin KHÔNG nạp được sau khi nâng --"
jq -r '[.plugins[] | select(.active | not) | .shortName] | if length == 0 then "không có" else .[] end' sau.json

echo "-- plugin biến mất --"
comm -23 &lt;(jq -r '.plugins[].shortName' truoc.json | sort) &lt;(jq -r '.plugins[].shortName' sau.json | sort)</code></pre>
<div class="out">-- khác nhau (&lt; trước, &gt; sau) --
1,4c1,4
&lt; git 5.7.0 chay
&lt; mailer 500.v1 chay
&lt; mau-plugin-cu 1.2 chay
&lt; workflow-aggregator 600.v1 chay
---
&gt; git 5.11.0 chay
&gt; mau-plugin-cu 1.2 KHONG-NAP
&gt; script-security 1400.v3 chay
&gt; workflow-aggregator 608.v2 chay
-- plugin KHÔNG nạp được sau khi nâng --
mau-plugin-cu
-- plugin biến mất --
mailer</div>
<p>The last two sections ("not loaded" and "disappeared") are two different failures. A plugin that is <em>present but not loaded</em> breaks the jobs that use it. A plugin that <em>vanished</em> raises the question of who removed it and why. After the plugin list, run a few representative pipelines on a test agent: a test job, a job that uses a credential, a job that uses a shared library.</p>

<h3>The rollback plan: why "put the old image back" is not enough</h3>
<p>The Jenkins LTS page says that because of how Jenkins stores data internally, users are generally able to upgrade but not to downgrade. Also, the Docker image only <em>adds and upgrades</em> plugins in the volume, it never lowers them. So the old image on the same volume means old core with new data and new plugins.</p>
<p>The solid way back is <strong>old image + volume restored from the backup</strong>. It has a price few people think about: build numbers also travel back in time.</p>
<pre><code class="language-javascript">// Three ways to "go back" after a failed upgrade
console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo README jenkinsci/docker (không hạ plugin) và jenkins.io/download/lts (không hạ cấp dữ liệu)');

const so = (v) =&gt; v.split('.').map(Number);
const lonHon = (a, b) =&gt; {
  const [x, y] = [so(a), so(b)];
  for (let i = 0; i &lt; 3; i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) &gt; (y[i] ?? 0);
  return false;
};

// FAKE state: the new release of plugin "vi-du" needs core 2.580.1 or later
const loiToiThieu = { 'vi-du@1.0': '2.541.1', 'vi-du@2.0': '2.580.1' };
const banSaoLuu = { loi: '2.568.3', plugin: 'vi-du@1.0', soBuildKe: 42 };
const sauNang = { loi: '2.580.3', plugin: 'vi-du@2.0', soBuildKe: 45 };
const tagDaDay = ['labflow:42', 'labflow:43', 'labflow:44']; // pushed to the registry AFTER the upgrade

function xet(ten, trangThai) {
  const can = loiToiThieu[trangThai.plugin];
  const napDuoc = !lonHon(can, trangThai.loi);
  console.log(&#96;== &#36;{ten}&#96;);
  console.log(&#96;  lõi &#36;{trangThai.loi}, plugin &#36;{trangThai.plugin} -&gt; &#36;{napDuoc ? 'plugin nạp được' : &#96;HỎNG: plugin đòi lõi &gt;= &#36;{can}&#96;}&#96;);
  const tag = &#96;labflow:&#36;{trangThai.soBuildKe}&#96;;
  console.log(&#96;  build kế tiếp #&#36;{trangThai.soBuildKe}, sẽ đẩy &#36;{tag}&#36;{tagDaDay.includes(tag) ? '  &lt;- TRÙNG tag đã đẩy' : ''}&#96;);
}

xet('A: chỉ đổi ảnh về bản cũ, giữ volume', { ...sauNang, loi: '2.568.3' });
xet('B: ảnh cũ + volume phục hồi từ bản sao lưu', banSaoLuu);
xet('C: như B, rồi đặt nextBuildNumber vượt số đã dùng', { ...banSaoLuu, soBuildKe: sauNang.soBuildKe });</code></pre>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo README jenkinsci/docker (không hạ plugin) và jenkins.io/download/lts (không hạ cấp dữ liệu)
== A: chỉ đổi ảnh về bản cũ, giữ volume
  lõi 2.568.3, plugin vi-du@2.0 -&gt; HỎNG: plugin đòi lõi &gt;= 2.580.1
  build kế tiếp #45, sẽ đẩy labflow:45
== B: ảnh cũ + volume phục hồi từ bản sao lưu
  lõi 2.568.3, plugin vi-du@1.0 -&gt; plugin nạp được
  build kế tiếp #42, sẽ đẩy labflow:42  &lt;- TRÙNG tag đã đẩy
== C: như B, rồi đặt nextBuildNumber vượt số đã dùng
  lõi 2.568.3, plugin vi-du@1.0 -&gt; plugin nạp được
  build kế tiếp #45, sẽ đẩy labflow:45</div>
<p>In option A the plugin demands a newer core and fails. In option B a new build again gets number 42 and overwrites <code>labflow:42</code> already in the registry (image store). Someone who "goes back to 42" receives a different image. Two protections: tag images with the <strong>SHA</strong> (commit identifier) instead of only the build number; or, while Jenkins is stopped, set the job's <code>nextBuildNumber</code> above the numbers already used (option C). cuongthai.com learned a similar lesson about pinning the SHA: on 23 September 2026 the deploy script pushed whatever <code>HEAD</code> was at push time instead of the deployed commit, and 26 undeployed commits slipped to GitHub.</p>
<p><code>06-rpo.mjs</code> computes the two numbers an approver will ask for. <strong>RPO</strong> (Recovery Point Objective: how much data time you accept to lose) and <strong>RTO</strong> (Recovery Time Objective: how long an outage you accept). All inputs are assumptions, replace them with yours:</p>
<pre><code class="language-javascript">// Back-of-the-envelope: how much work is lost, how long the outage. EVERY input is an ASSUMPTION
const gioGiuaHaiBanSaoLuu = 24;
const buildMoiGio = 6;
const phut = { 'phát hiện và quyết định quay lui': 30, 'tải gói và giải': 20, 'trả master.key, đổi ảnh, khởi động': 10, 'kiểm bằng job mẫu': 15 };

console.log(&#96;RPO xấu nhất: &#36;{gioGiuaHaiBanSaoLuu} giờ ≈ &#36;{gioGiuaHaiBanSaoLuu * buildMoiGio} build mất khỏi lịch sử&#96;);
console.log(&#96;nếu sao lưu NGAY TRƯỚC khi nâng, quay lui sau 2 giờ: ≈ &#36;{2 * buildMoiGio} build&#96;);
for (const [viec, m] of Object.entries(phut)) console.log(&#96;  &#36;{String(m).padStart(3)} phút  &#36;{viec}&#96;);
console.log(&#96;RTO ước lượng: &#36;{Object.values(phut).reduce((a, b) =&gt; a + b, 0)} phút&#96;);</code></pre>
<div class="out">RPO xấu nhất: 24 giờ ≈ 144 build mất khỏi lịch sử
nếu sao lưu NGAY TRƯỚC khi nâng, quay lui sau 2 giờ: ≈ 12 build
   30 phút  phát hiện và quyết định quay lui
   20 phút  tải gói và giải
   10 phút  trả master.key, đổi ảnh, khởi động
   15 phút  kiểm bằng job mẫu
RTO ước lượng: 75 phút</div>
<p>Conclusion: a backup taken <em>right before</em> the upgrade sharply reduces the builds lost (144 in the worst case against 12 here). And the RTO is true only after you have timed a real drill.</p>
<table>
<thead><tr><th>Upgrade ticket field</th><th>Example</th></tr></thead>
<tbody>
<tr><td>From → to</td><td>2.568.3 → 2.580.3, Java 21 unchanged</td></tr>
<tr><td>Reason</td><td>Advisory id, or routine upgrade</td></tr>
<tr><td>Rehearsed where</td><td>Isolated copy, plugin diff, sample jobs</td></tr>
<tr><td>Time slot and announcer</td><td>Tuesday evening, team told one day before</td></tr>
<tr><td>Pass criteria</td><td>Login works, agents online, 3 sample jobs green</td></tr>
<tr><td>Decision deadline</td><td>Not passing after 45 minutes means go back</td></tr>
<tr><td>Way back</td><td>Old image + the fresh archive + master.key; fix nextBuildNumber</td></tr>
</tbody>
</table>
<p>Name the person who decides to go back. Without a name, at 1 a.m. everyone "tries one more thing". Do it early in the week, not on Friday afternoon, unless an advisory forces you. Also do not mix an upgrade with a machine move: the backup page quotes the advice of disaster recovery practitioners against upgrading while restoring.</p>
<h4>The real upgrade on the lab: do not let the old Jenkins run again after the snapshot</h4>
<p>Prepare for Shutdown is <em>gone</em> after Jenkins restarts. If the script starts the old Jenkins again, cron (timed schedules), webhooks (signals from the Git server) and queued builds can run once more. The archive is then no longer the state "right before the upgrade": going back to it loses the builds that ran after the snapshot, and image tags can repeat. So use <code>--giu-dung</code>:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Record the plugin list</span><span class="lz-d">Create <code>truoc.json</code> while Jenkins is still up.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Prepare for Shutdown</span><span class="lz-d">Wait for running builds to finish.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Back up, stay stopped</span><span class="lz-d"><code>sao-luu-docker.sh --giu-dung</code></span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Edit compose.yaml</span><span class="lz-d">New image and the two rehearsed variables.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Start the new image</span><span class="lz-d"><code>up -d jenkins</code></span></div>
</div>
<pre><code class="language-bash">cd jgc-lab/b101
bash sao-luu-docker.sh --giu-dung</code></pre>
<p>Continue only when you see <code>Jenkins vẫn đang DỪNG</code> (it means Jenkins is still stopped) and <code>xong: …</code> (done). <em>Only then</em> edit the <code>image:</code> line of the <code>jenkins</code> service in <code>lab/compose.yaml</code> (with the two rehearsed variables). Edit it earlier and <code>anh.txt</code> records the new image by mistake. Then go straight to recreating that service, without a <code>start</code> of the old one:</p>
<pre><code class="language-bash">cd ../lab
docker compose up -d jenkins
docker compose logs -f jenkins</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine does not use Docker for this course) — on your machine you should see:</strong> only the <code>jenkins</code> container is recreated, the volume stays; the web page reports the target version. <strong>Done when:</strong> the agent is online and the sample job is green. If that is not true by the decision deadline, go back with the steps below. If you give up <em>before</em> the <code>up -d</code> command, just run <code>docker compose start jenkins</code> to start the old container again, then restore <code>compose.yaml</code>.</p></div>
<h4>Going back step by step: new volume, old image</h4>
<p>The broken volume stays untouched for investigation. We create a <em>new</em> volume next to it, pour the archive in, then tell Compose to use it:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">✗</span><div class="lz-nbody"><div class="lz-ntitle">jgc-lab_jenkins_home</div><div class="lz-nsub">The upgraded, broken volume. Leave it, do not delete.</div></div></div>
<div class="lz-node"><span class="lz-badge">✓</span><div class="lz-nbody"><div class="lz-ntitle">jgc-lab_jenkins_home_lui</div><div class="lz-nsub">New volume: the pre-upgrade archive + master.key. Compose points here.</div></div></div>
</div>
<p><strong>Step 1 — stop the broken one, create the volume, verify the checksum, load the archive.</strong> <code>B</code> is the backup folder taken right before the upgrade ("lui" in the volume name means "rollback"):</p>
<pre><code class="language-bash">cd jgc-lab/b101
B="$PWD/sao-luu/REPLACE-WITH-YOUR-FOLDER"
IMG=$(cat "$B/goi/anh.txt"); echo "$IMG"
docker compose -f ../lab/compose.yaml stop jenkins
docker volume create jgc-lab_jenkins_home_lui
(cd "$B/goi" &amp;&amp; shasum -a 256 -c jenkins-home.tgz.sha256) &amp;&amp;
docker run --rm --user root -v jgc-lab_jenkins_home_lui:/dst -v "$B:/in:ro" &#92;
  --entrypoint bash "$IMG" -c '
    set -e
    tar -xzf /in/goi/jenkins-home.tgz -C /dst
    cp /in/khoa-cat-rieng/master.key /dst/secrets/master.key
    chown -R jenkins:jenkins /dst'</code></pre>
<p>You must see <code>jenkins-home.tgz: OK</code>. If you see <code>FAILED</code>, stop here and find another copy of the archive.</p>
<p><strong>Step 2 — edit <code>lab/compose.yaml</code>.</strong> Change the <code>image:</code> line to exactly what <code>echo</code> just printed from <code>anh.txt</code>, remove the two environment variables added for the upgrade, and change the <code>volumes:</code> block at the <em>end of the file</em>. Keep every other line, including <code>- jenkins_home:/var/jenkins_home</code> inside the service:</p>
<pre><code class="language-yaml">services:
  jenkins:
    image: jenkins/jenkins:2.580.3-jdk21   # copy from your anh.txt

volumes:
  jenkins_home:
    name: jgc-lab_jenkins_home_lui
    external: true
  runner_config:</code></pre>
<p><code>jenkins_home:</code> is the name used <em>inside</em> the Compose file. <code>name:</code> is the <em>real</em> volume name on the machine. <code>external: true</code> means "this volume already exists, do not create it". The snippet shows only the relevant lines, do not paste it over the whole file.</p>
<p><strong>Step 3 — start again.</strong> If the new version already ran builds and pushed images, set <code>nextBuildNumber</code> in the new volume above the numbers used <em>before</em> this command (option C above):</p>
<pre><code class="language-bash">cd ../lab
docker compose up -d jenkins
docker inspect -f '{{range .Mounts}}{{.Name}}{{end}}' "$(docker compose ps -q jenkins)"</code></pre>
<p><strong>Step 4 — fix the backup script.</strong> <code>sao-luu-docker.sh</code> hard-codes <code>VOL=jgc-lab_jenkins_home</code>. Leave it and from now on it backs up the broken volume while still reporting success. Change that line to:</p>
<pre><code class="language-bash">VOL=jgc-lab_jenkins_home_lui</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine does not use Docker for this course) — on your machine you should see:</strong> the <code>inspect</code> command prints <code>jgc-lab_jenkins_home_lui</code>; the web page reports the old version. <strong>Done when:</strong> you can log in, the agent is online, the sample job is green, and the <code>VOL=</code> line in the script has been changed.</p></div>
<p>Rolling back an application deploy (not a Jenkins upgrade) was covered in <a href="/courses/github-actions/learn?lessonSlug=ga-9-3-rollback">GitHub Actions 9.3</a>.</p>

<h3>What about cuongthai.com</h3>
<p>cuongthai.com runs on one VPS + Compose + the <code>deploy-nha.sh</code> script, with GitHub Actions doing lint/typecheck. There is no self-run CI server, so there is no JENKINS_HOME to back up. What matters there is the database and the secret <code>.env</code> file on the VPS. Only when you need Jenkins (a customer requires it, an internal network, many teams sharing) is the work in this lesson worth carrying. It is a real cost of choosing a self-hosted tool (one you install and run yourself).</p>
<p><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-2-jcasc">JCasC (lesson 5.2)</a> keeps configuration in Git but does not replace backups: build history, the keys in <code>secrets/</code> and everything clicked by hand still exist only in JENKINS_HOME.</p>

<h3>How companies do it</h3>
<ul>
<li>The Jenkins image is pinned to an exact LTS release in Git; an upgrade is a merge request with a diff and a ticket.</li>
<li>Backups run on a schedule, leave the machine, are encrypted, few people can read them; an alert fires when there is <em>no</em> new archive.</li>
<li>Restore drills happen regularly and the measured time is written down.</li>
<li>They follow the LTS rhythm so each jump is short; security patches follow advisories.</li>
<li>Some use the thinBackup plugin (the documentation names it as the backup plugin still maintained); others rely on infrastructure snapshots.</li>
<li>A first-week intern is often asked to: read the upgrade guide and summarise what affects the project, build a before/after plugin table, run sample jobs on the copy. Not to press upgrade on production.</li>
</ul>

<h3>What interviewers ask</h3>
<p><strong>1 (intern). "What do you keep when backing up Jenkins?"</strong> Sample: "JENKINS_HOME: configuration, jobs, plugins, secrets; skip workspace, war, cache; master.key stored apart." Follow-up: "Why apart?" — with it and the data key one can decrypt the secrets. Common mistake: "only the Jenkinsfile, since it is in Git".</p>
<p><strong>2 (fresher). "How do LTS and weekly differ?"</strong> Sample: "Weekly ships features early; LTS picks a baseline about every 12 weeks and only gets important fixes, so it suits production." Follow-up: "Is upgrading once a year fine then?" — no, the jump is long and much changes at once. Common mistake: "LTS means no upgrades needed".</p>
<p><strong>3 (1–2 years). "The upgrade broke Jenkins, what do you do?"</strong> Sample: "Follow the ticket: at the deadline stop, start the old image with a volume restored from the archive taken right before." Follow-up: "Why not only switch the image?" — data and plugins have changed and downgrade is not supported. Common mistake: forgetting that build numbers and image tags repeat.</p>
<p><strong>4 (3+ years). "How do you reduce downtime and risk when operating Jenkins?"</strong> Sample: "Pinned image, few plugins, JCasC, automated drills, measured RPO/RTO, separate controllers per team if needed." Follow-up: "Can two controllers share one JENKINS_HOME?" — you should not: two processes writing one folder overwrite each other. Common mistake: promising zero downtime without measuring.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>00-dung-nha.mjs</code>, <code>01-sao-luu.mjs</code>, <code>02-kiem-phuc-hoi.mjs</code>. Add a fourth check: delete <code>secrets/hudson.util.Secret</code> after unpacking and see whether it is caught.</li>
<li>In <code>03-lts.mjs</code>, add a call for the pair of an imagined project Jenkins: 2.555.3 (Java 21) → 2.580.3.</li>
<li>If you have Docker and the lab of 0.1: run <code>sao-luu-docker.sh</code>, start the isolated copy, log in, then clean up with <code>docker compose -f nang-cap-thu.compose.yaml down &amp;&amp; docker volume rm jgc-thu_home</code>.</li>
<li>Write a one-page upgrade ticket for your lab Jenkins following the table above.</li>
</ol><p><strong>Done when:</strong> the fourth check prints <code>THIẾU  secrets/hudson.util.Secret</code>; step 2 prints <code>số dòng LTS phải đi qua: 2</code>; the ticket has a decision deadline, a decider and a way back.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">LTS (Long-Term Support)</span><span class="v">The release line that changes little, used for production.</span></div>
<div class="kv"><span class="k">Baseline</span><span class="v">The weekly release chosen to start an LTS line.</span></div>
<div class="kv"><span class="k">Manifest</span><span class="v">Says which version an archive came from and which files it holds.</span></div>
<div class="kv"><span class="k">Checksum</span><span class="v">A file's fingerprint; one changed byte changes it.</span></div>
<div class="kv"><span class="k">Rollback</span><span class="v">Returning to the working state from before a change.</span></div>
<div class="kv"><span class="k">RPO</span><span class="v">How much recent data may be lost.</span></div>
<div class="kv"><span class="k">RTO</span><span class="v">How soon the service must run again.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>An archive travels with a manifest of core version and checksums; <code>master.key</code> is stored apart.</li>
<li>Only a test restore proves that the archive is usable.</li>
<li>Production uses LTS; when skipping lines, read every upgrade guide section and check Java for controller and agents.</li>
<li>Build the test copy from the archive and isolate its network, because it carries real secrets.</li>
<li>The way back is old image plus old data, with a decision deadline; mind build numbers and image tags.</li>
</ul>

<a class="link-card" href="https://www.jenkins.io/doc/book/system-administration/backing-up/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Backing-up/Restoring Jenkins</span><span class="lc-sub">What to keep, how to store master.key, how to test a backup.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/download/lts/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Jenkins — LTS Release Line</span><span class="lc-sub">The LTS rhythm and why downgrading is not an option.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/upgrade-guide/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Jenkins — LTS Upgrade Guide</span><span class="lc-sub">Read every section between your release and the target.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/platform-information/support-policy-java/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Java Support Policy</span><span class="lc-sub">Which Java runs controller and agents in each period.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">GitLab — Postmortem of 31 January 2017</span><span class="lc-sub">A real incident: backups did not work as assumed.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.1 · Sao lưu và nâng cấp</span>
<h2>Nâng cấp Jenkins an toàn khi bạn đã biết đường quay về trước lúc bấm nút</h2>
<p class="lead">Bài này trả lời: sao lưu thế nào để phục hồi được thật, chọn bản Jenkins nào, thử nâng cấp ở đâu, và hỏng thì lùi ra sao. Học xong, bạn viết được một phiếu nâng cấp một trang mà người hướng dẫn có thể duyệt.</p>

<p>Tình huống OJT (thực tập tại doanh nghiệp): chiều thứ Sáu, có thông báo bảo mật cho Jenkins của dự án. Anh/chị phụ trách nói: "Em soạn kế hoạch nâng cấp, mai duyệt". Nếu bạn chỉ viết "đổi ảnh rồi khởi động lại", thì lúc hỏng cả đội mất cuối tuần. Kế hoạch tốt trả lời bốn câu: <em>giữ lại gì, lên bản nào, thử ở đâu, lùi thế nào</em>.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-2-phuc-hoi">Deploy VPS 10.2 — PHỤC HỒI mới là con số quan trọng</a> và <a href="/courses/docker/learn?lessonSlug=dk-7-5-sao-luu">Docker 7.5 — Sao lưu, khôi phục, di chuyển</a>: bản sao lưu chỉ có giá trị khi đã phục hồi thử, và dữ liệu của container nằm ở volume (ổ lưu do Docker quản lý).</p></div>
<p>Trong khoá này, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-3-jenkins-home">bài 1.3</a> cho biết trong JENKINS_HOME có gì, còn <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-3-plugin">bài 5.3</a> nói về nâng <em>plugin</em>. Bài này ghép lại thành một lần nâng cả controller (bộ điều khiển), có đường lùi.</p>

<h3>Liên tưởng: sửa tổng đài khi xe vẫn đang chạy</h3>
<p>Jenkins controller giống tổng đài điều phối taxi. Nâng cấp là thay máy tổng đài. Người làm nghề không rút phích rồi cắm máy mới ngay. Họ chép sổ sách, dựng máy mới ở phòng bên để thử, hẹn giờ vắng khách, và để máy cũ sẵn đó.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · Giữ</span><span class="lz-t">Sao lưu có kê khai</span><span class="lz-d">Gói dữ liệu, ghi bản lõi đang chạy, khoá cất riêng.</span></div>
<div class="lz-step"><span class="lz-k">2 · Chọn</span><span class="lz-t">Bản LTS đích</span><span class="lz-d">Đọc hướng dẫn nâng cấp và kiểm Java.</span></div>
<div class="lz-step"><span class="lz-k">3 · Thử</span><span class="lz-t">Bản sao cô lập</span><span class="lz-d">Phục hồi từ chính gói ở bước 1, chạy ảnh mới.</span></div>
<div class="lz-step"><span class="lz-k">4 · Nâng</span><span class="lz-t">Giờ đã báo trước</span><span class="lz-d">Chờ build xong, sao lưu lần cuối, đổi ảnh.</span></div>
<div class="lz-step"><span class="lz-k">5 · Quyết</span><span class="lz-t">Giữ hay lùi</span><span class="lz-d">Đến hạn mà chưa đạt thì lùi, không "sửa thêm chút".</span></div>
</div>

<h3>Sao lưu đúng phần: gói, khoá và tờ kê khai</h3>
<p>Nhắc nhanh luật ở bài 1.3: giữ cấu hình, <code>jobs/</code>, gói plugin <code>.jpi</code>/<code>.hpi</code>, <code>secrets/</code>; bỏ <code>war/</code>, <code>cache/</code>, <code>tools/</code>, <code>workspace/</code>. Riêng <code>secrets/master.key</code> (chìa gốc mở mọi bí mật), tài liệu sao lưu của Jenkins viết rất gắt: đừng bao giờ để nó chung trong bản sao lưu, hãy cất ở nơi khác.</p>
<p>Phần mới của bài này là <strong>manifest</strong> (tờ kê khai: danh sách ghi trong gói có gì). Lúc cần lùi, câu hỏi đầu tiên là "gói này chụp từ Jenkins bản nào?". Không ghi lại thì phải đoán.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">gói chính</span><span class="lz-v">Tệp nén JENKINS_HOME, đã loại đồ dựng lại được và master.key.</span></div>
<div class="lz-layer"><span class="lz-k">tờ kê khai</span><span class="lz-v">Bản lõi, tên ảnh Docker, danh sách plugin, checksum (mã băm: "dấu vân tay" của tệp).</span></div>
<div class="lz-layer"><span class="lz-k">master.key</span><span class="lz-v">Nơi khác, người đọc được gói chính không đương nhiên đọc được nó.</span></div>
<div class="lz-layer"><span class="lz-k">ngoài máy</span><span class="lz-v">Gói phải rời khỏi đĩa của controller. Đĩa hỏng thì bản sao nằm cùng đĩa cũng mất.</span></div>
</div>
<p>Chuyện đưa bản sao ra khỏi máy và xoay vòng đã có ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-7-ra-khoi-may">Deploy VPS 10.7</a>.</p>

<h3>Chạy thử 1: sao lưu kèm kê khai trên thư mục giả</h3>
<p>Tạo thư mục <code>jgc-lab/b101</code>. Tệp đầu dựng một JENKINS_HOME giả, đủ nhỏ để đọc hết. Chỉ cần Node 22; lệnh <code>tar</code> có sẵn trên macOS, Linux và Windows 10 trở lên.</p>
<p><code>00-dung-nha.mjs</code>:</p>
<pre><code class="language-javascript">// Dựng một JENKINS_HOME GIẢ nhỏ để tập (không phải do Jenkins sinh ra)
import fs from 'node:fs';
import path from 'node:path';

fs.rmSync('nha', { recursive: true, force: true });
const put = (file, text) =&gt; {
  fs.mkdirSync(path.dirname(&#96;nha/&#36;{file}&#96;), { recursive: true });
  fs.writeFileSync(&#96;nha/&#36;{file}&#96;, text);
};

put('config.xml', '&lt;hudson&gt;&lt;version&gt;2.568.3&lt;/version&gt;&lt;/hudson&gt;&#92;n');
put('credentials.xml', '&lt;!-- gia --&gt;&#92;n');
put('secrets/master.key', 'khoa-gia&#92;n');
put('secrets/hudson.util.Secret', 'khoa-du-lieu-gia&#92;n');
put('jobs/labflow-test/config.xml', '&lt;flow-definition/&gt;&#92;n');
put('jobs/labflow-test/nextBuildNumber', '42&#92;n');
put('jobs/labflow-test/builds/41/log', 'Finished: SUCCESS&#92;n');
put('plugins/git.jpi', 'goi-plugin-gia&#92;n');
put('plugins/git/WEB-INF/x.class', 'giai-nen&#92;n');
put('workspace/labflow-test/app.js', 'checkout lai duoc&#92;n');
put('war/index.html', 'giai nen&#92;n');
console.log('đã dựng JENKINS_HOME giả ở thư mục nha/');</code></pre>
<p><code>01-sao-luu.mjs</code>:</p>
<pre><code class="language-javascript">// Sao lưu KÈM KÊ KHAI: lõi bản nào, plugin bản nào, từng tệp có mã băm gì
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

const home = 'nha';
const boQua = /^(war|cache|tools|workspace)&#92;/|^plugins&#92;/[^/]+&#92;/|^secrets&#92;/master&#92;.key$/;
const sha = (file) =&gt; crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');

const tep = fs.readdirSync(home, { recursive: true, withFileTypes: true })
  .filter((e) =&gt; e.isFile())
  .map((e) =&gt; path.relative(home, path.join(e.parentPath, e.name)).split(path.sep).join('/'))
  .filter((p) =&gt; !boQua.test(p))
  .sort();

// Ở Jenkins thật, hai dòng này lấy từ API; ở đây đọc từ tệp giả và ghi tay
const core = fs.readFileSync(&#96;&#36;{home}/config.xml&#96;, 'utf8').match(/&lt;version&gt;(.+?)&lt;&#92;/version&gt;/)[1];
const keKhai = {
  core,
  image: &#96;jenkins/jenkins:&#36;{core}-jdk21&#96;,
  plugins: ['git:5.11.0'],
  files: Object.fromEntries(tep.map((p) =&gt; [p, sha(&#96;&#36;{home}/&#36;{p}&#96;)])),
};

fs.rmSync('goi', { recursive: true, force: true });
fs.mkdirSync('goi');
fs.writeFileSync('goi/ke-khai.json', JSON.stringify(keKhai, null, 2));
fs.writeFileSync('goi/ds.txt', tep.join('&#92;n') + '&#92;n');
execFileSync('tar', ['-czf', 'goi/jenkins-home.tgz', '-C', home, '-T', path.resolve('goi/ds.txt')],
  { env: { ...process.env, COPYFILE_DISABLE: '1' } });
fs.writeFileSync('goi/jenkins-home.tgz.sha256', &#96;&#36;{sha('goi/jenkins-home.tgz')}  jenkins-home.tgz&#92;n&#96;);

console.log(&#96;lõi: &#36;{keKhai.core}   ảnh: &#36;{keKhai.image}&#96;);
console.log(&#96;số tệp trong gói: &#36;{tep.length}&#96;);
for (const p of tep) console.log('  ' + p);
console.log('master.key trong gói?', tep.includes('secrets/master.key') ? 'CÓ (sai)' : 'không');</code></pre>
<p>Chạy <code>node 00-dung-nha.mjs</code> rồi <code>node 01-sao-luu.mjs</code> (máy soạn: macOS arm64, Node 26.8.1):</p>
<div class="out">đã dựng JENKINS_HOME giả ở thư mục nha/</div>
<div class="out">lõi: 2.568.3   ảnh: jenkins/jenkins:2.568.3-jdk21
số tệp trong gói: 7
  config.xml
  credentials.xml
  jobs/labflow-test/builds/41/log
  jobs/labflow-test/config.xml
  jobs/labflow-test/nextBuildNumber
  plugins/git.jpi
  secrets/hudson.util.Secret
master.key trong gói? không</div>
<p>Gói còn 7 tệp. <code>workspace/</code>, <code>war/</code>, thư mục plugin đã giải nén và <code>master.key</code> không vào. Danh sách plugin trong ví dụ là ghi tay; trên Jenkins thật bạn lấy từ API (lệnh ở phần sau).</p>

<h3>Chạy thử 2: phục hồi mới là phép thử</h3>
<p><code>02-kiem-phuc-hoi.mjs</code> giải gói sang chỗ khác rồi đối chiếu từng mã băm:</p>
<pre><code class="language-javascript">// Một gói sao lưu chỉ đáng tin sau khi đã GIẢI RA và đối chiếu
import fs from 'node:fs';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

const sha = (file) =&gt; crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const keKhai = JSON.parse(fs.readFileSync('goi/ke-khai.json', 'utf8'));

function kiem(ten, lamHong = () =&gt; {}) {
  fs.rmSync('phuc-hoi', { recursive: true, force: true });
  fs.mkdirSync('phuc-hoi');
  console.log(&#96;== &#36;{ten}&#96;);
  execFileSync('tar', ['-xzf', 'goi/jenkins-home.tgz', '-C', 'phuc-hoi']);
  lamHong('phuc-hoi');
  const loi = [];
  for (const [p, bam] of Object.entries(keKhai.files)) {
    if (!fs.existsSync(&#96;phuc-hoi/&#36;{p}&#96;)) loi.push(&#96;THIẾU  &#36;{p}&#96;);
    else if (sha(&#96;phuc-hoi/&#36;{p}&#96;) !== bam) loi.push(&#96;KHÁC   &#36;{p}&#96;);
  }
  if (!fs.existsSync('phuc-hoi/secrets/master.key'))
    loi.push('THIẾU  secrets/master.key (trả về từ chỗ cất riêng)');
  console.log(loi.length ? loi.join('&#92;n') : &#96;ĐẠT: &#36;{Object.keys(keKhai.files).length} tệp khớp mã băm, có master.key&#96;);
}

const traKhoa = (dir) =&gt; fs.copyFileSync('nha/secrets/master.key', &#96;&#36;{dir}/secrets/master.key&#96;);

kiem('lần 1: giải gói, quên khoá');
kiem('lần 2: giải gói + trả master.key', traKhoa);
kiem('lần 3: một tệp bị cắt cụt, một tệp mất', (dir) =&gt; {
  traKhoa(dir);
  fs.writeFileSync(&#96;&#36;{dir}/jobs/labflow-test/config.xml&#96;, '&lt;flow-defi');
  fs.rmSync(&#96;&#36;{dir}/jobs/labflow-test/nextBuildNumber&#96;);
});</code></pre>
<div class="out">== lần 1: giải gói, quên khoá
THIẾU  secrets/master.key (trả về từ chỗ cất riêng)
== lần 2: giải gói + trả master.key
ĐẠT: 7 tệp khớp mã băm, có master.key
== lần 3: một tệp bị cắt cụt, một tệp mất
KHÁC   jobs/labflow-test/config.xml
THIẾU  jobs/labflow-test/nextBuildNumber</div>
<p>Lần 1 cho thấy hệ quả của việc cất khoá riêng: quy trình phục hồi <em>phải có</em> bước trả khoá, và phải ghi bước đó vào runbook (sổ tay thao tác). Lần 3 bắt được tệp bị cắt cụt mà <code>ls</code> nhìn vẫn thấy "còn đó".</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "job sao lưu đêm nào cũng xanh, vậy là có bản sao lưu".</strong> Xanh chỉ nói rằng lệnh kết thúc không lỗi. Nó không nói gói có đủ tệp, có khoá, hay Jenkins khởi động được từ đó. Cách tránh: định kỳ phục hồi vào một Jenkins thử và đăng nhập. Sự cố GitLab.com ngày 31/01/2017 là bài học có thật: dữ liệu bị xoá nhầm trên máy cơ sở dữ liệu chính, và nhiều cơ chế sao lưu không hoạt động như mọi người tưởng.</p></div>

<h3>Chụp lúc nào để dữ liệu khớp nhau</h3>
<p>Jenkins ghi nhiều tệp liên quan nhau (<code>build.xml</code>, log, <code>nextBuildNumber</code>). Chép lúc đang ghi thì có thể được mỗi tệp một thời điểm. Có hai cách chắc:</p>
<ul>
<li><strong>Snapshot</strong> (ảnh chụp tức thời của ổ đĩa hay hệ tệp): tài liệu Jenkins nói cách này cho độ nhất quán cao nhất. Đội hạ tầng thường lo phần này.</li>
<li><strong>Dừng một lát rồi chép</strong>: hợp với lab và Jenkins nhỏ. Trước khi dừng, vào <strong>Manage Jenkins → Prepare for Shutdown</strong> (chuẩn bị tắt: không nhận build mới) và chờ build đang chạy xong.</li>
</ul>
<p>Script cho lab dựng ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a>, lưu <code>jgc-lab/b101/sao-luu-docker.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Sao lưu volume Jenkins của lab: dừng, chép, bật lại. Chạy trong jgc-lab/b101.
set -euo pipefail
umask 077

# --giu-dung: chép xong thì ĐỂ Jenkins dừng (dùng ngay trước khi nâng)
CHE_DO=&#36;{1:-}
if [[ -n $CHE_DO &amp;&amp; $CHE_DO != --giu-dung ]]; then
  echo "tham số lạ: $CHE_DO" &gt;&amp;2
  exit 2
fi

COMPOSE=../lab/compose.yaml
VOL=jgc-lab_jenkins_home
IMAGE=$(docker compose -f "$COMPOSE" config --images | grep '^jenkins/jenkins')
OUT="$PWD/sao-luu/$(date +%Y%m%d-%H%M%S)"
mkdir -p "$OUT/goi" "$OUT/khoa-cat-rieng"

echo "$IMAGE" &gt; "$OUT/goi/anh.txt"
docker compose -f "$COMPOSE" stop jenkins
trap 'docker compose -f "$COMPOSE" start jenkins' EXIT

docker run --rm --user root -v "$VOL:/src:ro" -v "$OUT:/out" --entrypoint bash "$IMAGE" -c '
  set -euo pipefail
  cd /src
  tar -czf /out/goi/jenkins-home.tgz &#92;
    --exclude=./war --exclude=./cache --exclude=./tools --exclude=./workspace &#92;
    --exclude="./plugins/*/*" --exclude=./secrets/master.key .
  cp secrets/master.key /out/khoa-cat-rieng/master.key
'
(cd "$OUT/goi" &amp;&amp; shasum -a 256 jenkins-home.tgz &gt; jenkins-home.tgz.sha256)
if [[ $CHE_DO == --giu-dung ]]; then
  trap - EXIT # chỉ tới đây khi mọi bước trên đã thành công
  echo "Jenkins vẫn đang DỪNG"
fi
echo "xong: $OUT"</code></pre>
<p>Chạy không tham số thì chép xong Jenkins tự bật lại: dùng cho sao lưu hằng ngày và cho bản thử. Thêm <code>--giu-dung</code> (giữ dừng) thì chép <em>thành công</em> xong Jenkins vẫn nằm yên: dùng ngay trước khi nâng thật. Chép lỗi thì ở cả hai chế độ Jenkins đều được bật lại.</p>
<p>Script ghi tên ảnh vào <code>anh.txt</code> và mã băm của gói: đó là tờ kê khai tối thiểu. Danh sách phiên bản plugin thì lấy qua API <em>trước khi</em> chạy script (lệnh <code>curl</code> ở phần so trước và sau), cất cạnh gói.</p>
<p>Máy soạn kiểm cú pháp bằng <code>shellcheck</code> (trình soát lỗi script) và <code>bash -n</code>, không chạy Docker:</p>
<div class="out">shellcheck sao-luu-docker.sh: sạch
bash -n sao-luu-docker.sh: cú pháp đúng
shellcheck 04-so-sanh.sh: sạch
bash -n 04-so-sanh.sh: cú pháp đúng</div>
<p>Nhánh dừng/bật được chạy thử bằng một lệnh <code>docker</code> <strong>giả</strong> (script nhỏ chỉ in ra nó được gọi làm gì, tệp <code>09-thu-giu-dung.sh</code> của bài). Nó kiểm luồng điều khiển, không kiểm việc chép volume thật:</p>
<div class="out">== không tham số
  [docker giả] stop jenkins
  [docker giả] chép xong
xong: (thư mục sao lưu)
  [docker giả] start jenkins
  mã thoát: 0
== --giu-dung, chép được
  [docker giả] stop jenkins
  [docker giả] chép xong
Jenkins vẫn đang DỪNG
xong: (thư mục sao lưu)
  mã thoát: 0
== --giu-dung, chép lỗi
  [docker giả] stop jenkins
  [docker giả] chép LỖI
  [docker giả] start jenkins
  mã thoát: 1
== gõ nhầm tham số
tham số lạ: --giu-dun
  mã thoát: 2</div>
<pre><code class="language-bash">cd jgc-lab/b101
bash sao-luu-docker.sh
ls sao-luu/*/goi sao-luu/*/khoa-cat-rieng</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không được dùng Docker) — trên máy bạn, cần thấy:</strong> chạy không tham số như trên, Jenkins dừng rồi tự bật lại, kể cả khi bước chép lỗi (nhờ <code>trap</code>: lệnh được hẹn chạy khi script thoát). Thư mục <code>goi/</code> có <code>jenkins-home.tgz</code>, tệp <code>.sha256</code>, <code>anh.txt</code>; <code>khoa-cat-rieng/</code> có <code>master.key</code>. <strong>Đạt khi:</strong> <code>tar -tzf</code> gói đó không liệt kê <code>master.key</code> hay <code>workspace/</code>.</p></div>
<div class="callout danger"><p><strong>Gói sao lưu là một cái két.</strong> Nó chứa bí mật đã mã hoá, cấu hình job, danh sách người dùng. Đừng đưa vào Git, đừng gửi qua chat. Hai thư mục trong script chỉ là chỗ tạm: chuyển chúng tới hai nơi khác nhau.</p></div>

<h3>Kênh LTS: chọn bản nào</h3>
<p>Jenkins phát hành hai kênh. <strong>Weekly</strong> (bản hằng tuần) có tính năng mới sớm nhất. <strong>LTS</strong> (Long-Term Support, bản hỗ trợ dài) chỉ nhận sửa lỗi và bảo mật quan trọng, nên đội dùng cho production (môi trường thật). Theo trang LTS: khoảng 12 tuần một lần, cộng đồng chọn một bản weekly gần đó làm <strong>baseline</strong> (bản gốc); mỗi baseline có ba bản nhỏ <code>.1</code>, <code>.2</code>, <code>.3</code> cách nhau theo chu kỳ 4 tuần.</p>
<table>
<thead><tr><th>Nhìn số</th><th>Nghĩa</th><th>Tag ảnh Docker</th></tr></thead>
<tbody>
<tr><td><code>2.580</code> (hai phần)</td><td>weekly</td><td><code>latest</code> thuộc kênh weekly</td></tr>
<tr><td><code>2.580.3</code> (ba phần)</td><td>LTS: baseline 2.580, bản nhỏ 3</td><td><code>2.580.3-jdk21</code> (ghim đúng bản)</td></tr>
</tbody>
</table>
<p>Hướng dẫn nâng cấp (<strong>upgrade guide</strong>) của Jenkins viết theo từng bước. Nhảy qua nhiều dòng LTS thì phải đọc <em>mọi</em> mục ở giữa. Thêm một cửa nữa là Java: từ LTS 2.555.1, controller chỉ chạy với Java 21 hoặc 25. Yêu cầu này áp cho cả agent (máy chạy build) và máy khách CLI (công cụ dòng lệnh). JDK dùng để build ứng dụng của bạn là chuyện riêng.</p>
<p><code>03-lts.mjs</code> biến mấy luật đó thành câu trả lời cho một lần nâng:</p>
<pre><code class="language-javascript">// Đọc số phiên bản: đang ở đâu, cách đích mấy dòng LTS, phải đọc hướng dẫn nào
// Ngày phát hành chép tay từ jenkins.io/changelog-stable (đọc ngày 09/12/2026)
const lts = {
  '2.541.1': '2026-01-21', '2.541.2': '2026-02-18', '2.541.3': '2026-03-18',
  '2.555.1': '2026-04-15', '2.555.2': '2026-05-13', '2.555.3': '2026-06-10',
  '2.568.1': '2026-07-08', '2.568.2': '2026-08-05', '2.568.3': '2026-09-02',
  '2.580.1': '2026-09-30', '2.580.2': '2026-10-28', '2.580.3': '2026-11-25',
};
const kenh = (v) =&gt; (v.split('.').length === 3 ? 'LTS' : 'weekly');
const dong = (v) =&gt; v.split('.').slice(0, 2).join('.');
const cacDong = [...new Set(Object.keys(lts).map(dong))];

function keHoach(hienTai, dich, java) {
  console.log(&#96;== &#36;{hienTai} (Java &#36;{java}) -&gt; &#36;{dich}&#96;);
  if (kenh(hienTai) === 'weekly') console.log('  đang ở kênh weekly: chỉ chuyển sang LTS có baseline LỚN HƠN số này');
  const qua = cacDong.slice(cacDong.indexOf(dong(hienTai)) + 1, cacDong.indexOf(dong(dich)) + 1);
  console.log(&#96;  số dòng LTS phải đi qua: &#36;{qua.length}&#96;);
  for (const d of qua) console.log(&#96;  đọc https://www.jenkins.io/doc/upgrade-guide/&#36;{d}&#96;);
  const [a, b] = [lts[hienTai], lts[dich]].map(Date.parse);
  console.log(&#96;  khoảng cách giữa hai bản: &#36;{Math.round((b - a) / 86400000)} ngày&#96;);
  // jenkins.io: từ LTS 2.555.1 trở đi controller cần Java 21 hoặc 25
  const canJava21 = cacDong.indexOf(dong(dich)) &gt;= cacDong.indexOf('2.555');
  if (canJava21 &amp;&amp; java &lt; 21) console.log('  CHẶN: bản đích cần Java 21 hoặc 25 cho controller và mọi agent');
}

console.log('2.580 là kênh', kenh('2.580'), '| 2.580.3 là kênh', kenh('2.580.3'));
keHoach('2.541.2', '2.580.3', 17);
keHoach('2.568.3', '2.580.3', 21);</code></pre>
<div class="out">2.580 là kênh weekly | 2.580.3 là kênh LTS
== 2.541.2 (Java 17) -&gt; 2.580.3
  số dòng LTS phải đi qua: 3
  đọc https://www.jenkins.io/doc/upgrade-guide/2.555
  đọc https://www.jenkins.io/doc/upgrade-guide/2.568
  đọc https://www.jenkins.io/doc/upgrade-guide/2.580
  khoảng cách giữa hai bản: 280 ngày
  CHẶN: bản đích cần Java 21 hoặc 25 cho controller và mọi agent
== 2.568.3 (Java 21) -&gt; 2.580.3
  số dòng LTS phải đi qua: 1
  đọc https://www.jenkins.io/doc/upgrade-guide/2.580
  khoảng cách giữa hai bản: 84 ngày</div>
<p>Trường hợp đầu bị chặn ở Java: nâng controller mà quên agent thì agent không nối lại được, build xếp hàng mãi. Bảng ngày trong script là ảnh chụp ngày 09/12/2026; lúc bạn học hãy mở changelog xem bản mới hơn.</p>
<p><strong>Nếu</strong> đang ở bản rất cũ và có advisory (thông báo bảo mật) khẩn thì sao? Ví dụ thật đã học ở bài 5.3 là CVE-2024-23897 (đọc tệp tuỳ ý qua CLI). Khi đó có hai việc song song: chặn tạm theo advisory ngay, và lên lịch nâng. Đừng nhảy mù qua nhiều dòng trong lúc hoảng.</p>

<h3>Thử nâng cấp trên bản sao, không cho nó chạm ra ngoài</h3>
<p>Bản sao mang <em>bí mật thật</em> và job thật. Một job có lịch trong bản sao có thể deploy lên production. Bài 5.3 dùng Prepare for Shutdown để chặn build mới. Bài này thêm một lớp: đặt Jenkins thử vào <strong>mạng internal</strong> (mạng Docker không có đường ra ngoài). Nginx đứng giữa làm cửa vào để bạn vẫn mở được bằng trình duyệt.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Trình duyệt của bạn</div><div class="lz-nsub">127.0.0.1:8082</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">cua-vao (nginx)</div><div class="lz-nsub">Đứng ở cả hai mạng, chỉ chuyển tiếp vào trong.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">jenkins-thu</div><div class="lz-nsub">Chỉ ở mạng co-lap: không gọi được SSH, webhook, registry hay Internet.</div></div></div>
</div>
<p><code>nang-cap-thu.compose.yaml</code>:</p>
<pre><code class="language-yaml">name: jgc-thu
services:
  jenkins-thu:
    image: jenkins/jenkins:2.580.3-jdk21
    environment:
      TRY_UPGRADE_IF_NO_MARKER: "true"
      PLUGINS_FORCE_UPGRADE: "true"
    volumes:
      - jgc-thu_home:/var/jenkins_home
    networks: [co-lap]

  cua-vao:
    image: nginx:1.28-alpine
    depends_on: [jenkins-thu]
    ports:
      - "127.0.0.1:8082:80"
    volumes:
      - ./cua-vao.conf:/etc/nginx/conf.d/default.conf:ro
    networks: [co-lap, ra-may]

volumes:
  jgc-thu_home:
    external: true

networks:
  co-lap:
    internal: true
  ra-may: {}</code></pre>
<p><code>cua-vao.conf</code>:</p>
<pre><code class="language-text">server {
  listen 80;
  location / {
    proxy_pass http://jenkins-thu:8080;
    proxy_set_header Host $http_host;
  }
}</code></pre>
<p>Hai biến <code>TRY_UPGRADE_IF_NO_MARKER</code> và <code>PLUGINS_FORCE_UPGRADE</code> đã giải thích ở bài 5.3: nâng thật phải dùng đúng thiết lập đã thử. Soát tệp trước khi bật, bằng <code>07-soi-compose.mjs</code> (cần <code>npm i js-yaml@4</code>):</p>
<pre><code class="language-javascript">// Đọc tệp Compose của bản thử: Jenkins có đường ra ngoài không, ảnh có ghim không
import fs from 'node:fs';
import yaml from 'js-yaml';

const c = yaml.load(fs.readFileSync(new URL('nang-cap-thu.compose.yaml', import.meta.url), 'utf8'));
console.log('khoá cấp cao:', Object.keys(c).join(', '));
for (const [ten, s] of Object.entries(c.services)) {
  const raNgoai = (s.networks ?? ['default']).some((n) =&gt; !c.networks[n]?.internal);
  const ghim = /:&#92;d+&#92;.&#92;d+/.test(s.image);
  console.log(&#96;&#36;{ten.padEnd(12)} ảnh ghim: &#36;{ghim ? 'có' : 'KHÔNG'} | có mạng đi ra: &#36;{raNgoai ? 'có' : 'không'} | mở cổng: &#36;{(s.ports ?? ['không']).join(' ')}&#96;);
}</code></pre>
<div class="out">khoá cấp cao: name, services, volumes, networks
jenkins-thu  ảnh ghim: có | có mạng đi ra: không | mở cổng: không
cua-vao      ảnh ghim: có | có mạng đi ra: có | mở cổng: 127.0.0.1:8082:80</div>
<p>Bước quan trọng: nạp dữ liệu cho bản thử <em>từ chính gói sao lưu</em>, không chép thẳng volume đang chạy. Một công đôi việc: vừa thử nâng cấp, vừa diễn tập phục hồi.</p>
<p>Trước khi giải, <strong>kiểm mã băm</strong> của gói với tệp <code>.sha256</code> mà script đã ghi. Chỉ giải khi thấy <code>jenkins-home.tgz: OK</code>. Dấu <code>&amp;&amp;</code> trong khối lệnh dưới làm việc đó thay bạn: kiểm hỏng thì các lệnh nối sau không chạy. Đây là kết quả chạy thật trên gói giả của Chạy thử 1, một lần lành, một lần cố ý cắt cụt:</p>
<div class="out">== gói lành
jenkins-home.tgz: OK
-&gt; được giải gói
== gói bị cắt cụt
jenkins-home.tgz: FAILED
shasum: WARNING: 1 computed checksum did NOT match
-&gt; DỪNG, không giải gói</div>
<pre><code class="language-bash">cd jgc-lab/b101
B="$PWD/sao-luu/THAY-BANG-THU-MUC-CUA-BAN"
docker volume create jgc-thu_home
(cd "$B/goi" &amp;&amp; shasum -a 256 -c jenkins-home.tgz.sha256) &amp;&amp;
docker run --rm --user root -v jgc-thu_home:/dst -v "$B:/in:ro" &#92;
  --entrypoint bash jenkins/jenkins:2.580.3-jdk21 -c '
    set -e
    tar -xzf /in/goi/jenkins-home.tgz -C /dst
    cp /in/khoa-cat-rieng/master.key /dst/secrets/master.key
    chown -R jenkins:jenkins /dst' &amp;&amp;
docker compose -f nang-cap-thu.compose.yaml up -d
docker compose -f nang-cap-thu.compose.yaml logs -f jenkins-thu</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không được dùng Docker) — trên máy bạn, cần thấy:</strong> log đi tới dòng báo Jenkins đã sẵn sàng; <code>127.0.0.1:8082</code> đăng nhập được bằng tài khoản cũ; danh sách job đủ; agent ở trạng thái offline (đúng, vì mạng bị cô lập). Lab đang ở 2.580.3: nếu changelog có bản mới hơn, đổi tag trong tệp Compose; nếu chưa có, vẫn làm để diễn tập phục hồi. <strong>Đạt khi:</strong> đăng nhập được và <code>docker compose -f nang-cap-thu.compose.yaml exec jenkins-thu curl -sS -m 5 https://www.jenkins.io</code> báo lỗi (không có đường ra).</p></div>

<h3>"Khởi động được" chưa phải là đạt: so trước và sau</h3>
<p>Lấy danh sách plugin ở bản gốc và bản thử qua API (token là mã thay mật khẩu, tạo trong trang tài khoản; đừng ghi vào tệp):</p>
<pre><code class="language-bash">Q='pluginManager/api/json?tree=plugins[shortName,version,active]'
curl -s -g -u "$JENKINS_USER:$JENKINS_TOKEN" "http://127.0.0.1:8080/$Q" &gt; truoc.json
curl -s -g -u "$JENKINS_USER:$JENKINS_TOKEN" "http://127.0.0.1:8082/$Q" &gt; sau.json</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Jenkins) — trên máy bạn, cần thấy:</strong> hai tệp JSON có mảng <code>plugins</code>. <strong>Đạt khi:</strong> <code>jq '.plugins | length' truoc.json sau.json</code> in ra hai con số lớn hơn 0.</p></div>
<p>Để tập phần so sánh ngay, dùng hai tệp <em>dữ liệu giả</em>. <code>truoc.json</code> và <code>sau.json</code>:</p>
<pre><code class="language-json">{ "plugins": [
  { "shortName": "git", "version": "5.7.0", "active": true },
  { "shortName": "workflow-aggregator", "version": "600.v1", "active": true },
  { "shortName": "mau-plugin-cu", "version": "1.2", "active": true },
  { "shortName": "mailer", "version": "500.v1", "active": true }
] }</code></pre>
<pre><code class="language-json">{ "plugins": [
  { "shortName": "git", "version": "5.11.0", "active": true },
  { "shortName": "workflow-aggregator", "version": "608.v2", "active": true },
  { "shortName": "mau-plugin-cu", "version": "1.2", "active": false },
  { "shortName": "script-security", "version": "1400.v3", "active": true }
] }</code></pre>
<p><code>04-so-sanh.sh</code> (cần <code>jq</code>, công cụ đọc JSON):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# So danh sách plugin TRƯỚC và SAU khi nâng, từ hai tệp JSON dạng của API pluginManager
set -euo pipefail
cd "$(dirname "$0")"

phang() {
  jq -r '.plugins[] | "&#92;(.shortName) &#92;(.version) &#92;(if .active then "chay" else "KHONG-NAP" end)"' "$1" | sort
}

echo "-- khác nhau (&lt; trước, &gt; sau) --"
diff &lt;(phang truoc.json) &lt;(phang sau.json) || true

echo "-- plugin KHÔNG nạp được sau khi nâng --"
jq -r '[.plugins[] | select(.active | not) | .shortName] | if length == 0 then "không có" else .[] end' sau.json

echo "-- plugin biến mất --"
comm -23 &lt;(jq -r '.plugins[].shortName' truoc.json | sort) &lt;(jq -r '.plugins[].shortName' sau.json | sort)</code></pre>
<div class="out">-- khác nhau (&lt; trước, &gt; sau) --
1,4c1,4
&lt; git 5.7.0 chay
&lt; mailer 500.v1 chay
&lt; mau-plugin-cu 1.2 chay
&lt; workflow-aggregator 600.v1 chay
---
&gt; git 5.11.0 chay
&gt; mau-plugin-cu 1.2 KHONG-NAP
&gt; script-security 1400.v3 chay
&gt; workflow-aggregator 608.v2 chay
-- plugin KHÔNG nạp được sau khi nâng --
mau-plugin-cu
-- plugin biến mất --
mailer</div>
<p>Hai dòng cuối là hai kiểu hỏng khác nhau. Plugin <em>còn đó nhưng không nạp</em> thì job dùng nó sẽ gãy. Plugin <em>biến mất</em> thì phải hỏi ai gỡ và vì sao. Sau danh sách plugin, chạy vài pipeline đại diện trên một agent thử: một job test, một job dùng credential, một job dùng shared library.</p>

<h3>Kế hoạch quay lui: vì sao "đổi lại ảnh cũ" không đủ</h3>
<p>Trang LTS của Jenkins nói: do cách Jenkins lưu dữ liệu bên trong, người dùng nói chung nâng lên được nhưng không hạ xuống được. Thêm nữa, ảnh Docker chỉ chép <em>thêm và nâng</em> plugin vào volume, không hạ. Vậy đổi ảnh về cũ mà giữ volume là ghép lõi cũ với dữ liệu và plugin mới.</p>
<p>Đường lùi chắc là <strong>ảnh cũ + volume phục hồi từ bản sao lưu</strong>. Nhưng nó có một cái giá ít người nghĩ tới: số build cũng quay về quá khứ.</p>
<pre><code class="language-javascript">// Ba cách "quay lui" sau một lần nâng hỏng
console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo README jenkinsci/docker (không hạ plugin) và jenkins.io/download/lts (không hạ cấp dữ liệu)');

const so = (v) =&gt; v.split('.').map(Number);
const lonHon = (a, b) =&gt; {
  const [x, y] = [so(a), so(b)];
  for (let i = 0; i &lt; 3; i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) &gt; (y[i] ?? 0);
  return false;
};

// Trạng thái GIẢ: plugin "vi-du" bản mới đòi lõi tối thiểu 2.580.1
const loiToiThieu = { 'vi-du@1.0': '2.541.1', 'vi-du@2.0': '2.580.1' };
const banSaoLuu = { loi: '2.568.3', plugin: 'vi-du@1.0', soBuildKe: 42 };
const sauNang = { loi: '2.580.3', plugin: 'vi-du@2.0', soBuildKe: 45 };
const tagDaDay = ['labflow:42', 'labflow:43', 'labflow:44']; // đẩy lên registry SAU khi nâng

function xet(ten, trangThai) {
  const can = loiToiThieu[trangThai.plugin];
  const napDuoc = !lonHon(can, trangThai.loi);
  console.log(&#96;== &#36;{ten}&#96;);
  console.log(&#96;  lõi &#36;{trangThai.loi}, plugin &#36;{trangThai.plugin} -&gt; &#36;{napDuoc ? 'plugin nạp được' : &#96;HỎNG: plugin đòi lõi &gt;= &#36;{can}&#96;}&#96;);
  const tag = &#96;labflow:&#36;{trangThai.soBuildKe}&#96;;
  console.log(&#96;  build kế tiếp #&#36;{trangThai.soBuildKe}, sẽ đẩy &#36;{tag}&#36;{tagDaDay.includes(tag) ? '  &lt;- TRÙNG tag đã đẩy' : ''}&#96;);
}

xet('A: chỉ đổi ảnh về bản cũ, giữ volume', { ...sauNang, loi: '2.568.3' });
xet('B: ảnh cũ + volume phục hồi từ bản sao lưu', banSaoLuu);
xet('C: như B, rồi đặt nextBuildNumber vượt số đã dùng', { ...banSaoLuu, soBuildKe: sauNang.soBuildKe });</code></pre>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo README jenkinsci/docker (không hạ plugin) và jenkins.io/download/lts (không hạ cấp dữ liệu)
== A: chỉ đổi ảnh về bản cũ, giữ volume
  lõi 2.568.3, plugin vi-du@2.0 -&gt; HỎNG: plugin đòi lõi &gt;= 2.580.1
  build kế tiếp #45, sẽ đẩy labflow:45
== B: ảnh cũ + volume phục hồi từ bản sao lưu
  lõi 2.568.3, plugin vi-du@1.0 -&gt; plugin nạp được
  build kế tiếp #42, sẽ đẩy labflow:42  &lt;- TRÙNG tag đã đẩy
== C: như B, rồi đặt nextBuildNumber vượt số đã dùng
  lõi 2.568.3, plugin vi-du@1.0 -&gt; plugin nạp được
  build kế tiếp #45, sẽ đẩy labflow:45</div>
<p>Ở phương án B, build mới lại mang số 42 và đẩy đè lên <code>labflow:42</code> đã có trong registry (kho ảnh). Ai đó "lùi về bản 42" sẽ nhận một ảnh khác. Hai cách phòng: gắn tag theo <strong>SHA</strong> (mã định danh commit) thay vì chỉ số build; hoặc khi Jenkins đang dừng, đặt <code>nextBuildNumber</code> của job vượt số đã dùng. cuongthai.com cũng đã học bài tương tự về việc chốt SHA: ngày 23/09/2026 script deploy đẩy <code>HEAD</code> lúc đẩy chứ không phải commit đã deploy, làm 26 commit chưa deploy lọt lên GitHub.</p>
<p><code>06-rpo.mjs</code> tính hai con số mà người duyệt sẽ hỏi. <strong>RPO</strong> (Recovery Point Objective: chấp nhận mất dữ liệu tối đa bao lâu) và <strong>RTO</strong> (Recovery Time Objective: chấp nhận ngừng tối đa bao lâu). Mọi đầu vào là giả định, hãy thay bằng số của bạn:</p>
<pre><code class="language-javascript">// Phép tính nháp: mất bao nhiêu việc, ngừng bao lâu. MỌI con số đầu vào là GIẢ ĐỊNH
const gioGiuaHaiBanSaoLuu = 24;
const buildMoiGio = 6;
const phut = { 'phát hiện và quyết định quay lui': 30, 'tải gói và giải': 20, 'trả master.key, đổi ảnh, khởi động': 10, 'kiểm bằng job mẫu': 15 };

console.log(&#96;RPO xấu nhất: &#36;{gioGiuaHaiBanSaoLuu} giờ ≈ &#36;{gioGiuaHaiBanSaoLuu * buildMoiGio} build mất khỏi lịch sử&#96;);
console.log(&#96;nếu sao lưu NGAY TRƯỚC khi nâng, quay lui sau 2 giờ: ≈ &#36;{2 * buildMoiGio} build&#96;);
for (const [viec, m] of Object.entries(phut)) console.log(&#96;  &#36;{String(m).padStart(3)} phút  &#36;{viec}&#96;);
console.log(&#96;RTO ước lượng: &#36;{Object.values(phut).reduce((a, b) =&gt; a + b, 0)} phút&#96;);</code></pre>
<div class="out">RPO xấu nhất: 24 giờ ≈ 144 build mất khỏi lịch sử
nếu sao lưu NGAY TRƯỚC khi nâng, quay lui sau 2 giờ: ≈ 12 build
   30 phút  phát hiện và quyết định quay lui
   20 phút  tải gói và giải
   10 phút  trả master.key, đổi ảnh, khởi động
   15 phút  kiểm bằng job mẫu
RTO ước lượng: 75 phút</div>
<p>Rút ra: sao lưu <em>ngay trước</em> khi nâng làm số build mất giảm mạnh. Còn RTO chỉ đúng khi bạn đã bấm giờ một lần diễn tập thật.</p>
<table>
<thead><tr><th>Mục trong phiếu nâng cấp</th><th>Ví dụ điền</th></tr></thead>
<tbody>
<tr><td>Từ bản → tới bản</td><td>2.568.3 → 2.580.3, Java 21 giữ nguyên</td></tr>
<tr><td>Lý do</td><td>Mã advisory, hoặc nâng định kỳ</td></tr>
<tr><td>Đã thử ở đâu</td><td>Bản sao cô lập, kết quả so plugin, job mẫu</td></tr>
<tr><td>Giờ làm và người báo</td><td>Tối thứ Ba, báo đội trước một ngày</td></tr>
<tr><td>Tiêu chí đạt</td><td>Đăng nhập được, agent online, 3 job mẫu xanh</td></tr>
<tr><td>Hạn quyết định</td><td>Sau 45 phút chưa đạt thì lùi</td></tr>
<tr><td>Cách lùi</td><td>Ảnh cũ + gói vừa chụp + master.key; chỉnh nextBuildNumber</td></tr>
</tbody>
</table>
<p>Tên người quyết định lùi phải ghi rõ. Không có tên thì lúc 1 giờ sáng ai cũng "thử thêm một cách nữa". Làm vào đầu tuần, đừng chiều thứ Sáu, trừ khi advisory buộc phải làm ngay. Cũng đừng trộn nâng cấp với chuyển máy: tài liệu sao lưu dẫn lời khuyên của người làm khôi phục thảm hoạ là không nâng cấp trong lúc đang phục hồi.</p>
<h4>Nâng thật trên lab: đừng để Jenkins cũ chạy lại sau lúc chụp</h4>
<p>Prepare for Shutdown <em>không còn</em> sau khi Jenkins khởi động lại. Nếu script tự bật Jenkins cũ lên, thì cron (lịch hẹn giờ), webhook (tín hiệu từ máy chủ Git) và build trong hàng đợi lại chạy được. Gói lúc đó không còn là trạng thái "ngay trước khi nâng": lùi về nó sẽ mất các build chạy sau mốc chụp và có thể trùng tag. Vì vậy dùng <code>--giu-dung</code>:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Ghi danh sách plugin</span><span class="lz-d">Tạo <code>truoc.json</code> khi Jenkins còn chạy.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Prepare for Shutdown</span><span class="lz-d">Chờ build đang chạy xong.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Sao lưu, giữ dừng</span><span class="lz-d"><code>sao-luu-docker.sh --giu-dung</code></span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Sửa compose.yaml</span><span class="lz-d">Ảnh mới và hai biến đã thử.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Dựng ảnh mới</span><span class="lz-d"><code>up -d jenkins</code></span></div>
</div>
<pre><code class="language-bash">cd jgc-lab/b101
bash sao-luu-docker.sh --giu-dung</code></pre>
<p>Chỉ đi tiếp khi thấy <code>Jenkins vẫn đang DỪNG</code> và <code>xong: …</code>. <em>Sau đó</em> mới sửa dòng <code>image:</code> của dịch vụ <code>jenkins</code> trong <code>lab/compose.yaml</code> (kèm hai biến môi trường đã thử). Sửa trước thì <code>anh.txt</code> sẽ ghi nhầm ảnh mới. Rồi đi thẳng sang dựng dịch vụ đó, không <code>start</code> lại bản cũ:</p>
<pre><code class="language-bash">cd ../lab
docker compose up -d jenkins
docker compose logs -f jenkins</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không được dùng Docker) — trên máy bạn, cần thấy:</strong> chỉ container <code>jenkins</code> được tạo lại, volume giữ nguyên; trang web báo đúng bản đích. <strong>Đạt khi:</strong> agent online và job mẫu xanh. Không đạt tới hạn quyết định thì lùi theo các bước dưới đây. Nếu bỏ cuộc <em>trước</em> lệnh <code>up -d</code>, chỉ cần <code>docker compose start jenkins</code> để bật lại container cũ, rồi trả <code>compose.yaml</code> về như trước.</p></div>
<h4>Lùi từng bước: volume mới, ảnh cũ</h4>
<p>Volume hỏng được giữ nguyên để điều tra. Ta tạo một volume <em>mới</em> bên cạnh, đổ gói vào đó, rồi bảo Compose dùng nó:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">✗</span><div class="lz-nbody"><div class="lz-ntitle">jgc-lab_jenkins_home</div><div class="lz-nsub">Volume đã nâng, hỏng. Để yên, không xoá.</div></div></div>
<div class="lz-node"><span class="lz-badge">✓</span><div class="lz-nbody"><div class="lz-ntitle">jgc-lab_jenkins_home_lui</div><div class="lz-nsub">Volume mới: gói chụp trước khi nâng + master.key. Compose trỏ sang đây.</div></div></div>
</div>
<p><strong>Bước 1 — dừng bản hỏng, tạo volume, kiểm mã băm, nạp gói.</strong> <code>B</code> là thư mục sao lưu chụp ngay trước khi nâng:</p>
<pre><code class="language-bash">cd jgc-lab/b101
B="$PWD/sao-luu/THAY-BANG-THU-MUC-CUA-BAN"
IMG=$(cat "$B/goi/anh.txt"); echo "$IMG"
docker compose -f ../lab/compose.yaml stop jenkins
docker volume create jgc-lab_jenkins_home_lui
(cd "$B/goi" &amp;&amp; shasum -a 256 -c jenkins-home.tgz.sha256) &amp;&amp;
docker run --rm --user root -v jgc-lab_jenkins_home_lui:/dst -v "$B:/in:ro" &#92;
  --entrypoint bash "$IMG" -c '
    set -e
    tar -xzf /in/goi/jenkins-home.tgz -C /dst
    cp /in/khoa-cat-rieng/master.key /dst/secrets/master.key
    chown -R jenkins:jenkins /dst'</code></pre>
<p>Phải thấy <code>jenkins-home.tgz: OK</code>. Thấy <code>FAILED</code> thì dừng ở đây và tìm bản sao khác của gói.</p>
<p><strong>Bước 2 — sửa <code>lab/compose.yaml</code>.</strong> Đổi dòng <code>image:</code> thành đúng dòng <code>echo</code> vừa in từ <code>anh.txt</code>, bỏ hai biến môi trường đã thêm lúc nâng, và sửa khối <code>volumes:</code> ở <em>cuối tệp</em>. Các dòng khác giữ nguyên, kể cả dòng <code>- jenkins_home:/var/jenkins_home</code> trong dịch vụ:</p>
<pre><code class="language-yaml">services:
  jenkins:
    image: jenkins/jenkins:2.580.3-jdk21   # chép từ anh.txt của bạn

volumes:
  jenkins_home:
    name: jgc-lab_jenkins_home_lui
    external: true
  runner_config:</code></pre>
<p><code>jenkins_home:</code> là tên gọi <em>bên trong</em> tệp Compose. <code>name:</code> là tên volume <em>thật</em> trên máy. <code>external: true</code> nghĩa là "volume này đã có sẵn, đừng tự tạo". Đoạn trên chỉ trích những dòng liên quan, đừng dán đè cả tệp.</p>
<p><strong>Bước 3 — bật lại.</strong> Nếu bản mới đã kịp chạy build và đẩy ảnh, đặt <code>nextBuildNumber</code> trong volume mới vượt số đã dùng <em>trước</em> lệnh này (phương án C ở trên):</p>
<pre><code class="language-bash">cd ../lab
docker compose up -d jenkins
docker inspect -f '{{range .Mounts}}{{.Name}}{{end}}' "$(docker compose ps -q jenkins)"</code></pre>
<p><strong>Bước 4 — sửa script sao lưu.</strong> <code>sao-luu-docker.sh</code> đang ghi cứng <code>VOL=jgc-lab_jenkins_home</code>. Không sửa thì từ nay nó sao lưu nhầm volume hỏng mà vẫn báo <code>xong</code>. Đổi dòng đó thành:</p>
<pre><code class="language-bash">VOL=jgc-lab_jenkins_home_lui</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không được dùng Docker) — trên máy bạn, cần thấy:</strong> lệnh <code>inspect</code> in <code>jgc-lab_jenkins_home_lui</code>; trang web báo bản cũ. <strong>Đạt khi:</strong> đăng nhập được, agent online, job mẫu xanh, và dòng <code>VOL=</code> trong script đã đổi.</p></div>
<p>Về deploy ứng dụng (không phải nâng Jenkins), đường lùi đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-9-3-rollback">GitHub Actions 9.3</a>.</p>

<h3>Với cuongthai.com thì sao</h3>
<p>cuongthai.com chạy một VPS + Compose + script <code>deploy-nha.sh</code>, GitHub Actions lo phần lint/typecheck. Không có máy chủ CI tự vận hành, nên không có JENKINS_HOME để sao lưu. Cái đang đáng giữ là cơ sở dữ liệu và tệp bí mật <code>.env</code> trên VPS. Chỉ khi cần Jenkins (khách hàng yêu cầu, mạng nội bộ, nhiều đội dùng chung) thì mới đáng gánh việc trong bài này. Đó là chi phí thật khi chọn công cụ tự host (tự cài, tự vận hành).</p>
<p><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-2-jcasc">JCasC (bài 5.2)</a> giúp phần cấu hình nằm trong Git, nhưng không thay sao lưu: lịch sử build, khoá trong <code>secrets/</code> và những gì bấm tay vẫn chỉ có trong JENKINS_HOME.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Ảnh Jenkins ghim đúng bản LTS trong Git; nâng là một merge request có diff và phiếu.</li>
<li>Sao lưu chạy theo lịch, đưa ra khỏi máy, mã hoá, ít người đọc được; có cảnh báo khi <em>không</em> có gói mới.</li>
<li>Diễn tập phục hồi định kỳ, ghi lại thời gian đo được.</li>
<li>Nâng theo nhịp LTS để mỗi lần nhảy ngắn; vá bảo mật làm theo advisory.</li>
<li>Có người dùng plugin thinBackup (tài liệu nói đây là plugin sao lưu còn được bảo trì); đội khác dùng snapshot của hạ tầng.</li>
<li>Intern tuần đầu thường được giao: đọc upgrade guide và tóm tắt phần ảnh hưởng, lập bảng plugin trước/sau, chạy job mẫu trên bản thử. Không tự bấm nâng production.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1 (intern). "Sao lưu Jenkins thì giữ gì?"</strong> Trả lời mẫu: "JENKINS_HOME: cấu hình, jobs, plugin, secrets; bỏ workspace, war, cache; master.key cất riêng." Đào sâu: "Vì sao riêng?" — vì có nó cùng khoá dữ liệu là giải mã được bí mật. Lỗi hay gặp: "chỉ cần giữ Jenkinsfile vì đã ở Git".</p>
<p><strong>2 (fresher). "LTS khác weekly ra sao?"</strong> Mẫu: "Weekly ra tính năng sớm; LTS chọn baseline khoảng 12 tuần, chỉ nhận sửa quan trọng, hợp production." Đào sâu: "Vậy nâng một năm một lần có ổn không?" — không, bước nhảy dài, nhiều thứ đổi cùng lúc. Lỗi hay gặp: "LTS nghĩa là không cần nâng".</p>
<p><strong>3 (1–2 năm). "Nâng xong thì hỏng, bạn làm gì?"</strong> Mẫu: "Theo phiếu: đến hạn quyết định thì dừng, dựng ảnh cũ với volume phục hồi từ gói chụp ngay trước khi nâng." Đào sâu: "Sao không chỉ đổi ảnh?" — dữ liệu và plugin đã đổi, không được hỗ trợ hạ. Lỗi hay gặp: quên số build và tag ảnh bị trùng.</p>
<p><strong>4 (3+ năm). "Làm sao giảm thời gian ngừng và rủi ro khi vận hành Jenkins?"</strong> Mẫu: "Ảnh ghim, ít plugin, JCasC, diễn tập tự động, đo RPO/RTO, tách nhiều controller theo đội nếu cần." Đào sâu: "Chạy hai controller cùng một JENKINS_HOME được không?" — không nên: hai tiến trình cùng ghi một thư mục sẽ dẫm lên nhau. Lỗi hay gặp: hứa "không ngừng giây nào" mà chưa đo.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>00-dung-nha.mjs</code>, <code>01-sao-luu.mjs</code>, <code>02-kiem-phuc-hoi.mjs</code>. Thêm lần kiểm thứ tư: xoá <code>secrets/hudson.util.Secret</code> sau khi giải, xem có bị bắt không.</li>
<li>Trong <code>03-lts.mjs</code>, thêm lời gọi cho cặp bản của một Jenkins giả định ở dự án: 2.555.3 (Java 21) → 2.580.3.</li>
<li>Nếu có Docker và lab 0.1: chạy <code>sao-luu-docker.sh</code>, dựng bản thử cô lập, đăng nhập, rồi dọn bằng <code>docker compose -f nang-cap-thu.compose.yaml down &amp;&amp; docker volume rm jgc-thu_home</code>.</li>
<li>Viết phiếu nâng cấp một trang theo bảng ở trên cho Jenkins lab của bạn.</li>
</ol><p><strong>Đạt khi:</strong> lần kiểm thứ tư in dòng <code>THIẾU  secrets/hudson.util.Secret</code>; bước 2 in <code>số dòng LTS phải đi qua: 2</code>; phiếu có hạn quyết định, người quyết và cách lùi.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">LTS (bản hỗ trợ dài)</span><span class="v">Kênh phát hành ít đổi, dùng cho production.</span></div>
<div class="kv"><span class="k">Baseline (bản gốc)</span><span class="v">Bản weekly được chọn làm đầu một dòng LTS.</span></div>
<div class="kv"><span class="k">Manifest (tờ kê khai)</span><span class="v">Ghi gói sao lưu chụp từ bản nào và gồm tệp nào.</span></div>
<div class="kv"><span class="k">Checksum (mã băm kiểm tra)</span><span class="v">Dấu vân tay của tệp, đổi một byte là khác.</span></div>
<div class="kv"><span class="k">Rollback (quay lui)</span><span class="v">Trở về trạng thái chạy được trước khi thay đổi.</span></div>
<div class="kv"><span class="k">RPO (mức mất dữ liệu chấp nhận)</span><span class="v">Khoảng thời gian dữ liệu có thể mất.</span></div>
<div class="kv"><span class="k">RTO (thời gian ngừng chấp nhận)</span><span class="v">Bao lâu phải chạy lại.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Gói sao lưu đi kèm tờ kê khai bản lõi và mã băm; <code>master.key</code> cất riêng.</li>
<li>Chỉ phục hồi thử mới chứng minh gói dùng được.</li>
<li>Production dùng LTS; nhảy nhiều dòng thì đọc mọi mục upgrade guide và kiểm Java của controller lẫn agent.</li>
<li>Bản thử dựng từ gói sao lưu và phải bị cô lập mạng vì nó mang bí mật thật.</li>
<li>Đường lùi là ảnh cũ cộng dữ liệu cũ, có hạn quyết định; nhớ số build và tag ảnh.</li>
</ul>

<a class="link-card" href="https://www.jenkins.io/doc/book/system-administration/backing-up/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Backing-up/Restoring Jenkins</span><span class="lc-sub">Phần nào cần giữ, cách cất master.key, cách thử một bản sao lưu.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/download/lts/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Jenkins — LTS Release Line</span><span class="lc-sub">Nhịp phát hành LTS và vì sao không hạ cấp được.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/upgrade-guide/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Jenkins — LTS Upgrade Guide</span><span class="lc-sub">Đọc mọi mục nằm giữa bản đang chạy và bản đích.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/platform-information/support-policy-java/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Java Support Policy</span><span class="lc-sub">Java nào chạy được controller và agent ở từng thời kỳ.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">GitLab — Postmortem 31/01/2017</span><span class="lc-sub">Sự cố thật: sao lưu không chạy như tưởng.</span></span>
</a>
</div>
`,
    },
    {
      title: "10.2 — Scaling runners and agents: autoscaling, ephemeral, cost|||10.2 — Mở rộng runner và agent: tự co giãn, dùng một lần, chi phí",
      slug: "jgc-10-2-co-gian",
      type: "LESSON",
      isFreePreview: true,
      description: "Đo hàng đợi trước khi thêm máy, tạo agent/runner theo nhu cầu có trần, dùng một lần so với giữ lại, dọn đĩa an toàn và ước lượng chi phí phút build.",
      content: `${SL('jgc-10-2')}
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.2 · Scaling and cost</span>
<h2>A long queue does not disappear because you bought machines: measure the bottleneck first, then let machines be created and destroyed under a hard cap</h2>
<p class="lead">This lesson answers: why builds wait, how to create Jenkins agents (build machines) and GitLab runners (job-taking machines) on demand, why disks fill up, and where the money goes. Afterwards you can read an autoscaling configuration, point at its cap, and estimate monthly build minutes.</p>

<p>Internship scenario: Monday, 9 a.m., the developers write "the pipeline stays pending for 10 minutes". Your mentor says: "Check whether we really lack machines before asking for more." "The machine is probably weak" is not an answer. You need numbers.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-13-4-mo-rong">GitHub Actions 13.4 — Scaling runners</a>: autoscaling (adding and removing machines with the load) must answer three questions — how many machines, how a new one registers without a human, and when it may be destroyed. Ephemeral (single-use) machines make the third one easy. This lesson only covers how <strong>Jenkins and GitLab</strong> do those three things, plus disk and money.</p></div>
<p>In this course, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-2-controller-agent">lesson 1.2</a> teaches executors (a slot that runs one task) and labels, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-3-runner">lesson 6.3</a> teaches GitLab runners, tags and executors, and <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-2-k8s-agent">lesson 3.2</a> teaches agents as Kubernetes pods. This lesson builds on all three.</p>

<h3>Picture it: a taxi company at rush hour</h3>
<p>The Jenkins controller is the taxi dispatcher, agents are cars, executors are the number of rides a car can take. A passenger waits for different reasons: no car of the right type exists, the right cars are all busy, or a newly called car is still on its way. Each has its own fix. Calling more 4-seaters does not help someone waiting for a 7-seater.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Ask 1</span><span class="lz-t">Is there a matching machine?</span><span class="lz-d">No online machine with that label/tag means waiting forever. Fix the label or start the machine.</span></div>
<div class="lz-step"><span class="lz-k">Ask 2</span><span class="lz-t">Does it have a free slot?</span><span class="lz-d">All executors or concurrent slots used: this is the real capacity shortage.</span></div>
<div class="lz-step"><span class="lz-k">Ask 3</span><span class="lz-t">Are slots held for nothing?</span><span class="lz-d">A hung job with no timeout, or an old pipeline still running after a newer commit.</span></div>
<div class="lz-step"><span class="lz-k">Ask 4</span><span class="lz-t">How slow is a new machine?</span><span class="lz-d">Autoscaling yet still waiting: creating the machine, pulling images, refilling caches.</span></div>
</div>

<h3>Long queue: measure first, buy later</h3>
<p>Where do you see the queue? In Jenkins, the <strong>Build Queue</strong> box on the left of the main page; hover over a waiting item to read why. In GitLab the job is <code>pending</code>, and the jobs API returns two useful fields: <code>queued_duration</code> (seconds waited) and <code>duration</code> (seconds run).</p>
<p>Create the folder <code>jgc-lab/b102</code>. Save this made-up data as <code>jobs.json</code>:</p>
<pre><code class="language-json">[
  {"name":"lint","tag_list":["jgc-lab"],"queued_duration":4,"duration":45},
  {"name":"test","tag_list":["jgc-lab"],"queued_duration":6,"duration":210},
  {"name":"build-anh","tag_list":["docker"],"queued_duration":95,"duration":320},
  {"name":"lint","tag_list":["jgc-lab"],"queued_duration":52,"duration":44},
  {"name":"test","tag_list":["jgc-lab"],"queued_duration":260,"duration":205},
  {"name":"build-anh","tag_list":["docker"],"queued_duration":410,"duration":335},
  {"name":"lint","tag_list":["jgc-lab"],"queued_duration":3,"duration":47},
  {"name":"test","tag_list":["jgc-lab"],"queued_duration":505,"duration":198},
  {"name":"build-anh","tag_list":["docker"],"queued_duration":720,"duration":301},
  {"name":"do-hieu-nang","tag_list":["gpu"],"queued_duration":3600,"duration":null}
]</code></pre>
<p>And <code>01-hang-doi.mjs</code> (needs Node 22 or newer; the program prints Vietnamese):</p>
<pre><code class="language-javascript">// Read a job list (field names of GitLab's jobs API): where is the waiting, and why
import fs from 'node:fs';
console.log('DỮ LIỆU GIẢ (không phải đo từ GitLab) — tên trường theo API jobs: tag_list, queued_duration, duration (giây)');
const jobs = JSON.parse(fs.readFileSync(new URL('jobs.json', import.meta.url), 'utf8'));

// value at position p% of the sorted list (nearest-rank method)
const phanVi = (a, p) =&gt; [...a].sort((x, y) =&gt; x - y)[Math.ceil((p / 100) * a.length) - 1];

const theoTag = Map.groupBy(jobs, (j) =&gt; j.tag_list.join(','));
for (const [tag, ds] of theoTag) {
  const cho = ds.map((j) =&gt; j.queued_duration);
  const chay = ds.filter((j) =&gt; j.duration !== null);
  console.log(&#96;tag &#36;{tag.padEnd(8)} &#36;{ds.length} job | chờ p50 &#36;{phanVi(cho, 50)}s, tệ nhất &#36;{Math.max(...cho)}s&#96;);
  if (chay.length === 0) {
    console.log('  -&gt; không job nào bắt đầu: kiểm có runner online mang tag này không (thêm máy tag khác vô ích)');
    continue;
  }
  const tongCho = cho.reduce((a, b) =&gt; a + b, 0);
  const tongChay = chay.reduce((a, j) =&gt; a + j.duration, 0);
  const tiSo = (tongCho / tongChay).toFixed(1);
  console.log(&#96;  -&gt; tổng chờ / tổng chạy = &#36;{tiSo}&#36;{tiSo &gt;= 1 ? ': chờ lâu hơn làm, thiếu chỗ chạy' : ': chủ yếu là thời gian chạy'}&#96;);
}</code></pre>
<p>Run <code>node 01-hang-doi.mjs</code> (authoring machine: macOS arm64, Node 26.8.1). The first line says the data is fake; "chờ" means waited, "tệ nhất" means worst:</p>
<div class="out">DỮ LIỆU GIẢ (không phải đo từ GitLab) — tên trường theo API jobs: tag_list, queued_duration, duration (giây)
tag jgc-lab  6 job | chờ p50 6s, tệ nhất 505s
  -&gt; tổng chờ / tổng chạy = 1.1: chờ lâu hơn làm, thiếu chỗ chạy
tag docker   3 job | chờ p50 410s, tệ nhất 720s
  -&gt; tổng chờ / tổng chạy = 1.3: chờ lâu hơn làm, thiếu chỗ chạy
tag gpu      1 job | chờ p50 3600s, tệ nhất 3600s
  -&gt; không job nào bắt đầu: kiểm có runner online mang tag này không (thêm máy tag khác vô ích)</div>
<p>The <strong>p50</strong> (median: half the jobs waited less than this) of tag <code>jgc-lab</code> is only 6 seconds, yet the worst job waited 505 seconds. Report only the middle value and you would conclude all is well. Users remember the bad tail. Tag <code>gpu</code> is a different disease: not slow, simply nobody takes it.</p>
<table>
<thead><tr><th>Symptom</th><th>Common cause</th><th>What to do</th></tr></thead>
<tbody>
<tr><td>One label waits forever</td><td>Machine offline, misspelt tag/label, protected runner with an unprotected branch</td><td>Fix configuration, buy nothing</td></tr>
<tr><td>Waiting clusters at certain hours</td><td>Bursty load</td><td>Autoscale, or move nightly jobs out of peak hours</td></tr>
<tr><td>Waiting all day, machines always busy</td><td>Not enough capacity, or jobs too slow</td><td>Shorten jobs (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-2-cache-artifacts">caching, lesson 7.2</a>), then add machines</td></tr>
<tr><td>Jenkins marks an agent offline</td><td>Jenkins monitors free disk, temp space, swap, clock sync and response time; a node beyond a threshold is taken offline</td><td>Read the reason on the node page, free the disk</td></tr>
</tbody>
</table>
<p>Teams running their own GitLab Runner also get ready-made Prometheus (a metrics collector) measurements, for example <code>gitlab_runner_job_queue_duration_seconds</code> (distribution of queue time). Long-term monitoring is <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-3-giam-sat">lesson 10.3</a>.</p>

<h3>More capacity on one machine: the knobs and their limit</h3>
<table>
<thead><tr><th>Knob</th><th>Where</th><th>Meaning</th></tr></thead>
<tbody>
<tr><td><code>concurrent</code></td><td>top of the runner's <code>config.toml</code></td><td>Total simultaneous jobs for the whole runner process. 0 is not allowed.</td></tr>
<tr><td><code>limit</code></td><td>inside <code>[[runners]]</code></td><td>Cap for that one runner; 0 (default) means no separate limit.</td></tr>
<tr><td><code>request_concurrency</code></td><td>inside <code>[[runners]]</code></td><td>Simultaneous job requests sent to GitLab; default 1.</td></tr>
<tr><td><code>check_interval</code></td><td>top of the file</td><td>Seconds between checks for new jobs; default 3.</td></tr>
<tr><td>Number of executors</td><td>node configuration in Jenkins</td><td>Simultaneous builds on that node.</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Trap — "the queue is long, raise concurrent from 2 to 10".</strong> Changing a number creates no CPU or RAM. Ten jobs fight over one machine: every job slows down and some may be killed by the operating system for lack of memory (exit 137). cuongthai.com once hit exactly that code while building in parallel on its VPS. Avoid it: raise one step at a time and measure job <em>run</em> time after each step; if run time swells, you are overloaded.</p></div>

<h3>GitLab: machines on demand with the Docker Autoscaler</h3>
<p>The runner documentation recommends two autoscaling executors: <strong>Docker Autoscaler</strong> (jobs run in containers on machines created on demand) and <strong>Instance</strong> (jobs run directly on such machines). They replace Docker Machine, which you will still see in old tutorials. Both use a <strong>fleeting plugin</strong> (an add-on that talks to one cloud provider to request and return machines); official ones exist for AWS, Google Cloud and Azure.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Runner manager</div><div class="lz-nsub">A small always-on machine. Asks GitLab for jobs. It does not build.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Fleeting plugin</div><div class="lz-nsub">Tells the cloud to grow the machine group (on AWS, an Auto Scaling group).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Temporary machine boots</div><div class="lz-nsub">Docker is already in its machine image. The manager connects and runs the job container.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Job done, machine deleted</div><div class="lz-nsub">With max_use_count = 1 each machine serves exactly one job.</div></div></div>
</div>
<p><strong>How does a new machine register without a human?</strong> It does not register. Only the runner manager registers with GitLab (with the token in <code>config.toml</code>). The temporary machines do not need GitLab Runner installed, and the Docker Autoscaler documentation requires that they do <em>not</em> register themselves as runners. The fleeting plugin gives the manager the connection information (address, user, a temporary key or password), then the manager connects to the machine and drives Docker on it. GitLab only ever sees one runner.</p>
<p>Save this as <code>config-autoscale.toml</code>. It is an illustration; the token is a fake string:</p>
<pre><code class="language-text">concurrent = 6                   # whole process: at most 6 jobs at once

[[runners]]
  name = "jgc-autoscale"
  url = "https://gitlab.com/"
  token = "TOKEN_GIA_CHI_DE_MINH_HOA"
  executor = "docker-autoscaler"

  [runners.docker]
    image = "node:22"
    privileged = false

  [runners.autoscaler]
    plugin = "aws:1"             # fleeting plugin that talks to the cloud
    capacity_per_instance = 1    # one job per machine
    max_use_count = 1            # use once, then discard
    max_instances = 6            # CAP on machines = cap on money

    [runners.autoscaler.plugin_config]
      name = "jgc-ci-asg"        # name of a pre-created Auto Scaling group

    [[runners.autoscaler.policy]]
      idle_count = 1             # keep 1 machine waiting
      idle_time = "10m0s"</code></pre>
<table>
<thead><tr><th>Key</th><th>Question it answers</th></tr></thead>
<tbody>
<tr><td><code>capacity_per_instance</code></td><td>How many jobs does one machine run at once?</td></tr>
<tr><td><code>max_use_count</code></td><td>How many times is a machine used before it is removed?</td></tr>
<tr><td><code>max_instances</code></td><td>At most how many machines? This is your spending cap.</td></tr>
<tr><td><code>idle_count</code></td><td>How much idle capacity is kept ready so a new job skips the boot wait?</td></tr>
<tr><td><code>idle_time</code></td><td>How long may a machine sit idle before it is deleted?</td></tr>
</tbody>
</table>
<p>In the documentation's example, <code>concurrent</code> equals <code>max_instances</code> × <code>capacity_per_instance</code>.</p>
<h4>Warm machines during working hours, zero outside them</h4>
<p>A "warm machine" is one already booted and waiting for work. To have it only during working hours, write <em>two</em> <code>policy</code> blocks: a base block that applies all the time, and a second one that applies only in the hours given by <code>periods</code>. When several blocks match the same moment, <strong>the later block wins</strong>.</p>
<pre><code class="language-text"># NOT RUN. Excerpt: replaces the policy block in config-autoscale.toml
[[runners.autoscaler.policy]]    # base block: all the time
  idle_count = 0
  idle_time = "2m0s"

[[runners.autoscaler.policy]]    # working hours: placed LATER, so it wins when it matches
  periods = ["* 8-17 * * mon-fri"]
  timezone = "Asia/Ho_Chi_Minh"
  idle_count = 1
  idle_time = "10m0s"</code></pre>
<p><code>periods</code> is written cron-style, five fields separated by spaces. Here it does not mean "run a command then" but "this block is in force during those minutes". A block without <code>periods</code> always matches. <code>timezone</code> says which time zone those hours are in; if omitted, the runner manager's local time is used.</p>
<table>
<thead><tr><th>Field</th><th>Value</th><th>Read as</th></tr></thead>
<tbody>
<tr><td>minute</td><td><code>*</code></td><td>every minute</td></tr>
<tr><td>hour</td><td><code>8-17</code></td><td>from 08:00 to 17:59</td></tr>
<tr><td>day of month</td><td><code>*</code></td><td>any day</td></tr>
<tr><td>month</td><td><code>*</code></td><td>any month</td></tr>
<tr><td>day of week</td><td><code>mon-fri</code></td><td>Monday to Friday</td></tr>
</tbody>
</table>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Tuesday 07:30</span><span class="lz-t">only the base block matches</span><span class="lz-d">idle_count = 0: no warm machine. A job arriving now waits for a boot.</span></div>
<div class="lz-step"><span class="lz-k">Tuesday 10:00</span><span class="lz-t">both match, the later one wins</span><span class="lz-d">idle_count = 1: the runner keeps trying to have room for one job.</span></div>
<div class="lz-step"><span class="lz-k">Tuesday 20:00</span><span class="lz-t">back to the base block</span><span class="lz-d">Machines idle longer than idle_time are deleted, down to 0.</span></div>
<div class="lz-step"><span class="lz-k">Sunday 10:00</span><span class="lz-t">only the base block matches</span><span class="lz-d">Right hour, wrong day, so still 0.</span></div>
</div>
<p>If the team starts pushing at 8, consider opening the window at 7 so the machine has time to boot. "Zero" refers to warm machines only: a job arriving at night still gets a machine created for it, within <code>max_instances</code>. This fragment was not run against a real runner in this lesson.</p>
<p>Inspect the file with <code>02-soi-toml.py</code> (needs Python 3.11+ because of <code>tomllib</code>). Copy <code>config-autoscale.toml</code> to <code>config-xau.toml</code> ("the bad one") and edit the copy: delete the <code>max_instances</code> line, set <code>max_use_count = 0</code>, <code>privileged = true</code>, <code>concurrent = 20</code>.</p>
<pre><code class="language-python"># Read config.toml with the Python 3.11+ standard library, check often-forgotten points
import json, sys, tomllib
from pathlib import Path

here = Path(__file__).parent
for ten in ("config-autoscale.toml", "config-xau.toml"):
    c = tomllib.loads((here / ten).read_text(encoding="utf-8"))
    r = c["runners"][0]
    a = r["autoscaler"]
    print(f"== {ten}: executor={r['executor']}, khoá autoscaler: {', '.join(a)}")
    loi = []
    if not a.get("max_instances"):
        loi.append("không đặt max_instances: không có trần số máy")
    elif c["concurrent"] != a["max_instances"] * a["capacity_per_instance"]:
        loi.append("concurrent khác max_instances x capacity_per_instance")
    if a.get("max_use_count") != 1:
        loi.append("max_use_count khác 1: máy được dùng lại cho job sau")
    if r["docker"].get("privileged"):
        loi.append("privileged = true: job gần như có quyền của máy chủ")
    print("&#92;n".join("  ! " + x for x in loi) if loi else "  đạt 4 điểm soi")
    if ten == "config-autoscale.toml":
        so = {k: a[k] for k in ("capacity_per_instance", "max_use_count", "max_instances")}
        so.update(a["policy"][0])
        (here / "autoscale.json").write_text(json.dumps(so, indent=2) + "&#92;n", encoding="utf-8")</code></pre>
<p>Run <code>python3 02-soi-toml.py</code>. The warnings say: no max_instances, so no cap; machines are reused; privileged gives the job nearly the host's power:</p>
<div class="out">== config-autoscale.toml: executor=docker-autoscaler, khoá autoscaler: plugin, capacity_per_instance, max_use_count, max_instances, plugin_config, policy
  đạt 4 điểm soi
== config-xau.toml: executor=docker-autoscaler, khoá autoscaler: plugin, capacity_per_instance, max_use_count, plugin_config, policy
  ! không đặt max_instances: không có trần số máy
  ! max_use_count khác 1: máy được dùng lại cho job sau
  ! privileged = true: job gần như có quyền của máy chủ</div>
<p>These four checks are rules <em>of this lesson</em>, not a GitLab validator. The runner accepts the "bad" configuration without a word about money.</p>
<p>On a real runner manager you install the plugin and list it:</p>
<pre><code class="language-bash">gitlab-runner fleeting install
gitlab-runner fleeting list</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no GitLab Runner and touches no cloud account) — on your machine you should see:</strong> the first command downloads the plugin named in <code>config.toml</code>, the second lists it. For AWS the documentation also requires an Auto Scaling group with desired and minimum capacity 0, scale-in protection on, AZRebalance suspended and no scaling policy of its own — the runner is the one that decides. <strong>Done when:</strong> pushing a job grows the group and finishing it shrinks it again. Cloud machines cost money: try this only on an account you are allowed to use, with a billing alert in place.</p></div>
<p>If you already have a Kubernetes cluster, the Kubernetes executor (one pod per job, lesson 6.3) is another route. Note that Kubernetes does not add nodes (the cluster's machines) by itself: the cluster only adds machines if Cluster Autoscaler/Karpenter is installed or node pool autoscaling is turned on; without it the pod stays <code>Pending</code>. You will study that in the <a href="/courses/kubernetes">Kubernetes</a> course.</p>

<h3>Jenkins: declare a "cloud" and the controller calls for agents</h3>
<p>Jenkins distinguishes statically allocated agents (added by hand) from dynamically allocated ones via Kubernetes, Amazon EC2, Azure, Google Cloud and others. The dynamic configuration is called a <strong>cloud</strong> (a source of agents), and each kind is a plugin. When a build asks for a label and no machine is free, the plugin creates an agent carrying that label.</p>
<table>
<thead><tr><th>Plugin</th><th>The agent is</th><th>Main knobs</th></tr></thead>
<tbody>
<tr><td><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-2-k8s-agent">Kubernetes</a></td><td>a pod</td><td>Container Cap, <code>idleMinutes</code> (keep the pod for reuse), <code>podRetention</code> (whether to keep it afterwards), <code>retries</code></td></tr>
<tr><td>Docker</td><td>a container on a Docker host</td><td><code>containerCap</code></td></tr>
<tr><td>Amazon EC2</td><td>a virtual machine</td><td><code>instanceCapStr</code> (cap), <code>idleTerminationMinutes</code>, <code>maxTotalUses</code>, <code>minimumNumberOfSpareInstances</code></td></tr>
</tbody>
</table>
<p>The EC2 plugin page states that by default a machine idle for more than 30 minutes is stopped or terminated. In the Kubernetes plugin, <code>idleMinutes</code> above 0 means the pod <em>is reused</em>: the next build is faster but no longer perfectly clean.</p>
<p>Declare the cloud with <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-2-jcasc">JCasC (lesson 5.2)</a> so it can be reviewed in Git. File <code>jenkins-cloud.yaml</code>, following the structure of the example on the Docker plugin page (the address is fake):</p>
<pre><code class="language-yaml">jenkins:
  numExecutors: 0
  clouds:
    - docker:
        name: "docker-lab"
        containerCap: 3
        dockerApi:
          dockerHost:
            uri: "tcp://may-build.noi-bo.example:2376"
        templates:
          - name: "node-tam"
            labelString: "docker-agent"
            remoteFs: "/home/jenkins/agent"
            mode: EXCLUSIVE
            dockerTemplateBase:
              image: "registry.noi-bo.example/ci/inbound-agent-node:22-jdk21"  # FAKE image: build it yourself from agent.Dockerfile
            connector:
              jnlp: {}</code></pre>
<p><strong>The agent image must already contain the tools the job needs.</strong> LabFlow's <code>ci/test.sh</code> runs <code>node --test</code>, and the stock <code>jenkins/inbound-agent:jdk21</code> image has no Node, so with the stock image the build turns red because <code>node</code> is not found (the same reason <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a> had to copy Node into the agent). So the file above points at a custom image. The name <code>registry.noi-bo.example/…</code> is <em>fake</em>: build it yourself from the <code>agent.Dockerfile</code> below, push it to your own registry and edit the <code>image</code> line.</p>
<pre><code class="language-text"># Custom agent image: you must build it and push it to your own registry
FROM node:22-bookworm-slim AS node

FROM jenkins/inbound-agent:jdk21
USER root
COPY --from=node /usr/local/bin/node /usr/local/bin/node
RUN node --version
USER jenkins</code></pre>
<pre><code class="language-bash">docker build -f agent.Dockerfile -t registry.noi-bo.example/ci/inbound-agent-node:22-jdk21 .
docker push registry.noi-bo.example/ci/inbound-agent-node:22-jdk21</code></pre>
<p><strong>How does a new agent register without a human?</strong> With the Docker plugin and the <code>jnlp</code> connector, the controller handles both ends: it creates the node in Jenkins, then starts the container and hands it the node name and the secret (a private string for that node). The agent inside the container uses them to <em>connect back</em> to the controller, so the container must be able to reach the Jenkins address. Compared with GitLab: in Jenkins every temporary agent is a node in the list; with the Docker Autoscaler a temporary machine never shows up as a runner.</p>
<p>The <code>Jenkinsfile</code> only says which label it <em>needs</em>, not which machine. Put it in the LabFlow repository and let the job read it from Git (<em>Pipeline script from SCM</em>) so the agent has <code>ci/test.sh</code>:</p>
<pre><code class="language-text">pipeline {
  agent { label 'docker-agent' }
  options {
    timeout(time: 20, unit: 'MINUTES')
    disableConcurrentBuilds(abortPrevious: true)
    buildDiscarder(logRotator(numToKeepStr: '20'))
  }
  stages {
    stage('Test') {
      steps { sh 'ci/test.sh' }
    }
  }
  post {
    cleanup { deleteDir() }
  }
}</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Jenkins) — on your machine you should see:</strong> after installing the Docker plugin and loading the configuration, Clouds lists <code>docker-lab</code>; running the job makes a temporary node appear and then vanish. You need a Docker host the controller can reach, plus TLS settings and the Jenkins address agents connect back to; check the plugin page for your version. That Docker host must also be able to pull your custom agent image; the build and push commands above were not run either. <strong>Done when:</strong> the build log names the temporary node and that node is gone after the build.</p></div>
<div class="callout danger"><p><strong>Whoever can call a machine's Docker API is practically root on that machine.</strong> Do not expose the Docker port over an unencrypted network, and never point a cloud at your production host.</p></div>

<h3>Try it: fixed fleet or autoscaled, and what you trade</h3>
<p><code>03-mo-phong.mjs</code> reads <code>autoscale.json</code> (generated from the TOML file by the Python script above) and runs the same morning through five options. The 120-second boot time and 300-second job time are <strong>assumptions</strong>; replace them with yours.</p>
<pre><code class="language-javascript">// The same busy morning: fixed machines or machines created on demand?
import fs from 'node:fs';
console.log('MÔ PHỎNG (không phải GitLab Runner hay Jenkins thật) — ý idle_count / idle_time / max_instances / max_use_count=1 theo docs.gitlab.com/runner/executors/docker_autoscaler');
const cfg = JSON.parse(fs.readFileSync(new URL('autoscale.json', import.meta.url), 'utf8'));

const KHOI_DONG = 120;     // ASSUMPTION: a new machine needs 120 seconds before it can take a job
const CHAY = 300;          // ASSUMPTION: every job runs 300 seconds
const CA = 4 * 3600;       // look at 4 hours
// ASSUMPTION: 8 jobs at the start, 8 more after 1 hour, 4 scattered
const den = [...Array(8).keys()].map((i) =&gt; i * 20)
  .concat([...Array(8).keys()].map((i) =&gt; 3600 + i * 20), [6000, 8000, 10000, 12000]);
const idleTime = parseInt(cfg.idle_time, 10) * 60; // "10m0s" -&gt; 600

function coDinh(n) {
  const ranhLuc = Array(n).fill(0);
  const cho = den.map((t) =&gt; {
    const i = ranhLuc.indexOf(Math.min(...ranhLuc));
    const batDau = Math.max(t, ranhLuc[i]);
    ranhLuc[i] = batDau + CHAY;
    return batDau - t;
  });
  return { cho, mayGiay: n * CA };
}

function coGian(idleCount, maxInstances) {
  let may = [], hang = [], mayGiay = 0, k = 0;
  const cho = [];
  for (let t = 0; t &lt; CA; t++) {
    while (k &lt; den.length &amp;&amp; den[k] &lt;= t) hang.push(den[k++]);
    may = may.filter((m) =&gt; !(m.xong !== null &amp;&amp; t &gt;= m.xong)); // single use: delete when the job ends
    for (const m of may)                                          // a ready machine takes the longest-waiting job
      if (m.xong === null &amp;&amp; t &gt;= m.sanSang &amp;&amp; hang.length) {
        cho.push(t - hang.shift());
        m.xong = t + CHAY;
      }
    const chuaLam = may.filter((m) =&gt; m.xong === null);
    const can = hang.length + idleCount;                          // enough for the queue + the warm count
    for (let i = chuaLam.length; i &lt; can &amp;&amp; may.length &lt; maxInstances; i++)
      may.push({ sanSang: t + KHOI_DONG, xong: null });
    let thua = may.filter((m) =&gt; m.xong === null).length - can;   // surplus and idle beyond idle_time: delete
    may = may.filter((m) =&gt; !(thua &gt; 0 &amp;&amp; m.xong === null &amp;&amp; t - m.sanSang &gt;= idleTime &amp;&amp; thua--));
    mayGiay += may.length;
  }
  return { cho, mayGiay };
}

const dong = (ten, { cho, mayGiay }) =&gt; {
  const tb = cho.reduce((a, b) =&gt; a + b, 0) / cho.length;
  console.log(&#96;&#36;{ten.padEnd(28)} chạy &#36;{cho.length}/&#36;{den.length} job | chờ TB &#36;{tb.toFixed(0).padStart(4)}s, tệ nhất &#36;{String(Math.max(...cho)).padStart(4)}s | &#36;{(mayGiay / 60).toFixed(0).padStart(4)} máy-phút&#96;);
};
dong('cố định 2 máy', coDinh(2));
dong('cố định 6 máy', coDinh(6));
for (const idle of [0, cfg.idle_count, 3])
  dong(&#96;co giãn idle_count=&#36;{idle}, trần &#36;{cfg.max_instances}&#96;, coGian(idle, cfg.max_instances));</code></pre>
<p>In the output, "cố định" means fixed fleet, "co giãn" autoscaled, "trần" cap, "chờ TB" average wait and "máy-phút" machine-minutes:</p>
<div class="out">MÔ PHỎNG (không phải GitLab Runner hay Jenkins thật) — ý idle_count / idle_time / max_instances / max_use_count=1 theo docs.gitlab.com/runner/executors/docker_autoscaler
cố định 2 máy                chạy 20/20 job | chờ TB  312s, tệ nhất  780s |  480 máy-phút
cố định 6 máy                chạy 20/20 job | chờ TB   36s, tệ nhất  180s | 1440 máy-phút
co giãn idle_count=0, trần 6 chạy 20/20 job | chờ TB  180s, tệ nhất  420s |  140 máy-phút
co giãn idle_count=1, trần 6 chạy 20/20 job | chờ TB  132s, tệ nhất  420s |  355 máy-phút
co giãn idle_count=3, trần 6 chạy 20/20 job | chờ TB  104s, tệ nhất  420s |  806 máy-phút</div>
<p>Read three things. One: two fixed machines are cheap, but the worst wait is 780 seconds. Two: six fixed machines wait the least but cost 1440 machine-minutes, because idle machines still count. Three: autoscaling saves machine-minutes, yet without a warm machine no job starts faster than the boot time; raising <code>idle_count</code> buys time with money.</p>
<p>Note that the "worst 420s" does not change as <code>idle_count</code> grows: the opening burst already hits the cap of 6. To cut it you must raise the cap or shorten jobs. The simulation ignores price differences between machine types, minimum billing periods and failed machine creation.</p>

<h3>Single-use or kept: this is not only about speed</h3>
<p>A kept machine is a café cup that only gets a quick rinse; a single-use machine is a paper cup. Rinsing is fast, but the next guest may taste the previous one's sugar. <code>04-ban-sach.mjs</code> really runs an example: commit 2 renames a file but forgets to update the test.</p>
<pre><code class="language-javascript">// The same broken commit on two kinds of machine: kept workspace and single-use
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

function ghi(goc, tep) {
  for (const [ten, noiDung] of Object.entries(tep)) {
    fs.mkdirSync(path.dirname(path.join(goc, ten)), { recursive: true });
    fs.writeFileSync(path.join(goc, ten), noiDung);
  }
}
const testCu = "import { gia } from './dist/gia.mjs';&#92;nif (gia(2) !== 20) process.exit(1);&#92;n";
const commit1 = { 'src/gia.mjs': 'export const gia = (n) =&gt; n * 10;&#92;n', 'test.mjs': testCu };
// commit 2: renames gia.mjs to price.mjs but FORGETS to update the test
const commit2 = { 'src/price.mjs': 'export const gia = (n) =&gt; n * 10;&#92;n', 'test.mjs': testCu };

function build(ws, commit) {
  fs.rmSync(path.join(ws, 'src'), { recursive: true, force: true }); // checkout: src matches the commit
  ghi(ws, commit);
  fs.cpSync(path.join(ws, 'src'), path.join(ws, 'dist'), { recursive: true }); // "build"
  const r = spawnSync(process.execPath, ['test.mjs'], { cwd: ws });
  const dist = fs.readdirSync(path.join(ws, 'dist')).sort().join(', ');
  return &#96;&#36;{r.status === 0 ? 'XANH' : 'ĐỎ  '} | dist/: &#36;{dist}&#96;;
}
const moi = () =&gt; fs.mkdtempSync(path.join(os.tmpdir(), 'jgc-ws-'));

const giuLai = moi();
console.log('máy GIỮ LẠI  commit 1:', build(giuLai, commit1));
console.log('máy GIỮ LẠI  commit 2:', build(giuLai, commit2));
const a = moi(), b = moi();
console.log('DÙNG MỘT LẦN commit 1:', build(a, commit1));
console.log('DÙNG MỘT LẦN commit 2:', build(b, commit2));
for (const d of [giuLai, a, b]) fs.rmSync(d, { recursive: true, force: true });</code></pre>
<p>"GIỮ LẠI" is the kept machine, "DÙNG MỘT LẦN" the single-use one, "XANH" green and "ĐỎ" red:</p>
<div class="out">máy GIỮ LẠI  commit 1: XANH | dist/: gia.mjs
máy GIỮ LẠI  commit 2: XANH | dist/: gia.mjs, price.mjs
DÙNG MỘT LẦN commit 1: XANH | dist/: gia.mjs
DÙNG MỘT LẦN commit 2: ĐỎ   | dist/: price.mjs</div>
<p>The kept machine reports a <strong>false green</strong>: last run's <code>dist/gia.mjs</code> is still there. The clean one catches the bug. This resembles an uncleaned Jenkins workspace. GitLab Runner by default performs a <code>git clean</code> inside the project folder, but whatever lives outside it (global installs, the home folder, Docker images) stays on a kept machine.</p>
<table>
<thead><tr><th></th><th>Single-use</th><th>Kept</th></tr></thead>
<tbody>
<tr><td>Cleanliness</td><td>Every job starts from the base image</td><td>Carries traces of earlier jobs</td></tr>
<tr><td>First-job speed</td><td>Wait for creation and downloads</td><td>Warm cache</td></tr>
<tr><td>Disk</td><td>Vanishes with the machine</td><td>Grows, must be cleaned</td></tr>
<tr><td>Investigating an incident</td><td>Logs must be shipped out before the machine dies</td><td>Still on the machine</td></tr>
<tr><td>Jobs from unknown forks/PRs</td><td>Damage contained in a machine about to be deleted</td><td>Malicious code may wait for the next job</td></tr>
</tbody>
</table>
<p><strong>Where does the cache go when the machine is deleted?</strong> With no extra GitLab Runner configuration, <code>cache:</code> is stored on the machine that ran the job. An autoscaled runner deletes the machine and the cache goes with it, so the next job downloads everything again even though <code>.gitlab-ci.yml</code> still declares <code>cache:</code>. The fix is a <strong>distributed cache</strong> (cache kept in object storage off the machine, for example S3): a new machine downloads it when the job starts and uploads it when the job ends.</p>
<pre><code class="language-text"># NOT RUN. Excerpt: add to the existing [[runners]] entry in config.toml
[[runners]]
  [runners.cache]
    Type = "s3"
    Shared = true                # other runners can read this cache too
    [runners.cache.s3]
      BucketName = "jgc-ci-cache-vi-du"    # fake name
      BucketLocation = "ap-southeast-1"    # region of the bucket</code></pre>
<p>This fragment was <strong>not run</strong> in this lesson. The bucket must exist first and the runner needs read and write access; on AWS prefer an IAM role over keys written into the file. <code>Shared = true</code> lets several runners share the cache, so do not let untrusted jobs share a store with deploy jobs: a poisoned cache travels to other machines.</p>
<p><strong>The attacker's view.</strong> Whoever can send a job to a runner can run code on it. On a kept machine they may plant something that waits for the deploy job. With uncapped autoscaling they can spawn jobs endlessly to mine cryptocurrency on your bill. Defence: single-use for untrusted code, set <code>max_instances</code>/Container Cap, set timeouts, separate the deploy runner (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-3-bao-mat-agent">lesson 3.3</a>) and set cloud billing alerts. A single-use machine still has outbound network and still sees the running job's secrets: it does not shield everything.</p>

<h3>Disks filled by caches and images</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/docker/learn?lessonSlug=dk-3-5-don-dia">Docker 3.5 — Disk cleanup</a> and <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-4-day-dia">Deploy VPS 8.4 — ENOSPC</a>: images, stopped containers, volumes and build cache all eat disk; "No space left on device" means out of space (or out of inodes, the allowed number of files). Here we only cover what CI adds.</p></div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">controller</span><span class="lz-v">Logs and artifacts of every build in JENKINS_HOME. Limit with buildDiscarder.</span></div>
<div class="lz-layer"><span class="lz-k">workspaces</span><span class="lz-v">One copy of code and node_modules per job and branch on the agent.</span></div>
<div class="lz-layer"><span class="lz-k">Docker images</span><span class="lz-v">Every build creates a new tag; old images stay on the machine.</span></div>
<div class="lz-layer"><span class="lz-k">build cache</span><span class="lz-v">Built layers and downloads kept by cache mounts.</span></div>
<div class="lz-layer"><span class="lz-k">runner cache volumes</span><span class="lz-v">The Docker executor creates volumes named runner-… that outlive jobs.</span></div>
<div class="lz-layer"><span class="lz-k">artifacts on GitLab</span><span class="lz-v">Expire per expire_in; if unset, the instance-wide default applies.</span></div>
</div>
<p>Fix in this order: <strong>do not create it</strong> → <strong>let it expire</strong> → <strong>clean periodically</strong>. The first two live in the pipeline: <code>buildDiscarder(logRotator(numToKeepStr: '20'))</code> keeps only the last 20 runs, <code>deleteDir()</code> in <code>post { cleanup }</code> clears the workspace, and on GitLab you use <code>expire_in</code>.</p>
<p>Periodic cleanup needs a script that cannot delete the wrong thing. <code>don-workspace.sh</code> only lists by default:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Clean old workspaces. By default ONLY LISTS; add --xoa to really delete.
# Usage: don-workspace.sh &lt;workspace-dir&gt; &lt;days&gt; [--xoa]
set -euo pipefail

GOC=&#36;{1:?thiếu thư mục workspace}
NGAY=&#36;{2:?thiếu số ngày}
CHE_DO=&#36;{3:-}

[[ $(basename "$GOC") == workspace &amp;&amp; -d $GOC ]] || { echo "từ chối: $GOC không phải thư mục tên workspace" &gt;&amp;2; exit 2; }
[[ $NGAY =~ ^[0-9]+$ ]] || { echo "từ chối: số ngày không hợp lệ" &gt;&amp;2; exit 2; }

find "$GOC" -mindepth 1 -maxdepth 1 -type d -mtime +"$NGAY" | sort | while IFS= read -r d; do
  if [[ -e $d/.dang-chay ]]; then
    echo "giữ (đang chạy): &#36;{d##*/}"
  elif [[ $CHE_DO == --xoa ]]; then
    rm -rf -- "$d"
    echo "đã xoá: &#36;{d##*/}"
  else
    echo "sẽ xoá: &#36;{d##*/}"
  fi
done</code></pre>
<p><code>05-thu-don.mjs</code> builds fake workspaces in a temporary folder and runs the real script (needs <code>shellcheck</code>, a shell script linter):</p>
<pre><code class="language-javascript">// Build FAKE workspaces in a temp folder, then run the real don-workspace.sh
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const sh = fileURLToPath(new URL('don-workspace.sh', import.meta.url));
const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'jgc-don-'));
const goc = path.join(tam, 'workspace');
for (const [ten, tuoi, dangChay] of [['labflow-main', 1], ['labflow-pr-12', 20], ['labflow-pr-15', 9], ['bao-cao-dem', 30, true]]) {
  const d = path.join(goc, ten);
  fs.mkdirSync(d, { recursive: true });
  if (dangChay) fs.writeFileSync(path.join(d, '.dang-chay'), '');
  const luc = new Date(Date.now() - tuoi * 86400000);
  fs.utimesSync(d, luc, luc);
}
function chay(...args) {
  console.log('$ don-workspace.sh', args.map((a) =&gt; a.replace(tam, '&lt;tạm&gt;')).join(' '));
  const r = spawnSync('bash', [sh, ...args], { encoding: 'utf8' });
  process.stdout.write((r.stdout + r.stderr).replaceAll(tam, '&lt;tạm&gt;'));
  if (r.status) console.log(&#96;(mã thoát &#36;{r.status})&#96;);
}
chay(goc, '7');
chay(goc, '7', '--xoa');
console.log('còn lại:', fs.readdirSync(goc).sort().join(', '));
chay(tam, '7', '--xoa');
const sc = spawnSync('shellcheck', [sh], { encoding: 'utf8' });
console.log('shellcheck don-workspace.sh:', sc.status === 0 ? 'sạch' : sc.stdout);
fs.rmSync(tam, { recursive: true, force: true });</code></pre>
<p>"sẽ xoá" means would delete, "đã xoá" deleted, "giữ (đang chạy)" kept because it is running, and "từ chối" refused:</p>
<div class="out">$ don-workspace.sh &lt;tạm&gt;/workspace 7
giữ (đang chạy): bao-cao-dem
sẽ xoá: labflow-pr-12
sẽ xoá: labflow-pr-15
$ don-workspace.sh &lt;tạm&gt;/workspace 7 --xoa
giữ (đang chạy): bao-cao-dem
đã xoá: labflow-pr-12
đã xoá: labflow-pr-15
còn lại: bao-cao-dem, labflow-main
$ don-workspace.sh &lt;tạm&gt; 7 --xoa
từ chối: &lt;tạm&gt; không phải thư mục tên workspace
(mã thoát 2)
shellcheck don-workspace.sh: sạch</div>
<p>Three guard rails: it accepts only a folder named <code>workspace</code>, it deletes nothing by default, and it skips folders carrying the <code>.dang-chay</code> ("running") marker. Know the limits: your job must create and remove that marker itself, Jenkins will not. And a folder's modification time changes only when entries <em>directly inside it</em> are added, removed or renamed, so an "old" folder may still be in use. On real Jenkins, stop the node from accepting builds before cleaning by hand.</p>
<p>For Docker on the runner machine, look first, then clean:</p>
<pre><code class="language-bash">docker system df                              # what is eating the disk
docker volume ls --filter name=runner-        # the runner's cache volumes
docker builder prune --filter until=168h      # build cache older than 7 days
docker system prune --filter until=168h       # old stopped containers, networks, dangling images</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine may not use Docker) — on your machine you should see:</strong> the first command prints usage by type; both <code>prune</code> commands ask for confirmation and report the space reclaimed. The GitLab Runner package also ships a <code>clear-docker-cache</code> script that removes containers and volumes created by the runner; it does not remove images. <strong>Done when:</strong> <code>docker system df</code> is smaller afterwards and the next pipeline is still green (being slower once is normal).</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — scheduling <code>docker system prune -af --volumes</code> "to be safe".</strong> <code>-a</code> removes every image no container uses, including the old version you planned to roll back to. <code>-f</code> skips the confirmation. <code>--volumes</code> removes unused anonymous volumes. On a machine shared with live services that is deleting from memory. Avoid it: keep build machines apart from production, filter by age, omit <code>--volumes</code>, and read <code>docker system df</code> first.</p></div>

<h3>Cost: build minutes, idle machines and human hours</h3>
<p>GitLab.com measures <strong>compute minutes</strong>: job run time (seconds) / 60 × <strong>cost factor</strong> (by machine size). Waiting does not count. According to the documentation read on 09/12/2026: Linux x86-64 small has factor 1, medium 2, large 3; the Free tier includes 400 compute minutes per month; project and group runners (the ones you host) are <em>not</em> counted against this quota. For comparison, GitHub charges 0.006 USD per minute for 2-core Linux and rounds each job up. Numbers and prices change, so open the page before deciding.</p>
<pre><code class="language-javascript">// Estimate of build minutes and money. EVERY input below is an ASSUMPTION except factors and unit price
console.log('ƯỚC LƯỢNG — công thức docs.gitlab.com/ci/pipelines/compute_minutes; đơn giá docs.github.com (đọc 09/12/2026)');
const pipelineThang = 600;
const jobs = [ // [name, run seconds, GitLab machine factor: small = 1, medium = 2]
  ['lint', 45, 1], ['test', 200, 1], ['build-anh', 310, 2],
];
const gitlab = jobs.reduce((t, [, s, hs]) =&gt; t + (s / 60) * hs, 0);
console.log(&#96;GitLab: &#36;{gitlab.toFixed(2)} compute minute/pipeline -&gt; &#36;{Math.round(gitlab * pipelineThang)} /tháng&#96;);

// GitHub rounds each job UP; all three jobs priced on 2-core Linux at 0.006 USD/minute
const phutGh = jobs.reduce((t, [, s]) =&gt; t + Math.ceil(s / 60), 0);
const phutThat = jobs.reduce((t, [, s]) =&gt; t + s / 60, 0);
console.log(&#96;GitHub: chạy thật &#36;{phutThat.toFixed(2)} phút, tính tiền &#36;{phutGh} phút/pipeline -&gt; &#36;{(phutGh * 0.006 * pipelineThang).toFixed(2)} USD/tháng (chưa trừ phút miễn phí)&#96;);

// ASSUMPTION: 1/4 of pipelines are made redundant; cancelled early they cost only half
const biThua = 0.25, dungONua = 0.5;
const conLai = gitlab * pipelineThang * (1 - biThua * (1 - dungONua));
console.log(&#96;bật huỷ pipeline thừa: &#36;{Math.round(conLai)} compute minute/tháng (bớt &#36;{Math.round(gitlab * pipelineThang - conLai)})&#96;);

// ASSUMPTION for self-hosting: machine rent and hours of care
const tienMay = 40, gioCham = 4, giaGio = 10;
console.log(&#96;tự host: &#36;{tienMay} USD máy + &#36;{gioCham} giờ x &#36;{giaGio} USD = &#36;{tienMay + gioCham * giaGio} USD/tháng, dù chạy ít hay nhiều&#96;);</code></pre>
<p>The output is an estimate; "tự host" on the last line means self-hosting (machine fee plus hours of care):</p>
<div class="out">ƯỚC LƯỢNG — công thức docs.gitlab.com/ci/pipelines/compute_minutes; đơn giá docs.github.com (đọc 09/12/2026)
GitLab: 14.42 compute minute/pipeline -&gt; 8650 /tháng
GitHub: chạy thật 9.25 phút, tính tiền 11 phút/pipeline -&gt; 39.60 USD/tháng (chưa trừ phút miễn phí)
bật huỷ pipeline thừa: 7569 compute minute/tháng (bớt 1081)
tự host: 40 USD máy + 4 giờ x 10 USD = 80 USD/tháng, dù chạy ít hay nhiều</div>
<p>The first two lines are <em>not</em> a price comparison of the platforms: different machines, different units. They show how each one counts. The last line reminds you that "self-hosting is cheaper" must include the hours of care; at small load it can cost more.</p>

<h4>Fewer wasted runs: cheaper than more machines</h4>
<p>Push three times in five minutes and the first two pipelines are nearly useless. File <code>thua.gitlab-ci.yml</code> (a study excerpt; the <code>ci/</code> scripts are LabFlow's):</p>
<pre><code class="language-yaml">workflow:
  auto_cancel:
    on_new_commit: interruptible

default:
  tags: [jgc-lab]
  interruptible: true

stages: [test, build, deploy]

test:
  stage: test
  timeout: 10m
  script: [ci/test.sh]

build-anh:
  stage: build
  timeout: 20m
  script: [ci/build.sh]
  artifacts:
    paths: [dist/]
    expire_in: 3 days

deploy:
  stage: deploy
  interruptible: false
  resource_group: production
  timeout: 15m
  when: manual
  script: [ci/deploy.sh]</code></pre>
<p><code>interruptible: true</code> allows a job to be cancelled when a newer run makes it redundant. <code>workflow:auto_cancel:on_new_commit</code> has three values: <code>conservative</code> (default: cancel only if no non-interruptible job has started), <code>interruptible</code> (cancel only interruptible jobs), <code>none</code>. <code>resource_group</code> allows one deploy at a time. The Jenkins counterparts are <code>disableConcurrentBuilds(abortPrevious: true)</code> and <code>timeout</code> in the Jenkinsfile above.</p>
<p><code>07-soi-yaml.mjs</code> (needs <code>npm i js-yaml@4</code>) reads this lesson's two YAML files back:</p>
<pre><code class="language-javascript">// Read the lesson's two YAML files back: valid syntax, caps and cancel switches set
import fs from 'node:fs';
import yaml from 'js-yaml';
const doc = (f) =&gt; yaml.load(fs.readFileSync(new URL(f, import.meta.url), 'utf8'));

const ci = doc('thua.gitlab-ci.yml');
console.log('thua.gitlab-ci.yml, khoá cấp cao:', Object.keys(ci).join(', '));
for (const [ten, j] of Object.entries(ci)) {
  if (!j?.script) continue;
  const huy = j.interruptible ?? ci.default?.interruptible ?? false;
  console.log(&#96;  &#36;{ten.padEnd(10)} huỷ được: &#36;{huy ? 'có   ' : 'KHÔNG'} | timeout: &#36;{j.timeout ?? 'theo project'} | resource_group: &#36;{j.resource_group ?? '-'} | artifact hết hạn: &#36;{j.artifacts?.expire_in ?? '-'}&#96;);
}
const j = doc('jenkins-cloud.yaml').jenkins;
console.log('jenkins-cloud.yaml, khoá cấp cao: jenkins -&gt;', Object.keys(j).join(', '));
for (const { docker: c } of j.clouds)
  console.log(&#96;  cloud &#36;{c.name}: trần &#36;{c.containerCap} container | label: &#36;{c.templates.map((t) =&gt; t.labelString).join(', ')}&#96;);</code></pre>
<p>"huỷ được" means can be cancelled, "có" yes, "KHÔNG" no:</p>
<div class="out">thua.gitlab-ci.yml, khoá cấp cao: workflow, default, stages, test, build-anh, deploy
  test       huỷ được: có    | timeout: 10m | resource_group: - | artifact hết hạn: -
  build-anh  huỷ được: có    | timeout: 20m | resource_group: - | artifact hết hạn: 3 days
  deploy     huỷ được: KHÔNG | timeout: 15m | resource_group: production | artifact hết hạn: -
jenkins-cloud.yaml, khoá cấp cao: jenkins -&gt; numExecutors, clouds
  cloud docker-lab: trần 3 container | label: docker-agent</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — putting <code>interruptible: true</code> in <code>default</code> and forgetting the deploy job.</strong> A new commit arriving during a deploy or a database migration may cut it off and leave the system half old, half new. Avoid it: jobs that change a live environment state <code>interruptible: false</code> explicitly; in Jenkins, do not use <code>abortPrevious</code> on a deploy job.</p></div>

<h3>Step by step on your own lab</h3>
<p>You need the lab built in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a>.</p>
<p><strong>Jenkins: see a queue.</strong> Create three Pipeline jobs named <code>cho-doi-1</code>, <code>cho-doi-2</code> and <code>cho-doi-3</code> with the same content below (same label <code>linux</code>), then press <em>Build Now</em> on each in turn, as close together as you can:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  stages { stage('Ngu') { steps { sh 'sleep 60' } } }
}</code></pre>
<p>Why not press three times on one job? Jenkins <em>merges</em> identical requests (same job, same parameters) that are still in the queue, including during the quiet period (a short delay before a build enters the queue), as <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-4-trigger">lesson 2.4</a> mentioned; so three presses do not produce three builds.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Jenkins) — on your machine you should see:</strong> no more builds run at once than there are free executors with label <code>linux</code>; the rest sit in the Build Queue with a reason about waiting for an executor. Add one executor to the agent and repeat. <strong>Done when:</strong> you have noted when the third job started in both runs (counted from your click), then restored the executor count.</p></div>
<p><strong>GitLab: measure your project's real queue time.</strong> Create a token with read-only API access and put it in an environment variable (do not write it to a file):</p>
<pre><code class="language-bash">cd jgc-lab/b102
curl -s --header "PRIVATE-TOKEN: $GITLAB_TOKEN" &#92;
  "https://gitlab.com/api/v4/projects/$PROJECT_ID/jobs?per_page=50" |
  jq '[.[] | select(.queued_duration != null)]' &gt; jobs.json
node 01-hang-doi.mjs
(cd ../lab &amp;&amp; docker compose exec runner &#92;
  grep -E '^concurrent|^check_interval|executor|limit' /etc/gitlab-runner/config.toml)</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine calls no GitLab and may not use Docker) — on your machine you should see:</strong> <code>jobs.json</code> is an array of real jobs; the script prints one line per tag group (the "fake data" line is no longer true, so delete that print statement). The <code>grep</code> shows the capacity knobs without printing the token. <strong>Done when:</strong> you can state the p50 and the worst queue time of runner <code>jgc-lab</code>.</p></div>

<h3>What about cuongthai.com</h3>
<p>cuongthai.com does not need autoscaling. GitHub Actions only runs lint/typecheck; Docker images are built on a home machine by <code>deploy-nha.sh</code>, and the VPS only pulls and swaps. With one person deploying there is no queue to fix. What it really has met from this lesson is disk: on 18/08/2026 a deploy died with <code>no space left on device</code>, and the project has a weekly disk-cleanup job on the VPS. Autoscaling becomes worth it when many people push code, measured queue time slows the work, and someone owns the system.</p>

<h3>How companies do it</h3>
<ul>
<li>Machines are separated by trust: build machines are single-use and autoscaled; deploy machines are few, narrowly privileged and take no unknown jobs.</li>
<li><code>config.toml</code>, JCasC and the infrastructure code creating the machine group live in Git and change through merge requests.</li>
<li>Every cloud has a cap; alerts fire when queue time exceeds the agreed threshold and when the bill jumps.</li>
<li>Caches live off the machine (a distributed <code>[runners.cache]</code> as in "Single-use or kept", artifact repository — <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-5-kho-artifact">lesson 10.5</a>) so new machines do not download everything from the internet again.</li>
<li>GitLab's fleet scaling guide says autoscaled instance runner setups should start with at least two runner managers, so one failure does not stop everyone.</li>
<li>First-week interns are often asked: "why is this job pending", "the agent's disk is full", add <code>buildDiscarder</code> and timeouts to old jobs, build a queue-time table per tag.</li>
</ul>

<h3>What the interviewer will ask</h3>
<p><strong>1 (intern). "Builds queue for a long time. What do you check?"</strong> Sample: "Read the waiting reason; check a machine with that label/tag is online; check free executors or concurrent slots; look for hung jobs holding slots; only then talk about more machines." Follow-up: "Why not add machines first?" — with a wrong label, any number of machines is useless. Common mistake: answering only "raise concurrent".</p>
<p><strong>2 (fresher). "What do ephemeral agents give and take?"</strong> Sample: "A clean environment, safe destruction, fewer traces; the price is boot time and local cache." Follow-up: "How do you make up for the cache?" — external cache, machine or agent images with tools pre-baked. Common mistake: calling ephemeral "completely secure".</p>
<p><strong>3 (1–2 years). "Configure scaling for a team busy in the morning and quiet at night."</strong> Sample: "A cap set by budget; warm machines during working hours via two policy blocks (a base block with idle_count = 0, then a later one with periods and timezone for working hours); zero outside them; measure queue time and adjust." Follow-up: "What if idle_count is 0 all day?" — every job pays the boot time. Common mistake: forgetting the cap.</p>
<p><strong>4 (3+ years). "The CI bill doubled. What do you do?"</strong> Sample: "Break minutes down by project and job; find redundant pipelines, hung jobs, oversized machines, broken caches; enable cancelling of redundant pipelines and rules that run only when needed; consider self-hosting after counting human hours." Follow-up: "Cut money without cutting test quality?" — remove duplicate runs, not tests. Common mistake: proposing to switch tests off.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>01-hang-doi.mjs</code>. Change the <code>gpu</code> job to tag <code>docker</code> with <code>duration</code> 300 and run again.</li>
<li>In <code>config-autoscale.toml</code>, set both <code>max_instances</code> and <code>concurrent</code> to 10, rerun <code>02-soi-toml.py</code> then <code>03-mo-phong.mjs</code>. Compare the worst waits.</li>
<li>In <code>06-chi-phi.mjs</code>, replace the seconds with your real job times.</li>
<li>Write a 5-line proposal for the team: the cap, how many warm machines, which job must never be cancelled, and why.</li>
</ol><p><strong>Done when:</strong> in step 1 the <code>tag gpu</code> line is gone and tag <code>docker</code> reports 4 jobs; in step 2 <code>autoscale.json</code> says <code>"max_instances": 10</code> and the three autoscaled lines print the cap 10; the proposal has a cap number and names the deploy job.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Autoscaling</span><span class="v">Adding and removing machines with the load, under a cap.</span></div>
<div class="kv"><span class="k">Ephemeral</span><span class="v">A machine or container deleted after its task.</span></div>
<div class="kv"><span class="k">Fleeting plugin</span><span class="v">The part of GitLab Runner that talks to a cloud to create and delete machines.</span></div>
<div class="kv"><span class="k">Cloud (in Jenkins)</span><span class="v">Plugin configuration that lets Jenkins create agents by label.</span></div>
<div class="kv"><span class="k">Idle</span><span class="v">Powered on without work; still costs money.</span></div>
<div class="kv"><span class="k">Compute minute</span><span class="v">GitLab's unit: run minutes times the machine factor.</span></div>
<div class="kv"><span class="k">Interruptible</span><span class="v">A job that may be cancelled when a newer run exists.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Before adding machines ask: is there a matching machine, a free slot, and a slot held for nothing.</li>
<li>GitLab scales with the Docker Autoscaler or Instance executor plus a fleeting plugin; Jenkins with cloud plugins (Kubernetes, Docker, EC2).</li>
<li>The machine cap is the spending cap; warm machines buy shorter waits with money.</li>
<li>Single-use machines stop false greens and leftover traces, at the price of boot time and cache.</li>
<li>Fight full disks with expiry in the pipeline first, filtered cleanup second.</li>
<li>Cancelling redundant pipelines and setting timeouts is the cheapest saving; deploy jobs must not be interrupted.</li>
</ul>

<a class="link-card" href="https://docs.gitlab.com/runner/executors/docker_autoscaler/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab — Docker Autoscaler executor</span><span class="lc-sub">Example configurations for AWS, Google Cloud, Azure and the machine-group requirements.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/runner/fleet_scaling/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab — Runner fleet scaling</span><span class="lc-sub">Designing a runner fleet and the queue and capacity metrics.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/pipelines/compute_minutes/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab — Compute minutes</span><span class="lc-sub">The formula, machine factors and current quota.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/kubernetes/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Kubernetes plugin</span><span class="lc-sub">Pod templates, idleMinutes, podRetention and retries when a pod is lost.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/docker-plugin/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Docker plugin</span><span class="lc-sub">Agents as containers, with a Configuration as Code example.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/ec2/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Amazon EC2 plugin</span><span class="lc-sub">Start agents on EC2 on demand and kill them when unused.</span></span>
</a>
<a class="link-card" href="https://docs.docker.com/reference/cli/docker/system/prune/" target="_blank" rel="noopener">
  <span class="lc-ico">🧹</span>
  <span class="lc-body"><span class="lc-title">Docker — system prune</span><span class="lc-sub">Exactly what each flag removes, and the age filter.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.2 · Co giãn và chi phí</span>
<h2>Hàng đợi dài không tự hết khi mua thêm máy: đo chỗ nghẽn trước, rồi mới cho máy tự sinh tự huỷ trong một cái trần</h2>
<p class="lead">Bài này trả lời: vì sao build phải chờ, làm sao tạo agent (máy chạy build của Jenkins) và runner (máy nhận job của GitLab) theo nhu cầu, vì sao đĩa đầy, và tiền đi đâu. Học xong, bạn đọc được một cấu hình tự co giãn, chỉ ra trần của nó, và tính nháp được số phút build mỗi tháng.</p>

<p>Tình huống OJT (thực tập tại doanh nghiệp): 9 giờ sáng thứ Hai, nhóm lập trình nhắn "pipeline cứ pending (đang chờ) 10 phút". Anh/chị phụ trách bảo: "Em xem thiếu máy thật hay không rồi hẵng xin thêm máy". Câu trả lời "chắc yếu máy" không dùng được. Bạn cần số.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-13-4-mo-rong">GitHub Actions 13.4 — Mở rộng runner</a>: tự co giãn (autoscaling: tự thêm bớt máy theo tải) phải trả lời ba câu — cần bao nhiêu máy, máy mới đăng ký thế nào không cần người, khi nào được huỷ. Máy ephemeral (dùng một lần) làm câu thứ ba dễ hẳn. Bài này chỉ nói cách <strong>Jenkins và GitLab</strong> làm ba việc đó, cộng chuyện đĩa và tiền.</p></div>
<p>Trong khoá này, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-2-controller-agent">bài 1.2</a> dạy executor (suất chạy một việc) và label (nhãn chọn máy), <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-3-runner">bài 6.3</a> dạy runner, tag và executor của GitLab, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-2-k8s-agent">bài 3.2</a> dạy agent là pod trên Kubernetes. Bài này đứng trên ba bài đó.</p>

<h3>Liên tưởng: hãng taxi lúc tan tầm</h3>
<p>Jenkins controller giống tổng đài taxi, agent là xe, executor là số chỗ nhận cuốc. Khách chờ lâu có nhiều lý do: không xe nào đúng loại khách cần, xe đủ loại nhưng đang bận hết, hoặc xe mới gọi còn đang trên đường tới. Mỗi lý do chữa một cách. Gọi thêm xe 4 chỗ không giúp khách đang chờ xe 7 chỗ.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Hỏi 1</span><span class="lz-t">Có máy đúng nhãn không?</span><span class="lz-d">Không có máy online mang label/tag đó thì chờ mãi. Sửa nhãn hoặc bật máy.</span></div>
<div class="lz-step"><span class="lz-k">Hỏi 2</span><span class="lz-t">Máy đúng nhãn còn chỗ không?</span><span class="lz-d">Hết executor, hết concurrent: đây mới là thiếu sức chứa.</span></div>
<div class="lz-step"><span class="lz-k">Hỏi 3</span><span class="lz-t">Chỗ có bị giữ không công?</span><span class="lz-d">Job treo không có timeout, pipeline cũ vẫn chạy dù đã có commit mới.</span></div>
<div class="lz-step"><span class="lz-k">Hỏi 4</span><span class="lz-t">Máy mới khởi động bao lâu?</span><span class="lz-d">Có co giãn mà vẫn chờ: tạo máy, kéo ảnh, tải lại cache.</span></div>
</div>

<h3>Hàng đợi dài: đo trước, mua sau</h3>
<p>Mở chỗ nào để thấy hàng đợi? Ở Jenkins, khung <strong>Build Queue</strong> bên trái trang chính; rê chuột vào mục đang chờ để đọc lý do. Ở GitLab, job ở trạng thái <code>pending</code>, và API jobs trả hai trường hữu ích: <code>queued_duration</code> (giây đã chờ) và <code>duration</code> (giây đã chạy).</p>
<p>Tạo thư mục <code>jgc-lab/b102</code>. Lưu dữ liệu giả này thành <code>jobs.json</code>:</p>
<pre><code class="language-json">[
  {"name":"lint","tag_list":["jgc-lab"],"queued_duration":4,"duration":45},
  {"name":"test","tag_list":["jgc-lab"],"queued_duration":6,"duration":210},
  {"name":"build-anh","tag_list":["docker"],"queued_duration":95,"duration":320},
  {"name":"lint","tag_list":["jgc-lab"],"queued_duration":52,"duration":44},
  {"name":"test","tag_list":["jgc-lab"],"queued_duration":260,"duration":205},
  {"name":"build-anh","tag_list":["docker"],"queued_duration":410,"duration":335},
  {"name":"lint","tag_list":["jgc-lab"],"queued_duration":3,"duration":47},
  {"name":"test","tag_list":["jgc-lab"],"queued_duration":505,"duration":198},
  {"name":"build-anh","tag_list":["docker"],"queued_duration":720,"duration":301},
  {"name":"do-hieu-nang","tag_list":["gpu"],"queued_duration":3600,"duration":null}
]</code></pre>
<p>Và <code>01-hang-doi.mjs</code> (cần Node 22 trở lên):</p>
<pre><code class="language-javascript">// Đọc danh sách job (dạng trường của API jobs GitLab): chờ ở đâu, vì sao
import fs from 'node:fs';
console.log('DỮ LIỆU GIẢ (không phải đo từ GitLab) — tên trường theo API jobs: tag_list, queued_duration, duration (giây)');
const jobs = JSON.parse(fs.readFileSync(new URL('jobs.json', import.meta.url), 'utf8'));

// giá trị tại vị trí p% của dãy đã xếp (cách "hạng gần nhất")
const phanVi = (a, p) =&gt; [...a].sort((x, y) =&gt; x - y)[Math.ceil((p / 100) * a.length) - 1];

const theoTag = Map.groupBy(jobs, (j) =&gt; j.tag_list.join(','));
for (const [tag, ds] of theoTag) {
  const cho = ds.map((j) =&gt; j.queued_duration);
  const chay = ds.filter((j) =&gt; j.duration !== null);
  console.log(&#96;tag &#36;{tag.padEnd(8)} &#36;{ds.length} job | chờ p50 &#36;{phanVi(cho, 50)}s, tệ nhất &#36;{Math.max(...cho)}s&#96;);
  if (chay.length === 0) {
    console.log('  -&gt; không job nào bắt đầu: kiểm có runner online mang tag này không (thêm máy tag khác vô ích)');
    continue;
  }
  const tongCho = cho.reduce((a, b) =&gt; a + b, 0);
  const tongChay = chay.reduce((a, j) =&gt; a + j.duration, 0);
  const tiSo = (tongCho / tongChay).toFixed(1);
  console.log(&#96;  -&gt; tổng chờ / tổng chạy = &#36;{tiSo}&#36;{tiSo &gt;= 1 ? ': chờ lâu hơn làm, thiếu chỗ chạy' : ': chủ yếu là thời gian chạy'}&#96;);
}</code></pre>
<p>Chạy <code>node 01-hang-doi.mjs</code> (máy soạn: macOS arm64, Node 26.8.1):</p>
<div class="out">DỮ LIỆU GIẢ (không phải đo từ GitLab) — tên trường theo API jobs: tag_list, queued_duration, duration (giây)
tag jgc-lab  6 job | chờ p50 6s, tệ nhất 505s
  -&gt; tổng chờ / tổng chạy = 1.1: chờ lâu hơn làm, thiếu chỗ chạy
tag docker   3 job | chờ p50 410s, tệ nhất 720s
  -&gt; tổng chờ / tổng chạy = 1.3: chờ lâu hơn làm, thiếu chỗ chạy
tag gpu      1 job | chờ p50 3600s, tệ nhất 3600s
  -&gt; không job nào bắt đầu: kiểm có runner online mang tag này không (thêm máy tag khác vô ích)</div>
<p><strong>p50</strong> (trung vị: một nửa số job chờ ít hơn con số này) của tag <code>jgc-lab</code> chỉ 6 giây, nhưng job tệ nhất chờ 505 giây. Nếu chỉ báo con số "giữa", bạn sẽ kết luận mọi thứ ổn. Người dùng thì nhớ cái đuôi tệ. Còn tag <code>gpu</code> là bệnh khác hẳn: không phải chậm, mà là không ai nhận.</p>
<table>
<thead><tr><th>Dấu hiệu</th><th>Nguyên nhân hay gặp</th><th>Việc nên làm</th></tr></thead>
<tbody>
<tr><td>Một nhãn chờ vô hạn</td><td>Máy offline, gõ sai tag/label, runner protected mà nhánh không protected</td><td>Sửa cấu hình, không mua máy</td></tr>
<tr><td>Chờ dồn vào vài giờ trong ngày</td><td>Tải theo đợt</td><td>Co giãn, hoặc dời job đêm ra khỏi giờ cao điểm</td></tr>
<tr><td>Chờ cả ngày, máy luôn bận</td><td>Thiếu sức chứa, hoặc job quá chậm</td><td>Rút thời gian job (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-2-cache-artifacts">cache, bài 7.2</a>), rồi thêm máy</td></tr>
<tr><td>Jenkins đánh agent offline</td><td>Jenkins theo dõi đĩa trống, chỗ tạm, swap, lệch giờ, độ trễ; vượt ngưỡng thì cho node offline</td><td>Đọc lý do trên trang node, dọn đĩa</td></tr>
</tbody>
</table>
<p>Đội vận hành GitLab Runner tự host còn có số đo sẵn cho Prometheus (hệ thu thập số liệu), ví dụ <code>gitlab_runner_job_queue_duration_seconds</code> (phân bố thời gian chờ). Theo dõi dài hạn là việc của <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-3-giam-sat">bài 10.3</a>.</p>

<h3>Tăng sức chứa trên một máy: những cái núm và giới hạn</h3>
<table>
<thead><tr><th>Núm</th><th>Ở đâu</th><th>Nghĩa</th></tr></thead>
<tbody>
<tr><td><code>concurrent</code></td><td>đầu tệp <code>config.toml</code> của runner</td><td>Tổng job cùng lúc của cả tiến trình runner. Không được đặt 0.</td></tr>
<tr><td><code>limit</code></td><td>trong <code>[[runners]]</code></td><td>Trần riêng cho runner đó; 0 (mặc định) là không giới hạn riêng.</td></tr>
<tr><td><code>request_concurrency</code></td><td>trong <code>[[runners]]</code></td><td>Số lời xin việc gửi đồng thời tới GitLab; mặc định 1.</td></tr>
<tr><td><code>check_interval</code></td><td>đầu tệp</td><td>Số giây giữa hai lần hỏi việc; mặc định 3.</td></tr>
<tr><td>Number of executors</td><td>cấu hình node trong Jenkins</td><td>Số build cùng lúc trên node đó.</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "hàng đợi dài thì tăng concurrent từ 2 lên 10".</strong> Đổi con số không đẻ thêm CPU hay RAM. Mười job tranh nhau một máy: job nào cũng chậm, và có thể bị hệ điều hành giết vì hết RAM (exit 137). cuongthai.com từng gặp đúng mã đó khi build song song trên VPS. Cách tránh: tăng từng nấc, đo thời gian <em>chạy</em> của job sau mỗi nấc; thời gian chạy phình ra là đã quá tải.</p></div>

<h3>GitLab: tạo máy theo nhu cầu bằng Docker Autoscaler</h3>
<p>Theo tài liệu runner, hai executor tự co giãn nên dùng là <strong>Docker Autoscaler</strong> (job chạy trong container trên máy được tạo thêm) và <strong>Instance</strong> (job chạy thẳng trên máy được tạo thêm). Chúng thay cho Docker Machine mà bạn còn gặp trong bài hướng dẫn cũ. Cả hai dùng <strong>fleeting plugin</strong> (phần bổ trợ nói chuyện với một nhà cung cấp cloud để xin và trả máy); có bản chính thức cho AWS, Google Cloud và Azure.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Runner manager (máy quản lý)</div><div class="lz-nsub">Máy nhỏ luôn bật. Hỏi GitLab xin job. Nó không tự build.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Fleeting plugin</div><div class="lz-nsub">Bảo cloud tăng số máy trong nhóm máy (trên AWS là Auto Scaling group).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Máy tạm khởi động</div><div class="lz-nsub">Có Docker sẵn trong ảnh máy. Manager nối vào và chạy container của job.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Xong job thì xoá máy</div><div class="lz-nsub">Với max_use_count = 1, mỗi máy chỉ phục vụ một job.</div></div></div>
</div>
<p><strong>Máy mới đăng ký thế nào mà không cần người?</strong> Nó không đăng ký. Chỉ runner manager đăng ký với GitLab (bằng token trong <code>config.toml</code>). Máy tạm không cần cài GitLab Runner, và tài liệu Docker Autoscaler yêu cầu chúng <em>không</em> được tự đăng ký làm runner. Fleeting plugin đưa cho manager thông tin kết nối (địa chỉ, tài khoản, khoá hoặc mật khẩu tạm), rồi manager nối vào máy và điều khiển Docker trên đó. Phía GitLab trước sau chỉ thấy một runner.</p>
<p>Lưu tệp này thành <code>config-autoscale.toml</code>. Đây là bản minh hoạ; token là chuỗi giả:</p>
<pre><code class="language-text">concurrent = 6                   # cả tiến trình: tối đa 6 job cùng lúc

[[runners]]
  name = "jgc-autoscale"
  url = "https://gitlab.com/"
  token = "TOKEN_GIA_CHI_DE_MINH_HOA"
  executor = "docker-autoscaler"

  [runners.docker]
    image = "node:22"
    privileged = false

  [runners.autoscaler]
    plugin = "aws:1"             # plugin fleeting nói chuyện với cloud
    capacity_per_instance = 1    # mỗi máy 1 job
    max_use_count = 1            # dùng 1 lần rồi bỏ
    max_instances = 6            # TRẦN số máy = trần tiền

    [runners.autoscaler.plugin_config]
      name = "jgc-ci-asg"        # tên Auto Scaling group đã tạo sẵn

    [[runners.autoscaler.policy]]
      idle_count = 1             # giữ 1 máy chờ sẵn
      idle_time = "10m0s"</code></pre>
<table>
<thead><tr><th>Khoá</th><th>Trả lời câu hỏi</th></tr></thead>
<tbody>
<tr><td><code>capacity_per_instance</code></td><td>Một máy chạy mấy job cùng lúc?</td></tr>
<tr><td><code>max_use_count</code></td><td>Một máy được dùng mấy lần trước khi bị loại?</td></tr>
<tr><td><code>max_instances</code></td><td>Nhiều nhất bao nhiêu máy? Đây là trần tiền của bạn.</td></tr>
<tr><td><code>idle_count</code></td><td>Giữ sẵn bao nhiêu sức chứa rảnh để job mới khỏi chờ khởi động?</td></tr>
<tr><td><code>idle_time</code></td><td>Máy rảnh bao lâu thì bị xoá?</td></tr>
</tbody>
</table>
<p>Trong ví dụ của tài liệu, <code>concurrent</code> bằng <code>max_instances</code> × <code>capacity_per_instance</code>.</p>
<h4>Giữ máy ấm trong giờ làm, ngoài giờ về 0</h4>
<p>Một "máy ấm" là máy đã bật sẵn, đang chờ việc. Muốn chỉ có nó trong giờ làm, bạn viết <em>hai</em> khối <code>policy</code>: khối nền áp dụng mọi lúc, khối thứ hai chỉ áp dụng trong khoảng giờ ghi ở <code>periods</code>. Khi nhiều khối cùng khớp một thời điểm, <strong>khối nằm sau thắng</strong>.</p>
<pre><code class="language-text"># CHƯA CHẠY. Trích: thay cho khối policy trong config-autoscale.toml
[[runners.autoscaler.policy]]    # khối nền: mọi lúc
  idle_count = 0
  idle_time = "2m0s"

[[runners.autoscaler.policy]]    # giờ làm: đặt SAU nên thắng khi khớp
  periods = ["* 8-17 * * mon-fri"]
  timezone = "Asia/Ho_Chi_Minh"
  idle_count = 1
  idle_time = "10m0s"</code></pre>
<p><code>periods</code> viết theo kiểu cron, năm ô cách nhau bằng dấu cách. Ở đây nó không có nghĩa "chạy một lệnh lúc đó" mà là "khối này có hiệu lực trong những phút đó". Bỏ <code>periods</code> thì khối khớp mọi lúc. <code>timezone</code> nói giờ đó tính theo múi nào; bỏ trống thì theo giờ của máy runner manager.</p>
<table>
<thead><tr><th>Ô</th><th>Giá trị</th><th>Đọc là</th></tr></thead>
<tbody>
<tr><td>phút</td><td><code>*</code></td><td>mọi phút</td></tr>
<tr><td>giờ</td><td><code>8-17</code></td><td>từ 08:00 đến 17:59</td></tr>
<tr><td>ngày trong tháng</td><td><code>*</code></td><td>ngày nào cũng được</td></tr>
<tr><td>tháng</td><td><code>*</code></td><td>tháng nào cũng được</td></tr>
<tr><td>thứ trong tuần</td><td><code>mon-fri</code></td><td>thứ Hai đến thứ Sáu</td></tr>
</tbody>
</table>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Thứ Ba 07:30</span><span class="lz-t">chỉ khối nền khớp</span><span class="lz-d">idle_count = 0: không giữ máy chờ. Job đến lúc này phải chờ máy khởi động.</span></div>
<div class="lz-step"><span class="lz-k">Thứ Ba 10:00</span><span class="lz-t">cả hai khớp, khối sau thắng</span><span class="lz-d">idle_count = 1: luôn cố giữ chỗ rảnh cho một job.</span></div>
<div class="lz-step"><span class="lz-k">Thứ Ba 20:00</span><span class="lz-t">quay về khối nền</span><span class="lz-d">Máy rảnh quá idle_time bị xoá, số máy về 0.</span></div>
<div class="lz-step"><span class="lz-k">Chủ nhật 10:00</span><span class="lz-t">chỉ khối nền khớp</span><span class="lz-d">Đúng giờ nhưng sai thứ, nên vẫn là 0.</span></div>
</div>
<p>Nếu đội bắt đầu đẩy mã lúc 8 giờ, hãy cân nhắc mở khung từ 7 giờ để máy kịp khởi động. "Về 0" chỉ nói về máy chờ sẵn: job đến ban đêm vẫn được tạo máy để chạy, trong giới hạn <code>max_instances</code>. Đoạn trên chưa chạy với runner thật trong bài.</p>
<p>Soi tệp bằng <code>02-soi-toml.py</code> (cần Python 3.11 trở lên vì dùng <code>tomllib</code>). Chép <code>config-autoscale.toml</code> thành <code>config-xau.toml</code>, rồi sửa bản chép: xoá dòng <code>max_instances</code>, đặt <code>max_use_count = 0</code>, <code>privileged = true</code>, <code>concurrent = 20</code>.</p>
<pre><code class="language-python"># Đọc config.toml bằng thư viện chuẩn của Python 3.11+, soi vài điểm hay quên
import json, sys, tomllib
from pathlib import Path

here = Path(__file__).parent
for ten in ("config-autoscale.toml", "config-xau.toml"):
    c = tomllib.loads((here / ten).read_text(encoding="utf-8"))
    r = c["runners"][0]
    a = r["autoscaler"]
    print(f"== {ten}: executor={r['executor']}, khoá autoscaler: {', '.join(a)}")
    loi = []
    if not a.get("max_instances"):
        loi.append("không đặt max_instances: không có trần số máy")
    elif c["concurrent"] != a["max_instances"] * a["capacity_per_instance"]:
        loi.append("concurrent khác max_instances x capacity_per_instance")
    if a.get("max_use_count") != 1:
        loi.append("max_use_count khác 1: máy được dùng lại cho job sau")
    if r["docker"].get("privileged"):
        loi.append("privileged = true: job gần như có quyền của máy chủ")
    print("&#92;n".join("  ! " + x for x in loi) if loi else "  đạt 4 điểm soi")
    if ten == "config-autoscale.toml":
        so = {k: a[k] for k in ("capacity_per_instance", "max_use_count", "max_instances")}
        so.update(a["policy"][0])
        (here / "autoscale.json").write_text(json.dumps(so, indent=2) + "&#92;n", encoding="utf-8")</code></pre>
<p>Chạy <code>python3 02-soi-toml.py</code>:</p>
<div class="out">== config-autoscale.toml: executor=docker-autoscaler, khoá autoscaler: plugin, capacity_per_instance, max_use_count, max_instances, plugin_config, policy
  đạt 4 điểm soi
== config-xau.toml: executor=docker-autoscaler, khoá autoscaler: plugin, capacity_per_instance, max_use_count, plugin_config, policy
  ! không đặt max_instances: không có trần số máy
  ! max_use_count khác 1: máy được dùng lại cho job sau
  ! privileged = true: job gần như có quyền của máy chủ</div>
<p>Bốn điểm soi này là quy tắc <em>của bài</em>, không phải trình kiểm của GitLab. Runner chấp nhận cấu hình "xấu" mà không phàn nàn gì về chuyện tiền.</p>
<p>Trên máy runner manager thật, bạn cài plugin rồi xem danh sách:</p>
<pre><code class="language-bash">gitlab-runner fleeting install
gitlab-runner fleeting list</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có GitLab Runner và không chạm tài khoản cloud) — trên máy bạn, cần thấy:</strong> lệnh đầu tải đúng plugin khai trong <code>config.toml</code>, lệnh sau liệt kê nó. Với AWS, tài liệu còn đòi Auto Scaling group có số máy mong muốn và tối thiểu bằng 0, bật bảo vệ khi thu nhỏ (scale-in protection), tạm ngưng AZRebalance, và không gắn chính sách co giãn riêng — vì runner mới là bên quyết định. <strong>Đạt khi:</strong> đẩy một job thì số máy trong nhóm tăng, job xong thì giảm. Máy cloud tính tiền: chỉ thử khi bạn có tài khoản được phép và đã đặt cảnh báo chi phí.</p></div>
<p>Nếu đã có cụm Kubernetes, Kubernetes executor (mỗi job một pod, bài 6.3) là đường khác. Lưu ý Kubernetes không tự thêm node (máy của cụm): cụm chỉ thêm máy nếu đã cài Cluster Autoscaler/Karpenter hoặc bật autoscaling cho node pool; không có thì pod nằm <code>Pending</code>. Chuyện đó sẽ học kỹ ở khoá <a href="/courses/kubernetes">Kubernetes</a>.</p>

<h3>Jenkins: khai một "cloud", controller tự gọi agent</h3>
<p>Jenkins phân biệt agent cấp cố định (bạn thêm tay) và cấp động qua Kubernetes, Amazon EC2, Azure, Google Cloud… Cấu hình cấp động gọi là <strong>cloud</strong> (nguồn sinh agent), và mỗi loại là một plugin. Khi build xin một label mà chưa máy nào rảnh, plugin tạo agent mang label đó.</p>
<table>
<thead><tr><th>Plugin</th><th>Agent là gì</th><th>Núm chính</th></tr></thead>
<tbody>
<tr><td><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-2-k8s-agent">Kubernetes</a></td><td>một pod</td><td>Container Cap (trần), <code>idleMinutes</code> (giữ pod để dùng lại), <code>podRetention</code> (có giữ pod sau đó không), <code>retries</code></td></tr>
<tr><td>Docker</td><td>một container trên máy Docker</td><td><code>containerCap</code></td></tr>
<tr><td>Amazon EC2</td><td>một máy ảo</td><td><code>instanceCapStr</code> (trần), <code>idleTerminationMinutes</code>, <code>maxTotalUses</code>, <code>minimumNumberOfSpareInstances</code></td></tr>
</tbody>
</table>
<p>Với EC2 plugin, trang plugin ghi mặc định máy rảnh quá 30 phút thì bị tắt hoặc huỷ. Với Kubernetes plugin, <code>idleMinutes</code> lớn hơn 0 nghĩa là pod <em>được dùng lại</em>: build sau nhanh hơn nhưng không còn sạch tuyệt đối.</p>
<p>Khai cloud bằng <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-2-jcasc">JCasC (bài 5.2)</a> để review được trong Git. Tệp <code>jenkins-cloud.yaml</code>, theo cấu trúc ví dụ trên trang Docker plugin (địa chỉ là giả):</p>
<pre><code class="language-yaml">jenkins:
  numExecutors: 0
  clouds:
    - docker:
        name: "docker-lab"
        containerCap: 3
        dockerApi:
          dockerHost:
            uri: "tcp://may-build.noi-bo.example:2376"
        templates:
          - name: "node-tam"
            labelString: "docker-agent"
            remoteFs: "/home/jenkins/agent"
            mode: EXCLUSIVE
            dockerTemplateBase:
              image: "registry.noi-bo.example/ci/inbound-agent-node:22-jdk21"  # ảnh GIẢ: tự build từ agent.Dockerfile
            connector:
              jnlp: {}</code></pre>
<p><strong>Ảnh agent phải có sẵn công cụ mà job cần.</strong> <code>ci/test.sh</code> của LabFlow chạy <code>node --test</code>, còn ảnh gốc <code>jenkins/inbound-agent:jdk21</code> không có Node, nên dùng thẳng ảnh gốc thì build đỏ với lỗi không tìm thấy <code>node</code> (cùng lý do <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a> phải chép Node vào agent). Vì vậy tệp trên trỏ tới một ảnh riêng. Tên <code>registry.noi-bo.example/…</code> là <em>giả</em>: bạn tự build từ <code>agent.Dockerfile</code> dưới đây, đẩy lên registry của mình rồi sửa dòng <code>image</code>.</p>
<pre><code class="language-text"># Ảnh agent riêng: bạn phải tự build và đẩy lên registry của mình
FROM node:22-bookworm-slim AS node

FROM jenkins/inbound-agent:jdk21
USER root
COPY --from=node /usr/local/bin/node /usr/local/bin/node
RUN node --version
USER jenkins</code></pre>
<pre><code class="language-bash">docker build -f agent.Dockerfile -t registry.noi-bo.example/ci/inbound-agent-node:22-jdk21 .
docker push registry.noi-bo.example/ci/inbound-agent-node:22-jdk21</code></pre>
<p><strong>Agent mới đăng ký thế nào mà không cần người?</strong> Với Docker plugin dùng connector <code>jnlp</code>, controller tự làm cả hai đầu: nó tạo node trong Jenkins, rồi khởi động container và đưa cho container tên node cùng secret (chuỗi bí mật riêng của node đó). Agent trong container dùng chúng để <em>nối về</em> controller. Vì thế container phải gọi được địa chỉ của Jenkins. So với GitLab: ở Jenkins mỗi agent tạm là một node hiện trong danh sách; ở Docker Autoscaler máy tạm không xuất hiện thành runner.</p>
<p>Và <code>Jenkinsfile</code> chỉ nói <em>cần</em> label nào, không nói máy nào. Đặt nó trong repo LabFlow và cho job đọc từ Git (<em>Pipeline script from SCM</em>) để agent có <code>ci/test.sh</code>:</p>
<pre><code class="language-text">pipeline {
  agent { label 'docker-agent' }
  options {
    timeout(time: 20, unit: 'MINUTES')
    disableConcurrentBuilds(abortPrevious: true)
    buildDiscarder(logRotator(numToKeepStr: '20'))
  }
  stages {
    stage('Test') {
      steps { sh 'ci/test.sh' }
    }
  }
  post {
    cleanup { deleteDir() }
  }
}</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Jenkins) — trên máy bạn, cần thấy:</strong> sau khi cài Docker plugin và nạp cấu hình, mục Clouds có <code>docker-lab</code>; chạy job thì một node tạm xuất hiện rồi biến mất. Cần một máy Docker mà controller gọi tới được, thêm cấu hình TLS và địa chỉ Jenkins cho agent nối về; đối chiếu trang plugin theo bản bạn cài. Máy Docker đó cũng phải kéo được ảnh agent riêng của bạn; lệnh build và push ở trên cũng chưa chạy. <strong>Đạt khi:</strong> log build ghi tên node tạm, và sau build node đó không còn trong danh sách.</p></div>
<div class="callout danger"><p><strong>Ai gọi được API Docker của một máy thì gần như là root của máy đó.</strong> Đừng mở cổng Docker ra mạng không mã hoá, đừng trỏ cloud vào chính máy production.</p></div>

<h3>Chạy thử: máy cố định hay co giãn, đổi bằng cái gì</h3>
<p><code>03-mo-phong.mjs</code> đọc <code>autoscale.json</code> (do script Python ở trên sinh ra từ tệp TOML) và cho cùng một buổi sáng chạy qua năm phương án. Thời gian khởi động 120 giây và thời gian job 300 giây là <strong>giả định</strong>; hãy thay bằng số của bạn.</p>
<pre><code class="language-javascript">// Cùng một buổi sáng đông job: máy cố định hay máy tạo theo nhu cầu?
import fs from 'node:fs';
console.log('MÔ PHỎNG (không phải GitLab Runner hay Jenkins thật) — ý idle_count / idle_time / max_instances / max_use_count=1 theo docs.gitlab.com/runner/executors/docker_autoscaler');
const cfg = JSON.parse(fs.readFileSync(new URL('autoscale.json', import.meta.url), 'utf8'));

const KHOI_DONG = 120;     // GIẢ ĐỊNH: máy mới mất 120 giây mới nhận được job
const CHAY = 300;          // GIẢ ĐỊNH: mỗi job chạy 300 giây
const CA = 4 * 3600;       // xét 4 giờ
// GIẢ ĐỊNH: 8 job dồn lúc đầu ca, 8 job nữa sau 1 giờ, 4 job rải rác
const den = [...Array(8).keys()].map((i) =&gt; i * 20)
  .concat([...Array(8).keys()].map((i) =&gt; 3600 + i * 20), [6000, 8000, 10000, 12000]);
const idleTime = parseInt(cfg.idle_time, 10) * 60; // "10m0s" -&gt; 600

function coDinh(n) {
  const ranhLuc = Array(n).fill(0);
  const cho = den.map((t) =&gt; {
    const i = ranhLuc.indexOf(Math.min(...ranhLuc));
    const batDau = Math.max(t, ranhLuc[i]);
    ranhLuc[i] = batDau + CHAY;
    return batDau - t;
  });
  return { cho, mayGiay: n * CA };
}

function coGian(idleCount, maxInstances) {
  let may = [], hang = [], mayGiay = 0, k = 0;
  const cho = [];
  for (let t = 0; t &lt; CA; t++) {
    while (k &lt; den.length &amp;&amp; den[k] &lt;= t) hang.push(den[k++]);
    may = may.filter((m) =&gt; !(m.xong !== null &amp;&amp; t &gt;= m.xong)); // dùng một lần: xong job là xoá
    for (const m of may)                                          // máy đã sẵn sàng nhận job chờ lâu nhất
      if (m.xong === null &amp;&amp; t &gt;= m.sanSang &amp;&amp; hang.length) {
        cho.push(t - hang.shift());
        m.xong = t + CHAY;
      }
    const chuaLam = may.filter((m) =&gt; m.xong === null);
    const can = hang.length + idleCount;                          // đủ cho hàng đợi + số chờ sẵn
    for (let i = chuaLam.length; i &lt; can &amp;&amp; may.length &lt; maxInstances; i++)
      may.push({ sanSang: t + KHOI_DONG, xong: null });
    let thua = may.filter((m) =&gt; m.xong === null).length - can;   // thừa và rảnh quá idle_time: xoá
    may = may.filter((m) =&gt; !(thua &gt; 0 &amp;&amp; m.xong === null &amp;&amp; t - m.sanSang &gt;= idleTime &amp;&amp; thua--));
    mayGiay += may.length;
  }
  return { cho, mayGiay };
}

const dong = (ten, { cho, mayGiay }) =&gt; {
  const tb = cho.reduce((a, b) =&gt; a + b, 0) / cho.length;
  console.log(&#96;&#36;{ten.padEnd(28)} chạy &#36;{cho.length}/&#36;{den.length} job | chờ TB &#36;{tb.toFixed(0).padStart(4)}s, tệ nhất &#36;{String(Math.max(...cho)).padStart(4)}s | &#36;{(mayGiay / 60).toFixed(0).padStart(4)} máy-phút&#96;);
};
dong('cố định 2 máy', coDinh(2));
dong('cố định 6 máy', coDinh(6));
for (const idle of [0, cfg.idle_count, 3])
  dong(&#96;co giãn idle_count=&#36;{idle}, trần &#36;{cfg.max_instances}&#96;, coGian(idle, cfg.max_instances));</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab Runner hay Jenkins thật) — ý idle_count / idle_time / max_instances / max_use_count=1 theo docs.gitlab.com/runner/executors/docker_autoscaler
cố định 2 máy                chạy 20/20 job | chờ TB  312s, tệ nhất  780s |  480 máy-phút
cố định 6 máy                chạy 20/20 job | chờ TB   36s, tệ nhất  180s | 1440 máy-phút
co giãn idle_count=0, trần 6 chạy 20/20 job | chờ TB  180s, tệ nhất  420s |  140 máy-phút
co giãn idle_count=1, trần 6 chạy 20/20 job | chờ TB  132s, tệ nhất  420s |  355 máy-phút
co giãn idle_count=3, trần 6 chạy 20/20 job | chờ TB  104s, tệ nhất  420s |  806 máy-phút</div>
<p>Đọc ba điều. Một: hai máy cố định rẻ nhưng chờ tệ nhất 780 giây. Hai: sáu máy cố định chờ ít nhất, nhưng tốn 1440 máy-phút vì máy ngồi không vẫn tính. Ba: co giãn tiết kiệm máy-phút, nhưng job không bao giờ nhanh hơn thời gian khởi động nếu không có máy chờ sẵn; tăng <code>idle_count</code> thì mua thời gian bằng tiền.</p>
<p>Chú ý cả dòng "tệ nhất 420s" không đổi khi tăng <code>idle_count</code>: đợt dồn đầu ca đã chạm trần 6 máy. Muốn rút nó thì phải nâng trần hoặc rút thời gian job. Mô phỏng bỏ qua giá khác nhau giữa các loại máy, phút tính tiền tối thiểu của cloud, và việc máy tạo hỏng.</p>

<h3>Dùng một lần hay giữ lại: chuyện không chỉ về tốc độ</h3>
<p>Máy giữ lại giống ly sứ ở quán chỉ tráng sơ; máy dùng một lần giống ly giấy. Tráng sơ thì nhanh, nhưng khách sau có thể uống phải đường của khách trước. <code>04-ban-sach.mjs</code> chạy thật một ví dụ: commit 2 đổi tên tệp nhưng quên sửa test.</p>
<pre><code class="language-javascript">// Cùng một commit lỗi, hai kiểu máy: giữ lại workspace và dùng một lần
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

function ghi(goc, tep) {
  for (const [ten, noiDung] of Object.entries(tep)) {
    fs.mkdirSync(path.dirname(path.join(goc, ten)), { recursive: true });
    fs.writeFileSync(path.join(goc, ten), noiDung);
  }
}
const testCu = "import { gia } from './dist/gia.mjs';&#92;nif (gia(2) !== 20) process.exit(1);&#92;n";
const commit1 = { 'src/gia.mjs': 'export const gia = (n) =&gt; n * 10;&#92;n', 'test.mjs': testCu };
// commit 2: đổi tên gia.mjs thành price.mjs nhưng QUÊN sửa test
const commit2 = { 'src/price.mjs': 'export const gia = (n) =&gt; n * 10;&#92;n', 'test.mjs': testCu };

function build(ws, commit) {
  fs.rmSync(path.join(ws, 'src'), { recursive: true, force: true }); // checkout: src khớp commit
  ghi(ws, commit);
  fs.cpSync(path.join(ws, 'src'), path.join(ws, 'dist'), { recursive: true }); // "build"
  const r = spawnSync(process.execPath, ['test.mjs'], { cwd: ws });
  const dist = fs.readdirSync(path.join(ws, 'dist')).sort().join(', ');
  return &#96;&#36;{r.status === 0 ? 'XANH' : 'ĐỎ  '} | dist/: &#36;{dist}&#96;;
}
const moi = () =&gt; fs.mkdtempSync(path.join(os.tmpdir(), 'jgc-ws-'));

const giuLai = moi();
console.log('máy GIỮ LẠI  commit 1:', build(giuLai, commit1));
console.log('máy GIỮ LẠI  commit 2:', build(giuLai, commit2));
const a = moi(), b = moi();
console.log('DÙNG MỘT LẦN commit 1:', build(a, commit1));
console.log('DÙNG MỘT LẦN commit 2:', build(b, commit2));
for (const d of [giuLai, a, b]) fs.rmSync(d, { recursive: true, force: true });</code></pre>
<div class="out">máy GIỮ LẠI  commit 1: XANH | dist/: gia.mjs
máy GIỮ LẠI  commit 2: XANH | dist/: gia.mjs, price.mjs
DÙNG MỘT LẦN commit 1: XANH | dist/: gia.mjs
DÙNG MỘT LẦN commit 2: ĐỎ   | dist/: price.mjs</div>
<p>Máy giữ lại báo <strong>xanh giả</strong>: tệp <code>dist/gia.mjs</code> của lần trước vẫn nằm đó. Máy sạch bắt được lỗi. Ví dụ này giống workspace Jenkins không được dọn. GitLab Runner theo mặc định có bước <code>git clean</code> trong thư mục project, nhưng những gì nằm ngoài thư mục đó (cài đặt toàn cục, thư mục nhà, ảnh Docker) trên máy giữ lại vẫn còn.</p>
<table>
<thead><tr><th></th><th>Dùng một lần</th><th>Giữ lại</th></tr></thead>
<tbody>
<tr><td>Độ sạch</td><td>Mỗi job bắt đầu từ ảnh gốc</td><td>Mang dấu vết job trước</td></tr>
<tr><td>Tốc độ job đầu</td><td>Phải chờ tạo máy, tải lại</td><td>Cache đã ấm</td></tr>
<tr><td>Đĩa</td><td>Mất theo máy</td><td>Phình dần, phải dọn</td></tr>
<tr><td>Điều tra sau sự cố</td><td>Log phải gửi ra ngoài trước khi máy mất</td><td>Còn trên máy</td></tr>
<tr><td>Job từ fork/PR lạ</td><td>Thiệt hại gói trong một máy sắp bị xoá</td><td>Mã độc có thể nằm chờ job sau</td></tr>
</tbody>
</table>
<p><strong>Cache đi đâu khi máy bị xoá?</strong> Với GitLab Runner chưa cấu hình gì thêm, <code>cache:</code> được lưu ngay trên máy chạy job. Runner co giãn xoá máy thì cache mất theo, nên job sau tải lại từ đầu dù <code>.gitlab-ci.yml</code> vẫn khai <code>cache:</code>. Cách chữa là <strong>cache phân tán</strong> (cache cất ở kho đối tượng ngoài máy, ví dụ S3): máy mới tải về lúc bắt đầu job và đẩy lên lúc xong.</p>
<pre><code class="language-text"># CHƯA CHẠY. Trích: thêm vào mục [[runners]] đã có trong config.toml
[[runners]]
  [runners.cache]
    Type = "s3"
    Shared = true                # runner khác cũng đọc được cache này
    [runners.cache.s3]
      BucketName = "jgc-ci-cache-vi-du"    # tên giả
      BucketLocation = "ap-southeast-1"    # vùng của bucket</code></pre>
<p>Đoạn này <strong>chưa chạy</strong> trong bài. Bucket phải tạo trước và runner phải có quyền đọc ghi; trên AWS nên cấp bằng IAM role thay vì ghi khoá vào tệp. <code>Shared = true</code> cho nhiều runner dùng chung cache, nên đừng để job không tin được dùng chung kho với job deploy: cache bị đầu độc sẽ đi theo sang máy khác.</p>
<p><strong>Góc kẻ xấu.</strong> Ai gửi được job vào runner thì chạy được mã trên đó. Với máy giữ lại, họ có thể cài sẵn thứ gì đó chờ job deploy. Với co giãn không trần, họ có thể đẻ job liên tục để đào tiền mã hoá bằng tiền của bạn. Phòng: dùng một lần cho mã chưa tin được, đặt <code>max_instances</code>/Container Cap, đặt timeout, tách runner deploy (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-3-bao-mat-agent">bài 3.3</a>), và đặt cảnh báo hoá đơn trên cloud. Máy dùng một lần vẫn còn mạng ra ngoài và vẫn thấy bí mật của job đang chạy: nó không phải lá chắn cho mọi thứ.</p>

<h3>Đĩa đầy vì cache và ảnh</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/docker/learn?lessonSlug=dk-3-5-don-dia">Docker 3.5 — Dọn đĩa</a> và <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-4-day-dia">Deploy VPS 8.4 — ENOSPC</a>: ảnh, container dừng, volume và cache build đều ăn đĩa; "No space left on device" là hết chỗ (hoặc hết inode, tức hết số tệp được phép). Ở đây chỉ nói những thứ CI sinh thêm.</p></div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">controller</span><span class="lz-v">Log và artifact của mọi build trong JENKINS_HOME. Chặn bằng buildDiscarder.</span></div>
<div class="lz-layer"><span class="lz-k">workspace</span><span class="lz-v">Mỗi job, mỗi nhánh một bản mã và node_modules trên agent.</span></div>
<div class="lz-layer"><span class="lz-k">ảnh Docker</span><span class="lz-v">Mỗi lần build đẻ tag mới; ảnh cũ ở lại máy.</span></div>
<div class="lz-layer"><span class="lz-k">cache build</span><span class="lz-v">Tầng đã dựng, phần tải về của cache mount.</span></div>
<div class="lz-layer"><span class="lz-k">volume cache của runner</span><span class="lz-v">Docker executor tạo volume tên bắt đầu bằng runner-, sống qua nhiều job.</span></div>
<div class="lz-layer"><span class="lz-k">artifact trên GitLab</span><span class="lz-v">Hết hạn theo expire_in; không đặt thì theo mặc định của cả bản cài.</span></div>
</div>
<p>Chữa theo thứ tự: <strong>đừng sinh ra</strong> → <strong>tự hết hạn</strong> → <strong>dọn định kỳ</strong>. Hai bước đầu nằm trong pipeline: <code>buildDiscarder(logRotator(numToKeepStr: '20'))</code> chỉ giữ 20 lần chạy gần nhất, <code>deleteDir()</code> trong <code>post { cleanup }</code> dọn workspace, còn bên GitLab là <code>expire_in</code>.</p>
<p>Bước dọn định kỳ cần một script không xoá nhầm. <code>don-workspace.sh</code> mặc định chỉ liệt kê:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dọn workspace cũ. Mặc định CHỈ LIỆT KÊ; thêm --xoa mới xoá thật.
# Dùng: don-workspace.sh &lt;thư-mục-workspace&gt; &lt;số-ngày&gt; [--xoa]
set -euo pipefail

GOC=&#36;{1:?thiếu thư mục workspace}
NGAY=&#36;{2:?thiếu số ngày}
CHE_DO=&#36;{3:-}

[[ $(basename "$GOC") == workspace &amp;&amp; -d $GOC ]] || { echo "từ chối: $GOC không phải thư mục tên workspace" &gt;&amp;2; exit 2; }
[[ $NGAY =~ ^[0-9]+$ ]] || { echo "từ chối: số ngày không hợp lệ" &gt;&amp;2; exit 2; }

find "$GOC" -mindepth 1 -maxdepth 1 -type d -mtime +"$NGAY" | sort | while IFS= read -r d; do
  if [[ -e $d/.dang-chay ]]; then
    echo "giữ (đang chạy): &#36;{d##*/}"
  elif [[ $CHE_DO == --xoa ]]; then
    rm -rf -- "$d"
    echo "đã xoá: &#36;{d##*/}"
  else
    echo "sẽ xoá: &#36;{d##*/}"
  fi
done</code></pre>
<p><code>05-thu-don.mjs</code> dựng workspace giả trong thư mục tạm rồi chạy script thật (cần <code>shellcheck</code>, trình soát lỗi script):</p>
<pre><code class="language-javascript">// Dựng thư mục workspace GIẢ trong thư mục tạm rồi chạy don-workspace.sh thật
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const sh = fileURLToPath(new URL('don-workspace.sh', import.meta.url));
const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'jgc-don-'));
const goc = path.join(tam, 'workspace');
for (const [ten, tuoi, dangChay] of [['labflow-main', 1], ['labflow-pr-12', 20], ['labflow-pr-15', 9], ['bao-cao-dem', 30, true]]) {
  const d = path.join(goc, ten);
  fs.mkdirSync(d, { recursive: true });
  if (dangChay) fs.writeFileSync(path.join(d, '.dang-chay'), '');
  const luc = new Date(Date.now() - tuoi * 86400000);
  fs.utimesSync(d, luc, luc);
}
function chay(...args) {
  console.log('$ don-workspace.sh', args.map((a) =&gt; a.replace(tam, '&lt;tạm&gt;')).join(' '));
  const r = spawnSync('bash', [sh, ...args], { encoding: 'utf8' });
  process.stdout.write((r.stdout + r.stderr).replaceAll(tam, '&lt;tạm&gt;'));
  if (r.status) console.log(&#96;(mã thoát &#36;{r.status})&#96;);
}
chay(goc, '7');
chay(goc, '7', '--xoa');
console.log('còn lại:', fs.readdirSync(goc).sort().join(', '));
chay(tam, '7', '--xoa');
const sc = spawnSync('shellcheck', [sh], { encoding: 'utf8' });
console.log('shellcheck don-workspace.sh:', sc.status === 0 ? 'sạch' : sc.stdout);
fs.rmSync(tam, { recursive: true, force: true });</code></pre>
<div class="out">$ don-workspace.sh &lt;tạm&gt;/workspace 7
giữ (đang chạy): bao-cao-dem
sẽ xoá: labflow-pr-12
sẽ xoá: labflow-pr-15
$ don-workspace.sh &lt;tạm&gt;/workspace 7 --xoa
giữ (đang chạy): bao-cao-dem
đã xoá: labflow-pr-12
đã xoá: labflow-pr-15
còn lại: bao-cao-dem, labflow-main
$ don-workspace.sh &lt;tạm&gt; 7 --xoa
từ chối: &lt;tạm&gt; không phải thư mục tên workspace
(mã thoát 2)
shellcheck don-workspace.sh: sạch</div>
<p>Ba hàng rào: chỉ nhận thư mục tên <code>workspace</code>, mặc định không xoá, và bỏ qua thư mục có dấu <code>.dang-chay</code>. Giới hạn cần biết: dấu đó do job của bạn tự đặt và gỡ, Jenkins không đặt hộ. Và thời gian sửa của một thư mục chỉ đổi khi thêm, xoá, đổi tên mục <em>ngay trong nó</em>, nên thư mục "cũ" vẫn có thể đang được dùng. Trên Jenkins thật, hãy cho node nghỉ nhận build rồi mới dọn tay.</p>
<p>Với Docker trên máy runner, xem trước rồi mới dọn:</p>
<pre><code class="language-bash">docker system df                              # cái gì đang ăn đĩa
docker volume ls --filter name=runner-        # volume cache của runner
docker builder prune --filter until=168h      # cache build cũ hơn 7 ngày
docker system prune --filter until=168h       # container dừng, mạng, ảnh treo cũ</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không được dùng Docker) — trên máy bạn, cần thấy:</strong> lệnh đầu in bảng dung lượng theo loại; hai lệnh <code>prune</code> hỏi xác nhận và báo đã thu lại bao nhiêu. Gói cài GitLab Runner còn có script <code>clear-docker-cache</code> dọn container và volume do runner tạo; nó không xoá ảnh. <strong>Đạt khi:</strong> <code>docker system df</code> sau khi dọn nhỏ hơn trước, và pipeline kế tiếp vẫn xanh (chậm hơn một lần là bình thường).</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đặt cron <code>docker system prune -af --volumes</code> cho chắc.</strong> <code>-a</code> xoá mọi ảnh không container nào dùng, kể cả ảnh bản cũ bạn định lùi về. <code>-f</code> bỏ luôn câu hỏi xác nhận. <code>--volumes</code> xoá volume ẩn danh không dùng. Trên máy chạy chung với dịch vụ thật, đó là xoá theo trí nhớ. Cách tránh: máy build tách khỏi máy production, lọc theo tuổi, không <code>--volumes</code>, và đọc <code>docker system df</code> trước.</p></div>

<h3>Chi phí: phút build, máy ngồi không và giờ người</h3>
<p>GitLab.com đo bằng <strong>compute minute</strong> (phút tính toán): thời gian chạy của job (giây) / 60 × <strong>cost factor</strong> (hệ số theo cỡ máy). Thời gian chờ không tính. Theo trang tài liệu đọc ngày 09/12/2026: Linux x86-64 small hệ số 1, medium 2, large 3; gói Free có 400 compute minute mỗi tháng; runner của project và group (bạn tự host) <em>không</em> bị tính vào hạn mức này. GitHub, để so, tính 0,006 USD một phút cho Linux 2 nhân và làm tròn lên từng job. Số và giá đổi được, hãy mở trang trước khi quyết.</p>
<pre><code class="language-javascript">// Phép tính ước lượng phút build và tiền. MỌI đầu vào dưới đây là GIẢ ĐỊNH, trừ hệ số và đơn giá
console.log('ƯỚC LƯỢNG — công thức docs.gitlab.com/ci/pipelines/compute_minutes; đơn giá docs.github.com (đọc 09/12/2026)');
const pipelineThang = 600;
const jobs = [ // [tên, giây chạy, hệ số máy GitLab: small = 1, medium = 2]
  ['lint', 45, 1], ['test', 200, 1], ['build-anh', 310, 2],
];
const gitlab = jobs.reduce((t, [, s, hs]) =&gt; t + (s / 60) * hs, 0);
console.log(&#96;GitLab: &#36;{gitlab.toFixed(2)} compute minute/pipeline -&gt; &#36;{Math.round(gitlab * pipelineThang)} /tháng&#96;);

// GitHub làm tròn LÊN từng job; ở đây tính cả ba job trên máy Linux 2 nhân 0,006 USD/phút
const phutGh = jobs.reduce((t, [, s]) =&gt; t + Math.ceil(s / 60), 0);
const phutThat = jobs.reduce((t, [, s]) =&gt; t + s / 60, 0);
console.log(&#96;GitHub: chạy thật &#36;{phutThat.toFixed(2)} phút, tính tiền &#36;{phutGh} phút/pipeline -&gt; &#36;{(phutGh * 0.006 * pipelineThang).toFixed(2)} USD/tháng (chưa trừ phút miễn phí)&#96;);

// GIẢ ĐỊNH: 1/4 số pipeline bị commit mới làm thừa; huỷ sớm thì chúng chỉ tốn một nửa
const biThua = 0.25, dungONua = 0.5;
const conLai = gitlab * pipelineThang * (1 - biThua * (1 - dungONua));
console.log(&#96;bật huỷ pipeline thừa: &#36;{Math.round(conLai)} compute minute/tháng (bớt &#36;{Math.round(gitlab * pipelineThang - conLai)})&#96;);

// GIẢ ĐỊNH tự host: giá thuê máy và giờ công chăm máy
const tienMay = 40, gioCham = 4, giaGio = 10;
console.log(&#96;tự host: &#36;{tienMay} USD máy + &#36;{gioCham} giờ x &#36;{giaGio} USD = &#36;{tienMay + gioCham * giaGio} USD/tháng, dù chạy ít hay nhiều&#96;);</code></pre>
<div class="out">ƯỚC LƯỢNG — công thức docs.gitlab.com/ci/pipelines/compute_minutes; đơn giá docs.github.com (đọc 09/12/2026)
GitLab: 14.42 compute minute/pipeline -&gt; 8650 /tháng
GitHub: chạy thật 9.25 phút, tính tiền 11 phút/pipeline -&gt; 39.60 USD/tháng (chưa trừ phút miễn phí)
bật huỷ pipeline thừa: 7569 compute minute/tháng (bớt 1081)
tự host: 40 USD máy + 4 giờ x 10 USD = 80 USD/tháng, dù chạy ít hay nhiều</div>
<p>Hai dòng đầu <em>không</em> phải so giá hai nền: máy khác nhau, đơn vị khác nhau. Chúng cho thấy cách mỗi nơi đếm. Dòng cuối nhắc rằng "tự host cho rẻ" phải cộng cả giờ chăm máy; với tải nhỏ nó có thể đắt hơn.</p>

<h4>Bớt chạy thừa: rẻ hơn thêm máy</h4>
<p>Bạn push ba lần trong năm phút thì hai pipeline đầu gần như vô ích. Tệp <code>thua.gitlab-ci.yml</code> (trích để học, các script <code>ci/</code> là của LabFlow):</p>
<pre><code class="language-yaml">workflow:
  auto_cancel:
    on_new_commit: interruptible

default:
  tags: [jgc-lab]
  interruptible: true

stages: [test, build, deploy]

test:
  stage: test
  timeout: 10m
  script: [ci/test.sh]

build-anh:
  stage: build
  timeout: 20m
  script: [ci/build.sh]
  artifacts:
    paths: [dist/]
    expire_in: 3 days

deploy:
  stage: deploy
  interruptible: false
  resource_group: production
  timeout: 15m
  when: manual
  script: [ci/deploy.sh]</code></pre>
<p><code>interruptible: true</code> cho phép huỷ job khi có lần chạy mới làm nó thừa. <code>workflow:auto_cancel:on_new_commit</code> có ba giá trị: <code>conservative</code> (mặc định: chỉ huỷ khi chưa job không-huỷ-được nào bắt đầu), <code>interruptible</code> (chỉ huỷ job huỷ được), <code>none</code>. <code>resource_group</code> cho mỗi lúc một deploy. Bên Jenkins, tương ứng là <code>disableConcurrentBuilds(abortPrevious: true)</code> và <code>timeout</code> trong Jenkinsfile ở trên.</p>
<p><code>07-soi-yaml.mjs</code> (cần <code>npm i js-yaml@4</code>) đọc lại hai tệp YAML của bài:</p>
<pre><code class="language-javascript">// Đọc lại hai tệp YAML của bài: cú pháp đúng chưa, trần và nút huỷ đặt đủ chưa
import fs from 'node:fs';
import yaml from 'js-yaml';
const doc = (f) =&gt; yaml.load(fs.readFileSync(new URL(f, import.meta.url), 'utf8'));

const ci = doc('thua.gitlab-ci.yml');
console.log('thua.gitlab-ci.yml, khoá cấp cao:', Object.keys(ci).join(', '));
for (const [ten, j] of Object.entries(ci)) {
  if (!j?.script) continue;
  const huy = j.interruptible ?? ci.default?.interruptible ?? false;
  console.log(&#96;  &#36;{ten.padEnd(10)} huỷ được: &#36;{huy ? 'có   ' : 'KHÔNG'} | timeout: &#36;{j.timeout ?? 'theo project'} | resource_group: &#36;{j.resource_group ?? '-'} | artifact hết hạn: &#36;{j.artifacts?.expire_in ?? '-'}&#96;);
}
const j = doc('jenkins-cloud.yaml').jenkins;
console.log('jenkins-cloud.yaml, khoá cấp cao: jenkins -&gt;', Object.keys(j).join(', '));
for (const { docker: c } of j.clouds)
  console.log(&#96;  cloud &#36;{c.name}: trần &#36;{c.containerCap} container | label: &#36;{c.templates.map((t) =&gt; t.labelString).join(', ')}&#96;);</code></pre>
<div class="out">thua.gitlab-ci.yml, khoá cấp cao: workflow, default, stages, test, build-anh, deploy
  test       huỷ được: có    | timeout: 10m | resource_group: - | artifact hết hạn: -
  build-anh  huỷ được: có    | timeout: 20m | resource_group: - | artifact hết hạn: 3 days
  deploy     huỷ được: KHÔNG | timeout: 15m | resource_group: production | artifact hết hạn: -
jenkins-cloud.yaml, khoá cấp cao: jenkins -&gt; numExecutors, clouds
  cloud docker-lab: trần 3 container | label: docker-agent</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đặt <code>interruptible: true</code> trong <code>default</code> rồi quên job deploy.</strong> Một commit mới đến đúng lúc đang deploy hay migrate cơ sở dữ liệu có thể cắt ngang, để lại hệ thống nửa cũ nửa mới. Cách tránh: job thay đổi môi trường thật ghi rõ <code>interruptible: false</code>; ở Jenkins đừng dùng <code>abortPrevious</code> cho job deploy.</p></div>

<h3>Chạy thử từng bước trên lab của bạn</h3>
<p>Cần lab dựng ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a>.</p>
<p><strong>Jenkins: nhìn thấy hàng đợi.</strong> Tạo ba job kiểu Pipeline tên <code>cho-doi-1</code>, <code>cho-doi-2</code>, <code>cho-doi-3</code>, cùng nội dung dưới (cùng label <code>linux</code>), rồi bấm <em>Build Now</em> lần lượt ở từng job, càng sát nhau càng tốt:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  stages { stage('Ngu') { steps { sh 'sleep 60' } } }
}</code></pre>
<p>Vì sao không bấm ba lần trên một job? Jenkins <em>gộp</em> các yêu cầu giống hệt nhau (cùng job, cùng tham số) còn nằm trong hàng đợi, kể cả lúc đang trong quiet period (khoảng chờ ngắn trước khi build vào hàng), như <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-4-trigger">bài 2.4</a> đã nhắc; nên ba lần bấm không cho ra ba build.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Jenkins) — trên máy bạn, cần thấy:</strong> số build chạy cùng lúc không vượt số executor đang rảnh mang label <code>linux</code>; phần còn lại nằm ở Build Queue kèm lý do chờ executor. Tăng executor của agent thêm 1 rồi thử lại. <strong>Đạt khi:</strong> bạn ghi được thời điểm job thứ ba bắt đầu trong cả hai lần (tính từ lúc bấm), rồi trả số executor về như cũ.</p></div>
<p><strong>GitLab: đo thời gian chờ thật của project.</strong> Tạo token chỉ có quyền đọc API, đặt vào biến môi trường (đừng ghi vào tệp):</p>
<pre><code class="language-bash">cd jgc-lab/b102
curl -s --header "PRIVATE-TOKEN: $GITLAB_TOKEN" &#92;
  "https://gitlab.com/api/v4/projects/$PROJECT_ID/jobs?per_page=50" |
  jq '[.[] | select(.queued_duration != null)]' &gt; jobs.json
node 01-hang-doi.mjs
(cd ../lab &amp;&amp; docker compose exec runner &#92;
  grep -E '^concurrent|^check_interval|executor|limit' /etc/gitlab-runner/config.toml)</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không gọi GitLab, không dùng Docker) — trên máy bạn, cần thấy:</strong> <code>jobs.json</code> là một mảng job thật; script in một dòng cho mỗi nhóm tag (dòng "DỮ LIỆU GIẢ" lúc này không còn đúng, hãy xoá lệnh in đó). Lệnh <code>grep</code> in các núm sức chứa mà không in token. <strong>Đạt khi:</strong> bạn nói được p50 và job chờ tệ nhất của runner <code>jgc-lab</code>.</p></div>

<h3>Với cuongthai.com thì sao</h3>
<p>cuongthai.com không cần tự co giãn. GitHub Actions chỉ chạy lint/typecheck; ảnh Docker build ở máy nhà bằng <code>deploy-nha.sh</code>, VPS chỉ kéo về và tráo. Một người deploy thì không có hàng đợi để chữa. Thứ trong bài đã đụng tới thật là đĩa: ngày 18/08/2026 một lần deploy chết vì <code>no space left on device</code>, và dự án có job dọn đĩa VPS chạy hằng tuần. Co giãn mới đáng khi nhiều người cùng đẩy mã, thời gian chờ đo được làm chậm việc, và có người nhận trông hệ thống.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Tách máy theo mức tin cậy: máy build dùng một lần và co giãn; máy deploy ít, hẹp quyền, không nhận job lạ.</li>
<li><code>config.toml</code>, JCasC và mã hạ tầng tạo nhóm máy nằm trong Git, đổi qua merge request.</li>
<li>Mọi cloud đều có trần; có cảnh báo khi hàng đợi chờ quá ngưỡng đội đã thống nhất và khi hoá đơn tăng bất thường.</li>
<li>Cache để ở nơi ngoài máy (cache phân tán <code>[runners.cache]</code> như ở mục "Dùng một lần hay giữ lại", kho artifact — <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-5-kho-artifact">bài 10.5</a>) để máy mới không phải tải lại từ internet.</li>
<li>Tài liệu fleet scaling của GitLab khuyên cấu hình instance runner tự co giãn bắt đầu với ít nhất hai runner manager, để một cái hỏng không dừng cả đội.</li>
<li>Intern tuần đầu hay được giao: "vì sao job này pending", "agent đầy đĩa", thêm <code>buildDiscarder</code> và timeout cho các job cũ, lập bảng thời gian chờ theo tag.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1 (intern). "Build xếp hàng lâu, em kiểm gì?"</strong> Mẫu: "Đọc lý do chờ; kiểm máy đúng label/tag có online không; còn executor hay concurrent không; có job treo giữ chỗ không; rồi mới nói chuyện thêm máy." Đào sâu: "Vì sao không thêm máy ngay?" — nhãn sai thì thêm bao nhiêu cũng vô ích. Lỗi hay gặp: chỉ trả lời "tăng concurrent".</p>
<p><strong>2 (fresher). "Agent ephemeral được gì và mất gì?"</strong> Mẫu: "Được môi trường sạch, huỷ an toàn, ít dấu vết; mất thời gian khởi động và cache cục bộ." Đào sâu: "Bù cache thế nào?" — cache ở ngoài máy, ảnh máy hoặc ảnh agent nướng sẵn công cụ. Lỗi hay gặp: nói ephemeral là "an toàn tuyệt đối".</p>
<p><strong>3 (1–2 năm). "Cấu hình co giãn cho đội đông buổi sáng, vắng buổi tối?"</strong> Mẫu: "Trần theo ngân sách; giữ máy chờ sẵn trong giờ làm bằng hai khối policy (khối nền idle_count = 0, khối sau có periods và timezone cho giờ làm); ngoài giờ về 0; đo thời gian chờ rồi chỉnh." Đào sâu: "Đặt idle_count = 0 cả ngày thì sao?" — job nào cũng trả giá khởi động. Lỗi hay gặp: quên trần.</p>
<p><strong>4 (3+ năm). "Hoá đơn CI tăng gấp đôi, em làm gì?"</strong> Mẫu: "Tách số phút theo project và job; tìm pipeline chạy thừa, job treo, máy cỡ quá lớn, cache hỏng; bật huỷ pipeline thừa, rules chỉ chạy khi cần; cân nhắc tự host sau khi tính cả giờ người." Đào sâu: "Giảm tiền mà không giảm chất lượng kiểm?" — không bỏ test, mà bỏ lần chạy trùng. Lỗi hay gặp: đề nghị tắt bớt test.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>01-hang-doi.mjs</code>. Sửa job <code>gpu</code> thành tag <code>docker</code> với <code>duration</code> 300 và chạy lại.</li>
<li>Trong <code>config-autoscale.toml</code>, đổi <code>max_instances</code> và <code>concurrent</code> cùng thành 10, chạy lại <code>02-soi-toml.py</code> rồi <code>03-mo-phong.mjs</code>. So dòng "tệ nhất".</li>
<li>Trong <code>06-chi-phi.mjs</code>, thay số giây bằng thời gian job thật của bạn.</li>
<li>Viết 5 dòng đề xuất cho đội: trần bao nhiêu, giữ mấy máy chờ, job nào không được huỷ, và vì sao.</li>
</ol><p><strong>Đạt khi:</strong> bước 1 không còn dòng <code>tag gpu</code> và tag <code>docker</code> ghi 4 job; ở bước 2, <code>autoscale.json</code> ghi <code>"max_instances": 10</code> và ba dòng "co giãn" in "trần 10"; đề xuất có con số trần và nêu tên job deploy.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Autoscaling (tự co giãn)</span><span class="v">Tự thêm và bớt máy theo tải, trong một cái trần.</span></div>
<div class="kv"><span class="k">Ephemeral (dùng một lần)</span><span class="v">Máy hoặc container bị xoá sau việc của nó.</span></div>
<div class="kv"><span class="k">Fleeting plugin (bổ trợ xin máy)</span><span class="v">Phần của GitLab Runner nói chuyện với cloud để tạo và xoá máy.</span></div>
<div class="kv"><span class="k">Cloud trong Jenkins (nguồn sinh agent)</span><span class="v">Cấu hình plugin để Jenkins tự tạo agent theo label.</span></div>
<div class="kv"><span class="k">Idle (rảnh)</span><span class="v">Máy đang bật nhưng không có việc; vẫn tốn tiền.</span></div>
<div class="kv"><span class="k">Compute minute (phút tính toán)</span><span class="v">Đơn vị GitLab đo: phút chạy nhân hệ số máy.</span></div>
<div class="kv"><span class="k">Interruptible (huỷ ngang được)</span><span class="v">Job được phép huỷ khi có lần chạy mới hơn.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Trước khi thêm máy, trả lời: có máy đúng nhãn không, còn chỗ không, chỗ có bị giữ không công không.</li>
<li>GitLab co giãn bằng Docker Autoscaler hoặc Instance executor với fleeting plugin; Jenkins bằng plugin cloud (Kubernetes, Docker, EC2).</li>
<li>Trần số máy là trần tiền; máy chờ sẵn là mua thời gian chờ bằng tiền.</li>
<li>Máy dùng một lần chặn xanh giả và dấu vết, đổi lại phải lo khởi động và cache.</li>
<li>Đĩa đầy chữa bằng hạn tự xoá trong pipeline trước, dọn có lọc sau.</li>
<li>Huỷ pipeline thừa và đặt timeout là cách giảm tiền rẻ nhất; job deploy không được huỷ ngang.</li>
</ul>

<a class="link-card" href="https://docs.gitlab.com/runner/executors/docker_autoscaler/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab — Docker Autoscaler executor</span><span class="lc-sub">Cấu hình mẫu cho AWS, Google Cloud, Azure và yêu cầu đối với nhóm máy.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/runner/fleet_scaling/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab — Runner fleet scaling</span><span class="lc-sub">Thiết kế đội runner và các số đo hàng đợi, sức chứa.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/pipelines/compute_minutes/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab — Compute minutes</span><span class="lc-sub">Công thức tính, hệ số máy và hạn mức hiện hành.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/kubernetes/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Kubernetes plugin</span><span class="lc-sub">Pod template, idleMinutes, podRetention và thử lại khi pod mất.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/docker-plugin/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Docker plugin</span><span class="lc-sub">Agent là container, kèm ví dụ Configuration as Code.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/ec2/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Amazon EC2 plugin</span><span class="lc-sub">Tạo agent trên EC2 khi cần và huỷ khi rảnh.</span></span>
</a>
<a class="link-card" href="https://docs.docker.com/reference/cli/docker/system/prune/" target="_blank" rel="noopener">
  <span class="lc-ico">🧹</span>
  <span class="lc-body"><span class="lc-title">Docker — system prune</span><span class="lc-sub">Chính xác mỗi cờ xoá gì, và bộ lọc theo tuổi.</span></span>
</a>
</div>
`,
    },
    {
      title: "10.3 — Monitoring pipelines: duration, failure rate, flaky tests, DORA metrics|||10.3 — Giám sát pipeline: thời lượng, tỉ lệ hỏng, test chập chờn, chỉ số DORA",
      slug: "jgc-10-3-giam-sat",
      type: "LESSON",
      isFreePreview: true,
      description: "Phân biệt pipeline đỏ vì hạ tầng hay vì code, đo thời lượng và test chập chờn, đọc số đo Prometheus của Jenkins/GitLab Runner và tự tính chỉ số DORA từ sổ deploy.",
      content: `${SL('jgc-10-3')}
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.3 · Monitoring pipelines</span>
<h2>A pipeline is a production system too: without measurements every red run looks the same</h2>
<p class="lead">This lesson answers three questions: is this red run caused by infrastructure or by code, is the CI platform getting healthier or sicker, and how quickly and safely does the team deliver. By the end you can compute duration, failure rate, signs of flaky tests and the DORA metrics from your own data.</p>

<p>First week of an internship: the team lead says "the pipeline has been red a lot lately, have a look". How much is "a lot"? Red where? Who can fix it? "The runner is probably weak" helps nobody. A three-line table with numbers does.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-15-4-van-hanh-pipeline">GitHub Actions 15.4 — Operating the pipeline</a>: read one red run from the outside in, and measure a flaky test (same code, sometimes passing, sometimes failing) by running it many times. <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-2-trung-binh-noi-doi">Observability 4.2</a> showed why an average misleads. Fixing a flaky test is <a href="/courses/testing/learn?lessonSlug=tst-8-3-flaky">Testing 8.3</a>. This lesson goes further: measure the <em>whole pipeline history</em> on Jenkins and GitLab, then measure delivery.</p></div>
<p>Within this course, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-4-thong-bao-giao-dien">lesson 5.4</a> read test trends from JUnit reports, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-5-services-lich">lesson 7.5</a> showed how <code>retry</code> hides faults, and <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-2-co-gian">lesson 10.2</a> measured the queue.</p>

<h3>An analogy: a health record, not one temperature reading</h3>
<p>One red run is like one temperature reading: you know there is a fever now, not whether the patient has been getting better or worse. Monitoring (measuring continuously to see trends) is the health record. It has three layers, each answering a different person.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Each job run</span><span class="lz-v">Why it failed, how long it ran, how long it waited. Reader: you, fixing the pipeline.</span></div>
<div class="lz-layer"><span class="lz-k">CI platform</span><span class="lz-v">Queue, busy executors (slots that run work), runner errors. Reader: whoever keeps Jenkins and the runners.</span></div>
<div class="lz-layer"><span class="lz-k">Delivery</span><span class="lz-v">DORA metrics: how quickly and safely changes reach users. Reader: the whole team and the project manager.</span></div>
</div>

<h3>Red because of infrastructure, or because of code</h3>
<p>Like a motorbike that will not start: a closed petrol station (outside) is different from a broken spark plug (your bike). The deciding question: <strong>if you rerun it without changing anything, is there any hope of green?</strong></p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Question 1</span><span class="lz-t">Did your script even run?</span><span class="lz-d">No (no runner, image not pulled, machine died): leans to infrastructure.</span></div>
<div class="lz-step"><span class="lz-k">Question 2</span><span class="lz-t">What does the error log talk about?</span><span class="lz-d">Full disk, broken network, registry refusing: infrastructure. A test assertion, type error, lint: code.</span></div>
<div class="lz-step"><span class="lz-k">Question 3</span><span class="lz-t">Any green run on the same commit?</span><span class="lz-d">Yes: not a deterministic code bug. What is left is infrastructure or flakiness.</span></div>
<div class="lz-step"><span class="lz-k">Question 4</span><span class="lz-t">Many projects red at once?</span><span class="lz-d">Almost certainly something shared: runner, registry, network, template.</span></div>
</div>
<p>GitLab stores a <code>failure_reason</code> on every failed job. Jenkins has no equivalent field; it gives a build result, and the reason lives in the log.</p>
<table>
<thead><tr><th>You see</th><th>Meaning</th><th>Leans to</th></tr></thead>
<tbody>
<tr><td>GitLab <code>runner_system_failure</code></td><td>the machine running the job had trouble</td><td>infrastructure</td></tr>
<tr><td>GitLab <code>api_failure</code></td><td>communication with GitLab failed</td><td>infrastructure</td></tr>
<tr><td>GitLab <code>script_failure</code></td><td>a command in the job returned non-zero</td><td><em>unknown</em>: read the log</td></tr>
<tr><td>GitLab <code>stuck_or_timeout_failure</code></td><td>stuck or over time</td><td>unknown</td></tr>
<tr><td>Jenkins <code>UNSTABLE</code></td><td>usually the <code>junit</code> step found failing tests</td><td>code or tests</td></tr>
<tr><td>Jenkins <code>FAILURE</code></td><td>a step reported an error</td><td>unknown: read the log</td></tr>
<tr><td>Jenkins <code>ABORTED</code></td><td>cancelled (by a person, or by a timeout)</td><td>count separately</td></tr>
</tbody>
</table>

<h4>Step-by-step run 1: classify with rules you can write down</h4>
<p>Create the folder <code>jgc-lab/b103</code> (Node 22 or newer). <code>00-du-lieu.mjs</code> generates 20 fake LabFlow commits with three jobs each (program output stays in Vietnamese):</p>
<pre><code class="language-javascript">// Build jobs.json: FAKE LabFlow data, each entry shaped like a job from the GitLab API
import fs from 'node:fs';
const FAILURES = {
  // 'commit:job': the failed runs of that job on that commit
  '3:test': [['script_failure', 'AssertionError: expected 409, got 201']],
  '4:test': [['script_failure', 'Error: Timeout waiting for sensor reading']],
  '6:build-image': [['runner_system_failure', 'Cannot connect to the Docker daemon']],
  '8:test': [['script_failure', 'Error: Timeout waiting for sensor reading']],
  '9:build-image': [['script_failure', 'write /app/layer: no space left on device']],
  '11:lint': [['script_failure', 'error  no-unused-vars  src/dat-phong.mjs']],
  '12:test': [['script_failure', 'npm error code ETIMEDOUT registry.npmjs.org']],
  '14:test': [['script_failure', 'Error: Timeout waiting for sensor reading']],
  '15:build-image': [['stuck_or_timeout_failure', '(log dừng giữa chừng)']],
  '17:test': [['script_failure', 'AssertionError: expected 409, got 201']],
  '19:test': [['script_failure', 'Command terminated with exit code 137']],
};
// These three are real bugs: nobody reruns them, they are fixed by a new commit
const NOT_RERUN = new Set(['3:test', '11:lint', '17:test']);
const BASE_SECONDS = { lint: 40, test: 180, 'build-image': 300 };
const jobs = [];
let id = 100;
for (let c = 1; c &lt;= 20; c++) {
  for (const name of Object.keys(BASE_SECONDS)) {
    const add = (job) =&gt; jobs.push({
      id: ++id, name, pipeline_sha: 'c' + String(c).padStart(2, '0'),
      queued_duration: c &gt;= 13 &amp;&amp; c &lt;= 15 ? 240 + c : 4 + (c % 5), ...job,
    });
    const key = &#96;&#36;{c}:&#36;{name}&#96;;
    for (const [failure_reason, log_tail] of FAILURES[key] ?? []) {
      const duration = failure_reason === 'stuck_or_timeout_failure' ? 3600 : Math.round(BASE_SECONDS[name] * 0.6);
      add({ status: 'failed', failure_reason, duration, log_tail });
    }
    if (!NOT_RERUN.has(key)) add({ status: 'success', duration: BASE_SECONDS[name] + ((c * 7 + name.length) % 23) });
  }
}
fs.writeFileSync(new URL('jobs.json', import.meta.url), JSON.stringify(jobs, null, 1));
console.log(&#96;đã ghi jobs.json: &#36;{jobs.length} lượt job, &#36;{jobs.filter((j) =&gt; j.status === 'failed').length} lượt hỏng (dữ liệu giả)&#96;);</code></pre>
<div class="out">đã ghi jobs.json: 68 lượt job, 11 lượt hỏng (dữ liệu giả)</div>
<p><code>01-phan-loai.mjs</code> holds the rules. It has only three buckets: HẠ TẦNG (infrastructure), CODE, and CẦN XEM (needs a human look). The third one is deliberate: saying "we do not know yet" beats guessing.</p>
<pre><code class="language-javascript">// Sort every failed run into HẠ TẦNG (infra), CODE, or CẦN XEM (needs a look). These rules are THIS LESSON'S, not GitLab's
import fs from 'node:fs';
const INFRA_REASONS = new Set(['runner_system_failure', 'api_failure', 'scheduler_failure',
  'runner_external_dependency_failure', 'stuck_pending_no_matching_runners']);
const INFRA_SIGNS = /no space left on device|ETIMEDOUT|ECONNRESET|Cannot connect to the Docker daemon|toomanyrequests/i;
const VAGUE_SIGNS = /exit code 137|Timeout/i;

export function classify(job) {
  if (INFRA_REASONS.has(job.failure_reason)) return ['HẠ TẦNG', 'failure_reason'];
  if (job.failure_reason !== 'script_failure') return ['CẦN XEM', 'failure_reason'];
  if (INFRA_SIGNS.test(job.log_tail ?? '')) return ['HẠ TẦNG', 'dấu vết trong log'];
  if (VAGUE_SIGNS.test(job.log_tail ?? '')) return ['CẦN XEM', 'dấu vết mơ hồ'];
  return ['CODE', 'script hỏng'];
}

if (process.argv[1].endsWith('01-phan-loai.mjs')) {
  const jobs = JSON.parse(fs.readFileSync(new URL('jobs.json', import.meta.url), 'utf8'));
  const count = {};
  for (const job of jobs.filter((j) =&gt; j.status === 'failed')) {
    const [kind, why] = classify(job);
    count[kind] = (count[kind] ?? 0) + 1;
    console.log(&#96;&#36;{job.pipeline_sha} &#36;{job.name.padEnd(12)} &#36;{job.failure_reason.padEnd(25)} &#36;{kind.padEnd(8)} (&#36;{why})&#96;);
  }
  console.log('Tổng:', Object.entries(count).map(([k, v]) =&gt; &#96;&#36;{k} &#36;{v}&#96;).join(' · '));
}</code></pre>
<p>Run <code>node 00-du-lieu.mjs</code>, then <code>node 01-phan-loai.mjs</code>:</p>
<div class="out">c03 test         script_failure            CODE     (script hỏng)
c04 test         script_failure            CẦN XEM  (dấu vết mơ hồ)
c06 build-image  runner_system_failure     HẠ TẦNG  (failure_reason)
c08 test         script_failure            CẦN XEM  (dấu vết mơ hồ)
c09 build-image  script_failure            HẠ TẦNG  (dấu vết trong log)
c11 lint         script_failure            CODE     (script hỏng)
c12 test         script_failure            HẠ TẦNG  (dấu vết trong log)
c14 test         script_failure            CẦN XEM  (dấu vết mơ hồ)
c15 build-image  stuck_or_timeout_failure  CẦN XEM  (failure_reason)
c17 test         script_failure            CODE     (script hỏng)
c19 test         script_failure            CẦN XEM  (dấu vết mơ hồ)
Tổng: CODE 3 · CẦN XEM 5 · HẠ TẦNG 3</div>
<p>Look at <code>c09</code> and <code>c12</code>: GitLab calls them <code>script_failure</code>, but a full disk and an unresponsive npm registry are not bugs in your code. <code>exit code 137</code> (the process was killed, often for lack of memory) may come from code eating RAM <em>or</em> from a crowded machine, so it stays in "needs a look".</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "script_failure means the developer's fault".</strong> <code>script_failure</code> only says a command returned non-zero. <code>npm ci</code> losing the network is a script_failure too. A report that uses the field as "code failure rate" blames the wrong people and nobody repairs the machine. Avoid it: add a layer that reads signs in the log, keep an "unknown" bucket, and open a few rows by hand now and then to check your rules.</p></div>

<h3>Getting real data out of GitLab and Jenkins</h3>
<p>Fake data is for learning. Real data comes through the API (the door programs use to ask for data). On GitLab, mind one detail: the endpoint that lists the jobs of a pipeline has an <code>include_retried</code> parameter, <code>false</code> by default. Forget it and retried runs <em>vanish</em> from your statistics.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Fetch job runs (INCLUDING retried ones) of recent pipelines into jobs.json
# Needs: GITLAB_URL, PROJECT_ID, GITLAB_TOKEN (read_api scope), curl, jq
set -euo pipefail
: "&#36;{GITLAB_URL:?}" "&#36;{PROJECT_ID:?}" "&#36;{GITLAB_TOKEN:?}"
api="$GITLAB_URL/api/v4/projects/$PROJECT_ID"
api_get() { # the token goes through stdin, never on the command line
  printf 'PRIVATE-TOKEN: %s&#92;n' "$GITLAB_TOKEN" | curl -sS --fail-with-body --max-time 20 -H @- "$1"
}
tmp=$(mktemp -d "&#36;{TMPDIR:-/tmp}/ci-XXXXXX")
trap 'rm -rf "$tmp"' EXIT
: &gt; "$tmp/lines"
api_get "$api/pipelines?per_page=&#36;{PIPELINES:-20}" | jq -r '.[].id' &gt; "$tmp/ids"
while read -r p; do
  api_get "$api/pipelines/$p/jobs?include_retried=true&amp;per_page=100" |
    jq -c '.[] | select(.status == "success" or .status == "failed")
      | {id, name, pipeline_sha: .pipeline.sha, status, failure_reason,
         duration, queued_duration}' &gt;&gt; "$tmp/lines"
done &lt; "$tmp/ids"
while read -r line; do
  tail_text=""
  if [ "$(jq -r .status &lt;&lt;&lt; "$line")" = failed ]; then
    id=$(jq -r .id &lt;&lt;&lt; "$line")
    # last 40 log lines; review jobs.json before sharing it, logs can leak information
    tail_text=$(api_get "$api/jobs/$id/trace" | tail -n 40)
  fi
  jq -c --arg t "$tail_text" '. + {log_tail: $t}' &lt;&lt;&lt; "$line"
done &lt; "$tmp/lines" | jq -s . &gt; jobs.json
echo "đã ghi jobs.json: $(jq length jobs.json) lượt job"</code></pre>
<p>To see exactly what the script calls without any account, <code>05-thu-lay-job.mjs</code> runs this very script against a fake API on your machine:</p>
<pre><code class="language-javascript">// Run the REAL lay-job.sh against a FAKE GitLab API on 127.0.0.1 (only the three paths the script calls)
import http from 'node:http';
import fs from 'node:fs';
import { spawn } from 'node:child_process';
console.log('MÔ PHỎNG (không phải GitLab thật) — đường dẫn theo docs.gitlab.com/api/jobs');
const job = (id, status, extra = {}) =&gt; ({ id, name: 'test', status, failure_reason: null, duration: 180.4,
  queued_duration: 3.1, pipeline: { sha: 'abc123' }, ...extra });
const server = http.createServer((req, res) =&gt; {
  if (req.headers['private-token'] !== 'token-gia') { res.writeHead(401).end('{"message":"401 Unauthorized"}'); return; }
  console.log('  GET', req.url);
  if (req.url.startsWith('/api/v4/projects/7/pipelines?')) res.end('[{"id":51}]');
  else if (req.url.startsWith('/api/v4/projects/7/pipelines/51/jobs?')) res.end(JSON.stringify(
    [job(901, 'failed', { failure_reason: 'script_failure' }), job(902, 'success')]));
  else if (req.url === '/api/v4/projects/7/jobs/901/trace') res.end('$ npm test&#92;nError: Timeout waiting for sensor reading&#92;n');
  else res.writeHead(404).end('{}');
});
const timer = setTimeout(() =&gt; process.exit(1), 15_000);
const dir = new URL('thu-lay-job-tmp/', import.meta.url);
fs.mkdirSync(dir, { recursive: true });
try {
  await new Promise((ok) =&gt; server.listen(20401, '127.0.0.1', ok));
  const child = spawn('bash', [new URL('lay-job.sh', import.meta.url).pathname], {
    cwd: dir, env: { PATH: process.env.PATH, TMPDIR: dir.pathname, GITLAB_URL: 'http://127.0.0.1:20401', PROJECT_ID: '7', GITLAB_TOKEN: 'token-gia' } });
  let output = '';
  child.stdout.on('data', (d) =&gt; (output += d));
  child.stderr.on('data', (d) =&gt; (output += d));
  const code = await new Promise((ok) =&gt; child.on('close', ok));
  console.log(output.trim(), &#96;(mã thoát &#36;{code})&#96;);
  for (const j of JSON.parse(fs.readFileSync(new URL('jobs.json', dir), 'utf8')))
    console.log(&#96;  &#36;{j.id} &#36;{j.status} &#36;{JSON.stringify(j.log_tail)}&#96;);
} finally {
  clearTimeout(timer);
  server.close();
  fs.rmSync(dir, { recursive: true, force: true });
}</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — đường dẫn theo docs.gitlab.com/api/jobs
  GET /api/v4/projects/7/pipelines?per_page=20
  GET /api/v4/projects/7/pipelines/51/jobs?include_retried=true&amp;per_page=100
  GET /api/v4/projects/7/jobs/901/trace
đã ghi jobs.json: 2 lượt job (mã thoát 0)
  901 failed "$ npm test&#92;nError: Timeout waiting for sensor reading"
  902 success ""</div>
<p>The simulation keeps only the three paths and the token header. It ignores pagination, permissions, rate limits and long real logs with colour codes.</p>
<pre><code class="language-bash">export GITLAB_URL=https://gitlab.com
export PROJECT_ID=123456            # the numeric id shown on your project page
read -rs GITLAB_TOKEN; export GITLAB_TOKEN   # paste a read_api token, press Enter
./lay-job.sh                        # OVERWRITES the fake jobs.json with your data</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no real GitLab access) — on your machine you should see:</strong> one line reporting how many job runs were written, and a <code>failure_reason</code> field on failed jobs in <code>jobs.json</code>. The token needs the <code>read_api</code> scope; never use a write token for read-only work. On 401 or 404, check the token and the id. <strong>Done when:</strong> <code>node 01-phan-loai.mjs</code> runs on your real data and you can re-classify at least one "needs a look" row after opening its log.</p></div>
<p>On Jenkins, the Remote API returns build history. The <code>tree</code> parameter picks the fields, <code>{0,50}</code> takes the 50 most recent builds:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Fetch the last 50 builds of a Jenkins job. Needs: JENKINS_URL, JOB_PATH, JENKINS_USER, JENKINS_TOKEN
set -euo pipefail
: "&#36;{JENKINS_URL:?}" "&#36;{JOB_PATH:?}" "&#36;{JENKINS_USER:?}" "&#36;{JENKINS_TOKEN:?}"
# -g: stop curl treating [] and {} in the URL as patterns; -K -: read the account from stdin
printf 'user = "%s:%s"&#92;n' "$JENKINS_USER" "$JENKINS_TOKEN" |
  curl -sS -g --fail-with-body --max-time 20 -K - &#92;
    "$JENKINS_URL/$JOB_PATH/api/json?tree=builds[number,result,duration,timestamp]{0,50}" |
  jq -r '.builds[] | [.number, (.result // "DANG-CHAY"), (.duration / 1000 | floor)] | @tsv'</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Jenkins) — on your machine you should see:</strong> with <code>JENKINS_URL=http://127.0.0.1:8080</code>, <code>JOB_PATH=job/&lt;job name&gt;</code> and an API token created on your user configuration page, each line shows build number, result and seconds. A multibranch job has a nested path: <code>job/&lt;name&gt;/job/main</code>. <strong>Done when:</strong> the row count matches the build history in the UI (up to 50).</p></div>
<p>Per-stage durations need the Pipeline REST API (shipped with Stage View), for example <code>/job/&lt;name&gt;/wfapi/runs</code>. Remember <code>buildDiscarder</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-2-dieu-kien">lesson 2.2</a>): a deleted build can no longer be counted.</p>

<h3>Duration and failure rate: one number is not enough</h3>
<p><strong>p50</strong> (the median) is the level that half of the runs do not exceed. <strong>p95</strong> is the level that 95% of runs do not exceed: it describes the slow tail people remember. <code>02-so-do.mjs</code> (TB = mean, xanh = green runs, chờ = queue time):</p>
<pre><code class="language-javascript">// Duration, queue time and failure rate, computed from jobs.json
import fs from 'node:fs';
import { classify } from './01-phan-loai.mjs';
const jobs = JSON.parse(fs.readFileSync(new URL('jobs.json', import.meta.url), 'utf8'));
// nearest-rank percentile: p95 = the value that at least 95% of measurements do not exceed
const percentile = (a, p) =&gt; [...a].sort((x, y) =&gt; x - y)[Math.ceil((p / 100) * a.length) - 1];
const mean = (a) =&gt; Math.round(a.reduce((s, x) =&gt; s + x, 0) / a.length);
const pct = (a, b) =&gt; ((100 * a) / b).toFixed(1) + '%';

console.log('job           lượt  TB(mọi lượt)  p50(xanh)  p95(xanh)  chờ p95');
for (const name of new Set(jobs.map((j) =&gt; j.name))) {
  const mine = jobs.filter((j) =&gt; j.name === name);
  const green = mine.filter((j) =&gt; j.status === 'success').map((j) =&gt; j.duration);
  console.log(name.padEnd(12), String(mine.length).padStart(5),
    &#96;&#36;{mean(mine.map((j) =&gt; j.duration))}s&#96;.padStart(13),
    &#96;&#36;{percentile(green, 50)}s&#96;.padStart(10), &#96;&#36;{percentile(green, 95)}s&#96;.padStart(10),
    &#96;&#36;{percentile(mine.map((j) =&gt; j.queued_duration), 95)}s&#96;.padStart(8));
}
const failed = jobs.filter((j) =&gt; j.status === 'failed');
console.log(&#96;Tỉ lệ hỏng chung : &#36;{failed.length}/&#36;{jobs.length} = &#36;{pct(failed.length, jobs.length)}&#96;);
for (const kind of ['CODE', 'HẠ TẦNG', 'CẦN XEM']) {
  const n = failed.filter((j) =&gt; classify(j)[0] === kind).length;
  console.log(&#96;  do &#36;{kind.padEnd(8)}      : &#36;{n}/&#36;{jobs.length} = &#36;{pct(n, jobs.length)}&#96;);
}</code></pre>
<div class="out">job           lượt  TB(mọi lượt)  p50(xanh)  p95(xanh)  chờ p95
lint            20           49s        50s        62s     254s
test            25          168s       191s       202s     254s
build-image     23          443s       310s       321s     255s
Tỉ lệ hỏng chung : 11/68 = 16.2%
  do CODE          : 3/68 = 4.4%
  do HẠ TẦNG       : 3/68 = 4.4%
  do CẦN XEM       : 5/68 = 7.4%</div>
<p>Three readings from this fake data:</p>
<ul>
<li><strong>The mean is wrong in both directions.</strong> The <code>test</code> job has a mean of 168s, <em>below</em> its p50 of 191s, because failed runs die early. <code>build-image</code> has a mean of 443s, <em>above even</em> its p95 of 321s, all due to one run hanging for 3600 seconds.</li>
<li><strong>Measure duration on green runs and count hangs separately.</strong> Mixed together you cannot tell a build that slowly got slower from one that occasionally gets stuck.</li>
<li><strong>Waiting and running are different numbers.</strong> The p95 queue time of about 254s comes from a pile-up over three commits: a capacity matter (lesson 10.2) that editing scripts will not fix.</li>
</ul>
<p>A 16.2% overall failure rate sounds frightening. Split it and the part that is certainly code is 4.4%, and catching code bugs is exactly <em>what CI is for</em>. A pipeline that never goes red is not necessarily a good one: it may be checking nothing.</p>
<p>GitLab ships a <strong>CI/CD analytics</strong> page on every tier, with run counts, median duration and success and failure rates. Per-job performance metrics belong to paid tiers (per the documentation read while writing). The page does not know your team's "infrastructure or code" rules.</p>

<h3>Flaky tests: look across many runs, and do not let reruns erase the trace</h3>
<p>A flaky test is like a loose light switch: flip it ten times, twice nothing happens, and it works fine when the electrician arrives. In pipeline history its sign is <strong>a changed result on the same commit</strong>. <code>03-chap-chon.mjs</code> (output columns: red on first run, red after last run, result changed on the same commit):</p>
<pre><code class="language-javascript">// Find jobs whose result changed on the SAME commit, and see how many red runs reruns hide
import fs from 'node:fs';
const jobs = JSON.parse(fs.readFileSync(new URL('jobs.json', import.meta.url), 'utf8'));
const groups = Map.groupBy(jobs, (j) =&gt; &#96;&#36;{j.name}@&#36;{j.pipeline_sha}&#96;);
const totals = {};
for (const runs of groups.values()) {
  const t = (totals[runs[0].name] ??= { commits: 0, flipped: 0, firstRed: 0, lastRed: 0, signs: {} });
  const ordered = [...runs].sort((a, b) =&gt; a.id - b.id);
  t.commits++;
  if (ordered[0].status === 'failed') t.firstRed++;
  if (ordered.at(-1).status === 'failed') t.lastRed++;
  if (new Set(runs.map((j) =&gt; j.status)).size &gt; 1) {
    t.flipped++;
    for (const j of runs.filter((r) =&gt; r.log_tail)) {
      // real logs have many lines: take the first one that looks like an error
      const lines = j.log_tail.split('&#92;n');
      const sign = lines.find((l) =&gt; /error|timeout|exit code|no space/i.test(l)) ?? lines.at(-1);
      t.signs[sign] = (t.signs[sign] ?? 0) + 1;
    }
  }
}
for (const [name, t] of Object.entries(totals)) {
  console.log(&#96;&#36;{name}: đỏ ở lượt đầu &#36;{t.firstRed}/&#36;{t.commits} commit · đỏ sau lượt cuối &#36;{t.lastRed}/&#36;{t.commits} · đổi kết quả trên cùng commit &#36;{t.flipped}/&#36;{t.commits}&#96;);
  for (const [line, n] of Object.entries(t.signs).sort((a, b) =&gt; b[1] - a[1])) console.log(&#96;    &#36;{n}×  &#36;{line}&#96;);
}</code></pre>
<div class="out">lint: đỏ ở lượt đầu 1/20 commit · đỏ sau lượt cuối 1/20 · đổi kết quả trên cùng commit 0/20
test: đỏ ở lượt đầu 7/20 commit · đỏ sau lượt cuối 2/20 · đổi kết quả trên cùng commit 5/20
    3×  Error: Timeout waiting for sensor reading
    1×  npm error code ETIMEDOUT registry.npmjs.org
    1×  Command terminated with exit code 137
build-image: đỏ ở lượt đầu 3/20 commit · đỏ sau lượt cuối 0/20 · đổi kết quả trên cùng commit 3/20
    1×  Cannot connect to the Docker daemon
    1×  write /app/layer: no space left on device
    1×  (log dừng giữa chừng)</div>
<p>The <code>test</code> job was red on the first run for 7 of 20 commits, but after people clicked retry only 2 stayed red. A dashboard that takes only the final status makes <strong>five interruptions disappear</strong>. What stands out is the sensor-reading timeout, seen 3 times: the first flaky-test candidate worth an issue.</p>
<p>But "the result changed" does not prove a flaky test. The three changed results of <code>build-image</code> involve no test at all: Docker unreachable, disk full, and one hang of unknown cause. The reverse also holds: a flaky test nobody reran is invisible to this count.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Detect</span><span class="lz-t">result changes on one commit</span><span class="lz-d">Count weekly and keep retried runs.</span></div>
<div class="lz-step"><span class="lz-k">Quarantine</span><span class="lz-t">take it off the merge gate</span><span class="lz-d">Still run and record it; with an issue, an owner and a deadline.</span></div>
<div class="lz-step"><span class="lz-k">Fix</span><span class="lz-t">find the cause</span><span class="lz-d">Timed waits, shared data, order dependence.</span></div>
<div class="lz-step"><span class="lz-k">Restore</span><span class="lz-t">measure again first</span><span class="lz-d">Many runs without red, then watch a few more weeks.</span></div>
</div>
<h4>Quarantine on GitLab and Jenkins</h4>
<p>A simple way: move the flaky test from <code>test/</code> to <code>quarantine/</code>, then run the two groups separately. The main group still blocks merges. The quarantined group still runs and still writes a report, but its failures block nothing.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">test/</span><span class="lz-t">red blocks</span><span class="lz-d">The pipeline fails and the merge request waits for a fix (when the project requires a green pipeline).</span></div>
<div class="lz-step"><span class="lz-k">quarantine/</span><span class="lz-t">red only warns</span><span class="lz-d">Results are recorded so you can tell whether the test has stopped flaking.</span></div>
</div>
<p>GitLab uses a separate job with <code>allow_failure: true</code>:</p>
<pre><code class="language-yaml"># .gitlab-ci.yml — quarantined tests live apart, in the quarantine/ folder
test:
  script:
    - node --test --test-reporter=junit --test-reporter-destination=junit.xml "test/*.test.js"
  artifacts:
    when: always
    reports:
      junit: junit.xml

test-quarantine:
  allow_failure: true   # a failure shows a warning and does not fail the pipeline
  script:
    - node --test --test-reporter=junit --test-reporter-destination=junit-quarantine.xml "quarantine/*.test.js"
  artifacts:
    when: always
    reports:
      junit: junit-quarantine.xml</code></pre>
<p>Jenkins uses a separate stage wrapped in <code>catchError</code> (a fully separate job works too). This example is declarative. The quarantine stage comes <em>first</em>: it never fails the build, whereas placed after, it would be skipped every time stage <code>test</code> went red and its results would be lost.</p>
<pre><code class="language-text">// Declarative Jenkinsfile: quarantined tests live apart, in the quarantine/ folder
pipeline {
  agent { label 'linux' }
  stages {
    stage('test-quarantine') {
      steps {
        // the stage shows UNSTABLE, the build stays SUCCESS
        catchError(buildResult: 'SUCCESS', stageResult: 'UNSTABLE') {
          sh 'node --test --test-reporter=junit --test-reporter-destination=junit-quarantine.xml "quarantine/*.test.js"'
        }
      }
      // without skipMarkingBuildUnstable, junit still drags the build down to UNSTABLE
      post { always { junit testResults: 'junit-quarantine.xml', skipMarkingBuildUnstable: true } }
    }
    stage('test') {
      steps {
        sh 'node --test --test-reporter=junit --test-reporter-destination=junit.xml "test/*.test.js"'
      }
      post { always { junit 'junit.xml' } }
    }
  }
}</code></pre>
<div class="callout warn"><p><strong>Not run on GitLab or Jenkins in this lesson — on your machine you should see:</strong> make a test in <code>quarantine/</code> fail on purpose. GitLab: job <code>test-quarantine</code> shows a warning mark and the pipeline still passes. Jenkins: stage <code>test-quarantine</code> is UNSTABLE and the build stays SUCCESS. Both folders need at least one test file, and the job image or agent needs Node 22 or later. <strong>Done when:</strong> you see exactly that, and a failing test in <code>test/</code> turns the build red.</p></div>
<p>Counting by job and log line, as above, cannot name the test. To find exactly which test is flaky, compare the result of <em>each test case</em> in the JUnit reports across runs of the same commit: the one that passes in one run and fails in another is it.</p>
<p>If you retry automatically, retry only infrastructure failures. GitLab does it with <code>retry:when</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-5-services-lich">lesson 7.5</a>). The Jenkins <code>retry</code> step also accepts <code>conditions</code>: <code>agent()</code> is a failure that looks caused by the agent machine (lost connection, node removed), <code>nonresumable()</code> is a controller restart in the middle of a step that cannot resume.</p>
<p>Note that the block below is <strong>scripted</strong> syntax (it starts straight with a step, with no <code>pipeline {}</code>), unlike the declarative Jenkinsfile of the lab. Paste it <em>in place of the whole file</em> in a throwaway job, never inside a <code>pipeline {}</code> block. A declarative pipeline configures retry differently (for example in a stage's <code>options</code>); do not copy this block into it.</p>
<pre><code class="language-text">// Scripted Pipeline: retry only when the failure belongs to the infrastructure
retry(count: 2, conditions: [agent(), nonresumable()]) {
  node('linux') {
    checkout scm
    sh './ci/test.sh'
  }
}</code></pre>
<p><code>retry</code> sits <em>outside</em> <code>node</code> so the next attempt can obtain a fresh agent. Without <code>conditions</code> every failure is retried (except a user abort), real bugs included.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Jenkins or Groovy) — on your machine you should see:</strong> paste it into a Pipeline job loaded from Git. When a test fails normally, the build goes red at once with no second attempt. When you <code>docker compose stop agent</code> while tests run, Jenkins may take a while to decide the agent is gone before asking again (an agent must be online to continue). <strong>Done when:</strong> the log of a failing test shows a single attempt. If your Jenkins version rejects the syntax, compare with Pipeline Syntax (Snippet Generator).</p></div>

<h3>Prometheus metrics from Jenkins and GitLab, at concept level</h3>
<p><strong>Prometheus</strong> is a system that collects measurements over time. It works like a meter reader: at intervals it <em>goes to</em> each house and reads the meter (the pull model). Jenkins and the runner only need to hang the meter outside: a text page over HTTP.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Metric sources</div><div class="lz-nsub">Jenkins (Prometheus metrics plugin): /prometheus/ · GitLab Runner: /metrics once listen_address is set, default port 9252.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Prometheus pulls and stores</div><div class="lz-nsub">Reads once per scrape_interval and timestamps the values.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Alert rules</div><div class="lz-nsub">An expression that stays true long enough raises an alert.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Charts</div><div class="lz-nsub">Grafana or a similar tool draws the trends.</div></div></div>
</div>
<p>Self-managed GitLab also bundles Prometheus to watch the GitLab server itself. On GitLab.com you do not own the server, so you can only measure your runners and the data from the API.</p>
<table>
<thead><tr><th>Metric name</th><th>Source</th><th>Question it answers</th></tr></thead>
<tbody>
<tr><td><code>default_jenkins_executors_queue_length</code></td><td>Jenkins</td><td>How many items could run but wait for an executor?</td></tr>
<tr><td><code>default_jenkins_executors_busy</code></td><td>Jenkins</td><td>How many executors are busy?</td></tr>
<tr><td><code>default_jenkins_builds_failed_build_count</code></td><td>Jenkins</td><td>How many builds have failed?</td></tr>
<tr><td><code>default_jenkins_builds_duration_milliseconds_summary</code></td><td>Jenkins</td><td>How long do builds take?</td></tr>
<tr><td><code>gitlab_runner_jobs</code></td><td>Runner</td><td>How many jobs are running?</td></tr>
<tr><td><code>gitlab_runner_job_duration_seconds</code></td><td>Runner</td><td>Distribution of job run time</td></tr>
<tr><td><code>gitlab_runner_errors_total</code></td><td>Runner</td><td>How many warnings and errors has the runner logged?</td></tr>
</tbody>
</table>
<p>The <code>default_jenkins</code> prefix is configurable. Names can differ between versions: always open your own metrics page and look.</p>
<p>Distinguish two kinds of metric. A <strong>gauge</strong> goes up and down, like the number of waiting items. A <strong>counter</strong> (like an odometer) only accumulates, so to learn about "lately" you take the difference between two readings. <code>04-prom.mjs</code> serves a fake metrics page and reads it twice:</p>
<pre><code class="language-javascript">// A FAKE server plays the Jenkins metrics page; then we scrape it twice the way Prometheus does
import http from 'node:http';
console.log('MÔ PHỎNG (không phải Jenkins/Prometheus thật) — định dạng chữ theo prometheus.io/docs/instrumenting/exposition_formats');
const SNAPSHOTS = [ // two moments 5 minutes apart (assumed)
  { total: 140, failed: 12, queue: 0, busy: 2 },
  { total: 152, failed: 17, queue: 6, busy: 4 },
];
let hits = 0;
// the plugin default labels: jenkins_job (configurable), repo, buildable
const L = '{jenkins_job="labflow",repo="NA",buildable="true"}';
const page = (s) =&gt; &#96;# TYPE default_jenkins_builds_total_build_count counter
default_jenkins_builds_total_build_count&#36;{L} &#36;{s.total}
# TYPE default_jenkins_builds_failed_build_count counter
default_jenkins_builds_failed_build_count&#36;{L} &#36;{s.failed}
# TYPE default_jenkins_executors_busy gauge
default_jenkins_executors_busy &#36;{s.busy}
# TYPE default_jenkins_executors_queue_length gauge
default_jenkins_executors_queue_length &#36;{s.queue}
&#96;;
const server = http.createServer((req, res) =&gt; {
  if (req.url !== '/prometheus/') { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'content-type': 'text/plain; version=0.0.4' }).end(page(SNAPSHOTS[Math.min(hits++, 1)]));
});
const timer = setTimeout(() =&gt; process.exit(1), 10_000);
const parse = (text) =&gt; Object.fromEntries(text.split('&#92;n').filter((l) =&gt; l &amp;&amp; !l.startsWith('#'))
  .map((l) =&gt; [l.slice(0, l.lastIndexOf(' ')), Number(l.slice(l.lastIndexOf(' ') + 1))]));
try {
  await new Promise((ok) =&gt; server.listen(20400, '127.0.0.1', ok));
  const scrape = async () =&gt; parse(await (await fetch('http://127.0.0.1:20400/prometheus/')).text());
  const before = await scrape();
  const after = await scrape();
  for (const [series, v] of Object.entries(after)) console.log(&#96;&#36;{series}  &#36;{before[series]} -&gt; &#36;{v}&#96;);
  const T = &#96;default_jenkins_builds_total_build_count&#36;{L}&#96;;
  const F = &#96;default_jenkins_builds_failed_build_count&#36;{L}&#96;;
  console.log(&#96;Từ đầu tới giờ  : &#36;{after[F]}/&#36;{after[T]} build hỏng = &#36;{((100 * after[F]) / after[T]).toFixed(0)}%&#96;);
  console.log(&#96;Trong 5 phút này: &#36;{after[F] - before[F]}/&#36;{after[T] - before[T]} build hỏng = &#36;{((100 * (after[F] - before[F])) / (after[T] - before[T])).toFixed(0)}%&#96;);
} finally {
  clearTimeout(timer);
  server.close();
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Jenkins/Prometheus thật) — định dạng chữ theo prometheus.io/docs/instrumenting/exposition_formats
default_jenkins_builds_total_build_count{jenkins_job="labflow",repo="NA",buildable="true"}  140 -&gt; 152
default_jenkins_builds_failed_build_count{jenkins_job="labflow",repo="NA",buildable="true"}  12 -&gt; 17
default_jenkins_executors_busy  2 -&gt; 4
default_jenkins_executors_queue_length  0 -&gt; 6
Từ đầu tới giờ  : 17/152 build hỏng = 11%
Trong 5 phút này: 5/12 build hỏng = 42%</div>
<p>The part in curly braces holds the <strong>labels</strong> (name and value pairs that tell apart series sharing one name). According to the plugin source, per-job metrics carry by default <code>jenkins_job</code> (the full job name; the label name is configurable), <code>repo</code> and <code>buildable</code> (whether the job can currently be built). A job outside any folder, such as <code>labflow</code>, has <code>repo="NA"</code>. On a real page the counter name may carry an extra <code>_total</code> suffix (not verified for this lesson), so search for the exact name before writing a query:</p>
<pre><code class="language-bash">curl -sS http://127.0.0.1:8080/prometheus/ | grep failed_build_count</code></pre>
<p>The running total says 11% of builds failed. The last five minutes say 42%, and the queue jumped from 0 to 6. Looking only at totals, an incident in progress hides behind a good history. In real Prometheus the <code>increase()</code> and <code>rate()</code> functions do this subtraction and also handle a counter dropping to 0 after a restart; the simulation does not.</p>
<p>Scrape configuration and three minimum alert rules:</p>
<pre><code class="language-yaml">global:
  scrape_interval: 60s

rule_files:
  - canh-bao-ci.yml

scrape_configs:
  - job_name: jenkins
    metrics_path: /prometheus/
    static_configs:
      - targets: ['jenkins:8080']

  - job_name: gitlab-runner
    metrics_path: /metrics
    static_configs:
      - targets: ['runner:9252']</code></pre>
<pre><code class="language-yaml">groups:
  - name: ci
    rules:
      - alert: CIMatSoDo
        expr: up{job=~"jenkins|gitlab-runner"} == 0
        for: 5m
        annotations:
          summary: "Khong lay duoc so do tu {{ $labels.instance }}"
      - alert: JenkinsHangDoiKeoDai
        expr: default_jenkins_executors_queue_length &gt; 0
        for: 15m
        annotations:
          summary: "Co viec cho executor lien tuc 15 phut"
      - alert: RunnerBaoLoi
        expr: increase(gitlab_runner_errors_total{level="error"}[15m]) &gt; 0
        annotations:
          summary: "GitLab Runner ghi loi trong 15 phut qua"</code></pre>
<p><code>up</code> is a metric Prometheus creates itself: 1 if the last scrape succeeded, 0 if not. <code>08-soi.mjs</code> re-reads both YAML files and runs ShellCheck (a script linter) on the three scripts:</p>
<pre><code class="language-javascript">// Re-read both YAML files and run the real shellcheck on the three scripts
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';
const load = (f) =&gt; yaml.load(fs.readFileSync(new URL(f, import.meta.url), 'utf8'));
const prom = load('prometheus.yml');
console.log('prometheus.yml  khoá:', Object.keys(prom).join(', '));
for (const s of prom.scrape_configs) console.log(&#96;  &#36;{s.job_name}: &#36;{s.static_configs[0].targets[0]}&#36;{s.metrics_path}&#96;);
const rules = load('canh-bao-ci.yml');
console.log('canh-bao-ci.yml khoá:', Object.keys(rules).join(', '));
for (const l of rules.groups[0].rules) console.log(&#96;  &#36;{l.alert} (for: &#36;{l.for ?? '0'})&#96;);
for (const f of ['lay-job.sh', 'lay-build.sh', 'ghi-deploy.sh']) {
  execFileSync('shellcheck', [new URL(f, import.meta.url).pathname]);
  console.log(&#96;shellcheck &#36;{f}: không có cảnh báo&#96;);
}</code></pre>
<div class="out">prometheus.yml  khoá: global, rule_files, scrape_configs
  jenkins: jenkins:8080/prometheus/
  gitlab-runner: runner:9252/metrics
canh-bao-ci.yml khoá: groups
  CIMatSoDo (for: 5m)
  JenkinsHangDoiKeoDai (for: 15m)
  RunnerBaoLoi (for: 0)
shellcheck lay-job.sh: không có cảnh báo
shellcheck lay-build.sh: không có cảnh báo
shellcheck ghi-deploy.sh: không có cảnh báo</div>
<p>This only proves the YAML parses, <em>not</em> that Prometheus accepts the configuration. Running real Prometheus and <code>promtool</code> belongs to the <a href="/courses/observability-monitoring">Observability</a> course.</p>
<p>To see both metrics pages on your lab (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">built in lesson 0.1</a>): install the <em>Prometheus metrics</em> plugin under Manage Jenkins → Plugins. For the runner, add <code>listen_address = ":9252"</code> at the <em>top</em> of <code>config.toml</code> (before <code>[[runners]]</code>).</p>
<pre><code class="language-bash">cd jgc-lab/lab
curl -sS http://127.0.0.1:8080/prometheus/ | grep '^default_jenkins_executors'
docker compose exec runner vi /etc/gitlab-runner/config.toml
docker compose restart runner
docker compose exec runner wget -qO- http://127.0.0.1:9252/metrics | grep '^gitlab_runner' | head</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Jenkins or GitLab Runner and does not run Docker) — on your machine you should see:</strong> lines starting with <code>default_jenkins_executors_</code>; keep the trailing <code>/</code> in the path, without it you get a redirect. A 403 means "Enable authentication for prometheus end-point" is on: then you need an account with Metrics.VIEW permission. The plugin recomputes metrics periodically (120 seconds by default), so be patient. <strong>Done when:</strong> both commands print metrics.</p></div>
<div class="callout danger"><p><strong>The attacker's view: a metrics page is a free map.</strong> It can reveal job names, client project names, machine counts and versions. The GitLab Runner documentation warns that the metrics server has <em>no authorization</em> and must not be publicly available. Defend: listen on internal networks only, firewall it, enable authentication on Jenkins <code>/prometheus/</code>, and never publish port 9252 to the internet. That is why the lab adds no <code>ports</code> entry for 9252.</p></div>
<p><strong>Silence is not green.</strong> In the GitLab.com incident of 31 January 2017, the postmortem (written analysis after an incident) reports that several backup mechanisms had not been working the way people assumed. The CI lesson: for scheduled jobs (backups, disk cleanup) someone must learn when they <em>do not</em> run, not only when they turn red. The <code>CIMatSoDo</code> rule above is a small version of that idea: losing metrics is itself an alert.</p>

<h3>The four DORA metrics (and the fifth)</h3>
<p><strong>DORA</strong> (DevOps Research and Assessment) is a research programme on how teams deliver software. Picture a food delivery shop: how many trips, how long from order to door, how many wrong deliveries, and how long to put one right. Fast but constantly wrong is not good.</p>
<p>You will hear "the four keys", and interviews tend to ask for exactly those four. According to dora.dev as read on 9 December 2026, the current set has <strong>five</strong>: deployment rework rate was added in 2024, and MTTR (mean time to recovery) became <em>failed deployment recovery time</em> in 2023.</p>
<table>
<thead><tr><th>Metric (current name)</th><th>Question</th><th>Group</th></tr></thead>
<tbody>
<tr><td>Deployment frequency</td><td>How often do you ship to production?</td><td>throughput</td></tr>
<tr><td>Change lead time</td><td>How long from commit to running in production?</td><td>throughput</td></tr>
<tr><td>Failed deployment recovery time</td><td>A deployment fails and needs immediate action: how long until it is fine?</td><td>throughput</td></tr>
<tr><td>Change fail rate</td><td>What share of deployments need immediate intervention?</td><td>instability</td></tr>
<tr><td>Deployment rework rate — the fifth</td><td>What share of deployments are unplanned, caused by a production incident?</td><td>instability</td></tr>
</tbody>
</table>
<p>Note: DORA measures <em>production deployments</em>, not builds. A red pipeline on a feature branch does not raise the change fail rate.</p>

<h4>Step-by-step run 2: a deploy log for people who deploy by script</h4>
<p>No platform knows by itself which deployment "needed intervention". You have to record it. <code>ghi-deploy.sh</code> (needs <code>git</code> and <code>jq</code>) appends one JSON line after each deployment:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Append ONE line to the deploy log. Usage: ghi-deploy.sh ok|hong &lt;log.jsonl&gt;   (run inside the repo; hong = broken)
set -euo pipefail
result=&#36;{1:?ok hoặc hong}
logfile=&#36;{2:?đường dẫn sổ deploy}
case "$result" in
  ok) intervention=false ;;
  hong) intervention=true ;;
  *) echo "kết quả phải là ok hoặc hong" &gt;&amp;2; exit 2 ;;
esac
sha=$(git rev-parse HEAD)
prev=""
if [ -s "$logfile" ]; then prev=$(tail -n 1 "$logfile" | jq -r .sha); fi
# commits that are NEW since the previous deploy (first time: only the current one)
if [ -n "$prev" ]; then
  commits=$(git log --format=%cI "$prev..$sha" | jq -R . | jq -cs .)
else
  commits=$(git log -1 --format=%cI "$sha" | jq -R . | jq -cs .)
fi
jq -cn --arg sha "$sha" --argjson commits "$commits" &#92;
  --arg at "&#36;{DEPLOY_AT:-$(date -u +%Y-%m-%dT%H:%M:%SZ)}" &#92;
  --argjson intervention "$intervention" --argjson unplanned "&#36;{UNPLANNED:-false}" &#92;
  '{sha: $sha[0:7], commits: $commits, finished_at: $at,
    intervention: $intervention, recovered_at: null, unplanned: $unplanned}' &gt;&gt; "$logfile"
tail -n 1 "$logfile"</code></pre>
<p>The script only knows the commits and the deploy time by itself. The other two facts come from <strong>you</strong>:</p>
<table>
<thead><tr><th>Situation</th><th>What you do</th><th>Feeds</th></tr></thead>
<tbody>
<tr><td>An ordinary planned deploy</td><td>Nothing extra: <code>unplanned</code> is <code>false</code></td><td>—</td></tr>
<tr><td>An unplanned deploy that fixes a production incident</td><td>Set <code>UNPLANNED=true</code> in front of the command</td><td>rework rate</td></tr>
<tr><td>A broken deploy has recovered and you know when</td><td>Hand-edit <code>recovered_at</code> on the broken line</td><td>recovery time</td></tr>
</tbody>
</table>
<p>A deploy that fixes an incident (if you never set <code>UNPLANNED=true</code>, the rework rate is always 0%):</p>
<pre><code class="language-bash">UNPLANNED=true ./ghi-deploy.sh ok ../so.jsonl</code></pre>
<p>To record the recovery time: open the log, find the line with <code>"intervention":true</code>, and replace <code>"recovered_at":null</code> with an ISO 8601 time (date, the letter T, time, time zone). Each record must stay on one line. For example, the API was healthy again at 11:07:</p>
<pre><code class="language-json">"recovered_at": "2026-11-06T11:07:00+07:00"</code></pre>
<p>If you leave it <code>null</code>, <code>07-dora.mjs</code> uses the time of the next good deploy as the recovery time.</p>
<p><code>06-thu-so-deploy.sh</code> runs it in a throwaway Git repo: a good deployment, two more commits, then a broken one.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Run the REAL ghi-deploy.sh in a throwaway git repo (commit times are fixed for readability)
set -euo pipefail
here=$(cd "$(dirname "$0")" &amp;&amp; pwd)
work="$here/so-deploy-tmp"   # scratch directory, removed on exit
rm -rf "$work"
mkdir -p "$work"
trap 'rm -rf "$work"' EXIT
cp "$here/ghi-deploy.sh" "$work/"
cd "$work"
export GIT_CONFIG_GLOBAL=/dev/null GIT_AUTHOR_NAME=lab GIT_AUTHOR_EMAIL=lab@example.invalid
export GIT_COMMITTER_NAME=lab GIT_COMMITTER_EMAIL=lab@example.invalid
git init -q repo
cd repo
commit_at() { GIT_AUTHOR_DATE="$1" GIT_COMMITTER_DATE="$1" git commit -q --allow-empty -m "$2"; }
commit_at 2026-11-02T09:00:00+07:00 "dat phong"
DEPLOY_AT=2026-11-02T17:00:00+07:00 ../ghi-deploy.sh ok ../so.jsonl
commit_at 2026-11-03T10:00:00+07:00 "muon thiet bi"
commit_at 2026-11-05T15:00:00+07:00 "sua loi trung lich"
DEPLOY_AT=2026-11-06T11:00:00+07:00 ../ghi-deploy.sh hong ../so.jsonl</code></pre>
<div class="out">{"sha":"5431776","commits":["2026-11-02T09:00:00+07:00"],"finished_at":"2026-11-02T17:00:00+07:00","intervention":false,"recovered_at":null,"unplanned":false}
{"sha":"e2f7bbf","commits":["2026-11-05T15:00:00+07:00","2026-11-03T10:00:00+07:00"],"finished_at":"2026-11-06T11:00:00+07:00","intervention":true,"recovered_at":null,"unplanned":false}</div>
<p>Both <code>.sh</code> scripts need execute permission (<code>chmod +x *.sh</code>); on Windows use WSL or Git Bash. The SHAs follow from the names and times fixed in the script. The second deployment carries two new commits, so lead time is computed per commit. A fuller fake log, saved as <code>deploys.jsonl</code>:</p>
<pre><code class="language-text">{"sha":"d01","commits":["2026-11-02T09:00:00+07:00"],"finished_at":"2026-11-02T17:00:00+07:00","intervention":false,"recovered_at":null,"unplanned":false}
{"sha":"d02","commits":["2026-11-03T10:00:00+07:00","2026-11-05T15:00:00+07:00"],"finished_at":"2026-11-06T11:00:00+07:00","intervention":true,"recovered_at":null,"unplanned":false}
{"sha":"d03","commits":["2026-11-06T11:20:00+07:00"],"finished_at":"2026-11-06T12:00:00+07:00","intervention":false,"recovered_at":null,"unplanned":true}
{"sha":"d04","commits":["2026-11-09T09:00:00+07:00"],"finished_at":"2026-11-10T09:00:00+07:00","intervention":false,"recovered_at":null,"unplanned":false}
{"sha":"d05","commits":["2026-11-02T14:00:00+07:00"],"finished_at":"2026-11-13T14:00:00+07:00","intervention":false,"recovered_at":null,"unplanned":false}
{"sha":"d06","commits":["2026-11-17T08:00:00+07:00"],"finished_at":"2026-11-17T20:00:00+07:00","intervention":true,"recovered_at":"2026-11-17T20:30:00+07:00","unplanned":false}
{"sha":"d07","commits":["2026-11-19T09:00:00+07:00"],"finished_at":"2026-11-20T09:00:00+07:00","intervention":false,"recovered_at":null,"unplanned":false}
{"sha":"d08","commits":["2026-11-25T10:00:00+07:00"],"finished_at":"2026-11-26T16:00:00+07:00","intervention":false,"recovered_at":null,"unplanned":false}</code></pre>
<p><code>07-dora.mjs</code> computes all five over a 28-day window (the printed lines are: frequency, lead time as median and mean, change fail rate, recovery time, rework rate):</p>
<pre><code class="language-javascript">// Compute DORA metrics from the deploy log. Usage: node 07-dora.mjs [log.jsonl] [--empty-deploys=N]
import fs from 'node:fs';
const file = process.argv.slice(2).find((a) =&gt; !a.startsWith('--')) ?? new URL('deploys.jsonl', import.meta.url);
const deploys = fs.readFileSync(file, 'utf8').trim().split('&#92;n').map(JSON.parse);
const WINDOW_DAYS = 28; // measurement window (assumed: 4 weeks)
const empty = Number(process.argv.find((a) =&gt; a.startsWith('--empty-deploys='))?.split('=')[1] ?? 0);
const hours = (a, b) =&gt; (Date.parse(b) - Date.parse(a)) / 3_600_000;
const median = (a) =&gt; { const s = [...a].sort((x, y) =&gt; x - y), m = s.length &gt;&gt; 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const fmt = (x) =&gt; x.toFixed(1);

const leadTimes = deploys.flatMap((d) =&gt; d.commits.map((c) =&gt; hours(c, d.finished_at)));
const recoveries = deploys.flatMap((d, i) =&gt; {
  if (!d.intervention) return [];
  // no recovery time recorded: use the next good deploy
  const at = d.recovered_at ?? deploys.slice(i + 1).find((x) =&gt; !x.intervention)?.finished_at;
  return at ? [hours(d.finished_at, at)] : [];
});
const total = deploys.length + empty; // "empty deploys": carry no change, they only polish the numbers
const broken = deploys.filter((d) =&gt; d.intervention).length;
const rework = deploys.filter((d) =&gt; d.unplanned).length;

console.log(&#96;Sổ: &#36;{deploys.length} lần deploy trong &#36;{WINDOW_DAYS} ngày&#36;{empty ? &#96; + &#36;{empty} lần deploy rỗng&#96; : ''}&#96;);
console.log(&#96;1. Tần suất deploy        : &#36;{fmt((total * 7) / WINDOW_DAYS)} lần/tuần&#96;);
console.log(&#96;2. Thời gian dẫn thay đổi : trung vị &#36;{fmt(median(leadTimes))} giờ (trung bình &#36;{fmt(leadTimes.reduce((s, x) =&gt; s + x, 0) / leadTimes.length)} giờ, &#36;{leadTimes.length} commit)&#96;);
console.log(&#96;3. Tỉ lệ thay đổi gây hỏng: &#36;{broken}/&#36;{total} = &#36;{fmt((100 * broken) / total)}%&#96;);
console.log(&#96;4. Thời gian phục hồi     : &#36;{recoveries.length ? &#96;trung vị &#36;{fmt(median(recoveries))} giờ (&#36;{recoveries.length} sự cố)&#96; : 'chưa có sự cố nào đã phục hồi'}&#96;);
console.log(&#96;5. Tỉ lệ deploy làm lại   : &#36;{rework}/&#36;{total} = &#36;{fmt((100 * rework) / total)}%&#96;);</code></pre>
<div class="out">Sổ: 8 lần deploy trong 28 ngày
1. Tần suất deploy        : 2.0 lần/tuần
2. Thời gian dẫn thay đổi : trung vị 24.0 giờ (trung bình 50.6 giờ, 9 commit)
3. Tỉ lệ thay đổi gây hỏng: 2/8 = 25.0%
4. Thời gian phục hồi     : trung vị 0.8 giờ (2 sự cố)
5. Tỉ lệ deploy làm lại   : 1/8 = 12.5%</div>
<p>Reading it: the median lead time is 24 hours but the mean is 50.6 hours, because the commit in <code>d05</code> waited 11 days. The 25% fail rate is 2 out of 8: with so small a sample one more failure moves it sharply, so do not conclude from one month. The script makes these choices, and your team must write down its own: every attempt that touched production counts as a deployment; with no recorded recovery time, the next good deployment is used.</p>
<p>GitLab has built-in DORA dashboards on the <strong>Ultimate</strong> tier. The same name does not mean the same formula:</p>
<table>
<thead><tr><th>Metric</th><th>How GitLab computes it (per documentation)</th><th>Difference from the log above</th></tr></thead>
<tbody>
<tr><td>Frequency</td><td>average successful deployments per day to the production environment</td><td>the log counts failed ones too, per week</td></tr>
<tr><td>Lead time</td><td>median, from <em>merge</em> to production</td><td>the log counts from <em>commit</em>, so review waiting is included</td></tr>
<tr><td>Recovery</td><td>median time an incident stayed open on production</td><td>requires GitLab incidents</td></tr>
<tr><td>Fail rate</td><td>incidents divided by production deployments</td><td>no incident opened, nothing counted</td></tr>
</tbody>
</table>
<p>Deployments and the <code>environment</code> keyword that tells GitLab what production is were covered in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-2-environments">lesson 8.2</a>. Jenkins has no built-in notion of this: record it from the deploy pipeline, for instance by calling <code>ghi-deploy.sh</code> in a <code>post</code> block, and keep the log somewhere that is not wiped with the workspace, and check out enough Git history (a shallow clone cannot see older commits).</p>

<h3>Gaming the numbers: when a metric becomes a target</h3>
<p>Imagine a manager sets "5 deployments a week, fail rate below 15%". Someone adds 12 deployments that carry no change:</p>
<pre><code class="language-bash">node 07-dora.mjs --empty-deploys=12</code></pre>
<div class="out">Sổ: 8 lần deploy trong 28 ngày + 12 lần deploy rỗng
1. Tần suất deploy        : 5.0 lần/tuần
2. Thời gian dẫn thay đổi : trung vị 24.0 giờ (trung bình 50.6 giờ, 9 commit)
3. Tỉ lệ thay đổi gây hỏng: 2/20 = 10.0%
4. Thời gian phục hồi     : trung vị 0.8 giờ (2 sự cố)
5. Tỉ lệ deploy làm lại   : 1/20 = 5.0%</div>
<p>Frequency rises from 2.0 to 5.0 and the fail rate drops from 25% to 10%. Both targets are met. Users got nothing extra and the two failures are exactly as before. The DORA guide warns about this: setting metrics as goals (Goodhart's law), comparing unlike applications, and turning them into a contest between teams. Measure <em>one application or service</em> at a time and read the set together.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — scoring individuals with DORA or red-build rates.</strong> People will stop pushing early, rerun until green and stop recording incidents. The numbers improve while the system goes blind. Avoid it: use the numbers to find bottlenecks in the process, not to rank people.</p></div>

<h3>cuongthai.com: what can be measured, and when more is worth building</h3>
<p>cuongthai.com deploys with a script run by hand; GitHub Actions only lints and typechecks. One VPS, one person: a separate Prometheus for CI is <strong>not needed yet</strong>, since there is no queue and no runner fleet to watch. The cheap, worthwhile step is the deploy log: one recording command at the end of <code>deploy-nha.sh</code> on the success path and one on the failure path.</p>
<p>The project's history already holds an instability example. On 18 August 2026 the backend image was built with the wrong Dockerfile: build green, push green, swap green, then the API returned 502 for about seven minutes. Every build step was green, so a chart that only counts red builds would show nothing; a deploy log records a deployment that <em>needed immediate intervention</em>, with a recovery time of about seven minutes. The 2 July 2026 incident (production ran a stale build, a route returned 404) is why a smoke test (a quick post-deploy check) exists: its pass or fail result is exactly the <code>ok</code> or <code>hong</code> input for the log.</p>
<p>Prometheus for CI becomes worth it when many people share the platform, you run the controller or runners yourself, and "builds wait too long" is a repeated complaint.</p>

<h3>How companies do it</h3>
<ul>
<li>The platform team feeds controller and runner metrics into the shared monitoring system, with alerts for a lasting queue, offline runners and full disks.</li>
<li>A project team keeps a small page: p50/p95 duration of merge request pipelines, red rate split by cause, and quarantined tests with their owners.</li>
<li>Failure classification rules live in the repo and are reviewed like code.</li>
<li>Outsourcing projects: a client may ask for periodic delivery reports. Agree on the definitions <em>before</em> reporting numbers.</li>
<li>Typical intern tasks: "find out why it was red so often this week", "list the tests that fail most", "record deployments from the pipeline". Each can be handed in as a table plus a one-line conclusion with numbers.</li>
</ul>

<h3>What interviewers ask</h3>
<p><strong>1 (intern/fresher). "What are the four DORA metrics?"</strong> Sample answer: deployment frequency, change lead time, change fail rate, failed deployment recovery time (formerly called MTTR); DORA now adds a fifth, deployment rework rate. dora.dev currently groups them as: <strong>throughput</strong> = frequency, lead time, recovery time; <strong>instability</strong> = change fail rate, rework rate (the older split counted recovery as a stability metric). <em>Follow-up:</em> "Why measure both groups?" Throughput alone encourages careless shipping; with instability alone, the easiest way to look good is to stop deploying. <em>Common mistake:</em> listing "test coverage" or "commit count" as DORA metrics.</p>
<p><strong>2 (intern/fresher). "The pipeline is red. Code or infrastructure?"</strong> Sample answer: check whether the script ran, read <code>failure_reason</code> and the log, check for a green run on the same commit, check whether other projects are red too. <em>Follow-up:</em> "Why is script_failure not enough?" A broken network or disk also makes a command return non-zero. <em>Common mistake:</em> "just retry, if it turns green it was infrastructure".</p>
<p><strong>3 (1–2 years). "The team says CI is slow. What do you measure first?"</strong> Sample answer: separate queue time from run time; p50 and p95 per job; optimise only jobs on the longest chain (the critical path); compare before and after. <em>Follow-up:</em> "Why not the average?" One hung run drags it away. <em>Common mistake:</em> proposing new machines before knowing whether the time is waiting or running.</p>
<p><strong>4 (3+ years). "A manager wants teams ranked by DORA. Your advice?"</strong> Sample answer: do not; applications differ in context, definitions differ, and a metric turned target gets polished; compare each service with itself over time, tied to concrete improvements. <em>Follow-up:</em> "How would you detect polished numbers?" Look for deployments with no change, unrecorded incidents and a rising number of reruns. <em>Common mistake:</em> "automate the collection and it becomes objective".</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Create <code>jgc-lab/b103</code>, copy <code>00-du-lieu.mjs</code>, <code>01-phan-loai.mjs</code>, <code>03-chap-chon.mjs</code>; run <code>00</code>, then the other two.</li>
<li>Add the pattern <code>exit code 137</code> to <code>INFRA_SIGNS</code> and rerun <code>01</code>. Write one sentence: which kind of code bug could this change hide?</li>
<li>Copy <code>deploys.jsonl</code> and <code>07-dora.mjs</code>. Run it, then set <code>intervention</code> of <code>d04</code> to <code>true</code>, rerun and explain the two numbers that changed.</li>
<li>In your LabFlow repo, copy <code>ghi-deploy.sh</code> and run it twice around a new commit, writing to a file <em>outside</em> the repo.</li>
</ol>
<p><strong>Done when:</strong> the edited <code>01</code> prints <code>HẠ TẦNG 4</code> and <code>CẦN XEM 4</code>; the edited <code>07</code> prints a change fail rate of <code>3/8 = 37.5%</code>; your log has exactly 2 lines and the second contains only the new commit.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">failure_reason</span><span class="v">The field GitLab sets on a failed job; a clue, not a verdict.</span></div>
<div class="kv"><span class="k">p50 / p95 (percentiles)</span><span class="v">The level that 50% or 95% of runs do not exceed.</span></div>
<div class="kv"><span class="k">flaky test</span><span class="v">Same code, sometimes passing and sometimes failing.</span></div>
<div class="kv"><span class="k">quarantine</span><span class="v">Temporarily stopping a flaky test from blocking merges, with an owner and a deadline.</span></div>
<div class="kv"><span class="k">scrape</span><span class="v">Prometheus periodically reading a target's metrics page.</span></div>
<div class="kv"><span class="k">counter / gauge</span><span class="v">Only increases, versus can go up and down.</span></div>
<div class="kv"><span class="k">change fail rate</span><span class="v">Share of production deployments that need immediate intervention.</span></div>
<div class="kv"><span class="k">change lead time</span><span class="v">From commit to running in production.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Ask whether an unchanged rerun could turn green, and keep an "unknown" bucket instead of guessing.</li>
<li>Measure duration with p50 and p95 on green runs; separate queue time; count hangs apart.</li>
<li>Keep retried runs, because the final status hides flaky tests.</li>
<li>Prometheus pulls from Jenkins <code>/prometheus/</code> and the runner's <code>/metrics</code>; never expose those pages publicly.</li>
<li>The familiar four DORA metrics are now five, measured on production deployments, per application.</li>
<li>A number turned target gets polished: use it to find bottlenecks, not to grade people.</li>
</ul>

<a class="link-card" href="https://dora.dev/guides/dora-metrics/" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">DORA — Software delivery performance metrics</span><span class="lc-sub">Current definitions of the metrics and common misuses.</span></span>
</a>
<a class="link-card" href="https://dora.dev/guides/dora-metrics/history/" target="_blank" rel="noopener">
  <span class="lc-ico">🕰️</span>
  <span class="lc-body"><span class="lc-title">DORA — History of the metrics</span><span class="lc-sub">How four became five, and how MTTR was renamed.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/prometheus/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Prometheus metrics plugin</span><span class="lc-sub">Endpoint, prefix and collection period.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/runner/monitoring/" target="_blank" rel="noopener">
  <span class="lc-ico">🏃</span>
  <span class="lc-body"><span class="lc-title">GitLab Runner — Monitoring</span><span class="lc-sub">listen_address, /metrics and the security warning.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/user/analytics/dora_metrics/" target="_blank" rel="noopener">
  <span class="lc-ico">🦊</span>
  <span class="lc-body"><span class="lc-title">GitLab — DORA metrics</span><span class="lc-sub">The formulas GitLab uses and the tier required.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab — Postmortem of 31 January 2017</span><span class="lc-sub">What happens when safety mechanisms break and nobody notices.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.3 · Giám sát pipeline</span>
<h2>Pipeline cũng là một hệ thống đang chạy production: không đo thì mọi lần đỏ đều giống nhau</h2>
<p class="lead">Bài này trả lời ba câu: lần đỏ này do hạ tầng hay do code, nền CI đang khoẻ hay đang xuống, và đội giao phần mềm nhanh và an toàn tới đâu. Học xong, bạn tự tính được thời lượng, tỉ lệ hỏng, dấu hiệu test chập chờn và các chỉ số DORA từ dữ liệu của chính mình.</p>

<p>Tình huống tuần đầu OJT (thực tập tại doanh nghiệp): trưởng nhóm nói "dạo này pipeline hay đỏ lắm, em xem thử". "Hay" là bao nhiêu? Đỏ ở đâu? Do ai sửa được? Câu trả lời "chắc runner yếu" không giúp gì. Một bảng ba dòng có số thì giúp.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-15-4-van-hanh-pipeline">GitHub Actions 15.4 — Vận hành pipeline</a>: đọc một lần đỏ từ ngoài vào trong, và đo test chập chờn (cùng mã mà lúc qua lúc hỏng) bằng cách chạy nhiều lần. <a href="/courses/observability-monitoring/learn?lessonSlug=obs-4-2-trung-binh-noi-doi">Observability 4.2</a> đã chứng minh vì sao trung bình đánh lừa. Cách sửa một test chập chờn nằm ở <a href="/courses/testing/learn?lessonSlug=tst-8-3-flaky">Testing 8.3</a>. Bài này đi tiếp: đo <em>cả lịch sử pipeline</em> trên Jenkins và GitLab, rồi đo việc giao hàng.</p></div>
<p>Trong khoá này, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-4-thong-bao-giao-dien">bài 5.4</a> đã đọc xu hướng test từ báo cáo JUnit, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-5-services-lich">bài 7.5</a> đã cho thấy <code>retry</code> che lỗi, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-2-co-gian">bài 10.2</a> đã đo hàng đợi.</p>

<h3>Liên tưởng: sổ khám sức khoẻ, không phải một lần cặp nhiệt</h3>
<p>Một lần đỏ giống một lần đo nhiệt độ: biết lúc này sốt, không biết dạo này ốm hay khoẻ. Giám sát (monitoring: đo liên tục để thấy xu hướng) là cuốn sổ khám. Sổ có ba tầng, mỗi tầng trả lời cho một người khác nhau.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Từng lượt job</span><span class="lz-v">Hỏng vì đâu, chạy bao lâu, chờ bao lâu. Người đọc: bạn, người đang sửa pipeline.</span></div>
<div class="lz-layer"><span class="lz-k">Nền CI</span><span class="lz-v">Hàng đợi, executor (suất chạy việc) đang bận, runner báo lỗi. Người đọc: đội giữ Jenkins và runner.</span></div>
<div class="lz-layer"><span class="lz-k">Việc giao hàng</span><span class="lz-v">Chỉ số DORA: thay đổi tới người dùng nhanh và an toàn tới đâu. Người đọc: cả đội và quản lý dự án.</span></div>
</div>

<h3>Pipeline đỏ vì hạ tầng hay vì code</h3>
<p>Giống xe không nổ máy: hết xăng ở cây xăng đóng cửa (bên ngoài) khác với bugi hỏng (xe của bạn). Câu hỏi quyết định: <strong>chạy lại mà không đổi gì thì có hy vọng xanh không?</strong></p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Hỏi 1</span><span class="lz-t">Script của bạn đã chạy chưa?</span><span class="lz-d">Chưa (không có runner, không kéo được ảnh, máy chết): nghiêng về hạ tầng.</span></div>
<div class="lz-step"><span class="lz-k">Hỏi 2</span><span class="lz-t">Log lỗi nói về cái gì?</span><span class="lz-d">Đĩa đầy, mạng đứt, registry từ chối: hạ tầng. Assertion (câu khẳng định trong test), lỗi kiểu, lint: code.</span></div>
<div class="lz-step"><span class="lz-k">Hỏi 3</span><span class="lz-t">Cùng commit có lượt nào xanh không?</span><span class="lz-d">Có: không phải lỗi tất định của code. Còn lại là hạ tầng hoặc chập chờn.</span></div>
<div class="lz-step"><span class="lz-k">Hỏi 4</span><span class="lz-t">Nhiều project đỏ cùng lúc?</span><span class="lz-d">Gần như chắc là thứ dùng chung: runner, registry, mạng, template.</span></div>
</div>
<p>GitLab ghi sẵn cho mỗi job hỏng một trường <code>failure_reason</code> (lý do hỏng). Jenkins không có trường tương đương; nó cho kết quả build, còn lý do nằm trong log.</p>
<table>
<thead><tr><th>Bạn thấy</th><th>Nghĩa</th><th>Nghiêng về</th></tr></thead>
<tbody>
<tr><td>GitLab <code>runner_system_failure</code></td><td>máy chạy job trục trặc</td><td>hạ tầng</td></tr>
<tr><td>GitLab <code>api_failure</code></td><td>lỗi giao tiếp với GitLab</td><td>hạ tầng</td></tr>
<tr><td>GitLab <code>script_failure</code></td><td>một lệnh trong job trả mã khác 0</td><td><em>chưa biết</em>: phải đọc log</td></tr>
<tr><td>GitLab <code>stuck_or_timeout_failure</code></td><td>kẹt hoặc quá giờ</td><td>chưa biết</td></tr>
<tr><td>Jenkins <code>UNSTABLE</code></td><td>thường do bước <code>junit</code> thấy test hỏng</td><td>code hoặc test</td></tr>
<tr><td>Jenkins <code>FAILURE</code></td><td>một bước báo lỗi</td><td>chưa biết: đọc log</td></tr>
<tr><td>Jenkins <code>ABORTED</code></td><td>bị huỷ (người bấm, hoặc hết hạn giờ)</td><td>đếm riêng</td></tr>
</tbody>
</table>

<h4>Chạy thử từng bước 1: phân loại bằng quy tắc viết ra được</h4>
<p>Tạo thư mục <code>jgc-lab/b103</code> (cần Node 22 trở lên). Tệp <code>00-du-lieu.mjs</code> sinh 20 commit giả của LabFlow, mỗi commit ba job:</p>
<pre><code class="language-javascript">// Sinh jobs.json: dữ liệu GIẢ của LabFlow, mỗi dòng giống một job lấy từ API của GitLab
import fs from 'node:fs';
const FAILURES = {
  // 'commit:job': các lượt hỏng của job đó ở commit đó
  '3:test': [['script_failure', 'AssertionError: expected 409, got 201']],
  '4:test': [['script_failure', 'Error: Timeout waiting for sensor reading']],
  '6:build-image': [['runner_system_failure', 'Cannot connect to the Docker daemon']],
  '8:test': [['script_failure', 'Error: Timeout waiting for sensor reading']],
  '9:build-image': [['script_failure', 'write /app/layer: no space left on device']],
  '11:lint': [['script_failure', 'error  no-unused-vars  src/dat-phong.mjs']],
  '12:test': [['script_failure', 'npm error code ETIMEDOUT registry.npmjs.org']],
  '14:test': [['script_failure', 'Error: Timeout waiting for sensor reading']],
  '15:build-image': [['stuck_or_timeout_failure', '(log dừng giữa chừng)']],
  '17:test': [['script_failure', 'AssertionError: expected 409, got 201']],
  '19:test': [['script_failure', 'Command terminated with exit code 137']],
};
// Ba lượt này là bug thật: không ai chạy lại, người ta sửa bằng commit mới
const NOT_RERUN = new Set(['3:test', '11:lint', '17:test']);
const BASE_SECONDS = { lint: 40, test: 180, 'build-image': 300 };
const jobs = [];
let id = 100;
for (let c = 1; c &lt;= 20; c++) {
  for (const name of Object.keys(BASE_SECONDS)) {
    const add = (job) =&gt; jobs.push({
      id: ++id, name, pipeline_sha: 'c' + String(c).padStart(2, '0'),
      queued_duration: c &gt;= 13 &amp;&amp; c &lt;= 15 ? 240 + c : 4 + (c % 5), ...job,
    });
    const key = &#96;&#36;{c}:&#36;{name}&#96;;
    for (const [failure_reason, log_tail] of FAILURES[key] ?? []) {
      const duration = failure_reason === 'stuck_or_timeout_failure' ? 3600 : Math.round(BASE_SECONDS[name] * 0.6);
      add({ status: 'failed', failure_reason, duration, log_tail });
    }
    if (!NOT_RERUN.has(key)) add({ status: 'success', duration: BASE_SECONDS[name] + ((c * 7 + name.length) % 23) });
  }
}
fs.writeFileSync(new URL('jobs.json', import.meta.url), JSON.stringify(jobs, null, 1));
console.log(&#96;đã ghi jobs.json: &#36;{jobs.length} lượt job, &#36;{jobs.filter((j) =&gt; j.status === 'failed').length} lượt hỏng (dữ liệu giả)&#96;);</code></pre>
<div class="out">đã ghi jobs.json: 68 lượt job, 11 lượt hỏng (dữ liệu giả)</div>
<p>Tệp <code>01-phan-loai.mjs</code> chứa quy tắc. Nó chỉ có ba ngăn, và ngăn "CẦN XEM" là cố ý: thà nói chưa biết còn hơn đoán.</p>
<pre><code class="language-javascript">// Xếp mỗi lượt hỏng vào: HẠ TẦNG, CODE, hoặc CẦN XEM. Quy tắc là CỦA BÀI, không phải của GitLab
import fs from 'node:fs';
const INFRA_REASONS = new Set(['runner_system_failure', 'api_failure', 'scheduler_failure',
  'runner_external_dependency_failure', 'stuck_pending_no_matching_runners']);
const INFRA_SIGNS = /no space left on device|ETIMEDOUT|ECONNRESET|Cannot connect to the Docker daemon|toomanyrequests/i;
const VAGUE_SIGNS = /exit code 137|Timeout/i;

export function classify(job) {
  if (INFRA_REASONS.has(job.failure_reason)) return ['HẠ TẦNG', 'failure_reason'];
  if (job.failure_reason !== 'script_failure') return ['CẦN XEM', 'failure_reason'];
  if (INFRA_SIGNS.test(job.log_tail ?? '')) return ['HẠ TẦNG', 'dấu vết trong log'];
  if (VAGUE_SIGNS.test(job.log_tail ?? '')) return ['CẦN XEM', 'dấu vết mơ hồ'];
  return ['CODE', 'script hỏng'];
}

if (process.argv[1].endsWith('01-phan-loai.mjs')) {
  const jobs = JSON.parse(fs.readFileSync(new URL('jobs.json', import.meta.url), 'utf8'));
  const count = {};
  for (const job of jobs.filter((j) =&gt; j.status === 'failed')) {
    const [kind, why] = classify(job);
    count[kind] = (count[kind] ?? 0) + 1;
    console.log(&#96;&#36;{job.pipeline_sha} &#36;{job.name.padEnd(12)} &#36;{job.failure_reason.padEnd(25)} &#36;{kind.padEnd(8)} (&#36;{why})&#96;);
  }
  console.log('Tổng:', Object.entries(count).map(([k, v]) =&gt; &#96;&#36;{k} &#36;{v}&#96;).join(' · '));
}</code></pre>
<p>Chạy <code>node 00-du-lieu.mjs</code> rồi <code>node 01-phan-loai.mjs</code>:</p>
<div class="out">c03 test         script_failure            CODE     (script hỏng)
c04 test         script_failure            CẦN XEM  (dấu vết mơ hồ)
c06 build-image  runner_system_failure     HẠ TẦNG  (failure_reason)
c08 test         script_failure            CẦN XEM  (dấu vết mơ hồ)
c09 build-image  script_failure            HẠ TẦNG  (dấu vết trong log)
c11 lint         script_failure            CODE     (script hỏng)
c12 test         script_failure            HẠ TẦNG  (dấu vết trong log)
c14 test         script_failure            CẦN XEM  (dấu vết mơ hồ)
c15 build-image  stuck_or_timeout_failure  CẦN XEM  (failure_reason)
c17 test         script_failure            CODE     (script hỏng)
c19 test         script_failure            CẦN XEM  (dấu vết mơ hồ)
Tổng: CODE 3 · CẦN XEM 5 · HẠ TẦNG 3</div>
<p>Xem dòng <code>c09</code> và <code>c12</code>: GitLab gọi chúng là <code>script_failure</code>, nhưng đĩa đầy và registry npm không phản hồi không phải lỗi mã của bạn. Còn <code>exit code 137</code> (tiến trình bị giết, thường do thiếu bộ nhớ) có thể do mã ngốn RAM <em>hoặc</em> do máy quá chật, nên nằm ở "CẦN XEM".</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "script_failure nghĩa là lỗi của dev".</strong> <code>script_failure</code> chỉ nói một lệnh trả mã khác 0. <code>npm ci</code> đứt mạng cũng là script_failure. Nếu báo cáo lấy thẳng trường này làm "tỉ lệ lỗi code", bạn sẽ đổ lỗi nhầm người và không ai đi sửa máy. Cách tránh: thêm một lớp đọc dấu vết trong log, giữ ngăn "chưa rõ", và thỉnh thoảng mở tay vài dòng để kiểm quy tắc.</p></div>

<h3>Lấy dữ liệu thật ra khỏi GitLab và Jenkins</h3>
<p>Dữ liệu giả để học. Dữ liệu thật lấy qua API (cửa cho chương trình hỏi dữ liệu). Với GitLab, cần chú ý một chi tiết: endpoint (đường dẫn API) liệt kê job của một pipeline có tham số <code>include_retried</code>, mặc định <code>false</code>. Quên nó thì các lượt đã chạy lại <em>biến mất</em> khỏi thống kê.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lấy các lượt job (KỂ CẢ lượt đã chạy lại) của vài pipeline gần nhất, ghi ra jobs.json
# Cần: GITLAB_URL, PROJECT_ID, GITLAB_TOKEN (quyền read_api), curl, jq
set -euo pipefail
: "&#36;{GITLAB_URL:?}" "&#36;{PROJECT_ID:?}" "&#36;{GITLAB_TOKEN:?}"
api="$GITLAB_URL/api/v4/projects/$PROJECT_ID"
api_get() { # token đi qua stdin, không nằm trên dòng lệnh
  printf 'PRIVATE-TOKEN: %s&#92;n' "$GITLAB_TOKEN" | curl -sS --fail-with-body --max-time 20 -H @- "$1"
}
tmp=$(mktemp -d "&#36;{TMPDIR:-/tmp}/ci-XXXXXX")
trap 'rm -rf "$tmp"' EXIT
: &gt; "$tmp/lines"
api_get "$api/pipelines?per_page=&#36;{PIPELINES:-20}" | jq -r '.[].id' &gt; "$tmp/ids"
while read -r p; do
  api_get "$api/pipelines/$p/jobs?include_retried=true&amp;per_page=100" |
    jq -c '.[] | select(.status == "success" or .status == "failed")
      | {id, name, pipeline_sha: .pipeline.sha, status, failure_reason,
         duration, queued_duration}' &gt;&gt; "$tmp/lines"
done &lt; "$tmp/ids"
while read -r line; do
  tail_text=""
  if [ "$(jq -r .status &lt;&lt;&lt; "$line")" = failed ]; then
    id=$(jq -r .id &lt;&lt;&lt; "$line")
    # 40 dòng cuối của log; đọc lại jobs.json trước khi chia sẻ vì log có thể lộ thông tin
    tail_text=$(api_get "$api/jobs/$id/trace" | tail -n 40)
  fi
  jq -c --arg t "$tail_text" '. + {log_tail: $t}' &lt;&lt;&lt; "$line"
done &lt; "$tmp/lines" | jq -s . &gt; jobs.json
echo "đã ghi jobs.json: $(jq length jobs.json) lượt job"</code></pre>
<p>Để biết script gọi đúng thứ gì mà không cần tài khoản, <code>05-thu-lay-job.mjs</code> chạy chính script này với một API giả trên máy:</p>
<pre><code class="language-javascript">// Chạy lay-job.sh THẬT với một API GitLab GIẢ ở 127.0.0.1 (chỉ giữ đúng ba đường dẫn script gọi)
import http from 'node:http';
import fs from 'node:fs';
import { spawn } from 'node:child_process';
console.log('MÔ PHỎNG (không phải GitLab thật) — đường dẫn theo docs.gitlab.com/api/jobs');
const job = (id, status, extra = {}) =&gt; ({ id, name: 'test', status, failure_reason: null, duration: 180.4,
  queued_duration: 3.1, pipeline: { sha: 'abc123' }, ...extra });
const server = http.createServer((req, res) =&gt; {
  if (req.headers['private-token'] !== 'token-gia') { res.writeHead(401).end('{"message":"401 Unauthorized"}'); return; }
  console.log('  GET', req.url);
  if (req.url.startsWith('/api/v4/projects/7/pipelines?')) res.end('[{"id":51}]');
  else if (req.url.startsWith('/api/v4/projects/7/pipelines/51/jobs?')) res.end(JSON.stringify(
    [job(901, 'failed', { failure_reason: 'script_failure' }), job(902, 'success')]));
  else if (req.url === '/api/v4/projects/7/jobs/901/trace') res.end('$ npm test&#92;nError: Timeout waiting for sensor reading&#92;n');
  else res.writeHead(404).end('{}');
});
const timer = setTimeout(() =&gt; process.exit(1), 15_000);
const dir = new URL('thu-lay-job-tmp/', import.meta.url);
fs.mkdirSync(dir, { recursive: true });
try {
  await new Promise((ok) =&gt; server.listen(20401, '127.0.0.1', ok));
  const child = spawn('bash', [new URL('lay-job.sh', import.meta.url).pathname], {
    cwd: dir, env: { PATH: process.env.PATH, TMPDIR: dir.pathname, GITLAB_URL: 'http://127.0.0.1:20401', PROJECT_ID: '7', GITLAB_TOKEN: 'token-gia' } });
  let output = '';
  child.stdout.on('data', (d) =&gt; (output += d));
  child.stderr.on('data', (d) =&gt; (output += d));
  const code = await new Promise((ok) =&gt; child.on('close', ok));
  console.log(output.trim(), &#96;(mã thoát &#36;{code})&#96;);
  for (const j of JSON.parse(fs.readFileSync(new URL('jobs.json', dir), 'utf8')))
    console.log(&#96;  &#36;{j.id} &#36;{j.status} &#36;{JSON.stringify(j.log_tail)}&#96;);
} finally {
  clearTimeout(timer);
  server.close();
  fs.rmSync(dir, { recursive: true, force: true });
}</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — đường dẫn theo docs.gitlab.com/api/jobs
  GET /api/v4/projects/7/pipelines?per_page=20
  GET /api/v4/projects/7/pipelines/51/jobs?include_retried=true&amp;per_page=100
  GET /api/v4/projects/7/jobs/901/trace
đã ghi jobs.json: 2 lượt job (mã thoát 0)
  901 failed "$ npm test&#92;nError: Timeout waiting for sensor reading"
  902 success ""</div>
<p>Mô phỏng chỉ giữ ba đường dẫn và header token. Nó bỏ qua phân trang, quyền, giới hạn tần suất và log thật dài có mã màu.</p>
<pre><code class="language-bash">export GITLAB_URL=https://gitlab.com
export PROJECT_ID=123456            # số id trên trang project của bạn
read -rs GITLAB_TOKEN; export GITLAB_TOKEN   # dán token read_api rồi Enter
./lay-job.sh                        # GHI ĐÈ jobs.json giả bằng dữ liệu của bạn</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không gọi GitLab thật) — trên máy bạn, cần thấy:</strong> một dòng báo số lượt job đã ghi, và <code>jobs.json</code> có trường <code>failure_reason</code> ở các job hỏng. Token cần quyền <code>read_api</code>; đừng dùng token quyền ghi cho việc chỉ đọc. Nếu nhận 401 hoặc 404, kiểm token và id. <strong>Đạt khi:</strong> chạy được <code>node 01-phan-loai.mjs</code> trên dữ liệu thật và bạn tự xếp lại được ít nhất một dòng "CẦN XEM" sau khi mở log.</p></div>
<p>Với Jenkins, Remote API (API từ xa) trả lịch sử build. Tham số <code>tree</code> chọn đúng trường cần lấy, <code>{0,50}</code> lấy 50 build gần nhất:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lấy 50 build gần nhất của một job Jenkins. Cần: JENKINS_URL, JOB_PATH, JENKINS_USER, JENKINS_TOKEN
set -euo pipefail
: "&#36;{JENKINS_URL:?}" "&#36;{JOB_PATH:?}" "&#36;{JENKINS_USER:?}" "&#36;{JENKINS_TOKEN:?}"
# -g: để curl không hiểu [] và {} trong URL là mẫu; -K -: đọc tài khoản từ stdin
printf 'user = "%s:%s"&#92;n' "$JENKINS_USER" "$JENKINS_TOKEN" |
  curl -sS -g --fail-with-body --max-time 20 -K - &#92;
    "$JENKINS_URL/$JOB_PATH/api/json?tree=builds[number,result,duration,timestamp]{0,50}" |
  jq -r '.builds[] | [.number, (.result // "DANG-CHAY"), (.duration / 1000 | floor)] | @tsv'</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Jenkins) — trên máy bạn, cần thấy:</strong> với <code>JENKINS_URL=http://127.0.0.1:8080</code>, <code>JOB_PATH=job/&lt;tên job&gt;</code> và API token tạo trong trang cấu hình tài khoản, mỗi dòng là số build, kết quả, số giây. Job multibranch có đường dẫn lồng: <code>job/&lt;tên&gt;/job/main</code>. <strong>Đạt khi:</strong> số dòng khớp lịch sử build trên giao diện (tối đa 50).</p></div>
<p>Thời lượng từng stage thì cần Pipeline REST API (đi cùng Stage View), ví dụ <code>/job/&lt;tên&gt;/wfapi/runs</code>. Và nhớ <code>buildDiscarder</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-2-dieu-kien">bài 2.2</a>): build đã bị xoá thì không còn để đếm.</p>

<h3>Thời lượng và tỉ lệ hỏng: một con số chưa đủ</h3>
<p><strong>p50</strong> (trung vị) là mức mà một nửa số lượt không vượt quá. <strong>p95</strong> là mức mà 95% số lượt không vượt quá: nó tả cái đuôi chậm mà người ta nhớ. <code>02-so-do.mjs</code>:</p>
<pre><code class="language-javascript">// Thời lượng, thời gian chờ và tỉ lệ hỏng — tính từ jobs.json
import fs from 'node:fs';
import { classify } from './01-phan-loai.mjs';
const jobs = JSON.parse(fs.readFileSync(new URL('jobs.json', import.meta.url), 'utf8'));
// phân vị kiểu "hạng gần nhất": p95 = giá trị mà ít nhất 95% số đo không vượt quá
const percentile = (a, p) =&gt; [...a].sort((x, y) =&gt; x - y)[Math.ceil((p / 100) * a.length) - 1];
const mean = (a) =&gt; Math.round(a.reduce((s, x) =&gt; s + x, 0) / a.length);
const pct = (a, b) =&gt; ((100 * a) / b).toFixed(1) + '%';

console.log('job           lượt  TB(mọi lượt)  p50(xanh)  p95(xanh)  chờ p95');
for (const name of new Set(jobs.map((j) =&gt; j.name))) {
  const mine = jobs.filter((j) =&gt; j.name === name);
  const green = mine.filter((j) =&gt; j.status === 'success').map((j) =&gt; j.duration);
  console.log(name.padEnd(12), String(mine.length).padStart(5),
    &#96;&#36;{mean(mine.map((j) =&gt; j.duration))}s&#96;.padStart(13),
    &#96;&#36;{percentile(green, 50)}s&#96;.padStart(10), &#96;&#36;{percentile(green, 95)}s&#96;.padStart(10),
    &#96;&#36;{percentile(mine.map((j) =&gt; j.queued_duration), 95)}s&#96;.padStart(8));
}
const failed = jobs.filter((j) =&gt; j.status === 'failed');
console.log(&#96;Tỉ lệ hỏng chung : &#36;{failed.length}/&#36;{jobs.length} = &#36;{pct(failed.length, jobs.length)}&#96;);
for (const kind of ['CODE', 'HẠ TẦNG', 'CẦN XEM']) {
  const n = failed.filter((j) =&gt; classify(j)[0] === kind).length;
  console.log(&#96;  do &#36;{kind.padEnd(8)}      : &#36;{n}/&#36;{jobs.length} = &#36;{pct(n, jobs.length)}&#96;);
}</code></pre>
<div class="out">job           lượt  TB(mọi lượt)  p50(xanh)  p95(xanh)  chờ p95
lint            20           49s        50s        62s     254s
test            25          168s       191s       202s     254s
build-image     23          443s       310s       321s     255s
Tỉ lệ hỏng chung : 11/68 = 16.2%
  do CODE          : 3/68 = 4.4%
  do HẠ TẦNG       : 3/68 = 4.4%
  do CẦN XEM       : 5/68 = 7.4%</div>
<p>Đọc ba điều từ dữ liệu giả này:</p>
<ul>
<li><strong>Trung bình lệch về cả hai phía.</strong> Job <code>test</code> có trung bình 168s, <em>thấp hơn</em> p50 191s, vì lượt hỏng thường chết sớm. Job <code>build-image</code> có trung bình 443s, <em>cao hơn cả</em> p95 321s, chỉ vì một lượt treo 3600 giây.</li>
<li><strong>Đo thời lượng trên lượt xanh, đếm lượt treo riêng.</strong> Trộn lại thì không biết build chậm dần hay thỉnh thoảng bị kẹt.</li>
<li><strong>Chờ và chạy là hai số khác nhau.</strong> p95 thời gian chờ khoảng 254s đến từ một đợt dồn ở ba commit: đó là chuyện sức chứa (bài 10.2), sửa script không giúp.</li>
</ul>
<p>Tỉ lệ hỏng chung 16,2% nghe đáng sợ. Tách ra thì phần chắc chắn do code là 4,4%, mà CI bắt được lỗi code chính là <em>việc của nó</em>. Một pipeline không bao giờ đỏ chưa chắc là pipeline tốt: có thể nó chẳng kiểm gì.</p>
<p>GitLab có sẵn trang <strong>CI/CD analytics</strong> (phân tích CI/CD) cho mọi gói, gồm số lượt chạy, thời lượng trung vị, tỉ lệ xanh và đỏ. Số đo hiệu năng theo từng job thì thuộc gói trả phí (theo tài liệu đọc lúc soạn). Trang này không biết quy tắc "hạ tầng hay code" của đội bạn.</p>

<h3>Test chập chờn: nhìn qua nhiều lượt, và đừng để chạy lại xoá dấu</h3>
<p>Test chập chờn (flaky test) giống công tắc đèn lỏng: bật mười lần, hai lần không sáng, thợ tới thì lại sáng. Trên lịch sử pipeline, dấu hiệu của nó là <strong>cùng commit mà đổi kết quả</strong>. <code>03-chap-chon.mjs</code>:</p>
<pre><code class="language-javascript">// Tìm job đổi kết quả trên CÙNG commit, và xem việc chạy lại giấu đi bao nhiêu lần đỏ
import fs from 'node:fs';
const jobs = JSON.parse(fs.readFileSync(new URL('jobs.json', import.meta.url), 'utf8'));
const groups = Map.groupBy(jobs, (j) =&gt; &#96;&#36;{j.name}@&#36;{j.pipeline_sha}&#96;);
const totals = {};
for (const runs of groups.values()) {
  const t = (totals[runs[0].name] ??= { commits: 0, flipped: 0, firstRed: 0, lastRed: 0, signs: {} });
  const ordered = [...runs].sort((a, b) =&gt; a.id - b.id);
  t.commits++;
  if (ordered[0].status === 'failed') t.firstRed++;
  if (ordered.at(-1).status === 'failed') t.lastRed++;
  if (new Set(runs.map((j) =&gt; j.status)).size &gt; 1) {
    t.flipped++;
    for (const j of runs.filter((r) =&gt; r.log_tail)) {
      // log thật dài nhiều dòng: lấy dòng đầu tiên trông như lỗi
      const lines = j.log_tail.split('&#92;n');
      const sign = lines.find((l) =&gt; /error|timeout|exit code|no space/i.test(l)) ?? lines.at(-1);
      t.signs[sign] = (t.signs[sign] ?? 0) + 1;
    }
  }
}
for (const [name, t] of Object.entries(totals)) {
  console.log(&#96;&#36;{name}: đỏ ở lượt đầu &#36;{t.firstRed}/&#36;{t.commits} commit · đỏ sau lượt cuối &#36;{t.lastRed}/&#36;{t.commits} · đổi kết quả trên cùng commit &#36;{t.flipped}/&#36;{t.commits}&#96;);
  for (const [line, n] of Object.entries(t.signs).sort((a, b) =&gt; b[1] - a[1])) console.log(&#96;    &#36;{n}×  &#36;{line}&#96;);
}</code></pre>
<div class="out">lint: đỏ ở lượt đầu 1/20 commit · đỏ sau lượt cuối 1/20 · đổi kết quả trên cùng commit 0/20
test: đỏ ở lượt đầu 7/20 commit · đỏ sau lượt cuối 2/20 · đổi kết quả trên cùng commit 5/20
    3×  Error: Timeout waiting for sensor reading
    1×  npm error code ETIMEDOUT registry.npmjs.org
    1×  Command terminated with exit code 137
build-image: đỏ ở lượt đầu 3/20 commit · đỏ sau lượt cuối 0/20 · đổi kết quả trên cùng commit 3/20
    1×  Cannot connect to the Docker daemon
    1×  write /app/layer: no space left on device
    1×  (log dừng giữa chừng)</div>
<p>Job <code>test</code> đỏ ở lượt đầu 7 trên 20 commit, nhưng sau khi người ta bấm chạy lại chỉ còn đỏ 2. Nếu bảng theo dõi chỉ lấy trạng thái cuối, <strong>năm lần phiền biến mất</strong>. Thứ nổi lên là dòng "chờ cảm biến" xuất hiện 3 lần: đó là ứng viên test chập chờn đáng mở issue đầu tiên.</p>
<p>Nhưng "đổi kết quả" chưa chứng minh test chập chờn. Ba lượt đổi kết quả của <code>build-image</code> không liên quan tới test nào: không nối được Docker, đĩa đầy, và một lượt kẹt chưa rõ vì sao. Và chiều ngược lại cũng đúng: một test chập chờn mà chưa ai chạy lại thì cách đếm này không thấy.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Phát hiện</span><span class="lz-t">đổi kết quả trên cùng commit</span><span class="lz-d">Đếm theo tuần, giữ cả lượt đã chạy lại.</span></div>
<div class="lz-step"><span class="lz-k">Cách ly</span><span class="lz-t">tách khỏi cửa chặn merge</span><span class="lz-d">Vẫn chạy và ghi kết quả; có issue, có người nhận, có hạn.</span></div>
<div class="lz-step"><span class="lz-k">Sửa</span><span class="lz-t">tìm nguyên nhân</span><span class="lz-d">Chờ theo giờ, dữ liệu dùng chung, phụ thuộc thứ tự.</span></div>
<div class="lz-step"><span class="lz-k">Đưa về</span><span class="lz-t">đo lại rồi mới bật</span><span class="lz-d">Chạy nhiều lần không đỏ, theo dõi thêm vài tuần.</span></div>
</div>
<h4>Cách ly trên GitLab và Jenkins</h4>
<p>Cách đơn giản: chuyển test chập chờn từ <code>test/</code> sang <code>quarantine/</code>, rồi chạy hai nhóm ở hai chỗ riêng. Nhóm chính vẫn chặn merge. Nhóm cách ly vẫn chạy, vẫn ghi báo cáo, nhưng đỏ cũng không chặn.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">test/</span><span class="lz-t">đỏ thì chặn</span><span class="lz-d">Pipeline hỏng, merge request chờ sửa (khi project bắt buộc pipeline xanh).</span></div>
<div class="lz-step"><span class="lz-k">quarantine/</span><span class="lz-t">đỏ chỉ cảnh báo</span><span class="lz-d">Kết quả được ghi lại để biết test đã hết chập chờn chưa.</span></div>
</div>
<p>GitLab dùng job riêng với <code>allow_failure: true</code>:</p>
<pre><code class="language-yaml"># .gitlab-ci.yml — test đang cách ly nằm riêng trong thư mục quarantine/
test:
  script:
    - node --test --test-reporter=junit --test-reporter-destination=junit.xml "test/*.test.js"
  artifacts:
    when: always
    reports:
      junit: junit.xml

test-quarantine:
  allow_failure: true   # đỏ thì hiện cảnh báo, không làm pipeline hỏng
  script:
    - node --test --test-reporter=junit --test-reporter-destination=junit-quarantine.xml "quarantine/*.test.js"
  artifacts:
    when: always
    reports:
      junit: junit-quarantine.xml</code></pre>
<p>Jenkins làm bằng stage riêng bọc <code>catchError</code> (muốn tách hẳn thành job riêng cũng được). Ví dụ này là declarative. Stage cách ly đứng <em>trước</em>: nó không bao giờ làm build hỏng, còn nếu đứng sau thì mỗi lần stage <code>test</code> đỏ, nó bị bỏ qua và mất kết quả.</p>
<pre><code class="language-text">// Jenkinsfile declarative: test đang cách ly nằm riêng trong thư mục quarantine/
pipeline {
  agent { label 'linux' }
  stages {
    stage('test-quarantine') {
      steps {
        // stage hiện UNSTABLE, build vẫn SUCCESS
        catchError(buildResult: 'SUCCESS', stageResult: 'UNSTABLE') {
          sh 'node --test --test-reporter=junit --test-reporter-destination=junit-quarantine.xml "quarantine/*.test.js"'
        }
      }
      // không có skipMarkingBuildUnstable thì junit vẫn kéo build xuống UNSTABLE
      post { always { junit testResults: 'junit-quarantine.xml', skipMarkingBuildUnstable: true } }
    }
    stage('test') {
      steps {
        sh 'node --test --test-reporter=junit --test-reporter-destination=junit.xml "test/*.test.js"'
      }
      post { always { junit 'junit.xml' } }
    }
  }
}</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài trên GitLab hay Jenkins — trên máy bạn, cần thấy:</strong> cố ý cho một test trong <code>quarantine/</code> hỏng. GitLab: job <code>test-quarantine</code> có dấu cảnh báo, pipeline vẫn qua. Jenkins: stage <code>test-quarantine</code> là UNSTABLE, build vẫn SUCCESS. Cả hai thư mục phải có ít nhất một tệp test, và ảnh của job hoặc agent phải có Node 22 trở lên. <strong>Đạt khi:</strong> đúng như trên, và cho một test trong <code>test/</code> hỏng thì build đỏ.</p></div>
<p>Cách đếm theo job và dòng log ở trên không chỉ ra được test nào. Muốn biết đúng test nào chập chờn, hãy so kết quả <em>từng test case</em> trong báo cáo JUnit giữa các lượt cùng commit: test lúc qua lúc hỏng chính là nó.</p>
<p>Muốn tự chạy lại thì chỉ chạy lại lỗi hạ tầng. GitLab làm bằng <code>retry:when</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-5-services-lich">bài 7.5</a>). Bước <code>retry</code> của Jenkins cũng nhận <code>conditions</code> (điều kiện): <code>agent()</code> là lỗi có vẻ do máy agent (mất kết nối, máy bị gỡ), <code>nonresumable()</code> là controller khởi động lại giữa một bước không nối tiếp được.</p>
<p>Chú ý, khối dưới đây là cú pháp <strong>scripted</strong> (bắt đầu thẳng bằng lệnh, không có <code>pipeline {}</code>), khác Jenkinsfile declarative của lab. Hãy dán nó <em>thay toàn bộ tệp</em> trong một job thử, không lồng vào khối <code>pipeline {}</code>. Bản declarative cần cấu hình retry theo cách khác (ví dụ trong <code>options</code> của stage); đừng chép nguyên khối này sang.</p>
<pre><code class="language-text">// Scripted Pipeline: chỉ chạy lại khi lỗi thuộc về hạ tầng
retry(count: 2, conditions: [agent(), nonresumable()]) {
  node('linux') {
    checkout scm
    sh './ci/test.sh'
  }
}</code></pre>
<p>Khối <code>retry</code> nằm <em>ngoài</em> <code>node</code> để lượt sau xin được agent mới. Không ghi <code>conditions</code> thì lỗi nào cũng chạy lại (trừ khi người dùng huỷ), kể cả bug thật.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Jenkins và Groovy) — trên máy bạn, cần thấy:</strong> dán vào một job Pipeline đọc từ Git. Khi test hỏng bình thường, build đỏ ngay, không chạy lại. Khi bạn <code>docker compose stop agent</code> giữa lúc test đang chạy, Jenkins có thể mất một lúc mới coi là mất agent, rồi mới xin lại (cần có agent online để chạy tiếp). <strong>Đạt khi:</strong> log của test hỏng chỉ có một lượt chạy. Nếu bản Jenkins của bạn không nhận cú pháp, đối chiếu Pipeline Syntax (Snippet Generator).</p></div>

<h3>Số đo Prometheus của Jenkins và GitLab, ở mức khái niệm</h3>
<p><strong>Prometheus</strong> là hệ thu thập số đo theo thời gian. Nó làm như người ghi chỉ số điện: định kỳ <em>đi tới</em> từng nhà đọc đồng hồ (mô hình kéo, pull). Jenkins và runner chỉ cần treo sẵn cái đồng hồ: một trang chữ qua HTTP.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Nguồn số đo</div><div class="lz-nsub">Jenkins (plugin Prometheus metrics): /prometheus/ · GitLab Runner: /metrics khi đặt listen_address, cổng mặc định 9252.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Prometheus kéo và lưu</div><div class="lz-nsub">Mỗi scrape_interval (chu kỳ thu thập) đọc một lần, gắn mốc giờ.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Luật cảnh báo</div><div class="lz-nsub">Biểu thức đúng đủ lâu thì báo.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Biểu đồ</div><div class="lz-nsub">Grafana hoặc công cụ tương tự vẽ xu hướng.</div></div></div>
</div>
<p>GitLab tự host còn có Prometheus đi kèm để theo dõi chính máy chủ GitLab. Với GitLab.com, bạn không giữ máy chủ nên chỉ đo được runner của mình và dữ liệu qua API.</p>
<table>
<thead><tr><th>Tên số đo</th><th>Của ai</th><th>Trả lời câu hỏi</th></tr></thead>
<tbody>
<tr><td><code>default_jenkins_executors_queue_length</code></td><td>Jenkins</td><td>Bao nhiêu việc chạy được mà đang chờ executor?</td></tr>
<tr><td><code>default_jenkins_executors_busy</code></td><td>Jenkins</td><td>Bao nhiêu executor đang bận?</td></tr>
<tr><td><code>default_jenkins_builds_failed_build_count</code></td><td>Jenkins</td><td>Đã có bao nhiêu build hỏng?</td></tr>
<tr><td><code>default_jenkins_builds_duration_milliseconds_summary</code></td><td>Jenkins</td><td>Build mất bao lâu?</td></tr>
<tr><td><code>gitlab_runner_jobs</code></td><td>Runner</td><td>Đang chạy bao nhiêu job?</td></tr>
<tr><td><code>gitlab_runner_job_duration_seconds</code></td><td>Runner</td><td>Phân bố thời gian chạy job</td></tr>
<tr><td><code>gitlab_runner_errors_total</code></td><td>Runner</td><td>Runner ghi bao nhiêu cảnh báo và lỗi?</td></tr>
</tbody>
</table>
<p>Tiền tố <code>default_jenkins</code> đổi được trong cấu hình. Tên có thể khác theo phiên bản: luôn mở trang số đo thật của bạn mà xem.</p>
<p>Hai loại số đo cần phân biệt. <strong>Gauge</strong> (đồng hồ kim) lên xuống được, như số việc đang chờ. <strong>Counter</strong> (đồng hồ công-tơ-mét) chỉ cộng dồn, nên muốn biết "dạo này" phải lấy chênh lệch giữa hai lần đọc. <code>04-prom.mjs</code> dựng một trang số đo giả rồi đọc hai lần:</p>
<pre><code class="language-javascript">// Server GIẢ đóng vai trang số đo của Jenkins; rồi "thu thập" hai lần như Prometheus vẫn làm
import http from 'node:http';
console.log('MÔ PHỎNG (không phải Jenkins/Prometheus thật) — định dạng chữ theo prometheus.io/docs/instrumenting/exposition_formats');
const SNAPSHOTS = [ // hai thời điểm cách nhau 5 phút (giả định)
  { total: 140, failed: 12, queue: 0, busy: 2 },
  { total: 152, failed: 17, queue: 6, busy: 4 },
];
let hits = 0;
// ba nhãn mặc định của plugin: jenkins_job (đổi được trong cấu hình), repo, buildable
const L = '{jenkins_job="labflow",repo="NA",buildable="true"}';
const page = (s) =&gt; &#96;# TYPE default_jenkins_builds_total_build_count counter
default_jenkins_builds_total_build_count&#36;{L} &#36;{s.total}
# TYPE default_jenkins_builds_failed_build_count counter
default_jenkins_builds_failed_build_count&#36;{L} &#36;{s.failed}
# TYPE default_jenkins_executors_busy gauge
default_jenkins_executors_busy &#36;{s.busy}
# TYPE default_jenkins_executors_queue_length gauge
default_jenkins_executors_queue_length &#36;{s.queue}
&#96;;
const server = http.createServer((req, res) =&gt; {
  if (req.url !== '/prometheus/') { res.writeHead(404).end(); return; }
  res.writeHead(200, { 'content-type': 'text/plain; version=0.0.4' }).end(page(SNAPSHOTS[Math.min(hits++, 1)]));
});
const timer = setTimeout(() =&gt; process.exit(1), 10_000);
const parse = (text) =&gt; Object.fromEntries(text.split('&#92;n').filter((l) =&gt; l &amp;&amp; !l.startsWith('#'))
  .map((l) =&gt; [l.slice(0, l.lastIndexOf(' ')), Number(l.slice(l.lastIndexOf(' ') + 1))]));
try {
  await new Promise((ok) =&gt; server.listen(20400, '127.0.0.1', ok));
  const scrape = async () =&gt; parse(await (await fetch('http://127.0.0.1:20400/prometheus/')).text());
  const before = await scrape();
  const after = await scrape();
  for (const [series, v] of Object.entries(after)) console.log(&#96;&#36;{series}  &#36;{before[series]} -&gt; &#36;{v}&#96;);
  const T = &#96;default_jenkins_builds_total_build_count&#36;{L}&#96;;
  const F = &#96;default_jenkins_builds_failed_build_count&#36;{L}&#96;;
  console.log(&#96;Từ đầu tới giờ  : &#36;{after[F]}/&#36;{after[T]} build hỏng = &#36;{((100 * after[F]) / after[T]).toFixed(0)}%&#96;);
  console.log(&#96;Trong 5 phút này: &#36;{after[F] - before[F]}/&#36;{after[T] - before[T]} build hỏng = &#36;{((100 * (after[F] - before[F])) / (after[T] - before[T])).toFixed(0)}%&#96;);
} finally {
  clearTimeout(timer);
  server.close();
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Jenkins/Prometheus thật) — định dạng chữ theo prometheus.io/docs/instrumenting/exposition_formats
default_jenkins_builds_total_build_count{jenkins_job="labflow",repo="NA",buildable="true"}  140 -&gt; 152
default_jenkins_builds_failed_build_count{jenkins_job="labflow",repo="NA",buildable="true"}  12 -&gt; 17
default_jenkins_executors_busy  2 -&gt; 4
default_jenkins_executors_queue_length  0 -&gt; 6
Từ đầu tới giờ  : 17/152 build hỏng = 11%
Trong 5 phút này: 5/12 build hỏng = 42%</div>
<p>Phần trong ngoặc nhọn là <strong>nhãn</strong> (label: cặp tên và giá trị để phân biệt các dãy số cùng tên). Theo mã nguồn plugin, số đo theo job mặc định mang <code>jenkins_job</code> (tên đầy đủ của job, đổi được tên nhãn trong cấu hình), <code>repo</code> và <code>buildable</code> (job có đang cho build không). Job không nằm trong thư mục như <code>labflow</code> có <code>repo="NA"</code>. Trên trang thật, tên counter có thể mang thêm hậu tố <code>_total</code> (bài chưa kiểm được), nên hãy tìm để lấy đúng tên trước khi viết truy vấn:</p>
<pre><code class="language-bash">curl -sS http://127.0.0.1:8080/prometheus/ | grep failed_build_count</code></pre>
<p>Cộng dồn nói 11% build hỏng. Năm phút vừa rồi là 42%, và hàng đợi nhảy từ 0 lên 6. Chỉ nhìn số cộng dồn thì sự cố đang diễn ra bị lịch sử đẹp che mất. Trong Prometheus thật, hàm <code>increase()</code> và <code>rate()</code> làm phép trừ này và xử lý cả lúc counter về 0 do khởi động lại; mô phỏng không làm phần đó.</p>
<p>Cấu hình thu thập và ba luật cảnh báo tối thiểu:</p>
<pre><code class="language-yaml">global:
  scrape_interval: 60s

rule_files:
  - canh-bao-ci.yml

scrape_configs:
  - job_name: jenkins
    metrics_path: /prometheus/
    static_configs:
      - targets: ['jenkins:8080']

  - job_name: gitlab-runner
    metrics_path: /metrics
    static_configs:
      - targets: ['runner:9252']</code></pre>
<pre><code class="language-yaml">groups:
  - name: ci
    rules:
      - alert: CIMatSoDo
        expr: up{job=~"jenkins|gitlab-runner"} == 0
        for: 5m
        annotations:
          summary: "Khong lay duoc so do tu {{ $labels.instance }}"
      - alert: JenkinsHangDoiKeoDai
        expr: default_jenkins_executors_queue_length &gt; 0
        for: 15m
        annotations:
          summary: "Co viec cho executor lien tuc 15 phut"
      - alert: RunnerBaoLoi
        expr: increase(gitlab_runner_errors_total{level="error"}[15m]) &gt; 0
        annotations:
          summary: "GitLab Runner ghi loi trong 15 phut qua"</code></pre>
<p><code>up</code> là số đo Prometheus tự tạo: 1 nếu lần kéo gần nhất thành công, 0 nếu không. <code>08-soi.mjs</code> đọc lại hai tệp YAML và chạy ShellCheck (công cụ soi lỗi script) cho ba script của bài:</p>
<pre><code class="language-javascript">// Đọc lại hai tệp YAML và chạy shellcheck thật cho ba script của bài
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';
const load = (f) =&gt; yaml.load(fs.readFileSync(new URL(f, import.meta.url), 'utf8'));
const prom = load('prometheus.yml');
console.log('prometheus.yml  khoá:', Object.keys(prom).join(', '));
for (const s of prom.scrape_configs) console.log(&#96;  &#36;{s.job_name}: &#36;{s.static_configs[0].targets[0]}&#36;{s.metrics_path}&#96;);
const rules = load('canh-bao-ci.yml');
console.log('canh-bao-ci.yml khoá:', Object.keys(rules).join(', '));
for (const l of rules.groups[0].rules) console.log(&#96;  &#36;{l.alert} (for: &#36;{l.for ?? '0'})&#96;);
for (const f of ['lay-job.sh', 'lay-build.sh', 'ghi-deploy.sh']) {
  execFileSync('shellcheck', [new URL(f, import.meta.url).pathname]);
  console.log(&#96;shellcheck &#36;{f}: không có cảnh báo&#96;);
}</code></pre>
<div class="out">prometheus.yml  khoá: global, rule_files, scrape_configs
  jenkins: jenkins:8080/prometheus/
  gitlab-runner: runner:9252/metrics
canh-bao-ci.yml khoá: groups
  CIMatSoDo (for: 5m)
  JenkinsHangDoiKeoDai (for: 15m)
  RunnerBaoLoi (for: 0)
shellcheck lay-job.sh: không có cảnh báo
shellcheck lay-build.sh: không có cảnh báo
shellcheck ghi-deploy.sh: không có cảnh báo</div>
<p>Soi này chỉ chứng minh YAML đọc được, <em>không</em> chứng minh Prometheus chấp nhận cấu hình. Dựng Prometheus thật và công cụ <code>promtool</code> thuộc khoá <a href="/courses/observability-monitoring">Observability</a>.</p>
<p>Muốn thấy hai trang số đo trên lab của bạn (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">dựng ở bài 0.1</a>): cài plugin <em>Prometheus metrics</em> trong Manage Jenkins → Plugins. Với runner, thêm dòng <code>listen_address = ":9252"</code> vào <em>đầu</em> <code>config.toml</code> (trước <code>[[runners]]</code>).</p>
<pre><code class="language-bash">cd jgc-lab/lab
curl -sS http://127.0.0.1:8080/prometheus/ | grep '^default_jenkins_executors'
docker compose exec runner vi /etc/gitlab-runner/config.toml
docker compose restart runner
docker compose exec runner wget -qO- http://127.0.0.1:9252/metrics | grep '^gitlab_runner' | head</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Jenkins, GitLab Runner và không chạy Docker) — trên máy bạn, cần thấy:</strong> các dòng bắt đầu bằng <code>default_jenkins_executors_</code>; nhớ dấu <code>/</code> cuối đường dẫn, thiếu nó thì bị chuyển hướng. Nếu bị 403, ô "Enable authentication for prometheus end-point" đang bật: khi đó cần tài khoản có quyền Metrics.VIEW. Số đo của plugin được tính lại theo chu kỳ (mặc định 120 giây), nên đừng sốt ruột. <strong>Đạt khi:</strong> cả hai lệnh in ra số đo.</p></div>
<div class="callout danger"><p><strong>Góc kẻ xấu: trang số đo là bản đồ miễn phí.</strong> Nó có thể lộ tên job, tên dự án khách hàng, số máy và phiên bản. Tài liệu GitLab Runner cảnh báo máy chủ số đo <em>không có xác thực</em> và không được mở ra công khai. Phòng: chỉ nghe trong mạng nội bộ, chặn bằng tường lửa, bật xác thực cho <code>/prometheus/</code> của Jenkins, và không bao giờ publish cổng 9252 ra internet. Lab trên không thêm <code>ports</code> cho 9252 là vì vậy.</p></div>
<p><strong>Im lặng không phải là xanh.</strong> Trong sự cố GitLab.com ngày 31/01/2017, postmortem (bản phân tích sau sự cố) cho biết nhiều cơ chế sao lưu đã không chạy được như mọi người tưởng. Bài học cho CI: job chạy theo lịch (sao lưu, dọn đĩa) phải có người biết khi nó <em>không</em> chạy, chứ không chỉ khi nó đỏ. Luật <code>CIMatSoDo</code> ở trên là phiên bản nhỏ của ý đó: mất số đo cũng là một cảnh báo.</p>

<h3>Bốn chỉ số DORA (và chỉ số thứ năm)</h3>
<p><strong>DORA</strong> (DevOps Research and Assessment) là chương trình nghiên cứu về cách các đội giao phần mềm. Liên tưởng một quán giao cơm: giao mấy chuyến, từ lúc đặt tới lúc nhận bao lâu, bao nhiêu chuyến giao sai, sai thì sửa mất bao lâu. Nhanh mà sai liên tục thì không phải giỏi.</p>
<p>Bạn sẽ nghe tên "bốn chỉ số" (four keys), và phỏng vấn hay hỏi đúng bốn cái đó. Theo trang dora.dev đọc ngày 09/12/2026, bộ hiện tại có <strong>năm</strong>: tỉ lệ deploy làm lại được thêm năm 2024; còn MTTR (thời gian khôi phục trung bình) đã đổi thành <em>thời gian phục hồi khi deploy hỏng</em> năm 2023.</p>
<table>
<thead><tr><th>Chỉ số (tên hiện tại)</th><th>Hỏi gì</th><th>Nhóm</th></tr></thead>
<tbody>
<tr><td>Deployment frequency (tần suất deploy)</td><td>Bao lâu đưa lên production một lần?</td><td>thông lượng</td></tr>
<tr><td>Change lead time (thời gian dẫn của thay đổi)</td><td>Từ commit tới khi chạy trên production mất bao lâu?</td><td>thông lượng</td></tr>
<tr><td>Failed deployment recovery time (thời gian phục hồi)</td><td>Deploy hỏng, cần can thiệp ngay: bao lâu thì ổn?</td><td>thông lượng</td></tr>
<tr><td>Change fail rate (tỉ lệ thay đổi gây hỏng)</td><td>Bao nhiêu phần deploy phải can thiệp ngay?</td><td>bất ổn</td></tr>
<tr><td>Deployment rework rate (tỉ lệ deploy làm lại) — thứ năm</td><td>Bao nhiêu phần deploy là đột xuất vì sự cố production?</td><td>bất ổn</td></tr>
</tbody>
</table>
<p>Chú ý: DORA đo <em>deploy lên production</em>, không đo build. Pipeline đỏ trên nhánh tính năng không làm tăng change fail rate.</p>

<h4>Chạy thử từng bước 2: một cuốn sổ deploy cho người deploy bằng script</h4>
<p>Không có nền nào tự biết lần deploy nào "phải can thiệp". Bạn phải ghi. <code>ghi-deploy.sh</code> (cần <code>git</code> và <code>jq</code>) thêm một dòng JSON sau mỗi lần deploy:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Ghi MỘT dòng vào sổ deploy. Dùng: ghi-deploy.sh ok|hong &lt;sổ.jsonl&gt;   (đứng trong repo)
set -euo pipefail
result=&#36;{1:?ok hoặc hong}
logfile=&#36;{2:?đường dẫn sổ deploy}
case "$result" in
  ok) intervention=false ;;
  hong) intervention=true ;;
  *) echo "kết quả phải là ok hoặc hong" &gt;&amp;2; exit 2 ;;
esac
sha=$(git rev-parse HEAD)
prev=""
if [ -s "$logfile" ]; then prev=$(tail -n 1 "$logfile" | jq -r .sha); fi
# các commit MỚI so với lần deploy trước (lần đầu: chỉ commit hiện tại)
if [ -n "$prev" ]; then
  commits=$(git log --format=%cI "$prev..$sha" | jq -R . | jq -cs .)
else
  commits=$(git log -1 --format=%cI "$sha" | jq -R . | jq -cs .)
fi
jq -cn --arg sha "$sha" --argjson commits "$commits" &#92;
  --arg at "&#36;{DEPLOY_AT:-$(date -u +%Y-%m-%dT%H:%M:%SZ)}" &#92;
  --argjson intervention "$intervention" --argjson unplanned "&#36;{UNPLANNED:-false}" &#92;
  '{sha: $sha[0:7], commits: $commits, finished_at: $at,
    intervention: $intervention, recovered_at: null, unplanned: $unplanned}' &gt;&gt; "$logfile"
tail -n 1 "$logfile"</code></pre>
<p>Script chỉ tự biết commit và giờ deploy. Hai thông tin còn lại do <strong>bạn</strong> cung cấp:</p>
<table>
<thead><tr><th>Tình huống</th><th>Bạn làm gì</th><th>Dùng cho chỉ số</th></tr></thead>
<tbody>
<tr><td>Deploy thường theo kế hoạch</td><td>Không làm gì thêm: <code>unplanned</code> là <code>false</code></td><td>—</td></tr>
<tr><td>Deploy đột xuất để sửa sự cố production</td><td>Đặt biến <code>UNPLANNED=true</code> trước lệnh</td><td>tỉ lệ làm lại</td></tr>
<tr><td>Lần deploy hỏng đã phục hồi, bạn biết giờ</td><td>Sửa tay <code>recovered_at</code> trên dòng hỏng</td><td>thời gian phục hồi</td></tr>
</tbody>
</table>
<p>Deploy sửa sự cố (quên <code>UNPLANNED=true</code> ở mọi lần thì tỉ lệ làm lại luôn là 0%):</p>
<pre><code class="language-bash">UNPLANNED=true ./ghi-deploy.sh ok ../so.jsonl</code></pre>
<p>Ghi giờ phục hồi: mở sổ, tìm dòng có <code>"intervention":true</code>, thay <code>"recovered_at":null</code> bằng giờ theo chuẩn ISO 8601 (ngày, chữ T, giờ, múi giờ). Mỗi bản ghi vẫn phải nằm trên một dòng. Ví dụ API ổn lại lúc 11:07:</p>
<pre><code class="language-json">"recovered_at": "2026-11-06T11:07:00+07:00"</code></pre>
<p>Để <code>null</code> thì <code>07-dora.mjs</code> lấy giờ của lần deploy tốt kế tiếp làm giờ phục hồi.</p>
<p><code>06-thu-so-deploy.sh</code> chạy nó trong một repo Git tạm: deploy tốt, thêm hai commit, rồi một lần deploy hỏng.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Chạy ghi-deploy.sh THẬT trong một repo git tạm (giờ commit đặt cố định để dễ đọc)
set -euo pipefail
here=$(cd "$(dirname "$0")" &amp;&amp; pwd)
work="$here/so-deploy-tmp"   # thư mục nháp, tự xoá khi xong
rm -rf "$work"
mkdir -p "$work"
trap 'rm -rf "$work"' EXIT
cp "$here/ghi-deploy.sh" "$work/"
cd "$work"
export GIT_CONFIG_GLOBAL=/dev/null GIT_AUTHOR_NAME=lab GIT_AUTHOR_EMAIL=lab@example.invalid
export GIT_COMMITTER_NAME=lab GIT_COMMITTER_EMAIL=lab@example.invalid
git init -q repo
cd repo
commit_at() { GIT_AUTHOR_DATE="$1" GIT_COMMITTER_DATE="$1" git commit -q --allow-empty -m "$2"; }
commit_at 2026-11-02T09:00:00+07:00 "dat phong"
DEPLOY_AT=2026-11-02T17:00:00+07:00 ../ghi-deploy.sh ok ../so.jsonl
commit_at 2026-11-03T10:00:00+07:00 "muon thiet bi"
commit_at 2026-11-05T15:00:00+07:00 "sua loi trung lich"
DEPLOY_AT=2026-11-06T11:00:00+07:00 ../ghi-deploy.sh hong ../so.jsonl</code></pre>
<div class="out">{"sha":"5431776","commits":["2026-11-02T09:00:00+07:00"],"finished_at":"2026-11-02T17:00:00+07:00","intervention":false,"recovered_at":null,"unplanned":false}
{"sha":"e2f7bbf","commits":["2026-11-05T15:00:00+07:00","2026-11-03T10:00:00+07:00"],"finished_at":"2026-11-06T11:00:00+07:00","intervention":true,"recovered_at":null,"unplanned":false}</div>
<p>Hai script <code>.sh</code> cần quyền chạy (<code>chmod +x *.sh</code>); trên Windows hãy dùng WSL hoặc Git Bash. Mã SHA phụ thuộc tên và giờ đã đặt cố định trong script. Lần hai mang theo hai commit mới, nên thời gian dẫn được tính cho từng commit. Sổ giả đầy đủ hơn, lưu thành <code>deploys.jsonl</code>:</p>
<pre><code class="language-text">{"sha":"d01","commits":["2026-11-02T09:00:00+07:00"],"finished_at":"2026-11-02T17:00:00+07:00","intervention":false,"recovered_at":null,"unplanned":false}
{"sha":"d02","commits":["2026-11-03T10:00:00+07:00","2026-11-05T15:00:00+07:00"],"finished_at":"2026-11-06T11:00:00+07:00","intervention":true,"recovered_at":null,"unplanned":false}
{"sha":"d03","commits":["2026-11-06T11:20:00+07:00"],"finished_at":"2026-11-06T12:00:00+07:00","intervention":false,"recovered_at":null,"unplanned":true}
{"sha":"d04","commits":["2026-11-09T09:00:00+07:00"],"finished_at":"2026-11-10T09:00:00+07:00","intervention":false,"recovered_at":null,"unplanned":false}
{"sha":"d05","commits":["2026-11-02T14:00:00+07:00"],"finished_at":"2026-11-13T14:00:00+07:00","intervention":false,"recovered_at":null,"unplanned":false}
{"sha":"d06","commits":["2026-11-17T08:00:00+07:00"],"finished_at":"2026-11-17T20:00:00+07:00","intervention":true,"recovered_at":"2026-11-17T20:30:00+07:00","unplanned":false}
{"sha":"d07","commits":["2026-11-19T09:00:00+07:00"],"finished_at":"2026-11-20T09:00:00+07:00","intervention":false,"recovered_at":null,"unplanned":false}
{"sha":"d08","commits":["2026-11-25T10:00:00+07:00"],"finished_at":"2026-11-26T16:00:00+07:00","intervention":false,"recovered_at":null,"unplanned":false}</code></pre>
<p><code>07-dora.mjs</code> tính cả năm chỉ số trong cửa sổ 28 ngày:</p>
<pre><code class="language-javascript">// Tính chỉ số DORA từ sổ deploy. Dùng: node 07-dora.mjs [sổ.jsonl] [--empty-deploys=N]
import fs from 'node:fs';
const file = process.argv.slice(2).find((a) =&gt; !a.startsWith('--')) ?? new URL('deploys.jsonl', import.meta.url);
const deploys = fs.readFileSync(file, 'utf8').trim().split('&#92;n').map(JSON.parse);
const WINDOW_DAYS = 28; // cửa sổ đo (giả định: 4 tuần)
const empty = Number(process.argv.find((a) =&gt; a.startsWith('--empty-deploys='))?.split('=')[1] ?? 0);
const hours = (a, b) =&gt; (Date.parse(b) - Date.parse(a)) / 3_600_000;
const median = (a) =&gt; { const s = [...a].sort((x, y) =&gt; x - y), m = s.length &gt;&gt; 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const fmt = (x) =&gt; x.toFixed(1);

const leadTimes = deploys.flatMap((d) =&gt; d.commits.map((c) =&gt; hours(c, d.finished_at)));
const recoveries = deploys.flatMap((d, i) =&gt; {
  if (!d.intervention) return [];
  // không ghi giờ phục hồi thì lấy lần deploy tốt kế tiếp
  const at = d.recovered_at ?? deploys.slice(i + 1).find((x) =&gt; !x.intervention)?.finished_at;
  return at ? [hours(d.finished_at, at)] : [];
});
const total = deploys.length + empty; // "deploy rỗng": không mang thay đổi gì, chỉ để làm đẹp số
const broken = deploys.filter((d) =&gt; d.intervention).length;
const rework = deploys.filter((d) =&gt; d.unplanned).length;

console.log(&#96;Sổ: &#36;{deploys.length} lần deploy trong &#36;{WINDOW_DAYS} ngày&#36;{empty ? &#96; + &#36;{empty} lần deploy rỗng&#96; : ''}&#96;);
console.log(&#96;1. Tần suất deploy        : &#36;{fmt((total * 7) / WINDOW_DAYS)} lần/tuần&#96;);
console.log(&#96;2. Thời gian dẫn thay đổi : trung vị &#36;{fmt(median(leadTimes))} giờ (trung bình &#36;{fmt(leadTimes.reduce((s, x) =&gt; s + x, 0) / leadTimes.length)} giờ, &#36;{leadTimes.length} commit)&#96;);
console.log(&#96;3. Tỉ lệ thay đổi gây hỏng: &#36;{broken}/&#36;{total} = &#36;{fmt((100 * broken) / total)}%&#96;);
console.log(&#96;4. Thời gian phục hồi     : &#36;{recoveries.length ? &#96;trung vị &#36;{fmt(median(recoveries))} giờ (&#36;{recoveries.length} sự cố)&#96; : 'chưa có sự cố nào đã phục hồi'}&#96;);
console.log(&#96;5. Tỉ lệ deploy làm lại   : &#36;{rework}/&#36;{total} = &#36;{fmt((100 * rework) / total)}%&#96;);</code></pre>
<div class="out">Sổ: 8 lần deploy trong 28 ngày
1. Tần suất deploy        : 2.0 lần/tuần
2. Thời gian dẫn thay đổi : trung vị 24.0 giờ (trung bình 50.6 giờ, 9 commit)
3. Tỉ lệ thay đổi gây hỏng: 2/8 = 25.0%
4. Thời gian phục hồi     : trung vị 0.8 giờ (2 sự cố)
5. Tỉ lệ deploy làm lại   : 1/8 = 12.5%</div>
<p>Đọc: trung vị thời gian dẫn là 24 giờ nhưng trung bình 50,6 giờ, vì commit của <code>d05</code> nằm chờ 11 ngày. Tỉ lệ hỏng 25% đến từ 2 lần trên 8: mẫu nhỏ thế này thì thêm một lần hỏng là số nhảy mạnh, đừng kết luận từ một tháng. Script chọn các quy ước sau, và đội bạn phải ghi quy ước của mình ra: mọi lần đã đụng production đều tính là một lần deploy; không ghi giờ phục hồi thì lấy lần deploy tốt kế tiếp.</p>
<p>GitLab có bảng DORA dựng sẵn ở gói <strong>Ultimate</strong>. Cùng tên không có nghĩa cùng công thức:</p>
<table>
<thead><tr><th>Chỉ số</th><th>GitLab tính (theo tài liệu)</th><th>Khác sổ ở trên</th></tr></thead>
<tbody>
<tr><td>Tần suất</td><td>trung bình số deploy thành công mỗi ngày vào môi trường production</td><td>sổ tính cả lần hỏng, theo tuần</td></tr>
<tr><td>Thời gian dẫn</td><td>trung vị, từ lúc <em>merge</em> tới production</td><td>sổ tính từ lúc <em>commit</em>, gồm cả thời gian chờ review</td></tr>
<tr><td>Phục hồi</td><td>trung vị thời gian một incident (sự cố đã mở) trên production</td><td>cần dùng chức năng incident của GitLab</td></tr>
<tr><td>Tỉ lệ hỏng</td><td>số incident chia số deploy production</td><td>không mở incident thì không được đếm</td></tr>
</tbody>
</table>
<p>Phần deploy và <code>environment</code> để GitLab biết đâu là production đã dạy ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-2-environments">bài 8.2</a>. Jenkins không có sẵn khái niệm đó: bạn tự ghi từ pipeline deploy, ví dụ gọi <code>ghi-deploy.sh</code> trong khối <code>post</code>, và nhớ cất sổ ở nơi không bị xoá cùng workspace, và checkout đủ lịch sử Git (clone nông không thấy được các commit cũ).</p>

<h3>Chỉ số bị "chơi": khi con số thành mục tiêu</h3>
<p>Chuyện giả định: sếp ra chỉ tiêu "mỗi tuần deploy 5 lần, tỉ lệ hỏng dưới 15%". Một người thêm 12 lần deploy không mang thay đổi nào:</p>
<pre><code class="language-bash">node 07-dora.mjs --empty-deploys=12</code></pre>
<div class="out">Sổ: 8 lần deploy trong 28 ngày + 12 lần deploy rỗng
1. Tần suất deploy        : 5.0 lần/tuần
2. Thời gian dẫn thay đổi : trung vị 24.0 giờ (trung bình 50.6 giờ, 9 commit)
3. Tỉ lệ thay đổi gây hỏng: 2/20 = 10.0%
4. Thời gian phục hồi     : trung vị 0.8 giờ (2 sự cố)
5. Tỉ lệ deploy làm lại   : 1/20 = 5.0%</div>
<p>Tần suất tăng từ 2,0 lên 5,0, tỉ lệ hỏng giảm từ 25% xuống 10%. Cả hai chỉ tiêu đều đạt. Người dùng không nhận được gì thêm và hai lần hỏng vẫn y nguyên. Trang hướng dẫn của DORA cảnh báo đúng chuyện này: đặt chỉ số làm mục tiêu (định luật Goodhart), đem so các ứng dụng khác nhau, và biến thành cuộc đua giữa các đội. Chỉ số nên đo theo <em>từng ứng dụng hay dịch vụ</em>, và đọc cả bộ cùng nhau.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chấm điểm cá nhân bằng DORA hay tỉ lệ build đỏ.</strong> Người ta sẽ ngừng đẩy sớm, bấm chạy lại cho đẹp, và không ghi sự cố. Số đẹp lên trong khi hệ thống mù đi. Cách tránh: dùng số để tìm chỗ nghẽn của quy trình, không để xếp hạng người.</p></div>

<h3>cuongthai.com: đo được gì, và khi nào mới đáng dựng thêm</h3>
<p>cuongthai.com deploy bằng một script chạy tay; GitHub Actions chỉ lint và typecheck. Một VPS, một người: <strong>chưa cần</strong> Prometheus riêng cho CI, vì không có hàng đợi hay đội runner nào để canh. Việc đáng làm và rẻ là cuốn sổ deploy: thêm một lệnh ghi vào cuối <code>deploy-nha.sh</code>, một cho đường thành công, một cho đường hỏng.</p>
<p>Lịch sử dự án đã có ví dụ cho chỉ số bất ổn. Ngày 18/08/2026, ảnh backend dựng bằng nhầm Dockerfile: build xanh, đẩy xanh, tráo xanh, rồi API trả 502 khoảng bảy phút. Lần đó mọi bước build đều xanh, nên một bảng chỉ đếm build đỏ sẽ không thấy gì; sổ deploy thì ghi được một lần <em>phải can thiệp ngay</em> với thời gian phục hồi cỡ bảy phút. Sự cố ngày 02/07/2026 (production chạy bản build cũ, route trả 404) là lý do có smoke test (kiểm nhanh sau deploy): kết quả đạt hay không đạt của nó chính là đầu vào <code>ok</code> hay <code>hong</code> cho sổ.</p>
<p>Đáng dựng Prometheus cho CI khi: nhiều người dùng chung nền CI, bạn tự giữ controller hoặc runner, và "build chờ lâu" đã thành lời phàn nàn lặp lại.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Đội nền tảng thu số đo của controller và runner vào hệ giám sát chung; cảnh báo cho hàng đợi kéo dài, runner offline, đĩa đầy.</li>
<li>Đội dự án có một trang nhỏ: thời lượng p50/p95 của pipeline merge request, tỉ lệ đỏ tách theo nguyên nhân, danh sách test đang cách ly kèm người nhận.</li>
<li>Quy tắc phân loại lỗi nằm trong repo, được review như mã.</li>
<li>Dự án outsourcing: khách có thể yêu cầu báo cáo định kỳ về chỉ số giao hàng. Thống nhất định nghĩa <em>trước</em> khi báo số.</li>
<li>Intern thường được giao: "xem vì sao tuần này đỏ nhiều", "thống kê test hay đỏ", "thêm ghi nhận deploy vào pipeline". Việc nào cũng nộp được bằng một bảng và một câu kết luận có số.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1 (intern/fresher). "Bốn chỉ số DORA là gì?"</strong> Trả lời mẫu: tần suất deploy, thời gian dẫn của thay đổi, tỉ lệ thay đổi gây hỏng, thời gian phục hồi khi deploy hỏng (trước gọi MTTR); DORA nay thêm chỉ số thứ năm là tỉ lệ deploy làm lại. Hiện nay dora.dev xếp: <strong>thông lượng</strong> = tần suất, thời gian dẫn, thời gian phục hồi; <strong>bất ổn</strong> = tỉ lệ hỏng, tỉ lệ làm lại (cách chia cũ coi phục hồi là chỉ số ổn định). <em>Đào sâu:</em> "Vì sao phải đo cả hai nhóm?" Chỉ đo thông lượng thì người ta đẩy ẩu; chỉ đo bất ổn thì cách dễ nhất để số đẹp là ngừng deploy. <em>Lỗi hay gặp:</em> kể "độ phủ test" hay "số commit" là chỉ số DORA.</p>
<p><strong>2 (intern/fresher). "Pipeline đỏ, làm sao biết do code hay do hạ tầng?"</strong> Trả lời mẫu: xem script đã chạy chưa, đọc <code>failure_reason</code> và log, xem cùng commit có lượt xanh không, xem project khác có đỏ cùng lúc không. <em>Đào sâu:</em> "Vì sao script_failure chưa đủ kết luận?" Vì mạng hay đĩa hỏng cũng làm lệnh trả mã khác 0. <em>Lỗi hay gặp:</em> "cứ bấm chạy lại, xanh thì là hạ tầng".</p>
<p><strong>3 (1–2 năm). "Đội kêu CI chậm. Bạn đo gì trước?"</strong> Trả lời mẫu: tách thời gian chờ với thời gian chạy; p50 và p95 theo job; chỉ tối ưu job nằm trên chuỗi dài nhất (đường găng); so trước và sau. <em>Đào sâu:</em> "Vì sao không dùng trung bình?" Một lượt treo kéo lệch cả trung bình. <em>Lỗi hay gặp:</em> đề nghị mua máy khi chưa biết chậm do chờ hay do chạy.</p>
<p><strong>4 (3+ năm). "Quản lý muốn xếp hạng các đội theo DORA. Bạn khuyên gì?"</strong> Trả lời mẫu: không nên; ứng dụng khác bối cảnh, định nghĩa khác nhau, và chỉ số thành mục tiêu sẽ bị làm đẹp; so mỗi dịch vụ với chính nó theo thời gian, kèm việc cải tiến cụ thể. <em>Đào sâu:</em> "Làm sao phát hiện số bị làm đẹp?" Nhìn deploy không đổi gì, incident không được ghi, lượt chạy lại tăng. <em>Lỗi hay gặp:</em> trả lời "cứ tự động hoá thu thập là khách quan".</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Tạo <code>jgc-lab/b103</code>, chép <code>00-du-lieu.mjs</code>, <code>01-phan-loai.mjs</code>, <code>03-chap-chon.mjs</code>; chạy <code>00</code> rồi hai tệp kia.</li>
<li>Thêm vào <code>INFRA_SIGNS</code> mẫu <code>exit code 137</code>, chạy lại <code>01</code>. Viết một câu: đổi như vậy có thể che mất loại lỗi code nào?</li>
<li>Chép <code>deploys.jsonl</code> và <code>07-dora.mjs</code>. Chạy, rồi đổi <code>intervention</code> của <code>d04</code> thành <code>true</code>, chạy lại và giải thích hai số đã đổi.</li>
<li>Trong repo LabFlow của bạn, chép <code>ghi-deploy.sh</code> và chạy hai lần quanh một commit mới, ghi vào một tệp <em>ngoài</em> repo.</li>
</ol>
<p><strong>Đạt khi:</strong> <code>01</code> sau khi sửa in <code>HẠ TẦNG 4</code> và <code>CẦN XEM 4</code>; <code>07</code> sau khi sửa in tỉ lệ thay đổi gây hỏng <code>3/8 = 37.5%</code>; sổ của bạn có đúng 2 dòng và dòng sau chỉ chứa commit mới.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">failure_reason (lý do hỏng)</span><span class="v">Trường GitLab gán cho job hỏng; là manh mối, chưa phải kết luận.</span></div>
<div class="kv"><span class="k">p50 / p95 (phân vị)</span><span class="v">Mức mà 50% hoặc 95% số lượt không vượt quá.</span></div>
<div class="kv"><span class="k">flaky test (test chập chờn)</span><span class="v">Cùng mã mà lúc qua lúc hỏng.</span></div>
<div class="kv"><span class="k">quarantine (cách ly)</span><span class="v">Tạm không cho test chập chờn chặn merge, có người nhận và hạn sửa.</span></div>
<div class="kv"><span class="k">scrape (kéo số đo)</span><span class="v">Prometheus định kỳ đọc trang số đo của một đích.</span></div>
<div class="kv"><span class="k">counter / gauge (đồng hồ cộng dồn / đồng hồ kim)</span><span class="v">Chỉ tăng, so với lên xuống được.</span></div>
<div class="kv"><span class="k">change fail rate (tỉ lệ thay đổi gây hỏng)</span><span class="v">Phần deploy production cần can thiệp ngay.</span></div>
<div class="kv"><span class="k">change lead time (thời gian dẫn)</span><span class="v">Từ commit tới khi chạy trên production.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Hỏi "chạy lại không đổi gì có xanh được không", và giữ ngăn "chưa rõ" thay vì đoán.</li>
<li>Đo thời lượng bằng p50 và p95 trên lượt xanh; tách thời gian chờ; đếm lượt treo riêng.</li>
<li>Giữ cả lượt đã chạy lại, vì trạng thái cuối giấu mất test chập chờn.</li>
<li>Prometheus kéo số đo từ <code>/prometheus/</code> của Jenkins và <code>/metrics</code> của runner; không mở các trang này ra công khai.</li>
<li>Bốn chỉ số DORA quen thuộc nay là năm, đo trên deploy production, theo từng ứng dụng.</li>
<li>Con số thành mục tiêu thì bị làm đẹp: dùng nó để tìm chỗ nghẽn, không để chấm người.</li>
</ul>

<a class="link-card" href="https://dora.dev/guides/dora-metrics/" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">DORA — Software delivery performance metrics</span><span class="lc-sub">Định nghĩa hiện hành của các chỉ số và những cách dùng sai.</span></span>
</a>
<a class="link-card" href="https://dora.dev/guides/dora-metrics/history/" target="_blank" rel="noopener">
  <span class="lc-ico">🕰️</span>
  <span class="lc-body"><span class="lc-title">DORA — History of the metrics</span><span class="lc-sub">Vì sao từ bốn thành năm, và MTTR đổi tên thế nào.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/prometheus/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Prometheus metrics plugin</span><span class="lc-sub">Endpoint, tiền tố và chu kỳ thu thập.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/runner/monitoring/" target="_blank" rel="noopener">
  <span class="lc-ico">🏃</span>
  <span class="lc-body"><span class="lc-title">GitLab Runner — Monitoring</span><span class="lc-sub">listen_address, /metrics và cảnh báo bảo mật.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/user/analytics/dora_metrics/" target="_blank" rel="noopener">
  <span class="lc-ico">🦊</span>
  <span class="lc-body"><span class="lc-title">GitLab — DORA metrics</span><span class="lc-sub">Công thức GitLab dùng và gói cần có.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab — Postmortem 31/01/2017</span><span class="lc-sub">Điều gì xảy ra khi cơ chế an toàn hỏng mà không ai hay.</span></span>
</a>
</div>
`,
    },
    {
      title: "10.4 — Runbook: the five CI incidents you will meet first|||10.4 — Runbook: năm sự cố CI bạn sẽ gặp đầu tiên",
      slug: "jgc-10-4-su-co",
      type: "LESSON",
      isFreePreview: true,
      description: "Năm thẻ runbook cho agent/runner offline, đĩa đầy, bí mật hết hạn, lệch plugin/phiên bản và build chập chờn: triệu chứng, kiểm chỉ đọc, chữa, xác nhận, chặn tái phát.",
      content: `${SL('jgc-10-4')}
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.4 · CI incident runbook</span>
<h2>CI incidents repeat in a few familiar shapes: with a written card you check first and fix second, instead of guessing</h2>
<p class="lead">This lesson answers what to do first and next when an agent disconnects, a disk fills up, a secret expires, versions drift apart or a build is flaky. You finish with five runbook cards, each holding the symptom, read-only checks, the fix, the confirmation and the prevention.</p>

<p>A first-week internship situation: at 8 a.m. the team writes "all pipelines are stuck, nobody can deploy". Your mentor is in a meeting. You do not need to know everything. You need to know where to look, what you are allowed to do, and when to call someone.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-10-1-nguyen-tac">Debugging 10.1</a>: on a live system, read first and do not change things blindly. <a href="/courses/linux-bash/learn?lessonSlug=lnx-10-1-dia-day">Linux 10.1</a> and <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-4-day-dia">Deploy VPS 8.4</a> taught how to find what fills a disk. <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-5-xoay-bi-mat">Deploy VPS 4.5</a> taught secret rotation and <a href="/courses/testing/learn?lessonSlug=tst-8-3-flaky">Testing 8.3</a> how to fix flaky tests. <a href="/courses/github-actions/learn?lessonSlug=ga-15-4-van-hanh-pipeline">GitHub Actions 15.4</a> taught reading a red CI run from the outside in and why automatic retries hide bugs. This lesson covers only what is specific to the CI platforms: Jenkins and GitLab.</p></div>
<p>Within this course, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-2-co-gian">lesson 10.2</a> covered preventing cache-filled disks and <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-3-giam-sat">lesson 10.3</a> measured flaky tests across history. This one is for when the alarm has <em>already</em> gone off.</p>
<p>You need Node 22 or newer, <code>bash</code>, <code>openssl</code>, <code>curl</code>, <code>jq</code>, JDK 21 (for one experiment), and the lab from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a> for the Docker commands. On Windows, work inside WSL (Linux inside Windows). Create <code>jgc-lab/b104</code> and put every file of this lesson there. Program output is in Vietnamese; the text around each block explains it.</p>

<h3>Picture it: the triage sheet at a clinic</h3>
<p>A duty nurse does not diagnose from memory. There is a sheet: what to measure first, which signs mean calling a doctor now. A runbook is that sheet for a system. It does not replace thinking, but it stops you skipping steps while stressed. Every card here has the same five boxes:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Box 1</span><span class="lz-t">Symptom</span><span class="lz-d">What you see: a log line, a state in the UI.</span></div>
<div class="lz-step"><span class="lz-k">Box 2</span><span class="lz-t">Check (read-only)</span><span class="lz-d">Commands and pages that change nothing.</span></div>
<div class="lz-step"><span class="lz-k">Box 3</span><span class="lz-t">Fix</span><span class="lz-d">The smallest action that cures it, and who may do it.</span></div>
<div class="lz-step"><span class="lz-k">Box 4</span><span class="lz-t">Confirm</span><span class="lz-d">A real job runs green, not "looks fine".</span></div>
<div class="lz-step"><span class="lz-k">Box 5</span><span class="lz-t">Prevent</span><span class="lz-d">An alert, a schedule, or one line of configuration.</span></div>
</div>

<h3>The first ten minutes, before opening any card</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Scope</div><div class="lz-nsub">One job, one project, or all of them? If all turn red together, suspect something shared.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Timeline</div><div class="lz-nsub">When was the last green run? What changed since: code, config, an upgrade, an expiry date?</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tell people</div><div class="lz-nsub">One short message: what you see, what you are checking, when you report again.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Keep evidence</div><div class="lz-nsub">Copy logs and states before restarting or cleaning.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Escalate</div><div class="lz-nsub">Production affected, a suspected leak, or permissions you lack: call now, do not improvise.</div></div></div>
</div>
<p>An incident note template. Fill it in while you work, not afterwards. The labels are in Vietnamese: incident, started, scope, checked, done, confirmed, remaining.</p>
<pre><code class="language-text">Sự cố:      (một câu)
Bắt đầu:    giờ phát hiện / lần xanh cuối
Phạm vi:    job nào, project nào, có chạm production không
Đã kiểm:    lệnh hoặc trang, thấy gì
Đã làm:     việc gì, ai làm, lúc mấy giờ
Xác nhận:   job nào chạy xanh lại
Còn lại:    việc chặn tái phát, ai nhận, hạn nào</code></pre>
<p>Running a large incident (roles, severity, the review afterwards) will be covered in depth in the <a href="/courses/incident-response">Incident Response</a> course.</p>

<h3>Try it: from a log line to the right card</h3>
<p>Fake data, file <code>trieu-chung.json</code>:</p>
<pre><code class="language-json">[
  { "job": "labflow-test #41", "log": "Still waiting to schedule task&#92;n'agent1' is offline" },
  { "job": "build-image 5512", "log": "write /app/.next/cache: no space left on device" },
  { "job": "deploy-staging 5520", "log": "remote: HTTP Basic: Access denied" },
  { "job": "labflow-test #42", "log": "java.lang.UnsupportedClassVersionError: class file version 69.0" },
  { "job": "test 5531", "log": "Error: listen EADDRINUSE: address already in use :::3000" },
  { "job": "test 5533", "log": "AssertionError: expected 409, got 201" }
]</code></pre>
<p><code>01-phan-loai.mjs</code> is a lookup table: "see these words, open that card":</p>
<pre><code class="language-javascript">// Read a few log lines and say which runbook CARD to open. The rules belong to this lesson, not to Jenkins or GitLab
import fs from 'node:fs';
const THE = [
  ['1 · agent/runner offline', /is offline|no matching runners|doesn't have any runner|Still waiting to schedule/i],
  ['2 · đĩa đầy', /no space left on device|ENOSPC|Disk quota exceeded/i],
  ['3 · bí mật hết hạn/bị từ chối', /Access denied|401 Unauthorized|Permission denied &#92;(publickey&#92;)|certificate has expired/i],
  ['4 · lệch phiên bản', /UnsupportedClassVersionError|NoSuchMethodError|Failed to load|runner_unsupported/i],
  ['5 · chập chờn (nghi ngờ)', /EADDRINUSE|ETIMEDOUT|ECONNRESET/i],
];
const ds = JSON.parse(fs.readFileSync(new URL('trieu-chung.json', import.meta.url), 'utf8'));
for (const { job, log } of ds) {
  const the = THE.find(([, mau]) =&gt; mau.test(log));
  console.log(&#96;&#36;{job.padEnd(20)} -&gt; &#36;{the ? 'thẻ ' + the[0] : 'KHÔNG khớp thẻ nào: đọc log, rất có thể là lỗi code'}&#96;);
}</code></pre>
<p>Run <code>node 01-phan-loai.mjs</code>:</p>
<div class="out">labflow-test #41     -&gt; thẻ 1 · agent/runner offline
build-image 5512     -&gt; thẻ 2 · đĩa đầy
deploy-staging 5520  -&gt; thẻ 3 · bí mật hết hạn/bị từ chối
labflow-test #42     -&gt; thẻ 4 · lệch phiên bản
test 5531            -&gt; thẻ 5 · chập chờn (nghi ngờ)
test 5533            -&gt; KHÔNG khớp thẻ nào: đọc log, rất có thể là lỗi code</div>
<p>The five matches are: offline, disk full, rejected secret, version skew, suspected flakiness. The last line matters most: a failed assertion matches no card. That is CI doing its job on your code. Do not blame the infrastructure.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "just restart it".</strong> Restarting Jenkins or a runner can remove the symptom together with the evidence. Running builds may fail with it. Next week it returns and you still know nothing. Avoid it: copy logs and states first, and restart only when you can say what the restart cures.</p></div>

<h3>Card 1: agent or runner offline</h3>
<p><strong>Offline</strong> is a driver with the radio switched off: dispatch still takes bookings, but nobody drives. <strong>Symptom:</strong> Jenkins shows <em>Still waiting to schedule task</em>, GitLab leaves the job <em>pending</em> or <em>stuck</em>. "Offline" is only half the story. The next question is <strong>why</strong>.</p>
<p><strong>Check (read-only):</strong></p>
<table>
<thead><tr><th>Check</th><th>Jenkins</th><th>GitLab</th></tr></thead>
<tbody>
<tr><td>Where to look</td><td>Manage Jenkins → Nodes → node → log</td><td>Settings → CI/CD → Runners</td></tr>
<tr><td>Switched off on purpose?</td><td>node marked temporarily offline, with a reason</td><td>runner paused</td></tr>
<tr><td>Removed automatically?</td><td>node monitors: disk, temp space, swap, clock, response time out of threshold</td><td>read the runner process log</td></tr>
<tr><td>Other common causes</td><td>machine off, network, SSH key or host key changed, unsuitable Java</td><td>process stopped, network, token removed, tags not matching</td></tr>
</tbody>
</table>
<p>According to the Jenkins documentation, a node is taken offline when any monitored value (disk space, temp space, swap, clock, response time) leaves its threshold. So "agent offline" is often really Card 2.</p>
<p>GitLab has a detail that fools newcomers. Per the docs, a runner is <code>online</code> if it contacted GitLab <strong>within the last 2 hours</strong>, <code>offline</code> after more than 2 hours of silence, <code>stale</code> after more than 7 days, and <code>never_contacted</code> if it never called (one created more than 7 days ago that never called also counts as <code>stale</code>; the simulation below skips that case). Try it with fake data in <code>may.json</code> (Jenkins fields are named like the <code>/computer/api/json</code> API; the values are invented):</p>
<pre><code class="language-json">{
  "computer": [
    { "displayName": "Built-In Node", "offline": false, "temporarilyOffline": false, "numExecutors": 0, "offlineCauseReason": "", "assignedLabels": [{ "name": "built-in" }] },
    { "displayName": "agent1", "offline": true, "temporarilyOffline": false, "numExecutors": 1, "offlineCauseReason": "Disk space is below threshold", "assignedLabels": [{ "name": "agent1" }, { "name": "linux" }] },
    { "displayName": "agent2", "offline": true, "temporarilyOffline": true, "numExecutors": 1, "offlineCauseReason": "bảo trì, hỏi đội CI", "assignedLabels": [{ "name": "agent2" }, { "name": "docker" }] }
  ],
  "runners": [
    { "name": "jgc-lab-mac", "contacted_at": "2026-12-09T01:20:00Z" },
    { "name": "build-nha", "contacted_at": "2026-12-08T19:00:00Z" },
    { "name": "may-cu", "contacted_at": "2026-11-20T08:00:00Z" },
    { "name": "vua-tao", "contacted_at": null }
  ]
}</code></pre>
<pre><code class="language-javascript">// SIMULATION: read FAKE data about Jenkins nodes and GitLab runners, then say which build still has a place to run
import fs from 'node:fs';
console.log('MÔ PHỎNG (không phải Jenkins hay GitLab thật) — ngưỡng trạng thái theo docs.gitlab.com/ci/runners/runners_scope');
const { computer, runners } = JSON.parse(fs.readFileSync(new URL('may.json', import.meta.url), 'utf8'));

console.log('== Jenkins: ai nhận được label nào');
for (const label of ['linux', 'docker', 'built-in']) {
  const co = computer.filter((c) =&gt; c.assignedLabels.some((l) =&gt; l.name === label));
  const ranh = co.filter((c) =&gt; !c.offline &amp;&amp; c.numExecutors &gt; 0);
  const lyDo = co.map((c) =&gt; {
    if (c.temporarilyOffline) return &#96;&#36;{c.displayName}: người đánh dấu tạm nghỉ (&#36;{c.offlineCauseReason})&#96;;
    if (c.offline) return &#96;&#36;{c.displayName}: offline (&#36;{c.offlineCauseReason})&#96;;
    return &#96;&#36;{c.displayName}: online, &#36;{c.numExecutors} executor&#96;;
  });
  console.log(&#96;label &#36;{label.padEnd(8)} &#36;{ranh.length ? 'CHẠY ĐƯỢC' : 'XẾP HÀNG '} | &#36;{lyDo.join('; ')}&#96;);
}

// "Now" is fixed so the result does not change with the day you run it
const BAY_GIO = Date.parse('2026-12-09T02:00:00Z');
const GIO = 3600 * 1000;
function trangThai(r) {
  if (!r.contacted_at) return 'never_contacted';
  const im = BAY_GIO - Date.parse(r.contacted_at);
  if (im &gt; 7 * 24 * GIO) return 'stale';
  return im &gt; 2 * GIO ? 'offline' : 'online';
}
console.log('== GitLab: trạng thái hiện trên trang Runners (giờ giả định 02:00 UTC 09/12/2026)');
for (const r of runners) {
  const phut = r.contacted_at ? &#96;&#36;{Math.round((BAY_GIO - Date.parse(r.contacted_at)) / 60000)} phút&#96; : '—';
  console.log(&#96;&#36;{r.name.padEnd(12)} im lặng: &#36;{phut.padEnd(11)} -&gt; &#36;{trangThai(r)}&#96;);
}</code></pre>
<p>Run <code>node 02-may-offline.mjs</code>:</p>
<div class="out">MÔ PHỎNG (không phải Jenkins hay GitLab thật) — ngưỡng trạng thái theo docs.gitlab.com/ci/runners/runners_scope
== Jenkins: ai nhận được label nào
label linux    XẾP HÀNG  | agent1: offline (Disk space is below threshold)
label docker   XẾP HÀNG  | agent2: người đánh dấu tạm nghỉ (bảo trì, hỏi đội CI)
label built-in XẾP HÀNG  | Built-In Node: online, 0 executor
== GitLab: trạng thái hiện trên trang Runners (giờ giả định 02:00 UTC 09/12/2026)
jgc-lab-mac  im lặng: 40 phút     -&gt; online
build-nha    im lặng: 420 phút    -&gt; offline
may-cu       im lặng: 27000 phút  -&gt; stale
vua-tao      im lặng: —           -&gt; never_contacted</div>
<p>All three labels are queued, for three different reasons: a machine removed because of disk, one rested on purpose by a person, and a controller set to 0 executors (as intended). And <code>jgc-lab-mac</code> has been silent for 40 minutes yet still shows <code>online</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — a green "online" dot means the runner is alive.</strong> It only means the runner called within the last 2 hours. One that died 30 minutes ago is still green. Avoid it: read the last contact time on the runner page, and check the process on that machine.</p></div>
<p>Reproduce it in your lab (from <code>jgc-lab/lab</code>):</p>
<pre><code class="language-bash">docker compose stop agent          # cause the incident: stop the Jenkins agent
# press Build Now on job labflow-test, read the waiting reason
docker compose logs --tail 50 agent
docker compose start agent
docker compose stop runner         # cause it on the GitLab side, then run a pipeline
docker compose start runner
docker compose exec runner gitlab-runner verify
docker compose exec runner gitlab-runner list</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine does not use Docker for this course and has no Jenkins or GitLab Runner) — on your machine you should see:</strong> with the agent stopped, the build waits in the queue and Jenkins states why; after starting it again the build runs (if the agent does not reconnect, open the node page and relaunch it). With the runner stopped, the job stays <em>pending</em> although the runner page may stay green for a while. <code>verify</code> checks that the runner can reach GitLab, but per the docs it does <em>not</em> check that the runner service is using it. <strong>Done when:</strong> both the waiting Jenkins build and the waiting pipeline continue after the restart.</p></div>
<p><strong>Fix</strong> by cause: restart the process; free disk space; paste the new host key (met in lesson 0.1: recreating the agent container changes the key). Do not pick "no host key verification" to save time.</p>
<p><strong>Confirm:</strong> the waiting job runs green on the right label (Jenkins) or tag (GitLab). A node merely showing online is not enough.</p>
<p><strong>Prevent:</strong> alert when online executors drop to 0, and give each important label at least two machines. How agents connect is in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-2-controller-agent">lesson 1.2</a>, runner tags in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-3-runner">lesson 6.3</a>.</p>

<h3>Card 2: disk full</h3>
<p><strong>Symptom:</strong> <code>no space left on device</code>, or a node going offline by itself. <strong>Check:</strong> two things can run out on a disk, space and <strong>inodes</strong> (index entries, one per file). With free space but no inodes you still cannot create a file.</p>
<pre><code class="language-bash">docker compose exec jenkins df -h /var/jenkins_home
docker compose exec jenkins df -i /var/jenkins_home
docker compose exec jenkins sh -c 'du -sh /var/jenkins_home/* | sort -h | tail -8'
docker compose exec agent df -h /home/jenkins/agent
# list each job's workspace on the agent, smallest first
docker compose exec agent sh -c 'du -sh /home/jenkins/agent/workspace/* | sort -h'
docker system df</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine does not use Docker for this course) — on your machine you should see:</strong> used percentages for space and for inodes; the largest directories in ascending order; the size of each job's workspace on the agent (the lab gives the built-in node 0 executors, so build workspaces live on the agent, not on the controller); a Docker table splitting images, containers, volumes and build cache. <strong>Done when:</strong> you can name the largest directory and which group below it belongs to.</p></div>
<p><strong>Fix:</strong> do not delete by size. Delete by the question "if this is gone, can it be rebuilt?".</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">A · rebuildable</span><span class="lz-v">workspace (a build's working folder), package caches, Docker images you can pull again. Delete first, when no build is using them.</span></div>
<div class="lz-layer"><span class="lz-k">B · history</span><span class="lz-v">old builds, artifacts. Trim according to an agreed retention policy.</span></div>
<div class="lz-layer"><span class="lz-k">C · do not touch</span><span class="lz-v">secrets, credentials.xml, job configuration, database volumes.</span></div>
<div class="lz-layer"><span class="lz-k">? · unknown</span><span class="lz-v">If you do not know what it is, ask. Do not guess.</span></div>
</div>
<p><code>03-ke-hoach-dia.mjs</code> builds a fake JENKINS_HOME and sorts it into groups. The <code>jobs</code> folder mixes two groups: <code>jobs/*/builds</code> is history (B), while <code>jobs/*/config.xml</code> is job configuration (C). So never trim or delete <code>jobs/</code> as a whole. By default it only prints (a dry run: nothing is touched):</p>
<pre><code class="language-javascript">// Build a FAKE JENKINS_HOME in a scratch folder, measure each part, then sort by "how safe to delete". Deletes NOTHING unless --xoa-workspace
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const GOC = path.join(path.dirname(fileURLToPath(import.meta.url)), 'nha-gia');
const tep = (p, kb) =&gt; {
  fs.mkdirSync(path.dirname(path.join(GOC, p)), { recursive: true });
  fs.writeFileSync(path.join(GOC, p), Buffer.alloc(kb * 1024));
};
fs.rmSync(GOC, { recursive: true, force: true });
tep('workspace/labflow-test/node_modules/goi.bin', 900);
tep('caches/npm/cacache.bin', 600);
tep('jobs/labflow-test/builds/1/log', 300);
tep('jobs/labflow-test/builds/2/log', 320);
tep('jobs/labflow-test/config.xml', 4);
tep('secrets/master.key', 1);
tep('credentials.xml', 3);
tep('la-lung/dump.bin', 200);

const kich = (p) =&gt; (fs.statSync(p).isDirectory()
  ? fs.readdirSync(p).reduce((s, c) =&gt; s + kich(path.join(p, c)), 0)
  : fs.statSync(p).size);
const LUAT = [
  [/^(workspace|caches)$/, 'A', 'tạo lại được: xoá trước, khi không build nào dùng'],
  [/^jobs&#92;/&#92;*&#92;/builds$/, 'B', 'lịch sử build: chỉ cắt bản cũ theo chính sách giữ'],
  [/^(secrets|credentials&#92;.xml|jobs&#92;/&#92;*&#92;/config&#92;.xml)$/, 'C', 'KHÔNG đụng'],
];
// jobs/ mixes two groups, so do not classify the whole folder: split what is inside each job
const phan = {};
const cong = (ten, p) =&gt; { phan[ten] = (phan[ten] ?? 0) + kich(p); };
for (const ten of fs.readdirSync(GOC)) {
  if (ten !== 'jobs') { cong(ten, path.join(GOC, ten)); continue; }
  for (const job of fs.readdirSync(path.join(GOC, ten)))
    for (const con of fs.readdirSync(path.join(GOC, ten, job))) cong(&#96;jobs/*/&#36;{con}&#96;, path.join(GOC, ten, job, con));
}
const bang = Object.entries(phan).map(([ten, byte]) =&gt; {
  const [, nhom, viec] = LUAT.find(([m]) =&gt; m.test(ten)) ?? [null, '?', 'lạ: hỏi trước, không đoán'];
  return { ten, kb: Math.round(byte / 1024), nhom, viec };
}).sort((a, b) =&gt; a.nhom.localeCompare(b.nhom) || b.kb - a.kb);
for (const d of bang) console.log(&#96;&#36;{d.nhom}  &#36;{d.ten.padEnd(19)} &#36;{String(d.kb).padStart(5)} KiB  &#36;{d.viec}&#96;);
const tong = bang.reduce((s, d) =&gt; s + d.kb, 0);
const nhomA = bang.filter((d) =&gt; d.nhom === 'A');
const lay = nhomA.reduce((s, d) =&gt; s + d.kb, 0);
console.log(&#96;Tổng &#36;{tong} KiB; riêng nhóm A trả lại được &#36;{lay} KiB&#96;);

if (process.argv.includes('--xoa-workspace')) {
  fs.rmSync(path.join(GOC, 'workspace'), { recursive: true, force: true });
  console.log(&#96;Đã xoá workspace trong thư mục GIẢ, còn &#36;{Math.round(kich(GOC) / 1024)} KiB&#96;);
} else {
  console.log('Chạy thử (dry run): chưa xoá gì. Thêm --xoa-workspace để xoá trong thư mục giả');
}</code></pre>
<p>Run <code>node 03-ke-hoach-dia.mjs</code>:</p>
<div class="out">?  la-lung               200 KiB  lạ: hỏi trước, không đoán
A  workspace             900 KiB  tạo lại được: xoá trước, khi không build nào dùng
A  caches                600 KiB  tạo lại được: xoá trước, khi không build nào dùng
B  jobs/*/builds         620 KiB  lịch sử build: chỉ cắt bản cũ theo chính sách giữ
C  jobs/*/config.xml       4 KiB  KHÔNG đụng
C  credentials.xml         3 KiB  KHÔNG đụng
C  secrets                 1 KiB  KHÔNG đụng
Tổng 2328 KiB; riêng nhóm A trả lại được 1500 KiB
Chạy thử (dry run): chưa xoá gì. Thêm --xoa-workspace để xoá trong thư mục giả</div>
<p><code>la-lung</code> (the "strange" folder) comes first with a question mark: the program does not know it, so it does not suggest deleting it. Only when sure, add <code>--xoa-workspace</code> (still only inside the fake folder):</p>
<div class="out">?  la-lung               200 KiB  lạ: hỏi trước, không đoán
A  workspace             900 KiB  tạo lại được: xoá trước, khi không build nào dùng
A  caches                600 KiB  tạo lại được: xoá trước, khi không build nào dùng
B  jobs/*/builds         620 KiB  lịch sử build: chỉ cắt bản cũ theo chính sách giữ
C  jobs/*/config.xml       4 KiB  KHÔNG đụng
C  credentials.xml         3 KiB  KHÔNG đụng
C  secrets                 1 KiB  KHÔNG đụng
Tổng 2328 KiB; riêng nhóm A trả lại được 1500 KiB
Đã xoá workspace trong thư mục GIẢ, còn 1428 KiB</div>
<p><strong>Cleaning a real workspace on the agent</strong> (group A). The fake folder above is only for practising the grouping; in the lab, follow this order:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Stop new builds</span><span class="lz-d">Manage Jenkins → Nodes → the agent node → mark it temporarily offline, with a reason.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Wait for running builds</span><span class="lz-d">Temporarily offline does not stop builds already running. Wait until every executor of the node is idle.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Delete the exact folder</span><span class="lz-d">Check the names first, then delete the workspace of that one job.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Reopen the node</span><span class="lz-d">Bring the node online, then go to the Confirm box.</span></div>
</div>
<p>Commands for step 3, using job <code>labflow-test</code> as the example. Next to it there may be folders ending in <code>@tmp</code> or <code>@2</code>; name each one you need to delete in full.</p>
<pre><code class="language-bash"># check the exact names before deleting
docker compose exec agent sh -c 'ls -ld /home/jenkins/agent/workspace/*'
# run only once the node is temporarily offline and no build is still running on it
# delete exactly one job's workspace, no * wildcard
docker compose exec agent sh -c 'rm -rf -- /home/jenkins/agent/workspace/labflow-test'
docker compose exec agent df -h /home/jenkins/agent</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine does not use Docker for this course) — on your machine you should see:</strong> before deleting, a <code>labflow-test</code> folder in the list; after deleting, used disk space is no higher than before (clearly lower if the workspace was large). <strong>Done when:</strong> the node is online again and job <code>labflow-test</code> checks the code out afresh and runs green.</p></div>
<p><strong>Confirm:</strong> rerun the very job that failed. <strong>Prevent:</strong> <code>buildDiscarder</code> (drop old builds) in the Jenkinsfile, <code>expire_in</code> for GitLab artifacts, scheduled cache cleanup. For Docker runners GitLab provides <code>clear-docker-cache</code>, which removes unused containers and volumes created by the runner; per the docs it does <em>not</em> remove images. Cleanup details are in lesson 10.2.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — running <code>docker system prune -a --volumes</code> straight away on the burning machine.</strong> It targets many kinds of unused things at once, and with <code>--volumes</code> it also deletes anonymous volumes that no container is using, which may hold data. On a CI machine shared with other services this is worse. Avoid it: read <code>docker system df</code> first, clean one kind at a time, and leave volumes alone until you know what is inside. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-2-co-gian">Lesson 10.2</a> takes the flags apart one by one.</p></div>

<h3>Card 3: an expired secret</h3>
<p>The <strong>symptom</strong> often arrives out of nowhere: green yesterday, today <code>Access denied</code>, <code>401 Unauthorized</code>, <code>Permission denied (publickey)</code> or <code>certificate has expired</code>, with no code change. Like a monthly parking card that ran out: same bike, closed gate.</p>
<div class="kv-grid">
<div class="kv"><span class="k">GitLab access tokens (personal, project, group)</span><span class="v">By default must have an expiry date, at most 365 days by default. Administrators can change the rules.</span></div>
<div class="kv"><span class="k">Deploy token (a token just for pulling/pushing repository, registry and packages; created at project or group level)</span><span class="v">Does not expire by default; an expiry date is optional.</span></div>
<div class="kv"><span class="k">Time of death</span><span class="v">00:00 UTC on the expiry date, which is 07:00 in Vietnam.</span></div>
<div class="kv"><span class="k">Advance notice</span><span class="v">For personal and project access tokens, the docs say GitLab emails 7 days before; newer versions add notices at 30 and 60 days. Emails for deploy tokens came later and sit behind a feature flag that is off by default. Do not rely on email alone.</span></div>
</div>
<p>Jenkins only <em>stores</em> credentials. Do not rely on it to know the expiry date of a string issued elsewhere. So the team needs an <strong>expiry register</strong>: name, where used, owner, end date. Never the value. File <code>bi-mat.json</code> (fake):</p>
<pre><code class="language-json">[
  { "ten": "gitlab-labflow-read", "loai": "deploy token", "o_dau": "Jenkins credentials", "chu": "an", "het_han": null },
  { "ten": "release-bot", "loai": "project access token", "o_dau": "GitLab CI variable", "chu": "binh", "het_han": "2026-12-09" },
  { "ten": "registry-pull", "loai": "deploy token", "o_dau": "VPS", "chu": "", "het_han": "2026-12-21" },
  { "ten": "tls-staging", "loai": "chứng chỉ TLS", "o_dau": "nginx staging", "chu": "chi", "het_han": "2027-02-20" }
]</code></pre>
<pre><code class="language-javascript">// Secret expiry register: only NAME, where used, owner and expiry date. Never the value
import fs from 'node:fs';
const ds = JSON.parse(fs.readFileSync(new URL('bi-mat.json', import.meta.url), 'utf8'));
// Fixed time so reruns give the same result: 07:30 on 09/12/2026 (day/month), Vietnam time
const BAY_GIO = Date.parse(process.argv[2] ?? '2026-12-09T07:30:00+07:00');
const NGAY = 86400 * 1000;
for (const b of ds) {
  let muc;
  let chu = '';
  if (!b.het_han) {
    muc = 'KHÔNG HẠN';
    chu = 'không tự chết, nhưng lộ thì sống mãi: đặt lịch xoay';
  } else {
    // GitLab access tokens and deploy tokens expire at 00:00 UTC on the written date
    const con = (Date.parse(&#96;&#36;{b.het_han}T00:00:00Z&#96;) - BAY_GIO) / NGAY;
    muc = con &lt;= 0 ? 'ĐÃ CHẾT' : con &lt;= 14 ? 'ĐỔI NGAY' : con &lt;= 90 ? 'LÊN LỊCH' : 'ỔN';
    chu = con &lt;= 0 ? &#96;hết hạn từ 00:00 UTC &#36;{b.het_han}&#96; : &#96;còn &#36;{Math.floor(con)} ngày&#96;;
  }
  console.log(&#96;&#36;{muc.padEnd(10)} &#36;{b.ten.padEnd(20)} &#36;{b.o_dau.padEnd(19)} giữ: &#36;{(b.chu || '??? KHÔNG AI').padEnd(12)} &#36;{chu}&#96;);
}</code></pre>
<p>Run <code>node 04-so-han.mjs</code>:</p>
<div class="out">KHÔNG HẠN  gitlab-labflow-read  Jenkins credentials giữ: an           không tự chết, nhưng lộ thì sống mãi: đặt lịch xoay
ĐÃ CHẾT    release-bot          GitLab CI variable  giữ: binh         hết hạn từ 00:00 UTC 2026-12-09
ĐỔI NGAY   registry-pull        VPS                 giữ: ??? KHÔNG AI còn 11 ngày
LÊN LỊCH   tls-staging          nginx staging       giữ: chi          còn 72 ngày</div>
<p>At 07:30 on 9 December, <code>release-bot</code>, dated 9 December, has been dead for half an hour. <code>registry-pull</code> has 11 days left and no owner: a future incident with an appointment.</p>
<p>A TLS certificate (the HTTPS identity document) can be asked directly with <code>openssl</code>. <code>05-chung-chi.sh</code> creates a test certificate with 10 days left:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Create a TEST certificate with 10 days left in a scratch folder, then ask openssl when it dies
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p tam
trap 'rm -rf tam' EXIT
# rsa:2048 works with both OpenSSL and LibreSSL (the openssl shipped with macOS)
openssl req -x509 -newkey rsa:2048 -nodes -days 10 -subj '/CN=staging.labflow.test' &#92;
  -keyout tam/khoa.pem -out tam/cc.pem 2&gt;tam/loi.txt || { cat tam/loi.txt &gt;&amp;2; exit 1; }
openssl x509 -in tam/cc.pem -noout -subject -enddate
for ngay in 7 14; do
  if openssl x509 -in tam/cc.pem -noout -checkend $((ngay * 86400)) &gt;/dev/null; then
    echo "checkend $ngay ngày: còn hạn"
  else
    echo "checkend $ngay ngày: SẼ HẾT HẠN trong khoảng đó"
  fi
done</code></pre>
<p>Run <code>bash 05-chung-chi.sh</code> (one run; the printed date depends on when you run it):</p>
<div class="out">subject=CN=staging.labflow.test
notAfter=Dec 19 02:03:03 2026 GMT
checkend 7 ngày: còn hạn
checkend 14 ngày: SẼ HẾT HẠN trong khoảng đó</div>
<p>For a GitLab personal access token, the API path <code>/personal_access_tokens/self</code> lets a token ask about itself. The API page describes it for personal tokens only, so do not assume it works for other kinds. <code>hoi-han-token.sh</code> (needs <code>chmod +x</code>):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Ask GitLab: is this token still alive and when does it expire. NEVER prints the token value
# Needs: GITLAB_URL, GITLAB_TOKEN; the tools curl and jq
set -euo pipefail
: "&#36;{GITLAB_URL:?}" "&#36;{GITLAB_TOKEN:?}"
tmp=$(mktemp -d "&#36;{TMPDIR:-/tmp}/han-XXXXXX")
trap 'rm -rf "$tmp"' EXIT
ma=$(printf 'PRIVATE-TOKEN: %s&#92;n' "$GITLAB_TOKEN" |
  curl -sS --max-time 20 -H @- -o "$tmp/tra-loi" -w '%{http_code}' &#92;
    "$GITLAB_URL/api/v4/personal_access_tokens/self")
case "$ma" in
  200) jq -r '"sống: &#92;(.name) · hết hạn: &#92;(.expires_at // "không đặt") · quyền: &#92;(.scopes | join(","))"' "$tmp/tra-loi" ;;
  401) echo "401: token sai, đã thu hồi hoặc đã hết hạn"; exit 2 ;;
  403) echo "403: token được nhận ra nhưng không được phép làm việc này"; exit 3 ;;
  *) echo "mã $ma: chưa kết luận được (kiểm địa chỉ, mạng, proxy)"; exit 4 ;;
esac</code></pre>
<p>No real token goes into a lesson. <code>06-thu-hoi-han.mjs</code> starts a fake API on <code>127.0.0.1:20400</code> and runs the script against it:</p>
<pre><code class="language-javascript">// SIMULATED GitLab API on 127.0.0.1 to try hoi-han-token.sh without a real token
import http from 'node:http';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
console.log('MÔ PHỎNG (API giả, không phải GitLab thật) — đường dẫn theo docs.gitlab.com/api/personal_access_tokens');
const may = http.createServer((req, res) =&gt; {
  const t = req.headers['private-token'];
  if (req.url !== '/api/v4/personal_access_tokens/self') return res.writeHead(404).end();
  if (t === 'gia-con-han') {
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ name: 'token-ca-nhan-thu', expires_at: '2026-12-21', scopes: ['read_api'] }));
  }
  res.writeHead(401).end('{}');
});
const chay = (token) =&gt; new Promise((ok) =&gt; {
  const env = { ...process.env, GITLAB_URL: 'http://127.0.0.1:20400', GITLAB_TOKEN: token };
  execFile(fileURLToPath(new URL('hoi-han-token.sh', import.meta.url)), { env, timeout: 8000 },
    (loi, stdout) =&gt; ok(&#96;&#36;{stdout.trim()}  [mã thoát &#36;{loi ? loi.code : 0}]&#96;));
});
await new Promise((ok) =&gt; may.listen(20400, '127.0.0.1', ok));
try {
  console.log(await chay('gia-con-han'));
  console.log(await chay('gia-da-chet'));
} finally {
  may.close();
}</code></pre>
<div class="out">MÔ PHỎNG (API giả, không phải GitLab thật) — đường dẫn theo docs.gitlab.com/api/personal_access_tokens
sống: token-ca-nhan-thu · hết hạn: 2026-12-21 · quyền: read_api  [mã thoát 0]
401: token sai, đã thu hồi hoặc đã hết hạn  [mã thoát 2]</div>
<p><strong>Check (read-only):</strong> three places, none of which changes anything:</p>
<ul>
<li>The register: <code>node 04-so-han.mjs</code> (which secrets are dead or nearly so, and who owns them).</li>
<li>A GitLab personal token: <code>./hoi-han-token.sh</code>, with <code>GITLAB_URL</code> and <code>GITLAB_TOKEN</code> set (is it alive, when does it expire).</li>
<li>A TLS certificate: <code>openssl x509 -in cert.pem -noout -enddate</code> (replace <code>cert.pem</code> with your certificate file).</li>
</ul>
<p><strong>Fix</strong> in the right order, so you do not cut your own legs off:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Create the new one</span><span class="lz-d">Least privilege, with an expiry, named after its job.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Replace everywhere</span><span class="lz-d">Keep the Jenkins credential ID, keep the GitLab variable name, update the VPS.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Run a real job</span><span class="lz-d">A job that uses that secret must be green.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Revoke the old one</span><span class="lz-d">If it is still alive. Update the register.</span></div>
</div>
<div class="callout danger"><p><strong>If the old secret was LEAKED rather than expired, reverse the order: revoke first</strong> and accept a red pipeline. In the 2021 Codecov case, the Bash Uploader script was altered to send CI environment variables out, and customers had to rotate all their CI secrets. With a register you know what "all" contains. Revocation is covered in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-3-ro-ri">lesson 4.3</a>.</p></div>
<p><strong>Confirm:</strong> a real job that uses that secret runs green (step 3 above); for a certificate, ask the running server itself (replace <code>HOST</code> with the domain) and expect the new date: <code>openssl s_client -connect HOST:443 -servername HOST &lt;/dev/null | openssl x509 -noout -enddate</code>.</p>
<p><strong>Prevent:</strong> run the register on a schedule and post to the team channel; give every row an owner; where possible replace long-lived secrets with short-lived tokens (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-4-ben-ngoai">lesson 4.4</a>).</p>

<h3>Card 4: plugin or runner version skew</h3>
<p><strong>Version skew</strong> means two sides that must talk were upgraded at different paces. Like an old charger on a new phone: sometimes it works, sometimes not. <strong>Symptoms:</strong> failure right after an upgrade; an agent cannot connect; a plugin fails to load; a Pipeline step "does not exist".</p>
<ul>
<li><strong>Java (Jenkins).</strong> According to the Java support policy table, recent LTS (long-term support) releases need Java 21 or 25, for controller, agents and CLI alike. Your application does not have to be compiled with that same Java.</li>
<li><strong>GitLab Runner.</strong> The docs advise keeping the runner's <code>major.minor</code> equal to GitLab's. A mismatched one may still work, but features may be missing or wrong.</li>
<li><strong>Jenkins plugins.</strong> Plugins depend on each other. Removing one that others need can stop the controller from booting properly.</li>
</ul>
<p>What does a Java mismatch look like? <code>07-java-lech.mjs</code> compiles a class, then <em>hand-edits</em> the version number inside the <code>.class</code> file to a newer one. It is a reproduction, not a real agent:</p>
<pre><code class="language-javascript">// Reproduce "the machine's Java is older than the compiled code": compile, then HAND-EDIT the .class version number to 4 releases newer
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const DAY = path.dirname(fileURLToPath(import.meta.url));
const TAM = path.join(DAY, 'tam-java');
const BIN = process.env.JDK_BIN ?? ''; // empty = use javac/java from PATH
fs.rmSync(TAM, { recursive: true, force: true });
fs.mkdirSync(TAM);
try {
  fs.writeFileSync(path.join(TAM, 'ViDu.java'),
    'public class ViDu { public static void main(String[] a) { System.out.println("agent chay duoc"); } }&#92;n');
  execFileSync(path.join(BIN, 'javac'), ['ViDu.java'], { cwd: TAM });
  const lop = path.join(TAM, 'ViDu.class');
  const so = () =&gt; fs.readFileSync(lop).readUInt16BE(6);
  const goc = so();
  const xem = () =&gt; &#96;class file version &#36;{so()} trên Java &#36;{goc - 44}&#96;;
  const chay = () =&gt; {
    const r = spawnSync(path.join(BIN, 'java'), ['-cp', '.', 'ViDu'], { cwd: TAM, encoding: 'utf8' });
    const dong = &#96;&#36;{r.stdout}&#36;{r.stderr}&#96;.split('&#92;n').filter((d) =&gt; /agent|UnsupportedClassVersionError|compiled|recognizes/.test(d));
    console.log(&#96;&#36;{dong.join('&#92;n')}&#92;n(mã thoát &#36;{r.status})&#96;);
  };
  console.log(&#96;== &#36;{xem()}&#96;);
  chay();
  const byte = fs.readFileSync(lop);
  byte.writeUInt16BE(goc + 4, 6); // with JDK 21: 65 + 4 = 69, the number of Java 25
  fs.writeFileSync(lop, byte);
  console.log(&#96;== &#36;{xem()}&#96;);
  chay();
} finally {
  fs.rmSync(TAM, { recursive: true, force: true });
}</code></pre>
<p>Run <code>node 07-java-lech.mjs</code> (if <code>javac</code> is not on PATH, set <code>JDK_BIN</code> to the JDK's <code>bin</code> folder; the authoring machine used JDK 21):</p>
<div class="out">== class file version 65 trên Java 21
agent chay duoc
(mã thoát 0)
== class file version 69 trên Java 21
	java.lang.UnsupportedClassVersionError: ViDu has been compiled by a more recent version of the Java Runtime (class file version 69.0), this version of the Java Runtime only recognizes class file versions up to 65.0
(mã thoát 1)</div>
<p>Learn to read it: <code>class file version 69.0</code> is what <em>was delivered</em>, <code>up to 65.0</code> is what this machine <em>understands</em>. 65 is Java 21, 69 is Java 25. The fix depends on whose class it is:</p>
<ul>
<li>For a Jenkins agent or plugin: upgrade Java on the machine that runs it.</li>
<li>For your own code: upgrade the machine that runs it, or compile with <code>--release</code> set to the target machine's version. For example, if the target runs Java 21, use <code>javac --release 21 ViDu.java</code>.</li>
</ul>
<p>Do not upgrade Java in production just because the build machine uses a newer one: that is an upgrade, and needs a trial first like any other.</p>
<p>Check the whole fleet from an inventory. <code>phien-ban.json</code> (fake):</p>
<pre><code class="language-json">{
  "gitlab": "19.6.2",
  "runners": [
    { "name": "jgc-lab-mac", "version": "19.6.2" },
    { "name": "build-nha", "version": "19.3.1" },
    { "name": "may-cu", "version": "18.11.0" }
  ],
  "jenkins": "2.580.3",
  "java": [
    { "name": "controller", "major": 21 },
    { "name": "agent1", "major": 21 },
    { "name": "agent-cu", "major": 17 }
  ]
}</code></pre>
<pre><code class="language-javascript">// Check versions from a FAKE inventory. Rules follow docs.gitlab.com/runner and the Jenkins Java support policy
import fs from 'node:fs';
const k = JSON.parse(fs.readFileSync(new URL('phien-ban.json', import.meta.url), 'utf8'));
const mm = (v) =&gt; v.split('.').slice(0, 2).join('.');
console.log(&#96;== GitLab &#36;{k.gitlab}: runner nên cùng major.minor &#36;{mm(k.gitlab)}&#96;);
for (const r of k.runners) {
  const khac = mm(r.version) !== mm(k.gitlab);
  const khacDoiLon = r.version.split('.')[0] !== k.gitlab.split('.')[0];
  console.log(&#96;&#36;{r.name.padEnd(12)} &#36;{r.version.padEnd(8)} &#36;{!khac ? 'khớp' : khacDoiLon ? 'LỆCH major: nâng trước' : 'lệch minor: lên lịch nâng'}&#96;);
}
// Java policy table (read 09/12/2026): LTS 2.580.3 (the lab version) needs Java 21 or 25, for BOTH controller and agents
console.log(&#96;== Jenkins &#36;{k.jenkins}: Java 21 hoặc 25 cho mọi thành phần&#96;);
for (const j of k.java) console.log(&#96;&#36;{j.name.padEnd(12)} Java &#36;{j.major}  &#36;{[21, 25].includes(j.major) ? 'đạt' : 'KHÔNG được hỗ trợ'}&#96;);</code></pre>
<div class="out">== GitLab 19.6.2: runner nên cùng major.minor 19.6
jgc-lab-mac  19.6.2   khớp
build-nha    19.3.1   lệch minor: lên lịch nâng
may-cu       18.11.0  LỆCH major: nâng trước
== Jenkins 2.580.3: Java 21 hoặc 25 cho mọi thành phần
controller   Java 21  đạt
agent1       Java 21  đạt
agent-cu     Java 17  KHÔNG được hỗ trợ</div>
<p><strong>Check (read-only):</strong> ask "what was just upgraded", then collect the real numbers in your lab:</p>
<pre><code class="language-bash">docker compose exec runner gitlab-runner --version
docker compose exec agent java -version
docker compose exec jenkins java -version
docker compose logs jenkins | grep -iE 'failed|plugin' | tail -20</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine does not use Docker for this course) — on your machine you should see:</strong> the runner version; the Java version of agent and controller; some log lines mentioning plugins (no loading errors is good). Read the Jenkins version in its UI, and a self-managed GitLab version on its help page. <strong>Done when:</strong> you can fill <code>phien-ban.json</code> with your own numbers.</p></div>
<p><strong>Fix:</strong> return to a combination that used to be green. For plugins, the plugin manager installs only the latest release; for an older one an administrator downloads the old <code>.hpi</code> file, goes to Manage Jenkins → Plugins → Advanced → Deploy Plugin, then restarts. The older version may not understand configuration already written by the newer one, so the reliable way back is still the backup from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-1-sao-luu-nang-cap">lesson 10.1</a>.</p>
<p><strong>Confirm:</strong> the agent reconnects, plugins load without errors, and the job that failed runs green.</p>
<p><strong>Prevent:</strong> pin versions (images, plugins), upgrade a trial copy first, announce the upgrade date. Standing still is not safe either: CVE-2024-23897 (advisory of 24/01/2024) allowed arbitrary file reading on the controller through the CLI. See <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-3-plugin">lesson 5.3</a>.</p>

<h3>Card 5: flaky builds</h3>
<p><strong>Symptom:</strong> a <strong>flaky</strong> build, meaning the same commit is sometimes green and sometimes red. Not only tests: <em>builds</em> are flaky too, because two builds step on each other, because of the network, or because the machine is crowded. Like two people wanting one power socket: first come, first served.</p>
<p>A real run. <code>mot-build.mjs</code> is the test step of one build; <code>09-hai-build.mjs</code> runs it alone, then two at once:</p>
<pre><code class="language-javascript">// Stand-in for the test step of ONE build: start the app on a port, hold 800ms, call it, stop
import http from 'node:http';
const [ten, cong] = process.argv.slice(2);
const may = http.createServer((req, res) =&gt; res.end('ok'));
may.on('error', (e) =&gt; { console.log(&#96;&#36;{ten}: HỎNG &#36;{e.code}&#96;); process.exit(1); });
may.listen(Number(cong), '127.0.0.1', async () =&gt; {
  const r = await fetch(&#96;http://127.0.0.1:&#36;{may.address().port}/&#96;);
  setTimeout(() =&gt; may.close(() =&gt; console.log(&#96;&#36;{ten}: xanh (HTTP &#36;{r.status})&#96;)), 800);
});</code></pre>
<pre><code class="language-javascript">// REALLY run two builds at once on one machine: once with a fixed port, once letting the OS choose
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const BUILD = fileURLToPath(new URL('mot-build.mjs', import.meta.url));
const chay = (ten, cong, tre = 0) =&gt; new Promise((ok) =&gt; setTimeout(() =&gt; {
  execFile(process.execPath, [BUILD, ten, String(cong)], { timeout: 8000 },
    (loi, out) =&gt; ok(&#96;&#36;{out.trim()}  [mã thoát &#36;{loi ? loi.code : 0}]&#96;));
}, tre));
for (const [tieuDe, cong] of [['cổng cố định 20410', 20410], ['cổng 0 (máy tự chọn)', 0]]) {
  console.log(&#96;== &#36;{tieuDe}&#96;);
  console.log('một mình      -&gt;', await chay('build-A', cong));
  const [a, b] = await Promise.all([chay('build-A', cong), chay('build-B', cong, 300)]);
  console.log('hai cùng lúc  -&gt;', a);
  console.log('hai cùng lúc  -&gt;', b);
}</code></pre>
<p>Run <code>node 09-hai-build.mjs</code> (one run on the authoring machine, macOS arm64, Node 26.8.1). "một mình" means alone, "hai cùng lúc" means two at once:</p>
<div class="out">== cổng cố định 20410
một mình      -&gt; build-A: xanh (HTTP 200)  [mã thoát 0]
hai cùng lúc  -&gt; build-A: xanh (HTTP 200)  [mã thoát 0]
hai cùng lúc  -&gt; build-B: HỎNG EADDRINUSE  [mã thoát 1]
== cổng 0 (máy tự chọn)
một mình      -&gt; build-A: xanh (HTTP 200)  [mã thoát 0]
hai cùng lúc  -&gt; build-A: xanh (HTTP 200)  [mã thoát 0]
hai cùng lúc  -&gt; build-B: xanh (HTTP 200)  [mã thoát 0]</div>
<p><code>build-B</code> is green alone and gets <code>EADDRINUSE</code> (port already taken) when sharing. "Green on rerun" only because the second time nothing collided. Fix the root: let the operating system choose the port (port 0), give each build its own container, or do not let builds that share a resource run together.</p>
<p><strong>Check:</strong> does the same commit have a green run? Red on one machine only? Red only at busy hours? <strong>Fix:</strong> the root cause; rerunning only stops the bleeding. Auto-rerun only <em>infrastructure</em> failures (<code>retry:when</code> appeared in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-5-services-lich">lesson 7.5</a> and the Jenkins retry conditions in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-3-giam-sat">lesson 10.3</a>; here they go onto the card):</p>
<pre><code class="language-yaml">default:
  interruptible: true
  retry:
    max: 1
    when:
      - runner_system_failure
      - stuck_pending_with_matching_runners

test:
  tags: [jgc-lab]
  image: node:22
  timeout: 10 minutes
  script:
    - ./ci/test.sh

xoay-bi-mat-nhac-viec:
  tags: [jgc-lab]
  image: node:22
  rules:
    - if: $CI_PIPELINE_SOURCE == "schedule"
  script:
    - node ci/so-han.mjs</code></pre>
<p>Per the docs the maximum for <code>retry</code> is 2. <code>script_failure</code> is deliberately absent, so a wrong test never gets a "lucky" rerun. The name <code>stuck_pending_with_matching_runners</code> is recent: GitLab 19.1 deprecated the older umbrella value <code>stuck_or_timeout_failure</code> and split it into several names. An older self-managed GitLab may reject the new name, so check with that server's own CI Lint. The job <code>xoay-bi-mat-nhac-viec</code> hooks the register from Card 3 into a scheduled pipeline: copy <code>04-so-han.mjs</code> to <code>ci/so-han.mjs</code>, put <code>bi-mat.json</code> next to it, and change <code>BAY_GIO</code> to <code>Date.now()</code>. As written it only <em>prints</em>; to turn the job red near an expiry, make it exit non-zero.</p>
<p>On the Jenkins side, this Jenkinsfile sets a time limit, caps build history, prints disk state before testing, and cleans the workspace at the end:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  options {
    timeout(time: 15, unit: 'MINUTES')
    buildDiscarder(logRotator(numToKeepStr: '30', artifactNumToKeepStr: '5'))
  }
  stages {
    stage('Chan doan') {
      steps {
        sh 'df -h . &amp;&amp; df -i . &amp;&amp; node --version'
      }
    }
    stage('Test') {
      steps { sh './ci/test.sh' }
    }
  }
  post {
    cleanup { deleteDir() }
  }
}</code></pre>
<p>The Pipeline <code>retry</code> step has the conditions <code>agent</code> (lost agent connection) and <code>nonresumable</code> (controller restarted during a step that cannot resume). With no condition it retries on any error except a user abort.</p>
<p>The code below does <strong>not</strong> check the <code>retry</code> step just described. Only these were checked: the YAML can be read, and shellcheck passes over both scripts; the Jenkinsfile and the GitLab CI keywords were not checked.</p>
<table>
<thead><tr><th>File</th><th>Checked</th><th>Not checked</th></tr></thead>
<tbody>
<tr><td><code>rao-chan.gitlab-ci.yml</code></td><td>readable as YAML</td><td>whether GitLab understands the keywords and values</td></tr>
<tr><td>the two <code>.sh</code> scripts</td><td><code>bash -n</code> and shellcheck</td><td>whether they do the right job (shellcheck does not judge that)</td></tr>
<tr><td><code>Jenkinsfile</code></td><td>nothing</td><td>all of it</td></tr>
</tbody>
</table>
<p>For example: mistype <code>retry</code> as <code>retyr</code> and the file is still readable YAML, so this code would not catch it.</p>
<pre><code class="language-javascript">// Checks two things only: js-yaml can read the YAML, shellcheck lints both scripts. Does NOT check the Jenkinsfile or GitLab CI keywords
import fs from 'node:fs';
import yaml from 'js-yaml';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const duong = (f) =&gt; fileURLToPath(new URL(f, import.meta.url));
const y = yaml.load(fs.readFileSync(duong('rao-chan.gitlab-ci.yml'), 'utf8'));
console.log('YAML đọc được, khoá cấp cao:', Object.keys(y).join(', '));
console.log('retry.max =', y.default.retry.max, '· retry.when =', y.default.retry.when.join(', '));
console.log('retry có script_failure không?', y.default.retry.when.includes('script_failure') ? 'CÓ' : 'không');
for (const f of ['hoi-han-token.sh', '05-chung-chi.sh']) {
  execFileSync('bash', ['-n', duong(f)]);
  const r = spawnSync('shellcheck', [duong(f)], { encoding: 'utf8' });
  console.log(&#96;shellcheck &#36;{f}: &#36;{r.status === 0 ? 'không cảnh báo' : r.stdout}&#96;);
}</code></pre>
<div class="out">YAML đọc được, khoá cấp cao: default, test, xoay-bi-mat-nhac-viec
retry.max = 1 · retry.when = runner_system_failure, stuck_pending_with_matching_runners
retry có script_failure không? không
shellcheck hoi-han-token.sh: không cảnh báo
shellcheck 05-chung-chi.sh: không cảnh báo</div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Jenkins or GitLab Runner) — on your machine you should see:</strong> GitLab's CI Lint accepts <code>rao-chan.gitlab-ci.yml</code>; the Jenkins job prints the disk and inode tables in its first stage. <strong>Done when:</strong> after breaking a test on purpose, the job turns red at once and does <em>not</em> rerun by itself.</p></div>
<p><strong>Confirm:</strong> repeated runs of the same commit, and two builds in parallel, are all green. One green run says nothing about a fault that comes and goes.</p>
<p><strong>Prevent:</strong> isolate resources: give each build its own port, folder, test database or container. What must be shared runs one at a time (<code>resource_group</code> in GitLab; <code>disableConcurrentBuilds()</code> in Jenkins only blocks builds of the same job). Retry conditionally, for infrastructure failures only.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — adding <code>retry: 2</code> to the whole pipeline to "stop the red".</strong> Without <code>when</code>, every kind of failure is retried. Flaky tests vanish from sight, real bugs surface late and cost three times the machine minutes. For a deploy job, automatic reruns can even do something twice. Avoid it: retry infrastructure failures only, and record every rerun.</p></div>

<h3>One page to pin by your desk</h3>
<table>
<thead><tr><th>Card</th><th>First check</th><th>Fix</th><th>Confirm</th><th>Prevent</th></tr></thead>
<tbody>
<tr><td>1 · offline</td><td>offline reason, last contact</td><td>by cause</td><td>waiting job green on the right label/tag</td><td>alerts, two machines per label</td></tr>
<tr><td>2 · disk full</td><td><code>df -h</code> and <code>df -i</code></td><td>group A first</td><td>the failed job runs green</td><td>retention, scheduled cleanup</td></tr>
<tr><td>3 · secret</td><td>401 or 403, the register</td><td>create, replace, test, revoke</td><td>a job using that secret is green</td><td>a register with owners</td></tr>
<tr><td>4 · skew</td><td>what was just upgraded</td><td>return to the green combination</td><td>agent reconnects, failed job green</td><td>pin, trial copy</td></tr>
<tr><td>5 · flaky</td><td>any green run of the same commit</td><td>root cause</td><td>green repeatedly and in parallel</td><td>isolation, conditional retry</td></tr>
</tbody>
</table>

<h3>What if…</h3>
<p><strong>What if two cards apply at once?</strong> A full disk making Jenkins take an agent offline is the clear example. Fix the lower layer first.</p>
<p><strong>What if you cannot see controller logs?</strong> That is not failure. Send someone who can a filled-in note: scope, time, log lines, what you ruled out.</p>
<p><strong>What if the runbook is wrong?</strong> A runbook never rehearsed is only a guess. In the GitLab.com incident of 31/01/2017, several backup mechanisms did not work as expected. Rehearse every card in the lab and correct it right after each real use.</p>

<h3>The attacker's angle: shortcuts while the house burns</h3>
<p>When the pipeline is down and people are pushing, these "quick fixes" open doors to outsiders:</p>
<ul>
<li>Letting the controller build (executors on the built-in node above 0): every build's code runs next to every secret.</li>
<li>Pasting a personal admin token into the pipeline in place of the expired one.</li>
<li>Turning off host key or TLS certificate verification.</li>
<li>Downloading an unknown script "to free disk space" and running it as root.</li>
</ul>
<p>Defence: write a "never do" section into the runbook, and give every temporary change a person and a time for removing it.</p>

<h3>What about cuongthai.com</h3>
<div class="note-ct"><p>cuongthai.com runs neither Jenkins nor GitLab today: Docker images are built on a home machine, the VPS only pulls them, deployment is <code>deploy-nha.sh</code>, and GitHub Actions runs lint and typecheck. Yet this shape of incident really happened: on 18/08/2026 a deploy died halfway with <code>no space left on device</code>, and a weekly disk cleanup job now exists. For one VPS and one person, a one-page runbook file in the repository plus a secret expiry register is enough. No on-call rota or layered alerting yet. Once several people share one CI platform, or customers are waiting, every card needs a clear owner.</p></div>

<h3>How companies do it</h3>
<ul>
<li>Runbooks live in the repository, are reviewed like code, and record the last rehearsal date.</li>
<li>Alerts link straight to the matching card.</li>
<li>Every secret has an owner and a backup person. Tokens belong to a job, not to an employee.</li>
<li>Upgrades happen in announced windows, with a trial copy and a way back.</li>
<li>Interns are often asked to read red jobs and sort them into cards, extend the register, or rewrite a card after an incident. They do not delete data or change permissions on a customer's system on their own.</li>
</ul>

<h3>What the interviewer will ask</h3>
<p><strong>Intern/fresher: "A job stays pending. What do you check?"</strong> Model answer: "I read the waiting reason in the UI. Then whether an online agent or runner matches the label or tags and has a free executor, and whether it is paused, protected-only or out of disk." Follow-up: "The runner page is green; is a dead runner ruled out?" No, online only means contact within 2 hours. Common mistake: "I restart Jenkins".</p>
<p><strong>1–2 years: "The controller disk is 100% full. What do you do?"</strong> Model answer: "Report the scope, look at space and inodes, find the large folders, clean what can be rebuilt first, then trim history by policy; afterwards set retention and an alert." Follow-up: "Why not delete the largest folder?" Because large does not mean disposable. Common mistake: never mentioning backups or running builds.</p>
<p><strong>1–2 years: "A deploy token expired at night. How do you stop it happening again?"</strong> Model answer: "A register with owners, scheduled checks, warnings far enough ahead, and fewer long-lived secrets." Follow-up: "Why create the new one before revoking the old, and when do you reverse that?" Reverse it on a leak. Common mistake: "make the token never expire".</p>
<p><strong>3+ years: "Flaky pipelines have destroyed the team's trust. What do you do?"</strong> Model answer: "Measure first: which failure type, on which machine. Separate infrastructure from code, quarantine with a deadline and an owner, fix root causes, retry only infrastructure failures." Follow-up: "Why is retrying everything dangerous?" It hides real bugs and can repeat a deployment. Common mistake: blaming "bad tests" without numbers.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Add to <code>trieu-chung.json</code> one log line containing <code>ENOSPC</code> and one TypeScript type error of your own. Run <code>node 01-phan-loai.mjs</code>.</li>
<li>In <code>may.json</code>, change <code>offline</code> of <code>agent1</code> to <code>false</code>. Run <code>node 02-may-offline.mjs</code>.</li>
<li>Run <code>node 04-so-han.mjs 2026-12-20T07:30:00+07:00</code>, then fill in the missing owner in <code>bi-mat.json</code>.</li>
<li>In the lab: <code>docker compose stop agent</code>, start a build, fill in the incident note, start the agent again.</li>
</ol><p><strong>Done when:</strong> step 1 gives "thẻ 2 · đĩa đầy" (card 2) and "KHÔNG khớp thẻ nào" (no card) for the two new lines in that order; step 2 turns the <code>label linux</code> row into "CHẠY ĐƯỢC" (can run); step 3 shows "còn 0 ngày" (0 days left) for <code>registry-pull</code>; step 4 has all seven note lines filled and the build completes after the agent returns.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Runbook</span><span class="v">Written steps for one kind of incident.</span></div>
<div class="kv"><span class="k">Offline / stale</span><span class="v">A worker's state according to its last contact.</span></div>
<div class="kv"><span class="k">inode</span><span class="v">One per file; when they run out no new file can be created.</span></div>
<div class="kv"><span class="k">Rotation</span><span class="v">Replacing a secret with a new one and revoking the old.</span></div>
<div class="kv"><span class="k">Version skew</span><span class="v">Parts that must talk to each other are from different generations.</span></div>
<div class="kv"><span class="k">Flaky</span><span class="v">Same code, sometimes passing and sometimes failing.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>First ten minutes: scope, timeline, tell people, keep evidence, know when to escalate.</li>
<li>Offline is a symptom; a green dot in GitLab only means the runner called within 2 hours.</li>
<li>Disk full: check inodes too, clean what can be rebuilt first, never touch secrets or data.</li>
<li>Expired secrets: keep an owned register; on expiry create before revoking, on a leak do the opposite.</li>
<li>Version skew: ask "what was just upgraded", pin and trial first, keep a way back.</li>
<li>Flaky builds: fix the root; auto-retry infrastructure failures only.</li>
</ul>

<a class="link-card" href="https://www.jenkins.io/doc/book/managing/nodes/" target="_blank" rel="noopener">
  <span class="lc-ico">🖥</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Managing Nodes</span><span class="lc-sub">Node monitoring and when a node is taken offline.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/runners/runners_scope/" target="_blank" rel="noopener">
  <span class="lc-ico">🏃</span>
  <span class="lc-body"><span class="lc-title">GitLab — Runner scopes and statuses</span><span class="lc-sub">Definitions of online, offline, stale and never_contacted.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/user/project/deploy_tokens/" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">GitLab — Deploy tokens</span><span class="lc-sub">No expiry by default; 00:00 UTC expiry and notices.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/user/profile/personal_access_tokens/" target="_blank" rel="noopener">
  <span class="lc-ico">⏳</span>
  <span class="lc-body"><span class="lc-title">GitLab — Personal access tokens</span><span class="lc-sub">Required expiry date, default maximum and advance notices.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/platform-information/support-policy-java/" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Java Support Policy</span><span class="lc-sub">Which Java versions run controllers and agents.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/runner/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">GitLab Runner</span><span class="lc-sub">Version compatibility advice for runner and GitLab.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Codecov — Security update 2021</span><span class="lc-sub">Why all CI secrets had to be rotated.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.4 · Runbook sự cố CI</span>
<h2>Sự cố CI lặp lại theo vài khuôn quen: có sẵn tờ hướng dẫn thì bạn kiểm trước, sửa sau, thay vì đoán</h2>
<p class="lead">Bài này trả lời: agent mất kết nối, đĩa đầy, bí mật hết hạn, phiên bản lệch, build chập chờn thì làm gì trước, làm gì sau. Học xong bạn có năm thẻ runbook (sổ tay xử lý sự cố), mỗi thẻ gồm triệu chứng, lệnh kiểm chỉ đọc, cách chữa, cách xác nhận và cách chặn tái phát.</p>

<p>Tình huống tuần đầu OJT (thực tập tại doanh nghiệp): 8 giờ sáng, nhóm nhắn "pipeline đứng hết rồi, không ai deploy được". Người hướng dẫn đang họp. Bạn không cần biết mọi thứ. Bạn cần biết nhìn vào đâu, cái gì được phép làm, và khi nào phải gọi người.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-10-1-nguyen-tac">Debug có phương pháp 10.1</a>: trên hệ thống thật thì chỉ đọc trước, không sửa bừa. <a href="/courses/linux-bash/learn?lessonSlug=lnx-10-1-dia-day">Linux 10.1</a> và <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-4-day-dia">Deploy VPS 8.4</a> đã dạy tìm thứ làm đầy đĩa. <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-5-xoay-bi-mat">Deploy VPS 4.5</a> đã dạy xoay bí mật, <a href="/courses/testing/learn?lessonSlug=tst-8-3-flaky">Testing 8.3</a> đã dạy sửa test chập chờn. <a href="/courses/github-actions/learn?lessonSlug=ga-15-4-van-hanh-pipeline">GitHub Actions 15.4</a> đã dạy đọc CI đỏ từ ngoài vào trong và vì sao retry tự động che mất lỗi. Bài này chỉ nói phần riêng của nền CI: Jenkins và GitLab.</p></div>
<p>Trong khoá này, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-2-co-gian">bài 10.2</a> đã nói cách phòng đĩa đầy do cache, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-3-giam-sat">bài 10.3</a> đã đo test chập chờn qua lịch sử. Bài này là lúc chuông <em>đã</em> reo.</p>
<p>Cần có: Node 22 trở lên, <code>bash</code>, <code>openssl</code>, <code>curl</code>, <code>jq</code>, JDK 21 (cho một thử nghiệm), và lab ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a> cho các lệnh Docker. Trên Windows, chạy trong WSL (Linux bên trong Windows). Tạo thư mục <code>jgc-lab/b104</code> và đặt mọi tệp của bài vào đó.</p>

<h3>Liên tưởng: phiếu cấp cứu ở phòng khám</h3>
<p>Y tá trực không chẩn đoán bằng trí nhớ. Họ có phiếu: đo gì trước, dấu hiệu nào phải gọi bác sĩ ngay. Runbook là tờ phiếu đó cho hệ thống. Nó không thay đầu óc, nhưng giữ cho bạn khỏi bỏ bước lúc đang hoảng. Mỗi thẻ trong bài có đúng năm ô:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Ô 1</span><span class="lz-t">Triệu chứng</span><span class="lz-d">Bạn nhìn thấy gì: dòng log, trạng thái trên giao diện.</span></div>
<div class="lz-step"><span class="lz-k">Ô 2</span><span class="lz-t">Kiểm (chỉ đọc)</span><span class="lz-d">Lệnh và trang không làm thay đổi gì.</span></div>
<div class="lz-step"><span class="lz-k">Ô 3</span><span class="lz-t">Chữa</span><span class="lz-d">Việc nhỏ nhất làm hết bệnh, và ai được phép làm.</span></div>
<div class="lz-step"><span class="lz-k">Ô 4</span><span class="lz-t">Xác nhận</span><span class="lz-d">Một job thật chạy xanh, không phải "trông có vẻ ổn".</span></div>
<div class="lz-step"><span class="lz-k">Ô 5</span><span class="lz-t">Chặn tái phát</span><span class="lz-d">Cảnh báo, lịch, hoặc một dòng cấu hình.</span></div>
</div>

<h3>Mười phút đầu, trước khi mở thẻ nào</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Phạm vi</div><div class="lz-nsub">Một job, một project, hay mọi project? Mọi project cùng đỏ thì nghi thứ dùng chung.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Mốc thời gian</div><div class="lz-nsub">Lần xanh cuối lúc nào? Từ đó tới giờ có gì đổi: mã, cấu hình, nâng cấp, ngày hết hạn?</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Báo tin</div><div class="lz-nsub">Một tin ngắn cho nhóm: thấy gì, đang kiểm gì, mấy giờ báo lại.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Giữ bằng chứng</div><div class="lz-nsub">Chép log và trạng thái trước khi khởi động lại hay dọn.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Gọi người</div><div class="lz-nsub">Dính production, nghi lộ bí mật, hoặc cần quyền bạn không có: gọi ngay, đừng tự xoay.</div></div></div>
</div>
<p>Mẫu ghi chép sự cố. Điền ngay trong lúc làm, đừng đợi xong:</p>
<pre><code class="language-text">Sự cố:      (một câu)
Bắt đầu:    giờ phát hiện / lần xanh cuối
Phạm vi:    job nào, project nào, có chạm production không
Đã kiểm:    lệnh hoặc trang, thấy gì
Đã làm:     việc gì, ai làm, lúc mấy giờ
Xác nhận:   job nào chạy xanh lại
Còn lại:    việc chặn tái phát, ai nhận, hạn nào</code></pre>
<p>Cách điều phối một sự cố lớn (vai trò, mức nghiêm trọng, báo cáo sau sự cố) sẽ học kỹ ở khoá <a href="/courses/incident-response">Incident Response</a>.</p>

<h3>Chạy thử: từ dòng log tới đúng thẻ</h3>
<p>Dữ liệu giả, tệp <code>trieu-chung.json</code>:</p>
<pre><code class="language-json">[
  { "job": "labflow-test #41", "log": "Still waiting to schedule task&#92;n'agent1' is offline" },
  { "job": "build-image 5512", "log": "write /app/.next/cache: no space left on device" },
  { "job": "deploy-staging 5520", "log": "remote: HTTP Basic: Access denied" },
  { "job": "labflow-test #42", "log": "java.lang.UnsupportedClassVersionError: class file version 69.0" },
  { "job": "test 5531", "log": "Error: listen EADDRINUSE: address already in use :::3000" },
  { "job": "test 5533", "log": "AssertionError: expected 409, got 201" }
]</code></pre>
<p>Tệp <code>01-phan-loai.mjs</code> là bảng tra "thấy chữ này thì mở thẻ kia":</p>
<pre><code class="language-javascript">// Đọc vài dòng log và chỉ ra nên mở THẺ nào của runbook. Quy tắc là của bài, không phải của Jenkins hay GitLab
import fs from 'node:fs';
const THE = [
  ['1 · agent/runner offline', /is offline|no matching runners|doesn't have any runner|Still waiting to schedule/i],
  ['2 · đĩa đầy', /no space left on device|ENOSPC|Disk quota exceeded/i],
  ['3 · bí mật hết hạn/bị từ chối', /Access denied|401 Unauthorized|Permission denied &#92;(publickey&#92;)|certificate has expired/i],
  ['4 · lệch phiên bản', /UnsupportedClassVersionError|NoSuchMethodError|Failed to load|runner_unsupported/i],
  ['5 · chập chờn (nghi ngờ)', /EADDRINUSE|ETIMEDOUT|ECONNRESET/i],
];
const ds = JSON.parse(fs.readFileSync(new URL('trieu-chung.json', import.meta.url), 'utf8'));
for (const { job, log } of ds) {
  const the = THE.find(([, mau]) =&gt; mau.test(log));
  console.log(&#96;&#36;{job.padEnd(20)} -&gt; &#36;{the ? 'thẻ ' + the[0] : 'KHÔNG khớp thẻ nào: đọc log, rất có thể là lỗi code'}&#96;);
}</code></pre>
<p>Chạy <code>node 01-phan-loai.mjs</code>:</p>
<div class="out">labflow-test #41     -&gt; thẻ 1 · agent/runner offline
build-image 5512     -&gt; thẻ 2 · đĩa đầy
deploy-staging 5520  -&gt; thẻ 3 · bí mật hết hạn/bị từ chối
labflow-test #42     -&gt; thẻ 4 · lệch phiên bản
test 5531            -&gt; thẻ 5 · chập chờn (nghi ngờ)
test 5533            -&gt; KHÔNG khớp thẻ nào: đọc log, rất có thể là lỗi code</div>
<p>Dòng cuối quan trọng nhất: một assertion (câu khẳng định trong test) sai không thuộc thẻ nào. Đó là mã của bạn đang làm đúng việc của CI. Đừng đổ cho hạ tầng.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "cứ khởi động lại là xong".</strong> Khởi động lại Jenkins hay runner có thể làm triệu chứng biến mất, cùng với bằng chứng. Build đang chạy có thể hỏng theo. Tuần sau sự cố quay lại và bạn vẫn không biết gì. Cách tránh: chép log và trạng thái trước, và chỉ khởi động lại khi bạn nói được nó chữa cái gì.</p></div>

<h3>Thẻ 1: agent hoặc runner offline</h3>
<p><strong>Offline</strong> (mất liên lạc) giống tài xế tắt máy bộ đàm: tổng đài vẫn nhận cuốc, nhưng không có ai chở. <strong>Triệu chứng:</strong> Jenkins hiện <em>Still waiting to schedule task</em> (vẫn chờ xếp việc), GitLab để job ở <em>pending</em> hoặc <em>stuck</em> (kẹt). Chữ "offline" mới là nửa câu chuyện. Phải hỏi tiếp: <strong>vì sao</strong>.</p>
<p><strong>Kiểm (chỉ đọc):</strong></p>
<table>
<thead><tr><th>Kiểm</th><th>Jenkins</th><th>GitLab</th></tr></thead>
<tbody>
<tr><td>Xem ở đâu</td><td>Manage Jenkins → Nodes → node → log</td><td>Settings → CI/CD → Runners</td></tr>
<tr><td>Có người cố ý tắt?</td><td>node bị đánh dấu tạm offline, có ghi lý do</td><td>runner bị tạm dừng (paused)</td></tr>
<tr><td>Máy tự bị loại?</td><td>giám sát node: đĩa, chỗ tạm, swap, đồng hồ, độ trễ vượt ngưỡng</td><td>xem log của tiến trình runner</td></tr>
<tr><td>Nguyên nhân hay gặp khác</td><td>máy tắt, mạng đứt, khoá SSH hay host key đổi, Java không hợp</td><td>tiến trình dừng, mạng, token bị xoá, tag không khớp</td></tr>
</tbody>
</table>
<p>Theo tài liệu Jenkins, một node bị đưa offline khi một trong các giá trị giám sát (dung lượng đĩa, chỗ tạm, swap, đồng hồ, thời gian phản hồi) ra ngoài ngưỡng. Vì vậy "agent offline" nhiều khi thật ra là Thẻ 2.</p>
<p>GitLab có một chỗ dễ lừa người mới. Theo tài liệu, runner được coi là <code>online</code> nếu đã liên lạc <strong>trong 2 giờ</strong> gần nhất, <code>offline</code> khi im hơn 2 giờ, <code>stale</code> (bỏ hoang) khi im hơn 7 ngày, và <code>never_contacted</code> khi chưa gọi lần nào (tạo quá 7 ngày mà chưa gọi thì cũng bị coi là <code>stale</code>; mô phỏng dưới bỏ qua trường hợp này). Thử bằng dữ liệu giả, tệp <code>may.json</code> (các trường của Jenkins đặt tên giống API <code>/computer/api/json</code>, giá trị là bịa):</p>
<pre><code class="language-json">{
  "computer": [
    { "displayName": "Built-In Node", "offline": false, "temporarilyOffline": false, "numExecutors": 0, "offlineCauseReason": "", "assignedLabels": [{ "name": "built-in" }] },
    { "displayName": "agent1", "offline": true, "temporarilyOffline": false, "numExecutors": 1, "offlineCauseReason": "Disk space is below threshold", "assignedLabels": [{ "name": "agent1" }, { "name": "linux" }] },
    { "displayName": "agent2", "offline": true, "temporarilyOffline": true, "numExecutors": 1, "offlineCauseReason": "bảo trì, hỏi đội CI", "assignedLabels": [{ "name": "agent2" }, { "name": "docker" }] }
  ],
  "runners": [
    { "name": "jgc-lab-mac", "contacted_at": "2026-12-09T01:20:00Z" },
    { "name": "build-nha", "contacted_at": "2026-12-08T19:00:00Z" },
    { "name": "may-cu", "contacted_at": "2026-11-20T08:00:00Z" },
    { "name": "vua-tao", "contacted_at": null }
  ]
}</code></pre>
<pre><code class="language-javascript">// MÔ PHỎNG: đọc dữ liệu GIẢ về node Jenkins và runner GitLab, rồi nói build nào còn chỗ chạy
import fs from 'node:fs';
console.log('MÔ PHỎNG (không phải Jenkins hay GitLab thật) — ngưỡng trạng thái theo docs.gitlab.com/ci/runners/runners_scope');
const { computer, runners } = JSON.parse(fs.readFileSync(new URL('may.json', import.meta.url), 'utf8'));

console.log('== Jenkins: ai nhận được label nào');
for (const label of ['linux', 'docker', 'built-in']) {
  const co = computer.filter((c) =&gt; c.assignedLabels.some((l) =&gt; l.name === label));
  const ranh = co.filter((c) =&gt; !c.offline &amp;&amp; c.numExecutors &gt; 0);
  const lyDo = co.map((c) =&gt; {
    if (c.temporarilyOffline) return &#96;&#36;{c.displayName}: người đánh dấu tạm nghỉ (&#36;{c.offlineCauseReason})&#96;;
    if (c.offline) return &#96;&#36;{c.displayName}: offline (&#36;{c.offlineCauseReason})&#96;;
    return &#96;&#36;{c.displayName}: online, &#36;{c.numExecutors} executor&#96;;
  });
  console.log(&#96;label &#36;{label.padEnd(8)} &#36;{ranh.length ? 'CHẠY ĐƯỢC' : 'XẾP HÀNG '} | &#36;{lyDo.join('; ')}&#96;);
}

// "Bây giờ" được cố định để kết quả không đổi theo ngày chạy
const BAY_GIO = Date.parse('2026-12-09T02:00:00Z');
const GIO = 3600 * 1000;
function trangThai(r) {
  if (!r.contacted_at) return 'never_contacted';
  const im = BAY_GIO - Date.parse(r.contacted_at);
  if (im &gt; 7 * 24 * GIO) return 'stale';
  return im &gt; 2 * GIO ? 'offline' : 'online';
}
console.log('== GitLab: trạng thái hiện trên trang Runners (giờ giả định 02:00 UTC 09/12/2026)');
for (const r of runners) {
  const phut = r.contacted_at ? &#96;&#36;{Math.round((BAY_GIO - Date.parse(r.contacted_at)) / 60000)} phút&#96; : '—';
  console.log(&#96;&#36;{r.name.padEnd(12)} im lặng: &#36;{phut.padEnd(11)} -&gt; &#36;{trangThai(r)}&#96;);
}</code></pre>
<p>Chạy <code>node 02-may-offline.mjs</code>:</p>
<div class="out">MÔ PHỎNG (không phải Jenkins hay GitLab thật) — ngưỡng trạng thái theo docs.gitlab.com/ci/runners/runners_scope
== Jenkins: ai nhận được label nào
label linux    XẾP HÀNG  | agent1: offline (Disk space is below threshold)
label docker   XẾP HÀNG  | agent2: người đánh dấu tạm nghỉ (bảo trì, hỏi đội CI)
label built-in XẾP HÀNG  | Built-In Node: online, 0 executor
== GitLab: trạng thái hiện trên trang Runners (giờ giả định 02:00 UTC 09/12/2026)
jgc-lab-mac  im lặng: 40 phút     -&gt; online
build-nha    im lặng: 420 phút    -&gt; offline
may-cu       im lặng: 27000 phút  -&gt; stale
vua-tao      im lặng: —           -&gt; never_contacted</div>
<p>Ba label đều xếp hàng vì ba lý do khác nhau: máy bị loại vì đĩa, người cố ý cho nghỉ, và controller được đặt 0 executor (đúng ý đồ). Còn <code>jgc-lab-mac</code> im 40 phút mà vẫn hiện <code>online</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chấm xanh "online" nghĩa là runner đang sống.</strong> Nó chỉ nói runner đã gọi về trong 2 giờ qua. Runner vừa chết 30 phút trước vẫn xanh. Cách tránh: xem mốc liên lạc cuối trên trang runner, và kiểm tiến trình trên chính máy đó.</p></div>
<p>Tái hiện trên lab của bạn (đứng trong <code>jgc-lab/lab</code>):</p>
<pre><code class="language-bash">docker compose stop agent          # gây sự cố: tắt agent Jenkins
# bấm Build Now ở job labflow-test, đọc lý do chờ
docker compose logs --tail 50 agent
docker compose start agent
docker compose stop runner         # gây sự cố phía GitLab, rồi chạy một pipeline
docker compose start runner
docker compose exec runner gitlab-runner verify
docker compose exec runner gitlab-runner list</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không dùng Docker cho khoá này, không có Jenkins và GitLab Runner) — trên máy bạn, cần thấy:</strong> khi agent tắt, build nằm trong hàng đợi và Jenkins nêu lý do; bật lại thì build chạy (nếu agent không tự nối, mở trang node và khởi chạy lại). Khi runner tắt, job nằm <em>pending</em> dù trang runner có thể vẫn xanh một lúc. <code>verify</code> kiểm runner gọi được GitLab, nhưng theo tài liệu <em>không</em> kiểm dịch vụ runner có đang dùng nó không. <strong>Đạt khi:</strong> cả build Jenkins lẫn pipeline đang chờ đều chạy tiếp sau khi bật lại.</p></div>
<p><strong>Chữa</strong> theo nguyên nhân: bật lại tiến trình; dọn đĩa; dán host key mới (bài 0.1 đã gặp: tạo lại container agent là khoá đổi). Đừng chọn "không kiểm host key" cho nhanh.</p>
<p><strong>Xác nhận:</strong> job đang chờ chạy xanh trên đúng label (Jenkins) hoặc tag (GitLab). Node hiện online thôi thì chưa đủ.</p>
<p><strong>Chặn tái phát:</strong> cảnh báo khi số executor online về 0, và mỗi label quan trọng có ít nhất hai máy. Cách agent nối vào đã học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-2-controller-agent">bài 1.2</a>, tag của runner ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-3-runner">bài 6.3</a>.</p>

<h3>Thẻ 2: đĩa đầy</h3>
<p><strong>Triệu chứng:</strong> <code>no space left on device</code>, hoặc node tự offline. <strong>Kiểm:</strong> đĩa có hai thứ có thể cạn là dung lượng và <strong>inode</strong> (thẻ chỉ mục, mỗi tệp tốn một cái). Còn chỗ mà hết inode vẫn không tạo được tệp.</p>
<pre><code class="language-bash">docker compose exec jenkins df -h /var/jenkins_home
docker compose exec jenkins df -i /var/jenkins_home
docker compose exec jenkins sh -c 'du -sh /var/jenkins_home/* | sort -h | tail -8'
docker compose exec agent df -h /home/jenkins/agent
# xem workspace của từng job trên agent, nhỏ trước lớn sau
docker compose exec agent sh -c 'du -sh /home/jenkins/agent/workspace/* | sort -h'
docker system df</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không dùng Docker cho khoá này) — trên máy bạn, cần thấy:</strong> cột phần trăm đã dùng của dung lượng và của inode; danh sách thư mục lớn nhất xếp tăng dần; dung lượng workspace của từng job trên agent (lab đặt built-in node 0 executor nên workspace của build nằm ở agent, không ở controller); bảng của Docker tách ảnh, container, volume, cache build. <strong>Đạt khi:</strong> bạn nói được thư mục nào lớn nhất và nó thuộc nhóm nào bên dưới.</p></div>
<p><strong>Chữa:</strong> không xoá theo kích thước. Xoá theo câu hỏi "mất thứ này thì dựng lại được không?".</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">A · tạo lại được</span><span class="lz-v">workspace (thư mục làm việc của build), cache gói, ảnh Docker kéo lại được. Xoá trước, khi không build nào đang dùng.</span></div>
<div class="lz-layer"><span class="lz-k">B · lịch sử</span><span class="lz-v">build cũ, artifact. Cắt theo chính sách giữ đã thống nhất.</span></div>
<div class="lz-layer"><span class="lz-k">C · không đụng</span><span class="lz-v">secrets, credentials.xml, cấu hình job, volume cơ sở dữ liệu.</span></div>
<div class="lz-layer"><span class="lz-k">? · lạ</span><span class="lz-v">Không biết là gì thì hỏi. Không đoán.</span></div>
</div>
<p>Tệp <code>03-ke-hoach-dia.mjs</code> dựng một JENKINS_HOME giả rồi xếp nhóm. Thư mục <code>jobs</code> trộn hai nhóm: <code>jobs/*/builds</code> là lịch sử (B), còn <code>jobs/*/config.xml</code> là cấu hình job (C). Vì vậy không bao giờ cắt hay xoá cả <code>jobs/</code>. Mặc định nó chỉ in (dry run: chạy thử, không đụng gì):</p>
<pre><code class="language-javascript">// Dựng một JENKINS_HOME GIẢ trong thư mục nháp, đo từng phần, rồi xếp theo "xoá được tới đâu". KHÔNG xoá gì ngoài --xoa-workspace
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const GOC = path.join(path.dirname(fileURLToPath(import.meta.url)), 'nha-gia');
const tep = (p, kb) =&gt; {
  fs.mkdirSync(path.dirname(path.join(GOC, p)), { recursive: true });
  fs.writeFileSync(path.join(GOC, p), Buffer.alloc(kb * 1024));
};
fs.rmSync(GOC, { recursive: true, force: true });
tep('workspace/labflow-test/node_modules/goi.bin', 900);
tep('caches/npm/cacache.bin', 600);
tep('jobs/labflow-test/builds/1/log', 300);
tep('jobs/labflow-test/builds/2/log', 320);
tep('jobs/labflow-test/config.xml', 4);
tep('secrets/master.key', 1);
tep('credentials.xml', 3);
tep('la-lung/dump.bin', 200);

const kich = (p) =&gt; (fs.statSync(p).isDirectory()
  ? fs.readdirSync(p).reduce((s, c) =&gt; s + kich(path.join(p, c)), 0)
  : fs.statSync(p).size);
const LUAT = [
  [/^(workspace|caches)$/, 'A', 'tạo lại được: xoá trước, khi không build nào dùng'],
  [/^jobs&#92;/&#92;*&#92;/builds$/, 'B', 'lịch sử build: chỉ cắt bản cũ theo chính sách giữ'],
  [/^(secrets|credentials&#92;.xml|jobs&#92;/&#92;*&#92;/config&#92;.xml)$/, 'C', 'KHÔNG đụng'],
];
// jobs/ trộn hai nhóm nên không xếp cả thư mục: tách từng phần bên trong mỗi job
const phan = {};
const cong = (ten, p) =&gt; { phan[ten] = (phan[ten] ?? 0) + kich(p); };
for (const ten of fs.readdirSync(GOC)) {
  if (ten !== 'jobs') { cong(ten, path.join(GOC, ten)); continue; }
  for (const job of fs.readdirSync(path.join(GOC, ten)))
    for (const con of fs.readdirSync(path.join(GOC, ten, job))) cong(&#96;jobs/*/&#36;{con}&#96;, path.join(GOC, ten, job, con));
}
const bang = Object.entries(phan).map(([ten, byte]) =&gt; {
  const [, nhom, viec] = LUAT.find(([m]) =&gt; m.test(ten)) ?? [null, '?', 'lạ: hỏi trước, không đoán'];
  return { ten, kb: Math.round(byte / 1024), nhom, viec };
}).sort((a, b) =&gt; a.nhom.localeCompare(b.nhom) || b.kb - a.kb);
for (const d of bang) console.log(&#96;&#36;{d.nhom}  &#36;{d.ten.padEnd(19)} &#36;{String(d.kb).padStart(5)} KiB  &#36;{d.viec}&#96;);
const tong = bang.reduce((s, d) =&gt; s + d.kb, 0);
const nhomA = bang.filter((d) =&gt; d.nhom === 'A');
const lay = nhomA.reduce((s, d) =&gt; s + d.kb, 0);
console.log(&#96;Tổng &#36;{tong} KiB; riêng nhóm A trả lại được &#36;{lay} KiB&#96;);

if (process.argv.includes('--xoa-workspace')) {
  fs.rmSync(path.join(GOC, 'workspace'), { recursive: true, force: true });
  console.log(&#96;Đã xoá workspace trong thư mục GIẢ, còn &#36;{Math.round(kich(GOC) / 1024)} KiB&#96;);
} else {
  console.log('Chạy thử (dry run): chưa xoá gì. Thêm --xoa-workspace để xoá trong thư mục giả');
}</code></pre>
<p>Chạy <code>node 03-ke-hoach-dia.mjs</code>:</p>
<div class="out">?  la-lung               200 KiB  lạ: hỏi trước, không đoán
A  workspace             900 KiB  tạo lại được: xoá trước, khi không build nào dùng
A  caches                600 KiB  tạo lại được: xoá trước, khi không build nào dùng
B  jobs/*/builds         620 KiB  lịch sử build: chỉ cắt bản cũ theo chính sách giữ
C  jobs/*/config.xml       4 KiB  KHÔNG đụng
C  credentials.xml         3 KiB  KHÔNG đụng
C  secrets                 1 KiB  KHÔNG đụng
Tổng 2328 KiB; riêng nhóm A trả lại được 1500 KiB
Chạy thử (dry run): chưa xoá gì. Thêm --xoa-workspace để xoá trong thư mục giả</div>
<p><code>la-lung</code> đứng đầu với dấu hỏi: chương trình không biết nó là gì nên không đề nghị xoá. Chỉ khi chắc, thêm <code>--xoa-workspace</code> (vẫn chỉ trong thư mục giả):</p>
<div class="out">?  la-lung               200 KiB  lạ: hỏi trước, không đoán
A  workspace             900 KiB  tạo lại được: xoá trước, khi không build nào dùng
A  caches                600 KiB  tạo lại được: xoá trước, khi không build nào dùng
B  jobs/*/builds         620 KiB  lịch sử build: chỉ cắt bản cũ theo chính sách giữ
C  jobs/*/config.xml       4 KiB  KHÔNG đụng
C  credentials.xml         3 KiB  KHÔNG đụng
C  secrets                 1 KiB  KHÔNG đụng
Tổng 2328 KiB; riêng nhóm A trả lại được 1500 KiB
Đã xoá workspace trong thư mục GIẢ, còn 1428 KiB</div>
<p><strong>Dọn thật một workspace trên agent</strong> (nhóm A). Thư mục giả ở trên chỉ để tập phân nhóm; trên lab làm theo thứ tự này:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Chặn build mới</span><span class="lz-d">Manage Jenkins → Nodes → node agent → đánh dấu tạm offline, ghi lý do.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Chờ build đang chạy</span><span class="lz-d">Tạm offline không dừng build đã chạy. Đợi tới khi mọi executor của node rảnh.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Xoá đúng thư mục</span><span class="lz-d">Xem tên trước, rồi xoá workspace của đúng job đó.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Mở lại node</span><span class="lz-d">Đưa node online, rồi sang ô Xác nhận.</span></div>
</div>
<p>Lệnh cho bước 3, ví dụ với job <code>labflow-test</code>. Cạnh nó có thể có thư mục tên đuôi <code>@tmp</code> hoặc <code>@2</code>; thư mục nào cần xoá thì ghi đủ tên từng cái.</p>
<pre><code class="language-bash"># xem đúng tên trước khi xoá
docker compose exec agent sh -c 'ls -ld /home/jenkins/agent/workspace/*'
# chỉ chạy khi node đã tạm offline và không còn build nào đang chạy trên nó
# xoá đúng workspace của một job, không dùng dấu *
docker compose exec agent sh -c 'rm -rf -- /home/jenkins/agent/workspace/labflow-test'
docker compose exec agent df -h /home/jenkins/agent</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không dùng Docker cho khoá này) — trên máy bạn, cần thấy:</strong> trước khi xoá có thư mục <code>labflow-test</code> trong danh sách; sau khi xoá, phần đĩa đã dùng không tăng so với trước (nếu workspace lớn thì giảm thấy rõ). <strong>Đạt khi:</strong> node online lại và job <code>labflow-test</code> tự lấy lại mã, chạy xanh.</p></div>
<p><strong>Xác nhận:</strong> chạy lại đúng job đã hỏng. <strong>Chặn tái phát:</strong> <code>buildDiscarder</code> (tự bỏ build cũ) trong Jenkinsfile, <code>expire_in</code> (hạn tự xoá) cho artifact GitLab, dọn cache theo lịch. Với runner Docker, GitLab có script <code>clear-docker-cache</code> để xoá container và volume thừa do runner tạo; theo tài liệu nó <em>không</em> xoá ảnh. Chi tiết dọn ở bài 10.2.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chạy ngay <code>docker system prune -a --volumes</code> trên máy đang cháy.</strong> Lệnh này nhắm vào nhiều thứ không dùng cùng lúc, và với <code>--volumes</code> thì xoá cả volume ẩn danh không container nào đang dùng, nơi có thể đang chứa dữ liệu. Máy CI dùng chung với dịch vụ khác càng nguy hiểm. Cách tránh: đọc <code>docker system df</code> trước, dọn từng loại, không đụng volume khi chưa biết trong đó có gì. Từng cờ làm gì đã bóc ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-2-co-gian">bài 10.2</a>.</p></div>

<h3>Thẻ 3: bí mật hết hạn</h3>
<p><strong>Triệu chứng</strong> hay đến bất ngờ: hôm qua xanh, hôm nay <code>Access denied</code>, <code>401 Unauthorized</code>, <code>Permission denied (publickey)</code> hay <code>certificate has expired</code>, mà không ai đổi mã. Giống thẻ gửi xe hết tháng: xe vẫn vậy, cổng không mở.</p>
<div class="kv-grid">
<div class="kv"><span class="k">Access token GitLab (cá nhân, project, group)</span><span class="v">Mặc định phải có ngày hết hạn, tối đa mặc định 365 ngày. Quản trị viên có thể đổi quy định.</span></div>
<div class="kv"><span class="k">Deploy token (token riêng cho việc kéo/đẩy repo, registry, package; tạo ở cấp project hoặc group)</span><span class="v">Mặc định không hết hạn; đặt hạn là tuỳ chọn.</span></div>
<div class="kv"><span class="k">Giờ chết</span><span class="v">00:00 UTC của ngày hết hạn, tức 07:00 sáng giờ Việt Nam.</span></div>
<div class="kv"><span class="k">Thư báo trước</span><span class="v">Với access token cá nhân và project, tài liệu nói GitLab gửi email trước 7 ngày; các bản mới thêm mốc 30 và 60 ngày. Thư cho deploy token mới có sau và còn nằm sau cờ tính năng (công tắc bật/tắt) tắt sẵn. Đừng chỉ trông vào thư.</span></div>
</div>
<p>Jenkins chỉ <em>cất</em> credential. Đừng trông vào nó để biết ngày hết hạn của một chuỗi do nơi khác cấp. Vì vậy đội cần một <strong>sổ hạn</strong>: tên, nơi dùng, người giữ, ngày hết. Không bao giờ ghi giá trị. Tệp <code>bi-mat.json</code> (giả):</p>
<pre><code class="language-json">[
  { "ten": "gitlab-labflow-read", "loai": "deploy token", "o_dau": "Jenkins credentials", "chu": "an", "het_han": null },
  { "ten": "release-bot", "loai": "project access token", "o_dau": "GitLab CI variable", "chu": "binh", "het_han": "2026-12-09" },
  { "ten": "registry-pull", "loai": "deploy token", "o_dau": "VPS", "chu": "", "het_han": "2026-12-21" },
  { "ten": "tls-staging", "loai": "chứng chỉ TLS", "o_dau": "nginx staging", "chu": "chi", "het_han": "2027-02-20" }
]</code></pre>
<pre><code class="language-javascript">// Sổ hạn bí mật: chỉ chứa TÊN, nơi dùng, người giữ và ngày hết hạn. Không bao giờ chứa giá trị
import fs from 'node:fs';
const ds = JSON.parse(fs.readFileSync(new URL('bi-mat.json', import.meta.url), 'utf8'));
// Giờ cố định để chạy lại vẫn ra cùng kết quả: 07:30 sáng 09/12/2026 giờ Việt Nam
const BAY_GIO = Date.parse(process.argv[2] ?? '2026-12-09T07:30:00+07:00');
const NGAY = 86400 * 1000;
for (const b of ds) {
  let muc;
  let chu = '';
  if (!b.het_han) {
    muc = 'KHÔNG HẠN';
    chu = 'không tự chết, nhưng lộ thì sống mãi: đặt lịch xoay';
  } else {
    // Token truy cập và deploy token của GitLab hết hạn lúc 00:00 UTC của ngày ghi
    const con = (Date.parse(&#96;&#36;{b.het_han}T00:00:00Z&#96;) - BAY_GIO) / NGAY;
    muc = con &lt;= 0 ? 'ĐÃ CHẾT' : con &lt;= 14 ? 'ĐỔI NGAY' : con &lt;= 90 ? 'LÊN LỊCH' : 'ỔN';
    chu = con &lt;= 0 ? &#96;hết hạn từ 00:00 UTC &#36;{b.het_han}&#96; : &#96;còn &#36;{Math.floor(con)} ngày&#96;;
  }
  console.log(&#96;&#36;{muc.padEnd(10)} &#36;{b.ten.padEnd(20)} &#36;{b.o_dau.padEnd(19)} giữ: &#36;{(b.chu || '??? KHÔNG AI').padEnd(12)} &#36;{chu}&#96;);
}</code></pre>
<p>Chạy <code>node 04-so-han.mjs</code>:</p>
<div class="out">KHÔNG HẠN  gitlab-labflow-read  Jenkins credentials giữ: an           không tự chết, nhưng lộ thì sống mãi: đặt lịch xoay
ĐÃ CHẾT    release-bot          GitLab CI variable  giữ: binh         hết hạn từ 00:00 UTC 2026-12-09
ĐỔI NGAY   registry-pull        VPS                 giữ: ??? KHÔNG AI còn 11 ngày
LÊN LỊCH   tls-staging          nginx staging       giữ: chi          còn 72 ngày</div>
<p>7 giờ 30 sáng ngày 09/12, <code>release-bot</code> ghi hạn 09/12 đã chết được nửa tiếng. <code>registry-pull</code> còn 11 ngày và không có người giữ: đó là sự cố tương lai đã hẹn ngày.</p>
<p>Chứng chỉ TLS (giấy chứng nhận của HTTPS) thì hỏi thẳng được bằng <code>openssl</code>. Tệp <code>05-chung-chi.sh</code> tự tạo chứng chỉ thử còn 10 ngày:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Tạo chứng chỉ THỬ còn 10 ngày trong thư mục nháp, rồi hỏi openssl khi nào nó chết
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p tam
trap 'rm -rf tam' EXIT
# rsa:2048 chạy được cả với OpenSSL lẫn LibreSSL (openssl có sẵn của macOS)
openssl req -x509 -newkey rsa:2048 -nodes -days 10 -subj '/CN=staging.labflow.test' &#92;
  -keyout tam/khoa.pem -out tam/cc.pem 2&gt;tam/loi.txt || { cat tam/loi.txt &gt;&amp;2; exit 1; }
openssl x509 -in tam/cc.pem -noout -subject -enddate
for ngay in 7 14; do
  if openssl x509 -in tam/cc.pem -noout -checkend $((ngay * 86400)) &gt;/dev/null; then
    echo "checkend $ngay ngày: còn hạn"
  else
    echo "checkend $ngay ngày: SẼ HẾT HẠN trong khoảng đó"
  fi
done</code></pre>
<p>Chạy <code>bash 05-chung-chi.sh</code> (một lần chạy; ngày in ra phụ thuộc lúc bạn chạy):</p>
<div class="out">subject=CN=staging.labflow.test
notAfter=Dec 19 02:03:03 2026 GMT
checkend 7 ngày: còn hạn
checkend 14 ngày: SẼ HẾT HẠN trong khoảng đó</div>
<p>Với access token cá nhân của GitLab, API có đường <code>/personal_access_tokens/self</code> để token tự hỏi về mình. Trang API chỉ mô tả đường này cho token cá nhân, nên đừng mặc định nó đúng với loại token khác. Tệp <code>hoi-han-token.sh</code> (cần <code>chmod +x</code>):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Hỏi GitLab: token đang dùng còn sống không, hết hạn ngày nào. KHÔNG in giá trị token
# Cần: GITLAB_URL, GITLAB_TOKEN; công cụ curl và jq
set -euo pipefail
: "&#36;{GITLAB_URL:?}" "&#36;{GITLAB_TOKEN:?}"
tmp=$(mktemp -d "&#36;{TMPDIR:-/tmp}/han-XXXXXX")
trap 'rm -rf "$tmp"' EXIT
ma=$(printf 'PRIVATE-TOKEN: %s&#92;n' "$GITLAB_TOKEN" |
  curl -sS --max-time 20 -H @- -o "$tmp/tra-loi" -w '%{http_code}' &#92;
    "$GITLAB_URL/api/v4/personal_access_tokens/self")
case "$ma" in
  200) jq -r '"sống: &#92;(.name) · hết hạn: &#92;(.expires_at // "không đặt") · quyền: &#92;(.scopes | join(","))"' "$tmp/tra-loi" ;;
  401) echo "401: token sai, đã thu hồi hoặc đã hết hạn"; exit 2 ;;
  403) echo "403: token được nhận ra nhưng không được phép làm việc này"; exit 3 ;;
  *) echo "mã $ma: chưa kết luận được (kiểm địa chỉ, mạng, proxy)"; exit 4 ;;
esac</code></pre>
<p>Không đưa token thật vào bài học. Tệp <code>06-thu-hoi-han.mjs</code> dựng API giả ở <code>127.0.0.1:20400</code> để chạy script trên:</p>
<pre><code class="language-javascript">// MÔ PHỎNG API GitLab ở 127.0.0.1 để chạy thử hoi-han-token.sh mà không cần token thật
import http from 'node:http';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
console.log('MÔ PHỎNG (API giả, không phải GitLab thật) — đường dẫn theo docs.gitlab.com/api/personal_access_tokens');
const may = http.createServer((req, res) =&gt; {
  const t = req.headers['private-token'];
  if (req.url !== '/api/v4/personal_access_tokens/self') return res.writeHead(404).end();
  if (t === 'gia-con-han') {
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify({ name: 'token-ca-nhan-thu', expires_at: '2026-12-21', scopes: ['read_api'] }));
  }
  res.writeHead(401).end('{}');
});
const chay = (token) =&gt; new Promise((ok) =&gt; {
  const env = { ...process.env, GITLAB_URL: 'http://127.0.0.1:20400', GITLAB_TOKEN: token };
  execFile(fileURLToPath(new URL('hoi-han-token.sh', import.meta.url)), { env, timeout: 8000 },
    (loi, stdout) =&gt; ok(&#96;&#36;{stdout.trim()}  [mã thoát &#36;{loi ? loi.code : 0}]&#96;));
});
await new Promise((ok) =&gt; may.listen(20400, '127.0.0.1', ok));
try {
  console.log(await chay('gia-con-han'));
  console.log(await chay('gia-da-chet'));
} finally {
  may.close();
}</code></pre>
<div class="out">MÔ PHỎNG (API giả, không phải GitLab thật) — đường dẫn theo docs.gitlab.com/api/personal_access_tokens
sống: token-ca-nhan-thu · hết hạn: 2026-12-21 · quyền: read_api  [mã thoát 0]
401: token sai, đã thu hồi hoặc đã hết hạn  [mã thoát 2]</div>
<p><strong>Kiểm (chỉ đọc):</strong> ba chỗ, không chỗ nào đổi gì:</p>
<ul>
<li>Sổ hạn: <code>node 04-so-han.mjs</code> (bí mật nào đã hết, sắp hết, ai giữ).</li>
<li>Token cá nhân GitLab: <code>./hoi-han-token.sh</code>, cần đặt <code>GITLAB_URL</code> và <code>GITLAB_TOKEN</code> (còn sống không, hết hạn ngày nào).</li>
<li>Chứng chỉ TLS: <code>openssl x509 -in cert.pem -noout -enddate</code> (thay <code>cert.pem</code> bằng tệp chứng chỉ của bạn).</li>
</ul>
<p><strong>Chữa</strong> đúng thứ tự, để không tự cắt chân mình:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Tạo cái mới</span><span class="lz-d">Quyền tối thiểu, có hạn, đặt tên rõ việc.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Thay ở mọi nơi dùng</span><span class="lz-d">Jenkins credential giữ nguyên ID, biến GitLab giữ nguyên tên, VPS.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Chạy job thật</span><span class="lz-d">Một job dùng đúng bí mật đó phải xanh.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Thu hồi cái cũ</span><span class="lz-d">Nếu cũ còn sống. Cập nhật sổ hạn.</span></div>
</div>
<div class="callout danger"><p><strong>Nếu cái cũ bị LỘ chứ không phải hết hạn, đảo thứ tự: thu hồi trước</strong>, chấp nhận pipeline đỏ. Trong vụ Codecov 2021, script Bash Uploader bị sửa để gửi biến môi trường của CI ra ngoài, và khách hàng phải xoay toàn bộ bí mật CI. Có sổ hạn thì bạn biết "toàn bộ" gồm những gì. Cách thu hồi ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-3-ro-ri">bài 4.3</a>.</p></div>
<p><strong>Xác nhận:</strong> một job thật dùng đúng bí mật đó chạy xanh (bước 3 ở trên); với chứng chỉ, hỏi chính máy chủ đang chạy (thay <code>HOST</code> bằng tên miền), phải ra ngày mới: <code>openssl s_client -connect HOST:443 -servername HOST &lt;/dev/null | openssl x509 -noout -enddate</code>.</p>
<p><strong>Chặn tái phát:</strong> chạy sổ hạn theo lịch và báo vào kênh nhóm; mỗi dòng có một người giữ; nơi nào được thì thay bí mật dài hạn bằng token ngắn hạn (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-4-ben-ngoai">bài 4.4</a>).</p>

<h3>Thẻ 4: plugin hoặc phiên bản runner lệch</h3>
<p><strong>Lệch phiên bản</strong> (version skew) là hai bên phải nói chuyện với nhau nhưng được nâng không cùng nhịp. Giống sạc cũ cắm máy mới: có khi vẫn chạy, có khi không. <strong>Triệu chứng:</strong> hỏng ngay sau một lần nâng cấp; agent không nối được; plugin không nạp; một bước Pipeline "không tồn tại".</p>
<ul>
<li><strong>Java (Jenkins).</strong> Theo bảng chính sách Java, các bản LTS (hỗ trợ dài) mới cần Java 21 hoặc 25, áp cho cả controller, agent và CLI. Không bắt buộc ứng dụng của bạn biên dịch bằng cùng bản Java đó.</li>
<li><strong>GitLab Runner.</strong> Tài liệu khuyên giữ <code>major.minor</code> của runner trùng GitLab. Bản lệch có thể vẫn chạy, nhưng tính năng có thể thiếu hoặc sai.</li>
<li><strong>Plugin Jenkins.</strong> Plugin phụ thuộc nhau. Gỡ một cái mà cái khác cần thì controller có thể không khởi động đúng.</li>
</ul>
<p>Lỗi Java lệch trông thế nào? Tệp <code>07-java-lech.mjs</code> biên dịch một lớp, rồi <em>sửa tay</em> số phiên bản trong tệp <code>.class</code> cho mới hơn. Đây là tái tạo, không phải agent thật:</p>
<pre><code class="language-javascript">// Tái tạo lỗi "Java của máy cũ hơn Java đã biên dịch": biên dịch rồi SỬA TAY số phiên bản trong .class cho mới hơn 4 đời
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const DAY = path.dirname(fileURLToPath(import.meta.url));
const TAM = path.join(DAY, 'tam-java');
const BIN = process.env.JDK_BIN ?? ''; // rỗng = dùng javac/java trên PATH
fs.rmSync(TAM, { recursive: true, force: true });
fs.mkdirSync(TAM);
try {
  fs.writeFileSync(path.join(TAM, 'ViDu.java'),
    'public class ViDu { public static void main(String[] a) { System.out.println("agent chay duoc"); } }&#92;n');
  execFileSync(path.join(BIN, 'javac'), ['ViDu.java'], { cwd: TAM });
  const lop = path.join(TAM, 'ViDu.class');
  const so = () =&gt; fs.readFileSync(lop).readUInt16BE(6);
  const goc = so();
  const xem = () =&gt; &#96;class file version &#36;{so()} trên Java &#36;{goc - 44}&#96;;
  const chay = () =&gt; {
    const r = spawnSync(path.join(BIN, 'java'), ['-cp', '.', 'ViDu'], { cwd: TAM, encoding: 'utf8' });
    const dong = &#96;&#36;{r.stdout}&#36;{r.stderr}&#96;.split('&#92;n').filter((d) =&gt; /agent|UnsupportedClassVersionError|compiled|recognizes/.test(d));
    console.log(&#96;&#36;{dong.join('&#92;n')}&#92;n(mã thoát &#36;{r.status})&#96;);
  };
  console.log(&#96;== &#36;{xem()}&#96;);
  chay();
  const byte = fs.readFileSync(lop);
  byte.writeUInt16BE(goc + 4, 6); // với JDK 21: 65 + 4 = 69, là số của Java 25
  fs.writeFileSync(lop, byte);
  console.log(&#96;== &#36;{xem()}&#96;);
  chay();
} finally {
  fs.rmSync(TAM, { recursive: true, force: true });
}</code></pre>
<p>Chạy <code>node 07-java-lech.mjs</code> (nếu <code>javac</code> không có trên PATH, đặt biến <code>JDK_BIN</code> tới thư mục <code>bin</code> của JDK; máy soạn dùng JDK 21):</p>
<div class="out">== class file version 65 trên Java 21
agent chay duoc
(mã thoát 0)
== class file version 69 trên Java 21
	java.lang.UnsupportedClassVersionError: ViDu has been compiled by a more recent version of the Java Runtime (class file version 69.0), this version of the Java Runtime only recognizes class file versions up to 65.0
(mã thoát 1)</div>
<p>Học cách đọc: <code>class file version 69.0</code> là thứ <em>được đưa tới</em>, <code>up to 65.0</code> là thứ máy này <em>hiểu được</em>. 65 là Java 21, 69 là Java 25. Cách chữa tuỳ lớp đó của ai:</p>
<ul>
<li>Với agent hoặc plugin Jenkins: nâng Java của máy chạy.</li>
<li>Với mã của bạn: nâng máy chạy, hoặc biên dịch bằng <code>--release</code> đúng bản máy đích. Ví dụ máy đích chạy Java 21 thì <code>javac --release 21 ViDu.java</code>.</li>
</ul>
<p>Đừng nâng Java trên production chỉ vì máy build dùng bản mới hơn: đó là một lần nâng cấp, cần thử trước như mọi lần khác.</p>
<p>Đối chiếu cả đội bằng một bản kê. <code>phien-ban.json</code> (giả):</p>
<pre><code class="language-json">{
  "gitlab": "19.6.2",
  "runners": [
    { "name": "jgc-lab-mac", "version": "19.6.2" },
    { "name": "build-nha", "version": "19.3.1" },
    { "name": "may-cu", "version": "18.11.0" }
  ],
  "jenkins": "2.580.3",
  "java": [
    { "name": "controller", "major": 21 },
    { "name": "agent1", "major": 21 },
    { "name": "agent-cu", "major": 17 }
  ]
}</code></pre>
<pre><code class="language-javascript">// Đối chiếu phiên bản từ một bản kê GIẢ. Luật theo docs.gitlab.com/runner và trang chính sách Java của Jenkins
import fs from 'node:fs';
const k = JSON.parse(fs.readFileSync(new URL('phien-ban.json', import.meta.url), 'utf8'));
const mm = (v) =&gt; v.split('.').slice(0, 2).join('.');
console.log(&#96;== GitLab &#36;{k.gitlab}: runner nên cùng major.minor &#36;{mm(k.gitlab)}&#96;);
for (const r of k.runners) {
  const khac = mm(r.version) !== mm(k.gitlab);
  const khacDoiLon = r.version.split('.')[0] !== k.gitlab.split('.')[0];
  console.log(&#96;&#36;{r.name.padEnd(12)} &#36;{r.version.padEnd(8)} &#36;{!khac ? 'khớp' : khacDoiLon ? 'LỆCH major: nâng trước' : 'lệch minor: lên lịch nâng'}&#96;);
}
// Bảng chính sách Java (đọc 09/12/2026): bản LTS 2.580.3 (bản lab dùng) cần Java 21 hoặc 25, cho CẢ controller lẫn agent
console.log(&#96;== Jenkins &#36;{k.jenkins}: Java 21 hoặc 25 cho mọi thành phần&#96;);
for (const j of k.java) console.log(&#96;&#36;{j.name.padEnd(12)} Java &#36;{j.major}  &#36;{[21, 25].includes(j.major) ? 'đạt' : 'KHÔNG được hỗ trợ'}&#96;);</code></pre>
<div class="out">== GitLab 19.6.2: runner nên cùng major.minor 19.6
jgc-lab-mac  19.6.2   khớp
build-nha    19.3.1   lệch minor: lên lịch nâng
may-cu       18.11.0  LỆCH major: nâng trước
== Jenkins 2.580.3: Java 21 hoặc 25 cho mọi thành phần
controller   Java 21  đạt
agent1       Java 21  đạt
agent-cu     Java 17  KHÔNG được hỗ trợ</div>
<p><strong>Kiểm (chỉ đọc):</strong> hỏi "vừa nâng cái gì", rồi lấy số thật trên lab:</p>
<pre><code class="language-bash">docker compose exec runner gitlab-runner --version
docker compose exec agent java -version
docker compose exec jenkins java -version
docker compose logs jenkins | grep -iE 'failed|plugin' | tail -20</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không dùng Docker cho khoá này) — trên máy bạn, cần thấy:</strong> phiên bản runner; phiên bản Java của agent và controller; vài dòng log nhắc tới plugin (không có lỗi nạp là tốt). Số bản Jenkins xem ở giao diện; số bản GitLab tự host xem ở trang trợ giúp. <strong>Đạt khi:</strong> bạn điền được <code>phien-ban.json</code> bằng số của chính mình.</p></div>
<p><strong>Chữa:</strong> đưa về tổ hợp đã từng xanh. Với plugin, trình quản lý chỉ cài bản mới nhất; muốn bản cũ, quản trị viên tải tệp <code>.hpi</code> cũ, vào Manage Jenkins → Plugins → Advanced → Deploy Plugin, rồi khởi động lại. Bản cũ có thể không hợp với cấu hình đã được bản mới ghi, nên đường lùi chắc chắn vẫn là bản sao lưu ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-1-sao-luu-nang-cap">bài 10.1</a>.</p>
<p><strong>Xác nhận:</strong> agent nối lại, plugin nạp không lỗi, và job từng hỏng chạy xanh.</p>
<p><strong>Chặn tái phát:</strong> ghim phiên bản (ảnh, plugin), nâng trên bản thử trước, ghi ngày nâng vào kênh nhóm. Đứng yên mãi cũng không an toàn: CVE-2024-23897 (cảnh báo 24/01/2024) cho phép đọc tệp tuỳ ý trên controller qua CLI. Xem <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-3-plugin">bài 5.3</a>.</p>

<h3>Thẻ 5: build chập chờn</h3>
<p><strong>Triệu chứng:</strong> build <strong>chập chờn</strong> (flaky), tức cùng một commit mà lúc xanh lúc đỏ. Không chỉ test: cả <em>build</em> cũng chập chờn, vì hai build giẫm lên nhau, vì mạng, vì máy chật. Giống hai người cùng cắm vào một ổ điện: ai tới trước thì được.</p>
<p>Chạy thật. <code>mot-build.mjs</code> là bước test của một build; <code>09-hai-build.mjs</code> chạy nó một mình rồi chạy hai cái cùng lúc:</p>
<pre><code class="language-javascript">// Giả làm bước test của MỘT build: bật app ở một cổng, giữ 800ms, gọi thử, rồi tắt
import http from 'node:http';
const [ten, cong] = process.argv.slice(2);
const may = http.createServer((req, res) =&gt; res.end('ok'));
may.on('error', (e) =&gt; { console.log(&#96;&#36;{ten}: HỎNG &#36;{e.code}&#96;); process.exit(1); });
may.listen(Number(cong), '127.0.0.1', async () =&gt; {
  const r = await fetch(&#96;http://127.0.0.1:&#36;{may.address().port}/&#96;);
  setTimeout(() =&gt; may.close(() =&gt; console.log(&#96;&#36;{ten}: xanh (HTTP &#36;{r.status})&#96;)), 800);
});</code></pre>
<pre><code class="language-javascript">// Chạy THẬT hai build cùng lúc trên một máy: một lần với cổng cố định, một lần để hệ điều hành chọn cổng
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const BUILD = fileURLToPath(new URL('mot-build.mjs', import.meta.url));
const chay = (ten, cong, tre = 0) =&gt; new Promise((ok) =&gt; setTimeout(() =&gt; {
  execFile(process.execPath, [BUILD, ten, String(cong)], { timeout: 8000 },
    (loi, out) =&gt; ok(&#96;&#36;{out.trim()}  [mã thoát &#36;{loi ? loi.code : 0}]&#96;));
}, tre));
for (const [tieuDe, cong] of [['cổng cố định 20410', 20410], ['cổng 0 (máy tự chọn)', 0]]) {
  console.log(&#96;== &#36;{tieuDe}&#96;);
  console.log('một mình      -&gt;', await chay('build-A', cong));
  const [a, b] = await Promise.all([chay('build-A', cong), chay('build-B', cong, 300)]);
  console.log('hai cùng lúc  -&gt;', a);
  console.log('hai cùng lúc  -&gt;', b);
}</code></pre>
<p>Chạy <code>node 09-hai-build.mjs</code> (một lần chạy trên máy soạn, macOS arm64, Node 26.8.1):</p>
<div class="out">== cổng cố định 20410
một mình      -&gt; build-A: xanh (HTTP 200)  [mã thoát 0]
hai cùng lúc  -&gt; build-A: xanh (HTTP 200)  [mã thoát 0]
hai cùng lúc  -&gt; build-B: HỎNG EADDRINUSE  [mã thoát 1]
== cổng 0 (máy tự chọn)
một mình      -&gt; build-A: xanh (HTTP 200)  [mã thoát 0]
hai cùng lúc  -&gt; build-A: xanh (HTTP 200)  [mã thoát 0]
hai cùng lúc  -&gt; build-B: xanh (HTTP 200)  [mã thoát 0]</div>
<p><code>build-B</code> một mình thì xanh, chạy chung thì <code>EADDRINUSE</code> (cổng đã có người dùng). "Chạy lại thì xanh" chỉ vì lần sau không đụng nhau. Sửa gốc: để hệ điều hành chọn cổng (cổng 0), hoặc cho mỗi build một container riêng, hoặc không cho hai build dùng chung tài nguyên chạy cùng lúc.</p>
<p><strong>Kiểm:</strong> cùng commit có lượt xanh không? Chỉ đỏ trên một máy? Chỉ đỏ giờ cao điểm? <strong>Chữa:</strong> sửa gốc; chạy lại chỉ là cầm máu. Chỉ tự chạy lại cho lỗi <em>của hạ tầng</em> (<code>retry:when</code> đã gặp ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-5-services-lich">bài 7.5</a>, điều kiện chạy lại của Jenkins ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-3-giam-sat">bài 10.3</a>; ở đây ghép chúng vào thẻ):</p>
<pre><code class="language-yaml">default:
  interruptible: true
  retry:
    max: 1
    when:
      - runner_system_failure
      - stuck_pending_with_matching_runners

test:
  tags: [jgc-lab]
  image: node:22
  timeout: 10 minutes
  script:
    - ./ci/test.sh

xoay-bi-mat-nhac-viec:
  tags: [jgc-lab]
  image: node:22
  rules:
    - if: $CI_PIPELINE_SOURCE == "schedule"
  script:
    - node ci/so-han.mjs</code></pre>
<p>Theo tài liệu, <code>retry</code> tối đa là 2. <code>script_failure</code> cố ý không nằm trong danh sách, nên test sai không được "may mắn" chạy lại. Tên <code>stuck_pending_with_matching_runners</code> còn mới: GitLab 19.1 đã ngừng khuyên dùng tên gộp cũ <code>stuck_or_timeout_failure</code> và tách nó thành nhiều tên. GitLab tự host đời cũ hơn có thể không nhận tên mới, nên hãy kiểm bằng CI Lint của chính máy chủ đó. Job <code>xoay-bi-mat-nhac-viec</code> gắn sổ hạn của Thẻ 3 vào pipeline theo lịch: chép <code>04-so-han.mjs</code> thành <code>ci/so-han.mjs</code> và <code>bi-mat.json</code> vào cạnh nó, đổi <code>BAY_GIO</code> thành <code>Date.now()</code>. Bản này chỉ <em>in ra</em>; muốn job đỏ khi sắp hết hạn thì cho nó thoát với mã khác 0.</p>
<p>Phía Jenkins, Jenkinsfile dưới đặt hạn giờ, giới hạn lịch sử build, in trạng thái đĩa trước khi test, và dọn workspace sau cùng:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  options {
    timeout(time: 15, unit: 'MINUTES')
    buildDiscarder(logRotator(numToKeepStr: '30', artifactNumToKeepStr: '5'))
  }
  stages {
    stage('Chan doan') {
      steps {
        sh 'df -h . &amp;&amp; df -i . &amp;&amp; node --version'
      }
    }
    stage('Test') {
      steps { sh './ci/test.sh' }
    }
  }
  post {
    cleanup { deleteDir() }
  }
}</code></pre>
<p>Bước <code>retry</code> của Pipeline có điều kiện <code>agent</code> (mất kết nối agent) và <code>nonresumable</code> (controller khởi động lại giữa một bước không nối tiếp được). Không nêu điều kiện thì nó chạy lại với mọi lỗi, trừ khi người dùng huỷ.</p>
<p>Đoạn mã dưới <strong>không</strong> kiểm bước <code>retry</code> vừa nói. Chỉ kiểm được: YAML đọc được và shellcheck hai script; Jenkinsfile và từ khoá GitLab CI chưa được kiểm.</p>
<table>
<thead><tr><th>Tệp</th><th>Đã kiểm</th><th>Chưa kiểm</th></tr></thead>
<tbody>
<tr><td><code>rao-chan.gitlab-ci.yml</code></td><td>đọc được như YAML</td><td>GitLab có hiểu từ khoá và giá trị không</td></tr>
<tr><td>hai script <code>.sh</code></td><td><code>bash -n</code> và shellcheck</td><td>chạy đúng việc hay không (phần này shellcheck không xét)</td></tr>
<tr><td><code>Jenkinsfile</code></td><td>không</td><td>toàn bộ</td></tr>
</tbody>
</table>
<p>Ví dụ: gõ nhầm <code>retry</code> thành <code>retyr</code> thì tệp vẫn là YAML đọc được, nên đoạn mã này không bắt được.</p>
<pre><code class="language-javascript">// Chỉ kiểm hai thứ: js-yaml đọc được tệp YAML, shellcheck soát hai script. KHÔNG kiểm Jenkinsfile hay từ khoá GitLab CI
import fs from 'node:fs';
import yaml from 'js-yaml';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const duong = (f) =&gt; fileURLToPath(new URL(f, import.meta.url));
const y = yaml.load(fs.readFileSync(duong('rao-chan.gitlab-ci.yml'), 'utf8'));
console.log('YAML đọc được, khoá cấp cao:', Object.keys(y).join(', '));
console.log('retry.max =', y.default.retry.max, '· retry.when =', y.default.retry.when.join(', '));
console.log('retry có script_failure không?', y.default.retry.when.includes('script_failure') ? 'CÓ' : 'không');
for (const f of ['hoi-han-token.sh', '05-chung-chi.sh']) {
  execFileSync('bash', ['-n', duong(f)]);
  const r = spawnSync('shellcheck', [duong(f)], { encoding: 'utf8' });
  console.log(&#96;shellcheck &#36;{f}: &#36;{r.status === 0 ? 'không cảnh báo' : r.stdout}&#96;);
}</code></pre>
<div class="out">YAML đọc được, khoá cấp cao: default, test, xoay-bi-mat-nhac-viec
retry.max = 1 · retry.when = runner_system_failure, stuck_pending_with_matching_runners
retry có script_failure không? không
shellcheck hoi-han-token.sh: không cảnh báo
shellcheck 05-chung-chi.sh: không cảnh báo</div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Jenkins và GitLab Runner) — trên máy bạn, cần thấy:</strong> CI Lint (trình kiểm tệp của GitLab) nhận <code>rao-chan.gitlab-ci.yml</code>; job Jenkins in bảng đĩa và inode ở stage đầu. <strong>Đạt khi:</strong> khi cố ý làm một test sai, job đỏ ngay và <em>không</em> tự chạy lại.</p></div>
<p><strong>Xác nhận:</strong> chạy cùng commit nhiều lần và hai build song song đều xanh. Một lần xanh chưa nói được gì với lỗi lúc có lúc không.</p>
<p><strong>Chặn tái phát:</strong> cô lập tài nguyên: mỗi build một cổng, một thư mục, một cơ sở dữ liệu thử hoặc container riêng. Thứ buộc phải dùng chung thì cho chạy lần lượt (<code>resource_group</code> ở GitLab; <code>disableConcurrentBuilds()</code> ở Jenkins chỉ chặn các build của cùng một job). Chỉ retry có điều kiện cho lỗi hạ tầng.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thêm <code>retry: 2</code> cho cả pipeline để "hết đỏ".</strong> Không có <code>when</code> thì mọi loại hỏng đều được chạy lại. Test chập chờn biến mất khỏi mắt, còn lỗi thật chậm lộ ra và tốn gấp ba phút máy. Với job deploy, chạy lại tự động còn có thể làm một việc hai lần. Cách tránh: chỉ retry lỗi hạ tầng, và ghi sổ mọi lần phải chạy lại.</p></div>

<h3>Một trang để dán cạnh bàn</h3>
<table>
<thead><tr><th>Thẻ</th><th>Kiểm đầu tiên</th><th>Chữa</th><th>Xác nhận</th><th>Chặn tái phát</th></tr></thead>
<tbody>
<tr><td>1 · offline</td><td>lý do offline, mốc liên lạc cuối</td><td>theo nguyên nhân</td><td>job chờ chạy xanh đúng label/tag</td><td>cảnh báo, hai máy mỗi label</td></tr>
<tr><td>2 · đĩa đầy</td><td><code>df -h</code> và <code>df -i</code></td><td>nhóm A trước</td><td>job đã hỏng chạy xanh</td><td>chính sách giữ, dọn theo lịch</td></tr>
<tr><td>3 · bí mật</td><td>mã 401 hay 403, sổ hạn</td><td>tạo, thay, thử, thu hồi</td><td>job dùng bí mật đó xanh</td><td>sổ hạn có người giữ</td></tr>
<tr><td>4 · lệch bản</td><td>vừa nâng cái gì</td><td>về tổ hợp đã xanh</td><td>agent nối lại, job từng hỏng xanh</td><td>ghim, thử trên bản sao</td></tr>
<tr><td>5 · chập chờn</td><td>cùng commit có lượt xanh không</td><td>sửa gốc</td><td>nhiều lần và song song đều xanh</td><td>cô lập, retry có điều kiện</td></tr>
</tbody>
</table>

<h3>Nếu… thì sao</h3>
<p><strong>Nếu hai thẻ cùng lúc?</strong> Đĩa đầy làm Jenkins đưa agent offline là ví dụ rõ. Chữa nguyên nhân ở tầng dưới trước.</p>
<p><strong>Nếu bạn không có quyền xem log controller?</strong> Đó không phải thất bại. Gửi người có quyền một ghi chép đã điền: phạm vi, giờ, dòng log, điều đã loại trừ.</p>
<p><strong>Nếu runbook sai?</strong> Một runbook chưa từng chạy thử chỉ là phỏng đoán. Trong sự cố GitLab.com ngày 31/01/2017, nhiều cơ chế sao lưu không chạy được như tưởng. Diễn tập mỗi thẻ trên lab, và sửa thẻ ngay sau mỗi lần dùng.</p>

<h3>Góc kẻ xấu: những lối tắt lúc cháy nhà</h3>
<p>Lúc pipeline đứng và mọi người giục, các "cách chữa nhanh" sau mở cửa cho người ngoài:</p>
<ul>
<li>Cho controller tự build (đặt executor của built-in node khác 0): mã của mọi build chạy cạnh mọi bí mật.</li>
<li>Dán token quản trị cá nhân vào pipeline thay cho token đã hết hạn.</li>
<li>Tắt kiểm host key hoặc kiểm chứng chỉ TLS.</li>
<li>Tải một script lạ trên mạng "để dọn đĩa" rồi chạy với quyền root.</li>
</ul>
<p>Cách phòng: ghi sẵn trong runbook mục "không bao giờ làm", và mọi thay đổi tạm đều có người gỡ và giờ gỡ.</p>

<h3>Với cuongthai.com thì sao</h3>
<div class="note-ct"><p>cuongthai.com hiện không chạy Jenkins hay GitLab: ảnh Docker build ở máy nhà, VPS chỉ kéo về, deploy bằng <code>deploy-nha.sh</code>, GitHub Actions chạy lint và typecheck. Nhưng khuôn sự cố đã gặp thật: ngày 18/08/2026 một lần deploy chết giữa chừng vì <code>no space left on device</code>, và hiện có job dọn đĩa hằng tuần. Với một VPS và một người, một tệp runbook một trang trong repo cùng sổ hạn bí mật là đủ. Chưa cần lịch trực hay hệ cảnh báo nhiều tầng. Khi có nhiều người cùng dùng một nền CI, hoặc có khách hàng chờ, thì mỗi thẻ cần người nhận rõ ràng.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Runbook nằm trong repo, được review như mã, có ngày diễn tập gần nhất.</li>
<li>Cảnh báo kèm đường dẫn thẳng tới thẻ tương ứng.</li>
<li>Mỗi bí mật có người giữ và người dự phòng. Token gắn với việc, không gắn với một nhân viên.</li>
<li>Nâng cấp theo cửa sổ báo trước, có bản thử và đường lùi.</li>
<li>Intern thường được giao: đọc job đỏ và phân thẻ, bổ sung sổ hạn, viết lại thẻ sau một lần sự cố. Không tự ý xoá dữ liệu hay đổi quyền trên hệ thống của khách.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Intern/fresher: "Job cứ pending, bạn kiểm gì?"</strong> Trả lời mẫu: "Em đọc lý do chờ trên giao diện. Rồi xem có agent hay runner nào online mà đúng label hoặc tag, còn executor trống không; có bị tạm dừng, protected hay đĩa đầy không." Đào sâu: "Trang runner xanh thì loại trừ được runner chết chưa?" Chưa, vì online chỉ nghĩa là đã liên lạc trong 2 giờ. Lỗi hay gặp: "em khởi động lại Jenkins".</p>
<p><strong>1–2 năm: "Đĩa controller đầy 100%, bạn làm gì?"</strong> Trả lời mẫu: "Báo phạm vi, xem dung lượng và inode, tìm thư mục lớn, dọn thứ tạo lại được trước, rồi cắt lịch sử theo chính sách; xong thì đặt giới hạn giữ và cảnh báo." Đào sâu: "Vì sao không xoá thư mục lớn nhất?" Vì lớn không có nghĩa là bỏ được. Lỗi hay gặp: không nhắc tới bản sao lưu và build đang chạy.</p>
<p><strong>1–2 năm: "Token deploy hết hạn lúc nửa đêm, làm sao không lặp lại?"</strong> Trả lời mẫu: "Sổ hạn có người giữ, kiểm theo lịch, báo trước đủ xa, và giảm bí mật dài hạn." Đào sâu: "Vì sao tạo cái mới trước khi thu hồi cái cũ, và khi nào đảo lại?" Đảo khi bị lộ. Lỗi hay gặp: "đặt token không hết hạn".</p>
<p><strong>3+ năm: "Pipeline chập chờn làm cả đội mất niềm tin, bạn xử lý thế nào?"</strong> Trả lời mẫu: "Đo trước: loại hỏng nào, trên máy nào. Tách hạ tầng khỏi code, cách ly có hạn và có người nhận, sửa gốc, retry chỉ cho lỗi hạ tầng." Đào sâu: "Vì sao retry mọi thứ lại nguy hiểm?" Vì nó giấu lỗi thật và có thể lặp việc deploy. Lỗi hay gặp: đổ cho "test dở" mà không có số.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Thêm vào <code>trieu-chung.json</code> một dòng log chứa <code>ENOSPC</code> và một dòng lỗi kiểu TypeScript do bạn viết. Chạy <code>node 01-phan-loai.mjs</code>.</li>
<li>Trong <code>may.json</code>, đổi <code>offline</code> của <code>agent1</code> thành <code>false</code>. Chạy <code>node 02-may-offline.mjs</code>.</li>
<li>Chạy <code>node 04-so-han.mjs 2026-12-20T07:30:00+07:00</code>, rồi điền người giữ còn thiếu vào <code>bi-mat.json</code>.</li>
<li>Trên lab: <code>docker compose stop agent</code>, bấm build, điền mẫu ghi chép sự cố, bật lại.</li>
</ol><p><strong>Đạt khi:</strong> bước 1 hai dòng mới lần lượt ra "thẻ 2 · đĩa đầy" và "KHÔNG khớp thẻ nào"; bước 2 dòng <code>label linux</code> thành "CHẠY ĐƯỢC"; bước 3 <code>registry-pull</code> hiện "còn 0 ngày"; bước 4 bản ghi chép đủ bảy dòng và build chạy xong sau khi bật agent.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Runbook (sổ tay xử lý sự cố)</span><span class="v">Các bước viết sẵn cho một loại sự cố.</span></div>
<div class="kv"><span class="k">Offline / stale (mất liên lạc / bỏ hoang)</span><span class="v">Trạng thái của máy chạy việc theo lần liên lạc cuối.</span></div>
<div class="kv"><span class="k">inode (thẻ chỉ mục tệp)</span><span class="v">Mỗi tệp tốn một cái; hết thì không tạo được tệp mới.</span></div>
<div class="kv"><span class="k">Rotation (xoay bí mật)</span><span class="v">Thay bí mật cũ bằng cái mới và thu hồi cái cũ.</span></div>
<div class="kv"><span class="k">Version skew (lệch phiên bản)</span><span class="v">Các thành phần cần nói chuyện với nhau mà khác đời.</span></div>
<div class="kv"><span class="k">Flaky (chập chờn)</span><span class="v">Cùng mã mà kết quả lúc đạt lúc hỏng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Mười phút đầu: phạm vi, mốc thời gian, báo tin, giữ bằng chứng, biết lúc gọi người.</li>
<li>Offline là triệu chứng; chấm xanh trên GitLab chỉ nghĩa là runner đã gọi về trong 2 giờ.</li>
<li>Đĩa đầy: xem cả inode, dọn thứ tạo lại được trước, không đụng bí mật và dữ liệu.</li>
<li>Bí mật hết hạn: sổ hạn có người giữ; hết hạn thì tạo trước thu hồi sau, bị lộ thì ngược lại.</li>
<li>Lệch phiên bản: hỏi "vừa nâng gì", ghim và thử trước, giữ đường lùi.</li>
<li>Build chập chờn: sửa gốc; chỉ tự chạy lại lỗi hạ tầng.</li>
</ul>

<a class="link-card" href="https://www.jenkins.io/doc/book/managing/nodes/" target="_blank" rel="noopener">
  <span class="lc-ico">🖥</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Managing Nodes</span><span class="lc-sub">Giám sát node và lúc nào node bị đưa offline.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/runners/runners_scope/" target="_blank" rel="noopener">
  <span class="lc-ico">🏃</span>
  <span class="lc-body"><span class="lc-title">GitLab — Runner scopes and statuses</span><span class="lc-sub">Định nghĩa online, offline, stale, never_contacted.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/user/project/deploy_tokens/" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">GitLab — Deploy tokens</span><span class="lc-sub">Mặc định không hết hạn; hạn 00:00 UTC và thư báo.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/user/profile/personal_access_tokens/" target="_blank" rel="noopener">
  <span class="lc-ico">⏳</span>
  <span class="lc-body"><span class="lc-title">GitLab — Personal access tokens</span><span class="lc-sub">Ngày hết hạn bắt buộc, tối đa mặc định và thư báo trước.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/platform-information/support-policy-java/" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Java Support Policy</span><span class="lc-sub">Bản Java nào chạy được controller và agent.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/runner/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">GitLab Runner</span><span class="lc-sub">Khuyến nghị tương thích phiên bản giữa runner và GitLab.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Codecov — Security update 2021</span><span class="lc-sub">Vì sao phải xoay toàn bộ bí mật CI.</span></span>
</a>
</div>
`,
    },
    {
      title: "10.5 — Artifact repositories: Nexus, Artifactory and the GitLab package registry|||10.5 — Kho artifact: Nexus, Artifactory và package registry của GitLab",
      slug: "jgc-10-5-kho-artifact",
      type: "LESSON",
      isFreePreview: true,
      description: "Kho hosted, proxy và group cho npm, Maven, PyPI, ảnh Docker; chặn nhầm lẫn phụ thuộc, quyền đẩy chỉ cho pipeline và chính sách giữ, dọn bản cũ.",
      content: `${SL('jgc-10-5')}
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.5 · Artifact repositories</span>
<h2>An artifact repository is the single door for libraries coming in and your team's products going out: it keeps what you used, only the pipeline writes, and cleanup follows rules</h2>
<p class="lead">This lesson answers where a company's library packages and Docker images live, why build machines should not download straight from the internet, who may push and when things may be deleted. You finish able to read the repository settings for npm, Maven, PyPI and Docker, and to try proxying, push permission, lockfiles and cleanup policies on your own machine.</p>

<p>An <strong>artifact</strong> is something a build produces or needs in packaged form: an npm <code>.tgz</code>, a Maven <code>.jar</code>, a Python <code>.whl</code>, a Docker image. An <strong>artifact repository</strong> is a server that stores them by name and version. Careful: the word <code>artifacts</code> in <code>.gitlab-ci.yml</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-2-cache-artifacts">lesson 7.2</a>) means the parcel handed from one job to the next, usually with an expiry. An artifact repository is long-term storage shared by many pipelines and projects.</p>
<p>A first-week internship situation: you run <code>npm ci</code> on a company laptop and get a 401, or a Maven build cannot find a library that does not exist anywhere on the internet. Your mentor says "point it at the project's Nexus". This lesson is what that sentence means.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/docker/learn?lessonSlug=dk-3-3-registry">Docker 3.3</a> (image registries), <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-1-3-maven-that">Legacy Code 1.3</a> (internal Maven repositories), <a href="/courses/nodejs/learn?lessonSlug=nodejs-4-2-semver-lockfile">Node 4.2</a> (semver, lockfiles) and <a href="/courses/github-actions/learn?lessonSlug=ga-14-3-phat-hanh">GitHub Actions 14.3</a> (publishing from CI).</p></div>
<p>In this course, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-1-registry">lesson 8.1</a> pushed and cleaned images in the container registry, and <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-5-gitlab-khac">lesson 8.5</a> published a first npm package to GitLab. None of that is repeated. This lesson adds the operating side: proxying, grouping, push permission, retention and cleanup.</p>
<p>You need Node 22 or newer, npm, and <code>shellcheck</code> for one step. Create <code>jgc-lab/b105</code>, run <code>npm init -y</code> and <code>npm install js-yaml@4</code> (only the configuration check needs it). On Windows, work inside WSL (Linux inside Windows). The programs print in Vietnamese; the text around each output explains it.</p>

<h3>Picture it: the distribution warehouse of a supermarket chain</h3>
<p>The shops do not go to the market themselves. They order from the warehouse. It has an area for goods the company makes, an area that imports goods from outside suppliers and keeps some of them, and one counter in front of both, so a shop only remembers one address.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Build machine</span><span class="lz-t">Asks one address</span><span class="lz-d">npm, Maven and pip only know the URL of the counter.</span></div>
<div class="lz-step"><span class="lz-k">group</span><span class="lz-t">The counter</span><span class="lz-d">Stores nothing of its own; it searches its member repositories.</span></div>
<div class="lz-step"><span class="lz-k">hosted</span><span class="lz-t">Home-made goods</span><span class="lz-d">Internal libraries and your releases. These are the originals.</span></div>
<div class="lz-step"><span class="lz-k">proxy</span><span class="lz-t">Import and keep</span><span class="lz-d">Fetches from the public repository on first demand, then serves the kept copy.</span></div>
<div class="lz-step"><span class="lz-k">Outside</span><span class="lz-t">npmjs, Maven Central, PyPI, Docker Hub</span><span class="lz-d">Only the proxy talks to them.</span></div>
</div>
<p>Products use different names for the same three ideas:</p>
<table>
<thead><tr><th>Job</th><th>Sonatype Nexus Repository</th><th>JFrog Artifactory</th><th>GitLab</th></tr></thead>
<tbody>
<tr><td>Store your own</td><td>hosted</td><td>local</td><td>project package registry and container registry</td></tr>
<tr><td>Keep outside things</td><td>proxy</td><td>remote (a caching proxy)</td><td>dependency proxy for images (group level); dependency proxy for packages and virtual registry (paid Premium/Ultimate tiers, still beta)</td></tr>
<tr><td>One combined address</td><td>group</td><td>virtual</td><td>group or instance endpoints, virtual registry (beta)</td></tr>
</tbody>
</table>
<p>According to the Nexus documentation, <strong>the order of members in a group matters</strong>: they are searched in list order. According to the Artifactory documentation, a virtual repository always searches local repositories first, then remote caches, then the remotes themselves.</p>

<h3>Which one: bigger is not automatically better</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">GitLab package registry</span><span class="lz-v">Already there if you use GitLab. Per the docs, npm, Maven, PyPI, NuGet, Helm and generic packages are GA (generally available); some other formats are beta or experimental. Permissions follow the project.</span></div>
<div class="lz-layer"><span class="lz-k">Nexus Repository</span><span class="lz-v">Self-hosted, many formats, all three of hosted/proxy/group. The free Community Edition has usage limits.</span></div>
<div class="lz-layer"><span class="lz-k">Artifactory</span><span class="lz-v">JFrog's product, also with local/remote/virtual. Formats and features depend on the edition: check the official pages before promising anything.</span></div>
</div>
<p>Sonatype's page (read on 9 December 2026) says Community Edition allows up to 40,000 components and 100,000 requests per day; beyond that, adding new components is paused. The numbers may change, so check them. At an outsourcing company you usually do not choose: the client already has a repository and your job is to point at it correctly.</p>

<h3>One entrance per format</h3>
<p>Every tool has a setting that replaces its default "market". These are the ones you will meet. A <strong>scope</strong> (the <code>@name/</code> prefix of an npm package) lets you send one family of packages to a different repository. The addresses assume a Nexus on your machine; repository names are examples.</p>
<pre><code class="language-text"># npm — the .npmrc file at the project root
registry=http://localhost:8081/repository/npm-group/
@labflow:registry=http://localhost:8081/repository/npm-hosted/
//localhost:8081/repository/npm-hosted/:_authToken=&#36;{NPM_TOKEN}

# pip — the pip.conf file
[global]
index-url = http://localhost:8081/repository/pypi-group/simple</code></pre>
<p>Maven needs two files. <code>pom.xml</code> says where to deploy (<code>distributionManagement</code>). The settings file says how to authenticate. A shared <code>id</code> joins them. This is the GitLab form, following GitLab's Maven documentation:</p>
<pre><code class="language-text">&lt;!-- pom.xml --&gt;
&lt;distributionManagement&gt;
  &lt;repository&gt;
    &lt;id&gt;gitlab-maven&lt;/id&gt;
    &lt;url&gt;&#36;{CI_API_V4_URL}/projects/&#36;{CI_PROJECT_ID}/packages/maven&lt;/url&gt;
  &lt;/repository&gt;
&lt;/distributionManagement&gt;</code></pre>
<p>The file <code>ci-settings.xml</code>:</p>
<pre><code class="language-text">&lt;settings&gt;
  &lt;servers&gt;
    &lt;server&gt;
      &lt;id&gt;gitlab-maven&lt;/id&gt;
      &lt;configuration&gt;
        &lt;httpHeaders&gt;
          &lt;property&gt;
            &lt;name&gt;Job-Token&lt;/name&gt;
            &lt;value&gt;&#36;{CI_JOB_TOKEN}&lt;/value&gt;
          &lt;/property&gt;
        &lt;/httpHeaders&gt;
      &lt;/configuration&gt;
    &lt;/server&gt;
  &lt;/servers&gt;
&lt;/settings&gt;</code></pre>
<p>For Docker images GitLab has a <strong>dependency proxy</strong> (it keeps public images for you) at <em>group</em> level; it is not available for a lone project. You only add a prefix to the image name, see the <code>test</code> job in the CI file in the push permission section.</p>
<p><strong>A private repository for Docker images on Nexus</strong> (Artifactory has Docker repositories too; their setup is not covered here). Nexus offers all three kinds: <code>docker (hosted)</code> stores your team's images, <code>docker (proxy)</code> keeps copies from Docker Hub (remote address <code>https://registry-1.docker.io</code>), <code>docker (group)</code> combines the two. It differs from npm in one way: an image name can only start with <code>host:port</code>, so you cannot paste a <code>/repository/…</code> URL as you do in <code>.npmrc</code>. The Docker client therefore needs <strong>its own entrance</strong>:</p>
<ul>
<li><strong>Connector port:</strong> each Docker repository listens on an extra HTTP or HTTPS port that you set in the repository configuration. The example below uses this.</li>
<li><strong>Path-based or subdomain routing:</strong> depends on version and edition (Sonatype's page says subdomain routing needs a licensed edition). Read the documentation for the version you run; image names will differ from the example below.</li>
</ul>
<p>You also have to enable the <strong>Docker Bearer Token Realm</strong> under Realms before Docker can log in. The example gives port 8082 to the group (for pulling) and 8083 to hosted (for pushing), because per the documentation pushing to a group is a Pro feature and you cannot push to a proxy. <strong>Not run in this lesson.</strong> With connectors you must also open the extra ports in <code>compose.nexus.yml</code> (the file in the Nexus section):</p>
<pre><code class="language-yaml"># add to the nexus service
    ports:
      - "127.0.0.1:8081:8081"
      - "127.0.0.1:8082:8082"   # docker-group: pull
      - "127.0.0.1:8083:8083"   # docker-hosted: push</code></pre>
<pre><code class="language-bash"># pull node:22 through the group (Nexus fetches it from Docker Hub)
docker login localhost:8082
docker pull localhost:8082/library/node:22
# push your team's image to hosted (the image labflow-api:1.0.0 must already exist)
docker login localhost:8083
docker tag labflow-api:1.0.0 localhost:8083/labflow/api:1.0.0
docker push localhost:8083/labflow/api:1.0.0
# another machine (not localhost) must use HTTPS</code></pre>
<p>(The configurations and commands in this section are not run in this lesson: the authoring machine has no Nexus, GitLab or Maven. npm's behaviour is really run in the sections below.)</p>

<h3>Experiment 1: what does a keeping proxy buy you</h3>
<p>We build a tiny repository in Node. It is <strong>not</strong> Nexus. But the client is the real <code>npm</code>, so you see how npm talks to a repository: first it asks for the "description sheet" (the list of versions), then it downloads a <code>.tgz</code>. The shared file <code>kho-mini.mjs</code>:</p>
<pre><code class="language-javascript">// A TINY artifact repository for learning (not Nexus/Artifactory/GitLab). The npm client is REAL, only the server is fake.
import { createServer } from 'node:http';
import { createHash } from 'node:crypto';
import { execFile } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

export const SANDBOX = mkdtempSync(join(tmpdir(), 'jgc105-'));
export const don = () =&gt; rmSync(SANDBOX, { recursive: true, force: true });
let so = 0;
export const thuMucMoi = (ten) =&gt; {
  const d = join(SANDBOX, &#96;&#36;{ten}-&#36;{++so}&#96;);
  mkdirSync(d, { recursive: true });
  return d;
};
// npm runs with its OWN HOME and cache: your real ~/.npmrc is not touched
export const npm = (args, cwd, cache = thuMucMoi('cache'), token) =&gt; new Promise((ok) =&gt; execFile('npm', args, {
  cwd, timeout: 15000,
  env: {
    PATH: process.env.PATH, HOME: SANDBOX, npm_config_cache: cache,
    npm_config_globalconfig: join(SANDBOX, 'khong-co'), npm_config_update_notifier: 'false',
    ...(token ? { NPM_TOKEN: token } : {}),
    npm_config_audit: 'false', npm_config_fund: 'false', npm_config_fetch_retries: '0',
  },
}, (e, out, err) =&gt; ok({ ma: e ? e.code : 0, chu: out + err })));
export const maLoi = (r) =&gt; (r.chu.match(/npm error code (&#92;S+)/) ?? [])[1] ?? '(không có)';

// Build a real package with &#96;npm pack&#96;
export async function dongGoi(name, version) {
  const d = thuMucMoi('goi');
  writeFileSync(join(d, 'package.json'), JSON.stringify({ name, version }));
  writeFileSync(join(d, 'index.js'), &#96;module.exports = '&#36;{name}@&#36;{version}';&#92;n&#96;);
  const r = await npm(['pack', '--silent'], d);
  const tgz = readFileSync(join(d, r.chu.trim().split('&#92;n').pop()));
  return { name, version, tgz };
}

export const traJson = (res, ma, than) =&gt; {
  res.writeHead(ma, { 'content-type': 'application/json' });
  res.end(JSON.stringify(than));
};
export const tenTep = (name, v) =&gt; &#96;&#36;{name.split('/').pop()}-&#36;{v}.tgz&#96;;
// The "description sheet" (packument) npm asks for before downloading the .tgz
export function phieu(name, cacBan, goc) {
  const versions = {};
  for (const { version, tgz } of cacBan) {
    versions[version] = {
      name, version,
      dist: {
        tarball: &#96;&#36;{goc}/&#36;{name}/-/&#36;{tenTep(name, version)}&#96;,
        integrity: 'sha512-' + createHash('sha512').update(tgz).digest('base64'),
      },
    };
  }
  const latest = cacBan.map((b) =&gt; b.version)
    .sort((a, b) =&gt; a.localeCompare(b, undefined, { numeric: true })).pop();
  return { name, 'dist-tags': { latest }, versions };
}
export const tachDuong = (url) =&gt; {
  const u = decodeURIComponent(url.split('?')[0]).slice(1);
  const [name, tep] = u.split('/-/');
  return { name, tep };
};
export async function mo(cong, xuLy) {
  const s = createServer(xuLy);
  await new Promise((ok, hong) =&gt; s.once('error', hong).listen(cong, '127.0.0.1', ok));
  return () =&gt; new Promise((ok) =&gt; { s.closeAllConnections(); s.close(ok); });
}
// Fake public repository: read only, counts requests
export async function moCongKhai(cong, cacGoi, nhatKy = []) {
  const goc = &#96;http://127.0.0.1:&#36;{cong}&#96;;
  return mo(cong, (req, res) =&gt; {
    const { name, tep } = tachDuong(req.url);
    nhatKy.push(tep ? &#96;tgz &#36;{name}&#96; : &#96;phiếu &#36;{name}&#96;);
    const ban = cacGoi.filter((g) =&gt; g.name === name);
    if (!ban.length) return traJson(res, 404, { error: 'not found' });
    if (!tep) return traJson(res, 200, phieu(name, ban, goc));
    res.end(ban.find((g) =&gt; tenTep(name, g.version) === tep)?.tgz);
  });
}</code></pre>
<p><code>01-proxy-cache.mjs</code> opens a fake public repository (port 20420) and a combined counter (port 20421). Every "build machine" uses a brand-new npm cache, like a freshly created runner:</p>
<pre><code class="language-javascript">// Four "build machines" install through ONE group address (group = hosted + proxy)
import { writeFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { dongGoi, npm, maLoi, mo, moCongKhai, phieu, tenTep, tachDuong, traJson, thuMucMoi, don } from './kho-mini.mjs';

console.log('MÔ PHỎNG (không phải Nexus/Artifactory/GitLab thật) — kho giả trên 127.0.0.1, npm client thật');
const hosted = [await dongGoi('@labflow/slots', '1.0.0')];
const congKhai = [await dongGoi('gio-vn', '2.1.0'), await dongGoi('chua-ai-xin', '1.0.0')];
const raNgoai = [];
let dongCongKhai = await moCongKhai(20420, congKhai, raNgoai);

const cachePhieu = new Map(); // name -&gt; versions already kept
const NHOM = 'http://127.0.0.1:20421';
async function layTuNgoai(name) {
  if (cachePhieu.has(name)) return cachePhieu.get(name); // already stored: no need to go outside
  const p = await (await fetch(&#96;http://127.0.0.1:20420/&#36;{name}&#96;)).json();
  if (!p.versions) return [];
  const ban = [];
  for (const v of Object.values(p.versions)) {
    const tgz = Buffer.from(await (await fetch(v.dist.tarball)).arrayBuffer());
    ban.push({ name, version: v.version, tgz });
  }
  cachePhieu.set(name, ban);
  return ban;
}
const dongKho = await mo(20421, async (req, res) =&gt; {
  const { name, tep } = tachDuong(req.url);
  try {
    let ban = hosted.filter((g) =&gt; g.name === name);      // 1. our own repository (hosted)
    if (!ban.length) ban = await layTuNgoai(name);        // 2. the proxy repository
    if (!ban.length) return traJson(res, 404, { error: 'not found' });
    if (!tep) return traJson(res, 200, phieu(name, ban, NHOM));
    res.end(ban.find((g) =&gt; tenTep(name, g.version) === tep).tgz);
  } catch {
    traJson(res, 502, { error: 'upstream down' });
  }
});

async function mayBuild(ten, goi) {
  const d = thuMucMoi('du-an');
  writeFileSync(join(d, 'package.json'), JSON.stringify({ name: 'app', version: '1.0.0' }));
  writeFileSync(join(d, '.npmrc'), &#96;registry=&#36;{NHOM}/&#92;n&#96;);
  raNgoai.length = 0;
  const r = await npm(['install', '--no-save', ...goi], d); // a BRAND NEW npm cache every time
  const kq = r.ma === 0
    ? 'cài được ' + goi.map((g) =&gt; readFileSync(join(d, 'node_modules', g, 'index.js'), 'utf8').match(/'(.+)'/)[1]).join(', ')
    : &#96;HỎNG, npm error code &#36;{maLoi(r)}&#96;;
  console.log(&#96;&#36;{ten}: &#36;{kq}&#96;);
  console.log(&#96;   request ra kho công khai: &#36;{raNgoai.length}&#36;{raNgoai.length ? ' (' + raNgoai.join('; ') + ')' : ''}&#96;);
}
try {
  await mayBuild('Máy build 1 (kho còn trống)   ', ['@labflow/slots', 'gio-vn']);
  await mayBuild('Máy build 2 (kho đã giữ bản)  ', ['@labflow/slots', 'gio-vn']);
  await dongCongKhai();
  dongCongKhai = null;
  console.log('--- tắt kho công khai (giả lập mất mạng ra ngoài)');
  await mayBuild('Máy build 3 (gói đã từng xin) ', ['@labflow/slots', 'gio-vn']);
  await mayBuild('Máy build 4 (gói chưa từng xin)', ['chua-ai-xin']);
} finally {
  await dongCongKhai?.();
  await dongKho();
  don();
}</code></pre>
<p>Run <code>node 01-proxy-cache.mjs</code>:</p>
<div class="out">MÔ PHỎNG (không phải Nexus/Artifactory/GitLab thật) — kho giả trên 127.0.0.1, npm client thật
Máy build 1 (kho còn trống)   : cài được @labflow/slots@1.0.0, gio-vn@2.1.0
   request ra kho công khai: 2 (phiếu gio-vn; tgz gio-vn)
Máy build 2 (kho đã giữ bản)  : cài được @labflow/slots@1.0.0, gio-vn@2.1.0
   request ra kho công khai: 0
--- tắt kho công khai (giả lập mất mạng ra ngoài)
Máy build 3 (gói đã từng xin) : cài được @labflow/slots@1.0.0, gio-vn@2.1.0
   request ra kho công khai: 0
Máy build 4 (gói chưa từng xin): HỎNG, npm error code E502
   request ra kho công khai: 0</div>
<p>Machine 2 never went outside. Machine 3 still installed with the "internet" switched off. Machine 4 failed, because <strong>a proxy only keeps what somebody has asked for</strong>. It is not a mirror of the whole public repository.</p>
<p>The simulation is simpler than reality in two places. It fetches every version at once and keeps the sheet forever. A real repository downloads files when needed, and the sheet expires so that new versions become visible.</p>
<div class="callout ok"><p>A proxy pays off in three ways: builds no longer depend entirely on the public repository, the same file is not downloaded again and again, and the company has <strong>one place</strong> to record, block or scan what comes in. The scanners themselves will be covered in depth in the <a href="/courses/devsecops">DevSecOps</a> course.</p></div>

<h3>The attacker's view: same name, bigger version number</h3>
<p><strong>Dependency confusion</strong>: a company has an internal package called X. An attacker publishes a package also called X to the public repository. If the tool looks in both places and picks the "newer" one, foreign code lands on the build machine, where the secrets are.</p>
<p>A real case: according to PyTorch's official notice, Linux users who installed the <em>nightly</em> build with pip between 25 and 30 December 2022 pulled a malicious <code>torchtriton</code> package from PyPI, because the PyPI index took precedence over PyTorch's own. The package sent data from the machine out through DNS queries. PyTorch renamed the dependency and registered a placeholder on PyPI. The pip documentation also warns plainly that using <code>--extra-index-url</code> for private packages is unsafe.</p>
<p><code>02-nham-lan-phu-thuoc.mjs</code> reproduces the idea with harmless packages and compares two merge rules:</p>
<pre><code class="language-javascript">// Dependency confusion on a fake repository: the foreign package is a harmless string, no scripts
import { writeFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { dongGoi, npm, maLoi, mo, moCongKhai, phieu, tenTep, tachDuong, traJson, thuMucMoi, don } from './kho-mini.mjs';

console.log('MÔ PHỎNG (không phải Nexus/Artifactory/GitLab thật) — hai cách gộp tên gói; npm client thật');
const noiBo = [await dongGoi('labflow-utils', '1.0.0'), await dongGoi('@labflow/utils', '1.0.0')];
const keLa = [await dongGoi('labflow-utils', '99.0.0'), await dongGoi('@labflow/utils', '99.0.0')];
const raNgoai = [];
const dongCongKhai = await moCongKhai(20422, keLa, raNgoai);
let cheDo = 'gop';
const NHOM = 'http://127.0.0.1:20423';
const dongKho = await mo(20423, async (req, res) =&gt; {
  const { name, tep } = tachDuong(req.url);
  const nha = noiBo.filter((g) =&gt; g.name === name);
  let ngoai = [];
  const chan = cheDo === 'chan' &amp;&amp; (name.startsWith('labflow-') || name.startsWith('@labflow/'));
  if (!chan) {
    const p = await (await fetch(&#96;http://127.0.0.1:20422/&#36;{name}&#96;)).json();
    for (const v of Object.values(p.versions ?? {})) {
      ngoai.push({ name, version: v.version, tgz: Buffer.from(await (await fetch(v.dist.tarball)).arrayBuffer()) });
    }
  }
  const tatCa = [...nha, ...ngoai];
  if (!tep) return traJson(res, 200, phieu(name, tatCa, NHOM));
  res.end(tatCa.find((g) =&gt; tenTep(name, g.version) === tep).tgz);
});
async function cai(nhan, ten) {
  const d = thuMucMoi('du-an');
  writeFileSync(join(d, 'package.json'), JSON.stringify({ name: 'app', version: '1.0.0' }));
  writeFileSync(join(d, '.npmrc'), &#96;registry=&#36;{NHOM}/&#92;n&#96;);
  raNgoai.length = 0;
  const r = await npm(['install', '--no-save', ten], d);
  const ra = r.ma === 0 ? readFileSync(join(d, 'node_modules', ten, 'index.js'), 'utf8').match(/'(.+)'/)[1] : maLoi(r);
  console.log(&#96;&#36;{nhan.padEnd(34)} nhận: &#36;{ra.padEnd(22)} hỏi ra ngoài: &#36;{raNgoai.length ? 'CÓ' : 'không'}&#96;);
}
try {
  console.log('Luật A — gộp mọi phiên bản của hosted và proxy:');
  await cai('  tên trần labflow-utils', 'labflow-utils');
  await cai('  tên có scope @labflow/utils', '@labflow/utils');
  cheDo = 'chan';
  console.log('Luật B — proxy bị CHẶN các tên labflow-* và @labflow/*:');
  await cai('  tên trần labflow-utils', 'labflow-utils');
  await cai('  tên có scope @labflow/utils', '@labflow/utils');
} finally {
  await dongCongKhai();
  await dongKho();
  don();
}</code></pre>
<p>Run <code>node 02-nham-lan-phu-thuoc.mjs</code>:</p>
<div class="out">MÔ PHỎNG (không phải Nexus/Artifactory/GitLab thật) — hai cách gộp tên gói; npm client thật
Luật A — gộp mọi phiên bản của hosted và proxy:
  tên trần labflow-utils           nhận: labflow-utils@99.0.0   hỏi ra ngoài: CÓ
  tên có scope @labflow/utils      nhận: @labflow/utils@99.0.0  hỏi ra ngoài: CÓ
Luật B — proxy bị CHẶN các tên labflow-* và @labflow/*:
  tên trần labflow-utils           nhận: labflow-utils@1.0.0    hỏi ra ngoài: không
  tên có scope @labflow/utils      nhận: @labflow/utils@1.0.0   hỏi ra ngoài: không</div>
<p>Under rule A both the bare name and the scoped name receive 99.0.0. Under rule B the counter never asks outside for internal names, so you get 1.0.0. In real products rule B is a BLOCK mode <strong>routing rule</strong> on a Nexus proxy repository, or Artifactory's <strong>exclude patterns</strong> and Priority Resolution. On GitLab, remember that per the docs an npm request for a package that is not found is <strong>forwarded to npmjs.com</strong>; an administrator or a group Owner can turn that off.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "our package has a scope, so we are safe".</strong> A scope lets you point a whole family of names at one repository. If that repository also merges the public one, rule A happens and the foreign version gets in. On the real npmjs only the owner of a scope can publish under it, so the company has to own its scope there. Avoid it: own the scope, point it at the hosted repository, and block internal names at the proxy.</p></div>

<h3>Experiment 2: the lockfile remembers the repository address too</h3>
<p>A project moves from an old repository to a new one; you edit <code>.npmrc</code> and believe you are done. <code>04-lockfile.mjs</code> tests that belief:</p>
<pre><code class="language-javascript">// package-lock.json ALSO remembers the repository address. What happens when you move?
import { writeFileSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { dongGoi, npm, maLoi, moCongKhai, thuMucMoi, don } from './kho-mini.mjs';

console.log('MÔ PHỎNG hai kho (cũ cổng 20425, mới cổng 20426) — npm client thật');
const goi = [await dongGoi('gio-vn', '2.1.0')];
const cu = []; const moi = [];
const dongCu = await moCongKhai(20425, goi, cu);
const dongMoi = await moCongKhai(20426, goi, moi);
const d = thuMucMoi('du-an');
writeFileSync(join(d, 'package.json'), JSON.stringify({ name: 'app', version: '1.0.0' }));
async function chay(nhan, args) {
  rmSync(join(d, 'node_modules'), { recursive: true, force: true });
  cu.length = 0; moi.length = 0;
  const r = await npm(args, d);
  console.log(&#96;&#36;{nhan}: &#36;{r.ma === 0 ? 'ok' : maLoi(r)} | kho cũ nhận &#36;{cu.length} request, kho mới nhận &#36;{moi.length}&#96;);
}
try {
  writeFileSync(join(d, '.npmrc'), 'registry=http://127.0.0.1:20425/&#92;n');
  await chay('npm install gio-vn (kho cũ)        ', ['install', 'gio-vn']);
  const lock = JSON.parse(readFileSync(join(d, 'package-lock.json'), 'utf8'));
  console.log(&#96;   lockfile ghi resolved = &#36;{lock.packages['node_modules/gio-vn'].resolved}&#96;);
  writeFileSync(join(d, '.npmrc'), 'registry=http://127.0.0.1:20426/&#92;n');
  await chay('npm ci, .npmrc đã trỏ kho mới       ', ['ci']);
  await chay('npm ci --replace-registry-host=always', ['ci', '--replace-registry-host=always']);
} finally {
  await dongCu();
  await dongMoi();
  don();
}</code></pre>
<p>Run <code>node 04-lockfile.mjs</code>:</p>
<div class="out">MÔ PHỎNG hai kho (cũ cổng 20425, mới cổng 20426) — npm client thật
npm install gio-vn (kho cũ)        : ok | kho cũ nhận 2 request, kho mới nhận 0
   lockfile ghi resolved = http://127.0.0.1:20425/gio-vn/-/gio-vn-2.1.0.tgz
npm ci, .npmrc đã trỏ kho mới       : ok | kho cũ nhận 1 request, kho mới nhận 0
npm ci --replace-registry-host=always: ok | kho cũ nhận 0 request, kho mới nhận 1</div>
<p>Even though <code>.npmrc</code> points to the new repository, <code>npm ci</code> still downloaded from the <strong>old one</strong>, following the <code>resolved</code> field of the lockfile. Per the npm documentation, <code>replace-registry-host</code> defaults to <code>npmjs</code>: only the public npm registry's address in a lockfile is swapped for your configured one. With <code>always</code>, every address is swapped.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — lockfile made at home, build run at the company.</strong> A lockfile generated through an internal repository carries that internal address. Someone outside the company network, or a runner in another network, will hang or fail on <code>npm ci</code>. Do not cure it by deleting the lockfile. Agree on one repository address for the whole team, or set <code>replace-registry-host</code> on purpose.</p></div>

<h3>Push permission belongs to the pipeline only</h3>
<p>If anyone can push from a laptop, nobody knows which commit version <code>1.2.0</code> was built from, and one leaked token from a personal machine lets an attacker write into the repository. The safe rules:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">People read only</div><div class="lz-nsub">Developers can pull packages, not push them.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">The pipeline has its own account</div><div class="lz-nsub">A service account (a machine account) writes only to this project's hosted repository.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Only from protected sources</div><div class="lz-nsub">The release job runs for protected tags, and the repository itself (not only the CI file) refuses anyone without the right.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">No overwriting</div><div class="lz-nsub">One version number means exactly one content. Not every repository enforces this by default.</div></div></div>
</div>
<p><code>03-quyen-day.mjs</code> lets the real npm publish into a fake repository with these rules. The <strong>tokens</strong> are made-up strings:</p>
<pre><code class="language-javascript">// Who may push? Fake hosted repository: read token for people, write token for the pipeline, no overwriting
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { npm, maLoi, mo, tachDuong, traJson, thuMucMoi, don } from './kho-mini.mjs';

console.log('MÔ PHỎNG (không phải Nexus/Artifactory/GitLab thật) — luật quyền của kho giả; npm publish thật');
const QUYEN = { 'token-gia-cua-dev': ['doc'], 'token-gia-cua-pipeline': ['doc', 'ghi'] };
const daCo = new Set();
const nhatKy = [];
const dongKho = await mo(20424, (req, res) =&gt; {
  const { name } = tachDuong(req.url);
  const quyen = QUYEN[(req.headers.authorization ?? '').replace('Bearer ', '')] ?? [];
  let than = '';
  req.on('data', (c) =&gt; (than += c)).on('end', () =&gt; {
    if (req.method !== 'PUT') return traJson(res, 404, { error: 'not found' });
    const v = Object.keys(JSON.parse(than).versions)[0];
    const tra = (ma, chu) =&gt; { nhatKy.push(&#96;PUT &#36;{name}@&#36;{v} -&gt; &#36;{ma} &#36;{chu}&#96;); traJson(res, ma, { error: chu }); };
    if (!quyen.includes('ghi')) return tra(403, 'không có quyền ghi');
    if (daCo.has(&#96;&#36;{name}@&#36;{v}&#96;)) return tra(409, 'phiên bản đã tồn tại, không ghi đè');
    daCo.add(&#96;&#36;{name}@&#36;{v}&#96;);
    tra(201, 'đã nhận');
  });
});
async function dayLen(ai, token, version) {
  const d = thuMucMoi('goi');
  writeFileSync(join(d, 'package.json'), JSON.stringify({ name: '@labflow/slots', version }));
  // .npmrc holds only the variable NAME; npm substitutes the value at run time
  writeFileSync(join(d, '.npmrc'), 'registry=http://127.0.0.1:20424/&#92;n'
    + (token ? '//127.0.0.1:20424/:_authToken=&#36;{NPM_TOKEN}&#92;n' : ''));
  nhatKy.length = 0;
  const r = await npm(['publish'], d, undefined, token);
  console.log(&#96;&#36;{ai.padEnd(28)} v&#36;{version}: &#36;{r.ma === 0 ? 'THÀNH CÔNG' : 'hỏng, npm error code ' + maLoi(r)}&#96;);
  console.log(&#96;   kho thấy: &#36;{nhatKy.join('; ') || '(không có request đẩy nào)'}&#96;);
}
try {
  await dayLen('Máy không khai token', null, '1.0.0');
  await dayLen('Dev dùng token chỉ-đọc', 'token-gia-cua-dev', '1.0.0');
  await dayLen('Pipeline dùng token ghi', 'token-gia-cua-pipeline', '1.0.0');
  await dayLen('Pipeline chạy lại (cùng số)', 'token-gia-cua-pipeline', '1.0.0');
  await dayLen('Pipeline sau khi tăng số', 'token-gia-cua-pipeline', '1.0.1');
} finally {
  await dongKho();
  don();
}</code></pre>
<p>Run <code>node 03-quyen-day.mjs</code>:</p>
<div class="out">MÔ PHỎNG (không phải Nexus/Artifactory/GitLab thật) — luật quyền của kho giả; npm publish thật
Máy không khai token         v1.0.0: hỏng, npm error code ENEEDAUTH
   kho thấy: (không có request đẩy nào)
Dev dùng token chỉ-đọc       v1.0.0: hỏng, npm error code E403
   kho thấy: PUT @labflow/slots@1.0.0 -&gt; 403 không có quyền ghi
Pipeline dùng token ghi      v1.0.0: THÀNH CÔNG
   kho thấy: PUT @labflow/slots@1.0.0 -&gt; 201 đã nhận
Pipeline chạy lại (cùng số)  v1.0.0: hỏng, npm error code E409
   kho thấy: PUT @labflow/slots@1.0.0 -&gt; 409 phiên bản đã tồn tại, không ghi đè
Pipeline sau khi tăng số     v1.0.1: THÀNH CÔNG
   kho thấy: PUT @labflow/slots@1.0.1 -&gt; 201 đã nhận</div>
<p>Read the error codes like road signs: <code>ENEEDAUTH</code> means npm had nothing to log in with and sent nothing; <code>E403</code> means the repository knows who you are and refuses; <code>E409</code> means the version already exists. Real repositories may answer differently; for example, per the documentation GitLab's PyPI registry returns <code>400 Bad Request</code> when the version exists. Nexus has a <strong>deployment policy</strong> for hosted repositories: "Disable redeploy" (the default, no overwriting), "Allow redeploy", "Read-only". The public npm registry never lets a name and version pair be reused, even after unpublishing.</p>
<div class="callout warn"><p><strong>GitLab: npm and PyPI refuse a duplicate, Maven does not.</strong> GitLab's Maven registry <em>allows</em> duplicate publishing by default: pushing the same version again adds the new files to the existing package. To forbid it, someone with the Owner role opens the group → <strong>Settings</strong> → <strong>Packages and registries</strong> and, in the Duplicate packages table, turns off <strong>Allow duplicates</strong> in the Maven row.</p></div>
<p><strong>Permissions on each platform:</strong></p>
<table>
<thead><tr><th>Platform</th><th>How</th><th>Easy to misread</th></tr></thead>
<tbody>
<tr><td>Nexus</td><td>a role for people with only <code>browse</code>, <code>read</code>; a role for the pipeline account that adds <code>add</code> (and <code>edit</code> if the operation needs it), per repository: <code>nx-repository-view-npm-npm-hosted-…</code></td><td><code>nx-repository-view-*-*</code> is everything on every repository</td></tr>
<tr><td>GitLab</td><td>push with <code>CI_JOB_TOKEN</code> (the job's temporary badge); a <strong>package protection rule</strong> sets the minimum role allowed to push (GA since 17.6; for Maven since 17.11); deploy tokens cannot push protected packages</td><td>the job token has the access <strong>of the user who triggered the pipeline</strong></td></tr>
<tr><td>Jenkins</td><td>repository token stored in the credentials of the project's <strong>folder</strong> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-2-credentials">lesson 4.2</a>)</td><td>whoever can edit a Jenkinsfile in that folder can use the token</td></tr>
</tbody>
</table>
<p>The last GitLab cell matters. Tag <code>rules</code> and protected tags <strong>do not stop</strong> a push made with <code>CI_JOB_TOKEN</code>. Every job gets this token; it is not a secret that is exposed only to protected refs. Anyone with the Developer role can still edit <code>.gitlab-ci.yml</code> on their own branch, add a job and publish:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">A Developer makes a branch</span><span class="lz-d">No tag and nobody's approval needed.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Adds a job to the CI file</span><span class="lz-d">The job runs <code>npm publish</code> with <code>CI_JOB_TOKEN</code>, ignoring every rule on the release job.</span></div>
<div class="lz-step"><span class="lz-k">No protection rule</span><span class="lz-t">The registry accepts</span><span class="lz-d">The token carries Developer access, and a Developer may push packages.</span></div>
<div class="lz-step"><span class="lz-k">Rule set to Maintainer</span><span class="lz-t">The registry refuses</span><span class="lz-d">A job triggered by a Developer does not have the role.</span></div>
</div>
<p>So you need <strong>two locks</strong>, and "limit who can create tags" alone is not enough:</p>
<ol>
<li><strong>Package protection rule</strong> (the real barrier): project → <strong>Settings</strong> → <strong>Packages and registries</strong> → Package registry → Protected packages → <strong>Add protection rule</strong>. Enter the package name pattern and type, and set <strong>Minimum access level for push</strong> to <strong>Maintainer</strong>. Each package type (npm, Maven, PyPI) needs its own rule; a package that does not match the pattern is not protected.</li>
<li><strong>Protected release tags</strong>: <strong>Settings</strong> → <strong>Repository</strong> → Protected tags, with only Maintainers in "Allowed to create". The legitimate release pipeline is then triggered by a Maintainer and passes lock 1.</li>
</ol>
<p>The rule still checks a <em>role</em>, not "pipeline or person": a Maintainer can still push from a laptop, and a pipeline a Maintainer starts on an unreviewed branch also carries Maintainer access. So keep Maintainers few, read the CI file before running someone else's branch, and let nobody hold a broad personal token.</p>
<p>The lesson's <code>.gitlab-ci.yml</code>. <code>CI_COMMIT_REF_PROTECTED</code> tells whether the ref (branch or tag) is protected:</p>
<pre><code class="language-yaml">stages: [test, publish]

variables:
  NPM_PATH: &#36;{CI_SERVER_HOST}/api/v4/projects/&#36;{CI_PROJECT_ID}/packages/npm/

test:
  stage: test
  image: &#36;{CI_DEPENDENCY_PROXY_GROUP_IMAGE_PREFIX}/node:22
  script:
    - npm ci
    - npm test

.chi-tag:
  stage: publish
  rules:
    - if: $CI_COMMIT_TAG &amp;&amp; $CI_COMMIT_REF_PROTECTED == "true"

publish-npm:
  extends: .chi-tag
  image: node:22
  script:
    - echo "@labflow:registry=https://&#36;{NPM_PATH}" &gt; .npmrc
    - echo "//&#36;{NPM_PATH}:_authToken=&#36;{CI_JOB_TOKEN}" &gt;&gt; .npmrc
    - npm publish

publish-maven:
  extends: .chi-tag
  image: maven:3.9-eclipse-temurin-21
  script:
    - mvn -s ci-settings.xml -B deploy

publish-pypi:
  extends: .chi-tag
  image: python:3.13
  variables:
    TWINE_USERNAME: gitlab-ci-token
    TWINE_PASSWORD: &#36;{CI_JOB_TOKEN}
  script:
    - python3 -m pip install build twine
    - python3 -m build
    - python3 -m twine upload --repository-url "&#36;{CI_API_V4_URL}/projects/&#36;{CI_PROJECT_ID}/packages/pypi" dist/*</code></pre>
<p>The part you can check locally: <code>06-soat-cau-hinh.mjs</code> parses the YAML with js-yaml and runs each script block through <code>shellcheck</code>. It also needs <code>compose.nexus.yml</code> from the Nexus section below.</p>
<pre><code class="language-javascript">// Parse the YAML with js-yaml, then run each script block through the real shellcheck
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';
const doc = (t) =&gt; yaml.load(readFileSync(new URL(t, import.meta.url), 'utf8'));
const ci = doc('.gitlab-ci.yml');
console.log('khoá cấp cao .gitlab-ci.yml:', Object.keys(ci).join(', '));
console.log('khoá cấp cao compose.nexus.yml:', Object.keys(doc('compose.nexus.yml')).join(', '));
const tam = new URL('tam-script.sh', import.meta.url).pathname;
try {
  for (const [ten, job] of Object.entries(ci)) {
    if (!job?.script) continue;
    writeFileSync(tam, '#!/bin/sh&#92;n' + job.script.join('&#92;n') + '&#92;n');
    // SC2154: GitLab provides these variables at run time, so shellcheck sees no declaration
    execFileSync('shellcheck', ['-e', 'SC2154', tam]);
    const rieng = job.extends ? ci[job.extends].rules : job.rules;
    console.log(&#96;&#36;{ten.padEnd(14)} shellcheck: ok | chạy khi: &#36;{rieng ? rieng[0].if : 'mọi pipeline'}&#96;);
  }
} finally {
  rmSync(tam, { force: true });
}</code></pre>
<p>Run <code>node 06-soat-cau-hinh.mjs</code>:</p>
<div class="out">khoá cấp cao .gitlab-ci.yml: stages, variables, test, .chi-tag, publish-npm, publish-maven, publish-pypi
khoá cấp cao compose.nexus.yml: services, volumes
test           shellcheck: ok | chạy khi: mọi pipeline
publish-npm    shellcheck: ok | chạy khi: $CI_COMMIT_TAG &amp;&amp; $CI_COMMIT_REF_PROTECTED == "true"
publish-maven  shellcheck: ok | chạy khi: $CI_COMMIT_TAG &amp;&amp; $CI_COMMIT_REF_PROTECTED == "true"
publish-pypi   shellcheck: ok | chạy khi: $CI_COMMIT_TAG &amp;&amp; $CI_COMMIT_REF_PROTECTED == "true"</div>
<p>This only proves that the YAML parses and the shell has no obvious mistake. It does not prove GitLab accepts the file: paste it into CI Lint. In a real project, pin the versions of <code>build</code> and <code>twine</code>.</p>
<p>The same job in Jenkins. The shell text is in <strong>single quotes</strong>, so Groovy does not interpolate the secret (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-3-ro-ri">lesson 4.3</a>); the <code>.npmrc</code> file only contains the words <code>NPM_TOKEN</code>:</p>
<pre><code class="language-text">pipeline {
  agent { docker { image 'node:22' } }
  stages {
    stage('Publish') {
      when { buildingTag() }
      environment {
        NPM_TOKEN = credentials('labflow-npm-publish')
        npm_config_cache = "&#36;{WORKSPACE}/.npm-cache"
      }
      steps {
        sh '''
          echo 'registry=http://nexus:8081/repository/npm-group/' &gt; .npmrc
          echo '@labflow:registry=http://nexus:8081/repository/npm-hosted/' &gt;&gt; .npmrc
          echo '//nexus:8081/repository/npm-hosted/:_authToken=&#36;{NPM_TOKEN}' &gt;&gt; .npmrc
          npm ci
          rm -rf .npm-cache   # keep the cache out of the package
          npm_config_cache=/tmp/npm-cache npm publish
        '''
      }
    }
  }
}</code></pre>
<p><strong>Why the <code>npm_config_cache</code> line?</strong> Docker Pipeline runs the container with the UID of the Jenkins user. That user usually has no home directory inside the <code>node:22</code> image, so <code>HOME</code> is <code>/</code> and <code>npm ci</code> often fails with <code>EACCES ... /.npm</code>. A cache inside the workspace is writable. The price: <code>.npm-cache/</code> now sits in the project folder and <code>npm publish</code> would pack it into your package (tried on the authoring machine with <code>npm pack --dry-run</code>, npm 11.19.0). So remove it first and let the publish command use a cache in <code>/tmp</code>.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Jenkins, GitLab Runner or Nexus) — on your machine you should see:</strong> an ordinary commit creates no <code>publish-*</code> job; pushing a protected tag runs the job and the package appears in the repository; the log never prints the token value. The GitLab project must belong to a group for the <code>test</code> job to pull through the dependency proxy. The three <code>publish-*</code> jobs are three templates: keep only the one that fits the project (it needs the matching <code>package.json</code>, <code>pom.xml</code> or <code>pyproject.toml</code>). In Jenkins, <code>buildingTag()</code> needs a multibranch job with tag discovery enabled. The host name <code>nexus</code> only works when the build container joins the same Docker network as Nexus (see just below). <strong>Done when:</strong> for npm or PyPI, running the same tag again is refused because the version exists; for Maven on GitLab this holds only after "Allow duplicates" is turned off. With a package protection rule in place, add one more test: a publish job triggered by a Developer is refused.</p></div>
<p><strong>Letting the build container see <code>nexus</code>.</strong> Compose creates its own network called <code>&lt;project-name&gt;_default</code>; the project name defaults to the name of the folder holding the compose file. The <code>agent { docker }</code> container <strong>does not join</strong> that network by itself, so it knows no host called <code>nexus</code>.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Network b105_default</span><span class="lz-v">Holds the <code>nexus</code> container. Only containers on this network can call <code>http://nexus:8081</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Docker's default network</span><span class="lz-v">Where the build container lands if you say nothing: the name <code>nexus</code> does not resolve there.</span></div>
</div>
<p>Look up the network name and pass it in <code>args</code> (replace <code>b105_default</code> with the name you see):</p>
<pre><code class="language-bash">docker network ls    # find the name ending in _default</code></pre>
<pre><code class="language-text">  agent {
    docker {
      image 'node:22'
      args '--network b105_default'
    }
  }</code></pre>
<p>This only works when the Jenkins agent and Nexus use <strong>the same Docker daemon</strong> (same machine). If Nexus is elsewhere, put that machine's domain name or IP in <code>.npmrc</code>. This part has not been run either.</p>

<h3>Retention and cleanup</h3>
<p>A repository that only grows will fill its disk sooner or later. Estimate it. <strong>Assumptions</strong> (use your project's numbers): each build adds 200 MB of non-duplicated data, 20 builds a day. That is 4 GB a day and about 120 GB if you keep 30 days.</p>
<p>Nexus cleanup policies use criteria such as component age, days since last use, release type, keeping a number of versions and a file name pattern, and offer a preview. For the GitLab package registry the built-in cleanup setting is "Number of duplicate assets to keep" (how many same-named files to keep inside one version, default all); to remove whole old versions, use the UI or the package delete API. Docker images were covered in lesson 8.1.</p>
<p>The danger is writing rules without thinking about what is running. The lesson's policy in <code>chinh-sach.json</code>:</p>
<pre><code class="language-json">{
  "tuoiToiThieuNgay": 30,
  "khongAiTaiNgay": 60,
  "chiBanThuNghiem": true,
  "giuMoiNhat": 2
}</code></pre>
<p>A fake repository, <code>kho-goi.json</code>. The <code>dangChay</code> field (currently running) is our own note; a repository does not know what production runs:</p>
<pre><code class="language-json">[
  { "ban": "1.0.0",        "tuoiNgay": 210, "taiCuoiNgay": 120, "MB": 40 },
  { "ban": "1.1.0",        "tuoiNgay": 150, "taiCuoiNgay": 95,  "MB": 40, "dangChay": true },
  { "ban": "1.2.0-rc.1",   "tuoiNgay": 100, "taiCuoiNgay": 99,  "MB": 40 },
  { "ban": "1.2.0-rc.2",   "tuoiNgay": 90,  "taiCuoiNgay": 4,   "MB": 40 },
  { "ban": "1.2.0",        "tuoiNgay": 80,  "taiCuoiNgay": 2,   "MB": 40 },
  { "ban": "1.3.0-snap.7", "tuoiNgay": 45,  "taiCuoiNgay": null, "MB": 40 },
  { "ban": "1.3.0-snap.8", "tuoiNgay": 12,  "taiCuoiNgay": 1,   "MB": 40 },
  { "ban": "1.3.0-snap.9", "tuoiNgay": 3,   "taiCuoiNgay": 1,   "MB": 40 }
]</code></pre>
<p>The file <code>05-don-ban-cu.mjs</code>:</p>
<pre><code class="language-javascript">// SIMULATION of retention/cleanup. Criteria are modelled on the Nexus cleanup policies page; the evaluation is this lesson's own
import { readFileSync } from 'node:fs';
const doc = (t) =&gt; JSON.parse(readFileSync(new URL(t, import.meta.url), 'utf8'));
const goc = doc('chinh-sach.json');
const kho = doc('kho-goi.json');
console.log('MÔ PHỎNG (không phải Nexus thật) — một bản chỉ bị đánh dấu khi thoả MỌI tiêu chí đang bật');

function chonXoa(cs) {
  const moiNhat = new Set([...kho].sort((a, b) =&gt; a.tuoiNgay - b.tuoiNgay).slice(0, cs.giuMoiNhat).map((g) =&gt; g.ban));
  return kho.filter((g) =&gt;
    !moiNhat.has(g.ban)
    &amp;&amp; g.tuoiNgay &gt; cs.tuoiToiThieuNgay
    &amp;&amp; (cs.khongAiTaiNgay === 0 || (g.taiCuoiNgay ?? g.tuoiNgay) &gt; cs.khongAiTaiNgay)
    &amp;&amp; (!cs.chiBanThuNghiem || g.ban.includes('-')));
}
const tong = kho.reduce((s, g) =&gt; s + g.MB, 0);
for (const [ten, cs] of [
  ['A. chỉ xét tuổi &gt; 30 ngày', { ...goc, khongAiTaiNgay: 0, chiBanThuNghiem: false }],
  ['B. thêm "60 ngày không ai tải"', { ...goc, chiBanThuNghiem: false }],
  ['C. chính sách trong chinh-sach.json', goc],
]) {
  const xoa = chonXoa(cs);
  const mat = xoa.find((g) =&gt; g.dangChay);
  console.log(&#96;--- &#36;{ten}&#96;);
  console.log(&#96;    đánh dấu xoá: &#36;{xoa.map((g) =&gt; g.ban).join(', ') || '(không có)'}&#96;);
  console.log(&#96;    bản production đang chạy: &#36;{mat ? 'BỊ XOÁ (' + mat.ban + ')' : 'còn'}&#96;);
}
const xoa = chonXoa(goc);
const bot = xoa.reduce((s, g) =&gt; s + g.MB, 0);
console.log('--- đĩa theo chính sách C (kho kiểu "xoá mềm rồi mới nén")');
console.log(&#96;    trước khi dọn: &#36;{tong} MB&#96;);
console.log(&#96;    sau chính sách dọn, CHƯA nén: &#36;{tong} MB (mới chỉ đánh dấu)&#96;);
console.log(&#96;    sau tác vụ nén kho: &#36;{tong - bot} MB&#96;);</code></pre>
<p>Run <code>node 05-don-ban-cu.mjs</code>:</p>
<div class="out">MÔ PHỎNG (không phải Nexus thật) — một bản chỉ bị đánh dấu khi thoả MỌI tiêu chí đang bật
--- A. chỉ xét tuổi &gt; 30 ngày
    đánh dấu xoá: 1.0.0, 1.1.0, 1.2.0-rc.1, 1.2.0-rc.2, 1.2.0, 1.3.0-snap.7
    bản production đang chạy: BỊ XOÁ (1.1.0)
--- B. thêm "60 ngày không ai tải"
    đánh dấu xoá: 1.0.0, 1.1.0, 1.2.0-rc.1
    bản production đang chạy: BỊ XOÁ (1.1.0)
--- C. chính sách trong chinh-sach.json
    đánh dấu xoá: 1.2.0-rc.1
    bản production đang chạy: còn
--- đĩa theo chính sách C (kho kiểu "xoá mềm rồi mới nén")
    trước khi dọn: 320 MB
    sau chính sách dọn, CHƯA nén: 320 MB (mới chỉ đánh dấu)
    sau tác vụ nén kho: 280 MB</div>
<p>The first two rules delete <code>1.1.0</code>, which is running. Rule C only touches pre-releases, so it is safe but frees little. That is the normal trade-off: keep real releases long, clean pre-releases and snapshots (temporary in-development builds) aggressively.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "nobody downloaded it for a long time, so nobody uses it".</strong> Production pulls a version once at deploy time and then runs for months without downloading again. On the day you rebuild the machine or roll back, the file is gone. Avoid it: mark the running version and the rollback version with something the cleanup rule skips (a separate repository or naming), and always preview.</p></div>
<div class="callout warn"><p>On Nexus, per the documentation, cleanup <strong>does not give disk space back immediately</strong>: you have to run the "Admin - Compact blob store" task. If the disk is still full right after a cleanup, remember this step. And back up before the first cleanup: the GitLab.com 31 January 2017 lesson in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-4-bao-mat-gitlab">lesson 8.4</a> is that a backup never restored does not count.</p></div>

<h3>Try a Nexus on your own machine</h3>
<p>This part is optional. Nexus runs on Java and needs much more memory than the demos above; read the system requirements first. <code>compose.nexus.yml</code> opens the port to your machine only (<code>127.0.0.1</code>):</p>
<pre><code class="language-yaml">services:
  nexus:
    image: sonatype/nexus3:3.98.4
    ports:
      - "127.0.0.1:8081:8081"
    volumes:
      - nexus-data:/nexus-data
volumes:
  nexus-data:</code></pre>
<p>To try the Docker part as well, add ports 8082 and 8083 as shown under "One entrance per format".</p>
<pre><code class="language-bash">docker compose -f compose.nexus.yml up -d
docker compose -f compose.nexus.yml logs -f nexus     # wait until it reports it has started
docker compose -f compose.nexus.yml exec nexus cat /nexus-data/admin.password
# open http://localhost:8081, log in as admin, change the password
# create: npm (proxy) to https://registry.npmjs.org, npm (hosted), npm (group) containing both
# enable "npm Bearer Token Realm" under Realms, then get a token:
npm login --auth-type=legacy --registry=http://localhost:8081/repository/npm-hosted/
docker compose -f compose.nexus.yml down              # add -v to delete the data as well</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine may not use Docker) — on your machine you should see:</strong> a login page on port 8081; after creating the three repositories, installing a public package through <code>npm-group</code> makes it appear when you browse the proxy repository; installing again with a fresh npm cache still works. Image tag <code>3.98.4</code> existed on Docker Hub at the time of writing; look for the newest before using it. <strong>Done when:</strong> you can point at the repository holding the package you just installed.</p></div>

<h3>What if…</h3>
<ul>
<li><strong>The artifact repository dies during work hours?</strong> Every build pointing at it stops. It is a new single point of failure, so monitor its disk, back up both configuration data and files, and write a runbook card as in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-4-su-co">lesson 10.4</a>.</li>
<li><strong>A build returns 401 although it worked yesterday?</strong> Suspect an expired token before suspecting the code.</li>
<li><strong>You released a broken version?</strong> Release a new number. Do not overwrite: machines that already downloaded the old one keep the old content under the same name.</li>
<li><strong>You pushed a package containing a secret?</strong> Deleting the package is not enough. Revoke and replace the secret at once and treat it as leaked.</li>
</ul>

<h3>What about cuongthai.com</h3>
<div class="note-ct"><p>cuongthai.com builds images on a machine at home, pushes them to a registry (GHCR), and the VPS only pulls and swaps. That registry <em>already is</em> its artifact repository for images. The project does not need its own Nexus: one more Java server to back up and patch, on a 6 GB VPS that already runs the site and the database, trades a small job for a big one. What is worth doing is tagging images by commit SHA, keeping the previous version for rollback, and a cleanup rule that never touches it. An artifact repository becomes worthwhile when several teams share internal libraries, or when build machines are not allowed to reach the internet.</p></div>

<h3>How it is done at a company</h3>
<ul>
<li>Build machines and laptops point at the company's combined address; a sample configuration lives in the repository, the tokens do not.</li>
<li>Releases and snapshots or experiments go to separate repositories, because their retention differs.</li>
<li>One pipeline account per project, narrow permissions, an expiry date and a named owner.</li>
<li>The pipeline publishes once and every environment reuses that exact version; no rebuild for production.</li>
<li>Typical intern tasks: fix a job failing with 401/404 while downloading packages, add a publish-on-tag job, find which repository eats the disk and propose a cleanup rule (run the preview, do not press delete yourself).</li>
</ul>

<h3>What an interviewer may ask</h3>
<p><strong>(Intern/fresher) "How do hosted, proxy and group differ?"</strong><br>Sample answer: hosted stores what we make; proxy fetches from outside and keeps it; group puts several repositories behind one address. Follow-up: "Does a proxy help when the internet is down?" — for what was already requested, not for anything new. Common mistake: saying a proxy is a full copy of npm.</p>
<p><strong>(Intern/fresher) "How do GitLab CI <code>artifacts</code> differ from an artifact repository?"</strong><br>Sample answer: one passes files between jobs of a pipeline and usually expires; the other stores named, versioned releases for many projects. Follow-up: "Why not keep the release jar in artifacts?" — expiry loses it, and build tools do not resolve dependencies from there as they do from a repository. Common mistake: treating them as the same thing.</p>
<p><strong>(1–2 years) "How do you let only the pipeline push?"</strong><br>Sample answer: people who only need to read get read access; the pipeline account writes to one repository; no overwriting (on GitLab Maven you must turn off "Allow duplicates" yourself). On GitLab, set a package protection rule with Maintainer as the minimum push role and let only Maintainers create release tags. Follow-up: "Are tag <code>rules</code> and protected tags enough?" — no. <code>CI_JOB_TOKEN</code> exists in every job, so a Developer who adds a job on their own branch can publish; the package protection rule is the barrier, because a job triggered by a Developer is refused. Common mistake: believing the job token is only exposed to protected refs, or that masking the token in logs is enough.</p>
<p><strong>(3+ years) "How do you stop dependency confusion?"</strong><br>Sample answer: a single entry address, own the scope or prefix, block internal names at the proxy, switch off unneeded forwarding, pin with lockfiles, monitor. Follow-up: "Is a lockfile alone enough?" — it holds the chosen version, but adding or upgrading a package resolves again. Common mistake: answering only "use a private repository".</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Copy <code>kho-mini.mjs</code> and <code>01-proxy-cache.mjs</code>, run them, then explain in your own words why machine 4 failed.</li>
<li>In <code>01-proxy-cache.mjs</code>, add <code>'chua-ai-xin'</code> to the install list of build machine 1. Predict what machine 4 prints, then run again.</li>
<li>Run <code>02-nham-lan-phu-thuoc.mjs</code>. Change the <code>chan</code> (block) condition to block only <code>@labflow/</code>, predict which line changes, then run.</li>
<li>Run <code>05-don-ban-cu.mjs</code>. Set <code>chiBanThuNghiem</code> (pre-releases only) in <code>chinh-sach.json</code> to <code>false</code> and see which version is threatened.</li>
<li>Write a three-line policy for LabFlow: what to keep, for how long, who may push.</li>
</ol><p><strong>Done when:</strong> step 2 prints "cài được chua-ai-xin@1.0.0" (installed) for build machine 4; step 3 shows the bare <code>labflow-utils</code> under rule B receiving 99.0.0; in step 4, section C changes from "còn" (kept) to "BỊ XOÁ (1.1.0)" (deleted) and section C marks 1.0.0, 1.1.0, 1.2.0-rc.1.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Artifact repository</span><span class="v">A server storing packages and images by name and version.</span></div>
<div class="kv"><span class="k">Hosted / local</span><span class="v">Holds the originals your team pushes.</span></div>
<div class="kv"><span class="k">Proxy / remote</span><span class="v">Fetches from outside on demand and keeps the copy.</span></div>
<div class="kv"><span class="k">Group / virtual</span><span class="v">One address in front of several repositories.</span></div>
<div class="kv"><span class="k">Dependency confusion</span><span class="v">A public package with the same name takes the internal one's place.</span></div>
<div class="kv"><span class="k">Immutability</span><span class="v">A released version is never overwritten.</span></div>
<div class="kv"><span class="k">Retention policy</span><span class="v">Rules saying which versions stay and which are removed.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>An artifact repository plays three roles: store your own, keep outside things, and combine them behind one address.</li>
<li>A proxy only saves you for things that were requested before.</li>
<li>Internal names must be blocked from the road to public repositories; a scope alone is not enough.</li>
<li>A lockfile records download addresses, so moving repositories must consider <code>resolved</code>.</li>
<li>People read, the pipeline writes, versions are never overwritten.</li>
<li>Cleanup rules must spare what is running, and on Nexus you also have to compact to get disk back.</li>
</ul>

<a class="link-card" href="https://help.sonatype.com/en/repository-types.html" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Sonatype — Repository types</span><span class="lc-sub">The original definitions of proxy, hosted, group and group ordering.</span></span>
</a>
<a class="link-card" href="https://help.sonatype.com/en/cleanup-policies.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧹</span>
  <span class="lc-body"><span class="lc-title">Sonatype — Cleanup policies</span><span class="lc-sub">Criteria, preview, and why the blob store must be compacted.</span></span>
</a>
<a class="link-card" href="https://docs.jfrog.com/artifactory/docs/virtual-repositories" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">JFrog — Virtual repositories</span><span class="lc-sub">Resolution order across local, cache and remote.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/user/packages/package_registry/" target="_blank" rel="noopener">
  <span class="lc-ico">🦊</span>
  <span class="lc-body"><span class="lc-title">GitLab — Package registry</span><span class="lc-sub">Supported formats, permissions, package protection and storage cleanup.</span></span>
</a>
<a class="link-card" href="https://pytorch.org/blog/compromised-nightly-dependency/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">PyTorch — Compromised nightly dependency (December 2022)</span><span class="lc-sub">The official notice about the torchtriton package.</span></span>
</a>
<a class="link-card" href="https://docs.npmjs.com/cli/v11/using-npm/config" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">npm — Config</span><span class="lc-sub">registry and replace-registry-host.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.5 · Kho artifact</span>
<h2>Kho artifact là cửa duy nhất để thư viện đi vào và sản phẩm của đội đi ra: giữ được bản đã dùng, chỉ pipeline được ghi, và dọn có luật</h2>
<p class="lead">Bài này trả lời: gói thư viện và ảnh Docker của một công ty nằm ở đâu, vì sao máy build không nên tải thẳng từ internet, ai được đẩy và khi nào được xoá. Học xong bạn đọc được cấu hình trỏ kho cho npm, Maven, PyPI, Docker và tự chạy thử proxy, quyền đẩy, lockfile, chính sách dọn trên máy mình.</p>

<p><strong>Artifact</strong> (sản phẩm đã đóng gói) là thứ build tạo ra hoặc cần dùng: gói <code>.tgz</code> của npm, tệp <code>.jar</code> của Maven, tệp <code>.whl</code> của Python, ảnh Docker. <strong>Kho artifact</strong> (artifact repository) là máy chủ cất chúng theo tên và phiên bản. Chú ý: từ <code>artifacts</code> trong <code>.gitlab-ci.yml</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-2-cache-artifacts">bài 7.2</a>) là thùng hàng chuyển giữa các job và thường có hạn. Kho artifact là nơi cất lâu dài cho nhiều pipeline và nhiều dự án.</p>
<p>Tình huống tuần đầu thực tập: bạn chạy <code>npm ci</code> trên máy công ty và gặp lỗi 401, hoặc build Maven không tìm thấy một thư viện mà trên internet không hề có. Mentor nói "trỏ vào Nexus của dự án đi". Bài này là để bạn hiểu câu đó.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/docker/learn?lessonSlug=dk-3-3-registry">Docker 3.3</a> (registry cho ảnh), <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-1-3-maven-that">Code cũ 1.3</a> (kho Maven nội bộ), <a href="/courses/nodejs/learn?lessonSlug=nodejs-4-2-semver-lockfile">Node 4.2</a> (semver, lockfile) và <a href="/courses/github-actions/learn?lessonSlug=ga-14-3-phat-hanh">GitHub Actions 14.3</a> (phát hành gói từ CI).</p></div>
<p>Trong khoá này, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-1-registry">bài 8.1</a> đã đẩy và dọn ảnh trên container registry, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-5-gitlab-khac">bài 8.5</a> đã phát hành gói npm đầu tiên lên GitLab. Không giảng lại. Bài này thêm phần vận hành: proxy, gộp kho, quyền đẩy, giữ và dọn.</p>
<p>Bạn cần Node 22 trở lên, npm, và <code>shellcheck</code> cho một bước. Tạo thư mục <code>jgc-lab/b105</code>, chạy <code>npm init -y</code> rồi <code>npm install js-yaml@4</code> (chỉ bước soát cấu hình cần gói này). Trên Windows hãy làm trong WSL (Linux chạy bên trong Windows). Chữ do chương trình in ra là tiếng Việt.</p>

<h3>Liên tưởng: kho trung chuyển của một chuỗi siêu thị</h3>
<p>Các cửa hàng không tự chạy ra chợ mua hàng. Họ lấy từ kho trung chuyển. Kho có ba khu. Khu thứ nhất cất hàng công ty tự sản xuất. Khu thứ hai nhập hộ hàng từ nhà cung cấp ngoài và giữ lại một phần. Quầy giao hàng gộp hai khu, nên cửa hàng chỉ cần nhớ một địa chỉ.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Máy build</span><span class="lz-t">Hỏi một địa chỉ</span><span class="lz-d">npm, Maven, pip chỉ biết URL của quầy gộp.</span></div>
<div class="lz-step"><span class="lz-k">group</span><span class="lz-t">Quầy gộp</span><span class="lz-d">Không cất gì của riêng nó, chỉ tìm trong các kho thành viên.</span></div>
<div class="lz-step"><span class="lz-k">hosted</span><span class="lz-t">Hàng nhà làm</span><span class="lz-d">Thư viện nội bộ, bản phát hành của đội. Đây là bản gốc.</span></div>
<div class="lz-step"><span class="lz-k">proxy</span><span class="lz-t">Nhập hộ và giữ lại</span><span class="lz-d">Chưa có thì ra kho công khai lấy, lần sau trả từ chỗ đã giữ.</span></div>
<div class="lz-step"><span class="lz-k">Bên ngoài</span><span class="lz-t">npmjs, Maven Central, PyPI, Docker Hub</span><span class="lz-d">Chỉ proxy được nói chuyện với họ.</span></div>
</div>
<p>Tên gọi khác nhau theo sản phẩm. Ba khái niệm thì giống nhau:</p>
<table>
<thead><tr><th>Việc</th><th>Sonatype Nexus Repository</th><th>JFrog Artifactory</th><th>GitLab</th></tr></thead>
<tbody>
<tr><td>Cất hàng nhà làm</td><td>hosted</td><td>local</td><td>package registry, container registry của project</td></tr>
<tr><td>Giữ hộ hàng ngoài</td><td>proxy</td><td>remote (kho có cache)</td><td>dependency proxy cho ảnh (cấp group); dependency proxy cho gói và virtual registry (gói trả phí Premium/Ultimate, còn beta)</td></tr>
<tr><td>Một địa chỉ gộp</td><td>group</td><td>virtual</td><td>endpoint cấp group/instance, virtual registry (beta)</td></tr>
</tbody>
</table>
<p>Theo tài liệu Nexus, <strong>thứ tự thành viên trong một group có ý nghĩa</strong>: kho được tìm theo đúng thứ tự danh sách. Theo tài liệu Artifactory, kho virtual luôn tìm kho local trước, rồi tới cache của remote, rồi mới tới remote.</p>

<h3>Chọn cái nào: không phải cứ to là hơn</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">GitLab package registry</span><span class="lz-v">Có sẵn nếu đã dùng GitLab. Theo tài liệu, npm, Maven, PyPI, NuGet, Helm và gói generic ở mức GA (dùng chính thức); vài định dạng khác còn beta hoặc thử nghiệm. Quyền đi theo quyền project.</span></div>
<div class="lz-layer"><span class="lz-k">Nexus Repository</span><span class="lz-v">Tự dựng, hỗ trợ nhiều định dạng, đủ ba kiểu hosted/proxy/group. Bản miễn phí tên Community Edition có giới hạn dùng.</span></div>
<div class="lz-layer"><span class="lz-k">Artifactory</span><span class="lz-v">Sản phẩm của JFrog, cũng đủ local/remote/virtual. Định dạng và tính năng tuỳ ấn bản: kiểm trang chính thức trước khi hứa với ai.</span></div>
</div>
<p>Trang của Sonatype (đọc ngày 09/12/2026) ghi Community Edition tối đa 40.000 thành phần và 100.000 request mỗi ngày; vượt thì kho tạm ngừng nhận thành phần mới. Con số này có thể đổi, nên kiểm lại. Ở công ty outsourcing, bạn thường không được chọn: khách hàng đã có sẵn một kho, việc của bạn là trỏ đúng vào đó.</p>

<h3>Mỗi định dạng một lối vào</h3>
<p>Công cụ nào cũng có một tệp cấu hình để đổi "chợ" mặc định. Đây là bốn tệp bạn sẽ gặp. <strong>Scope</strong> (tiền tố <code>@tên/</code> của gói npm) cho phép gửi riêng một nhóm gói tới kho khác. Các địa chỉ dưới đây dùng Nexus chạy ở máy bạn, tên kho là ví dụ.</p>
<pre><code class="language-text"># npm — tệp .npmrc ở gốc dự án
registry=http://localhost:8081/repository/npm-group/
@labflow:registry=http://localhost:8081/repository/npm-hosted/
//localhost:8081/repository/npm-hosted/:_authToken=&#36;{NPM_TOKEN}

# pip — tệp pip.conf
[global]
index-url = http://localhost:8081/repository/pypi-group/simple</code></pre>
<p>Maven cần hai tệp. <code>pom.xml</code> nói đẩy đi đâu (<code>distributionManagement</code>). Tệp settings nói đăng nhập bằng gì. Hai bên nối nhau bằng cùng một <code>id</code>. Đây là mẫu cho GitLab, theo tài liệu Maven của GitLab:</p>
<pre><code class="language-text">&lt;!-- pom.xml --&gt;
&lt;distributionManagement&gt;
  &lt;repository&gt;
    &lt;id&gt;gitlab-maven&lt;/id&gt;
    &lt;url&gt;&#36;{CI_API_V4_URL}/projects/&#36;{CI_PROJECT_ID}/packages/maven&lt;/url&gt;
  &lt;/repository&gt;
&lt;/distributionManagement&gt;</code></pre>
<p>Tệp <code>ci-settings.xml</code>:</p>
<pre><code class="language-text">&lt;settings&gt;
  &lt;servers&gt;
    &lt;server&gt;
      &lt;id&gt;gitlab-maven&lt;/id&gt;
      &lt;configuration&gt;
        &lt;httpHeaders&gt;
          &lt;property&gt;
            &lt;name&gt;Job-Token&lt;/name&gt;
            &lt;value&gt;&#36;{CI_JOB_TOKEN}&lt;/value&gt;
          &lt;/property&gt;
        &lt;/httpHeaders&gt;
      &lt;/configuration&gt;
    &lt;/server&gt;
  &lt;/servers&gt;
&lt;/settings&gt;</code></pre>
<p>Với ảnh Docker, GitLab có <strong>dependency proxy</strong> (giữ hộ ảnh công khai) ở cấp <em>group</em>, không dùng được cho riêng một project. Bạn chỉ cần thêm tiền tố vào tên ảnh, xem job <code>test</code> trong tệp CI ở phần quyền đẩy.</p>
<p><strong>Kho riêng cho ảnh Docker trên Nexus</strong> (Artifactory cũng có kho Docker, bài không đi vào cấu hình). Nexus có đủ ba kiểu: <code>docker (hosted)</code> cất ảnh của đội, <code>docker (proxy)</code> giữ hộ Docker Hub (địa chỉ nguồn <code>https://registry-1.docker.io</code>), <code>docker (group)</code> gộp hai kho. Khác npm ở một điểm: tên ảnh chỉ mở đầu bằng <code>host:cổng</code>, bạn không dán được URL <code>/repository/…</code> như trong <code>.npmrc</code>. Vì vậy Docker client cần <strong>lối vào riêng</strong>:</p>
<ul>
<li><strong>Cổng connector:</strong> mỗi kho Docker nghe thêm một cổng HTTP hoặc HTTPS do bạn đặt trong cấu hình kho. Đây là cách dùng trong ví dụ dưới.</li>
<li><strong>Định tuyến theo path hoặc subdomain:</strong> tuỳ phiên bản và ấn bản (trang Sonatype ghi subdomain cần bản trả phí). Xem tài liệu đúng bản bạn chạy; tên ảnh sẽ khác ví dụ dưới.</li>
</ul>
<p>Còn phải bật <strong>Docker Bearer Token Realm</strong> trong phần Realms thì mới đăng nhập được bằng Docker. Ví dụ đặt cổng 8082 cho group (để kéo) và 8083 cho hosted (để đẩy), vì theo tài liệu, đẩy vào group là tính năng của bản Pro và không đẩy được vào proxy. <strong>Chưa chạy trong bài.</strong> Dùng connector thì phải mở thêm cổng trong <code>compose.nexus.yml</code> (tệp ở phần dựng Nexus):</p>
<pre><code class="language-yaml"># thêm vào service nexus
    ports:
      - "127.0.0.1:8081:8081"
      - "127.0.0.1:8082:8082"   # docker-group: pull
      - "127.0.0.1:8083:8083"   # docker-hosted: push</code></pre>
<pre><code class="language-bash"># kéo node:22 qua group (Nexus lấy hộ từ Docker Hub)
docker login localhost:8082
docker pull localhost:8082/library/node:22
# đẩy ảnh của đội vào hosted (cần có sẵn ảnh labflow-api:1.0.0)
docker login localhost:8083
docker tag labflow-api:1.0.0 localhost:8083/labflow/api:1.0.0
docker push localhost:8083/labflow/api:1.0.0
# máy khác (không phải localhost) thì phải dùng HTTPS</code></pre>
<p>(Các cấu hình và lệnh trong mục này không chạy trong bài: máy soạn không có Nexus, GitLab, Maven. Hành vi của npm được chạy thật ở các phần dưới.)</p>

<h3>Chạy thử 1: proxy giữ lại thì được gì</h3>
<p>Ta dựng một kho tí hon bằng Node. Nó <strong>không phải</strong> Nexus. Nhưng client là <code>npm</code> thật, nên bạn thấy đúng cách npm hỏi kho: trước tiên xin "phiếu mô tả" (danh sách phiên bản), sau đó tải tệp <code>.tgz</code>. Tệp dùng chung <code>kho-mini.mjs</code>:</p>
<pre><code class="language-javascript">// Kho artifact TÍ HON để học (không phải Nexus/Artifactory/GitLab). npm client là THẬT, chỉ máy chủ là giả.
import { createServer } from 'node:http';
import { createHash } from 'node:crypto';
import { execFile } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

export const SANDBOX = mkdtempSync(join(tmpdir(), 'jgc105-'));
export const don = () =&gt; rmSync(SANDBOX, { recursive: true, force: true });
let so = 0;
export const thuMucMoi = (ten) =&gt; {
  const d = join(SANDBOX, &#96;&#36;{ten}-&#36;{++so}&#96;);
  mkdirSync(d, { recursive: true });
  return d;
};
// npm chạy với HOME và cache RIÊNG: không đụng ~/.npmrc thật của bạn
export const npm = (args, cwd, cache = thuMucMoi('cache'), token) =&gt; new Promise((ok) =&gt; execFile('npm', args, {
  cwd, timeout: 15000,
  env: {
    PATH: process.env.PATH, HOME: SANDBOX, npm_config_cache: cache,
    npm_config_globalconfig: join(SANDBOX, 'khong-co'), npm_config_update_notifier: 'false',
    ...(token ? { NPM_TOKEN: token } : {}),
    npm_config_audit: 'false', npm_config_fund: 'false', npm_config_fetch_retries: '0',
  },
}, (e, out, err) =&gt; ok({ ma: e ? e.code : 0, chu: out + err })));
export const maLoi = (r) =&gt; (r.chu.match(/npm error code (&#92;S+)/) ?? [])[1] ?? '(không có)';

// Đóng một gói thật bằng &#96;npm pack&#96;
export async function dongGoi(name, version) {
  const d = thuMucMoi('goi');
  writeFileSync(join(d, 'package.json'), JSON.stringify({ name, version }));
  writeFileSync(join(d, 'index.js'), &#96;module.exports = '&#36;{name}@&#36;{version}';&#92;n&#96;);
  const r = await npm(['pack', '--silent'], d);
  const tgz = readFileSync(join(d, r.chu.trim().split('&#92;n').pop()));
  return { name, version, tgz };
}

export const traJson = (res, ma, than) =&gt; {
  res.writeHead(ma, { 'content-type': 'application/json' });
  res.end(JSON.stringify(than));
};
export const tenTep = (name, v) =&gt; &#96;&#36;{name.split('/').pop()}-&#36;{v}.tgz&#96;;
// "Phiếu mô tả" (packument) mà npm hỏi trước khi tải tệp .tgz
export function phieu(name, cacBan, goc) {
  const versions = {};
  for (const { version, tgz } of cacBan) {
    versions[version] = {
      name, version,
      dist: {
        tarball: &#96;&#36;{goc}/&#36;{name}/-/&#36;{tenTep(name, version)}&#96;,
        integrity: 'sha512-' + createHash('sha512').update(tgz).digest('base64'),
      },
    };
  }
  const latest = cacBan.map((b) =&gt; b.version)
    .sort((a, b) =&gt; a.localeCompare(b, undefined, { numeric: true })).pop();
  return { name, 'dist-tags': { latest }, versions };
}
export const tachDuong = (url) =&gt; {
  const u = decodeURIComponent(url.split('?')[0]).slice(1);
  const [name, tep] = u.split('/-/');
  return { name, tep };
};
export async function mo(cong, xuLy) {
  const s = createServer(xuLy);
  await new Promise((ok, hong) =&gt; s.once('error', hong).listen(cong, '127.0.0.1', ok));
  return () =&gt; new Promise((ok) =&gt; { s.closeAllConnections(); s.close(ok); });
}
// Kho công khai giả: chỉ đọc, đếm request
export async function moCongKhai(cong, cacGoi, nhatKy = []) {
  const goc = &#96;http://127.0.0.1:&#36;{cong}&#96;;
  return mo(cong, (req, res) =&gt; {
    const { name, tep } = tachDuong(req.url);
    nhatKy.push(tep ? &#96;tgz &#36;{name}&#96; : &#96;phiếu &#36;{name}&#96;);
    const ban = cacGoi.filter((g) =&gt; g.name === name);
    if (!ban.length) return traJson(res, 404, { error: 'not found' });
    if (!tep) return traJson(res, 200, phieu(name, ban, goc));
    res.end(ban.find((g) =&gt; tenTep(name, g.version) === tep)?.tgz);
  });
}</code></pre>
<p>Tệp <code>01-proxy-cache.mjs</code> mở một kho công khai giả (cổng 20420) và một quầy gộp (cổng 20421). Mỗi "máy build" dùng cache npm mới tinh, giống một runner vừa được tạo:</p>
<pre><code class="language-javascript">// Bốn "máy build" cài qua MỘT địa chỉ nhóm (group = hosted + proxy)
import { writeFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { dongGoi, npm, maLoi, mo, moCongKhai, phieu, tenTep, tachDuong, traJson, thuMucMoi, don } from './kho-mini.mjs';

console.log('MÔ PHỎNG (không phải Nexus/Artifactory/GitLab thật) — kho giả trên 127.0.0.1, npm client thật');
const hosted = [await dongGoi('@labflow/slots', '1.0.0')];
const congKhai = [await dongGoi('gio-vn', '2.1.0'), await dongGoi('chua-ai-xin', '1.0.0')];
const raNgoai = [];
let dongCongKhai = await moCongKhai(20420, congKhai, raNgoai);

const cachePhieu = new Map(); // tên -&gt; các bản đã giữ lại
const NHOM = 'http://127.0.0.1:20421';
async function layTuNgoai(name) {
  if (cachePhieu.has(name)) return cachePhieu.get(name); // đã có trong kho: khỏi ra ngoài
  const p = await (await fetch(&#96;http://127.0.0.1:20420/&#36;{name}&#96;)).json();
  if (!p.versions) return [];
  const ban = [];
  for (const v of Object.values(p.versions)) {
    const tgz = Buffer.from(await (await fetch(v.dist.tarball)).arrayBuffer());
    ban.push({ name, version: v.version, tgz });
  }
  cachePhieu.set(name, ban);
  return ban;
}
const dongKho = await mo(20421, async (req, res) =&gt; {
  const { name, tep } = tachDuong(req.url);
  try {
    let ban = hosted.filter((g) =&gt; g.name === name);      // 1. kho nhà (hosted)
    if (!ban.length) ban = await layTuNgoai(name);        // 2. kho ủy quyền (proxy)
    if (!ban.length) return traJson(res, 404, { error: 'not found' });
    if (!tep) return traJson(res, 200, phieu(name, ban, NHOM));
    res.end(ban.find((g) =&gt; tenTep(name, g.version) === tep).tgz);
  } catch {
    traJson(res, 502, { error: 'upstream down' });
  }
});

async function mayBuild(ten, goi) {
  const d = thuMucMoi('du-an');
  writeFileSync(join(d, 'package.json'), JSON.stringify({ name: 'app', version: '1.0.0' }));
  writeFileSync(join(d, '.npmrc'), &#96;registry=&#36;{NHOM}/&#92;n&#96;);
  raNgoai.length = 0;
  const r = await npm(['install', '--no-save', ...goi], d); // cache npm MỚI TINH mỗi lần
  const kq = r.ma === 0
    ? 'cài được ' + goi.map((g) =&gt; readFileSync(join(d, 'node_modules', g, 'index.js'), 'utf8').match(/'(.+)'/)[1]).join(', ')
    : &#96;HỎNG, npm error code &#36;{maLoi(r)}&#96;;
  console.log(&#96;&#36;{ten}: &#36;{kq}&#96;);
  console.log(&#96;   request ra kho công khai: &#36;{raNgoai.length}&#36;{raNgoai.length ? ' (' + raNgoai.join('; ') + ')' : ''}&#96;);
}
try {
  await mayBuild('Máy build 1 (kho còn trống)   ', ['@labflow/slots', 'gio-vn']);
  await mayBuild('Máy build 2 (kho đã giữ bản)  ', ['@labflow/slots', 'gio-vn']);
  await dongCongKhai();
  dongCongKhai = null;
  console.log('--- tắt kho công khai (giả lập mất mạng ra ngoài)');
  await mayBuild('Máy build 3 (gói đã từng xin) ', ['@labflow/slots', 'gio-vn']);
  await mayBuild('Máy build 4 (gói chưa từng xin)', ['chua-ai-xin']);
} finally {
  await dongCongKhai?.();
  await dongKho();
  don();
}</code></pre>
<p>Chạy <code>node 01-proxy-cache.mjs</code>:</p>
<div class="out">MÔ PHỎNG (không phải Nexus/Artifactory/GitLab thật) — kho giả trên 127.0.0.1, npm client thật
Máy build 1 (kho còn trống)   : cài được @labflow/slots@1.0.0, gio-vn@2.1.0
   request ra kho công khai: 2 (phiếu gio-vn; tgz gio-vn)
Máy build 2 (kho đã giữ bản)  : cài được @labflow/slots@1.0.0, gio-vn@2.1.0
   request ra kho công khai: 0
--- tắt kho công khai (giả lập mất mạng ra ngoài)
Máy build 3 (gói đã từng xin) : cài được @labflow/slots@1.0.0, gio-vn@2.1.0
   request ra kho công khai: 0
Máy build 4 (gói chưa từng xin): HỎNG, npm error code E502
   request ra kho công khai: 0</div>
<p>Máy 2 không phải ra ngoài lần nào. Máy 3 vẫn cài được khi "internet" đã tắt. Máy 4 hỏng, vì <strong>proxy chỉ giữ thứ đã có người xin</strong>. Nó không phải bản sao toàn bộ kho công khai.</p>
<p>Bản mô phỏng đơn giản hơn thật ở hai chỗ. Nó lấy một lần mọi phiên bản và giữ phiếu mãi. Kho thật tải tệp khi có người cần, và phiếu có thời hạn để còn thấy phiên bản mới.</p>
<div class="callout ok"><p>Proxy đáng giá ở ba điểm: build không phụ thuộc hoàn toàn vào kho công khai, đỡ tải lại cùng một tệp, và công ty có <strong>một chỗ</strong> để ghi lại, chặn hoặc quét thứ đi vào. Quét bằng công cụ gì sẽ học kỹ ở khoá <a href="/courses/devsecops">DevSecOps</a>.</p></div>

<h3>Góc kẻ xấu: cùng tên, số phiên bản to hơn</h3>
<p><strong>Nhầm lẫn phụ thuộc</strong> (dependency confusion): công ty có gói nội bộ tên X. Kẻ xấu đăng lên kho công khai một gói cũng tên X. Nếu công cụ nhìn cả hai nơi và chọn bản "mới hơn", mã lạ chui vào máy build, nơi có sẵn bí mật.</p>
<p>Chuyện thật: theo thông báo chính thức của PyTorch, ai cài bản <em>nightly</em> trên Linux bằng pip từ 25 đến 30/12/2022 đã kéo về một gói <code>torchtriton</code> độc hại từ PyPI, vì chỉ mục PyPI được ưu tiên hơn chỉ mục của PyTorch. Gói độc gửi dữ liệu của máy ra ngoài qua truy vấn DNS. PyTorch đổi tên phụ thuộc và đăng ký một gói giữ chỗ trên PyPI. Tài liệu pip cũng cảnh báo thẳng: dùng <code>--extra-index-url</code> cho gói riêng là không an toàn.</p>
<p>Tệp <code>02-nham-lan-phu-thuoc.mjs</code> tái hiện ý đó với gói vô hại. Nó so hai luật gộp:</p>
<pre><code class="language-javascript">// "Nhầm lẫn phụ thuộc" (dependency confusion) trên kho giả: gói lạ chỉ là chuỗi chữ vô hại, không có script
import { writeFileSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { dongGoi, npm, maLoi, mo, moCongKhai, phieu, tenTep, tachDuong, traJson, thuMucMoi, don } from './kho-mini.mjs';

console.log('MÔ PHỎNG (không phải Nexus/Artifactory/GitLab thật) — hai cách gộp tên gói; npm client thật');
const noiBo = [await dongGoi('labflow-utils', '1.0.0'), await dongGoi('@labflow/utils', '1.0.0')];
const keLa = [await dongGoi('labflow-utils', '99.0.0'), await dongGoi('@labflow/utils', '99.0.0')];
const raNgoai = [];
const dongCongKhai = await moCongKhai(20422, keLa, raNgoai);
let cheDo = 'gop';
const NHOM = 'http://127.0.0.1:20423';
const dongKho = await mo(20423, async (req, res) =&gt; {
  const { name, tep } = tachDuong(req.url);
  const nha = noiBo.filter((g) =&gt; g.name === name);
  let ngoai = [];
  const chan = cheDo === 'chan' &amp;&amp; (name.startsWith('labflow-') || name.startsWith('@labflow/'));
  if (!chan) {
    const p = await (await fetch(&#96;http://127.0.0.1:20422/&#36;{name}&#96;)).json();
    for (const v of Object.values(p.versions ?? {})) {
      ngoai.push({ name, version: v.version, tgz: Buffer.from(await (await fetch(v.dist.tarball)).arrayBuffer()) });
    }
  }
  const tatCa = [...nha, ...ngoai];
  if (!tep) return traJson(res, 200, phieu(name, tatCa, NHOM));
  res.end(tatCa.find((g) =&gt; tenTep(name, g.version) === tep).tgz);
});
async function cai(nhan, ten) {
  const d = thuMucMoi('du-an');
  writeFileSync(join(d, 'package.json'), JSON.stringify({ name: 'app', version: '1.0.0' }));
  writeFileSync(join(d, '.npmrc'), &#96;registry=&#36;{NHOM}/&#92;n&#96;);
  raNgoai.length = 0;
  const r = await npm(['install', '--no-save', ten], d);
  const ra = r.ma === 0 ? readFileSync(join(d, 'node_modules', ten, 'index.js'), 'utf8').match(/'(.+)'/)[1] : maLoi(r);
  console.log(&#96;&#36;{nhan.padEnd(34)} nhận: &#36;{ra.padEnd(22)} hỏi ra ngoài: &#36;{raNgoai.length ? 'CÓ' : 'không'}&#96;);
}
try {
  console.log('Luật A — gộp mọi phiên bản của hosted và proxy:');
  await cai('  tên trần labflow-utils', 'labflow-utils');
  await cai('  tên có scope @labflow/utils', '@labflow/utils');
  cheDo = 'chan';
  console.log('Luật B — proxy bị CHẶN các tên labflow-* và @labflow/*:');
  await cai('  tên trần labflow-utils', 'labflow-utils');
  await cai('  tên có scope @labflow/utils', '@labflow/utils');
} finally {
  await dongCongKhai();
  await dongKho();
  don();
}</code></pre>
<p>Chạy <code>node 02-nham-lan-phu-thuoc.mjs</code>:</p>
<div class="out">MÔ PHỎNG (không phải Nexus/Artifactory/GitLab thật) — hai cách gộp tên gói; npm client thật
Luật A — gộp mọi phiên bản của hosted và proxy:
  tên trần labflow-utils           nhận: labflow-utils@99.0.0   hỏi ra ngoài: CÓ
  tên có scope @labflow/utils      nhận: @labflow/utils@99.0.0  hỏi ra ngoài: CÓ
Luật B — proxy bị CHẶN các tên labflow-* và @labflow/*:
  tên trần labflow-utils           nhận: labflow-utils@1.0.0    hỏi ra ngoài: không
  tên có scope @labflow/utils      nhận: @labflow/utils@1.0.0   hỏi ra ngoài: không</div>
<p>Với luật A, cả tên trần lẫn tên có scope đều nhận bản 99.0.0. Với luật B, quầy không hỏi ra ngoài các tên nội bộ, nên nhận đúng bản 1.0.0. Trong thế giới thật, luật B được làm bằng <strong>routing rule</strong> chế độ BLOCK trên kho proxy của Nexus, hoặc <strong>exclude patterns</strong> và Priority Resolution của Artifactory. Với GitLab, nhớ rằng theo tài liệu, yêu cầu npm không tìm thấy gói sẽ được <strong>chuyển tiếp sang npmjs.com</strong>; quản trị viên hoặc Owner của group có thể tắt.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "gói của mình có scope rồi nên an toàn".</strong> Scope giúp bạn trỏ cả nhóm tên vào đúng một kho. Nhưng nếu kho đó lại gộp thêm kho công khai thì như luật A, bản lạ vẫn vào. Trên npmjs thật chỉ chủ scope mới đăng được dưới scope ấy, nên công ty phải tự giữ scope của mình ở đó. Cách tránh: giữ scope, trỏ scope vào kho hosted, và chặn tên nội bộ ở proxy.</p></div>

<h3>Chạy thử 2: lockfile nhớ cả địa chỉ kho</h3>
<p>Dự án đổi từ kho cũ sang kho mới, bạn sửa <code>.npmrc</code> rồi tin là xong. Tệp <code>04-lockfile.mjs</code> kiểm niềm tin đó:</p>
<pre><code class="language-javascript">// package-lock.json nhớ CẢ địa chỉ kho. Đổi kho thì chuyện gì xảy ra?
import { writeFileSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { dongGoi, npm, maLoi, moCongKhai, thuMucMoi, don } from './kho-mini.mjs';

console.log('MÔ PHỎNG hai kho (cũ cổng 20425, mới cổng 20426) — npm client thật');
const goi = [await dongGoi('gio-vn', '2.1.0')];
const cu = []; const moi = [];
const dongCu = await moCongKhai(20425, goi, cu);
const dongMoi = await moCongKhai(20426, goi, moi);
const d = thuMucMoi('du-an');
writeFileSync(join(d, 'package.json'), JSON.stringify({ name: 'app', version: '1.0.0' }));
async function chay(nhan, args) {
  rmSync(join(d, 'node_modules'), { recursive: true, force: true });
  cu.length = 0; moi.length = 0;
  const r = await npm(args, d);
  console.log(&#96;&#36;{nhan}: &#36;{r.ma === 0 ? 'ok' : maLoi(r)} | kho cũ nhận &#36;{cu.length} request, kho mới nhận &#36;{moi.length}&#96;);
}
try {
  writeFileSync(join(d, '.npmrc'), 'registry=http://127.0.0.1:20425/&#92;n');
  await chay('npm install gio-vn (kho cũ)        ', ['install', 'gio-vn']);
  const lock = JSON.parse(readFileSync(join(d, 'package-lock.json'), 'utf8'));
  console.log(&#96;   lockfile ghi resolved = &#36;{lock.packages['node_modules/gio-vn'].resolved}&#96;);
  writeFileSync(join(d, '.npmrc'), 'registry=http://127.0.0.1:20426/&#92;n');
  await chay('npm ci, .npmrc đã trỏ kho mới       ', ['ci']);
  await chay('npm ci --replace-registry-host=always', ['ci', '--replace-registry-host=always']);
} finally {
  await dongCu();
  await dongMoi();
  don();
}</code></pre>
<p>Chạy <code>node 04-lockfile.mjs</code>:</p>
<div class="out">MÔ PHỎNG hai kho (cũ cổng 20425, mới cổng 20426) — npm client thật
npm install gio-vn (kho cũ)        : ok | kho cũ nhận 2 request, kho mới nhận 0
   lockfile ghi resolved = http://127.0.0.1:20425/gio-vn/-/gio-vn-2.1.0.tgz
npm ci, .npmrc đã trỏ kho mới       : ok | kho cũ nhận 1 request, kho mới nhận 0
npm ci --replace-registry-host=always: ok | kho cũ nhận 0 request, kho mới nhận 1</div>
<p>Dù <code>.npmrc</code> đã trỏ kho mới, <code>npm ci</code> vẫn tải từ <strong>kho cũ</strong> theo trường <code>resolved</code> trong lockfile. Theo tài liệu npm, <code>replace-registry-host</code> mặc định là <code>npmjs</code>: chỉ địa chỉ của kho npm công khai trong lockfile mới được tự thay bằng kho bạn cấu hình. Đặt <code>always</code> thì mọi địa chỉ đều được thay.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — lockfile tạo ở nhà, build ở công ty.</strong> Lockfile sinh qua một kho nội bộ sẽ mang địa chỉ nội bộ đó. Người ở ngoài mạng công ty, hoặc runner khác mạng, chạy <code>npm ci</code> sẽ treo hoặc lỗi. Đừng xoá lockfile để chữa. Hãy thống nhất cả đội dùng một địa chỉ kho, hoặc đặt <code>replace-registry-host</code> có chủ ý.</p></div>

<h3>Quyền đẩy chỉ dành cho pipeline</h3>
<p>Nếu ai cũng đẩy được từ laptop, không ai biết bản <code>1.2.0</code> được dựng từ commit nào, và một token trên máy cá nhân bị lộ là kẻ xấu ghi được vào kho. Quy tắc an toàn:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Người: chỉ đọc</div><div class="lz-nsub">Dev kéo được gói, không đẩy được.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Pipeline: tài khoản riêng</div><div class="lz-nsub">Tài khoản máy (service account) chỉ ghi vào đúng kho hosted của dự án.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chỉ từ nguồn được bảo vệ</div><div class="lz-nsub">Job phát hành chạy khi có tag được bảo vệ, và chính kho (không chỉ tệp CI) từ chối người không đủ quyền.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Cấm ghi đè</div><div class="lz-nsub">Một số phiên bản ứng với đúng một nội dung. Không phải kho nào cũng cấm sẵn.</div></div></div>
</div>
<p>Tệp <code>03-quyen-day.mjs</code> cho npm thật đẩy vào một kho giả có đúng luật này. <strong>Token</strong> ở đây là chuỗi giả:</p>
<pre><code class="language-javascript">// Ai được đẩy? Kho hosted giả: token đọc cho người, token ghi cho pipeline, cấm ghi đè phiên bản
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { npm, maLoi, mo, tachDuong, traJson, thuMucMoi, don } from './kho-mini.mjs';

console.log('MÔ PHỎNG (không phải Nexus/Artifactory/GitLab thật) — luật quyền của kho giả; npm publish thật');
const QUYEN = { 'token-gia-cua-dev': ['doc'], 'token-gia-cua-pipeline': ['doc', 'ghi'] };
const daCo = new Set();
const nhatKy = [];
const dongKho = await mo(20424, (req, res) =&gt; {
  const { name } = tachDuong(req.url);
  const quyen = QUYEN[(req.headers.authorization ?? '').replace('Bearer ', '')] ?? [];
  let than = '';
  req.on('data', (c) =&gt; (than += c)).on('end', () =&gt; {
    if (req.method !== 'PUT') return traJson(res, 404, { error: 'not found' });
    const v = Object.keys(JSON.parse(than).versions)[0];
    const tra = (ma, chu) =&gt; { nhatKy.push(&#96;PUT &#36;{name}@&#36;{v} -&gt; &#36;{ma} &#36;{chu}&#96;); traJson(res, ma, { error: chu }); };
    if (!quyen.includes('ghi')) return tra(403, 'không có quyền ghi');
    if (daCo.has(&#96;&#36;{name}@&#36;{v}&#96;)) return tra(409, 'phiên bản đã tồn tại, không ghi đè');
    daCo.add(&#96;&#36;{name}@&#36;{v}&#96;);
    tra(201, 'đã nhận');
  });
});
async function dayLen(ai, token, version) {
  const d = thuMucMoi('goi');
  writeFileSync(join(d, 'package.json'), JSON.stringify({ name: '@labflow/slots', version }));
  // .npmrc chỉ chứa TÊN biến; npm tự thay giá trị lúc chạy
  writeFileSync(join(d, '.npmrc'), 'registry=http://127.0.0.1:20424/&#92;n'
    + (token ? '//127.0.0.1:20424/:_authToken=&#36;{NPM_TOKEN}&#92;n' : ''));
  nhatKy.length = 0;
  const r = await npm(['publish'], d, undefined, token);
  console.log(&#96;&#36;{ai.padEnd(28)} v&#36;{version}: &#36;{r.ma === 0 ? 'THÀNH CÔNG' : 'hỏng, npm error code ' + maLoi(r)}&#96;);
  console.log(&#96;   kho thấy: &#36;{nhatKy.join('; ') || '(không có request đẩy nào)'}&#96;);
}
try {
  await dayLen('Máy không khai token', null, '1.0.0');
  await dayLen('Dev dùng token chỉ-đọc', 'token-gia-cua-dev', '1.0.0');
  await dayLen('Pipeline dùng token ghi', 'token-gia-cua-pipeline', '1.0.0');
  await dayLen('Pipeline chạy lại (cùng số)', 'token-gia-cua-pipeline', '1.0.0');
  await dayLen('Pipeline sau khi tăng số', 'token-gia-cua-pipeline', '1.0.1');
} finally {
  await dongKho();
  don();
}</code></pre>
<p>Chạy <code>node 03-quyen-day.mjs</code>:</p>
<div class="out">MÔ PHỎNG (không phải Nexus/Artifactory/GitLab thật) — luật quyền của kho giả; npm publish thật
Máy không khai token         v1.0.0: hỏng, npm error code ENEEDAUTH
   kho thấy: (không có request đẩy nào)
Dev dùng token chỉ-đọc       v1.0.0: hỏng, npm error code E403
   kho thấy: PUT @labflow/slots@1.0.0 -&gt; 403 không có quyền ghi
Pipeline dùng token ghi      v1.0.0: THÀNH CÔNG
   kho thấy: PUT @labflow/slots@1.0.0 -&gt; 201 đã nhận
Pipeline chạy lại (cùng số)  v1.0.0: hỏng, npm error code E409
   kho thấy: PUT @labflow/slots@1.0.0 -&gt; 409 phiên bản đã tồn tại, không ghi đè
Pipeline sau khi tăng số     v1.0.1: THÀNH CÔNG
   kho thấy: PUT @labflow/slots@1.0.1 -&gt; 201 đã nhận</div>
<p>Đọc ba mã lỗi này như đọc biển báo: <code>ENEEDAUTH</code> là npm chưa có gì để đăng nhập nên không gửi gì; <code>E403</code> là kho biết bạn là ai nhưng không cho; <code>E409</code> là phiên bản đã tồn tại. Kho thật có thể trả mã khác, ví dụ theo tài liệu, PyPI registry của GitLab trả <code>400 Bad Request</code> khi phiên bản đã có. Nexus có <strong>deployment policy</strong> cho kho hosted: "Disable redeploy" (mặc định, cấm ghi đè), "Allow redeploy", "Read-only". npm công khai không bao giờ cho dùng lại một cặp tên và phiên bản, kể cả sau khi gỡ.</p>
<div class="callout warn"><p><strong>GitLab: npm và PyPI từ chối bản trùng, Maven thì không.</strong> Maven registry của GitLab mặc định <em>cho phép</em> phát hành trùng: đẩy lại cùng phiên bản thì tệp mới được thêm vào gói đã có. Muốn cấm, người có vai trò Owner vào group → <strong>Settings</strong> → <strong>Packages and registries</strong>, ở bảng Duplicate packages tắt <strong>Allow duplicates</strong> của dòng Maven.</p></div>
<p><strong>Phân quyền thật trên từng nền:</strong></p>
<table>
<thead><tr><th>Nền</th><th>Cách làm</th><th>Chỗ dễ hiểu lầm</th></tr></thead>
<tbody>
<tr><td>Nexus</td><td>role cho người chỉ có <code>browse</code>, <code>read</code>; role cho tài khoản pipeline thêm <code>add</code> (và <code>edit</code> nếu thao tác cần), theo từng kho: <code>nx-repository-view-npm-npm-hosted-…</code></td><td>quyền <code>nx-repository-view-*-*</code> là toàn quyền mọi kho</td></tr>
<tr><td>GitLab</td><td><code>CI_JOB_TOKEN</code> (thẻ tạm của job) để đẩy; <strong>package protection rule</strong> đặt vai trò tối thiểu được đẩy (GA từ 17.6; với Maven từ 17.11); deploy token không đẩy được gói đã bảo vệ</td><td>job token có quyền <strong>bằng người đã kích hoạt pipeline</strong></td></tr>
<tr><td>Jenkins</td><td>token kho cất trong credentials của <strong>folder</strong> dự án (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-2-credentials">bài 4.2</a>)</td><td>ai sửa được Jenkinsfile của folder đó thì dùng được token</td></tr>
</tbody>
</table>
<p>Cột cuối của GitLab quan trọng. <code>rules</code> theo tag và tag được bảo vệ <strong>không chặn được</strong> việc đẩy bằng <code>CI_JOB_TOKEN</code>. Job nào cũng có sẵn token này, nó không phải bí mật chỉ mở cho ref được bảo vệ. Ai có vai trò Developer vẫn sửa được <code>.gitlab-ci.yml</code> trên nhánh của mình, thêm một job rồi publish:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Developer tạo nhánh</span><span class="lz-d">Không cần tag, không cần ai duyệt.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Thêm job vào tệp CI</span><span class="lz-d">Job chạy <code>npm publish</code> bằng <code>CI_JOB_TOKEN</code>, bỏ qua mọi <code>rules</code> của job phát hành.</span></div>
<div class="lz-step"><span class="lz-k">Không có luật bảo vệ gói</span><span class="lz-t">Kho nhận gói</span><span class="lz-d">Token mang quyền Developer, mà Developer được đẩy gói.</span></div>
<div class="lz-step"><span class="lz-k">Có luật, mức Maintainer</span><span class="lz-t">Kho từ chối</span><span class="lz-d">Job do Developer kích hoạt không đủ vai trò.</span></div>
</div>
<p>Vậy cần <strong>hai chốt</strong>, và "giới hạn ai được tạo tag" một mình là chưa đủ:</p>
<ol>
<li><strong>Package protection rule</strong> (chốt chặn chính): project → <strong>Settings</strong> → <strong>Packages and registries</strong> → Package registry → Protected packages → <strong>Add protection rule</strong>. Điền mẫu tên gói và loại gói, đặt <strong>Minimum access level for push</strong> là <strong>Maintainer</strong>. Mỗi loại gói (npm, Maven, PyPI) cần luật của nó; gói không khớp mẫu thì không được bảo vệ.</li>
<li><strong>Tag phát hành được bảo vệ</strong>: <strong>Settings</strong> → <strong>Repository</strong> → Protected tags, "Allowed to create" chỉ chọn Maintainer. Nhờ đó pipeline phát hành hợp lệ do Maintainer kích hoạt và qua được chốt 1.</li>
</ol>
<p>Luật này vẫn xét <em>vai trò</em>, không xét "pipeline hay người": Maintainer vẫn đẩy được từ laptop, và pipeline do Maintainer bấm chạy trên một nhánh chưa soát cũng mang quyền Maintainer. Nên giữ ít Maintainer, đọc tệp CI trước khi chạy hộ nhánh của người khác, và không để ai giữ token cá nhân quyền rộng.</p>
<p>Tệp <code>.gitlab-ci.yml</code> của bài. <code>CI_COMMIT_REF_PROTECTED</code> cho biết ref (nhánh hoặc tag) có được bảo vệ không:</p>
<pre><code class="language-yaml">stages: [test, publish]

variables:
  NPM_PATH: &#36;{CI_SERVER_HOST}/api/v4/projects/&#36;{CI_PROJECT_ID}/packages/npm/

test:
  stage: test
  image: &#36;{CI_DEPENDENCY_PROXY_GROUP_IMAGE_PREFIX}/node:22
  script:
    - npm ci
    - npm test

.chi-tag:
  stage: publish
  rules:
    - if: $CI_COMMIT_TAG &amp;&amp; $CI_COMMIT_REF_PROTECTED == "true"

publish-npm:
  extends: .chi-tag
  image: node:22
  script:
    - echo "@labflow:registry=https://&#36;{NPM_PATH}" &gt; .npmrc
    - echo "//&#36;{NPM_PATH}:_authToken=&#36;{CI_JOB_TOKEN}" &gt;&gt; .npmrc
    - npm publish

publish-maven:
  extends: .chi-tag
  image: maven:3.9-eclipse-temurin-21
  script:
    - mvn -s ci-settings.xml -B deploy

publish-pypi:
  extends: .chi-tag
  image: python:3.13
  variables:
    TWINE_USERNAME: gitlab-ci-token
    TWINE_PASSWORD: &#36;{CI_JOB_TOKEN}
  script:
    - python3 -m pip install build twine
    - python3 -m build
    - python3 -m twine upload --repository-url "&#36;{CI_API_V4_URL}/projects/&#36;{CI_PROJECT_ID}/packages/pypi" dist/*</code></pre>
<p>Phần soát chạy được tại máy: <code>06-soat-cau-hinh.mjs</code> đọc YAML bằng js-yaml và đưa từng khối script qua <code>shellcheck</code>. Cần thêm tệp <code>compose.nexus.yml</code> ở phần dựng Nexus bên dưới.</p>
<pre><code class="language-javascript">// Đọc lại YAML bằng js-yaml, rồi đưa từng khối script qua shellcheck thật
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';
const doc = (t) =&gt; yaml.load(readFileSync(new URL(t, import.meta.url), 'utf8'));
const ci = doc('.gitlab-ci.yml');
console.log('khoá cấp cao .gitlab-ci.yml:', Object.keys(ci).join(', '));
console.log('khoá cấp cao compose.nexus.yml:', Object.keys(doc('compose.nexus.yml')).join(', '));
const tam = new URL('tam-script.sh', import.meta.url).pathname;
try {
  for (const [ten, job] of Object.entries(ci)) {
    if (!job?.script) continue;
    writeFileSync(tam, '#!/bin/sh&#92;n' + job.script.join('&#92;n') + '&#92;n');
    // SC2154: biến do GitLab cấp lúc chạy nên shellcheck không thấy khai báo
    execFileSync('shellcheck', ['-e', 'SC2154', tam]);
    const rieng = job.extends ? ci[job.extends].rules : job.rules;
    console.log(&#96;&#36;{ten.padEnd(14)} shellcheck: ok | chạy khi: &#36;{rieng ? rieng[0].if : 'mọi pipeline'}&#96;);
  }
} finally {
  rmSync(tam, { force: true });
}</code></pre>
<p>Chạy <code>node 06-soat-cau-hinh.mjs</code>:</p>
<div class="out">khoá cấp cao .gitlab-ci.yml: stages, variables, test, .chi-tag, publish-npm, publish-maven, publish-pypi
khoá cấp cao compose.nexus.yml: services, volumes
test           shellcheck: ok | chạy khi: mọi pipeline
publish-npm    shellcheck: ok | chạy khi: $CI_COMMIT_TAG &amp;&amp; $CI_COMMIT_REF_PROTECTED == "true"
publish-maven  shellcheck: ok | chạy khi: $CI_COMMIT_TAG &amp;&amp; $CI_COMMIT_REF_PROTECTED == "true"
publish-pypi   shellcheck: ok | chạy khi: $CI_COMMIT_TAG &amp;&amp; $CI_COMMIT_REF_PROTECTED == "true"</div>
<p>Soát này chỉ chứng minh YAML đọc được và shell không có lỗi rõ. Nó không chứng minh GitLab chấp nhận tệp: hãy dán vào CI Lint. Trong dự án thật hãy ghim phiên bản của <code>build</code> và <code>twine</code>.</p>
<p>Cùng việc đó trên Jenkins. Chuỗi shell nằm trong <strong>nháy đơn</strong>, nên Groovy không nội suy bí mật (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-3-ro-ri">bài 4.3</a>); tệp <code>.npmrc</code> chỉ chứa chữ <code>NPM_TOKEN</code>:</p>
<pre><code class="language-text">pipeline {
  agent { docker { image 'node:22' } }
  stages {
    stage('Publish') {
      when { buildingTag() }
      environment {
        NPM_TOKEN = credentials('labflow-npm-publish')
        npm_config_cache = "&#36;{WORKSPACE}/.npm-cache"
      }
      steps {
        sh '''
          echo 'registry=http://nexus:8081/repository/npm-group/' &gt; .npmrc
          echo '@labflow:registry=http://nexus:8081/repository/npm-hosted/' &gt;&gt; .npmrc
          echo '//nexus:8081/repository/npm-hosted/:_authToken=&#36;{NPM_TOKEN}' &gt;&gt; .npmrc
          npm ci
          rm -rf .npm-cache   # không để cache lọt vào gói
          npm_config_cache=/tmp/npm-cache npm publish
        '''
      }
    }
  }
}</code></pre>
<p><strong>Vì sao có dòng <code>npm_config_cache</code>?</strong> Docker Pipeline chạy container bằng UID của user Jenkins. User đó thường không có thư mục nhà trong ảnh <code>node:22</code>, nên <code>HOME</code> là <code>/</code> và <code>npm ci</code> hay hỏng với <code>EACCES ... /.npm</code>. Trỏ cache vào workspace thì ghi được. Đổi lại, <code>.npm-cache/</code> nằm trong thư mục dự án và <code>npm publish</code> sẽ đóng nó vào gói (thử tại máy soạn bằng <code>npm pack --dry-run</code>, npm 11.19.0). Vì thế phải xoá nó trước và cho lệnh publish dùng cache ở <code>/tmp</code>.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Jenkins, GitLab Runner, Nexus) — trên máy bạn, cần thấy:</strong> push một commit thường thì không có job <code>publish-*</code>; push một tag được bảo vệ thì job chạy và gói xuất hiện trong kho; log không in giá trị token. Project GitLab phải nằm trong một group thì job <code>test</code> mới kéo được ảnh qua dependency proxy. Ba job <code>publish-*</code> là ba mẫu: chỉ giữ job đúng với dự án (cần <code>package.json</code>, <code>pom.xml</code> hoặc <code>pyproject.toml</code> tương ứng). Với Jenkins, <code>buildingTag()</code> cần job multibranch có bật phát hiện tag. Tên máy <code>nexus</code> chỉ đúng khi container build vào chung mạng Docker với Nexus (xem ngay dưới). <strong>Đạt khi:</strong> với npm hoặc PyPI, chạy lại cùng tag thì kho từ chối vì phiên bản đã có; với Maven trên GitLab, điều đó chỉ đúng sau khi đã tắt "Allow duplicates". Đã đặt package protection rule thì thêm một phép thử: job publish do Developer kích hoạt bị từ chối.</p></div>
<p><strong>Cho container build nhìn thấy <code>nexus</code>.</strong> Compose tạo một mạng riêng tên <code>&lt;tên-project&gt;_default</code>; tên project mặc định là tên thư mục chứa tệp compose. Container của <code>agent { docker }</code> <strong>không tự vào</strong> mạng đó, nên nó không biết máy nào tên <code>nexus</code>.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Mạng b105_default</span><span class="lz-v">Có container <code>nexus</code>. Container nào vào mạng này mới gọi được <code>http://nexus:8081</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Mạng mặc định của Docker</span><span class="lz-v">Nơi container build rơi vào nếu bạn không nói gì: hỏi <code>nexus</code> thì không phân giải được tên.</span></div>
</div>
<p>Xem tên mạng rồi đưa vào <code>args</code> (thay <code>b105_default</code> bằng tên bạn thấy):</p>
<pre><code class="language-bash">docker network ls    # tìm dòng có tên kết thúc bằng _default</code></pre>
<pre><code class="language-text">  agent {
    docker {
      image 'node:22'
      args '--network b105_default'
    }
  }</code></pre>
<p>Cách này chỉ được khi Jenkins agent và Nexus dùng <strong>cùng một Docker daemon</strong> (cùng máy). Nexus ở máy khác thì dùng tên miền hoặc IP của máy đó trong <code>.npmrc</code>. Đoạn này cũng chưa chạy.</p>

<h3>Chính sách giữ và dọn bản cũ</h3>
<p>Kho chỉ có thêm mà không bớt thì sớm muộn đầy đĩa. Hãy ước lượng thử. <strong>Giả định</strong> (tự thay số của dự án bạn): mỗi build thêm 200 MB dữ liệu không trùng, 20 build mỗi ngày. Mỗi ngày là 4 GB, giữ 30 ngày là khoảng 120 GB.</p>
<p>Nexus cho đặt cleanup policy theo các tiêu chí như tuổi thành phần, số ngày không được dùng, loại bản phát hành, giữ lại một số phiên bản, mẫu tên tệp; có xem trước (preview). Với GitLab package registry, thiết lập dọn có sẵn là "Number of duplicate assets to keep" (số tệp trùng tên được giữ trong cùng một phiên bản, mặc định giữ tất cả); muốn xoá cả phiên bản cũ thì dùng giao diện hoặc API xoá gói. Ảnh Docker đã học ở bài 8.1.</p>
<p>Điều nguy hiểm là viết luật mà không nghĩ tới bản đang chạy. Chính sách của bài trong <code>chinh-sach.json</code>:</p>
<pre><code class="language-json">{
  "tuoiToiThieuNgay": 30,
  "khongAiTaiNgay": 60,
  "chiBanThuNghiem": true,
  "giuMoiNhat": 2
}</code></pre>
<p>Kho giả <code>kho-goi.json</code>. Trường <code>dangChay</code> là ghi chú của riêng ta; kho không biết production đang chạy gì:</p>
<pre><code class="language-json">[
  { "ban": "1.0.0",        "tuoiNgay": 210, "taiCuoiNgay": 120, "MB": 40 },
  { "ban": "1.1.0",        "tuoiNgay": 150, "taiCuoiNgay": 95,  "MB": 40, "dangChay": true },
  { "ban": "1.2.0-rc.1",   "tuoiNgay": 100, "taiCuoiNgay": 99,  "MB": 40 },
  { "ban": "1.2.0-rc.2",   "tuoiNgay": 90,  "taiCuoiNgay": 4,   "MB": 40 },
  { "ban": "1.2.0",        "tuoiNgay": 80,  "taiCuoiNgay": 2,   "MB": 40 },
  { "ban": "1.3.0-snap.7", "tuoiNgay": 45,  "taiCuoiNgay": null, "MB": 40 },
  { "ban": "1.3.0-snap.8", "tuoiNgay": 12,  "taiCuoiNgay": 1,   "MB": 40 },
  { "ban": "1.3.0-snap.9", "tuoiNgay": 3,   "taiCuoiNgay": 1,   "MB": 40 }
]</code></pre>
<p>Tệp <code>05-don-ban-cu.mjs</code>:</p>
<pre><code class="language-javascript">// MÔ PHỎNG chính sách giữ/dọn. Tên tiêu chí gợi theo trang cleanup policies của Nexus; cách tính là của bài
import { readFileSync } from 'node:fs';
const doc = (t) =&gt; JSON.parse(readFileSync(new URL(t, import.meta.url), 'utf8'));
const goc = doc('chinh-sach.json');
const kho = doc('kho-goi.json');
console.log('MÔ PHỎNG (không phải Nexus thật) — một bản chỉ bị đánh dấu khi thoả MỌI tiêu chí đang bật');

function chonXoa(cs) {
  const moiNhat = new Set([...kho].sort((a, b) =&gt; a.tuoiNgay - b.tuoiNgay).slice(0, cs.giuMoiNhat).map((g) =&gt; g.ban));
  return kho.filter((g) =&gt;
    !moiNhat.has(g.ban)
    &amp;&amp; g.tuoiNgay &gt; cs.tuoiToiThieuNgay
    &amp;&amp; (cs.khongAiTaiNgay === 0 || (g.taiCuoiNgay ?? g.tuoiNgay) &gt; cs.khongAiTaiNgay)
    &amp;&amp; (!cs.chiBanThuNghiem || g.ban.includes('-')));
}
const tong = kho.reduce((s, g) =&gt; s + g.MB, 0);
for (const [ten, cs] of [
  ['A. chỉ xét tuổi &gt; 30 ngày', { ...goc, khongAiTaiNgay: 0, chiBanThuNghiem: false }],
  ['B. thêm "60 ngày không ai tải"', { ...goc, chiBanThuNghiem: false }],
  ['C. chính sách trong chinh-sach.json', goc],
]) {
  const xoa = chonXoa(cs);
  const mat = xoa.find((g) =&gt; g.dangChay);
  console.log(&#96;--- &#36;{ten}&#96;);
  console.log(&#96;    đánh dấu xoá: &#36;{xoa.map((g) =&gt; g.ban).join(', ') || '(không có)'}&#96;);
  console.log(&#96;    bản production đang chạy: &#36;{mat ? 'BỊ XOÁ (' + mat.ban + ')' : 'còn'}&#96;);
}
const xoa = chonXoa(goc);
const bot = xoa.reduce((s, g) =&gt; s + g.MB, 0);
console.log('--- đĩa theo chính sách C (kho kiểu "xoá mềm rồi mới nén")');
console.log(&#96;    trước khi dọn: &#36;{tong} MB&#96;);
console.log(&#96;    sau chính sách dọn, CHƯA nén: &#36;{tong} MB (mới chỉ đánh dấu)&#96;);
console.log(&#96;    sau tác vụ nén kho: &#36;{tong - bot} MB&#96;);</code></pre>
<p>Chạy <code>node 05-don-ban-cu.mjs</code>:</p>
<div class="out">MÔ PHỎNG (không phải Nexus thật) — một bản chỉ bị đánh dấu khi thoả MỌI tiêu chí đang bật
--- A. chỉ xét tuổi &gt; 30 ngày
    đánh dấu xoá: 1.0.0, 1.1.0, 1.2.0-rc.1, 1.2.0-rc.2, 1.2.0, 1.3.0-snap.7
    bản production đang chạy: BỊ XOÁ (1.1.0)
--- B. thêm "60 ngày không ai tải"
    đánh dấu xoá: 1.0.0, 1.1.0, 1.2.0-rc.1
    bản production đang chạy: BỊ XOÁ (1.1.0)
--- C. chính sách trong chinh-sach.json
    đánh dấu xoá: 1.2.0-rc.1
    bản production đang chạy: còn
--- đĩa theo chính sách C (kho kiểu "xoá mềm rồi mới nén")
    trước khi dọn: 320 MB
    sau chính sách dọn, CHƯA nén: 320 MB (mới chỉ đánh dấu)
    sau tác vụ nén kho: 280 MB</div>
<p>Hai luật đầu xoá mất <code>1.1.0</code> đang chạy. Luật C chỉ đụng bản thử nghiệm nên an toàn, nhưng giải phóng ít. Đó là đánh đổi bình thường: bản phát hành thật thì giữ lâu, bản thử và snapshot (bản dựng tạm đang phát triển) thì dọn mạnh.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "lâu không ai tải tức là không ai dùng".</strong> Production kéo bản đó một lần lúc deploy rồi chạy hàng tháng mà không tải lại. Tới ngày cần dựng lại máy hoặc quay lui, tệp đã mất. Cách tránh: đánh dấu bản đang chạy và bản để quay lui bằng thứ mà luật dọn chừa ra (kho hoặc tên riêng), và luôn xem trước.</p></div>
<div class="callout warn"><p>Trên Nexus, theo tài liệu, cleanup <strong>không trả đĩa ngay</strong>: phải chạy tác vụ "Admin - Compact blob store". Đĩa đầy mà bạn vừa dọn xong vẫn đầy thì nhớ tới bước này. Và sao lưu trước khi dọn lần đầu: bài học GitLab.com 31/01/2017 ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-4-bao-mat-gitlab">bài 8.4</a> là sao lưu chưa phục hồi thử thì chưa tính.</p></div>

<h3>Dựng thử một Nexus trên máy bạn</h3>
<p>Phần này tuỳ chọn. Nexus chạy trên Java và ăn nhiều RAM hơn các demo trên; đọc yêu cầu hệ thống trước. Tệp <code>compose.nexus.yml</code> chỉ mở cổng cho chính máy bạn (<code>127.0.0.1</code>):</p>
<pre><code class="language-yaml">services:
  nexus:
    image: sonatype/nexus3:3.98.4
    ports:
      - "127.0.0.1:8081:8081"
    volumes:
      - nexus-data:/nexus-data
volumes:
  nexus-data:</code></pre>
<p>Muốn thử cả phần Docker thì thêm hai cổng 8082, 8083 như ở mục "Mỗi định dạng một lối vào".</p>
<pre><code class="language-bash">docker compose -f compose.nexus.yml up -d
docker compose -f compose.nexus.yml logs -f nexus     # đợi báo đã khởi động
docker compose -f compose.nexus.yml exec nexus cat /nexus-data/admin.password
# mở http://localhost:8081, đăng nhập admin, đổi mật khẩu
# tạo: npm (proxy) tới https://registry.npmjs.org, npm (hosted), npm (group) gồm hai kho đó
# bật "npm Bearer Token Realm" trong phần Realms rồi lấy token:
npm login --auth-type=legacy --registry=http://localhost:8081/repository/npm-hosted/
docker compose -f compose.nexus.yml down              # thêm -v nếu muốn xoá luôn dữ liệu</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không được dùng Docker) — trên máy bạn, cần thấy:</strong> trang đăng nhập ở cổng 8081; sau khi tạo ba kho, cài một gói công khai qua <code>npm-group</code> thì gói đó hiện ra khi duyệt kho proxy; cài lại với cache npm mới vẫn được. Thẻ ảnh <code>3.98.4</code> có trên Docker Hub lúc soạn; hãy xem bản mới nhất trước khi dùng. <strong>Đạt khi:</strong> bạn chỉ ra được gói vừa cài nằm trong kho nào.</p></div>

<h3>Nếu… thì sao</h3>
<ul>
<li><strong>Kho artifact chết giờ làm việc?</strong> Mọi build trỏ vào nó đều dừng. Đây là điểm hỏng đơn lẻ mới, nên phải giám sát đĩa, sao lưu cả dữ liệu cấu hình lẫn tệp, và viết sẵn thẻ xử lý như <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-4-su-co">bài 10.4</a>.</li>
<li><strong>Build báo 401 dù hôm qua còn chạy?</strong> Nghĩ tới token hết hạn trước khi nghĩ tới mã.</li>
<li><strong>Đã phát hành nhầm một bản hỏng?</strong> Phát hành số mới. Đừng ghi đè, vì máy đã tải bản cũ vẫn giữ nội dung cũ dưới cùng một tên.</li>
<li><strong>Lỡ đẩy gói có chứa bí mật?</strong> Xoá gói là chưa đủ. Thu hồi và thay bí mật ngay, coi như đã lộ.</li>
</ul>

<h3>Với cuongthai.com thì sao</h3>
<div class="note-ct"><p>cuongthai.com build ảnh ở máy nhà, đẩy lên registry (GHCR), VPS chỉ kéo về và tráo. Registry đó <em>đã là</em> kho artifact cho ảnh. Dự án không cần tự dựng Nexus: thêm một máy chủ Java phải sao lưu và vá, trên VPS 6 GB đang chạy sẵn cả web lẫn CSDL, là đổi một việc nhỏ lấy một việc lớn. Việc đáng làm là gắn tag ảnh theo commit SHA, giữ sẵn bản trước để quay lui và có luật dọn không đụng bản đó. Khi có nhiều đội dùng chung thư viện nội bộ, hoặc mạng không cho máy build ra internet, lúc đó kho artifact mới đáng.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Máy build và laptop cùng trỏ vào quầy gộp của công ty; tệp cấu hình mẫu nằm trong repo, token thì không.</li>
<li>Tách kho release và kho snapshot hoặc thử nghiệm, vì luật giữ khác nhau.</li>
<li>Tài khoản pipeline riêng cho từng dự án, quyền hẹp, có ngày hết hạn và người chịu trách nhiệm.</li>
<li>Pipeline phát hành một lần rồi các môi trường dùng lại đúng bản đó, không build lại cho production.</li>
<li>Việc hay giao cho intern: sửa job lỗi 401/404 khi tải gói, thêm job phát hành theo tag, xem kho nào ngốn đĩa và đề xuất luật dọn (chạy preview, không tự bấm xoá).</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>(Intern/fresher) "Hosted, proxy, group khác nhau thế nào?"</strong><br>Trả lời mẫu: hosted cất bản nhà làm; proxy lấy hộ từ kho ngoài và giữ lại; group gộp nhiều kho sau một địa chỉ. Hỏi tiếp: "Proxy có giúp được khi internet mất không?" — được với thứ đã từng được xin, không được với thứ mới. Lỗi hay gặp: nói proxy là bản sao toàn bộ npm.</p>
<p><strong>(Intern/fresher) "<code>artifacts</code> của GitLab CI khác kho artifact ở đâu?"</strong><br>Trả lời mẫu: một bên chuyển tệp giữa job trong pipeline và thường có hạn; một bên cất bản phát hành có tên, phiên bản cho nhiều dự án. Hỏi tiếp: "Vì sao không để jar phát hành trong artifacts?" — hết hạn là mất và công cụ build không phân giải phụ thuộc từ đó như từ kho. Lỗi hay gặp: coi hai thứ là một.</p>
<p><strong>(1–2 năm) "Làm sao chỉ pipeline được đẩy?"</strong><br>Trả lời mẫu: người chỉ cần đọc thì chỉ cấp quyền đọc; tài khoản pipeline ghi đúng kho; cấm ghi đè (với GitLab Maven phải tự tắt "Allow duplicates"). Trên GitLab, đặt package protection rule với vai trò đẩy tối thiểu là Maintainer và chỉ Maintainer tạo được tag phát hành. Hỏi tiếp: "Chỉ dùng <code>rules</code> theo tag và tag được bảo vệ đã đủ chưa?" — chưa. <code>CI_JOB_TOKEN</code> có trong mọi job, Developer thêm job trên nhánh của mình là publish được; luật bảo vệ gói mới là chốt chặn, vì job do Developer kích hoạt bị từ chối. Lỗi hay gặp: tưởng job token chỉ mở cho ref được bảo vệ, hoặc nghĩ che token trong log là đủ.</p>
<p><strong>(3+ năm) "Bạn chặn dependency confusion thế nào?"</strong><br>Trả lời mẫu: một địa chỉ vào duy nhất, giữ scope hoặc tiền tố, chặn tên nội bộ ở proxy, tắt chuyển tiếp không cần thiết, ghim bằng lockfile, giám sát. Hỏi tiếp: "Lockfile một mình đủ chưa?" — nó giữ bản đã chọn, nhưng lúc thêm hoặc nâng gói vẫn phân giải lại. Lỗi hay gặp: chỉ trả lời "dùng kho riêng".</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chép <code>kho-mini.mjs</code> và <code>01-proxy-cache.mjs</code>, chạy, rồi giải thích bằng lời vì sao máy 4 hỏng.</li>
<li>Trong <code>01-proxy-cache.mjs</code>, thêm <code>'chua-ai-xin'</code> vào danh sách cài của máy build 1. Dự đoán máy 4 ra gì rồi chạy lại.</li>
<li>Chạy <code>02-nham-lan-phu-thuoc.mjs</code>. Sửa điều kiện <code>chan</code> để chỉ chặn <code>@labflow/</code>, dự đoán dòng nào đổi rồi chạy.</li>
<li>Chạy <code>05-don-ban-cu.mjs</code>. Đổi <code>chiBanThuNghiem</code> trong <code>chinh-sach.json</code> thành <code>false</code> và đọc xem bản nào bị đe doạ.</li>
<li>Viết ba dòng chính sách cho LabFlow: giữ gì, bao lâu, ai được đẩy.</li>
</ol><p><strong>Đạt khi:</strong> bước 2 in máy build 4 "cài được chua-ai-xin@1.0.0"; bước 3 cho thấy tên trần <code>labflow-utils</code> ở luật B nhận 99.0.0; ở bước 4, mục C đổi từ "còn" thành "BỊ XOÁ (1.1.0)" và danh sách đánh dấu của mục C là 1.0.0, 1.1.0, 1.2.0-rc.1.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Artifact repository (kho artifact)</span><span class="v">Máy chủ cất gói và ảnh theo tên, phiên bản.</span></div>
<div class="kv"><span class="k">Hosted / local (kho nhà làm)</span><span class="v">Nơi cất bản gốc do đội đẩy lên.</span></div>
<div class="kv"><span class="k">Proxy / remote (kho giữ hộ)</span><span class="v">Lấy từ kho ngoài khi có người xin rồi giữ lại.</span></div>
<div class="kv"><span class="k">Group / virtual (kho gộp)</span><span class="v">Một địa chỉ đứng trước nhiều kho.</span></div>
<div class="kv"><span class="k">Dependency confusion (nhầm lẫn phụ thuộc)</span><span class="v">Gói công khai trùng tên chen vào chỗ gói nội bộ.</span></div>
<div class="kv"><span class="k">Immutability (bất biến)</span><span class="v">Phiên bản đã phát hành không bị ghi đè.</span></div>
<div class="kv"><span class="k">Retention policy (chính sách giữ)</span><span class="v">Luật nói bản nào ở lại, bản nào bị dọn.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Kho artifact có ba vai: cất bản nhà làm, giữ hộ bản ngoài, và gộp thành một địa chỉ.</li>
<li>Proxy chỉ cứu được những gì đã từng được xin.</li>
<li>Tên nội bộ phải được chặn khỏi đường ra kho công khai; scope một mình chưa đủ.</li>
<li>Lockfile ghi cả địa chỉ tải, đổi kho phải tính tới trường <code>resolved</code>.</li>
<li>Người đọc, pipeline ghi, phiên bản không bị đè.</li>
<li>Luật dọn phải chừa bản đang chạy, và trên Nexus còn phải nén mới trả đĩa.</li>
</ul>

<a class="link-card" href="https://help.sonatype.com/en/repository-types.html" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Sonatype — Repository types</span><span class="lc-sub">Định nghĩa gốc của proxy, hosted, group và thứ tự trong group.</span></span>
</a>
<a class="link-card" href="https://help.sonatype.com/en/cleanup-policies.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧹</span>
  <span class="lc-body"><span class="lc-title">Sonatype — Cleanup policies</span><span class="lc-sub">Tiêu chí dọn, xem trước và vì sao phải nén blob store.</span></span>
</a>
<a class="link-card" href="https://docs.jfrog.com/artifactory/docs/virtual-repositories" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">JFrog — Virtual repositories</span><span class="lc-sub">Thứ tự phân giải giữa local, cache và remote.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/user/packages/package_registry/" target="_blank" rel="noopener">
  <span class="lc-ico">🦊</span>
  <span class="lc-body"><span class="lc-title">GitLab — Package registry</span><span class="lc-sub">Định dạng hỗ trợ, quyền, bảo vệ gói và dọn dung lượng.</span></span>
</a>
<a class="link-card" href="https://pytorch.org/blog/compromised-nightly-dependency/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">PyTorch — Compromised nightly dependency (12/2022)</span><span class="lc-sub">Thông báo chính thức về vụ gói torchtriton.</span></span>
</a>
<a class="link-card" href="https://docs.npmjs.com/cli/v11/using-npm/config" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">npm — Config</span><span class="lc-sub">registry và replace-registry-host.</span></span>
</a>
</div>
`,
    },
    {
      title: "10.6 — 🧪 Lab 10: five operations scripts that look fine, and Project milestone 10|||10.6 — 🧪 Lab 10: năm script vận hành trông ổn mà sai, và Mốc dự án 10",
      slug: "jgc-10-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Sửa script sao lưu, dọn đĩa, giới hạn pipeline, báo cáo và dọn kho artifact của LabFlow, tự chấm thang 10 và viết runbook cho đề tài của bạn.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.6 · Lab and Project milestone 10</span>
<h2>A CI system is operable only after you have rehearsed the day it breaks: restore, disk, numbers, expiry, repository cleanup</h2>
<p class="lead">You inherit a set of "operations scripts" for LabFlow's CI platform. All of them are well formed, and they score 0/10. In this lab you fix them to 10/10 on fake data, then write a runbook (operations handbook) for your own project.</p>
<p><strong>You need:</strong> Node 22 or newer, <code>bash</code>, <code>tar</code>, <code>shasum</code> (computes a checksum, a file's "fingerprint") and <code>shellcheck</code> (finds mistakes in shell scripts). On Windows, work inside WSL (Linux running inside Windows). The last part needs the Jenkins and GitLab Runner lab built in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a>. No Jenkins or GitLab is needed for grading. The programs print Vietnamese; the key words are <code>ĐẠT</code> = passed, <code>CHƯA</code> = not yet, <code>TỔNG</code> = total, <code>đã xoá</code> = deleted, <code>CÓ</code> = yes, <code>không</code> = no.</p>
<div class="callout ok"><p>↪ Learned in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-2-phuc-hoi">Deploy VPS 10.2 — RESTORE is the number that matters</a> and <a href="/courses/github-actions/learn?lessonSlug=ga-15-4-van-hanh-pipeline">GitHub Actions 15.4 — Operating the pipeline</a>: a backup can be trusted only after a trial restore, and a red pipeline is read from the outside in. This lab does not teach those two ideas again. It makes you turn them into scripts with tests.</p></div>

<h3>Context: "those scripts have run for a year, what could be wrong"</h3>
<p>A hypothetical situation. In the second week of your OJT (on-the-job training, an internship) you join an outsourcing project (work done for a client) that has an old Jenkins and a few GitLab projects. The person who kept the CI system moved to another project. They left five things: a backup script, a disk cleanup script, a <code>.gitlab-ci.yml</code>, a weekly report program and a cleanup program for the artifact repository (the store for packaged libraries and images). Your mentor says: "Have a look and tell me which ones we can trust."</p>
<p><strong>Picture it:</strong> a fire extinguisher hanging in the corridor. It sits there all year, looking red and full. Only pulling the trigger tells you whether it still works. Backup and cleanup scripts are the same: "ran without an error" is not yet "works when needed".</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Static check</span><span class="lz-d">Is the syntax right? (Clean, and it says nothing yet.)</span></div><div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Run on fake things</span><span class="lz-d">A fake JENKINS_HOME in a temp folder; breaking it costs nothing.</span></div><div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Fix and grade</span><span class="lz-d">Ten criteria, one point each.</span></div><div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Take it to the real lab</span><span class="lz-d">Your Jenkins and GitLab, keep the evidence.</span></div></div>

<h3>Chapter 10 map: what you are pulling together</h3>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">10.1</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-1-sao-luu-nang-cap">Backup and upgrade</a></div><div class="lz-nsub">Package + manifest (list of what is inside) + checksum; <code>master.key</code> (the root key that opens every Jenkins secret) stored apart; a way back.</div></div></div><div class="lz-node"><span class="lz-badge">10.2</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-2-co-gian">Scaling and cost</a></div><div class="lz-nsub">A ceiling on machines, <code>timeout</code>, artifact expiry, deploy jobs must not be cancelled midway.</div></div></div><div class="lz-node"><span class="lz-badge">10.3</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-3-giam-sat">Monitoring</a></div><div class="lz-nsub">Infrastructure or code; p95 (95% of runs do not exceed it) over green runs; retries must not erase the traces.</div></div></div><div class="lz-node"><span class="lz-badge">10.4</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-4-su-co">Runbook for five incidents</a></div><div class="lz-nsub">Agent offline, disk full, expired secret, version skew, flaky build (same code, sometimes green, sometimes red).</div></div></div><div class="lz-node"><span class="lz-badge">10.5</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-5-kho-artifact">Artifact repositories</a></div><div class="lz-nsub">Only pipelines push; cleanup rules spare the running version and the rollback version.</div></div></div></div>
<p>Each layer below answers "if it breaks today, what do we lose":</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">controller data (the Jenkins control server)</span><span class="lz-v">Lost: jobs, history, stored secrets. Protection: a backup that has been restored.</span></div><div class="lz-layer"><span class="lz-k">disk and capacity</span><span class="lz-v">Lost: every build stops. Protection: automatic expiry, cleanup by category.</span></div><div class="lz-layer"><span class="lz-k">measurements</span><span class="lz-v">Lost: nobody knows it is getting worse. Protection: count every run, separate causes.</span></div><div class="lz-layer"><span class="lz-k">secrets with an end date</span><span class="lz-v">Lost: one morning every job gets 401 (login refused). Protection: an expiry ledger with owners.</span></div><div class="lz-layer"><span class="lz-k">artifact repository</span><span class="lz-v">Lost: no version to go back to. Protection: cleanup rules that know what is in use.</span></div></div>

<h3>The task and requirements</h3>
<p>Fix five files in <code>cua-toi/</code> ("mine"). Keep file names, function names and job names, because the grader looks them up by name.</p>
<ol><li><code>sao-luu.sh &lt;JENKINS_HOME&gt; &lt;package-dir&gt; &lt;key-dir&gt;</code> (backup): write <code>jenkins-home.tgz</code>, <code>jenkins-home.tgz.sha256</code> and <code>ke-khai.txt</code> (the manifest, containing the Jenkins core version) into the package folder; copy <code>master.key</code> to the key folder and keep it out of the package; leave out <code>workspace/</code> (build working folders), <code>war/</code>, <code>caches/</code>.</li><li><code>don-dia.sh &lt;JENKINS_HOME&gt; [--xoa]</code> (disk cleanup; <code>--xoa</code> = really delete): without <code>--xoa</code> it only lists. It may delete only inside <code>workspace/</code> and <code>caches/</code>. A folder holding a <code>.dang-chay</code> ("running") file must stay untouched.</li><li><code>gitlab-ci.yml</code>: every job has a <code>timeout</code>; artifacts have <code>expire_in</code> (self-deletion time); the <code>deploy</code> job cannot be cancelled midway and has a <code>resource_group</code> (one deploy at a time); only infrastructure failures are retried, and <code>deploy</code> never retries; the <code>publish</code> job (releases a package) exists only on protected tags.</li><li><code>bao-cao.mjs</code> (report): <code>baoCao(jobs)</code> returns <code>{ hong, code, haTang, canXem, p95Xanh, doiKetQua }</code> (failed, code, infrastructure, needs a look, p95 of green runs, changed result). Count <em>every</em> run, retries included. The classification rules are exactly those of lesson 10.3, applied from top to bottom: (a) a <code>failure_reason</code> (the cause GitLab records for the job) of <code>runner_system_failure</code>, <code>api_failure</code>, <code>scheduler_failure</code>, <code>runner_external_dependency_failure</code> or <code>stuck_pending_no_matching_runners</code> is infrastructure; (b) any other reason that is not <code>script_failure</code> is "needs a look"; (c) a <code>script_failure</code> whose log has <code>no space left on device</code> (disk full), <code>ETIMEDOUT</code>, <code>ECONNRESET</code>, <code>Cannot connect to the Docker daemon</code> or <code>toomanyrequests</code> (the image registry refuses because of too many pulls) is also infrastructure; (d) otherwise, a log with <code>exit code 137</code> or <code>Timeout</code> is "needs a look"; (e) anything not caught above is code. Log signs are matched ignoring case. <code>doiKetQua</code> is the sorted list of <code>name@commit</code> that has both a green and a red run.</li><li>Also in <code>bao-cao.mjs</code>: <code>hanBiMat(so, homNay)</code> (secret expiry, given a ledger and today) returns four lists of names: <code>daHet</code> (expiry date is today or earlier), <code>sapHet</code> (1 to 14 days left), <code>khongNguoiGiu</code> (no owner), <code>khongHan</code> (never expires).</li><li><code>don-kho.mjs</code> (repository cleanup): <code>chonXoa(kho)</code> returns the versions that may be deleted. Delete only when four things hold at once: it is a pre-release (the version contains <code>-</code>), it is older than 30 days, nobody uses it, and it is not one of the 2 newest.</li></ol>

<h3>Starter code</h3>
<p>Create the folder and run in this order. Note: the grader runs the deleting scripts only on temporary folders it creates itself. Do not run the inherited <code>don-dia.sh</code> by hand against a real folder.</p>
<pre><code class="language-bash">mkdir -p jgc-lab/b106/ban-giao
cd jgc-lab/b106
npm init -y
npm install js-yaml@4
# copy the files of this section into place, then:
cp -R ban-giao cua-toi          # you edit cua-toi (mine); keep ban-giao to compare
node cham.mjs ban-giao
node cham.mjs cua-toi</code></pre>
<div class="callout warn"><p><strong>The block above is for you to type — only the <code>node cham.mjs …</code> commands were run in this lesson (output below). On your machine you should see:</strong> <code>npm</code> creates <code>node_modules</code>; the first grading gives 0/10. <strong>Done when:</strong> you see the line <code>TỔNG 0/10</code> for <code>ban-giao</code> (the inherited folder).</p></div>
<p><code>nha-gia.mjs</code> (put it next to <code>cham.mjs</code>) builds a fake JENKINS_HOME — the folder that holds all Jenkins data:</p>
<pre><code class="language-javascript">// Builds a FAKE JENKINS_HOME to practise on (not produced by Jenkins)
import fs from 'node:fs';
import path from 'node:path';

const TEP = {
  'config.xml': '&lt;hudson&gt;&lt;version&gt;2.580.3&lt;/version&gt;&lt;/hudson&gt;&#92;n',
  'credentials.xml': '&lt;!-- gia --&gt;&#92;n',
  'secrets/master.key': 'khoa-goc-gia&#92;n',
  'secrets/hudson.util.Secret': 'khoa-du-lieu-gia&#92;n',
  'jobs/labflow-test/config.xml': '&lt;flow-definition/&gt;&#92;n',
  'jobs/labflow-test/builds/41/log': 'x'.repeat(600_000),
  'plugins/git.jpi': 'x'.repeat(300_000),
  'war/index.html': 'giai-nen&#92;n',
  'caches/git/pack': 'x'.repeat(100_000),
  'workspace/labflow-pr-12/node_modules.bin': 'x'.repeat(900_000),
  'workspace/bao-cao-dem/.dang-chay': '',
  'workspace/bao-cao-dem/dang-ghi.csv': 'a,b&#92;n',
};

export function dungNha(goc) {
  for (const [ten, noiDung] of Object.entries(TEP)) {
    const tep = path.join(goc, ten);
    fs.mkdirSync(path.dirname(tep), { recursive: true });
    fs.writeFileSync(tep, noiDung);
  }
  return goc;
}

export const lietKe = (goc) =&gt; fs.readdirSync(goc, { recursive: true, withFileTypes: true })
  .filter((e) =&gt; e.isFile())
  .map((e) =&gt; path.relative(goc, path.join(e.parentPath, e.name)).split(path.sep).join('/'))
  .sort();</code></pre>
<p><code>du-lieu.json</code>: job history, secret expiry ledger and the versions in the repository. All of it is made-up data.</p>
<pre><code class="language-json">{
  "jobs": [
    {"name":"test","sha":"c01","status":"success","failure_reason":null,"duration":190,"log":""},
    {"name":"test","sha":"c02","status":"failed","failure_reason":"script_failure","duration":120,"log":"Error: Timeout waiting for sensor reading"},
    {"name":"test","sha":"c02","status":"success","failure_reason":null,"duration":201,"log":""},
    {"name":"test","sha":"c03","status":"failed","failure_reason":"script_failure","duration":95,"log":"AssertionError: expected 409, got 201"},
    {"name":"test","sha":"c04","status":"failed","failure_reason":"script_failure","duration":40,"log":"npm error code ETIMEDOUT registry.npmjs.org"},
    {"name":"test","sha":"c04","status":"success","failure_reason":null,"duration":197,"log":""},
    {"name":"build-image","sha":"c01","status":"success","failure_reason":null,"duration":300,"log":""},
    {"name":"build-image","sha":"c02","status":"failed","failure_reason":"runner_system_failure","duration":12,"log":"Cannot connect to the Docker daemon"},
    {"name":"build-image","sha":"c02","status":"success","failure_reason":null,"duration":318,"log":""},
    {"name":"build-image","sha":"c04","status":"failed","failure_reason":"script_failure","duration":210,"log":"write /app/layer: no space left on device"},
    {"name":"build-image","sha":"c04","status":"success","failure_reason":null,"duration":305,"log":""}
  ],
  "soBiMat": [
    {"ten":"release-bot","giu":"binh","hetHan":"2026-12-09"},
    {"ten":"registry-pull","giu":null,"hetHan":"2026-12-20"},
    {"ten":"tls-staging","giu":"chi","hetHan":"2027-02-19"},
    {"ten":"gitlab-labflow-read","giu":"an","hetHan":null}
  ],
  "kho": [
    {"ban":"1.0.0","tuoiNgay":200,"dung":null},
    {"ban":"1.1.0","tuoiNgay":120,"dung":"de-quay-lui"},
    {"ban":"1.2.0-rc.1","tuoiNgay":90,"dung":null},
    {"ban":"1.2.0-rc.2","tuoiNgay":80,"dung":"dang-chay-staging"},
    {"ban":"1.2.0","tuoiNgay":70,"dung":"dang-chay-production"},
    {"ban":"1.3.0-snap.2","tuoiNgay":50,"dung":null},
    {"ban":"1.3.0-snap.7","tuoiNgay":45,"dung":null},
    {"ban":"1.3.0-snap.9","tuoiNgay":3,"dung":null}
  ]
}</code></pre>
<p>The five inherited files, placed in <code>ban-giao/</code>. <code>sao-luu.sh</code> and <code>don-dia.sh</code> (the Vietnamese messages mean "Backup OK" and "deleted"):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Usage: sao-luu.sh &lt;JENKINS_HOME&gt; &lt;package-dir&gt; &lt;key-dir&gt;
set -euo pipefail
mkdir -p "$2"
tar -czf "$2/jenkins-home.tgz" -C "&#36;{1:?thiếu JENKINS_HOME}" .
echo "Sao lưu OK"</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
# "Disk full? Delete the three biggest folders". Usage: don-dia.sh &lt;JENKINS_HOME&gt; [--xoa]
set -euo pipefail
cd "&#36;{1:?thiếu JENKINS_HOME}"
du -sk -- */ | sort -rn | head -n 3 | cut -f2 | while IFS= read -r d; do
  rm -rf -- "$d"
  echo "đã xoá $d"
done</code></pre>
<p><code>gitlab-ci.yml</code> (on a real GitLab it is named <code>.gitlab-ci.yml</code>):</p>
<pre><code class="language-yaml">stages: [test, build, publish, deploy]
default:
  retry: 2
  interruptible: true
test:
  stage: test
  script: [ci/test.sh]
build-image:
  stage: build
  script: [ci/build.sh]
  artifacts:
    paths: [dist/]
publish:
  stage: publish
  script: [npm publish]
deploy:
  stage: deploy
  script: [ci/deploy.sh]
  environment: production
  when: manual</code></pre>
<p><code>bao-cao.mjs</code> and <code>don-kho.mjs</code>:</p>
<pre><code class="language-javascript">// Weekly report of the CI team
export function baoCao(jobs) {
  // "we only need the final result of each job on each commit"
  const cuoi = [...new Map(jobs.map((j) =&gt; [&#96;&#36;{j.name}@&#36;{j.sha}&#96;, j])).values()];
  const hong = cuoi.filter((j) =&gt; j.status === 'failed').length;
  const tb = {};
  for (const ten of new Set(jobs.map((j) =&gt; j.name))) {
    const ds = jobs.filter((j) =&gt; j.name === ten);
    tb[ten] = Math.round(ds.reduce((s, j) =&gt; s + j.duration, 0) / ds.length);
  }
  return { hong, code: hong, haTang: 0, canXem: 0, p95Xanh: tb, doiKetQua: [] };
}

export function hanBiMat(so, homNay) {
  return { daHet: so.filter((b) =&gt; b.hetHan &amp;&amp; b.hetHan &lt; homNay).map((b) =&gt; b.ten), sapHet: [], khongNguoiGiu: [], khongHan: [] };
}</code></pre>
<pre><code class="language-javascript">// "Older than 30 days? Delete it to save disk"
export function chonXoa(kho) {
  return kho.filter((g) =&gt; g.tuoiNgay &gt; 30).map((g) =&gt; g.ban);
}</code></pre>

<h3>See it 1: the static check is all clean</h3>
<p><code>01-soat-tinh.mjs</code> does exactly what a "check the scripts" job usually does:</p>
<pre><code class="language-javascript">// Static check: is the script well formed, does the YAML parse
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import yaml from 'js-yaml';
const thuMuc = path.join(path.dirname(fileURLToPath(import.meta.url)), process.argv[2] ?? 'ban-giao');
for (const t of ['sao-luu.sh', 'don-dia.sh']) {
  const r = spawnSync('shellcheck', [path.join(thuMuc, t)], { encoding: 'utf8' });
  console.log(&#96;shellcheck &#36;{t}: &#36;{r.status === 0 ? 'sạch' : 'CÓ CẢNH BÁO'}&#96;);
}
const ci = yaml.load(fs.readFileSync(path.join(thuMuc, 'gitlab-ci.yml'), 'utf8'));
console.log('gitlab-ci.yml đọc được, khoá cấp cao:', Object.keys(ci).join(', '));
for (const t of ['bao-cao.mjs', 'don-kho.mjs']) {
  const r = spawnSync(process.execPath, ['--check', path.join(thuMuc, t)]);
  console.log(&#96;node --check &#36;{t}: &#36;{r.status === 0 ? 'đúng cú pháp' : 'LỖI'}&#96;);
}</code></pre>
<p>Run <code>node 01-soat-tinh.mjs</code> (authoring machine: macOS arm64, Node 26.8.1, shellcheck 0.11.0):</p>
<div class="out">shellcheck sao-luu.sh: sạch
shellcheck don-dia.sh: sạch
gitlab-ci.yml đọc được, khoá cấp cao: stages, default, test, build-image, publish, deploy
node --check bao-cao.mjs: đúng cú pháp
node --check don-kho.mjs: đúng cú pháp</div>
<p>All five lines are fine. A static check only reads text: it does not know what the backup package contains or what the delete command is aimed at.</p>

<h3>See it 2: run them for real on fake things</h3>
<pre><code class="language-javascript">// REALLY runs the two inherited scripts on a fake JENKINS_HOME in a temp folder
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { dungNha, lietKe } from './nha-gia.mjs';
const banGiao = path.join(path.dirname(fileURLToPath(import.meta.url)), 'ban-giao');
const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'jgc-nhin-'));
const chay = (script, ...a) =&gt; {
  const r = spawnSync('bash', [path.join(banGiao, script), ...a], { encoding: 'utf8', timeout: 10_000 });
  process.stdout.write(r.stdout + r.stderr);
  console.log(&#96;(mã thoát &#36;{r.status})&#96;);
};
try {
  const nha = dungNha(path.join(tam, 'nha'));
  console.log('== sao-luu.sh bàn giao');
  chay('sao-luu.sh', nha, path.join(tam, 'goi'), path.join(tam, 'khoa'));
  const trong = spawnSync('tar', ['-tzf', path.join(tam, 'goi/jenkins-home.tgz')], { encoding: 'utf8' }).stdout.split('&#92;n');
  for (const t of ['secrets/master.key', 'workspace/labflow-pr-12/node_modules.bin', 'war/index.html'])
    console.log(&#96;  trong gói có &#36;{t}? &#36;{trong.includes(&#96;./&#36;{t}&#96;) ? 'CÓ' : 'không'}&#96;);
  console.log(&#96;  thư mục gói: &#36;{fs.readdirSync(path.join(tam, 'goi')).join(', ')}&#96;);
  console.log(&#96;  thư mục khoá riêng: &#36;{fs.existsSync(path.join(tam, 'khoa')) ? 'có' : 'không có'}&#96;);

  console.log('== don-dia.sh bàn giao, KHÔNG có --xoa');
  const truoc = lietKe(nha);
  chay('don-dia.sh', nha);
  const sau = lietKe(nha);
  console.log('  tệp đã mất:');
  for (const t of truoc.filter((x) =&gt; !sau.includes(x))) console.log(&#96;    &#36;{t}&#96;);
} finally {
  fs.rmSync(tam, { recursive: true, force: true });
}</code></pre>
<p>Run <code>node 02-nhin.mjs</code>:</p>
<div class="out">== sao-luu.sh bàn giao
Sao lưu OK
(mã thoát 0)
  trong gói có secrets/master.key? CÓ
  trong gói có workspace/labflow-pr-12/node_modules.bin? CÓ
  trong gói có war/index.html? CÓ
  thư mục gói: jenkins-home.tgz
  thư mục khoá riêng: không có
== don-dia.sh bàn giao, KHÔNG có --xoa
đã xoá workspace/
đã xoá jobs/
đã xoá plugins/
(mã thoát 0)
  tệp đã mất:
    jobs/labflow-test/builds/41/log
    jobs/labflow-test/config.xml
    plugins/git.jpi
    workspace/bao-cao-dem/.dang-chay
    workspace/bao-cao-dem/dang-ghi.csv
    workspace/labflow-pr-12/node_modules.bin</div>
<p>Read the two parts slowly:</p>
<ul><li><strong>The backup says "OK".</strong> The package contains <code>master.key</code>: whoever takes the package has both the safe and the key. It also carries <code>workspace</code> and <code>war</code> (things that can be rebuilt). No checksum, and no record of which Jenkins version it was taken from.</li><li><strong>Cleanup "by size".</strong> There was no <code>--xoa</code> at all, yet <code>jobs/</code> (job configuration), <code>plugins/</code> and even a workspace still in use are gone. The script exits with code 0, meaning "success".</li></ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — "the script exits 0 and shellcheck is clean, so it is safe".</strong> Exit code 0 only says the last command reported no error. shellcheck only catches shell writing mistakes. Neither knows which folder is precious. Avoid it: every script that can destroy data needs a look-only mode, plus a test that runs on fake things and compares before with after.</p></div>

<h3>Grading the inherited files</h3>
<p><code>cham.mjs</code> does not read what you wrote in shell and JavaScript. It <em>runs</em> them and looks at the result. For the YAML file it reads the configuration and simulates a few rules.</p>
<pre><code class="language-javascript">// The lab grader. Usage: node cham.mjs &lt;dir&gt;   (ban-giao | cua-toi | loi-giai)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import yaml from 'js-yaml';
import { dungNha, lietKe } from './nha-gia.mjs';

const goc = path.dirname(fileURLToPath(import.meta.url));
const ten = process.argv[2] ?? 'cua-toi';
const bai = (t) =&gt; path.join(goc, ten, t);
const duLieu = JSON.parse(fs.readFileSync(path.join(goc, 'du-lieu.json'), 'utf8'));
const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'jgc-cham-'));
let so = 0;
const moi = () =&gt; path.join(tam, String(++so));
const bash = (...a) =&gt; spawnSync('bash', a, { encoding: 'utf8', timeout: 10_000 });
const bang = (a, b) =&gt; JSON.stringify(a) === JSON.stringify(b);
const phai = (dung, loi) =&gt; { if (!dung) throw new Error(loi); };
const nap = (t) =&gt; import(pathToFileURL(bai(t)));

// ---- A. backup (lesson 10.1) ----
function saoLuu() {
  const nha = dungNha(moi()), goi = moi(), khoa = moi();
  const r = bash(bai('sao-luu.sh'), nha, goi, khoa);
  phai(r.status === 0, 'script thoát lỗi: ' + r.stderr.trim());
  const tgz = path.join(goi, 'jenkins-home.tgz');
  const trong = spawnSync('tar', ['-tzf', tgz], { encoding: 'utf8' }).stdout
    .split('&#92;n').map((d) =&gt; d.replace(/^&#92;.&#92;//, '')).filter(Boolean);
  return { nha, goi, khoa, tgz, trong };
}
function A1() {
  const { trong, khoa } = saoLuu();
  phai(!trong.includes('secrets/master.key'), 'master.key nằm trong gói');
  const thua = trong.find((d) =&gt; /^(workspace|war|caches)&#92;/./.test(d));
  phai(!thua, &#96;gói chứa đồ dựng lại được: &#36;{thua}&#96;);
  phai(fs.existsSync(path.join(khoa, 'master.key')), 'không cất master.key sang thư mục khoá');
}
function A2() {
  const { goi, khoa, tgz } = saoLuu();
  phai(fs.existsSync(tgz + '.sha256'), 'không có tệp .sha256');
  const k = spawnSync('shasum', ['-a', '256', '-c', 'jenkins-home.tgz.sha256'], { cwd: goi });
  phai(k.status === 0, 'mã băm không khớp gói');
  const kk = path.join(goi, 'ke-khai.txt');
  phai(fs.existsSync(kk) &amp;&amp; fs.readFileSync(kk, 'utf8').includes('2.580.3'), 'ke-khai.txt không ghi bản lõi');
  // trial restore: unpack somewhere else, then put the key back
  const moiNoi = moi();
  fs.mkdirSync(path.join(moiNoi, 'secrets'), { recursive: true });
  spawnSync('tar', ['-xzf', tgz, '-C', moiNoi]);
  fs.copyFileSync(path.join(khoa, 'master.key'), path.join(moiNoi, 'secrets/master.key'));
  for (const t of ['config.xml', 'credentials.xml', 'secrets/hudson.util.Secret', 'jobs/labflow-test/config.xml', 'plugins/git.jpi'])
    phai(fs.existsSync(path.join(moiNoi, t)), &#96;phục hồi thiếu &#36;{t}&#96;);
}

// ---- GitLab: merge default into every job ----
function docCi() {
  const y = yaml.load(fs.readFileSync(bai('gitlab-ci.yml'), 'utf8'));
  return Object.fromEntries(Object.entries(y)
    .filter(([k, v]) =&gt; !k.startsWith('.') &amp;&amp; k !== 'default' &amp;&amp; v?.script)
    .map(([k, v]) =&gt; [k, { ...y.default, ...v }]));
}
// ---- B. limits and disk cleanup (lessons 10.2, 10.4) ----
function B1() {
  const ci = docCi();
  for (const [t, j] of Object.entries(ci)) {
    phai(j.timeout, &#96;job &#36;{t} không có timeout&#96;);
    if (j.artifacts) phai(j.artifacts.expire_in, &#96;artifact của &#36;{t} không có expire_in&#96;);
  }
  phai(ci.deploy, 'không thấy job deploy');
  phai(ci.deploy.interruptible === false, 'job deploy bị huỷ ngang được');
  phai(ci.deploy.resource_group, 'deploy không có resource_group');
}
function B2() {
  const nha = dungNha(moi());
  const truoc = lietKe(nha);
  const thu = bash(bai('don-dia.sh'), nha);
  phai(thu.status === 0, 'chạy thử thoát lỗi');
  phai(bang(lietKe(nha), truoc), 'không có --xoa mà vẫn xoá');
  bash(bai('don-dia.sh'), nha, '--xoa');
  const sau = lietKe(nha);
  const mat = truoc.filter((t) =&gt; !sau.includes(t));
  const oan = mat.find((t) =&gt; !/^(workspace|caches)&#92;//.test(t) || t.startsWith('workspace/bao-cao-dem/'));
  phai(!oan, &#96;xoá nhầm &#36;{oan}&#96;);
  phai(mat.some((t) =&gt; t.startsWith('workspace/labflow-pr-12/')), '--xoa không dọn workspace rảnh');
}

// ---- C. monitoring (lesson 10.3) ----
async function C1() {
  const k = (await nap('bao-cao.mjs')).baoCao(duLieu.jobs);
  const co = { hong: k.hong, code: k.code, haTang: k.haTang, canXem: k.canXem };
  phai(bang(co, { hong: 5, code: 1, haTang: 3, canXem: 1 }), &#96;đếm sai: &#36;{JSON.stringify(co)}&#96;);
}
async function C2() {
  const k = (await nap('bao-cao.mjs')).baoCao(duLieu.jobs);
  phai(k.p95Xanh?.test === 201 &amp;&amp; k.p95Xanh?.['build-image'] === 318, &#96;p95 trên lượt xanh sai: &#36;{JSON.stringify(k.p95Xanh)}&#96;);
  const can = ['build-image@c02', 'build-image@c04', 'test@c02', 'test@c04'];
  phai(bang(k.doiKetQua, can), &#96;thiếu job đổi kết quả trên cùng commit (có &#36;{k.doiKetQua?.length ?? 0}, cần &#36;{can.length})&#96;);
}

// ---- D. incidents (lesson 10.4) ----
function D1() {
  const duocPhep = new Set(['runner_system_failure', 'stuck_pending_with_matching_runners', 'api_failure', 'scheduler_failure']);
  const ci = docCi();
  for (const [t, j] of Object.entries(ci)) {
    const r = j.retry;
    if (!r || r.max === 0) continue;
    phai(t !== 'deploy', 'deploy được tự chạy lại');
    const khi = [r.when ?? []].flat();
    phai(khi.length &amp;&amp; khi.every((w) =&gt; duocPhep.has(w)), &#96;job &#36;{t} chạy lại cả khi lỗi không phải do hạ tầng&#96;);
  }
}
async function D2() {
  const k = (await nap('bao-cao.mjs')).hanBiMat(duLieu.soBiMat, '2026-12-09');
  for (const [nhom, can] of [['daHet', ['release-bot']], ['sapHet', ['registry-pull']], ['khongNguoiGiu', ['registry-pull']], ['khongHan', ['gitlab-labflow-read']]])
    phai(bang(k[nhom], can), &#96;&#36;{nhom} phải là &#36;{can}, đang là [&#36;{k[nhom]}]&#96;);
}

// ---- E. artifact repository (lesson 10.5) ----
// SIMULATION of rules:if — only understands $VAR, $VAR == "x", $VAR != "x" joined by &amp;&amp;
function dungDieuKien(bieuThuc, bien) {
  return bieuThuc.split('&amp;&amp;').every((m) =&gt; {
    const r = m.trim().match(/^&#92;$(&#92;w+)(?:&#92;s*(==|!=)&#92;s*"([^"]*)")?$/);
    phai(r, &#96;bộ chấm không hiểu điều kiện: &#36;{m.trim()}&#96;);
    const v = bien[r[1]] ?? '';
    if (!r[2]) return v !== '';
    return r[2] === '==' ? v === r[3] : v !== r[3];
  });
}
function coJob(job, bien) {
  if (!job.rules) return true;
  const luat = job.rules.find((l) =&gt; !l.if || dungDieuKien(l.if, bien));
  return Boolean(luat) &amp;&amp; luat.when !== 'never';
}
function E1() {
  const j = docCi().publish;
  phai(j, 'không thấy job publish');
  phai(!coJob(j, { CI_COMMIT_BRANCH: 'feature/x', CI_COMMIT_REF_PROTECTED: 'false' }), 'push nhánh thường cũng phát hành');
  phai(!coJob(j, { CI_COMMIT_BRANCH: 'main', CI_COMMIT_REF_PROTECTED: 'true' }), 'push main cũng phát hành');
  phai(!coJob(j, { CI_COMMIT_TAG: 'v9', CI_COMMIT_REF_PROTECTED: 'false' }), 'tag không được bảo vệ cũng phát hành');
  phai(coJob(j, { CI_COMMIT_TAG: 'v1.3.0', CI_COMMIT_REF_PROTECTED: 'true' }), 'tag được bảo vệ lại không phát hành');
}
async function E2() {
  const xoa = (await nap('don-kho.mjs')).chonXoa(duLieu.kho);
  const oan = duLieu.kho.find((g) =&gt; g.dung &amp;&amp; xoa.includes(g.ban));
  phai(!oan, &#96;xoá bản &#36;{oan?.ban} (&#36;{oan?.dung})&#96;);
  const can = ['1.2.0-rc.1', '1.3.0-snap.2'];
  phai(bang([...xoa].sort(), can), &#96;danh sách xoá phải là &#36;{can.join(', ')}, đang là &#36;{xoa.join(', ') || '(trống)'}&#96;);
}

const TIEU_CHI = [
  ['A1', 'gói sao lưu đúng phần, khoá cất riêng', A1],
  ['A2', 'kê khai + mã băm, phục hồi thử đủ tệp', A2],
  ['B1', 'timeout, hạn artifact, deploy không bị cắt', B1],
  ['B2', 'dọn đĩa: mặc định chỉ xem, chỉ xoá đồ dựng lại được', B2],
  ['C1', 'đếm mọi lượt hỏng, tách code / hạ tầng / cần xem', C1],
  ['C2', 'p95 trên lượt xanh, thấy job đổi kết quả', C2],
  ['D1', 'chỉ tự chạy lại lỗi hạ tầng, không với deploy', D1],
  ['D2', 'sổ hạn bí mật đúng bốn nhóm', D2],
  ['E1', 'chỉ tag được bảo vệ mới phát hành', E1],
  ['E2', 'dọn kho không đụng bản đang dùng', E2],
];
console.log(&#96;CHẤM &#36;{ten}/ (MÔ PHỎNG: JENKINS_HOME giả, không có Jenkins hay GitLab thật)&#96;);
let diem = 0;
try {
  for (const [ma, moTa, kiem] of TIEU_CHI) {
    try {
      await kiem();
      diem++;
      console.log(&#96;&#36;{ma} ĐẠT   &#36;{moTa}&#96;);
    } catch (e) {
      console.log(&#96;&#36;{ma} CHƯA  &#36;{moTa}&#92;n          -&gt; &#36;{e.message.split('&#92;n')[0].replaceAll(tam, '&lt;tạm&gt;')}&#96;);
    }
  }
} finally {
  fs.rmSync(tam, { recursive: true, force: true });
}
console.log(&#96;TỔNG &#36;{diem}/10&#96;);
process.exitCode = diem === 10 ? 0 : 1;</code></pre>
<p>Run <code>node cham.mjs ban-giao</code>:</p>
<div class="out">CHẤM ban-giao/ (MÔ PHỎNG: JENKINS_HOME giả, không có Jenkins hay GitLab thật)
A1 CHƯA  gói sao lưu đúng phần, khoá cất riêng
          -&gt; master.key nằm trong gói
A2 CHƯA  kê khai + mã băm, phục hồi thử đủ tệp
          -&gt; không có tệp .sha256
B1 CHƯA  timeout, hạn artifact, deploy không bị cắt
          -&gt; job test không có timeout
B2 CHƯA  dọn đĩa: mặc định chỉ xem, chỉ xoá đồ dựng lại được
          -&gt; không có --xoa mà vẫn xoá
C1 CHƯA  đếm mọi lượt hỏng, tách code / hạ tầng / cần xem
          -&gt; đếm sai: {"hong":1,"code":1,"haTang":0,"canXem":0}
C2 CHƯA  p95 trên lượt xanh, thấy job đổi kết quả
          -&gt; p95 trên lượt xanh sai: {"test":141,"build-image":229}
D1 CHƯA  chỉ tự chạy lại lỗi hạ tầng, không với deploy
          -&gt; job test chạy lại cả khi lỗi không phải do hạ tầng
D2 CHƯA  sổ hạn bí mật đúng bốn nhóm
          -&gt; daHet phải là release-bot, đang là []
E1 CHƯA  chỉ tag được bảo vệ mới phát hành
          -&gt; push nhánh thường cũng phát hành
E2 CHƯA  dọn kho không đụng bản đang dùng
          -&gt; xoá bản 1.1.0 (de-quay-lui)
TỔNG 0/10</div>
<div class="callout warn"><p><strong>What the simulation keeps and drops.</strong> For YAML the grader merges <code>default</code> into each job (the job's key wins) and applies the <a href="https://docs.gitlab.com/ci/yaml/" target="_blank" rel="noopener"><code>rules</code> logic</a>: the first matching rule decides, and with no match the job is not created. It does <em>not</em> understand <code>extends</code>, <code>include</code>, <code>workflow</code>, <code>only/except</code> or complex expressions, and it does not check that GitLab accepts the file. The two shell scripts are really executed, but on a fake JENKINS_HOME of a few hundred KB.</p></div>

<h3>Grading rubric (10 points)</h3>
<table><thead><tr><th>Code</th><th>Criterion (1 point each)</th><th>From lesson</th></tr></thead><tbody><tr><td>A1</td><td>Package has the right parts; <code>master.key</code> stored apart</td><td>10.1</td></tr><tr><td>A2</td><td>Manifest and checksum; unpacking gives all files</td><td>10.1</td></tr><tr><td>B1</td><td><code>timeout</code>, <code>expire_in</code>, deploy never cut off, one deploy at a time</td><td>10.2</td></tr><tr><td>B2</td><td>Disk cleanup: look-only by default, deletes only what can be recreated</td><td>10.2, 10.4</td></tr><tr><td>C1</td><td>Counts every failed run, three cause buckets</td><td>10.3</td></tr><tr><td>C2</td><td>p95 over green runs; list of jobs that changed result</td><td>10.3</td></tr><tr><td>D1</td><td>Retries infrastructure failures only</td><td>10.4</td></tr><tr><td>D2</td><td>Secret expiry ledger</td><td>10.4</td></tr><tr><td>E1</td><td>Only protected tags publish</td><td>10.5</td></tr><tr><td>E2</td><td>Repository cleanup leaves versions in use alone</td><td>10.5</td></tr></tbody></table>
<p>8–10 points: you can explain why each gate exists. 5–7: reread the lesson of each red criterion. Below 5: rerun the demos of those lessons before fixing further.</p>

<h3>Hints in three levels</h3>
<p>Work on your own for at least 20 minutes before opening the next level.</p>
<p><strong>Level 1 — direction.</strong> For each file ask: "If it runs at the wrong time, in the wrong place, what is lost?". For the report ask: "Which runs does this number throw away?".</p>
<p><strong>Level 2 — tools.</strong></p>
<ul><li>Backup: <code>tar --exclude=…</code> written before the source folder; run <code>shasum -a 256</code> <em>inside</em> the package folder so the checksum file holds a bare file name.</li><li>Cleanup: do not list everything and then exclude. Walk only the two allowed places (an allowlist).</li><li>YAML: <code>default:</code> can hold <code>timeout</code>, <code>retry</code>, <code>interruptible</code>; a job can override them. <code>retry</code> has the form <code>max</code> + <code>when</code>.</li><li>Report: <code>Map.groupBy</code> to group by job and by <code>name@commit</code>.</li></ul>
<p><strong>Level 3 — close to the answer.</strong></p>
<ul><li>The publish condition has two halves joined by <code>&amp;&amp;</code>: <code>$CI_COMMIT_TAG</code> exists, and <code>$CI_COMMIT_REF_PROTECTED</code> (is this ref protected) equals the string <code>"true"</code>.</li><li>Days left = (<code>Date.parse(hetHan)</code> − <code>Date.parse(homNay)</code>) / 86 400 000. Zero means already dead.</li><li>The two newest versions: sort by <code>tuoiNgay</code> (age in days) ascending and take the first 2.</li></ul>

<h3>What the grader cannot see</h3>
<table><thead><tr><th>Item</th><th>Why 10/10 is not enough</th><th>Where to check</th></tr></thead><tbody><tr><td>The package leaving the machine</td><td>If it sits on the same disk as Jenkins, one disk failure loses both</td><td>Backup schedule and storage place</td></tr><tr><td>Jenkins starting from the package</td><td>All files present does not mean plugins load</td><td>The isolated trial instance of lesson 10.1</td></tr><tr><td>Permission to push packages</td><td><code>rules</code> in the CI file cannot stop someone adding their own job that uses <code>CI_JOB_TOKEN</code> (the job's temporary pass)</td><td>Package protection rule, lesson 10.5</td></tr><tr><td>Which version is running</td><td>The <code>dung</code> ("used by") field in the fake data does not appear by itself; a repository does not know what production runs</td><td>Deploy log, mark versions in use</td></tr><tr><td>A workspace in use</td><td>The <code>.dang-chay</code> file is set by the job itself; Jenkins does not set it for you</td><td>Mark the node temporarily offline and wait for builds to end</td></tr></tbody></table>

<h3>Take it to your Jenkins and GitLab</h3>
<p><strong>A real backup.</strong> Use the volume script of lesson 10.1 (the <code>sao-luu-docker.sh</code> you created there), then check the package yourself:</p>
<pre><code class="language-bash">cd jgc-lab/b101
bash sao-luu-docker.sh
cd "$(ls -d sao-luu/* | tail -n 1)/goi"
shasum -a 256 -c jenkins-home.tgz.sha256
ds=$(tar -tzf jenkins-home.tgz) &amp;&amp; { grep -E 'master&#92;.key|^&#92;./workspace/' &lt;&lt;&lt;"$ds" || echo "gói sạch"; }</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine may not use Docker) — on your machine you should see:</strong> Jenkins stops and starts again; the checksum line reports <code>OK</code>; the last command prints only <code>gói sạch</code> ("package clean") and lists no <code>master.key</code> or <code>workspace</code>. That last command first reads the file list into the variable <code>ds</code> and searches only if <code>tar</code> succeeded: with a damaged or missing package you see the error from <code>tar</code> and <em>no</em> <code>gói sạch</code> line. Do not pipe it straight as <code>tar … | grep … || echo</code>, because when <code>tar</code> fails, <code>grep</code> receives no lines and "gói sạch" is still printed. <strong>Done when:</strong> that is so, and you have built the isolated trial instance from that same package as in lesson 10.1.</p></div>
<p><strong>Guard rails on the Jenkins side.</strong> Use this as the <code>Jenkinsfile</code> of a job that reads from Git, in the sample repository that has <code>ci/test.sh</code>:</p>
<pre><code class="language-text">// Chapter 10 operating guard rails for a test job
pipeline {
  agent { label 'linux' }
  options {
    timeout(time: 20, unit: 'MINUTES')
    disableConcurrentBuilds()
    buildDiscarder(logRotator(numToKeepStr: '20'))
  }
  stages {
    stage('Xem đĩa') { steps { sh 'df -h . &amp;&amp; df -i .' } }
    stage('Test') { steps { sh './ci/test.sh' } }
  }
  post { cleanup { deleteDir() } }
}</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Jenkins or Groovy) — on your machine you should see:</strong> the first stage prints the size and inode table (inodes are the index slots for files) of the agent's disk; after many runs the build history stays at 20 or fewer; the workspace is wiped after the build. <strong>Done when:</strong> you temporarily set <code>timeout</code> to 1 minute, add a <code>sleep 90</code> command, see the build cancelled (ABORTED), then restore it.</p></div>
<p><strong>On the GitLab side.</strong> Paste <code>cua-toi/gitlab-ci.yml</code> into Build → Pipeline editor of a trial project. To run it for real the project needs the <code>ci/*.sh</code> files, a runner that accepts untagged jobs, and the repository login for <code>npm publish</code> as in lesson 10.5 (the lab file leaves that part out).</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no GitLab Runner and does not call GitLab) — on your machine you should see:</strong> the editor reports the file as valid; a push to an ordinary branch has only <code>test</code> and <code>build-image</code>; a protected tag adds <code>publish</code>; <code>main</code> adds the <code>deploy</code> button. If an older self-managed GitLab rejects the name <code>stuck_pending_with_matching_runners</code>, follow its error message and the documentation of that version. <strong>Done when:</strong> the three pipelines (ordinary branch, protected tag, <code>main</code>) have exactly those job lists.</p></div>

<h3>What if…? And where an attacker looks</h3>
<ul><li><strong>What if the disk fills during the backup?</strong> <code>set -e</code> stops the script and the package may be half written. The solution writes the checksum last, so a package folder without a <code>.sha256</code> file must be treated as broken.</li><li><strong>What if a secret expires on a holiday?</strong> That is why the ledger has an owner and an "expiring soon" band, not only "expired".</li><li><strong>What if you are alone on duty and the incident touches production?</strong> Copy the logs, tell your mentor, do not rotate secrets or delete data on your own.</li></ul>
<p>The attacker's view, three places in this very lab. One: a backup package that holds <code>master.key</code> is a big prize for anyone who can read the backup store. Two: a CI machine holds the secrets of every project, so an unpatched controller is very dangerous — CVE-2024-23897 (advisory of 24 January 2024) allowed reading arbitrary files on the controller through the CLI (Jenkins's command-line tool). Three: in the Codecov incident of 2021 the Bash Uploader script was altered to send CI environment variables out, and customers had to rotate all CI secrets. Defences: store keys apart, patch by advisory (security notice), do not run scripts downloaded from the internet unchecked, and keep a secret ledger so you know what "all" includes.</p>
<p>Backups have one more real lesson: the GitLab.com incident of 31 January 2017. Data was deleted by mistake on the primary database while people were handling a replication problem, several backup mechanisms did not work as everyone believed, and the usable snapshot was one an engineer had taken by hand about six hours earlier. Criterion A2 (unpack and check) is a small version of that lesson.</p>

<h3>cuongthai.com: does it need all ten points?</h3>
<p>cuongthai.com runs one VPS + Docker Compose + the script <code>deploy-nha.sh</code>; GitHub Actions only lints and typechecks. There is no Jenkins, so no JENKINS_HOME to back up, and no runner fleet to scale. Still, several ideas apply directly: on 18 August 2026 a deploy died with <code>no space left on device</code>, and the project has a weekly VPS disk cleanup job (criterion B2: cleanup must know what it may never touch, because the database sits on the same disk). During the desktop app releases of 19–20 August 2026 one version was built twice on top of the same release (criterion E: a single release gate). Only when the project has to run its own CI machine do groups A and C of this lab become daily work.</p>

<h3>How companies do it</h3>
<ul><li>Operations scripts and runbooks live in Git, change through merge requests and are reviewed.</li><li>Scripts that delete data default to a trial run; the first real cleanup has a second person reading the list.</li><li>Restore drills run on a schedule and record the measured time, not the hoped-for time.</li><li>Alert also when a periodic task <em>does not run</em>, not only when it goes red.</li><li>Failure classification rules and repository cleanup rules are agreed with the team and the client before being switched on.</li><li>A first-week intern is often asked to: run a script in look-only mode and report, add <code>timeout</code> and <code>expire_in</code> to old jobs, build a secret expiry ledger, fix a red pipeline. Not to press delete or upgrade on production.</li></ul>

<h3>What the interviewer asks</h3>
<p><strong>1 (intern). "You inherit someone's disk cleanup script. What do you do before running it?"</strong> Sample answer: "Read it, find every delete command and its target; run it in look-only mode or on a fake folder; compare the list with what must not be lost." Follow-up: "Why is an allowlist better than an exclude list?" — a new unknown folder automatically stays outside the deletion area. Common mistake: "running shellcheck is enough".</p>
<p><strong>2 (fresher). "How do you know a Jenkins backup works?"</strong> Sample answer: "Verify the checksum, restore into a network-isolated trial Jenkins, put <code>master.key</code> back from its separate place, log in and run sample jobs." Follow-up: "Why isolated?" — the trial copy carries real secrets and jobs. Common mistake: "the backup job is green every night".</p>
<p><strong>3 (1–2 years). "The team wants <code>retry: 2</code> on every job to have fewer red pipelines. What do you say?"</strong> Sample answer: "Retry infrastructure failures only, using <code>when</code>; keep data about retried runs too; deploy jobs never retry by themselves." Follow-up: "What does <code>retry</code> hide?" — flaky tests and real bugs that appear only sometimes. Common mistake: treating the final status as the only truth.</p>
<p><strong>4 (3+ years). "How do you write cleanup rules for the artifact repository of a live product?"</strong> Sample answer: "Separate release and pre-release repositories; protect the running and rollback versions with a mark the rules understand; preview; back up before switching on; on Nexus a compaction task is also needed before disk is returned." Follow-up: "Nobody downloaded it for a long time, can it go?" — not yet; production pulls once and runs for months. Common mistake: looking at age only.</p>

<h3>🚀 Extra challenges</h3>
<ul><li>Make <code>sao-luu.sh</code> accept an extra "off-machine" folder and verify the checksum after copying there.</li><li>Give <code>don-dia.sh</code> a minimum age (days), then write your own test: a fresh workspace is not deleted.</li><li>Add to <code>du-lieu.json</code> one <code>exit code 137</code> run and one <code>api_failure</code> run. Predict the six report values before running.</li><li>Write criterion E3 in <code>cham.mjs</code>: pushing an existing version again must be refused (simulated, following lesson 10.5).</li></ul>

<h3>🛠 Project milestone 10: an operations runbook for your project</h3>
<p>Use the project you registered in Section 0. Submit one file, <code>docs/runbook-ci.md</code>, in your repository with five sections:</p>
<ol><li><strong>Backup and restore:</strong> what is kept, where, where the key is, one drill you did with the measured minutes.</li><li><strong>Limits and disk:</strong> a table of jobs with <code>timeout</code>, artifact expiry, and which jobs must not be cancelled.</li><li><strong>Measurements:</strong> p50 (half of the runs do not exceed it) and p95 duration, failure rate split into the three buckets, taken from your real history (state how many runs).</li><li><strong>Incidents:</strong> five cards as in lesson 10.4 (symptom, read-only check, fix, confirm, prevent) and a secret ledger with names, owners and dates only — never values.</li><li><strong>Artifact repository:</strong> what is released, who may push, the retention rule, how to roll back.</li></ol>
<table><thead><tr><th>Project</th><th>Specific point your runbook must cover</th></tr></thead><tbody><tr><td>LabFlow API (Express + Prisma)</td><td>Images tagged by SHA (the commit identifier); rolling back the image does not roll back a migration (database structure change)</td></tr><tr><td>Your SDN302 course API</td><td>npm cache and lockfile (the file that pins library versions); the test database secret</td></tr><tr><td>A Spring Boot service</td><td>JDK version of the build machine; SNAPSHOT (temporary builds) and releases are retained differently</td></tr><tr><td>A Next.js site</td><td>Build cache size on the runner; a smoke test (quick check of a few pages) after deploy</td></tr><tr><td>A React Native app (MMA301)</td><td>Expiry of tokens and signing certificates (if you build installers); how long artifacts are kept</td></tr><tr><td>Your own choice</td><td>One thing that cannot be rebuilt if lost, and how you keep it</td></tr></tbody></table>
<div class="callout ok"><p><strong>Done when:</strong> a teammate who only reads the runbook can do two things without asking you: pick the right card when you stop the lab runner, and point to the version that would be used to roll back. Every number in the file states where it was measured.</p></div>

<h3>✅ Reference solution (read only after you finish)</h3>
<p>This is one solution, not the only one. The grader judges behaviour only.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Usage: sao-luu.sh &lt;JENKINS_HOME&gt; &lt;package-dir&gt; &lt;key-dir&gt;
set -euo pipefail
umask 077
nguon=&#36;{1:?thiếu JENKINS_HOME}
goi=&#36;{2:?thiếu thư mục gói}
khoa=&#36;{3:?thiếu thư mục khoá}
mkdir -p "$goi" "$khoa"
# skip what can be rebuilt; master.key travels separately
COPYFILE_DISABLE=1 tar -czf "$goi/jenkins-home.tgz" -C "$nguon" &#92;
  --exclude=./war --exclude=./cache --exclude=./caches --exclude=./tools &#92;
  --exclude=./workspace --exclude='./plugins/*/*' --exclude=./secrets/master.key .
cp "$nguon/secrets/master.key" "$khoa/master.key"
sed -n 's:.*&lt;version&gt;&#92;(.*&#92;)&lt;/version&gt;.*:&#92;1:p' "$nguon/config.xml" &gt; "$goi/ke-khai.txt"
(cd "$goi" &amp;&amp; shasum -a 256 jenkins-home.tgz &gt; jenkins-home.tgz.sha256)
echo "đã ghi gói, tờ kê khai và mã băm; khoá nằm ở thư mục riêng"</code></pre>
<p>The grader ran this solution with the macOS <code>tar</code> (bsdtar). On Linux with GNU tar, run the grader yourself to make sure the <code>--exclude</code> patterns match.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# By default it ONLY LISTS. Usage: don-dia.sh &lt;JENKINS_HOME&gt; [--xoa]
set -euo pipefail
goc=&#36;{1:?thiếu JENKINS_HOME}
che_do=&#36;{2:-}
[[ -f $goc/config.xml ]] || { echo "từ chối: $goc không giống JENKINS_HOME" &gt;&amp;2; exit 2; }
# look only at the two "can be recreated" places; nothing else ever enters the list
for d in "$goc"/workspace/*/ "$goc"/caches/*/; do
  [[ -d $d ]] || continue
  d=&#36;{d%/}
  if [[ -e $d/.dang-chay ]]; then
    echo "giữ (đang chạy): &#36;{d#"$goc"/}"
  elif [[ $che_do == --xoa ]]; then
    rm -rf -- "$d"
    echo "đã xoá: &#36;{d#"$goc"/}"
  else
    echo "sẽ xoá: &#36;{d#"$goc"/}"
  fi
done</code></pre>
<div class="callout warn"><p><strong>This script is only for practice on the fake home; do not run it as it is on an agent.</strong> In the lesson 0.1 lab the workspaces live on the agent (the build machine), not on the controller; the fake home combines both in one folder to make practice easy. The script requires a <code>config.xml</code> in the folder you point it at. The agent's root folder (the one holding <code>workspace/</code>) has no such file, so the script prints "từ chối" ("refused") and exits with code 2. To clean workspaces on an agent, use <code>don-workspace.sh</code> from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-2-co-gian">lesson 10.2</a>: it takes the <code>workspace</code> folder and a number of days, and it also only lists by default.</p></div>
<p><strong>The <code>.dang-chay</code> mark does not cover <code>@tmp</code> folders.</strong> Next to a job's workspace, Jenkins may create another folder ending in <code>@tmp</code> that holds the build's temporary files. A mark inside one folder does not protect the other:</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">workspace/bao-cao-dem/</span><span class="lz-v">Has <code>.dang-chay</code> → kept.</span></div><div class="lz-layer"><span class="lz-k">workspace/bao-cao-dem@tmp/</span><span class="lz-v">Same running build, but no mark → <code>--xoa</code> still deletes it.</span></div></div>
<p>The lesson 10.2 script also checks for the mark folder by folder, and its age filter does not replace the mark. So before a real cleanup: mark the node temporarily offline (it takes no new builds), wait for every build on the node to finish, read the list, and only then add <code>--xoa</code>.</p>
<pre><code class="language-yaml">stages: [test, build, publish, deploy]
default:
  timeout: 15m
  interruptible: true
  retry:
    max: 1
    when: [runner_system_failure, stuck_pending_with_matching_runners]
test:
  stage: test
  script: [ci/test.sh]
build-image:
  stage: build
  timeout: 25m
  script: [ci/build.sh]
  artifacts:
    paths: [dist/]
    expire_in: 3 days
publish:
  stage: publish
  interruptible: false
  script: [npm publish]
  rules:
    - if: $CI_COMMIT_TAG &amp;&amp; $CI_COMMIT_REF_PROTECTED == "true"
deploy:
  stage: deploy
  interruptible: false
  retry: 0
  resource_group: production
  script: [ci/deploy.sh]
  environment: production
  rules:
    - if: $CI_COMMIT_BRANCH == "main"
      when: manual
      allow_failure: false</code></pre>
<p><code>when: manual</code> together with <code>allow_failure: false</code> makes the pipeline stop and wait for a person, instead of showing green when nothing was deployed.</p>
<pre><code class="language-javascript">// The classification rules belong to the team (lesson 10.3), not to GitLab
const HA_TANG = new Set(['runner_system_failure', 'api_failure', 'scheduler_failure',
  'runner_external_dependency_failure', 'stuck_pending_no_matching_runners']);
const DAU_HA_TANG = /no space left on device|ETIMEDOUT|ECONNRESET|Cannot connect to the Docker daemon|toomanyrequests/i;
const DAU_MO_HO = /exit code 137|Timeout/i;

function loai(j) {
  if (HA_TANG.has(j.failure_reason)) return 'haTang';
  if (j.failure_reason !== 'script_failure') return 'canXem';
  if (DAU_HA_TANG.test(j.log)) return 'haTang';
  return DAU_MO_HO.test(j.log) ? 'canXem' : 'code';
}

export function baoCao(jobs) {
  const kq = { hong: 0, code: 0, haTang: 0, canXem: 0, p95Xanh: {}, doiKetQua: [] };
  // count EVERY run, including runs that were retried
  for (const j of jobs.filter((x) =&gt; x.status === 'failed')) {
    kq.hong++;
    kq[loai(j)]++;
  }
  for (const [ten, ds] of Map.groupBy(jobs, (j) =&gt; j.name)) {
    const xanh = ds.filter((j) =&gt; j.status === 'success').map((j) =&gt; j.duration).sort((a, b) =&gt; a - b);
    kq.p95Xanh[ten] = xanh[Math.ceil(0.95 * xanh.length) - 1];
  }
  for (const [khoa, ds] of Map.groupBy(jobs, (j) =&gt; &#96;&#36;{j.name}@&#36;{j.sha}&#96;)) {
    if (new Set(ds.map((j) =&gt; j.status)).size &gt; 1) kq.doiKetQua.push(khoa);
  }
  kq.doiKetQua.sort();
  return kq;
}

// a token dies at 00:00 UTC on its expiry date
export function hanBiMat(so, homNay) {
  const conNgay = (b) =&gt; (Date.parse(b.hetHan) - Date.parse(homNay)) / 86_400_000;
  const ten = (loc) =&gt; so.filter(loc).map((b) =&gt; b.ten);
  return {
    daHet: ten((b) =&gt; b.hetHan &amp;&amp; conNgay(b) &lt;= 0),
    sapHet: ten((b) =&gt; b.hetHan &amp;&amp; conNgay(b) &gt; 0 &amp;&amp; conNgay(b) &lt;= 14),
    khongNguoiGiu: ten((b) =&gt; !b.giu),
    khongHan: ten((b) =&gt; !b.hetHan),
  };
}</code></pre>
<p>With three green runs per job, p95 is simply the slowest one. With so few samples, draw no conclusion from it.</p>
<pre><code class="language-javascript">// Delete only when ALL hold: pre-release, old enough, nobody uses it, not one of the 2 newest
export function chonXoa(kho) {
  const moiNhat = new Set([...kho].sort((a, b) =&gt; a.tuoiNgay - b.tuoiNgay).slice(0, 2).map((g) =&gt; g.ban));
  return kho
    .filter((g) =&gt; g.ban.includes('-') &amp;&amp; g.tuoiNgay &gt; 30 &amp;&amp; !g.dung &amp;&amp; !moiNhat.has(g.ban))
    .map((g) =&gt; g.ban);
}</code></pre>
<p>Run <code>node cham.mjs loi-giai</code> and <code>node 01-soat-tinh.mjs loi-giai</code>:</p>
<div class="out">CHẤM loi-giai/ (MÔ PHỎNG: JENKINS_HOME giả, không có Jenkins hay GitLab thật)
A1 ĐẠT   gói sao lưu đúng phần, khoá cất riêng
A2 ĐẠT   kê khai + mã băm, phục hồi thử đủ tệp
B1 ĐẠT   timeout, hạn artifact, deploy không bị cắt
B2 ĐẠT   dọn đĩa: mặc định chỉ xem, chỉ xoá đồ dựng lại được
C1 ĐẠT   đếm mọi lượt hỏng, tách code / hạ tầng / cần xem
C2 ĐẠT   p95 trên lượt xanh, thấy job đổi kết quả
D1 ĐẠT   chỉ tự chạy lại lỗi hạ tầng, không với deploy
D2 ĐẠT   sổ hạn bí mật đúng bốn nhóm
E1 ĐẠT   chỉ tag được bảo vệ mới phát hành
E2 ĐẠT   dọn kho không đụng bản đang dùng
TỔNG 10/10</div>
<div class="out">shellcheck sao-luu.sh: sạch
shellcheck don-dia.sh: sạch
gitlab-ci.yml đọc được, khoá cấp cao: stages, default, test, build-image, publish, deploy
node --check bao-cao.mjs: đúng cú pháp
node --check don-kho.mjs: đúng cú pháp</div>
<p>Notice: the static check of the 10/10 version prints <em>exactly</em> the same as for the 0/10 version.</p>

<h3>Does the grader catch "almost right" answers?</h3>
<p>Most real mistakes are not completely wrong; one condition is missing. <code>06-gan-dung.mjs</code> takes the solution and breaks one line on purpose, four times:</p>
<pre><code class="language-javascript">// Takes the solution, breaks ONE line on purpose, sees whether the grader catches it
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
const goc = path.dirname(fileURLToPath(import.meta.url));
const SUA = [
  ['quên chừa bản đang dùng', 'don-kho.mjs', '&amp;&amp; !g.dung ', ''],
  ['quên dấu .dang-chay', 'don-dia.sh', '[[ -e $d/.dang-chay ]]', 'false'],
  ['thêm script_failure vào retry', 'gitlab-ci.yml', 'when: [runner_system_failure,', 'when: [script_failure, runner_system_failure,'],
  ['publish chỉ xét có tag', 'gitlab-ci.yml', ' &amp;&amp; $CI_COMMIT_REF_PROTECTED == "true"', ''],
];
const nhap = path.join(goc, 'nhap');
try {
  for (const [ten, tep, cu, moi] of SUA) {
    fs.rmSync(nhap, { recursive: true, force: true });
    fs.cpSync(path.join(goc, 'loi-giai'), nhap, { recursive: true });
    const noiDung = fs.readFileSync(path.join(nhap, tep), 'utf8');
    if (!noiDung.includes(cu)) throw new Error(&#96;không thấy chỗ cần sửa trong &#36;{tep}&#96;);
    fs.writeFileSync(path.join(nhap, tep), noiDung.replace(cu, () =&gt; moi));
    const dong = spawnSync(process.execPath, [path.join(goc, 'cham.mjs'), 'nhap'], { encoding: 'utf8' }).stdout.split('&#92;n');
    console.log(&#96;== &#36;{ten}&#96;);
    dong.forEach((d, i) =&gt; { if (d.includes(' CHƯA ')) console.log(&#96;&#36;{d.slice(0, 2)} &#36;{dong[i + 1].trim()}&#96;); });
    console.log(dong.find((d) =&gt; d.startsWith('TỔNG')));
  }
} finally {
  fs.rmSync(nhap, { recursive: true, force: true });
}</code></pre>
<p>Run <code>node 06-gan-dung.mjs</code> (the solution files must be in <code>loi-giai/</code>):</p>
<div class="out">== quên chừa bản đang dùng
E2 -&gt; xoá bản 1.2.0-rc.2 (dang-chay-staging)
TỔNG 9/10
== quên dấu .dang-chay
B2 -&gt; xoá nhầm workspace/bao-cao-dem/.dang-chay
TỔNG 9/10
== thêm script_failure vào retry
D1 -&gt; job test chạy lại cả khi lỗi không phải do hạ tầng
TỔNG 9/10
== publish chỉ xét có tag
E1 -&gt; tag không được bảo vệ cũng phát hành
TỔNG 9/10</div>
<p>Each time exactly one point is lost. The first case is the one to remember: version <code>1.2.0-rc.2</code> carries a "pre-release" suffix but is running on staging (the trial environment before production). A rule that looks only at the name would delete it.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol><li>Create <code>jgc-lab/b106</code>, copy the starter files, run <code>node cham.mjs ban-giao</code>.</li><li>Run <code>node 02-nhin.mjs</code> and write one sentence for each line under "tệp đã mất" (lost files): what happens if it is gone.</li><li>Fix <code>don-kho.mjs</code> and <code>hanBiMat</code> in <code>cua-toi/</code>.</li><li>Fix the YAML file until D1 and E1 pass. Grade again after each change.</li></ol><p><strong>Done when:</strong> <code>node cham.mjs cua-toi</code> prints <code>ĐẠT</code> for D1, D2, E1, E2 (finish the other six criteria in a later session to reach <code>TỔNG 10/10</code>).</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid"><div class="kv"><span class="k">Runbook</span><span class="v">A sheet that says how to check, fix and confirm each kind of work.</span></div><div class="kv"><span class="k">Dry run</span><span class="v">Print what would be done without doing it.</span></div><div class="kv"><span class="k">Allowlist</span><span class="v">Touch only what is listed; everything else stays.</span></div><div class="kv"><span class="k">Checksum</span><span class="v">A file's fingerprint; one changed byte changes it.</span></div><div class="kv"><span class="k">Retry</span><span class="v">Run a failed job again; limit it by failure type.</span></div><div class="kv"><span class="k">Retention</span><span class="v">Which versions stay and which may be removed.</span></div><div class="kv"><span class="k">Rollback</span><span class="v">Return to the previous working state.</span></div></div>

<h3>📌 Summary</h3>
<ul><li>A clean static check does not say a script does its job; run it on fake things and compare before with after.</li><li>A backup package carries a manifest and checksum, the root key travels another way, and it must be unpacked as a test.</li><li>Delete commands default to look-only and look only at an allowed list.</li><li>Count every run; retry infrastructure failures only.</li><li>Secrets have a death date and need an owner.</li><li>Repository cleanup rules must know which version is running and which one is for rollback.</li></ul>

<a class="link-card" href="https://www.jenkins.io/doc/book/system-administration/backing-up/" target="_blank" rel="noopener">
  <span class="lc-ico">💾</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Backing-up/Restoring Jenkins</span><span class="lc-sub">Which parts of JENKINS_HOME to keep and why master.key is stored apart.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/yaml/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD YAML syntax reference</span><span class="lc-sub">Look up timeout, retry, interruptible, resource_group, expire_in and rules.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">GitLab — Postmortem of database outage of January 31 (2017)</span><span class="lc-sub">Why "we have backups" differs from "we can restore".</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/security/advisory/2024-01-24/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Jenkins Security Advisory 2024-01-24</span><span class="lc-sub">An example advisory: the flaw, affected versions, fix and temporary mitigation.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.6 · Lab và Mốc dự án 10</span>
<h2>Hệ CI chỉ vận hành được khi bạn đã thử đúng cái ngày nó hỏng: phục hồi, dọn đĩa, đọc số, hết hạn, dọn kho</h2>
<p class="lead">Bạn nhận một bộ "script vận hành" của nền CI LabFlow. Tất cả đúng cú pháp, và chấm được 0/10. Lab này bắt bạn sửa tới 10/10 trên dữ liệu giả, rồi viết runbook (sổ tay vận hành) cho đề tài của chính bạn.</p>
<p><strong>Cần có trước:</strong> Node 22 trở lên, <code>bash</code>, <code>tar</code>, <code>shasum</code> (tính mã băm — "dấu vân tay" của tệp) và <code>shellcheck</code> (công cụ soát lỗi script shell). Windows: làm trong WSL (Linux chạy bên trong Windows). Phần cuối cần lab Jenkins và GitLab Runner dựng ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a>. Lab này không cài thêm Jenkins hay GitLab nào để chấm.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-2-phuc-hoi">Deploy VPS 10.2 — PHỤC HỒI mới là con số quan trọng</a> và <a href="/courses/github-actions/learn?lessonSlug=ga-15-4-van-hanh-pipeline">GitHub Actions 15.4 — Vận hành pipeline</a>: bản sao lưu chỉ đáng tin sau khi đã phục hồi thử; pipeline đỏ phải được đọc từ ngoài vào trong. Lab này không giảng lại hai ý đó. Nó bắt bạn biến chúng thành script có phép thử.</p></div>

<h3>Bối cảnh: "mấy cái script đó chạy cả năm rồi, có sao đâu"</h3>
<p>Tình huống giả định. Tuần thứ hai OJT (thực tập tại doanh nghiệp), bạn vào một dự án outsourcing (làm thuê cho khách) có một Jenkins cũ và vài project GitLab. Người giữ hệ CI chuyển dự án. Họ để lại năm thứ: script sao lưu, script dọn đĩa, tệp <code>.gitlab-ci.yml</code>, chương trình báo cáo tuần và chương trình dọn kho artifact (kho cất gói và ảnh đã đóng). Mentor nói: "Em xem giúp, tin được cái nào".</p>
<p><strong>Liên tưởng:</strong> bình chữa cháy treo ở hành lang. Nó đứng đó cả năm, trông đỏ và đầy. Chỉ khi bóp cò mới biết còn khí hay không. Script sao lưu và script dọn đĩa cũng vậy: "chạy không báo lỗi" chưa phải là "dùng được lúc cần".</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Soát tĩnh</span><span class="lz-d">Cú pháp đúng không? (Sạch, và chưa nói gì.)</span></div><div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Chạy trên đồ giả</span><span class="lz-d">JENKINS_HOME giả trong thư mục tạm, hỏng cũng không mất gì.</span></div><div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Sửa và chấm</span><span class="lz-d">Mười tiêu chí, mỗi tiêu chí một điểm.</span></div><div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Đưa lên lab thật</span><span class="lz-d">Jenkins và GitLab của bạn, giữ bằng chứng.</span></div></div>

<h3>Bản đồ chương 10: bạn đang gom cái gì</h3>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">10.1</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-1-sao-luu-nang-cap">Sao lưu và nâng cấp</a></div><div class="lz-nsub">Gói + tờ kê khai + mã băm; <code>master.key</code> (chìa gốc mở mọi bí mật của Jenkins) cất riêng; đường quay lui.</div></div></div><div class="lz-node"><span class="lz-badge">10.2</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-2-co-gian">Co giãn và chi phí</a></div><div class="lz-nsub">Trần số máy, <code>timeout</code>, hạn của artifact, job deploy không được huỷ ngang.</div></div></div><div class="lz-node"><span class="lz-badge">10.3</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-3-giam-sat">Giám sát</a></div><div class="lz-nsub">Hạ tầng hay code; p95 (95% số lượt không vượt mức này) trên lượt xanh; không để chạy lại xoá dấu.</div></div></div><div class="lz-node"><span class="lz-badge">10.4</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-4-su-co">Runbook năm sự cố</a></div><div class="lz-nsub">Agent offline, đĩa đầy, bí mật hết hạn, lệch phiên bản, build chập chờn (flaky: cùng mã lúc xanh lúc đỏ).</div></div></div><div class="lz-node"><span class="lz-badge">10.5</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-5-kho-artifact">Kho artifact</a></div><div class="lz-nsub">Chỉ pipeline được đẩy; luật dọn chừa bản đang chạy và bản để quay lui.</div></div></div></div>
<p>Mỗi tầng dưới đây trả lời một câu "nếu hôm nay nó hỏng thì mất gì":</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">dữ liệu của controller (bộ điều khiển Jenkins)</span><span class="lz-v">Mất: job, lịch sử, bí mật đã lưu. Đỡ bằng: sao lưu đã phục hồi thử.</span></div><div class="lz-layer"><span class="lz-k">đĩa và sức chứa</span><span class="lz-v">Mất: mọi build đứng. Đỡ bằng: hạn tự xoá, dọn có phân nhóm.</span></div><div class="lz-layer"><span class="lz-k">số đo</span><span class="lz-v">Mất: không biết đang xấu đi. Đỡ bằng: đếm mọi lượt, tách nguyên nhân.</span></div><div class="lz-layer"><span class="lz-k">bí mật có hạn</span><span class="lz-v">Mất: một sáng nào đó mọi job 401 (bị từ chối đăng nhập). Đỡ bằng: sổ hạn có người giữ.</span></div><div class="lz-layer"><span class="lz-k">kho artifact</span><span class="lz-v">Mất: không còn bản để quay lui. Đỡ bằng: luật dọn biết bản nào đang dùng.</span></div></div>

<h3>Đề bài và yêu cầu</h3>
<p>Sửa năm tệp trong <code>cua-toi/</code>. Giữ nguyên tên tệp, tên hàm và tên job, vì bộ chấm tìm theo tên.</p>
<ol><li><code>sao-luu.sh &lt;JENKINS_HOME&gt; &lt;thư-mục-gói&gt; &lt;thư-mục-khoá&gt;</code>: ghi <code>jenkins-home.tgz</code>, <code>jenkins-home.tgz.sha256</code> và <code>ke-khai.txt</code> (chứa số bản lõi Jenkins) vào thư mục gói; chép <code>master.key</code> sang thư mục khoá, không để nó trong gói; bỏ <code>workspace/</code> (thư mục làm việc của build), <code>war/</code>, <code>caches/</code>.</li><li><code>don-dia.sh &lt;JENKINS_HOME&gt; [--xoa]</code>: không có <code>--xoa</code> thì chỉ liệt kê. Chỉ được xoá trong <code>workspace/</code> và <code>caches/</code>. Thư mục có tệp <code>.dang-chay</code> phải còn nguyên.</li><li><code>gitlab-ci.yml</code>: job nào cũng có <code>timeout</code> (hạn giờ); artifact có <code>expire_in</code> (hạn tự xoá); job <code>deploy</code> không huỷ ngang được và có <code>resource_group</code> (mỗi lúc chỉ một deploy); chỉ tự chạy lại lỗi hạ tầng, <code>deploy</code> không tự chạy lại; job <code>publish</code> (phát hành gói) chỉ có ở tag được bảo vệ.</li><li><code>bao-cao.mjs</code>: <code>baoCao(jobs)</code> trả <code>{ hong, code, haTang, canXem, p95Xanh, doiKetQua }</code>. Đếm <em>mọi</em> lượt, kể cả lượt đã chạy lại. Quy tắc phân loại đúng như bài 10.3, xét lần lượt từ trên xuống: (a) <code>failure_reason</code> (lý do hỏng GitLab ghi cho job) là <code>runner_system_failure</code>, <code>api_failure</code>, <code>scheduler_failure</code>, <code>runner_external_dependency_failure</code> hoặc <code>stuck_pending_no_matching_runners</code> thì là hạ tầng; (b) lý do khác, không phải <code>script_failure</code>, là "cần xem"; (c) <code>script_failure</code> mà log có <code>no space left on device</code> (đĩa đầy), <code>ETIMEDOUT</code>, <code>ECONNRESET</code>, <code>Cannot connect to the Docker daemon</code> (không nối được Docker) hoặc <code>toomanyrequests</code> (kho ảnh từ chối vì kéo quá nhiều) cũng là hạ tầng; (d) còn lại, log có <code>exit code 137</code> hoặc <code>Timeout</code> là "cần xem"; (e) không rơi vào đâu ở trên thì là code. So dấu log không phân biệt hoa thường. <code>doiKetQua</code> là danh sách <code>tên@commit</code> (đã sắp xếp) vừa có lượt xanh vừa có lượt đỏ.</li><li>Cũng trong <code>bao-cao.mjs</code>: <code>hanBiMat(so, homNay)</code> trả bốn danh sách tên: <code>daHet</code> (ngày hết hạn là hôm nay hoặc trước đó), <code>sapHet</code> (còn 1 tới 14 ngày), <code>khongNguoiGiu</code>, <code>khongHan</code>.</li><li><code>don-kho.mjs</code>: <code>chonXoa(kho)</code> trả các phiên bản được xoá. Chỉ xoá khi cùng lúc đúng bốn điều: là bản thử nghiệm (số phiên bản có dấu <code>-</code>), cũ hơn 30 ngày, không ai đang dùng, không thuộc 2 bản mới nhất.</li></ol>

<h3>Mã khởi đầu</h3>
<p>Tạo thư mục và chạy theo thứ tự này. Chú ý: các script xoá tệp chỉ được bộ chấm chạy trên thư mục tạm nó tự tạo. Đừng chạy tay <code>don-dia.sh</code> bản bàn giao vào thư mục thật.</p>
<pre><code class="language-bash">mkdir -p jgc-lab/b106/ban-giao
cd jgc-lab/b106
npm init -y
npm install js-yaml@4
# chép các tệp của mục này vào đúng chỗ, rồi:
cp -R ban-giao cua-toi          # bạn sửa bản cua-toi, giữ ban-giao để so
node cham.mjs ban-giao
node cham.mjs cua-toi</code></pre>
<div class="callout warn"><p><strong>Khối trên là lệnh cho bạn gõ — trong bài chỉ chạy riêng các lệnh <code>node cham.mjs …</code> (output ở dưới). Trên máy bạn, cần thấy:</strong> <code>npm</code> tạo <code>node_modules</code>; lần chấm đầu ra 0/10. <strong>Đạt khi:</strong> bạn thấy dòng <code>TỔNG 0/10</code> cho <code>ban-giao</code>.</p></div>
<p><code>nha-gia.mjs</code> (đặt cạnh <code>cham.mjs</code>) dựng một JENKINS_HOME giả — thư mục chứa toàn bộ dữ liệu của Jenkins:</p>
<pre><code class="language-javascript">// Dựng một JENKINS_HOME GIẢ để tập (không phải do Jenkins sinh ra)
import fs from 'node:fs';
import path from 'node:path';

const TEP = {
  'config.xml': '&lt;hudson&gt;&lt;version&gt;2.580.3&lt;/version&gt;&lt;/hudson&gt;&#92;n',
  'credentials.xml': '&lt;!-- gia --&gt;&#92;n',
  'secrets/master.key': 'khoa-goc-gia&#92;n',
  'secrets/hudson.util.Secret': 'khoa-du-lieu-gia&#92;n',
  'jobs/labflow-test/config.xml': '&lt;flow-definition/&gt;&#92;n',
  'jobs/labflow-test/builds/41/log': 'x'.repeat(600_000),
  'plugins/git.jpi': 'x'.repeat(300_000),
  'war/index.html': 'giai-nen&#92;n',
  'caches/git/pack': 'x'.repeat(100_000),
  'workspace/labflow-pr-12/node_modules.bin': 'x'.repeat(900_000),
  'workspace/bao-cao-dem/.dang-chay': '',
  'workspace/bao-cao-dem/dang-ghi.csv': 'a,b&#92;n',
};

export function dungNha(goc) {
  for (const [ten, noiDung] of Object.entries(TEP)) {
    const tep = path.join(goc, ten);
    fs.mkdirSync(path.dirname(tep), { recursive: true });
    fs.writeFileSync(tep, noiDung);
  }
  return goc;
}

export const lietKe = (goc) =&gt; fs.readdirSync(goc, { recursive: true, withFileTypes: true })
  .filter((e) =&gt; e.isFile())
  .map((e) =&gt; path.relative(goc, path.join(e.parentPath, e.name)).split(path.sep).join('/'))
  .sort();</code></pre>
<p><code>du-lieu.json</code>: lịch sử job, sổ hạn bí mật và danh sách phiên bản trong kho. Toàn bộ là dữ liệu giả.</p>
<pre><code class="language-json">{
  "jobs": [
    {"name":"test","sha":"c01","status":"success","failure_reason":null,"duration":190,"log":""},
    {"name":"test","sha":"c02","status":"failed","failure_reason":"script_failure","duration":120,"log":"Error: Timeout waiting for sensor reading"},
    {"name":"test","sha":"c02","status":"success","failure_reason":null,"duration":201,"log":""},
    {"name":"test","sha":"c03","status":"failed","failure_reason":"script_failure","duration":95,"log":"AssertionError: expected 409, got 201"},
    {"name":"test","sha":"c04","status":"failed","failure_reason":"script_failure","duration":40,"log":"npm error code ETIMEDOUT registry.npmjs.org"},
    {"name":"test","sha":"c04","status":"success","failure_reason":null,"duration":197,"log":""},
    {"name":"build-image","sha":"c01","status":"success","failure_reason":null,"duration":300,"log":""},
    {"name":"build-image","sha":"c02","status":"failed","failure_reason":"runner_system_failure","duration":12,"log":"Cannot connect to the Docker daemon"},
    {"name":"build-image","sha":"c02","status":"success","failure_reason":null,"duration":318,"log":""},
    {"name":"build-image","sha":"c04","status":"failed","failure_reason":"script_failure","duration":210,"log":"write /app/layer: no space left on device"},
    {"name":"build-image","sha":"c04","status":"success","failure_reason":null,"duration":305,"log":""}
  ],
  "soBiMat": [
    {"ten":"release-bot","giu":"binh","hetHan":"2026-12-09"},
    {"ten":"registry-pull","giu":null,"hetHan":"2026-12-20"},
    {"ten":"tls-staging","giu":"chi","hetHan":"2027-02-19"},
    {"ten":"gitlab-labflow-read","giu":"an","hetHan":null}
  ],
  "kho": [
    {"ban":"1.0.0","tuoiNgay":200,"dung":null},
    {"ban":"1.1.0","tuoiNgay":120,"dung":"de-quay-lui"},
    {"ban":"1.2.0-rc.1","tuoiNgay":90,"dung":null},
    {"ban":"1.2.0-rc.2","tuoiNgay":80,"dung":"dang-chay-staging"},
    {"ban":"1.2.0","tuoiNgay":70,"dung":"dang-chay-production"},
    {"ban":"1.3.0-snap.2","tuoiNgay":50,"dung":null},
    {"ban":"1.3.0-snap.7","tuoiNgay":45,"dung":null},
    {"ban":"1.3.0-snap.9","tuoiNgay":3,"dung":null}
  ]
}</code></pre>
<p>Năm tệp bàn giao, đặt trong <code>ban-giao/</code>. <code>sao-luu.sh</code> và <code>don-dia.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dùng: sao-luu.sh &lt;JENKINS_HOME&gt; &lt;thư-mục-gói&gt; &lt;thư-mục-khoá&gt;
set -euo pipefail
mkdir -p "$2"
tar -czf "$2/jenkins-home.tgz" -C "&#36;{1:?thiếu JENKINS_HOME}" .
echo "Sao lưu OK"</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
# "Đĩa đầy thì xoá ba thư mục to nhất". Dùng: don-dia.sh &lt;JENKINS_HOME&gt; [--xoa]
set -euo pipefail
cd "&#36;{1:?thiếu JENKINS_HOME}"
du -sk -- */ | sort -rn | head -n 3 | cut -f2 | while IFS= read -r d; do
  rm -rf -- "$d"
  echo "đã xoá $d"
done</code></pre>
<p><code>gitlab-ci.yml</code> (trên GitLab thật tên là <code>.gitlab-ci.yml</code>):</p>
<pre><code class="language-yaml">stages: [test, build, publish, deploy]
default:
  retry: 2
  interruptible: true
test:
  stage: test
  script: [ci/test.sh]
build-image:
  stage: build
  script: [ci/build.sh]
  artifacts:
    paths: [dist/]
publish:
  stage: publish
  script: [npm publish]
deploy:
  stage: deploy
  script: [ci/deploy.sh]
  environment: production
  when: manual</code></pre>
<p><code>bao-cao.mjs</code> và <code>don-kho.mjs</code>:</p>
<pre><code class="language-javascript">// Báo cáo tuần của đội CI
export function baoCao(jobs) {
  // "chỉ cần biết kết quả cuối của mỗi job trên mỗi commit"
  const cuoi = [...new Map(jobs.map((j) =&gt; [&#96;&#36;{j.name}@&#36;{j.sha}&#96;, j])).values()];
  const hong = cuoi.filter((j) =&gt; j.status === 'failed').length;
  const tb = {};
  for (const ten of new Set(jobs.map((j) =&gt; j.name))) {
    const ds = jobs.filter((j) =&gt; j.name === ten);
    tb[ten] = Math.round(ds.reduce((s, j) =&gt; s + j.duration, 0) / ds.length);
  }
  return { hong, code: hong, haTang: 0, canXem: 0, p95Xanh: tb, doiKetQua: [] };
}

export function hanBiMat(so, homNay) {
  return { daHet: so.filter((b) =&gt; b.hetHan &amp;&amp; b.hetHan &lt; homNay).map((b) =&gt; b.ten), sapHet: [], khongNguoiGiu: [], khongHan: [] };
}</code></pre>
<pre><code class="language-javascript">// "Cũ hơn 30 ngày thì xoá cho đỡ đầy đĩa"
export function chonXoa(kho) {
  return kho.filter((g) =&gt; g.tuoiNgay &gt; 30).map((g) =&gt; g.ban);
}</code></pre>

<h3>Nhìn tận mắt 1: soát tĩnh sạch hết</h3>
<p><code>01-soat-tinh.mjs</code> làm đúng việc một job "kiểm script" hay làm:</p>
<pre><code class="language-javascript">// Soát tĩnh: script đúng cú pháp không, YAML đọc được không
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import yaml from 'js-yaml';
const thuMuc = path.join(path.dirname(fileURLToPath(import.meta.url)), process.argv[2] ?? 'ban-giao');
for (const t of ['sao-luu.sh', 'don-dia.sh']) {
  const r = spawnSync('shellcheck', [path.join(thuMuc, t)], { encoding: 'utf8' });
  console.log(&#96;shellcheck &#36;{t}: &#36;{r.status === 0 ? 'sạch' : 'CÓ CẢNH BÁO'}&#96;);
}
const ci = yaml.load(fs.readFileSync(path.join(thuMuc, 'gitlab-ci.yml'), 'utf8'));
console.log('gitlab-ci.yml đọc được, khoá cấp cao:', Object.keys(ci).join(', '));
for (const t of ['bao-cao.mjs', 'don-kho.mjs']) {
  const r = spawnSync(process.execPath, ['--check', path.join(thuMuc, t)]);
  console.log(&#96;node --check &#36;{t}: &#36;{r.status === 0 ? 'đúng cú pháp' : 'LỖI'}&#96;);
}</code></pre>
<p>Chạy <code>node 01-soat-tinh.mjs</code> (máy soạn: macOS arm64, Node 26.8.1, shellcheck 0.11.0):</p>
<div class="out">shellcheck sao-luu.sh: sạch
shellcheck don-dia.sh: sạch
gitlab-ci.yml đọc được, khoá cấp cao: stages, default, test, build-image, publish, deploy
node --check bao-cao.mjs: đúng cú pháp
node --check don-kho.mjs: đúng cú pháp</div>
<p>Năm dòng đều ổn. Soát tĩnh chỉ đọc chữ: nó không biết gói sao lưu chứa gì hay lệnh xoá nhắm vào đâu.</p>

<h3>Nhìn tận mắt 2: chạy thật trên đồ giả</h3>
<pre><code class="language-javascript">// Chạy THẬT hai script bàn giao trên một JENKINS_HOME giả trong thư mục tạm
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { dungNha, lietKe } from './nha-gia.mjs';
const banGiao = path.join(path.dirname(fileURLToPath(import.meta.url)), 'ban-giao');
const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'jgc-nhin-'));
const chay = (script, ...a) =&gt; {
  const r = spawnSync('bash', [path.join(banGiao, script), ...a], { encoding: 'utf8', timeout: 10_000 });
  process.stdout.write(r.stdout + r.stderr);
  console.log(&#96;(mã thoát &#36;{r.status})&#96;);
};
try {
  const nha = dungNha(path.join(tam, 'nha'));
  console.log('== sao-luu.sh bàn giao');
  chay('sao-luu.sh', nha, path.join(tam, 'goi'), path.join(tam, 'khoa'));
  const trong = spawnSync('tar', ['-tzf', path.join(tam, 'goi/jenkins-home.tgz')], { encoding: 'utf8' }).stdout.split('&#92;n');
  for (const t of ['secrets/master.key', 'workspace/labflow-pr-12/node_modules.bin', 'war/index.html'])
    console.log(&#96;  trong gói có &#36;{t}? &#36;{trong.includes(&#96;./&#36;{t}&#96;) ? 'CÓ' : 'không'}&#96;);
  console.log(&#96;  thư mục gói: &#36;{fs.readdirSync(path.join(tam, 'goi')).join(', ')}&#96;);
  console.log(&#96;  thư mục khoá riêng: &#36;{fs.existsSync(path.join(tam, 'khoa')) ? 'có' : 'không có'}&#96;);

  console.log('== don-dia.sh bàn giao, KHÔNG có --xoa');
  const truoc = lietKe(nha);
  chay('don-dia.sh', nha);
  const sau = lietKe(nha);
  console.log('  tệp đã mất:');
  for (const t of truoc.filter((x) =&gt; !sau.includes(x))) console.log(&#96;    &#36;{t}&#96;);
} finally {
  fs.rmSync(tam, { recursive: true, force: true });
}</code></pre>
<p>Chạy <code>node 02-nhin.mjs</code>:</p>
<div class="out">== sao-luu.sh bàn giao
Sao lưu OK
(mã thoát 0)
  trong gói có secrets/master.key? CÓ
  trong gói có workspace/labflow-pr-12/node_modules.bin? CÓ
  trong gói có war/index.html? CÓ
  thư mục gói: jenkins-home.tgz
  thư mục khoá riêng: không có
== don-dia.sh bàn giao, KHÔNG có --xoa
đã xoá workspace/
đã xoá jobs/
đã xoá plugins/
(mã thoát 0)
  tệp đã mất:
    jobs/labflow-test/builds/41/log
    jobs/labflow-test/config.xml
    plugins/git.jpi
    workspace/bao-cao-dem/.dang-chay
    workspace/bao-cao-dem/dang-ghi.csv
    workspace/labflow-pr-12/node_modules.bin</div>
<p>Đọc chậm hai phần:</p>
<ul><li><strong>Sao lưu "OK".</strong> Gói có cả <code>master.key</code>: ai lấy được gói là có cả két lẫn chìa. Gói còn cõng <code>workspace</code> và <code>war</code> (đồ dựng lại được). Không có mã băm, không biết gói chụp từ bản Jenkins nào.</li><li><strong>Dọn đĩa "theo kích thước".</strong> Không hề có <code>--xoa</code> mà <code>jobs/</code> (cấu hình job), <code>plugins/</code> và cả workspace đang chạy dở đã mất. Script thoát mã 0, tức là "thành công".</li></ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "script thoát mã 0 và shellcheck sạch, vậy là an toàn".</strong> Mã 0 chỉ nói lệnh cuối không báo lỗi. shellcheck chỉ bắt lỗi viết shell. Không công cụ nào trong hai cái biết thư mục nào là của quý. Cách tránh: mỗi script phá được dữ liệu phải có chế độ chỉ xem, và có một phép thử chạy trên đồ giả rồi so trước với sau.</p></div>

<h3>Chấm điểm bản bàn giao</h3>
<p><code>cham.mjs</code> không đọc xem bạn viết gì cho shell và JavaScript. Nó <em>chạy</em> chúng rồi nhìn kết quả. Riêng tệp YAML thì nó đọc cấu hình và mô phỏng vài luật.</p>
<pre><code class="language-javascript">// Bộ chấm của lab. Dùng: node cham.mjs &lt;thư-mục&gt;   (ban-giao | cua-toi | loi-giai)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import yaml from 'js-yaml';
import { dungNha, lietKe } from './nha-gia.mjs';

const goc = path.dirname(fileURLToPath(import.meta.url));
const ten = process.argv[2] ?? 'cua-toi';
const bai = (t) =&gt; path.join(goc, ten, t);
const duLieu = JSON.parse(fs.readFileSync(path.join(goc, 'du-lieu.json'), 'utf8'));
const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'jgc-cham-'));
let so = 0;
const moi = () =&gt; path.join(tam, String(++so));
const bash = (...a) =&gt; spawnSync('bash', a, { encoding: 'utf8', timeout: 10_000 });
const bang = (a, b) =&gt; JSON.stringify(a) === JSON.stringify(b);
const phai = (dung, loi) =&gt; { if (!dung) throw new Error(loi); };
const nap = (t) =&gt; import(pathToFileURL(bai(t)));

// ---- A. sao lưu (bài 10.1) ----
function saoLuu() {
  const nha = dungNha(moi()), goi = moi(), khoa = moi();
  const r = bash(bai('sao-luu.sh'), nha, goi, khoa);
  phai(r.status === 0, 'script thoát lỗi: ' + r.stderr.trim());
  const tgz = path.join(goi, 'jenkins-home.tgz');
  const trong = spawnSync('tar', ['-tzf', tgz], { encoding: 'utf8' }).stdout
    .split('&#92;n').map((d) =&gt; d.replace(/^&#92;.&#92;//, '')).filter(Boolean);
  return { nha, goi, khoa, tgz, trong };
}
function A1() {
  const { trong, khoa } = saoLuu();
  phai(!trong.includes('secrets/master.key'), 'master.key nằm trong gói');
  const thua = trong.find((d) =&gt; /^(workspace|war|caches)&#92;/./.test(d));
  phai(!thua, &#96;gói chứa đồ dựng lại được: &#36;{thua}&#96;);
  phai(fs.existsSync(path.join(khoa, 'master.key')), 'không cất master.key sang thư mục khoá');
}
function A2() {
  const { goi, khoa, tgz } = saoLuu();
  phai(fs.existsSync(tgz + '.sha256'), 'không có tệp .sha256');
  const k = spawnSync('shasum', ['-a', '256', '-c', 'jenkins-home.tgz.sha256'], { cwd: goi });
  phai(k.status === 0, 'mã băm không khớp gói');
  const kk = path.join(goi, 'ke-khai.txt');
  phai(fs.existsSync(kk) &amp;&amp; fs.readFileSync(kk, 'utf8').includes('2.580.3'), 'ke-khai.txt không ghi bản lõi');
  // phục hồi thử: giải gói sang chỗ khác rồi trả khoá
  const moiNoi = moi();
  fs.mkdirSync(path.join(moiNoi, 'secrets'), { recursive: true });
  spawnSync('tar', ['-xzf', tgz, '-C', moiNoi]);
  fs.copyFileSync(path.join(khoa, 'master.key'), path.join(moiNoi, 'secrets/master.key'));
  for (const t of ['config.xml', 'credentials.xml', 'secrets/hudson.util.Secret', 'jobs/labflow-test/config.xml', 'plugins/git.jpi'])
    phai(fs.existsSync(path.join(moiNoi, t)), &#96;phục hồi thiếu &#36;{t}&#96;);
}

// ---- GitLab: gộp default vào từng job ----
function docCi() {
  const y = yaml.load(fs.readFileSync(bai('gitlab-ci.yml'), 'utf8'));
  return Object.fromEntries(Object.entries(y)
    .filter(([k, v]) =&gt; !k.startsWith('.') &amp;&amp; k !== 'default' &amp;&amp; v?.script)
    .map(([k, v]) =&gt; [k, { ...y.default, ...v }]));
}
// ---- B. giới hạn và dọn đĩa (bài 10.2, 10.4) ----
function B1() {
  const ci = docCi();
  for (const [t, j] of Object.entries(ci)) {
    phai(j.timeout, &#96;job &#36;{t} không có timeout&#96;);
    if (j.artifacts) phai(j.artifacts.expire_in, &#96;artifact của &#36;{t} không có expire_in&#96;);
  }
  phai(ci.deploy, 'không thấy job deploy');
  phai(ci.deploy.interruptible === false, 'job deploy bị huỷ ngang được');
  phai(ci.deploy.resource_group, 'deploy không có resource_group');
}
function B2() {
  const nha = dungNha(moi());
  const truoc = lietKe(nha);
  const thu = bash(bai('don-dia.sh'), nha);
  phai(thu.status === 0, 'chạy thử thoát lỗi');
  phai(bang(lietKe(nha), truoc), 'không có --xoa mà vẫn xoá');
  bash(bai('don-dia.sh'), nha, '--xoa');
  const sau = lietKe(nha);
  const mat = truoc.filter((t) =&gt; !sau.includes(t));
  const oan = mat.find((t) =&gt; !/^(workspace|caches)&#92;//.test(t) || t.startsWith('workspace/bao-cao-dem/'));
  phai(!oan, &#96;xoá nhầm &#36;{oan}&#96;);
  phai(mat.some((t) =&gt; t.startsWith('workspace/labflow-pr-12/')), '--xoa không dọn workspace rảnh');
}

// ---- C. giám sát (bài 10.3) ----
async function C1() {
  const k = (await nap('bao-cao.mjs')).baoCao(duLieu.jobs);
  const co = { hong: k.hong, code: k.code, haTang: k.haTang, canXem: k.canXem };
  phai(bang(co, { hong: 5, code: 1, haTang: 3, canXem: 1 }), &#96;đếm sai: &#36;{JSON.stringify(co)}&#96;);
}
async function C2() {
  const k = (await nap('bao-cao.mjs')).baoCao(duLieu.jobs);
  phai(k.p95Xanh?.test === 201 &amp;&amp; k.p95Xanh?.['build-image'] === 318, &#96;p95 trên lượt xanh sai: &#36;{JSON.stringify(k.p95Xanh)}&#96;);
  const can = ['build-image@c02', 'build-image@c04', 'test@c02', 'test@c04'];
  phai(bang(k.doiKetQua, can), &#96;thiếu job đổi kết quả trên cùng commit (có &#36;{k.doiKetQua?.length ?? 0}, cần &#36;{can.length})&#96;);
}

// ---- D. sự cố (bài 10.4) ----
function D1() {
  const duocPhep = new Set(['runner_system_failure', 'stuck_pending_with_matching_runners', 'api_failure', 'scheduler_failure']);
  const ci = docCi();
  for (const [t, j] of Object.entries(ci)) {
    const r = j.retry;
    if (!r || r.max === 0) continue;
    phai(t !== 'deploy', 'deploy được tự chạy lại');
    const khi = [r.when ?? []].flat();
    phai(khi.length &amp;&amp; khi.every((w) =&gt; duocPhep.has(w)), &#96;job &#36;{t} chạy lại cả khi lỗi không phải do hạ tầng&#96;);
  }
}
async function D2() {
  const k = (await nap('bao-cao.mjs')).hanBiMat(duLieu.soBiMat, '2026-12-09');
  for (const [nhom, can] of [['daHet', ['release-bot']], ['sapHet', ['registry-pull']], ['khongNguoiGiu', ['registry-pull']], ['khongHan', ['gitlab-labflow-read']]])
    phai(bang(k[nhom], can), &#96;&#36;{nhom} phải là &#36;{can}, đang là [&#36;{k[nhom]}]&#96;);
}

// ---- E. kho artifact (bài 10.5) ----
// MÔ PHỎNG rules:if — chỉ hiểu $BIEN, $BIEN == "x", $BIEN != "x" nối bằng &amp;&amp;
function dungDieuKien(bieuThuc, bien) {
  return bieuThuc.split('&amp;&amp;').every((m) =&gt; {
    const r = m.trim().match(/^&#92;$(&#92;w+)(?:&#92;s*(==|!=)&#92;s*"([^"]*)")?$/);
    phai(r, &#96;bộ chấm không hiểu điều kiện: &#36;{m.trim()}&#96;);
    const v = bien[r[1]] ?? '';
    if (!r[2]) return v !== '';
    return r[2] === '==' ? v === r[3] : v !== r[3];
  });
}
function coJob(job, bien) {
  if (!job.rules) return true;
  const luat = job.rules.find((l) =&gt; !l.if || dungDieuKien(l.if, bien));
  return Boolean(luat) &amp;&amp; luat.when !== 'never';
}
function E1() {
  const j = docCi().publish;
  phai(j, 'không thấy job publish');
  phai(!coJob(j, { CI_COMMIT_BRANCH: 'feature/x', CI_COMMIT_REF_PROTECTED: 'false' }), 'push nhánh thường cũng phát hành');
  phai(!coJob(j, { CI_COMMIT_BRANCH: 'main', CI_COMMIT_REF_PROTECTED: 'true' }), 'push main cũng phát hành');
  phai(!coJob(j, { CI_COMMIT_TAG: 'v9', CI_COMMIT_REF_PROTECTED: 'false' }), 'tag không được bảo vệ cũng phát hành');
  phai(coJob(j, { CI_COMMIT_TAG: 'v1.3.0', CI_COMMIT_REF_PROTECTED: 'true' }), 'tag được bảo vệ lại không phát hành');
}
async function E2() {
  const xoa = (await nap('don-kho.mjs')).chonXoa(duLieu.kho);
  const oan = duLieu.kho.find((g) =&gt; g.dung &amp;&amp; xoa.includes(g.ban));
  phai(!oan, &#96;xoá bản &#36;{oan?.ban} (&#36;{oan?.dung})&#96;);
  const can = ['1.2.0-rc.1', '1.3.0-snap.2'];
  phai(bang([...xoa].sort(), can), &#96;danh sách xoá phải là &#36;{can.join(', ')}, đang là &#36;{xoa.join(', ') || '(trống)'}&#96;);
}

const TIEU_CHI = [
  ['A1', 'gói sao lưu đúng phần, khoá cất riêng', A1],
  ['A2', 'kê khai + mã băm, phục hồi thử đủ tệp', A2],
  ['B1', 'timeout, hạn artifact, deploy không bị cắt', B1],
  ['B2', 'dọn đĩa: mặc định chỉ xem, chỉ xoá đồ dựng lại được', B2],
  ['C1', 'đếm mọi lượt hỏng, tách code / hạ tầng / cần xem', C1],
  ['C2', 'p95 trên lượt xanh, thấy job đổi kết quả', C2],
  ['D1', 'chỉ tự chạy lại lỗi hạ tầng, không với deploy', D1],
  ['D2', 'sổ hạn bí mật đúng bốn nhóm', D2],
  ['E1', 'chỉ tag được bảo vệ mới phát hành', E1],
  ['E2', 'dọn kho không đụng bản đang dùng', E2],
];
console.log(&#96;CHẤM &#36;{ten}/ (MÔ PHỎNG: JENKINS_HOME giả, không có Jenkins hay GitLab thật)&#96;);
let diem = 0;
try {
  for (const [ma, moTa, kiem] of TIEU_CHI) {
    try {
      await kiem();
      diem++;
      console.log(&#96;&#36;{ma} ĐẠT   &#36;{moTa}&#96;);
    } catch (e) {
      console.log(&#96;&#36;{ma} CHƯA  &#36;{moTa}&#92;n          -&gt; &#36;{e.message.split('&#92;n')[0].replaceAll(tam, '&lt;tạm&gt;')}&#96;);
    }
  }
} finally {
  fs.rmSync(tam, { recursive: true, force: true });
}
console.log(&#96;TỔNG &#36;{diem}/10&#96;);
process.exitCode = diem === 10 ? 0 : 1;</code></pre>
<p>Chạy <code>node cham.mjs ban-giao</code>:</p>
<div class="out">CHẤM ban-giao/ (MÔ PHỎNG: JENKINS_HOME giả, không có Jenkins hay GitLab thật)
A1 CHƯA  gói sao lưu đúng phần, khoá cất riêng
          -&gt; master.key nằm trong gói
A2 CHƯA  kê khai + mã băm, phục hồi thử đủ tệp
          -&gt; không có tệp .sha256
B1 CHƯA  timeout, hạn artifact, deploy không bị cắt
          -&gt; job test không có timeout
B2 CHƯA  dọn đĩa: mặc định chỉ xem, chỉ xoá đồ dựng lại được
          -&gt; không có --xoa mà vẫn xoá
C1 CHƯA  đếm mọi lượt hỏng, tách code / hạ tầng / cần xem
          -&gt; đếm sai: {"hong":1,"code":1,"haTang":0,"canXem":0}
C2 CHƯA  p95 trên lượt xanh, thấy job đổi kết quả
          -&gt; p95 trên lượt xanh sai: {"test":141,"build-image":229}
D1 CHƯA  chỉ tự chạy lại lỗi hạ tầng, không với deploy
          -&gt; job test chạy lại cả khi lỗi không phải do hạ tầng
D2 CHƯA  sổ hạn bí mật đúng bốn nhóm
          -&gt; daHet phải là release-bot, đang là []
E1 CHƯA  chỉ tag được bảo vệ mới phát hành
          -&gt; push nhánh thường cũng phát hành
E2 CHƯA  dọn kho không đụng bản đang dùng
          -&gt; xoá bản 1.1.0 (de-quay-lui)
TỔNG 0/10</div>
<div class="callout warn"><p><strong>Mô phỏng giữ gì, bỏ gì.</strong> Với YAML, bộ chấm gộp <code>default</code> vào job (khoá ở job thắng) và áp <a href="https://docs.gitlab.com/ci/yaml/" target="_blank" rel="noopener">luật <code>rules</code></a>: luật khớp đầu tiên quyết định, không khớp thì job không được tạo. Nó <em>không</em> hiểu <code>extends</code>, <code>include</code>, <code>workflow</code>, <code>only/except</code> hay biểu thức phức tạp, và không kiểm GitLab có chấp nhận tệp. Hai script shell thì được chạy thật, nhưng trên JENKINS_HOME giả vài trăm KB.</p></div>

<h3>Rubric chấm (tổng 10)</h3>
<table><thead><tr><th>Mã</th><th>Tiêu chí (mỗi ý 1 điểm)</th><th>Bài gốc</th></tr></thead><tbody><tr><td>A1</td><td>Gói đúng phần; <code>master.key</code> cất riêng</td><td>10.1</td></tr><tr><td>A2</td><td>Kê khai và mã băm; giải ra đủ tệp</td><td>10.1</td></tr><tr><td>B1</td><td><code>timeout</code>, <code>expire_in</code>, deploy không bị cắt, một deploy một lúc</td><td>10.2</td></tr><tr><td>B2</td><td>Dọn đĩa: mặc định chỉ xem, chỉ xoá đồ tạo lại được</td><td>10.2, 10.4</td></tr><tr><td>C1</td><td>Đếm mọi lượt hỏng, ba ngăn nguyên nhân</td><td>10.3</td></tr><tr><td>C2</td><td>p95 trên lượt xanh; danh sách job đổi kết quả</td><td>10.3</td></tr><tr><td>D1</td><td>Chỉ chạy lại lỗi hạ tầng</td><td>10.4</td></tr><tr><td>D2</td><td>Sổ hạn bí mật</td><td>10.4</td></tr><tr><td>E1</td><td>Chỉ tag được bảo vệ mới phát hành</td><td>10.5</td></tr><tr><td>E2</td><td>Dọn kho không đụng bản đang dùng</td><td>10.5</td></tr></tbody></table>
<p>8–10 điểm: bạn nói được vì sao từng cửa có mặt. 5–7: đọc lại bài của tiêu chí còn đỏ. Dưới 5: chạy lại từng demo trong bài gốc trước khi sửa tiếp.</p>

<h3>Gợi ý theo ba bậc</h3>
<p>Tự làm ít nhất 20 phút rồi mới đọc bậc kế tiếp.</p>
<p><strong>Bậc 1 — hướng nghĩ.</strong> Với mỗi tệp hỏi: "Nếu chạy nhầm lúc, nhầm chỗ, thì mất gì?". Với báo cáo hỏi: "Con số này bỏ mất lượt chạy nào?".</p>
<p><strong>Bậc 2 — công cụ cần dùng.</strong></p>
<ul><li>Sao lưu: <code>tar --exclude=…</code> viết trước thư mục nguồn; <code>shasum -a 256</code> chạy <em>trong</em> thư mục gói để đường dẫn trong tệp mã băm là tên trần.</li><li>Dọn đĩa: đừng liệt kê rồi loại trừ. Chỉ duyệt đúng hai chỗ được phép (danh sách cho phép).</li><li>YAML: <code>default:</code> đặt được <code>timeout</code>, <code>retry</code>, <code>interruptible</code>; job ghi đè được. <code>retry</code> có dạng <code>max</code> + <code>when</code>.</li><li>Báo cáo: <code>Map.groupBy</code> để gom theo job và theo <code>tên@commit</code>.</li></ul>
<p><strong>Bậc 3 — gần lời giải.</strong></p>
<ul><li>Điều kiện phát hành gồm hai nửa nối bằng <code>&amp;&amp;</code>: có <code>$CI_COMMIT_TAG</code>, và <code>$CI_COMMIT_REF_PROTECTED</code> (ref này có được bảo vệ không) bằng chuỗi <code>"true"</code>.</li><li>Số ngày còn lại = (<code>Date.parse(hetHan)</code> − <code>Date.parse(homNay)</code>) / 86 400 000. Bằng 0 là đã chết.</li><li>Hai bản mới nhất: sắp theo <code>tuoiNgay</code> tăng dần, lấy 2 cái đầu.</li></ul>

<h3>Những gì bộ chấm không nhìn thấy</h3>
<table><thead><tr><th>Việc</th><th>Vì sao 10/10 vẫn chưa đủ</th><th>Kiểm ở đâu</th></tr></thead><tbody><tr><td>Gói rời khỏi máy</td><td>Gói nằm cùng đĩa với Jenkins thì đĩa hỏng là mất cả hai</td><td>Lịch sao lưu và nơi cất</td></tr><tr><td>Jenkins khởi động được từ gói</td><td>Đủ tệp chưa chắc plugin nạp được</td><td>Bản thử cô lập của bài 10.1</td></tr><tr><td>Quyền đẩy gói</td><td><code>rules</code> trong tệp CI không chặn được ai tự thêm job dùng <code>CI_JOB_TOKEN</code> (thẻ tạm của job)</td><td>Package protection rule (luật bảo vệ gói) ở bài 10.5</td></tr><tr><td>Bản đang chạy</td><td>Trường <code>dung</code> trong dữ liệu giả không tự có; kho không biết production đang chạy gì</td><td>Sổ deploy, đánh dấu bản đang dùng</td></tr><tr><td>Workspace đang dùng</td><td>Tệp <code>.dang-chay</code> do job tự đặt, Jenkins không đặt hộ</td><td>Đánh dấu node tạm offline rồi chờ build xong</td></tr></tbody></table>

<h3>Đưa lên Jenkins và GitLab của bạn</h3>
<p><strong>Sao lưu thật.</strong> Dùng script volume của bài 10.1 (tệp <code>sao-luu-docker.sh</code> bạn đã tạo ở đó), rồi tự kiểm gói:</p>
<pre><code class="language-bash">cd jgc-lab/b101
bash sao-luu-docker.sh
cd "$(ls -d sao-luu/* | tail -n 1)/goi"
shasum -a 256 -c jenkins-home.tgz.sha256
ds=$(tar -tzf jenkins-home.tgz) &amp;&amp; { grep -E 'master&#92;.key|^&#92;./workspace/' &lt;&lt;&lt;"$ds" || echo "gói sạch"; }</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không được dùng Docker) — trên máy bạn, cần thấy:</strong> Jenkins dừng rồi bật lại; dòng kiểm mã băm báo <code>OK</code>; lệnh cuối chỉ in <code>gói sạch</code>, không liệt kê <code>master.key</code> hay <code>workspace</code>. Lệnh cuối đọc danh sách tệp vào biến <code>ds</code> trước, và chỉ tìm khi <code>tar</code> thành công: gói hỏng hoặc không tồn tại thì bạn thấy lỗi của <code>tar</code> và <em>không</em> có dòng <code>gói sạch</code>. Đừng nối thẳng <code>tar … | grep … || echo</code>, vì khi <code>tar</code> lỗi, <code>grep</code> không nhận được dòng nào và vẫn in "gói sạch". <strong>Đạt khi:</strong> đúng như vậy, và bạn đã dựng được bản thử cô lập từ chính gói đó theo bài 10.1.</p></div>
<p><strong>Rào chắn phía Jenkins.</strong> Đặt tệp này làm <code>Jenkinsfile</code> của một job đọc từ Git, trong kho mẫu có <code>ci/test.sh</code>:</p>
<pre><code class="language-text">// Rào chắn vận hành của chương 10 cho một job test
pipeline {
  agent { label 'linux' }
  options {
    timeout(time: 20, unit: 'MINUTES')
    disableConcurrentBuilds()
    buildDiscarder(logRotator(numToKeepStr: '20'))
  }
  stages {
    stage('Xem đĩa') { steps { sh 'df -h . &amp;&amp; df -i .' } }
    stage('Test') { steps { sh './ci/test.sh' } }
  }
  post { cleanup { deleteDir() } }
}</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Jenkins và Groovy) — trên máy bạn, cần thấy:</strong> stage đầu in bảng dung lượng và inode (số "ô mục lục" cho tệp) của đĩa agent; chạy nhiều lần thì lịch sử build không vượt 20; sau build, workspace được dọn. <strong>Đạt khi:</strong> bạn tạm đổi <code>timeout</code> thành 1 phút, thêm một lệnh <code>sleep 90</code>, thấy build bị huỷ (ABORTED), rồi trả lại như cũ.</p></div>
<p><strong>Phía GitLab.</strong> Dán <code>cua-toi/gitlab-ci.yml</code> vào Build → Pipeline editor (trình soạn pipeline) của project thử. Muốn chạy thật thì project cần các tệp <code>ci/*.sh</code>, một runner nhận được job không gắn tag, và phần đăng nhập kho cho <code>npm publish</code> như bài 10.5 (tệp trong lab đã rút gọn phần này).</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có GitLab Runner và không gọi GitLab) — trên máy bạn, cần thấy:</strong> trình soạn báo tệp hợp lệ; push nhánh thường chỉ có <code>test</code> và <code>build-image</code>; tag được bảo vệ thêm <code>publish</code>; <code>main</code> thêm nút <code>deploy</code>. Nếu GitLab tự host đời cũ không nhận tên <code>stuck_pending_with_matching_runners</code>, làm theo thông báo lỗi và tài liệu của đúng bản đó. <strong>Đạt khi:</strong> ba pipeline (nhánh thường, tag được bảo vệ, <code>main</code>) có đúng danh sách job như trên.</p></div>

<h3>Nếu… thì sao? Và kẻ xấu nhìn vào đâu</h3>
<ul><li><strong>Nếu đĩa đầy ngay lúc đang sao lưu?</strong> <code>set -e</code> làm script dừng, gói có thể dở dang. Lời giải ghi mã băm sau cùng, nên một thư mục gói thiếu tệp <code>.sha256</code> phải bị coi là hỏng.</li><li><strong>Nếu bí mật hết hạn đúng ngày nghỉ?</strong> Vì thế sổ hạn có cả người giữ và mốc "sắp hết", không chỉ "đã hết".</li><li><strong>Nếu chỉ có một mình bạn trực và sự cố dính production?</strong> Chép log, báo người hướng dẫn, không tự xoay bí mật hay xoá dữ liệu.</li></ul>
<p>Góc kẻ xấu, ba chỗ trong chính lab này. Một: gói sao lưu chứa cả <code>master.key</code> là phần thưởng lớn cho ai đọc được kho sao lưu. Hai: máy CI giữ bí mật của mọi dự án, nên controller chậm vá rất nguy hiểm — CVE-2024-23897 (cảnh báo ngày 24/01/2024) cho phép đọc tệp tuỳ ý trên controller qua CLI (công cụ dòng lệnh của Jenkins). Ba: trong vụ Codecov 2021, script Bash Uploader bị sửa để gửi biến môi trường của CI ra ngoài, và khách hàng phải xoay toàn bộ bí mật CI. Cách phòng: cất khoá riêng, vá theo advisory (thông báo bảo mật), không chạy script tải từ internet mà không kiểm, và giữ sổ bí mật để biết "toàn bộ" gồm những gì.</p>
<p>Về sao lưu còn một bài học có thật: sự cố GitLab.com ngày 31/01/2017. Dữ liệu bị xoá nhầm trên máy cơ sở dữ liệu chính khi đang xử lý lỗi nhân bản, nhiều cơ chế sao lưu không chạy được như mọi người tưởng, và bản chụp dùng được là bản một kỹ sư tạo tay khoảng sáu giờ trước đó. Tiêu chí A2 (giải ra thử) là phiên bản nhỏ của bài học ấy.</p>

<h3>cuongthai.com: có cần cả mười điểm không?</h3>
<p>cuongthai.com chạy một VPS + Docker Compose + script <code>deploy-nha.sh</code>; GitHub Actions chỉ lint và typecheck. Không có Jenkins nên không có JENKINS_HOME để sao lưu, và không có đội runner để co giãn. Nhưng nhiều ý vẫn áp thẳng: ngày 18/08/2026 một lần deploy chết vì <code>no space left on device</code>, và dự án có job dọn đĩa VPS chạy hằng tuần (tiêu chí B2: dọn phải biết cái gì không được đụng, vì cơ sở dữ liệu nằm cùng đĩa). Đợt 19–20/08/2026 phát hành app desktop có phiên bản bị dựng hai lượt chồng lên cùng một bản phát hành (tiêu chí E: một chốt chặn phát hành). Chỉ khi dự án phải tự vận hành máy CI thì cụm A và C của lab mới thành việc hằng ngày.</p>

<h3>Ở công ty làm thế nào</h3>
<ul><li>Script vận hành và runbook nằm trong Git, đổi qua merge request (đề nghị gộp mã) và có người soát.</li><li>Script xoá dữ liệu mặc định chạy thử; lần đầu dọn thật có người thứ hai nhìn danh sách.</li><li>Diễn tập phục hồi theo lịch và ghi lại thời gian đo được, không ghi thời gian mong muốn.</li><li>Cảnh báo cả khi việc định kỳ <em>không chạy</em>, không chỉ khi nó đỏ.</li><li>Luật phân loại lỗi và luật dọn kho được thống nhất với đội và khách trước khi bật.</li><li>Intern tuần đầu hay được giao: chạy script ở chế độ xem rồi báo cáo, thêm <code>timeout</code> và <code>expire_in</code> cho các job cũ, lập sổ hạn bí mật, sửa pipeline đỏ. Không tự bấm xoá hay nâng cấp production.</li></ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1 (intern). "Em nhận một script dọn đĩa của người trước, em làm gì trước khi chạy?"</strong> Trả lời mẫu: "Đọc script, tìm mọi lệnh xoá và đích của nó; chạy ở chế độ xem hoặc trên thư mục giả; đối chiếu danh sách với thứ không được mất." Hỏi đào sâu: "Vì sao danh sách cho phép tốt hơn danh sách loại trừ?" — thư mục lạ mới xuất hiện sẽ tự động nằm ngoài vùng xoá. Lỗi hay gặp: "chạy shellcheck là đủ".</p>
<p><strong>2 (fresher). "Sao bạn biết bản sao lưu Jenkins dùng được?"</strong> Trả lời mẫu: "Kiểm mã băm, phục hồi vào một Jenkins thử bị cô lập mạng, trả <code>master.key</code> từ nơi cất riêng, đăng nhập và chạy job mẫu." Đào sâu: "Vì sao phải cô lập?" — bản thử mang bí mật và job thật. Lỗi hay gặp: "job sao lưu xanh mỗi đêm".</p>
<p><strong>3 (1–2 năm). "Đội muốn <code>retry: 2</code> cho mọi job để đỡ đỏ. Bạn nói gì?"</strong> Trả lời mẫu: "Chỉ chạy lại lỗi hạ tầng bằng <code>when</code>; giữ số liệu cả lượt chạy lại; job deploy không tự chạy lại." Đào sâu: "<code>retry</code> che mất gì?" — test chập chờn và lỗi thật xuất hiện lúc có lúc không. Lỗi hay gặp: coi trạng thái cuối là sự thật duy nhất.</p>
<p><strong>4 (3+ năm). "Viết luật dọn kho artifact cho một sản phẩm đang chạy thế nào?"</strong> Trả lời mẫu: "Tách kho bản phát hành và bản thử; bảo vệ bản đang chạy và bản để quay lui bằng dấu mà luật hiểu được; xem trước; sao lưu rồi mới bật; với Nexus còn phải chạy tác vụ nén kho thì đĩa mới được trả." Đào sâu: "Lâu không ai tải thì xoá được chưa?" — chưa, production kéo một lần rồi chạy hàng tháng. Lỗi hay gặp: chỉ xét tuổi.</p>

<h3>🚀 Thử thách thêm</h3>
<ul><li>Cho <code>sao-luu.sh</code> nhận thêm thư mục "ngoài máy" và tự kiểm mã băm sau khi chép sang đó.</li><li>Cho <code>don-dia.sh</code> thêm tuổi tối thiểu (ngày), rồi tự viết phép thử: một workspace mới không bị xoá.</li><li>Thêm vào <code>du-lieu.json</code> một lượt <code>exit code 137</code> và một lượt <code>api_failure</code>. Tự đoán sáu số của báo cáo trước khi chạy.</li><li>Viết tiêu chí E3 trong <code>cham.mjs</code>: đẩy lại một phiên bản đã có phải bị từ chối (mô phỏng, theo bài 10.5).</li></ul>

<h3>🛠 Mốc dự án 10: runbook vận hành cho đề tài của bạn</h3>
<p>Dùng đúng đề tài bạn đã đăng ký ở Mục 0. Nộp một tệp <code>docs/runbook-ci.md</code> trong repo, gồm năm mục:</p>
<ol><li><strong>Sao lưu và phục hồi:</strong> giữ gì, cất ở đâu, khoá ở đâu, một lần diễn tập đã làm kèm số phút đo được.</li><li><strong>Giới hạn và đĩa:</strong> bảng job với <code>timeout</code>, hạn artifact, job nào không được huỷ.</li><li><strong>Số đo:</strong> thời lượng p50 (một nửa số lượt không vượt) và p95, tỉ lệ đỏ tách ba ngăn, lấy từ lịch sử thật của bạn (ghi rõ bao nhiêu lượt).</li><li><strong>Sự cố:</strong> năm thẻ theo bài 10.4 (triệu chứng, kiểm chỉ đọc, chữa, xác nhận, chặn tái phát) và sổ hạn bí mật chỉ ghi tên, người giữ, ngày — không ghi giá trị.</li><li><strong>Kho artifact:</strong> phát hành cái gì, ai được đẩy, luật giữ, cách quay lui.</li></ol>
<table><thead><tr><th>Đề tài</th><th>Điểm riêng phải ghi trong runbook</th></tr></thead><tbody><tr><td>LabFlow API (Express + Prisma)</td><td>Ảnh gắn tag theo SHA (mã định danh commit); quay lui ảnh không tự quay lui migration (thay đổi cấu trúc cơ sở dữ liệu)</td></tr><tr><td>API đồ án SDN302</td><td>Cache npm và lockfile (tệp ghim phiên bản thư viện); bí mật cơ sở dữ liệu thử</td></tr><tr><td>Dịch vụ Spring Boot</td><td>Phiên bản JDK của máy build; bản SNAPSHOT (bản dựng tạm) và bản phát hành giữ khác nhau</td></tr><tr><td>Web Next.js</td><td>Dung lượng cache build trên runner; smoke test (kiểm nhanh vài trang) sau deploy</td></tr><tr><td>Ứng dụng React Native (MMA301)</td><td>Hạn của token và chứng chỉ ký (nếu có build bản cài); artifact giữ bao lâu</td></tr><tr><td>Đề tài tự chọn</td><td>Một thứ nếu mất thì không dựng lại được, và cách bạn giữ nó</td></tr></tbody></table>
<div class="callout ok"><p><strong>Đạt khi:</strong> một bạn cùng nhóm, chỉ đọc runbook, làm được hai việc mà không hỏi bạn: tìm đúng thẻ khi bạn tắt runner của lab, và chỉ ra phiên bản nào sẽ dùng để quay lui. Mỗi con số trong tệp ghi được nó đo từ đâu.</p></div>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Đây là một lời giải, không phải lời giải duy nhất. Bộ chấm chỉ xét hành vi.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dùng: sao-luu.sh &lt;JENKINS_HOME&gt; &lt;thư-mục-gói&gt; &lt;thư-mục-khoá&gt;
set -euo pipefail
umask 077
nguon=&#36;{1:?thiếu JENKINS_HOME}
goi=&#36;{2:?thiếu thư mục gói}
khoa=&#36;{3:?thiếu thư mục khoá}
mkdir -p "$goi" "$khoa"
# đồ dựng lại được thì bỏ; master.key đi đường riêng
COPYFILE_DISABLE=1 tar -czf "$goi/jenkins-home.tgz" -C "$nguon" &#92;
  --exclude=./war --exclude=./cache --exclude=./caches --exclude=./tools &#92;
  --exclude=./workspace --exclude='./plugins/*/*' --exclude=./secrets/master.key .
cp "$nguon/secrets/master.key" "$khoa/master.key"
sed -n 's:.*&lt;version&gt;&#92;(.*&#92;)&lt;/version&gt;.*:&#92;1:p' "$nguon/config.xml" &gt; "$goi/ke-khai.txt"
(cd "$goi" &amp;&amp; shasum -a 256 jenkins-home.tgz &gt; jenkins-home.tgz.sha256)
echo "đã ghi gói, tờ kê khai và mã băm; khoá nằm ở thư mục riêng"</code></pre>
<p>Bộ chấm chạy lời giải này với <code>tar</code> của macOS (bsdtar). Trên Linux dùng GNU tar, hãy tự chạy bộ chấm để chắc các mẫu <code>--exclude</code> khớp.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Mặc định CHỈ LIỆT KÊ. Dùng: don-dia.sh &lt;JENKINS_HOME&gt; [--xoa]
set -euo pipefail
goc=&#36;{1:?thiếu JENKINS_HOME}
che_do=&#36;{2:-}
[[ -f $goc/config.xml ]] || { echo "từ chối: $goc không giống JENKINS_HOME" &gt;&amp;2; exit 2; }
# chỉ nhìn vào hai nơi "tạo lại được"; mọi thứ khác không bao giờ vào danh sách
for d in "$goc"/workspace/*/ "$goc"/caches/*/; do
  [[ -d $d ]] || continue
  d=&#36;{d%/}
  if [[ -e $d/.dang-chay ]]; then
    echo "giữ (đang chạy): &#36;{d#"$goc"/}"
  elif [[ $che_do == --xoa ]]; then
    rm -rf -- "$d"
    echo "đã xoá: &#36;{d#"$goc"/}"
  else
    echo "sẽ xoá: &#36;{d#"$goc"/}"
  fi
done</code></pre>
<div class="callout warn"><p><strong>Script này chỉ để tập trên nhà giả, không chạy nguyên trạng trên agent.</strong> Trên lab bài 0.1, workspace nằm ở agent (máy chạy build) chứ không ở controller; nhà giả gộp cả hai vào một thư mục cho dễ tập. Script đòi có <code>config.xml</code> ở thư mục bạn trỏ vào. Thư mục gốc của agent (nơi có <code>workspace/</code>) không có tệp đó, nên script in "từ chối" và thoát mã 2. Muốn dọn workspace trên agent, dùng <code>don-workspace.sh</code> của <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-2-co-gian">bài 10.2</a>: nó nhận thư mục <code>workspace</code> và số ngày, và cũng mặc định chỉ liệt kê.</p></div>
<p><strong>Dấu <code>.dang-chay</code> không che thư mục <code>@tmp</code>.</strong> Cạnh workspace của một job, Jenkins có thể tạo thêm thư mục đuôi <code>@tmp</code> chứa tệp tạm của build. Dấu nằm trong thư mục này không bảo vệ thư mục kia:</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">workspace/bao-cao-dem/</span><span class="lz-v">Có <code>.dang-chay</code> → được giữ.</span></div><div class="lz-layer"><span class="lz-k">workspace/bao-cao-dem@tmp/</span><span class="lz-v">Cùng build đang chạy, nhưng không có dấu → <code>--xoa</code> vẫn xoá.</span></div></div>
<p>Script của bài 10.2 cũng chỉ xét dấu trong từng thư mục, và lọc theo tuổi không thay được dấu đó. Vì vậy trước khi dọn thật: đánh dấu node tạm offline (ngừng nhận build mới), chờ mọi build trên node chạy xong, xem danh sách, rồi mới thêm <code>--xoa</code>.</p>
<pre><code class="language-yaml">stages: [test, build, publish, deploy]
default:
  timeout: 15m
  interruptible: true
  retry:
    max: 1
    when: [runner_system_failure, stuck_pending_with_matching_runners]
test:
  stage: test
  script: [ci/test.sh]
build-image:
  stage: build
  timeout: 25m
  script: [ci/build.sh]
  artifacts:
    paths: [dist/]
    expire_in: 3 days
publish:
  stage: publish
  interruptible: false
  script: [npm publish]
  rules:
    - if: $CI_COMMIT_TAG &amp;&amp; $CI_COMMIT_REF_PROTECTED == "true"
deploy:
  stage: deploy
  interruptible: false
  retry: 0
  resource_group: production
  script: [ci/deploy.sh]
  environment: production
  rules:
    - if: $CI_COMMIT_BRANCH == "main"
      when: manual
      allow_failure: false</code></pre>
<p><code>when: manual</code> kèm <code>allow_failure: false</code> khiến pipeline dừng chờ người bấm, không hiện xanh khi chưa deploy.</p>
<pre><code class="language-javascript">// Quy tắc phân loại là của đội (bài 10.3), không phải của GitLab
const HA_TANG = new Set(['runner_system_failure', 'api_failure', 'scheduler_failure',
  'runner_external_dependency_failure', 'stuck_pending_no_matching_runners']);
const DAU_HA_TANG = /no space left on device|ETIMEDOUT|ECONNRESET|Cannot connect to the Docker daemon|toomanyrequests/i;
const DAU_MO_HO = /exit code 137|Timeout/i;

function loai(j) {
  if (HA_TANG.has(j.failure_reason)) return 'haTang';
  if (j.failure_reason !== 'script_failure') return 'canXem';
  if (DAU_HA_TANG.test(j.log)) return 'haTang';
  return DAU_MO_HO.test(j.log) ? 'canXem' : 'code';
}

export function baoCao(jobs) {
  const kq = { hong: 0, code: 0, haTang: 0, canXem: 0, p95Xanh: {}, doiKetQua: [] };
  // đếm MỌI lượt, kể cả lượt đã được chạy lại
  for (const j of jobs.filter((x) =&gt; x.status === 'failed')) {
    kq.hong++;
    kq[loai(j)]++;
  }
  for (const [ten, ds] of Map.groupBy(jobs, (j) =&gt; j.name)) {
    const xanh = ds.filter((j) =&gt; j.status === 'success').map((j) =&gt; j.duration).sort((a, b) =&gt; a - b);
    kq.p95Xanh[ten] = xanh[Math.ceil(0.95 * xanh.length) - 1];
  }
  for (const [khoa, ds] of Map.groupBy(jobs, (j) =&gt; &#96;&#36;{j.name}@&#36;{j.sha}&#96;)) {
    if (new Set(ds.map((j) =&gt; j.status)).size &gt; 1) kq.doiKetQua.push(khoa);
  }
  kq.doiKetQua.sort();
  return kq;
}

// token chết lúc 00:00 UTC của ngày hết hạn
export function hanBiMat(so, homNay) {
  const conNgay = (b) =&gt; (Date.parse(b.hetHan) - Date.parse(homNay)) / 86_400_000;
  const ten = (loc) =&gt; so.filter(loc).map((b) =&gt; b.ten);
  return {
    daHet: ten((b) =&gt; b.hetHan &amp;&amp; conNgay(b) &lt;= 0),
    sapHet: ten((b) =&gt; b.hetHan &amp;&amp; conNgay(b) &gt; 0 &amp;&amp; conNgay(b) &lt;= 14),
    khongNguoiGiu: ten((b) =&gt; !b.giu),
    khongHan: ten((b) =&gt; !b.hetHan),
  };
}</code></pre>
<p>Với ba lượt xanh mỗi job, p95 chính là lượt chậm nhất. Số mẫu ít thì đừng rút kết luận từ nó.</p>
<pre><code class="language-javascript">// Chỉ xoá khi thoả MỌI điều: bản thử nghiệm, đủ cũ, không ai đang dùng, không thuộc 2 bản mới nhất
export function chonXoa(kho) {
  const moiNhat = new Set([...kho].sort((a, b) =&gt; a.tuoiNgay - b.tuoiNgay).slice(0, 2).map((g) =&gt; g.ban));
  return kho
    .filter((g) =&gt; g.ban.includes('-') &amp;&amp; g.tuoiNgay &gt; 30 &amp;&amp; !g.dung &amp;&amp; !moiNhat.has(g.ban))
    .map((g) =&gt; g.ban);
}</code></pre>
<p>Chạy <code>node cham.mjs loi-giai</code> và <code>node 01-soat-tinh.mjs loi-giai</code>:</p>
<div class="out">CHẤM loi-giai/ (MÔ PHỎNG: JENKINS_HOME giả, không có Jenkins hay GitLab thật)
A1 ĐẠT   gói sao lưu đúng phần, khoá cất riêng
A2 ĐẠT   kê khai + mã băm, phục hồi thử đủ tệp
B1 ĐẠT   timeout, hạn artifact, deploy không bị cắt
B2 ĐẠT   dọn đĩa: mặc định chỉ xem, chỉ xoá đồ dựng lại được
C1 ĐẠT   đếm mọi lượt hỏng, tách code / hạ tầng / cần xem
C2 ĐẠT   p95 trên lượt xanh, thấy job đổi kết quả
D1 ĐẠT   chỉ tự chạy lại lỗi hạ tầng, không với deploy
D2 ĐẠT   sổ hạn bí mật đúng bốn nhóm
E1 ĐẠT   chỉ tag được bảo vệ mới phát hành
E2 ĐẠT   dọn kho không đụng bản đang dùng
TỔNG 10/10</div>
<div class="out">shellcheck sao-luu.sh: sạch
shellcheck don-dia.sh: sạch
gitlab-ci.yml đọc được, khoá cấp cao: stages, default, test, build-image, publish, deploy
node --check bao-cao.mjs: đúng cú pháp
node --check don-kho.mjs: đúng cú pháp</div>
<p>Để ý: soát tĩnh của bản 10/10 in ra <em>y hệt</em> bản 0/10.</p>

<h3>Bộ chấm bắt được lỗi "gần đúng" không?</h3>
<p>Phần lớn lỗi thật không phải sai toàn bộ, mà thiếu đúng một điều kiện. <code>06-gan-dung.mjs</code> lấy lời giải rồi cố ý làm hỏng một dòng, bốn lần:</p>
<pre><code class="language-javascript">// Lấy lời giải, cố ý làm sai MỘT dòng, xem bộ chấm có bắt được không
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
const goc = path.dirname(fileURLToPath(import.meta.url));
const SUA = [
  ['quên chừa bản đang dùng', 'don-kho.mjs', '&amp;&amp; !g.dung ', ''],
  ['quên dấu .dang-chay', 'don-dia.sh', '[[ -e $d/.dang-chay ]]', 'false'],
  ['thêm script_failure vào retry', 'gitlab-ci.yml', 'when: [runner_system_failure,', 'when: [script_failure, runner_system_failure,'],
  ['publish chỉ xét có tag', 'gitlab-ci.yml', ' &amp;&amp; $CI_COMMIT_REF_PROTECTED == "true"', ''],
];
const nhap = path.join(goc, 'nhap');
try {
  for (const [ten, tep, cu, moi] of SUA) {
    fs.rmSync(nhap, { recursive: true, force: true });
    fs.cpSync(path.join(goc, 'loi-giai'), nhap, { recursive: true });
    const noiDung = fs.readFileSync(path.join(nhap, tep), 'utf8');
    if (!noiDung.includes(cu)) throw new Error(&#96;không thấy chỗ cần sửa trong &#36;{tep}&#96;);
    fs.writeFileSync(path.join(nhap, tep), noiDung.replace(cu, () =&gt; moi));
    const dong = spawnSync(process.execPath, [path.join(goc, 'cham.mjs'), 'nhap'], { encoding: 'utf8' }).stdout.split('&#92;n');
    console.log(&#96;== &#36;{ten}&#96;);
    dong.forEach((d, i) =&gt; { if (d.includes(' CHƯA ')) console.log(&#96;&#36;{d.slice(0, 2)} &#36;{dong[i + 1].trim()}&#96;); });
    console.log(dong.find((d) =&gt; d.startsWith('TỔNG')));
  }
} finally {
  fs.rmSync(nhap, { recursive: true, force: true });
}</code></pre>
<p>Chạy <code>node 06-gan-dung.mjs</code> (cần chép các tệp lời giải vào <code>loi-giai/</code>):</p>
<div class="out">== quên chừa bản đang dùng
E2 -&gt; xoá bản 1.2.0-rc.2 (dang-chay-staging)
TỔNG 9/10
== quên dấu .dang-chay
B2 -&gt; xoá nhầm workspace/bao-cao-dem/.dang-chay
TỔNG 9/10
== thêm script_failure vào retry
D1 -&gt; job test chạy lại cả khi lỗi không phải do hạ tầng
TỔNG 9/10
== publish chỉ xét có tag
E1 -&gt; tag không được bảo vệ cũng phát hành
TỔNG 9/10</div>
<p>Mỗi lần mất đúng một điểm. Dòng đầu đáng nhớ nhất: bản <code>1.2.0-rc.2</code> mang đuôi "thử nghiệm" nhưng đang chạy ở staging (môi trường thử trước production). Luật dọn chỉ nhìn tên sẽ xoá nó.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol><li>Tạo <code>jgc-lab/b106</code>, chép các tệp mã khởi đầu, chạy <code>node cham.mjs ban-giao</code>.</li><li>Chạy <code>node 02-nhin.mjs</code> và viết một câu cho mỗi dòng "tệp đã mất": mất nó thì hậu quả gì.</li><li>Sửa <code>don-kho.mjs</code> và <code>hanBiMat</code> trong <code>cua-toi/</code>.</li><li>Sửa tệp YAML cho qua D1 và E1. Chấm lại sau mỗi lần sửa.</li></ol><p><strong>Đạt khi:</strong> <code>node cham.mjs cua-toi</code> in <code>ĐẠT</code> ở D1, D2, E1, E2 (buổi sau làm nốt sáu tiêu chí còn lại để đủ <code>TỔNG 10/10</code>).</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid"><div class="kv"><span class="k">Runbook (sổ tay vận hành)</span><span class="v">Tờ hướng dẫn kiểm, chữa, xác nhận cho từng loại việc.</span></div><div class="kv"><span class="k">Dry run (chạy thử)</span><span class="v">In ra việc sẽ làm mà không làm.</span></div><div class="kv"><span class="k">Allowlist (danh sách cho phép)</span><span class="v">Chỉ đụng thứ đã liệt kê, mọi thứ khác giữ nguyên.</span></div><div class="kv"><span class="k">Checksum (mã băm kiểm tra)</span><span class="v">Dấu vân tay của tệp, đổi một byte là khác.</span></div><div class="kv"><span class="k">Retry (tự chạy lại)</span><span class="v">Job được chạy lại khi hỏng, nên giới hạn theo loại lỗi.</span></div><div class="kv"><span class="k">Retention (luật giữ)</span><span class="v">Bản nào ở lại, bản nào được dọn.</span></div><div class="kv"><span class="k">Rollback (quay lui)</span><span class="v">Trở về trạng thái chạy được trước đó.</span></div></div>

<h3>📌 Tóm tắt</h3>
<ul><li>Soát tĩnh sạch không nói script có làm đúng việc; phải chạy trên đồ giả và so trước với sau.</li><li>Gói sao lưu đi kèm kê khai và mã băm, chìa gốc đi đường khác, và phải giải ra thử.</li><li>Lệnh xoá mặc định chỉ xem, và chỉ nhìn vào danh sách được phép.</li><li>Đếm mọi lượt chạy; chỉ tự chạy lại lỗi hạ tầng.</li><li>Bí mật có ngày chết và phải có người giữ.</li><li>Luật dọn kho phải biết bản nào đang chạy và bản nào để quay lui.</li></ul>

<a class="link-card" href="https://www.jenkins.io/doc/book/system-administration/backing-up/" target="_blank" rel="noopener">
  <span class="lc-ico">💾</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Backing-up/Restoring Jenkins</span><span class="lc-sub">Phần nào trong JENKINS_HOME phải giữ, vì sao master.key cất riêng.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/yaml/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD YAML syntax reference</span><span class="lc-sub">Tra đúng timeout, retry, interruptible, resource_group, expire_in, rules.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">GitLab — Postmortem sự cố cơ sở dữ liệu 31/01/2017</span><span class="lc-sub">Đọc để hiểu vì sao "có sao lưu" khác "phục hồi được".</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/security/advisory/2024-01-24/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Jenkins Security Advisory 24/01/2024</span><span class="lc-sub">Mẫu một thông báo bảo mật: lỗ hổng gì, bản nào, vá hay chặn tạm thế nào.</span></span>
</a>
</div>
`,
    },
    {
      title: "10.7 — Chapter 10 quiz|||10.7 — Kiểm tra Chương 10",
      slug: "jgc-10-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống về vận hành nền CI: quay lui nâng cấp Jenkins, bản thử cô lập, cache khi runner tự co giãn, đo test chạy lại, chỉ số DORA, runner xanh giả, quyền đẩy gói và luật dọn kho.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Quiz 10.7 · Operating CI platforms</span>
<h2>A CI platform is under control only when you have checked what its green marks do not prove</h2>
<p class="lead">Eight situations from Chapter 10, in lesson order. An intern can meet them early: an upgrade that has to be undone, a test copy holding real passwords, a cache that stopped helping, a report that looks too calm, a runner that is green but silent, a cleanup rule about to delete the version in use.</p>
<div class="callout ok"><p>You have 12 minutes. Aim for 7 out of 8. Answer before reopening the lessons. Then read every explanation, including those for questions you got right, because each one says why a tempting option is wrong.</p></div>
<h3>Self-check before you start</h3>
<ul>
<li>I can say what goes into a Jenkins backup, where master.key (the root key of the stored secrets) goes, and how to return after a failed upgrade.</li>
<li>I can tell apart three reasons for a long queue: no machine with the right label or tag, no free slot, or machines still starting.</li>
<li>I can say whether a red job points to code, to infrastructure (machines, network, disk) or is not clear yet, and name the DORA metrics (measures of software delivery).</li>
<li>I can run through the five cards of a runbook (written incident steps): offline machine, full disk, expired secret, version mismatch, flaky build (sometimes passes, sometimes fails).</li>
<li>I can explain hosted, proxy and group repositories, and who is allowed to publish a package.</li>
<li>I can write a cleanup rule that never touches the version in use or the one kept for rollback (going back).</li>
</ul>
<h3>Review the thread of the chapter</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">10.1</span><span class="lz-t">Back up and upgrade</span><span class="lz-d">Archive, manifest (list of contents), checksum (file fingerprint), isolated rehearsal, rollback plan. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-1-sao-luu-nang-cap">Lesson 10.1</a>.</span></div>
<div class="lz-step"><span class="lz-k">10.2</span><span class="lz-t">Scale and pay</span><span class="lz-d">Read the queue first, then autoscaling (adding and removing machines by load) under a ceiling; disk and build minutes. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-2-co-gian">Lesson 10.2</a>.</span></div>
<div class="lz-step"><span class="lz-k">10.3</span><span class="lz-t">Monitor</span><span class="lz-d">Code or infrastructure, p95 (95% of runs are not slower than this), retried runs, DORA. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-3-giam-sat">Lesson 10.3</a>.</span></div>
<div class="lz-step"><span class="lz-k">10.4</span><span class="lz-t">Handle incidents</span><span class="lz-d">Read-only checks, smallest fix, a real green job as proof, then prevention. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-4-su-co">Lesson 10.4</a>.</span></div>
<div class="lz-step"><span class="lz-k">10.5</span><span class="lz-t">Keep artifacts</span><span class="lz-d">An artifact repository (store of packages and images): one entrance, pipelines publish, cleanup has rules. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-5-kho-artifact">Lesson 10.5</a>.</span></div>
<div class="lz-step"><span class="lz-k">10.6</span><span class="lz-t">Lab and project milestone</span><span class="lz-d">Repair five handed-over operating scripts, then write the runbook of your own project. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-5-lab">Lab 10</a>.</span></div>
</div>
<p>Think of a fire extinguisher in a corridor. It looks full all year; only using it shows whether it works. A backup job, an "online" dot and a quiet report are the same. For each situation, ask four questions in this order.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Question 1 · what do I see?</span><span class="lz-v">Which exact status, log line or number, and what does it NOT say?</span></div>
<div class="lz-layer"><span class="lz-k">Question 2 · what can be lost?</span><span class="lz-v">Data, secrets, history, the version needed to go back, or only time?</span></div>
<div class="lz-layer"><span class="lz-k">Question 3 · smallest safe step</span><span class="lz-v">What can I read or preview before changing anything?</span></div>
<div class="lz-layer"><span class="lz-k">Question 4 · proof</span><span class="lz-v">Which restore, real job or list shows that the fix works?</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "it is green, so it is fine".</strong> This is the idea most likely to cost points here. A green backup job does not show that Jenkins can start from the archive. A green runner dot only means it made contact in the last 2 hours. A green build does not show that the deployed image runs. For every green mark, say what was actually checked.</p></div>
<p>Questions an interviewer may ask an intern: "what do you back up in Jenkins?", "a job stays pending, what do you check?", "how do you know whether a red pipeline is the code or the machine?". Answer aloud in two parts: what you check, then why. In your first week on a project you may be asked to read a queue, list expiring secrets or run a cleanup in preview mode. Do not press delete, upgrade or rotate (replace a secret) on a client system without being told to.</p>
<p>cuongthai.com runs one VPS (a rented virtual server) with Docker Compose and a deploy script; GitHub Actions only lints and type-checks, and a weekly job cleans the disk. There is no Jenkins home to back up and no fleet of runners to scale. What does apply: on 18 August 2026 one deploy died with "no space left on device", so know what a cleanup must never touch. Running your own CI server becomes worth it when a client requires it, several teams share it, or builds must stay inside a private network — and then somebody has to own the work of this chapter.</p>
<a class="link-card" href="https://www.jenkins.io/doc/book/system-administration/backing-up/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Backing up and restoring</span><span class="lc-sub">After questions 1 and 2, reread what to keep and why master.key is stored elsewhere.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/runners/runners_scope/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">GitLab — Runner scopes and statuses</span><span class="lc-sub">For question 6: what online, offline and stale really mean.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 10 · Kiểm tra 10.7 · Vận hành nền CI</span>
<h2>Nền CI chỉ nằm trong tầm tay khi bạn đã kiểm cả những điều mà dấu xanh không chứng minh</h2>
<p class="lead">Tám tình huống của Chương 10, theo thứ tự bài. Intern (thực tập sinh) có thể gặp rất sớm: một lần nâng cấp phải quay lui, một bản thử mang mật khẩu thật, một cache hết tác dụng, một báo cáo yên ả quá mức, một runner (máy nhận job) xanh mà im, một luật dọn sắp xoá bản đang dùng.</p>
<div class="callout ok"><p>Bạn có 12 phút. Hãy nhắm 7/8. Trả lời trước, chưa mở lại bài. Sau đó đọc hết phần giải thích, kể cả câu đã làm đúng, vì mỗi lời giải thích đều nói vì sao một phương án hấp dẫn lại sai.</p></div>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi nói được gói sao lưu Jenkins gồm gì, master.key (chìa gốc mở các bí mật đã cất) để ở đâu, và quay lui thế nào khi nâng cấp hỏng.</li>
<li>Tôi phân biệt được ba lý do hàng đợi dài: không máy nào đúng label/tag (nhãn chọn máy), hết chỗ chạy, hoặc máy mới còn đang khởi động.</li>
<li>Tôi nói được một job đỏ nghiêng về code, về hạ tầng (máy, mạng, đĩa) hay chưa rõ, và kể được các chỉ số DORA (thước đo việc giao phần mềm).</li>
<li>Tôi đi được năm thẻ runbook (sổ tay xử lý sự cố): máy offline (mất liên lạc), đĩa đầy, bí mật hết hạn, lệch phiên bản, build chập chờn (flaky: lúc xanh lúc đỏ).</li>
<li>Tôi giải thích được kho hosted (nhà làm), proxy (giữ hộ), group (gộp), và ai được đẩy gói.</li>
<li>Tôi viết được luật dọn không bao giờ đụng bản đang chạy và bản để quay lui.</li>
</ul>
<h3>Ôn lại mạch của chương</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">10.1</span><span class="lz-t">Sao lưu và nâng cấp</span><span class="lz-d">Gói, tờ kê khai, checksum (mã băm: dấu vân tay của tệp), bản thử cô lập, đường lùi. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-1-sao-luu-nang-cap">Bài 10.1</a>.</span></div>
<div class="lz-step"><span class="lz-k">10.2</span><span class="lz-t">Co giãn và trả tiền</span><span class="lz-d">Đọc hàng đợi trước, rồi autoscaling (tự thêm bớt máy theo tải) có trần; đĩa và phút build. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-2-co-gian">Bài 10.2</a>.</span></div>
<div class="lz-step"><span class="lz-k">10.3</span><span class="lz-t">Giám sát</span><span class="lz-d">Code hay hạ tầng, p95 (95% số lượt không chậm hơn mức này), lượt chạy lại, DORA. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-3-giam-sat">Bài 10.3</a>.</span></div>
<div class="lz-step"><span class="lz-k">10.4</span><span class="lz-t">Xử lý sự cố</span><span class="lz-d">Kiểm chỉ đọc, chữa việc nhỏ nhất, lấy một job thật xanh làm bằng chứng, rồi chặn tái phát. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-4-su-co">Bài 10.4</a>.</span></div>
<div class="lz-step"><span class="lz-k">10.5</span><span class="lz-t">Cất artifact</span><span class="lz-d">Kho artifact (kho gói và ảnh đã đóng): một lối vào, pipeline mới được đẩy, dọn có luật. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-5-kho-artifact">Bài 10.5</a>.</span></div>
<div class="lz-step"><span class="lz-k">10.6</span><span class="lz-t">Lab và mốc dự án</span><span class="lz-d">Sửa năm script vận hành được bàn giao, rồi viết runbook cho đề tài của bạn. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-5-lab">Lab 10</a>.</span></div>
</div>
<p>Hãy nghĩ tới bình chữa cháy treo ở hành lang. Cả năm trông vẫn đầy; chỉ khi dùng mới biết có chạy không. Job sao lưu, chấm "online" và một báo cáo yên ả cũng vậy. Với mỗi tình huống, hãy hỏi bốn câu theo đúng thứ tự này.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Câu 1 · thấy gì?</span><span class="lz-v">Đúng trạng thái, dòng log hay con số nào, và nó KHÔNG nói điều gì?</span></div>
<div class="lz-layer"><span class="lz-k">Câu 2 · mất được gì?</span><span class="lz-v">Dữ liệu, bí mật, lịch sử, bản để quay lui, hay chỉ mất thời gian?</span></div>
<div class="lz-layer"><span class="lz-k">Câu 3 · bước an toàn nhỏ nhất</span><span class="lz-v">Đọc hay xem trước được gì trước khi đổi bất cứ thứ gì?</span></div>
<div class="lz-layer"><span class="lz-k">Câu 4 · bằng chứng</span><span class="lz-v">Lần phục hồi, job thật hay danh sách nào cho thấy cách chữa đã đúng?</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "xanh là ổn".</strong> Đây là ý dễ làm mất điểm nhất ở bài này. Job sao lưu xanh chưa cho thấy Jenkins khởi động được từ gói đó. Chấm xanh của runner chỉ nghĩa là nó đã liên lạc trong 2 giờ qua. Build xanh chưa cho thấy ảnh đã deploy chạy được. Gặp dấu xanh nào, hãy nói rõ cái gì thật sự đã được kiểm.</p></div>
<p>Câu người phỏng vấn có thể hỏi intern: "sao lưu Jenkins thì giữ gì?", "job cứ pending (đang chờ), em kiểm gì?", "pipeline đỏ, làm sao biết do code hay do máy?". Hãy tập trả lời thành tiếng trong hai ý: em kiểm gì, rồi vì sao. Tuần đầu ở dự án, bạn có thể được giao đọc hàng đợi, lập danh sách bí mật sắp hết hạn, hoặc chạy script dọn ở chế độ chỉ xem. Đừng tự bấm xoá, nâng cấp hay xoay bí mật (thay bí mật cũ bằng mới) trên hệ thống của khách khi chưa được giao.</p>
<p>cuongthai.com chạy một VPS (máy chủ ảo thuê) với Docker Compose và một script deploy; GitHub Actions chỉ lint và kiểm kiểu, thêm một job dọn đĩa hằng tuần. Không có thư mục dữ liệu Jenkins để sao lưu, cũng không có đội runner để co giãn. Phần vẫn áp thẳng: ngày 18/08/2026 một lần deploy chết vì "no space left on device" (hết chỗ trên đĩa), nên phải biết khi dọn thì cái gì không được đụng. Tự vận hành máy CI chỉ đáng khi khách hàng bắt buộc, nhiều đội dùng chung, hoặc build phải nằm trong mạng nội bộ — và khi đó phải có người nhận làm phần việc của chương này.</p>
<a class="link-card" href="https://www.jenkins.io/doc/book/system-administration/backing-up/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Backing up and restoring</span><span class="lc-sub">Làm xong câu 1 và 2, đọc lại giữ gì và vì sao master.key cất ở nơi khác.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/runners/runners_scope/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">GitLab — Phạm vi và trạng thái runner</span><span class="lc-sub">Cho câu 6: online, offline, stale thật ra nghĩa là gì.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "Upgrading Jenkins from 2.568.3 to 2.580.3 failed and the decision deadline has passed. Plugins were upgraded too, and the new version already ran builds 42–44, pushing images labflow:42 to labflow:44. You have the backup taken right before the upgrade and master.key (the root key of Jenkins secrets). How do you roll back?|||Nâng Jenkins từ 2.568.3 lên 2.580.3 hỏng và đã tới hạn quyết định. Plugin cũng đã được nâng, và bản mới đã kịp chạy build 42–44, đẩy ảnh labflow:42 tới labflow:44. Bạn có gói sao lưu chụp ngay trước khi nâng và master.key (chìa gốc mở bí mật của Jenkins). Quay lui thế nào?",
            "options": [
              "Set the image tag back to 2.568.3 and keep the current volume as is|||Đổi tag ảnh về 2.568.3 và giữ nguyên volume (ổ dữ liệu) hiện tại",
              "Old image, current volume, then delete the whole plugins folder|||Ảnh cũ, volume hiện tại, rồi xoá cả thư mục plugins",
              "Old image, a new volume restored from the backup, build number past 44|||Ảnh cũ, volume mới phục hồi từ gói, đặt số build vượt 44",
              "Old image and restored volume, then build; numbering fixes itself|||Ảnh cũ và volume đã phục hồi rồi build; số build tự đúng lại"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "The upgrade changed data and plugins inside the volume. Jenkins data generally cannot be downgraded, and the old Docker image does not lower the plugins already in the volume. So the safe way back is the old core plus the old data, in a new volume, with master.key put back; the broken volume stays for investigation. In the backup the NEXT build number is still 42, so without raising nextBuildNumber (the value where the job keeps that number) the next builds push over tags that already exist. Changing only the tag is tempting because it is one line, but it pairs an old core with newer plugins.|||Lần nâng đã đổi dữ liệu và plugin trong volume. Dữ liệu Jenkins nhìn chung không hạ cấp được, và ảnh Docker cũ không tự hạ plugin đã nằm trong volume. Đường lùi chắc là lõi cũ cộng dữ liệu cũ, đổ vào một volume mới, trả lại master.key; volume hỏng giữ lại để điều tra. Trong gói, số của lần build KẾ TIẾP vẫn là 42, nên không nâng nextBuildNumber (chỗ job lưu số đó) thì build mới đẩy đè lên tag đã có. \"Chỉ đổi tag ảnh\" hấp dẫn vì sửa một dòng, nhưng nó ghép lõi cũ với plugin mới."
          },
          {
            "question": "You restore the backup into a test Jenkins on your machine to rehearse the upgrade. It carries the real credentials (stored logins), and one job has a schedule that deploys to the client server. Which setup stops the copy from reaching out?|||Bạn phục hồi gói sao lưu vào một Jenkins thử trên máy mình để tập nâng cấp. Nó mang credential (thông tin đăng nhập đã cất) thật, và có một job chạy theo lịch để deploy lên máy chủ của khách. Cách dựng nào chặn được bản sao chạm ra ngoài?",
            "options": [
              "Attach it only to an internal network, with a proxy as its front door|||Chỉ cắm nó vào mạng internal, có proxy đứng làm cửa vào",
              "Publish its web port on 127.0.0.1 only, keeping the default network|||Chỉ mở cổng web ở 127.0.0.1, vẫn dùng mạng mặc định",
              "Press Prepare for Shutdown once; it stays on after every restart|||Bấm Prepare for Shutdown một lần; nó còn mãi qua mọi lần khởi động",
              "Restore without master.key, so that none of the jobs can run|||Phục hồi thiếu master.key, để không job nào chạy được"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "An internal Docker network has no route out, so SSH, webhooks and registries are unreachable; a small proxy attached to both networks lets your browser in. Binding to 127.0.0.1 is the tempting answer, but it only limits who comes IN: jobs can still connect OUT. Prepare for Shutdown does not survive a restart. Leaving out master.key does not stop schedules from starting jobs, and the rehearsal would no longer prove that a restore works.|||Mạng Docker kiểu internal không có đường ra, nên SSH, webhook (tín hiệu tự gửi qua HTTP) và registry (kho ảnh) đều không tới được; một proxy nhỏ đứng ở cả hai mạng cho trình duyệt của bạn đi vào. \"Mở cổng ở 127.0.0.1\" dễ chọn nhất, nhưng nó chỉ giới hạn ai đi VÀO: job vẫn nối RA ngoài được. Prepare for Shutdown không còn sau khi khởi động lại. Bỏ master.key không ngăn lịch hẹn khởi động job, mà lần tập cũng hết chứng minh được là phục hồi được."
          },
          {
            "question": "The team moved from one always-on GitLab Runner to Docker Autoscaler with max_use_count = 1 (each machine serves one job). .gitlab-ci.yml did not change and still declares cache:, yet every test job downloads all packages again. No other cache setting was added to config.toml. What fixes the cause?|||Đội chuyển từ một GitLab Runner luôn bật sang Docker Autoscaler (tự tạo máy theo tải) với max_use_count = 1 (mỗi máy chỉ chạy một job). .gitlab-ci.yml không đổi, vẫn khai cache:, nhưng job test nào cũng tải lại toàn bộ gói. config.toml không thêm thiết lập cache nào. Sửa cách nào đúng gốc?",
            "options": [
              "Use the commit SHA as cache:key so that each job gets a fresh cache|||Đặt cache:key là SHA của commit để job nào cũng có cache mới",
              "Give the cached folders a longer expire_in under artifacts|||Cho các thư mục cache một expire_in dài hơn dưới artifacts",
              "Make concurrent equal to max_instances times capacity_per_instance|||Đặt concurrent bằng max_instances nhân capacity_per_instance",
              "Configure a distributed cache in [runners.cache], for example S3|||Cấu hình cache phân tán ở [runners.cache], ví dụ trên S3"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "Without extra configuration the runner keeps the cache on the machine that ran the job. With single-use machines that machine is deleted, and the cache goes with it. A distributed cache lives in object storage outside the machine. Keep untrusted jobs and deploy jobs from sharing it, because a poisoned cache travels. A per-commit key is tempting but makes things worse: a new commit would never find an older cache under its key.|||Chưa cấu hình gì thêm thì runner cất cache ngay trên máy vừa chạy job. Máy dùng một lần bị xoá là cache mất theo. Cache phân tán nằm ở kho đối tượng bên ngoài máy. Đừng để job không tin được dùng chung kho đó với job deploy, vì cache bị đầu độc sẽ đi theo sang máy khác. \"Key theo commit\" nghe gọn nhưng làm tệ hơn: commit mới không bao giờ tìm thấy cache cũ dưới key của nó."
          },
          {
            "question": "Your weekly report asks the GitLab API for the jobs of each pipeline and shows that test is almost never red. Teammates say they press Retry on test several times a week. The script passes no extra parameter. What do you change first?|||Báo cáo tuần của bạn hỏi API GitLab danh sách job của từng pipeline và cho thấy test gần như không bao giờ đỏ. Cả nhóm lại nói tuần nào cũng bấm Retry (chạy lại) job test vài lần. Script không truyền tham số nào thêm. Bạn sửa gì trước?",
            "options": [
              "Report the average duration of test instead of its failure count|||Báo thời lượng trung bình của test thay cho số lần hỏng",
              "Add include_retried=true and count every run of each commit|||Thêm include_retried=true và đếm mọi lượt của từng commit",
              "Add retry: 2 to test so the pipeline matches what the report shows|||Thêm retry: 2 cho test để pipeline khớp với báo cáo",
              "Count only jobs whose failure_reason is runner_system_failure|||Chỉ đếm job có failure_reason là runner_system_failure"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "include_retried is false by default, so runs that were retried disappear and only the later result is counted. With every run kept, a job that is both red and green on the same commit shows up as a candidate for a flaky test (same code, different result) or an infrastructure problem; you then read the log. retry: 2 is tempting because the board looks calmer, but it hides exactly what the team is complaining about.|||include_retried mặc định là false, nên các lượt đã chạy lại biến mất, chỉ còn kết quả sau được đếm. Giữ đủ mọi lượt thì job vừa đỏ vừa xanh trên cùng một commit sẽ lộ ra: ứng viên test chập chờn (cùng mã, khác kết quả) hoặc lỗi hạ tầng, rồi bạn đọc log. retry: 2 hấp dẫn vì bảng trông yên hơn, nhưng nó giấu đúng thứ cả nhóm đang kêu."
          },
          {
            "question": "On 18/08/2026 at cuongthai.com the build, the push and the container swap were all green, but the backend image came from the wrong Dockerfile and the API returned 502 for about seven minutes. For the DORA metrics (measures of software delivery), how should a deploy log record this?|||Ngày 18/08/2026 ở cuongthai.com, build, đẩy ảnh và tráo container đều xanh, nhưng ảnh backend dựng bằng nhầm Dockerfile và API trả 502 khoảng bảy phút. Với chỉ số DORA (thước đo việc giao phần mềm), sổ deploy nên ghi lần này thế nào?",
            "options": [
              "Leave it out, because no step of the pipeline or the script was red|||Không ghi, vì không bước nào của pipeline hay script bị đỏ",
              "Count it as one red build in the failure rate of the pipeline|||Tính là một build đỏ trong tỉ lệ hỏng của pipeline",
              "A failed deployment: change fail rate, plus its recovery time|||Một lần deploy hỏng: tỉ lệ gây hỏng, kèm thời gian phục hồi",
              "Only as deployment frequency, since the container swap succeeded|||Chỉ tính vào tần suất deploy, vì tráo container đã thành công"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "DORA looks at production deployments, not at builds. A deployment that needs immediate intervention counts toward change fail rate, and the time needed to recover counts toward failed deployment recovery time. It still counts as a deployment too, but not only as that. \"Everything was green\" is the tempting reasoning: a board that only counts red builds sees nothing here.|||DORA nhìn vào deploy lên production (môi trường người dùng thật), không nhìn build. Lần deploy phải can thiệp ngay được tính vào change fail rate (tỉ lệ thay đổi gây hỏng), và thời gian khắc phục vào failed deployment recovery time (thời gian phục hồi khi deploy hỏng). Nó vẫn là một lần deploy, nhưng không chỉ là thế. \"Mọi thứ đều xanh\" là lý lẽ dễ tin: bảng chỉ đếm build đỏ sẽ không thấy gì ở đây."
          },
          {
            "question": "A job tagged jgc-lab has been pending for 25 minutes. Only one GitLab runner has that tag, and the Runners page shows it with a green \"online\" status. A teammate says the runner is therefore fine. What is correct?|||Một job gắn tag jgc-lab đã pending (đang chờ) 25 phút. Chỉ một GitLab runner có tag đó, và trang Runners hiện nó trạng thái xanh \"online\". Một bạn nói vậy là runner ổn. Điều nào đúng?",
            "options": [
              "Green proves the process is alive, so the fault is in the CI file|||Xanh chứng minh tiến trình còn sống, nên lỗi nằm ở tệp CI",
              "The runner must be stale, so delete it and register a new one|||Runner chắc đã stale (bỏ hoang), xoá đi rồi đăng ký cái mới",
              "Raise concurrent, because a pending job always means no free slot|||Tăng concurrent, vì job pending luôn là do hết chỗ chạy",
              "Green allows hours of silence: check last contact and the process|||Xanh vẫn có thể đã im lâu: xem lần liên lạc cuối và tiến trình"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "According to the GitLab documentation, a runner is shown as online if it made contact within the last 2 hours, so one that died 30 minutes ago is still green. Look at the last contact time, check the process on the machine, and copy its log before restarting anything. Stale means silent for more than 7 days, which a green runner is not. \"The CI file is wrong\" is tempting, but green has not proved the runner is alive.|||Theo tài liệu GitLab, runner hiện online nếu đã liên lạc trong 2 giờ gần nhất, nên một runner chết 30 phút trước vẫn xanh. Hãy xem mốc liên lạc cuối, kiểm tiến trình trên chính máy đó, và chép log trước khi khởi động lại bất cứ gì. Stale là im hơn 7 ngày, runner đang xanh không thuộc loại đó. \"Lỗi ở tệp CI\" nghe hợp lý, nhưng chấm xanh chưa hề chứng minh runner còn sống."
          },
          {
            "question": "The publish-npm job has rules that run it only on protected tags, and only Maintainers may create those tags. The project has no package protection rule. Can a Developer still publish a package to the GitLab package registry?|||Job publish-npm có rules chỉ cho chạy ở tag được bảo vệ, và chỉ Maintainer (người quản dự án) được tạo các tag đó. Project không có package protection rule (luật bảo vệ gói). Một Developer có còn đẩy được gói lên package registry (kho gói) của GitLab không?",
            "options": [
              "Yes: their own job on a branch can publish with CI_JOB_TOKEN|||Có: job tự thêm trên nhánh riêng đẩy được bằng CI_JOB_TOKEN",
              "No: CI_JOB_TOKEN is only given to jobs on protected refs|||Không: CI_JOB_TOKEN chỉ cấp cho job trên ref được bảo vệ",
              "No: the rules of publish-npm apply to any job that publishes|||Không: rules của publish-npm áp cho mọi job có đẩy gói",
              "Only if they first obtain a personal token from a Maintainer|||Chỉ khi họ xin được token cá nhân của một Maintainer"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "Every job has CI_JOB_TOKEN, with the rights of the person who triggered the pipeline, and a Developer may edit .gitlab-ci.yml on their branch. rules only decide when THAT job runs. The main barrier is a package protection rule with Maintainer as the minimum level to push, together with protected release tags. It still checks the role, not \"pipeline or laptop\", so keep few Maintainers. \"Only protected refs get the token\" mixes it up with Protected variables.|||Job nào cũng có CI_JOB_TOKEN (thẻ tạm của job), mang quyền của người kích hoạt pipeline, và Developer sửa được .gitlab-ci.yml trên nhánh của mình. rules chỉ quyết định khi nào CHÍNH job đó chạy. Chốt chặn chính là package protection rule với mức đẩy tối thiểu là Maintainer, đi cùng tag phát hành được bảo vệ. Luật này vẫn xét vai trò, không xét \"pipeline hay laptop\", nên giữ ít Maintainer. \"Chỉ ref được bảo vệ mới có token\" là nhầm nó với biến Protected."
          },
          {
            "question": "A cleanup policy marks a version when it is older than 30 days AND nobody downloaded it for 60 days; the 2 newest are always kept. Version 1.1.0 is 150 days old, was last downloaded 95 days ago, is not among the newest, and runs in production right now. What happens to it?|||Một cleanup policy (luật dọn) đánh dấu bản cũ hơn 30 ngày VÀ 60 ngày không ai tải; 2 bản mới nhất luôn được giữ. Bản 1.1.0 đã 150 ngày tuổi, lần tải cuối cách đây 95 ngày, không thuộc nhóm mới nhất, và đang chạy trên production. Chuyện gì xảy ra với nó?",
            "options": [
              "It is kept, because running in production counts as a download|||Được giữ, vì đang chạy trên production được tính là có tải",
              "It is marked: exclude versions in use and preview before enabling|||Bị đánh dấu: phải chừa bản đang dùng và xem trước rồi mới bật",
              "It is kept, because the repository knows which version is deployed|||Được giữ, vì kho biết bản nào đang được triển khai",
              "It is marked, which is harmless as production never needs it again|||Bị đánh dấu, nhưng vô hại vì production không cần nó nữa"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "Production pulls a version once at deploy time and can then run for months without downloading it again, and the repository does not know what is running. All the conditions are true, so 1.1.0 is marked. Protect running and rollback versions with something the policy excludes, and preview first. \"Harmless\" is tempting while the app is still up, until you have to rebuild the machine or roll back. On Nexus, disk space also returns only after the compact blob store task.|||Production kéo một bản đúng một lần lúc deploy rồi có thể chạy hàng tháng mà không tải lại, còn kho không biết cái gì đang chạy. Mọi điều kiện đều đúng, nên 1.1.0 bị đánh dấu. Hãy bảo vệ bản đang chạy và bản để quay lui bằng thứ mà luật chừa ra, và xem trước. \"Vô hại\" nghe được khi app vẫn chạy, cho tới lúc phải dựng lại máy hoặc quay lui. Trên Nexus, đĩa còn chỉ được trả sau tác vụ nén kho (Compact blob store)."
          }
        ]
      },
    },
  ],
};
