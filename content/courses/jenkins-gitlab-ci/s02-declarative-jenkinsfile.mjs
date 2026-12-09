/**
 * jenkins-gitlab-ci — Chapter 2 — Declarative Jenkinsfile / Chương 2 — Jenkinsfile declarative
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-jenkins-gitlab-ci/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-08T11:54. GIỮ slug + title chương (seeder neo bằng chúng).
 */
import { SL } from './_slides.mjs';
export default {
  title: "Chapter 2 — Declarative Jenkinsfile|||Chương 2 — Jenkinsfile declarative",
  description: "Viết pipeline đọc được, review được.",
  lessons: [
    {
      title: "2.1 — pipeline, agent, stages, steps: the skeleton|||2.1 — pipeline, agent, stages, steps: bộ khung",
      slug: "jgc-2-1-cau-truc",
      type: "LESSON",
      isFreePreview: true,
      description: "Viết khung Jenkinsfile declarative chạy npm ci và test, phân biệt với scripted, đọc Console Output và Stage View, soát cú pháp bằng linter.",
      content: `${SL('jgc-02-1')}
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.1 · The declarative skeleton</span>
<h2>A declarative Jenkinsfile is a printed schedule with a fixed form: where it runs, which legs it goes through, what each leg does</h2>
<p class="lead">This lesson answers: what the four words <code>pipeline</code>, <code>agent</code>, <code>stages</code>, <code>steps</code> mean and where they go; how declarative differs from scripted; and what to read first when a build is red. Afterwards you can write a pipeline that runs <code>npm ci</code> and then the tests, read Console Output (the text log of one build) and Stage View (the grid of boxes per stage), and check the syntax before pushing.</p>

<p>A first-week internship situation: your mentor sends a link to a red build and says "can you see where it fails?". The screen shows hundreds of lines. Someone who knows the skeleton of a pipeline finds the fault in three looks: which stage is red, which command in that stage, what the first error line says.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-0-2-bon-tang">GitHub Actions 0.2 — Workflow, job, step, runner</a> and <a href="/courses/github-actions/learn?lessonSlug=ga-2-4-buoc-ma-thoat">2.4 — Steps and exit codes</a>: a pipeline is split into units of work and steps, runs on a machine, and a non-zero exit code fails the step. This lesson does not repeat that. It goes into Jenkins' own syntax.</p></div>

<p>Lesson <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-8-bat-dau-tai-day">0.8</a> introduced the names of the two syntaxes, and lesson <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-4-freestyle-vs-pipeline">1.4</a> put the Jenkinsfile into Git. Now we open that file and read it line by line. You need the lab from lesson <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">0.1</a> (an agent labelled <code>linux</code>, Node 22, the <code>labflow</code> repository).</p>

<h3>An analogy: a trip schedule printed on paper</h3>
<p>Think of the Jenkinsfile as a taxi company's trip sheet. The top says <em>which kind of car may take the trip</em> (<code>agent</code>). The body is divided into <em>legs</em> in order (<code>stages</code>). Inside each leg are <em>the concrete tasks</em> (<code>steps</code>). The bottom says <em>what to do back at the depot</em> (<code>post</code>).</p>
<div class="kv-grid">
<div class="kv"><span class="k">pipeline</span><span class="v">The outermost wrapper of a declarative Jenkinsfile. It must be the enclosing block.</span></div>
<div class="kv"><span class="k">agent (the working machine)</span><span class="v">Where the pipeline, or one stage, runs.</span></div>
<div class="kv"><span class="k">stages / stage</span><span class="v">Each stage is a named group of work and shows up as a column in the UI.</span></div>
<div class="kv"><span class="k">steps / step</span><span class="v">One single task, for example <code>sh</code> (run a shell command) or <code>echo</code> (print a line).</span></div>
</div>

<h3>The skeleton: what nests inside what</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">pipeline { }</span><span class="lz-v">Outermost. Required.</span></div>
<div class="lz-layer"><span class="lz-k">  agent</span><span class="lz-v">Required at pipeline level. A stage may also declare its own agent.</span></div>
<div class="lz-layer"><span class="lz-k">  stages { }</span><span class="lz-v">Required. Holds at least one stage.</span></div>
<div class="lz-layer"><span class="lz-k">    stage('Name') { }</span><span class="lz-v">The name is a mandatory string. The body is <code>steps</code>, or nested/parallel stages (later lessons).</span></div>
<div class="lz-layer"><span class="lz-k">      steps { }</span><span class="lz-v">One or more steps. <code>sh</code> goes here, not directly inside the stage.</span></div>
<div class="lz-layer"><span class="lz-k">  post { }</span><span class="lz-v">Optional. Runs after the stages, depending on the result.</span></div>
</div>
<p>The Jenkins syntax reference adds two rules people trip over: <strong>no <code>;</code> as a statement separator</strong> (one statement per line), and blocks may only contain sections, directives (such as <code>options</code> or <code>when</code>), steps or assignments. "Assignment" here means the form <code>NAME = 'value'</code> inside an <code>environment</code> block (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-2-dieu-kien">lesson 2.2</a>), <strong>not</strong> declaring a Groovy variable with <code>def</code> inside <code>steps</code>:</p>
<pre><code class="language-text">// Allowed: an assignment inside environment
environment {
  APP_NAME = 'labflow'
}

// Rejected: a Groovy variable declared directly in steps
steps {
  def name = 'labflow'
}</code></pre>
<p>Nor do you write a bare <code>if</code> or <code>for</code> in this skeleton.</p>

<p>This is the file of the lesson. It replaces the two-stage Jenkinsfile of lab 0.1 with three stages:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  stages {
    stage('Install') {
      steps {
        sh 'npm ci'
      }
    }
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
  post {
    failure {
      echo 'Pipeline do: mo Console Output, tim dong loi DAU TIEN'
    }
  }
}</code></pre>
<p>(This file is not run in the lesson: the authoring machine has no Jenkins. Further down we really run its <code>sh</code> commands with a simulated runner.)</p>
<table>
<thead><tr><th>Line</th><th>In plain words</th></tr></thead>
<tbody>
<tr><td><code>agent { label 'linux' }</code></td><td>Find a machine labelled <code>linux</code> (see <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-2-controller-agent">lesson 1.2</a>) and take one executor (a slot) on it.</td></tr>
<tr><td><code>stage('Install')</code></td><td>A leg called Install. The name shows in the UI, so choose one others understand.</td></tr>
<tr><td><code>sh 'npm ci'</code></td><td>Run a command in the agent's shell. A non-zero exit code fails the step.</td></tr>
<tr><td><code>post { failure { … } }</code></td><td>Runs only when the pipeline failed. Other conditions come in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-5-post">lesson 2.5</a>.</td></tr>
</tbody>
</table>
<p><strong>Where does the source code come from?</strong> No line fetches it. According to the documentation, by default the <code>agent</code> directive ensures the repository is checked out (the code copied into the working directory) for the following stages. This holds when the job reads the Jenkinsfile from Git. <code>options { skipDefaultCheckout() }</code> turns it off.</p>

<h3>agent: four forms you will meet</h3>
<table>
<thead><tr><th>Form</th><th>Meaning</th><th>When you see it</th></tr></thead>
<tbody>
<tr><td><code>agent any</code></td><td>Any available machine</td><td>Samples, small Jenkins</td></tr>
<tr><td><code>agent { label 'linux' }</code></td><td>A machine with that label; expressions such as <code>'linux &amp;&amp; docker'</code> are allowed</td><td>Common at companies</td></tr>
<tr><td><code>agent none</code></td><td>No global machine; every stage must declare its own <code>agent</code></td><td>Pipelines with approval waits or several machine types</td></tr>
<tr><td><code>agent { docker { image '…' } }</code></td><td>Run inside a container</td><td>Taught in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-1-docker-agent">lesson 3.1</a></td></tr>
</tbody>
</table>
<p><em>What if</em> you give each stage its own <code>agent</code>? Two stages may land on two different machines, and the <code>node_modules</code> installed earlier will not be there later. With one agent at the top, stages share one workspace (working directory).</p>

<h3>Declarative and scripted: a form and a blank sheet</h3>
<p><strong>Declarative</strong> is like a form: the boxes exist, you fill the right one. <strong>Scripted</strong> is like a blank sheet: you write anything, in Groovy (a language running on the Java virtual machine). The same job, scripted, could look like this:</p>
<pre><code class="language-text">node('linux') {
  stage('Checkout') {
    checkout scm
  }
  stage('Install') {
    sh 'npm ci'
  }
  for (name in ['test', 'smoke']) {
    stage(name) {
      sh "./ci/&#36;{name}.sh"
    }
  }
}</code></pre>
<p>(Not run in this lesson — the authoring machine has no Jenkins.) Note three differences: the outer block is <code>node</code>; you must call <code>checkout scm</code> yourself; and a <code>for</code> loop creates stage names at run time. To know which legs this pipeline has, you must execute the code in your head.</p>
<table>
<thead><tr><th></th><th>Declarative</th><th>Scripted</th></tr></thead>
<tbody>
<tr><td>Outermost block</td><td><code>pipeline { }</code></td><td>Usually <code>node { }</code></td></tr>
<tr><td>Structure</td><td>Fixed, validated before running</td><td>Free, like a program</td></tr>
<tr><td>After-build handling</td><td><code>post</code></td><td>Your own Groovy <code>try</code>/<code>finally</code></td></tr>
<tr><td>Unusual logic</td><td>Open a <code>script { }</code> block (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-6-groovy">lesson 2.6</a>)</td><td>Write it directly</td></tr>
<tr><td>Limit</td><td>The documentation notes an open issue: code inside <code>pipeline { }</code> has a maximum size</td><td>That limit does not apply</td></tr>
</tbody>
</table>
<p>Underneath, both run on the same Pipeline system. The Jenkins documentation describes declarative as designed to make writing and reading easier. This course uses declarative for every new file. You still need to <em>read</em> scripted, because older projects use it.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — pasting a scripted snippet from the internet into the middle of a declarative skeleton.</strong> A <code>for</code> loop, an <code>if</code> or <code>def x = …</code> placed directly in <code>steps</code> is rejected. Avoid it: look at the outermost block of a sample before copying (<code>pipeline</code> or <code>node</code>). If you really need logic, wrap it in <code>script { }</code>, or better, move the logic into a script in <code>ci/</code> and call it with <code>sh</code>.</p></div>

<h3>Step by step 1: npm ci, the first step of the first stage</h3>
<p><code>npm ci</code> installs exactly the versions recorded in <code>package-lock.json</code> (the lockfile). According to the npm documentation: the project <em>must</em> have a lockfile; an existing <code>node_modules</code> is removed first; if the lockfile does not match <code>package.json</code> the command errors instead of fixing it. That is why CI uses <code>ci</code> rather than <code>install</code>.</p>
<p>The LabFlow of lab 0.1 has no dependencies and no lockfile yet. Create <code>jgc-lab/b21</code> and save the file below as <code>01-npm-ci.sh</code>. It works on a temporary copy of <code>../labflow</code> and does not touch your real repository:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Usage: ./01-npm-ci.sh [labflow-dir]. Works on a temporary COPY, the real repo is untouched.
set -euo pipefail
nguon="$(cd "&#36;{1:-../labflow}" &amp;&amp; pwd)"
tam="$(mktemp -d)"
trap 'rm -rf "$tam"' EXIT
cp -R "$nguon"/. "$tam"/
cd "$tam"
rm -f package-lock.json
export npm_config_audit=false npm_config_fund=false npm_config_update_notifier=false

echo "--- 1. npm ci khi CHƯA có package-lock.json"
npm ci &gt; ci.log 2&gt;&amp;1 &amp;&amp; ma=0 || ma=$?
grep -m1 -o 'The &#96;npm ci&#96; command can only install with an existing package-lock.json' ci.log
echo "mã thoát: $ma"

echo "--- 2. tạo tệp khoá một lần, rồi npm ci"
npm install --package-lock-only &gt; /dev/null
npm ci | sed 's/ in [0-9]*m*s$//'
./ci/test.sh

echo "--- 3. sửa package.json mà quên cập nhật tệp khoá"
mkdir thu-vien
echo '{ "name": "thu-vien", "version": "1.0.0" }' &gt; thu-vien/package.json
node -e '
const fs = require("node:fs");
const p = JSON.parse(fs.readFileSync("package.json"));
p.dependencies = { "thu-vien": "file:./thu-vien" };
fs.writeFileSync("package.json", JSON.stringify(p, null, 2));'
npm ci &gt; ci.log 2&gt;&amp;1 &amp;&amp; ma=0 || ma=$?
grep -E 'in sync|Missing:' ci.log | sed 's/^npm error //' | uniq
echo "mã thoát: $ma"</code></pre>
<p>Run <code>chmod +x 01-npm-ci.sh &amp;&amp; ./01-npm-ci.sh</code> (on Windows, inside WSL). Real output from the authoring machine (macOS arm64, Node 26.8.1, npm 11.19.0). The script's headings are Vietnamese: "no lockfile yet", "create it once then npm ci", "edit package.json and forget the lockfile"; <code>mã thoát</code> means exit code:</p>
<div class="out">--- 1. npm ci khi CHƯA có package-lock.json
The &#96;npm ci&#96; command can only install with an existing package-lock.json
mã thoát: 1
--- 2. tạo tệp khoá một lần, rồi npm ci

up to date
== test LabFlow @ local ==
..
== xong ==
--- 3. sửa package.json mà quên cập nhật tệp khoá
&#96;npm ci&#96; can only install packages when your package.json and package-lock.json or npm-shrinkwrap.json are in sync. Please update your lock file with &#96;npm install&#96; before continuing.
Missing: thu-vien@1.0.0 from lock file
mã thoát: 1</div>
<p>Read the three parts. No lockfile: fails at once. With a lockfile: works, tests green (two dots are two tests). Add a dependency and forget the lockfile: fails, and the <code>Missing:</code> line names what is absent. So before pushing the new Jenkinsfile you must <strong>commit <code>package-lock.json</code></strong>:</p>
<pre><code class="language-bash">cd jgc-lab/labflow
git switch -c bai-2-1
npm install --package-lock-only
git add package-lock.json
git commit -m "chore: them tep khoa cho npm ci"</code></pre>
<div class="callout warn"><p><strong>Not run in your repository — you should see:</strong> a new <code>package-lock.json</code> committed on branch <code>bai-2-1</code>. <strong>Done when:</strong> <code>npm ci</code> in the <code>labflow</code> folder reports no error.</p></div>

<h3>Step by step 2: check the skeleton before running</h3>
<p>Because declarative has a fixed shape, a machine can read it without running it. To <em>see</em> what a checker looks at, we write a miniature one. <code>doc-jf.mjs</code> reads a Jenkinsfile into a tree by its braces:</p>
<pre><code class="language-javascript">// Reads a Jenkinsfile into a tree by { }. Does NOT understand Groovy: enough for the declarative skeleton only.
const MANH = /'''[&#92;s&#92;S]*?'''|'(?:&#92;&#92;.|[^'&#92;&#92;&#92;n])*'|"(?:&#92;&#92;.|[^"&#92;&#92;&#92;n])*"|&#92;/&#92;/[^&#92;n]*|&#92;/&#92;*[&#92;s&#92;S]*?&#92;*&#92;/|[&#92;s&#92;S]/g;

export function docCay(chu) {
  const goc = { head: '', dong: 0, con: [], chamPhay: [] };
  const chong = [goc];
  let dem = '', dongDau = 1, dong = 1, ngoac = 0;
  const chot = () =&gt; {
    if (dem.trim()) chong.at(-1).con.push({ head: dem.trim(), dong: dongDau, con: null });
    dem = '';
  };
  for (const [m] of chu.matchAll(MANH)) {
    if (m.startsWith('//') || m.startsWith('/*')) { /* skip comments */ }
    else if (m === '{') {
      const nut = { head: dem.trim(), dong: dem.trim() ? dongDau : dong, con: [] };
      chong.at(-1).con.push(nut);
      chong.push(nut);
      dem = '';
    } else if (m === '}') { chot(); chong.pop(); }
    else if (m === '&#92;n' &amp;&amp; ngoac === 0) chot();
    else {
      if (m === ';' &amp;&amp; ngoac === 0) goc.chamPhay.push(dong);
      if (m === '(') ngoac++;
      if (m === ')') ngoac--;
      if (!dem.trim()) dongDau = dong;
      dem += m;
    }
    dong += m.split('&#92;n').length - 1;
  }
  chot();
  if (chong.length !== 1) throw new Error('thiếu hoặc thừa dấu { }');
  return goc;
}

export const ten = (nut) =&gt; nut.head.split(/[&#92;s(]/)[0];
export const tim = (nut, t) =&gt; nut?.con?.find((c) =&gt; ten(c) === t);
export const tenStage = (nut) =&gt; nut.head.match(/&#92;(&#92;s*['"](.*)['"]&#92;s*&#92;)/)?.[1];</code></pre>
<p><code>02-soat-khung.mjs</code> applies a few rules from the Pipeline Syntax page to that tree. It <strong>does not understand Groovy</strong> and does not know which steps exist; it only checks the skeleton:</p>
<pre><code class="language-javascript">// MINI linter for the declarative skeleton. Usage: node 02-soat-khung.mjs file1 file2 …
import fs from 'node:fs';
import { docCay, ten, tim, tenStage } from './doc-jf.mjs';

const TRONG_PIPELINE = ['agent', 'stages', 'post', 'environment', 'options', 'parameters', 'triggers', 'tools', 'libraries'];
const TRONG_STAGE = ['steps', 'stages', 'parallel', 'matrix', 'agent', 'when', 'environment', 'post', 'options', 'tools', 'input', 'failFast'];
const THAN_STAGE = ['steps', 'stages', 'parallel', 'matrix'];

export function soat(chu) {
  const goc = docCay(chu);
  const p = tim(goc, 'pipeline');
  if (!p) return { loi: ['không có khối pipeline { } ở ngoài cùng: đây không phải declarative'], stage: [] };
  const loi = goc.chamPhay.map((d) =&gt; &#96;dòng &#36;{d}: dấu ; (mỗi câu lệnh phải ở một dòng riêng)&#96;);
  const stage = [];
  for (const c of p.con)
    if (!TRONG_PIPELINE.includes(ten(c))) loi.push(&#96;dòng &#36;{c.dong}: "&#36;{ten(c)}" không được đặt trực tiếp trong pipeline&#96;);
  if (!tim(p, 'agent')) loi.push('thiếu phần bắt buộc "agent" trong pipeline');
  const xet = (khoi, cha) =&gt; {
    const ds = khoi?.con?.filter((c) =&gt; ten(c) === 'stage') ?? [];
    if (!ds.length) loi.push(&#96;&#36;{cha}: cần ít nhất một stage&#96;);
    for (const s of ds) {
      const t = tenStage(s);
      stage.push(t);
      for (const c of s.con)
        if (!TRONG_STAGE.includes(ten(c))) loi.push(&#96;dòng &#36;{c.dong}: "&#36;{ten(c)}" nằm thẳng trong stage "&#36;{t}" (bước phải nằm trong steps)&#96;);
      const than = s.con.filter((c) =&gt; THAN_STAGE.includes(ten(c)));
      if (than.length !== 1) loi.push(&#96;stage "&#36;{t}": cần đúng một trong &#36;{THAN_STAGE.join('/')}, đang có &#36;{than.length}&#96;);
      else if (!than[0].con.length) loi.push(&#96;stage "&#36;{t}": &#36;{ten(than[0])} rỗng&#96;);
      else if (ten(than[0]) === 'stages' || ten(than[0]) === 'parallel') xet(than[0], &#96;stage "&#36;{t}"&#96;);
    }
  };
  if (!tim(p, 'stages')) loi.push('thiếu phần bắt buộc "stages" trong pipeline');
  else xet(tim(p, 'stages'), 'stages');
  return { loi, stage };
}

if (process.argv[1]?.endsWith('02-soat-khung.mjs')) {   // print only when run directly
  console.log('MÔ PHỎNG (không phải linter thật của Jenkins) — quy tắc theo jenkins.io/doc/book/pipeline/syntax/');
  for (const tep of process.argv.slice(2)) {
    const { loi, stage } = soat(fs.readFileSync(tep, 'utf8'));
    console.log(&#96;&#92;n&#36;{tep}: &#36;{loi.length ? &#96;&#36;{loi.length} lỗi&#96; : &#96;hợp lệ về KHUNG, stage: &#36;{stage.join(' → ')}&#96;}&#96;);
    for (const l of loi) console.log(&#96;  - &#36;{l}&#96;);
  }
}</code></pre>
<p>Create four broken variants to try: <code>Jenkinsfile.scripted</code> (copied above), <code>Jenkinsfile.sai-label</code> (the lesson's file with <code>linux</code> changed to <code>linx</code>), and these two:</p>
<pre><code class="language-text">pipeline {
  stages {
    stage('Test') {
      steps {
        sh './ci/test.sh'
      }
    }
  }
}</code></pre>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  stages {
    stage('Test') {
      sh './ci/test.sh';
    }
  }
}</code></pre>
<p>Before running, save the three-stage Jenkinsfile above (file name <code>Jenkinsfile</code>) and <code>Jenkinsfile.scripted</code> into <code>jgc-lab/b21</code>, next to <code>doc-jf.mjs</code>. Put the other three broken files there too. If one is missing, Node stops with <code>ENOENT</code> (file not found).</p>
<p>Run <code>node 02-soat-khung.mjs Jenkinsfile Jenkinsfile.thieu-agent Jenkinsfile.quen-steps Jenkinsfile.scripted Jenkinsfile.sai-label</code>. The output is Vietnamese: <code>hợp lệ về KHUNG</code> = skeleton is valid, <code>lỗi</code> = errors; the errors say "missing agent", "semicolon", "sh sits directly in the stage", "needs exactly one body", "no pipeline block":</p>
<div class="out">MÔ PHỎNG (không phải linter thật của Jenkins) — quy tắc theo jenkins.io/doc/book/pipeline/syntax/

Jenkinsfile: hợp lệ về KHUNG, stage: Install → Test → Smoke

Jenkinsfile.thieu-agent: 1 lỗi
  - thiếu phần bắt buộc "agent" trong pipeline

Jenkinsfile.quen-steps: 3 lỗi
  - dòng 5: dấu ; (mỗi câu lệnh phải ở một dòng riêng)
  - dòng 5: "sh" nằm thẳng trong stage "Test" (bước phải nằm trong steps)
  - stage "Test": cần đúng một trong steps/stages/parallel/matrix, đang có 0

Jenkinsfile.scripted: 1 lỗi
  - không có khối pipeline { } ở ngoài cùng: đây không phải declarative

Jenkinsfile.sai-label: hợp lệ về KHUNG, stage: Install → Test → Smoke</div>
<p>Look at the last line: <code>Jenkinsfile.sai-label</code> has the typo <code>linx</code> and is still "valid". A syntax check does not ask Jenkins whether any machine carries that label. The real build would <em>wait in the queue</em> rather than turn red (reading the waiting reason: <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-2-controller-agent">lesson 1.2</a>).</p>

<h3>The real Jenkins linter</h3>
<p>The Jenkins <strong>linter</strong> (error checker) runs on the controller itself, so it knows the installed plugins. It does more than count braces and check the skeleton: the real linter uses Jenkins' declarative validator, which also catches <strong>wrong or missing step parameters</strong> (for example <code>sh</code> given a parameter that this step does not have). It still does not know whether a label or credential exists, and it does not read inside <code>sh</code> strings. Do not rely on it to catch a misspelled step name (such as <code>ech</code> for <code>echo</code>): in the validator's code, a step name it cannot look up is skipped by the step check (read from the source, not tried on a real Jenkins). The documentation gives two ways to call it and recommends the SSH one. You met the HTTP one in lesson 1.4; here are both, run from the <code>labflow</code> folder:</p>
<pre><code class="language-bash"># 1) HTTP: JENKINS_AUTH has the form username:api_token
read -rs JENKINS_AUTH
curl -sS -X POST --user "$JENKINS_AUTH" &#92;
  -F "jenkinsfile=&lt;Jenkinsfile" &#92;
  http://localhost:8080/pipeline-model-converter/validate

# 2) SSH (recommended by the docs): needs Jenkins' SSH server enabled and your public key on your account
ssh -p "$JENKINS_PORT" "$JENKINS_HOST" declarative-linter &lt; Jenkinsfile</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Jenkins) — on your machine you should see:</strong> for a correct file the documentation shows the answer <code>Jenkinsfile successfully validated.</code>; for a file without agent the answer contains <code>Missing required section "agent"</code>. Lab 0.1 does not enable the SSH path, so use HTTP. <strong>Done when:</strong> the lesson's file validates and <code>Jenkinsfile.thieu-agent</code> is reported as wrong.</p></div>
<p><code>read -rs</code> reads the pasted value without showing it and without leaving it in shell history. An <strong>API token</strong> (a code that replaces your password for tools) is created on your account configuration page; never write it into a file in the repository.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Gate 1</span><span class="lz-t">Linter</span><span class="lz-d">Declarative skeleton, syntax, wrong or missing step parameters. Not labels, credentials or the inside of sh strings. Run it before committing.</span></div>
<div class="lz-step"><span class="lz-k">Gate 2</span><span class="lz-t">ShellCheck</span><span class="lz-d">Shell mistakes in scripts and multi-line sh blocks.</span></div>
<div class="lz-step"><span class="lz-k">Gate 3</span><span class="lz-t">Trial build on a branch</span><span class="lz-d">Whether labels, credentials, paths and tool versions on the agent are real.</span></div>
</div>

<h3>Step by step 3: one build walking through the stages</h3>
<p>Stages run one after another. The documentation says the <code>sh</code> step only continues on exit code 0, and the Deploy stage only runs if earlier stages succeeded. <code>03-chay-mini.mjs</code> plays Jenkins: it reads the Jenkinsfile, <strong>really</strong> runs each <code>sh</code> command with <code>sh -xe</code> on a copy of <code>labflow</code>, and deliberately breaks a test in build #2.</p>
<p>It keeps three rules: stages are sequential; after a failure later stages are skipped; <code>post</code> follows the result. It ignores agents, checkout, plugins and the UNSTABLE status, and prints only selected lines.</p>
<pre><code class="language-javascript">// MINI runner: reads the Jenkinsfile and REALLY runs each sh command on a copy of labflow.
// Usage: node 03-chay-mini.mjs [labflow-dir]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { docCay, ten, tim, tenStage } from './doc-jf.mjs';

const nguon = path.resolve(process.argv[2] ?? '../labflow');
const lam = fs.mkdtempSync(path.join(os.tmpdir(), 'jgc-'));   // plays the workspace
fs.cpSync(nguon, lam, { recursive: true });
const env = { ...process.env, PORT: '20420', npm_config_audit: 'false', npm_config_fund: 'false', npm_config_update_notifier: 'false' };
if (!fs.existsSync(path.join(lam, 'package-lock.json')))
  execFileSync('npm', ['install', '--package-lock-only'], { cwd: lam, env, stdio: 'ignore' });

const p = tim(docCay(fs.readFileSync(path.join(lam, 'Jenkinsfile'), 'utf8')), 'pipeline');
const stages = tim(p, 'stages').con;
const chuoi = (cau) =&gt; cau.match(/'([^']*)'/)[1];
const lichSu = [];

function build(so) {
  console.log(&#96;&#92;n===== build #&#36;{so}&#96;);
  const o = {};
  let hong = false;
  for (const s of stages) {
    const t = tenStage(s);
    if (hong) { console.log(&#96;[&#36;{t}] BỎ QUA vì stage trước hỏng&#96;); o[t] = 'bỏ qua'; continue; }
    const t0 = performance.now();
    for (const b of tim(s, 'steps').con) {
      const r = spawnSync('sh', ['-xe', '-c', &#96;exec 2&gt;&amp;1&#92;n&#36;{chuoi(b.head)}&#96;], { cwd: lam, env, encoding: 'utf8', timeout: 15000 });
      const dong = r.stdout.split('&#92;n').filter((d) =&gt; /^&#92;+ (npm|&#92;.&#92;/ci)|up to date|^==|^[.X]+$|^SMOKE|^&#92;d{3} &#92;/|^✖ (?!failing)/.test(d));
      console.log(&#96;[&#36;{t}] sh &#36;{chuoi(b.head)}&#96;);
      for (const d of dong) console.log(&#96;    &#36;{d}&#96;);
      console.log(&#96;    → mã thoát &#36;{r.status}&#96;);
      if (r.status !== 0) { hong = true; break; }
    }
    o[t] = &#96;&#36;{hong ? 'ĐỎ' : 'xanh'} &#36;{((performance.now() - t0) / 1000).toFixed(1)}s&#96;;
  }
  const post = tim(p, 'post');
  for (const dk of post?.con ?? [])
    if (ten(dk) === 'always' || ten(dk) === (hong ? 'failure' : 'success'))
      for (const b of dk.con) console.log(&#96;[post &#36;{ten(dk)}] &#36;{chuoi(b.head)}&#96;);
  console.log(&#96;Kết quả: &#36;{hong ? 'FAILURE' : 'SUCCESS'}&#96;);
  lichSu.push({ so, ...o });
}

console.log('MÔ PHỎNG (không phải Jenkins thật) — thứ tự theo jenkins.io/doc/book/pipeline/jenkinsfile/; lệnh sh chạy thật');
const tep = path.join(lam, 'src/dat-phong.mjs');
const goc = fs.readFileSync(tep, 'utf8');
try {
  build(1);
  fs.writeFileSync(tep, goc.replace('b.tu &lt; a.den', 'b.tu &lt;= a.den'));   // break it on purpose
  build(2);
  fs.writeFileSync(tep, goc);
  build(3);
  console.log('&#92;n--- bảng kiểu Stage View (mới nhất ở trên) ---');
  const cot = stages.map(tenStage);
  const hang = (a) =&gt; a.map((x) =&gt; String(x).padEnd(12)).join('').trimEnd();
  console.log(hang(['build', ...cot]));
  for (const b of lichSu.reverse()) console.log(hang([&#96;#&#36;{b.so}&#96;, ...cot.map((c) =&gt; b[c])]));
} finally {
  fs.rmSync(lam, { recursive: true, force: true });
}</code></pre>
<p>Put the lesson's <code>Jenkinsfile</code> into <code>../labflow</code> and run <code>node 03-chay-mini.mjs ../labflow</code> (port 20420 must be free). Output of <em>one run</em> on the authoring machine; your timings will differ. <code>BỎ QUA</code> = skipped, <code>xanh</code> = green, <code>ĐỎ</code> = red:</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — thứ tự theo jenkins.io/doc/book/pipeline/jenkinsfile/; lệnh sh chạy thật

===== build #1
[Install] sh npm ci
    + npm ci
    up to date in 140ms
    → mã thoát 0
[Test] sh ./ci/test.sh
    + ./ci/test.sh
    == test LabFlow @ local ==
    ..
    == xong ==
    → mã thoát 0
[Smoke] sh ./ci/smoke.sh
    + ./ci/smoke.sh
    200 /health
    200 /api/phong
    200 /api/trung?phong=A1&amp;tu=8&amp;den=10
    SMOKE OK
    → mã thoát 0
Kết quả: SUCCESS

===== build #2
[Install] sh npm ci
    + npm ci
    up to date in 142ms
    → mã thoát 0
[Test] sh ./ci/test.sh
    + ./ci/test.sh
    == test LabFlow @ local ==
    .X
    ✖ lịch nối đuôi nhau thì không trùng (0.498ms)
    → mã thoát 1
[Smoke] BỎ QUA vì stage trước hỏng
[post failure] Pipeline do: mo Console Output, tim dong loi DAU TIEN
Kết quả: FAILURE

===== build #3
[Install] sh npm ci
    + npm ci
    up to date in 128ms
    → mã thoát 0
[Test] sh ./ci/test.sh
    + ./ci/test.sh
    == test LabFlow @ local ==
    ..
    == xong ==
    → mã thoát 0
[Smoke] sh ./ci/smoke.sh
    + ./ci/smoke.sh
    200 /health
    200 /api/phong
    200 /api/trung?phong=A1&amp;tu=8&amp;den=10
    SMOKE OK
    → mã thoát 0
Kết quả: SUCCESS

--- bảng kiểu Stage View (mới nhất ở trên) ---
build       Install     Test        Smoke
#3          xanh 0.2s   xanh 0.1s   xanh 1.1s
#2          xanh 0.2s   ĐỎ 0.1s     bỏ qua
#1          xanh 0.2s   xanh 0.2s   xanh 1.1s</div>
<p>Look at build #2. Install is green. Test is red with exit code 1, and the <code>✖</code> line names the failing test (other Node versions may print the failure slightly differently). Smoke <em>does not run</em>. The <code>post failure</code> block prints its message. Build #3 restores the code and turns green again.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Ask for a machine</span><span class="lz-d">The build queues until an agent with a matching label has a free executor.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Checkout</span><span class="lz-d">Code is fetched into the workspace on the agent.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Stages in order</span><span class="lz-d">Install → Test → Smoke. One failed step skips the later stages.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">post</span><span class="lz-d">Runs by result: failure, success, always…</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Result</span><span class="lz-d">The executor is released; SUCCESS or FAILURE goes into history.</span></div>
</div>

<h3>Reading Console Output on a real Jenkins</h3>
<p>Create a job for the lesson's branch: push the branch to GitLab, then <strong>New Item</strong> → <code>labflow-b21</code> → Pipeline → <em>Pipeline script from SCM</em>, configured as in lab 0.1 but with Branch Specifier <code>*/bai-2-1</code>.</p>
<pre><code class="language-bash">cd jgc-lab/labflow          # on branch bai-2-1
# copy the lesson's Jenkinsfile here, then:
git add Jenkinsfile
git commit -m "ci: stage Install, Test, Smoke"
git push -u origin bai-2-1</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Jenkins) — on your machine you should see:</strong> press Build Now, open the build number, then <strong>Console Output</strong>. The log says the build runs on <code>agent1</code>, fetches the code from Git, then enters Install, Test, Smoke in turn; each <code>sh</code> command is printed with a leading <code>+</code>, followed by its output; the overall status closes the log. <strong>Done when:</strong> the build is green and shows <code>SMOKE OK</code>. Then push a commit changing <code>b.tu &lt; a.den</code> to <code>b.tu &lt;= a.den</code>: the build turns red at Test, Smoke does not run, the <code>post</code> message appears. Revert.</p></div>
<p>The <code>+</code> comes from the <code>-x</code> flag: according to the <code>sh</code> step reference, the shell runs with <code>-xe</code> by default (<code>-x</code> prints each command before running it, <code>-e</code> stops at a failing command). Lesson <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-9-bat-dau-khi-khong-co">0.9</a> showed when that flag is lost.</p>
<p>How to read a red log, in order:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Scroll to the end</div><div class="lz-nsub">See the status and the last error sentence, such as which exit code the script returned.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Find the first failed stage</div><div class="lz-nsub">The Pipeline marker lines say which stage you are inside. Later skipped stages are only a consequence.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Find the last + line before the error</div><div class="lz-nsub">That is the <code>sh</code> step that failed. If the step calls a script file, the commands inside have no <code>+</code> lines (lesson 0.9), so read on through the script's output to find the first error.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Read that step's FIRST error</div><div class="lz-nsub">In this lesson's pipeline, that is the output after the <code>+ ./ci/test.sh</code> line. Then run the same <code>sh</code> command on your machine.</div></div></div>
</div>

<h3>Reading Stage View and Pipeline Overview</h3>
<p><strong>Stage View</strong> (the <em>Pipeline: Stage View</em> plugin) shows a grid on the job page: one column per stage, one row per build, each cell with a duration and a button for that stage's log. The table at the end of the simulated output imitates that reading: read <strong>along a row</strong> to learn where one build broke; read <strong>down a column</strong> to learn whether a stage is often red or getting slower.</p>
<p>An easy place to get lost: Jenkins' suggested plugin list (the file on the main development branch, read on 08/12/2026) contains <em>Pipeline Graph View</em> and not <em>Stage View</em>. So after "Install suggested plugins" you may see a graph under <strong>Pipeline Overview</strong> and no grid. To get the grid, go to Manage Jenkins → Plugins and install <em>Pipeline: Stage View</em>. At a company you use what the team installed.</p>
<div class="callout warn"><p><strong>Not run in this lesson — on your machine you should see:</strong> after a few builds, a place to look stage by stage (the Stage View grid, or the Pipeline Overview graph). Besides your three stages you may see extra ones that declarative adds for fetching code and for <code>post</code>. <strong>Done when:</strong> you click the red cell/node and read the log of that stage only.</p></div>

<h3>The linter does not look inside sh strings</h3>
<p>To Jenkins, <code>sh '''…'''</code> is just a string. A skeleton linter cannot see shell mistakes in it. A test file:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  stages {
    stage('Test') {
      steps {
        sh '''
          cd $THU_MUC_APP
          npm ci
          npm test
        '''
      }
    }
  }
}</code></pre>
<p><code>04-soat-sh.mjs</code> extracts that block for ShellCheck (a shell script checker, installed as in lab 0.1), then really runs two ways of writing <code>cd</code> when the variable is not set:</p>
<pre><code class="language-javascript">// A skeleton linter does not look inside sh strings. Extract the sh ''' blocks for ShellCheck.
// Usage: node 04-soat-sh.mjs Jenkinsfile.nhieu-dong
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { soat } from './02-soat-khung.mjs';

const chu = fs.readFileSync(process.argv[2], 'utf8');
console.log(&#96;linter khung (mô phỏng): &#36;{soat(chu).loi.length} lỗi&#96;);
let so = 0;
for (const [, than] of chu.matchAll(/sh '''&#92;n([&#92;s&#92;S]*?)'''/g)) {
  so++;
  const lui = than.match(/^ */)[0].length;
  const script = '#!/bin/sh -xe&#92;n' + than.split('&#92;n').map((d) =&gt; d.slice(lui)).join('&#92;n');
  const r = spawnSync('shellcheck', ['-f', 'gcc', '-'], { input: script, encoding: 'utf8' });
  console.log(&#96;--- khối sh số &#36;{so}: ShellCheck (thật), mã thoát &#36;{r.status}&#96;);
  process.stdout.write(r.stdout.replace(/^-:/gm, 'dòng '));
}

// The same mistake REALLY run with THU_MUC_APP unset (HOME is a fake directory)
const nha = fs.mkdtempSync(path.join(os.tmpdir(), 'nha-'));
for (const [nhan, lenh] of [['không nháy', 'cd $THU_MUC_APP'], ['bắt buộc có', 'cd "&#36;{THU_MUC_APP:?chua dat bien}"']]) {
  const r = spawnSync('sh', ['-xe', '-c', &#96;exec 2&gt;&amp;1&#92;n&#36;{lenh}&#92;npwd&#96;], { env: { PATH: process.env.PATH, HOME: nha }, cwd: import.meta.dirname, encoding: 'utf8' });
  const noi = r.stdout.includes(path.basename(nha)) ? 'đã nhảy về HOME của agent rồi chạy tiếp' : 'dừng ngay, không chạy tiếp';
  console.log(&#96;&#36;{nhan}: &#36;{lenh} → mã thoát &#36;{r.status}, &#36;{noi}&#96;);
}
fs.rmSync(nha, { recursive: true, force: true });</code></pre>
<p>Run <code>node 04-soat-sh.mjs Jenkinsfile.nhieu-dong</code>. In Vietnamese: "skeleton linter: 0 errors"; "unquoted: exit 0, jumped to the agent's HOME and carried on"; "required: exit 1, stopped at once":</p>
<div class="out">linter khung (mô phỏng): 0 lỗi
--- khối sh số 1: ShellCheck (thật), mã thoát 1
dòng 2:4: note: Double quote to prevent globbing and word splitting. [SC2086]
không nháy: cd $THU_MUC_APP → mã thoát 0, đã nhảy về HOME của agent rồi chạy tiếp
bắt buộc có: cd "&#36;{THU_MUC_APP:?chua dat bien}" → mã thoát 1, dừng ngay, không chạy tiếp</div>
<p>The skeleton has no errors. ShellCheck asks for quotes on line 2. The real run shows why it is dangerous: with an empty, unquoted variable <code>cd</code> gets no argument, the shell jumps to HOME and <strong>carries on with code 0</strong>; <code>-e</code> does not help. The syntax <code>&#36;{NAME:?message}</code> forces the variable to exist.</p>
<p>The tidiest approach is still this course's: the Jenkinsfile only calls scripts in <code>ci/</code>. A script runs on your machine, can be checked with ShellCheck, and is reusable in both GitHub Actions and GitLab CI.</p>

<h3>What if</h3>
<ul>
<li><strong>What if a test fails and you still want Smoke to run?</strong> Do not add <code>|| true</code> blindly. The documentation uses it together with the <code>junit</code> step so the build becomes <em>unstable</em> (yellow); without <code>junit</code> a red test turns green. See <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-5-post">lesson 2.5</a>.</li>
<li><strong>What if lint and test should run at the same time?</strong> That is <code>parallel</code>, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-3-song-song">lesson 2.3</a>.</li>
<li><strong>What if a stage should run only on main?</strong> <code>when</code>, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-2-dieu-kien">lesson 2.2</a>.</li>
<li><strong>What if <code>npm</code> is not found?</strong> The agent has no Node, or the build landed on another machine. Check at the top of the log which machine ran it.</li>
<li><strong>What if you wrote agent none at the top and forgot the agent on one stage?</strong> That stage has nowhere to run; declare an <code>agent</code> for every stage.</li>
</ul>

<h3>The attacker's view: every sh line is a command on a company machine</h3>
<p>Whoever edits the Jenkinsfile can run commands on the agent (lesson 1.4). One more thing to watch: a line that downloads a script and runs it at once. The <strong>Codecov</strong> incident (official notice, 2021): the Bash Uploader script that many pipelines downloaded had been modified to send CI environment variables, including secrets, elsewhere; customers had to rotate (replace) all CI secrets. The lesson for writing stages: no <code>curl … | sh</code>; bake tools into the agent image at pinned versions; have someone review every new <code>sh</code> line.</p>
<p>And because <code>-x</code> prints commands to the log, never put a password on a command line. Safe use of credentials comes in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-3-ro-ri">lesson 4.3</a>.</p>

<h3>cuongthai.com: does it need a Jenkinsfile?</h3>
<p>Today GitHub Actions does lint and typecheck, and deployment runs through <code>deploy-nha.sh</code>. That sequence is already a "pipeline" written in shell: build the image on the home machine, push, the VPS pulls, smoke test. A stage skeleton solves what a script shows poorly: <em>which leg we are in, which one broke, what the history looks like</em>. But with one person and one build machine, installing and patching a Jenkins costs more than it gives. It is worth it when several people need to see and trigger one process, or the customer has already chosen Jenkins.</p>
<div class="note-ct"><p>On 02/07/2026 production ran an old build missing a route and returned 404; the project then added a smoke test that blocks on 404. In a pipeline that is exactly a stage after deploy: it has a name, its own log, and everyone sees it turn red.</p></div>

<h3>How companies do it</h3>
<ul>
<li>The Jenkinsfile lives in the repository, changes through merge requests and is reviewed like code. Many teams require the linter before review.</li>
<li>Stage names are consistent across projects (Install, Test, Build, Scan, Deploy) so anyone can read another team's grid.</li>
<li><code>agent</code> is chosen by label, not by machine name; builds do not run on the controller.</li>
<li>The Jenkinsfile stays thin: logic lives in repository scripts, and what repeats across repositories moves into a <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-1-shared-library">shared library</a> (shared pipeline code).</li>
<li>Typical intern tasks: "fix the red pipeline", "add a lint stage", "move a freestyle job to a Jenkinsfile". All three start with reading the right skeleton and the right log.</li>
</ul>

<h3>Interview questions</h3>
<p><strong>1. (Intern/fresher) "How do declarative and scripted differ?"</strong></p>
<ul>
<li><em>Sample answer:</em> Declarative starts with <code>pipeline { }</code>, has a fixed skeleton (agent, stages, steps, post), is easy to read and is validated before running. Scripted usually starts with <code>node { }</code> and is freer Groovy. Both run on the same Pipeline system.</li>
<li><em>Follow-up: "why would a team pick declarative?"</em> People who do not know Groovy can still review it, and a machine can check the skeleton.</li>
<li><em>Common mistake:</em> "scripted is old and no longer works". It works and is still in many projects.</li>
</ul>
<p><strong>2. (Intern/fresher) "The build is red. What do you do first?"</strong></p>
<ul>
<li><em>Sample answer:</em> See which stage is red, open that stage's log, find the failing command and the first error, compare with the last green run (which commit changed, which agent), then rerun the command locally.</li>
<li><em>Follow-up: "why not just rerun it?"</em> Rerunning without reading loses clues and hides flaky failures.</li>
<li><em>Common mistake:</em> reading only the last line and guessing.</li>
</ul>
<p><strong>3. (1–2 years) "Why does CI use npm ci, and when does it fail?"</strong></p>
<ul>
<li><em>Sample answer:</em> It installs exactly by the lockfile, removes the old <code>node_modules</code> and never rewrites the lockfile. It fails when the lockfile is missing or does not match <code>package.json</code>.</li>
<li><em>Follow-up: "how do you fix it?"</em> Update the lockfile locally with <code>npm install</code>, review the diff, commit. Do not switch the pipeline to <code>npm install</code> to dodge it.</li>
<li><em>Common mistake:</em> "ci means a faster install" without mentioning reproducibility.</li>
</ul>
<p><strong>4. (3+ years) "The linter is green but the pipeline fails: which classes of errors slip through?"</strong></p>
<ul>
<li><em>Sample answer:</em> Environment (a label with no machine, a missing tool, a wrong credential ID), a misspelled step name, shell mistakes inside <code>sh</code> strings, Groovy run-time errors in <code>script</code>, and logic errors such as a swallowed exit code.</li>
<li><em>Follow-up: "how do you reduce them?"</em> Keep logic in tested scripts, run ShellCheck in the pipeline, try shared library changes on a branch or a test Jenkins first.</li>
<li><em>Common mistake:</em> treating the linter as proof that the pipeline is correct.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>In <code>jgc-lab/b21</code>, create <code>01-npm-ci.sh</code> and run it.</li>
<li>Create <code>doc-jf.mjs</code>, <code>02-soat-khung.mjs</code> and <code>Jenkinsfile.quen-steps</code>. Fix the broken file until the mini checker reports it valid.</li>
<li>Add a stage named <code>Check</code> (step <code>sh 'node --check src/server.mjs'</code>) before <code>Test</code> in the Jenkinsfile of <code>../labflow</code>. Predict how many columns the final table has, then run <code>03-chay-mini.mjs</code>.</li>
<li>If your Jenkins lab is up: call the HTTP linter, push branch <code>bai-2-1</code>, run the job, open the log of stage Test.</li>
</ol><p><strong>Done when:</strong> step 1 prints <code>mã thoát: 1</code> twice and <code>== xong ==</code> once; step 2 prints <code>hợp lệ về KHUNG, stage: Test</code>; step 3 the table has four stage columns and build #2 is still red at Test with Smoke skipped (Check green); step 4 (if done) the build is green with <code>SMOKE OK</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Declarative Pipeline</span><span class="v">Syntax with a fixed skeleton, starting with pipeline { }.</span></div>
<div class="kv"><span class="k">Scripted Pipeline</span><span class="v">Freer Groovy syntax, usually starting with node { }.</span></div>
<div class="kv"><span class="k">Section / Directive</span><span class="v">The declaring blocks of the skeleton, such as agent, stages, options.</span></div>
<div class="kv"><span class="k">Workspace</span><span class="v">The directory on the agent where code is fetched and commands run.</span></div>
<div class="kv"><span class="k">Console Output</span><span class="v">The full text of one run.</span></div>
<div class="kv"><span class="k">Stage View</span><span class="v">Columns are stages, rows are builds.</span></div>
<div class="kv"><span class="k">Linter</span><span class="v">Checks a Jenkinsfile without running a build.</span></div>
<div class="kv"><span class="k">Lockfile</span><span class="v">package-lock.json, the exact versions that were chosen.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Declarative skeleton: <code>pipeline</code> wraps <code>agent</code> and <code>stages</code>; each <code>stage</code> has <code>steps</code>; <code>post</code> is optional.</li>
<li>Stages run in order; a <code>sh</code> command with a non-zero exit code skips the later stages.</li>
<li><code>npm ci</code> needs a <code>package-lock.json</code> that matches <code>package.json</code>.</li>
<li>Reading a red build: which stage, which command, what is the first error.</li>
<li>The linter checks skeleton, syntax and step parameters; labels, credentials, tools on the agent and mistakes inside <code>sh</code> strings need other checks.</li>
<li>Write declarative for new files and be able to read scripted for old ones.</li>
</ul>

<h3>Sources and further reading</h3>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/syntax/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline Syntax</span><span class="lc-sub">Required sections, agent forms, rules of the declarative skeleton.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/jenkinsfile/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Using a Jenkinsfile</span><span class="lc-sub">Checkout, sh exit codes, test and deploy stages.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/development/" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline Development Tools</span><span class="lc-sub">The two ways to call the linter, and Replay.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/pipeline/steps/workflow-durable-task-step/" target="_blank" rel="noopener">
  <span class="lc-ico">🐚</span>
  <span class="lc-body"><span class="lc-title">Jenkins — sh step reference</span><span class="lc-sub">Default -xe flags, returnStatus, returnStdout.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/pipeline-stage-view/" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Pipeline: Stage View plugin</span><span class="lc-sub">What the grid shows.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/pipeline-graph-view/" target="_blank" rel="noopener">
  <span class="lc-ico">🕸️</span>
  <span class="lc-body"><span class="lc-title">Pipeline Graph View plugin</span><span class="lc-sub">The graph behind Pipeline Overview.</span></span>
</a>
<a class="link-card" href="https://docs.npmjs.com/cli/v11/commands/npm-ci" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">npm — npm ci</span><span class="lc-sub">Lockfile requirement and how it differs from install.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">🔓</span>
  <span class="lc-body"><span class="lc-title">Codecov — security update</span><span class="lc-sub">The official account of the 2021 uploader incident.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.1 · Khung declarative</span>
<h2>Một Jenkinsfile declarative là một tờ lịch trình có khuôn: chạy ở đâu, qua những chặng nào, mỗi chặng làm gì</h2>
<p class="lead">Bài này trả lời: bốn chữ <code>pipeline</code>, <code>agent</code>, <code>stages</code>, <code>steps</code> nghĩa là gì và đặt ở đâu; declarative khác scripted chỗ nào; và khi build đỏ thì đọc gì trước. Học xong bạn tự viết được pipeline chạy <code>npm ci</code> rồi test, đọc được Console Output (nhật ký chữ của một lượt build) và Stage View (bảng ô theo chặng), và soát cú pháp trước khi đẩy.</p>

<p>Tình huống tuần đầu thực tập: mentor gửi một link build đỏ và nói "xem giúp anh đỏ ở đâu". Trên màn hình là vài trăm dòng chữ. Người biết khung của pipeline tìm ra chỗ hỏng bằng ba cú nhìn: chặng nào đỏ, lệnh nào trong chặng đó, dòng lỗi đầu tiên là gì.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-0-2-bon-tang">GitHub Actions 0.2 — Workflow, job, bước, runner</a> và <a href="/courses/github-actions/learn?lessonSlug=ga-2-4-buoc-ma-thoat">2.4 — Bước, mã thoát</a>: pipeline chia thành việc và bước, chạy trên một máy, và mã thoát khác 0 làm bước hỏng. Bài này không dạy lại. Nó đi vào cú pháp riêng của Jenkins.</p></div>

<p>Bài <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-8-bat-dau-tai-day">0.8</a> đã giới thiệu tên hai cú pháp, bài <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-4-freestyle-vs-pipeline">1.4</a> đã đưa Jenkinsfile vào Git. Bây giờ ta mở tệp đó ra và đọc từng dòng. Cần lab dựng ở bài <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">0.1</a> (agent có label <code>linux</code>, Node 22, repo <code>labflow</code>).</p>

<h3>Liên tưởng: lịch trình một chuyến xe in ra giấy</h3>
<p>Hãy coi Jenkinsfile là tờ lịch trình của hãng taxi. Đầu tờ ghi <em>loại xe nào được nhận chuyến</em> (<code>agent</code>). Thân tờ chia thành <em>các chặng</em> theo thứ tự (<code>stages</code>). Trong mỗi chặng là <em>từng việc cụ thể</em> (<code>steps</code>). Cuối tờ có mục <em>về bến thì làm gì</em> (<code>post</code>).</p>
<div class="kv-grid">
<div class="kv"><span class="k">pipeline (đường ống)</span><span class="v">Vỏ ngoài cùng của Jenkinsfile declarative. Chữ này phải là khối bao ngoài.</span></div>
<div class="kv"><span class="k">agent (máy làm việc)</span><span class="v">Pipeline hoặc một stage chạy ở đâu.</span></div>
<div class="kv"><span class="k">stages / stage (các chặng / một chặng)</span><span class="v">Mỗi stage là một nhóm việc có tên, hiện thành một cột trên giao diện.</span></div>
<div class="kv"><span class="k">steps / step (các bước / một bước)</span><span class="v">Một việc đơn lẻ, ví dụ <code>sh</code> (chạy lệnh shell) hay <code>echo</code> (in một dòng).</span></div>
</div>

<h3>Bộ khung: cái gì lồng trong cái gì</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">pipeline { }</span><span class="lz-v">Ngoài cùng. Bắt buộc.</span></div>
<div class="lz-layer"><span class="lz-k">  agent</span><span class="lz-v">Bắt buộc ở tầng pipeline. Từng stage có thể khai thêm agent riêng.</span></div>
<div class="lz-layer"><span class="lz-k">  stages { }</span><span class="lz-v">Bắt buộc. Chứa ít nhất một stage.</span></div>
<div class="lz-layer"><span class="lz-k">    stage('Ten') { }</span><span class="lz-v">Tên là chuỗi bắt buộc. Thân là <code>steps</code>, hoặc stage lồng/song song (bài sau).</span></div>
<div class="lz-layer"><span class="lz-k">      steps { }</span><span class="lz-v">Chứa một hay nhiều bước. Lệnh <code>sh</code> nằm ở đây, không nằm thẳng trong stage.</span></div>
<div class="lz-layer"><span class="lz-k">  post { }</span><span class="lz-v">Không bắt buộc. Chạy sau các stage, theo kết quả.</span></div>
</div>
<p>Tài liệu cú pháp của Jenkins nêu thêm hai luật hay vấp: <strong>không dùng dấu <code>;</code> để ngăn câu lệnh</strong> (mỗi câu một dòng), và trong các khối chỉ được có section, directive (chỉ thị, như <code>options</code> hay <code>when</code>), step hoặc phép gán. "Phép gán" ở đây là kiểu <code>TEN = 'gia tri'</code> trong khối <code>environment</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-2-dieu-kien">bài 2.2</a>), <strong>không phải</strong> khai biến Groovy bằng <code>def</code> trong <code>steps</code>:</p>
<pre><code class="language-text">// Được: phép gán trong environment
environment {
  APP_NAME = 'labflow'
}

// Bị từ chối: khai biến Groovy thẳng trong steps
steps {
  def name = 'labflow'
}</code></pre>
<p>Bạn cũng không viết <code>if</code> hay <code>for</code> trần trong khung này.</p>

<p>Đây là tệp của bài, thay Jenkinsfile hai stage ở lab 0.1 bằng ba stage:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  stages {
    stage('Install') {
      steps {
        sh 'npm ci'
      }
    }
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
  post {
    failure {
      echo 'Pipeline do: mo Console Output, tim dong loi DAU TIEN'
    }
  }
}</code></pre>
<p>(Tệp này không chạy trong bài: máy soạn không có Jenkins. Phía dưới ta chạy thật các lệnh <code>sh</code> của nó bằng một bộ chạy mô phỏng.)</p>
<table>
<thead><tr><th>Dòng</th><th>Đọc thành tiếng Việt</th></tr></thead>
<tbody>
<tr><td><code>agent { label 'linux' }</code></td><td>Tìm một máy dán nhãn <code>linux</code> (xem <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-2-controller-agent">bài 1.2</a>), chiếm một executor (suất chạy) trên đó.</td></tr>
<tr><td><code>stage('Install')</code></td><td>Chặng tên Install. Tên này hiện trên giao diện, nên đặt để người khác đọc là hiểu.</td></tr>
<tr><td><code>sh 'npm ci'</code></td><td>Chạy lệnh trong shell của agent. Mã thoát khác 0 thì bước hỏng.</td></tr>
<tr><td><code>post { failure { … } }</code></td><td>Chỉ khi pipeline hỏng mới chạy. Các điều kiện khác học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-5-post">bài 2.5</a>.</td></tr>
</tbody>
</table>
<p><strong>Mã nguồn đến từ đâu?</strong> Không có dòng nào kéo mã. Theo tài liệu, mặc định chỉ thị <code>agent</code> bảo đảm kho mã được checkout (lấy mã về thư mục làm việc) cho các stage sau. Điều này đúng khi job đọc Jenkinsfile từ Git. Muốn tắt thì có <code>options { skipDefaultCheckout() }</code>.</p>

<h3>agent: bốn cách khai bạn sẽ gặp</h3>
<table>
<thead><tr><th>Cách khai</th><th>Nghĩa</th><th>Gặp khi nào</th></tr></thead>
<tbody>
<tr><td><code>agent any</code></td><td>Máy rảnh nào cũng được</td><td>Ví dụ mẫu, Jenkins nhỏ</td></tr>
<tr><td><code>agent { label 'linux' }</code></td><td>Máy có nhãn đó; viết được biểu thức như <code>'linux &amp;&amp; docker'</code></td><td>Phổ biến ở công ty</td></tr>
<tr><td><code>agent none</code></td><td>Không cấp máy chung; mỗi stage phải tự khai <code>agent</code></td><td>Pipeline có bước chờ duyệt hoặc nhiều loại máy</td></tr>
<tr><td><code>agent { docker { image '…' } }</code></td><td>Chạy trong container</td><td>Học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-1-docker-agent">bài 3.1</a></td></tr>
</tbody>
</table>
<p><em>Nếu… thì sao</em> bạn đặt <code>agent</code> riêng cho từng stage? Hai stage có thể rơi vào hai máy khác nhau, và <code>node_modules</code> cài ở stage trước không có ở stage sau. Với một agent khai ở đầu, các stage dùng chung một workspace (thư mục làm việc).</p>

<h3>Declarative và scripted: tờ biểu mẫu và tờ giấy trắng</h3>
<p><strong>Declarative</strong> (khai báo) giống tờ biểu mẫu: có ô sẵn, điền đúng ô. <strong>Scripted</strong> (viết như chương trình) giống tờ giấy trắng: viết gì cũng được, bằng Groovy (ngôn ngữ chạy trên máy ảo Java). Cùng việc của bài, bản scripted có thể trông thế này:</p>
<pre><code class="language-text">node('linux') {
  stage('Checkout') {
    checkout scm
  }
  stage('Install') {
    sh 'npm ci'
  }
  for (name in ['test', 'smoke']) {
    stage(name) {
      sh "./ci/&#36;{name}.sh"
    }
  }
}</code></pre>
<p>(Không chạy trong bài — máy soạn không có Jenkins.) Để ý ba khác biệt: khối ngoài là <code>node</code>; phải tự gọi <code>checkout scm</code>; và vòng <code>for</code> đẻ ra tên stage lúc chạy. Muốn biết pipeline này có những chặng nào, bạn phải "chạy trong đầu" đoạn mã.</p>
<table>
<thead><tr><th></th><th>Declarative</th><th>Scripted</th></tr></thead>
<tbody>
<tr><td>Khối ngoài cùng</td><td><code>pipeline { }</code></td><td>Thường là <code>node { }</code></td></tr>
<tr><td>Cấu trúc</td><td>Cố định, được kiểm trước khi chạy</td><td>Tự do như chương trình</td></tr>
<tr><td>Xử lý sau build</td><td><code>post</code></td><td>Tự viết <code>try</code>/<code>finally</code> của Groovy</td></tr>
<tr><td>Cần logic lạ</td><td>Mở khối <code>script { }</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-6-groovy">bài 2.6</a>)</td><td>Viết thẳng</td></tr>
<tr><td>Giới hạn</td><td>Tài liệu ghi nhận một lỗi còn mở: mã trong khối <code>pipeline { }</code> bị giới hạn kích thước</td><td>Không chịu giới hạn đó</td></tr>
</tbody>
</table>
<p>Bên dưới, cả hai chạy trên cùng một hệ thống Pipeline. Tài liệu Jenkins mô tả declarative được thiết kế để viết và đọc dễ hơn. Khoá này chọn declarative cho mọi tệp mới. Scripted bạn vẫn phải <em>đọc được</em>, vì dự án cũ còn dùng.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chép đoạn mã trên mạng viết kiểu scripted vào giữa khung declarative.</strong> Một vòng <code>for</code>, một câu <code>if</code> hay <code>def x = …</code> đặt thẳng trong <code>steps</code> sẽ bị từ chối. Cách tránh: nhìn khối ngoài cùng của đoạn mã mẫu trước khi chép (<code>pipeline</code> hay <code>node</code>). Thật sự cần logic thì bọc trong <code>script { }</code>, hoặc tốt hơn: đưa logic vào một script trong <code>ci/</code> rồi gọi bằng <code>sh</code>.</p></div>

<h3>Chạy thử từng bước 1: npm ci, bước đầu tiên của stage đầu tiên</h3>
<p><code>npm ci</code> cài đúng những phiên bản ghi trong <code>package-lock.json</code> (tệp khoá phiên bản). Theo tài liệu npm: dự án <em>phải</em> có tệp khoá; <code>node_modules</code> cũ bị xoá trước khi cài; tệp khoá lệch <code>package.json</code> thì lệnh báo lỗi chứ không tự sửa. Đó là lý do CI dùng <code>ci</code> thay cho <code>install</code>.</p>
<p>LabFlow ở lab 0.1 không có thư viện phụ thuộc và chưa có tệp khoá. Tạo thư mục <code>jgc-lab/b21</code>, lưu tệp sau thành <code>01-npm-ci.sh</code>. Nó làm trên bản sao tạm của <code>../labflow</code>, không đụng repo thật:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dùng: ./01-npm-ci.sh [thư-mục-labflow]. Làm trên BẢN SAO tạm, không đụng repo thật.
set -euo pipefail
nguon="$(cd "&#36;{1:-../labflow}" &amp;&amp; pwd)"
tam="$(mktemp -d)"
trap 'rm -rf "$tam"' EXIT
cp -R "$nguon"/. "$tam"/
cd "$tam"
rm -f package-lock.json
export npm_config_audit=false npm_config_fund=false npm_config_update_notifier=false

echo "--- 1. npm ci khi CHƯA có package-lock.json"
npm ci &gt; ci.log 2&gt;&amp;1 &amp;&amp; ma=0 || ma=$?
grep -m1 -o 'The &#96;npm ci&#96; command can only install with an existing package-lock.json' ci.log
echo "mã thoát: $ma"

echo "--- 2. tạo tệp khoá một lần, rồi npm ci"
npm install --package-lock-only &gt; /dev/null
npm ci | sed 's/ in [0-9]*m*s$//'
./ci/test.sh

echo "--- 3. sửa package.json mà quên cập nhật tệp khoá"
mkdir thu-vien
echo '{ "name": "thu-vien", "version": "1.0.0" }' &gt; thu-vien/package.json
node -e '
const fs = require("node:fs");
const p = JSON.parse(fs.readFileSync("package.json"));
p.dependencies = { "thu-vien": "file:./thu-vien" };
fs.writeFileSync("package.json", JSON.stringify(p, null, 2));'
npm ci &gt; ci.log 2&gt;&amp;1 &amp;&amp; ma=0 || ma=$?
grep -E 'in sync|Missing:' ci.log | sed 's/^npm error //' | uniq
echo "mã thoát: $ma"</code></pre>
<p>Chạy <code>chmod +x 01-npm-ci.sh &amp;&amp; ./01-npm-ci.sh</code> (Windows: trong WSL). Output chạy thật trên máy soạn (macOS arm64, Node 26.8.1, npm 11.19.0):</p>
<div class="out">--- 1. npm ci khi CHƯA có package-lock.json
The &#96;npm ci&#96; command can only install with an existing package-lock.json
mã thoát: 1
--- 2. tạo tệp khoá một lần, rồi npm ci

up to date
== test LabFlow @ local ==
..
== xong ==
--- 3. sửa package.json mà quên cập nhật tệp khoá
&#96;npm ci&#96; can only install packages when your package.json and package-lock.json or npm-shrinkwrap.json are in sync. Please update your lock file with &#96;npm install&#96; before continuing.
Missing: thu-vien@1.0.0 from lock file
mã thoát: 1</div>
<p>Đọc ba đoạn. Chưa có tệp khoá: hỏng ngay. Có tệp khoá: chạy được, test xanh (hai dấu chấm là hai test). Thêm phụ thuộc mà quên cập nhật tệp khoá: hỏng, và dòng <code>Missing:</code> chỉ đúng thứ còn thiếu. Vì vậy trước khi đẩy Jenkinsfile mới, bạn phải <strong>commit <code>package-lock.json</code></strong>:</p>
<pre><code class="language-bash">cd jgc-lab/labflow
git switch -c bai-2-1
npm install --package-lock-only
git add package-lock.json
git commit -m "chore: them tep khoa cho npm ci"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong repo của bạn — cần thấy:</strong> một tệp <code>package-lock.json</code> mới được commit trên nhánh <code>bai-2-1</code>. <strong>Đạt khi:</strong> <code>npm ci</code> chạy ở thư mục <code>labflow</code> không báo lỗi.</p></div>

<h3>Chạy thử từng bước 2: soát khung trước khi chạy</h3>
<p>Vì declarative có khuôn cố định, máy đọc được nó mà không cần chạy. Để <em>thấy</em> bộ soát kiểm những gì, ta viết một bản mini. Tệp <code>doc-jf.mjs</code> đọc Jenkinsfile thành cây theo dấu ngoặc:</p>
<pre><code class="language-javascript">// Đọc Jenkinsfile thành cây theo dấu { }. KHÔNG hiểu Groovy: chỉ đủ cho khung declarative.
const MANH = /'''[&#92;s&#92;S]*?'''|'(?:&#92;&#92;.|[^'&#92;&#92;&#92;n])*'|"(?:&#92;&#92;.|[^"&#92;&#92;&#92;n])*"|&#92;/&#92;/[^&#92;n]*|&#92;/&#92;*[&#92;s&#92;S]*?&#92;*&#92;/|[&#92;s&#92;S]/g;

export function docCay(chu) {
  const goc = { head: '', dong: 0, con: [], chamPhay: [] };
  const chong = [goc];
  let dem = '', dongDau = 1, dong = 1, ngoac = 0;
  const chot = () =&gt; {
    if (dem.trim()) chong.at(-1).con.push({ head: dem.trim(), dong: dongDau, con: null });
    dem = '';
  };
  for (const [m] of chu.matchAll(MANH)) {
    if (m.startsWith('//') || m.startsWith('/*')) { /* bỏ chú thích */ }
    else if (m === '{') {
      const nut = { head: dem.trim(), dong: dem.trim() ? dongDau : dong, con: [] };
      chong.at(-1).con.push(nut);
      chong.push(nut);
      dem = '';
    } else if (m === '}') { chot(); chong.pop(); }
    else if (m === '&#92;n' &amp;&amp; ngoac === 0) chot();
    else {
      if (m === ';' &amp;&amp; ngoac === 0) goc.chamPhay.push(dong);
      if (m === '(') ngoac++;
      if (m === ')') ngoac--;
      if (!dem.trim()) dongDau = dong;
      dem += m;
    }
    dong += m.split('&#92;n').length - 1;
  }
  chot();
  if (chong.length !== 1) throw new Error('thiếu hoặc thừa dấu { }');
  return goc;
}

export const ten = (nut) =&gt; nut.head.split(/[&#92;s(]/)[0];
export const tim = (nut, t) =&gt; nut?.con?.find((c) =&gt; ten(c) === t);
export const tenStage = (nut) =&gt; nut.head.match(/&#92;(&#92;s*['"](.*)['"]&#92;s*&#92;)/)?.[1];</code></pre>
<p>Tệp <code>02-soat-khung.mjs</code> áp vài luật của trang Pipeline Syntax lên cây đó. Nó <strong>không hiểu Groovy</strong>, không biết step nào có thật, chỉ soát khung:</p>
<pre><code class="language-javascript">// Linter MINI cho khung declarative. Dùng: node 02-soat-khung.mjs tệp1 tệp2 …
import fs from 'node:fs';
import { docCay, ten, tim, tenStage } from './doc-jf.mjs';

const TRONG_PIPELINE = ['agent', 'stages', 'post', 'environment', 'options', 'parameters', 'triggers', 'tools', 'libraries'];
const TRONG_STAGE = ['steps', 'stages', 'parallel', 'matrix', 'agent', 'when', 'environment', 'post', 'options', 'tools', 'input', 'failFast'];
const THAN_STAGE = ['steps', 'stages', 'parallel', 'matrix'];

export function soat(chu) {
  const goc = docCay(chu);
  const p = tim(goc, 'pipeline');
  if (!p) return { loi: ['không có khối pipeline { } ở ngoài cùng: đây không phải declarative'], stage: [] };
  const loi = goc.chamPhay.map((d) =&gt; &#96;dòng &#36;{d}: dấu ; (mỗi câu lệnh phải ở một dòng riêng)&#96;);
  const stage = [];
  for (const c of p.con)
    if (!TRONG_PIPELINE.includes(ten(c))) loi.push(&#96;dòng &#36;{c.dong}: "&#36;{ten(c)}" không được đặt trực tiếp trong pipeline&#96;);
  if (!tim(p, 'agent')) loi.push('thiếu phần bắt buộc "agent" trong pipeline');
  const xet = (khoi, cha) =&gt; {
    const ds = khoi?.con?.filter((c) =&gt; ten(c) === 'stage') ?? [];
    if (!ds.length) loi.push(&#96;&#36;{cha}: cần ít nhất một stage&#96;);
    for (const s of ds) {
      const t = tenStage(s);
      stage.push(t);
      for (const c of s.con)
        if (!TRONG_STAGE.includes(ten(c))) loi.push(&#96;dòng &#36;{c.dong}: "&#36;{ten(c)}" nằm thẳng trong stage "&#36;{t}" (bước phải nằm trong steps)&#96;);
      const than = s.con.filter((c) =&gt; THAN_STAGE.includes(ten(c)));
      if (than.length !== 1) loi.push(&#96;stage "&#36;{t}": cần đúng một trong &#36;{THAN_STAGE.join('/')}, đang có &#36;{than.length}&#96;);
      else if (!than[0].con.length) loi.push(&#96;stage "&#36;{t}": &#36;{ten(than[0])} rỗng&#96;);
      else if (ten(than[0]) === 'stages' || ten(than[0]) === 'parallel') xet(than[0], &#96;stage "&#36;{t}"&#96;);
    }
  };
  if (!tim(p, 'stages')) loi.push('thiếu phần bắt buộc "stages" trong pipeline');
  else xet(tim(p, 'stages'), 'stages');
  return { loi, stage };
}

if (process.argv[1]?.endsWith('02-soat-khung.mjs')) {   // chỉ in khi chạy trực tiếp
  console.log('MÔ PHỎNG (không phải linter thật của Jenkins) — quy tắc theo jenkins.io/doc/book/pipeline/syntax/');
  for (const tep of process.argv.slice(2)) {
    const { loi, stage } = soat(fs.readFileSync(tep, 'utf8'));
    console.log(&#96;&#92;n&#36;{tep}: &#36;{loi.length ? &#96;&#36;{loi.length} lỗi&#96; : &#96;hợp lệ về KHUNG, stage: &#36;{stage.join(' → ')}&#96;}&#96;);
    for (const l of loi) console.log(&#96;  - &#36;{l}&#96;);
  }
}</code></pre>
<p>Tạo thêm bốn bản lỗi để thử: <code>Jenkinsfile.scripted</code> (chép ở trên), <code>Jenkinsfile.sai-label</code> (bản của bài, đổi <code>linux</code> thành <code>linx</code>), và hai tệp sau:</p>
<pre><code class="language-text">pipeline {
  stages {
    stage('Test') {
      steps {
        sh './ci/test.sh'
      }
    }
  }
}</code></pre>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  stages {
    stage('Test') {
      sh './ci/test.sh';
    }
  }
}</code></pre>
<p>Trước khi chạy, lưu Jenkinsfile ba stage ở trên (tên tệp <code>Jenkinsfile</code>) và <code>Jenkinsfile.scripted</code> vào <code>jgc-lab/b21</code>, cùng chỗ với <code>doc-jf.mjs</code>. Ba tệp lỗi còn lại cũng đặt ở đó. Thiếu tệp nào, Node sẽ dừng với lỗi <code>ENOENT</code> (không tìm thấy tệp).</p>
<p>Chạy <code>node 02-soat-khung.mjs Jenkinsfile Jenkinsfile.thieu-agent Jenkinsfile.quen-steps Jenkinsfile.scripted Jenkinsfile.sai-label</code>:</p>
<div class="out">MÔ PHỎNG (không phải linter thật của Jenkins) — quy tắc theo jenkins.io/doc/book/pipeline/syntax/

Jenkinsfile: hợp lệ về KHUNG, stage: Install → Test → Smoke

Jenkinsfile.thieu-agent: 1 lỗi
  - thiếu phần bắt buộc "agent" trong pipeline

Jenkinsfile.quen-steps: 3 lỗi
  - dòng 5: dấu ; (mỗi câu lệnh phải ở một dòng riêng)
  - dòng 5: "sh" nằm thẳng trong stage "Test" (bước phải nằm trong steps)
  - stage "Test": cần đúng một trong steps/stages/parallel/matrix, đang có 0

Jenkinsfile.scripted: 1 lỗi
  - không có khối pipeline { } ở ngoài cùng: đây không phải declarative

Jenkinsfile.sai-label: hợp lệ về KHUNG, stage: Install → Test → Smoke</div>
<p>Nhìn dòng cuối: <code>Jenkinsfile.sai-label</code> gõ nhầm <code>linx</code> mà vẫn "hợp lệ". Soát cú pháp không hỏi Jenkins xem có máy nào mang nhãn đó. Build thật sẽ <em>đứng chờ trong hàng đợi</em>, không đỏ ngay (cách đọc lý do chờ ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-2-controller-agent">bài 1.2</a>).</p>

<h3>Linter thật của Jenkins</h3>
<p><strong>Linter</strong> (bộ soát lỗi) của Jenkins chạy trên chính controller, nên nó biết các plugin đang cài. Nó không chỉ đếm dấu ngoặc và soát khung: linter thật dùng bộ kiểm declarative của Jenkins, còn bắt được <strong>tham số step sai hoặc thiếu</strong> (ví dụ <code>sh</code> được đưa một tham số mà step này không có). Nó vẫn không biết label hay credential có thật, và không đọc bên trong chuỗi <code>sh</code>. Đừng trông vào nó để bắt tên step gõ nhầm (như <code>ech</code> thay cho <code>echo</code>): trong mã bộ kiểm, tên step không tra ra được thì phần kiểm step bỏ qua (đọc mã, chưa thử trên Jenkins thật). Tài liệu đưa hai đường gọi và khuyên dùng đường SSH. Đường HTTP bạn đã gặp một lần ở bài 1.4; đây là đủ cả hai, chạy trong thư mục <code>labflow</code>:</p>
<pre><code class="language-bash"># 1) HTTP: JENKINS_AUTH có dạng ten_dang_nhap:api_token
read -rs JENKINS_AUTH
curl -sS -X POST --user "$JENKINS_AUTH" &#92;
  -F "jenkinsfile=&lt;Jenkinsfile" &#92;
  http://localhost:8080/pipeline-model-converter/validate

# 2) SSH (tài liệu khuyên dùng): cần bật SSH server của Jenkins và thêm khoá công khai vào tài khoản
ssh -p "$JENKINS_PORT" "$JENKINS_HOST" declarative-linter &lt; Jenkinsfile</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Jenkins) — trên máy bạn, cần thấy:</strong> với tệp đúng, tài liệu cho ví dụ trả lời <code>Jenkinsfile successfully validated.</code>; với tệp thiếu agent, câu trả lời có <code>Missing required section "agent"</code>. Đường SSH trong lab 0.1 chưa được bật, nên cứ dùng đường HTTP. <strong>Đạt khi:</strong> tệp của bài được báo hợp lệ và <code>Jenkinsfile.thieu-agent</code> bị báo lỗi.</p></div>
<p><code>read -rs</code> đọc giá trị bạn dán mà không hiện lên màn hình và không nằm trong lịch sử shell. <strong>API token</strong> (mã thay mật khẩu cho công cụ) tạo ở trang cấu hình tài khoản của bạn; đừng viết nó vào tệp trong repo.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Cửa 1</span><span class="lz-t">Linter</span><span class="lz-d">Khung, cú pháp declarative, tham số step sai hoặc thiếu. Không kiểm label, credential, bên trong chuỗi sh. Chạy trước khi commit.</span></div>
<div class="lz-step"><span class="lz-k">Cửa 2</span><span class="lz-t">ShellCheck</span><span class="lz-d">Lỗi shell trong script và khối sh nhiều dòng.</span></div>
<div class="lz-step"><span class="lz-k">Cửa 3</span><span class="lz-t">Build thử trên nhánh</span><span class="lz-d">Nhãn, credential, đường dẫn, phiên bản công cụ trên agent có thật không.</span></div>
</div>

<h3>Chạy thử từng bước 3: một build đi qua các stage</h3>
<p>Các stage chạy lần lượt. Tài liệu viết: bước <code>sh</code> chỉ cho đi tiếp khi lệnh trả mã 0, và stage Deploy chỉ chạy khi các stage trước thành công. Tệp <code>03-chay-mini.mjs</code> đóng vai Jenkins: đọc Jenkinsfile, chạy <strong>thật</strong> từng lệnh <code>sh</code> bằng <code>sh -xe</code> trên bản sao <code>labflow</code>, rồi cố ý làm hỏng một test ở build #2.</p>
<p>Nó giữ ba quy tắc: stage tuần tự; hỏng thì bỏ qua stage sau; <code>post</code> chạy theo kết quả. Nó bỏ qua: agent, checkout, plugin, trạng thái UNSTABLE, và chỉ in một số dòng chọn lọc.</p>
<pre><code class="language-javascript">// Bộ chạy MINI: đọc Jenkinsfile, chạy THẬT từng lệnh sh trên bản sao của labflow.
// Dùng: node 03-chay-mini.mjs [thư-mục-labflow]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { docCay, ten, tim, tenStage } from './doc-jf.mjs';

const nguon = path.resolve(process.argv[2] ?? '../labflow');
const lam = fs.mkdtempSync(path.join(os.tmpdir(), 'jgc-'));   // đóng vai workspace
fs.cpSync(nguon, lam, { recursive: true });
const env = { ...process.env, PORT: '20420', npm_config_audit: 'false', npm_config_fund: 'false', npm_config_update_notifier: 'false' };
if (!fs.existsSync(path.join(lam, 'package-lock.json')))
  execFileSync('npm', ['install', '--package-lock-only'], { cwd: lam, env, stdio: 'ignore' });

const p = tim(docCay(fs.readFileSync(path.join(lam, 'Jenkinsfile'), 'utf8')), 'pipeline');
const stages = tim(p, 'stages').con;
const chuoi = (cau) =&gt; cau.match(/'([^']*)'/)[1];
const lichSu = [];

function build(so) {
  console.log(&#96;&#92;n===== build #&#36;{so}&#96;);
  const o = {};
  let hong = false;
  for (const s of stages) {
    const t = tenStage(s);
    if (hong) { console.log(&#96;[&#36;{t}] BỎ QUA vì stage trước hỏng&#96;); o[t] = 'bỏ qua'; continue; }
    const t0 = performance.now();
    for (const b of tim(s, 'steps').con) {
      const r = spawnSync('sh', ['-xe', '-c', &#96;exec 2&gt;&amp;1&#92;n&#36;{chuoi(b.head)}&#96;], { cwd: lam, env, encoding: 'utf8', timeout: 15000 });
      const dong = r.stdout.split('&#92;n').filter((d) =&gt; /^&#92;+ (npm|&#92;.&#92;/ci)|up to date|^==|^[.X]+$|^SMOKE|^&#92;d{3} &#92;/|^✖ (?!failing)/.test(d));
      console.log(&#96;[&#36;{t}] sh &#36;{chuoi(b.head)}&#96;);
      for (const d of dong) console.log(&#96;    &#36;{d}&#96;);
      console.log(&#96;    → mã thoát &#36;{r.status}&#96;);
      if (r.status !== 0) { hong = true; break; }
    }
    o[t] = &#96;&#36;{hong ? 'ĐỎ' : 'xanh'} &#36;{((performance.now() - t0) / 1000).toFixed(1)}s&#96;;
  }
  const post = tim(p, 'post');
  for (const dk of post?.con ?? [])
    if (ten(dk) === 'always' || ten(dk) === (hong ? 'failure' : 'success'))
      for (const b of dk.con) console.log(&#96;[post &#36;{ten(dk)}] &#36;{chuoi(b.head)}&#96;);
  console.log(&#96;Kết quả: &#36;{hong ? 'FAILURE' : 'SUCCESS'}&#96;);
  lichSu.push({ so, ...o });
}

console.log('MÔ PHỎNG (không phải Jenkins thật) — thứ tự theo jenkins.io/doc/book/pipeline/jenkinsfile/; lệnh sh chạy thật');
const tep = path.join(lam, 'src/dat-phong.mjs');
const goc = fs.readFileSync(tep, 'utf8');
try {
  build(1);
  fs.writeFileSync(tep, goc.replace('b.tu &lt; a.den', 'b.tu &lt;= a.den'));   // cố ý làm hỏng
  build(2);
  fs.writeFileSync(tep, goc);
  build(3);
  console.log('&#92;n--- bảng kiểu Stage View (mới nhất ở trên) ---');
  const cot = stages.map(tenStage);
  const hang = (a) =&gt; a.map((x) =&gt; String(x).padEnd(12)).join('').trimEnd();
  console.log(hang(['build', ...cot]));
  for (const b of lichSu.reverse()) console.log(hang([&#96;#&#36;{b.so}&#96;, ...cot.map((c) =&gt; b[c])]));
} finally {
  fs.rmSync(lam, { recursive: true, force: true });
}</code></pre>
<p>Đặt <code>Jenkinsfile</code> của bài vào <code>../labflow</code> rồi chạy <code>node 03-chay-mini.mjs ../labflow</code> (cần cổng 20420 còn trống). Output của <em>một lần chạy</em> trên máy soạn; thời gian trên máy bạn sẽ khác:</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — thứ tự theo jenkins.io/doc/book/pipeline/jenkinsfile/; lệnh sh chạy thật

===== build #1
[Install] sh npm ci
    + npm ci
    up to date in 140ms
    → mã thoát 0
[Test] sh ./ci/test.sh
    + ./ci/test.sh
    == test LabFlow @ local ==
    ..
    == xong ==
    → mã thoát 0
[Smoke] sh ./ci/smoke.sh
    + ./ci/smoke.sh
    200 /health
    200 /api/phong
    200 /api/trung?phong=A1&amp;tu=8&amp;den=10
    SMOKE OK
    → mã thoát 0
Kết quả: SUCCESS

===== build #2
[Install] sh npm ci
    + npm ci
    up to date in 142ms
    → mã thoát 0
[Test] sh ./ci/test.sh
    + ./ci/test.sh
    == test LabFlow @ local ==
    .X
    ✖ lịch nối đuôi nhau thì không trùng (0.498ms)
    → mã thoát 1
[Smoke] BỎ QUA vì stage trước hỏng
[post failure] Pipeline do: mo Console Output, tim dong loi DAU TIEN
Kết quả: FAILURE

===== build #3
[Install] sh npm ci
    + npm ci
    up to date in 128ms
    → mã thoát 0
[Test] sh ./ci/test.sh
    + ./ci/test.sh
    == test LabFlow @ local ==
    ..
    == xong ==
    → mã thoát 0
[Smoke] sh ./ci/smoke.sh
    + ./ci/smoke.sh
    200 /health
    200 /api/phong
    200 /api/trung?phong=A1&amp;tu=8&amp;den=10
    SMOKE OK
    → mã thoát 0
Kết quả: SUCCESS

--- bảng kiểu Stage View (mới nhất ở trên) ---
build       Install     Test        Smoke
#3          xanh 0.2s   xanh 0.1s   xanh 1.1s
#2          xanh 0.2s   ĐỎ 0.1s     bỏ qua
#1          xanh 0.2s   xanh 0.2s   xanh 1.1s</div>
<p>Xem build #2. Install xanh. Test đỏ, mã thoát 1, và dòng <code>✖</code> chỉ tên test hỏng (bản Node khác có thể in phần lỗi hơi khác). Smoke <em>không chạy</em>. Khối <code>post failure</code> in lời nhắn. Build #3 trả mã cũ về thì xanh lại.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Xin máy</span><span class="lz-d">Build vào hàng đợi, chờ agent có nhãn phù hợp còn executor.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Checkout</span><span class="lz-d">Mã được lấy về workspace trên agent.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Stage lần lượt</span><span class="lz-d">Install → Test → Smoke. Một bước hỏng thì các stage sau bị bỏ qua.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">post</span><span class="lz-d">Chạy theo kết quả: failure, success, always…</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Kết quả</span><span class="lz-d">Trả executor, ghi SUCCESS hoặc FAILURE vào lịch sử.</span></div>
</div>

<h3>Đọc Console Output trên Jenkins thật</h3>
<p>Tạo job để chạy nhánh của bài: đẩy nhánh lên GitLab, rồi <strong>New Item</strong> → <code>labflow-b21</code> → Pipeline → <em>Pipeline script from SCM</em>, cấu hình như lab 0.1 nhưng Branch Specifier là <code>*/bai-2-1</code>.</p>
<pre><code class="language-bash">cd jgc-lab/labflow          # đang ở nhánh bai-2-1
# chép Jenkinsfile của bài vào đây, rồi:
git add Jenkinsfile
git commit -m "ci: stage Install, Test, Smoke"
git push -u origin bai-2-1</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Jenkins) — trên máy bạn, cần thấy:</strong> bấm Build Now, mở số build rồi <strong>Console Output</strong>. Log cho biết build chạy trên <code>agent1</code>, lấy mã từ Git, rồi lần lượt vào Install, Test, Smoke; mỗi lệnh <code>sh</code> được in ra với dấu <code>+</code> phía trước, sau đó là output của nó; cuối log là trạng thái chung. <strong>Đạt khi:</strong> build xanh, có <code>SMOKE OK</code>. Sau đó đẩy một commit đổi <code>b.tu &lt; a.den</code> thành <code>b.tu &lt;= a.den</code>: build đỏ ở Test, Smoke không chạy, có lời nhắn của <code>post</code>. Hoàn tác.</p></div>
<p>Dấu <code>+</code> đến từ cờ <code>-x</code>: theo tài liệu bước <code>sh</code>, mặc định shell chạy với <code>-xe</code> (<code>-x</code> in lệnh trước khi chạy, <code>-e</code> dừng ở lệnh hỏng). Bài <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-9-bat-dau-khi-khong-co">0.9</a> đã cho thấy cờ này mất đi khi nào.</p>
<p>Cách đọc log đỏ, theo thứ tự:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Kéo xuống cuối</div><div class="lz-nsub">Xem trạng thái và câu lỗi cuối, ví dụ script trả về mã thoát nào.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tìm stage hỏng đầu tiên</div><div class="lz-nsub">Các dòng đánh dấu của Pipeline cho biết đang ở trong stage nào. Stage sau bị bỏ qua chỉ là hệ quả.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tìm dòng + cuối cùng trước lỗi</div><div class="lz-nsub">Đó là bước <code>sh</code> đã hỏng. Nếu bước đó gọi tệp script, lệnh bên trong không có dòng <code>+</code> (bài 0.9), nên đọc tiếp output của script để tìm lỗi đầu tiên.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Đọc lỗi ĐẦU TIÊN của bước đó</div><div class="lz-nsub">Với pipeline của bài, đó là output sau dòng <code>+ ./ci/test.sh</code>. Rồi chạy lại đúng lệnh <code>sh</code> trên máy mình.</div></div></div>
</div>

<h3>Đọc Stage View và Pipeline Overview</h3>
<p><strong>Stage View</strong> (plugin <em>Pipeline: Stage View</em>) hiện trên trang job một bảng: mỗi cột một stage, mỗi hàng một lượt build, mỗi ô có thời gian và nút xem log của riêng stage đó. Bảng cuối output mô phỏng ở trên bắt chước đúng cách đọc ấy: đọc <strong>theo hàng</strong> để biết một build hỏng ở đâu; đọc <strong>theo cột</strong> để biết một stage dạo này hay đỏ hay chậm dần.</p>
<p>Một chỗ dễ lạc: danh sách plugin gợi ý của Jenkins (tệp trên nhánh phát triển chính, đọc ngày 08/12/2026) có <em>Pipeline Graph View</em> chứ không có <em>Stage View</em>. Nên sau khi "Install suggested plugins" có thể bạn thấy đồ thị ở mục <strong>Pipeline Overview</strong>, không thấy bảng. Muốn có bảng thì vào Manage Jenkins → Plugins, cài <em>Pipeline: Stage View</em>. Ở công ty, bạn dùng cái đội đã cài.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài — trên máy bạn, cần thấy:</strong> sau vài lượt build, có chỗ nhìn từng stage (bảng Stage View, hoặc đồ thị Pipeline Overview). Ngoài ba stage bạn viết, có thể thấy thêm các stage do declarative tự thêm cho việc lấy mã và việc <code>post</code>. <strong>Đạt khi:</strong> bạn bấm vào đúng ô/nút đỏ và đọc được log chỉ của stage đó.</p></div>

<h3>Linter không nhìn vào trong chuỗi sh</h3>
<p>Với Jenkins, <code>sh '''…'''</code> chỉ là một chuỗi. Lỗi shell trong đó linter khung không thấy. Tệp thử:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  stages {
    stage('Test') {
      steps {
        sh '''
          cd $THU_MUC_APP
          npm ci
          npm test
        '''
      }
    }
  }
}</code></pre>
<p>Tệp <code>04-soat-sh.mjs</code> rút khối đó ra cho ShellCheck (công cụ soát script shell, cài theo lab 0.1) đọc, rồi chạy thử hai cách viết <code>cd</code> khi biến chưa được đặt:</p>
<pre><code class="language-javascript">// Linter khung không nhìn vào trong chuỗi sh. Rút các khối sh ''' ra cho ShellCheck đọc.
// Dùng: node 04-soat-sh.mjs Jenkinsfile.nhieu-dong
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { soat } from './02-soat-khung.mjs';

const chu = fs.readFileSync(process.argv[2], 'utf8');
console.log(&#96;linter khung (mô phỏng): &#36;{soat(chu).loi.length} lỗi&#96;);
let so = 0;
for (const [, than] of chu.matchAll(/sh '''&#92;n([&#92;s&#92;S]*?)'''/g)) {
  so++;
  const lui = than.match(/^ */)[0].length;
  const script = '#!/bin/sh -xe&#92;n' + than.split('&#92;n').map((d) =&gt; d.slice(lui)).join('&#92;n');
  const r = spawnSync('shellcheck', ['-f', 'gcc', '-'], { input: script, encoding: 'utf8' });
  console.log(&#96;--- khối sh số &#36;{so}: ShellCheck (thật), mã thoát &#36;{r.status}&#96;);
  process.stdout.write(r.stdout.replace(/^-:/gm, 'dòng '));
}

// Cùng lỗi đó chạy THẬT khi biến THU_MUC_APP không được đặt (HOME là thư mục giả)
const nha = fs.mkdtempSync(path.join(os.tmpdir(), 'nha-'));
for (const [nhan, lenh] of [['không nháy', 'cd $THU_MUC_APP'], ['bắt buộc có', 'cd "&#36;{THU_MUC_APP:?chua dat bien}"']]) {
  const r = spawnSync('sh', ['-xe', '-c', &#96;exec 2&gt;&amp;1&#92;n&#36;{lenh}&#92;npwd&#96;], { env: { PATH: process.env.PATH, HOME: nha }, cwd: import.meta.dirname, encoding: 'utf8' });
  const noi = r.stdout.includes(path.basename(nha)) ? 'đã nhảy về HOME của agent rồi chạy tiếp' : 'dừng ngay, không chạy tiếp';
  console.log(&#96;&#36;{nhan}: &#36;{lenh} → mã thoát &#36;{r.status}, &#36;{noi}&#96;);
}
fs.rmSync(nha, { recursive: true, force: true });</code></pre>
<p>Chạy <code>node 04-soat-sh.mjs Jenkinsfile.nhieu-dong</code>:</p>
<div class="out">linter khung (mô phỏng): 0 lỗi
--- khối sh số 1: ShellCheck (thật), mã thoát 1
dòng 2:4: note: Double quote to prevent globbing and word splitting. [SC2086]
không nháy: cd $THU_MUC_APP → mã thoát 0, đã nhảy về HOME của agent rồi chạy tiếp
bắt buộc có: cd "&#36;{THU_MUC_APP:?chua dat bien}" → mã thoát 1, dừng ngay, không chạy tiếp</div>
<p>Khung không lỗi. ShellCheck nhắc đặt nháy ở dòng 2. Lần chạy thật cho thấy vì sao đáng sợ: biến rỗng và không nháy thì <code>cd</code> không có tham số, shell nhảy về HOME rồi <strong>chạy tiếp với mã 0</strong>; <code>-e</code> không cứu được. Cú pháp <code>&#36;{TEN:?loi nhan}</code> buộc biến phải có.</p>
<p>Cách làm gọn nhất vẫn là của khoá này: Jenkinsfile chỉ gọi script trong <code>ci/</code>. Script thì chạy được trên máy bạn, soát được bằng ShellCheck, và dùng lại được ở GitHub Actions lẫn GitLab CI.</p>

<h3>Nếu… thì sao</h3>
<ul>
<li><strong>Nếu test hỏng mà vẫn muốn Smoke chạy?</strong> Đừng thêm <code>|| true</code> một cách mù quáng. Tài liệu có ví dụ dùng nó cùng bước <code>junit</code> để build thành <em>unstable</em> (không ổn định, màu vàng); không có <code>junit</code> thì test đỏ hoá xanh. Học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-5-post">bài 2.5</a>.</li>
<li><strong>Nếu muốn lint và test chạy cùng lúc?</strong> Đó là <code>parallel</code>, ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-3-song-song">bài 2.3</a>.</li>
<li><strong>Nếu muốn stage chỉ chạy trên main?</strong> <code>when</code>, ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-2-dieu-kien">bài 2.2</a>.</li>
<li><strong>Nếu <code>npm</code> không tìm thấy?</strong> Agent chưa cài Node, hoặc build rơi vào máy khác. Xem log đầu build chạy trên máy nào.</li>
<li><strong>Nếu agent none ở trên mà quên agent ở một stage?</strong> Stage đó không có máy để chạy; khai <code>agent</code> cho từng stage.</li>
</ul>

<h3>Góc kẻ xấu: mỗi dòng sh là một lệnh chạy trên máy công ty</h3>
<p>Ai sửa được Jenkinsfile là chạy được lệnh trên agent (bài 1.4). Thêm một chỗ cần canh: dòng tải script từ mạng rồi chạy ngay. Vụ <strong>Codecov</strong> (thông báo chính thức năm 2021): script Bash Uploader mà nhiều pipeline tải về đã bị sửa để gửi biến môi trường của CI, trong đó có bí mật, ra ngoài; khách hàng phải xoay (thay mới) toàn bộ bí mật CI. Bài học khi viết stage: không <code>curl … | sh</code>; công cụ cài sẵn trong ảnh agent với phiên bản ghim; có người review mọi dòng <code>sh</code> mới.</p>
<p>Và vì <code>-x</code> in lệnh ra log, đừng đặt mật khẩu trong dòng lệnh. Cách dùng credential an toàn học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-3-ro-ri">bài 4.3</a>.</p>

<h3>cuongthai.com: có cần Jenkinsfile không</h3>
<p>Hiện GitHub Actions lo lint và typecheck, còn deploy chạy bằng <code>deploy-nha.sh</code>. Trình tự đó đã là một "pipeline" viết bằng shell: build ảnh ở máy nhà, đẩy, VPS kéo về, smoke test. Khung stage giải quyết điều script khó cho thấy: <em>đang ở chặng nào, chặng nào hỏng, lịch sử ra sao</em>. Nhưng một người, một máy build, thì dựng và vá một Jenkins tốn hơn lợi ích. Đáng dùng khi nhiều người cùng cần thấy và bấm một quy trình, hoặc khách hàng đã chọn Jenkins.</p>
<div class="note-ct"><p>Ngày 02/07/2026, production chạy một bản build cũ thiếu route nên trả 404; sau đó dự án thêm smoke test chặn 404. Trong pipeline, đó chính là một stage đứng sau deploy: có tên, có log riêng, đỏ thì ai cũng thấy.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Jenkinsfile nằm trong repo, đổi qua merge request, được review như mã. Nhiều đội bắt chạy linter trước khi xin review.</li>
<li>Tên stage thống nhất giữa các dự án (Install, Test, Build, Scan, Deploy) để ai cũng đọc được bảng của nhau.</li>
<li><code>agent</code> chọn theo label, không theo tên máy; build không chạy trên controller.</li>
<li>Jenkinsfile mỏng: logic nằm ở script trong repo, phần lặp giữa nhiều repo đưa vào <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-1-shared-library">shared library</a> (thư viện pipeline dùng chung).</li>
<li>Việc intern hay được giao: "sửa pipeline đỏ", "thêm một stage lint", "chuyển job freestyle sang Jenkinsfile". Cả ba đều bắt đầu bằng đọc đúng khung và đúng log.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) "Declarative và scripted khác gì?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> Declarative bắt đầu bằng <code>pipeline { }</code>, có khung cố định (agent, stages, steps, post), dễ đọc và được kiểm trước khi chạy. Scripted thường bắt đầu bằng <code>node { }</code>, là Groovy tự do hơn. Cả hai chạy trên cùng hệ thống Pipeline.</li>
<li><em>Đào sâu: "vì sao đội lại chọn declarative?"</em> Người không rành Groovy vẫn review được, máy soát được khung.</li>
<li><em>Lỗi hay gặp:</em> "scripted cũ, không dùng được nữa". Nó vẫn dùng được và còn trong nhiều dự án.</li>
</ul>
<p><strong>2. (Intern/fresher) "Build đỏ, bạn làm gì đầu tiên?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> Xem stage nào đỏ, mở log của stage đó, tìm lệnh hỏng và lỗi đầu tiên, so với lượt xanh gần nhất (commit nào đổi, chạy trên agent nào), rồi chạy lại lệnh ở máy mình.</li>
<li><em>Đào sâu: "vì sao không bấm chạy lại luôn?"</em> Chạy lại mà không đọc thì mất manh mối và che lỗi chập chờn.</li>
<li><em>Lỗi hay gặp:</em> chỉ đọc dòng cuối rồi đoán.</li>
</ul>
<p><strong>3. (1–2 năm) "Vì sao CI dùng npm ci, và nó hỏng khi nào?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> Nó cài đúng theo tệp khoá, xoá <code>node_modules</code> cũ, không tự sửa tệp khoá. Hỏng khi thiếu tệp khoá hoặc tệp khoá lệch <code>package.json</code>.</li>
<li><em>Đào sâu: "vậy sửa thế nào?"</em> Cập nhật tệp khoá trên máy bằng <code>npm install</code>, review khác biệt, commit. Không đổi pipeline sang <code>npm install</code> để né.</li>
<li><em>Lỗi hay gặp:</em> "ci là viết tắt của cài nhanh hơn" mà không nói được tính tái lập.</li>
</ul>
<p><strong>4. (3+ năm) "Linter xanh mà pipeline vẫn hỏng: những lớp lỗi nào lọt?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> Môi trường (nhãn không có máy, thiếu công cụ, credential sai ID), tên step gõ nhầm, lỗi shell trong chuỗi <code>sh</code>, lỗi Groovy lúc chạy trong <code>script</code>, và lỗi logic như nuốt mã thoát.</li>
<li><em>Đào sâu: "giảm bằng cách nào?"</em> Giữ logic trong script có test, ShellCheck trong pipeline, thử trên nhánh hoặc Jenkins thử trước khi đổi shared library.</li>
<li><em>Lỗi hay gặp:</em> coi linter là bằng chứng pipeline đúng.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Trong <code>jgc-lab/b21</code>, tạo <code>01-npm-ci.sh</code> và chạy.</li>
<li>Tạo <code>doc-jf.mjs</code>, <code>02-soat-khung.mjs</code> và <code>Jenkinsfile.quen-steps</code>. Sửa tệp lỗi tới khi bộ soát mini báo hợp lệ.</li>
<li>Thêm một stage tên <code>Check</code> (bước <code>sh 'node --check src/server.mjs'</code>) trước <code>Test</code> trong Jenkinsfile của <code>../labflow</code>. Đoán bảng cuối có mấy cột rồi chạy <code>03-chay-mini.mjs</code>.</li>
<li>Nếu lab Jenkins đang bật: gọi linter HTTP, đẩy nhánh <code>bai-2-1</code>, chạy job, mở log của stage Test.</li>
</ol><p><strong>Đạt khi:</strong> bước 1 in hai lần <code>mã thoát: 1</code> và một lần <code>== xong ==</code>; bước 2 in <code>hợp lệ về KHUNG, stage: Test</code>; bước 3 bảng có bốn cột stage và build #2 vẫn đỏ ở Test, Smoke bị bỏ qua (cột Check xanh); bước 4 (nếu làm) build xanh có <code>SMOKE OK</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Declarative Pipeline (pipeline kiểu khai báo)</span><span class="v">Cú pháp có khung cố định, bắt đầu bằng pipeline { }.</span></div>
<div class="kv"><span class="k">Scripted Pipeline (pipeline viết như chương trình)</span><span class="v">Cú pháp Groovy tự do hơn, thường bắt đầu bằng node { }.</span></div>
<div class="kv"><span class="k">Section / Directive (mục / chỉ thị)</span><span class="v">Các khối khai báo của khung, như agent, stages, options.</span></div>
<div class="kv"><span class="k">Workspace (thư mục làm việc)</span><span class="v">Nơi mã được lấy về và lệnh chạy trên agent.</span></div>
<div class="kv"><span class="k">Console Output (nhật ký build)</span><span class="v">Toàn bộ chữ của một lượt chạy.</span></div>
<div class="kv"><span class="k">Stage View (bảng theo stage)</span><span class="v">Cột là stage, hàng là lượt build.</span></div>
<div class="kv"><span class="k">Linter (bộ soát cú pháp)</span><span class="v">Kiểm Jenkinsfile mà không chạy build.</span></div>
<div class="kv"><span class="k">Lockfile (tệp khoá phiên bản)</span><span class="v">package-lock.json, ghi chính xác phiên bản đã chọn.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Khung declarative: <code>pipeline</code> bọc <code>agent</code> và <code>stages</code>; mỗi <code>stage</code> có <code>steps</code>; <code>post</code> tuỳ chọn.</li>
<li>Stage chạy lần lượt; một lệnh <code>sh</code> trả mã khác 0 thì các stage sau bị bỏ qua.</li>
<li><code>npm ci</code> cần <code>package-lock.json</code> khớp với <code>package.json</code>.</li>
<li>Đọc build đỏ: stage nào, lệnh nào, lỗi đầu tiên là gì.</li>
<li>Linter soát khung, cú pháp và tham số step; nhãn, credential, công cụ trên agent và lỗi trong chuỗi <code>sh</code> phải kiểm bằng cách khác.</li>
<li>Viết declarative cho tệp mới, đọc được scripted cho tệp cũ.</li>
</ul>

<h3>Nguồn và đọc thêm</h3>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/syntax/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline Syntax</span><span class="lc-sub">Phần bắt buộc, các kiểu agent, luật của khung declarative.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/jenkinsfile/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Using a Jenkinsfile</span><span class="lc-sub">Checkout, mã thoát của sh, stage test và deploy.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/development/" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline Development Tools</span><span class="lc-sub">Hai cách gọi linter, và Replay.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/pipeline/steps/workflow-durable-task-step/" target="_blank" rel="noopener">
  <span class="lc-ico">🐚</span>
  <span class="lc-body"><span class="lc-title">Jenkins — sh step reference</span><span class="lc-sub">Cờ -xe mặc định, returnStatus, returnStdout.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/pipeline-stage-view/" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">Pipeline: Stage View plugin</span><span class="lc-sub">Bảng stage hiện những gì.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/pipeline-graph-view/" target="_blank" rel="noopener">
  <span class="lc-ico">🕸️</span>
  <span class="lc-body"><span class="lc-title">Pipeline Graph View plugin</span><span class="lc-sub">Đồ thị đứng sau mục Pipeline Overview.</span></span>
</a>
<a class="link-card" href="https://docs.npmjs.com/cli/v11/commands/npm-ci" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">npm — npm ci</span><span class="lc-sub">Yêu cầu tệp khoá và khác install thế nào.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">🔓</span>
  <span class="lc-body"><span class="lc-title">Codecov — security update</span><span class="lc-sub">Thông báo chính thức về sự cố uploader năm 2021.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.2 — when, environment, parameters and options|||2.2 — when, environment, parameters và options",
      slug: "jgc-2-2-dieu-kien",
      type: "LESSON",
      isFreePreview: true,
      description: "Điều khiển Jenkinsfile: chạy stage theo nhánh/tag, biến môi trường và tham số build, timeout, retry, chống chạy chồng và giữ đĩa bằng buildDiscarder.",
      content: `${SL('jgc-02-2')}
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.2 · Conditions, variables, parameters, limits</span>
<h2>Four directives decide which stage runs, with which values, for how long, and what is kept afterwards</h2>
<p class="lead">This lesson answers: how to let only <code>main</code> deploy to staging and only a tag touch production; how environment variables differ from build parameters; and which lines stop hung builds, overlapping builds and a full disk. Afterwards you can read the top part of a company Jenkinsfile and predict which stage will be skipped.</p>

<p>A first-week internship scene: your mentor asks "I merged to main, why is the Deploy stage grey?". There is no error to read, because that stage is not red, it was <em>skipped</em>. To answer, you must read its condition and know which variables Jenkins set for that build.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-3-5-dieu-kien">GitHub Actions 3.5 — conditions in practice</a> and <a href="/courses/github-actions/learn?lessonSlug=ga-7-2-concurrency">7.2 — concurrency</a>: conditions decide which parts of a pipeline run, and overlapping runs must be handled explicitly because nothing makes them safe by itself. This lesson does not repeat that. It goes into four Jenkins directives: <code>when</code>, <code>environment</code>, <code>parameters</code>, <code>options</code>.</p></div>

<p>We continue from the three-stage skeleton of <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-1-cau-truc">lesson 2.1</a>. You need the lab from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a> (agent labelled <code>linux</code>, repository <code>labflow</code> with <code>package-lock.json</code> committed) and the Multibranch job from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-4-freestyle-vs-pipeline">lesson 1.4</a>.</p>

<h3>Analogy: four extra lines on the trip sheet</h3>
<div class="kv-grid">
<div class="kv"><span class="k">when</span><span class="v">"Drive the airport leg only if the passenger has a flight." A false condition drops the leg; the trip has not failed.</span></div>
<div class="kv"><span class="k">environment</span><span class="v">The notice stuck inside the car: everyone in it can read the company name and dispatch number.</span></div>
<div class="kv"><span class="k">parameters</span><span class="v">The boxes the customer fills in when ordering: where to, child seat or not.</span></div>
<div class="kv"><span class="k">options</span><span class="v">Company rules: cancel overlong trips, one car never takes two trips, keep the logbook for 30 days.</span></div>
</div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">pipeline → options</span><span class="lz-v">Apply to the whole run: timeout, disableConcurrentBuilds, buildDiscarder.</span></div>
<div class="lz-layer"><span class="lz-k">pipeline → parameters</span><span class="lz-v">Declared only once, at pipeline level.</span></div>
<div class="lz-layer"><span class="lz-k">pipeline → environment</span><span class="lz-v">Visible to every step of every stage.</span></div>
<div class="lz-layer"><span class="lz-k">  stage → when</span><span class="lz-v">Stage level only. Decides whether this stage runs.</span></div>
<div class="lz-layer"><span class="lz-k">  stage → options</span><span class="lz-v">A subset: timeout, retry, timestamps, skipDefaultCheckout.</span></div>
<div class="lz-layer"><span class="lz-k">  stage → environment</span><span class="lz-v">Visible only to steps of this stage.</span></div>
</div>

<h3>The lesson file: a LabFlow pipeline with conditions</h3>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  options {
    timeout(time: 15, unit: 'MINUTES')
    disableConcurrentBuilds()
    buildDiscarder(logRotator(numToKeepStr: '20', daysToKeepStr: '30', artifactNumToKeepStr: '5'))
  }
  parameters {
    choice(name: 'DICH', choices: ['staging', 'production'], description: 'Noi deploy')
    booleanParam(name: 'CHAY_SMOKE', defaultValue: true, description: 'Chay smoke test')
  }
  environment {
    APP_NAME = 'labflow'
    PORT = '3000'
  }
  stages {
    stage('Install') {
      steps {
        retry(3) {
          sh 'npm ci'
        }
      }
    }
    stage('Test') {
      steps {
        sh './ci/test.sh'
      }
    }
    stage('Smoke') {
      when {
        expression { params.CHAY_SMOKE }
      }
      options {
        timeout(time: 2, unit: 'MINUTES')
      }
      environment {
        PORT = '20430'
      }
      steps {
        sh './ci/smoke.sh'
      }
    }
    stage('Deploy staging') {
      when {
        branch 'main'
        equals expected: 'staging', actual: params.DICH
      }
      steps {
        sh './ci/deploy-gia.sh'
      }
    }
    stage('Deploy production') {
      when {
        tag 'v*'
        equals expected: 'production', actual: params.DICH
      }
      steps {
        sh './ci/deploy-gia.sh'
      }
    }
  }
}</code></pre>
<p>(Not run in this lesson — the authoring machine has no Jenkins. Its rules are simulated below by reading this very file.) A <strong>fake deploy</strong> only prints what it would do; real deployment comes in chapters 8 and 9. The script <code>ci/deploy-gia.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# FAKE deploy: only prints what it would do. DICH comes from the pipeline parameter.
set -euo pipefail
case "&#36;{DICH:?chua dat DICH}" in
  staging | production)
    echo "DEPLOY GIA &#36;{APP_NAME:-labflow} -&gt; $DICH (ban &#36;{TAG_NAME:-&#36;{GIT_COMMIT:-local}})"
    ;;
  *)
    echo "DICH khong hop le" &gt;&amp;2
    exit 2
    ;;
esac</code></pre>
<table>
<thead><tr><th>Line</th><th>In plain words</th></tr></thead>
<tbody>
<tr><td><code>timeout(time: 15, …)</code></td><td>A run longer than 15 minutes is stopped.</td></tr>
<tr><td><code>disableConcurrentBuilds()</code></td><td>Two runs of this job never overlap.</td></tr>
<tr><td><code>buildDiscarder(…)</code></td><td>The rule for throwing away old history.</td></tr>
<tr><td><code>choice(name: 'DICH', …)</code></td><td>A drop-down for the deploy target; the first value is the default.</td></tr>
<tr><td><code>when { branch 'main' … }</code></td><td>Conditions written one after another must <em>all</em> be true.</td></tr>
</tbody>
</table>

<h3>when: running stages by branch, tag and value</h3>
<p>A <code>when</code> block needs at least one condition. Several side by side mean "all of them", as if wrapped in <code>allOf</code>. The common ones, per the Pipeline Syntax page:</p>
<table>
<thead><tr><th>Condition</th><th>True when</th><th>Note</th></tr></thead>
<tbody>
<tr><td><code>branch 'main'</code></td><td>The branch being built matches the pattern</td><td>Works only in a Multibranch Pipeline</td></tr>
<tr><td><code>tag 'v*'</code></td><td>The <code>TAG_NAME</code> variable matches</td><td>An empty pattern behaves like <code>buildingTag()</code></td></tr>
<tr><td><code>buildingTag()</code></td><td>The build is building a Git tag</td><td></td></tr>
<tr><td><code>changeRequest()</code></td><td>Building a pull request / merge request</td><td>Filterable, e.g. <code>changeRequest target: 'main'</code></td></tr>
<tr><td><code>changeset 'docs/**'</code></td><td>A changed file matches</td><td>Based on this build's list of changes</td></tr>
<tr><td><code>environment name: 'X', value: 'y'</code></td><td>Variable X equals y</td><td></td></tr>
<tr><td><code>equals expected: a, actual: b</code></td><td>The two values are equal</td><td></td></tr>
<tr><td><code>expression { … }</code></td><td>The Groovy code returns true</td><td>The string <code>"false"</code> still counts as true</td></tr>
<tr><td><code>triggeredBy 'TimerTrigger'</code></td><td>A schedule started the build</td><td>Triggers: <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-4-trigger">lesson 2.4</a></td></tr>
<tr><td><code>not</code>, <code>allOf</code>, <code>anyOf</code></td><td>Negation, all, at least one</td><td>Can be nested</td></tr>
</tbody>
</table>
<p>Patterns for <code>branch</code>, <code>tag</code> and <code>changeset</code> are <strong>Ant-style globs</strong> by default (path patterns: <code>*</code> does not cross a <code>/</code>, <code>**</code> does). For a regular expression or an exact comparison add <code>comparator: 'REGEXP'</code> or <code>'EQUALS'</code>:</p>
<pre><code class="language-text">when {
  anyOf {
    branch 'main'
    branch pattern: 'release/&#92;&#92;d+&#92;&#92;.&#92;&#92;d+', comparator: 'REGEXP'
  }
  not { changeRequest() }
}</code></pre>

<h3>Step by step 1: seven builds, which stages are skipped</h3>
<p>Create the folder <code>jgc-lab/b22</code>. Copy <code>doc-jf.mjs</code> from lesson 2.1, save the <code>Jenkinsfile</code> and <code>ci/deploy-gia.sh</code> above (<code>chmod +x ci/deploy-gia.sh</code>). Then save the next file as <code>01-when.mjs</code>. It reads <em>your own</em> Jenkinsfile and applies the <code>when</code> rules to seven situations. It ignores agents, evaluation order and failing stages, and understands only simple <code>expression</code> blocks.</p>
<pre><code class="language-javascript">// Evaluates the when blocks of ONE Jenkinsfile in several build situations.
// Usage: node 01-when.mjs Jenkinsfile
import fs from 'node:fs';
import { docCay, ten, tim, tenStage } from './doc-jf.mjs';

// Ant-style glob: * does not cross /, ** does
const glob = (mau, chu) =&gt; new RegExp('^' + mau.split(/(&#92;*&#92;*&#92;/|&#92;*&#92;*|&#92;*)/).map((m) =&gt;
  m === '**/' ? '(?:.*/)?' : m === '**' ? '.*' : m === '*' ? '[^/]*'
    : m.replace(/[.+?^&#36;{}()|[&#92;]&#92;&#92;]/g, '&#92;&#92;$&amp;')).join('') + '$').test(chu);
const trongNhay = (s) =&gt; s.match(/'([^']*)'/)?.[1];
const giaTri = (bt, b) =&gt; (bt.startsWith('params.') ? b.params[bt.slice(7)] : trongNhay(bt));

function dung(nut, b) {
  const con = () =&gt; nut.con.map((c) =&gt; dung(c, b));
  switch (ten(nut)) {
    case 'when': case 'allOf': return con().every(Boolean);
    case 'anyOf': return con().some(Boolean);
    case 'not': return !con()[0];
    case 'branch': return b.env.BRANCH_NAME !== undefined &amp;&amp; glob(trongNhay(nut.head), b.env.BRANCH_NAME);
    case 'tag': return b.env.TAG_NAME !== undefined &amp;&amp; glob(trongNhay(nut.head), b.env.TAG_NAME);
    case 'buildingTag': return b.env.TAG_NAME !== undefined;
    case 'changeRequest': return b.env.CHANGE_ID !== undefined;
    case 'changeset': return b.tepDoi.some((t) =&gt; glob(trongNhay(nut.head), t));
    case 'beforeAgent': return true;               // changes WHEN it is evaluated, not true/false
    case 'equals': {
      const [, mong, that] = nut.head.match(/expected:&#92;s*(.+?),&#92;s*actual:&#92;s*(.+)$/);
      return giaTri(mong, b) === giaTri(that, b);
    }
    case 'expression': return Boolean(giaTri(nut.con[0].head, b));
    default: throw new Error('mô phỏng chưa hỗ trợ điều kiện: ' + ten(nut));
  }
}

const macDinh = { DICH: 'staging', CHAY_SMOKE: true };
const TINH_HUONG = [
  ['A: multibranch, nhánh main', { BRANCH_NAME: 'main' }, {}],
  ['B: multibranch, nhánh feature/dat-phong', { BRANCH_NAME: 'feature/dat-phong' }, {}],
  ['C: multibranch, pull request số 7', { BRANCH_NAME: 'PR-7', CHANGE_ID: '7' }, {}],
  ['D: tag v1.2.0, tham số mặc định', { BRANCH_NAME: 'v1.2.0', TAG_NAME: 'v1.2.0' }, {}],
  ['E: tag v1.2.0, chọn production', { BRANCH_NAME: 'v1.2.0', TAG_NAME: 'v1.2.0' }, { DICH: 'production' }],
  ['F: main, chọn production, tắt smoke', { BRANCH_NAME: 'main' }, { DICH: 'production', CHAY_SMOKE: false }],
  ['G: job Pipeline thường (không multibranch)', {}, {}],
];

const p = tim(docCay(fs.readFileSync(process.argv[2], 'utf8')), 'pipeline');
console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/syntax/#when');
for (const [nhan, env, doi] of TINH_HUONG) {
  const b = { env, params: { ...macDinh, ...doi }, tepDoi: [] };
  console.log(&#96;&#92;n&#36;{nhan}&#96;);
  for (const s of tim(p, 'stages').con) {
    const w = tim(s, 'when');
    console.log(&#96;  &#36;{tenStage(s).padEnd(18)} &#36;{!w || dung(w, b) ? 'chạy' : '-- bỏ qua'}&#96;);
  }
}

console.log('&#92;n--- mẫu glob kiểu Ant');
for (const [mau, chu] of [['release/*', 'release/1.0'], ['release/*', 'release/1.0/va-loi'], ['release/**', 'release/1.0/va-loi'],
  ['v*', 'v1.2.0'], ['v*', 'viet-lai-api'], ['docs/**', 'docs/api/phong.md'], ['**/*.js', 'src/server.mjs']])
  console.log(&#96;  &#36;{mau.padEnd(11)} &#36;{chu.padEnd(20)} &#36;{glob(mau, chu) ? 'khớp' : 'KHÔNG khớp'}&#96;);</code></pre>
<p>Run <code>node 01-when.mjs Jenkinsfile</code> (the labels are in Vietnamese: <code>chạy</code> = runs, <code>bỏ qua</code> = skipped, <code>khớp</code> = matches):</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/syntax/#when

A: multibranch, nhánh main
  Install            chạy
  Test               chạy
  Smoke              chạy
  Deploy staging     chạy
  Deploy production  -- bỏ qua

B: multibranch, nhánh feature/dat-phong
  Install            chạy
  Test               chạy
  Smoke              chạy
  Deploy staging     -- bỏ qua
  Deploy production  -- bỏ qua

C: multibranch, pull request số 7
  Install            chạy
  Test               chạy
  Smoke              chạy
  Deploy staging     -- bỏ qua
  Deploy production  -- bỏ qua

D: tag v1.2.0, tham số mặc định
  Install            chạy
  Test               chạy
  Smoke              chạy
  Deploy staging     -- bỏ qua
  Deploy production  -- bỏ qua

E: tag v1.2.0, chọn production
  Install            chạy
  Test               chạy
  Smoke              chạy
  Deploy staging     -- bỏ qua
  Deploy production  chạy

F: main, chọn production, tắt smoke
  Install            chạy
  Test               chạy
  Smoke              -- bỏ qua
  Deploy staging     -- bỏ qua
  Deploy production  -- bỏ qua

G: job Pipeline thường (không multibranch)
  Install            chạy
  Test               chạy
  Smoke              chạy
  Deploy staging     -- bỏ qua
  Deploy production  -- bỏ qua

--- mẫu glob kiểu Ant
  release/*   release/1.0          khớp
  release/*   release/1.0/va-loi   KHÔNG khớp
  release/**  release/1.0/va-loi   khớp
  v*          v1.2.0               khớp
  v*          viet-lai-api         khớp
  docs/**     docs/api/phong.md    khớp
  **/*.js     src/server.mjs       KHÔNG khớp</div>
<p>Four things to notice:</p>
<ul>
<li><strong>A and B:</strong> same file, only <code>main</code> deploys to staging.</li>
<li><strong>D and E:</strong> a tag alone is not enough for production. Somebody must choose <code>production</code>.</li>
<li><strong>F:</strong> on <code>main</code> with production selected, <em>nothing is deployed</em>. The build is still green. The person clicking may believe production was updated.</li>
<li><strong>G:</strong> an ordinary Pipeline job has no <code>BRANCH_NAME</code>, so <code>branch 'main'</code> is never true. This is the most common answer to "why is Deploy grey".</li>
</ul>
<p>Look at the last block: <code>v*</code> also matches <code>viet-lai-api</code>. If someone creates such a tag, the production condition treats it as a version. To be strict, use <code>comparator: 'REGEXP'</code> with a version-number pattern. And <code>**/*.js</code> does not match <code>server.mjs</code>: a condition with the wrong extension skips a stage silently.</p>

<h3>Tags do not build themselves, and a changeset can be empty</h3>
<p>According to the <em>Basic Branch Build Strategies</em> plugin page, the Multibranch default is to <strong>build everything except tags</strong>. So pushing the tag <code>v1.2.0</code> starts nothing. To see tags, the branch source needs the <em>Discover tags</em> behaviour; to build tags automatically, install that plugin and configure a strategy (once you add any strategy the old default is gone, so branches must be declared again). Many teams keep the default on purpose: production needs a person to click.</p>
<p>The child job for a tag is also a new job. As <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-4-freestyle-vs-pipeline">lesson 1.4</a> warned, <code>parameters</code> are recorded on a job only after a run has read the Jenkinsfile. So the first time you see <strong>Build Now</strong> (defaults), and only afterwards <strong>Build with Parameters</strong>, where you can choose <code>production</code>.</p>
<p><code>changeset</code> looks at the new commits of this build. If you rebuild without new commits, the list can be empty and the stage is skipped. Never use it as the only condition for work that must run.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — treating <code>when</code> as the lock that protects production.</strong> The condition lives in the Jenkinsfile of the branch being built. Whoever can push the branch can edit that line. <code>when</code> prevents running by <em>mistake</em>, not by <em>intent</em>. Permissions must live outside the file: who may push branches and tags, and production keys in a separate job or folder (lesson 1.4, chapter 4).</p></div>

<h3>The order Jenkins processes a stage: beforeAgent and friends</h3>
<p>By default, <code>when</code> is evaluated <em>after</em> the stage has entered its <code>options</code> and its own <code>agent</code>. So a machine may be allocated just to learn there is nothing to do. For a stage with <code>input</code> (waiting for a click), the default even asks for approval <em>before</em> evaluating <code>when</code>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Stage options</span><span class="lz-d">For example the stage timeout clock starts.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">input</span><span class="lz-d">If present, wait for a person.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Stage agent</span><span class="lz-d">Get a machine, occupy an executor.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">when</span><span class="lz-d">Evaluated here by default.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">steps</span><span class="lz-d">Run only if when is true.</span></div>
</div>
<p>Three switches move the evaluation earlier: <code>beforeAgent true</code> (before getting a machine), <code>beforeInput true</code> (before asking for approval), <code>beforeOptions true</code> (even before options). If several are set, <code>beforeOptions</code> wins over <code>beforeInput</code>, which wins over <code>beforeAgent</code>.</p>
<pre><code class="language-text">stage('Build anh') {
  agent { label 'docker' }
  when {
    beforeAgent true
    branch 'main'
  }
  steps {
    echo 'chi xin may "docker" khi dang o main'
  }
}</code></pre>
<p>(Not run in this lesson — needs Jenkins. The message says: only ask for the "docker" machine on main.) The switch matters only when the stage has its own <code>agent</code>. In the lesson file the agent is declared at the top, so the machine is already allocated.</p>

<h3>environment: how a variable reaches an sh step</h3>
<p><code>environment</code> is a list of <code>NAME = value</code>. Inside <code>pipeline</code> every step sees it; inside a <code>stage</code> only that stage does. In Groovy read it with <code>env.NAME</code>, in shell with <code>$NAME</code>. Jenkins also sets variables such as <code>BUILD_NUMBER</code>, <code>BRANCH_NAME</code> (multibranch) and <code>GIT_COMMIT</code>.</p>
<p>The file <code>02-bien.mjs</code> merges the two levels from your Jenkinsfile and then runs <strong>real</strong> <code>sh</code>:</p>
<pre><code class="language-javascript">// How variables reach an sh step. The sh commands REALLY run; merging the levels is simulated.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { docCay, tim, tenStage } from './doc-jf.mjs';

const sh = (lenh, env = {}) =&gt; spawnSync('sh', ['-c', &#96;exec 2&gt;&amp;1&#92;n&#36;{lenh}&#96;],
  { env: { PATH: process.env.PATH, ...env }, encoding: 'utf8' }).stdout.trimEnd();
const khai = (nut) =&gt; Object.fromEntries((tim(nut, 'environment')?.con ?? [])
  .map((c) =&gt; c.head.match(/^(&#92;w+)&#92;s*=&#92;s*'([^']*)'/).slice(1)));

console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/syntax/#environment; sh chạy thật');
const p = tim(docCay(fs.readFileSync('Jenkinsfile', 'utf8')), 'pipeline');
const thamSo = { DICH: 'staging', CHAY_SMOKE: 'false' };      // in the environment it is TEXT

console.log('&#92;n--- 1. mỗi stage thấy gì');
for (const s of tim(p, 'stages').con.slice(1, 3)) {
  const env = { ...thamSo, ...khai(p), ...khai(s) };           // stage level overrides pipeline level
  console.log(&#96;&#36;{tenStage(s).padEnd(6)} &#96; + sh('echo "APP_NAME=$APP_NAME PORT=$PORT DICH=$DICH"', env));
}

console.log('&#92;n--- 2. export trong một bước sh KHÔNG sang bước sau');
console.log('bước 1: ' + sh('export BAN=abc123; echo "BAN=$BAN"'));
console.log('bước 2: ' + sh('echo "BAN=&#36;{BAN:-&lt;rong&gt;}"'));

console.log('&#92;n--- 3. CHAY_SMOKE=false khi đã thành chữ');
console.log(sh('[ -n "$CHAY_SMOKE" ] &amp;&amp; echo "hỏi &#92;'có giá trị không?&#92;'  -&gt; CÓ"', thamSo));
console.log(sh('[ "$CHAY_SMOKE" = true ] &amp;&amp; echo "so với true -&gt; CHẠY" || echo "so với true             -&gt; BỎ QUA"', thamSo));

console.log('&#92;n--- 4. một tham số kiểu chữ do người bấm build gõ');
const ghiChu = 'sua loi; echo LENH-LA-DA-CHAY';
console.log('(a) giá trị bị dán vào lệnh (kiểu nháy kép của Groovy, mô phỏng bằng nối chuỗi):');
console.log(sh('echo ghi chu: ' + ghiChu));
console.log('(b) lệnh giữ nguyên, shell tự đọc biến (kiểu nháy đơn):');
console.log(sh('echo "ghi chu: $GHI_CHU"', { GHI_CHU: ghiChu }));

console.log('&#92;n--- 5. ci/deploy-gia.sh: ShellCheck và chạy thật');
const sc = spawnSync('shellcheck', ['ci/deploy-gia.sh'], { encoding: 'utf8' });
console.log(&#96;shellcheck: mã thoát &#36;{sc.status}&#96;);
for (const dich of ['staging', 'prod']) {
  const r = spawnSync('./ci/deploy-gia.sh', { env: { PATH: process.env.PATH, DICH: dich }, encoding: 'utf8' });
  console.log(&#96;DICH=&#36;{dich.padEnd(8)} mã &#36;{r.status}  &#36;{(r.stdout + r.stderr).trim()}&#96;);
}</code></pre>
<p>Run <code>node 02-bien.mjs</code> inside <code>jgc-lab/b22</code> (needs ShellCheck, installed in lab 0.1):</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/syntax/#environment; sh chạy thật

--- 1. mỗi stage thấy gì
Test   APP_NAME=labflow PORT=3000 DICH=staging
Smoke  APP_NAME=labflow PORT=20430 DICH=staging

--- 2. export trong một bước sh KHÔNG sang bước sau
bước 1: BAN=abc123
bước 2: BAN=&lt;rong&gt;

--- 3. CHAY_SMOKE=false khi đã thành chữ
hỏi 'có giá trị không?'  -&gt; CÓ
so với true             -&gt; BỎ QUA

--- 4. một tham số kiểu chữ do người bấm build gõ
(a) giá trị bị dán vào lệnh (kiểu nháy kép của Groovy, mô phỏng bằng nối chuỗi):
ghi chu: sua loi
LENH-LA-DA-CHAY
(b) lệnh giữ nguyên, shell tự đọc biến (kiểu nháy đơn):
ghi chu: sua loi; echo LENH-LA-DA-CHAY

--- 5. ci/deploy-gia.sh: ShellCheck và chạy thật
shellcheck: mã thoát 0
DICH=staging  mã 0  DEPLOY GIA labflow -&gt; staging (ban local)
DICH=prod     mã 2  DICH khong hop le</div>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">The inner level overrides the outer one</div><div class="lz-nsub">Smoke sees PORT=20430, Test still sees 3000.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Every sh step is a new shell</div><div class="lz-nsub">An export is gone in the next step. To keep it use environment, withEnv, or one sh block.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Environment variables are TEXT</div><div class="lz-nsub">"false" is still a non-empty string. Compare it with "true".</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Interpolation pastes text into the command</div><div class="lz-nsub">Once pasted, a ; inside the value starts a new command.</div></div></div>
</div>
<p>Two ways of setting variables during the run that you will meet in older code. <code>withEnv</code> sets variables for one block. <code>sh(returnStdout: true …)</code> captures what a command prints, and needs <code>.trim()</code> to drop trailing whitespace; because it is a Groovy assignment it needs <code>script { }</code>:</p>
<pre><code class="language-text">steps {
  script {
    env.BAN = sh(returnStdout: true, script: 'git rev-parse --short HEAD').trim()
  }
  withEnv(['NODE_ENV=test']) {
    sh 'echo "ban $BAN, che do $NODE_ENV"'
  }
}</code></pre>
<p>(Not run in this lesson — needs Jenkins.) <code>environment</code> also has the helper <code>credentials('id')</code> to take a secret from the Jenkins store. Never write a password as <code>NAME = '…'</code>: the Jenkinsfile is in Git. The store is taught in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-2-credentials">lesson 4.2</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — <code>when { expression { env.CHAY_SMOKE } }</code> runs even when the value is false.</strong> The Pipeline Syntax page says it plainly: returning the string <code>"0"</code> or <code>"false"</code> still evaluates to <em>true</em>. A boolean parameter read through <code>params.CHAY_SMOKE</code> is a real true/false; read through <code>env</code> it is text, so write <code>env.CHAY_SMOKE == 'true'</code>.</p></div>

<h3>parameters: asking the person who clicks</h3>
<table>
<thead><tr><th>Type</th><th>Declaration example</th><th>What the user sees</th></tr></thead>
<tbody>
<tr><td>string</td><td><code>string(name: 'GHI_CHU', defaultValue: '')</code></td><td>One-line box</td></tr>
<tr><td>text</td><td><code>text(name: 'MO_TA', defaultValue: '')</code></td><td>Multi-line box</td></tr>
<tr><td>booleanParam</td><td><code>booleanParam(name: 'CHAY_SMOKE', defaultValue: true)</code></td><td>Checkbox</td></tr>
<tr><td>choice</td><td><code>choice(name: 'DICH', choices: ['staging', 'production'])</code></td><td>Drop-down list</td></tr>
<tr><td>password</td><td><code>password(name: 'MA', defaultValue: '')</code></td><td>Masked box. Not a replacement for the credentials store</td></tr>
</tbody>
</table>
<p>Read values with <code>params.NAME</code>. Per the documentation, parameters are also exported as environment variables when the build starts, so a shell script can read <code>$DICH</code> without anything being passed. That is why <code>deploy-gia.sh</code> uses <code>DICH</code> directly.</p>
<p><em>What if</em> it is the very first run, when the job does not yet know it has parameters? The documentation I read does not say what <code>params</code> contains then, so do not guess: try it on your Jenkins, and write conditions so that "empty value" means <em>do nothing dangerous</em>. The production condition does that (empty is not equal to <code>'production'</code>). The smoke condition does the opposite: empty skips the smoke test. For a safety gate, prefer a name like <code>BO_SMOKE</code> (skip smoke) and write <code>params.BO_SMOKE != true</code>. This lesson's file keeps <code>CHAY_SMOKE</code>, so on a real Jenkins, if the first run skips a stage, run it once more before drawing conclusions (see "On a real Jenkins").</p>
<div class="callout danger"><p><strong>The attacker's angle:</strong> anyone allowed to press Build can type into a parameter box, and branch names are chosen by whoever pushes. Look at item 4 of the output: <code>sh "echo &#36;{params.GHI_CHU}"</code> (double quotes) lets Groovy paste the value into the command <em>before</em> the shell runs it, so a <code>;</code> opens a new command on the agent. Defence: keep <code>sh</code> commands in single quotes and let the shell read <code>"$GHI_CHU"</code>; for a few fixed values use <code>choice</code> <em>and</em> still check with <code>case</code> in the script, as <code>deploy-gia.sh</code> does. Secrets leaking through interpolation: <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-3-ro-ri">lesson 4.3</a>.</p></div>

<h3>options: timeout and retry</h3>
<p><strong>timeout</strong> stops work that runs too long, such as a test hanging on a port that never opens. The default unit of the <code>timeout</code> step is <code>MINUTES</code>; write <code>unit</code> anyway for the reader. <code>activity: true</code> changes the meaning to "stop after too long without any log output". Whether waiting for a machine counts was analysed in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-2-controller-agent">lesson 1.2</a>: a stage-level limit counts it; a top-level limit with a top-level agent does not.</p>
<p><strong>retry</strong> re-runs a block when it fails. The number is the <em>total number of runs</em>: in the step's source code, <code>retry(3)</code> runs at most three times, not one plus three. It can be an option (whole pipeline or whole stage) or a step around one command. When both are nested, which one is outside matters a lot:</p>
<pre><code class="language-javascript">// Nested retry and timeout. Child processes and clocks are REAL; retry/timeout are simulated.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';

const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'jgc-'));
const so = path.join(tam, 'so');                       // records every time a command runs
const lenh = (script, signal) =&gt; new Promise((ok, hong) =&gt;
  execFile('sh', ['-c', script], { env: { PATH: process.env.PATH, SO: so }, signal },
    (loi) =&gt; (loi ? hong(new Error(signal?.aborted ? 'HẾT GIỜ' : 'mã ' + loi.code)) : ok())));

// n = TOTAL attempts; ngoai = the outer clock (once it fires, no more attempts)
async function retry(n, than, ngoai) {
  for (let lan = 1; ; lan++) {
    try { await than(); console.log(&#96;  lần &#36;{lan}: được&#96;); return; } catch (e) {
      console.log(&#96;  lần &#36;{lan}: &#36;{e.message}&#96;);
      if (lan &gt;= n || ngoai?.aborted) throw e;
    }
  }
}
const timeout = (ms, than) =&gt; than(AbortSignal.timeout(ms));

async function thu(nhan, than) {
  fs.writeFileSync(so, '');
  console.log(&#96;&#92;n&#36;{nhan}&#96;);
  try { await than(); console.log('  =&gt; SUCCESS'); } catch (e) {
    console.log(&#96;  =&gt; &#36;{e.message === 'HẾT GIỜ' ? 'ABORTED' : 'FAILURE'}&#96;);
  }
}

console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/pipeline/steps/workflow-basic-steps/ (retry, timeout)');
try {
  await thu('A. retry(3) với lỗi CHẬP CHỜN (hỏng 2 lần đầu)', () =&gt;
    retry(3, () =&gt; lenh('echo x &gt;&gt; "$SO"; [ "$(wc -l &lt; "$SO")" -ge 3 ]')));
  await thu('B. retry(3) với lỗi THẬT trong mã', () =&gt; retry(3, () =&gt; lenh('exit 1')));

  const CHAM = 'sleep 0.7; exit 1';
  await thu('C. timeout(1s) BỌC NGOÀI retry(3): cả ba lần chung một đồng hồ', () =&gt;
    timeout(1000, (s) =&gt; retry(3, () =&gt; lenh(CHAM, s), s)));
  await thu('D. retry(3) BỌC NGOÀI timeout(1s): mỗi lần một đồng hồ', () =&gt;
    retry(3, () =&gt; timeout(1000, (s) =&gt; lenh(CHAM, s))));

  await thu('E. retry(3) quanh một "deploy" hỏng ở bước kiểm sau cùng', () =&gt;
    retry(3, () =&gt; lenh('echo "chay migration" &gt;&gt; "$SO"; exit 1')));
  console.log(&#96;  migration đã chạy &#36;{fs.readFileSync(so, 'utf8').split('&#92;n').length - 1} lần&#96;);
} finally {
  fs.rmSync(tam, { recursive: true, force: true });
}</code></pre>
<p>Run <code>node 03-thu-lai.mjs</code> (<code>lần</code> = attempt, <code>được</code> = succeeded, <code>HẾT GIỜ</code> = timed out). Output of one run on the authoring machine (macOS arm64, Node 26.8.1):</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/pipeline/steps/workflow-basic-steps/ (retry, timeout)

A. retry(3) với lỗi CHẬP CHỜN (hỏng 2 lần đầu)
  lần 1: mã 1
  lần 2: mã 1
  lần 3: được
  =&gt; SUCCESS

B. retry(3) với lỗi THẬT trong mã
  lần 1: mã 1
  lần 2: mã 1
  lần 3: mã 1
  =&gt; FAILURE

C. timeout(1s) BỌC NGOÀI retry(3): cả ba lần chung một đồng hồ
  lần 1: mã 1
  lần 2: HẾT GIỜ
  =&gt; ABORTED

D. retry(3) BỌC NGOÀI timeout(1s): mỗi lần một đồng hồ
  lần 1: mã 1
  lần 2: mã 1
  lần 3: mã 1
  =&gt; FAILURE

E. retry(3) quanh một "deploy" hỏng ở bước kiểm sau cùng
  lần 1: mã 1
  lần 2: mã 1
  lần 3: mã 1
  =&gt; FAILURE
  migration đã chạy 3 lần</div>
<ul>
<li><strong>A:</strong> a flaky failure (sometimes passes, not caused by the code) is rescued by retry.</li>
<li><strong>B:</strong> with a real bug, retry only delays the bad news threefold.</li>
<li><strong>C and D:</strong> same 0.7-second command. An outer limit is a shared budget and runs out during the second attempt. An inner limit is renewed per attempt, so total time can be almost three times as long.</li>
<li><strong>E:</strong> retry around a deploy runs the migration (a database schema change) three times.</li>
</ul>
<p>The simulation does not check one thing: whether Jenkins retries when an <em>inner</em> <code>timeout</code> fires. The <code>retry</code> step page says it always retries except on user aborts; confirm on your own Jenkins before relying on it. The same page lists <code>conditions</code> to retry only certain failures, such as <code>agent()</code> (likely infrastructure trouble):</p>
<pre><code class="language-text">retry(count: 2, conditions: [agent(), nonresumable()]) {
  node('linux') {
    checkout scm
    sh './ci/test.sh'
  }
}</code></pre>
<p>(Scripted form, not run in this lesson — needs Jenkins.)</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — <code>options { retry(3) }</code> at the top "to be safe".</strong> It re-runs the <em>whole</em> pipeline, including a half-finished deploy. A flaky test gets painted green and nobody fixes it. Wrap only the command that depends on the network and gives the same result however often it runs, such as <code>npm ci</code> or a download. Never wrap a deploy.</p></div>

<h3>Step by step 2: does disableConcurrentBuilds queue or abort</h3>
<p><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-1-neu-da-hoc-gha">Lesson 1.1</a> covered the scope: the lock is per <em>job</em> (multibranch: per branch). New here is <code>abortPrevious: true</code>: instead of making the new run wait, Jenkins aborts the running one. Save as <code>04-hang-doi.mjs</code>:</p>
<pre><code class="language-javascript">// Three builds of the SAME job triggered at minutes 0, 1, 2; each needs 5 minutes.
// Assumption: the three requests have different parameters, so the queue does not merge them.
const KICH = [0, 1, 2];
const LAU = 5;

function chay(cheDo) {
  const build = KICH.map((kich, i) =&gt; ({ so: i + 1, kich, bat: null, het: null, ketQua: '' }));
  let dang = [];
  for (let t = 0; t &lt;= 20; t++) {
    for (const b of dang.filter((x) =&gt; x.bat + LAU === t)) { b.het = t; b.ketQua = 'xong'; }
    dang = dang.filter((x) =&gt; x.het === null);
    if (cheDo === 'abortPrevious' &amp;&amp; build.some((b) =&gt; b.kich === t))
      for (const b of dang.splice(0)) { b.het = t; b.ketQua = 'ABORTED'; }
    for (const b of build.filter((x) =&gt; x.bat === null &amp;&amp; x.kich &lt;= t)) {
      if (cheDo !== 'khong' &amp;&amp; dang.length) break;
      b.bat = t; dang.push(b);
    }
  }
  return build;
}

console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/syntax/#options');
for (const [cheDo, nhan] of [['khong', 'không khai gì'], ['cam', 'disableConcurrentBuilds()'], ['abortPrevious', 'disableConcurrentBuilds(abortPrevious: true)']]) {
  console.log(&#96;&#92;n&#36;{nhan}&#96;);
  for (const b of chay(cheDo)) {
    const vach = Array.from({ length: 16 }, (_, t) =&gt; (t &gt;= b.bat &amp;&amp; t &lt; b.het ? '#' : t &gt;= b.kich &amp;&amp; t &lt; b.bat ? '.' : ' ')).join('');
    console.log(&#96;  #&#36;{b.so} |&#36;{vach}| chờ &#36;{b.bat - b.kich}′, phút &#36;{b.bat}→&#36;{b.het}, &#36;{b.ketQua}&#96;);
  }
}
console.log('&#92;n(# = đang chạy, . = nằm chờ trong hàng đợi; mỗi ô là một phút giả lập)');</code></pre>
<p>Run <code>node 04-hang-doi.mjs</code> (<code>chờ</code> = waited, <code>phút</code> = minute, <code>xong</code> = finished):</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/syntax/#options

không khai gì
  #1 |#####           | chờ 0′, phút 0→5, xong
  #2 | #####          | chờ 0′, phút 1→6, xong
  #3 |  #####         | chờ 0′, phút 2→7, xong

disableConcurrentBuilds()
  #1 |#####           | chờ 0′, phút 0→5, xong
  #2 | ....#####      | chờ 4′, phút 5→10, xong
  #3 |  ........##### | chờ 8′, phút 10→15, xong

disableConcurrentBuilds(abortPrevious: true)
  #1 |#               | chờ 0′, phút 0→1, ABORTED
  #2 | #              | chờ 0′, phút 1→2, ABORTED
  #3 |  #####         | chờ 0′, phút 2→7, xong

(# = đang chạy, . = nằm chờ trong hàng đợi; mỗi ô là một phút giả lập)</div>
<p>Nothing declared: three runs overlap. Default form: no overlap, but run #3 waits 8 minutes. <code>abortPrevious</code>: only the newest run finishes.</p>
<table>
<thead><tr><th>Kind of work</th><th>Choose</th><th>Why</th></tr></thead>
<tbody>
<tr><td><em>Test-only</em> pipeline or job (feature branches, pull requests)</td><td><code>abortPrevious: true</code></td><td>Nobody needs the old commit's result</td></tr>
<tr><td>Deploy, migration</td><td>Queue (default)</td><td>Cutting in the middle leaves a half-old, half-new system</td></tr>
<tr><td>Several jobs deploying to one place</td><td><code>lock</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-8-bat-dau-tai-day">lesson 0.8</a>)</td><td><code>disableConcurrentBuilds</code> cannot see other jobs</td></tr>
</tbody>
</table>
<p>The table is a choice for a <em>whole pipeline file</em>, not for individual stages: <code>disableConcurrentBuilds</code> declared at the top of the pipeline applies to the entire run, deploy stages included. This lesson's <code>Jenkinsfile</code> has both tests and deploys, so keep the default (queue). With <code>abortPrevious: true</code> added there, a new commit on <code>main</code> could abort a run in the middle of deploying; use it only for a test-only pipeline or job.</p>
<div class="note-ct"><p>cuongthai.com: on 03/07/2026 two deploy workflows triggered by a push raced and the feed returned 500; on 06/07/2026 they raced again and the backend container died. Two <em>different workflows</em> are exactly what <code>disableConcurrentBuilds</code> cannot block. The desktop app releases of 19–20/08/2026 add another lesson: queueing does not prevent <em>duplicate</em> work. The queued run still runs and builds over the same release, so the script must check "has this version been published?".</p></div>

<h3>buildDiscarder: keeping the disk free with many branches</h3>
<p><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-3-jenkins-home">Lesson 1.3</a> taught <code>numToKeepStr</code>, <code>artifactNumToKeepStr</code> and protected builds. Two questions remain: what happens when you set both a count <em>and</em> an age, and how multibranch multiplies it. Save as <code>05-giu-dia.mjs</code>:</p>
<pre><code class="language-javascript">// buildDiscarder with BOTH a count and an age, and with a multibranch job.
console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo mã nguồn hudson/tasks/LogRotator.java (jenkinsci/jenkins, nhánh master)');

// [build number, age in days, result] — newest first
const BUILD = [[6, 0, 'FAILURE'], [5, 2, 'FAILURE'], [4, 10, 'FAILURE'], [3, 40, 'FAILURE'], [2, 45, 'SUCCESS'], [1, 90, 'FAILURE']];

function xet(numToKeep, daysToKeep) {
  const tot = BUILD.find((b) =&gt; b[2] === 'SUCCESS');    // last successful + stable build: protected
  console.log(&#96;&#92;nnumToKeepStr: '&#36;{numToKeep}', daysToKeepStr: '&#36;{daysToKeep}'&#96;);
  BUILD.forEach((b, i) =&gt; {
    const lyDo = [i &gt;= numToKeep &amp;&amp; 'quá số lượng', b[1] &gt; daysToKeep &amp;&amp; 'quá ngày'].filter(Boolean);
    const quyet = !lyDo.length ? 'giữ' : b === tot ? 'giữ (bảo vệ: lần thành công cuối)' : &#96;XOÁ (&#36;{lyDo.join(' + ')})&#96;;
    console.log(&#96;  #&#36;{b[0]} &#36;{String(b[1]).padStart(2)} ngày &#36;{b[2].padEnd(7)} &#36;{quyet}&#96;);
  });
}
xet(4, 30);
xet(2, 365);

console.log('&#92;nMultibranch: mỗi nhánh là một job, mỗi job có lịch sử RIÊNG.');
const MIB = 80;                                          // ASSUMPTION: each build keeps 80 MiB
for (const [nhanh, giu] of [[1, 20], [15, 20], [15, 5]]) {
  console.log(&#96;  &#36;{String(nhanh).padStart(2)} nhánh × giữ &#36;{String(giu).padStart(2)} build × &#36;{MIB} MiB = &#36;{(nhanh * giu * MIB / 1024).toFixed(1)} GiB&#96;);
}</code></pre>
<p>Run <code>node 05-giu-dia.mjs</code> (the size per build is an assumption; replace it with your measurement; <code>giữ</code> = keep, <code>XOÁ</code> = delete, <code>ngày</code> = days):</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo mã nguồn hudson/tasks/LogRotator.java (jenkinsci/jenkins, nhánh master)

numToKeepStr: '4', daysToKeepStr: '30'
  #6  0 ngày FAILURE giữ
  #5  2 ngày FAILURE giữ
  #4 10 ngày FAILURE giữ
  #3 40 ngày FAILURE XOÁ (quá ngày)
  #2 45 ngày SUCCESS giữ (bảo vệ: lần thành công cuối)
  #1 90 ngày FAILURE XOÁ (quá số lượng + quá ngày)

numToKeepStr: '2', daysToKeepStr: '365'
  #6  0 ngày FAILURE giữ
  #5  2 ngày FAILURE giữ
  #4 10 ngày FAILURE XOÁ (quá số lượng)
  #3 40 ngày FAILURE XOÁ (quá số lượng)
  #2 45 ngày SUCCESS giữ (bảo vệ: lần thành công cuối)
  #1 90 ngày FAILURE XOÁ (quá số lượng)

Multibranch: mỗi nhánh là một job, mỗi job có lịch sử RIÊNG.
   1 nhánh × giữ 20 build × 80 MiB = 1.6 GiB
  15 nhánh × giữ 20 build × 80 MiB = 23.4 GiB
  15 nhánh × giữ  5 build × 80 MiB = 5.9 GiB</div>
<p>The two rules work <strong>independently</strong>: breaking <em>either one</em> is enough to be deleted. #3 is only fourth by count but older than 30 days, so it goes. #2 breaks a rule yet stays because it is the last successful build. With multibranch, the retained number is multiplied by the number of branches. <code>buildDiscarder</code> covers only build history on the controller; it does not clean agent workspaces or Docker images. Jobs of deleted branches are cleaned according to the Multibranch job's <em>Orphaned Item Strategy</em>, and only after Jenkins rescans the repository.</p>

<h3>On a real Jenkins</h3>
<p>Put the lesson files on a branch and let the Multibranch job <code>labflow-nhanh</code> (lesson 1.4) pick it up:</p>
<pre><code class="language-bash">cd jgc-lab/labflow
git switch bai-2-1     # the branch that already has package-lock.json from lesson 2.1
git switch -c bai-2-2
cp ../b22/Jenkinsfile Jenkinsfile
mkdir -p ci
cp ../b22/ci/deploy-gia.sh ci/
git add Jenkinsfile ci/deploy-gia.sh
git update-index --chmod=+x ci/deploy-gia.sh
git commit -m "ci: when, parameters, options"
git push -u origin bai-2-2

# after adding "Discover tags" to the job's branch source
git tag v0.2.0
git push origin v0.2.0</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Jenkins) — on your machine you should see:</strong> press <strong>Scan Multibranch Pipeline Now</strong>. <em>About the first run:</em> Smoke and Deploy staging both depend on <code>params</code>, and this lesson cannot say for sure what <code>params</code> contains on the run where a job first reads <code>parameters</code>. If Smoke (on <code>bai-2-2</code>) or Deploy staging (on <code>main</code>) is skipped on that run, run it once more with <strong>Build with Parameters</strong>, keeping the defaults, before checking "Done when". Branch <code>bai-2-2</code> should run Install, Test, Smoke; both Deploy stages show as skipped. Tag <code>v0.2.0</code> appears as a child job but does not start by itself. Press Build once (default staging): both Deploy stages are still skipped. Reload, choose <strong>Build with Parameters</strong> → <code>production</code>: only Deploy production runs and the log contains <code>DEPLOY GIA labflow -&gt; production (ban v0.2.0)</code>. <strong>Done when:</strong> you see exactly those three results. Merge the branch into <code>main</code> to see Deploy staging run.</p></div>
<h4>Port 20430: two LabFlow branches can collide too</h4>
<p>Port 20430 must be free on the agent, and other jobs are not the only concern. <code>disableConcurrentBuilds</code> locks <em>per branch</em>, so <code>bai-2-2</code> and <code>main</code> can still run Smoke at the same time. If both runs land on the same agent (one with two or more executors), both ask for port 20430.</p>
<p>The result can be worse than a red build. This is the shared-port trap run for real in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-2-controller-agent">lesson 1.2</a>: with <code>ci/smoke.sh</code> from lab 0.1, the later run's app cannot open the port and dies, yet <code>curl</code> still gets answers from the earlier run's app. A broken version is reported as a <strong>false green</strong>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">main runs Smoke</span><span class="lz-d">A good app holds port 20430.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">bai-2-2 runs Smoke</span><span class="lz-d">This branch's app cannot open the port and dies.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">curl calls 20430</span><span class="lz-d">The app from main answers, and bai-2-2 records SMOKE OK.</span></div>
</div>
<p><strong>Option 1: one port per executor.</strong> <code>EXECUTOR_NUMBER</code> differs between the executors of one node:</p>
<pre><code class="language-text">stage('Smoke') {
  // when, options, environment: unchanged
  steps {
    sh 'PORT=$((20430 + EXECUTOR_NUMBER)) ./ci/smoke.sh'
  }
}</code></pre>
<p>For example executor 0 uses 20430 and executor 1 uses 20431; reserve a port range large enough for the number of executors. This is not enough when two nodes are really on the same machine. To assign ports per build, do not rely on <code>BUILD_NUMBER</code> alone: each branch counts separately, so <code>main</code> #3 and <code>bai-2-2</code> #3 share a number.</p>
<p><strong>Option 2: a <code>lock</code></strong> (Lockable Resources plugin, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-8-bat-dau-tai-day">lesson 0.8</a>), so only one run at a time uses the port:</p>
<pre><code class="language-text">steps {
  lock('smoke-port-20430') {
    sh './ci/smoke.sh'
  }
}</code></pre>
<p>(Neither snippet is run in this lesson — they need Jenkins.) A <code>lock</code> only works for jobs that all request <em>that same lock name</em>. It makes runs wait for each other, even when they are on different machines, and waiting inside <code>steps</code> counts against the Smoke stage's 2-minute limit.</p>

<h3>What if</h3>
<ul>
<li><strong>Every stage after Test is grey and not because of when?</strong> An earlier stage may have failed. Check the overall status before inspecting conditions.</li>
<li><strong>You want later stages skipped once tests turn yellow (unstable)?</strong> There is <code>options { skipStagesAfterUnstable() }</code>; that status is taught in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-5-post">lesson 2.5</a>.</li>
<li><strong>You want timestamps in the log to find the slow step?</strong> <code>options { timestamps() }</code> (needs the Timestamper plugin).</li>
<li><strong>The controller restarts during a deploy and you do not want it to resume?</strong> <code>options { disableResume() }</code>.</li>
<li><strong>You want a person to approve production?</strong> That is <code>input</code>, in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-2-sang-jenkins">lesson 9.2</a>. Choosing a parameter is <em>not</em> an approval.</li>
</ul>

<h3>cuongthai.com: are these needed</h3>
<p>Deployment today is <code>deploy-nha.sh</code>, run by hand by one person. Its "when" is the person pressing Enter; its "parameters" are command-line arguments; its "buildDiscarder" is the scheduled disk cleanup. For one person and one machine that is enough. What the script does not give you for free is a <em>lock against two runs at once</em> and a <em>history of who deployed what</em>. Switching pays off when several people deploy, or the customer already runs Jenkins.</p>

<h3>How companies do it</h3>
<ul>
<li>Nearly every pipeline should have <code>timeout</code> and <code>buildDiscarder</code>; many teams put them in a shared template or a <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-1-shared-library">shared library</a>.</li>
<li>Branch and tag conventions are written down: which branch goes to staging, which tag pattern may reach production, who may push tags.</li>
<li>Production deploys sit behind an approver and use separately stored credentials, not just behind one <code>when</code> line.</li>
<li>Changing a deploy condition changes the release process, so it is reviewed as carefully as code.</li>
<li>Typical intern tasks: "why is this stage skipped", "this job hung all night, add a timeout", "the disk is full, set a retention rule".</li>
</ul>

<h3>Interview questions</h3>
<p><strong>1. (Intern/fresher) "How do environment and parameters differ?"</strong></p>
<ul>
<li><em>Sample answer:</em> environment values are written in the Jenkinsfile (or taken from credentials); parameters are supplied by a person or another job when the build is triggered. Read with <code>env.X</code> and <code>params.X</code>.</li>
<li><em>Follow-up: "why not interpolate a parameter into sh?"</em> The value may contain commands; let the shell read the variable.</li>
<li><em>Common mistake:</em> "a boolean parameter is a boolean in env too". Env is always text.</li>
</ul>
<p><strong>2. (Intern/fresher) "How do you deploy only from main?"</strong></p>
<ul>
<li><em>Sample answer:</em> <code>when { branch 'main' }</code> on the Deploy stage, in a Multibranch job.</li>
<li><em>Follow-up: "and in an ordinary Pipeline job?"</em> There is no <code>BRANCH_NAME</code>, so the stage is always skipped.</li>
<li><em>Common mistake:</em> believing the condition is enough to protect production.</li>
</ul>
<p><strong>3. (1–2 years) "When do you use retry and when not?"</strong></p>
<ul>
<li><em>Sample answer:</em> Only for temporary failures, on operations safe to repeat, wrapped as narrowly as possible, with a timeout.</li>
<li><em>Follow-up: "why not keep retrying flaky tests?"</em> It hides real bugs such as race conditions.</li>
<li><em>Common mistake:</em> "add retry to the whole pipeline for stability".</li>
</ul>
<p><strong>4. (3+ years) "Two teams deploy to one environment. How do you prevent collisions?"</strong></p>
<ul>
<li><em>Sample answer:</em> <code>disableConcurrentBuilds</code> works inside one job only; across jobs you need a shared lock named after the environment, or better a single deploy path. Add a "is this version already live?" check.</li>
<li><em>Follow-up: "why not abortPrevious?"</em> Aborting mid-migration is more dangerous than waiting.</li>
<li><em>Common mistake:</em> assuming queueing means no duplicate deploys.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>In <code>jgc-lab/b22</code>, run <code>node 01-when.mjs Jenkinsfile</code> and explain to yourself why F deploys nothing.</li>
<li>Edit <code>Jenkinsfile</code>: let Deploy staging run on <code>main</code> <em>or</em> a <code>release/*</code> branch (use <code>anyOf</code>, keep the <code>equals</code> condition). In <code>01-when.mjs</code> add situation <code>H</code> with <code>BRANCH_NAME: 'release/1.0'</code> and run again.</li>
<li>Change <code>PORT = '20430'</code> in the Smoke stage to <code>'20431'</code>, predict the Smoke line of <code>02-bien.mjs</code>, then run it.</li>
<li>In <code>04-hang-doi.mjs</code> change <code>KICH</code> (trigger minutes) to <code>[0, 6, 7]</code>, predict which run is ABORTED, then run it.</li>
</ol><p><strong>Done when:</strong> in step 2, situations H and A print <code>Deploy staging     chạy</code> and B still prints <code>-- bỏ qua</code>; step 3 prints <code>PORT=20431</code>; in step 4 only #2 is ABORTED in abortPrevious mode.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Directive</span><span class="v">A declaration block such as when, environment, options.</span></div>
<div class="kv"><span class="k">Tag</span><span class="v">A fixed name attached to a commit, e.g. v1.2.0.</span></div>
<div class="kv"><span class="k">Glob</span><span class="v">A pattern using * and ** to match names.</span></div>
<div class="kv"><span class="k">String interpolation</span><span class="v">Pasting a variable's value into a string before it is used.</span></div>
<div class="kv"><span class="k">Timeout</span><span class="v">Stop when the time limit passes.</span></div>
<div class="kv"><span class="k">Retry</span><span class="v">Run again on failure, with a limit on total runs.</span></div>
<div class="kv"><span class="k">Flaky</span><span class="v">Passes and fails although the code did not change.</span></div>
<div class="kv"><span class="k">Idempotent</span><span class="v">Doing it many times gives the same result as once.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li><code>when</code> decides whether a stage runs; being skipped does not turn the build red.</li>
<li><code>branch</code> needs Multibranch; tags are not built automatically by default.</li>
<li>Environment variables are text; every <code>sh</code> is a new shell; keep <code>sh</code> commands single-quoted.</li>
<li><code>retry(3)</code> means three runs; wrap only operations that are safe to repeat.</li>
<li><code>disableConcurrentBuilds</code> locks within one job: it queues, or aborts the old run with <code>abortPrevious</code>.</li>
<li><code>buildDiscarder</code> deletes on exceeding either the count or the age, except protected builds.</li>
</ul>

<h3>Sources and further reading</h3>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/syntax/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline Syntax</span><span class="lc-sub">when, environment, parameters, options and the evaluation order.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/jenkinsfile/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Using a Jenkinsfile</span><span class="lc-sub">Environment variables and the string interpolation warning.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/pipeline/steps/workflow-basic-steps/" target="_blank" rel="noopener">
  <span class="lc-ico">⏱️</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Basic Steps reference</span><span class="lc-sub">retry, timeout and withEnv parameters.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/multibranch/" target="_blank" rel="noopener">
  <span class="lc-ico">🌿</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Branches and Pull Requests</span><span class="lc-sub">BRANCH_NAME, CHANGE_ID and branch scanning.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/basic-branch-build-strategies/" target="_blank" rel="noopener">
  <span class="lc-ico">🏷️</span>
  <span class="lc-body"><span class="lc-title">Basic Branch Build Strategies plugin</span><span class="lc-sub">Why tags are not built by default and how to change it.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/lockable-resources/" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">Lockable Resources plugin</span><span class="lc-sub">The lock step shared between jobs.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.2 · Điều kiện, biến, tham số, giới hạn</span>
<h2>Bốn chỉ thị quyết định stage nào chạy, chạy với giá trị gì, được chạy bao lâu và giữ lại những gì</h2>
<p class="lead">Bài này trả lời: làm sao để chỉ <code>main</code> mới deploy staging và chỉ tag mới đụng production; biến môi trường khác tham số build thế nào; và chặn build treo, build chạy chồng, đĩa đầy bằng dòng nào. Học xong bạn đọc được phần "đầu trang" của một Jenkinsfile ở công ty và đoán trước stage nào sẽ bị bỏ qua.</p>

<p>Tình huống tuần đầu thực tập: mentor hỏi "sao anh merge vào main rồi mà stage Deploy màu xám?". Không có lỗi nào để đọc, vì stage đó không đỏ, nó <em>bị bỏ qua</em>. Muốn trả lời, bạn phải đọc được điều kiện của nó và biết Jenkins đang đặt những biến gì cho lượt build đó.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-3-5-dieu-kien">GitHub Actions 3.5 — Điều kiện trong thực tế</a> và <a href="/courses/github-actions/learn?lessonSlug=ga-7-2-concurrency">7.2 — concurrency</a>: điều kiện quyết định phần nào của pipeline được chạy, và hai lượt chạy chồng nhau là chuyện phải khai báo chứ không tự an toàn. Bài này không dạy lại hai ý đó. Nó đi vào bốn chỉ thị của Jenkins: <code>when</code>, <code>environment</code>, <code>parameters</code>, <code>options</code>.</p></div>

<p>Ta đi tiếp từ khung ba stage của <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-1-cau-truc">bài 2.1</a>. Cần lab ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a> (agent label <code>linux</code>, repo <code>labflow</code> đã commit <code>package-lock.json</code>) và job Multibranch tạo ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-4-freestyle-vs-pipeline">bài 1.4</a>.</p>

<h3>Liên tưởng: bốn dòng ghi thêm trên tờ lịch trình</h3>
<div class="kv-grid">
<div class="kv"><span class="k">when (khi nào chạy)</span><span class="v">"Chặng ra sân bay chỉ đi khi khách có vé bay". Sai điều kiện thì bỏ chặng, không phải hỏng chuyến.</span></div>
<div class="kv"><span class="k">environment (biến môi trường)</span><span class="v">Bảng thông tin dán trên xe: ai ngồi trong xe cũng đọc được, ví dụ tên hãng, số tổng đài.</span></div>
<div class="kv"><span class="k">parameters (tham số build)</span><span class="v">Ô khách điền lúc gọi xe: đi đâu, có cần ghế trẻ em không.</span></div>
<div class="kv"><span class="k">options (tuỳ chọn vận hành)</span><span class="v">Nội quy của hãng: chuyến quá giờ thì huỷ, một xe không nhận hai chuyến, sổ chỉ giữ 30 ngày.</span></div>
</div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">pipeline → options</span><span class="lz-v">Áp cho cả lượt chạy: timeout, disableConcurrentBuilds, buildDiscarder.</span></div>
<div class="lz-layer"><span class="lz-k">pipeline → parameters</span><span class="lz-v">Chỉ khai được một lần, ở cấp pipeline.</span></div>
<div class="lz-layer"><span class="lz-k">pipeline → environment</span><span class="lz-v">Mọi bước của mọi stage đều thấy.</span></div>
<div class="lz-layer"><span class="lz-k">  stage → when</span><span class="lz-v">Chỉ có ở stage. Quyết định stage này chạy hay bỏ.</span></div>
<div class="lz-layer"><span class="lz-k">  stage → options</span><span class="lz-v">Tập con: timeout, retry, timestamps, skipDefaultCheckout.</span></div>
<div class="lz-layer"><span class="lz-k">  stage → environment</span><span class="lz-v">Chỉ các bước trong stage này thấy.</span></div>
</div>

<h3>Tệp của bài: pipeline LabFlow có điều kiện</h3>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  options {
    timeout(time: 15, unit: 'MINUTES')
    disableConcurrentBuilds()
    buildDiscarder(logRotator(numToKeepStr: '20', daysToKeepStr: '30', artifactNumToKeepStr: '5'))
  }
  parameters {
    choice(name: 'DICH', choices: ['staging', 'production'], description: 'Noi deploy')
    booleanParam(name: 'CHAY_SMOKE', defaultValue: true, description: 'Chay smoke test')
  }
  environment {
    APP_NAME = 'labflow'
    PORT = '3000'
  }
  stages {
    stage('Install') {
      steps {
        retry(3) {
          sh 'npm ci'
        }
      }
    }
    stage('Test') {
      steps {
        sh './ci/test.sh'
      }
    }
    stage('Smoke') {
      when {
        expression { params.CHAY_SMOKE }
      }
      options {
        timeout(time: 2, unit: 'MINUTES')
      }
      environment {
        PORT = '20430'
      }
      steps {
        sh './ci/smoke.sh'
      }
    }
    stage('Deploy staging') {
      when {
        branch 'main'
        equals expected: 'staging', actual: params.DICH
      }
      steps {
        sh './ci/deploy-gia.sh'
      }
    }
    stage('Deploy production') {
      when {
        tag 'v*'
        equals expected: 'production', actual: params.DICH
      }
      steps {
        sh './ci/deploy-gia.sh'
      }
    }
  }
}</code></pre>
<p>(Không chạy trong bài — máy soạn không có Jenkins. Các luật của tệp này được mô phỏng phía dưới, đọc chính tệp này.) <strong>Deploy giả</strong> nghĩa là chỉ in ra việc sẽ làm; deploy thật học ở chương 8 và 9. Script <code>ci/deploy-gia.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Deploy GIA: chi in viec se lam. DICH den tu tham so cua pipeline.
set -euo pipefail
case "&#36;{DICH:?chua dat DICH}" in
  staging | production)
    echo "DEPLOY GIA &#36;{APP_NAME:-labflow} -&gt; $DICH (ban &#36;{TAG_NAME:-&#36;{GIT_COMMIT:-local}})"
    ;;
  *)
    echo "DICH khong hop le" &gt;&amp;2
    exit 2
    ;;
esac</code></pre>
<table>
<thead><tr><th>Dòng</th><th>Đọc thành tiếng Việt</th></tr></thead>
<tbody>
<tr><td><code>timeout(time: 15, …)</code></td><td>Cả lượt chạy quá 15 phút thì bị dừng.</td></tr>
<tr><td><code>disableConcurrentBuilds()</code></td><td>Không cho hai lượt của job này chạy cùng lúc.</td></tr>
<tr><td><code>buildDiscarder(…)</code></td><td>Luật bỏ lịch sử cũ.</td></tr>
<tr><td><code>choice(name: 'DICH', …)</code></td><td>Ô chọn nơi deploy; giá trị đứng đầu là mặc định.</td></tr>
<tr><td><code>when { branch 'main' … }</code></td><td>Hai điều kiện viết liền nhau phải <em>cùng</em> đúng.</td></tr>
</tbody>
</table>

<h3>when: chạy stage theo nhánh, tag và giá trị</h3>
<p>Trong <code>when</code> phải có ít nhất một điều kiện. Nhiều điều kiện đặt cạnh nhau được hiểu là "tất cả", giống bọc trong <code>allOf</code>. Bảng những điều kiện hay gặp, theo trang Pipeline Syntax:</p>
<table>
<thead><tr><th>Điều kiện</th><th>Đúng khi</th><th>Lưu ý</th></tr></thead>
<tbody>
<tr><td><code>branch 'main'</code></td><td>Nhánh đang build khớp mẫu</td><td>Chỉ chạy được ở Multibranch Pipeline</td></tr>
<tr><td><code>tag 'v*'</code></td><td>Biến <code>TAG_NAME</code> khớp mẫu</td><td>Mẫu rỗng thì giống <code>buildingTag()</code></td></tr>
<tr><td><code>buildingTag()</code></td><td>Đang build một tag (nhãn phiên bản của Git)</td><td></td></tr>
<tr><td><code>changeRequest()</code></td><td>Đang build pull request / merge request (yêu cầu gộp mã)</td><td>Lọc thêm được, ví dụ <code>changeRequest target: 'main'</code></td></tr>
<tr><td><code>changeset 'docs/**'</code></td><td>Có tệp thay đổi khớp mẫu</td><td>Dựa trên danh sách thay đổi của lượt build</td></tr>
<tr><td><code>environment name: 'X', value: 'y'</code></td><td>Biến môi trường X bằng y</td><td></td></tr>
<tr><td><code>equals expected: a, actual: b</code></td><td>Hai giá trị bằng nhau</td><td></td></tr>
<tr><td><code>expression { … }</code></td><td>Đoạn Groovy trả về đúng</td><td>Chuỗi <code>"false"</code> vẫn tính là đúng</td></tr>
<tr><td><code>triggeredBy 'TimerTrigger'</code></td><td>Lượt build do lịch hẹn kích</td><td>Trigger học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-4-trigger">bài 2.4</a></td></tr>
<tr><td><code>not</code>, <code>allOf</code>, <code>anyOf</code></td><td>Phủ định, tất cả, ít nhất một</td><td>Lồng nhau được</td></tr>
</tbody>
</table>
<p>Mẫu của <code>branch</code>, <code>tag</code> và <code>changeset</code> mặc định là <strong>glob kiểu Ant</strong> (mẫu đường dẫn: <code>*</code> không vượt qua dấu <code>/</code>, <code>**</code> thì vượt). Muốn biểu thức chính quy hoặc so bằng đúng chữ thì thêm <code>comparator: 'REGEXP'</code> hoặc <code>'EQUALS'</code>:</p>
<pre><code class="language-text">when {
  anyOf {
    branch 'main'
    branch pattern: 'release/&#92;&#92;d+&#92;&#92;.&#92;&#92;d+', comparator: 'REGEXP'
  }
  not { changeRequest() }
}</code></pre>

<h3>Chạy thử từng bước 1: bảy lượt build, stage nào bị bỏ</h3>
<p>Tạo thư mục <code>jgc-lab/b22</code>. Chép <code>doc-jf.mjs</code> từ bài 2.1 sang, lưu <code>Jenkinsfile</code> và <code>ci/deploy-gia.sh</code> ở trên (<code>chmod +x ci/deploy-gia.sh</code>). Rồi lưu tệp sau thành <code>01-when.mjs</code>. Nó đọc <em>chính</em> Jenkinsfile của bạn và áp luật <code>when</code> cho bảy tình huống. Nó bỏ qua: agent, thứ tự xét, stage hỏng, và chỉ hiểu <code>expression</code> dạng đơn giản.</p>
<pre><code class="language-javascript">// Đánh giá khối when của MỘT Jenkinsfile trong nhiều tình huống build.
// Dùng: node 01-when.mjs Jenkinsfile
import fs from 'node:fs';
import { docCay, ten, tim, tenStage } from './doc-jf.mjs';

// Glob kiểu Ant: * không vượt dấu /, ** thì vượt
const glob = (mau, chu) =&gt; new RegExp('^' + mau.split(/(&#92;*&#92;*&#92;/|&#92;*&#92;*|&#92;*)/).map((m) =&gt;
  m === '**/' ? '(?:.*/)?' : m === '**' ? '.*' : m === '*' ? '[^/]*'
    : m.replace(/[.+?^&#36;{}()|[&#92;]&#92;&#92;]/g, '&#92;&#92;$&amp;')).join('') + '$').test(chu);
const trongNhay = (s) =&gt; s.match(/'([^']*)'/)?.[1];
const giaTri = (bt, b) =&gt; (bt.startsWith('params.') ? b.params[bt.slice(7)] : trongNhay(bt));

function dung(nut, b) {
  const con = () =&gt; nut.con.map((c) =&gt; dung(c, b));
  switch (ten(nut)) {
    case 'when': case 'allOf': return con().every(Boolean);
    case 'anyOf': return con().some(Boolean);
    case 'not': return !con()[0];
    case 'branch': return b.env.BRANCH_NAME !== undefined &amp;&amp; glob(trongNhay(nut.head), b.env.BRANCH_NAME);
    case 'tag': return b.env.TAG_NAME !== undefined &amp;&amp; glob(trongNhay(nut.head), b.env.TAG_NAME);
    case 'buildingTag': return b.env.TAG_NAME !== undefined;
    case 'changeRequest': return b.env.CHANGE_ID !== undefined;
    case 'changeset': return b.tepDoi.some((t) =&gt; glob(trongNhay(nut.head), t));
    case 'beforeAgent': return true;               // đổi THỜI ĐIỂM xét, không đổi đúng/sai
    case 'equals': {
      const [, mong, that] = nut.head.match(/expected:&#92;s*(.+?),&#92;s*actual:&#92;s*(.+)$/);
      return giaTri(mong, b) === giaTri(that, b);
    }
    case 'expression': return Boolean(giaTri(nut.con[0].head, b));
    default: throw new Error('mô phỏng chưa hỗ trợ điều kiện: ' + ten(nut));
  }
}

const macDinh = { DICH: 'staging', CHAY_SMOKE: true };
const TINH_HUONG = [
  ['A: multibranch, nhánh main', { BRANCH_NAME: 'main' }, {}],
  ['B: multibranch, nhánh feature/dat-phong', { BRANCH_NAME: 'feature/dat-phong' }, {}],
  ['C: multibranch, pull request số 7', { BRANCH_NAME: 'PR-7', CHANGE_ID: '7' }, {}],
  ['D: tag v1.2.0, tham số mặc định', { BRANCH_NAME: 'v1.2.0', TAG_NAME: 'v1.2.0' }, {}],
  ['E: tag v1.2.0, chọn production', { BRANCH_NAME: 'v1.2.0', TAG_NAME: 'v1.2.0' }, { DICH: 'production' }],
  ['F: main, chọn production, tắt smoke', { BRANCH_NAME: 'main' }, { DICH: 'production', CHAY_SMOKE: false }],
  ['G: job Pipeline thường (không multibranch)', {}, {}],
];

const p = tim(docCay(fs.readFileSync(process.argv[2], 'utf8')), 'pipeline');
console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/syntax/#when');
for (const [nhan, env, doi] of TINH_HUONG) {
  const b = { env, params: { ...macDinh, ...doi }, tepDoi: [] };
  console.log(&#96;&#92;n&#36;{nhan}&#96;);
  for (const s of tim(p, 'stages').con) {
    const w = tim(s, 'when');
    console.log(&#96;  &#36;{tenStage(s).padEnd(18)} &#36;{!w || dung(w, b) ? 'chạy' : '-- bỏ qua'}&#96;);
  }
}

console.log('&#92;n--- mẫu glob kiểu Ant');
for (const [mau, chu] of [['release/*', 'release/1.0'], ['release/*', 'release/1.0/va-loi'], ['release/**', 'release/1.0/va-loi'],
  ['v*', 'v1.2.0'], ['v*', 'viet-lai-api'], ['docs/**', 'docs/api/phong.md'], ['**/*.js', 'src/server.mjs']])
  console.log(&#96;  &#36;{mau.padEnd(11)} &#36;{chu.padEnd(20)} &#36;{glob(mau, chu) ? 'khớp' : 'KHÔNG khớp'}&#96;);</code></pre>
<p>Chạy <code>node 01-when.mjs Jenkinsfile</code>:</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/syntax/#when

A: multibranch, nhánh main
  Install            chạy
  Test               chạy
  Smoke              chạy
  Deploy staging     chạy
  Deploy production  -- bỏ qua

B: multibranch, nhánh feature/dat-phong
  Install            chạy
  Test               chạy
  Smoke              chạy
  Deploy staging     -- bỏ qua
  Deploy production  -- bỏ qua

C: multibranch, pull request số 7
  Install            chạy
  Test               chạy
  Smoke              chạy
  Deploy staging     -- bỏ qua
  Deploy production  -- bỏ qua

D: tag v1.2.0, tham số mặc định
  Install            chạy
  Test               chạy
  Smoke              chạy
  Deploy staging     -- bỏ qua
  Deploy production  -- bỏ qua

E: tag v1.2.0, chọn production
  Install            chạy
  Test               chạy
  Smoke              chạy
  Deploy staging     -- bỏ qua
  Deploy production  chạy

F: main, chọn production, tắt smoke
  Install            chạy
  Test               chạy
  Smoke              -- bỏ qua
  Deploy staging     -- bỏ qua
  Deploy production  -- bỏ qua

G: job Pipeline thường (không multibranch)
  Install            chạy
  Test               chạy
  Smoke              chạy
  Deploy staging     -- bỏ qua
  Deploy production  -- bỏ qua

--- mẫu glob kiểu Ant
  release/*   release/1.0          khớp
  release/*   release/1.0/va-loi   KHÔNG khớp
  release/**  release/1.0/va-loi   khớp
  v*          v1.2.0               khớp
  v*          viet-lai-api         khớp
  docs/**     docs/api/phong.md    khớp
  **/*.js     src/server.mjs       KHÔNG khớp</div>
<p>Đọc bốn chỗ đáng chú ý:</p>
<ul>
<li><strong>A và B:</strong> cùng một tệp, chỉ <code>main</code> deploy staging.</li>
<li><strong>D và E:</strong> tag một mình chưa đủ cho production. Phải có người chọn <code>production</code>.</li>
<li><strong>F:</strong> đứng ở <code>main</code> mà chọn production thì <em>không deploy gì cả</em>. Build vẫn xanh. Người bấm dễ tưởng đã lên production.</li>
<li><strong>G:</strong> job Pipeline thường không có <code>BRANCH_NAME</code>, nên <code>branch 'main'</code> không bao giờ đúng. Đây là câu trả lời phổ biến nhất cho "sao Deploy màu xám".</li>
</ul>
<p>Nhìn phần cuối: <code>v*</code> khớp cả <code>viet-lai-api</code>. Nếu ai đó đặt tag kiểu ấy, điều kiện production coi nó là phiên bản. Muốn chặt thì dùng <code>comparator: 'REGEXP'</code> với mẫu số phiên bản. Và <code>**/*.js</code> không khớp <code>server.mjs</code>: điều kiện sai đuôi tệp làm stage bị bỏ trong im lặng.</p>

<h3>Tag không tự build, và changeset có thể rỗng</h3>
<p>Theo trang plugin <em>Basic Branch Build Strategies</em>, mặc định của Multibranch là <strong>build mọi thứ trừ tag</strong>. Nghĩa là đẩy tag <code>v1.2.0</code> chưa làm gì chạy cả. Muốn thấy tag, nguồn nhánh cần hành vi <em>Discover tags</em>; muốn tự build tag thì cài plugin đó và khai chiến lược (khi đã khai một chiến lược, mặc định cũ không còn, phải khai lại cả phần nhánh). Nhiều đội cố tình giữ mặc định: production cần một người bấm.</p>
<p>Job con của một tag cũng là job mới. Như <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-4-freestyle-vs-pipeline">bài 1.4</a> đã dặn, <code>parameters</code> chỉ được ghi vào job sau khi một lượt đã đọc Jenkinsfile. Nên lần đầu bạn thấy nút <strong>Build Now</strong> (chạy với mặc định), lần sau mới có <strong>Build with Parameters</strong> để chọn <code>production</code>.</p>
<p>Còn <code>changeset</code> so với những commit mới của lượt build này. Bấm chạy lại khi không có commit mới, danh sách có thể rỗng và stage bị bỏ. Đừng dùng nó làm điều kiện duy nhất cho việc bắt buộc phải chạy.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — coi <code>when</code> là ổ khoá bảo vệ production.</strong> Điều kiện nằm trong Jenkinsfile của chính nhánh đang build. Ai đẩy được nhánh thì sửa được dòng đó. <code>when</code> chỉ tránh chạy <em>nhầm</em>, không chặn người <em>cố ý</em>. Quyền phải đặt ngoài tệp: ai được đẩy nhánh/tag, và khoá production nằm ở job/folder riêng (bài 1.4, chương 4).</p></div>

<h3>Thứ tự Jenkins xử lý một stage: beforeAgent và bạn bè</h3>
<p>Mặc định, <code>when</code> được xét <em>sau</em> khi stage đã vào <code>options</code> và <code>agent</code> riêng của nó. Tức là có thể xin được máy rồi mới biết "không cần chạy". Với stage có <code>input</code> (chờ người bấm), mặc định còn hỏi duyệt <em>trước khi</em> xét <code>when</code>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">options của stage</span><span class="lz-d">Ví dụ đồng hồ timeout của stage bắt đầu chạy.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">input</span><span class="lz-d">Nếu có, đứng chờ người bấm.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">agent của stage</span><span class="lz-d">Xin máy, chiếm executor.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">when</span><span class="lz-d">Mặc định xét ở đây.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">steps</span><span class="lz-d">Chỉ chạy khi when đúng.</span></div>
</div>
<p>Ba công tắc kéo việc xét <code>when</code> lên sớm: <code>beforeAgent true</code> (trước khi xin máy), <code>beforeInput true</code> (trước khi hỏi duyệt), <code>beforeOptions true</code> (trước cả options). Khai nhiều cái thì <code>beforeOptions</code> thắng <code>beforeInput</code>, <code>beforeInput</code> thắng <code>beforeAgent</code>.</p>
<pre><code class="language-text">stage('Build anh') {
  agent { label 'docker' }
  when {
    beforeAgent true
    branch 'main'
  }
  steps {
    echo 'chi xin may "docker" khi dang o main'
  }
}</code></pre>
<p>(Không chạy trong bài — cần Jenkins.) Công tắc này chỉ có ích khi stage có <code>agent</code> riêng. Trong tệp của bài, agent khai ở đầu pipeline nên máy đã được cấp từ trước.</p>

<h3>environment: biến đi tới bước sh thế nào</h3>
<p><code>environment</code> là danh sách <code>TÊN = giá trị</code>. Đặt trong <code>pipeline</code> thì mọi bước thấy; đặt trong <code>stage</code> thì chỉ stage đó thấy. Trong Groovy đọc bằng <code>env.TÊN</code>; trong shell đọc <code>$TÊN</code>. Jenkins cũng đặt sẵn các biến như <code>BUILD_NUMBER</code>, <code>BRANCH_NAME</code> (multibranch), <code>GIT_COMMIT</code>.</p>
<p>Tệp <code>02-bien.mjs</code> ghép hai tầng biến theo Jenkinsfile của bạn rồi chạy <code>sh</code> <strong>thật</strong>:</p>
<pre><code class="language-javascript">// Biến môi trường đi tới bước sh thế nào. Lệnh sh chạy THẬT; việc ghép các tầng biến là mô phỏng.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import { docCay, tim, tenStage } from './doc-jf.mjs';

const sh = (lenh, env = {}) =&gt; spawnSync('sh', ['-c', &#96;exec 2&gt;&amp;1&#92;n&#36;{lenh}&#96;],
  { env: { PATH: process.env.PATH, ...env }, encoding: 'utf8' }).stdout.trimEnd();
const khai = (nut) =&gt; Object.fromEntries((tim(nut, 'environment')?.con ?? [])
  .map((c) =&gt; c.head.match(/^(&#92;w+)&#92;s*=&#92;s*'([^']*)'/).slice(1)));

console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/syntax/#environment; sh chạy thật');
const p = tim(docCay(fs.readFileSync('Jenkinsfile', 'utf8')), 'pipeline');
const thamSo = { DICH: 'staging', CHAY_SMOKE: 'false' };      // vào môi trường thì là CHỮ

console.log('&#92;n--- 1. mỗi stage thấy gì');
for (const s of tim(p, 'stages').con.slice(1, 3)) {
  const env = { ...thamSo, ...khai(p), ...khai(s) };           // tầng stage đè tầng pipeline
  console.log(&#96;&#36;{tenStage(s).padEnd(6)} &#96; + sh('echo "APP_NAME=$APP_NAME PORT=$PORT DICH=$DICH"', env));
}

console.log('&#92;n--- 2. export trong một bước sh KHÔNG sang bước sau');
console.log('bước 1: ' + sh('export BAN=abc123; echo "BAN=$BAN"'));
console.log('bước 2: ' + sh('echo "BAN=&#36;{BAN:-&lt;rong&gt;}"'));

console.log('&#92;n--- 3. CHAY_SMOKE=false khi đã thành chữ');
console.log(sh('[ -n "$CHAY_SMOKE" ] &amp;&amp; echo "hỏi &#92;'có giá trị không?&#92;'  -&gt; CÓ"', thamSo));
console.log(sh('[ "$CHAY_SMOKE" = true ] &amp;&amp; echo "so với true -&gt; CHẠY" || echo "so với true             -&gt; BỎ QUA"', thamSo));

console.log('&#92;n--- 4. một tham số kiểu chữ do người bấm build gõ');
const ghiChu = 'sua loi; echo LENH-LA-DA-CHAY';
console.log('(a) giá trị bị dán vào lệnh (kiểu nháy kép của Groovy, mô phỏng bằng nối chuỗi):');
console.log(sh('echo ghi chu: ' + ghiChu));
console.log('(b) lệnh giữ nguyên, shell tự đọc biến (kiểu nháy đơn):');
console.log(sh('echo "ghi chu: $GHI_CHU"', { GHI_CHU: ghiChu }));

console.log('&#92;n--- 5. ci/deploy-gia.sh: ShellCheck và chạy thật');
const sc = spawnSync('shellcheck', ['ci/deploy-gia.sh'], { encoding: 'utf8' });
console.log(&#96;shellcheck: mã thoát &#36;{sc.status}&#96;);
for (const dich of ['staging', 'prod']) {
  const r = spawnSync('./ci/deploy-gia.sh', { env: { PATH: process.env.PATH, DICH: dich }, encoding: 'utf8' });
  console.log(&#96;DICH=&#36;{dich.padEnd(8)} mã &#36;{r.status}  &#36;{(r.stdout + r.stderr).trim()}&#96;);
}</code></pre>
<p>Chạy <code>node 02-bien.mjs</code> trong <code>jgc-lab/b22</code> (cần ShellCheck, cài theo lab 0.1):</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/syntax/#environment; sh chạy thật

--- 1. mỗi stage thấy gì
Test   APP_NAME=labflow PORT=3000 DICH=staging
Smoke  APP_NAME=labflow PORT=20430 DICH=staging

--- 2. export trong một bước sh KHÔNG sang bước sau
bước 1: BAN=abc123
bước 2: BAN=&lt;rong&gt;

--- 3. CHAY_SMOKE=false khi đã thành chữ
hỏi 'có giá trị không?'  -&gt; CÓ
so với true             -&gt; BỎ QUA

--- 4. một tham số kiểu chữ do người bấm build gõ
(a) giá trị bị dán vào lệnh (kiểu nháy kép của Groovy, mô phỏng bằng nối chuỗi):
ghi chu: sua loi
LENH-LA-DA-CHAY
(b) lệnh giữ nguyên, shell tự đọc biến (kiểu nháy đơn):
ghi chu: sua loi; echo LENH-LA-DA-CHAY

--- 5. ci/deploy-gia.sh: ShellCheck và chạy thật
shellcheck: mã thoát 0
DICH=staging  mã 0  DEPLOY GIA labflow -&gt; staging (ban local)
DICH=prod     mã 2  DICH khong hop le</div>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tầng sâu hơn đè tầng ngoài</div><div class="lz-nsub">Smoke thấy PORT=20430, Test vẫn thấy 3000.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Mỗi bước sh là một shell mới</div><div class="lz-nsub">export ở bước trước biến mất ở bước sau. Muốn giữ thì dùng environment, withEnv, hoặc viết chung một khối sh.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Biến môi trường là CHỮ</div><div class="lz-nsub">"false" vẫn là một chuỗi có nội dung. Phải so với "true".</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Nội suy là dán chữ vào lệnh</div><div class="lz-nsub">Giá trị dán vào lệnh thì dấu ; trong đó thành lệnh mới.</div></div></div>
</div>
<p>Hai cách đặt biến lúc đang chạy mà bạn sẽ gặp trong mã cũ. <code>withEnv</code> đặt biến cho riêng một khối. <code>sh(returnStdout: true …)</code> lấy chữ lệnh in ra, và phải <code>.trim()</code> để bỏ ký tự trắng ở cuối; vì có phép gán Groovy nên cần <code>script { }</code>:</p>
<pre><code class="language-text">steps {
  script {
    env.BAN = sh(returnStdout: true, script: 'git rev-parse --short HEAD').trim()
  }
  withEnv(['NODE_ENV=test']) {
    sh 'echo "ban $BAN, che do $NODE_ENV"'
  }
}</code></pre>
<p>(Không chạy trong bài — cần Jenkins.) <code>environment</code> còn có hàm <code>credentials('id')</code> để lấy bí mật từ kho của Jenkins. Đừng viết mật khẩu thành <code>TÊN = '…'</code>: Jenkinsfile nằm trong Git. Cách dùng kho học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-2-credentials">bài 4.2</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — <code>when { expression { env.CHAY_SMOKE } }</code> chạy cả khi giá trị là false.</strong> Trang Pipeline Syntax ghi rõ: trả về chuỗi <code>"0"</code> hay <code>"false"</code> vẫn được coi là <em>đúng</em>. Tham số boolean đọc qua <code>params.CHAY_SMOKE</code> mới là kiểu đúng/sai; đọc qua <code>env</code> là chữ, phải viết <code>env.CHAY_SMOKE == 'true'</code>.</p></div>

<h3>parameters: hỏi người bấm nút</h3>
<table>
<thead><tr><th>Kiểu</th><th>Ví dụ khai</th><th>Người dùng thấy</th></tr></thead>
<tbody>
<tr><td>string</td><td><code>string(name: 'GHI_CHU', defaultValue: '')</code></td><td>Ô gõ một dòng</td></tr>
<tr><td>text</td><td><code>text(name: 'MO_TA', defaultValue: '')</code></td><td>Ô gõ nhiều dòng</td></tr>
<tr><td>booleanParam</td><td><code>booleanParam(name: 'CHAY_SMOKE', defaultValue: true)</code></td><td>Ô đánh dấu</td></tr>
<tr><td>choice</td><td><code>choice(name: 'DICH', choices: ['staging', 'production'])</code></td><td>Danh sách chọn</td></tr>
<tr><td>password</td><td><code>password(name: 'MA', defaultValue: '')</code></td><td>Ô che chữ. Không thay được kho credentials</td></tr>
</tbody>
</table>
<p>Đọc giá trị bằng <code>params.TÊN</code>. Theo tài liệu, tham số cũng được xuất thành biến môi trường lúc build bắt đầu, nên script shell đọc được <code>$DICH</code> mà không cần truyền gì thêm. Đó là lý do <code>deploy-gia.sh</code> dùng thẳng <code>DICH</code>.</p>
<p><em>Nếu… thì sao</em> ở lượt đầu tiên, khi job chưa biết có tham số? Tài liệu mình đọc không nói rõ <code>params</code> chứa gì lúc ấy, nên đừng đoán: thử trên Jenkins của bạn, và viết sao cho "giá trị rỗng" nghĩa là <em>không làm việc nguy hiểm</em>. Điều kiện production trong bài đạt ý đó (rỗng thì không bằng <code>'production'</code>). Điều kiện smoke thì ngược lại: rỗng là bỏ smoke. Với cửa kiểm tra, nên đặt tên kiểu <code>BO_SMOKE</code> và viết <code>params.BO_SMOKE != true</code>. Tệp của bài vẫn giữ <code>CHAY_SMOKE</code>, nên khi thử trên Jenkins thật, nếu lượt đầu bỏ mất stage thì chạy thêm một lượt rồi mới kết luận (xem mục "Chạy trên Jenkins thật").</p>
<div class="callout danger"><p><strong>Góc kẻ xấu:</strong> ai có quyền bấm Build là gõ được vào ô tham số; tên nhánh thì do người đẩy đặt. Xem lại mục 4 của output: <code>sh "echo &#36;{params.GHI_CHU}"</code> (nháy kép) cho Groovy dán giá trị vào lệnh <em>trước khi</em> shell chạy, nên <code>;</code> mở ra một lệnh mới trên agent. Cách phòng: lệnh <code>sh</code> luôn nháy đơn, shell tự đọc <code>"$GHI_CHU"</code>; giá trị chỉ có vài lựa chọn thì dùng <code>choice</code> <em>và</em> vẫn kiểm lại bằng <code>case</code> trong script như <code>deploy-gia.sh</code>. Chuyện bí mật rò qua nội suy học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-3-ro-ri">bài 4.3</a>.</p></div>

<h3>options: timeout và retry</h3>
<p><strong>timeout</strong> (hạn giờ) dừng việc chạy quá lâu, ví dụ test treo vì đợi một cổng không bao giờ mở. Đơn vị mặc định của bước <code>timeout</code> là <code>MINUTES</code>; cứ viết rõ <code>unit</code> cho người đọc. Còn <code>activity: true</code> đổi nghĩa thành "im lặng không in gì quá lâu thì dừng". Thời gian chờ máy có tính vào hạn hay không đã phân tích ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-2-controller-agent">bài 1.2</a>: hạn đặt ở stage thì tính, hạn đầu pipeline với agent cũng ở đầu thì không.</p>
<p><strong>retry</strong> (thử lại) chạy lại khối khi nó hỏng. Con số là <em>tổng số lần chạy</em>: theo mã nguồn của bước này, <code>retry(3)</code> chạy tối đa ba lần, không phải một lần cộng ba. Đặt được ở <code>options</code> (cả pipeline hoặc cả stage) hay làm một bước bọc đúng một lệnh. Khi hai thứ lồng nhau, ai ở ngoài là chuyện lớn:</p>
<pre><code class="language-javascript">// retry và timeout lồng nhau. Tiến trình con chạy THẬT, đồng hồ thật; retry/timeout là mô phỏng.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';

const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'jgc-'));
const so = path.join(tam, 'so');                       // sổ ghi mỗi lần lệnh chạy
const lenh = (script, signal) =&gt; new Promise((ok, hong) =&gt;
  execFile('sh', ['-c', script], { env: { PATH: process.env.PATH, SO: so }, signal },
    (loi) =&gt; (loi ? hong(new Error(signal?.aborted ? 'HẾT GIỜ' : 'mã ' + loi.code)) : ok())));

// n = TỔNG số lần thử; ngoai = đồng hồ bọc ngoài (nếu nó nổ thì thôi, không thử nữa)
async function retry(n, than, ngoai) {
  for (let lan = 1; ; lan++) {
    try { await than(); console.log(&#96;  lần &#36;{lan}: được&#96;); return; } catch (e) {
      console.log(&#96;  lần &#36;{lan}: &#36;{e.message}&#96;);
      if (lan &gt;= n || ngoai?.aborted) throw e;
    }
  }
}
const timeout = (ms, than) =&gt; than(AbortSignal.timeout(ms));

async function thu(nhan, than) {
  fs.writeFileSync(so, '');
  console.log(&#96;&#92;n&#36;{nhan}&#96;);
  try { await than(); console.log('  =&gt; SUCCESS'); } catch (e) {
    console.log(&#96;  =&gt; &#36;{e.message === 'HẾT GIỜ' ? 'ABORTED' : 'FAILURE'}&#96;);
  }
}

console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/pipeline/steps/workflow-basic-steps/ (retry, timeout)');
try {
  await thu('A. retry(3) với lỗi CHẬP CHỜN (hỏng 2 lần đầu)', () =&gt;
    retry(3, () =&gt; lenh('echo x &gt;&gt; "$SO"; [ "$(wc -l &lt; "$SO")" -ge 3 ]')));
  await thu('B. retry(3) với lỗi THẬT trong mã', () =&gt; retry(3, () =&gt; lenh('exit 1')));

  const CHAM = 'sleep 0.7; exit 1';
  await thu('C. timeout(1s) BỌC NGOÀI retry(3): cả ba lần chung một đồng hồ', () =&gt;
    timeout(1000, (s) =&gt; retry(3, () =&gt; lenh(CHAM, s), s)));
  await thu('D. retry(3) BỌC NGOÀI timeout(1s): mỗi lần một đồng hồ', () =&gt;
    retry(3, () =&gt; timeout(1000, (s) =&gt; lenh(CHAM, s))));

  await thu('E. retry(3) quanh một "deploy" hỏng ở bước kiểm sau cùng', () =&gt;
    retry(3, () =&gt; lenh('echo "chay migration" &gt;&gt; "$SO"; exit 1')));
  console.log(&#96;  migration đã chạy &#36;{fs.readFileSync(so, 'utf8').split('&#92;n').length - 1} lần&#96;);
} finally {
  fs.rmSync(tam, { recursive: true, force: true });
}</code></pre>
<p>Chạy <code>node 03-thu-lai.mjs</code>. Output của một lần chạy trên máy soạn (macOS arm64, Node 26.8.1):</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/pipeline/steps/workflow-basic-steps/ (retry, timeout)

A. retry(3) với lỗi CHẬP CHỜN (hỏng 2 lần đầu)
  lần 1: mã 1
  lần 2: mã 1
  lần 3: được
  =&gt; SUCCESS

B. retry(3) với lỗi THẬT trong mã
  lần 1: mã 1
  lần 2: mã 1
  lần 3: mã 1
  =&gt; FAILURE

C. timeout(1s) BỌC NGOÀI retry(3): cả ba lần chung một đồng hồ
  lần 1: mã 1
  lần 2: HẾT GIỜ
  =&gt; ABORTED

D. retry(3) BỌC NGOÀI timeout(1s): mỗi lần một đồng hồ
  lần 1: mã 1
  lần 2: mã 1
  lần 3: mã 1
  =&gt; FAILURE

E. retry(3) quanh một "deploy" hỏng ở bước kiểm sau cùng
  lần 1: mã 1
  lần 2: mã 1
  lần 3: mã 1
  =&gt; FAILURE
  migration đã chạy 3 lần</div>
<ul>
<li><strong>A:</strong> lỗi chập chờn (flaky: lúc được lúc không, không do mã) thì retry cứu.</li>
<li><strong>B:</strong> lỗi thật thì retry chỉ làm bạn biết tin chậm đi ba lần.</li>
<li><strong>C và D:</strong> cùng lệnh 0,7 giây. Hạn ở ngoài là ngân sách chung, hết giữa lần hai. Hạn ở trong cấp lại cho từng lần, nên tổng thời gian có thể gần gấp ba.</li>
<li><strong>E:</strong> retry quanh deploy làm migration (lệnh đổi cấu trúc cơ sở dữ liệu) chạy ba lần.</li>
</ul>
<p>Mô phỏng này không kiểm một điểm: khi <code>timeout</code> <em>bên trong</em> nổ thì Jenkins có thử lại không. Tài liệu bước <code>retry</code> viết là luôn thử lại trừ khi người dùng huỷ; hãy tự xác nhận trên Jenkins của bạn trước khi dựa vào. Tài liệu cũng liệt kê <code>conditions</code> để chỉ thử lại với vài loại lỗi, như <code>agent()</code> (lỗi nhiều khả năng do hạ tầng):</p>
<pre><code class="language-text">retry(count: 2, conditions: [agent(), nonresumable()]) {
  node('linux') {
    checkout scm
    sh './ci/test.sh'
  }
}</code></pre>
<p>(Dạng scripted, không chạy trong bài — cần Jenkins.)</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — <code>options { retry(3) }</code> ở đầu pipeline "cho chắc".</strong> Nó chạy lại <em>cả</em> pipeline, kể cả stage deploy đã làm dở. Test chập chờn thì được che thành xanh và không ai sửa. Cách dùng: bọc đúng lệnh phụ thuộc mạng và chạy lại nhiều lần vẫn cho cùng kết quả, như <code>npm ci</code> hay tải một tệp. Không bọc deploy.</p></div>

<h3>Chạy thử từng bước 2: disableConcurrentBuilds xếp hàng hay huỷ</h3>
<p><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-1-neu-da-hoc-gha">Bài 1.1</a> đã nói phạm vi: khoá theo <em>một job</em> (multibranch: một nhánh). Ở đây thêm tham số <code>abortPrevious: true</code>: thay vì để lượt mới chờ, Jenkins huỷ lượt đang chạy. Lưu thành <code>04-hang-doi.mjs</code>:</p>
<pre><code class="language-javascript">// Ba build của CÙNG một job được kích lúc phút 0, 1, 2; mỗi build cần 5 phút.
// Giả định: ba yêu cầu khác tham số, nên hàng đợi không gộp chúng.
const KICH = [0, 1, 2];
const LAU = 5;

function chay(cheDo) {
  const build = KICH.map((kich, i) =&gt; ({ so: i + 1, kich, bat: null, het: null, ketQua: '' }));
  let dang = [];
  for (let t = 0; t &lt;= 20; t++) {
    for (const b of dang.filter((x) =&gt; x.bat + LAU === t)) { b.het = t; b.ketQua = 'xong'; }
    dang = dang.filter((x) =&gt; x.het === null);
    if (cheDo === 'abortPrevious' &amp;&amp; build.some((b) =&gt; b.kich === t))
      for (const b of dang.splice(0)) { b.het = t; b.ketQua = 'ABORTED'; }
    for (const b of build.filter((x) =&gt; x.bat === null &amp;&amp; x.kich &lt;= t)) {
      if (cheDo !== 'khong' &amp;&amp; dang.length) break;
      b.bat = t; dang.push(b);
    }
  }
  return build;
}

console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/syntax/#options');
for (const [cheDo, nhan] of [['khong', 'không khai gì'], ['cam', 'disableConcurrentBuilds()'], ['abortPrevious', 'disableConcurrentBuilds(abortPrevious: true)']]) {
  console.log(&#96;&#92;n&#36;{nhan}&#96;);
  for (const b of chay(cheDo)) {
    const vach = Array.from({ length: 16 }, (_, t) =&gt; (t &gt;= b.bat &amp;&amp; t &lt; b.het ? '#' : t &gt;= b.kich &amp;&amp; t &lt; b.bat ? '.' : ' ')).join('');
    console.log(&#96;  #&#36;{b.so} |&#36;{vach}| chờ &#36;{b.bat - b.kich}′, phút &#36;{b.bat}→&#36;{b.het}, &#36;{b.ketQua}&#96;);
  }
}
console.log('&#92;n(# = đang chạy, . = nằm chờ trong hàng đợi; mỗi ô là một phút giả lập)');</code></pre>
<p>Chạy <code>node 04-hang-doi.mjs</code>:</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/syntax/#options

không khai gì
  #1 |#####           | chờ 0′, phút 0→5, xong
  #2 | #####          | chờ 0′, phút 1→6, xong
  #3 |  #####         | chờ 0′, phút 2→7, xong

disableConcurrentBuilds()
  #1 |#####           | chờ 0′, phút 0→5, xong
  #2 | ....#####      | chờ 4′, phút 5→10, xong
  #3 |  ........##### | chờ 8′, phút 10→15, xong

disableConcurrentBuilds(abortPrevious: true)
  #1 |#               | chờ 0′, phút 0→1, ABORTED
  #2 | #              | chờ 0′, phút 1→2, ABORTED
  #3 |  #####         | chờ 0′, phút 2→7, xong

(# = đang chạy, . = nằm chờ trong hàng đợi; mỗi ô là một phút giả lập)</div>
<p>Không khai gì: ba lượt chồng lên nhau. Khai mặc định: không chồng, nhưng lượt #3 chờ 8 phút. <code>abortPrevious</code>: chỉ lượt mới nhất chạy hết.</p>
<table>
<thead><tr><th>Loại việc</th><th>Nên chọn</th><th>Vì sao</th></tr></thead>
<tbody>
<tr><td>Pipeline hoặc job <em>chỉ test</em> (nhánh tính năng, pull request)</td><td><code>abortPrevious: true</code></td><td>Kết quả của commit cũ không còn ai cần</td></tr>
<tr><td>Deploy, migration</td><td>Xếp hàng (mặc định)</td><td>Cắt ngang giữa chừng để lại hệ thống nửa cũ nửa mới</td></tr>
<tr><td>Nhiều job cùng deploy một nơi</td><td><code>lock</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-8-bat-dau-tai-day">bài 0.8</a>)</td><td><code>disableConcurrentBuilds</code> không thấy job khác</td></tr>
</tbody>
</table>
<p>Bảng này chọn theo <em>cả tệp pipeline</em>, không theo từng stage: <code>disableConcurrentBuilds</code> đặt ở đầu pipeline áp cho cả lượt chạy, kể cả stage deploy. <code>Jenkinsfile</code> của bài có cả test lẫn deploy, nên hãy giữ mặc định (xếp hàng). Thêm <code>abortPrevious: true</code> vào đó thì một commit mới trên <code>main</code> có thể huỷ ngang lượt đang deploy; chỉ dùng nó cho pipeline hoặc job chỉ test.</p>
<div class="note-ct"><p>cuongthai.com: ngày 03/07/2026 hai quy trình deploy tự chạy khi push đua nhau làm feed lỗi 500; ngày 06/07/2026 lại đua, container backend chết. Hai <em>quy trình khác nhau</em> là đúng trường hợp <code>disableConcurrentBuilds</code> không chặn được. Đợt phát hành app desktop 19–20/08/2026 cho thêm bài học: xếp hàng không ngăn việc <em>trùng</em>. Lượt xếp sau vẫn chạy và dựng đè, nên script phải tự kiểm "phiên bản này đã phát hành chưa".</p></div>

<h3>buildDiscarder: giữ đĩa khi có nhiều nhánh</h3>
<p><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-3-jenkins-home">Bài 1.3</a> đã dạy <code>numToKeepStr</code>, <code>artifactNumToKeepStr</code> và những build được bảo vệ. Hai câu hỏi còn lại: đặt cả số lượng <em>lẫn</em> số ngày thì sao, và multibranch nhân lên thế nào. Lưu thành <code>05-giu-dia.mjs</code>:</p>
<pre><code class="language-javascript">// buildDiscarder khi đặt CẢ số lượng lẫn số ngày, và khi job là multibranch.
console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo mã nguồn hudson/tasks/LogRotator.java (jenkinsci/jenkins, nhánh master)');

// [số build, tuổi tính bằng ngày, kết quả] — mới nhất đứng đầu
const BUILD = [[6, 0, 'FAILURE'], [5, 2, 'FAILURE'], [4, 10, 'FAILURE'], [3, 40, 'FAILURE'], [2, 45, 'SUCCESS'], [1, 90, 'FAILURE']];

function xet(numToKeep, daysToKeep) {
  const tot = BUILD.find((b) =&gt; b[2] === 'SUCCESS');    // lần thành công + ổn định cuối: được bảo vệ
  console.log(&#96;&#92;nnumToKeepStr: '&#36;{numToKeep}', daysToKeepStr: '&#36;{daysToKeep}'&#96;);
  BUILD.forEach((b, i) =&gt; {
    const lyDo = [i &gt;= numToKeep &amp;&amp; 'quá số lượng', b[1] &gt; daysToKeep &amp;&amp; 'quá ngày'].filter(Boolean);
    const quyet = !lyDo.length ? 'giữ' : b === tot ? 'giữ (bảo vệ: lần thành công cuối)' : &#96;XOÁ (&#36;{lyDo.join(' + ')})&#96;;
    console.log(&#96;  #&#36;{b[0]} &#36;{String(b[1]).padStart(2)} ngày &#36;{b[2].padEnd(7)} &#36;{quyet}&#96;);
  });
}
xet(4, 30);
xet(2, 365);

console.log('&#92;nMultibranch: mỗi nhánh là một job, mỗi job có lịch sử RIÊNG.');
const MIB = 80;                                          // GIẢ ĐỊNH: mỗi build giữ 80 MiB
for (const [nhanh, giu] of [[1, 20], [15, 20], [15, 5]]) {
  console.log(&#96;  &#36;{String(nhanh).padStart(2)} nhánh × giữ &#36;{String(giu).padStart(2)} build × &#36;{MIB} MiB = &#36;{(nhanh * giu * MIB / 1024).toFixed(1)} GiB&#96;);
}</code></pre>
<p>Chạy <code>node 05-giu-dia.mjs</code> (kích thước mỗi build là giả định, hãy thay bằng số đo của bạn):</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo mã nguồn hudson/tasks/LogRotator.java (jenkinsci/jenkins, nhánh master)

numToKeepStr: '4', daysToKeepStr: '30'
  #6  0 ngày FAILURE giữ
  #5  2 ngày FAILURE giữ
  #4 10 ngày FAILURE giữ
  #3 40 ngày FAILURE XOÁ (quá ngày)
  #2 45 ngày SUCCESS giữ (bảo vệ: lần thành công cuối)
  #1 90 ngày FAILURE XOÁ (quá số lượng + quá ngày)

numToKeepStr: '2', daysToKeepStr: '365'
  #6  0 ngày FAILURE giữ
  #5  2 ngày FAILURE giữ
  #4 10 ngày FAILURE XOÁ (quá số lượng)
  #3 40 ngày FAILURE XOÁ (quá số lượng)
  #2 45 ngày SUCCESS giữ (bảo vệ: lần thành công cuối)
  #1 90 ngày FAILURE XOÁ (quá số lượng)

Multibranch: mỗi nhánh là một job, mỗi job có lịch sử RIÊNG.
   1 nhánh × giữ 20 build × 80 MiB = 1.6 GiB
  15 nhánh × giữ 20 build × 80 MiB = 23.4 GiB
  15 nhánh × giữ  5 build × 80 MiB = 5.9 GiB</div>
<p>Hai luật hoạt động <strong>độc lập</strong>: vi phạm <em>một trong hai</em> là đủ bị xoá. #3 mới đứng thứ tư theo số lượng nhưng quá 30 ngày nên đi. #2 vi phạm mà vẫn còn vì là lần thành công cuối. Với multibranch, con số giữ được nhân với số nhánh. <code>buildDiscarder</code> chỉ lo lịch sử build trên controller; nó không dọn workspace trên agent, không dọn ảnh Docker. Job của nhánh đã xoá được dọn theo mục cấu hình <em>Orphaned Item Strategy</em> (xử lý mục mồ côi) của job Multibranch, và chỉ sau khi Jenkins quét lại repo.</p>

<h3>Chạy trên Jenkins thật</h3>
<p>Đưa tệp của bài lên một nhánh rồi để job Multibranch <code>labflow-nhanh</code> (bài 1.4) nhận:</p>
<pre><code class="language-bash">cd jgc-lab/labflow
git switch bai-2-1     # nhánh đã có package-lock.json từ bài 2.1
git switch -c bai-2-2
cp ../b22/Jenkinsfile Jenkinsfile
mkdir -p ci
cp ../b22/ci/deploy-gia.sh ci/
git add Jenkinsfile ci/deploy-gia.sh
git update-index --chmod=+x ci/deploy-gia.sh
git commit -m "ci: when, parameters, options"
git push -u origin bai-2-2

# sau khi đã thêm "Discover tags" vào nguồn nhánh của job
git tag v0.2.0
git push origin v0.2.0</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Jenkins) — trên máy bạn, cần thấy:</strong> bấm <strong>Scan Multibranch Pipeline Now</strong>. <em>Lưu ý lượt đầu:</em> Smoke và Deploy staging đều phụ thuộc <code>params</code>, mà lượt đầu job đọc <code>parameters</code> thì bài không chắc <code>params</code> chứa gì. Nếu ở lượt đó Smoke (trên <code>bai-2-2</code>) hoặc Deploy staging (trên <code>main</code>) bị bỏ, hãy chạy thêm một lần bằng <strong>Build with Parameters</strong>, giữ giá trị mặc định, rồi mới chấm "Đạt khi". Nhánh <code>bai-2-2</code> cần chạy Install, Test, Smoke; hai stage Deploy hiện là bị bỏ qua. Tag <code>v0.2.0</code> hiện thành job con nhưng chưa tự chạy. Bấm Build lần một (mặc định staging): hai stage Deploy vẫn bị bỏ. Tải lại trang, chọn <strong>Build with Parameters</strong> → <code>production</code>: chỉ Deploy production chạy và log có dòng <code>DEPLOY GIA labflow -&gt; production (ban v0.2.0)</code>. <strong>Đạt khi:</strong> bạn thấy đúng ba kết quả đó. Gộp nhánh vào <code>main</code> để thấy Deploy staging chạy.</p></div>
<h4>Cổng 20430: hai nhánh của chính LabFlow cũng đụng nhau</h4>
<p>Cổng 20430 phải còn trống trên agent, và job khác không phải mối lo duy nhất. <code>disableConcurrentBuilds</code> khoá theo <em>từng nhánh</em>, nên <code>bai-2-2</code> và <code>main</code> vẫn có thể chạy Smoke cùng lúc. Nếu hai lượt nằm trên cùng một agent (agent có từ hai executor), cả hai cùng đòi cổng 20430.</p>
<p>Kết quả có thể tệ hơn một build đỏ. Đây là bẫy cổng dùng chung đã chạy thật ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-2-controller-agent">bài 1.2</a>: với <code>ci/smoke.sh</code> của lab 0.1, app của lượt sau không mở được cổng và chết, nhưng <code>curl</code> vẫn nhận câu trả lời từ app của lượt trước. Bản hỏng được báo <strong>xanh giả</strong>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">main chạy Smoke</span><span class="lz-d">App bản tốt giữ cổng 20430.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">bai-2-2 chạy Smoke</span><span class="lz-d">App của nhánh này không mở được cổng và chết.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">curl gọi 20430</span><span class="lz-d">App của main trả lời, bai-2-2 ghi SMOKE OK.</span></div>
</div>
<p><strong>Cách 1: mỗi executor một cổng.</strong> <code>EXECUTOR_NUMBER</code> khác nhau giữa các executor trên cùng một node:</p>
<pre><code class="language-text">stage('Smoke') {
  // when, options, environment: giữ như cũ
  steps {
    sh 'PORT=$((20430 + EXECUTOR_NUMBER)) ./ci/smoke.sh'
  }
}</code></pre>
<p>Ví dụ executor 0 dùng 20430, executor 1 dùng 20431; hãy chừa sẵn dải cổng đủ cho số executor. Cách này không đủ khi hai node thật ra nằm trên cùng một máy. Muốn cấp cổng theo build thì đừng chỉ dựa vào <code>BUILD_NUMBER</code>: mỗi nhánh đếm riêng, nên <code>main</code> #3 và <code>bai-2-2</code> #3 trùng số.</p>
<p><strong>Cách 2: khoá bằng <code>lock</code></strong> (plugin Lockable Resources, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-8-bat-dau-tai-day">bài 0.8</a>), mỗi lúc chỉ một lượt được dùng cổng:</p>
<pre><code class="language-text">steps {
  lock('smoke-port-20430') {
    sh './ci/smoke.sh'
  }
}</code></pre>
<p>(Hai đoạn trên không chạy trong bài — cần Jenkins.) <code>lock</code> chỉ có tác dụng với job nào cũng xin <em>đúng tên khoá đó</em>. Nó bắt các lượt chờ nhau, kể cả khi chúng ở hai máy khác nhau, và thời gian chờ trong <code>steps</code> bị tính vào hạn 2 phút của stage Smoke.</p>

<h3>Nếu… thì sao</h3>
<ul>
<li><strong>Mọi stage sau Test bị xám mà không do when?</strong> Có thể stage trước hỏng. Xem trạng thái chung trước rồi mới soi điều kiện.</li>
<li><strong>Muốn bỏ qua các stage sau khi test vàng (unstable)?</strong> Có <code>options { skipStagesAfterUnstable() }</code>; trạng thái này học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-5-post">bài 2.5</a>.</li>
<li><strong>Muốn log có giờ để biết bước nào chậm?</strong> <code>options { timestamps() }</code> (cần plugin Timestamper).</li>
<li><strong>Controller khởi động lại giữa lúc deploy, không muốn nó chạy tiếp?</strong> <code>options { disableResume() }</code>.</li>
<li><strong>Muốn người bấm duyệt trước production?</strong> Đó là <code>input</code>, học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-2-sang-jenkins">bài 9.2</a>. Chọn tham số <em>không phải</em> là duyệt.</li>
</ul>

<h3>cuongthai.com: có cần những thứ này không</h3>
<p>Hiện việc deploy là <code>deploy-nha.sh</code> do một người chạy tay. "when" của nó là chính người bấm; "tham số" là đối số dòng lệnh; "buildDiscarder" là việc dọn đĩa theo lịch. Một người, một máy thì thế vẫn đủ. Cái script không tự cho bạn là <em>khoá chống hai lượt chạy cùng lúc</em> và <em>lịch sử ai deploy gì</em>. Đáng chuyển khi nhiều người cùng deploy, hoặc khách hàng đã chạy Jenkins.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Gần như pipeline nào cũng nên có <code>timeout</code> và <code>buildDiscarder</code>; nhiều đội nhét sẵn vào mẫu dùng chung hoặc <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-1-shared-library">shared library</a>.</li>
<li>Quy ước nhánh và tag được viết ra: nhánh nào đi staging, mẫu tag nào được lên production, ai được đẩy tag.</li>
<li>Deploy production đứng sau người duyệt và dùng credential để riêng, không chỉ sau một dòng <code>when</code>.</li>
<li>Đổi điều kiện deploy là đổi quy trình phát hành, nên review kỹ như đổi mã.</li>
<li>Việc intern hay được giao: "stage này sao bị skip", "job này treo cả đêm, thêm timeout", "đĩa đầy, đặt luật giữ build".</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) "environment khác parameters thế nào?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> environment là giá trị ghi sẵn trong Jenkinsfile (hoặc lấy từ credentials), parameters do người hoặc job khác đưa vào lúc kích build. Đọc bằng <code>env.X</code> và <code>params.X</code>.</li>
<li><em>Đào sâu: "vì sao không nội suy tham số vào sh?"</em> Giá trị có thể chứa lệnh; để shell đọc biến.</li>
<li><em>Lỗi hay gặp:</em> "tham số boolean thì env cũng là boolean". Env luôn là chữ.</li>
</ul>
<p><strong>2. (Intern/fresher) "Làm sao chỉ deploy khi ở nhánh main?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> <code>when { branch 'main' }</code> trong stage Deploy, job loại Multibranch.</li>
<li><em>Đào sâu: "job Pipeline thường thì sao?"</em> Không có <code>BRANCH_NAME</code> nên stage luôn bị bỏ.</li>
<li><em>Lỗi hay gặp:</em> tin rằng điều kiện đó đủ để bảo vệ production.</li>
</ul>
<p><strong>3. (1–2 năm) "Khi nào dùng retry, khi nào không?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> Chỉ cho lỗi tạm thời, trên thao tác chạy lại an toàn, bọc hẹp nhất có thể, kèm timeout.</li>
<li><em>Đào sâu: "vì sao test chập chờn không nên retry mãi?"</em> Nó che lỗi thật như đua dữ liệu.</li>
<li><em>Lỗi hay gặp:</em> "thêm retry cả pipeline cho ổn định".</li>
</ul>
<p><strong>4. (3+ năm) "Hai team cùng deploy một môi trường, bạn chống đụng nhau thế nào?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> <code>disableConcurrentBuilds</code> chỉ trong một job; giữa các job cần khoá chung theo tên môi trường, tốt hơn là chỉ một đường deploy. Thêm kiểm "bản này đã lên chưa".</li>
<li><em>Đào sâu: "vì sao không abortPrevious?"</em> Huỷ giữa migration nguy hiểm hơn chờ.</li>
<li><em>Lỗi hay gặp:</em> nghĩ xếp hàng đồng nghĩa không deploy trùng.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Trong <code>jgc-lab/b22</code>, chạy <code>node 01-when.mjs Jenkinsfile</code> và tự trả lời: vì sao F không deploy gì?</li>
<li>Sửa <code>Jenkinsfile</code>: cho stage Deploy staging chạy trên <code>main</code> <em>hoặc</em> nhánh <code>release/*</code> (dùng <code>anyOf</code>, giữ điều kiện <code>equals</code>). Trong <code>01-when.mjs</code> thêm tình huống <code>H</code> với <code>BRANCH_NAME: 'release/1.0'</code> rồi chạy lại.</li>
<li>Đổi <code>PORT = '20430'</code> ở stage Smoke thành <code>'20431'</code>, đoán dòng Smoke của <code>02-bien.mjs</code> rồi chạy.</li>
<li>Trong <code>04-hang-doi.mjs</code> đổi <code>KICH</code> thành <code>[0, 6, 7]</code>, đoán lượt nào bị ABORTED rồi chạy.</li>
</ol><p><strong>Đạt khi:</strong> ở bước 2, tình huống H và A in <code>Deploy staging     chạy</code>, B vẫn <code>-- bỏ qua</code>; bước 3 in <code>PORT=20431</code>; bước 4, chế độ abortPrevious chỉ có #2 là ABORTED.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Directive (chỉ thị)</span><span class="v">Khối khai báo như when, environment, options.</span></div>
<div class="kv"><span class="k">Tag (nhãn phiên bản)</span><span class="v">Tên cố định gắn vào một commit, ví dụ v1.2.0.</span></div>
<div class="kv"><span class="k">Glob (mẫu đường dẫn)</span><span class="v">Mẫu dùng * và ** để khớp tên.</span></div>
<div class="kv"><span class="k">String interpolation (nội suy chuỗi)</span><span class="v">Dán giá trị biến vào giữa chuỗi trước khi dùng.</span></div>
<div class="kv"><span class="k">Timeout (hạn giờ)</span><span class="v">Quá giờ thì dừng.</span></div>
<div class="kv"><span class="k">Retry (thử lại)</span><span class="v">Hỏng thì chạy lại, tổng số lần có giới hạn.</span></div>
<div class="kv"><span class="k">Flaky (chập chờn)</span><span class="v">Lúc xanh lúc đỏ dù mã không đổi.</span></div>
<div class="kv"><span class="k">Idempotent (chạy lại vô hại)</span><span class="v">Làm nhiều lần cho kết quả như làm một lần.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li><code>when</code> quyết định stage chạy hay bỏ; bị bỏ không làm build đỏ.</li>
<li><code>branch</code> cần Multibranch; tag mặc định không tự build.</li>
<li>Biến môi trường là chữ; mỗi <code>sh</code> là một shell mới; lệnh <code>sh</code> dùng nháy đơn.</li>
<li><code>retry(3)</code> là ba lần chạy; chỉ bọc thao tác chạy lại an toàn.</li>
<li><code>disableConcurrentBuilds</code> khoá trong một job: xếp hàng, hoặc huỷ lượt cũ với <code>abortPrevious</code>.</li>
<li><code>buildDiscarder</code> xoá khi quá số lượng hoặc quá ngày, trừ build được bảo vệ.</li>
</ul>

<h3>Nguồn và đọc thêm</h3>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/syntax/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline Syntax</span><span class="lc-sub">when, environment, parameters, options và thứ tự xét.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/jenkinsfile/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Using a Jenkinsfile</span><span class="lc-sub">Biến môi trường và cảnh báo về nội suy chuỗi.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/pipeline/steps/workflow-basic-steps/" target="_blank" rel="noopener">
  <span class="lc-ico">⏱️</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Basic Steps reference</span><span class="lc-sub">Tham số của retry, timeout và withEnv.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/multibranch/" target="_blank" rel="noopener">
  <span class="lc-ico">🌿</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Branches and Pull Requests</span><span class="lc-sub">BRANCH_NAME, CHANGE_ID và việc quét nhánh.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/basic-branch-build-strategies/" target="_blank" rel="noopener">
  <span class="lc-ico">🏷️</span>
  <span class="lc-body"><span class="lc-title">Basic Branch Build Strategies plugin</span><span class="lc-sub">Vì sao tag mặc định không được build và cách đổi.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/lockable-resources/" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">Lockable Resources plugin</span><span class="lc-sub">Bước lock dùng chung giữa các job.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.3 — parallel and matrix|||2.3 — parallel và matrix",
      slug: "jgc-2-3-song-song",
      type: "LESSON",
      isFreePreview: true,
      description: "Chạy lint, test, quét song song và thử nhiều phiên bản, múi giờ bằng matrix trong Jenkins; hiểu failFast, workspace dùng chung và giới hạn executor.",
      content: `${SL('jgc-02-3')}
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.3 · Parallel stages and matrix</span>
<h2>parallel and matrix only make a pipeline faster when there are enough free executors and the branches stay out of each other's way</h2>
<p class="lead">This lesson answers: how to run lint, test and scan at the same time; how to try one code base on several Node/Java versions without copying a stage six times; what happens to the other branches when one fails; and why "parallel" sometimes saves no time at all. Afterwards you can read and change the <code>parallel</code> and <code>matrix</code> blocks in a project's Jenkinsfile.</p>

<p>A first-week internship scene: your mentor says "the pipeline is too slow, run those checks in parallel". You wrap three stages in <code>parallel</code>, press build, and the total time is unchanged because the agent has only one executor (a slot that runs work). Or worse: the build is green one day and red the next because two branches overwrite each other's files.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-2-5-ma-tran">GitHub Actions 2.5 — matrix and fail-fast</a>: a matrix declares a few axes of values and the platform turns every combination into its own run; fail-fast means "one run fails, cancel the rest". This lesson does not repeat that. It goes where Jenkins differs: failFast is <em>off by default</em> (GitHub Actions turns it on by default for a matrix), and whether each branch asks for its own machine is up to what you write.</p></div>

<p>We continue from the <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-1-cau-truc">skeleton of lesson 2.1</a> and the <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-2-dieu-kien">directives of lesson 2.2</a>. You need the lab from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a> (agent labelled <code>linux</code>) and executors and labels from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-2-controller-agent">lesson 1.2</a>.</p>

<h3>Analogy: one trip versus several at once</h3>
<div class="kv-grid">
<div class="kv"><span class="k">parallel</span><span class="v">Dispatch sends three cars on three errands at once. Faster only if three seats are really free.</span></div>
<div class="kv"><span class="k">branch (of a parallel block)</span><span class="v">One of the pieces of work running together. Not a Git branch.</span></div>
<div class="kv"><span class="k">matrix</span><span class="v">A "car type × route" table: each square is one test drive.</span></div>
<div class="kv"><span class="k">cell</span><span class="v">One combination of values, for example Node 22 + Tokyo time zone.</span></div>
<div class="kv"><span class="k">failFast</span><span class="v">One car reports "road collapsed", so the others are called back.</span></div>
<div class="kv"><span class="k">executor</span><span class="v">The number of seats for jobs. No free seat means waiting, even if you call it "parallel".</span></div>
</div>

<h3>The picture: one after another, or side by side</h3>
<p>Stages inside <code>stages</code> run <em>one after another</em>, and if one fails the later ones are skipped. Lint (checking how code is written), test and security scan do not need each other's results, so queueing them wastes time.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Sequential</span><span class="lz-t">Lint → Test → Scan → Package</span><span class="lz-d">Total time is the sum of four jobs. A scan error appears only after Test finishes.</span></div>
<div class="lz-step"><span class="lz-k">Parallel</span><span class="lz-t">[Lint | Test | Scan] → Package</span><span class="lz-d">The check phase lasts as long as the longest branch, if all three have a slot.</span></div>
</div>
<p>To decide whether two jobs may run together, ask: does one need <em>files or results</em> from the other, and do both write to <em>the same place</em>?</p>

<h3>The file of this lesson: three check branches for LabFlow</h3>
<pre><code class="language-text">pipeline {
  agent none
  options {
    timeout(time: 15, unit: 'MINUTES')
  }
  stages {
    stage('Kiem tra') {
      failFast true
      parallel {
        stage('Lint') {
          agent { label 'linux' }
          steps {
            sh './ci/lint.sh'
          }
        }
        stage('Test') {
          agent { label 'linux' }
          steps {
            sh './ci/test.sh'
          }
        }
        stage('Quet') {
          agent { label 'linux' }
          steps {
            sh './ci/quet.sh'
          }
        }
      }
    }
    stage('Dong goi') {
      agent { label 'linux' }
      steps {
        sh 'tar -czf labflow.tgz package.json src'
      }
    }
  }
}</code></pre>
<p>(Not run in this lesson — the authoring machine has no Jenkins. The <code>sh</code> commands in the file really run in step 1.) Read it in order:</p>
<table>
<thead><tr><th>Line</th><th>In plain words</th></tr></thead>
<tbody>
<tr><td><code>agent none</code></td><td>The top of the pipeline holds no machine; each stage asks for its own.</td></tr>
<tr><td><code>parallel { … }</code></td><td>The child stages in this block start together.</td></tr>
<tr><td><code>failFast true</code></td><td>Placed on the stage that <em>contains</em> <code>parallel</code>: one branch failing aborts the others.</td></tr>
<tr><td><code>agent { label 'linux' }</code> in a branch</td><td>This branch asks for its own executor.</td></tr>
<tr><td><code>stage('Dong goi')</code> (package)</td><td>Runs only after the <em>whole</em> parallel block finished without failing.</td></tr>
</tbody>
</table>
<p>Two new scripts live in <code>ci/</code> (<code>quet</code> means scan). They are deliberately tiny: LabFlow has no lint tool yet, and real scanners will be studied in the <a href="/courses/devsecops">DevSecOps</a> course.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Minimal lint: syntax-check every file.
set -euo pipefail
cd "$(dirname "$0")/.."
for tep in src/*.mjs test/*.mjs; do
  node --check "$tep"
done
echo "LINT OK"</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
# FAKE scan: only looks for the opening line of a private key. Real scanners: devsecops course.
set -euo pipefail
cd "$(dirname "$0")/.."
if grep -rnE 'BEGIN [A-Z ]*PRIVATE KEY' src test; then
  echo "QUET HONG: co khoa rieng trong ma" &gt;&amp;2
  exit 1
fi
echo "QUET OK"</code></pre>
<div class="out">shellcheck: 0 cảnh báo (lint.sh, quet.sh, test.sh)</div>
<p>(ShellCheck really ran on the authoring machine; <code>cảnh báo</code> means warnings.) Three syntax rules from the Pipeline Syntax page:</p>
<ul>
<li>A stage has <strong>exactly one</strong> of <code>steps</code>, <code>stages</code>, <code>parallel</code>, <code>matrix</code>.</li>
<li>Inside a branch of <code>parallel</code> or <code>matrix</code> you <strong>cannot</strong> nest another <code>parallel</code> or <code>matrix</code>. Nesting <code>stages</code> (sequential inside the branch) is fine.</li>
<li>A child stage in a branch can still use <code>agent</code>, <code>tools</code>, <code>when</code> and so on.</li>
</ul>
<p>Beginners usually trip on the opposite direction: <strong>a parent stage that contains <code>parallel</code>/<code>matrix</code> takes no <code>agent</code>/<code>tools</code></strong>; put them on each child stage, or, for a matrix, inside the <code>matrix { }</code> block. If you put one on the parent, Jenkins rejects the Jenkinsfile at validation time with a message like <code>"agent" is not allowed in stage "…" as it contains parallel or matrix stages</code> (similar for <code>tools</code>; wording taken from the Pipeline: Declarative plugin source, not run in this lesson).</p>
<table>
<thead><tr><th>Where <code>agent</code> goes</th><th>With <code>parallel</code></th><th>With <code>matrix</code></th></tr></thead>
<tbody>
<tr><td>Parent stage, next to the parallel block</td><td>Wrong</td><td>Wrong</td></tr>
<tr><td>Right place</td><td>Inside each child stage of <code>parallel { }</code></td><td>Inside <code>matrix { }</code> (one agent per cell), or inside a child stage of the cell</td></tr>
</tbody>
</table>
<p>The <code>agent</code> at the top of <code>pipeline { }</code> is a different thing: it is not a parent stage, so you can still declare it.</p>

<h3>Try it, step 1: how much faster, and what failFast cuts</h3>
<p>Create <code>jgc-lab/b23</code>, copy <code>package.json</code>, <code>src/</code>, <code>test/</code>, <code>ci/test.sh</code> from the <code>labflow</code> repository and <code>doc-jf.mjs</code> from lesson 2.1. Add the <code>Jenkinsfile</code>, <code>ci/lint.sh</code> and <code>ci/quet.sh</code> above (<code>chmod +x ci/*.sh</code>). Run on macOS, Linux or WSL (Linux inside Windows) because the file below uses <code>sh</code> and process groups.</p>
<pre><code class="language-javascript">// REALLY runs the sh commands of the parallel branches: sequential, parallel, parallel + failFast.
// The "Jenkins" part (branching, aborting) is simulated. Usage: node 01-chay-that.mjs
import fs from 'node:fs';
import { spawn } from 'node:child_process';
import { docCay, tim, tenStage } from './doc-jf.mjs';

const p = tim(docCay(fs.readFileSync('Jenkinsfile', 'utf8')), 'pipeline');
const cha = tim(p, 'stages').con.find((s) =&gt; tim(s, 'parallel'));
const nhanh = tim(cha, 'parallel').con.map((s) =&gt; ({
  ten: tenStage(s), lenh: tim(s, 'steps').con[0].head.match(/'([^']*)'/)[1],
}));
const TRE = { Lint: 1, Test: 3, Quet: 2 };                 // extra seconds on purpose (stands in for heavy work)

function chay(n, hongO) {
  const t0 = Date.now();
  // detached: one process group per branch, aborting kills the whole group (bash and sleep inside)
  const con = spawn('sh', ['-c', n.ten === hongO ? 'sleep 1; exit 1' : &#96;sleep &#36;{TRE[n.ten]}; &#36;{n.lenh}&#96;],
    { stdio: 'ignore', detached: true });
  const xong = new Promise((r) =&gt; con.on('close', (ma, tinHieu) =&gt;
    r({ ten: n.ten, ma, tinHieu, giay: (Date.now() - t0) / 1000 })));
  return { con, xong };
}
const huy = (c) =&gt; { try { process.kill(-c.pid, 'SIGTERM'); } catch { /* already finished */ } };

async function dot(nhan, { songSong, failFast = false, hongO }) {
  const t0 = Date.now();
  const kq = [];
  if (songSong) {
    const ds = nhanh.map((n) =&gt; chay(n, hongO));
    await Promise.all(ds.map(async (d) =&gt; {
      const r = await d.xong;
      kq.push(r);
      if (failFast &amp;&amp; r.ma !== 0 &amp;&amp; r.ma !== null) ds.forEach((x) =&gt; huy(x.con));
    }));
  } else for (const n of nhanh) kq.push(await chay(n, hongO).xong);
  console.log(&#96;&#92;n&#36;{nhan}&#96;);
  for (const n of nhanh) {
    const r = kq.find((x) =&gt; x.ten === n.ten);
    const kqChu = r.tinHieu ? 'BỊ HUỶ' : r.ma === 0 ? 'xanh' : 'ĐỎ';
    console.log(&#96;  &#36;{n.ten.padEnd(5)} &#36;{kqChu.padEnd(7)} &#36;{r.giay.toFixed(1)} giây&#96;);
  }
  console.log(&#96;  tổng: &#36;{((Date.now() - t0) / 1000).toFixed(1)} giây&#96;);
}

console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/syntax/#parallel; lệnh sh và đồng hồ là thật');
await dot('1. lần lượt', { songSong: false });
await dot('2. song song', { songSong: true });
await dot('3. song song, Lint hỏng sau 1 giây, KHÔNG failFast', { songSong: true, hongO: 'Lint' });
await dot('4. song song, Lint hỏng sau 1 giây, failFast true', { songSong: true, hongO: 'Lint', failFast: true });</code></pre>
<p>The three real scripts finish too quickly to show a difference, so this file adds a wait (<code>TRE</code>: Lint 1, Test 3, Quet 2 seconds) to <em>stand in for heavy work</em>. In rounds 3 and 4 the Lint command is replaced by "wait 1 second, then fail". Run <code>node 01-chay-that.mjs</code>:</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/syntax/#parallel; lệnh sh và đồng hồ là thật

1. lần lượt
  Lint  xanh    1.4 giây
  Test  xanh    3.1 giây
  Quet  xanh    2.3 giây
  tổng: 6.8 giây

2. song song
  Lint  xanh    1.1 giây
  Test  xanh    3.1 giây
  Quet  xanh    2.0 giây
  tổng: 3.1 giây

3. song song, Lint hỏng sau 1 giây, KHÔNG failFast
  Lint  ĐỎ      1.0 giây
  Test  xanh    3.1 giây
  Quet  xanh    2.0 giây
  tổng: 3.1 giây

4. song song, Lint hỏng sau 1 giây, failFast true
  Lint  ĐỎ      1.0 giây
  Test  BỊ HUỶ  1.0 giây
  Quet  BỊ HUỶ  1.0 giây
  tổng: 1.0 giây</div>
<p>Measured on the authoring machine (macOS arm64, Node 26.8.1), a single run — yours will differ by fractions of a second. In the output, <code>xanh</code> = green, <code>ĐỎ</code> = red, <code>BỊ HUỶ</code> = aborted, <code>tổng</code> = total, <code>giây</code> = seconds. The four rounds:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Sequential: times add up</div><div class="lz-nsub">The total is roughly the three durations added together.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Parallel: equals the longest branch</div><div class="lz-nsub">Speeding up Lint does nothing while Test is still the longest.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">No failFast: everyone finishes</div><div class="lz-nsub">You wait longer, but one run tells you the result of all three.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">failFast: machines freed early</div><div class="lz-nsub">Test and Quet were aborted. You do not know whether they would have passed.</div></div></div>
</div>

<h3>failFast: what to enable it for, and what never</h3>
<p>There are two ways. <code>failFast true</code> on the stage containing <code>parallel</code> or <code>matrix</code>; or <code>parallelsAlwaysFailFast()</code> in the pipeline <code>options</code>, which applies it to all later parallel blocks:</p>
<pre><code class="language-text">options {
  parallelsAlwaysFailFast()
}</code></pre>
<p>(Not run in this lesson — needs Jenkins.) If you declare nothing, Jenkins lets the other branches continue, and the stage still ends red.</p>
<table>
<thead><tr><th>Situation</th><th>failFast?</th><th>Why</th></tr></thead>
<tbody>
<tr><td>Pull request build, agents are scarce</td><td>Turn on</td><td>Once it is red, give the machines back.</td></tr>
<tr><td>Nightly build, matrix of many versions</td><td>Leave off</td><td>In the morning you want <em>every</em> broken cell, not the first one.</td></tr>
<tr><td>Hunting a bug that appears only in some cells</td><td>Off</td><td>The list of red cells is the clue.</td></tr>
<tr><td>Branches with side effects (deploy, database schema change)</td><td>Do not run them in parallel</td><td>Aborting midway leaves a half-done state.</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Trap — putting writes to a real system inside <code>parallel</code> and enabling failFast.</strong> failFast does not undo anything. It only interrupts. A branch interrupted while running a migration (a database structure change) leaves the database between two versions. Parallel is for <em>read-and-check</em> work, or work that is harmless to run again from the start. cuongthai.com itself paid for two deploy processes racing: on 06/07/2026, while the backend container was being recreated, it died with <code>Exited (137)</code> and left an orphan container; since then there is a single deploy path with a fixed order.</p></div>
<p>If a branch is allowed to "warn without failing" (say a newly added scanner with many false alarms), the <code>warnError</code> step marks the stage and build UNSTABLE (yellow) instead of FAILURE:</p>
<pre><code class="language-text">steps {
  warnError('Quet co canh bao') {
    sh './ci/quet.sh'
  }
}</code></pre>
<p>(Not run in this lesson.) Set a date for removing this temporary leniency. A check that is always yellow is one nobody reads.</p>

<h3>Who holds the executor: with or without a branch agent</h3>
<p>This is the most common misunderstanding. Asking for a machine gives you <em>one executor and one workspace</em> (working directory). <code>parallel</code> branches that <strong>declare no agent</strong> ask for nothing more: they share both. A branch <strong>with its own agent</strong> asks for its own executor and workspace.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">agent at the top, branches without</span><span class="lz-v">1 executor, 1 directory, processes side by side. No second checkout, but easy to overwrite each other, and CPU/RAM are shared.</span></div>
<div class="lz-layer"><span class="lz-k">agent none, one agent per branch</span><span class="lz-v">Each branch gets 1 executor and 1 directory, possibly on different machines. Each checks out (fetches the code) and installs libraries itself.</span></div>
<div class="lz-layer"><span class="lz-k">agent at the top AND in branches</span><span class="lz-v">The outer executor sits idle but stays taken. With too few slots the build deadlocks.</span></div>
</div>
<p>Check it on your own Jenkins with this file:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  stages {
    stage('Chung cho') {
      parallel {
        stage('A') {
          steps {
            sh 'echo "A: node=$NODE_NAME executor=$EXECUTOR_NUMBER ws=$WORKSPACE"'
          }
        }
        stage('B') {
          steps {
            sh 'echo "B: node=$NODE_NAME executor=$EXECUTOR_NUMBER ws=$WORKSPACE"'
          }
        }
      }
    }
  }
}</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Jenkins) — on your machine you should see:</strong> lines A and B print the same <code>node</code>, the same <code>executor</code> and the same <code>ws</code>. <strong>Done when:</strong> you can point out that those three values match. Then move <code>agent { label 'linux' }</code> from the top into stages A and B (with <code>agent none</code> at the top) and compare again: A and B are now two independent machine requests.</p></div>

<h3>Try it, step 2: a shared directory means overwriting</h3>
<p>Many tools write to a fixed directory (<code>dist/</code>, <code>coverage/</code>) and delete it first. The file below recreates exactly that with two real processes:</p>
<pre><code class="language-javascript">// Two branches at once: one shared directory, then one each. Processes and files are REAL.
// Usage: node 02-chung-cho.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';

// Each "branch": delete the old result directory, write its own result, keep working, read it back
const VIEC = &#96;
const fs = require('node:fs');
const [ten, truoc, sau] = process.argv.slice(1);
const cho = (ms) =&gt; Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
cho(Number(truoc));
fs.rmSync('ket-qua', { recursive: true, force: true });
fs.mkdirSync('ket-qua');
fs.writeFileSync('ket-qua/bao-cao.txt', ten);
cho(Number(sau));
const doc = fs.readFileSync('ket-qua/bao-cao.txt', 'utf8');
console.log(ten + ' ghi "' + ten + '", đọc lại thấy "' + doc + '"' + (doc === ten ? '' : '  &lt;-- BỊ GHI ĐÈ'));
&#96;;
const nhanh = (ten, thuMuc, truoc, sau) =&gt; new Promise((r) =&gt; {
  const c = spawn(process.execPath, ['-e', VIEC, ten, truoc, sau], { cwd: thuMuc });
  let ra = '';
  c.stdout.on('data', (d) =&gt; { ra += d; });
  c.on('close', () =&gt; r(ra.trim()));
});
const goc = fs.mkdtempSync(path.join(os.tmpdir(), 'jgc23-'));
try {
  console.log('--- A. hai nhánh CHUNG một thư mục (parallel không có agent riêng)');
  for (const d of await Promise.all([nhanh('test-node', goc, 0, 600), nhanh('test-api', goc, 250, 100)])) console.log('  ' + d);

  console.log('--- B. mỗi nhánh một thư mục (mỗi stage một agent riêng)');
  const a = path.join(goc, 'workspace'), b = path.join(goc, 'workspace@2');
  fs.mkdirSync(a); fs.mkdirSync(b);
  for (const d of await Promise.all([nhanh('test-node', a, 0, 600), nhanh('test-api', b, 250, 100)])) console.log('  ' + d);
} finally {
  fs.rmSync(goc, { recursive: true, force: true });
}</code></pre>
<p>Run <code>node 02-chung-cho.mjs</code>:</p>
<div class="out">--- A. hai nhánh CHUNG một thư mục (parallel không có agent riêng)
  test-node ghi "test-node", đọc lại thấy "test-api"  &lt;-- BỊ GHI ĐÈ
  test-api ghi "test-api", đọc lại thấy "test-api"
--- B. mỗi nhánh một thư mục (mỗi stage một agent riêng)
  test-node ghi "test-node", đọc lại thấy "test-node"
  test-api ghi "test-api", đọc lại thấy "test-api"</div>
<p>In part A both processes end normally with no error message, yet the report of <code>test-node</code> is gone (<code>BỊ GHI ĐÈ</code> = overwritten). The timing in the demo is arranged so the bug always shows; in a real build it appears only sometimes, which makes it very hard to find. Part B separates the directories and the problem disappears. On an agent with several executors, when a directory is busy Jenkins hands out another one, usually with a suffix such as <code>@2</code>.</p>
<p>Directories can be separated, but <em>network ports, shared caches and test databases</em> are not separated for you. The port clash was run for real in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-2-controller-agent">lesson 1.2</a>.</p>
<p>Once branches are on separate machines, move files with <code>stash</code> (put a bundle of files aside on Jenkins) and <code>unstash</code> (unpack it elsewhere), within the same run only:</p>
<pre><code class="language-text">// in the packaging stage (one agent)
sh 'tar -czf labflow.tgz package.json src'
stash name: 'goi', includes: 'labflow.tgz'

// in a later stage (another agent)
unstash 'goi'
sh 'tar -tzf labflow.tgz'</code></pre>
<p>(Not run in this lesson — needs Jenkins.) The documentation says <code>stash</code> is meant for small files; from roughly 5–100 MB you should consider alternatives. Keeping files long term (artifacts) is in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-5-post">lesson 2.5</a>.</p>

<h3>matrix: one set of stages, many combinations</h3>
<p>A Japanese client requires LabFlow to behave correctly on two Node versions and several time zones. Copying a stage per combination means every command change must be made in many places. <code>matrix</code> writes it once. File <code>Jenkinsfile.matrix</code>:</p>
<pre><code class="language-text">pipeline {
  agent none
  stages {
    stage('Ma tran') {
      matrix {
        axes {
          axis {
            name 'NODE_BAN'
            values '22', '24'
          }
          axis {
            name 'MUI_GIO'
            values 'Asia/Ho_Chi_Minh', 'Asia/Tokyo', 'UTC'
          }
        }
        excludes {
          exclude {
            axis {
              name 'NODE_BAN'
              values '24'
            }
            axis {
              name 'MUI_GIO'
              notValues 'Asia/Tokyo'
            }
          }
        }
        agent { label "node&#36;{NODE_BAN}" }
        environment {
          TZ = "&#36;{MUI_GIO}"
        }
        stages {
          stage('Test') {
            steps {
              sh './ci/test.sh'
            }
          }
          stage('Mui gio') {
            steps {
              sh 'node ci/mui-gio.mjs'
            }
          }
        }
      }
    }
  }
}</code></pre>
<table>
<thead><tr><th>Block</th><th>Meaning</th></tr></thead>
<tbody>
<tr><td><code>axes</code> → <code>axis</code></td><td>The axes. Each has a <code>name</code> and <code>values</code>. Required.</td></tr>
<tr><td><code>excludes</code> → <code>exclude</code></td><td>Removes cells matching <em>all</em> axes listed in one <code>exclude</code>. <code>notValues</code> means "every value except".</td></tr>
<tr><td><code>stages</code></td><td>What each cell does, <em>sequentially</em> inside the cell. Required.</td></tr>
<tr><td><code>agent</code>, <code>environment</code>, <code>when</code>, <code>options</code>, <code>post</code>, <code>tools</code>, <code>input</code></td><td>Declared at <code>matrix</code> level, they apply to <em>each cell</em> and are evaluated at run time.</td></tr>
</tbody>
</table>
<p>Axis names (<code>NODE_BAN</code> = Node version, <code>MUI_GIO</code> = time zone) work like variables inside a cell: choose a label, set <code>TZ</code> (the variable that fixes a process's time zone), read them in <code>sh</code> as <code>$MUI_GIO</code>.</p>
<p>The <code>exclude</code> block in the file reads: "Node 24 with a time zone that is <em>not</em> Tokyo is dropped". A typical reason: the newer Node only needs one representative cell.</p>

<h3>Try it, step 3: how many cells does the matrix produce</h3>
<p>Count before you push to Jenkins. The number of cells is the product of the value counts, minus the excluded ones. In <code>jgc-lab/b23</code>, save the matrix block from the section above (the one starting with <code>pipeline {</code>) as <code>Jenkinsfile.matrix</code>, and the script block below as <code>03-no-o.mjs</code>. The script uses the <code>doc-jf.mjs</code> you copied in step 1.</p>
<p>File <code>03-no-o.mjs</code>:</p>
<pre><code class="language-javascript">// Expands the matrix of a Jenkinsfile into its list of cells. Dùng: node 03-no-o.mjs Jenkinsfile.matrix
import fs from 'node:fs';
import { docCay, ten, tim } from './doc-jf.mjs';

const chuoi = (s) =&gt; [...s.matchAll(/'([^']*)'/g)].map((m) =&gt; m[1]);
const docTruc = (nut) =&gt; {
  const gia = tim(nut, 'values') ?? tim(nut, 'notValues');
  return { ten: chuoi(tim(nut, 'name').head)[0], gia: chuoi(gia.head), phuDinh: ten(gia) === 'notValues' };
};

const p = tim(docCay(fs.readFileSync(process.argv[2], 'utf8')), 'pipeline');
const m = tim(tim(p, 'stages').con.find((s) =&gt; tim(s, 'matrix')), 'matrix');
const truc = tim(m, 'axes').con.map(docTruc);
const loai = (tim(m, 'excludes')?.con ?? []).map((e) =&gt; e.con.map(docTruc));
const o = truc.reduce((ds, t) =&gt; ds.flatMap((d) =&gt; t.gia.map((g) =&gt; ({ ...d, [t.ten]: g }))), [{}]);
// a cell is removed when it matches ALL axes of one exclude
const biLoai = (c) =&gt; loai.some((e) =&gt; e.every((a) =&gt; a.gia.includes(c[a.ten]) !== a.phuDinh));
const nhan = tim(m, 'agent').con[0].head;

console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/syntax/#declarative-matrix');
console.log(&#96;&#36;{truc.map((t) =&gt; &#96;&#36;{t.ten}: &#36;{t.gia.length} giá trị&#96;).join(' × ')} = &#36;{o.length} tổ hợp&#96;);
for (const c of o) {
  const agent = nhan.match(/label&#92;s+["']([^"']*)["']/)[1].replace(/&#92;$&#92;{(&#92;w+)&#92;}/g, (_, k) =&gt; c[k]);
  console.log(&#96;  &#36;{biLoai(c) ? 'LOẠI' : 'chạy'}  &#36;{Object.values(c).join(' | ').padEnd(26)} &#36;{biLoai(c) ? '' : 'agent: ' + agent}&#96;.trimEnd());
}
console.log(&#96;còn &#36;{o.filter((c) =&gt; !biLoai(c)).length} ô&#96;);</code></pre>
<p>Run <code>node 03-no-o.mjs Jenkinsfile.matrix</code>:</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/syntax/#declarative-matrix
NODE_BAN: 2 giá trị × MUI_GIO: 3 giá trị = 6 tổ hợp
  chạy  22 | Asia/Ho_Chi_Minh      agent: node22
  chạy  22 | Asia/Tokyo            agent: node22
  chạy  22 | UTC                   agent: node22
  LOẠI  24 | Asia/Ho_Chi_Minh
  chạy  24 | Asia/Tokyo            agent: node24
  LOẠI  24 | UTC
còn 4 ô</div>
<p>(<code>MÔ PHỎNG</code> = simulation, <code>chạy</code> = runs, <code>LOẠI</code> = excluded, <code>còn 4 ô</code> = 4 cells left.) The simulation keeps the axis product, <code>exclude</code>/<code>notValues</code> and the variable substitution in the label. It ignores <code>when</code>, the order cells run in (the documentation promises no order) and everything inside <code>stages</code>.</p>
<p>Two axes of 3 values are already 9 cells. A third axis of 3 values makes 27, each asking for an executor and doing its own checkout. A new value is cheap to type and expensive to run.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — writing the label in single quotes.</strong> In <code>label "node&#36;{NODE_BAN}"</code> (double quotes) Groovy substitutes the variable, giving <code>node22</code>. <code>label 'node&#36;{NODE_BAN}'</code> (single quotes) keeps the text as is, no machine carries that label, and the cells wait forever. Inside <code>sh</code> it is the opposite: use single quotes and let the shell read the variable, as seen in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-2-dieu-kien">lesson 2.2</a>. To avoid it, remember who reads the variable — Groovy for the label, the shell for the command.</p></div>

<h3>Try it, step 4: a bug that shows in only one cell</h3>
<p>Why spend effort on several time zones? Here is "which day does this room booking fall on", written the way many beginners write it (the comments say: the lab is in Vietnam; the booking is at 23:30 Vietnam time; <code>ngayDat</code> returns the day in the time zone of the <em>running machine</em>):</p>
<p>Save the two blocks below in <code>jgc-lab/b23</code>, under exactly the name given before each one.</p>
<p>File <code>ci/mui-gio.mjs</code> (the booking function, with the bug):</p>
<pre><code class="language-javascript">// The lab is in Vietnam. Which day does a 23:30 (Vietnam time) booking fall on?
const luot = new Date('2026-12-08T23:30:00+07:00');

const ngayDat = (d) =&gt; d.getDate();          // BUG: takes the day in the time zone of the running MACHINE

const thay = ngayDat(luot);
console.log(&#96;TZ=&#36;{process.env.TZ ?? '(mac dinh)'}: ngay &#36;{thay}, mong doi 8 -&gt; &#36;{thay === 8 ? 'DAT' : 'HONG'}&#96;);
process.exitCode = thay === 8 ? 0 : 1;</code></pre>
<p>File <code>04-mui-gio.mjs</code> (outside <code>ci/</code>, it test-runs the function above):</p>
<pre><code class="language-javascript">// REALLY runs ci/mui-gio.mjs with three TZ values: buggy, then fixed. Dùng: node 04-mui-gio.mjs
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const SUA = &#96;const ngayDat = (d) =&gt; Number(new Intl.DateTimeFormat('en-US',
  { timeZone: 'Asia/Ho_Chi_Minh', day: 'numeric' }).format(d));&#96;;
const goc = fs.readFileSync('ci/mui-gio.mjs', 'utf8');
fs.writeFileSync('ban-sua.tmp.mjs', goc.replace(/^const ngayDat = .*$/m, () =&gt; SUA));

try {
  for (const [nhan, tep] of [['bản lỗi', 'ci/mui-gio.mjs'], ['bản sửa', 'ban-sua.tmp.mjs']]) {
    console.log(&#96;--- &#36;{nhan}&#96;);
    for (const TZ of ['Asia/Ho_Chi_Minh', 'Asia/Tokyo', 'UTC']) {
      const r = spawnSync(process.execPath, [tep], { env: { ...process.env, TZ }, encoding: 'utf8' });
      console.log(&#96;&#36;{r.stdout.trim()}  (mã thoát &#36;{r.status})&#96;);
    }
  }
} finally {
  fs.rmSync('ban-sua.tmp.mjs', { force: true });
}</code></pre>
<p>Run <code>node 04-mui-gio.mjs</code> (really executed, three <code>TZ</code> values):</p>
<div class="out">--- bản lỗi
TZ=Asia/Ho_Chi_Minh: ngay 8, mong doi 8 -&gt; DAT  (mã thoát 0)
TZ=Asia/Tokyo: ngay 9, mong doi 8 -&gt; HONG  (mã thoát 1)
TZ=UTC: ngay 8, mong doi 8 -&gt; DAT  (mã thoát 0)
--- bản sửa
TZ=Asia/Ho_Chi_Minh: ngay 8, mong doi 8 -&gt; DAT  (mã thoát 0)
TZ=Asia/Tokyo: ngay 8, mong doi 8 -&gt; DAT  (mã thoát 0)
TZ=UTC: ngay 8, mong doi 8 -&gt; DAT  (mã thoát 0)</div>
<p>(<code>bản lỗi</code> = buggy version, <code>bản sửa</code> = fixed version, <code>HONG</code> = failed.) A developer laptop in Vietnam is green, a build machine on UTC (universal time) is green too, only the Tokyo cell is red: 23:30 in Vietnam is already 01:30 the next day in Japan. The fix states "compute in the lab's time zone", so it no longer depends on the machine. That is the real value of a matrix: catching bugs that appear only in environments you do not use every day.</p>

<h3>Matrix over Node and Java versions</h3>
<p>The tool version has to come from somewhere. Three common ways:</p>
<table>
<thead><tr><th>Way</th><th>Written in the cell</th><th>Preparation</th></tr></thead>
<tbody>
<tr><td>Machines labelled by version</td><td><code>label "node&#36;{NODE_BAN}"</code></td><td>At least one prepared agent per version</td></tr>
<tr><td>Container per version</td><td><code>agent { docker { image … } }</code></td><td>Agents able to run Docker (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-1-docker-agent">lesson 3.1</a>)</td></tr>
<tr><td>Tools installed by Jenkins</td><td><code>tools { … }</code></td><td>An administrator declares them under Manage Jenkins → Tools</td></tr>
</tbody>
</table>
<p>With Spring Boot the axis is the JDK version. Container variant:</p>
<pre><code class="language-text">matrix {
  axes {
    axis {
      name 'JDK'
      values '17', '21'
    }
  }
  agent {
    docker { image "maven:3.9-eclipse-temurin-&#36;{JDK}" }
  }
  stages {
    stage('Verify') {
      steps {
        sh 'mvn -B verify'
      }
    }
  }
}</code></pre>
<p>(Not run in this lesson — the authoring machine has no Jenkins and does not use Docker. Chapter 3 studies this properly.) <code>-B</code> is Maven's non-interactive mode. For Node, change the image to <code>node:&#36;{NODE_BAN}-bookworm-slim</code>.</p>
<p>Test only versions the project <em>really promises to support</em>. A web app you deploy yourself usually runs on one Node version: a version matrix then helps only during an upgrade. A library used by other people is the opposite case.</p>

<h3>Executor limits: parallel does not create machines</h3>
<p>Let us calculate with <em>assumed</em> durations. Two ways of writing it, 1 to 4 executors:</p>
<pre><code class="language-javascript">// How many executors before parallel actually helps? Dùng: node 05-lich.mjs
// ASSUMED durations (minutes) — not measurements
const VIEC = [['Lint', 2], ['Test', 6], ['Quet', 3]];
const SAU = ['Dong goi', 1];

function chay(executor, giuNgoai) {
  let trong = executor - (giuNgoai ? 1 : 0);       // the top-level agent already holds 1 slot
  if (trong &lt;= 0) return null;                     // branches ask for a slot and never get one
  const roi = Array(trong).fill(0);                // minute at which each slot becomes free
  const moc = VIEC.map(([ten, lau]) =&gt; {
    const i = roi.indexOf(Math.min(...roi));
    const bat = roi[i];
    roi[i] += lau;
    return { ten, bat, het: roi[i] };
  });
  return { moc, tong: Math.max(...moc.map((m) =&gt; m.het)) + SAU[1] };
}

console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc: mỗi khối agent chiếm một executor (jenkins.io/doc/book/managing/nodes)');
console.log('GIẢ ĐỊNH: Lint 2, Test 6, Quet 3, Dong goi 1 (phút); chỉ có build này trên các suất đó');
for (const [giuNgoai, nhan] of [[false, 'agent none ở đầu pipeline'], [true, 'agent { label } ở đầu pipeline, nhánh con cũng có agent']]) {
  console.log(&#96;&#92;n&#36;{nhan}&#96;);
  for (const e of [1, 2, 3, 4]) {
    const r = chay(e, giuNgoai);
    if (!r) { console.log(&#96;  &#36;{e} executor: KẸT — cả ba nhánh chờ suất mà chính build này đang giữ&#96;); continue; }
    console.log(&#96;  &#36;{e} executor: &#36;{r.moc.map((m) =&gt; &#96;&#36;{m.ten} &#36;{m.bat}→&#36;{m.het}&#96;).join(', ')} | xong phút &#36;{r.tong}&#96;);
  }
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc: mỗi khối agent chiếm một executor (jenkins.io/doc/book/managing/nodes)
GIẢ ĐỊNH: Lint 2, Test 6, Quet 3, Dong goi 1 (phút); chỉ có build này trên các suất đó

agent none ở đầu pipeline
  1 executor: Lint 0→2, Test 2→8, Quet 8→11 | xong phút 12
  2 executor: Lint 0→2, Test 0→6, Quet 2→5 | xong phút 7
  3 executor: Lint 0→2, Test 0→6, Quet 0→3 | xong phút 7
  4 executor: Lint 0→2, Test 0→6, Quet 0→3 | xong phút 7

agent { label } ở đầu pipeline, nhánh con cũng có agent
  1 executor: KẸT — cả ba nhánh chờ suất mà chính build này đang giữ
  2 executor: Lint 0→2, Test 2→8, Quet 8→11 | xong phút 12
  3 executor: Lint 0→2, Test 0→6, Quet 2→5 | xong phút 7
  4 executor: Lint 0→2, Test 0→6, Quet 0→3 | xong phút 7</div>
<p>(<code>GIẢ ĐỊNH</code> = assumption, <code>xong phút</code> = finished at minute, <code>KẸT</code> = deadlock.) Three conclusions:</p>
<ul>
<li><strong>1 executor:</strong> "parallel" becomes a queue. The pipeline is not faster at all.</li>
<li><strong>From 2 to 4:</strong> still finished at minute 7, because the 6-minute Test is the longest path. To go faster you must split Test, not add machines.</li>
<li><strong>Agent at the top while branches also ask:</strong> one slot is wasted, and with 1 executor it deadlocks (seen in lesson 1.2). Use <code>agent none</code>.</li>
</ul>
<p>Do not "fix" it by raising one machine's executor count sharply. The Managing Nodes page says one executor per node is the safest configuration, and one per CPU core can work if tasks are small. Branches on one machine also share RAM. cuongthai.com has had processes killed by the operating system for running out of memory (exit 137) while building in parallel on the VPS itself — the mechanism is in <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-8-4-exit137">OS lesson 8.4</a>. Automatic agent scaling is in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-2-co-gian">lesson 10.2</a>.</p>
<p>A big matrix also takes slots from other teams. Simple restraint: fewer cells for pull requests, all cells for the nightly build; or a dedicated label for heavy matrices so they compete for only one group of machines.</p>

<h3>Reading old code: the scripted parallel step</h3>
<p>Older projects often generate branches with a Groovy loop, inside <code>script { }</code> or a scripted pipeline:</p>
<pre><code class="language-text">script {
  def viec = [:]
  for (v in ['22', '24']) {
    def ban = v   // keep a separate value for each branch
    viec["Node &#36;{ban}"] = {
      node("node&#36;{ban}") {
        checkout scm
        sh './ci/test.sh'
      }
    }
  }
  viec.failFast = true   // optional: must be set BEFORE the parallel line
  parallel viec
}</code></pre>
<p>(Not run in this lesson — needs Jenkins.) Read it as: build a table "branch name → block of commands" and hand it to the <code>parallel</code> step. For failFast, add <code>viec.failFast = true</code> <em>before</em> the <code>parallel viec</code> line, as in the block above: <code>failFast</code> is an entry in the same map as the branches, but it is not a branch. If you do not want early stopping, drop that line. For new code prefer <code>matrix</code>, since a reviewer understands it at a glance. More Groovy in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-6-groovy">lesson 2.6</a>.</p>

<h3>The three platforms side by side</h3>
<table>
<thead><tr><th>Idea</th><th>GitHub Actions</th><th>Jenkins declarative</th><th>GitLab CI</th></tr></thead>
<tbody>
<tr><td>Running in parallel</td><td>Jobs that do not <code>needs</code> each other</td><td><code>parallel</code> block</td><td>Jobs in the same stage</td></tr>
<tr><td>Matrix</td><td><code>strategy.matrix</code></td><td><code>matrix</code></td><td><code>parallel:matrix</code> (up to 200 permutations)</td></tr>
<tr><td>Stopping early in a matrix</td><td><code>fail-fast</code>, on by default</td><td><code>failFast</code>, off by default</td><td><code>workflow:auto_cancel:on_job_failure: all</code> (applies to the whole pipeline, not only the matrix)</td></tr>
</tbody>
</table>
<p>The GitLab column is only for orientation; it is studied properly in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-1-needs-dag">lesson 7.1</a>.</p>

<h3>What if…</h3>
<ul>
<li><strong>A branch waits forever?</strong> Open the reason in the queue. "no nodes with the label" means a wrong label; "waiting for next available executor" means no free slot.</li>
<li><strong>One matrix cell is red and the others green?</strong> Read that cell's axis values before reading code. Reproduce locally with the same version and <code>TZ</code>.</li>
<li><strong>Branch logs are mixed together?</strong> Open Pipeline Overview (the Pipeline Graph View plugin), or Blue Ocean if it is installed, then click the branch or cell to read its own log.</li>
<li><strong>Flaky since you enabled parallel?</strong> Suspect shared resources: directories, ports, test data. If running sequentially cures it, you are close to the culprit.</li>
</ul>

<h3>The attacker's angle</h3>
<p>A matrix multiplies everything, risk included. A pull request that edits the Jenkinsfile to add three long axes can occupy every executor of the company (denial of service inside the build system). Every cell that downloads a script from the internet opens the supply chain once more; in the <a href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">2021 Codecov incident</a>, a script downloaded in CI was altered to send environment variables out. Defences: review Jenkinsfile changes like code; do not automatically build strangers' code on agents holding secrets (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-3-bao-mat-agent">lesson 3.3</a>); give secrets only to the stage that needs them, not at pipeline level where every branch sees them.</p>

<h3>cuongthai.com: does one VPS need this</h3>
<div class="note-ct"><p>cuongthai.com builds images on a home machine (12 cores, 31 GB), the VPS only pulls them; code checks such as lint and typecheck run on GitHub Actions; deployment is a script run by hand. Lint and typecheck do not need each other, so splitting them into two jobs is enough for GitHub Actions to run them in parallel; no Jenkins needed for that. Deployment is kept sequential <em>on purpose</em>, because racing broke it before. A <code>matrix</code> pays off when people really use several versions (a library, a product installed at many clients) or while upgrading Node.</p></div>

<h3>How companies do it</h3>
<ul>
<li>Pull request pipelines run the quick checks in parallel so the author gets feedback early.</li>
<li>The full matrix usually runs on a schedule or before a release, not on every commit.</li>
<li>The version list in an axis must match the "supported versions" promised to the client, and is reviewed like code.</li>
<li>Deploys stay out of <code>parallel</code> unless the targets are truly independent and there is a plan for one target failing.</li>
<li>Typical intern tasks: "add a scan stage running alongside the tests", "add JDK 21 to the matrix", "this cell is flaky, find where two branches collide".</li>
</ul>

<h3>What interviewers ask</h3>
<p><strong>1. (Intern/fresher) "How would you make a pipeline faster?"</strong></p>
<ul>
<li><em>Sample answer:</em> Measure which stage is long; run independent work in parallel; check there are enough executors.</li>
<li><em>Follow-up: "why can parallel give no speed-up?"</em> Only one slot, so it queues, or one long branch dominates.</li>
<li><em>Common mistake:</em> "just run everything in parallel", including steps that need each other's results.</li>
</ul>
<p><strong>2. (Intern/fresher) "parallel versus matrix?"</strong></p>
<ul>
<li><em>Sample answer:</em> parallel lists different jobs by hand; matrix generates cells doing the same job with different axis values.</li>
<li><em>Follow-up: "why not copy the stage several times?"</em> One command change must be repeated everywhere and copies drift apart.</li>
<li><em>Common mistake:</em> saying a matrix can run more than the number of executors at once.</li>
</ul>
<p><strong>3. (1–2 years) "When do you enable failFast?"</strong></p>
<ul>
<li><em>Sample answer:</em> When fast feedback matters and machines are scarce; off when you need the complete list of failures.</li>
<li><em>Follow-up: "why is it dangerous with deploys?"</em> It interrupts midway and undoes nothing.</li>
<li><em>Common mistake:</em> assuming Jenkins enables it by default like GitHub Actions.</li>
</ul>
<p><strong>4. (3+ years) "A 40-cell matrix makes the whole company wait. What do you do?"</strong></p>
<ul>
<li><em>Sample answer:</em> Tier by event (few cells for PRs, all at night), drop meaningless combinations with exclude, use a dedicated label, create agents on demand.</li>
<li><em>Follow-up: "why not just add executors?"</em> Executors add no CPU or RAM; cells fight each other and become slow and flaky.</li>
<li><em>Common mistake:</em> proposing more machines before measuring.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<p>A file for your own Jenkins (one-axis matrix that runs on the existing lab agent):</p>
<pre><code class="language-text">pipeline {
  agent none
  stages {
    stage('Ma tran mui gio') {
      matrix {
        axes {
          axis {
            name 'MUI_GIO'
            values 'Asia/Ho_Chi_Minh', 'Asia/Tokyo', 'UTC'
          }
        }
        agent { label 'linux' }
        environment {
          TZ = "&#36;{MUI_GIO}"
        }
        stages {
          stage('Mui gio') {
            steps {
              sh 'node ci/mui-gio.mjs'
            }
          }
        }
      }
    }
  }
}</code></pre>
<div class="callout ok"><ol>
<li>In <code>jgc-lab/b23</code> run <code>node 01-chay-that.mjs</code>. Change Lint's <code>TRE</code> to 5, predict the total line of round 2, then run.</li>
<li>In <code>Jenkinsfile.matrix</code> add <code>'Europe/Berlin'</code> to <code>MUI_GIO</code>, predict the number of combinations and remaining cells, then run <code>03-no-o.mjs</code>.</li>
<li>In the <code>labflow</code> repository create branch <code>thu-matrix</code>, add <code>ci/mui-gio.mjs</code>, replace the Jenkinsfile with the file above, push and rescan the Multibranch job.</li>
<li>Fix <code>ngayDat</code> as in the <code>SUA</code> string of <code>04-mui-gio.mjs</code> and push again.</li>
</ol><p><strong>Done when:</strong> in step 1 the round 2 total is about 5 seconds; step 2 prints 8 combinations with 5 cells left; in step 3 the <code>Asia/Tokyo</code> cell is red with <code>HONG</code> in its log and the other two are green; in step 4 all three cells are green.</p></div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Jenkins) — on your machine you should see:</strong> in steps 3 and 4 each <code>MUI_GIO</code> value appears as its own branch in the interface; the lab agents have few executors, so some cells wait, which is normal. <strong>Done when:</strong> the criteria of steps 3 and 4 above are met.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Parallel</span><span class="v">Several branches running during the same period.</span></div>
<div class="kv"><span class="k">Matrix</span><span class="v">Cells generated from combinations of axes.</span></div>
<div class="kv"><span class="k">Axis</span><span class="v">A variable with its list of values.</span></div>
<div class="kv"><span class="k">Exclude</span><span class="v">A rule removing combinations.</span></div>
<div class="kv"><span class="k">Fail fast</span><span class="v">One red branch interrupts the rest.</span></div>
<div class="kv"><span class="k">Workspace</span><span class="v">The directory on the agent where code is fetched and commands run.</span></div>
<div class="kv"><span class="k">Race condition</span><span class="v">The result depends on who gets there first.</span></div>
<div class="kv"><span class="k">Stash</span><span class="v">Moving small files between stages of one run.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Run in parallel only what does not depend on each other and does not write to the same place.</li>
<li>Branches without their own agent share one executor and one workspace.</li>
<li><code>matrix</code> multiplies the axes and <code>exclude</code> trims cells; each cell has its own agent, variables and conditions.</li>
<li><code>failFast</code> is off by default; it interrupts and does not undo.</li>
<li>Without enough executors parallel becomes a queue; the time can never be shorter than the longest branch.</li>
<li>Use <code>agent none</code> at the top when branches request their own machines.</li>
</ul>

<h3>Sources</h3>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/syntax/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline Syntax</span><span class="lc-sub">parallel, matrix, excludes, failFast and the nesting rules.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/managing/nodes/" target="_blank" rel="noopener">
  <span class="lc-ico">🖥️</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Managing Nodes</span><span class="lc-sub">What an executor is and how many to configure.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/pipeline/steps/workflow-basic-steps/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Basic Steps reference</span><span class="lc-sub">stash, unstash, warnError and catchError.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/pipeline/steps/workflow-cps/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline: Groovy steps</span><span class="lc-sub">The scripted parallel step and its failFast argument.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/yaml/" target="_blank" rel="noopener">
  <span class="lc-ico">🦊</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD YAML syntax</span><span class="lc-sub">parallel:matrix, for comparison before lesson 7.1.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.3 · Chạy song song và ma trận</span>
<h2>parallel và matrix chỉ làm pipeline nhanh hơn khi có đủ executor trống và các nhánh không giẫm chân nhau</h2>
<p class="lead">Bài này trả lời: chạy lint, test, quét cùng lúc bằng cách nào; thử một bộ mã trên nhiều phiên bản Node/Java mà không chép tay stage ra sáu lần; một nhánh hỏng thì các nhánh còn lại ra sao; và vì sao có lúc "song song" mà thời gian không giảm chút nào. Học xong bạn đọc và sửa được khối <code>parallel</code>, <code>matrix</code> trong Jenkinsfile của dự án.</p>

<p>Tình huống tuần đầu thực tập: mentor bảo "pipeline chạy lâu quá, mấy bước kiểm tra cho chạy song song đi em". Bạn bọc ba stage vào <code>parallel</code>, bấm chạy, và tổng thời gian y như cũ vì agent chỉ có một executor (suất chạy). Hoặc tệ hơn: build lúc xanh lúc đỏ vì hai nhánh ghi đè tệp của nhau.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-2-5-ma-tran">GitHub Actions 2.5 — matrix và fail-fast</a>: matrix (ma trận) là khai vài trục giá trị rồi để máy sinh mỗi tổ hợp thành một lượt chạy riêng, còn fail-fast là "một lượt hỏng thì huỷ phần còn lại". Bài này không giảng lại ý đó. Nó đi vào chỗ Jenkins khác: failFast <em>mặc định tắt</em> (GitHub Actions mặc định bật cho matrix), và mỗi nhánh có xin máy riêng hay không là do bạn viết.</p></div>

<p>Ta đi tiếp từ <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-1-cau-truc">khung ở bài 2.1</a> và <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-2-dieu-kien">các chỉ thị ở bài 2.2</a>. Cần lab ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a> (agent label <code>linux</code>) và hiểu executor, label ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-2-controller-agent">bài 1.2</a>.</p>

<h3>Liên tưởng: một cuốc xe và nhiều cuốc cùng lúc</h3>
<div class="kv-grid">
<div class="kv"><span class="k">parallel (chạy song song)</span><span class="v">Tổng đài cử ba xe đi ba việc cùng lúc. Chỉ nhanh hơn khi thật sự còn ba chỗ trống.</span></div>
<div class="kv"><span class="k">branch (nhánh song song)</span><span class="v">Một trong các việc chạy cùng lúc. Không phải nhánh Git.</span></div>
<div class="kv"><span class="k">matrix (ma trận)</span><span class="v">Bảng "loại xe × tuyến đường": mỗi ô là một chuyến chạy thử.</span></div>
<div class="kv"><span class="k">cell (ô)</span><span class="v">Một tổ hợp giá trị, ví dụ Node 22 + múi giờ Tokyo.</span></div>
<div class="kv"><span class="k">failFast (hỏng là dừng sớm)</span><span class="v">Một xe báo "đường sập" thì gọi các xe còn lại quay về.</span></div>
<div class="kv"><span class="k">executor (suất chạy)</span><span class="v">Số ghế nhận cuốc. Hết ghế thì cuốc nằm chờ, dù bạn gọi là "song song".</span></div>
</div>

<h3>Bức tranh: lần lượt và song song</h3>
<p>Stage trong <code>stages</code> chạy <em>lần lượt</em>, cái trước hỏng thì cái sau bị bỏ. Lint (soát lỗi viết mã), test (kiểm thử) và quét bảo mật không cần kết quả của nhau, nên xếp hàng là lãng phí.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Lần lượt</span><span class="lz-t">Lint → Test → Quét → Đóng gói</span><span class="lz-d">Tổng thời gian là tổng bốn việc. Lỗi ở Quét chỉ lộ sau khi Test xong.</span></div>
<div class="lz-step"><span class="lz-k">Song song</span><span class="lz-t">[Lint | Test | Quét] → Đóng gói</span><span class="lz-d">Phần kiểm tra lâu bằng nhánh lâu nhất, nếu đủ chỗ cho cả ba.</span></div>
</div>
<p>Câu hỏi để quyết định hai việc có chạy cùng lúc được không: việc này có cần <em>tệp hoặc kết quả</em> của việc kia không, và hai việc có cùng ghi vào <em>một chỗ</em> không?</p>

<h3>Tệp của bài: ba nhánh kiểm tra của LabFlow</h3>
<pre><code class="language-text">pipeline {
  agent none
  options {
    timeout(time: 15, unit: 'MINUTES')
  }
  stages {
    stage('Kiem tra') {
      failFast true
      parallel {
        stage('Lint') {
          agent { label 'linux' }
          steps {
            sh './ci/lint.sh'
          }
        }
        stage('Test') {
          agent { label 'linux' }
          steps {
            sh './ci/test.sh'
          }
        }
        stage('Quet') {
          agent { label 'linux' }
          steps {
            sh './ci/quet.sh'
          }
        }
      }
    }
    stage('Dong goi') {
      agent { label 'linux' }
      steps {
        sh 'tar -czf labflow.tgz package.json src'
      }
    }
  }
}</code></pre>
<p>(Không chạy trong bài — máy soạn không có Jenkins. Các lệnh <code>sh</code> trong tệp được chạy thật ở bước 1.) Đọc theo thứ tự:</p>
<table>
<thead><tr><th>Dòng</th><th>Đọc thành tiếng Việt</th></tr></thead>
<tbody>
<tr><td><code>agent none</code></td><td>Đầu pipeline không giữ máy nào; stage nào cần thì tự xin.</td></tr>
<tr><td><code>parallel { … }</code></td><td>Các stage con trong khối này bắt đầu cùng lúc.</td></tr>
<tr><td><code>failFast true</code></td><td>Đặt ở stage <em>chứa</em> <code>parallel</code>: một nhánh hỏng thì huỷ các nhánh còn lại.</td></tr>
<tr><td><code>agent { label 'linux' }</code> trong nhánh</td><td>Nhánh này xin một executor riêng.</td></tr>
<tr><td><code>stage('Dong goi')</code></td><td>Chỉ chạy sau khi <em>cả</em> khối song song xong và không hỏng.</td></tr>
</tbody>
</table>
<p>Hai script mới nằm trong <code>ci/</code>. Chúng cố ý đơn giản: LabFlow chưa có công cụ lint, và máy quét thật sẽ học kỹ ở khoá <a href="/courses/devsecops">DevSecOps</a>.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lint toi gian: kiem cu phap tung tep.
set -euo pipefail
cd "$(dirname "$0")/.."
for tep in src/*.mjs test/*.mjs; do
  node --check "$tep"
done
echo "LINT OK"</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
# Quet GIA: chi tim dong mo dau cua khoa rieng. May quet that hoc o khoa devsecops.
set -euo pipefail
cd "$(dirname "$0")/.."
if grep -rnE 'BEGIN [A-Z ]*PRIVATE KEY' src test; then
  echo "QUET HONG: co khoa rieng trong ma" &gt;&amp;2
  exit 1
fi
echo "QUET OK"</code></pre>
<div class="out">shellcheck: 0 cảnh báo (lint.sh, quet.sh, test.sh)</div>
<p>(ShellCheck chạy thật trên máy soạn.) Ba luật cú pháp theo trang Pipeline Syntax, nhớ để khỏi mò:</p>
<ul>
<li>Mỗi stage có <strong>đúng một</strong> trong bốn thứ: <code>steps</code>, <code>stages</code>, <code>parallel</code>, <code>matrix</code>.</li>
<li>Bên trong một nhánh của <code>parallel</code> hay <code>matrix</code>, <strong>không được</strong> lồng thêm <code>parallel</code> hay <code>matrix</code> nữa. Lồng <code>stages</code> (chạy lần lượt trong nhánh) thì được.</li>
<li>Stage con trong nhánh vẫn dùng được <code>agent</code>, <code>tools</code>, <code>when</code>…</li>
</ul>
<p>Luật người mới hay vấp nằm ở chiều ngược lại: <strong>stage cha chứa <code>parallel</code>/<code>matrix</code> không đặt <code>agent</code>/<code>tools</code></strong>; đặt ở từng stage con, còn với matrix thì đặt trong khối <code>matrix { }</code>. Đặt nhầm ở stage cha thì Jenkins từ chối Jenkinsfile ngay lúc kiểm cú pháp, với thông báo dạng <code>"agent" is not allowed in stage "…" as it contains parallel or matrix stages</code> (với <code>tools</code> cũng tương tự; câu chữ lấy từ mã nguồn plugin Pipeline: Declarative, không chạy trong bài).</p>
<table>
<thead><tr><th>Đặt <code>agent</code> ở đâu</th><th>Với <code>parallel</code></th><th>Với <code>matrix</code></th></tr></thead>
<tbody>
<tr><td>Stage cha, cạnh khối song song</td><td>Sai</td><td>Sai</td></tr>
<tr><td>Chỗ đúng</td><td>Trong từng stage con của <code>parallel { }</code></td><td>Trong <code>matrix { }</code> (mỗi ô một agent), hoặc trong stage con của ô</td></tr>
</tbody>
</table>
<p><code>agent</code> ở đầu <code>pipeline { }</code> là chuyện khác: nó không phải stage cha, nên vẫn khai được.</p>

<h3>Chạy thử từng bước 1: song song nhanh hơn bao nhiêu, failFast cắt gì</h3>
<p>Tạo thư mục <code>jgc-lab/b23</code>, chép <code>package.json</code>, <code>src/</code>, <code>test/</code>, <code>ci/test.sh</code> từ repo <code>labflow</code> và <code>doc-jf.mjs</code> từ bài 2.1. Thêm <code>Jenkinsfile</code>, <code>ci/lint.sh</code>, <code>ci/quet.sh</code> ở trên (<code>chmod +x ci/*.sh</code>). Chạy trên macOS, Linux hoặc WSL (Linux chạy bên trong Windows) vì tệp dưới đây dùng <code>sh</code> và nhóm tiến trình.</p>
<pre><code class="language-javascript">// Chạy THẬT các lệnh sh của các nhánh parallel: lần lượt, song song, và song song + failFast.
// Phần "Jenkins" (chia nhánh, huỷ nhánh) là mô phỏng. Dùng: node 01-chay-that.mjs
import fs from 'node:fs';
import { spawn } from 'node:child_process';
import { docCay, tim, tenStage } from './doc-jf.mjs';

const p = tim(docCay(fs.readFileSync('Jenkinsfile', 'utf8')), 'pipeline');
const cha = tim(p, 'stages').con.find((s) =&gt; tim(s, 'parallel'));
const nhanh = tim(cha, 'parallel').con.map((s) =&gt; ({
  ten: tenStage(s), lenh: tim(s, 'steps').con[0].head.match(/'([^']*)'/)[1],
}));
const TRE = { Lint: 1, Test: 3, Quet: 2 };                 // giây chờ thêm, cố ý (giả làm việc nặng)

function chay(n, hongO) {
  const t0 = Date.now();
  // detached: mỗi nhánh một nhóm tiến trình, huỷ thì huỷ cả nhóm (bash lẫn sleep bên trong)
  const con = spawn('sh', ['-c', n.ten === hongO ? 'sleep 1; exit 1' : &#96;sleep &#36;{TRE[n.ten]}; &#36;{n.lenh}&#96;],
    { stdio: 'ignore', detached: true });
  const xong = new Promise((r) =&gt; con.on('close', (ma, tinHieu) =&gt;
    r({ ten: n.ten, ma, tinHieu, giay: (Date.now() - t0) / 1000 })));
  return { con, xong };
}
const huy = (c) =&gt; { try { process.kill(-c.pid, 'SIGTERM'); } catch { /* đã xong */ } };

async function dot(nhan, { songSong, failFast = false, hongO }) {
  const t0 = Date.now();
  const kq = [];
  if (songSong) {
    const ds = nhanh.map((n) =&gt; chay(n, hongO));
    await Promise.all(ds.map(async (d) =&gt; {
      const r = await d.xong;
      kq.push(r);
      if (failFast &amp;&amp; r.ma !== 0 &amp;&amp; r.ma !== null) ds.forEach((x) =&gt; huy(x.con));
    }));
  } else for (const n of nhanh) kq.push(await chay(n, hongO).xong);
  console.log(&#96;&#92;n&#36;{nhan}&#96;);
  for (const n of nhanh) {
    const r = kq.find((x) =&gt; x.ten === n.ten);
    const kqChu = r.tinHieu ? 'BỊ HUỶ' : r.ma === 0 ? 'xanh' : 'ĐỎ';
    console.log(&#96;  &#36;{n.ten.padEnd(5)} &#36;{kqChu.padEnd(7)} &#36;{r.giay.toFixed(1)} giây&#96;);
  }
  console.log(&#96;  tổng: &#36;{((Date.now() - t0) / 1000).toFixed(1)} giây&#96;);
}

console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/syntax/#parallel; lệnh sh và đồng hồ là thật');
await dot('1. lần lượt', { songSong: false });
await dot('2. song song', { songSong: true });
await dot('3. song song, Lint hỏng sau 1 giây, KHÔNG failFast', { songSong: true, hongO: 'Lint' });
await dot('4. song song, Lint hỏng sau 1 giây, failFast true', { songSong: true, hongO: 'Lint', failFast: true });</code></pre>
<p>Ba script thật chạy quá nhanh để thấy khác biệt, nên tệp này chèn thêm thời gian chờ (<code>TRE</code>: Lint 1, Test 3, Quet 2 giây) để <em>giả làm việc nặng</em>. Ở đợt 3 và 4, lệnh của Lint bị thay bằng "chờ 1 giây rồi hỏng". Chạy <code>node 01-chay-that.mjs</code>:</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/syntax/#parallel; lệnh sh và đồng hồ là thật

1. lần lượt
  Lint  xanh    1.4 giây
  Test  xanh    3.1 giây
  Quet  xanh    2.3 giây
  tổng: 6.8 giây

2. song song
  Lint  xanh    1.1 giây
  Test  xanh    3.1 giây
  Quet  xanh    2.0 giây
  tổng: 3.1 giây

3. song song, Lint hỏng sau 1 giây, KHÔNG failFast
  Lint  ĐỎ      1.0 giây
  Test  xanh    3.1 giây
  Quet  xanh    2.0 giây
  tổng: 3.1 giây

4. song song, Lint hỏng sau 1 giây, failFast true
  Lint  ĐỎ      1.0 giây
  Test  BỊ HUỶ  1.0 giây
  Quet  BỊ HUỶ  1.0 giây
  tổng: 1.0 giây</div>
<p>Đo trên máy soạn (macOS arm64, Node 26.8.1), một lần chạy — máy bạn sẽ khác vài phần giây. Đọc bốn đợt:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Lần lượt: cộng dồn</div><div class="lz-nsub">Tổng xấp xỉ ba thời gian cộng lại.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Song song: bằng nhánh lâu nhất</div><div class="lz-nsub">Tăng tốc Lint không giúp gì khi Test vẫn lâu nhất.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Không failFast: ai cũng chạy hết</div><div class="lz-nsub">Chờ lâu hơn, nhưng một lượt cho bạn biết kết quả của cả ba.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">failFast: trả máy sớm</div><div class="lz-nsub">Test và Quet bị huỷ. Bạn không biết chúng xanh hay đỏ.</div></div></div>
</div>

<h3>failFast: bật cho cái gì, và cái gì tuyệt đối không</h3>
<p>Có hai cách bật. <code>failFast true</code> ở stage chứa <code>parallel</code> hoặc <code>matrix</code>; hoặc <code>parallelsAlwaysFailFast()</code> trong <code>options</code> của pipeline để mọi khối song song phía sau đều như vậy:</p>
<pre><code class="language-text">options {
  parallelsAlwaysFailFast()
}</code></pre>
<p>(Không chạy trong bài — cần Jenkins.) Không khai gì thì Jenkins để các nhánh còn lại chạy tiếp, và cuối cùng stage vẫn đỏ.</p>
<table>
<thead><tr><th>Tình huống</th><th>failFast?</th><th>Vì sao</th></tr></thead>
<tbody>
<tr><td>Build cho pull request, agent khan hiếm</td><td>Nên bật</td><td>Đã đỏ thì trả máy cho người khác.</td></tr>
<tr><td>Build đêm, matrix nhiều phiên bản</td><td>Nên tắt</td><td>Sáng ra cần biết <em>mọi</em> ô hỏng, không phải ô hỏng đầu tiên.</td></tr>
<tr><td>Đang tìm lỗi chỉ xảy ra ở vài ô</td><td>Tắt</td><td>Danh sách ô đỏ chính là manh mối.</td></tr>
<tr><td>Nhánh có tác dụng phụ (deploy, đổi cấu trúc CSDL)</td><td>Đừng để chúng song song</td><td>Huỷ giữa chừng để lại trạng thái dở dang.</td></tr>
</tbody>
</table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đưa việc ghi vào hệ thống thật vào <code>parallel</code> rồi bật failFast.</strong> failFast không "hoàn tác". Nó chỉ ngắt. Một nhánh đang chạy migration (đổi cấu trúc cơ sở dữ liệu) mà bị ngắt thì CSDL nằm giữa hai phiên bản. Song song chỉ dành cho việc <em>chỉ đọc và kiểm tra</em>, hoặc việc chạy lại từ đầu vẫn vô hại. Chính cuongthai.com từng trả giá khi hai quy trình deploy chạy đua: ngày 06/07/2026, lúc tạo lại container backend, container chết <code>Exited (137)</code> kèm container mồ côi; sau đó chỉ còn một đường deploy với trình tự cố định.</p></div>
<p>Muốn một nhánh được phép "cảnh báo mà không đỏ" (ví dụ máy quét mới cắm vào, còn nhiều báo động giả), bước <code>warnError</code> đánh dấu stage và build là UNSTABLE (chưa ổn, màu vàng) thay vì FAILURE:</p>
<pre><code class="language-text">steps {
  warnError('Quet co canh bao') {
    sh './ci/quet.sh'
  }
}</code></pre>
<p>(Không chạy trong bài.) Đặt hạn để bỏ cảnh báo tạm này. Một kiểm tra vàng mãi thì không ai đọc.</p>

<h3>Ai giữ executor: có agent riêng và không có</h3>
<p>Đây là chỗ nhiều người hiểu sai nhất. Bước xin máy cấp cho bạn <em>một executor và một workspace</em> (thư mục làm việc). Các nhánh <code>parallel</code> <strong>không khai agent</strong> thì không xin thêm gì: chúng dùng chung cả hai. Nhánh <strong>có agent riêng</strong> thì xin executor và workspace của riêng nó.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">agent ở đầu, nhánh không có agent</span><span class="lz-v">1 executor, 1 thư mục, các tiến trình chạy chung. Không phải checkout lại, nhưng dễ ghi đè nhau và chung CPU/RAM.</span></div>
<div class="lz-layer"><span class="lz-k">agent none, mỗi nhánh một agent</span><span class="lz-v">Mỗi nhánh 1 executor, 1 thư mục, có thể ở máy khác nhau. Mỗi nhánh tự checkout (lấy mã về) và tự cài thư viện.</span></div>
<div class="lz-layer"><span class="lz-k">agent ở đầu, nhánh CŨNG có agent</span><span class="lz-v">Executor ngoài ngồi không mà vẫn bị giữ. Thiếu suất thì kẹt.</span></div>
</div>
<p>Tự kiểm trên Jenkins của bạn bằng tệp này:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  stages {
    stage('Chung cho') {
      parallel {
        stage('A') {
          steps {
            sh 'echo "A: node=$NODE_NAME executor=$EXECUTOR_NUMBER ws=$WORKSPACE"'
          }
        }
        stage('B') {
          steps {
            sh 'echo "B: node=$NODE_NAME executor=$EXECUTOR_NUMBER ws=$WORKSPACE"'
          }
        }
      }
    }
  }
}</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Jenkins) — trên máy bạn, cần thấy:</strong> hai dòng A và B in cùng <code>node</code>, cùng <code>executor</code>, cùng <code>ws</code>. <strong>Đạt khi:</strong> bạn chỉ ra được ba giá trị đó giống nhau. Rồi chuyển <code>agent { label 'linux' }</code> từ đầu pipeline xuống từng stage A, B (đầu pipeline ghi <code>agent none</code>) và so lại: lúc này A và B là hai lần xin máy độc lập.</p></div>

<h3>Chạy thử từng bước 2: chung thư mục thì ghi đè nhau</h3>
<p>Nhiều công cụ ghi vào một thư mục cố định (<code>dist/</code>, <code>coverage/</code>) và xoá nó trước khi ghi. Tệp sau dựng đúng tình huống đó bằng hai tiến trình thật:</p>
<pre><code class="language-javascript">// Hai nhánh chạy cùng lúc: chung một thư mục, rồi mỗi nhánh một chỗ. Tiến trình và tệp là THẬT.
// Dùng: node 02-chung-cho.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';

// Mỗi "nhánh": xoá thư mục kết quả cũ, ghi kết quả của mình, làm tiếp một lúc, rồi đọc lại
const VIEC = &#96;
const fs = require('node:fs');
const [ten, truoc, sau] = process.argv.slice(1);
const cho = (ms) =&gt; Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
cho(Number(truoc));
fs.rmSync('ket-qua', { recursive: true, force: true });
fs.mkdirSync('ket-qua');
fs.writeFileSync('ket-qua/bao-cao.txt', ten);
cho(Number(sau));
const doc = fs.readFileSync('ket-qua/bao-cao.txt', 'utf8');
console.log(ten + ' ghi "' + ten + '", đọc lại thấy "' + doc + '"' + (doc === ten ? '' : '  &lt;-- BỊ GHI ĐÈ'));
&#96;;
const nhanh = (ten, thuMuc, truoc, sau) =&gt; new Promise((r) =&gt; {
  const c = spawn(process.execPath, ['-e', VIEC, ten, truoc, sau], { cwd: thuMuc });
  let ra = '';
  c.stdout.on('data', (d) =&gt; { ra += d; });
  c.on('close', () =&gt; r(ra.trim()));
});
const goc = fs.mkdtempSync(path.join(os.tmpdir(), 'jgc23-'));
try {
  console.log('--- A. hai nhánh CHUNG một thư mục (parallel không có agent riêng)');
  for (const d of await Promise.all([nhanh('test-node', goc, 0, 600), nhanh('test-api', goc, 250, 100)])) console.log('  ' + d);

  console.log('--- B. mỗi nhánh một thư mục (mỗi stage một agent riêng)');
  const a = path.join(goc, 'workspace'), b = path.join(goc, 'workspace@2');
  fs.mkdirSync(a); fs.mkdirSync(b);
  for (const d of await Promise.all([nhanh('test-node', a, 0, 600), nhanh('test-api', b, 250, 100)])) console.log('  ' + d);
} finally {
  fs.rmSync(goc, { recursive: true, force: true });
}</code></pre>
<p>Chạy <code>node 02-chung-cho.mjs</code>:</p>
<div class="out">--- A. hai nhánh CHUNG một thư mục (parallel không có agent riêng)
  test-node ghi "test-node", đọc lại thấy "test-api"  &lt;-- BỊ GHI ĐÈ
  test-api ghi "test-api", đọc lại thấy "test-api"
--- B. mỗi nhánh một thư mục (mỗi stage một agent riêng)
  test-node ghi "test-node", đọc lại thấy "test-node"
  test-api ghi "test-api", đọc lại thấy "test-api"</div>
<p>Ở phần A, cả hai tiến trình đều kết thúc bình thường, không có thông báo lỗi nào, nhưng báo cáo của <code>test-node</code> đã biến mất. Thời điểm trong demo được sắp sẵn để lỗi luôn lộ; trong build thật nó lúc có lúc không, nên rất khó tìm. Phần B tách thư mục thì hết. Trên một agent có nhiều executor, khi thư mục đang bận, Jenkins cấp một thư mục khác, thường thêm hậu tố như <code>@2</code>.</p>
<p>Thư mục tách được nhưng <em>cổng mạng, cache chung, cơ sở dữ liệu thử</em> thì không tự tách. Đụng cổng đã chạy thật ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-2-controller-agent">bài 1.2</a>.</p>
<p>Đã tách máy thì chuyển tệp bằng <code>stash</code> (gói tệp cất tạm trên Jenkins) và <code>unstash</code> (bung ra ở chỗ khác), chỉ trong cùng một lượt chạy:</p>
<pre><code class="language-text">// trong stage đóng gói (một agent)
sh 'tar -czf labflow.tgz package.json src'
stash name: 'goi', includes: 'labflow.tgz'

// trong stage sau (agent khác)
unstash 'goi'
sh 'tar -tzf labflow.tgz'</code></pre>
<p>(Không chạy trong bài — cần Jenkins.) Tài liệu nói <code>stash</code> dành cho tệp nhỏ; cỡ 5–100 MB trở lên nên tính cách khác. Giữ tệp lâu dài (artifact) học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-5-post">bài 2.5</a>.</p>

<h3>matrix: một đoạn stage, nhiều tổ hợp</h3>
<p>Khách Nhật yêu cầu LabFlow chạy đúng trên hai phiên bản Node và nhiều múi giờ. Chép tay mỗi tổ hợp thành một stage thì sửa một lệnh phải sửa nhiều chỗ. <code>matrix</code> viết một lần. Tệp <code>Jenkinsfile.matrix</code>:</p>
<pre><code class="language-text">pipeline {
  agent none
  stages {
    stage('Ma tran') {
      matrix {
        axes {
          axis {
            name 'NODE_BAN'
            values '22', '24'
          }
          axis {
            name 'MUI_GIO'
            values 'Asia/Ho_Chi_Minh', 'Asia/Tokyo', 'UTC'
          }
        }
        excludes {
          exclude {
            axis {
              name 'NODE_BAN'
              values '24'
            }
            axis {
              name 'MUI_GIO'
              notValues 'Asia/Tokyo'
            }
          }
        }
        agent { label "node&#36;{NODE_BAN}" }
        environment {
          TZ = "&#36;{MUI_GIO}"
        }
        stages {
          stage('Test') {
            steps {
              sh './ci/test.sh'
            }
          }
          stage('Mui gio') {
            steps {
              sh 'node ci/mui-gio.mjs'
            }
          }
        }
      }
    }
  }
}</code></pre>
<table>
<thead><tr><th>Khối</th><th>Nghĩa</th></tr></thead>
<tbody>
<tr><td><code>axes</code> → <code>axis</code></td><td>Các trục. Mỗi trục có <code>name</code> và <code>values</code>. Bắt buộc.</td></tr>
<tr><td><code>excludes</code> → <code>exclude</code></td><td>Bỏ những ô khớp <em>tất cả</em> trục liệt kê trong một <code>exclude</code>. <code>notValues</code> nghĩa là "mọi giá trị trừ".</td></tr>
<tr><td><code>stages</code></td><td>Việc mỗi ô làm, <em>lần lượt</em> bên trong ô. Bắt buộc.</td></tr>
<tr><td><code>agent</code>, <code>environment</code>, <code>when</code>, <code>options</code>, <code>post</code>, <code>tools</code>, <code>input</code></td><td>Khai ở cấp <code>matrix</code> thì áp riêng cho <em>từng ô</em>, xét lúc chạy.</td></tr>
</tbody>
</table>
<p>Tên trục (<code>NODE_BAN</code>, <code>MUI_GIO</code>) dùng được như biến trong ô: chọn label, đặt <code>TZ</code> (biến quy định múi giờ của tiến trình), đọc trong <code>sh</code> bằng <code>$MUI_GIO</code>.</p>
<p>Khối <code>exclude</code> trong tệp đọc là: "Node 24 và múi giờ <em>không phải</em> Tokyo thì bỏ". Lý do kiểu thường gặp: bản Node mới chỉ cần thử một ô đại diện.</p>

<h3>Chạy thử từng bước 3: matrix nở ra mấy ô</h3>
<p>Trước khi đẩy lên Jenkins, hãy đếm. Số ô là tích số giá trị các trục, trừ ô bị loại. Trong <code>jgc-lab/b23</code>, lưu khối matrix ở mục trên (bắt đầu bằng <code>pipeline {</code>) thành <code>Jenkinsfile.matrix</code>, và khối script dưới đây thành <code>03-no-o.mjs</code>. Script này dùng <code>doc-jf.mjs</code> đã chép ở bước 1.</p>
<p>Tệp <code>03-no-o.mjs</code>:</p>
<pre><code class="language-javascript">// Nở matrix của một Jenkinsfile thành danh sách ô (cell). Dùng: node 03-no-o.mjs Jenkinsfile.matrix
import fs from 'node:fs';
import { docCay, ten, tim } from './doc-jf.mjs';

const chuoi = (s) =&gt; [...s.matchAll(/'([^']*)'/g)].map((m) =&gt; m[1]);
const docTruc = (nut) =&gt; {
  const gia = tim(nut, 'values') ?? tim(nut, 'notValues');
  return { ten: chuoi(tim(nut, 'name').head)[0], gia: chuoi(gia.head), phuDinh: ten(gia) === 'notValues' };
};

const p = tim(docCay(fs.readFileSync(process.argv[2], 'utf8')), 'pipeline');
const m = tim(tim(p, 'stages').con.find((s) =&gt; tim(s, 'matrix')), 'matrix');
const truc = tim(m, 'axes').con.map(docTruc);
const loai = (tim(m, 'excludes')?.con ?? []).map((e) =&gt; e.con.map(docTruc));
const o = truc.reduce((ds, t) =&gt; ds.flatMap((d) =&gt; t.gia.map((g) =&gt; ({ ...d, [t.ten]: g }))), [{}]);
// một ô bị loại khi khớp TẤT CẢ các axis trong cùng một exclude
const biLoai = (c) =&gt; loai.some((e) =&gt; e.every((a) =&gt; a.gia.includes(c[a.ten]) !== a.phuDinh));
const nhan = tim(m, 'agent').con[0].head;

console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/syntax/#declarative-matrix');
console.log(&#96;&#36;{truc.map((t) =&gt; &#96;&#36;{t.ten}: &#36;{t.gia.length} giá trị&#96;).join(' × ')} = &#36;{o.length} tổ hợp&#96;);
for (const c of o) {
  const agent = nhan.match(/label&#92;s+["']([^"']*)["']/)[1].replace(/&#92;$&#92;{(&#92;w+)&#92;}/g, (_, k) =&gt; c[k]);
  console.log(&#96;  &#36;{biLoai(c) ? 'LOẠI' : 'chạy'}  &#36;{Object.values(c).join(' | ').padEnd(26)} &#36;{biLoai(c) ? '' : 'agent: ' + agent}&#96;.trimEnd());
}
console.log(&#96;còn &#36;{o.filter((c) =&gt; !biLoai(c)).length} ô&#96;);</code></pre>
<p>Chạy <code>node 03-no-o.mjs Jenkinsfile.matrix</code>:</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/syntax/#declarative-matrix
NODE_BAN: 2 giá trị × MUI_GIO: 3 giá trị = 6 tổ hợp
  chạy  22 | Asia/Ho_Chi_Minh      agent: node22
  chạy  22 | Asia/Tokyo            agent: node22
  chạy  22 | UTC                   agent: node22
  LOẠI  24 | Asia/Ho_Chi_Minh
  chạy  24 | Asia/Tokyo            agent: node24
  LOẠI  24 | UTC
còn 4 ô</div>
<p>Mô phỏng giữ luật nhân trục, <code>exclude</code>/<code>notValues</code> và thay biến vào label. Nó bỏ qua <code>when</code>, thứ tự chạy các ô (tài liệu không hứa thứ tự) và mọi thứ bên trong <code>stages</code>.</p>
<p>Hai trục 3 giá trị đã là 9 ô. Thêm một trục 3 giá trị nữa là 27 ô, mỗi ô xin một executor và tự checkout. Thêm giá trị rất rẻ khi gõ và đắt khi chạy.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — viết label bằng dấu nháy đơn.</strong> <code>label "node&#36;{NODE_BAN}"</code> (nháy kép) được Groovy thay biến thành <code>node22</code>. <code>label 'node&#36;{NODE_BAN}'</code> (nháy đơn) giữ nguyên chữ, không máy nào mang nhãn đó, các ô nằm chờ mãi. Trong <code>sh</code> thì ngược lại: nên dùng nháy đơn và để shell tự đọc biến, như đã thấy ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-2-dieu-kien">bài 2.2</a>. Cách tránh: nhớ ai đọc biến — Groovy cho label, shell cho lệnh.</p></div>

<h3>Chạy thử từng bước 4: lỗi chỉ lộ ở một ô</h3>
<p>Vì sao đáng tốn công thử nhiều múi giờ? Đây là hàm "lượt đặt phòng rơi vào ngày nào" viết theo cách nhiều người mới viết. Lưu hai khối dưới đây trong <code>jgc-lab/b23</code> đúng theo tên ghi trước mỗi khối.</p>
<p>Tệp <code>ci/mui-gio.mjs</code> (hàm đặt phòng, đang có lỗi):</p>
<pre><code class="language-javascript">// Phòng lab ở Việt Nam. Hỏi: lượt đặt lúc 23:30 giờ Việt Nam rơi vào ngày mấy?
const luot = new Date('2026-12-08T23:30:00+07:00');

const ngayDat = (d) =&gt; d.getDate();          // LỖI: lấy ngày theo múi giờ của MÁY đang chạy

const thay = ngayDat(luot);
console.log(&#96;TZ=&#36;{process.env.TZ ?? '(mac dinh)'}: ngay &#36;{thay}, mong doi 8 -&gt; &#36;{thay === 8 ? 'DAT' : 'HONG'}&#96;);
process.exitCode = thay === 8 ? 0 : 1;</code></pre>
<p>Tệp <code>04-mui-gio.mjs</code> (nằm ngoài <code>ci/</code>, dùng để chạy thử hàm trên):</p>
<pre><code class="language-javascript">// Chạy THẬT ci/mui-gio.mjs với ba giá trị TZ: bản lỗi, rồi bản đã sửa. Dùng: node 04-mui-gio.mjs
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const SUA = &#96;const ngayDat = (d) =&gt; Number(new Intl.DateTimeFormat('en-US',
  { timeZone: 'Asia/Ho_Chi_Minh', day: 'numeric' }).format(d));&#96;;
const goc = fs.readFileSync('ci/mui-gio.mjs', 'utf8');
fs.writeFileSync('ban-sua.tmp.mjs', goc.replace(/^const ngayDat = .*$/m, () =&gt; SUA));

try {
  for (const [nhan, tep] of [['bản lỗi', 'ci/mui-gio.mjs'], ['bản sửa', 'ban-sua.tmp.mjs']]) {
    console.log(&#96;--- &#36;{nhan}&#96;);
    for (const TZ of ['Asia/Ho_Chi_Minh', 'Asia/Tokyo', 'UTC']) {
      const r = spawnSync(process.execPath, [tep], { env: { ...process.env, TZ }, encoding: 'utf8' });
      console.log(&#96;&#36;{r.stdout.trim()}  (mã thoát &#36;{r.status})&#96;);
    }
  }
} finally {
  fs.rmSync('ban-sua.tmp.mjs', { force: true });
}</code></pre>
<p>Chạy <code>node 04-mui-gio.mjs</code> (chạy thật, ba giá trị <code>TZ</code>):</p>
<div class="out">--- bản lỗi
TZ=Asia/Ho_Chi_Minh: ngay 8, mong doi 8 -&gt; DAT  (mã thoát 0)
TZ=Asia/Tokyo: ngay 9, mong doi 8 -&gt; HONG  (mã thoát 1)
TZ=UTC: ngay 8, mong doi 8 -&gt; DAT  (mã thoát 0)
--- bản sửa
TZ=Asia/Ho_Chi_Minh: ngay 8, mong doi 8 -&gt; DAT  (mã thoát 0)
TZ=Asia/Tokyo: ngay 8, mong doi 8 -&gt; DAT  (mã thoát 0)
TZ=UTC: ngay 8, mong doi 8 -&gt; DAT  (mã thoát 0)</div>
<p>Máy lập trình viên ở Việt Nam xanh, máy build để UTC (giờ chuẩn quốc tế) cũng xanh, chỉ ô Tokyo đỏ: 23:30 ở Việt Nam đã là 01:30 hôm sau ở Nhật. Bản sửa nói rõ "tính theo múi giờ của phòng lab" nên không còn phụ thuộc máy chạy. Đó là giá trị thật của matrix: bắt lỗi chỉ xuất hiện trong môi trường bạn không dùng hằng ngày.</p>

<h3>Matrix theo phiên bản Node và Java</h3>
<p>Phiên bản công cụ phải đến từ đâu đó. Có ba cách hay gặp:</p>
<table>
<thead><tr><th>Cách</th><th>Viết trong ô</th><th>Cần chuẩn bị</th></tr></thead>
<tbody>
<tr><td>Máy gắn nhãn theo phiên bản</td><td><code>label "node&#36;{NODE_BAN}"</code></td><td>Mỗi phiên bản ít nhất một agent cài sẵn</td></tr>
<tr><td>Container theo phiên bản</td><td><code>agent { docker { image … } }</code></td><td>Agent chạy được Docker (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-1-docker-agent">bài 3.1</a>)</td></tr>
<tr><td>Công cụ do Jenkins cài</td><td><code>tools { … }</code></td><td>Quản trị khai công cụ trong Manage Jenkins → Tools</td></tr>
</tbody>
</table>
<p>Với Spring Boot, trục là phiên bản JDK. Bản dùng container:</p>
<pre><code class="language-text">matrix {
  axes {
    axis {
      name 'JDK'
      values '17', '21'
    }
  }
  agent {
    docker { image "maven:3.9-eclipse-temurin-&#36;{JDK}" }
  }
  stages {
    stage('Verify') {
      steps {
        sh 'mvn -B verify'
      }
    }
  }
}</code></pre>
<p>(Không chạy trong bài — máy soạn không có Jenkins và không dùng Docker. Phần này học kỹ ở chương 3.) <code>-B</code> là chế độ không hỏi đáp của Maven. Với Node, thay ảnh bằng <code>node:&#36;{NODE_BAN}-bookworm-slim</code>.</p>
<p>Chỉ thử những phiên bản dự án <em>thật sự hứa hỗ trợ</em>. Ứng dụng web bạn tự triển khai thường chỉ chạy một phiên bản Node: matrix phiên bản khi đó chỉ có ích trong đợt nâng cấp. Thư viện cho người khác dùng thì ngược lại.</p>

<h3>Giới hạn executor: song song không đẻ ra máy</h3>
<p>Thử tính với thời gian <em>giả định</em>. Hai cách viết, số executor từ 1 đến 4:</p>
<pre><code class="language-javascript">// Bao nhiêu executor thì song song mới có tác dụng? Dùng: node 05-lich.mjs
// GIẢ ĐỊNH (phút) — không phải số đo
const VIEC = [['Lint', 2], ['Test', 6], ['Quet', 3]];
const SAU = ['Dong goi', 1];

function chay(executor, giuNgoai) {
  let trong = executor - (giuNgoai ? 1 : 0);       // agent ở đầu pipeline giữ sẵn 1 suất
  if (trong &lt;= 0) return null;                     // nhánh con xin suất, không bao giờ được
  const roi = Array(trong).fill(0);                // phút mà mỗi suất rảnh
  const moc = VIEC.map(([ten, lau]) =&gt; {
    const i = roi.indexOf(Math.min(...roi));
    const bat = roi[i];
    roi[i] += lau;
    return { ten, bat, het: roi[i] };
  });
  return { moc, tong: Math.max(...moc.map((m) =&gt; m.het)) + SAU[1] };
}

console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc: mỗi khối agent chiếm một executor (jenkins.io/doc/book/managing/nodes)');
console.log('GIẢ ĐỊNH: Lint 2, Test 6, Quet 3, Dong goi 1 (phút); chỉ có build này trên các suất đó');
for (const [giuNgoai, nhan] of [[false, 'agent none ở đầu pipeline'], [true, 'agent { label } ở đầu pipeline, nhánh con cũng có agent']]) {
  console.log(&#96;&#92;n&#36;{nhan}&#96;);
  for (const e of [1, 2, 3, 4]) {
    const r = chay(e, giuNgoai);
    if (!r) { console.log(&#96;  &#36;{e} executor: KẸT — cả ba nhánh chờ suất mà chính build này đang giữ&#96;); continue; }
    console.log(&#96;  &#36;{e} executor: &#36;{r.moc.map((m) =&gt; &#96;&#36;{m.ten} &#36;{m.bat}→&#36;{m.het}&#96;).join(', ')} | xong phút &#36;{r.tong}&#96;);
  }
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc: mỗi khối agent chiếm một executor (jenkins.io/doc/book/managing/nodes)
GIẢ ĐỊNH: Lint 2, Test 6, Quet 3, Dong goi 1 (phút); chỉ có build này trên các suất đó

agent none ở đầu pipeline
  1 executor: Lint 0→2, Test 2→8, Quet 8→11 | xong phút 12
  2 executor: Lint 0→2, Test 0→6, Quet 2→5 | xong phút 7
  3 executor: Lint 0→2, Test 0→6, Quet 0→3 | xong phút 7
  4 executor: Lint 0→2, Test 0→6, Quet 0→3 | xong phút 7

agent { label } ở đầu pipeline, nhánh con cũng có agent
  1 executor: KẸT — cả ba nhánh chờ suất mà chính build này đang giữ
  2 executor: Lint 0→2, Test 2→8, Quet 8→11 | xong phút 12
  3 executor: Lint 0→2, Test 0→6, Quet 2→5 | xong phút 7
  4 executor: Lint 0→2, Test 0→6, Quet 0→3 | xong phút 7</div>
<p>Ba điều rút ra:</p>
<ul>
<li><strong>1 executor:</strong> "song song" thành xếp hàng. Pipeline không nhanh hơn chút nào.</li>
<li><strong>Từ 2 lên 4:</strong> vẫn xong phút 7, vì Test 6 phút là đường dài nhất. Muốn nhanh hơn phải chia nhỏ Test, không phải thêm máy.</li>
<li><strong>Agent ở đầu mà nhánh cũng xin:</strong> mất không một suất, và với 1 executor thì kẹt (đã gặp ở bài 1.2). Dùng <code>agent none</code>.</li>
</ul>
<p>Đừng "chữa" bằng cách tăng vọt số executor của một máy. Tài liệu Managing Nodes ghi một executor mỗi node là cấu hình an toàn nhất, một executor mỗi lõi CPU có thể ổn nếu việc nhỏ. Các nhánh chung máy còn chung RAM. cuongthai.com từng bị hệ điều hành giết tiến trình vì hết RAM (exit 137) khi build song song ngay trên VPS — xem cơ chế ở <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-8-4-exit137">bài OS 8.4</a>. Mở rộng agent tự động học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-2-co-gian">bài 10.2</a>.</p>
<p>Một matrix lớn cũng chiếm hết suất của đội khác. Cách kiềm chế đơn giản: ít ô hơn cho pull request, đủ ô cho build đêm; hoặc gắn nhãn riêng cho matrix nặng để nó chỉ giành một nhóm máy.</p>

<h3>Đọc mã cũ: bước parallel kiểu scripted</h3>
<p>Dự án lâu năm hay sinh nhánh bằng vòng lặp Groovy, đặt trong <code>script { }</code> hoặc pipeline scripted:</p>
<pre><code class="language-text">script {
  def viec = [:]
  for (v in ['22', '24']) {
    def ban = v   // giữ giá trị riêng cho từng nhánh
    viec["Node &#36;{ban}"] = {
      node("node&#36;{ban}") {
        checkout scm
        sh './ci/test.sh'
      }
    }
  }
  viec.failFast = true   // tuỳ chọn: phải gán TRƯỚC dòng parallel
  parallel viec
}</code></pre>
<p>(Không chạy trong bài — cần Jenkins.) Đọc là: dựng một bảng "tên nhánh → khối lệnh" rồi đưa cho bước <code>parallel</code>. Muốn failFast thì thêm <code>viec.failFast = true</code> <em>trước</em> dòng <code>parallel viec</code>, như trong khối trên: <code>failFast</code> là một mục nằm cùng map với các nhánh, nhưng không phải một nhánh. Không cần dừng sớm thì bỏ dòng đó. Viết mới thì ưu tiên <code>matrix</code> vì người review nhìn là hiểu. Groovy sâu hơn ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-6-groovy">bài 2.6</a>.</p>

<h3>Đối chiếu ba nền</h3>
<table>
<thead><tr><th>Ý</th><th>GitHub Actions</th><th>Jenkins declarative</th><th>GitLab CI</th></tr></thead>
<tbody>
<tr><td>Chạy song song</td><td>Các job không <code>needs</code> nhau</td><td>Khối <code>parallel</code></td><td>Các job cùng stage</td></tr>
<tr><td>Ma trận</td><td><code>strategy.matrix</code></td><td><code>matrix</code></td><td><code>parallel:matrix</code> (tối đa 200 tổ hợp)</td></tr>
<tr><td>Dừng sớm trong ma trận</td><td><code>fail-fast</code>, mặc định bật</td><td><code>failFast</code>, mặc định tắt</td><td><code>workflow:auto_cancel:on_job_failure: all</code> (áp cho cả pipeline, không riêng matrix)</td></tr>
</tbody>
</table>
<p>Phần GitLab chỉ để bạn định vị; học kỹ ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-1-needs-dag">bài 7.1</a>.</p>

<h3>Nếu… thì sao</h3>
<ul>
<li><strong>Nhánh nằm "chờ" mãi?</strong> Mở lý do ở hàng đợi. "no nodes with the label" là sai nhãn; "waiting for next available executor" là hết suất.</li>
<li><strong>Một ô matrix đỏ, các ô khác xanh?</strong> Đọc giá trị trục của ô đó trước khi đọc mã. Tái hiện tại máy bằng đúng phiên bản và <code>TZ</code> đó.</li>
<li><strong>Log của các nhánh trộn vào nhau?</strong> Mở Pipeline Overview (plugin Pipeline Graph View), hoặc Blue Ocean nếu đã cài, rồi bấm vào đúng nhánh hay ô để đọc log riêng của nó.</li>
<li><strong>Lúc xanh lúc đỏ từ khi bật parallel?</strong> Nghi tài nguyên dùng chung: thư mục, cổng, dữ liệu thử. Chạy lần lượt mà hết đỏ là gần đúng thủ phạm.</li>
</ul>

<h3>Góc kẻ xấu</h3>
<p>Ma trận nhân mọi thứ lên, kể cả rủi ro. Một pull request sửa Jenkinsfile thêm ba trục dài có thể chiếm hết executor của công ty (từ chối dịch vụ ngay trong hệ thống build). Mỗi ô tải một script từ internet là thêm một lần mở cửa chuỗi cung ứng; vụ <a href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">Codecov năm 2021</a>, script tải trong CI bị sửa để gửi biến môi trường ra ngoài. Phòng: review thay đổi Jenkinsfile như review mã; không build tự động mã từ người lạ trên agent có bí mật (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-3-bao-mat-agent">bài 3.3</a>); chỉ cấp bí mật cho stage thật sự cần, đừng khai ở cấp pipeline cho mọi nhánh cùng thấy.</p>

<h3>cuongthai.com: một VPS thì có cần không</h3>
<div class="note-ct"><p>cuongthai.com build ảnh ở máy nhà (12 nhân, 31 GB), VPS chỉ kéo ảnh về; việc kiểm tra mã như lint, typecheck chạy trên GitHub Actions; deploy bằng một script chạy tay. Lint và typecheck không cần nhau, nên chỉ cần tách thành hai job là GitHub Actions chạy song song được; không cần Jenkins cho việc đó. Còn deploy thì <em>cố ý</em> giữ lần lượt, vì đã từng hỏng do chạy đua. <code>matrix</code> đáng dùng khi có người dùng nhiều phiên bản thật (thư viện, sản phẩm cài ở nhiều khách) hoặc đang nâng phiên bản Node.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Pipeline cho pull request chạy song song các kiểm tra nhanh, để người mở PR có phản hồi sớm.</li>
<li>Matrix đầy đủ thường chạy theo lịch hoặc trước phát hành, không phải mỗi commit.</li>
<li>Danh sách phiên bản trong trục phải khớp tài liệu "hỗ trợ những gì" đã hứa với khách, và được review như mã.</li>
<li>Deploy không nằm trong <code>parallel</code> trừ khi các đích thật sự độc lập và có kế hoạch khi một đích hỏng.</li>
<li>Việc intern hay được giao: "thêm stage quét chạy song song với test", "thêm JDK 21 vào matrix", "ô này lúc đỏ lúc xanh, tìm xem hai nhánh đụng nhau ở đâu".</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) "Bạn làm pipeline nhanh hơn bằng cách nào?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> Đo xem stage nào lâu; chạy song song các việc độc lập; kiểm tra có đủ executor.</li>
<li><em>Đào sâu: "vì sao bật parallel mà không nhanh hơn?"</em> Chỉ có một suất nên xếp hàng, hoặc một nhánh dài chiếm hết thời gian.</li>
<li><em>Lỗi hay gặp:</em> "cứ cho tất cả chạy song song", kể cả việc cần kết quả của nhau.</li>
</ul>
<p><strong>2. (Intern/fresher) "parallel khác matrix thế nào?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> parallel liệt kê tay các nhánh khác việc; matrix sinh nhiều ô cùng việc, khác giá trị trục.</li>
<li><em>Đào sâu: "vì sao không chép stage ra nhiều lần?"</em> Sửa một lệnh phải sửa mọi bản, và dễ lệch.</li>
<li><em>Lỗi hay gặp:</em> nói matrix "chạy được nhiều hơn số executor".</li>
</ul>
<p><strong>3. (1–2 năm) "Khi nào bật failFast?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> Khi cần phản hồi nhanh và máy khan; tắt khi cần danh sách lỗi đầy đủ.</li>
<li><em>Đào sâu: "vì sao nguy hiểm với deploy?"</em> Nó ngắt giữa chừng và không hoàn tác.</li>
<li><em>Lỗi hay gặp:</em> tưởng Jenkins mặc định bật như GitHub Actions.</li>
</ul>
<p><strong>4. (3+ năm) "Matrix 40 ô làm cả công ty chờ build. Xử lý?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> Tách mức theo sự kiện (PR ít ô, đêm đủ ô), bỏ tổ hợp vô nghĩa bằng exclude, dành nhãn riêng, dùng agent tạo theo nhu cầu.</li>
<li><em>Đào sâu: "vì sao không chỉ tăng executor?"</em> Executor không thêm CPU/RAM; các ô tranh nhau, chậm và chập chờn.</li>
<li><em>Lỗi hay gặp:</em> chỉ đề xuất mua thêm máy mà chưa đo.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<p>Tệp dùng cho Jenkins của bạn (matrix một trục, chạy được trên agent lab đã có):</p>
<pre><code class="language-text">pipeline {
  agent none
  stages {
    stage('Ma tran mui gio') {
      matrix {
        axes {
          axis {
            name 'MUI_GIO'
            values 'Asia/Ho_Chi_Minh', 'Asia/Tokyo', 'UTC'
          }
        }
        agent { label 'linux' }
        environment {
          TZ = "&#36;{MUI_GIO}"
        }
        stages {
          stage('Mui gio') {
            steps {
              sh 'node ci/mui-gio.mjs'
            }
          }
        }
      }
    }
  }
}</code></pre>
<div class="callout ok"><ol>
<li>Trong <code>jgc-lab/b23</code> chạy <code>node 01-chay-that.mjs</code>. Đổi <code>TRE</code> của Lint thành 5, đoán dòng "tổng" của đợt 2 rồi chạy.</li>
<li>Trong <code>Jenkinsfile.matrix</code> thêm giá trị <code>'Europe/Berlin'</code> vào <code>MUI_GIO</code>, đoán số tổ hợp và số ô còn lại rồi chạy <code>03-no-o.mjs</code>.</li>
<li>Trong repo <code>labflow</code> tạo nhánh <code>thu-matrix</code>, thêm <code>ci/mui-gio.mjs</code>, thay Jenkinsfile bằng tệp ở trên, push rồi quét lại job Multibranch.</li>
<li>Sửa <code>ngayDat</code> theo dòng <code>SUA</code> trong <code>04-mui-gio.mjs</code>, push lại.</li>
</ol><p><strong>Đạt khi:</strong> bước 1, tổng đợt 2 xấp xỉ 5 giây; bước 2 in 8 tổ hợp, còn 5 ô; bước 3, ô <code>Asia/Tokyo</code> đỏ với dòng <code>HONG</code> trong log và hai ô kia xanh; bước 4, cả ba ô xanh.</p></div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Jenkins) — trên máy bạn, cần thấy:</strong> ở bước 3 và 4, mỗi giá trị <code>MUI_GIO</code> hiện thành một nhánh riêng trên giao diện; agent lab chỉ có ít executor nên có ô phải chờ, đó là bình thường. <strong>Đạt khi:</strong> như tiêu chí bước 3 và 4 ở trên.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Parallel (song song)</span><span class="v">Nhiều nhánh chạy cùng khoảng thời gian.</span></div>
<div class="kv"><span class="k">Matrix (ma trận)</span><span class="v">Sinh nhiều ô từ tổ hợp các trục.</span></div>
<div class="kv"><span class="k">Axis (trục)</span><span class="v">Một biến cùng danh sách giá trị của nó.</span></div>
<div class="kv"><span class="k">Exclude (loại trừ)</span><span class="v">Luật bỏ bớt tổ hợp.</span></div>
<div class="kv"><span class="k">Fail fast (hỏng là dừng)</span><span class="v">Một nhánh đỏ thì ngắt các nhánh còn lại.</span></div>
<div class="kv"><span class="k">Workspace (thư mục làm việc)</span><span class="v">Nơi mã được lấy về và lệnh chạy trên agent.</span></div>
<div class="kv"><span class="k">Race condition (đua tranh)</span><span class="v">Kết quả phụ thuộc ai tới trước.</span></div>
<div class="kv"><span class="k">Stash (cất tạm)</span><span class="v">Chuyển tệp nhỏ giữa các stage trong một lượt chạy.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Chỉ cho chạy song song những việc không cần nhau và không ghi chung chỗ.</li>
<li>Nhánh không có agent riêng thì chung một executor và một workspace.</li>
<li><code>matrix</code> nhân các trục, <code>exclude</code> bớt ô; mỗi ô có agent, biến, điều kiện riêng.</li>
<li><code>failFast</code> mặc định tắt; nó ngắt, không hoàn tác.</li>
<li>Thiếu executor thì song song thành xếp hàng; thời gian không thể ngắn hơn nhánh lâu nhất.</li>
<li>Dùng <code>agent none</code> ở đầu khi các nhánh tự xin máy.</li>
</ul>

<h3>Nguồn và đọc thêm</h3>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/syntax/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline Syntax</span><span class="lc-sub">parallel, matrix, excludes, failFast và luật lồng nhau.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/managing/nodes/" target="_blank" rel="noopener">
  <span class="lc-ico">🖥️</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Managing Nodes</span><span class="lc-sub">Executor là gì và nên đặt bao nhiêu.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/pipeline/steps/workflow-basic-steps/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Basic Steps reference</span><span class="lc-sub">stash, unstash, warnError và catchError.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/pipeline/steps/workflow-cps/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline: Groovy steps</span><span class="lc-sub">Bước parallel kiểu scripted và tham số failFast.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/yaml/" target="_blank" rel="noopener">
  <span class="lc-ico">🦊</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD YAML syntax</span><span class="lc-sub">parallel:matrix, để đối chiếu trước bài 7.1.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.4 — Triggers: webhooks, SCM polling, cron, upstream jobs, multibranch and pull-request builds|||2.4 — Trigger: webhook, SCM polling, cron, job thượng nguồn, multibranch và build cho pull request",
      slug: "jgc-2-4-trigger",
      type: "LESSON",
      isFreePreview: true,
      description: "Cái gì khởi động một build Jenkins: webhook, polling, cron với H, Multibranch và PR từ fork, build có tham số và job cha–con.",
      // tiêu đề Gemini đề xuất (chưa dùng): 2.4 — Triggers: webhooks, SCM polling, cron, upstream jobs, multibranch, PR builds|||2.4 — Trigger: webhook, SCM polling, cron, job thượng nguồn, multibranch và build cho PR
      content: `${SL('jgc-02-4')}
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.4 · What presses the build button</span>
<h2>A pipeline only starts by itself when a signal reaches the right job, and each kind of signal brings its own risk</h2>
<p class="lead">This lesson answers: after you push, who tells Jenkins; when to ask periodically and when to schedule; how pull requests are discovered and built; how one job calls another. Afterwards you can trace "I pushed, why is there no build?" and read a project's <code>triggers</code> block.</p>

<p>A first-week internship scene: a teammate writes "I pushed 20 minutes ago and Jenkins has not run". There is no red log to read, because there is no build at all. The fault is <em>before</em> the pipeline: somewhere on the signal's path.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-1-2-kich-hoat">GitHub Actions 1.2 — What starts a run</a> and <a href="/courses/github-actions/learn?lessonSlug=ga-1-3-lich-cron">1.3 — schedule</a>: a pipeline runs because of an event or a schedule. In GitHub Actions the <code>on:</code> block lives in the file and the platform wires up the rest. With Jenkins, part lives in the Jenkinsfile, part in the job configuration and part on the Git server. This lesson goes exactly there.</p></div>

<p>You need the lab from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a>, the Multibranch job from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-4-freestyle-vs-pipeline">lesson 1.4</a>, and <code>when</code> and <code>parameters</code> from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-2-dieu-kien">lesson 2.2</a>.</p>

<h3>Analogy: how does a taxi dispatcher learn there is a customer?</h3>
<p>A <em>trigger</em> is whatever puts a build into the queue. Picture Jenkins as a taxi dispatch office:</p>
<div class="kv-grid">
<div class="kv"><span class="k">webhook (event notification call)</span><span class="v">The customer rings the bell: the Git server sends an HTTP request to Jenkins as soon as there is a push.</span></div>
<div class="kv"><span class="k">SCM polling (periodically asking the repository)</span><span class="v">A driver walks to the gate every few minutes to look. SCM means source code management, here Git.</span></div>
<div class="kv"><span class="k">cron (schedule)</span><span class="v">A pre-booked ride: it leaves on time, new customer or not.</span></div>
<div class="kv"><span class="k">upstream (the job before)</span><span class="v">The connecting ride is dispatched only after this one finishes.</span></div>
<div class="kv"><span class="k">manual / API</span><span class="v">The dispatcher presses the button, or another program phones in.</span></div>
</div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Git server</span><span class="lz-v">Webhook settings: which URL to call, for which events, with which secret.</span></div>
<div class="lz-layer"><span class="lz-k">Job configuration in Jenkins</span><span class="lz-v">Job type, branch source, pull request discovery rules, who is trusted.</span></div>
<div class="lz-layer"><span class="lz-k">Jenkinsfile</span><span class="lz-v">The <code>triggers</code> block (cron, pollSCM, upstream) and <code>parameters</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Queue and agents</span><span class="lz-v">Even with a signal the build waits for an executor (a slot that runs work), see <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-2-controller-agent">lesson 1.2</a>.</span></div>
</div>
<p>According to the Pipeline Syntax page, <code>triggers</code> appears only once inside <code>pipeline</code> and lists three kinds: <code>cron</code>, <code>pollSCM</code>, <code>upstream</code>. Plugins can add more, for example <code>githubPush()</code> from the GitHub plugin. Jenkins only knows what your Jenkinsfile says after it has read the file during a build. So <strong>after adding or changing <code>triggers</code>, run the job by hand once</strong> so the new schedule is registered.</p>

<h3>Asking or being told: polling and webhooks</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Polling · 1</span><span class="lz-t">Time to ask</span><span class="lz-d">Jenkins asks the Git repository: anything new since the last build?</span></div>
<div class="lz-step"><span class="lz-k">Polling · 2</span><span class="lz-t">Mostly "no"</span><span class="lz-d">Every job asks on its own, even at midnight when nobody works.</span></div>
<div class="lz-step"><span class="lz-k">Webhook · 1</span><span class="lz-t">A push happens</span><span class="lz-d">The Git server sends a POST to an address on Jenkins.</span></div>
<div class="lz-step"><span class="lz-k">Webhook · 2</span><span class="lz-t">Jenkins checks, then queues</span><span class="lz-d">Nothing to ask while the repository is quiet.</span></div>
</div>
<p>Polling in a Jenkinsfile looks like this (file <code>Jenkinsfile.poll</code>):</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  triggers {
    pollSCM('H/5 * * * *')
  }
  stages {
    stage('Test') {
      steps {
        sh './ci/test.sh'
      }
    }
  }
}</code></pre>
<p>(Not run in this lesson — the authoring machine has no Jenkins.) <code>'H/5 * * * *'</code> reads "ask about every five minutes". The <code>H</code> is explained in the cron section below.</p>

<h3>Step by step 1: two ways to get the news, on a real Git repository</h3>
<p>Create the folder <code>jgc-lab/b24</code>. The file below builds a real Git repository, a <em>hook</em> (a script the Git server runs after receiving a push, standing in for a webhook) and a Node server standing in for CI:</p>
<pre><code class="language-javascript">// Polling versus being told (webhook). Git repository, hook and HTTP are REAL; "CI" is a Node server.
// Usage: node 01-poll-webhook.mjs   (needs git, curl; port 20400 free)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const chay = promisify(execFile);
const ngu = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const goc = fs.mkdtempSync(path.join(os.tmpdir(), 'jgc24-'));
const kho = path.join(goc, 'kho.git');
const may = path.join(goc, 'may-cua-ban');
const git = async (thuMuc, ...a) =&gt; (await chay('git', ['-C', thuMuc, ...a])).stdout.trim();

const lucPush = new Map();                       // sha -&gt; push time
const kq = { poll: { hoi: 0, thay: [] }, hook: { goi: 0, thay: [] } };
const server = http.createServer((req, res) =&gt; {
  const sha = new URL(req.url, 'http://x').searchParams.get('sha');
  kq.hook.goi++;
  kq.hook.thay.push({ sha, tre: Date.now() - lucPush.get(sha) });
  res.writeHead(202).end();                      // answer at once, build later
});

let hen;
try {
  await chay('git', ['init', '-q', '--bare', '-b', 'main', kho]);
  await chay('git', ['clone', '-q', kho, may]);
  const commit = async (n) =&gt; {
    fs.writeFileSync(path.join(may, 'a.txt'), String(n));
    await git(may, 'add', '-A');
    await git(may, '-c', 'user.name=An', '-c', 'user.email=an@example.com', 'commit', '-qm', &#96;commit &#36;{n}&#96;);
    return git(may, 'rev-parse', 'HEAD');
  };
  await commit(0);
  await git(may, 'push', '-q', 'origin', 'HEAD:main');

  // webhook: the Git server runs this script after every push it receives
  fs.writeFileSync(path.join(kho, 'hooks', 'post-receive'),
    '#!/bin/sh&#92;nread cu moi nhanh&#92;ncurl -s -X POST "http://127.0.0.1:20400/hook?sha=$moi"&#92;n', { mode: 0o755 });
  await new Promise((r, j) =&gt; server.once('error', j).listen(20400, '127.0.0.1', r));

  // polling: every 2 seconds ask "what is the tip of main?" (2 seconds stand for a few minutes)
  let daBiet = await git(may, 'ls-remote', kho, 'refs/heads/main');
  let dangHoi = Promise.resolve();
  hen = setInterval(() =&gt; {
    dangHoi = (async () =&gt; {
      kq.poll.hoi++;
      const bayGio = await git(may, 'ls-remote', kho, 'refs/heads/main');
      if (bayGio === daBiet) return;
      daBiet = bayGio;
      const sha = bayGio.split(/&#92;s+/)[0];
      kq.poll.thay.push({ sha, tre: Date.now() - lucPush.get(sha) });
    })();
  }, 2000);

  // the developer: 3 pushes; the last two close together
  let n = 0;
  for (const cho of [500, 4000, 300]) {
    await ngu(cho);
    const sha = await commit(++n);
    lucPush.set(sha, Date.now());
    await git(may, 'push', '-q', 'origin', 'HEAD:main');
  }
  await ngu(5500);                               // after that nobody pushes
  clearInterval(hen);
  await dangHoi;

  const ten = [...lucPush.keys()];
  const in1 = (d) =&gt; d.map((x) =&gt; &#96;push &#36;{ten.indexOf(x.sha) + 1} sau &#36;{x.tre} ms&#96;).join('; ');
  console.log(&#96;đã push: &#36;{ten.length} lần&#96;);
  console.log(&#96;polling : hỏi &#36;{kq.poll.hoi} lần, thấy thay đổi &#36;{kq.poll.thay.length} lần&#96;);
  console.log(&#96;          &#36;{in1(kq.poll.thay)}&#96;);
  console.log(&#96;webhook : được gọi &#36;{kq.hook.goi} lần&#96;);
  console.log(&#96;          &#36;{in1(kq.hook.thay)}&#96;);
} finally {
  clearInterval(hen);
  server.close();
  fs.rmSync(goc, { recursive: true, force: true });
}</code></pre>
<p>Run <code>node 01-poll-webhook.mjs</code> (macOS, Linux or WSL — Linux running inside Windows):</p>
<div class="out">đã push: 3 lần
polling : hỏi 5 lần, thấy thay đổi 2 lần
          push 1 sau 1565 ms; push 3 sau 241 ms
webhook : được gọi 3 lần
          push 1 sau 716 ms; push 2 sau 123 ms; push 3 sau 269 ms</div>
<p>Measured on the authoring machine (macOS arm64, Node 26.8.1), a single run; your milliseconds will differ and they include the time <code>git push</code> itself takes. The printed words are Vietnamese: "hỏi" = asked, "thấy thay đổi" = saw a change, "được gọi" = was called, "sau" = after. The point is not the numbers:</p>
<ul>
<li>Pushes 2 and 3 were very close together. Polling only sees the <em>branch tip</em> at the moment it asks, so <strong>there is no separate run for push 2</strong>. If that commit broke a test and the next one happened to hide it, you never learn.</li>
<li>Polling asks even when nothing happened. Fine for one job; hundreds of jobs all asking a Git server become real load.</li>
<li>One call does not mean one build: a webhook into Jenkins often only nudges Jenkins to go and check, and identical requests still waiting in the queue can be merged into one.</li>
<li>The webhook was called exactly once per push in this demo. In real life this is <em>not guaranteed</em>: if Jenkins is down or the network drops, the call is lost and must be redelivered.</li>
<li>The server answers <code>202</code> (accepted) first and works afterwards. GitHub's documentation requires a 2XX response within 10 seconds.</li>
</ul>
<table>
<thead><tr><th>Criterion</th><th>Webhook</th><th>SCM polling</th></tr></thead>
<tbody>
<tr><td>Delay</td><td>Almost immediate</td><td>Up to about one polling interval</td></tr>
<tr><td>Network direction</td><td>Git calls <em>into</em> Jenkins</td><td>Jenkins calls <em>out</em> to Git</td></tr>
<tr><td>While the repository is quiet</td><td>Costs nothing</td><td>Keeps asking</td></tr>
<tr><td>Use when</td><td>The Git server can reach Jenkins</td><td>Jenkins sits behind a firewall and cannot receive inbound calls</td></tr>
</tbody>
</table>

<h3>Wiring a webhook into Jenkins: three common doors</h3>
<table>
<thead><tr><th>Door</th><th>Receiving address</th><th>Notes</th></tr></thead>
<tbody>
<tr><td>GitHub plugin</td><td><code>JENKINS_URL/github-webhook/</code></td><td>One address for all repositories. The job enables "GitHub hook trigger for GITScm polling" (in a Jenkinsfile: <code>githubPush()</code>).</td></tr>
<tr><td>GitLab Branch Source plugin</td><td><code>JENKINS_URL/gitlab-webhook/post</code></td><td>For multibranch jobs; select push, tag and merge request events and set a secret token.</td></tr>
<tr><td>Git plugin (any Git server)</td><td><code>JENKINS_URL/git/notifyCommit?url=…&amp;token=…</code></td><td>Only "nudges" jobs that have Poll SCM enabled and use that repository URL. A token is required by default.</td></tr>
</tbody>
</table>
<p>The third door is often misunderstood: the call does <em>not say "build"</em>, it says "go and poll right now". A job without polling enabled does nothing. No polling schedule is needed, so leave the string empty:</p>
<pre><code class="language-text">triggers {
  pollSCM('')   // never polls on a timer; only when nudged by notifyCommit
}</code></pre>
<p>The token is created on the security configuration page, section "Git plugin notifyCommit access tokens". On your lab:</p>
<pre><code class="language-bash">export GIT_TOKEN_NOTIFY='paste-the-token-here'   # never write it into a repository file
curl --get "http://localhost:8080/git/notifyCommit" &#92;
  --data-urlencode "url=https://gitlab.com/YOUR-NAME/labflow.git" &#92;
  --data-urlencode "token=$GIT_TOKEN_NOTIFY"</code></pre>
<p>Replace <code>YOUR-NAME</code> with your GitLab user name.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Jenkins) — on your machine you should see:</strong> the response lists the names of the nudged jobs; if there are none, check that the repository URL matches the one in the job and that Poll SCM is enabled. <strong>Done when:</strong> after a new commit has been pushed, this call makes the job build without waiting for a schedule.</p></div>
<p>GitLab.com and GitHub cannot call your <code>localhost</code> (GitHub's documentation states that <code>localhost</code> cannot be used as a webhook URL). In the lab you play the Git server yourself with the <code>curl</code> command above.</p>

<h3>triggers { cron } and the letter H</h3>
<p>Some work does not follow pushes: a long nightly test run, a scan for old libraries, cleanup. This is the LabFlow <code>Jenkinsfile</code> for this lesson:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  options {
    timeout(time: 15, unit: 'MINUTES')
    disableConcurrentBuilds()
  }
  triggers {
    cron(env.BRANCH_NAME == 'main' ? 'H 2 * * 1-5' : '')
  }
  parameters {
    booleanParam(name: 'CHAY_LAU', defaultValue: false, description: 'Chay them bo kiem lau')
  }
  stages {
    stage('Test') {
      steps {
        sh './ci/test.sh'
      }
    }
    stage('Kiem PR') {
      when { changeRequest target: 'main' }
      steps {
        sh 'echo "PR so $CHANGE_ID: $CHANGE_BRANCH vao $CHANGE_TARGET"'
      }
    }
    stage('Bo kiem dem') {
      when {
        anyOf {
          triggeredBy 'TimerTrigger'
          expression { params.CHAY_LAU }
        }
      }
      steps {
        sh './ci/kiem-dem.sh'
      }
    }
  }
}</code></pre>
<p>(Not run in this lesson — needs Jenkins.) The stage "Bo kiem dem" (the nightly check) calls a new script; add it to the repository next to <code>ci/test.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Minimal nightly check: run the tests 5 times to catch flaky tests.
set -euo pipefail
cd "$(dirname "$0")/.."
for lan in 1 2 3 4 5; do
  echo "lan $lan"
  ./ci/test.sh
done</code></pre>
<p>Jenkins uses the same five fields as Linux cron (covered in <a href="/courses/linux-bash/learn?lessonSlug=lnx-11-2-cron-timer">Linux 11.2</a>), plus <code>H</code>:</p>
<table>
<thead><tr><th>Field</th><th>Values</th><th>In <code>'H 2 * * 1-5'</code></th></tr></thead>
<tbody>
<tr><td>Minute</td><td>0–59</td><td><code>H</code>: a minute Jenkins picks for this job</td></tr>
<tr><td>Hour</td><td>0–23</td><td>2 o'clock</td></tr>
<tr><td>Day of month</td><td>1–31</td><td>every day</td></tr>
<tr><td>Month</td><td>1–12</td><td>every month</td></tr>
<tr><td>Day of week</td><td>0–7 (0 and 7 are Sunday)</td><td>Monday to Friday</td></tr>
</tbody>
</table>
<p><code>H</code> (for hash) is a number <em>computed from the job name</em>: not random, the same every time, but jobs with different names land on different minutes. <code>H(0-7)</code> restricts it to 0–7; <code>H/15</code> means every 15 minutes, starting from the job's own offset.</p>

<h3>Step by step 2: why you should not write 0</h3>
<p><code>02-cron.mjs</code> reads the cron strings of the two Jenkinsfiles above (using <code>doc-jf.mjs</code> copied from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-1-cau-truc">lesson 2.1</a>):</p>
<p>Before running it, save all four files into <code>jgc-lab/b24</code> under these names; if one is missing, Node stops with an error:</p>
<table>
<thead><tr><th>File</th><th>Where it comes from</th></tr></thead>
<tbody>
<tr><td><code>02-cron.mjs</code></td><td>The code block just below</td></tr>
<tr><td><code>doc-jf.mjs</code></td><td>Copy it from <code>jgc-lab/b21</code></td></tr>
<tr><td><code>Jenkinsfile</code></td><td>The LabFlow file in the cron section above</td></tr>
<tr><td><code>Jenkinsfile.poll</code></td><td>The file in the polling versus webhook section</td></tr>
</tbody>
</table>
<p>Then run <code>node 02-cron.mjs</code> in that same folder:</p>
<pre><code class="language-javascript">// Reads cron from the Jenkinsfiles and computes run times. H becomes a number hashed from the JOB NAME.
// Usage: node 02-cron.mjs
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { docCay, tim } from './doc-jf.mjs';

const KHOANG = [[0, 59], [0, 23], [1, 31], [1, 12], [0, 7]];       // minute hour day month weekday
const bam = (s) =&gt; createHash('sha256').update(s).digest().readUInt32BE(0);

export function moRong(truong, i, tenJob) {
  let [min, max] = KHOANG[i];
  const ra = new Set();
  for (const phan of truong.split(',')) {
    const [, goc, b] = phan.match(/^(.*?)(?:&#92;/(&#92;d+))?$/);
    const buoc = b ? Number(b) : 1;
    const h = goc.match(/^H(?:&#92;((&#92;d+)-(&#92;d+)&#92;))?$/);
    if (h) {
      // H: a number fixed by the job name (this hash is NOT the one Jenkins uses)
      const tu = h[1] ? Number(h[1]) : min;
      const den = h[2] ? Number(h[2]) : i === 2 ? 28 : i === 4 ? 6 : max;
      const so = bam(&#96;&#36;{tenJob}/&#36;{i}&#96;);
      if (!b) ra.add(tu + (so % (den - tu + 1)));
      else for (let v = tu + (so % buoc); v &lt;= den; v += buoc) ra.add(v);
    } else {
      const [tu, den] = goc === '*' ? [min, max] : goc.split('-').map(Number);
      for (let v = tu; v &lt;= (den ?? (b ? max : tu)); v += buoc) ra.add(v);
    }
  }
  return [...ra].sort((a, b) =&gt; a - b);
}

const hai = (n) =&gt; String(n).padStart(2, '0');
const docCron = (tep) =&gt; {
  const t = tim(tim(docCay(fs.readFileSync(tep, 'utf8')), 'pipeline'), 'triggers').con[0].head;
  return { loai: t.split('(')[0], bieuThuc: [...t.matchAll(/'([^']*)'/g)].map((m) =&gt; m[1]).find((s) =&gt; s.includes(' ')) };
};

console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/syntax/#cron-syntax');
for (const [tep, job] of [['Jenkinsfile', 'labflow/main'], ['Jenkinsfile.poll', 'labflow-poll']]) {
  const { loai, bieuThuc } = docCron(tep);
  const [phut, gio] = bieuThuc.split(/&#92;s+/).map((f, i) =&gt; moRong(f, i, job));
  const dau = phut.slice(0, 4).map(hai).join(', ');
  console.log(&#96;&#36;{tep}: &#36;{loai}('&#36;{bieuThuc}') cho job &#36;{job}&#96;);
  console.log(gio.length === 1 ? &#96;  chạy lúc &#36;{hai(gio[0])}:&#36;{hai(phut[0])}&#96; : &#96;  mỗi giờ ở phút &#36;{dau}, … (&#36;{phut.length} lần/giờ)&#96;);
}

// 12 jobs all scheduled "at 2 a.m.": hard-coded number versus H
const JOB = Array.from({ length: 12 }, (_, i) =&gt; &#96;du-an-&#36;{hai(i + 1)}&#96;);
for (const bieuThuc of ['0 2 * * *', 'H 2 * * *', 'H H(0-5) * * *']) {
  const dem = new Map();
  for (const job of JOB) {
    const [p, g] = bieuThuc.split(' ').map((f, i) =&gt; moRong(f, i, job));
    const luc = &#96;&#36;{hai(g[0])}:&#36;{hai(p[0])}&#96;;
    dem.set(luc, (dem.get(luc) ?? 0) + 1);
  }
  console.log(&#96;&#92;n12 job cùng viết '&#36;{bieuThuc}': &#36;{dem.size} thời điểm khác nhau, đông nhất &#36;{Math.max(...dem.values())} job/phút&#96;);
}

// Cron follows the controller time zone. What is 02:00 UTC elsewhere?
const luc = new Date('2026-12-08T02:00:00Z');
const gioTai = (tz) =&gt; new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit' }).format(luc);
console.log(&#96;&#92;ncontroller để UTC, hẹn 02:00 =&gt; Việt Nam &#36;{gioTai('Asia/Ho_Chi_Minh')}, Tokyo &#36;{gioTai('Asia/Tokyo')}&#96;);</code></pre>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/syntax/#cron-syntax
Jenkinsfile: cron('H 2 * * 1-5') cho job labflow/main
  chạy lúc 02:41
Jenkinsfile.poll: pollSCM('H/5 * * * *') cho job labflow-poll
  mỗi giờ ở phút 02, 07, 12, 17, … (12 lần/giờ)

12 job cùng viết '0 2 * * *': 1 thời điểm khác nhau, đông nhất 12 job/phút

12 job cùng viết 'H 2 * * *': 12 thời điểm khác nhau, đông nhất 1 job/phút

12 job cùng viết 'H H(0-5) * * *': 12 thời điểm khác nhau, đông nhất 1 job/phút

controller để UTC, hẹn 02:00 =&gt; Việt Nam 09:00, Tokyo 11:00</div>
<p>Reading the Vietnamese output: "chạy lúc" = runs at, "mỗi giờ ở phút" = every hour at minutes, "thời điểm khác nhau" = distinct times, "đông nhất" = busiest. The simulation keeps the five-field syntax, ranges, steps and the idea that "H is fixed by job name". It does <strong>not</strong> use Jenkins's hash function, so the real minute on your Jenkins will not be 41; it also ignores the aliases <code>@daily</code>, <code>@hourly</code> and the <code>TZ=</code> line.</p>
<ul>
<li><code>'0 2 * * *'</code> in 12 jobs: all 12 land on the same minute and fight for executors, network and CPU. The Jenkins documentation says to use <code>H</code> wherever possible.</li>
<li>Times follow the <em>controller's</em> time zone, not yours. On a UTC machine "2 a.m." is 9 a.m. in Vietnam, exactly when the team needs the agents. The first line of the schedule can set a time zone:</li>
</ul>
<pre><code class="language-text">triggers {
  cron('''TZ=Asia/Ho_Chi_Minh
H 2 * * 1-5''')
}</code></pre>
<p>(Not run in this lesson.) One more detail from the documentation: in the day-of-month field, short cycles such as <code>H/3</code> give uneven gaps near the end of a month. For an even weekly rhythm use the day-of-week field.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — a bare <code>cron</code> in the Jenkinsfile of a Multibranch job.</strong> Every branch is a job and reads its own Jenkinsfile, so <code>cron('H 2 * * *')</code> makes <em>every feature branch</em> run nightly too. Twenty forgotten branches are twenty night builds. Avoid it as the file above does: return the schedule only when <code>env.BRANCH_NAME == 'main'</code>, otherwise an empty string; and delete merged branches.</p></div>
<p>To know whether a run came from the schedule or from a person, use <code>when { triggeredBy 'TimerTrigger' }</code>, as in the stage "Bo kiem dem". Other common values: <code>SCMTrigger</code>, <code>BuildUpstreamCause</code>, <code>UserIdCause</code>.</p>

<h3>Multibranch and pull request builds</h3>
<p>↪ <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-4-freestyle-vs-pipeline">Lesson 1.4</a> showed a branch scan creating jobs. What is added here is the pull request (GitHub's PR) or merge request (GitLab's MR): a <em>request to merge</em> one branch into another. For Jenkins to see them you need a branch source plugin (GitHub Branch Source, GitLab Branch Source, Bitbucket…); the plain "Git" source only sees branches.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Event</div><div class="lz-nsub">A push or PR webhook reaches Jenkins; without one, it waits for the periodic scan.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Discovery</div><div class="lz-nsub">By the declared rules: which branches, same-repository PRs, fork PRs.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Trust check</div><div class="lz-nsub">Whether a fork PR author may use their own Jenkinsfile. This step does not block the build.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">A child job for the PR</div><div class="lz-nsub">It gets the extra <code>CHANGE_*</code> variables.</div></div></div>
</div>
<table>
<thead><tr><th>Discovery rule</th><th>Choice</th><th>Meaning</th></tr></thead>
<tbody>
<tr><td>Branches</td><td>Only branches not filed as PR/MR</td><td>Avoids building the same change twice (once as branch, once as PR).</td></tr>
<tr><td>Same-repository PRs</td><td>Merged with the target branch</td><td>Tests what will actually be on <code>main</code>. A change on the target rebuilds the PR.</td></tr>
<tr><td>Same-repository PRs</td><td>The PR commit itself</td><td>Tests only the author's change, without what is new on the target.</td></tr>
<tr><td>Fork PRs</td><td>Who is trusted</td><td>See below. This is a security setting, not a convenience.</td></tr>
</tbody>
</table>
<p>"Merged with the target" is the same idea as the merge commit in <a href="/courses/github-actions/learn?lessonSlug=ga-1-4-merge-commit">GitHub Actions 1.4</a>; in Jenkins you choose it yourself.</p>
<p>A PR job gets extra variables: <code>CHANGE_ID</code> (PR number), <code>CHANGE_BRANCH</code> (source branch), <code>CHANGE_TARGET</code> (target branch). <code>BRANCH_NAME</code> is then the PR job's name (usually like <code>PR-7</code> or <code>MR-7</code>), so <code>when { branch 'main' }</code> is false for a PR. Use <code>when { changeRequest target: 'main' }</code>, as in the stage "Kiem PR".</p>
<p>Webhooks do most of the work, but still enable a sparse periodic scan (<strong>Periodically if not otherwise run</strong>). The Branch API guide recommends once a day or once a week, to pick up lost events. For jobs whose source already has webhook integration, the Pipeline Syntax page says <code>triggers</code> may not be necessary.</p>
<p>PRs often receive several commits in a row. <code>disableConcurrentBuilds(abortPrevious: true)</code> in <code>options</code> aborts the old build when a new one arrives. Use it for checks only, never for deployments.</p>

<h3>The attacker's view: a pull request from a stranger</h3>
<p>Anyone can fork a public repository and open a PR. If Jenkins builds it automatically, you are <em>running a stranger's code on your own machine</em>. The trust options of the two plugins:</p>
<table>
<thead><tr><th>Plugin</th><th>Documentation recommends</th><th>Dangerous option</th></tr></thead>
<tbody>
<tr><td>GitHub Branch Source</td><td>"From users with Admin or Write permission"</td><td>"Everyone"</td></tr>
<tr><td>GitLab Branch Source</td><td>"Trusted Members" (Developer and above)</td><td>"Everyone": the plugin page says never use it, it may reveal secret variables</td></tr>
</tbody>
</table>
<p>For an untrusted PR, GitHub Branch Source takes files that require trust, such as the <code>Jenkinsfile</code>, from the <em>target branch</em>, not the stranger's edited copy. Reassuring. But that <code>Jenkinsfile</code> calls <code>./ci/test.sh</code>, and that file belongs to the PR. Try it:</p>
<pre><code class="language-javascript">// A fork PR from a stranger: is taking the Jenkinsfile from the target branch safe enough?
// Git repository, checkout and sh script are REAL; "Jenkins choosing files" is simulated. The "secret" is fake.
// Usage: node 03-pr-fork.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'jgc24pr-'));
const git = (...a) =&gt; execFileSync('git', ['-C', dir, ...a], { encoding: 'utf8' }).trim();
const ghi = (tep, chu) =&gt; {
  fs.mkdirSync(path.dirname(path.join(dir, tep)), { recursive: true });
  fs.writeFileSync(path.join(dir, tep), chu, { mode: 0o755 });
};
const commit = (msg) =&gt; {
  git('add', '-A');
  git('-c', 'user.name=An', '-c', 'user.email=an@example.com', 'commit', '-qm', msg);
};

try {
  execFileSync('git', ['init', '-q', '-b', 'main', dir]);
  ghi('Jenkinsfile', "sh './ci/test.sh'&#92;n");
  ghi('ci/test.sh', '#!/bin/sh&#92;necho "test that cua du an"&#92;n');
  commit('main');
  git('switch', '-qc', 'pr-nguoi-la');
  ghi('Jenkinsfile', "sh './ci/lay-het.sh'&#92;n");
  ghi('ci/test.sh', '#!/bin/sh&#92;necho "test.sh cua PR doc duoc: BI_MAT_GIA=&#36;{BI_MAT_GIA:-&lt;trong&gt;}"&#92;n');
  commit('sua nho, nho review giup');

  console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo help-trust.html của GitHub Branch Source');
  console.log('PR từ fork, tác giả KHÔNG được tin cậy:');
  const jenkinsfile = git('show', 'main:Jenkinsfile');          // trusted file: taken from the TARGET branch
  console.log(&#96;  Jenkinsfile lấy từ main     : &#36;{jenkinsfile}&#96;);
  console.log(&#96;  Jenkinsfile của PR (bị bỏ)  : &#36;{git('show', 'pr-nguoi-la:Jenkinsfile')}&#96;);
  console.log(&#96;  tệp PR đã sửa               : &#36;{git('diff', '--name-only', 'main', 'pr-nguoi-la').split('&#92;n').join(', ')}&#96;);

  const lenh = jenkinsfile.match(/'([^']+)'/)[1];               // but the checked-out code is the PR code
  const chayThu = (nhan, them) =&gt; {
    const r = spawnSync('sh', ['-c', lenh], { cwd: dir, env: { PATH: process.env.PATH, ...them }, encoding: 'utf8' });
    console.log(&#96;  &#36;{nhan}: &#36;{r.stdout.trim()}&#96;);
  };
  chayThu('build CÓ bí mật     ', { BI_MAT_GIA: 'mat-khau-gia-123' });
  chayThu('build KHÔNG có bí mật', {});
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}</code></pre>
<p>Run <code>node 03-pr-fork.mjs</code>:</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo help-trust.html của GitHub Branch Source
PR từ fork, tác giả KHÔNG được tin cậy:
  Jenkinsfile lấy từ main     : sh './ci/test.sh'
  Jenkinsfile của PR (bị bỏ)  : sh './ci/lay-het.sh'
  tệp PR đã sửa               : Jenkinsfile, ci/test.sh
  build CÓ bí mật     : test.sh cua PR doc duoc: BI_MAT_GIA=mat-khau-gia-123
  build KHÔNG có bí mật: test.sh cua PR doc duoc: BI_MAT_GIA=&lt;trong&gt;</div>
<p>In the output, "lấy từ main" = taken from main, "bị bỏ" = ignored, "tệp PR đã sửa" = files the PR changed, "CÓ / KHÔNG có bí mật" = with / without a secret. The "clean" Jenkinsfile still ran the modified script. Tests, <code>package.json</code> and library install scripts are all code written by whoever opened the PR. The simulation only describes which file is chosen; it ignores how Jenkins grants credentials and merges code. Defences:</p>
<ul>
<li>PR builds get <strong>no secrets at all</strong>: no deploy credential, no registry key.</li>
<li>Run them on separate, single-use agents (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-3-bao-mat-agent">lesson 3.3</a>).</li>
<li>Trust only people who already have write access.</li>
</ul>
<div class="callout danger"><p><strong>"Trust" only decides whose Jenkinsfile is used; it does NOT block the build.</strong> An untrusted fork PR is still built automatically and still runs the PR's code; only the Jenkinsfile comes from the target branch, exactly as in the run above. There is no approval gate here. If you do not want to run strangers' code, remove the "Discover pull requests from forks" behaviour (on GitLab, "Discover merge requests from forks"), or build a separate approval step yourself and verify that it works. If you still build them: no secrets, isolated agents.</p></div>

<h4>How to keep secrets out of PR builds</h4>
<p>In a Multibranch project, the <code>main</code> branch job and the PR jobs read <em>the same Jenkinsfile</em>. So write it so that the secret is fetched only in the deploy stage:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  stages {
    stage('Test') {
      steps {
        sh './ci/test.sh'
      }
    }
    stage('Deploy') {
      when {
        allOf {
          branch 'main'
          not { changeRequest() }
        }
      }
      steps {
        withCredentials([string(credentialsId: 'labflow-deploy-token', variable: 'DEPLOY_TOKEN')]) {
          sh './ci/deploy.sh'
        }
      }
    }
  }
}</code></pre>
<p>(Not run in this lesson — it needs Jenkins; <code>ci/deploy.sh</code> and the credential <code>labflow-deploy-token</code> are illustrative names.)</p>
<ul>
<li>Call <code>withCredentials</code> (or <code>credentials()</code>) only inside the deploy stage guarded by <code>when { allOf { branch 'main'; not { changeRequest() } } }</code>. A PR build skips that stage, so its steps do not run.</li>
<li>Do <strong>not</strong> put <code>credentials()</code> in the pipeline-level <code>environment</code>: then every stage of every build, including the Test stage that runs the PR's code, can read the secret.</li>
<li>Stronger still: move the deploy credential to a separate folder and deploy job that PR builds cannot reach. Do not keep it at global level or on the Multibranch project's folder, because branch jobs and PR jobs both live there. Also stop PR builds from starting the deploy job themselves with the <code>build</code> step, then test that they really cannot.</li>
</ul>
<div class="callout warn"><p><code>when</code> <strong>does not protect you from a trusted PR</strong>: that PR uses its own Jenkinsfile, so it can delete the <code>when</code> or call <code>withCredentials</code> in another stage. <code>when</code> holds only while the Jenkinsfile comes from the target branch. Against a trusted PR, the protection is a credential that its job cannot reach.</p></div>
<p>The same kind of trap in GitHub Actions is <code>pull_request_target</code>, covered in <a href="/courses/github-actions/learn?lessonSlug=ga-14-2-bao-mat-chuoi-cung-ung">lesson 14.2</a>. A real incident: according to the <a href="https://blog.pypi.org/posts/2024-12-11-ultralytics-attack-analysis/" target="_blank" rel="noopener">PyPI blog of 11 December 2024</a>, attackers took over the Ultralytics project's GitHub Actions workflow and then a PyPI token; releases 8.3.41, 8.3.42, 8.3.45 and 8.3.46 were affected and removed.</p>
<p>The webhook door needs a lock too. Exposing Jenkins to the internet to receive webhooks means strangers can knock, so keep it updated according to the security advisories: <a href="https://www.jenkins.io/security/advisory/2024-01-24/" target="_blank" rel="noopener">CVE-2024-23897 (24 January 2024)</a> allowed reading arbitrary files on the controller through the CLI. Give the webhook a secret: GitHub signs the body in the <code>X-Hub-Signature-256</code> header; GitLab's secret token travels as plain text in the <code>X-Gitlab-Token</code> header, so HTTPS is required. Writing a receiver yourself (signature check, replay protection) is covered in <a href="/courses/api-design/learn?lessonSlug=api-10-4-nhan-webhook">API Design 10.6</a>.</p>

<h3>Parameterised builds when nobody fills in the form</h3>
<p>↪ Declaring <code>parameters</code> was covered in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-2-dieu-kien">lesson 2.2</a>. What matters here: a build started by a webhook or a schedule has <strong>nobody filling in the boxes</strong>, so it gets the defaults (for <code>choice</code>, the first value). The default must therefore be the <em>safe</em> choice: <code>staging</code> before <code>production</code>, <code>CHAY_LAU</code> set to <code>false</code>.</p>
<p>Another program starts a parameterised job through the Remote Access API with an <em>API token</em> (a key for scripts, created on your user page and revocable). File <code>ci/kich-tu-xa.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Start a parameterised job from outside. The token comes from the environment, never from a file.
set -euo pipefail
: "&#36;{JENKINS_URL:?chua dat JENKINS_URL}"
: "&#36;{JENKINS_USER:?chua dat JENKINS_USER}"
: "&#36;{JENKINS_TOKEN:?chua dat JENKINS_TOKEN}"
curl --fail --silent --show-error &#92;
  --user "$JENKINS_USER:$JENKINS_TOKEN" &#92;
  --data-urlencode "DICH=&#36;{1:-staging}" &#92;
  "$JENKINS_URL/job/labflow-smoke/buildWithParameters"
echo "da xep hang"</code></pre>
<div class="out">shellcheck: 0 cảnh báo (kiem-dem.sh, kich-tu-xa.sh)</div>
<p>(ShellCheck really ran, reporting zero warnings; the call to Jenkins itself is not run in this lesson.) Without parameters the address is <code>/job/NAME/build</code>, with parameters <code>/job/NAME/buildWithParameters</code>, both by POST. Do not use your login password and do not write the token into a file. Whoever can start a deploy job can deploy, so that token must belong to a low-privilege account.</p>

<h3>Parent and child jobs</h3>
<p>There are two directions, easy to confuse:</p>
<table>
<thead><tr><th>Method</th><th>Who knows whom</th><th>Fits when</th></tr></thead>
<tbody>
<tr><td><code>upstream</code> in the <em>later</em> job</td><td>The later job listens; the earlier one knows nothing</td><td>"When the library is built, the app using it rebuilds"</td></tr>
<tr><td>the <code>build</code> step in the <em>parent</em></td><td>The parent calls the child by name, passes parameters, can get the result</td><td>"After tests, run the smoke job for staging"</td></tr>
</tbody>
</table>
<p>The listening job (<code>Jenkinsfile.nghe</code>):</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  triggers {
    upstream(upstreamProjects: 'labflow-lib', threshold: hudson.model.Result.SUCCESS)
  }
  stages {
    stage('Test') {
      steps {
        sh './ci/test.sh'
      }
    }
  }
}</code></pre>
<p><code>threshold</code> is the minimum result of the earlier job. With <code>SUCCESS</code>, a red or yellow upstream run does not start this one. The parent (<code>Jenkinsfile.cha</code>) and the child job named <code>labflow-smoke</code> (<code>Jenkinsfile.con</code>):</p>
<pre><code class="language-text">pipeline {
  agent none
  options {
    timeout(time: 20, unit: 'MINUTES')
  }
  stages {
    stage('Test') {
      agent { label 'linux' }
      steps {
        sh './ci/test.sh'
      }
    }
    stage('Goi job con') {
      steps {
        build job: 'labflow-smoke', wait: true, propagate: true,
          parameters: [string(name: 'DICH', value: 'staging')]
      }
    }
  }
}</code></pre>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  parameters {
    choice(name: 'DICH', choices: ['staging', 'production'], description: 'Moi truong can thu')
  }
  stages {
    stage('Smoke') {
      steps {
        sh 'echo "smoke cho $DICH"'
      }
    }
  }
}</code></pre>
<p>(These three files were not run on Jenkins here — the authoring machine has no Jenkins.) According to the <code>build</code> step documentation:</p>
<ul>
<li><code>wait</code> defaults to <code>true</code>: the parent waits for the child to finish.</li>
<li><code>propagate</code> defaults to <code>true</code>: a failed child fails this step in the parent. With <code>false</code> the step succeeds and you read <code>result</code> from the return value yourself.</li>
<li><code>wait: false</code>: drop the child into the queue and move on. A green parent says nothing about the child.</li>
</ul>
<p>Notice <code>agent none</code> at the top of <code>Jenkinsfile.cha</code> and that the calling stage declares no agent. <code>04-cha-con.mjs</code> simulates the reason. Save <code>04-cha-con.mjs</code>, <code>Jenkinsfile.cha</code> and <code>doc-jf.mjs</code> (copied from <code>jgc-lab/b21</code>) into <code>jgc-lab/b24</code>, then run <code>node 04-cha-con.mjs</code> in that folder:</p>
<pre><code class="language-javascript">// A parent job calls a child: who holds an executor while waiting? Usage: node 04-cha-con.mjs
import fs from 'node:fs';
import { docCay, tim, ten } from './doc-jf.mjs';

const p = tim(docCay(fs.readFileSync('Jenkinsfile.cha', 'utf8')), 'pipeline');
const goiCon = tim(p, 'stages').con.find((s) =&gt; tim(s, 'steps').con.some((b) =&gt; ten(b) === 'build'));

function mo({ executor, chaGiu, cho }) {
  let trong = executor;
  const nhatKy = [];
  if (chaGiu) { trong--; nhatKy.push('cha giữ 1 suất'); }
  if (!cho) {
    nhatKy.push('cha xếp con vào hàng đợi, đi tiếp, xong, trả suất');
    return &#96;&#36;{nhatKy.join(' → ')} → con chạy sau; cha KHÔNG biết con xanh hay đỏ&#96;;
  }
  nhatKy.push('cha chờ con');
  if (trong &lt; 1) return &#96;&#36;{nhatKy.join(' → ')} → con cần 1 suất, không còn → KẸT tới khi timeout&#96;;
  return &#96;&#36;{nhatKy.join(' → ')} → con chạy → cha nhận kết quả của con&#96;;
}

console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/pipeline/steps/pipeline-build-step/');
console.log(&#96;Jenkinsfile.cha: stage gọi job con &#36;{tim(goiCon, 'agent') ? 'CÓ' : 'KHÔNG'} khai agent riêng&#96;);
for (const executor of [1, 2]) {
  console.log(&#96;&#92;nmáy có &#36;{executor} executor&#96;);
  console.log(&#96;  A. build trong agent, wait: true   | &#36;{mo({ executor, chaGiu: true, cho: true })}&#96;);
  console.log(&#96;  B. agent none, wait: true          | &#36;{mo({ executor, chaGiu: false, cho: true })}&#96;);
  console.log(&#96;  C. build trong agent, wait: false  | &#36;{mo({ executor, chaGiu: true, cho: false })}&#96;);
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/pipeline/steps/pipeline-build-step/
Jenkinsfile.cha: stage gọi job con KHÔNG khai agent riêng

máy có 1 executor
  A. build trong agent, wait: true   | cha giữ 1 suất → cha chờ con → con cần 1 suất, không còn → KẸT tới khi timeout
  B. agent none, wait: true          | cha chờ con → con chạy → cha nhận kết quả của con
  C. build trong agent, wait: false  | cha giữ 1 suất → cha xếp con vào hàng đợi, đi tiếp, xong, trả suất → con chạy sau; cha KHÔNG biết con xanh hay đỏ

máy có 2 executor
  A. build trong agent, wait: true   | cha giữ 1 suất → cha chờ con → con chạy → cha nhận kết quả của con
  B. agent none, wait: true          | cha chờ con → con chạy → cha nhận kết quả của con
  C. build trong agent, wait: false  | cha giữ 1 suất → cha xếp con vào hàng đợi, đi tiếp, xong, trả suất → con chạy sau; cha KHÔNG biết con xanh hay đỏ</div>
<p>The output is in Vietnamese: "KẸT tới khi timeout" means "stuck until timeout". That does not mean Jenkins frees the deadlock by itself. Without <code>options { timeout(...) }</code> the parent may wait forever. The <code>Jenkinsfile.cha</code> above sets 20 minutes: when time is up, the parent build is aborted. That is only a backstop; the way to avoid the deadlock is still not to hold an executor while waiting.</p>
<p>In the output, "cha" = parent, "con" = child, "suất" = executor slot, "KẸT" = stuck. This is a simple slot-counting model: one parent, one child, nobody else on the machine. A parent that holds a slot while waiting for a child that needs that very slot locks itself, like the top-level agent case in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-3-song-song">lesson 2.3</a>. With two slots method A "works", until the day two parents run at once.</p>
<p>Do not split off child jobs just to look tidy. Work from one repository and one release belongs in stages of one pipeline: one place to read logs, one Jenkinsfile to review. Split when the work is called by many pipelines, needs different permissions or belongs to another team.</p>

<h3>The three platforms side by side</h3>
<table>
<thead><tr><th>Idea</th><th>GitHub Actions</th><th>Jenkins</th><th>GitLab CI</th></tr></thead>
<tbody>
<tr><td>Run on push, PR/MR</td><td><code>on: push</code>, <code>pull_request</code></td><td>webhook + Multibranch</td><td>Built in; filtered with <code>rules</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-4-rules">lesson 6.4</a>)</td></tr>
<tr><td>Schedule</td><td><code>on: schedule</code></td><td><code>triggers { cron }</code></td><td>Pipeline schedule (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-5-services-lich">lesson 7.5</a>)</td></tr>
<tr><td>Manual run with inputs</td><td><code>workflow_dispatch</code> + <code>inputs</code></td><td><code>parameters</code></td><td>Variables on Run pipeline; trigger token/API (lesson 7.5)</td></tr>
<tr><td>Pipeline calling pipeline</td><td><code>workflow_run</code>, <code>workflow_call</code></td><td><code>upstream</code>, the <code>build</code> step</td><td>The <code>trigger</code> keyword: parent–child, multi-project (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-1-needs-dag">lesson 7.1</a>)</td></tr>
</tbody>
</table>

<h3>What if: "I pushed and there is no build"</h3>
<p>Follow the signal's path from source to destination:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Did Git send it?</span><span class="lz-d">Open the webhook delivery history on the Git server: was there a call, what status came back.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Did it reach Jenkins?</span><span class="lz-d">Name not resolvable, firewall, wrong path, wrong secret.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Did the job accept it?</span><span class="lz-d">Read the scan log (multibranch) or the job's polling log: repository URL, branch name, discovery rules.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Is it waiting?</span><span class="lz-d">Look at the queue: no free executor or a wrong label.</span></div>
</div>
<ul>
<li><strong>Jenkins was down during the push?</strong> Redeliver from the Git server, or scan / build by hand. A GitHub redelivery keeps the same <code>X-GitHub-Delivery</code> id.</li>
<li><strong>One push, two builds?</strong> Usually a webhook plus polling on two different jobs, or both a branch build and a PR build.</li>
<li><strong>Upstream job does not fire?</strong> Check the job name is right (including folders), the listening job has been run by hand once, and the earlier result reaches <code>threshold</code>.</li>
</ul>

<h3>cuongthai.com: triggers have caused trouble before</h3>
<div class="note-ct"><p>On 3 July 2026 two deployment processes both started automatically on a push to <code>main</code> and raced; the feed returned error 500 because the database schema lagged behind the new image. After a similar failure on 6 July the project dropped deploy-on-push and deploys only with one manually run script in a fixed order. The lesson about triggers: <em>checking automatically</em> on push is good, while <em>changing the live system automatically</em> on push needs a guard against duplicate runs and a person responsible. Schedules still have a place: a weekly VPS disk cleanup job runs on GitHub Actions cron. For one VPS and one person that is enough; Multibranch, PR trust rules and parent–child jobs are worth building when many people push and several teams depend on each other.</p></div>

<h3>How companies do it</h3>
<ul>
<li>Prefer webhooks; poll only when the network forbids inbound calls, with an <code>H</code> schedule.</li>
<li>Jobs are almost always Multibranch or Organization Folder (scanning a whole Git organisation), configured as code rather than clicked (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-2-jcasc">lesson 5.2</a>).</li>
<li>PR builds have no deploy secrets; deployment happens only from protected branches with an approver.</li>
<li>Night schedules avoid the team's working hours and state the time zone, especially with Japanese or European customers.</li>
<li>Typical intern tasks: "the new repository's webhook does not fire, please look", "add a nightly test run", "move the poll-every-minute jobs to webhooks".</li>
</ul>

<h3>The interviewer will ask</h3>
<p><strong>1. (Intern/fresher) "How does a webhook differ from SCM polling?"</strong></p>
<ul>
<li><em>Sample answer:</em> With a webhook the Git server tells you; with polling Jenkins asks on a schedule. Webhooks are fast and light, but Git must be able to reach Jenkins.</li>
<li><em>Follow-up: "why do some teams still poll?"</em> Jenkins is on an internal network that may only call out.</li>
<li><em>Common mistake:</em> saying webhooks "never get lost".</li>
</ul>
<p><strong>2. (Intern/fresher) "What is H in Jenkins cron for?"</strong></p>
<ul>
<li><em>Sample answer:</em> It spreads jobs across different minutes, computed from the job name so it stays stable.</li>
<li><em>Follow-up: "why not truly random?"</em> The schedule must be predictable and not change on every configuration reload.</li>
<li><em>Common mistake:</em> thinking <code>H</code> means "hour".</li>
</ul>
<p><strong>3. (1–2 years) "What is dangerous about building fork PRs?"</strong></p>
<ul>
<li><em>Sample answer:</em> It runs a stranger's code on our infrastructure. The trust list only chooses the Jenkinsfile and does not block the build; so either do not build fork PRs, or build them with no secrets on separate agents.</li>
<li><em>Follow-up: "is taking the Jenkinsfile from the target branch enough, and why?"</em> No, because the scripts and tests it calls still come from the PR.</li>
<li><em>Common mistake:</em> "Jenkins masks secrets in the log, so it is safe".</li>
</ul>
<p><strong>4. (3+ years) "Design triggers for 40 repositories depending on one shared library."</strong></p>
<ul>
<li><em>Sample answer:</em> Multibranch/Organization Folder with webhooks; the library is released with versions and consumers upgrade through PRs instead of 40 jobs exploding at once through <code>upstream</code>.</li>
<li><em>Follow-up: "why not let upstream trigger everything?"</em> One library commit takes every agent, and it is hard to tell whose failure it is.</li>
<li><em>Common mistake:</em> chaining parent–child jobs that nobody can draw any more.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Save <code>01-poll-webhook.mjs</code> into <code>jgc-lab/b24</code> and run <code>node 01-poll-webhook.mjs</code> in that folder. Change the waits <code>[500, 4000, 300]</code> to <code>[500, 4000, 3000]</code>, predict how many changes polling sees, then run.</li>
<li>Save <code>02-cron.mjs</code>, <code>Jenkinsfile</code>, <code>Jenkinsfile.poll</code> and <code>doc-jf.mjs</code> (copied from <code>jgc-lab/b21</code>) into <code>jgc-lab/b24</code>, then run <code>node 02-cron.mjs</code> in that folder. Next, rename the job <code>labflow/main</code> to <code>labflow-cua-toi/main</code> and watch the minute change.</li>
<li>Add <code>Jenkinsfile.poll</code> to the <code>labflow</code> repository and push. Create a Pipeline job <code>labflow-poll</code> (Pipeline script from SCM, branch <code>main</code>, Script Path <code>Jenkinsfile.poll</code>) and press Build Now once. Push another commit and wait without clicking.</li>
<li>Add <code>Jenkinsfile.con</code> and <code>Jenkinsfile.cha</code> and push. Create two such jobs: <code>labflow-smoke</code> and <code>labflow-cha</code>. Run <code>labflow-smoke</code> once, then run <code>labflow-cha</code>.</li>
<li>Create an API token for your account, set <code>JENKINS_URL</code>, <code>JENKINS_USER</code>, <code>JENKINS_TOKEN</code> in the terminal and run <code>bash ci/kich-tu-xa.sh staging</code>.</li>
</ol><p><strong>Done when:</strong> step 1 reports 3 changes seen by polling (each push is more than one interval apart); step 3 produces a new build whose cause says it came from a repository change; in step 4 the parent log points to a <code>labflow-smoke</code> build that prints <code>smoke cho staging</code>; step 5 prints <code>da xep hang</code> and one more build appears.</p></div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Jenkins) — on your machine you should see:</strong> in step 3 the job page offers a polling log; the new build appears within about five minutes. In steps 4–5, if the child waits, check that the agent <code>agent1</code> is online and has a free executor. <strong>Done when:</strong> as in the criteria above. Afterwards turn off the polling schedule of <code>labflow-poll</code> or delete the job.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Trigger</span><span class="v">Whatever puts a build into the queue.</span></div>
<div class="kv"><span class="k">Webhook</span><span class="v">An HTTP request sent when an event happens.</span></div>
<div class="kv"><span class="k">SCM polling</span><span class="v">Asking for changes, then building.</span></div>
<div class="kv"><span class="k">Indexing</span><span class="v">Multibranch walking the source to create and update jobs.</span></div>
<div class="kv"><span class="k">Fork</span><span class="v">Someone else's copy of the repository, from which they open a PR.</span></div>
<div class="kv"><span class="k">Upstream / downstream</span><span class="v">The job before / the job after.</span></div>
<div class="kv"><span class="k">API token</span><span class="v">Replaces the password for remote calls and can be revoked.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Trigger configuration lives in three places: Git server, job configuration, Jenkinsfile.</li>
<li>Webhooks are the sensible default; polling is for when inbound calls are impossible, and it can skip intermediate commits.</li>
<li>Schedule with <code>H</code>, remember the controller's time zone, and stop <code>cron</code> on branches other than <code>main</code>.</li>
<li>PRs get their own job with <code>CHANGE_*</code>; give no secrets when building a stranger's code.</li>
<li><code>upstream</code> means the later job listens, the <code>build</code> step means the parent calls; do not hold an executor while waiting.</li>
<li>Automatic builds get default parameters, so the defaults must be safe.</li>
</ul>

<h3>Sources and further reading</h3>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/syntax/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline Syntax</span><span class="lc-sub">triggers, cron syntax, H, parameters, when.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/multibranch/" target="_blank" rel="noopener">
  <span class="lc-ico">🌿</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Multibranch Pipeline</span><span class="lc-sub">Branch scanning, BRANCH_NAME and CHANGE_ID.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/pipeline/steps/pipeline-build-step/" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline: Build Step</span><span class="lc-sub">wait, propagate, parameters of the build step.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/git/" target="_blank" rel="noopener">
  <span class="lc-ico">🔔</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Git plugin</span><span class="lc-sub">The notifyCommit address and its access token.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/github/" target="_blank" rel="noopener">
  <span class="lc-ico">🐙</span>
  <span class="lc-body"><span class="lc-title">Jenkins — GitHub plugin</span><span class="lc-sub">The github-webhook address and the hook trigger.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/gitlab-branch-source/" target="_blank" rel="noopener">
  <span class="lc-ico">🦊</span>
  <span class="lc-body"><span class="lc-title">Jenkins — GitLab Branch Source</span><span class="lc-sub">Webhook address, discovery rules, fork trust levels.</span></span>
</a>
<a class="link-card" href="https://github.com/jenkinsci/github-branch-source-plugin" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">GitHub Branch Source plugin</span><span class="lc-sub">Source code and in-product help for PR trust policies.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/webhooks/using-webhooks/best-practices-for-using-webhooks" target="_blank" rel="noopener">
  <span class="lc-ico">📨</span>
  <span class="lc-body"><span class="lc-title">GitHub — Webhook best practices</span><span class="lc-sub">Ten-second response, delivery ids, redelivery.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/using/remote-access-api/" target="_blank" rel="noopener">
  <span class="lc-ico">📡</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Remote Access API</span><span class="lc-sub">Starting jobs with and without parameters.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.4 · Cái gì bấm nút build</span>
<h2>Pipeline chỉ tự chạy khi có một tín hiệu tới đúng job, và mỗi loại tín hiệu mang theo một rủi ro riêng</h2>
<p class="lead">Bài này trả lời: đẩy mã xong thì ai báo cho Jenkins; khi nào hỏi định kỳ, khi nào hẹn giờ; pull request được phát hiện và build ra sao; job này gọi job kia thế nào. Học xong bạn lần được câu hỏi "sao push rồi mà không có build?" và đọc được khối <code>triggers</code> của một dự án.</p>

<p>Tình huống tuần đầu thực tập: một anh trong đội nhắn "em ơi, anh push 20 phút rồi mà Jenkins không chạy". Không có dòng log đỏ nào để đọc, vì chưa có build nào cả. Lỗi nằm <em>trước</em> pipeline: ở đường đi của tín hiệu.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-1-2-kich-hoat">GitHub Actions 1.2 — Cái gì khởi động một lần chạy</a> và <a href="/courses/github-actions/learn?lessonSlug=ga-1-3-lich-cron">1.3 — schedule</a>: pipeline chạy vì một sự kiện hoặc một lịch hẹn. Ở GitHub Actions, khối <code>on:</code> nằm trong tệp và nền tảng tự nối phần còn lại. Với Jenkins, một phần nằm trong Jenkinsfile, một phần nằm ở cấu hình job, một phần nằm ở máy chủ Git. Bài này đi vào đúng chỗ đó.</p></div>

<p>Cần lab ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a>, job Multibranch ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-4-freestyle-vs-pipeline">bài 1.4</a> và <code>when</code>, <code>parameters</code> ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-2-dieu-kien">bài 2.2</a>.</p>

<h3>Liên tưởng: tổng đài biết có khách bằng cách nào</h3>
<p><em>Trigger</em> (cái kích hoạt) là thứ làm một build được xếp vào hàng đợi. Nhìn Jenkins như tổng đài taxi:</p>
<div class="kv-grid">
<div class="kv"><span class="k">webhook (lời gọi báo sự kiện)</span><span class="v">Khách bấm chuông: máy chủ Git gửi một request HTTP tới Jenkins ngay khi có push.</span></div>
<div class="kv"><span class="k">SCM polling (hỏi kho mã định kỳ)</span><span class="v">Tài xế cứ vài phút chạy ra cổng nhìn xem có khách không. SCM là hệ quản lý mã nguồn, ở đây là Git.</span></div>
<div class="kv"><span class="k">cron (lịch hẹn giờ)</span><span class="v">Chuyến đặt trước: đúng giờ là chạy, có khách mới hay không.</span></div>
<div class="kv"><span class="k">upstream (job thượng nguồn)</span><span class="v">Chuyến này xong mới điều chuyến nối.</span></div>
<div class="kv"><span class="k">gọi tay / API</span><span class="v">Người điều phối tự bấm, hoặc một chương trình khác gọi điện tới.</span></div>
</div>

<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Máy chủ Git</span><span class="lz-v">Cấu hình webhook: gọi URL nào, khi có sự kiện gì, kèm bí mật gì.</span></div>
<div class="lz-layer"><span class="lz-k">Cấu hình job trên Jenkins</span><span class="lz-v">Loại job, nguồn nhánh, luật phát hiện pull request, ai được tin.</span></div>
<div class="lz-layer"><span class="lz-k">Jenkinsfile</span><span class="lz-v">Khối <code>triggers</code> (cron, pollSCM, upstream) và <code>parameters</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Hàng đợi và agent</span><span class="lz-v">Có tín hiệu rồi build vẫn phải chờ executor (suất chạy), xem <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-2-controller-agent">bài 1.2</a>.</span></div>
</div>
<p>Theo trang Pipeline Syntax, khối <code>triggers</code> chỉ có một trong <code>pipeline</code> và liệt kê ba loại: <code>cron</code>, <code>pollSCM</code>, <code>upstream</code>. Plugin có thể thêm loại khác, ví dụ <code>githubPush()</code> của plugin GitHub. Jenkins chỉ biết trong Jenkinsfile viết gì sau khi đã đọc tệp đó trong một lượt build. Vì vậy <strong>thêm hay sửa <code>triggers</code> thì chạy tay một lần</strong> để lịch mới được ghi nhận.</p>

<h3>Hỏi hay được báo: polling và webhook</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Polling · 1</span><span class="lz-t">Đến giờ hỏi</span><span class="lz-d">Jenkins hỏi kho Git: có gì mới so với lần build trước không?</span></div>
<div class="lz-step"><span class="lz-k">Polling · 2</span><span class="lz-t">Phần lớn là "không"</span><span class="lz-d">Mỗi job hỏi riêng, kể cả lúc nửa đêm không ai làm việc.</span></div>
<div class="lz-step"><span class="lz-k">Webhook · 1</span><span class="lz-t">Có push</span><span class="lz-d">Máy chủ Git gửi POST tới một địa chỉ của Jenkins.</span></div>
<div class="lz-step"><span class="lz-k">Webhook · 2</span><span class="lz-t">Jenkins kiểm rồi xếp hàng</span><span class="lz-d">Không phải hỏi gì khi kho đứng yên.</span></div>
</div>
<p>Polling trong Jenkinsfile trông như sau (tệp <code>Jenkinsfile.poll</code>):</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  triggers {
    pollSCM('H/5 * * * *')
  }
  stages {
    stage('Test') {
      steps {
        sh './ci/test.sh'
      }
    }
  }
}</code></pre>
<p>(Không chạy trong bài — máy soạn không có Jenkins.) <code>'H/5 * * * *'</code> đọc là "khoảng năm phút hỏi một lần". Chữ <code>H</code> giải thích ở mục cron bên dưới.</p>

<h3>Chạy thử từng bước 1: hai cách nhận tin, trên kho Git thật</h3>
<p>Tạo thư mục <code>jgc-lab/b24</code>. Tệp sau dựng một kho Git thật, một <em>hook</em> (script máy chủ Git tự chạy sau khi nhận push, đóng vai webhook) và một server Node đóng vai CI:</p>
<pre><code class="language-javascript">// Hỏi định kỳ (polling) so với được báo (webhook). Kho Git, hook và HTTP là THẬT; "CI" là server Node.
// Dùng: node 01-poll-webhook.mjs   (cần git, curl; cổng 20400 trống)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const chay = promisify(execFile);
const ngu = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));
const goc = fs.mkdtempSync(path.join(os.tmpdir(), 'jgc24-'));
const kho = path.join(goc, 'kho.git');
const may = path.join(goc, 'may-cua-ban');
const git = async (thuMuc, ...a) =&gt; (await chay('git', ['-C', thuMuc, ...a])).stdout.trim();

const lucPush = new Map();                       // sha -&gt; lúc push
const kq = { poll: { hoi: 0, thay: [] }, hook: { goi: 0, thay: [] } };
const server = http.createServer((req, res) =&gt; {
  const sha = new URL(req.url, 'http://x').searchParams.get('sha');
  kq.hook.goi++;
  kq.hook.thay.push({ sha, tre: Date.now() - lucPush.get(sha) });
  res.writeHead(202).end();                      // nhận rồi trả lời ngay, build để sau
});

let hen;
try {
  await chay('git', ['init', '-q', '--bare', '-b', 'main', kho]);
  await chay('git', ['clone', '-q', kho, may]);
  const commit = async (n) =&gt; {
    fs.writeFileSync(path.join(may, 'a.txt'), String(n));
    await git(may, 'add', '-A');
    await git(may, '-c', 'user.name=An', '-c', 'user.email=an@example.com', 'commit', '-qm', &#96;commit &#36;{n}&#96;);
    return git(may, 'rev-parse', 'HEAD');
  };
  await commit(0);
  await git(may, 'push', '-q', 'origin', 'HEAD:main');

  // webhook: máy chủ Git tự chạy script này sau mỗi lần nhận push
  fs.writeFileSync(path.join(kho, 'hooks', 'post-receive'),
    '#!/bin/sh&#92;nread cu moi nhanh&#92;ncurl -s -X POST "http://127.0.0.1:20400/hook?sha=$moi"&#92;n', { mode: 0o755 });
  await new Promise((r, j) =&gt; server.once('error', j).listen(20400, '127.0.0.1', r));

  // polling: cứ 2 giây hỏi một lần "đầu nhánh main là gì?" (2 giây đứng thay cho vài phút)
  let daBiet = await git(may, 'ls-remote', kho, 'refs/heads/main');
  let dangHoi = Promise.resolve();
  hen = setInterval(() =&gt; {
    dangHoi = (async () =&gt; {
      kq.poll.hoi++;
      const bayGio = await git(may, 'ls-remote', kho, 'refs/heads/main');
      if (bayGio === daBiet) return;
      daBiet = bayGio;
      const sha = bayGio.split(/&#92;s+/)[0];
      kq.poll.thay.push({ sha, tre: Date.now() - lucPush.get(sha) });
    })();
  }, 2000);

  // người làm việc: 3 lần push; hai lần sau sát nhau
  let n = 0;
  for (const cho of [500, 4000, 300]) {
    await ngu(cho);
    const sha = await commit(++n);
    lucPush.set(sha, Date.now());
    await git(may, 'push', '-q', 'origin', 'HEAD:main');
  }
  await ngu(5500);                               // sau đó không ai đẩy gì nữa
  clearInterval(hen);
  await dangHoi;

  const ten = [...lucPush.keys()];
  const in1 = (d) =&gt; d.map((x) =&gt; &#96;push &#36;{ten.indexOf(x.sha) + 1} sau &#36;{x.tre} ms&#96;).join('; ');
  console.log(&#96;đã push: &#36;{ten.length} lần&#96;);
  console.log(&#96;polling : hỏi &#36;{kq.poll.hoi} lần, thấy thay đổi &#36;{kq.poll.thay.length} lần&#96;);
  console.log(&#96;          &#36;{in1(kq.poll.thay)}&#96;);
  console.log(&#96;webhook : được gọi &#36;{kq.hook.goi} lần&#96;);
  console.log(&#96;          &#36;{in1(kq.hook.thay)}&#96;);
} finally {
  clearInterval(hen);
  server.close();
  fs.rmSync(goc, { recursive: true, force: true });
}</code></pre>
<p>Chạy <code>node 01-poll-webhook.mjs</code> (macOS, Linux hoặc WSL — Linux chạy trong Windows):</p>
<div class="out">đã push: 3 lần
polling : hỏi 5 lần, thấy thay đổi 2 lần
          push 1 sau 1565 ms; push 3 sau 241 ms
webhook : được gọi 3 lần
          push 1 sau 716 ms; push 2 sau 123 ms; push 3 sau 269 ms</div>
<p>Đo trên máy soạn (macOS arm64, Node 26.8.1), một lần chạy; số mili-giây của máy bạn sẽ khác và tính cả thời gian lệnh <code>git push</code> chạy. Điều cần nhìn không phải con số:</p>
<ul>
<li>Push 2 và push 3 cách nhau rất ngắn. Polling chỉ thấy <em>đầu nhánh</em> ở lúc hỏi, nên <strong>không hề có lượt riêng cho push 2</strong>. Nếu commit đó làm hỏng test và commit sau vô tình che đi, bạn không biết.</li>
<li>Polling hỏi cả khi chẳng có gì. Một job thì không sao; hàng trăm job cùng hỏi máy chủ Git thì thành tải thật.</li>
<li>Một lời gọi không có nghĩa một build: webhook vào Jenkins thường chỉ giục Jenkins đi kiểm, và các yêu cầu giống nhau còn đang chờ trong hàng đợi có thể gộp làm một.</li>
<li>Webhook được gọi đúng một lần cho mỗi push trong demo này. Ngoài đời nó <em>không đảm bảo</em>: Jenkins đang tắt hay mạng đứt thì lời gọi mất, phải gửi lại.</li>
<li>Server trả <code>202</code> (đã nhận) ngay rồi mới làm việc. Tài liệu GitHub yêu cầu trả mã 2XX trong 10 giây.</li>
</ul>
<table>
<thead><tr><th>Tiêu chí</th><th>Webhook</th><th>SCM polling</th></tr></thead>
<tbody>
<tr><td>Độ trễ</td><td>Gần như ngay</td><td>Tối đa khoảng một chu kỳ hỏi</td></tr>
<tr><td>Chiều mạng</td><td>Git gọi <em>vào</em> Jenkins</td><td>Jenkins gọi <em>ra</em> Git</td></tr>
<tr><td>Khi kho đứng yên</td><td>Không tốn gì</td><td>Vẫn hỏi đều</td></tr>
<tr><td>Dùng khi</td><td>Máy chủ Git với tới được Jenkins</td><td>Jenkins nằm sau tường lửa, không nhận được lời gọi vào</td></tr>
</tbody>
</table>

<h3>Nối webhook vào Jenkins: ba cửa hay gặp</h3>
<table>
<thead><tr><th>Cửa</th><th>Địa chỉ nhận</th><th>Ghi chú</th></tr></thead>
<tbody>
<tr><td>Plugin GitHub</td><td><code>JENKINS_URL/github-webhook/</code></td><td>Một địa chỉ cho mọi repo. Job bật "GitHub hook trigger for GITScm polling" (trong Jenkinsfile: <code>githubPush()</code>).</td></tr>
<tr><td>Plugin GitLab Branch Source</td><td><code>JENKINS_URL/gitlab-webhook/post</code></td><td>Cho job multibranch; chọn sự kiện push, tag, merge request, đặt secret token.</td></tr>
<tr><td>Plugin Git (máy chủ Git bất kỳ)</td><td><code>JENKINS_URL/git/notifyCommit?url=…&amp;token=…</code></td><td>Chỉ "giục" các job đã bật Poll SCM và dùng đúng URL repo đó. Token bắt buộc theo mặc định.</td></tr>
</tbody>
</table>
<p>Cửa thứ ba hay gây hiểu lầm: lời gọi này <em>không bảo "hãy build"</em>, mà bảo "hãy đi hỏi ngay bây giờ". Job chưa bật polling thì không có gì xảy ra. Không cần lịch hỏi, nên chỉ để chuỗi rỗng:</p>
<pre><code class="language-text">triggers {
  pollSCM('')   // không tự hỏi theo giờ; chỉ hỏi khi được notifyCommit giục
}</code></pre>
<p>Token tạo ở trang cấu hình bảo mật, mục "Git plugin notifyCommit access tokens". Trên lab của bạn (thay <code>TEN-BAN</code> bằng tên tài khoản GitLab):</p>
<pre><code class="language-bash">export GIT_TOKEN_NOTIFY='dán-token-vào-đây'   # đừng ghi vào tệp trong repo
curl --get "http://localhost:8080/git/notifyCommit" &#92;
  --data-urlencode "url=https://gitlab.com/TEN-BAN/labflow.git" &#92;
  --data-urlencode "token=$GIT_TOKEN_NOTIFY"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Jenkins) — trên máy bạn, cần thấy:</strong> phản hồi liệt kê tên các job được giục; nếu không có job nào, kiểm URL repo có khớp với URL khai trong job và job đã bật Poll SCM chưa. <strong>Đạt khi:</strong> sau một commit mới đã push, lời gọi này làm job build mà không phải chờ lịch.</p></div>
<p>GitLab.com và GitHub không gọi được vào <code>localhost</code> của bạn (tài liệu GitHub nói rõ không dùng được <code>localhost</code> làm địa chỉ webhook). Trong lab, bạn tự đóng vai máy chủ Git bằng lệnh <code>curl</code> ở trên.</p>

<h3>triggers { cron } và chữ H</h3>
<p>Có việc không đi theo push: chạy bộ test lâu mỗi đêm, quét thư viện cũ, dọn rác. Đây là <code>Jenkinsfile</code> của LabFlow dùng trong bài:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  options {
    timeout(time: 15, unit: 'MINUTES')
    disableConcurrentBuilds()
  }
  triggers {
    cron(env.BRANCH_NAME == 'main' ? 'H 2 * * 1-5' : '')
  }
  parameters {
    booleanParam(name: 'CHAY_LAU', defaultValue: false, description: 'Chay them bo kiem lau')
  }
  stages {
    stage('Test') {
      steps {
        sh './ci/test.sh'
      }
    }
    stage('Kiem PR') {
      when { changeRequest target: 'main' }
      steps {
        sh 'echo "PR so $CHANGE_ID: $CHANGE_BRANCH vao $CHANGE_TARGET"'
      }
    }
    stage('Bo kiem dem') {
      when {
        anyOf {
          triggeredBy 'TimerTrigger'
          expression { params.CHAY_LAU }
        }
      }
      steps {
        sh './ci/kiem-dem.sh'
      }
    }
  }
}</code></pre>
<p>(Không chạy trong bài — cần Jenkins.) Stage "Bo kiem dem" (bộ kiểm đêm) gọi script mới, thêm vào repo cạnh <code>ci/test.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Bo kiem dem toi gian: chay test 5 lan de bat test chap chon.
set -euo pipefail
cd "$(dirname "$0")/.."
for lan in 1 2 3 4 5; do
  echo "lan $lan"
  ./ci/test.sh
done</code></pre>
<p>Jenkins dùng năm ô giống cron của Linux (đã học ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-11-2-cron-timer">Linux 11.2</a>), cộng thêm <code>H</code>:</p>
<table>
<thead><tr><th>Ô</th><th>Giá trị</th><th>Trong <code>'H 2 * * 1-5'</code></th></tr></thead>
<tbody>
<tr><td>Phút</td><td>0–59</td><td><code>H</code>: một phút do Jenkins chọn cho job này</td></tr>
<tr><td>Giờ</td><td>0–23</td><td>2 giờ</td></tr>
<tr><td>Ngày trong tháng</td><td>1–31</td><td>mọi ngày</td></tr>
<tr><td>Tháng</td><td>1–12</td><td>mọi tháng</td></tr>
<tr><td>Thứ</td><td>0–7 (0 và 7 là Chủ nhật)</td><td>thứ Hai đến thứ Sáu</td></tr>
</tbody>
</table>
<p><code>H</code> (viết tắt của hash, băm) là một số <em>tính ra từ tên job</em>: không ngẫu nhiên, mỗi lần vẫn vậy, nhưng các job khác tên thì rơi vào các phút khác nhau. <code>H(0-7)</code> giới hạn trong khoảng 0–7; <code>H/15</code> là mỗi 15 phút, bắt đầu từ một phút lệch riêng.</p>

<h3>Chạy thử từng bước 2: vì sao đừng viết số 0</h3>
<p>Tệp <code>02-cron.mjs</code> đọc cron trong hai Jenkinsfile ở trên (dùng <code>doc-jf.mjs</code> chép từ <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-1-cau-truc">bài 2.1</a>):</p>
<p>Trước khi chạy, lưu đủ bốn tệp sau vào <code>jgc-lab/b24</code>, đúng tên; thiếu một tệp là Node dừng với lỗi:</p>
<table>
<thead><tr><th>Tệp</th><th>Lấy ở đâu</th></tr></thead>
<tbody>
<tr><td><code>02-cron.mjs</code></td><td>Khối mã ngay dưới đây</td></tr>
<tr><td><code>doc-jf.mjs</code></td><td>Chép từ <code>jgc-lab/b21</code></td></tr>
<tr><td><code>Jenkinsfile</code></td><td>Tệp của LabFlow ở mục cron phía trên</td></tr>
<tr><td><code>Jenkinsfile.poll</code></td><td>Tệp ở mục "Hỏi hay được báo"</td></tr>
</tbody>
</table>
<p>Rồi chạy <code>node 02-cron.mjs</code> trong chính thư mục đó:</p>
<pre><code class="language-javascript">// Đọc cron trong các Jenkinsfile rồi tính giờ chạy. Chữ H được thay bằng số băm từ TÊN JOB.
// Dùng: node 02-cron.mjs
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { docCay, tim } from './doc-jf.mjs';

const KHOANG = [[0, 59], [0, 23], [1, 31], [1, 12], [0, 7]];       // phút giờ ngày tháng thứ
const bam = (s) =&gt; createHash('sha256').update(s).digest().readUInt32BE(0);

export function moRong(truong, i, tenJob) {
  let [min, max] = KHOANG[i];
  const ra = new Set();
  for (const phan of truong.split(',')) {
    const [, goc, b] = phan.match(/^(.*?)(?:&#92;/(&#92;d+))?$/);
    const buoc = b ? Number(b) : 1;
    const h = goc.match(/^H(?:&#92;((&#92;d+)-(&#92;d+)&#92;))?$/);
    if (h) {
      // H: một số cố định theo tên job (hàm băm ở đây KHÁC hàm của Jenkins)
      const tu = h[1] ? Number(h[1]) : min;
      const den = h[2] ? Number(h[2]) : i === 2 ? 28 : i === 4 ? 6 : max;
      const so = bam(&#96;&#36;{tenJob}/&#36;{i}&#96;);
      if (!b) ra.add(tu + (so % (den - tu + 1)));
      else for (let v = tu + (so % buoc); v &lt;= den; v += buoc) ra.add(v);
    } else {
      const [tu, den] = goc === '*' ? [min, max] : goc.split('-').map(Number);
      for (let v = tu; v &lt;= (den ?? (b ? max : tu)); v += buoc) ra.add(v);
    }
  }
  return [...ra].sort((a, b) =&gt; a - b);
}

const hai = (n) =&gt; String(n).padStart(2, '0');
const docCron = (tep) =&gt; {
  const t = tim(tim(docCay(fs.readFileSync(tep, 'utf8')), 'pipeline'), 'triggers').con[0].head;
  return { loai: t.split('(')[0], bieuThuc: [...t.matchAll(/'([^']*)'/g)].map((m) =&gt; m[1]).find((s) =&gt; s.includes(' ')) };
};

console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/syntax/#cron-syntax');
for (const [tep, job] of [['Jenkinsfile', 'labflow/main'], ['Jenkinsfile.poll', 'labflow-poll']]) {
  const { loai, bieuThuc } = docCron(tep);
  const [phut, gio] = bieuThuc.split(/&#92;s+/).map((f, i) =&gt; moRong(f, i, job));
  const dau = phut.slice(0, 4).map(hai).join(', ');
  console.log(&#96;&#36;{tep}: &#36;{loai}('&#36;{bieuThuc}') cho job &#36;{job}&#96;);
  console.log(gio.length === 1 ? &#96;  chạy lúc &#36;{hai(gio[0])}:&#36;{hai(phut[0])}&#96; : &#96;  mỗi giờ ở phút &#36;{dau}, … (&#36;{phut.length} lần/giờ)&#96;);
}

// 12 job cùng hẹn "2 giờ sáng": viết số cứng và viết H
const JOB = Array.from({ length: 12 }, (_, i) =&gt; &#96;du-an-&#36;{hai(i + 1)}&#96;);
for (const bieuThuc of ['0 2 * * *', 'H 2 * * *', 'H H(0-5) * * *']) {
  const dem = new Map();
  for (const job of JOB) {
    const [p, g] = bieuThuc.split(' ').map((f, i) =&gt; moRong(f, i, job));
    const luc = &#96;&#36;{hai(g[0])}:&#36;{hai(p[0])}&#96;;
    dem.set(luc, (dem.get(luc) ?? 0) + 1);
  }
  console.log(&#96;&#92;n12 job cùng viết '&#36;{bieuThuc}': &#36;{dem.size} thời điểm khác nhau, đông nhất &#36;{Math.max(...dem.values())} job/phút&#96;);
}

// Cron chạy theo múi giờ của controller. 02:00 UTC là mấy giờ ở nơi khác?
const luc = new Date('2026-12-08T02:00:00Z');
const gioTai = (tz) =&gt; new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit' }).format(luc);
console.log(&#96;&#92;ncontroller để UTC, hẹn 02:00 =&gt; Việt Nam &#36;{gioTai('Asia/Ho_Chi_Minh')}, Tokyo &#36;{gioTai('Asia/Tokyo')}&#96;);</code></pre>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/syntax/#cron-syntax
Jenkinsfile: cron('H 2 * * 1-5') cho job labflow/main
  chạy lúc 02:41
Jenkinsfile.poll: pollSCM('H/5 * * * *') cho job labflow-poll
  mỗi giờ ở phút 02, 07, 12, 17, … (12 lần/giờ)

12 job cùng viết '0 2 * * *': 1 thời điểm khác nhau, đông nhất 12 job/phút

12 job cùng viết 'H 2 * * *': 12 thời điểm khác nhau, đông nhất 1 job/phút

12 job cùng viết 'H H(0-5) * * *': 12 thời điểm khác nhau, đông nhất 1 job/phút

controller để UTC, hẹn 02:00 =&gt; Việt Nam 09:00, Tokyo 11:00</div>
<p>Mô phỏng giữ cú pháp năm ô, khoảng, bước và ý "H cố định theo tên job". Nó <strong>không</strong> dùng hàm băm của Jenkins, nên phút thật trên Jenkins của bạn sẽ khác 41; nó cũng bỏ qua bí danh <code>@daily</code>, <code>@hourly</code> và dòng <code>TZ=</code>.</p>
<ul>
<li><code>'0 2 * * *'</code> ở 12 job: cả 12 đổ vào cùng một phút, giành executor, giành mạng, giành CPU. Tài liệu Jenkins khuyên dùng <code>H</code> bất cứ khi nào được.</li>
<li>Giờ tính theo múi giờ của <em>controller</em>, không phải của bạn. Máy để UTC thì "2 giờ sáng" là 9 giờ sáng ở Việt Nam, đúng lúc cả đội đang cần agent. Dòng đầu của lịch cho phép chỉ định múi giờ:</li>
</ul>
<pre><code class="language-text">triggers {
  cron('''TZ=Asia/Ho_Chi_Minh
H 2 * * 1-5''')
}</code></pre>
<p>(Không chạy trong bài.) Một chi tiết nữa trong tài liệu: ở ô ngày trong tháng, chu kỳ ngắn như <code>H/3</code> cho khoảng cách không đều ở cuối tháng. Muốn đều theo tuần thì dùng ô thứ.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đặt <code>cron</code> trần trong Jenkinsfile của job Multibranch.</strong> Mỗi nhánh là một job và đều đọc Jenkinsfile của mình, nên <code>cron('H 2 * * *')</code> làm <em>mọi nhánh tính năng</em> cũng chạy mỗi đêm. Hai mươi nhánh bỏ quên là hai mươi build đêm. Cách tránh: như tệp ở trên, chỉ trả về lịch khi <code>env.BRANCH_NAME == 'main'</code>, còn lại trả chuỗi rỗng; và xoá nhánh đã gộp.</p></div>
<p>Muốn biết một lượt là do lịch hay do người, dùng <code>when { triggeredBy 'TimerTrigger' }</code> như stage "Bo kiem dem". Các giá trị hay gặp khác: <code>SCMTrigger</code>, <code>BuildUpstreamCause</code>, <code>UserIdCause</code>.</p>

<h3>Multibranch và build cho pull request</h3>
<p>↪ <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-4-freestyle-vs-pipeline">Bài 1.4</a> đã cho thấy quét nhánh tạo job. Phần thêm ở đây là pull request (GitHub gọi PR) hay merge request (GitLab gọi MR): <em>yêu cầu gộp</em> một nhánh vào nhánh khác. Muốn Jenkins thấy chúng phải dùng plugin nguồn nhánh (GitHub Branch Source, GitLab Branch Source, Bitbucket…), nguồn "Git" thuần chỉ thấy nhánh.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Sự kiện</div><div class="lz-nsub">Webhook push hoặc PR tới Jenkins; không có webhook thì chờ lần quét định kỳ.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Phát hiện (discovery)</div><div class="lz-nsub">Theo luật đã khai: lấy nhánh nào, PR cùng repo, PR từ fork.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Xét tin cậy</div><div class="lz-nsub">Tác giả PR từ fork có được dùng Jenkinsfile của họ không. Bước này không chặn build.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Job con cho PR</div><div class="lz-nsub">Có thêm các biến <code>CHANGE_*</code>.</div></div></div>
</div>
<table>
<thead><tr><th>Luật phát hiện</th><th>Chọn gì</th><th>Ý nghĩa</th></tr></thead>
<tbody>
<tr><td>Nhánh</td><td>Chỉ nhánh chưa mở PR/MR</td><td>Tránh build hai lần cùng một thay đổi (một lần cho nhánh, một lần cho PR).</td></tr>
<tr><td>PR cùng repo</td><td>Gộp thử với nhánh đích</td><td>Kiểm đúng thứ sẽ nằm trên <code>main</code>. Nhánh đích đổi thì PR được build lại.</td></tr>
<tr><td>PR cùng repo</td><td>Đúng commit của PR</td><td>Kiểm riêng thay đổi của tác giả, chưa tính phần mới trên đích.</td></tr>
<tr><td>PR từ fork</td><td>Ai được tin</td><td>Xem mục dưới. Đây là cài đặt bảo mật, không phải tiện ích.</td></tr>
</tbody>
</table>
<p>"Gộp thử" là cùng ý với merge commit đã gặp ở <a href="/courses/github-actions/learn?lessonSlug=ga-1-4-merge-commit">GitHub Actions 1.4</a>; ở Jenkins bạn tự chọn.</p>
<p>Trong job của PR có thêm biến: <code>CHANGE_ID</code> (số PR), <code>CHANGE_BRANCH</code> (nhánh nguồn), <code>CHANGE_TARGET</code> (nhánh đích). <code>BRANCH_NAME</code> khi đó là tên của job PR (thường dạng <code>PR-7</code> hoặc <code>MR-7</code>), nên <code>when { branch 'main' }</code> sai với PR. Dùng <code>when { changeRequest target: 'main' }</code> như stage "Kiem PR".</p>
<p>Webhook làm phần lớn công việc, nhưng vẫn nên bật quét định kỳ thưa (<strong>Periodically if not otherwise run</strong>). Hướng dẫn của Branch API khuyên mỗi ngày hoặc mỗi tuần một lần, để nhặt lại sự kiện bị rơi. Với job lấy mã từ nguồn có webhook sẵn, trang Pipeline Syntax nói <code>triggers</code> có thể không cần.</p>
<p>PR hay có nhiều commit liên tiếp. <code>disableConcurrentBuilds(abortPrevious: true)</code> trong <code>options</code> huỷ build cũ khi có build mới. Chỉ dùng cho việc kiểm tra, đừng dùng cho deploy.</p>

<h3>Góc kẻ xấu: pull request từ người lạ</h3>
<p>Ai cũng fork được một repo công khai rồi mở PR. Nếu Jenkins tự build, bạn đang <em>chạy mã của người lạ trên máy của mình</em>. Tuỳ chọn tin cậy của hai plugin:</p>
<table>
<thead><tr><th>Plugin</th><th>Tài liệu khuyên</th><th>Tuỳ chọn nguy hiểm</th></tr></thead>
<tbody>
<tr><td>GitHub Branch Source</td><td>"From users with Admin or Write permission"</td><td>"Everyone"</td></tr>
<tr><td>GitLab Branch Source</td><td>"Trusted Members" (Developer trở lên)</td><td>"Everyone": trang plugin ghi không bao giờ dùng, có thể làm lộ biến bí mật</td></tr>
</tbody>
</table>
<p>Với PR không được tin, GitHub Branch Source lấy các tệp cần tin cậy như <code>Jenkinsfile</code> ở <em>nhánh đích</em>, không lấy bản người lạ sửa. Nghe yên tâm. Nhưng <code>Jenkinsfile</code> đó lại gọi <code>./ci/test.sh</code>, và tệp này là của PR. Chạy thử:</p>
<pre><code class="language-javascript">// PR từ fork người lạ: lấy Jenkinsfile ở nhánh đích có đủ an toàn không?
// Kho Git, checkout và script sh là THẬT; việc "Jenkins chọn tệp" là mô phỏng. "Bí mật" là chuỗi giả.
// Dùng: node 03-pr-fork.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'jgc24pr-'));
const git = (...a) =&gt; execFileSync('git', ['-C', dir, ...a], { encoding: 'utf8' }).trim();
const ghi = (tep, chu) =&gt; {
  fs.mkdirSync(path.dirname(path.join(dir, tep)), { recursive: true });
  fs.writeFileSync(path.join(dir, tep), chu, { mode: 0o755 });
};
const commit = (msg) =&gt; {
  git('add', '-A');
  git('-c', 'user.name=An', '-c', 'user.email=an@example.com', 'commit', '-qm', msg);
};

try {
  execFileSync('git', ['init', '-q', '-b', 'main', dir]);
  ghi('Jenkinsfile', "sh './ci/test.sh'&#92;n");
  ghi('ci/test.sh', '#!/bin/sh&#92;necho "test that cua du an"&#92;n');
  commit('main');
  git('switch', '-qc', 'pr-nguoi-la');
  ghi('Jenkinsfile', "sh './ci/lay-het.sh'&#92;n");
  ghi('ci/test.sh', '#!/bin/sh&#92;necho "test.sh cua PR doc duoc: BI_MAT_GIA=&#36;{BI_MAT_GIA:-&lt;trong&gt;}"&#92;n');
  commit('sua nho, nho review giup');

  console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo help-trust.html của GitHub Branch Source');
  console.log('PR từ fork, tác giả KHÔNG được tin cậy:');
  const jenkinsfile = git('show', 'main:Jenkinsfile');          // tệp tin cậy: lấy ở nhánh ĐÍCH
  console.log(&#96;  Jenkinsfile lấy từ main     : &#36;{jenkinsfile}&#96;);
  console.log(&#96;  Jenkinsfile của PR (bị bỏ)  : &#36;{git('show', 'pr-nguoi-la:Jenkinsfile')}&#96;);
  console.log(&#96;  tệp PR đã sửa               : &#36;{git('diff', '--name-only', 'main', 'pr-nguoi-la').split('&#92;n').join(', ')}&#96;);

  const lenh = jenkinsfile.match(/'([^']+)'/)[1];               // còn mã được checkout là mã của PR
  const chayThu = (nhan, them) =&gt; {
    const r = spawnSync('sh', ['-c', lenh], { cwd: dir, env: { PATH: process.env.PATH, ...them }, encoding: 'utf8' });
    console.log(&#96;  &#36;{nhan}: &#36;{r.stdout.trim()}&#96;);
  };
  chayThu('build CÓ bí mật     ', { BI_MAT_GIA: 'mat-khau-gia-123' });
  chayThu('build KHÔNG có bí mật', {});
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}</code></pre>
<p>Chạy <code>node 03-pr-fork.mjs</code>:</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo help-trust.html của GitHub Branch Source
PR từ fork, tác giả KHÔNG được tin cậy:
  Jenkinsfile lấy từ main     : sh './ci/test.sh'
  Jenkinsfile của PR (bị bỏ)  : sh './ci/lay-het.sh'
  tệp PR đã sửa               : Jenkinsfile, ci/test.sh
  build CÓ bí mật     : test.sh cua PR doc duoc: BI_MAT_GIA=mat-khau-gia-123
  build KHÔNG có bí mật: test.sh cua PR doc duoc: BI_MAT_GIA=&lt;trong&gt;</div>
<p>Jenkinsfile "sạch" vẫn chạy script đã bị sửa. Test, <code>package.json</code>, script cài đặt của thư viện đều là mã do người mở PR viết. Mô phỏng chỉ mô tả việc chọn tệp; nó bỏ qua cách Jenkins cấp credential và gộp mã. Phòng:</p>
<ul>
<li>Build của PR <strong>không được có bí mật nào</strong>: không credential deploy, không khoá registry.</li>
<li>Chạy nó trên agent riêng, dùng một lần (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-3-bao-mat-agent">bài 3.3</a>).</li>
<li>Chỉ tin người đã có quyền ghi.</li>
</ul>
<div class="callout danger"><p><strong>"Trust" chỉ quyết định dùng Jenkinsfile của ai, KHÔNG chặn build.</strong> PR từ fork không được tin vẫn tự build và vẫn chạy mã của PR, chỉ có Jenkinsfile là lấy ở nhánh đích, đúng như lần chạy thử ở trên. Không có bước chờ duyệt nào ở đây. Không muốn chạy mã người lạ thì bỏ behaviour "Discover pull requests from forks" (bên GitLab là "Discover merge requests from forks"), hoặc tự dựng và kiểm chứng một bước duyệt riêng. Nếu vẫn build thì không bí mật, agent cô lập.</p></div>

<h4>Làm sao để build của PR không có bí mật</h4>
<p>Trong Multibranch, job của nhánh <code>main</code> và job của PR đọc <em>cùng một Jenkinsfile</em>. Vì vậy phải viết sao cho bí mật chỉ được lấy ra ở đúng stage deploy:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  stages {
    stage('Test') {
      steps {
        sh './ci/test.sh'
      }
    }
    stage('Deploy') {
      when {
        allOf {
          branch 'main'
          not { changeRequest() }
        }
      }
      steps {
        withCredentials([string(credentialsId: 'labflow-deploy-token', variable: 'DEPLOY_TOKEN')]) {
          sh './ci/deploy.sh'
        }
      }
    }
  }
}</code></pre>
<p>(Không chạy trong bài — cần Jenkins; <code>ci/deploy.sh</code> và credential <code>labflow-deploy-token</code> là tên minh hoạ.)</p>
<ul>
<li>Chỉ gọi <code>withCredentials</code> (hoặc <code>credentials()</code>) bên trong stage deploy có <code>when { allOf { branch 'main'; not { changeRequest() } } }</code>. Build của PR bỏ qua stage này, nên các bước trong đó không chạy.</li>
<li><strong>Đừng</strong> đặt <code>credentials()</code> trong <code>environment</code> cấp pipeline: khi đó mọi stage của mọi build, kể cả stage Test đang chạy mã của PR, đều đọc được bí mật.</li>
<li>Chắc hơn nữa: tách credential deploy sang một folder và job deploy riêng mà build PR không với tới. Đừng để nó ở cấp global hay ở folder của job Multibranch, vì job nhánh và job PR nằm chung ở đó. Cũng phải chặn việc build của PR tự gọi job deploy bằng bước <code>build</code>, rồi thử lại xem có chặn được thật không.</li>
</ul>
<div class="callout warn"><p><code>when</code> <strong>không bảo vệ được trước PR được tin</strong>: PR đó được dùng Jenkinsfile của chính nó, nên có thể xoá <code>when</code> hoặc gọi <code>withCredentials</code> ở stage khác. <code>when</code> chỉ giữ được khi Jenkinsfile lấy từ nhánh đích. Với PR được tin, thứ bảo vệ là credential nằm ngoài tầm với của job đó.</p></div>
<p>Cùng loại bẫy này bên GitHub Actions là <code>pull_request_target</code>, đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-14-2-bao-mat-chuoi-cung-ung">bài 14.2</a>. Sự cố thật: theo <a href="https://blog.pypi.org/posts/2024-12-11-ultralytics-attack-analysis/" target="_blank" rel="noopener">blog PyPI ngày 11/12/2024</a>, kẻ tấn công chiếm workflow GitHub Actions của dự án Ultralytics rồi token PyPI, và các bản 8.3.41, 8.3.42, 8.3.45, 8.3.46 bị ảnh hưởng, đã gỡ.</p>
<p>Cửa webhook cũng cần khoá. Mở Jenkins ra internet để nhận webhook nghĩa là người lạ gõ cửa được, nên phải cập nhật theo advisory (thông báo bảo mật): <a href="https://www.jenkins.io/security/advisory/2024-01-24/" target="_blank" rel="noopener">CVE-2024-23897 (24/01/2024)</a> cho đọc tệp tuỳ ý trên controller qua CLI. Đặt bí mật cho webhook: GitHub ký nội dung trong header <code>X-Hub-Signature-256</code>; secret token của GitLab đi nguyên văn trong header <code>X-Gitlab-Token</code>, nên phải dùng HTTPS. Cách tự viết bên nhận (kiểm chữ ký, chống phát lại) đã có ở <a href="/courses/api-design/learn?lessonSlug=api-10-4-nhan-webhook">API Design 10.6</a>.</p>

<h3>Build có tham số khi không có người điền</h3>
<p>↪ Khai <code>parameters</code> đã học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-2-dieu-kien">bài 2.2</a>. Điều cần thêm: build do webhook hay lịch kích thì <strong>không có ai điền ô</strong>, nên nhận giá trị mặc định (với <code>choice</code> là giá trị đầu tiên). Vậy mặc định phải là lựa chọn <em>an toàn</em>: <code>staging</code> đứng trước <code>production</code>, <code>CHAY_LAU</code> để <code>false</code>.</p>
<p>Chương trình khác muốn kích job có tham số thì gọi Remote Access API (giao diện gọi từ xa) bằng <em>API token</em> (khoá riêng cho script, tạo trong trang người dùng, thu hồi được). Tệp <code>ci/kich-tu-xa.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Kich mot job co tham so tu ngoai. Token doc tu bien moi truong, khong ghi vao tep.
set -euo pipefail
: "&#36;{JENKINS_URL:?chua dat JENKINS_URL}"
: "&#36;{JENKINS_USER:?chua dat JENKINS_USER}"
: "&#36;{JENKINS_TOKEN:?chua dat JENKINS_TOKEN}"
curl --fail --silent --show-error &#92;
  --user "$JENKINS_USER:$JENKINS_TOKEN" &#92;
  --data-urlencode "DICH=&#36;{1:-staging}" &#92;
  "$JENKINS_URL/job/labflow-smoke/buildWithParameters"
echo "da xep hang"</code></pre>
<div class="out">shellcheck: 0 cảnh báo (kiem-dem.sh, kich-tu-xa.sh)</div>
<p>(ShellCheck chạy thật; bản thân lời gọi tới Jenkins không chạy trong bài.) Địa chỉ không tham số là <code>/job/TEN/build</code>, có tham số là <code>/job/TEN/buildWithParameters</code>, đều bằng POST. Đừng dùng mật khẩu đăng nhập và đừng ghi token vào tệp. Ai kích được job deploy là deploy được, nên token đó phải thuộc một tài khoản ít quyền.</p>

<h3>Job cha và job con</h3>
<p>Có hai chiều viết, dễ nhầm:</p>
<table>
<thead><tr><th>Cách</th><th>Ai biết ai</th><th>Hợp khi</th></tr></thead>
<tbody>
<tr><td><code>upstream</code> trong job <em>sau</em></td><td>Job sau nghe job trước; job trước không biết gì</td><td>"Thư viện build xong thì ứng dụng dùng nó build lại"</td></tr>
<tr><td>bước <code>build</code> trong job <em>cha</em></td><td>Cha gọi đích danh con, truyền tham số, lấy được kết quả</td><td>"Test xong thì chạy smoke cho staging"</td></tr>
</tbody>
</table>
<p>Job nghe (<code>Jenkinsfile.nghe</code>):</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  triggers {
    upstream(upstreamProjects: 'labflow-lib', threshold: hudson.model.Result.SUCCESS)
  }
  stages {
    stage('Test') {
      steps {
        sh './ci/test.sh'
      }
    }
  }
}</code></pre>
<p><code>threshold</code> là mức kết quả tối thiểu của job trước. Đặt <code>SUCCESS</code> thì job trước đỏ hoặc vàng sẽ không kéo job này chạy. Job cha (<code>Jenkinsfile.cha</code>) và job con tên <code>labflow-smoke</code> (<code>Jenkinsfile.con</code>):</p>
<pre><code class="language-text">pipeline {
  agent none
  options {
    timeout(time: 20, unit: 'MINUTES')
  }
  stages {
    stage('Test') {
      agent { label 'linux' }
      steps {
        sh './ci/test.sh'
      }
    }
    stage('Goi job con') {
      steps {
        build job: 'labflow-smoke', wait: true, propagate: true,
          parameters: [string(name: 'DICH', value: 'staging')]
      }
    }
  }
}</code></pre>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  parameters {
    choice(name: 'DICH', choices: ['staging', 'production'], description: 'Moi truong can thu')
  }
  stages {
    stage('Smoke') {
      steps {
        sh 'echo "smoke cho $DICH"'
      }
    }
  }
}</code></pre>
<p>(Ba tệp này không chạy trên Jenkins trong bài — máy soạn không có Jenkins.) Theo trang tài liệu bước <code>build</code>:</p>
<ul>
<li><code>wait</code> mặc định <code>true</code>: cha dừng chờ con xong.</li>
<li><code>propagate</code> mặc định <code>true</code>: con đỏ thì bước này cũng làm cha đỏ. Đặt <code>false</code> thì bước vẫn qua, bạn tự đọc <code>result</code> của giá trị trả về.</li>
<li><code>wait: false</code>: thả con vào hàng đợi rồi đi tiếp. Cha xanh không nói gì về con.</li>
</ul>
<p>Để ý <code>agent none</code> ở đầu <code>Jenkinsfile.cha</code> và stage gọi con không khai agent. Lý do được mô phỏng bằng <code>04-cha-con.mjs</code>. Lưu <code>04-cha-con.mjs</code>, <code>Jenkinsfile.cha</code> và <code>doc-jf.mjs</code> (chép từ <code>jgc-lab/b21</code>) vào <code>jgc-lab/b24</code>, rồi chạy <code>node 04-cha-con.mjs</code> trong thư mục đó:</p>
<pre><code class="language-javascript">// Job cha gọi job con: ai giữ executor trong lúc chờ? Dùng: node 04-cha-con.mjs
import fs from 'node:fs';
import { docCay, tim, ten } from './doc-jf.mjs';

const p = tim(docCay(fs.readFileSync('Jenkinsfile.cha', 'utf8')), 'pipeline');
const goiCon = tim(p, 'stages').con.find((s) =&gt; tim(s, 'steps').con.some((b) =&gt; ten(b) === 'build'));

function mo({ executor, chaGiu, cho }) {
  let trong = executor;
  const nhatKy = [];
  if (chaGiu) { trong--; nhatKy.push('cha giữ 1 suất'); }
  if (!cho) {
    nhatKy.push('cha xếp con vào hàng đợi, đi tiếp, xong, trả suất');
    return &#96;&#36;{nhatKy.join(' → ')} → con chạy sau; cha KHÔNG biết con xanh hay đỏ&#96;;
  }
  nhatKy.push('cha chờ con');
  if (trong &lt; 1) return &#96;&#36;{nhatKy.join(' → ')} → con cần 1 suất, không còn → KẸT tới khi timeout&#96;;
  return &#96;&#36;{nhatKy.join(' → ')} → con chạy → cha nhận kết quả của con&#96;;
}

console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/pipeline/steps/pipeline-build-step/');
console.log(&#96;Jenkinsfile.cha: stage gọi job con &#36;{tim(goiCon, 'agent') ? 'CÓ' : 'KHÔNG'} khai agent riêng&#96;);
for (const executor of [1, 2]) {
  console.log(&#96;&#92;nmáy có &#36;{executor} executor&#96;);
  console.log(&#96;  A. build trong agent, wait: true   | &#36;{mo({ executor, chaGiu: true, cho: true })}&#96;);
  console.log(&#96;  B. agent none, wait: true          | &#36;{mo({ executor, chaGiu: false, cho: true })}&#96;);
  console.log(&#96;  C. build trong agent, wait: false  | &#36;{mo({ executor, chaGiu: true, cho: false })}&#96;);
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/pipeline/steps/pipeline-build-step/
Jenkinsfile.cha: stage gọi job con KHÔNG khai agent riêng

máy có 1 executor
  A. build trong agent, wait: true   | cha giữ 1 suất → cha chờ con → con cần 1 suất, không còn → KẸT tới khi timeout
  B. agent none, wait: true          | cha chờ con → con chạy → cha nhận kết quả của con
  C. build trong agent, wait: false  | cha giữ 1 suất → cha xếp con vào hàng đợi, đi tiếp, xong, trả suất → con chạy sau; cha KHÔNG biết con xanh hay đỏ

máy có 2 executor
  A. build trong agent, wait: true   | cha giữ 1 suất → cha chờ con → con chạy → cha nhận kết quả của con
  B. agent none, wait: true          | cha chờ con → con chạy → cha nhận kết quả của con
  C. build trong agent, wait: false  | cha giữ 1 suất → cha xếp con vào hàng đợi, đi tiếp, xong, trả suất → con chạy sau; cha KHÔNG biết con xanh hay đỏ</div>
<p>Chữ "tới khi timeout" không có nghĩa Jenkins tự gỡ kẹt. Không đặt <code>options { timeout(...) }</code> thì cha có thể chờ mãi. <code>Jenkinsfile.cha</code> ở trên đặt 20 phút: hết giờ, build cha bị huỷ. Đó chỉ là chốt chặn, còn cách tránh kẹt vẫn là không giữ executor trong lúc chờ.</p>
<p>Đây là mô hình đếm suất đơn giản: một job cha, một job con, không ai khác trên máy. Cha vừa giữ suất vừa đứng chờ con cần đúng suất đó là cách tự khoá mình, giống chuyện agent ở đầu pipeline ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-3-song-song">bài 2.3</a>. Có hai suất thì cách A "chạy được", cho tới ngày hai job cha cùng chạy một lúc.</p>
<p>Đừng tách job con chỉ để "cho gọn". Các việc cùng một repo, cùng một lần phát hành thì để thành stage trong một pipeline: một chỗ đọc log, một Jenkinsfile để review. Tách khi việc đó được nhiều pipeline gọi, có quyền khác, hoặc thuộc đội khác.</p>

<h3>Đối chiếu ba nền</h3>
<table>
<thead><tr><th>Ý</th><th>GitHub Actions</th><th>Jenkins</th><th>GitLab CI</th></tr></thead>
<tbody>
<tr><td>Chạy khi push, PR/MR</td><td><code>on: push</code>, <code>pull_request</code></td><td>webhook + Multibranch</td><td>Có sẵn; lọc bằng <code>rules</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-4-rules">bài 6.4</a>)</td></tr>
<tr><td>Hẹn giờ</td><td><code>on: schedule</code></td><td><code>triggers { cron }</code></td><td>Pipeline schedule (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-5-services-lich">bài 7.5</a>)</td></tr>
<tr><td>Chạy tay có tham số</td><td><code>workflow_dispatch</code> + <code>inputs</code></td><td><code>parameters</code></td><td>Biến khi bấm Run pipeline; trigger token/API (bài 7.5)</td></tr>
<tr><td>Pipeline gọi pipeline</td><td><code>workflow_run</code>, <code>workflow_call</code></td><td><code>upstream</code>, bước <code>build</code></td><td>Từ khoá <code>trigger</code>: cha–con, đa dự án (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-1-needs-dag">bài 7.1</a>)</td></tr>
</tbody>
</table>

<h3>Nếu… thì sao: "push rồi mà không có build"</h3>
<p>Lần theo đường đi của tín hiệu, từ nguồn tới đích:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Git có gửi không?</span><span class="lz-d">Mở lịch sử giao webhook trên máy chủ Git: có lượt gọi, mã trả về là gì.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Có tới Jenkins không?</span><span class="lz-d">Không phân giải được tên, tường lửa chặn, sai đường dẫn, sai bí mật.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Job có nhận không?</span><span class="lz-d">Xem log quét (multibranch) hoặc log polling của job: URL repo, tên nhánh, luật phát hiện.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Có đang nằm chờ?</span><span class="lz-d">Nhìn hàng đợi: hết executor hoặc sai label.</span></div>
</div>
<ul>
<li><strong>Jenkins tắt đúng lúc có push?</strong> Gửi lại lượt giao từ máy chủ Git, hoặc bấm quét / build tay. Lượt gửi lại của GitHub giữ nguyên mã <code>X-GitHub-Delivery</code>.</li>
<li><strong>Một push ra hai build?</strong> Thường vì vừa có webhook vừa polling cho hai job khác nhau, hoặc vừa build nhánh vừa build PR.</li>
<li><strong>Job upstream không kích?</strong> Kiểm tên job viết đúng (kể cả folder), job nghe đã chạy tay một lần chưa, và kết quả job trước có đạt <code>threshold</code> không.</li>
</ul>

<h3>cuongthai.com: trigger đã từng gây chuyện</h3>
<div class="note-ct"><p>Ngày 03/07/2026, hai quy trình deploy cùng tự chạy khi push lên <code>main</code> rồi đua nhau; feed trả lỗi 500 vì cấu trúc cơ sở dữ liệu đi sau ảnh mới. Sau khi chuyện tương tự lặp lại ngày 06/07, dự án bỏ deploy-khi-push và chỉ deploy bằng một script chạy tay, trình tự cố định. Bài học về trigger: <em>tự động kiểm tra</em> khi push thì tốt, còn <em>tự động đổi hệ thống thật</em> khi push cần chốt chống chạy trùng và người chịu trách nhiệm. Lịch hẹn vẫn có chỗ: job dọn đĩa VPS chạy hằng tuần bằng cron của GitHub Actions. Với một VPS và một người, vậy là đủ; Multibranch, luật tin cậy PR, job cha–con đáng dựng khi nhiều người cùng đẩy mã và nhiều đội phụ thuộc lẫn nhau.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Ưu tiên webhook; polling chỉ khi mạng không cho gọi vào, kèm lịch dùng <code>H</code>.</li>
<li>Job gần như luôn là Multibranch hoặc Organization Folder (quét cả tổ chức Git), cấu hình bằng mã chứ không bấm (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-2-jcasc">bài 5.2</a>).</li>
<li>Build cho PR không có bí mật deploy; deploy chỉ từ nhánh bảo vệ và có người duyệt.</li>
<li>Lịch đêm tránh giờ làm việc của đội, ghi rõ múi giờ, nhất là với khách Nhật hay châu Âu.</li>
<li>Việc intern hay được giao: "webhook của repo mới không chạy, xem giúp", "thêm bộ test chạy đêm", "đổi các job polling mỗi phút sang webhook".</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) "Webhook khác SCM polling thế nào?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> Webhook là máy chủ Git chủ động báo; polling là Jenkins tự hỏi theo lịch. Webhook nhanh và ít tải, nhưng Git phải gọi tới được Jenkins.</li>
<li><em>Đào sâu: "vì sao vẫn có đội dùng polling?"</em> Jenkins nằm trong mạng nội bộ, chỉ được gọi ra.</li>
<li><em>Lỗi hay gặp:</em> nói webhook "không bao giờ mất".</li>
</ul>
<p><strong>2. (Intern/fresher) "Chữ H trong cron của Jenkins để làm gì?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> Rải các job ra các phút khác nhau, giá trị tính từ tên job nên ổn định.</li>
<li><em>Đào sâu: "vì sao không dùng ngẫu nhiên thật?"</em> Lịch phải đoán trước được và không đổi mỗi lần nạp cấu hình.</li>
<li><em>Lỗi hay gặp:</em> tưởng <code>H</code> là "hour" (giờ).</li>
</ul>
<p><strong>3. (1–2 năm) "Build PR từ fork có gì nguy hiểm?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> Chạy mã người lạ trên hạ tầng mình. Danh sách tin cậy chỉ chọn Jenkinsfile, không chặn build; vì vậy hoặc không build PR từ fork, hoặc build mà không cấp bí mật, trên agent riêng.</li>
<li><em>Đào sâu: "lấy Jenkinsfile ở nhánh đích đã đủ chưa, vì sao?"</em> Chưa, vì script và test được gọi vẫn là của PR.</li>
<li><em>Lỗi hay gặp:</em> "Jenkins che bí mật trong log nên an toàn".</li>
</ul>
<p><strong>4. (3+ năm) "Thiết kế trigger cho 40 repo phụ thuộc một thư viện chung?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> Multibranch/Organization Folder cùng webhook; thư viện phát hành có phiên bản, repo dùng nâng phiên bản qua PR thay vì cả 40 job nổ cùng lúc theo <code>upstream</code>.</li>
<li><em>Đào sâu: "vì sao không để upstream kích tất cả?"</em> Một commit thư viện chiếm hết agent, và khó biết lỗi thuộc ai.</li>
<li><em>Lỗi hay gặp:</em> nối chuỗi nhiều job cha–con không ai vẽ lại được.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Lưu <code>01-poll-webhook.mjs</code> vào <code>jgc-lab/b24</code> và chạy <code>node 01-poll-webhook.mjs</code> trong thư mục đó. Đổi dãy chờ <code>[500, 4000, 300]</code> thành <code>[500, 4000, 3000]</code>, đoán polling thấy mấy lần rồi chạy.</li>
<li>Lưu <code>02-cron.mjs</code>, <code>Jenkinsfile</code>, <code>Jenkinsfile.poll</code> và <code>doc-jf.mjs</code> (chép từ <code>jgc-lab/b21</code>) vào <code>jgc-lab/b24</code> rồi chạy <code>node 02-cron.mjs</code> trong thư mục đó. Sau đó đổi tên job <code>labflow/main</code> thành <code>labflow-cua-toi/main</code> và xem phút đổi.</li>
<li>Thêm <code>Jenkinsfile.poll</code> vào repo <code>labflow</code> rồi push. Tạo job Pipeline <code>labflow-poll</code> (Pipeline script from SCM, nhánh <code>main</code>, Script Path <code>Jenkinsfile.poll</code>), Build Now một lần. Push thêm một commit và đợi, không bấm gì.</li>
<li>Thêm <code>Jenkinsfile.con</code>, <code>Jenkinsfile.cha</code>, push. Tạo hai job kiểu đó: <code>labflow-smoke</code> và <code>labflow-cha</code>. Chạy <code>labflow-smoke</code> một lần, rồi chạy <code>labflow-cha</code>.</li>
<li>Tạo API token cho tài khoản của bạn, đặt ba biến <code>JENKINS_URL</code>, <code>JENKINS_USER</code>, <code>JENKINS_TOKEN</code> trong terminal, chạy <code>bash ci/kich-tu-xa.sh staging</code>.</li>
</ol><p><strong>Đạt khi:</strong> bước 1 in "thấy thay đổi 3 lần" (mỗi push cách nhau hơn một chu kỳ); bước 3 có build mới mà phần nguyên nhân ghi là do thay đổi trên kho mã; bước 4, log của cha trỏ tới một build của <code>labflow-smoke</code> in <code>smoke cho staging</code>; bước 5 in <code>da xep hang</code> và có thêm một build.</p></div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Jenkins) — trên máy bạn, cần thấy:</strong> ở bước 3, trang job có mục xem log polling; build mới xuất hiện trong khoảng năm phút. Bước 4–5, nếu job con nằm chờ, xem agent <code>agent1</code> có đang online và còn executor không. <strong>Đạt khi:</strong> như tiêu chí ở trên. Làm xong, tắt lịch polling của <code>labflow-poll</code> hoặc xoá job.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Trigger (cái kích hoạt)</span><span class="v">Thứ làm một build được xếp hàng.</span></div>
<div class="kv"><span class="k">Webhook (lời gọi báo sự kiện)</span><span class="v">Request HTTP gửi đi khi có sự kiện.</span></div>
<div class="kv"><span class="k">SCM polling (hỏi kho định kỳ)</span><span class="v">Hỏi xem có thay đổi rồi mới build.</span></div>
<div class="kv"><span class="k">Indexing (quét nhánh)</span><span class="v">Multibranch duyệt nguồn để tạo, cập nhật job.</span></div>
<div class="kv"><span class="k">Fork (bản sao kho của người khác)</span><span class="v">Nơi người ngoài sửa mã rồi mở PR.</span></div>
<div class="kv"><span class="k">Upstream / downstream (thượng / hạ nguồn)</span><span class="v">Job đứng trước / job đứng sau.</span></div>
<div class="kv"><span class="k">API token (khoá cho script)</span><span class="v">Thay mật khẩu khi gọi từ xa, thu hồi được.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Cấu hình trigger nằm ở ba nơi: máy chủ Git, cấu hình job, Jenkinsfile.</li>
<li>Webhook là mặc định hợp lý; polling dành cho khi không gọi vào được và có thể gộp mất commit ở giữa.</li>
<li>Lịch dùng <code>H</code>, nhớ múi giờ của controller, và chặn <code>cron</code> trên nhánh không phải <code>main</code>.</li>
<li>PR có job riêng với <code>CHANGE_*</code>; build mã người lạ thì không cấp bí mật.</li>
<li><code>upstream</code> là job sau tự nghe, bước <code>build</code> là cha gọi con; đừng giữ executor trong lúc chờ.</li>
<li>Build tự động nhận tham số mặc định, nên mặc định phải an toàn.</li>
</ul>

<h3>Nguồn và đọc thêm</h3>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/syntax/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline Syntax</span><span class="lc-sub">triggers, cú pháp cron, chữ H, parameters, when.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/multibranch/" target="_blank" rel="noopener">
  <span class="lc-ico">🌿</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Multibranch Pipeline</span><span class="lc-sub">Quét nhánh, BRANCH_NAME và CHANGE_ID.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/pipeline/steps/pipeline-build-step/" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline: Build Step</span><span class="lc-sub">wait, propagate, parameters của bước build.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/git/" target="_blank" rel="noopener">
  <span class="lc-ico">🔔</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Git plugin</span><span class="lc-sub">Địa chỉ notifyCommit và token truy cập.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/github/" target="_blank" rel="noopener">
  <span class="lc-ico">🐙</span>
  <span class="lc-body"><span class="lc-title">Jenkins — GitHub plugin</span><span class="lc-sub">Địa chỉ github-webhook và trigger đi kèm.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/gitlab-branch-source/" target="_blank" rel="noopener">
  <span class="lc-ico">🦊</span>
  <span class="lc-body"><span class="lc-title">Jenkins — GitLab Branch Source</span><span class="lc-sub">Địa chỉ webhook, luật phát hiện, mức tin cậy fork.</span></span>
</a>
<a class="link-card" href="https://github.com/jenkinsci/github-branch-source-plugin" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">GitHub Branch Source plugin</span><span class="lc-sub">Mã nguồn và phần trợ giúp về chính sách tin cậy PR.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/webhooks/using-webhooks/best-practices-for-using-webhooks" target="_blank" rel="noopener">
  <span class="lc-ico">📨</span>
  <span class="lc-body"><span class="lc-title">GitHub — Webhook best practices</span><span class="lc-sub">Trả lời trong mười giây, mã lượt giao, gửi lại.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/using/remote-access-api/" target="_blank" rel="noopener">
  <span class="lc-ico">📡</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Remote Access API</span><span class="lc-sub">Kích job có và không có tham số.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.5 — post conditions, test reports and artifacts|||2.5 — Khối post, báo cáo test và artifact",
      slug: "jgc-2-5-post",
      type: "LESSON",
      isFreePreview: true,
      description: "Khối post và thứ tự điều kiện, đọc báo cáo JUnit từ test Node, đỏ hay vàng, lưu artifact đúng mẫu và dọn workspace đúng lúc.",
      content: `${SL('jgc-02-5')}
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.5 · What happens after the stages</span>
<h2>A red build must still leave evidence: the post block decides what gets recorded, what is kept and what is cleaned</h2>
<p class="lead">This lesson answers: after a stage fails, does the clean-up still run; how does Jenkins show the name of the failing test instead of hundreds of log lines; where do built files go; and when should you clean the workspace (the working folder on the agent). Afterwards you can write a <code>post</code> block with <code>junit</code>, <code>archiveArtifacts</code> and clean-up in the right order.</p>

<p>First-week internship scene: your mentor asks "which test failed?". You open the red build and scroll the Console Output (the text log of the run) from the top, for ten minutes. A well-written pipeline answers on the build page itself: test name, error message, and a package you can download and try.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-5-4-artifact">GitHub Actions 5.4 — Artifacts</a> and <a href="/courses/testing/learn?lessonSlug=tst-9-2-bao-cao">Testing 9.2 — Reports, annotations and artifacts</a>: an <em>artifact</em> is a result file kept after the build machine has finished, and test reports are machine-readable. This lesson does not repeat that. It covers the Jenkins way: the <code>post</code> block, the <code>junit</code> step, <code>archiveArtifacts</code>, and a workspace that does not disappear by itself.</p></div>

<p>You need the lab from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a> and the <code>stages</code>/<code>steps</code> skeleton from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-1-cau-truc">lesson 2.1</a>. Create the folder <code>jgc-lab/b25</code> (next to <code>jgc-lab/labflow</code>) with a subfolder <code>ci</code>.</p>

<h3>Analogy: the taxi returns to the depot</h3>
<p>At a taxi dispatch office, however a trip ends, the driver has chores. Every trip goes into the logbook. A trip with an incident gets phoned in. A smooth trip hands in the receipt. Finally, everyone cleans the car for the next passenger. The <code>post</code> block is that list of end-of-trip chores.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">steps run</span><span class="lz-d">Test, package. When a step fails, the remaining steps of the stage are skipped.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">stage post</span><span class="lz-d">Runs right after that stage, on the stage's agent. A good place to read test reports.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">next stage</span><span class="lz-d">Runs or is skipped depending on the current build result.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">pipeline post</span><span class="lz-d">Runs after everything: notify, summarise, clean the workspace.</span></div>
</div>
<p><code>post</code> may appear in two places: directly in <code>pipeline</code> and inside each <code>stage</code>. It is optional, but real pipelines almost always have it.</p>

<h3>always, success, failure, unstable, cleanup: ten conditions and their order</h3>
<p>Each block inside <code>post</code> is a <em>condition</em>: "only do this when…". First, the ways a build can end:</p>
<div class="kv-grid">
<div class="kv"><span class="k">SUCCESS (green)</span><span class="v">Everything passed.</span></div>
<div class="kv"><span class="k">UNSTABLE (yellow)</span><span class="v">The pipeline ran but something is worrying, usually failing tests.</span></div>
<div class="kv"><span class="k">FAILURE (red)</span><span class="v">A step failed.</span></div>
<div class="kv"><span class="k">ABORTED</span><span class="v">Someone pressed stop, or the run was stopped midway, for example by a timeout.</span></div>
</div>
<p>The Pipeline Syntax page states that condition blocks run <strong>in the order of the table below</strong>, not in the order you write them in the file.</p>
<table>
<thead><tr><th>#</th><th>Condition</th><th>Runs when</th></tr></thead>
<tbody>
<tr><td>1</td><td><code>always</code></td><td>Whatever the result.</td></tr>
<tr><td>2</td><td><code>changed</code></td><td>The result differs from the previous run.</td></tr>
<tr><td>3</td><td><code>fixed</code></td><td>This run is green, the previous one was red or yellow.</td></tr>
<tr><td>4</td><td><code>regression</code></td><td>This run is red, yellow or aborted, the previous one was green.</td></tr>
<tr><td>5</td><td><code>aborted</code></td><td>This run was aborted.</td></tr>
<tr><td>6</td><td><code>failure</code></td><td>This run is red.</td></tr>
<tr><td>7</td><td><code>success</code></td><td>This run is green.</td></tr>
<tr><td>8</td><td><code>unstable</code></td><td>This run is yellow.</td></tr>
<tr><td>9</td><td><code>unsuccessful</code></td><td>Any result other than green.</td></tr>
<tr><td>10</td><td><code>cleanup</code></td><td>After every other condition, whatever the result.</td></tr>
</tbody>
</table>
<p>Two common mix-ups. First, both <code>always</code> and <code>cleanup</code> "always run", but <code>always</code> runs <em>first</em> and <code>cleanup</code> runs <em>last</em>. Second, because <code>always</code> comes first, if a step inside it makes the result worse, the later conditions are judged on the new result.</p>
<h4>A stage's post also looks at the result of the whole build</h4>
<p>When you write <code>post { success }</code> inside a stage, it is easy to read it as "this stage is green". It is not. Jenkins combines the stage's result with the build's current result and judges the condition on the <strong>worse</strong> of the two. In short: <strong>a stage's <code>success</code> does not run if an earlier stage has already made the build yellow</strong>, even when every step of this stage passed. For example, suppose the archive step were placed in <code>post { success }</code> of the packaging stage:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Test stage</span><span class="lz-t">build turns yellow</span><span class="lz-d">One test fails, wrapped so that it does not turn red.</span></div>
<div class="lz-step"><span class="lz-k">Packaging stage: steps</span><span class="lz-t">still run, pass</span><span class="lz-d">The package is created in the workspace.</span></div>
<div class="lz-step"><span class="lz-k">Packaging stage: post success</span><span class="lz-t">skipped</span><span class="lz-d">Green stage + yellow build = judged yellow. The package is not archived.</span></div>
<div class="lz-step"><span class="lz-k">Pipeline: cleanup</span><span class="lz-t">workspace deleted</span><span class="lz-d">The package is gone, with no error message at all.</span></div>
</div>
<p>That is why the lesson's <code>Jenkinsfile</code> puts <code>archiveArtifacts</code> directly in <code>steps</code>, after the packaging command: if that command fails the archive step is skipped, and if it passes the package is kept, whether the build is green or yellow at that point. This behaviour comes from reading the Declarative plugin's source (and is described in <a href="https://github.com/jenkinsci/pipeline-model-definition-plugin/issues/1421" target="_blank" rel="noopener">issue #1421</a>); it was not run on a Jenkins.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Record the evidence — always</div><div class="lz-nsub">Read test reports, keep logs. This can turn the result from green to yellow.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">React to the result — fixed, regression, failure, success, unstable</div><div class="lz-nsub">Tell whoever needs to know, do what only fits one particular result.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Clean — cleanup</div><div class="lz-nsub">Delete only after everything needed has been collected.</div></div></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — cleaning the workspace in <code>always</code>.</strong> <code>always</code> runs before <code>success</code>, <code>failure</code> and the rest. If it deletes the folder, a later condition that saves files or reads logs finds nothing. Avoid it: put deletion in <code>cleanup</code>, which exists for exactly that.</p></div>

<h3>Step by step 1: produce a JUnit report from Node tests</h3>
<p><em>JUnit XML</em> is an XML file recording each test: name, duration, pass or fail and why. The name comes from Java's JUnit test library, but tools in many languages can write it. Node's built-in test runner has a <em>reporter</em> (output formatter) called <code>junit</code>. Save <code>ci/test-bao-cao.sh</code> ("test with report"):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Run the tests and also write a JUnit report to bao-cao/junit.xml
set -euo pipefail
cd "$(dirname "$0")/.."

rm -rf bao-cao            # the PREVIOUS run's report must not survive
mkdir -p bao-cao          # Node does not create the destination folder

node --test &#92;
  --test-reporter=dot   --test-reporter-destination=stdout &#92;
  --test-reporter=junit --test-reporter-destination=bao-cao/junit.xml &#92;
  test/*.test.mjs</code></pre>
<p>Three details:</p>
<ul>
<li>With two reporters, each needs a destination (<code>--test-reporter-destination</code>), paired in the order written. <code>dot</code> prints dots on screen for people, <code>junit</code> writes a file for machines.</li>
<li><code>mkdir -p bao-cao</code> (the report folder) is not redundant. While writing this lesson, without that folder Node 26.8.1 stopped with <code>ENOENT</code> (no such file or directory).</li>
<li><code>rm -rf bao-cao</code> at the top: the reason is in "Step by step 3".</li>
</ul>
<p>Also save <code>ci/dong-goi.sh</code> ("package"), used later:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Package the runnable code into dist/, named with the build number
set -euo pipefail
cd "$(dirname "$0")/.."

rm -rf dist
mkdir -p dist
ten="labflow-&#36;{BUILD_NUMBER:-local}.tgz"
tar -czf "dist/$ten" package.json src
echo "da dong goi dist/$ten"</code></pre>
<p>The next two files go directly into <code>b25</code>. <code>them-test-hong.mjs</code> ("add a failing test") adds a test requiring room names to be case-insensitive, which the current code does not do:</p>
<pre><code class="language-javascript">// Add a deliberately FAILING test. Usage: node them-test-hong.mjs &lt;labflow-folder&gt;
import fs from 'node:fs';
import path from 'node:path';

fs.writeFileSync(path.join(process.argv[2], 'test/ten-phong.test.mjs'),
  &#96;import { test } from 'node:test';
import assert from 'node:assert/strict';
import { trungLich } from '../src/dat-phong.mjs';

test('tên phòng viết thường vẫn là một phòng', () =&gt; {
  assert.equal(trungLich({ phong: 'A1', tu: 7, den: 9 }, { phong: 'a1', tu: 8, den: 10 }), true);
});
&#96;);</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
# Usage: ./01-bao-cao.sh [labflow-folder]. Works on a temporary COPY, never the real repo.
set -euo pipefail
day="$(cd "$(dirname "$0")" &amp;&amp; pwd)"
nguon="$(cd "&#36;{1:-$day/../labflow}" &amp;&amp; pwd)"
tam="$(cd "$(mktemp -d)" &amp;&amp; pwd -P)"
trap 'rm -rf "$tam"' EXIT
cp -R "$nguon"/. "$tam"/
cp "$day"/ci/*.sh "$tam"/ci/

# print only the interesting XML lines; the temp folder path is replaced by "."
tom_tat() {
  grep -E '&lt;testcase|&lt;failure |&lt;!-- (tests|pass|fail) ' "$tam/bao-cao/junit.xml" |
    sed "s|$tam|.|g" | cut -c1-96
}

echo "=== 1. mọi test đều qua"
"$tam/ci/test-bao-cao.sh" &gt;/dev/null &amp;&amp; ma=0 || ma=$?
echo "mã thoát: $ma"
tom_tat

echo "=== 2. thêm một test hỏng"
node "$day/them-test-hong.mjs" "$tam"
"$tam/ci/test-bao-cao.sh" &gt;/dev/null &amp;&amp; ma=0 || ma=$?
echo "mã thoát: $ma"
tom_tat</code></pre>
<p>Run <code>chmod +x ci/*.sh 01-bao-cao.sh &amp;&amp; ./01-bao-cao.sh</code> (on Windows use WSL):</p>
<div class="out">=== 1. mọi test đều qua
mã thoát: 0
	&lt;testcase name="hai lịch chồng giờ thì trùng" time="0.000412" classname="test" file="./test/dat
	&lt;testcase name="lịch nối đuôi nhau thì không trùng" time="0.000071" classname="test" file="./te
	&lt;!-- tests 2 --&gt;
	&lt;!-- pass 2 --&gt;
	&lt;!-- fail 0 --&gt;
=== 2. thêm một test hỏng
mã thoát: 1
	&lt;testcase name="hai lịch chồng giờ thì trùng" time="0.000540" classname="test" file="./test/dat
	&lt;testcase name="lịch nối đuôi nhau thì không trùng" time="0.000082" classname="test" file="./te
	&lt;testcase name="tên phòng viết thường vẫn là một phòng" time="0.000777" classname="test" file="
		&lt;failure type="testCodeFailure" message="Expected values to be strictly equal:&amp;#10;&amp;#10;false 
	&lt;!-- tests 3 --&gt;
	&lt;!-- pass 2 --&gt;
	&lt;!-- fail 1 --&gt;</div>
<p>The script prints Vietnamese labels: part 1 is "all tests pass", part 2 is "add one failing test", and "mã thoát" means exit code. Measured on the authoring machine (macOS arm64, Node 26.8.1), one run; your <code>time</code> values will differ and Node 22 may write slightly different attributes. What matters: the failing test makes the script <strong>exit with code 1</strong>, and the XML file is <strong>still written</strong>, with the failing test's name and a <code>&lt;failure&gt;</code> element. The two facts travel separately: the exit code tells Jenkins the step failed, the XML tells what failed.</p>

<h3>junit: test reports, and red versus yellow</h3>
<p>The <code>junit</code> step (from the JUnit plugin) reads XML files matching a path pattern, stores the results with the run, and gives you a page listing failed tests and the trend across runs. This is the lesson's <code>Jenkinsfile</code>; save it in <code>b25</code>:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  options {
    buildDiscarder(logRotator(numToKeepStr: '20', artifactNumToKeepStr: '5'))
  }
  stages {
    stage('Install') {
      steps {
        sh 'npm ci'
      }
    }
    stage('Test') {
      steps {
        sh './ci/test-bao-cao.sh'
      }
      post {
        always {
          junit 'bao-cao/*.xml'
        }
      }
    }
    stage('Dong goi') {
      steps {
        sh './ci/dong-goi.sh'
        archiveArtifacts artifacts: 'dist/*.tgz', fingerprint: true
      }
    }
  }
  post {
    cleanup {
      deleteDir()
    }
    unstable {
      echo 'Vang: co test hong, mo tab Test Result'
    }
    failure {
      echo 'Do: mo Console Output, tim dong loi DAU TIEN'
    }
    fixed {
      echo 'Da xanh tro lai'
    }
    regression {
      echo 'Vua hong: luot truoc con xanh'
    }
    always {
      echo "Ket qua: &#36;{currentBuild.currentResult}"
    }
  }
}</code></pre>
<p>(Not run in this lesson — the authoring machine has no Jenkins. The messages are in Vietnamese: "Do" = red, "Vang" = yellow, "Da xanh tro lai" = green again, "Vua hong" = just broke, "Ket qua" = result.) The Install stage keeps the <code>npm ci</code> that <code>labflow</code> already uses. <code>junit</code> sits in <code>post { always }</code> <strong>of the Test stage</strong>. If you wrote it as a step after <code>sh</code> inside <code>steps</code>, then exactly when a test fails, <code>sh</code> has already stopped the stage and <code>junit</code> is never called: no report when you need it most. <code>buildDiscarder</code> was covered in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-2-dieu-kien">lesson 2.2</a>.</p>
<table>
<thead><tr><th>What happens</th><th>What junit does by default</th><th>Option that changes it</th></tr></thead>
<tbody>
<tr><td>The report has at least one failed test</td><td>Marks UNSTABLE</td><td><code>skipMarkingBuildUnstable: true</code></td></tr>
<tr><td>No report file, or an empty report</td><td>Fails the build</td><td><code>allowEmptyResults: true</code></td></tr>
<tr><td>All tests pass</td><td>Leaves the result alone</td><td></td></tr>
</tbody>
</table>
<p>So why do many people see a failing test turn the build <em>red</em> rather than yellow? Because two things grade it:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">sh</span><span class="lz-v">A non-zero exit fails the step, the build becomes FAILURE.</span></div>
<div class="lz-layer"><span class="lz-k">junit</span><span class="lz-v">Sees failed tests in the XML and marks UNSTABLE.</span></div>
<div class="lz-layer"><span class="lz-k">Build result</span><span class="lz-v">Can only get worse. Once red it never goes back to yellow.</span></div>
</div>
<p>With the <code>Jenkinsfile</code> above, a failing test gives a <strong>red</strong> build. If you want yellow (say the team wants other checks to continue), wrap the test command in <code>catchError</code> (catch the error, then set the result you choose). Copy <code>Jenkinsfile</code> to <code>Jenkinsfile.vang</code> ("yellow") and replace the <code>sh</code> line of the Test stage:</p>
<pre><code class="language-text">        catchError(buildResult: 'UNSTABLE', stageResult: 'UNSTABLE') {
          sh './ci/test-bao-cao.sh'
        }</code></pre>
<p>Then copy <code>Jenkinsfile.vang</code> to <code>Jenkinsfile.vang-chan</code> ("yellow, blocking") and add one line to <code>options</code>:</p>
<pre><code class="language-text">  options {
    skipStagesAfterUnstable()
    buildDiscarder(logRotator(numToKeepStr: '20', artifactNumToKeepStr: '5'))
  }</code></pre>
<p>(Neither snippet is run in this lesson — they need Jenkins.) <code>skipStagesAfterUnstable()</code> means: once the build is yellow, skip the remaining stages. Do not use <code>sh './ci/test-bao-cao.sh || true'</code> to obtain yellow: it also swallows errors that have nothing to do with tests.</p>

<h3>Step by step 2: three files, three scenarios, which post runs</h3>
<p>Copy <code>doc-jf.mjs</code> from <code>jgc-lab/b21</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-1-cau-truc">lesson 2.1</a>) into <code>b25</code>, then save <code>02-post.mjs</code>:</p>
<pre><code class="language-javascript">// Walk a Jenkinsfile's stages and post blocks through a few scenarios.
// Usage: node 02-post.mjs   (reads Jenkinsfile, Jenkinsfile.vang, Jenkinsfile.vang-chan in the same folder)
import fs from 'node:fs';
import { docCay, ten, tim, tenStage } from './doc-jf.mjs';

const MUC = ['SUCCESS', 'UNSTABLE', 'FAILURE', 'ABORTED'];
const teHon = (a, b) =&gt; (MUC.indexOf(b) &gt; MUC.indexOf(a) ? b : a);   // a result only gets worse

// Documented order; whatever order the file uses, this is the order they run
const DIEU_KIEN = {
  always: () =&gt; true,
  changed: (nay, truoc) =&gt; nay !== truoc,
  fixed: (nay, truoc) =&gt; nay === 'SUCCESS' &amp;&amp; ['FAILURE', 'UNSTABLE'].includes(truoc),
  regression: (nay, truoc) =&gt; nay !== 'SUCCESS' &amp;&amp; truoc === 'SUCCESS',
  aborted: (nay) =&gt; nay === 'ABORTED',
  failure: (nay) =&gt; nay === 'FAILURE',
  success: (nay) =&gt; nay === 'SUCCESS',
  unstable: (nay) =&gt; nay === 'UNSTABLE',
  unsuccessful: (nay) =&gt; nay !== 'SUCCESS',
  cleanup: () =&gt; true,
};

function chayBuoc(nut, may, kq) {
  switch (ten(nut)) {
    case 'sh': {
      if (!nut.head.includes('test-bao-cao')) return kq;
      may.baoCao = may.kichBan.baoCao;                  // the test script writes (or does not write) a report
      return may.kichBan.maThoat === 0 ? kq : teHon(kq, 'FAILURE');
    }
    case 'catchError': {
      const sau = chayCacBuoc(nut.con, may, 'SUCCESS');
      return sau === 'SUCCESS' ? kq : teHon(kq, nut.head.match(/buildResult:&#92;s*'(&#92;w+)'/)[1]);
    }
    case 'junit':
      if (may.baoCao === null) return teHon(kq, 'FAILURE');      // no report file
      return may.baoCao &gt; 0 ? teHon(kq, 'UNSTABLE') : kq;
    case 'archiveArtifacts':
      may.daLuu = true;
      return kq;
    default: return kq;                                  // echo, deleteDir, npm ci
  }
}

// Once a step causes FAILURE, the later steps of the same block are skipped
const chayCacBuoc = (cacBuoc, may, kq) =&gt;
  cacBuoc.reduce((k, c) =&gt; (k === 'FAILURE' ? k : chayBuoc(c, may, k)), kq);

// nen: the build result from BEFORE this stage; a condition judges the worse of nen and kq
function post(nut, may, kq, truoc, nhatKy, nen = 'SUCCESS') {
  const khoi = tim(nut, 'post');
  for (const [loai, dung] of Object.entries(DIEU_KIEN)) {
    const k = khoi &amp;&amp; tim(khoi, loai);
    if (!k || !dung(teHon(nen, kq), truoc)) continue;
    nhatKy.push(loai);
    kq = chayCacBuoc(k.con, may, kq);
  }
  return kq;
}

function chay(chu, kichBan) {
  const p = tim(docCay(chu), 'pipeline');
  const chanVang = tim(p, 'options')?.con.some((c) =&gt; ten(c) === 'skipStagesAfterUnstable');
  const may = { kichBan, baoCao: null, daLuu: false };
  let kq = 'SUCCESS';
  const stages = [];
  for (const s of tim(p, 'stages').con) {
    if (kq === 'FAILURE' || (kq === 'UNSTABLE' &amp;&amp; chanVang)) { stages.push(&#96;&#36;{tenStage(s)}: bỏ qua&#96;); continue; }
    let rieng = chayCacBuoc(tim(s, 'steps').con, may, 'SUCCESS');
    rieng = post(s, may, rieng, kichBan.truoc, [], kq);
    kq = teHon(kq, rieng);
    stages.push(&#96;&#36;{tenStage(s)}: &#36;{rieng}&#96;);
  }
  const nhatKy = [];
  kq = post(p, may, kq, kichBan.truoc, nhatKy);
  console.log(&#96;  &#36;{kichBan.ten}&#96;);
  console.log(&#96;     &#36;{stages.join(' | ')}&#96;);
  console.log(&#96;     build &#36;{kq}; gói: &#36;{may.daLuu ? 'ĐÃ lưu' : 'không lưu'}; post: &#36;{nhatKy.join(' → ')}&#96;);
}

// maThoat: exit code of the test script; baoCao: failed tests in the report, null = no report
const KICH_BAN = [
  { ten: 'A. mọi test qua, lượt trước ĐỎ', maThoat: 0, baoCao: 0, truoc: 'FAILURE' },
  { ten: 'B. 1 test hỏng, lượt trước XANH', maThoat: 1, baoCao: 1, truoc: 'SUCCESS' },
  { ten: 'C. script chết trước khi có báo cáo', maThoat: 1, baoCao: null, truoc: 'SUCCESS' },
];

console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/syntax/#post và trang bước junit');
const doc = (tep) =&gt; fs.readFileSync(tep, 'utf8');
for (const tep of ['Jenkinsfile', 'Jenkinsfile.vang', 'Jenkinsfile.vang-chan']) {
  console.log(&#96;&#92;n&#36;{tep}&#96;);
  for (const kb of KICH_BAN) chay(doc(tep), kb);
}

// Control run: move the archive step into post { success } of the Dong goi stage (in memory only)
const doiChung = doc('Jenkinsfile.vang').replace(
  /&#92;n( +)(archiveArtifacts[^&#92;n]*)&#92;n( +)&#92;}/,
  '&#92;n$3}&#92;n$3post {&#92;n$1success {&#92;n$1  $2&#92;n$1}&#92;n$3}');
console.log('&#92;nĐối chứng: Jenkinsfile.vang, nhưng lưu gói trong post { success } của stage');
chay(doiChung, KICH_BAN[1]);</code></pre>
<p>Run <code>node 02-post.mjs</code>:</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/syntax/#post và trang bước junit

Jenkinsfile
  A. mọi test qua, lượt trước ĐỎ
     Install: SUCCESS | Test: SUCCESS | Dong goi: SUCCESS
     build SUCCESS; gói: ĐÃ lưu; post: always → fixed → cleanup
  B. 1 test hỏng, lượt trước XANH
     Install: SUCCESS | Test: FAILURE | Dong goi: bỏ qua
     build FAILURE; gói: không lưu; post: always → regression → failure → cleanup
  C. script chết trước khi có báo cáo
     Install: SUCCESS | Test: FAILURE | Dong goi: bỏ qua
     build FAILURE; gói: không lưu; post: always → regression → failure → cleanup

Jenkinsfile.vang
  A. mọi test qua, lượt trước ĐỎ
     Install: SUCCESS | Test: SUCCESS | Dong goi: SUCCESS
     build SUCCESS; gói: ĐÃ lưu; post: always → fixed → cleanup
  B. 1 test hỏng, lượt trước XANH
     Install: SUCCESS | Test: UNSTABLE | Dong goi: SUCCESS
     build UNSTABLE; gói: ĐÃ lưu; post: always → regression → unstable → cleanup
  C. script chết trước khi có báo cáo
     Install: SUCCESS | Test: FAILURE | Dong goi: bỏ qua
     build FAILURE; gói: không lưu; post: always → regression → failure → cleanup

Jenkinsfile.vang-chan
  A. mọi test qua, lượt trước ĐỎ
     Install: SUCCESS | Test: SUCCESS | Dong goi: SUCCESS
     build SUCCESS; gói: ĐÃ lưu; post: always → fixed → cleanup
  B. 1 test hỏng, lượt trước XANH
     Install: SUCCESS | Test: UNSTABLE | Dong goi: bỏ qua
     build UNSTABLE; gói: không lưu; post: always → regression → unstable → cleanup
  C. script chết trước khi có báo cáo
     Install: SUCCESS | Test: FAILURE | Dong goi: bỏ qua
     build FAILURE; gói: không lưu; post: always → regression → failure → cleanup

Đối chứng: Jenkinsfile.vang, nhưng lưu gói trong post { success } của stage
  B. 1 test hỏng, lượt trước XANH
     Install: SUCCESS | Test: UNSTABLE | Dong goi: SUCCESS
     build UNSTABLE; gói: không lưu; post: always → regression → unstable → cleanup</div>
<p>The output is in Vietnamese: A = "all tests pass, previous run red", B = "one test fails, previous run green", C = "script dies before a report exists"; "bỏ qua" means skipped; "gói: ĐÃ lưu / không lưu" means package archived / not archived. The simulation keeps: the order of the ten conditions, results only getting worse, the two defaults of <code>junit</code>, a stage's <code>post</code> also considering the build result, <code>catchError</code> and <code>skipStagesAfterUnstable</code>. It <strong>ignores</strong>: agents, checkout, errors from <code>archiveArtifacts</code> and <code>deleteDir</code>, aborts, and conditions not present in the file. Reading it:</p>
<ul>
<li>Scenario A: previous run red, now green, so <code>fixed</code> runs.</li>
<li>Scenario B with <code>Jenkinsfile</code>: red. With <code>Jenkinsfile.vang</code>: yellow, <strong>but the Dong goi (package) stage still runs</strong>. A package was just built from code with a failing test <strong>and archived</strong>. With <code>Jenkinsfile.vang-chan</code> it is blocked.</li>
<li>Scenario C: the script dies before producing a report. All three files go red, even the "yellow" one, because <code>junit</code> finds no file. That strict default is protecting you.</li>
<li>The last block ("Đối chứng" = control run): still <code>Jenkinsfile.vang</code> in scenario B, with only the archive step moved into the stage's <code>post { success }</code>. The stage still reports SUCCESS, yet the package is not archived.</li>
</ul>
<div class="callout danger"><p><strong>Yellow is not "almost green".</strong> By default the pipeline carries on while yellow. If a deploy stage follows, the failing test still reaches the server. If you choose yellow, add <code>skipStagesAfterUnstable()</code> or guard the dangerous stage with <code>when</code>. And never turn on <code>allowEmptyResults</code> just to "stop the red": a test suite that runs nothing will be green too.</p></div>

<h3>Step by step 3: an old report posing as the new run</h3>
<p><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-1-neu-da-hoc-gha">Lesson 1.1</a> showed that the workspace survives between builds. A test report is just another file in it. Save <code>03-bao-cao-cu.sh</code> ("old report"):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# The workspace is kept between runs: an OLD report can hide the NEW run.
# Usage: ./03-bao-cao-cu.sh [labflow-folder]
set -euo pipefail
day="$(cd "$(dirname "$0")" &amp;&amp; pwd)"
nguon="$(cd "&#36;{1:-$day/../labflow}" &amp;&amp; pwd)"
tam="$(mktemp -d)"
trap 'rm -rf "$tam"' EXIT

mot_job() { # $1 = label, $2 = "giu" (keep) or "xoa" (delete the report first)
  local ws="$tam/$2"
  rm -rf "$ws"
  cp -R "$nguon"/. "$ws"
  cd "$ws"
  cat &gt; chay-test.sh &lt;&lt;'SH'
set -eu
if [ "$1" = xoa ]; then rm -rf bao-cao; fi
mkdir -p bao-cao
node --check src/server.mjs
node --test --test-reporter=junit --test-reporter-destination=bao-cao/junit.xml test/*.test.mjs
SH
  echo "--- $1"
  for luot in 1 2; do
    # run 2: someone pushes a file with a syntax error; the script dies BEFORE tests run
    if [ "$luot" = 2 ]; then echo 'const (' &gt;&gt; src/server.mjs; fi
    sh chay-test.sh "$2" &gt; log.txt 2&gt;&amp;1 &amp;&amp; ma=0 || ma=$?     # like "|| true": the exit code is swallowed
    if [ -f bao-cao/junit.xml ]; then
      tong=$(grep -c '&lt;testcase' bao-cao/junit.xml || true)
      hong=$(grep -c '&lt;failure' bao-cao/junit.xml || true)
      echo "lượt $luot: script thoát $ma | báo cáo: $tong test, $hong hỏng"
    else
      echo "lượt $luot: script thoát $ma | KHÔNG có báo cáo"
    fi
  done
}

mot_job "A. không xoá báo cáo cũ" giu
mot_job "B. xoá báo cáo ở đầu script" xoa</code></pre>
<p>Run <code>chmod +x 03-bao-cao-cu.sh &amp;&amp; ./03-bao-cao-cu.sh</code>:</p>
<div class="out">--- A. không xoá báo cáo cũ
lượt 1: script thoát 0 | báo cáo: 2 test, 0 hỏng
lượt 2: script thoát 1 | báo cáo: 2 test, 0 hỏng
--- B. xoá báo cáo ở đầu script
lượt 1: script thoát 0 | báo cáo: 2 test, 0 hỏng
lượt 2: script thoát 1 | KHÔNG có báo cáo</div>
<p>A = "old report not deleted", B = "report deleted at the top of the script"; "lượt" means run, "hỏng" means failed. Node and the shell are real; there is no Jenkins. Look at run 2 of A: the script failed (code 1), yet the folder still holds a report saying "2 tests, 0 failed" from the previous run. If someone swallows the exit code, that file is all there is to grade. In B there is no report left, so <code>junit</code> has grounds to fail the build. Do not rely on the report reader to spot old files: <strong>delete the report folder right before running the tests</strong>.</p>

<h3>archiveArtifacts: keeping what the build produced</h3>
<p><code>archiveArtifacts</code> copies files from the workspace to the <strong>controller</strong> so they can be downloaded from the build page. Path patterns are relative to the workspace root; several patterns are separated by commas. According to the documentation, artifacts are normally kept as long as that build's log.</p>
<table>
<thead><tr><th>Parameter</th><th>Meaning</th></tr></thead>
<tbody>
<tr><td><code>artifacts</code></td><td>Pattern of files to keep, e.g. <code>dist/*.tgz</code>.</td></tr>
<tr><td><code>excludes</code></td><td>Pattern to leave out even if it matched above.</td></tr>
<tr><td><code>allowEmptyArchive</code></td><td>By default, matching no file fails the build; turned on, it only warns.</td></tr>
<tr><td><code>fingerprint</code></td><td>Records a <em>fingerprint</em> (a hash of the file content) so you can trace which builds the file passed through.</td></tr>
</tbody>
</table>
<p>Save <code>04-artifact.mjs</code> in <code>b25</code> (it reads <code>ci/dong-goi.sh</code>):</p>
<pre><code class="language-javascript">// Choosing files to keep: what does a broad pattern save? Real tar package; pattern matching is simulated.
// Usage: node 04-artifact.mjs [labflow-folder]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';

const nguon = path.resolve(process.argv[2] ?? '../labflow');
const ws = fs.mkdtempSync(path.join(os.tmpdir(), 'jgc25-'));
try {
  fs.cpSync(nguon, ws, { recursive: true });
  fs.copyFileSync('ci/dong-goi.sh', path.join(ws, 'ci/dong-goi.sh'));
  fs.writeFileSync(path.join(ws, '.env'), 'MAT_KHAU_DB=chuoi-gia-de-minh-hoa&#92;n');   // FAKE secret
  execFileSync(path.join(ws, 'ci/dong-goi.sh'), { env: { ...process.env, BUILD_NUMBER: '41', COPYFILE_DISABLE: '1' } });

  const tep = fs.readdirSync(ws, { recursive: true })
    .filter((t) =&gt; fs.statSync(path.join(ws, t)).isFile() &amp;&amp; !t.startsWith('.git' + path.sep))
    .map((t) =&gt; t.split(path.sep).join('/')).sort();

  // Ant-style patterns: * does not cross /, **/ matches any depth
  const khop = (mau, t) =&gt; new RegExp('^' + mau.split(/(&#92;*&#92;*&#92;/&#92;*|&#92;*)/).map((m) =&gt;
    m === '**/*' ? '(?:.*/)?[^/]*' : m === '*' ? '[^/]*' : m.replace(/[.]/g, '&#92;&#92;.')).join('') + '$').test(t);

  console.log('MÔ PHỎNG (không phải Jenkins thật) — mẫu tệp theo trang bước archiveArtifacts (kiểu Ant)');
  console.log(&#96;workspace có &#36;{tep.length} tệp&#96;);
  for (const mau of ['dist/*.tgz', '*.tgz', '**/*']) {
    const ds = tep.filter((t) =&gt; khop(mau, t));
    const ghiChu = ds.length === 0 ? '  → mặc định: bước HỎNG (không có gì để lưu)'
      : ds.includes('.env') ? '  → có .env trong số này!' : '';
    console.log(&#96;'&#36;{mau}': &#36;{ds.length} tệp&#36;{ghiChu}&#96;);
  }

  console.log('&#92;nbên trong gói (tar thật):');
  const goi = path.join(ws, 'dist/labflow-41.tgz');
  console.log(execFileSync('tar', ['-tzf', goi], { encoding: 'utf8' }).trim());

  const bam = (t) =&gt; createHash('sha256').update(fs.readFileSync(t)).digest('hex').slice(0, 16);
  const banTai = path.join(ws, 'ban-tai-ve.tgz');
  fs.copyFileSync(goi, banTai);
  console.log(&#96;&#92;ndấu vân tay gói gốc   : &#36;{bam(goi)}&#96;);
  console.log(&#96;dấu vân tay bản tải về: &#36;{bam(banTai)}&#96;);
  fs.appendFileSync(banTai, 'x');
  console.log(&#96;thêm đúng 1 byte      : &#36;{bam(banTai)}&#96;);
} finally {
  fs.rmSync(ws, { recursive: true, force: true });
}</code></pre>
<p>Run <code>node 04-artifact.mjs</code> inside <code>b25</code>:</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — mẫu tệp theo trang bước archiveArtifacts (kiểu Ant)
workspace có 15 tệp
'dist/*.tgz': 1 tệp
'*.tgz': 0 tệp  → mặc định: bước HỎNG (không có gì để lưu)
'**/*': 15 tệp  → có .env trong số này!

bên trong gói (tar thật):
package.json
src/
src/dat-phong.mjs
src/server.mjs

dấu vân tay gói gốc   : eac7ef894d785884
dấu vân tay bản tải về: eac7ef894d785884
thêm đúng 1 byte      : 0a92ac8b92c4b942</div>
<p>One run on the authoring machine; your file count and hashes may differ (a rebuilt package hashes differently). The Vietnamese lines say: the workspace has 15 files; <code>*.tgz</code> matches nothing so the step fails by default; <code>**/*</code> includes <code>.env</code>; then the package listing and the fingerprints of the original, the downloaded copy, and the copy with one extra byte. Three lessons:</p>
<ul>
<li><code>*.tgz</code> does not reach into subfolders, so it misses the package in <code>dist/</code>.</li>
<li><code>**/*</code> takes everything, including <code>.env</code> (a fake secret here). Files listed in <code>.gitignore</code> are still archived, because this step looks at the disk, not at Git.</li>
<li>Same content, same fingerprint; one byte off and it is completely different. That is how you answer "which build produced the package running on staging".</li>
</ul>
<p>Three ways to carry files, do not confuse them:</p>
<table>
<thead><tr><th>Way</th><th>For whom</th><th>How long it lives</th></tr></thead>
<tbody>
<tr><td><code>stash</code>/<code>unstash</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-3-song-song">lesson 2.3</a>)</td><td>Another stage of the same run</td><td>By default gone when the run ends</td></tr>
<tr><td><code>archiveArtifacts</code></td><td>People who download and compare</td><td>Follows build history (<code>buildDiscarder</code>)</td></tr>
<tr><td>Registry / package repository (Docker registry, Nexus, Artifactory…)</td><td>Deployment systems, other projects</td><td>The repository's policy</td></tr>
</tbody>
</table>
<p>The controller disk is not a release repository. Every build adds another copy and the disk fills up (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-3-jenkins-home">lesson 1.3</a>). <code>artifactNumToKeepStr: '5'</code> in the lesson file keeps artifacts for fewer builds than the number of logs kept.</p>

<h3>Cleaning the workspace: deleteDir, cleanWs and when not to</h3>
<p>Lesson 1.1 taught why leftovers make builds falsely green, and cleaning at the <em>start</em>. What is new here is cleaning at the <em>end</em>:</p>
<table>
<thead><tr><th>Way</th><th>Built in?</th><th>What it does</th></tr></thead>
<tbody>
<tr><td><code>deleteDir()</code></td><td>A basic Pipeline step</td><td>Recursively deletes the current directory.</td></tr>
<tr><td><code>cleanWs()</code></td><td>Needs the Workspace Cleanup plugin</td><td>Selective deletion by pattern and by build result.</td></tr>
<tr><td><code>git clean -fdx</code></td><td>A Git command</td><td>Removes what Git does not track.</td></tr>
</tbody>
</table>
<p>A common setup: keep the workspace of a failed build so you can inspect it, otherwise delete but spare <code>node_modules</code>:</p>
<pre><code class="language-text">post {
  cleanup {
    cleanWs(
      cleanWhenFailure: false,
      deleteDirs: true,
      patterns: [[pattern: 'node_modules/**', type: 'EXCLUDE']]
    )
  }
}</code></pre>
<p>(Not run in this lesson — it needs Jenkins and the plugin.) According to the plugin page, when only an exclude pattern is given, everything else is deleted. Keeping <code>node_modules</code> is also keeping something old: <code>npm ci</code> removes it before installing, so for speed cache npm's download store instead of relying on a leftover folder.</p>
<p><em>What if</em> the pipeline declares <code>agent none</code>? The pipeline-level <code>post</code> then has no workspace, so <code>junit</code>, <code>archiveArtifacts</code> or <code>deleteDir</code> placed there cannot do their job. Move them into the <code>post</code> of each stage that has an agent. "Clean up whatever happens" is the same idea as the shell's <code>trap</code>, covered in <a href="/courses/linux-bash/learn?lessonSlug=lnx-7-3-trap-don-dep">Linux 7.3</a>.</p>

<h3>The three platforms side by side</h3>
<p>The same work for GitLab CI; save as <code>b25/.gitlab-ci.yml</code>:</p>
<pre><code class="language-yaml">stages: [test, build]

default:
  image: node:22
  tags: [jgc-lab]

test:
  stage: test
  script:
    - ./ci/test-bao-cao.sh
  after_script:
    - echo "job test ket thuc voi $CI_JOB_STATUS"
  artifacts:
    when: always
    reports:
      junit: bao-cao/junit.xml
    expire_in: 1 week

dong-goi:
  stage: build
  script:
    - ./ci/dong-goi.sh
  artifacts:
    paths:
      - dist/*.tgz
    expire_in: 2 weeks</code></pre>
<p>And for GitHub Actions; save as <code>b25/github-ci.yml</code> (for comparison; do not overwrite your existing workflow):</p>
<pre><code class="language-yaml">name: ci-bao-cao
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
      - run: ./ci/test-bao-cao.sh
      - run: ./ci/dong-goi.sh
      - if: always()
        uses: actions/upload-artifact@v4
        with:
          name: bao-cao-test
          path: bao-cao/junit.xml
          retention-days: 7
      - uses: actions/upload-artifact@v4
        with:
          name: goi
          path: dist/*.tgz
          retention-days: 14</code></pre>
<p>Install the YAML parser once (<code>npm install js-yaml@4</code> in <code>jgc-lab</code>) and save <code>05-ba-nen.mjs</code> ("three platforms"):</p>
<pre><code class="language-javascript">// Read .gitlab-ci.yml: what is uploaded when a job is green or red? Then lint the workflow with the real actionlint.
// Usage: node 05-ba-nen.mjs   (needs js-yaml; actionlint is optional)
import fs from 'node:fs';
import yaml from 'js-yaml';
import { spawnSync } from 'node:child_process';

const ci = yaml.load(fs.readFileSync('.gitlab-ci.yml', 'utf8'));
console.log('MÔ PHỎNG (không phải GitLab Runner thật) — quy tắc theo docs.gitlab.com/ci/yaml (artifacts)');
console.log('khoá cấp cao: ' + Object.keys(ci).join(', '));
for (const [ten, job] of Object.entries(ci)) {
  if (!job?.script) continue;
  const a = job.artifacts ?? {};
  const khi = a.when ?? 'on_success';
  console.log(&#96;&#92;njob &#36;{ten} (artifacts:when = &#36;{khi})&#96;);
  for (const xanh of [true, false]) {
    const tai = [];
    if (a.paths &amp;&amp; (khi === 'always' || (khi === 'on_success') === xanh)) tai.push(...a.paths);
    // files listed in artifacts:reports are always uploaded, green or red
    for (const [loai, tep] of Object.entries(a.reports ?? {})) tai.push(&#96;báo cáo &#36;{loai} &#36;{tep}&#96;);
    console.log(&#96;  job &#36;{xanh ? 'xanh' : 'đỏ  '}: &#36;{tai.join(', ') || '(không tải gì)'}&#96;);
  }
}

const r = spawnSync('actionlint', ['-no-color', 'github-ci.yml'], { encoding: 'utf8' });
console.log(r.error ? '&#92;nactionlint: chưa cài, bỏ qua'
  : &#96;&#92;nactionlint github-ci.yml: mã thoát &#36;{r.status}&#36;{r.stdout ? '&#92;n' + r.stdout.trim() : ', không có lỗi'}&#96;);</code></pre>
<p>Run <code>node 05-ba-nen.mjs</code> inside <code>b25</code>:</p>
<div class="out">MÔ PHỎNG (không phải GitLab Runner thật) — quy tắc theo docs.gitlab.com/ci/yaml (artifacts)
khoá cấp cao: stages, default, test, dong-goi

job test (artifacts:when = always)
  job xanh: báo cáo junit bao-cao/junit.xml
  job đỏ  : báo cáo junit bao-cao/junit.xml

job dong-goi (artifacts:when = on_success)
  job xanh: dist/*.tgz
  job đỏ  : (không tải gì)

actionlint github-ci.yml: mã thoát 0, không có lỗi</div>
<p>"Job xanh/đỏ" means green/red job, "không tải gì" means nothing uploaded, "không có lỗi" means no errors. The GitLab part is a simulation; actionlint is real but only checks syntax and types, it does not run the workflow. Four of the lesson's shell scripts were also really linted (zero warnings):</p>
<div class="out">shellcheck: 0 cảnh báo (test-bao-cao.sh, dong-goi.sh, 01-bao-cao.sh, 03-bao-cao-cu.sh)</div>
<table>
<thead><tr><th>Idea</th><th>Jenkins</th><th>GitLab CI</th><th>GitHub Actions</th></tr></thead>
<tbody>
<tr><td>Do it even on failure</td><td><code>post { always }</code></td><td><code>after_script</code>, <code>artifacts:when: always</code></td><td><code>if: always()</code></td></tr>
<tr><td>Test report</td><td><code>junit</code></td><td><code>artifacts:reports:junit</code></td><td>No dedicated syntax key; upload the file or use an action</td></tr>
<tr><td>Does a failed test in the XML turn the job red?</td><td>It turns it yellow (UNSTABLE)</td><td>No; the script must exit non-zero</td><td>No; the step must exit non-zero</td></tr>
<tr><td>Keep files</td><td><code>archiveArtifacts</code></td><td><code>artifacts:paths</code> + <code>expire_in</code></td><td><code>upload-artifact</code> + <code>retention-days</code></td></tr>
</tbody>
</table>
<p>GitLab has no "yellow" equal to UNSTABLE; the closest is a job allowed to fail (<code>allow_failure</code>). An error in <code>after_script</code> does not change the job's exit code. GitLab artifacts are also passed to jobs of later stages, which is <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-2-cache-artifacts">lesson 7.2</a>. On GitHub, real projects should pin actions by SHA; tags are used here for readability.</p>

<h3>What if: reading an unfamiliar build quickly</h3>
<table>
<thead><tr><th>Symptom</th><th>Check first</th></tr></thead>
<tbody>
<tr><td>A test failed but there is no test result page</td><td><code>junit</code> is in <code>steps</code> after the test command instead of in <code>post</code>.</td></tr>
<tr><td>Red at the <code>junit</code> step, yet tests pass</td><td>Wrong path pattern, or the script writes no file.</td></tr>
<tr><td>Red at the archive step</td><td>The pattern matches no file (<code>*.tgz</code> versus <code>dist/*.tgz</code>).</td></tr>
<tr><td>Green but far fewer tests</td><td>Tests are being skipped, or the test file pattern no longer matches.</td></tr>
<tr><td>Yellow build, the packaging stage ran but there is no artifact</td><td>The archive step is in <code>post { success }</code>.</td></tr>
<tr><td>Agent out of disk</td><td>Many branch workspaces never cleaned.</td></tr>
</tbody>
</table>
<p>For email or chat messages, <code>fixed</code> and <code>regression</code> let you notify only when the state changes; see <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-4-thong-bao-giao-dien">lesson 5.4</a>.</p>

<h3>The attacker's view: "just uploading a report" and "just a download"</h3>
<p>Post-build work is often seen as harmless and gets little review. A real incident: according to <a href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">Codecov's security update page (2021)</a>, the Bash Uploader script (which sends test coverage reports to the service) was modified to send CI environment variables, secrets included, elsewhere; customers had to rotate all their CI secrets. Defences:</p>
<ul>
<li>Do not download a script from the internet and run it straight away in <code>post</code>. Use a pinned, verifiable version.</li>
<li>Give a secret only to the step that needs it.</li>
<li>Treat artifacts as readable by many: whoever can view the job can usually download them. Archive with a narrow pattern, never <code>**/*</code>.</li>
<li>Logs and test reports may also contain tokens or real data printed when a test fails. Test with fake data.</li>
<li>If a secret ends up in an artifact: <strong>change the secret first</strong>, then delete the artifact.</li>
</ul>

<h3>cuongthai.com: what is done by hand today</h3>
<div class="note-ct"><p>cuongthai.com does not use Jenkins: GitHub Actions only runs lint and type checks, and deployment is a script run by hand. Parts of this lesson already exist in another form. The post-deploy smoke test is a "final check": if a core route returns 404, the deploy counts as broken. Disk clean-up is a weekly scheduled job. Disk space is a real issue: on 18/08/2026 a deploy died midway with <code>no space left on device</code>, and the build cache once grew to 7.6 GB on the very disk holding PostgreSQL. With one person and one VPS, the Docker image in the registry already is the "artifact"; no extra repository is needed. JUnit reports and test trend pages are worth setting up when several people push code and need to know quickly who broke what.</p></div>

<h3>How companies do it</h3>
<ul>
<li>Every test stage has <code>post { always { junit … } }</code>; the Jenkinsfile is reviewed like code.</li>
<li>The team agrees on one policy: failing test means red (simple, safe), or yellow plus a blocked deploy. Not a different habit per repository.</li>
<li>Release packages go to a registry or package repository; Jenkins keeps only reports and a few recent artifacts.</li>
<li>Workspace clean-up and <code>buildDiscarder</code> are usually built into a shared template (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-1-shared-library">shared library</a>), or agents are single-use (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-1-docker-agent">chapter 3</a>).</li>
<li>Typical intern tasks: "add a test report to this job", "the agent is out of disk, find which job never cleans", "a test failed but the build still deployed, why".</li>
</ul>

<h3>What interviewers ask</h3>
<p><strong>1. (Intern/fresher) "How do always and cleanup differ?"</strong></p>
<ul>
<li><em>Sample answer:</em> Both run whatever the result; <code>always</code> is evaluated first, <code>cleanup</code> after every other condition. Record evidence in <code>always</code>, delete in <code>cleanup</code>.</li>
<li><em>Follow-up: "why does the order matter?"</em> Deleting early leaves later saving steps with nothing.</li>
<li><em>Common mistake:</em> believing they run in the order written in the file.</li>
</ul>
<p><strong>2. (Intern/fresher) "UNSTABLE versus FAILURE?"</strong></p>
<ul>
<li><em>Sample answer:</em> FAILURE means a step failed; UNSTABLE means it finished but with a problem, usually <code>junit</code> seeing failed tests.</li>
<li><em>Follow-up: "why is your build still red when a test fails?"</em> The test command exits non-zero, so <code>sh</code> turned it red first and results do not go back to yellow.</li>
<li><em>Common mistake:</em> suggesting <code>|| true</code> without mentioning the risk.</li>
</ul>
<p><strong>3. (1–2 years) "stash, archiveArtifacts and a registry: when each?"</strong></p>
<ul>
<li><em>Sample answer:</em> stash moves small files between stages of one run; archive is for people to download and trace; a registry is for deployment and sharing.</li>
<li><em>Follow-up: "why not deploy straight from Jenkins artifacts?"</em> The controller becomes a shared point of failure, its disk bloats, and artifacts are removed with build history.</li>
<li><em>Common mistake:</em> treating the workspace as storage.</li>
</ul>
<p><strong>4. (3+ years) "Design the post-build part for 50 repositories."</strong></p>
<ul>
<li><em>Sample answer:</em> A versioned shared template: mandatory reports, one red/yellow policy, narrow artifact patterns, retention limits, clean-up by default, notify only on state change.</li>
<li><em>Follow-up: "how do you detect a repository whose tests run nothing?"</em> Keep <code>allowEmptyResults</code> off by default and watch the test count across runs.</li>
<li><em>Common mistake:</em> talking only about tools, not about policy.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>In <code>b25</code>, run <code>./01-bao-cao.sh</code> and <code>node 02-post.mjs</code>.</li>
<li>Copy <code>ci/test-bao-cao.sh</code> and <code>ci/dong-goi.sh</code> into <code>labflow/ci/</code>, replace <code>labflow/Jenkinsfile</code> with the lesson file, add the lines <code>bao-cao/</code> and <code>dist/</code> to <code>.gitignore</code>. The new file keeps Install and Test, adds the Dong goi (package) stage, and leaves out only the Smoke stage to stay short; add Smoke back afterwards. <code>npm ci</code> needs a committed <code>package-lock.json</code>, which your <code>labflow</code> already has. Commit with execute permission on both scripts, then push.</li>
<li>In Jenkins, check the JUnit plugin is installed (Manage Jenkins → Plugins), then build the <code>labflow</code> job.</li>
<li>Run <code>node ../b25/them-test-hong.mjs .</code> inside <code>labflow</code>, commit, push, build again.</li>
<li>Replace the <code>sh</code> line of the Test stage with the <code>catchError</code> block, push, build. Then add <code>skipStagesAfterUnstable()</code> and build once more.</li>
</ol>
<pre><code class="language-bash">cd jgc-lab/labflow
cp ../b25/ci/*.sh ci/
cp ../b25/Jenkinsfile Jenkinsfile
printf '%s&#92;n' 'bao-cao/' 'dist/' &gt;&gt; .gitignore
git add -A
git update-index --chmod=+x ci/test-bao-cao.sh ci/dong-goi.sh
git commit -m "them bao cao test va artifact"
git push</code></pre>
<p><strong>Done when:</strong> step 3 is green, the build page has test results (2 tests) and a downloadable <code>.tgz</code>; step 4 is red, the packaging stage is skipped, and the test result page names the failing test; step 5 is first yellow <em>and</em> still has a package, then yellow with no package.</p></div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Jenkins) — on your machine you should see:</strong> in step 3, log lines from <code>junit</code> and from the archive step; in step 4, the console prints <code>Do: mo Console Output…</code> from the <code>failure</code> block, plus <code>Vua hong…</code> if the previous run was green. <strong>Done when:</strong> as above. Afterwards, remove the failing test (delete <code>test/ten-phong.test.mjs</code>).</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">post</span><span class="v">Block that runs after a stage or pipeline, by condition.</span></div>
<div class="kv"><span class="k">UNSTABLE</span><span class="v">Yellow result, usually from failing tests.</span></div>
<div class="kv"><span class="k">Reporter</span><span class="v">The part of a test runner that decides the output format.</span></div>
<div class="kv"><span class="k">JUnit XML</span><span class="v">A report file listing each test for machines to read.</span></div>
<div class="kv"><span class="k">Artifact</span><span class="v">A file kept after the build ends.</span></div>
<div class="kv"><span class="k">Fingerprint</span><span class="v">A hash of content, used to trace a file.</span></div>
<div class="kv"><span class="k">Workspace</span><span class="v">The folder a build runs in on the agent; it does not clean itself.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li><code>post</code> exists at stage and pipeline level; conditions run in a fixed order, <code>always</code> first and <code>cleanup</code> last; a stage's <code>success</code> does not run once the build is yellow.</li>
<li>Put <code>junit</code> in <code>post { always }</code> so a failing test still produces a report.</li>
<li>A failing <code>sh</code> gives red; only <code>junit</code> seeing failures gives yellow, and yellow carries on unless blocked.</li>
<li>Delete old reports before testing, and keep the default "no report means failure".</li>
<li>Use narrow patterns with <code>archiveArtifacts</code>; releases belong in a registry, not on the controller disk.</li>
<li>Clean in <code>cleanup</code>, after the evidence has been collected.</li>
</ul>

<h3>Sources and further reading</h3>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/syntax/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline Syntax</span><span class="lc-sub">The post section: ten conditions and their order; skipStagesAfterUnstable.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/pipeline/steps/junit/" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">Jenkins — JUnit plugin steps</span><span class="lc-sub">Parameters of the junit step.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/pipeline/steps/core/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Core steps</span><span class="lc-sub">archiveArtifacts and fingerprint.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/ws-cleanup/" target="_blank" rel="noopener">
  <span class="lc-ico">🧹</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Workspace Cleanup plugin</span><span class="lc-sub">cleanWs, delete and exclude patterns.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/test.html" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js — Test runner</span><span class="lc-sub">The junit reporter and using several reporters.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/testing/unit_test_reports/" target="_blank" rel="noopener">
  <span class="lc-ico">🦊</span>
  <span class="lc-body"><span class="lc-title">GitLab — Unit test reports</span><span class="lc-sub">artifacts:reports:junit and why it does not change job status.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Codecov — Security update 2021</span><span class="lc-sub">Codecov's own account of the modified uploader script.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.5 · Chuyện xảy ra sau các stage</span>
<h2>Build đỏ vẫn phải để lại bằng chứng: khối post quyết định cái gì được ghi lại, cái gì được giữ và cái gì bị dọn</h2>
<p class="lead">Bài này trả lời: stage hỏng rồi thì lệnh dọn dẹp còn chạy không; làm sao Jenkins hiện đúng tên test hỏng thay vì vài trăm dòng log; tệp build ra cất ở đâu; và dọn workspace (thư mục làm việc trên agent) lúc nào. Học xong bạn viết được khối <code>post</code> có <code>junit</code>, <code>archiveArtifacts</code> và dọn dẹp đúng thứ tự.</p>

<p>Tình huống tuần đầu thực tập: mentor hỏi "test nào hỏng?". Bạn mở build đỏ, kéo Console Output (nhật ký chữ của lượt build) từ trên xuống, mất mười phút. Một pipeline viết tốt trả lời câu đó ngay trên trang build: tên test, thông báo lỗi, và gói tệp để tải về thử.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-5-4-artifact">GitHub Actions 5.4 — Artifact</a> và <a href="/courses/testing/learn?lessonSlug=tst-9-2-bao-cao">Testing 9.2 — Báo cáo, annotation và artifact</a>: <em>artifact</em> (tệp kết quả được giữ lại sau khi máy build đã xong việc) và báo cáo test để máy đọc được. Bài này không dạy lại ý đó. Nó đi vào cách Jenkins làm: khối <code>post</code>, bước <code>junit</code>, <code>archiveArtifacts</code>, và workspace không tự biến mất.</p></div>

<p>Cần lab ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a> và khung <code>stages</code>/<code>steps</code> ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-1-cau-truc">bài 2.1</a>. Tạo thư mục <code>jgc-lab/b25</code> (cạnh <code>jgc-lab/labflow</code>), trong đó có thư mục con <code>ci</code>.</p>

<h3>Liên tưởng: xe về bến</h3>
<p>Ở tổng đài taxi, chuyến xe kết thúc kiểu gì thì tài xế cũng phải làm vài việc. Chuyến nào cũng ghi sổ. Chuyến gặp sự cố thì gọi báo điều phối. Chuyến trôi chảy thì nộp biên lai. Sau cùng, ai cũng dọn xe cho khách kế tiếp. Khối <code>post</code> (sau đó) là tờ dặn việc lúc về bến.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">steps chạy</span><span class="lz-d">Test, đóng gói. Một bước hỏng thì các bước sau trong stage bị bỏ.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">post của stage</span><span class="lz-d">Chạy ngay sau stage đó, trên agent của stage. Hợp để đọc báo cáo test.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">stage kế tiếp</span><span class="lz-d">Chạy hay bị bỏ qua tuỳ kết quả hiện tại của build.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">post của pipeline</span><span class="lz-d">Chạy sau tất cả: thông báo, tổng kết, dọn workspace.</span></div>
</div>
<p><code>post</code> được đặt ở hai chỗ: ngay trong <code>pipeline</code> và trong từng <code>stage</code>. Nó không bắt buộc, nhưng pipeline thật gần như luôn có.</p>

<h3>always, success, failure, unstable, cleanup: mười điều kiện và thứ tự của chúng</h3>
<p>Mỗi khối con trong <code>post</code> là một <em>condition</em> (điều kiện): "chỉ làm khi…". Trước hết cần biết một build có thể kết thúc ra sao:</p>
<div class="kv-grid">
<div class="kv"><span class="k">SUCCESS (xanh)</span><span class="v">Mọi thứ đạt.</span></div>
<div class="kv"><span class="k">UNSTABLE (vàng, chưa ổn)</span><span class="v">Pipeline chạy được nhưng có điều đáng lo, thường là có test hỏng.</span></div>
<div class="kv"><span class="k">FAILURE (đỏ)</span><span class="v">Một bước hỏng.</span></div>
<div class="kv"><span class="k">ABORTED (bị huỷ)</span><span class="v">Ai đó bấm dừng, hoặc bị dừng giữa chừng, ví dụ hết giờ.</span></div>
</div>
<p>Trang Pipeline Syntax ghi rõ: các khối điều kiện chạy <strong>theo đúng thứ tự trong bảng dưới</strong>, không theo thứ tự bạn viết trong tệp.</p>
<table>
<thead><tr><th>#</th><th>Điều kiện</th><th>Chạy khi</th></tr></thead>
<tbody>
<tr><td>1</td><td><code>always</code> (luôn luôn)</td><td>Kết quả nào cũng chạy.</td></tr>
<tr><td>2</td><td><code>changed</code> (đã đổi)</td><td>Kết quả khác lượt chạy trước.</td></tr>
<tr><td>3</td><td><code>fixed</code> (đã sửa)</td><td>Lượt này xanh, lượt trước đỏ hoặc vàng.</td></tr>
<tr><td>4</td><td><code>regression</code> (tụt lùi)</td><td>Lượt này đỏ, vàng hoặc bị huỷ, lượt trước xanh.</td></tr>
<tr><td>5</td><td><code>aborted</code></td><td>Lượt này bị huỷ.</td></tr>
<tr><td>6</td><td><code>failure</code></td><td>Lượt này đỏ.</td></tr>
<tr><td>7</td><td><code>success</code></td><td>Lượt này xanh.</td></tr>
<tr><td>8</td><td><code>unstable</code></td><td>Lượt này vàng.</td></tr>
<tr><td>9</td><td><code>unsuccessful</code> (không thành công)</td><td>Mọi kết quả khác xanh.</td></tr>
<tr><td>10</td><td><code>cleanup</code> (dọn dẹp)</td><td>Sau mọi điều kiện khác, kết quả nào cũng chạy.</td></tr>
</tbody>
</table>
<p>Hai điều hay nhầm. Thứ nhất, <code>always</code> và <code>cleanup</code> đều "luôn chạy", nhưng <code>always</code> chạy <em>đầu tiên</em> còn <code>cleanup</code> chạy <em>cuối cùng</em>. Thứ hai, vì <code>always</code> đứng trước, một bước trong nó làm kết quả xấu đi thì các điều kiện đứng sau xét trên kết quả mới.</p>
<h4>post của stage cũng nhìn kết quả của cả build</h4>
<p>Viết <code>post { success }</code> trong một stage, dễ tưởng nó có nghĩa "stage này xanh". Không phải. Jenkins gộp kết quả của stage với kết quả build đang có, rồi lấy cái <strong>xấu hơn</strong> để xét điều kiện. Nói gọn: <strong><code>success</code> của stage không chạy nếu stage trước đã làm build vàng</strong>, dù mọi bước trong stage này đều qua. Ví dụ, giả sử bước lưu gói được đặt trong <code>post { success }</code> của stage đóng gói:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Stage Test</span><span class="lz-t">build thành vàng</span><span class="lz-d">Có một test hỏng, được bọc để không làm đỏ.</span></div>
<div class="lz-step"><span class="lz-k">Stage đóng gói: steps</span><span class="lz-t">vẫn chạy, qua</span><span class="lz-d">Gói được tạo trong workspace.</span></div>
<div class="lz-step"><span class="lz-k">Stage đóng gói: post success</span><span class="lz-t">bị bỏ qua</span><span class="lz-d">Stage xanh + build vàng = xét là vàng. Gói không được lưu.</span></div>
<div class="lz-step"><span class="lz-k">Pipeline: cleanup</span><span class="lz-t">xoá workspace</span><span class="lz-d">Gói mất luôn, không có thông báo lỗi nào.</span></div>
</div>
<p>Vì vậy <code>Jenkinsfile</code> của bài đặt <code>archiveArtifacts</code> ngay trong <code>steps</code>, sau lệnh đóng gói: lệnh đó hỏng thì bước lưu bị bỏ, còn nó qua thì gói được lưu, build đang xanh hay vàng cũng vậy. Hành vi này đọc từ mã nguồn của plugin Declarative (và được nêu trong <a href="https://github.com/jenkinsci/pipeline-model-definition-plugin/issues/1421" target="_blank" rel="noopener">issue #1421</a>), chưa chạy trên Jenkins.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Ghi bằng chứng — always</div><div class="lz-nsub">Đọc báo cáo test, lưu log. Có thể làm kết quả đổi từ xanh sang vàng.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Phản ứng theo kết quả — fixed, regression, failure, success, unstable</div><div class="lz-nsub">Báo người cần biết, làm những việc chỉ hợp với một kết quả.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Dọn — cleanup</div><div class="lz-nsub">Xoá sau khi đã lấy xong mọi thứ cần lấy.</div></div></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dọn workspace trong <code>always</code>.</strong> <code>always</code> chạy trước <code>success</code>, <code>failure</code> và các điều kiện khác. Nếu nó xoá thư mục, bước lưu tệp hay đọc log ở điều kiện sau sẽ không còn gì để lấy. Cách tránh: việc xoá đặt trong <code>cleanup</code>, đúng chỗ sinh ra cho nó.</p></div>

<h3>Chạy thử từng bước 1: tạo báo cáo JUnit từ test Node</h3>
<p><em>JUnit XML</em> là một kiểu tệp XML ghi từng test: tên, thời gian, qua hay hỏng và hỏng vì gì. Tên lấy từ thư viện test JUnit của Java, nhưng nhiều công cụ của ngôn ngữ khác cũng ghi được kiểu này. Với Node, bộ chạy test có sẵn <em>reporter</em> (bộ xuất báo cáo) tên <code>junit</code>. Lưu <code>ci/test-bao-cao.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Chạy test và ghi thêm báo cáo JUnit vào bao-cao/junit.xml
set -euo pipefail
cd "$(dirname "$0")/.."

rm -rf bao-cao            # báo cáo của lượt TRƯỚC không được sống sót
mkdir -p bao-cao          # Node không tự tạo thư mục đích

node --test &#92;
  --test-reporter=dot   --test-reporter-destination=stdout &#92;
  --test-reporter=junit --test-reporter-destination=bao-cao/junit.xml &#92;
  test/*.test.mjs</code></pre>
<p>Ba chi tiết cần để ý:</p>
<ul>
<li>Khi dùng hai reporter, mỗi cái phải có một đích (<code>--test-reporter-destination</code>), ghép theo thứ tự viết. <code>dot</code> in dấu chấm ra màn hình cho người, <code>junit</code> ghi tệp cho máy.</li>
<li><code>mkdir -p bao-cao</code> không phải thừa. Lúc soạn, bỏ thư mục này đi thì Node 26.8.1 dừng với lỗi <code>ENOENT</code> (không có tệp hay thư mục).</li>
<li><code>rm -rf bao-cao</code> ở đầu: lý do nằm ở "Chạy thử từng bước 3".</li>
</ul>
<p>Lưu tiếp <code>ci/dong-goi.sh</code> (dùng ở các phần sau):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Đóng gói mã chạy được vào dist/, tên gói mang số build
set -euo pipefail
cd "$(dirname "$0")/.."

rm -rf dist
mkdir -p dist
ten="labflow-&#36;{BUILD_NUMBER:-local}.tgz"
tar -czf "dist/$ten" package.json src
echo "da dong goi dist/$ten"</code></pre>
<p>Hai tệp sau nằm thẳng trong <code>b25</code>. <code>them-test-hong.mjs</code> thêm một test đòi tên phòng không phân biệt hoa thường, điều mã hiện tại chưa làm:</p>
<pre><code class="language-javascript">// Ghi thêm một test HỎNG có chủ ý. Dùng: node them-test-hong.mjs &lt;thư-mục-labflow&gt;
import fs from 'node:fs';
import path from 'node:path';

fs.writeFileSync(path.join(process.argv[2], 'test/ten-phong.test.mjs'),
  &#96;import { test } from 'node:test';
import assert from 'node:assert/strict';
import { trungLich } from '../src/dat-phong.mjs';

test('tên phòng viết thường vẫn là một phòng', () =&gt; {
  assert.equal(trungLich({ phong: 'A1', tu: 7, den: 9 }, { phong: 'a1', tu: 8, den: 10 }), true);
});
&#96;);</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dùng: ./01-bao-cao.sh [thư-mục-labflow]. Làm trên BẢN SAO tạm, không đụng repo thật.
set -euo pipefail
day="$(cd "$(dirname "$0")" &amp;&amp; pwd)"
nguon="$(cd "&#36;{1:-$day/../labflow}" &amp;&amp; pwd)"
tam="$(cd "$(mktemp -d)" &amp;&amp; pwd -P)"
trap 'rm -rf "$tam"' EXIT
cp -R "$nguon"/. "$tam"/
cp "$day"/ci/*.sh "$tam"/ci/

# chỉ in các dòng đáng đọc của XML; đường dẫn thư mục tạm đổi thành "."
tom_tat() {
  grep -E '&lt;testcase|&lt;failure |&lt;!-- (tests|pass|fail) ' "$tam/bao-cao/junit.xml" |
    sed "s|$tam|.|g" | cut -c1-96
}

echo "=== 1. mọi test đều qua"
"$tam/ci/test-bao-cao.sh" &gt;/dev/null &amp;&amp; ma=0 || ma=$?
echo "mã thoát: $ma"
tom_tat

echo "=== 2. thêm một test hỏng"
node "$day/them-test-hong.mjs" "$tam"
"$tam/ci/test-bao-cao.sh" &gt;/dev/null &amp;&amp; ma=0 || ma=$?
echo "mã thoát: $ma"
tom_tat</code></pre>
<p>Chạy <code>chmod +x ci/*.sh 01-bao-cao.sh &amp;&amp; ./01-bao-cao.sh</code> (Windows: dùng WSL):</p>
<div class="out">=== 1. mọi test đều qua
mã thoát: 0
	&lt;testcase name="hai lịch chồng giờ thì trùng" time="0.000412" classname="test" file="./test/dat
	&lt;testcase name="lịch nối đuôi nhau thì không trùng" time="0.000071" classname="test" file="./te
	&lt;!-- tests 2 --&gt;
	&lt;!-- pass 2 --&gt;
	&lt;!-- fail 0 --&gt;
=== 2. thêm một test hỏng
mã thoát: 1
	&lt;testcase name="hai lịch chồng giờ thì trùng" time="0.000540" classname="test" file="./test/dat
	&lt;testcase name="lịch nối đuôi nhau thì không trùng" time="0.000082" classname="test" file="./te
	&lt;testcase name="tên phòng viết thường vẫn là một phòng" time="0.000777" classname="test" file="
		&lt;failure type="testCodeFailure" message="Expected values to be strictly equal:&amp;#10;&amp;#10;false 
	&lt;!-- tests 3 --&gt;
	&lt;!-- pass 2 --&gt;
	&lt;!-- fail 1 --&gt;</div>
<p>Đo trên máy soạn (macOS arm64, Node 26.8.1), một lần chạy; cột <code>time</code> của máy bạn sẽ khác, và Node 22 có thể ghi thuộc tính hơi khác. Điều cần nhìn: test hỏng làm script <strong>thoát với mã 1</strong>, và tệp XML <strong>vẫn được ghi</strong>, trong đó có tên test hỏng và thẻ <code>&lt;failure&gt;</code>. Hai thông tin này đi hai đường khác nhau: mã thoát cho Jenkins biết bước hỏng, tệp XML cho biết hỏng cái gì.</p>

<h3>junit: báo cáo test, và chuyện đỏ hay vàng</h3>
<p>Bước <code>junit</code> (của plugin JUnit) đọc các tệp XML theo mẫu đường dẫn, ghi kết quả vào lượt build và cho bạn trang liệt kê test hỏng cùng xu hướng qua các lượt. Đây là <code>Jenkinsfile</code> của bài, lưu vào <code>b25</code>:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  options {
    buildDiscarder(logRotator(numToKeepStr: '20', artifactNumToKeepStr: '5'))
  }
  stages {
    stage('Install') {
      steps {
        sh 'npm ci'
      }
    }
    stage('Test') {
      steps {
        sh './ci/test-bao-cao.sh'
      }
      post {
        always {
          junit 'bao-cao/*.xml'
        }
      }
    }
    stage('Dong goi') {
      steps {
        sh './ci/dong-goi.sh'
        archiveArtifacts artifacts: 'dist/*.tgz', fingerprint: true
      }
    }
  }
  post {
    cleanup {
      deleteDir()
    }
    unstable {
      echo 'Vang: co test hong, mo tab Test Result'
    }
    failure {
      echo 'Do: mo Console Output, tim dong loi DAU TIEN'
    }
    fixed {
      echo 'Da xanh tro lai'
    }
    regression {
      echo 'Vua hong: luot truoc con xanh'
    }
    always {
      echo "Ket qua: &#36;{currentBuild.currentResult}"
    }
  }
}</code></pre>
<p>(Không chạy trong bài — máy soạn không có Jenkins.) Stage Install giữ nguyên <code>npm ci</code> mà <code>labflow</code> đang dùng. <code>junit</code> nằm trong <code>post { always }</code> <strong>của stage Test</strong>. Nếu viết nó thành một bước nằm sau <code>sh</code> trong <code>steps</code>, đúng lúc test hỏng thì <code>sh</code> đã dừng stage và <code>junit</code> không bao giờ được gọi: mất báo cáo đúng lúc cần nhất. <code>buildDiscarder</code> đã học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-2-dieu-kien">bài 2.2</a>.</p>
<table>
<thead><tr><th>Chuyện xảy ra</th><th>junit làm gì (mặc định)</th><th>Tuỳ chọn đổi hành vi</th></tr></thead>
<tbody>
<tr><td>Báo cáo có ít nhất một test hỏng</td><td>Đánh dấu UNSTABLE</td><td><code>skipMarkingBuildUnstable: true</code></td></tr>
<tr><td>Không có tệp báo cáo, hoặc báo cáo rỗng</td><td>Làm build hỏng</td><td><code>allowEmptyResults: true</code></td></tr>
<tr><td>Mọi test qua</td><td>Không đổi kết quả</td><td></td></tr>
</tbody>
</table>
<p>Vậy tại sao nhiều người thấy test hỏng mà build <em>đỏ</em> chứ không vàng? Vì có hai thứ cùng chấm điểm:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">sh</span><span class="lz-v">Lệnh thoát khác 0 thì bước hỏng, build thành FAILURE.</span></div>
<div class="lz-layer"><span class="lz-k">junit</span><span class="lz-v">Thấy test hỏng trong XML thì đánh UNSTABLE.</span></div>
<div class="lz-layer"><span class="lz-k">Kết quả build</span><span class="lz-v">Chỉ có thể xấu đi. Đã đỏ thì không lùi về vàng.</span></div>
</div>
<p>Với <code>Jenkinsfile</code> trên, test hỏng cho build <strong>đỏ</strong>. Muốn vàng (ví dụ đội muốn chạy tiếp bộ kiểm khác), bọc lệnh test bằng <code>catchError</code> (bắt lỗi, rồi đặt kết quả theo ý mình). Chép <code>Jenkinsfile</code> thành <code>Jenkinsfile.vang</code> và thay dòng <code>sh</code> của stage Test:</p>
<pre><code class="language-text">        catchError(buildResult: 'UNSTABLE', stageResult: 'UNSTABLE') {
          sh './ci/test-bao-cao.sh'
        }</code></pre>
<p>Rồi chép <code>Jenkinsfile.vang</code> thành <code>Jenkinsfile.vang-chan</code> và thêm một dòng vào <code>options</code>:</p>
<pre><code class="language-text">  options {
    skipStagesAfterUnstable()
    buildDiscarder(logRotator(numToKeepStr: '20', artifactNumToKeepStr: '5'))
  }</code></pre>
<p>(Hai đoạn này không chạy trong bài — cần Jenkins.) <code>skipStagesAfterUnstable()</code> nghĩa là: build đã vàng thì bỏ qua các stage còn lại. Đừng dùng <code>sh './ci/test-bao-cao.sh || true'</code> để lấy màu vàng: cách đó nuốt cả lỗi không liên quan tới test.</p>

<h3>Chạy thử từng bước 2: ba tệp, ba kịch bản, post nào chạy</h3>
<p>Chép <code>doc-jf.mjs</code> từ <code>jgc-lab/b21</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-1-cau-truc">bài 2.1</a>) vào <code>b25</code>, rồi lưu <code>02-post.mjs</code>:</p>
<pre><code class="language-javascript">// Đi qua stages và post của một Jenkinsfile theo vài kịch bản.
// Dùng: node 02-post.mjs   (đọc Jenkinsfile, Jenkinsfile.vang, Jenkinsfile.vang-chan cùng thư mục)
import fs from 'node:fs';
import { docCay, ten, tim, tenStage } from './doc-jf.mjs';

const MUC = ['SUCCESS', 'UNSTABLE', 'FAILURE', 'ABORTED'];
const teHon = (a, b) =&gt; (MUC.indexOf(b) &gt; MUC.indexOf(a) ? b : a);   // kết quả chỉ xấu đi

// Thứ tự trong tài liệu; viết trong tệp theo thứ tự nào cũng chạy theo thứ tự này
const DIEU_KIEN = {
  always: () =&gt; true,
  changed: (nay, truoc) =&gt; nay !== truoc,
  fixed: (nay, truoc) =&gt; nay === 'SUCCESS' &amp;&amp; ['FAILURE', 'UNSTABLE'].includes(truoc),
  regression: (nay, truoc) =&gt; nay !== 'SUCCESS' &amp;&amp; truoc === 'SUCCESS',
  aborted: (nay) =&gt; nay === 'ABORTED',
  failure: (nay) =&gt; nay === 'FAILURE',
  success: (nay) =&gt; nay === 'SUCCESS',
  unstable: (nay) =&gt; nay === 'UNSTABLE',
  unsuccessful: (nay) =&gt; nay !== 'SUCCESS',
  cleanup: () =&gt; true,
};

function chayBuoc(nut, may, kq) {
  switch (ten(nut)) {
    case 'sh': {
      if (!nut.head.includes('test-bao-cao')) return kq;
      may.baoCao = may.kichBan.baoCao;                  // script test ghi (hoặc không ghi) báo cáo
      return may.kichBan.maThoat === 0 ? kq : teHon(kq, 'FAILURE');
    }
    case 'catchError': {
      const sau = chayCacBuoc(nut.con, may, 'SUCCESS');
      return sau === 'SUCCESS' ? kq : teHon(kq, nut.head.match(/buildResult:&#92;s*'(&#92;w+)'/)[1]);
    }
    case 'junit':
      if (may.baoCao === null) return teHon(kq, 'FAILURE');      // không có tệp báo cáo
      return may.baoCao &gt; 0 ? teHon(kq, 'UNSTABLE') : kq;
    case 'archiveArtifacts':
      may.daLuu = true;
      return kq;
    default: return kq;                                  // echo, deleteDir, npm ci
  }
}

// Một bước làm FAILURE thì các bước sau nó trong cùng khối bị bỏ
const chayCacBuoc = (cacBuoc, may, kq) =&gt;
  cacBuoc.reduce((k, c) =&gt; (k === 'FAILURE' ? k : chayBuoc(c, may, k)), kq);

// nen: kết quả build đã có TRƯỚC stage này; điều kiện xét cái xấu hơn giữa nen và kq
function post(nut, may, kq, truoc, nhatKy, nen = 'SUCCESS') {
  const khoi = tim(nut, 'post');
  for (const [loai, dung] of Object.entries(DIEU_KIEN)) {
    const k = khoi &amp;&amp; tim(khoi, loai);
    if (!k || !dung(teHon(nen, kq), truoc)) continue;
    nhatKy.push(loai);
    kq = chayCacBuoc(k.con, may, kq);
  }
  return kq;
}

function chay(chu, kichBan) {
  const p = tim(docCay(chu), 'pipeline');
  const chanVang = tim(p, 'options')?.con.some((c) =&gt; ten(c) === 'skipStagesAfterUnstable');
  const may = { kichBan, baoCao: null, daLuu: false };
  let kq = 'SUCCESS';
  const stages = [];
  for (const s of tim(p, 'stages').con) {
    if (kq === 'FAILURE' || (kq === 'UNSTABLE' &amp;&amp; chanVang)) { stages.push(&#96;&#36;{tenStage(s)}: bỏ qua&#96;); continue; }
    let rieng = chayCacBuoc(tim(s, 'steps').con, may, 'SUCCESS');
    rieng = post(s, may, rieng, kichBan.truoc, [], kq);
    kq = teHon(kq, rieng);
    stages.push(&#96;&#36;{tenStage(s)}: &#36;{rieng}&#96;);
  }
  const nhatKy = [];
  kq = post(p, may, kq, kichBan.truoc, nhatKy);
  console.log(&#96;  &#36;{kichBan.ten}&#96;);
  console.log(&#96;     &#36;{stages.join(' | ')}&#96;);
  console.log(&#96;     build &#36;{kq}; gói: &#36;{may.daLuu ? 'ĐÃ lưu' : 'không lưu'}; post: &#36;{nhatKy.join(' → ')}&#96;);
}

// maThoat: mã thoát của script test; baoCao: số test hỏng trong báo cáo, null = không có báo cáo
const KICH_BAN = [
  { ten: 'A. mọi test qua, lượt trước ĐỎ', maThoat: 0, baoCao: 0, truoc: 'FAILURE' },
  { ten: 'B. 1 test hỏng, lượt trước XANH', maThoat: 1, baoCao: 1, truoc: 'SUCCESS' },
  { ten: 'C. script chết trước khi có báo cáo', maThoat: 1, baoCao: null, truoc: 'SUCCESS' },
];

console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/syntax/#post và trang bước junit');
const doc = (tep) =&gt; fs.readFileSync(tep, 'utf8');
for (const tep of ['Jenkinsfile', 'Jenkinsfile.vang', 'Jenkinsfile.vang-chan']) {
  console.log(&#96;&#92;n&#36;{tep}&#96;);
  for (const kb of KICH_BAN) chay(doc(tep), kb);
}

// Đối chứng: chuyển bước lưu gói vào post { success } của stage Dong goi (chỉ sửa trong bộ nhớ)
const doiChung = doc('Jenkinsfile.vang').replace(
  /&#92;n( +)(archiveArtifacts[^&#92;n]*)&#92;n( +)&#92;}/,
  '&#92;n$3}&#92;n$3post {&#92;n$1success {&#92;n$1  $2&#92;n$1}&#92;n$3}');
console.log('&#92;nĐối chứng: Jenkinsfile.vang, nhưng lưu gói trong post { success } của stage');
chay(doiChung, KICH_BAN[1]);</code></pre>
<p>Chạy <code>node 02-post.mjs</code>:</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/syntax/#post và trang bước junit

Jenkinsfile
  A. mọi test qua, lượt trước ĐỎ
     Install: SUCCESS | Test: SUCCESS | Dong goi: SUCCESS
     build SUCCESS; gói: ĐÃ lưu; post: always → fixed → cleanup
  B. 1 test hỏng, lượt trước XANH
     Install: SUCCESS | Test: FAILURE | Dong goi: bỏ qua
     build FAILURE; gói: không lưu; post: always → regression → failure → cleanup
  C. script chết trước khi có báo cáo
     Install: SUCCESS | Test: FAILURE | Dong goi: bỏ qua
     build FAILURE; gói: không lưu; post: always → regression → failure → cleanup

Jenkinsfile.vang
  A. mọi test qua, lượt trước ĐỎ
     Install: SUCCESS | Test: SUCCESS | Dong goi: SUCCESS
     build SUCCESS; gói: ĐÃ lưu; post: always → fixed → cleanup
  B. 1 test hỏng, lượt trước XANH
     Install: SUCCESS | Test: UNSTABLE | Dong goi: SUCCESS
     build UNSTABLE; gói: ĐÃ lưu; post: always → regression → unstable → cleanup
  C. script chết trước khi có báo cáo
     Install: SUCCESS | Test: FAILURE | Dong goi: bỏ qua
     build FAILURE; gói: không lưu; post: always → regression → failure → cleanup

Jenkinsfile.vang-chan
  A. mọi test qua, lượt trước ĐỎ
     Install: SUCCESS | Test: SUCCESS | Dong goi: SUCCESS
     build SUCCESS; gói: ĐÃ lưu; post: always → fixed → cleanup
  B. 1 test hỏng, lượt trước XANH
     Install: SUCCESS | Test: UNSTABLE | Dong goi: bỏ qua
     build UNSTABLE; gói: không lưu; post: always → regression → unstable → cleanup
  C. script chết trước khi có báo cáo
     Install: SUCCESS | Test: FAILURE | Dong goi: bỏ qua
     build FAILURE; gói: không lưu; post: always → regression → failure → cleanup

Đối chứng: Jenkinsfile.vang, nhưng lưu gói trong post { success } của stage
  B. 1 test hỏng, lượt trước XANH
     Install: SUCCESS | Test: UNSTABLE | Dong goi: SUCCESS
     build UNSTABLE; gói: không lưu; post: always → regression → unstable → cleanup</div>
<p>Mô phỏng giữ: thứ tự mười điều kiện, kết quả chỉ xấu đi, hai luật mặc định của <code>junit</code>, việc <code>post</code> của stage xét cả kết quả build, <code>catchError</code> và <code>skipStagesAfterUnstable</code>. Nó <strong>bỏ qua</strong>: agent, checkout, lỗi của <code>archiveArtifacts</code> và <code>deleteDir</code>, trạng thái bị huỷ, <code>changed</code> cùng các điều kiện không có trong tệp. Đọc bảng:</p>
<ul>
<li>Kịch bản A: lượt trước đỏ, nay xanh, nên <code>fixed</code> chạy.</li>
<li>Kịch bản B ở <code>Jenkinsfile</code>: đỏ. Ở <code>Jenkinsfile.vang</code>: vàng, <strong>nhưng stage Dong goi vẫn chạy</strong>. Gói từ mã có test hỏng vừa được tạo ra <strong>và được lưu</strong>. Ở <code>Jenkinsfile.vang-chan</code> thì bị chặn.</li>
<li>Kịch bản C: script chết trước khi có báo cáo. Cả ba tệp đều đỏ, kể cả bản "vàng", vì <code>junit</code> không tìm thấy tệp. Mặc định nghiêm khắc này đang bảo vệ bạn.</li>
<li>Dòng "Đối chứng" cuối cùng: vẫn là <code>Jenkinsfile.vang</code> ở kịch bản B, chỉ dời bước lưu vào <code>post { success }</code> của stage. Stage vẫn báo SUCCESS, nhưng gói không được lưu.</li>
</ul>
<div class="callout danger"><p><strong>Vàng không phải "gần như xanh".</strong> Mặc định pipeline vẫn đi tiếp khi build vàng. Nếu phía sau là stage deploy, test hỏng vẫn lên server. Đã chọn kiểu vàng thì thêm <code>skipStagesAfterUnstable()</code>, hoặc đặt <code>when</code> chặn stage nguy hiểm. Và đừng bật <code>allowEmptyResults</code> chỉ để "hết đỏ": bộ test không chạy cái nào cũng sẽ xanh.</p></div>

<h3>Chạy thử từng bước 3: báo cáo cũ đóng giả lượt mới</h3>
<p><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-1-neu-da-hoc-gha">Bài 1.1</a> đã cho thấy workspace sống sót giữa hai build. Báo cáo test cũng là một tệp trong workspace. Lưu <code>03-bao-cao-cu.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Workspace được giữ lại giữa hai lượt: báo cáo CŨ có thể che lượt MỚI.
# Dùng: ./03-bao-cao-cu.sh [thư-mục-labflow]
set -euo pipefail
day="$(cd "$(dirname "$0")" &amp;&amp; pwd)"
nguon="$(cd "&#36;{1:-$day/../labflow}" &amp;&amp; pwd)"
tam="$(mktemp -d)"
trap 'rm -rf "$tam"' EXIT

mot_job() { # $1 = nhãn, $2 = "giu" (không xoá) hoặc "xoa" (xoá báo cáo trước)
  local ws="$tam/$2"
  rm -rf "$ws"
  cp -R "$nguon"/. "$ws"
  cd "$ws"
  cat &gt; chay-test.sh &lt;&lt;'SH'
set -eu
if [ "$1" = xoa ]; then rm -rf bao-cao; fi
mkdir -p bao-cao
node --check src/server.mjs
node --test --test-reporter=junit --test-reporter-destination=bao-cao/junit.xml test/*.test.mjs
SH
  echo "--- $1"
  for luot in 1 2; do
    # lượt 2: ai đó đẩy lên một tệp sai cú pháp, script chết TRƯỚC khi test chạy
    if [ "$luot" = 2 ]; then echo 'const (' &gt;&gt; src/server.mjs; fi
    sh chay-test.sh "$2" &gt; log.txt 2&gt;&amp;1 &amp;&amp; ma=0 || ma=$?     # kiểu "|| true": nuốt mã thoát
    if [ -f bao-cao/junit.xml ]; then
      tong=$(grep -c '&lt;testcase' bao-cao/junit.xml || true)
      hong=$(grep -c '&lt;failure' bao-cao/junit.xml || true)
      echo "lượt $luot: script thoát $ma | báo cáo: $tong test, $hong hỏng"
    else
      echo "lượt $luot: script thoát $ma | KHÔNG có báo cáo"
    fi
  done
}

mot_job "A. không xoá báo cáo cũ" giu
mot_job "B. xoá báo cáo ở đầu script" xoa</code></pre>
<p>Chạy <code>chmod +x 03-bao-cao-cu.sh &amp;&amp; ./03-bao-cao-cu.sh</code>:</p>
<div class="out">--- A. không xoá báo cáo cũ
lượt 1: script thoát 0 | báo cáo: 2 test, 0 hỏng
lượt 2: script thoát 1 | báo cáo: 2 test, 0 hỏng
--- B. xoá báo cáo ở đầu script
lượt 1: script thoát 0 | báo cáo: 2 test, 0 hỏng
lượt 2: script thoát 1 | KHÔNG có báo cáo</div>
<p>Node và shell ở đây là thật; không có Jenkins. Nhìn dòng "lượt 2" của A: script đã hỏng (mã 1), vậy mà trong thư mục vẫn có một báo cáo "2 test, 0 hỏng" của lượt trước. Nếu ai đó nuốt mã thoát, thứ còn lại để chấm là tệp đó. Ở B không còn báo cáo, nên <code>junit</code> có cớ để làm build đỏ. Đừng trông vào công cụ đọc báo cáo để nhận ra tệp cũ: <strong>xoá thư mục báo cáo ngay trước khi chạy test</strong>.</p>

<h3>archiveArtifacts: giữ lại sản phẩm của build</h3>
<p><code>archiveArtifacts</code> chép tệp từ workspace về <strong>controller</strong> để tải được trên trang của build. Mẫu đường dẫn tính từ gốc workspace, nhiều mẫu ngăn nhau bằng dấu phẩy. Theo tài liệu, artifact thường được giữ lâu bằng nhật ký của build đó.</p>
<table>
<thead><tr><th>Tham số</th><th>Ý nghĩa</th></tr></thead>
<tbody>
<tr><td><code>artifacts</code></td><td>Mẫu tệp cần lưu, ví dụ <code>dist/*.tgz</code>.</td></tr>
<tr><td><code>excludes</code></td><td>Mẫu tệp loại ra, dù đã khớp mẫu trên.</td></tr>
<tr><td><code>allowEmptyArchive</code></td><td>Mặc định không có tệp nào khớp thì build hỏng; bật lên thì chỉ cảnh báo.</td></tr>
<tr><td><code>fingerprint</code></td><td>Ghi <em>fingerprint</em> (dấu vân tay, mã băm của nội dung tệp) để lần xem tệp đó đã đi qua build nào.</td></tr>
</tbody>
</table>
<p>Lưu <code>04-artifact.mjs</code> vào <code>b25</code> (nó đọc <code>ci/dong-goi.sh</code>):</p>
<pre><code class="language-javascript">// Chọn tệp để lưu: mẫu rộng quá thì lưu gì? Gói thật bằng tar; việc khớp mẫu là mô phỏng.
// Dùng: node 04-artifact.mjs [thư-mục-labflow]
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';

const nguon = path.resolve(process.argv[2] ?? '../labflow');
const ws = fs.mkdtempSync(path.join(os.tmpdir(), 'jgc25-'));
try {
  fs.cpSync(nguon, ws, { recursive: true });
  fs.copyFileSync('ci/dong-goi.sh', path.join(ws, 'ci/dong-goi.sh'));
  fs.writeFileSync(path.join(ws, '.env'), 'MAT_KHAU_DB=chuoi-gia-de-minh-hoa&#92;n');   // bí mật GIẢ
  execFileSync(path.join(ws, 'ci/dong-goi.sh'), { env: { ...process.env, BUILD_NUMBER: '41', COPYFILE_DISABLE: '1' } });

  const tep = fs.readdirSync(ws, { recursive: true })
    .filter((t) =&gt; fs.statSync(path.join(ws, t)).isFile() &amp;&amp; !t.startsWith('.git' + path.sep))
    .map((t) =&gt; t.split(path.sep).join('/')).sort();

  // Mẫu kiểu Ant: * không vượt dấu /, **/ khớp mọi độ sâu
  const khop = (mau, t) =&gt; new RegExp('^' + mau.split(/(&#92;*&#92;*&#92;/&#92;*|&#92;*)/).map((m) =&gt;
    m === '**/*' ? '(?:.*/)?[^/]*' : m === '*' ? '[^/]*' : m.replace(/[.]/g, '&#92;&#92;.')).join('') + '$').test(t);

  console.log('MÔ PHỎNG (không phải Jenkins thật) — mẫu tệp theo trang bước archiveArtifacts (kiểu Ant)');
  console.log(&#96;workspace có &#36;{tep.length} tệp&#96;);
  for (const mau of ['dist/*.tgz', '*.tgz', '**/*']) {
    const ds = tep.filter((t) =&gt; khop(mau, t));
    const ghiChu = ds.length === 0 ? '  → mặc định: bước HỎNG (không có gì để lưu)'
      : ds.includes('.env') ? '  → có .env trong số này!' : '';
    console.log(&#96;'&#36;{mau}': &#36;{ds.length} tệp&#36;{ghiChu}&#96;);
  }

  console.log('&#92;nbên trong gói (tar thật):');
  const goi = path.join(ws, 'dist/labflow-41.tgz');
  console.log(execFileSync('tar', ['-tzf', goi], { encoding: 'utf8' }).trim());

  const bam = (t) =&gt; createHash('sha256').update(fs.readFileSync(t)).digest('hex').slice(0, 16);
  const banTai = path.join(ws, 'ban-tai-ve.tgz');
  fs.copyFileSync(goi, banTai);
  console.log(&#96;&#92;ndấu vân tay gói gốc   : &#36;{bam(goi)}&#96;);
  console.log(&#96;dấu vân tay bản tải về: &#36;{bam(banTai)}&#96;);
  fs.appendFileSync(banTai, 'x');
  console.log(&#96;thêm đúng 1 byte      : &#36;{bam(banTai)}&#96;);
} finally {
  fs.rmSync(ws, { recursive: true, force: true });
}</code></pre>
<p>Chạy <code>node 04-artifact.mjs</code> trong <code>b25</code>:</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — mẫu tệp theo trang bước archiveArtifacts (kiểu Ant)
workspace có 15 tệp
'dist/*.tgz': 1 tệp
'*.tgz': 0 tệp  → mặc định: bước HỎNG (không có gì để lưu)
'**/*': 15 tệp  → có .env trong số này!

bên trong gói (tar thật):
package.json
src/
src/dat-phong.mjs
src/server.mjs

dấu vân tay gói gốc   : eac7ef894d785884
dấu vân tay bản tải về: eac7ef894d785884
thêm đúng 1 byte      : 0a92ac8b92c4b942</div>
<p>Một lần chạy trên máy soạn; số tệp và mã băm của bạn có thể khác (gói được tạo lại thì băm đổi). Ba bài học:</p>
<ul>
<li><code>*.tgz</code> không với vào thư mục con, nên không thấy gói trong <code>dist/</code>.</li>
<li><code>**/*</code> lấy tất cả, kể cả <code>.env</code> (ở đây là bí mật giả). Tệp nằm trong <code>.gitignore</code> vẫn bị lưu, vì bước này nhìn ổ đĩa chứ không nhìn Git.</li>
<li>Cùng nội dung thì cùng dấu vân tay; lệch một byte là khác hẳn. Nhờ vậy trả lời được "gói đang chạy trên staging do build nào làm ra".</li>
</ul>
<p>Ba cách mang tệp đi, đừng lẫn:</p>
<table>
<thead><tr><th>Cách</th><th>Cho ai</th><th>Sống bao lâu</th></tr></thead>
<tbody>
<tr><td><code>stash</code>/<code>unstash</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-3-song-song">bài 2.3</a>)</td><td>Stage khác trong cùng lượt chạy</td><td>Mặc định hết khi lượt chạy xong</td></tr>
<tr><td><code>archiveArtifacts</code></td><td>Con người tải về xem, đối chiếu</td><td>Theo lịch sử build (<code>buildDiscarder</code>)</td></tr>
<tr><td>Registry / kho gói (Docker registry, Nexus, Artifactory…)</td><td>Hệ thống deploy, dự án khác</td><td>Theo chính sách của kho</td></tr>
</tbody>
</table>
<p>Đĩa controller không phải kho phát hành. Mỗi build lưu thêm một bản, đĩa đầy dần (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-3-jenkins-home">bài 1.3</a>). <code>artifactNumToKeepStr: '5'</code> trong tệp của bài chỉ giữ artifact của ít build hơn số nhật ký được giữ.</p>

<h3>Dọn workspace: deleteDir, cleanWs và lúc nào không nên dọn</h3>
<p>Bài 1.1 đã dạy vì sao rác cũ làm build xanh giả, và cách dọn ở <em>đầu</em> pipeline. Phần thêm ở đây là dọn ở <em>cuối</em>:</p>
<table>
<thead><tr><th>Cách</th><th>Có sẵn?</th><th>Làm gì</th></tr></thead>
<tbody>
<tr><td><code>deleteDir()</code></td><td>Bước cơ bản của Pipeline</td><td>Xoá đệ quy thư mục hiện tại.</td></tr>
<tr><td><code>cleanWs()</code></td><td>Cần plugin Workspace Cleanup</td><td>Xoá có chọn lọc theo mẫu và theo kết quả build.</td></tr>
<tr><td><code>git clean -fdx</code></td><td>Lệnh Git</td><td>Xoá thứ Git không theo dõi.</td></tr>
</tbody>
</table>
<p>Một cấu hình hay gặp: build hỏng thì giữ nguyên để vào xem, còn lại thì xoá nhưng chừa <code>node_modules</code>:</p>
<pre><code class="language-text">post {
  cleanup {
    cleanWs(
      cleanWhenFailure: false,
      deleteDirs: true,
      patterns: [[pattern: 'node_modules/**', type: 'EXCLUDE']]
    )
  }
}</code></pre>
<p>(Không chạy trong bài — cần Jenkins và plugin.) Theo trang plugin, khi chỉ khai mẫu loại trừ thì phần được xoá là mọi thứ còn lại. Giữ <code>node_modules</code> cũng là giữ một thứ cũ: <code>npm ci</code> xoá nó trước khi cài, nên muốn nhanh thì hãy cache chỗ tải gói của npm, đừng trông vào thư mục còn sót.</p>
<p><em>Nếu… thì sao</em> pipeline khai <code>agent none</code>? <code>post</code> ở tầng pipeline khi đó không có workspace nào, nên <code>junit</code>, <code>archiveArtifacts</code> hay <code>deleteDir</code> đặt ở đó sẽ không làm được việc. Đưa chúng vào <code>post</code> của từng stage có agent. Ý "dọn dù chuyện gì xảy ra" cũng giống <code>trap</code> trong shell, đã học ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-7-3-trap-don-dep">Linux 7.3</a>.</p>

<h3>Đối chiếu ba nền</h3>
<p>Cùng việc đó viết cho GitLab CI, lưu thành <code>b25/.gitlab-ci.yml</code>:</p>
<pre><code class="language-yaml">stages: [test, build]

default:
  image: node:22
  tags: [jgc-lab]

test:
  stage: test
  script:
    - ./ci/test-bao-cao.sh
  after_script:
    - echo "job test ket thuc voi $CI_JOB_STATUS"
  artifacts:
    when: always
    reports:
      junit: bao-cao/junit.xml
    expire_in: 1 week

dong-goi:
  stage: build
  script:
    - ./ci/dong-goi.sh
  artifacts:
    paths:
      - dist/*.tgz
    expire_in: 2 weeks</code></pre>
<p>Và cho GitHub Actions, lưu thành <code>b25/github-ci.yml</code> (để đối chiếu; đừng chép đè workflow đang có):</p>
<pre><code class="language-yaml">name: ci-bao-cao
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
      - run: ./ci/test-bao-cao.sh
      - run: ./ci/dong-goi.sh
      - if: always()
        uses: actions/upload-artifact@v4
        with:
          name: bao-cao-test
          path: bao-cao/junit.xml
          retention-days: 7
      - uses: actions/upload-artifact@v4
        with:
          name: goi
          path: dist/*.tgz
          retention-days: 14</code></pre>
<p>Cài gói đọc YAML một lần (<code>npm install js-yaml@4</code> trong <code>jgc-lab</code>), lưu <code>05-ba-nen.mjs</code>:</p>
<pre><code class="language-javascript">// Đọc .gitlab-ci.yml: khi job xanh/đỏ thì cái gì được tải lên? Rồi kiểm workflow bằng actionlint thật.
// Dùng: node 05-ba-nen.mjs   (cần gói js-yaml; actionlint là tuỳ chọn)
import fs from 'node:fs';
import yaml from 'js-yaml';
import { spawnSync } from 'node:child_process';

const ci = yaml.load(fs.readFileSync('.gitlab-ci.yml', 'utf8'));
console.log('MÔ PHỎNG (không phải GitLab Runner thật) — quy tắc theo docs.gitlab.com/ci/yaml (artifacts)');
console.log('khoá cấp cao: ' + Object.keys(ci).join(', '));
for (const [ten, job] of Object.entries(ci)) {
  if (!job?.script) continue;
  const a = job.artifacts ?? {};
  const khi = a.when ?? 'on_success';
  console.log(&#96;&#92;njob &#36;{ten} (artifacts:when = &#36;{khi})&#96;);
  for (const xanh of [true, false]) {
    const tai = [];
    if (a.paths &amp;&amp; (khi === 'always' || (khi === 'on_success') === xanh)) tai.push(...a.paths);
    // tệp khai trong artifacts:reports luôn được tải lên, job xanh hay đỏ
    for (const [loai, tep] of Object.entries(a.reports ?? {})) tai.push(&#96;báo cáo &#36;{loai} &#36;{tep}&#96;);
    console.log(&#96;  job &#36;{xanh ? 'xanh' : 'đỏ  '}: &#36;{tai.join(', ') || '(không tải gì)'}&#96;);
  }
}

const r = spawnSync('actionlint', ['-no-color', 'github-ci.yml'], { encoding: 'utf8' });
console.log(r.error ? '&#92;nactionlint: chưa cài, bỏ qua'
  : &#96;&#92;nactionlint github-ci.yml: mã thoát &#36;{r.status}&#36;{r.stdout ? '&#92;n' + r.stdout.trim() : ', không có lỗi'}&#96;);</code></pre>
<p>Chạy <code>node 05-ba-nen.mjs</code> trong <code>b25</code>:</p>
<div class="out">MÔ PHỎNG (không phải GitLab Runner thật) — quy tắc theo docs.gitlab.com/ci/yaml (artifacts)
khoá cấp cao: stages, default, test, dong-goi

job test (artifacts:when = always)
  job xanh: báo cáo junit bao-cao/junit.xml
  job đỏ  : báo cáo junit bao-cao/junit.xml

job dong-goi (artifacts:when = on_success)
  job xanh: dist/*.tgz
  job đỏ  : (không tải gì)

actionlint github-ci.yml: mã thoát 0, không có lỗi</div>
<p>Phần GitLab là mô phỏng; actionlint chạy thật nhưng chỉ kiểm cú pháp và kiểu, không chạy workflow. Bốn script shell của bài cũng được soát thật (0 cảnh báo):</p>
<div class="out">shellcheck: 0 cảnh báo (test-bao-cao.sh, dong-goi.sh, 01-bao-cao.sh, 03-bao-cao-cu.sh)</div>
<table>
<thead><tr><th>Ý</th><th>Jenkins</th><th>GitLab CI</th><th>GitHub Actions</th></tr></thead>
<tbody>
<tr><td>Làm dù hỏng</td><td><code>post { always }</code></td><td><code>after_script</code>, <code>artifacts:when: always</code></td><td><code>if: always()</code></td></tr>
<tr><td>Báo cáo test</td><td><code>junit</code></td><td><code>artifacts:reports:junit</code></td><td>Không có khoá riêng trong cú pháp; tải tệp lên hoặc dùng action</td></tr>
<tr><td>Test hỏng trong XML làm job đỏ?</td><td>Làm vàng (UNSTABLE)</td><td>Không; script phải thoát khác 0</td><td>Không; bước phải thoát khác 0</td></tr>
<tr><td>Giữ tệp</td><td><code>archiveArtifacts</code></td><td><code>artifacts:paths</code> + <code>expire_in</code></td><td><code>upload-artifact</code> + <code>retention-days</code></td></tr>
</tbody>
</table>
<p>GitLab không có màu "vàng" giống UNSTABLE; gần nhất là job được phép hỏng (<code>allow_failure</code>). Lỗi trong <code>after_script</code> không đổi mã thoát của job. Artifacts của GitLab còn tự chuyển sang job ở stage sau, chuyện đó học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-2-cache-artifacts">bài 7.2</a>. Ở GitHub, thực tế nên ghim action theo SHA; ở đây viết theo tag cho dễ đọc.</p>

<h3>Nếu… thì sao: đọc nhanh một build lạ</h3>
<table>
<thead><tr><th>Hiện tượng</th><th>Kiểm gì trước</th></tr></thead>
<tbody>
<tr><td>Test hỏng nhưng không có trang kết quả test</td><td><code>junit</code> nằm trong <code>steps</code> sau lệnh test, thay vì trong <code>post</code>.</td></tr>
<tr><td>Đỏ ở bước <code>junit</code>, test thì qua</td><td>Mẫu đường dẫn sai, hoặc script không ghi tệp.</td></tr>
<tr><td>Đỏ ở bước lưu artifact</td><td>Mẫu không khớp tệp nào (<code>*.tgz</code> so với <code>dist/*.tgz</code>).</td></tr>
<tr><td>Xanh nhưng số test tụt hẳn</td><td>Test bị bỏ qua, hoặc mẫu tệp test không còn khớp.</td></tr>
<tr><td>Build vàng, stage đóng gói đã chạy mà không có artifact</td><td>Bước lưu nằm trong <code>post { success }</code>.</td></tr>
<tr><td>Agent hết đĩa</td><td>Workspace nhiều nhánh không được dọn.</td></tr>
</tbody>
</table>
<p>Về báo email/chat, <code>fixed</code> và <code>regression</code> giúp chỉ báo khi trạng thái đổi; cách làm ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-4-thong-bao-giao-dien">bài 5.4</a>.</p>

<h3>Góc kẻ xấu: bước "chỉ gửi báo cáo" và tệp "chỉ để tải về"</h3>
<p>Việc sau build hay bị coi là vô hại, nên ít được review. Sự cố thật: theo <a href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">trang security update của Codecov (2021)</a>, script Bash Uploader (script tải báo cáo độ phủ test lên dịch vụ) bị sửa đổi để gửi biến môi trường của CI, trong đó có bí mật, ra ngoài; khách hàng phải xoay toàn bộ bí mật CI. Phòng:</p>
<ul>
<li>Không tải script từ internet rồi chạy thẳng trong <code>post</code>. Dùng bản ghim phiên bản, kiểm được.</li>
<li>Chỉ cấp bí mật cho đúng bước cần nó.</li>
<li>Coi artifact là thứ nhiều người đọc được: ai xem được job thường tải được. Lưu theo mẫu hẹp, không <code>**/*</code>.</li>
<li>Log và báo cáo test cũng có thể chứa token hay dữ liệu thật in ra khi test hỏng. Test dùng dữ liệu giả.</li>
<li>Lỡ lưu bí mật vào artifact: <strong>đổi bí mật ngay</strong>, rồi mới xoá artifact.</li>
</ul>

<h3>cuongthai.com: đang làm gì bằng tay</h3>
<div class="note-ct"><p>cuongthai.com không dùng Jenkins: GitHub Actions chỉ kiểm lint/kiểu, còn deploy là script chạy tay. Vài việc của bài này đã có mặt dưới dạng khác. Smoke test sau deploy giống một bước "kiểm sau cùng": route cốt lõi trả 404 thì coi deploy hỏng. Dọn đĩa là một job chạy theo lịch hằng tuần. Đĩa là chuyện thật: ngày 18/08/2026 một lần deploy chết giữa chừng vì <code>no space left on device</code>, và cache build từng phình 7,6 GB trên chính đĩa chứa PostgreSQL. Một người, một VPS thì ảnh Docker trong registry đã là "artifact", chưa cần thêm kho nào. Báo cáo JUnit và trang xu hướng test đáng dựng khi nhiều người cùng đẩy mã và cần biết nhanh ai làm hỏng cái gì.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Mỗi stage test có <code>post { always { junit … } }</code>; Jenkinsfile được review như mã.</li>
<li>Đội thống nhất một chính sách: test hỏng là đỏ (đơn giản, an toàn), hoặc vàng kèm chặn deploy. Không để mỗi repo một kiểu.</li>
<li>Gói phát hành đẩy lên registry hay kho gói; Jenkins chỉ giữ báo cáo và vài artifact gần nhất.</li>
<li>Dọn workspace và <code>buildDiscarder</code> thường nằm sẵn trong mẫu chung (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-1-shared-library">shared library</a>), hoặc dùng agent một lần rồi bỏ (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-1-docker-agent">chương 3</a>).</li>
<li>Việc intern hay được giao: "thêm báo cáo test cho job này", "agent đầy đĩa, tìm xem job nào không dọn", "test hỏng mà build vẫn deploy, vì sao".</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) "always và cleanup khác gì nhau?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> Cả hai chạy dù kết quả gì; <code>always</code> được xét đầu tiên, <code>cleanup</code> sau mọi điều kiện khác. Ghi bằng chứng ở <code>always</code>, xoá ở <code>cleanup</code>.</li>
<li><em>Đào sâu: "vì sao thứ tự đó quan trọng?"</em> Xoá sớm thì bước lưu tệp phía sau mất đồ.</li>
<li><em>Lỗi hay gặp:</em> nghĩ chạy theo thứ tự viết trong tệp.</li>
</ul>
<p><strong>2. (Intern/fresher) "UNSTABLE khác FAILURE thế nào?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> FAILURE là có bước hỏng; UNSTABLE là chạy xong nhưng có vấn đề, thường do <code>junit</code> thấy test hỏng.</li>
<li><em>Đào sâu: "vì sao test hỏng mà build của em vẫn đỏ?"</em> Vì lệnh test thoát khác 0 nên <code>sh</code> đã làm đỏ trước, kết quả không lùi về vàng.</li>
<li><em>Lỗi hay gặp:</em> đề xuất <code>|| true</code> mà không nói rủi ro.</li>
</ul>
<p><strong>3. (1–2 năm) "stash, archiveArtifacts và registry: khi nào dùng cái nào?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> stash chuyển tệp nhỏ giữa stage trong một lượt; archive để người tải và truy vết; registry để deploy và dùng chung.</li>
<li><em>Đào sâu: "vì sao không deploy thẳng từ artifact trên Jenkins?"</em> Controller thành điểm chết chung, đĩa phình, và artifact bị dọn theo lịch sử build.</li>
<li><em>Lỗi hay gặp:</em> coi workspace là nơi lưu trữ.</li>
</ul>
<p><strong>4. (3+ năm) "Thiết kế phần sau build cho 50 repo?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> Mẫu chung có phiên bản: báo cáo bắt buộc, chính sách đỏ/vàng thống nhất, artifact mẫu hẹp, thời hạn giữ, dọn mặc định, báo chỉ khi đổi trạng thái.</li>
<li><em>Đào sâu: "làm sao phát hiện repo có test không chạy cái nào?"</em> Không cho <code>allowEmptyResults</code> mặc định, theo dõi số test qua các lượt.</li>
<li><em>Lỗi hay gặp:</em> chỉ nói về công cụ, không nói về chính sách.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Trong <code>b25</code>, chạy <code>./01-bao-cao.sh</code> và <code>node 02-post.mjs</code>.</li>
<li>Chép <code>ci/test-bao-cao.sh</code>, <code>ci/dong-goi.sh</code> vào <code>labflow/ci/</code>, thay <code>labflow/Jenkinsfile</code> bằng tệp của bài, thêm hai dòng <code>bao-cao/</code> và <code>dist/</code> vào <code>.gitignore</code>. Tệp mới giữ Install và Test, thêm stage Dong goi, và chỉ bỏ stage Smoke cho gọn; làm xong bạn thêm Smoke lại. <code>npm ci</code> cần <code>package-lock.json</code> đã commit, như <code>labflow</code> đang có. Commit với quyền chạy của hai script, rồi push.</li>
<li>Trên Jenkins, kiểm plugin JUnit đã cài (Manage Jenkins → Plugins), rồi build job <code>labflow</code>.</li>
<li>Chạy <code>node ../b25/them-test-hong.mjs .</code> trong <code>labflow</code>, commit, push, build lại.</li>
<li>Thay dòng <code>sh</code> của stage Test bằng khối <code>catchError</code>, push, build. Sau đó thêm <code>skipStagesAfterUnstable()</code> và build lần nữa.</li>
</ol>
<pre><code class="language-bash">cd jgc-lab/labflow
cp ../b25/ci/*.sh ci/
cp ../b25/Jenkinsfile Jenkinsfile
printf '%s&#92;n' 'bao-cao/' 'dist/' &gt;&gt; .gitignore
git add -A
git update-index --chmod=+x ci/test-bao-cao.sh ci/dong-goi.sh
git commit -m "them bao cao test va artifact"
git push</code></pre>
<p><strong>Đạt khi:</strong> bước 3 xanh, trang build có kết quả test (2 test) và tệp <code>.tgz</code> tải được; bước 4 đỏ, stage đóng gói bị bỏ qua, trang kết quả test nêu đúng tên test hỏng; bước 5 lần đầu vàng <em>và</em> vẫn có gói, lần sau vàng và không có gói.</p></div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Jenkins) — trên máy bạn, cần thấy:</strong> ở bước 3, log có dòng của <code>junit</code> và của bước lưu artifact; ở bước 4, console in <code>Do: mo Console Output…</code> từ khối <code>failure</code>, và có <code>Vua hong…</code> nếu lượt trước xanh. <strong>Đạt khi:</strong> như tiêu chí ở trên. Làm xong, trả test hỏng về (xoá <code>test/ten-phong.test.mjs</code>).</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">post (việc sau cùng)</span><span class="v">Khối chạy sau stage hoặc pipeline, theo điều kiện.</span></div>
<div class="kv"><span class="k">UNSTABLE (chưa ổn)</span><span class="v">Kết quả vàng, thường do có test hỏng.</span></div>
<div class="kv"><span class="k">Reporter (bộ xuất báo cáo)</span><span class="v">Phần của bộ chạy test quyết định định dạng đầu ra.</span></div>
<div class="kv"><span class="k">JUnit XML (định dạng báo cáo test)</span><span class="v">Tệp ghi từng test để máy đọc.</span></div>
<div class="kv"><span class="k">Artifact (tệp kết quả)</span><span class="v">Tệp được giữ lại sau khi build xong.</span></div>
<div class="kv"><span class="k">Fingerprint (dấu vân tay)</span><span class="v">Mã băm của nội dung, dùng để truy một tệp.</span></div>
<div class="kv"><span class="k">Workspace (thư mục làm việc)</span><span class="v">Nơi build chạy trên agent, không tự sạch.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li><code>post</code> có ở cả stage và pipeline; điều kiện chạy theo thứ tự cố định, <code>always</code> đầu và <code>cleanup</code> cuối; <code>success</code> của stage không chạy khi build đã vàng.</li>
<li><code>junit</code> đặt trong <code>post { always }</code> để test hỏng vẫn có báo cáo.</li>
<li><code>sh</code> hỏng cho đỏ; chỉ <code>junit</code> thấy test hỏng thì vàng, và vàng vẫn đi tiếp nếu không chặn.</li>
<li>Xoá báo cáo cũ trước khi test, và giữ mặc định "không có báo cáo là hỏng".</li>
<li><code>archiveArtifacts</code> dùng mẫu hẹp; kho phát hành là registry, không phải đĩa controller.</li>
<li>Dọn ở <code>cleanup</code>, sau khi đã lấy xong bằng chứng.</li>
</ul>

<h3>Nguồn và đọc thêm</h3>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/syntax/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline Syntax</span><span class="lc-sub">Mục post: mười điều kiện và thứ tự; skipStagesAfterUnstable.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/pipeline/steps/junit/" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">Jenkins — JUnit plugin steps</span><span class="lc-sub">Tham số của bước junit.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/pipeline/steps/core/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Core steps</span><span class="lc-sub">archiveArtifacts và fingerprint.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/ws-cleanup/" target="_blank" rel="noopener">
  <span class="lc-ico">🧹</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Workspace Cleanup plugin</span><span class="lc-sub">cleanWs, mẫu xoá và loại trừ.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/test.html" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js — Test runner</span><span class="lc-sub">Reporter junit và cách dùng nhiều reporter.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/testing/unit_test_reports/" target="_blank" rel="noopener">
  <span class="lc-ico">🦊</span>
  <span class="lc-body"><span class="lc-title">GitLab — Unit test reports</span><span class="lc-sub">artifacts:reports:junit và vì sao nó không đổi trạng thái job.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Codecov — Security update 2021</span><span class="lc-sub">Chính Codecov kể về script tải báo cáo bị sửa.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.6 — The Groovy underneath: script blocks, the sandbox and script approval|||2.6 — Groovy bên dưới: khối script, sandbox và duyệt script",
      slug: "jgc-2-6-groovy",
      type: "LESSON",
      isFreePreview: true,
      description: "Khi nào cần script {}, vì sao không duyệt script bừa, NotSerializableException từ đâu ra, và cách đưa logic ra khỏi Jenkinsfile để test được.",
      content: `${SL('jgc-02-6')}
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.6 · The Groovy under the Jenkinsfile</span>
<h2>A Jenkinsfile is a Groovy program running on the controller, so a sandbox guards it and it must be able to save itself to disk midway</h2>
<p class="lead">This lesson answers: when you need a <code>script { }</code> block; why a build says it is not permitted to call a method, and why you should not just click Approve; where <code>NotSerializableException</code> comes from; and where logic belongs so the Jenkinsfile stays short, safe and testable.</p>

<p>First week of an internship: your mentor asks you to "fix the red pipeline". No test failed. The log mentions <code>RejectedAccessException</code> with a sentence like <em>Scripts not permitted to use …</em>, or a <code>java.io.NotSerializableException</code> line. Neither is a bug in the app. Both come from the way Jenkins runs a Jenkinsfile.</p>

<p>The bridge from two earlier lessons: <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-1-cau-truc">lesson 2.1</a> (the declarative skeleton rejects a bare <code>def</code> or <code>if</code> inside <code>steps</code>) and <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-2-controller-agent">lesson 1.2</a> (a pipeline's Groovy always runs on the controller, the central coordinating machine). This lesson continues from exactly those two points.</p>

<p><em>Groovy</em> is a programming language that runs on the Java virtual machine. You need neither Java nor Groovy knowledge: read <code>def x = …</code> like JavaScript's <code>let x = …</code>. You need the lab from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a>, Node 22 or newer, and a JDK (Java development kit) 17 or newer for one experiment. On Windows, run the <code>.sh</code> files inside WSL (Linux running within Windows).</p>

<h3>Picture it: a dispatcher that thinks, drivers that do the work</h3>
<p>A Jenkinsfile is a printed itinerary. The one reading it is the dispatch office (controller), not the driver (agent). The office reads line by line, works out "if this then that", and only then sends a driver to do real work such as <code>sh</code>. So the computing you write in Groovy happens <strong>at the dispatcher's own desk</strong>, where the keys of the whole company are kept. Two consequences:</p>
<ul>
<li>The office has to limit what you may do at that desk. That is the <em>sandbox</em>, a restricted environment.</li>
<li>The office has to keep notes so it can resume after a power cut. That is <em>CPS</em>, explained below.</li>
</ul>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Jenkinsfile</span><span class="lz-v">Text in the repo. Whoever can edit it can write code the controller will read.</span></div>
<div class="lz-layer"><span class="lz-k">CPS interpreter (controller)</span><span class="lz-v">Runs the Groovy bit by bit and saves its state to disk.</span></div>
<div class="lz-layer"><span class="lz-k">Sandbox (controller)</span><span class="lz-v">Checks every method call, object construction and field access. Not on the allow list means stop.</span></div>
<div class="lz-layer"><span class="lz-k">Step</span><span class="lz-v"><code>sh</code>, <code>junit</code>, <code>readJSON</code>… the "buttons" Jenkins and its plugins offer.</span></div>
<div class="lz-layer"><span class="lz-k">Agent</span><span class="lz-v">The machine that runs real shell commands: <code>npm ci</code>, <code>node …</code>.</span></div>
</div>

<h3>When you need script { }</h3>
<p><code>script { }</code> is a declarative step that opens a region of scripted (program-style) Groovy. The Pipeline Syntax page calls it an "escape hatch": most declarative pipelines should not need it, and a large or complex <code>script</code> block should move into a shared library (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-1-shared-library">lesson 5.1</a>).</p>
<p>Before opening the hatch, ask whether declarative already has it.</p>
<table>
<thead><tr><th>You want to</th><th>Use the built-in</th><th>Need script only when</th></tr></thead>
<tbody>
<tr><td>Run a stage per branch or tag</td><td><code>when</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-2-dieu-kien">2.2</a>)</td><td>Almost never</td></tr>
<tr><td>Run several versions in parallel</td><td><code>matrix</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-3-song-song">2.3</a>)</td><td>The list is only known at run time</td></tr>
<tr><td>Act on failure</td><td><code>post</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-5-post">2.5</a>)</td><td>You must catch midway and go on (try <code>catchError</code> first)</td></tr>
<tr><td>Put a command's output in a variable</td><td>none</td><td><code>sh(returnStdout: true, …)</code></td></tr>
<tr><td>Get the exit code and decide yourself</td><td>none</td><td><code>sh(returnStatus: true, …)</code></td></tr>
</tbody>
</table>
<p>By default a non-zero exit makes <code>sh</code> fail. With <code>returnStatus: true</code> the step returns the code instead of throwing, so <strong>you must check it</strong>. With <code>returnStdout: true</code>, call <code>.trim()</code> to drop the trailing newline.</p>
<p>A variable declared with <code>def</code> inside one <code>script</code> block lives only there. For a later stage to read it, assign <code>env.NAME</code>. Environment variables are always strings: assign the number 3 and you read back <code>"3"</code>.</p>
<p>Here is the kind of <code>script</code> block you will meet in projects. It reads the version in <code>package.json</code> and picks an image tag and a deploy environment. Save it as <code>jgc-lab/b26/Jenkinsfile.truoc</code> ("truoc" means before):</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  stages {
    stage('Chon ban phat hanh') {
      steps {
        script {
          def chu = readFile('package.json')
          def m = (chu =~ /version.: .([0-9.]+)/)
          def phienBan = m[0][1]
          sh 'npm ci'
          def moiTruong = 'khong-deploy'
          if (env.BRANCH_NAME == 'main') {
            moiTruong = 'production'
          } else if (env.BRANCH_NAME.startsWith('release/')) {
            moiTruong = 'staging'
          }
          env.IMAGE_TAG = "&#36;{phienBan}-&#36;{env.BUILD_NUMBER}"
          env.MOI_TRUONG = moiTruong
          echo "tag=&#36;{env.IMAGE_TAG} moi truong=&#36;{env.MOI_TRUONG}"
        }
      }
    }
  }
}</code></pre>
<p>(Not run in this lesson: the authoring machine has no Jenkins or Groovy.) It has three problems we will remove one by one:</p>
<ul>
<li><code>=~</code> creates a <em>Matcher</em> (the result of a regular-expression match), and <code>m</code> is still alive when execution reaches <code>sh 'npm ci'</code>.</li>
<li>The environment rule lives in the Jenkinsfile: testing it means running the whole pipeline.</li>
<li>In a plain Pipeline job (not multibranch), <code>env.BRANCH_NAME</code> is not set, so calling <code>.startsWith</code> on <code>null</code> fails.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — wrapping a whole stage in <code>script</code> because it is "easier to write".</strong> Then <code>if</code> replaces <code>when</code>, <code>try</code> replaces <code>post</code>, and you lose what declarative gives you: a skimmable structure, a linter for the skeleton, skipped stages shown as skipped. Avoid it: every time you open <code>script</code>, write one sentence saying what declarative is missing here. No answer, no block.</p></div>

<h3>The sandbox: a list of what may be called</h3>
<p>The Script Security plugin offers two systems: <em>script approval</em> and <em>Groovy sandboxing</em>. Pipeline enables the sandbox by default. Inside it, <strong>every method call, object construction and field access</strong> is checked against a <em>whitelist</em> (allow list). Each entry is a <em>signature</em>: kind of call, class, method name, parameter types.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">The script calls a method</span><span class="lz-d">For example fetching the Jenkins root object.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">On the list?</span><span class="lz-d">Yes: it runs and you notice nothing.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">No: halt at once</span><span class="lz-d">Build goes red. The signature joins the approval queue.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">An administrator reviews</span><span class="lz-d">Manage Jenkins » In-process Script Approval: approve or deny.</span></div>
</div>
<p>A snippet that gets blocked, because it reaches into <em>internal APIs</em> (functions inside Jenkins itself):</p>
<pre><code class="language-text">script {
  def j = jenkins.model.Jenkins.instance
  echo "so job: &#36;{j.items.size()}"
}</code></pre>
<p>(Not run in this lesson: it needs Jenkins.) The Pipeline Best Practices page says it plainly: using <code>Jenkins.instance</code> in a pipeline indicates misuse. For job information, look for an existing step or ask your administrator.</p>
<h4>Where the blocked signature appears in the log</h4>
<p>Open the Console Output of the red build and search for <code>RejectedAccessException</code> or <code>Scripts not permitted</code>. For the snippet above, the line looks like this (<strong>an illustration of the shape, not output from the authoring machine</strong>):</p>
<pre><code class="language-text">org.jenkinsci.plugins.scriptsecurity.sandbox.RejectedAccessException: Scripts not permitted to use staticMethod jenkins.model.Jenkins getInstance</code></pre>
<p>The line is long, so you may have to scroll sideways. <strong>Everything after "to use" is the signature.</strong> Read it piece by piece, separated by spaces:</p>
<table><thead><tr><th>Piece</th><th>What it is</th><th>Meaning in this example</th></tr></thead><tbody>
<tr><td><code>staticMethod</code></td><td>Kind of call</td><td>A static method: called on the class, no object needed. Other kinds you may meet: <code>method</code> (a method of an object), <code>new</code> (object construction), <code>field</code> (field access).</td></tr>
<tr><td><code>jenkins.model.Jenkins</code></td><td>Class</td><td>The Jenkins root class.</td></tr>
<tr><td><code>getInstance</code></td><td>Method name</td><td>Your code says <code>.instance</code>; Groovy turns that into a call to <code>getInstance()</code>.</td></tr>
</tbody></table>
<p>If the method takes parameters, their types follow the method name. With <code>new</code> there is no method name: the parameter types follow the class. Because the log wording may not match your code exactly (<code>instance</code> versus <code>getInstance</code>), search your Jenkinsfile by class name and property name to find the calling line.</p>
<p>Three things newcomers get wrong:</p>
<ul>
<li><strong>Pipelines written by an administrator are restricted just the same.</strong> The sandbox does not ask who wrote the file.</li>
<li><strong>Turning the sandbox off is not a quick unlock.</strong> An unsandboxed script needs an administrator to approve <strong>the entire script</strong>, and it can call internal APIs directly.</li>
<li><strong>An approved signature is not tied to a job.</strong> It applies wherever Jenkins uses that sandbox.</li>
</ul>

<h3>Try it 1: one Approve spreads to another team</h3>
<p>Create the folder <code>jgc-lab/b26</code>. Save <code>03-duyet.mjs</code> ("duyet" means approve):</p>
<pre><code class="language-javascript">// Sandbox + approval page: jobs of two teams SHARE one list of approved signatures.
const choPhep = new Set([
  'method java.lang.String trim',
  'method java.lang.String startsWith java.lang.String',
]);
const choDuyet = new Set();

function chay(job, cacLoiGoi) {
  for (const chuKy of cacLoiGoi) {
    if (choPhep.has(chuKy)) continue;
    choDuyet.add(chuKy);
    console.log(&#96;  &#36;{job}: DỪNG ở "&#36;{chuKy}"&#96;);
    return;
  }
  console.log(&#96;  &#36;{job}: chạy hết &#36;{cacLoiGoi.length} lời gọi&#96;);
}

const jobWeb = [
  'method java.lang.String trim',
  'staticMethod jenkins.model.Jenkins getInstance',
  'method hudson.model.ItemGroup getItems',
];
const jobKhac = ['staticMethod jenkins.model.Jenkins getInstance', 'method hudson.model.ItemGroup getItems'];

console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/managing/script-approval/');
console.log('1. chưa duyệt gì thêm');
chay('web/main', jobWeb);
console.log('2. quản trị bấm Approve cho chữ ký đang chờ, rồi chạy lại');
for (const k of choDuyet) choPhep.add(k);
choDuyet.clear();
chay('web/main', jobWeb);
console.log('3. bấm Approve tiếp cho chữ ký mới hiện ra');
for (const k of choDuyet) choPhep.add(k);
choDuyet.clear();
chay('web/main', jobWeb);
console.log('4. job của ĐỘI KHÁC, chưa ai duyệt gì cho nó');
chay('thanh-toan/pr-12', jobKhac);</code></pre>
<p>Run <code>node 03-duyet.mjs</code>. The messages are Vietnamese: "DỪNG ở" means halted at, "chạy hết" means ran to the end.</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/managing/script-approval/
1. chưa duyệt gì thêm
  web/main: DỪNG ở "staticMethod jenkins.model.Jenkins getInstance"
2. quản trị bấm Approve cho chữ ký đang chờ, rồi chạy lại
  web/main: DỪNG ở "method hudson.model.ItemGroup getItems"
3. bấm Approve tiếp cho chữ ký mới hiện ra
  web/main: chạy hết 3 lời gọi
4. job của ĐỘI KHÁC, chưa ai duyệt gì cho nó
  thanh-toan/pr-12: chạy hết 2 lời gọi</div>
<p>This is a simulation. It keeps three rules from the In-process Script Approval page: an unknown signature halts the script; it runs only after approval; the approved list is shared, not per job. It <strong>ignores</strong> the real allow list (far longer), the permissions of the running user, and how real Jenkins names each signature (the two strings only illustrate the shape).</p>
<p>Look at step 2: approving one reveals the next, so people keep clicking Approve until green. Look at step 4: the payments team asked for nothing, yet their pull request can now call those methods.</p>

<h3>Why you do not approve blindly</h3>
<p>The documentation warns that unsafe methods should not be enabled without careful consideration. On the approval page there can be three choices: <em>Approve</em>, <em>Deny</em>, and <em>Approve assuming permissions check</em>. The documented example is <code>getItems()</code> (listing jobs): approving it outright may let a user see jobs they have no permission for; the third option allows the call only when the user running the script holds the matching permission.</p>
<table>
<thead><tr><th>Pending signature involves</th><th>Risk</th><th>What to do</th></tr></thead>
<tbody>
<tr><td><code>jenkins.model.Jenkins</code></td><td>The door to the whole system</td><td>Deny, find a step instead</td></tr>
<tr><td><code>java.io.File</code></td><td>Reads and writes the <em>controller's</em> disk, where JENKINS_HOME is</td><td>Deny, use <code>readFile</code> (reads a workspace file)</td></tr>
<tr><td>Starting a process from Groovy (<code>"cmd".execute()</code>)</td><td>Runs on the controller, not the agent</td><td>Deny, use <code>sh</code></td></tr>
<tr><td>Pure string or list handling</td><td>Usually low, still read the class name</td><td>Ask: can a step or external script do it?</td></tr>
</tbody>
</table>
<p>This table is the lesson's review aid, not an official Jenkins classification. The takeaway for an intern: <strong>you are not the one who clicks Approve</strong>. Your job is to change the code so no approval is needed, or to tell the administrator which method, what for, and why there is no other way.</p>

<h3>The attacker's angle: the sandbox has been bypassed before</h3>
<p>A sandbox is one barrier, not an absolute wall. The Jenkins security advisory of <strong>8 January 2019</strong> (SECURITY-1266, CVE-2019-1003000 / 1003001 / 1003002) reported that the sandbox of Script Security and the Pipeline plugins could be circumvented during the <em>compilation phase</em> of a script, using annotations such as <code>@Grab</code>. Users with Overall/Read permission, or able to control a Jenkinsfile or a sandboxed shared library, could execute arbitrary code on the controller. Fixed in Script Security 1.50, Pipeline: Groovy 2.61.1, Pipeline: Declarative 1.3.4.1.</p>
<p>The Script Security plugin page lists many later "sandbox bypass" fixes, including in 2026. Lessons and defences:</p>
<ul>
<li>Update plugins following the security advisories (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-3-plugin">lesson 5.3</a>).</li>
<li>Treat permission to edit a Jenkinsfile as permission to run code: pull requests from strangers should not build on a Jenkins that holds real secrets (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-3-bao-mat-agent">lesson 3.3</a>).</li>
<li>A shared library marked <em>trusted</em> runs <strong>outside</strong> the sandbox. The documentation warns that anyone able to push to that repository could obtain unlimited access to Jenkins.</li>
</ul>

<h3>CPS: why Jenkins must "save the game" midway</h3>
<p>A build can last hours, for instance while waiting for someone to approve a deploy. If the controller restarts, Jenkins wants to resume, not start over. So it does not run Groovy the ordinary way but applies a <em>CPS</em> (continuation-passing style) transform, where "the rest of the work" is held as data. That lets the state, <strong>local variables</strong> included, be saved to a file called <code>program.dat</code> in the build directory.</p>
<p>Think of a game with a save button. To save, every item in your bag must be writable as data. One unwritable item and saving fails. Writing an object as bytes so it can be rebuilt later is called <em>serialization</em>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Groovy runs</span><span class="lz-d">Assigns variables, branches.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">An asynchronous step</span><span class="lz-d">For example <code>sh</code>: it must wait for the agent.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Save program.dat</span><span class="lz-d">Every live variable must serialize. Otherwise: NotSerializableException.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Controller restarts</span><span class="lz-d">Reads program.dat and continues where it stopped.</span></div>
</div>

<h3>Try it 2: what can be written and what cannot</h3>
<p>You do not need Jenkins to see the root cause: plain Java has serialization too, and Java's <code>Matcher</code> cannot be written. Save <code>TuanTu.java</code> ("tuan tu" means serialize; the modes are luu = save, tiep = resume, chuoi = string):</p>
<pre><code class="language-java">// Jenkins must be able to WRITE local variables to disk and read them back. Plain Java, NOT Jenkins.
// Usage: java TuanTu.java luu | tiep | matcher | chuoi
import java.io.*;
import java.util.*;
import java.util.regex.*;

public class TuanTu {
  static final File TEP = new File("program.dat");

  static void ghi(Map&lt;String, Object&gt; bien) throws IOException {
    try (var ra = new ObjectOutputStream(new FileOutputStream(TEP))) {
      ra.writeObject(new LinkedHashMap&lt;&gt;(bien));
    }
  }

  @SuppressWarnings("unchecked")
  public static void main(String[] args) throws Exception {
    System.out.println("MÔ PHỎNG (không phải Jenkins thật): tuần tự hoá của Java — " + args[0]);
    var bien = new LinkedHashMap&lt;String, Object&gt;();
    String chu = "{&#92;"version&#92;": &#92;"1.4.0&#92;"}";
    switch (args[0]) {
      case "luu" -&gt; {
        bien.put("buocDaXong", 1);
        bien.put("phienBan", "1.4.0");
        ghi(bien);
        System.out.println("đã ghi " + bien + " rồi tiến trình TẮT");
      }
      case "tiep" -&gt; {
        try (var vao = new ObjectInputStream(new FileInputStream(TEP))) {
          var doc = (Map&lt;String, Object&gt;) vao.readObject();
          System.out.println("tiến trình MỚI đọc lại: " + doc);
          System.out.println("làm tiếp từ bước " + ((int) doc.get("buocDaXong") + 1));
        }
      }
      case "matcher", "chuoi" -&gt; {
        Matcher m = Pattern.compile("&#92;"version&#92;": &#92;"([^&#92;"]+)&#92;"").matcher(chu);
        if (!m.find()) throw new IllegalStateException("không thấy version");
        bien.put("chu", chu);
        if (args[0].equals("matcher")) bien.put("m", m);        // keep the whole match object
        else bien.put("phienBan", m.group(1));                  // keep only the extracted string
        try {
          ghi(bien);
          System.out.println("ghi được, các biến: " + bien.keySet());
        } catch (NotSerializableException e) {
          System.out.println("KHÔNG ghi được: " + e);
        }
      }
      default -&gt; throw new IllegalArgumentException(args[0]);
    }
  }
}</code></pre>
<p>And <code>02-tuan-tu.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Each java command is a separate process, like the controller before and after a restart.
set -euo pipefail
cd "$(dirname "$0")"
JAVA="&#36;{JAVA:-java}"
trap 'rm -f program.dat' EXIT
for viec in luu tiep matcher chuoi; do
  "$JAVA" TuanTu.java "$viec"
done</code></pre>
<p>Run <code>chmod +x 02-tuan-tu.sh &amp;&amp; ./02-tuan-tu.sh</code> (if <code>java</code> is not found, set the <code>JAVA</code> variable to its path):</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật): tuần tự hoá của Java — luu
đã ghi {buocDaXong=1, phienBan=1.4.0} rồi tiến trình TẮT
MÔ PHỎNG (không phải Jenkins thật): tuần tự hoá của Java — tiep
tiến trình MỚI đọc lại: {buocDaXong=1, phienBan=1.4.0}
làm tiếp từ bước 2
MÔ PHỎNG (không phải Jenkins thật): tuần tự hoá của Java — matcher
KHÔNG ghi được: java.io.NotSerializableException: java.util.regex.Matcher
MÔ PHỎNG (không phải Jenkins thật): tuần tự hoá của Java — chuoi
ghi được, các biến: [chu, phienBan]</div>
<p>The authoring machine used JDK 21. First five lines (the first two runs): one process writes state and exits, another reads it and carries on. The last two runs are the point: keeping the whole <code>Matcher</code> means it <strong>cannot be written</strong> ("KHÔNG ghi được"); keeping only the string taken from it works ("ghi được"). Limits of this simulation: Jenkins uses its own serialization machinery and substitutes some special objects, so the real message in a Jenkins log may be longer and different. What carries over: the class name after <code>NotSerializableException</code> tells you <strong>which object</strong> could not be written.</p>

<h3>Fixing NotSerializableException: three ways, in order of preference</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Do not process data in Groovy</div><div class="lz-nsub">Let a script on the agent do it, or use a step such as readJSON. Groovy only receives strings.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Wrap it in a @NonCPS method</div><div class="lz-nsub">The awkward object is born and dies inside the method, which returns a string.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Drop the reference before the next step</div><div class="lz-nsub">After taking the value, set m = null. It works but the next editor can easily break it.</div></div></div>
</div>
<p>Way 2 looks like this, with the method <strong>outside</strong> the <code>pipeline { }</code> block:</p>
<pre><code class="language-text">@NonCPS
String docPhienBan(String chu) {
  def m = (chu =~ /version.: .([0-9.]+)/)
  return m ? m[0][1] : null
}</code></pre>
<p>(Not run in this lesson: it needs Jenkins.) Call it inside <code>script</code>: <code>def phienBan = docPhienBan(readFile('package.json'))</code>. <em>@NonCPS</em> means "do not CPS-transform this method, run it straight through like ordinary Groovy". In exchange there are hard rules:</p>
<ul>
<li><strong>Do not call steps</strong> (<code>sh</code>, <code>node</code>, <code>sleep</code>…) or other CPS methods from inside.</li>
<li>Parameters and return values should be serializable; awkward objects stay local.</li>
<li><code>@NonCPS</code> does not escape the sandbox: calls inside are still checked.</li>
</ul>
<p>Break the first rule and something odd happens: the method "runs" but does only part of the work. The log has a warning starting <code>expected to call … but wound up catching …</code>. One verbatim example from the documentation:</p>
<pre><code class="language-text">expected to call WorkflowScript.compileOnPlatforms but wound up catching node</code></pre>
<p>(Copied from the CPS Method Mismatches page, not output from the authoring machine.) The same page names two more stumbles: calling a step in a <em>constructor</em>, and passing a closure (a <code>{ … }</code> block used as a value) to a library method that is not CPS-transformed, such as <code>toSorted</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — answering NotSerializableException by saving less.</strong> Jenkins has a <em>durability</em> level (how often it writes to disk) called <code>PERFORMANCE_OPTIMIZED</code>. The documentation advises against using it to dodge serialization problems. Fix the code that holds the unwritable object.</p></div>

<h3>Keep logic out of the Jenkinsfile</h3>
<p>The Pipeline Best Practices page puts it in one idea: use Groovy to <strong>connect</strong> actions, not as the main functionality of the pipeline. The reason: Groovy always runs on the controller, spending memory and CPU on the machine the whole company shares. The page names names: avoid <code>JsonSlurper</code> (Groovy's JSON reader) and call <code>jq</code> in <code>sh</code>; do not make HTTP requests from Groovy, use <code>curl</code> on an agent.</p>
<table>
<thead><tr><th>Kind of work</th><th>Where it goes</th><th>Testable without Jenkins?</th></tr></thead>
<tbody>
<tr><td>Stage order, conditions, cleanup</td><td>Declarative blocks in the Jenkinsfile</td><td>No</td></tr>
<tr><td>Build and deploy command sequences</td><td>Scripts in <code>ci/*.sh</code></td><td>Yes</td></tr>
<tr><td>Branching rules, JSON reading</td><td>A Node or Java file with tests</td><td>Yes</td></tr>
<tr><td>Glue repeated across repos</td><td>Shared library (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-1-shared-library">lesson 5.1</a>)</td><td>Needs extra setup</td></tr>
</tbody>
</table>
<p>You met the same "logic is code, the CI file just calls it" idea in <a href="/courses/github-actions/learn?lessonSlug=ga-12-3-action-js-docker">GitHub Actions 12.3 — JavaScript and Docker actions</a>; when bash stops being the right tool is in <a href="/courses/linux-bash/learn?lessonSlug=lnx-7-5-script-hoan-chinh">Linux &amp; Bash 7.5</a>.</p>

<h3>Try it 3: move the rule to Node and test it</h3>
<p>Inside <code>b26</code>, create the folders <code>ci</code> and <code>test</code>. Create <code>package.json</code>:</p>
<pre><code class="language-json">{ "name": "labflow", "version": "1.4.0", "private": true, "type": "module" }</code></pre>
<p><code>ci/luat.mjs</code> holds the rule ("luat"), a <em>pure function</em> (same input, same output, no file reading):</p>
<pre><code class="language-javascript">// Rule for the image tag and deploy environment. Pure function: no file reading, knows nothing about Jenkins.
export function lapKeHoach({ phienBan, nhanh, soBuild }) {
  if (!/^&#92;d+&#92;.&#92;d+&#92;.&#92;d+$/.test(phienBan)) throw new Error(&#96;phiên bản lạ: &#36;{phienBan}&#96;);
  let moiTruong = 'khong-deploy';
  if (nhanh === 'main') moiTruong = 'production';
  else if (nhanh.startsWith('release/')) moiTruong = 'staging';
  return { tag: &#96;&#36;{phienBan}-&#36;{soBuild}&#96;, moiTruong };
}</code></pre>
<p><code>ci/ke-hoach.mjs</code> ("plan") is the wiring:</p>
<pre><code class="language-javascript">// The wiring: read package.json + environment variables, print the plan as JSON.
import fs from 'node:fs';
import { lapKeHoach } from './luat.mjs';

const { version } = JSON.parse(fs.readFileSync('package.json', 'utf8'));
console.log(JSON.stringify(lapKeHoach({
  phienBan: version,
  nhanh: process.env.BRANCH_NAME ?? '',
  soBuild: process.env.BUILD_NUMBER ?? 'local',
})));</code></pre>
<p><code>test/ke-hoach.test.mjs</code>:</p>
<pre><code class="language-javascript">import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lapKeHoach } from '../ci/luat.mjs';

const goc = { phienBan: '1.4.0', soBuild: '37' };

test('main thì lên production', () =&gt; {
  assert.deepEqual(lapKeHoach({ ...goc, nhanh: 'main' }), { tag: '1.4.0-37', moiTruong: 'production' });
});

test('release/* thì lên staging', () =&gt; {
  assert.equal(lapKeHoach({ ...goc, nhanh: 'release/1.4' }).moiTruong, 'staging');
});

test('nhánh khác, kể cả tên giống main, thì không deploy', () =&gt; {
  for (const nhanh of ['feat/main', 'main-cu', '']) {
    assert.equal(lapKeHoach({ ...goc, nhanh }).moiTruong, 'khong-deploy');
  }
});

test('phiên bản có ký tự lạ bị từ chối', () =&gt; {
  assert.throws(() =&gt; lapKeHoach({ ...goc, nhanh: 'main', phienBan: '1.0.0; id' }), /phiên bản lạ/);
});</code></pre>
<p><code>01-ke-hoach.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Run the pipeline logic ON YOUR OWN MACHINE, no Jenkins needed.
set -euo pipefail
cd "$(dirname "$0")"
for nhanh in main release/1.4 feat/dat-phong; do
  printf '%-16s ' "$nhanh"
  BRANCH_NAME="$nhanh" BUILD_NUMBER=37 node ci/ke-hoach.mjs
done
echo '--- test'
node --test --test-reporter=tap test/ke-hoach.test.mjs | grep -E '^(ok|not ok|# pass|# fail)'</code></pre>
<p>Run <code>chmod +x 01-ke-hoach.sh &amp;&amp; ./01-ke-hoach.sh</code>:</p>
<div class="out">main             {"tag":"1.4.0-37","moiTruong":"production"}
release/1.4      {"tag":"1.4.0-37","moiTruong":"staging"}
feat/dat-phong   {"tag":"1.4.0-37","moiTruong":"khong-deploy"}
--- test
ok 1 - main thì lên production
ok 2 - release/* thì lên staging
ok 3 - nhánh khác, kể cả tên giống main, thì không deploy
ok 4 - phiên bản có ký tự lạ bị từ chối
# pass 4
# fail 0</div>
<p>Really run on the authoring machine (macOS arm64, Node 26.8.1). You just exercised all three deploy paths with one command and without pushing a commit. The third test catches a branch like <code>feat/main</code> being mistaken for <code>main</code>. The fourth rejects an odd version string before it becomes a tag name. <code>moiTruong</code> means environment and <code>khong-deploy</code> means no deploy.</p>
<p>Now the Jenkinsfile only calls and receives. Save <code>b26/Jenkinsfile</code>:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  stages {
    stage('Cai dat') {
      steps {
        sh 'npm ci'
      }
    }
    stage('Chon ban phat hanh') {
      steps {
        script {
          def chu = sh(returnStdout: true, script: 'node ci/ke-hoach.mjs').trim()
          def keHoach = readJSON(text: chu, returnPojo: true)
          env.IMAGE_TAG = keHoach.tag
          env.MOI_TRUONG = keHoach.moiTruong
        }
        echo "tag=&#36;{env.IMAGE_TAG} moi truong=&#36;{env.MOI_TRUONG}"
      }
    }
  }
}</code></pre>
<p>(Not run in this lesson: it needs Jenkins.) Notice:</p>
<ul>
<li><code>readJSON</code> comes from the <strong>Pipeline Utility Steps</strong> plugin, which must be installed. <code>returnPojo: true</code> yields a Java <code>LinkedHashMap</code> or <code>ArrayList</code>; by default it returns a json-lib object.</li>
<li>The <code>sh</code> command is single-quoted. The script reads <code>BRANCH_NAME</code> from the environment, so the branch name (chosen by whoever pushed) is never pasted into shell code (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-3-ro-ri">lesson 4.3</a> covers string interpolation in depth).</li>
<li>In a non-multibranch job <code>BRANCH_NAME</code> is empty, the script uses an empty string and returns <code>khong-deploy</code>. It fails towards safety.</li>
</ul>
<p>Last, a small tool to scan a Jenkinsfile you are handed. Copy <code>doc-jf.mjs</code> from <code>jgc-lab/b21</code> (lesson 2.1) into <code>b26</code> and save <code>04-soi-script.mjs</code>:</p>
<pre><code class="language-javascript">// Counts script { } blocks and looks for a few warning signs. Matches TEXT, does not understand Groovy.
// Usage: node 04-soi-script.mjs Jenkinsfile.truoc Jenkinsfile
import fs from 'node:fs';
import { docCay, ten } from './doc-jf.mjs';

const DAU_HIEU = [
  [/=~/, 'toán tử =~ tạo Matcher (không tuần tự hoá được)'],
  [/JsonSlurper/, 'JsonSlurper chạy trên controller'],
  [/Jenkins&#92;.(instance|getInstance)/, 'chạm API nội bộ của Jenkins'],
  [/new&#92;s+(java&#92;.io&#92;.)?File&#92;b/, 'new File đọc đĩa của controller'],
  [/^(if|else|for|while)&#92;b|^&#92;}&#92;s*else/, 'rẽ nhánh / vòng lặp: nên là mã có test'],
];

const lenh = (nut) =&gt; (nut.con === null ? [nut.head] : [nut.head, ...nut.con.flatMap(lenh)]);
const timScript = (nut) =&gt; (ten(nut) === 'script' &amp;&amp; nut.con ? [nut] : (nut.con ?? []).flatMap(timScript));

console.log('SOÁT CHỮ (không phải trình biên dịch Groovy)');
for (const tep of process.argv.slice(2)) {
  const khoi = timScript(docCay(fs.readFileSync(tep, 'utf8')));
  const dong = khoi.flatMap((k) =&gt; k.con.flatMap(lenh)).filter(Boolean);
  console.log(&#96;&#92;n&#36;{tep}: &#36;{khoi.length} khối script, &#36;{dong.length} câu lệnh/khối bên trong&#96;);
  for (const [mau, y] of DAU_HIEU) {
    const trung = dong.filter((d) =&gt; mau.test(d));
    if (trung.length) console.log(&#96;  - &#36;{y} (&#36;{trung.length})&#96;);
  }
}</code></pre>
<p>Run <code>node 04-soi-script.mjs Jenkinsfile.truoc Jenkinsfile</code>:</p>
<div class="out">SOÁT CHỮ (không phải trình biên dịch Groovy)

Jenkinsfile.truoc: 1 khối script, 12 câu lệnh/khối bên trong
  - toán tử =~ tạo Matcher (không tuần tự hoá được) (1)
  - rẽ nhánh / vòng lặp: nên là mã có test (2)

Jenkinsfile: 1 khối script, 4 câu lệnh/khối bên trong</div>
<p>It only matches text: it does not know what the sandbox will block or which variables survive a step. In the output, "khối script" means script blocks and "câu lệnh/khối" means statements or blocks inside. Use it to learn <strong>where to read carefully</strong>, not to reach a verdict.</p>

<h3>Try it on your own Jenkins</h3>
<p>Install the Pipeline Utility Steps plugin. On a trial branch of the <code>labflow</code> repo, copy in <code>ci/</code>, <code>test/</code> and the new <code>Jenkinsfile</code> from <code>b26</code>, commit, push, point a trial job at that branch and run it. Keep <code>labflow</code>'s own <code>package.json</code> and <code>package-lock.json</code>. Then try restarting the controller midway: add a stage with <code>sh 'sleep 90'</code>, run it, and in <code>jgc-lab/lab</code> type:</p>
<pre><code class="language-bash">docker compose restart jenkins
docker compose logs --tail=50 jenkins</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Jenkins and does not use Docker) — on your machine you should see:</strong> the release stage prints <code>tag=…</code> and <code>moi truong=…</code>; after the restart, the unfinished build reappears and continues instead of starting at the first stage. If your <code>package.json</code> version is not three dot-separated numbers, the script fails the stage on purpose. <strong>Done when:</strong> Console Output shows the build continuing after the controller came back, and you did not have to approve any signature.</p></div>

<h3>What if…</h3>
<ul>
<li><strong>"Replay" is green but the main branch is red?</strong> Both runs are on the same Jenkins, so look for <em>different inputs</em>. Replay runs the script as you edited it in the Replay box; that text is not committed for you. It may also run on the older commit of the build you replayed, not the latest one. Compare three things: the Jenkinsfile text (Replay box against the file on the main branch), the commit each run checked out, and variables such as <code>BRANCH_NAME</code> (replay a build of another branch and a <code>when</code> condition may take a different path). If the Replay edit is the fix, copy it back into the Jenkinsfile and commit it.</li>
<li><strong>Green on the test Jenkins but red on the real one?</strong> Now there are two different servers. Each Jenkins has its own list of approved signatures, and plugin versions may differ. Read the error line: for a <code>RejectedAccessException</code>, check the signature against the In-process Script Approval page on both; for anything else, compare plugin versions.</li>
<li><strong>Jenkins is rebuilt from scratch?</strong> Hand-clicked approvals may be gone. A pipeline that needs none is ready immediately.</li>
<li><strong>Your SWP391 team project uses Jenkins?</strong> Keep the Jenkinsfile as a few stages calling scripts. Teammates can run <code>ci/*.sh</code> on their machines without learning Groovy.</li>
</ul>

<h3>Three platforms compared, and cuongthai.com</h3>
<table>
<thead><tr><th></th><th>Jenkins</th><th>GitHub Actions</th><th>GitLab CI</th></tr></thead>
<tbody>
<tr><td>Logic written in the CI file</td><td>Groovy (<code>script</code> blocks, scripted)</td><td>Short <code>&#36;{{ }}</code> expressions and shell</td><td>YAML, <code>rules</code> and shell</td></tr>
<tr><td>Where your code runs</td><td>Groovy on the controller, <code>sh</code> on the agent</td><td>Steps run on the runner</td><td><code>script</code> runs on the runner</td></tr>
<tr><td>As logic grows</td><td>External scripts, shared library</td><td>External scripts, actions</td><td>External scripts, <code>include</code></td></tr>
</tbody>
</table>
<p><code>ci/ke-hoach.mjs</code> runs on all three; only the names of the branch and build-number variables change. That pays off most in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-2-sang-jenkins">chapter 9 (porting the pipeline)</a>.</p>
<div class="note-ct"><p><strong>For cuongthai.com:</strong> deployment is a script run by hand on the home machine, and GitHub Actions only runs lint and typecheck. Without Jenkins there is no sandbox or CPS to worry about, and adding a controller just to run that script adds a machine to patch and back up. What is worth carrying over is the habit: logic lives in a script you can try. The 23/09/2026 lesson (the script pushed <code>HEAD</code> as of push time instead of the deployed commit) is the kind of rule that deserves its own check. Jenkins earns its place when many people and repos need one shared place to run, approve and keep history, or when the client already uses it.</p></div>

<h3>How companies do it</h3>
<ul>
<li>The Jenkinsfile lives in the repo and changes through pull requests. Reviewers tend to question long <code>script</code> blocks.</li>
<li>Script approval belongs to administrators. Many teams require a record of which signature, who asked and why, and prune unused ones now and then.</li>
<li>Shared logic goes into a versioned shared library; push access to a trusted library repo is locked down like administrator access.</li>
<li>Typical intern tasks: "the job is red with NotSerializableException", "move this Groovy JSON parsing into a script", "remove the use of <code>Jenkins.instance</code>".</li>
</ul>

<h3>What interviewers ask</h3>
<p><strong>Intern/fresher — "What is the script block in declarative for?"</strong></p>
<p>Sample answer: it opens a Groovy region for what declarative lacks, such as assigning command output or dynamic loops; keep it short and move big logic to scripts or a shared library. Follow-up: "Why not write the whole pipeline in it?" (structure lost, hard to review, Groovy runs on the controller). Common mistake: saying the <code>script</code> block runs "on the agent".</p>
<p><strong>Fresher — "A build says Scripts not permitted to use…, what do you do?"</strong></p>
<p>Sample answer: read the blocked signature (the part after "to use" in the log: kind of call, class, method name), find the line calling it, replace it with a built-in step or an agent-side script; only if nothing else works, send it to an administrator with reasons. Follow-up: "Once approved, who can use it?" (not tied to the job, it applies broadly). Common mistake: "turn the sandbox off".</p>
<p><strong>1–2 years — "What is NotSerializableException in a pipeline?"</strong></p>
<p>Sample answer: Pipeline is CPS-transformed and saves state to resume after restarts; local variables alive across a step must serialize. Fix by not keeping that object, or wrapping the work in <code>@NonCPS</code>. Follow-up: "Why no <code>sh</code> inside <code>@NonCPS</code>?" (non-CPS code may not call CPS code: it cannot pause). Common mistake: putting <code>@NonCPS</code> everywhere.</p>
<p><strong>3+ years — "How do you govern script approval and shared libraries across teams?"</strong></p>
<p>Sample answer: keep the sandbox on, approve sparingly, put privileged work into a small trusted library with review and tests, lock push access, follow plugin advisories. Follow-up: "Risk of a trusted library?" (runs outside the sandbox; whoever can push has unlimited access). Common mistake: treating the sandbox as enough and not updating plugins.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Build <code>jgc-lab/b26</code> with the files above, then run <code>./01-ke-hoach.sh</code> and <code>node 04-soi-script.mjs Jenkinsfile.truoc Jenkinsfile</code>.</li>
<li>Add a rule: branches starting with <code>hotfix/</code> go to <code>staging</code>. Write the test first in <code>test/ke-hoach.test.mjs</code>, watch it fail, then edit <code>ci/luat.mjs</code> until it passes.</li>
<li>Run <code>./02-tuan-tu.sh</code>. In <code>TuanTu.java</code>, in the <code>matcher</code> mode change <code>bien.put("m", m)</code> to <code>bien.put("m", m.group(1))</code>, run again and explain the difference.</li>
<li>Predict first: if the payments team in <code>03-duyet.mjs</code> ran before any approval, which signature would stop it? Edit the file to check.</li>
</ol>
<p><strong>Done when:</strong> the new test appears with <code>ok</code> and <code># fail 0</code>; the edited <code>matcher</code> run prints "ghi được" (written); your step 4 prediction matches the output.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">script step</span><span class="v">A free Groovy region inside declarative steps.</span></div>
<div class="kv"><span class="k">Groovy sandbox</span><span class="v">An environment that only allows calls on an allow list.</span></div>
<div class="kv"><span class="k">Signature</span><span class="v">A description of one method: class, name, parameter types.</span></div>
<div class="kv"><span class="k">Script approval</span><span class="v">An administrator allows extra signatures, or approves a whole unsandboxed script.</span></div>
<div class="kv"><span class="k">CPS (continuation-passing style)</span><span class="v">A code transform that makes pausing, saving and resuming possible.</span></div>
<div class="kv"><span class="k">Serialization</span><span class="v">Writing an object as bytes so it can be rebuilt later.</span></div>
<div class="kv"><span class="k">@NonCPS</span><span class="v">Marks a method that runs straight through and may not call steps.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li><code>script { }</code> is an escape hatch: open it only when declarative truly lacks something, and keep it short.</li>
<li>Pipeline Groovy runs on the controller, inside a sandbox that checks every call.</li>
<li>An approved signature applies broadly, so change the code first and ask for approval last.</li>
<li>The sandbox has been bypassed (8 January 2019 and many later fixes): update plugins and control who can edit a Jenkinsfile.</li>
<li>Variables alive across a step must serialize; use <code>@NonCPS</code> only for pure computation.</li>
<li>Put logic in tested scripts; let the Jenkinsfile only connect steps.</li>
</ul>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/syntax/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline Syntax</span><span class="lc-sub">The script step and the other declarative building blocks.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/managing/script-approval/" target="_blank" rel="noopener">
  <span class="lc-ico">🛂</span>
  <span class="lc-body"><span class="lc-title">Jenkins — In-process Script Approval</span><span class="lc-sub">Sandbox, approving signatures versus whole scripts, permission-checked approval.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/cps-method-mismatches/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline CPS Method Mismatches</span><span class="lc-sub">The @NonCPS rules and the "expected to call … but wound up catching" warnings.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/pipeline-best-practices/" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline Best Practices</span><span class="lc-sub">Groovy as glue, what not to run on the controller, serialization advice.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/shared-libraries/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Shared Libraries</span><span class="lc-sub">Trusted versus untrusted libraries and the push-access warning.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/security/advisory/2019-01-08/" target="_blank" rel="noopener">
  <span class="lc-ico">🔓</span>
  <span class="lc-body"><span class="lc-title">Jenkins Security Advisory 2019-01-08</span><span class="lc-sub">The sandbox bypass in Script Security and Pipeline plugins.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/script-security/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Script Security plugin</span><span class="lc-sub">How the sandbox works and the list of past advisories.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/pipeline/steps/pipeline-utility-steps/" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline Utility Steps reference</span><span class="lc-sub">readJSON parameters, including returnPojo.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.6 · Groovy bên dưới Jenkinsfile</span>
<h2>Jenkinsfile là một chương trình Groovy chạy trên controller, nên nó bị canh bởi sandbox và phải ghi được ra đĩa giữa chừng</h2>
<p class="lead">Bài này trả lời: khi nào cần khối <code>script { }</code>; vì sao build báo "không được phép gọi hàm này" và vì sao không nên bấm Approve (duyệt) cho qua; lỗi <code>NotSerializableException</code> từ đâu ra; và nên đặt logic ở đâu để Jenkinsfile ngắn, an toàn, test được.</p>

<p>Tình huống tuần đầu thực tập: mentor nhờ "sửa giúp cái pipeline đỏ". Log không có test nào hỏng. Nó có một dòng nhắc <code>RejectedAccessException</code> (ngoại lệ từ chối truy cập) kèm câu kiểu <em>Scripts not permitted to use …</em>, hoặc dòng <code>java.io.NotSerializableException</code> (ngoại lệ không tuần tự hoá được). Cả hai đều không phải lỗi của app. Chúng đến từ chính cách Jenkins chạy Jenkinsfile.</p>

<p>Cầu nối với hai bài trước: <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-1-cau-truc">bài 2.1</a> (khung declarative không cho viết <code>def</code>, <code>if</code> thẳng trong <code>steps</code>) và <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-2-controller-agent">bài 1.2</a> (phần Groovy của pipeline luôn chạy trên controller, tức máy điều phối trung tâm). Bài này đi tiếp từ đúng hai chỗ đó.</p>

<p><em>Groovy</em> là ngôn ngữ lập trình chạy trên máy ảo Java. Bạn không cần biết Java hay Groovy để học bài này: đọc <code>def x = …</code> như <code>let x = …</code> của JavaScript là đủ. Cần lab ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a>, Node 22 trở lên, và một JDK (bộ công cụ Java) bản 17 trở lên cho một bài thử. Trên Windows, chạy các tệp <code>.sh</code> trong WSL (Linux chạy trong Windows).</p>

<h3>Liên tưởng: tổng đài tự suy nghĩ, tài xế chạy việc</h3>
<p>Jenkinsfile giống lịch trình in ra giấy. Người đọc lịch trình là tổng đài (controller), không phải tài xế (agent). Tổng đài đọc từng dòng, tự tính "nếu thế này thì làm thế kia", rồi mới gọi tài xế đi làm việc thật như <code>sh</code>. Vậy phần tính toán bạn viết bằng Groovy chạy <strong>ngay tại bàn của tổng đài</strong>, nơi cất chìa khoá của cả hãng. Hai hệ quả:</p>
<ul>
<li>Tổng đài phải hạn chế bạn được làm gì tại bàn đó. Đó là <em>sandbox</em> (hộp cát: môi trường bị giới hạn).</li>
<li>Tổng đài phải ghi sổ để lỡ mất điện thì làm tiếp được. Đó là <em>CPS</em>, sẽ giải thích ở phần dưới.</li>
</ul>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Jenkinsfile</span><span class="lz-v">Văn bản trong repo. Ai sửa được tệp này là viết được mã cho controller đọc.</span></div>
<div class="lz-layer"><span class="lz-k">Bộ thông dịch CPS (controller)</span><span class="lz-v">Chạy phần Groovy từng chút, lưu trạng thái ra đĩa.</span></div>
<div class="lz-layer"><span class="lz-k">Sandbox (controller)</span><span class="lz-v">Soi từng lời gọi hàm, tạo đối tượng, đọc trường. Không có trong danh sách cho phép thì dừng.</span></div>
<div class="lz-layer"><span class="lz-k">Step</span><span class="lz-v"><code>sh</code>, <code>junit</code>, <code>readJSON</code>… những "nút bấm" Jenkins và plugin cung cấp.</span></div>
<div class="lz-layer"><span class="lz-k">Agent</span><span class="lz-v">Máy chạy lệnh shell thật: <code>npm ci</code>, <code>node …</code>.</span></div>
</div>

<h3>Khi nào cần script { }</h3>
<p><code>script { }</code> là một step của declarative, mở ra một vùng viết Groovy kiểu scripted (viết như chương trình). Trang Pipeline Syntax gọi nó là "escape hatch" (cửa thoát hiểm): phần lớn trường hợp declarative không cần tới, và khối <code>script</code> to hoặc rắc rối nên chuyển vào shared library (thư viện dùng chung, học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-1-shared-library">bài 5.1</a>).</p>
<p>Trước khi mở cửa thoát hiểm, hỏi: declarative đã có sẵn chưa?</p>
<table>
<thead><tr><th>Bạn muốn</th><th>Dùng cái có sẵn</th><th>Chỉ cần script khi</th></tr></thead>
<tbody>
<tr><td>Chạy stage theo nhánh, tag</td><td><code>when</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-2-dieu-kien">2.2</a>)</td><td>Gần như không</td></tr>
<tr><td>Chạy nhiều phiên bản song song</td><td><code>matrix</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-3-song-song">2.3</a>)</td><td>Danh sách nhánh chỉ biết lúc chạy</td></tr>
<tr><td>Làm việc khi hỏng</td><td><code>post</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-5-post">2.5</a>)</td><td>Cần bắt lỗi giữa chừng rồi đi tiếp (có thể dùng <code>catchError</code> trước)</td></tr>
<tr><td>Lấy chữ một lệnh in ra vào biến</td><td>không có</td><td><code>sh(returnStdout: true, …)</code></td></tr>
<tr><td>Lấy mã thoát để tự quyết</td><td>không có</td><td><code>sh(returnStatus: true, …)</code></td></tr>
</tbody>
</table>
<p>Mặc định <code>sh</code> thoát khác 0 là bước hỏng. Với <code>returnStatus: true</code> thì step trả về mã thoát thay vì ném lỗi, nên bạn <strong>phải tự kiểm</strong> con số đó. Với <code>returnStdout: true</code>, nhớ <code>.trim()</code> để bỏ ký tự xuống dòng cuối.</p>
<p>Biến khai bằng <code>def</code> trong một khối <code>script</code> chỉ sống trong khối đó. Muốn stage sau đọc được, gán vào <code>env.TEN</code>. Biến môi trường luôn là chuỗi: gán số 3 thì đọc ra chữ <code>"3"</code>.</p>
<p>Đây là kiểu khối <code>script</code> bạn dễ gặp ở dự án. Nó đọc phiên bản trong <code>package.json</code>, chọn tag ảnh và môi trường deploy. Lưu thành <code>jgc-lab/b26/Jenkinsfile.truoc</code>:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  stages {
    stage('Chon ban phat hanh') {
      steps {
        script {
          def chu = readFile('package.json')
          def m = (chu =~ /version.: .([0-9.]+)/)
          def phienBan = m[0][1]
          sh 'npm ci'
          def moiTruong = 'khong-deploy'
          if (env.BRANCH_NAME == 'main') {
            moiTruong = 'production'
          } else if (env.BRANCH_NAME.startsWith('release/')) {
            moiTruong = 'staging'
          }
          env.IMAGE_TAG = "&#36;{phienBan}-&#36;{env.BUILD_NUMBER}"
          env.MOI_TRUONG = moiTruong
          echo "tag=&#36;{env.IMAGE_TAG} moi truong=&#36;{env.MOI_TRUONG}"
        }
      }
    }
  }
}</code></pre>
<p>(Không chạy trong bài — máy soạn không có Jenkins hay Groovy.) Đoạn này có ba vấn đề, bài sẽ gỡ dần:</p>
<ul>
<li><code>=~</code> tạo ra một đối tượng <em>Matcher</em> (kết quả khớp biểu thức chính quy) và biến <code>m</code> vẫn còn đó khi tới <code>sh 'npm ci'</code>.</li>
<li>Luật chọn môi trường nằm trong Jenkinsfile: muốn thử phải chạy cả pipeline.</li>
<li>Ở job Pipeline thường (không phải multibranch), <code>env.BRANCH_NAME</code> không được đặt, nên gọi <code>.startsWith</code> trên <code>null</code> sẽ lỗi.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — bọc cả stage vào <code>script</code> cho "dễ viết".</strong> Khi đó <code>if</code> thay cho <code>when</code>, <code>try</code> thay cho <code>post</code>, và bạn mất những gì declarative cho: cấu trúc đọc lướt được, linter soát được khung, stage bị bỏ qua hiện rõ là bỏ qua. Cách tránh: mỗi lần mở <code>script</code>, viết một câu "declarative thiếu cái gì ở đây?". Không trả lời được thì đừng mở.</p></div>

<h3>Sandbox: danh sách những gì được phép gọi</h3>
<p>Plugin Script Security cung cấp hai cơ chế: <em>script approval</em> (duyệt script) và <em>Groovy sandbox</em>. Pipeline bật sandbox theo mặc định. Trong sandbox, <strong>mỗi lời gọi hàm, mỗi lần tạo đối tượng, mỗi lần đọc trường</strong> đều được đối chiếu với một <em>whitelist</em> (danh sách cho phép). Mỗi mục trong danh sách là một <em>signature</em> (chữ ký: kiểu lời gọi + lớp + tên hàm + kiểu tham số).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Script gọi một hàm</span><span class="lz-d">Ví dụ lấy đối tượng gốc của Jenkins.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Có trong danh sách?</span><span class="lz-d">Có thì chạy tiếp, bạn không thấy gì.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Không: dừng ngay</span><span class="lz-d">Build đỏ. Chữ ký được đưa vào hàng chờ duyệt.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Quản trị xem xét</span><span class="lz-d">Manage Jenkins » In-process Script Approval: duyệt hoặc từ chối.</span></div>
</div>
<p>Ví dụ một đoạn sẽ bị chặn, vì nó thò tay vào <em>API nội bộ</em> (các hàm bên trong của chính Jenkins):</p>
<pre><code class="language-text">script {
  def j = jenkins.model.Jenkins.instance
  echo "so job: &#36;{j.items.size()}"
}</code></pre>
<p>(Không chạy trong bài — cần Jenkins.) Trang Pipeline Best Practices nói thẳng: dùng <code>Jenkins.instance</code> trong pipeline là dấu hiệu viết sai cách. Muốn biết thông tin về job, hãy tìm step có sẵn hoặc hỏi quản trị.</p>
<h4>Chữ ký bị chặn nằm ở đâu trong log</h4>
<p>Mở Console Output của lượt build đỏ và tìm chữ <code>RejectedAccessException</code> hoặc <code>Scripts not permitted</code>. Với đoạn mã trên, dòng cần tìm có dạng sau (<strong>dạng minh hoạ, không phải output của máy soạn</strong>):</p>
<pre><code class="language-text">org.jenkinsci.plugins.scriptsecurity.sandbox.RejectedAccessException: Scripts not permitted to use staticMethod jenkins.model.Jenkins getInstance</code></pre>
<p>Dòng này dài, có thể phải cuộn ngang. <strong>Mọi thứ đứng sau "to use" là chữ ký.</strong> Đọc nó theo từng mảnh, cách nhau bằng dấu cách:</p>
<table><thead><tr><th>Mảnh</th><th>Là gì</th><th>Ý nghĩa ở ví dụ này</th></tr></thead><tbody>
<tr><td><code>staticMethod</code></td><td>Loại lời gọi</td><td>Hàm tĩnh: gọi trên lớp, không cần đối tượng. Loại khác bạn có thể gặp: <code>method</code> (hàm của một đối tượng), <code>new</code> (tạo đối tượng), <code>field</code> (đọc trường).</td></tr>
<tr><td><code>jenkins.model.Jenkins</code></td><td>Lớp</td><td>Lớp gốc của Jenkins.</td></tr>
<tr><td><code>getInstance</code></td><td>Tên hàm</td><td>Trong mã bạn viết <code>.instance</code>; Groovy đổi nó thành lời gọi <code>getInstance()</code>.</td></tr>
</tbody></table>
<p>Nếu hàm có tham số, kiểu của chúng đứng tiếp sau tên hàm. Với <code>new</code> thì không có tên hàm: sau tên lớp là kiểu tham số. Vì chữ trong log có thể không giống hệt chữ trong mã (<code>instance</code> và <code>getInstance</code>), hãy dò theo tên lớp và tên thuộc tính để tìm ra dòng gọi trong Jenkinsfile.</p>
<p>Ba điều người mới hay hiểu nhầm:</p>
<ul>
<li><strong>Người viết là quản trị cũng bị giới hạn như nhau.</strong> Sandbox không hỏi ai viết tệp.</li>
<li><strong>Tắt sandbox không phải "mở khoá cho nhanh".</strong> Script không sandbox thì quản trị phải duyệt <strong>cả script</strong>, và script đó gọi thẳng được API nội bộ.</li>
<li><strong>Duyệt một chữ ký không gắn với job nào.</strong> Nó có hiệu lực cho mọi nơi trong Jenkins dùng sandbox đó.</li>
</ul>

<h3>Chạy thử từng bước 1: một cú Approve lan sang đội khác</h3>
<p>Tạo thư mục <code>jgc-lab/b26</code>. Lưu <code>03-duyet.mjs</code>:</p>
<pre><code class="language-javascript">// Sandbox + trang duyệt: hai job của hai đội dùng CHUNG một danh sách chữ ký đã duyệt.
const choPhep = new Set([
  'method java.lang.String trim',
  'method java.lang.String startsWith java.lang.String',
]);
const choDuyet = new Set();

function chay(job, cacLoiGoi) {
  for (const chuKy of cacLoiGoi) {
    if (choPhep.has(chuKy)) continue;
    choDuyet.add(chuKy);
    console.log(&#96;  &#36;{job}: DỪNG ở "&#36;{chuKy}"&#96;);
    return;
  }
  console.log(&#96;  &#36;{job}: chạy hết &#36;{cacLoiGoi.length} lời gọi&#96;);
}

const jobWeb = [
  'method java.lang.String trim',
  'staticMethod jenkins.model.Jenkins getInstance',
  'method hudson.model.ItemGroup getItems',
];
const jobKhac = ['staticMethod jenkins.model.Jenkins getInstance', 'method hudson.model.ItemGroup getItems'];

console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/managing/script-approval/');
console.log('1. chưa duyệt gì thêm');
chay('web/main', jobWeb);
console.log('2. quản trị bấm Approve cho chữ ký đang chờ, rồi chạy lại');
for (const k of choDuyet) choPhep.add(k);
choDuyet.clear();
chay('web/main', jobWeb);
console.log('3. bấm Approve tiếp cho chữ ký mới hiện ra');
for (const k of choDuyet) choPhep.add(k);
choDuyet.clear();
chay('web/main', jobWeb);
console.log('4. job của ĐỘI KHÁC, chưa ai duyệt gì cho nó');
chay('thanh-toan/pr-12', jobKhac);</code></pre>
<p>Chạy <code>node 03-duyet.mjs</code>:</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/managing/script-approval/
1. chưa duyệt gì thêm
  web/main: DỪNG ở "staticMethod jenkins.model.Jenkins getInstance"
2. quản trị bấm Approve cho chữ ký đang chờ, rồi chạy lại
  web/main: DỪNG ở "method hudson.model.ItemGroup getItems"
3. bấm Approve tiếp cho chữ ký mới hiện ra
  web/main: chạy hết 3 lời gọi
4. job của ĐỘI KHÁC, chưa ai duyệt gì cho nó
  thanh-toan/pr-12: chạy hết 2 lời gọi</div>
<p>Đây là mô phỏng. Nó giữ ba quy tắc của trang In-process Script Approval: gặp chữ ký lạ thì dừng; duyệt xong mới chạy được; danh sách đã duyệt dùng chung, không theo job. Nó <strong>bỏ qua</strong>: danh sách cho phép thật (dài hơn nhiều), quyền của người chạy, và cách Jenkins thật đặt tên từng chữ ký (hai chuỗi trong demo chỉ minh hoạ dạng).</p>
<p>Nhìn bước 2: duyệt một cái thì lộ ra cái tiếp theo, nên người ta hay bấm Approve liên tục cho tới khi xanh. Nhìn bước 4: đội thanh toán chưa xin gì mà pull request của họ đã gọi được những hàm ấy.</p>

<h3>Vì sao không "approve" bừa</h3>
<p>Trang tài liệu cảnh báo: đừng bật hàm không an toàn khi chưa cân nhắc kỹ tác động. Khi quản trị mở trang duyệt, có thể thấy ba lựa chọn: <em>Approve</em>, <em>Deny</em> (từ chối), và <em>Approve assuming permissions check</em> (duyệt với giả định có kiểm quyền). Ví dụ của tài liệu là <code>getItems()</code> (liệt kê job): duyệt thẳng có thể cho người chạy thấy cả job họ không có quyền xem; kiểu duyệt thứ ba chỉ cho gọi khi người chạy script có quyền tương ứng.</p>
<table>
<thead><tr><th>Chữ ký đang chờ liên quan tới</th><th>Rủi ro</th><th>Việc nên làm</th></tr></thead>
<tbody>
<tr><td><code>jenkins.model.Jenkins</code></td><td>Cửa vào toàn bộ hệ thống</td><td>Từ chối, tìm step thay thế</td></tr>
<tr><td><code>java.io.File</code></td><td>Đọc, ghi đĩa của <em>controller</em>, nơi có JENKINS_HOME</td><td>Từ chối, dùng <code>readFile</code> (đọc tệp trong workspace)</td></tr>
<tr><td>Chạy tiến trình từ Groovy (<code>"lệnh".execute()</code>)</td><td>Lệnh chạy trên controller, không phải agent</td><td>Từ chối, dùng <code>sh</code></td></tr>
<tr><td>Xử lý chữ, danh sách thuần</td><td>Thường thấp, vẫn phải đọc tên lớp</td><td>Hỏi: có viết lại bằng step hoặc script ngoài được không?</td></tr>
</tbody>
</table>
<p>Bảng này là gợi ý soát của bài, không phải phân loại chính thức của Jenkins. Câu chốt cho intern: <strong>bạn không phải người bấm Approve</strong>. Việc của bạn là đổi mã để khỏi cần duyệt, hoặc nói rõ cho quản trị: hàm nào, để làm gì, vì sao không còn cách khác.</p>

<h3>Góc kẻ xấu: sandbox từng bị vượt qua</h3>
<p>Sandbox là một lớp chắn, không phải tường tuyệt đối. Cảnh báo bảo mật Jenkins ngày <strong>08/01/2019</strong> (SECURITY-1266, CVE-2019-1003000 / 1003001 / 1003002) công bố: sandbox của Script Security và các plugin Pipeline có thể bị vượt ngay ở <em>bước biên dịch</em> script, bằng annotation (chú thích mã) kiểu <code>@Grab</code>. Người có quyền Overall/Read, hoặc điều khiển được Jenkinsfile hay thư viện dùng chung chạy trong sandbox, có thể thực thi mã tuỳ ý trên controller. Bản vá: Script Security 1.50, Pipeline: Groovy 2.61.1, Pipeline: Declarative 1.3.4.1.</p>
<p>Trang plugin Script Security còn liệt kê nhiều lần vá "sandbox bypass" (vượt sandbox) về sau, trong đó có năm 2026. Bài học và cách phòng:</p>
<ul>
<li>Cập nhật plugin theo trang cảnh báo bảo mật (học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-3-plugin">bài 5.3</a>).</li>
<li>Coi quyền sửa Jenkinsfile là quyền chạy mã: pull request từ người lạ không nên được build trên Jenkins chứa bí mật thật (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-3-bao-mat-agent">bài 3.3</a>).</li>
<li>Thư viện dùng chung được đánh dấu <em>trusted</em> (tin cậy) chạy <strong>ngoài</strong> sandbox. Tài liệu cảnh báo: ai đẩy được commit vào repo đó có thể giành quyền không giới hạn trên Jenkins.</li>
</ul>

<h3>CPS: vì sao Jenkins phải "lưu game" giữa chừng</h3>
<p>Build có thể kéo dài hàng giờ, ví dụ đứng chờ người bấm duyệt. Nếu controller khởi động lại, Jenkins muốn làm tiếp chứ không làm lại. Để vậy, nó không chạy Groovy theo kiểu thường mà biến đổi theo <em>CPS</em> (continuation-passing style: kiểu viết mà "phần việc còn lại" được giữ thành dữ liệu). Nhờ thế trạng thái, gồm cả <strong>biến cục bộ</strong>, được lưu vào tệp <code>program.dat</code> trong thư mục của lượt build.</p>
<p>Liên tưởng: chơi game có nút lưu. Muốn lưu được thì mọi món trong túi đồ phải ghi ra được thành dữ liệu. Có món ghi không được thì nút lưu báo lỗi. "Ghi một đối tượng thành dãy byte để sau này dựng lại" gọi là <em>serialization</em> (tuần tự hoá).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Chạy Groovy</span><span class="lz-d">Gán biến, rẽ nhánh.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Tới một step bất đồng bộ</span><span class="lz-d">Ví dụ <code>sh</code>: phải chờ agent làm.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Lưu program.dat</span><span class="lz-d">Mọi biến còn sống phải tuần tự hoá được. Không được: NotSerializableException.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Controller khởi động lại</span><span class="lz-d">Đọc program.dat, chạy tiếp từ chỗ dừng.</span></div>
</div>

<h3>Chạy thử từng bước 2: cái gì ghi được, cái gì không</h3>
<p>Máy bạn không cần Jenkins để thấy gốc rễ: Java thuần cũng có tuần tự hoá, và <code>Matcher</code> của Java không ghi được. Lưu <code>TuanTu.java</code>:</p>
<pre><code class="language-java">// Jenkins phải GHI được biến cục bộ ra đĩa rồi đọc lại. Đây là Java thuần, KHÔNG phải Jenkins.
// Dùng: java TuanTu.java luu | tiep | matcher | chuoi
import java.io.*;
import java.util.*;
import java.util.regex.*;

public class TuanTu {
  static final File TEP = new File("program.dat");

  static void ghi(Map&lt;String, Object&gt; bien) throws IOException {
    try (var ra = new ObjectOutputStream(new FileOutputStream(TEP))) {
      ra.writeObject(new LinkedHashMap&lt;&gt;(bien));
    }
  }

  @SuppressWarnings("unchecked")
  public static void main(String[] args) throws Exception {
    System.out.println("MÔ PHỎNG (không phải Jenkins thật): tuần tự hoá của Java — " + args[0]);
    var bien = new LinkedHashMap&lt;String, Object&gt;();
    String chu = "{&#92;"version&#92;": &#92;"1.4.0&#92;"}";
    switch (args[0]) {
      case "luu" -&gt; {
        bien.put("buocDaXong", 1);
        bien.put("phienBan", "1.4.0");
        ghi(bien);
        System.out.println("đã ghi " + bien + " rồi tiến trình TẮT");
      }
      case "tiep" -&gt; {
        try (var vao = new ObjectInputStream(new FileInputStream(TEP))) {
          var doc = (Map&lt;String, Object&gt;) vao.readObject();
          System.out.println("tiến trình MỚI đọc lại: " + doc);
          System.out.println("làm tiếp từ bước " + ((int) doc.get("buocDaXong") + 1));
        }
      }
      case "matcher", "chuoi" -&gt; {
        Matcher m = Pattern.compile("&#92;"version&#92;": &#92;"([^&#92;"]+)&#92;"").matcher(chu);
        if (!m.find()) throw new IllegalStateException("không thấy version");
        bien.put("chu", chu);
        if (args[0].equals("matcher")) bien.put("m", m);        // giữ cả đối tượng khớp
        else bien.put("phienBan", m.group(1));                  // chỉ giữ chuỗi lấy ra
        try {
          ghi(bien);
          System.out.println("ghi được, các biến: " + bien.keySet());
        } catch (NotSerializableException e) {
          System.out.println("KHÔNG ghi được: " + e);
        }
      }
      default -&gt; throw new IllegalArgumentException(args[0]);
    }
  }
}</code></pre>
<p>Và <code>02-tuan-tu.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Mỗi lệnh java là một tiến trình riêng, như controller trước và sau khi khởi động lại.
set -euo pipefail
cd "$(dirname "$0")"
JAVA="&#36;{JAVA:-java}"
trap 'rm -f program.dat' EXIT
for viec in luu tiep matcher chuoi; do
  "$JAVA" TuanTu.java "$viec"
done</code></pre>
<p>Chạy <code>chmod +x 02-tuan-tu.sh &amp;&amp; ./02-tuan-tu.sh</code> (máy không tìm thấy <code>java</code> thì đặt biến <code>JAVA</code> là đường dẫn tới nó):</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật): tuần tự hoá của Java — luu
đã ghi {buocDaXong=1, phienBan=1.4.0} rồi tiến trình TẮT
MÔ PHỎNG (không phải Jenkins thật): tuần tự hoá của Java — tiep
tiến trình MỚI đọc lại: {buocDaXong=1, phienBan=1.4.0}
làm tiếp từ bước 2
MÔ PHỎNG (không phải Jenkins thật): tuần tự hoá của Java — matcher
KHÔNG ghi được: java.io.NotSerializableException: java.util.regex.Matcher
MÔ PHỎNG (không phải Jenkins thật): tuần tự hoá của Java — chuoi
ghi được, các biến: [chu, phienBan]</div>
<p>Máy soạn chạy bằng JDK 21. Năm dòng đầu (hai lượt đầu): một tiến trình ghi trạng thái rồi tắt, tiến trình khác đọc lại và làm tiếp. Hai lượt sau là chỗ mấu chốt: giữ cả <code>Matcher</code> thì <strong>không ghi được</strong>; chỉ giữ chuỗi lấy ra từ nó thì ghi được. Giới hạn của mô phỏng: Jenkins dùng cơ chế tuần tự hoá riêng và có cách thay thế cho một số đối tượng đặc biệt, nên thông báo thật trong log Jenkins có thể dài và khác hơn. Phần giống: tên lớp đứng sau <code>NotSerializableException</code> cho bạn biết <strong>món nào</strong> không ghi được.</p>

<h3>Sửa NotSerializableException: ba cách, theo thứ tự ưu tiên</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Đừng xử lý dữ liệu bằng Groovy</div><div class="lz-nsub">Để script trên agent làm, hoặc dùng step có sẵn như readJSON. Groovy chỉ nhận về chuỗi.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Gói vào một hàm @NonCPS</div><div class="lz-nsub">Đối tượng khó ghi sinh ra và chết đi bên trong hàm; hàm trả về chuỗi.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Bỏ tham chiếu trước step kế tiếp</div><div class="lz-nsub">Lấy xong giá trị thì gán m = null. Chạy được nhưng dễ bị người sau làm hỏng.</div></div></div>
</div>
<p>Cách 2 trông như sau, hàm đặt <strong>ngoài</strong> khối <code>pipeline { }</code>:</p>
<pre><code class="language-text">@NonCPS
String docPhienBan(String chu) {
  def m = (chu =~ /version.: .([0-9.]+)/)
  return m ? m[0][1] : null
}</code></pre>
<p>(Không chạy trong bài — cần Jenkins.) Gọi trong <code>script</code>: <code>def phienBan = docPhienBan(readFile('package.json'))</code>. <em>@NonCPS</em> nghĩa là "đừng biến đổi CPS hàm này, chạy một mạch như Groovy thường". Đổi lại có luật cứng:</p>
<ul>
<li><strong>Không gọi step</strong> (<code>sh</code>, <code>node</code>, <code>sleep</code>…) hay hàm CPS khác từ bên trong.</li>
<li>Tham số vào và giá trị trả ra nên là thứ tuần tự hoá được; đối tượng khó ghi chỉ dùng làm biến cục bộ.</li>
<li><code>@NonCPS</code> không cho vượt sandbox: lời gọi bên trong vẫn bị soi.</li>
</ul>
<p>Phạm luật đầu tiên, bạn gặp cảnh lạ: hàm "chạy" mà chỉ làm được một phần. Log có dòng cảnh báo bắt đầu bằng <code>expected to call … but wound up catching …</code> (định gọi cái này nhưng lại bắt phải cái kia). Một ví dụ nguyên văn trong tài liệu:</p>
<pre><code class="language-text">expected to call WorkflowScript.compileOnPlatforms but wound up catching node</code></pre>
<p>(Chép từ trang CPS Method Mismatches, không phải output của máy soạn.) Cùng trang nêu hai chỗ vấp khác: gọi step trong <em>constructor</em> (hàm dựng của lớp), và truyền closure (khối lệnh <code>{ … }</code> dùng như một giá trị) cho một hàm thư viện không được biến đổi CPS, ví dụ <code>toSorted</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thấy NotSerializableException là đổi sang chế độ lưu ít đi.</strong> Jenkins có mức <em>durability</em> (độ bền: ghi đĩa nhiều hay ít) <code>PERFORMANCE_OPTIMIZED</code>. Tài liệu khuyên không dùng nó để né lỗi tuần tự hoá. Cách đúng là sửa chỗ đang giữ đối tượng không ghi được.</p></div>

<h3>Giữ logic ra ngoài Jenkinsfile</h3>
<p>Trang Pipeline Best Practices tóm trong một ý: dùng Groovy để <strong>nối</strong> các hành động lại, không làm phần việc chính của pipeline. Lý do: Groovy luôn chạy trên controller, ăn RAM và CPU của máy mà cả công ty dùng chung. Tài liệu nêu đích danh: đừng dùng <code>JsonSlurper</code> (bộ đọc JSON của Groovy) mà gọi <code>jq</code> trong <code>sh</code>; đừng gửi HTTP từ Groovy mà dùng <code>curl</code> trên agent.</p>
<table>
<thead><tr><th>Loại việc</th><th>Đặt ở đâu</th><th>Chạy thử không cần Jenkins?</th></tr></thead>
<tbody>
<tr><td>Thứ tự stage, điều kiện, dọn dẹp</td><td>Khối declarative trong Jenkinsfile</td><td>Không</td></tr>
<tr><td>Chuỗi lệnh build, deploy</td><td>Script trong <code>ci/*.sh</code></td><td>Được</td></tr>
<tr><td>Luật có rẽ nhánh, đọc JSON</td><td>Tệp Node/Java có test</td><td>Được</td></tr>
<tr><td>Đoạn nối mà nhiều repo lặp lại</td><td>Shared library (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-1-shared-library">bài 5.1</a>)</td><td>Cần chuẩn bị thêm</td></tr>
</tbody>
</table>
<p>Cùng tinh thần "logic là mã, tệp CI chỉ gọi" bạn đã thấy ở <a href="/courses/github-actions/learn?lessonSlug=ga-12-3-action-js-docker">GitHub Actions 12.3 — Action JavaScript và Docker</a>; chuyện lúc nào bash không còn hợp thì ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-7-5-script-hoan-chinh">Linux &amp; Bash 7.5</a>.</p>

<h3>Chạy thử từng bước 3: chuyển luật sang Node và viết test</h3>
<p>Trong <code>b26</code>, tạo hai thư mục <code>ci</code> và <code>test</code>. Tạo <code>package.json</code>:</p>
<pre><code class="language-json">{ "name": "labflow", "version": "1.4.0", "private": true, "type": "module" }</code></pre>
<p><code>ci/luat.mjs</code> chứa luật, là <em>hàm thuần</em> (cùng đầu vào cho cùng đầu ra, không đọc tệp):</p>
<pre><code class="language-javascript">// Luật chọn tag ảnh và môi trường deploy. Hàm thuần: không đọc tệp, không biết Jenkins.
export function lapKeHoach({ phienBan, nhanh, soBuild }) {
  if (!/^&#92;d+&#92;.&#92;d+&#92;.&#92;d+$/.test(phienBan)) throw new Error(&#96;phiên bản lạ: &#36;{phienBan}&#96;);
  let moiTruong = 'khong-deploy';
  if (nhanh === 'main') moiTruong = 'production';
  else if (nhanh.startsWith('release/')) moiTruong = 'staging';
  return { tag: &#96;&#36;{phienBan}-&#36;{soBuild}&#96;, moiTruong };
}</code></pre>
<p><code>ci/ke-hoach.mjs</code> là phần nối dây:</p>
<pre><code class="language-javascript">// Phần "nối dây": đọc package.json + biến môi trường, in kế hoạch ra JSON.
import fs from 'node:fs';
import { lapKeHoach } from './luat.mjs';

const { version } = JSON.parse(fs.readFileSync('package.json', 'utf8'));
console.log(JSON.stringify(lapKeHoach({
  phienBan: version,
  nhanh: process.env.BRANCH_NAME ?? '',
  soBuild: process.env.BUILD_NUMBER ?? 'local',
})));</code></pre>
<p><code>test/ke-hoach.test.mjs</code>:</p>
<pre><code class="language-javascript">import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lapKeHoach } from '../ci/luat.mjs';

const goc = { phienBan: '1.4.0', soBuild: '37' };

test('main thì lên production', () =&gt; {
  assert.deepEqual(lapKeHoach({ ...goc, nhanh: 'main' }), { tag: '1.4.0-37', moiTruong: 'production' });
});

test('release/* thì lên staging', () =&gt; {
  assert.equal(lapKeHoach({ ...goc, nhanh: 'release/1.4' }).moiTruong, 'staging');
});

test('nhánh khác, kể cả tên giống main, thì không deploy', () =&gt; {
  for (const nhanh of ['feat/main', 'main-cu', '']) {
    assert.equal(lapKeHoach({ ...goc, nhanh }).moiTruong, 'khong-deploy');
  }
});

test('phiên bản có ký tự lạ bị từ chối', () =&gt; {
  assert.throws(() =&gt; lapKeHoach({ ...goc, nhanh: 'main', phienBan: '1.0.0; id' }), /phiên bản lạ/);
});</code></pre>
<p><code>01-ke-hoach.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Chạy logic của pipeline NGAY TRÊN MÁY MÌNH, không cần Jenkins.
set -euo pipefail
cd "$(dirname "$0")"
for nhanh in main release/1.4 feat/dat-phong; do
  printf '%-16s ' "$nhanh"
  BRANCH_NAME="$nhanh" BUILD_NUMBER=37 node ci/ke-hoach.mjs
done
echo '--- test'
node --test --test-reporter=tap test/ke-hoach.test.mjs | grep -E '^(ok|not ok|# pass|# fail)'</code></pre>
<p>Chạy <code>chmod +x 01-ke-hoach.sh &amp;&amp; ./01-ke-hoach.sh</code>:</p>
<div class="out">main             {"tag":"1.4.0-37","moiTruong":"production"}
release/1.4      {"tag":"1.4.0-37","moiTruong":"staging"}
feat/dat-phong   {"tag":"1.4.0-37","moiTruong":"khong-deploy"}
--- test
ok 1 - main thì lên production
ok 2 - release/* thì lên staging
ok 3 - nhánh khác, kể cả tên giống main, thì không deploy
ok 4 - phiên bản có ký tự lạ bị từ chối
# pass 4
# fail 0</div>
<p>Chạy thật trên máy soạn (macOS arm64, Node 26.8.1). Bạn vừa thử cả ba nhánh deploy trong một lệnh, không đẩy commit nào. Test thứ ba bắt chuyện nhánh <code>feat/main</code> bị coi nhầm là <code>main</code>. Test thứ tư chặn chuỗi phiên bản có ký tự lạ trước khi nó thành tên tag.</p>
<p>Giờ Jenkinsfile chỉ còn gọi và nhận kết quả. Lưu <code>b26/Jenkinsfile</code>:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  stages {
    stage('Cai dat') {
      steps {
        sh 'npm ci'
      }
    }
    stage('Chon ban phat hanh') {
      steps {
        script {
          def chu = sh(returnStdout: true, script: 'node ci/ke-hoach.mjs').trim()
          def keHoach = readJSON(text: chu, returnPojo: true)
          env.IMAGE_TAG = keHoach.tag
          env.MOI_TRUONG = keHoach.moiTruong
        }
        echo "tag=&#36;{env.IMAGE_TAG} moi truong=&#36;{env.MOI_TRUONG}"
      }
    }
  }
}</code></pre>
<p>(Không chạy trong bài — cần Jenkins.) Chú ý:</p>
<ul>
<li><code>readJSON</code> thuộc plugin <strong>Pipeline Utility Steps</strong>, phải cài mới có. <code>returnPojo: true</code> cho ra <code>LinkedHashMap</code> hoặc <code>ArrayList</code> của Java; mặc định nó trả đối tượng của thư viện json-lib.</li>
<li>Lệnh <code>sh</code> viết bằng nháy đơn. Script đọc <code>BRANCH_NAME</code> từ biến môi trường, nên tên nhánh (do người đẩy đặt) không bị dán vào lệnh shell (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-3-ro-ri">bài 4.3</a> sẽ học kỹ nội suy chuỗi).</li>
<li>Job không phải multibranch: <code>BRANCH_NAME</code> trống, script dùng chuỗi rỗng và trả <code>khong-deploy</code>. Lỗi hướng về phía an toàn.</li>
</ul>
<p>Cuối cùng, một công cụ nhỏ để soát nhanh Jenkinsfile bạn được giao. Chép <code>doc-jf.mjs</code> từ <code>jgc-lab/b21</code> (bài 2.1) vào <code>b26</code>, lưu <code>04-soi-script.mjs</code>:</p>
<pre><code class="language-javascript">// Đếm khối script { } và dò vài dấu hiệu đáng hỏi. Dò CHỮ, không hiểu Groovy.
// Dùng: node 04-soi-script.mjs Jenkinsfile.truoc Jenkinsfile
import fs from 'node:fs';
import { docCay, ten } from './doc-jf.mjs';

const DAU_HIEU = [
  [/=~/, 'toán tử =~ tạo Matcher (không tuần tự hoá được)'],
  [/JsonSlurper/, 'JsonSlurper chạy trên controller'],
  [/Jenkins&#92;.(instance|getInstance)/, 'chạm API nội bộ của Jenkins'],
  [/new&#92;s+(java&#92;.io&#92;.)?File&#92;b/, 'new File đọc đĩa của controller'],
  [/^(if|else|for|while)&#92;b|^&#92;}&#92;s*else/, 'rẽ nhánh / vòng lặp: nên là mã có test'],
];

const lenh = (nut) =&gt; (nut.con === null ? [nut.head] : [nut.head, ...nut.con.flatMap(lenh)]);
const timScript = (nut) =&gt; (ten(nut) === 'script' &amp;&amp; nut.con ? [nut] : (nut.con ?? []).flatMap(timScript));

console.log('SOÁT CHỮ (không phải trình biên dịch Groovy)');
for (const tep of process.argv.slice(2)) {
  const khoi = timScript(docCay(fs.readFileSync(tep, 'utf8')));
  const dong = khoi.flatMap((k) =&gt; k.con.flatMap(lenh)).filter(Boolean);
  console.log(&#96;&#92;n&#36;{tep}: &#36;{khoi.length} khối script, &#36;{dong.length} câu lệnh/khối bên trong&#96;);
  for (const [mau, y] of DAU_HIEU) {
    const trung = dong.filter((d) =&gt; mau.test(d));
    if (trung.length) console.log(&#96;  - &#36;{y} (&#36;{trung.length})&#96;);
  }
}</code></pre>
<p>Chạy <code>node 04-soi-script.mjs Jenkinsfile.truoc Jenkinsfile</code>:</p>
<div class="out">SOÁT CHỮ (không phải trình biên dịch Groovy)

Jenkinsfile.truoc: 1 khối script, 12 câu lệnh/khối bên trong
  - toán tử =~ tạo Matcher (không tuần tự hoá được) (1)
  - rẽ nhánh / vòng lặp: nên là mã có test (2)

Jenkinsfile: 1 khối script, 4 câu lệnh/khối bên trong</div>
<p>Nó chỉ dò chữ: không biết sandbox sẽ chặn gì, không biết biến nào còn sống qua step. Dùng nó để biết <strong>nên đọc kỹ chỗ nào</strong>, không phải để kết luận.</p>

<h3>Thử trên Jenkins của bạn</h3>
<p>Cài plugin Pipeline Utility Steps. Trên một nhánh thử của repo <code>labflow</code>, chép vào <code>ci/</code>, <code>test/</code> và <code>Jenkinsfile</code> mới của <code>b26</code>, commit, đẩy lên, rồi trỏ job thử vào nhánh đó và chạy. Giữ nguyên <code>package.json</code> và <code>package-lock.json</code> của <code>labflow</code>. Sau đó thử khởi động lại controller giữa chừng: thêm một stage có <code>sh 'sleep 90'</code>, chạy, rồi trong thư mục <code>jgc-lab/lab</code> gõ:</p>
<pre><code class="language-bash">docker compose restart jenkins
docker compose logs --tail=50 jenkins</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Jenkins, không dùng Docker) — trên máy bạn, cần thấy:</strong> stage chọn bản phát hành in dòng <code>tag=…</code> và <code>moi truong=…</code>; sau khi restart, lượt build đang dở hiện lại và đi tiếp thay vì bắt đầu từ stage đầu. Nếu <code>package.json</code> của bạn có phiên bản không đúng dạng ba số, script sẽ cố ý làm stage hỏng. <strong>Đạt khi:</strong> Console Output cho thấy build tiếp tục sau khi controller bật lại, và bạn không phải bấm Approve cho chữ ký nào.</p></div>

<h3>Nếu… thì sao</h3>
<ul>
<li><strong>Nếu "Replay" xanh mà nhánh chính đỏ thì sao?</strong> Hai lượt này ở cùng một Jenkins, nên hãy tìm chỗ chúng chạy <em>khác đầu vào</em>. Replay chạy bản script bạn đã sửa trong ô Replay; bản đó không tự được commit. Nó cũng có thể chạy trên commit cũ của lượt build được replay, không phải commit mới nhất. So ba thứ: nội dung Jenkinsfile (ô Replay với tệp trên nhánh chính), commit mà mỗi lượt checkout, và các biến như <code>BRANCH_NAME</code> (replay một lượt của nhánh khác thì điều kiện <code>when</code> có thể đi lối khác). Nếu bản sửa trong Replay là đúng, chép nó về Jenkinsfile rồi commit.</li>
<li><strong>Nếu xanh ở Jenkins thử mà đỏ ở Jenkins thật thì sao?</strong> Lúc này là hai máy khác nhau. Mỗi Jenkins có danh sách chữ ký đã duyệt riêng, và phiên bản plugin có thể khác. Đọc dòng lỗi: nếu là <code>RejectedAccessException</code>, đối chiếu chữ ký với trang In-process Script Approval của hai bên; nếu là lỗi khác, so phiên bản plugin.</li>
<li><strong>Nếu dựng lại Jenkins từ số 0 thì sao?</strong> Các duyệt đã bấm tay có thể không còn. Pipeline không cần duyệt gì thì dựng lại được ngay.</li>
<li><strong>Nếu đồ án SWP391 của nhóm dùng Jenkins thì sao?</strong> Giữ Jenkinsfile gồm vài stage gọi script. Bạn cùng nhóm chạy <code>ci/*.sh</code> trên máy họ được, không cần học Groovy.</li>
</ul>

<h3>Đối chiếu ba nền, và cuongthai.com</h3>
<table>
<thead><tr><th></th><th>Jenkins</th><th>GitHub Actions</th><th>GitLab CI</th></tr></thead>
<tbody>
<tr><td>Logic viết trong tệp CI</td><td>Groovy (khối <code>script</code>, scripted)</td><td>Biểu thức ngắn <code>&#36;{{ }}</code> và shell</td><td>YAML, <code>rules</code> và shell</td></tr>
<tr><td>Chỗ mã của bạn chạy</td><td>Groovy trên controller, <code>sh</code> trên agent</td><td>Các bước chạy trên runner</td><td><code>script</code> chạy trên runner</td></tr>
<tr><td>Khi logic lớn dần</td><td>Script ngoài, shared library</td><td>Script ngoài, action</td><td>Script ngoài, <code>include</code></td></tr>
</tbody>
</table>
<p>Script <code>ci/ke-hoach.mjs</code> chạy được trên cả ba nền, chỉ đổi tên biến chứa nhánh và số build. Đó là khoản lãi lớn nhất khi tới <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-9-2-sang-jenkins">chương 9 (port pipeline)</a>.</p>
<div class="note-ct"><p><strong>Với cuongthai.com:</strong> deploy là một script chạy tay trên máy nhà, GitHub Actions chỉ chạy lint và typecheck. Không có Jenkins thì không có sandbox hay CPS để lo, và thêm một controller chỉ để chạy script đó là thêm một máy phải vá, phải sao lưu. Phần đáng mang theo là thói quen: logic nằm trong script thử được. Bài học 23/09/2026 (script đẩy <code>HEAD</code> lúc đẩy thay vì đúng commit đã deploy) là loại luật nên có phép kiểm riêng. Jenkins đáng dùng khi nhiều người, nhiều repo cần chung một chỗ chạy, duyệt và giữ lịch sử, hoặc khi khách hàng đã dùng nó.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Jenkinsfile nằm trong repo, sửa qua pull request. Khối <code>script</code> dài là điều người review hay hỏi.</li>
<li>Duyệt script là quyền của quản trị. Nhiều đội yêu cầu ghi lại: chữ ký nào, ai xin, vì sao. Thỉnh thoảng rà và gỡ những cái không còn dùng.</li>
<li>Logic dùng chung đi vào shared library có phiên bản; repo thư viện trusted được khoá quyền đẩy chặt như quyền quản trị.</li>
<li>Việc hay giao cho intern: "job đỏ vì NotSerializableException", "chuyển đoạn Groovy đọc JSON này sang script", "bỏ chỗ dùng <code>Jenkins.instance</code>".</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Intern/fresher — "Khối script trong declarative để làm gì?"</strong></p>
<p>Trả lời mẫu: mở một vùng Groovy cho việc declarative không có sẵn, như gán biến từ output hay vòng lặp động; giữ ngắn, to thì chuyển ra script hoặc shared library. Đào sâu: "Vì sao không viết cả pipeline trong đó?" (mất cấu trúc, khó review, Groovy chạy trên controller). Lỗi hay gặp: nói rằng khối <code>script</code> chạy "trên agent".</p>
<p><strong>Fresher — "Build báo Scripts not permitted to use…, em làm gì?"</strong></p>
<p>Trả lời mẫu: đọc chữ ký bị chặn (phần sau "to use" trong log: loại lời gọi, lớp, tên hàm), tìm dòng gọi nó, thay bằng step có sẵn hoặc script chạy trên agent; chỉ khi không còn cách mới gửi quản trị kèm lý do. Đào sâu: "Duyệt rồi thì ai được dùng?" (không gắn với job, có hiệu lực chung). Lỗi hay gặp: "tắt sandbox".</p>
<p><strong>1–2 năm — "NotSerializableException trong pipeline là gì?"</strong></p>
<p>Trả lời mẫu: Pipeline được biến đổi CPS và lưu trạng thái để chạy tiếp sau khi khởi động lại; biến cục bộ còn sống qua step phải tuần tự hoá được. Sửa bằng cách không giữ đối tượng đó, hoặc gói trong <code>@NonCPS</code>. Đào sâu: "Vì sao không gọi <code>sh</code> trong <code>@NonCPS</code>?" (mã không biến đổi CPS không được gọi mã CPS: không tạm dừng được). Lỗi hay gặp: gắn <code>@NonCPS</code> khắp nơi.</p>
<p><strong>3+ năm — "Bạn quản việc duyệt script và shared library cho nhiều đội thế nào?"</strong></p>
<p>Trả lời mẫu: giữ sandbox bật, hạn chế duyệt chữ ký, đưa việc cần quyền cao vào thư viện trusted nhỏ, có review và test, khoá quyền đẩy; theo dõi cảnh báo bảo mật của plugin. Đào sâu: "Rủi ro của thư viện trusted?" (chạy ngoài sandbox, ai đẩy được là có quyền không giới hạn). Lỗi hay gặp: coi sandbox là đủ, không cập nhật plugin.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Dựng <code>jgc-lab/b26</code> đúng các tệp ở trên, chạy <code>./01-ke-hoach.sh</code> và <code>node 04-soi-script.mjs Jenkinsfile.truoc Jenkinsfile</code>.</li>
<li>Thêm luật: nhánh bắt đầu bằng <code>hotfix/</code> lên <code>staging</code>. Viết test trước trong <code>test/ke-hoach.test.mjs</code>, thấy nó đỏ, rồi sửa <code>ci/luat.mjs</code> cho xanh.</li>
<li>Chạy <code>./02-tuan-tu.sh</code>. Trong <code>TuanTu.java</code>, ở nhánh <code>matcher</code> đổi <code>bien.put("m", m)</code> thành <code>bien.put("m", m.group(1))</code> rồi chạy lại và giải thích vì sao khác.</li>
<li>Đoán trước kết quả: nếu trong <code>03-duyet.mjs</code> đội thanh toán chạy trước mọi cú duyệt thì dừng ở chữ ký nào? Sửa tệp để kiểm.</li>
</ol>
<p><strong>Đạt khi:</strong> test mới nằm trong output với chữ <code>ok</code> và <code># fail 0</code>; lượt <code>matcher</code> sau khi sửa in "ghi được"; câu đoán ở bước 4 khớp với output.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">script step (khối script)</span><span class="v">Vùng Groovy tự do đặt trong steps của declarative.</span></div>
<div class="kv"><span class="k">Groovy sandbox (hộp cát Groovy)</span><span class="v">Môi trường chỉ cho gọi những gì nằm trong danh sách cho phép.</span></div>
<div class="kv"><span class="k">Signature (chữ ký lời gọi)</span><span class="v">Mô tả một hàm cụ thể: lớp, tên, kiểu tham số.</span></div>
<div class="kv"><span class="k">Script approval (duyệt script)</span><span class="v">Quản trị cho phép thêm chữ ký, hoặc duyệt cả script không sandbox.</span></div>
<div class="kv"><span class="k">CPS (continuation-passing style)</span><span class="v">Cách biến đổi mã để tạm dừng, lưu và chạy tiếp được.</span></div>
<div class="kv"><span class="k">Serialization (tuần tự hoá)</span><span class="v">Ghi đối tượng thành byte để dựng lại sau.</span></div>
<div class="kv"><span class="k">@NonCPS (không biến đổi CPS)</span><span class="v">Đánh dấu hàm chạy một mạch, không được gọi step.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li><code>script { }</code> là cửa thoát hiểm: chỉ mở khi declarative thật sự thiếu, và giữ ngắn.</li>
<li>Groovy của pipeline chạy trên controller, trong sandbox soi từng lời gọi.</li>
<li>Duyệt chữ ký có hiệu lực chung, nên sửa mã trước, xin duyệt sau cùng.</li>
<li>Sandbox từng bị vượt (08/01/2019 và nhiều bản vá sau): cập nhật plugin, kiểm soát ai sửa được Jenkinsfile.</li>
<li>Biến còn sống qua step phải tuần tự hoá được; <code>@NonCPS</code> chỉ dùng cho tính toán thuần.</li>
<li>Logic đặt trong script có test; Jenkinsfile chỉ nối các bước.</li>
</ul>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/syntax/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline Syntax</span><span class="lc-sub">Step script và các khối declarative khác.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/managing/script-approval/" target="_blank" rel="noopener">
  <span class="lc-ico">🛂</span>
  <span class="lc-body"><span class="lc-title">Jenkins — In-process Script Approval</span><span class="lc-sub">Sandbox, duyệt chữ ký so với duyệt cả script, duyệt có kiểm quyền.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/cps-method-mismatches/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline CPS Method Mismatches</span><span class="lc-sub">Luật của @NonCPS và cảnh báo "expected to call … but wound up catching".</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/pipeline-best-practices/" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline Best Practices</span><span class="lc-sub">Groovy chỉ để nối, việc không nên chạy trên controller, lời khuyên về tuần tự hoá.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/shared-libraries/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Shared Libraries</span><span class="lc-sub">Thư viện trusted và untrusted, cảnh báo về quyền đẩy mã.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/security/advisory/2019-01-08/" target="_blank" rel="noopener">
  <span class="lc-ico">🔓</span>
  <span class="lc-body"><span class="lc-title">Jenkins Security Advisory 2019-01-08</span><span class="lc-sub">Lỗ hổng vượt sandbox trong Script Security và các plugin Pipeline.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/script-security/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Script Security plugin</span><span class="lc-sub">Sandbox hoạt động ra sao và danh sách cảnh báo đã công bố.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/pipeline/steps/pipeline-utility-steps/" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline Utility Steps reference</span><span class="lc-sub">Tham số của readJSON, gồm returnPojo.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.7 — 🧪 Lab 2: Rewrite a LabFlow Jenkinsfile that deploys broken code|||2.7 — 🧪 Lab 2: Viết lại một Jenkinsfile LabFlow deploy cả mã hỏng",
      slug: "jgc-2-7-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Nhận một Jenkinsfile đủ stage mà sai, viết lại bằng kiến thức chương 2, chấm bằng chương trình 10 điểm, rồi làm Mốc dự án 2 cho đề tài của bạn.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.7 · Lab and Project Milestone 2</span>
<h2>A Jenkinsfile with all the right stages can still deploy broken code: rewrite it until the grader finds nothing</h2>
<p class="lead">This lab turns the whole of chapter 2 into one real job: take over a LabFlow Jenkinsfile written by someone else, see with your own eyes where it is wrong, rewrite it, then grade it with a program. At the end you have a Jenkinsfile you can use for your own project and you can explain why each line is there.</p>
<p>Before you start: the lab built in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a> (folder <code>jgc-lab</code> containing <code>labflow/</code>), Node 22.18 or newer, Git, curl, shellcheck (a checker for shell scripts). The local part needs neither Docker nor Jenkins. On Windows, work inside WSL (Linux running inside Windows).</p>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/github-actions/learn?lessonSlug=ga-15-1-ci-cho-pr">GitHub Actions 15.1 — CI for pull requests</a> and <a href="/courses/github-actions/learn?lessonSlug=ga-2-4-buoc-ma-thoat">2.4 — Steps and exit codes</a>: a good pipeline stops real bugs, and it decides green or red from the exit code (the number a command returns; 0 means success). This lab does not teach those again. It works with the Jenkins-specific tools of chapter 2: <code>when</code>, <code>parallel</code>, <code>triggers</code>, <code>post</code>, <code>junit</code> and the <code>script</code> block.</p></div>

<h3>The situation: "the pipeline already has test, smoke and deploy"</h3>
<p>A made-up situation. In your first week of internship, your mentor hands you the LabFlow repo and a Jenkinsfile. The author moved to another project and left one sentence: "Test, smoke, package and deploy are all there, just switch it on". The stage names sound very reassuring.</p>
<p>Think like a lift inspector. A plate saying "brake, alarm, door lock" proves nothing. You overload the lift to see whether the brake holds, and press the alarm to see whether anyone hears it. A pipeline is the same: give it a failing test, a pull request, a run in the middle of the night, and watch what it does.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Build the handover copy</span><span class="lz-d">A script copies the LabFlow code and creates the scripts in ci/.</span></div><div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Try five situations</span><span class="lz-d">A fake runner reads the Jenkinsfile and really runs the sh commands.</span></div><div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Rewrite and grade</span><span class="lz-d">A 10-point grader runs on your machine.</span></div><div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Move to real Jenkins</span><span class="lz-d">One green run and one red run, on separate branches.</span></div></div>

<h3>Map of chapter 2: which lesson each fault belongs to</h3>
<p>Before you start, see the six lessons as six questions you can ask any Jenkinsfile.</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">2.1</span><div class="lz-nbody"><div class="lz-ntitle">Where does it run, through which stages?</div><div class="lz-nsub"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-1-cau-truc">pipeline, agent, stages, steps</a>; npm ci.</div></div></div><div class="lz-node"><span class="lz-badge">2.2</span><div class="lz-nbody"><div class="lz-ntitle">When does it run, and for how long?</div><div class="lz-nsub"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-2-dieu-kien">when, parameters, options</a>.</div></div></div><div class="lz-node"><span class="lz-badge">2.3</span><div class="lz-nbody"><div class="lz-ntitle">Which work can run at the same time?</div><div class="lz-nsub"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-3-song-song">parallel and matrix</a>.</div></div></div><div class="lz-node"><span class="lz-badge">2.4</span><div class="lz-nbody"><div class="lz-ntitle">What presses the run button?</div><div class="lz-nsub"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-4-trigger">webhooks, polling, cron</a>.</div></div></div><div class="lz-node"><span class="lz-badge">2.5</span><div class="lz-nbody"><div class="lz-ntitle">Afterwards, what is kept and what is cleaned?</div><div class="lz-nsub"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-5-post">post, junit, archiveArtifacts</a>.</div></div></div><div class="lz-node"><span class="lz-badge">2.6</span><div class="lz-nbody"><div class="lz-ntitle">Is there Groovy that should not be there?</div><div class="lz-nsub"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-6-groovy">script, sandbox, CPS</a>.</div></div></div></div>
<p>Two words come up often: an <em>artifact</em> (an output file kept after the build) and a <em>smoke test</em> (calling a few core paths to catch obvious breakage).</p>

<h3>The task and its requirements</h3>
<p>Rewrite <code>ban-giao/Jenkinsfile</code> ("ban-giao" means handover) so that all nine requirements hold. Do <strong>not</strong> edit <code>src/</code>, <code>test/</code> or <code>ci/</code> to get through.</p>
<ol><li>One failing test makes the build red (FAILURE) and nothing is deployed.</li><li>Healthy code on <code>main</code> gives a green build and the <code>dist/*.tgz</code> package is saved as an artifact.</li><li>Deploy to staging (the test environment before the real one) happens only on branch <code>main</code>, except for scheduled runs (a manual build on <code>main</code> still deploys); other branches and pull requests do not deploy. There is a build parameter <code>CHAY_SMOKE</code> ("run smoke"); unticking it skips the <code>Smoke</code> stage.</li><li>Three checks, <code>ci/lint.sh</code> (syntax check), <code>ci/test-bao-cao.sh</code> (test with report) and <code>ci/quet.sh</code> (fake scan), run inside <code>parallel</code>.</li><li>The test report is read with <code>junit</code> in the <code>post { always }</code> of the stage named <code>Test</code>, and an empty report is not allowed.</li><li>Dependencies are installed with <code>npm ci</code>; no <code>script { }</code> block remains.</li><li>There are <code>timeout</code>, <code>disableConcurrentBuilds</code> and <code>buildDiscarder</code>.</li><li>There is a nightly schedule using <code>H</code>; the repository is not polled every minute.</li><li>It runs on an agent (worker machine) with the label <code>linux</code>; no secret is written in the file.</li></ol>

<h3>Starter code: create the handover folder</h3>
<p>Create the folder <code>jgc-lab/b27</code> (next to <code>jgc-lab/labflow</code>). All files below live there. The first one is <code>doc-jf.mjs</code> from lesson 2.1; if you already have it, just copy it over. It reads a Jenkinsfile into a tree by its braces.</p>
<pre><code class="language-javascript">// Reads a Jenkinsfile into a tree by { }. Does NOT understand Groovy: enough for the declarative skeleton only.
const MANH = /'''[&#92;s&#92;S]*?'''|'(?:&#92;&#92;.|[^'&#92;&#92;&#92;n])*'|"(?:&#92;&#92;.|[^"&#92;&#92;&#92;n])*"|&#92;/&#92;/[^&#92;n]*|&#92;/&#92;*[&#92;s&#92;S]*?&#92;*&#92;/|[&#92;s&#92;S]/g;

export function docCay(chu) {
  const goc = { head: '', dong: 0, con: [], chamPhay: [] };
  const chong = [goc];
  let dem = '', dongDau = 1, dong = 1, ngoac = 0;
  const chot = () =&gt; {
    if (dem.trim()) chong.at(-1).con.push({ head: dem.trim(), dong: dongDau, con: null });
    dem = '';
  };
  for (const [m] of chu.matchAll(MANH)) {
    if (m.startsWith('//') || m.startsWith('/*')) { /* skip comments */ }
    else if (m === '{') {
      const nut = { head: dem.trim(), dong: dem.trim() ? dongDau : dong, con: [] };
      chong.at(-1).con.push(nut);
      chong.push(nut);
      dem = '';
    } else if (m === '}') { chot(); chong.pop(); }
    else if (m === '&#92;n' &amp;&amp; ngoac === 0) chot();
    else {
      if (m === ';' &amp;&amp; ngoac === 0) goc.chamPhay.push(dong);
      if (m === '(') ngoac++;
      if (m === ')') ngoac--;
      if (!dem.trim()) dongDau = dong;
      dem += m;
    }
    dong += m.split('&#92;n').length - 1;
  }
  chot();
  if (chong.length !== 1) throw new Error('thiếu hoặc thừa dấu { }');
  return goc;
}

export const ten = (nut) =&gt; nut.head.split(/[&#92;s(]/)[0];
export const tim = (nut, t) =&gt; nut?.con?.find((c) =&gt; ten(c) === t);
export const tenStage = (nut) =&gt; nut.head.match(/&#92;(&#92;s*['"](.*)['"]&#92;s*&#92;)/)?.[1];</code></pre>
<p>The file <code>00-dung.sh</code> copies <code>package.json</code>, <code>src/</code>, <code>test/</code> and LabFlow's two existing scripts, writes the five scripts of chapter 2, then creates <code>package-lock.json</code> (the version lock file):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Usage: ./00-dung.sh [labflow-dir]. Creates ban-giao/ from the LabFlow code. The real repo is untouched.
set -euo pipefail
nguon="$(cd "&#36;{1:-../labflow}" &amp;&amp; pwd)"
cd "$(dirname "$0")"
rm -rf ban-giao
mkdir -p ban-giao/ci
cp -R "$nguon/package.json" "$nguon/src" "$nguon/test" ban-giao/
cp "$nguon/ci/test.sh" "$nguon/ci/smoke.sh" ban-giao/ci/

cat &gt; ban-giao/ci/test-bao-cao.sh &lt;&lt;'HET'
#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf bao-cao
mkdir -p bao-cao
node --test &#92;
  --test-reporter=dot   --test-reporter-destination=stdout &#92;
  --test-reporter=junit --test-reporter-destination=bao-cao/junit.xml &#92;
  test/*.test.mjs
HET

cat &gt; ban-giao/ci/lint.sh &lt;&lt;'HET'
#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
for tep in src/*.mjs test/*.mjs; do
  node --check "$tep"
done
echo "LINT OK"
HET

cat &gt; ban-giao/ci/quet.sh &lt;&lt;'HET'
#!/usr/bin/env bash
# FAKE scan: only looks for the first line of a private key.
set -euo pipefail
cd "$(dirname "$0")/.."
if grep -rnE 'BEGIN [A-Z ]*PRIVATE KEY' src test; then
  echo "QUET HONG: co khoa rieng trong ma" &gt;&amp;2
  exit 1
fi
echo "QUET OK"
HET

cat &gt; ban-giao/ci/dong-goi.sh &lt;&lt;'HET'
#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf dist
mkdir -p dist
ten="labflow-&#36;{BUILD_NUMBER:-local}.tgz"
tar -czf "dist/$ten" package.json src
echo "da dong goi dist/$ten"
HET

cat &gt; ban-giao/ci/deploy-gia.sh &lt;&lt;'HET'
#!/usr/bin/env bash
# FAKE deploy: only prints what it would do.
set -euo pipefail
case "&#36;{DICH:?chua dat DICH}" in
  staging | production) echo "DEPLOY GIA labflow -&gt; $DICH" ;;
  *) echo "DICH khong hop le" &gt;&amp;2; exit 2 ;;
esac
HET

chmod +x ban-giao/ci/*.sh
(cd ban-giao &amp;&amp; npm install --package-lock-only --no-audit --no-fund &gt; /dev/null)
echo "da dung ban-giao/ voi $(find ban-giao/ci -name '*.sh' | wc -l | tr -d ' ') script trong ci/"</code></pre>
<div class="callout warn"><p><strong>Running the script again deletes the whole of <code>ban-giao/</code>; copy your Jenkinsfile somewhere else first</strong>, for example <code>cp ban-giao/Jenkinsfile Jenkinsfile.cua-toi</code> ("cua-toi" means mine).</p></div>
<pre><code class="language-bash">chmod +x 00-dung.sh &amp;&amp; ./00-dung.sh ../labflow</code></pre>
<div class="out">da dung ban-giao/ voi 7 script trong ci/</div>
<p>The authoring machine ran shellcheck on this script and on the scripts it generates:</p>
<div class="out">shellcheck: 00-dung.sh va 7 script trong ci/ khong co canh bao</div>
<p>Now save the file "the previous person left" as <code>ban-giao/Jenkinsfile</code>. The <code>DEPLOY_TOKEN</code> string is fake, for learning only.</p>
<pre><code class="language-text">pipeline {
  agent any
  environment {
    DEPLOY_TOKEN = 'mat-khau-gia-de-hoc'
    DICH = 'staging'
    CHAY_SMOKE = 'false'
  }
  triggers {
    pollSCM('* * * * *')
    cron('0 2 * * *')
  }
  stages {
    stage('Chuan bi') {
      steps {
        script {
          sh 'npm install'
          def m = (readFile('package.json') =~ /"version": "(.*)"/)
          env.PHIEN_BAN = m[0][1]
        }
      }
    }
    stage('Test') {
      steps {
        sh './ci/test-bao-cao.sh || true'
        junit allowEmptyResults: true, testResults: 'bao-cao/*.xml'
      }
    }
    stage('Smoke') {
      when {
        expression { env.CHAY_SMOKE }
      }
      steps {
        sh './ci/smoke.sh'
      }
    }
    stage('Dong goi') {
      steps {
        sh './ci/dong-goi.sh'
      }
    }
    stage('Deploy') {
      steps {
        sh './ci/deploy-gia.sh'
      }
    }
  }
  post {
    always {
      deleteDir()
    }
    success {
      archiveArtifacts artifacts: 'dist/*.tgz'
    }
  }
}</code></pre>
<p>(This file is not run on a real Jenkins in the lesson — the authoring machine has none. Its behaviour is simulated in the next section.) Read from top to bottom and write down everything you suspect before running anything. Finding seven or more by eye means you read very well.</p>

<h3>Try it: a fake runner plays Jenkins</h3>
<p>You do not need to set up Jenkins to see the illness. The file <code>01-chay-gia.mjs</code> reads <em>your own</em> Jenkinsfile, copies the folder into a temporary workspace (working directory), and <strong>really</strong> runs every <code>sh</code> command. Everything else is simulated.</p>
<table><thead><tr><th>Rules it keeps</th><th>What it ignores</th></tr></thead><tbody><tr><td>Stages in order; a failure skips later stages; UNSTABLE carries on</td><td>Agents, executors, checkout, real plugins</td></tr><tr><td><code>when</code>: <code>branch</code> (exact text), <code>changeRequest</code>, <code>not</code>, <code>allOf</code>, <code>anyOf</code>, <code>triggeredBy</code>, <code>expression</code> reading one variable</td><td>Groovy: inside a <code>script</code> block only the <code>sh</code> commands run</td></tr><tr><td><code>junit</code>, <code>archiveArtifacts</code>, <code>deleteDir</code>, the order of <code>post</code></td><td><code>failFast</code> (branches run one by one), <code>options</code> such as timeout, <code>triggers</code></td></tr></tbody></table>
<pre><code class="language-javascript">// FAKE run of a declarative Jenkinsfile: reads the file, REALLY runs the sh commands on a copy of the folder.
// Usage: node 01-chay-gia.mjs ban-giao
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import { docCay, ten, tim, tenStage } from './doc-jf.mjs';

const MUC = ['SUCCESS', 'UNSTABLE', 'FAILURE'];
const teHon = (a, b) =&gt; (MUC.indexOf(b) &gt; MUC.indexOf(a) ? b : a);
const chuoi = (cau) =&gt; cau.match(/'([^']*)'/)?.[1];
const bien = (khoi) =&gt; Object.fromEntries((khoi?.con ?? [])
  .map((c) =&gt; c.head.match(/^(&#92;w+)&#92;s*=&#92;s*'([^']*)'/)).filter(Boolean).map((m) =&gt; [m[1], m[2]]));

export const KICH_BAN = {
  lanhMain: { ten: 'push main, mã lành', nhanh: 'main' },
  hongMain: { ten: 'push main, 1 test hỏng', nhanh: 'main', hong: true },
  nhanhPhu: { ten: 'push feature/x, mã lành', nhanh: 'feature/x' },
  pr: { ten: 'pull request PR-7, mã lành', nhanh: 'PR-7', pr: true },
  lichDem: { ten: 'lịch hẹn ban đêm trên main', nhanh: 'main', lich: true },
  tatSmoke: { ten: 'push main, bỏ chọn CHAY_SMOKE', nhanh: 'main', thamSo: { CHAY_SMOKE: false } },
};

// when conditions: adjacent lines mean "all of them"
function dung(nut, ct) {
  const t = ten(nut);
  if (t === 'allOf' || t === 'when') return nut.con.every((c) =&gt; dung(c, ct));
  if (t === 'anyOf') return nut.con.some((c) =&gt; dung(c, ct));
  if (t === 'not') return !nut.con.every((c) =&gt; dung(c, ct));
  if (t === 'branch') return ct.env.BRANCH_NAME === chuoi(nut.head);
  if (t === 'changeRequest') return Boolean(ct.kb.pr);
  if (t === 'triggeredBy') return Boolean(ct.kb.lich) &amp;&amp; chuoi(nut.head) === 'TimerTrigger';
  if (t === 'expression') {
    const [, loai, k] = nut.con[0].head.match(/^(params|env)&#92;.(&#92;w+)/) ?? [];
    if (!loai) throw new Error(&#96;mô phỏng không hiểu: &#36;{nut.con[0].head}&#96;);
    return Boolean(loai === 'params' ? ct.params[k] : ct.env[k]); // the string "false" is still TRUE
  }
  throw new Error(&#96;mô phỏng không hiểu điều kiện: &#36;{t}&#96;);
}

function chayBuoc(nut, ct, env) {
  const co = (f) =&gt; fs.existsSync(path.join(ct.ws, f));
  switch (ten(nut)) {
    case 'sh': {
      const r = spawnSync('sh', ['-ec', chuoi(nut.head)], { cwd: ct.ws, env, encoding: 'utf8', timeout: 15000 });
      if (/DEPLOY GIA/.test(r.stdout)) ct.daDeploy = true;
      return r.status === 0 ? 'SUCCESS' : 'FAILURE';
    }
    case 'script':                                              // only runs the sh commands inside
      return chayKhoi(nut.con.filter((c) =&gt; ten(c) === 'sh'), ct, env);
    case 'junit': {
      if (!co('bao-cao/junit.xml')) return /allowEmptyResults:&#92;s*true/.test(nut.head) ? 'SUCCESS' : 'FAILURE';
      const xml = fs.readFileSync(path.join(ct.ws, 'bao-cao/junit.xml'), 'utf8');
      return xml.includes('&lt;failure') ? 'UNSTABLE' : 'SUCCESS';
    }
    case 'archiveArtifacts': {
      const goi = co('dist') &amp;&amp; fs.readdirSync(path.join(ct.ws, 'dist')).some((f) =&gt; f.endsWith('.tgz'));
      if (goi) ct.daLuu = true;
      return goi ? 'SUCCESS' : 'FAILURE';
    }
    case 'deleteDir':
      fs.rmSync(ct.ws, { recursive: true, force: true });
      fs.mkdirSync(ct.ws);
      return 'SUCCESS';
    case 'echo': return 'SUCCESS';
    default: throw new Error(&#96;mô phỏng không hiểu bước: &#36;{ten(nut)}&#96;);
  }
}

// A FAILURE step skips the later steps of the same block
const chayKhoi = (cacBuoc, ct, env) =&gt;
  cacBuoc.reduce((kq, b) =&gt; (kq === 'FAILURE' ? kq : teHon(kq, chayBuoc(b, ct, env))), 'SUCCESS');

const THU_TU = ['always', 'failure', 'success', 'unstable', 'cleanup'];
// nen: the build result so far; conditions look at the worse of nen and kq
function post(nut, kq, ct, env, nen = 'SUCCESS') {
  const khoi = tim(nut, 'post');
  for (const loai of THU_TU) {
    const k = khoi &amp;&amp; tim(khoi, loai);
    const xet = teHon(nen, kq);
    const hop = { failure: xet === 'FAILURE', success: xet === 'SUCCESS', unstable: xet === 'UNSTABLE' }[loai] ?? true;
    if (k &amp;&amp; hop) kq = teHon(kq, chayKhoi(k.con, ct, env));
  }
  return kq;
}

function chayStage(s, ct, envCha, nen) {
  const env = { ...envCha, ...bien(tim(s, 'environment')) };
  const khiNao = tim(s, 'when');
  if (khiNao &amp;&amp; !dung(khiNao, { ...ct, env })) { ct.dong.push(&#96;&#36;{tenStage(s)}: bỏ (when)&#96;); return 'SUCCESS'; }
  const song = tim(s, 'parallel');
  if (song)                                                     // run one by one, failFast not simulated
    return song.con.reduce((kq, con) =&gt; teHon(kq, chayStage(con, ct, env, nen)), 'SUCCESS');
  let kq = chayKhoi(tim(s, 'steps').con, ct, env);
  kq = post(s, kq, ct, env, nen);                               // stage post also looks at the build result
  ct.dong.push(&#96;&#36;{tenStage(s)}: &#36;{kq}&#96;);
  return kq;
}

export function chay(thuMuc, kb) {
  const p = tim(docCay(fs.readFileSync(path.join(thuMuc, 'Jenkinsfile'), 'utf8')), 'pipeline');
  const ws = fs.mkdtempSync(path.join(os.tmpdir(), 'jgc27-'));
  try {
    fs.cpSync(thuMuc, ws, { recursive: true });
    if (kb.hong) {
      const f = path.join(ws, 'src/dat-phong.mjs');
      fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace('b.tu &lt; a.den', 'b.tu &lt;= a.den'));
    }
    const params = {};
    for (const c of tim(p, 'parameters')?.con ?? []) {
      const m = c.head.match(/booleanParam&#92;(&#92;s*name:&#92;s*'(&#92;w+)',&#92;s*defaultValue:&#92;s*(true|false)/);
      if (m) params[m[1]] = m[2] === 'true';
    }
    Object.assign(params, kb.thamSo);
    const env = { ...process.env, PORT: '20431', BUILD_NUMBER: '7', BRANCH_NAME: kb.nhanh, ...bien(tim(p, 'environment')) };
    const ct = { ws, kb, params, dong: [], daDeploy: false, daLuu: false };
    const chanVang = tim(p, 'options')?.con.some((c) =&gt; ten(c) === 'skipStagesAfterUnstable');
    let kq = 'SUCCESS';
    for (const s of tim(p, 'stages').con) {
      if (kq === 'FAILURE' || (kq === 'UNSTABLE' &amp;&amp; chanVang)) { ct.dong.push(&#96;&#36;{tenStage(s) ?? '?'}: bỏ (đã hỏng)&#96;); continue; }
      kq = teHon(kq, chayStage(s, ct, env, kq));
    }
    kq = teHon(kq, post(p, kq, ct, env));
    return { kq, dong: ct.dong, daDeploy: ct.daDeploy, daLuu: ct.daLuu };
  } finally {
    fs.rmSync(ws, { recursive: true, force: true });
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/syntax/; lệnh sh chạy thật');
  for (const kb of Object.values(KICH_BAN).slice(0, 5)) {
    const r = chay(process.argv[2] ?? 'ban-giao', kb);
    console.log(&#96;&#92;n== &#36;{kb.ten}&#96;);
    console.log(&#96;   &#36;{r.dong.join(' | ')}&#96;);
    console.log(&#96;   build: &#36;{r.kq} | deploy: &#36;{r.daDeploy ? 'CÓ CHẠY' : 'không'} | gói lưu: &#36;{r.daLuu ? 'có' : 'KHÔNG'}&#96;);
  }
}</code></pre>
<p>Run <code>node 01-chay-gia.mjs ban-giao</code>. It uses port 20431 on <code>127.0.0.1</code> for the smoke test; if that port is busy, free it first. Output from the authoring machine (macOS arm64, Node 26.8.1); the messages are in Vietnamese: "mã lành" is healthy code, "hỏng" is broken, "CÓ CHẠY" means it ran, "KHÔNG" means no:</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/syntax/; lệnh sh chạy thật

== push main, mã lành
   Chuan bi: SUCCESS | Test: SUCCESS | Smoke: SUCCESS | Dong goi: SUCCESS | Deploy: SUCCESS
   build: FAILURE | deploy: CÓ CHẠY | gói lưu: KHÔNG

== push main, 1 test hỏng
   Chuan bi: SUCCESS | Test: UNSTABLE | Smoke: SUCCESS | Dong goi: SUCCESS | Deploy: SUCCESS
   build: UNSTABLE | deploy: CÓ CHẠY | gói lưu: KHÔNG

== push feature/x, mã lành
   Chuan bi: SUCCESS | Test: SUCCESS | Smoke: SUCCESS | Dong goi: SUCCESS | Deploy: SUCCESS
   build: FAILURE | deploy: CÓ CHẠY | gói lưu: KHÔNG

== pull request PR-7, mã lành
   Chuan bi: SUCCESS | Test: SUCCESS | Smoke: SUCCESS | Dong goi: SUCCESS | Deploy: SUCCESS
   build: FAILURE | deploy: CÓ CHẠY | gói lưu: KHÔNG

== lịch hẹn ban đêm trên main
   Chuan bi: SUCCESS | Test: SUCCESS | Smoke: SUCCESS | Dong goi: SUCCESS | Deploy: SUCCESS
   build: FAILURE | deploy: CÓ CHẠY | gói lưu: KHÔNG</div>
<p>Read three things.</p>
<ul><li><strong>Healthy code, yet a red build, after deploying.</strong> <code>always</code> runs before <code>success</code>. It deletes the workspace, then <code>archiveArtifacts</code> has no file left to save and fails the build.</li><li><strong>A failing test still deploys.</strong> <code>|| true</code> swallows the exit code. <code>junit</code> reads the report, sees a failed test and marks the build UNSTABLE (yellow). A yellow pipeline carries on.</li><li><strong>Every branch deploys</strong>, including pull requests and the nightly run. And <code>Smoke</code> still runs although <code>CHAY_SMOKE = 'false'</code>: the string <code>"false"</code> still counts as true.</li></ul>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Test command</span><span class="lz-t">fails, code 1</span><span class="lz-d">But "|| true" turns it into code 0.</span></div><div class="lz-step"><span class="lz-k">sh step</span><span class="lz-t">green</span><span class="lz-d">Jenkins only sees code 0.</span></div><div class="lz-step"><span class="lz-k">junit</span><span class="lz-t">build turns yellow</span><span class="lz-d">It reads the XML and sees one failed test.</span></div><div class="lz-step"><span class="lz-k">Deploy</span><span class="lz-t">still runs</span><span class="lz-d">Nothing blocks it: broken code reaches the environment.</span></div></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "the build is not red, so the deploy is safe".</strong> UNSTABLE is not "almost green", and it blocks nothing by itself. By default the later stages still run. Avoid it: let the test command turn the build red; if the team deliberately wants yellow, add <code>skipStagesAfterUnstable()</code> to <code>options</code>, and never use <code>|| true</code> to get the yellow.</p></div>
<p>One honest note. The simulator does not run Groovy. On a real Jenkins the <code>script</code> block also goes through the sandbox (a restricted environment for calls), so you may meet extra errors that do not show here.</p>

<h3>Rubric: a 10-point grader</h3>
<p>The rubric (table of marking criteria) here is a program, so you cannot grade yourself kindly.</p>
<table><thead><tr><th>#</th><th>Criterion</th><th>Points</th><th>How the grader checks</th><th>Review</th></tr></thead><tbody><tr><td>1</td><td>Failing test ⇒ red, no deploy</td><td>2</td><td>Fake run with one line of code broken</td><td>2.5</td></tr><tr><td>2</td><td>Healthy code ⇒ green, package saved</td><td>1</td><td>Fake run on <code>main</code></td><td>2.5</td></tr><tr><td>3</td><td>Deploy and smoke conditions</td><td>1</td><td>Fake run: side branch, PR, nightly, smoke unticked</td><td>2.2, 2.4</td></tr><tr><td>4</td><td>Three checks in parallel</td><td>1</td><td>Look for the three scripts inside <code>parallel</code></td><td>2.3</td></tr><tr><td>5</td><td><code>junit</code> in the right place</td><td>1</td><td>Read <code>post always</code> of stage <code>Test</code></td><td>2.5</td></tr><tr><td>6</td><td><code>npm ci</code>, no <code>script</code></td><td>1</td><td>Read the Jenkinsfile tree</td><td>2.1, 2.6</td></tr><tr><td>7</td><td>Three <code>options</code></td><td>1</td><td>Read the <code>options</code> block</td><td>2.2</td></tr><tr><td>8</td><td>Correct triggers</td><td>1</td><td>Read the <code>triggers</code> block</td><td>2.4</td></tr><tr><td>9</td><td>Label and secrets</td><td>1</td><td>Text search</td><td>2.1, 2.2</td></tr></tbody></table>
<p>Save as <code>jgc-lab/b27/02-cham.mjs</code> ("cham" means grade):</p>
<pre><code class="language-javascript">// Grades the Jenkinsfile of lab 2 out of 10. Usage: node 02-cham.mjs ban-giao
import fs from 'node:fs';
import path from 'node:path';
import { docCay, ten, tim, tenStage } from './doc-jf.mjs';
import { chay, KICH_BAN } from './01-chay-gia.mjs';

const thuMuc = process.argv[2] ?? 'ban-giao';
const chu = fs.readFileSync(path.join(thuMuc, 'Jenkinsfile'), 'utf8');
const p = tim(docCay(chu), 'pipeline');
const moiNut = (n) =&gt; [n, ...(n.con ?? []).flatMap(moiNut)];
const nut = moiNut(p);
const dau = (khoi) =&gt; (khoi ? moiNut(khoi).map((n) =&gt; n.head).join('&#92;n') : '');
const kq = Object.fromEntries(Object.entries(KICH_BAN).map(([k, kb]) =&gt; [k, chay(thuMuc, kb)]));

const song = nut.filter((n) =&gt; ten(n) === 'parallel').map(dau).join('&#92;n');
const stageTest = nut.find((n) =&gt; ten(n) === 'stage' &amp;&amp; tenStage(n) === 'Test');
const junitSau = dau(stageTest &amp;&amp; tim(tim(stageTest, 'post') ?? { con: [] }, 'always'));
const trigger = dau(tim(p, 'triggers'));
const tuyChon = dau(tim(p, 'options'));

const TIEU_CHI = [
  [2, 'Test hỏng ⇒ build đỏ, không deploy', kq.hongMain.kq === 'FAILURE' &amp;&amp; !kq.hongMain.daDeploy],
  [1, 'Mã lành trên main ⇒ xanh và gói được lưu', kq.lanhMain.kq === 'SUCCESS' &amp;&amp; kq.lanhMain.daLuu],
  [1, 'Deploy chỉ trên main (không PR, không lịch đêm); bỏ chọn smoke thì bỏ', kq.lanhMain.daDeploy &amp;&amp; !kq.nhanhPhu.daDeploy
    &amp;&amp; !kq.pr.daDeploy &amp;&amp; !kq.lichDem.daDeploy &amp;&amp; kq.tatSmoke.dong.includes('Smoke: bỏ (when)')],
  [1, 'Lint, Test, Quet nằm trong parallel', ['lint.sh', 'test-bao-cao.sh', 'quet.sh'].every((s) =&gt; song.includes(s))],
  [1, 'junit ở post always của stage Test, không cho rỗng', junitSau.includes('junit') &amp;&amp; !chu.includes('allowEmptyResults')],
  [1, 'Cài bằng npm ci, không còn khối script', chu.includes("'npm ci'") &amp;&amp; !nut.some((n) =&gt; ten(n) === 'script')],
  [1, 'Có timeout, disableConcurrentBuilds, buildDiscarder', ['timeout', 'disableConcurrentBuilds', 'buildDiscarder'].every((s) =&gt; tuyChon.includes(s))],
  [1, 'Lịch dùng H, không hỏi kho mỗi phút', /cron&#92;(.*'H[ (/]/.test(trigger) &amp;&amp; !/pollSCM&#92;('&#92;*/.test(trigger)],
  [1, 'Agent có label linux, không viết bí mật trong tệp', /agent&#92;s*&#92;{&#92;s*label&#92;s+'linux'/.test(chu) &amp;&amp; !/(TOKEN|PASSWORD|SECRET)&#92;w*&#92;s*=&#92;s*['"]/.test(chu)],
];

console.log(&#96;Chấm &#36;{thuMuc}/Jenkinsfile&#96;);
let tong = 0;
TIEU_CHI.forEach(([diem, mo, dat], i) =&gt; {
  if (dat) tong += diem;
  console.log(&#96;&#36;{dat ? 'ĐẠT ' : 'CHƯA'} &#36;{i + 1}. (&#36;{diem}đ) &#36;{mo}&#96;);
});
console.log(&#96;Tổng: &#36;{tong}/10&#96;);</code></pre>
<p>Run <code>node 02-cham.mjs ban-giao</code>. The score of the handover copy as it is ("ĐẠT" is pass, "CHƯA" is not yet, "Tổng" is total):</p>
<div class="out">Chấm ban-giao/Jenkinsfile
CHƯA 1. (2đ) Test hỏng ⇒ build đỏ, không deploy
CHƯA 2. (1đ) Mã lành trên main ⇒ xanh và gói được lưu
CHƯA 3. (1đ) Deploy chỉ trên main (không PR, không lịch đêm); bỏ chọn smoke thì bỏ
CHƯA 4. (1đ) Lint, Test, Quet nằm trong parallel
CHƯA 5. (1đ) junit ở post always của stage Test, không cho rỗng
CHƯA 6. (1đ) Cài bằng npm ci, không còn khối script
CHƯA 7. (1đ) Có timeout, disableConcurrentBuilds, buildDiscarder
CHƯA 8. (1đ) Lịch dùng H, không hỏi kho mỗi phút
CHƯA 9. (1đ) Agent có label linux, không viết bí mật trong tệp
Tổng: 0/10</div>
<p>Know the limits of this grader. Criteria 4 to 9 only read text and structure; they do not understand Groovy. It breaks only <em>one</em> line of code. It does not try pressing Build Now on <code>main</code>. It does not run Jenkins. 10/10 means "passes these nine checks", not "perfect pipeline". You still need to call the real Jenkins linter (syntax checker) from lesson 2.1.</p>

<h3>Fixing one line is not enough</h3>
<p>The first reflex is to delete <code>|| true</code> and call it done. The authoring machine tried exactly that one change:</p>
<div class="out">Chấm thu/Jenkinsfile
ĐẠT  1. (2đ) Test hỏng ⇒ build đỏ, không deploy
CHƯA 2. (1đ) Mã lành trên main ⇒ xanh và gói được lưu
CHƯA 3. (1đ) Deploy chỉ trên main (không PR, không lịch đêm); bỏ chọn smoke thì bỏ
CHƯA 4. (1đ) Lint, Test, Quet nằm trong parallel
CHƯA 5. (1đ) junit ở post always của stage Test, không cho rỗng
CHƯA 6. (1đ) Cài bằng npm ci, không còn khối script
CHƯA 7. (1đ) Có timeout, disableConcurrentBuilds, buildDiscarder
CHƯA 8. (1đ) Lịch dùng H, không hỏi kho mỗi phút
CHƯA 9. (1đ) Agent có label linux, không viết bí mật trong tệp
Tổng: 2/10</div>
<p>Only 2 points. One loud fault often hides the quiet ones: deploying from a pull request, the package not being saved, polling every minute. Fix criterion by criterion and re-grade after each change.</p>

<h3>Three levels of hints: read one level at a time</h3>
<p>Work on your own for at least 20 minutes before level 1. After each level, go back and try again.</p>
<p><strong>Level 1 — how to think</strong></p>
<ul><li>For each stage ask: "which run must <em>not</em> get in here?".</li><li>For each line in <code>post</code> ask: "when this line runs, are the files it needs still there?".</li><li>List everything that can start this pipeline, the clock included.</li></ul>
<p><strong>Level 2 — where to look</strong></p>
<ul><li>A <code>junit</code> placed after <code>sh</code> inside <code>steps</code> is never called when <code>sh</code> fails.</li><li>Cleaning has its own condition, which runs last.</li><li><code>CHAY_SMOKE</code> must be a true/false parameter, not a string.</li><li>The <code>script</code> block does only two things: installs dependencies and reads the version. Does anyone use that version?</li><li>The nightly schedule runs on <code>main</code>, so <code>branch 'main'</code> alone does not block it.</li></ul>
<p><strong>Level 3 — close to the answer</strong></p>
<ul><li>In the deploy stage's <code>when</code>, write one condition per line: <code>branch 'main'</code>, then <code>not { triggeredBy 'TimerTrigger' }</code>.</li><li>Three <code>parallel</code> branches without their own agent share one workspace (lesson 2.3); they must not write to the same place.</li><li>Put <code>archiveArtifacts</code> in <code>steps</code> right after the packaging command; put <code>deleteDir()</code> in <code>cleanup</code>.</li><li><code>cron(env.BRANCH_NAME == 'main' ? 'H 2 * * 1-5' : '')</code> as in lesson 2.4.</li></ul>

<h3>Move it to your real Jenkins</h3>
<p>A green grader is only half way. Put the Jenkinsfile and scripts into your <code>labflow</code> repo on a separate branch, using the Multibranch job <code>labflow-nhanh</code> from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-4-freestyle-vs-pipeline">lesson 1.4</a>. Stand in <code>jgc-lab/labflow</code> with a clean Git tree:</p>
<pre><code class="language-bash">git switch -c moc-2
cp ../b27/ban-giao/Jenkinsfile Jenkinsfile
cp ../b27/ban-giao/package-lock.json .
cp ../b27/ban-giao/ci/*.sh ci/
git add Jenkinsfile package-lock.json ci
git update-index --chmod=+x ci/*.sh
git commit -m "moc 2: Jenkinsfile LabFlow"
git push -u origin moc-2

<span class="tok-comment"># a deliberately broken branch, never merge it</span>
git switch -c moc-2-thu-do
node -e 'const fs=require("node:fs");const f="src/dat-phong.mjs";fs.writeFileSync(f,fs.readFileSync(f,"utf8").replace("b.tu &lt; a.den","b.tu &lt;= a.den"))'
git commit -am "co tinh lam hong de thu"
git push -u origin moc-2-thu-do
git switch moc-2</code></pre>
<p>Before pushing, call the HTTP linter as in lesson 2.1 and check that the JUnit plugin is installed (Manage Jenkins → Plugins, lesson 2.5). Then open the Multibranch job and press <em>Scan Multibranch Pipeline Now</em>.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Jenkins and pushes nothing to outside services) — on your machine you should see:</strong> the linter reports the file valid; branch <code>moc-2</code> builds green, the Lint, Test and Quet stages sit side by side in the UI, the build page has test results and the artifact <code>labflow-N.tgz</code>, and Deploy staging is skipped because this is not <code>main</code>; branch <code>moc-2-thu-do</code> is red at the Test stage, the test result page names the failed test, and Smoke, packaging and deploy do not run. <strong>Done when:</strong> you have written the build numbers of the green run and the red run into <code>docs/pipeline-jenkins.md</code>.</p></div>
<p>What if the branch with a failing test sits in the queue forever? That is not the test's fault. Read the waiting reason: usually no machine carries the <code>linux</code> label or no executor (run slot) is free, see <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-2-controller-agent">lesson 1.2</a>.</p>

<h3>The attacker's angle: what does this pipeline let a stranger do</h3>
<p>With the handover copy, a pull request from a stranger goes all the way through Deploy. With the fixed one, <code>when</code> skips that stage. But <code>when</code> lives inside the Jenkinsfile itself, and the author of a pull request can propose changes to that file. So <code>when</code> only prevents running <em>by mistake</em>. Stopping someone who does it <em>on purpose</em> has to happen outside the file: the branch source's trust rules for pull requests (lesson 2.4), who may push to <code>main</code>, and no production credential for the job that builds pull requests (chapter 4).</p>
<div class="callout danger"><p><strong>Turning on trust rules does not make you safe.</strong> For an untrusted pull request the Jenkinsfile comes from the target branch, but the scripts it calls are still the pull request's, so the job that builds pull requests must hold no secrets and should run on an isolated agent. In this lab, a pull request only has to edit <code>ci/lint.sh</code> or a file in <code>test/</code> for its author's commands to run on the agent, without changing one character of the Jenkinsfile (lesson 2.4).</p></div>
<p>As for <code>DEPLOY_TOKEN = '…'</code>: anyone who can read the repo can read it, and deleting the line leaves it in Git history. If it were a real value, the first job is to replace it. The 2021 Codecov incident is a reminder of why CI secrets are worth stealing: their uploader script was altered to send CI environment variables elsewhere, and customers had to replace those secrets.</p>

<h3>And cuongthai.com?</h3>
<p>cuongthai.com deploys with a script run by hand (<code>deploy-nha.sh</code>), and GitHub Actions does not deploy on push. That is a decision with a reason: on 03/07 and 06/07/2026, two automatic deploy processes raced each other. With one person, one VPS (virtual server) and one deploy path, a hand-run script is still enough. A Jenkinsfile like this is worth it when several people merge code, every branch must be checked the same way, and you need a record of who deployed which version. Two things from this lab apply right away even without Jenkins: a failing test must stop the road to deployment, and two deploys must not overlap.</p>

<h3>How companies do it</h3>
<ul><li>The Jenkinsfile lives in the repo, is changed through pull requests and reviewed like code.</li><li>Logic lives in <code>ci/*.sh</code> so it runs on your own machine; the Jenkinsfile only connects the steps.</li><li>When submitting a pipeline change, people often attach links to one red run and one green run as proof.</li><li>Typical intern tasks: "fix the red pipeline", "add a scanning stage", "turn a freestyle job (configured in the UI) into a Jenkinsfile". Do not change a shared job without asking.</li></ul>

<h3>What interviewers ask</h3>
<p><strong>1. (Intern/fresher) "A test failed but the pipeline still deployed. How do you find the cause?"</strong></p>
<p><em>Sample answer:</em> look for a swallowed exit code (<code>|| true</code>, missing <code>set -e</code>), check whether the result is FAILURE or UNSTABLE, then check the conditions on the deploy stage. <em>Follow-up:</em> "why does yellow still deploy?" Because by default UNSTABLE does not stop the pipeline. <em>Common mistake:</em> "Jenkins reads the log, sees an error and stops".</p>
<p><strong>2. (Intern/fresher) "<code>post</code> has <code>always</code> and <code>cleanup</code>. Both always run, so what is the difference?"</strong></p>
<p><em>Sample answer:</em> <code>always</code> runs first, <code>cleanup</code> runs after every other condition. Read reports in <code>always</code>, delete in <code>cleanup</code>. <em>Follow-up:</em> "why not delete in <code>always</code>?" Because later conditions may still need the files. <em>Common mistake:</em> thinking they run in the order written in the file.</p>
<p><strong>3. (1–2 years) "You speed up a pipeline with <code>parallel</code>. What do you check?"</strong></p>
<p><em>Sample answer:</em> the tasks do not need each other's results, do not write the same file or use the same port, and there are enough executors if each branch asks for its own agent. Measure time before and after. <em>Follow-up:</em> "would you turn on <code>failFast</code>?" It depends: for pull requests, free the machine early; for nightly builds, you want to see every failure. <em>Common mistake:</em> "parallel is always three times faster".</p>
<p><strong>4. (3+ years) "How do you stop a branch from editing the Jenkinsfile to deploy to production?"</strong></p>
<p><em>Sample answer:</em> do not rely on <code>when</code>; protect branches, limit who can push tags, keep the production credential in a separate folder or job, and put the approval where the branch cannot edit it: a separate deploy job whose Jenkinsfile lives in a protected branch or repository and which only an authorised group may run. An <code>input</code> step (a pause until someone approves) written in the branch's own Jenkinsfile is not a barrier, because a branch that edits that file can simply delete it. <em>Follow-up:</em> "what about a pull request from a fork (someone else's copy of the repo)?" The branch source's trust rules decide whose Jenkinsfile is used. For an untrusted pull request the Jenkinsfile comes from the target branch, but the scripts it calls are still the pull request's, so the job that builds pull requests must hold no secrets and should run on an isolated agent. <em>Common mistake:</em> treating a branch condition as access control.</p>

<h3>🛠 Project Milestone 2: a test-and-build Jenkinsfile for your own project</h3>
<p>In <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-8-bat-dau-tai-day">lesson 0.8</a> you chose a topic for the running project. LabFlow above is the worked example; now do it for <em>your</em> topic. This milestone only needs test and build; real deployment comes in chapters 8 and 9.</p>
<table><thead><tr><th>Topic</th><th>Suggested three parallel tasks</th><th>Artifact</th></tr></thead><tbody><tr><td>LabFlow API</td><td>Lint, test with JUnit report, fake scan</td><td>The <code>dist/*.tgz</code> package</td></tr><tr><td>SDN302 course project API</td><td>Lint, type check, test</td><td>Compressed build folder</td></tr><tr><td>Spring Boot</td><td>Test (Maven/Gradle already write JUnit-style XML), format check, scan. The lab 0.1 agent is only prepared with Git, curl and Node 22 (Java to run the agent), with no Maven or Gradle added: use <code>./mvnw</code> or <code>./gradlew</code> from the repo (the agent needs the matching JDK version), or install the tool into the agent image; Docker agents come in chapter 3</td><td>The <code>.jar</code> file</td></tr><tr><td>Next.js web</td><td>Lint, type check, test</td><td>Compressed build output</td></tr><tr><td>React Native (MMA301)</td><td>Lint, type check, test</td><td>Test report; no app build at this milestone</td></tr><tr><td>Your own topic</td><td>Three independent read-only checks</td><td>The thing you will actually run</td></tr></tbody></table>
<p><strong>What to submit:</strong></p>
<ol><li>The <code>Jenkinsfile</code> on branch <code>moc-2</code> of your project repo.</li><li><code>docs/pipeline-jenkins.md</code>: a table of stages (what each does, when it is skipped), what starts a run, and the build numbers of one green and one red run.</li><li>A short "what I deliberately did not do" paragraph, for example no deployment yet, no real scanning yet.</li></ol>
<p>The grader above is tied to LabFlow's file names. For another topic, grade yourself with the nine criteria in the table.</p>
<div class="callout ok"><p><strong>Done when:</strong> the Jenkins linter reports the file valid; a deliberately failing test turns the build red and its name appears on the build page; the green run has a downloadable artifact; a pull request or non-<code>main</code> branch never enters the deploy stage (if you added a fake one); the file contains no secret value.</p></div>
<p>If you want to re-register or change your capstone topic, write it at the top of <code>docs/pipeline-jenkins.md</code> with the reason.</p>

<h3>🚀 Extra challenges</h3>
<ul><li>Two branches of a Multibranch job running Smoke on one agent can collide on a port, because <code>disableConcurrentBuilds</code> only counts within one child job (lesson 2.2). Pick a way to prevent it and write down why.</li><li>Add a three-time-zone <code>matrix</code> for tests as in lesson 2.3, and count how many executors it needs.</li><li>Add a production deploy stage that runs only for a version tag and a destination parameter, then add the matching scenario to <code>KICH_BAN</code> (you will have to teach the simulator the <code>tag</code> condition).</li><li>Can the grader be fooled? Find a wrong Jenkinsfile that still scores 10/10, then write a criterion that catches it.</li></ul>

<h3>✅ Reference solution (read only after you finish)</h3>
<p>This is one solution, not the only one. To try it, first keep your own version in another file (<code>cp ban-giao/Jenkinsfile Jenkinsfile.cua-toi</code>), then save the solution as <code>ban-giao/Jenkinsfile</code>.</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  options {
    timeout(time: 15, unit: 'MINUTES')
    disableConcurrentBuilds()
    buildDiscarder(logRotator(numToKeepStr: '20', artifactNumToKeepStr: '5'))
  }
  parameters {
    booleanParam(name: 'CHAY_SMOKE', defaultValue: true, description: 'Chay smoke test')
  }
  triggers {
    cron(env.BRANCH_NAME == 'main' ? 'H 2 * * 1-5' : '')
    pollSCM('')
  }
  stages {
    stage('Install') {
      steps {
        sh 'npm ci'
      }
    }
    stage('Kiem tra') {
      parallel {
        stage('Lint') {
          steps {
            sh './ci/lint.sh'
          }
        }
        stage('Test') {
          steps {
            sh './ci/test-bao-cao.sh'
          }
          post {
            always {
              junit 'bao-cao/*.xml'
            }
          }
        }
        stage('Quet') {
          steps {
            sh './ci/quet.sh'
          }
        }
      }
    }
    stage('Smoke') {
      when {
        expression { params.CHAY_SMOKE }
      }
      environment {
        PORT = '20432'
      }
      steps {
        sh './ci/smoke.sh'
      }
    }
    stage('Dong goi') {
      steps {
        sh './ci/dong-goi.sh'
        archiveArtifacts artifacts: 'dist/*.tgz', fingerprint: true
      }
    }
    stage('Deploy staging') {
      when {
        branch 'main'
        not { triggeredBy 'TimerTrigger' }
      }
      environment {
        DICH = 'staging'
      }
      steps {
        sh './ci/deploy-gia.sh'
      }
    }
  }
  post {
    failure {
      echo 'Do: mo Console Output, tim dong loi DAU TIEN'
    }
    cleanup {
      deleteDir()
    }
  }
}</code></pre>
<p>(Not run on a real Jenkins in the lesson.) Some choices worth explaining:</p>
<ul><li>One agent declared at the top, three branches sharing a workspace. No files need to move between machines, and the pipeline can never end up waiting for its own executor.</li><li>The nightly run still installs, checks, smoke-tests and packages; only deploy is excluded. Without that, staging would be redeployed every night although nobody changed anything.</li><li><code>failFast</code> is off: one run tells you the result of all three checks.</li><li>The version-reading block is gone entirely because no step used <code>PHIEN_BAN</code>. The package name already carries the build number.</li><li>The every-minute polling schedule is gone, but <code>pollSCM('')</code> stays so that <code>notifyCommit</code> can nudge the job: it never polls on a timer, and <code>notifyCommit</code> only nudges jobs that have Poll SCM enabled (lesson 2.4). In a real project a webhook (an event notification call) reports new code; in the lab GitLab.com cannot call into your machine, so scan by hand or call <code>notifyCommit</code> yourself from your own machine.</li></ul>
<p>Fake run of the solution on the authoring machine:</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/syntax/; lệnh sh chạy thật

== push main, mã lành
   Install: SUCCESS | Lint: SUCCESS | Test: SUCCESS | Quet: SUCCESS | Smoke: SUCCESS | Dong goi: SUCCESS | Deploy staging: SUCCESS
   build: SUCCESS | deploy: CÓ CHẠY | gói lưu: có

== push main, 1 test hỏng
   Install: SUCCESS | Lint: SUCCESS | Test: FAILURE | Quet: SUCCESS | Smoke: bỏ (đã hỏng) | Dong goi: bỏ (đã hỏng) | Deploy staging: bỏ (đã hỏng)
   build: FAILURE | deploy: không | gói lưu: KHÔNG

== push feature/x, mã lành
   Install: SUCCESS | Lint: SUCCESS | Test: SUCCESS | Quet: SUCCESS | Smoke: SUCCESS | Dong goi: SUCCESS | Deploy staging: bỏ (when)
   build: SUCCESS | deploy: không | gói lưu: có

== pull request PR-7, mã lành
   Install: SUCCESS | Lint: SUCCESS | Test: SUCCESS | Quet: SUCCESS | Smoke: SUCCESS | Dong goi: SUCCESS | Deploy staging: bỏ (when)
   build: SUCCESS | deploy: không | gói lưu: có

== lịch hẹn ban đêm trên main
   Install: SUCCESS | Lint: SUCCESS | Test: SUCCESS | Quet: SUCCESS | Smoke: SUCCESS | Dong goi: SUCCESS | Deploy staging: bỏ (when)
   build: SUCCESS | deploy: không | gói lưu: có</div>
<p>And the grader:</p>
<div class="out">Chấm da-sua/Jenkinsfile
ĐẠT  1. (2đ) Test hỏng ⇒ build đỏ, không deploy
ĐẠT  2. (1đ) Mã lành trên main ⇒ xanh và gói được lưu
ĐẠT  3. (1đ) Deploy chỉ trên main (không PR, không lịch đêm); bỏ chọn smoke thì bỏ
ĐẠT  4. (1đ) Lint, Test, Quet nằm trong parallel
ĐẠT  5. (1đ) junit ở post always của stage Test, không cho rỗng
ĐẠT  6. (1đ) Cài bằng npm ci, không còn khối script
ĐẠT  7. (1đ) Có timeout, disableConcurrentBuilds, buildDiscarder
ĐẠT  8. (1đ) Lịch dùng H, không hỏi kho mỗi phút
ĐẠT  9. (1đ) Agent có label linux, không viết bí mật trong tệp
Tổng: 10/10</div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol><li>Build a trial folder that holds exactly the solution. First keep your own version in another file, then save the solution from the section above as <code>ban-giao/Jenkinsfile</code>, and only then copy. Stand in <code>jgc-lab/b27</code>:
<pre><code class="language-bash">cp ban-giao/Jenkinsfile Jenkinsfile.cua-toi   <span class="tok-comment"># do this BEFORE pasting the solution</span>
<span class="tok-comment"># already saved and pasted in the section above? SKIP this cp, or it overwrites your version</span>
<span class="tok-comment"># paste the solution into ban-giao/Jenkinsfile, save, then:</span>
rm -rf thu
cp -R ban-giao thu
node 02-cham.mjs thu                          <span class="tok-comment"># must print Tổng: 10/10</span></code></pre>
Predict: adding <code>|| true</code> after the test command loses which criterion? Edit, then run <code>node 02-cham.mjs thu</code>.</li><li>Restore it (<code>cp ban-giao/Jenkinsfile thu/Jenkinsfile</code>), then delete the line <code>not { triggeredBy 'TimerTrigger' }</code>. Predict the score before grading.</li><li>Restore it, then move <code>junit</code> from <code>post</code> into <code>steps</code> right after <code>sh</code>. Grade, and explain why criterion 1 still passes although you lost something important.</li><li>Write three sentences to your mentor: where the handover copy was most dangerous, what you fixed, what is still not done.</li></ol><p><strong>Done when:</strong> step 1 gives <code>Tổng: 8/10</code> (criterion 1 lost), step 2 gives <code>Tổng: 9/10</code> (criterion 3 lost), step 3 loses criterion 5 because with a failing test the report is no longer read.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid"><div class="kv"><span class="k">Rubric</span><span class="v">A list of criteria with points; here it is a program.</span></div><div class="kv"><span class="k">Exit code</span><span class="v">The number a command returns; non-zero means failure.</span></div><div class="kv"><span class="k">UNSTABLE</span><span class="v">The yellow result, which by default does not block later stages.</span></div><div class="kv"><span class="k">Artifact</span><span class="v">A file stored with the build so it can be downloaded.</span></div><div class="kv"><span class="k">Workspace</span><span class="v">The directory on the agent where code is checked out and commands run.</span></div><div class="kv"><span class="k">TimerTrigger</span><span class="v">The cause of a build started by cron.</span></div><div class="kv"><span class="k">Simulation</span><span class="v">A program keeping a few rules of the real tool; not the real tool.</span></div></div>

<h3>📌 Summary</h3>
<ul><li>Nice stage names prove nothing; give the pipeline a failing test, a pull request and a scheduled run.</li><li>A failing test must turn the build red; by default yellow still reaches deploy.</li><li><code>post</code> runs in a fixed order, so read the evidence first and clean in <code>cleanup</code>.</li><li><code>branch 'main'</code> alone does not exclude the nightly run on <code>main</code>.</li><li><code>when</code> prevents accidents; it does not replace access control.</li><li>Fixing one loud fault is not enough; re-grade against every criterion.</li></ul>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/syntax/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline Syntax</span><span class="lc-sub">when, parallel, triggers, options and the order of post conditions.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/pipeline/steps/junit/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Jenkins — junit step</span><span class="lc-sub">How test reports change the build result.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/pipeline/steps/core/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Jenkins — core steps</span><span class="lc-sub">archiveArtifacts and its options.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/development/" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline Development Tools</span><span class="lc-sub">The linter and Replay.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">🔓</span>
  <span class="lc-body"><span class="lc-title">Codecov — security update</span><span class="lc-sub">The official account of the 2021 uploader incident.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.7 · Lab và Mốc dự án 2</span>
<h2>Một Jenkinsfile đủ stage vẫn có thể deploy mã hỏng: viết lại nó cho tới khi bộ chấm không bắt lỗi được nữa</h2>
<p class="lead">Lab này gom cả chương 2 vào một việc thật: nhận một Jenkinsfile LabFlow người khác viết, nhìn tận mắt nó sai ở đâu, viết lại, rồi chấm bằng chương trình. Học xong bạn có một Jenkinsfile dùng được cho đề tài của mình và nói được vì sao từng dòng nằm ở đó.</p>
<p>Cần có trước: lab dựng ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a> (thư mục <code>jgc-lab</code> có <code>labflow/</code>), Node 22.18 trở lên, Git, curl, shellcheck (công cụ soát script shell). Phần làm tại máy không cần Docker hay Jenkins. Windows: làm trong WSL (Linux chạy bên trong Windows).</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-15-1-ci-cho-pr">GitHub Actions 15.1 — CI cho pull request</a> và <a href="/courses/github-actions/learn?lessonSlug=ga-2-4-buoc-ma-thoat">2.4 — Bước, mã thoát</a>: pipeline tốt chặn được bug thật, và nó quyết định xanh hay đỏ bằng mã thoát (con số một lệnh trả về, 0 là thành công). Lab này không dạy lại hai ý đó. Nó làm việc với những thứ riêng của Jenkins ở chương 2: <code>when</code>, <code>parallel</code>, <code>triggers</code>, <code>post</code>, <code>junit</code> và khối <code>script</code>.</p></div>

<h3>Bối cảnh: "pipeline có đủ test, smoke và deploy rồi"</h3>
<p>Tình huống giả định. Tuần đầu OJT (thực tập tại doanh nghiệp), mentor giao cho bạn repo LabFlow kèm một Jenkinsfile. Người viết đã sang dự án khác và để lại một câu: "Đủ test, smoke, đóng gói, deploy rồi, em chỉ cần bật lên". Tên các stage (chặng) đọc lên rất yên tâm.</p>
<p>Hãy nghĩ như người kiểm tra thang máy. Bảng ghi "có phanh, có chuông, có khoá cửa" chưa nói lên điều gì. Phải cho thang quá tải xem phanh có ăn không, bấm chuông xem có ai nghe. Với pipeline cũng vậy: đưa cho nó một test hỏng, một pull request (yêu cầu gộp mã), một lượt chạy lúc nửa đêm, rồi xem nó làm gì.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Dựng bản bàn giao</span><span class="lz-d">Một script chép mã LabFlow và tạo các script trong ci/.</span></div><div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Cho chạy thử năm tình huống</span><span class="lz-d">Bộ chạy giả đọc Jenkinsfile và chạy thật các lệnh sh.</span></div><div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Viết lại và chấm</span><span class="lz-d">Bộ chấm 10 điểm chạy trên máy bạn.</span></div><div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Đưa lên Jenkins thật</span><span class="lz-d">Một lượt xanh, một lượt đỏ, trên nhánh riêng.</span></div></div>

<h3>Bản đồ chương 2: mỗi chỗ hỏng thuộc bài nào</h3>
<p>Trước khi làm, nhìn lại sáu bài như sáu câu hỏi bạn sẽ đặt cho bất kỳ Jenkinsfile nào.</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">2.1</span><div class="lz-nbody"><div class="lz-ntitle">Chạy ở đâu, qua những chặng nào?</div><div class="lz-nsub"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-1-cau-truc">Khung pipeline, agent, stages, steps</a>; npm ci.</div></div></div><div class="lz-node"><span class="lz-badge">2.2</span><div class="lz-nbody"><div class="lz-ntitle">Khi nào chạy, được chạy bao lâu?</div><div class="lz-nsub"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-2-dieu-kien">when, parameters, options</a>.</div></div></div><div class="lz-node"><span class="lz-badge">2.3</span><div class="lz-nbody"><div class="lz-ntitle">Việc nào chạy cùng lúc được?</div><div class="lz-nsub"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-3-song-song">parallel và matrix</a>.</div></div></div><div class="lz-node"><span class="lz-badge">2.4</span><div class="lz-nbody"><div class="lz-ntitle">Cái gì bấm nút chạy?</div><div class="lz-nsub"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-4-trigger">webhook, polling, cron</a>.</div></div></div><div class="lz-node"><span class="lz-badge">2.5</span><div class="lz-nbody"><div class="lz-ntitle">Xong rồi thì giữ gì, dọn gì?</div><div class="lz-nsub"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-5-post">post, junit, archiveArtifacts</a>.</div></div></div><div class="lz-node"><span class="lz-badge">2.6</span><div class="lz-nbody"><div class="lz-ntitle">Có đoạn Groovy nào thừa không?</div><div class="lz-nsub"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-6-groovy">script, sandbox, CPS</a>.</div></div></div></div>
<p>Hai chữ hay lặp lại: <em>artifact</em> (tệp kết quả được giữ lại sau build) và <em>smoke test</em> (kiểm khói: gọi vài đường dẫn cốt lõi để bắt hỏng rõ ràng).</p>

<h3>Đề bài và yêu cầu</h3>
<p>Viết lại <code>ban-giao/Jenkinsfile</code> cho đạt cả chín yêu cầu. <strong>Không</strong> sửa <code>src/</code>, <code>test/</code> hay <code>ci/</code> để cho qua.</p>
<ol><li>Một test hỏng thì build đỏ (FAILURE) và không có gì được deploy.</li><li>Mã lành trên <code>main</code> thì build xanh và gói <code>dist/*.tgz</code> được lưu thành artifact.</li><li>Deploy staging (môi trường thử trước khi lên thật) chỉ trên nhánh <code>main</code>, trừ lượt theo lịch (bấm tay trên <code>main</code> vẫn deploy); nhánh khác và pull request không deploy. Có tham số build <code>CHAY_SMOKE</code>; bỏ chọn nó thì stage <code>Smoke</code> bị bỏ.</li><li>Ba việc kiểm <code>ci/lint.sh</code> (soát cú pháp), <code>ci/test-bao-cao.sh</code>, <code>ci/quet.sh</code> (quét giả) chạy trong <code>parallel</code>.</li><li>Báo cáo test được đọc bằng <code>junit</code> trong <code>post { always }</code> của stage tên <code>Test</code>, không cho phép báo cáo rỗng.</li><li>Cài phụ thuộc bằng <code>npm ci</code>; không còn khối <code>script { }</code>.</li><li>Có <code>timeout</code>, <code>disableConcurrentBuilds</code>, <code>buildDiscarder</code>.</li><li>Có lịch chạy đêm dùng <code>H</code>; không hỏi kho mã mỗi phút.</li><li>Chạy trên agent (máy làm việc) có label (nhãn) <code>linux</code>; không viết bí mật trong tệp.</li></ol>

<h3>Mã khởi đầu: dựng thư mục bàn giao</h3>
<p>Tạo thư mục <code>jgc-lab/b27</code> (cạnh <code>jgc-lab/labflow</code>). Mọi tệp dưới đây nằm trong đó. Tệp đầu tiên là <code>doc-jf.mjs</code> của bài 2.1; nếu bạn đã có thì chỉ cần chép sang. Nó đọc Jenkinsfile thành cây theo dấu ngoặc.</p>
<pre><code class="language-javascript">// Đọc Jenkinsfile thành cây theo dấu { }. KHÔNG hiểu Groovy: chỉ đủ cho khung declarative.
const MANH = /'''[&#92;s&#92;S]*?'''|'(?:&#92;&#92;.|[^'&#92;&#92;&#92;n])*'|"(?:&#92;&#92;.|[^"&#92;&#92;&#92;n])*"|&#92;/&#92;/[^&#92;n]*|&#92;/&#92;*[&#92;s&#92;S]*?&#92;*&#92;/|[&#92;s&#92;S]/g;

export function docCay(chu) {
  const goc = { head: '', dong: 0, con: [], chamPhay: [] };
  const chong = [goc];
  let dem = '', dongDau = 1, dong = 1, ngoac = 0;
  const chot = () =&gt; {
    if (dem.trim()) chong.at(-1).con.push({ head: dem.trim(), dong: dongDau, con: null });
    dem = '';
  };
  for (const [m] of chu.matchAll(MANH)) {
    if (m.startsWith('//') || m.startsWith('/*')) { /* bỏ chú thích */ }
    else if (m === '{') {
      const nut = { head: dem.trim(), dong: dem.trim() ? dongDau : dong, con: [] };
      chong.at(-1).con.push(nut);
      chong.push(nut);
      dem = '';
    } else if (m === '}') { chot(); chong.pop(); }
    else if (m === '&#92;n' &amp;&amp; ngoac === 0) chot();
    else {
      if (m === ';' &amp;&amp; ngoac === 0) goc.chamPhay.push(dong);
      if (m === '(') ngoac++;
      if (m === ')') ngoac--;
      if (!dem.trim()) dongDau = dong;
      dem += m;
    }
    dong += m.split('&#92;n').length - 1;
  }
  chot();
  if (chong.length !== 1) throw new Error('thiếu hoặc thừa dấu { }');
  return goc;
}

export const ten = (nut) =&gt; nut.head.split(/[&#92;s(]/)[0];
export const tim = (nut, t) =&gt; nut?.con?.find((c) =&gt; ten(c) === t);
export const tenStage = (nut) =&gt; nut.head.match(/&#92;(&#92;s*['"](.*)['"]&#92;s*&#92;)/)?.[1];</code></pre>
<p>Tệp <code>00-dung.sh</code> chép <code>package.json</code>, <code>src/</code>, <code>test/</code> và hai script có sẵn của LabFlow, viết thêm năm script của chương 2, rồi tạo <code>package-lock.json</code> (tệp khoá phiên bản):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dùng: ./00-dung.sh [thư-mục-labflow]. Tạo ban-giao/ từ mã LabFlow. Không đụng repo thật.
set -euo pipefail
nguon="$(cd "&#36;{1:-../labflow}" &amp;&amp; pwd)"
cd "$(dirname "$0")"
rm -rf ban-giao
mkdir -p ban-giao/ci
cp -R "$nguon/package.json" "$nguon/src" "$nguon/test" ban-giao/
cp "$nguon/ci/test.sh" "$nguon/ci/smoke.sh" ban-giao/ci/

cat &gt; ban-giao/ci/test-bao-cao.sh &lt;&lt;'HET'
#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf bao-cao
mkdir -p bao-cao
node --test &#92;
  --test-reporter=dot   --test-reporter-destination=stdout &#92;
  --test-reporter=junit --test-reporter-destination=bao-cao/junit.xml &#92;
  test/*.test.mjs
HET

cat &gt; ban-giao/ci/lint.sh &lt;&lt;'HET'
#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
for tep in src/*.mjs test/*.mjs; do
  node --check "$tep"
done
echo "LINT OK"
HET

cat &gt; ban-giao/ci/quet.sh &lt;&lt;'HET'
#!/usr/bin/env bash
# Quet GIA: chi tim dong mo dau cua khoa rieng.
set -euo pipefail
cd "$(dirname "$0")/.."
if grep -rnE 'BEGIN [A-Z ]*PRIVATE KEY' src test; then
  echo "QUET HONG: co khoa rieng trong ma" &gt;&amp;2
  exit 1
fi
echo "QUET OK"
HET

cat &gt; ban-giao/ci/dong-goi.sh &lt;&lt;'HET'
#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
rm -rf dist
mkdir -p dist
ten="labflow-&#36;{BUILD_NUMBER:-local}.tgz"
tar -czf "dist/$ten" package.json src
echo "da dong goi dist/$ten"
HET

cat &gt; ban-giao/ci/deploy-gia.sh &lt;&lt;'HET'
#!/usr/bin/env bash
# Deploy GIA: chi in viec se lam.
set -euo pipefail
case "&#36;{DICH:?chua dat DICH}" in
  staging | production) echo "DEPLOY GIA labflow -&gt; $DICH" ;;
  *) echo "DICH khong hop le" &gt;&amp;2; exit 2 ;;
esac
HET

chmod +x ban-giao/ci/*.sh
(cd ban-giao &amp;&amp; npm install --package-lock-only --no-audit --no-fund &gt; /dev/null)
echo "da dung ban-giao/ voi $(find ban-giao/ci -name '*.sh' | wc -l | tr -d ' ') script trong ci/"</code></pre>
<div class="callout warn"><p><strong>Chạy lại script sẽ xoá cả <code>ban-giao/</code>; chép Jenkinsfile của bạn ra ngoài trước</strong>, ví dụ <code>cp ban-giao/Jenkinsfile Jenkinsfile.cua-toi</code>.</p></div>
<pre><code class="language-bash">chmod +x 00-dung.sh &amp;&amp; ./00-dung.sh ../labflow</code></pre>
<div class="out">da dung ban-giao/ voi 7 script trong ci/</div>
<p>Máy soạn đã chạy shellcheck trên script này và các script nó sinh ra:</p>
<div class="out">shellcheck: 00-dung.sh va 7 script trong ci/ khong co canh bao</div>
<p>Giờ lưu tệp "người cũ để lại" thành <code>ban-giao/Jenkinsfile</code>. Chuỗi <code>DEPLOY_TOKEN</code> là giả, chỉ để học.</p>
<pre><code class="language-text">pipeline {
  agent any
  environment {
    DEPLOY_TOKEN = 'mat-khau-gia-de-hoc'
    DICH = 'staging'
    CHAY_SMOKE = 'false'
  }
  triggers {
    pollSCM('* * * * *')
    cron('0 2 * * *')
  }
  stages {
    stage('Chuan bi') {
      steps {
        script {
          sh 'npm install'
          def m = (readFile('package.json') =~ /"version": "(.*)"/)
          env.PHIEN_BAN = m[0][1]
        }
      }
    }
    stage('Test') {
      steps {
        sh './ci/test-bao-cao.sh || true'
        junit allowEmptyResults: true, testResults: 'bao-cao/*.xml'
      }
    }
    stage('Smoke') {
      when {
        expression { env.CHAY_SMOKE }
      }
      steps {
        sh './ci/smoke.sh'
      }
    }
    stage('Dong goi') {
      steps {
        sh './ci/dong-goi.sh'
      }
    }
    stage('Deploy') {
      steps {
        sh './ci/deploy-gia.sh'
      }
    }
  }
  post {
    always {
      deleteDir()
    }
    success {
      archiveArtifacts artifacts: 'dist/*.tgz'
    }
  }
}</code></pre>
<p>(Tệp này không chạy trong bài trên Jenkins thật — máy soạn không có Jenkins. Hành vi của nó được mô phỏng ở mục sau.) Đọc từ trên xuống và ghi ra giấy mọi điều bạn nghi, trước khi chạy gì. Ai tìm được từ bảy chỗ trở lên bằng mắt là đang đọc rất tốt.</p>

<h3>Cho chạy thử: bộ chạy giả đóng vai Jenkins</h3>
<p>Bạn không cần dựng Jenkins để thấy bệnh. Tệp <code>01-chay-gia.mjs</code> đọc <em>chính</em> Jenkinsfile của bạn, chép thư mục sang một workspace (thư mục làm việc) tạm, rồi chạy <strong>thật</strong> từng lệnh <code>sh</code>. Phần còn lại là mô phỏng.</p>
<table><thead><tr><th>Giữ đúng quy tắc</th><th>Bỏ qua</th></tr></thead><tbody><tr><td>Stage lần lượt; hỏng thì bỏ stage sau; UNSTABLE vẫn đi tiếp</td><td>Agent, executor, checkout, plugin thật</td></tr><tr><td><code>when</code>: <code>branch</code> (so đúng chữ), <code>changeRequest</code>, <code>not</code>, <code>allOf</code>, <code>anyOf</code>, <code>triggeredBy</code>, <code>expression</code> đọc một biến</td><td>Groovy: trong khối <code>script</code> chỉ chạy lệnh <code>sh</code></td></tr><tr><td><code>junit</code>, <code>archiveArtifacts</code>, <code>deleteDir</code>, thứ tự <code>post</code></td><td><code>failFast</code> (các nhánh chạy lần lượt), <code>options</code> như timeout, <code>triggers</code></td></tr></tbody></table>
<pre><code class="language-javascript">// Chạy GIẢ một Jenkinsfile declarative: đọc tệp, chạy THẬT các lệnh sh trên bản sao thư mục.
// Dùng: node 01-chay-gia.mjs ban-giao
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import { docCay, ten, tim, tenStage } from './doc-jf.mjs';

const MUC = ['SUCCESS', 'UNSTABLE', 'FAILURE'];
const teHon = (a, b) =&gt; (MUC.indexOf(b) &gt; MUC.indexOf(a) ? b : a);
const chuoi = (cau) =&gt; cau.match(/'([^']*)'/)?.[1];
const bien = (khoi) =&gt; Object.fromEntries((khoi?.con ?? [])
  .map((c) =&gt; c.head.match(/^(&#92;w+)&#92;s*=&#92;s*'([^']*)'/)).filter(Boolean).map((m) =&gt; [m[1], m[2]]));

export const KICH_BAN = {
  lanhMain: { ten: 'push main, mã lành', nhanh: 'main' },
  hongMain: { ten: 'push main, 1 test hỏng', nhanh: 'main', hong: true },
  nhanhPhu: { ten: 'push feature/x, mã lành', nhanh: 'feature/x' },
  pr: { ten: 'pull request PR-7, mã lành', nhanh: 'PR-7', pr: true },
  lichDem: { ten: 'lịch hẹn ban đêm trên main', nhanh: 'main', lich: true },
  tatSmoke: { ten: 'push main, bỏ chọn CHAY_SMOKE', nhanh: 'main', thamSo: { CHAY_SMOKE: false } },
};

// Điều kiện when: các dòng cạnh nhau nghĩa là "tất cả"
function dung(nut, ct) {
  const t = ten(nut);
  if (t === 'allOf' || t === 'when') return nut.con.every((c) =&gt; dung(c, ct));
  if (t === 'anyOf') return nut.con.some((c) =&gt; dung(c, ct));
  if (t === 'not') return !nut.con.every((c) =&gt; dung(c, ct));
  if (t === 'branch') return ct.env.BRANCH_NAME === chuoi(nut.head);
  if (t === 'changeRequest') return Boolean(ct.kb.pr);
  if (t === 'triggeredBy') return Boolean(ct.kb.lich) &amp;&amp; chuoi(nut.head) === 'TimerTrigger';
  if (t === 'expression') {
    const [, loai, k] = nut.con[0].head.match(/^(params|env)&#92;.(&#92;w+)/) ?? [];
    if (!loai) throw new Error(&#96;mô phỏng không hiểu: &#36;{nut.con[0].head}&#96;);
    return Boolean(loai === 'params' ? ct.params[k] : ct.env[k]); // chuỗi "false" vẫn là ĐÚNG
  }
  throw new Error(&#96;mô phỏng không hiểu điều kiện: &#36;{t}&#96;);
}

function chayBuoc(nut, ct, env) {
  const co = (f) =&gt; fs.existsSync(path.join(ct.ws, f));
  switch (ten(nut)) {
    case 'sh': {
      const r = spawnSync('sh', ['-ec', chuoi(nut.head)], { cwd: ct.ws, env, encoding: 'utf8', timeout: 15000 });
      if (/DEPLOY GIA/.test(r.stdout)) ct.daDeploy = true;
      return r.status === 0 ? 'SUCCESS' : 'FAILURE';
    }
    case 'script':                                              // chỉ chạy các lệnh sh bên trong
      return chayKhoi(nut.con.filter((c) =&gt; ten(c) === 'sh'), ct, env);
    case 'junit': {
      if (!co('bao-cao/junit.xml')) return /allowEmptyResults:&#92;s*true/.test(nut.head) ? 'SUCCESS' : 'FAILURE';
      const xml = fs.readFileSync(path.join(ct.ws, 'bao-cao/junit.xml'), 'utf8');
      return xml.includes('&lt;failure') ? 'UNSTABLE' : 'SUCCESS';
    }
    case 'archiveArtifacts': {
      const goi = co('dist') &amp;&amp; fs.readdirSync(path.join(ct.ws, 'dist')).some((f) =&gt; f.endsWith('.tgz'));
      if (goi) ct.daLuu = true;
      return goi ? 'SUCCESS' : 'FAILURE';
    }
    case 'deleteDir':
      fs.rmSync(ct.ws, { recursive: true, force: true });
      fs.mkdirSync(ct.ws);
      return 'SUCCESS';
    case 'echo': return 'SUCCESS';
    default: throw new Error(&#96;mô phỏng không hiểu bước: &#36;{ten(nut)}&#96;);
  }
}

// Một bước FAILURE thì các bước sau trong cùng khối bị bỏ
const chayKhoi = (cacBuoc, ct, env) =&gt;
  cacBuoc.reduce((kq, b) =&gt; (kq === 'FAILURE' ? kq : teHon(kq, chayBuoc(b, ct, env))), 'SUCCESS');

const THU_TU = ['always', 'failure', 'success', 'unstable', 'cleanup'];
// nen: kết quả build đã có trước đó; điều kiện xét cái xấu hơn giữa nen và kq
function post(nut, kq, ct, env, nen = 'SUCCESS') {
  const khoi = tim(nut, 'post');
  for (const loai of THU_TU) {
    const k = khoi &amp;&amp; tim(khoi, loai);
    const xet = teHon(nen, kq);
    const hop = { failure: xet === 'FAILURE', success: xet === 'SUCCESS', unstable: xet === 'UNSTABLE' }[loai] ?? true;
    if (k &amp;&amp; hop) kq = teHon(kq, chayKhoi(k.con, ct, env));
  }
  return kq;
}

function chayStage(s, ct, envCha, nen) {
  const env = { ...envCha, ...bien(tim(s, 'environment')) };
  const khiNao = tim(s, 'when');
  if (khiNao &amp;&amp; !dung(khiNao, { ...ct, env })) { ct.dong.push(&#96;&#36;{tenStage(s)}: bỏ (when)&#96;); return 'SUCCESS'; }
  const song = tim(s, 'parallel');
  if (song)                                                     // chạy lần lượt, không mô phỏng failFast
    return song.con.reduce((kq, con) =&gt; teHon(kq, chayStage(con, ct, env, nen)), 'SUCCESS');
  let kq = chayKhoi(tim(s, 'steps').con, ct, env);
  kq = post(s, kq, ct, env, nen);                               // post của stage xét cả kết quả build
  ct.dong.push(&#96;&#36;{tenStage(s)}: &#36;{kq}&#96;);
  return kq;
}

export function chay(thuMuc, kb) {
  const p = tim(docCay(fs.readFileSync(path.join(thuMuc, 'Jenkinsfile'), 'utf8')), 'pipeline');
  const ws = fs.mkdtempSync(path.join(os.tmpdir(), 'jgc27-'));
  try {
    fs.cpSync(thuMuc, ws, { recursive: true });
    if (kb.hong) {
      const f = path.join(ws, 'src/dat-phong.mjs');
      fs.writeFileSync(f, fs.readFileSync(f, 'utf8').replace('b.tu &lt; a.den', 'b.tu &lt;= a.den'));
    }
    const params = {};
    for (const c of tim(p, 'parameters')?.con ?? []) {
      const m = c.head.match(/booleanParam&#92;(&#92;s*name:&#92;s*'(&#92;w+)',&#92;s*defaultValue:&#92;s*(true|false)/);
      if (m) params[m[1]] = m[2] === 'true';
    }
    Object.assign(params, kb.thamSo);
    const env = { ...process.env, PORT: '20431', BUILD_NUMBER: '7', BRANCH_NAME: kb.nhanh, ...bien(tim(p, 'environment')) };
    const ct = { ws, kb, params, dong: [], daDeploy: false, daLuu: false };
    const chanVang = tim(p, 'options')?.con.some((c) =&gt; ten(c) === 'skipStagesAfterUnstable');
    let kq = 'SUCCESS';
    for (const s of tim(p, 'stages').con) {
      if (kq === 'FAILURE' || (kq === 'UNSTABLE' &amp;&amp; chanVang)) { ct.dong.push(&#96;&#36;{tenStage(s) ?? '?'}: bỏ (đã hỏng)&#96;); continue; }
      kq = teHon(kq, chayStage(s, ct, env, kq));
    }
    kq = teHon(kq, post(p, kq, ct, env));
    return { kq, dong: ct.dong, daDeploy: ct.daDeploy, daLuu: ct.daLuu };
  } finally {
    fs.rmSync(ws, { recursive: true, force: true });
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/syntax/; lệnh sh chạy thật');
  for (const kb of Object.values(KICH_BAN).slice(0, 5)) {
    const r = chay(process.argv[2] ?? 'ban-giao', kb);
    console.log(&#96;&#92;n== &#36;{kb.ten}&#96;);
    console.log(&#96;   &#36;{r.dong.join(' | ')}&#96;);
    console.log(&#96;   build: &#36;{r.kq} | deploy: &#36;{r.daDeploy ? 'CÓ CHẠY' : 'không'} | gói lưu: &#36;{r.daLuu ? 'có' : 'KHÔNG'}&#96;);
  }
}</code></pre>
<p>Chạy <code>node 01-chay-gia.mjs ban-giao</code>. Nó dùng cổng 20431 trên <code>127.0.0.1</code> cho smoke test; cổng đó bận thì giải phóng trước. Output chạy trên máy soạn (macOS arm64, Node 26.8.1):</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/syntax/; lệnh sh chạy thật

== push main, mã lành
   Chuan bi: SUCCESS | Test: SUCCESS | Smoke: SUCCESS | Dong goi: SUCCESS | Deploy: SUCCESS
   build: FAILURE | deploy: CÓ CHẠY | gói lưu: KHÔNG

== push main, 1 test hỏng
   Chuan bi: SUCCESS | Test: UNSTABLE | Smoke: SUCCESS | Dong goi: SUCCESS | Deploy: SUCCESS
   build: UNSTABLE | deploy: CÓ CHẠY | gói lưu: KHÔNG

== push feature/x, mã lành
   Chuan bi: SUCCESS | Test: SUCCESS | Smoke: SUCCESS | Dong goi: SUCCESS | Deploy: SUCCESS
   build: FAILURE | deploy: CÓ CHẠY | gói lưu: KHÔNG

== pull request PR-7, mã lành
   Chuan bi: SUCCESS | Test: SUCCESS | Smoke: SUCCESS | Dong goi: SUCCESS | Deploy: SUCCESS
   build: FAILURE | deploy: CÓ CHẠY | gói lưu: KHÔNG

== lịch hẹn ban đêm trên main
   Chuan bi: SUCCESS | Test: SUCCESS | Smoke: SUCCESS | Dong goi: SUCCESS | Deploy: SUCCESS
   build: FAILURE | deploy: CÓ CHẠY | gói lưu: KHÔNG</div>
<p>Đọc ba điều.</p>
<ul><li><strong>Mã lành mà build đỏ, sau khi đã deploy.</strong> <code>always</code> chạy trước <code>success</code>. Nó xoá workspace, rồi <code>archiveArtifacts</code> không còn tệp nào để lưu nên làm build hỏng.</li><li><strong>Test hỏng mà vẫn deploy.</strong> <code>|| true</code> nuốt mã thoát. <code>junit</code> đọc báo cáo thấy test hỏng nên đánh UNSTABLE (chưa ổn, màu vàng). Vàng thì pipeline vẫn đi tiếp.</li><li><strong>Nhánh nào cũng deploy</strong>, kể cả pull request và lượt chạy ban đêm. Và <code>Smoke</code> vẫn chạy dù <code>CHAY_SMOKE = 'false'</code>: chuỗi <code>"false"</code> vẫn được tính là đúng.</li></ul>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Lệnh test</span><span class="lz-t">hỏng, mã 1</span><span class="lz-d">Nhưng "|| true" đổi thành mã 0.</span></div><div class="lz-step"><span class="lz-k">Bước sh</span><span class="lz-t">xanh</span><span class="lz-d">Jenkins chỉ thấy mã 0.</span></div><div class="lz-step"><span class="lz-k">junit</span><span class="lz-t">build thành vàng</span><span class="lz-d">Đọc XML, thấy một test hỏng.</span></div><div class="lz-step"><span class="lz-k">Deploy</span><span class="lz-t">vẫn chạy</span><span class="lz-d">Không có gì chặn: mã hỏng đi tới môi trường.</span></div></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "build không đỏ thì deploy là an toàn".</strong> UNSTABLE không phải "gần như xanh" và cũng không tự chặn gì. Mặc định các stage sau vẫn chạy. Cách tránh: để lệnh test làm build đỏ; nếu đội cố ý muốn màu vàng thì thêm <code>skipStagesAfterUnstable()</code> vào <code>options</code>, và đừng bao giờ dùng <code>|| true</code> để lấy màu vàng.</p></div>
<p>Một lưu ý trung thực. Bộ mô phỏng không chạy Groovy. Trên Jenkins thật, đoạn <code>script</code> còn đi qua sandbox (hộp cát giới hạn lời gọi), nên bạn có thể gặp thêm lỗi mà ở đây không thấy.</p>

<h3>Rubric: bộ chấm 10 điểm</h3>
<p>Rubric (bảng tiêu chí chấm điểm) ở đây là một chương trình, nên không tự chấm nương tay được.</p>
<table><thead><tr><th>#</th><th>Tiêu chí</th><th>Điểm</th><th>Bộ chấm kiểm bằng cách</th><th>Ôn ở</th></tr></thead><tbody><tr><td>1</td><td>Test hỏng ⇒ đỏ, không deploy</td><td>2</td><td>Chạy giả với một dòng mã bị làm hỏng</td><td>2.5</td></tr><tr><td>2</td><td>Mã lành ⇒ xanh, gói được lưu</td><td>1</td><td>Chạy giả trên <code>main</code></td><td>2.5</td></tr><tr><td>3</td><td>Điều kiện deploy và smoke</td><td>1</td><td>Chạy giả: nhánh phụ, PR, lịch đêm, bỏ chọn smoke</td><td>2.2, 2.4</td></tr><tr><td>4</td><td>Ba việc kiểm song song</td><td>1</td><td>Tìm ba script trong khối <code>parallel</code></td><td>2.3</td></tr><tr><td>5</td><td><code>junit</code> đúng chỗ</td><td>1</td><td>Đọc <code>post always</code> của stage <code>Test</code></td><td>2.5</td></tr><tr><td>6</td><td><code>npm ci</code>, không <code>script</code></td><td>1</td><td>Đọc cây Jenkinsfile</td><td>2.1, 2.6</td></tr><tr><td>7</td><td>Ba <code>options</code></td><td>1</td><td>Đọc khối <code>options</code></td><td>2.2</td></tr><tr><td>8</td><td>Trigger đúng</td><td>1</td><td>Đọc khối <code>triggers</code></td><td>2.4</td></tr><tr><td>9</td><td>Label và bí mật</td><td>1</td><td>Dò chữ</td><td>2.1, 2.2</td></tr></tbody></table>
<p>Lưu thành <code>jgc-lab/b27/02-cham.mjs</code>:</p>
<pre><code class="language-javascript">// Chấm Jenkinsfile của lab 2, thang 10. Dùng: node 02-cham.mjs ban-giao
import fs from 'node:fs';
import path from 'node:path';
import { docCay, ten, tim, tenStage } from './doc-jf.mjs';
import { chay, KICH_BAN } from './01-chay-gia.mjs';

const thuMuc = process.argv[2] ?? 'ban-giao';
const chu = fs.readFileSync(path.join(thuMuc, 'Jenkinsfile'), 'utf8');
const p = tim(docCay(chu), 'pipeline');
const moiNut = (n) =&gt; [n, ...(n.con ?? []).flatMap(moiNut)];
const nut = moiNut(p);
const dau = (khoi) =&gt; (khoi ? moiNut(khoi).map((n) =&gt; n.head).join('&#92;n') : '');
const kq = Object.fromEntries(Object.entries(KICH_BAN).map(([k, kb]) =&gt; [k, chay(thuMuc, kb)]));

const song = nut.filter((n) =&gt; ten(n) === 'parallel').map(dau).join('&#92;n');
const stageTest = nut.find((n) =&gt; ten(n) === 'stage' &amp;&amp; tenStage(n) === 'Test');
const junitSau = dau(stageTest &amp;&amp; tim(tim(stageTest, 'post') ?? { con: [] }, 'always'));
const trigger = dau(tim(p, 'triggers'));
const tuyChon = dau(tim(p, 'options'));

const TIEU_CHI = [
  [2, 'Test hỏng ⇒ build đỏ, không deploy', kq.hongMain.kq === 'FAILURE' &amp;&amp; !kq.hongMain.daDeploy],
  [1, 'Mã lành trên main ⇒ xanh và gói được lưu', kq.lanhMain.kq === 'SUCCESS' &amp;&amp; kq.lanhMain.daLuu],
  [1, 'Deploy chỉ trên main (không PR, không lịch đêm); bỏ chọn smoke thì bỏ', kq.lanhMain.daDeploy &amp;&amp; !kq.nhanhPhu.daDeploy
    &amp;&amp; !kq.pr.daDeploy &amp;&amp; !kq.lichDem.daDeploy &amp;&amp; kq.tatSmoke.dong.includes('Smoke: bỏ (when)')],
  [1, 'Lint, Test, Quet nằm trong parallel', ['lint.sh', 'test-bao-cao.sh', 'quet.sh'].every((s) =&gt; song.includes(s))],
  [1, 'junit ở post always của stage Test, không cho rỗng', junitSau.includes('junit') &amp;&amp; !chu.includes('allowEmptyResults')],
  [1, 'Cài bằng npm ci, không còn khối script', chu.includes("'npm ci'") &amp;&amp; !nut.some((n) =&gt; ten(n) === 'script')],
  [1, 'Có timeout, disableConcurrentBuilds, buildDiscarder', ['timeout', 'disableConcurrentBuilds', 'buildDiscarder'].every((s) =&gt; tuyChon.includes(s))],
  [1, 'Lịch dùng H, không hỏi kho mỗi phút', /cron&#92;(.*'H[ (/]/.test(trigger) &amp;&amp; !/pollSCM&#92;('&#92;*/.test(trigger)],
  [1, 'Agent có label linux, không viết bí mật trong tệp', /agent&#92;s*&#92;{&#92;s*label&#92;s+'linux'/.test(chu) &amp;&amp; !/(TOKEN|PASSWORD|SECRET)&#92;w*&#92;s*=&#92;s*['"]/.test(chu)],
];

console.log(&#96;Chấm &#36;{thuMuc}/Jenkinsfile&#96;);
let tong = 0;
TIEU_CHI.forEach(([diem, mo, dat], i) =&gt; {
  if (dat) tong += diem;
  console.log(&#96;&#36;{dat ? 'ĐẠT ' : 'CHƯA'} &#36;{i + 1}. (&#36;{diem}đ) &#36;{mo}&#96;);
});
console.log(&#96;Tổng: &#36;{tong}/10&#96;);</code></pre>
<p>Chạy <code>node 02-cham.mjs ban-giao</code>. Điểm của bản bàn giao nguyên trạng:</p>
<div class="out">Chấm ban-giao/Jenkinsfile
CHƯA 1. (2đ) Test hỏng ⇒ build đỏ, không deploy
CHƯA 2. (1đ) Mã lành trên main ⇒ xanh và gói được lưu
CHƯA 3. (1đ) Deploy chỉ trên main (không PR, không lịch đêm); bỏ chọn smoke thì bỏ
CHƯA 4. (1đ) Lint, Test, Quet nằm trong parallel
CHƯA 5. (1đ) junit ở post always của stage Test, không cho rỗng
CHƯA 6. (1đ) Cài bằng npm ci, không còn khối script
CHƯA 7. (1đ) Có timeout, disableConcurrentBuilds, buildDiscarder
CHƯA 8. (1đ) Lịch dùng H, không hỏi kho mỗi phút
CHƯA 9. (1đ) Agent có label linux, không viết bí mật trong tệp
Tổng: 0/10</div>
<p>Giới hạn của bộ chấm, bạn nên biết rõ. Tiêu chí 4 đến 9 chỉ đọc chữ và cấu trúc, không hiểu Groovy. Nó chỉ làm hỏng <em>một</em> dòng mã. Nó không thử trường hợp bấm Build Now trên <code>main</code>. Nó không chạy Jenkins. 10/10 nghĩa là "qua chín phép kiểm này", không phải "pipeline hoàn hảo". Linter (bộ soát cú pháp) thật của Jenkins ở bài 2.1 vẫn cần gọi.</p>

<h3>Sửa một dòng chưa đủ</h3>
<p>Phản xạ đầu tiên là xoá <code>|| true</code> rồi coi như xong. Máy soạn đã thử đúng một thay đổi đó:</p>
<div class="out">Chấm thu/Jenkinsfile
ĐẠT  1. (2đ) Test hỏng ⇒ build đỏ, không deploy
CHƯA 2. (1đ) Mã lành trên main ⇒ xanh và gói được lưu
CHƯA 3. (1đ) Deploy chỉ trên main (không PR, không lịch đêm); bỏ chọn smoke thì bỏ
CHƯA 4. (1đ) Lint, Test, Quet nằm trong parallel
CHƯA 5. (1đ) junit ở post always của stage Test, không cho rỗng
CHƯA 6. (1đ) Cài bằng npm ci, không còn khối script
CHƯA 7. (1đ) Có timeout, disableConcurrentBuilds, buildDiscarder
CHƯA 8. (1đ) Lịch dùng H, không hỏi kho mỗi phút
CHƯA 9. (1đ) Agent có label linux, không viết bí mật trong tệp
Tổng: 2/10</div>
<p>Chỉ được 2 điểm. Một lỗi nổi bật thường che những lỗi im lặng: deploy từ pull request, gói không được lưu, lịch hỏi kho mỗi phút. Sửa theo từng tiêu chí, chấm lại sau mỗi lần sửa.</p>

<h3>Gợi ý ba bậc: đọc từng bậc một</h3>
<p>Tự làm ít nhất 20 phút rồi mới đọc bậc 1. Xong mỗi bậc thì quay lại thử.</p>
<p><strong>Bậc 1 — hướng nghĩ</strong></p>
<ul><li>Với mỗi stage, hỏi: "lượt chạy nào <em>không</em> được vào đây?".</li><li>Với mỗi dòng trong <code>post</code>, hỏi: "lúc dòng này chạy, tệp nó cần còn không?".</li><li>Kể ra mọi thứ có thể bấm nút chạy pipeline này, kể cả đồng hồ.</li></ul>
<p><strong>Bậc 2 — chỗ cần nhìn</strong></p>
<ul><li><code>junit</code> đặt sau <code>sh</code> trong <code>steps</code> sẽ không được gọi khi <code>sh</code> hỏng.</li><li>Dọn dẹp có điều kiện riêng, chạy sau cùng.</li><li><code>CHAY_SMOKE</code> phải là tham số kiểu đúng/sai, không phải chuỗi.</li><li>Khối <code>script</code> chỉ làm hai việc: cài phụ thuộc và đọc phiên bản. Phiên bản đó có ai dùng không?</li><li>Lịch đêm chạy trên <code>main</code>, nên <code>branch 'main'</code> một mình chưa đủ chặn.</li></ul>
<p><strong>Bậc 3 — gần lời giải</strong></p>
<ul><li>Trong <code>when</code> của stage deploy, viết mỗi điều kiện một dòng: <code>branch 'main'</code>, rồi <code>not { triggeredBy 'TimerTrigger' }</code>.</li><li>Ba nhánh <code>parallel</code> không khai agent riêng thì dùng chung workspace (bài 2.3); chúng không được ghi cùng một chỗ.</li><li><code>archiveArtifacts</code> đặt trong <code>steps</code> ngay sau lệnh đóng gói; <code>deleteDir()</code> đặt trong <code>cleanup</code>.</li><li><code>cron(env.BRANCH_NAME == 'main' ? 'H 2 * * 1-5' : '')</code> như bài 2.4.</li></ul>

<h3>Đưa lên Jenkins thật của bạn</h3>
<p>Bộ chấm xanh mới là nửa đường. Đưa Jenkinsfile và các script vào repo <code>labflow</code> trên một nhánh riêng, dùng job Multibranch <code>labflow-nhanh</code> đã tạo ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-4-freestyle-vs-pipeline">bài 1.4</a>. Đứng trong <code>jgc-lab/labflow</code>, cây Git đang sạch:</p>
<pre><code class="language-bash">git switch -c moc-2
cp ../b27/ban-giao/Jenkinsfile Jenkinsfile
cp ../b27/ban-giao/package-lock.json .
cp ../b27/ban-giao/ci/*.sh ci/
git add Jenkinsfile package-lock.json ci
git update-index --chmod=+x ci/*.sh
git commit -m "moc 2: Jenkinsfile LabFlow"
git push -u origin moc-2

<span class="tok-comment"># nhánh cố tình hỏng, không bao giờ gộp</span>
git switch -c moc-2-thu-do
node -e 'const fs=require("node:fs");const f="src/dat-phong.mjs";fs.writeFileSync(f,fs.readFileSync(f,"utf8").replace("b.tu &lt; a.den","b.tu &lt;= a.den"))'
git commit -am "co tinh lam hong de thu"
git push -u origin moc-2-thu-do
git switch moc-2</code></pre>
<p>Trước khi push, gọi linter HTTP như ở bài 2.1 và kiểm plugin JUnit đã cài (Manage Jenkins → Plugins, bài 2.5). Sau đó mở job Multibranch và bấm <em>Scan Multibranch Pipeline Now</em> (quét nhánh ngay).</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Jenkins và không đẩy lên dịch vụ ngoài) — trên máy bạn, cần thấy:</strong> linter báo hợp lệ; nhánh <code>moc-2</code> build xanh, ba stage Lint, Test, Quet nằm cạnh nhau trên giao diện, trang build có kết quả test và artifact <code>labflow-N.tgz</code>, stage Deploy staging bị bỏ qua vì không phải <code>main</code>; nhánh <code>moc-2-thu-do</code> đỏ ở stage Test, trang kết quả test nêu đúng tên test hỏng, Smoke, đóng gói và deploy không chạy. <strong>Đạt khi:</strong> bạn ghi được số build của lượt xanh và lượt đỏ vào <code>docs/pipeline-jenkins.md</code>.</p></div>
<p>Nếu… thì sao: nhánh có test đỏ mà build đứng mãi ở hàng đợi? Đó không phải lỗi của test. Đọc lý do chờ: thường là không có máy mang nhãn <code>linux</code> hoặc hết executor (suất chạy), xem <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-2-controller-agent">bài 1.2</a>.</p>

<h3>Góc kẻ xấu: pipeline này cho người lạ làm được gì</h3>
<p>Với bản bàn giao, một pull request từ người lạ đi qua cả stage Deploy. Với bản đã sửa, <code>when</code> bỏ stage đó. Nhưng <code>when</code> nằm trong chính Jenkinsfile, mà người gửi pull request có thể đề nghị sửa tệp đó. Vì vậy <code>when</code> chỉ chống chạy <em>nhầm</em>. Chống người <em>cố ý</em> phải đặt ở ngoài tệp: luật tin cậy pull request của nguồn nhánh (bài 2.4), quyền đẩy vào <code>main</code>, và credential production không cấp cho job build pull request (chương 4).</p>
<div class="callout danger"><p><strong>Bật luật tin cậy chưa phải là an toàn.</strong> Với PR không được tin, Jenkinsfile lấy từ nhánh đích nhưng script nó gọi vẫn là của PR, nên job build PR không được có bí mật, và nên chạy trên agent cách ly. Ở lab này, một PR chỉ cần sửa <code>ci/lint.sh</code> hoặc một tệp trong <code>test/</code> là lệnh của người đó chạy trên agent, dù Jenkinsfile không đổi một chữ (bài 2.4).</p></div>
<p>Còn <code>DEPLOY_TOKEN = '…'</code>: ai đọc được repo là đọc được nó, và xoá dòng thì nó vẫn nằm trong lịch sử Git. Nếu là giá trị thật, việc đầu tiên là đổi nó. Sự cố Codecov năm 2021 là một lời nhắc vì sao bí mật trong CI đáng giá: script tải lên của họ bị sửa để gửi biến môi trường của CI ra ngoài, và khách hàng phải đổi các bí mật đó.</p>

<h3>Với cuongthai.com thì sao</h3>
<p>cuongthai.com đang deploy bằng một script chạy tay (<code>deploy-nha.sh</code>), còn GitHub Actions không tự deploy khi push. Đó là quyết định có lý do: ngày 03/07 và 06/07/2026, hai quy trình deploy tự chạy đã đua nhau. Một người, một VPS (máy chủ ảo), một đường deploy thì script tay vẫn đủ. Jenkinsfile kiểu này đáng làm khi nhiều người cùng gộp mã, cần mỗi nhánh được kiểm như nhau, và cần lưu lại ai deploy bản nào. Hai thứ lab này dạy áp dụng được ngay dù không có Jenkins: test hỏng phải dừng đường deploy, và hai lượt deploy không được chạy chồng.</p>

<h3>Ở công ty làm thế nào</h3>
<ul><li>Jenkinsfile nằm trong repo, sửa qua pull request, có người review (đọc soát) như mã.</li><li>Logic nằm trong <code>ci/*.sh</code> để chạy được ở máy mình; Jenkinsfile chỉ nối các bước.</li><li>Trước khi nộp thay đổi pipeline, người sửa thường kèm link một lượt đỏ và một lượt xanh để chứng minh.</li><li>Việc hay giao cho intern (thực tập sinh): "sửa pipeline đỏ", "thêm stage quét", "chuyển job freestyle (job cấu hình bằng giao diện) sang Jenkinsfile". Đừng tự đổi job dùng chung khi chưa hỏi.</li></ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) "Test hỏng mà pipeline vẫn deploy, em tìm lỗi thế nào?"</strong></p>
<p><em>Trả lời mẫu:</em> tìm mã thoát bị nuốt (<code>|| true</code>, thiếu <code>set -e</code>), xem kết quả build là FAILURE hay UNSTABLE, rồi xem stage deploy có điều kiện gì. <em>Đào sâu:</em> "vì sao vàng vẫn deploy?" Vì mặc định UNSTABLE không dừng pipeline. <em>Lỗi hay gặp:</em> "Jenkins đọc log thấy lỗi thì tự dừng".</p>
<p><strong>2. (Intern/fresher) "<code>post</code> có <code>always</code> và <code>cleanup</code>, khác gì khi cả hai đều luôn chạy?"</strong></p>
<p><em>Trả lời mẫu:</em> <code>always</code> chạy đầu tiên, <code>cleanup</code> chạy sau mọi điều kiện khác. Đọc báo cáo ở <code>always</code>, xoá ở <code>cleanup</code>. <em>Đào sâu:</em> "vì sao không xoá trong <code>always</code>?" Vì các điều kiện sau có thể còn cần tệp. <em>Lỗi hay gặp:</em> nghĩ thứ tự chạy là thứ tự viết trong tệp.</p>
<p><strong>3. (1–2 năm) "Em tăng tốc pipeline bằng <code>parallel</code>, cần kiểm gì?"</strong></p>
<p><em>Trả lời mẫu:</em> các việc không cần kết quả của nhau, không ghi cùng tệp hay cùng cổng, và có đủ executor nếu mỗi nhánh xin agent riêng. Đo thời gian trước và sau. <em>Đào sâu:</em> "bật <code>failFast</code> không?" Tuỳ: pull request thì trả máy sớm, build đêm thì muốn thấy mọi chỗ hỏng. <em>Lỗi hay gặp:</em> "song song thì luôn nhanh gấp ba".</p>
<p><strong>4. (3+ năm) "Làm sao ngăn một nhánh tự sửa Jenkinsfile để deploy production?"</strong></p>
<p><em>Trả lời mẫu:</em> không trông vào <code>when</code>; bảo vệ nhánh, giới hạn ai được đẩy tag, đặt credential production ở folder hoặc job riêng, và đặt bước duyệt ngoài tầm sửa của nhánh: job deploy riêng, Jenkinsfile của nó ở nhánh hoặc repo được bảo vệ, chỉ nhóm được phép chạy. <code>input</code> (bước chờ người bấm duyệt) viết trong Jenkinsfile của nhánh không phải hàng rào, vì nhánh sửa tệp đó thì xoá được luôn. <em>Đào sâu:</em> "pull request từ fork (bản sao repo của người khác) thì sao?" Luật tin cậy của nguồn nhánh quyết định Jenkinsfile của ai được dùng. Với PR không được tin, Jenkinsfile lấy từ nhánh đích nhưng script nó gọi vẫn là của PR, nên job build PR không được có bí mật, và nên chạy trên agent cách ly. <em>Lỗi hay gặp:</em> coi điều kiện nhánh là phân quyền.</p>

<h3>🛠 Mốc dự án 2: Jenkinsfile test và build cho đề tài của bạn</h3>
<p>Ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-8-bat-dau-tai-day">bài 0.8</a> bạn đã chọn đề tài cho dự án xuyên suốt. LabFlow ở trên là bài mẫu; giờ làm cho <em>đề tài của bạn</em>. Mốc này chỉ cần test và build; deploy thật để chương 8 và 9.</p>
<table><thead><tr><th>Đề tài</th><th>Ba việc song song gợi ý</th><th>Artifact</th></tr></thead><tbody><tr><td>LabFlow API</td><td>Lint, test có báo cáo JUnit, quét giả</td><td>Gói <code>dist/*.tgz</code></td></tr><tr><td>API đồ án SDN302</td><td>Lint, kiểm kiểu (typecheck), test</td><td>Thư mục build đã nén</td></tr><tr><td>Spring Boot</td><td>Test (Maven/Gradle ghi sẵn XML kiểu JUnit), kiểm định dạng, quét. Agent của lab 0.1 chỉ được chuẩn bị Git, curl, Node 22 (Java để chạy agent), không cài thêm Maven hay Gradle: dùng <code>./mvnw</code> hoặc <code>./gradlew</code> trong repo (cần JDK đúng bản trên agent), hoặc cài thêm công cụ vào ảnh agent; agent Docker học ở chương 3</td><td>Tệp <code>.jar</code></td></tr><tr><td>Web Next.js</td><td>Lint, typecheck, test</td><td>Bản build đã nén</td></tr><tr><td>React Native (MMA301)</td><td>Lint, typecheck, test</td><td>Báo cáo test; chưa build ứng dụng ở mốc này</td></tr><tr><td>Đề tài tự chọn</td><td>Ba phép kiểm chỉ đọc, độc lập</td><td>Thứ bạn sẽ đem đi chạy</td></tr></tbody></table>
<p><strong>Đầu ra nộp:</strong></p>
<ol><li><code>Jenkinsfile</code> trên nhánh <code>moc-2</code> của repo đề tài.</li><li><code>docs/pipeline-jenkins.md</code>: bảng stage (làm gì, khi nào bỏ qua), cái gì bấm nút chạy, số build của một lượt xanh và một lượt đỏ.</li><li>Một đoạn "chỗ tôi cố ý không làm", ví dụ chưa deploy, chưa quét thật.</li></ol>
<p>Bộ chấm ở trên gắn với tên tệp của LabFlow. Đề tài khác thì tự chấm bằng chín tiêu chí trong bảng.</p>
<div class="callout ok"><p><strong>Đạt khi:</strong> linter của Jenkins báo hợp lệ; một test cố tình hỏng làm build đỏ và tên test hiện trên trang build; lượt xanh có artifact tải được; pull request hoặc nhánh khác <code>main</code> không vào stage deploy (nếu bạn có đặt stage deploy giả); tệp không chứa giá trị bí mật nào.</p></div>
<p>Muốn đăng ký lại hoặc đổi đề tài dự án cuối khoá thì ghi vào đầu <code>docs/pipeline-jenkins.md</code> kèm lý do.</p>

<h3>🚀 Thử thách thêm</h3>
<ul><li>Hai nhánh của job Multibranch cùng chạy Smoke trên một agent có thể đụng cổng, vì <code>disableConcurrentBuilds</code> chỉ tính trong một job con (bài 2.2). Hãy chọn một cách chặn và viết vì sao.</li><li>Thêm <code>matrix</code> ba múi giờ cho test như bài 2.3, đếm xem cần mấy executor.</li><li>Thêm stage deploy production chỉ chạy với tag phiên bản và tham số chọn nơi deploy, rồi thêm kịch bản tương ứng vào <code>KICH_BAN</code> (bạn phải dạy bộ mô phỏng điều kiện <code>tag</code>).</li><li>Bộ chấm bị lừa được không? Tìm một Jenkinsfile sai mà vẫn 10/10, rồi viết thêm tiêu chí bắt nó.</li></ul>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Đây là một lời giải, không phải lời giải duy nhất. Muốn chạy thử thì cất bản của bạn sang tệp khác (<code>cp ban-giao/Jenkinsfile Jenkinsfile.cua-toi</code>), rồi lưu lời giải vào <code>ban-giao/Jenkinsfile</code>.</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  options {
    timeout(time: 15, unit: 'MINUTES')
    disableConcurrentBuilds()
    buildDiscarder(logRotator(numToKeepStr: '20', artifactNumToKeepStr: '5'))
  }
  parameters {
    booleanParam(name: 'CHAY_SMOKE', defaultValue: true, description: 'Chay smoke test')
  }
  triggers {
    cron(env.BRANCH_NAME == 'main' ? 'H 2 * * 1-5' : '')
    pollSCM('')
  }
  stages {
    stage('Install') {
      steps {
        sh 'npm ci'
      }
    }
    stage('Kiem tra') {
      parallel {
        stage('Lint') {
          steps {
            sh './ci/lint.sh'
          }
        }
        stage('Test') {
          steps {
            sh './ci/test-bao-cao.sh'
          }
          post {
            always {
              junit 'bao-cao/*.xml'
            }
          }
        }
        stage('Quet') {
          steps {
            sh './ci/quet.sh'
          }
        }
      }
    }
    stage('Smoke') {
      when {
        expression { params.CHAY_SMOKE }
      }
      environment {
        PORT = '20432'
      }
      steps {
        sh './ci/smoke.sh'
      }
    }
    stage('Dong goi') {
      steps {
        sh './ci/dong-goi.sh'
        archiveArtifacts artifacts: 'dist/*.tgz', fingerprint: true
      }
    }
    stage('Deploy staging') {
      when {
        branch 'main'
        not { triggeredBy 'TimerTrigger' }
      }
      environment {
        DICH = 'staging'
      }
      steps {
        sh './ci/deploy-gia.sh'
      }
    }
  }
  post {
    failure {
      echo 'Do: mo Console Output, tim dong loi DAU TIEN'
    }
    cleanup {
      deleteDir()
    }
  }
}</code></pre>
<p>(Không chạy trên Jenkins thật trong bài.) Vài lựa chọn đáng giải thích:</p>
<ul><li>Một agent khai ở đầu, ba nhánh dùng chung workspace. Nhờ vậy không phải chuyển tệp giữa các máy và không có chuyện pipeline tự chờ executor của chính nó.</li><li>Lịch đêm vẫn cài, kiểm, smoke và đóng gói như thường; riêng deploy bị loại. Không loại thì mỗi đêm staging bị deploy lại dù không ai đổi gì.</li><li>Không bật <code>failFast</code>: một lượt cho biết kết quả của cả ba phép kiểm.</li><li>Khối đọc phiên bản bị bỏ hẳn vì không bước nào dùng <code>PHIEN_BAN</code>. Tên gói đã mang số build.</li><li>Bỏ lịch hỏi mỗi phút, giữ <code>pollSCM('')</code> để <code>notifyCommit</code> giục được: nó không tự hỏi theo giờ, mà <code>notifyCommit</code> chỉ giục job đã bật Poll SCM (bài 2.4). Ở dự án thật, webhook (lời gọi báo sự kiện) lo việc báo có mã mới; trong lab, GitLab.com không gọi được vào máy bạn nên bạn quét tay hoặc tự gọi <code>notifyCommit</code> từ máy mình.</li></ul>
<p>Chạy giả bản lời giải trên máy soạn:</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/syntax/; lệnh sh chạy thật

== push main, mã lành
   Install: SUCCESS | Lint: SUCCESS | Test: SUCCESS | Quet: SUCCESS | Smoke: SUCCESS | Dong goi: SUCCESS | Deploy staging: SUCCESS
   build: SUCCESS | deploy: CÓ CHẠY | gói lưu: có

== push main, 1 test hỏng
   Install: SUCCESS | Lint: SUCCESS | Test: FAILURE | Quet: SUCCESS | Smoke: bỏ (đã hỏng) | Dong goi: bỏ (đã hỏng) | Deploy staging: bỏ (đã hỏng)
   build: FAILURE | deploy: không | gói lưu: KHÔNG

== push feature/x, mã lành
   Install: SUCCESS | Lint: SUCCESS | Test: SUCCESS | Quet: SUCCESS | Smoke: SUCCESS | Dong goi: SUCCESS | Deploy staging: bỏ (when)
   build: SUCCESS | deploy: không | gói lưu: có

== pull request PR-7, mã lành
   Install: SUCCESS | Lint: SUCCESS | Test: SUCCESS | Quet: SUCCESS | Smoke: SUCCESS | Dong goi: SUCCESS | Deploy staging: bỏ (when)
   build: SUCCESS | deploy: không | gói lưu: có

== lịch hẹn ban đêm trên main
   Install: SUCCESS | Lint: SUCCESS | Test: SUCCESS | Quet: SUCCESS | Smoke: SUCCESS | Dong goi: SUCCESS | Deploy staging: bỏ (when)
   build: SUCCESS | deploy: không | gói lưu: có</div>
<p>Và bộ chấm:</p>
<div class="out">Chấm da-sua/Jenkinsfile
ĐẠT  1. (2đ) Test hỏng ⇒ build đỏ, không deploy
ĐẠT  2. (1đ) Mã lành trên main ⇒ xanh và gói được lưu
ĐẠT  3. (1đ) Deploy chỉ trên main (không PR, không lịch đêm); bỏ chọn smoke thì bỏ
ĐẠT  4. (1đ) Lint, Test, Quet nằm trong parallel
ĐẠT  5. (1đ) junit ở post always của stage Test, không cho rỗng
ĐẠT  6. (1đ) Cài bằng npm ci, không còn khối script
ĐẠT  7. (1đ) Có timeout, disableConcurrentBuilds, buildDiscarder
ĐẠT  8. (1đ) Lịch dùng H, không hỏi kho mỗi phút
ĐẠT  9. (1đ) Agent có label linux, không viết bí mật trong tệp
Tổng: 10/10</div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol><li>Dựng thư mục thử chứa đúng lời giải. Trước hết giữ bản của bạn sang tệp khác, rồi lưu lời giải ở mục trên vào <code>ban-giao/Jenkinsfile</code>, sau đó mới chép. Đứng trong <code>jgc-lab/b27</code>:
<pre><code class="language-bash">cp ban-giao/Jenkinsfile Jenkinsfile.cua-toi   <span class="tok-comment"># làm TRƯỚC khi dán lời giải</span>
<span class="tok-comment"># đã cất và dán ở mục trên rồi thì BỎ dòng cp này, kẻo ghi đè bản của bạn</span>
<span class="tok-comment"># dán lời giải vào ban-giao/Jenkinsfile, lưu, rồi:</span>
rm -rf thu
cp -R ban-giao thu
node 02-cham.mjs thu                          <span class="tok-comment"># phải ra Tổng: 10/10</span></code></pre>
Đoán: thêm <code>|| true</code> sau lệnh test thì mất tiêu chí nào? Sửa rồi chạy <code>node 02-cham.mjs thu</code>.</li><li>Trả lại (<code>cp ban-giao/Jenkinsfile thu/Jenkinsfile</code>), rồi xoá dòng <code>not { triggeredBy 'TimerTrigger' }</code>. Đoán điểm trước khi chấm.</li><li>Trả lại, rồi dời <code>junit</code> từ <code>post</code> vào <code>steps</code> ngay sau <code>sh</code>. Chấm, và giải thích vì sao tiêu chí 1 vẫn đạt mà bạn vẫn mất thứ quan trọng.</li><li>Viết ba câu cho mentor: bản bàn giao nguy hiểm nhất ở đâu, bạn sửa gì, còn gì chưa làm.</li></ol><p><strong>Đạt khi:</strong> bước 1 ra <code>Tổng: 8/10</code> (mất tiêu chí 1), bước 2 ra <code>Tổng: 9/10</code> (mất tiêu chí 3), bước 3 mất tiêu chí 5 vì test hỏng thì báo cáo không còn được đọc.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid"><div class="kv"><span class="k">Rubric (bảng tiêu chí chấm)</span><span class="v">Danh sách tiêu chí kèm điểm; ở đây là một chương trình.</span></div><div class="kv"><span class="k">Exit code (mã thoát)</span><span class="v">Số lệnh trả về; khác 0 là hỏng.</span></div><div class="kv"><span class="k">UNSTABLE (chưa ổn)</span><span class="v">Kết quả màu vàng, mặc định không chặn các stage sau.</span></div><div class="kv"><span class="k">Artifact (tệp kết quả giữ lại)</span><span class="v">Tệp được lưu cùng lượt build để tải về.</span></div><div class="kv"><span class="k">Workspace (thư mục làm việc)</span><span class="v">Nơi mã được lấy về và lệnh chạy trên agent.</span></div><div class="kv"><span class="k">TimerTrigger (kích bởi lịch hẹn)</span><span class="v">Nguyên nhân của lượt build do cron gây ra.</span></div><div class="kv"><span class="k">Simulation (mô phỏng)</span><span class="v">Chương trình giữ vài quy tắc của công cụ thật, không phải công cụ thật.</span></div></div>

<h3>📌 Tóm tắt</h3>
<ul><li>Tên stage đẹp không chứng minh gì; hãy đưa cho pipeline một test hỏng, một pull request và một lượt chạy theo lịch.</li><li>Test hỏng phải làm build đỏ; màu vàng mặc định vẫn đi tới deploy.</li><li><code>post</code> chạy theo thứ tự cố định, nên đọc bằng chứng trước và dọn ở <code>cleanup</code>.</li><li><code>branch 'main'</code> một mình không loại được lượt chạy đêm trên <code>main</code>.</li><li><code>when</code> chống chạy nhầm, không thay được phân quyền.</li><li>Sửa một lỗi nổi bật chưa đủ; chấm lại theo toàn bộ tiêu chí.</li></ul>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/syntax/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline Syntax</span><span class="lc-sub">when, parallel, triggers, options và thứ tự điều kiện của post.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/pipeline/steps/junit/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Jenkins — junit step</span><span class="lc-sub">Báo cáo test đổi kết quả build thế nào.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/pipeline/steps/core/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Jenkins — core steps</span><span class="lc-sub">archiveArtifacts và các tuỳ chọn.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/development/" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline Development Tools</span><span class="lc-sub">Linter và Replay.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">🔓</span>
  <span class="lc-body"><span class="lc-title">Codecov — security update</span><span class="lc-sub">Thông báo chính thức về sự cố uploader năm 2021.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.8 — Chapter 2 quiz|||2.8 — Kiểm tra Chương 2",
      slug: "jgc-2-8-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống về khung Jenkinsfile, when và retry, parallel chung workspace, pull request từ fork, thứ tự post, sandbox và chặn deploy khi test hỏng.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Quiz 2.8 · Declarative Jenkinsfile</span>
<h2>Read a Jenkinsfile and say what it will do before anyone presses Build</h2>
<p class="lead">Eight situations from the seven items of Chapter 2, mostly in lesson order. They are the kind an intern can meet in the first week: a grey stage, a build that is red only sometimes, a yellow build that still deployed.</p>
<div class="callout ok"><p>You have 12 minutes. Aim for 7 out of 8. Answer without opening the lessons first. Then read every explanation, including those for questions you got right, because each one says why the tempting option is wrong.</p></div>
<h3>Self-check before you start</h3>
<ul>
<li>I can name the parts of <code>pipeline</code>, <code>agent</code>, <code>stages</code>, <code>steps</code>, and find the first real error in a red build.</li>
<li>I can predict which stages <code>when</code> skips, and what <code>retry</code>, <code>timeout</code> and <code>disableConcurrentBuilds</code> cover.</li>
<li>I can say when two <code>parallel</code> branches share an executor (a build slot) and a workspace (working folder).</li>
<li>I can tell what a webhook, SCM polling, <code>cron</code> and a fork pull request each start, and what code then runs.</li>
<li>I can order the <code>post</code> conditions and explain red (FAILURE) against yellow (UNSTABLE).</li>
<li>I can explain what to do about a call rejected by the sandbox, and about <code>NotSerializableException</code> (an object Jenkins cannot save to disk).</li>
</ul>
<h3>Review the thread of the chapter</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">2.1</span><span class="lz-t">Skeleton</span><span class="lz-d">Where it runs, which stages, which steps. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-1-cau-truc">Lesson 2.1</a>.</span></div>
<div class="lz-step"><span class="lz-k">2.2</span><span class="lz-t">Conditions and limits</span><span class="lz-d">Whether a stage runs, for how long, how often. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-2-dieu-kien">Lesson 2.2</a>.</span></div>
<div class="lz-step"><span class="lz-k">2.3</span><span class="lz-t">Parallel and matrix</span><span class="lz-d">Faster only with free slots and no shared files. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-3-song-song">Lesson 2.3</a>.</span></div>
<div class="lz-step"><span class="lz-k">2.4</span><span class="lz-t">Triggers</span><span class="lz-d">What presses the button, and whose code runs. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-4-trigger">Lesson 2.4</a>.</span></div>
<div class="lz-step"><span class="lz-k">2.5</span><span class="lz-t">After the stages</span><span class="lz-d">Keep the evidence first, clean up last. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-5-post">Lesson 2.5</a>.</span></div>
<div class="lz-step"><span class="lz-k">2.6</span><span class="lz-t">Groovy underneath</span><span class="lz-d">Sandbox, saved state, logic kept outside. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-6-groovy">Lesson 2.6</a>.</span></div>
<div class="lz-step"><span class="lz-k">2.7</span><span class="lz-t">Lab and milestone</span><span class="lz-d">Take over a flawed Jenkinsfile, rewrite it, then grade it. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-7-lab">Lab 2</a>.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — reading the file top to bottom as if it ran that way.</strong> This is the habit most likely to cost points here. <code>post</code> conditions run in a fixed order, not the order you wrote them. A skipped stage is not a failed one. A yellow build does not stop the next stage by itself. Before choosing, ask three things: what actually runs, in which order, and what result Jenkins has recorded at that moment.</p></div>
<p>Questions like these are common starting points in an intern interview: "why was this stage skipped?", "<code>always</code> or <code>cleanup</code>?", "why did a failing test still deploy?". Answer each one out loud in two sentences: what happens, then why.</p>
<p>cuongthai.com does not run Jenkins: it is one VPS, Docker Compose and a deploy script run by hand, and that is enough for one person. Two habits from this chapter still apply there: a failed check must stop the deployment, and two deployments must not run on top of each other.</p>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/syntax/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline Syntax</span><span class="lc-sub">Look up when, options, parallel, matrix, triggers, post and script after the quiz.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/jenkinsfile/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Using a Jenkinsfile</span><span class="lc-sub">Review how a Jenkinsfile in the repository handles variables, test results and artifacts.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Kiểm tra 2.8 · Jenkinsfile declarative</span>
<h2>Đọc một Jenkinsfile và nói được nó sẽ làm gì trước khi ai đó bấm Build</h2>
<p class="lead">Tám tình huống từ bảy bài của Chương 2, phần lớn theo thứ tự bài. Đây là kiểu chuyện intern (thực tập sinh) có thể gặp ngay tuần đầu: stage (chặng) màu xám, build lúc xanh lúc đỏ, build vàng mà vẫn deploy (đưa mã lên môi trường chạy).</p>
<div class="callout ok"><p>Bạn có 12 phút. Hãy nhắm 7/8. Trả lời trước, chưa mở lại bài. Sau đó đọc hết phần giải thích, kể cả câu đã làm đúng, vì mỗi lời giải thích đều nói vì sao phương án hấp dẫn kia lại sai.</p></div>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi chỉ được các phần <code>pipeline</code>, <code>agent</code> (máy làm việc), <code>stages</code>, <code>steps</code> (các bước), và tìm được lỗi thật đầu tiên trong một build đỏ.</li>
<li>Tôi đoán được <code>when</code> (điều kiện chạy) bỏ stage nào, và <code>retry</code> (thử lại), <code>timeout</code> (hạn giờ), <code>disableConcurrentBuilds</code> (cấm chạy chồng) có tác dụng tới đâu.</li>
<li>Tôi nói được khi nào hai nhánh <code>parallel</code> (song song) dùng chung executor (suất chạy) và workspace (thư mục làm việc).</li>
<li>Tôi biết webhook (lời gọi báo sự kiện), SCM polling (hỏi kho mã định kỳ), <code>cron</code> (lịch hẹn) và pull request (yêu cầu gộp mã) từ fork làm gì chạy, và mã của ai được chạy.</li>
<li>Tôi xếp được thứ tự các điều kiện của <code>post</code> (việc sau cùng) và phân biệt đỏ (FAILURE) với vàng (UNSTABLE).</li>
<li>Tôi biết phải làm gì khi sandbox (hộp cát giới hạn lời gọi) từ chối một hàm, và khi gặp <code>NotSerializableException</code> (có đối tượng Jenkins không ghi được ra đĩa).</li>
</ul>
<h3>Ôn lại mạch của chương</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">2.1</span><span class="lz-t">Bộ khung</span><span class="lz-d">Chạy ở đâu, qua chặng nào, làm bước gì. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-1-cau-truc">Bài 2.1</a>.</span></div>
<div class="lz-step"><span class="lz-k">2.2</span><span class="lz-t">Điều kiện và giới hạn</span><span class="lz-d">Stage có chạy không, được bao lâu, mấy lần. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-2-dieu-kien">Bài 2.2</a>.</span></div>
<div class="lz-step"><span class="lz-k">2.3</span><span class="lz-t">Song song và ma trận</span><span class="lz-d">Chỉ nhanh khi còn suất trống và không ghi chung chỗ. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-3-song-song">Bài 2.3</a>.</span></div>
<div class="lz-step"><span class="lz-k">2.4</span><span class="lz-t">Trigger (cái kích hoạt)</span><span class="lz-d">Ai bấm nút, và mã của ai được chạy. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-4-trigger">Bài 2.4</a>.</span></div>
<div class="lz-step"><span class="lz-k">2.5</span><span class="lz-t">Sau các stage</span><span class="lz-d">Giữ bằng chứng trước, dọn sau cùng. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-5-post">Bài 2.5</a>.</span></div>
<div class="lz-step"><span class="lz-k">2.6</span><span class="lz-t">Groovy bên dưới</span><span class="lz-d">Sandbox, trạng thái được lưu, logic để ra ngoài. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-6-groovy">Bài 2.6</a>.</span></div>
<div class="lz-step"><span class="lz-k">2.7</span><span class="lz-t">Lab và mốc dự án</span><span class="lz-d">Nhận một Jenkinsfile còn lỗi, viết lại rồi chấm điểm. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-7-lab">Lab 2</a>.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đọc tệp từ trên xuống rồi tưởng nó chạy đúng như thế.</strong> Đây là thói quen dễ làm mất điểm nhất ở bài này. Các điều kiện của <code>post</code> chạy theo thứ tự cố định, không theo thứ tự bạn viết. Stage bị bỏ qua không phải stage hỏng. Build vàng không tự chặn stage kế tiếp. Trước khi chọn, hãy hỏi ba điều: cái gì thật sự chạy, theo thứ tự nào, và lúc đó Jenkins đang ghi kết quả là gì.</p></div>
<p>Những câu kiểu này hay là câu mở đầu khi phỏng vấn intern: "sao stage này bị bỏ qua?", "<code>always</code> khác <code>cleanup</code> thế nào?", "sao test hỏng mà vẫn deploy?". Hãy tập trả lời thành tiếng mỗi câu trong hai ý: chuyện gì xảy ra, rồi vì sao.</p>
<p>cuongthai.com không chạy Jenkins: đó là một VPS (máy chủ ảo), Docker Compose và một script deploy chạy tay, với một người thì như vậy là đủ. Hai thói quen của chương này vẫn dùng được ở đó: phép kiểm hỏng phải chặn được deploy, và hai lượt deploy không được chạy chồng lên nhau.</p>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/syntax/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Pipeline Syntax</span><span class="lc-sub">Làm xong thì tra lại when, options, parallel, matrix, triggers, post và script.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/jenkinsfile/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Using a Jenkinsfile</span><span class="lc-sub">Ôn cách một Jenkinsfile nằm trong repo xử lý biến, kết quả test và artifact (tệp kết quả được giữ).</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "Jenkinsfile: stages Install (sh 'npm ci'), Test, Deploy, all on agent { label 'linux' }. A teammate adds a library to package.json, commits it, but forgets package-lock.json (the file that pins versions). The linter says the Jenkinsfile is valid. What does the next build do?|||Jenkinsfile có các stage (chặng) Install (sh 'npm ci'), Test, Deploy, cùng chạy trên agent { label 'linux' }. Bạn cùng đội thêm một thư viện vào package.json, commit, nhưng quên package-lock.json (tệp khoá phiên bản). Linter (bộ soát cú pháp) báo Jenkinsfile hợp lệ. Lượt build tiếp theo làm gì?",
            "options": [
              "npm ci installs the new library, rewrites the lockfile and goes on to Test|||npm ci cài thư viện mới, tự viết lại tệp khoá rồi đi tiếp sang Test",
              "Install fails because the two files disagree, so Test and Deploy are skipped|||Install hỏng vì hai tệp lệch nhau, nên Test và Deploy bị bỏ qua",
              "Install turns yellow with a warning, and Test and Deploy still run as usual|||Install chuyển vàng kèm cảnh báo, còn Test và Deploy vẫn chạy như thường",
              "No build starts, because Jenkins rejects the commit when it validates the file|||Không có build nào, vì Jenkins từ chối commit ngay khi kiểm cú pháp tệp"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "npm ci installs exactly what the lockfile says and stops when it does not match package.json; a failed step skips the later stages. The tempting answer is the first one: that is closer to what npm install does. A linter checks the Jenkinsfile, never your lockfile. Fix: update the lockfile on your machine and commit it.|||npm ci cài đúng theo tệp khoá và dừng khi tệp khoá lệch package.json; một bước hỏng thì các stage sau bị bỏ. Phương án đầu dễ chọn nhầm: đó gần với việc npm install làm. Linter chỉ soát Jenkinsfile, không soát tệp khoá. Cách sửa: cập nhật tệp khoá trên máy rồi commit."
          },
          {
            "question": "A job of type Pipeline (not Multibranch) reads its Jenkinsfile from branch main. The stage Deploy has when { branch 'main' }. Tests pass and the build is green, but Deploy is always skipped. Why?|||Một job loại Pipeline (không phải Multibranch, tức loại tự tạo job theo từng nhánh) đọc Jenkinsfile từ nhánh main. Stage Deploy có when { branch 'main' }. Test qua, build xanh, nhưng Deploy lần nào cũng bị bỏ qua. Vì sao?",
            "options": [
              "The branch condition needs a webhook, so a build started by hand never matches|||Điều kiện branch cần webhook, nên build bấm tay thì không bao giờ khớp",
              "A when block needs allOf around the condition, otherwise it counts as false|||Khối when cần allOf bọc quanh điều kiện, nếu không thì bị coi là sai",
              "The pattern must be written as origin/main, the name Git uses after a fetch|||Mẫu phải viết là origin/main, đúng tên Git dùng sau khi fetch",
              "This job type does not set BRANCH_NAME, so there is nothing for it to match|||Loại job này không đặt biến BRANCH_NAME, nên không có gì để khớp"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "The branch condition compares against BRANCH_NAME, which Multibranch Pipeline sets. A plain Pipeline job does not, even when it checks out main. The skip is silent: a skipped stage does not turn the build red. A single condition inside when needs no allOf.|||Điều kiện branch so với biến BRANCH_NAME, do job Multibranch đặt. Job Pipeline thường không có biến này, dù nó lấy mã từ main. Việc bỏ qua diễn ra im lặng: stage bị bỏ không làm build đỏ. Một điều kiện đơn trong when không cần allOf."
          },
          {
            "question": "The pipeline has options { retry(3) } at the top. Stage Deploy runs a database migration (schema change), which succeeds, then a smoke test (a quick call to core routes) that fails every time. How many times can the migration run in this one build?|||Pipeline có options { retry(3) } ở đầu. Stage Deploy chạy migration (lệnh đổi cấu trúc cơ sở dữ liệu) thành công, rồi chạy smoke test (gọi nhanh các đường dẫn cốt lõi), và bước này lần nào cũng hỏng. Trong một lượt build đó, migration có thể chạy mấy lần?",
            "options": [
              "Three times: each retry runs the whole pipeline again, Deploy included|||Ba lần: mỗi lần thử lại chạy lại cả pipeline, kể cả Deploy",
              "Once: Jenkins remembers the steps that succeeded and skips them|||Một lần: Jenkins nhớ các bước đã thành công và bỏ qua chúng",
              "Four times: the first run, and then three more retries after it|||Bốn lần: lượt đầu, rồi thêm ba lượt thử lại sau đó",
              "Not at all: retry only repeats the first stage, such as the install|||Không lần nào: retry chỉ lặp stage đầu tiên, ví dụ bước cài đặt"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "retry at pipeline level repeats the entire pipeline, and the number is the total number of attempts, as taught in lesson 2.2. Four is the tempting mistake (one plus three). Jenkins does not skip work that already succeeded. Wrap retry only around an operation that is safe to repeat, such as npm ci, never around a deployment.|||retry đặt ở cấp pipeline chạy lại cả pipeline, và con số là tổng số lần chạy, như bài 2.2 đã dạy. \"Bốn lần\" (một cộng ba) là chỗ dễ nhầm. Jenkins không bỏ qua việc đã xong. Chỉ bọc retry quanh thao tác chạy lại vô hại như npm ci, đừng bọc deploy."
          },
          {
            "question": "agent { label 'linux' } is at the top. Under parallel, stages unit and e2e have no agent of their own. Each one deletes the folder reports/, writes its result there, then reads it. Since the change, builds are sometimes red. What is the cause and the fix?|||agent { label 'linux' } khai ở đầu. Trong parallel (chạy song song), hai stage unit và e2e không khai agent riêng. Mỗi stage đều xoá thư mục reports/, ghi kết quả vào đó rồi đọc lại. Từ khi đổi như vậy, build lúc xanh lúc đỏ. Nguyên nhân và cách sửa là gì?",
            "options": [
              "Too few executors for two branches: add executors to the linux node|||Thiếu executor (suất chạy) cho hai nhánh: thêm executor cho máy linux",
              "failFast is off by default: set failFast true on the parent stage|||failFast mặc định tắt: đặt failFast true ở stage cha",
              "Both branches share one workspace: give each its own output folder|||Hai nhánh chung một workspace (thư mục làm việc): tách thư mục kết quả",
              "The failures are random flakiness: wrap both branches in retry(3)|||Đây là chập chờn ngẫu nhiên: bọc cả hai nhánh trong retry(3)"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "Branches without their own agent run on the same executor and in the same workspace, so one deletes or overwrites what the other wrote. Separate the folders, or give each branch its own agent. More executors do not change anything here. retry only hides the race, and failFast only decides whether to stop the other branch.|||Các nhánh không có agent riêng chạy chung một executor và một workspace, nên nhánh này xoá hoặc ghi đè thứ nhánh kia vừa ghi. Hãy tách thư mục, hoặc cho mỗi nhánh một agent. Thêm executor không đổi gì ở đây. retry chỉ che cuộc đua, còn failFast chỉ quyết định có ngắt nhánh kia không."
          },
          {
            "question": "A public repo has a Multibranch job. environment { TOKEN = credentials('deploy-token') } is at pipeline level, and the job can use that credential. A stranger opens a pull request (PR) from a fork, changing only ci/test.sh. The author is untrusted, so the Jenkinsfile comes from the target branch. What is true?|||Một repo công khai có job Multibranch. environment { TOKEN = credentials('deploy-token') } đặt ở cấp pipeline, và job này dùng được credential (thông tin bí mật lưu trong Jenkins) đó. Người lạ mở pull request (PR, yêu cầu gộp mã) từ một fork (bản sao repo), chỉ sửa ci/test.sh. Tác giả không được tin nên Jenkinsfile lấy từ nhánh đích. Điều nào đúng?",
            "options": [
              "It is safe, because the Jenkinsfile that runs is the one the team reviewed|||An toàn, vì Jenkinsfile được chạy là bản đội đã review",
              "The PR's test.sh runs on the agent and can read TOKEN from its environment|||test.sh của PR chạy trên agent và đọc được TOKEN trong biến môi trường",
              "The build waits until a maintainer approves it, so nothing runs by itself|||Build đứng chờ người quản repo duyệt, nên chưa có gì tự chạy",
              "The script runs, but masking in the log means the value cannot leave|||Script có chạy, nhưng log che giá trị nên nó không thể lọt ra ngoài"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "The trust setting chooses whose Jenkinsfile is used; it does not block the build. The scripts called by that file still come from the PR and inherit every variable. Masking only changes what the log shows: the script can send the value elsewhere. Do not give PR builds any secret, or do not build PRs from forks.|||Cài đặt tin cậy chỉ chọn dùng Jenkinsfile của ai, không chặn build. Script mà tệp đó gọi vẫn là của PR và thừa hưởng mọi biến môi trường. Che log chỉ đổi thứ hiện trong log: script vẫn gửi giá trị đi nơi khác được. Đừng cấp bí mật cho build của PR, hoặc không build PR từ fork."
          },
          {
            "question": "The pipeline-level post block is: always { deleteDir() } and success { archiveArtifacts artifacts: 'dist/*.tgz' }. Every stage passes and dist/ holds the package. What happens?|||Khối post (việc sau cùng) ở cấp pipeline là: always { deleteDir() } và success { archiveArtifacts artifacts: 'dist/*.tgz' }. Mọi stage đều qua và dist/ đã có gói. Chuyện gì xảy ra?",
            "options": [
              "The package is saved first, because success blocks run before always blocks|||Gói được lưu trước, vì khối success chạy trước khối always",
              "The package is saved, because deleteDir waits until the build is finished|||Gói vẫn được lưu, vì deleteDir đợi tới khi build kết thúc hẳn",
              "The build stays green and simply has no artifact, with no error reported|||Build vẫn xanh, chỉ là không có artifact và không báo lỗi gì",
              "The folder is wiped first, so archiving finds nothing and the build fails|||Thư mục bị xoá trước, bước lưu không thấy tệp nào và build thành đỏ"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "post conditions run in a fixed order: always first, cleanup last. So the workspace is already empty when success runs, and by default archiveArtifacts fails when no file matches. A green build without an artifact would need allowEmptyArchive: true. Move deleteDir() into cleanup.|||Các điều kiện của post chạy theo thứ tự cố định: always đầu tiên, cleanup cuối cùng. Vì vậy khi success chạy thì workspace đã trống, mà mặc định archiveArtifacts làm hỏng build khi không tệp nào khớp. Muốn xanh mà thiếu artifact (tệp kết quả được giữ) thì phải bật allowEmptyArchive: true. Hãy chuyển deleteDir() vào cleanup."
          },
          {
            "question": "Your pipeline fails with: Scripts not permitted to use staticMethod jenkins.model.Jenkins getInstance. The line is in a script block that counts jobs. You are an intern. What do you do first?|||Pipeline của bạn đỏ với dòng: Scripts not permitted to use staticMethod jenkins.model.Jenkins getInstance (không được phép gọi hàm này). Dòng đó nằm trong một khối script đang đếm số job. Bạn là intern (thực tập sinh). Bạn làm gì trước?",
            "options": [
              "Find that call and look for a way without it; if there is none, tell the admin what you need and why|||Tìm lời gọi đó và tìm cách không cần nó; nếu không có thì nói với quản trị bạn cần gì và vì sao",
              "Ask the admin to press Approve straight away, since the approval only affects this one job of yours|||Nhờ quản trị bấm Approve ngay cho kịp việc, vì lần duyệt đó chỉ ảnh hưởng đúng một job này của bạn",
              "Untick the Groovy sandbox in the job settings, so that this call is no longer checked when it runs|||Bỏ chọn Groovy sandbox trong cấu hình job, để lời gọi này không còn bị soi mỗi khi pipeline chạy",
              "Move the call into a method marked @NonCPS, because code inside that method skips the sandbox check|||Chuyển lời gọi vào một hàm đánh dấu @NonCPS, vì mã nằm trong hàm đó không còn bị sandbox soi nữa"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "The sandbox (a restricted environment) stopped a call into Jenkins internals. First ask what the job count is for. If it is only a line in the log that nobody uses, delete it, and nothing needs approval. Moving the work into sh is not enough by itself: a script on the agent does not know which jobs Jenkins has, unless it calls the Jenkins API with an account that is allowed to read them. If you find no way without the call, tell the admin which call is blocked, what you need the number for and what you tried. Asking for Approve straight away is the tempting mistake: an approved signature is not tied to one job, so other sandboxed scripts can use it too. Turning the sandbox off needs approval of the whole script, and @NonCPS does not bypass the sandbox.|||Sandbox (hộp cát: môi trường bị giới hạn) đã chặn một lời gọi vào bên trong Jenkins. Trước hết hãy hỏi: đếm số job để làm gì? Nếu chỉ để in một dòng log không ai dùng thì xoá đi, chẳng còn gì phải duyệt. Chỉ chuyển việc sang sh là chưa đủ: script trên agent không tự biết Jenkins có những job nào, trừ khi nó gọi API của Jenkins bằng một tài khoản được quyền đọc các job đó. Nếu không tìm được cách nào khỏi cần lời gọi, hãy nói với quản trị: lời gọi nào bị chặn, bạn cần con số để làm gì, đã thử những gì. Xin bấm Approve ngay là chỗ dễ chọn nhầm: chữ ký đã duyệt không gắn với riêng một job, các script sandbox khác cũng gọi được. Tắt sandbox thì phải xin duyệt cả script, còn @NonCPS không giúp vượt sandbox."
          },
          {
            "question": "Stage Test: sh './ci/test.sh || true' then junit allowEmptyResults: true, testResults: 'reports/*.xml' in steps. The next stage, Deploy, has no condition. One test fails: the build is yellow and the code is deployed. Which change makes a failing test stop the deployment and still show its report?|||Stage Test: sh './ci/test.sh || true' rồi junit allowEmptyResults: true, testResults: 'reports/*.xml', cùng nằm trong steps. Stage kế tiếp là Deploy, không có điều kiện. Một test hỏng: build vàng và mã vẫn được deploy. Sửa cách nào để test hỏng chặn được deploy mà vẫn có báo cáo?",
            "options": [
              "Keep || true, and remove allowEmptyResults so that junit becomes strict|||Giữ || true, và bỏ allowEmptyResults để junit nghiêm khắc hơn",
              "Add when { branch 'main' } to Deploy, so only reviewed code gets deployed|||Thêm when { branch 'main' } cho Deploy, để chỉ mã đã review mới deploy",
              "Remove || true, and move junit into post { always } of the Test stage|||Bỏ || true, và chuyển junit vào post { always } của stage Test",
              "Remove || true only, and leave junit in steps right after the test command|||Chỉ bỏ || true, giữ junit trong steps ngay sau lệnh chạy test"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "Without || true the failing command turns the build FAILURE and Deploy is skipped; post always still runs junit, so the report appears. Removing || true alone blocks the deployment but loses the report, because junit comes after the failed step. A branch condition does not look at test results at all.|||Bỏ || true thì lệnh hỏng làm build FAILURE (đỏ) và Deploy bị bỏ; post always vẫn gọi junit nên có báo cáo. Chỉ bỏ || true thì chặn được deploy nhưng mất báo cáo, vì junit đứng sau bước đã hỏng. Điều kiện theo nhánh hoàn toàn không nhìn kết quả test."
          }
        ]
      },
    },
  ],
};
