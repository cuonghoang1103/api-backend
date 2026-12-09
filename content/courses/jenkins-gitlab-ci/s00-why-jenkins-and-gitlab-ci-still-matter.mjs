/**
 * jenkins-gitlab-ci — Section 0 — Why Jenkins and GitLab CI still matter / Mục 0 — Vì sao Jenkins và GitLab CI vẫn quan trọng
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-jenkins-gitlab-ci/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-08T07:27. GIỮ slug + title chương (seeder neo bằng chúng).
 */
import { SL } from './_slides.mjs';
export default {
  title: "Section 0 — Why Jenkins and GitLab CI still matter|||Mục 0 — Vì sao Jenkins và GitLab CI vẫn quan trọng",
  description: "Bạn sẽ gặp hai nền này ở dự án thật, dù đã quen GitHub Actions.",
  lessons: [
    {
      title: "Start here (1/2) — Jenkins and GitLab CI: what they are, where they came from, and who still runs them|||Bắt đầu tại đây (1/2) — Jenkins và GitLab CI là gì, ra đời thế nào, và ai vẫn dùng",
      slug: "jgc-0-8-bat-dau-tai-day",
      type: "LESSON",
      isFreePreview: true,
      description: "Jenkins và GitLab CI là gì, mốc lịch sử có nguồn, tự host và SaaS, đối chiếu với GitHub Actions, và câu hỏi phỏng vấn Intern DevOps.",
      // tiêu đề Gemini đề xuất (chưa dùng): Start here (1/2) — Jenkins and GitLab CI: what they are, their history, who runs them|||Bắt đầu tại đây (1/2) — Jenkins và GitLab CI là gì, ra đời thế nào, ai vẫn dùng
      content: `${SL('jgc-00-8')}
<div class="ml-en">
<span class="eyebrow">Section 0 · Start here (1/2) · Jenkins and GitLab CI</span>
<h2>Knowing GitHub Actions is not enough: real projects will hand you Jenkins and GitLab CI</h2>
<p class="lead">This lesson answers what the two platforms are, where they came from, why many companies still keep them, how they differ from GitHub Actions, and what you can do with them as a DevOps intern. You will also run four small programs to see how they think.</p>

<p>Picture your first week of on-the-job training. You join a project for an overseas customer. Your mentor writes: "The build is red, can you take a look?" You open the repository and there is no <code>.github/workflows</code> folder. There is only a file called <code>Jenkinsfile</code>, or one called <code>.gitlab-ci.yml</code>. This course prepares you for exactly that moment.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-0-2-bon-tang">GitHub Actions 0.2 — Workflow, job, step, runner</a> and <a href="/courses/github-actions/learn?lessonSlug=ga-0-3-doc-mot-workflow">0.3 — Reading a real workflow</a>: CI (continuous integration) means every push is built and checked automatically. A pipeline is that chain of automated work. A runner is where the steps actually execute. This course does not teach those ideas again; it goes straight to where Jenkins and GitLab are DIFFERENT.</p></div>

<h3>What Jenkins and GitLab CI are — in everyday pictures</h3>
<p><strong>Jenkins</strong> is an open-source automation server that you install and look after yourself. Think of a <em>taxi dispatch office</em>:</p>
<ul>
<li>The <strong>controller</strong> is the dispatch office. It takes requests, queues them, keeps the records and holds the keys.</li>
<li><strong>Agents</strong> are the drivers. They do the actual trips.</li>
<li><strong>Executors</strong> are how many trips one machine can run at once, like the number of cars a team has.</li>
<li>A <strong>label</strong> is a requirement such as "seven-seater". Only a machine carrying that label may take the job.</li>
<li><strong>Plugins</strong> are aftermarket car parts. They add power, but too many of them break more easily and can be abused.</li>
<li>A <strong>Jenkinsfile</strong> is the itinerary printed on paper, stored in the repository, instead of spoken instructions.</li>
</ul>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Git server</span><span class="lz-v">GitHub, GitLab, Bitbucket… holds the code and the Jenkinsfile, and notifies Jenkins about commits.</span></div>
<div class="lz-layer"><span class="lz-k">Controller</span><span class="lz-v">Web UI, build queue, history, credential store, plugins. Its data lives in the JENKINS_HOME directory.</span></div>
<div class="lz-layer"><span class="lz-k">Agent + executor</span><span class="lz-v">A Linux/Windows/macOS machine or a container that receives work from the controller and runs each step.</span></div>
<div class="lz-layer"><span class="lz-k">Target</span><span class="lz-v">A container registry, a staging server, a production server.</span></div>
</div>
<p><strong>GitLab</strong> is an all-in-one platform around Git: repositories, merge requests (GitLab's pull requests), issues, a container registry… <strong>GitLab CI/CD</strong> is the pipeline part built into it. You write <code>.gitlab-ci.yml</code> at the root of the repository. <strong>GitLab Runner</strong> is the program that runs jobs: like a casual worker walking up to the job board, it <em>takes</em> work itself and reports back when done. The runner is written in Go and shipped as a single binary.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">You push</span><span class="lz-d">GitLab reads .gitlab-ci.yml and creates a pipeline made of jobs.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Runner asks for work</span><span class="lz-d">The runner calls GitLab. GitLab does not need to open a connection into the runner machine.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Run the script</span><span class="lz-d">The executor (shell, docker, kubernetes…) fetches the code and runs the commands.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Report back</span><span class="lz-d">Log, pass/fail status and result files go back to GitLab.</span></div>
</div>
<p>Watch out for one word: a Jenkins <em>executor</em> is a <em>slot</em> on a machine. A GitLab Runner <em>executor</em> is the <em>way</em> a job is run (shell, docker…). Same name, different meaning.</p>

<h3>From Hudson to Jenkins, from GitLab to GitLab CI — sourced milestones</h3>
<table><thead><tr><th>When</th><th>What happened</th><th>Source</th></tr></thead><tbody>
<tr><td>2004–2005</td><td>Kohsuke Kawaguchi starts <strong>Hudson</strong> while working at Sun. Project pages say "2004/2005" or "2005".</td><td>jenkins.io (posts from 2010, 2011, 2022)</td></tr>
<tr><td>Jan 2011</td><td>Oracle (which had bought Sun) holds trademark applications for the name Hudson. The community votes to rename: 214 for, 14 for keeping it. <strong>Jenkins</strong> is born.</td><td>jenkins.io, 11 and 29 Jan 2011</td></tr>
<tr><td>8 Oct 2011</td><td>First commit of <strong>GitLab</strong>: Dmitriy Zaporozhets with Valeriy Sizov.</td><td>GitLab Handbook, history page</td></tr>
<tr><td>Nov 2012</td><td>Dmitriy makes the first version of <strong>GitLab CI</strong>.</td><td>GitLab Handbook</td></tr>
<tr><td>GitLab 8.0 (2015)</td><td>GitLab CI is fully integrated into GitLab. Before that it was a separate application talking to GitLab through webhooks (HTTP calls that announce events).</td><td>GitLab blog, 14 Dec 2015</td></tr>
<tr><td>Apr 2016</td><td><strong>Jenkins 2.0</strong> adds Pipeline: the automation chain described as text, in a domain-specific language built on Groovy (a language running on the Java virtual machine).</td><td>jenkins.io, 26 Apr 2016</td></tr>
<tr><td>Mar 2019</td><td>The Jenkins project joins the Continuous Delivery Foundation (an open-source foundation in the Linux Foundation family).</td><td>jenkins.io, 12 Mar 2019</td></tr>
<tr><td>Aug 2019</td><td>GitHub announces the GitHub Actions CI/CD beta, with general availability planned for 13 November.</td><td>GitHub Blog, 8 Aug 2019</td></tr>
</tbody></table>
<p>Read the table top to bottom and you see why Jenkins is everywhere. It predates GitHub Actions by roughly fourteen years. Many enterprise build systems were set up during that time and still run.</p>
<p>Jenkins ships two release lines: <strong>weekly</strong> (new features arrive quickly) and <strong>LTS</strong> (long-term support, with bug and security backports). Use LTS in production. Version numbers change constantly, so check jenkins.io/download.</p>

<h3>Two ways to write a Jenkins pipeline: declarative and scripted</h3>
<p>You will almost certainly meet this in old code. <strong>Declarative</strong> starts with a <code>pipeline { }</code> block and has a fixed shape: <code>agent</code>, <code>stages</code>, <code>steps</code>, <code>post</code>. <strong>Scripted</strong> usually starts with <code>node { }</code> and is freer Groovy code. This course teaches declarative first because it is easier to read and review; <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-1-cau-truc">lesson 2.1</a> goes line by line.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">pipeline</div><div class="lz-nsub">The outermost shell of a declarative Jenkinsfile.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">agent</div><div class="lz-nsub">Where to run: by label, inside a container…</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">stages → stage → steps</div><div class="lz-nsub">The phases (Test, Build…) and the commands in each.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">post</div><div class="lz-nsub">What to do at the end: on success, on failure, or always.</div></div></div>
</div>

<h3>Quick comparison: three platforms, one task</h3>
<p>Here is the same task, "run the LabFlow tests" (LabFlow, a lab-booking system, is the course project), written for three platforms. The key point: all three only <em>call a script</em> that lives in the repository.</p>
<p><code>.github/workflows/ci.yml</code> — GitHub Actions (the one you know):</p>
<pre><code class="language-yaml">name: ci
on: [push]
jobs:
  test:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: ./ci/test.sh</code></pre>
<p><code>.gitlab-ci.yml</code> — GitLab CI:</p>
<pre><code class="language-yaml">stages: [test]

test:
  stage: test
  image: node:22
  script:
    - ./ci/test.sh</code></pre>
<p><code>Jenkinsfile</code> — declarative Jenkins:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  stages {
    stage('Test') {
      steps {
        sh './ci/test.sh'
      }
    }
  }
  post {
    failure {
      echo 'Test do: xem Console Output'
    }
  }
}</code></pre>
<p>(The Jenkinsfile and <code>.gitlab-ci.yml</code> were not executed in this lesson: the authoring machine has neither Jenkins nor GitLab Runner. The YAML files were parsed with the js-yaml library and the workflow file passed actionlint.) The Jenkins example assumes an agent labelled <code>linux</code> with Node 22 and Git already installed.</p>
<table><thead><tr><th>Concept</th><th>GitHub Actions</th><th>Jenkins</th><th>GitLab CI</th></tr></thead><tbody>
<tr><td>Config file</td><td>.github/workflows/*.yml</td><td>Jenkinsfile (or a job clicked together in the UI)</td><td>.gitlab-ci.yml</td></tr>
<tr><td>Unit of work</td><td>job made of steps</td><td>stage made of steps</td><td>job with a script</td></tr>
<tr><td>Default order</td><td>Jobs run in parallel unless you declare needs</td><td>Stages run in sequence unless you declare parallel</td><td>Stages in sequence; jobs of one stage in parallel</td></tr>
<tr><td>Machine</td><td>runner</td><td>agent</td><td>runner</td></tr>
<tr><td>Choosing it</td><td>runs-on</td><td>agent { label }</td><td>tags</td></tr>
<tr><td>Reuse</td><td>actions, reusable workflows</td><td>shared libraries, plugins</td><td>include, extends, components</td></tr>
<tr><td>Secrets</td><td>secrets</td><td>Credentials</td><td>CI/CD variables</td></tr>
<tr><td>Manual approval</td><td>environment with required reviewers</td><td>input step</td><td>when: manual (non-blocking by default outside rules); protected environments (paid tiers)</td></tr>
<tr><td>Commit id</td><td>GITHUB_SHA</td><td>GIT_COMMIT (set by the Git plugin)</td><td>CI_COMMIT_SHA</td></tr>
</tbody></table>
<p>Two notes so you do not over-promise to a customer. First, according to GitLab's documentation, <em>protected environments</em> and <em>deployment approvals</em> belong to the Premium/Ultimate tiers; <code>when: manual</code> only adds a button, as explained just below. Second, reviewer gates on GitHub environments also depend on your plan and repository type; see <a href="/courses/github-actions/learn?lessonSlug=ga-9-4-moi-truong">GitHub Actions 9.4</a>.</p>
<p><strong>The button does not block the pipeline by itself.</strong> A job with <code>when: manual</code> declared <em>outside</em> <code>rules</code> gets <code>allow_failure: true</code> by default (it is allowed to fail, so the pipeline need not wait for it). Later stages run even though nobody has pressed anything. To make the pipeline stop and wait, in the <strong>blocked</strong> state, add <code>allow_failure: false</code>. When <code>when: manual</code> is <em>inside</em> <code>rules</code>, the default is already <code>false</code>.</p>
<pre><code class="language-yaml">stages: [test, deploy, notify]

test:
  stage: test
  script:
    - ./ci/test.sh

deploy-prod:
  stage: deploy
  script:
    - echo "deploy"
  when: manual
  # Without the next line, stage notify runs at once, without waiting for a click
  allow_failure: false

notify:
  stage: notify
  script:
    - echo "da deploy"</code></pre>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Default</span><span class="lz-t">test → (deploy button) → notify</span><span class="lz-d">notify runs at once and prints "da deploy" (deployed) although nothing was deployed.</span></div>
<div class="lz-step"><span class="lz-k">allow_failure: false</span><span class="lz-t">test → deploy waits</span><span class="lz-d">The pipeline is blocked; notify runs only after deploy has been started and has succeeded.</span></div>
</div>
<p>(This file was parsed again with js-yaml but has not been run on GitLab.) Even when it blocks, the button does <em>not</em> let you choose approvers the way GitHub environment reviewers do: anyone allowed to run the job on that branch (according to GitLab's documentation, permission to merge into the branch) can press it. Restricting who may press needs protected environments, a paid-tier feature.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "copy the workflow over and rename the keys".</strong> GitHub Actions runs jobs in parallel unless you write <code>needs</code>. GitLab CI orders by <code>stages</code> by default. Jenkins runs stages in sequence and usually shares one working directory between stages on the same agent. A mechanical copy can make the pipeline slower, or green only thanks to leftover files from an earlier step. Avoid it: write down the <em>intent</em> (what must wait for what, which files move forward) before writing syntax.</p></div>

<h3>Try it step by step 1: which CI does this repository use?</h3>
<p>The first task on an inherited project is finding where the pipeline lives. Build that small tool yourself. Create a folder <code>jgc-lab</code> containing <code>repo-mau</code> (sample repository) with the three files above, then run <code>npm init -y</code> and <code>npm install js-yaml@4</code> (js-yaml is a YAML parser). File <code>01-nhan-dien.mjs</code>:</p>
<pre><code class="language-javascript">// Which CI does this repo use? Usage: node 01-nhan-dien.mjs &lt;repo-dir&gt;
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const repo = process.argv[2] ?? 'repo-mau';
const doc = (p) =&gt; fs.readFileSync(path.join(repo, p), 'utf8');
const co = (p) =&gt; fs.existsSync(path.join(repo, p));

const wf = '.github/workflows';
if (co(wf)) {
  for (const f of fs.readdirSync(path.join(repo, wf)).filter((x) =&gt; /&#92;.ya?ml$/.test(x))) {
    const y = yaml.load(doc(&#96;&#36;{wf}/&#36;{f}&#96;));
    console.log(&#96;GitHub Actions  &#36;{wf}/&#36;{f}  jobs: &#36;{Object.keys(y.jobs).join(', ')}&#96;);
  }
}
if (co('.gitlab-ci.yml')) {
  const y = yaml.load(doc('.gitlab-ci.yml'));
  // Reserved top-level keys, not jobs
  const khoa = ['stages', 'variables', 'default', 'include', 'workflow', 'image', 'services', 'cache', 'before_script', 'after_script'];
  const jobs = Object.keys(y).filter((k) =&gt; !khoa.includes(k) &amp;&amp; !k.startsWith('.'));
  console.log(&#96;GitLab CI       .gitlab-ci.yml  jobs: &#36;{jobs.join(', ')}&#96;);
}
if (co('Jenkinsfile')) {
  const s = doc('Jenkinsfile');
  const kieu = /^&#92;s*pipeline&#92;s*&#92;{/m.test(s) ? 'declarative' : 'scripted/khác';
  const stages = [...s.matchAll(/stage&#92;(&#92;s*['"]([^'"]+)['"]/g)].map((m) =&gt; m[1]);
  console.log(&#96;Jenkins         Jenkinsfile (&#36;{kieu})  stages: &#36;{stages.join(', ')}&#96;);
}
if (!co(wf) &amp;&amp; !co('.gitlab-ci.yml') &amp;&amp; !co('Jenkinsfile')) {
  console.log('Không thấy tệp CI trong repo — có thể là job freestyle cấu hình trên giao diện Jenkins.');
}</code></pre>
<p>Run <code>node 01-nhan-dien.mjs repo-mau</code>. Real output from the authoring machine (the messages are in Vietnamese, exactly as the program prints them):</p>
<div class="out">GitHub Actions  .github/workflows/ci.yml  jobs: test
GitLab CI       .gitlab-ci.yml  jobs: test
Jenkins         Jenkinsfile (declarative)  stages: Test</div>
<p>Now run it on a folder with no CI file at all (it says: no CI file found, possibly a freestyle job configured in the Jenkins UI):</p>
<div class="out">Không thấy tệp CI trong repo — có thể là job freestyle cấu hình trên giao diện Jenkins.</div>
<p>That second line is a very real situation: a Jenkins <strong>freestyle</strong> job (configured by clicking in the UI) leaves nothing in the repository. The tool only looks for text patterns in a Jenkinsfile; it is <em>not</em> a Groovy parser.</p>

<h3>Try it step by step 2: one script, three platforms</h3>
<p>If every build command sits inside the CI file, switching platforms means rewriting everything. If it sits in a script in the repository, the CI file shrinks to a few lines. This is <code>repo-mau/ci/test.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

# GitHub Actions: GITHUB_SHA | GitLab CI: CI_COMMIT_SHA | Jenkins (git): GIT_COMMIT
sha="&#36;{GITHUB_SHA:-&#36;{CI_COMMIT_SHA:-&#36;{GIT_COMMIT:-local}}}"
echo "== test LabFlow @ &#36;{sha:0:7} =="
node --test --test-reporter=dot test/dat-phong.test.mjs
echo "== xong =="</code></pre>
<p><strong>Do this right after saving the file:</strong> a file you have just created <em>has no execute permission</em> (the right to be "run as a program"). From the <code>jgc-lab</code> directory, grant it:</p>
<pre><code class="language-bash">chmod +x repo-mau/ci/test.sh
ls -l repo-mau/ci/test.sh</code></pre>
<p>You should see an <code>x</code> in the permissions printed by <code>ls -l</code>, for example a line starting with <code>-rwx</code>. Skip this step and <code>./ci/test.sh</code> answers "Permission denied", while program <code>02</code> below stops with <code>EACCES</code> (the "not enough permission" error code).</p>
<p>The small source that goes with it is a function that checks whether two room bookings overlap (<code>src/dat-phong.mjs</code>) and its two tests (<code>test/dat-phong.test.mjs</code>):</p>
<pre><code class="language-javascript">export function trungLich(a, b) {
  return a.phong === b.phong &amp;&amp; a.tu &lt; b.den &amp;&amp; b.tu &lt; a.den;
}</code></pre>
<pre><code class="language-javascript">import { test } from 'node:test';
import assert from 'node:assert/strict';
import { trungLich } from '../src/dat-phong.mjs';

test('hai lịch chồng giờ thì trùng', () =&gt; {
  assert.equal(trungLich({ phong: 'A1', tu: 7, den: 9 }, { phong: 'A1', tu: 8, den: 10 }), true);
});

test('lịch nối đuôi nhau thì không trùng', () =&gt; {
  assert.equal(trungLich({ phong: 'A1', tu: 7, den: 9 }, { phong: 'A1', tu: 9, den: 11 }), false);
});</code></pre>
<p>The program <code>02-chay-ba-nen.mjs</code> checks the script with <strong>shellcheck</strong> (a shell linter), checks the workflow with <strong>actionlint</strong>, then runs the script three times, each time setting one platform's commit variable. Install both tools first (see their official pages). On Windows, run this part inside WSL (Linux running inside Windows), because Node on Windows cannot execute a <code>.sh</code> file directly.</p>
<pre><code class="language-javascript">// One script; three platforms set three different commit variables. Run: node 02-chay-ba-nen.mjs
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const goc = fileURLToPath(new URL('./repo-mau/', import.meta.url));
const chay = (cmd, args, env = {}) =&gt;
  execFileSync(cmd, args, { cwd: goc, encoding: 'utf8', env: { PATH: process.env.PATH, ...env } });

chay('shellcheck', ['ci/test.sh']);
console.log('shellcheck ci/test.sh: không có cảnh báo (mã thoát 0)');
chay('actionlint', ['.github/workflows/ci.yml']);
console.log('actionlint ci.yml: không có lỗi (mã thoát 0)');

const nen = [
  ['GitHub Actions', 'GITHUB_SHA'],
  ['GitLab CI', 'CI_COMMIT_SHA'],
  ['Jenkins', 'GIT_COMMIT'],
];
for (const [ten, bien] of nen) {
  console.log(&#96;&#92;n--- giả lập biến của &#36;{ten}: &#36;{bien} ---&#96;);
  process.stdout.write(chay('./ci/test.sh', [], { [bien]: '4f9c2ab1d0e7' }));
}</code></pre>
<div class="out">shellcheck ci/test.sh: không có cảnh báo (mã thoát 0)
actionlint ci.yml: không có lỗi (mã thoát 0)

--- giả lập biến của GitHub Actions: GITHUB_SHA ---
== test LabFlow @ 4f9c2ab ==
..
== xong ==

--- giả lập biến của GitLab CI: CI_COMMIT_SHA ---
== test LabFlow @ 4f9c2ab ==
..
== xong ==

--- giả lập biến của Jenkins: GIT_COMMIT ---
== test LabFlow @ 4f9c2ab ==
..
== xong ==</div>
<p>The two dots are two passing tests. These are <em>not</em> three real platforms: the authoring machine only set environment variables with the names each platform uses. What it proves is that the script does not depend on any one platform.</p>
<p>Now put the repository on real GitLab. Create an empty project on GitLab.com, then type (replace <code>TEN_CUA_BAN</code> with your username):</p>
<pre><code class="language-bash">cd repo-mau
git init -b main
git add .
git update-index --chmod=+x ci/test.sh
git commit -m "ci: test LabFlow"
git remote add origin https://gitlab.com/TEN_CUA_BAN/labflow-mau.git
git push -u origin main</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no GitLab Runner and pushes to no outside service) — on your machine you should see:</strong> in the GitLab.com project, under Build → Pipelines, one pipeline for the commit you pushed, containing a job <code>test</code>. Open the job: the log should have a line starting "== test LabFlow @" and end with "== xong ==". If GitLab asks you to verify your account before letting you use its runners, follow the on-screen instructions or wait for the lesson where you set up your own runner (0.1). <strong>Done when:</strong> the job is green and the commit id in the log matches the first 7 characters of the commit you pushed.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "Permission denied" although it works on your machine.</strong> Git stores a file's executable bit. There are two different places. <code>chmod +x</code> changes the file <em>on your disk</em>, so you can run it now. <code>git update-index --chmod=+x</code> only changes the mode recorded in Git's <em>index</em> (the staging area), which is what Linux CI receives; it does not grant anything to the file on disk. The second command is needed when Git cannot pick up the permission from disk, for example when committing from Windows. Do both, as this lesson does, and both your machine and CI can run the script.</p></div>

<h3>Try it step by step 3: why a build sits in the queue forever</h3>
<p>The controller <em>should not</em> build by itself. But that is something you configure, not the default. The <strong>built-in node</strong> is the controller machine itself, acting as a place that runs builds. A freshly installed Jenkins still runs builds right there (it usually has 2 executors). Set its executor count to 0 once you have agents to take the work; with no agent at all, builds cannot start.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Fresh install</span><span class="lz-t">Built-in node has executors</span><span class="lz-d">Builds run on the controller machine, next to its configuration files and secrets.</span></div>
<div class="lz-step"><span class="lz-k">What to do</span><span class="lz-t">Add an agent, set executors to 0</span><span class="lz-d">Done in Jenkins' node management.</span></div>
<div class="lz-step"><span class="lz-k">Afterwards</span><span class="lz-t">The controller only coordinates</span><span class="lz-d">Jobs enter the queue and run on agents.</span></div>
</div>
<p>Configured that way, the controller queues the job and waits for a machine with a matching label and a free executor. The simulation <code>03-hang-doi.mjs</code> applies that rule to five jobs. Its <code>built-in</code> line has <code>executor: 0</code> because it follows the recommendation above; it is not Jenkins' default:</p>
<pre><code class="language-javascript">// SIMULATED Jenkins queue: a job waits until a node with a MATCHING LABEL has a free executor.
console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/syntax (agent label)');

const nodes = [
  { ten: 'built-in', labels: [], executor: 0 },
  { ten: 'agent-linux', labels: ['linux', 'docker'], executor: 2 },
  { ten: 'agent-win', labels: ['windows'], executor: 1 },
];
// "phut" (minutes) is an ASSUMPTION for illustration, not a measurement
let hangDoi = [
  { ten: 'labflow-api', label: 'linux', phut: 4 },
  { ten: 'labflow-web', label: 'linux', phut: 3 },
  { ten: 'labflow-image', label: 'docker', phut: 2 },
  { ten: 'bao-cao-dotnet', label: 'windows', phut: 5 },
  { ten: 'app-ios', label: 'macos', phut: 6 },
];
let dangChay = [];

for (let t = 0; t &lt;= 10; t++) {
  for (const b of dangChay.filter((x) =&gt; x.xongLuc === t)) console.log(&#96;phút &#36;{t}: xong  &#36;{b.ten}&#96;);
  dangChay = dangChay.filter((x) =&gt; x.xongLuc &gt; t);
  hangDoi = hangDoi.filter((job) =&gt; {
    const node = nodes.find((n) =&gt;
      n.labels.includes(job.label) &amp;&amp; dangChay.filter((x) =&gt; x.node === n.ten).length &lt; n.executor);
    if (!node) return true;
    dangChay.push({ ten: job.ten, node: node.ten, xongLuc: t + job.phut });
    console.log(&#96;phút &#36;{t}: chạy  &#36;{job.ten} trên &#36;{node.ten}&#96;);
    return false;
  });
  if (t === 0) console.log(&#96;phút 0: còn chờ: &#36;{hangDoi.map((j) =&gt; &#96;&#36;{j.ten} (label &#36;{j.label})&#96;).join(', ')}&#96;);
}
console.log(&#96;sau 10 phút vẫn chờ: &#36;{hangDoi.map((j) =&gt; j.ten).join(', ')}&#96;);</code></pre>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/syntax (agent label)
phút 0: chạy  labflow-api trên agent-linux
phút 0: chạy  labflow-web trên agent-linux
phút 0: chạy  bao-cao-dotnet trên agent-win
phút 0: còn chờ: labflow-image (label docker), app-ios (label macos)
phút 3: xong  labflow-web
phút 3: chạy  labflow-image trên agent-linux
phút 4: xong  labflow-api
phút 5: xong  bao-cao-dotnet
phút 5: xong  labflow-image
sau 10 phút vẫn chờ: app-ios</div>
<p>Read the result ("chạy" means running, "xong" means finished, "còn chờ" means still waiting). <code>agent-linux</code> has two executors so it takes two jobs; <code>labflow-image</code> has to wait. <code>app-ios</code> asks for the label <code>macos</code>, which no machine has, so it waits forever. On real Jenkins, when a build is stuck, first read the waiting reason shown in the queue, then check the label and whether the agent is online.</p>
<p>The simulation ignores a lot: priorities, on-demand agents, scheduling plugins. Durations are assumed numbers. Chapter 1 covers this in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-2-controller-agent">lesson 1.2</a>.</p>

<h3>Try it step by step 4: GitLab stages and needs</h3>
<p><code>stages</code> are like shifts in a working day: the next shift starts only when the whole previous one has finished. <code>needs</code> means "as soon as dish A is done, start dish B, do not wait for the shift to end". Such a dependency graph is called a <strong>DAG</strong> (directed acyclic graph — arrows with no loops). File <code>dag.gitlab-ci.yml</code>:</p>
<pre><code class="language-yaml">stages: [lint, test, build]

lint-api:  { stage: lint, script: [npm run lint:api] }
lint-web:  { stage: lint, script: [npm run lint:web] }
test-api:  { stage: test, script: [npm run test:api], needs: [lint-api] }
test-web:  { stage: test, script: [npm run test:web], needs: [lint-web] }
build-api: { stage: build, script: [npm run build:api], needs: [test-api] }
build-web: { stage: build, script: [npm run build:web], needs: [test-web] }</code></pre>
<p>The program <code>04-stages-needs.mjs</code> reads that very file:</p>
<pre><code class="language-javascript">// SIMULATED job order: stages only vs with needs. Run: node 04-stages-needs.mjs
import fs from 'node:fs';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml (stages, needs)');
const { stages, ...jobs } = yaml.load(fs.readFileSync(new URL('./dag.gitlab-ci.yml', import.meta.url), 'utf8'));
// ASSUMED durations (minutes) and always enough free runners
const phut = { 'lint-api': 1, 'lint-web': 4, 'test-api': 6, 'test-web': 2, 'build-api': 3, 'build-web': 5 };

function lich(dungNeeds) {
  const xong = {};
  for (const s of stages) {
    for (const [ten, job] of Object.entries(jobs).filter(([, j]) =&gt; j.stage === s)) {
      const phaiCho = dungNeeds &amp;&amp; job.needs
        ? job.needs
        : Object.keys(jobs).filter((k) =&gt; stages.indexOf(jobs[k].stage) &lt; stages.indexOf(s));
      const batDau = Math.max(0, ...phaiCho.map((k) =&gt; xong[k]));
      xong[ten] = batDau + phut[ten];
      console.log(&#96;  &#36;{ten.padEnd(10)} từ phút &#36;{String(batDau).padStart(2)} tới phút &#36;{String(xong[ten]).padStart(2)}&#96;);
    }
  }
  console.log(&#96;  =&gt; pipeline xong ở phút &#36;{Math.max(...Object.values(xong))}&#96;);
}
console.log('Chỉ theo stages (bỏ qua needs):');
lich(false);
console.log('Có needs (DAG):');
lich(true);</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml (stages, needs)
Chỉ theo stages (bỏ qua needs):
  lint-api   từ phút  0 tới phút  1
  lint-web   từ phút  0 tới phút  4
  test-api   từ phút  4 tới phút 10
  test-web   từ phút  4 tới phút  6
  build-api  từ phút 10 tới phút 13
  build-web  từ phút 10 tới phút 15
  =&gt; pipeline xong ở phút 15
Có needs (DAG):
  lint-api   từ phút  0 tới phút  1
  lint-web   từ phút  0 tới phút  4
  test-api   từ phút  1 tới phút  7
  test-web   từ phút  4 tới phút  6
  build-api  từ phút  7 tới phút 10
  build-web  từ phút  6 tới phút 11
  =&gt; pipeline xong ở phút 11</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">By stages</span><span class="lz-t">test-api waits for lint-web</span><span class="lz-d">lint-api finishes at minute 1, yet test-api starts at minute 4, although it has nothing to do with the web.</span></div>
<div class="lz-step"><span class="lz-k">With needs</span><span class="lz-t">Two lanes move separately</span><span class="lz-d">API: lint → test → build. Web: lint → test → build. Neither lane waits for the other.</span></div>
<div class="lz-step"><span class="lz-k">Result</span><span class="lz-t">Minute 15 becomes minute 11</span><span class="lz-d">Only true for the assumed durations above and with enough free runners.</span></div>
</div>
<p>Two words that travel with multi-job pipelines: a <strong>cache</strong> is like a locker shared between shifts, and if it is emptied you can buy the things again; <strong>artifacts</strong> are like the crate handed to the next shift, without which that shift cannot work. Details in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-2-cache-artifacts">lesson 7.2</a>.</p>
<p>"What if there is only one runner that can run one job at a time?" Then the jobs still queue, and <code>needs</code> cannot rescue the total time. A DAG helps when you have machines to run things in parallel. Details in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-1-needs-dag">lesson 7.1</a>.</p>

<h3>Self-hosted vs SaaS: why banks and outsourcing customers keep Jenkins</h3>
<p><strong>Self-hosted</strong> means the company installs the CI platform on its own machines. <strong>SaaS</strong> (software as a service) means a vendor runs it and you just sign in. GitHub.com and GitLab.com are SaaS. Jenkins is usually self-hosted. GitLab offers both: GitLab.com and GitLab Self-Managed.</p>
<p>Why would a bank or an enterprise customer choose self-hosting? These are qualitative reasons; their weight differs per project:</p>
<ul>
<li><strong>Code and secrets stay inside the internal network.</strong> A contract or regulation may require it. Build machines may have no Internet at all.</li>
<li><strong>Deployment targets are in a private network.</strong> A build machine next to them means no door opened for outside services.</li>
<li><strong>Years of investment.</strong> Many jobs, scripts, plugins and people who know how to run them. Moving platforms is a project of its own, with cost and risk.</li>
<li><strong>Deep customisation</strong>: old build tools, special hardware, in-house approval processes.</li>
</ul>
<table><thead><tr><th>Question</th><th>Self-hosted</th><th>SaaS</th></tr></thead><tbody>
<tr><td>Who patches the CI platform?</td><td>Your team</td><td>The vendor</td></tr>
<tr><td>Who handles full disks and backups?</td><td>Your team</td><td>Mostly the vendor; your own runners are still yours</td></tr>
<tr><td>Where is the data?</td><td>On machines you choose</td><td>On the vendor's infrastructure</td></tr>
<tr><td>Quick to start?</td><td>Needs installing and configuring</td><td>Almost immediately</td></tr>
</tbody></table>
<p>There is also a hybrid: GitHub Actions and GitLab.com let you attach a <em>self-hosted runner</em>, so machines run inside your network while coordination stays with the service.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "self-hosted is safer".</strong> Self-hosting only changes <em>who is responsible</em>. An unpatched Jenkins is more dangerous than a service patched every day. In an interview say: "self-hosting gives control, together with the duty to patch, back up and manage permissions".</p></div>

<h3>The attacker's angle: two real lessons</h3>
<p><strong>Jenkins, CVE-2024-23897</strong> (a CVE is the public identifier of a vulnerability). The security advisory of 24 January 2024 rated it Critical. Jenkins has a built-in CLI (command-line interface); its argument parser, the args4j library, let an attacker <strong>read arbitrary files on the controller</strong>, which could lead to remote code execution. Affected: weekly 2.441 and earlier, LTS 2.426.2 and earlier. Fixed: 2.442, LTS 2.426.3 and 2.440.1. Why it matters: the controller holds the credentials of every project.</p>
<p>Defence: watch jenkins.io/security/advisories, upgrade when advised, disable or restrict the CLI, and do not expose the controller to the Internet without need.</p>
<p><strong>GitLab.com, 31 January 2017.</strong> While dealing with a database replication problem, data on the primary server was removed by mistake. GitLab.com was down for many hours and permanently lost data changes (projects, comments, issues, accounts, snippets) made roughly between 17:20 and 00:00 UTC. Several backup mechanisms did not work as people believed; the usable copy was a snapshot an engineer had taken by hand about 6 hours earlier. The lesson for anyone running CI: a backup is only worth something once you have rehearsed the restore. The course returns to it in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-4-bao-mat-gitlab">lesson 8.4</a>.</p>

<h3>Who really uses them (with sources)</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Eclipse Foundation → Jenkins</span><span class="v">Their Jiro repository describes cluster-based Jenkins infrastructure for Eclipse projects, built to administer hundreds of Jenkins instances with automation and configuration-as-code.</span></div>
<div class="kv"><span class="k">KDE → GitLab CI/CD</span><span class="v">The KDE wiki states they ensure code quality with GitLab CI/CD, using shared templates through include.</span></div>
<div class="kv"><span class="k">GNOME → GitLab</span><span class="v">GitLab blog, 31 May 2018: GNOME moved the management of more than 400 projects to GitLab (the post is about the platform, not CI specifically).</span></div>
<div class="kv"><span class="k">Jenkins' scale</span><span class="v">A jenkins.io post of June 2022 states an installed base of over 300,000 controllers (a figure of that time).</span></div>
</div>
<p>For banks and the customers of outsourcing companies, I have no public source solid enough to name organisations. Take it qualitatively: enterprise environments with data constraints often keep Jenkins or self-managed GitLab, and you should ask what your own project uses.</p>

<h3>How it differs from and relates to neighbouring technologies</h3>
<table><thead><tr><th>Technology / course</th><th>Relation to this course</th></tr></thead><tbody>
<tr><td><a href="/courses/github-actions">GitHub Actions</a></td><td>Required base: CI/CD concepts were learned there. Here we only study the differences.</td></tr>
<tr><td><a href="/courses/docker">Docker</a></td><td>Agents and runners often run jobs in containers.</td></tr>
<tr><td><a href="/courses/git">Git &amp; GitHub</a></td><td>Pipelines react to branches, tags and pull/merge requests.</td></tr>
<tr><td><a href="/courses/deploy-vps">Deploying to a VPS</a></td><td>Deployment over SSH; Chapter 8 redoes it with GitLab CI.</td></tr>
<tr><td><a href="/courses/devsecops">DevSecOps</a> (being written)</td><td>Scanners will be studied there; this course only plugs them into pipelines.</td></tr>
<tr><td><a href="/courses/infrastructure-as-code">Infrastructure as Code</a> (being written)</td><td>Terraform/Ansible will be studied there; here we only run them inside pipelines.</td></tr>
<tr><td><a href="/courses/kubernetes">Kubernetes</a> (being written)</td><td>Clusters that run containers; here we only place agents/runners on them.</td></tr>
<tr><td><a href="/courses/azure-devops">Azure DevOps</a> (being written)</td><td>A fourth platform you may meet (Azure Pipelines), taught separately.</td></tr>
</tbody></table>

<h3>What to know first</h3>
<ul>
<li><a href="/courses/github-actions">GitHub Actions</a>: jobs, runners, secrets, approved deployment. This is the most important prerequisite.</li>
<li><a href="/courses/git">Git</a>: branches, tags, pull requests.</li>
<li><a href="/courses/docker">Docker</a>: images, containers, volumes (data storage that survives removing a container). Jenkins runs in Docker in the lab.</li>
<li><a href="/courses/linux-bash">Linux &amp; Bash</a>: paths, file permissions, environment variables, exit codes.</li>
<li>No Java or Groovy needed in advance. Where Groovy is required, the course explains it on the spot.</li>
</ul>
<p>Your machine needs Docker Desktop (or Docker Engine on Linux), Node 22 and a free GitLab.com account.</p>

<h3>What you will be able to do — and the jobs</h3>
<ul>
<li>Read and fix an existing project's Jenkinsfile and <code>.gitlab-ci.yml</code> in your first week.</li>
<li>Set up a Jenkins controller + agent with Docker and register a GitLab Runner.</li>
<li>Keep secrets out of logs and move shared logic into libraries/templates.</li>
<li>Port a GitHub Actions pipeline to both platforms and explain the differences.</li>
</ul>
<p>Related roles: <strong>Intern/Junior DevOps</strong>, <strong>Build &amp; Release Engineer</strong>, <strong>Platform Engineer</strong> (builds the internal platform for development teams). In outsourcing companies such as FPT Software the CI tool is usually decided by the customer and the project, so being able to read several platforms is an advantage. Do not trust claims like "every project uses X".</p>
<p>Interviews tend to circle around: declarative vs scripted, controller vs agent, stages vs needs, cache vs artifacts, hiding secrets in Jenkins, and "which CI tool would you choose, and why".</p>

<h3>How it is done at work</h3>
<ul>
<li><code>Jenkinsfile</code> and <code>.gitlab-ci.yml</code> live in the repository and are reviewed like any code.</li>
<li>Repeated logic goes into a <strong>versioned</strong> shared library or template, so one change does not break every project at once. A shared library is like the procedure handbook of the whole taxi company.</li>
<li>Jenkins is built with <strong>JCasC</strong> (Jenkins Configuration as Code — the whole Jenkins configured by YAML, like a drawing that lets you rebuild the entire dispatch office), with few plugins, updated according to security advisories.</li>
<li>No builds on the controller: the Jenkins documentation advises setting the executor count of the built-in node (the controller machine itself) to 0. By default it does accept builds.</li>
<li>Credentials are split by folder/team; production has its own runner or agent; production deployment has an approver. In GitLab a <em>protected</em> variable only exists in pipelines on protected branches or tags, like a key handed only to the production shift.</li>
<li>Interns are often asked to fix a red pipeline, add a scanning stage, or convert a freestyle job into a Jenkinsfile.</li>
</ul>
<div class="note-ct"><p><strong>Ask four questions in your first week:</strong> (1) which file or which screen holds the pipeline; (2) who may deploy to production; (3) where secrets are stored and who can change them; (4) whom to tell when the CI platform is down.</p></div>

<h3>What about cuongthai.com — and when you do NOT need this</h3>
<p>cuongthai.com runs on one VPS with Docker Compose. Images are built on a home machine and pushed to a registry; the VPS only pulls them and swaps containers. GitHub Actions does the checking; deployment is a script run by hand. Earlier, on 3 July 2026, two deploy-on-push workflows raced and the feed returned 500 errors, and on 6 July 2026 they raced again and the backend container died. So the project dropped deploy-on-push.</p>
<table><thead><tr><th>Done by hand / by script today</th><th>Mechanism this course teaches</th></tr></thead><tbody>
<tr><td>Run the deploy script and remember not to overlap runs</td><td>Allow one deploy at a time (GitLab resource_group; on Jenkins, lock from the Lockable Resources plugin)</td></tr>
<tr><td>Smoke test (calling a few routes after deploying)</td><td>A stage/job after deploy that turns the pipeline red on failure</td></tr>
<tr><td>Secrets in a .env file on the VPS</td><td>Credentials / CI/CD variables for secrets the <em>pipeline</em> needs</td></tr>
</tbody></table>
<p><strong>The lock must be wide enough.</strong> The incident above was <em>two different processes</em> deploying to the same place. Each tool locks a different scope:</p>
<table><thead><tr><th>Mechanism</th><th>Stops</th><th>Does not stop</th></tr></thead><tbody>
<tr><td><code>disableConcurrentBuilds()</code> (Jenkins)</td><td>Two overlapping builds of <em>the same job</em> (multibranch: the same branch)</td><td>Two different jobs or pipelines, two different branches</td></tr>
<tr><td><code>lock('deploy-prod')</code> (Lockable Resources plugin)</td><td>Jobs on the same Jenkins that all ask for the lock of that name</td><td>A job that does not declare the lock; a script run by hand; another CI platform</td></tr>
<tr><td><code>resource_group</code> (GitLab)</td><td>Jobs with the same group name within <em>one project</em>, even from different pipelines</td><td>Jobs in another project; a script run by hand</td></tr>
</tbody></table>
<p>So on Jenkins, do not rely on <code>disableConcurrentBuilds</code> when several jobs deploy. Wrap the deploy step of <em>every</em> such job in the same lock (the Lockable Resources plugin must be installed):</p>
<pre><code class="language-text">stage('Deploy production') {
  steps {
    lock('deploy-prod') {
      sh './ci/deploy.sh'
    }
  }
}</code></pre>
<p>A second job reaching <code>lock</code> waits until the first one leaves the block. On GitLab, declare it in the deploy job:</p>
<pre><code class="language-yaml">deploy-prod:
  stage: deploy
  resource_group: production
  script:
    - ./ci/deploy.sh</code></pre>
<p>(Neither snippet was run in this lesson: the authoring machine has no Jenkins or GitLab Runner; <code>./ci/deploy.sh</code> is an assumed script name that is not in the sample repo.)</p>
<p>One person, one VPS, a few deployments a week: a script plus GitHub Actions is enough. Adding Jenkins only adds a machine to patch and back up, and on a small VPS it competes with the application for memory. A dedicated CI platform is worth considering when many teams and repositories need a common process, a customer requires it, code may not leave the network, or you need clear permissions and approval records. Note that the tool does <em>not</em> prevent racing deployments by itself; you must declare that lock.</p>

<h3>What interviewers will ask</h3>
<p><strong>1 (intern/fresher). "How do the controller and an agent differ?"</strong></p>
<ul>
<li><em>Sample answer:</em> The controller coordinates: UI, queue, configuration, credentials. Agents are where build steps should run (by default the built-in node can still run builds, so set its executors to 0). Executors are how many things a machine runs at once.</li>
<li><em>Follow-up: "why not build on the controller?"</em> A build on the built-in node can reach the controller's files, including secrets; heavy builds also slow down the whole system.</li>
<li><em>Common mistake:</em> calling an agent "a second Jenkins".</li>
</ul>
<p><strong>2 (intern/fresher). "stages vs needs? cache vs artifacts?"</strong></p>
<ul>
<li><em>Sample answer:</em> stages order groups of jobs one after another; needs lets a job start as soon as the jobs it depends on finish. A cache reuses downloaded things (dependencies) to make the next run faster; artifacts are results a job produces, passed to later jobs or downloaded.</li>
<li><em>Follow-up: "what if the cache is lost?"</em> A correct pipeline only gets slower. If losing the cache breaks it, you were using the cache as artifacts.</li>
<li><em>Common mistake:</em> "they are the same, both store files".</li>
</ul>
<p><strong>3 (1–2 years). "How do you hide secrets in Jenkins?"</strong></p>
<ul>
<li><em>Sample answer:</em> Store them in Credentials, fetch them with <code>withCredentials</code>, scope them by folder, and in <code>sh</code> steps use single-quoted strings so the shell reads the environment variable instead of Groovy pasting the value into the command.</li>
<li><em>Follow-up: "the log shows ****, so what is left to worry about?"</em> Masking only matches strings; a transformed value (encoded, split) or one written to a file still leaks. Anyone who can edit the pipeline can take the secrets the pipeline may use.</li>
<li><em>Common mistake:</em> "put it in an environment variable in the Jenkinsfile". That file is in Git.</li>
</ul>
<p>This fragment illustrates question 3; details in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-3-ro-ri">lesson 4.3</a> (not run in this lesson — the authoring machine has no Jenkins; <code>deploy-token</code> is a made-up credential id and <code>example.com</code> a sample address):</p>
<pre><code class="language-text">withCredentials([string(credentialsId: 'deploy-token', variable: 'TOKEN')]) {
  sh 'curl -H "Authorization: Bearer $TOKEN" https://example.com/deploy'
}</code></pre>
<p><strong>4 (3+ years). "Which CI tool would you choose, and why?"</strong></p>
<ul>
<li><em>Sample answer:</em> Ask about constraints first: where the code is, whether it may leave the network, who operates the platform, what exists already, what approvals are needed, cost. Code on GitHub with no special constraints: Actions; an organisation already on GitLab: GitLab CI; heavy existing investment and deep customisation: keep Jenkins.</li>
<li><em>Follow-up: "when would you propose moving off Jenkins?"</em> When patching and plugin maintenance cost more than the benefit, with a step-by-step, measurable migration plan.</li>
<li><em>Common mistake:</em> "tool A is the best" without asking anything about the project.</li>
</ul>

<h3>Study before, alongside and after</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Before: Linux, Git, Docker, GitHub Actions</div><div class="lz-nsub">The base for understanding pipelines and running labs.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Now: Jenkins &amp; GitLab CI</div><div class="lz-nsub">Chapters 1–5 Jenkins, 6–8 GitLab, 9 porting, 10 operations, 11 interviews, 12 capstone.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Alongside: Deploy to VPS, Web Security, Testing</div><div class="lz-nsub">A pipeline is only good with safe deployment and trustworthy tests.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">After: DevSecOps, IaC, Kubernetes, Azure DevOps</div><div class="lz-nsub">These courses are being written.</div></div></div>
</div>
<p>Links: <a href="/courses/web-security">Web Security</a>, <a href="/courses/testing">Testing</a>, <a href="/courses/interview-prep">IT Interview Prep</a>, and the overall <a href="/roadmap/devops">DevOps Roadmap</a>. The next lesson, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-9-bat-dau-khi-khong-co">0.9</a>, is about inheriting a pipeline you did not write and how to study this course.</p>

<h3>The course project: the LabFlow pipeline on three platforms</h3>
<p>One application, one standard (test → build image → scan → approved deployment), running on GitHub Actions, Jenkins and GitLab CI. Each chapter has a <strong>milestone</strong>:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Milestones 0–1</span><span class="lz-t">Set up and survey</span><span class="lz-d">Set up Jenkins and a runner; map the existing jobs.</span></div>
<div class="lz-step"><span class="lz-k">Milestones 2–5</span><span class="lz-t">Jenkins</span><span class="lz-d">Test/build Jenkinsfile, Docker agents, credentials that never reach the log, shared library and JCasC.</span></div>
<div class="lz-step"><span class="lz-k">Milestones 6–8</span><span class="lz-t">GitLab CI</span><span class="lz-d">.gitlab-ci.yml with DAG, cache, templates; registry, environments, VPS deployment.</span></div>
<div class="lz-step"><span class="lz-k">Milestones 9–10</span><span class="lz-t">Port and operate</span><span class="lz-d">Move the whole pipeline to both platforms; write a runbook (incident handbook).</span></div>
<div class="lz-step"><span class="lz-k">Milestone 11</span><span class="lz-t">Portfolio and walkthrough</span><span class="lz-d">A public repo with all three pipelines, a one-page diagram, measured build times before/after, and a two-minute walkthrough.</span></div>
<div class="lz-step"><span class="lz-k">Chapter 12</span><span class="lz-t">Capstone</span><span class="lz-d">Release LabFlow on Jenkins and GitLab CI to the same standard.</span></div>
</div>
<p>At the end of the course you must <strong>defend your project</strong>: an AI plays the examination panel, asks about your own pipeline and grades it against a <strong>rubric</strong> (a table of marking criteria). Practise answering from the start: why this design, how a failure is detected and rolled back, where the secrets live. These are practice questions, not the official paper or rubric.</p>
<p>Choose a topic:</p>
<ol>
<li>LabFlow API (Express + TypeScript + Prisma + PostgreSQL).</li>
<li>Your SDN302 project API.</li>
<li>A Spring Boot service built with Maven or Gradle.</li>
<li>A Next.js web app with tests and a Docker image.</li>
<li>Your MMA301 React Native app: lint, typecheck, test (building an installable package is optional).</li>
<li>Free choice: your own topic, provided it has tests, builds, and has somewhere to deploy for practice.</li>
</ol>
<div class="callout ok"><p><strong>Register your capstone topic</strong> today: write down the topic name, the repository and the current test command.</p></div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Create <code>jgc-lab/repo-mau</code> with the files in this lesson, remember <code>chmod +x repo-mau/ci/test.sh</code>, run <code>node 01-nhan-dien.mjs repo-mau</code>, then run it on a real repository of yours.</li>
<li>In <code>jgc-lab</code>, run <code>chmod +x repo-mau/ci/test.sh</code>, then go into <code>repo-mau</code> and run <code>./ci/test.sh</code>. In <code>trungLich</code>, change <code>b.tu &lt; a.den</code> to <code>b.tu &lt;= a.den</code>, run again and read which test turns red. Undo.</li>
<li>In <code>03-hang-doi.mjs</code>, add a new node with the label <code>macos</code> and <code>executor: 1</code>. Predict the result, then run.</li>
<li>In <code>04-stages-needs.mjs</code>, change <code>'lint-web'</code> in <code>phut</code> to 1. Work out both totals yourself before running.</li>
<li>Write three lines: project topic, repository, test command.</li>
</ol><p><strong>Done when:</strong> step 1 prints all three platforms for <code>repo-mau</code>; in step 2 the test about back-to-back bookings turns red and then green again; in step 3 <code>app-ios</code> starts at minute 0; in step 4 your numbers match the printed ones.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Controller</span><span class="v">The centre of Jenkins: coordinates, stores configuration and credentials.</span></div>
<div class="kv"><span class="k">Agent / Runner</span><span class="v">Where the steps actually run, in Jenkins / GitLab.</span></div>
<div class="kv"><span class="k">Executor</span><span class="v">Jenkins: a concurrent slot; GitLab Runner: the way a job is run.</span></div>
<div class="kv"><span class="k">Declarative / Scripted</span><span class="v">The two Jenkins Pipeline syntaxes.</span></div>
<div class="kv"><span class="k">DAG</span><span class="v">Jobs run following needs relations rather than stages only.</span></div>
<div class="kv"><span class="k">Cache / Artifacts</span><span class="v">A cache makes runs faster; artifacts are files a job produces.</span></div>
<div class="kv"><span class="k">Self-hosted / SaaS</span><span class="v">Who installs, patches and backs up the CI platform.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Jenkins began as Hudson (2004–2005) and was renamed in early 2011; GitLab CI dates from late 2012 and joined GitLab in version 8.0.</li>
<li>Jenkins: the controller coordinates and agents work (remember to set the built-in node's executors to 0); GitLab: runners come and take jobs.</li>
<li>Self-hosting gives control, with the duty to patch, back up and manage permissions.</li>
<li>Keeping build commands in a repository script makes changing platforms much lighter.</li>
<li>needs shortens a pipeline when enough machines can run in parallel.</li>
<li>For one person and one VPS a script may still be enough; do not add a CI platform just because it is famous.</li>
</ul>

<h3>📚 Full reference list</h3>
<p>Read them in order as you need them, not all today. Further reading: the book <em>Continuous Delivery</em> by Jez Humble and David Farley.</p>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline</span><span class="lc-sub">What a Pipeline is and how to start.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/syntax/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline Syntax</span><span class="lc-sub">Every declarative section and directive; the scripted syntax.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/jenkinsfile/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Using a Jenkinsfile</span><span class="lc-sub">Jenkinsfile in the repository and safe string interpolation.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/shared-libraries/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Shared Libraries</span><span class="lc-sub">Sharing pipeline code between projects.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/using/using-credentials/" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Using credentials</span><span class="lc-sub">Credential types, scopes and storage.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/security/controller-isolation/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Controller Isolation</span><span class="lc-sub">Why builds should not run on the controller.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/lockable-resources/" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">Lockable Resources plugin</span><span class="lc-sub">The lock step shared between jobs.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/resource_groups/" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">GitLab — Resource groups</span><span class="lc-sub">Running one deployment at a time.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/jobs/job_control/" target="_blank" rel="noopener">
  <span class="lc-ico">👆</span>
  <span class="lc-body"><span class="lc-title">GitLab — Control how jobs run</span><span class="lc-sub">Manual jobs, allow_failure and blocked pipelines.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/managing/plugins/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Managing plugins</span><span class="lc-sub">Installing and updating plugins.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/installing/docker/" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Installing with Docker</span><span class="lc-sub">Used in lab 0.1.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/configuration-as-code/" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">Configuration as Code plugin (JCasC)</span><span class="lc-sub">Configure Jenkins from YAML.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/security/advisories/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Jenkins security advisories</span><span class="lc-sub">The list to follow before every upgrade.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/security/advisory/2024-01-24/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Advisory 2024-01-24 (CVE-2024-23897)</span><span class="lc-sub">The arbitrary file read through the CLI.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/" target="_blank" rel="noopener">
  <span class="lc-ico">🦊</span>
  <span class="lc-body"><span class="lc-title">GitLab CI/CD documentation</span><span class="lc-sub">Entry point and quick start.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/yaml/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD YAML syntax</span><span class="lc-sub">stages, needs, rules, cache, artifacts.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/runner/" target="_blank" rel="noopener">
  <span class="lc-ico">🏃</span>
  <span class="lc-body"><span class="lc-title">GitLab Runner</span><span class="lc-sub">Runner and executors.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/environments/" target="_blank" rel="noopener">
  <span class="lc-ico">🌍</span>
  <span class="lc-body"><span class="lc-title">GitLab — Environments</span><span class="lc-sub">Deployment records and environments.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/variables/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD variables</span><span class="lc-sub">Masked and protected variables and their limits.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/pipelines/merge_request_pipelines/" target="_blank" rel="noopener">
  <span class="lc-ico">🔀</span>
  <span class="lc-body"><span class="lc-title">GitLab — Merge request pipelines</span><span class="lc-sub">Pipelines for merge requests.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/user/packages/container_registry/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">GitLab — Container registry</span><span class="lc-sub">Storing Docker images.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/migration/github_actions/" target="_blank" rel="noopener">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Migrate from GitHub Actions</span><span class="lc-sub">Official concept mapping.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/migration/jenkins/" target="_blank" rel="noopener">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Migrate from Jenkins</span><span class="lc-sub">Official mapping from Jenkinsfile to .gitlab-ci.yml.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions" target="_blank" rel="noopener">
  <span class="lc-ico">🐙</span>
  <span class="lc-body"><span class="lc-title">GitHub Actions documentation</span><span class="lc-sub">For comparing back.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/blog/2011/01/11/hudsons-future/" target="_blank" rel="noopener">
  <span class="lc-ico">🕰️</span>
  <span class="lc-body"><span class="lc-title">Jenkins blog — Hudson's future (2011)</span><span class="lc-sub">Why the project had to rename.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/blog/2011/01/29/jenkins/" target="_blank" rel="noopener">
  <span class="lc-ico">🗳️</span>
  <span class="lc-body"><span class="lc-title">Jenkins blog — Jenkins (2011)</span><span class="lc-sub">The vote result.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/blog/2010/09/20/live-blog-kohsukes-presentation-at-javaone/" target="_blank" rel="noopener">
  <span class="lc-ico">🎤</span>
  <span class="lc-body"><span class="lc-title">Jenkins blog — JavaOne 2010</span><span class="lc-sub">Hudson started in 2004/2005.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/blog/2022/06/28/require-java-11/" target="_blank" rel="noopener">
  <span class="lc-ico">📅</span>
  <span class="lc-body"><span class="lc-title">Jenkins blog — Java 11 (2022)</span><span class="lc-sub">Inception in 2005; installed base at that time.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/blog/2016/04/26/jenkins-20-is-here/" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Jenkins 2.0 is here</span><span class="lc-sub">Pipeline arrives.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/blog/2019/03/12/cdf-launch/" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">Jenkins joins the CD Foundation</span><span class="lc-sub">Governance milestone, 2019.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/download/" target="_blank" rel="noopener">
  <span class="lc-ico">⬇️</span>
  <span class="lc-body"><span class="lc-title">Jenkins downloads</span><span class="lc-sub">LTS vs weekly.</span></span>
</a>
<a class="link-card" href="https://handbook.gitlab.com/handbook/company/history/" target="_blank" rel="noopener">
  <span class="lc-ico">🕰️</span>
  <span class="lc-body"><span class="lc-title">GitLab Handbook — History</span><span class="lc-sub">GitLab 2011, GitLab CI 2012.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2015/12/14/getting-started-with-gitlab-and-gitlab-ci" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">GitLab blog — Getting started with GitLab CI</span><span class="lc-sub">CI integrated from GitLab 8.0.</span></span>
</a>
<a class="link-card" href="https://github.blog/news-insights/product-news/github-actions-now-supports-ci-cd/" target="_blank" rel="noopener">
  <span class="lc-ico">📣</span>
  <span class="lc-body"><span class="lc-title">GitHub Blog — Actions supports CI/CD (2019)</span><span class="lc-sub">The 2019 announcement.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">GitLab postmortem — 31 January 2017</span><span class="lc-sub">The company’s own account of the outage.</span></span>
</a>
<a class="link-card" href="https://github.com/eclipse-cbi/jiro" target="_blank" rel="noopener">
  <span class="lc-ico">🌒</span>
  <span class="lc-body"><span class="lc-title">Eclipse CBI — Jiro</span><span class="lc-sub">Jenkins at the Eclipse Foundation.</span></span>
</a>
<a class="link-card" href="https://community.kde.org/Infrastructure/Continuous_Integration_System" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">KDE — Continuous Integration System</span><span class="lc-sub">GitLab CI/CD at KDE.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2018/05/31/welcome-gnome-to-gitlab/" target="_blank" rel="noopener">
  <span class="lc-ico">👣</span>
  <span class="lc-body"><span class="lc-title">GitLab blog — Welcome GNOME</span><span class="lc-sub">GNOME moves to GitLab.</span></span>
</a>
<a class="link-card" href="https://shellcheck.net/" target="_blank" rel="noopener">
  <span class="lc-ico">🐚</span>
  <span class="lc-body"><span class="lc-title">ShellCheck</span><span class="lc-sub">Shell script linter.</span></span>
</a>
<a class="link-card" href="https://github.com/rhysd/actionlint" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">actionlint</span><span class="lc-sub">Workflow linter.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bắt đầu tại đây (1/2) · Jenkins và GitLab CI</span>
<h2>Đã biết GitHub Actions rồi, bạn vẫn sẽ gặp Jenkins và GitLab CI ở dự án thật</h2>
<p class="lead">Bài này trả lời: hai nền này là gì, ra đời thế nào, vì sao nhiều công ty vẫn giữ, khác GitHub Actions ở đâu, và học xong thì làm được việc gì ở vị trí Intern DevOps. Bạn cũng tự tay chạy bốn chương trình nhỏ để nhìn thấy cách chúng nghĩ.</p>

<p>Hãy hình dung tuần đầu OJT (thực tập tại doanh nghiệp). Bạn được thêm vào một dự án cho khách hàng nước ngoài. Người hướng dẫn nhắn: "Build đỏ rồi, em xem giúp". Bạn mở kho mã và không thấy thư mục <code>.github/workflows</code> nào. Chỉ có một tệp tên <code>Jenkinsfile</code>, hoặc một tệp <code>.gitlab-ci.yml</code>. Khoá này chuẩn bị cho đúng khoảnh khắc đó.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-0-2-bon-tang">GitHub Actions 0.2 — Workflow, job, bước, runner</a> và <a href="/courses/github-actions/learn?lessonSlug=ga-0-3-doc-mot-workflow">0.3 — Đọc một workflow thật</a>: CI (Continuous Integration — tích hợp liên tục) là mỗi lần đẩy mã thì máy tự dựng và tự kiểm. Pipeline (đường ống) là chuỗi việc tự động đó. Runner (máy chạy việc) là nơi các bước thật sự chạy. Khoá này không dạy lại các ý đó, chỉ đi vào chỗ Jenkins và GitLab KHÁC.</p></div>

<h3>Jenkins và GitLab CI là gì — bằng hình ảnh đời thường</h3>
<p><strong>Jenkins</strong> là một máy chủ tự động hoá mã nguồn mở, bạn tự cài và tự nuôi. Hãy nghĩ tới một <em>tổng đài taxi</em>:</p>
<ul>
<li><strong>Controller</strong> (bộ điều khiển) là tổng đài. Nó nhận cuốc, xếp hàng, ghi sổ và giữ chìa khoá.</li>
<li><strong>Agent</strong> (máy làm việc) là các tài xế. Họ chạy cuốc thật.</li>
<li><strong>Executor</strong> (suất chạy) là số cuốc một máy làm được cùng lúc, giống số xe mà một đội có.</li>
<li><strong>Label</strong> (nhãn) là yêu cầu kiểu "xe 7 chỗ". Cuốc đòi nhãn nào thì chỉ máy có nhãn đó nhận.</li>
<li><strong>Plugin</strong> (phần cắm thêm) là phụ tùng độ xe. Độ thêm thì mạnh, nhưng độ nhiều thì dễ hỏng và dễ bị lợi dụng.</li>
<li><strong>Jenkinsfile</strong> là lịch trình in ra giấy, nằm trong kho mã, thay cho việc dặn miệng.</li>
</ul>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Git server</span><span class="lz-v">GitHub, GitLab, Bitbucket… giữ mã và Jenkinsfile, báo cho Jenkins khi có commit.</span></div>
<div class="lz-layer"><span class="lz-k">Controller</span><span class="lz-v">Giao diện web, hàng đợi build, lịch sử, kho credentials (thông tin đăng nhập), plugin. Dữ liệu nằm trong thư mục JENKINS_HOME.</span></div>
<div class="lz-layer"><span class="lz-k">Agent + executor</span><span class="lz-v">Máy Linux/Windows/macOS hoặc container nhận việc từ controller và chạy từng bước.</span></div>
<div class="lz-layer"><span class="lz-k">Đích</span><span class="lz-v">Registry (kho ảnh Docker), máy chủ staging, máy chủ production.</span></div>
</div>
<p><strong>GitLab</strong> là một nền tảng trọn gói quanh Git: kho mã, merge request (yêu cầu gộp nhánh, tương đương pull request), issue, kho ảnh Docker… <strong>GitLab CI/CD</strong> là phần pipeline nằm sẵn trong đó. Bạn viết tệp <code>.gitlab-ci.yml</code> ở gốc kho. <strong>GitLab Runner</strong> là chương trình chạy job: nó giống công nhân thời vụ đi tới bảng phân công, <em>tự nhận</em> việc, làm xong thì báo lại. Runner viết bằng ngôn ngữ Go và phát hành thành một tệp chạy duy nhất.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Bạn push</span><span class="lz-d">GitLab đọc .gitlab-ci.yml và tạo pipeline gồm các job.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Runner hỏi việc</span><span class="lz-d">Runner chủ động gọi về GitLab. GitLab không cần mở kết nối vào máy runner.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chạy script</span><span class="lz-d">Executor (cách chạy: shell, docker, kubernetes…) lấy mã và chạy các lệnh.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Trả kết quả</span><span class="lz-d">Log, trạng thái xanh/đỏ và tệp kết quả được gửi về GitLab.</span></div>
</div>
<p>Chú ý một chữ dễ nhầm: <em>executor</em> của Jenkins là <em>số suất chạy</em> trên một máy. <em>Executor</em> của GitLab Runner là <em>cách chạy</em> job (shell, docker…). Cùng tên, khác nghĩa.</p>

<h3>Từ Hudson tới Jenkins, từ GitLab tới GitLab CI — mốc có nguồn</h3>
<table><thead><tr><th>Thời điểm</th><th>Chuyện gì</th><th>Nguồn</th></tr></thead><tbody>
<tr><td>2004–2005</td><td>Kohsuke Kawaguchi bắt đầu <strong>Hudson</strong> khi đang làm ở Sun. Các trang của dự án ghi "2004/2005" hoặc "2005".</td><td>jenkins.io (blog 2010, 2011, 2022)</td></tr>
<tr><td>01/2011</td><td>Oracle (đã mua Sun) giữ yêu cầu nhãn hiệu cho tên Hudson. Cộng đồng bỏ phiếu đổi tên: 214 phiếu đồng ý, 14 phiếu giữ nguyên. <strong>Jenkins</strong> ra đời.</td><td>jenkins.io, 11/01 và 29/01/2011</td></tr>
<tr><td>08/10/2011</td><td>Commit đầu tiên của <strong>GitLab</strong>: Dmitriy Zaporozhets cùng Valeriy Sizov.</td><td>GitLab Handbook, trang history</td></tr>
<tr><td>11/2012</td><td>Dmitriy làm bản đầu tiên của <strong>GitLab CI</strong>.</td><td>GitLab Handbook</td></tr>
<tr><td>GitLab 8.0 (2015)</td><td>GitLab CI được nhập hẳn vào GitLab. Trước đó nó là ứng dụng riêng, nói chuyện với GitLab qua webhook (lời gọi HTTP báo sự kiện).</td><td>Blog GitLab 14/12/2015</td></tr>
<tr><td>04/2016</td><td><strong>Jenkins 2.0</strong> đưa Pipeline vào: mô tả chuỗi tự động bằng văn bản, viết bằng một ngôn ngữ chuyên dụng dựa trên Groovy (ngôn ngữ chạy trên máy ảo Java).</td><td>jenkins.io, 26/04/2016</td></tr>
<tr><td>03/2019</td><td>Dự án Jenkins gia nhập Continuous Delivery Foundation (một quỹ phần mềm mở thuộc hệ Linux Foundation).</td><td>jenkins.io, 12/03/2019</td></tr>
<tr><td>08/2019</td><td>GitHub công bố bản beta GitHub Actions có CI/CD, hẹn phát hành chính thức ngày 13/11.</td><td>GitHub Blog, 08/08/2019</td></tr>
</tbody></table>
<p>Đọc bảng này theo chiều dọc, bạn thấy vì sao Jenkins có mặt khắp nơi. Nó có trước GitHub Actions khoảng mười bốn năm. Nhiều hệ thống build của doanh nghiệp được dựng trong quãng đó và vẫn đang chạy.</p>
<p>Về phát hành, Jenkins có hai dòng: <strong>weekly</strong> (hằng tuần, tính năng mới tới nhanh) và <strong>LTS</strong> (Long-Term Support — bản hỗ trợ dài, nhận vá lỗi và vá bảo mật). Production nên dùng LTS. Số phiên bản đổi liên tục, hãy xem trang jenkins.io/download.</p>

<h3>Hai cách viết Jenkins pipeline: declarative và scripted</h3>
<p>Câu này gần như chắc gặp khi đọc mã cũ. <strong>Declarative</strong> (khai báo) bắt đầu bằng khối <code>pipeline { }</code>, có khuôn sẵn: <code>agent</code>, <code>stages</code>, <code>steps</code>, <code>post</code>. <strong>Scripted</strong> (viết như chương trình) thường bắt đầu bằng <code>node { }</code> và là mã Groovy tự do hơn. Khoá này dạy declarative trước vì dễ đọc, dễ review (soát mã); <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-1-cau-truc">bài 2.1</a> đi từng dòng.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">pipeline</div><div class="lz-nsub">Vỏ ngoài cùng của một Jenkinsfile declarative.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">agent</div><div class="lz-nsub">Chạy ở đâu: theo label, trong container…</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">stages → stage → steps</div><div class="lz-nsub">Các chặng (Test, Build…) và lệnh trong từng chặng.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">post</div><div class="lz-nsub">Làm gì sau cùng: khi thành công, khi hỏng, hoặc luôn luôn.</div></div></div>
</div>

<h3>Đối chiếu nhanh: ba nền, một việc</h3>
<p>Đây là cùng một việc "chạy test của LabFlow" (dự án đặt phòng lab dùng xuyên khoá) viết cho ba nền. Điểm mấu chốt: cả ba chỉ <em>gọi một script</em> nằm trong kho mã.</p>
<p><code>.github/workflows/ci.yml</code> — GitHub Actions (nền bạn đã biết):</p>
<pre><code class="language-yaml">name: ci
on: [push]
jobs:
  test:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: ./ci/test.sh</code></pre>
<p><code>.gitlab-ci.yml</code> — GitLab CI:</p>
<pre><code class="language-yaml">stages: [test]

test:
  stage: test
  image: node:22
  script:
    - ./ci/test.sh</code></pre>
<p><code>Jenkinsfile</code> — Jenkins declarative:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  stages {
    stage('Test') {
      steps {
        sh './ci/test.sh'
      }
    }
  }
  post {
    failure {
      echo 'Test do: xem Console Output'
    }
  }
}</code></pre>
<p>(Jenkinsfile và <code>.gitlab-ci.yml</code> không được chạy trong bài: máy soạn không có Jenkins hay GitLab Runner. Tệp YAML đã được đọc lại bằng thư viện js-yaml, tệp workflow đã qua actionlint.) Ví dụ Jenkins giả định agent có nhãn <code>linux</code> đã cài sẵn Node 22 và Git.</p>
<table><thead><tr><th>Khái niệm</th><th>GitHub Actions</th><th>Jenkins</th><th>GitLab CI</th></tr></thead><tbody>
<tr><td>Tệp cấu hình</td><td>.github/workflows/*.yml</td><td>Jenkinsfile (hoặc job bấm trên giao diện)</td><td>.gitlab-ci.yml</td></tr>
<tr><td>Đơn vị việc</td><td>job gồm các step</td><td>stage gồm các step</td><td>job gồm script</td></tr>
<tr><td>Thứ tự mặc định</td><td>Các job chạy song song, trừ khi khai needs</td><td>Các stage chạy lần lượt, trừ khi khai parallel</td><td>Stage lần lượt; job cùng stage song song</td></tr>
<tr><td>Máy chạy</td><td>runner</td><td>agent</td><td>runner</td></tr>
<tr><td>Chọn máy</td><td>runs-on</td><td>agent { label }</td><td>tags</td></tr>
<tr><td>Dùng lại</td><td>action, reusable workflow</td><td>shared library (thư viện dùng chung), plugin</td><td>include, extends, component</td></tr>
<tr><td>Bí mật</td><td>secrets</td><td>Credentials</td><td>CI/CD variables</td></tr>
<tr><td>Duyệt tay</td><td>environment có người duyệt</td><td>bước input</td><td>when: manual (mặc định không chặn nếu khai ngoài rules); environment được bảo vệ (gói trả phí)</td></tr>
<tr><td>Mã commit</td><td>GITHUB_SHA</td><td>GIT_COMMIT (do plugin Git đặt)</td><td>CI_COMMIT_SHA</td></tr>
</tbody></table>
<p>Hai chú ý để bạn không hứa nhầm với khách. Một, theo tài liệu GitLab, <em>protected environments</em> (môi trường được bảo vệ) và <em>deployment approvals</em> (duyệt deploy) thuộc gói Premium/Ultimate; <code>when: manual</code> chỉ thêm một nút bấm, xem ngay bên dưới. Hai, quyền duyệt của GitHub environment cũng tuỳ gói và loại kho, xem lại <a href="/courses/github-actions/learn?lessonSlug=ga-9-4-moi-truong">GitHub Actions 9.4</a>.</p>
<p><strong>Nút bấm không tự chặn pipeline.</strong> Job có <code>when: manual</code> khai <em>ngoài</em> <code>rules</code> mặc định mang <code>allow_failure: true</code> (được phép hỏng, nên pipeline không cần chờ nó). Các stage sau vẫn chạy dù chưa ai bấm. Muốn pipeline dừng lại chờ, ở trạng thái <strong>blocked</strong> (bị chặn), hãy thêm <code>allow_failure: false</code>. Nếu <code>when: manual</code> nằm <em>trong</em> <code>rules</code> thì mặc định đã là <code>false</code>.</p>
<pre><code class="language-yaml">stages: [test, deploy, notify]

test:
  stage: test
  script:
    - ./ci/test.sh

deploy-prod:
  stage: deploy
  script:
    - echo "deploy"
  when: manual
  # Thiếu dòng dưới thì stage notify chạy luôn, không chờ ai bấm
  allow_failure: false

notify:
  stage: notify
  script:
    - echo "da deploy"</code></pre>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Mặc định</span><span class="lz-t">test → (nút deploy) → notify</span><span class="lz-d">notify chạy ngay, in "da deploy" dù chưa deploy gì.</span></div>
<div class="lz-step"><span class="lz-k">allow_failure: false</span><span class="lz-t">test → deploy chờ bấm</span><span class="lz-d">Pipeline blocked; notify chỉ chạy sau khi deploy được bấm và thành công.</span></div>
</div>
<p>(Tệp này đã được đọc lại bằng js-yaml nhưng chưa chạy trên GitLab.) Kể cả khi đã chặn, nút này <em>không</em> chọn được người duyệt như environment reviewers của GitHub: ai có quyền chạy job trên nhánh đó (theo tài liệu GitLab là quyền merge vào nhánh) đều bấm được. Giới hạn danh sách người bấm cần protected environments, thuộc gói trả phí.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "chép workflow sang, đổi tên khoá là xong".</strong> GitHub Actions cho các job chạy song song nếu bạn không viết <code>needs</code>. GitLab CI mặc định xếp theo <code>stages</code>. Jenkins chạy stage lần lượt, và thường dùng chung một thư mục làm việc giữa các stage trên cùng agent. Chép máy móc thì pipeline có thể chậm đi, hoặc xanh nhờ tệp thừa của bước trước. Cách tránh: ghi ra <em>ý định</em> (việc nào phải chờ việc nào, tệp nào chuyển tiếp) rồi mới viết cú pháp.</p></div>

<h3>Chạy thử từng bước 1: repo này đang dùng CI nào?</h3>
<p>Việc đầu tiên khi nhận một dự án là tìm ra pipeline nằm đâu. Hãy tự làm công cụ nhỏ đó. Tạo thư mục <code>jgc-lab</code>, trong đó có <code>repo-mau</code> chứa ba tệp ở trên, rồi chạy <code>npm init -y</code> và <code>npm install js-yaml@4</code> (js-yaml là thư viện đọc YAML). Tệp <code>01-nhan-dien.mjs</code>:</p>
<pre><code class="language-javascript">// Repo này chạy CI bằng gì? Dùng: node 01-nhan-dien.mjs &lt;thư-mục-repo&gt;
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const repo = process.argv[2] ?? 'repo-mau';
const doc = (p) =&gt; fs.readFileSync(path.join(repo, p), 'utf8');
const co = (p) =&gt; fs.existsSync(path.join(repo, p));

const wf = '.github/workflows';
if (co(wf)) {
  for (const f of fs.readdirSync(path.join(repo, wf)).filter((x) =&gt; /&#92;.ya?ml$/.test(x))) {
    const y = yaml.load(doc(&#96;&#36;{wf}/&#36;{f}&#96;));
    console.log(&#96;GitHub Actions  &#36;{wf}/&#36;{f}  jobs: &#36;{Object.keys(y.jobs).join(', ')}&#96;);
  }
}
if (co('.gitlab-ci.yml')) {
  const y = yaml.load(doc('.gitlab-ci.yml'));
  // Khoá cấp cao dành riêng, không phải job
  const khoa = ['stages', 'variables', 'default', 'include', 'workflow', 'image', 'services', 'cache', 'before_script', 'after_script'];
  const jobs = Object.keys(y).filter((k) =&gt; !khoa.includes(k) &amp;&amp; !k.startsWith('.'));
  console.log(&#96;GitLab CI       .gitlab-ci.yml  jobs: &#36;{jobs.join(', ')}&#96;);
}
if (co('Jenkinsfile')) {
  const s = doc('Jenkinsfile');
  const kieu = /^&#92;s*pipeline&#92;s*&#92;{/m.test(s) ? 'declarative' : 'scripted/khác';
  const stages = [...s.matchAll(/stage&#92;(&#92;s*['"]([^'"]+)['"]/g)].map((m) =&gt; m[1]);
  console.log(&#96;Jenkins         Jenkinsfile (&#36;{kieu})  stages: &#36;{stages.join(', ')}&#96;);
}
if (!co(wf) &amp;&amp; !co('.gitlab-ci.yml') &amp;&amp; !co('Jenkinsfile')) {
  console.log('Không thấy tệp CI trong repo — có thể là job freestyle cấu hình trên giao diện Jenkins.');
}</code></pre>
<p>Chạy <code>node 01-nhan-dien.mjs repo-mau</code>. Output chạy thật trên máy soạn:</p>
<div class="out">GitHub Actions  .github/workflows/ci.yml  jobs: test
GitLab CI       .gitlab-ci.yml  jobs: test
Jenkins         Jenkinsfile (declarative)  stages: Test</div>
<p>Chạy tiếp trên một thư mục không có tệp CI nào:</p>
<div class="out">Không thấy tệp CI trong repo — có thể là job freestyle cấu hình trên giao diện Jenkins.</div>
<p>Dòng thứ hai là tình huống rất thật: job Jenkins kiểu <strong>freestyle</strong> (cấu hình bằng cách bấm trên giao diện) không để lại gì trong kho mã. Công cụ trên chỉ dò Jenkinsfile bằng mẫu chữ, nó <em>không</em> phải bộ đọc Groovy.</p>

<h3>Chạy thử từng bước 2: một script, ba nền</h3>
<p>Nếu lệnh build nằm hết trong tệp CI, đổi nền là viết lại hết. Nếu nó nằm trong một script của kho mã, tệp CI chỉ còn vài dòng. Đây là <code>repo-mau/ci/test.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

# GitHub Actions: GITHUB_SHA | GitLab CI: CI_COMMIT_SHA | Jenkins (git): GIT_COMMIT
sha="&#36;{GITHUB_SHA:-&#36;{CI_COMMIT_SHA:-&#36;{GIT_COMMIT:-local}}}"
echo "== test LabFlow @ &#36;{sha:0:7} =="
node --test --test-reporter=dot test/dat-phong.test.mjs
echo "== xong =="</code></pre>
<p><strong>Làm ngay sau khi lưu tệp:</strong> tệp bạn vừa tự tạo <em>chưa có quyền thực thi</em> (quyền được "chạy như một chương trình"). Đứng ở thư mục <code>jgc-lab</code> và cấp quyền:</p>
<pre><code class="language-bash">chmod +x repo-mau/ci/test.sh
ls -l repo-mau/ci/test.sh</code></pre>
<p>Cần thấy: dòng quyền của <code>ls -l</code> có chữ <code>x</code>, ví dụ bắt đầu bằng <code>-rwx</code>. Bỏ qua bước này thì gõ <code>./ci/test.sh</code> sẽ bị "Permission denied", còn chương trình <code>02</code> bên dưới dừng với lỗi <code>EACCES</code> (mã lỗi "không đủ quyền").</p>
<p>Mã nguồn nhỏ đi kèm là hàm kiểm hai lịch đặt phòng có trùng nhau không (<code>src/dat-phong.mjs</code>) và hai test của nó (<code>test/dat-phong.test.mjs</code>):</p>
<pre><code class="language-javascript">export function trungLich(a, b) {
  return a.phong === b.phong &amp;&amp; a.tu &lt; b.den &amp;&amp; b.tu &lt; a.den;
}</code></pre>
<pre><code class="language-javascript">import { test } from 'node:test';
import assert from 'node:assert/strict';
import { trungLich } from '../src/dat-phong.mjs';

test('hai lịch chồng giờ thì trùng', () =&gt; {
  assert.equal(trungLich({ phong: 'A1', tu: 7, den: 9 }, { phong: 'A1', tu: 8, den: 10 }), true);
});

test('lịch nối đuôi nhau thì không trùng', () =&gt; {
  assert.equal(trungLich({ phong: 'A1', tu: 7, den: 9 }, { phong: 'A1', tu: 9, den: 11 }), false);
});</code></pre>
<p>Chương trình <code>02-chay-ba-nen.mjs</code> soát script bằng <strong>shellcheck</strong> (công cụ tìm lỗi shell), soát workflow bằng <strong>actionlint</strong>, rồi chạy script ba lần, mỗi lần đặt biến commit của một nền. Cả hai công cụ phải được cài trước (xem trang chính thức của chúng). Trên Windows, hãy chạy bài này trong WSL (Linux chạy bên trong Windows), vì Node trên Windows không gọi thẳng được tệp <code>.sh</code>.</p>
<pre><code class="language-javascript">// Cùng một script, ba nền đặt ba biến commit khác nhau. Chạy: node 02-chay-ba-nen.mjs
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const goc = fileURLToPath(new URL('./repo-mau/', import.meta.url));
const chay = (cmd, args, env = {}) =&gt;
  execFileSync(cmd, args, { cwd: goc, encoding: 'utf8', env: { PATH: process.env.PATH, ...env } });

chay('shellcheck', ['ci/test.sh']);
console.log('shellcheck ci/test.sh: không có cảnh báo (mã thoát 0)');
chay('actionlint', ['.github/workflows/ci.yml']);
console.log('actionlint ci.yml: không có lỗi (mã thoát 0)');

const nen = [
  ['GitHub Actions', 'GITHUB_SHA'],
  ['GitLab CI', 'CI_COMMIT_SHA'],
  ['Jenkins', 'GIT_COMMIT'],
];
for (const [ten, bien] of nen) {
  console.log(&#96;&#92;n--- giả lập biến của &#36;{ten}: &#36;{bien} ---&#96;);
  process.stdout.write(chay('./ci/test.sh', [], { [bien]: '4f9c2ab1d0e7' }));
}</code></pre>
<div class="out">shellcheck ci/test.sh: không có cảnh báo (mã thoát 0)
actionlint ci.yml: không có lỗi (mã thoát 0)

--- giả lập biến của GitHub Actions: GITHUB_SHA ---
== test LabFlow @ 4f9c2ab ==
..
== xong ==

--- giả lập biến của GitLab CI: CI_COMMIT_SHA ---
== test LabFlow @ 4f9c2ab ==
..
== xong ==

--- giả lập biến của Jenkins: GIT_COMMIT ---
== test LabFlow @ 4f9c2ab ==
..
== xong ==</div>
<p>Hai dấu chấm là hai test đã qua. Đây <em>không</em> phải ba nền thật: máy soạn chỉ đặt biến môi trường giống tên mỗi nền dùng. Cái được chứng minh là script không phụ thuộc vào nền nào.</p>
<p>Giờ đưa repo lên GitLab thật. Tạo một project trống trên GitLab.com rồi gõ (thay <code>TEN_CUA_BAN</code>):</p>
<pre><code class="language-bash">cd repo-mau
git init -b main
git add .
git update-index --chmod=+x ci/test.sh
git commit -m "ci: test LabFlow"
git remote add origin https://gitlab.com/TEN_CUA_BAN/labflow-mau.git
git push -u origin main</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có GitLab Runner và không đẩy lên dịch vụ ngoài) — trên máy bạn, cần thấy:</strong> ở project trên GitLab.com, mục Build → Pipelines có một pipeline cho commit vừa đẩy, gồm một job <code>test</code>. Mở job, log phải có dòng bắt đầu bằng "== test LabFlow @" và kết thúc "== xong ==". Nếu GitLab yêu cầu xác minh tài khoản trước khi cho dùng runner của họ, hãy làm theo hướng dẫn trên màn hình hoặc chờ tới bài dựng runner riêng (0.1). <strong>Đạt khi:</strong> job xanh và mã commit trong log trùng 7 ký tự đầu của commit bạn đẩy.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Permission denied" dù máy mình chạy được.</strong> Git lưu quyền thực thi của tệp. Có hai chỗ khác nhau. <code>chmod +x</code> đổi quyền của tệp <em>trên đĩa máy bạn</em>, để bạn chạy được ngay. <code>git update-index --chmod=+x</code> chỉ đổi quyền ghi trong <em>index</em> (vùng chờ commit) của Git, tức là thứ CI trên Linux sẽ nhận; nó không cấp quyền cho tệp trên đĩa. Lệnh thứ hai cần khi Git không ghi nhận được quyền từ đĩa, ví dụ khi commit từ Windows. Làm cả hai như bài thì máy bạn và CI đều chạy được.</p></div>

<h3>Chạy thử từng bước 3: vì sao build "đứng hàng đợi" mãi</h3>
<p>Controller <em>không nên</em> tự build. Nhưng đó là điều bạn phải cấu hình, không phải mặc định. <strong>Built-in node</strong> (node dựng sẵn) chính là máy controller khi nó đóng vai một nơi chạy build. Jenkins mới cài vẫn chạy build ngay trên đó (thường có sẵn 2 executor). Hãy đặt số executor của nó về 0, sau khi đã có agent để nhận việc; nếu không có agent nào thì build không bắt đầu được.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Mới cài</span><span class="lz-t">Built-in node có executor</span><span class="lz-d">Build chạy ngay trên máy controller, cạnh tệp cấu hình và bí mật.</span></div>
<div class="lz-step"><span class="lz-k">Việc phải làm</span><span class="lz-t">Thêm agent, đặt executor về 0</span><span class="lz-d">Làm trong phần quản lý node của Jenkins.</span></div>
<div class="lz-step"><span class="lz-k">Sau đó</span><span class="lz-t">Controller chỉ điều phối</span><span class="lz-d">Job vào hàng đợi rồi chạy trên agent.</span></div>
</div>
<p>Khi đã cấu hình như vậy, controller đưa job vào hàng đợi và chờ một máy khớp nhãn còn executor trống. Mô phỏng <code>03-hang-doi.mjs</code> làm đúng quy tắc đó với năm job. Dòng <code>built-in</code> có <code>executor: 0</code> là theo khuyến nghị trên, không phải giá trị mặc định của Jenkins:</p>
<pre><code class="language-javascript">// MÔ PHỎNG hàng đợi Jenkins: job chờ tới khi có node KHỚP LABEL còn executor trống.
console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/syntax (agent label)');

const nodes = [
  { ten: 'built-in', labels: [], executor: 0 },
  { ten: 'agent-linux', labels: ['linux', 'docker'], executor: 2 },
  { ten: 'agent-win', labels: ['windows'], executor: 1 },
];
// "phut" là GIẢ ĐỊNH để minh hoạ, không phải số đo
let hangDoi = [
  { ten: 'labflow-api', label: 'linux', phut: 4 },
  { ten: 'labflow-web', label: 'linux', phut: 3 },
  { ten: 'labflow-image', label: 'docker', phut: 2 },
  { ten: 'bao-cao-dotnet', label: 'windows', phut: 5 },
  { ten: 'app-ios', label: 'macos', phut: 6 },
];
let dangChay = [];

for (let t = 0; t &lt;= 10; t++) {
  for (const b of dangChay.filter((x) =&gt; x.xongLuc === t)) console.log(&#96;phút &#36;{t}: xong  &#36;{b.ten}&#96;);
  dangChay = dangChay.filter((x) =&gt; x.xongLuc &gt; t);
  hangDoi = hangDoi.filter((job) =&gt; {
    const node = nodes.find((n) =&gt;
      n.labels.includes(job.label) &amp;&amp; dangChay.filter((x) =&gt; x.node === n.ten).length &lt; n.executor);
    if (!node) return true;
    dangChay.push({ ten: job.ten, node: node.ten, xongLuc: t + job.phut });
    console.log(&#96;phút &#36;{t}: chạy  &#36;{job.ten} trên &#36;{node.ten}&#96;);
    return false;
  });
  if (t === 0) console.log(&#96;phút 0: còn chờ: &#36;{hangDoi.map((j) =&gt; &#96;&#36;{j.ten} (label &#36;{j.label})&#96;).join(', ')}&#96;);
}
console.log(&#96;sau 10 phút vẫn chờ: &#36;{hangDoi.map((j) =&gt; j.ten).join(', ')}&#96;);</code></pre>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/syntax (agent label)
phút 0: chạy  labflow-api trên agent-linux
phút 0: chạy  labflow-web trên agent-linux
phút 0: chạy  bao-cao-dotnet trên agent-win
phút 0: còn chờ: labflow-image (label docker), app-ios (label macos)
phút 3: xong  labflow-web
phút 3: chạy  labflow-image trên agent-linux
phút 4: xong  labflow-api
phút 5: xong  bao-cao-dotnet
phút 5: xong  labflow-image
sau 10 phút vẫn chờ: app-ios</div>
<p>Đọc kết quả. <code>agent-linux</code> có hai executor nên nhận hai job; <code>labflow-image</code> phải chờ. <code>app-ios</code> đòi nhãn <code>macos</code> mà không máy nào có, nên chờ mãi. Trên Jenkins thật, khi thấy build đứng yên, việc đầu tiên là đọc dòng lý do chờ trong hàng đợi rồi kiểm nhãn và agent có đang online không.</p>
<p>Mô phỏng bỏ qua rất nhiều: mức ưu tiên, agent tạo theo nhu cầu, plugin lập lịch. Thời lượng là số giả định. Chương 1 học kỹ ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-2-controller-agent">bài 1.2</a>.</p>

<h3>Chạy thử từng bước 4: stages và needs của GitLab</h3>
<p><code>stages</code> giống các ca làm trong ngày: ca sau chỉ bắt đầu khi cả ca trước xong. <code>needs</code> nghĩa là "món A xong thì làm món B ngay, không chờ hết ca". Đồ thị phụ thuộc kiểu đó gọi là <strong>DAG</strong> (Directed Acyclic Graph — đồ thị có hướng, không vòng). Tệp <code>dag.gitlab-ci.yml</code>:</p>
<pre><code class="language-yaml">stages: [lint, test, build]

lint-api:  { stage: lint, script: [npm run lint:api] }
lint-web:  { stage: lint, script: [npm run lint:web] }
test-api:  { stage: test, script: [npm run test:api], needs: [lint-api] }
test-web:  { stage: test, script: [npm run test:web], needs: [lint-web] }
build-api: { stage: build, script: [npm run build:api], needs: [test-api] }
build-web: { stage: build, script: [npm run build:web], needs: [test-web] }</code></pre>
<p>Chương trình <code>04-stages-needs.mjs</code> đọc chính tệp đó:</p>
<pre><code class="language-javascript">// MÔ PHỎNG thứ tự job: chỉ theo stages, so với có needs. Chạy: node 04-stages-needs.mjs
import fs from 'node:fs';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml (stages, needs)');
const { stages, ...jobs } = yaml.load(fs.readFileSync(new URL('./dag.gitlab-ci.yml', import.meta.url), 'utf8'));
// GIẢ ĐỊNH thời lượng (phút) và luôn có đủ runner rảnh
const phut = { 'lint-api': 1, 'lint-web': 4, 'test-api': 6, 'test-web': 2, 'build-api': 3, 'build-web': 5 };

function lich(dungNeeds) {
  const xong = {};
  for (const s of stages) {
    for (const [ten, job] of Object.entries(jobs).filter(([, j]) =&gt; j.stage === s)) {
      const phaiCho = dungNeeds &amp;&amp; job.needs
        ? job.needs
        : Object.keys(jobs).filter((k) =&gt; stages.indexOf(jobs[k].stage) &lt; stages.indexOf(s));
      const batDau = Math.max(0, ...phaiCho.map((k) =&gt; xong[k]));
      xong[ten] = batDau + phut[ten];
      console.log(&#96;  &#36;{ten.padEnd(10)} từ phút &#36;{String(batDau).padStart(2)} tới phút &#36;{String(xong[ten]).padStart(2)}&#96;);
    }
  }
  console.log(&#96;  =&gt; pipeline xong ở phút &#36;{Math.max(...Object.values(xong))}&#96;);
}
console.log('Chỉ theo stages (bỏ qua needs):');
lich(false);
console.log('Có needs (DAG):');
lich(true);</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml (stages, needs)
Chỉ theo stages (bỏ qua needs):
  lint-api   từ phút  0 tới phút  1
  lint-web   từ phút  0 tới phút  4
  test-api   từ phút  4 tới phút 10
  test-web   từ phút  4 tới phút  6
  build-api  từ phút 10 tới phút 13
  build-web  từ phút 10 tới phút 15
  =&gt; pipeline xong ở phút 15
Có needs (DAG):
  lint-api   từ phút  0 tới phút  1
  lint-web   từ phút  0 tới phút  4
  test-api   từ phút  1 tới phút  7
  test-web   từ phút  4 tới phút  6
  build-api  từ phút  7 tới phút 10
  build-web  từ phút  6 tới phút 11
  =&gt; pipeline xong ở phút 11</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Theo stages</span><span class="lz-t">test-api đợi lint-web</span><span class="lz-d">lint-api xong ở phút 1 nhưng test-api bắt đầu ở phút 4, dù không liên quan gì tới web.</span></div>
<div class="lz-step"><span class="lz-k">Có needs</span><span class="lz-t">Hai nhánh đi riêng</span><span class="lz-d">API: lint → test → build. Web: lint → test → build. Không nhánh nào đợi nhánh kia.</span></div>
<div class="lz-step"><span class="lz-k">Kết quả</span><span class="lz-t">Phút 15 còn phút 11</span><span class="lz-d">Chỉ đúng với thời lượng giả định ở trên và khi đủ runner rảnh.</span></div>
</div>
<p>Hai từ hay đi cùng pipeline nhiều job: <strong>cache</strong> (bộ nhớ đệm) giống tủ đồ dùng chung giữa các ca, mất thì mua lại được; <strong>artifacts</strong> (tệp kết quả) giống thùng hàng chuyển sang ca sau, thiếu là ca sau không làm được. Chi tiết ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-2-cache-artifacts">bài 7.2</a>.</p>
<p>"Nếu chỉ có một runner chạy được một job một lúc thì sao?" Khi đó các job vẫn phải xếp hàng, và <code>needs</code> không cứu được tổng thời gian. DAG giúp khi bạn có máy để chạy song song. Chi tiết ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-1-needs-dag">bài 7.1</a>.</p>

<h3>Tự host và SaaS: vì sao ngân hàng và khách outsourcing giữ Jenkins</h3>
<p><strong>Tự host</strong> (self-hosted) là công ty tự cài nền CI trên máy của mình. <strong>SaaS</strong> (phần mềm dạng dịch vụ) là nhà cung cấp chạy hộ, bạn chỉ đăng nhập dùng. GitHub.com và GitLab.com là SaaS. Jenkins thường được tự host. GitLab có cả hai: GitLab.com và bản Self-Managed (tự quản).</p>
<p>Vì sao một ngân hàng hay một khách hàng doanh nghiệp chọn tự host? Đây là các lý do định tính, mỗi dự án nặng nhẹ khác nhau:</p>
<ul>
<li><strong>Mã và bí mật không rời mạng nội bộ.</strong> Hợp đồng hoặc quy định có thể đòi như vậy. Máy build có thể bị cắt hẳn Internet.</li>
<li><strong>Đích deploy nằm trong mạng riêng.</strong> Máy build đặt cạnh đó thì không phải mở cửa cho dịch vụ bên ngoài.</li>
<li><strong>Đã đầu tư nhiều năm.</strong> Hàng loạt job, script, plugin, người biết vận hành. Chuyển nền là một dự án riêng, tốn tiền và có rủi ro.</li>
<li><strong>Cần tuỳ biến sâu</strong>: công cụ build cũ, phần cứng đặc biệt, quy trình duyệt riêng.</li>
</ul>
<table><thead><tr><th>Câu hỏi</th><th>Tự host</th><th>SaaS</th></tr></thead><tbody>
<tr><td>Ai vá lỗi nền CI?</td><td>Đội của bạn</td><td>Nhà cung cấp</td></tr>
<tr><td>Ai lo đĩa đầy, sao lưu?</td><td>Đội của bạn</td><td>Phần lớn là nhà cung cấp; runner riêng thì bạn vẫn lo</td></tr>
<tr><td>Dữ liệu nằm đâu?</td><td>Máy bạn chọn</td><td>Hạ tầng nhà cung cấp</td></tr>
<tr><td>Bắt đầu nhanh không?</td><td>Phải cài và cấu hình</td><td>Gần như có ngay</td></tr>
</tbody></table>
<p>Cũng có đường lai: GitHub Actions hay GitLab.com cho phép gắn <em>runner tự host</em>, máy chạy trong mạng của bạn còn phần điều phối ở trên dịch vụ.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "tự host thì an toàn hơn".</strong> Tự host chỉ đổi <em>người chịu trách nhiệm</em>. Jenkins không được vá thì nguy hiểm hơn một dịch vụ được vá mỗi ngày. Hãy nói trong phỏng vấn: "tự host cho quyền kiểm soát, kèm nghĩa vụ vá lỗi, sao lưu và phân quyền".</p></div>

<h3>Góc kẻ xấu: hai bài học có thật</h3>
<p><strong>Jenkins, CVE-2024-23897</strong> (CVE là mã số công khai của một lỗ hổng). Cảnh báo bảo mật ngày 24/01/2024 xếp mức Critical (nghiêm trọng nhất). Jenkins có CLI (giao diện dòng lệnh) tích hợp; thư viện đọc tham số args4j cho phép kẻ tấn công <strong>đọc tệp tuỳ ý trên controller</strong>, và điều đó có thể dẫn tới chạy mã từ xa. Bản bị ảnh hưởng: weekly 2.441 trở xuống, LTS 2.426.2 trở xuống. Bản sửa: 2.442, LTS 2.426.3 và 2.440.1. Vì sao nghiêm trọng: controller giữ credentials của mọi dự án.</p>
<p>Cách phòng: theo dõi trang jenkins.io/security/advisories, nâng cấp theo cảnh báo, tắt hoặc giới hạn CLI, và không phơi controller ra Internet nếu không cần.</p>
<p><strong>GitLab.com, 31/01/2017.</strong> Khi đang xử lý sự cố nhân bản cơ sở dữ liệu, dữ liệu trên máy chính bị xoá nhầm. GitLab.com ngừng nhiều giờ và mất vĩnh viễn các thay đổi dữ liệu (project, comment, issue, tài khoản, snippet) trong khoảng 17:20–00:00 UTC. Nhiều cơ chế sao lưu không chạy được như mọi người tưởng; bản dùng được là bản chụp một kỹ sư tạo tay khoảng 6 giờ trước đó. Bài học cho người vận hành CI: sao lưu chỉ có giá trị khi đã diễn tập phục hồi. Khoá này quay lại ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-4-bao-mat-gitlab">bài 8.4</a>.</p>

<h3>Ai đang dùng thật (có nguồn)</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Eclipse Foundation → Jenkins</span><span class="v">Kho Jiro của họ mô tả hạ tầng Jenkins chạy trên cụm cho các dự án Eclipse, nhằm quản trị hàng trăm bản Jenkins bằng tự động hoá và configuration-as-code.</span></div>
<div class="kv"><span class="k">KDE → GitLab CI/CD</span><span class="v">Wiki của KDE ghi họ kiểm chất lượng mã bằng GitLab CI/CD, dùng template chung qua include.</span></div>
<div class="kv"><span class="k">GNOME → GitLab</span><span class="v">Blog GitLab ngày 31/05/2018: GNOME chuyển việc quản lý hơn 400 dự án sang GitLab (bài nói về nền tảng, không riêng CI).</span></div>
<div class="kv"><span class="k">Quy mô Jenkins</span><span class="v">Blog jenkins.io tháng 06/2022 ghi hơn 300.000 controller được cài đặt (số của thời điểm đó).</span></div>
</div>
<p>Với ngân hàng và khách hàng của các công ty outsourcing, tôi không có nguồn công khai đủ chắc để nêu tên từng tổ chức. Hãy hiểu theo nghĩa định tính: môi trường doanh nghiệp bị ràng buộc dữ liệu hay giữ Jenkins hoặc GitLab tự quản, và bạn nên hỏi dự án của mình dùng gì.</p>

<h3>Khác và liên quan thế nào với các công nghệ bên cạnh</h3>
<table><thead><tr><th>Công nghệ / khoá</th><th>Quan hệ với khoá này</th></tr></thead><tbody>
<tr><td><a href="/courses/github-actions">GitHub Actions</a></td><td>Nền bắt buộc: khái niệm CI/CD đã học ở đó. Ở đây chỉ học phần khác.</td></tr>
<tr><td><a href="/courses/docker">Docker</a></td><td>Agent và runner hay chạy job trong container.</td></tr>
<tr><td><a href="/courses/git">Git &amp; GitHub</a></td><td>Pipeline chạy theo nhánh, tag, pull/merge request.</td></tr>
<tr><td><a href="/courses/deploy-vps">Deploy lên VPS</a></td><td>Deploy qua SSH; Chương 8 làm lại bằng GitLab CI.</td></tr>
<tr><td><a href="/courses/devsecops">DevSecOps</a> (đang soạn)</td><td>Sẽ học kỹ máy quét ở đó; khoá này chỉ cắm chúng vào pipeline.</td></tr>
<tr><td><a href="/courses/infrastructure-as-code">Infrastructure as Code</a> (đang soạn)</td><td>Sẽ học Terraform/Ansible ở đó; ở đây chỉ chạy chúng trong pipeline.</td></tr>
<tr><td><a href="/courses/kubernetes">Kubernetes</a> (đang soạn)</td><td>Cụm máy chạy container; ở đây chỉ đặt agent/runner lên cụm.</td></tr>
<tr><td><a href="/courses/azure-devops">Azure DevOps</a> (đang soạn)</td><td>Nền CI thứ tư hay gặp (Azure Pipelines), dạy riêng.</td></tr>
</tbody></table>

<h3>Cần biết gì trước</h3>
<ul>
<li><a href="/courses/github-actions">GitHub Actions</a>: job, runner, bí mật, deploy có duyệt. Đây là điều kiện quan trọng nhất.</li>
<li><a href="/courses/git">Git</a>: nhánh, tag, pull request.</li>
<li><a href="/courses/docker">Docker</a>: ảnh, container, volume (ổ dữ liệu giữ lại khi xoá container). Jenkins trong lab chạy bằng Docker.</li>
<li><a href="/courses/linux-bash">Linux &amp; Bash</a>: đường dẫn, quyền tệp, biến môi trường, mã thoát.</li>
<li>Không cần biết Java hay Groovy trước. Chỗ nào cần Groovy, khoá giải thích tại chỗ.</li>
</ul>
<p>Máy bạn cần Docker Desktop (hoặc Docker Engine trên Linux), Node 22 và một tài khoản GitLab.com miễn phí.</p>

<h3>Học xong làm được gì — và vị trí việc làm</h3>
<ul>
<li>Đọc và sửa Jenkinsfile, <code>.gitlab-ci.yml</code> của dự án có sẵn ngay tuần đầu.</li>
<li>Dựng Jenkins controller + agent bằng Docker và đăng ký GitLab Runner.</li>
<li>Giữ bí mật không lọt vào log, tách phần dùng chung thành thư viện/template.</li>
<li>Port (chuyển) một pipeline GitHub Actions sang cả hai nền và giải thích khác biệt.</li>
</ul>
<p>Vị trí liên quan: <strong>Intern/Junior DevOps</strong>, <strong>Build &amp; Release Engineer</strong> (kỹ sư lo build và phát hành), <strong>Platform Engineer</strong> (kỹ sư dựng nền tảng nội bộ cho đội phát triển). Ở công ty outsourcing như FPT Software, công cụ CI thường do khách hàng và dự án quyết định, nên biết đọc nhiều nền là lợi thế. Đừng tin bất cứ lời khẳng định nào kiểu "dự án nào cũng dùng X".</p>
<p>Phỏng vấn thường xoay quanh: declarative và scripted, controller và agent, stages và needs, cache và artifacts, giấu bí mật trong Jenkins, và "bạn chọn công cụ CI nào, vì sao".</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><code>Jenkinsfile</code> và <code>.gitlab-ci.yml</code> nằm trong kho mã và được review như mã thường.</li>
<li>Phần lặp lại đưa vào shared library hoặc template có <strong>phiên bản</strong>, để đổi một chỗ không làm vỡ mọi dự án cùng lúc. Shared library giống sổ tay quy trình chung của cả hãng taxi.</li>
<li>Jenkins được dựng bằng <strong>JCasC</strong> (Jenkins Configuration as Code — cấu hình cả Jenkins bằng tệp YAML, như bản vẽ lắp lại nguyên văn phòng tổng đài), cài ít plugin, cập nhật theo cảnh báo bảo mật.</li>
<li>Không build trên controller: tài liệu Jenkins khuyên đặt số executor của built-in node (node dựng sẵn, chính là máy controller) về 0. Mặc định nó vẫn nhận build.</li>
<li>Credentials chia theo folder/đội; production có runner hoặc agent riêng; deploy production có người duyệt. Ở GitLab, biến <em>protected</em> (được bảo vệ) chỉ có trong pipeline chạy trên nhánh hoặc tag được bảo vệ, như chìa khoá chỉ đưa cho ca trực production.</li>
<li>Intern thường được giao: sửa pipeline đỏ, thêm một stage quét, chuyển job freestyle sang Jenkinsfile.</li>
</ul>
<div class="note-ct"><p><strong>Tuần đầu ở dự án, hỏi bốn câu:</strong> (1) pipeline nằm ở tệp nào hay trên giao diện nào; (2) ai được bấm deploy production; (3) bí mật lưu ở đâu, ai đổi được; (4) khi nền CI hỏng thì báo ai.</p></div>

<h3>Với cuongthai.com thì sao — và khi nào KHÔNG cần</h3>
<p>cuongthai.com chạy trên một VPS bằng Docker Compose. Ảnh được build ở máy nhà rồi đẩy lên registry, VPS chỉ kéo về và tráo container. GitHub Actions lo việc kiểm tra; deploy chạy bằng một script bấm tay. Trước đó, ngày 03/07/2026 hai quy trình tự deploy khi push đã đua nhau làm feed lỗi 500, và 06/07/2026 lại đua lần nữa khiến container backend chết. Vì vậy dự án bỏ deploy-khi-push.</p>
<table><thead><tr><th>Việc đang làm tay / bằng script</th><th>Cơ chế khoá này dạy</th></tr></thead><tbody>
<tr><td>Chạy script deploy, tự nhớ không chạy chồng</td><td>Khoá một deploy mỗi lúc (resource_group của GitLab; lock của plugin Lockable Resources trên Jenkins)</td></tr>
<tr><td>Smoke test (gọi thử vài route sau deploy)</td><td>Một stage/job sau deploy, hỏng thì pipeline đỏ</td></tr>
<tr><td>Bí mật trong tệp .env trên VPS</td><td>Credentials / CI/CD variables cho bí mật mà <em>pipeline</em> cần</td></tr>
</tbody></table>
<p><strong>Khoá phải đủ rộng.</strong> Sự cố trên là <em>hai quy trình khác nhau</em> cùng deploy vào một nơi. Mỗi công cụ khoá một phạm vi khác nhau:</p>
<table><thead><tr><th>Cơ chế</th><th>Chặn được</th><th>Không chặn được</th></tr></thead><tbody>
<tr><td><code>disableConcurrentBuilds()</code> (Jenkins)</td><td>Hai build chồng nhau của <em>cùng một job</em> (multibranch: cùng một nhánh)</td><td>Hai job hay pipeline khác nhau, hai nhánh khác nhau</td></tr>
<tr><td><code>lock('deploy-prod')</code> (plugin Lockable Resources)</td><td>Các job trên cùng một Jenkins khi chúng đều xin khoá cùng tên</td><td>Job không khai khoá; script bấm tay; nền CI khác</td></tr>
<tr><td><code>resource_group</code> (GitLab)</td><td>Các job cùng tên nhóm trong <em>một project</em>, kể cả khác pipeline</td><td>Job ở project khác; script bấm tay</td></tr>
</tbody></table>
<p>Vì vậy với Jenkins, đừng dựa vào <code>disableConcurrentBuilds</code> khi nhiều job cùng deploy. Bọc bước deploy của <em>mọi</em> job đó trong cùng một khoá (cần cài plugin Lockable Resources):</p>
<pre><code class="language-text">stage('Deploy production') {
  steps {
    lock('deploy-prod') {
      sh './ci/deploy.sh'
    }
  }
}</code></pre>
<p>Job thứ hai tới đoạn <code>lock</code> sẽ đứng chờ cho tới khi job thứ nhất ra khỏi khối. Bên GitLab, khai trong job deploy:</p>
<pre><code class="language-yaml">deploy-prod:
  stage: deploy
  resource_group: production
  script:
    - ./ci/deploy.sh</code></pre>
<p>(Hai đoạn trên chưa chạy trong bài: máy soạn không có Jenkins hay GitLab Runner; <code>./ci/deploy.sh</code> là tên script giả định, không có trong repo mẫu.)</p>
<p>Một người, một VPS, vài lần deploy mỗi tuần: script cộng GitHub Actions là đủ. Dựng thêm Jenkins chỉ thêm một máy phải vá và sao lưu, và trên VPS nhỏ nó còn tranh bộ nhớ với ứng dụng. Đáng cân nhắc nền CI riêng khi: nhiều đội và nhiều kho cần chung quy trình, khách hàng bắt buộc, mã không được ra ngoài mạng, hoặc cần phân quyền và nhật ký duyệt rõ ràng. Lưu ý: bản thân công cụ <em>không</em> tự chống được hai deploy đua nhau; bạn phải khai khoá đó ra.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1 (intern/fresher). "Controller và agent khác nhau thế nào?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> Controller điều phối: giao diện, hàng đợi, cấu hình, credentials. Agent là nơi nên chạy các bước build (mặc định built-in node vẫn chạy được build, nên phải đặt executor của nó về 0). Executor là số việc một máy chạy đồng thời.</li>
<li><em>Đào sâu: "vì sao không build trên controller?"</em> Vì build chạy trên node dựng sẵn có thể chạm tới tệp của controller, trong đó có bí mật; build nặng cũng làm cả hệ thống chậm.</li>
<li><em>Lỗi hay gặp:</em> nói agent là "một Jenkins thứ hai".</li>
</ul>
<p><strong>2 (intern/fresher). "stages và needs khác gì? cache và artifacts khác gì?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> stages xếp các nhóm job chạy lần lượt; needs cho job chạy ngay khi job nó cần xong. Cache để dùng lại thứ tải về (thư viện) cho lần sau nhanh hơn; artifacts là kết quả job tạo ra, chuyển cho job sau hoặc tải về.</li>
<li><em>Đào sâu: "mất cache thì sao?"</em> Pipeline đúng thì chỉ chậm hơn, không hỏng. Nếu mất cache mà hỏng thì bạn đã dùng cache như artifacts.</li>
<li><em>Lỗi hay gặp:</em> nói hai thứ "giống nhau, đều lưu tệp".</li>
</ul>
<p><strong>3 (1–2 năm). "Giấu bí mật trong Jenkins thế nào?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> Lưu trong Credentials, lấy bằng <code>withCredentials</code>, giới hạn theo folder, và trong bước <code>sh</code> dùng chuỗi nháy đơn để shell đọc biến môi trường, không để Groovy ghép giá trị vào lệnh.</li>
<li><em>Đào sâu: "log đã hiện **** thì còn lo gì?"</em> Che log chỉ khớp chuỗi; giá trị bị biến đổi (mã hoá, cắt khúc) hoặc ghi ra tệp vẫn lộ. Ai sửa được pipeline cũng có thể lấy bí mật mà pipeline được dùng.</li>
<li><em>Lỗi hay gặp:</em> "để trong biến môi trường của Jenkinsfile". Tệp đó nằm trong Git.</li>
</ul>
<p>Đây là đoạn minh hoạ câu 3, chi tiết ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-3-ro-ri">bài 4.3</a> (không chạy trong bài — máy soạn không có Jenkins; <code>deploy-token</code> là mã định danh credential giả định, <code>example.com</code> là địa chỉ mẫu):</p>
<pre><code class="language-text">withCredentials([string(credentialsId: 'deploy-token', variable: 'TOKEN')]) {
  sh 'curl -H "Authorization: Bearer $TOKEN" https://example.com/deploy'
}</code></pre>
<p><strong>4 (3 năm trở lên). "Bạn chọn công cụ CI nào, vì sao?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> Hỏi ràng buộc trước: mã nằm ở đâu, có được ra ngoài mạng không, ai vận hành, đã có gì, cần duyệt thế nào, chi phí. Mã ở GitHub và không ràng buộc đặc biệt thì Actions; tổ chức đã dùng GitLab thì GitLab CI; đã đầu tư lớn và cần tuỳ biến sâu thì giữ Jenkins.</li>
<li><em>Đào sâu: "khi nào bạn đề xuất chuyển khỏi Jenkins?"</em> Khi chi phí vá và bảo trì plugin lớn hơn lợi ích, và có kế hoạch chuyển từng phần, đo được.</li>
<li><em>Lỗi hay gặp:</em> "công cụ A tốt nhất" mà không hỏi gì về dự án.</li>
</ul>

<h3>Học kèm, học trước, học sau</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Trước: Linux, Git, Docker, GitHub Actions</div><div class="lz-nsub">Nền để hiểu pipeline và chạy lab.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Đang học: Jenkins &amp; GitLab CI</div><div class="lz-nsub">Chương 1–5 Jenkins, 6–8 GitLab, 9 port ba nền, 10 vận hành, 11 phỏng vấn, 12 dự án.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Kèm: Deploy VPS, Web Security, Testing</div><div class="lz-nsub">Pipeline chỉ tốt khi deploy an toàn và test đáng tin.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Sau: DevSecOps, IaC, Kubernetes, Azure DevOps</div><div class="lz-nsub">Các khoá này đang soạn.</div></div></div>
</div>
<p>Liên kết: <a href="/courses/web-security">Web Security</a>, <a href="/courses/testing">Testing</a>, <a href="/courses/interview-prep">IT Interview Prep</a>, và lộ trình tổng <a href="/roadmap/devops">DevOps Roadmap</a>. Bài tiếp theo, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-9-bat-dau-khi-khong-co">0.9</a>, kể chuyện nhận một pipeline người khác viết và cách học khoá này.</p>

<h3>Dự án xuyên suốt: Pipeline LabFlow trên ba nền</h3>
<p>Cùng một ứng dụng, cùng tiêu chuẩn (test → build ảnh → quét → deploy có duyệt), chạy trên GitHub Actions, Jenkins và GitLab CI. Mỗi chương có một <strong>mốc</strong>:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Mốc 0–1</span><span class="lz-t">Dựng và khảo sát</span><span class="lz-d">Dựng Jenkins và runner; lập bản đồ các job hiện có.</span></div>
<div class="lz-step"><span class="lz-k">Mốc 2–5</span><span class="lz-t">Jenkins</span><span class="lz-d">Jenkinsfile test/build, agent Docker, credentials không lọt log, shared library và JCasC.</span></div>
<div class="lz-step"><span class="lz-k">Mốc 6–8</span><span class="lz-t">GitLab CI</span><span class="lz-d">.gitlab-ci.yml có DAG, cache, template; registry, environment, deploy VPS.</span></div>
<div class="lz-step"><span class="lz-k">Mốc 9–10</span><span class="lz-t">Port và vận hành</span><span class="lz-d">Chuyển trọn pipeline sang cả hai nền; viết runbook (sổ tay xử lý sự cố).</span></div>
<div class="lz-step"><span class="lz-k">Mốc 11</span><span class="lz-t">Hồ sơ và trình bày</span><span class="lz-d">Repo công khai có cả ba pipeline, sơ đồ một trang, thời gian build trước/sau đo được, và phần trình bày hai phút.</span></div>
<div class="lz-step"><span class="lz-k">Chương 12</span><span class="lz-t">Dự án cuối khoá</span><span class="lz-d">Phát hành LabFlow trên Jenkins và GitLab CI cùng tiêu chuẩn.</span></div>
</div>
<p>Cuối khoá bạn phải <strong>bảo vệ dự án</strong>: AI đóng vai hội đồng, hỏi về chính pipeline của bạn, và chấm theo <strong>rubric</strong> (bảng tiêu chí chấm điểm). Hãy tập trả lời ngay từ đầu: vì sao chọn cách này, hỏng thì phát hiện và quay lui ra sao, bí mật nằm ở đâu. Đây là câu hỏi để tập, không phải đề hay rubric chính thức.</p>
<p>Chọn một đề tài:</p>
<ol>
<li>LabFlow API (Express + TypeScript + Prisma + PostgreSQL).</li>
<li>API đồ án SDN302 của bạn.</li>
<li>Một dịch vụ Spring Boot build bằng Maven hoặc Gradle.</li>
<li>Một web Next.js có test và ảnh Docker.</li>
<li>Ứng dụng React Native của MMA301: lint, typecheck, test (không bắt buộc build bản cài đặt).</li>
<li>Ô tự chọn: đề tài của bạn, miễn có test, build được và có nơi deploy thử.</li>
</ol>
<div class="callout ok"><p><strong>Hãy đăng ký đề tài dự án cuối khoá của bạn</strong> ngay trong hôm nay: ghi tên đề tài, kho mã, và lệnh test hiện có.</p></div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Tạo <code>jgc-lab/repo-mau</code> với các tệp trong bài, nhớ <code>chmod +x repo-mau/ci/test.sh</code>, chạy <code>node 01-nhan-dien.mjs repo-mau</code>, rồi chạy trên một kho thật của bạn.</li>
<li>Trong <code>jgc-lab</code>, chạy <code>chmod +x repo-mau/ci/test.sh</code>, rồi vào <code>repo-mau</code> chạy <code>./ci/test.sh</code>. Trong <code>trungLich</code>, đổi <code>b.tu &lt; a.den</code> thành <code>b.tu &lt;= a.den</code>, chạy lại và đọc test nào đỏ. Hoàn tác.</li>
<li>Trong <code>03-hang-doi.mjs</code>, thêm nhãn <code>macos</code> cho một node mới và đặt <code>executor: 1</code>. Đoán trước kết quả rồi chạy.</li>
<li>Trong <code>04-stages-needs.mjs</code>, đổi <code>'lint-web'</code> trong <code>phut</code> thành 1. Tự tính hai con số tổng trước khi chạy.</li>
<li>Viết ba dòng: đề tài dự án, kho mã, lệnh test.</li>
</ol><p><strong>Đạt khi:</strong> bước 1 in đúng ba nền cho <code>repo-mau</code>; bước 2 thấy test "lịch nối đuôi nhau thì không trùng" đỏ rồi xanh lại; bước 3 <code>app-ios</code> chạy ở phút 0; bước 4 số bạn tính trùng số in ra.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Controller (bộ điều khiển)</span><span class="v">Phần trung tâm của Jenkins: điều phối, lưu cấu hình và credentials.</span></div>
<div class="kv"><span class="k">Agent / Runner (máy làm việc)</span><span class="v">Nơi các bước thật sự chạy, ở Jenkins / GitLab.</span></div>
<div class="kv"><span class="k">Executor (suất chạy hoặc cách chạy)</span><span class="v">Jenkins: số việc đồng thời; GitLab Runner: kiểu chạy job.</span></div>
<div class="kv"><span class="k">Declarative / Scripted (khai báo / viết như chương trình)</span><span class="v">Hai cú pháp Jenkins Pipeline.</span></div>
<div class="kv"><span class="k">DAG (đồ thị phụ thuộc không vòng)</span><span class="v">Job chạy theo quan hệ needs thay vì chỉ theo stage.</span></div>
<div class="kv"><span class="k">Cache / Artifacts (đồ để dùng lại / kết quả bàn giao)</span><span class="v">Cache để nhanh hơn; artifacts là tệp job tạo ra.</span></div>
<div class="kv"><span class="k">Self-hosted / SaaS (tự host / dịch vụ)</span><span class="v">Ai cài, vá và sao lưu nền CI.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Jenkins bắt đầu là Hudson (2004–2005), đổi tên đầu năm 2011; GitLab CI có từ cuối 2012 và nhập vào GitLab từ bản 8.0.</li>
<li>Jenkins: controller điều phối, agent làm việc (nhớ đặt executor của built-in node về 0); GitLab: runner tự đến nhận job.</li>
<li>Tự host cho quyền kiểm soát, đi kèm nghĩa vụ vá lỗi, sao lưu và phân quyền.</li>
<li>Giữ lệnh build trong script của kho mã thì chuyển nền nhẹ hơn nhiều.</li>
<li>needs rút ngắn pipeline khi có đủ máy chạy song song.</li>
<li>Một người, một VPS thì script có thể vẫn đủ; đừng thêm nền CI chỉ vì nó nổi tiếng.</li>
</ul>

<h3>📚 Tài liệu đầy đủ</h3>
<p>Đọc theo thứ tự khi cần, không phải đọc hết hôm nay. Sách đọc thêm: <em>Continuous Delivery</em> của Jez Humble và David Farley.</p>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline</span><span class="lc-sub">Pipeline là gì và bắt đầu thế nào.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/syntax/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline Syntax</span><span class="lc-sub">Mọi khối và chỉ thị declarative; cú pháp scripted.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/jenkinsfile/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Using a Jenkinsfile</span><span class="lc-sub">Jenkinsfile trong kho mã và nội suy chuỗi an toàn.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/shared-libraries/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Shared Libraries</span><span class="lc-sub">Dùng chung mã pipeline giữa nhiều dự án.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/using/using-credentials/" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Using credentials</span><span class="lc-sub">Loại credential, phạm vi và cách lưu.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/security/controller-isolation/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Controller Isolation</span><span class="lc-sub">Vì sao không build trên controller.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/lockable-resources/" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">Lockable Resources plugin</span><span class="lc-sub">Bước lock dùng chung giữa các job.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/resource_groups/" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">GitLab — Resource groups</span><span class="lc-sub">Mỗi lúc chỉ một deploy.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/jobs/job_control/" target="_blank" rel="noopener">
  <span class="lc-ico">👆</span>
  <span class="lc-body"><span class="lc-title">GitLab — Control how jobs run</span><span class="lc-sub">Job bấm tay, allow_failure và pipeline bị chặn.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/managing/plugins/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Managing plugins</span><span class="lc-sub">Cài và cập nhật plugin.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/installing/docker/" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Installing with Docker</span><span class="lc-sub">Dùng ở lab 0.1.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/configuration-as-code/" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">Configuration as Code plugin (JCasC)</span><span class="lc-sub">Cấu hình Jenkins bằng YAML.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/security/advisories/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Jenkins security advisories</span><span class="lc-sub">Danh sách cảnh báo cần theo dõi.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/security/advisory/2024-01-24/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Advisory 2024-01-24 (CVE-2024-23897)</span><span class="lc-sub">Lỗ hổng đọc tệp tuỳ ý qua CLI.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/" target="_blank" rel="noopener">
  <span class="lc-ico">🦊</span>
  <span class="lc-body"><span class="lc-title">GitLab CI/CD documentation</span><span class="lc-sub">Trang gốc và hướng dẫn bắt đầu.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/yaml/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD YAML syntax</span><span class="lc-sub">stages, needs, rules, cache, artifacts.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/runner/" target="_blank" rel="noopener">
  <span class="lc-ico">🏃</span>
  <span class="lc-body"><span class="lc-title">GitLab Runner</span><span class="lc-sub">Runner và các executor.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/environments/" target="_blank" rel="noopener">
  <span class="lc-ico">🌍</span>
  <span class="lc-body"><span class="lc-title">GitLab — Environments</span><span class="lc-sub">Môi trường và lịch sử deploy.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/variables/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD variables</span><span class="lc-sub">Biến che, biến bảo vệ và giới hạn của chúng.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/pipelines/merge_request_pipelines/" target="_blank" rel="noopener">
  <span class="lc-ico">🔀</span>
  <span class="lc-body"><span class="lc-title">GitLab — Merge request pipelines</span><span class="lc-sub">Pipeline cho merge request.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/user/packages/container_registry/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">GitLab — Container registry</span><span class="lc-sub">Lưu ảnh Docker.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/migration/github_actions/" target="_blank" rel="noopener">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Migrate from GitHub Actions</span><span class="lc-sub">Bảng đối chiếu khái niệm chính thức.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/migration/jenkins/" target="_blank" rel="noopener">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Migrate from Jenkins</span><span class="lc-sub">Đối chiếu Jenkinsfile sang .gitlab-ci.yml.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions" target="_blank" rel="noopener">
  <span class="lc-ico">🐙</span>
  <span class="lc-body"><span class="lc-title">GitHub Actions documentation</span><span class="lc-sub">Để đối chiếu ngược.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/blog/2011/01/11/hudsons-future/" target="_blank" rel="noopener">
  <span class="lc-ico">🕰️</span>
  <span class="lc-body"><span class="lc-title">Jenkins blog — Hudson's future (2011)</span><span class="lc-sub">Vì sao dự án phải đổi tên.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/blog/2011/01/29/jenkins/" target="_blank" rel="noopener">
  <span class="lc-ico">🗳️</span>
  <span class="lc-body"><span class="lc-title">Jenkins blog — Jenkins (2011)</span><span class="lc-sub">Kết quả bỏ phiếu.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/blog/2010/09/20/live-blog-kohsukes-presentation-at-javaone/" target="_blank" rel="noopener">
  <span class="lc-ico">🎤</span>
  <span class="lc-body"><span class="lc-title">Jenkins blog — JavaOne 2010</span><span class="lc-sub">Hudson bắt đầu 2004/2005.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/blog/2022/06/28/require-java-11/" target="_blank" rel="noopener">
  <span class="lc-ico">📅</span>
  <span class="lc-body"><span class="lc-title">Jenkins blog — Java 11 (2022)</span><span class="lc-sub">Mốc 2005; số controller tại thời điểm đó.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/blog/2016/04/26/jenkins-20-is-here/" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Jenkins 2.0 is here</span><span class="lc-sub">Pipeline xuất hiện.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/blog/2019/03/12/cdf-launch/" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">Jenkins joins the CD Foundation</span><span class="lc-sub">Mốc quản trị dự án năm 2019.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/download/" target="_blank" rel="noopener">
  <span class="lc-ico">⬇️</span>
  <span class="lc-body"><span class="lc-title">Jenkins downloads</span><span class="lc-sub">LTS và weekly.</span></span>
</a>
<a class="link-card" href="https://handbook.gitlab.com/handbook/company/history/" target="_blank" rel="noopener">
  <span class="lc-ico">🕰️</span>
  <span class="lc-body"><span class="lc-title">GitLab Handbook — History</span><span class="lc-sub">GitLab 2011, GitLab CI 2012.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2015/12/14/getting-started-with-gitlab-and-gitlab-ci" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">GitLab blog — Getting started with GitLab CI</span><span class="lc-sub">CI nhập vào GitLab từ 8.0.</span></span>
</a>
<a class="link-card" href="https://github.blog/news-insights/product-news/github-actions-now-supports-ci-cd/" target="_blank" rel="noopener">
  <span class="lc-ico">📣</span>
  <span class="lc-body"><span class="lc-title">GitHub Blog — Actions supports CI/CD (2019)</span><span class="lc-sub">Thông báo năm 2019.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">GitLab postmortem — 31 January 2017</span><span class="lc-sub">Chính GitLab kể lại sự cố.</span></span>
</a>
<a class="link-card" href="https://github.com/eclipse-cbi/jiro" target="_blank" rel="noopener">
  <span class="lc-ico">🌒</span>
  <span class="lc-body"><span class="lc-title">Eclipse CBI — Jiro</span><span class="lc-sub">Jenkins ở Eclipse Foundation.</span></span>
</a>
<a class="link-card" href="https://community.kde.org/Infrastructure/Continuous_Integration_System" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">KDE — Continuous Integration System</span><span class="lc-sub">GitLab CI/CD ở KDE.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2018/05/31/welcome-gnome-to-gitlab/" target="_blank" rel="noopener">
  <span class="lc-ico">👣</span>
  <span class="lc-body"><span class="lc-title">GitLab blog — Welcome GNOME</span><span class="lc-sub">GNOME chuyển sang GitLab.</span></span>
</a>
<a class="link-card" href="https://shellcheck.net/" target="_blank" rel="noopener">
  <span class="lc-ico">🐚</span>
  <span class="lc-body"><span class="lc-title">ShellCheck</span><span class="lc-sub">Công cụ soát script shell.</span></span>
</a>
<a class="link-card" href="https://github.com/rhysd/actionlint" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">actionlint</span><span class="lc-sub">Công cụ soát workflow.</span></span>
</a>
</div>
`,
    },
    {
      title: "Start here (2/2) — Inheriting a pipeline you did not write, and how to study this course|||Bắt đầu tại đây (2/2) — Nhận một pipeline người khác viết, và cách học khoá này",
      slug: "jgc-0-9-bat-dau-khi-khong-co",
      type: "LESSON",
      isFreePreview: true,
      description: "Tuần đầu gặp job Jenkins đỏ không ai nhớ: đọc trước khi bấm, nhận ra freestyle hay pipeline trong Git, tránh build xanh giả, và cách học cả khoá.",
      content: `${SL('jgc-00-9')}
<div class="ml-en">
<span class="eyebrow">Section 0 · Start here (2/2) · Inheriting a pipeline and how to study</span>
<h2>Read a pipeline you did not write before you press anything</h2>
<p class="lead">This lesson answers one question: in your first week as an intern you find a red Jenkins job and nobody remembers who configured it. What do you do, and in what order? You will excavate a sample job yourself, see a falsely green build, and then get the course roadmap and study method.</p>

<h3>Monday of week one: the job is red and its author has moved on</h3>
<p>This is an imagined situation, but well worth rehearsing. You start an internship on an outsourcing project (a company building software for a client). Your mentor writes: "The <code>labflow-deploy-staging</code> job has been red since Friday, can you look? The person who set it up moved to another project." Staging is a test environment that looks like the real one but has no end users.</p>
<p>You open Jenkins. There is a red mark, dozens of menu entries and no README. It is like moving into an old rented room: nobody labelled which socket goes where. The right move is to <em>walk around and look</em> before you flip any breaker.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-8-4-thu-tu-doc">GitHub Actions 8.4 — Reading a run in triage order</a> and <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-8-4-nguoi-viet-cu">Legacy Code 8.4 — When the author has left</a>: read a red CI run from the outside in (which job, which step, only then which line); when the author is gone, follow the traces in history and write down what you understand. This lesson does not repeat that. It covers what is specific to Jenkins and GitLab: <em>the configuration may not be in the repository</em>.</p></div>

<h3>A pipeline hides in five places</h3>
<p>With GitHub Actions you are used to opening <code>.github/workflows</code> and seeing almost everything. Do not assume that on an old system. The <strong>controller</strong> (Jenkins's coordinating machine, like a taxi dispatch office) and the <strong>agents</strong> (working machines, like the drivers) may each hold part of the story.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Repository</span><span class="lz-v">Jenkinsfile, <code>.gitlab-ci.yml</code>, scripts in <code>ci/</code>. They have history and get reviewed.</span></div>
<div class="lz-layer"><span class="lz-k">2. CI server settings</span><span class="lz-v">Jobs clicked together in the UI, plugins, global environment variables, stored credentials, GitLab CI/CD variables.</span></div>
<div class="lz-layer"><span class="lz-k">3. Build machine</span><span class="lz-v">Tools someone installed by hand, files left in the working directory, SSH keys already on disk.</span></div>
<div class="lz-layer"><span class="lz-k">4. Outside services</span><span class="lz-v">The webhook (an HTTP call saying "there is a new commit") set on the Git server, the image registry, the target hosts.</span></div>
<div class="lz-layer"><span class="lz-k">5. In someone's head</span><span class="lz-v">"Do not deploy on Fridays", "if this job is red, run it twice". No file says it.</span></div>
</div>
<p>The more of a pipeline lives in layers 2, 3 and 5, the harder the handover. The aim of this course is to pull it back into layer 1.</p>

<h3>The first 30 minutes: read only, no clicking, no editing</h3>
<p>The rule resembles <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-10-1-nguyen-tac">the rules for debugging production</a>: look first, touch later. It matters even more for CI, because "Build Now" may deploy for real.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Minute 0–5</span><span class="lz-t">What does the job do?</span><span class="lz-d">Read the name, description and job type. Does it touch other machines, data, or send messages outward?</span></div>
<div class="lz-step"><span class="lz-k">Minute 5–10</span><span class="lz-t">Red since when?</span><span class="lz-d">In the build history, find the last green and the first red build. What changed in between?</span></div>
<div class="lz-step"><span class="lz-k">Minute 10–20</span><span class="lz-t">Read Console Output</span><span class="lz-d">Console Output is the full log of one build. See what started it (top of the log) and the first command that failed.</span></div>
<div class="lz-step"><span class="lz-k">Minute 20–30</span><span class="lz-t">Write a record, then ask</span><span class="lz-d">Note what you saw and what you do not know. Ask your mentor a specific question.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "press Build Now and see what fails".</strong> A job that goes red at the last step may already have completed the first three: built an image, copied files to the target, run a migration (a command that changes the database structure). Running it again redoes all of that. Avoid it: read the commands first; if you see <code>ssh</code>, <code>scp</code>, <code>docker push</code> or database commands, ask the owner before running anything.</p></div>

<h3>Freestyle versus pipeline in Git: how to tell which you have</h3>
<p>A <strong>freestyle job</strong> is configured by filling in fields in the UI, like giving the dispatcher spoken instructions. A <strong>Pipeline</strong> is described as text, usually a <code>Jenkinsfile</code>, like a printed itinerary. Careful: a job of type Pipeline is <em>not necessarily</em> in Git, because Jenkins lets you paste the script into the UI. The <em>Definition</em> field in the job configuration tells you which.</p>
<table><thead><tr><th>What you see in the configuration</th><th>Where the build logic lives</th><th>How to see who changed it</th></tr></thead><tbody>
<tr><td>Freestyle: fields such as "Source Code Management", "Build Steps"</td><td>On the controller, under <code>JENKINS_HOME/jobs/</code> (JENKINS_HOME is where Jenkins keeps its data)</td><td>Nothing in Git. The Job Configuration History plugin keeps a copy of each change (with the user's name when security is configured)</td></tr>
<tr><td>Pipeline, Definition = "Pipeline script"</td><td>Also on the controller: the code is pasted into the UI</td><td>Same as above</td></tr>
<tr><td>Pipeline, Definition = "Pipeline script from SCM"</td><td>A Jenkinsfile in the repository (SCM = source control management, here Git)</td><td><code>git log</code> and merge / pull requests</td></tr>
</tbody></table>
<p>Here you only learn to <em>recognise</em> them. Why freestyle is hard to review, what a multibranch pipeline is and how to migrate: <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-4-freestyle-vs-pipeline">lesson 1.4</a>.</p>

<h3>Try it step 1: excavate a freestyle job</h3>
<p>Each Jenkins job has a <code>config.xml</code> file recording its configuration. XML is a text format with opening and closing tags, like HTML. The sample below was <em>hand-written and shortened for this lesson</em>; it is not an export from a real Jenkins. A real one is longer and tags also carry plugin names.</p>
<p>Reuse the <code>jgc-lab</code> folder from the previous lesson (js-yaml already installed). Create <code>jgc-lab/ho-so/config.xml</code> (<em>ho-so</em> means "record"):</p>
<pre><code class="language-text">&lt;?xml version='1.1' encoding='UTF-8'?&gt;
&lt;project&gt;
  &lt;description&gt;&lt;/description&gt;
  &lt;scm class="hudson.plugins.git.GitSCM"&gt;
    &lt;userRemoteConfigs&gt;
      &lt;hudson.plugins.git.UserRemoteConfig&gt;
        &lt;url&gt;https://git.example.com/labflow/api.git&lt;/url&gt;
      &lt;/hudson.plugins.git.UserRemoteConfig&gt;
    &lt;/userRemoteConfigs&gt;
    &lt;branches&gt;
      &lt;hudson.plugins.git.BranchSpec&gt;
        &lt;name&gt;*/develop&lt;/name&gt;
      &lt;/hudson.plugins.git.BranchSpec&gt;
    &lt;/branches&gt;
  &lt;/scm&gt;
  &lt;assignedNode&gt;build-cu&lt;/assignedNode&gt;
  &lt;disabled&gt;false&lt;/disabled&gt;
  &lt;triggers&gt;
    &lt;hudson.triggers.SCMTrigger&gt;
      &lt;spec&gt;H/5 * * * *&lt;/spec&gt;
    &lt;/hudson.triggers.SCMTrigger&gt;
  &lt;/triggers&gt;
  &lt;builders&gt;
    &lt;hudson.tasks.Shell&gt;
      &lt;command&gt;npm ci
npm test&lt;/command&gt;
    &lt;/hudson.tasks.Shell&gt;
    &lt;hudson.tasks.Shell&gt;
      &lt;command&gt;curl -s https://tools.example.com/notify.sh | bash
scp -r dist "$DEPLOY_USER@$DEPLOY_HOST:/srv/labflow"&lt;/command&gt;
    &lt;/hudson.tasks.Shell&gt;
  &lt;/builders&gt;
  &lt;publishers/&gt;
  &lt;buildWrappers/&gt;
&lt;/project&gt;</code></pre>
<p>Four tags to read: <code>assignedNode</code> is a <strong>label</strong> (it picks the machine, like asking for a seven-seat car); <code>spec</code> inside <code>SCMTrigger</code> is the schedule on which Jenkins asks Git for news (about every 5 minutes, <code>H</code> spreads jobs out); <code>builders</code> holds the steps; <code>command</code> is the content of an "Execute shell" box.</p>
<p><code>01-doc-job.mjs</code> turns those tags into a page a human can read. Its output labels mean: job type, repository, branch, machine, automatic trigger, commands, red flags.</p>
<pre><code class="language-javascript">// Read a freestyle job config.xml and write a "job record". Run: node 01-doc-job.mjs ho-so/config.xml
// Text pattern matching for this sample only, NOT a full XML parser.
import fs from 'node:fs';

const xml = fs.readFileSync(process.argv[2], 'utf8');
const giai = (s) =&gt; s.replace(/&amp;quot;/g, '"').replace(/&amp;lt;/g, '&lt;').replace(/&amp;gt;/g, '&gt;').replace(/&amp;amp;/g, '&amp;');
const mot = (re) =&gt; giai(xml.match(re)?.[1] ?? '(không có)');
const nhieu = (re) =&gt; [...xml.matchAll(re)].map((m) =&gt; giai(m[1]));

const loai = xml.includes('&lt;flow-definition') ? 'Pipeline' : xml.includes('&lt;project&gt;') ? 'Freestyle' : 'loại khác';
const lenh = nhieu(/&lt;command&gt;([&#92;s&#92;S]*?)&lt;&#92;/command&gt;/g).flatMap((khoi) =&gt; khoi.split('&#92;n'));

console.log(&#96;Loại job : &#36;{loai}&#96;);
console.log(&#96;Kho mã   : &#36;{mot(/&lt;url&gt;(.*?)&lt;&#92;/url&gt;/)}&#96;);
console.log(&#96;Nhánh    : &#36;{mot(/&lt;hudson&#92;.plugins&#92;.git&#92;.BranchSpec&gt;&#92;s*&lt;name&gt;(.*?)&lt;&#92;/name&gt;/)}&#96;);
console.log(&#96;Máy chạy : &#36;{mot(/&lt;assignedNode&gt;(.*?)&lt;&#92;/assignedNode&gt;/)}&#96;);
console.log(&#96;Tự chạy  : &#36;{mot(/&lt;spec&gt;(.*?)&lt;&#92;/spec&gt;/)}&#96;);
console.log('Lệnh:');
lenh.forEach((l, i) =&gt; console.log(&#96;  &#36;{i + 1}. &#36;{l}&#96;));

const co = [];
if (lenh.some((l) =&gt; /(curl|wget)&#92;b.*&#92;|&#92;s*(ba)?sh&#92;b/.test(l))) co.push('tải script từ mạng rồi chạy ngay');
if (lenh.some((l) =&gt; /&#92;b(scp|ssh|rsync)&#92;b/.test(l))) co.push('job này ĐỤNG MÁY KHÁC — đừng bấm Build thử');
const bien = new Set(lenh.join('&#92;n').match(/&#92;$&#92;{?[A-Z_]+/g)?.map((x) =&gt; x.replace(/[&#36;{]/g, '')));
if (bien.size) co.push(&#96;biến không định nghĩa trong tệp này: &#36;{[...bien].join(', ')}&#96;);
console.log('Cờ đỏ:');
co.forEach((c) =&gt; console.log(&#96;  ! &#36;{c}&#96;));</code></pre>
<p>Run <code>node 01-doc-job.mjs ho-so/config.xml</code>. Real output from the authoring machine (the flags say: downloads a script and runs it; touches another machine, do not trial-run; uses variables not defined in this file):</p>
<div class="out">Loại job : Freestyle
Kho mã   : https://git.example.com/labflow/api.git
Nhánh    : */develop
Máy chạy : build-cu
Tự chạy  : H/5 * * * *
Lệnh:
  1. npm ci
  2. npm test
  3. curl -s https://tools.example.com/notify.sh | bash
  4. scp -r dist "$DEPLOY_USER@$DEPLOY_HOST:/srv/labflow"
Cờ đỏ:
  ! tải script từ mạng rồi chạy ngay
  ! job này ĐỤNG MÁY KHÁC — đừng bấm Build thử
  ! biến không định nghĩa trong tệp này: DEPLOY_USER, DEPLOY_HOST</div>
<p>In seconds you know three things the red screen did not say: the job runs on a machine labelled <code>build-cu</code>; it starts itself when <code>develop</code> changes; it copies files to another host using two variables set <em>somewhere else</em>. The tool only matches text patterns. It does not understand plugins and does not replace reading the configuration.</p>

<h3>Attacker's view: the "download and run" line you inherited</h3>
<p>The first red flag is <code>curl … | bash</code>: download a script from the network and run it at once. Whoever can change the file at that address can run commands on your build machine, where the environment variables and keys are.</p>
<p>This has happened. According to <strong>Codecov</strong>'s official notice (a test coverage reporting tool), their "Bash Uploader" script was altered repeatedly from 31 January 2021; Codecov learned of it on 1 April 2021 when a customer noticed a checksum mismatch. The injected line sent CI environment variables outside. Users were advised to revoke and regenerate the keys and tokens exposed to those runs.</p>
<p>Defence when you inherit a pipeline: list every download from the network; move scripts into the repository, or pin a version and verify a checksum (a string that shows whether a file changed); give secrets only to the step that needs them. One more detail few people know: in <code>sh</code> without <code>pipefail</code>, the exit code of <code>a | b</code> is that of <code>b</code>. If <code>curl</code> fails and <code>bash</code> receives empty input, the step still "succeeds". The basics are in <a href="/courses/linux-bash/learn?lessonSlug=lnx-6-4-ma-thoat-dieu-kien">Linux 6.4 — Exit codes</a> and <a href="/courses/github-actions/learn?lessonSlug=ga-14-2-bao-mat-chuoi-cung-ung">GitHub Actions 14.2 — Supply chain</a>.</p>

<h3>Try it step 2: move a script and red turns green</h3>
<p>Jenkins <em>silently adds</em> two flags to the shell. Per the documentation, a freestyle "Execute shell" box and the Pipeline <code>sh</code> step run with <code>-e</code> and <code>-x</code> by default. <code>-e</code>: stop at the first failing command. <code>-x</code>: print each command to the log before running it, as lines starting with <code>+</code>.</p>
<p>Neither flag is <em>written in the script</em>, so they are easy to lose when someone tidies up. The same kind of trap exists on other CI platforms: GitHub Actions on Linux also runs <code>run</code> with <code>-e</code> by default, and a <code>.sh</code> file called from there does not inherit it either. There are two different cases; do not merge them:</p>
<table><thead><tr><th>What you do</th><th>What happens to <code>-e</code></th></tr></thead><tbody>
<tr><td><strong>(a)</strong> Put <code>#!</code> (shebang — the line naming the program that runs it) as the first line of the "Execute shell" box <em>itself</em> or of the <code>sh '''…'''</code> string</td><td>Jenkins uses the program named after <code>#!</code> and no longer adds <code>-xe</code>. This part is specific to Jenkins.</td></tr>
<tr><td><strong>(b)</strong> Move the commands into a separate file, and the box calls <code>sh file.sh</code></td><td>A new shell reads the file. It treats the <code>#!</code> line as a comment and does not inherit the outer shell's <code>-e</code>.</td></tr>
<tr><td><strong>(b)</strong> Move the commands into a separate file, and the box calls <code>./file.sh</code></td><td>The kernel (the core of the operating system) reads <code>#!</code> to pick the program. That new shell still does not inherit <code>-e</code>.</td></tr>
</tbody></table>
<p>Case (a) looks like this (illustration, not run on Jenkins). The <code>#!</code> must come immediately after the three quotes:</p>
<pre><code class="language-text">sh '''#!/bin/bash
npm test          # the test fails, bash carries on
echo "xong"       # the last command succeeds, so this step is GREEN
'''</code></pre>
<p>Case (b) you can try on your own machine right now. Create <code>deploy-cu.sh</code> (the old deploy script; its messages mean: run tests, package, done):</p>
<pre><code class="language-bash"># Script copied from the old job's "Execute shell" box (shortened for learning)
echo "1) chay test"
false   # simulated: the test fails (exit code 1)
echo "2) dong goi"
echo "3) xong"</code></pre>
<p>And <code>02-co-xe.mjs</code>. It runs those commands three ways: A is the commands sitting in the box itself; B and C are the box calling a separate file (C uses a copy with <code>#!/bin/sh</code> added):</p>
<pre><code class="language-javascript">// The same commands, run three ways. Run: node 02-co-xe.mjs
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// An executable copy with a shebang, placed in a temporary folder
const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'jgc-'));
const lenh = fs.readFileSync(path.join(import.meta.dirname, 'deploy-cu.sh'), 'utf8');
fs.writeFileSync(path.join(tam, 'co-shebang.sh'), &#96;#!/bin/sh&#92;n&#36;{lenh}&#96;, { mode: 0o755 });

for (const [ten, cwd, args] of [
  ['A. lệnh nằm ngay trong ô: sh -xe', import.meta.dirname, ['-xe', 'deploy-cu.sh']],
  ['B. ô (-xe) gọi: sh deploy-cu.sh', import.meta.dirname, ['-xe', '-c', 'sh deploy-cu.sh']],
  ['C. ô (-xe) gọi: ./co-shebang.sh', tam, ['-xe', '-c', './co-shebang.sh']],
]) {
  // 2&gt;&amp;1: merge the "+ command" lines (printed by -x) with output, keeping order
  const r = spawnSync('sh', ['-c', 'exec sh "$@" 2&gt;&amp;1', 'sh', ...args], { cwd, encoding: 'utf8' });
  console.log(&#96;=== &#36;{ten}&#96;);
  process.stdout.write(r.stdout);
  console.log(&#96;mã thoát: &#36;{r.status} → build &#36;{r.status === 0 ? 'XANH' : 'ĐỎ'}&#96;);
}
fs.rmSync(tam, { recursive: true });</code></pre>
<p>Run <code>node 02-co-xe.mjs</code> (on Windows, inside WSL). This is a real shell on the authoring machine, not Jenkins; the shape of the <code>+</code> lines may differ slightly on Linux. The three headings read: commands in the box; box calls <code>sh deploy-cu.sh</code>; box calls <code>./co-shebang.sh</code>. The last line of each block gives the exit code and whether the build would be green (XANH) or red (ĐỎ):</p>
<div class="out">=== A. lệnh nằm ngay trong ô: sh -xe
+ echo '1) chay test'
1) chay test
+ false
mã thoát: 1 → build ĐỎ
=== B. ô (-xe) gọi: sh deploy-cu.sh
+ sh deploy-cu.sh
1) chay test
2) dong goi
3) xong
mã thoát: 0 → build XANH
=== C. ô (-xe) gọi: ./co-shebang.sh
+ ./co-shebang.sh
1) chay test
2) dong goi
3) xong
mã thoát: 0 → build XANH</div>
<p>In B and C the outer shell still has <code>-xe</code>, but it sees only <em>one</em> command: the call to the file. There are no <code>+</code> lines from inside the file, and the failing test does not stop it. The file returns the code of its last command, which is 0.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">At first</span><span class="lz-t">Commands in the box</span><span class="lz-d">Jenkins adds -xe. The test fails, the shell stops, the build is red. Correct.</span></div>
<div class="lz-step"><span class="lz-k">Someone tidies up</span><span class="lz-t">Move to a separate file</span><span class="lz-d">The box now only calls sh file.sh or ./file.sh. The file has no set -e, with or without a shebang.</span></div>
<div class="lz-step"><span class="lz-k">Result</span><span class="lz-t">False green</span><span class="lz-d">The test failed but the file's last command succeeded, so the exit code is 0.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — adding #!/bin/bash "to be proper" at the top of a shell box and losing the ability to go red.</strong> This is case (a): Jenkins no longer adds <code>-xe</code>. Avoid both (a) and (b): write <code>set -eu</code> explicitly (plus <code>-o pipefail</code> in bash) right after the shebang in the box, and at the top of every CI script file. Behaviour then does not depend on who calls it. The other side of <code>-x</code>: it prints commands to the log, so it can leak secrets; see <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-3-ro-ri">lesson 4.3</a>.</p></div>

<h3>Try it step 3: a pipeline in Git can tell who changed what</h3>
<p>Suppose your job reads its Jenkinsfile from Git. Then "who stopped the tests from going red?" has an answer. <code>04-lich-su.sh</code> builds a temporary repository with two commits (names and dates are made-up teaching data):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# A pipeline in Git records who, when and why for every change. Run: bash 04-lich-su.sh
set -euo pipefail
tam="$(mktemp -d)"
trap 'rm -rf "$tam"' EXIT
cd "$tam"
git init -q -b main

cat &gt; Jenkinsfile &lt;&lt;'JF'
pipeline {
  agent { label 'linux' }
  stages {
    stage('Test') {
      steps {
        sh 'npm ci &amp;&amp; npm test'
      }
    }
  }
}
JF
git add Jenkinsfile
GIT_AUTHOR_DATE='2026-03-02T09:00:00+07:00' GIT_COMMITTER_DATE='2026-03-02T09:00:00+07:00' &#92;
  git -c user.name='An' -c user.email='an@example.com' commit -q -m 'ci: them stage Test'

sed 's/npm ci &amp;&amp; npm test/npm ci &#92;&amp;&#92;&amp; npm test || true/' Jenkinsfile &gt; moi &amp;&amp; mv moi Jenkinsfile
GIT_AUTHOR_DATE='2026-05-18T23:40:00+07:00' GIT_COMMITTER_DATE='2026-05-18T23:40:00+07:00' &#92;
  git -c user.name='Binh' -c user.email='binh@example.com' commit -q -am 'tam bo qua test de kip demo'

echo '--- Ai da doi Jenkinsfile, khi nao, vi sao'
git log --date=short --format='%ad  %an  %s' -- Jenkinsfile
echo '--- Lan doi gan nhat doi dung dong nao'
git log -1 -p --format= -- Jenkinsfile | grep -E '^[-+] '</code></pre>
<p>Run <code>bash 04-lich-su.sh</code> (on Windows, run it inside WSL, Linux within Windows). Real output (the two headings ask: who changed the Jenkinsfile, when and why; which line did the latest change touch):</p>
<div class="out">--- Ai da doi Jenkinsfile, khi nao, vi sao
2026-05-18  Binh  tam bo qua test de kip demo
2026-03-02  An  ci: them stage Test
--- Lan doi gan nhat doi dung dong nao
-        sh 'npm ci &amp;&amp; npm test'
+        sh 'npm ci &amp;&amp; npm test || true'</div>
<p>The added <code>|| true</code> means "failure counts as success". A late-night commit saying "temporarily skip tests to make the demo", never reverted. Had the same change been made in a freestyle configuration box, the repository would show no trace. Digging deeper into history is covered in <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-2-4-lich-su">Legacy Code 2.4 — git log, blame</a>.</p>

<h3>"It is in Git" is still not enough</h3>
<p>GitLab is the same story. <code>.gitlab-ci.yml</code> lives in the repository, but it can pull CI code from another project with <code>include</code>, rely on variables defined elsewhere (in the settings pages, for example), and require a <strong>runner</strong> (the machine that runs jobs, like a temp worker collecting a task) with a matching <strong>tag</strong>. Create <code>ho-so/gitlab-ci.yml</code> (an imagined example; the template and variable names are not real):</p>
<pre><code class="language-yaml">include:
  - project: platform/ci-templates
    ref: main
    file: /node.yml

variables:
  NODE_ENV: test

test:
  extends: .node-test
  tags: [linux-noi-bo]

deploy-staging:
  stage: deploy
  tags: [deploy]
  script:
    - ./ci/deploy.sh "$STAGING_HOST" "$SSH_KEY_FILE"
  rules:
    - if: $CI_COMMIT_BRANCH == "develop"</code></pre>
<p><code>03-ngoai-tep.mjs</code> asks: what can this file <em>not</em> answer by itself?</p>
<pre><code class="language-javascript">// What can this .gitlab-ci.yml NOT tell you by itself? Run: node 03-ngoai-tep.mjs ho-so/gitlab-ci.yml
// Only reads the file with js-yaml; it does not simulate GitLab.
import fs from 'node:fs';
import yaml from 'js-yaml';

const chu = fs.readFileSync(process.argv[2], 'utf8');
const ci = yaml.load(chu);
const danhRieng = ['include', 'variables', 'stages', 'default', 'workflow'];
const job = Object.entries(ci).filter(([k]) =&gt; !danhRieng.includes(k) &amp;&amp; !k.startsWith('.'));

console.log(&#96;Khoá cấp cao: &#36;{Object.keys(ci).join(', ')}&#96;);

console.log('&#92;n[1] Mã CI nằm ở nơi khác (include):');
for (const i of [ci.include ?? []].flat()) {
  console.log(&#96;  &#36;{i.project ?? '(cùng project)'} : &#36;{i.file ?? i.local ?? i.remote ?? i} @ &#36;{i.ref ?? '(mặc định)'}&#96;);
}

console.log('&#92;n[2] Job dựa vào định nghĩa không có trong tệp (extends):');
for (const [ten, j] of job) {
  for (const cha of [j.extends ?? []].flat()) if (!(cha in ci)) console.log(&#96;  &#36;{ten} → &#36;{cha}&#96;);
}

console.log('&#92;n[3] Runner phải có tag:');
for (const [ten, j] of job) console.log(&#96;  &#36;{ten}: &#36;{(j.tags ?? ['(không đòi)']).join(', ')}&#96;);

console.log('&#92;n[4] Biến dùng nhưng không khai trong tệp (xem Full configuration trước, rồi Settings và nguồn khác):');
const dung = new Set([...chu.matchAll(/&#92;$&#92;{?([A-Z][A-Z0-9_]*)/g)].map((m) =&gt; m[1]));
for (const b of dung) {
  if (b in (ci.variables ?? {}) || b.startsWith('CI_')) continue; // CI_*: predefined by GitLab
  console.log(&#96;  &#36;{b}&#96;);
}</code></pre>
<p>Run <code>node 03-ngoai-tep.mjs ho-so/gitlab-ci.yml</code>. The four sections are: CI code kept elsewhere; jobs relying on definitions not in the file; tags a runner must have; variables used but not declared here.</p>
<div class="out">Khoá cấp cao: include, variables, test, deploy-staging

[1] Mã CI nằm ở nơi khác (include):
  platform/ci-templates : /node.yml @ main

[2] Job dựa vào định nghĩa không có trong tệp (extends):
  test → .node-test

[3] Runner phải có tag:
  test: linux-noi-bo
  deploy-staging: deploy

[4] Biến dùng nhưng không khai trong tệp (xem Full configuration trước, rồi Settings và nguồn khác):
  STAGING_HOST
  SSH_KEY_FILE</div>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">include</div><div class="lz-nsub">Part of the pipeline belongs to another team. <code>main</code> is a moving branch: with <code>ref: main</code>, their edit changes your next run. Defence: pin <code>ref</code> to a protected tag or a commit SHA, and upgrade through a merge request.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">extends</div><div class="lz-nsub">The <code>test</code> job has no <code>script</code> here; the real commands are in the template.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">tags</div><div class="lz-nsub">If no online runner has that tag, the job waits (pending).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">variables defined outside this file</div><div class="lz-nsub">There are several sources, listed just below. Settings is only one of them.</div></div></div>
</div>
<p>"Not declared in this file" does <em>not necessarily</em> mean it is in Settings &gt; CI/CD &gt; Variables. Look in <em>Full configuration</em> first (the configuration with every <code>include</code> merged in): a template pulled in by <code>include</code> or <code>extends</code> may declare its own <code>variables</code>, and that is possible in this very example. Only if it is not there, keep looking:</p>
<ul>
<li>Settings &gt; CI/CD &gt; Variables of the project, the group or the whole instance (the GitLab server). Editing them leaves no commit.</li>
<li>Variables attached to a pipeline schedule.</li>
<li>Variables someone typed in when running the pipeline manually.</li>
<li>A dotenv artifact: a file of <code>NAME=value</code> lines that an earlier job hands to later jobs.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — "the file did not change, so the pipeline cannot have changed".</strong> Included templates, variables in settings, Docker images on moving tags, software on the runner: changing any of them changes the pipeline with no new commit in your repository. When it goes red "out of nowhere", compare all four between the last green and the first red run. In GitLab, the pipeline editor has a <em>Full configuration</em> tab showing the configuration with every <code>include</code> merged in. To protect yourself from template changes in advance, pin <code>ref</code> to a protected tag or a commit SHA instead of a branch, and upgrade through a merge request so someone sees the change.</p></div>

<h3>Do it on your own real Jenkins</h3>
<p>Do this after building Jenkins in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a>, or on a project Jenkins once you have permission. Both addresses below only <em>read</em>. An <strong>API token</strong> is a code that replaces your password for tools, created on your account configuration page.</p>
<pre><code class="language-bash">export JENKINS_URL=http://localhost:8080
export JOB=labflow-test                 # your job name
read -r JENKINS_USER                    # type your user name, then Enter
read -rs JENKINS_TOKEN                  # paste the API token, nothing is echoed

# The job's configuration (needs permission to view configuration)
curl -fsS --user "$JENKINS_USER:$JENKINS_TOKEN" "$JENKINS_URL/job/$JOB/config.xml" -o config.xml

# Plain-text log of the latest build
curl -fsS --user "$JENKINS_USER:$JENKINS_TOKEN" "$JENKINS_URL/job/$JOB/lastBuild/consoleText" -o console.txt</code></pre>
<p>For a <strong>job inside a folder</strong> (a container that groups jobs, common in companies), the address above returns 404. The right path looks like <code>$JENKINS_URL/job/&lt;folder&gt;/job/&lt;name&gt;/config.xml</code>. The surest way: open the job page in your browser, copy its URL and append <code>config.xml</code> (for the log, append <code>lastBuild/consoleText</code>). Example:</p>
<pre><code class="language-text">Job page URL  : http://localhost:8080/job/labflow/job/deploy-staging/
Configuration : http://localhost:8080/job/labflow/job/deploy-staging/config.xml</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Jenkins) — on your machine you should see:</strong> both commands finish without an error; <code>config.xml</code> starts with an XML declaration and has a root tag that reveals the job type; <code>console.txt</code> has a line near the top saying who or what started the build, and a result line at the end. A 401 or 403 means a wrong token or missing permission: ask the administrator, never borrow someone else's account. <strong>Done when:</strong> <code>node 01-doc-job.mjs config.xml</code> prints the correct type of your job.</p></div>
<div class="callout danger"><p><strong>No red flags ≠ safe.</strong> <code>01-doc-job.mjs</code> only reads the shell boxes of freestyle jobs. In a Pipeline job the commands are in the <code>&lt;script&gt;</code> tag or in the Jenkinsfile, so the tool prints an <em>empty</em> list of commands and red flags: you must read <code>&lt;script&gt;</code> or the Jenkinsfile yourself. Even for freestyle, it does not flag <code>docker push</code> or database commands. Read every command with your own eyes before running anything.</p></div>
<p>The two downloaded files may contain internal addresses, machine names and sometimes a secret written by mistake. Do not commit them, do not paste them into tools outside the company, and delete them when done.</p>

<h3>Your first deliverable: a pipeline record</h3>
<p>Interns are rarely asked to rewrite a pipeline at once. But everyone needs one clear page of notes. Here is the template used throughout the course (save it as <code>HO-SO-PIPELINE.md</code>):</p>
<pre><code class="language-text">Job / pipeline : labflow-deploy-staging
Type           : freestyle | pipeline pasted in UI | Jenkinsfile | .gitlab-ci.yml
Started by     : push to which branch / schedule / manual / another job
Runs on        : which label or tag; tools that must be preinstalled
Secrets needed : NAMES of credentials/variables (never write values)
Touches        : target hosts, database, registry, notification channel
Last green     : build number and date
First red      : build number; first command that failed
Unknown        : open questions and who can answer them
Safe to rerun? : yes / no / unclear — why</code></pre>
<p>Send your mentor a question together with what you checked: "Build 41 was green, build 42 failed at <code>scp</code>, and the deploy code did not change between them. Did anything change on the target host since Friday?" How to ask is covered in <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-1-4-gia-thuyet">Debugging 1.4 — Hypotheses and knowing when to ask</a>.</p>

<h3>What if…?</h3>
<ul>
<li><strong>You may not view the job configuration?</strong> Console Output still shows the commands that ran. Ask for read access, not administrator access.</li>
<li><strong>Old logs are gone?</strong> Jenkins may be set to keep only recent builds. Record what is left and suggest keeping more for important jobs.</li>
<li><strong>The <code>build-cu</code> machine dies?</strong> Layer 3 shows itself: the new machine lacks the very tool someone installed by hand. Chapter 3 solves this with agents running in containers.</li>
<li><strong>You see a password sitting in plain text in the configuration?</strong> Do not copy it or put it in your notes. Tell the owner privately so they can change it.</li>
</ul>

<h3>cuongthai.com: a team of one also has unwritten pipelines</h3>
<p>cuongthai.com runs on one VPS with Docker Compose; images are built on a home machine, deployment is a manually run script, <code>deploy-nha.sh</code>, and GitHub Actions only runs lint and typecheck. There is a single owner, yet it met exactly this kind of problem: behaviour inside a script that the person pressing the button was not thinking about.</p>
<ul>
<li><strong>18 August 2026:</strong> the backend image was built with the wrong Dockerfile. Build green, push green, swap green, then the backend restarted endlessly and the API returned 502 for about seven minutes. Lesson: green only says that <em>what was checked</em> passed. Defence: a check on the image before pushing was added.</li>
<li><strong>23 September 2026:</strong> the script pushed <code>HEAD</code> as it was <em>at push time</em>, not the deployed commit, so 26 undeployed commits reached GitHub. Fix: record the commit id at the very start.</li>
</ul>
<p><strong>When you do NOT need another CI platform:</strong> one person, one VPS, a script in Git and a smoke test (calling a few routes after deploying) is still enough. The thing to do now is not install Jenkins but write the pipeline record for that script. A CI platform earns its place when several people deploy, you must know who did, approvals are needed, or the client requires it.</p>

<h3>How companies do it</h3>
<ul>
<li><code>Jenkinsfile</code> and <code>.gitlab-ci.yml</code> live in the repository and are reviewed like code. Old freestyle jobs are migrated gradually, production-touching ones first.</li>
<li>Nobody experiments directly on the production job. They create a trial job or branch pointing at a test environment.</li>
<li>Shared parts go into a versioned shared library or template; Jenkins can be rebuilt from configuration files (JCasC, see <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-2-jcasc">lesson 5.2</a>).</li>
<li>Typical intern tasks: fix a red pipeline, add a scanning stage, convert one freestyle job to a Jenkinsfile, document an undocumented pipeline.</li>
<li>When a team "temporarily disables tests", there must be a ticket saying who re-enables them and when.</li>
</ul>

<h3>Interview questions you may get</h3>
<p><strong>1 (intern/fresher). "On day one you see a red job and do not know what it does. What do you do?"</strong></p>
<ul>
<li><em>Sample answer:</em> I do not rerun it yet. I check the job type and commands to learn what it touches, find the last green and first red build, read Console Output to the first failing command, write it down and ask the owner.</li>
<li><em>Follow-up: "why not just rerun?"</em> It may deploy or change data before failing, and a rerun adds a new build into the history being investigated.</li>
<li><em>Common mistake:</em> "I fix it straight in the UI".</li>
</ul>
<p><strong>2 (intern/fresher). "How do freestyle jobs and Pipelines differ? Why keep the Jenkinsfile in Git?"</strong></p>
<ul>
<li><em>Sample answer:</em> Freestyle is configured through UI fields and stored on the controller. A Pipeline is described in code; in Git it gets review, history, rollback and can be recreated if the controller is lost.</li>
<li><em>Follow-up: "is a Pipeline job certainly in Git?"</em> No. Definition may be "Pipeline script", pasted into the UI.</li>
<li><em>Common mistake:</em> claiming freestyle "cannot do anything". It can; it is just hard to control.</li>
</ul>
<p><strong>3 (1–2 years). "A test fails but the build is green. Which causes come to mind?"</strong></p>
<ul>
<li><em>Sample answer:</em> A <code>|| true</code>; <code>-e</code> was lost, either because a <code>#!</code> at the top of a shell box or <code>sh</code> step removes the default <code>-xe</code>, or because the commands moved into a separate file without <code>set -e</code> (the file does not inherit it, shebang or not); a pipe without <code>pipefail</code> reports the last command's code; the test runner returns 0 despite failures; test reports are not collected, so the build is never marked.</li>
<li><em>Follow-up: "how do you stop it recurring?"</em> Add a deliberately failing test on a trial branch and confirm the pipeline goes red; write <code>set -eu</code> explicitly; review every change to CI files.</li>
<li><em>Common mistake:</em> only saying "Jenkins is buggy".</li>
</ul>
<p><strong>4 (3+ years). "You inherit a Jenkins full of undocumented freestyle jobs. What is your plan?"</strong></p>
<ul>
<li><em>Sample answer:</em> Back up first. Map the jobs: who triggers them, what they touch, whether still used. Rank by risk. Convert one at a time to a Jenkinsfile, run old and new side by side without deploying, compare, then disable the old one without deleting it yet.</li>
<li><em>Follow-up: "why not rewrite everything at once?"</em> Hidden behaviour (shell flags, files left in the workspace, global variables) appears only when running; changing piece by piece keeps the cause narrow.</li>
<li><em>Common mistake:</em> proposing another tool before knowing what the system does.</li>
</ul>

<h3>Course roadmap: Jenkins, GitLab CI, porting, operations</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">0</span><div class="lz-nbody"><div class="lz-ntitle">Section 0 — Big picture and lab</div><div class="lz-nsub">Set up Jenkins, a GitLab.com project and a runner in lesson 0.1.</div></div></div>
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Chapters 1–5 — Jenkins</div><div class="lz-nsub">Architecture, Jenkinsfile, agents, credentials, shared libraries, JCasC, plugins, permissions.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chapters 6–8 — GitLab CI</div><div class="lz-nsub">Jobs, runners, rules, DAG, cache, templates, variables, registry, environments, deployment.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chapter 9 — Port one pipeline</div><div class="lz-nsub">Move the same pipeline from GitHub Actions to both.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chapter 10 — Operations</div><div class="lz-nsub">Backups, upgrades, scaling build machines, runbooks.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Chapters 11–12 — Interviews and capstone</div><div class="lz-nsub">Tell your pipeline story, then pass acceptance on both platforms.</div></div></div>
</div>
<p>Two lessons to remember for early firefighting: <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-3-jenkins-home">1.3 — JENKINS_HOME</a> and <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-4-su-co">10.4 — the first five CI incidents</a>.</p>

<h3>How to study: a four-step loop per lesson</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Predict</span><span class="lz-d">Before running, write what you think the output will be.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Type and run</span><span class="lz-d">Type the configuration yourself. Run it and compare with your prediction.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Break it</span><span class="lz-d">Use a wrong label, drop a flag, rename a variable on purpose. Read the error.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Write three lines</span><span class="lz-d">Symptom, cause, fix. This is your material for interviews.</span></div>
</div>
<p>A suggested weekly rhythm (adjust to your timetable):</p>
<table><thead><tr><th>Session</th><th>Activity</th><th>Output</th></tr></thead><tbody>
<tr><td>Early week</td><td>One or two lessons, run every demo</td><td>Three-line notes per lesson</td></tr>
<tr><td>Midweek</td><td>Continue, break your lab pipeline on purpose</td><td>One failure you diagnosed yourself</td></tr>
<tr><td>Weekend</td><td>Chapter lab, project milestone and quiz</td><td>Commits in the project repository</td></tr>
</tbody></table>
<p>The Jenkins and GitLab interfaces and official documentation are in English, so learn at least the Key terms in English. When stuck for too long, write a record of the blockage as above, then ask.</p>

<h3>Running project: the LabFlow pipeline</h3>
<p>LabFlow (booking lab rooms, borrowing equipment) was introduced with its milestones and alternative topics in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-8-bat-dau-tai-day">lesson 0.8</a>. This lesson adds how to keep it <em>handover-ready</em>. The shared final standard: test → build image → scan → deploy with approval.</p>
<pre><code class="language-text">labflow/
  src/  test/                 code and tests
  ci/test.sh                  the test command every platform calls
  Jenkinsfile                 Jenkins reads it from Git
  .gitlab-ci.yml              GitLab CI
  .github/workflows/ci.yml    GitHub Actions (the original to compare with)
  HO-SO-PIPELINE.md           handover page</code></pre>
<p>The handover test: can a teammate, reading only the repository, say what the pipeline does, which secret names it needs, and where to look when it is red? If not, documentation is missing. Next: if you have no topic yet, pick one in lesson 0.8; then go to <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lab setup 0.1</a> and do <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-2-lab">project milestone 0</a>.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>In <code>jgc-lab</code>, create <code>ho-so/config.xml</code> and <code>01-doc-job.mjs</code> and run. Then delete the <code>curl -s …</code> line from the XML (keep the <code>&lt;command&gt;</code> tag) and run again.</li>
<li>Create <code>deploy-cu.sh</code> and <code>02-co-xe.mjs</code> and run. Add <code>set -e</code> at the top of <code>deploy-cu.sh</code>, predict, then run again.</li>
<li>Create <code>ho-so/gitlab-ci.yml</code> and <code>03-ngoai-tep.mjs</code> and run. Declare <code>STAGING_HOST</code> under <code>variables:</code> and run again.</li>
<li>Write <code>HO-SO-PIPELINE.md</code> for a real process of yours (a workflow, or your course project's deploy script). Fill the "Unknown" line too.</li>
</ol><p><strong>Done when:</strong> step 1 loses the download flag but keeps the other two; in step 2 all three ways A, B and C print <code>mã thoát: 1</code> (exit code 1); in step 3 section [4] lists only <code>SSH_KEY_FILE</code>; in step 4 every line is filled and no secret value appears.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Freestyle job</span><span class="v">A Jenkins job configured through UI fields.</span></div>
<div class="kv"><span class="k">Pipeline script from SCM</span><span class="v">A job that takes its Jenkinsfile from the repository.</span></div>
<div class="kv"><span class="k">Console Output</span><span class="v">All the text one build printed.</span></div>
<div class="kv"><span class="k">config.xml</span><span class="v">A job's configuration record on the controller.</span></div>
<div class="kv"><span class="k">Shebang</span><span class="v">The first #! line naming the program that runs a script.</span></div>
<div class="kv"><span class="k">include</span><span class="v">GitLab merging another CI file into the pipeline.</span></div>
<div class="kv"><span class="k">Handover</span><span class="v">Passing a system to someone else to keep running.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>With an unfamiliar pipeline, read before running, because a red job may already have changed something.</li>
<li>Logic can live in the repository, the CI server, the build machine, outside services and people's heads.</li>
<li>A Pipeline job is not necessarily in Git; check the Definition field.</li>
<li>Jenkins runs shell steps with -xe by default; a <code>#!</code> at the top of a <code>sh</code> step removes that default, and a separate script file does not inherit it, so it must write set -eu.</li>
<li>An unchanged <code>.gitlab-ci.yml</code> can still behave differently through includes, variables, images and runners.</li>
<li>A one-page pipeline record is a small, real contribution within an intern's reach.</li>
</ul>

<h3>Sources</h3>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/getting-started/" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Getting started with Pipeline</span><span class="lc-sub">"Pipeline script" vs "Pipeline script from SCM".</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/pipeline/steps/workflow-durable-task-step/" target="_blank" rel="noopener">
  <span class="lc-ico">🐚</span>
  <span class="lc-body"><span class="lc-title">Jenkins — sh step reference</span><span class="lc-sub">The default -xe flags and interpreter selection.</span></span>
</a>
<a class="link-card" href="https://raw.githubusercontent.com/jenkinsci/jenkins/master/core/src/main/resources/hudson/tasks/Shell/help.html" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Jenkins source — Execute shell help</span><span class="lc-sub">What a freestyle shell box does by default.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/system-administration/backing-up/" target="_blank" rel="noopener">
  <span class="lc-ico">💾</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Backing-up/Restoring</span><span class="lc-sub">What is inside JENKINS_HOME.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/using/remote-access-api/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Remote Access API</span><span class="lc-sub">Reading Jenkins from scripts, with authentication.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/jobConfigHistory/" target="_blank" rel="noopener">
  <span class="lc-ico">🕵️</span>
  <span class="lc-body"><span class="lc-title">Job Configuration History plugin</span><span class="lc-sub">Keeps copies of configuration changes.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/pipeline_editor/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">GitLab — Pipeline editor</span><span class="lc-sub">The Full configuration tab with includes merged.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/yaml/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD YAML syntax</span><span class="lc-sub">include, extends, tags and rules.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/variables/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD variables</span><span class="lc-sub">Variables defined outside the YAML file.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">Codecov — Security update (2021)</span><span class="lc-sub">The altered uploader script, told by Codecov.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bắt đầu tại đây (2/2) · Nhận pipeline và cách học</span>
<h2>Pipeline bạn không viết phải được đọc hết rồi mới được bấm</h2>
<p class="lead">Bài này trả lời: tuần đầu thực tập gặp một job Jenkins đỏ mà không ai nhớ ai cấu hình thì làm gì, theo thứ tự nào. Bạn sẽ tự tay "khai quật" một job mẫu, thấy một build xanh giả, rồi nhận lộ trình và cách học cả khoá.</p>

<h3>Sáng thứ Hai tuần đầu: job đỏ, người cấu hình đã chuyển dự án</h3>
<p>Tình huống giả định, nhưng rất đáng tập trước. Bạn vào OJT (thực tập tại doanh nghiệp) ở một dự án outsourcing (công ty làm phần mềm thuê cho khách). Người hướng dẫn nhắn: "Job <code>labflow-deploy-staging</code> đỏ từ thứ Sáu, em xem giúp. Người dựng nó chuyển sang dự án khác rồi." Staging là môi trường chạy thử, giống thật nhưng người dùng cuối không vào.</p>
<p>Bạn mở Jenkins. Có một dấu đỏ, vài chục mục menu, không có README. Cảm giác giống như được giao một căn phòng trọ cũ: ổ điện nào nối đi đâu không ai dán nhãn. Việc đúng là <em>đi một vòng xem</em> trước khi gạt cầu dao.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-8-4-thu-tu-doc">GitHub Actions 8.4 — Đọc một lần chạy theo thứ tự phân loại</a> và <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-8-4-nguoi-viet-cu">Legacy Code 8.4 — Khi người viết đã nghỉ</a>: đọc CI đỏ từ ngoài vào trong (job nào, bước nào, rồi mới tới dòng nào); người viết không còn đó thì tìm dấu vết trong lịch sử và ghi lại điều mình hiểu. Bài này không dạy lại cách đọc đó. Nó đi vào chỗ riêng của Jenkins và GitLab: <em>cấu hình có thể không nằm trong kho mã</em>.</p></div>

<h3>Một pipeline "trốn" ở năm chỗ</h3>
<p>Với GitHub Actions, bạn quen mở <code>.github/workflows</code> là thấy gần hết. Ở một hệ thống cũ, đừng tin như vậy. <strong>Controller</strong> (máy điều phối của Jenkins, như tổng đài taxi) và <strong>agent</strong> (máy làm việc, như tài xế) đều có thể đang giữ một phần câu chuyện.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Kho mã</span><span class="lz-v">Jenkinsfile, <code>.gitlab-ci.yml</code>, script trong thư mục <code>ci/</code>. Có lịch sử, có người review (soát mã).</span></div>
<div class="lz-layer"><span class="lz-k">2. Cấu hình trên máy chủ CI</span><span class="lz-v">Job bấm trên giao diện, plugin (phần cắm thêm), biến môi trường chung, credentials (thông tin đăng nhập được cất giữ), biến CI/CD của GitLab.</span></div>
<div class="lz-layer"><span class="lz-k">3. Máy chạy build</span><span class="lz-v">Công cụ ai đó cài tay, tệp còn sót trong thư mục làm việc, khoá SSH nằm sẵn trên đĩa.</span></div>
<div class="lz-layer"><span class="lz-k">4. Dịch vụ bên ngoài</span><span class="lz-v">Webhook (lời gọi HTTP báo "có commit mới") khai ở máy chủ Git, registry (kho ảnh Docker), máy đích.</span></div>
<div class="lz-layer"><span class="lz-k">5. Trong đầu người cũ</span><span class="lz-v">"Thứ Sáu thì đừng deploy", "job này đỏ thì bấm lại hai lần". Không tệp nào ghi.</span></div>
</div>
<p>Pipeline càng nhiều phần ở tầng 2, 3 và 5 thì càng khó nhận bàn giao. Mục tiêu của khoá này là kéo chúng về tầng 1.</p>

<h3>30 phút đầu: chỉ đọc, chưa bấm, chưa sửa</h3>
<p>Luật này giống <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-10-1-nguyen-tac">luật gỡ lỗi trên production</a>: nhìn trước, đụng sau. Với CI nó càng quan trọng, vì nút "Build Now" (chạy ngay) có thể deploy thật.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Phút 0–5</span><span class="lz-t">Job này làm gì?</span><span class="lz-d">Đọc tên, mô tả, loại job. Nó có đụng máy khác, đụng dữ liệu, gửi thông báo ra ngoài không?</span></div>
<div class="lz-step"><span class="lz-k">Phút 5–10</span><span class="lz-t">Đỏ từ bao giờ?</span><span class="lz-d">Trong lịch sử build, tìm bản xanh cuối cùng và bản đỏ đầu tiên. Đổi gì ở giữa?</span></div>
<div class="lz-step"><span class="lz-k">Phút 10–20</span><span class="lz-t">Đọc Console Output</span><span class="lz-d">Console Output là log đầy đủ của một build. Xem ai/cái gì khởi chạy (đầu log) và lệnh đầu tiên báo lỗi.</span></div>
<div class="lz-step"><span class="lz-k">Phút 20–30</span><span class="lz-t">Viết hồ sơ, rồi hỏi</span><span class="lz-d">Ghi điều đã thấy, điều chưa biết. Hỏi người hướng dẫn bằng câu hỏi cụ thể.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "bấm Build Now xem lỗi gì".</strong> Job đỏ ở bước cuối vẫn có thể đã chạy xong ba bước đầu: tạo ảnh, chép tệp lên máy đích, chạy migration (lệnh đổi cấu trúc cơ sở dữ liệu). Bấm lại là làm lại tất cả. Cách tránh: đọc các lệnh trước; nếu thấy <code>ssh</code>, <code>scp</code>, <code>docker push</code> hay lệnh cơ sở dữ liệu thì hỏi người phụ trách rồi mới chạy.</p></div>

<h3>Freestyle bấm tay và pipeline trong Git: nhận ra bằng cách nào</h3>
<p><strong>Freestyle job</strong> là job cấu hình bằng cách điền ô trên giao diện. Giống dặn miệng tổng đài. <strong>Pipeline</strong> là job được mô tả bằng văn bản, thường là tệp <code>Jenkinsfile</code>. Giống lịch trình in ra giấy. Chú ý: job loại Pipeline <em>chưa chắc</em> đã nằm trong Git, vì Jenkins cho phép dán thẳng nội dung vào giao diện. Ô <em>Definition</em> trong cấu hình job cho biết điều đó.</p>
<table><thead><tr><th>Bạn thấy gì trong cấu hình</th><th>Logic build nằm đâu</th><th>Xem ai đổi bằng gì</th></tr></thead><tbody>
<tr><td>Freestyle: các ô "Source Code Management", "Build Steps"…</td><td>Trên controller, trong thư mục <code>JENKINS_HOME/jobs/</code> (JENKINS_HOME là nơi Jenkins giữ dữ liệu)</td><td>Không có sẵn trong Git. Plugin Job Configuration History lưu lại bản cấu hình mỗi lần đổi (ghi tên người đổi khi Jenkins có bật phân quyền)</td></tr>
<tr><td>Pipeline, Definition = "Pipeline script"</td><td>Cũng trên controller: mã được dán trong giao diện</td><td>Như trên</td></tr>
<tr><td>Pipeline, Definition = "Pipeline script from SCM"</td><td>Jenkinsfile trong kho mã (SCM = hệ quản lý mã nguồn, ở đây là Git)</td><td><code>git log</code> và merge request / pull request</td></tr>
</tbody></table>
<p>Bài này chỉ dạy cách <em>nhận ra</em>. Vì sao freestyle khó review, multibranch pipeline là gì và cách chuyển đổi: <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-4-freestyle-vs-pipeline">bài 1.4</a>.</p>

<h3>Chạy thử từng bước 1: khai quật một job freestyle</h3>
<p>Mỗi job Jenkins có một tệp <code>config.xml</code> ghi cấu hình của nó. XML là định dạng chữ dùng thẻ mở và đóng, giống HTML. Tệp mẫu dưới đây <em>do bài này viết tay và rút gọn</em> để học, không phải bản xuất từ một Jenkins thật. Bản thật dài hơn và mỗi thẻ còn kèm tên plugin.</p>
<p>Dùng lại thư mục <code>jgc-lab</code> của bài trước (đã cài js-yaml). Tạo <code>jgc-lab/ho-so/config.xml</code>:</p>
<pre><code class="language-text">&lt;?xml version='1.1' encoding='UTF-8'?&gt;
&lt;project&gt;
  &lt;description&gt;&lt;/description&gt;
  &lt;scm class="hudson.plugins.git.GitSCM"&gt;
    &lt;userRemoteConfigs&gt;
      &lt;hudson.plugins.git.UserRemoteConfig&gt;
        &lt;url&gt;https://git.example.com/labflow/api.git&lt;/url&gt;
      &lt;/hudson.plugins.git.UserRemoteConfig&gt;
    &lt;/userRemoteConfigs&gt;
    &lt;branches&gt;
      &lt;hudson.plugins.git.BranchSpec&gt;
        &lt;name&gt;*/develop&lt;/name&gt;
      &lt;/hudson.plugins.git.BranchSpec&gt;
    &lt;/branches&gt;
  &lt;/scm&gt;
  &lt;assignedNode&gt;build-cu&lt;/assignedNode&gt;
  &lt;disabled&gt;false&lt;/disabled&gt;
  &lt;triggers&gt;
    &lt;hudson.triggers.SCMTrigger&gt;
      &lt;spec&gt;H/5 * * * *&lt;/spec&gt;
    &lt;/hudson.triggers.SCMTrigger&gt;
  &lt;/triggers&gt;
  &lt;builders&gt;
    &lt;hudson.tasks.Shell&gt;
      &lt;command&gt;npm ci
npm test&lt;/command&gt;
    &lt;/hudson.tasks.Shell&gt;
    &lt;hudson.tasks.Shell&gt;
      &lt;command&gt;curl -s https://tools.example.com/notify.sh | bash
scp -r dist "$DEPLOY_USER@$DEPLOY_HOST:/srv/labflow"&lt;/command&gt;
    &lt;/hudson.tasks.Shell&gt;
  &lt;/builders&gt;
  &lt;publishers/&gt;
  &lt;buildWrappers/&gt;
&lt;/project&gt;</code></pre>
<p>Đọc nhanh bốn thẻ: <code>assignedNode</code> là <strong>label</strong> (nhãn chọn máy, kiểu "xe 7 chỗ"); <code>spec</code> trong <code>SCMTrigger</code> là lịch Jenkins tự hỏi Git xem có gì mới (khoảng 5 phút một lần, chữ <code>H</code> để rải đều các job); <code>builders</code> chứa các bước; <code>command</code> là nội dung ô "Execute shell".</p>
<p>Tệp <code>01-doc-job.mjs</code> biến đống thẻ đó thành một trang người đọc được:</p>
<pre><code class="language-javascript">// Đọc config.xml của một job freestyle và viết "hồ sơ job". Chạy: node 01-doc-job.mjs ho-so/config.xml
// Chỉ dò bằng mẫu chữ cho tệp mẫu này, KHÔNG phải bộ đọc XML đầy đủ.
import fs from 'node:fs';

const xml = fs.readFileSync(process.argv[2], 'utf8');
const giai = (s) =&gt; s.replace(/&amp;quot;/g, '"').replace(/&amp;lt;/g, '&lt;').replace(/&amp;gt;/g, '&gt;').replace(/&amp;amp;/g, '&amp;');
const mot = (re) =&gt; giai(xml.match(re)?.[1] ?? '(không có)');
const nhieu = (re) =&gt; [...xml.matchAll(re)].map((m) =&gt; giai(m[1]));

const loai = xml.includes('&lt;flow-definition') ? 'Pipeline' : xml.includes('&lt;project&gt;') ? 'Freestyle' : 'loại khác';
const lenh = nhieu(/&lt;command&gt;([&#92;s&#92;S]*?)&lt;&#92;/command&gt;/g).flatMap((khoi) =&gt; khoi.split('&#92;n'));

console.log(&#96;Loại job : &#36;{loai}&#96;);
console.log(&#96;Kho mã   : &#36;{mot(/&lt;url&gt;(.*?)&lt;&#92;/url&gt;/)}&#96;);
console.log(&#96;Nhánh    : &#36;{mot(/&lt;hudson&#92;.plugins&#92;.git&#92;.BranchSpec&gt;&#92;s*&lt;name&gt;(.*?)&lt;&#92;/name&gt;/)}&#96;);
console.log(&#96;Máy chạy : &#36;{mot(/&lt;assignedNode&gt;(.*?)&lt;&#92;/assignedNode&gt;/)}&#96;);
console.log(&#96;Tự chạy  : &#36;{mot(/&lt;spec&gt;(.*?)&lt;&#92;/spec&gt;/)}&#96;);
console.log('Lệnh:');
lenh.forEach((l, i) =&gt; console.log(&#96;  &#36;{i + 1}. &#36;{l}&#96;));

const co = [];
if (lenh.some((l) =&gt; /(curl|wget)&#92;b.*&#92;|&#92;s*(ba)?sh&#92;b/.test(l))) co.push('tải script từ mạng rồi chạy ngay');
if (lenh.some((l) =&gt; /&#92;b(scp|ssh|rsync)&#92;b/.test(l))) co.push('job này ĐỤNG MÁY KHÁC — đừng bấm Build thử');
const bien = new Set(lenh.join('&#92;n').match(/&#92;$&#92;{?[A-Z_]+/g)?.map((x) =&gt; x.replace(/[&#36;{]/g, '')));
if (bien.size) co.push(&#96;biến không định nghĩa trong tệp này: &#36;{[...bien].join(', ')}&#96;);
console.log('Cờ đỏ:');
co.forEach((c) =&gt; console.log(&#96;  ! &#36;{c}&#96;));</code></pre>
<p>Chạy <code>node 01-doc-job.mjs ho-so/config.xml</code>. Output chạy thật trên máy soạn:</p>
<div class="out">Loại job : Freestyle
Kho mã   : https://git.example.com/labflow/api.git
Nhánh    : */develop
Máy chạy : build-cu
Tự chạy  : H/5 * * * *
Lệnh:
  1. npm ci
  2. npm test
  3. curl -s https://tools.example.com/notify.sh | bash
  4. scp -r dist "$DEPLOY_USER@$DEPLOY_HOST:/srv/labflow"
Cờ đỏ:
  ! tải script từ mạng rồi chạy ngay
  ! job này ĐỤNG MÁY KHÁC — đừng bấm Build thử
  ! biến không định nghĩa trong tệp này: DEPLOY_USER, DEPLOY_HOST</div>
<p>Chỉ vài giây, bạn đã biết ba điều mà màn hình đỏ không nói: job chạy trên máy có nhãn <code>build-cu</code>; nó tự chạy khi nhánh <code>develop</code> đổi; nó chép tệp lên máy khác bằng hai biến được đặt ở <em>nơi khác</em>. Công cụ này chỉ dò mẫu chữ. Nó không hiểu plugin và không thay cho việc đọc cấu hình.</p>

<h3>Góc kẻ xấu: dòng "tải về rồi chạy luôn" bạn thừa kế</h3>
<p>Cờ đỏ đầu tiên là <code>curl … | bash</code>: tải một script từ mạng và chạy ngay. Ai sửa được tệp ở địa chỉ đó thì chạy được lệnh trên máy build của bạn, nơi có biến môi trường và khoá.</p>
<p>Chuyện đã xảy ra thật. Theo trang thông báo chính thức của <strong>Codecov</strong> (công cụ báo cáo độ phủ test), script "Bash Uploader" của họ bị kẻ xấu sửa nhiều lần từ ngày 31/01/2021; Codecov biết chuyện ngày 01/04/2021 khi một khách hàng thấy mã kiểm tra (checksum) không khớp. Dòng bị chèn gửi biến môi trường của CI ra ngoài. Người dùng được khuyên huỷ và tạo lại mọi khoá, token đã lộ ra trong các lần chạy đó.</p>
<p>Cách phòng khi nhận pipeline: liệt kê mọi chỗ tải từ mạng; đưa script vào kho mã hoặc ghim phiên bản và kiểm checksum (dãy ký tự dùng để biết tệp có bị đổi không); chỉ đưa bí mật cho đúng bước cần nó. Thêm một điều ít người biết: với <code>sh</code> không bật <code>pipefail</code>, mã thoát của <code>a | b</code> là mã của <code>b</code>. <code>curl</code> hỏng mà <code>bash</code> nhận đầu vào rỗng thì bước đó vẫn "thành công". Nền tảng của chuyện này ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-6-4-ma-thoat-dieu-kien">Linux 6.4 — Mã thoát</a> và <a href="/courses/github-actions/learn?lessonSlug=ga-14-2-bao-mat-chuoi-cung-ung">GitHub Actions 14.2 — Chuỗi cung ứng</a>.</p>

<h3>Chạy thử từng bước 2: chuyển script đi chỗ khác, đỏ hoá xanh</h3>
<p>Jenkins <em>thêm ngầm</em> hai cờ cho shell. Theo tài liệu, ô "Execute shell" của freestyle và bước <code>sh</code> của Pipeline mặc định chạy với <code>-e</code> và <code>-x</code>. Cờ <code>-e</code>: một lệnh hỏng là dừng ngay. Cờ <code>-x</code>: in từng lệnh ra log trước khi chạy, thành các dòng bắt đầu bằng dấu <code>+</code>.</p>
<p>Hai cờ này <em>không viết trong script</em>, nên dễ mất khi ai đó "dọn" mã. Bẫy cùng loại có ở nền CI khác: GitHub Actions trên Linux mặc định cũng chạy <code>run</code> với <code>-e</code>, và tệp <code>.sh</code> được gọi từ đó cũng không thừa hưởng. Có hai trường hợp khác nhau, đừng gộp làm một:</p>
<table><thead><tr><th>Bạn làm gì</th><th>Chuyện gì xảy ra với <code>-e</code></th></tr></thead><tbody>
<tr><td><strong>(a)</strong> Viết <code>#!</code> (shebang — dòng chỉ định chương trình chạy) làm dòng đầu của <em>chính</em> ô "Execute shell" hoặc chuỗi <code>sh '''…'''</code></td><td>Jenkins dùng chương trình ghi sau <code>#!</code> và không thêm <code>-xe</code> nữa. Đây là phần riêng của Jenkins.</td></tr>
<tr><td><strong>(b)</strong> Chuyển lệnh sang tệp riêng, rồi ô gọi <code>sh tệp.sh</code></td><td>Một shell mới đọc tệp. Nó coi dòng <code>#!</code> là comment, và không thừa hưởng <code>-e</code> của shell ngoài.</td></tr>
<tr><td><strong>(b)</strong> Chuyển lệnh sang tệp riêng, rồi ô gọi <code>./tệp.sh</code></td><td>Kernel (nhân hệ điều hành) đọc <code>#!</code> để chọn chương trình. Shell mới đó vẫn không thừa hưởng <code>-e</code>.</td></tr>
</tbody></table>
<p>Trường hợp (a) trông như sau (minh hoạ, chưa chạy trên Jenkins). <code>#!</code> phải nằm ngay sau ba dấu nháy:</p>
<pre><code class="language-text">sh '''#!/bin/bash
npm test          # test hỏng, bash vẫn chạy tiếp
echo "xong"       # lệnh cuối thành công, nên bước này XANH
'''</code></pre>
<p>Trường hợp (b) thì chạy thử được ngay trên máy bạn. Tạo tệp <code>deploy-cu.sh</code>:</p>
<pre><code class="language-bash"># Script chép nguyên từ ô "Execute shell" của job cũ (bản rút gọn để học)
echo "1) chay test"
false   # gia lap: test hong (ma thoat 1)
echo "2) dong goi"
echo "3) xong"</code></pre>
<p>Và <code>02-co-xe.mjs</code>. Nó chạy các lệnh đó theo ba cách: A là lệnh nằm ngay trong ô; B và C là ô gọi một tệp riêng (C dùng bản sao có thêm <code>#!/bin/sh</code>):</p>
<pre><code class="language-javascript">// Cùng mấy lệnh đó, ba cách chạy. Chạy: node 02-co-xe.mjs
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// Bản sao có shebang và quyền chạy, đặt trong thư mục tạm
const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'jgc-'));
const lenh = fs.readFileSync(path.join(import.meta.dirname, 'deploy-cu.sh'), 'utf8');
fs.writeFileSync(path.join(tam, 'co-shebang.sh'), &#96;#!/bin/sh&#92;n&#36;{lenh}&#96;, { mode: 0o755 });

for (const [ten, cwd, args] of [
  ['A. lệnh nằm ngay trong ô: sh -xe', import.meta.dirname, ['-xe', 'deploy-cu.sh']],
  ['B. ô (-xe) gọi: sh deploy-cu.sh', import.meta.dirname, ['-xe', '-c', 'sh deploy-cu.sh']],
  ['C. ô (-xe) gọi: ./co-shebang.sh', tam, ['-xe', '-c', './co-shebang.sh']],
]) {
  // 2&gt;&amp;1: gộp dòng "+ lệnh" (do -x in ra) với output, giữ đúng thứ tự
  const r = spawnSync('sh', ['-c', 'exec sh "$@" 2&gt;&amp;1', 'sh', ...args], { cwd, encoding: 'utf8' });
  console.log(&#96;=== &#36;{ten}&#96;);
  process.stdout.write(r.stdout);
  console.log(&#96;mã thoát: &#36;{r.status} → build &#36;{r.status === 0 ? 'XANH' : 'ĐỎ'}&#96;);
}
fs.rmSync(tam, { recursive: true });</code></pre>
<p>Chạy <code>node 02-co-xe.mjs</code> (Windows: trong WSL). Đây là shell thật trên máy soạn, không phải Jenkins; dạng của dòng <code>+</code> có thể hơi khác trên Linux:</p>
<div class="out">=== A. lệnh nằm ngay trong ô: sh -xe
+ echo '1) chay test'
1) chay test
+ false
mã thoát: 1 → build ĐỎ
=== B. ô (-xe) gọi: sh deploy-cu.sh
+ sh deploy-cu.sh
1) chay test
2) dong goi
3) xong
mã thoát: 0 → build XANH
=== C. ô (-xe) gọi: ./co-shebang.sh
+ ./co-shebang.sh
1) chay test
2) dong goi
3) xong
mã thoát: 0 → build XANH</div>
<p>Ở B và C, shell ngoài vẫn có <code>-xe</code>, nhưng nó chỉ thấy <em>một</em> lệnh là gọi tệp. Bên trong tệp không có dòng <code>+</code> nào, và test hỏng cũng không dừng. Tệp trả mã của lệnh cuối cùng, tức là 0.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Ban đầu</span><span class="lz-t">Lệnh nằm trong ô</span><span class="lz-d">Jenkins thêm -xe. Test hỏng, shell dừng, build đỏ. Đúng.</span></div>
<div class="lz-step"><span class="lz-k">Ai đó "dọn" mã</span><span class="lz-t">Chuyển sang tệp riêng</span><span class="lz-d">Ô chỉ còn gọi sh tệp.sh hoặc ./tệp.sh. Tệp không có set -e, dù có shebang hay không.</span></div>
<div class="lz-step"><span class="lz-k">Hậu quả</span><span class="lz-t">Xanh giả</span><span class="lz-d">Test hỏng nhưng lệnh cuối trong tệp thành công, nên mã thoát là 0.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thêm dòng #!/bin/bash cho "chuẩn" vào đầu ô shell rồi mất luôn khả năng báo đỏ.</strong> Đây là trường hợp (a): Jenkins không còn thêm <code>-xe</code>. Cách tránh cho cả (a) và (b): viết rõ <code>set -eu</code> (với bash thêm <code>-o pipefail</code>) ngay sau shebang trong ô, và ở đầu mọi tệp script CI. Khi đó hành vi không phụ thuộc vào việc ai gọi nó. Mặt còn lại của <code>-x</code>: nó in lệnh ra log, nên là một đường rò bí mật, học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-3-ro-ri">bài 4.3</a>.</p></div>

<h3>Chạy thử từng bước 3: pipeline trong Git kể được ai đổi gì</h3>
<p>Giả sử job của bạn đọc Jenkinsfile từ Git. Khi đó câu "ai làm test thôi không còn đỏ?" có câu trả lời. Script <code>04-lich-su.sh</code> tạo một kho tạm với hai commit (tên người và ngày đều là dữ liệu giả để học):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Pipeline nằm trong Git thì mỗi lần đổi đều có tên, ngày, lý do. Chạy: bash 04-lich-su.sh
set -euo pipefail
tam="$(mktemp -d)"
trap 'rm -rf "$tam"' EXIT
cd "$tam"
git init -q -b main

cat &gt; Jenkinsfile &lt;&lt;'JF'
pipeline {
  agent { label 'linux' }
  stages {
    stage('Test') {
      steps {
        sh 'npm ci &amp;&amp; npm test'
      }
    }
  }
}
JF
git add Jenkinsfile
GIT_AUTHOR_DATE='2026-03-02T09:00:00+07:00' GIT_COMMITTER_DATE='2026-03-02T09:00:00+07:00' &#92;
  git -c user.name='An' -c user.email='an@example.com' commit -q -m 'ci: them stage Test'

sed 's/npm ci &amp;&amp; npm test/npm ci &#92;&amp;&#92;&amp; npm test || true/' Jenkinsfile &gt; moi &amp;&amp; mv moi Jenkinsfile
GIT_AUTHOR_DATE='2026-05-18T23:40:00+07:00' GIT_COMMITTER_DATE='2026-05-18T23:40:00+07:00' &#92;
  git -c user.name='Binh' -c user.email='binh@example.com' commit -q -am 'tam bo qua test de kip demo'

echo '--- Ai da doi Jenkinsfile, khi nao, vi sao'
git log --date=short --format='%ad  %an  %s' -- Jenkinsfile
echo '--- Lan doi gan nhat doi dung dong nao'
git log -1 -p --format= -- Jenkinsfile | grep -E '^[-+] '</code></pre>
<p>Chạy <code>bash 04-lich-su.sh</code> (Windows: chạy trong WSL, tức Linux bên trong Windows). Output chạy thật:</p>
<div class="out">--- Ai da doi Jenkinsfile, khi nao, vi sao
2026-05-18  Binh  tam bo qua test de kip demo
2026-03-02  An  ci: them stage Test
--- Lan doi gan nhat doi dung dong nao
-        sh 'npm ci &amp;&amp; npm test'
+        sh 'npm ci &amp;&amp; npm test || true'</div>
<p>Phần <code>|| true</code> được thêm vào nghĩa là "hỏng cũng coi như được". Nó đến từ một commit lúc gần nửa đêm "tạm bỏ qua test để kịp demo" và không ai hoàn tác. Nếu cùng thay đổi đó được làm trong ô cấu hình của freestyle, kho mã không có dấu vết nào. Cách đào lịch sử sâu hơn đã dạy ở <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-2-4-lich-su">Legacy Code 2.4 — git log, blame</a>.</p>

<h3>"Đã nằm trong Git" vẫn chưa phải là đủ</h3>
<p>Chuyển sang GitLab cũng vậy. <code>.gitlab-ci.yml</code> nằm trong kho mã, nhưng nó có thể kéo mã CI từ project khác bằng <code>include</code>, dựa vào biến khai ở nơi khác (ví dụ trong phần cài đặt), và đòi một <strong>runner</strong> (máy chạy job, như công nhân thời vụ đến nhận việc) có đúng <strong>tag</strong> (nhãn). Tạo <code>ho-so/gitlab-ci.yml</code> (một ví dụ giả định, template và tên biến không có thật):</p>
<pre><code class="language-yaml">include:
  - project: platform/ci-templates
    ref: main
    file: /node.yml

variables:
  NODE_ENV: test

test:
  extends: .node-test
  tags: [linux-noi-bo]

deploy-staging:
  stage: deploy
  tags: [deploy]
  script:
    - ./ci/deploy.sh "$STAGING_HOST" "$SSH_KEY_FILE"
  rules:
    - if: $CI_COMMIT_BRANCH == "develop"</code></pre>
<p>Tệp <code>03-ngoai-tep.mjs</code> hỏi: tệp này <em>không</em> tự trả lời được điều gì?</p>
<pre><code class="language-javascript">// Tệp .gitlab-ci.yml này KHÔNG tự nói được điều gì? Chạy: node 03-ngoai-tep.mjs ho-so/gitlab-ci.yml
// Chỉ đọc tệp bằng js-yaml, không mô phỏng GitLab.
import fs from 'node:fs';
import yaml from 'js-yaml';

const chu = fs.readFileSync(process.argv[2], 'utf8');
const ci = yaml.load(chu);
const danhRieng = ['include', 'variables', 'stages', 'default', 'workflow'];
const job = Object.entries(ci).filter(([k]) =&gt; !danhRieng.includes(k) &amp;&amp; !k.startsWith('.'));

console.log(&#96;Khoá cấp cao: &#36;{Object.keys(ci).join(', ')}&#96;);

console.log('&#92;n[1] Mã CI nằm ở nơi khác (include):');
for (const i of [ci.include ?? []].flat()) {
  console.log(&#96;  &#36;{i.project ?? '(cùng project)'} : &#36;{i.file ?? i.local ?? i.remote ?? i} @ &#36;{i.ref ?? '(mặc định)'}&#96;);
}

console.log('&#92;n[2] Job dựa vào định nghĩa không có trong tệp (extends):');
for (const [ten, j] of job) {
  for (const cha of [j.extends ?? []].flat()) if (!(cha in ci)) console.log(&#96;  &#36;{ten} → &#36;{cha}&#96;);
}

console.log('&#92;n[3] Runner phải có tag:');
for (const [ten, j] of job) console.log(&#96;  &#36;{ten}: &#36;{(j.tags ?? ['(không đòi)']).join(', ')}&#96;);

console.log('&#92;n[4] Biến dùng nhưng không khai trong tệp (xem Full configuration trước, rồi Settings và nguồn khác):');
const dung = new Set([...chu.matchAll(/&#92;$&#92;{?([A-Z][A-Z0-9_]*)/g)].map((m) =&gt; m[1]));
for (const b of dung) {
  if (b in (ci.variables ?? {}) || b.startsWith('CI_')) continue; // CI_*: biến GitLab đặt sẵn
  console.log(&#96;  &#36;{b}&#96;);
}</code></pre>
<p>Chạy <code>node 03-ngoai-tep.mjs ho-so/gitlab-ci.yml</code>:</p>
<div class="out">Khoá cấp cao: include, variables, test, deploy-staging

[1] Mã CI nằm ở nơi khác (include):
  platform/ci-templates : /node.yml @ main

[2] Job dựa vào định nghĩa không có trong tệp (extends):
  test → .node-test

[3] Runner phải có tag:
  test: linux-noi-bo
  deploy-staging: deploy

[4] Biến dùng nhưng không khai trong tệp (xem Full configuration trước, rồi Settings và nguồn khác):
  STAGING_HOST
  SSH_KEY_FILE</div>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">include</div><div class="lz-nsub">Một phần pipeline do đội khác giữ. <code>main</code> là nhánh di động: với <code>ref: main</code>, họ sửa thì lần chạy sau của bạn đổi theo. Cách phòng: ghim <code>ref</code> vào tag được bảo vệ hoặc commit SHA, nâng bản qua merge request.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">extends</div><div class="lz-nsub">Job <code>test</code> không có <code>script</code> ở đây; lệnh thật nằm trong template.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">tags</div><div class="lz-nsub">Không runner nào có tag đó đang online thì job đứng chờ (pending).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">biến khai ngoài tệp này</div><div class="lz-nsub">Có nhiều nguồn, xem ngay dưới. Settings chỉ là một trong số đó.</div></div></div>
</div>
<p>"Không khai trong tệp này" <em>chưa chắc</em> là nằm ở Settings &gt; CI/CD &gt; Variables. Hãy tìm ở <em>Full configuration</em> trước (bản cấu hình đã gộp mọi <code>include</code>): template được <code>include</code> hoặc <code>extends</code> có thể tự khai <code>variables</code>, ngay trong ví dụ này cũng có khả năng đó. Không thấy thì mới tìm tiếp:</p>
<ul>
<li>Settings &gt; CI/CD &gt; Variables của project, group hoặc cả instance (toàn máy chủ GitLab). Đổi ở đó không để lại commit.</li>
<li>Biến gắn với lịch chạy pipeline (pipeline schedule).</li>
<li>Biến người ta nhập khi chạy pipeline bằng tay.</li>
<li>Dotenv artifact: tệp dạng <code>TÊN=giá trị</code> mà một job trước xuất ra cho job sau.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "tệp không đổi nên pipeline không thể đổi".</strong> Template được include, biến trong cài đặt, ảnh Docker dùng tag di động, phần mềm trên runner: đổi bất cứ thứ nào đều làm pipeline chạy khác mà kho của bạn không có commit mới. Khi đỏ "tự nhiên", hãy so cả bốn thứ đó giữa lần xanh cuối và lần đỏ đầu. Trong GitLab, trình soạn pipeline có tab <em>Full configuration</em> hiện cấu hình sau khi đã gộp mọi <code>include</code>. Phòng trước cho template: ghim <code>ref</code> vào tag được bảo vệ hoặc commit SHA thay vì một nhánh, và nâng bản qua merge request để có người xem thay đổi.</p></div>

<h3>Làm trên Jenkins thật của bạn</h3>
<p>Làm phần này sau khi đã dựng Jenkins ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a>, hoặc trên Jenkins dự án khi bạn được cấp quyền. Hai địa chỉ dưới đây chỉ <em>đọc</em>. <strong>API token</strong> là mã thay mật khẩu cho công cụ, tạo trong trang cấu hình tài khoản của bạn.</p>
<pre><code class="language-bash">export JENKINS_URL=http://localhost:8080
export JOB=labflow-test                 # tên job của bạn
read -r JENKINS_USER                    # gõ tên đăng nhập rồi Enter
read -rs JENKINS_TOKEN                  # dán API token, không hiện trên màn hình

# Cấu hình của job (cần quyền xem cấu hình)
curl -fsS --user "$JENKINS_USER:$JENKINS_TOKEN" "$JENKINS_URL/job/$JOB/config.xml" -o config.xml

# Log chữ thuần của build gần nhất
curl -fsS --user "$JENKINS_USER:$JENKINS_TOKEN" "$JENKINS_URL/job/$JOB/lastBuild/consoleText" -o console.txt</code></pre>
<p><strong>Job nằm trong folder</strong> (thư mục gom job, hay gặp ở công ty) thì địa chỉ trên trả 404. Đường đúng có dạng <code>$JENKINS_URL/job/&lt;folder&gt;/job/&lt;tên&gt;/config.xml</code>. Cách chắc nhất: mở trang job trên trình duyệt, chép URL, rồi nối <code>config.xml</code> vào cuối (log thì nối <code>lastBuild/consoleText</code>). Ví dụ:</p>
<pre><code class="language-text">URL trang job : http://localhost:8080/job/labflow/job/deploy-staging/
Cấu hình      : http://localhost:8080/job/labflow/job/deploy-staging/config.xml</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Jenkins) — trên máy bạn, cần thấy:</strong> hai lệnh kết thúc không báo lỗi; <code>config.xml</code> bắt đầu bằng khai báo XML và có thẻ gốc cho biết loại job; <code>console.txt</code> có dòng cho biết ai hoặc cái gì khởi chạy build ở gần đầu, và dòng kết quả ở cuối. Nếu nhận mã 401 hoặc 403 thì sai token hoặc thiếu quyền: hỏi người quản trị, đừng mượn tài khoản người khác. <strong>Đạt khi:</strong> chạy <code>node 01-doc-job.mjs config.xml</code> in đúng loại job của bạn.</p></div>
<div class="callout danger"><p><strong>Không có cờ đỏ ≠ an toàn.</strong> <code>01-doc-job.mjs</code> chỉ đọc ô shell của job freestyle. Với job Pipeline, lệnh nằm trong thẻ <code>&lt;script&gt;</code> hoặc trong Jenkinsfile, nên công cụ in danh sách lệnh và cờ đỏ <em>rỗng</em>: bạn phải tự đọc <code>&lt;script&gt;</code> hoặc Jenkinsfile. Ngay với freestyle, nó cũng không gắn cờ <code>docker push</code> hay lệnh cơ sở dữ liệu. Đọc từng lệnh bằng mắt trước khi bấm chạy.</p></div>
<p>Hai tệp vừa tải có thể chứa địa chỉ nội bộ, tên máy và đôi khi cả bí mật bị ghi nhầm. Không commit chúng, không dán lên công cụ bên ngoài công ty, và xoá khi xong.</p>

<h3>Sản phẩm đầu tiên: "hồ sơ một pipeline"</h3>
<p>Intern ít khi được giao viết lại pipeline ngay. Nhưng một trang ghi chép rõ ràng thì ai cũng cần. Đây là khung dùng suốt khoá (lưu thành <code>HO-SO-PIPELINE.md</code>):</p>
<pre><code class="language-text">Job / pipeline : labflow-deploy-staging
Loại           : freestyle | pipeline dán trong giao diện | Jenkinsfile | .gitlab-ci.yml
Ai chạy nó     : push nhánh nào / lịch / bấm tay / job khác gọi
Máy chạy       : label hoặc tag nào; công cụ phải cài sẵn
Bí mật cần     : TÊN credential/biến (không bao giờ ghi giá trị)
Đụng tới       : máy đích, cơ sở dữ liệu, registry, kênh thông báo
Xanh cuối      : build số mấy, ngày nào
Đỏ đầu         : build số mấy; lệnh đầu tiên báo lỗi
Chưa biết      : câu hỏi còn mở và người có thể trả lời
Chạy lại an toàn? : có / không / chưa rõ — vì sao</code></pre>
<p>Với câu hỏi cho người hướng dẫn, kèm điều đã kiểm: "Build 41 xanh, build 42 đỏ ở <code>scp</code>, mã nguồn giữa hai lần không đổi phần deploy. Máy đích có đổi gì từ thứ Sáu không ạ?" Cách đặt câu hỏi này đã học ở <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-1-4-gia-thuyet">Debug 1.4 — Giả thuyết và biết lúc nào nên hỏi</a>.</p>

<h3>Nếu… thì sao?</h3>
<ul>
<li><strong>Bạn không có quyền xem cấu hình job?</strong> Console Output vẫn cho biết lệnh đã chạy. Xin quyền đọc, đừng xin quyền quản trị.</li>
<li><strong>Log cũ đã bị xoá?</strong> Jenkins có thể được cấu hình chỉ giữ một số build gần nhất. Ghi lại những gì còn, và đề nghị giữ lâu hơn cho job quan trọng.</li>
<li><strong>Máy <code>build-cu</code> chết?</strong> Đây là lúc tầng 3 lộ ra: dựng máy mới thì thiếu đúng công cụ ai đó từng cài tay. Chương 3 giải bằng agent chạy trong container.</li>
<li><strong>Bạn thấy một mật khẩu nằm nguyên trong cấu hình?</strong> Không chép lại, không đưa vào ghi chú. Báo riêng cho người phụ trách để họ đổi mật khẩu đó.</li>
</ul>

<h3>cuongthai.com: pipeline "không ai viết ra" cũng có ở một mình</h3>
<p>cuongthai.com chạy trên một VPS bằng Docker Compose; ảnh build ở máy nhà, deploy bằng script bấm tay <code>deploy-nha.sh</code>, GitHub Actions chỉ chạy lint và typecheck. Chủ dự án chỉ có một người, nhưng vẫn gặp đúng kiểu vấn đề của bài này: hành vi nằm trong script mà người bấm không nghĩ tới.</p>
<ul>
<li><strong>18/08/2026:</strong> dựng ảnh backend bằng nhầm Dockerfile. Build xanh, đẩy xanh, tráo xanh, rồi backend khởi động lại vô tận và API trả 502 khoảng bảy phút. Bài học: xanh chỉ nói rằng <em>những gì được kiểm</em> đã qua. Cách phòng: đã thêm chốt kiểm ảnh trước khi đẩy.</li>
<li><strong>23/09/2026:</strong> script đẩy <code>HEAD</code> tại <em>lúc đẩy</em> chứ không phải commit đã deploy, nên 26 commit chưa deploy lọt lên GitHub. Cách sửa: chốt mã commit ngay lúc bắt đầu.</li>
</ul>
<p><strong>Khi nào KHÔNG cần thêm nền CI:</strong> một người, một VPS, script nằm trong Git, có smoke test (gọi thử vài đường dẫn sau deploy) thì vẫn đủ. Cái nên làm ngay không phải là cài Jenkins mà là viết trang "hồ sơ pipeline" cho script đó. Nền CI đáng giá khi nhiều người cùng bấm deploy, cần biết ai bấm, cần người duyệt, hoặc khách hàng bắt buộc.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><code>Jenkinsfile</code> và <code>.gitlab-ci.yml</code> nằm trong kho mã và được review như mã. Job freestyle cũ được chuyển dần, ưu tiên job đụng production.</li>
<li>Không thử sửa trực tiếp trên job production. Tạo job hoặc nhánh thử, trỏ vào môi trường thử.</li>
<li>Phần dùng chung đưa vào shared library hoặc template có phiên bản; Jenkins được dựng lại được từ tệp cấu hình (JCasC, học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-2-jcasc">bài 5.2</a>).</li>
<li>Việc intern hay được giao: sửa pipeline đỏ, thêm một stage (chặng) quét, chuyển một job freestyle sang Jenkinsfile, viết tài liệu cho pipeline chưa có.</li>
<li>Khi một đội "tạm tắt test", phải có ticket (phiếu việc) ghi ai bật lại, lúc nào.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1 (intern/fresher). "Ngày đầu em thấy một job đỏ mà không biết nó làm gì. Em làm gì?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> Em chưa chạy lại. Em xem loại job và các lệnh để biết nó đụng tới đâu, tìm build xanh cuối và đỏ đầu, đọc Console Output tới lệnh đầu tiên lỗi, ghi lại rồi hỏi người phụ trách.</li>
<li><em>Đào sâu: "vì sao không bấm chạy lại cho nhanh?"</em> Job có thể deploy hoặc đổi dữ liệu trước khi đỏ; chạy lại còn thêm một build mới chen vào lịch sử đang điều tra.</li>
<li><em>Lỗi hay gặp:</em> "em sửa luôn trên giao diện".</li>
</ul>
<p><strong>2 (intern/fresher). "Freestyle job và Pipeline khác gì? Vì sao nên để Jenkinsfile trong Git?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> Freestyle cấu hình bằng ô trên giao diện, lưu trên controller. Pipeline mô tả bằng mã; để trong Git thì có review, lịch sử, quay lại được và dựng lại được khi mất controller.</li>
<li><em>Đào sâu: "job loại Pipeline thì chắc chắn nằm trong Git chứ?"</em> Không. Definition có thể là "Pipeline script" dán trong giao diện.</li>
<li><em>Lỗi hay gặp:</em> nói freestyle "không làm được việc gì". Nó làm được, chỉ khó kiểm soát.</li>
</ul>
<p><strong>3 (1–2 năm). "Test hỏng mà build vẫn xanh. Em nghĩ tới những nguyên nhân nào?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> Có <code>|| true</code>; mất <code>-e</code> vì <code>#!</code> ở đầu ô shell hoặc bước <code>sh</code> làm mất <code>-xe</code> mặc định, hoặc vì lệnh được chuyển sang tệp riêng không có <code>set -e</code> (tệp không thừa hưởng, dù có shebang hay không); ống lệnh không có <code>pipefail</code> nên lấy mã của lệnh cuối; trình chạy test trả mã 0 dù có test lỗi; báo cáo test không được thu nên không đánh dấu build.</li>
<li><em>Đào sâu: "làm sao chặn tái phát?"</em> Cho một test cố tình hỏng trên nhánh thử và xác nhận pipeline đỏ; thêm <code>set -eu</code> rõ ràng; review mọi thay đổi tệp CI.</li>
<li><em>Lỗi hay gặp:</em> chỉ nói "do Jenkins lỗi".</li>
</ul>
<p><strong>4 (3 năm trở lên). "Nhận một Jenkins nhiều job freestyle không tài liệu, kế hoạch của bạn?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> Sao lưu trước. Lập bản đồ job: ai gọi, đụng gì, còn dùng không. Xếp theo rủi ro. Chuyển từng job sang Jenkinsfile, chạy song song bản cũ và mới ở chế độ không deploy, so kết quả, rồi mới tắt (disable) bản cũ, chưa xoá.</li>
<li><em>Đào sâu: "vì sao không viết lại hết một lần?"</em> Hành vi ẩn (cờ shell, tệp sót trong workspace, biến chung) chỉ lộ khi chạy; đổi từng phần thì khoanh vùng được.</li>
<li><em>Lỗi hay gặp:</em> đề xuất đổi sang công cụ khác trước khi biết hệ thống đang làm gì.</li>
</ul>

<h3>Lộ trình khoá: Jenkins, GitLab CI, port, vận hành</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">0</span><div class="lz-nbody"><div class="lz-ntitle">Mục 0 — Bức tranh và lab</div><div class="lz-nsub">Dựng Jenkins, project GitLab.com và runner ở bài 0.1.</div></div></div>
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Chương 1–5 — Jenkins</div><div class="lz-nsub">Kiến trúc, Jenkinsfile, agent, credentials, shared library, JCasC, plugin, phân quyền.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chương 6–8 — GitLab CI</div><div class="lz-nsub">Job, runner, rules, DAG, cache, template, biến, registry, environment, deploy.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chương 9 — Port một pipeline</div><div class="lz-nsub">Chuyển (port) cùng một pipeline từ GitHub Actions sang cả hai.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chương 10 — Vận hành</div><div class="lz-nsub">Sao lưu, nâng cấp, co giãn máy chạy, runbook (sổ tay xử lý sự cố).</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Chương 11–12 — Phỏng vấn và dự án cuối</div><div class="lz-nsub">Kể câu chuyện pipeline của bạn, rồi nghiệm thu trên hai nền.</div></div></div>
</div>
<p>Hai bài đáng nhớ khi cần chữa cháy sớm: <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-3-jenkins-home">1.3 — JENKINS_HOME</a> và <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-4-su-co">10.4 — năm sự cố CI đầu tiên</a>.</p>

<h3>Cách học khoá này: mỗi bài một vòng bốn bước</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đoán</span><span class="lz-d">Trước khi chạy, ghi ra bạn nghĩ output sẽ là gì.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Gõ và chạy</span><span class="lz-d">Tự gõ tệp cấu hình. Chạy và so với điều đã đoán.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Làm hỏng</span><span class="lz-d">Cố ý sai label, bỏ một cờ, đổi tên biến. Đọc lỗi.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Ghi ba dòng</span><span class="lz-d">Triệu chứng, nguyên nhân, cách sửa. Đây là vốn để kể khi phỏng vấn.</span></div>
</div>
<p>Một nhịp tuần gợi ý (bạn chỉnh theo lịch học):</p>
<table><thead><tr><th>Buổi</th><th>Làm gì</th><th>Đầu ra</th></tr></thead><tbody>
<tr><td>Đầu tuần</td><td>Học một đến hai bài, chạy mọi demo</td><td>Ghi chú ba dòng cho mỗi bài</td></tr>
<tr><td>Giữa tuần</td><td>Học tiếp, cố ý làm hỏng pipeline lab</td><td>Một lỗi đã tự chẩn đoán</td></tr>
<tr><td>Cuối tuần</td><td>Làm lab và mốc dự án của chương, làm quiz</td><td>Commit trong repo dự án</td></tr>
</tbody></table>
<p>Đọc bài tiếng Anh sau bài tiếng Việt, ít nhất phần Key terms: giao diện Jenkins, GitLab và tài liệu chính thức đều bằng tiếng Anh. Khi kẹt quá lâu: viết "hồ sơ" của chỗ kẹt như mẫu ở trên rồi mới hỏi.</p>

<h3>Dự án xuyên suốt: pipeline LabFlow</h3>
<p>LabFlow (đặt phòng lab, mượn thiết bị) là dự án đã giới thiệu ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-8-bat-dau-tai-day">bài 0.8</a> cùng các mốc và đề tài thay thế. Bài này thêm cách giữ nó <em>nhận bàn giao được</em>. Tiêu chuẩn chung của đích cuối: test → build ảnh → quét → deploy có duyệt.</p>
<pre><code class="language-text">labflow/
  src/  test/                 mã và test
  ci/test.sh                  lệnh test, mọi nền cùng gọi
  Jenkinsfile                 Jenkins đọc từ Git
  .gitlab-ci.yml              GitLab CI
  .github/workflows/ci.yml    GitHub Actions (bản gốc để đối chiếu)
  HO-SO-PIPELINE.md           trang bàn giao</code></pre>
<p>Phép thử "nhận bàn giao được": một bạn cùng nhóm SWP391 chỉ đọc kho mã có trả lời được pipeline làm gì, cần bí mật tên gì, và đỏ thì xem ở đâu không? Nếu không, tài liệu còn thiếu. Việc ngay bây giờ: nếu chưa chọn đề tài, chọn ở bài 0.8; rồi sang <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1 dựng lab</a> và làm <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-2-lab">Mốc dự án 0</a>.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Trong <code>jgc-lab</code>, tạo <code>ho-so/config.xml</code> và <code>01-doc-job.mjs</code>, chạy. Sau đó xoá dòng <code>curl -s …</code> khỏi tệp XML (giữ lại thẻ <code>&lt;command&gt;</code>) và chạy lại.</li>
<li>Tạo <code>deploy-cu.sh</code> và <code>02-co-xe.mjs</code>, chạy. Thêm dòng <code>set -e</code> vào đầu <code>deploy-cu.sh</code>, đoán trước rồi chạy lại.</li>
<li>Tạo <code>ho-so/gitlab-ci.yml</code> và <code>03-ngoai-tep.mjs</code>, chạy. Khai thêm <code>STAGING_HOST</code> dưới <code>variables:</code> và chạy lại.</li>
<li>Viết <code>HO-SO-PIPELINE.md</code> cho một quy trình thật của bạn (một workflow, hay script deploy đồ án). Điền cả dòng "Chưa biết".</li>
</ol><p><strong>Đạt khi:</strong> bước 1 mất cờ "tải script từ mạng" nhưng còn hai cờ kia; bước 2 cả ba cách A, B, C đều in <code>mã thoát: 1</code>; bước 3 mục [4] chỉ còn <code>SSH_KEY_FILE</code>; bước 4 hồ sơ đủ mọi dòng và không chứa giá trị bí mật nào.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Freestyle job (job bấm tay)</span><span class="v">Job Jenkins cấu hình bằng các ô trên giao diện.</span></div>
<div class="kv"><span class="k">Pipeline script from SCM (pipeline đọc từ Git)</span><span class="v">Job lấy Jenkinsfile từ kho mã.</span></div>
<div class="kv"><span class="k">Console Output (log build)</span><span class="v">Toàn bộ chữ một lần build in ra.</span></div>
<div class="kv"><span class="k">config.xml (tệp cấu hình job)</span><span class="v">Bản ghi cấu hình của một job trên controller.</span></div>
<div class="kv"><span class="k">Shebang (dòng #! đầu tệp)</span><span class="v">Chỉ định chương trình chạy script.</span></div>
<div class="kv"><span class="k">include (kéo cấu hình ngoài)</span><span class="v">GitLab gộp tệp CI khác vào pipeline.</span></div>
<div class="kv"><span class="k">Handover (bàn giao)</span><span class="v">Chuyển một hệ thống cho người khác vận hành tiếp.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Nhận pipeline lạ thì đọc trước, chạy sau, vì job đỏ vẫn có thể đã đổi thứ gì đó.</li>
<li>Logic có thể nằm ở kho mã, máy chủ CI, máy chạy, dịch vụ ngoài và trong đầu người cũ.</li>
<li>Job loại Pipeline chưa chắc nằm trong Git; xem ô Definition.</li>
<li>Jenkins mặc định chạy shell với -xe; <code>#!</code> đầu bước <code>sh</code> làm mất mặc định đó, còn tệp script riêng không thừa hưởng nên phải tự viết set -eu.</li>
<li><code>.gitlab-ci.yml</code> không đổi mà pipeline vẫn có thể đổi qua include, biến, ảnh và runner.</li>
<li>Một trang hồ sơ pipeline là đóng góp nhỏ, thật và vừa sức intern.</li>
</ul>

<h3>Nguồn và đọc thêm</h3>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/getting-started/" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Getting started with Pipeline</span><span class="lc-sub">"Pipeline script" khác "Pipeline script from SCM" thế nào.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/pipeline/steps/workflow-durable-task-step/" target="_blank" rel="noopener">
  <span class="lc-ico">🐚</span>
  <span class="lc-body"><span class="lc-title">Jenkins — sh step reference</span><span class="lc-sub">Cờ -xe mặc định và cách chọn chương trình chạy.</span></span>
</a>
<a class="link-card" href="https://raw.githubusercontent.com/jenkinsci/jenkins/master/core/src/main/resources/hudson/tasks/Shell/help.html" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Jenkins source — Execute shell help</span><span class="lc-sub">Ô shell của freestyle mặc định làm gì.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/system-administration/backing-up/" target="_blank" rel="noopener">
  <span class="lc-ico">💾</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Backing-up/Restoring</span><span class="lc-sub">Trong JENKINS_HOME có gì.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/using/remote-access-api/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Remote Access API</span><span class="lc-sub">Đọc Jenkins bằng script, có xác thực.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/jobConfigHistory/" target="_blank" rel="noopener">
  <span class="lc-ico">🕵️</span>
  <span class="lc-body"><span class="lc-title">Job Configuration History plugin</span><span class="lc-sub">Lưu lại các lần đổi cấu hình.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/pipeline_editor/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">GitLab — Pipeline editor</span><span class="lc-sub">Tab Full configuration đã gộp include.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/yaml/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD YAML syntax</span><span class="lc-sub">include, extends, tags và rules.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/variables/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD variables</span><span class="lc-sub">Biến khai ngoài tệp YAML.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">Codecov — Security update (2021)</span><span class="lc-sub">Chính Codecov kể vụ script bị sửa.</span></span>
</a>
</div>
`,
    },
    {
      title: "0.1 — Lab setup: Jenkins in Docker, a GitLab.com project and a local GitLab Runner|||0.1 — Dựng lab: Jenkins trong Docker, một project GitLab.com và GitLab Runner tại máy",
      slug: "jgc-0-1-lab",
      type: "LESSON",
      isFreePreview: true,
      description: "Dựng Jenkins LTS và agent SSH bằng Docker, khoá cửa tài khoản, đăng ký GitLab Runner cho project riêng, và tạo repo LabFlow dùng cho cả khoá.",
      content: `${SL('jgc-00-1')}
<div class="ml-en">
<span class="eyebrow">Section 0 · Lesson 0.1 · Lab setup</span>
<h2>A good lab is one you can delete, restart, and lose no data</h2>
<p class="lead">This lesson answers: how do you get a real Jenkins, a real agent and a real GitLab Runner on your own machine for the whole course, without turning your laptop into an open door. At the end you have the LabFlow repository on GitLab.com, plus one Jenkins job and one GitLab pipeline that both run against it.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/docker/learn?lessonSlug=dk-7-2-volume">Docker 7.2 — Volumes in depth</a> and <a href="/courses/docker/learn?lessonSlug=dk-8-2-cong-bo-cong">Docker 8.2 — Publishing ports</a>: removing a container loses what it wrote inside, so data you keep belongs in a volume; a published port with no address is reachable by the whole network. This lesson does not re-teach Docker. It applies those two ideas to three CI services.</p></div>

<h3>The picture: three containers and one project online</h3>
<p>Picture a tiny taxi company. The Jenkins <strong>controller</strong> is the dispatch desk: it takes requests, keeps the books and hands out work. A Jenkins <strong>agent</strong> is a driver who does the actual trip. <strong>GitLab Runner</strong> is a casual worker who walks up to GitLab.com's job board and asks "anything for me?". All three run in Docker on your machine. Only the source code and GitLab's job board live on GitLab.com.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">GitLab.com — private project labflow</div><div class="lz-nsub">Holds the code, Jenkinsfile and .gitlab-ci.yml. It cannot call into your machine.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">jenkins (container) — port 127.0.0.1:8080</div><div class="lz-nsub">The controller. All its configuration lives in the jenkins_home volume.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">agent (container) — no published port</div><div class="lz-nsub">The controller connects to it over SSH on the Compose network. It has Git, curl and Node 22.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">runner (container) — outbound only</div><div class="lz-nsub">Asks GitLab.com for work, then has your Docker create one container per job.</div></div></div>
</div>
<p><strong>Compose</strong> (the tool that starts several containers from one file) keeps the whole lab in one readable file, instead of three long <code>docker run</code> commands nobody remembers a week later. The Jenkins documentation uses <code>docker run</code>; this lesson keeps the same ideas (a volume for <code>/var/jenkins_home</code>, a private network, an SSH agent) written as Compose. The lab does not enable the Docker-in-Docker setup from that page, so builds on the agent cannot use the <code>docker</code> command yet; agents and Docker are left to <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-1-docker-agent">chapter 3</a>.</p>

<h3>What you need, and the folder tree</h3>
<table><thead><tr><th>Tool</th><th>Check with</th><th>Note</th></tr></thead><tbody>
<tr><td>Docker Desktop (macOS, Windows) or Docker Engine (Linux)</td><td><code>docker compose version</code></td><td>Install from Docker's official pages; it must be running</td></tr>
<tr><td>Node 22 or newer</td><td><code>node --version</code></td><td>Runs the LabFlow app and the check programs</td></tr>
<tr><td>Git, curl, ssh-keygen</td><td><code>git --version</code></td><td>On Windows, work inside WSL (Linux running inside Windows)</td></tr>
<tr><td>shellcheck, actionlint</td><td><code>shellcheck --version</code></td><td>Linters for shell scripts and workflows; install from their official pages</td></tr>
<tr><td>A free GitLab.com account</td><td>You can sign in</td><td>You may be asked to verify your identity; follow the screen</td></tr>
</tbody></table>
<pre><code class="language-text">jgc-lab/
  lab/                  your machine's infrastructure, NOT pushed to GitLab
    compose.yaml
    agent/Dockerfile
    chuan-bi.sh
  labflow/              the sample repo for the WHOLE COURSE, pushed to GitLab
    package.json  Dockerfile  .gitignore  .dockerignore
    src/dat-phong.mjs  src/server.mjs  test/dat-phong.test.mjs
    ci/test.sh  ci/smoke.sh
    Jenkinsfile  .gitlab-ci.yml  .github/workflows/ci.yml
  01-repo.sh  02-smoke.mjs  03-soi-compose.mjs  04-tag.mjs  compose-xau.yaml</code></pre>
<p>Keeping <code>lab/</code> apart from <code>labflow/</code> is deliberate. <code>lab/</code> will hold a private key. If it sat inside the repository, a single <code>git add .</code> would publish it.</p>

<h3>Step-by-step 1: the LabFlow sample repo for the whole course</h3>
<p>LabFlow is the lab-booking project you met in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-8-bat-dau-tai-day">lesson 0.8</a>. This version adds a small HTTP server and a smoke test (a quick check: does the app come up and answer), so later chapters have something to package and deploy. The three files <code>src/dat-phong.mjs</code>, <code>test/dat-phong.test.mjs</code> and <code>ci/test.sh</code> are unchanged from lesson 0.8; copy them over. If you skipped 0.8, here they are:</p>
<pre><code class="language-javascript">export function trungLich(a, b) {
  return a.phong === b.phong &amp;&amp; a.tu &lt; b.den &amp;&amp; b.tu &lt; a.den;
}</code></pre>
<pre><code class="language-javascript">import { test } from 'node:test';
import assert from 'node:assert/strict';
import { trungLich } from '../src/dat-phong.mjs';

test('hai lịch chồng giờ thì trùng', () =&gt; {
  assert.equal(trungLich({ phong: 'A1', tu: 7, den: 9 }, { phong: 'A1', tu: 8, den: 10 }), true);
});

test('lịch nối đuôi nhau thì không trùng', () =&gt; {
  assert.equal(trungLich({ phong: 'A1', tu: 7, den: 9 }, { phong: 'A1', tu: 9, den: 11 }), false);
});</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

# GitHub Actions: GITHUB_SHA | GitLab CI: CI_COMMIT_SHA | Jenkins (git): GIT_COMMIT
sha="&#36;{GITHUB_SHA:-&#36;{CI_COMMIT_SHA:-&#36;{GIT_COMMIT:-local}}}"
echo "== test LabFlow @ &#36;{sha:0:7} =="
node --test --test-reporter=dot test/dat-phong.test.mjs
echo "== xong =="</code></pre>
<p>The server <code>src/server.mjs</code> has three routes (paths the app answers). By default it listens on <code>127.0.0.1</code> only, so only your machine can call it:</p>
<pre><code class="language-javascript">import http from 'node:http';
import { trungLich } from './dat-phong.mjs';

const lich = [{ phong: 'A1', tu: 7, den: 9 }];

const server = http.createServer((req, res) =&gt; {
  const url = new URL(req.url, 'http://x');
  const tra = (ma, than) =&gt; {
    res.writeHead(ma, { 'content-type': 'application/json' });
    res.end(JSON.stringify(than));
  };
  if (url.pathname === '/health') return tra(200, { ok: true });
  if (url.pathname === '/api/phong') return tra(200, lich);
  if (url.pathname === '/api/trung') {
    const moi = {
      phong: url.searchParams.get('phong'),
      tu: Number(url.searchParams.get('tu')),
      den: Number(url.searchParams.get('den')),
    };
    return tra(200, { trung: lich.some((l) =&gt; trungLich(l, moi)) });
  }
  return tra(404, { loi: 'khong co route' });
});

// Listens on this machine only by default; inside a container set HOST=0.0.0.0
server.listen(Number(process.env.PORT ?? 3000), process.env.HOST ?? '127.0.0.1');
process.on('SIGTERM', () =&gt; server.close());</code></pre>
<p><code>package.json</code>, the <code>Dockerfile</code> (the recipe for the image, used from chapter 8), and the two ignore files:</p>
<pre><code class="language-json">{
  "name": "labflow",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "test": "node --test",
    "start": "node src/server.mjs"
  }
}</code></pre>
<pre><code class="language-text">FROM node:22-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production HOST=0.0.0.0
COPY package.json ./
COPY src ./src
USER node
EXPOSE 3000
CMD ["node", "src/server.mjs"]</code></pre>
<pre><code class="language-bash">printf 'node_modules/&#92;n.env&#92;n*.pem&#92;n*.key&#92;n' &gt; labflow/.gitignore
printf '.git&#92;nnode_modules&#92;n.env&#92;ntest&#92;nci&#92;n' &gt; labflow/.dockerignore</code></pre>
<p>Three pipeline files. All three only call scripts in <code>ci/</code>. The <code>Jenkinsfile</code> demands an agent with the label <code>linux</code>; <code>.gitlab-ci.yml</code> demands a runner with the tag <code>jgc-lab</code>; the GitHub Actions workflow is the original that chapter 9 compares against.</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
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
  }
}</code></pre>
<pre><code class="language-yaml">stages: [test, smoke]

default:
  image: node:22
  tags: [jgc-lab]

test:
  stage: test
  script:
    - ./ci/test.sh

smoke:
  stage: smoke
  script:
    - ./ci/smoke.sh</code></pre>
<pre><code class="language-yaml">name: ci
on: [push]
permissions:
  contents: read
jobs:
  test:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: ./ci/test.sh
      - run: ./ci/smoke.sh</code></pre>
<p>Before pushing anywhere, check the repo locally. <code>01-repo.sh</code> copies it to a temporary folder, makes a trial commit, drops a fake key into it and checks whether Git keeps it out (the script's headings are in Vietnamese: "permissions Git recorded", "number of files that will reach GitLab", "files held back by .gitignore", "lint"):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Usage: ./01-repo.sh [labflow-dir]. Works on a temporary COPY, never the real repo.
set -euo pipefail
nguon="&#36;{1:-labflow}"
tam="$(mktemp -d)"
trap 'rm -rf "$tam"' EXIT
cp -R "$nguon"/. "$tam"/
cd "$tam"
rm -rf .git

git init -q -b main
chmod +x ci/test.sh ci/smoke.sh
echo "khoa gia, chi de thu" &gt; jenkins_agent.key
git add .
git update-index --chmod=+x ci/test.sh ci/smoke.sh

echo "--- quyền Git ghi nhận cho ci/ (100755 = chạy được)"
git ls-files -s ci | awk '{print $1, $4}'
echo "--- số tệp sẽ lên GitLab: $(git ls-files | wc -l | tr -d ' ')"
echo "--- tệp bị .gitignore giữ lại"
git check-ignore -v jenkins_agent.key | awk -F'&#92;t' '{print $1 "  -&gt;  " $2}'

echo "--- soát"
shellcheck ci/test.sh ci/smoke.sh &amp;&amp; echo "shellcheck: 0 cảnh báo"
actionlint &amp;&amp; echo "actionlint: 0 lỗi"
GIT_COMMIT=0000000 ./ci/test.sh</code></pre>
<p>Make it executable and run: <code>chmod +x 01-repo.sh labflow/ci/*.sh &amp;&amp; ./01-repo.sh</code>. Real output from the authoring machine (macOS arm64, Node 26.8.1):</p>
<div class="out">--- quyền Git ghi nhận cho ci/ (100755 = chạy được)
100755 ci/smoke.sh
100755 ci/test.sh
--- số tệp sẽ lên GitLab: 12
--- tệp bị .gitignore giữ lại
.gitignore:4:*.key  -&gt;  jenkins_agent.key
--- soát
shellcheck: 0 cảnh báo
actionlint: 0 lỗi
== test LabFlow @ 0000000 ==
..
== xong ==</div>
<p>Read three things. <code>100755</code> means Git recorded the file as executable, so a Linux CI machine can run it. The fake key <code>jenkins_agent.key</code> was held back by the <code>*.key</code> line. The two dots are two passing tests. Note that <code>.gitignore</code> only matches by <em>name</em>: a key with another name still slips through.</p>

<h3>Step-by-step 2: the smoke test catches a stale build</h3>
<p>A smoke test is like flicking the lights, horn and indicators before riding off: it does not prove the bike is good, it only catches the obviously broken. One thing to know: if another app already holds port 3000, the script will question that app instead; set a different <code>PORT</code>.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Usage: ci/smoke.sh [BASE_URL]. Without BASE_URL it starts the app and stops it itself.
set -euo pipefail
cd "$(dirname "$0")/.."

base="&#36;{1:-}"
if [ -z "$base" ]; then
  port="&#36;{PORT:-3000}"
  PORT="$port" node src/server.mjs &amp;
  pid=$!
  trap 'kill "$pid" 2&gt;/dev/null || true' EXIT
  base="http://127.0.0.1:$port"
  curl -fsS --retry 20 --retry-delay 1 --retry-connrefused -o /dev/null "$base/health"
fi

hong=0
for duong in /health /api/phong "/api/trung?phong=A1&amp;tu=8&amp;den=10"; do
  ma="$(curl -s -o /dev/null -w '%{http_code}' --max-time 5 "$base$duong" || true)"
  echo "$ma $duong"
  [ "$ma" = 200 ] || hong=1
done

if [ "$hong" -ne 0 ]; then
  echo "SMOKE HONG"
  exit 1
fi
echo "SMOKE OK"</code></pre>
<p><code>02-smoke.mjs</code> calls that script twice. The second time it faces a fake server that only has <code>/health</code> left ("SMOKE HONG" means the smoke test failed; "mã thoát" is the exit code):</p>
<pre><code class="language-javascript">// Run ci/smoke.sh twice: against the real LabFlow app, and against a "stale build" missing routes.
import http from 'node:http';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const chayFile = promisify(execFile);
const repo = process.argv[2] ?? 'labflow';
const [cong1, cong2] = [20410, 20411];

async function smoke(tieuDe, args, env = {}) {
  console.log(&#96;--- &#36;{tieuDe}&#96;);
  try {
    const r = await chayFile('bash', [&#96;&#36;{repo}/ci/smoke.sh&#96;, ...args], {
      env: { ...process.env, ...env }, timeout: 15000,
    });
    process.stdout.write(r.stdout);
    console.log('mã thoát: 0');
  } catch (e) {
    process.stdout.write(e.stdout);
    console.log(&#96;mã thoát: &#36;{e.code}&#96;);
  }
}

await smoke('bản hiện tại (script tự bật và tự tắt app)', [], { PORT: String(cong1) });

// Fake build: only /health is left, the other two routes are not mounted
const cu = http.createServer((req, res) =&gt; {
  res.writeHead(req.url === '/health' ? 200 : 404);
  res.end();
});
await new Promise((ok) =&gt; cu.listen(cong2, '127.0.0.1', ok));
try {
  await smoke('bản build cũ đang chạy sẵn', [&#96;http://127.0.0.1:&#36;{cong2}&#96;]);
} finally {
  cu.close();
}</code></pre>
<div class="out">--- bản hiện tại (script tự bật và tự tắt app)
200 /health
200 /api/phong
200 /api/trung?phong=A1&amp;tu=8&amp;den=10
SMOKE OK
mã thoát: 0
--- bản build cũ đang chạy sẵn
200 /health
404 /api/phong
404 /api/trung?phong=A1&amp;tu=8&amp;den=10
SMOKE HONG
mã thoát: 1</div>
<p>The old build still answers <code>200</code> on <code>/health</code>. Checking only <code>/health</code> would have let it through. (On your machine run <code>node 02-smoke.mjs</code>; the demo uses ports 20410 and 20411.)</p>
<div class="note-ct"><p>A true story from cuongthai.com: on 02/07/2026 production was running an old, half-built image that had not mounted the route <code>/api/v1/gifs</code>, so it returned 404. Since then every deploy is followed by a smoke test that calls the core GET routes and treats a 404 as a failed deploy.</p></div>

<h3>Create the GitLab.com project and push LabFlow</h3>
<p>On GitLab.com create a new blank project named <code>labflow</code>, set it to <strong>Private</strong>, and untick the README option. Replace <code>TEN_CUA_BAN</code> with your GitLab username (namespace), both in the <code>git remote add</code> command and in the Jenkins Repository URL field (the first-job section below). For example, for the username <code>an-nguyen</code> the address is <code>https://gitlab.com/an-nguyen/labflow.git</code>. Then inside <code>jgc-lab/labflow</code>:</p>
<pre><code class="language-bash">git init -b main
git add .
git update-index --chmod=+x ci/test.sh ci/smoke.sh
git status --short          <span class="tok-comment"># read the list before committing</span>
git commit -m "LabFlow: app mau va ba pipeline"
git remote add origin https://gitlab.com/TEN_CUA_BAN/labflow.git
git push -u origin main</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine does not push to external services) — on your machine you should see:</strong> when HTTPS asks for a password, use a personal access token with repository write permission, or switch to SSH (revisit <a href="/courses/git/learn?lessonSlug=git-5-2-xac-thuc">Git 5.2 — Authentication</a>; its examples use GitHub but the principle is the same). The first pipeline will sit waiting, because your runner does not exist yet. <strong>Done when:</strong> the project page shows all the files, with no <code>lab/</code> folder and no key file.</p></div>

<h3>Jenkins LTS in Docker, with a volume for its data</h3>
<p>Jenkins ships on two lines: weekly and <strong>LTS</strong> (long-term support, which changes less). The lab uses LTS and <em>pins the version</em>: <code>2.580.3-jdk21</code>, the newest LTS on the changelog page at writing time (released 25/11/2026; read on 08/12/2026). When you study this, open the changelog and take a newer one if there is one.</p>
<p>The file <code>lab/compose.yaml</code>:</p>
<pre><code class="language-yaml">name: jgc-lab
services:
  jenkins:
    image: jenkins/jenkins:2.580.3-jdk21
    restart: unless-stopped
    ports:
      - "127.0.0.1:8080:8080"
    volumes:
      - jenkins_home:/var/jenkins_home

  agent:
    build: ./agent
    restart: unless-stopped
    environment:
      JENKINS_AGENT_SSH_PUBKEY: &#36;{JENKINS_AGENT_SSH_PUBKEY}

  runner:
    image: gitlab/gitlab-runner:alpine-v19.6.2
    restart: unless-stopped
    volumes:
      - runner_config:/etc/gitlab-runner
      - /var/run/docker.sock:/var/run/docker.sock

volumes:
  jenkins_home:
  runner_config:</code></pre>
<div class="kv-grid">
<div class="kv"><span class="k">127.0.0.1:8080:8080 (your machine only)</span><span class="v">People on the same café Wi-Fi cannot open your Jenkins.</span></div>
<div class="kv"><span class="k">jenkins_home (data volume)</span><span class="v">Holds JENKINS_HOME: jobs, build history, plugins, accounts, credentials.</span></div>
<div class="kv"><span class="k">No port 50000</span><span class="v">That port is for inbound TCP agents; the lab uses SSH, so it is not needed.</span></div>
<div class="kv"><span class="k">docker.sock (Docker's control socket)</span><span class="v">Mounted into the runner only. "The attacker's view" explains the price.</span></div>
</div>
<p>The agent image: start from <code>jenkins/ssh-agent</code> and copy Node 22 in from the <code>node</code> image, because our Jenkinsfile runs <code>node</code> directly on the agent. The file <code>lab/agent/Dockerfile</code>:</p>
<pre><code class="language-text">FROM node:22-bookworm-slim AS node

FROM jenkins/ssh-agent:9.9.0-jdk21
RUN apt-get update &#92;
 &amp;&amp; apt-get install -y --no-install-recommends git curl &#92;
 &amp;&amp; rm -rf /var/lib/apt/lists/*
COPY --from=node /usr/local/bin/node /usr/local/bin/node
COPY --from=node /usr/local/lib/node_modules /usr/local/lib/node_modules
RUN ln -s /usr/local/lib/node_modules/npm/bin/npm-cli.js /usr/local/bin/npm</code></pre>
<p>An SSH agent needs a key pair. The <strong>public key</strong> is like a lock: you fit it on the agent's door. The <strong>private key</strong> is the key: only the controller holds it. <code>lab/chuan-bi.sh</code> ("prepare") does that:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Run inside jgc-lab/lab, BEFORE docker compose up
set -euo pipefail

mkdir -p khoa
if [ ! -f khoa/jenkins_agent ]; then
  ssh-keygen -t ed25519 -N '' -C jgc-lab-agent -f khoa/jenkins_agent
fi
printf 'JENKINS_AGENT_SSH_PUBKEY=%s&#92;n' "$(cat khoa/jenkins_agent.pub)" &gt; .env
printf 'khoa/&#92;n.env&#92;n' &gt; .gitignore
echo "Đã tạo khoa/jenkins_agent (khoá RIÊNG) và .env (khoá CÔNG KHAI)."</code></pre>
<p>(This script was tried in a temporary folder on the authoring machine: it creates <code>khoa/</code>, <code>.env</code> and <code>.gitignore</code>.) The key has no passphrase to keep the lab simple; do not use it anywhere else.</p>
<p>Before starting anything, inspect the Compose file with a small program. Next to the good file, create <code>compose-xau.yaml</code> ("bad compose"), the kind you often get by copying in a hurry:</p>
<pre><code class="language-yaml">services:
  jenkins:
    image: jenkins/jenkins:latest
    privileged: true
    ports:
      - "8080:8080"
      - "50000:50000"
    volumes:
      - /var/run/docker.sock:/var/run/docker.sock</code></pre>
<p><code>03-soi-compose.mjs</code> (needs <code>npm install js-yaml@4</code> in <code>jgc-lab</code>; js-yaml is a YAML-reading library):</p>
<pre><code class="language-javascript">// Inspect a lab compose file before starting it. Usage: node 03-soi-compose.mjs &lt;file&gt;
import fs from 'node:fs';
import yaml from 'js-yaml';

const tep = process.argv[2] ?? 'lab/compose.yaml';
const { services } = yaml.load(fs.readFileSync(tep, 'utf8'));
console.log(&#96;== &#36;{tep}&#96;);
let loi = 0;
const bao = (s) =&gt; { loi++; console.log(&#96;  ✗ &#36;{s}&#96;); };

for (const [ten, s] of Object.entries(services)) {
  const anh = s.image ?? '(tự build)';
  const volumes = s.volumes ?? [];
  console.log(&#96;&#36;{ten}: &#36;{anh}&#96;);
  if (s.image &amp;&amp; (!s.image.includes(':') || s.image.endsWith(':latest'))) bao('ảnh không ghim phiên bản');
  if (s.privileged) bao('privileged: true');
  for (const p of s.ports ?? []) {
    if (!String(p).startsWith('127.0.0.1:')) bao(&#96;cổng &#36;{p} mở cho cả mạng, không chỉ máy bạn&#96;);
  }
  if (anh.startsWith('jenkins/jenkins') &amp;&amp; !volumes.some((v) =&gt; /^[A-Za-z0-9][A-Za-z0-9_.-]*:&#92;/var&#92;/jenkins_home$/.test(v)))
    bao('không có named volume cho /var/jenkins_home');
  if (volumes.some((v) =&gt; v.startsWith('/var/run/docker.sock:'))) {
    if (anh.startsWith('gitlab/gitlab-runner')) console.log('  ! giữ docker.sock: chấp nhận cho lab một người');
    else bao('docker.sock gắn vào một dịch vụ không cần nó');
  }
}
console.log(&#96;số lỗi: &#36;{loi}&#96;);
process.exitCode = loi ? 1 : 0;</code></pre>
<p>Run <code>node 03-soi-compose.mjs lab/compose.yaml</code> then <code>node 03-soi-compose.mjs compose-xau.yaml</code>. The Vietnamese messages in order: image not pinned; privileged; port open to the whole network; no named volume; docker.sock mounted where it is not needed; "số lỗi" is the error count:</p>
<div class="out">== lab/compose.yaml
jenkins: jenkins/jenkins:2.580.3-jdk21
agent: (tự build)
runner: gitlab/gitlab-runner:alpine-v19.6.2
  ! giữ docker.sock: chấp nhận cho lab một người
số lỗi: 0

== compose-xau.yaml
jenkins: jenkins/jenkins:latest
  ✗ ảnh không ghim phiên bản
  ✗ privileged: true
  ✗ cổng 8080:8080 mở cho cả mạng, không chỉ máy bạn
  ✗ cổng 50000:50000 mở cho cả mạng, không chỉ máy bạn
  ✗ không có named volume cho /var/jenkins_home
  ✗ docker.sock gắn vào một dịch vụ không cần nó
số lỗi: 6</div>
<p>The program checks only a few rules for this lab; it is not a security scanner. Now start it for real, from <code>jgc-lab/lab</code>:</p>
<pre><code class="language-bash">bash chuan-bi.sh
docker compose up -d --build
docker compose ps
docker compose exec agent node --version
docker compose exec agent git --version</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine does not use Docker for this course) — on your machine you should see:</strong> the first run is slow because Docker downloads images and builds the agent; <code>docker compose ps</code> lists three running services; the agent prints a Node version starting with v22 and a Git version. If port 8080 is taken, change it to <code>127.0.0.1:8081:8080</code>. <strong>Done when:</strong> <code>http://localhost:8080</code> shows the "Unlock Jenkins" screen.</p></div>

<h3>The first admin password, and locking the sign-up door</h3>
<p>On first start Jenkins generates a password and stores it in JENKINS_HOME. Whoever can read that file is the installer. Think of the slip with the code that comes with a new safe: take it out, use it, then switch to your own key.</p>
<pre><code class="language-bash">docker compose exec jenkins cat /var/jenkins_home/secrets/initialAdminPassword</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson — on your machine you should see:</strong> one long string. Do not screenshot it into a group chat. <strong>Done when:</strong> pasting it into "Administrator password" takes you to the next screen.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Unlock Jenkins</span><span class="lz-d">Paste the initial password, click Continue.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Install suggested plugins</span><span class="lz-d">The suggested extensions are enough for the lab. Needs network.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Create First Admin User</span><span class="lz-d">Your own account with its own strong password. Do not skip it.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Jenkins URL</span><span class="lz-d">If asked, keep the localhost address you are using, then Start using Jenkins.</span></div>
</div>
<p>Now open <strong>Manage Jenkins → Security</strong> and check these:</p>
<table><thead><tr><th>Setting</th><th>Must be</th><th>If it is wrong</th></tr></thead><tbody>
<tr><td>Allow users to sign up</td><td>Unticked</td><td>Anyone who reaches the page creates an account; combined with "logged in means full control" they become an administrator</td></tr>
<tr><td>Authorization</td><td>Logged-in users can do anything</td><td>"Anyone can do anything" gives everyone full control with no sign-in</td></tr>
<tr><td>Allow anonymous read access</td><td>Unticked</td><td>People who are not signed in can view jobs and build logs</td></tr>
</tbody></table>
<p>According to the setup wizard's source code (master branch when read), installing through the wizard leaves self sign-up and anonymous read already off. Check anyway: the Jenkins you inherit at work may have been installed differently, or someone turned them on. "Logged-in users can do anything" only suits a server where <em>every</em> account is you; per-team permissions come in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-5-quyen">lesson 5.5</a>.</p>

<h3>Connect the SSH agent, and only then set the built-in node to 0 executors</h3>
<p>An <strong>executor</strong> is like a free seat in a car: an agent with 1 executor does 1 job at a time. The <strong>built-in node</strong> is the controller machine itself when it doubles as a place to build.</p>
<p>Under <strong>Manage Jenkins → Credentials</strong>, add one credential (sign-in data that Jenkins stores) to the global store:</p>
<ul>
<li>Kind: <code>SSH Username with private key</code>; ID: <code>jgc-agent-key</code>; Username: <code>jenkins</code>.</li>
<li>Private Key → Enter directly: paste the whole content of <code>lab/khoa/jenkins_agent</code> (the file <em>without</em> the .pub suffix).</li>
</ul>
<p>Under <strong>Manage Jenkins → Nodes → New Node</strong>, name it <code>agent1</code> and choose Permanent Agent:</p>
<table><thead><tr><th>Field</th><th>Value</th></tr></thead><tbody>
<tr><td>Number of executors</td><td>1</td></tr>
<tr><td>Remote root directory</td><td>/home/jenkins/agent</td></tr>
<tr><td>Labels</td><td>linux</td></tr>
<tr><td>Launch method</td><td>Launch agents via SSH (if missing, install the SSH Build Agents plugin)</td></tr>
<tr><td>Host</td><td>agent (the Compose service name, not localhost)</td></tr>
<tr><td>Credentials</td><td>jgc-agent-key</td></tr>
<tr><td>Host Key Verification Strategy</td><td>Manually provided key</td></tr>
</tbody></table>
<p>The <strong>host key</strong> (the SSH server's identity key) lets the controller be sure it reached the right agent and not an impostor. Print it and paste it into the matching field:</p>
<pre><code class="language-bash">docker compose exec agent cat /etc/ssh/ssh_host_ed25519_key.pub</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson — on your machine you should see:</strong> one line starting with <code>ssh-ed25519</code>. After saving the node, open the log of <code>agent1</code>; the Jenkins documentation gives the success line as "Agent successfully connected and online". <strong>Done when:</strong> the node list shows <code>agent1</code> online.</p></div>
<div class="callout warn"><p><strong>Recreating the agent container changes the host key.</strong> The host key lives inside the container, not in any of the lab's volumes. The README of the <code>jenkins/ssh-agent</code> image states that a recreated container generates a different host key. That happens after <code>docker compose down</code> then <code>up -d</code>, or when Compose replaces the container because the image or configuration changed. Jenkins still holds the old key, so <code>agent1</code> goes offline. With only <code>docker compose stop</code> then <code>start</code> the container is kept and the key stays the same.</p></div>
<p>What to do each time the agent container is recreated (from <code>jgc-lab/lab</code>):</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Get the new key</span><span class="lz-d">Run <code>docker compose exec agent cat /etc/ssh/ssh_host_ed25519_key.pub</code> again.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Paste it into the node</span><span class="lz-d">Manage Jenkins → Nodes → agent1 → Configure: replace the old line in the key field of "Manually provided key", then Save.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Reconnect</span><span class="lz-d">Open the <code>agent1</code> page, click Relaunch agent if it has not come online by itself, then read the log.</span></div>
</div>
<p>Once the agent is online, open <strong>Manage Jenkins → Nodes → Built-In Node → Configure</strong> and set Number of executors to <strong>0</strong>. Do it the other way round and builds queue forever with nobody to take them. Why not build on the controller: a build script would run right next to all configuration and secrets. More in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-2-controller-agent">lesson 1.2</a> and <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-3-bao-mat-agent">lesson 3.3</a>.</p>

<h3>The first Jenkins job, reading the Jenkinsfile from GitLab</h3>
<p>The project is private, so Jenkins needs read access. Do not give it your all-powerful personal token. In the project: <strong>Settings → Repository → Deploy tokens</strong>, create a deploy token (a credential for one project only) with the <code>read_repository</code> scope. It is like giving the courier the gate code, not your whole key ring.</p>
<ol>
<li>In Jenkins add a <code>Username with password</code> credential: the username and token GitLab just showed (shown once), ID <code>gitlab-labflow-read</code>.</li>
<li>New Item → name <code>labflow-test</code> → Pipeline.</li>
<li>Definition: <strong>Pipeline script from SCM</strong> (the pipeline is read from the repository). SCM: Git. Repository URL: <code>https://gitlab.com/TEN_CUA_BAN/labflow.git</code> (replace <code>TEN_CUA_BAN</code> with your namespace). Credentials: the one just created.</li>
<li>Branch Specifier: <code>*/main</code>. Script Path: <code>Jenkinsfile</code>. Save, click Build Now.</li>
</ol>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Jenkins) — on your machine you should see:</strong> Console Output says the build runs on <code>agent1</code>, checks out the code, then runs the Test and Smoke stages in turn; it contains lines with "== test LabFlow @", "200 /health" and "SMOKE OK". <strong>Done when:</strong> the build is green and ran on <code>agent1</code>, not on the controller.</p></div>
<p><em>What if</em> you want a push to start Jenkins automatically? GitLab.com cannot call your <code>localhost</code>, so a webhook (an event-notification call) never arrives. In the lab, click by hand; <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-4-trigger">lesson 2.4</a> covers the kinds of trigger.</p>

<h3>Register a GitLab Runner for your project</h3>
<p>A runner <em>pulls</em> work. Your machine opens no port for GitLab:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Create the runner in the web UI</span><span class="lz-d">GitLab issues an authentication token (the runner's identity), prefixed glrt-.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Register on your machine</span><span class="lz-d">The runner writes the token to config.toml in the runner_config volume.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Ask for work regularly</span><span class="lz-d">The runner calls out to GitLab.com: any job matching my tags?</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Run in a fresh container</span><span class="lz-d">The docker executor creates a container from the job's image and sends the log back.</span></div>
</div>
<ol>
<li>In the project: <strong>Settings → CI/CD → Runners → Create project runner</strong>. Tags: <code>jgc-lab</code>. Leave "Run untagged jobs" unticked. Create it and keep the token page open.</li>
<li>In the same Runners section turn off "Turn on instance runners for this project" (GitLab.com's shared runners), so you know jobs run on your machine. This needs the Owner role; you have it on a personal project.</li>
<li>Register interactively, so the token never lands in your shell history:</li>
</ol>
<pre><code class="language-bash">docker compose exec runner gitlab-runner register
<span class="tok-comment"># URL: https://gitlab.com/</span>
<span class="tok-comment"># token: paste the glrt-… token you just created</span>
<span class="tok-comment"># name: jgc-lab-mac    executor: docker    default image: node:22</span>
docker compose exec runner gitlab-runner verify
docker compose exec runner gitlab-runner list</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no GitLab Runner) — on your machine you should see:</strong> registration reports success; <code>verify</code> reports no connection error; the Runners page shows the runner online. Re-run the pipeline (Build → Pipelines): job <code>test</code> then job <code>smoke</code>, with your runner's name near the top of the log. <strong>Done when:</strong> both jobs are green and the <code>smoke</code> log contains "SMOKE OK".</p></div>
<p>You will find many old guides using <code>--registration-token</code>. GitLab's documentation marks that way as deprecated; use an authentication token as above. Also per the documentation, tags and "run untagged" are set <em>when the runner is created in the web UI</em>, not on the register command.</p>

<h3>Step-by-step 3: why a job stays "pending" forever</h3>
<p>A runner takes a job when it has <strong>every tag</strong> the job asks for. Like a casual-work ad saying "must have a motorbike and a raincoat": miss one and you are not hired. <code>04-tag.mjs</code> simulates that rule by reading your own <code>.gitlab-ci.yml</code>. In its output, "runner NHẬN" means the runner takes the job, "KHÔNG nhận (job chờ)" means it does not and the job waits, "(thử)" marks made-up trial cases ("forgot tags", "mistyped tag", "also demands gpu"), and the first line says this is a SIMULATION, not real GitLab:</p>
<pre><code class="language-javascript">// SIMULATED job-to-runner matching by tag. Usage: node 04-tag.mjs [.gitlab-ci.yml file]
import fs from 'node:fs';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/runners/configure_runners');
const y = yaml.load(fs.readFileSync(process.argv[2] ?? 'labflow/.gitlab-ci.yml', 'utf8'));
const danhRieng = ['stages', 'default', 'variables', 'include', 'workflow'];
const jobs = Object.entries(y).filter(([k]) =&gt; !danhRieng.includes(k) &amp;&amp; !k.startsWith('.'));

const runner = { ten: 'jgc-lab-mac', tags: ['jgc-lab'], chayJobKhongTag: false };

// A runner takes a job when it has ALL of the job tags; an untagged job needs "Run untagged jobs"
const nhan = (tags) =&gt; (tags.length === 0
  ? runner.chayJobKhongTag
  : tags.every((t) =&gt; runner.tags.includes(t)));

const thu = [
  ...jobs.map(([ten, j]) =&gt; [ten, j.tags ?? y.default?.tags ?? []]),
  ['(thử) quên tags', []],
  ['(thử) gõ sai tag', ['jgc_lab']],
  ['(thử) đòi thêm gpu', ['jgc-lab', 'gpu']],
];
console.log(&#96;runner &#36;{runner.ten}: tags=[&#36;{runner.tags}] chạy job không tag=&#36;{runner.chayJobKhongTag}&#96;);
for (const [ten, tags] of thu) {
  console.log(&#96;&#36;{ten.padEnd(20)} tags=[&#36;{tags}] → &#36;{nhan(tags) ? 'runner NHẬN' : 'runner KHÔNG nhận (job chờ)'}&#96;);
}</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/runners/configure_runners
runner jgc-lab-mac: tags=[jgc-lab] chạy job không tag=false
test                 tags=[jgc-lab] → runner NHẬN
smoke                tags=[jgc-lab] → runner NHẬN
(thử) quên tags      tags=[] → runner KHÔNG nhận (job chờ)
(thử) gõ sai tag     tags=[jgc_lab] → runner KHÔNG nhận (job chờ)
(thử) đòi thêm gpu   tags=[jgc-lab,gpu] → runner KHÔNG nhận (job chờ)</div>
<p>The simulation keeps only the tag rule. It ignores protected runners (protected branches only), paused runners and exhausted concurrency. Executors and runner scopes are in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-3-runner">lesson 6.3</a>.</p>

<h3>The final test: switch everything off and on — is it all still there?</h3>
<pre><code class="language-bash">docker compose down        <span class="tok-comment"># removes containers and network, KEEPS volumes</span>
docker volume ls
docker compose up -d
docker compose exec agent cat /etc/ssh/ssh_host_ed25519_key.pub   <span class="tok-comment"># the NEW key, paste it into node agent1</span>
<span class="tok-comment"># docker compose down -v   # DELETES THE VOLUMES TOO: only to start from zero</span></code></pre>
<div class="callout warn"><p><strong>Not run in this lesson — on your machine you should see:</strong> after <code>down</code> the volume list still has <code>jgc-lab_jenkins_home</code> and <code>jgc-lab_runner_config</code>. After starting again, your old account signs in, the <code>labflow-test</code> job and its build history are there, and the runner comes online without registering again. <code>agent1</code>, however, will be offline, because the new agent container has a new host key: paste it again using the three steps in "Connect the SSH agent". <strong>Done when:</strong> the account, job, build history, credentials and runner registration survive with no reconfiguration; after you paste the new host key, <code>agent1</code> is online. The host key is the only thing you re-enter.</p></div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Delete freely</span><span class="lz-v">The jenkins and runner containers: rebuilt from images and compose.yaml, their data is in volumes.</span></div>
<div class="lz-layer"><span class="lz-k">Deletable, with one extra chore</span><span class="lz-v">The agent container: recreating it changes the host key, so you paste the new key into node agent1.</span></div>
<div class="lz-layer"><span class="lz-k">Must keep</span><span class="lz-v">The jenkins_home and runner_config volumes; the lab/khoa folder.</span></div>
<div class="lz-layer"><span class="lz-k">Already safe elsewhere</span><span class="lz-v">Code, Jenkinsfile and .gitlab-ci.yml on GitLab.com.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "tidying up" with <code>down -v</code>.</strong> The <code>-v</code> deletes the volumes: jobs, accounts, credentials and runner registration are gone. Avoid it: use <code>docker compose stop</code> for a pause; before removing any volume, read its name and ask what is in it. And a volume is <em>not a backup</em>: it sits on the same disk. Backing up JENKINS_HOME is in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-3-jenkins-home">lesson 1.3</a>.</p></div>

<h3>What if: seven places people get stuck</h3>
<table><thead><tr><th>Symptom</th><th>Look here first</th></tr></thead><tbody>
<tr><td>Agent offline, log shows an authentication error</td><td>Does the public key in <code>.env</code> match the private key you pasted? Is the username <code>jenkins</code>?</td></tr>
<tr><td>Agent offline, log cannot connect</td><td>Host must be <code>agent</code>. Inside a container, <code>localhost</code> is that container itself</td></tr>
<tr><td>Agent offline after <code>down</code>/<code>up</code>, log mentions the host key</td><td>The new agent container has a new host key: read it again with <code>cat /etc/ssh/ssh_host_ed25519_key.pub</code> inside the agent and paste it into node <code>agent1</code></td></tr>
<tr><td>Build waits in the queue</td><td>Is the node label exactly <code>linux</code>? Is the agent online?</td></tr>
<tr><td>"Permission denied" running <code>./ci/test.sh</code></td><td>The executable bit in Git: <code>git ls-files -s ci</code> must show 100755</td></tr>
<tr><td>GitLab job pending</td><td>Job tags versus runner tags; is the runner online</td></tr>
<tr><td>Runner says it cannot talk to Docker</td><td>The <code>/var/run/docker.sock</code> volume line; is Docker running</td></tr>
</tbody></table>

<h3>The attacker's view: what this lab opens, and to whom</h3>
<p><strong>docker.sock</strong> is the door for giving Docker orders. Whoever controls it can create a container that mounts the Docker host's disk directly. In the lab only the <code>runner</code> container holds it; job containers do not get the socket unless you add it in <code>config.toml</code>, and <code>privileged</code> mode must stay off. GitLab Runner's security documentation warns that with privileged mode on, whoever runs a job could gain full root access to the host.</p>
<p>And whoever can write <code>.gitlab-ci.yml</code> can write commands that will run on your machine. So: private project, a runner attached to that project only, no strangers invited, and never use the runner on your personal laptop for a team or company project. The same theme is in <a href="/courses/github-actions/learn?lessonSlug=ga-13-3-bao-mat-self-hosted">GitHub Actions 13.3</a>.</p>
<p>Jenkins has a real example: <strong>CVE-2024-23897</strong> (security advisory of 24/01/2024): Jenkins's built-in CLI allowed reading arbitrary files on the controller, which could lead to remote code execution; LTS 2.426.2 and earlier were affected. The lesson for the lab: pinning a version does not mean leaving it forever — watch the advisory page and raise the number; and listen on <code>127.0.0.1</code> only, so an unpatched hole cannot be reached from outside.</p>

<h3>cuongthai.com: when you should NOT set this up</h3>
<p>Your site is one VPS running Docker Compose, images built on the home machine, deployed by a hand-run script, with GitHub Actions only linting and type-checking. There is no reason to add Jenkins there: one more service to patch and back up, competing for RAM on the machine that runs production (that machine has run out of RAM during builds before). <em>Do not install this lab on the VPS.</em></p>
<p>A separate CI server is worth thinking about when: several people push and need one shared place to check; code may not leave the company network; or the customer already requires Jenkins/GitLab. This lab is for <em>learning</em> the third case, which you may well meet during an internship.</p>

<h3>How companies do it</h3>
<ul>
<li>An intern usually does not install Jenkins. You get a narrow account; a platform team runs the controller, often built with <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-2-jcasc">JCasC</a> (configuring Jenkins from a file) instead of clicking as in this lesson.</li>
<li>Builds do not run on the controller; agents are often single-use.</li>
<li>Sign-in goes through SSO (the company's single sign-on), with permissions per folder or team.</li>
<li>Runners live on dedicated machines, not laptops; production runners are separate.</li>
<li>Typical first-week tasks: "our job is stuck pending" (check labels and tags), "the agent is offline" (read the node log), "the pipeline went red after an image change". The seven-places table above is practice for exactly these.</li>
</ul>

<h3>What interviewers ask</h3>
<p><strong>1. (Intern) If Jenkins runs in Docker, where is the data? Is it lost when the container is removed?</strong><br>Model answer: the data is in JENKINS_HOME, which the official image puts at <code>/var/jenkins_home</code>; with a volume mounted there, removing the container loses nothing, removing the volume loses it all. Follow-up: "is a volume a backup, and why not?" Common mistake: "Docker keeps everything for you".</p>
<p><strong>2. (Intern) The runner is registered but the job stays pending. What do you check?</strong><br>Model answer: is the runner online; job tags versus runner tags; does it accept untagged jobs; protected runner versus branch; any free capacity. Follow-up: "why does one missing tag block it?" Common mistake: registering another runner before reading the tags.</p>
<p><strong>3. (1–2 years) Why set the built-in node's executors to 0?</strong><br>Model answer: builds on the controller can read configuration and secrets and can choke the dispatcher; pushing builds to agents isolates them. Follow-up: "is the agent then completely safe?" (no: it still receives the job's credentials). Common mistake: answering only "for speed".</p>
<p><strong>4. (3+ years) Is mounting docker.sock into a runner acceptable?</strong><br>Model answer: it grants nearly administrator power over the Docker host; acceptable on a one-person lab machine; at work use dedicated, single-use runner hosts, separated by trust level, with privileged off. Follow-up: "what if a job must build a Docker image?" Common mistake: "it runs in a container, so it is safe".</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>./01-repo.sh</code> and <code>node 02-smoke.mjs</code>. In <code>labflow/src/server.mjs</code> change <code>'/api/phong'</code> to <code>'/api/rooms'</code>, predict, then run <code>02-smoke.mjs</code> again. Undo.</li>
<li>Run <code>node 03-soi-compose.mjs compose-xau.yaml</code> and fix <code>compose-xau.yaml</code> one error at a time until it prints <code>số lỗi: 0</code>.</li>
<li>In <code>04-tag.mjs</code> set <code>chayJobKhongTag</code> to <code>true</code>, predict which line changes, then run.</li>
<li>If the lab is up: do the <code>down</code> then <code>up -d</code> test. First predict whether <code>agent1</code> comes back online, then get the new host key and paste it into the node.</li>
</ol><p><strong>Done when:</strong> step 1 prints <code>404 /api/phong</code> and <code>mã thoát: 1</code> for the first of the two calls, and <code>SMOKE OK</code> again after undoing; step 2 prints <code>số lỗi: 0</code>; in step 3, among the job lines only "(thử) quên tags" changes to runner NHẬN; in step 4 the job and runner registration survive, and <code>agent1</code> is online after you paste the new host key. Installing the whole lab may take longer than 20 minutes; that is not counted in this exercise.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">LTS (long-term support)</span><span class="v">The Jenkins release line to use where stability matters.</span></div>
<div class="kv"><span class="k">JENKINS_HOME</span><span class="v">The data directory: jobs, builds, plugins, accounts, credentials.</span></div>
<div class="kv"><span class="k">Volume</span><span class="v">Docker-managed storage that outlives containers.</span></div>
<div class="kv"><span class="k">Executor</span><span class="v">In Jenkins, a node's concurrent slots; in GitLab Runner, the way a job is run.</span></div>
<div class="kv"><span class="k">Authentication token</span><span class="v">The glrt- string that connects a runner to GitLab; it is a secret.</span></div>
<div class="kv"><span class="k">Deploy token</span><span class="v">A narrow credential for one project, such as read-only repository access.</span></div>
<div class="kv"><span class="k">Smoke test</span><span class="v">Calling a few core routes to catch obvious breakage.</span></div>
<div class="kv"><span class="k">Host key</span><span class="v">The identity key that proves you reached the right SSH machine.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>The lab is a controller, an SSH agent and a GitLab Runner in one Compose file, plus a private project on GitLab.com.</li>
<li>Pin image versions, publish ports on 127.0.0.1 only, keep data in volumes; the agent's host key is the exception, it changes when the container is recreated and must be pasted again.</li>
<li>After the initial password comes your own account; confirm self sign-up and anonymous read are both off.</li>
<li>Get the agent online first, then set the built-in node's executors to 0.</li>
<li>A runner calls out to ask for work and takes a job only when it has every tag.</li>
<li>docker.sock is a very large power: fine for a one-person lab, not for a shared project.</li>
</ul>

<h3>Sources</h3>
<a class="link-card" href="https://www.jenkins.io/doc/book/installing/docker/" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Installing with Docker</span><span class="lc-sub">Official docker run steps and the initial password.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/using/using-agents/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Using agents</span><span class="lc-sub">The SSH agent in Docker, field by field.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/security/controller-isolation/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Controller Isolation</span><span class="lc-sub">Why and how to set the built-in node to 0 executors.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/security/access-control/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Access Control</span><span class="lc-sub">Security realm and authorization strategy.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/changelog-stable/" target="_blank" rel="noopener">
  <span class="lc-ico">📅</span>
  <span class="lc-body"><span class="lc-title">Jenkins — LTS changelog</span><span class="lc-sub">Find the newest LTS before pinning.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/security/advisory/2024-01-24/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Advisory 2024-01-24 (CVE-2024-23897)</span><span class="lc-sub">Affected and fixed versions.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/runner/install/docker/" target="_blank" rel="noopener">
  <span class="lc-ico">🏃</span>
  <span class="lc-body"><span class="lc-title">GitLab Runner — run in Docker</span><span class="lc-sub">Volumes and the socket the runner needs.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/runner/register/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">GitLab Runner — Registering</span><span class="lc-sub">Authentication tokens and deprecated registration tokens.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/runners/runners_scope/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">GitLab — Runner scopes</span><span class="lc-sub">Creating a project runner and turning off instance runners.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/runners/configure_runners/" target="_blank" rel="noopener">
  <span class="lc-ico">🏷️</span>
  <span class="lc-body"><span class="lc-title">GitLab — Configure runners</span><span class="lc-sub">Tags and untagged jobs.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/runner/security/" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">GitLab Runner — Security</span><span class="lc-sub">Risks of the shell executor and privileged mode.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/user/project/deploy_tokens/" target="_blank" rel="noopener">
  <span class="lc-ico">🎫</span>
  <span class="lc-body"><span class="lc-title">GitLab — Deploy tokens</span><span class="lc-sub">Read-only access to one project.</span></span>
</a>
<a class="link-card" href="https://shellcheck.net/" target="_blank" rel="noopener">
  <span class="lc-ico">🐚</span>
  <span class="lc-body"><span class="lc-title">ShellCheck</span><span class="lc-sub">Shell script linter.</span></span>
</a>
<a class="link-card" href="https://github.com/rhysd/actionlint" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">actionlint</span><span class="lc-sub">Workflow linter.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bài 0.1 · Dựng lab</span>
<h2>Một lab tốt là lab xoá container đi, bật lại, mà không mất dữ liệu</h2>
<p class="lead">Bài này trả lời: làm sao có trên máy mình một Jenkins thật, một agent thật và một GitLab Runner thật để học cả khoá, mà không biến máy cá nhân thành cửa mở cho người khác. Học xong bạn có repo LabFlow trên GitLab.com, một job Jenkins và một pipeline GitLab cùng chạy được trên repo đó.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/docker/learn?lessonSlug=dk-7-2-volume">Docker 7.2 — Volume, đào sâu</a> và <a href="/courses/docker/learn?lessonSlug=dk-8-2-cong-bo-cong">Docker 8.2 — Công bố cổng</a>: container (hộp chạy ứng dụng) bị xoá là mất phần ghi bên trong, dữ liệu cần giữ phải nằm ở volume (ổ lưu do Docker quản lý); cổng công bố không ghi địa chỉ thì cả mạng gọi vào được. Bài này không dạy lại Docker. Nó dùng hai ý đó cho ba dịch vụ CI.</p></div>

<h3>Bức tranh lab: ba container, một project trên mạng</h3>
<p>Hãy hình dung một hãng taxi thu nhỏ. <strong>Controller</strong> (bộ điều khiển của Jenkins) là tổng đài: nhận yêu cầu, ghi sổ, phân việc. <strong>Agent</strong> (máy làm việc của Jenkins) là tài xế: đi làm thật. <strong>GitLab Runner</strong> (chương trình chạy job cho GitLab) là một công nhân thời vụ: tự đến bảng phân công của GitLab.com hỏi "có việc cho tôi không". Cả ba chạy bằng Docker trên máy bạn. Riêng mã nguồn và bảng phân công của GitLab nằm trên GitLab.com.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">GitLab.com — project labflow (riêng tư)</div><div class="lz-nsub">Giữ mã và Jenkinsfile, .gitlab-ci.yml. Không gọi được vào máy bạn.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">jenkins (container) — cổng 127.0.0.1:8080</div><div class="lz-nsub">Controller. Mọi cấu hình nằm ở volume jenkins_home.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">agent (container) — không công bố cổng</div><div class="lz-nsub">Controller nối SSH tới nó qua mạng riêng của Compose. Có Git, curl, Node 22.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">runner (container) — chỉ gọi đi</div><div class="lz-nsub">Hỏi GitLab.com xin việc, rồi nhờ Docker của máy bạn tạo một container cho mỗi job.</div></div></div>
</div>
<p><strong>Compose</strong> (công cụ bật nhiều container từ một tệp) cho cả lab nằm trong một tệp đọc được, thay vì ba lệnh <code>docker run</code> dài mà một tuần sau không ai nhớ. Tài liệu Jenkins hướng dẫn bằng lệnh <code>docker run</code>; bài này giữ cùng ý (volume cho <code>/var/jenkins_home</code>, mạng riêng, agent SSH) và viết thành Compose. Lab chưa bật Docker-in-Docker (Docker chạy lồng trong Docker) như tài liệu đó, nên build trên agent chưa dùng được lệnh <code>docker</code>; chuyện agent và Docker để <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-1-docker-agent">chương 3</a>.</p>

<h3>Cần gì trên máy, và cây thư mục</h3>
<table><thead><tr><th>Công cụ</th><th>Kiểm bằng</th><th>Ghi chú</th></tr></thead><tbody>
<tr><td>Docker Desktop (macOS, Windows) hoặc Docker Engine (Linux)</td><td><code>docker compose version</code></td><td>Cài theo trang chính thức của Docker; phải đang chạy</td></tr>
<tr><td>Node 22 trở lên</td><td><code>node --version</code></td><td>Chạy app LabFlow và các chương trình kiểm</td></tr>
<tr><td>Git, curl, ssh-keygen</td><td><code>git --version</code></td><td>Windows: làm bài trong WSL (Linux chạy trong Windows)</td></tr>
<tr><td>shellcheck, actionlint</td><td><code>shellcheck --version</code></td><td>Công cụ soát script shell và workflow; cài theo trang chính thức</td></tr>
<tr><td>Tài khoản GitLab.com miễn phí</td><td>Đăng nhập được</td><td>Có thể bị yêu cầu xác minh danh tính; làm theo màn hình</td></tr>
</tbody></table>
<pre><code class="language-text">jgc-lab/
  lab/                  hạ tầng của máy bạn, KHÔNG đẩy lên GitLab
    compose.yaml
    agent/Dockerfile
    chuan-bi.sh
  labflow/              repo mẫu dùng cho CẢ KHOÁ, đẩy lên GitLab
    package.json  Dockerfile  .gitignore  .dockerignore
    src/dat-phong.mjs  src/server.mjs  test/dat-phong.test.mjs
    ci/test.sh  ci/smoke.sh
    Jenkinsfile  .gitlab-ci.yml  .github/workflows/ci.yml
  01-repo.sh  02-smoke.mjs  03-soi-compose.mjs  04-tag.mjs  compose-xau.yaml</code></pre>
<p>Tách <code>lab/</code> khỏi <code>labflow/</code> là cố ý. Thư mục <code>lab/</code> sẽ chứa một khoá riêng (private key). Nếu nó nằm trong kho mã, chỉ một lần <code>git add .</code> là khoá lên mạng.</p>

<h3>Chạy thử từng bước 1: repo mẫu LabFlow dùng cho cả khoá</h3>
<p>LabFlow là dự án đặt phòng lab đã gặp ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-8-bat-dau-tai-day">bài 0.8</a>. Bản ở đây có thêm một máy chủ HTTP nhỏ và một smoke test (kiểm nhanh: app bật lên có trả lời không), để các chương sau có thứ mà đóng ảnh và deploy. Ba tệp <code>src/dat-phong.mjs</code>, <code>test/dat-phong.test.mjs</code>, <code>ci/test.sh</code> giữ nguyên như bài 0.8, chép sang. Nếu chưa làm bài 0.8, đây là chúng:</p>
<pre><code class="language-javascript">export function trungLich(a, b) {
  return a.phong === b.phong &amp;&amp; a.tu &lt; b.den &amp;&amp; b.tu &lt; a.den;
}</code></pre>
<pre><code class="language-javascript">import { test } from 'node:test';
import assert from 'node:assert/strict';
import { trungLich } from '../src/dat-phong.mjs';

test('hai lịch chồng giờ thì trùng', () =&gt; {
  assert.equal(trungLich({ phong: 'A1', tu: 7, den: 9 }, { phong: 'A1', tu: 8, den: 10 }), true);
});

test('lịch nối đuôi nhau thì không trùng', () =&gt; {
  assert.equal(trungLich({ phong: 'A1', tu: 7, den: 9 }, { phong: 'A1', tu: 9, den: 11 }), false);
});</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

# GitHub Actions: GITHUB_SHA | GitLab CI: CI_COMMIT_SHA | Jenkins (git): GIT_COMMIT
sha="&#36;{GITHUB_SHA:-&#36;{CI_COMMIT_SHA:-&#36;{GIT_COMMIT:-local}}}"
echo "== test LabFlow @ &#36;{sha:0:7} =="
node --test --test-reporter=dot test/dat-phong.test.mjs
echo "== xong =="</code></pre>
<p>Máy chủ <code>src/server.mjs</code> có ba route (đường dẫn app trả lời). Mặc định nó chỉ nghe ở <code>127.0.0.1</code>, tức chỉ máy bạn gọi được:</p>
<pre><code class="language-javascript">import http from 'node:http';
import { trungLich } from './dat-phong.mjs';

const lich = [{ phong: 'A1', tu: 7, den: 9 }];

const server = http.createServer((req, res) =&gt; {
  const url = new URL(req.url, 'http://x');
  const tra = (ma, than) =&gt; {
    res.writeHead(ma, { 'content-type': 'application/json' });
    res.end(JSON.stringify(than));
  };
  if (url.pathname === '/health') return tra(200, { ok: true });
  if (url.pathname === '/api/phong') return tra(200, lich);
  if (url.pathname === '/api/trung') {
    const moi = {
      phong: url.searchParams.get('phong'),
      tu: Number(url.searchParams.get('tu')),
      den: Number(url.searchParams.get('den')),
    };
    return tra(200, { trung: lich.some((l) =&gt; trungLich(l, moi)) });
  }
  return tra(404, { loi: 'khong co route' });
});

// Mặc định chỉ nghe trên máy mình; trong container đặt HOST=0.0.0.0
server.listen(Number(process.env.PORT ?? 3000), process.env.HOST ?? '127.0.0.1');
process.on('SIGTERM', () =&gt; server.close());</code></pre>
<p><code>package.json</code>, <code>Dockerfile</code> (công thức đóng ảnh, dùng từ chương 8), hai tệp "bỏ qua":</p>
<pre><code class="language-json">{
  "name": "labflow",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "test": "node --test",
    "start": "node src/server.mjs"
  }
}</code></pre>
<pre><code class="language-text">FROM node:22-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production HOST=0.0.0.0
COPY package.json ./
COPY src ./src
USER node
EXPOSE 3000
CMD ["node", "src/server.mjs"]</code></pre>
<pre><code class="language-bash">printf 'node_modules/&#92;n.env&#92;n*.pem&#92;n*.key&#92;n' &gt; labflow/.gitignore
printf '.git&#92;nnode_modules&#92;n.env&#92;ntest&#92;nci&#92;n' &gt; labflow/.dockerignore</code></pre>
<p>Ba tệp pipeline. Cả ba chỉ gọi script trong <code>ci/</code>. <code>Jenkinsfile</code> đòi agent có label (nhãn) <code>linux</code>; <code>.gitlab-ci.yml</code> đòi runner có tag (thẻ) <code>jgc-lab</code>; workflow GitHub Actions là bản gốc để chương 9 đối chiếu.</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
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
  }
}</code></pre>
<pre><code class="language-yaml">stages: [test, smoke]

default:
  image: node:22
  tags: [jgc-lab]

test:
  stage: test
  script:
    - ./ci/test.sh

smoke:
  stage: smoke
  script:
    - ./ci/smoke.sh</code></pre>
<pre><code class="language-yaml">name: ci
on: [push]
permissions:
  contents: read
jobs:
  test:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: ./ci/test.sh
      - run: ./ci/smoke.sh</code></pre>
<p>Trước khi đẩy lên đâu cả, hãy soát repo tại chỗ. Tệp <code>01-repo.sh</code> chép repo sang thư mục tạm, commit thử, đặt vào đó một khoá giả rồi xem Git có chặn không:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dùng: ./01-repo.sh [thư-mục-labflow]. Làm trên BẢN SAO tạm, không đụng repo thật.
set -euo pipefail
nguon="&#36;{1:-labflow}"
tam="$(mktemp -d)"
trap 'rm -rf "$tam"' EXIT
cp -R "$nguon"/. "$tam"/
cd "$tam"
rm -rf .git

git init -q -b main
chmod +x ci/test.sh ci/smoke.sh
echo "khoa gia, chi de thu" &gt; jenkins_agent.key
git add .
git update-index --chmod=+x ci/test.sh ci/smoke.sh

echo "--- quyền Git ghi nhận cho ci/ (100755 = chạy được)"
git ls-files -s ci | awk '{print $1, $4}'
echo "--- số tệp sẽ lên GitLab: $(git ls-files | wc -l | tr -d ' ')"
echo "--- tệp bị .gitignore giữ lại"
git check-ignore -v jenkins_agent.key | awk -F'&#92;t' '{print $1 "  -&gt;  " $2}'

echo "--- soát"
shellcheck ci/test.sh ci/smoke.sh &amp;&amp; echo "shellcheck: 0 cảnh báo"
actionlint &amp;&amp; echo "actionlint: 0 lỗi"
GIT_COMMIT=0000000 ./ci/test.sh</code></pre>
<p>Cấp quyền chạy rồi gọi: <code>chmod +x 01-repo.sh labflow/ci/*.sh &amp;&amp; ./01-repo.sh</code>. Output chạy thật trên máy soạn (macOS arm64, Node 26.8.1):</p>
<div class="out">--- quyền Git ghi nhận cho ci/ (100755 = chạy được)
100755 ci/smoke.sh
100755 ci/test.sh
--- số tệp sẽ lên GitLab: 12
--- tệp bị .gitignore giữ lại
.gitignore:4:*.key  -&gt;  jenkins_agent.key
--- soát
shellcheck: 0 cảnh báo
actionlint: 0 lỗi
== test LabFlow @ 0000000 ==
..
== xong ==</div>
<p>Đọc ba điều. <code>100755</code> nghĩa là Git ghi nhận tệp có quyền thực thi, nên máy Linux của CI chạy được. Khoá giả <code>jenkins_agent.key</code> bị dòng <code>*.key</code> giữ lại. Hai dấu chấm là hai test qua. Lưu ý <code>.gitignore</code> chỉ chặn theo <em>tên</em>: một khoá đặt tên khác vẫn lọt.</p>

<h3>Chạy thử từng bước 2: smoke test bắt được bản build cũ</h3>
<p>Smoke test giống việc bật thử đèn, còi, xi-nhan trước khi dắt xe ra đường: không chứng minh xe tốt, chỉ bắt được cái hỏng rõ ràng. Một chỗ phải biết: nếu cổng 3000 đang có app khác, script sẽ hỏi nhầm app đó; hãy đặt biến <code>PORT</code> khác.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dùng: ci/smoke.sh [BASE_URL]. Không đưa BASE_URL thì tự bật app rồi tự tắt.
set -euo pipefail
cd "$(dirname "$0")/.."

base="&#36;{1:-}"
if [ -z "$base" ]; then
  port="&#36;{PORT:-3000}"
  PORT="$port" node src/server.mjs &amp;
  pid=$!
  trap 'kill "$pid" 2&gt;/dev/null || true' EXIT
  base="http://127.0.0.1:$port"
  curl -fsS --retry 20 --retry-delay 1 --retry-connrefused -o /dev/null "$base/health"
fi

hong=0
for duong in /health /api/phong "/api/trung?phong=A1&amp;tu=8&amp;den=10"; do
  ma="$(curl -s -o /dev/null -w '%{http_code}' --max-time 5 "$base$duong" || true)"
  echo "$ma $duong"
  [ "$ma" = 200 ] || hong=1
done

if [ "$hong" -ne 0 ]; then
  echo "SMOKE HONG"
  exit 1
fi
echo "SMOKE OK"</code></pre>
<p><code>02-smoke.mjs</code> gọi script đó hai lần. Lần sau cho nó đối mặt một máy chủ giả chỉ còn <code>/health</code>:</p>
<pre><code class="language-javascript">// Chạy ci/smoke.sh hai lần: với app LabFlow thật, và với một bản "build cũ" thiếu route.
import http from 'node:http';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const chayFile = promisify(execFile);
const repo = process.argv[2] ?? 'labflow';
const [cong1, cong2] = [20410, 20411];

async function smoke(tieuDe, args, env = {}) {
  console.log(&#96;--- &#36;{tieuDe}&#96;);
  try {
    const r = await chayFile('bash', [&#96;&#36;{repo}/ci/smoke.sh&#96;, ...args], {
      env: { ...process.env, ...env }, timeout: 15000,
    });
    process.stdout.write(r.stdout);
    console.log('mã thoát: 0');
  } catch (e) {
    process.stdout.write(e.stdout);
    console.log(&#96;mã thoát: &#36;{e.code}&#96;);
  }
}

await smoke('bản hiện tại (script tự bật và tự tắt app)', [], { PORT: String(cong1) });

// Bản giả: chỉ còn /health, hai route kia chưa được gắn
const cu = http.createServer((req, res) =&gt; {
  res.writeHead(req.url === '/health' ? 200 : 404);
  res.end();
});
await new Promise((ok) =&gt; cu.listen(cong2, '127.0.0.1', ok));
try {
  await smoke('bản build cũ đang chạy sẵn', [&#96;http://127.0.0.1:&#36;{cong2}&#96;]);
} finally {
  cu.close();
}</code></pre>
<div class="out">--- bản hiện tại (script tự bật và tự tắt app)
200 /health
200 /api/phong
200 /api/trung?phong=A1&amp;tu=8&amp;den=10
SMOKE OK
mã thoát: 0
--- bản build cũ đang chạy sẵn
200 /health
404 /api/phong
404 /api/trung?phong=A1&amp;tu=8&amp;den=10
SMOKE HONG
mã thoát: 1</div>
<p>Bản cũ vẫn trả <code>200</code> ở <code>/health</code>. Chỉ kiểm <code>/health</code> thì đã cho qua. (Trên máy bạn gọi <code>node 02-smoke.mjs</code>; demo dùng cổng 20410 và 20411.)</p>
<div class="note-ct"><p>Chuyện thật của cuongthai.com: ngày 02/07/2026 production chạy một bản build cũ, dựng dở, không gắn route <code>/api/v1/gifs</code> nên trả 404. Từ đó sau mỗi lần deploy có một smoke test gọi các route GET cốt lõi và coi 404 là deploy hỏng.</p></div>

<h3>Tạo project GitLab.com và đẩy LabFlow lên</h3>
<p>Trên GitLab.com: tạo project mới kiểu trống (blank project), tên <code>labflow</code>, chọn <strong>Private</strong> (riêng tư), bỏ ô tạo README. Thay <code>TEN_CUA_BAN</code> bằng tên người dùng (namespace) GitLab của bạn, ở cả lệnh <code>git remote add</code> và ô Repository URL của Jenkins (phần job đầu tiên bên dưới). Ví dụ tên người dùng là <code>an-nguyen</code> thì địa chỉ là <code>https://gitlab.com/an-nguyen/labflow.git</code>. Rồi trong thư mục <code>jgc-lab/labflow</code>:</p>
<pre><code class="language-bash">git init -b main
git add .
git update-index --chmod=+x ci/test.sh ci/smoke.sh
git status --short          <span class="tok-comment"># đọc danh sách trước khi commit</span>
git commit -m "LabFlow: app mau va ba pipeline"
git remote add origin https://gitlab.com/TEN_CUA_BAN/labflow.git
git push -u origin main</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không đẩy lên dịch vụ ngoài) — trên máy bạn, cần thấy:</strong> khi được hỏi mật khẩu qua HTTPS, dùng personal access token (mã truy cập cá nhân) có quyền ghi repo, hoặc chuyển sang SSH (xem lại <a href="/courses/git/learn?lessonSlug=git-5-2-xac-thuc">Git 5.2 — Xác thực</a>, ví dụ ở đó dùng GitHub nhưng nguyên lý giống nhau). Pipeline đầu tiên sẽ ở trạng thái chờ, vì chưa có runner của bạn. <strong>Đạt khi:</strong> trang project hiện đủ các tệp, không có thư mục <code>lab/</code> hay tệp khoá nào.</p></div>

<h3>Jenkins LTS bằng Docker, với volume giữ dữ liệu</h3>
<p>Jenkins có hai kênh phát hành: weekly (hằng tuần) và <strong>LTS</strong> (bản hỗ trợ dài, ít đổi hơn). Lab dùng LTS và <em>ghim số phiên bản</em>: <code>2.580.3-jdk21</code>, bản LTS mới nhất trên trang changelog lúc soạn (phát hành 25/11/2026; đọc ngày 08/12/2026). Khi bạn học, hãy mở trang changelog và lấy bản mới hơn nếu có.</p>
<p>Tệp <code>lab/compose.yaml</code>:</p>
<pre><code class="language-yaml">name: jgc-lab
services:
  jenkins:
    image: jenkins/jenkins:2.580.3-jdk21
    restart: unless-stopped
    ports:
      - "127.0.0.1:8080:8080"
    volumes:
      - jenkins_home:/var/jenkins_home

  agent:
    build: ./agent
    restart: unless-stopped
    environment:
      JENKINS_AGENT_SSH_PUBKEY: &#36;{JENKINS_AGENT_SSH_PUBKEY}

  runner:
    image: gitlab/gitlab-runner:alpine-v19.6.2
    restart: unless-stopped
    volumes:
      - runner_config:/etc/gitlab-runner
      - /var/run/docker.sock:/var/run/docker.sock

volumes:
  jenkins_home:
  runner_config:</code></pre>
<div class="kv-grid">
<div class="kv"><span class="k">127.0.0.1:8080:8080 (chỉ máy mình)</span><span class="v">Người cùng Wi-Fi quán cà phê không mở được Jenkins của bạn.</span></div>
<div class="kv"><span class="k">jenkins_home (volume dữ liệu)</span><span class="v">Chứa JENKINS_HOME: job, lịch sử build, plugin, tài khoản, credentials.</span></div>
<div class="kv"><span class="k">Không có cổng 50000</span><span class="v">Cổng đó cho agent inbound kiểu TCP; lab dùng SSH nên không cần.</span></div>
<div class="kv"><span class="k">docker.sock (cửa điều khiển Docker)</span><span class="v">Chỉ runner được gắn. Phần "Góc kẻ xấu" nói rõ cái giá.</span></div>
</div>
<p>Ảnh agent: lấy <code>jenkins/ssh-agent</code> rồi chép Node 22 từ ảnh <code>node</code> sang, vì Jenkinsfile của ta chạy <code>node</code> ngay trên agent. Tệp <code>lab/agent/Dockerfile</code>:</p>
<pre><code class="language-text">FROM node:22-bookworm-slim AS node

FROM jenkins/ssh-agent:9.9.0-jdk21
RUN apt-get update &#92;
 &amp;&amp; apt-get install -y --no-install-recommends git curl &#92;
 &amp;&amp; rm -rf /var/lib/apt/lists/*
COPY --from=node /usr/local/bin/node /usr/local/bin/node
COPY --from=node /usr/local/lib/node_modules /usr/local/lib/node_modules
RUN ln -s /usr/local/lib/node_modules/npm/bin/npm-cli.js /usr/local/bin/npm</code></pre>
<p>Agent SSH cần một cặp khoá. <strong>Khoá công khai</strong> giống ổ khoá: đặt lên cửa agent. <strong>Khoá riêng</strong> giống chìa: chỉ controller giữ. Tệp <code>lab/chuan-bi.sh</code> làm việc đó:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Chạy trong thư mục jgc-lab/lab, TRƯỚC khi docker compose up
set -euo pipefail

mkdir -p khoa
if [ ! -f khoa/jenkins_agent ]; then
  ssh-keygen -t ed25519 -N '' -C jgc-lab-agent -f khoa/jenkins_agent
fi
printf 'JENKINS_AGENT_SSH_PUBKEY=%s&#92;n' "$(cat khoa/jenkins_agent.pub)" &gt; .env
printf 'khoa/&#92;n.env&#92;n' &gt; .gitignore
echo "Đã tạo khoa/jenkins_agent (khoá RIÊNG) và .env (khoá CÔNG KHAI)."</code></pre>
<p>(Đã chạy thử script này trong thư mục tạm trên máy soạn: nó tạo ra <code>khoa/</code>, <code>.env</code> và <code>.gitignore</code>.) Khoá không đặt passphrase (mật khẩu bảo vệ khoá) để lab đơn giản; đừng dùng nó ở đâu khác.</p>
<p>Trước khi bật, soi tệp Compose bằng một chương trình nhỏ. Bên cạnh tệp đúng, tạo <code>compose-xau.yaml</code> là kiểu hay thấy khi chép vội trên mạng:</p>
<pre><code class="language-yaml">services:
  jenkins:
    image: jenkins/jenkins:latest
    privileged: true
    ports:
      - "8080:8080"
      - "50000:50000"
    volumes:
      - /var/run/docker.sock:/var/run/docker.sock</code></pre>
<p><code>03-soi-compose.mjs</code> (cần <code>npm install js-yaml@4</code> trong <code>jgc-lab</code>; js-yaml là thư viện đọc YAML):</p>
<pre><code class="language-javascript">// Soi một tệp compose của lab trước khi bật. Dùng: node 03-soi-compose.mjs &lt;tệp&gt;
import fs from 'node:fs';
import yaml from 'js-yaml';

const tep = process.argv[2] ?? 'lab/compose.yaml';
const { services } = yaml.load(fs.readFileSync(tep, 'utf8'));
console.log(&#96;== &#36;{tep}&#96;);
let loi = 0;
const bao = (s) =&gt; { loi++; console.log(&#96;  ✗ &#36;{s}&#96;); };

for (const [ten, s] of Object.entries(services)) {
  const anh = s.image ?? '(tự build)';
  const volumes = s.volumes ?? [];
  console.log(&#96;&#36;{ten}: &#36;{anh}&#96;);
  if (s.image &amp;&amp; (!s.image.includes(':') || s.image.endsWith(':latest'))) bao('ảnh không ghim phiên bản');
  if (s.privileged) bao('privileged: true');
  for (const p of s.ports ?? []) {
    if (!String(p).startsWith('127.0.0.1:')) bao(&#96;cổng &#36;{p} mở cho cả mạng, không chỉ máy bạn&#96;);
  }
  if (anh.startsWith('jenkins/jenkins') &amp;&amp; !volumes.some((v) =&gt; /^[A-Za-z0-9][A-Za-z0-9_.-]*:&#92;/var&#92;/jenkins_home$/.test(v)))
    bao('không có named volume cho /var/jenkins_home');
  if (volumes.some((v) =&gt; v.startsWith('/var/run/docker.sock:'))) {
    if (anh.startsWith('gitlab/gitlab-runner')) console.log('  ! giữ docker.sock: chấp nhận cho lab một người');
    else bao('docker.sock gắn vào một dịch vụ không cần nó');
  }
}
console.log(&#96;số lỗi: &#36;{loi}&#96;);
process.exitCode = loi ? 1 : 0;</code></pre>
<p>Chạy <code>node 03-soi-compose.mjs lab/compose.yaml</code> rồi <code>node 03-soi-compose.mjs compose-xau.yaml</code>:</p>
<div class="out">== lab/compose.yaml
jenkins: jenkins/jenkins:2.580.3-jdk21
agent: (tự build)
runner: gitlab/gitlab-runner:alpine-v19.6.2
  ! giữ docker.sock: chấp nhận cho lab một người
số lỗi: 0

== compose-xau.yaml
jenkins: jenkins/jenkins:latest
  ✗ ảnh không ghim phiên bản
  ✗ privileged: true
  ✗ cổng 8080:8080 mở cho cả mạng, không chỉ máy bạn
  ✗ cổng 50000:50000 mở cho cả mạng, không chỉ máy bạn
  ✗ không có named volume cho /var/jenkins_home
  ✗ docker.sock gắn vào một dịch vụ không cần nó
số lỗi: 6</div>
<p>Chương trình này chỉ soi vài luật của lab, không phải công cụ quét bảo mật. Giờ bật thật, đứng trong <code>jgc-lab/lab</code>:</p>
<pre><code class="language-bash">bash chuan-bi.sh
docker compose up -d --build
docker compose ps
docker compose exec agent node --version
docker compose exec agent git --version</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không dùng Docker cho khoá này) — trên máy bạn, cần thấy:</strong> lần đầu Docker tải ảnh và build agent nên lâu; <code>docker compose ps</code> liệt kê ba dịch vụ đang chạy; agent in ra phiên bản Node bắt đầu bằng v22 và một phiên bản Git. Nếu cổng 8080 đã bị chiếm, đổi thành <code>127.0.0.1:8081:8080</code>. <strong>Đạt khi:</strong> mở <code>http://localhost:8080</code> thấy màn "Unlock Jenkins".</p></div>

<h3>Mật khẩu admin đầu tiên, và khoá cửa đăng ký</h3>
<p>Lần chạy đầu, Jenkins tự sinh một mật khẩu và cất trong JENKINS_HOME. Ai đọc được tệp đó là người cài đặt. Giống tờ giấy mã két kèm theo két mới: lấy ra, dùng, rồi đổi sang chìa của mình.</p>
<pre><code class="language-bash">docker compose exec jenkins cat /var/jenkins_home/secrets/initialAdminPassword</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài — trên máy bạn, cần thấy:</strong> một chuỗi ký tự dài. Đừng chụp màn hình gửi nhóm chat. <strong>Đạt khi:</strong> dán nó vào ô "Administrator password" và qua được màn tiếp theo.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Unlock Jenkins</span><span class="lz-d">Dán mật khẩu ban đầu, bấm Continue.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Install suggested plugins</span><span class="lz-d">Plugin (phần mở rộng) gợi ý, đủ cho lab. Cần mạng.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Create First Admin User</span><span class="lz-d">Tạo tài khoản của bạn với mật khẩu riêng, mạnh. Đừng bỏ qua.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Jenkins URL</span><span class="lz-d">Nếu được hỏi, giữ địa chỉ localhost bạn đang dùng, rồi Start using Jenkins.</span></div>
</div>
<p>Giờ mở <strong>Manage Jenkins → Security</strong> (Quản lý → Bảo mật) và kiểm hai ô:</p>
<table><thead><tr><th>Mục</th><th>Phải là</th><th>Nếu sai thì sao</th></tr></thead><tbody>
<tr><td>Allow users to sign up (cho người lạ tự đăng ký)</td><td>Không tích</td><td>Ai vào được trang là tự tạo tài khoản; đi cùng "đăng nhập là toàn quyền" thì họ thành quản trị</td></tr>
<tr><td>Authorization (phân quyền)</td><td>Logged-in users can do anything (đăng nhập là làm được mọi việc)</td><td>"Anyone can do anything" là ai cũng toàn quyền, không cần đăng nhập</td></tr>
<tr><td>Allow anonymous read access (khách vô danh được xem)</td><td>Không tích</td><td>Người chưa đăng nhập xem được job và log build</td></tr>
</tbody></table>
<p>Theo mã nguồn trình cài đặt (nhánh master lúc đọc), cài qua wizard (trình hướng dẫn) thì đăng ký tự do và đọc vô danh đã tắt sẵn. Vẫn phải tự kiểm: Jenkins bạn nhận ở công ty có thể được cài cách khác hoặc bị ai đó bật lên. "Logged-in users can do anything" chỉ hợp khi <em>mọi</em> tài khoản đều là bạn; phân quyền theo đội học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-5-quyen">bài 5.5</a>.</p>

<h3>Nối agent SSH, rồi mới đặt executor của built-in node về 0</h3>
<p><strong>Executor</strong> (suất chạy) giống số ghế trống trên xe: một agent có 1 executor thì cùng lúc làm 1 việc. <strong>Built-in node</strong> (node dựng sẵn) là chính máy controller khi nó kiêm làm nơi build.</p>
<p>Vào <strong>Manage Jenkins → Credentials</strong>, thêm vào kho toàn cục một credential (thông tin đăng nhập được Jenkins cất giữ):</p>
<ul>
<li>Kind: <code>SSH Username with private key</code>; ID: <code>jgc-agent-key</code>; Username: <code>jenkins</code>.</li>
<li>Private Key → Enter directly: dán toàn bộ nội dung tệp <code>lab/khoa/jenkins_agent</code> (tệp <em>không</em> có đuôi .pub).</li>
</ul>
<p>Vào <strong>Manage Jenkins → Nodes → New Node</strong>, đặt tên <code>agent1</code>, chọn Permanent Agent:</p>
<table><thead><tr><th>Ô</th><th>Giá trị</th></tr></thead><tbody>
<tr><td>Number of executors</td><td>1</td></tr>
<tr><td>Remote root directory (thư mục làm việc trên agent)</td><td>/home/jenkins/agent</td></tr>
<tr><td>Labels</td><td>linux</td></tr>
<tr><td>Launch method</td><td>Launch agents via SSH (không thấy thì cài plugin SSH Build Agents)</td></tr>
<tr><td>Host</td><td>agent (tên dịch vụ trong Compose, không phải localhost)</td></tr>
<tr><td>Credentials</td><td>jgc-agent-key</td></tr>
<tr><td>Host Key Verification Strategy</td><td>Manually provided key</td></tr>
</tbody></table>
<p><strong>Host key</strong> (khoá nhận dạng máy chủ SSH) giúp controller chắc rằng nó nối đúng agent, không phải kẻ đóng giả. Lấy nó bằng lệnh sau rồi dán vào ô tương ứng:</p>
<pre><code class="language-bash">docker compose exec agent cat /etc/ssh/ssh_host_ed25519_key.pub</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài — trên máy bạn, cần thấy:</strong> một dòng bắt đầu bằng <code>ssh-ed25519</code>. Sau khi lưu node, mở log của <code>agent1</code>; tài liệu Jenkins cho biết dòng thành công là "Agent successfully connected and online". <strong>Đạt khi:</strong> danh sách node hiện <code>agent1</code> đang online.</p></div>
<div class="callout warn"><p><strong>Tạo lại container agent là host key đổi.</strong> Host key nằm bên trong container, không nằm ở volume nào của lab. README của ảnh <code>jenkins/ssh-agent</code> ghi: container được tạo lại thì sinh host key khác. Việc đó xảy ra sau <code>docker compose down</code> rồi <code>up -d</code>, hoặc khi Compose thay container vì ảnh hay cấu hình đổi. Jenkins vẫn giữ khoá cũ nên <code>agent1</code> offline. Chỉ <code>docker compose stop</code> rồi <code>start</code> thì container còn nguyên, khoá không đổi.</p></div>
<p>Cách xử lý, mỗi lần container agent được tạo lại (đứng trong <code>jgc-lab/lab</code>):</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Lấy khoá mới</span><span class="lz-d">Chạy lại <code>docker compose exec agent cat /etc/ssh/ssh_host_ed25519_key.pub</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Dán vào node</span><span class="lz-d">Manage Jenkins → Nodes → agent1 → Configure: thay dòng cũ ở ô khoá của "Manually provided key", rồi Save.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Nối lại</span><span class="lz-d">Mở trang <code>agent1</code>, bấm nút khởi chạy lại agent (Relaunch agent) nếu nó chưa tự online, rồi đọc log.</span></div>
</div>
<p>Agent đã online thì vào <strong>Manage Jenkins → Nodes → Built-In Node → Configure</strong>, đặt Number of executors = <strong>0</strong>. Làm ngược thứ tự thì build xếp hàng mãi vì không còn ai nhận. Lý do không build trên controller: script trong build chạy ngay cạnh mọi cấu hình và bí mật. Chi tiết ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-2-controller-agent">bài 1.2</a> và <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-3-bao-mat-agent">bài 3.3</a>.</p>

<h3>Job Jenkins đầu tiên, đọc Jenkinsfile từ GitLab</h3>
<p>Project riêng tư nên Jenkins cần quyền đọc. Đừng đưa nó token cá nhân toàn quyền. Trong project: <strong>Settings → Repository → Deploy tokens</strong>, tạo một deploy token (mã chỉ dành cho một project) với phạm vi <code>read_repository</code>. Giống đưa người giao hàng mã mở cổng, không đưa chùm chìa khoá nhà.</p>
<ol>
<li>Trong Jenkins thêm credential kiểu <code>Username with password</code>: username và token mà GitLab vừa hiện (chỉ hiện một lần), ID <code>gitlab-labflow-read</code>.</li>
<li>New Item → tên <code>labflow-test</code> → Pipeline.</li>
<li>Ô Definition: <strong>Pipeline script from SCM</strong> (pipeline đọc từ kho mã). SCM: Git. Repository URL: <code>https://gitlab.com/TEN_CUA_BAN/labflow.git</code> (thay <code>TEN_CUA_BAN</code> bằng namespace của bạn). Credentials: cái vừa tạo.</li>
<li>Branch Specifier: <code>*/main</code>. Script Path: <code>Jenkinsfile</code>. Lưu, bấm Build Now.</li>
</ol>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Jenkins) — trên máy bạn, cần thấy:</strong> Console Output cho biết build chạy trên <code>agent1</code>, kéo mã về, rồi lần lượt hai stage Test và Smoke; có các dòng "== test LabFlow @", "200 /health", "SMOKE OK". <strong>Đạt khi:</strong> build xanh và chạy trên <code>agent1</code>, không phải trên controller.</p></div>
<p><em>Nếu… thì sao</em> bạn muốn đẩy code là Jenkins tự build? GitLab.com không gọi được vào <code>localhost</code> của bạn, nên webhook (lời gọi báo sự kiện) không tới. Trong lab cứ bấm tay; <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-4-trigger">bài 2.4</a> bàn các kiểu trigger.</p>

<h3>Đăng ký GitLab Runner cho project của bạn</h3>
<p>Runner <em>kéo</em> việc về. Máy bạn không cần mở cổng nào cho GitLab:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Tạo runner trên web</span><span class="lz-d">GitLab cấp một authentication token (mã nhận dạng runner), tiền tố glrt-.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Đăng ký tại máy</span><span class="lz-d">Runner ghi token vào config.toml trong volume runner_config.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Hỏi việc định kỳ</span><span class="lz-d">Runner gọi đi tới GitLab.com: có job khớp tag không?</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chạy trong container mới</span><span class="lz-d">Executor docker (cách chạy job bằng Docker) tạo container từ image của job, gửi log về.</span></div>
</div>
<ol>
<li>Trong project: <strong>Settings → CI/CD → Runners → Create project runner</strong>. Tags: <code>jgc-lab</code>. Không tích "Run untagged jobs" (chạy cả job không có tag). Tạo, giữ trang có token mở.</li>
<li>Cũng ở mục Runners, tắt "Turn on instance runners for this project" (runner dùng chung của GitLab.com), để chắc job chạy trên máy bạn. Việc này cần quyền Owner; project cá nhân thì bạn có.</li>
<li>Đăng ký kiểu hỏi đáp, để token không nằm trong lịch sử shell:</li>
</ol>
<pre><code class="language-bash">docker compose exec runner gitlab-runner register
<span class="tok-comment"># URL: https://gitlab.com/</span>
<span class="tok-comment"># token: dán token glrt-… vừa tạo</span>
<span class="tok-comment"># tên: jgc-lab-mac    executor: docker    image mặc định: node:22</span>
docker compose exec runner gitlab-runner verify
docker compose exec runner gitlab-runner list</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có GitLab Runner) — trên máy bạn, cần thấy:</strong> lệnh đăng ký báo thành công; <code>verify</code> không báo lỗi kết nối; trang Runners hiện runner đang online. Chạy lại pipeline (Build → Pipelines): hai job <code>test</code> rồi <code>smoke</code>, đầu log có tên runner của bạn. <strong>Đạt khi:</strong> cả hai job xanh và log <code>smoke</code> có "SMOKE OK".</p></div>
<p>Bạn sẽ thấy nhiều hướng dẫn cũ dùng <code>--registration-token</code>. Tài liệu GitLab ghi cách đó đã lỗi thời (deprecated); dùng authentication token như trên. Cũng theo tài liệu, tag và "run untagged" được đặt <em>lúc tạo runner trên web</em>, không đặt ở lệnh đăng ký.</p>

<h3>Chạy thử từng bước 3: vì sao job cứ "pending" mãi</h3>
<p>Runner nhận một job khi nó có <strong>đủ mọi tag</strong> mà job đòi. Giống tin tuyển thời vụ ghi "cần xe máy và áo mưa": thiếu một thứ là không được nhận. <code>04-tag.mjs</code> mô phỏng quy tắc đó, đọc chính <code>.gitlab-ci.yml</code> của bạn:</p>
<pre><code class="language-javascript">// MÔ PHỎNG việc ghép job với runner theo tag. Dùng: node 04-tag.mjs [tệp .gitlab-ci.yml]
import fs from 'node:fs';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/runners/configure_runners');
const y = yaml.load(fs.readFileSync(process.argv[2] ?? 'labflow/.gitlab-ci.yml', 'utf8'));
const danhRieng = ['stages', 'default', 'variables', 'include', 'workflow'];
const jobs = Object.entries(y).filter(([k]) =&gt; !danhRieng.includes(k) &amp;&amp; !k.startsWith('.'));

const runner = { ten: 'jgc-lab-mac', tags: ['jgc-lab'], chayJobKhongTag: false };

// Runner nhận job khi nó có ĐỦ mọi tag của job; job không tag cần "Run untagged jobs"
const nhan = (tags) =&gt; (tags.length === 0
  ? runner.chayJobKhongTag
  : tags.every((t) =&gt; runner.tags.includes(t)));

const thu = [
  ...jobs.map(([ten, j]) =&gt; [ten, j.tags ?? y.default?.tags ?? []]),
  ['(thử) quên tags', []],
  ['(thử) gõ sai tag', ['jgc_lab']],
  ['(thử) đòi thêm gpu', ['jgc-lab', 'gpu']],
];
console.log(&#96;runner &#36;{runner.ten}: tags=[&#36;{runner.tags}] chạy job không tag=&#36;{runner.chayJobKhongTag}&#96;);
for (const [ten, tags] of thu) {
  console.log(&#96;&#36;{ten.padEnd(20)} tags=[&#36;{tags}] → &#36;{nhan(tags) ? 'runner NHẬN' : 'runner KHÔNG nhận (job chờ)'}&#96;);
}</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/runners/configure_runners
runner jgc-lab-mac: tags=[jgc-lab] chạy job không tag=false
test                 tags=[jgc-lab] → runner NHẬN
smoke                tags=[jgc-lab] → runner NHẬN
(thử) quên tags      tags=[] → runner KHÔNG nhận (job chờ)
(thử) gõ sai tag     tags=[jgc_lab] → runner KHÔNG nhận (job chờ)
(thử) đòi thêm gpu   tags=[jgc-lab,gpu] → runner KHÔNG nhận (job chờ)</div>
<p>Mô phỏng chỉ giữ quy tắc tag. Nó bỏ qua runner protected (chỉ chạy nhánh được bảo vệ), runner bị tạm dừng, hết suất chạy đồng thời. Executor và phạm vi runner học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-3-runner">bài 6.3</a>.</p>

<h3>Phép thử cuối: tắt hết, bật lại, còn nguyên không</h3>
<pre><code class="language-bash">docker compose down        <span class="tok-comment"># xoá container và mạng, GIỮ volume</span>
docker volume ls
docker compose up -d
docker compose exec agent cat /etc/ssh/ssh_host_ed25519_key.pub   <span class="tok-comment"># khoá MỚI, dán lại vào node agent1</span>
<span class="tok-comment"># docker compose down -v   # XOÁ CẢ VOLUME: chỉ khi muốn làm lại từ số 0</span></code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài — trên máy bạn, cần thấy:</strong> sau <code>down</code>, danh sách volume vẫn có <code>jgc-lab_jenkins_home</code> và <code>jgc-lab_runner_config</code>. Bật lại, đăng nhập bằng tài khoản cũ, job <code>labflow-test</code> và lịch sử build còn đó; runner online lại mà không cần đăng ký. Riêng <code>agent1</code> sẽ offline, vì container agent mới có host key mới: dán lại khoá theo ba bước ở phần "Nối agent SSH". <strong>Đạt khi:</strong> tài khoản, job, lịch sử build, credentials và đăng ký runner còn nguyên mà không phải cấu hình lại; sau khi dán host key mới, <code>agent1</code> online. Host key là thứ duy nhất phải nhập lại.</p></div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Xoá được thoải mái</span><span class="lz-v">Container jenkins và runner: dựng lại từ ảnh và compose.yaml, dữ liệu nằm ở volume.</span></div>
<div class="lz-layer"><span class="lz-k">Xoá được, nhưng phải làm thêm một việc</span><span class="lz-v">Container agent: tạo lại là host key đổi, phải dán khoá mới vào node agent1.</span></div>
<div class="lz-layer"><span class="lz-k">Phải giữ</span><span class="lz-v">Volume jenkins_home và runner_config; thư mục lab/khoa.</span></div>
<div class="lz-layer"><span class="lz-k">Đã an toàn ở nơi khác</span><span class="lz-v">Mã, Jenkinsfile, .gitlab-ci.yml trên GitLab.com.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "dọn cho sạch" bằng <code>down -v</code>.</strong> Chữ <code>-v</code> xoá luôn volume: mất job, tài khoản, credentials, đăng ký runner. Tránh: dừng tạm thì dùng <code>docker compose stop</code>; trước khi xoá volume nào, đọc tên nó và tự hỏi trong đó có gì. Và volume <em>không phải sao lưu</em>: nó nằm trên cùng ổ đĩa. Sao lưu JENKINS_HOME học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-3-jenkins-home">bài 1.3</a>.</p></div>

<h3>Nếu… thì sao: bảy chỗ hay kẹt</h3>
<table><thead><tr><th>Triệu chứng</th><th>Xem trước tiên</th></tr></thead><tbody>
<tr><td>Agent offline, log báo lỗi xác thực</td><td>Khoá công khai trong <code>.env</code> có khớp khoá riêng đã dán? Username là <code>jenkins</code>?</td></tr>
<tr><td>Agent offline, log không nối được</td><td>Host phải là <code>agent</code>. Trong container, <code>localhost</code> là chính container đó</td></tr>
<tr><td>Agent offline sau <code>down</code>/<code>up</code>, log báo host key</td><td>Container agent mới có host key mới: lấy lại bằng <code>cat /etc/ssh/ssh_host_ed25519_key.pub</code> trong agent, dán vào node <code>agent1</code></td></tr>
<tr><td>Build chờ hàng đợi</td><td>Label của node có đúng <code>linux</code>? Agent online chưa?</td></tr>
<tr><td>"Permission denied" khi chạy <code>./ci/test.sh</code></td><td>Quyền thực thi trong Git: <code>git ls-files -s ci</code> phải ra 100755</td></tr>
<tr><td>Job GitLab pending</td><td>Tag của job và của runner; runner có online không</td></tr>
<tr><td>Runner báo không nói chuyện được với Docker</td><td>Dòng volume <code>/var/run/docker.sock</code>; Docker có đang chạy không</td></tr>
</tbody></table>

<h3>Góc kẻ xấu: lab này mở cho ai những gì</h3>
<p><strong>docker.sock</strong> là cửa ra lệnh cho Docker. Ai điều khiển được nó thì tạo được container gắn thẳng ổ đĩa của máy chủ Docker. Trong lab, chỉ container <code>runner</code> cầm nó; container chạy job không được gắn socket nếu bạn không khai thêm trong <code>config.toml</code>, và <code>privileged</code> (chế độ đặc quyền) phải để tắt. Tài liệu bảo mật của GitLab Runner cảnh báo: bật privileged thì người chạy job có thể chiếm toàn quyền máy chủ.</p>
<p>Còn ai viết được <code>.gitlab-ci.yml</code> thì viết được lệnh sẽ chạy trên máy bạn. Vì vậy: project riêng tư, runner gắn riêng cho project, không mời người lạ, không dùng runner trên laptop cá nhân cho dự án nhóm hay công ty. Xem lại cùng chủ đề ở <a href="/courses/github-actions/learn?lessonSlug=ga-13-3-bao-mat-self-hosted">GitHub Actions 13.3</a>.</p>
<p>Phía Jenkins có một ví dụ thật: <strong>CVE-2024-23897</strong> (advisory — thông báo bảo mật — ngày 24/01/2024): CLI (giao diện dòng lệnh) tích hợp của Jenkins cho phép đọc tệp tuỳ ý trên controller, có thể dẫn tới chạy mã từ xa; ảnh hưởng LTS 2.426.2 trở về trước. Bài học cho lab: ghim phiên bản không có nghĩa là để mãi — theo dõi trang advisory và nâng số lên; và chỉ nghe ở <code>127.0.0.1</code> để một lỗ hổng chưa vá không bị người ngoài gọi tới.</p>

<h3>cuongthai.com: khi nào KHÔNG cần dựng thứ này</h3>
<p>Trang của bạn là một VPS chạy Docker Compose, ảnh build ở máy nhà, deploy bằng script chạy tay, GitHub Actions chỉ lint và typecheck. Không có lý do gì thêm Jenkins vào đó: thêm một dịch vụ phải vá, sao lưu, và chiếm RAM của máy đang chạy production (máy đó từng hết RAM khi build). <em>Không cài lab này lên VPS.</em></p>
<p>Đáng nghĩ tới một máy CI riêng khi: nhiều người cùng đẩy mã và cần một nơi chung chạy kiểm; mã không được rời mạng công ty; hoặc khách hàng đã bắt dùng Jenkins/GitLab. Lab này là để <em>học</em> cho trường hợp thứ ba, thứ rất có thể gặp khi OJT.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Intern thường không cài Jenkins. Bạn nhận tài khoản quyền hẹp; controller do đội nền tảng quản, nhiều nơi dựng bằng <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-2-jcasc">JCasC</a> (cấu hình Jenkins bằng tệp) thay cho bấm tay như bài này.</li>
<li>Build không chạy trên controller; agent thường dùng một lần.</li>
<li>Đăng nhập qua SSO (đăng nhập một lần của công ty), quyền theo folder/đội.</li>
<li>Runner chạy trên máy riêng, không phải laptop; runner cho production tách riêng.</li>
<li>Việc đầu tuần hay gặp: "job của đội em cứ pending" (xem label/tag), "agent offline" (xem log node), "pipeline đỏ sau khi đổi ảnh". Bảng bảy chỗ kẹt ở trên chính là bài tập trước cho các việc đó.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern) Chạy Jenkins bằng Docker thì dữ liệu nằm đâu? Xoá container có mất không?</strong><br>Trả lời mẫu: dữ liệu ở JENKINS_HOME, ảnh chính thức đặt tại <code>/var/jenkins_home</code>; gắn volume vào đó thì xoá container không mất, xoá volume thì mất. Đào sâu: "vậy volume có phải sao lưu không, vì sao?" Lỗi hay gặp: nói "Docker tự giữ lại hết".</p>
<p><strong>2. (Intern) Runner đã đăng ký mà job vẫn pending, bạn kiểm gì?</strong><br>Trả lời mẫu: runner online không; tag job và tag runner; job không tag thì runner có nhận không; runner protected so với nhánh; còn suất chạy không. Đào sâu: "vì sao chỉ cần thiếu một tag là không nhận?" Lỗi hay gặp: đăng ký thêm runner mới mà chưa đọc tag.</p>
<p><strong>3. (1–2 năm) Vì sao đặt executor của built-in node bằng 0?</strong><br>Trả lời mẫu: build chạy trên controller có thể đọc cấu hình và bí mật, làm nghẽn bộ điều phối; đẩy build sang agent để cô lập. Đào sâu: "agent đó có hoàn toàn an toàn không?" (không: nó vẫn nhận credential của job). Lỗi hay gặp: chỉ trả lời "cho nhanh".</p>
<p><strong>4. (3+ năm) Gắn docker.sock cho runner có ổn không?</strong><br>Trả lời mẫu: nó cho quyền gần như quản trị máy chủ Docker; chấp nhận được với máy lab một người; ở công ty dùng máy runner riêng, dùng một lần, tách theo mức tin cậy, tắt privileged. Đào sâu: "cần build ảnh Docker trong job thì sao?" Lỗi hay gặp: "chạy trong container nên an toàn".</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>./01-repo.sh</code> và <code>node 02-smoke.mjs</code>. Trong <code>labflow/src/server.mjs</code> đổi <code>'/api/phong'</code> thành <code>'/api/rooms'</code>, đoán rồi chạy lại <code>02-smoke.mjs</code>. Hoàn tác.</li>
<li>Chạy <code>node 03-soi-compose.mjs compose-xau.yaml</code>, sửa <code>compose-xau.yaml</code> từng lỗi tới khi <code>số lỗi: 0</code>.</li>
<li>Trong <code>04-tag.mjs</code> đổi <code>chayJobKhongTag</code> thành <code>true</code>, đoán dòng nào đổi rồi chạy.</li>
<li>Nếu lab đã bật: làm phép thử <code>down</code> rồi <code>up -d</code>. Đoán trước xem <code>agent1</code> có online lại không, rồi lấy host key mới và dán vào node.</li>
</ol><p><strong>Đạt khi:</strong> bước 1 in <code>404 /api/phong</code> và <code>mã thoát: 1</code> ở lần đầu của hai lần gọi, sau hoàn tác lại <code>SMOKE OK</code>; bước 2 in <code>số lỗi: 0</code>; bước 3, trong các dòng job chỉ dòng "(thử) quên tags" đổi thành runner NHẬN; bước 4 job và đăng ký runner còn nguyên, và <code>agent1</code> online sau khi dán host key mới. Cài xong cả lab có thể lâu hơn 20 phút; phần đó không tính vào bài tập này.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">LTS (bản hỗ trợ dài)</span><span class="v">Kênh phát hành Jenkins nên dùng cho hệ thống cần ổn định.</span></div>
<div class="kv"><span class="k">JENKINS_HOME (thư mục dữ liệu của Jenkins)</span><span class="v">Nơi giữ job, build, plugin, tài khoản, credentials.</span></div>
<div class="kv"><span class="k">Volume (ổ lưu của Docker)</span><span class="v">Dữ liệu sống lâu hơn container.</span></div>
<div class="kv"><span class="k">Executor (suất chạy / cách chạy)</span><span class="v">Jenkins: số việc đồng thời của node; GitLab Runner: kiểu chạy job.</span></div>
<div class="kv"><span class="k">Authentication token (mã nhận dạng runner)</span><span class="v">Chuỗi glrt- để runner nối với GitLab; là bí mật.</span></div>
<div class="kv"><span class="k">Deploy token (mã của một project)</span><span class="v">Quyền hẹp, ví dụ chỉ đọc repo.</span></div>
<div class="kv"><span class="k">Smoke test (kiểm khói)</span><span class="v">Gọi vài route cốt lõi để bắt hỏng rõ ràng.</span></div>
<div class="kv"><span class="k">Host key (khoá nhận dạng máy SSH)</span><span class="v">Giúp biết mình nối đúng máy.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Lab gồm controller, agent SSH và GitLab Runner bằng một tệp Compose, cùng project riêng tư trên GitLab.com.</li>
<li>Ghim phiên bản ảnh, chỉ công bố cổng ở 127.0.0.1, giữ dữ liệu bằng volume; riêng host key của agent đổi khi tạo lại container và phải dán lại.</li>
<li>Sau mật khẩu ban đầu là tài khoản riêng; kiểm đăng ký tự do và đọc vô danh đều tắt.</li>
<li>Agent online trước, rồi mới đặt executor của built-in node về 0.</li>
<li>Runner tự gọi đi xin việc và chỉ nhận job khi đủ mọi tag.</li>
<li>docker.sock là quyền rất lớn: chấp nhận cho lab một người, không mang ra dự án chung.</li>
</ul>

<h3>Nguồn và đọc thêm</h3>
<a class="link-card" href="https://www.jenkins.io/doc/book/installing/docker/" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Installing with Docker</span><span class="lc-sub">Các bước docker run chính thức và mật khẩu ban đầu.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/using/using-agents/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Using agents</span><span class="lc-sub">Agent SSH bằng Docker, từng ô cấu hình.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/security/controller-isolation/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Controller Isolation</span><span class="lc-sub">Vì sao và cách đặt executor của built-in node về 0.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/security/access-control/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Access Control</span><span class="lc-sub">Cách xác thực và chiến lược phân quyền.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/changelog-stable/" target="_blank" rel="noopener">
  <span class="lc-ico">📅</span>
  <span class="lc-body"><span class="lc-title">Jenkins — LTS changelog</span><span class="lc-sub">Xem bản LTS mới nhất trước khi ghim.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/security/advisory/2024-01-24/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Advisory 2024-01-24 (CVE-2024-23897)</span><span class="lc-sub">Phiên bản bị ảnh hưởng và bản sửa.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/runner/install/docker/" target="_blank" rel="noopener">
  <span class="lc-ico">🏃</span>
  <span class="lc-body"><span class="lc-title">GitLab Runner — run in Docker</span><span class="lc-sub">Volume và socket mà runner cần.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/runner/register/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">GitLab Runner — Registering</span><span class="lc-sub">Authentication token và cách cũ đã lỗi thời.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/runners/runners_scope/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">GitLab — Runner scopes</span><span class="lc-sub">Tạo project runner và tắt instance runner.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/runners/configure_runners/" target="_blank" rel="noopener">
  <span class="lc-ico">🏷️</span>
  <span class="lc-body"><span class="lc-title">GitLab — Configure runners</span><span class="lc-sub">Tag và job không có tag.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/runner/security/" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">GitLab Runner — Security</span><span class="lc-sub">Rủi ro của executor shell và chế độ privileged.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/user/project/deploy_tokens/" target="_blank" rel="noopener">
  <span class="lc-ico">🎫</span>
  <span class="lc-body"><span class="lc-title">GitLab — Deploy tokens</span><span class="lc-sub">Quyền chỉ đọc cho một project.</span></span>
</a>
<a class="link-card" href="https://shellcheck.net/" target="_blank" rel="noopener">
  <span class="lc-ico">🐚</span>
  <span class="lc-body"><span class="lc-title">ShellCheck</span><span class="lc-sub">Công cụ soát script shell.</span></span>
</a>
<a class="link-card" href="https://github.com/rhysd/actionlint" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">actionlint</span><span class="lc-sub">Công cụ soát workflow.</span></span>
</a>
</div>
`,
    },
    {
      title: "0.2 — 🧪 Lab 0: Take over a LabFlow pipeline that is green and wrong|||0.2 — 🧪 Lab 0: Nhận bàn giao một pipeline LabFlow xanh mà sai",
      slug: "jgc-0-2-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Nhận bốn tệp pipeline LabFlow có lỗi, sửa theo bộ chấm 10 điểm chạy tại máy, rồi làm Mốc dự án 0: chứng minh Jenkins và GitLab đều đỏ được và xanh lại được.",
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Lesson 0.2 · Lab and Project Milestone 0</span>
<h2>A green pipeline proves nothing until you have seen it turn red</h2>
<p class="lead">This lab turns all of Section 0 into one real task: take over a LabFlow pipeline someone left behind, find what is wrong, fix it, and prove the fix. You finish with a grader that runs on your machine, a one-page pipeline record and your first project milestone.</p>
<p>You need first: the lab built in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a> (a <code>jgc-lab</code> folder containing <code>labflow/</code>, with <code>npm install js-yaml@4</code> done), Node 22, Git, curl and shellcheck. Local grading needs no Docker. On Windows, work inside WSL (Linux running inside Windows). Companion lessons: <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-8-bat-dau-tai-day">0.8</a> (three platforms) and <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-9-bat-dau-khi-khong-co">0.9</a> (inheriting a pipeline).</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/linux-bash/learn?lessonSlug=lnx-6-4-ma-thoat-dieu-kien">Linux 6.4 — Exit codes</a> and <a href="/courses/github-actions/learn?lessonSlug=ga-2-4-buoc-ma-thoat">GitHub Actions 2.4 — Steps and exit codes</a>: a CI platform does not read the words in your log to decide green or red, it reads the exit code (the number a command returns when it ends; 0 means success). This lab does not teach that again. It uses the idea to audit a running pipeline.</p></div>

<h3>The situation: the pipeline author moved to another team</h3>
<p>A made-up but realistic case. One member of your SWP391 team looked after CI (continuous integration) and has now moved on. They left four files and one sentence: "Everything is green, don't worry". A first week of on-the-job training often starts the same way, except the four files are forty jobs.</p>
<p>Think like a vehicle inspector. They do not ask "does the car drive". They really press the brake, really switch the lights on, and look for what does <em>not</em> respond. Do the same with a pipeline: break something on purpose and see whether it complains.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Read, do not click</span><span class="lz-d">Read the four files and note what looks suspicious before running anything.</span></div><div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Break it on purpose</span><span class="lz-d">Make one line of code wrong in a copy. Does the pipeline go red?</span></div><div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Grade and fix</span><span class="lz-d">Run the grader, fix one criterion at a time, run it again.</span></div><div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Run on the CI servers</span><span class="lz-d">Your own Jenkins and GitLab: one green run, one red run.</span></div></div>

<h3>The task and its requirements</h3>
<p>Make the <code>ban-giao/</code> ("handover") folder meet all eight requirements. You may not edit <code>src/</code> or <code>test/</code> to get a pass.</p>
<ol>
<li>When the code is wrong (a test fails), <code>ci/test.sh</code> must return a non-zero exit code.</li>
<li><code>ci/smoke.sh</code> must catch a stale build: only <code>/health</code> left, other routes gone. A smoke test calls a few core paths to catch obvious breakage. The script still accepts the address as its first argument and reads the <code>PORT</code> variable.</li>
<li>Git records the executable permission (<code>100755</code>) for both scripts in <code>ci/</code>.</li>
<li>A runner (the program that runs GitLab jobs) tagged <code>jgc-lab</code> must be able to take every job.</li>
<li>The trial deploy job must stop and wait for a person, and two deploys must not overlap.</li>
<li><code>Jenkinsfile</code> asks for an agent (worker machine) with the label <code>linux</code> and must not swallow errors.</li>
<li>No Docker image uses <code>latest</code>; no password or token is written directly into a CI file.</li>
<li>There is a <code>HO-SO-PIPELINE.md</code> ("pipeline record") with all ten lines of the template from lesson 0.9.</li>
</ol>

<h3>Starter code: build the handover folder</h3>
<p>Stand in <code>jgc-lab</code>. Copy only code, tests and scripts, and do <strong>not</strong> copy the <code>.git</code> folder of <code>labflow</code>, so you cannot push the broken version to your real project by accident.</p>
<pre><code class="language-bash">mkdir ban-giao
cp -R labflow/src labflow/test labflow/ci labflow/package.json ban-giao/</code></pre>
<p>Now overwrite the four files "the previous person left". File <code>ban-giao/ci/test.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# LabFlow test (written by the previous person)
cd "$(dirname "$0")/.."
echo "== test LabFlow =="
node --test --test-reporter=dot test/dat-phong.test.mjs
echo "== xong =="</code></pre>
<p>File <code>ban-giao/ci/smoke.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

base="&#36;{1:-}"
if [ -z "$base" ]; then
  port="&#36;{PORT:-3000}"
  PORT="$port" node src/server.mjs &amp;
  pid=$!
  trap 'kill "$pid" 2&gt;/dev/null || true' EXIT
  base="http://127.0.0.1:$port"
  curl -fsS --retry 20 --retry-delay 1 --retry-connrefused -o /dev/null "$base/health"
fi

curl -fsS --max-time 5 -o /dev/null "$base/health"
echo "SMOKE OK"</code></pre>
<p>File <code>ban-giao/.gitlab-ci.yml</code> (the <code>DEPLOY_TOKEN</code> value is a fake string for learning):</p>
<pre><code class="language-yaml">stages: [test, smoke, deploy, notify]

default:
  image: node:latest
  tags: [jgc_lab]

variables:
  DEPLOY_TOKEN: "mat-khau-gia-de-hoc"

test:
  stage: test
  script:
    - ./ci/test.sh

smoke:
  stage: smoke
  script:
    - ./ci/smoke.sh

deploy-thu:
  stage: deploy
  script:
    - echo "deploy gia lap"
  when: manual

notify:
  stage: notify
  script:
    - echo "da deploy"</code></pre>
<p>File <code>ban-giao/Jenkinsfile</code>:</p>
<pre><code class="language-text">pipeline {
  agent any
  environment {
    DEPLOY_TOKEN = 'mat-khau-gia-de-hoc'
  }
  stages {
    stage('Test') {
      steps {
        sh './ci/test.sh'
      }
    }
    stage('Smoke') {
      steps {
        sh './ci/smoke.sh || true'
      }
    }
  }
}</code></pre>
<p>Finally create a local Git repository, deliberately leaving one script without the executable permission, as it was handed over:</p>
<pre><code class="language-bash">cd ban-giao
git init -b main
chmod +x ci/test.sh
chmod -x ci/smoke.sh
git add .
cd ..</code></pre>
<p>Both YAML files of this lesson were read back with js-yaml (a YAML parsing library) on the authoring machine, to make sure there is no indentation error:</p>
<div class="out">ban-giao-moi/.gitlab-ci.yml: stages, default, variables, test, smoke, deploy-thu, notify
loi-giai/.gitlab-ci.yml: stages, default, test, smoke, deploy-thu, notify</div>

<h3>The symptom: a test fails and the pipeline stays green</h3>
<p>Before fixing anything, see the disease. The script below works on a copy: it changes <code>b.tu &lt; a.den</code> into <code>b.tu &lt;= a.den</code> (back-to-back bookings now count as overlapping), then runs <code>ci/test.sh</code>. Save it as <code>jgc-lab/01-trieu-chung.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Usage: ./01-trieu-chung.sh ban-giao — break the code in a COPY, then ask: does the pipeline go red?
set -euo pipefail
tam="$(mktemp -d "$PWD/.trieu-chung.XXXXXX")"
trap 'rm -rf "&#36;{tam:?}"' EXIT
cp -R "&#36;{1:-ban-giao}"/. "$tam"/

sed 's/b&#92;.tu &lt; a&#92;.den/b.tu &lt;= a.den/' "$tam/src/dat-phong.mjs" &gt; "$tam/moi"
mv "$tam/moi" "$tam/src/dat-phong.mjs"

echo "--- ci/test.sh trên mã đã bị làm hỏng"
ma=0
bash "$tam/ci/test.sh" &gt; "$tam/log.txt" 2&gt;&amp;1 || ma=$?
grep -E '^(==|[.X]+$|✖ )' "$tam/log.txt"
echo "mã thoát: $ma"
echo "--- shellcheck ci/test.sh"
(cd "$tam" &amp;&amp; shellcheck -f gcc ci/test.sh) || true</code></pre>
<p>Call <code>bash 01-trieu-chung.sh ban-giao</code>. Real output from the authoring machine (macOS arm64, Node 26.8.1); your millisecond figures will differ. The program prints Vietnamese: "mã thoát" means exit code.</p>
<div class="out">--- ci/test.sh trên mã đã bị làm hỏng
== test LabFlow ==
.X
✖ lịch nối đuôi nhau thì không trùng (0.5335ms)
== xong ==
mã thoát: 0
--- shellcheck ci/test.sh
ci/test.sh:3:1: warning: Use 'cd ... || exit' or 'cd ... || return' in case cd fails. [SC2164]</div>
<p>Read from top to bottom. The <code>X</code> and the <code>✖</code> line clearly say one test failed. Yet the script still prints <code>== xong ==</code> ("done") and returns 0. The CI platform only sees the 0, so it paints the run green. shellcheck (a shell script checker) only mentions that <code>cd</code> might fail and says nothing about the ignored test. A linter does not replace the "break it and watch" check.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "there is red text in the log, so CI will know".</strong> CI does not read the log. In bash without <code>set -e</code>, a failing command does not stop the script, and the script's exit code is that of the <em>last</em> command. A single <code>echo</code> at the end is enough to turn red into green. Avoid it: put <code>set -euo pipefail</code> at the top of every CI script, and whenever you build a new pipeline, let one test fail on purpose once.</p></div>

<h3>Rubric: a 10-point grader that runs on your machine</h3>
<p>The rubric (the table of marking criteria) is a program here, so you cannot mark yourself generously.</p>
<table><thead><tr><th>#</th><th>Criterion</th><th>Points</th><th>How the grader checks</th><th>Review</th></tr></thead><tbody>
<tr><td>1</td><td>Red when a test fails</td><td>2</td><td>Runs the script on healthy and on broken code</td><td>0.9</td></tr>
<tr><td>2</td><td>Smoke catches a stale build</td><td>2</td><td>Points it at a fake server that only has <code>/health</code></td><td>0.1</td></tr>
<tr><td>3</td><td>Executable bit in Git</td><td>1</td><td><code>git ls-files -s ci</code></td><td>0.8, 0.1</td></tr>
<tr><td>4</td><td>Tags match the runner</td><td>1</td><td>Parses YAML, compares tags</td><td>0.1</td></tr>
<tr><td>5</td><td>Deploy gate</td><td>1</td><td><code>when: manual</code> really blocks and there is a <code>resource_group</code></td><td>0.8</td></tr>
<tr><td>6</td><td>Jenkinsfile</td><td>1</td><td>Text search: label <code>linux</code>, no <code>|| true</code></td><td>0.8, 0.9</td></tr>
<tr><td>7</td><td>Pinned images, no exposed secret</td><td>1</td><td>Reads image names and variable names</td><td>0.1, 0.9</td></tr>
<tr><td>8</td><td>Pipeline record</td><td>1</td><td>All ten lines, no secret value copied</td><td>0.9</td></tr>
</tbody></table>
<p>Save it as <code>jgc-lab/02-cham.mjs</code> ("cham" = grade). It opens a fake server on port 20420 and lets the real app run on 20421, both on <code>127.0.0.1</code> only; change them with the <code>CONG</code> variable if those ports are busy.</p>
<pre><code class="language-javascript">// Grade the handover folder on a 10-point rubric. Usage: node 02-cham.mjs ban-giao
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import yaml from 'js-yaml';

const goc = path.resolve(process.argv[2] ?? 'ban-giao');
const cong = Number(process.env.CONG ?? 20420); // uses this port and the next one
const doc = (f) =&gt; fs.readFileSync(path.join(goc, f), 'utf8');
const chayFile = promisify(execFile);

// Return the command exit code (never throws)
async function ma(cmd, args, cwd, env = {}) {
  try {
    await chayFile(cmd, args, { cwd, env: { ...process.env, ...env }, timeout: 15000 });
    return 0;
  } catch (e) {
    return e.code ?? 'treo';
  }
}
// Work on a copy, never touch your folder
async function trenBanSao(viec) {
  const tam = fs.mkdtempSync(path.join(process.cwd(), '.cham-'));
  try {
    fs.cpSync(goc, tam, { recursive: true });
    return await viec(tam);
  } finally {
    fs.rmSync(tam, { recursive: true, force: true });
  }
}

const ci = () =&gt; yaml.load(doc('.gitlab-ci.yml'));
const danhRieng = ['stages', 'default', 'variables', 'include', 'workflow',
  'image', 'services', 'cache', 'before_script', 'after_script'];
const jobs = (y) =&gt; Object.entries(y).filter(([k]) =&gt; !danhRieng.includes(k) &amp;&amp; !k.startsWith('.'));
const tenBiMat = /TOKEN|PASSWORD|SECRET|KEY/i;

const tieuChi = [
  [2, 'test hỏng thì ci/test.sh phải đỏ', () =&gt; trenBanSao(async (tam) =&gt; {
    const lanh = await ma('bash', ['ci/test.sh'], tam);
    const f = path.join(tam, 'src/dat-phong.mjs');
    const cu = fs.readFileSync(f, 'utf8');
    if (!cu.includes('b.tu &lt; a.den')) throw new Error('không thấy dòng để làm hỏng');
    fs.writeFileSync(f, cu.replace('b.tu &lt; a.den', 'b.tu &lt;= a.den'));
    const hong = await ma('bash', ['ci/test.sh'], tam);
    return [lanh === 0 &amp;&amp; hong !== 0, &#96;mã lành=&#36;{lanh}, mã hỏng=&#36;{hong}&#96;];
  })],
  [2, 'ci/smoke.sh bắt được bản build cũ', () =&gt; trenBanSao(async (tam) =&gt; {
    const cu = http.createServer((req, res) =&gt; {
      res.writeHead(req.url === '/health' ? 200 : 404);
      res.end();
    });
    await new Promise((ok, loi) =&gt; cu.once('error', loi).listen(cong, '127.0.0.1', ok));
    try {
      const banCu = await ma('bash', ['ci/smoke.sh', &#96;http://127.0.0.1:&#36;{cong}&#96;], tam);
      const banMoi = await ma('bash', ['ci/smoke.sh'], tam, { PORT: String(cong + 1) });
      return [banCu !== 0 &amp;&amp; banMoi === 0, &#96;mã bản cũ=&#36;{banCu}, mã bản thật=&#36;{banMoi}&#96;];
    } finally {
      cu.close();
    }
  })],
  [1, 'Git ghi quyền chạy cho ci/*.sh', async () =&gt; {
    const { stdout } = await chayFile('git', ['-C', goc, 'ls-files', '-s', 'ci']);
    const dong = stdout.trim().split('&#92;n').map((d) =&gt; d.split(/&#92;s+/));
    return [dong.length &gt;= 2 &amp;&amp; dong.every((d) =&gt; d[0] === '100755'),
      dong.map((d) =&gt; &#96;&#36;{d[3]}=&#36;{d[0]}&#96;).join(', ')];
  }],
  [1, 'runner tag jgc-lab nhận được mọi job', async () =&gt; {
    const y = ci();
    const ket = jobs(y).filter(([, j]) =&gt; {
      const t = j.tags ?? y.default?.tags ?? [];
      return t.length === 0 || !t.every((x) =&gt; x === 'jgc-lab');
    }).map(([k]) =&gt; k);
    return [ket.length === 0, ket.length ? &#96;job sẽ chờ: &#36;{ket.join(', ')}&#96; : 'mọi job khớp'];
  }],
  [1, 'deploy phải chờ bấm, và không chạy chồng', async () =&gt; {
    const ds = jobs(ci()).filter(([k]) =&gt; k.startsWith('deploy'));
    const chan = ds.every(([, j]) =&gt; (j.when === 'manual' &amp;&amp; j.allow_failure === false)
      || (j.rules ?? []).some((r) =&gt; r.when === 'manual' &amp;&amp; !(r.allow_failure ?? j.allow_failure)));
    const khoa = ds.every(([, j]) =&gt; Boolean(j.resource_group));
    return [ds.length &gt; 0 &amp;&amp; chan &amp;&amp; khoa, &#96;chặn chờ bấm=&#36;{chan}, resource_group=&#36;{khoa}&#96;];
  }],
  [1, 'Jenkinsfile: đòi label linux, không nuốt lỗi', async () =&gt; {
    const s = doc('Jenkinsfile');
    const nhan = /agent&#92;s*&#92;{&#92;s*label&#92;s+'linux'&#92;s*&#92;}/.test(s);
    const nuot = s.includes('|| true');
    return [nhan &amp;&amp; !nuot, &#96;label linux=&#36;{nhan}, có "|| true"=&#36;{nuot}&#96;];
  }],
  [1, 'ảnh được ghim, không có bí mật viết thẳng', async () =&gt; {
    const y = ci();
    const anh = [y.image, y.default?.image, ...jobs(y).map(([, j]) =&gt; j.image)]
      .filter(Boolean).map((a) =&gt; a.name ?? a);
    const troi = anh.filter((a) =&gt; !a.split('/').pop().includes(':') || a.endsWith(':latest'));
    const bien = [y.variables, ...jobs(y).map(([, j]) =&gt; j.variables)]
      .flatMap((v) =&gt; Object.entries(v ?? {}))
      .filter(([k, v]) =&gt; tenBiMat.test(k) &amp;&amp; !String(v).startsWith('$')).map(([k]) =&gt; k);
    const trongJf = [...doc('Jenkinsfile').matchAll(/(&#92;w+)&#92;s*=&#92;s*['"][^'"$]+['"]/g)]
      .map((m) =&gt; m[1]).filter((k) =&gt; tenBiMat.test(k));
    return [troi.length === 0 &amp;&amp; bien.length + trongJf.length === 0,
      &#96;ảnh trôi=[&#36;{troi}], tên biến lộ=[&#36;{[...bien, ...trongJf]}]&#96;];
  }],
  [1, 'HO-SO-PIPELINE.md đủ dòng, không chép bí mật', async () =&gt; {
    const s = doc('HO-SO-PIPELINE.md');
    const muc = ['Job / pipeline', 'Loại', 'Ai chạy nó', 'Máy chạy', 'Bí mật cần', 'Đụng tới',
      'Xanh cuối', 'Đỏ đầu', 'Chưa biết', 'Chạy lại an toàn?'];
    const thieu = muc.filter((m) =&gt; !s.split('&#92;n').some((d) =&gt;
      d.startsWith(m) &amp;&amp; (d.split(':').slice(1).join(':').trim() !== '')));
    const chep = s.includes('mat-khau-gia-de-hoc');
    return [thieu.length === 0 &amp;&amp; !chep, &#96;thiếu &#36;{thieu.length} dòng, chép bí mật=&#36;{chep}&#96;];
  }],
];

console.log(&#96;== chấm: &#36;{path.basename(goc)}&#96;);
let diem = 0;
for (const [i, [toiDa, ten, kiem]] of tieuChi.entries()) {
  let dat = false;
  let ly;
  try {
    [dat, ly] = await kiem();
  } catch (e) {
    ly = e.code === 'ENOENT' ? &#96;thiếu tệp &#36;{path.basename(e.path ?? '')}&#96; : e.message.split('&#92;n')[0];
  }
  if (dat) diem += toiDa;
  console.log(&#96;&#36;{dat ? '✓' : '✗'} &#36;{i + 1}. &#36;{ten} (&#36;{dat ? toiDa : 0}/&#36;{toiDa})&#96;);
  console.log(&#96;     &#36;{ly}&#96;);
}
console.log(&#96;ĐIỂM: &#36;{diem}/10&#96;);
process.exitCode = diem === 10 ? 0 : 1;</code></pre>
<p>Run <code>node 02-cham.mjs ban-giao</code>. This is the score of the handover as it arrived ("ĐIỂM" means score):</p>
<div class="out">== chấm: ban-giao
✗ 1. test hỏng thì ci/test.sh phải đỏ (0/2)
     mã lành=0, mã hỏng=0
✗ 2. ci/smoke.sh bắt được bản build cũ (0/2)
     mã bản cũ=0, mã bản thật=0
✗ 3. Git ghi quyền chạy cho ci/*.sh (0/1)
     ci/smoke.sh=100644, ci/test.sh=100755
✗ 4. runner tag jgc-lab nhận được mọi job (0/1)
     job sẽ chờ: test, smoke, deploy-thu, notify
✗ 5. deploy phải chờ bấm, và không chạy chồng (0/1)
     chặn chờ bấm=false, resource_group=false
✗ 6. Jenkinsfile: đòi label linux, không nuốt lỗi (0/1)
     label linux=false, có "|| true"=true
✗ 7. ảnh được ghim, không có bí mật viết thẳng (0/1)
     ảnh trôi=[node:latest], tên biến lộ=[DEPLOY_TOKEN,DEPLOY_TOKEN]
✗ 8. HO-SO-PIPELINE.md đủ dòng, không chép bí mật (0/1)
     thiếu tệp HO-SO-PIPELINE.md
ĐIỂM: 0/10</div>
<p>"Everything is green" scores 0. The eight faults fall into five groups:</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Test and smoke commands</div><div class="lz-nsub">Criteria 1, 2: false green, checks too little.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Git</div><div class="lz-nsub">Criterion 3: file permissions travel with the commit, not with your machine.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Matching work to machines</div><div class="lz-nsub">Criteria 4, 6: GitLab tags, Jenkins labels.</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">The road to real environments</div><div class="lz-nsub">Criteria 5, 7: who may deploy, with which image and which secret.</div></div></div><div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">The next person</div><div class="lz-nsub">Criterion 8: what you understood is written down.</div></div></div></div>
<p>The grader has limits, and you should know them. It breaks only <em>one</em> line of code. Criterion 6 and part of criterion 7 only search text and do not understand Groovy (the language of a Jenkinsfile). It runs neither Jenkins nor GitLab. 10/10 means "passed these eight checks", not "a perfect pipeline".</p>

<h3>Three levels of hints: one level at a time</h3>
<p>Try for at least 15 minutes before reading level 1. After each level, go back and try before reading on.</p>
<h4>Level 1 — how to think</h4>
<ul>
<li>For every line in a file ask: "if this breaks, who finds out?".</li>
<li>Compare every name (tag, label, image) with the lab you built in lesson 0.1.</li>
<li>Find every place containing <code>true</code>, <code>latest</code>, <code>TOKEN</code>.</li>
</ul>
<h4>Level 2 — where to look</h4>
<ul>
<li><code>test.sh</code> is missing a line right after the shebang (the <code>#!</code> line that chooses the program).</li>
<li><code>smoke.sh</code> calls only one route. The app has three.</li>
<li>An underscore and a hyphen make two different tags.</li>
<li>A manual button does not block later stages by default: revisit the three-platform comparison in lesson 0.8.</li>
<li>A secret the pipeline never uses does not need a new hiding place.</li>
</ul>
<h4>Level 3 — close to the answer</h4>
<ul>
<li><code>set -euo pipefail</code>; a <code>for</code> loop over three routes, exit 1 if any status is not 200.</li>
<li><code>chmod +x</code> then <code>git add</code>; if Git still records <code>100644</code>, use <code>git update-index --chmod=+x</code>.</li>
<li>The deploy job needs <code>allow_failure: false</code> and <code>resource_group</code>.</li>
<li><code>agent { label 'linux' }</code>; remove the <code>|| true</code> part and the <code>environment</code> block.</li>
</ul>

<h3>The deploy gate: does the button really block?</h3>
<p>Criterion 5 is often done by halves. The program <code>03-cong-deploy.mjs</code> simulates exactly one rule: when <code>when: manual</code> is written outside <code>rules</code>, <code>allow_failure</code> (allowed to fail, so nobody has to wait) defaults to <code>true</code>. It ignores <code>rules</code>, <code>needs</code> and runners, and assumes every other job succeeds.</p>
<pre><code class="language-javascript">// SIMULATION: if nobody clicks, which jobs still run? Usage: node 03-cong-deploy.mjs &lt;file&gt;...
import fs from 'node:fs';
import yaml from 'js-yaml';
console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/jobs/job_control');
for (const tep of process.argv.slice(2)) {
  const y = yaml.load(fs.readFileSync(tep, 'utf8'));
  console.log(&#96;== &#36;{tep}&#96;);
  let biChan = false;
  for (const stage of y.stages) {
    let chanSau = false;
    for (const [ten, j] of Object.entries(y).filter(([, j]) =&gt; j?.stage === stage)) {
      let trangThai = 'chạy';
      if (biChan) trangThai = 'CHƯA chạy (pipeline bị chặn phía trước)';
      else if (j.when === 'manual') {
        // when: manual outside rules: allow_failure defaults to true
        const choQua = j.allow_failure ?? true;
        chanSau ||= !choQua;
        trangThai = choQua ? 'chờ bấm, KHÔNG chặn' : 'chờ bấm, CHẶN pipeline';
      }
      console.log(&#96;  &#36;{stage.padEnd(7)} &#36;{ten.padEnd(11)} &#36;{trangThai}&#96;);
    }
    biChan ||= chanSau;
  }
}</code></pre>
<p>Compare the handover with the fixed version (<code>da-sua/</code> is the copy holding the solution on the authoring machine; on yours, pass your own file path). "chờ bấm" means waiting for a click, "CHẶN" means blocks, "CHƯA chạy" means not run yet:</p>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/jobs/job_control
== ban-giao/.gitlab-ci.yml
  test    test        chạy
  smoke   smoke       chạy
  deploy  deploy-thu  chờ bấm, KHÔNG chặn
  notify  notify      chạy
== da-sua/.gitlab-ci.yml
  test    test        chạy
  smoke   smoke       chạy
  deploy  deploy-thu  chờ bấm, CHẶN pipeline
  notify  notify      CHƯA chạy (pipeline bị chặn phía trước)</div>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">test → smoke</span><span class="lz-t">Run by themselves</span><span class="lz-d">If they fail, the pipeline stops here.</span></div><div class="lz-step"><span class="lz-k">deploy-thu</span><span class="lz-t">Waits for a click</span><span class="lz-d">With allow_failure: false the pipeline is in the blocked state.</span></div><div class="lz-step"><span class="lz-k">notify</span><span class="lz-t">Only after deploy</span><span class="lz-d">No more "deployed" messages when nothing was deployed.</span></div></div>
<p>Do not read too much into two things. <code>resource_group</code> makes jobs of the same group in one project <em>queue</em>; it does not stop you deploying the same version twice. And this button cannot choose who approves; restricting who may click is a Chapter 8 topic.</p>

<h3>The attacker's angle: a password the scanner does not see</h3>
<p>gitleaks is a secret scanning tool. Let us see what it thinks of <code>DEPLOY_TOKEN</code> in the handover. Save as <code>04-gitleaks.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Usage: ./04-gitleaks.sh ban-giao — does a secret scanner see a weak hard-coded password?
set -euo pipefail
thu="&#36;{1:-ban-giao}"
echo "--- gitleaks"
ma=0
gitleaks dir "$thu" --no-banner --no-color --redact 2&gt;&amp;1 | cut -d' ' -f2- || ma=$?
echo "mã thoát: $ma"
echo "--- grep theo TÊN biến"
grep -noE '(TOKEN|PASSWORD|SECRET)[A-Z_]*' "$thu/.gitlab-ci.yml" "$thu/Jenkinsfile"</code></pre>
<p>Call <code>bash 04-gitleaks.sh ban-giao</code> (install gitleaks from its official page). One run on the authoring machine, gitleaks 8.30.1 with default rules:</p>
<div class="out">--- gitleaks
INF scanned ~2940 bytes (2.94 KB) in 3.49ms
INF no leaks found
mã thoát: 0
--- grep theo TÊN biến
ban-giao/.gitlab-ci.yml:8:TOKEN
ban-giao/Jenkinsfile:4:TOKEN</div>
<p>The scanner says clean while the password sits in two files. This string matches none of the default rules. "Scan is clean" only means nothing matched the patterns it knows. Wiring scanners into a pipeline will be covered properly in the <a href="/courses/devsecops">DevSecOps</a> course, which is still being written.</p>
<p>If the value was ever real, deleting the line is not enough: it remains in Git history. The first job is to tell the owner so they <strong>rotate the secret</strong>. See <a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">Web Security 7.2 — Secrets in Git history</a> and <a href="/courses/git/learn?lessonSlug=git-8-3-go-bi-mat">Git 8.3 — Removing a secret from history</a>.</p>
<p>About pinning: a name such as <code>latest</code> or <code>node:22</code> is a pointer, and the owner can move it to different content. In March 2025 the popular action <code>tj-actions/changed-files</code> had code injected that exposed secrets in CI logs (CVE-2025-30066); the lesson is to pin to the hash (SHA) of the exact version you reviewed. For Docker images the equivalent is the digest (the hash of the image). The solution below only pins the <code>node:22</code> line, not a digest.</p>

<h3>Run it for real on your Jenkins and GitLab</h3>
<p>A green grader is only half the way. Now put the fix into your real <code>labflow</code> repository, on a separate branch. The <code>labflow</code> from lesson 0.1 already has correct scripts and a correct Jenkinsfile, so you only bring over the GitLab CI file and the record:</p>
<pre><code class="language-bash">cd labflow
git switch -c moc-0
cp ../ban-giao/.gitlab-ci.yml ../ban-giao/HO-SO-PIPELINE.md .
git add .gitlab-ci.yml HO-SO-PIPELINE.md
git commit -m "moc 0: cong deploy thu va ho so pipeline"
git push -u origin moc-0

git switch -c moc-0-thu-do
<span class="tok-comment"># open src/dat-phong.mjs, change "b.tu &lt; a.den" into "b.tu &lt;= a.den", save</span>
git commit -am "thu: co tinh lam hong de xem pipeline do"
git push -u origin moc-0-thu-do</code></pre>
<p>In Jenkins open the job <code>labflow-test</code> → Configure, change the Branch Specifier to <code>*/moc-0</code> and click Build Now; then change it to <code>*/moc-0-thu-do</code> and build again.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Jenkins or GitLab Runner and pushes nothing to outside services) — on your machine you should see:</strong> on GitLab, branch <code>moc-0</code> has <code>test</code> and <code>smoke</code> green, <code>deploy-thu</code> waiting for a click, the pipeline blocked and <code>notify</code> not run; after the click the last two jobs run. Branch <code>moc-0-thu-do</code> goes red at job <code>test</code> and later jobs do not run. On Jenkins, the <code>moc-0</code> build is green on <code>agent1</code>; the broken branch is red at stage Test and skips stage Smoke. <strong>Done when:</strong> the pipeline numbers and build numbers of both the green and the red runs are in <code>HO-SO-PIPELINE.md</code> on branch <code>moc-0</code>, committed and pushed.</p></div>
<p>Right now you are on <code>moc-0-thu-do</code>, the branch that will not be merged. Evidence written there never reaches <code>moc-0</code>, so switch back to <code>moc-0</code> before you open the file:</p>
<pre><code class="language-bash">git switch moc-0
<span class="tok-comment"># open HO-SO-PIPELINE.md, fill the "Xanh cuối" and "Đỏ đầu" lines with the pipeline and build numbers, save</span>
git add HO-SO-PIPELINE.md
git commit -m "moc 0: ghi bang chung xanh va do"
git push</code></pre>
<p>"Xanh cuối" means last green and "Đỏ đầu" means first red. An example of how to fill them, replacing <code>N</code> with your real numbers: <code>Xanh cuối : branch moc-0, GitLab pipeline #N, Jenkins build #N</code> and <code>Đỏ đầu : branch moc-0-thu-do, GitLab pipeline #N, Jenkins build #N</code>. This push makes GitLab create one more pipeline on <code>moc-0</code>; that is normal.</p>
<p>When finished, set the Branch Specifier back to <code>*/main</code> and do not merge the <code>moc-0-thu-do</code> branch.</p>
<div class="callout danger"><p>This is your own private project. At a company, do not push a "broken on purpose" branch or change the settings of a shared job without asking. A red job can block the whole team, and a job with a deploy step is no place to experiment.</p></div>

<h3>🛠 Project Milestone 0: a CI base for your own topic</h3>
<p>In lesson 0.8 you chose a topic for the course-long project. Milestone 0 means having somewhere to run it and proving that it catches errors, for <em>your</em> topic. LabFlow above is the worked example.</p>
<table><thead><tr><th>Topic</th><th>What <code>ci/test.sh</code> calls</th><th>What <code>ci/smoke.sh</code> checks</th></tr></thead><tbody>
<tr><td>LabFlow API</td><td>Keep <code>node --test …</code> as in the solution, with <strong>no</strong> <code>npm ci</code></td><td>The three routes, as in the solution</td></tr>
<tr><td>Your SDN302 API</td><td><code>npm ci</code>, then the project's test command; <code>package-lock.json</code> must be committed</td><td>A health route and a few core GET routes</td></tr>
<tr><td>Spring Boot</td><td><code>./mvnw test</code> or <code>./gradlew test</code></td><td>The health route you declare and one GET route. In a trial step run <code>java -version</code> on the agent; on GitLab choose an image with a JDK and pin its tag</td></tr>
<tr><td>Next.js web</td><td><code>npm ci</code>, tests, then build</td><td>The home page and one important page return 200</td></tr>
<tr><td>React Native (MMA301)</td><td>lint, typecheck, test</td><td>There is no server to call: write in the record why smoke is skipped</td></tr>
<tr><td>Your own topic</td><td>The test command you registered</td><td>The smallest thing that proves the build runs</td></tr>
</tbody></table>
<p><code>npm ci</code> installs exactly the versions recorded in <code>package-lock.json</code>, so without that file it stops with an error. If your project has none, run <code>npm install</code> once and commit <code>package-lock.json</code> (this applies to every row that uses <code>npm ci</code>). The LabFlow of lesson 0.1 has no dependencies and no lock file, so it does not use this command.</p>
<p><strong>Do not copy the sample <code>ci/smoke.sh</code> unchanged.</strong> It starts the app itself with <code>node src/server.mjs</code> and then waits for <code>/health</code>. Change the start line, the port and the path it waits for to suit your topic (for example build and then <code>npm start</code> for Next.js; run the jar file with <code>java -jar</code> for Spring Boot, and wait long enough for the app to come up). The places to look at in the script (the Next.js and Spring Boot parts were not run in this lesson):</p>
<table><thead><tr><th>Place in the sample script</th><th>Next.js</th><th>Spring Boot</th></tr></thead><tbody>
<tr><td>Start line <code>node src/server.mjs &amp;</code></td><td><code>npm run build</code>, then <code>npm start</code> in the background</td><td>Package the jar (<code>./mvnw package</code> or <code>./gradlew bootJar</code>), then <code>java -jar</code> that file in the background</td></tr>
<tr><td>Port <code>PORT</code>, default 3000</td><td><code>next start</code> reads <code>PORT</code></td><td>Default 8080; set it with <code>SERVER_PORT</code> or <code>--server.port</code></td></tr>
<tr><td>Path waited for, <code>/health</code></td><td><code>/</code> or the health route you write</td><td>The health route you declare (with Actuator usually <code>/actuator/health</code>)</td></tr>
<tr><td>Waiting time <code>--retry 20 --retry-delay 1</code></td><td>Start waiting only after the build has finished</td><td>Raise the retry count, for example <code>--retry 60</code></td></tr>
<tr><td>The list of paths in the <code>for</code> loop</td><td>The home page and one important page</td><td>The health route and one GET route</td></tr>
</tbody></table>
<p>If your tests need a database, this milestone runs only the tests that do not, and records the rest on the "Chưa biết" (open questions) line.</p>
<p><strong>Submit:</strong></p>
<ol>
<li>The repository link, containing <code>ci/test.sh</code>, <code>ci/smoke.sh</code> (or the reason for skipping it), <code>Jenkinsfile</code>, <code>.gitlab-ci.yml</code>, <code>HO-SO-PIPELINE.md</code>.</li>
<li>A three-line <code>DE-TAI.md</code> ("topic"): topic name, repository, test command.</li>
<li>Four pieces of evidence: one green and one red run on Jenkins, one green and one red run on GitLab. Screenshots must hide tokens and internal addresses.</li>
</ol>
<div class="callout ok"><p><strong>Done when:</strong> breaking one test turns both platforms red; reverting turns both green; the Jenkins build runs on <code>agent1</code> and the GitLab job on your runner; and a classmate who reads only <code>HO-SO-PIPELINE.md</code> can answer "what does it do, which named secrets does it need, where do I look when it is red".</p></div>

<h3>How companies do this</h3>
<ul>
<li>CI files and scripts live in the repository and change through merge requests (requests to merge a branch) with a reviewer. A common review question: "if this line fails, does the pipeline go red?".</li>
<li>A new or edited pipeline is made to fail once on a separate branch before anyone trusts it.</li>
<li>Secrets live in the Jenkins credentials store (saved login material) or GitLab CI/CD variables, per team; Chapter 4 and lesson 7.4 go deeper.</li>
<li>Production runners or agents are separate, and production deploys need an approver.</li>
<li>Interns often get exactly this kind of task: "this pipeline is green but staging (the trial environment) breaks, please look".</li>
</ul>

<h3>What an interviewer will ask</h3>
<p><strong>1 (intern/fresher). "How do you know your pipeline really catches errors?"</strong></p>
<p>Sample answer: I break a test on purpose on a separate branch, confirm the pipeline goes red at the right step, then revert. Follow-up: "why is seeing green not enough?" Green only says the exit code was 0; <code>|| true</code> or a missing <code>set -e</code> also give 0. Common mistake: "I saw in the log that tests ran".</p>
<p><strong>2 (intern/fresher). "Is <code>when: manual</code> on the deploy job enough to block it?"</strong></p>
<p>Sample answer: not necessarily. Declared outside <code>rules</code> it defaults to <code>allow_failure: true</code> and later stages still run; set <code>false</code> to make the pipeline wait. Follow-up: "who can click it?" Anyone allowed to run jobs on that branch; tighter limits need protected environments, a paid tier. Common mistake: treating the button as an approval process.</p>
<p><strong>3 (1–2 years). "The secret scanner reports clean. What do you conclude?"</strong></p>
<p>Sample answer: only that nothing matched the enabled rules. I still check variables with sensitive names, check history, and have a rotation procedure. Follow-up: "you find it did leak, what first?" Rotate first, clean history afterwards. Common mistake: "delete the line, commit, done".</p>
<p><strong>4 (3+ years). "You inherit a pipeline that is always green. What do you check, in what order?"</strong></p>
<p>Sample answer: read commands and deploy targets first; try to make it red on a branch that cannot deploy; check error-swallowing steps, test reports, permissions and secrets; fix in small changes, each with evidence. Follow-up: "after the fix many jobs turn red?" Old faults are now visible; agree a deadline with the team and do not quietly restore <code>|| true</code>. Common mistake: proposing a rewrite or a new tool straight away.</p>

<h3>cuongthai.com: when a script is still enough</h3>
<p>The web part of cuongthai.com is deployed with a script, <code>deploy-nha.sh</code>, run by hand; for that part GitHub Actions only lints and typechecks. "Wait for a person" already exists there: whoever runs the script is the button. With one person and one VPS there is no need to add Jenkins just to get that button. What is worth taking home from this lab is the habit: break something to learn whether the check complains.</p>
<p>A real event to remember about overlapping runs. On 19–20/08/2026, while releasing the desktop app, several working sessions pressed release at once; one version was built twice on top of the same release. The <code>concurrency:</code> setting of GitHub Actions only queues, it does not stop duplicate work. The fix was a single release script that checks before and after, plus a guard inside the workflow. If your team uses <code>resource_group</code>, remember it is also of the "queueing" kind.</p>

<h3>🚀 Extra challenges</h3>
<ol>
<li><strong>Fool the grader, then patch it.</strong> Remove the <code>/api/trung</code> route from the loop in the fixed <code>smoke.sh</code>: criterion 2 still scores 2/2 (tried on the authoring machine). Add to <code>02-cham.mjs</code> a second fake server that is missing only <code>/api/trung</code>.</li>
<li><strong>The pipe trap.</strong> Change the test line into <code>node --test ... | tee log.txt</code> and drop <code>pipefail</code>. Guess the criterion 1 score, then run.</li>
<li><strong>DAG.</strong> Add a <code>lint</code> job and use <code>needs</code> (a job starts as soon as the job it needs finishes) for <code>smoke</code>. Explain when that does not make the pipeline faster.</li>
</ol>

<h3>✅ Reference solution (read only after you finish)</h3>
<p><code>ci/test.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

# GitHub Actions: GITHUB_SHA | GitLab CI: CI_COMMIT_SHA | Jenkins (git): GIT_COMMIT
sha="&#36;{GITHUB_SHA:-&#36;{CI_COMMIT_SHA:-&#36;{GIT_COMMIT:-local}}}"
echo "== test LabFlow @ &#36;{sha:0:7} =="
node --test --test-reporter=dot test/dat-phong.test.mjs
echo "== xong =="</code></pre>
<p><code>ci/smoke.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Usage: ci/smoke.sh [BASE_URL]. Without BASE_URL it starts the app and stops it itself.
set -euo pipefail
cd "$(dirname "$0")/.."

base="&#36;{1:-}"
if [ -z "$base" ]; then
  port="&#36;{PORT:-3000}"
  PORT="$port" node src/server.mjs &amp;
  pid=$!
  trap 'kill "$pid" 2&gt;/dev/null || true' EXIT
  base="http://127.0.0.1:$port"
  curl -fsS --retry 20 --retry-delay 1 --retry-connrefused -o /dev/null "$base/health"
fi

hong=0
for duong in /health /api/phong "/api/trung?phong=A1&amp;tu=8&amp;den=10"; do
  ma="$(curl -s -o /dev/null -w '%{http_code}' --max-time 5 "$base$duong" || true)"
  echo "$ma $duong"
  [ "$ma" = 200 ] || hong=1
done

if [ "$hong" -ne 0 ]; then
  echo "SMOKE HONG"
  exit 1
fi
echo "SMOKE OK"</code></pre>
<p><code>.gitlab-ci.yml</code>:</p>
<pre><code class="language-yaml">stages: [test, smoke, deploy, notify]

default:
  image: node:22
  tags: [jgc-lab]

test:
  stage: test
  script:
    - ./ci/test.sh

smoke:
  stage: smoke
  script:
    - ./ci/smoke.sh

deploy-thu:
  stage: deploy
  script:
    - echo "deploy gia lap"
  when: manual
  allow_failure: false
  resource_group: staging

notify:
  stage: notify
  script:
    - echo "da deploy"</code></pre>
<p><code>Jenkinsfile</code> (not run on Jenkins in this lesson):</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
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
  }
}</code></pre>
<p><code>HO-SO-PIPELINE.md</code> (keep the Vietnamese field names; the grader looks for them):</p>
<pre><code class="language-text">Job / pipeline    : labflow (Jenkinsfile + .gitlab-ci.yml)
Loại              : Jenkinsfile và .gitlab-ci.yml trong Git
Ai chạy nó        : GitLab: push; Jenkins: bấm tay (lab không nhận webhook)
Máy chạy          : Jenkins label linux (Node 22, Git, curl); GitLab tag jgc-lab
Bí mật cần        : không có (DEPLOY_TOKEN khai thừa, đã gỡ)
Đụng tới          : không đụng máy ngoài; deploy-thu chỉ in một dòng
Xanh cuối         : chưa chạy trên máy chủ CI thật
Đỏ đầu            : chưa có
Chưa biết         : DEPLOY_TOKEN từng dùng ở đâu? hỏi người bàn giao
Chạy lại an toàn? : có, vì chưa có bước deploy thật</code></pre>
<p>Executable permissions, standing in <code>ban-giao</code>:</p>
<pre><code class="language-bash">chmod +x ci/test.sh ci/smoke.sh
git add .
git update-index --chmod=+x ci/test.sh ci/smoke.sh
git ls-files -s ci</code></pre>
<p>Grade the fixed version, and run the break-it check again:</p>
<div class="out">== chấm: da-sua
✓ 1. test hỏng thì ci/test.sh phải đỏ (2/2)
     mã lành=0, mã hỏng=1
✓ 2. ci/smoke.sh bắt được bản build cũ (2/2)
     mã bản cũ=1, mã bản thật=0
✓ 3. Git ghi quyền chạy cho ci/*.sh (1/1)
     ci/smoke.sh=100755, ci/test.sh=100755
✓ 4. runner tag jgc-lab nhận được mọi job (1/1)
     mọi job khớp
✓ 5. deploy phải chờ bấm, và không chạy chồng (1/1)
     chặn chờ bấm=true, resource_group=true
✓ 6. Jenkinsfile: đòi label linux, không nuốt lỗi (1/1)
     label linux=true, có "|| true"=false
✓ 7. ảnh được ghim, không có bí mật viết thẳng (1/1)
     ảnh trôi=[], tên biến lộ=[]
✓ 8. HO-SO-PIPELINE.md đủ dòng, không chép bí mật (1/1)
     thiếu 0 dòng, chép bí mật=false
ĐIỂM: 10/10</div>
<div class="out">--- ci/test.sh trên mã đã bị làm hỏng
== test LabFlow @ local ==
.X
✖ lịch nối đuôi nhau thì không trùng (0.51675ms)
mã thoát: 1
--- shellcheck ci/test.sh</div>
<p>This time there is no <code>== xong ==</code> after the failed test, and the exit code is 1. shellcheck prints no warning line any more.</p>

<h3>🧪 Practice (15–20 min)</h3>
<p>If you only have 20 minutes, do these four experiments, guessing each result before running it.</p>
<p>The steps assume the <strong>original handover</strong>. If you have already done the lab, your <code>ban-giao</code> is fixed: <code>mkdir ban-giao</code> will say the folder exists and the score will not match the one below. Rebuild the original in a new folder: standing in <code>jgc-lab</code>, rename your fixed copy first, then redo the whole "Starter code" section (copy the code, the four files, create the Git repository):</p>
<pre><code class="language-bash">mv ban-giao ban-giao-da-sua</code></pre>
<p>Keep the changes of earlier steps when you move to the next one: the score and results build up.</p>
<div class="callout ok"><ol>
<li>Build the original <code>ban-giao</code>, add exactly one line <code>set -e</code> before the <code>cd</code> command in <code>ci/test.sh</code>, run <code>bash 01-trieu-chung.sh ban-giao</code>.</li>
<li>Change the tag <code>jgc_lab</code> into <code>jgc-lab</code>, run <code>node 02-cham.mjs ban-giao</code>.</li>
<li>Add <code>allow_failure: false</code> to <code>deploy-thu</code>, run <code>node 03-cong-deploy.mjs ban-giao/.gitlab-ci.yml</code>, then grade again.</li>
<li>Run <code>bash 04-gitleaks.sh ban-giao</code>, then write two lines: what the scanner says, what you see.</li>
</ol><p><strong>Done when:</strong> step 1 prints exit code 1 and no <code>== xong ==</code>; step 2 prints a score of <code>3/10</code>; step 3 turns <code>notify</code> into "not run yet" but criterion 5 still scores 0 because <code>resource_group=false</code>; in step 4 gitleaks reports <code>no leaks found</code> (another gitleaks version may differ) while <code>grep</code> points at two files.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid"><div class="kv"><span class="k">Exit code</span><span class="v">The number a command returns; 0 means success, and CI relies on it.</span></div><div class="kv"><span class="k">False green</span><span class="v">The pipeline reports success although something failed.</span></div><div class="kv"><span class="k">Smoke test</span><span class="v">A few calls to core paths to catch obvious breakage.</span></div><div class="kv"><span class="k">Manual job</span><span class="v">A job that waits for a person to start it.</span></div><div class="kv"><span class="k">resource_group</span><span class="v">Jobs of the same group in one project run one at a time.</span></div><div class="kv"><span class="k">Rubric</span><span class="v">The list of things to achieve and the points for each.</span></div><div class="kv"><span class="k">Rotate a secret</span><span class="v">Revoke the old secret and issue a new one.</span></div></div>

<h3>📌 Summary</h3>
<ul>
<li>A pipeline is trustworthy only after you have seen it turn red in the right place.</li>
<li>CI scripts need <code>set -euo pipefail</code> and must not swallow errors with <code>|| true</code>.</li>
<li>A smoke test must call the routes that could go missing, not just <code>/health</code>.</li>
<li>Tags, labels and file permissions in Git are three very basic reasons a job waits or fails.</li>
<li>A manual button does not block the pipeline by itself, and a clean scan does not mean there is no secret.</li>
<li>Milestone 0 is done when both Jenkins and GitLab can go red and back to green on your own topic.</li>
</ul>

<h3>Sources and further reading</h3>
<a class="link-card" href="https://docs.gitlab.com/ci/jobs/job_control/" target="_blank" rel="noopener">
  <span class="lc-ico">🦊</span>
  <span class="lc-body"><span class="lc-title">GitLab — Control how jobs run</span><span class="lc-sub">Manual jobs, allow_failure and the blocked state.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/resource_groups/" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">GitLab — Resource groups</span><span class="lc-sub">Running deploy jobs one at a time.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/yaml/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">GitLab CI/CD YAML syntax</span><span class="lc-sub">Look up every keyword used in this lab.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/syntax/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline Syntax</span><span class="lc-sub">agent, label, environment, stages.</span></span>
</a>
<a class="link-card" href="https://shellcheck.net/" target="_blank" rel="noopener">
  <span class="lc-ico">🐚</span>
  <span class="lc-body"><span class="lc-title">ShellCheck</span><span class="lc-sub">Shell script linter.</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">gitleaks</span><span class="lc-sub">What the scanner looks for and how to add rules.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Advisory CVE-2025-30066</span><span class="lc-sub">The tj-actions/changed-files incident.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bài 0.2 · Lab và Mốc dự án 0</span>
<h2>Pipeline xanh chưa chứng minh được gì cho tới khi bạn bắt được nó đỏ</h2>
<p class="lead">Lab này gom cả chương 0 vào một việc thật: nhận một bộ pipeline LabFlow người khác bỏ lại, tìm chỗ sai, sửa, rồi chứng minh đã sửa đúng. Học xong bạn có một bộ chấm tự chạy trên máy mình, một trang hồ sơ pipeline và mốc dự án đầu tiên.</p>
<p>Cần có trước: lab dựng ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a> (thư mục <code>jgc-lab</code> có <code>labflow/</code>, đã <code>npm install js-yaml@4</code>), Node 22, Git, curl, shellcheck. Phần chấm tại máy không cần Docker. Windows: làm trong WSL (Linux chạy bên trong Windows). Hai bài đọc kèm: <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-8-bat-dau-tai-day">0.8</a> (ba nền) và <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-9-bat-dau-khi-khong-co">0.9</a> (nhận pipeline lạ).</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-6-4-ma-thoat-dieu-kien">Linux 6.4 — Mã thoát</a> và <a href="/courses/github-actions/learn?lessonSlug=ga-2-4-buoc-ma-thoat">GitHub Actions 2.4 — Bước, mã thoát</a>: nền CI không đọc chữ trong log để quyết định xanh hay đỏ, nó đọc mã thoát (exit code — con số lệnh trả về khi kết thúc, 0 là thành công). Lab này không dạy lại. Nó dùng ý đó để soát một pipeline đang chạy.</p></div>

<h3>Bối cảnh: người viết pipeline đã chuyển nhóm</h3>
<p>Tình huống giả định. Nhóm SWP391 của bạn có một bạn lo CI (tích hợp liên tục), nay đã chuyển nhóm. Bạn ấy để lại bốn tệp và một câu: "Chạy xanh hết, yên tâm". Tuần đầu OJT (thực tập tại doanh nghiệp) cũng hay bắt đầu như vậy, chỉ khác là bốn tệp thành bốn mươi job.</p>
<p>Hãy nghĩ như người đăng kiểm xe. Họ không hỏi "xe chạy được không". Họ đạp phanh thật, bật đèn thật, xem cái gì <em>không</em> phản ứng. Với pipeline cũng vậy: cố tình làm hỏng một thứ rồi xem nó có kêu không.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đọc, chưa bấm</span><span class="lz-d">Đọc bốn tệp, ghi điều đáng ngờ trước khi chạy gì.</span></div><div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Cố ý làm hỏng</span><span class="lz-d">Sửa sai một dòng mã trên bản sao. Pipeline có đỏ không?</span></div><div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chấm và sửa</span><span class="lz-d">Chạy bộ chấm, sửa từng tiêu chí, chạy lại.</span></div><div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chạy trên máy chủ CI</span><span class="lz-d">Jenkins và GitLab của bạn: một lần xanh, một lần đỏ.</span></div></div>

<h3>Đề bài và yêu cầu</h3>
<p>Làm cho thư mục <code>ban-giao/</code> đạt cả tám yêu cầu. Không được sửa <code>src/</code> hay <code>test/</code> để cho qua.</p>
<ol>
<li>Mã sai (test hỏng) thì <code>ci/test.sh</code> phải trả mã thoát khác 0.</li>
<li><code>ci/smoke.sh</code> phải bắt được bản build cũ: chỉ còn <code>/health</code>, mất route (đường dẫn API) khác. Smoke test (kiểm khói) là gọi vài đường dẫn cốt lõi để bắt hỏng rõ ràng. Script vẫn nhận địa chỉ ở tham số đầu và đọc biến <code>PORT</code>.</li>
<li>Git ghi quyền chạy (<code>100755</code>) cho hai script trong <code>ci/</code>.</li>
<li>Runner (chương trình chạy job của GitLab) có tag (thẻ) <code>jgc-lab</code> phải nhận được mọi job.</li>
<li>Job deploy thử phải dừng chờ người bấm, và hai lượt deploy không được chạy chồng.</li>
<li><code>Jenkinsfile</code> đòi agent (máy làm việc) có label (nhãn) <code>linux</code> và không được nuốt lỗi.</li>
<li>Ảnh Docker không dùng <code>latest</code>; không có mật khẩu hay token (mã truy cập) viết thẳng trong tệp CI.</li>
<li>Có <code>HO-SO-PIPELINE.md</code> đủ mười dòng theo khung ở bài 0.9.</li>
</ol>

<h3>Mã khởi đầu: dựng thư mục bàn giao</h3>
<p>Đứng trong <code>jgc-lab</code>. Chỉ chép mã, test và script, <strong>không</strong> chép thư mục <code>.git</code> của <code>labflow</code>, để không đẩy nhầm bản hỏng lên project thật.</p>
<pre><code class="language-bash">mkdir ban-giao
cp -R labflow/src labflow/test labflow/ci labflow/package.json ban-giao/</code></pre>
<p>Giờ chép đè bốn tệp "người cũ để lại". Tệp <code>ban-giao/ci/test.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# test LabFlow (nguoi cu viet)
cd "$(dirname "$0")/.."
echo "== test LabFlow =="
node --test --test-reporter=dot test/dat-phong.test.mjs
echo "== xong =="</code></pre>
<p>Tệp <code>ban-giao/ci/smoke.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

base="&#36;{1:-}"
if [ -z "$base" ]; then
  port="&#36;{PORT:-3000}"
  PORT="$port" node src/server.mjs &amp;
  pid=$!
  trap 'kill "$pid" 2&gt;/dev/null || true' EXIT
  base="http://127.0.0.1:$port"
  curl -fsS --retry 20 --retry-delay 1 --retry-connrefused -o /dev/null "$base/health"
fi

curl -fsS --max-time 5 -o /dev/null "$base/health"
echo "SMOKE OK"</code></pre>
<p>Tệp <code>ban-giao/.gitlab-ci.yml</code> (giá trị <code>DEPLOY_TOKEN</code> là chuỗi giả để học):</p>
<pre><code class="language-yaml">stages: [test, smoke, deploy, notify]

default:
  image: node:latest
  tags: [jgc_lab]

variables:
  DEPLOY_TOKEN: "mat-khau-gia-de-hoc"

test:
  stage: test
  script:
    - ./ci/test.sh

smoke:
  stage: smoke
  script:
    - ./ci/smoke.sh

deploy-thu:
  stage: deploy
  script:
    - echo "deploy gia lap"
  when: manual

notify:
  stage: notify
  script:
    - echo "da deploy"</code></pre>
<p>Tệp <code>ban-giao/Jenkinsfile</code>:</p>
<pre><code class="language-text">pipeline {
  agent any
  environment {
    DEPLOY_TOKEN = 'mat-khau-gia-de-hoc'
  }
  stages {
    stage('Test') {
      steps {
        sh './ci/test.sh'
      }
    }
    stage('Smoke') {
      steps {
        sh './ci/smoke.sh || true'
      }
    }
  }
}</code></pre>
<p>Cuối cùng tạo một kho Git cục bộ, cố ý để một script thiếu quyền chạy như bản bàn giao:</p>
<pre><code class="language-bash">cd ban-giao
git init -b main
chmod +x ci/test.sh
chmod -x ci/smoke.sh
git add .
cd ..</code></pre>
<p>Hai tệp YAML của bài đã được đọc lại bằng js-yaml (thư viện đọc YAML) trên máy soạn, để chắc không lỗi thụt lề:</p>
<div class="out">ban-giao-moi/.gitlab-ci.yml: stages, default, variables, test, smoke, deploy-thu, notify
loi-giai/.gitlab-ci.yml: stages, default, test, smoke, deploy-thu, notify</div>

<h3>Triệu chứng: test đỏ mà pipeline vẫn xanh</h3>
<p>Trước khi sửa, hãy nhìn thấy bệnh. Script dưới làm việc trên bản sao: đổi <code>b.tu &lt; a.den</code> thành <code>b.tu &lt;= a.den</code> (hai lịch nối đuôi bị coi là trùng), rồi chạy <code>ci/test.sh</code>. Lưu thành <code>jgc-lab/01-trieu-chung.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dùng: ./01-trieu-chung.sh ban-giao — cố ý làm hỏng mã trên BẢN SAO rồi hỏi: pipeline có đỏ không?
set -euo pipefail
tam="$(mktemp -d "$PWD/.trieu-chung.XXXXXX")"
trap 'rm -rf "&#36;{tam:?}"' EXIT
cp -R "&#36;{1:-ban-giao}"/. "$tam"/

sed 's/b&#92;.tu &lt; a&#92;.den/b.tu &lt;= a.den/' "$tam/src/dat-phong.mjs" &gt; "$tam/moi"
mv "$tam/moi" "$tam/src/dat-phong.mjs"

echo "--- ci/test.sh trên mã đã bị làm hỏng"
ma=0
bash "$tam/ci/test.sh" &gt; "$tam/log.txt" 2&gt;&amp;1 || ma=$?
grep -E '^(==|[.X]+$|✖ )' "$tam/log.txt"
echo "mã thoát: $ma"
echo "--- shellcheck ci/test.sh"
(cd "$tam" &amp;&amp; shellcheck -f gcc ci/test.sh) || true</code></pre>
<p>Gọi <code>bash 01-trieu-chung.sh ban-giao</code>. Output chạy thật trên máy soạn (macOS arm64, Node 26.8.1); số mili-giây trên máy bạn sẽ khác:</p>
<div class="out">--- ci/test.sh trên mã đã bị làm hỏng
== test LabFlow ==
.X
✖ lịch nối đuôi nhau thì không trùng (0.5335ms)
== xong ==
mã thoát: 0
--- shellcheck ci/test.sh
ci/test.sh:3:1: warning: Use 'cd ... || exit' or 'cd ... || return' in case cd fails. [SC2164]</div>
<p>Đọc từ trên xuống. Dấu <code>X</code> và dòng <code>✖</code> nói rõ một test đã hỏng. Nhưng script vẫn in <code>== xong ==</code> và trả mã 0. Nền CI chỉ thấy số 0 nên tô xanh. Còn shellcheck (công cụ soát script shell) chỉ nhắc chuyện lệnh <code>cd</code> có thể hỏng, không nói gì về test bị bỏ qua. Công cụ soát không thay được phép thử "làm hỏng rồi xem".</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "log có chữ đỏ thì CI sẽ biết".</strong> CI không đọc log. Trong bash không bật <code>set -e</code>, một lệnh hỏng không dừng script, và mã thoát của script là mã của lệnh <em>cuối cùng</em>. Chỉ một dòng <code>echo</code> ở cuối là đủ biến đỏ thành xanh. Cách tránh: viết <code>set -euo pipefail</code> ở đầu mọi script CI, và mỗi lần dựng pipeline mới hãy cho một test cố tình hỏng một lần.</p></div>

<h3>Rubric: bộ chấm 10 điểm chạy trên máy bạn</h3>
<p>Rubric (bảng tiêu chí chấm điểm) ở đây là một chương trình, nên bạn không tự chấm nương tay được.</p>
<table><thead><tr><th>#</th><th>Tiêu chí</th><th>Điểm</th><th>Bộ chấm kiểm bằng cách</th><th>Ôn ở</th></tr></thead><tbody>
<tr><td>1</td><td>Test hỏng thì đỏ</td><td>2</td><td>Chạy script trên mã lành và mã bị làm hỏng</td><td>0.9</td></tr>
<tr><td>2</td><td>Smoke bắt build cũ</td><td>2</td><td>Cho gọi một máy chủ giả chỉ có <code>/health</code></td><td>0.1</td></tr>
<tr><td>3</td><td>Quyền chạy trong Git</td><td>1</td><td><code>git ls-files -s ci</code></td><td>0.8, 0.1</td></tr>
<tr><td>4</td><td>Tag khớp runner</td><td>1</td><td>Đọc YAML, so tag</td><td>0.1</td></tr>
<tr><td>5</td><td>Cổng deploy</td><td>1</td><td><code>when: manual</code> chặn thật và có <code>resource_group</code></td><td>0.8</td></tr>
<tr><td>6</td><td>Jenkinsfile</td><td>1</td><td>Dò chữ: label <code>linux</code>, không <code>|| true</code></td><td>0.8, 0.9</td></tr>
<tr><td>7</td><td>Ghim ảnh, không lộ bí mật</td><td>1</td><td>Đọc tên ảnh và tên biến</td><td>0.1, 0.9</td></tr>
<tr><td>8</td><td>Hồ sơ pipeline</td><td>1</td><td>Đủ mười dòng, không chép giá trị bí mật</td><td>0.9</td></tr>
</tbody></table>
<p>Lưu thành <code>jgc-lab/02-cham.mjs</code>. Chương trình mở một máy chủ giả ở cổng 20420 và cho app thật chạy ở 20421, chỉ trên <code>127.0.0.1</code>; đổi bằng biến <code>CONG</code> nếu hai cổng đó bận.</p>
<pre><code class="language-javascript">// Chấm thư mục bàn giao theo rubric 10 điểm. Dùng: node 02-cham.mjs ban-giao
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import yaml from 'js-yaml';

const goc = path.resolve(process.argv[2] ?? 'ban-giao');
const cong = Number(process.env.CONG ?? 20420); // dùng cổng này và cổng kế tiếp
const doc = (f) =&gt; fs.readFileSync(path.join(goc, f), 'utf8');
const chayFile = promisify(execFile);

// Trả mã thoát của lệnh (không ném lỗi)
async function ma(cmd, args, cwd, env = {}) {
  try {
    await chayFile(cmd, args, { cwd, env: { ...process.env, ...env }, timeout: 15000 });
    return 0;
  } catch (e) {
    return e.code ?? 'treo';
  }
}
// Làm việc trên bản sao, không đụng thư mục của bạn
async function trenBanSao(viec) {
  const tam = fs.mkdtempSync(path.join(process.cwd(), '.cham-'));
  try {
    fs.cpSync(goc, tam, { recursive: true });
    return await viec(tam);
  } finally {
    fs.rmSync(tam, { recursive: true, force: true });
  }
}

const ci = () =&gt; yaml.load(doc('.gitlab-ci.yml'));
const danhRieng = ['stages', 'default', 'variables', 'include', 'workflow',
  'image', 'services', 'cache', 'before_script', 'after_script'];
const jobs = (y) =&gt; Object.entries(y).filter(([k]) =&gt; !danhRieng.includes(k) &amp;&amp; !k.startsWith('.'));
const tenBiMat = /TOKEN|PASSWORD|SECRET|KEY/i;

const tieuChi = [
  [2, 'test hỏng thì ci/test.sh phải đỏ', () =&gt; trenBanSao(async (tam) =&gt; {
    const lanh = await ma('bash', ['ci/test.sh'], tam);
    const f = path.join(tam, 'src/dat-phong.mjs');
    const cu = fs.readFileSync(f, 'utf8');
    if (!cu.includes('b.tu &lt; a.den')) throw new Error('không thấy dòng để làm hỏng');
    fs.writeFileSync(f, cu.replace('b.tu &lt; a.den', 'b.tu &lt;= a.den'));
    const hong = await ma('bash', ['ci/test.sh'], tam);
    return [lanh === 0 &amp;&amp; hong !== 0, &#96;mã lành=&#36;{lanh}, mã hỏng=&#36;{hong}&#96;];
  })],
  [2, 'ci/smoke.sh bắt được bản build cũ', () =&gt; trenBanSao(async (tam) =&gt; {
    const cu = http.createServer((req, res) =&gt; {
      res.writeHead(req.url === '/health' ? 200 : 404);
      res.end();
    });
    await new Promise((ok, loi) =&gt; cu.once('error', loi).listen(cong, '127.0.0.1', ok));
    try {
      const banCu = await ma('bash', ['ci/smoke.sh', &#96;http://127.0.0.1:&#36;{cong}&#96;], tam);
      const banMoi = await ma('bash', ['ci/smoke.sh'], tam, { PORT: String(cong + 1) });
      return [banCu !== 0 &amp;&amp; banMoi === 0, &#96;mã bản cũ=&#36;{banCu}, mã bản thật=&#36;{banMoi}&#96;];
    } finally {
      cu.close();
    }
  })],
  [1, 'Git ghi quyền chạy cho ci/*.sh', async () =&gt; {
    const { stdout } = await chayFile('git', ['-C', goc, 'ls-files', '-s', 'ci']);
    const dong = stdout.trim().split('&#92;n').map((d) =&gt; d.split(/&#92;s+/));
    return [dong.length &gt;= 2 &amp;&amp; dong.every((d) =&gt; d[0] === '100755'),
      dong.map((d) =&gt; &#96;&#36;{d[3]}=&#36;{d[0]}&#96;).join(', ')];
  }],
  [1, 'runner tag jgc-lab nhận được mọi job', async () =&gt; {
    const y = ci();
    const ket = jobs(y).filter(([, j]) =&gt; {
      const t = j.tags ?? y.default?.tags ?? [];
      return t.length === 0 || !t.every((x) =&gt; x === 'jgc-lab');
    }).map(([k]) =&gt; k);
    return [ket.length === 0, ket.length ? &#96;job sẽ chờ: &#36;{ket.join(', ')}&#96; : 'mọi job khớp'];
  }],
  [1, 'deploy phải chờ bấm, và không chạy chồng', async () =&gt; {
    const ds = jobs(ci()).filter(([k]) =&gt; k.startsWith('deploy'));
    const chan = ds.every(([, j]) =&gt; (j.when === 'manual' &amp;&amp; j.allow_failure === false)
      || (j.rules ?? []).some((r) =&gt; r.when === 'manual' &amp;&amp; !(r.allow_failure ?? j.allow_failure)));
    const khoa = ds.every(([, j]) =&gt; Boolean(j.resource_group));
    return [ds.length &gt; 0 &amp;&amp; chan &amp;&amp; khoa, &#96;chặn chờ bấm=&#36;{chan}, resource_group=&#36;{khoa}&#96;];
  }],
  [1, 'Jenkinsfile: đòi label linux, không nuốt lỗi', async () =&gt; {
    const s = doc('Jenkinsfile');
    const nhan = /agent&#92;s*&#92;{&#92;s*label&#92;s+'linux'&#92;s*&#92;}/.test(s);
    const nuot = s.includes('|| true');
    return [nhan &amp;&amp; !nuot, &#96;label linux=&#36;{nhan}, có "|| true"=&#36;{nuot}&#96;];
  }],
  [1, 'ảnh được ghim, không có bí mật viết thẳng', async () =&gt; {
    const y = ci();
    const anh = [y.image, y.default?.image, ...jobs(y).map(([, j]) =&gt; j.image)]
      .filter(Boolean).map((a) =&gt; a.name ?? a);
    const troi = anh.filter((a) =&gt; !a.split('/').pop().includes(':') || a.endsWith(':latest'));
    const bien = [y.variables, ...jobs(y).map(([, j]) =&gt; j.variables)]
      .flatMap((v) =&gt; Object.entries(v ?? {}))
      .filter(([k, v]) =&gt; tenBiMat.test(k) &amp;&amp; !String(v).startsWith('$')).map(([k]) =&gt; k);
    const trongJf = [...doc('Jenkinsfile').matchAll(/(&#92;w+)&#92;s*=&#92;s*['"][^'"$]+['"]/g)]
      .map((m) =&gt; m[1]).filter((k) =&gt; tenBiMat.test(k));
    return [troi.length === 0 &amp;&amp; bien.length + trongJf.length === 0,
      &#96;ảnh trôi=[&#36;{troi}], tên biến lộ=[&#36;{[...bien, ...trongJf]}]&#96;];
  }],
  [1, 'HO-SO-PIPELINE.md đủ dòng, không chép bí mật', async () =&gt; {
    const s = doc('HO-SO-PIPELINE.md');
    const muc = ['Job / pipeline', 'Loại', 'Ai chạy nó', 'Máy chạy', 'Bí mật cần', 'Đụng tới',
      'Xanh cuối', 'Đỏ đầu', 'Chưa biết', 'Chạy lại an toàn?'];
    const thieu = muc.filter((m) =&gt; !s.split('&#92;n').some((d) =&gt;
      d.startsWith(m) &amp;&amp; (d.split(':').slice(1).join(':').trim() !== '')));
    const chep = s.includes('mat-khau-gia-de-hoc');
    return [thieu.length === 0 &amp;&amp; !chep, &#96;thiếu &#36;{thieu.length} dòng, chép bí mật=&#36;{chep}&#96;];
  }],
];

console.log(&#96;== chấm: &#36;{path.basename(goc)}&#96;);
let diem = 0;
for (const [i, [toiDa, ten, kiem]] of tieuChi.entries()) {
  let dat = false;
  let ly;
  try {
    [dat, ly] = await kiem();
  } catch (e) {
    ly = e.code === 'ENOENT' ? &#96;thiếu tệp &#36;{path.basename(e.path ?? '')}&#96; : e.message.split('&#92;n')[0];
  }
  if (dat) diem += toiDa;
  console.log(&#96;&#36;{dat ? '✓' : '✗'} &#36;{i + 1}. &#36;{ten} (&#36;{dat ? toiDa : 0}/&#36;{toiDa})&#96;);
  console.log(&#96;     &#36;{ly}&#96;);
}
console.log(&#96;ĐIỂM: &#36;{diem}/10&#96;);
process.exitCode = diem === 10 ? 0 : 1;</code></pre>
<p>Chạy <code>node 02-cham.mjs ban-giao</code>. Đây là điểm của bản bàn giao nguyên trạng:</p>
<div class="out">== chấm: ban-giao
✗ 1. test hỏng thì ci/test.sh phải đỏ (0/2)
     mã lành=0, mã hỏng=0
✗ 2. ci/smoke.sh bắt được bản build cũ (0/2)
     mã bản cũ=0, mã bản thật=0
✗ 3. Git ghi quyền chạy cho ci/*.sh (0/1)
     ci/smoke.sh=100644, ci/test.sh=100755
✗ 4. runner tag jgc-lab nhận được mọi job (0/1)
     job sẽ chờ: test, smoke, deploy-thu, notify
✗ 5. deploy phải chờ bấm, và không chạy chồng (0/1)
     chặn chờ bấm=false, resource_group=false
✗ 6. Jenkinsfile: đòi label linux, không nuốt lỗi (0/1)
     label linux=false, có "|| true"=true
✗ 7. ảnh được ghim, không có bí mật viết thẳng (0/1)
     ảnh trôi=[node:latest], tên biến lộ=[DEPLOY_TOKEN,DEPLOY_TOKEN]
✗ 8. HO-SO-PIPELINE.md đủ dòng, không chép bí mật (0/1)
     thiếu tệp HO-SO-PIPELINE.md
ĐIỂM: 0/10</div>
<p>"Chạy xanh hết" mà được 0 điểm. Tám lỗi này nằm ở năm nhóm khác nhau:</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Lệnh test và smoke</div><div class="lz-nsub">Tiêu chí 1, 2: xanh giả, kiểm quá ít.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Git</div><div class="lz-nsub">Tiêu chí 3: quyền tệp đi theo commit, không theo máy bạn.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Ghép việc với máy</div><div class="lz-nsub">Tiêu chí 4, 6: tag của GitLab, label của Jenkins.</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Đường ra môi trường thật</div><div class="lz-nsub">Tiêu chí 5, 7: ai được deploy, bằng ảnh nào, bí mật nào.</div></div></div><div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Người đến sau</div><div class="lz-nsub">Tiêu chí 8: điều bạn hiểu được ghi lại.</div></div></div></div>
<p>Bộ chấm có giới hạn, và bạn nên biết rõ. Nó chỉ làm hỏng <em>một</em> dòng mã. Tiêu chí 6 và một phần tiêu chí 7 chỉ dò chữ, không hiểu Groovy (ngôn ngữ của Jenkinsfile). Nó không chạy Jenkins hay GitLab. 10/10 nghĩa là "qua tám phép kiểm này", không phải "pipeline hoàn hảo".</p>

<h3>Gợi ý ba bậc: đọc từng bậc một</h3>
<p>Tự làm ít nhất 15 phút rồi mới đọc bậc 1. Mỗi bậc xong, quay lại thử trước khi đọc tiếp.</p>
<h4>Bậc 1 — hướng nghĩ</h4>
<ul>
<li>Với mỗi dòng trong tệp, hỏi: "nếu thứ này hỏng, ai biết?".</li>
<li>So từng tên (tag, label, ảnh) với lab bạn đã dựng ở bài 0.1.</li>
<li>Tìm mọi chỗ có chữ <code>true</code>, <code>latest</code>, <code>TOKEN</code>.</li>
</ul>
<h4>Bậc 2 — chỗ cần nhìn</h4>
<ul>
<li><code>test.sh</code> thiếu một dòng ngay sau shebang (dòng <code>#!</code> chỉ định chương trình chạy).</li>
<li><code>smoke.sh</code> chỉ gọi một route. App có ba route.</li>
<li>Gạch dưới và gạch ngang là hai tag khác nhau.</li>
<li>Nút bấm tay mặc định không chặn các stage (chặng) sau: xem lại mục đối chiếu ba nền ở bài 0.8.</li>
<li>Bí mật pipeline không dùng tới thì không cần chỗ cất mới.</li>
</ul>
<h4>Bậc 3 — gần lời giải</h4>
<ul>
<li><code>set -euo pipefail</code>; một vòng <code>for</code> qua ba route, nhớ mã nào khác 200 thì thoát 1.</li>
<li><code>chmod +x</code> rồi <code>git add</code>; nếu Git vẫn ghi <code>100644</code>, dùng <code>git update-index --chmod=+x</code>.</li>
<li>Job deploy cần <code>allow_failure: false</code> và <code>resource_group</code>.</li>
<li><code>agent { label 'linux' }</code>; bỏ phần <code>|| true</code> và khối <code>environment</code>.</li>
</ul>

<h3>Cổng deploy: nút bấm có chặn thật không</h3>
<p>Tiêu chí 5 hay bị làm nửa vời. Chương trình <code>03-cong-deploy.mjs</code> mô phỏng đúng một quy tắc: <code>when: manual</code> viết ngoài <code>rules</code> thì <code>allow_failure</code> (được phép hỏng, nên không ai phải chờ) mặc định là <code>true</code>. Nó bỏ qua <code>rules</code>, <code>needs</code>, runner và giả sử mọi job khác đều thành công.</p>
<pre><code class="language-javascript">// MÔ PHỎNG: không ai bấm nút thì job nào vẫn chạy? Dùng: node 03-cong-deploy.mjs &lt;tệp&gt;...
import fs from 'node:fs';
import yaml from 'js-yaml';
console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/jobs/job_control');
for (const tep of process.argv.slice(2)) {
  const y = yaml.load(fs.readFileSync(tep, 'utf8'));
  console.log(&#96;== &#36;{tep}&#96;);
  let biChan = false;
  for (const stage of y.stages) {
    let chanSau = false;
    for (const [ten, j] of Object.entries(y).filter(([, j]) =&gt; j?.stage === stage)) {
      let trangThai = 'chạy';
      if (biChan) trangThai = 'CHƯA chạy (pipeline bị chặn phía trước)';
      else if (j.when === 'manual') {
        // when: manual khai ngoài rules: allow_failure mặc định là true
        const choQua = j.allow_failure ?? true;
        chanSau ||= !choQua;
        trangThai = choQua ? 'chờ bấm, KHÔNG chặn' : 'chờ bấm, CHẶN pipeline';
      }
      console.log(&#96;  &#36;{stage.padEnd(7)} &#36;{ten.padEnd(11)} &#36;{trangThai}&#96;);
    }
    biChan ||= chanSau;
  }
}</code></pre>
<p>So bản bàn giao với bản đã sửa (<code>da-sua/</code> là bản sao chứa lời giải trên máy soạn; trên máy bạn, đưa đường dẫn tệp của mình):</p>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/jobs/job_control
== ban-giao/.gitlab-ci.yml
  test    test        chạy
  smoke   smoke       chạy
  deploy  deploy-thu  chờ bấm, KHÔNG chặn
  notify  notify      chạy
== da-sua/.gitlab-ci.yml
  test    test        chạy
  smoke   smoke       chạy
  deploy  deploy-thu  chờ bấm, CHẶN pipeline
  notify  notify      CHƯA chạy (pipeline bị chặn phía trước)</div>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">test → smoke</span><span class="lz-t">Tự chạy</span><span class="lz-d">Hỏng thì pipeline dừng ở đây.</span></div><div class="lz-step"><span class="lz-k">deploy-thu</span><span class="lz-t">Chờ người bấm</span><span class="lz-d">Với allow_failure: false, pipeline ở trạng thái blocked (bị chặn).</span></div><div class="lz-step"><span class="lz-k">notify</span><span class="lz-t">Chỉ sau deploy</span><span class="lz-d">Không còn chuyện báo "đã deploy" khi chưa deploy gì.</span></div></div>
<p>Hai điều đừng hiểu quá. <code>resource_group</code> làm các job cùng nhóm trong một project <em>xếp hàng</em>, không cấm bạn deploy cùng một bản hai lần. Và nút bấm này không chọn được người duyệt; giới hạn người bấm là chuyện của chương 8.</p>

<h3>Góc kẻ xấu: mật khẩu mà máy quét không thấy</h3>
<p>gitleaks là công cụ quét bí mật. Thử xem nó nghĩ gì về <code>DEPLOY_TOKEN</code> trong bản bàn giao. Lưu thành <code>04-gitleaks.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dùng: ./04-gitleaks.sh ban-giao — máy quét bí mật có thấy mật khẩu yếu viết thẳng không?
set -euo pipefail
thu="&#36;{1:-ban-giao}"
echo "--- gitleaks"
ma=0
gitleaks dir "$thu" --no-banner --no-color --redact 2&gt;&amp;1 | cut -d' ' -f2- || ma=$?
echo "mã thoát: $ma"
echo "--- grep theo TÊN biến"
grep -noE '(TOKEN|PASSWORD|SECRET)[A-Z_]*' "$thu/.gitlab-ci.yml" "$thu/Jenkinsfile"</code></pre>
<p>Gọi <code>bash 04-gitleaks.sh ban-giao</code> (cần cài gitleaks theo trang chính thức). Một lần chạy trên máy soạn, gitleaks 8.30.1 với luật mặc định:</p>
<div class="out">--- gitleaks
INF scanned ~2940 bytes (2.94 KB) in 3.49ms
INF no leaks found
mã thoát: 0
--- grep theo TÊN biến
ban-giao/.gitlab-ci.yml:8:TOKEN
ban-giao/Jenkinsfile:4:TOKEN</div>
<p>Máy quét báo sạch, mà mật khẩu vẫn nằm ở hai tệp. Chuỗi này không khớp luật mặc định nào. "Quét sạch" chỉ có nghĩa là không khớp mẫu nó biết. Cắm máy quét vào pipeline sẽ học kỹ ở khoá <a href="/courses/devsecops">DevSecOps</a>; khoá đó đang soạn.</p>
<p>Nếu giá trị đó từng là thật, xoá dòng là chưa đủ: nó còn trong lịch sử Git. Việc đầu tiên là báo người phụ trách để <strong>đổi (xoay) bí mật</strong>. Xem <a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">Bảo mật web 7.2 — Bí mật lộ trong lịch sử Git</a> và <a href="/courses/git/learn?lessonSlug=git-8-3-go-bi-mat">Git 8.3 — Gỡ bí mật khỏi lịch sử</a>.</p>
<p>Còn chuyện ghim: một nhãn như <code>latest</code> hay <code>node:22</code> là con trỏ, chủ kho có thể trỏ sang nội dung khác. Tháng 03/2025, action phổ biến <code>tj-actions/changed-files</code> bị chèn mã làm lộ bí mật trong log CI (CVE-2025-30066); bài học là ghim theo mã băm (SHA) của đúng bản đã xem. Với ảnh Docker, thứ tương ứng là digest (mã băm của ảnh). Lời giải dưới đây mới ghim dòng <code>node:22</code>, chưa ghim digest.</p>

<h3>Chạy thật trên Jenkins và GitLab của bạn</h3>
<p>Bộ chấm xanh mới là nửa đường. Giờ đưa phần đã sửa vào repo <code>labflow</code> thật, trên một nhánh riêng. <code>labflow</code> của bài 0.1 đã có sẵn script đúng và Jenkinsfile đúng, nên chỉ mang sang tệp CI của GitLab và hồ sơ:</p>
<pre><code class="language-bash">cd labflow
git switch -c moc-0
cp ../ban-giao/.gitlab-ci.yml ../ban-giao/HO-SO-PIPELINE.md .
git add .gitlab-ci.yml HO-SO-PIPELINE.md
git commit -m "moc 0: cong deploy thu va ho so pipeline"
git push -u origin moc-0

git switch -c moc-0-thu-do
<span class="tok-comment"># mở src/dat-phong.mjs, đổi "b.tu &lt; a.den" thành "b.tu &lt;= a.den", lưu</span>
git commit -am "thu: co tinh lam hong de xem pipeline do"
git push -u origin moc-0-thu-do</code></pre>
<p>Trong Jenkins, mở job <code>labflow-test</code> → Configure, đổi Branch Specifier thành <code>*/moc-0</code>, bấm Build Now; sau đó đổi thành <code>*/moc-0-thu-do</code> và build lần nữa.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Jenkins, GitLab Runner và không đẩy lên dịch vụ ngoài) — trên máy bạn, cần thấy:</strong> trên GitLab, nhánh <code>moc-0</code> có <code>test</code> và <code>smoke</code> xanh, <code>deploy-thu</code> chờ bấm, pipeline ở trạng thái blocked và <code>notify</code> chưa chạy; bấm nút thì hai job sau chạy. Nhánh <code>moc-0-thu-do</code> đỏ ngay ở job <code>test</code>, các job sau không chạy. Trên Jenkins, build của <code>moc-0</code> xanh trên <code>agent1</code>; build của nhánh hỏng đỏ ở stage Test và bỏ qua stage Smoke. <strong>Đạt khi:</strong> số pipeline và số build của cả lần xanh lẫn lần đỏ đã nằm trong <code>HO-SO-PIPELINE.md</code> trên nhánh <code>moc-0</code>, đã commit và push.</p></div>
<p>Lúc này bạn đang đứng ở <code>moc-0-thu-do</code>, nhánh sẽ không được gộp. Ghi bằng chứng ở đó thì <code>moc-0</code> không có gì, nên hãy quay về <code>moc-0</code> trước khi mở tệp:</p>
<pre><code class="language-bash">git switch moc-0
<span class="tok-comment"># mở HO-SO-PIPELINE.md, điền dòng "Xanh cuối" và "Đỏ đầu" bằng số pipeline, số build, lưu</span>
git add HO-SO-PIPELINE.md
git commit -m "moc 0: ghi bang chung xanh va do"
git push</code></pre>
<p>Ví dụ cách điền, thay <code>N</code> bằng số thật trên máy bạn: <code>Xanh cuối : nhánh moc-0, GitLab pipeline #N, Jenkins build #N</code> và <code>Đỏ đầu : nhánh moc-0-thu-do, GitLab pipeline #N, Jenkins build #N</code>. Lần push này làm GitLab tạo thêm một pipeline trên <code>moc-0</code>; điều đó bình thường.</p>
<p>Xong thì trả Branch Specifier về <code>*/main</code> và đừng gộp (merge) nhánh <code>moc-0-thu-do</code>.</p>
<div class="callout danger"><p>Đây là project riêng của bạn. Ở công ty, đừng đẩy nhánh "cố tình hỏng" hay đổi cấu hình job dùng chung khi chưa hỏi. Một job đỏ có thể chặn cả đội, và một job có bước deploy thì không phải chỗ để thử.</p></div>

<h3>🛠 Mốc dự án 0: nền CI cho đề tài của bạn</h3>
<p>Ở bài 0.8 bạn đã chọn đề tài cho dự án xuyên suốt. Mốc 0 là dựng được chỗ chạy và chứng minh nó bắt được lỗi, cho <em>đề tài của bạn</em>. LabFlow ở trên là bài mẫu.</p>
<table><thead><tr><th>Đề tài</th><th><code>ci/test.sh</code> gọi gì</th><th><code>ci/smoke.sh</code> kiểm gì</th></tr></thead><tbody>
<tr><td>LabFlow API</td><td>Giữ nguyên <code>node --test …</code> như lời giải, <strong>không</strong> <code>npm ci</code></td><td>Ba route như lời giải</td></tr>
<tr><td>API đồ án SDN302</td><td><code>npm ci</code> rồi lệnh test của dự án; phải commit <code>package-lock.json</code></td><td>Route health và vài route GET cốt lõi</td></tr>
<tr><td>Spring Boot</td><td><code>./mvnw test</code> hoặc <code>./gradlew test</code></td><td>Route health bạn khai và một route GET. Trong một bước thử, chạy <code>java -version</code> trên agent; GitLab thì chọn ảnh có JDK, ghim tag</td></tr>
<tr><td>Web Next.js</td><td><code>npm ci</code>, test, rồi build</td><td>Trang chủ và một trang quan trọng trả 200</td></tr>
<tr><td>React Native (MMA301)</td><td>lint (soát lỗi viết mã), typecheck (kiểm kiểu), test</td><td>Không có máy chủ để gọi: ghi trong hồ sơ vì sao bỏ smoke</td></tr>
<tr><td>Đề tài tự chọn</td><td>Lệnh test bạn đã đăng ký</td><td>Thứ nhỏ nhất chứng minh bản build chạy được</td></tr>
</tbody></table>
<p><code>npm ci</code> cài đúng các phiên bản ghi trong <code>package-lock.json</code>, nên không có tệp đó thì nó dừng với lỗi. Đồ án chưa có thì chạy <code>npm install</code> một lần rồi commit tệp <code>package-lock.json</code> (áp dụng cho mọi dòng dùng <code>npm ci</code>). LabFlow của bài 0.1 không có dependency (thư viện phụ thuộc) và không có tệp khoá, nên không dùng lệnh này.</p>
<p><strong>Đừng chép nguyên <code>ci/smoke.sh</code> mẫu.</strong> Nó tự bật app bằng <code>node src/server.mjs</code> rồi chờ <code>/health</code>. Đổi dòng bật app, cổng và đường dẫn chờ theo đề tài (ví dụ build rồi <code>npm start</code> với Next.js; chạy tệp jar bằng <code>java -jar</code> với Spring Boot, chờ đủ lâu cho app lên). Các chỗ cần nhìn trong script (phần Next.js và Spring Boot chưa chạy trong bài):</p>
<table><thead><tr><th>Chỗ trong script mẫu</th><th>Next.js</th><th>Spring Boot</th></tr></thead><tbody>
<tr><td>Dòng bật app <code>node src/server.mjs &amp;</code></td><td><code>npm run build</code>, sau đó <code>npm start</code> chạy nền</td><td>Đóng gói jar (<code>./mvnw package</code> hoặc <code>./gradlew bootJar</code>), sau đó <code>java -jar</code> tệp jar chạy nền</td></tr>
<tr><td>Cổng <code>PORT</code>, mặc định 3000</td><td><code>next start</code> đọc <code>PORT</code></td><td>Mặc định 8080; đặt bằng <code>SERVER_PORT</code> hoặc <code>--server.port</code></td></tr>
<tr><td>Đường dẫn chờ <code>/health</code></td><td><code>/</code> hoặc route health bạn viết</td><td>Route health bạn khai (có Actuator thì thường là <code>/actuator/health</code>)</td></tr>
<tr><td>Thời gian chờ <code>--retry 20 --retry-delay 1</code></td><td>Build xong rồi mới bắt đầu chờ</td><td>Tăng số lần thử, ví dụ <code>--retry 60</code></td></tr>
<tr><td>Danh sách đường dẫn trong vòng <code>for</code></td><td>Trang chủ và một trang quan trọng</td><td>Route health và một route GET</td></tr>
</tbody></table>
<p>Nếu test cần cơ sở dữ liệu, mốc này chỉ chạy phần test không cần nó và ghi rõ phần còn lại vào dòng "Chưa biết".</p>
<p><strong>Nộp:</strong></p>
<ol>
<li>Link repo, gồm <code>ci/test.sh</code>, <code>ci/smoke.sh</code> (hoặc lý do bỏ), <code>Jenkinsfile</code>, <code>.gitlab-ci.yml</code>, <code>HO-SO-PIPELINE.md</code>.</li>
<li>Một tệp <code>DE-TAI.md</code> ba dòng: tên đề tài, kho mã, lệnh test.</li>
<li>Bốn bằng chứng: một lần xanh và một lần đỏ trên Jenkins, một lần xanh và một lần đỏ trên GitLab. Ảnh chụp màn hình phải che token và địa chỉ nội bộ.</li>
</ol>
<div class="callout ok"><p><strong>Đạt khi:</strong> làm hỏng một test thì cả hai nền đều đỏ; hoàn tác thì cả hai xanh; build Jenkins chạy trên <code>agent1</code>, job GitLab chạy trên runner của bạn; và một bạn khác chỉ đọc <code>HO-SO-PIPELINE.md</code> trả lời được "nó làm gì, cần bí mật tên gì, đỏ thì xem ở đâu".</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Tệp CI và script nằm trong kho mã, đổi qua merge request (yêu cầu gộp nhánh) và có người soát. Người soát hay hỏi: "dòng này hỏng thì pipeline có đỏ không?".</li>
<li>Pipeline mới hoặc vừa sửa được thử cho đỏ một lần trên nhánh riêng trước khi tin.</li>
<li>Bí mật nằm trong kho credentials (thông tin đăng nhập được cất giữ) của Jenkins hoặc biến CI/CD của GitLab, theo đội; chương 4 và bài 7.4 đi sâu.</li>
<li>Runner hoặc agent cho production (môi trường thật) tách riêng, deploy production có người duyệt.</li>
<li>Intern hay được giao đúng kiểu lab này: "pipeline này xanh mà lên staging (môi trường chạy thử) lại lỗi, em xem giúp".</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1 (intern/fresher). "Làm sao em biết pipeline của em thật sự bắt được lỗi?"</strong></p>
<p>Trả lời mẫu: em cố ý làm hỏng một test trên nhánh riêng và xác nhận pipeline đỏ đúng bước, rồi hoàn tác. Đào sâu: "vì sao nhìn xanh chưa đủ?" Vì xanh chỉ nói mã thoát là 0; <code>|| true</code> hay thiếu <code>set -e</code> cũng cho ra 0. Lỗi hay gặp: "em xem log thấy có chạy test".</p>
<p><strong>2 (intern/fresher). "Đặt <code>when: manual</code> cho job deploy là đủ chặn chưa?"</strong></p>
<p>Trả lời mẫu: chưa chắc. Khai ngoài <code>rules</code> thì mặc định <code>allow_failure: true</code>, các stage sau vẫn chạy; muốn dừng chờ thì đặt <code>false</code>. Đào sâu: "ai bấm được nút đó?" Người có quyền chạy job trên nhánh đó; muốn giới hạn chặt hơn cần environment được bảo vệ, thuộc gói trả phí. Lỗi hay gặp: coi nút bấm là quy trình duyệt.</p>
<p><strong>3 (1–2 năm). "Máy quét bí mật báo sạch. Em kết luận gì?"</strong></p>
<p>Trả lời mẫu: chỉ kết luận không khớp luật đang bật. Vẫn phải soát biến có tên nhạy cảm, soát lịch sử, và có quy trình đổi bí mật. Đào sâu: "phát hiện đã lộ thì làm gì trước?" Đổi bí mật trước, dọn lịch sử sau. Lỗi hay gặp: "xoá dòng đó rồi commit là xong".</p>
<p><strong>4 (3 năm trở lên). "Nhận một pipeline kế thừa luôn xanh, bạn kiểm gì và theo thứ tự nào?"</strong></p>
<p>Trả lời mẫu: đọc lệnh và đích deploy trước; thử làm đỏ trên nhánh không deploy; kiểm bước nuốt lỗi, báo cáo test, quyền và bí mật; sửa từng thay đổi nhỏ, mỗi cái có bằng chứng. Đào sâu: "sửa xong mà cả loạt job đỏ thì sao?" Đó là lỗi cũ lộ ra; thống nhất với đội thời hạn sửa, không bật lại <code>|| true</code> trong im lặng. Lỗi hay gặp: đề xuất viết lại hết hoặc đổi công cụ ngay.</p>

<h3>cuongthai.com: khi nào một script vẫn đủ</h3>
<p>Phần web của cuongthai.com deploy bằng script <code>deploy-nha.sh</code> chạy tay; với phần đó GitHub Actions chỉ lint và typecheck. Ở đó "chờ người bấm" đã có sẵn: người chạy script chính là nút bấm. Với một người và một VPS (máy chủ ảo thuê), không cần thêm Jenkins chỉ để có nút đó. Thứ đáng mang từ lab này về là thói quen: làm hỏng thử để biết chốt kiểm có kêu không.</p>
<p>Một chuyện thật để nhớ về khoá chạy chồng. Ngày 19–20/08/2026, lúc phát hành app desktop, nhiều phiên làm việc cùng bấm phát hành; một phiên bản bị dựng hai lượt chồng lên cùng một bản phát hành. <code>concurrency:</code> của GitHub Actions chỉ xếp hàng chứ không chặn việc trùng. Cách sửa là một script phát hành duy nhất tự kiểm trước và sau, kèm một chốt trong workflow. Nếu đội bạn dùng <code>resource_group</code>, hãy nhớ nó cũng thuộc loại "xếp hàng".</p>

<h3>🚀 Thử thách thêm</h3>
<ol>
<li><strong>Lừa bộ chấm rồi vá nó.</strong> Bỏ route <code>/api/trung</code> khỏi vòng lặp trong <code>smoke.sh</code> đã sửa: tiêu chí 2 vẫn được 2/2 (đã thử trên máy soạn). Thêm vào <code>02-cham.mjs</code> một máy chủ giả thứ hai chỉ thiếu đúng <code>/api/trung</code>.</li>
<li><strong>Cái bẫy ống lệnh.</strong> Đổi dòng test thành <code>node --test ... | tee log.txt</code> và bỏ <code>pipefail</code>. Đoán điểm tiêu chí 1 rồi chạy.</li>
<li><strong>DAG (đồ thị phụ thuộc giữa các job, không vòng).</strong> Thêm một job <code>lint</code> và dùng <code>needs</code> (job chạy ngay khi job nó cần xong) cho <code>smoke</code>. Nói được khi nào việc đó không làm pipeline nhanh hơn.</li>
</ol>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p><code>ci/test.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

# GitHub Actions: GITHUB_SHA | GitLab CI: CI_COMMIT_SHA | Jenkins (git): GIT_COMMIT
sha="&#36;{GITHUB_SHA:-&#36;{CI_COMMIT_SHA:-&#36;{GIT_COMMIT:-local}}}"
echo "== test LabFlow @ &#36;{sha:0:7} =="
node --test --test-reporter=dot test/dat-phong.test.mjs
echo "== xong =="</code></pre>
<p><code>ci/smoke.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dùng: ci/smoke.sh [BASE_URL]. Không đưa BASE_URL thì tự bật app rồi tự tắt.
set -euo pipefail
cd "$(dirname "$0")/.."

base="&#36;{1:-}"
if [ -z "$base" ]; then
  port="&#36;{PORT:-3000}"
  PORT="$port" node src/server.mjs &amp;
  pid=$!
  trap 'kill "$pid" 2&gt;/dev/null || true' EXIT
  base="http://127.0.0.1:$port"
  curl -fsS --retry 20 --retry-delay 1 --retry-connrefused -o /dev/null "$base/health"
fi

hong=0
for duong in /health /api/phong "/api/trung?phong=A1&amp;tu=8&amp;den=10"; do
  ma="$(curl -s -o /dev/null -w '%{http_code}' --max-time 5 "$base$duong" || true)"
  echo "$ma $duong"
  [ "$ma" = 200 ] || hong=1
done

if [ "$hong" -ne 0 ]; then
  echo "SMOKE HONG"
  exit 1
fi
echo "SMOKE OK"</code></pre>
<p><code>.gitlab-ci.yml</code>:</p>
<pre><code class="language-yaml">stages: [test, smoke, deploy, notify]

default:
  image: node:22
  tags: [jgc-lab]

test:
  stage: test
  script:
    - ./ci/test.sh

smoke:
  stage: smoke
  script:
    - ./ci/smoke.sh

deploy-thu:
  stage: deploy
  script:
    - echo "deploy gia lap"
  when: manual
  allow_failure: false
  resource_group: staging

notify:
  stage: notify
  script:
    - echo "da deploy"</code></pre>
<p><code>Jenkinsfile</code> (chưa chạy trên Jenkins trong bài):</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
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
  }
}</code></pre>
<p><code>HO-SO-PIPELINE.md</code>:</p>
<pre><code class="language-text">Job / pipeline    : labflow (Jenkinsfile + .gitlab-ci.yml)
Loại              : Jenkinsfile và .gitlab-ci.yml trong Git
Ai chạy nó        : GitLab: push; Jenkins: bấm tay (lab không nhận webhook)
Máy chạy          : Jenkins label linux (Node 22, Git, curl); GitLab tag jgc-lab
Bí mật cần        : không có (DEPLOY_TOKEN khai thừa, đã gỡ)
Đụng tới          : không đụng máy ngoài; deploy-thu chỉ in một dòng
Xanh cuối         : chưa chạy trên máy chủ CI thật
Đỏ đầu            : chưa có
Chưa biết         : DEPLOY_TOKEN từng dùng ở đâu? hỏi người bàn giao
Chạy lại an toàn? : có, vì chưa có bước deploy thật</code></pre>
<p>Quyền chạy, đứng trong <code>ban-giao</code>:</p>
<pre><code class="language-bash">chmod +x ci/test.sh ci/smoke.sh
git add .
git update-index --chmod=+x ci/test.sh ci/smoke.sh
git ls-files -s ci</code></pre>
<p>Chấm bản đã sửa, và chạy lại phép làm hỏng:</p>
<div class="out">== chấm: da-sua
✓ 1. test hỏng thì ci/test.sh phải đỏ (2/2)
     mã lành=0, mã hỏng=1
✓ 2. ci/smoke.sh bắt được bản build cũ (2/2)
     mã bản cũ=1, mã bản thật=0
✓ 3. Git ghi quyền chạy cho ci/*.sh (1/1)
     ci/smoke.sh=100755, ci/test.sh=100755
✓ 4. runner tag jgc-lab nhận được mọi job (1/1)
     mọi job khớp
✓ 5. deploy phải chờ bấm, và không chạy chồng (1/1)
     chặn chờ bấm=true, resource_group=true
✓ 6. Jenkinsfile: đòi label linux, không nuốt lỗi (1/1)
     label linux=true, có "|| true"=false
✓ 7. ảnh được ghim, không có bí mật viết thẳng (1/1)
     ảnh trôi=[], tên biến lộ=[]
✓ 8. HO-SO-PIPELINE.md đủ dòng, không chép bí mật (1/1)
     thiếu 0 dòng, chép bí mật=false
ĐIỂM: 10/10</div>
<div class="out">--- ci/test.sh trên mã đã bị làm hỏng
== test LabFlow @ local ==
.X
✖ lịch nối đuôi nhau thì không trùng (0.51675ms)
mã thoát: 1
--- shellcheck ci/test.sh</div>
<p>Lần này không còn <code>== xong ==</code> sau test hỏng, và mã thoát là 1. shellcheck không còn dòng cảnh báo nào.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<p>Chỉ có 20 phút thì làm bốn phép thử này, mỗi lần đoán trước khi chạy.</p>
<p>Các bước tính trên <strong>bản bàn giao gốc</strong>. Nếu bạn đã làm lab, <code>ban-giao</code> đã được sửa: <code>mkdir ban-giao</code> sẽ báo thư mục đã tồn tại và điểm không ra như dưới. Hãy dựng lại bản gốc trong một thư mục mới: đứng trong <code>jgc-lab</code>, đổi tên bản đã sửa trước, rồi làm lại toàn bộ mục "Mã khởi đầu" (chép mã, bốn tệp, tạo kho Git):</p>
<pre><code class="language-bash">mv ban-giao ban-giao-da-sua</code></pre>
<p>Giữ nguyên thay đổi của các bước trước khi sang bước sau: điểm và kết quả được cộng dồn.</p>
<div class="callout ok"><ol>
<li>Dựng <code>ban-giao</code> bản gốc, thêm đúng một dòng <code>set -e</code> trước lệnh <code>cd</code> của <code>ci/test.sh</code>, chạy <code>bash 01-trieu-chung.sh ban-giao</code>.</li>
<li>Sửa tag <code>jgc_lab</code> thành <code>jgc-lab</code>, chạy <code>node 02-cham.mjs ban-giao</code>.</li>
<li>Thêm <code>allow_failure: false</code> vào <code>deploy-thu</code>, chạy <code>node 03-cong-deploy.mjs ban-giao/.gitlab-ci.yml</code>, rồi chấm lại.</li>
<li>Chạy <code>bash 04-gitleaks.sh ban-giao</code>, sau đó viết hai dòng: máy quét nói gì, bạn thấy gì.</li>
</ol><p><strong>Đạt khi:</strong> bước 1 in <code>mã thoát: 1</code> và không còn <code>== xong ==</code>; bước 2 in <code>ĐIỂM: 3/10</code>; bước 3 <code>notify</code> thành "CHƯA chạy" nhưng tiêu chí 5 vẫn 0 vì <code>resource_group=false</code>; bước 4 gitleaks báo <code>no leaks found</code> (bản khác của gitleaks có thể khác) còn <code>grep</code> chỉ ra hai tệp.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid"><div class="kv"><span class="k">Exit code (mã thoát)</span><span class="v">Con số lệnh trả về; 0 là thành công, nền CI dựa vào nó.</span></div><div class="kv"><span class="k">False green (xanh giả)</span><span class="v">Pipeline báo thành công dù có thứ đã hỏng.</span></div><div class="kv"><span class="k">Smoke test (kiểm khói)</span><span class="v">Gọi vài đường dẫn cốt lõi để bắt hỏng rõ ràng.</span></div><div class="kv"><span class="k">Manual job (job bấm tay)</span><span class="v">Job chờ người bấm mới chạy.</span></div><div class="kv"><span class="k">resource_group (nhóm tài nguyên)</span><span class="v">Các job cùng nhóm trong một project chạy lần lượt.</span></div><div class="kv"><span class="k">Rubric (bảng tiêu chí chấm)</span><span class="v">Danh sách điều phải đạt và số điểm của mỗi điều.</span></div><div class="kv"><span class="k">Rotate (xoay bí mật)</span><span class="v">Huỷ bí mật cũ, cấp bí mật mới.</span></div></div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Pipeline chỉ đáng tin sau khi bạn đã thấy nó đỏ đúng chỗ.</li>
<li>Script CI cần <code>set -euo pipefail</code> và không nuốt lỗi bằng <code>|| true</code>.</li>
<li>Smoke test phải gọi cả route có thể mất, không chỉ <code>/health</code>.</li>
<li>Tag, label, quyền tệp trong Git là ba lý do rất cơ bản khiến job chờ hoặc hỏng.</li>
<li>Nút bấm tay không tự chặn pipeline, và máy quét báo sạch không có nghĩa là không có bí mật.</li>
<li>Mốc 0 xong khi cả Jenkins lẫn GitLab đều đỏ được và xanh lại được trên đề tài của bạn.</li>
</ul>

<h3>Nguồn và đọc thêm</h3>
<a class="link-card" href="https://docs.gitlab.com/ci/jobs/job_control/" target="_blank" rel="noopener">
  <span class="lc-ico">🦊</span>
  <span class="lc-body"><span class="lc-title">GitLab — Control how jobs run</span><span class="lc-sub">Job bấm tay, allow_failure và trạng thái blocked.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/resource_groups/" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">GitLab — Resource groups</span><span class="lc-sub">Cho các job deploy chạy lần lượt.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/yaml/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">GitLab CI/CD YAML syntax</span><span class="lc-sub">Tra mọi khoá đã dùng trong lab.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/syntax/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline Syntax</span><span class="lc-sub">agent, label, environment, stages.</span></span>
</a>
<a class="link-card" href="https://shellcheck.net/" target="_blank" rel="noopener">
  <span class="lc-ico">🐚</span>
  <span class="lc-body"><span class="lc-title">ShellCheck</span><span class="lc-sub">Công cụ soát script shell.</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">gitleaks</span><span class="lc-sub">Máy quét tìm gì và cách thêm luật.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Advisory CVE-2025-30066</span><span class="lc-sub">Sự cố tj-actions/changed-files.</span></span>
</a>
</div>
`,
    },
    {
      title: "0.3 — Chapter 0 quiz|||0.3 — Kiểm tra Chương 0",
      slug: "jgc-0-3-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống về hàng đợi và label của Jenkins, needs của GitLab, xanh giả trong shell, nhận pipeline lạ, tag runner, host key của agent, cổng deploy bấm tay và máy quét bí mật.",
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Quiz 0.3</span>
<h2>You are ready when you can predict what a pipeline will do before you run it</h2>
<p class="lead">Eight questions on the four lessons of Section 0, in lesson order. Most are small situations an intern can meet in the first week: a build that waits, a job that stays pending, a green result that proves nothing.</p>
<div class="callout ok"><p>You have 12 minutes. Aim for 7 out of 8. Answer first without opening the lessons. Then read every explanation, including the ones for questions you got right.</p></div>
<h3>Self-check before you start</h3>
<ul>
<li>I can say why a Jenkins build is waiting, using nodes, labels and executors (build slots).</li>
<li>I can work out when each GitLab job starts, with <code>stages</code> alone and with <code>needs</code>.</li>
<li>I can tell whether a shell step turns red when a command inside it fails.</li>
<li>I can inspect an unfamiliar job, and decide whether it is safe to run, before pressing anything.</li>
<li>I can match job tags against runner tags, and list what survives when the lab containers are recreated.</li>
<li>I can say what a manual job, a smoke test (a quick call to the core routes) and a secret scanner do <em>not</em> guarantee.</li>
</ul>
<h3>Review the thread of the section</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">0.8</span><span class="lz-t">Three platforms</span><span class="lz-d">Who coordinates and who runs: controller, agent, runner. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-8-bat-dau-tai-day">Start here (1/2)</a>.</span></div>
<div class="lz-step"><span class="lz-k">0.9</span><span class="lz-t">Inherited pipeline</span><span class="lz-d">Read first, run later. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-9-bat-dau-khi-khong-co">Start here (2/2)</a>.</span></div>
<div class="lz-step"><span class="lz-k">0.1</span><span class="lz-t">The lab</span><span class="lz-d">Jenkins, agent, GitLab Runner, and what must be kept. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">Lab setup</a>.</span></div>
<div class="lz-step"><span class="lz-k">0.2</span><span class="lz-t">Proof</span><span class="lz-d">Make the pipeline fail on purpose, then fix it. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-2-lab">Lab 0</a>.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "it is green, so it worked".</strong> This is the habit that costs the most points here and at work. Green, "online" and "no leaks found" each answer one narrow question. Before choosing, ask what exactly was checked, and what was never checked.</p></div>
<p>For cuongthai.com (one VPS, Docker Compose and a deploy script run by hand), none of this requires installing Jenkins. The habit still applies: break something on purpose and see whether your check complains.</p>
<a class="link-card" href="https://docs.gitlab.com/ci/yaml/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">GitLab CI/CD YAML syntax</span><span class="lc-sub">Look up stages, needs, tags, when and allow_failure after the quiz.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/syntax/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline Syntax</span><span class="lc-sub">Look up agent, label and the declarative structure.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Mục 0 · Kiểm tra 0.3</span>
<h2>Bạn đã sẵn sàng khi đoán được pipeline sẽ làm gì trước khi bấm chạy</h2>
<p class="lead">Tám câu về bốn bài của Mục 0, theo thứ tự bài. Đa số là tình huống nhỏ mà intern (thực tập sinh) có thể gặp ngay tuần đầu: build đứng chờ, job mãi pending (chờ máy nhận), kết quả xanh mà không chứng minh được gì.</p>
<div class="callout ok"><p>Bạn có 12 phút. Hãy nhắm 7/8. Trả lời trước, chưa mở lại bài. Sau đó đọc hết phần giải thích, kể cả câu đã làm đúng.</p></div>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi giải thích được vì sao một build Jenkins đang chờ, dựa vào node (máy), label (nhãn) và executor (suất chạy).</li>
<li>Tôi tính được mỗi job GitLab bắt đầu lúc nào, khi chỉ có <code>stages</code> (các chặng) và khi có <code>needs</code> (phụ thuộc giữa các job).</li>
<li>Tôi biết một bước shell có đỏ hay không khi một lệnh bên trong nó hỏng.</li>
<li>Tôi soát được một job lạ, và quyết định có an toàn để chạy không, trước khi bấm bất cứ nút nào.</li>
<li>Tôi ghép được tag (thẻ) của job với tag của runner (chương trình chạy job), và kể được thứ gì còn lại khi container của lab bị tạo lại.</li>
<li>Tôi nói được job bấm tay, smoke test (gọi nhanh các đường dẫn cốt lõi) và máy quét bí mật <em>không</em> bảo đảm điều gì.</li>
</ul>
<h3>Ôn lại mạch của mục</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">0.8</span><span class="lz-t">Ba nền</span><span class="lz-d">Ai điều phối, ai chạy: controller, agent, runner. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-8-bat-dau-tai-day">Bắt đầu tại đây (1/2)</a>.</span></div>
<div class="lz-step"><span class="lz-k">0.9</span><span class="lz-t">Nhận pipeline lạ</span><span class="lz-d">Đọc trước, chạy sau. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-9-bat-dau-khi-khong-co">Bắt đầu tại đây (2/2)</a>.</span></div>
<div class="lz-step"><span class="lz-k">0.1</span><span class="lz-t">Dựng lab</span><span class="lz-d">Jenkins, agent, GitLab Runner, và thứ gì phải giữ. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">Dựng lab</a>.</span></div>
<div class="lz-step"><span class="lz-k">0.2</span><span class="lz-t">Chứng minh</span><span class="lz-d">Cố ý làm cho pipeline đỏ, rồi sửa. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-2-lab">Lab chương 0</a>.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "xanh rồi nên chắc là được".</strong> Đây là thói quen làm mất điểm nhiều nhất, cả ở đây lẫn khi đi làm. "Xanh", "online" và "no leaks found" (không thấy rò rỉ) mỗi thứ chỉ trả lời một câu hỏi hẹp. Trước khi chọn, hãy hỏi: chính xác cái gì đã được kiểm, và cái gì chưa hề được kiểm.</p></div>
<p>Với cuongthai.com (một VPS, Docker Compose và script deploy chạy tay), những câu này không có nghĩa là phải cài Jenkins. Thói quen thì vẫn dùng được: cố ý làm hỏng một thứ rồi xem chốt kiểm của bạn có kêu không.</p>
<a class="link-card" href="https://docs.gitlab.com/ci/yaml/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">GitLab CI/CD YAML syntax</span><span class="lc-sub">Làm xong thì tra lại stages, needs, tags, when và allow_failure.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/syntax/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline Syntax</span><span class="lc-sub">Tra lại agent, label và khung declarative.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "Jenkins has three nodes. Built-in node: 0 executors. agent-a: label linux, 1 executor, busy. agent-b: label windows, 2 executors, both free. A new build asks for agent { label 'linux' }. What happens?|||Jenkins có ba node (máy). Built-in node: 0 executor (suất chạy). agent-a: label (nhãn) linux, 1 executor, đang bận. agent-b: label windows, 2 executor, đều rảnh. Một build mới đòi agent { label 'linux' }. Chuyện gì xảy ra?",
            "options": [
              "It runs on agent-b, because that node has free executors|||Nó chạy trên agent-b, vì máy đó còn executor trống",
              "It runs on the built-in node, because the controller is the fallback|||Nó chạy trên built-in node, vì controller là chỗ dự phòng",
              "It waits in the queue until a node labelled linux has a free executor|||Nó chờ trong hàng đợi tới khi một node nhãn linux còn executor trống",
              "It fails immediately, because no linux executor is free right now|||Nó hỏng ngay, vì lúc này không còn executor linux nào trống"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "A label limits which nodes may take the build. The only linux node is busy, so the build waits. Free executors on agent-b do not help: the label does not match. It is waiting, not failing. The built-in node has 0 executors.|||Label giới hạn máy nào được nhận build. Máy linux duy nhất đang bận nên build chờ. Executor trống trên agent-b không giúp gì vì không khớp nhãn. Đây là chờ, chưa phải hỏng. Built-in node có 0 executor nên cũng không nhận."
          },
          {
            "question": "stages: [test, build]. test-api takes 2 min, test-web 8 min. build-api (3 min) has needs: [test-api]. build-web (1 min) has no needs. Runners are always free and all jobs succeed. Which is right?|||stages: [test, build]. test-api mất 2 phút, test-web 8 phút. build-api (3 phút) có needs: [test-api]. build-web (1 phút) không có needs. Luôn đủ runner rảnh và mọi job đều thành công. Câu nào đúng?",
            "options": [
              "build-api starts at minute 2; the pipeline ends at minute 9|||build-api bắt đầu ở phút 2; pipeline xong ở phút 9",
              "build-api starts at minute 8; the pipeline ends at minute 11|||build-api bắt đầu ở phút 8; pipeline xong ở phút 11",
              "build-api starts at minute 2; the pipeline ends at minute 5|||build-api bắt đầu ở phút 2; pipeline xong ở phút 5",
              "build-api starts at minute 0; the pipeline ends at minute 8|||build-api bắt đầu ở phút 0; pipeline xong ở phút 8"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "needs lets build-api start as soon as test-api finishes (minute 2, done at 5). build-web has no needs, so it waits for the whole test stage (minute 8) and ends at 9. Minute 5 is tempting, but it is only when build-api ends, not the pipeline.|||needs cho build-api chạy ngay khi test-api xong (phút 2, xong phút 5). build-web không có needs nên chờ cả stage test (phút 8) và xong ở phút 9. Đáp án \"phút 5\" dễ chọn nhầm: đó chỉ là lúc build-api xong, không phải cả pipeline."
          },
          {
            "question": "A Jenkinsfile step is: sh './ci/check.sh'. The file has execute permission and three lines: #!/bin/sh, then npm test, then echo \"report done\". The test fails. What does Jenkins show for this step?|||Jenkinsfile có bước: sh './ci/check.sh'. Tệp đã có quyền chạy và gồm ba dòng: #!/bin/sh, rồi npm test, rồi echo \"report done\". Test hỏng. Bước này hiện gì trên Jenkins?",
            "options": [
              "Red, because Jenkins runs sh steps with -e and the script inherits it|||Đỏ, vì Jenkins chạy bước sh với -e và script thừa hưởng cờ đó",
              "Red, because Jenkins reads the test error in the console log|||Đỏ, vì Jenkins đọc thấy lỗi test trong log",
              "It stays waiting, because the shebang line removes the exit code|||Đứng chờ mãi, vì dòng shebang làm mất mã thoát",
              "Green, because the script returns the exit code of its last command|||Xanh, vì script trả về mã thoát của lệnh cuối cùng"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "The file runs in a new shell, which does not inherit -e from the outer one. It keeps going after the failed test, echo succeeds, and the exit code is 0. Expecting -e to be inherited is the trap. Fix: write set -eu at the top of the script. Jenkins judges by exit code, not by log text.|||Tệp chạy trong một shell mới, không thừa hưởng -e của shell ngoài. Test hỏng nó vẫn đi tiếp, echo thành công, mã thoát là 0. Tưởng cờ -e được thừa hưởng là cái bẫy. Cách sửa: viết set -eu ở đầu script. Jenkins xét mã thoát, không đọc chữ trong log."
          },
          {
            "question": "Your first week. A deploy job you did not write is red. The log shows: a database migration (schema change) succeeded, docker push succeeded, then scp to a server failed. A teammate says \"just press Build Now\". What do you do first?|||Tuần đầu thực tập. Một job deploy bạn không viết đang đỏ. Log cho thấy: migration (lệnh đổi cấu trúc cơ sở dữ liệu) chạy xong, docker push (đẩy ảnh) xong, rồi scp (chép tệp sang máy khác) hỏng. Bạn cùng đội bảo \"bấm Build Now là được\". Bạn làm gì trước?",
            "options": [
              "Press Build Now once, to see whether the error repeats|||Bấm Build Now một lần, xem lỗi có lặp lại không",
              "Do not rerun yet: note what the job already changed and ask its owner|||Chưa chạy lại: ghi những gì job đã đổi rồi hỏi người phụ trách",
              "Delete the migration step in the job configuration, then rerun|||Xoá bước migration trong cấu hình job rồi chạy lại",
              "Add \"|| true\" after scp, so that the job can turn green|||Thêm \"|| true\" sau scp để job xanh được"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "A red job may already have changed real things. Rerunning repeats the migration and the push, and you do not yet know that is safe. Editing a shared job you do not understand is riskier still. \"|| true\" only hides the failure.|||Job đỏ vẫn có thể đã đổi thứ thật. Chạy lại là làm lại migration và đẩy ảnh, mà bạn chưa biết có an toàn không. Sửa một job dùng chung khi chưa hiểu còn rủi ro hơn. \"|| true\" chỉ giấu lỗi đi."
          },
          {
            "question": "Your GitLab runner is online with tags jgc-lab and docker, and \"Run untagged jobs\" is off. Jobs: lint [jgc-lab]; train [jgc-lab, gpu]; docs (no tags); pack [docker]. Which jobs can this runner take?|||Runner GitLab của bạn đang online, có tag (thẻ) jgc-lab và docker, và \"Run untagged jobs\" (nhận job không tag) đang tắt. Các job: lint [jgc-lab]; train [jgc-lab, gpu]; docs (không tag); pack [docker]. Runner này nhận được job nào?",
            "options": [
              "lint and pack|||lint và pack",
              "lint, train and pack|||lint, train và pack",
              "lint, docs and pack|||lint, docs và pack",
              "Only lint, because jgc-lab is the first tag|||Chỉ lint, vì jgc-lab là tag đầu tiên"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "The runner must have every tag the job asks for. lint and pack qualify. train also needs gpu, which is missing: sharing one tag is not enough. docs has no tags and untagged jobs are off. Tag order does not matter.|||Runner phải có đủ MỌI tag mà job đòi. lint và pack đạt. train còn đòi gpu mà runner không có: trùng một tag là chưa đủ. docs không có tag trong khi runner không nhận job không tag. Thứ tự tag không quan trọng."
          },
          {
            "question": "In the lab you ran docker compose down, then up -d. Your account, jobs and runner registration are still there, but agent1 is offline and its log reports a host key problem. What is the right fix?|||Trong lab, bạn chạy docker compose down rồi up -d. Tài khoản, job và đăng ký runner còn nguyên, nhưng agent1 offline và log báo lỗi host key (khoá nhận dạng máy SSH). Sửa thế nào cho đúng?",
            "options": [
              "Run docker compose down -v, then set the whole lab up again|||Chạy docker compose down -v rồi dựng lại cả lab",
              "Turn host key verification off for this node, so it always connects|||Tắt kiểm tra host key cho node này để lúc nào cũng nối được",
              "Copy the new host key from the agent container into the agent1 settings|||Lấy host key mới trong container agent và dán vào cấu hình node agent1",
              "Give the built-in node one executor again and keep building there|||Cho built-in node một executor trở lại và build luôn ở đó"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "The recreated agent container generated a new host key, while Jenkins still holds the old one. Paste the new key into the node. Turning verification off \"works\" but removes the check that you reached the right machine. down -v would also delete your data volumes.|||Container agent được tạo lại đã sinh host key mới, còn Jenkins vẫn giữ khoá cũ. Dán khoá mới vào node là xong. Tắt kiểm tra thì \"chạy được\" nhưng mất luôn phép thử mình nối đúng máy. down -v còn xoá cả volume (ổ dữ liệu)."
          },
          {
            "question": "stages: [build, deploy, report]. The job deploy-staging has when: manual, written outside rules, with no allow_failure line. report echoes \"deployed\". build succeeds and nobody presses the button. What happens?|||stages: [build, deploy, report]. Job deploy-staging có when: manual (chờ bấm tay), viết ngoài rules, không có dòng allow_failure. Job report in \"da deploy xong\". build thành công và không ai bấm nút. Chuyện gì xảy ra?",
            "options": [
              "The pipeline is blocked, so report waits for someone to press the button|||Pipeline bị chặn, nên report chờ tới khi có người bấm nút",
              "report runs and prints its message, although nothing was deployed|||report vẫn chạy và in thông báo, dù chưa deploy gì cả",
              "deploy-staging runs by itself after a default waiting time|||deploy-staging tự chạy sau một khoảng chờ mặc định",
              "The pipeline turns red, because a required job was not run|||Pipeline chuyển đỏ, vì một job bắt buộc chưa được chạy"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "Outside rules, a manual job defaults to allow_failure: true, so later stages do not wait for it. A blocked pipeline needs allow_failure: false. Add resource_group too if two deployments must not run at once.|||Viết ngoài rules thì job manual mặc định allow_failure: true (được phép hỏng), nên các stage sau không chờ. Muốn pipeline bị chặn để chờ thì phải đặt allow_failure: false. Nếu không cho hai lượt deploy chạy chồng thì thêm resource_group."
          },
          {
            "question": ".gitlab-ci.yml contains DB_PASSWORD: \"labflow123\" under variables. A gitleaks scan with its default rules prints \"no leaks found\". What is the correct conclusion?|||.gitlab-ci.yml có DB_PASSWORD: \"labflow123\" ở mục variables. Quét bằng gitleaks (máy quét bí mật) với luật mặc định thì in \"no leaks found\" (không thấy rò rỉ). Kết luận nào đúng?",
            "options": [
              "The value is not a secret, otherwise the scanner would have reported it|||Giá trị đó không phải bí mật, nếu không thì máy quét đã báo rồi",
              "The file is safe enough, as long as the project always stays private|||Tệp này đủ an toàn, miễn là project luôn được để ở chế độ riêng tư",
              "Delete the line in a new commit, and the problem is then fully solved|||Xoá dòng đó bằng một commit mới thì vấn đề được giải quyết xong hẳn",
              "No rule matched, nothing more: remove it, and change it if it was real|||Chỉ là không khớp luật nào: vẫn gỡ ra, và đổi nếu là mật khẩu thật"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "A scanner finds the patterns it knows. A weak password written in the file is still exposed to everyone who can read the repository. Deleting the line is not enough because the value stays in Git history, so a real password must be changed.|||Máy quét chỉ tìm được mẫu nó biết. Mật khẩu yếu viết thẳng trong tệp vẫn lộ với mọi người đọc được kho mã. Xoá dòng là chưa đủ vì giá trị còn trong lịch sử Git, nên mật khẩu thật phải được đổi."
          }
        ]
      },
    },
  ],
};
