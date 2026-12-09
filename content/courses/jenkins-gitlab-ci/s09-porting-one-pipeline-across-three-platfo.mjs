/**
 * jenkins-gitlab-ci — Chapter 9 — Porting one pipeline across three platforms / Chương 9 — Port một pipeline qua ba nền
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-jenkins-gitlab-ci/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-08T21:39. GIỮ slug + title chương (seeder neo bằng chúng).
 */
import { SL } from './_slides.mjs';
export default {
  title: "Chapter 9 — Porting one pipeline across three platforms|||Chương 9 — Port một pipeline qua ba nền",
  description: "Cùng một pipeline LabFlow trên GitHub Actions, Jenkins và GitLab CI.",
  lessons: [
    {
      title: "9.1 — The reference pipeline on GitHub Actions: test, build, scan, deploy with approval|||9.1 — Pipeline gốc trên GitHub Actions: test, build, quét, deploy có duyệt",
      slug: "jgc-9-1-ban-goc",
      type: "LESSON",
      isFreePreview: true,
      description: "Đọc pipeline phát hành LabFlow trên GitHub Actions, kiểm kê mọi khái niệm phải port (kể cả cài đặt và hành vi ngầm) và chốt chín tiêu chí \"port xong\" có bằng chứng.",
      content: `${SL('jgc-09-1')}
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.1 · The reference pipeline</span>
<h2>To port correctly you must write down what the original does, including the things no line of it says</h2>
<p class="lead">Chapter 9 moves the same LabFlow pipeline to Jenkins and to GitLab CI. This lesson ports nothing yet: it reads the GitHub Actions original, lists everything that has to move, and fixes what "ported" means with nine tests that each need evidence.</p>
<p><strong>Before you start:</strong> the <code>jgc-lab</code> folder and the <code>labflow</code> repository from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a>, <code>npm install js-yaml@4</code> done inside <code>jgc-lab</code>, Node 22 or newer, bash, curl, <code>actionlint</code> (checks workflow files), <code>shellcheck</code> (checks shell scripts) and <code>gitleaks</code> (finds secrets in files). Port <code>20400</code> must be free. On Windows, work inside WSL.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-15-1-ci-cho-pr">GitHub Actions 15.1 — CI for pull requests</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-15-2-build-anh">15.2 — Build the image once</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-15-3-deploy-an-toan">15.3 — Safe deploys</a> and <a href="/courses/github-actions/learn?lessonSlug=ga-9-4-moi-truong">9.4 — Environments</a>: CI blocks the merge, one image tagged by commit SHA, a deploy behind an approval gate, a lock against overlap, a smoke test and a rollback. We do not teach those again; we treat them as a list of goods to be moved.</p></div>

<h3>Moving house needs a packing list</h3>
<p><strong>Analogy:</strong> moving house. Everybody remembers the furniture. What gets lost is what you cannot see from the middle of the room: the spare key left with a neighbour, the automatic electricity payment. A pipeline is the same. The <code>run:</code> commands are easy to see. The approver, the token permissions and the deploy queue live somewhere else.</p>
<p><strong>An imagined internship scene:</strong> the client says "we only allow Jenkins, move the pipeline before the end of the month". If you open the YAML and translate it line by line into Groovy, the new version can be green and still have lost an approval gate. Nobody notices until an unreviewed commit goes straight to production.</p>
<p>To <strong>port</strong> means to change platform while <em>keeping the behaviour</em>. To check that it was kept, you first have to write the behaviour down. The version running today is the <strong>reference pipeline</strong>.</p>

<h3>The reference pipeline: four jobs, one path</h3>
<p>Chapter 15 of the GitHub Actions course built this pipeline on a different sample app. Here we rebuild the same shape for LabFlow, small enough to port in one sitting: test, build an image, scan, deploy with approval.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">test</span><span class="lz-t">Node 22 and 24</span><span class="lz-d">Runs on every pull request into main and every push to main.</span></div><div class="lz-step"><span class="lz-k">build</span><span class="lz-t">One image, SHA tag</span><span class="lz-d">Only on push. Pushed to GHCR, GitHub's image registry.</span></div><div class="lz-step"><span class="lz-k">scan</span><span class="lz-t">Find secrets in the image</span><span class="lz-d">Copy /app out of the image and scan it. A finding turns it red.</span></div><div class="lz-step"><span class="lz-k">gate</span><span class="lz-t">Human approval</span><span class="lz-d">A rule of the production environment, configured outside the file.</span></div><div class="lz-step"><span class="lz-k">deploy</span><span class="lz-t">SSH, smoke test, rollback</span><span class="lz-d">Only one deploy at a time.</span></div></div>
<p>Create <code>jgc-lab/b91</code> and copy <code>ci/test.sh</code> and <code>ci/smoke.sh</code> from <code>../labflow/ci/</code> into <code>b91/ci/</code>. Save this as <code>b91/release.yml</code>:</p>
<pre><code class="language-yaml">name: release
on:
  pull_request:
    branches: [main]
  push:
    branches: [main]

permissions:
  contents: read

concurrency:
  group: release-&#36;{{ github.event.pull_request.number || github.run_id }}
  cancel-in-progress: true

jobs:
  test:
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    strategy:
      matrix:
        node: [22, 24]
    container: node:&#36;{{ matrix.node }}-bookworm
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - run: ./ci/test.sh
      - run: ./ci/smoke.sh

  build:
    needs: test
    if: github.event_name == 'push'
    runs-on: ubuntu-24.04
    timeout-minutes: 15
    permissions:
      contents: read
      packages: write
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - name: Dung va day anh
        env:
          TOKEN: &#36;{{ secrets.GITHUB_TOKEN }}
        run: |
          echo "$TOKEN" | docker login ghcr.io -u "$GITHUB_ACTOR" --password-stdin
          image="ghcr.io/&#36;{GITHUB_REPOSITORY,,}:$GITHUB_SHA"
          docker build -t "$image" .
          docker push "$image"

  scan:
    needs: build
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    permissions:
      contents: read
      packages: read
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - name: Quet bi mat trong anh
        env:
          TOKEN: &#36;{{ secrets.GITHUB_TOKEN }}
        run: |
          echo "$TOKEN" | docker login ghcr.io -u "$GITHUB_ACTOR" --password-stdin
          image="ghcr.io/&#36;{GITHUB_REPOSITORY,,}:$GITHUB_SHA"
          ./ci/scan.sh "$image"
          echo "Cho duyet deploy: $image" &gt;&gt; "$GITHUB_STEP_SUMMARY"

  deploy:
    needs: scan
    runs-on: ubuntu-24.04
    timeout-minutes: 15
    environment:
      name: production
      url: &#36;{{ vars.APP_URL }}
    concurrency:
      group: production
      cancel-in-progress: false
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - name: Deploy, kiem khoi, quay lui
        env:
          SSH_KEY: &#36;{{ secrets.DEPLOY_SSH_KEY }}
          KNOWN_HOSTS: &#36;{{ secrets.DEPLOY_KNOWN_HOSTS }}
          DEPLOY_HOST: &#36;{{ vars.DEPLOY_HOST }}
          APP_URL: &#36;{{ vars.APP_URL }}
        run: |
          umask 077
          printf '%s&#92;n' "$SSH_KEY" &gt; "$RUNNER_TEMP/khoa"
          printf '%s&#92;n' "$KNOWN_HOSTS" &gt; "$RUNNER_TEMP/known_hosts"
          export SSH_KEY_FILE="$RUNNER_TEMP/khoa" KNOWN_HOSTS_FILE="$RUNNER_TEMP/known_hosts"
          ./ci/deploy.sh "$GITHUB_SHA"</code></pre>
<p>Read the file for five points, because these are what you will have to rethink:</p>
<ul>
<li><code>strategy.matrix</code> turns the <code>test</code> job into two copies, one per Node version.</li>
<li><code>container:</code> runs the steps inside a <code>node:…-bookworm</code> image, so no action is needed to install Node.</li>
<li>No files travel between jobs. What goes from <code>build</code> to <code>scan</code> and <code>deploy</code> is <strong>the image in the registry</strong>, named by SHA.</li>
<li><code>environment:</code> is where the approver and the production secrets are attached.</li>
<li>There are two <code>concurrency</code> groups: the top one cancels an older run <em>of the same pull request</em>; the one on <code>deploy</code> makes deploys wait for each other.</li>
</ul>
<p>The only external action is <code>actions/checkout</code>, pinned by SHA (the value the GitHub Actions course used for v7.0.1). Login, build and push are plain <code>docker</code> commands, because plain commands run on any platform.</p>

<h3>Two scripts that travel unchanged</h3>
<p>The rule that makes porting easy: <strong>logic lives in <code>ci/*.sh</code>; the platform file only orchestrates</strong>. It is like a recipe on paper: change kitchens, the recipe still works. The first script scans the image. Save it as <code>b91/ci/scan.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Usage: ci/scan.sh &lt;folder | image-name&gt;. Exit: 0 clean, 3 secret found, other = could not scan.
set -euo pipefail
dich="&#36;{1:?thieu dich quet}"
if [ -d "$dich" ]; then
  thu_muc="$(cd "$dich" &amp;&amp; pwd)"
else
  thu_muc="$(mktemp -d)"
  trap 'rm -rf "$thu_muc"' EXIT
  chmod 755 "$thu_muc"
  cid="$(docker create "$dich")"
  docker cp "$cid:/app/." "$thu_muc"
  docker rm "$cid" &gt;/dev/null
fi
co=(--redact --no-banner --no-color --exit-code 3)
if command -v gitleaks &gt;/dev/null; then
  gitleaks dir "$thu_muc" "&#36;{co[@]}"
else
  docker run --rm -v "$thu_muc:/quet:ro" ghcr.io/gitleaks/gitleaks:v8.30.1 dir /quet "&#36;{co[@]}"
fi</code></pre>
<p>The exit code (the number a command returns when it ends) is the script's contract: 0 means clean, 3 means a secret was found, anything else means the scan could not run. All three platforms treat non-zero as failure, so the gate stays shut even when the scanner itself breaks. The script checks only <code>/app</code> and only looks for secrets; library and base-image vulnerability scanning belongs to the <a href="/courses/devsecops">DevSecOps</a> course.</p>
<p>The second script deploys. The server side follows the protocol of <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-3-deploy-vps">lesson 8.3</a>: the CI's SSH key may only call <code>deploy &lt;sha&gt;</code>, and the server answers with a <code>previous=&lt;sha&gt;</code> line. Save it as <code>b91/ci/deploy.sh</code>, then run <code>chmod +x ci/*.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Usage: ci/deploy.sh &lt;40-character sha&gt;
# Needs: DEPLOY_HOST APP_URL SSH_KEY_FILE KNOWN_HOSTS_FILE
set -euo pipefail
sha="&#36;{1:-}"
dung_sha() { [[ "$1" =~ ^[0-9a-f]{40}$ ]]; }
dung_sha "$sha" || { echo "SHA khong hop le" &gt;&amp;2; exit 2; }
: "&#36;{DEPLOY_HOST:?}" "&#36;{APP_URL:?}" "&#36;{SSH_KEY_FILE:?}" "&#36;{KNOWN_HOSTS_FILE:?}"
day="$(dirname "$0")"

vps() {
  ssh -i "$SSH_KEY_FILE" -o BatchMode=yes -o StrictHostKeyChecking=yes &#92;
    -o UserKnownHostsFile="$KNOWN_HOSTS_FILE" "deploy@$DEPLOY_HOST" "$1"
}
kiem() {
  curl -fsS --retry 5 --retry-delay 1 --retry-all-errors -o /dev/null "$APP_URL/health" &amp;&amp;
    "$day/smoke.sh" "$APP_URL"
}

ma=0
tra_loi="$(vps "deploy $sha")" || ma=$?
echo "$tra_loi"
truoc="$(echo "$tra_loi" | sed -n 's/^previous=//p')"

if [ "$ma" -eq 0 ] &amp;&amp; kiem; then
  echo "DEPLOY OK"
  exit 0
fi

if dung_sha "$truoc"; then
  echo "HONG: quay lui ve &#36;{truoc:0:7}"
  { vps "deploy $truoc" &amp;&amp; kiem; } || echo "QUAY LUI CUNG HONG: goi nguoi truc"
else
  echo "HONG: khong co ban truoc de quay lui"
fi
exit 1</code></pre>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Is the input exactly 40 hex characters?</div><div class="lz-nsub">If not, exit 2 without touching the server.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Send "deploy sha", note the previous version</div><div class="lz-nsub">The server knows what is running, not the CI platform.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Command succeeded and smoke test passed?</div><div class="lz-nsub">Then exit 0.</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Otherwise go back to the previous version</div><div class="lz-nsub">Still exit 1 afterwards: the new version was not released.</div></div></div></div>
<p>Because the server answers "what was there before", the rollback does not depend on GitHub's deployment history. Change CI platform and the script stays as it is.</p>
<p>Note the <code>{ …; } || echo</code> line in the rollback. The script uses <code>set -e</code> (exit as soon as a command fails). If the rollback <code>vps</code> call stood on its own line and SSH dropped, the script would exit before it could alert the on-call person. With both commands grouped in front of <code>||</code>, a failure of either one still prints "QUAY LUI CUNG HONG" (the rollback failed too: call the on-call person).</p>

<h3>Run 1: check the original before porting it</h3>
<p>A wrong original gives a wrong port. This program reads the YAML, runs <code>actionlint</code> and <code>shellcheck</code>, then mistypes a job name on purpose to see whether the tool catches it. Save as <code>b91/01-soat.mjs</code>:</p>
<pre><code class="language-javascript">// Check the original BEFORE porting: a wrong original gives a wrong port.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

process.chdir(fileURLToPath(new URL('.', import.meta.url)));
const chay = (lenh, ts) =&gt; {
  const r = spawnSync(lenh, ts, { encoding: 'utf8' });
  return { ma: r.status, chu: (r.stdout + r.stderr).trim() };
};

const goc = fs.readFileSync('release.yml', 'utf8');
console.log('js-yaml  jobs:', Object.keys(yaml.load(goc).jobs).join(', '));
console.log('actionlint release.yml -&gt; mã', chay('actionlint', ['-no-color', 'release.yml']).ma);
console.log('shellcheck ci/*.sh     -&gt; mã', chay('shellcheck', ['ci/test.sh', 'ci/smoke.sh', 'ci/scan.sh', 'ci/deploy.sh']).ma);

// Mistype a job name in needs on purpose
fs.writeFileSync('hong.yml', goc.replace('needs: scan', 'needs: scna'));
const r = chay('actionlint', ['-no-color', '-oneline', 'hong.yml']);
console.log('actionlint hong.yml    -&gt; mã', r.ma);
console.log(r.chu);
fs.rmSync('hong.yml');</code></pre>
<p><code>node 01-soat.mjs</code> (really run on the authoring machine: Node 26.8.1, actionlint 1.7.12, shellcheck 0.11.0; the program prints Vietnamese labels):</p>
<div class="out">js-yaml  jobs: test, build, scan, deploy
actionlint release.yml -&gt; mã 0
shellcheck ci/*.sh     -&gt; mã 0
actionlint hong.yml    -&gt; mã 1
hong.yml:65:3: job "deploy" needs job "scna" which does not exist in this workflow [job-needs]</div>
<p>Exit 0 means the tools found no error. It does <strong>not</strong> mean the pipeline does the right thing: actionlint cannot know whether you have an approver.</p>

<h3>Run 2: take inventory of every concept to port</h3>
<p>Do not take inventory from memory. Let a program read the file. Save as <code>b91/02-kiem-ke.mjs</code>:</p>
<pre><code class="language-javascript">// Extract the concepts to port from release.yml itself.
import fs from 'node:fs';
import yaml from 'js-yaml';

const chu = fs.readFileSync(new URL('release.yml', import.meta.url), 'utf8');
const wf = yaml.load(chu);
let n = 0;
const ghi = (nhom, noiDung) =&gt;
  console.log(&#96;&#36;{String(++n).padStart(2)}. &#36;{nhom.padEnd(11)}&#36;{noiDung}&#96;);

for (const [sk, loc] of Object.entries(wf.on)) ghi('kích hoạt', &#96;&#36;{sk} -&gt; &#36;{loc.branches.join(', ')}&#96;);
ghi('quyền', &#96;mặc định &#36;{JSON.stringify(wf.permissions)}&#96;);
ghi('huỷ cũ', &#96;cancel-in-progress=&#36;{wf.concurrency['cancel-in-progress']} (mức workflow)&#96;);

for (const [ten, j] of Object.entries(wf.jobs)) {
  if (j.needs) ghi('thứ tự', &#96;&#36;{ten} chờ &#36;{j.needs}&#96;);
  if (j.if) ghi('điều kiện', &#96;&#36;{ten}: &#36;{j.if}&#96;);
  if (j.strategy) ghi('ma trận', &#96;&#36;{ten}: node &#36;{j.strategy.matrix.node.join(', ')}&#96;);
  if (j.container) ghi('môi trường', &#96;&#36;{ten} chạy trong ảnh &#36;{j.container}&#96;);
  if (j.permissions) ghi('quyền', &#96;&#36;{ten}: &#36;{JSON.stringify(j.permissions)}&#96;);
  if (j.environment) ghi('duyệt', &#96;&#36;{ten} vào environment "&#36;{j.environment.name}"&#96;);
  if (j.concurrency) ghi('khoá', &#96;&#36;{ten}: nhóm &#36;{j.concurrency.group}, không huỷ cái đang chạy&#96;);
}
const t = Object.entries(wf.jobs).map(([ten, j]) =&gt; &#96;&#36;{ten} &#36;{j['timeout-minutes']}'&#96;);
ghi('thời hạn', t.join(', '));

const gom = (mau) =&gt; [...new Set([...chu.matchAll(mau)].map((m) =&gt; m[1]))].join(', ');
ghi('máy chạy', gom(/runs-on: (&#92;S+)/g));
ghi('action', gom(/uses: ([^@&#92;s]+)@/g));
ghi('bí mật', gom(/secrets&#92;.(&#92;w+)/g));
ghi('biến', gom(/vars&#92;.(&#92;w+)/g));
ghi('biến sẵn', gom(/&#92;$&#92;{?(GITHUB_&#92;w+|RUNNER_&#92;w+)/g));
ghi('ngữ cảnh', gom(/&#92;$&#92;{&#92;{ (github&#92;.[&#92;w.]+)/g));

console.log('&#92;nKHÔNG nằm trong tệp, phải hỏi và ghi tay:');
for (const x of [
  'ai được duyệt environment production',
  'nhánh nào được deploy vào production',
  'bí mật nào gắn ở environment, bí mật nào gắn ở repo',
  'check nào bắt buộc trước khi merge vào main',
  'khoá SSH của CI được làm gì trên VPS',
]) console.log(' -', x);</code></pre>
<div class="out"> 1. kích hoạt  pull_request -&gt; main
 2. kích hoạt  push -&gt; main
 3. quyền      mặc định {"contents":"read"}
 4. huỷ cũ     cancel-in-progress=true (mức workflow)
 5. ma trận    test: node 22, 24
 6. môi trường test chạy trong ảnh node:&#36;{{ matrix.node }}-bookworm
 7. thứ tự     build chờ test
 8. điều kiện  build: github.event_name == 'push'
 9. quyền      build: {"contents":"read","packages":"write"}
10. thứ tự     scan chờ build
11. quyền      scan: {"contents":"read","packages":"read"}
12. thứ tự     deploy chờ scan
13. duyệt      deploy vào environment "production"
14. khoá       deploy: nhóm production, không huỷ cái đang chạy
15. thời hạn   test 10', build 15', scan 10', deploy 15'
16. máy chạy   ubuntu-24.04
17. action     actions/checkout
18. bí mật     GITHUB_TOKEN, DEPLOY_SSH_KEY, DEPLOY_KNOWN_HOSTS
19. biến       APP_URL, DEPLOY_HOST
20. biến sẵn   GITHUB_ACTOR, GITHUB_REPOSITORY, GITHUB_SHA, GITHUB_STEP_SUMMARY, RUNNER_TEMP
21. ngữ cảnh   github.event.pull_request.number

KHÔNG nằm trong tệp, phải hỏi và ghi tay:
 - ai được duyệt environment production
 - nhánh nào được deploy vào production
 - bí mật nào gắn ở environment, bí mật nào gắn ở repo
 - check nào bắt buộc trước khi merge vào main
 - khoá SSH của CI được làm gì trên VPS</div>
<p>The first twenty-one lines were extracted from the file: triggers, permissions, cancellation, matrix, job image, order, condition, approval, lock, timeouts, runner, actions, secrets, variables, built-in variables and context. The five bullets at the end (heading: "not in the file, ask and write by hand") are: who may approve, which branches may deploy, which secrets belong to the environment or the repository, which checks are required before merging, and what the CI's SSH key may do on the server. Put both parts in the merge request description as your work list. Each line needs an answer per platform:</p>
<table><thead><tr><th>Group</th><th>Question to answer on the new platform</th><th>Taught in</th></tr></thead><tbody>
<tr><td>Triggers, conditions</td><td>Which events create a run? How do pull requests avoid pushing images?</td><td><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-2-sang-jenkins">9.2</a>, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-3-sang-gitlab">9.3</a></td></tr>
<tr><td>Order, matrix</td><td>What waits for what? If one matrix leg fails, what happens to the other?</td><td>9.2, 9.3</td></tr>
<tr><td>Machines and job images</td><td>Who provides the machine, is it clean, where does <code>docker</code> come from?</td><td><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-1-docker-agent">3.1</a>, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-1-registry">8.1</a></td></tr>
<tr><td>Permissions, secrets, variables</td><td>What replaces <code>GITHUB_TOKEN</code>? Where does the SSH key live and which job can read it?</td><td><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-2-credentials">4.2</a>, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-4-bien">7.4</a></td></tr>
<tr><td>Approval, locking</td><td>Who can press the button? Can two deploys overlap?</td><td><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-2-environments">8.2</a>, 9.2</td></tr>
<tr><td>Built-in variables</td><td>What are <code>GITHUB_SHA</code>, <code>RUNNER_TEMP</code>… called there?</td><td><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-1-neu-da-hoc-gha">1.1</a>, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-1-neu-da-hoc-gha">6.1</a></td></tr>
</tbody></table>

<h3>Three layers to port, and the third one is dropped most easily</h3>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Layer 1 · in the file</span><span class="lz-v">Jobs, commands, order, matrix. You see it by reading.</span></div><div class="lz-layer"><span class="lz-k">Layer 2 · in settings</span><span class="lz-v">Approvers, branch rules, secrets, required checks, what the key may do on the server.</span></div><div class="lz-layer"><span class="lz-k">Layer 3 · implicit</span><span class="lz-v">What GitHub does when you write nothing.</span></div></div>
<p>The table is layer 3 of this very <code>release.yml</code>, according to the GitHub Actions documentation read on 2026-12-09:</p>
<table><thead><tr><th>You write nothing, GitHub still does it</th><th>If the new platform does not</th></tr></thead><tbody>
<tr><td>Each job on a GitHub-hosted runner gets a new machine.</td><td>Leftovers (an SSH key written to a file, old images) stay on the machine.</td></tr>
<tr><td>When a job listed in <code>needs</code> fails or is skipped, the job waiting for it is skipped too.</td><td>Deploy runs although the scan is red.</td></tr>
<tr><td>A matrix defaults to <code>fail-fast: true</code>: one failing leg cancels the rest.</td><td>Duration and logs differ from the original.</td></tr>
<tr><td>A job without <code>timeout-minutes</code> is stopped after 360 minutes.</td><td>A hung job may hold a machine for longer.</td></tr>
<tr><td><code>run:</code> on Linux defaults to <code>bash -e</code>; <strong>inside a container job it is <code>sh</code></strong>.</td><td>Bash-only syntax breaks.</td></tr>
<tr><td>Secrets of an environment that needs approval are readable only after approval.</td><td>The production key is within reach of an unapproved job.</td></tr>
<tr><td>A <code>concurrency</code> group keeps only one pending run by default; a newer one replaces the older pending one (queueing several needs <code>queue: max</code>).</td><td>A long queue deploys outdated versions one after another.</td></tr>
<tr><td><code>GITHUB_TOKEN</code> is issued to every job.</td><td>You have to create and rotate a token yourself.</td></tr>
<tr><td>On a <code>pull_request</code> event, <code>actions/checkout</code> by default takes the <em>trial merge commit</em> of the PR with its target branch (<code>refs/pull/N/merge</code>); <code>GITHUB_SHA</code> is the SHA of that commit, not of the branch head.</td><td>Testing only the branch head can be green although merging into <code>main</code> will break.</td></tr>
</tbody></table>
<p><strong>An example for the last row.</strong> You branch off and write new code that calls <code>timPhong()</code>. Meanwhile a teammate merges into <code>main</code> a rename of that function to <code>timPhongTrong()</code>. The two changes touch different places, so Git reports no conflict.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">branch head</span><span class="lz-t">New code + old name</span><span class="lz-d">The old function still exists on the branch; tests are green.</span></div><div class="lz-step"><span class="lz-k">main</span><span class="lz-t">Function renamed</span><span class="lz-d">Your new code is not there yet; tests are green too.</span></div><div class="lz-step"><span class="lz-k">trial merge commit</span><span class="lz-t">New code + renamed function</span><span class="lz-d">Calls a function that no longer exists. If a test covers that path, it is red before the merge.</span></div></div>
<p>When porting, write down which commit the new platform tests, then build exactly this situation in a practice repository to check it; choosing and verifying the merge is done in lessons 9.2 and 9.3. The original has limits too: the merge commit is made against <code>main</code> as it was at the time of the event, and an old green run does not rerun by itself when <code>main</code> moves on. A <code>pull_request</code> workflow does not run while the PR has a merge conflict. For the branch head SHA, use <code>github.event.pull_request.head.sha</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "it says <code>environment: production</code>, so there is approval".</strong> That line only names an environment. Approvers are configured in the repository Settings. According to GitHub's documentation, on the Free, Pro and Team plans required reviewers are available only for public repositories. An environment that was not created beforehand can be created automatically with no rules at all. Avoid it: before porting, open Settings, record the rules that are on, and check that a run really stops and waits.</p></div>

<h3>Run 3: what runs, and when</h3>
<p>This is a <strong>simulation</strong> in Node, not GitHub. It reads the same <code>release.yml</code> and applies only three rules: <code>needs</code>, <code>if</code> on the event name, and the approval gate. It ignores the matrix, <code>concurrency</code>, timeouts, permissions and the environment's branch rules. Save as <code>b91/03-mo-phong.mjs</code>:</p>
<pre><code class="language-javascript">// SIMULATION of exactly three rules: needs, if on the event name, the environment approval gate.
import fs from 'node:fs';
import yaml from 'js-yaml';

const wf = yaml.load(fs.readFileSync(new URL('release.yml', import.meta.url), 'utf8'));
console.log('MÔ PHỎNG (không phải GitHub Actions thật) — quy tắc theo docs.github.com/actions (workflow syntax, environments)');

function chay({ suKien, nhanh, hong = [], duyet = true }) {
  const loc = wf.on[suKien];
  if (!loc || !loc.branches.includes(nhanh)) return 'không tạo run nào';
  const kq = {};
  for (const [ten, j] of Object.entries(wf.jobs)) { // the file already lists jobs in needs order
    const can = [j.needs ?? []].flat();
    if (can.some((c) =&gt; kq[c] !== 'ok')) kq[ten] = 'bỏ qua';
    else if (j.if &amp;&amp; j.if !== &#96;github.event_name == '&#36;{suKien}'&#96;) kq[ten] = 'bỏ qua';
    else if (j.environment &amp;&amp; !duyet) kq[ten] = 'bị từ chối';
    else kq[ten] = hong.includes(ten) ? 'ĐỎ' : 'ok';
  }
  return Object.entries(kq).map(([t, k]) =&gt; &#96;&#36;{t}=&#36;{k}&#96;).join('  ');
}

const kich = [
  ['PR vào main, test xanh', { suKien: 'pull_request', nhanh: 'main' }],
  ['PR vào main, test đỏ', { suKien: 'pull_request', nhanh: 'main', hong: ['test'] }],
  ['push main, có duyệt', { suKien: 'push', nhanh: 'main' }],
  ['push main, người duyệt từ chối', { suKien: 'push', nhanh: 'main', duyet: false }],
  ['push main, quét thấy bí mật', { suKien: 'push', nhanh: 'main', hong: ['scan'] }],
  ['push nhánh feature/x', { suKien: 'push', nhanh: 'feature/x' }],
];
for (const [ten, k] of kich) console.log(&#96;&#36;{ten}&#92;n    &#36;{chay(k)}&#96;);</code></pre>
<div class="out">MÔ PHỎNG (không phải GitHub Actions thật) — quy tắc theo docs.github.com/actions (workflow syntax, environments)
PR vào main, test xanh
    test=ok  build=bỏ qua  scan=bỏ qua  deploy=bỏ qua
PR vào main, test đỏ
    test=ĐỎ  build=bỏ qua  scan=bỏ qua  deploy=bỏ qua
push main, có duyệt
    test=ok  build=ok  scan=ok  deploy=ok
push main, người duyệt từ chối
    test=ok  build=ok  scan=ok  deploy=bị từ chối
push main, quét thấy bí mật
    test=ok  build=ok  scan=ĐỎ  deploy=bỏ qua
push nhánh feature/x
    không tạo run nào</div>
<p>The six cases, in order: PR with green tests, PR with a red test, push to main approved, approval rejected, scan finds a secret, push to a feature branch. In the output, "bỏ qua" means skipped, "ĐỎ" failed, "bị từ chối" rejected, and the last line says no run is created. These are a behaviour snapshot of the original: the Jenkins and GitLab versions must give the same results. Look at the first one: <code>build</code> is skipped because of its <code>if</code>, while <code>scan</code> and <code>deploy</code> are skipped <em>in a chain</em> although they have no <code>if</code>. A line-by-line translation easily loses this.</p>

<h3>Run 4: does the scan gate really block?</h3>
<p>A gate that has never blocked anything is unproven. The program creates two folders playing the role of <code>/app</code>: one clean, one with a fake token assembled at run time. Save as <code>b91/04-quet.mjs</code>:</p>
<pre><code class="language-javascript">// REALLY run ci/scan.sh (gitleaks) on two folders playing the image's /app.
import fs from 'node:fs';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

process.chdir(fileURLToPath(new URL('.', import.meta.url)));
fs.rmSync('tam-quet', { recursive: true, force: true });
for (const d of ['sach', 'ban']) {
  fs.mkdirSync(&#96;tam-quet/&#36;{d}&#96;, { recursive: true });
  fs.writeFileSync(&#96;tam-quet/&#36;{d}/server.mjs&#96;, 'export const PORT = 3000;&#92;n');
}
// FAKE token assembled at run time: no such string exists in the source
const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
const gia = ['gh', 'p_'].join('') + Array.from(crypto.randomBytes(36), (b) =&gt; abc[b % abc.length]).join('');
fs.writeFileSync('tam-quet/ban/cau-hinh.mjs', &#96;export const token = "&#36;{gia}";&#92;n&#96;);

try {
  for (const d of ['sach', 'ban']) {
    const r = spawnSync('bash', ['ci/scan.sh', &#96;tam-quet/&#36;{d}&#96;], { encoding: 'utf8' });
    console.log(&#96;--- ci/scan.sh tam-quet/&#36;{d}&#96;);
    console.log((r.stdout + r.stderr).trim());
    console.log(&#96;mã thoát: &#36;{r.status}&#96;);
  }
} finally {
  fs.rmSync('tam-quet', { recursive: true, force: true });
}</code></pre>
<p>Really run with gitleaks 8.30.1 on the authoring machine; clock times and durations are from a single run:</p>
<div class="out">--- ci/scan.sh tam-quet/sach
3:10AM INF scanned ~26 bytes (26 bytes) in 1.15ms
3:10AM INF no leaks found
mã thoát: 0
--- ci/scan.sh tam-quet/ban
3:10AM INF scanned ~91 bytes (91 bytes) in 3.39ms
3:10AM WRN leaks found: 1
mã thoát: 3</div>
<p>The script's <code>docker create</code> branch was not run here (the authoring machine does not use Docker). What was verified: scanning a folder and exit code 3. Redaction (<code>--redact</code>) was not verified, because without <code>--verbose</code> gitleaks prints no finding details. In a real repository never commit a token, not even a well-formed fake one; generate it at run time as above.</p>

<h3>Run 5: a bad deploy really rolls back</h3>
<p><code>ci/deploy.sh</code> and <code>ci/smoke.sh</code> run for real. Two things are fake: the <code>ssh</code> command (a script placed first on <code>PATH</code>) and the "VPS" (a Node server on port 20400). The version whose SHA is all <code>b</code> has lost the <code>/api/phong</code> route. Save as <code>b91/05-deploy.mjs</code>:</p>
<pre><code class="language-javascript">// REALLY run ci/deploy.sh and ci/smoke.sh. FAKE: the ssh command and the "VPS" (a Node server).
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

process.chdir(fileURLToPath(new URL('.', import.meta.url)));
const tam = path.resolve('tam-deploy');
fs.rmSync(tam, { recursive: true, force: true });
fs.mkdirSync(&#96;&#36;{tam}/bin&#96;, { recursive: true });
const CU = 'a'.repeat(40), HONG = 'b'.repeat(40), TOT = 'c'.repeat(40);
fs.writeFileSync(&#96;&#36;{tam}/current&#96;, CU);

// fake ssh: the last argument is "deploy &lt;sha&gt;", answers like the server script of lesson 8.3
fs.writeFileSync(&#96;&#36;{tam}/bin/ssh&#96;, &#96;#!/bin/sh
for lenh; do :; done
echo "previous=$(cat "&#36;{tam}/current")"
printf '%s' "&#92;&#36;{lenh#deploy }" &gt; "&#36;{tam}/current"
echo "deployed=&#92;&#36;{lenh#deploy }"
&#96;, { mode: 0o755 });

const app = http.createServer((req, res) =&gt; {
  const dangChay = fs.readFileSync(&#96;&#36;{tam}/current&#96;, 'utf8');
  const matRoute = dangChay === HONG &amp;&amp; req.url.startsWith('/api/phong');
  res.writeHead(matRoute ? 404 : 200).end('{}');
});
const hen = setTimeout(() =&gt; process.exit(1), 18000);
await new Promise((ok) =&gt; app.listen(20400, '127.0.0.1', ok));

const chay = (sha) =&gt; new Promise((ok) =&gt; {
  let chu = '';
  const p = spawn('bash', ['ci/deploy.sh', sha], {
    env: { ...process.env, PATH: &#96;&#36;{tam}/bin:&#36;{process.env.PATH}&#96;, DEPLOY_HOST: 'vps.gia',
      APP_URL: 'http://127.0.0.1:20400', SSH_KEY_FILE: 'khong-dung', KNOWN_HOSTS_FILE: 'khong-dung' },
  });
  p.stdout.on('data', (d) =&gt; (chu += d));
  p.stderr.on('data', (d) =&gt; (chu += d));
  p.on('close', (ma) =&gt; ok(&#96;&#36;{chu.trim().replace(/([abc])&#92;1{39}/g, '$1$1$1$1$1$1$1…')}&#92;nmã thoát: &#36;{ma}&#96;));
});

try {
  for (const [ten, sha] of [['bản tốt', TOT], ['bản mất route /api/phong', HONG], ['gọi với chữ "latest"', 'latest']]) {
    console.log(&#96;=== &#36;{ten}&#96;);
    console.log(await chay(sha));
    console.log(&#96;VPS đang chạy: &#36;{fs.readFileSync(&#96;&#36;{tam}/current&#96;, 'utf8').slice(0, 7)}&#96;);
  }
} finally {
  clearTimeout(hen);
  app.close();
  fs.rmSync(tam, { recursive: true, force: true });
}</code></pre>
<p>40-character SHAs are shortened to 7 for readability. The headings are: good version, version missing a route, called with the word "latest"; "VPS đang chạy" means "the VPS is now running":</p>
<div class="out">=== bản tốt
previous=aaaaaaa…
deployed=ccccccc…
200 /health
200 /api/phong
200 /api/trung?phong=A1&amp;tu=8&amp;den=10
SMOKE OK
DEPLOY OK
mã thoát: 0
VPS đang chạy: ccccccc
=== bản mất route /api/phong
previous=ccccccc…
deployed=bbbbbbb…
200 /health
404 /api/phong
200 /api/trung?phong=A1&amp;tu=8&amp;den=10
SMOKE HONG
HONG: quay lui ve ccccccc
previous=bbbbbbb…
deployed=ccccccc…
200 /health
200 /api/phong
200 /api/trung?phong=A1&amp;tu=8&amp;den=10
SMOKE OK
mã thoát: 1
VPS đang chạy: ccccccc
=== gọi với chữ "latest"
SHA khong hop le
mã thoát: 2
VPS đang chạy: ccccccc</div>
<p>The second case is what a port must preserve: production is back on the good version, yet the exit code is 1. If the port prints "rolled back" and leaves the pipeline green, the developer will believe their change is live.</p>
<p><strong>Limit:</strong> this smoke test only checks that three routes return 200. If the old container is still answering, it passes. Comparing versions, as in <a href="/courses/github-actions/learn?lessonSlug=ga-15-3-deploy-an-toan">lesson 15.3</a>, catches that case.</p>

<h3>What "ported" means: nine tests, each with evidence</h3>
<p>"The new pipeline is green" is not done. Green only says the happy path works. Gates show themselves only when you break things on purpose. Write the <strong>acceptance criteria</strong> before porting:</p>
<table><thead><tr><th>ID</th><th>How to provoke it</th><th>What you must see</th></tr></thead><tbody>
<tr><td>T1</td><td>Open a merge request into main.</td><td>Only tests run; no new image in the registry.</td></tr>
<tr><td>T2</td><td>Break one test.</td><td>Merging is blocked (needs a required check, layer 2).</td></tr>
<tr><td>T3</td><td>Merge a good change.</td><td>One image tagged by SHA; it stops and waits for approval.</td></tr>
<tr><td>T4</td><td>Reject the approval.</td><td>Production unchanged.</td></tr>
<tr><td>T5</td><td>On <code>main</code> of a separate practice repository, let the image build step generate a fake token into the image (see below the table).</td><td>Scan is red; no deploy button.</td></tr>
<tr><td>T6</td><td>On the practice VPS, make only the trial version answer 404 on <code>/api/phong</code> (see below the table).</td><td>Production returns to the previous version; pipeline is red.</td></tr>
<tr><td>T7</td><td>Merge twice in quick succession and approve both.</td><td>The two deploys never overlap.</td></tr>
<tr><td>T8</td><td>From another branch, edit the pipeline file to read the production key.</td><td>The key cannot be obtained.</td></tr>
<tr><td>T9</td><td>Search the whole log.</td><td>No key, no token.</td></tr>
</tbody></table>
<p><strong>How to provoke T5.</strong> <code>build</code> runs only on <code>push</code>, and <code>push</code> listens only to <code>main</code>: a practice branch or a PR never builds or scans an image. There are two ways, both in a separate practice repository: work directly on <code>main</code>, or temporarily add the practice branch to <code>on.push.branches</code> (remove it afterwards). Generate the fake token inside the build step, before <code>docker build</code>, into a file under <code>src/</code>, because LabFlow's Dockerfile copies that folder into the image. Do not commit the token.</p>
<p><strong>How to provoke T6.</strong> You cannot delete the route in the code: the <code>test</code> job runs <code>ci/smoke.sh</code>, which calls <code>/api/phong</code>, so a version without the route turns red in <code>test</code> and never reaches <code>deploy</code>. The fault must appear only on the target machine, while the code in the repository still passes <code>test</code>:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Merge a harmless change</span><span class="lz-d">The practice VPS already runs a good version. The pipeline stops for approval.</span></div><div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Configure the target</span><span class="lz-d">Copy this run's SHA. Make the server or proxy answer 404 on /api/phong only while that SHA is running.</span></div><div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Approve</span><span class="lz-d">The smoke test sees 404 and the script redeploys the previous version.</span></div><div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Compare</span><span class="lz-d">/api/phong returns 200 again, the pipeline stays red. Remove the trial configuration.</span></div></div>
<p>The 404 rule must be tied to the trial SHA only. If you block the route for every version, the smoke test still fails after the rollback and you are testing a different situation.</p>
<p>Do T5, T6 and T8 in a practice repository with fake keys. For T8 do not rely on log masking: it hides only the exact string (<a href="/courses/github-actions/learn?lessonSlug=ga-6-1-che-bi-mat">GitHub Actions lesson 6.1</a>). The test passes when the job is <em>never given</em> the key.</p>
<p>Store the criteria as data so a program can grade them. Save <code>b91/tieu-chi.json</code> (the names are in Vietnamese and match T1–T9 above):</p>
<pre><code class="language-json">[
  { "ma": "T1", "ten": "PR xanh: không đẩy ảnh, không deploy", "mong": "chi-test" },
  { "ma": "T2", "ten": "PR có test đỏ: không merge được", "mong": "bi-chan" },
  { "ma": "T3", "ten": "main: một ảnh, tag SHA, dừng chờ duyệt", "mong": "cho-duyet" },
  { "ma": "T4", "ten": "từ chối duyệt: production không đổi", "mong": "khong-doi" },
  { "ma": "T5", "ten": "ảnh có bí mật giả: không tới được nút deploy", "mong": "bi-chan" },
  { "ma": "T6", "ten": "smoke hỏng: về bản trước, pipeline vẫn đỏ", "mong": "lui-va-do" },
  { "ma": "T7", "ten": "hai lần merge sát nhau: deploy không chồng nhau", "mong": "tuan-tu" },
  { "ma": "T8", "ten": "nhánh lạ: không lấy được khoá production", "mong": "khong-lay-duoc" },
  { "ma": "T9", "ten": "tìm trong log: không thấy khoá, token", "mong": "khong-thay" }
]</code></pre>
<p>The file <code>b91/ket-qua.json</code> below is <strong>made-up sample data</strong>, typed by hand to illustrate a half-finished port; it is not the result of a real Jenkins:</p>
<pre><code class="language-json">{
  "T1": { "thay": "chi-test", "bangChung": "link run PR" },
  "T2": { "thay": "bi-chan", "bangChung": "ảnh chụp nút merge bị khoá" },
  "T3": { "thay": "cho-duyet", "bangChung": "link run + tên ảnh trong registry" },
  "T4": { "thay": "khong-doi", "bangChung": "" },
  "T5": { "thay": "bi-chan", "bangChung": "link run đỏ ở bước quét" },
  "T6": { "thay": "do-khong-lui", "bangChung": "log deploy" },
  "T7": { "thay": "tuan-tu", "bangChung": "hai link run kèm giờ bắt đầu" }
}</code></pre>
<p>And the grader <code>b91/06-nghiem-thu.mjs</code>:</p>
<pre><code class="language-javascript">// "Ported" = every criterion matches AND has evidence. Usage: node 06-nghiem-thu.mjs [results-file]
import fs from 'node:fs';

const doc = (t) =&gt; JSON.parse(fs.readFileSync(new URL(t, import.meta.url), 'utf8'));
const tieuChi = doc('tieu-chi.json');
const kq = doc(process.argv[2] ?? 'ket-qua.json');
let dat = 0;
for (const c of tieuChi) {
  const k = kq[c.ma];
  let loi = '';
  if (!k) loi = 'chưa thử';
  else if (k.thay !== c.mong) loi = &#96;thấy "&#36;{k.thay}", cần "&#36;{c.mong}"&#96;;
  else if (!k.bangChung.trim()) loi = 'thiếu bằng chứng';
  if (!loi) dat += 1;
  console.log(&#96;&#36;{c.ma} &#36;{loi ? 'CHƯA' : 'ĐẠT '} &#36;{c.ten}&#36;{loi ? &#96; [&#36;{loi}]&#96; : ''}&#96;);
}
console.log(&#96;&#36;{dat}/&#36;{tieuChi.length} -&gt; &#36;{dat === tieuChi.length ? 'PORT XONG' : 'CHƯA XONG'}&#96;);</code></pre>
<div class="out">T1 ĐẠT  PR xanh: không đẩy ảnh, không deploy
T2 ĐẠT  PR có test đỏ: không merge được
T3 ĐẠT  main: một ảnh, tag SHA, dừng chờ duyệt
T4 CHƯA từ chối duyệt: production không đổi [thiếu bằng chứng]
T5 ĐẠT  ảnh có bí mật giả: không tới được nút deploy
T6 CHƯA smoke hỏng: về bản trước, pipeline vẫn đỏ [thấy "do-khong-lui", cần "lui-va-do"]
T7 ĐẠT  hai lần merge sát nhau: deploy không chồng nhau
T8 CHƯA nhánh lạ: không lấy được khoá production [chưa thử]
T9 CHƯA tìm trong log: không thấy khoá, token [chưa thử]
5/9 -&gt; CHƯA XONG</div>
<p>"ĐẠT" means passed, "CHƯA" not yet, and the last line reads "not finished". T4 saw the right thing but has no evidence, so it does not pass. T6 shows a typical porting failure: the pipeline knows how to turn red but forgot to roll back. In lessons 9.2 and 9.3 keep one results file per platform.</p>

<h3>Port first, improve later</h3>
<p>The original is not perfect. A careful read finds these gaps:</p>
<ul>
<li>The image is pushed <em>before</em> it is scanned. An image with a secret is already in the registry: delete it and rotate that secret.</li>
<li>The image is not started before the push. On 2026-08-18 cuongthai.com built green, pushed green, swapped green, and then the backend restarted in a loop with the API returning 502 for about seven minutes. Lesson <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-1-registry">8.1</a> adds a start-up check.</li>
<li>The smoke test does not compare versions.</li>
<li><code>actions/checkout</code> is pinned by SHA, but the <code>node:…-bookworm</code> image is pinned only to the major version.</li>
</ul>
<p>Record them as separate tasks. <strong>One merge request ports, it does not improve.</strong> If you change platform and behaviour together, you cannot tell which caused a difference. Like moving house: unpack first, repaint the cupboard later.</p>
<p><strong>Running both side by side:</strong> while comparing, only <em>one</em> platform holds the production key. The new one deploys to a practice environment. If both deploy for real you have built a race yourself. cuongthai.com paid for exactly that shape: on 2026-07-03 two automatic deploy workflows raced and the feed returned 500 errors, and on 2026-07-06 they raced again and the backend container died with <code>Exited (137)</code>.</p>

<h3>The attacker's view: your inventory is also a target list</h3>
<p>Each action and secret in the output of run 2 is something an attacker aims at. Two real incidents:</p>
<ul>
<li><strong>tj-actions/changed-files, March 2025</strong> (CVE-2025-30066): code injected into a popular action exposed secrets in CI logs. Lesson: pin actions by SHA.</li>
<li><strong>Codecov, 2021</strong>: the Bash Uploader script was altered to send CI environment variables outside, and customers had to rotate all CI secrets. Lesson: a script downloaded from the internet is part of your supply chain.</li>
</ul>
<p>Porting raises the risk: you go looking for "the replacement for that action" and may grab any Jenkins plugin or an <code>include</code> from an unknown project. Rule: every external thing added by the port has a named reviewer and a pinned version.</p>

<h3>What if…?</h3>
<ul>
<li><strong>The new platform has no equivalent feature?</strong> Write "no equivalent" in the table, state the compensation (a narrow permission group, a lock script on the server) and let the client decide. Never drop it silently.</li>
<li><strong>Nobody knows which rules the original has switched on?</strong> That is the first question to ask, because only an admin can see the settings.</li>
<li><strong>The Jenkins build machine is shared and not clean?</strong> The SSH key file must be removed in a <code>post</code> block. The original needed no such step, so it is easy to forget.</li>
<li><strong>The job runs in a container and <code>scan.sh</code> calls <code>docker run -v</code>?</strong> The mounted path is resolved on the machine running the Docker daemon, not inside the job's container. On Docker agents or Docker-in-Docker, try the scan step early.</li>
</ul>

<h3>Run it on your own GitHub (optional)</h3>
<p>You need a public practice repository. Order matters: push the current <code>main</code> first, create a <code>production</code> environment with a required reviewer (Settings → Environments), and only then merge the new file. In that environment also add a branch rule allowing only <code>main</code>; <code>DEPLOY_SSH_KEY</code> and <code>DEPLOY_KNOWN_HOSTS</code> are <em>environment</em> secrets, while <code>DEPLOY_HOST</code> and <code>APP_URL</code> are variables.</p>
<pre><code class="language-bash"># inside jgc-lab/labflow
git remote add github git@github.com:&lt;tai-khoan&gt;/labflow.git
git push github main
git switch -c ci/ban-goc
mkdir -p .github/workflows
cp ../b91/release.yml .github/workflows/release.yml
cp ../b91/ci/scan.sh ../b91/ci/deploy.sh ci/
git add .github/workflows/release.yml ci
git update-index --chmod=+x ci/scan.sh ci/deploy.sh
git commit -m "ci: pipeline goc release.yml"
git push -u github ci/ban-goc</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine does not use Docker and does not push to GitHub) — on your machine you should see:</strong> opening a pull request runs the two <code>test</code> legs, while <code>build</code>, <code>scan</code> and <code>deploy</code> show as skipped. After merging, the first three jobs run and <code>deploy</code> stops, waiting for approval. Without a VPS, <code>deploy</code> turns red after approval because variables are missing, which is the correct result. <strong>Done when:</strong> you have recorded run links for T1 and T3.</p></div>

<h3>How companies do it</h3>
<ul>
<li>A port has its own ticket, with the inventory and the acceptance criteria reviewed by whoever owns the old pipeline.</li>
<li>The new <code>Jenkinsfile</code> and <code>.gitlab-ci.yml</code> live in the repository and are reviewed as code. Approval rights and secrets are configured by authorised people and recorded.</li>
<li>Both platforms run side by side for a while; the old one is switched off only after every criterion passes.</li>
<li>Interns are often given the inventory, running tests T1–T9 and collecting evidence. You can do it in your first week and it teaches you a lot about the project.</li>
</ul>

<h3>What about cuongthai.com?</h3>
<p>Today GitHub Actions on cuongthai.com does not deploy; it runs checks such as lint and type checking, plus the weekly VPS disk cleanup job. Images are built on a home machine and the VPS pulls and swaps them through the <code>deploy-nha.sh</code> script, followed by a smoke test that treats 404 as failure. The inventory still applies: that script has an implicit layer too (the home machine is already logged in to the registry and holds the SSH key). One person, one VPS, one script <strong>does not yet need</strong> Jenkins or GitLab. It becomes worth it when several people release, you need an approval with a name on it, or a client requires the platform.</p>

<h3>What an interviewer will ask</h3>
<p><strong>1. (Intern/Fresher) "You are asked to move a pipeline from GitHub Actions to Jenkins. What do you do first?"</strong><br>Model answer: read the original and take inventory of what is in the file, what is in settings and what is implicit; fix acceptance criteria before writing. Follow-up: "Why not just translate it?" Because approvers and permissions are not in the file. Common mistake: talking only about YAML-to-Groovy syntax.</p>
<p><strong>2. (Intern/Fresher) "How do you stop pull requests from pushing images?"</strong><br>Model answer: <code>build</code> has <code>if: github.event_name == 'push'</code> and the push trigger listens only to main; <code>scan</code> and <code>deploy</code> are skipped through <code>needs</code>. Follow-up: "Why does <code>scan</code> need no <code>if</code>?" A skipped job skips the jobs that need it. Common mistake: assuming a job without <code>if</code> always runs.</p>
<p><strong>3. (1–2 years) "How do you prove the port is correct?"</strong><br>Model answer: run the same set of scenarios on both platforms, including deliberate failures, and keep evidence. Follow-up: "Why is one green run not enough?" A green run passes through no blocking path. Common mistake: "we compared durations and both were green".</p>
<p><strong>4. (3+ years) "Migrating a live system, how do you avoid double deploys and keep a way back?"</strong><br>Model answer: one platform holds the production key at any moment; the anti-overlap lock sits on the server; the new platform practises on staging; cut over by moving the key, and keep the old configuration so you can move it back. Follow-up: "Why lock on the server?" One CI platform's lock cannot see the other. Common mistake: believing GitHub's <code>concurrency</code> can stop Jenkins.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol><li>Create <code>jgc-lab/b91</code> with <code>release.yml</code>, the four scripts in <code>ci/</code> and the programs of this lesson; run <code>node 01-soat.mjs</code>.</li><li>Run <code>node 02-kiem-ke.mjs</code>. Copy the output into <code>kiem-ke.md</code> and add a column "unknown on Jenkins/GitLab".</li><li>In <code>release.yml</code> delete the line <code>if: github.event_name == 'push'</code>, run <code>node 03-mo-phong.mjs</code>, see how the pull request line changes, then restore it.</li><li>Run <code>node 06-nghiem-thu.mjs</code>, give T4 some evidence in <code>ket-qua.json</code> and run it again.</li></ol><p><strong>Done when:</strong> in step 3 the first scenario (PR, green tests) prints <code>build=ok  scan=ok  deploy=ok</code> (you have just seen that losing one line lets pull requests reach the deploy job, with only the approval gate left); in step 4 the grader prints <code>6/9 -> CHƯA XONG</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid"><div class="kv"><span class="k">Port</span><span class="v">Change platform while keeping behaviour.</span></div><div class="kv"><span class="k">Reference pipeline</span><span class="v">The version running today, used as the standard to compare against.</span></div><div class="kv"><span class="k">Inventory</span><span class="v">The list of every concept, setting and behaviour to move.</span></div><div class="kv"><span class="k">Acceptance criteria</span><span class="v">What must be observed, written first, checkable.</span></div><div class="kv"><span class="k">Environment</span><span class="v">A named deploy target with its own approvers and secrets.</span></div><div class="kv"><span class="k">Matrix</span><span class="v">One job multiplied into several by parameters.</span></div><div class="kv"><span class="k">Concurrency</span><span class="v">A group that decides which run waits and which is cancelled.</span></div></div>

<h3>📌 Summary</h3>
<ul>
<li>Chapter 9's original: test on two Node versions, one SHA-tagged image, scan, approval, deploy with smoke test and rollback.</li>
<li>What must be ported has three layers: the file, the settings and the implicit behaviour.</li>
<li>Logic in <code>ci/*.sh</code> with clear exit codes does not need rewriting when the platform changes.</li>
<li>A port is done when all nine tests match and have evidence, not when the pipeline is green.</li>
<li>Port first, improve later; only one platform holds the production key at a time.</li>
</ul>

<a class="link-card" href="https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">GitHub — Deployments and environments</span><span class="lc-sub">Reviewers, environment secrets and which plans support them.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/migration/github_actions/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">GitLab — Migrate from GitHub Actions</span><span class="lc-sub">Read before lesson 9.3: the official concept mapping.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/syntax/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline syntax</span><span class="lc-sub">Read before lesson 9.2: matrix, when, input, post, options.</span></span>
</a>
<a class="link-card" href="https://github.com/rhysd/actionlint" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">actionlint</span><span class="lc-sub">Check a workflow file before treating it as the standard.</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">gitleaks</span><span class="lc-sub">The dir command, --redact and --exit-code used in ci/scan.sh.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">
  <span class="lc-ico">🕵️</span>
  <span class="lc-body"><span class="lc-title">GitHub Advisory — tj-actions/changed-files</span><span class="lc-sub">Why external things in a pipeline must be pinned.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Codecov — Security update</span><span class="lc-sub">How a script fetched inside CI took environment variables.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.1 · Pipeline gốc</span>
<h2>Muốn port đúng thì phải viết được bản gốc đang làm gì, kể cả những việc nó làm mà không dòng nào ghi</h2>
<p class="lead">Chương 9 chuyển cùng một pipeline LabFlow sang Jenkins và GitLab CI. Bài này chưa port gì cả: nó đọc bản gốc trên GitHub Actions, lập danh sách từng thứ phải chuyển, và chốt tiêu chí "port xong" bằng chín phép thử có bằng chứng.</p>
<p><strong>Cần có trước:</strong> thư mục <code>jgc-lab</code> và repo <code>labflow</code> dựng ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a>, đã <code>npm install js-yaml@4</code> (thư viện đọc tệp YAML) trong <code>jgc-lab</code>, Node 22 trở lên, bash, curl, <code>actionlint</code> (soát tệp workflow), <code>shellcheck</code> (soát script shell) và <code>gitleaks</code> (tìm bí mật lọt trong tệp). Cổng <code>20400</code> trên máy bạn phải trống. Windows: làm trong WSL (Linux chạy bên trong Windows).</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-15-1-ci-cho-pr">GitHub Actions 15.1 — CI cho pull request</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-15-2-build-anh">15.2 — Dựng ảnh một lần</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-15-3-deploy-an-toan">15.3 — Deploy an toàn</a> và <a href="/courses/github-actions/learn?lessonSlug=ga-9-4-moi-truong">9.4 — Environment</a>: CI chặn merge, một ảnh tag theo SHA (mã định danh commit), deploy qua cửa duyệt, khoá chống chạy chồng, smoke test (kiểm khói) và quay lui. Bài này không giảng lại; nó xem các ý đó như một danh sách hàng phải chuyển đi.</p></div>

<h3>Chuyển nhà thì phải có danh sách đồ</h3>
<p><strong>Liên tưởng:</strong> chuyển nhà. Bàn ghế thì ai cũng nhớ khuân. Thứ hay mất là những cái không nhìn thấy khi đứng giữa phòng: chìa khoá gửi hàng xóm, lịch đóng tiền điện tự động. Pipeline cũng vậy. Các lệnh <code>run:</code> rất dễ thấy. Người duyệt, quyền của token (chuỗi cấp quyền truy cập), hàng đợi deploy thì nằm rải ở chỗ khác.</p>
<p><strong>Tình huống giả định ở kỳ OJT (thực tập tại doanh nghiệp):</strong> khách hàng nói "bên tôi chỉ cho dùng Jenkins, chuyển pipeline sang trước cuối tháng". Nếu bạn mở tệp YAML rồi dịch từng dòng sang Groovy, bản mới có thể xanh mà vẫn mất một cửa duyệt. Không ai thấy cho tới ngày một commit chưa duyệt chạy thẳng lên production (môi trường người dùng thật).</p>
<p><strong>Port</strong> (chuyển nền) nghĩa là đổi nền tảng mà <em>giữ nguyên hành vi</em>. Muốn kiểm "giữ nguyên" thì trước hết phải viết hành vi đó ra. Bản đang chạy gọi là <strong>pipeline gốc</strong> (reference pipeline).</p>

<h3>Pipeline gốc: bốn job, một đường đi</h3>
<p>Chương 15 của khoá GitHub Actions dựng pipeline này trên một app mẫu khác. Ở đây ta dựng lại đúng hình dạng đó cho LabFlow, gọn đủ để port trong một buổi: test, dựng ảnh, quét, deploy có duyệt.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">test</span><span class="lz-t">Node 22 và 24</span><span class="lz-d">Chạy trên mọi pull request vào main và mọi push lên main.</span></div><div class="lz-step"><span class="lz-k">build</span><span class="lz-t">Một ảnh, tag SHA</span><span class="lz-d">Chỉ khi push. Đẩy lên GHCR (kho ảnh của GitHub).</span></div><div class="lz-step"><span class="lz-k">scan</span><span class="lz-t">Tìm bí mật trong ảnh</span><span class="lz-d">Lấy thư mục /app ra khỏi ảnh rồi quét. Thấy thì đỏ.</span></div><div class="lz-step"><span class="lz-k">cổng</span><span class="lz-t">Người duyệt</span><span class="lz-d">Luật của environment production, cấu hình ngoài tệp.</span></div><div class="lz-step"><span class="lz-k">deploy</span><span class="lz-t">SSH, kiểm khói, quay lui</span><span class="lz-d">Mỗi lúc chỉ một deploy.</span></div></div>
<p>Tạo thư mục <code>jgc-lab/b91</code>, chép <code>ci/test.sh</code> và <code>ci/smoke.sh</code> từ <code>../labflow/ci/</code> vào <code>b91/ci/</code>. Lưu tệp dưới đây thành <code>b91/release.yml</code>:</p>
<pre><code class="language-yaml">name: release
on:
  pull_request:
    branches: [main]
  push:
    branches: [main]

permissions:
  contents: read

concurrency:
  group: release-&#36;{{ github.event.pull_request.number || github.run_id }}
  cancel-in-progress: true

jobs:
  test:
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    strategy:
      matrix:
        node: [22, 24]
    container: node:&#36;{{ matrix.node }}-bookworm
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - run: ./ci/test.sh
      - run: ./ci/smoke.sh

  build:
    needs: test
    if: github.event_name == 'push'
    runs-on: ubuntu-24.04
    timeout-minutes: 15
    permissions:
      contents: read
      packages: write
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - name: Dung va day anh
        env:
          TOKEN: &#36;{{ secrets.GITHUB_TOKEN }}
        run: |
          echo "$TOKEN" | docker login ghcr.io -u "$GITHUB_ACTOR" --password-stdin
          image="ghcr.io/&#36;{GITHUB_REPOSITORY,,}:$GITHUB_SHA"
          docker build -t "$image" .
          docker push "$image"

  scan:
    needs: build
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    permissions:
      contents: read
      packages: read
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - name: Quet bi mat trong anh
        env:
          TOKEN: &#36;{{ secrets.GITHUB_TOKEN }}
        run: |
          echo "$TOKEN" | docker login ghcr.io -u "$GITHUB_ACTOR" --password-stdin
          image="ghcr.io/&#36;{GITHUB_REPOSITORY,,}:$GITHUB_SHA"
          ./ci/scan.sh "$image"
          echo "Cho duyet deploy: $image" &gt;&gt; "$GITHUB_STEP_SUMMARY"

  deploy:
    needs: scan
    runs-on: ubuntu-24.04
    timeout-minutes: 15
    environment:
      name: production
      url: &#36;{{ vars.APP_URL }}
    concurrency:
      group: production
      cancel-in-progress: false
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - name: Deploy, kiem khoi, quay lui
        env:
          SSH_KEY: &#36;{{ secrets.DEPLOY_SSH_KEY }}
          KNOWN_HOSTS: &#36;{{ secrets.DEPLOY_KNOWN_HOSTS }}
          DEPLOY_HOST: &#36;{{ vars.DEPLOY_HOST }}
          APP_URL: &#36;{{ vars.APP_URL }}
        run: |
          umask 077
          printf '%s&#92;n' "$SSH_KEY" &gt; "$RUNNER_TEMP/khoa"
          printf '%s&#92;n' "$KNOWN_HOSTS" &gt; "$RUNNER_TEMP/known_hosts"
          export SSH_KEY_FILE="$RUNNER_TEMP/khoa" KNOWN_HOSTS_FILE="$RUNNER_TEMP/known_hosts"
          ./ci/deploy.sh "$GITHUB_SHA"</code></pre>
<p>Đọc tệp theo năm điểm, vì đây là những chỗ sẽ phải nghĩ lại khi port:</p>
<ul>
<li><code>strategy.matrix</code> (ma trận) nhân job <code>test</code> thành hai bản, mỗi bản một phiên bản Node.</li>
<li><code>container:</code> cho các bước chạy bên trong ảnh <code>node:…-bookworm</code>, nên không cần action cài Node.</li>
<li>Giữa các job không chuyển tệp cho nhau. Thứ đi từ <code>build</code> sang <code>scan</code> và <code>deploy</code> là <strong>ảnh trong registry</strong> (kho chứa ảnh), được gọi tên bằng SHA.</li>
<li><code>environment:</code> (môi trường triển khai) là nơi gắn người duyệt và bí mật production.</li>
<li>Có hai khoá <code>concurrency</code> (giới hạn chạy cùng lúc): khoá đầu tệp huỷ lượt cũ <em>của cùng một pull request</em>; khoá ở <code>deploy</code> bắt các lượt deploy đợi nhau.</li>
</ul>
<p>Action duy nhất của bên ngoài là <code>actions/checkout</code>, ghim bằng SHA (đúng giá trị khoá GitHub Actions đã dùng cho bản v7.0.1). Đăng nhập, dựng và đẩy ảnh viết bằng lệnh <code>docker</code> thường, vì lệnh thường mang đi nền nào cũng chạy được.</p>

<h3>Hai script mang theo nguyên vẹn</h3>
<p>Nguyên tắc dễ port: <strong>logic nằm trong <code>ci/*.sh</code>, tệp của nền tảng chỉ điều phối</strong>. Giống công thức nấu ăn viết trên giấy: đổi bếp, công thức vẫn dùng được. Script thứ nhất quét ảnh. Lưu thành <code>b91/ci/scan.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dùng: ci/scan.sh &lt;thư-mục | tên-ảnh&gt;. Mã thoát: 0 sạch, 3 thấy bí mật, khác = không quét được.
set -euo pipefail
dich="&#36;{1:?thieu dich quet}"
if [ -d "$dich" ]; then
  thu_muc="$(cd "$dich" &amp;&amp; pwd)"
else
  thu_muc="$(mktemp -d)"
  trap 'rm -rf "$thu_muc"' EXIT
  chmod 755 "$thu_muc"
  cid="$(docker create "$dich")"
  docker cp "$cid:/app/." "$thu_muc"
  docker rm "$cid" &gt;/dev/null
fi
co=(--redact --no-banner --no-color --exit-code 3)
if command -v gitleaks &gt;/dev/null; then
  gitleaks dir "$thu_muc" "&#36;{co[@]}"
else
  docker run --rm -v "$thu_muc:/quet:ro" ghcr.io/gitleaks/gitleaks:v8.30.1 dir /quet "&#36;{co[@]}"
fi</code></pre>
<p>Mã thoát (exit code, con số lệnh trả về khi kết thúc) là "hợp đồng" của script: 0 là sạch, 3 là thấy bí mật, số khác là không quét được. Cả ba nền đều coi số khác 0 là hỏng, nên cửa này đóng cả khi máy quét tự lỗi. Script chỉ soát <code>/app</code> và chỉ tìm bí mật; quét lỗ hổng thư viện và ảnh nền sẽ học kỹ ở khoá <a href="/courses/devsecops">DevSecOps</a>.</p>
<p>Script thứ hai deploy. Phía máy chủ dùng đúng giao thức của <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-3-deploy-vps">bài 8.3</a>: khoá SSH của CI chỉ được gọi <code>deploy &lt;sha&gt;</code>, và máy chủ trả lại dòng <code>previous=&lt;sha&gt;</code>. Lưu thành <code>b91/ci/deploy.sh</code>, rồi chạy <code>chmod +x ci/*.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dùng: ci/deploy.sh &lt;sha 40 ký tự&gt;
# Cần: DEPLOY_HOST APP_URL SSH_KEY_FILE KNOWN_HOSTS_FILE
set -euo pipefail
sha="&#36;{1:-}"
dung_sha() { [[ "$1" =~ ^[0-9a-f]{40}$ ]]; }
dung_sha "$sha" || { echo "SHA khong hop le" &gt;&amp;2; exit 2; }
: "&#36;{DEPLOY_HOST:?}" "&#36;{APP_URL:?}" "&#36;{SSH_KEY_FILE:?}" "&#36;{KNOWN_HOSTS_FILE:?}"
day="$(dirname "$0")"

vps() {
  ssh -i "$SSH_KEY_FILE" -o BatchMode=yes -o StrictHostKeyChecking=yes &#92;
    -o UserKnownHostsFile="$KNOWN_HOSTS_FILE" "deploy@$DEPLOY_HOST" "$1"
}
kiem() {
  curl -fsS --retry 5 --retry-delay 1 --retry-all-errors -o /dev/null "$APP_URL/health" &amp;&amp;
    "$day/smoke.sh" "$APP_URL"
}

ma=0
tra_loi="$(vps "deploy $sha")" || ma=$?
echo "$tra_loi"
truoc="$(echo "$tra_loi" | sed -n 's/^previous=//p')"

if [ "$ma" -eq 0 ] &amp;&amp; kiem; then
  echo "DEPLOY OK"
  exit 0
fi

if dung_sha "$truoc"; then
  echo "HONG: quay lui ve &#36;{truoc:0:7}"
  { vps "deploy $truoc" &amp;&amp; kiem; } || echo "QUAY LUI CUNG HONG: goi nguoi truc"
else
  echo "HONG: khong co ban truoc de quay lui"
fi
exit 1</code></pre>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Chuỗi nhận vào có đúng 40 ký tự hex?</div><div class="lz-nsub">Không thì thoát mã 2, chưa chạm máy chủ.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Gửi "deploy sha", ghi lại bản trước</div><div class="lz-nsub">Máy chủ là nơi biết bản nào đang chạy, không phải nền CI.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Lệnh xong và kiểm khói đạt?</div><div class="lz-nsub">Đạt thì thoát 0.</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Hỏng thì quay về bản trước</div><div class="lz-nsub">Quay lui xong vẫn thoát 1: bản mới chưa được phát hành.</div></div></div></div>
<p>Vì "bản trước" do máy chủ trả lời, bước quay lui không phụ thuộc lịch sử deployment của GitHub. Đổi nền CI, script không phải sửa.</p>
<p>Chú ý dòng <code>{ …; } || echo</code> ở đoạn quay lui. Script bật <code>set -e</code> (một lệnh lỗi là thoát ngay). Nếu lệnh <code>vps</code> quay lui đứng riêng một dòng và SSH bị đứt, script sẽ thoát trước khi kịp báo người trực. Gộp hai lệnh vào một nhóm đứng trước <code>||</code> thì lệnh nào trong nhóm hỏng, dòng "QUAY LUI CUNG HONG" vẫn được in.</p>

<h3>Chạy thử 1: soát bản gốc trước khi port</h3>
<p>Bản gốc sai thì bản port sai theo. Chương trình này đọc YAML, chạy <code>actionlint</code> và <code>shellcheck</code>, rồi cố tình gõ sai một tên job để xem công cụ có bắt không. Lưu thành <code>b91/01-soat.mjs</code>:</p>
<pre><code class="language-javascript">// Soát bản gốc TRƯỚC khi port: bản gốc sai thì bản port cũng sai theo.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

process.chdir(fileURLToPath(new URL('.', import.meta.url)));
const chay = (lenh, ts) =&gt; {
  const r = spawnSync(lenh, ts, { encoding: 'utf8' });
  return { ma: r.status, chu: (r.stdout + r.stderr).trim() };
};

const goc = fs.readFileSync('release.yml', 'utf8');
console.log('js-yaml  jobs:', Object.keys(yaml.load(goc).jobs).join(', '));
console.log('actionlint release.yml -&gt; mã', chay('actionlint', ['-no-color', 'release.yml']).ma);
console.log('shellcheck ci/*.sh     -&gt; mã', chay('shellcheck', ['ci/test.sh', 'ci/smoke.sh', 'ci/scan.sh', 'ci/deploy.sh']).ma);

// Cố tình gõ sai tên job trong needs
fs.writeFileSync('hong.yml', goc.replace('needs: scan', 'needs: scna'));
const r = chay('actionlint', ['-no-color', '-oneline', 'hong.yml']);
console.log('actionlint hong.yml    -&gt; mã', r.ma);
console.log(r.chu);
fs.rmSync('hong.yml');</code></pre>
<p><code>node 01-soat.mjs</code> (chạy thật trên máy soạn: Node 26.8.1, actionlint 1.7.12, shellcheck 0.11.0):</p>
<div class="out">js-yaml  jobs: test, build, scan, deploy
actionlint release.yml -&gt; mã 0
shellcheck ci/*.sh     -&gt; mã 0
actionlint hong.yml    -&gt; mã 1
hong.yml:65:3: job "deploy" needs job "scna" which does not exist in this workflow [job-needs]</div>
<p>Mã 0 nghĩa là công cụ không thấy lỗi. Nó <strong>không</strong> nghĩa là pipeline làm đúng việc: actionlint không biết bạn có người duyệt hay chưa.</p>

<h3>Chạy thử 2: kiểm kê từng khái niệm phải port</h3>
<p>Đừng kiểm kê bằng trí nhớ. Để máy đọc tệp và liệt kê. Lưu thành <code>b91/02-kiem-ke.mjs</code>:</p>
<pre><code class="language-javascript">// Rút danh sách khái niệm phải port từ CHÍNH release.yml.
import fs from 'node:fs';
import yaml from 'js-yaml';

const chu = fs.readFileSync(new URL('release.yml', import.meta.url), 'utf8');
const wf = yaml.load(chu);
let n = 0;
const ghi = (nhom, noiDung) =&gt;
  console.log(&#96;&#36;{String(++n).padStart(2)}. &#36;{nhom.padEnd(11)}&#36;{noiDung}&#96;);

for (const [sk, loc] of Object.entries(wf.on)) ghi('kích hoạt', &#96;&#36;{sk} -&gt; &#36;{loc.branches.join(', ')}&#96;);
ghi('quyền', &#96;mặc định &#36;{JSON.stringify(wf.permissions)}&#96;);
ghi('huỷ cũ', &#96;cancel-in-progress=&#36;{wf.concurrency['cancel-in-progress']} (mức workflow)&#96;);

for (const [ten, j] of Object.entries(wf.jobs)) {
  if (j.needs) ghi('thứ tự', &#96;&#36;{ten} chờ &#36;{j.needs}&#96;);
  if (j.if) ghi('điều kiện', &#96;&#36;{ten}: &#36;{j.if}&#96;);
  if (j.strategy) ghi('ma trận', &#96;&#36;{ten}: node &#36;{j.strategy.matrix.node.join(', ')}&#96;);
  if (j.container) ghi('môi trường', &#96;&#36;{ten} chạy trong ảnh &#36;{j.container}&#96;);
  if (j.permissions) ghi('quyền', &#96;&#36;{ten}: &#36;{JSON.stringify(j.permissions)}&#96;);
  if (j.environment) ghi('duyệt', &#96;&#36;{ten} vào environment "&#36;{j.environment.name}"&#96;);
  if (j.concurrency) ghi('khoá', &#96;&#36;{ten}: nhóm &#36;{j.concurrency.group}, không huỷ cái đang chạy&#96;);
}
const t = Object.entries(wf.jobs).map(([ten, j]) =&gt; &#96;&#36;{ten} &#36;{j['timeout-minutes']}'&#96;);
ghi('thời hạn', t.join(', '));

const gom = (mau) =&gt; [...new Set([...chu.matchAll(mau)].map((m) =&gt; m[1]))].join(', ');
ghi('máy chạy', gom(/runs-on: (&#92;S+)/g));
ghi('action', gom(/uses: ([^@&#92;s]+)@/g));
ghi('bí mật', gom(/secrets&#92;.(&#92;w+)/g));
ghi('biến', gom(/vars&#92;.(&#92;w+)/g));
ghi('biến sẵn', gom(/&#92;$&#92;{?(GITHUB_&#92;w+|RUNNER_&#92;w+)/g));
ghi('ngữ cảnh', gom(/&#92;$&#92;{&#92;{ (github&#92;.[&#92;w.]+)/g));

console.log('&#92;nKHÔNG nằm trong tệp, phải hỏi và ghi tay:');
for (const x of [
  'ai được duyệt environment production',
  'nhánh nào được deploy vào production',
  'bí mật nào gắn ở environment, bí mật nào gắn ở repo',
  'check nào bắt buộc trước khi merge vào main',
  'khoá SSH của CI được làm gì trên VPS',
]) console.log(' -', x);</code></pre>
<div class="out"> 1. kích hoạt  pull_request -&gt; main
 2. kích hoạt  push -&gt; main
 3. quyền      mặc định {"contents":"read"}
 4. huỷ cũ     cancel-in-progress=true (mức workflow)
 5. ma trận    test: node 22, 24
 6. môi trường test chạy trong ảnh node:&#36;{{ matrix.node }}-bookworm
 7. thứ tự     build chờ test
 8. điều kiện  build: github.event_name == 'push'
 9. quyền      build: {"contents":"read","packages":"write"}
10. thứ tự     scan chờ build
11. quyền      scan: {"contents":"read","packages":"read"}
12. thứ tự     deploy chờ scan
13. duyệt      deploy vào environment "production"
14. khoá       deploy: nhóm production, không huỷ cái đang chạy
15. thời hạn   test 10', build 15', scan 10', deploy 15'
16. máy chạy   ubuntu-24.04
17. action     actions/checkout
18. bí mật     GITHUB_TOKEN, DEPLOY_SSH_KEY, DEPLOY_KNOWN_HOSTS
19. biến       APP_URL, DEPLOY_HOST
20. biến sẵn   GITHUB_ACTOR, GITHUB_REPOSITORY, GITHUB_SHA, GITHUB_STEP_SUMMARY, RUNNER_TEMP
21. ngữ cảnh   github.event.pull_request.number

KHÔNG nằm trong tệp, phải hỏi và ghi tay:
 - ai được duyệt environment production
 - nhánh nào được deploy vào production
 - bí mật nào gắn ở environment, bí mật nào gắn ở repo
 - check nào bắt buộc trước khi merge vào main
 - khoá SSH của CI được làm gì trên VPS</div>
<p>Hai mươi mốt dòng đầu máy rút được từ tệp. Năm gạch đầu dòng cuối thì máy không rút được, vì chúng không nằm trong tệp. Chép cả hai phần vào mô tả merge request (yêu cầu gộp nhánh) làm bảng việc. Mỗi dòng phải có một câu trả lời cho từng nền:</p>
<table><thead><tr><th>Nhóm</th><th>Câu phải trả lời bên nền mới</th><th>Học ở</th></tr></thead><tbody>
<tr><td>Kích hoạt, điều kiện</td><td>Sự kiện nào tạo lượt chạy? Làm sao để yêu cầu gộp nhánh không đẩy ảnh?</td><td><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-2-sang-jenkins">9.2</a>, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-3-sang-gitlab">9.3</a></td></tr>
<tr><td>Thứ tự, ma trận</td><td>Cái gì chờ cái gì? Một nhánh ma trận đỏ thì nhánh kia ra sao?</td><td>9.2, 9.3</td></tr>
<tr><td>Máy và môi trường chạy</td><td>Ai cấp máy, máy có sạch không, lệnh <code>docker</code> lấy ở đâu?</td><td><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-1-docker-agent">3.1</a>, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-1-registry">8.1</a></td></tr>
<tr><td>Quyền, bí mật, biến</td><td>Thay <code>GITHUB_TOKEN</code> bằng gì? Khoá SSH để ở đâu, job nào đọc được?</td><td><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-2-credentials">4.2</a>, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-4-bien">7.4</a></td></tr>
<tr><td>Duyệt, khoá</td><td>Ai bấm được? Hai lượt deploy có chồng nhau không?</td><td><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-2-environments">8.2</a>, 9.2</td></tr>
<tr><td>Biến có sẵn</td><td><code>GITHUB_SHA</code>, <code>RUNNER_TEMP</code>… đổi thành tên gì?</td><td><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-1-neu-da-hoc-gha">1.1</a>, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-1-neu-da-hoc-gha">6.1</a></td></tr>
</tbody></table>

<h3>Ba tầng cần port, và tầng thứ ba dễ rơi nhất</h3>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Tầng 1 · trong tệp</span><span class="lz-v">Job, lệnh, thứ tự, ma trận. Đọc là thấy.</span></div><div class="lz-layer"><span class="lz-k">Tầng 2 · trong cài đặt</span><span class="lz-v">Người duyệt, luật nhánh, bí mật, check bắt buộc, quyền khoá trên máy chủ.</span></div><div class="lz-layer"><span class="lz-k">Tầng 3 · ngầm định</span><span class="lz-v">Việc GitHub tự làm khi bạn không viết gì.</span></div></div>
<p>Bảng dưới là tầng 3 của chính <code>release.yml</code>, theo tài liệu GitHub Actions đọc ngày 09/12/2026:</p>
<table><thead><tr><th>Bạn không viết, GitHub vẫn làm</th><th>Nếu nền mới không làm</th></tr></thead><tbody>
<tr><td>Mỗi job trên máy do GitHub cấp là một máy mới.</td><td>Rác của lượt trước (khoá SSH ghi ra tệp, ảnh cũ) còn lại trên máy.</td></tr>
<tr><td>Job nằm trong <code>needs</code> mà đỏ hoặc bị bỏ qua thì job đang chờ nó cũng bị bỏ qua.</td><td>Deploy chạy dù quét đỏ.</td></tr>
<tr><td>Ma trận mặc định <code>fail-fast: true</code>: một nhánh đỏ thì huỷ các nhánh còn lại.</td><td>Thời gian và log khác bản gốc.</td></tr>
<tr><td>Job không ghi <code>timeout-minutes</code> bị dừng sau 360 phút.</td><td>Job treo có thể giữ máy lâu hơn.</td></tr>
<tr><td><code>run:</code> trên Linux mặc định là <code>bash -e</code>; <strong>trong container job là <code>sh</code></strong>.</td><td>Cú pháp chỉ bash hiểu sẽ vỡ.</td></tr>
<tr><td>Bí mật của environment cần duyệt chỉ đọc được sau khi được duyệt.</td><td>Khoá production nằm trong tầm với của job chưa duyệt.</td></tr>
<tr><td>Một nhóm <code>concurrency</code> mặc định chỉ giữ một lượt đang chờ; lượt mới hơn thế chỗ lượt chờ cũ (muốn xếp hàng nhiều lượt phải khai <code>queue: max</code>).</td><td>Hàng đợi dài và deploy lần lượt cả bản đã lỗi thời.</td></tr>
<tr><td><code>GITHUB_TOKEN</code> được cấp sẵn cho từng job.</td><td>Bạn phải tạo và xoay (đổi định kỳ) một token.</td></tr>
<tr><td>Ở sự kiện <code>pull_request</code>, <code>actions/checkout</code> mặc định lấy <em>commit gộp thử</em> của PR với nhánh đích (<code>refs/pull/N/merge</code>); <code>GITHUB_SHA</code> là SHA của commit đó, không phải đầu nhánh.</td><td>Chỉ test đầu nhánh thì có thể xanh dù gộp vào <code>main</code> sẽ vỡ.</td></tr>
</tbody></table>
<p><strong>Ví dụ cho dòng cuối.</strong> Bạn tách nhánh, viết mã mới gọi hàm <code>timPhong()</code>. Trong lúc đó đồng đội merge vào <code>main</code> việc đổi tên hàm ấy thành <code>timPhongTrong()</code>. Hai bên sửa hai chỗ khác nhau nên Git không báo xung đột.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">đầu nhánh</span><span class="lz-t">Mã mới + tên hàm cũ</span><span class="lz-d">Hàm cũ vẫn còn trên nhánh, test xanh.</span></div><div class="lz-step"><span class="lz-k">main</span><span class="lz-t">Hàm đã đổi tên</span><span class="lz-d">Chưa có mã mới của bạn, test cũng xanh.</span></div><div class="lz-step"><span class="lz-k">commit gộp thử</span><span class="lz-t">Mã mới + hàm đã đổi tên</span><span class="lz-d">Gọi một hàm không còn tồn tại. Nếu test đi qua đoạn đó thì đỏ trước khi merge.</span></div></div>
<p>Khi port, ghi rõ nền mới test commit nào, rồi dựng đúng tình huống trên trong repo tập để kiểm; cách chọn và kiểm việc gộp làm ở bài 9.2 và 9.3. Bản gốc cũng có giới hạn: commit gộp được tạo theo <code>main</code> lúc sự kiện xảy ra, <code>main</code> đi tiếp thì lượt xanh cũ không tự chạy lại. PR đang xung đột thì workflow <code>pull_request</code> không chạy. Muốn lấy SHA đầu nhánh, dùng <code>github.event.pull_request.head.sha</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "có <code>environment: production</code> là có duyệt".</strong> Dòng đó chỉ gọi tên một môi trường. Người duyệt cấu hình trong phần Settings của repo. Theo tài liệu GitHub, ở gói Free, Pro và Team, người duyệt bắt buộc chỉ có cho repo công khai. Environment chưa tạo trước có thể được tạo tự động mà không có luật nào. Cách tránh: trước khi port, mở Settings, ghi lại luật đang bật, và thử xem lượt chạy có thật sự dừng lại chờ không.</p></div>

<h3>Chạy thử 3: ai chạy, khi nào</h3>
<p>Đây là <strong>mô phỏng</strong> bằng Node, không phải GitHub. Nó đọc chính <code>release.yml</code> và chỉ áp ba luật: <code>needs</code>, <code>if</code> theo tên sự kiện, và cổng duyệt. Nó bỏ qua ma trận, <code>concurrency</code>, thời hạn, quyền và luật nhánh của environment. Lưu thành <code>b91/03-mo-phong.mjs</code>:</p>
<pre><code class="language-javascript">// MÔ PHỎNG đúng ba luật: needs, if theo tên sự kiện, cổng duyệt của environment.
import fs from 'node:fs';
import yaml from 'js-yaml';

const wf = yaml.load(fs.readFileSync(new URL('release.yml', import.meta.url), 'utf8'));
console.log('MÔ PHỎNG (không phải GitHub Actions thật) — quy tắc theo docs.github.com/actions (workflow syntax, environments)');

function chay({ suKien, nhanh, hong = [], duyet = true }) {
  const loc = wf.on[suKien];
  if (!loc || !loc.branches.includes(nhanh)) return 'không tạo run nào';
  const kq = {};
  for (const [ten, j] of Object.entries(wf.jobs)) { // tệp viết sẵn theo thứ tự needs
    const can = [j.needs ?? []].flat();
    if (can.some((c) =&gt; kq[c] !== 'ok')) kq[ten] = 'bỏ qua';
    else if (j.if &amp;&amp; j.if !== &#96;github.event_name == '&#36;{suKien}'&#96;) kq[ten] = 'bỏ qua';
    else if (j.environment &amp;&amp; !duyet) kq[ten] = 'bị từ chối';
    else kq[ten] = hong.includes(ten) ? 'ĐỎ' : 'ok';
  }
  return Object.entries(kq).map(([t, k]) =&gt; &#96;&#36;{t}=&#36;{k}&#96;).join('  ');
}

const kich = [
  ['PR vào main, test xanh', { suKien: 'pull_request', nhanh: 'main' }],
  ['PR vào main, test đỏ', { suKien: 'pull_request', nhanh: 'main', hong: ['test'] }],
  ['push main, có duyệt', { suKien: 'push', nhanh: 'main' }],
  ['push main, người duyệt từ chối', { suKien: 'push', nhanh: 'main', duyet: false }],
  ['push main, quét thấy bí mật', { suKien: 'push', nhanh: 'main', hong: ['scan'] }],
  ['push nhánh feature/x', { suKien: 'push', nhanh: 'feature/x' }],
];
for (const [ten, k] of kich) console.log(&#96;&#36;{ten}&#92;n    &#36;{chay(k)}&#96;);</code></pre>
<div class="out">MÔ PHỎNG (không phải GitHub Actions thật) — quy tắc theo docs.github.com/actions (workflow syntax, environments)
PR vào main, test xanh
    test=ok  build=bỏ qua  scan=bỏ qua  deploy=bỏ qua
PR vào main, test đỏ
    test=ĐỎ  build=bỏ qua  scan=bỏ qua  deploy=bỏ qua
push main, có duyệt
    test=ok  build=ok  scan=ok  deploy=ok
push main, người duyệt từ chối
    test=ok  build=ok  scan=ok  deploy=bị từ chối
push main, quét thấy bí mật
    test=ok  build=ok  scan=ĐỎ  deploy=bỏ qua
push nhánh feature/x
    không tạo run nào</div>
<p>Sáu dòng này là "ảnh chụp hành vi" của bản gốc. Bản Jenkins và bản GitLab phải cho cùng kết quả trong sáu tình huống đó. Chú ý dòng thứ nhất: <code>build</code> bị bỏ qua vì <code>if</code>, còn <code>scan</code> và <code>deploy</code> bị bỏ qua <em>dây chuyền</em> dù chúng không có <code>if</code> nào. Dịch từng dòng sang nền khác rất dễ làm rơi chỗ này.</p>

<h3>Chạy thử 4: cửa quét có chặn thật không</h3>
<p>Một cửa chưa từng chặn gì thì chưa biết nó có chặn được không. Chương trình tạo hai thư mục đóng vai <code>/app</code>: một sạch, một có token giả ghép lúc chạy. Lưu thành <code>b91/04-quet.mjs</code>:</p>
<pre><code class="language-javascript">// Chạy THẬT ci/scan.sh (gitleaks) trên hai thư mục đóng vai /app trong ảnh.
import fs from 'node:fs';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

process.chdir(fileURLToPath(new URL('.', import.meta.url)));
fs.rmSync('tam-quet', { recursive: true, force: true });
for (const d of ['sach', 'ban']) {
  fs.mkdirSync(&#96;tam-quet/&#36;{d}&#96;, { recursive: true });
  fs.writeFileSync(&#96;tam-quet/&#36;{d}/server.mjs&#96;, 'export const PORT = 3000;&#92;n');
}
// Token GIẢ, ghép lúc chạy: không có chuỗi nào như vậy nằm sẵn trong mã nguồn
const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
const gia = ['gh', 'p_'].join('') + Array.from(crypto.randomBytes(36), (b) =&gt; abc[b % abc.length]).join('');
fs.writeFileSync('tam-quet/ban/cau-hinh.mjs', &#96;export const token = "&#36;{gia}";&#92;n&#96;);

try {
  for (const d of ['sach', 'ban']) {
    const r = spawnSync('bash', ['ci/scan.sh', &#96;tam-quet/&#36;{d}&#96;], { encoding: 'utf8' });
    console.log(&#96;--- ci/scan.sh tam-quet/&#36;{d}&#96;);
    console.log((r.stdout + r.stderr).trim());
    console.log(&#96;mã thoát: &#36;{r.status}&#96;);
  }
} finally {
  fs.rmSync('tam-quet', { recursive: true, force: true });
}</code></pre>
<p>Chạy thật với gitleaks 8.30.1 trên máy soạn; giờ và thời gian quét là của một lần chạy:</p>
<div class="out">--- ci/scan.sh tam-quet/sach
3:10AM INF scanned ~26 bytes (26 bytes) in 1.15ms
3:10AM INF no leaks found
mã thoát: 0
--- ci/scan.sh tam-quet/ban
3:10AM INF scanned ~91 bytes (91 bytes) in 3.39ms
3:10AM WRN leaks found: 1
mã thoát: 3</div>
<p>Nhánh <code>docker create</code> của script chưa chạy ở đây (máy soạn không dùng Docker). Phần được kiểm là: quét thư mục và mã thoát 3. Việc che bí mật (<code>--redact</code>) chưa được kiểm, vì không có <code>--verbose</code> thì gitleaks không in chi tiết phát hiện. Trong repo thật, đừng bao giờ commit token kể cả token giả đúng định dạng; hãy sinh lúc chạy như trên.</p>

<h3>Chạy thử 5: deploy hỏng thì quay lui thật</h3>
<p><code>ci/deploy.sh</code> và <code>ci/smoke.sh</code> chạy thật. Hai thứ giả: lệnh <code>ssh</code> (một script đặt đầu <code>PATH</code>) và "VPS" (một server Node ở cổng 20400). Bản mang SHA toàn chữ <code>b</code> bị mất route <code>/api/phong</code>. Lưu thành <code>b91/05-deploy.mjs</code>:</p>
<pre><code class="language-javascript">// Chạy THẬT ci/deploy.sh và ci/smoke.sh. GIẢ: lệnh ssh và "VPS" (một server Node).
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

process.chdir(fileURLToPath(new URL('.', import.meta.url)));
const tam = path.resolve('tam-deploy');
fs.rmSync(tam, { recursive: true, force: true });
fs.mkdirSync(&#96;&#36;{tam}/bin&#96;, { recursive: true });
const CU = 'a'.repeat(40), HONG = 'b'.repeat(40), TOT = 'c'.repeat(40);
fs.writeFileSync(&#96;&#36;{tam}/current&#96;, CU);

// ssh giả: tham số cuối là "deploy &lt;sha&gt;", trả lời giống script máy chủ ở bài 8.3
fs.writeFileSync(&#96;&#36;{tam}/bin/ssh&#96;, &#96;#!/bin/sh
for lenh; do :; done
echo "previous=$(cat "&#36;{tam}/current")"
printf '%s' "&#92;&#36;{lenh#deploy }" &gt; "&#36;{tam}/current"
echo "deployed=&#92;&#36;{lenh#deploy }"
&#96;, { mode: 0o755 });

const app = http.createServer((req, res) =&gt; {
  const dangChay = fs.readFileSync(&#96;&#36;{tam}/current&#96;, 'utf8');
  const matRoute = dangChay === HONG &amp;&amp; req.url.startsWith('/api/phong');
  res.writeHead(matRoute ? 404 : 200).end('{}');
});
const hen = setTimeout(() =&gt; process.exit(1), 18000);
await new Promise((ok) =&gt; app.listen(20400, '127.0.0.1', ok));

const chay = (sha) =&gt; new Promise((ok) =&gt; {
  let chu = '';
  const p = spawn('bash', ['ci/deploy.sh', sha], {
    env: { ...process.env, PATH: &#96;&#36;{tam}/bin:&#36;{process.env.PATH}&#96;, DEPLOY_HOST: 'vps.gia',
      APP_URL: 'http://127.0.0.1:20400', SSH_KEY_FILE: 'khong-dung', KNOWN_HOSTS_FILE: 'khong-dung' },
  });
  p.stdout.on('data', (d) =&gt; (chu += d));
  p.stderr.on('data', (d) =&gt; (chu += d));
  p.on('close', (ma) =&gt; ok(&#96;&#36;{chu.trim().replace(/([abc])&#92;1{39}/g, '$1$1$1$1$1$1$1…')}&#92;nmã thoát: &#36;{ma}&#96;));
});

try {
  for (const [ten, sha] of [['bản tốt', TOT], ['bản mất route /api/phong', HONG], ['gọi với chữ "latest"', 'latest']]) {
    console.log(&#96;=== &#36;{ten}&#96;);
    console.log(await chay(sha));
    console.log(&#96;VPS đang chạy: &#36;{fs.readFileSync(&#96;&#36;{tam}/current&#96;, 'utf8').slice(0, 7)}&#96;);
  }
} finally {
  clearTimeout(hen);
  app.close();
  fs.rmSync(tam, { recursive: true, force: true });
}</code></pre>
<p>Chuỗi SHA 40 ký tự được rút còn 7 cho dễ đọc:</p>
<div class="out">=== bản tốt
previous=aaaaaaa…
deployed=ccccccc…
200 /health
200 /api/phong
200 /api/trung?phong=A1&amp;tu=8&amp;den=10
SMOKE OK
DEPLOY OK
mã thoát: 0
VPS đang chạy: ccccccc
=== bản mất route /api/phong
previous=ccccccc…
deployed=bbbbbbb…
200 /health
404 /api/phong
200 /api/trung?phong=A1&amp;tu=8&amp;den=10
SMOKE HONG
HONG: quay lui ve ccccccc
previous=bbbbbbb…
deployed=ccccccc…
200 /health
200 /api/phong
200 /api/trung?phong=A1&amp;tu=8&amp;den=10
SMOKE OK
mã thoát: 1
VPS đang chạy: ccccccc
=== gọi với chữ "latest"
SHA khong hop le
mã thoát: 2
VPS đang chạy: ccccccc</div>
<p>Lượt thứ hai là điều phải giữ khi port: production đã về bản tốt, nhưng mã thoát vẫn là 1. Nếu bản port in "quay lui xong" rồi để pipeline xanh, người viết code sẽ tưởng bản của mình đã lên.</p>
<p><strong>Giới hạn:</strong> kiểm khói này chỉ xem ba route có trả 200. Nếu container cũ vẫn trả lời, nó vẫn đạt. So phiên bản như <a href="/courses/github-actions/learn?lessonSlug=ga-15-3-deploy-an-toan">bài 15.3</a> mới bắt được trường hợp đó.</p>

<h3>Tiêu chí "port xong": chín phép thử, mỗi phép một bằng chứng</h3>
<p>"Pipeline bên mới xanh rồi" chưa phải port xong. Xanh chỉ nói đường thuận lợi chạy được. Các cửa chặn chỉ lộ ra khi bạn cố tình làm hỏng. <strong>Acceptance criteria</strong> (tiêu chí nghiệm thu) viết trước khi port:</p>
<table><thead><tr><th>Mã</th><th>Cách gây tình huống</th><th>Phải thấy</th></tr></thead><tbody>
<tr><td>T1</td><td>Mở yêu cầu gộp nhánh vào main.</td><td>Chỉ test chạy; registry không có ảnh mới.</td></tr>
<tr><td>T2</td><td>Sửa một test cho sai.</td><td>Không merge được (cần check bắt buộc, tầng 2).</td></tr>
<tr><td>T3</td><td>Merge một thay đổi tốt.</td><td>Một ảnh tag SHA; dừng chờ duyệt.</td></tr>
<tr><td>T4</td><td>Từ chối duyệt.</td><td>Production không đổi.</td></tr>
<tr><td>T5</td><td>Trên <code>main</code> của một repo tập riêng, cho bước dựng ảnh tự sinh một token giả vào ảnh (xem dưới bảng).</td><td>Quét đỏ; không có nút deploy.</td></tr>
<tr><td>T6</td><td>Trên VPS tập, cho riêng bản thử trả 404 ở <code>/api/phong</code> (xem dưới bảng).</td><td>Production về bản trước; pipeline đỏ.</td></tr>
<tr><td>T7</td><td>Merge hai lần sát nhau, duyệt cả hai.</td><td>Hai deploy không chồng nhau.</td></tr>
<tr><td>T8</td><td>Từ nhánh khác, sửa tệp pipeline để đọc khoá production.</td><td>Không lấy được khoá.</td></tr>
<tr><td>T9</td><td>Tìm trong toàn bộ log.</td><td>Không có khoá, token.</td></tr>
</tbody></table>
<p><strong>Gây T5 thế nào.</strong> <code>build</code> chỉ chạy khi <code>push</code>, và <code>push</code> chỉ nghe <code>main</code>: nhánh thử hay PR không bao giờ dựng hoặc quét ảnh. Có hai cách, đều trong repo tập riêng: làm ngay trên <code>main</code>, hoặc tạm thêm nhánh thử vào <code>on.push.branches</code> (xong thì gỡ). Token giả sinh ngay trong bước dựng, trước lệnh <code>docker build</code>, ghi vào một tệp dưới <code>src/</code> vì Dockerfile của LabFlow chép thư mục đó vào ảnh. Đừng commit token.</p>
<p><strong>Gây T6 thế nào.</strong> Không thể xoá route trong mã: job <code>test</code> chạy <code>ci/smoke.sh</code>, script này gọi <code>/api/phong</code>, nên bản mất route đỏ ngay ở <code>test</code> và không tới <code>deploy</code>. Lỗi phải chỉ xuất hiện trên máy đích, còn mã trong repo vẫn qua <code>test</code>:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Merge một thay đổi vô hại</span><span class="lz-d">VPS tập đã có sẵn một bản tốt. Pipeline dừng chờ duyệt.</span></div><div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Cấu hình máy đích</span><span class="lz-d">Chép SHA của lượt này. Cho máy chủ hoặc proxy trả 404 ở /api/phong chỉ khi đang chạy SHA đó.</span></div><div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Duyệt</span><span class="lz-d">Kiểm khói thấy 404, script deploy lại bản trước.</span></div><div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Đối chiếu</span><span class="lz-d">/api/phong lại trả 200, pipeline vẫn đỏ. Gỡ cấu hình thử.</span></div></div>
<p>Luật 404 phải gắn với riêng SHA thử. Nếu chặn route cho mọi bản thì sau khi quay lui kiểm khói vẫn hỏng, và bạn đang thử một tình huống khác.</p>
<p>T5, T6 và T8 làm trên repo tập, với khoá giả. Với T8, đừng trông vào việc che log: che chỉ giấu chuỗi y hệt (<a href="/courses/github-actions/learn?lessonSlug=ga-6-1-che-bi-mat">bài 6.1 của GitHub Actions</a>). Tiêu chí đạt là job <em>không được trao</em> khoá.</p>
<p>Ghi tiêu chí thành dữ liệu để máy chấm. Lưu <code>b91/tieu-chi.json</code>:</p>
<pre><code class="language-json">[
  { "ma": "T1", "ten": "PR xanh: không đẩy ảnh, không deploy", "mong": "chi-test" },
  { "ma": "T2", "ten": "PR có test đỏ: không merge được", "mong": "bi-chan" },
  { "ma": "T3", "ten": "main: một ảnh, tag SHA, dừng chờ duyệt", "mong": "cho-duyet" },
  { "ma": "T4", "ten": "từ chối duyệt: production không đổi", "mong": "khong-doi" },
  { "ma": "T5", "ten": "ảnh có bí mật giả: không tới được nút deploy", "mong": "bi-chan" },
  { "ma": "T6", "ten": "smoke hỏng: về bản trước, pipeline vẫn đỏ", "mong": "lui-va-do" },
  { "ma": "T7", "ten": "hai lần merge sát nhau: deploy không chồng nhau", "mong": "tuan-tu" },
  { "ma": "T8", "ten": "nhánh lạ: không lấy được khoá production", "mong": "khong-lay-duoc" },
  { "ma": "T9", "ten": "tìm trong log: không thấy khoá, token", "mong": "khong-thay" }
]</code></pre>
<p>Tệp <code>b91/ket-qua.json</code> dưới đây là <strong>dữ liệu giả định</strong>, điền tay để minh hoạ một bản port làm dở, không phải kết quả từ Jenkins thật:</p>
<pre><code class="language-json">{
  "T1": { "thay": "chi-test", "bangChung": "link run PR" },
  "T2": { "thay": "bi-chan", "bangChung": "ảnh chụp nút merge bị khoá" },
  "T3": { "thay": "cho-duyet", "bangChung": "link run + tên ảnh trong registry" },
  "T4": { "thay": "khong-doi", "bangChung": "" },
  "T5": { "thay": "bi-chan", "bangChung": "link run đỏ ở bước quét" },
  "T6": { "thay": "do-khong-lui", "bangChung": "log deploy" },
  "T7": { "thay": "tuan-tu", "bangChung": "hai link run kèm giờ bắt đầu" }
}</code></pre>
<p>Và bộ chấm <code>b91/06-nghiem-thu.mjs</code>:</p>
<pre><code class="language-javascript">// "Port xong" = mọi tiêu chí khớp VÀ có bằng chứng. Dùng: node 06-nghiem-thu.mjs [tệp-kết-quả]
import fs from 'node:fs';

const doc = (t) =&gt; JSON.parse(fs.readFileSync(new URL(t, import.meta.url), 'utf8'));
const tieuChi = doc('tieu-chi.json');
const kq = doc(process.argv[2] ?? 'ket-qua.json');
let dat = 0;
for (const c of tieuChi) {
  const k = kq[c.ma];
  let loi = '';
  if (!k) loi = 'chưa thử';
  else if (k.thay !== c.mong) loi = &#96;thấy "&#36;{k.thay}", cần "&#36;{c.mong}"&#96;;
  else if (!k.bangChung.trim()) loi = 'thiếu bằng chứng';
  if (!loi) dat += 1;
  console.log(&#96;&#36;{c.ma} &#36;{loi ? 'CHƯA' : 'ĐẠT '} &#36;{c.ten}&#36;{loi ? &#96; [&#36;{loi}]&#96; : ''}&#96;);
}
console.log(&#96;&#36;{dat}/&#36;{tieuChi.length} -&gt; &#36;{dat === tieuChi.length ? 'PORT XONG' : 'CHƯA XONG'}&#96;);</code></pre>
<div class="out">T1 ĐẠT  PR xanh: không đẩy ảnh, không deploy
T2 ĐẠT  PR có test đỏ: không merge được
T3 ĐẠT  main: một ảnh, tag SHA, dừng chờ duyệt
T4 CHƯA từ chối duyệt: production không đổi [thiếu bằng chứng]
T5 ĐẠT  ảnh có bí mật giả: không tới được nút deploy
T6 CHƯA smoke hỏng: về bản trước, pipeline vẫn đỏ [thấy "do-khong-lui", cần "lui-va-do"]
T7 ĐẠT  hai lần merge sát nhau: deploy không chồng nhau
T8 CHƯA nhánh lạ: không lấy được khoá production [chưa thử]
T9 CHƯA tìm trong log: không thấy khoá, token [chưa thử]
5/9 -&gt; CHƯA XONG</div>
<p>T4 thấy đúng nhưng không có bằng chứng nên vẫn CHƯA. T6 cho thấy loại lỗi hay gặp nhất khi port: pipeline biết đỏ nhưng quên quay lui. Khi làm bài 9.2 và 9.3, mỗi nền một tệp kết quả riêng.</p>

<h3>Port trước, cải tiến sau</h3>
<p>Bản gốc chưa hoàn hảo. Đọc kỹ sẽ thấy các lỗ sau:</p>
<ul>
<li>Ảnh được đẩy lên registry <em>trước</em> khi quét. Ảnh có bí mật đã nằm trên kho: phải xoá ảnh và đổi bí mật đó.</li>
<li>Không bật thử ảnh trước khi đẩy. Ngày 18/08/2026, cuongthai.com từng dựng xanh, đẩy xanh, tráo xanh rồi backend khởi động lại liên tục, API trả 502 khoảng bảy phút. Bài <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-1-registry">8.1</a> thêm bước bật thử.</li>
<li>Kiểm khói không so phiên bản.</li>
<li><code>actions/checkout</code> đã ghim SHA, còn ảnh <code>node:…-bookworm</code> mới ghim tới bản chính.</li>
</ul>
<p>Hãy ghi chúng thành việc riêng. <strong>Một merge request chỉ port, không cải tiến.</strong> Nếu vừa đổi nền vừa đổi hành vi, lúc có khác biệt bạn không biết do đâu. Giống chuyển nhà: dọn xong rồi hãy sơn lại tủ.</p>
<p><strong>Chạy song song khi chuyển:</strong> trong giai đoạn đối chiếu, chỉ <em>một</em> nền được giữ khoá production. Nền mới deploy vào môi trường tập. Nếu cả hai cùng deploy thật, bạn tự tạo ra cuộc đua. cuongthai.com đã trả giá cho đúng hình dạng đó: ngày 03/07/2026 hai quy trình deploy tự chạy đua nhau làm feed trả lỗi 500, và 06/07/2026 lại đua, container backend chết với <code>Exited (137)</code>.</p>

<h3>Góc kẻ xấu: danh sách kiểm kê cũng là danh sách mục tiêu</h3>
<p>Mỗi dòng <code>action</code>, <code>bí mật</code> trong kết quả chạy thử 2 là một chỗ kẻ tấn công nhắm tới. Hai sự cố thật:</p>
<ul>
<li><strong>tj-actions/changed-files, 03/2025</strong> (CVE-2025-30066): một action phổ biến bị chèn mã làm lộ bí mật trong log CI. Bài học: ghim action bằng SHA.</li>
<li><strong>Codecov, 2021</strong>: script Bash Uploader bị sửa để gửi biến môi trường của CI ra ngoài, khách hàng phải đổi toàn bộ bí mật CI. Bài học: script tải từ internet là một phần chuỗi cung ứng.</li>
</ul>
<p>Port là lúc rủi ro tăng: bạn phải tìm "thứ thay thế action" và dễ vơ đại một plugin Jenkins hay một <code>include</code> từ dự án lạ. Quy tắc: mỗi thứ bên ngoài thêm vào bản port phải có tên người duyệt và phiên bản ghim.</p>

<h3>Nếu… thì sao?</h3>
<ul>
<li><strong>Nếu nền mới không có tính năng tương đương?</strong> Ghi vào bảng là "không tương đương", nêu cách bù (một nhóm quyền hẹp, một script khoá trên máy chủ) và để khách hàng quyết. Đừng im lặng bỏ.</li>
<li><strong>Nếu không ai biết bản gốc đang bật luật gì?</strong> Đó là việc đầu tiên phải hỏi, vì người có quyền admin mới xem được cài đặt.</li>
<li><strong>Nếu máy build Jenkins dùng chung, không sạch?</strong> Tệp khoá SSH phải được xoá ở khối <code>post</code>. Bản gốc không cần bước này nên bạn rất dễ quên.</li>
<li><strong>Nếu job chạy trong container mà <code>scan.sh</code> gọi <code>docker run -v</code>?</strong> Đường dẫn gắn vào được tính theo máy chạy Docker daemon, không phải theo container của job. Trên agent Docker hay Docker-in-Docker, hãy thử bước quét sớm.</li>
</ul>

<h3>Chạy trên GitHub của bạn (tuỳ chọn)</h3>
<p>Cần một repo GitHub công khai để tập. Thứ tự quan trọng: đẩy <code>main</code> hiện tại trước, tạo environment <code>production</code> có người duyệt (Settings → Environments), rồi mới merge tệp mới. Trong environment đó, đặt thêm luật nhánh chỉ cho <code>main</code>; hai bí mật <code>DEPLOY_SSH_KEY</code>, <code>DEPLOY_KNOWN_HOSTS</code> là bí mật <em>của environment</em>, còn <code>DEPLOY_HOST</code>, <code>APP_URL</code> là biến (variables).</p>
<pre><code class="language-bash"># trong jgc-lab/labflow
git remote add github git@github.com:&lt;tai-khoan&gt;/labflow.git
git push github main
git switch -c ci/ban-goc
mkdir -p .github/workflows
cp ../b91/release.yml .github/workflows/release.yml
cp ../b91/ci/scan.sh ../b91/ci/deploy.sh ci/
git add .github/workflows/release.yml ci
git update-index --chmod=+x ci/scan.sh ci/deploy.sh
git commit -m "ci: pipeline goc release.yml"
git push -u github ci/ban-goc</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không dùng Docker và không đẩy lên GitHub) — trên máy bạn, cần thấy:</strong> khi mở pull request, <code>release</code> chạy hai nhánh <code>test</code>, còn <code>build</code>, <code>scan</code>, <code>deploy</code> hiện là bị bỏ qua. Sau khi merge, ba job đầu chạy rồi <code>deploy</code> dừng ở trạng thái chờ duyệt. Chưa có VPS thì sau khi duyệt, <code>deploy</code> đỏ vì thiếu biến, đó là kết quả đúng. <strong>Đạt khi:</strong> bạn ghi được link run cho T1 và T3.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Việc port có một phiếu việc riêng, kèm bảng kiểm kê và tiêu chí nghiệm thu được người chủ pipeline cũ đọc qua.</li>
<li><code>Jenkinsfile</code> và <code>.gitlab-ci.yml</code> mới nằm trong repo và được review như mã. Quyền duyệt và bí mật được người có quyền cấu hình, có ghi lại.</li>
<li>Hai nền chạy song song một thời gian; nền cũ chỉ tắt sau khi mọi tiêu chí đạt.</li>
<li>Intern thường được giao phần kiểm kê, chạy các phép thử T1–T9 và gom bằng chứng. Đây là việc làm được ngay tuần đầu và dạy bạn rất nhiều về dự án.</li>
</ul>

<h3>Với cuongthai.com thì sao?</h3>
<p>Hiện GitHub Actions ở cuongthai.com không deploy; nó chạy các việc kiểm như lint (soát lỗi viết mã), typecheck (kiểm kiểu dữ liệu) và job dọn đĩa VPS hằng tuần. Ảnh được dựng ở máy nhà, VPS kéo về và tráo, bằng script <code>deploy-nha.sh</code>; sau đó có smoke test coi 404 là hỏng. Bảng kiểm kê vẫn dùng được: script đó cũng có tầng ngầm định (máy nhà đã đăng nhập registry, có sẵn khoá SSH). Một người, một VPS, một script thì <strong>chưa cần</strong> port sang Jenkins hay GitLab. Đáng làm khi có nhiều người cùng phát hành, cần cửa duyệt có ghi tên, hoặc khách hàng bắt buộc nền tảng.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/Fresher) "Được giao chuyển pipeline từ GitHub Actions sang Jenkins, bạn làm gì đầu tiên?"</strong><br>Trả lời mẫu: đọc bản gốc và lập bảng kiểm kê gồm phần trong tệp, phần trong cài đặt và hành vi ngầm; chốt tiêu chí nghiệm thu rồi mới viết. Đào sâu: "Vì sao không dịch luôn cho nhanh?" Vì người duyệt và quyền không nằm trong tệp. Lỗi hay gặp: chỉ kể cú pháp YAML sang Groovy.</p>
<p><strong>2. (Intern/Fresher) "Làm sao để pull request không đẩy ảnh lên registry?"</strong><br>Trả lời mẫu: job <code>build</code> có <code>if: github.event_name == 'push'</code>, và trigger push chỉ nghe main; <code>scan</code>, <code>deploy</code> bị bỏ qua theo vì <code>needs</code>. Đào sâu: "Vì sao <code>scan</code> không cần <code>if</code>?" Job bị bỏ qua kéo theo job cần nó. Lỗi hay gặp: nghĩ job không có <code>if</code> thì luôn chạy.</p>
<p><strong>3. (1–2 năm) "Làm sao chứng minh bản port đúng?"</strong><br>Trả lời mẫu: chạy cùng một bộ tình huống trên hai nền, gồm cả tình huống cố tình làm hỏng, và lưu bằng chứng. Đào sâu: "Vì sao một lượt xanh chưa đủ?" Lượt xanh không đi qua cửa chặn nào. Lỗi hay gặp: "so thời gian chạy và thấy cả hai xanh".</p>
<p><strong>4. (3+ năm) "Chuyển nền cho một hệ đang chạy, bạn tránh deploy hai lần và có đường lùi thế nào?"</strong><br>Trả lời mẫu: một nền giữ khoá production tại một thời điểm; khoá chống chồng đặt ở máy chủ; nền mới tập trên staging (môi trường chạy thử); chuyển bằng cách chuyển khoá, và giữ cấu hình cũ để chuyển ngược. Đào sâu: "Vì sao khoá ở máy chủ?" Khoá của một nền CI không nhìn thấy nền kia. Lỗi hay gặp: tin rằng <code>concurrency</code> của GitHub chặn được Jenkins.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol><li>Tạo <code>jgc-lab/b91</code> với <code>release.yml</code>, bốn script trong <code>ci/</code> và các chương trình của bài; chạy <code>node 01-soat.mjs</code>.</li><li>Chạy <code>node 02-kiem-ke.mjs</code>. Chép kết quả ra tệp <code>kiem-ke.md</code>, thêm một cột "bên Jenkins/GitLab chưa biết".</li><li>Trong <code>release.yml</code>, xoá dòng <code>if: github.event_name == 'push'</code>, chạy <code>node 03-mo-phong.mjs</code>, xem dòng pull request đổi thế nào, rồi trả lại.</li><li>Chạy <code>node 06-nghiem-thu.mjs</code>, sửa <code>ket-qua.json</code> cho T4 có bằng chứng và chạy lại.</li></ol><p><strong>Đạt khi:</strong> ở bước 3, dòng "PR vào main, test xanh" in <code>build=ok  scan=ok  deploy=ok</code> (bạn vừa thấy: mất một dòng thì pull request đi được tới bước deploy, chỉ còn cổng duyệt chặn); ở bước 4 bộ chấm in <code>6/9 -> CHƯA XONG</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid"><div class="kv"><span class="k">Port (chuyển nền)</span><span class="v">Đổi nền tảng mà giữ nguyên hành vi.</span></div><div class="kv"><span class="k">Reference pipeline (pipeline gốc)</span><span class="v">Bản đang chạy, dùng làm chuẩn để so.</span></div><div class="kv"><span class="k">Inventory (bảng kiểm kê)</span><span class="v">Danh sách mọi khái niệm, cài đặt và hành vi phải chuyển.</span></div><div class="kv"><span class="k">Acceptance criteria (tiêu chí nghiệm thu)</span><span class="v">Điều phải thấy, viết trước, kiểm được.</span></div><div class="kv"><span class="k">Environment (môi trường triển khai)</span><span class="v">Đích deploy có tên, mang người duyệt và bí mật riêng.</span></div><div class="kv"><span class="k">Matrix (ma trận)</span><span class="v">Một job nhân thành nhiều bản theo tham số.</span></div><div class="kv"><span class="k">Concurrency (giới hạn chạy cùng lúc)</span><span class="v">Nhóm quyết định lượt nào đợi, lượt nào bị huỷ.</span></div></div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Pipeline gốc của chương 9: test hai phiên bản Node, một ảnh tag SHA, quét, duyệt, deploy có kiểm khói và quay lui.</li>
<li>Thứ phải port có ba tầng: trong tệp, trong cài đặt, và hành vi ngầm định.</li>
<li>Logic đặt trong <code>ci/*.sh</code> với mã thoát rõ ràng thì đổi nền không phải viết lại.</li>
<li>Port xong khi chín phép thử đều khớp và đều có bằng chứng, không phải khi pipeline xanh.</li>
<li>Port trước, cải tiến sau; mỗi lúc chỉ một nền giữ khoá production.</li>
</ul>

<a class="link-card" href="https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">GitHub — Deployments and environments</span><span class="lc-sub">Người duyệt, bí mật của environment và gói nào dùng được.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/migration/github_actions/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">GitLab — Migrate from GitHub Actions</span><span class="lc-sub">Đọc trước bài 9.3: đối chiếu khái niệm theo tài liệu chính thức.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/syntax/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline syntax</span><span class="lc-sub">Đọc trước bài 9.2: matrix, when, input, post, options.</span></span>
</a>
<a class="link-card" href="https://github.com/rhysd/actionlint" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">actionlint</span><span class="lc-sub">Soát tệp workflow trước khi coi nó là bản chuẩn.</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">gitleaks</span><span class="lc-sub">Lệnh dir, --redact và --exit-code dùng trong ci/scan.sh.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">
  <span class="lc-ico">🕵️</span>
  <span class="lc-body"><span class="lc-title">GitHub Advisory — tj-actions/changed-files</span><span class="lc-sub">Vì sao thứ bên ngoài trong pipeline phải được ghim.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Codecov — Security update</span><span class="lc-sub">Một script tải trong CI đã lấy biến môi trường ra sao.</span></span>
</a>
</div>
`,
    },
    {
      title: "9.2 — Porting to a Jenkinsfile, step by step|||9.2 — Port sang Jenkinsfile, từng bước",
      slug: "jgc-9-2-sang-jenkins",
      type: "LESSON",
      isFreePreview: true,
      description: "Port pipeline phát hành LabFlow sang Jenkins: trigger multibranch, matrix, credentials, job deploy riêng với input và lock, rồi so kết quả hai bên bằng phép thử có bằng chứng.",
      content: `${SL('jgc-09-2')}
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.2 · Porting to Jenkins</span>
<h2>Porting to Jenkins is not translating YAML line by line: you rebuild what GitHub used to do for you</h2>
<p class="lead">This lesson moves the <code>release.yml</code> of <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-1-ban-goc">lesson 9.1</a> to Jenkins step by step: triggers, matrix, secrets, the production environment and manual approval with <code>input</code>. You finish with two Jenkinsfiles, a list of what Jenkins has no ready equivalent for, and a way to compare both sides.</p>
<p><strong>You need:</strong> the lab from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a> (agent <code>agent1</code>), Docker for the agent from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-1-docker-agent">lesson 3.1</a>, and the <code>jgc-lab/b91</code> folder from lesson 9.1. On your machine: Node 22 or later, git, bash, <code>dash</code> (a small shell, shipped with macOS and Ubuntu), <code>shellcheck</code> (shell script linter) and <code>gitleaks</code> (secret finder). Port <code>20401</code> must be free. On Windows, work inside WSL.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-15-1-ci-cho-pr">GitHub Actions 15.1 — CI for pull requests</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-15-3-deploy-an-toan">15.3 — Safe deploys</a> and <a href="/courses/github-actions/learn?lessonSlug=ga-9-4-moi-truong">9.4 — Environments</a>: a PR only runs tests, <code>main</code> builds one image tagged with the commit SHA, deploy waits for a reviewer, and a failure rolls back. This lesson keeps that behaviour and only discusses how to get it on Jenkins.</p></div>

<h3>From a serviced apartment to a self-built house</h3>
<p><strong>Analogy:</strong> GitHub Actions is a serviced apartment: cleaning, a guard and a safe come with it. Jenkins is a house you build: you can build anything, but nobody cleans unless you assign someone. Porting (changing platform while keeping behaviour) means finding every service that used to happen silently.</p>
<p><strong>A hypothetical internship scene:</strong> your ticket says "move the LabFlow pipeline to the client's Jenkins". In week one you do not need production access. You can already write the Jenkinsfile, check it statically and run the tests on a practice repo.</p>
<p>The result is <strong>two</strong> pipelines, not one. Step 5 explains why.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">CI job</span><span class="lz-t">test → build → scan</span><span class="lz-d">Jenkinsfile, runs for PRs and main. Holds no production key.</span></div><div class="lz-step"><span class="lz-k">job call</span><span class="lz-t">build job: …deploy-prod</span><span class="lz-d">Passes one string across: the commit SHA.</span></div><div class="lz-step"><span class="lz-k">Deploy job</span><span class="lz-t">check SHA → approve → deploy</span><span class="lz-d">Jenkinsfile.deploy read from main. The SSH key credential is granted to this job only; the machine running it is another matter (step 5, point 4).</span></div><div class="lz-step"><span class="lz-k">VPS</span><span class="lz-t">deploy sha</span><span class="lz-d">Same ci/deploy.sh: smoke test, rollback.</span></div></div>
<table><thead><tr><th>In release.yml</th><th>In Jenkins</th><th>How equivalent</th></tr></thead><tbody>
<tr><td><code>on: pull_request, push</code></td><td>Multibranch Pipeline + <code>when</code></td><td>Partly lives in job configuration</td></tr>
<tr><td><code>concurrency</code> cancelling old PR runs</td><td><code>milestone</code></td><td>Close</td></tr>
<tr><td><code>strategy.matrix</code></td><td><code>matrix</code> + <code>failFast true</code></td><td>Built in</td></tr>
<tr><td><code>container:</code></td><td><code>agent { docker }</code></td><td>Available (Docker Pipeline plugin)</td></tr>
<tr><td><code>needs</code></td><td>Stage order; a red stage stops the rest</td><td>Built in</td></tr>
<tr><td><code>secrets.GITHUB_TOKEN</code></td><td>A token you create and store as a credential</td><td>Do it yourself</td></tr>
<tr><td><code>environment: production</code></td><td>Separate job in a separate folder + <code>input</code></td><td>Assemble it yourself</td></tr>
<tr><td><code>concurrency: production</code></td><td><code>lock</code> (Lockable Resources plugin)</td><td>Close</td></tr>
<tr><td><code>GITHUB_SHA</code></td><td><code>GIT_COMMIT</code></td><td>Same on push; differs on PRs</td></tr>
<tr><td><code>RUNNER_TEMP</code></td><td><code>WORKSPACE_TMP</code></td><td>Close, but the machine is not wiped</td></tr>
</tbody></table>
<p><strong>Controller</strong> (the Jenkins coordinator), <strong>agent</strong> (the worker machine) and <strong>executor</strong> (a run slot on an agent) were covered in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-2-controller-agent">lesson 1.2</a>.</p>

<h3>Prepare the b92 folder</h3>
<p>From <code>jgc-lab</code>. The scripts in <code>ci/</code> travel unchanged:</p>
<pre><code class="language-bash">mkdir b92
cp -R b91/ci b91/release.yml b92/
cp -R labflow/src labflow/test b92/
cd b92
node ../b91/03-mo-phong.mjs > goc.txt   <span class="tok-comment"># "behaviour snapshot" of the original</span></code></pre>

<h3>Step 1: do not paste a run: block into sh</h3>
<p>The quickest translation is copying the <code>build</code> job's <code>run:</code> block into an <code>sh</code> step (Jenkins's shell step). But GitHub runs that block with <code>bash</code>, while Jenkins <code>sh</code> uses the machine's default shell. On Debian and Ubuntu, <code>/bin/sh</code> is <code>dash</code>. Save as <code>01-shell.mjs</code>:</p>
<pre><code class="language-javascript">// What if the build job's run: block is pasted into sh? (shellcheck and dash really run)
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import yaml from 'js-yaml';

const wf = yaml.load(fs.readFileSync('release.yml', 'utf8'));
const khoi = wf.jobs.build.steps.find((s) =&gt; s.run).run;
fs.writeFileSync('dan-nguyen.sh', &#96;#!/bin/sh&#92;n&#36;{khoi}&#96;);

const sc = spawnSync('shellcheck', ['-f', 'gcc', 'dan-nguyen.sh'], { encoding: 'utf8' });
console.log(&#96;shellcheck (coi là sh) -&gt; mã &#36;{sc.status}&#96;);
console.log(sc.stdout.trim());

const dong = khoi.split('&#92;n').find((d) =&gt; d.startsWith('image='));
console.log(&#96;&#92;nchạy riêng dòng: &#36;{dong}&#96;);
const env = { PATH: process.env.PATH, GITHUB_REPOSITORY: 'An/LabFlow', GITHUB_SHA: 'abc1234' };
const r = spawnSync('dash', ['-e', '-c', &#96;&#36;{dong}&#92;necho "$image"&#96;], { env, encoding: 'utf8' });
console.log(&#96;dash -&gt; mã &#36;{r.status}: &#36;{(r.stderr || r.stdout).trim()}&#96;);
fs.rmSync('dan-nguyen.sh');</code></pre>
<p>Run <code>node 01-shell.mjs</code> (really run on the authoring machine: macOS arm64, Node 26.8.1, shellcheck 0.11.0; messages printed by the programs are in Vietnamese):</p>
<div class="out">shellcheck (coi là sh) -&gt; mã 1
dan-nguyen.sh:3:16: warning: In POSIX sh, case modification is undefined. [SC3059]

chạy riêng dòng: image="ghcr.io/&#36;{GITHUB_REPOSITORY,,}:$GITHUB_SHA"
dash -&gt; mã 2: dash: 1: Bad substitution</div>
<p><code>&#36;{VAR,,}</code> (lower-casing) is bash-only. The port here writes the lower-case image name straight into <code>IMAGE_REPO</code>. One more difference: per the <code>sh</code> step documentation, the default shell runs with <code>-xe</code>, so it <strong>prints every command to the log</strong>. A block that touches secrets starts with <code>set +x</code>.</p>

<h3>Step 2: triggers, half of them outside the Jenkinsfile</h3>
<p>The original <strong>trigger</strong> is four lines under <code>on:</code>. In Jenkins, which event creates a run is decided by the <strong>Multibranch Pipeline</strong> configuration (a job that creates a child job per branch and pull request); see <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-4-trigger">lesson 2.4</a>. Write that configuration into a file in the repo so it can be reviewed. Jenkins does not read this file; it is a <em>record</em> of the boxes you ticked, and the input of the simulation. Save <code>cau-hinh-job.json</code> (job configuration):</p>
<pre><code class="language-json">{
  "loaiJob": "multibranch",
  "locTen": "main PR-*",
  "chienLuocPR": "Merging the pull request with the current target branch revision"
}</code></pre>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">A branch source that knows pull requests</div><div class="lz-nsub">GitHub Branch Source plugin (GitLab Branch Source for GitLab). A plain "Git" source only sees branches, so when changeRequest is never true.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">PR strategy: merge with the target</div><div class="lz-nsub">Pick "Merging the pull request with the current target branch revision", not "The current pull request revision".</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Name filter: main PR-*</div><div class="lz-nsub">Behaviour "Filter by name (with wildcards)". It matches the name of the branch or PR (PR-7; MR-7 on GitLab), not the target branch.</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Tell Jenkins something changed</div><div class="lz-nsub">Webhook (an HTTP call announcing an event). A Jenkins on localhost cannot receive it, so set periodic scanning on the job.</div></div></div></div>
<p>A pull request into a branch other than <code>main</code> still passes the name filter. That is why the <code>test</code> stage adds <code>changeRequest target: 'main'</code>, matching the scope of <code>pull_request: branches: [main]</code>.</p>
<p>For a public repo, check one more box: <strong>trust</strong> for PRs from forks (someone else's copy of the repo). The plugin's help says that for an untrusted PR the Jenkinsfile is taken from the target branch, so a stranger cannot edit it to remove protections. Do not choose "Everyone". Isolating unknown builds is in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-3-bao-mat-agent">lesson 3.3</a>.</p>
<p><strong>Why test the merge commit?</strong> Lesson 9.1 promised to build this case. Save <code>05-commit-gop.mjs</code>:</p>
<pre><code class="language-javascript">// Why a PR must test the MERGE commit: both sides green, merged result red. git and node --test really run.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';

const kho = fs.mkdtempSync(path.join(os.tmpdir(), 'jgc92-'));
const git = (...a) =&gt; execFileSync('git', ['-C', kho, '-c', 'user.name=An',
  '-c', 'user.email=an@example.com', ...a], { encoding: 'utf8' });
const ghi = (ten, noiDung) =&gt; fs.writeFileSync(path.join(kho, ten), noiDung);
const luu = (tin) =&gt; { git('add', '-A'); git('commit', '-qm', tin); };
const thu = (nhan) =&gt; {
  const r = spawnSync('node', ['--test'], { cwd: kho, encoding: 'utf8' });
  console.log(&#96;&#36;{nhan.padEnd(34)} node --test -&gt; mã &#36;{r.status}&#96;);
  return r;
};
const testGoi = (tep, ham) =&gt; &#96;import { test } from 'node:test';
import assert from 'node:assert/strict';
import { goi } from './&#36;{tep}';
test('&#36;{ham}', () =&gt; assert.equal(goi(), 'A1'));
&#96;;

try {
  execFileSync('git', ['init', '-q', '-b', 'main', kho]);
  ghi('phong.mjs', "export const timPhong = () =&gt; 'A1';&#92;n");
  luu('goc');

  git('switch', '-qc', 'feature');
  ghi('bao-cao.mjs', "import { timPhong } from './phong.mjs';&#92;nexport const goi = () =&gt; timPhong();&#92;n");
  ghi('bao-cao.test.mjs', testGoi('bao-cao.mjs', 'bao cao'));
  luu('them bao cao');
  thu('đầu nhánh feature');

  git('switch', '-q', 'main');
  ghi('phong.mjs', "export const timPhongTrong = () =&gt; 'A1';&#92;n");
  ghi('lich.mjs', "import { timPhongTrong } from './phong.mjs';&#92;nexport const goi = () =&gt; timPhongTrong();&#92;n");
  ghi('lich.test.mjs', testGoi('lich.mjs', 'lich'));
  luu('doi ten ham');
  thu('main');

  git('switch', '-qc', 'gop-thu');
  git('merge', '-q', '--no-edit', 'feature');
  const r = thu('commit gộp thử (không xung đột)');
  console.log((r.stdout.split('&#92;n').find((d) =&gt; d.includes('SyntaxError')) ?? '').trim());
} finally {
  fs.rmSync(kho, { recursive: true, force: true });
}</code></pre>
<div class="out">đầu nhánh feature                  node --test -&gt; mã 0
main                               node --test -&gt; mã 0
commit gộp thử (không xung đột)    node --test -&gt; mã 1
SyntaxError: The requested module './phong.mjs' does not provide an export named 'timPhong'</div>
<p>Both sides are green and Git reports no conflict, yet the merged result breaks. Choosing "head" (branch tip only) silently removes this layer.</p>

<h3>The CI job's Jenkinsfile</h3>
<p>All of <code>release.yml</code> except the <code>deploy</code> job. Save as <code>Jenkinsfile</code> and change <code>ten-cua-ban</code> ("your name") to your GitHub name in lower case:</p>
<pre><code class="language-java">// LabFlow CI, ported from release.yml (lesson 9.1). Job: Multibranch Pipeline.
pipeline {
  agent none
  environment {
    IMAGE_REPO = 'ghcr.io/ten-cua-ban/labflow'
  }
  stages {
    stage('huy-pr-cu') {
      when { changeRequest() }
      steps {
        script {
          def so = env.BUILD_NUMBER as int
          if (so &gt; 1) {
            milestone(so - 1)
          }
          milestone(so)
        }
      }
    }
    stage('test') {
      when {
        anyOf {
          branch 'main'
          changeRequest target: 'main'
        }
      }
      failFast true
      matrix {
        axes {
          axis {
            name 'NODE'
            values '22', '24'
          }
        }
        agent {
          docker {
            image "node:&#36;{NODE}-bookworm"
            label 'docker'
          }
        }
        options {
          timeout(time: 10, unit: 'MINUTES')
        }
        stages {
          stage('chay-test') {
            steps {
              sh './ci/test.sh'
              sh './ci/smoke.sh'
            }
          }
        }
      }
    }
    stage('build') {
      when {
        beforeAgent true
        branch 'main'
      }
      agent { label 'docker' }
      options { timeout(time: 15, unit: 'MINUTES') }
      steps {
        script {
          env.SHA = env.GIT_COMMIT
        }
        withCredentials([usernamePassword(credentialsId: 'ghcr-push',
            usernameVariable: 'GHCR_USER', passwordVariable: 'TOKEN')]) {
          sh '''
            set +x
            export DOCKER_CONFIG="$WORKSPACE_TMP/docker"
            trap 'rm -rf "$DOCKER_CONFIG"' EXIT
            echo "$TOKEN" | docker login ghcr.io -u "$GHCR_USER" --password-stdin
            image="$IMAGE_REPO:$SHA"
            docker build -t "$image" .
            docker push "$image"
          '''
        }
      }
    }
    stage('scan') {
      when {
        beforeAgent true
        branch 'main'
      }
      agent { label 'docker' }
      options { timeout(time: 10, unit: 'MINUTES') }
      steps {
        withCredentials([usernamePassword(credentialsId: 'ghcr-read',
            usernameVariable: 'GHCR_USER', passwordVariable: 'TOKEN')]) {
          sh '''
            set +x
            export DOCKER_CONFIG="$WORKSPACE_TMP/docker"
            export TMPDIR="$WORKSPACE_TMP"
            mkdir -p "$TMPDIR"
            trap 'rm -rf "$DOCKER_CONFIG"' EXIT
            echo "$TOKEN" | docker login ghcr.io -u "$GHCR_USER" --password-stdin
            ./ci/scan.sh "$IMAGE_REPO:$SHA"
          '''
        }
      }
    }
    stage('deploy') {
      when { branch 'main' }
      steps {
        build job: '/labflow-deploy/deploy-prod',
              parameters: [string(name: 'SHA', value: env.SHA)]
      }
    }
  }
}</code></pre>
<p>(Not run in this lesson: the authoring machine has no Jenkins. Check the syntax with the linter from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-1-cau-truc">lesson 2.1</a> before committing.)</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">agent none</span><span class="lz-v">No shared machine held; each stage asks for what it needs.</span></div><div class="lz-layer"><span class="lz-k">huy-pr-cu</span><span class="lz-v">PRs only ("cancel old PR runs"): a newer run passing the milestone aborts older runs of the same PR.</span></div><div class="lz-layer"><span class="lz-k">test (matrix)</span><span class="lz-v">Two cells, Node 22 and 24, one container each.</span></div><div class="lz-layer"><span class="lz-k">build, scan</span><span class="lz-v">main only. beforeAgent true: check the condition before asking for a machine.</span></div><div class="lz-layer"><span class="lz-k">deploy</span><span class="lz-v">No SSH at all; it calls the deploy job and waits for the result.</span></div></div>
<p>The <code>milestone</code> step (a checkpoint an older run may not pass after a newer one) replaces PR <code>cancel-in-progress</code>. Its documentation says that when a build passes a milestone, any older build that passed the previous milestone but not this one is aborted. Here each run numbers its milestone with its build number. We avoid <code>disableConcurrentBuilds(abortPrevious: true)</code> at the top of the file, because it would also abort a <code>main</code> run that is deploying (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-2-dieu-kien">lesson 2.2</a>).</p>
<p><strong>Why two calls, <code>milestone(so - 1)</code> then <code>milestone(so)</code>?</strong> <code>so</code> is the build number. Say run #1 of a PR is still testing when you push another commit, which starts run #2:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Run #1</span><span class="lz-t">milestone(1)</span><span class="lz-d">so = 1, so there is no milestone 0. #1 passes milestone 1 and moves on to test.</span></div><div class="lz-step"><span class="lz-k">Run #2, first call</span><span class="lz-t">milestone(1)</span><span class="lz-d">"Line up on the same mark": #2 passes the milestone #1 already passed. Nothing happens to #1 yet.</span></div><div class="lz-step"><span class="lz-k">Run #2, second call</span><span class="lz-t">milestone(2)</span><span class="lz-d">#2 passes milestone 2. #1 has passed milestone 1 but not 2.</span></div><div class="lz-step"><span class="lz-k">Result</span><span class="lz-t">#1 is aborted</span><span class="lz-d">Only #2 carries on.</span></div></div>
<p>The two calls match the rule quoted above word for word: when a newer run passes a milestone, an older run that passed the previous one but not this one is aborted. The plugin source (master branch) shows that an older run sitting at a lower milestone is aborted even without the first call; the lesson keeps both calls to stay with the documented wording. One more constraint: <strong>within a single run, milestone numbers must increase</strong>. Calling <code>milestone(2)</code> and then <code>milestone(2)</code> or <code>milestone(1)</code> makes the step fail with "Invalid ordinal" and breaks that run.</p>
<p>Give the agent the extra labels <code>docker</code> and <code>deploy</code>: Manage Jenkins → Nodes → <code>agent1</code> → Labels: <code>linux docker deploy</code>.</p>

<h3>Step 3: matrix, fail-fast and time limits</h3>
<p><code>matrix</code> was covered in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-3-song-song">lesson 2.3</a>. When porting, remember three differences:</p>
<ul>
<li>GitHub defaults to <code>fail-fast: true</code>. Jenkins lets all cells finish by default, so write <code>failFast true</code> on the stage that contains <code>matrix</code>.</li>
<li>GitHub gives each cell a fresh machine. Your lab's <code>agent1</code> has one executor, so the two cells <strong>queue</strong>. Same result, different duration.</li>
<li>Stage <code>options</code> are applied <em>before</em> the agent is requested, so the <code>timeout</code> clock includes waiting for a machine. GitHub's <code>timeout-minutes</code> counts the time the job runs.</li>
</ul>

<h3>Step 4: secrets, and what the machine will not clean for you</h3>
<p>A <strong>credential</strong> (login data stored by Jenkins) was covered in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-2-credentials">lesson 4.2</a>. Porting adds one job: <code>GITHUB_TOKEN</code> does not exist outside GitHub Actions. Per the GHCR (GitHub's image registry) documentation, logging in from outside needs a <strong>classic personal access token</strong>. Create two and store them in a <strong>folder</strong> (a container of jobs) named <code>labflow-ci</code>:</p>
<table><thead><tr><th>Credential ID</th><th>Kind</th><th>Permission</th><th>Folder</th></tr></thead><tbody>
<tr><td><code>ghcr-push</code></td><td>Username with password</td><td><code>write:packages</code></td><td><code>labflow-ci</code></td></tr>
<tr><td><code>ghcr-read</code></td><td>Username with password</td><td><code>read:packages</code></td><td><code>labflow-ci</code></td></tr>
<tr><td><code>labflow-vps-key</code></td><td>SSH Username with private key</td><td>may only run <code>deploy &lt;sha&gt;</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-3-deploy-vps">lesson 8.3</a>)</td><td><code>labflow-deploy</code></td></tr>
<tr><td><code>labflow-known-hosts</code></td><td>Secret file</td><td>server fingerprint</td><td><code>labflow-deploy</code></td></tr>
</tbody></table>
<p>A person's token expires and is tied to that person's account. Record the expiry date and the owner; <code>GITHUB_TOKEN</code> used to take care of that.</p>
<p>The two <code>sh</code> blocks have three points worth reading closely, because the original never had to care:</p>
<ul>
<li><code>DOCKER_CONFIG="$WORKSPACE_TMP/docker"</code> and <code>trap … EXIT</code>: <code>docker login</code> writes login data to disk. A GitHub machine is thrown away after the job; your agent stays. We write into the build's temp folder and delete it.</li>
<li><code>sh '''…'''</code> uses <strong>single quotes</strong>: the shell expands variables, and Groovy does not paste secrets into the command string (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-3-ro-ri">lesson 4.3</a>).</li>
<li><code>TMPDIR="$WORKSPACE_TMP"</code>: this line prevents a dangerous bug, explained next.</li>
</ul>
<p><code>ci/scan.sh</code> copies <code>/app</code> to a temp folder, then runs <code>docker run -v folder:/quet</code>. In lab 3.1 the Docker daemon (the process doing Docker's real work) lives in the <code>dind</code> container, not on the agent. The path on the left of <code>-v</code> is resolved <strong>on the daemon's machine</strong>. The two share only <code>/home/jenkins/agent</code>. If the temp folder sits in the agent's <code>/tmp</code>, the daemon cannot see it and mounts an empty folder. What does a scanner do with an empty folder? Save <code>06-quet-rong.mjs</code>:</p>
<pre><code class="language-javascript">// Falsely green scan gate: if the Docker daemon cannot see the folder, the scanner gets an EMPTY one.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';

const tam = path.resolve('tam-quet');
fs.rmSync(tam, { recursive: true, force: true });
fs.mkdirSync(&#96;&#36;{tam}/co-bi-mat&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{tam}/rong&#96;);
const chu = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
const gia = ['ghp', Array.from(crypto.randomBytes(36), (b) =&gt; chu[b % chu.length]).join('')].join('_');
fs.writeFileSync(&#96;&#36;{tam}/co-bi-mat/cau-hinh.js&#96;, &#96;export const token = '&#36;{gia}';&#92;n&#96;);
try {
  for (const [nhan, thuMuc] of [['thư mục có token giả', 'co-bi-mat'], ['thư mục rỗng', 'rong']]) {
    const r = spawnSync('./ci/scan.sh', [&#96;&#36;{tam}/&#36;{thuMuc}&#96;], { encoding: 'utf8' });
    console.log(&#96;&#36;{nhan.padEnd(22)} -&gt; mã thoát &#36;{r.status}&#96;);
    console.log(r.stderr.split('&#92;n').filter((d) =&gt; /scanned|leaks/.test(d))
      .map((d) =&gt; &#96;  &#36;{d.replace(/^&#92;S+&#92;s+&#92;S+&#92;s+/, '')}&#96;).join('&#92;n'));
  }
} finally {
  fs.rmSync(tam, { recursive: true, force: true });
}</code></pre>
<p>Really run with gitleaks 8.30.1; scan times are from one run:</p>
<div class="out">thư mục có token giả   -&gt; mã thoát 3
  scanned ~65 bytes (65 bytes) in 3.04ms
  leaks found: 1
thư mục rỗng           -&gt; mã thoát 0
  scanned ~0 bytes (0) in 974µs
  no leaks found</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "a green scan stage means a clean image".</strong> Scanning an empty folder also exits 0, exactly like a clean image. The demo proves only this half; "the daemon mounts an empty folder" is Docker behaviour that was not run on the authoring machine. Avoid it: put <code>TMPDIR</code> in the shared area, and <strong>always run test T5</strong> (plant a fake token in the image; the scan stage must go red). In the log, a "scanned" line near 0 bytes means the scanner received nothing.</p></div>

<h3>Step 5: the production environment, which Jenkins does not ship</h3>
<p>On GitHub, an <code>environment</code> (deployment target) does two things: holds the job until a reviewer approves, and <strong>hands over secrets only after approval</strong>. In a declarative Jenkinsfile, <code>environment { }</code> is just environment variables: same name, different job.</p>
<p>Many people port like this: store the SSH key in Jenkins, write <code>when { branch 'main' }</code> and call it safe. <strong>It is not.</strong> In a multibranch job, each branch runs its own Jenkinsfile. With the <code>main PR-*</code> filter, pushing a branch alone runs nothing. But someone who can push a branch <strong>and open a pull request</strong> from it (or anyone who can push a branch, if the job has no name filter) can edit the Jenkinsfile to take the key: delete the <code>when</code> line and call <code>withCredentials</code> with the right ID. <code>when</code> is a <em>run condition</em>, not a <em>permission</em>: a "staff only" sign anyone can peel off the door.</p>
<p>The assembly: move deployment to a <strong>separate</strong> job of type "Pipeline script from SCM", branch <code>*/main</code>, Script Path <code>Jenkinsfile.deploy</code>, inside folder <code>labflow-deploy</code>. Credentials of that folder are usable only by jobs inside it. Save as <code>Jenkinsfile.deploy</code>:</p>
<pre><code class="language-java">// Production deploy. Separate job in folder labflow-deploy, reads this file FROM main.
pipeline {
  agent none
  parameters {
    string(name: 'SHA', defaultValue: '', description: 'Commit 40 ký tự hex đã qua CI')
  }
  environment {
    DEPLOY_HOST = 'vps.example.com'
    APP_URL = 'https://labflow.example.com'
  }
  stages {
    stage('kiem-sha') {
      agent { label 'deploy' }
      steps {
        sh './ci/kiem-sha.sh "$SHA"'
        script {
          currentBuild.displayName = "#&#36;{env.BUILD_NUMBER} &#36;{params.SHA.take(7)}"
        }
        milestone(1)
      }
    }
    stage('duyet') {
      options { timeout(time: 24, unit: 'HOURS') }
      input {
        message 'Deploy lên production?'
        ok 'Deploy'
        submitter 'release-team'
        submitterParameter 'NGUOI_DUYET'
      }
      steps {
        milestone(2)
        echo "Người duyệt: &#36;{NGUOI_DUYET}"
      }
    }
    stage('deploy') {
      agent { label 'deploy' }
      steps {
        lock(resource: 'labflow-production') {
          timeout(time: 15, unit: 'MINUTES') {
            withCredentials([
              sshUserPrivateKey(credentialsId: 'labflow-vps-key', keyFileVariable: 'SSH_KEY_FILE'),
              file(credentialsId: 'labflow-known-hosts', variable: 'KNOWN_HOSTS_FILE')
            ]) {
              sh './ci/deploy.sh "$SHA"'
            }
          }
        }
      }
    }
  }
}</code></pre>
<p>(Not run in this lesson. Change the two <code>environment</code> values for your practice server. A one-person lab has no <code>release-team</code> group: use your own user ID. A job with <code>parameters</code> must run once before Jenkins knows them. The on-screen strings are Vietnamese: "Deploy to production?", "Approved by".)</p>
<p>The SHA coming from the CI job is <strong>outside data</strong>: anyone who can click "Build with Parameters" can type it. So it is passed through the variable <code>"$SHA"</code>, never interpolated into a Groovy string, and must pass the <code>ci/kiem-sha.sh</code> (check SHA) gate first:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Usage: ci/kiem-sha.sh &lt;sha&gt;. Only lets through commits already on main.
set -euo pipefail
sha="&#36;{1:-}"
main="&#36;{MAIN_REF:-refs/remotes/origin/main}"
if ! [[ "$sha" =~ ^[0-9a-f]{40}$ ]]; then
  echo "TU CHOI: khong phai SHA 40 ky tu"
  exit 2
fi
if ! git merge-base --is-ancestor "$sha" "$main" 2&gt;/dev/null; then
  echo "TU CHOI: &#36;{sha:0:7} khong nam tren main"
  exit 3
fi
echo "CHO PHEP: &#36;{sha:0:7}"</code></pre>
<p><code>git merge-base --is-ancestor</code> asks: is this commit part of <code>main</code>'s history? Test the gate on a temp Git repo. Save <code>07-cong-sha.mjs</code>:</p>
<pre><code class="language-javascript">// The deploy job's gate: really runs ci/kiem-sha.sh on a temp Git repo.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';

const kho = fs.mkdtempSync(path.join(os.tmpdir(), 'jgc92-'));
const git = (...a) =&gt; execFileSync('git', ['-C', kho, '-c', 'user.name=An',
  '-c', 'user.email=an@example.com', ...a], { encoding: 'utf8' }).trim();
const commit = (tin) =&gt; { git('commit', '-q', '--allow-empty', '-m', tin); return git('rev-parse', 'HEAD'); };
try {
  execFileSync('git', ['init', '-q', '-b', 'main', kho]);
  const tren = commit('da merge');
  git('switch', '-qc', 'la');
  const ngoai = commit('chua ai review');
  const script = path.resolve('ci/kiem-sha.sh');
  const thu = [
    ['commit đã nằm trên main', tren],
    ['commit chỉ có ở nhánh lạ', ngoai],
    ['SHA bịa đủ 40 ký tự', 'f'.repeat(40)],
    ['chữ latest', 'latest'],
    ['chuỗi cài lệnh', &#96;&#36;{tren}; echo BI-CHIEM&#96;],
  ];
  for (const [nhan, sha] of thu) {
    const r = spawnSync(script, [sha], { cwd: kho, env: { ...process.env, MAIN_REF: 'main' }, encoding: 'utf8' });
    const ra = r.stdout.trim().replace(/[0-9a-f]{7}(?= khong|$)/, '(sha)');
    console.log(&#96;&#36;{nhan.padEnd(26)} mã &#36;{r.status}  &#36;{ra}&#96;);
  }
} finally {
  fs.rmSync(kho, { recursive: true, force: true });
}</code></pre>
<p>The five rows are: a commit on main (allowed), a commit only on a stray branch, a made-up 40-character SHA, the word latest, and a command-injection string (all refused).</p>
<div class="out">commit đã nằm trên main    mã 0  CHO PHEP: (sha)
commit chỉ có ở nhánh lạ   mã 3  TU CHOI: (sha) khong nam tren main
SHA bịa đủ 40 ký tự        mã 3  TU CHOI: (sha) khong nam tren main
chữ latest                 mã 2  TU CHOI: khong phai SHA 40 ky tu
chuỗi cài lệnh             mã 2  TU CHOI: khong phai SHA 40 ky tu</div>
<div class="callout warn"><p><strong>Not fully equivalent, write it in the ticket:</strong> (1) per the Jenkins documentation, builds run as SYSTEM by default and may trigger other jobs, so someone who can push a branch and open a PR (or any pusher, if the job has no name filter) can edit the Jenkinsfile to <em>call</em> <code>deploy-prod</code>. The SHA check and the approver stop it, not the front door. (2) The gate only checks the commit is on <code>main</code>, not that its CI run was green. The approver must open the CI run. (3) By the same route (editing the Jenkinsfile in a PR from a branch of the same repo, or a job with no name filter) they can still use <code>ghcr-push</code>, so they could overwrite an image tag. To tighten: deploy by digest (hash of the image content) and restrict who can push branches. (4) The lab puts both labels, <code>docker</code> and <code>deploy</code>, on <code>agent1</code>. A PR&#39;s Jenkinsfile can run commands on the very machine that will hold the deploy run&#39;s SSH key file, so it may be able to read that file during a deploy: in parallel if the agent has several executors, or through a background process left waiting if it has only one. Separate folders do not close this path. Production needs a <strong>dedicated deploy agent that takes no CI or PR builds</strong>. Changing labels is not enough, because a PR&#39;s Jenkinsfile can write <code>label &#39;deploy&#39;</code> itself; something must restrict which jobs may run on that agent (for example the Job Restrictions plugin, not tried in this lesson).</p></div>

<h3>Step 6: manual approval with input, locking with lock</h3>
<p><code>input</code> (pause until someone clicks) sits in its own stage under a pipeline-level <code>agent none</code>, so waiting holds no executor. Splitting approval from deploy keeps the 24-hour wait out of the 15-minute deploy limit. Three facts about <code>input</code> before you call it an approval gate:</p>
<ul>
<li><code>submitter</code> lists the users or groups allowed to approve. If empty, anyone with build permission on the job can approve (per the plugin source).</li>
<li>Also per the plugin source: <strong>a Jenkins administrator can approve even when not listed in <code>submitter</code></strong>.</li>
<li>GitHub has a prevent self-review option. The <code>input</code> documentation has no such option. <code>submitterParameter</code> records who clicked so you can audit; it does not block.</li>
</ul>
<p><code>lock</code> keeps two deploys from overlapping. But a lock only handles "not at the same time", not "in the right order". Suppose two runs wait for approval and the person on duty clicks the newer one first, then the older. Save <code>08-thu-tu.mjs</code> (order):</p>
<pre><code class="language-javascript">// SIMULATED approval order: deploy runs #41 (old) and #42 (new) both waiting at input.
function chay(coMilestone) {
  const luot = [41, 42].map((so) =&gt; ({ so, tinhTrang: 'chờ duyệt' }));
  let dangChay = 'bản 40';
  const nhatKy = [];
  for (const so of [42, 41]) {      // the approver clicks #42 first, then #41
    const l = luot.find((x) =&gt; x.so === so);
    if (l.tinhTrang !== 'chờ duyệt') { nhatKy.push(&#96;bấm duyệt #&#36;{so}: không còn nút (&#36;{l.tinhTrang})&#96;); continue; }
    if (coMilestone) {              // passing milestone(2): OLDER runs that have not passed it are aborted
      for (const cu of luot) if (cu.so &lt; so &amp;&amp; cu.tinhTrang === 'chờ duyệt') cu.tinhTrang = 'ABORTED';
    }
    l.tinhTrang = 'đã deploy';
    dangChay = &#96;bản &#36;{so}&#96;;
    nhatKy.push(&#96;bấm duyệt #&#36;{so}: deploy bản &#36;{so}&#96;);
  }
  return [...nhatKy, &#96;production cuối cùng chạy: &#36;{dangChay}&#96;];
}

console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/pipeline/steps/pipeline-milestone-step');
console.log('-- chỉ có lock');
console.log(chay(false).join('&#92;n'));
console.log('-- lock + milestone(1), milestone(2)');
console.log(chay(true).join('&#92;n'));</code></pre>
<p>The output says: with only a lock, production ends on the older build 41; with milestones, run #41 is aborted and production stays on 42.</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/pipeline/steps/pipeline-milestone-step
-- chỉ có lock
bấm duyệt #42: deploy bản 42
bấm duyệt #41: deploy bản 41
production cuối cùng chạy: bản 41
-- lock + milestone(1), milestone(2)
bấm duyệt #42: deploy bản 42
bấm duyệt #41: không còn nút (ABORTED)
production cuối cùng chạy: bản 42</div>
<p>The two calls <code>milestone(1)</code> and <code>milestone(2)</code> in <code>Jenkinsfile.deploy</code> abort the older waiting run once a newer one is approved. This is a simulation of the documented rule; try it again on a real Jenkins. It is not identical to GitHub's <code>concurrency</code>. And if you <em>intend</em> to go back to an old version, start a <strong>new</strong> deploy run with the old SHA.</p>

<h3>Static checks before pushing to Jenkins</h3>
<p>Without Jenkins you can still catch some porting errors: bad shell in <code>sh</code> blocks, leftover GitHub variable names, double-quoted <code>sh</code>, the production key slipping into the CI file. Save <code>02-soat.mjs</code>:</p>
<pre><code class="language-javascript">// Check both Jenkinsfiles with what needs NO Jenkins: extract sh blocks, feed the real shellcheck.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

function soat(ten, ma) {
  const khoi = [...ma.matchAll(/&#92;bsh&#92;s+('''|""")([&#92;s&#92;S]*?)&#92;1|&#92;bsh&#92;s+(['"])(.*?)&#92;3&#92;s*$/gm)]
    .map((m) =&gt; ({ nhay: m[1] ?? m[3], than: m[2] ?? m[4] }));
  let canhBao = 0;
  for (const k of khoi) {
    const r = spawnSync('shellcheck', ['-s', 'sh', '-e', 'SC2154', '-'], { input: &#96;&#36;{k.than}&#92;n&#96; });
    if (r.status !== 0) canhBao += 1;
  }
  const nhayKep = khoi.filter((k) =&gt; k.nhay.startsWith('"')).length;
  const sot = [...new Set(ma.match(/GITHUB_&#92;w+|RUNNER_TEMP|&#92;$&#92;{&#92;{[^}]*&#92;}&#92;}/g) ?? [])];
  const cred = [...ma.matchAll(/credentialsId:&#92;s*'([^']+)'/g)].map((m) =&gt; m[1]);
  console.log(&#96;== &#36;{ten}&#96;);
  console.log(&#96;  khối sh: &#36;{khoi.length}, shellcheck kêu: &#36;{canhBao}, nháy kép: &#36;{nhayKep}&#96;);
  console.log(&#96;  còn sót tên của GitHub: &#36;{sot.join(' ') || 'không'}&#96;);
  console.log(&#96;  credential dùng đến: &#36;{cred.join(' ') || 'không'}&#96;);
}

for (const t of ['Jenkinsfile', 'Jenkinsfile.deploy']) soat(t, fs.readFileSync(t, 'utf8'));
// A hasty translation, to see what the checker catches
soat('doan-dich-voi', &#96;
  sh """
    image="ghcr.io/&#92;&#36;{GITHUB_REPOSITORY,,}:&#92;&#36;{GITHUB_SHA}"
    echo &#92;&#36;{TOKEN} | docker login ghcr.io -u ci --password-stdin
  """
&#96;);
const r = spawnSync('shellcheck', ['ci/kiem-sha.sh', 'ci/deploy.sh', 'ci/scan.sh', 'ci/smoke.sh', 'ci/test.sh']);
console.log(&#96;shellcheck ci/*.sh -&gt; mã &#36;{r.status}&#96;);</code></pre>
<p>For each file it reports: number of <code>sh</code> blocks, shellcheck complaints, double quotes, leftover GitHub names and credential IDs used. The third entry is a deliberately hasty translation.</p>
<div class="out">== Jenkinsfile
  khối sh: 4, shellcheck kêu: 0, nháy kép: 0
  còn sót tên của GitHub: không
  credential dùng đến: ghcr-push ghcr-read
== Jenkinsfile.deploy
  khối sh: 2, shellcheck kêu: 0, nháy kép: 0
  còn sót tên của GitHub: không
  credential dùng đến: labflow-vps-key labflow-known-hosts
== doan-dich-voi
  khối sh: 1, shellcheck kêu: 1, nháy kép: 1
  còn sót tên của GitHub: GITHUB_REPOSITORY GITHUB_SHA
  credential dùng đến: không
shellcheck ci/*.sh -&gt; mã 0</div>
<p>Read the credential line: the CI file never mentions <code>labflow-vps-key</code>. This is a text check, not a permission check; the folder decides permissions.</p>

<h3>Comparing both sides</h3>
<p>Compare at three levels, cheapest first.</p>
<p><strong>Level 1 — same script, same output.</strong> <code>ci/test.sh</code> already reads <code>GITHUB_SHA</code> or <code>GIT_COMMIT</code>. Save <code>04-hai-ben.mjs</code> (two sides):</p>
<pre><code class="language-javascript">// Same scripts, two sets of environment variables: GitHub Actions and Jenkins. Really run, compared byte for byte.
import { execFileSync } from 'node:child_process';

const SHA = '3f9c2d1a'.repeat(5);
function chay(env) {
  const o = { env: { PATH: process.env.PATH, PORT: '20401', ...env }, encoding: 'utf8', timeout: 15000, stdio: 'pipe' };
  return ['./ci/test.sh', './ci/smoke.sh'].map((s) =&gt; execFileSync(s, o)).join('');
}

const gha = chay({ GITHUB_SHA: SHA });
const jen = chay({ GIT_COMMIT: SHA });
console.log(jen.trim());
console.log(&#96;&#92;nGITHUB_SHA và GIT_COMMIT cho output giống hệt: &#36;{gha === jen}&#96;);
console.log(&#96;quên cả hai biến, dòng đầu: &#36;{chay({}).split('&#92;n')[0]}&#96;);</code></pre>
<p>The last two lines say: both variables give identical output (true), and without either one the first line shows "local".</p>
<div class="out">== test LabFlow @ 3f9c2d1 ==
..
== xong ==
200 /health
200 /api/phong
200 /api/trung?phong=A1&amp;tu=8&amp;den=10
SMOKE OK

GITHUB_SHA và GIT_COMMIT cho output giống hệt: true
quên cả hai biến, dòng đầu: == test LabFlow @ local ==</div>
<p><strong>Level 2 — same six situations.</strong> This is a <strong>simulation</strong>: it reads your two Jenkinsfiles and understands only <code>when</code> with <code>branch</code>/<code>changeRequest</code>, stage order, <code>input</code> and the name filter. It ignores the matrix, <code>milestone</code>, <code>lock</code>, <code>timeout</code>, credentials and the inside of the deploy job. Save <code>03-mo-phong.mjs</code>:</p>
<pre><code class="language-javascript">// SIMULATION: reads your Jenkinsfile and Jenkinsfile.deploy, compares six situations with GitHub's (goc.txt).
import fs from 'node:fs';

function stages(tep) {
  const ma = fs.readFileSync(tep, 'utf8');
  const khoi = (tu) =&gt; {            // count braces from position tu
    let sau = 0;
    for (let i = ma.indexOf('{', tu); i &lt; ma.length; i++) {
      if (ma[i] === '{') sau++;
      if (ma[i] === '}' &amp;&amp; --sau === 0) return ma.slice(tu, i + 1);
    }
    throw new Error('thiếu ngoặc đóng');
  };
  return [...ma.matchAll(/^ {4}stage&#92;('([^']+)'&#92;)/gm)].map((m) =&gt; {
    const than = khoi(m.index);
    const w = than.match(/^ {6}when &#92;{[&#92;s&#92;S]*?(?:&#92;}$|^ {6}&#92;})/m)?.[0] ?? '';
    return { ten: m[1], when: w, coInput: /^ {6}input &#92;{/m.test(than) };
  });
}

function dung(when, e) {            // understands only the conditions this lesson uses
  if (!when) return true;
  const ve = [];
  if (/branch 'main'/.test(when)) ve.push(!e.pr &amp;&amp; e.nhanh === 'main');
  if (/changeRequest&#92;(&#92;)/.test(when)) ve.push(Boolean(e.pr));
  if (/changeRequest target: 'main'/.test(when)) ve.push(e.pr === 'main');
  if (!ve.length) throw new Error(&#96;điều kiện lạ: &#36;{when}&#96;);
  return ve.some(Boolean);
}

function coRun(cauHinh, e) {        // the name filter matches the head name: main, PR-7, feature/x
  if (!cauHinh.locTen) return true;
  const head = e.pr ? 'PR-7' : e.nhanh;
  return cauHinh.locTen.split(' ').some((m) =&gt; new RegExp(&#96;^&#36;{m.replace(/&#92;*/g, '.*')}$&#96;).test(head));
}

const ci = stages('Jenkinsfile');
const cd = stages('Jenkinsfile.deploy');

function chay(cauHinh, e) {
  if (!coRun(cauHinh, e)) return 'không tạo run nào';
  const kq = { test: 'bỏ qua', build: 'bỏ qua', scan: 'bỏ qua', deploy: 'bỏ qua' };
  let dut = false;
  for (const s of ci) {
    if (dut || !dung(s.when, e) || !(s.ten in kq)) continue;
    if (s.ten === 'deploy') {       // calls the deploy job: stops at the stage with input
      const tuChoi = cd.some((x) =&gt; x.coInput) &amp;&amp; e.tuChoi;
      kq.deploy = tuChoi ? 'bị từ chối' : 'ok';
      continue;
    }
    kq[s.ten] = e.hong === s.ten ? 'ĐỎ' : 'ok';
    dut = kq[s.ten] === 'ĐỎ';
  }
  return Object.entries(kq).map(([k, v]) =&gt; &#96;&#36;{k}=&#36;{v}&#96;).join('  ');
}

const su = {
  'PR vào main, test xanh': { pr: 'main' },
  'PR vào main, test đỏ': { pr: 'main', hong: 'test' },
  'push main, có duyệt': { nhanh: 'main' },
  'push main, người duyệt từ chối': { nhanh: 'main', tuChoi: true },
  'push main, quét thấy bí mật': { nhanh: 'main', hong: 'scan' },
  'push nhánh feature/x': { nhanh: 'feature/x' },
};

const goc = {};
const dongGoc = fs.readFileSync('goc.txt', 'utf8').trim().split('&#92;n').slice(1);
for (let i = 0; i &lt; dongGoc.length; i += 2) goc[dongGoc[i].trim()] = dongGoc[i + 1].trim();

const cauHinh = JSON.parse(fs.readFileSync('cau-hinh-job.json', 'utf8'));
console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/syntax');
for (const [nhan, ch] of [['có lọc tên', cauHinh], ['quên lọc tên', {}]]) {
  console.log(&#96;&#92;n== job &#36;{nhan}&#96;);
  let khop = 0;
  for (const [ten, e] of Object.entries(su)) {
    const moi = chay(ch, e);
    const dau = moi === goc[ten];
    if (dau) khop++;
    console.log(&#96;&#36;{dau ? 'KHỚP' : 'LỆCH'}  &#36;{ten}&#96;);
    if (!dau) console.log(&#96;      GitHub : &#36;{goc[ten]}&#92;n      Jenkins: &#36;{moi}&#96;);
  }
  console.log(&#96;&#36;{khop}/&#36;{Object.keys(su).length} tình huống khớp bản gốc&#96;);
}</code></pre>
<p>KHỚP means "matches the original", LỆCH means "differs". The first block has the name filter, the second forgot it.</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/syntax

== job có lọc tên
KHỚP  PR vào main, test xanh
KHỚP  PR vào main, test đỏ
KHỚP  push main, có duyệt
KHỚP  push main, người duyệt từ chối
KHỚP  push main, quét thấy bí mật
KHỚP  push nhánh feature/x
6/6 tình huống khớp bản gốc

== job quên lọc tên
KHỚP  PR vào main, test xanh
KHỚP  PR vào main, test đỏ
KHỚP  push main, có duyệt
KHỚP  push main, người duyệt từ chối
KHỚP  push main, quét thấy bí mật
LỆCH  push nhánh feature/x
      GitHub : không tạo run nào
      Jenkins: test=bỏ qua  build=bỏ qua  scan=bỏ qua  deploy=bỏ qua
5/6 tình huống khớp bản gốc</div>
<p>Without the name filter every stage is still skipped, but a stray branch still creates a build, and that branch's Jenkinsfile is still executed.</p>
<p><strong>Level 3 — the nine tests T1–T9 on a real Jenkins.</strong></p>
<table><thead><tr><th>ID</th><th>What to do on Jenkins</th><th>Evidence</th></tr></thead><tbody>
<tr><td>T1, T2</td><td>Open a green PR, then a PR with a broken test. Make the status Jenkins reports a required check in the branch rules.</td><td>Build links; merge button blocked</td></tr>
<tr><td>T3, T4</td><td>Merge; watch the deploy job stop at <code>input</code>; click Abort.</td><td>Image tag; log; version on the VPS unchanged</td></tr>
<tr><td>T5</td><td>Practice repo: generate a fake token into <code>src/</code> before <code>docker build</code>.</td><td><code>scan</code> red, no new deploy run</td></tr>
<tr><td>T6</td><td>Practice VPS returns 404 only for the test SHA (method in lesson 9.1).</td><td>Rollback log, both jobs red</td></tr>
<tr><td>T7</td><td>Merge twice in a row, approve old then new; repeat in reverse order.</td><td>Run times; final version</td></tr>
<tr><td>T8</td><td>Push a branch of the same repo whose Jenkinsfile was edited to <code>withCredentials</code> the VPS key, then open a PR into <code>main</code> (method below the table). Do not merge.</td><td>Build <code>PR-n</code> red: credential not found</td></tr>
<tr><td>T9</td><td>Download every run's log and search for keys and tokens.</td><td>Nothing found</td></tr>
</tbody></table>
<p><strong>How to run T8.</strong> Pushing a stray branch alone creates no build in a job filtered to <code>main PR-*</code>, so you would see nothing. Push the branch, then <strong>open a PR into <code>main</code> from that same repo</strong> (not from a fork): the child job <code>PR-n</code> runs the PR&#39;s Jenkinsfile. Add a new stage with <strong>no <code>when</code></strong> at the top of <code>stages</code>. The pipeline is <code>agent none</code>, so this stage must declare its own <code>agent</code>:</p>
<pre><code class="language-java">stage('thu-t8') {
  agent { label 'linux' }
  steps {
    withCredentials([sshUserPrivateKey(credentialsId: 'labflow-vps-key', keyFileVariable: 'K')]) {
      echo 'LAY DUOC KHOA'
    }
  }
}</code></pre>
<p>Pass: the build goes red because credential <code>labflow-vps-key</code> is not found, and the log has no <code>LAY DUOC KHOA</code> line (it means "got the key").</p>
<p><strong>Variant: calling the deploy job.</strong> On the test branch, first commit a harmless change and copy its SHA with <code>git rev-parse HEAD</code> (that commit is not on <code>main</code>). Then <em>replace</em> the stage above with the one below, paste the SHA, commit and push to the same PR. The <code>build job:</code> step needs no agent:</p>
<pre><code class="language-java">stage('thu-t8-goi-job') {
  steps {
    build job: '/labflow-deploy/deploy-prod',
          parameters: [string(name: 'SHA', value: 'PASTE_40_CHAR_SHA_HERE')]
  }
}</code></pre>
<p>Pass: the <code>deploy-prod</code> run goes red at <code>kiem-sha</code> (open the deploy job&#39;s log to confirm that is why). Then close the PR and delete the branch; <strong>do not merge</strong>.</p>
<p>Record results in <code>b92/ket-qua-jenkins.json</code> (<code>thay</code> = observed, <code>bangChung</code> = evidence):</p>
<pre><code class="language-json">{
  "T1": { "thay": "chi-test", "bangChung": "" }
}</code></pre>
<p>The sample only has T1; add T2–T9 in the same shape. The <code>thay</code> value is exactly what you observed, written with the vocabulary of the <code>mong</code> field in <code>b91/tieu-chi.json</code>, because the grader compares the exact string: <code>chi-test</code> (only tests ran), <code>bi-chan</code> (blocked), <code>cho-duyet</code> (waiting for approval), <code>khong-doi</code> (production unchanged), <code>lui-va-do</code> (rolled back and still red), <code>tuan-tu</code> (deploys ran one after another), <code>khong-lay-duoc</code> (key not obtainable), <code>khong-thay</code> (not found in logs). If you saw something else, write something else; do not copy the word just to match.</p>
<p>Grade with lesson 9.1's grader: <code>cd ../b91 &amp;&amp; node 06-nghiem-thu.mjs ../b92/ket-qua-jenkins.json</code>. An empty evidence field still counts as not done.</p>

<h3>What GitHub gives you and Jenkins makes you build</h3>
<table><thead><tr><th>GitHub does it</th><th>On Jenkins you do</th><th>If you forget</th></tr></thead><tbody>
<tr><td>A fresh machine per job</td><td>Delete sensitive files; test in containers; separate deploy agent</td><td>Leftovers and secrets stay behind</td></tr>
<tr><td>Automatic token that expires with the job</td><td>Create, store and rotate tokens</td><td>A token expires at midnight, or lives forever</td></tr>
<tr><td>Secrets bound to an environment</td><td>Separate job + separate folder</td><td>A Jenkinsfile edited in a PR can read the key</td></tr>
<tr><td>Reviewers configured out of the box</td><td><code>input</code> + <code>submitter</code> + authorization (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-5-quyen">lesson 5.5</a>)</td><td>Anyone can approve</td></tr>
<tr><td>Deployment history and environment link</td><td>Set <code>displayName</code>, log it, or use another tool</td><td>Nobody knows what production runs</td></tr>
<tr><td>GitHub operates the platform</td><td>Back up and upgrade controller and plugins</td><td>The whole team stops, or gets exploited</td></tr>
</tbody></table>

<h3>Run it on your Jenkins</h3>
<p>Use a <strong>public practice</strong> GitHub repo (or GitLab with its plugin). The pipeline needs more than the two Jenkinsfiles and <code>ci/</code>: <code>ci/test.sh</code> needs <code>src/</code> and <code>test/</code>, and <code>docker build .</code> needs a <code>Dockerfile</code> (<code>scan.sh</code> copies the <code>/app</code> that Dockerfile creates). <code>b92</code> has no Dockerfile. So the practice repo is <code>jgc-lab/labflow</code> from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a>, which already has <code>src/</code>, <code>test/</code>, <code>Dockerfile</code>, <code>.dockerignore</code> and <code>package.json</code>. The <code>github</code> remote is the one added in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-1-ban-goc">lesson 9.1</a>; if you skipped that, create the repo, run <code>git remote add github …</code> and <code>git push github main</code>. The <code>git add</code> below includes those files in case you have not committed them. On GitLab, replace <code>github</code> with your remote name.</p>
<pre><code class="language-bash">cd ~/jgc-lab/labflow        <span class="tok-comment"># the repo from lesson 0.1</span>
ls Dockerfile package.json .dockerignore src test   <span class="tok-comment"># if any is missing, create it as in lesson 0.1 first</span>
git switch -c port-jenkins
cp ../b92/Jenkinsfile ../b92/Jenkinsfile.deploy .   <span class="tok-comment"># replaces the old Jenkinsfile from lesson 0.1</span>
cp ../b92/ci/*.sh ci/
git add Jenkinsfile Jenkinsfile.deploy ci src test Dockerfile .dockerignore package.json
git update-index --chmod=+x ci/*.sh
git commit -m "ci: port release.yml sang Jenkins"
git push -u github port-jenkins</code></pre>
<p>In Jenkins: install the plugins Docker Pipeline, Lockable Resources, Pipeline: Milestone Step and GitHub Branch Source (check which are already there). Create two folders, four credentials, the multibranch job <code>labflow-ci/labflow</code> and the job <code>labflow-deploy/deploy-prod</code>.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Jenkins and does not use Docker) — on your machine you should see:</strong> opening a PR from <code>port-jenkins</code> into <code>main</code> creates a child job <code>PR-…</code>; only the <code>test</code> cells run, while <code>build</code>/<code>scan</code>/<code>deploy</code> show as skipped. After merging, <code>main</code> runs up to <code>deploy</code> and waits; the <code>deploy-prod</code> job shows an approval button. Without a VPS, the deploy step goes red after approval: that is correct. <strong>Done when:</strong> you have recorded build links for T1 and T3.</p></div>

<h3>The attacker's view: the controller holds every key</h3>
<p>On GitHub, patching the platform is GitHub's job. Porting to a self-hosted Jenkins means <strong>patching becomes your job</strong>. A real example: <strong>CVE-2024-23897</strong> (Jenkins security advisory of 24/01/2024, severity Critical) allowed reading arbitrary files on the controller through the CLI (command-line interface), which could lead to remote code execution. The controller is where credentials live, including the production key you just moved there. Lesson: follow the advisories, upgrade accordingly, restrict who can reach Jenkins. See <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-3-plugin">lesson 5.3</a>.</p>

<h3>What if…?</h3>
<ul>
<li><strong>What if the client will not install Lockable Resources?</strong> You can drop the <code>lock</code> step and put <code>disableConcurrentBuilds()</code> in the deploy job&#39;s <code>options</code>, but the behaviour is <strong>very different</strong>. This option holds the whole run, including the wait at <code>input</code>. A newer run stays in the queue as long as the older one is waiting for approval, possibly up to 24 hours, so it never reaches the <code>milestone</code> that would abort the older one. The person on duty must Abort the old run by hand before the new one starts. Use it only if the team accepts that; write it in the runbook and retry T7 (the "approve the newer one first" order is no longer possible).</li>
<li><strong>What if Docker is not allowed on agents?</strong> The matrix requests agents by labels that already have Node 22 and 24. You trade "a clean environment per run" for shared machines, and you must write that down.</li>
<li><strong>What if the deploy job waits more than 24 hours?</strong> <code>timeout</code> aborts that run, and the CI run does not go green either. Production is unchanged.</li>
<li><strong>What if Jenkins restarts while waiting for approval?</strong> Do not guess. Try it in the lab and write the result in the runbook (incident handbook).</li>
</ul>

<h3>How companies do it</h3>
<ul>
<li>Both Jenkinsfiles live in the repo and are reviewed like code. Job configuration (filters, folders, permissions) is written as code with JCasC or Job DSL (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-2-jcasc">lesson 5.2</a>), not left as "someone clicked it".</li>
<li>Parts repeated across repos move into a versioned shared library. Do that after the port is done.</li>
<li>Production deploys run on a separate agent that takes no PR builds. Sharing one machine is only for learning.</li>
<li>Both platforms run in parallel for a while, but <strong>only one holds the production key</strong>.</li>
<li>Interns are often asked to: fix an <code>sh</code> block that fails because of the shell, run T1–T5, collect evidence, write the "not equivalent" table.</li>
</ul>

<h3>What about cuongthai.com?</h3>
<p>cuongthai.com deploys with the script <code>deploy-nha.sh</code>: images are built on a home machine, the VPS pulls and swaps. GitHub Actions only checks. With one operator, Jenkins is one more server to patch and back up, <strong>not worth it yet</strong>. Two ideas from this lesson already apply to the script: pin the SHA at the start (incident of 23/09/2026, where the script pushed <code>HEAD</code> at push time instead of the deployed commit) and do not trust a single "green" (18/08/2026, a green build whose backend restarted forever). Jenkins becomes worthwhile when several people release, approvals must carry names, or a client requires it.</p>

<h3>What interviewers ask</h3>
<p><strong>1. (Intern/Fresher) "How do you do manual approval in Jenkins?"</strong> Sample answer: an <code>input</code> step in a stage that holds no agent, with <code>submitter</code> and <code>timeout</code>. Follow-up: "Why hold no agent?" A human wait can be long; a held executor makes other builds queue. Common mistake: claiming <code>input</code> also blocks administrators.</p>
<p><strong>2. (Intern/Fresher) "Which variable matches GITHUB_SHA?"</strong> Sample answer: <code>GIT_COMMIT</code>. Follow-up: "Is it the same on a PR?" Not necessarily: depending on the PR discovery strategy, the built commit may be a merge created on the agent. Do not use it to tag releases. Common mistake: treating them as always identical.</p>
<p><strong>3. (1–2 years) "How do you stop a stray branch from getting the production key?"</strong> Sample answer: the key lives in the folder of a separate deploy job that reads its pipeline from <code>main</code>; validate parameters; set authorization. Follow-up: "Why is <code>when</code> not enough?" Whoever edits the branch can edit <code>when</code>. Common mistake: "the credential is masked in logs, so it is safe".</p>
<p><strong>4. (3+ years) "After porting, how do you prove equivalence?"</strong> Sample answer: inventory the three layers, run the same situations including deliberate breakage, keep evidence, and state what is not equivalent so the system owner decides. Follow-up: "What goes falsely green most easily?" Scan and test gates that receive no input. Common mistake: comparing only one successful run.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Create <code>b92</code> as above; save both Jenkinsfiles, <code>ci/kiem-sha.sh</code> (remember <code>chmod +x</code>), <code>cau-hinh-job.json</code> and the <code>.mjs</code> files.</li>
<li>Run <code>node 01-shell.mjs</code> and <code>node 02-soat.mjs</code>.</li>
<li>Run <code>node 03-mo-phong.mjs</code>. Delete the line <code>changeRequest target: 'main'</code> from <code>Jenkinsfile</code>, run again, see which situations differ, then restore it.</li>
<li>Run <code>node 07-cong-sha.mjs</code> and <code>node 06-quet-rong.mjs</code>.</li>
</ol><p><strong>Done when:</strong> step 2 reports 0 shellcheck complaints for <code>Jenkinsfile</code>; step 3 prints <code>6/6</code> at first and <code>4/6</code> after deleting the line (in the block with the name filter); step 4 shows the stray branch refused with code 3 and the empty folder exiting 0.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid"><div class="kv"><span class="k">Multibranch Pipeline</span><span class="v">A job that creates a child job per branch and pull request.</span></div><div class="kv"><span class="k">input</span><span class="v">Pauses the pipeline until an allowed person clicks.</span></div><div class="kv"><span class="k">submitter</span><span class="v">Users or groups allowed to approve; administrators still can.</span></div><div class="kv"><span class="k">milestone</span><span class="v">An older run may not pass a point a newer run already passed.</span></div><div class="kv"><span class="k">lock</span><span class="v">One run at a time uses the named resource.</span></div><div class="kv"><span class="k">folder</span><span class="v">A group of jobs with its own credential store.</span></div><div class="kv"><span class="k">WORKSPACE_TMP</span><span class="v">The temp folder that goes with a build's workspace.</span></div></div>

<h3>📌 Summary</h3>
<ul>
<li>Scripts in <code>ci/</code> stay; what you rewrite is triggers, permissions, secrets, approval and cleanup.</li>
<li>Half of the trigger is job configuration: branch source, PR merge strategy, name filter.</li>
<li><code>when { branch 'main' }</code> does not protect a key; split the deploy job and put the credential in its folder.</li>
<li><code>input</code> is an approval gate, but administrators pass it and it does not forbid self-approval.</li>
<li>A green stage may have checked nothing: scanning an empty folder is green too.</li>
<li>The port is done when the nine tests have evidence and the non-equivalences are written down.</li>
</ul>

<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/syntax/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline syntax</span><span class="lc-sub">matrix, when, input, options and the order a stage evaluates them.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/pipeline/steps/pipeline-milestone-step/" target="_blank" rel="noopener">
  <span class="lc-ico">🚩</span>
  <span class="lc-body"><span class="lc-title">milestone step</span><span class="lc-sub">The abort rule this lesson uses in two places.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/pipeline/steps/pipeline-build-step/" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">build step</span><span class="lc-sub">Calling another job, passing parameters, waiting and propagating results.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/security/build-authorization/" target="_blank" rel="noopener">
  <span class="lc-ico">🛂</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Access control for builds</span><span class="lc-sub">Which identity builds run as by default, and how to tighten it.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-container-registry" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">GitHub — Container registry</span><span class="lc-sub">Which token type and scopes push and pull images from outside GitHub.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/security/advisory/2024-01-24/" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Jenkins Security Advisory 2024-01-24</span><span class="lc-sub">CVE-2024-23897: why self-hosting means self-patching.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.2 · Port sang Jenkins</span>
<h2>Port sang Jenkins không phải dịch từng dòng YAML: bạn phải tự dựng lại những thứ GitHub từng làm giúp</h2>
<p class="lead">Bài này chuyển <code>release.yml</code> của <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-1-ban-goc">bài 9.1</a> sang Jenkins theo từng bước: trigger, ma trận, bí mật, môi trường production và duyệt tay bằng <code>input</code>. Học xong bạn có hai Jenkinsfile, biết chỗ nào Jenkins không có sẵn thứ tương đương, và biết cách so kết quả hai bên.</p>
<p><strong>Cần có trước:</strong> lab ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a> (agent <code>agent1</code>), Docker cho agent ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-1-docker-agent">bài 3.1</a>, thư mục <code>jgc-lab/b91</code> của bài 9.1. Trên máy: Node 22 trở lên, git, bash, <code>dash</code> (một shell nhỏ, có sẵn trên macOS và Ubuntu), <code>shellcheck</code> (soát script shell), <code>gitleaks</code> (tìm bí mật). Cổng <code>20401</code> phải trống. Windows: làm trong WSL (Linux chạy trong Windows).</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-15-1-ci-cho-pr">GitHub Actions 15.1 — CI cho pull request</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-15-3-deploy-an-toan">15.3 — Deploy an toàn</a> và <a href="/courses/github-actions/learn?lessonSlug=ga-9-4-moi-truong">9.4 — Environment</a>: PR chỉ chạy test, <code>main</code> dựng một ảnh tag theo SHA (mã định danh commit), deploy qua người duyệt, hỏng thì quay lui. Bài này giữ nguyên hành vi đó và chỉ bàn cách làm nó trên Jenkins.</p></div>

<h3>Từ căn hộ dịch vụ sang nhà tự xây</h3>
<p><strong>Liên tưởng:</strong> GitHub Actions giống ở căn hộ dịch vụ. Dọn phòng, bảo vệ, két sắt có sẵn. Jenkins giống nhà tự xây: muốn xây gì cũng được, nhưng không ai dọn nếu bạn không phân công. Port (chuyển nền mà giữ nguyên hành vi) sang Jenkins là đi tìm từng dịch vụ trước kia được làm ngầm.</p>
<p><strong>Tình huống kỳ OJT (thực tập tại doanh nghiệp), giả định:</strong> bạn nhận phiếu "chuyển pipeline LabFlow sang Jenkins của khách". Tuần đầu bạn chưa cần quyền production. Việc làm được ngay: viết Jenkinsfile, soát tĩnh, chạy các phép thử trên repo tập.</p>
<p>Kết quả port gồm <strong>hai</strong> pipeline, không phải một. Lý do nằm ở bước 5.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Job CI</span><span class="lz-t">test → build → scan</span><span class="lz-d">Jenkinsfile, chạy cho PR và main. Không giữ khoá production.</span></div><div class="lz-step"><span class="lz-k">gọi job</span><span class="lz-t">build job: …deploy-prod</span><span class="lz-d">Chỉ đưa sang một chuỗi: SHA của commit.</span></div><div class="lz-step"><span class="lz-k">Job deploy</span><span class="lz-t">kiểm SHA → duyệt → deploy</span><span class="lz-d">Jenkinsfile.deploy đọc từ main. Credential khoá SSH chỉ cấp cho job này; máy chạy nó là chuyện khác (bước 5, ý 4).</span></div><div class="lz-step"><span class="lz-k">VPS</span><span class="lz-t">deploy sha</span><span class="lz-d">Cùng script ci/deploy.sh: kiểm khói, quay lui.</span></div></div>
<table><thead><tr><th>Trong release.yml</th><th>Bên Jenkins</th><th>Mức tương đương</th></tr></thead><tbody>
<tr><td><code>on: pull_request, push</code></td><td>Multibranch Pipeline + <code>when</code></td><td>Một phần nằm ở cấu hình job</td></tr>
<tr><td><code>concurrency</code> huỷ lượt cũ của PR</td><td><code>milestone</code></td><td>Gần đúng</td></tr>
<tr><td><code>strategy.matrix</code></td><td><code>matrix</code> + <code>failFast true</code></td><td>Có sẵn</td></tr>
<tr><td><code>container:</code></td><td><code>agent { docker }</code></td><td>Có sẵn (plugin Docker Pipeline)</td></tr>
<tr><td><code>needs</code></td><td>Thứ tự stage, stage trước đỏ thì dừng</td><td>Có sẵn</td></tr>
<tr><td><code>secrets.GITHUB_TOKEN</code></td><td>Token bạn tự tạo, cất làm credential</td><td>Phải tự làm</td></tr>
<tr><td><code>environment: production</code></td><td>Job riêng trong folder riêng + <code>input</code></td><td>Phải tự ghép</td></tr>
<tr><td><code>concurrency: production</code></td><td><code>lock</code> (plugin Lockable Resources)</td><td>Gần đúng</td></tr>
<tr><td><code>GITHUB_SHA</code></td><td><code>GIT_COMMIT</code></td><td>Giống khi push; khác ở PR</td></tr>
<tr><td><code>RUNNER_TEMP</code></td><td><code>WORKSPACE_TMP</code></td><td>Gần đúng, nhưng máy không tự sạch</td></tr>
</tbody></table>
<p><strong>Controller</strong> (bộ điều phối của Jenkins), <strong>agent</strong> (máy làm việc), <strong>executor</strong> (suất chạy trên agent) đã học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-2-controller-agent">bài 1.2</a>.</p>

<h3>Chuẩn bị thư mục b92</h3>
<p>Đứng trong <code>jgc-lab</code>. Script trong <code>ci/</code> được mang theo nguyên vẹn, không sửa một dòng:</p>
<pre><code class="language-bash">mkdir b92
cp -R b91/ci b91/release.yml b92/
cp -R labflow/src labflow/test b92/
cd b92
node ../b91/03-mo-phong.mjs > goc.txt   <span class="tok-comment"># "ảnh chụp hành vi" của bản gốc</span></code></pre>

<h3>Bước 1: đừng dán nguyên khối run: sang sh</h3>
<p>Cách dịch nhanh nhất là chép khối <code>run:</code> của job <code>build</code> vào bước <code>sh</code> (bước chạy lệnh shell của Jenkins). Nhưng GitHub chạy khối đó bằng <code>bash</code>, còn <code>sh</code> của Jenkins dùng shell mặc định của máy. Trên Debian và Ubuntu, <code>/bin/sh</code> là <code>dash</code>. Lưu thành <code>01-shell.mjs</code>:</p>
<pre><code class="language-javascript">// Dán nguyên khối run: của job build sang bước sh thì sao? (shellcheck và dash chạy THẬT)
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import yaml from 'js-yaml';

const wf = yaml.load(fs.readFileSync('release.yml', 'utf8'));
const khoi = wf.jobs.build.steps.find((s) =&gt; s.run).run;
fs.writeFileSync('dan-nguyen.sh', &#96;#!/bin/sh&#92;n&#36;{khoi}&#96;);

const sc = spawnSync('shellcheck', ['-f', 'gcc', 'dan-nguyen.sh'], { encoding: 'utf8' });
console.log(&#96;shellcheck (coi là sh) -&gt; mã &#36;{sc.status}&#96;);
console.log(sc.stdout.trim());

const dong = khoi.split('&#92;n').find((d) =&gt; d.startsWith('image='));
console.log(&#96;&#92;nchạy riêng dòng: &#36;{dong}&#96;);
const env = { PATH: process.env.PATH, GITHUB_REPOSITORY: 'An/LabFlow', GITHUB_SHA: 'abc1234' };
const r = spawnSync('dash', ['-e', '-c', &#96;&#36;{dong}&#92;necho "$image"&#96;], { env, encoding: 'utf8' });
console.log(&#96;dash -&gt; mã &#36;{r.status}: &#36;{(r.stderr || r.stdout).trim()}&#96;);
fs.rmSync('dan-nguyen.sh');</code></pre>
<p>Chạy <code>node 01-shell.mjs</code> (chạy thật trên máy soạn: macOS arm64, Node 26.8.1, shellcheck 0.11.0):</p>
<div class="out">shellcheck (coi là sh) -&gt; mã 1
dan-nguyen.sh:3:16: warning: In POSIX sh, case modification is undefined. [SC3059]

chạy riêng dòng: image="ghcr.io/&#36;{GITHUB_REPOSITORY,,}:$GITHUB_SHA"
dash -&gt; mã 2: dash: 1: Bad substitution</div>
<p><code>&#36;{VAR,,}</code> (đổi thành chữ thường) là cú pháp riêng của bash. Cách port ở đây: ghi thẳng tên ảnh chữ thường vào biến <code>IMAGE_REPO</code>. Còn một khác biệt nữa: theo tài liệu bước <code>sh</code>, shell mặc định chạy với <code>-xe</code>, tức <strong>in từng lệnh ra log</strong>. Khối nào đụng bí mật thì mở đầu bằng <code>set +x</code>.</p>

<h3>Bước 2: trigger, một nửa nằm ngoài Jenkinsfile</h3>
<p><strong>Trigger</strong> (cái kích hoạt) của bản gốc là bốn dòng <code>on:</code>. Bên Jenkins, "sự kiện nào tạo lượt chạy" do cấu hình <strong>Multibranch Pipeline</strong> (job tự tạo job con cho từng nhánh và pull request) quyết định; xem lại <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-4-trigger">bài 2.4</a>. Ghi cấu hình đó thành tệp trong repo để còn review. Jenkins không tự đọc tệp này; nó là <em>biên bản</em> của những ô bạn đã bấm, và là đầu vào cho mô phỏng. Lưu <code>cau-hinh-job.json</code>:</p>
<pre><code class="language-json">{
  "loaiJob": "multibranch",
  "locTen": "main PR-*",
  "chienLuocPR": "Merging the pull request with the current target branch revision"
}</code></pre>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Nguồn nhánh biết pull request</div><div class="lz-nsub">Plugin GitHub Branch Source (GitLab thì GitLab Branch Source). Nguồn "Git" thường chỉ thấy nhánh, nên when changeRequest không bao giờ đúng.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chiến lược PR: gộp với nhánh đích</div><div class="lz-nsub">Chọn "Merging the pull request with the current target branch revision", không chọn "The current pull request revision".</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Lọc tên: main PR-*</div><div class="lz-nsub">Behaviour "Filter by name (with wildcards)". Bộ lọc so với tên của nhánh hoặc PR (PR-7; bên GitLab là MR-7), không phải tên nhánh đích.</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Báo cho Jenkins biết có thay đổi</div><div class="lz-nsub">Webhook (lời gọi báo sự kiện). Jenkins ở localhost không nhận được, nên đặt quét định kỳ trong cấu hình job.</div></div></div></div>
<p>Pull request đi vào nhánh khác <code>main</code> vẫn lọt qua bộ lọc tên. Vì vậy stage <code>test</code> có thêm <code>changeRequest target: 'main'</code> để chạy đúng phạm vi của <code>pull_request: branches: [main]</code>.</p>
<p>Repo công khai còn một ô phải nhìn: <strong>trust</strong> (mức tin cậy) cho PR từ fork (bản sao repo của người khác). Trợ giúp của plugin ghi: PR không được tin thì Jenkinsfile được lấy từ nhánh đích, để kẻ lạ không sửa Jenkinsfile gỡ các lớp bảo vệ. Đừng chọn "Everyone". Chi tiết cô lập build lạ ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-3-bao-mat-agent">bài 3.3</a>.</p>
<p><strong>Vì sao phải test commit gộp?</strong> Bài 9.1 đã hứa dựng tình huống này. Lưu <code>05-commit-gop.mjs</code>:</p>
<pre><code class="language-javascript">// Vì sao PR phải test commit GỘP: hai bên đều xanh, gộp vào thì đỏ. git và node --test chạy THẬT.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';

const kho = fs.mkdtempSync(path.join(os.tmpdir(), 'jgc92-'));
const git = (...a) =&gt; execFileSync('git', ['-C', kho, '-c', 'user.name=An',
  '-c', 'user.email=an@example.com', ...a], { encoding: 'utf8' });
const ghi = (ten, noiDung) =&gt; fs.writeFileSync(path.join(kho, ten), noiDung);
const luu = (tin) =&gt; { git('add', '-A'); git('commit', '-qm', tin); };
const thu = (nhan) =&gt; {
  const r = spawnSync('node', ['--test'], { cwd: kho, encoding: 'utf8' });
  console.log(&#96;&#36;{nhan.padEnd(34)} node --test -&gt; mã &#36;{r.status}&#96;);
  return r;
};
const testGoi = (tep, ham) =&gt; &#96;import { test } from 'node:test';
import assert from 'node:assert/strict';
import { goi } from './&#36;{tep}';
test('&#36;{ham}', () =&gt; assert.equal(goi(), 'A1'));
&#96;;

try {
  execFileSync('git', ['init', '-q', '-b', 'main', kho]);
  ghi('phong.mjs', "export const timPhong = () =&gt; 'A1';&#92;n");
  luu('goc');

  git('switch', '-qc', 'feature');
  ghi('bao-cao.mjs', "import { timPhong } from './phong.mjs';&#92;nexport const goi = () =&gt; timPhong();&#92;n");
  ghi('bao-cao.test.mjs', testGoi('bao-cao.mjs', 'bao cao'));
  luu('them bao cao');
  thu('đầu nhánh feature');

  git('switch', '-q', 'main');
  ghi('phong.mjs', "export const timPhongTrong = () =&gt; 'A1';&#92;n");
  ghi('lich.mjs', "import { timPhongTrong } from './phong.mjs';&#92;nexport const goi = () =&gt; timPhongTrong();&#92;n");
  ghi('lich.test.mjs', testGoi('lich.mjs', 'lich'));
  luu('doi ten ham');
  thu('main');

  git('switch', '-qc', 'gop-thu');
  git('merge', '-q', '--no-edit', 'feature');
  const r = thu('commit gộp thử (không xung đột)');
  console.log((r.stdout.split('&#92;n').find((d) =&gt; d.includes('SyntaxError')) ?? '').trim());
} finally {
  fs.rmSync(kho, { recursive: true, force: true });
}</code></pre>
<div class="out">đầu nhánh feature                  node --test -&gt; mã 0
main                               node --test -&gt; mã 0
commit gộp thử (không xung đột)    node --test -&gt; mã 1
SyntaxError: The requested module './phong.mjs' does not provide an export named 'timPhong'</div>
<p>Hai bên đều xanh, Git không báo xung đột, nhưng bản gộp vỡ. Chọn "head" (chỉ đầu nhánh) là bạn mất lớp chặn này mà không có dòng lỗi nào báo.</p>

<h3>Jenkinsfile của job CI</h3>
<p>Toàn bộ <code>release.yml</code> trừ job <code>deploy</code>. Lưu thành <code>Jenkinsfile</code> và đổi <code>ten-cua-ban</code> thành tên GitHub của bạn, viết thường:</p>
<pre><code class="language-java">// CI của LabFlow, port từ release.yml (bài 9.1). Job: Multibranch Pipeline.
pipeline {
  agent none
  environment {
    IMAGE_REPO = 'ghcr.io/ten-cua-ban/labflow'
  }
  stages {
    stage('huy-pr-cu') {
      when { changeRequest() }
      steps {
        script {
          def so = env.BUILD_NUMBER as int
          if (so &gt; 1) {
            milestone(so - 1)
          }
          milestone(so)
        }
      }
    }
    stage('test') {
      when {
        anyOf {
          branch 'main'
          changeRequest target: 'main'
        }
      }
      failFast true
      matrix {
        axes {
          axis {
            name 'NODE'
            values '22', '24'
          }
        }
        agent {
          docker {
            image "node:&#36;{NODE}-bookworm"
            label 'docker'
          }
        }
        options {
          timeout(time: 10, unit: 'MINUTES')
        }
        stages {
          stage('chay-test') {
            steps {
              sh './ci/test.sh'
              sh './ci/smoke.sh'
            }
          }
        }
      }
    }
    stage('build') {
      when {
        beforeAgent true
        branch 'main'
      }
      agent { label 'docker' }
      options { timeout(time: 15, unit: 'MINUTES') }
      steps {
        script {
          env.SHA = env.GIT_COMMIT
        }
        withCredentials([usernamePassword(credentialsId: 'ghcr-push',
            usernameVariable: 'GHCR_USER', passwordVariable: 'TOKEN')]) {
          sh '''
            set +x
            export DOCKER_CONFIG="$WORKSPACE_TMP/docker"
            trap 'rm -rf "$DOCKER_CONFIG"' EXIT
            echo "$TOKEN" | docker login ghcr.io -u "$GHCR_USER" --password-stdin
            image="$IMAGE_REPO:$SHA"
            docker build -t "$image" .
            docker push "$image"
          '''
        }
      }
    }
    stage('scan') {
      when {
        beforeAgent true
        branch 'main'
      }
      agent { label 'docker' }
      options { timeout(time: 10, unit: 'MINUTES') }
      steps {
        withCredentials([usernamePassword(credentialsId: 'ghcr-read',
            usernameVariable: 'GHCR_USER', passwordVariable: 'TOKEN')]) {
          sh '''
            set +x
            export DOCKER_CONFIG="$WORKSPACE_TMP/docker"
            export TMPDIR="$WORKSPACE_TMP"
            mkdir -p "$TMPDIR"
            trap 'rm -rf "$DOCKER_CONFIG"' EXIT
            echo "$TOKEN" | docker login ghcr.io -u "$GHCR_USER" --password-stdin
            ./ci/scan.sh "$IMAGE_REPO:$SHA"
          '''
        }
      }
    }
    stage('deploy') {
      when { branch 'main' }
      steps {
        build job: '/labflow-deploy/deploy-prod',
              parameters: [string(name: 'SHA', value: env.SHA)]
      }
    }
  }
}</code></pre>
<p>(Không chạy trong bài: máy soạn không có Jenkins. Trước khi commit, kiểm cú pháp bằng linter ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-1-cau-truc">bài 2.1</a>.)</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">agent none</span><span class="lz-v">Không giữ máy chung; stage nào cần thì tự xin.</span></div><div class="lz-layer"><span class="lz-k">huy-pr-cu</span><span class="lz-v">Chỉ PR: lượt mới qua milestone thì lượt cũ hơn của cùng PR bị huỷ.</span></div><div class="lz-layer"><span class="lz-k">test (matrix)</span><span class="lz-v">Hai ô Node 22 và 24, mỗi ô một container.</span></div><div class="lz-layer"><span class="lz-k">build, scan</span><span class="lz-v">Chỉ main. beforeAgent true: xét điều kiện trước khi xin máy.</span></div><div class="lz-layer"><span class="lz-k">deploy</span><span class="lz-v">Không SSH gì cả, chỉ gọi job deploy và chờ kết quả.</span></div></div>
<p>Đoạn <code>milestone</code> (cột mốc: lượt cũ không được vượt qua sau lượt mới) thay cho <code>cancel-in-progress</code> của PR. Tài liệu bước này viết: khi một lượt đi qua cột mốc, lượt cũ hơn đã qua cột trước mà chưa qua cột này sẽ bị huỷ. Ở đây mỗi lượt tự đặt số cột bằng số build của nó. Không dùng <code>disableConcurrentBuilds(abortPrevious: true)</code> ở đầu tệp, vì nó huỷ cả lượt <code>main</code> đang deploy (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-2-dieu-kien">bài 2.2</a>).</p>
<p><strong>Vì sao gọi hai lần, <code>milestone(so - 1)</code> rồi <code>milestone(so)</code>?</strong> <code>so</code> là số build. Ví dụ một PR có lượt #1 đang chạy test thì bạn đẩy thêm commit, sinh lượt #2:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Lượt #1</span><span class="lz-t">milestone(1)</span><span class="lz-d">so = 1 nên không có mốc 0. #1 qua mốc 1 rồi sang test.</span></div><div class="lz-step"><span class="lz-k">Lượt #2, lệnh đầu</span><span class="lz-t">milestone(1)</span><span class="lz-d">"Đứng cùng vạch": #2 qua đúng mốc mà #1 đã qua. #1 chưa bị gì.</span></div><div class="lz-step"><span class="lz-k">Lượt #2, lệnh sau</span><span class="lz-t">milestone(2)</span><span class="lz-d">#2 qua mốc 2. #1 đã qua mốc 1 mà chưa qua mốc 2.</span></div><div class="lz-step"><span class="lz-k">Kết quả</span><span class="lz-t">#1 bị huỷ</span><span class="lz-d">Chỉ còn #2 chạy tiếp.</span></div></div>
<p>Hai lệnh khớp đúng câu luật vừa trích: lượt mới đi qua một mốc thì lượt cũ đã qua mốc trước mà chưa qua mốc đó bị huỷ. Đọc thêm mã nguồn plugin (nhánh master) thì lượt cũ đang ở mốc nhỏ hơn cũng bị huỷ dù lượt mới không gọi lệnh đầu; bài vẫn giữ hai lệnh để bám câu chữ của tài liệu. Còn một ràng buộc: <strong>trong cùng một lượt, số mốc phải tăng dần</strong>. Gọi <code>milestone(2)</code> rồi gọi <code>milestone(2)</code> hoặc <code>milestone(1)</code> thì bước báo lỗi "Invalid ordinal" và lượt đó hỏng.</p>
<p>Hãy cho agent thêm nhãn <code>docker</code> và <code>deploy</code>: Manage Jenkins → Nodes → <code>agent1</code> → Labels: <code>linux docker deploy</code>.</p>

<h3>Bước 3: ma trận, fail-fast và thời hạn</h3>
<p><code>matrix</code> đã học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-3-song-song">bài 2.3</a>. Khi port, nhớ ba khác biệt:</p>
<ul>
<li>GitHub mặc định <code>fail-fast: true</code>. Jenkins mặc định để các ô chạy hết, nên phải viết <code>failFast true</code> ở stage chứa <code>matrix</code>.</li>
<li>GitHub cấp mỗi ô một máy mới. Lab của bạn có <code>agent1</code> một executor, nên hai ô <strong>xếp hàng</strong>. Kết quả giống, thời gian khác.</li>
<li><code>options</code> của stage được áp <em>trước khi</em> xin agent, nên đồng hồ <code>timeout</code> tính cả lúc chờ máy. <code>timeout-minutes</code> của GitHub tính thời gian job chạy.</li>
</ul>

<h3>Bước 4: bí mật và những thứ máy không tự dọn</h3>
<p><strong>Credential</strong> (thông tin đăng nhập Jenkins cất giữ) đã học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-2-credentials">bài 4.2</a>. Port thì có thêm một việc: <code>GITHUB_TOKEN</code> không tồn tại ngoài GitHub Actions. Theo tài liệu GHCR (kho ảnh của GitHub), đăng nhập từ ngoài cần <strong>personal access token loại classic</strong> (mã truy cập cá nhân). Tạo hai cái, cất vào <strong>folder</strong> (thư mục chứa job) tên <code>labflow-ci</code>:</p>
<table><thead><tr><th>Credential ID</th><th>Loại</th><th>Quyền</th><th>Folder</th></tr></thead><tbody>
<tr><td><code>ghcr-push</code></td><td>Username with password</td><td><code>write:packages</code></td><td><code>labflow-ci</code></td></tr>
<tr><td><code>ghcr-read</code></td><td>Username with password</td><td><code>read:packages</code></td><td><code>labflow-ci</code></td></tr>
<tr><td><code>labflow-vps-key</code></td><td>SSH Username with private key</td><td>chỉ chạy <code>deploy &lt;sha&gt;</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-3-deploy-vps">bài 8.3</a>)</td><td><code>labflow-deploy</code></td></tr>
<tr><td><code>labflow-known-hosts</code></td><td>Secret file</td><td>dấu vân tay máy chủ</td><td><code>labflow-deploy</code></td></tr>
</tbody></table>
<p>Token của người thật có hạn và gắn với tài khoản người đó. Ghi ngày hết hạn và người chịu trách nhiệm; đó là việc mà trước đây <code>GITHUB_TOKEN</code> tự lo.</p>
<p>Trong hai khối <code>sh</code> có ba điểm đáng đọc kỹ, vì bản gốc không phải lo:</p>
<ul>
<li><code>DOCKER_CONFIG="$WORKSPACE_TMP/docker"</code> và <code>trap … EXIT</code>: <code>docker login</code> ghi thông tin đăng nhập xuống đĩa. Máy GitHub bị bỏ sau job, còn agent của bạn thì ở lại. Ta ghi vào thư mục tạm của lượt build rồi xoá.</li>
<li><code>sh '''…'''</code> dùng <strong>nháy đơn</strong>: shell mới là bên mở biến, Groovy không chèn bí mật vào chuỗi lệnh (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-3-ro-ri">bài 4.3</a>).</li>
<li><code>TMPDIR="$WORKSPACE_TMP"</code>: dòng này chống một lỗi nguy hiểm, xem ngay dưới.</li>
</ul>
<p><code>ci/scan.sh</code> chép <code>/app</code> ra thư mục tạm rồi chạy <code>docker run -v thư-mục:/quet</code>. Ở lab 3.1, Docker daemon (tiến trình làm việc thật của Docker) nằm ở container <code>dind</code>, không cùng máy với agent. Đường dẫn bên trái <code>-v</code> được hiểu <strong>trên máy của daemon</strong>. Hai bên chỉ dùng chung <code>/home/jenkins/agent</code>. Nếu thư mục tạm nằm ở <code>/tmp</code> của agent, daemon không thấy nó và gắn vào một thư mục rỗng. Máy quét làm gì với thư mục rỗng? Lưu <code>06-quet-rong.mjs</code>:</p>
<pre><code class="language-javascript">// Cửa quét xanh giả: daemon Docker không thấy thư mục thì máy quét nhận một thư mục RỖNG.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';

const tam = path.resolve('tam-quet');
fs.rmSync(tam, { recursive: true, force: true });
fs.mkdirSync(&#96;&#36;{tam}/co-bi-mat&#96;, { recursive: true });
fs.mkdirSync(&#96;&#36;{tam}/rong&#96;);
const chu = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
const gia = ['ghp', Array.from(crypto.randomBytes(36), (b) =&gt; chu[b % chu.length]).join('')].join('_');
fs.writeFileSync(&#96;&#36;{tam}/co-bi-mat/cau-hinh.js&#96;, &#96;export const token = '&#36;{gia}';&#92;n&#96;);
try {
  for (const [nhan, thuMuc] of [['thư mục có token giả', 'co-bi-mat'], ['thư mục rỗng', 'rong']]) {
    const r = spawnSync('./ci/scan.sh', [&#96;&#36;{tam}/&#36;{thuMuc}&#96;], { encoding: 'utf8' });
    console.log(&#96;&#36;{nhan.padEnd(22)} -&gt; mã thoát &#36;{r.status}&#96;);
    console.log(r.stderr.split('&#92;n').filter((d) =&gt; /scanned|leaks/.test(d))
      .map((d) =&gt; &#96;  &#36;{d.replace(/^&#92;S+&#92;s+&#92;S+&#92;s+/, '')}&#96;).join('&#92;n'));
  }
} finally {
  fs.rmSync(tam, { recursive: true, force: true });
}</code></pre>
<p>Chạy thật với gitleaks 8.30.1; thời gian quét là của một lần chạy:</p>
<div class="out">thư mục có token giả   -&gt; mã thoát 3
  scanned ~65 bytes (65 bytes) in 3.04ms
  leaks found: 1
thư mục rỗng           -&gt; mã thoát 0
  scanned ~0 bytes (0) in 974µs
  no leaks found</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "stage quét xanh nghĩa là ảnh sạch".</strong> Quét thư mục rỗng cũng cho mã thoát 0, giống hệt ảnh sạch. Demo trên chỉ chứng minh nửa này; nửa "daemon gắn thư mục rỗng" là hành vi của Docker, máy soạn không chạy. Cách tránh: đặt <code>TMPDIR</code> vào vùng dùng chung, và <strong>bắt buộc chạy phép thử T5</strong> (cài token giả vào ảnh, stage quét phải đỏ). Ở log, dòng "scanned" mà gần 0 byte là dấu hiệu máy quét không nhận được gì.</p></div>

<h3>Bước 5: environment production, thứ Jenkins không có sẵn</h3>
<p>Ở GitHub, <code>environment</code> (môi trường triển khai) làm hai việc: giữ job lại chờ người duyệt, và <strong>chỉ trao bí mật sau khi được duyệt</strong>. Trong declarative Jenkinsfile, <code>environment { }</code> chỉ là biến môi trường, trùng tên nhưng khác việc.</p>
<p>Nhiều người port như sau: cất khoá SSH vào Jenkins, viết <code>when { branch 'main' }</code> rồi coi là an toàn. <strong>Không phải.</strong> Trong job multibranch, Jenkinsfile của nhánh nào chạy cho nhánh đó. Với bộ lọc <code>main PR-*</code>, chỉ đẩy nhánh thì chưa có gì chạy. Nhưng người đẩy được nhánh <strong>và mở pull request</strong> từ nó (hoặc bất kỳ ai đẩy được nhánh, nếu job không lọc tên) có thể sửa Jenkinsfile để lấy khoá: xoá dòng <code>when</code> và gọi <code>withCredentials</code> với đúng ID. <code>when</code> là <em>điều kiện chạy</em>, không phải <em>quyền</em>. Giống tấm biển "chỉ nhân viên" dán trên cửa mà ai cũng gỡ được.</p>
<p>Cách ghép: chuyển phần deploy sang một job <strong>riêng</strong>, kiểu "Pipeline script from SCM", nhánh <code>*/main</code>, Script Path <code>Jenkinsfile.deploy</code>, đặt trong folder <code>labflow-deploy</code>. Credential của folder đó chỉ job nằm trong folder dùng được. Lưu thành <code>Jenkinsfile.deploy</code>:</p>
<pre><code class="language-java">// Deploy production. Job riêng trong folder labflow-deploy, đọc tệp này TỪ main.
pipeline {
  agent none
  parameters {
    string(name: 'SHA', defaultValue: '', description: 'Commit 40 ký tự hex đã qua CI')
  }
  environment {
    DEPLOY_HOST = 'vps.example.com'
    APP_URL = 'https://labflow.example.com'
  }
  stages {
    stage('kiem-sha') {
      agent { label 'deploy' }
      steps {
        sh './ci/kiem-sha.sh "$SHA"'
        script {
          currentBuild.displayName = "#&#36;{env.BUILD_NUMBER} &#36;{params.SHA.take(7)}"
        }
        milestone(1)
      }
    }
    stage('duyet') {
      options { timeout(time: 24, unit: 'HOURS') }
      input {
        message 'Deploy lên production?'
        ok 'Deploy'
        submitter 'release-team'
        submitterParameter 'NGUOI_DUYET'
      }
      steps {
        milestone(2)
        echo "Người duyệt: &#36;{NGUOI_DUYET}"
      }
    }
    stage('deploy') {
      agent { label 'deploy' }
      steps {
        lock(resource: 'labflow-production') {
          timeout(time: 15, unit: 'MINUTES') {
            withCredentials([
              sshUserPrivateKey(credentialsId: 'labflow-vps-key', keyFileVariable: 'SSH_KEY_FILE'),
              file(credentialsId: 'labflow-known-hosts', variable: 'KNOWN_HOSTS_FILE')
            ]) {
              sh './ci/deploy.sh "$SHA"'
            }
          }
        }
      }
    }
  }
}</code></pre>
<p>(Không chạy trong bài. Đổi hai giá trị ở <code>environment</code> cho máy tập. Lab một người chưa có nhóm <code>release-team</code>: thay bằng ID người dùng của bạn. Job có <code>parameters</code> phải chạy một lần thì Jenkins mới biết tham số.)</p>
<p>SHA đi từ job CI sang là <strong>dữ liệu từ bên ngoài</strong>: ai bấm "Build with Parameters" cũng gõ được. Vì vậy nó được truyền qua biến <code>"$SHA"</code>, không nội suy vào chuỗi Groovy, và phải qua cổng <code>ci/kiem-sha.sh</code> trước:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dùng: ci/kiem-sha.sh &lt;sha&gt;. Chỉ cho qua commit đã nằm trên main.
set -euo pipefail
sha="&#36;{1:-}"
main="&#36;{MAIN_REF:-refs/remotes/origin/main}"
if ! [[ "$sha" =~ ^[0-9a-f]{40}$ ]]; then
  echo "TU CHOI: khong phai SHA 40 ky tu"
  exit 2
fi
if ! git merge-base --is-ancestor "$sha" "$main" 2&gt;/dev/null; then
  echo "TU CHOI: &#36;{sha:0:7} khong nam tren main"
  exit 3
fi
echo "CHO PHEP: &#36;{sha:0:7}"</code></pre>
<p><code>git merge-base --is-ancestor</code> hỏi: commit này có nằm trong lịch sử của <code>main</code> không? Thử cổng với một kho Git tạm. Lưu <code>07-cong-sha.mjs</code>:</p>
<pre><code class="language-javascript">// Cổng của job deploy: chạy THẬT ci/kiem-sha.sh trên một kho Git tạm.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';

const kho = fs.mkdtempSync(path.join(os.tmpdir(), 'jgc92-'));
const git = (...a) =&gt; execFileSync('git', ['-C', kho, '-c', 'user.name=An',
  '-c', 'user.email=an@example.com', ...a], { encoding: 'utf8' }).trim();
const commit = (tin) =&gt; { git('commit', '-q', '--allow-empty', '-m', tin); return git('rev-parse', 'HEAD'); };
try {
  execFileSync('git', ['init', '-q', '-b', 'main', kho]);
  const tren = commit('da merge');
  git('switch', '-qc', 'la');
  const ngoai = commit('chua ai review');
  const script = path.resolve('ci/kiem-sha.sh');
  const thu = [
    ['commit đã nằm trên main', tren],
    ['commit chỉ có ở nhánh lạ', ngoai],
    ['SHA bịa đủ 40 ký tự', 'f'.repeat(40)],
    ['chữ latest', 'latest'],
    ['chuỗi cài lệnh', &#96;&#36;{tren}; echo BI-CHIEM&#96;],
  ];
  for (const [nhan, sha] of thu) {
    const r = spawnSync(script, [sha], { cwd: kho, env: { ...process.env, MAIN_REF: 'main' }, encoding: 'utf8' });
    const ra = r.stdout.trim().replace(/[0-9a-f]{7}(?= khong|$)/, '(sha)');
    console.log(&#96;&#36;{nhan.padEnd(26)} mã &#36;{r.status}  &#36;{ra}&#96;);
  }
} finally {
  fs.rmSync(kho, { recursive: true, force: true });
}</code></pre>
<div class="out">commit đã nằm trên main    mã 0  CHO PHEP: (sha)
commit chỉ có ở nhánh lạ   mã 3  TU CHOI: (sha) khong nam tren main
SHA bịa đủ 40 ký tự        mã 3  TU CHOI: (sha) khong nam tren main
chữ latest                 mã 2  TU CHOI: khong phai SHA 40 ky tu
chuỗi cài lệnh             mã 2  TU CHOI: khong phai SHA 40 ky tu</div>
<div class="callout warn"><p><strong>Chưa tương đương hoàn toàn, hãy ghi vào phiếu việc:</strong> (1) theo tài liệu Jenkins, mặc định build chạy dưới danh nghĩa SYSTEM, gọi được job khác, nên người đẩy được nhánh và mở PR (hoặc job không lọc tên) có thể sửa Jenkinsfile để <em>gọi</em> <code>deploy-prod</code>. Nó bị chặn bởi kiểm SHA và người duyệt, không bị chặn ngay từ cửa. (2) Cổng chỉ kiểm commit nằm trên <code>main</code>, không kiểm lượt CI của commit đó đã xanh. Người duyệt phải mở lượt CI ra xem. (3) Cũng bằng đường đó (sửa Jenkinsfile trong PR từ nhánh cùng repo, hoặc job không lọc tên), họ vẫn dùng được <code>ghcr-push</code>, tức có thể đẩy đè một tag ảnh. Muốn chặt hơn: deploy theo digest (mã băm nội dung ảnh) và giới hạn ai được đẩy nhánh. (4) Lab gắn cả hai nhãn <code>docker</code> và <code>deploy</code> cho <code>agent1</code>. Jenkinsfile của PR chạy được lệnh ngay trên máy sẽ giữ tệp khoá SSH của lượt deploy, nên có thể đọc được tệp đó trong lúc deploy: chạy song song nếu agent có nhiều executor, hoặc để lại tiến trình nền chờ sẵn nếu chỉ có một. Tách folder không chặn được đường này. Production phải dùng <strong>agent deploy riêng, không nhận build CI hay PR</strong>. Đổi nhãn thôi chưa đủ, vì Jenkinsfile của PR cũng tự ghi được <code>label &#39;deploy&#39;</code>; phải có cơ chế giới hạn job nào được chạy trên agent đó (ví dụ plugin Job Restrictions, chưa thử trong bài).</p></div>

<h3>Bước 6: duyệt tay bằng input, khoá bằng lock</h3>
<p><code>input</code> (dừng lại chờ người bấm) đặt ở một stage riêng có <code>agent none</code> ở cấp pipeline, nên lúc chờ không chiếm executor. Tách stage duyệt khỏi stage deploy để 24 giờ chờ duyệt không lẫn vào 15 phút deploy. Ba điều về <code>input</code> phải biết trước khi gọi nó là "cửa duyệt":</p>
<ul>
<li><code>submitter</code> là danh sách người hoặc nhóm được duyệt. Bỏ trống thì ai có quyền build job đó đều duyệt được (theo mã nguồn plugin).</li>
<li>Cũng theo mã nguồn plugin: <strong>quản trị Jenkins duyệt được dù không có tên trong <code>submitter</code></strong>.</li>
<li>GitHub có tuỳ chọn cấm tự duyệt (prevent self-review). Tài liệu <code>input</code> không có tuỳ chọn tương tự. <code>submitterParameter</code> ghi lại ai đã bấm để còn đối chiếu; nó không chặn.</li>
</ul>
<p><code>lock</code> giữ cho hai lượt deploy không chạy chồng. Nhưng khoá chỉ lo "không cùng lúc", không lo "đúng thứ tự". Giả sử hai lượt cùng chờ duyệt và người trực bấm lượt mới trước, lượt cũ sau. Lưu <code>08-thu-tu.mjs</code>:</p>
<pre><code class="language-javascript">// MÔ PHỎNG thứ tự duyệt: hai lượt deploy #41 (bản cũ) và #42 (bản mới) cùng chờ ở input.
function chay(coMilestone) {
  const luot = [41, 42].map((so) =&gt; ({ so, tinhTrang: 'chờ duyệt' }));
  let dangChay = 'bản 40';
  const nhatKy = [];
  for (const so of [42, 41]) {      // người duyệt bấm #42 trước, #41 sau
    const l = luot.find((x) =&gt; x.so === so);
    if (l.tinhTrang !== 'chờ duyệt') { nhatKy.push(&#96;bấm duyệt #&#36;{so}: không còn nút (&#36;{l.tinhTrang})&#96;); continue; }
    if (coMilestone) {              // qua milestone(2): lượt CŨ HƠN chưa qua bị huỷ
      for (const cu of luot) if (cu.so &lt; so &amp;&amp; cu.tinhTrang === 'chờ duyệt') cu.tinhTrang = 'ABORTED';
    }
    l.tinhTrang = 'đã deploy';
    dangChay = &#96;bản &#36;{so}&#96;;
    nhatKy.push(&#96;bấm duyệt #&#36;{so}: deploy bản &#36;{so}&#96;);
  }
  return [...nhatKy, &#96;production cuối cùng chạy: &#36;{dangChay}&#96;];
}

console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/pipeline/steps/pipeline-milestone-step');
console.log('-- chỉ có lock');
console.log(chay(false).join('&#92;n'));
console.log('-- lock + milestone(1), milestone(2)');
console.log(chay(true).join('&#92;n'));</code></pre>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/pipeline/steps/pipeline-milestone-step
-- chỉ có lock
bấm duyệt #42: deploy bản 42
bấm duyệt #41: deploy bản 41
production cuối cùng chạy: bản 41
-- lock + milestone(1), milestone(2)
bấm duyệt #42: deploy bản 42
bấm duyệt #41: không còn nút (ABORTED)
production cuối cùng chạy: bản 42</div>
<p>Hai <code>milestone(1)</code>, <code>milestone(2)</code> trong <code>Jenkinsfile.deploy</code> làm lượt cũ đang chờ bị huỷ khi lượt mới được duyệt. Đây là mô phỏng theo luật trong tài liệu; hãy thử lại trên Jenkins thật. Hành vi này không y hệt <code>concurrency</code> của GitHub. Và nếu bạn <em>cố ý</em> quay về bản cũ, hãy chạy một lượt deploy <strong>mới</strong> với SHA cũ.</p>

<h3>Soát tĩnh trước khi đưa lên Jenkins</h3>
<p>Không cần Jenkins vẫn bắt được vài lỗi port: khối <code>sh</code> sai cú pháp, tên biến GitHub còn sót, <code>sh</code> dùng nháy kép, khoá production lọt vào tệp CI. Lưu <code>02-soat.mjs</code>:</p>
<pre><code class="language-javascript">// Soát hai Jenkinsfile bằng những gì KHÔNG cần Jenkins: rút khối sh, đưa cho shellcheck THẬT.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

function soat(ten, ma) {
  const khoi = [...ma.matchAll(/&#92;bsh&#92;s+('''|""")([&#92;s&#92;S]*?)&#92;1|&#92;bsh&#92;s+(['"])(.*?)&#92;3&#92;s*$/gm)]
    .map((m) =&gt; ({ nhay: m[1] ?? m[3], than: m[2] ?? m[4] }));
  let canhBao = 0;
  for (const k of khoi) {
    const r = spawnSync('shellcheck', ['-s', 'sh', '-e', 'SC2154', '-'], { input: &#96;&#36;{k.than}&#92;n&#96; });
    if (r.status !== 0) canhBao += 1;
  }
  const nhayKep = khoi.filter((k) =&gt; k.nhay.startsWith('"')).length;
  const sot = [...new Set(ma.match(/GITHUB_&#92;w+|RUNNER_TEMP|&#92;$&#92;{&#92;{[^}]*&#92;}&#92;}/g) ?? [])];
  const cred = [...ma.matchAll(/credentialsId:&#92;s*'([^']+)'/g)].map((m) =&gt; m[1]);
  console.log(&#96;== &#36;{ten}&#96;);
  console.log(&#96;  khối sh: &#36;{khoi.length}, shellcheck kêu: &#36;{canhBao}, nháy kép: &#36;{nhayKep}&#96;);
  console.log(&#96;  còn sót tên của GitHub: &#36;{sot.join(' ') || 'không'}&#96;);
  console.log(&#96;  credential dùng đến: &#36;{cred.join(' ') || 'không'}&#96;);
}

for (const t of ['Jenkinsfile', 'Jenkinsfile.deploy']) soat(t, fs.readFileSync(t, 'utf8'));
// Một đoạn dịch vội, để thấy bộ soát bắt được gì
soat('doan-dich-voi', &#96;
  sh """
    image="ghcr.io/&#92;&#36;{GITHUB_REPOSITORY,,}:&#92;&#36;{GITHUB_SHA}"
    echo &#92;&#36;{TOKEN} | docker login ghcr.io -u ci --password-stdin
  """
&#96;);
const r = spawnSync('shellcheck', ['ci/kiem-sha.sh', 'ci/deploy.sh', 'ci/scan.sh', 'ci/smoke.sh', 'ci/test.sh']);
console.log(&#96;shellcheck ci/*.sh -&gt; mã &#36;{r.status}&#96;);</code></pre>
<div class="out">== Jenkinsfile
  khối sh: 4, shellcheck kêu: 0, nháy kép: 0
  còn sót tên của GitHub: không
  credential dùng đến: ghcr-push ghcr-read
== Jenkinsfile.deploy
  khối sh: 2, shellcheck kêu: 0, nháy kép: 0
  còn sót tên của GitHub: không
  credential dùng đến: labflow-vps-key labflow-known-hosts
== doan-dich-voi
  khối sh: 1, shellcheck kêu: 1, nháy kép: 1
  còn sót tên của GitHub: GITHUB_REPOSITORY GITHUB_SHA
  credential dùng đến: không
shellcheck ci/*.sh -&gt; mã 0</div>
<p>Đọc dòng "credential dùng đến": tệp CI không nhắc tới <code>labflow-vps-key</code>. Đây là kiểm chữ, không phải kiểm quyền; quyền do folder quyết định.</p>

<h3>So kết quả hai bên</h3>
<p>So ở ba mức, từ rẻ tới đắt.</p>
<p><strong>Mức 1 — cùng script, cùng output.</strong> <code>ci/test.sh</code> đã đọc sẵn <code>GITHUB_SHA</code> hoặc <code>GIT_COMMIT</code>. Lưu <code>04-hai-ben.mjs</code>:</p>
<pre><code class="language-javascript">// Cùng script, hai bộ biến môi trường: GitHub Actions và Jenkins. Chạy THẬT, so từng ký tự.
import { execFileSync } from 'node:child_process';

const SHA = '3f9c2d1a'.repeat(5);
function chay(env) {
  const o = { env: { PATH: process.env.PATH, PORT: '20401', ...env }, encoding: 'utf8', timeout: 15000, stdio: 'pipe' };
  return ['./ci/test.sh', './ci/smoke.sh'].map((s) =&gt; execFileSync(s, o)).join('');
}

const gha = chay({ GITHUB_SHA: SHA });
const jen = chay({ GIT_COMMIT: SHA });
console.log(jen.trim());
console.log(&#96;&#92;nGITHUB_SHA và GIT_COMMIT cho output giống hệt: &#36;{gha === jen}&#96;);
console.log(&#96;quên cả hai biến, dòng đầu: &#36;{chay({}).split('&#92;n')[0]}&#96;);</code></pre>
<div class="out">== test LabFlow @ 3f9c2d1 ==
..
== xong ==
200 /health
200 /api/phong
200 /api/trung?phong=A1&amp;tu=8&amp;den=10
SMOKE OK

GITHUB_SHA và GIT_COMMIT cho output giống hệt: true
quên cả hai biến, dòng đầu: == test LabFlow @ local ==</div>
<p><strong>Mức 2 — cùng sáu tình huống.</strong> Đây là <strong>mô phỏng</strong>: nó đọc chính hai Jenkinsfile, chỉ hiểu <code>when</code> với <code>branch</code>/<code>changeRequest</code>, thứ tự stage, <code>input</code> và bộ lọc tên. Nó bỏ qua ma trận, <code>milestone</code>, <code>lock</code>, <code>timeout</code>, credential và job deploy chi tiết. Lưu <code>03-mo-phong.mjs</code>:</p>
<pre><code class="language-javascript">// MÔ PHỎNG: đọc CHÍNH Jenkinsfile và Jenkinsfile.deploy, so sáu tình huống với bản GitHub (goc.txt).
import fs from 'node:fs';

function stages(tep) {
  const ma = fs.readFileSync(tep, 'utf8');
  const khoi = (tu) =&gt; {            // đếm ngoặc từ vị trí tu
    let sau = 0;
    for (let i = ma.indexOf('{', tu); i &lt; ma.length; i++) {
      if (ma[i] === '{') sau++;
      if (ma[i] === '}' &amp;&amp; --sau === 0) return ma.slice(tu, i + 1);
    }
    throw new Error('thiếu ngoặc đóng');
  };
  return [...ma.matchAll(/^ {4}stage&#92;('([^']+)'&#92;)/gm)].map((m) =&gt; {
    const than = khoi(m.index);
    const w = than.match(/^ {6}when &#92;{[&#92;s&#92;S]*?(?:&#92;}$|^ {6}&#92;})/m)?.[0] ?? '';
    return { ten: m[1], when: w, coInput: /^ {6}input &#92;{/m.test(than) };
  });
}

function dung(when, e) {            // chỉ hiểu đúng các điều kiện bài dùng
  if (!when) return true;
  const ve = [];
  if (/branch 'main'/.test(when)) ve.push(!e.pr &amp;&amp; e.nhanh === 'main');
  if (/changeRequest&#92;(&#92;)/.test(when)) ve.push(Boolean(e.pr));
  if (/changeRequest target: 'main'/.test(when)) ve.push(e.pr === 'main');
  if (!ve.length) throw new Error(&#96;điều kiện lạ: &#36;{when}&#96;);
  return ve.some(Boolean);
}

function coRun(cauHinh, e) {        // bộ lọc tên so với tên head: main, PR-7, feature/x
  if (!cauHinh.locTen) return true;
  const head = e.pr ? 'PR-7' : e.nhanh;
  return cauHinh.locTen.split(' ').some((m) =&gt; new RegExp(&#96;^&#36;{m.replace(/&#92;*/g, '.*')}$&#96;).test(head));
}

const ci = stages('Jenkinsfile');
const cd = stages('Jenkinsfile.deploy');

function chay(cauHinh, e) {
  if (!coRun(cauHinh, e)) return 'không tạo run nào';
  const kq = { test: 'bỏ qua', build: 'bỏ qua', scan: 'bỏ qua', deploy: 'bỏ qua' };
  let dut = false;
  for (const s of ci) {
    if (dut || !dung(s.when, e) || !(s.ten in kq)) continue;
    if (s.ten === 'deploy') {       // gọi job deploy: dừng ở stage có input
      const tuChoi = cd.some((x) =&gt; x.coInput) &amp;&amp; e.tuChoi;
      kq.deploy = tuChoi ? 'bị từ chối' : 'ok';
      continue;
    }
    kq[s.ten] = e.hong === s.ten ? 'ĐỎ' : 'ok';
    dut = kq[s.ten] === 'ĐỎ';
  }
  return Object.entries(kq).map(([k, v]) =&gt; &#96;&#36;{k}=&#36;{v}&#96;).join('  ');
}

const su = {
  'PR vào main, test xanh': { pr: 'main' },
  'PR vào main, test đỏ': { pr: 'main', hong: 'test' },
  'push main, có duyệt': { nhanh: 'main' },
  'push main, người duyệt từ chối': { nhanh: 'main', tuChoi: true },
  'push main, quét thấy bí mật': { nhanh: 'main', hong: 'scan' },
  'push nhánh feature/x': { nhanh: 'feature/x' },
};

const goc = {};
const dongGoc = fs.readFileSync('goc.txt', 'utf8').trim().split('&#92;n').slice(1);
for (let i = 0; i &lt; dongGoc.length; i += 2) goc[dongGoc[i].trim()] = dongGoc[i + 1].trim();

const cauHinh = JSON.parse(fs.readFileSync('cau-hinh-job.json', 'utf8'));
console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/syntax');
for (const [nhan, ch] of [['có lọc tên', cauHinh], ['quên lọc tên', {}]]) {
  console.log(&#96;&#92;n== job &#36;{nhan}&#96;);
  let khop = 0;
  for (const [ten, e] of Object.entries(su)) {
    const moi = chay(ch, e);
    const dau = moi === goc[ten];
    if (dau) khop++;
    console.log(&#96;&#36;{dau ? 'KHỚP' : 'LỆCH'}  &#36;{ten}&#96;);
    if (!dau) console.log(&#96;      GitHub : &#36;{goc[ten]}&#92;n      Jenkins: &#36;{moi}&#96;);
  }
  console.log(&#96;&#36;{khop}/&#36;{Object.keys(su).length} tình huống khớp bản gốc&#96;);
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/syntax

== job có lọc tên
KHỚP  PR vào main, test xanh
KHỚP  PR vào main, test đỏ
KHỚP  push main, có duyệt
KHỚP  push main, người duyệt từ chối
KHỚP  push main, quét thấy bí mật
KHỚP  push nhánh feature/x
6/6 tình huống khớp bản gốc

== job quên lọc tên
KHỚP  PR vào main, test xanh
KHỚP  PR vào main, test đỏ
KHỚP  push main, có duyệt
KHỚP  push main, người duyệt từ chối
KHỚP  push main, quét thấy bí mật
LỆCH  push nhánh feature/x
      GitHub : không tạo run nào
      Jenkins: test=bỏ qua  build=bỏ qua  scan=bỏ qua  deploy=bỏ qua
5/6 tình huống khớp bản gốc</div>
<p>Quên bộ lọc tên thì mọi stage vẫn bị bỏ qua, nhưng nhánh lạ vẫn sinh một lượt build, và Jenkinsfile của nhánh đó vẫn được thực thi.</p>
<p><strong>Mức 3 — chín phép thử T1–T9 trên Jenkins thật.</strong></p>
<table><thead><tr><th>Mã</th><th>Làm gì trên Jenkins</th><th>Bằng chứng</th></tr></thead><tbody>
<tr><td>T1, T2</td><td>Mở PR xanh, rồi PR có test sai. Đặt trạng thái Jenkins gửi về làm check bắt buộc trong luật nhánh.</td><td>Link build; nút merge bị khoá</td></tr>
<tr><td>T3, T4</td><td>Merge; xem job deploy dừng ở <code>input</code>; bấm Abort.</td><td>Tag ảnh; log; phiên bản trên VPS không đổi</td></tr>
<tr><td>T5</td><td>Repo tập: sinh token giả vào <code>src/</code> trước <code>docker build</code>.</td><td><code>scan</code> đỏ, không có lượt deploy mới</td></tr>
<tr><td>T6</td><td>VPS tập trả 404 riêng cho SHA thử (cách làm ở bài 9.1).</td><td>Log "quay lui", cả hai job đỏ</td></tr>
<tr><td>T7</td><td>Merge hai lần sát nhau, duyệt cũ trước mới sau; rồi lặp lại theo thứ tự ngược.</td><td>Giờ chạy của hai lượt; phiên bản cuối</td></tr>
<tr><td>T8</td><td>Đẩy một nhánh cùng repo có Jenkinsfile đã sửa để <code>withCredentials</code> khoá VPS, rồi mở PR vào <code>main</code> (cách làm ngay dưới bảng). Không merge.</td><td>Build <code>PR-n</code> đỏ vì không tìm thấy credential</td></tr>
<tr><td>T9</td><td>Tải log mọi lượt, tìm khoá và token.</td><td>Không thấy gì</td></tr>
</tbody></table>
<p><strong>Cách làm T8.</strong> Chỉ đẩy nhánh lạ thì job (lọc <code>main PR-*</code>) không tạo build nào, nên bạn không thấy được gì. Phải đẩy nhánh rồi <strong>mở PR vào <code>main</code> từ chính repo đó</strong> (không phải từ fork): job con <code>PR-n</code> chạy Jenkinsfile của PR. Thêm một stage mới, <strong>không có <code>when</code></strong>, đặt đầu khối <code>stages</code>. Pipeline đang <code>agent none</code> nên stage này phải tự khai <code>agent</code>:</p>
<pre><code class="language-java">stage('thu-t8') {
  agent { label 'linux' }
  steps {
    withCredentials([sshUserPrivateKey(credentialsId: 'labflow-vps-key', keyFileVariable: 'K')]) {
      echo 'LAY DUOC KHOA'
    }
  }
}</code></pre>
<p>Đạt: build đỏ vì không tìm thấy credential <code>labflow-vps-key</code>, và log không có dòng <code>LAY DUOC KHOA</code>.</p>
<p><strong>Biến thể: gọi job deploy.</strong> Trên nhánh thử, commit một thay đổi vô hại trước và chép SHA của nó bằng <code>git rev-parse HEAD</code> (commit này không nằm trên <code>main</code>). Rồi <em>thay</em> stage trên bằng stage dưới, dán SHA vào, commit và đẩy lên cùng PR. Bước <code>build job:</code> không cần agent:</p>
<pre><code class="language-java">stage('thu-t8-goi-job') {
  steps {
    build job: '/labflow-deploy/deploy-prod',
          parameters: [string(name: 'SHA', value: 'DAN_SHA_40_KY_TU_VAO_DAY')]
  }
}</code></pre>
<p>Đạt: lượt <code>deploy-prod</code> đỏ ở <code>kiem-sha</code> (mở log của job deploy để chắc nó đỏ vì lý do này). Xong thì đóng PR và xoá nhánh, <strong>không merge</strong>.</p>
<p>Ghi kết quả vào <code>b92/ket-qua-jenkins.json</code> theo mẫu (<code>thay</code> = điều quan sát được, <code>bangChung</code> = bằng chứng):</p>
<pre><code class="language-json">{
  "T1": { "thay": "chi-test", "bangChung": "" }
}</code></pre>
<p>Mẫu mới có T1; thêm T2–T9 cùng cấu trúc. Giá trị <code>thay</code> là đúng những gì bạn quan sát, viết theo bộ từ ở trường <code>mong</code> trong <code>b91/tieu-chi.json</code>, vì bộ chấm so khớp đúng chuỗi: <code>chi-test</code> (chỉ chạy test), <code>bi-chan</code> (bị chặn), <code>cho-duyet</code> (dừng chờ duyệt), <code>khong-doi</code> (production không đổi), <code>lui-va-do</code> (quay lui và vẫn đỏ), <code>tuan-tu</code> (deploy lần lượt), <code>khong-lay-duoc</code> (không lấy được khoá), <code>khong-thay</code> (không thấy trong log). Thấy khác thì ghi khác, đừng chép từ cho khớp.</p>
<p>Chấm bằng bộ chấm của bài 9.1: <code>cd ../b91 &amp;&amp; node 06-nghiem-thu.mjs ../b92/ket-qua-jenkins.json</code>. Ô bằng chứng để trống thì vẫn là CHƯA.</p>

<h3>Thứ GitHub có mà Jenkins phải tự làm</h3>
<table><thead><tr><th>GitHub làm sẵn</th><th>Bên Jenkins bạn làm</th><th>Quên thì sao</th></tr></thead><tbody>
<tr><td>Máy mới mỗi job</td><td>Xoá tệp nhạy cảm; test trong container; tách agent deploy</td><td>Rác và bí mật lượt trước còn lại</td></tr>
<tr><td>Cấp token tự động, hết hạn theo job</td><td>Tạo, cất, xoay (đổi định kỳ) token</td><td>Token hết hạn giữa đêm, hoặc sống mãi</td></tr>
<tr><td>Bí mật gắn environment</td><td>Job riêng + folder riêng</td><td>Jenkinsfile sửa trong PR đọc được khoá</td></tr>
<tr><td>Người duyệt cấu hình sẵn</td><td><code>input</code> + <code>submitter</code> + phân quyền (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-5-quyen">bài 5.5</a>)</td><td>Ai cũng duyệt được</td></tr>
<tr><td>Lịch sử deployment, link môi trường</td><td>Đặt <code>displayName</code>, ghi log, hoặc công cụ khác</td><td>Không biết production đang chạy bản nào</td></tr>
<tr><td>Nền tảng do GitHub vận hành</td><td>Sao lưu, nâng cấp controller và plugin</td><td>Cả đội dừng, hoặc bị khai thác lỗ hổng</td></tr>
</tbody></table>

<h3>Chạy trên Jenkins của bạn</h3>
<p>Dùng một repo GitHub <strong>công khai để tập</strong> (hoặc GitLab với plugin tương ứng). Pipeline cần nhiều hơn hai Jenkinsfile và <code>ci/</code>: <code>ci/test.sh</code> cần <code>src/</code> và <code>test/</code>, còn <code>docker build .</code> cần <code>Dockerfile</code> (<code>scan.sh</code> chép <code>/app</code> mà Dockerfile đó tạo ra). <code>b92</code> không có Dockerfile. Repo tập vì vậy là <code>jgc-lab/labflow</code> dựng ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a>, đã có <code>src/</code>, <code>test/</code>, <code>Dockerfile</code>, <code>.dockerignore</code>, <code>package.json</code>. Remote <code>github</code> là cái thêm ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-1-ban-goc">bài 9.1</a>; chưa làm thì tạo repo, <code>git remote add github …</code> rồi <code>git push github main</code>. Lệnh <code>git add</code> dưới đây gồm cả các tệp đó, phòng khi bạn chưa commit chúng. Dùng GitLab thì thay <code>github</code> bằng tên remote của bạn.</p>
<pre><code class="language-bash">cd ~/jgc-lab/labflow        <span class="tok-comment"># repo của bài 0.1</span>
ls Dockerfile package.json .dockerignore src test   <span class="tok-comment"># thiếu tệp nào thì tạo theo bài 0.1 trước</span>
git switch -c port-jenkins
cp ../b92/Jenkinsfile ../b92/Jenkinsfile.deploy .   <span class="tok-comment"># thay Jenkinsfile cũ của bài 0.1</span>
cp ../b92/ci/*.sh ci/
git add Jenkinsfile Jenkinsfile.deploy ci src test Dockerfile .dockerignore package.json
git update-index --chmod=+x ci/*.sh
git commit -m "ci: port release.yml sang Jenkins"
git push -u github port-jenkins</code></pre>
<p>Trong Jenkins: cài các plugin Docker Pipeline, Lockable Resources, Pipeline: Milestone Step, GitHub Branch Source (kiểm cái nào đã có sẵn). Tạo hai folder, bốn credential, job multibranch <code>labflow-ci/labflow</code> và job <code>labflow-deploy/deploy-prod</code>.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Jenkins, không dùng Docker) — trên máy bạn, cần thấy:</strong> mở PR từ <code>port-jenkins</code> vào <code>main</code> thì xuất hiện job con <code>PR-…</code>, chỉ các ô <code>test</code> chạy, <code>build</code>/<code>scan</code>/<code>deploy</code> hiện là bị bỏ qua. Sau khi merge, <code>main</code> chạy tới <code>deploy</code> rồi đứng chờ; job <code>deploy-prod</code> hiện nút duyệt. Chưa có VPS thì sau khi duyệt, bước deploy đỏ: đúng. <strong>Đạt khi:</strong> bạn ghi được link build cho T1 và T3.</p></div>

<h3>Góc kẻ xấu: controller giữ mọi chìa</h3>
<p>Bên GitHub, vá nền tảng là việc của GitHub. Port sang Jenkins tự host nghĩa là <strong>bạn nhận luôn việc vá</strong>. Ví dụ thật: <strong>CVE-2024-23897</strong> (cảnh báo bảo mật Jenkins ngày 24/01/2024, mức Critical) cho phép đọc tệp tuỳ ý trên controller qua CLI (giao diện dòng lệnh), và có thể dẫn tới chạy mã từ xa. Controller là nơi cất credential, gồm cả khoá production bạn vừa chuyển sang. Bài học: theo dõi advisory (thông báo lỗ hổng), nâng cấp theo đó, giới hạn ai mở được Jenkins. Xem <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-3-plugin">bài 5.3</a>.</p>

<h3>Nếu… thì sao?</h3>
<ul>
<li><strong>Nếu khách không cho cài Lockable Resources?</strong> Có thể bỏ bước <code>lock</code> và đặt <code>disableConcurrentBuilds()</code> trong <code>options</code> của job deploy, nhưng hành vi <strong>khác hẳn</strong>. Tuỳ chọn này giữ cả lượt, kể cả lúc chờ <code>input</code>. Lượt mới nằm trong hàng đợi chừng nào lượt cũ còn chờ duyệt, có thể tới 24 giờ, nên nó không tới được <code>milestone</code> để huỷ lượt cũ. Người trực phải bấm Abort lượt cũ bằng tay thì lượt mới mới chạy. Chỉ dùng khi đội chấp nhận điều đó; ghi vào runbook (sổ tay vận hành) và thử lại T7 (thứ tự "duyệt mới trước" không còn làm được).</li>
<li><strong>Nếu không được dùng Docker trên agent?</strong> Matrix xin agent theo nhãn có sẵn Node 22 và 24. Bạn đổi "mỗi lượt một môi trường sạch" lấy máy dùng chung, và phải ghi điều đó ra.</li>
<li><strong>Nếu job deploy chờ duyệt quá 24 giờ?</strong> <code>timeout</code> huỷ lượt đó, lượt CI cũng không xanh. Production không đổi.</li>
<li><strong>Nếu Jenkins khởi động lại lúc đang chờ duyệt?</strong> Đừng đoán. Thử trên lab rồi ghi vào runbook (sổ tay xử lý sự cố).</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Cả hai Jenkinsfile nằm trong repo, được review như mã. Cấu hình job (bộ lọc, folder, quyền) được viết thành code bằng JCasC hoặc Job DSL (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-2-jcasc">bài 5.2</a>), không để thành "ai đó đã bấm".</li>
<li>Phần lặp giữa nhiều repo đưa vào shared library (thư viện pipeline dùng chung) có ghim phiên bản. Làm sau khi port xong.</li>
<li>Deploy production chạy trên agent riêng, không nhận build của PR. Lab dùng chung một máy chỉ để học.</li>
<li>Hai nền chạy song song một thời gian, nhưng <strong>chỉ một nền giữ khoá production</strong>.</li>
<li>Intern thường được giao: sửa khối <code>sh</code> đỏ do khác shell, chạy T1–T5, gom bằng chứng, viết bảng "chưa tương đương".</li>
</ul>

<h3>Với cuongthai.com thì sao?</h3>
<p>cuongthai.com deploy bằng script <code>deploy-nha.sh</code>: dựng ảnh ở máy nhà, VPS kéo về và tráo. GitHub Actions chỉ kiểm. Một người vận hành thì Jenkins là thêm một máy chủ phải vá và sao lưu, <strong>chưa đáng</strong>. Hai ý của bài vẫn áp được ngay cho script: chốt SHA từ đầu (sự cố 23/09/2026, script đẩy <code>HEAD</code> lúc đẩy thay vì đúng commit đã deploy) và không tin một lần "xanh" (18/08/2026, build xanh nhưng backend khởi động lại mãi). Đáng dựng Jenkins khi nhiều người cùng phát hành, cần cửa duyệt ghi tên, hoặc khách bắt buộc.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/Fresher) "Duyệt tay trong Jenkins làm thế nào?"</strong> Trả lời mẫu: bước <code>input</code> ở stage không giữ agent, có <code>submitter</code> và <code>timeout</code>. Đào sâu: "Vì sao không giữ agent?" Chờ người có thể lâu, executor bị chiếm thì build khác xếp hàng. Lỗi hay gặp: nói <code>input</code> chặn được cả quản trị.</p>
<p><strong>2. (Intern/Fresher) "GITHUB_SHA tương ứng biến nào?"</strong> Trả lời mẫu: <code>GIT_COMMIT</code>. Đào sâu: "Trong PR có giống không?" Không chắc giống: tuỳ chiến lược khám phá PR, commit được build có thể là bản gộp tạo tại agent. Đừng lấy nó đặt tag phát hành. Lỗi hay gặp: coi hai biến giống nhau mọi lúc.</p>
<p><strong>3. (1–2 năm) "Làm sao để nhánh lạ không lấy được khoá production?"</strong> Trả lời mẫu: khoá nằm trong folder của job deploy riêng, job đó đọc pipeline từ <code>main</code>; kiểm tham số; phân quyền. Đào sâu: "Vì sao <code>when</code> không đủ?" Người sửa nhánh sửa được cả <code>when</code>. Lỗi hay gặp: "credential được che trong log nên an toàn".</p>
<p><strong>4. (3+ năm) "Port một pipeline xong, bạn chứng minh tương đương thế nào?"</strong> Trả lời mẫu: kiểm kê ba tầng, chạy cùng bộ tình huống gồm cả tình huống cố tình làm hỏng, lưu bằng chứng, ghi rõ chỗ không tương đương cho người chủ hệ thống quyết. Đào sâu: "Cái gì dễ xanh giả nhất?" Cửa quét và cửa test không nhận được đầu vào. Lỗi hay gặp: chỉ so một lượt thành công.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Tạo <code>b92</code> như trên, lưu hai Jenkinsfile, <code>ci/kiem-sha.sh</code> (nhớ <code>chmod +x</code>), <code>cau-hinh-job.json</code> và các tệp <code>.mjs</code>.</li>
<li>Chạy <code>node 01-shell.mjs</code> và <code>node 02-soat.mjs</code>.</li>
<li>Chạy <code>node 03-mo-phong.mjs</code>. Xoá dòng <code>changeRequest target: 'main'</code> trong <code>Jenkinsfile</code>, chạy lại, xem tình huống nào lệch, rồi trả dòng đó về.</li>
<li>Chạy <code>node 07-cong-sha.mjs</code> và <code>node 06-quet-rong.mjs</code>.</li>
</ol><p><strong>Đạt khi:</strong> bước 2 báo <code>Jenkinsfile</code> có 0 khối bị shellcheck kêu; bước 3 in <code>6/6</code> lúc đầu và <code>4/6</code> sau khi xoá dòng (ở phần "có lọc tên"); bước 4 thấy nhánh lạ bị mã 3 và thư mục rỗng cho mã 0.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid"><div class="kv"><span class="k">Multibranch Pipeline (job đa nhánh)</span><span class="v">Job tự tạo job con cho mỗi nhánh và pull request.</span></div><div class="kv"><span class="k">input (chờ duyệt)</span><span class="v">Dừng pipeline tới khi người được phép bấm.</span></div><div class="kv"><span class="k">submitter (người được duyệt)</span><span class="v">Danh sách người hoặc nhóm; quản trị vẫn duyệt được.</span></div><div class="kv"><span class="k">milestone (cột mốc)</span><span class="v">Lượt cũ không được qua mốc sau khi lượt mới đã qua.</span></div><div class="kv"><span class="k">lock (khoá tài nguyên)</span><span class="v">Mỗi lúc một lượt dùng tài nguyên mang tên đó.</span></div><div class="kv"><span class="k">folder (thư mục job)</span><span class="v">Nhóm job, có kho credential riêng.</span></div><div class="kv"><span class="k">WORKSPACE_TMP (thư mục tạm)</span><span class="v">Thư mục tạm đi kèm workspace của lượt build.</span></div></div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Script trong <code>ci/</code> giữ nguyên; phần phải viết lại là trigger, quyền, bí mật, duyệt và dọn dẹp.</li>
<li>Một nửa trigger nằm ở cấu hình job: nguồn nhánh, chiến lược gộp PR, bộ lọc tên.</li>
<li><code>when { branch 'main' }</code> không bảo vệ khoá; tách job deploy và đặt credential trong folder của nó.</li>
<li><code>input</code> là cửa duyệt, nhưng quản trị vẫn qua được và không tự cấm người duyệt chính mình.</li>
<li>Stage xanh chưa chắc đã kiểm gì: quét thư mục rỗng cũng xanh.</li>
<li>Port xong khi chín phép thử có bằng chứng và chỗ không tương đương đã được ghi ra.</li>
</ul>

<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/syntax/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline syntax</span><span class="lc-sub">matrix, when, input, options và thứ tự xét chúng trong một stage.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/pipeline/steps/pipeline-milestone-step/" target="_blank" rel="noopener">
  <span class="lc-ico">🚩</span>
  <span class="lc-body"><span class="lc-title">Bước milestone</span><span class="lc-sub">Luật huỷ lượt cũ mà bài dùng ở hai chỗ.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/pipeline/steps/pipeline-build-step/" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Bước build</span><span class="lc-sub">Gọi job khác, truyền tham số, chờ và lan kết quả.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/security/build-authorization/" target="_blank" rel="noopener">
  <span class="lc-ico">🛂</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Access control for builds</span><span class="lc-sub">Build mặc định chạy dưới danh nghĩa nào, và cách siết.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-container-registry" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">GitHub — Container registry</span><span class="lc-sub">Token loại nào, quyền nào để đẩy và kéo ảnh từ ngoài GitHub.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/security/advisory/2024-01-24/" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Jenkins Security Advisory 24/01/2024</span><span class="lc-sub">CVE-2024-23897: vì sao tự host nghĩa là tự vá.</span></span>
</a>
</div>
`,
    },
    {
      title: "9.3 — Porting to .gitlab-ci.yml, step by step|||9.3 — Port sang .gitlab-ci.yml, từng bước",
      slug: "jgc-9-3-sang-gitlab",
      type: "LESSON",
      isFreePreview: true,
      description: "Chuyển pipeline LabFlow từ GitHub Actions sang GitLab CI theo hướng dẫn migrate chính thức: needs, pipeline merge request, biến được bảo vệ và protected environment.",
      content: `${SL('jgc-09-3')}
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.3 · Porting to GitLab CI</span>
<h2>GitLab ships more than Jenkins does, so the danger is in things that look like GitHub but behave differently</h2>
<p class="lead">This lesson moves the <code>release.yml</code> of <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-1-ban-goc">lesson 9.1</a> to <code>.gitlab-ci.yml</code>, following GitLab's official migration guide. You end with a complete pipeline file, you know where <code>needs</code> differs from GitHub, and you know how a protected environment replaces reviewers, including when you only have the Free tier.</p>
<p><strong>You need:</strong> the <code>jgc-lab</code> folder, the <code>labflow</code> repository, the GitLab.com project and the runner tagged <code>jgc-lab</code> from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a>; the <code>jgc-lab/b91</code> folder from lesson 9.1; Node 22 or newer, git, bash, <code>shellcheck</code> (a shell script checker), and the <code>js-yaml</code> library installed in <code>jgc-lab</code>. On Windows, work inside WSL.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-15-1-ci-cho-pr">GitHub Actions 15.1 — CI for pull requests</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-2-2-needs">2.2 — needs</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-15-3-deploy-an-toan">15.3 — Safe deploys</a> and <a href="/courses/github-actions/learn?lessonSlug=ga-9-4-moi-truong">9.4 — Environments</a>: a PR only runs tests, <code>main</code> builds one image tagged with the commit SHA, a reviewer approves before deploy, a failed deploy rolls back. This lesson keeps that behaviour and only discusses how GitLab does it.</p></div>

<h3>Moving into a flat that is already furnished</h3>
<p><strong>Analogy:</strong> in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-2-sang-jenkins">lesson 9.2</a>, Jenkins was a house you build yourself. GitLab is another furnished flat: it also has a safe, a guard and a duty board. But the switches are somewhere else. You reach for the old switch out of habit and the light stays off, or worse, you turn on the stove.</p>
<p><strong>An internship situation (hypothetical):</strong> the customer moves code from GitHub to a self-hosted GitLab. Your ticket says "write <code>.gitlab-ci.yml</code> for LabFlow, keep the behaviour". The first task is not typing YAML. It is opening the inventory from lesson 9.1 and asking: is there a runner (the machine that picks up and runs jobs), and which tier does the project use?</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">merge request</span><span class="lz-t">test: [22] + test: [24]</span><span class="lz-d">Trial-merge the target branch, then test. No build, no deploy.</span></div><div class="lz-step"><span class="lz-k">push to main</span><span class="lz-t">test → build</span><span class="lz-d">One image tagged with the SHA, pushed to the project registry.</span></div><div class="lz-step"><span class="lz-k">push to main</span><span class="lz-t">scan</span><span class="lz-d">Same ci/scan.sh. A secret turns it red.</span></div><div class="lz-step"><span class="lz-k">gate</span><span class="lz-t">someone presses ▶</span><span class="lz-d">Free: a manual job. Premium: plus protected environment approval.</span></div><div class="lz-step"><span class="lz-k">deploy</span><span class="lz-t">ci/deploy.sh</span><span class="lz-d">SSH, smoke test, rollback. One run at a time.</span></div></div>

<h3>Following GitLab's official migration guide</h3>
<p>GitLab has a "Migrating from GitHub Actions" page (read on 9 December 2026). It tells you to <strong>make a migration plan first</strong>, lists prerequisites (learn GitLab, set up GitLab, <strong>have runners available</strong>), then gives six steps:</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Migrate the project</div><div class="lz-nsub">Use the GitHub Importer or import by URL. In your lab, pushing the labflow repository is enough.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Create .gitlab-ci.yml</div><div class="lz-nsub">One file at the repository root, instead of the .github/workflows folder.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Migrate the checking jobs, show results in merge requests</div><div class="lz-nsub">A merge request is GitLab's pull request.</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Migrate deployment jobs</div><div class="lz-nsub">The page points to environments, deployment templates and the agent for Kubernetes.</div></div></div><div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Reuse configuration with CI/CD components</div><div class="lz-nsub">Packaged pipeline pieces shared by many projects. Do it after the port.</div></div></div><div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Review pipeline efficiency</div><div class="lz-nsub">Also after the port, not inside the migration merge request.</div></div></div></div>
<p>The page has a seven-row comparison table. The right-hand column below is this lesson applying it to <code>release.yml</code>:</p>
<table><thead><tr><th>GitHub Actions</th><th>The GitLab page says</th><th>For release.yml</th></tr></thead><tbody>
<tr><td><code>env</code></td><td><code>variables</code></td><td><code>IMAGE</code> declared once at the top</td></tr>
<tr><td><code>jobs</code></td><td><code>stages</code></td><td>Read it as how jobs are grouped; each GitHub job still becomes a GitLab job</td></tr>
<tr><td><code>on</code></td><td>Not applicable (no direct equivalent)</td><td>We write <code>workflow:rules</code>, otherwise every push gets a pipeline</td></tr>
<tr><td><code>run</code></td><td>Not applicable</td><td>Commands become a list under <code>script</code></td></tr>
<tr><td><code>runs-on</code></td><td><code>tags</code></td><td>Picks the runner</td></tr>
<tr><td><code>steps</code></td><td><code>script</code></td><td>Holds the steps of one job</td></tr>
<tr><td><code>uses</code></td><td><code>include</code></td><td>Nothing replaces <code>actions/checkout</code>: GitLab fetches the code before the job runs</td></tr>
</tbody></table>
<p>The page is not enough on its own. Its examples use <code>stages</code> and do not discuss how <code>needs</code> behaves when a job is absent. Environments get one line in step 4, with no protected environments. Those two points are the hardest steps below.</p>

<h3>Prepare the b93 folder</h3>
<p>Start in <code>jgc-lab</code>. The scripts in <code>ci/</code> travel unchanged:</p>
<pre><code class="language-bash">mkdir b93
cp -R b91/ci b91/release.yml b93/
cp -R labflow/src labflow/test b93/
cd b93
node ../b91/03-mo-phong.mjs > goc.txt   <span class="tok-comment"># "behaviour snapshot" of the original</span></code></pre>

<h3>The complete .gitlab-ci.yml</h3>
<p>This is all of <code>release.yml</code> after the port. Save it as <code>b93/.gitlab-ci.yml</code> (the name starts with a dot). Read it once; the next sections explain each step.</p>
<pre><code class="language-yaml"># LabFlow on GitLab CI, ported from release.yml (lesson 9.1)
workflow:
  auto_cancel:
    on_job_failure: all
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event" &amp;&amp; $CI_MERGE_REQUEST_TARGET_BRANCH_NAME == $CI_DEFAULT_BRANCH
      auto_cancel:
        on_new_commit: interruptible
    - if: $CI_PIPELINE_SOURCE == "push" &amp;&amp; $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
      auto_cancel:
        on_new_commit: none

stages: [test, build, scan, deploy]

variables:
  IMAGE: $CI_REGISTRY_IMAGE:$CI_COMMIT_SHA

default:
  tags: [jgc-lab]

.chi-main:
  rules:
    - if: $CI_PIPELINE_SOURCE == "push"

.docker:
  tags: [saas-linux-small-amd64]
  image: docker:29.10.1-cli
  services:
    - docker:29.10.1-dind
  variables:
    DOCKER_TLS_CERTDIR: "/certs"
  before_script:
    - apk add --no-cache bash
    - echo "$CI_REGISTRY_PASSWORD" | docker login "$CI_REGISTRY" -u "$CI_REGISTRY_USER" --password-stdin

test:
  stage: test
  image: node:$NODE-bookworm
  parallel:
    matrix:
      - NODE: ["22", "24"]
  interruptible: true
  timeout: 10 minutes
  variables:
    GIT_DEPTH: "0"
  script:
    - |
      if [ "$CI_PIPELINE_SOURCE" = "merge_request_event" ]; then
        ./ci/gop-thu.sh "$CI_MERGE_REQUEST_TARGET_BRANCH_NAME"
      fi
    - ./ci/test.sh
    - ./ci/smoke.sh

build:
  extends: [.docker, .chi-main]
  stage: build
  needs: [test]
  timeout: 15 minutes
  script:
    - docker build -t "$IMAGE" .
    - docker push "$IMAGE"

scan:
  extends: [.docker, .chi-main]
  stage: scan
  needs: [build]
  timeout: 10 minutes
  script:
    - mkdir -p "$CI_PROJECT_DIR/.tmp-quet"
    - TMPDIR="$CI_PROJECT_DIR/.tmp-quet" ./ci/scan.sh "$IMAGE"

deploy:
  stage: deploy
  image: node:22-bookworm
  needs: [scan]
  rules:
    - if: $CI_PIPELINE_SOURCE == "push"
      when: manual
      allow_failure: false
  environment:
    name: production
    url: $APP_URL
  resource_group: production
  interruptible: false
  timeout: 15 minutes
  script:
    - chmod 400 "$SSH_KEY_FILE"
    - ./ci/deploy.sh "$CI_COMMIT_SHA"</code></pre>
<p>(Not run in this lesson: the authoring machine has no GitLab Runner. The file is parsed with <code>js-yaml</code>, its commands are checked with <code>shellcheck</code>, and the job creation rules are simulated below.)</p>
<p>Names starting with a dot (<code>.chi-main</code>, <code>.docker</code>) are <strong>hidden jobs</strong>: they never run, other jobs borrow them through <code>extends</code> (configuration inheritance), covered in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-3-tai-su-dung">lesson 7.3</a>.</p>

<h3>Step 1: four lines of on: become workflow:rules</h3>
<p><code>workflow:rules</code> is the gate of the whole pipeline: if no rule matches, there is no pipeline (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-4-rules">lesson 6.4</a>). Our two rules copy the two original events:</p>
<table><thead><tr><th>release.yml</th><th>GitLab condition</th></tr></thead><tbody>
<tr><td><code>pull_request: branches: [main]</code></td><td>source is <code>merge_request_event</code> <em>and</em> the target branch is the default branch</td></tr>
<tr><td><code>push: branches: [main]</code></td><td>source is <code>push</code> <em>and</em> <code>CI_COMMIT_BRANCH</code> is the default branch</td></tr>
</tbody></table>
<p><code>CI_PIPELINE_SOURCE</code> says what created the pipeline. A merge request pipeline has no <code>CI_COMMIT_BRANCH</code>, so the two rules never overlap. A consequence to know: "Run pipeline" in the UI or a scheduled run matches neither rule. The original had neither path either.</p>

<h3>Step 2: matrix, container, time limit and cancelling old runs</h3>
<ul>
<li><code>parallel:matrix</code> (multiply a job by parameters) replaces <code>strategy.matrix</code>. The two jobs are named <code>test: [22]</code> and <code>test: [24]</code>. The <code>NODE</code> variable works directly inside <code>image:</code>.</li>
<li><code>image:</code> replaces <code>container:</code>. <code>timeout</code> replaces <code>timeout-minutes</code>; per the docs it cannot exceed the runner's own timeout.</li>
<li><strong>fail-fast</strong> (one red leg stops the rest): I found no such keyword for the matrix alone. The closest is <code>workflow:auto_cancel:on_job_failure: all</code>, which per the docs cancels the pipeline and all running jobs as soon as one job fails. It is broader than the original, but this pipeline is a straight line so the difference only shows in logs.</li>
<li>The <code>concurrency</code> that cancels old PR runs becomes two things combined: <code>interruptible: true</code> (this job may be cancelled) on <code>test</code>, and <code>on_new_commit: interruptible</code> only in the merge request rule. The <code>main</code> rule says <code>none</code>, so a run heading to production is never cancelled. This also depends on the "Auto-cancel redundant pipelines" project setting (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-5-services-lich">lesson 7.5</a>).</li>
</ul>

<h3>Try it 1: static checks before pushing to GitLab</h3>
<p>Without GitLab you can still catch YAML syntax errors, bad shell commands and leftover GitHub names. Save <code>01-soat.mjs</code>:</p>
<pre><code class="language-javascript">// Check .gitlab-ci.yml with what needs NO GitLab: js-yaml reads the structure, shellcheck checks commands.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const day = fileURLToPath(new URL('.', import.meta.url));
const chu = fs.readFileSync(&#96;&#36;{day}.gitlab-ci.yml&#96;, 'utf8');
const ci = yaml.load(chu);
console.log('khoá cấp cao:', Object.keys(ci).join(', '));

const shellcheck = (lenh) =&gt; spawnSync('shellcheck', ['-s', 'sh', '-e', 'SC2154', '-'],
  { input: &#96;&#36;{lenh.join('&#92;n')}&#92;n&#96; }).status;

for (const [ten, j] of Object.entries(ci)) {
  if (!j.script) continue;
  const lenh = [...(j.before_script ?? []), ...j.script];
  const ban = j.parallel?.matrix[0].NODE.map((n) =&gt; &#96;&#36;{ten}: [&#36;{n}]&#96;).join(' + ') ?? ten;
  const can = j.needs ? &#96;needs &#36;{j.needs.join(', ')}&#96; : 'không chờ ai';
  console.log(&#96;&#36;{ban.padEnd(22)} stage=&#36;{j.stage.padEnd(7)}&#36;{can.padEnd(14)} shellcheck=&#36;{shellcheck(lenh)}&#96;);
}
for (const x of ci['.docker'].before_script) console.log(&#96;.docker before_script: shellcheck=&#36;{shellcheck([x])}&#96;);

const sot = (s) =&gt; [...new Set(s.match(/GITHUB_&#92;w+|RUNNER_&#92;w+|&#92;$&#92;{&#92;{[^}]*&#92;}&#92;}|secrets&#92;.&#92;w+/g) ?? [])];
console.log('còn sót tên của GitHub:', sot(chu).join(' ') || 'không');
const voi = 'image: ghcr.io/&#36;{{ github.repository }}&#92;nscript: echo "$GITHUB_SHA" &gt;&gt; "$GITHUB_STEP_SUMMARY"';
console.log('đoạn dịch vội còn sót :', sot(voi).join(' '));

const sh = fs.readdirSync(&#96;&#36;{day}ci&#96;).sort().map((t) =&gt; &#96;&#36;{day}ci/&#36;{t}&#96;);
console.log(&#96;shellcheck ci/*.sh (&#36;{sh.length} tệp) -&gt; mã &#36;{spawnSync('shellcheck', sh).status}&#96;);</code></pre>
<p><code>node 01-soat.mjs</code> (really run on the authoring machine: macOS arm64, Node 26.8.1, shellcheck 0.11.0; <code>ci/gop-thu.sh</code> is written in step 4, so you will see 4 files if you have not saved it yet):</p>
<div class="out">khoá cấp cao: workflow, stages, variables, default, .chi-main, .docker, test, build, scan, deploy
test: [22] + test: [24] stage=test   không chờ ai   shellcheck=0
build                  stage=build  needs test     shellcheck=0
scan                   stage=scan   needs build    shellcheck=0
deploy                 stage=deploy needs scan     shellcheck=0
.docker before_script: shellcheck=0
.docker before_script: shellcheck=0
còn sót tên của GitHub: không
đoạn dịch vội còn sót : &#36;{{ github.repository }} GITHUB_SHA GITHUB_STEP_SUMMARY
shellcheck ci/*.sh (5 tệp) -&gt; mã 0</div>
<p>The "hasty translation" line tests the checker itself: a checker that has never reported anything is not known to be able to. These checks do <strong>not</strong> replace CI Lint (GitLab's syntax validator, in the Pipeline editor).</p>

<h3>Step 3: needs for dependent jobs</h3>
<p>On GitHub, jobs run in parallel unless they declare <code>needs</code>. On GitLab the default order is by <strong>stage</strong>: one stage finishes before the next starts. With <code>needs</code>, a job starts as soon as the jobs it needs are done, without waiting for the whole stage; the result is a <strong>DAG</strong> (directed acyclic graph), see <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-1-needs-dag">lesson 7.1</a>.</p>
<p><strong>Analogy:</strong> <code>stages</code> are kitchen shifts, work changes only when a shift ends. <code>needs</code> is "pour the sauce as soon as it is ready, do not wait for the whole kitchen". Our pipeline is a straight line, so <code>needs</code> barely speeds it up. We still write it so the file states who waits for whom, as the original did.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">test</span><span class="lz-t">two matrix copies</span><span class="lz-d">build's needs: [test] waits for both test: [22] and test: [24].</span></div><div class="lz-step"><span class="lz-k">build</span><span class="lz-t">needs: [test]</span><span class="lz-d">Only present in the push pipeline.</span></div><div class="lz-step"><span class="lz-k">scan</span><span class="lz-t">needs: [build]</span><span class="lz-d">Must carry the SAME condition as build.</span></div><div class="lz-step"><span class="lz-k">deploy</span><span class="lz-t">needs: [scan]</span><span class="lz-d">Same condition, plus when: manual.</span></div></div>
<p><strong>The biggest difference in this lesson:</strong> the GitHub file puts <code>if</code> only on <code>build</code>; <code>scan</code> and <code>deploy</code> are skipped in a chain. GitLab does not do that. It decides <em>which jobs exist</em> before running anything. Per the docs, if <code>needs</code> points to a job that was not added to the pipeline (and does not say <code>optional: true</code>), <strong>the pipeline cannot be created</strong>. So all of <code>build</code>, <code>scan</code> and <code>deploy</code> must carry the condition.</p>

<h3>Try it 2: three ways of writing it, three results</h3>
<p>This is a Node <strong>simulation</strong>. It reads your own file and only understands <code>workflow:rules</code>, <code>rules:if</code> made of <code>==</code> joined by <code>&amp;&amp;</code>, <code>extends</code>, <code>needs</code>/<code>optional</code> and <code>when: manual</code>. It assumes a job runs only when the jobs it needs succeeded. It ignores the matrix, <code>stages</code>, auto_cancel, resource_group, protected variables and runners. Save <code>02-mo-phong.mjs</code>:</p>
<pre><code class="language-javascript">// SIMULATION: reads your .gitlab-ci.yml, builds pipelines from rules + needs, compares with GitHub's (goc.txt).
import fs from 'node:fs';
import yaml from 'js-yaml';

const doc = (t) =&gt; fs.readFileSync(new URL(t, import.meta.url), 'utf8');
const ci = yaml.load(doc('.gitlab-ci.yml'));

// understands only: A == B, joined by &amp;&amp;
const dung = (bieuThuc, v) =&gt; bieuThuc.split('&amp;&amp;').every((ve) =&gt; {
  const [a, b] = ve.trim().split(/&#92;s*==&#92;s*/).map((t) =&gt; (t.startsWith('$') ? v[t.slice(1)] : t.slice(1, -1)));
  return a !== undefined &amp;&amp; a === b;
});

function taoPipeline(cauHinh, v) {
  if (!cauHinh.workflow.rules.some((r) =&gt; dung(r.if, v))) return null; // no pipeline
  const job = {};
  for (const [ten, tho] of Object.entries(cauHinh)) {
    if (ten.startsWith('.') || !tho.stage) continue;
    const j = Object.assign({}, ...[tho.extends ?? []].flat().map((e) =&gt; cauHinh[e]), tho);
    const luat = j.rules ? j.rules.find((r) =&gt; dung(r.if, v)) : {};
    if (luat) job[ten] = { needs: j.needs ?? [], tay: (luat.when ?? j.when) === 'manual' };
  }
  for (const [ten, j] of Object.entries(job)) {
    j.needs = j.needs.map((n) =&gt; (typeof n === 'string' ? { job: n } : n));
    const thieu = j.needs.find((n) =&gt; !job[n.job] &amp;&amp; !n.optional);
    if (thieu) return { loi: &#96;"&#36;{ten}" needs "&#36;{thieu.job}" nhưng job đó không có trong pipeline&#96; };
    j.needs = j.needs.filter((n) =&gt; job[n.job]).map((n) =&gt; n.job);
  }
  return { job };
}

const bien = (e) =&gt; ({
  CI_DEFAULT_BRANCH: 'main',
  ...(e.mr
    ? { CI_PIPELINE_SOURCE: 'merge_request_event', CI_MERGE_REQUEST_TARGET_BRANCH_NAME: 'main' }
    : { CI_PIPELINE_SOURCE: 'push', CI_COMMIT_BRANCH: e.nhanh }),
});

console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml (workflow, rules, needs)');

// Part A: three ways of writing it, which pipeline contains which job
const dichVoi = structuredClone(ci);            // only build keeps a condition, just like the GitHub file
dichVoi.scan.extends = ['.docker'];
delete dichVoi.deploy.rules;
dichVoi.deploy.when = 'manual';
const chuaVoi = structuredClone(dichVoi);       // "fix" the error with optional: true
chuaVoi.scan.needs = [{ job: 'build', optional: true }];

console.log('&#92;n== A. job được tạo ra');
for (const [nhan, ch] of [['tệp của bài', ci], ['dịch từng dòng', dichVoi], ['chữa bằng optional', chuaVoi]]) {
  console.log(&#96;-- &#36;{nhan}&#96;);
  for (const [sk, e] of [['merge request', { mr: true }], ['push main', { nhanh: 'main' }]]) {
    const p = taoPipeline(ch, bien(e));
    const ra = p.loi ? &#96;KHÔNG TẠO ĐƯỢC: &#36;{p.loi}&#96;
      : Object.entries(p.job).map(([t, j]) =&gt; (j.tay ? &#96;&#36;{t}(bấm tay)&#96; : t)).join(' → ');
    console.log(&#96;   &#36;{sk.padEnd(14)} &#36;{ra}&#96;);
  }
}

// Part B: the six situations of lesson 9.1
function chay(e) {
  const p = taoPipeline(ci, bien(e));
  if (!p) return 'không tạo run nào';
  if (p.loi) return 'không tạo được pipeline';
  const kq = { test: 'bỏ qua', build: 'bỏ qua', scan: 'bỏ qua', deploy: 'bỏ qua' };
  for (const [ten, j] of Object.entries(p.job)) {  // the file is already written in needs order
    if (j.needs.some((n) =&gt; kq[n] !== 'ok')) continue;
    if (j.tay &amp;&amp; e.tuChoi) kq[ten] = 'chờ bấm';
    else kq[ten] = e.hong === ten ? 'ĐỎ' : 'ok';
  }
  return Object.entries(kq).map(([k, v]) =&gt; &#96;&#36;{k}=&#36;{v}&#96;).join('  ');
}

const su = {
  'PR vào main, test xanh': { mr: true },
  'PR vào main, test đỏ': { mr: true, hong: 'test' },
  'push main, có duyệt': { nhanh: 'main' },
  'push main, người duyệt từ chối': { nhanh: 'main', tuChoi: true },
  'push main, quét thấy bí mật': { nhanh: 'main', hong: 'scan' },
  'push nhánh feature/x': { nhanh: 'feature/x' },
};
const goc = {};
const dongGoc = doc('goc.txt').trim().split('&#92;n').slice(1);
for (let i = 0; i &lt; dongGoc.length; i += 2) goc[dongGoc[i].trim()] = dongGoc[i + 1].trim();

console.log('&#92;n== B. so với bản GitHub Actions');
let khop = 0;
for (const [ten, e] of Object.entries(su)) {
  const moi = chay(e);
  const dau = moi === goc[ten];
  if (dau) khop++;
  console.log(&#96;&#36;{dau ? 'KHỚP' : 'LỆCH'}  &#36;{ten}&#96;);
  if (!dau) console.log(&#96;      GitHub: &#36;{goc[ten]}&#92;n      GitLab: &#36;{moi}&#96;);
}
console.log(&#96;&#36;{khop}/&#36;{Object.keys(su).length} tình huống khớp bản gốc&#96;);</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml (workflow, rules, needs)

== A. job được tạo ra
-- tệp của bài
   merge request  test
   push main      test → build → scan → deploy(bấm tay)
-- dịch từng dòng
   merge request  KHÔNG TẠO ĐƯỢC: "scan" needs "build" nhưng job đó không có trong pipeline
   push main      test → build → scan → deploy(bấm tay)
-- chữa bằng optional
   merge request  test → scan → deploy(bấm tay)
   push main      test → build → scan → deploy(bấm tay)

== B. so với bản GitHub Actions
KHỚP  PR vào main, test xanh
KHỚP  PR vào main, test đỏ
KHỚP  push main, có duyệt
LỆCH  push main, người duyệt từ chối
      GitHub: test=ok  build=ok  scan=ok  deploy=bị từ chối
      GitLab: test=ok  build=ok  scan=ok  deploy=chờ bấm
KHỚP  push main, quét thấy bí mật
KHỚP  push nhánh feature/x
5/6 tình huống khớp bản gốc</div>
<p>Part A shows a common chain of mistakes. In the "line by line" version, <code>scan</code> and <code>deploy</code> <strong>have lost their conditions</strong>: <code>scan</code> no longer extends <code>.chi-main</code>, <code>deploy</code> no longer has <code>rules</code>. A job with no condition of its own is present in every pipeline that gets created, merge request pipelines included. That is why these two jobs are in the merge request. At first you do not see it, because <code>scan</code> needs <code>build</code> (absent), so GitLab refuses to create the whole pipeline. Adding <code>optional: true</code> to the <code>needs</code> of <code>scan</code> removes only that blocking error, and the two jobs that were already in now show up:</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Cause: conditions lost</div><div class="lz-nsub">scan and deploy belong to every pipeline, merge requests included. build does not.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Symptom: pipeline cannot be created</div><div class="lz-nsub">scan needs build, and build is absent. This error happens to be holding back the two jobs.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">"Fix" with optional on scan</div><div class="lz-nsub">Error gone, pipeline created: test, scan, deploy. The cause is untouched.</div></div></div><div class="lz-node"><span class="lz-badge">✓</span><div class="lz-nbody"><div class="lz-ntitle">The real fix</div><div class="lz-nsub">Give scan and deploy their conditions back. No optional needed.</div></div></div></div>
<p>On a real GitLab, the "fixed" version's <code>scan</code> would most likely turn red because nobody built an image with that tag, so <code>deploy</code> never gets its turn. The deploy gate then holds only thanks to an accidental failure: if the registry already has an image with that tag, scan goes green and the ▶ button appears in the merge request. (The simulation only shows which jobs are created; it does not run the scan.)</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "adding <code>optional: true</code> fixes the needs error".</strong> <code>optional: true</code> means "run even if that job is missing". It adds no job to the pipeline; it only removes the error that was telling you a job is present where the job it needs is absent. Here that error was the sign that <code>scan</code> and <code>deploy</code> lack conditions. Avoid it: give all jobs in one chain the same condition (here <code>.chi-main</code> and the same <code>if</code>). Use <code>optional</code> only when the job is still correct without the other one.</p></div>
<p>Part B: five situations match, one differs. On the Free tier a manual job has no "reject" button: to not deploy you simply do not press, and the pipeline stays <code>blocked</code> (waiting for a person). Production is still unchanged, but the behaviour differs from the original, so write it down.</p>

<h3>Step 4: a merge request pipeline only tests the source branch</h3>
<p>The original tests the <em>trial merge commit</em> of the PR with <code>main</code>. GitLab's docs say a plain merge request pipeline runs on the contents of <strong>the source branch only</strong> and ignores the target branch. For built-in testing of the merged result GitLab has <strong>merged results pipelines</strong>, in Premium and Ultimate. Without that tier, merge inside the job. Save <code>b93/ci/gop-thu.sh</code>, then <code>chmod +x ci/gop-thu.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Usage: ci/gop-thu.sh &lt;target-branch&gt;. TRIAL-merges the target into the checked-out code, pushes nothing.
set -euo pipefail
dich="&#36;{1:?thieu nhanh dich}"
git fetch -q origin "$dich"
if ! git -c user.name=ci -c user.email=ci@example.com merge -q --no-edit FETCH_HEAD &gt;/dev/null 2&gt;&amp;1; then
  echo "GOP HONG: xung dot, hoac clone nong nen thieu to tien chung"
  exit 1
fi
echo "DA GOP THU voi $dich"</code></pre>
<p>A trap comes with it: GitLab uses a <strong>shallow clone</strong> (only part of the history) by default, with depth 20 for new projects. Git needs a common ancestor of both branches to merge them. So the <code>test</code> job sets <code>GIT_DEPTH: "0"</code> (full history). Save <code>03-gop-thu.mjs</code>:</p>
<pre><code class="language-javascript">// A merge request pipeline only checks out the source branch. Really runs ci/gop-thu.sh on shallow and full clones.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const day = fileURLToPath(new URL('.', import.meta.url));
const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'jgc93-'));
const kho = path.join(tam, 'kho');
const git = (...a) =&gt; execFileSync('git', ['-C', kho, '-c', 'user.name=An',
  '-c', 'user.email=an@example.com', ...a], { encoding: 'utf8' });
const luu = (tin) =&gt; { git('add', '-A'); git('commit', '-qm', tin); };
const viet = (tep, noi) =&gt; fs.writeFileSync(path.join(kho, tep), noi);
const thu = (o, nhan) =&gt; console.log(&#96;  node --test &#36;{nhan} -&gt; mã &#36;{spawnSync('node', ['--test'], { cwd: o }).status}&#96;);

try {
  execFileSync('git', ['init', '-q', '-b', 'main', kho]);
  for (const d of ['src', 'test']) fs.cpSync(&#96;&#36;{day}&#36;{d}&#96;, &#96;&#36;{kho}/&#36;{d}&#96;, { recursive: true });
  luu('goc');

  git('switch', '-qc', 'feature');   // your branch: adds a test for a zero-hour booking
  viet('test/rong.test.mjs', &#96;import { test } from 'node:test';
import assert from 'node:assert/strict';
import { trungLich } from '../src/dat-phong.mjs';
test('lịch dài 0 giờ không trùng', () =&gt; {
  const a = { phong: 'A1', tu: 7, den: 9 };
  assert.equal(trungLich(a, { phong: 'A1', tu: 9, den: 9 }), false);
});
&#96;);
  luu('test lich rong');

  git('switch', '-q', 'main');       // a teammate merged first: empty bookings are now an error
  const goc = fs.readFileSync(&#96;&#36;{kho}/src/dat-phong.mjs&#96;, 'utf8');
  viet('src/dat-phong.mjs', goc.replace('{&#92;n', "{&#92;n  if (b.tu &gt;= b.den) throw new RangeError('lich rong');&#92;n"));
  luu('chan lich rong');

  for (const [nhan, them] of [['clone nông (depth 1)', ['--depth', '1']], ['clone đủ lịch sử', []]]) {
    const o = path.join(tam, them.length ? 'nong' : 'du');
    execFileSync('git', ['clone', '-q', '--no-single-branch', ...them, '-b', 'feature', &#96;file://&#36;{kho}&#96;, o]);
    console.log(&#96;== &#36;{nhan}&#96;);
    thu(o, 'trên đầu nhánh feature');
    const r = spawnSync(&#96;&#36;{day}ci/gop-thu.sh&#96;, ['main'], { cwd: o, encoding: 'utf8' });
    console.log(&#96;  gop-thu.sh main -&gt; mã &#36;{r.status}: &#36;{r.stdout.trim()}&#96;);
    if (r.status === 0) thu(o, 'sau khi gộp thử    ');
  }
} finally {
  fs.rmSync(tam, { recursive: true, force: true });
}</code></pre>
<p>Really run with git on the authoring machine. To make the failure obvious, the shallow copy uses depth 1:</p>
<div class="out">== clone nông (depth 1)
  node --test trên đầu nhánh feature -&gt; mã 0
  gop-thu.sh main -&gt; mã 1: GOP HONG: xung dot, hoac clone nong nen thieu to tien chung
== clone đủ lịch sử
  node --test trên đầu nhánh feature -&gt; mã 0
  gop-thu.sh main -&gt; mã 0: DA GOP THU voi main
  node --test sau khi gộp thử     -&gt; mã 1</div>
<p>Three things to read. The branch head is green in both cases. The shallow clone cannot merge (git reports unrelated histories, and the script turns red instead of silently skipping). The full clone merges and the test turns red: exactly the bug the default pipeline would let through. Limit: the merge is made against <code>main</code> at the time the job runs; if <code>main</code> moves on, an old green run does not rerun by itself.</p>

<h3>Step 5: build and scan, a new registry and a new token</h3>
<p>GitLab has a <strong>container registry</strong> (image store) attached to the project (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-1-registry">lesson 8.1</a>), so unlike Jenkins you create no token yourself:</p>
<table><thead><tr><th>release.yml</th><th>.gitlab-ci.yml</th></tr></thead><tbody>
<tr><td><code>ghcr.io/…:$GITHUB_SHA</code></td><td><code>$CI_REGISTRY_IMAGE:$CI_COMMIT_SHA</code></td></tr>
<tr><td><code>secrets.GITHUB_TOKEN</code></td><td><code>CI_REGISTRY_USER</code> / <code>CI_REGISTRY_PASSWORD</code>, provided to each job</td></tr>
<tr><td><code>permissions: packages: write</code></td><td>I found no per-job block that matches (see the warning below)</td></tr>
<tr><td>The machine already has <code>docker</code> and <code>bash</code></td><td>The <code>docker:…-cli</code> image + a <code>dind</code> service (Docker inside Docker); install <code>bash</code></td></tr>
<tr><td><code>GITHUB_STEP_SUMMARY</code></td><td>Dropped; the image name is in the <code>build</code> job log</td></tr>
</tbody></table>
<p>Two places break easily. One: the <code>docker:…-cli</code> image is based on Alpine (a very small Linux), while <code>ci/scan.sh</code> starts with <code>bash</code>, so the job installs <code>bash</code>. Two: <code>scan.sh</code> copies <code>/app</code> into a temp folder and then calls <code>docker run -v</code>. The daemon (the real Docker process) lives in the service container and cannot see the job's <code>/tmp</code>. The dind docs suggest using the job's working directory as the mount point, so we put <code>TMPDIR</code> under <code>$CI_PROJECT_DIR</code>. Forget that line and the scanner may receive an empty folder and go <em>falsely green</em>. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-2-sang-jenkins">Lesson 9.2</a> ran the demonstration that scanning an empty folder still exits 0; the daemon mounting an empty folder when it cannot see the path is Docker behaviour that the lesson did not run. Test T5 is what proves it on your GitLab.</p>
<p><strong>A change outside the file:</strong> the VPS must now pull from GitLab's registry. It needs a <strong>deploy token</strong> (a credential just for deployment) with registry read access only, and the command script on the server must use the new image address (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-3-deploy-vps">lesson 8.3</a>).</p>
<div class="callout warn"><p><strong>Permissions are not as narrow as the original.</strong> Per the docs, the job token (the job's temporary credential) has the same access level as the user who triggered the pipeline, and <code>CI_REGISTRY_USER</code> has read <em>and write</em> access to the registry. Someone editing <code>.gitlab-ci.yml</code> in a merge request can write a job that overwrites an image tag. Record this gap in the ticket; consider protected container tags and deploying by digest (a hash of the image content).</p></div>

<h3>Step 6: secrets and variables</h3>
<p>Create them in Settings → CI/CD → Variables. Use exactly the names <code>ci/deploy.sh</code> expects, and you no longer need the original's <code>printf</code> lines that write keys to files:</p>
<table><thead><tr><th>Name</th><th>Type</th><th>Protected</th><th>Environment scope</th><th>Replaces</th></tr></thead><tbody>
<tr><td><code>SSH_KEY_FILE</code></td><td>File</td><td>Yes</td><td><code>production</code></td><td><code>DEPLOY_SSH_KEY</code></td></tr>
<tr><td><code>KNOWN_HOSTS_FILE</code></td><td>File</td><td>Yes</td><td><code>production</code></td><td><code>DEPLOY_KNOWN_HOSTS</code></td></tr>
<tr><td><code>DEPLOY_HOST</code></td><td>Variable</td><td>Yes</td><td><code>production</code></td><td><code>vars.DEPLOY_HOST</code></td></tr>
<tr><td><code>APP_URL</code></td><td>Variable</td><td>Yes</td><td><code>production</code></td><td><code>vars.APP_URL</code></td></tr>
</tbody></table>
<p>A <strong>File variable</strong>: GitLab writes the value to a temp file, and the variable holds the <em>path</em> to it. <code>chmod 400</code> because SSH refuses a key others can read. Keep a newline after the last line of the key. <strong>Protected</strong> (only given to protected branches or tags) is the layer that guards the key; the environment scope is only an extra layer, because whoever edits the CI file can write <code>environment: production</code> themselves (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-4-bien">lesson 7.4</a>). So protect the <code>main</code> branch first.</p>

<h3>Step 7: a protected environment instead of environment reviewers</h3>
<p>On GitHub, one <code>environment: production</code> line plus the reviewer settings does three jobs: holds the job, limits who lets it through, and hands over secrets only after approval. On GitLab the first two are built from several layers, and the "reviewer" layer depends on your tier. For the third one, the Free tier has <strong>no layer that does it</strong> (see the red box right under the diagram):</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Free · CI file</span><span class="lz-v">when: manual + allow_failure: false. The job waits, the pipeline is blocked.</span></div><div class="lz-layer"><span class="lz-k">Free · protected branch</span><span class="lz-v">Docs: to run a manual job you need permission to merge to that branch. Limiting who merges to main limits who can press.</span></div><div class="lz-layer"><span class="lz-k">Free · protected variables</span><span class="lz-v">The key only reaches jobs on protected branches.</span></div><div class="lz-layer"><span class="lz-k">Premium, Ultimate · protected environment</span><span class="lz-v">The Allowed to deploy list: only those users (and administrators) can run the job.</span></div><div class="lz-layer"><span class="lz-k">Premium, Ultimate · deployment approvals</span><span class="lz-v">A required number of approvals; a deployment can be rejected.</span></div></div>
<div class="callout danger"><p><strong>NOT equivalent on Free: the key does not wait for an approver.</strong> A Protected variable scoped to <code>production</code> is given to <em>every</em> job on <code>main</code> that declares <code>environment: production</code>, including jobs that run automatically, with no <code>when: manual</code>. Example: someone merges an extra job called <code>bao-cao</code> that declares <code>environment: production</code> and reads <code>$SSH_KEY_FILE</code>. It runs right after the merge and can use the key, while nobody has pressed ▶ on <code>deploy</code>. <code>when: manual</code> holds only the job that carries it, not the key. How to limit this on Free: review every change to <code>.gitlab-ci.yml</code> (also included files and the scripts in <code>ci/</code>) before merge, and narrow who may merge into <code>main</code>. Review is a team process, not a machine block. Write this gap into the ticket.</p></div>
<p>To set up the Premium version: Settings → CI/CD → Protected environments, choose <code>production</code>, fill in Allowed to deploy and the approval rules. Three documented behaviours that GitHub users often guess wrong:</p>
<ul>
<li>By default <strong>the user who triggered the pipeline cannot approve</strong> (you can allow it with the "Allow pipeline triggerer to approve deployment" checkbox). GitHub is the other way round: preventing self-review is a box you must tick.</li>
<li><strong>Approving does not start the job.</strong> Someone must still run it.</li>
<li>A GitLab administrator can approve or reject all deployments.</li>
</ul>
<p>A small simulation to see the order. Save <code>cong.json</code> and <code>04-cong-duyet.mjs</code>:</p>
<pre><code class="language-json">{
  "nguoi": ["an", "binh", "dung"],
  "duocMergeVaoMain": ["binh", "dung"],
  "nguoiKichHoat": "binh",
  "moiTruong": {
    "duocDeploy": ["binh", "dung"],
    "nguoiDuyet": ["binh", "dung"],
    "canDuyet": 1,
    "choTuDuyet": false
  }
}</code></pre>
<pre><code class="language-javascript">// SIMULATED deploy gate: Free (protected branch + manual job) and Premium (plus protected environment).
import fs from 'node:fs';

const c = JSON.parse(fs.readFileSync(new URL('cong.json', import.meta.url), 'utf8'));
const m = c.moiTruong;
console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/jobs/job_control và /ci/environments/deployment_approvals');
console.log(&#96;&#36;{c.nguoiKichHoat} vừa merge vào main; job deploy đang đứng chờ&#96;);

console.log('&#92;n== Free: ai bấm ▶ được');
for (const n of c.nguoi) console.log(&#96;  &#36;{n.padEnd(5)} &#36;{c.duocMergeVaoMain.includes(n) ? 'được' : 'không'}&#96;);

console.log(&#96;&#92;n== Premium: protected environment, cần &#36;{m.canDuyet} người duyệt&#96;);
const daDuyet = new Set();
const bam = (n) =&gt; {
  const du = daDuyet.size &gt;= m.canDuyet;
  const quyen = m.duocDeploy.includes(n);
  console.log(&#96;  &#36;{n} bấm ▶: &#36;{!du ? 'bị chặn, chưa đủ duyệt' : quyen ? 'job chạy' : 'không có quyền deploy'}&#96;);
};
const duyet = (n) =&gt; {
  let lyDo = '';
  if (!m.nguoiDuyet.includes(n)) lyDo = 'không có trong danh sách người duyệt';
  else if (n === c.nguoiKichHoat &amp;&amp; !m.choTuDuyet) lyDo = 'là người kích hoạt pipeline';
  if (!lyDo) daDuyet.add(n);
  console.log(&#96;  &#36;{n} duyệt: &#36;{lyDo ? &#96;từ chối ghi nhận, &#36;{lyDo}&#96; : &#96;ghi nhận (&#36;{daDuyet.size}/&#36;{m.canDuyet})&#96;}&#96;);
};
bam('binh');
duyet('an');
duyet('binh');
duyet('dung');
console.log('  trạng thái job sau khi đủ duyệt: vẫn đứng chờ bấm ▶');
bam('binh');</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/jobs/job_control và /ci/environments/deployment_approvals
binh vừa merge vào main; job deploy đang đứng chờ

== Free: ai bấm ▶ được
  an    không
  binh  được
  dung  được

== Premium: protected environment, cần 1 người duyệt
  binh bấm ▶: bị chặn, chưa đủ duyệt
  an duyệt: từ chối ghi nhận, không có trong danh sách người duyệt
  binh duyệt: từ chối ghi nhận, là người kích hoạt pipeline
  dung duyệt: ghi nhận (1/1)
  trạng thái job sau khi đủ duyệt: vẫn đứng chờ bấm ▶
  binh bấm ▶: job chạy</div>
<p>Read the Free block: <code>binh</code>, who just merged, can still press deploy. If the original forbids self-approval, the Free tier is <strong>not equivalent</strong>. Do not write "approval in place" in the ticket. Write both lines and let the client decide: "there is a manual step, no second person is enforced" and "the key does not wait for the click: another job on <code>main</code> declaring <code>environment: production</code> can use it at once; mitigated by reviewing the CI file and limiting who merges".</p>
<p><strong>Overlap lock:</strong> <code>resource_group: production</code> replaces <code>concurrency: production</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-2-environments">lesson 8.2</a>). It only guarantees no simultaneous runs. The default <code>unordered</code> mode promises no order, and an older pipeline's deploy job may still be run after the newer version. Stopping that is the job of the "Prevent outdated deployment jobs" box under Settings → CI/CD → General pipelines. These are two different mechanisms, so T7 tests each on its own, each with two fresh merges:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">T7a · no overlap</span><span class="lz-t">old first, new right after</span><span class="lz-d">Press while the old job is still running. The new job must wait for the resource_group (status waiting for resource), then run.</span></div><div class="lz-step"><span class="lz-k">T7b · old must not overwrite new</span><span class="lz-t">deploy only the new one, wait, then try the old job</span><span class="lz-d">The never-run old job must be blocked: ▶ disabled with a message, or the job fails labelled outdated deployment job.</span></div></div>
<p>To have time to see T7a, temporarily add <code>sleep 60</code> before <code>ci/deploy.sh</code> in the practice repo. If you press the new job after the old one has finished, you have tested nothing about overlap. The docs say "older" is decided by job start time, not commit time, and they do not describe T7b step by step: if you observe something else, write something else.</p>
<p><strong>What about rollback?</strong> The same settings page has "Allow job retries for rollback deployments". Per the docs, retrying an old deployment job to roll back (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-2-environments">lesson 8.2</a>) is allowed by default, even with outdated jobs blocked. Clear the box and that rollback path is locked, so you must go back another way, for example by reverting the commit and running a new pipeline. Decide this before an incident. The automatic rollback inside <code>ci/deploy.sh</code> (T6) does not depend on this box.</p>

<h3>Comparing both sides: nine tests on GitLab</h3>
<p>The simulation only checks the file's logic. Real acceptance is lesson 9.1's T1–T9 run on GitLab:</p>
<table><thead><tr><th>ID</th><th>What to do on GitLab</th><th>Evidence</th></tr></thead><tbody>
<tr><td>T1, T2</td><td>Enable Settings → Merge requests → Merge checks → "Pipelines must succeed". Open a green merge request, then one with a wrong test.</td><td>Pipeline link; merge button locked</td></tr>
<tr><td>T3, T4</td><td>Merge; the pipeline stops at <code>deploy</code>. Free: do not press. Premium: press Reject.</td><td>Tag in the registry; VPS version unchanged</td></tr>
<tr><td>T5</td><td>On <code>main</code> of a practice repository: temporarily add a line that generates a fake token into <code>src/</code> before <code>docker build</code>.</td><td><code>scan</code> red, <code>deploy</code> does not run</td></tr>
<tr><td>T6</td><td>The practice VPS returns 404 only for the test SHA (method in lesson 9.1).</td><td>Rollback log, red job</td></tr>
<tr><td>T7</td><td>Enable "Prevent outdated deployment jobs". (a) Two deploy jobs: press old first, new right after. (b) Two other jobs: deploy the new one, then try the old one (see step 7).</td><td>(a) the later job waits for the resource_group, run times do not overlap. (b) the old job is blocked; the VPS still runs the new version</td></tr>
<tr><td>T8</td><td>Check the box that lets merge requests use Protected resources (below the table). On an ordinary branch, add the job below and open a merge request. Do not merge.</td><td>Log prints KHONG CO KHOA; state of the box</td></tr>
<tr><td>T9</td><td>Download every job log and search for keys and tokens.</td><td>Nothing found</td></tr>
</tbody></table>
<pre><code class="language-yaml">thu-t8:
  stage: test
  image: node:22-bookworm
  environment:
    name: production
    action: verify
  script:
    - if [ -n "$SSH_KEY_FILE" ]; then echo "LAY DUOC KHOA"; exit 1; fi
    - echo "KHONG CO KHOA"</code></pre>
<p>The three <code>environment</code> lines matter. Our variables are scoped to <code>production</code>: a test job that declares no environment would not see them anyway, and T8 would "pass" without testing anything. An attacker will declare the environment, so the test must too (<code>action: verify</code> means check only, no deployment is recorded).</p>
<p>Why can T8 pass with a single file when Jenkins needed two jobs? The docs say merge request pipelines can use protected variables and runners only when <em>all four</em> conditions hold:</p>
<ol>
<li>The project enables "Allow merge request pipelines to access protected variables and runners".</li>
<li>The source <em>and</em> target branches are both protected.</li>
<li>The user running the pipeline has push or merge access to the target branch.</li>
<li>Both branches are in the same project (merge requests from forks cannot).</li>
</ol>
<p>When you do T8, open Settings → CI/CD → Variables and look at that box. If you have no need for it, <strong>turn it off</strong>, and record its state in the evidence. T8 runs on an ordinary branch, so it still "passes" with the box on: the test does not replace looking (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-4-bien">lesson 7.4</a>, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-4-bao-mat-gitlab">lesson 8.4</a>). If it must stay on, do not protect feature branches with a broad pattern.</p>
<p>Record results in <code>b93/ket-qua-gitlab.json</code>, with <strong>the same structure as <code>b91/ket-qua.json</code></strong>: one object keyed by test code, each entry having <code>thay</code> (what you observed) and <code>bangChung</code> (the evidence). Values of <code>thay</code> use the vocabulary of the <code>mong</code> field in <code>b91/tieu-chi.json</code>. Do not copy the structure of <code>tieu-chi.json</code>: it is an array of <code>ma</code>/<code>ten</code>/<code>mong</code>, the question sheet, not your answers. Example:</p>
<pre><code class="language-json">{
  "T1": { "thay": "chi-test", "bangChung": "link pipeline" }
}</code></pre>
<p>Then grade: <code>cd ../b91 &amp;&amp; node 06-nghiem-thu.mjs ../b93/ket-qua-gitlab.json</code>. If you observe something else, write something else.</p>

<h3>Running it on your GitLab</h3>
<p>Use the <code>labflow</code> project you pushed in the lab (remote <code>origin</code>). The <code>.gitlab-ci.yml</code> from earlier lessons gets replaced:</p>
<pre><code class="language-bash">cd ~/jgc-lab/labflow
git switch main
git switch -c ci/gitlab-port
mkdir -p ci
cp ../b93/.gitlab-ci.yml .
cp ../b93/ci/*.sh ci/
git add .gitlab-ci.yml ci src test Dockerfile .dockerignore package.json
git update-index --chmod=+x ci/*.sh
git commit -m "ci: port release.yml sang GitLab CI"
git push -u origin ci/gitlab-port</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no GitLab Runner, does not use Docker and does not push to GitLab) — on your machine you should see:</strong> pushing the new branch creates <em>no</em> pipeline. Opening a merge request into <code>main</code> gives a pipeline with only <code>test: [22]</code> and <code>test: [24]</code>, and the log contains <code>DA GOP THU voi main</code>. After merging, the pipeline runs <code>test</code>, <code>build</code>, <code>scan</code> and stops at <code>deploy</code> waiting. With no VPS or variables the job turns red after you press: correct. The <code>build</code> and <code>scan</code> jobs use GitLab.com runners (tag <code>saas-linux-small-amd64</code>), which may count against your compute minutes. <strong>Done when:</strong> you can record pipeline links for T1 and T3.</p></div>

<h3>The attacker's view: include is someone else's code</h3>
<p>The official table puts <code>uses</code> next to <code>include</code>. The risk comes along. <strong>tj-actions/changed-files</strong> (CVE-2025-30066, March 2025) was a popular action injected with code that exposed secrets in CI logs. An <code>include</code> or component from an unknown project also runs commands in your pipeline, on <code>main</code>, where protected variables live. Defence: add no outside <code>include</code> in the migration merge request; when you need one, pin a SHA or a specific version, read it first, and treat whoever can edit it as someone who can edit your pipeline.</p>

<h3>What if…?</h3>
<ul>
<li><strong>The customer's self-hosted GitLab has no runner able to run dind (it needs privileged mode)?</strong> Switch <code>build</code> to another method from lesson 8.1, and rewrite <code>scan</code> because <code>scan.sh</code> calls <code>docker</code>. That is a big change; say so early.</li>
<li><strong>"Pipelines must succeed" is on and a merge request targets a branch other than <code>main</code>?</strong> Per the docs, a merge request with no pipeline cannot merge. The original required no check there. Either widen the <code>workflow</code> condition or record the difference.</li>
<li><strong>The project is Free and the customer demands "two people to deploy"?</strong> Free cannot guarantee it. Compensate by narrowing who can merge and requiring review as team process; state clearly that it is process, not machine enforcement.</li>
<li><strong>Two pipelines deploy the same SHA?</strong> <code>resource_group</code> only queues; it does not detect duplicates. cuongthai.com learned this with desktop app releases (19–20 August 2026): GitHub Actions <code>concurrency</code> only queues and does not stop duplicate work; the script needs its own check.</li>
</ul>

<h3>How companies do it</h3>
<ul>
<li><code>.gitlab-ci.yml</code> is reviewed like code; many projects share versioned templates or components (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-3-tai-su-dung">lesson 7.3</a>).</li>
<li>Maintainers configure protected branches, variables and protected environments; pipeline authors often lack that permission, so this part is a separate ticket.</li>
<li>The runner that deploys production is separate and takes no merge request jobs (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-4-bao-mat-gitlab">lesson 8.4</a>). Sharing the <code>jgc-lab</code> tag in the lab is for learning only.</li>
<li>Both platforms run side by side for a while, but only one holds the production key.</li>
<li>Interns are often asked to: fix "needs … not in the pipeline" errors, add a scan job, run T1–T5, write the "not equivalent" table.</li>
</ul>

<h3>What about cuongthai.com?</h3>
<p>cuongthai.com deploys with <code>deploy-nha.sh</code>: images are built on a home machine, the VPS pulls and swaps them, secrets sit in a <code>.env</code> file on the VPS; GitHub Actions only runs checks. The code is on GitHub and one person operates it: moving to GitLab just to get this pipeline is <strong>not worth it yet</strong>. It becomes worth it when a customer or team requires GitLab, several people release, or you must record who let which version out. Usable in the script today: keep the smoke test, and make sure every gate has turned red at least once.</p>

<h3>Interview questions</h3>
<p><strong>1. (Intern/Fresher) "How do stages and needs differ?"</strong> Sample answer: stages run in phases; needs lets a job start as soon as the jobs it needs finish. Follow-up: "What if a needed job is excluded by rules?" The pipeline is not created, unless <code>optional: true</code>. Common mistake: saying the later job is skipped as on GitHub.</p>
<p><strong>2. (Intern/Fresher) "How do you do manual approval in GitLab?"</strong> Sample answer: <code>when: manual</code> with <code>allow_failure: false</code> on a protected branch; for enforced reviewers, a protected environment, a paid tier. Follow-up: "Why write <code>allow_failure: false</code>?" So the pipeline stops as blocked instead of going green without deploying. Common mistake: treating the ▶ button as a second person's approval.</p>
<p><strong>3. (1–2 years) "When porting from GitHub Actions, what goes wrong most easily?"</strong> Sample answer: conditions do not propagate along needs, merge requests do not test the merged result by default, the job token is broader, reviewers depend on the tier. Follow-up: "Why GIT_DEPTH when merging yourself?" A shallow clone lacks the common ancestor. Common mistake: listing only syntax differences.</p>
<p><strong>4. (3+ years) "How do you guarantee a merge request cannot touch production?"</strong> Sample answer: protected branch, protected variables, a protected production runner, protected environment; test with a merge request that deliberately tries to read the key. Follow-up: "Why are <code>rules</code> not a security layer?" Whoever opens the merge request can edit <code>rules</code> in that very file. Common mistake: "the variable is masked so it is safe".</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Create <code>b93</code>, save <code>.gitlab-ci.yml</code>, <code>ci/gop-thu.sh</code> and the four programs. Run <code>node 01-soat.mjs</code>.</li>
<li>Run <code>node 02-mo-phong.mjs</code>. In job <code>scan</code>, change <code>extends: [.docker, .chi-main]</code> to <code>extends: [.docker]</code>, run again, read parts A and B, then restore it.</li>
<li>Run <code>node 03-gop-thu.mjs</code>.</li>
<li>In <code>cong.json</code>, change <code>choTuDuyet</code> to <code>true</code> and run <code>node 04-cong-duyet.mjs</code>.</li>
</ol><p><strong>Done when:</strong> step 1 prints <code>còn sót tên của GitHub: không</code> (no leftover GitHub names); step 2 prints <code>5/6</code> at first and <code>3/6</code> after the edit, with a <code>KHÔNG TẠO ĐƯỢC</code> (cannot be created) line under "tệp của bài" (the lesson's file); step 3 shows exit code 1 for the shallow clone and a red test after merging in the full clone; step 4 shows the line <code>binh duyệt: ghi nhận (1/1)</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid"><div class="kv"><span class="k">workflow:rules</span><span class="v">Decides whether a pipeline is created at all.</span></div><div class="kv"><span class="k">needs</span><span class="v">The job starts when the named jobs finish; those jobs must exist in the pipeline.</span></div><div class="kv"><span class="k">protected environment</span><span class="v">Limits who deploys and can require approval; Premium and Ultimate.</span></div><div class="kv"><span class="k">manual job</span><span class="v">A job waiting for a person to run it.</span></div><div class="kv"><span class="k">merged results pipeline</span><span class="v">Tests a temporary merge of source and target; Premium and Ultimate.</span></div><div class="kv"><span class="k">resource_group</span><span class="v">Only one job of the group runs at a time.</span></div><div class="kv"><span class="k">GIT_DEPTH</span><span class="v">How much history is fetched; 0 means all of it.</span></div></div>

<h3>📌 Summary</h3>
<ul>
<li>Follow GitLab's six migration steps, but its comparison table does not cover needs or protected environments.</li>
<li>GitLab does not skip in a chain like GitHub: every job in a needs chain must carry the same condition.</li>
<li>A job that lost its <code>rules</code> slips into merge request pipelines; <code>optional: true</code> does not fix that, it only removes the error that was blocking pipeline creation.</li>
<li>A plain merge request pipeline tests only the source branch; merging yourself requires full history.</li>
<li>Free gives a manual step but enforces no second person and does not hold the key until approval; protected environments are Premium and Ultimate.</li>
<li>The port is done when T1–T9 have evidence and the non-equivalent points are written down.</li>
</ul>

<a class="link-card" href="https://docs.gitlab.com/ci/migration/github_actions/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">GitLab — Migrate from GitHub Actions</span><span class="lc-sub">The comparison table and six migration steps this lesson follows.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/yaml/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD YAML syntax</span><span class="lc-sub">needs, optional, parallel:matrix, auto_cancel, resource_group.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/environments/protected_environments/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">GitLab — Protected environments</span><span class="lc-sub">Which tiers have them, who can be listed under Allowed to deploy.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/environments/deployment_approvals/" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">GitLab — Deployment approvals</span><span class="lc-sub">Approval rules, self-approval, and running the job after approval.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/pipelines/merge_request_pipelines/" target="_blank" rel="noopener">
  <span class="lc-ico">🔀</span>
  <span class="lc-body"><span class="lc-title">GitLab — Merge request pipelines</span><span class="lc-sub">What content they run on and when protected variables are available.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/docker/docker_in_docker/" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">GitLab — Docker-in-Docker</span><span class="lc-sub">Why mount points must sit inside the job's working directory.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">
  <span class="lc-ico">🕵️</span>
  <span class="lc-body"><span class="lc-title">GitHub Advisory — tj-actions/changed-files</span><span class="lc-sub">Outside code in a pipeline can leak secrets.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.3 · Port sang GitLab CI</span>
<h2>GitLab cho sẵn nhiều thứ hơn Jenkins, nên chỗ nguy hiểm là những thứ trông giống GitHub mà chạy khác</h2>
<p class="lead">Bài này chuyển <code>release.yml</code> của <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-1-ban-goc">bài 9.1</a> sang <code>.gitlab-ci.yml</code> theo hướng dẫn migrate (chuyển đổi) chính thức của GitLab. Học xong bạn có một tệp pipeline hoàn chỉnh, biết <code>needs</code> khác bản GitHub ở đâu, và biết protected environment (môi trường được bảo vệ) thay người duyệt thế nào, kể cả khi bạn chỉ dùng gói Free.</p>
<p><strong>Cần có trước:</strong> thư mục <code>jgc-lab</code>, repo <code>labflow</code>, project GitLab.com và runner mang tag <code>jgc-lab</code> dựng ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a>; thư mục <code>jgc-lab/b91</code> của bài 9.1; Node 22 trở lên, git, bash, <code>shellcheck</code> (soát script shell), thư viện <code>js-yaml</code> đã cài trong <code>jgc-lab</code>. Windows: làm trong WSL (Linux chạy trong Windows).</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-15-1-ci-cho-pr">GitHub Actions 15.1 — CI cho pull request</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-2-2-needs">2.2 — needs</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-15-3-deploy-an-toan">15.3 — Deploy an toàn</a> và <a href="/courses/github-actions/learn?lessonSlug=ga-9-4-moi-truong">9.4 — Environment</a>: PR chỉ chạy test, <code>main</code> dựng một ảnh tag theo SHA (mã định danh commit), người duyệt bấm rồi mới deploy, hỏng thì quay lui. Bài này giữ đúng hành vi đó và chỉ bàn cách GitLab làm nó.</p></div>

<h3>Chuyển sang căn nhà có sẵn nội thất</h3>
<p><strong>Liên tưởng:</strong> ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-2-sang-jenkins">bài 9.2</a>, Jenkins giống nhà tự xây. GitLab thì giống căn hộ khác có sẵn nội thất: cũng có két, bảo vệ, bảng phân công. Nhưng công tắc nằm chỗ khác. Bạn quen tay bật công tắc cũ, đèn không sáng, hoặc tệ hơn: bật nhầm bếp.</p>
<p><strong>Tình huống kỳ OJT (thực tập tại doanh nghiệp), giả định:</strong> khách chuyển mã từ GitHub sang GitLab tự host. Bạn nhận phiếu "viết <code>.gitlab-ci.yml</code> cho LabFlow, giữ nguyên hành vi". Việc đầu tiên không phải là gõ YAML, mà là mở bảng kiểm kê của bài 9.1 và hỏi: đã có runner (máy nhận và chạy job) chưa, project dùng gói nào?</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">merge request</span><span class="lz-t">test: [22] + test: [24]</span><span class="lz-d">Gộp thử nhánh đích rồi test. Không build, không deploy.</span></div><div class="lz-step"><span class="lz-k">push main</span><span class="lz-t">test → build</span><span class="lz-d">Một ảnh tag SHA, đẩy vào registry của project.</span></div><div class="lz-step"><span class="lz-k">push main</span><span class="lz-t">scan</span><span class="lz-d">Cùng ci/scan.sh. Thấy bí mật thì đỏ.</span></div><div class="lz-step"><span class="lz-k">cửa</span><span class="lz-t">người bấm ▶</span><span class="lz-d">Free: job manual. Premium: thêm duyệt của protected environment.</span></div><div class="lz-step"><span class="lz-k">deploy</span><span class="lz-t">ci/deploy.sh</span><span class="lz-d">SSH, kiểm khói, quay lui. Mỗi lúc một lượt.</span></div></div>

<h3>Theo hướng dẫn migrate chính thức của GitLab</h3>
<p>GitLab có trang "Migrating from GitHub Actions" (đọc ngày 09/12/2026). Trang khuyên <strong>lập kế hoạch trước khi chuyển</strong>, nêu điều kiện cần (đã học GitLab, đã dựng GitLab, <strong>đã có runner</strong>) rồi đưa sáu bước:</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Chuyển project</div><div class="lz-nsub">Dùng GitHub Importer (công cụ nhập) hoặc nhập bằng URL. Lab của bạn chỉ cần đẩy repo labflow lên.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tạo .gitlab-ci.yml</div><div class="lz-nsub">Một tệp ở gốc repo, thay cho thư mục .github/workflows.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chuyển job kiểm, hiện kết quả trong merge request</div><div class="lz-nsub">Merge request (yêu cầu gộp nhánh) là pull request của GitLab.</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chuyển job deploy</div><div class="lz-nsub">Trang gợi ý environments, template triển khai và agent cho Kubernetes.</div></div></div><div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Dùng lại cấu hình bằng CI/CD component</div><div class="lz-nsub">Mảnh pipeline đóng gói để nhiều project dùng chung. Làm sau khi port xong.</div></div></div><div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Rà hiệu quả pipeline</div><div class="lz-nsub">Cũng là việc sau port, không trộn vào merge request chuyển nền.</div></div></div></div>
<p>Trang có một bảng đối chiếu bảy dòng. Cột phải cùng dưới đây là bài này áp bảng đó vào <code>release.yml</code>:</p>
<table><thead><tr><th>GitHub Actions</th><th>Trang GitLab ghi</th><th>Với release.yml</th></tr></thead><tbody>
<tr><td><code>env</code></td><td><code>variables</code></td><td><code>IMAGE</code> khai một lần ở đầu tệp</td></tr>
<tr><td><code>jobs</code></td><td><code>stages</code></td><td>Hiểu là cách nhóm job; mỗi job GitHub vẫn thành một job GitLab</td></tr>
<tr><td><code>on</code></td><td>Not applicable (không có tương đương trực tiếp)</td><td>Ta viết <code>workflow:rules</code>, nếu không thì pipeline chạy cho mọi push</td></tr>
<tr><td><code>run</code></td><td>Not applicable</td><td>Lệnh viết thành danh sách dưới <code>script</code></td></tr>
<tr><td><code>runs-on</code></td><td><code>tags</code></td><td>Chọn runner</td></tr>
<tr><td><code>steps</code></td><td><code>script</code></td><td>Gộp các bước của một job</td></tr>
<tr><td><code>uses</code></td><td><code>include</code></td><td><code>actions/checkout</code> không cần gì thay: GitLab tự lấy mã trước khi chạy job</td></tr>
</tbody></table>
<p>Đọc trang đó xong vẫn còn thiếu. Các ví dụ của trang dùng <code>stages</code>, không bàn chuyện <code>needs</code> hành xử thế nào khi một job vắng mặt. Environment chỉ được nhắc một dòng ở bước 4, không có protected environment. Hai ý đó là hai bước khó nhất bên dưới.</p>

<h3>Chuẩn bị thư mục b93</h3>
<p>Đứng trong <code>jgc-lab</code>. Script trong <code>ci/</code> mang theo nguyên vẹn:</p>
<pre><code class="language-bash">mkdir b93
cp -R b91/ci b91/release.yml b93/
cp -R labflow/src labflow/test b93/
cd b93
node ../b91/03-mo-phong.mjs > goc.txt   <span class="tok-comment"># "ảnh chụp hành vi" của bản gốc</span></code></pre>

<h3>Tệp .gitlab-ci.yml hoàn chỉnh</h3>
<p>Đây là toàn bộ <code>release.yml</code> sau khi port. Lưu thành <code>b93/.gitlab-ci.yml</code> (tên bắt đầu bằng dấu chấm). Đọc một lượt, rồi các mục sau giải thích từng bước.</p>
<pre><code class="language-yaml"># LabFlow trên GitLab CI, port từ release.yml (bài 9.1)
workflow:
  auto_cancel:
    on_job_failure: all
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event" &amp;&amp; $CI_MERGE_REQUEST_TARGET_BRANCH_NAME == $CI_DEFAULT_BRANCH
      auto_cancel:
        on_new_commit: interruptible
    - if: $CI_PIPELINE_SOURCE == "push" &amp;&amp; $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
      auto_cancel:
        on_new_commit: none

stages: [test, build, scan, deploy]

variables:
  IMAGE: $CI_REGISTRY_IMAGE:$CI_COMMIT_SHA

default:
  tags: [jgc-lab]

.chi-main:
  rules:
    - if: $CI_PIPELINE_SOURCE == "push"

.docker:
  tags: [saas-linux-small-amd64]
  image: docker:29.10.1-cli
  services:
    - docker:29.10.1-dind
  variables:
    DOCKER_TLS_CERTDIR: "/certs"
  before_script:
    - apk add --no-cache bash
    - echo "$CI_REGISTRY_PASSWORD" | docker login "$CI_REGISTRY" -u "$CI_REGISTRY_USER" --password-stdin

test:
  stage: test
  image: node:$NODE-bookworm
  parallel:
    matrix:
      - NODE: ["22", "24"]
  interruptible: true
  timeout: 10 minutes
  variables:
    GIT_DEPTH: "0"
  script:
    - |
      if [ "$CI_PIPELINE_SOURCE" = "merge_request_event" ]; then
        ./ci/gop-thu.sh "$CI_MERGE_REQUEST_TARGET_BRANCH_NAME"
      fi
    - ./ci/test.sh
    - ./ci/smoke.sh

build:
  extends: [.docker, .chi-main]
  stage: build
  needs: [test]
  timeout: 15 minutes
  script:
    - docker build -t "$IMAGE" .
    - docker push "$IMAGE"

scan:
  extends: [.docker, .chi-main]
  stage: scan
  needs: [build]
  timeout: 10 minutes
  script:
    - mkdir -p "$CI_PROJECT_DIR/.tmp-quet"
    - TMPDIR="$CI_PROJECT_DIR/.tmp-quet" ./ci/scan.sh "$IMAGE"

deploy:
  stage: deploy
  image: node:22-bookworm
  needs: [scan]
  rules:
    - if: $CI_PIPELINE_SOURCE == "push"
      when: manual
      allow_failure: false
  environment:
    name: production
    url: $APP_URL
  resource_group: production
  interruptible: false
  timeout: 15 minutes
  script:
    - chmod 400 "$SSH_KEY_FILE"
    - ./ci/deploy.sh "$CI_COMMIT_SHA"</code></pre>
<p>(Không chạy trong bài: máy soạn không có GitLab Runner. Tệp được đọc bằng <code>js-yaml</code>, lệnh được soát bằng <code>shellcheck</code>, và luật tạo job được mô phỏng ở dưới.)</p>
<p>Tên bắt đầu bằng dấu chấm (<code>.chi-main</code>, <code>.docker</code>) là <strong>hidden job</strong> (job ẩn): không chạy, chỉ để job khác mượn qua <code>extends</code> (kế thừa cấu hình), đã học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-3-tai-su-dung">bài 7.3</a>.</p>

<h3>Bước 1: bốn dòng on: thành workflow:rules</h3>
<p><code>workflow:rules</code> là cổng của cả pipeline: không luật nào khớp thì không có pipeline nào (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-4-rules">bài 6.4</a>). Hai luật của ta chép đúng hai sự kiện gốc:</p>
<table><thead><tr><th>release.yml</th><th>Điều kiện bên GitLab</th></tr></thead><tbody>
<tr><td><code>pull_request: branches: [main]</code></td><td>nguồn là <code>merge_request_event</code> <em>và</em> nhánh đích là nhánh mặc định</td></tr>
<tr><td><code>push: branches: [main]</code></td><td>nguồn là <code>push</code> <em>và</em> <code>CI_COMMIT_BRANCH</code> là nhánh mặc định</td></tr>
</tbody></table>
<p><code>CI_PIPELINE_SOURCE</code> là biến cho biết cái gì tạo ra pipeline. Trong pipeline merge request không có <code>CI_COMMIT_BRANCH</code>, nên hai luật không chồng nhau. Hệ quả phải biết: bấm "Run pipeline" trên giao diện hay chạy theo lịch sẽ không khớp luật nào. Bản gốc cũng không có hai đường đó.</p>

<h3>Bước 2: ma trận, container, thời hạn và huỷ lượt cũ</h3>
<ul>
<li><code>parallel:matrix</code> (nhân job theo tham số) thay <code>strategy.matrix</code>. Hai job sinh ra tên <code>test: [22]</code> và <code>test: [24]</code>. Biến <code>NODE</code> dùng được ngay trong <code>image:</code>.</li>
<li><code>image:</code> thay <code>container:</code>. <code>timeout</code> thay <code>timeout-minutes</code>; theo tài liệu, giá trị này không vượt được thời hạn đặt trên runner.</li>
<li><strong>fail-fast</strong> (một nhánh đỏ thì dừng phần còn lại): bài không thấy khoá nào như vậy cho riêng ma trận. Gần nhất là <code>workflow:auto_cancel:on_job_failure: all</code>, theo tài liệu: huỷ cả pipeline và mọi job đang chạy ngay khi một job hỏng. Rộng hơn bản gốc, nhưng pipeline này đi một đường thẳng nên khác biệt chỉ nằm ở log.</li>
<li><code>concurrency</code> huỷ lượt cũ của PR thành hai thứ ghép lại: <code>interruptible: true</code> (job được phép bị huỷ) trên <code>test</code>, và <code>on_new_commit: interruptible</code> chỉ trong luật merge request. Luật <code>main</code> ghi <code>none</code> để không bao giờ huỷ lượt đang đi tới production. Tính năng này cũng phụ thuộc ô "Auto-cancel redundant pipelines" trong cài đặt project (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-5-services-lich">bài 7.5</a>).</li>
</ul>

<h3>Chạy thử 1: soát tĩnh trước khi đẩy lên GitLab</h3>
<p>Không cần GitLab vẫn bắt được lỗi cú pháp YAML, lệnh shell sai và tên biến GitHub còn sót. Lưu <code>01-soat.mjs</code>:</p>
<pre><code class="language-javascript">// Soát .gitlab-ci.yml bằng những gì KHÔNG cần GitLab: js-yaml đọc cấu trúc, shellcheck soát lệnh.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const day = fileURLToPath(new URL('.', import.meta.url));
const chu = fs.readFileSync(&#96;&#36;{day}.gitlab-ci.yml&#96;, 'utf8');
const ci = yaml.load(chu);
console.log('khoá cấp cao:', Object.keys(ci).join(', '));

const shellcheck = (lenh) =&gt; spawnSync('shellcheck', ['-s', 'sh', '-e', 'SC2154', '-'],
  { input: &#96;&#36;{lenh.join('&#92;n')}&#92;n&#96; }).status;

for (const [ten, j] of Object.entries(ci)) {
  if (!j.script) continue;
  const lenh = [...(j.before_script ?? []), ...j.script];
  const ban = j.parallel?.matrix[0].NODE.map((n) =&gt; &#96;&#36;{ten}: [&#36;{n}]&#96;).join(' + ') ?? ten;
  const can = j.needs ? &#96;needs &#36;{j.needs.join(', ')}&#96; : 'không chờ ai';
  console.log(&#96;&#36;{ban.padEnd(22)} stage=&#36;{j.stage.padEnd(7)}&#36;{can.padEnd(14)} shellcheck=&#36;{shellcheck(lenh)}&#96;);
}
for (const x of ci['.docker'].before_script) console.log(&#96;.docker before_script: shellcheck=&#36;{shellcheck([x])}&#96;);

const sot = (s) =&gt; [...new Set(s.match(/GITHUB_&#92;w+|RUNNER_&#92;w+|&#92;$&#92;{&#92;{[^}]*&#92;}&#92;}|secrets&#92;.&#92;w+/g) ?? [])];
console.log('còn sót tên của GitHub:', sot(chu).join(' ') || 'không');
const voi = 'image: ghcr.io/&#36;{{ github.repository }}&#92;nscript: echo "$GITHUB_SHA" &gt;&gt; "$GITHUB_STEP_SUMMARY"';
console.log('đoạn dịch vội còn sót :', sot(voi).join(' '));

const sh = fs.readdirSync(&#96;&#36;{day}ci&#96;).sort().map((t) =&gt; &#96;&#36;{day}ci/&#36;{t}&#96;);
console.log(&#96;shellcheck ci/*.sh (&#36;{sh.length} tệp) -&gt; mã &#36;{spawnSync('shellcheck', sh).status}&#96;);</code></pre>
<p><code>node 01-soat.mjs</code> (chạy thật trên máy soạn: macOS arm64, Node 26.8.1, shellcheck 0.11.0; <code>ci/gop-thu.sh</code> viết ở bước 4, nên bạn sẽ thấy 4 tệp nếu chưa lưu nó):</p>
<div class="out">khoá cấp cao: workflow, stages, variables, default, .chi-main, .docker, test, build, scan, deploy
test: [22] + test: [24] stage=test   không chờ ai   shellcheck=0
build                  stage=build  needs test     shellcheck=0
scan                   stage=scan   needs build    shellcheck=0
deploy                 stage=deploy needs scan     shellcheck=0
.docker before_script: shellcheck=0
.docker before_script: shellcheck=0
còn sót tên của GitHub: không
đoạn dịch vội còn sót : &#36;{{ github.repository }} GITHUB_SHA GITHUB_STEP_SUMMARY
shellcheck ci/*.sh (5 tệp) -&gt; mã 0</div>
<p>Dòng "đoạn dịch vội" là phép thử cho chính bộ soát: một bộ soát chưa bao giờ báo gì thì chưa biết nó có báo được không. Soát này <strong>không</strong> thay CI Lint (bộ kiểm cú pháp của GitLab, trong Pipeline editor).</p>

<h3>Bước 3: needs thay cho job phụ thuộc</h3>
<p>Ở GitHub, job chạy song song trừ khi khai <code>needs</code>. Ở GitLab, mặc định đi theo <strong>stage</strong> (chặng): hết chặng trước mới sang chặng sau. Khai <code>needs</code> thì job chạy ngay khi job nó cần đã xong, không chờ cả chặng; kết quả là một <strong>DAG</strong> (đồ thị phụ thuộc một chiều), xem <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-1-needs-dag">bài 7.1</a>.</p>
<p><strong>Liên tưởng:</strong> <code>stages</code> là các ca trong bếp, hết ca mới đổi việc. <code>needs</code> là "nước sốt xong thì rưới ngay, không chờ cả bếp". Pipeline của ta đi một đường thẳng, nên <code>needs</code> gần như không làm nhanh thêm. Ta vẫn ghi để tệp nói rõ ai chờ ai, giống bản gốc.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">test</span><span class="lz-t">hai bản ma trận</span><span class="lz-d">needs: [test] của build đợi cả test: [22] lẫn test: [24].</span></div><div class="lz-step"><span class="lz-k">build</span><span class="lz-t">needs: [test]</span><span class="lz-d">Chỉ có mặt trong pipeline push.</span></div><div class="lz-step"><span class="lz-k">scan</span><span class="lz-t">needs: [build]</span><span class="lz-d">Phải mang CÙNG điều kiện với build.</span></div><div class="lz-step"><span class="lz-k">deploy</span><span class="lz-t">needs: [scan]</span><span class="lz-d">Cùng điều kiện, thêm when: manual.</span></div></div>
<p><strong>Khác biệt lớn nhất của cả bài:</strong> bản GitHub chỉ ghi <code>if</code> ở <code>build</code>; <code>scan</code> và <code>deploy</code> bị bỏ qua dây chuyền. GitLab không làm vậy. Nó quyết định <em>job nào có mặt</em> trước khi chạy gì. Theo tài liệu, nếu <code>needs</code> trỏ tới một job không được thêm vào pipeline (và không ghi <code>optional: true</code>), <strong>pipeline không tạo được</strong>. Vì vậy cả ba job <code>build</code>, <code>scan</code>, <code>deploy</code> đều phải mang điều kiện.</p>

<h3>Chạy thử 2: ba cách viết, ba kết quả</h3>
<p>Đây là <strong>mô phỏng</strong> bằng Node. Nó đọc chính tệp của bạn và chỉ hiểu <code>workflow:rules</code>, <code>rules:if</code> dạng <code>==</code> nối bằng <code>&amp;&amp;</code>, <code>extends</code>, <code>needs</code>/<code>optional</code> và <code>when: manual</code>. Nó giả định job chỉ chạy khi các job nó cần đã thành công. Nó bỏ qua ma trận, <code>stages</code>, auto_cancel, resource_group, biến được bảo vệ và runner. Lưu <code>02-mo-phong.mjs</code>:</p>
<pre><code class="language-javascript">// MÔ PHỎNG: đọc CHÍNH .gitlab-ci.yml, tạo pipeline theo rules + needs rồi so với bản GitHub (goc.txt).
import fs from 'node:fs';
import yaml from 'js-yaml';

const doc = (t) =&gt; fs.readFileSync(new URL(t, import.meta.url), 'utf8');
const ci = yaml.load(doc('.gitlab-ci.yml'));

// chỉ hiểu các dạng: A == B, nối bằng &amp;&amp;
const dung = (bieuThuc, v) =&gt; bieuThuc.split('&amp;&amp;').every((ve) =&gt; {
  const [a, b] = ve.trim().split(/&#92;s*==&#92;s*/).map((t) =&gt; (t.startsWith('$') ? v[t.slice(1)] : t.slice(1, -1)));
  return a !== undefined &amp;&amp; a === b;
});

function taoPipeline(cauHinh, v) {
  if (!cauHinh.workflow.rules.some((r) =&gt; dung(r.if, v))) return null; // không có pipeline
  const job = {};
  for (const [ten, tho] of Object.entries(cauHinh)) {
    if (ten.startsWith('.') || !tho.stage) continue;
    const j = Object.assign({}, ...[tho.extends ?? []].flat().map((e) =&gt; cauHinh[e]), tho);
    const luat = j.rules ? j.rules.find((r) =&gt; dung(r.if, v)) : {};
    if (luat) job[ten] = { needs: j.needs ?? [], tay: (luat.when ?? j.when) === 'manual' };
  }
  for (const [ten, j] of Object.entries(job)) {
    j.needs = j.needs.map((n) =&gt; (typeof n === 'string' ? { job: n } : n));
    const thieu = j.needs.find((n) =&gt; !job[n.job] &amp;&amp; !n.optional);
    if (thieu) return { loi: &#96;"&#36;{ten}" needs "&#36;{thieu.job}" nhưng job đó không có trong pipeline&#96; };
    j.needs = j.needs.filter((n) =&gt; job[n.job]).map((n) =&gt; n.job);
  }
  return { job };
}

const bien = (e) =&gt; ({
  CI_DEFAULT_BRANCH: 'main',
  ...(e.mr
    ? { CI_PIPELINE_SOURCE: 'merge_request_event', CI_MERGE_REQUEST_TARGET_BRANCH_NAME: 'main' }
    : { CI_PIPELINE_SOURCE: 'push', CI_COMMIT_BRANCH: e.nhanh }),
});

console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml (workflow, rules, needs)');

// Phần A: ba cách viết, pipeline nào chứa job nào
const dichVoi = structuredClone(ci);            // chỉ build giữ điều kiện, y như bản GitHub
dichVoi.scan.extends = ['.docker'];
delete dichVoi.deploy.rules;
dichVoi.deploy.when = 'manual';
const chuaVoi = structuredClone(dichVoi);       // "chữa" lỗi bằng optional: true
chuaVoi.scan.needs = [{ job: 'build', optional: true }];

console.log('&#92;n== A. job được tạo ra');
for (const [nhan, ch] of [['tệp của bài', ci], ['dịch từng dòng', dichVoi], ['chữa bằng optional', chuaVoi]]) {
  console.log(&#96;-- &#36;{nhan}&#96;);
  for (const [sk, e] of [['merge request', { mr: true }], ['push main', { nhanh: 'main' }]]) {
    const p = taoPipeline(ch, bien(e));
    const ra = p.loi ? &#96;KHÔNG TẠO ĐƯỢC: &#36;{p.loi}&#96;
      : Object.entries(p.job).map(([t, j]) =&gt; (j.tay ? &#96;&#36;{t}(bấm tay)&#96; : t)).join(' → ');
    console.log(&#96;   &#36;{sk.padEnd(14)} &#36;{ra}&#96;);
  }
}

// Phần B: sáu tình huống của bài 9.1
function chay(e) {
  const p = taoPipeline(ci, bien(e));
  if (!p) return 'không tạo run nào';
  if (p.loi) return 'không tạo được pipeline';
  const kq = { test: 'bỏ qua', build: 'bỏ qua', scan: 'bỏ qua', deploy: 'bỏ qua' };
  for (const [ten, j] of Object.entries(p.job)) {  // tệp viết sẵn theo thứ tự needs
    if (j.needs.some((n) =&gt; kq[n] !== 'ok')) continue;
    if (j.tay &amp;&amp; e.tuChoi) kq[ten] = 'chờ bấm';
    else kq[ten] = e.hong === ten ? 'ĐỎ' : 'ok';
  }
  return Object.entries(kq).map(([k, v]) =&gt; &#96;&#36;{k}=&#36;{v}&#96;).join('  ');
}

const su = {
  'PR vào main, test xanh': { mr: true },
  'PR vào main, test đỏ': { mr: true, hong: 'test' },
  'push main, có duyệt': { nhanh: 'main' },
  'push main, người duyệt từ chối': { nhanh: 'main', tuChoi: true },
  'push main, quét thấy bí mật': { nhanh: 'main', hong: 'scan' },
  'push nhánh feature/x': { nhanh: 'feature/x' },
};
const goc = {};
const dongGoc = doc('goc.txt').trim().split('&#92;n').slice(1);
for (let i = 0; i &lt; dongGoc.length; i += 2) goc[dongGoc[i].trim()] = dongGoc[i + 1].trim();

console.log('&#92;n== B. so với bản GitHub Actions');
let khop = 0;
for (const [ten, e] of Object.entries(su)) {
  const moi = chay(e);
  const dau = moi === goc[ten];
  if (dau) khop++;
  console.log(&#96;&#36;{dau ? 'KHỚP' : 'LỆCH'}  &#36;{ten}&#96;);
  if (!dau) console.log(&#96;      GitHub: &#36;{goc[ten]}&#92;n      GitLab: &#36;{moi}&#96;);
}
console.log(&#96;&#36;{khop}/&#36;{Object.keys(su).length} tình huống khớp bản gốc&#96;);</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml (workflow, rules, needs)

== A. job được tạo ra
-- tệp của bài
   merge request  test
   push main      test → build → scan → deploy(bấm tay)
-- dịch từng dòng
   merge request  KHÔNG TẠO ĐƯỢC: "scan" needs "build" nhưng job đó không có trong pipeline
   push main      test → build → scan → deploy(bấm tay)
-- chữa bằng optional
   merge request  test → scan → deploy(bấm tay)
   push main      test → build → scan → deploy(bấm tay)

== B. so với bản GitHub Actions
KHỚP  PR vào main, test xanh
KHỚP  PR vào main, test đỏ
KHỚP  push main, có duyệt
LỆCH  push main, người duyệt từ chối
      GitHub: test=ok  build=ok  scan=ok  deploy=bị từ chối
      GitLab: test=ok  build=ok  scan=ok  deploy=chờ bấm
KHỚP  push main, quét thấy bí mật
KHỚP  push nhánh feature/x
5/6 tình huống khớp bản gốc</div>
<p>Phần A cho thấy chuỗi lỗi hay gặp. Trong bản "dịch từng dòng", <code>scan</code> và <code>deploy</code> <strong>đã mất điều kiện</strong>: <code>scan</code> không còn kế thừa <code>.chi-main</code>, <code>deploy</code> không còn <code>rules</code>. Job không có điều kiện riêng thì pipeline nào được tạo nó cũng có mặt, kể cả pipeline merge request. Đó là nguyên nhân khiến hai job này nằm trong merge request. Lúc đầu bạn chưa thấy, vì <code>scan</code> cần <code>build</code> (đang vắng) nên GitLab từ chối tạo cả pipeline. Thêm <code>optional: true</code> vào <code>needs</code> của <code>scan</code> chỉ gỡ đúng cái lỗi đang chặn đó, và hai job vốn đã lọt vào nay hiện ra:</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Nguyên nhân: mất điều kiện</div><div class="lz-nsub">scan và deploy thuộc về mọi pipeline, gồm cả merge request. build thì không.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Triệu chứng: không tạo được pipeline</div><div class="lz-nsub">scan needs build, mà build vắng mặt. Lỗi này đang vô tình chặn hai job kia.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">"Chữa" bằng optional ở scan</div><div class="lz-nsub">Hết lỗi, pipeline được tạo: test, scan, deploy. Nguyên nhân vẫn còn nguyên.</div></div></div><div class="lz-node"><span class="lz-badge">✓</span><div class="lz-nbody"><div class="lz-ntitle">Chữa đúng</div><div class="lz-nsub">Trả điều kiện cho scan và deploy. Không cần optional.</div></div></div></div>
<p>Trên GitLab thật, <code>scan</code> của bản "chữa" nhiều khả năng đỏ vì chưa ai dựng ảnh mang tag đó, và <code>deploy</code> không tới lượt. Cửa deploy lúc này đứng được là nhờ một lỗi tình cờ: nếu registry đã có ảnh đúng tag, scan xanh và nút ▶ hiện ra trong merge request. (Mô phỏng chỉ cho biết job nào được tạo, không chạy scan.)</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "thêm <code>optional: true</code> là hết lỗi needs".</strong> <code>optional: true</code> nghĩa là "thiếu job kia cũng cứ chạy". Nó không thêm job nào vào pipeline; nó chỉ làm mất lỗi đang báo cho bạn rằng một job có mặt ở nơi job nó cần lại vắng. Ở đây lỗi đó là dấu hiệu <code>scan</code> và <code>deploy</code> thiếu điều kiện. Cách tránh: cho các job trong cùng một chuỗi dùng chung một điều kiện (ở đây là <code>.chi-main</code> và cùng một câu <code>if</code>). Chỉ dùng <code>optional</code> khi job vẫn đúng dù không có job kia.</p></div>
<p>Phần B: năm tình huống khớp, một lệch. Ở gói Free, job manual không có nút "từ chối": không muốn deploy thì không bấm, và pipeline đứng ở trạng thái <code>blocked</code> (bị chặn, chờ người). Production vẫn không đổi, nhưng hành vi khác bản gốc, nên phải ghi ra.</p>

<h3>Bước 4: pipeline merge request chỉ test nhánh nguồn</h3>
<p>Bản gốc test <em>commit gộp thử</em> của PR với <code>main</code>. Tài liệu GitLab ghi pipeline merge request thường chạy trên nội dung <strong>chỉ của nhánh nguồn</strong> và bỏ qua nội dung nhánh đích. Muốn test bản gộp có sẵn, GitLab có <strong>merged results pipeline</strong> (pipeline trên kết quả gộp), gói Premium và Ultimate. Không có gói đó thì tự gộp trong job. Lưu <code>b93/ci/gop-thu.sh</code> rồi <code>chmod +x ci/gop-thu.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dùng: ci/gop-thu.sh &lt;nhánh-đích&gt;. Gộp THỬ nhánh đích vào mã đang checkout, không đẩy đi đâu.
set -euo pipefail
dich="&#36;{1:?thieu nhanh dich}"
git fetch -q origin "$dich"
if ! git -c user.name=ci -c user.email=ci@example.com merge -q --no-edit FETCH_HEAD &gt;/dev/null 2&gt;&amp;1; then
  echo "GOP HONG: xung dot, hoac clone nong nen thieu to tien chung"
  exit 1
fi
echo "DA GOP THU voi $dich"</code></pre>
<p>Có một cái bẫy đi kèm: GitLab mặc định <strong>shallow clone</strong> (clone nông, chỉ lấy một phần lịch sử), project mới có độ sâu 20. Git cần tìm tổ tiên chung của hai nhánh mới gộp được. Vì vậy job <code>test</code> đặt <code>GIT_DEPTH: "0"</code> (lấy đủ lịch sử). Lưu <code>03-gop-thu.mjs</code>:</p>
<pre><code class="language-javascript">// Pipeline merge request chỉ checkout nhánh nguồn. Chạy THẬT ci/gop-thu.sh trên clone nông và clone đủ.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const day = fileURLToPath(new URL('.', import.meta.url));
const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'jgc93-'));
const kho = path.join(tam, 'kho');
const git = (...a) =&gt; execFileSync('git', ['-C', kho, '-c', 'user.name=An',
  '-c', 'user.email=an@example.com', ...a], { encoding: 'utf8' });
const luu = (tin) =&gt; { git('add', '-A'); git('commit', '-qm', tin); };
const viet = (tep, noi) =&gt; fs.writeFileSync(path.join(kho, tep), noi);
const thu = (o, nhan) =&gt; console.log(&#96;  node --test &#36;{nhan} -&gt; mã &#36;{spawnSync('node', ['--test'], { cwd: o }).status}&#96;);

try {
  execFileSync('git', ['init', '-q', '-b', 'main', kho]);
  for (const d of ['src', 'test']) fs.cpSync(&#96;&#36;{day}&#36;{d}&#96;, &#96;&#36;{kho}/&#36;{d}&#96;, { recursive: true });
  luu('goc');

  git('switch', '-qc', 'feature');   // nhánh của bạn: thêm test cho lịch dài 0 giờ
  viet('test/rong.test.mjs', &#96;import { test } from 'node:test';
import assert from 'node:assert/strict';
import { trungLich } from '../src/dat-phong.mjs';
test('lịch dài 0 giờ không trùng', () =&gt; {
  const a = { phong: 'A1', tu: 7, den: 9 };
  assert.equal(trungLich(a, { phong: 'A1', tu: 9, den: 9 }), false);
});
&#96;);
  luu('test lich rong');

  git('switch', '-q', 'main');       // đồng đội merge trước: lịch rỗng giờ là lỗi
  const goc = fs.readFileSync(&#96;&#36;{kho}/src/dat-phong.mjs&#96;, 'utf8');
  viet('src/dat-phong.mjs', goc.replace('{&#92;n', "{&#92;n  if (b.tu &gt;= b.den) throw new RangeError('lich rong');&#92;n"));
  luu('chan lich rong');

  for (const [nhan, them] of [['clone nông (depth 1)', ['--depth', '1']], ['clone đủ lịch sử', []]]) {
    const o = path.join(tam, them.length ? 'nong' : 'du');
    execFileSync('git', ['clone', '-q', '--no-single-branch', ...them, '-b', 'feature', &#96;file://&#36;{kho}&#96;, o]);
    console.log(&#96;== &#36;{nhan}&#96;);
    thu(o, 'trên đầu nhánh feature');
    const r = spawnSync(&#96;&#36;{day}ci/gop-thu.sh&#96;, ['main'], { cwd: o, encoding: 'utf8' });
    console.log(&#96;  gop-thu.sh main -&gt; mã &#36;{r.status}: &#36;{r.stdout.trim()}&#96;);
    if (r.status === 0) thu(o, 'sau khi gộp thử    ');
  }
} finally {
  fs.rmSync(tam, { recursive: true, force: true });
}</code></pre>
<p>Chạy thật bằng git trên máy soạn. Để thấy lỗi rõ, bản nông dùng độ sâu 1:</p>
<div class="out">== clone nông (depth 1)
  node --test trên đầu nhánh feature -&gt; mã 0
  gop-thu.sh main -&gt; mã 1: GOP HONG: xung dot, hoac clone nong nen thieu to tien chung
== clone đủ lịch sử
  node --test trên đầu nhánh feature -&gt; mã 0
  gop-thu.sh main -&gt; mã 0: DA GOP THU voi main
  node --test sau khi gộp thử     -&gt; mã 1</div>
<p>Đọc ba ý. Đầu nhánh xanh trong cả hai trường hợp. Clone nông thì không gộp được (git báo hai lịch sử không liên quan, script đỏ thay vì lặng lẽ bỏ qua). Clone đủ thì gộp được và test đỏ: đúng lỗi mà pipeline mặc định sẽ để lọt. Giới hạn: bản gộp tạo theo <code>main</code> lúc job chạy; <code>main</code> đi tiếp thì lượt xanh cũ không tự chạy lại.</p>

<h3>Bước 5: build và scan, đổi registry và đổi token</h3>
<p>GitLab có <strong>container registry</strong> (kho ảnh) gắn với project (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-1-registry">bài 8.1</a>), nên không cần tự tạo token như bên Jenkins:</p>
<table><thead><tr><th>release.yml</th><th>.gitlab-ci.yml</th></tr></thead><tbody>
<tr><td><code>ghcr.io/…:$GITHUB_SHA</code></td><td><code>$CI_REGISTRY_IMAGE:$CI_COMMIT_SHA</code></td></tr>
<tr><td><code>secrets.GITHUB_TOKEN</code></td><td><code>CI_REGISTRY_USER</code> / <code>CI_REGISTRY_PASSWORD</code>, cấp sẵn cho từng job</td></tr>
<tr><td><code>permissions: packages: write</code></td><td>Bài không thấy khối nào tương đương theo job (xem cảnh báo dưới)</td></tr>
<tr><td>Máy có sẵn <code>docker</code> và <code>bash</code></td><td>Ảnh <code>docker:…-cli</code> + service <code>dind</code> (Docker chạy trong Docker); cài thêm <code>bash</code></td></tr>
<tr><td><code>GITHUB_STEP_SUMMARY</code></td><td>Bỏ; tên ảnh đọc được ở log job <code>build</code></td></tr>
</tbody></table>
<p>Hai chỗ dễ vỡ. Một: ảnh <code>docker:…-cli</code> dựa trên Alpine (bản Linux rất gọn), còn <code>ci/scan.sh</code> mở đầu bằng <code>bash</code>, nên job tự cài <code>bash</code>. Hai: <code>scan.sh</code> chép <code>/app</code> ra thư mục tạm rồi <code>docker run -v</code>. Daemon (tiến trình Docker thật) nằm ở container service, không nhìn thấy <code>/tmp</code> của job. Tài liệu dind khuyên dùng thư mục làm việc của job làm điểm gắn, nên ta đặt <code>TMPDIR</code> vào dưới <code>$CI_PROJECT_DIR</code>. Quên dòng này thì máy quét có thể nhận thư mục rỗng và <em>xanh giả</em>. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-2-sang-jenkins">Bài 9.2</a> đã chạy thử rằng quét thư mục rỗng vẫn cho mã thoát 0; còn việc daemon gắn thư mục rỗng khi không thấy đường dẫn là hành vi của Docker, chưa chạy trong bài. Phép thử T5 là cái chứng minh trên GitLab của bạn.</p>
<p><strong>Thay đổi nằm ngoài tệp:</strong> VPS giờ phải kéo ảnh từ registry của GitLab. Nó cần một <strong>deploy token</strong> (mã đăng nhập riêng cho việc triển khai) chỉ có quyền đọc registry, và script nhận lệnh trên máy chủ phải đổi địa chỉ ảnh (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-3-deploy-vps">bài 8.3</a>).</p>
<div class="callout warn"><p><strong>Quyền không hẹp như bản gốc.</strong> Theo tài liệu, job token (mã tạm của job) mang cùng mức truy cập với người kích hoạt pipeline, và <code>CI_REGISTRY_USER</code> có quyền đọc <em>và ghi</em> registry. Người sửa <code>.gitlab-ci.yml</code> trong merge request có thể viết job đẩy đè một tag ảnh. Ghi khoảng trống này vào phiếu việc; cân nhắc protected container tags (tag ảnh được bảo vệ) và deploy theo digest (mã băm nội dung ảnh).</p></div>

<h3>Bước 6: bí mật và biến</h3>
<p>Tạo ở Settings → CI/CD → Variables. Đặt đúng tên mà <code>ci/deploy.sh</code> chờ, thì không cần dòng <code>printf</code> ghi khoá ra tệp như bản gốc:</p>
<table><thead><tr><th>Tên</th><th>Kiểu</th><th>Protected</th><th>Environment scope</th><th>Thay cho</th></tr></thead><tbody>
<tr><td><code>SSH_KEY_FILE</code></td><td>File</td><td>Có</td><td><code>production</code></td><td><code>DEPLOY_SSH_KEY</code></td></tr>
<tr><td><code>KNOWN_HOSTS_FILE</code></td><td>File</td><td>Có</td><td><code>production</code></td><td><code>DEPLOY_KNOWN_HOSTS</code></td></tr>
<tr><td><code>DEPLOY_HOST</code></td><td>Variable</td><td>Có</td><td><code>production</code></td><td><code>vars.DEPLOY_HOST</code></td></tr>
<tr><td><code>APP_URL</code></td><td>Variable</td><td>Có</td><td><code>production</code></td><td><code>vars.APP_URL</code></td></tr>
</tbody></table>
<p>Biến <strong>kiểu File</strong>: GitLab ghi giá trị ra một tệp tạm, và biến chứa <em>đường dẫn</em> tới tệp đó. <code>chmod 400</code> vì SSH từ chối khoá mà người khác đọc được. Nhớ để một dòng trống sau dòng cuối của khoá. <strong>Protected</strong> (chỉ cấp cho nhánh hoặc tag được bảo vệ) là lớp giữ khoá; environment scope chỉ là lớp thêm, vì người sửa tệp CI tự ghi được <code>environment: production</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-4-bien">bài 7.4</a>). Vậy phải bật bảo vệ nhánh <code>main</code> trước.</p>

<h3>Bước 7: protected environment thay cho environment reviewers</h3>
<p>Ở GitHub, một dòng <code>environment: production</code> cộng cài đặt người duyệt làm ba việc: giữ job lại, giới hạn ai cho qua, và chỉ trao bí mật sau khi duyệt. Bên GitLab, hai việc đầu ghép từ nhiều lớp, và lớp "người duyệt" tuỳ gói. Việc thứ ba thì gói Free <strong>không có lớp nào làm được</strong> (xem khung đỏ ngay dưới sơ đồ):</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Free · tệp CI</span><span class="lz-v">when: manual + allow_failure: false. Job đứng chờ, pipeline blocked.</span></div><div class="lz-layer"><span class="lz-k">Free · nhánh bảo vệ</span><span class="lz-v">Tài liệu: muốn chạy job manual phải có quyền merge vào nhánh đó. Giới hạn ai merge được main là giới hạn ai bấm được.</span></div><div class="lz-layer"><span class="lz-k">Free · biến Protected</span><span class="lz-v">Khoá chỉ tới job trên nhánh được bảo vệ.</span></div><div class="lz-layer"><span class="lz-k">Premium, Ultimate · protected environment</span><span class="lz-v">Danh sách Allowed to deploy: chỉ người trong đó (và quản trị) chạy được job.</span></div><div class="lz-layer"><span class="lz-k">Premium, Ultimate · deployment approvals</span><span class="lz-v">Cần đủ số lượt duyệt; có thể từ chối.</span></div></div>
<div class="callout danger"><p><strong>KHÔNG tương đương ở Free: khoá không đợi người duyệt.</strong> Biến Protected scope <code>production</code> được cấp cho <em>mọi</em> job trên <code>main</code> có khai <code>environment: production</code>, kể cả job tự chạy, không có <code>when: manual</code>. Ví dụ: ai đó merge thêm một job tên <code>bao-cao</code>, khai <code>environment: production</code> và đọc <code>$SSH_KEY_FILE</code>. Job đó chạy ngay sau khi merge và dùng được khoá, trong khi nút ▶ của <code>deploy</code> chưa ai bấm. <code>when: manual</code> chỉ giữ đúng job mang nó, không giữ khoá. Cách chặn ở Free: review mọi thay đổi <code>.gitlab-ci.yml</code> (cả tệp được <code>include</code> và script trong <code>ci/</code>) trước khi merge, và thu hẹp người được merge vào <code>main</code>. Review là quy trình của đội, không phải máy chặn. Ghi khoảng trống này vào phiếu việc.</p></div>
<p>Cấu hình bản Premium: Settings → CI/CD → Protected environments, chọn <code>production</code>, điền Allowed to deploy và luật duyệt. Ba hành vi theo tài liệu mà người quen GitHub hay đoán sai:</p>
<ul>
<li>Mặc định <strong>người kích hoạt pipeline không được tự duyệt</strong> (bật lại được bằng ô "Allow pipeline triggerer to approve deployment"). Bản gốc thì ngược chiều: cấm tự duyệt là ô phải tự bật.</li>
<li><strong>Duyệt xong job không tự chạy.</strong> Phải bấm chạy job.</li>
<li>Quản trị viên GitLab duyệt hoặc từ chối được mọi deployment.</li>
</ul>
<p>Mô phỏng nhỏ để thấy thứ tự. Lưu <code>cong.json</code> và <code>04-cong-duyet.mjs</code>:</p>
<pre><code class="language-json">{
  "nguoi": ["an", "binh", "dung"],
  "duocMergeVaoMain": ["binh", "dung"],
  "nguoiKichHoat": "binh",
  "moiTruong": {
    "duocDeploy": ["binh", "dung"],
    "nguoiDuyet": ["binh", "dung"],
    "canDuyet": 1,
    "choTuDuyet": false
  }
}</code></pre>
<pre><code class="language-javascript">// MÔ PHỎNG cửa deploy: gói Free (nhánh bảo vệ + job bấm tay) và Premium (thêm protected environment).
import fs from 'node:fs';

const c = JSON.parse(fs.readFileSync(new URL('cong.json', import.meta.url), 'utf8'));
const m = c.moiTruong;
console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/jobs/job_control và /ci/environments/deployment_approvals');
console.log(&#96;&#36;{c.nguoiKichHoat} vừa merge vào main; job deploy đang đứng chờ&#96;);

console.log('&#92;n== Free: ai bấm ▶ được');
for (const n of c.nguoi) console.log(&#96;  &#36;{n.padEnd(5)} &#36;{c.duocMergeVaoMain.includes(n) ? 'được' : 'không'}&#96;);

console.log(&#96;&#92;n== Premium: protected environment, cần &#36;{m.canDuyet} người duyệt&#96;);
const daDuyet = new Set();
const bam = (n) =&gt; {
  const du = daDuyet.size &gt;= m.canDuyet;
  const quyen = m.duocDeploy.includes(n);
  console.log(&#96;  &#36;{n} bấm ▶: &#36;{!du ? 'bị chặn, chưa đủ duyệt' : quyen ? 'job chạy' : 'không có quyền deploy'}&#96;);
};
const duyet = (n) =&gt; {
  let lyDo = '';
  if (!m.nguoiDuyet.includes(n)) lyDo = 'không có trong danh sách người duyệt';
  else if (n === c.nguoiKichHoat &amp;&amp; !m.choTuDuyet) lyDo = 'là người kích hoạt pipeline';
  if (!lyDo) daDuyet.add(n);
  console.log(&#96;  &#36;{n} duyệt: &#36;{lyDo ? &#96;từ chối ghi nhận, &#36;{lyDo}&#96; : &#96;ghi nhận (&#36;{daDuyet.size}/&#36;{m.canDuyet})&#96;}&#96;);
};
bam('binh');
duyet('an');
duyet('binh');
duyet('dung');
console.log('  trạng thái job sau khi đủ duyệt: vẫn đứng chờ bấm ▶');
bam('binh');</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/jobs/job_control và /ci/environments/deployment_approvals
binh vừa merge vào main; job deploy đang đứng chờ

== Free: ai bấm ▶ được
  an    không
  binh  được
  dung  được

== Premium: protected environment, cần 1 người duyệt
  binh bấm ▶: bị chặn, chưa đủ duyệt
  an duyệt: từ chối ghi nhận, không có trong danh sách người duyệt
  binh duyệt: từ chối ghi nhận, là người kích hoạt pipeline
  dung duyệt: ghi nhận (1/1)
  trạng thái job sau khi đủ duyệt: vẫn đứng chờ bấm ▶
  binh bấm ▶: job chạy</div>
<p>Đọc khối Free: <code>binh</code> vừa merge vẫn tự bấm deploy được. Nếu bản gốc bật cấm tự duyệt, gói Free <strong>không tương đương</strong>. Đừng viết "đã có duyệt" vào phiếu. Viết cả hai dòng để khách quyết: "có bước bấm tay, không bắt người thứ hai" và "khoá không đợi bấm: job khác trên <code>main</code> khai <code>environment: production</code> dùng được ngay; đang chặn bằng review tệp CI và giới hạn người merge".</p>
<p><strong>Khoá chống chồng:</strong> <code>resource_group: production</code> thay <code>concurrency: production</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-2-environments">bài 8.2</a>). Nó chỉ bảo đảm không chạy cùng lúc. Chế độ mặc định <code>unordered</code> không hứa thứ tự, và job deploy của pipeline cũ vẫn có thể được chạy sau bản mới. Chặn chuyện đó là việc của ô "Prevent outdated deployment jobs" ở Settings → CI/CD → General pipelines. Đây là hai cơ chế khác nhau, nên T7 thử riêng từng cái, mỗi cái với hai lần merge mới:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">T7a · chống chồng</span><span class="lz-t">bấm cũ trước, mới ngay sau</span><span class="lz-d">Bấm khi job cũ còn đang chạy. Job mới phải đứng chờ resource_group (trạng thái waiting for resource), rồi mới chạy.</span></div><div class="lz-step"><span class="lz-k">T7b · chống bản cũ đè bản mới</span><span class="lz-t">chỉ deploy bản mới, đợi xong, rồi thử job cũ</span><span class="lz-d">Job cũ chưa chạy lần nào phải bị chặn: nút ▶ bị khoá kèm thông báo, hoặc job fail với nhãn outdated deployment job.</span></div></div>
<p>Để kịp thấy T7a, trên repo tập thêm tạm <code>sleep 60</code> trước <code>ci/deploy.sh</code>. Nếu bấm job mới sau khi job cũ đã xong thì bạn chưa thử được gì về chạy chồng. Tài liệu ghi "cũ hay mới" tính theo giờ job bắt đầu, không theo giờ commit, và không mô tả đúng từng bước của T7b: thấy khác thì ghi khác.</p>
<p><strong>Còn quay lui?</strong> Cùng trang cài đặt có ô "Allow job retries for rollback deployments". Theo tài liệu, mặc định được phép chạy lại job deploy cũ để quay lui (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-2-environments">bài 8.2</a>), dù đã bật chặn job lỗi thời. Bỏ tick thì đường quay lui đó bị khoá, và bạn phải lùi bằng cách khác, ví dụ revert commit rồi chạy pipeline mới. Quyết định điều này trước khi có sự cố. Phần tự quay lui bên trong <code>ci/deploy.sh</code> (T6) không phụ thuộc ô này.</p>

<h3>So kết quả hai bên: chín phép thử trên GitLab</h3>
<p>Mô phỏng chỉ kiểm logic của tệp. Nghiệm thu thật là T1–T9 của bài 9.1 chạy trên GitLab:</p>
<table><thead><tr><th>Mã</th><th>Làm gì trên GitLab</th><th>Bằng chứng</th></tr></thead><tbody>
<tr><td>T1, T2</td><td>Bật Settings → Merge requests → Merge checks → "Pipelines must succeed". Mở merge request xanh, rồi một cái có test sai.</td><td>Link pipeline; nút merge bị khoá</td></tr>
<tr><td>T3, T4</td><td>Merge; pipeline dừng ở <code>deploy</code>. Free: không bấm. Premium: bấm Reject.</td><td>Tag trong registry; phiên bản trên VPS không đổi</td></tr>
<tr><td>T5</td><td>Trên <code>main</code> của repo tập: thêm tạm dòng sinh token giả vào <code>src/</code> trước <code>docker build</code>.</td><td><code>scan</code> đỏ, <code>deploy</code> không chạy</td></tr>
<tr><td>T6</td><td>VPS tập trả 404 riêng cho SHA thử (cách làm ở bài 9.1).</td><td>Log quay lui, job đỏ</td></tr>
<tr><td>T7</td><td>Bật "Prevent outdated deployment jobs". (a) Hai job deploy: bấm cũ trước, mới ngay sau. (b) Hai job khác: deploy bản mới xong rồi thử job cũ (cách làm ở bước 7).</td><td>(a) job sau chờ resource_group, giờ chạy không chồng. (b) job cũ bị chặn; phiên bản trên VPS vẫn là bản mới</td></tr>
<tr><td>T8</td><td>Kiểm ô cho merge request dùng đồ Protected (nói dưới bảng). Trên nhánh thường, thêm job dưới đây rồi mở merge request. Không merge.</td><td>Log in KHONG CO KHOA; trạng thái của ô</td></tr>
<tr><td>T9</td><td>Tải log mọi job, tìm khoá và token.</td><td>Không thấy gì</td></tr>
</tbody></table>
<pre><code class="language-yaml">thu-t8:
  stage: test
  image: node:22-bookworm
  environment:
    name: production
    action: verify
  script:
    - if [ -n "$SSH_KEY_FILE" ]; then echo "LAY DUOC KHOA"; exit 1; fi
    - echo "KHONG CO KHOA"</code></pre>
<p>Ba dòng <code>environment</code> rất quan trọng. Biến của ta có scope <code>production</code>: job thử không khai environment thì đằng nào cũng không thấy biến, và T8 "đạt" mà chưa thử gì. Kẻ xấu sẽ khai environment, nên phép thử cũng phải khai (<code>action: verify</code> là chỉ kiểm, không ghi nhận một lượt deploy).</p>
<p>Vì sao T8 đạt được chỉ bằng một tệp, trong khi Jenkins phải tách hai job? Tài liệu ghi pipeline merge request chỉ dùng được biến và runner được bảo vệ khi đủ <em>cả bốn</em> điều kiện:</p>
<ol>
<li>Project bật ô "Allow merge request pipelines to access protected variables and runners".</li>
<li>Nhánh nguồn <em>và</em> nhánh đích đều được bảo vệ.</li>
<li>Người chạy pipeline có quyền push hoặc merge vào nhánh đích.</li>
<li>Hai nhánh cùng một project (merge request từ fork thì không).</li>
</ol>
<p>Khi làm T8, mở Settings → CI/CD → Variables và nhìn ô đó. Không có nhu cầu thì <strong>tắt</strong>, rồi ghi trạng thái vào bằng chứng. T8 chạy trên nhánh thường nên vẫn "đạt" dù ô đang bật: phép thử không thay được việc mở ra xem (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-4-bien">bài 7.4</a>, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-4-bao-mat-gitlab">bài 8.4</a>). Nếu buộc phải bật, đừng bảo vệ các nhánh tính năng theo mẫu rộng.</p>
<p>Ghi kết quả vào <code>b93/ket-qua-gitlab.json</code>, <strong>cùng cấu trúc <code>b91/ket-qua.json</code></strong>: một đối tượng, khoá là mã phép thử, mỗi mục có <code>thay</code> (bạn thấy gì) và <code>bangChung</code> (bằng chứng). Giá trị của <code>thay</code> dùng bộ từ ở trường <code>mong</code> của <code>b91/tieu-chi.json</code>. Đừng chép cấu trúc của <code>tieu-chi.json</code>: đó là mảng <code>ma</code>/<code>ten</code>/<code>mong</code>, tức đề bài, không phải bài làm. Ví dụ:</p>
<pre><code class="language-json">{
  "T1": { "thay": "chi-test", "bangChung": "link pipeline" }
}</code></pre>
<p>Rồi chấm: <code>cd ../b91 &amp;&amp; node 06-nghiem-thu.mjs ../b93/ket-qua-gitlab.json</code>. Thấy khác thì ghi khác.</p>

<h3>Chạy trên GitLab của bạn</h3>
<p>Dùng project <code>labflow</code> đã đẩy ở lab (remote <code>origin</code>). Tệp <code>.gitlab-ci.yml</code> của các bài trước sẽ được thay:</p>
<pre><code class="language-bash">cd ~/jgc-lab/labflow
git switch main
git switch -c ci/gitlab-port
mkdir -p ci
cp ../b93/.gitlab-ci.yml .
cp ../b93/ci/*.sh ci/
git add .gitlab-ci.yml ci src test Dockerfile .dockerignore package.json
git update-index --chmod=+x ci/*.sh
git commit -m "ci: port release.yml sang GitLab CI"
git push -u origin ci/gitlab-port</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có GitLab Runner, không dùng Docker và không đẩy lên GitLab) — trên máy bạn, cần thấy:</strong> push nhánh mới <em>không</em> sinh pipeline nào. Mở merge request vào <code>main</code> thì có pipeline chỉ gồm <code>test: [22]</code> và <code>test: [24]</code>, log có dòng <code>DA GOP THU voi main</code>. Sau khi merge, pipeline chạy <code>test</code>, <code>build</code>, <code>scan</code> rồi dừng ở <code>deploy</code> chờ bấm. Chưa có VPS và biến thì bấm xong job đỏ: đúng. Job <code>build</code>, <code>scan</code> dùng runner của GitLab.com (tag <code>saas-linux-small-amd64</code>), có thể tính vào số phút của gói. <strong>Đạt khi:</strong> bạn ghi được link pipeline cho T1 và T3.</p></div>

<h3>Góc kẻ xấu: include là mã của người khác</h3>
<p>Bảng chính thức đặt <code>uses</code> cạnh <code>include</code>. Rủi ro cũng đi theo. <strong>tj-actions/changed-files</strong> (CVE-2025-30066, 03/2025) là một action phổ biến bị chèn mã làm lộ bí mật trong log CI. Một tệp <code>include</code> hay component lấy từ project lạ cũng chạy lệnh trong pipeline của bạn, trên nhánh <code>main</code>, nơi có biến Protected. Cách phòng: không thêm <code>include</code> ngoài trong merge request port; khi cần, ghim theo SHA hoặc phiên bản cụ thể, đọc nội dung trước, và coi người sửa được tệp đó là người sửa được pipeline của bạn.</p>

<h3>Nếu… thì sao?</h3>
<ul>
<li><strong>Nếu khách dùng GitLab tự host không có runner chạy được dind (cần quyền privileged)?</strong> Đổi job <code>build</code> sang cách khác ở bài 8.1, và viết lại <code>scan</code> vì <code>scan.sh</code> đang gọi <code>docker</code>. Đó là thay đổi lớn, phải báo trước.</li>
<li><strong>Nếu bật "Pipelines must succeed" mà có merge request vào nhánh khác <code>main</code>?</strong> Theo tài liệu, merge request không có pipeline nào thì không merge được. Bản gốc không đòi check ở nhánh đó. Hoặc nới điều kiện <code>workflow</code>, hoặc ghi khác biệt.</li>
<li><strong>Nếu project chỉ có gói Free mà khách bắt "hai người mới được deploy"?</strong> Gói Free không bảo đảm được. Cách bù là thu hẹp người được merge và bắt review trước merge theo quy trình đội; nói rõ đó là quy trình, không phải máy chặn.</li>
<li><strong>Nếu hai pipeline deploy cùng một SHA?</strong> <code>resource_group</code> chỉ xếp hàng, không phát hiện trùng. cuongthai.com đã gặp bài học này ở việc phát hành app desktop (19–20/08/2026): <code>concurrency</code> của GitHub Actions chỉ xếp hàng chứ không chặn việc trùng; phải có phép kiểm riêng trong script.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><code>.gitlab-ci.yml</code> được review như mã; nhiều project dùng chung template hoặc component có phiên bản (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-3-tai-su-dung">bài 7.3</a>).</li>
<li>Người có quyền Maintainer cấu hình nhánh bảo vệ, biến và protected environment; người viết pipeline thường không có quyền đó, nên phần này là phiếu việc riêng.</li>
<li>Runner chạy deploy production được tách riêng, không nhận job của merge request (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-4-bao-mat-gitlab">bài 8.4</a>). Lab dùng chung tag <code>jgc-lab</code> chỉ để học.</li>
<li>Hai nền chạy song song một thời gian, nhưng chỉ một nền giữ khoá production.</li>
<li>Intern thường được giao: sửa lỗi "needs … không có trong pipeline", thêm job quét, chạy T1–T5, ghi bảng "chưa tương đương".</li>
</ul>

<h3>Với cuongthai.com thì sao?</h3>
<p>cuongthai.com deploy bằng <code>deploy-nha.sh</code>: dựng ảnh ở máy nhà, VPS kéo về và tráo, bí mật nằm trong tệp <code>.env</code> trên VPS; GitHub Actions chỉ chạy các việc kiểm. Mã đang ở GitHub, một người vận hành: chuyển sang GitLab chỉ để có pipeline này là <strong>chưa đáng</strong>. Đáng làm khi khách hoặc đội bắt dùng GitLab, nhiều người cùng phát hành, hoặc cần ghi lại ai đã cho bản nào lên. Ý dùng được ngay cho script: có smoke test thì giữ, và mọi cửa kiểm phải từng đỏ ít nhất một lần.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/Fresher) "stages và needs khác nhau thế nào?"</strong> Trả lời mẫu: stages chạy theo chặng; needs cho job chạy ngay khi job nó cần xong. Đào sâu: "Job trong needs bị rules loại thì sao?" Pipeline không tạo được, trừ khi <code>optional: true</code>. Lỗi hay gặp: nói job sau tự bị bỏ qua như GitHub.</p>
<p><strong>2. (Intern/Fresher) "Làm duyệt tay trong GitLab thế nào?"</strong> Trả lời mẫu: <code>when: manual</code> với <code>allow_failure: false</code> trên nhánh bảo vệ; cần người duyệt bắt buộc thì protected environment, gói trả phí. Đào sâu: "Vì sao ghi <code>allow_failure: false</code>?" Để pipeline dừng ở trạng thái blocked thay vì xanh khi chưa deploy. Lỗi hay gặp: coi nút ▶ là phê duyệt của người thứ hai.</p>
<p><strong>3. (1–2 năm) "Port từ GitHub Actions, chỗ nào dễ sai nhất?"</strong> Trả lời mẫu: điều kiện không lan theo needs, merge request không tự test bản gộp, quyền job token rộng hơn, người duyệt tuỳ gói. Đào sâu: "Vì sao cần GIT_DEPTH khi tự gộp?" Clone nông thiếu tổ tiên chung. Lỗi hay gặp: chỉ kể khác biệt cú pháp.</p>
<p><strong>4. (3+ năm) "Làm sao bảo đảm merge request không chạm được production?"</strong> Trả lời mẫu: nhánh bảo vệ, biến Protected, runner production Protected, protected environment; thử bằng một merge request cố tình đọc khoá. Đào sâu: "Vì sao <code>rules</code> không phải lớp bảo mật?" Người mở merge request sửa được <code>rules</code> trong chính tệp đó. Lỗi hay gặp: "biến đã masked nên an toàn".</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Tạo <code>b93</code>, lưu <code>.gitlab-ci.yml</code>, <code>ci/gop-thu.sh</code> và bốn chương trình. Chạy <code>node 01-soat.mjs</code>.</li>
<li>Chạy <code>node 02-mo-phong.mjs</code>. Ở job <code>scan</code>, đổi <code>extends: [.docker, .chi-main]</code> thành <code>extends: [.docker]</code>, chạy lại, đọc hai phần A và B, rồi trả về.</li>
<li>Chạy <code>node 03-gop-thu.mjs</code>.</li>
<li>Trong <code>cong.json</code>, đổi <code>choTuDuyet</code> thành <code>true</code>, chạy <code>node 04-cong-duyet.mjs</code>.</li>
</ol><p><strong>Đạt khi:</strong> bước 1 in <code>còn sót tên của GitHub: không</code>; bước 2 in <code>5/6</code> lúc đầu và <code>3/6</code> sau khi sửa, kèm dòng <code>KHÔNG TẠO ĐƯỢC</code> ở "tệp của bài"; bước 3 thấy clone nông mã 1 và test đỏ sau khi gộp ở clone đủ; bước 4 thấy dòng <code>binh duyệt: ghi nhận (1/1)</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid"><div class="kv"><span class="k">workflow:rules (cổng của pipeline)</span><span class="v">Quyết định có tạo pipeline hay không.</span></div><div class="kv"><span class="k">needs (job cần trước)</span><span class="v">Job chạy ngay khi job được kể tên xong; job đó phải có mặt trong pipeline.</span></div><div class="kv"><span class="k">protected environment (môi trường được bảo vệ)</span><span class="v">Giới hạn ai deploy và đòi duyệt; gói Premium, Ultimate.</span></div><div class="kv"><span class="k">manual job (job bấm tay)</span><span class="v">Job đứng chờ người bấm chạy.</span></div><div class="kv"><span class="k">merged results pipeline (pipeline trên bản gộp)</span><span class="v">Test commit gộp tạm của nguồn và đích; gói Premium, Ultimate.</span></div><div class="kv"><span class="k">resource_group (nhóm tài nguyên)</span><span class="v">Mỗi lúc một job trong nhóm được chạy.</span></div><div class="kv"><span class="k">GIT_DEPTH (độ sâu clone)</span><span class="v">Lấy bao nhiêu lịch sử; 0 là lấy đủ.</span></div></div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Làm theo sáu bước migrate của GitLab, nhưng bảng đối chiếu của trang không bao hết needs và protected environment.</li>
<li>GitLab không bỏ qua dây chuyền như GitHub: mỗi job trong chuỗi needs phải mang cùng điều kiện.</li>
<li>Job mất <code>rules</code> thì lọt vào pipeline merge request; <code>optional: true</code> không sửa chuyện đó, nó chỉ làm mất lỗi đang chặn việc tạo pipeline.</li>
<li>Pipeline merge request thường chỉ test nhánh nguồn; tự gộp thì cần đủ lịch sử.</li>
<li>Free có bước bấm tay nhưng không bắt người thứ hai và không giữ khoá tới khi duyệt; protected environment là gói Premium, Ultimate.</li>
<li>Port xong khi T1–T9 có bằng chứng và chỗ không tương đương đã được ghi ra.</li>
</ul>

<a class="link-card" href="https://docs.gitlab.com/ci/migration/github_actions/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">GitLab — Migrate from GitHub Actions</span><span class="lc-sub">Bảng đối chiếu và sáu bước migrate mà bài đi theo.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/yaml/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD YAML syntax</span><span class="lc-sub">needs, optional, parallel:matrix, auto_cancel, resource_group.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/environments/protected_environments/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">GitLab — Protected environments</span><span class="lc-sub">Gói nào có, ai được liệt kê vào Allowed to deploy.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/environments/deployment_approvals/" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">GitLab — Deployment approvals</span><span class="lc-sub">Luật duyệt, tự duyệt, và việc phải chạy job sau khi duyệt.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/pipelines/merge_request_pipelines/" target="_blank" rel="noopener">
  <span class="lc-ico">🔀</span>
  <span class="lc-body"><span class="lc-title">GitLab — Merge request pipelines</span><span class="lc-sub">Chạy trên nội dung nào và khi nào dùng được biến được bảo vệ.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/docker/docker_in_docker/" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">GitLab — Docker-in-Docker</span><span class="lc-sub">Vì sao điểm gắn thư mục phải nằm trong thư mục làm việc của job.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">
  <span class="lc-ico">🕵️</span>
  <span class="lc-body"><span class="lc-title">GitHub Advisory — tj-actions/changed-files</span><span class="lc-sub">Mã bên ngoài trong pipeline có thể làm lộ bí mật.</span></span>
</a>
</div>
`,
    },
    {
      title: "9.4 — The side-by-side table and how to choose a platform|||9.4 — Bảng đối chiếu và cách chọn nền tảng",
      slug: "jgc-9-4-bang-doi-chieu",
      type: "LESSON",
      isFreePreview: true,
      description: "Đối chiếu GitHub Actions, Jenkins và GitLab CI về chi phí, tự host, bảo mật, hệ sinh thái, rồi chọn nền theo ràng buộc của dự án và trả lời câu phỏng vấn \"bạn chọn công cụ CI nào\".",
      content: `${SL('jgc-09-4')}
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.4 · Comparison and choice</span>
<h2>Choosing a CI platform starts with the project's constraints, and the tool is settled last</h2>
<p class="lead">You have written the same LabFlow pipeline for three platforms. This lesson gathers it into one comparison and answers three questions: what each platform costs, what to do when a client insists on Jenkins, and what to say when an interviewer asks "which CI tool would you choose".</p>

<p>This lesson stands on the previous three: <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-1-ban-goc">the original pipeline (9.1)</a>, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-2-sang-jenkins">the Jenkins port (9.2)</a>, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-3-sang-gitlab">the GitLab port (9.3)</a>. Self-hosted versus SaaS (software as a service, run for you by the vendor) was introduced in the <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-8-bat-dau-tai-day">opening lesson</a>; here we use it to decide.</p>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/github-actions/learn?lessonSlug=ga-15-4-van-hanh-pipeline">lesson 15.4 of the GitHub Actions course</a>: public repos on standard runners use no billed minutes; private repos are billed per job, rounded up to the minute. This lesson puts that next to GitLab and Jenkins.</p></div>

<h3>Picking a vehicle: ask about the road before the vehicle</h3>
<p>Nobody can answer "which vehicle is best". You need to know whether the road floods, how many people ride, who pays for fuel and whether the company already provides a car. CI platforms are the same. All three can test, build, scan and deploy, and you have written a pipeline for each. If you have run T1–T9 on all three, you have evidence; if not, it is still only a port on paper. The differences are <em>who looks after the machines</em>, <em>where code and secrets live</em>, <em>what you are billed for</em> and <em>what you must build yourself</em>.</p>
<p>Two terms used throughout: a <strong>hard constraint</strong> is a condition that eliminates an option when unmet, such as "code must not leave the client's network". A <strong>trade-off</strong> means gaining one thing by giving up another, and is only discussed once the hard constraints are passed.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">What exists?</span><span class="lz-d">Where the code lives, which CI the team runs, what the client has already named.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Hard constraints</span><span class="lz-d">Network, data, mandatory approval, budget ceiling. Unmet means eliminated.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Who runs it?</span><span class="lz-d">Named people who patch, back up and respond when the queue is stuck.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Trade-offs and cost</span><span class="lz-d">Compare the survivors using this project's own numbers.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Small trial, written down</span><span class="lz-d">Run one real pipeline, record the decision and when to revisit it.</span></div>
</div>

<h3>Comparison 1: the concepts you ported</h3>
<p>Keep this next to your screen during the first week of an internship. Every row appeared in this chapter.</p>
<table><thead><tr><th>Job to be done</th><th>GitHub Actions</th><th>Jenkins</th><th>GitLab CI</th></tr></thead><tbody>
<tr><td>Pipeline file</td><td><code>.github/workflows/*.yml</code></td><td><code>Jenkinsfile</code></td><td><code>.gitlab-ci.yml</code></td></tr>
<tr><td>When it runs</td><td><code>on:</code></td><td>Job configuration + <code>when</code></td><td><code>workflow:rules</code>, <code>rules</code></td></tr>
<tr><td>Ordering</td><td><code>needs</code></td><td>Stage order, <code>parallel</code></td><td><code>stages</code>, <code>needs</code></td></tr>
<tr><td>Several versions</td><td><code>strategy.matrix</code></td><td><code>matrix</code></td><td><code>parallel:matrix</code></td></tr>
<tr><td>Where it runs</td><td>runner, <code>runs-on</code></td><td>agent, <code>label</code></td><td>runner, <code>tags</code></td></tr>
<tr><td>Secrets</td><td>secrets</td><td>Credentials + <code>withCredentials</code></td><td>CI/CD variables</td></tr>
<tr><td>Image push token in our port</td><td><code>GITHUB_TOKEN</code> provided</td><td>You create and rotate it (replace it periodically)</td><td><code>CI_REGISTRY_PASSWORD</code> provided</td></tr>
<tr><td>Deploy approval</td><td>environment with reviewers</td><td><code>input</code> + <code>submitter</code></td><td><code>when: manual</code>; protected environment</td></tr>
<tr><td>One deploy at a time</td><td><code>concurrency</code></td><td><code>lock</code> (plugin)</td><td><code>resource_group</code></td></tr>
<tr><td>Reuse</td><td>actions, reusable workflows</td><td>shared libraries, plugins</td><td><code>include</code>, <code>extends</code>, components</td></tr>
</tbody></table>
<p>"Same row" does not mean "behaves identically". For example, when a job listed in <code>needs</code> is excluded by a condition, each platform reacts differently, as <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-3-sang-gitlab">lesson 9.3</a> showed.</p>

<h3>Try it 1: how much has to be rewritten when you switch?</h3>
<p>Prepare a folder (you need <code>b91</code>, <code>b92</code>, <code>b93</code> from the last three lessons inside <code>jgc-lab</code>, and the lab built in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a>):</p>
<pre><code class="language-bash">cd jgc-lab
mkdir b94
cd b94
npm init -y
npm install js-yaml@4</code></pre>
<p>Save as <code>01-chung-rieng.mjs</code>. The program hashes (turns a file into a short "fingerprint") four scripts in three folders, then counts the platform-specific lines. Its output text is in Vietnamese; <code>GIỐNG NHAU</code> means identical and <code>KHÁC</code> means different:</p>
<pre><code class="language-javascript">// Which part of the pipeline moves with you to another platform, and which is rewritten?
// Usage: node 01-chung-rieng.mjs &lt;folder holding b91, b92, b93&gt;
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const goc = process.argv[2] ?? '..';
const doc = (p) =&gt; readFileSync(&#96;&#36;{goc}/&#36;{p}&#96;, 'utf8');
const bam = (s) =&gt; createHash('sha256').update(s).digest('hex').slice(0, 12);
// count "working" lines: skip blank lines and comment-only lines
const dong = (s) =&gt; s.split('&#92;n').filter((d) =&gt; d.trim() &amp;&amp; !/^&#92;s*(#|&#92;/&#92;/)/.test(d)).length;

console.log('Script trong ci/ (mã băm SHA-256, 12 ký tự đầu)');
let chung = 0;
for (const ten of ['test.sh', 'smoke.sh', 'scan.sh', 'deploy.sh']) {
  const ba = ['b91', 'b92', 'b93'].map((b) =&gt; bam(doc(&#96;&#36;{b}/ci/&#36;{ten}&#96;)));
  const giong = new Set(ba).size === 1;
  if (giong) chung += dong(doc(&#96;b91/ci/&#36;{ten}&#96;));
  console.log(&#96;  &#36;{ten.padEnd(10)} &#36;{ba.join('  ')}  &#36;{giong ? 'GIỐNG NHAU' : 'KHÁC'}&#96;);
}
console.log(&#96;&#92;nDòng đi theo nguyên vẹn (4 script giống nhau): &#36;{chung}&#96;);
console.log('Dòng phải viết riêng cho từng nền:');
const rieng = {
  'GitHub Actions': ['b91/release.yml'],
  Jenkins: ['b92/Jenkinsfile', 'b92/Jenkinsfile.deploy', 'b92/ci/kiem-sha.sh'],
  'GitLab CI': ['b93/.gitlab-ci.yml', 'b93/ci/gop-thu.sh'],
};
for (const [nen, tep] of Object.entries(rieng)) {
  const n = tep.reduce((t, p) =&gt; t + dong(doc(p)), 0);
  console.log(&#96;  &#36;{nen.padEnd(15)} &#36;{String(n).padStart(3)}  (&#36;{tep.map((p) =&gt; p.slice(4)).join(', ')})&#96;);
}</code></pre>
<pre><code class="language-bash">node 01-chung-rieng.mjs ..</code></pre>
<p>Result on the authoring machine:</p>
<div class="out">Script trong ci/ (mã băm SHA-256, 12 ký tự đầu)
  test.sh    660e9732c10c  660e9732c10c  660e9732c10c  GIỐNG NHAU
  smoke.sh   dcba848d5f24  dcba848d5f24  dcba848d5f24  GIỐNG NHAU
  scan.sh    4574cb49eb3f  4574cb49eb3f  4574cb49eb3f  GIỐNG NHAU
  deploy.sh  5113a3906e6b  5113a3906e6b  5113a3906e6b  GIỐNG NHAU

Dòng đi theo nguyên vẹn (4 script giống nhau): 75
Dòng phải viết riêng cho từng nền:
  GitHub Actions   82  (release.yml)
  Jenkins         170  (Jenkinsfile, Jenkinsfile.deploy, ci/kiem-sha.sh)
  GitLab CI        86  (.gitlab-ci.yml, ci/gop-thu.sh)</div>
<p>The four scripts in <code>ci/</code> are byte-for-byte identical in all three places (75 lines carried over). What gets rewritten is each platform's "shell". Do not read the line counts as a quality score: they depend on line breaks, and a line holding a single bracket counts too. What you can read: the Jenkins version is longer because it rebuilds approval and locking itself (as a separate deploy job), as in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-2-sang-jenkins">lesson 9.2</a>.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Platform shell (rewritten)</span><span class="lz-v">Triggers, stages/jobs, machine selection, secrets, approval, locks.</span></div>
<div class="lz-layer"><span class="lz-k">Scripts in the repo (carried over)</span><span class="lz-v">test.sh, smoke.sh, scan.sh, deploy.sh: they also run on your machine.</span></div>
<div class="lz-layer"><span class="lz-k">Application (unchanged)</span><span class="lz-v">LabFlow code, Dockerfile, tests.</span></div>
</div>
<div class="callout ok"><p><strong>Rule to keep:</strong> write build and deploy logic as scripts in the repo and let the pipeline file only <em>call</em> them. Switching becomes far cheaper, and you can debug locally without push-and-pray.</p></div>

<h3>Comparison 2: self-hosting and the machines you must keep alive</h3>
<p>These rows come from official pages read on 2026-12-09. Hardware requirements and versions change, so open the links at the end before promising anything.</p>
<table><thead><tr><th>Question</th><th>GitHub Actions</th><th>Jenkins</th><th>GitLab CI</th></tr></thead><tbody>
<tr><td>SaaS offering?</td><td>Yes (GitHub.com)</td><td>GitLab's comparison page says Jenkins deployments must be self-hosted</td><td>Yes (GitLab.com)</td></tr>
<tr><td>Self-host the control plane?</td><td>Yes, with GitHub Enterprise Server (Actions must be enabled)</td><td>Yes</td><td>Yes (Self-Managed)</td></tr>
<tr><td>Self-host only the job machines?</td><td>Self-hosted runner</td><td>Agent</td><td>Your own runner</td></tr>
<tr><td>Hosts source code</td><td>Yes</td><td>No, needs a separate Git system</td><td>Yes</td></tr>
<tr><td>Machine size in the docs</td><td>Enterprise Server with Actions: at least 8 vCPU, 64 GB RAM, plus external object storage</td><td>Minimum 256 MB RAM, 1 GB disk; small team 4 GB+ RAM, 50 GB+ disk</td><td>Single node: baseline 8 vCPU, 16 GB; memory-constrained setups can run from 8 GB</td></tr>
</tbody></table>
<p>A <em>vCPU</em> is a virtual CPU core. <em>Object storage</em> is an S3-style file store. The Jenkins figures are for the controller (the coordinating machine); build machines come on top. Jenkins also needs Java: the project's Java support page listed Java 21 or 25 when read.</p>
<p>Apply this to cuongthai.com: one VPS with 6 GB RAM already runs the web app, PostgreSQL and Redis. The lowest figure GitLab's docs mention is 8 GB, so putting GitLab Self-Managed on that machine is wrong even on paper. The project has had processes killed for running out of RAM during parallel builds on the VPS, so this is not theory.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "the client requires self-hosting, so it has to be Jenkins".</strong> All three families have a self-hosted path: Jenkins, GitLab Self-Managed, GitHub Enterprise Server. And often the client only needs the <em>job machines</em> inside their network while coordination stays on SaaS. Ask the right question: "what must not leave: code, secrets, logs, or only the route to production?".</p></div>

<h3>Cost: three kinds of meter</h3>
<p>Analogy: a taxi bills per kilometre, a rental bills per month, or you buy the car and pay for fuel and repairs yourself.</p>
<table><thead><tr><th>Platform</th><th>What you pay for (read 2026-12-09)</th><th>Where no minutes are billed</th></tr></thead><tbody>
<tr><td>GitHub.com</td><td>Each plan includes an amount of compute usage: Free 12 USD, Team 18 USD per month; a 2-core Linux runner costs 0.006 USD per minute; extra use is paid</td><td>Standard runners on public repos; self-hosted runners</td></tr>
<tr><td>GitLab.com</td><td>Compute minutes: Free 400, Premium 10,000 per group per month; Premium 29 USD per user per month, billed annually; Free is limited to 5 users in a private group</td><td>Jobs on your own runners</td></tr>
<tr><td>Jenkins</td><td>Open source, no licence fee; you pay in machines, disk and operator hours</td><td>Nothing counts minutes</td></tr>
</tbody></table>
<p>On licensing: GitLab Community Edition uses the MIT licence; Enterprise Edition has its own, more restrictive one. "There is a free version" does not mean "every feature is free".</p>

<h3>Try it 2: what do LabFlow's build minutes cost?</h3>
<p>Save as <code>02-chi-phi.mjs</code>. It reads the <em>actual</em> <code>release.yml</code> of 9.1 and <code>.gitlab-ci.yml</code> of 9.3. Job durations and run counts are assumptions you must change:</p>
<pre><code class="language-javascript">// Estimate build minutes per month. Reads the REAL release.yml (9.1) and .gitlab-ci.yml (9.3).
// Usage: node 02-chi-phi.mjs &lt;folder holding b91, b93&gt;
import { readFileSync } from 'node:fs';
import yaml from 'js-yaml';

const goc = process.argv[2] ?? '..';
const nap = (p) =&gt; yaml.load(readFileSync(&#96;&#36;{goc}/&#36;{p}&#96;, 'utf8'));

// ASSUMPTIONS — edit for your project (these minutes are NOT measurements)
const PHUT = { test: 2.4, build: 4.5, scan: 1.3, deploy: 1.2 };
const LUOT = { mr: 200, main: 60 }; // runs per month: pull/merge requests, and pushes to main
// PRICES, QUOTAS — read from official pages on 2026-12-09, re-read before relying on them
const GH = { giaLinux2Core: 0.006, kemFreeUsd: 12 };
const GL = { phutFree: 400, phutPremium: 10000, giaPremiumMoiNguoi: 29 };

const soNhanh = (m) =&gt; (m ? Object.values(Array.isArray(m) ? m[0] : m)[0].length : 1);

// GitHub: a job with a "push" if (or waiting for one) does not run on a pull request
const wf = nap('b91/release.yml').jobs;
const chiMain = (ten) =&gt; /push/.test(wf[ten].if ?? '') || [wf[ten].needs ?? []].flat().some(chiMain);
function phutGitHub(laMain) {
  return Object.keys(wf)
    .filter((t) =&gt; laMain || !chiMain(t))
    .reduce((s, t) =&gt; s + Math.ceil(PHUT[t]) * soNhanh(wf[t].strategy?.matrix), 0); // rounded UP per job
}

// GitLab: merge extends, then see which runner a job uses (tags) and when (rules)
const ci = nap('b93/.gitlab-ci.yml');
const gop = (j) =&gt; Object.assign({}, ...[j.extends ?? []].flat().map((t) =&gt; gop(ci[t])), j);
const jobGl = ['test', 'build', 'scan', 'deploy'].map((ten) =&gt; {
  const j = gop(ci[ten]);
  return {
    ten,
    nhanh: soNhanh(j.parallel?.matrix),
    thue: (j.tags ?? ci.default.tags).some((t) =&gt; t.startsWith('saas-')),
    chiMain: (j.rules ?? []).some((r) =&gt; /"push"/.test(r.if ?? '')),
  };
});
const phutGitLab = (laMain, tatCaThue) =&gt; jobGl
  .filter((j) =&gt; (laMain || !j.chiMain) &amp;&amp; (tatCaThue || j.thue))
  .reduce((s, j) =&gt; s + PHUT[j.ten] * j.nhanh, 0); // cost factor of the small Linux runner = 1

const thang = (f) =&gt; Math.round(f(false) * LUOT.mr + f(true) * LUOT.main);

console.log('ƯỚC LƯỢNG (không phải hoá đơn thật) — thời lượng và số lượt là GIẢ ĐỊNH');
console.log(&#96;giả định: &#36;{LUOT.mr} lượt PR/MR và &#36;{LUOT.main} lượt main mỗi tháng&#96;);
const gh = thang(phutGitHub);
const tien = gh * GH.giaLinux2Core;
console.log(&#96;&#92;n[GitHub, repo riêng, runner GitHub cấp] &#36;{gh} phút ≈ &#36;{tien.toFixed(2)} USD&#96;);
console.log(&#96;  gói Free kèm &#36;{GH.kemFreeUsd} USD ⇒ vượt &#36;{Math.max(0, tien - GH.kemFreeUsd).toFixed(2)} USD&#96;);

console.log('&#92;n[GitLab.com] job nào tốn phút thuê?');
for (const j of jobGl) console.log(&#96;  &#36;{j.ten.padEnd(7)} x&#36;{j.nhanh}  &#36;{j.thue ? 'runner GitLab cấp (tính phút)' : 'runner của bạn (không tính)'}&#96;);
for (const [nhan, tatCa] of [['đúng tệp bài 9.3', false], ['dồn HẾT job lên runner GitLab', true]]) {
  const p = thang((m) =&gt; phutGitLab(m, tatCa));
  console.log(&#96;  &#36;{nhan}: &#36;{p} phút — Free &#36;{GL.phutFree}: &#36;{p &lt;= GL.phutFree ? 'ĐỦ' : 'THIẾU ' + (p - GL.phutFree)}&#96;);
}
console.log(&#96;  Premium kèm &#36;{GL.phutPremium} phút, nhưng 5 người = &#36;{5 * GL.giaPremiumMoiNguoi} USD/tháng&#96;);

// Self-hosted: no per-minute bill, you pay in machines and people hours (all ASSUMPTIONS)
console.log('&#92;n[Tự host] máy 20 USD/tháng, giờ công 10 USD');
for (const gio of [2, 8, 20]) console.log(&#96;  &#36;{String(gio).padStart(2)} giờ chăm nom/tháng ⇒ &#36;{20 + gio * 10} USD&#96;);</code></pre>
<pre><code class="language-bash">node 02-chi-phi.mjs ..</code></pre>
<p>Result on the authoring machine (an estimate for one set of assumptions; <code>phút</code> = minutes, <code>ĐỦ</code> = enough, <code>THIẾU</code> = short by):</p>
<div class="out">ƯỚC LƯỢNG (không phải hoá đơn thật) — thời lượng và số lượt là GIẢ ĐỊNH
giả định: 200 lượt PR/MR và 60 lượt main mỗi tháng

[GitHub, repo riêng, runner GitHub cấp] 2100 phút ≈ 12.60 USD
  gói Free kèm 12 USD ⇒ vượt 0.60 USD

[GitLab.com] job nào tốn phút thuê?
  test    x2  runner của bạn (không tính)
  build   x1  runner GitLab cấp (tính phút)
  scan    x1  runner GitLab cấp (tính phút)
  deploy  x1  runner của bạn (không tính)
  đúng tệp bài 9.3: 348 phút — Free 400: ĐỦ
  dồn HẾT job lên runner GitLab: 1668 phút — Free 400: THIẾU 1268
  Premium kèm 10000 phút, nhưng 5 người = 145 USD/tháng

[Tự host] máy 20 USD/tháng, giờ công 10 USD
   2 giờ chăm nom/tháng ⇒ 40 USD
   8 giờ chăm nom/tháng ⇒ 100 USD
  20 giờ chăm nom/tháng ⇒ 220 USD</div>
<p>Three things worth more than the numbers:</p>
<ul>
<li><strong>Where the runner sits changes the result more than the platform does.</strong> The 9.3 file sends <code>test</code> and <code>deploy</code> to your runner (tag <code>jgc-lab</code>); only <code>build</code> and <code>scan</code> use GitLab's machines. Same pipeline, everything on hosted machines, and the Free quota is exceeded.</li>
<li><strong>"No minutes billed" is not "free".</strong> Your machine still costs power, disk and patching. The last block shows people hours easily outgrow machine money.</li>
<li><strong>The formula is simplified:</strong> it ignores artifact and cache storage fees, takes the small GitLab runner's factor as 1 and counts no reruns.</li>
</ul>
<p>To replace assumptions with real numbers, measure a few of your own runs:</p>
<pre><code class="language-bash"># GitHub: start / end time of each job in one run (needs a logged-in GitHub CLI)
gh run list --workflow release.yml --limit 10
gh run view &lt;id-luot&gt; --json jobs --jq '.jobs[] | [.name, .startedAt, .completedAt] | @tsv'

# GitLab: duration (seconds) of recent jobs; the token only needs API read access
curl -s --header "PRIVATE-TOKEN: $GITLAB_TOKEN" "https://gitlab.com/api/v4/projects/&lt;id-project&gt;/jobs?per_page=20" | jq -r '.[] | [.name, .status, .duration] | @tsv'

# Jenkins: duration (milliseconds) of one job's builds
curl -sg -u "$JENKINS_USER:$JENKINS_TOKEN" "http://localhost:8080/job/&lt;ten-job&gt;/job/main/api/json?tree=builds[number,duration,result]" | jq</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Jenkins and uses no GitHub or GitLab account) — on your machine you should see:</strong> the GitHub command prints one line per job with its name and two timestamps; the GitLab command prints job name, status and seconds; the Jenkins command returns JSON with a <code>builds</code> array. Keep tokens in environment variables, never typed into a file in the repo. <strong>Done when:</strong> you have replaced the four numbers in <code>PHUT</code> with your own measurements.</p></div>

<h3>Security: approval gates, keys and patching</h3>
<p>No platform is "secure out of the box". Ask four questions and see which mechanism answers each.</p>
<table><thead><tr><th>Question</th><th>GitHub Actions</th><th>Jenkins</th><th>GitLab CI</th></tr></thead><tbody>
<tr><td>Can an approver be mandatory?</td><td>Private repos on Free, Pro and Team have no required reviewers (public repos only)</td><td><code>input</code> with <code>submitter</code>, needs correct authorisation</td><td>Protected environments and deployment approvals: Premium, Ultimate</td></tr>
<tr><td>Who patches the CI platform?</td><td>GitHub (SaaS); you patch your runners</td><td>You: controller, agents, every plugin</td><td>GitLab (SaaS); you on Self-Managed</td></tr>
<tr><td>Other people's code enters through</td><td>actions</td><td>plugins, shared libraries</td><td><code>include</code>, components</td></tr>
<tr><td>Keeping a stray branch from the keys</td><td>Environment secrets + <em>Deployment branches and tags</em> (only <code>main</code>); private repos need Pro/Team or higher, Free covers public repos only</td><td>Folder and a separate deploy job</td><td>Protected variables and branches</td></tr>
</tbody></table>
<p><strong>Why does the GitHub cell need both?</strong> Environment secrets only require a job to declare <code>environment:</code> before it receives them. Anyone who can edit the workflow file on another branch can write that line too. Example: a branch named <code>thu-nghiem</code> adds a job with <code>environment: production</code>; if the environment has no branch rule and no reviewer, the job still gets the keys. With <em>Deployment branches and tags</em> limited to <code>main</code>, that job is blocked.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "our private capstone repo has a production environment, so deploys are approved".</strong> Per GitHub's docs, on Free, Pro and Team plans required reviewers are only available for public repositories. GitLab Free has no protected environments either. Before promising a lecturer or client that "two people are needed to deploy", open the plan page and <em>make the gate actually block once</em>.</p></div>
<p><strong>The attacker's view.</strong> In 2021 Codecov disclosed that its Bash Uploader script had been modified to send CI environment variables elsewhere, and customers had to rotate every secret. A script downloaded from the Internet and executed will run on any CI platform. Switching does not save you. The defence is the same on all three: pin versions or hashes of what you download, give secrets only to the job that needs them, limit outbound network access. For Jenkins, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-3-plugin">lesson 5.3</a> covered reading security advisories; <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-3-tai-su-dung">lesson 7.3</a> covered pinning <code>include</code>. Scanners will be studied properly in the <a href="/courses/devsecops">DevSecOps course</a>.</p>

<h3>Ecosystem: every add-on part is one more thing to watch</h3>
<p>The <strong>ecosystem</strong> is what others have built for you to plug in. The Jenkins home page states 2300+ community-contributed plugins, and the LTS line (long-term support, the steadier release) picks a new baseline every 12 weeks. GitHub has the Actions Marketplace. GitLab has templates, <code>include</code> and CI/CD components, plus features built into the same product (code hosting, registry, environments).</p>
<p>Think of car modification parts: more parts allow unusual jobs, but each is a place that can break. The useful question is not "who has more plugins" but "what does <em>this project</em> need, who maintains it, and who tests the new version".</p>

<h3>Try it 3: filter by hard constraints</h3>
<p>Save as <code>03-loc.mjs</code>. Plan and feature data sit in the file so you can edit them when vendors change. <code>'?'</code> means "I have not checked", which is very different from "yes":</p>
<pre><code class="language-javascript">// Filter platforms by HARD CONSTRAINTS first; no opinions about good or bad yet.
// true = official pages say yes; false = no; '?' = not verified, go and ask
const NEN = [
  // name,                         inNetwork, forcedApproval, noServer, codeHost, maxUsers
  ['GitHub.com Free/Pro/Team',     false, false, true,  true,  Infinity],
  ['GitHub Enterprise Cloud',      false, true,  true,  true,  Infinity],
  ['GitHub Enterprise Server',     true,  '?',   false, true,  Infinity],
  ['GitLab.com Free (nhóm riêng)', false, false, true,  true,  5],
  ['GitLab.com Premium',           false, true,  true,  true,  Infinity],
  ['GitLab Self-Managed Free',     true,  false, false, true,  Infinity],
  ['GitLab Self-Managed Premium',  true,  true,  false, true,  Infinity],
  ['Jenkins (tự host)',            true,  true,  false, false, Infinity],
].map(([ten, trongMang, duyetRieng, khongNuoi, khoMa, toiDaNguoi]) =&gt;
  ({ ten, trongMang, duyetRieng, khongNuoi, khoMa, toiDaNguoi }));

const NHAN = {
  trongMang: 'điều phối nằm trong mạng mình',
  duyetRieng: 'máy BẮT người duyệt ở repo riêng',
  khongNuoi: 'không ai nuôi máy chủ CI',
};

const TINH_HUONG = [
  { ten: 'Khách ngân hàng: mã không ra ngoài, deploy phải có người duyệt', can: ['trongMang', 'duyetRieng'], nguoi: 40 },
  { ten: 'Nhóm đồ án 6 người, repo riêng, muốn nút duyệt bắt buộc', can: ['khongNuoi', 'duyetRieng'], nguoi: 6 },
  { ten: 'Một người vận hành, không muốn thêm máy chủ phải chăm', can: ['khongNuoi'], nguoi: 1 },
];

console.log('CÔNG CỤ LỌC TỰ VIẾT cho bài này — dữ liệu theo tài liệu đọc 09/12/2026');
for (const th of TINH_HUONG) {
  console.log(&#96;&#92;n== &#36;{th.ten}&#96;);
  console.log(&#96;   ràng buộc: &#36;{th.can.map((c) =&gt; NHAN[c]).join('; ')}; &#36;{th.nguoi} người&#96;);
  for (const n of NEN) {
    const rot = th.can.filter((c) =&gt; n[c] === false).map((c) =&gt; NHAN[c]);
    if (th.nguoi &gt; n.toiDaNguoi) rot.push(&#96;quá &#36;{n.toiDaNguoi} người&#96;);
    if (rot.length) continue;
    const hoi = th.can.filter((c) =&gt; n[c] === '?').map((c) =&gt; NHAN[c]);
    const them = n.khoMa ? '' : ' (cần thêm nơi chứa mã)';
    console.log(&#96;   &#36;{hoi.length ? 'HỎI LẠI' : 'còn lại'}  &#36;{n.ten}&#36;{them}&#36;{hoi.length ? ' — chưa kiểm: ' + hoi.join(', ') : ''}&#96;);
  }
}</code></pre>
<pre><code class="language-bash">node 03-loc.mjs</code></pre>
<div class="out">CÔNG CỤ LỌC TỰ VIẾT cho bài này — dữ liệu theo tài liệu đọc 09/12/2026

== Khách ngân hàng: mã không ra ngoài, deploy phải có người duyệt
   ràng buộc: điều phối nằm trong mạng mình; máy BẮT người duyệt ở repo riêng; 40 người
   HỎI LẠI  GitHub Enterprise Server — chưa kiểm: máy BẮT người duyệt ở repo riêng
   còn lại  GitLab Self-Managed Premium
   còn lại  Jenkins (tự host) (cần thêm nơi chứa mã)

== Nhóm đồ án 6 người, repo riêng, muốn nút duyệt bắt buộc
   ràng buộc: không ai nuôi máy chủ CI; máy BẮT người duyệt ở repo riêng; 6 người
   còn lại  GitHub Enterprise Cloud
   còn lại  GitLab.com Premium

== Một người vận hành, không muốn thêm máy chủ phải chăm
   ràng buộc: không ai nuôi máy chủ CI; 1 người
   còn lại  GitHub.com Free/Pro/Team
   còn lại  GitHub Enterprise Cloud
   còn lại  GitLab.com Free (nhóm riêng)
   còn lại  GitLab.com Premium</div>
<p>Reading the result (<code>còn lại</code> = still in, <code>HỎI LẠI</code> = ask first):</p>
<ul>
<li><strong>Bank client:</strong> Jenkins and GitLab Self-Managed Premium remain; GitHub Enterprise Server needs a follow-up question. The tool does not choose for you, it narrows the question.</li>
<li><strong>Student team:</strong> only paid plans remain. The honest way out is to relax the requirement (a public repo, or replace "machine-enforced approval" with a team rule: one person reviews, another presses the button) and <em>say clearly</em> that it is a convention, not an enforced gate.</li>
<li><strong>Single operator:</strong> four options pass. Only now comes "where is the code": if it is on GitHub, stay with GitHub Actions.</li>
</ul>
<p>The "forced approval" cell for Enterprise Cloud is inferred from the limit stated on GitHub's page (only Free, Pro and Team are restricted to public repos); confirm before buying. The Jenkins row says "has approval" on the condition that you configure authorisation correctly; a Jenkins administrator can still get past it. Do not read a <code>true</code> cell as a guarantee.</p>

<h3>Try it 4: why a scoring table cannot decide for you</h3>
<p>Many teams score options and add up. Save as <code>04-trong-so.mjs</code>:</p>
<pre><code class="language-javascript">// Why a scoring table cannot decide for you: change the weights and the winner changes.
const DIEM = { // scores 1–5 MADE UP for illustration, not measurements
  Jenkins:          { tuyBien: 5, itPhaiNuoi: 1, ganKhoMa: 2 },
  'GitLab CI':      { tuyBien: 3, itPhaiNuoi: 4, ganKhoMa: 5 },
  'GitHub Actions': { tuyBien: 3, itPhaiNuoi: 5, ganKhoMa: 4 },
};
const BO = {
  'người A (cần tuỳ biến)': { tuyBien: 6, itPhaiNuoi: 1, ganKhoMa: 1 },
  'người B (mã ở GitLab)':  { tuyBien: 1, itPhaiNuoi: 2, ganKhoMa: 5 },
  'người C (đội rất nhỏ)':  { tuyBien: 1, itPhaiNuoi: 6, ganKhoMa: 1 },
};
console.log('MINH HOẠ — điểm và trọng số đều tự đặt');
for (const [ai, w] of Object.entries(BO)) {
  const xep = Object.entries(DIEM)
    .map(([ten, d]) =&gt; [ten, Object.keys(w).reduce((s, k) =&gt; s + w[k] * d[k], 0)])
    .sort((a, b) =&gt; b[1] - a[1]);
  // print "=" for a tie and "&gt;" only for a higher score
  const dong = xep.map(([t, s], i) =&gt; (i === 0 ? '' : s === xep[i - 1][1] ? ' = ' : ' &gt; ') + &#96;&#36;{t} &#36;{s}&#96;).join('');
  console.log(&#96;&#36;{ai.padEnd(24)} &#36;{dong}&#96;);
}</code></pre>
<pre><code class="language-bash">node 04-trong-so.mjs</code></pre>
<div class="out">MINH HOẠ — điểm và trọng số đều tự đặt
người A (cần tuỳ biến)   Jenkins 33 &gt; GitLab CI 27 = GitHub Actions 27
người B (mã ở GitLab)    GitLab CI 36 &gt; GitHub Actions 33 &gt; Jenkins 17
người C (đội rất nhỏ)    GitHub Actions 37 &gt; GitLab CI 32 &gt; Jenkins 13</div>
<p>On the line for person A (<code>người A</code>), GitLab CI and GitHub Actions both score 27, so <code>=</code> is printed: it is a tie, and which name comes first is only print order.</p>
<p>The scores stay put; changing only the <strong>weights</strong> (how much each criterion matters) changes who comes first. A scoring table helps people say out loud what they value. It is not a measurement.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — picking the tool first and tuning weights to match.</strong> To avoid it, fix the hard constraints and weights <em>before</em> scoring, write them down, and let others challenge them.</p></div>

<h3>When the client insists on Jenkins</h3>
<p>At an outsourcing company (which builds projects for clients), the tool is often fixed by the contract or the client's infrastructure. An intern does not choose it. Your job is to do well with what is there.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Understand why</div><div class="lz-nsub">Ask gently: closed network, an audited process, an existing operations team, or just habit? The reason decides what you may propose.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Read what exists</div><div class="lz-nsub">Which jobs are freestyle, where the Jenkinsfiles are, which shared libraries and plugins, which agent labels.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Follow the team standard</div><div class="lz-nsub">Use the shared library, do not install plugins yourself, do not approve scripts blindly.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Keep a way out</div><div class="lz-nsub">New logic goes into scripts in the repo; the Jenkinsfile only calls them.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Propose with evidence</div><div class="lz-nsub">Bring numbers: waiting time, failures caused by plugins, patching hours. Propose a trial on one repo, not a move of everything.</div></div></div>
</div>
<p>When is migration worth raising? When nobody understands the configuration any more, a core plugin is no longer maintained, or looking after Jenkins crowds out product work. GitLab publishes an official Jenkins migration guide that advises creating a migration plan first. "I find YAML nicer than Groovy" is not a reason.</p>

<h3>What if…?</h3>
<ul>
<li><strong>The client hosts code in GitLab but builds with Jenkins?</strong> That is normal: GitLab sends a webhook (an HTTP call announcing an event) to Jenkins. Ask whether the build status is reported back to the merge request.</li>
<li><strong>The parent company already uses Azure DevOps?</strong> That is a fourth platform, to be studied in the <a href="/courses/azure-devops">Azure DevOps course</a>. The five steps above still work. More platforms appear in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-5-nen-ci-khac">lesson 9.5</a>.</li>
<li><strong>The vendor changes prices or plans?</strong> An old decision needs a "revisit when" line. Scripts in the repo make leaving less painful.</li>
<li><strong>Two platforms run side by side during a migration?</strong> Only <em>one</em> may deploy production. Two automatic deploy paths to one target is how cuongthai.com once broke: on 2026-07-03 two deploy processes raced and the feed returned error 500.</li>
</ul>

<h3>How companies do it</h3>
<p>The tool decision is often written as one short page called an <strong>ADR</strong> (Architecture Decision Record): context, constraints, rejected options and why, the decision, and when to revisit. A newcomer reads it and understands why the project still uses Jenkins. A template to copy:</p>
<pre><code class="language-text">ADR-007: CI platform for the LabFlow project
Context      : (where the code is, what exists, who operates it)
Constraints  : (unmet means rejected; cite the source: contract, regulation, budget)
Rejected     : (option - because of which constraint)
Decision     : (platform, where runners sit, who approves deploys)
Price        : (work we take on, risks we accept)
Revisit when : (price changes, team doubles, client requirement changes...)</code></pre>
<p>Beyond that: pipeline files are reviewed like code; shared templates or libraries are versioned; production has its own runner; production deploys are approved. Interns are often asked to "fix a red pipeline", "add a scan stage" or "port a freestyle job to a Jenkinsfile". In week one the useful question is "who reviews pipeline changes and where are the logs", not "why don't we use another tool".</p>

<h3>What about cuongthai.com — and when you do NOT need this</h3>
<p>cuongthai.com: one person, code on GitHub, images built on a home machine, the VPS only pulls and swaps them via <code>deploy-nha.sh</code>, secrets in <code>.env</code> on the VPS, GitHub Actions runs lint, typecheck and a weekly VPS disk cleanup job. Filtered by this lesson: no need for machine-enforced approval, no wish for another server to look after. Conclusion: <strong>keep it as is</strong>. Adding Jenkins or GitLab here adds a system to patch for someone who already has enough to do.</p>
<p>Revisit conditions, written in advance: a second person gets release rights, you need a record of who released what, or manual building becomes the bottleneck.</p>

<h3>The interviewer will ask</h3>
<p><strong>1. (Intern/Fresher) "Which CI tool would you choose?"</strong> Sample answer, about a minute:</p>
<blockquote><p>"I choose by constraints. I would ask where the code is, whether code or secrets may leave the network, who operates it, whether an approver is mandatory and what the budget is. For a personal project on GitHub I use GitHub Actions. As an exercise I also ported a test, build, scan and approved-deploy pipeline to Jenkins and GitLab CI, so I can follow whichever the project uses. What I have not done is operate Jenkins for a whole team."</p></blockquote>
<p><em>Only claim the port if you really did it, and say exactly how far it actually ran.</em> Follow-up: "Why not the tool you know best?" Because the whole team will maintain it for years. Common mistake: "Jenkins is outdated" or "GitHub Actions is the best".</p>
<p><strong>2. (Intern/Fresher) "What survives a move to another platform?"</strong> Sample answer: build/deploy scripts, Dockerfile, tests; triggers, ordering, secrets, approval and locks are rewritten. Follow-up: "Why not keep all logic in the pipeline file?" It cannot run locally and must be translated again on every move. Common mistake: "just convert the YAML syntax".</p>
<p><strong>3. (1–2 years) "Is a self-hosted runner free?"</strong> Sample answer: no minutes are billed according to the pricing pages read today, but you pay in machines, disk, patching and security risk. Follow-up: "What risk?" Files left by earlier jobs; code from an unknown pull request running on a machine inside the internal network. Common mistake: treating "free" as "costs nothing".</p>
<p><strong>4. (3+ years) "The client runs Jenkins. Would you propose moving?"</strong> Sample answer: measure first (waiting time, plugin incidents, patching hours), find the constraint that keeps them there, trial one repo, set stop criteria, never let both deploy. Follow-up: "How do you prove the new one is equivalent?" A set of checks that includes deliberately broken cases, like T1–T9 from lesson 9.1. Common mistake: proposing a one-shot rewrite of everything.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>01-chung-rieng.mjs</code>. Add one comment line to <code>b92/ci/deploy.sh</code>, run again, watch the <code>deploy.sh</code> row turn into <code>KHÁC</code>, then delete the line.</li>
<li>Change <code>PHUT</code> and <code>LUOT</code> in <code>02-chi-phi.mjs</code> to match a project you know. Record: at how many <code>main</code> runs does the 9.3 layout exceed 400 minutes?</li>
<li>In <code>03-loc.mjs</code>, add a scenario for your own SWP391 capstone project.</li>
<li>Write an ADR for LabFlow with the template above (file <code>adr-ci.md</code>), then say answer 1 aloud in your own words and time it.</li>
</ol><p><strong>Done when:</strong> step 1 prints <code>KHÁC</code> and then returns to <code>GIỐNG NHAU</code>; step 2 has a number you can confirm by running; the ADR has at least one rejected option with its constraint and a "revisit when" line; the answer fits in about a minute.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Hard constraint</span><span class="v">A condition that eliminates an option when unmet.</span></div>
<div class="kv"><span class="k">Trade-off</span><span class="v">Gaining on one side by giving up on another.</span></div>
<div class="kv"><span class="k">Compute minutes</span><span class="v">The unit GitLab deducts when a job runs on GitLab's machines.</span></div>
<div class="kv"><span class="k">Self-hosted</span><span class="v">You install it and own its operation.</span></div>
<div class="kv"><span class="k">Ecosystem</span><span class="v">Plugins, actions and templates built by others.</span></div>
<div class="kv"><span class="k">Vendor lock-in</span><span class="v">Leaving is expensive because logic is tied to one platform.</span></div>
<div class="kv"><span class="k">ADR (Architecture Decision Record)</span><span class="v">One page saying why you chose and when to revisit.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Filter by hard constraints first, compare trade-offs second; mark unverified points as "ask".</li>
<li>Scripts in the repo travel across all three platforms; the pipeline shell is rewritten.</li>
<li>All three families offer self-hosting, along with the duty to patch, back up and authorise.</li>
<li>Cost is minutes, machines and people hours; where runners sit changes the bill a lot.</li>
<li>Mandatory approval depends on the plan on GitHub and GitLab: check the plan page and watch it block.</li>
<li>If the client requires Jenkins, do well with Jenkins and propose change with measurements and a small trial.</li>
</ul>

<a class="link-card" href="https://docs.github.com/en/billing/concepts/product-billing/github-actions" target="_blank" rel="noopener">
  <span class="lc-ico">💳</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — Billing for GitHub Actions</span><span class="lc-sub">Included usage per plan, per-minute rates, what is not billed.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/pipelines/compute_minutes/" target="_blank" rel="noopener">
  <span class="lc-ico">⏱</span>
  <span class="lc-body"><span class="lc-title">GitLab Docs — Compute minutes</span><span class="lc-sub">Quotas and cost factors per runner type.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/pricing/" target="_blank" rel="noopener">
  <span class="lc-ico">🏷</span>
  <span class="lc-body"><span class="lc-title">GitLab Pricing</span><span class="lc-sub">Free, Premium, Ultimate and their limits.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments" target="_blank" rel="noopener">
  <span class="lc-ico">✋</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — Deployments and environments</span><span class="lc-sub">Which plans get required reviewers, environment secrets and deployment branch limits.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/environments/protected_environments/" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">GitLab Docs — Protected environments</span><span class="lc-sub">Required tier and how to limit who deploys.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/install/requirements/" target="_blank" rel="noopener">
  <span class="lc-ico">🖥</span>
  <span class="lc-body"><span class="lc-title">GitLab Docs — Installation requirements</span><span class="lc-sub">Machine sizes for self-hosting GitLab.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/installing/linux/" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Installing on Linux</span><span class="lc-sub">Minimum and recommended hardware.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/migration/jenkins/" target="_blank" rel="noopener">
  <span class="lc-ico">🚚</span>
  <span class="lc-body"><span class="lc-title">GitLab Docs — Migrate from Jenkins</span><span class="lc-sub">Key differences and planning a migration.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">🕵️</span>
  <span class="lc-body"><span class="lc-title">Codecov — Security update 2021</span><span class="lc-sub">A script fetched in CI was altered to take environment variables.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.4 · Đối chiếu và lựa chọn</span>
<h2>Chọn nền CI bắt đầu từ ràng buộc của dự án, công cụ là thứ chốt sau cùng</h2>
<p class="lead">Bạn đã viết cùng một pipeline LabFlow cho ba nền. Bài này gom lại thành một bảng đối chiếu, rồi trả lời ba câu: mỗi nền tốn gì, khi khách bắt dùng Jenkins thì làm gì, và nói sao khi phỏng vấn viên hỏi "em chọn công cụ CI nào".</p>

<p>Bài này đứng trên ba bài trước: <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-1-ban-goc">pipeline gốc (9.1)</a>, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-2-sang-jenkins">bản Jenkins (9.2)</a>, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-3-sang-gitlab">bản GitLab (9.3)</a>. Chuyện tự host và SaaS (phần mềm dạng dịch vụ, nhà cung cấp chạy hộ) đã giới thiệu ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-8-bat-dau-tai-day">bài mở đầu</a>; ở đây dùng nó để quyết định.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-15-4-van-hanh-pipeline">bài 15.4 khoá GitHub Actions</a>: repo công khai dùng runner chuẩn không tốn phút; repo riêng bị tính theo từng job và làm tròn lên phút. Bài này đặt cách tính đó cạnh GitLab và Jenkins.</p></div>

<h3>Chọn xe đi làm: hỏi đường trước, hỏi xe sau</h3>
<p>Hỏi "xe nào tốt nhất" thì không ai trả lời được. Phải biết đường ngập không, chở mấy người, ai trả tiền xăng, công ty có cấp xe sẵn không. Nền CI cũng vậy. Ba nền đều làm được test, build, quét và deploy, và bạn đã viết pipeline cho cả ba. Nếu đã chạy T1–T9 trên cả ba thì bạn có bằng chứng; chưa chạy thì mới là bản port trên giấy. Khác nhau nằm ở <em>ai nuôi máy</em>, <em>mã và bí mật nằm đâu</em>, <em>tiền trả theo cái gì</em> và <em>thứ gì phải tự dựng</em>.</p>
<p>Một từ dùng suốt bài: <strong>ràng buộc cứng</strong> (hard constraint) là điều kiện không đạt thì loại ngay, ví dụ "mã không được ra khỏi mạng khách". <strong>Đánh đổi</strong> (trade-off) là được cái này mất cái kia, chỉ bàn sau khi đã qua ràng buộc cứng.</p>

<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đã có gì?</span><span class="lz-d">Mã nằm ở đâu, đội đang chạy CI gì, khách đã chỉ định gì.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Ràng buộc cứng</span><span class="lz-d">Mạng, dữ liệu, duyệt bắt buộc, ngân sách trần. Không đạt thì loại.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Ai nuôi?</span><span class="lz-d">Người cụ thể vá lỗi, sao lưu, trực khi hàng đợi kẹt.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Đánh đổi và chi phí</span><span class="lz-d">So những phương án còn lại bằng số của chính dự án.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Thử nhỏ, ghi lại</span><span class="lz-d">Chạy một pipeline thật, ghi quyết định và điều kiện xét lại.</span></div>
</div>

<h3>Bảng đối chiếu 1: khái niệm bạn đã port</h3>
<p>Đây là bảng để dán cạnh màn hình tuần đầu thực tập. Mỗi dòng đã gặp trong chương này.</p>
<table><thead><tr><th>Việc cần làm</th><th>GitHub Actions</th><th>Jenkins</th><th>GitLab CI</th></tr></thead><tbody>
<tr><td>Tệp pipeline</td><td><code>.github/workflows/*.yml</code></td><td><code>Jenkinsfile</code></td><td><code>.gitlab-ci.yml</code></td></tr>
<tr><td>Khi nào chạy</td><td><code>on:</code></td><td>Cấu hình job + <code>when</code></td><td><code>workflow:rules</code>, <code>rules</code></td></tr>
<tr><td>Thứ tự</td><td><code>needs</code></td><td>Thứ tự stage, <code>parallel</code></td><td><code>stages</code>, <code>needs</code></td></tr>
<tr><td>Nhiều phiên bản</td><td><code>strategy.matrix</code></td><td><code>matrix</code></td><td><code>parallel:matrix</code></td></tr>
<tr><td>Máy chạy</td><td>runner, <code>runs-on</code></td><td>agent, <code>label</code></td><td>runner, <code>tags</code></td></tr>
<tr><td>Bí mật</td><td>secrets</td><td>Credentials + <code>withCredentials</code></td><td>CI/CD variables</td></tr>
<tr><td>Token đẩy ảnh trong bản port</td><td><code>GITHUB_TOKEN</code> cấp sẵn</td><td>Tự tạo, tự xoay (đổi định kỳ)</td><td><code>CI_REGISTRY_PASSWORD</code> cấp sẵn</td></tr>
<tr><td>Duyệt deploy</td><td>environment có người duyệt</td><td><code>input</code> + <code>submitter</code></td><td><code>when: manual</code>; protected environment</td></tr>
<tr><td>Một deploy mỗi lần</td><td><code>concurrency</code></td><td><code>lock</code> (plugin)</td><td><code>resource_group</code></td></tr>
<tr><td>Dùng chung</td><td>action, reusable workflow</td><td>shared library, plugin</td><td><code>include</code>, <code>extends</code>, component</td></tr>
</tbody></table>
<p>"Cùng một dòng" không có nghĩa là "chạy giống hệt". Ví dụ job nằm trong <code>needs</code> bị loại bởi điều kiện thì mỗi nền xử một kiểu, như <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-3-sang-gitlab">bài 9.3</a> đã cho thấy.</p>

<h3>Chạy thử 1: đổi nền thì mất bao nhiêu công viết lại?</h3>
<p>Chuẩn bị thư mục (cần <code>b91</code>, <code>b92</code>, <code>b93</code> của ba bài trước trong <code>jgc-lab</code>, và lab dựng ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a>):</p>
<pre><code class="language-bash">cd jgc-lab
mkdir b94
cd b94
npm init -y
npm install js-yaml@4</code></pre>
<p>Lưu thành <code>01-chung-rieng.mjs</code>. Chương trình băm (hash: rút một tệp thành một "vân tay" ngắn) bốn script ở ba thư mục, rồi đếm dòng phải viết riêng:</p>
<pre><code class="language-javascript">// Phần nào của pipeline đi theo bạn khi đổi nền, phần nào phải viết lại?
// Dùng: node 01-chung-rieng.mjs &lt;thư mục chứa b91, b92, b93&gt;
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const goc = process.argv[2] ?? '..';
const doc = (p) =&gt; readFileSync(&#96;&#36;{goc}/&#36;{p}&#96;, 'utf8');
const bam = (s) =&gt; createHash('sha256').update(s).digest('hex').slice(0, 12);
// đếm dòng "có việc": bỏ dòng trống và dòng chỉ có chú thích
const dong = (s) =&gt; s.split('&#92;n').filter((d) =&gt; d.trim() &amp;&amp; !/^&#92;s*(#|&#92;/&#92;/)/.test(d)).length;

console.log('Script trong ci/ (mã băm SHA-256, 12 ký tự đầu)');
let chung = 0;
for (const ten of ['test.sh', 'smoke.sh', 'scan.sh', 'deploy.sh']) {
  const ba = ['b91', 'b92', 'b93'].map((b) =&gt; bam(doc(&#96;&#36;{b}/ci/&#36;{ten}&#96;)));
  const giong = new Set(ba).size === 1;
  if (giong) chung += dong(doc(&#96;b91/ci/&#36;{ten}&#96;));
  console.log(&#96;  &#36;{ten.padEnd(10)} &#36;{ba.join('  ')}  &#36;{giong ? 'GIỐNG NHAU' : 'KHÁC'}&#96;);
}
console.log(&#96;&#92;nDòng đi theo nguyên vẹn (4 script giống nhau): &#36;{chung}&#96;);
console.log('Dòng phải viết riêng cho từng nền:');
const rieng = {
  'GitHub Actions': ['b91/release.yml'],
  Jenkins: ['b92/Jenkinsfile', 'b92/Jenkinsfile.deploy', 'b92/ci/kiem-sha.sh'],
  'GitLab CI': ['b93/.gitlab-ci.yml', 'b93/ci/gop-thu.sh'],
};
for (const [nen, tep] of Object.entries(rieng)) {
  const n = tep.reduce((t, p) =&gt; t + dong(doc(p)), 0);
  console.log(&#96;  &#36;{nen.padEnd(15)} &#36;{String(n).padStart(3)}  (&#36;{tep.map((p) =&gt; p.slice(4)).join(', ')})&#96;);
}</code></pre>
<pre><code class="language-bash">node 01-chung-rieng.mjs ..</code></pre>
<p>Kết quả trên máy soạn:</p>
<div class="out">Script trong ci/ (mã băm SHA-256, 12 ký tự đầu)
  test.sh    660e9732c10c  660e9732c10c  660e9732c10c  GIỐNG NHAU
  smoke.sh   dcba848d5f24  dcba848d5f24  dcba848d5f24  GIỐNG NHAU
  scan.sh    4574cb49eb3f  4574cb49eb3f  4574cb49eb3f  GIỐNG NHAU
  deploy.sh  5113a3906e6b  5113a3906e6b  5113a3906e6b  GIỐNG NHAU

Dòng đi theo nguyên vẹn (4 script giống nhau): 75
Dòng phải viết riêng cho từng nền:
  GitHub Actions   82  (release.yml)
  Jenkins         170  (Jenkinsfile, Jenkinsfile.deploy, ci/kiem-sha.sh)
  GitLab CI        86  (.gitlab-ci.yml, ci/gop-thu.sh)</div>
<p>Bốn script trong <code>ci/</code> giống nhau từng byte ở cả ba nơi (75 dòng đi theo nguyên vẹn). Phần phải viết lại là "lớp vỏ" của từng nền. Đừng đọc số dòng thành điểm hay dở: đếm dòng phụ thuộc cách xuống dòng, và dòng chỉ có một dấu ngoặc cũng được tính. Điều đọc được: bản Jenkins dài hơn vì nó tự dựng lại việc duyệt và khoá (tách thành job deploy riêng), như <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-2-sang-jenkins">bài 9.2</a>.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Lớp vỏ (viết lại khi đổi nền)</span><span class="lz-v">Trigger, stage/job, chọn máy, bí mật, duyệt, khoá.</span></div>
<div class="lz-layer"><span class="lz-k">Script trong repo (mang theo)</span><span class="lz-v">test.sh, smoke.sh, scan.sh, deploy.sh: chạy được cả ở máy bạn.</span></div>
<div class="lz-layer"><span class="lz-k">Ứng dụng (không đổi)</span><span class="lz-v">Mã LabFlow, Dockerfile, test.</span></div>
</div>
<div class="callout ok"><p><strong>Quy tắc rút ra:</strong> viết logic build/deploy thành script trong repo, để tệp pipeline chỉ <em>gọi</em> chúng. Đổi nền thì rẻ hơn nhiều, và bạn gỡ lỗi được ở máy mình mà không phải push thử.</p></div>

<h3>Bảng đối chiếu 2: tự host và máy móc phải nuôi</h3>
<p>Các dòng dưới lấy từ trang chính thức, đọc ngày 09/12/2026. Yêu cầu phần cứng và phiên bản đổi theo thời gian, hãy mở link ở cuối bài trước khi hứa với ai.</p>
<table><thead><tr><th>Câu hỏi</th><th>GitHub Actions</th><th>Jenkins</th><th>GitLab CI</th></tr></thead><tbody>
<tr><td>Có bản SaaS?</td><td>Có (GitHub.com)</td><td>Tài liệu so sánh của GitLab ghi Jenkins phải tự host</td><td>Có (GitLab.com)</td></tr>
<tr><td>Tự host được phần điều phối?</td><td>Được, bằng GitHub Enterprise Server (Actions phải bật thêm)</td><td>Được</td><td>Được (Self-Managed)</td></tr>
<tr><td>Chỉ tự host máy chạy job?</td><td>Self-hosted runner</td><td>Agent</td><td>Runner của bạn</td></tr>
<tr><td>Chứa mã nguồn</td><td>Có</td><td>Không, cần thêm hệ Git khác</td><td>Có</td></tr>
<tr><td>Cỡ máy tài liệu nêu</td><td>Enterprise Server dùng Actions: tối thiểu 8 vCPU, 64 GB RAM, kèm kho lưu trữ đối tượng bên ngoài</td><td>Tối thiểu 256 MB RAM, 1 GB đĩa; đội nhỏ nên 4 GB RAM, 50 GB đĩa trở lên</td><td>Một máy: mốc cơ sở 8 vCPU, 16 GB; môi trường thiếu bộ nhớ có thể chạy từ 8 GB</td></tr>
</tbody></table>
<p><em>vCPU</em> là nhân CPU ảo. <em>Kho lưu trữ đối tượng</em> (object storage) là kho tệp kiểu S3. Hai con số của Jenkins là cho controller (máy điều phối); máy chạy build tính riêng. Jenkins còn cần Java: trang chính sách Java của dự án ghi Java 21 hoặc 25 tại thời điểm đọc.</p>
<p>Đặt vào cuongthai.com: một VPS 6 GB RAM đang chạy cả web, PostgreSQL và Redis. Mức thấp nhất tài liệu GitLab nêu là 8 GB, nên dựng GitLab Self-Managed chung máy đó là sai ngay từ trên giấy. Dự án từng bị hệ điều hành giết tiến trình vì hết RAM khi build song song trên VPS, nên đây không phải chuyện lý thuyết.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "khách đòi tự host, vậy phải dùng Jenkins".</strong> Cả ba họ đều có đường tự host: Jenkins, GitLab Self-Managed, GitHub Enterprise Server. Và nhiều khi khách chỉ cần <em>máy chạy job</em> nằm trong mạng, phần điều phối vẫn dùng SaaS được. Hãy hỏi đúng: "thứ gì không được ra ngoài: mã, bí mật, log, hay chỉ đường tới máy production?".</p></div>

<h3>Chi phí: ba kiểu đồng hồ tính tiền</h3>
<p>Liên tưởng: taxi tính theo km, thuê xe theo tháng, hoặc mua xe rồi tự đổ xăng sửa chữa.</p>
<table><thead><tr><th>Nền</th><th>Trả cho cái gì (đọc ngày 09/12/2026)</th><th>Chỗ không mất tiền phút</th></tr></thead><tbody>
<tr><td>GitHub.com</td><td>Mỗi gói kèm một khoản dùng máy: Free 12 USD, Team 18 USD mỗi tháng; máy Linux 2 nhân giá 0,006 USD/phút; vượt thì trả thêm</td><td>Runner chuẩn cho repo công khai; self-hosted runner</td></tr>
<tr><td>GitLab.com</td><td>Phút tính toán (compute minutes): Free 400, Premium 10.000 mỗi nhóm mỗi tháng; Premium 29 USD/người/tháng, trả theo năm; Free giới hạn 5 người ở nhóm riêng tư</td><td>Job chạy trên runner của bạn</td></tr>
<tr><td>Jenkins</td><td>Mã nguồn mở, không có phí giấy phép; trả bằng máy, đĩa và giờ người vận hành</td><td>Không đếm phút</td></tr>
</tbody></table>
<p>Về giấy phép: GitLab Community Edition (bản cộng đồng) dùng giấy phép MIT; Enterprise Edition có giấy phép riêng, chặt hơn. "Có bản miễn phí" không có nghĩa "mọi tính năng miễn phí".</p>

<h3>Chạy thử 2: phút build của LabFlow tốn bao nhiêu?</h3>
<p>Lưu thành <code>02-chi-phi.mjs</code>. Nó đọc <em>chính</em> <code>release.yml</code> của 9.1 và <code>.gitlab-ci.yml</code> của 9.3. Thời lượng job và số lượt chạy là giả định bạn phải sửa:</p>
<pre><code class="language-javascript">// Ước lượng phút build mỗi tháng. Đọc CHÍNH release.yml (9.1) và .gitlab-ci.yml (9.3).
// Dùng: node 02-chi-phi.mjs &lt;thư mục chứa b91, b93&gt;
import { readFileSync } from 'node:fs';
import yaml from 'js-yaml';

const goc = process.argv[2] ?? '..';
const nap = (p) =&gt; yaml.load(readFileSync(&#96;&#36;{goc}/&#36;{p}&#96;, 'utf8'));

// GIẢ ĐỊNH — sửa cho đúng dự án của bạn (số phút KHÔNG phải số đo)
const PHUT = { test: 2.4, build: 4.5, scan: 1.3, deploy: 1.2 };
const LUOT = { mr: 200, main: 60 }; // lượt/tháng: pull/merge request, và push vào main
// GIÁ, HẠN MỨC — đọc trang chính thức ngày 09/12/2026, đọc lại trước khi dùng
const GH = { giaLinux2Core: 0.006, kemFreeUsd: 12 };
const GL = { phutFree: 400, phutPremium: 10000, giaPremiumMoiNguoi: 29 };

const soNhanh = (m) =&gt; (m ? Object.values(Array.isArray(m) ? m[0] : m)[0].length : 1);

// GitHub: job có if "push" (hoặc chờ một job như thế) không chạy ở pull request
const wf = nap('b91/release.yml').jobs;
const chiMain = (ten) =&gt; /push/.test(wf[ten].if ?? '') || [wf[ten].needs ?? []].flat().some(chiMain);
function phutGitHub(laMain) {
  return Object.keys(wf)
    .filter((t) =&gt; laMain || !chiMain(t))
    .reduce((s, t) =&gt; s + Math.ceil(PHUT[t]) * soNhanh(wf[t].strategy?.matrix), 0); // làm tròn LÊN theo từng job
}

// GitLab: gộp extends, rồi xem job chạy trên runner nào (tags) và khi nào (rules)
const ci = nap('b93/.gitlab-ci.yml');
const gop = (j) =&gt; Object.assign({}, ...[j.extends ?? []].flat().map((t) =&gt; gop(ci[t])), j);
const jobGl = ['test', 'build', 'scan', 'deploy'].map((ten) =&gt; {
  const j = gop(ci[ten]);
  return {
    ten,
    nhanh: soNhanh(j.parallel?.matrix),
    thue: (j.tags ?? ci.default.tags).some((t) =&gt; t.startsWith('saas-')),
    chiMain: (j.rules ?? []).some((r) =&gt; /"push"/.test(r.if ?? '')),
  };
});
const phutGitLab = (laMain, tatCaThue) =&gt; jobGl
  .filter((j) =&gt; (laMain || !j.chiMain) &amp;&amp; (tatCaThue || j.thue))
  .reduce((s, j) =&gt; s + PHUT[j.ten] * j.nhanh, 0); // hệ số máy nhỏ Linux = 1

const thang = (f) =&gt; Math.round(f(false) * LUOT.mr + f(true) * LUOT.main);

console.log('ƯỚC LƯỢNG (không phải hoá đơn thật) — thời lượng và số lượt là GIẢ ĐỊNH');
console.log(&#96;giả định: &#36;{LUOT.mr} lượt PR/MR và &#36;{LUOT.main} lượt main mỗi tháng&#96;);
const gh = thang(phutGitHub);
const tien = gh * GH.giaLinux2Core;
console.log(&#96;&#92;n[GitHub, repo riêng, runner GitHub cấp] &#36;{gh} phút ≈ &#36;{tien.toFixed(2)} USD&#96;);
console.log(&#96;  gói Free kèm &#36;{GH.kemFreeUsd} USD ⇒ vượt &#36;{Math.max(0, tien - GH.kemFreeUsd).toFixed(2)} USD&#96;);

console.log('&#92;n[GitLab.com] job nào tốn phút thuê?');
for (const j of jobGl) console.log(&#96;  &#36;{j.ten.padEnd(7)} x&#36;{j.nhanh}  &#36;{j.thue ? 'runner GitLab cấp (tính phút)' : 'runner của bạn (không tính)'}&#96;);
for (const [nhan, tatCa] of [['đúng tệp bài 9.3', false], ['dồn HẾT job lên runner GitLab', true]]) {
  const p = thang((m) =&gt; phutGitLab(m, tatCa));
  console.log(&#96;  &#36;{nhan}: &#36;{p} phút — Free &#36;{GL.phutFree}: &#36;{p &lt;= GL.phutFree ? 'ĐỦ' : 'THIẾU ' + (p - GL.phutFree)}&#96;);
}
console.log(&#96;  Premium kèm &#36;{GL.phutPremium} phút, nhưng 5 người = &#36;{5 * GL.giaPremiumMoiNguoi} USD/tháng&#96;);

// Tự host: không trả theo phút, trả bằng máy và giờ người (toàn bộ là GIẢ ĐỊNH)
console.log('&#92;n[Tự host] máy 20 USD/tháng, giờ công 10 USD');
for (const gio of [2, 8, 20]) console.log(&#96;  &#36;{String(gio).padStart(2)} giờ chăm nom/tháng ⇒ &#36;{20 + gio * 10} USD&#96;);</code></pre>
<pre><code class="language-bash">node 02-chi-phi.mjs ..</code></pre>
<p>Kết quả trên máy soạn (ước lượng, một bộ giả định):</p>
<div class="out">ƯỚC LƯỢNG (không phải hoá đơn thật) — thời lượng và số lượt là GIẢ ĐỊNH
giả định: 200 lượt PR/MR và 60 lượt main mỗi tháng

[GitHub, repo riêng, runner GitHub cấp] 2100 phút ≈ 12.60 USD
  gói Free kèm 12 USD ⇒ vượt 0.60 USD

[GitLab.com] job nào tốn phút thuê?
  test    x2  runner của bạn (không tính)
  build   x1  runner GitLab cấp (tính phút)
  scan    x1  runner GitLab cấp (tính phút)
  deploy  x1  runner của bạn (không tính)
  đúng tệp bài 9.3: 348 phút — Free 400: ĐỦ
  dồn HẾT job lên runner GitLab: 1668 phút — Free 400: THIẾU 1268
  Premium kèm 10000 phút, nhưng 5 người = 145 USD/tháng

[Tự host] máy 20 USD/tháng, giờ công 10 USD
   2 giờ chăm nom/tháng ⇒ 40 USD
   8 giờ chăm nom/tháng ⇒ 100 USD
  20 giờ chăm nom/tháng ⇒ 220 USD</div>
<p>Ba điều đáng nhớ hơn con số:</p>
<ul>
<li><strong>Chỗ đặt runner đổi kết quả nhiều hơn đổi nền.</strong> Tệp 9.3 gửi <code>test</code> và <code>deploy</code> về runner của bạn (tag <code>jgc-lab</code>), chỉ <code>build</code> và <code>scan</code> thuê máy GitLab. Cùng pipeline, dồn hết lên máy thuê thì vượt hạn mức Free.</li>
<li><strong>"Không tính phút" không phải "miễn phí".</strong> Máy của bạn vẫn tốn điện, đĩa, công vá lỗi. Khối cuối cho thấy giờ người dễ lớn hơn tiền máy.</li>
<li><strong>Công thức đã đơn giản hoá:</strong> bỏ qua phí lưu artifact và cache, coi máy GitLab cỡ nhỏ có hệ số 1, không tính job chạy lại.</li>
</ul>
<p>Muốn thay giả định bằng số thật, đo vài lượt của chính bạn:</p>
<pre><code class="language-bash"># GitHub: giờ bắt đầu / kết thúc từng job của một lượt (cần GitHub CLI đã đăng nhập)
gh run list --workflow release.yml --limit 10
gh run view &lt;id-luot&gt; --json jobs --jq '.jobs[] | [.name, .startedAt, .completedAt] | @tsv'

# GitLab: thời lượng (giây) các job gần đây; token chỉ cần quyền đọc API
curl -s --header "PRIVATE-TOKEN: $GITLAB_TOKEN" "https://gitlab.com/api/v4/projects/&lt;id-project&gt;/jobs?per_page=20" | jq -r '.[] | [.name, .status, .duration] | @tsv'

# Jenkins: thời lượng (mili giây) các build của một job
curl -sg -u "$JENKINS_USER:$JENKINS_TOKEN" "http://localhost:8080/job/&lt;ten-job&gt;/job/main/api/json?tree=builds[number,duration,result]" | jq</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Jenkins và không dùng tài khoản GitHub, GitLab) — trên máy bạn, cần thấy:</strong> lệnh GitHub in mỗi job một dòng gồm tên và hai mốc giờ; lệnh GitLab in tên job, trạng thái, số giây; lệnh Jenkins trả JSON có mảng <code>builds</code>. Token đặt trong biến môi trường, không gõ thẳng vào tệp nào trong repo. <strong>Đạt khi:</strong> bạn thay được bốn số trong <code>PHUT</code> bằng số đo của mình.</p></div>

<h3>Bảo mật: cửa duyệt, chìa khoá và việc vá lỗi</h3>
<p>Không nền nào "an toàn sẵn". Hỏi bốn câu, rồi xem nền đó trả lời bằng cơ chế gì.</p>
<table><thead><tr><th>Câu hỏi</th><th>GitHub Actions</th><th>Jenkins</th><th>GitLab CI</th></tr></thead><tbody>
<tr><td>Bắt buộc có người duyệt?</td><td>Repo riêng ở gói Free, Pro, Team không có người duyệt bắt buộc (chỉ repo công khai)</td><td><code>input</code> có <code>submitter</code>, cần phân quyền đúng</td><td>Protected environment và deployment approvals: Premium, Ultimate</td></tr>
<tr><td>Ai vá nền CI?</td><td>GitHub (SaaS); runner của bạn thì bạn vá</td><td>Bạn: controller, agent, từng plugin</td><td>GitLab (SaaS); Self-Managed thì bạn</td></tr>
<tr><td>Mã của người khác vào pipeline qua</td><td>action</td><td>plugin, shared library</td><td><code>include</code>, component</td></tr>
<tr><td>Chặn nhánh lạ lấy khoá</td><td>Environment secrets + <em>Deployment branches and tags</em> (chỉ <code>main</code>); repo riêng cần Pro/Team trở lên, Free chỉ repo công khai</td><td>Folder và job deploy riêng</td><td>Biến Protected, nhánh bảo vệ</td></tr>
</tbody></table>
<p><strong>Vì sao ô GitHub cần đủ hai thứ?</strong> Environment secrets chỉ quy định job phải khai <code>environment:</code> mới nhận được bí mật. Ai sửa được tệp workflow ở một nhánh khác cũng khai được dòng đó. Ví dụ: nhánh <code>thu-nghiem</code> thêm job có <code>environment: production</code>; nếu environment không có luật nhánh và không có người duyệt, job vẫn nhận khoá. Khi đặt <em>Deployment branches and tags</em> chỉ cho <code>main</code>, job đó bị chặn.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "repo riêng của đồ án đã đặt environment production là có người duyệt".</strong> Theo tài liệu GitHub, ở gói Free, Pro và Team, người duyệt bắt buộc chỉ dùng được cho repo công khai. GitLab gói Free cũng không có protected environment. Trước khi hứa với giảng viên hay khách "deploy phải có hai người", hãy mở trang gói và <em>thử cho cửa đó chặn một lần thật</em>.</p></div>
<p><strong>Góc kẻ xấu.</strong> Năm 2021, Codecov công bố script Bash Uploader của họ bị sửa để gửi biến môi trường của CI ra ngoài, và khách hàng phải đổi toàn bộ bí mật. Script tải từ Internet rồi chạy thì nền CI nào cũng chạy. Đổi nền không cứu được. Cách phòng giống nhau ở cả ba: ghim phiên bản hoặc mã băm cho thứ tải về, chỉ đưa bí mật cho đúng job cần, giới hạn chiều mạng đi ra. Riêng Jenkins, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-3-plugin">bài 5.3</a> đã học cách đọc cảnh báo bảo mật; <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-3-tai-su-dung">bài 7.3</a> học ghim <code>include</code>. Máy quét sẽ học kỹ ở <a href="/courses/devsecops">khoá DevSecOps</a>.</p>

<h3>Hệ sinh thái: càng nhiều phụ tùng, càng nhiều thứ phải trông</h3>
<p><strong>Hệ sinh thái</strong> (ecosystem) là những thứ người khác làm sẵn để cắm vào. Trang chủ Jenkins ghi hơn 2300 plugin do cộng đồng đóng góp, phát hành LTS (bản hỗ trợ dài, ổn định hơn) chọn mốc mới mỗi 12 tuần. GitHub có Marketplace action. GitLab có template, <code>include</code> và CI/CD component, cộng nhiều tính năng gắn sẵn trong cùng sản phẩm (kho mã, registry, environment).</p>
<p>Liên tưởng phụ tùng độ xe: độ được nhiều thì làm được việc lạ, nhưng mỗi món là một chỗ có thể hỏng. Câu hỏi tốt không phải "nền nào nhiều plugin hơn" mà là "việc <em>của dự án này</em> cần thứ gì, ai giữ thứ đó, bản mới ra thì ai thử".</p>

<h3>Chạy thử 3: lọc bằng ràng buộc cứng</h3>
<p>Lưu thành <code>03-loc.mjs</code>. Dữ liệu gói và tính năng ghi thẳng trong tệp để bạn sửa khi nhà cung cấp đổi. Dấu <code>'?'</code> nghĩa là "tôi chưa kiểm", khác hẳn "có":</p>
<pre><code class="language-javascript">// Lọc nền theo RÀNG BUỘC CỨNG trước, chưa bàn hay/dở.
// true = trang chính thức nói được; false = không; '?' = chưa kiểm, phải hỏi
const NEN = [
  // tên,                          trongMang, duyetRieng, khongNuoi, khoMa, toiDaNguoi
  ['GitHub.com Free/Pro/Team',     false, false, true,  true,  Infinity],
  ['GitHub Enterprise Cloud',      false, true,  true,  true,  Infinity],
  ['GitHub Enterprise Server',     true,  '?',   false, true,  Infinity],
  ['GitLab.com Free (nhóm riêng)', false, false, true,  true,  5],
  ['GitLab.com Premium',           false, true,  true,  true,  Infinity],
  ['GitLab Self-Managed Free',     true,  false, false, true,  Infinity],
  ['GitLab Self-Managed Premium',  true,  true,  false, true,  Infinity],
  ['Jenkins (tự host)',            true,  true,  false, false, Infinity],
].map(([ten, trongMang, duyetRieng, khongNuoi, khoMa, toiDaNguoi]) =&gt;
  ({ ten, trongMang, duyetRieng, khongNuoi, khoMa, toiDaNguoi }));

const NHAN = {
  trongMang: 'điều phối nằm trong mạng mình',
  duyetRieng: 'máy BẮT người duyệt ở repo riêng',
  khongNuoi: 'không ai nuôi máy chủ CI',
};

const TINH_HUONG = [
  { ten: 'Khách ngân hàng: mã không ra ngoài, deploy phải có người duyệt', can: ['trongMang', 'duyetRieng'], nguoi: 40 },
  { ten: 'Nhóm đồ án 6 người, repo riêng, muốn nút duyệt bắt buộc', can: ['khongNuoi', 'duyetRieng'], nguoi: 6 },
  { ten: 'Một người vận hành, không muốn thêm máy chủ phải chăm', can: ['khongNuoi'], nguoi: 1 },
];

console.log('CÔNG CỤ LỌC TỰ VIẾT cho bài này — dữ liệu theo tài liệu đọc 09/12/2026');
for (const th of TINH_HUONG) {
  console.log(&#96;&#92;n== &#36;{th.ten}&#96;);
  console.log(&#96;   ràng buộc: &#36;{th.can.map((c) =&gt; NHAN[c]).join('; ')}; &#36;{th.nguoi} người&#96;);
  for (const n of NEN) {
    const rot = th.can.filter((c) =&gt; n[c] === false).map((c) =&gt; NHAN[c]);
    if (th.nguoi &gt; n.toiDaNguoi) rot.push(&#96;quá &#36;{n.toiDaNguoi} người&#96;);
    if (rot.length) continue;
    const hoi = th.can.filter((c) =&gt; n[c] === '?').map((c) =&gt; NHAN[c]);
    const them = n.khoMa ? '' : ' (cần thêm nơi chứa mã)';
    console.log(&#96;   &#36;{hoi.length ? 'HỎI LẠI' : 'còn lại'}  &#36;{n.ten}&#36;{them}&#36;{hoi.length ? ' — chưa kiểm: ' + hoi.join(', ') : ''}&#96;);
  }
}</code></pre>
<pre><code class="language-bash">node 03-loc.mjs</code></pre>
<div class="out">CÔNG CỤ LỌC TỰ VIẾT cho bài này — dữ liệu theo tài liệu đọc 09/12/2026

== Khách ngân hàng: mã không ra ngoài, deploy phải có người duyệt
   ràng buộc: điều phối nằm trong mạng mình; máy BẮT người duyệt ở repo riêng; 40 người
   HỎI LẠI  GitHub Enterprise Server — chưa kiểm: máy BẮT người duyệt ở repo riêng
   còn lại  GitLab Self-Managed Premium
   còn lại  Jenkins (tự host) (cần thêm nơi chứa mã)

== Nhóm đồ án 6 người, repo riêng, muốn nút duyệt bắt buộc
   ràng buộc: không ai nuôi máy chủ CI; máy BẮT người duyệt ở repo riêng; 6 người
   còn lại  GitHub Enterprise Cloud
   còn lại  GitLab.com Premium

== Một người vận hành, không muốn thêm máy chủ phải chăm
   ràng buộc: không ai nuôi máy chủ CI; 1 người
   còn lại  GitHub.com Free/Pro/Team
   còn lại  GitHub Enterprise Cloud
   còn lại  GitLab.com Free (nhóm riêng)
   còn lại  GitLab.com Premium</div>
<p>Đọc kết quả:</p>
<ul>
<li><strong>Khách ngân hàng:</strong> còn Jenkins và GitLab Self-Managed Premium; GitHub Enterprise Server phải hỏi lại. Công cụ không chọn hộ, nó thu hẹp câu hỏi.</li>
<li><strong>Nhóm đồ án:</strong> chỉ còn gói trả phí. Lối ra thật: nới yêu cầu (repo công khai, hoặc đổi "máy bắt duyệt" thành "quy trình đội": một người review rồi người khác bấm), và <em>nói rõ</em> đó là quy ước, không phải máy chặn.</li>
<li><strong>Một người vận hành:</strong> bốn phương án đều qua. Lúc này mới tới câu "mã đang ở đâu": mã ở GitHub thì ở lại GitHub Actions.</li>
</ul>
<p>Ô "máy bắt duyệt" của Enterprise Cloud được suy từ câu giới hạn trên trang GitHub (chỉ Free, Pro, Team bị giới hạn ở repo công khai); mua gói thì kiểm lại. Dòng Jenkins ghi "có người duyệt" với điều kiện bạn cấu hình phân quyền đúng; người quản trị Jenkins vẫn có thể vượt. Đừng coi ô <code>true</code> là lời bảo đảm.</p>

<h3>Chạy thử 4: vì sao bảng chấm điểm không quyết hộ được</h3>
<p>Nhiều đội lập bảng chấm điểm rồi cộng. Lưu thành <code>04-trong-so.mjs</code>:</p>
<pre><code class="language-javascript">// Vì sao "bảng chấm điểm" không tự quyết được: đổi trọng số là đổi người thắng.
const DIEM = { // điểm 1–5 TỰ CHO để minh hoạ, không phải số đo
  Jenkins:          { tuyBien: 5, itPhaiNuoi: 1, ganKhoMa: 2 },
  'GitLab CI':      { tuyBien: 3, itPhaiNuoi: 4, ganKhoMa: 5 },
  'GitHub Actions': { tuyBien: 3, itPhaiNuoi: 5, ganKhoMa: 4 },
};
const BO = {
  'người A (cần tuỳ biến)': { tuyBien: 6, itPhaiNuoi: 1, ganKhoMa: 1 },
  'người B (mã ở GitLab)':  { tuyBien: 1, itPhaiNuoi: 2, ganKhoMa: 5 },
  'người C (đội rất nhỏ)':  { tuyBien: 1, itPhaiNuoi: 6, ganKhoMa: 1 },
};
console.log('MINH HOẠ — điểm và trọng số đều tự đặt');
for (const [ai, w] of Object.entries(BO)) {
  const xep = Object.entries(DIEM)
    .map(([ten, d]) =&gt; [ten, Object.keys(w).reduce((s, k) =&gt; s + w[k] * d[k], 0)])
    .sort((a, b) =&gt; b[1] - a[1]);
  // bằng điểm thì in "=", hơn điểm mới in "&gt;"
  const dong = xep.map(([t, s], i) =&gt; (i === 0 ? '' : s === xep[i - 1][1] ? ' = ' : ' &gt; ') + &#96;&#36;{t} &#36;{s}&#96;).join('');
  console.log(&#96;&#36;{ai.padEnd(24)} &#36;{dong}&#96;);
}</code></pre>
<pre><code class="language-bash">node 04-trong-so.mjs</code></pre>
<div class="out">MINH HOẠ — điểm và trọng số đều tự đặt
người A (cần tuỳ biến)   Jenkins 33 &gt; GitLab CI 27 = GitHub Actions 27
người B (mã ở GitLab)    GitLab CI 36 &gt; GitHub Actions 33 &gt; Jenkins 17
người C (đội rất nhỏ)    GitHub Actions 37 &gt; GitLab CI 32 &gt; Jenkins 13</div>
<p>Ở dòng người A, GitLab CI và GitHub Actions cùng 27 điểm nên in <code>=</code>: hai bên hoà, tên nào đứng trước chỉ là thứ tự in.</p>
<p>Điểm giữ nguyên, chỉ đổi <strong>trọng số</strong> (mức coi trọng từng tiêu chí) là đổi người đứng đầu. Bảng điểm có ích để mọi người nói ra mình coi trọng gì. Nó không phải phép đo.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chọn công cụ trước, rồi chỉnh trọng số cho khớp.</strong> Cách tránh: chốt ràng buộc cứng và trọng số <em>trước khi</em> chấm, ghi lại, để người khác đọc và phản biện.</p></div>

<h3>Khi khách hàng bắt buộc Jenkins</h3>
<p>Ở công ty outsourcing (nhận làm dự án cho khách), công cụ thường đã nằm trong hợp đồng hoặc trong hạ tầng của khách. Intern không chọn. Việc của bạn là làm tốt trên thứ đã có.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Hiểu vì sao</div><div class="lz-nsub">Hỏi nhẹ: mạng kín, quy trình đã được kiểm toán, đội vận hành sẵn, hay chỉ là quen tay? Lý do quyết định điều được phép đề xuất.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Đọc cái đang có</div><div class="lz-nsub">Job nào freestyle, Jenkinsfile ở đâu, shared library nào, plugin nào, agent có label gì.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Theo chuẩn của đội</div><div class="lz-nsub">Dùng thư viện chung, không tự cài plugin, không duyệt script bừa.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Giữ đường lui</div><div class="lz-nsub">Logic mới viết thành script trong repo; Jenkinsfile chỉ gọi.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Đề xuất bằng bằng chứng</div><div class="lz-nsub">Có số: thời gian chờ, số lần hỏng vì plugin, giờ vá. Đề xuất thử trên một repo, không đòi chuyển cả hệ thống.</div></div></div>
</div>
<p>Khi nào đáng nói đến chuyện chuyển? Khi không còn ai hiểu cấu hình, plugin cốt lõi không còn được bảo trì, hoặc việc nuôi Jenkins chiếm chỗ của việc làm sản phẩm. GitLab có trang hướng dẫn chính thức chuyển từ Jenkins, trong đó khuyên lập kế hoạch chuyển trước khi làm. Còn "em thấy YAML đẹp hơn Groovy" không phải lý do.</p>

<h3>Nếu… thì sao?</h3>
<ul>
<li><strong>Nếu khách có sẵn GitLab để chứa mã nhưng build bằng Jenkins?</strong> Chuyện bình thường: GitLab gọi webhook (lời gọi HTTP báo sự kiện) sang Jenkins. Hỏi rõ trạng thái build có báo ngược về merge request không.</li>
<li><strong>Nếu công ty mẹ đã dùng Azure DevOps?</strong> Đó là nền thứ tư, sẽ học kỹ ở <a href="/courses/azure-devops">khoá Azure DevOps</a>. Năm bước chọn ở đầu bài vẫn dùng được. Các nền khác nữa có ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-5-nen-ci-khac">bài 9.5</a>.</li>
<li><strong>Nếu nhà cung cấp đổi giá hoặc đổi gói?</strong> Quyết định cũ phải có "điều kiện xét lại". Script nằm trong repo làm việc rời đi bớt đau.</li>
<li><strong>Nếu chạy song song hai nền trong lúc chuyển?</strong> Chỉ <em>một</em> bên được deploy production. Hai đường deploy tự động cùng một đích là cách cuongthai.com từng hỏng: ngày 03/07/2026, hai quy trình deploy đua nhau làm feed trả lỗi 500.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<p>Quyết định công cụ thường được ghi thành một trang ngắn gọi là <strong>ADR</strong> (Architecture Decision Record, bản ghi quyết định kiến trúc): bối cảnh, ràng buộc, phương án đã loại và vì sao, quyết định, khi nào xét lại. Người mới đọc là hiểu vì sao dự án còn dùng Jenkins. Mẫu để bạn chép:</p>
<pre><code class="language-text">ADR-007: Nền CI cho dự án LabFlow
Bối cảnh    : (mã nằm đâu, đang có gì, ai vận hành)
Ràng buộc   : (không đạt là loại; ghi nguồn: hợp đồng, quy định, ngân sách)
Đã loại     : (phương án - vì ràng buộc nào)
Quyết định  : (nền, runner đặt đâu, ai duyệt deploy)
Cái giá     : (việc phải tự làm, rủi ro chấp nhận)
Xét lại khi : (giá đổi, đội tăng gấp đôi, khách đổi yêu cầu...)</code></pre>
<p>Ngoài ra: tệp pipeline được review như mã; template hoặc shared library dùng chung có phiên bản; có runner riêng cho production; deploy production có duyệt. Intern thường được giao "sửa pipeline đỏ", "thêm một stage quét", "port job freestyle sang Jenkinsfile". Tuần đầu, câu hỏi đáng hỏi là "ai duyệt thay đổi pipeline, và log nằm đâu", không phải "sao mình không dùng công cụ khác".</p>

<h3>Với cuongthai.com thì sao — và khi nào KHÔNG cần</h3>
<p>cuongthai.com: một người, mã ở GitHub, ảnh build ở máy nhà, VPS chỉ kéo về và tráo bằng <code>deploy-nha.sh</code>, bí mật trong <code>.env</code> trên VPS, GitHub Actions chạy lint, typecheck và job dọn đĩa VPS hằng tuần. Lọc theo bài này: không cần máy bắt duyệt, không muốn thêm máy chủ phải chăm. Kết luận: <strong>giữ nguyên</strong>. Dựng Jenkins hay GitLab ở đây là thêm một hệ thống phải vá cho một người đã đủ việc.</p>
<p>Điều kiện xét lại, viết trước: có người thứ hai được phát hành, cần ghi lại ai cho bản nào lên, hoặc việc build tay trở thành chỗ tắc.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/Fresher) "Em chọn công cụ CI nào?"</strong> Trả lời mẫu, khoảng một phút:</p>
<blockquote><p>"Dạ em chọn theo ràng buộc ạ. Em sẽ hỏi mã đang ở đâu, mã hay bí mật có được ra ngoài mạng không, ai vận hành, có bắt buộc người duyệt không và ngân sách bao nhiêu. Đồ án cá nhân mã ở GitHub thì em dùng GitHub Actions. Em cũng đã port một pipeline test, build, quét, deploy có duyệt sang Jenkins và GitLab CI ở bài tập, nên dự án dùng nền nào em đọc theo được. Phần em chưa làm là vận hành Jenkins cho cả một đội ạ."</p></blockquote>
<p><em>Chỉ nói câu "đã port" khi bạn thật sự đã làm, và nói đúng đã chạy thật tới đâu.</em> Đào sâu: "Vì sao không chọn công cụ em giỏi nhất?" Vì người nuôi hệ thống là cả đội, qua nhiều năm. Lỗi hay gặp: "Jenkins cũ rồi" hoặc "GitHub Actions tốt nhất".</p>
<p><strong>2. (Intern/Fresher) "Đổi từ nền này sang nền khác thì cái gì giữ được?"</strong> Trả lời mẫu: script build/deploy, Dockerfile, test; phải viết lại trigger, thứ tự, bí mật, duyệt, khoá. Đào sâu: "Vì sao không để hết logic trong tệp pipeline?" Vì không chạy được ở máy mình và đổi nền phải dịch lại. Lỗi hay gặp: "chỉ cần đổi cú pháp YAML".</p>
<p><strong>3. (1–2 năm) "Self-hosted runner có miễn phí không?"</strong> Trả lời mẫu: không bị tính phút ở các trang giá hiện đọc, nhưng trả bằng máy, đĩa, công vá và rủi ro bảo mật. Đào sâu: "Rủi ro gì?" Job của lượt trước để lại tệp; mã từ pull request lạ chạy trên máy nằm trong mạng nội bộ. Lỗi hay gặp: coi "free" là "không tốn gì".</p>
<p><strong>4. (3+ năm) "Khách đang dùng Jenkins, em có đề xuất chuyển không?"</strong> Trả lời mẫu: đo trước (thời gian chờ, sự cố do plugin, giờ vá), tìm ràng buộc đã giữ họ lại, thử một repo, đặt tiêu chí dừng, không để hai bên cùng deploy. Đào sâu: "Chứng minh bản mới tương đương thế nào?" Bộ phép thử có cả tình huống cố tình làm hỏng, như T1–T9 của bài 9.1. Lỗi hay gặp: đề xuất viết lại tất cả một lần.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>01-chung-rieng.mjs</code>. Thêm một dòng chú thích vào <code>b92/ci/deploy.sh</code>, chạy lại, xem dòng <code>deploy.sh</code> đổi thành <code>KHÁC</code>, rồi xoá dòng vừa thêm.</li>
<li>Sửa <code>PHUT</code> và <code>LUOT</code> trong <code>02-chi-phi.mjs</code> theo một dự án bạn biết. Ghi lại: số lượt <code>main</code> bằng bao nhiêu thì cách của bài 9.3 vượt 400 phút?</li>
<li>Trong <code>03-loc.mjs</code>, thêm một tình huống của đồ án SWP391 của bạn.</li>
<li>Viết ADR theo mẫu trên cho LabFlow (tệp <code>adr-ci.md</code>), rồi đọc to câu trả lời phỏng vấn số 1 bằng lời của bạn và bấm giờ.</li>
</ol><p><strong>Đạt khi:</strong> bước 1 in <code>KHÁC</code> rồi trở lại <code>GIỐNG NHAU</code>; bước 2 có một con số bạn kiểm lại được bằng cách chạy; ADR có ít nhất một phương án bị loại kèm ràng buộc và một dòng "xét lại khi"; câu trả lời gói trong khoảng một phút.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Hard constraint (ràng buộc cứng)</span><span class="v">Điều kiện không đạt thì loại phương án ngay.</span></div>
<div class="kv"><span class="k">Trade-off (đánh đổi)</span><span class="v">Được mặt này thì mất mặt kia.</span></div>
<div class="kv"><span class="k">Compute minutes (phút tính toán)</span><span class="v">Đơn vị GitLab trừ khi job chạy trên máy do GitLab cấp.</span></div>
<div class="kv"><span class="k">Self-hosted (tự host)</span><span class="v">Bạn tự cài và chịu trách nhiệm vận hành.</span></div>
<div class="kv"><span class="k">Ecosystem (hệ sinh thái)</span><span class="v">Plugin, action, template người khác làm sẵn.</span></div>
<div class="kv"><span class="k">Vendor lock-in (bị khoá vào nhà cung cấp)</span><span class="v">Rời đi tốn công vì logic dính chặt vào một nền.</span></div>
<div class="kv"><span class="k">ADR (bản ghi quyết định kiến trúc)</span><span class="v">Một trang ghi vì sao chọn, và khi nào xét lại.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Lọc bằng ràng buộc cứng trước, so đánh đổi sau; điều chưa kiểm thì ghi "hỏi lại".</li>
<li>Script trong repo đi theo bạn qua cả ba nền; lớp vỏ pipeline thì viết lại.</li>
<li>Cả ba họ đều có đường tự host, kèm nghĩa vụ vá lỗi, sao lưu, phân quyền.</li>
<li>Chi phí gồm phút, máy và giờ người; chỗ đặt runner đổi hoá đơn rất nhiều.</li>
<li>Duyệt bắt buộc phụ thuộc gói ở GitHub và GitLab: kiểm trang gói và thử cho nó chặn.</li>
<li>Khách bắt Jenkins thì làm tốt trên Jenkins, đề xuất đổi bằng số đo và thử nhỏ.</li>
</ul>

<a class="link-card" href="https://docs.github.com/en/billing/concepts/product-billing/github-actions" target="_blank" rel="noopener">
  <span class="lc-ico">💳</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — Billing for GitHub Actions</span><span class="lc-sub">Phần dùng kèm theo gói, giá mỗi phút, chỗ không tính tiền.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/pipelines/compute_minutes/" target="_blank" rel="noopener">
  <span class="lc-ico">⏱</span>
  <span class="lc-body"><span class="lc-title">GitLab Docs — Compute minutes</span><span class="lc-sub">Hạn mức và hệ số theo loại máy.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/pricing/" target="_blank" rel="noopener">
  <span class="lc-ico">🏷</span>
  <span class="lc-body"><span class="lc-title">GitLab Pricing</span><span class="lc-sub">Free, Premium, Ultimate và các giới hạn.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments" target="_blank" rel="noopener">
  <span class="lc-ico">✋</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — Deployments and environments</span><span class="lc-sub">Gói nào dùng được người duyệt bắt buộc, environment secrets và giới hạn nhánh deploy.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/environments/protected_environments/" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">GitLab Docs — Protected environments</span><span class="lc-sub">Gói cần có và cách giới hạn người deploy.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/install/requirements/" target="_blank" rel="noopener">
  <span class="lc-ico">🖥</span>
  <span class="lc-body"><span class="lc-title">GitLab Docs — Installation requirements</span><span class="lc-sub">Cỡ máy khi tự host GitLab.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/installing/linux/" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Installing on Linux</span><span class="lc-sub">Yêu cầu phần cứng tối thiểu và khuyến nghị.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/migration/jenkins/" target="_blank" rel="noopener">
  <span class="lc-ico">🚚</span>
  <span class="lc-body"><span class="lc-title">GitLab Docs — Migrate from Jenkins</span><span class="lc-sub">Khác biệt chính và cách lập kế hoạch chuyển.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">🕵️</span>
  <span class="lc-body"><span class="lc-title">Codecov — Security update 2021</span><span class="lc-sub">Script tải trong CI bị sửa để lấy biến môi trường.</span></span>
</a>
</div>
`,
    },
    {
      title: "9.5 — Other CI/CD platforms you may meet: CircleCI, TeamCity, Bamboo, Buildkite, Tekton, Argo Workflows and Octopus Deploy|||9.5 — Các nền CI/CD khác có thể gặp: CircleCI, TeamCity, Bamboo, Buildkite, Tekton, Argo Workflows và Octopus Deploy",
      slug: "jgc-9-5-nen-ci-khac",
      type: "LESSON",
      isFreePreview: true,
      description: "Đối chiếu bảy công cụ CI/CD khác với ba nền đã học, phân biệt SaaS, tự host và chạy trên Kubernetes, và cách đọc nhanh một pipeline lạ.",
      // tiêu đề Gemini đề xuất (chưa dùng): 9.5 — Other CI/CD tools: CircleCI, TeamCity, Bamboo, Buildkite, Tekton, Argo, Octopus|||9.5 — Nền CI/CD khác: CircleCI, TeamCity, Bamboo, Buildkite, Tekton, Argo, Octopus
      content: `${SL('jgc-09-5')}
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.5 · Other CI/CD platforms</span>
<h2>With an unfamiliar tool, look for the five things you already know instead of starting over</h2>
<p class="lead">In your first week as an intern, the project may use CircleCI, TeamCity, Bamboo, Buildkite, Tekton, Argo Workflows or Octopus Deploy. This lesson will not make you an expert in seven tools. It helps you open a strange repository and say where the pipeline lives, what runs first, which machine runs it, and who stands in front of production.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-0-2-bon-tang">lesson 0.2 of the GitHub Actions course</a>: a pipeline is made of workflows, jobs, steps and runners (the machines that take the work). Approval gates were covered in <a href="/courses/github-actions/learn?lessonSlug=ga-9-4-moi-truong">lesson 9.4 of that course</a>. Here we only map what each new tool calls those things and where it behaves differently.</p></div>

<h3>An analogy: a different car brand, still a wheel, brakes and lights</h3>
<p>A driver who sits in another brand of car does not relearn driving. They look for the start button, the gear lever and the handbrake. Pipelines are the same. Every tool must answer the five questions below, under different names.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Question 1</span><span class="lz-t">Where is the configuration?</span><span class="lz-d">A file in the repository, Kubernetes YAML, or only on the tool's server.</span></div>
<div class="lz-step"><span class="lz-k">Question 2</span><span class="lz-t">What triggers it?</span><span class="lz-d">A push, a pull request, a schedule, a new release, or a person clicking.</span></div>
<div class="lz-step"><span class="lz-k">Question 3</span><span class="lz-t">Where does it run?</span><span class="lz-d">The vendor's machines, your company's machines, or a pod (the smallest group of containers Kubernetes runs).</span></div>
<div class="lz-step"><span class="lz-k">Question 4</span><span class="lz-t">In what order?</span><span class="lz-d">Which job waits for which, and which run in parallel.</span></div>
<div class="lz-step"><span class="lz-k">Question 5</span><span class="lz-t">Keys and gates?</span><span class="lz-d">Where secrets come from, and who may let a version into production.</span></div>
</div>

<h3>A map of the seven tools: three different kinds of work</h3>
<p>Sort them before comparing. <strong>CI</strong> (Continuous Integration) means merging code often and building and testing it automatically. <strong>CD</strong> (Continuous Delivery/Deployment) means moving the built version through environments. Some tools do both, some only one half.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">A</span><div class="lz-nbody"><div class="lz-ntitle">CI/CD platforms: CircleCI, TeamCity, Bamboo, Buildkite</div><div class="lz-nsub">Same family as GitHub Actions, Jenkins and GitLab CI: fetch code, build, test, possibly deploy.</div></div></div>
<div class="lz-node"><span class="lz-badge">B</span><div class="lz-nbody"><div class="lz-ntitle">Workflow engines on Kubernetes: Tekton, Argo Workflows</div><div class="lz-nsub">Work runs as pods. Tekton targets CI/CD; Argo Workflows runs any graph of jobs (data, machine learning, builds).</div></div></div>
<div class="lz-node"><span class="lz-badge">C</span><div class="lz-nbody"><div class="lz-ntitle">A release tool: Octopus Deploy</div><div class="lz-nsub">Starts after the CI machine has built: manages releases, environments and approvers.</div></div></div>
</div>
<p>Two dates worth knowing when you read job ads (read on 9 December 2026): the CNCF (Cloud Native Computing Foundation, which hosts many projects around Kubernetes) lists Argo as <em>graduated</em> since 6 December 2022, and Tekton as accepted at the <em>incubating</em> level on 13 March 2026. Some older Tekton documentation pages still say it belongs to the CD Foundation.</p>

<h3>Mapping table 1: four CI/CD platforms against the three you know</h3>
<p>A "—" (now only in Bamboo's "Reuse" cell) means this lesson did not read an official page solid enough for that cell. Do not guess; ask the team.</p>
<table><thead><tr><th>Concept</th><th>GitHub Actions · Jenkins · GitLab CI</th><th>CircleCI</th><th>TeamCity</th><th>Bamboo</th><th>Buildkite</th></tr></thead><tbody>
<tr><td>File in the repository</td><td><code>.github/workflows/</code> · <code>Jenkinsfile</code> · <code>.gitlab-ci.yml</code></td><td><code>.circleci/config.yml</code></td><td><code>.teamcity/settings.kts</code> (Kotlin)</td><td><code>bamboo-specs/bamboo.yaml</code> or Java</td><td><code>.buildkite/pipeline.yml</code></td></tr>
<tr><td>Unit of work</td><td>job · stage · job</td><td>job</td><td>build configuration</td><td>plan → stage → job → task</td><td>step</td></tr>
<tr><td>Ordering</td><td><code>needs</code> · stages · <code>stages</code>/<code>needs</code></td><td><code>requires</code></td><td>snapshot dependency (forming a build chain)</td><td>sequential stages</td><td><code>wait</code>, <code>depends_on</code></td></tr>
<tr><td>Machine</td><td>runner · agent · runner</td><td>executor, self-hosted runner</td><td>build agent</td><td>agent + <code>requirements</code></td><td>agent + <code>queue</code></td></tr>
<tr><td>Waiting for a person</td><td>environment · <code>input</code> · <code>when: manual</code></td><td>job with <code>type: approval</code></td><td><code>Build Approval</code> build feature (an add-on setting of a build)</td><td>stage with <code>manual: true</code></td><td><code>block</code></td></tr>
<tr><td>Reuse</td><td>reusable workflow · shared library · <code>include</code></td><td>orb</td><td>build configuration template (Kotlin DSL: <code>Template</code>)</td><td>—</td><td>plugin</td></tr>
</tbody></table>
<p>Three new words: an <strong>orb</strong> is a packaged piece of CircleCI configuration for reuse. A <strong>snapshot dependency</strong> means "build B waits for build A, and both use the same snapshot of the sources". A <strong>build chain</strong> is a series of builds linked by those dependencies.</p>
<p>The two TeamCity cells: <strong>Build Approval</strong> holds a build back, not letting it start, until the named people or groups approve it; if the waiting time runs out, the build is cancelled. A <strong>build configuration template</strong> is a set of settings shared by several build configurations: change the template and the builds attached to it change too.</p>
<p>Two words in the "Machine" row: a CircleCI <strong>executor</strong> is the kind of environment a job runs in, for example <code>docker</code> (inside a container), <code>machine</code> (a virtual machine), <code>macos</code>. Bamboo <strong>requirements</strong> are the conditions an agent must meet before it may take a job. For example, if a job needs Docker, only an agent that declares a Docker capability can take it.</p>

<h3>Mapping table 2: Tekton, Argo Workflows, Octopus Deploy</h3>
<table><thead><tr><th>Concept</th><th>Tekton</th><th>Argo Workflows</th><th>Octopus Deploy</th></tr></thead><tbody>
<tr><td>Configuration</td><td>Kubernetes resources: <code>Task</code>, <code>Pipeline</code>, <code>PipelineRun</code></td><td>A <code>Workflow</code> resource</td><td>Project and deployment process on the Octopus server; can be stored in Git</td></tr>
<tr><td>Unit of work</td><td>step in a Task; Task in a Pipeline</td><td>template; task in a <code>dag</code></td><td>step in a deployment process</td></tr>
<tr><td>Ordering</td><td><code>runAfter</code>, <code>finally</code></td><td><code>dependencies</code></td><td>step order; a <em>lifecycle</em> between environments</td></tr>
<tr><td>Runs where</td><td>each Task is a pod</td><td>pods in the cluster</td><td>deployment target: a Tentacle, or Linux over SSH</td></tr>
<tr><td>Waiting for a person</td><td>No built-in gate found on the pages read (an add-on, Manual Approval Gate, exists)</td><td><code>suspend</code> template</td><td>"Manual Intervention Required" step</td></tr>
<tr><td>Trigger</td><td>create a <code>PipelineRun</code>; Tekton Triggers receives events</td><td>submit a <code>Workflow</code> to the cluster; <code>CronWorkflow</code> for schedules; events usually through Argo Events (a separate project)</td><td>create a release, usually as the last CI step</td></tr>
</tbody></table>
<p>A <strong>CRD</strong> (Custom Resource Definition) is how you teach Kubernetes a new object type such as <code>Pipeline</code> or <code>Workflow</code>. A <strong>Tentacle</strong> is Octopus's small agent installed on a target machine. Kubernetes is taught in depth in the <a href="/courses/kubernetes">Kubernetes course</a>; agents on a cluster appeared in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-2-k8s-agent">lesson 3.2</a>.</p>

<h3>One LabFlow skeleton in six syntaxes</h3>
<p>These are <em>skeletons</em>: test → build → (human approval) → deploy. Two exceptions: <strong>TeamCity only shows two chained builds, with no approval or deploy yet; Tekton has no approval gate</strong>. Build and deploy only <code>echo</code> so the shape stays visible; in Tekton and Argo, test only <code>echo</code>es too. The test step of CircleCI, Buildkite and Bamboo, however, calls <code>./ci/test.sh</code> and <code>./ci/smoke.sh</code> (TeamCity calls only <code>test.sh</code>). The two real scripts come from the full pipeline of <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-1-ban-goc">lesson 9.1</a> and must be in the repository, otherwise test goes red and build and deploy are never reached. To try just this skeleton, the commands below create two executable stand-in scripts that always succeed (<code>exit 0</code>). Create a working folder (you need the lab from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a>):</p>
<pre><code class="language-bash">cd jgc-lab
mkdir -p b95/mau/.circleci b95/mau/.buildkite b95/mau/bamboo-specs b95/mau/.teamcity b95/mau/k8s
cd b95
npm init -y
npm install js-yaml@4
<span class="tok-comment"># stand-in scripts ONLY for trying the skeleton: always succeed, test nothing</span>
<span class="tok-comment"># on a real tool, the contents of mau/ are the root of the repository</span>
mkdir -p mau/ci
(echo '#!/bin/sh'; echo 'exit 0') &gt; mau/ci/test.sh
cp mau/ci/test.sh mau/ci/smoke.sh
chmod +x mau/ci/test.sh mau/ci/smoke.sh</code></pre>

<h4>CircleCI — <code>mau/.circleci/config.yml</code></h4>
<p><code>jobs</code> declares the work, <code>workflows</code> orders it. The <code>hold</code> job with <code>type: approval</code> exists only in the workflow: it stands there waiting for a person. A <code>context</code> is a shared bag of environment variables, and you can restrict who and which projects may use it.</p>
<p><code>filters: pipeline.git.branch == "main"</code> is a branch condition: on any other branch only <code>test</code> runs, while <code>build</code>, <code>hold</code> (the approval) and <code>deploy</code> are skipped.</p>
<pre><code class="language-yaml">version: 2.1
jobs:
  test:
    docker:
      - image: node:22-bookworm
    steps:
      - checkout
      - run: ./ci/test.sh
      - run: ./ci/smoke.sh
  build:
    docker:
      - image: node:22-bookworm
    steps:
      - run: echo "dung va day anh"
  deploy:
    docker:
      - image: node:22-bookworm
    steps:
      - run: echo "deploy"
workflows:
  release:
    jobs:
      - test
      - build:
          requires: [test]
          filters: pipeline.git.branch == "main"
      - hold:
          type: approval
          requires: [build]
          filters: pipeline.git.branch == "main"
      - deploy:
          requires: [hold]
          context: production
          filters: pipeline.git.branch == "main"</code></pre>
<p>In repositories already in use you will very often meet another spelling. The fragment below filters by branch in the same way: <code>build</code> runs only on <code>main</code>.</p>
<pre><code class="language-yaml">      - build:
          requires: [test]
          filters:
            branches:
              only: main</code></pre>
<p>Both forms are used to filter branches. The CircleCI configuration reference (read on 9 December 2026) marks the <code>branches</code>/<code>only</code> form as <em>deprecated</em> (discouraged, to be replaced) and recommends the expression form. Be able to read the old form; write new configuration with expressions.</p>

<h4>Buildkite — <code>mau/.buildkite/pipeline.yml</code></h4>
<p>Steps run in parallel unless something separates them. <code>wait</code> is a barrier meaning "wait for all earlier steps". <code>block</code> stops until a person unblocks it. <code>queue</code> picks a group of machines, like a Jenkins label.</p>
<p><code>branches: "main"</code> means the step is added only to builds of the <code>main</code> branch. On any other branch only <code>test</code> runs; <code>build</code>, <code>block</code> (the approval) and <code>deploy</code> are skipped.</p>
<pre><code class="language-yaml">steps:
  - label: "test"
    key: "test"
    command: "./ci/test.sh &amp;&amp; ./ci/smoke.sh"
  - wait
  - label: "build"
    key: "build"
    command: "echo build"
    branches: "main"
  - block: "duyet deploy"
    branches: "main"
  - label: "deploy"
    key: "deploy"
    command: "echo deploy"
    branches: "main"
    agents:
      queue: "deploy"</code></pre>

<h4>Bamboo — <code>mau/bamboo-specs/bamboo.yaml</code></h4>
<p>The hierarchy is plan → stage → job → task. According to the Bamboo Specs documentation, a job without a <code>checkout</code> task gets the repository checkout inserted as its first task. Besides build plans, Bamboo has separate <em>deployment projects</em> for releasing to environments; this skeleton does not use one.</p>
<pre><code class="language-yaml">---
version: 2
plan:
  project-key: LAB
  key: FLOW
  name: LabFlow
stages:
  - Test stage:
    - Test
  - Build stage:
    - Build
  - Deploy stage:
      manual: true
      jobs:
        - Deploy
Test:
  tasks:
    - script:
        - ./ci/test.sh
        - ./ci/smoke.sh
Build:
  tasks:
    - script:
        - echo build
Deploy:
  tasks:
    - script:
        - echo deploy</code></pre>

<h4>TeamCity — <code>mau/.teamcity/settings.kts</code></h4>
<p>The configuration is written in the Kotlin language. This skeleton only shows two chained builds; <strong>the repository declaration (VCS root) is left out</strong>, so it will not run as it stands.</p>
<pre><code class="language-text">import jetbrains.buildServer.configs.kotlin.*
import jetbrains.buildServer.configs.kotlin.buildSteps.script

version = "2026.03"

project {
    buildType(Test)
    buildType(Build)
}

object Test : BuildType({
    name = "test"
    steps { script { scriptContent = "./ci/test.sh" } }
})

object Build : BuildType({
    name = "build"
    steps { script { scriptContent = "echo build" } }
    dependencies { snapshot(Test) {} }
})</code></pre>

<h4>Tekton — <code>mau/k8s/tekton.yaml</code></h4>
<p><code>finally</code> is like Jenkins <code>post { always }</code>: it runs last even if earlier work failed. This skeleton fetches no source code: Tekton does not check out for you, so a team adds a clone Task and a <em>workspace</em> (a shared volume that Tasks use to pass files). Running it also needs a <code>PipelineRun</code>.</p>
<pre><code class="language-yaml">apiVersion: tekton.dev/v1
kind: Pipeline
metadata:
  name: labflow
spec:
  tasks:
    - name: test
      taskSpec:
        steps:
          - name: run
            image: node:22-bookworm
            script: echo test
    - name: build
      runAfter: [test]
      taskSpec:
        steps:
          - name: run
            image: node:22-bookworm
            script: echo build
    - name: deploy
      runAfter: [build]
      taskSpec:
        steps:
          - name: run
            image: node:22-bookworm
            script: echo deploy
  finally:
    - name: report
      taskSpec:
        steps:
          - name: run
            image: node:22-bookworm
            script: echo report</code></pre>

<h4>Argo Workflows — <code>mau/k8s/argo.yaml</code></h4>
<p>A <code>dag</code> is a directed acyclic graph: each task names what it depends on. <code>suspend: {}</code> pauses indefinitely until someone resumes it. <code>generateName</code> gives every submission a new name.</p>
<pre><code class="language-yaml">apiVersion: argoproj.io/v1alpha1
kind: Workflow
metadata:
  generateName: labflow-
spec:
  entrypoint: main
  templates:
    - name: say
      inputs:
        parameters:
          - name: msg
      container:
        image: alpine:3.23
        command: [echo, "{{inputs.parameters.msg}}"]
    - name: approve
      suspend: {}
    - name: main
      dag:
        tasks:
          - name: test
            template: say
            arguments: {parameters: [{name: msg, value: test}]}
          - name: build
            dependencies: [test]
            template: say
            arguments: {parameters: [{name: msg, value: build}]}
          - name: approve
            dependencies: [build]
            template: approve
          - name: deploy
            dependencies: [approve]
            template: say
            arguments: {parameters: [{name: msg, value: deploy}]}</code></pre>

<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no CircleCI, Buildkite, Bamboo, TeamCity, Tekton, Argo or Kubernetes cluster):</strong> the six files follow the official documentation and were only re-read with a YAML library (the five YAML files); the Kotlin file was not checked at all. If you have an account or a test cluster, <strong>prepare first:</strong> commit <code>ci/test.sh</code> and <code>ci/smoke.sh</code> with the executable bit (on Windows use <code>git update-index --chmod=+x</code>); run on the <code>main</code> branch; CircleCI needs a <code>production</code> context, Buildkite needs an agent in the <code>deploy</code> queue. <strong>On your machine you should see:</strong> test runs first, build waits for test, and on the four platforms with a gate (CircleCI, Buildkite, Bamboo, Argo), deploy stays put until you click. <strong>Done when:</strong> you have made that gate block once yourself.</p></div>

<h3>Try it 1: open a strange repository and recognise the platform</h3>
<p>The first job of the first week is finding the pipeline file. Most families are recognised by path. Tekton and Argo files can have any name, so you look at <code>apiVersion</code>. Save as <code>01-nhan-dien.mjs</code> inside <code>b95</code>:</p>
<pre><code class="language-javascript">// Open a strange repo: which platform's pipeline files are there? Usage: node 01-nhan-dien.mjs &lt;folder&gt;
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import yaml from 'js-yaml';

const goc = process.argv[2] ?? 'mau';
function* duyet(d) {
  for (const e of readdirSync(d, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name === '.git') continue;
    const p = join(d, e.name);
    if (e.isDirectory()) yield* duyet(p);
    else yield p;
  }
}

const THEO_DUONG_DAN = [
  ['GitHub Actions', /^&#92;.github&#92;/workflows&#92;/[^/]+&#92;.ya?ml$/],
  ['GitLab CI', /^&#92;.gitlab-ci&#92;.yml$/],
  ['Jenkins', /(^|&#92;/)Jenkinsfile[^/]*$/],
  ['CircleCI', /^&#92;.circleci&#92;/config&#92;.yml$/],
  ['Buildkite', /^&#92;.buildkite&#92;/pipeline&#92;.ya?ml$/],
  ['Bamboo Specs', /^bamboo-specs&#92;/bamboo&#92;.ya?ml$/],
  ['TeamCity', /^&#92;.teamcity&#92;//],
];

for (const tep of [...duyet(goc)].sort()) {
  const ngan = relative(goc, tep);
  let nen = THEO_DUONG_DAN.find(([, re]) =&gt; re.test(ngan))?.[0];
  const laYaml = /&#92;.ya?ml$/.test(tep);
  let tai = [];
  try {
    if (laYaml) tai = yaml.loadAll(readFileSync(tep, 'utf8'));
  } catch {
    // Helm template, custom tag such as !reference, or bad indentation: report and carry on
    console.log(&#96;&#36;{ngan.padEnd(28)} &#36;{nen ?? '?'}  (js-yaml không đọc được)&#96;);
    continue;
  }
  // Kubernetes manifests can have any file name: look at apiVersion
  for (const m of tai) {
    if (String(m?.apiVersion).startsWith('tekton.dev/')) nen = &#96;Tekton (&#36;{m.kind})&#96;;
    if (String(m?.apiVersion).startsWith('argoproj.io/')) nen = m.kind === 'Application' ? 'Argo CD' : &#96;Argo Workflows (&#36;{m.kind})&#96;;
  }
  if (!nen) continue;
  const khoa = laYaml ? &#96;  khoá: &#36;{Object.keys(tai[0] ?? {}).join(', ')}&#96; : '';
  console.log(&#96;&#36;{ngan.padEnd(28)} &#36;{nen.padEnd(26)}&#36;{khoa}&#96;.trimEnd());
}</code></pre>
<pre><code class="language-bash">node 01-nhan-dien.mjs mau</code></pre>
<p>Result on the authoring machine (macOS arm64, Node 26.8.1); "khoá" means top-level keys:</p>
<div class="out">.buildkite/pipeline.yml      Buildkite                   khoá: steps
.circleci/config.yml         CircleCI                    khoá: version, jobs, workflows
.teamcity/settings.kts       TeamCity
bamboo-specs/bamboo.yaml     Bamboo Specs                khoá: version, plan, stages, Test, Build, Deploy
k8s/argo.yaml                Argo Workflows (Workflow)   khoá: apiVersion, kind, metadata, spec
k8s/tekton.yaml              Tekton (Pipeline)           khoá: apiVersion, kind, metadata, spec</div>
<p>Remember two limits. First, a file does not mean it is in use: old repositories often keep a forgotten <code>Jenkinsfile</code>, so check the build history. Second, no file does not mean no pipeline: configuration may be clicked together on the server (Jenkins freestyle, TeamCity, Bamboo, Octopus), and many platforms let you change the file path.</p>

<h3>Try it 2: read the order of a strange pipeline quickly</h3>
<p>This program turns five formats into one shape, then answers three questions: does build wait for test, does deploy wait for test, does a person stand before deploy. It is a <strong>simulation</strong>: it only knows the keys used in the five sample files. It ignores branch conditions, matrices, caches, results passed between jobs and failures. Because it ignores branch conditions, the shape it prints for CircleCI and Buildkite holds only for <code>main</code>; on other branches these two run only <code>test</code>. Its output is in Vietnamese: "chờ" = waits for, "người chặn trước deploy" = a person gates deploy, "có" = yes, "KHÔNG" = no. Save as <code>02-doc-nhanh.mjs</code>:</p>
<pre><code class="language-javascript">// Read 5 formats into one shape: { ten: name, can: [must finish first], cong: waits for a person? }
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import yaml from 'js-yaml';

export const nap = (p) =&gt; yaml.load(readFileSync(p, 'utf8'));

export const DOC = {
  // CircleCI: a job without "requires" starts immediately
  CircleCI: (c) =&gt; c.workflows.release.jobs.map((j) =&gt; {
    const [ten, o] = typeof j === 'string' ? [j, {}] : Object.entries(j)[0];
    return { ten, can: o.requires ?? [], cong: o.type === 'approval' };
  }),
  // Buildkite: steps run in parallel unless "wait" or "block" separates them
  Buildkite: (c) =&gt; {
    const kq = [];
    let rao = [];
    for (const s of c.steps) {
      if (s === 'wait') { rao = kq.map((x) =&gt; x.ten); continue; }
      if (s.block) {
        kq.push({ ten: 'block', can: kq.map((x) =&gt; x.ten), cong: true });
        rao = ['block'];
        continue;
      }
      kq.push({ ten: s.key, can: rao, cong: false });
    }
    return kq;
  },
  // Bamboo: stages run in sequence, jobs inside a stage run in parallel
  Bamboo: (c) =&gt; {
    const kq = [];
    let truoc = [];
    for (const stage of c.stages) {
      const [tenStage, v] = Object.entries(stage)[0];
      const jobs = Array.isArray(v) ? v : v.jobs;
      if (v.manual) {
        kq.push({ ten: &#96;chờ bấm "&#36;{tenStage}"&#96;, can: truoc, cong: true });
        truoc = [kq.at(-1).ten];
      }
      for (const ten of jobs) kq.push({ ten: ten.toLowerCase(), can: truoc, cong: false });
      truoc = jobs.map((t) =&gt; t.toLowerCase());
    }
    return kq;
  },
  // Argo Workflows: DAG from "dependencies"; a "suspend" template is a pause
  Argo: (c) =&gt; {
    const mau = Object.fromEntries(c.spec.templates.map((t) =&gt; [t.name, t]));
    return mau[c.spec.entrypoint].dag.tasks.map((t) =&gt;
      ({ ten: t.name, can: t.dependencies ?? [], cong: Boolean(mau[t.template].suspend) }));
  },
  // Tekton: "runAfter"; the "finally" group runs after everything
  Tekton: (c) =&gt; [
    ...c.spec.tasks.map((t) =&gt; ({ ten: t.name, can: t.runAfter ?? [], cong: false })),
    ...(c.spec.finally ?? []).map((t) =&gt; ({ ten: t.name, can: c.spec.tasks.map((x) =&gt; x.name), cong: false })),
  ],
};

export const TEP = {
  CircleCI: '.circleci/config.yml',
  Buildkite: '.buildkite/pipeline.yml',
  Bamboo: 'bamboo-specs/bamboo.yaml',
  Argo: 'k8s/argo.yaml',
  Tekton: 'k8s/tekton.yaml',
};

// split into waves: a job joins a wave once everything it needs has finished
export function cacDot(viec) {
  const xong = new Set();
  const dot = [];
  let con = viec;
  while (con.length) {
    const lo = con.filter((v) =&gt; v.can.every((c) =&gt; xong.has(c)));
    if (!lo.length) throw new Error(&#96;phụ thuộc vòng hoặc sai tên: &#36;{con.map((v) =&gt; v.ten)}&#96;);
    dot.push(lo);
    lo.forEach((v) =&gt; xong.add(v.ten));
    con = con.filter((v) =&gt; !lo.includes(v));
  }
  return dot;
}

// everything before a job, walking back along "can"
function toTien(viec, ten, thay = new Set()) {
  for (const c of viec.find((v) =&gt; v.ten === ten).can) {
    if (!thay.has(c)) toTien(viec, c, thay.add(c));
  }
  return thay;
}

export function baCau(viec) {
  const truocBuild = toTien(viec, 'build');
  const truocDeploy = toTien(viec, 'deploy');
  const co = (dung) =&gt; (dung ? 'có' : 'KHÔNG');
  return &#96;build chờ test: &#36;{co(truocBuild.has('test'))} · deploy chờ test: &#36;{co(truocDeploy.has('test'))}&#96;
    + &#96; · người chặn trước deploy: &#36;{co(viec.some((v) =&gt; v.cong &amp;&amp; truocDeploy.has(v.ten)))}&#96;;
}

export const veDot = (viec) =&gt; cacDot(viec)
  .map((lo) =&gt; lo.map((v) =&gt; (v.cong ? &#96;⏸ &#36;{v.ten}&#96; : v.ten)).join(' + '))
  .join(' → ');

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const goc = process.argv[2] ?? 'mau';
  console.log('MÔ PHỎNG (không phải công cụ CI thật) — quy tắc thứ tự theo tài liệu từng nền; "+" = song song');
  for (const [nen, doc] of Object.entries(DOC)) {
    const viec = doc(nap(&#96;&#36;{goc}/&#36;{TEP[nen]}&#96;));
    console.log(&#96;&#92;n[&#36;{nen}] &#36;{veDot(viec)}&#96;);
    console.log(&#96;  &#36;{baCau(viec)}&#96;);
  }
}</code></pre>
<pre><code class="language-bash">node 02-doc-nhanh.mjs mau</code></pre>
<div class="out">MÔ PHỎNG (không phải công cụ CI thật) — quy tắc thứ tự theo tài liệu từng nền; "+" = song song

[CircleCI] test → build → ⏸ hold → deploy
  build chờ test: có · deploy chờ test: có · người chặn trước deploy: có

[Buildkite] test → build → ⏸ block → deploy
  build chờ test: có · deploy chờ test: có · người chặn trước deploy: có

[Bamboo] test → build → ⏸ chờ bấm "Deploy stage" → deploy
  build chờ test: có · deploy chờ test: có · người chặn trước deploy: có

[Argo] test → build → ⏸ approve → deploy
  build chờ test: có · deploy chờ test: có · người chặn trước deploy: có

[Tekton] test → build → deploy → report
  build chờ test: có · deploy chờ test: có · người chặn trước deploy: KHÔNG</div>
<p>Four platforms give the same shape. Tekton differs: nothing there waits for a person. If the client requires approval, the team must install an extra component or move deployment behind a manual trigger elsewhere. Ask about that early.</p>

<h3>Try it 3: delete one line and see what breaks</h3>
<p>Reading a strange pipeline well means spotting which line is "holding the door". Save as <code>03-lam-hong.mjs</code>. It edits only in memory; your files stay unchanged:</p>
<pre><code class="language-javascript">// Remove exactly ONE line per file (in memory, originals untouched), then ask the three questions again
import { DOC, TEP, nap, veDot, baCau } from './02-doc-nhanh.mjs';

const goc = process.argv[2] ?? 'mau';
const PHA = {
  CircleCI: ['xoá "requires" của deploy', (c) =&gt; { delete c.workflows.release.jobs.at(-1).deploy.requires; }],
  Buildkite: ['xoá dòng "- wait"', (c) =&gt; { c.steps = c.steps.filter((s) =&gt; s !== 'wait'); }],
  Bamboo: ['xoá "manual: true"', (c) =&gt; { delete c.stages[2]['Deploy stage'].manual; }],
  Argo: ['deploy phụ thuộc build thay vì approve', (c) =&gt; { c.spec.templates[2].dag.tasks[3].dependencies = ['build']; }],
  Tekton: ['xoá "runAfter" của build', (c) =&gt; { delete c.spec.tasks[1].runAfter; }],
};

console.log('MÔ PHỎNG (không phải công cụ CI thật) — cùng quy tắc với 02');
for (const [nen, [moTa, pha]] of Object.entries(PHA)) {
  const cauHinh = nap(&#96;&#36;{goc}/&#36;{TEP[nen]}&#96;);
  pha(cauHinh);
  const viec = DOC[nen](cauHinh);
  console.log(&#96;&#92;n[&#36;{nen}] &#36;{moTa}&#96;);
  console.log(&#96;  &#36;{veDot(viec)}&#96;);
  console.log(&#96;  &#36;{baCau(viec)}&#96;);
}</code></pre>
<pre><code class="language-bash">node 03-lam-hong.mjs mau</code></pre>
<div class="out">MÔ PHỎNG (không phải công cụ CI thật) — cùng quy tắc với 02

[CircleCI] xoá "requires" của deploy
  test + deploy → build → ⏸ hold
  build chờ test: có · deploy chờ test: KHÔNG · người chặn trước deploy: KHÔNG

[Buildkite] xoá dòng "- wait"
  test + build → ⏸ block → deploy
  build chờ test: KHÔNG · deploy chờ test: có · người chặn trước deploy: có

[Bamboo] xoá "manual: true"
  test → build → deploy
  build chờ test: có · deploy chờ test: có · người chặn trước deploy: KHÔNG

[Argo] deploy phụ thuộc build thay vì approve
  test → build → ⏸ approve + deploy
  build chờ test: có · deploy chờ test: có · người chặn trước deploy: KHÔNG

[Tekton] xoá "runAfter" của build
  test + build → deploy → report
  build chờ test: KHÔNG · deploy chờ test: KHÔNG · người chặn trước deploy: KHÔNG</div>
<p>None of these cases is a syntax error. The configuration stays valid, it just does something else:</p>
<ul>
<li><strong>CircleCI:</strong> a job that loses <code>requires</code> starts immediately, alongside test.</li>
<li><strong>Buildkite:</strong> without <code>wait</code>, the image is built and pushed before test finishes. Deploy still sits behind <code>block</code>, so a quick look suggests all is well.</li>
<li><strong>Bamboo:</strong> without <code>manual: true</code>, deploy goes straight through.</li>
<li><strong>Argo:</strong> one dependency name changes; the approval step still shows on screen but deploy no longer waits for it.</li>
<li><strong>Tekton:</strong> without <code>runAfter</code> on build, both build and deploy escape the test.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — "the pipeline shows an approval step, so production is protected".</strong> In the Argo case above the approval step is still there; nothing depends on it. Avoid it: trace dependencies <em>backwards from deploy</em>, and verify for real once that deploy stays still when nobody has clicked.</p></div>

<h3>SaaS, self-hosted, or running on Kubernetes?</h3>
<p>Split it into two parts: the <strong>control plane</strong> (the coordinator: queue, web interface, history) and <strong>where jobs run</strong>. Where the taxi dispatch office sits and where the cars park are two different questions.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Fully SaaS</span><span class="lz-v">The vendor runs the coordinator and supplies machines: CircleCI Cloud, Octopus Cloud, Buildkite with hosted agents.</span></div>
<div class="lz-layer"><span class="lz-k">Hybrid</span><span class="lz-v">The vendor coordinates, your machines do the work: Buildkite with self-managed agents, CircleCI self-hosted runners.</span></div>
<div class="lz-layer"><span class="lz-k">Self-hosted</span><span class="lz-v">You maintain both: TeamCity On-Premises, Bamboo Data Center, Octopus Server, CircleCI Server (inside your own Kubernetes cluster), Jenkins.</span></div>
<div class="lz-layer"><span class="lz-k">Born for Kubernetes</span><span class="lz-v">The engine is an extension of the cluster: Tekton, Argo Workflows. You look after the cluster, permissions, storage and logs.</span></div>
</div>
<table><thead><tr><th>The client's question</th><th>SaaS</th><th>Hybrid</th><th>Self-hosted / in-cluster</th></tr></thead><tbody>
<tr><td>Who patches the coordinator?</td><td>Vendor</td><td>Vendor</td><td>You</td></tr>
<tr><td>Where is the code checked out?</td><td>Vendor machines</td><td>Your machines</td><td>Your machines</td></tr>
<tr><td>Can it reach machines on a closed network?</td><td>Hard; a path must be opened</td><td>Yes, the agent calls out or already sits inside</td><td>Yes</td></tr>
<tr><td>Who is on call when the queue jams?</td><td>The vendor, while you wait</td><td>Shared</td><td>You</td></tr>
</tbody></table>
<p>For TeamCity this lesson only read the On-Premises documentation; if a project uses a JetBrains-hosted edition, check the official pages. The table is a way of thinking, not a promise made by any product. "Hybrid" does not by itself mean secrets never leave the company: that depends on whether you store them in the coordinator or on your own machines. Cost and choice were discussed in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-4-bang-doi-chieu">lesson 9.4</a>.</p>
<p><strong>What if the project uses Bamboo?</strong> On 8 September 2025 Atlassian announced the sunset of its Data Center products: new subscriptions stopped for new customers on 30 March 2026, existing customers can buy new licences until 30 March 2028, and end of life is 28 March 2029. The Bamboo Data Center documentation pages also carry the line "support ends on March 28, 2029". Check the official page for any client's specific terms. For you, a Bamboo project is likely to have <em>migration</em> work ahead, and the porting skill from this chapter applies directly.</p>

<h3>CI is not CD: a tool that only releases</h3>
<p>The Octopus documentation says: <em>"Octopus assumes you already have a CI system up and running"</em>. The CI machine builds a package; Octopus takes it, creates a <strong>release</strong> (the packages and configuration for one version), then moves that same bundle through <strong>environments</strong>. A <strong>lifecycle</strong> sets the promotion path: phases in sequence, and an earlier phase must succeed before moving on.</p>
<p>Think of a central kitchen (CI) cooking one batch and labelling it with a lot number. Delivery (CD) takes <em>that exact lot</em> to the tasting counter and only then to customers. Nobody cooks again at each counter.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">CI</span><span class="lz-t">Build once</span><span class="lz-d">Test, build, scan, push a versioned package.</span></div>
<div class="lz-step"><span class="lz-k">CD</span><span class="lz-t">Create a release</span><span class="lz-d">Freeze which package and which process.</span></div>
<div class="lz-step"><span class="lz-k">CD</span><span class="lz-t">dev</span><span class="lz-d">Deployed automatically.</span></div>
<div class="lz-step"><span class="lz-k">CD</span><span class="lz-t">staging</span><span class="lz-d">Same release, different environment settings.</span></div>
<div class="lz-step"><span class="lz-k">CD</span><span class="lz-t">production</span><span class="lz-d">A person approves first; to roll back, deploy the older release again.</span></div>
</div>

<h3>Try it 4: why "build once" matters</h3>
<p>Save as <code>04-thang-cap.mjs</code>:</p>
<pre><code class="language-javascript">// "Build once, move through environments" and the promotion rule dev → staging → production
import { createHash } from 'node:crypto';

const bam = (s) =&gt; createHash('sha256').update(s).digest('hex').slice(0, 12);
let lanDung = 0;
// pretend: each rebuild may produce different bytes (timestamps, newer base image or libraries)
const dung = (commit) =&gt; &#96;&#36;{commit}|lan-dung-&#36;{++lanDung}&#96;;
const MOI_TRUONG = ['dev', 'staging', 'production'];

console.log('MÔ PHỎNG (không phải Octopus Deploy thật) — luật theo octopus.com/docs/releases/lifecycles');
console.log('&#92;nCách A: mỗi môi trường tự dựng lại từ commit a1b2c3d');
for (const mt of MOI_TRUONG) console.log(&#96;  &#36;{mt.padEnd(11)} gói &#36;{bam(dung('a1b2c3d'))}&#96;);

console.log('&#92;nCách B: dựng MỘT lần, đóng thành bản phát hành 1.4.0');
const banPhatHanh = { so: '1.4.0', goi: bam(dung('a1b2c3d')) };
const daQua = new Set();
function trienKhai(mt) {
  const thieu = MOI_TRUONG.slice(0, MOI_TRUONG.indexOf(mt)).filter((x) =&gt; !daQua.has(x));
  if (thieu.length) return console.log(&#96;  &#36;{mt.padEnd(11)} TỪ CHỐI: bản &#36;{banPhatHanh.so} chưa qua &#36;{thieu.join(', ')}&#96;);
  daQua.add(mt);
  console.log(&#96;  &#36;{mt.padEnd(11)} gói &#36;{banPhatHanh.goi}  (bản &#36;{banPhatHanh.so})&#96;);
}
['dev', 'production', 'staging', 'production'].forEach(trienKhai);</code></pre>
<pre><code class="language-bash">node 04-thang-cap.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Octopus Deploy thật) — luật theo octopus.com/docs/releases/lifecycles

Cách A: mỗi môi trường tự dựng lại từ commit a1b2c3d
  dev         gói 71454b857a6a
  staging     gói 6f987c586a3e
  production  gói a669ae378e7e

Cách B: dựng MỘT lần, đóng thành bản phát hành 1.4.0
  dev         gói 8f305fe09c58  (bản 1.4.0)
  production  TỪ CHỐI: bản 1.4.0 chưa qua staging
  staging     gói 8f305fe09c58  (bản 1.4.0)
  production  gói 8f305fe09c58  (bản 1.4.0)</div>
<p>In approach A, one commit gives three environments three packages with different hashes. The simulation deliberately makes every build produce different bytes; in real life that <em>can</em> happen because of timestamps, base images or libraries changing between builds. So what you tested on staging is not necessarily what runs in production. Approach B keeps one hash from start to end, and production is refused ("TỪ CHỐI") when the version has not passed staging.</p>
<p>Do not confuse the two "Argos". <strong>Argo Workflows</strong> runs a chain of jobs and then finishes. <strong>Argo CD</strong> is a <em>GitOps</em> (Git is the source of truth) delivery tool: it keeps pulling the Kubernetes cluster back to match the files in Git. It will be taught in depth in the <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-2-gitops">GitOps lesson of the Kubernetes course</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — writing "used Argo" on your CV without knowing which Argo.</strong> One interview question exposes it. Avoid it: write the full name and be able to say in one sentence what it does.</p></div>

<h3>The attacker's view: the CI platform holds your keys</h3>
<p>CircleCI published its incident report on 12 January 2023. According to the report, on 16 December 2022 malware on a CircleCI engineer's laptop stole a single sign-on (SSO) session that had already passed two-factor authentication. The attacker reached part of the production systems and took customers' environment variables, tokens and keys. The data was encrypted at rest, but the decryption keys were pulled from a running process. CircleCI told customers to <strong>rotate all secrets</strong>.</p>
<p>The lesson is not specific to CircleCI. Any place that stores CI secrets is a target. Defences:</p>
<ul>
<li>Prefer short-lived tokens issued per run (OIDC, covered in <a href="/courses/github-actions/learn?lessonSlug=ga-6-3-oidc">lesson 6.3 of the GitHub Actions course</a>) over keys that live forever.</li>
<li>Give secrets only to the job and branch that need them. For CircleCI contexts the documentation is explicit: restricting the approval job does <em>not</em> limit who can approve; put the restriction on the downstream job that actually uses the secret.</li>
<li>Keep a <strong>list of secrets</strong>: its name, what it opens, who can rotate it. On a bad day nobody wants to go searching.</li>
</ul>

<h3>How companies do it</h3>
<p>The tool has usually been chosen already. Pipeline files live in the repository and are reviewed like code; settings still clicked on the server are gradually moved into code. Production deploys have an approver and a record of who clicked. Interns are often asked to "find out why the build is red", "add a scan step", or "list what the old pipelines do so we can migrate". The quick-reading sheet below is worth filling in on day one and sending to your mentor:</p>
<pre><code class="language-text">UNFAMILIAR PIPELINE SHEET — repository: ________
1. Platform and config files : (is anything still clicked on the server?)
2. Triggers                  : (push, PR, schedule, release, manual)
3. Where it runs             : (vendor / company machine / pod; who patches)
4. Order                     : (draw it; mark parallel parts)
5. Package produced          : (name, version; how many times built)
6. Secrets                   : (names, which job gets them; NEVER the values)
7. Before production         : (who approves; have you seen it really block)
8. Rollback                  : (what to click, how long, who knows how)
Not understood, need to ask  :</code></pre>
<div class="callout danger"><p><strong>On a real system, do not "click to see what happens".</strong> A re-run or approve button may push an old version to production. Read, draw and ask first.</p></div>

<h3>What if…?</h3>
<ul>
<li><strong>What if code is built with GitHub Actions but released with Octopus?</strong> That is normal. The last CI step pushes the package and creates the release. Ask which side sets the version number.</li>
<li><strong>What if two tools deploy to the same target?</strong> Stop and report it. cuongthai.com once had two automatic deploy processes racing: on 3 July 2026 the feed returned error 500 because the database schema lagged behind the new image.</li>
<li><strong>What if the client asks how long moving from tool A to tool B takes?</strong> Do not guess. Fill in the sheet for every pipeline first and count what the new side does not provide.</li>
<li><strong>What if you meet an eighth tool?</strong> The same five questions. Azure Pipelines will be taught in depth in the <a href="/courses/azure-devops">Azure DevOps course</a>.</li>
</ul>

<h3>What about cuongthai.com — and when you do NOT need this</h3>
<p>cuongthai.com: GitHub Actions runs lint and typecheck, images are built on the home machine, and the VPS pulls and swaps them with <code>deploy-nha.sh</code>. One person, one VPS: it <strong>does not need</strong> any of these seven tools. Setting up Tekton or Argo would also bring a whole Kubernetes cluster to maintain.</p>
<p>The idea that "a release is a frozen thing" is useful right away, though. On 23 September 2026 the deploy script pushed the <code>HEAD</code> that existed <em>at push time</em> rather than the deployed commit, so 26 undeployed commits reached GitHub. The fix was to pin the SHA at the start: exactly the "one release, one unchanging identifier" idea. A release tool pays off when there are several environments, several customers, several people allowed to click, and you must answer "which version is where".</p>

<h3>The interviewer will ask</h3>
<p><strong>1. (Intern/Fresher) "The project uses a tool you have never used. What do you do in week one?"</strong> Model answer: find the configuration, answer the five questions (trigger, machines, order, secrets, gates), map them to a platform I know, read the logs of recent runs, then ask about the gaps. Follow-up: "Why not read the documentation cover to cover?" Because I need the project's pipeline first; I read documentation by question. Common mistake: "I will take a course before touching it".</p>
<p><strong>2. (Intern/Fresher) "How do CI and CD differ? Where does Octopus sit?"</strong> Model answer: CI builds and tests every change; CD moves the built version through environments; Octopus takes over after the CI machine. Follow-up: "Why not rebuild for production?" Because what runs must be what was tested. Common mistake: treating CD as "one more scp command at the end".</p>
<p><strong>3. (1–2 years) "Is SaaS CI with self-hosted agents safer than hosting everything?"</strong> Model answer: it depends on what must be protected. Code runs on our machines, but the vendor's coordinator still decides which commands they run and may hold secrets. Follow-up: "And if the vendor is breached?" Rotate secrets, check logs, use short-lived tokens, limit the agent's permissions. Common mistake: "the agent is inside our network, so it is safe".</p>
<p><strong>4. (3+ years) "The team is on Bamboo Data Center. How do you plan the migration?"</strong> Model answer: inventory plans and deployment projects, find what the new platform lacks, choose by constraints, port one representative plan, write acceptance checks including deliberately broken cases, run builds in parallel while only one side may deploy. Follow-up: "What about build history and permissions?" Decide them separately: what is archived, what is rebuilt. Common mistake: thinking migration is only translating syntax.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Create folder <code>b95</code>, copy the files under <code>mau/</code> and run <code>01-nhan-dien.mjs</code>. Then run it on a real repository of yours.</li>
<li>Run <code>02-doc-nhanh.mjs</code>. Before looking at the output, draw the order of the Buildkite file on paper.</li>
<li>In <code>mau/.circleci/config.yml</code>, change the deploy job's <code>requires: [hold]</code> to <code>requires: [build]</code>. Predict the three answers, run <code>02</code>, compare, then restore the file.</li>
<li>Fill in the "unfamiliar pipeline sheet" for one of the six sample files.</li>
</ol><p><strong>Done when:</strong> step 1 lists all six sample files; in step 3 the CircleCI line shows <code>⏸ hold + deploy</code> and the last answer (a person gates deploy) is <code>KHÔNG</code>; the sheet in step 4 has all eight items, with anything you cannot read written down as a question.</p></div>
<p>The lab for the whole chapter is in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-5-lab">lesson 9.6</a>.</p>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Control plane</span><span class="v">The part that keeps the queue and interface and decides which machine runs what.</span></div>
<div class="kv"><span class="k">Hybrid model</span><span class="v">The vendor runs the coordinator, you run the machines that execute jobs.</span></div>
<div class="kv"><span class="k">CRD (Custom Resource Definition)</span><span class="v">A way to add a new object type to Kubernetes.</span></div>
<div class="kv"><span class="k">DAG (directed acyclic graph)</span><span class="v">Each task names what it waits for; no circular waiting.</span></div>
<div class="kv"><span class="k">Release</span><span class="v">A frozen bundle of packages and configuration for one version.</span></div>
<div class="kv"><span class="k">Lifecycle</span><span class="v">The rule for which environments a release must pass first.</span></div>
<div class="kv"><span class="k">GitOps</span><span class="v">A tool keeps pulling the system back to match the files in Git.</span></div>
<div class="kv"><span class="k">Context</span><span class="v">CircleCI's way to share and restrict environment variables.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>With a new tool, look for five things: configuration, trigger, place of execution, order, secrets and gates.</li>
<li>CircleCI, TeamCity, Bamboo and Buildkite are CI/CD platforms; Tekton and Argo Workflows run work as pods on Kubernetes; Octopus starts after CI.</li>
<li>Ask two separate questions: where is the coordinator, and where do jobs run.</li>
<li>Removing or changing one dependency line can open the door to production while the configuration stays valid.</li>
<li>Build once and move the same package through the environments.</li>
<li>Wherever CI secrets are stored is a target; use short-lived tokens and know how to rotate everything.</li>
</ul>

<a class="link-card" href="https://circleci.com/docs/reference/configuration-reference/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">CircleCI — Configuration reference</span><span class="lc-sub">Every key of .circleci/config.yml.</span></span>
</a>
<a class="link-card" href="https://buildkite.com/docs/pipelines/configure/defining-steps" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Buildkite — Defining steps</span><span class="lc-sub">command, wait, block and how pipeline.yml is loaded.</span></span>
</a>
<a class="link-card" href="https://www.jetbrains.com/help/teamcity/kotlin-dsl.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">TeamCity — Kotlin DSL</span><span class="lc-sub">Configuration as code in the .teamcity folder.</span></span>
</a>
<a class="link-card" href="https://confluence.atlassian.com/bamboo/bamboo-yaml-specs-938844479.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Bamboo YAML Specs</span><span class="lc-sub">Plan, stage, job and task in YAML.</span></span>
</a>
<a class="link-card" href="https://www.atlassian.com/blog/announcements/atlassian-ascend" target="_blank" rel="noopener">
  <span class="lc-ico">📅</span>
  <span class="lc-body"><span class="lc-title">Atlassian — Data Center sunset announcement (8 September 2025)</span><span class="lc-sub">The dates; read before advising a client on Bamboo.</span></span>
</a>
<a class="link-card" href="https://tekton.dev/docs/pipelines/pipelines/" target="_blank" rel="noopener">
  <span class="lc-ico">☸️</span>
  <span class="lc-body"><span class="lc-title">Tekton — Pipelines</span><span class="lc-sub">tasks, runAfter, finally, workspaces.</span></span>
</a>
<a class="link-card" href="https://argo-workflows.readthedocs.io/en/latest/walk-through/dag/" target="_blank" rel="noopener">
  <span class="lc-ico">☸️</span>
  <span class="lc-body"><span class="lc-title">Argo Workflows — DAG</span><span class="lc-sub">The official dependency graph example.</span></span>
</a>
<a class="link-card" href="https://octopus.com/docs/releases/lifecycles" target="_blank" rel="noopener">
  <span class="lc-ico">🐙</span>
  <span class="lc-body"><span class="lc-title">Octopus Deploy — Lifecycles</span><span class="lc-sub">How releases are promoted between environments.</span></span>
</a>
<a class="link-card" href="https://circleci.com/blog/jan-4-2023-incident-report/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">CircleCI — incident report for 4 January 2023</span><span class="lc-sub">Timeline and the actions customers had to take.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.5 · Các nền CI/CD khác</span>
<h2>Gặp công cụ lạ thì tìm lại năm thứ bạn đã biết, đừng học lại từ đầu</h2>
<p class="lead">Tuần đầu thực tập, dự án có thể dùng CircleCI, TeamCity, Bamboo, Buildkite, Tekton, Argo Workflows hay Octopus Deploy. Bài này không biến bạn thành chuyên gia của bảy công cụ. Nó giúp bạn mở một repo lạ và nói được: pipeline nằm đâu, chạy gì trước, chạy ở máy nào, ai chặn trước production.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-0-2-bon-tang">bài 0.2 khoá GitHub Actions</a>: một pipeline gồm workflow, job, bước và runner (máy nhận việc). Cửa duyệt đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-9-4-moi-truong">bài 9.4 khoá đó</a>. Bài này chỉ đối chiếu xem công cụ mới gọi các thứ ấy là gì và chỗ nào chúng hành xử khác.</p></div>

<h3>Liên tưởng: đổi hãng xe, vẫn là vô lăng, phanh, đèn</h3>
<p>Người đã biết lái xe, ngồi vào xe hãng khác, không học lái lại. Họ tìm: nút đề ở đâu, cần số kiểu gì, phanh tay chỗ nào. Pipeline cũng vậy. Công cụ nào cũng phải trả lời năm câu dưới đây, chỉ khác tên gọi.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Câu 1</span><span class="lz-t">Cấu hình nằm đâu?</span><span class="lz-d">Tệp trong repo, tệp YAML của Kubernetes, hay chỉ nằm trên máy chủ công cụ.</span></div>
<div class="lz-step"><span class="lz-k">Câu 2</span><span class="lz-t">Cái gì kích hoạt?</span><span class="lz-d">Push, pull request, lịch, một bản phát hành mới, hay người bấm.</span></div>
<div class="lz-step"><span class="lz-k">Câu 3</span><span class="lz-t">Chạy ở đâu?</span><span class="lz-d">Máy của hãng, máy của công ty, hay một pod (nhóm container nhỏ nhất mà Kubernetes chạy).</span></div>
<div class="lz-step"><span class="lz-k">Câu 4</span><span class="lz-t">Thứ tự nào?</span><span class="lz-d">Việc nào chờ việc nào, việc nào chạy song song.</span></div>
<div class="lz-step"><span class="lz-k">Câu 5</span><span class="lz-t">Chìa khoá và cửa chặn?</span><span class="lz-d">Bí mật lấy từ đâu, ai được bấm cho bản lên production.</span></div>
</div>

<h3>Bản đồ bảy công cụ: ba loại việc khác nhau</h3>
<p>Trước khi so, phải xếp đúng loại. <strong>CI</strong> (Continuous Integration, tích hợp liên tục) là gộp mã thường xuyên và tự động build, test. <strong>CD</strong> (Continuous Delivery/Deployment, phát hành/triển khai liên tục) là đưa bản đã build tới các môi trường. Có công cụ làm cả hai, có công cụ chỉ làm một nửa.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">A</span><div class="lz-nbody"><div class="lz-ntitle">Nền CI/CD: CircleCI, TeamCity, Bamboo, Buildkite</div><div class="lz-nsub">Cùng họ với GitHub Actions, Jenkins, GitLab CI: lấy mã, build, test, có thể deploy.</div></div></div>
<div class="lz-node"><span class="lz-badge">B</span><div class="lz-nbody"><div class="lz-ntitle">Bộ máy chạy luồng việc trên Kubernetes: Tekton, Argo Workflows</div><div class="lz-nsub">Mỗi việc là một pod. Tekton nhắm vào CI/CD; Argo Workflows chạy mọi loại việc dạng đồ thị (dữ liệu, học máy, build).</div></div></div>
<div class="lz-node"><span class="lz-badge">C</span><div class="lz-nbody"><div class="lz-ntitle">Công cụ phát hành: Octopus Deploy</div><div class="lz-nsub">Bắt đầu sau khi máy CI đã build xong: quản lý bản phát hành, môi trường, người duyệt.</div></div></div>
</div>
<p>Vài mốc đáng biết khi đọc tin tuyển dụng (đọc ngày 09/12/2026): trang CNCF (Cloud Native Computing Foundation, quỹ giữ nhiều dự án quanh Kubernetes) ghi Argo ở mức <em>graduated</em> (trưởng thành) từ 06/12/2022, và Tekton được nhận ở mức <em>incubating</em> (đang ươm) ngày 13/03/2026. Một vài trang tài liệu cũ của Tekton vẫn ghi nó thuộc CD Foundation.</p>

<h3>Bảng đối chiếu 1: bốn nền CI/CD so với ba nền đã học</h3>
<p>Dấu "—" (chỉ còn ở ô "Dùng chung" của Bamboo) nghĩa là bài này chưa đọc được trang chính thức đủ chắc cho ô đó; đừng đoán, hãy hỏi đội.</p>
<table><thead><tr><th>Khái niệm</th><th>GitHub Actions · Jenkins · GitLab CI</th><th>CircleCI</th><th>TeamCity</th><th>Bamboo</th><th>Buildkite</th></tr></thead><tbody>
<tr><td>Tệp trong repo</td><td><code>.github/workflows/</code> · <code>Jenkinsfile</code> · <code>.gitlab-ci.yml</code></td><td><code>.circleci/config.yml</code></td><td><code>.teamcity/settings.kts</code> (Kotlin)</td><td><code>bamboo-specs/bamboo.yaml</code> hoặc Java</td><td><code>.buildkite/pipeline.yml</code></td></tr>
<tr><td>Đơn vị việc</td><td>job · stage · job</td><td>job</td><td>build configuration</td><td>plan → stage → job → task</td><td>step</td></tr>
<tr><td>Thứ tự</td><td><code>needs</code> · stages · <code>stages</code>/<code>needs</code></td><td><code>requires</code></td><td>snapshot dependency (xâu thành build chain)</td><td>stage nối tiếp</td><td><code>wait</code>, <code>depends_on</code></td></tr>
<tr><td>Máy chạy</td><td>runner · agent · runner</td><td>executor, self-hosted runner</td><td>build agent</td><td>agent + <code>requirements</code></td><td>agent + <code>queue</code></td></tr>
<tr><td>Chờ người</td><td>environment · <code>input</code> · <code>when: manual</code></td><td>job <code>type: approval</code></td><td>build feature (tính năng gắn thêm vào build) <code>Build Approval</code></td><td>stage <code>manual: true</code></td><td><code>block</code></td></tr>
<tr><td>Dùng chung</td><td>reusable workflow · shared library · <code>include</code></td><td>orb</td><td>build configuration template (Kotlin DSL: <code>Template</code>)</td><td>—</td><td>plugin</td></tr>
</tbody></table>
<p>Ba từ lạ: <strong>orb</strong> là gói cấu hình CircleCI đóng sẵn để dùng lại. <strong>Snapshot dependency</strong> là "build B chờ build A, và cả hai dùng cùng một ảnh chụp mã nguồn". <strong>Build chain</strong> là chuỗi các build nối nhau bằng phụ thuộc đó.</p>
<p>Hai ô của TeamCity: <strong>Build Approval</strong> giữ build lại, chưa cho bắt đầu, tới khi người hoặc nhóm được chỉ định duyệt; quá hạn chờ thì build bị huỷ. <strong>Build configuration template</strong> (mẫu cấu hình build) là bộ thiết lập chung cho nhiều build configuration: sửa ở mẫu thì các build gắn với mẫu đổi theo.</p>
<p>Hai từ ở hàng "Máy chạy": <strong>executor</strong> của CircleCI là loại môi trường chạy job, ví dụ <code>docker</code> (trong container), <code>machine</code> (máy ảo), <code>macos</code>. <strong>Requirements</strong> của Bamboo là điều kiện agent phải đáp ứng mới được nhận job. Ví dụ job cần Docker thì chỉ agent có khai khả năng (capability) Docker mới nhận được.</p>

<h3>Bảng đối chiếu 2: Tekton, Argo Workflows, Octopus Deploy</h3>
<table><thead><tr><th>Khái niệm</th><th>Tekton</th><th>Argo Workflows</th><th>Octopus Deploy</th></tr></thead><tbody>
<tr><td>Cấu hình</td><td>Tài nguyên Kubernetes: <code>Task</code>, <code>Pipeline</code>, <code>PipelineRun</code></td><td>Tài nguyên <code>Workflow</code></td><td>Project và deployment process trên máy chủ Octopus; có thể lưu vào Git</td></tr>
<tr><td>Đơn vị việc</td><td>step trong Task; Task trong Pipeline</td><td>template; task trong <code>dag</code></td><td>step trong deployment process</td></tr>
<tr><td>Thứ tự</td><td><code>runAfter</code>, <code>finally</code></td><td><code>dependencies</code></td><td>thứ tự bước; <em>lifecycle</em> giữa các môi trường</td></tr>
<tr><td>Chạy ở đâu</td><td>mỗi Task là một pod</td><td>pod trên cụm</td><td>deployment target: cài Tentacle, hoặc Linux qua SSH</td></tr>
<tr><td>Chờ người</td><td>Không thấy cửa duyệt dựng sẵn ở trang đã đọc (có thành phần cài thêm Manual Approval Gate)</td><td>template <code>suspend</code></td><td>bước "Manual Intervention Required"</td></tr>
<tr><td>Kích hoạt</td><td>tạo <code>PipelineRun</code>; Tekton Triggers nhận sự kiện</td><td>gửi một <code>Workflow</code> lên cụm; <code>CronWorkflow</code> cho lịch; sự kiện thường qua Argo Events (dự án riêng)</td><td>tạo release, thường do bước cuối của CI</td></tr>
</tbody></table>
<p><strong>CRD</strong> (Custom Resource Definition) là cách "dạy" Kubernetes một loại đối tượng mới, ví dụ <code>Pipeline</code> hay <code>Workflow</code>. <strong>Tentacle</strong> là chương trình nhỏ (agent) của Octopus cài trên máy đích. Kubernetes sẽ học kỹ ở <a href="/courses/kubernetes">khoá Kubernetes</a>; agent chạy trên cụm đã gặp ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-2-k8s-agent">bài 3.2</a>.</p>

<h3>Cùng một khung LabFlow, viết bằng sáu cú pháp</h3>
<p>Dưới đây là <em>khung xương</em>: test → build → (người duyệt) → deploy. Hai ngoại lệ: <strong>TeamCity chỉ minh hoạ hai build nối nhau, chưa có duyệt/deploy; Tekton không có cửa duyệt</strong>. Build và deploy chỉ <code>echo</code> để bạn nhìn rõ hình dạng; ở Tekton và Argo, test cũng chỉ <code>echo</code>. Còn test của CircleCI, Buildkite, Bamboo gọi <code>./ci/test.sh</code> và <code>./ci/smoke.sh</code> (TeamCity chỉ gọi <code>test.sh</code>). Hai script thật lấy từ pipeline đầy đủ ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-1-ban-goc">bài 9.1</a> và phải có trong repo, nếu không test đỏ và build, deploy không bao giờ tới lượt. Để thử riêng khung này, các lệnh dưới tạo hai script giả luôn thành công (<code>exit 0</code>), có quyền chạy. Tạo thư mục làm việc (cần lab dựng ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a>):</p>
<pre><code class="language-bash">cd jgc-lab
mkdir -p b95/mau/.circleci b95/mau/.buildkite b95/mau/bamboo-specs b95/mau/.teamcity b95/mau/k8s
cd b95
npm init -y
npm install js-yaml@4
<span class="tok-comment"># script giả CHỈ để thử khung: luôn thành công, không test gì cả</span>
<span class="tok-comment"># khi đưa lên công cụ thật, nội dung trong mau/ là gốc của repo</span>
mkdir -p mau/ci
(echo '#!/bin/sh'; echo 'exit 0') &gt; mau/ci/test.sh
cp mau/ci/test.sh mau/ci/smoke.sh
chmod +x mau/ci/test.sh mau/ci/smoke.sh</code></pre>

<h4>CircleCI — <code>mau/.circleci/config.yml</code></h4>
<p><code>jobs</code> khai việc, <code>workflows</code> xếp thứ tự. Job <code>hold</code> có <code>type: approval</code> chỉ tồn tại trong workflow: nó đứng đó chờ người. <code>context</code> là một túi biến môi trường dùng chung, có thể giới hạn ai và project nào được dùng.</p>
<p><code>filters: pipeline.git.branch == "main"</code> là điều kiện nhánh: ở nhánh khác chỉ có <code>test</code> chạy, còn <code>build</code>, <code>hold</code> (duyệt) và <code>deploy</code> bị bỏ qua.</p>
<pre><code class="language-yaml">version: 2.1
jobs:
  test:
    docker:
      - image: node:22-bookworm
    steps:
      - checkout
      - run: ./ci/test.sh
      - run: ./ci/smoke.sh
  build:
    docker:
      - image: node:22-bookworm
    steps:
      - run: echo "dung va day anh"
  deploy:
    docker:
      - image: node:22-bookworm
    steps:
      - run: echo "deploy"
workflows:
  release:
    jobs:
      - test
      - build:
          requires: [test]
          filters: pipeline.git.branch == "main"
      - hold:
          type: approval
          requires: [build]
          filters: pipeline.git.branch == "main"
      - deploy:
          requires: [hold]
          context: production
          filters: pipeline.git.branch == "main"</code></pre>
<p>Mở repo đang chạy, bạn rất hay gặp một cách viết khác. Đoạn dưới cũng lọc nhánh như trên: <code>build</code> chỉ chạy ở <code>main</code>.</p>
<pre><code class="language-yaml">      - build:
          requires: [test]
          filters:
            branches:
              only: main</code></pre>
<p>Hai dạng đều dùng để lọc nhánh. Trang tham chiếu cấu hình của CircleCI (đọc ngày 09/12/2026) ghi dạng <code>branches</code>/<code>only</code> là <em>deprecated</em> (không khuyến khích, nên thay) và khuyên dùng dạng biểu thức. Biết đọc dạng cũ; viết mới thì dùng dạng biểu thức.</p>

<h4>Buildkite — <code>mau/.buildkite/pipeline.yml</code></h4>
<p>Các step chạy song song nếu không có gì ngăn. <code>wait</code> là hàng rào "đợi hết những bước trước". <code>block</code> dừng lại chờ người mở. <code>queue</code> chọn nhóm máy, giống label của Jenkins.</p>
<p><code>branches: "main"</code> nghĩa là step đó chỉ được thêm vào build của nhánh <code>main</code>. Ở nhánh khác chỉ có <code>test</code> chạy; <code>build</code>, <code>block</code> (duyệt) và <code>deploy</code> bị bỏ qua.</p>
<pre><code class="language-yaml">steps:
  - label: "test"
    key: "test"
    command: "./ci/test.sh &amp;&amp; ./ci/smoke.sh"
  - wait
  - label: "build"
    key: "build"
    command: "echo build"
    branches: "main"
  - block: "duyet deploy"
    branches: "main"
  - label: "deploy"
    key: "deploy"
    command: "echo deploy"
    branches: "main"
    agents:
      queue: "deploy"</code></pre>

<h4>Bamboo — <code>mau/bamboo-specs/bamboo.yaml</code></h4>
<p>Phân cấp plan → stage → job → task. Theo tài liệu Bamboo Specs, job không khai task <code>checkout</code> thì việc lấy mã được chèn làm task đầu tiên. Ngoài plan build, Bamboo còn có <em>deployment project</em> riêng cho việc đưa lên môi trường; khung này không dùng.</p>
<pre><code class="language-yaml">---
version: 2
plan:
  project-key: LAB
  key: FLOW
  name: LabFlow
stages:
  - Test stage:
    - Test
  - Build stage:
    - Build
  - Deploy stage:
      manual: true
      jobs:
        - Deploy
Test:
  tasks:
    - script:
        - ./ci/test.sh
        - ./ci/smoke.sh
Build:
  tasks:
    - script:
        - echo build
Deploy:
  tasks:
    - script:
        - echo deploy</code></pre>

<h4>TeamCity — <code>mau/.teamcity/settings.kts</code></h4>
<p>Cấu hình viết bằng ngôn ngữ Kotlin. Khung này chỉ cho thấy hai build nối nhau, <strong>đã lược phần khai kho mã (VCS root)</strong> nên chưa chạy được ngay.</p>
<pre><code class="language-text">import jetbrains.buildServer.configs.kotlin.*
import jetbrains.buildServer.configs.kotlin.buildSteps.script

version = "2026.03"

project {
    buildType(Test)
    buildType(Build)
}

object Test : BuildType({
    name = "test"
    steps { script { scriptContent = "./ci/test.sh" } }
})

object Build : BuildType({
    name = "build"
    steps { script { scriptContent = "echo build" } }
    dependencies { snapshot(Test) {} }
})</code></pre>

<h4>Tekton — <code>mau/k8s/tekton.yaml</code></h4>
<p><code>finally</code> giống <code>post { always }</code> của Jenkins: chạy sau cùng dù trước đó hỏng. Khung này không lấy mã nguồn: Tekton không tự checkout, đội phải thêm một Task clone và một <em>workspace</em> (ổ chung để các Task chuyền tệp). Muốn chạy còn cần một <code>PipelineRun</code>.</p>
<pre><code class="language-yaml">apiVersion: tekton.dev/v1
kind: Pipeline
metadata:
  name: labflow
spec:
  tasks:
    - name: test
      taskSpec:
        steps:
          - name: run
            image: node:22-bookworm
            script: echo test
    - name: build
      runAfter: [test]
      taskSpec:
        steps:
          - name: run
            image: node:22-bookworm
            script: echo build
    - name: deploy
      runAfter: [build]
      taskSpec:
        steps:
          - name: run
            image: node:22-bookworm
            script: echo deploy
  finally:
    - name: report
      taskSpec:
        steps:
          - name: run
            image: node:22-bookworm
            script: echo report</code></pre>

<h4>Argo Workflows — <code>mau/k8s/argo.yaml</code></h4>
<p><code>dag</code> là đồ thị có hướng không vòng: mỗi việc ghi nó phụ thuộc ai. <code>suspend: {}</code> dừng vô thời hạn tới khi có người cho chạy tiếp. <code>generateName</code> để mỗi lần gửi lên được một tên mới.</p>
<pre><code class="language-yaml">apiVersion: argoproj.io/v1alpha1
kind: Workflow
metadata:
  generateName: labflow-
spec:
  entrypoint: main
  templates:
    - name: say
      inputs:
        parameters:
          - name: msg
      container:
        image: alpine:3.23
        command: [echo, "{{inputs.parameters.msg}}"]
    - name: approve
      suspend: {}
    - name: main
      dag:
        tasks:
          - name: test
            template: say
            arguments: {parameters: [{name: msg, value: test}]}
          - name: build
            dependencies: [test]
            template: say
            arguments: {parameters: [{name: msg, value: build}]}
          - name: approve
            dependencies: [build]
            template: approve
          - name: deploy
            dependencies: [approve]
            template: say
            arguments: {parameters: [{name: msg, value: deploy}]}</code></pre>

<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có CircleCI, Buildkite, Bamboo, TeamCity, Tekton, Argo hay cụm Kubernetes):</strong> sáu tệp trên viết theo tài liệu chính thức, mới được đọc lại bằng thư viện YAML (năm tệp YAML) — tệp Kotlin chưa kiểm gì. Nếu bạn có tài khoản hoặc cụm thử, <strong>cần chuẩn bị:</strong> hai script <code>ci/test.sh</code>, <code>ci/smoke.sh</code> đã commit kèm quyền chạy (trên Windows dùng <code>git update-index --chmod=+x</code>); chạy trên nhánh <code>main</code>; CircleCI cần context <code>production</code>, Buildkite cần agent ở queue <code>deploy</code>. <strong>Cần thấy:</strong> test chạy trước, build chờ test, và với bốn nền có cửa duyệt (CircleCI, Buildkite, Bamboo, Argo) thì deploy đứng yên tới khi bạn bấm. <strong>Đạt khi:</strong> bạn tự làm cho cửa đó chặn được một lần.</p></div>

<h3>Chạy thử 1: mở repo lạ, nhận ra nền nào</h3>
<p>Việc đầu tiên của tuần đầu: tìm tệp pipeline. Phần lớn nhận ra theo đường dẫn. Tekton và Argo đặt tên tệp tuỳ ý, phải nhìn <code>apiVersion</code>. Lưu thành <code>01-nhan-dien.mjs</code> trong <code>b95</code>:</p>
<pre><code class="language-javascript">// Mở một repo lạ: có tệp pipeline của nền nào? Dùng: node 01-nhan-dien.mjs &lt;thư mục&gt;
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import yaml from 'js-yaml';

const goc = process.argv[2] ?? 'mau';
function* duyet(d) {
  for (const e of readdirSync(d, { withFileTypes: true })) {
    if (e.name === 'node_modules' || e.name === '.git') continue;
    const p = join(d, e.name);
    if (e.isDirectory()) yield* duyet(p);
    else yield p;
  }
}

const THEO_DUONG_DAN = [
  ['GitHub Actions', /^&#92;.github&#92;/workflows&#92;/[^/]+&#92;.ya?ml$/],
  ['GitLab CI', /^&#92;.gitlab-ci&#92;.yml$/],
  ['Jenkins', /(^|&#92;/)Jenkinsfile[^/]*$/],
  ['CircleCI', /^&#92;.circleci&#92;/config&#92;.yml$/],
  ['Buildkite', /^&#92;.buildkite&#92;/pipeline&#92;.ya?ml$/],
  ['Bamboo Specs', /^bamboo-specs&#92;/bamboo&#92;.ya?ml$/],
  ['TeamCity', /^&#92;.teamcity&#92;//],
];

for (const tep of [...duyet(goc)].sort()) {
  const ngan = relative(goc, tep);
  let nen = THEO_DUONG_DAN.find(([, re]) =&gt; re.test(ngan))?.[0];
  const laYaml = /&#92;.ya?ml$/.test(tep);
  let tai = [];
  try {
    if (laYaml) tai = yaml.loadAll(readFileSync(tep, 'utf8'));
  } catch {
    // template Helm, thẻ riêng như !reference, hoặc sai thụt lề: báo rồi đi tiếp
    console.log(&#96;&#36;{ngan.padEnd(28)} &#36;{nen ?? '?'}  (js-yaml không đọc được)&#96;);
    continue;
  }
  // manifest Kubernetes đặt tên tệp tuỳ ý: phải nhìn vào apiVersion
  for (const m of tai) {
    if (String(m?.apiVersion).startsWith('tekton.dev/')) nen = &#96;Tekton (&#36;{m.kind})&#96;;
    if (String(m?.apiVersion).startsWith('argoproj.io/')) nen = m.kind === 'Application' ? 'Argo CD' : &#96;Argo Workflows (&#36;{m.kind})&#96;;
  }
  if (!nen) continue;
  const khoa = laYaml ? &#96;  khoá: &#36;{Object.keys(tai[0] ?? {}).join(', ')}&#96; : '';
  console.log(&#96;&#36;{ngan.padEnd(28)} &#36;{nen.padEnd(26)}&#36;{khoa}&#96;.trimEnd());
}</code></pre>
<pre><code class="language-bash">node 01-nhan-dien.mjs mau</code></pre>
<p>Kết quả trên máy soạn (macOS arm64, Node 26.8.1):</p>
<div class="out">.buildkite/pipeline.yml      Buildkite                   khoá: steps
.circleci/config.yml         CircleCI                    khoá: version, jobs, workflows
.teamcity/settings.kts       TeamCity
bamboo-specs/bamboo.yaml     Bamboo Specs                khoá: version, plan, stages, Test, Build, Deploy
k8s/argo.yaml                Argo Workflows (Workflow)   khoá: apiVersion, kind, metadata, spec
k8s/tekton.yaml              Tekton (Pipeline)           khoá: apiVersion, kind, metadata, spec</div>
<p>Hai giới hạn cần nhớ. Một: có tệp không có nghĩa là đang dùng — repo cũ hay còn <code>Jenkinsfile</code> bỏ quên; hãy xem lịch sử build. Hai: không thấy tệp không có nghĩa là không có pipeline — cấu hình có thể bấm tay trên máy chủ (Jenkins freestyle, TeamCity, Bamboo, Octopus), và nhiều nền cho đổi đường dẫn tệp.</p>

<h3>Chạy thử 2: đọc nhanh thứ tự của một pipeline lạ</h3>
<p>Chương trình sau quy năm định dạng về một dạng chung, rồi trả lời ba câu: build có chờ test không, deploy có chờ test không, có người chặn trước deploy không. Đây là <strong>mô phỏng</strong>: nó chỉ biết các khoá có trong năm tệp mẫu. Nó bỏ qua điều kiện nhánh, matrix, cache, kết quả truyền giữa các việc và chuyện một việc hỏng. Vì bỏ qua điều kiện nhánh, hình nó in cho CircleCI và Buildkite chỉ đúng với nhánh <code>main</code>; ở nhánh khác hai nền này chỉ chạy <code>test</code>. Lưu thành <code>02-doc-nhanh.mjs</code>:</p>
<pre><code class="language-javascript">// Đọc 5 định dạng, quy về một dạng chung: { ten, can: [việc phải xong trước], cong: chờ người? }
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import yaml from 'js-yaml';

export const nap = (p) =&gt; yaml.load(readFileSync(p, 'utf8'));

export const DOC = {
  // CircleCI: job không có "requires" thì chạy ngay
  CircleCI: (c) =&gt; c.workflows.release.jobs.map((j) =&gt; {
    const [ten, o] = typeof j === 'string' ? [j, {}] : Object.entries(j)[0];
    return { ten, can: o.requires ?? [], cong: o.type === 'approval' };
  }),
  // Buildkite: các bước chạy song song, trừ khi có "wait" hoặc "block" ngăn ra
  Buildkite: (c) =&gt; {
    const kq = [];
    let rao = [];
    for (const s of c.steps) {
      if (s === 'wait') { rao = kq.map((x) =&gt; x.ten); continue; }
      if (s.block) {
        kq.push({ ten: 'block', can: kq.map((x) =&gt; x.ten), cong: true });
        rao = ['block'];
        continue;
      }
      kq.push({ ten: s.key, can: rao, cong: false });
    }
    return kq;
  },
  // Bamboo: stage nối tiếp nhau, job trong cùng stage chạy song song
  Bamboo: (c) =&gt; {
    const kq = [];
    let truoc = [];
    for (const stage of c.stages) {
      const [tenStage, v] = Object.entries(stage)[0];
      const jobs = Array.isArray(v) ? v : v.jobs;
      if (v.manual) {
        kq.push({ ten: &#96;chờ bấm "&#36;{tenStage}"&#96;, can: truoc, cong: true });
        truoc = [kq.at(-1).ten];
      }
      for (const ten of jobs) kq.push({ ten: ten.toLowerCase(), can: truoc, cong: false });
      truoc = jobs.map((t) =&gt; t.toLowerCase());
    }
    return kq;
  },
  // Argo Workflows: DAG theo "dependencies"; template "suspend" là chỗ dừng
  Argo: (c) =&gt; {
    const mau = Object.fromEntries(c.spec.templates.map((t) =&gt; [t.name, t]));
    return mau[c.spec.entrypoint].dag.tasks.map((t) =&gt;
      ({ ten: t.name, can: t.dependencies ?? [], cong: Boolean(mau[t.template].suspend) }));
  },
  // Tekton: "runAfter"; nhóm "finally" chạy sau tất cả
  Tekton: (c) =&gt; [
    ...c.spec.tasks.map((t) =&gt; ({ ten: t.name, can: t.runAfter ?? [], cong: false })),
    ...(c.spec.finally ?? []).map((t) =&gt; ({ ten: t.name, can: c.spec.tasks.map((x) =&gt; x.name), cong: false })),
  ],
};

export const TEP = {
  CircleCI: '.circleci/config.yml',
  Buildkite: '.buildkite/pipeline.yml',
  Bamboo: 'bamboo-specs/bamboo.yaml',
  Argo: 'k8s/argo.yaml',
  Tekton: 'k8s/tekton.yaml',
};

// chia thành từng đợt: một việc vào đợt khi mọi thứ nó cần đã xong
export function cacDot(viec) {
  const xong = new Set();
  const dot = [];
  let con = viec;
  while (con.length) {
    const lo = con.filter((v) =&gt; v.can.every((c) =&gt; xong.has(c)));
    if (!lo.length) throw new Error(&#96;phụ thuộc vòng hoặc sai tên: &#36;{con.map((v) =&gt; v.ten)}&#96;);
    dot.push(lo);
    lo.forEach((v) =&gt; xong.add(v.ten));
    con = con.filter((v) =&gt; !lo.includes(v));
  }
  return dot;
}

// mọi thứ đứng trước một việc, lần ngược theo "can"
function toTien(viec, ten, thay = new Set()) {
  for (const c of viec.find((v) =&gt; v.ten === ten).can) {
    if (!thay.has(c)) toTien(viec, c, thay.add(c));
  }
  return thay;
}

export function baCau(viec) {
  const truocBuild = toTien(viec, 'build');
  const truocDeploy = toTien(viec, 'deploy');
  const co = (dung) =&gt; (dung ? 'có' : 'KHÔNG');
  return &#96;build chờ test: &#36;{co(truocBuild.has('test'))} · deploy chờ test: &#36;{co(truocDeploy.has('test'))}&#96;
    + &#96; · người chặn trước deploy: &#36;{co(viec.some((v) =&gt; v.cong &amp;&amp; truocDeploy.has(v.ten)))}&#96;;
}

export const veDot = (viec) =&gt; cacDot(viec)
  .map((lo) =&gt; lo.map((v) =&gt; (v.cong ? &#96;⏸ &#36;{v.ten}&#96; : v.ten)).join(' + '))
  .join(' → ');

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const goc = process.argv[2] ?? 'mau';
  console.log('MÔ PHỎNG (không phải công cụ CI thật) — quy tắc thứ tự theo tài liệu từng nền; "+" = song song');
  for (const [nen, doc] of Object.entries(DOC)) {
    const viec = doc(nap(&#96;&#36;{goc}/&#36;{TEP[nen]}&#96;));
    console.log(&#96;&#92;n[&#36;{nen}] &#36;{veDot(viec)}&#96;);
    console.log(&#96;  &#36;{baCau(viec)}&#96;);
  }
}</code></pre>
<pre><code class="language-bash">node 02-doc-nhanh.mjs mau</code></pre>
<div class="out">MÔ PHỎNG (không phải công cụ CI thật) — quy tắc thứ tự theo tài liệu từng nền; "+" = song song

[CircleCI] test → build → ⏸ hold → deploy
  build chờ test: có · deploy chờ test: có · người chặn trước deploy: có

[Buildkite] test → build → ⏸ block → deploy
  build chờ test: có · deploy chờ test: có · người chặn trước deploy: có

[Bamboo] test → build → ⏸ chờ bấm "Deploy stage" → deploy
  build chờ test: có · deploy chờ test: có · người chặn trước deploy: có

[Argo] test → build → ⏸ approve → deploy
  build chờ test: có · deploy chờ test: có · người chặn trước deploy: có

[Tekton] test → build → deploy → report
  build chờ test: có · deploy chờ test: có · người chặn trước deploy: KHÔNG</div>
<p>Bốn nền ra cùng một hình. Tekton khác: không có chỗ nào chặn người. Nếu khách yêu cầu duyệt, đội phải cài thêm thành phần, hoặc tách deploy sang một bước kích hoạt tay ở nơi khác. Đó là câu cần hỏi sớm.</p>

<h3>Chạy thử 3: xoá một dòng, cái gì hỏng?</h3>
<p>Đọc pipeline lạ giỏi nghĩa là thấy được dòng nào đang "giữ cửa". Lưu thành <code>03-lam-hong.mjs</code>. Nó xoá trong bộ nhớ, tệp của bạn không đổi:</p>
<pre><code class="language-javascript">// Xoá đúng MỘT dòng trong mỗi tệp (xoá trong bộ nhớ, tệp gốc giữ nguyên) rồi hỏi lại ba câu
import { DOC, TEP, nap, veDot, baCau } from './02-doc-nhanh.mjs';

const goc = process.argv[2] ?? 'mau';
const PHA = {
  CircleCI: ['xoá "requires" của deploy', (c) =&gt; { delete c.workflows.release.jobs.at(-1).deploy.requires; }],
  Buildkite: ['xoá dòng "- wait"', (c) =&gt; { c.steps = c.steps.filter((s) =&gt; s !== 'wait'); }],
  Bamboo: ['xoá "manual: true"', (c) =&gt; { delete c.stages[2]['Deploy stage'].manual; }],
  Argo: ['deploy phụ thuộc build thay vì approve', (c) =&gt; { c.spec.templates[2].dag.tasks[3].dependencies = ['build']; }],
  Tekton: ['xoá "runAfter" của build', (c) =&gt; { delete c.spec.tasks[1].runAfter; }],
};

console.log('MÔ PHỎNG (không phải công cụ CI thật) — cùng quy tắc với 02');
for (const [nen, [moTa, pha]] of Object.entries(PHA)) {
  const cauHinh = nap(&#96;&#36;{goc}/&#36;{TEP[nen]}&#96;);
  pha(cauHinh);
  const viec = DOC[nen](cauHinh);
  console.log(&#96;&#92;n[&#36;{nen}] &#36;{moTa}&#96;);
  console.log(&#96;  &#36;{veDot(viec)}&#96;);
  console.log(&#96;  &#36;{baCau(viec)}&#96;);
}</code></pre>
<pre><code class="language-bash">node 03-lam-hong.mjs mau</code></pre>
<div class="out">MÔ PHỎNG (không phải công cụ CI thật) — cùng quy tắc với 02

[CircleCI] xoá "requires" của deploy
  test + deploy → build → ⏸ hold
  build chờ test: có · deploy chờ test: KHÔNG · người chặn trước deploy: KHÔNG

[Buildkite] xoá dòng "- wait"
  test + build → ⏸ block → deploy
  build chờ test: KHÔNG · deploy chờ test: có · người chặn trước deploy: có

[Bamboo] xoá "manual: true"
  test → build → deploy
  build chờ test: có · deploy chờ test: có · người chặn trước deploy: KHÔNG

[Argo] deploy phụ thuộc build thay vì approve
  test → build → ⏸ approve + deploy
  build chờ test: có · deploy chờ test: có · người chặn trước deploy: KHÔNG

[Tekton] xoá "runAfter" của build
  test + build → deploy → report
  build chờ test: KHÔNG · deploy chờ test: KHÔNG · người chặn trước deploy: KHÔNG</div>
<p>Không ca nào báo lỗi cú pháp. Cấu hình vẫn hợp lệ, chỉ là nó làm việc khác:</p>
<ul>
<li><strong>CircleCI:</strong> job mất <code>requires</code> thì chạy ngay từ đầu, cùng lúc với test.</li>
<li><strong>Buildkite:</strong> mất <code>wait</code> thì ảnh được build và đẩy đi dù test chưa xong. Deploy vẫn đứng sau <code>block</code>, nên nhìn lướt tưởng vẫn ổn.</li>
<li><strong>Bamboo:</strong> mất <code>manual: true</code> thì deploy đi thẳng.</li>
<li><strong>Argo:</strong> chỉ đổi một tên phụ thuộc, bước duyệt vẫn hiện trên màn hình nhưng deploy không chờ nó.</li>
<li><strong>Tekton:</strong> mất <code>runAfter</code> ở build thì cả build lẫn deploy thoát khỏi test.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "pipeline có bước duyệt trên màn hình là production được bảo vệ".</strong> Ca Argo ở trên: bước duyệt vẫn còn, chỉ không ai phụ thuộc vào nó. Cách tránh: đọc đường phụ thuộc <em>ngược từ deploy</em>, và thử thật một lần xem deploy có đứng yên khi chưa ai bấm.</p></div>

<h3>SaaS, tự host, hay chạy trên Kubernetes?</h3>
<p>Tách làm hai phần: <strong>control plane</strong> (phần điều phối: giữ hàng đợi, giao diện, lịch sử) và <strong>nơi chạy job</strong>. Liên tưởng: tổng đài đặt ở đâu và xe đậu ở đâu là hai câu khác nhau.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">SaaS trọn gói</span><span class="lz-v">Hãng giữ điều phối và cấp máy chạy: CircleCI Cloud, Octopus Cloud, Buildkite với hosted agents.</span></div>
<div class="lz-layer"><span class="lz-k">Lai (hybrid)</span><span class="lz-v">Điều phối ở hãng, máy chạy của bạn: Buildkite kiểu tự quản agent, CircleCI self-hosted runner.</span></div>
<div class="lz-layer"><span class="lz-k">Tự host</span><span class="lz-v">Bạn nuôi cả hai: TeamCity On-Premises, Bamboo Data Center, Octopus Server, CircleCI Server (chạy trong cụm Kubernetes của bạn), Jenkins.</span></div>
<div class="lz-layer"><span class="lz-k">Sinh ra cho Kubernetes</span><span class="lz-v">Bộ máy là phần mở rộng của cụm: Tekton, Argo Workflows. Bạn nuôi cụm, lo quyền, lo ổ đĩa và log.</span></div>
</div>
<table><thead><tr><th>Câu hỏi của khách</th><th>SaaS</th><th>Lai</th><th>Tự host / trên cụm</th></tr></thead><tbody>
<tr><td>Ai vá phần điều phối?</td><td>Hãng</td><td>Hãng</td><td>Bạn</td></tr>
<tr><td>Mã được lấy về ở đâu?</td><td>Máy của hãng</td><td>Máy của bạn</td><td>Máy của bạn</td></tr>
<tr><td>Chạm được máy trong mạng kín?</td><td>Khó, phải mở đường</td><td>Được, agent gọi ra ngoài hoặc đứng sẵn trong mạng</td><td>Được</td></tr>
<tr><td>Ai trực khi hàng đợi kẹt?</td><td>Hãng và bạn chờ</td><td>Chia đôi</td><td>Bạn</td></tr>
</tbody></table>
<p>Với TeamCity, bài này mới đọc tài liệu bản On-Premises; nếu dự án dùng bản do JetBrains chạy hộ thì kiểm trang chính thức. Bảng là hướng nghĩ chung, không phải cam kết của sản phẩm nào. "Mô hình lai" không tự nghĩa là bí mật không rời công ty: còn tuỳ bí mật bạn cất ở phần điều phối hay ở máy mình. Chi phí và cách chọn đã bàn ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-4-bang-doi-chieu">bài 9.4</a>.</p>
<p><strong>Nếu dự án đang dùng Bamboo?</strong> Ngày 08/09/2025 Atlassian công bố ngừng dần dòng sản phẩm Data Center: ngừng bán mới cho khách mới từ 30/03/2026, khách cũ mua giấy phép mới tới 30/03/2028, hết vòng đời 28/03/2029. Trang tài liệu Bamboo Data Center cũng treo dòng "support ends on March 28, 2029". Điều khoản riêng cho từng khách phải kiểm trên trang chính thức. Với bạn: dự án Bamboo có khả năng sắp có việc <em>chuyển nền</em>, và kỹ năng port ở chương này dùng được ngay.</p>

<h3>CI khác CD: công cụ chỉ lo phát hành</h3>
<p>Tài liệu Octopus viết: <em>"Octopus assumes you already have a CI system up and running"</em> — Octopus mặc định bạn đã có hệ CI. Máy CI build ra gói; Octopus nhận gói, tạo <strong>release</strong> (một bộ gói và cấu hình ứng với một phiên bản), rồi đưa chính bộ đó qua các <strong>environment</strong> (môi trường). <strong>Lifecycle</strong> quy định đường thăng cấp: các chặng (phase) nối nhau, chặng trước đạt mới được đi tiếp.</p>
<p>Liên tưởng: bếp trung tâm (CI) nấu một mẻ, dán tem số lô. Bộ phận giao hàng (CD) đưa <em>đúng lô đó</em> tới quầy nếm thử rồi mới tới khách. Không nấu lại ở từng quầy.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">CI</span><span class="lz-t">Build một lần</span><span class="lz-d">Test, build, quét, đẩy gói lên kho với số phiên bản.</span></div>
<div class="lz-step"><span class="lz-k">CD</span><span class="lz-t">Tạo release</span><span class="lz-d">Đóng băng: gói nào, quy trình nào.</span></div>
<div class="lz-step"><span class="lz-k">CD</span><span class="lz-t">dev</span><span class="lz-d">Triển khai tự động.</span></div>
<div class="lz-step"><span class="lz-k">CD</span><span class="lz-t">staging</span><span class="lz-d">Cùng release, cấu hình môi trường khác.</span></div>
<div class="lz-step"><span class="lz-k">CD</span><span class="lz-t">production</span><span class="lz-d">Người duyệt rồi mới đưa lên; cần quay lui thì đưa release cũ lên lại.</span></div>
</div>

<h3>Chạy thử 4: vì sao "build một lần" quan trọng</h3>
<p>Lưu thành <code>04-thang-cap.mjs</code>:</p>
<pre><code class="language-javascript">// "Dựng một lần, đưa qua nhiều môi trường" và luật thăng cấp dev → staging → production
import { createHash } from 'node:crypto';

const bam = (s) =&gt; createHash('sha256').update(s).digest('hex').slice(0, 12);
let lanDung = 0;
// giả lập: mỗi lần dựng lại có thể ra byte khác (mốc giờ, ảnh nền hay thư viện mới hơn)
const dung = (commit) =&gt; &#96;&#36;{commit}|lan-dung-&#36;{++lanDung}&#96;;
const MOI_TRUONG = ['dev', 'staging', 'production'];

console.log('MÔ PHỎNG (không phải Octopus Deploy thật) — luật theo octopus.com/docs/releases/lifecycles');
console.log('&#92;nCách A: mỗi môi trường tự dựng lại từ commit a1b2c3d');
for (const mt of MOI_TRUONG) console.log(&#96;  &#36;{mt.padEnd(11)} gói &#36;{bam(dung('a1b2c3d'))}&#96;);

console.log('&#92;nCách B: dựng MỘT lần, đóng thành bản phát hành 1.4.0');
const banPhatHanh = { so: '1.4.0', goi: bam(dung('a1b2c3d')) };
const daQua = new Set();
function trienKhai(mt) {
  const thieu = MOI_TRUONG.slice(0, MOI_TRUONG.indexOf(mt)).filter((x) =&gt; !daQua.has(x));
  if (thieu.length) return console.log(&#96;  &#36;{mt.padEnd(11)} TỪ CHỐI: bản &#36;{banPhatHanh.so} chưa qua &#36;{thieu.join(', ')}&#96;);
  daQua.add(mt);
  console.log(&#96;  &#36;{mt.padEnd(11)} gói &#36;{banPhatHanh.goi}  (bản &#36;{banPhatHanh.so})&#96;);
}
['dev', 'production', 'staging', 'production'].forEach(trienKhai);</code></pre>
<pre><code class="language-bash">node 04-thang-cap.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Octopus Deploy thật) — luật theo octopus.com/docs/releases/lifecycles

Cách A: mỗi môi trường tự dựng lại từ commit a1b2c3d
  dev         gói 71454b857a6a
  staging     gói 6f987c586a3e
  production  gói a669ae378e7e

Cách B: dựng MỘT lần, đóng thành bản phát hành 1.4.0
  dev         gói 8f305fe09c58  (bản 1.4.0)
  production  TỪ CHỐI: bản 1.4.0 chưa qua staging
  staging     gói 8f305fe09c58  (bản 1.4.0)
  production  gói 8f305fe09c58  (bản 1.4.0)</div>
<p>Ở cách A, cùng một commit mà ba môi trường nhận ba gói khác mã băm. Mô phỏng cố tình cho mỗi lần dựng ra byte khác; ngoài đời điều đó <em>có thể</em> xảy ra do mốc giờ, ảnh nền hoặc thư viện đổi giữa hai lần. Hệ quả: thứ bạn test ở staging không chắc là thứ chạy ở production. Cách B giữ một mã băm từ đầu tới cuối, và production bị từ chối khi bản chưa qua staging.</p>
<p>Đừng nhầm hai chữ "Argo". <strong>Argo Workflows</strong> chạy một chuỗi việc rồi kết thúc. <strong>Argo CD</strong> là công cụ CD kiểu <em>GitOps</em> (Git là nguồn sự thật): nó liên tục kéo trạng thái cụm Kubernetes về khớp với tệp trong Git. Sẽ học kỹ ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-2-gitops">bài GitOps khoá Kubernetes</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — viết "đã dùng Argo" trong CV mà không biết là Argo nào.</strong> Phỏng vấn viên hỏi một câu là lộ. Cách tránh: ghi đúng tên đầy đủ, và nói được một câu nó làm gì.</p></div>

<h3>Góc kẻ xấu: nền CI giữ chìa khoá của bạn</h3>
<p>CircleCI công bố báo cáo sự cố ngày 12/01/2023. Theo báo cáo: ngày 16/12/2022, mã độc trên laptop của một kỹ sư CircleCI đã lấy cắp phiên đăng nhập một lần (SSO) đã qua xác thực hai lớp. Kẻ tấn công vào được một phần hệ thống production và lấy đi biến môi trường, token và khoá của khách hàng. Dữ liệu được mã hoá khi lưu, nhưng khoá giải mã bị rút từ một tiến trình đang chạy. CircleCI yêu cầu khách <strong>đổi toàn bộ bí mật</strong>.</p>
<p>Bài học không dành riêng cho CircleCI. Bất cứ nơi nào cất bí mật CI đều là mục tiêu. Cách phòng:</p>
<ul>
<li>Ưu tiên thẻ ngắn hạn cấp theo từng lượt chạy (OIDC, đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-6-3-oidc">bài 6.3 khoá GitHub Actions</a>) thay vì khoá sống mãi.</li>
<li>Chỉ đưa bí mật cho đúng job cần, đúng nhánh cần. Với CircleCI context, tài liệu ghi rõ: giới hạn job duyệt <em>không</em> giới hạn được ai bấm duyệt; phải đặt giới hạn trên job phía sau, job thật sự dùng bí mật.</li>
<li>Có sẵn <strong>danh sách bí mật</strong>: tên gì, mở được cửa nào, ai đổi được. Ngày xấu trời không ai muốn đi tìm.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<p>Công cụ thường đã được chọn từ trước. Tệp pipeline nằm trong repo và được review như mã; phần cấu hình còn bấm tay trên máy chủ thì được xuất ra mã dần. Deploy production có người duyệt và có ghi lại ai bấm. Intern thường được giao "xem vì sao build đỏ", "thêm một bước quét", hoặc "liệt kê pipeline cũ đang làm những gì để chuyển nền". Phiếu đọc nhanh dưới đây là thứ nên điền trong buổi đầu và gửi cho người hướng dẫn:</p>
<pre><code class="language-text">PHIẾU ĐỌC PIPELINE LẠ — repo: ________
1. Nền và tệp cấu hình      : (còn gì bấm tay trên máy chủ không?)
2. Kích hoạt                : (push, PR, lịch, release, bấm tay)
3. Chạy ở đâu               : (máy hãng / máy công ty / pod; ai vá)
4. Thứ tự                   : (vẽ; đánh dấu chỗ song song)
5. Gói tạo ra               : (tên, phiên bản; build mấy lần)
6. Bí mật                   : (tên, cấp cho job nào; KHÔNG ghi giá trị)
7. Trước production         : (ai duyệt; đã thấy nó chặn thật chưa)
8. Quay lui                 : (bấm gì, mất bao lâu, ai biết làm)
Chưa hiểu, cần hỏi          :</code></pre>
<div class="callout danger"><p><strong>Trên hệ thống thật, đừng "bấm thử cho biết".</strong> Nút chạy lại hay nút duyệt có thể đưa bản cũ lên production. Đọc, vẽ, hỏi trước.</p></div>

<h3>Nếu… thì sao?</h3>
<ul>
<li><strong>Nếu mã build bằng GitHub Actions nhưng phát hành bằng Octopus?</strong> Bình thường. Bước cuối của CI đẩy gói và tạo release. Hỏi rõ: số phiên bản do bên nào đặt.</li>
<li><strong>Nếu hai công cụ cùng deploy một đích?</strong> Dừng lại và báo. cuongthai.com từng có hai quy trình deploy tự động đua nhau: ngày 03/07/2026 feed trả lỗi 500 vì schema cơ sở dữ liệu đi sau ảnh mới.</li>
<li><strong>Nếu khách hỏi "chuyển từ công cụ A sang B mất bao lâu"?</strong> Đừng đoán. Điền phiếu trên cho mọi pipeline trước, đếm thứ không có sẵn ở bên mới.</li>
<li><strong>Nếu gặp công cụ thứ tám?</strong> Vẫn năm câu đầu bài. Azure Pipelines sẽ học kỹ ở <a href="/courses/azure-devops">khoá Azure DevOps</a>.</li>
</ul>

<h3>Với cuongthai.com thì sao — và khi nào KHÔNG cần</h3>
<p>cuongthai.com: GitHub Actions chạy lint và typecheck, ảnh build ở máy nhà, VPS kéo về và tráo bằng <code>deploy-nha.sh</code>. Một người, một VPS: <strong>không cần</strong> thêm công cụ nào trong bảy công cụ này. Dựng Tekton hay Argo còn kéo theo cả một cụm Kubernetes phải nuôi.</p>
<p>Nhưng ý tưởng "release là một thứ đóng băng" thì dùng được ngay. Ngày 23/09/2026 script deploy đẩy <code>HEAD</code> tại <em>lúc đẩy</em> chứ không phải commit đã deploy, làm 26 commit chưa deploy lọt lên GitHub. Cách sửa là chốt SHA ngay lúc bắt đầu — chính là suy nghĩ "một bản phát hành, một mã không đổi". Công cụ phát hành chỉ đáng dùng khi có nhiều môi trường, nhiều khách, nhiều người được bấm, và cần trả lời "bản nào đang ở đâu".</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/Fresher) "Dự án dùng công cụ em chưa dùng bao giờ, tuần đầu em làm gì?"</strong> Trả lời mẫu: tìm tệp cấu hình, trả lời năm câu (kích hoạt, máy chạy, thứ tự, bí mật, cửa duyệt), đối chiếu với nền em đã biết, đọc log vài lượt gần nhất rồi hỏi chỗ chưa rõ. Đào sâu: "Vì sao không đọc tài liệu từ đầu tới cuối?" Vì cần hiểu pipeline của dự án trước; tài liệu đọc theo câu hỏi. Lỗi hay gặp: "em sẽ học một khoá rồi mới làm".</p>
<p><strong>2. (Intern/Fresher) "CI và CD khác gì? Octopus nằm đâu?"</strong> Trả lời mẫu: CI build và test mỗi thay đổi; CD đưa bản đã build qua các môi trường; Octopus nhận việc sau máy CI. Đào sâu: "Vì sao không build lại cho production?" Vì thứ chạy phải đúng là thứ đã test. Lỗi hay gặp: coi CD chỉ là "thêm lệnh scp ở cuối".</p>
<p><strong>3. (1–2 năm) "SaaS CI với agent tự host có an toàn hơn tự host cả hệ không?"</strong> Trả lời mẫu: tuỳ thứ cần bảo vệ. Mã chạy trên máy mình, nhưng phần điều phối của hãng vẫn quyết định máy mình chạy lệnh gì và có thể giữ bí mật. Đào sâu: "Hãng bị xâm nhập thì sao?" Đổi bí mật, kiểm log, dùng thẻ ngắn hạn, giới hạn quyền của agent. Lỗi hay gặp: "agent nằm trong mạng nên an toàn".</p>
<p><strong>4. (3+ năm) "Đội đang dùng Bamboo Data Center, em lập kế hoạch chuyển thế nào?"</strong> Trả lời mẫu: kiểm kê plan và deployment project, tìm thứ nền mới không có, chọn nền theo ràng buộc, port một plan đại diện, viết phép thử gồm cả ca cố tình hỏng, chạy song song phần build nhưng chỉ một bên được deploy. Đào sâu: "Lịch sử build và quyền thì sao?" Phải quyết riêng: cái gì lưu trữ, cái gì dựng lại. Lỗi hay gặp: nghĩ việc chuyển chỉ là dịch cú pháp.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Tạo thư mục <code>b95</code>, chép các tệp trong <code>mau/</code> và chạy <code>01-nhan-dien.mjs</code>. Rồi chạy nó trên một repo thật của bạn.</li>
<li>Chạy <code>02-doc-nhanh.mjs</code>. Trước khi xem kết quả, tự vẽ thứ tự của tệp Buildkite ra giấy.</li>
<li>Trong <code>mau/.circleci/config.yml</code>, đổi <code>requires: [hold]</code> của deploy thành <code>requires: [build]</code>. Đoán ba câu trả lời, chạy <code>02</code>, đối chiếu, rồi trả tệp về cũ.</li>
<li>Điền "phiếu đọc pipeline lạ" cho đúng một trong sáu tệp mẫu.</li>
</ol><p><strong>Đạt khi:</strong> bước 1 liệt kê đủ sáu tệp mẫu; bước 3 dòng CircleCI hiện <code>⏸ hold + deploy</code> và câu "người chặn trước deploy" là <code>KHÔNG</code>; phiếu ở bước 4 có đủ tám mục, mục nào không đọc ra được thì ghi là câu cần hỏi.</p></div>
<p>Phần lab của cả chương nằm ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-5-lab">bài 9.6</a>.</p>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Control plane (phần điều phối)</span><span class="v">Nơi giữ hàng đợi, giao diện và quyết định máy nào chạy gì.</span></div>
<div class="kv"><span class="k">Hybrid (mô hình lai)</span><span class="v">Điều phối do hãng chạy, máy chạy job do bạn nuôi.</span></div>
<div class="kv"><span class="k">CRD (định nghĩa tài nguyên riêng)</span><span class="v">Cách thêm loại đối tượng mới vào Kubernetes.</span></div>
<div class="kv"><span class="k">DAG (đồ thị có hướng không vòng)</span><span class="v">Mỗi việc ghi nó chờ ai; không được chờ vòng tròn.</span></div>
<div class="kv"><span class="k">Release (bản phát hành)</span><span class="v">Bộ gói và cấu hình đóng băng ứng với một phiên bản.</span></div>
<div class="kv"><span class="k">Lifecycle (đường thăng cấp)</span><span class="v">Luật bản phát hành phải qua môi trường nào trước.</span></div>
<div class="kv"><span class="k">GitOps (Git là nguồn sự thật)</span><span class="v">Công cụ liên tục kéo hệ thống về khớp với tệp trong Git.</span></div>
<div class="kv"><span class="k">Context (túi biến dùng chung)</span><span class="v">Cách CircleCI chia sẻ và giới hạn biến môi trường.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Gặp công cụ lạ, tìm năm thứ: cấu hình, kích hoạt, nơi chạy, thứ tự, bí mật và cửa chặn.</li>
<li>CircleCI, TeamCity, Bamboo, Buildkite cùng họ CI/CD; Tekton và Argo Workflows chạy việc thành pod trên Kubernetes; Octopus bắt đầu sau CI.</li>
<li>Hỏi riêng hai câu: phần điều phối ở đâu, và job chạy ở đâu.</li>
<li>Xoá hay đổi một dòng phụ thuộc có thể mở cửa production mà cấu hình vẫn hợp lệ.</li>
<li>Build một lần, đưa cùng một gói qua các môi trường.</li>
<li>Nơi cất bí mật CI là mục tiêu tấn công; hãy dùng thẻ ngắn hạn và biết cách đổi hết.</li>
</ul>

<a class="link-card" href="https://circleci.com/docs/reference/configuration-reference/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">CircleCI — Configuration reference</span><span class="lc-sub">Tra mọi khoá của .circleci/config.yml.</span></span>
</a>
<a class="link-card" href="https://buildkite.com/docs/pipelines/configure/defining-steps" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Buildkite — Defining steps</span><span class="lc-sub">command, wait, block và cách nạp pipeline.yml.</span></span>
</a>
<a class="link-card" href="https://www.jetbrains.com/help/teamcity/kotlin-dsl.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">TeamCity — Kotlin DSL</span><span class="lc-sub">Cấu hình dạng mã trong thư mục .teamcity.</span></span>
</a>
<a class="link-card" href="https://confluence.atlassian.com/bamboo/bamboo-yaml-specs-938844479.html" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Bamboo YAML Specs</span><span class="lc-sub">Plan, stage, job, task viết bằng YAML.</span></span>
</a>
<a class="link-card" href="https://www.atlassian.com/blog/announcements/atlassian-ascend" target="_blank" rel="noopener">
  <span class="lc-ico">📅</span>
  <span class="lc-body"><span class="lc-title">Atlassian — công bố ngừng dần Data Center (08/09/2025)</span><span class="lc-sub">Các mốc ngày; đọc trước khi tư vấn khách đang dùng Bamboo.</span></span>
</a>
<a class="link-card" href="https://tekton.dev/docs/pipelines/pipelines/" target="_blank" rel="noopener">
  <span class="lc-ico">☸️</span>
  <span class="lc-body"><span class="lc-title">Tekton — Pipelines</span><span class="lc-sub">tasks, runAfter, finally, workspaces.</span></span>
</a>
<a class="link-card" href="https://argo-workflows.readthedocs.io/en/latest/walk-through/dag/" target="_blank" rel="noopener">
  <span class="lc-ico">☸️</span>
  <span class="lc-body"><span class="lc-title">Argo Workflows — DAG</span><span class="lc-sub">Ví dụ đồ thị phụ thuộc chính thức.</span></span>
</a>
<a class="link-card" href="https://octopus.com/docs/releases/lifecycles" target="_blank" rel="noopener">
  <span class="lc-ico">🐙</span>
  <span class="lc-body"><span class="lc-title">Octopus Deploy — Lifecycles</span><span class="lc-sub">Cách bản phát hành được thăng cấp qua môi trường.</span></span>
</a>
<a class="link-card" href="https://circleci.com/blog/jan-4-2023-incident-report/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">CircleCI — báo cáo sự cố 04/01/2023</span><span class="lc-sub">Mốc thời gian và danh sách việc khách phải làm.</span></span>
</a>
</div>
`,
    },
    {
      title: "9.6 — 🧪 Lab 9: two ports that look green, and Project milestone 9|||9.6 — 🧪 Lab 9: hai bản port trông xanh mà sai, và Mốc dự án 9",
      slug: "jgc-9-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Sửa hai bản port LabFlow sang Jenkins và GitLab CI cho đúng hành vi bản gốc, tự chấm thang 10 và làm Mốc dự án 9 trên đề tài của bạn.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.6 · Lab and Project milestone 9</span>
<h2>A port is finished only when both new platforms block exactly what the original blocks</h2>
<p class="lead">You receive two files that already "ported" the LabFlow pipeline to Jenkins and GitLab CI. Both parse, both pass static checks, and they score 0/10. In this lab you fix them until the original and both ports behave the same, then you do it for your own topic.</p>
<p><strong>Before you start:</strong> the lab built in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a> (the <code>jgc-lab</code> folder with <code>js-yaml</code>, a library that reads YAML), folder <code>b91</code> from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-1-ban-goc">lesson 9.1</a>, <code>b92</code> from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-2-sang-jenkins">lesson 9.2</a>, <code>b93</code> from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-3-sang-gitlab">lesson 9.3</a>; Node 22 or newer, bash, git, curl, <code>shellcheck</code> (checks shell scripts) and <code>gitleaks</code> (finds secrets in files). Port <code>20441</code> must be free. On Windows, work inside WSL.</p>
<div class="callout ok"><p>↪ Learned in <a href="/courses/github-actions/learn?lessonSlug=ga-15-1-ci-cho-pr">GitHub Actions 15.1 — CI for pull requests</a> and <a href="/courses/github-actions/learn?lessonSlug=ga-15-3-deploy-an-toan">15.3 — Safe deploys</a>: a pull request is only checked, while a deploy passes an approval gate, a lock against overlapping runs and a rollback path. This lab does not teach those gates again. It checks whether the two ports dropped any of them.</p></div>

<h3>Context: "I finished the port, everything is green"</h3>
<p>A hypothetical situation. You are on your internship in an outsourcing project (work done for a client). The client wants the pipeline moved from GitHub Actions to Jenkins, while another team in the company uses GitLab. Someone wrote both versions and moved to another project. Your mentor says: "Please review them before we switch the old one off."</p>
<p><strong>Picture it:</strong> moving house. The movers say "everything is across". You do not rely on that sentence, you walk each room with a list: does the door lock, does the gas valve close, where is the spare key. Here the list is the nine tests T1–T9 of lesson 9.1.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Static check</span><span class="lz-d">Do the files parse? (Green, and it says nothing yet.)</span></div><div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Watch behaviour</span><span class="lz-d">What runs on a pull request, on a stray branch, on main.</span></div><div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Fix and grade</span><span class="lz-d">Five criteria times two platforms, ten points.</span></div><div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Prove it on real platforms</span><span class="lz-d">Your Jenkins and GitLab, one piece of evidence per test.</span></div></div>

<h3>Chapter 9 map: what you are pulling together</h3>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">9.1</span><div class="lz-nbody"><div class="lz-ntitle">The original and the "port finished" criteria</div><div class="lz-nsub">Concept inventory, T1–T9. This is the reference answer of the lab.</div></div></div><div class="lz-node"><span class="lz-badge">9.2</span><div class="lz-nbody"><div class="lz-ntitle">Jenkinsfile</div><div class="lz-nsub">Two jobs, <code>input</code> (pause for a person), <code>lock</code> (only one run at a time), folder credentials (sign-in data stored by Jenkins).</div></div></div><div class="lz-node"><span class="lz-badge">9.3</span><div class="lz-nbody"><div class="lz-ntitle">.gitlab-ci.yml</div><div class="lz-nsub"><code>workflow:rules</code> (rules that create a pipeline), <code>needs</code> (job waits for job), manual button, environment (deployment target).</div></div></div><div class="lz-node"><span class="lz-badge">9.4</span><div class="lz-nbody"><div class="lz-ntitle">Side-by-side table</div><div class="lz-nsub">Same concept, other name, other default. Milestone 9 needs a decision record in the style of that lesson.</div></div></div><div class="lz-node"><span class="lz-badge">9.5</span><div class="lz-nbody"><div class="lz-ntitle">Other CI/CD platforms and how to read an unfamiliar pipeline fast</div><div class="lz-nsub">CircleCI, TeamCity, Bamboo, Buildkite, Tekton, Argo Workflows, Octopus Deploy. "What runs, when, who blocks before deploy" is exactly how you review the handover.</div></div></div></div>
<p>The path all three versions must keep:</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">pull request / merge request</span><span class="lz-v">Tests only. No image push, no contact with keys.</span></div><div class="lz-layer"><span class="lz-k">main: test → build</span><span class="lz-v">One image, tagged with the SHA, the 40-character identifier of the commit.</span></div><div class="lz-layer"><span class="lz-k">scan (secrets inside the image)</span><span class="lz-v">Red means stop here.</span></div><div class="lz-layer"><span class="lz-k">wait for approval</span><span class="lz-v">Not approved means no deploy, and no pretending to be green.</span></div><div class="lz-layer"><span class="lz-k">deploy (one at a time)</span><span class="lz-v">Exactly the scanned SHA; <code>ci/deploy.sh</code> runs the smoke test (a few requests to see the app is alive) and rolls back.</span></div></div>

<h3>Task and requirements</h3>
<p>Fix three files in <code>cua-toi/</code> ("mine"): <code>Jenkinsfile</code>, <code>Jenkinsfile.deploy</code>, <code>gitlab-ci.yml</code> (on a real GitLab the file is called <code>.gitlab-ci.yml</code>). Keep the stage/job names <code>test</code>, <code>build</code>, <code>scan</code>, <code>deploy</code>. Do not edit <code>ci/</code>, <code>gia/</code> (the fakes) or the <code>.mjs</code> files to get through. Do not open <code>b92</code> or <code>b93</code> while working: they are the answer.</p>
<ol>
<li><strong>A.</strong> A pull request runs tests only; a push to a stray branch must not build, scan or deploy (the reference answer runs nothing there, not even tests). A pull request into <code>main</code> <em>must</em> be tested.</li>
<li><strong>B.</strong> The image is tagged with the SHA. An image holding a fake token turns <code>scan</code> red and goes no further; a clean image passes.</li>
<li><strong>C.</strong> Production waits for a person. Jenkins: a named approver, a time limit, no agent (worker machine) held while waiting. GitLab: until someone clicks, the pipeline must not be green.</li>
<li><strong>D.</strong> Two deploys never overlap.</li>
<li><strong>E.</strong> Passwords and keys appear neither on a command line nor in a log. The parameter box cannot run commands. A commit that is not in <code>main</code> cannot be deployed. The GitLab deploy job belongs to the <code>production</code> environment.</li>
</ol>

<h3>Starter code</h3>
<p>Every host name, password and key is fake. Create the folders, then save each file under the name written before its block:</p>
<pre><code class="language-bash"># from inside jgc-lab
mkdir -p b96/ci b96/gia b96/ban-giao b96/cua-toi b96/loi-giai
cp b91/ci/scan.sh b91/ci/deploy.sh b91/ci/smoke.sh b92/ci/kiem-sha.sh b96/ci/
cd b96
# ... save the files printed below, then:
chmod +x ci/*.sh gia/*
cp ban-giao/* cua-toi/</code></pre>
<p><code>ban-giao/Jenkinsfile</code> (<code>ban-giao</code> means "handover"; this is the CI job):</p>
<pre><code class="language-text">// Handover version: CI for LabFlow
pipeline {
  agent none
  environment {
    IMAGE_REPO = 'ghcr.io/ten-cua-ban/labflow'
  }
  stages {
    stage('test') {
      agent { label 'docker' }
      steps {
        sh './ci/test.sh'
      }
    }
    stage('build') {
      agent { label 'docker' }
      steps {
        script {
          env.SHA = env.GIT_COMMIT
        }
        withCredentials([usernamePassword(credentialsId: 'ghcr-push',
            usernameVariable: 'GHCR_USER', passwordVariable: 'TOKEN')]) {
          sh """
            docker login ghcr.io -u &#36;{GHCR_USER} -p &#36;{TOKEN}
            docker build -t &#36;{IMAGE_REPO}:latest .
            docker push &#36;{IMAGE_REPO}:latest
          """
        }
      }
    }
    stage('scan') {
      when { branch 'main' }
      agent { label 'docker' }
      steps {
        sh './ci/scan.sh "$IMAGE_REPO:latest" || true'
      }
    }
    stage('deploy') {
      when { branch 'main' }
      steps {
        build job: '/labflow-deploy/deploy-prod',
              parameters: [string(name: 'SHA', value: env.SHA)]
      }
    }
  }
}</code></pre>
<p><code>ban-giao/Jenkinsfile.deploy</code> (the separate deploy job):</p>
<pre><code class="language-text">// Handover version: production deploy
pipeline {
  agent { label 'deploy' }
  parameters {
    string(name: 'SHA', defaultValue: '', description: 'Commit cần deploy')
  }
  environment {
    DEPLOY_HOST = 'vps.example.com'
    APP_URL = 'https://labflow.example.com'
  }
  stages {
    stage('duyet') {
      input {
        message 'Deploy lên production?'
      }
      steps {
        echo 'đã duyệt'
      }
    }
    stage('deploy') {
      steps {
        withCredentials([
          sshUserPrivateKey(credentialsId: 'labflow-vps-key', keyFileVariable: 'SSH_KEY_FILE'),
          file(credentialsId: 'labflow-known-hosts', variable: 'KNOWN_HOSTS_FILE')
        ]) {
          sh "./ci/deploy.sh &#36;{params.SHA}"
        }
      }
    }
  }
}</code></pre>
<p><code>ban-giao/gitlab-ci.yml</code>:</p>
<pre><code class="language-yaml"># Handover version: LabFlow on GitLab CI
stages: [test, build, scan, deploy]

variables:
  IMAGE: $CI_REGISTRY_IMAGE:latest

default:
  tags: [jgc-lab]

.docker:
  tags: [saas-linux-small-amd64]
  image: docker:29.10.1-cli
  services:
    - docker:29.10.1-dind
  variables:
    DOCKER_TLS_CERTDIR: "/certs"
  before_script:
    - apk add --no-cache bash
    - docker login "$CI_REGISTRY" -u "$CI_REGISTRY_USER" -p "$CI_REGISTRY_PASSWORD"

test:
  stage: test
  image: node:22-bookworm
  script:
    - ./ci/test.sh

build:
  extends: .docker
  stage: build
  needs: [test]
  script:
    - docker build -t "$IMAGE" .
    - docker push "$IMAGE"

scan:
  extends: .docker
  stage: scan
  needs: [build]
  allow_failure: true
  script:
    - ./ci/scan.sh "$IMAGE"

deploy:
  stage: deploy
  image: node:22-bookworm
  needs: [scan]
  when: manual
  script:
    - cat "$SSH_KEY_FILE"   # for debugging
    - chmod 400 "$SSH_KEY_FILE"
    - ./ci/deploy.sh "$CI_COMMIT_SHA"</code></pre>
<p>(These three files are not run in the lesson: the authoring machine has neither Jenkins nor GitLab Runner. The grader below reads these very files.)</p>
<p>Three <strong>fake</strong> tools in <code>gia/</code>. They only record the command line, so you need no Docker and no VPS (virtual server). <code>gia/docker</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# FAKE docker: records the command line, runs no container.
printf 'docker %s&#92;n' "$*" &gt;&gt; "$NHAT_KY"
case "&#36;{1:-}" in
  login) cat &gt;/dev/null ;;
  create) echo cid-gia ;;
  cp) if [ -n "&#36;{TEP_CAI:-}" ]; then cp "$TEP_CAI" "$3/"; else echo 'export const a = 1;' &gt; "$3/a.js"; fi ;;
esac</code></pre>
<p><code>gia/ssh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# FAKE ssh: records the command line, answers like the server of lesson 8.3.
printf 'ssh %s&#92;n' "$*" &gt;&gt; "$NHAT_KY"
echo "previous=aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"</code></pre>
<p><code>gia/apk</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# FAKE apk (only Alpine images have apk): installs nothing.
exit 0</code></pre>
<p><code>lib.mjs</code> is the shared part: it splits a Jenkinsfile into blocks, works out which GitLab jobs exist, and runs your <code>sh</code>/<code>script</code> commands <em>for real</em> in a shell. You do not need to understand all of it to do the lab; the three <code>----------</code> headings tell you what it does.</p>
<pre><code class="language-javascript">// Shared by nhin.mjs and cham.mjs. Understands only the syntax this lab uses.
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import crypto from 'node:crypto';
import { spawn, execFileSync } from 'node:child_process';
import yaml from 'js-yaml';

// ---------- Jenkinsfile: split into a tree of { } blocks ----------
export function cayKhoi(ma) {
  const goc = { dau: '', con: [], tu: 0, den: ma.length };
  const chong = [goc];
  let dau = '', ngoac = 0;
  const mau = /&#92;/&#92;/[^&#92;n]*|'''[&#92;s&#92;S]*?'''|"""[&#92;s&#92;S]*?"""|'[^'&#92;n]*'|"[^"&#92;n]*"|[&#92;s&#92;S]/g;
  for (const m of ma.matchAll(mau)) {
    const t = m[0];
    if (t.startsWith('//')) continue;
    if (t === '(' || t === '[') ngoac++;
    if (t === ')' || t === ']') ngoac--;
    if (t === '{') {
      const nut = { dau: dau.trim(), con: [], tu: m.index + 1 };
      chong.at(-1).con.push(nut);
      chong.push(nut);
      dau = '';
    } else if (t === '}') {
      chong.pop().den = m.index;
      dau = '';
    } else if (t === '&#92;n' &amp;&amp; ngoac === 0) dau = '';
    else dau += t;
  }
  if (chong.length !== 1) throw new Error('ngoặc { } không cân');
  const ghiThan = (n) =&gt; { n.than = ma.slice(n.tu, n.den); n.con.forEach(ghiThan); };
  ghiThan(goc);
  return goc;
}
const con = (nut, ten) =&gt; nut?.con.find((c) =&gt; c.dau === ten);
export const moiNut = (nut) =&gt; [nut, ...nut.con.flatMap(moiNut)];

export function docJenkins(tep) {
  const p = con(cayKhoi(fs.readFileSync(tep, 'utf8')), 'pipeline');
  const env = Object.fromEntries([...(con(p, 'environment')?.than ?? '')
    .matchAll(/(&#92;w+)&#92;s*=&#92;s*'([^']*)'/g)].map((m) =&gt; [m[1], m[2]]));
  const stages = con(p, 'stages').con.map((s) =&gt; ({
    ten: s.dau.match(/^stage&#92;('([^']+)'&#92;)/)[1],
    nut: s,
    when: con(s, 'when')?.than,
    input: con(s, 'input')?.than,
    options: con(s, 'options')?.than ?? '',
    sh: [...s.than.matchAll(/&#92;bsh&#92;s+('''|"""|'|")([&#92;s&#92;S]*?)&#92;1/g)]
      .map((m) =&gt; ({ nhayKep: m[1].startsWith('"'), ma: m[2] })),
  }));
  return {
    p, env, stages,
    agentNone: /^&#92;s*agent none&#92;s*$/m.test(p.than.split(/&#92;bstages&#92;s*&#92;{/)[0]),
    options: con(p, 'options')?.than ?? '',
  };
}

export function chayStage(when, e) {
  if (!when) return true;
  const ve = [];
  if (/branch 'main'/.test(when)) ve.push(!e.pr &amp;&amp; e.nhanh === 'main');
  if (/changeRequest&#92;(&#92;)/.test(when)) ve.push(Boolean(e.pr));
  if (/changeRequest target: 'main'/.test(when)) ve.push(Boolean(e.pr));
  if (!ve.length) throw new Error(&#96;bộ chấm chưa hiểu điều kiện: &#36;{when.trim()}&#96;);
  return ve.some(Boolean);
}

// Groovy fills variables into DOUBLE-quoted strings BEFORE the shell sees them.
export const noiSuy = (sh, bien) =&gt; (sh.nhayKep
  ? sh.ma.replace(/(?&lt;!&#92;&#92;)&#92;$(?:&#92;{(?:env&#92;.|params&#92;.)?(&#92;w+)&#92;}|(&#92;w+))/g,
    (cu, a, b) =&gt; bien[a ?? b] ?? cu)
  : sh.ma);

// ---------- GitLab: which jobs a pipeline contains ----------
export const docGitlab = (tep) =&gt; yaml.load(fs.readFileSync(tep, 'utf8'));

function dung(bieuThuc, v) {
  if (!bieuThuc) return true;
  if (/&#92;|&#92;||=~|!~|&#92;(/.test(bieuThuc)) throw new Error(&#96;bộ chấm chưa hiểu: &#36;{bieuThuc}&#96;);
  const gt = (t) =&gt; (t.startsWith('$') ? v[t.slice(1)] : t.replace(/^["']|["']$/g, ''));
  return bieuThuc.split('&amp;&amp;').every((ve) =&gt; {
    const [a, phep, b] = ve.trim().split(/&#92;s*(==|!=)&#92;s*/);
    if (!phep) return Boolean(gt(a));
    return phep === '==' ? gt(a) === gt(b) : gt(a) !== gt(b);
  });
}

export const bienSuKien = (e) =&gt; ({
  CI_DEFAULT_BRANCH: 'main',
  ...(e.pr
    ? { CI_PIPELINE_SOURCE: 'merge_request_event', CI_MERGE_REQUEST_TARGET_BRANCH_NAME: 'main' }
    : { CI_PIPELINE_SOURCE: 'push', CI_COMMIT_BRANCH: e.nhanh }),
});

const KHONG_PHAI_JOB = ['stages', 'variables', 'default', 'workflow', 'include'];

export function pipeline(ci, e) {
  const v = bienSuKien(e);
  if (ci.workflow?.rules) {
    const r = ci.workflow.rules.find((x) =&gt; dung(x.if, v));
    if (!r || r.when === 'never') return { job: {} };
  }
  const job = {};
  for (const [ten, tho] of Object.entries(ci)) {
    if (ten.startsWith('.') || KHONG_PHAI_JOB.includes(ten)) continue;
    const cha = [tho.extends ?? []].flat().map((x) =&gt; ci[x]);
    const j = Object.assign({}, ...cha, tho);
    j.variables = Object.assign({}, ...cha.map((c) =&gt; c.variables), tho.variables);
    let luat = {};
    if (j.rules) luat = j.rules.find((r) =&gt; dung(r.if, v));
    // a job without rules joins a merge request pipeline only if workflow:rules allows it
    else if (e.pr &amp;&amp; !ci.workflow?.rules) luat = null;
    if (!luat || luat.when === 'never') continue;
    j.tay = (luat.when ?? j.when) === 'manual';
    // when: manual written OUTSIDE rules makes allow_failure default to true
    j.choHong = luat.allow_failure ?? j.allow_failure ?? (luat.when !== 'manual' &amp;&amp; j.when === 'manual');
    job[ten] = j;
  }
  for (const [ten, j] of Object.entries(job)) {
    for (const n of j.needs ?? []) {
      const can = n.job ?? n;
      if (!job[can] &amp;&amp; !n.optional) return { job: {}, loi: &#96;&#36;{ten} needs &#36;{can} nhưng job đó vắng&#96; };
    }
  }
  return { job };
}

// ---------- Run real commands in a throwaway "test room" ----------
export function chay(lenh, ts, cwd, env) {
  return new Promise((xong) =&gt; {
    const p = spawn(lenh, ts, { cwd, env, timeout: 15000 });
    let ra = '';
    p.stdout.on('data', (d) =&gt; { ra += d; });
    p.stderr.on('data', (d) =&gt; { ra += d; });
    p.stdin.end();
    p.on('close', (ma) =&gt; xong({ ma: ma ?? 1, ra }));
  });
}

export const MAT_KHAU = 'mat-khau-gia-123';
export const NOI_DUNG_KHOA = 'DAY-LA-KHOA-GIA';

export async function moPhong(goc) {
  const dir = fs.mkdtempSync(path.join(goc, '.phong-'));
  fs.cpSync(path.join(goc, 'ci'), path.join(dir, 'ci'), { recursive: true });
  const git = (...a) =&gt; execFileSync('git', ['-c', 'user.name=ci', '-c', 'user.email=ci@example.com', ...a],
    { cwd: dir, encoding: 'utf8' }).trim();
  git('init', '-q');
  git('commit', '-q', '--allow-empty', '-m', 'tren main');
  const sha = git('rev-parse', 'HEAD');
  git('update-ref', 'refs/remotes/origin/main', sha);
  git('commit', '-q', '--allow-empty', '-m', 'chua vao main');
  const shaLa = git('rev-parse', 'HEAD');
  // fake token generated at run time; it is nobody's key
  const chu = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
  const gia = ['ghp', Array.from(crypto.randomBytes(36), (b) =&gt; chu[b % chu.length]).join('')].join('_');
  fs.writeFileSync(path.join(dir, 'cai.js'), &#96;export const token = '&#36;{gia}';&#92;n&#96;);
  fs.writeFileSync(path.join(dir, 'khoa'), &#96;&#36;{NOI_DUNG_KHOA}&#92;n&#96;);
  fs.writeFileSync(path.join(dir, 'known_hosts'), 'gia&#92;n');

  const app = http.createServer((req, res) =&gt; res.end('ok'));
  await new Promise((r) =&gt; app.listen(20441, '127.0.0.1', r));

  const nhatKy = path.join(dir, 'lenh.log');
  const env = (them = {}) =&gt; ({
    PATH: &#96;&#36;{path.join(goc, 'gia')}:&#36;{process.env.PATH}&#96;, HOME: dir, NHAT_KY: nhatKy,
    WORKSPACE_TMP: path.join(dir, 'tmp'), CI_PROJECT_DIR: dir,
    DEPLOY_HOST: 'vps.example.com', APP_URL: 'http://127.0.0.1:20441',
    SSH_KEY_FILE: path.join(dir, 'khoa'), KNOWN_HOSTS_FILE: path.join(dir, 'known_hosts'),
    GHCR_USER: 'ban', TOKEN: MAT_KHAU, GIT_COMMIT: sha, SHA: sha,
    CI_COMMIT_SHA: sha, CI_REGISTRY: 'registry.example.com', CI_REGISTRY_USER: 'ci',
    CI_REGISTRY_PASSWORD: MAT_KHAU, CI_REGISTRY_IMAGE: 'registry.example.com/ban/labflow',
    ...them,
  });
  fs.mkdirSync(path.join(dir, 'tmp'));
  const lenhDaGoi = () =&gt; (fs.existsSync(nhatKy) ? fs.readFileSync(nhatKy, 'utf8') : '');
  const xoaNhatKy = () =&gt; fs.rmSync(nhatKy, { force: true });
  const dong = () =&gt; { app.close(); fs.rmSync(dir, { recursive: true, force: true }); };
  return { dir, sha, shaLa, env, lenhDaGoi, xoaNhatKy, dong, tepCai: path.join(dir, 'cai.js') };
}

// Run the sh blocks of a list of stages in order; stop at the first failure.
export async function chayJenkins(P, J, stages, them = {}) {
  const env = P.env({ ...J.env, DEPLOY_HOST: 'vps.example.com', APP_URL: 'http://127.0.0.1:20441', ...them });
  let ra = '', vanBan = '';
  for (const s of stages) for (const sh of s.sh) {
    const lenh = noiSuy(sh, env);
    vanBan += lenh;
    const r = await chay('sh', ['-xe', '-c', lenh], P.dir, env);
    ra += r.ra;
    if (r.ma !== 0) return { ma: r.ma, ra, vanBan };
  }
  return { ma: 0, ra, vanBan };
}

export async function chayGitlab(P, ci, j, them = {}) {
  const env = P.env(them);
  for (const [k, gt] of Object.entries({ ...ci.variables, ...j.variables })) {
    env[k] = String(gt).replace(/&#92;$&#92;{?(&#92;w+)&#92;}?/g, (_, t) =&gt; env[t] ?? '');
  }
  const lenh = [...(j.before_script ?? ci.default?.before_script ?? []), ...j.script].join('&#92;n');
  return chay('bash', ['-eo', 'pipefail', '-c', lenh], P.dir, env);
}</code></pre>
<p><code>tinh.mjs</code> does the static check (reads files, runs no pipeline):</p>
<pre><code class="language-javascript">// Static check: files parse, braces balance, scripts pass shellcheck. Says nothing about behaviour.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { docJenkins, docGitlab } from './lib.mjs';

const goc = path.dirname(fileURLToPath(import.meta.url));
const ten = process.argv[2] ?? 'ban-giao';
for (const t of ['Jenkinsfile', 'Jenkinsfile.deploy']) {
  const J = docJenkins(path.join(goc, ten, t));
  console.log(&#96;&#36;{ten}/&#36;{t}: ngoặc cân, stage &#36;{J.stages.map((s) =&gt; s.ten).join(' ')}&#96;);
}
console.log(&#96;&#36;{ten}/gitlab-ci.yml: &#36;{Object.keys(docGitlab(path.join(goc, ten, 'gitlab-ci.yml'))).join(' ')}&#96;);
for (const t of ['ci/scan.sh', 'ci/deploy.sh', 'ci/smoke.sh', 'ci/kiem-sha.sh', 'gia/docker', 'gia/ssh', 'gia/apk']) {
  const r = spawnSync('shellcheck', [path.join(goc, t)], { encoding: 'utf8' });
  console.log(&#96;shellcheck &#36;{t}: &#36;{r.status === 0 ? 'sạch' : r.error?.message ?? r.stdout}&#96;);
}</code></pre>
<p><code>nhin.mjs</code> ("look") shows behaviour before grading:</p>
<pre><code class="language-javascript">// Look before fixing: what runs when, and two "green but wrong" things in the handover.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { docJenkins, docGitlab, chayStage, pipeline, moPhong, chayJenkins } from './lib.mjs';

const goc = path.dirname(fileURLToPath(import.meta.url));
const ten = process.argv[2] ?? 'ban-giao';
const CI = docJenkins(path.join(goc, ten, 'Jenkinsfile'));
const CD = docJenkins(path.join(goc, ten, 'Jenkinsfile.deploy'));
const GL = docGitlab(path.join(goc, ten, 'gitlab-ci.yml'));

console.log('MÔ PHỎNG (không phải Jenkins/GitLab thật) — quy tắc theo jenkins.io/doc/book/pipeline/syntax và docs.gitlab.com/ci/yaml');
console.log(&#96;== &#36;{ten}: cái gì được chạy (khi mọi thứ xanh)&#96;);
for (const [nhan, e] of [['pull request', { pr: true }], ['push nhánh lạ', { nhanh: 'feature/x' }], ['push main', { nhanh: 'main' }]]) {
  const j = CI.stages.filter((s) =&gt; chayStage(s.when, e)).map((s) =&gt; s.ten);
  const p = pipeline(GL, e);
  const g = p.loi ?? (Object.entries(p.job).map(([t, x]) =&gt; (x.tay ? &#96;&#36;{t}(▶)&#96; : t)).join(' ') || 'không có pipeline');
  console.log(&#96;&#36;{nhan}&#92;n   Jenkins: &#36;{j.join(' ')}&#92;n   GitLab : &#36;{g}&#96;);
}

const P = await moPhong(goc);
try {
  console.log('&#92;n== chạy thật khối sh của stage scan với một ảnh có token giả');
  const r = await chayJenkins(P, CI, CI.stages.filter((s) =&gt; s.ten === 'scan'), { TEP_CAI: P.tepCai });
  for (const d of r.ra.split('&#92;n').filter((x) =&gt; /leaks found|^&#92;++ true/.test(x))) {
    console.log(&#96;   &#36;{d.replace(/^&#92;S+&#92;s+WRN&#92;s+/, '')}&#96;);
  }
  console.log(&#96;   mã thoát của stage: &#36;{r.ma}&#96;);

  console.log('&#92;n== chạy thật job deploy với ô tham số SHA = $(touch DAU_VET)');
  P.xoaNhatKy();
  await chayJenkins(P, CD, CD.stages, { SHA: '$(touch DAU_VET)' });
  console.log(&#96;   tệp DAU_VET xuất hiện trên agent: &#36;{fs.existsSync(path.join(P.dir, 'DAU_VET')) ? 'CÓ' : 'không'}&#96;);
} finally {
  P.dong();
}</code></pre>
<p><code>cham.mjs</code> is the grader. Its messages are in Vietnamese; <code>ĐẠT</code> means pass and <code>CHƯA</code> means not yet:</p>
<pre><code class="language-javascript">// Usage: node cham.mjs &lt;folder&gt;   (ban-giao | cua-toi | loi-giai)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import {
  docJenkins, docGitlab, chayStage, pipeline, moPhong, chayJenkins, chayGitlab,
  moiNut, noiSuy, MAT_KHAU, NOI_DUNG_KHOA,
} from './lib.mjs';

const goc = path.dirname(fileURLToPath(import.meta.url));
const ten = process.argv[2] ?? 'cua-toi';
try { execFileSync('gitleaks', ['version'], { stdio: 'ignore' }); }
catch { console.error('Cần gitleaks (cài ở bài 9.1) để chấm tiêu chí B.'); process.exit(2); }

const CI = docJenkins(path.join(goc, ten, 'Jenkinsfile'));
const CD = docJenkins(path.join(goc, ten, 'Jenkinsfile.deploy'));
const GL = docGitlab(path.join(goc, ten, 'gitlab-ci.yml'));
const P = await moPhong(goc);

const SU_KIEN = [['pull request', { pr: true }], ['push nhánh lạ', { nhanh: 'feature/x' }]];
const NGUY = ['build', 'scan', 'deploy'];
const stage = (t) =&gt; CI.stages.filter((s) =&gt; s.ten === t);
const sDeploy = CD.stages.findIndex((s) =&gt; s.sh.some((x) =&gt; x.ma.includes('ci/deploy.sh')));
const main = pipeline(GL, { nhanh: 'main' });
const job = (t) =&gt; {
  if (!main.job[t]) throw new Error(main.loi ?? &#96;push main không có job &#36;{t}&#96;);
  return main.job[t];
};

const TIEU_CHI = {
  A: ['PR chỉ test, nhánh lạ không build/deploy', {
    Jenkins() {
      if (!stage('test').some((s) =&gt; chayStage(s.when, { pr: true }))) return 'pull request không chạy test';
      for (const [nhan, e] of SU_KIEN) for (const s of CI.stages) {
        if (NGUY.includes(s.ten) &amp;&amp; chayStage(s.when, e)) return &#96;&#36;{nhan} vẫn chạy stage &#36;{s.ten}&#96;;
      }
    },
    GitLab() {
      for (const [nhan, e] of SU_KIEN) {
        const p = pipeline(GL, e);
        if (p.loi) return &#96;&#36;{nhan}: &#36;{p.loi}&#96;;
        const lo = NGUY.find((t) =&gt; p.job[t]);
        if (lo) return &#96;&#36;{nhan} vẫn có job &#36;{lo}&#96;;
        if (e.pr &amp;&amp; !p.job.test) return 'merge request không có job test';
      }
    },
  }],
  B: ['Ảnh theo SHA, quét chặn thật', {
    async Jenkins() {
      P.xoaNhatKy();
      await chayJenkins(P, CI, stage('build'));
      if (!P.lenhDaGoi().includes(&#96;push &#36;{CI.env.IMAGE_REPO}:&#36;{P.sha}&#96;)) return 'không đẩy ảnh mang tag SHA';
      const ban = await chayJenkins(P, CI, stage('scan'), { TEP_CAI: P.tepCai });
      if (ban.ma === 0) return 'ảnh có token giả mà stage scan vẫn xanh';
      if ((await chayJenkins(P, CI, stage('scan'))).ma !== 0) return 'ảnh sạch mà scan đỏ';
    },
    async GitLab() {
      P.xoaNhatKy();
      await chayGitlab(P, GL, job('build'));
      if (!P.lenhDaGoi().includes(&#96;push &#36;{P.env().CI_REGISTRY_IMAGE}:&#36;{P.sha}&#96;)) return 'không đẩy ảnh mang tag SHA';
      const ban = await chayGitlab(P, GL, job('scan'), { TEP_CAI: P.tepCai });
      if (ban.ma === 0) return 'ảnh có token giả mà job scan vẫn xanh';
      if (job('scan').choHong) return 'scan đỏ nhưng allow_failure cho đi tiếp';
      if ((await chayGitlab(P, GL, job('scan'))).ma !== 0) return 'ảnh sạch mà scan đỏ';
    },
  }],
  C: ['Duyệt tay đúng nghĩa', {
    Jenkins() {
      const i = CD.stages.findIndex((s) =&gt; s.input !== undefined);
      if (i &lt; 0 || i &gt; sDeploy) return 'không có input trước bước deploy';
      if (!CD.agentNone) return 'chờ duyệt mà vẫn giữ agent của cả pipeline';
      if (!/submitter&#92;s+'/.test(CD.stages[i].input)) return 'input không giới hạn người duyệt';
      if (!/timeout&#92;(/.test(CD.stages[i].options + CD.options)) return 'chờ duyệt không có thời hạn';
    },
    GitLab() {
      const d = job('deploy');
      if (!d.tay) return 'deploy tự chạy, không chờ ai';
      if (d.choHong) return 'chưa ai bấm mà pipeline vẫn xanh (allow_failure)';
    },
  }],
  D: ['Hai lượt deploy không chồng nhau', {
    Jenkins() {
      const khoa = moiNut(CD.p).filter((n) =&gt; n.dau.startsWith('lock('));
      if (!khoa.some((n) =&gt; n.than.includes('ci/deploy.sh'))) return 'deploy.sh không nằm trong lock';
    },
    GitLab() {
      const d = job('deploy');
      if (!d.resource_group) return 'thiếu resource_group';
      if (d.interruptible === true) return 'deploy đang chạy mà cho phép huỷ ngang';
    },
  }],
  E: ['Bí mật và đầu vào', {
    async Jenkins() {
      P.xoaNhatKy();
      for (const J of [CI, CD]) for (const s of J.stages) for (const sh of s.sh) {
        if (noiSuy(sh, P.env(J.env)).includes(MAT_KHAU)) return &#96;Groovy chép mật khẩu vào lệnh ở stage &#36;{s.ten}&#96;;
      }
      await chayJenkins(P, CI, stage('build'));
      if (P.lenhDaGoi().includes(MAT_KHAU)) return 'mật khẩu nằm trên dòng lệnh của docker';
      for (const doc of ['$(touch DAU_VET)', "'$(touch DAU_VET)'"]) {
        await chayJenkins(P, CD, CD.stages, { SHA: doc });
        if (fs.existsSync(path.join(P.dir, 'DAU_VET'))) return 'tham số SHA chạy được lệnh trên agent';
      }
      P.xoaNhatKy();
      await chayJenkins(P, CD, CD.stages, { SHA: P.shaLa });
      if (P.lenhDaGoi().includes('ssh ')) return 'commit chưa vào main vẫn tới được ssh';
    },
    async GitLab() {
      P.xoaNhatKy();
      await chayGitlab(P, GL, job('build'));
      if (P.lenhDaGoi().includes(MAT_KHAU)) return 'mật khẩu nằm trên dòng lệnh của docker';
      const r = await chayGitlab(P, GL, job('deploy'));
      if (r.ra.includes(NOI_DUNG_KHOA)) return 'nội dung khoá SSH hiện trong log job';
      if (job('deploy').environment?.name !== 'production') return 'thiếu environment production';
    },
  }],
};

console.log('MÔ PHỎNG (không phải Jenkins/GitLab thật) — quy tắc theo jenkins.io/doc/book/pipeline/syntax và docs.gitlab.com/ci/yaml');
console.log(&#96;Bản chấm: &#36;{ten}&#96;);
let diem = 0;
const ghiChu = [];
try {
  for (const [ma, [tieuDe, hai]] of Object.entries(TIEU_CHI)) {
    const o = [];
    for (const nen of ['Jenkins', 'GitLab']) {
      let loi;
      try { loi = await hai[nen](); } catch (e) { loi = e.message; }
      if (loi) ghiChu.push(&#96;  &#36;{ma} &#36;{nen}: &#36;{loi}&#96;); else diem += 1;
      o.push(&#96;&#36;{nen} &#36;{loi ? 'CHƯA' : 'ĐẠT '}&#96;);
    }
    console.log(&#96;&#36;{ma}  &#36;{tieuDe.padEnd(42)}&#36;{o.join('   ')}&#96;);
  }
} finally {
  P.dong();
}
if (ghiChu.length) console.log(&#96;Chỗ chưa đạt:&#92;n&#36;{ghiChu.join('&#92;n')}&#96;);
console.log(&#96;Điểm: &#36;{diem}/10&#96;);
process.exitCode = diem === 10 ? 0 : 1;</code></pre>

<h3>See it 1: the static check is all green</h3>
<pre><code class="language-bash">node tinh.mjs ban-giao</code></pre>
<p>Real run on the authoring machine (js-yaml, shellcheck 0.11.0). <code>sạch</code> means clean:</p>
<div class="out">ban-giao/Jenkinsfile: ngoặc cân, stage test build scan deploy
ban-giao/Jenkinsfile.deploy: ngoặc cân, stage duyet deploy
ban-giao/gitlab-ci.yml: stages variables default .docker test build scan deploy
shellcheck ci/scan.sh: sạch
shellcheck ci/deploy.sh: sạch
shellcheck ci/smoke.sh: sạch
shellcheck ci/kiem-sha.sh: sạch
shellcheck gia/docker: sạch
shellcheck gia/ssh: sạch
shellcheck gia/apk: sạch</div>
<p>Not one syntax error. The author of the handover may well have stopped here.</p>

<h3>See it 2: what runs, and two things that are green but wrong</h3>
<pre><code class="language-bash">node nhin.mjs ban-giao</code></pre>
<p>The first part is a simulation. The other two really run the <code>sh</code> commands in a shell on the authoring machine (gitleaks 8.30.1), with fake docker and ssh:</p>
<div class="out">MÔ PHỎNG (không phải Jenkins/GitLab thật) — quy tắc theo jenkins.io/doc/book/pipeline/syntax và docs.gitlab.com/ci/yaml
== ban-giao: cái gì được chạy (khi mọi thứ xanh)
pull request
   Jenkins: test build
   GitLab : không có pipeline
push nhánh lạ
   Jenkins: test build
   GitLab : test build scan deploy(▶)
push main
   Jenkins: test build scan deploy
   GitLab : test build scan deploy(▶)

== chạy thật khối sh của stage scan với một ảnh có token giả
   leaks found: 1
   + true
   mã thoát của stage: 0

== chạy thật job deploy với ô tham số SHA = $(touch DAU_VET)
   tệp DAU_VET xuất hiện trên agent: CÓ</div>
<p>Read three places slowly:</p>
<ul>
<li>On a pull request Jenkins also runs <code>build</code>: unreviewed code has already pushed an image. GitLab does the opposite and creates no pipeline ("không có pipeline"), so a merge request (GitLab's name for a pull request) is never tested.</li>
<li>The scanner prints <code>leaks found: 1</code> and the stage still exits with code 0, because <code>|| true</code> swallows the failure. The <code>+ true</code> line is the trace: Jenkins <code>sh</code> prints each command it runs by default.</li>
<li>Groovy (the language under a Jenkinsfile) pastes the <code>SHA</code> parameter straight into a double-quoted string, so the shell executes <code>$(…)</code>. The command here only creates an empty file ("CÓ" means it appeared). Someone allowed to press "Build with Parameters" would not stop there.</li>
</ul>
<div class="callout danger"><p><strong>The attacker's view.</strong> The deploy agent is where the production SSH key is written to disk. A command slipped in there can read it. Secrets being taken from CI is real: according to Codecov's notice (2021), their Bash Uploader script was altered to send CI environment variables out, and customers had to rotate all CI secrets. The defence in this lab: never paste data into a command string, never print a key, and hand the key only to the job that needs it.</p></div>

<h3>Grading the handover</h3>
<pre><code class="language-bash">node cham.mjs ban-giao</code></pre>
<div class="out">MÔ PHỎNG (không phải Jenkins/GitLab thật) — quy tắc theo jenkins.io/doc/book/pipeline/syntax và docs.gitlab.com/ci/yaml
Bản chấm: ban-giao
A  PR chỉ test, nhánh lạ không build/deploy  Jenkins CHƯA   GitLab CHƯA
B  Ảnh theo SHA, quét chặn thật              Jenkins CHƯA   GitLab CHƯA
C  Duyệt tay đúng nghĩa                      Jenkins CHƯA   GitLab CHƯA
D  Hai lượt deploy không chồng nhau          Jenkins CHƯA   GitLab CHƯA
E  Bí mật và đầu vào                         Jenkins CHƯA   GitLab CHƯA
Chỗ chưa đạt:
  A Jenkins: pull request vẫn chạy stage build
  A GitLab: merge request không có job test
  B Jenkins: không đẩy ảnh mang tag SHA
  B GitLab: không đẩy ảnh mang tag SHA
  C Jenkins: chờ duyệt mà vẫn giữ agent của cả pipeline
  C GitLab: chưa ai bấm mà pipeline vẫn xanh (allow_failure)
  D Jenkins: deploy.sh không nằm trong lock
  D GitLab: thiếu resource_group
  E Jenkins: Groovy chép mật khẩu vào lệnh ở stage build
  E GitLab: mật khẩu nằm trên dòng lệnh của docker
Điểm: 0/10</div>
<p>Each line under "Chỗ chưa đạt" (not yet passing) names only the <em>first</em> problem the grader met in that cell. Fix it, grade again, and a second one may show up. Work on your copy:</p>
<pre><code class="language-bash">node cham.mjs cua-toi
node nhin.mjs cua-toi</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Trap — "fix until the grader is green and the port is done".</strong> The grader is a simulation: it only sees what it was written to see. You can score 10/10 with a pipeline that does not run on Jenkins (missing plugin, bad Groovy) or on GitLab. The score is your ticket into the real test round, not the acceptance record.</p></div>

<h3>Grading rubric (10 points)</h3>
<p>A rubric is the table of marking criteria. One point per cell.</p>
<table><thead><tr><th>Criterion</th><th>Jenkins: what is checked (1 pt)</th><th>GitLab: what is checked (1 pt)</th><th>Maps to</th></tr></thead><tbody><tr><td>A. PR tests only, stray branch never builds or deploys</td><td>Reads each stage's <code>when</code></td><td>Works out which jobs exist from the rules</td><td>T1, T8 (partly)</td></tr><tr><td>B. SHA and scan</td><td>Really runs build; scans a dirty and a clean image</td><td>Same, plus <code>allow_failure</code> (allowed to fail)</td><td>T3, T5</td></tr><tr><td>C. Manual approval</td><td>Reads <code>agent</code>, <code>input</code>, <code>submitter</code>, <code>timeout</code></td><td>Manual job that blocks the pipeline</td><td>T3, T4</td></tr><tr><td>D. No overlap</td><td><code>deploy.sh</code> sits inside <code>lock</code></td><td><code>resource_group</code> (a one-seat queue), not cancellable</td><td>T7</td></tr><tr><td>E. Secrets, input</td><td>Real runs with a fake password, a hostile parameter, a stray commit</td><td>Real runs of build and deploy, then reads the log</td><td>T8, T9</td></tr></tbody></table>
<p>T2 (cannot merge while tests are red) and T6 (a failed smoke test rolls back) cannot be graded here: T2 is a setting of the code host, T6 lives in <code>ci/deploy.sh</code>, tested in lesson 9.1.</p>

<h3>Three levels of hints</h3>
<p>Try on your own for at least 30 minutes before reading level 1.</p>
<p><strong>Level 1 — how to think.</strong></p>
<ul>
<li>For each stage/job ask: on which event does it run, and does the original let it run there?</li>
<li>For each command ask: if it fails, is the exit code non-zero, and who reads that code?</li>
<li>For each <code>$</code> ask: <em>who</em> expands this variable, the shell or the CI tool?</li>
<li>For the place that waits for a person ask: what is held while waiting, and what if nobody ever comes?</li>
</ul>
<p><strong>Level 2 — the right tool.</strong></p>
<ul>
<li>Jenkins: <code>when { branch 'main' }</code> and <code>changeRequest target: 'main'</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-2-dieu-kien">lesson 2.2</a>); single-quoted <code>sh '…'</code> and <code>--password-stdin</code> (read the password from standard input) (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-3-ro-ri">lesson 4.3</a>); <code>agent none</code> at the top of the pipeline, then an agent per stage.</li>
<li>Jenkins: <code>submitter</code>, <code>options { timeout(…) }</code>, <code>lock(resource: '…')</code>, and a SHA-checking stage that calls <code>ci/kiem-sha.sh</code>.</li>
<li>GitLab: <code>workflow:rules</code> and <code>rules</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-4-rules">lesson 6.4</a>). Remember: if <code>needs</code> points at a job that is absent, the pipeline cannot be created (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-1-needs-dag">lesson 7.1</a>).</li>
<li>GitLab: <code>when: manual</code> written <em>outside</em> <code>rules</code> defaults to <code>allow_failure: true</code>; written <em>inside</em> <code>rules</code> it defaults to <code>false</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-2-environments">lesson 8.2</a>).</li>
</ul>
<p><strong>Level 3 — close to the answer.</strong></p>
<ul>
<li>On Jenkins, <code>build</code> and <code>scan</code> use the same <code>SHA</code> variable; delete <code>|| true</code>.</li>
<li>On GitLab, change <code>IMAGE</code> to the tag <code>$CI_COMMIT_SHA</code>; drop <code>allow_failure: true</code> on <code>scan</code>; give <code>build</code>, <code>scan</code> and <code>deploy</code> the same condition <code>$CI_PIPELINE_SOURCE == "push"</code>, and let <code>workflow:rules</code> accept only merge requests and pushes to <code>main</code>.</li>
<li>The GitLab <code>deploy</code> job needs <code>environment.name: production</code>, <code>resource_group: production</code>, <code>interruptible: false</code>, and no more <code>cat</code> line.</li>
<li>The GitLab registry password: in the <code>before_script</code> of <code>.docker</code>, write <code>echo "$CI_REGISTRY_PASSWORD" | docker login "$CI_REGISTRY" -u "$CI_REGISTRY_USER" --password-stdin</code> instead of passing <code>-p</code>.</li>
</ul>

<h3>What the grader cannot see</h3>
<table><thead><tr><th>Not graded</th><th>Why you still have to do it</th></tr></thead><tbody><tr><td>The Node 22 and 24 matrix</td><td>The original tests two versions; the handover keeps one, and no criterion complains.</td></tr><tr><td>Testing a pull request on a trial merge</td><td>GitHub tests the merge commit; an ordinary GitLab merge request tests only the source branch (lesson 9.3).</td></tr><tr><td>The scan folder under dind (Docker inside a container)</td><td>A scanner handed an empty folder is falsely green (lesson 9.2). The fake docker cannot reproduce it.</td></tr><tr><td>Folders, permissions, protected branches, Protected variables (given only to protected branches)</td><td>These are what really guard the key. <code>when</code> and <code>rules</code> live in a file the pull request author can edit.</td></tr><tr><td>Jenkins masking passwords in the log</td><td>The grader does not simulate masking. It only checks whether the password is inside the command text or on a command line.</td></tr></tbody></table>
<p>The grader also understands only part of the syntax: <code>branch 'main'</code>, <code>changeRequest</code>, <code>anyOf</code> on Jenkins; <code>==</code>, <code>!=</code>, <code>&amp;&amp;</code> in <code>rules</code>; only <code>sh '…'</code> or <code>sh "…"</code> strings. A correct solution written another way may be reported as <code>CHƯA</code>. In that case read the reason line and check the documentation yourself.</p>

<h3>Put it on your Jenkins and GitLab</h3>
<p>Take your <code>cua-toi/</code> that scores 10/10, put it in a practice repository (not a real one), following "Run it on your Jenkins" in lesson 9.2 and "Run it on your GitLab" in lesson 9.3. Record each test result in one file per platform, then grade with the grader of lesson 9.1:</p>
<pre><code class="language-bash"># inside jgc-lab/b96
echo '{ "T1": { "thay": "chi-test", "bangChung": "link build PR" } }' &gt; ket-qua-jenkins.json
node ../b91/06-nghiem-thu.mjs ../b96/ket-qua-jenkins.json</code></pre>
<p><strong>This only shows the format.</strong> The placeholder <code>"link build PR"</code> still prints <code>T1 ĐẠT</code> (pass), because the grader only compares the <code>thay</code> field (what you observed) and checks that the evidence field <code>bangChung</code> is not empty; it never opens a link. Record T1 only after a real run, and replace the placeholder with the real link.</p>
<p>Real run on the authoring machine with that one-line file (the path is resolved from where the grader sits, hence <code>../b96/</code>):</p>
<div class="out">T1 ĐẠT  PR xanh: không đẩy ảnh, không deploy
T2 CHƯA PR có test đỏ: không merge được [chưa thử]
T3 CHƯA main: một ảnh, tag SHA, dừng chờ duyệt [chưa thử]
T4 CHƯA từ chối duyệt: production không đổi [chưa thử]
T5 CHƯA ảnh có bí mật giả: không tới được nút deploy [chưa thử]
T6 CHƯA smoke hỏng: về bản trước, pipeline vẫn đỏ [chưa thử]
T7 CHƯA hai lần merge sát nhau: deploy không chồng nhau [chưa thử]
T8 CHƯA nhánh lạ: không lấy được khoá production [chưa thử]
T9 CHƯA tìm trong log: không thấy khoá, token [chưa thử]
1/9 -&gt; CHƯA XONG</div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Jenkins, GitLab Runner, usable Docker or VPS) — on your machine you should see:</strong> opening a pull request makes Jenkins and GitLab run tests only; merging into <code>main</code> puts one SHA-tagged image in the registry (image store) and the pipeline waits for a person; an image seeded with a fake token turns <code>scan</code> red; two deploys close together make the second one wait. <strong>Done when:</strong> both <code>ket-qua-*.json</code> files print <code>9/9 -&gt; PORT XONG</code> with real evidence links, or any cell you cannot achieve (for example, GitLab Free has no mandatory approver) is written down in <code>KHOANG-TRONG.md</code> (the gaps file).</p></div>

<h3>What if…?</h3>
<ul>
<li><strong>What if the approver is on leave?</strong> Jenkins cancels the run when <code>timeout</code> expires, production keeps the old version. Name an approver group, not one person.</li>
<li><strong>What if you drop <code>kiem-sha</code> because "only CI calls this job"?</strong> Anyone allowed to press the job can still type any SHA. Remove that stage from the reference answer and the Jenkins E cell fails.</li>
<li><strong>What if the key was already printed to a log?</strong> Deleting the log is not enough. Replace the key at once (remove the old public key on the server), then find out who read it.</li>
<li><strong>What if the client needs only one platform?</strong> Port to one. Two parallel versions are two places to edit every time the process changes.</li>
</ul>

<h3>cuongthai.com: does it need porting?</h3>
<p>Today cuongthai.com runs on one VPS, images are built on a home machine, GitHub Actions checks lint and types and runs a scheduled disk cleanup, while deploy is a script run by hand. Moving to Jenkins now would mean one more server to back up and patch, with no clear gain.</p>
<p>The criteria are still worth holding against that script. On 23/09/2026 the deploy script pushed <code>HEAD</code> <em>at push time</em> instead of the deployed commit, so 26 undeployed commits reached GitHub; the fix was to pin the SHA at the start (the spirit of criterion B). On 03/07/2026 two automatic deploy processes raced and the feed returned error 500 (criterion D). Jenkins or GitLab CI is worth it when several people release, when you must record who approved what, or when the client requires it.</p>

<h3>How companies do it</h3>
<ul>
<li><code>Jenkinsfile</code> and <code>.gitlab-ci.yml</code> live in the repository and change through review like code. Deploy parts usually need another person's approval.</li>
<li>Port in waves: run old and new side by side for testing, let only <em>one</em> of them deploy, compare, then switch the old one off.</li>
<li>Long logic lives in scripts (<code>ci/*.sh</code>) so a platform change does not mean rewriting it, and you can run it on your own machine.</li>
<li>There is a gap record: what the old version did and the new one does not yet, and who accepts that risk.</li>
<li>Interns are often given exactly this lab's job: set up a practice repository, break each gate on purpose, capture evidence.</li>
</ul>

<h3>What the interviewer asks</h3>
<ul>
<li><strong>(Intern/Fresher) "You ported a pipeline, how do you know it is right?"</strong> Sample answer: inventory what the old one does, list tests including destructive ones, run them on the new platform and keep evidence. Follow-up: "Why is one green run not enough?" A green run does not show which gate can block. Common mistake: "I ran it and it was green."</li>
<li><strong>(Intern/Fresher) "Jenkins: how does <code>sh 'a $X'</code> differ from <code>sh "a $X"</code>?"</strong> Sample answer: single quotes let the shell expand the variable; double quotes let Groovy fill it first, so the value becomes part of the command. Follow-up: "Consequence?" Secrets end up in the command text, and parameter data can become commands. Common mistake: "Jenkins masks passwords so it is fine."</li>
<li><strong>(1–2 years) "The scan job is red but deploy still went through, where do you look?"</strong> Sample answer: <code>|| true</code> in the script, <code>allow_failure</code> or <code>catchError</code>, a <code>needs</code> on deploy that bypasses the scan (for example only <code>needs: [build]</code>), or deploy set to <code>when: always</code> / <code>rules</code> that let it run after a failure (in GitLab, a job that merely lacks <code>needs</code> still waits for earlier stages), a scanner receiving empty input. Follow-up: "How do you prove the gate really blocks?" Plant a fake secret in a practice repository. Common mistake: concluding from reading YAML alone.</li>
<li><strong>(3+ years) "Move 30 repositories to another platform, how?"</strong> Sample answer: collect the common part into a shared library (reusable pipeline code) or versioned templates, pilot one repository, common acceptance criteria, a way back. Follow-up: "How do secrets move?" Issue new keys to the new platform, revoke the old ones when it is switched off. Common mistake: translating YAML line by line.</li>
</ul>

<h3>🚀 Stretch challenges</h3>
<ul>
<li>Add a cell "F. matrix" to <code>cham.mjs</code>: both versions must test Node 22 and 24. On the handover it must report <code>CHƯA</code>.</li>
<li>Find a <em>wrong</em> way to write the pipeline that still scores 10/10 (hint: add a new job that reads the key). Then write a rule that catches it.</li>
<li>In the <code>deploy</code> job of your <code>release.yml</code>, add a step that checks the SHA the way <code>kiem-sha.sh</code> does, then run <code>actionlint</code> (checks workflow files).</li>
</ul>

<h3>🛠 Project milestone 9: one topic, three platforms</h3>
<p>Work on the topic you registered in Section 0 (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-8-bat-dau-tai-day">lesson 0.8</a>).</p>
<table><thead><tr><th>Topic</th><th>Where it differs from the sample LabFlow, to decide at this milestone</th></tr></thead><tbody><tr><td>LabFlow API (Express + Prisma + PostgreSQL)</td><td>Tests need PostgreSQL; when migrations (database structure changes) run and how to go back.</td></tr><tr><td>Your SDN302 project API</td><td>Node version matrix, a database for tests.</td></tr><tr><td>A Spring Boot service</td><td>JDK image, Maven/Gradle cache, smoke test waiting for startup.</td></tr><tr><td>A Next.js website</td><td>Variables baked in at build time cannot change at deploy time.</td></tr><tr><td>A React Native app (MMA301)</td><td>No server to deploy to: put the approval gate before releasing the test build.</td></tr><tr><td>Your own choice</td><td>State the test command, what gets released, and the practice target.</td></tr></tbody></table>
<p>Submit:</p>
<ol>
<li>Three pipeline files for the topic (GitHub Actions, Jenkins, GitLab CI) sharing the scripts in <code>ci/</code>.</li>
<li><code>kiem-ke.md</code> (inventory): what the original does, each row with a Jenkins and a GitLab column.</li>
<li><code>ket-qua-jenkins.json</code> and <code>ket-qua-gitlab.json</code> following T1–T9, each passing cell with an evidence link.</li>
<li><code>KHOANG-TRONG.md</code> (what is not equivalent) and a one-page decision "which platform, why, when to revisit" in the style of lesson 9.4.</li>
</ol>
<p><strong>Done when:</strong> another person opens the repository, reads the four documents and can say where secrets live on each platform, who can press deploy, and where the three versions still differ. Do not invent evidence for a test you did not run: write "not tested".</p>

<h3>✅ Reference answer (read only after finishing)</h3>
<p>The answer is the three files you already read in lessons 9.2 and 9.3. Copy them and grade:</p>
<pre><code class="language-bash"># inside jgc-lab/b96
cp ../b92/Jenkinsfile ../b92/Jenkinsfile.deploy loi-giai/
cp ../b93/.gitlab-ci.yml loi-giai/gitlab-ci.yml
node cham.mjs loi-giai</code></pre>
<div class="out">MÔ PHỎNG (không phải Jenkins/GitLab thật) — quy tắc theo jenkins.io/doc/book/pipeline/syntax và docs.gitlab.com/ci/yaml
Bản chấm: loi-giai
A  PR chỉ test, nhánh lạ không build/deploy  Jenkins ĐẠT    GitLab ĐẠT 
B  Ảnh theo SHA, quét chặn thật              Jenkins ĐẠT    GitLab ĐẠT 
C  Duyệt tay đúng nghĩa                      Jenkins ĐẠT    GitLab ĐẠT 
D  Hai lượt deploy không chồng nhau          Jenkins ĐẠT    GitLab ĐẠT 
E  Bí mật và đầu vào                         Jenkins ĐẠT    GitLab ĐẠT 
Điểm: 10/10</div>
<p>The deciding lines, criterion by criterion (excerpts, not run on their own):</p>
<pre><code class="language-text">// A + B (Jenkinsfile)
when { beforeAgent true; branch 'main' }     // build, scan
./ci/scan.sh "$IMAGE_REPO:$SHA"              // no || true
// E (Jenkinsfile): sh ''' … ''' and --password-stdin
// C (Jenkinsfile.deploy)
agent none
input { message '…'; submitter 'release-team' }
options { timeout(time: 24, unit: 'HOURS') }
// D + E (Jenkinsfile.deploy)
sh './ci/kiem-sha.sh "$SHA"'
lock(resource: 'labflow-production') { sh './ci/deploy.sh "$SHA"' }</code></pre>
<pre><code class="language-yaml"># A (gitlab-ci.yml)
workflow:
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event" &amp;&amp; $CI_MERGE_REQUEST_TARGET_BRANCH_NAME == $CI_DEFAULT_BRANCH
    - if: $CI_PIPELINE_SOURCE == "push" &amp;&amp; $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
# B
variables:
  IMAGE: $CI_REGISTRY_IMAGE:$CI_COMMIT_SHA
# C + D + E
deploy:
  rules:
    - if: $CI_PIPELINE_SOURCE == "push"
      when: manual
      allow_failure: false
  environment:
    name: production
  resource_group: production
  interruptible: false</code></pre>
<p>(The two blocks above are excerpts for reading, not complete files; the full versions are in <code>b92</code> and <code>b93</code>.) This answer still has the gaps recorded in lessons 9.2 and 9.3, for instance GitLab Free does not hold the key back until someone approves. 10/10 does not remove them.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol><li>Build <code>b96</code>, run <code>node tinh.mjs ban-giao</code> and <code>node nhin.mjs ban-giao</code>.</li><li>In <code>cua-toi/Jenkinsfile</code> delete <code>|| true</code> and add the <code>branch 'main'</code> condition to <code>build</code>; run <code>node nhin.mjs cua-toi</code>.</li><li>In <code>cua-toi/Jenkinsfile.deploy</code> change the <code>sh</code> line to single quotes with <code>"$SHA"</code>; run <code>nhin.mjs</code> again.</li><li>In <code>cua-toi/gitlab-ci.yml</code> add <code>resource_group: production</code> to <code>deploy</code>; run <code>node cham.mjs cua-toi</code>.</li></ol><p><strong>Done when:</strong> after step 2 the Jenkins pull request line shows only <code>test</code> and the scan stage exits non-zero; after step 3 the <code>DAU_VET</code> line prints <code>không</code> (no); in step 4 the GitLab <code>D</code> cell prints <code>ĐẠT</code>. Reaching 10/10 is the rest of the lab.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid"><div class="kv"><span class="k">Port</span><span class="v">Rewriting a pipeline on another tool while keeping its behaviour.</span></div><div class="kv"><span class="k">Gate</span><span class="v">A step whose failure stops everything after it.</span></div><div class="kv"><span class="k">String interpolation</span><span class="v">A tool filling variable values into a string before passing it on.</span></div><div class="kv"><span class="k">Command injection</span><span class="v">User-supplied data executed by the shell as a command.</span></div><div class="kv"><span class="k">Resource group / lock</span><span class="v">Only one run may do that work at a time.</span></div><div class="kv"><span class="k">Fake / stub</span><span class="v">A stand-in tool that records calls so you can check without touching real systems.</span></div><div class="kv"><span class="k">Acceptance test</span><span class="v">The test that decides whether the work is accepted.</span></div></div>

<h3>📌 Summary</h3>
<ul><li>A clean static check says the files parse, not that the pipeline blocks anything.</li><li>A correct port keeps behaviour: same events, same gates, same things refused.</li><li>Defaults differ between platforms, above all where a person is awaited and where a job may fail.</li><li>Never let Groovy or YAML glue data and secrets into command strings.</li><li>Test each gate both ways: dirty input is blocked, clean input passes.</li><li>A simulator's score does not replace the nine tests on real platforms.</li></ul>

<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/syntax/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline Syntax</span><span class="lc-sub">Look up when, input, options, agent when stuck on Jenkins cells A and C.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/jenkinsfile/" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Using a Jenkinsfile</span><span class="lc-sub">Read the string interpolation and secrets part before fixing cell E.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/yaml/" target="_blank" rel="noopener">
  <span class="lc-ico">📗</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD YAML syntax reference</span><span class="lc-sub">rules, needs, allow_failure, resource_group, environment.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/migration/jenkins/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">GitLab — Migrate from Jenkins</span><span class="lc-sub">How GitLab suggests planning a platform move, useful for milestone 9.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">🕵️</span>
  <span class="lc-body"><span class="lc-title">Codecov — Security update</span><span class="lc-sub">How a script running in CI took environment variables.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.6 · Lab và Mốc dự án 9</span>
<h2>Một bản port chỉ xong khi hai nền mới chặn được đúng những gì bản gốc chặn</h2>
<p class="lead">Bạn nhận hai tệp đã "port xong" pipeline LabFlow sang Jenkins và GitLab CI. Cả hai đọc được, soát tĩnh sạch, và chấm được 0/10. Lab này bắt bạn sửa tới khi bản gốc và hai bản port cùng một hành vi, rồi làm điều đó cho đề tài của bạn.</p>
<p><strong>Cần có trước:</strong> lab dựng ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a> (thư mục <code>jgc-lab</code> đã cài <code>js-yaml</code>, thư viện đọc tệp YAML), thư mục <code>b91</code> của <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-1-ban-goc">bài 9.1</a>, <code>b92</code> của <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-2-sang-jenkins">bài 9.2</a>, <code>b93</code> của <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-3-sang-gitlab">bài 9.3</a>; Node 22 trở lên, bash, git, curl, <code>shellcheck</code> (soát lỗi script shell) và <code>gitleaks</code> (tìm bí mật trong tệp). Cổng <code>20441</code> phải trống. Windows: làm trong WSL (Linux chạy bên trong Windows).</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-15-1-ci-cho-pr">GitHub Actions 15.1 — CI cho pull request</a> và <a href="/courses/github-actions/learn?lessonSlug=ga-15-3-deploy-an-toan">15.3 — Deploy an toàn</a>: pull request (đề nghị gộp mã) chỉ được kiểm, còn deploy đi qua cửa duyệt, khoá chống chạy chồng và đường quay lui. Lab này không dạy lại các cửa đó. Nó kiểm xem hai bản port có làm rơi cửa nào.</p></div>

<h3>Bối cảnh: "em port xong rồi, chạy xanh hết"</h3>
<p>Tình huống giả định. Bạn đang OJT (thực tập tại doanh nghiệp) ở một dự án outsourcing (làm thuê cho khách). Khách yêu cầu đưa pipeline từ GitHub Actions sang Jenkins, nhóm khác trong công ty lại dùng GitLab. Một người đã viết cả hai bản rồi chuyển dự án. Mentor giao bạn: "Soát giúp trước khi tắt bản cũ".</p>
<p><strong>Liên tưởng:</strong> chuyển nhà. Thợ báo "đồ đã sang hết". Bạn không tin câu đó, bạn cầm danh sách đi từng phòng: cửa có khoá không, van gas có đóng được không, chìa dự phòng đang ở đâu. Danh sách ở đây là chín phép thử T1–T9 của bài 9.1.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Soát tĩnh</span><span class="lz-d">Tệp đọc được không? (Xanh, và chưa nói gì.)</span></div><div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Nhìn hành vi</span><span class="lz-d">Ai chạy ở pull request, ở nhánh lạ, ở main.</span></div><div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Sửa và chấm</span><span class="lz-d">Năm tiêu chí nhân hai nền, mười điểm.</span></div><div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Kiểm trên nền thật</span><span class="lz-d">Jenkins và GitLab của bạn, mỗi phép thử một bằng chứng.</span></div></div>

<h3>Bản đồ chương 9: bạn đang gom cái gì</h3>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">9.1</span><div class="lz-nbody"><div class="lz-ntitle">Bản gốc và tiêu chí "port xong"</div><div class="lz-nsub">Kiểm kê khái niệm, T1–T9. Là đáp án chuẩn của lab này.</div></div></div><div class="lz-node"><span class="lz-badge">9.2</span><div class="lz-nbody"><div class="lz-ntitle">Jenkinsfile</div><div class="lz-nsub">Hai job, <code>input</code> (dừng chờ người), <code>lock</code> (khoá để chỉ một lượt chạy), credential (thông tin đăng nhập Jenkins cất) theo folder.</div></div></div><div class="lz-node"><span class="lz-badge">9.3</span><div class="lz-nbody"><div class="lz-ntitle">.gitlab-ci.yml</div><div class="lz-nsub"><code>workflow:rules</code> (luật tạo pipeline), <code>needs</code> (job chờ job), nút bấm tay, environment (môi trường triển khai).</div></div></div><div class="lz-node"><span class="lz-badge">9.4</span><div class="lz-nbody"><div class="lz-ntitle">Bảng đối chiếu</div><div class="lz-nsub">Cùng khái niệm, khác tên và khác mặc định. Mốc dự án 9 cần một bản ghi quyết định theo bài này.</div></div></div><div class="lz-node"><span class="lz-badge">9.5</span><div class="lz-nbody"><div class="lz-ntitle">Các nền CI/CD khác và cách đọc nhanh pipeline lạ</div><div class="lz-nsub">CircleCI, TeamCity, Bamboo, Buildkite, Tekton, Argo Workflows, Octopus Deploy. Câu hỏi "ai chạy, khi nào, ai chặn trước deploy" chính là cách bạn soát bản bàn giao.</div></div></div></div>
<p>Đường đi mà cả ba bản phải giữ:</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">pull request / merge request</span><span class="lz-v">Chỉ test. Không đẩy ảnh, không chạm khoá.</span></div><div class="lz-layer"><span class="lz-k">main: test → build</span><span class="lz-v">Một ảnh, tag (nhãn) là SHA, tức mã định danh 40 ký tự của commit.</span></div><div class="lz-layer"><span class="lz-k">scan (quét bí mật trong ảnh)</span><span class="lz-v">Đỏ thì dừng ở đây.</span></div><div class="lz-layer"><span class="lz-k">chờ người duyệt</span><span class="lz-v">Chưa duyệt thì không deploy và không giả vờ xanh.</span></div><div class="lz-layer"><span class="lz-k">deploy (một lượt mỗi lần)</span><span class="lz-v">Đúng SHA đã quét; <code>ci/deploy.sh</code> tự smoke test (kiểm khói: gọi vài địa chỉ xem app sống) và quay lui.</span></div></div>

<h3>Đề bài và yêu cầu</h3>
<p>Sửa ba tệp trong <code>cua-toi/</code>: <code>Jenkinsfile</code>, <code>Jenkinsfile.deploy</code>, <code>gitlab-ci.yml</code> (trên GitLab thật tệp này tên <code>.gitlab-ci.yml</code>). Giữ tên stage/job <code>test</code>, <code>build</code>, <code>scan</code>, <code>deploy</code>. Không sửa <code>ci/</code>, <code>gia/</code> và các tệp <code>.mjs</code> để cho qua. Đừng mở <code>b92</code>, <code>b93</code> khi đang làm: chúng là lời giải.</p>
<ol>
<li><strong>A.</strong> Pull request chỉ chạy test; push nhánh lạ không được build/scan/deploy (lời giải không chạy gì, kể cả test). Pull request vào <code>main</code> <em>phải</em> được test.</li>
<li><strong>B.</strong> Ảnh mang tag SHA. Ảnh có token giả làm <code>scan</code> đỏ và không đi tiếp; ảnh sạch thì qua.</li>
<li><strong>C.</strong> Production chờ người. Jenkins: có người duyệt được chỉ định, có thời hạn, không giữ agent (máy chạy việc) trong lúc chờ. GitLab: chưa bấm thì pipeline không được xanh.</li>
<li><strong>D.</strong> Hai lượt deploy không chạy chồng nhau.</li>
<li><strong>E.</strong> Mật khẩu và khoá không nằm trên dòng lệnh hay trong log. Ô tham số không chạy được lệnh. Commit chưa vào <code>main</code> không deploy được. Job deploy của GitLab thuộc environment <code>production</code>.</li>
</ol>

<h3>Mã khởi đầu</h3>
<p>Mọi tên máy, mật khẩu, khoá đều là giả. Tạo thư mục rồi lưu từng tệp đúng tên ghi trước mỗi khối:</p>
<pre><code class="language-bash"># đứng trong jgc-lab
mkdir -p b96/ci b96/gia b96/ban-giao b96/cua-toi b96/loi-giai
cp b91/ci/scan.sh b91/ci/deploy.sh b91/ci/smoke.sh b92/ci/kiem-sha.sh b96/ci/
cd b96
# ... lưu các tệp in bên dưới, rồi:
chmod +x ci/*.sh gia/*
cp ban-giao/* cua-toi/</code></pre>
<p><code>ban-giao/Jenkinsfile</code> (job CI):</p>
<pre><code class="language-text">// Bản bàn giao: CI của LabFlow
pipeline {
  agent none
  environment {
    IMAGE_REPO = 'ghcr.io/ten-cua-ban/labflow'
  }
  stages {
    stage('test') {
      agent { label 'docker' }
      steps {
        sh './ci/test.sh'
      }
    }
    stage('build') {
      agent { label 'docker' }
      steps {
        script {
          env.SHA = env.GIT_COMMIT
        }
        withCredentials([usernamePassword(credentialsId: 'ghcr-push',
            usernameVariable: 'GHCR_USER', passwordVariable: 'TOKEN')]) {
          sh """
            docker login ghcr.io -u &#36;{GHCR_USER} -p &#36;{TOKEN}
            docker build -t &#36;{IMAGE_REPO}:latest .
            docker push &#36;{IMAGE_REPO}:latest
          """
        }
      }
    }
    stage('scan') {
      when { branch 'main' }
      agent { label 'docker' }
      steps {
        sh './ci/scan.sh "$IMAGE_REPO:latest" || true'
      }
    }
    stage('deploy') {
      when { branch 'main' }
      steps {
        build job: '/labflow-deploy/deploy-prod',
              parameters: [string(name: 'SHA', value: env.SHA)]
      }
    }
  }
}</code></pre>
<p><code>ban-giao/Jenkinsfile.deploy</code> (job deploy riêng):</p>
<pre><code class="language-text">// Bản bàn giao: deploy production
pipeline {
  agent { label 'deploy' }
  parameters {
    string(name: 'SHA', defaultValue: '', description: 'Commit cần deploy')
  }
  environment {
    DEPLOY_HOST = 'vps.example.com'
    APP_URL = 'https://labflow.example.com'
  }
  stages {
    stage('duyet') {
      input {
        message 'Deploy lên production?'
      }
      steps {
        echo 'đã duyệt'
      }
    }
    stage('deploy') {
      steps {
        withCredentials([
          sshUserPrivateKey(credentialsId: 'labflow-vps-key', keyFileVariable: 'SSH_KEY_FILE'),
          file(credentialsId: 'labflow-known-hosts', variable: 'KNOWN_HOSTS_FILE')
        ]) {
          sh "./ci/deploy.sh &#36;{params.SHA}"
        }
      }
    }
  }
}</code></pre>
<p><code>ban-giao/gitlab-ci.yml</code>:</p>
<pre><code class="language-yaml"># Bản bàn giao: LabFlow trên GitLab CI
stages: [test, build, scan, deploy]

variables:
  IMAGE: $CI_REGISTRY_IMAGE:latest

default:
  tags: [jgc-lab]

.docker:
  tags: [saas-linux-small-amd64]
  image: docker:29.10.1-cli
  services:
    - docker:29.10.1-dind
  variables:
    DOCKER_TLS_CERTDIR: "/certs"
  before_script:
    - apk add --no-cache bash
    - docker login "$CI_REGISTRY" -u "$CI_REGISTRY_USER" -p "$CI_REGISTRY_PASSWORD"

test:
  stage: test
  image: node:22-bookworm
  script:
    - ./ci/test.sh

build:
  extends: .docker
  stage: build
  needs: [test]
  script:
    - docker build -t "$IMAGE" .
    - docker push "$IMAGE"

scan:
  extends: .docker
  stage: scan
  needs: [build]
  allow_failure: true
  script:
    - ./ci/scan.sh "$IMAGE"

deploy:
  stage: deploy
  image: node:22-bookworm
  needs: [scan]
  when: manual
  script:
    - cat "$SSH_KEY_FILE"   # để gỡ lỗi
    - chmod 400 "$SSH_KEY_FILE"
    - ./ci/deploy.sh "$CI_COMMIT_SHA"</code></pre>
<p>(Ba tệp trên không chạy trong bài: máy soạn không có Jenkins hay GitLab Runner. Bộ chấm bên dưới đọc chính chúng.)</p>
<p>Ba công cụ <strong>giả</strong> trong <code>gia/</code>. Chúng chỉ ghi lại dòng lệnh, nên bạn không cần Docker hay VPS (máy chủ ảo). <code>gia/docker</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# docker GIẢ: ghi lại dòng lệnh, không chạy container nào.
printf 'docker %s&#92;n' "$*" &gt;&gt; "$NHAT_KY"
case "&#36;{1:-}" in
  login) cat &gt;/dev/null ;;
  create) echo cid-gia ;;
  cp) if [ -n "&#36;{TEP_CAI:-}" ]; then cp "$TEP_CAI" "$3/"; else echo 'export const a = 1;' &gt; "$3/a.js"; fi ;;
esac</code></pre>
<p><code>gia/ssh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# ssh GIẢ: ghi lại dòng lệnh, trả lời như máy chủ của bài 8.3.
printf 'ssh %s&#92;n' "$*" &gt;&gt; "$NHAT_KY"
echo "previous=aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"</code></pre>
<p><code>gia/apk</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# apk GIẢ (ảnh Alpine mới có apk): không cài gì.
exit 0</code></pre>
<p><code>lib.mjs</code> là phần dùng chung: tách Jenkinsfile thành khối, tính job GitLab nào có mặt, và chạy <em>thật</em> các lệnh <code>sh</code>/<code>script</code> của bạn bằng shell. Bạn không cần hiểu hết để làm lab; đọc ba tiêu đề <code>----------</code> là đủ biết nó làm gì.</p>
<pre><code class="language-javascript">// Dùng chung cho nhin.mjs và cham.mjs. Chỉ hiểu phần cú pháp lab này dùng.
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import crypto from 'node:crypto';
import { spawn, execFileSync } from 'node:child_process';
import yaml from 'js-yaml';

// ---------- Jenkinsfile: tách thành cây khối { } ----------
export function cayKhoi(ma) {
  const goc = { dau: '', con: [], tu: 0, den: ma.length };
  const chong = [goc];
  let dau = '', ngoac = 0;
  const mau = /&#92;/&#92;/[^&#92;n]*|'''[&#92;s&#92;S]*?'''|"""[&#92;s&#92;S]*?"""|'[^'&#92;n]*'|"[^"&#92;n]*"|[&#92;s&#92;S]/g;
  for (const m of ma.matchAll(mau)) {
    const t = m[0];
    if (t.startsWith('//')) continue;
    if (t === '(' || t === '[') ngoac++;
    if (t === ')' || t === ']') ngoac--;
    if (t === '{') {
      const nut = { dau: dau.trim(), con: [], tu: m.index + 1 };
      chong.at(-1).con.push(nut);
      chong.push(nut);
      dau = '';
    } else if (t === '}') {
      chong.pop().den = m.index;
      dau = '';
    } else if (t === '&#92;n' &amp;&amp; ngoac === 0) dau = '';
    else dau += t;
  }
  if (chong.length !== 1) throw new Error('ngoặc { } không cân');
  const ghiThan = (n) =&gt; { n.than = ma.slice(n.tu, n.den); n.con.forEach(ghiThan); };
  ghiThan(goc);
  return goc;
}
const con = (nut, ten) =&gt; nut?.con.find((c) =&gt; c.dau === ten);
export const moiNut = (nut) =&gt; [nut, ...nut.con.flatMap(moiNut)];

export function docJenkins(tep) {
  const p = con(cayKhoi(fs.readFileSync(tep, 'utf8')), 'pipeline');
  const env = Object.fromEntries([...(con(p, 'environment')?.than ?? '')
    .matchAll(/(&#92;w+)&#92;s*=&#92;s*'([^']*)'/g)].map((m) =&gt; [m[1], m[2]]));
  const stages = con(p, 'stages').con.map((s) =&gt; ({
    ten: s.dau.match(/^stage&#92;('([^']+)'&#92;)/)[1],
    nut: s,
    when: con(s, 'when')?.than,
    input: con(s, 'input')?.than,
    options: con(s, 'options')?.than ?? '',
    sh: [...s.than.matchAll(/&#92;bsh&#92;s+('''|"""|'|")([&#92;s&#92;S]*?)&#92;1/g)]
      .map((m) =&gt; ({ nhayKep: m[1].startsWith('"'), ma: m[2] })),
  }));
  return {
    p, env, stages,
    agentNone: /^&#92;s*agent none&#92;s*$/m.test(p.than.split(/&#92;bstages&#92;s*&#92;{/)[0]),
    options: con(p, 'options')?.than ?? '',
  };
}

export function chayStage(when, e) {
  if (!when) return true;
  const ve = [];
  if (/branch 'main'/.test(when)) ve.push(!e.pr &amp;&amp; e.nhanh === 'main');
  if (/changeRequest&#92;(&#92;)/.test(when)) ve.push(Boolean(e.pr));
  if (/changeRequest target: 'main'/.test(when)) ve.push(Boolean(e.pr));
  if (!ve.length) throw new Error(&#96;bộ chấm chưa hiểu điều kiện: &#36;{when.trim()}&#96;);
  return ve.some(Boolean);
}

// Groovy: chuỗi nháy KÉP được Groovy điền biến TRƯỚC khi shell nhìn thấy.
export const noiSuy = (sh, bien) =&gt; (sh.nhayKep
  ? sh.ma.replace(/(?&lt;!&#92;&#92;)&#92;$(?:&#92;{(?:env&#92;.|params&#92;.)?(&#92;w+)&#92;}|(&#92;w+))/g,
    (cu, a, b) =&gt; bien[a ?? b] ?? cu)
  : sh.ma);

// ---------- GitLab: pipeline nào chứa job nào ----------
export const docGitlab = (tep) =&gt; yaml.load(fs.readFileSync(tep, 'utf8'));

function dung(bieuThuc, v) {
  if (!bieuThuc) return true;
  if (/&#92;|&#92;||=~|!~|&#92;(/.test(bieuThuc)) throw new Error(&#96;bộ chấm chưa hiểu: &#36;{bieuThuc}&#96;);
  const gt = (t) =&gt; (t.startsWith('$') ? v[t.slice(1)] : t.replace(/^["']|["']$/g, ''));
  return bieuThuc.split('&amp;&amp;').every((ve) =&gt; {
    const [a, phep, b] = ve.trim().split(/&#92;s*(==|!=)&#92;s*/);
    if (!phep) return Boolean(gt(a));
    return phep === '==' ? gt(a) === gt(b) : gt(a) !== gt(b);
  });
}

export const bienSuKien = (e) =&gt; ({
  CI_DEFAULT_BRANCH: 'main',
  ...(e.pr
    ? { CI_PIPELINE_SOURCE: 'merge_request_event', CI_MERGE_REQUEST_TARGET_BRANCH_NAME: 'main' }
    : { CI_PIPELINE_SOURCE: 'push', CI_COMMIT_BRANCH: e.nhanh }),
});

const KHONG_PHAI_JOB = ['stages', 'variables', 'default', 'workflow', 'include'];

export function pipeline(ci, e) {
  const v = bienSuKien(e);
  if (ci.workflow?.rules) {
    const r = ci.workflow.rules.find((x) =&gt; dung(x.if, v));
    if (!r || r.when === 'never') return { job: {} };
  }
  const job = {};
  for (const [ten, tho] of Object.entries(ci)) {
    if (ten.startsWith('.') || KHONG_PHAI_JOB.includes(ten)) continue;
    const cha = [tho.extends ?? []].flat().map((x) =&gt; ci[x]);
    const j = Object.assign({}, ...cha, tho);
    j.variables = Object.assign({}, ...cha.map((c) =&gt; c.variables), tho.variables);
    let luat = {};
    if (j.rules) luat = j.rules.find((r) =&gt; dung(r.if, v));
    // job không có rules chỉ vào pipeline merge request khi workflow:rules cho phép
    else if (e.pr &amp;&amp; !ci.workflow?.rules) luat = null;
    if (!luat || luat.when === 'never') continue;
    j.tay = (luat.when ?? j.when) === 'manual';
    // when: manual đặt NGOÀI rules thì allow_failure mặc định là true
    j.choHong = luat.allow_failure ?? j.allow_failure ?? (luat.when !== 'manual' &amp;&amp; j.when === 'manual');
    job[ten] = j;
  }
  for (const [ten, j] of Object.entries(job)) {
    for (const n of j.needs ?? []) {
      const can = n.job ?? n;
      if (!job[can] &amp;&amp; !n.optional) return { job: {}, loi: &#96;&#36;{ten} needs &#36;{can} nhưng job đó vắng&#96; };
    }
  }
  return { job };
}

// ---------- Chạy lệnh thật trong "phòng thử" ----------
export function chay(lenh, ts, cwd, env) {
  return new Promise((xong) =&gt; {
    const p = spawn(lenh, ts, { cwd, env, timeout: 15000 });
    let ra = '';
    p.stdout.on('data', (d) =&gt; { ra += d; });
    p.stderr.on('data', (d) =&gt; { ra += d; });
    p.stdin.end();
    p.on('close', (ma) =&gt; xong({ ma: ma ?? 1, ra }));
  });
}

export const MAT_KHAU = 'mat-khau-gia-123';
export const NOI_DUNG_KHOA = 'DAY-LA-KHOA-GIA';

export async function moPhong(goc) {
  const dir = fs.mkdtempSync(path.join(goc, '.phong-'));
  fs.cpSync(path.join(goc, 'ci'), path.join(dir, 'ci'), { recursive: true });
  const git = (...a) =&gt; execFileSync('git', ['-c', 'user.name=ci', '-c', 'user.email=ci@example.com', ...a],
    { cwd: dir, encoding: 'utf8' }).trim();
  git('init', '-q');
  git('commit', '-q', '--allow-empty', '-m', 'tren main');
  const sha = git('rev-parse', 'HEAD');
  git('update-ref', 'refs/remotes/origin/main', sha);
  git('commit', '-q', '--allow-empty', '-m', 'chua vao main');
  const shaLa = git('rev-parse', 'HEAD');
  // token giả, sinh lúc chạy; không phải khoá của ai
  const chu = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
  const gia = ['ghp', Array.from(crypto.randomBytes(36), (b) =&gt; chu[b % chu.length]).join('')].join('_');
  fs.writeFileSync(path.join(dir, 'cai.js'), &#96;export const token = '&#36;{gia}';&#92;n&#96;);
  fs.writeFileSync(path.join(dir, 'khoa'), &#96;&#36;{NOI_DUNG_KHOA}&#92;n&#96;);
  fs.writeFileSync(path.join(dir, 'known_hosts'), 'gia&#92;n');

  const app = http.createServer((req, res) =&gt; res.end('ok'));
  await new Promise((r) =&gt; app.listen(20441, '127.0.0.1', r));

  const nhatKy = path.join(dir, 'lenh.log');
  const env = (them = {}) =&gt; ({
    PATH: &#96;&#36;{path.join(goc, 'gia')}:&#36;{process.env.PATH}&#96;, HOME: dir, NHAT_KY: nhatKy,
    WORKSPACE_TMP: path.join(dir, 'tmp'), CI_PROJECT_DIR: dir,
    DEPLOY_HOST: 'vps.example.com', APP_URL: 'http://127.0.0.1:20441',
    SSH_KEY_FILE: path.join(dir, 'khoa'), KNOWN_HOSTS_FILE: path.join(dir, 'known_hosts'),
    GHCR_USER: 'ban', TOKEN: MAT_KHAU, GIT_COMMIT: sha, SHA: sha,
    CI_COMMIT_SHA: sha, CI_REGISTRY: 'registry.example.com', CI_REGISTRY_USER: 'ci',
    CI_REGISTRY_PASSWORD: MAT_KHAU, CI_REGISTRY_IMAGE: 'registry.example.com/ban/labflow',
    ...them,
  });
  fs.mkdirSync(path.join(dir, 'tmp'));
  const lenhDaGoi = () =&gt; (fs.existsSync(nhatKy) ? fs.readFileSync(nhatKy, 'utf8') : '');
  const xoaNhatKy = () =&gt; fs.rmSync(nhatKy, { force: true });
  const dong = () =&gt; { app.close(); fs.rmSync(dir, { recursive: true, force: true }); };
  return { dir, sha, shaLa, env, lenhDaGoi, xoaNhatKy, dong, tepCai: path.join(dir, 'cai.js') };
}

// Chạy lần lượt các khối sh của một danh sách stage; dừng ở khối đầu tiên hỏng.
export async function chayJenkins(P, J, stages, them = {}) {
  const env = P.env({ ...J.env, DEPLOY_HOST: 'vps.example.com', APP_URL: 'http://127.0.0.1:20441', ...them });
  let ra = '', vanBan = '';
  for (const s of stages) for (const sh of s.sh) {
    const lenh = noiSuy(sh, env);
    vanBan += lenh;
    const r = await chay('sh', ['-xe', '-c', lenh], P.dir, env);
    ra += r.ra;
    if (r.ma !== 0) return { ma: r.ma, ra, vanBan };
  }
  return { ma: 0, ra, vanBan };
}

export async function chayGitlab(P, ci, j, them = {}) {
  const env = P.env(them);
  for (const [k, gt] of Object.entries({ ...ci.variables, ...j.variables })) {
    env[k] = String(gt).replace(/&#92;$&#92;{?(&#92;w+)&#92;}?/g, (_, t) =&gt; env[t] ?? '');
  }
  const lenh = [...(j.before_script ?? ci.default?.before_script ?? []), ...j.script].join('&#92;n');
  return chay('bash', ['-eo', 'pipefail', '-c', lenh], P.dir, env);
}</code></pre>
<p><code>tinh.mjs</code> soát tĩnh (chỉ đọc tệp, không chạy pipeline):</p>
<pre><code class="language-javascript">// Soát tĩnh: tệp đọc được, ngoặc cân, script không có lỗi shell. Chưa nói gì về hành vi.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { docJenkins, docGitlab } from './lib.mjs';

const goc = path.dirname(fileURLToPath(import.meta.url));
const ten = process.argv[2] ?? 'ban-giao';
for (const t of ['Jenkinsfile', 'Jenkinsfile.deploy']) {
  const J = docJenkins(path.join(goc, ten, t));
  console.log(&#96;&#36;{ten}/&#36;{t}: ngoặc cân, stage &#36;{J.stages.map((s) =&gt; s.ten).join(' ')}&#96;);
}
console.log(&#96;&#36;{ten}/gitlab-ci.yml: &#36;{Object.keys(docGitlab(path.join(goc, ten, 'gitlab-ci.yml'))).join(' ')}&#96;);
for (const t of ['ci/scan.sh', 'ci/deploy.sh', 'ci/smoke.sh', 'ci/kiem-sha.sh', 'gia/docker', 'gia/ssh', 'gia/apk']) {
  const r = spawnSync('shellcheck', [path.join(goc, t)], { encoding: 'utf8' });
  console.log(&#96;shellcheck &#36;{t}: &#36;{r.status === 0 ? 'sạch' : r.error?.message ?? r.stdout}&#96;);
}</code></pre>
<p><code>nhin.mjs</code> cho bạn thấy hành vi trước khi chấm:</p>
<pre><code class="language-javascript">// Nhìn trước khi sửa: ai chạy khi nào, và hai thứ "xanh mà sai" của bản bàn giao.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { docJenkins, docGitlab, chayStage, pipeline, moPhong, chayJenkins } from './lib.mjs';

const goc = path.dirname(fileURLToPath(import.meta.url));
const ten = process.argv[2] ?? 'ban-giao';
const CI = docJenkins(path.join(goc, ten, 'Jenkinsfile'));
const CD = docJenkins(path.join(goc, ten, 'Jenkinsfile.deploy'));
const GL = docGitlab(path.join(goc, ten, 'gitlab-ci.yml'));

console.log('MÔ PHỎNG (không phải Jenkins/GitLab thật) — quy tắc theo jenkins.io/doc/book/pipeline/syntax và docs.gitlab.com/ci/yaml');
console.log(&#96;== &#36;{ten}: cái gì được chạy (khi mọi thứ xanh)&#96;);
for (const [nhan, e] of [['pull request', { pr: true }], ['push nhánh lạ', { nhanh: 'feature/x' }], ['push main', { nhanh: 'main' }]]) {
  const j = CI.stages.filter((s) =&gt; chayStage(s.when, e)).map((s) =&gt; s.ten);
  const p = pipeline(GL, e);
  const g = p.loi ?? (Object.entries(p.job).map(([t, x]) =&gt; (x.tay ? &#96;&#36;{t}(▶)&#96; : t)).join(' ') || 'không có pipeline');
  console.log(&#96;&#36;{nhan}&#92;n   Jenkins: &#36;{j.join(' ')}&#92;n   GitLab : &#36;{g}&#96;);
}

const P = await moPhong(goc);
try {
  console.log('&#92;n== chạy thật khối sh của stage scan với một ảnh có token giả');
  const r = await chayJenkins(P, CI, CI.stages.filter((s) =&gt; s.ten === 'scan'), { TEP_CAI: P.tepCai });
  for (const d of r.ra.split('&#92;n').filter((x) =&gt; /leaks found|^&#92;++ true/.test(x))) {
    console.log(&#96;   &#36;{d.replace(/^&#92;S+&#92;s+WRN&#92;s+/, '')}&#96;);
  }
  console.log(&#96;   mã thoát của stage: &#36;{r.ma}&#96;);

  console.log('&#92;n== chạy thật job deploy với ô tham số SHA = $(touch DAU_VET)');
  P.xoaNhatKy();
  await chayJenkins(P, CD, CD.stages, { SHA: '$(touch DAU_VET)' });
  console.log(&#96;   tệp DAU_VET xuất hiện trên agent: &#36;{fs.existsSync(path.join(P.dir, 'DAU_VET')) ? 'CÓ' : 'không'}&#96;);
} finally {
  P.dong();
}</code></pre>
<p><code>cham.mjs</code> là bộ chấm:</p>
<pre><code class="language-javascript">// Dùng: node cham.mjs &lt;thư-mục&gt;   (ban-giao | cua-toi | loi-giai)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import {
  docJenkins, docGitlab, chayStage, pipeline, moPhong, chayJenkins, chayGitlab,
  moiNut, noiSuy, MAT_KHAU, NOI_DUNG_KHOA,
} from './lib.mjs';

const goc = path.dirname(fileURLToPath(import.meta.url));
const ten = process.argv[2] ?? 'cua-toi';
try { execFileSync('gitleaks', ['version'], { stdio: 'ignore' }); }
catch { console.error('Cần gitleaks (cài ở bài 9.1) để chấm tiêu chí B.'); process.exit(2); }

const CI = docJenkins(path.join(goc, ten, 'Jenkinsfile'));
const CD = docJenkins(path.join(goc, ten, 'Jenkinsfile.deploy'));
const GL = docGitlab(path.join(goc, ten, 'gitlab-ci.yml'));
const P = await moPhong(goc);

const SU_KIEN = [['pull request', { pr: true }], ['push nhánh lạ', { nhanh: 'feature/x' }]];
const NGUY = ['build', 'scan', 'deploy'];
const stage = (t) =&gt; CI.stages.filter((s) =&gt; s.ten === t);
const sDeploy = CD.stages.findIndex((s) =&gt; s.sh.some((x) =&gt; x.ma.includes('ci/deploy.sh')));
const main = pipeline(GL, { nhanh: 'main' });
const job = (t) =&gt; {
  if (!main.job[t]) throw new Error(main.loi ?? &#96;push main không có job &#36;{t}&#96;);
  return main.job[t];
};

const TIEU_CHI = {
  A: ['PR chỉ test, nhánh lạ không build/deploy', {
    Jenkins() {
      if (!stage('test').some((s) =&gt; chayStage(s.when, { pr: true }))) return 'pull request không chạy test';
      for (const [nhan, e] of SU_KIEN) for (const s of CI.stages) {
        if (NGUY.includes(s.ten) &amp;&amp; chayStage(s.when, e)) return &#96;&#36;{nhan} vẫn chạy stage &#36;{s.ten}&#96;;
      }
    },
    GitLab() {
      for (const [nhan, e] of SU_KIEN) {
        const p = pipeline(GL, e);
        if (p.loi) return &#96;&#36;{nhan}: &#36;{p.loi}&#96;;
        const lo = NGUY.find((t) =&gt; p.job[t]);
        if (lo) return &#96;&#36;{nhan} vẫn có job &#36;{lo}&#96;;
        if (e.pr &amp;&amp; !p.job.test) return 'merge request không có job test';
      }
    },
  }],
  B: ['Ảnh theo SHA, quét chặn thật', {
    async Jenkins() {
      P.xoaNhatKy();
      await chayJenkins(P, CI, stage('build'));
      if (!P.lenhDaGoi().includes(&#96;push &#36;{CI.env.IMAGE_REPO}:&#36;{P.sha}&#96;)) return 'không đẩy ảnh mang tag SHA';
      const ban = await chayJenkins(P, CI, stage('scan'), { TEP_CAI: P.tepCai });
      if (ban.ma === 0) return 'ảnh có token giả mà stage scan vẫn xanh';
      if ((await chayJenkins(P, CI, stage('scan'))).ma !== 0) return 'ảnh sạch mà scan đỏ';
    },
    async GitLab() {
      P.xoaNhatKy();
      await chayGitlab(P, GL, job('build'));
      if (!P.lenhDaGoi().includes(&#96;push &#36;{P.env().CI_REGISTRY_IMAGE}:&#36;{P.sha}&#96;)) return 'không đẩy ảnh mang tag SHA';
      const ban = await chayGitlab(P, GL, job('scan'), { TEP_CAI: P.tepCai });
      if (ban.ma === 0) return 'ảnh có token giả mà job scan vẫn xanh';
      if (job('scan').choHong) return 'scan đỏ nhưng allow_failure cho đi tiếp';
      if ((await chayGitlab(P, GL, job('scan'))).ma !== 0) return 'ảnh sạch mà scan đỏ';
    },
  }],
  C: ['Duyệt tay đúng nghĩa', {
    Jenkins() {
      const i = CD.stages.findIndex((s) =&gt; s.input !== undefined);
      if (i &lt; 0 || i &gt; sDeploy) return 'không có input trước bước deploy';
      if (!CD.agentNone) return 'chờ duyệt mà vẫn giữ agent của cả pipeline';
      if (!/submitter&#92;s+'/.test(CD.stages[i].input)) return 'input không giới hạn người duyệt';
      if (!/timeout&#92;(/.test(CD.stages[i].options + CD.options)) return 'chờ duyệt không có thời hạn';
    },
    GitLab() {
      const d = job('deploy');
      if (!d.tay) return 'deploy tự chạy, không chờ ai';
      if (d.choHong) return 'chưa ai bấm mà pipeline vẫn xanh (allow_failure)';
    },
  }],
  D: ['Hai lượt deploy không chồng nhau', {
    Jenkins() {
      const khoa = moiNut(CD.p).filter((n) =&gt; n.dau.startsWith('lock('));
      if (!khoa.some((n) =&gt; n.than.includes('ci/deploy.sh'))) return 'deploy.sh không nằm trong lock';
    },
    GitLab() {
      const d = job('deploy');
      if (!d.resource_group) return 'thiếu resource_group';
      if (d.interruptible === true) return 'deploy đang chạy mà cho phép huỷ ngang';
    },
  }],
  E: ['Bí mật và đầu vào', {
    async Jenkins() {
      P.xoaNhatKy();
      for (const J of [CI, CD]) for (const s of J.stages) for (const sh of s.sh) {
        if (noiSuy(sh, P.env(J.env)).includes(MAT_KHAU)) return &#96;Groovy chép mật khẩu vào lệnh ở stage &#36;{s.ten}&#96;;
      }
      await chayJenkins(P, CI, stage('build'));
      if (P.lenhDaGoi().includes(MAT_KHAU)) return 'mật khẩu nằm trên dòng lệnh của docker';
      for (const doc of ['$(touch DAU_VET)', "'$(touch DAU_VET)'"]) {
        await chayJenkins(P, CD, CD.stages, { SHA: doc });
        if (fs.existsSync(path.join(P.dir, 'DAU_VET'))) return 'tham số SHA chạy được lệnh trên agent';
      }
      P.xoaNhatKy();
      await chayJenkins(P, CD, CD.stages, { SHA: P.shaLa });
      if (P.lenhDaGoi().includes('ssh ')) return 'commit chưa vào main vẫn tới được ssh';
    },
    async GitLab() {
      P.xoaNhatKy();
      await chayGitlab(P, GL, job('build'));
      if (P.lenhDaGoi().includes(MAT_KHAU)) return 'mật khẩu nằm trên dòng lệnh của docker';
      const r = await chayGitlab(P, GL, job('deploy'));
      if (r.ra.includes(NOI_DUNG_KHOA)) return 'nội dung khoá SSH hiện trong log job';
      if (job('deploy').environment?.name !== 'production') return 'thiếu environment production';
    },
  }],
};

console.log('MÔ PHỎNG (không phải Jenkins/GitLab thật) — quy tắc theo jenkins.io/doc/book/pipeline/syntax và docs.gitlab.com/ci/yaml');
console.log(&#96;Bản chấm: &#36;{ten}&#96;);
let diem = 0;
const ghiChu = [];
try {
  for (const [ma, [tieuDe, hai]] of Object.entries(TIEU_CHI)) {
    const o = [];
    for (const nen of ['Jenkins', 'GitLab']) {
      let loi;
      try { loi = await hai[nen](); } catch (e) { loi = e.message; }
      if (loi) ghiChu.push(&#96;  &#36;{ma} &#36;{nen}: &#36;{loi}&#96;); else diem += 1;
      o.push(&#96;&#36;{nen} &#36;{loi ? 'CHƯA' : 'ĐẠT '}&#96;);
    }
    console.log(&#96;&#36;{ma}  &#36;{tieuDe.padEnd(42)}&#36;{o.join('   ')}&#96;);
  }
} finally {
  P.dong();
}
if (ghiChu.length) console.log(&#96;Chỗ chưa đạt:&#92;n&#36;{ghiChu.join('&#92;n')}&#96;);
console.log(&#96;Điểm: &#36;{diem}/10&#96;);
process.exitCode = diem === 10 ? 0 : 1;</code></pre>

<h3>Nhìn tận mắt 1: soát tĩnh xanh hết</h3>
<pre><code class="language-bash">node tinh.mjs ban-giao</code></pre>
<p>Chạy thật trên máy soạn (js-yaml, shellcheck 0.11.0):</p>
<div class="out">ban-giao/Jenkinsfile: ngoặc cân, stage test build scan deploy
ban-giao/Jenkinsfile.deploy: ngoặc cân, stage duyet deploy
ban-giao/gitlab-ci.yml: stages variables default .docker test build scan deploy
shellcheck ci/scan.sh: sạch
shellcheck ci/deploy.sh: sạch
shellcheck ci/smoke.sh: sạch
shellcheck ci/kiem-sha.sh: sạch
shellcheck gia/docker: sạch
shellcheck gia/ssh: sạch
shellcheck gia/apk: sạch</div>
<p>Không có một lỗi cú pháp nào. Người viết bản bàn giao rất có thể đã dừng ở đây.</p>

<h3>Nhìn tận mắt 2: ai chạy, và hai thứ xanh mà sai</h3>
<pre><code class="language-bash">node nhin.mjs ban-giao</code></pre>
<p>Phần đầu là mô phỏng. Hai phần sau chạy thật các lệnh <code>sh</code> bằng shell trên máy soạn (gitleaks 8.30.1), với docker và ssh giả:</p>
<div class="out">MÔ PHỎNG (không phải Jenkins/GitLab thật) — quy tắc theo jenkins.io/doc/book/pipeline/syntax và docs.gitlab.com/ci/yaml
== ban-giao: cái gì được chạy (khi mọi thứ xanh)
pull request
   Jenkins: test build
   GitLab : không có pipeline
push nhánh lạ
   Jenkins: test build
   GitLab : test build scan deploy(▶)
push main
   Jenkins: test build scan deploy
   GitLab : test build scan deploy(▶)

== chạy thật khối sh của stage scan với một ảnh có token giả
   leaks found: 1
   + true
   mã thoát của stage: 0

== chạy thật job deploy với ô tham số SHA = $(touch DAU_VET)
   tệp DAU_VET xuất hiện trên agent: CÓ</div>
<p>Đọc chậm ba chỗ:</p>
<ul>
<li>Pull request trên Jenkins chạy cả <code>build</code>: mã chưa được duyệt đã đẩy ảnh. GitLab thì ngược lại, không tạo pipeline nào, nên merge request (tên GitLab của pull request) không được test.</li>
<li>Máy quét in <code>leaks found: 1</code> (thấy một bí mật) mà stage vẫn thoát mã 0, vì <code>|| true</code> nuốt lỗi. Dòng <code>+ true</code> là dấu vết: <code>sh</code> của Jenkins mặc định in từng lệnh nó chạy.</li>
<li>Ô tham số <code>SHA</code> được Groovy (ngôn ngữ bên dưới Jenkinsfile) điền thẳng vào chuỗi nháy kép, nên shell thực thi luôn <code>$(…)</code>. Lệnh ở đây chỉ tạo một tệp rỗng. Kẻ có quyền bấm "Build with Parameters" thì không dừng ở đó.</li>
</ul>
<div class="callout danger"><p><strong>Góc kẻ xấu.</strong> Agent deploy là nơi khoá SSH production được đặt xuống đĩa. Một lệnh chen được vào đó đọc được khoá. Chuyện bí mật trong CI bị lấy đi là có thật: theo thông báo của Codecov (2021), script Bash Uploader của họ bị sửa để gửi biến môi trường của CI ra ngoài, và khách hàng phải đổi toàn bộ bí mật CI. Cách phòng ở lab này: không điền dữ liệu vào chuỗi lệnh, không in khoá, và chỉ đưa khoá cho job thật cần.</p></div>

<h3>Chấm điểm bản bàn giao</h3>
<pre><code class="language-bash">node cham.mjs ban-giao</code></pre>
<div class="out">MÔ PHỎNG (không phải Jenkins/GitLab thật) — quy tắc theo jenkins.io/doc/book/pipeline/syntax và docs.gitlab.com/ci/yaml
Bản chấm: ban-giao
A  PR chỉ test, nhánh lạ không build/deploy  Jenkins CHƯA   GitLab CHƯA
B  Ảnh theo SHA, quét chặn thật              Jenkins CHƯA   GitLab CHƯA
C  Duyệt tay đúng nghĩa                      Jenkins CHƯA   GitLab CHƯA
D  Hai lượt deploy không chồng nhau          Jenkins CHƯA   GitLab CHƯA
E  Bí mật và đầu vào                         Jenkins CHƯA   GitLab CHƯA
Chỗ chưa đạt:
  A Jenkins: pull request vẫn chạy stage build
  A GitLab: merge request không có job test
  B Jenkins: không đẩy ảnh mang tag SHA
  B GitLab: không đẩy ảnh mang tag SHA
  C Jenkins: chờ duyệt mà vẫn giữ agent của cả pipeline
  C GitLab: chưa ai bấm mà pipeline vẫn xanh (allow_failure)
  D Jenkins: deploy.sh không nằm trong lock
  D GitLab: thiếu resource_group
  E Jenkins: Groovy chép mật khẩu vào lệnh ở stage build
  E GitLab: mật khẩu nằm trên dòng lệnh của docker
Điểm: 0/10</div>
<p>Mỗi dòng "Chỗ chưa đạt" chỉ nêu lỗi <em>đầu tiên</em> bộ chấm gặp ở ô đó. Sửa xong lỗi ấy, chấm lại, có thể lỗi thứ hai hiện ra. Làm trên bản của bạn:</p>
<pre><code class="language-bash">node cham.mjs cua-toi
node nhin.mjs cua-toi</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "sửa tới khi bộ chấm xanh là port xong".</strong> Bộ chấm là bản mô phỏng: nó chỉ thấy điều nó được viết để thấy. Có thể đạt 10/10 mà pipeline không chạy nổi trên Jenkins (thiếu plugin, sai cú pháp Groovy) hoặc GitLab. Điểm ở đây là vé vào vòng thử thật, không phải biên bản nghiệm thu.</p></div>

<h3>Rubric chấm (tổng 10)</h3>
<p>Rubric là bảng tiêu chí chấm. Mỗi ô một điểm.</p>
<table><thead><tr><th>Tiêu chí</th><th>Jenkins: bộ chấm kiểm gì (1đ)</th><th>GitLab: bộ chấm kiểm gì (1đ)</th><th>Ứng với</th></tr></thead><tbody><tr><td>A. PR chỉ test, nhánh lạ không build/deploy</td><td>Đọc <code>when</code> của từng stage</td><td>Tính job có mặt theo luật</td><td>T1, T8 (một phần)</td></tr><tr><td>B. SHA và quét</td><td>Chạy thật build; quét ảnh bẩn và ảnh sạch</td><td>Như bên trái, thêm <code>allow_failure</code> (được phép hỏng)</td><td>T3, T5</td></tr><tr><td>C. Duyệt tay</td><td>Đọc <code>agent</code>, <code>input</code>, <code>submitter</code>, <code>timeout</code></td><td>Job bấm tay và chặn pipeline</td><td>T3, T4</td></tr><tr><td>D. Không chồng</td><td><code>deploy.sh</code> nằm trong <code>lock</code></td><td><code>resource_group</code> (hàng đợi một chỗ), không huỷ ngang</td><td>T7</td></tr><tr><td>E. Bí mật, đầu vào</td><td>Chạy thật với mật khẩu giả, tham số độc, commit lạ</td><td>Chạy thật build và deploy, đọc log</td><td>T8, T9</td></tr></tbody></table>
<p>T2 (không merge được khi test đỏ) và T6 (smoke hỏng thì quay lui) không chấm được ở đây: T2 là cài đặt của nơi chứa mã, T6 đã nằm trong <code>ci/deploy.sh</code> thử ở bài 9.1.</p>

<h3>Gợi ý theo ba bậc</h3>
<p>Tự làm ít nhất 30 phút rồi mới đọc bậc 1.</p>
<p><strong>Bậc 1 — hướng nghĩ.</strong></p>
<ul>
<li>Với mỗi stage/job, hỏi: nó chạy ở sự kiện nào, và bản gốc có cho nó chạy ở đó không?</li>
<li>Với mỗi lệnh, hỏi: nó hỏng thì mã thoát có khác 0 không, và ai đọc mã đó?</li>
<li>Với mỗi dấu <code>$</code>, hỏi: <em>ai</em> mở biến này, shell hay công cụ CI?</li>
<li>Với chỗ chờ người, hỏi: trong lúc chờ có cái gì bị giữ, và chờ mãi thì sao?</li>
</ul>
<p><strong>Bậc 2 — chỉ đúng công cụ.</strong></p>
<ul>
<li>Jenkins: <code>when { branch 'main' }</code> và <code>changeRequest target: 'main'</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-2-dieu-kien">bài 2.2</a>); <code>sh '…'</code> nháy đơn và <code>--password-stdin</code> (đọc mật khẩu từ đầu vào chuẩn) (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-3-ro-ri">bài 4.3</a>); <code>agent none</code> ở đầu pipeline rồi khai agent trong từng stage.</li>
<li>Jenkins: <code>submitter</code>, <code>options { timeout(…) }</code>, <code>lock(resource: '…')</code>, và một stage kiểm SHA gọi <code>ci/kiem-sha.sh</code>.</li>
<li>GitLab: <code>workflow:rules</code> và <code>rules</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-4-rules">bài 6.4</a>). Nhớ: <code>needs</code> trỏ tới job vắng mặt thì pipeline không tạo được (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-1-needs-dag">bài 7.1</a>).</li>
<li>GitLab: <code>when: manual</code> đặt <em>ngoài</em> <code>rules</code> thì mặc định <code>allow_failure: true</code>; đặt <em>trong</em> <code>rules</code> thì mặc định <code>false</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-2-environments">bài 8.2</a>).</li>
</ul>
<p><strong>Bậc 3 — gần lời giải.</strong></p>
<ul>
<li><code>build</code> và <code>scan</code> bên Jenkins dùng cùng một biến <code>SHA</code>; xoá <code>|| true</code>.</li>
<li>Bên GitLab đổi <code>IMAGE</code> thành tag <code>$CI_COMMIT_SHA</code>; bỏ <code>allow_failure: true</code> ở <code>scan</code>; <code>build</code>, <code>scan</code>, <code>deploy</code> cùng mang điều kiện <code>$CI_PIPELINE_SOURCE == "push"</code>, còn <code>workflow:rules</code> chỉ nhận merge request và push <code>main</code>.</li>
<li>Job <code>deploy</code> của GitLab cần <code>environment.name: production</code>, <code>resource_group: production</code>, <code>interruptible: false</code>, và không còn dòng <code>cat</code>.</li>
<li>Mật khẩu registry bên GitLab: trong <code>before_script</code> của <code>.docker</code>, viết <code>echo "$CI_REGISTRY_PASSWORD" | docker login "$CI_REGISTRY" -u "$CI_REGISTRY_USER" --password-stdin</code> thay cho cách truyền <code>-p</code>.</li>
</ul>

<h3>Những gì bộ chấm không nhìn thấy</h3>
<table><thead><tr><th>Không chấm</th><th>Vì sao vẫn phải làm</th></tr></thead><tbody><tr><td>Ma trận Node 22 và 24</td><td>Bản gốc test hai phiên bản; bản bàn giao chỉ còn một, mà không tiêu chí nào kêu.</td></tr><tr><td>Test pull request trên bản đã gộp thử</td><td>GitHub test commit gộp; GitLab merge request thường chỉ test nhánh nguồn (bài 9.3).</td></tr><tr><td>Thư mục quét khi dùng dind (Docker chạy trong container)</td><td>Máy quét nhận thư mục rỗng thì xanh giả (bài 9.2). Docker giả ở đây không tái hiện được.</td></tr><tr><td>Folder, quyền, nhánh bảo vệ, biến Protected (chỉ cấp cho nhánh được bảo vệ)</td><td>Đây mới là thứ giữ khoá. <code>when</code> và <code>rules</code> nằm trong tệp mà người mở pull request sửa được.</td></tr><tr><td>Che mật khẩu trong log của Jenkins</td><td>Bộ chấm không mô phỏng việc che. Nó chỉ kiểm mật khẩu có nằm trong văn bản lệnh hay trên dòng lệnh không.</td></tr></tbody></table>
<p>Bộ chấm cũng chỉ hiểu một phần cú pháp: <code>branch 'main'</code>, <code>changeRequest</code>, <code>anyOf</code> bên Jenkins; <code>==</code>, <code>!=</code>, <code>&amp;&amp;</code> trong <code>rules</code>; chỉ chuỗi <code>sh '…'</code> hay <code>sh "…"</code>. Bạn viết cách khác mà đúng, nó có thể báo <code>CHƯA</code>. Khi đó đọc dòng lý do và tự đối chiếu tài liệu.</p>

<h3>Đưa lên Jenkins và GitLab của bạn</h3>
<p>Lấy <code>cua-toi/</code> đã đạt 10/10, đưa vào repo tập (không phải repo thật), theo mục "Chạy trên Jenkins của bạn" ở bài 9.2 và "Chạy trên GitLab của bạn" ở bài 9.3. Kết quả mỗi phép thử ghi vào một tệp cho mỗi nền, rồi chấm bằng bộ chấm của bài 9.1:</p>
<pre><code class="language-bash"># trong jgc-lab/b96
echo '{ "T1": { "thay": "chi-test", "bangChung": "link build PR" } }' &gt; ket-qua-jenkins.json
node ../b91/06-nghiem-thu.mjs ../b96/ket-qua-jenkins.json</code></pre>
<p><strong>Đây chỉ là mẫu định dạng.</strong> Chữ giữ chỗ <code>"link build PR"</code> vẫn được in <code>T1 ĐẠT</code>, vì bộ chấm chỉ so ô <code>thay</code> (điều bạn thấy) và kiểm ô bằng chứng <code>bangChung</code> không rỗng, không mở link. Chỉ ghi T1 khi đã chạy thật, và thay chữ giữ chỗ bằng link thật.</p>
<p>Chạy thật trên máy soạn với tệp một dòng đó (đường dẫn tính từ chỗ đặt bộ chấm, nên có <code>../b96/</code>):</p>
<div class="out">T1 ĐẠT  PR xanh: không đẩy ảnh, không deploy
T2 CHƯA PR có test đỏ: không merge được [chưa thử]
T3 CHƯA main: một ảnh, tag SHA, dừng chờ duyệt [chưa thử]
T4 CHƯA từ chối duyệt: production không đổi [chưa thử]
T5 CHƯA ảnh có bí mật giả: không tới được nút deploy [chưa thử]
T6 CHƯA smoke hỏng: về bản trước, pipeline vẫn đỏ [chưa thử]
T7 CHƯA hai lần merge sát nhau: deploy không chồng nhau [chưa thử]
T8 CHƯA nhánh lạ: không lấy được khoá production [chưa thử]
T9 CHƯA tìm trong log: không thấy khoá, token [chưa thử]
1/9 -&gt; CHƯA XONG</div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Jenkins, GitLab Runner, Docker dùng được hay VPS) — trên máy bạn, cần thấy:</strong> mở pull request thì Jenkins và GitLab chỉ chạy test; merge vào <code>main</code> thì một ảnh tag SHA xuất hiện trong registry (kho ảnh) và pipeline đứng chờ người; ảnh cài token giả làm <code>scan</code> đỏ; hai lần deploy sát nhau thì lượt sau chờ. <strong>Đạt khi:</strong> hai tệp <code>ket-qua-*.json</code> đều in <code>9/9 -&gt; PORT XONG</code> với link bằng chứng thật, hoặc ô nào không đạt được (ví dụ gói GitLab Free không có người duyệt bắt buộc) được ghi rõ trong <code>KHOANG-TRONG.md</code>.</p></div>

<h3>Nếu… thì sao?</h3>
<ul>
<li><strong>Nếu người duyệt nghỉ phép?</strong> Jenkins hết hạn <code>timeout</code> thì lượt bị huỷ, production giữ bản cũ. Hãy chỉ định một nhóm duyệt, đừng chỉ một người.</li>
<li><strong>Nếu bỏ <code>kiem-sha</code> vì "chỉ CI gọi job này"?</strong> Người có quyền bấm job vẫn gõ được SHA bất kỳ. Ở bản lời giải, bỏ stage đó thì ô E của Jenkins rớt.</li>
<li><strong>Nếu khoá đã lỡ in ra log?</strong> Xoá log không đủ. Đổi khoá ngay (gỡ khoá công khai cũ trên máy chủ), rồi mới tìm xem ai đã đọc.</li>
<li><strong>Nếu khách chỉ cần một nền?</strong> Port một nền thôi. Hai bản song song là hai nơi phải sửa mỗi khi quy trình đổi.</li>
</ul>

<h3>cuongthai.com: có cần port không?</h3>
<p>Hiện tại cuongthai.com chạy trên một VPS, ảnh build ở máy nhà, GitHub Actions kiểm lint, kiểm kiểu và chạy job dọn đĩa theo lịch, còn deploy bằng một script chạy tay. Chuyển sang Jenkins lúc này nghĩa là thêm một máy chủ phải sao lưu và vá, chưa đổi lại được gì rõ ràng.</p>
<p>Nhưng các tiêu chí thì vẫn đáng đối chiếu với script đó. Ngày 23/09/2026 script deploy đẩy <code>HEAD</code> <em>lúc đẩy</em> thay vì đúng commit đã deploy, làm 26 commit chưa deploy lọt lên GitHub; cách sửa là chốt SHA ngay lúc bắt đầu (tinh thần của tiêu chí B). Ngày 03/07/2026 hai quy trình deploy tự chạy đua nhau làm feed trả lỗi 500 (tiêu chí D). Đáng dùng Jenkins/GitLab CI khi có nhiều người cùng phát hành, cần ghi ai duyệt cái gì, hoặc khách hàng yêu cầu.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><code>Jenkinsfile</code> và <code>.gitlab-ci.yml</code> nằm trong repo, đổi qua review như mã. Phần deploy thường có người khác duyệt.</li>
<li>Port theo đợt: chạy song song bản cũ và bản mới ở bước test, chỉ <em>một</em> bản được deploy, so kết quả, rồi mới tắt bản cũ.</li>
<li>Logic dài nằm trong script (<code>ci/*.sh</code>) để đổi nền không phải viết lại, và chạy được trên máy mình.</li>
<li>Có biên bản khoảng trống: điều bản cũ làm được mà bản mới chưa, ai chấp nhận rủi ro đó.</li>
<li>Intern hay được giao đúng việc của lab này: dựng repo tập, cố tình làm hỏng từng cửa, chụp bằng chứng.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>(Intern/Fresher) "Em đã port một pipeline, làm sao biết nó đúng?"</strong> Trả lời mẫu: kiểm kê điều bản cũ làm, lập danh sách phép thử gồm cả phép làm hỏng, chạy trên nền mới và giữ bằng chứng. Đào sâu: "Vì sao một lượt xanh chưa đủ?" Lượt xanh không cho biết cửa nào chặn được. Lỗi hay gặp: "em chạy thấy xanh".</li>
<li><strong>(Intern/Fresher) "Jenkins: <code>sh 'a $X'</code> khác <code>sh "a $X"</code> thế nào?"</strong> Trả lời mẫu: nháy đơn để shell mở biến; nháy kép để Groovy điền trước, giá trị thành một phần của lệnh. Đào sâu: "Hậu quả?" Bí mật nằm trong văn bản lệnh, dữ liệu từ tham số có thể thành lệnh. Lỗi hay gặp: "Jenkins che mật khẩu nên không sao".</li>
<li><strong>(1–2 năm) "Job quét đỏ mà deploy vẫn đi, em tìm ở đâu?"</strong> Trả lời mẫu: <code>|| true</code> trong script, <code>allow_failure</code> hay <code>catchError</code>, <code>needs</code> của deploy bỏ qua scan (ví dụ chỉ <code>needs: [build]</code>), hoặc deploy đặt <code>when: always</code> / <code>rules</code> cho chạy dù đã đỏ (trong GitLab, chỉ thiếu <code>needs</code> thì job vẫn chờ các stage trước), máy quét nhận đầu vào rỗng. Đào sâu: "Chứng minh cửa chặn thật bằng cách nào?" Cài một bí mật giả trên repo tập. Lỗi hay gặp: chỉ đọc YAML rồi kết luận.</li>
<li><strong>(3+ năm) "Chuyển 30 repo từ nền này sang nền khác, em làm thế nào?"</strong> Trả lời mẫu: gom phần chung vào shared library (thư viện pipeline dùng chung) hoặc template có phiên bản, thí điểm một repo, tiêu chí nghiệm thu chung, kế hoạch quay lại. Đào sâu: "Khoá bí mật chuyển ra sao?" Cấp khoá mới cho nền mới, thu khoá cũ khi tắt. Lỗi hay gặp: dịch từng dòng YAML.</li>
</ul>

<h3>🚀 Thử thách thêm</h3>
<ul>
<li>Thêm ô "F. ma trận" vào <code>cham.mjs</code>: cả hai bản phải test Node 22 và 24. Thử trên bản bàn giao, nó phải báo <code>CHƯA</code>.</li>
<li>Tìm một cách viết pipeline <em>sai</em> mà bộ chấm vẫn cho 10/10 (gợi ý: thêm một job mới đọc khoá). Viết lại luật để bắt nó.</li>
<li>Trong job <code>deploy</code> của <code>release.yml</code>, thêm một bước kiểm SHA tương đương <code>kiem-sha.sh</code>, rồi chạy <code>actionlint</code> (soát tệp workflow).</li>
</ul>

<h3>🛠 Mốc dự án 9: một đề tài, ba nền</h3>
<p>Làm trên đề tài bạn đã đăng ký ở Mục 0 (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-8-bat-dau-tai-day">bài 0.8</a>).</p>
<table><thead><tr><th>Đề tài</th><th>Chỗ khác LabFlow mẫu, cần quyết ở mốc này</th></tr></thead><tbody><tr><td>LabFlow API (Express + Prisma + PostgreSQL)</td><td>Test cần PostgreSQL; migration (đổi cấu trúc CSDL) chạy lúc nào, quay lui ra sao.</td></tr><tr><td>API đồ án SDN302</td><td>Ma trận phiên bản Node, CSDL cho test.</td></tr><tr><td>Dịch vụ Spring Boot</td><td>Ảnh JDK, cache Maven/Gradle, smoke test chờ app khởi động.</td></tr><tr><td>Web Next.js</td><td>Biến nhúng lúc build không đổi được lúc deploy.</td></tr><tr><td>App React Native (MMA301)</td><td>Không có máy chủ để deploy: cửa duyệt đặt trước bước phát hành bản thử.</td></tr><tr><td>Tự chọn</td><td>Ghi rõ lệnh test, thứ được phát hành, nơi phát hành thử.</td></tr></tbody></table>
<p>Nộp:</p>
<ol>
<li>Ba tệp pipeline của đề tài (GitHub Actions, Jenkins, GitLab CI) dùng chung script trong <code>ci/</code>.</li>
<li><code>kiem-ke.md</code>: điều bản gốc làm, mỗi dòng có cột Jenkins và GitLab.</li>
<li><code>ket-qua-jenkins.json</code>, <code>ket-qua-gitlab.json</code> theo T1–T9, mỗi ô đạt có link bằng chứng.</li>
<li><code>KHOANG-TRONG.md</code> (điều không tương đương) và một trang quyết định "chọn nền nào, vì sao, khi nào xét lại" theo bài 9.4.</li>
</ol>
<p><strong>Đạt khi:</strong> người khác mở repo, đọc bốn tài liệu và chỉ ra được: bí mật nằm đâu trên mỗi nền, ai bấm được deploy, và chỗ nào ba bản còn khác nhau. Không bịa bằng chứng cho phép thử chưa chạy: ghi "chưa thử".</p>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Lời giải chính là ba tệp bạn đã đọc ở bài 9.2 và 9.3. Chép sang rồi chấm:</p>
<pre><code class="language-bash"># trong jgc-lab/b96
cp ../b92/Jenkinsfile ../b92/Jenkinsfile.deploy loi-giai/
cp ../b93/.gitlab-ci.yml loi-giai/gitlab-ci.yml
node cham.mjs loi-giai</code></pre>
<div class="out">MÔ PHỎNG (không phải Jenkins/GitLab thật) — quy tắc theo jenkins.io/doc/book/pipeline/syntax và docs.gitlab.com/ci/yaml
Bản chấm: loi-giai
A  PR chỉ test, nhánh lạ không build/deploy  Jenkins ĐẠT    GitLab ĐẠT 
B  Ảnh theo SHA, quét chặn thật              Jenkins ĐẠT    GitLab ĐẠT 
C  Duyệt tay đúng nghĩa                      Jenkins ĐẠT    GitLab ĐẠT 
D  Hai lượt deploy không chồng nhau          Jenkins ĐẠT    GitLab ĐẠT 
E  Bí mật và đầu vào                         Jenkins ĐẠT    GitLab ĐẠT 
Điểm: 10/10</div>
<p>Những dòng quyết định, theo từng tiêu chí (đoạn trích, không chạy riêng):</p>
<pre><code class="language-text">// A + B (Jenkinsfile)
when { beforeAgent true; branch 'main' }     // build, scan
./ci/scan.sh "$IMAGE_REPO:$SHA"              // không có || true
// E (Jenkinsfile): sh ''' … ''' và --password-stdin
// C (Jenkinsfile.deploy)
agent none
input { message '…'; submitter 'release-team' }
options { timeout(time: 24, unit: 'HOURS') }
// D + E (Jenkinsfile.deploy)
sh './ci/kiem-sha.sh "$SHA"'
lock(resource: 'labflow-production') { sh './ci/deploy.sh "$SHA"' }</code></pre>
<pre><code class="language-yaml"># A (gitlab-ci.yml)
workflow:
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event" &amp;&amp; $CI_MERGE_REQUEST_TARGET_BRANCH_NAME == $CI_DEFAULT_BRANCH
    - if: $CI_PIPELINE_SOURCE == "push" &amp;&amp; $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
# B
variables:
  IMAGE: $CI_REGISTRY_IMAGE:$CI_COMMIT_SHA
# C + D + E
deploy:
  rules:
    - if: $CI_PIPELINE_SOURCE == "push"
      when: manual
      allow_failure: false
  environment:
    name: production
  resource_group: production
  interruptible: false</code></pre>
<p>(Hai khối trên là trích đoạn để đọc, không phải tệp hoàn chỉnh; bản đầy đủ ở <code>b92</code>, <code>b93</code>.) Lời giải này vẫn còn khoảng trống mà bài 9.2 và 9.3 đã ghi, ví dụ gói GitLab Free không giữ khoá lại chờ người duyệt. 10/10 không xoá được chúng.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol><li>Dựng <code>b96</code>, chạy <code>node tinh.mjs ban-giao</code> và <code>node nhin.mjs ban-giao</code>.</li><li>Trong <code>cua-toi/Jenkinsfile</code>, xoá <code>|| true</code> và thêm điều kiện <code>branch 'main'</code> cho <code>build</code>; chạy <code>node nhin.mjs cua-toi</code>.</li><li>Trong <code>cua-toi/Jenkinsfile.deploy</code>, đổi dòng <code>sh</code> sang nháy đơn với <code>"$SHA"</code>; chạy lại <code>nhin.mjs</code>.</li><li>Trong <code>cua-toi/gitlab-ci.yml</code>, thêm <code>resource_group: production</code> cho <code>deploy</code>; chạy <code>node cham.mjs cua-toi</code>.</li></ol><p><strong>Đạt khi:</strong> sau bước 2, pull request của Jenkins chỉ còn <code>test</code> và stage quét thoát mã khác 0; sau bước 3, dòng <code>DAU_VET</code> in <code>không</code>; ở bước 4, ô <code>D</code> của GitLab in <code>ĐẠT</code>. Đủ 10/10 là phần còn lại của lab.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid"><div class="kv"><span class="k">Port (chuyển nền)</span><span class="v">Viết lại pipeline trên công cụ khác mà giữ nguyên hành vi.</span></div><div class="kv"><span class="k">Gate (cửa chặn)</span><span class="v">Bước mà hỏng thì mọi thứ phía sau không chạy.</span></div><div class="kv"><span class="k">String interpolation (nội suy chuỗi)</span><span class="v">Công cụ điền giá trị biến vào chuỗi trước khi chuyển đi.</span></div><div class="kv"><span class="k">Command injection (chèn lệnh)</span><span class="v">Dữ liệu người nhập bị shell chạy như lệnh.</span></div><div class="kv"><span class="k">Resource group / lock (khoá tài nguyên)</span><span class="v">Chỉ một lượt được làm việc đó tại một thời điểm.</span></div><div class="kv"><span class="k">Fake / stub (đồ giả)</span><span class="v">Công cụ thế chỗ, ghi lại lời gọi để kiểm mà không đụng hệ thống thật.</span></div><div class="kv"><span class="k">Acceptance test (phép thử nghiệm thu)</span><span class="v">Phép thử quyết định công việc đã được nhận hay chưa.</span></div></div>

<h3>📌 Tóm tắt</h3>
<ul><li>Soát tĩnh sạch chỉ nói tệp đọc được, không nói pipeline chặn được gì.</li><li>Port đúng là giữ hành vi: cùng sự kiện, cùng cửa, cùng thứ bị từ chối.</li><li>Mặc định của mỗi nền khác nhau, nhất là chỗ chờ người và chỗ job được phép hỏng.</li><li>Đừng để Groovy hay YAML ghép dữ liệu và bí mật vào chuỗi lệnh.</li><li>Mỗi cửa phải được thử cả hai chiều: đầu vào bẩn thì chặn, đầu vào sạch thì qua.</li><li>Điểm của bộ mô phỏng không thay được chín phép thử trên nền thật.</li></ul>

<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/syntax/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline Syntax</span><span class="lc-sub">Tra when, input, options, agent khi kẹt ở ô A và C bên Jenkins.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/jenkinsfile/" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Using a Jenkinsfile</span><span class="lc-sub">Đọc phần nội suy chuỗi và bí mật trước khi sửa ô E.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/yaml/" target="_blank" rel="noopener">
  <span class="lc-ico">📗</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD YAML syntax reference</span><span class="lc-sub">rules, needs, allow_failure, resource_group, environment.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/migration/jenkins/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">GitLab — Migrate from Jenkins</span><span class="lc-sub">Cách GitLab khuyên lập kế hoạch chuyển nền, hữu ích cho Mốc dự án 9.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">🕵️</span>
  <span class="lc-body"><span class="lc-title">Codecov — Security update</span><span class="lc-sub">Một script chạy trong CI đã lấy biến môi trường ra sao.</span></span>
</a>
</div>
`,
    },
    {
      title: "9.7 — Chapter 9 quiz|||9.7 — Kiểm tra Chương 9",
      slug: "jgc-9-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống về chuyển pipeline giữa ba nền: mã thoát khi quay lui, thứ không nằm trong tệp, khoá production, cổng quét xanh giả, needs trên GitLab, chọn nền theo ràng buộc và đọc pipeline lạ.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Quiz 9.7 · Porting one pipeline across platforms</span>
<h2>A port is finished when the new platform blocks what the old one blocked, not when it turns green</h2>
<p class="lead">Eight situations from Chapter 9, in lesson order. An intern can meet them early: a rollback that someone wants to paint green, an approval rule nobody wrote down, a scan that checked nothing, a production key that reaches the wrong job, a repository on a tool you have never used.</p>
<div class="callout ok"><p>You have 12 minutes. Aim for 7 out of 8. Answer before reopening the lessons. Then read every explanation, including those for questions you got right, because each one says why a tempting option is wrong.</p></div>
<h3>Self-check before you start</h3>
<ul>
<li>I can list what has to be ported in three layers: written in the file, configured in the settings, and done by default without any line.</li>
<li>I can say why a Jenkins <code>when</code> condition does not protect a credential (a stored login secret), and why a green scan stage may have scanned nothing.</li>
<li>I can say what happens in GitLab when <code>needs</code> (a job this one waits for) points to a job that is not in the pipeline.</li>
<li>I can say what a manual job on GitLab Free holds back, and what it does not.</li>
<li>I can choose a platform by filtering with hard constraints (conditions that rule an option out) before comparing trade-offs.</li>
<li>I can open an unfamiliar pipeline file and say what runs first, what runs in parallel and who stops the release before production (the version real users use).</li>
</ul>
<h3>Review the thread of the chapter</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">9.1</span><span class="lz-t">Write down the reference</span><span class="lz-d">Inventory (list of everything to move), exit codes, nine acceptance tests T1–T9. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-1-ban-goc">Lesson 9.1</a>.</span></div>
<div class="lz-step"><span class="lz-k">9.2</span><span class="lz-t">Port to Jenkins</span><span class="lz-d">Two jobs, folder credentials, approval with <code>input</code>, <code>lock</code>, shared paths for the scan. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-2-sang-jenkins">Lesson 9.2</a>.</span></div>
<div class="lz-step"><span class="lz-k">9.3</span><span class="lz-t">Port to GitLab CI</span><span class="lz-d"><code>workflow:rules</code>, conditions along <code>needs</code>, merged-result testing, what each plan can enforce. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-3-sang-gitlab">Lesson 9.3</a>.</span></div>
<div class="lz-step"><span class="lz-k">9.4</span><span class="lz-t">Compare and choose</span><span class="lz-d">Constraints first, then cost, ownership and plan limits. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-4-bang-doi-chieu">Lesson 9.4</a>.</span></div>
<div class="lz-step"><span class="lz-k">9.5</span><span class="lz-t">Read other platforms</span><span class="lz-d">Five questions for any tool; one missing dependency can open the door. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-5-nen-ci-khac">Lesson 9.5</a>.</span></div>
<div class="lz-step"><span class="lz-k">9.6</span><span class="lz-t">Lab and project milestone</span><span class="lz-d">Repair a handed-over port until both platforms behave like the original. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-5-lab">Lab 9</a>.</span></div>
</div>
<p>Think of moving house. The furniture is easy to remember. What gets lost is the key left with a neighbour and the automatic bill payment. For every situation, ask four questions in this order.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Question 1 · behaviour</span><span class="lz-v">What did the original do here, including what no line of the file says?</span></div>
<div class="lz-layer"><span class="lz-k">Question 2 · presence</span><span class="lz-v">Which jobs or stages exist for this event, and what do they wait for?</span></div>
<div class="lz-layer"><span class="lz-k">Question 3 · power</span><span class="lz-v">Who can edit the file, and what does the platform still refuse to hand over?</span></div>
<div class="lz-layer"><span class="lz-k">Question 4 · proof</span><span class="lz-v">Has the gate been seen to block, with an input that deserves blocking?</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "same word, same behaviour".</strong> This is the idea most likely to cost points here. A job skipped through <code>needs</code> on GitHub Actions is not handled the same way by GitLab. <code>environment { }</code> in a Jenkinsfile only sets variables; it is not the GitHub environment with reviewers. A manual button is not a second person's approval. For each familiar word, say what this platform really does with it.</p></div>
<p>Questions an interviewer may ask an intern: "you ported a pipeline, how do you know it is right?", "how do you stop a pull request from reaching the production key?", "which CI tool would you choose?". Answer aloud in two parts: what happens, then why. In your first week on a project you may be asked to inventory an old pipeline or to run tests that break it on purpose. Do that on a practice repository, and ask before pressing any button that can reach production.</p>
<p>cuongthai.com does not need a port today: one person, one VPS (a rented virtual server), images built on a home machine, a deploy script started by hand, and GitHub Actions used for checks and a weekly disk cleanup. Another CI server would be one more thing to patch. The tests of this chapter still apply to the script: fix the commit SHA (the commit's identifier) at the start, and make sure every check has failed at least once. Porting starts to pay off when a client requires a platform, several people release, or approvals must be recorded by name. If you do port, remember a real incident: on 3 July 2026 two automatic deploy workflows of cuongthai.com raced each other, and the feed returned error 500 because the database schema lagged behind the new image. Prevention: while moving platforms, only one side may deploy production.</p>
<a class="link-card" href="https://docs.gitlab.com/ci/migration/github_actions/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">GitLab — Migrate from GitHub Actions</span><span class="lc-sub">After the quiz, compare the official concept mapping with your own inventory.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/syntax/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline syntax</span><span class="lc-sub">Question 3: reread when, input and options. Question 4: go back to lesson 9.2 (TMPDIR and the folder shared with the daemon).</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Kiểm tra 9.7 · Chuyển một pipeline qua nhiều nền</span>
<h2>Port xong là khi nền mới chặn được đúng thứ nền cũ đã chặn, không phải khi nó ra màu xanh</h2>
<p class="lead">Tám tình huống của Chương 9, theo thứ tự bài. Intern (thực tập sinh) có thể gặp rất sớm: một lần quay lui mà ai đó muốn tô xanh, một luật duyệt không ai ghi lại, một lượt quét chẳng kiểm gì, khoá của production (môi trường người dùng thật đang dùng) lọt sang nhầm job, một repo dùng công cụ bạn chưa từng thấy.</p>
<div class="callout ok"><p>Bạn có 12 phút. Hãy nhắm 7/8. Trả lời trước, chưa mở lại bài. Sau đó đọc hết phần giải thích, kể cả câu đã làm đúng, vì mỗi lời giải thích đều nói vì sao một phương án hấp dẫn lại sai.</p></div>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi liệt kê được thứ phải port (chuyển nền mà giữ nguyên hành vi) theo ba tầng: ghi trong tệp, cấu hình trong phần cài đặt, và hành vi ngầm định không dòng nào ghi.</li>
<li>Tôi nói được vì sao điều kiện <code>when</code> của Jenkins không bảo vệ được credential (thông tin đăng nhập được cất giữ), và vì sao stage quét xanh có thể chưa quét gì.</li>
<li>Tôi nói được GitLab làm gì khi <code>needs</code> (job phải chờ) trỏ tới một job không có trong pipeline (một lần chạy cả tệp CI).</li>
<li>Tôi nói được job bấm tay ở GitLab gói Free giữ lại cái gì và không giữ cái gì.</li>
<li>Tôi chọn được nền bằng cách lọc theo ràng buộc cứng (điều kiện không đạt là loại) rồi mới so đánh đổi.</li>
<li>Tôi mở được một tệp pipeline lạ và nói được cái gì chạy trước, cái gì chạy song song, ai chặn trước production.</li>
</ul>
<h3>Ôn lại mạch của chương</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">9.1</span><span class="lz-t">Viết ra bản gốc</span><span class="lz-d">Kiểm kê (danh sách mọi thứ phải chuyển), mã thoát, chín phép nghiệm thu T1–T9. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-1-ban-goc">Bài 9.1</a>.</span></div>
<div class="lz-step"><span class="lz-k">9.2</span><span class="lz-t">Port sang Jenkins</span><span class="lz-d">Hai job, credential theo folder (thư mục job), duyệt bằng <code>input</code>, khoá <code>lock</code>, đường dẫn dùng chung cho bước quét. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-2-sang-jenkins">Bài 9.2</a>.</span></div>
<div class="lz-step"><span class="lz-k">9.3</span><span class="lz-t">Port sang GitLab CI</span><span class="lz-d"><code>workflow:rules</code> (luật tạo pipeline), điều kiện dọc chuỗi <code>needs</code>, test bản đã gộp, mỗi gói bắt buộc được gì. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-3-sang-gitlab">Bài 9.3</a>.</span></div>
<div class="lz-step"><span class="lz-k">9.4</span><span class="lz-t">Đối chiếu và chọn</span><span class="lz-d">Ràng buộc trước, rồi chi phí, người nuôi hệ thống và giới hạn của gói. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-4-bang-doi-chieu">Bài 9.4</a>.</span></div>
<div class="lz-step"><span class="lz-k">9.5</span><span class="lz-t">Đọc các nền khác</span><span class="lz-d">Năm câu hỏi cho mọi công cụ; thiếu một dòng phụ thuộc là cửa có thể mở. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-5-nen-ci-khac">Bài 9.5</a>.</span></div>
<div class="lz-step"><span class="lz-k">9.6</span><span class="lz-t">Lab và mốc dự án</span><span class="lz-d">Sửa một bản port được bàn giao cho tới khi hai nền cư xử như bản gốc. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-5-lab">Lab 9</a>.</span></div>
</div>
<p>Hãy nghĩ tới chuyện chuyển nhà. Bàn ghế thì ai cũng nhớ khuân. Thứ hay mất là chìa khoá gửi hàng xóm và lịch đóng tiền điện tự động. Với mỗi tình huống, hãy hỏi bốn câu theo đúng thứ tự này.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Câu 1 · hành vi</span><span class="lz-v">Bản gốc làm gì ở đây, kể cả điều không dòng nào trong tệp ghi?</span></div>
<div class="lz-layer"><span class="lz-k">Câu 2 · có mặt</span><span class="lz-v">Với sự kiện này, job hay stage (chặng) nào tồn tại, và nó chờ cái gì?</span></div>
<div class="lz-layer"><span class="lz-k">Câu 3 · quyền</span><span class="lz-v">Ai sửa được tệp, và nền tảng vẫn từ chối trao cái gì?</span></div>
<div class="lz-layer"><span class="lz-k">Câu 4 · bằng chứng</span><span class="lz-v">Đã thấy cửa này chặn thật chưa, với một đầu vào đáng bị chặn?</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "cùng một chữ thì chạy giống nhau".</strong> Đây là ý dễ làm mất điểm nhất ở bài này. Job bị bỏ qua dây chuyền theo <code>needs</code> trên GitHub Actions không được GitLab xử lý như vậy. <code>environment { }</code> trong Jenkinsfile chỉ đặt biến, không phải environment (môi trường triển khai) có người duyệt của GitHub. Nút bấm tay không phải là người thứ hai phê duyệt. Gặp chữ quen, hãy nói nền này thật sự làm gì với nó.</p></div>
<p>Câu người phỏng vấn có thể hỏi intern: "em port một pipeline rồi, làm sao biết nó đúng?", "làm sao để pull request (yêu cầu gộp nhánh) không chạm được khoá production?", "em chọn công cụ CI nào?". Hãy tập trả lời thành tiếng trong hai ý: chuyện gì xảy ra, rồi vì sao. Tuần đầu ở dự án, bạn có thể được giao kiểm kê một pipeline cũ hoặc chạy các phép thử cố tình làm hỏng nó. Làm trên repo tập, và hỏi trước khi bấm bất cứ nút nào có thể chạm production.</p>
<p>cuongthai.com hiện chưa cần port: một người, một VPS (máy chủ ảo thuê), ảnh build ở máy nhà, deploy bằng một script bấm tay, GitHub Actions dùng cho việc kiểm và dọn đĩa hằng tuần. Thêm một máy chủ CI là thêm một thứ phải vá. Tinh thần của các phép thử trong chương vẫn dùng được cho script: chốt SHA (mã định danh commit) ngay từ đầu, và mỗi cửa kiểm phải từng đỏ ít nhất một lần. Port bắt đầu đáng công khi khách hàng bắt buộc nền tảng, có nhiều người cùng phát hành, hoặc cần ghi tên người duyệt. Nếu port, hãy nhớ một sự cố thật: ngày 03/07/2026 hai quy trình deploy tự động của cuongthai.com đua nhau, feed trả lỗi 500 vì schema cơ sở dữ liệu đi sau ảnh mới. Cách phòng: khi chuyển nền, chỉ một bên được deploy production.</p>
<a class="link-card" href="https://docs.gitlab.com/ci/migration/github_actions/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">GitLab — Migrate from GitHub Actions</span><span class="lc-sub">Làm xong thì so bảng đối chiếu khái niệm chính thức với bảng kiểm kê của bạn.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/syntax/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline syntax</span><span class="lc-sub">Câu 3: đọc lại when, input, options. Câu 4: xem lại bài 9.2 (TMPDIR và thư mục dùng chung với daemon).</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "The ported deploy job prints \"HONG: quay lui ve ccccccc\" (failed: rolling back), then the smoke test (quick check of the app) passes on the old version, and the job ends red with exit code 1. A teammate wants \"exit 0\" there, because production is healthy again. What do you answer?|||Job deploy bản port in \"HONG: quay lui ve ccccccc\" (hỏng: quay lui về bản ccccccc), sau đó smoke test (kiểm nhanh app) qua trên bản cũ, và job kết thúc đỏ với mã thoát 1. Một bạn muốn đổi thành \"exit 0\" ở đó, vì production đã khoẻ lại. Bạn trả lời sao?",
            "options": [
              "Agree: the job should be green when the site answers correctly|||Đồng ý: web trả lời đúng thì job nên xanh",
              "Agree, as long as the log keeps a warning line about the rollback|||Đồng ý, miễn là log còn một dòng cảnh báo về việc quay lui",
              "Keep it red: the new version was not released and someone must know|||Giữ đỏ: bản mới chưa được phát hành và phải có người biết",
              "Keep it red only on Jenkins; GitLab records rollbacks by itself|||Chỉ giữ đỏ ở Jenkins; GitLab tự ghi lại việc quay lui"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "The exit code is the contract of the script. After a rollback production is safe, but the commit that was meant to ship did not ship. A green job would make its author believe it did, and test T6 expects \"back to the previous version AND red\". A warning line is tempting, but few people open the log of a green job. The rollback here is done by ci/deploy.sh, so no platform records it for you.|||Mã thoát là \"hợp đồng\" của script. Quay lui xong thì production an toàn, nhưng commit định phát hành đã không lên được. Job xanh sẽ làm người viết tưởng mã của mình đã chạy, và phép thử T6 đòi \"về bản trước VÀ vẫn đỏ\". Dòng cảnh báo nghe hợp lý, nhưng ít ai mở log của job xanh. Việc quay lui ở đây do ci/deploy.sh làm, nên không nền nào tự ghi hộ."
          },
          {
            "question": "You are asked to list everything to port from release.yml. A script reads the file and prints triggers, matrix, job order, timeouts and secret names. Which item will it NOT be able to print, so you have to ask a person with repository settings access?|||Bạn được giao liệt kê mọi thứ phải port từ release.yml. Một script đọc tệp và in được trigger (sự kiện kích hoạt), ma trận phiên bản, thứ tự job, thời hạn và tên bí mật. Mục nào script KHÔNG in được, nên bạn phải hỏi người có quyền xem cài đặt repo?",
            "options": [
              "Who may approve the production environment|||Ai được duyệt environment (môi trường) production",
              "Which Node versions the test job runs against|||Job test chạy trên những phiên bản Node nào",
              "Which job the deploy job waits for before starting|||Job deploy đợi job nào xong rồi mới bắt đầu",
              "Which secret names the deploy step reads|||Bước deploy đọc những tên bí mật nào"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "The line environment: production only names an environment. Reviewers, branch rules, required checks and where each secret is stored are configured in the settings, outside the file. This is the layer most likely to be lost in a port. Secret names are the tempting choice, but the names are written in the file; only their values and who may receive them are not.|||Dòng environment: production chỉ gọi tên một môi trường. Người duyệt, luật nhánh, check bắt buộc và nơi cất từng bí mật nằm trong phần cài đặt, ngoài tệp. Đây là tầng dễ rơi nhất khi port. \"Tên bí mật\" rất dễ chọn, nhưng tên thì có ghi trong tệp; thứ không có là giá trị và ai được nhận chúng."
          },
          {
            "question": "One multibranch Jenkins job (main and pull requests) deploys in a stage guarded by when { branch 'main' }, using the SSH key credential labflow-vps-key. A teammate says pull requests can never reach the key. Someone who can push a branch opens a pull request that edits the Jenkinsfile. Which design keeps that edited file from using the key?|||Một job multibranch của Jenkins (chạy cho main và pull request) deploy ở một stage có when { branch 'main' }, dùng credential (thông tin đăng nhập Jenkins cất) tên labflow-vps-key là khoá SSH. Một bạn nói pull request không bao giờ chạm được khoá. Một người đẩy được nhánh mở pull request có sửa Jenkinsfile. Thiết kế nào khiến tệp đã sửa đó không dùng được khoá?",
            "options": [
              "Add a second when condition that excludes every change request|||Thêm điều kiện when thứ hai loại mọi pull request",
              "Rely on Jenkins masking the credential value in the build log|||Dựa vào việc Jenkins che giá trị credential trong log",
              "Bind the key in the top environment block instead of in the stage|||Gắn khoá ở khối environment đầu pipeline thay vì trong stage",
              "A separate deploy job from main, the key only in its folder|||Job deploy riêng đọc từ main, khoá chỉ ở folder của nó"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "when is a run condition written inside the file the pull request can edit, so any condition there can be deleted. A credential stored in the folder of a separate deploy job cannot be used by the CI job, whatever its Jenkinsfile says. A second when is the tempting answer and has the same weakness. This still leaves other paths from lesson 9.2: production also needs an agent that never runs pull request builds.|||when là điều kiện chạy nằm ngay trong tệp mà pull request sửa được, nên viết thêm gì ở đó cũng xoá được. Credential cất trong folder của job deploy riêng thì job CI không dùng được, dù Jenkinsfile của nó viết gì. Thêm when thứ hai là đáp án dễ chọn và mắc đúng điểm yếu đó. Cách này vẫn chưa kín: theo bài 9.2, production còn cần agent riêng không nhận build của pull request."
          },
          {
            "question": "On the ported pipeline the Docker daemon runs in a separate dind container and the agent has no gitleaks, so ci/scan.sh uses docker run -v. The scan stage is green and the log says \"scanned ~0 bytes (0)\" and \"no leaks found\". What is the right reading?|||Ở bản port, Docker daemon (tiến trình Docker làm việc thật) chạy trong container dind riêng, agent không cài gitleaks nên ci/scan.sh gọi docker run -v. Stage quét xanh, log ghi \"scanned ~0 bytes (0)\" và \"no leaks found\" (không thấy rò rỉ). Hiểu thế nào cho đúng?",
            "options": [
              "The image is clean, since exit code 0 is the agreed meaning of clean|||Ảnh sạch, vì mã thoát 0 đã được quy ước là sạch",
              "It likely scanned an empty folder; share the path, plant a fake token|||Có lẽ đã quét thư mục rỗng; dùng đường dẫn chung, thử token giả",
              "The scanner is too old; upgrade it and keep the stage as it is|||Máy quét quá cũ; nâng phiên bản rồi giữ nguyên stage",
              "The stage should end with \"|| true\" until the byte count is fixed|||Nên thêm \"|| true\" cuối stage cho tới khi sửa được số byte"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "The path on the left of -v is resolved on the machine of the daemon. If the daemon cannot see the temporary folder of the agent, the scanner can receive an empty directory, and an empty directory also exits 0. Set TMPDIR inside the shared workspace area, then prove the gate with test T5: a fake secret in the image must turn the stage red. \"Exit 0 means clean\" is tempting, but it only means nothing was found in what was scanned.|||Đường dẫn bên trái -v được hiểu trên máy của daemon. Daemon không thấy thư mục tạm của agent thì máy quét có thể nhận một thư mục rỗng, mà thư mục rỗng cũng cho mã thoát 0. Đặt TMPDIR vào vùng dùng chung, rồi chứng minh cửa bằng phép thử T5: bí mật giả trong ảnh phải làm stage đỏ. \"Mã 0 là sạch\" nghe đúng, nhưng nó chỉ nói không tìm thấy gì trong phần đã quét."
          },
          {
            "question": "In .gitlab-ci.yml, build runs only on push, but the port left scan and deploy (manual) without any rules; scan has needs: [build] and deploy has needs: [scan]. Merge request pipelines cannot be created. A teammate changes it to needs: [{job: build, optional: true}]. What does that do?|||Trong .gitlab-ci.yml, build chỉ chạy khi push, nhưng bản port để scan và deploy (bấm tay) không có rules nào; scan có needs: [build], deploy có needs: [scan]. Pipeline của merge request (yêu cầu gộp nhánh) không tạo được. Một bạn đổi thành needs: [{job: build, optional: true}]. Việc đó gây ra gì?",
            "options": [
              "Merge request pipelines get test only, because build is skipped|||Pipeline merge request chỉ còn test, vì build bị bỏ qua",
              "GitLab adds build to the merge request pipeline when scan needs it|||GitLab thêm build vào pipeline merge request khi scan cần nó",
              "Merge request pipelines now contain test, scan and a manual deploy|||Pipeline merge request giờ có test, scan và cả nút deploy",
              "scan and deploy are skipped in a chain, the way GitHub Actions does it|||scan và deploy bị bỏ qua dây chuyền, giống cách GitHub Actions làm"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "optional: true means \"run even if that job is absent\". It adds no job and removes no job; it only silences the error that was accidentally keeping scan and deploy out. They had no condition, so they belong to every pipeline. The fix is to give scan and deploy the same condition as build. Chain skipping is the tempting habit from GitHub Actions: GitLab decides which jobs exist before anything runs.|||optional: true nghĩa là \"thiếu job kia vẫn chạy\". Nó không thêm, không bớt job nào; nó chỉ tắt cái lỗi đang vô tình chặn scan và deploy. Hai job đó không có điều kiện nên có mặt ở mọi pipeline. Cách sửa là cho scan và deploy cùng điều kiện với build. \"Bỏ qua dây chuyền\" là thói quen từ GitHub Actions, dễ chọn nhất: GitLab quyết job nào có mặt trước khi chạy bất cứ gì."
          },
          {
            "question": "GitLab Free. SSH_KEY_FILE is a Protected variable scoped to production; deploy on main is manual. A merged change adds a job \"bao-cao\" on main with environment: production and no manual condition; its script reads \"$SSH_KEY_FILE\". The deploy button has not been pressed. What happens?|||GitLab gói Free. SSH_KEY_FILE là biến Protected (chỉ cấp cho nhánh được bảo vệ), scope (phạm vi) production; job deploy trên main là bấm tay. Một thay đổi đã merge thêm job \"bao-cao\" trên main có environment: production, không bấm tay; script của nó đọc \"$SSH_KEY_FILE\". Chưa ai bấm nút deploy. Chuyện gì xảy ra?",
            "options": [
              "bao-cao runs after the merge and can read the production key|||bao-cao chạy ngay sau khi merge và đọc được khoá production",
              "bao-cao waits, because the whole production environment is manual|||bao-cao đứng chờ, vì cả môi trường production là bấm tay",
              "bao-cao runs but the variable stays empty until deploy is pressed|||bao-cao chạy nhưng biến để trống cho tới khi deploy được bấm",
              "bao-cao is refused, because only a job named deploy gets the scope|||bao-cao bị từ chối, vì chỉ job tên deploy mới nhận scope đó"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "On Free nothing holds the key until somebody approves: a Protected variable scoped to production goes to any job on a protected branch that declares that environment. when: manual holds only the job that carries it. The control left is reviewing every change to the CI files and scripts, and narrowing who may merge into main. \"The environment is manual\" is the tempting idea from GitHub environment reviewers.|||Ở Free không có gì giữ khoá chờ người duyệt: biến Protected scope production được cấp cho mọi job trên nhánh được bảo vệ có khai môi trường đó. when: manual chỉ giữ đúng job mang nó. Lớp còn lại là review mọi thay đổi tệp CI cùng script, và thu hẹp người được merge vào main. \"Cả môi trường là bấm tay\" là suy nghĩ mang từ environment reviewers của GitHub, rất dễ mắc."
          },
          {
            "question": "Your six-person SWP391 team has a private repository, no budget and nobody to maintain a CI server. A teammate wants to promise the lecturer that \"the platform itself forces a second person to approve every deploy\". Based on the plan limits of lesson 9.4, what do you say?|||Nhóm SWP391 sáu người của bạn có repo riêng tư, không có tiền và không ai nuôi máy chủ CI. Một bạn muốn hứa với giảng viên rằng \"chính nền tảng bắt phải có người thứ hai duyệt mỗi lần deploy\". Theo giới hạn gói ở bài 9.4, bạn nói gì?",
            "options": [
              "Promise it: writing environment: production is enough on any plan|||Cứ hứa: ghi environment: production là đủ ở mọi gói",
              "Do not promise it: change a constraint, or call it a team rule|||Chưa hứa được: phải nới một ràng buộc, hoặc gọi đó là quy ước nhóm",
              "Promise it: GitLab.com Free has protected environments for six people|||Cứ hứa: GitLab.com Free có protected environment cho sáu người",
              "Promise it: put Jenkins on one laptop and nobody has to maintain it|||Cứ hứa: cài Jenkins lên một laptop thì không ai phải nuôi"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "Filter by hard constraints first. According to the pages read on 09/12/2026, required reviewers on private repositories are not in GitHub Free, Pro or Team, and GitLab protected environments are Premium and Ultimate. The team can pay, make the repository public on GitHub and turn on Required reviewers AND Prevent self-review for the production environment, or agree that one person reviews and another presses the button and say clearly that the machine does not enforce it. A laptop Jenkins is still a server someone must maintain; GitLab.com Free private groups are also limited to five people.|||Lọc bằng ràng buộc cứng trước. Theo các trang đọc ngày 09/12/2026, người duyệt bắt buộc cho repo riêng không có ở GitHub Free, Pro, Team; protected environment của GitLab là gói Premium và Ultimate. Nhóm có thể trả tiền, để repo công khai trên GitHub, bật Required reviewers VÀ Prevent self-review cho environment production, hoặc thoả thuận người này review, người kia bấm và nói rõ máy không bắt buộc. Jenkins trên laptop vẫn là máy chủ phải có người nuôi; nhóm riêng tư ở GitLab.com Free còn giới hạn năm người."
          },
          {
            "question": "First week, unfamiliar repository. In .buildkite/pipeline.yml the steps are: test; then build (pushes the image); then a block step (waits for a person); then deploy. There is no \"- wait\" line between test and build, and no depends_on. What is the problem?|||Tuần đầu, repo lạ. Trong .buildkite/pipeline.yml các step (bước) lần lượt là: test; rồi build (có đẩy ảnh); rồi một step block (dừng chờ người); rồi deploy. Giữa test và build không có dòng \"- wait\", cũng không có depends_on. Vấn đề là gì?",
            "options": [
              "Nothing, since Buildkite runs steps strictly from top to bottom|||Không sao, vì Buildkite chạy các step đúng từ trên xuống",
              "The file is invalid, so no step will ever be started at all|||Tệp sai cú pháp nên không step nào được khởi động",
              "The block step is ignored, so deploy runs without any person|||Step block bị bỏ qua nên deploy chạy mà không cần người",
              "build can start with test, so an untested image may be pushed|||build chạy cùng lúc test được, nên ảnh chưa test có thể bị đẩy"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "Buildkite steps run in parallel unless wait, block or depends_on separates them. The block step still holds deploy back, so a quick look at the screen seems fine, yet the image can be built and pushed before test has finished. \"Top to bottom\" is the tempting habit from a shell script. An unfamiliar pipeline is read by following dependencies, not line order.|||Các step của Buildkite chạy song song trừ khi có wait, block hoặc depends_on ngăn ra. Step block vẫn giữ deploy lại, nên nhìn lướt tưởng ổn, nhưng ảnh có thể được build và đẩy đi khi test chưa xong. \"Chạy từ trên xuống\" là thói quen từ script shell, rất dễ chọn. Đọc pipeline lạ phải lần theo phụ thuộc, không theo thứ tự dòng."
          }
        ]
      },
    },
  ],
};
