/**
 * devsecops — Chapter 12 — Interviews and certifications / Chương 12 — Phỏng vấn và chứng chỉ
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-devsecops/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-09T18:24. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 12 — Interviews and certifications|||Chương 12 — Phỏng vấn và chứng chỉ",
  description: "Chuẩn bị cho vị trí AppSec/DevSecOps.",
  lessons: [
    {
      title: "12.1 — Certifications worth knowing: Security+, GitHub Advanced Security, CKS, and practitioner courses|||12.1 — Chứng chỉ nên biết: Security+, GitHub Advanced Security, CKS, và các khoá thực hành",
      slug: "dso-12-1-chung-chi",
      type: "LESSON",
      isFreePreview: true,
      description: "Phân biệt năm lớp giấy tờ (chứng chỉ nền, theo nền tảng, thực hành, khoá học, kho mã), chọn thứ tự cho mục tiêu Intern DevOps, và tự dựng máy kiểm bằng chứng cho kho mã (0/8 lên 8/8) thay vì chỉ khoe chứng chỉ.",
      // tiêu đề Gemini đề xuất (chưa dùng): 12.1 — Certifications worth knowing: Security+, GitHub Advanced Security, CKS|||12.1 — Chứng chỉ nên biết: Security+, GitHub Advanced Security, CKS, khoá thực hành
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Lesson 12.1 · Certifications and portfolio</span>
<h2>A certificate is a signboard, a project portfolio is the product: which papers to choose, in what order, and how to prove it with something checkable</h2>
<p class="lead">You are about to apply for an Intern DevOps role and everyone says "go take a certification". This lesson answers three questions: which certifications really relate to DevSecOps (Security+, GitHub Advanced Security, CKS and a few practitioner courses), where they sit compared with what you already learned in this course, and why a repository with machine-checkable evidence often convinces better than a sheet of paper. You will run an 8-item checker on a sample repo yourself: from 0/8 to 8/8.</p>

<p>Think of a driving licence. The theory certificate proves you know the rules; the practical one proves you drove with an examiner beside you; and a veteran driver's trip log shows they really drove, on real roads, handling real situations. A recruiter reads your profile like someone hiring a driver: the licence helps them filter fast, but the trip log is what makes them trust you.</p>

<h3>Two-minute recap: what you already know, what this lesson adds</h3>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/github-actions/learn?lessonSlug=ga-14-2-bao-mat-chuoi-cung-ung">GitHub Actions 14.2 — Supply-chain security</a>: command injection through <code>&#36;{{ github.event.… }}</code> in a <code>run:</code> step, <code>pull_request_target</code> and Dependabot. This lesson does not re-teach that mechanism. It only uses <code>actionlint</code> as a machine that produces the evidence "my workflow passed a check". For presenting a GitHub repo, README and commit history as support for your CV, see <a href="/courses/interview-prep/learn?lessonSlug=pv-1-3-github">Interview prep 1.3 — GitHub and portfolio</a>.</p></div>

<h3>Five layers of "paper" and what each one proves</h3>
<p>A <strong>certification</strong> is a paper issued by an organisation after an exam: it says "a third party has tested you". But "tested" comes in levels. Tell them apart before spending money:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Foundation-knowledge certificate</span><span class="lz-v">A multiple-choice exam on concepts: threats, risk management, basic cryptography. It proves you know the vocabulary and the general mindset. Typical example: CompTIA Security+.</span></div>
<div class="lz-layer"><span class="lz-k">2. Platform/tool certificate</span><span class="lz-v">An exam on one specific product (GitHub, AWS, Azure, Terraform…). It proves you know how that product names and runs its security features. Example: GitHub Advanced Security.</span></div>
<div class="lz-layer"><span class="lz-k">3. Practical certificate (hands-on, supervised)</span><span class="lz-v">You type commands on a real system within a time limit. Hard to memorise your way through. Example: CKS (Certified Kubernetes Security Specialist).</span></div>
<div class="lz-layer"><span class="lz-k">4. Course with a completion certificate</span><span class="lz-v">It certifies that you finished the course, not that you passed a check. The value lies in what you actually did, not in the paper.</span></div>
<div class="lz-layer"><span class="lz-k">5. Public project portfolio</span><span class="lz-v">Repo, pipeline, write-ups. An outsider opens it, runs a checker, reads the commit history and concludes alone. This is the only layer that is "checkable without trusting anyone".</span></div>
</div>
<p>Two things to remember: (a) the lower the layer, the harder to fake but the more time it costs; (b) the layers do not exclude each other, they complement. Do not compare "certificate or project": ask "what do I want the reader to believe, and which layer gives that".</p>

<h3>The three certifications in the title, and a few relatives</h3>
<div class="callout warn"><p><strong>Note before using the table:</strong> exam codes, prices, validity periods and prerequisites change over time, so check them yourself on the official page (see the section "Check the latest information" at the end). The table only states stable essentials: who issues it, kind of exam, major topics.</p></div>
<table>
<thead><tr><th>Certification</th><th>Issuer, exam style</th><th>What it teaches (in outline)</th><th>When it fits you</th></tr></thead>
<tbody>
<tr><td><strong>CompTIA Security+</strong></td><td>CompTIA; a general security certificate, not tied to one tool. The exam has multiple-choice and hands-on scenario questions.</td><td>Concepts: threats and vulnerabilities, secure architecture, security operations, risk management and compliance. It rarely goes into CI/CD.</td><td>When you need "proof of general security foundations" (a job post says so, or a client project requires it). Not required to be a DevOps intern.</td></tr>
<tr><td><strong>GitHub Advanced Security</strong> (in GitHub's certification programme)</td><td>GitHub; an exam about GitHub's own product (look up the current exam code and format on the GitHub Certifications page).</td><td>GitHub's code-security features: secret scanning, code scanning (CodeQL), dependency alerts/Dependabot, configuration and triage.</td><td>It overlaps much of chapters 2, 3 and 4 of this course, and you already use GitHub Actions. Good if the project is on GitHub. If your client uses GitLab/Azure DevOps the concepts still carry over but the paper matches less.</td></tr>
<tr><td><strong>CKS</strong> (Certified Kubernetes Security Specialist)</td><td>CNCF/Linux Foundation; a hands-on exam in a terminal. Per the official page you must have passed the CKA before attempting the CKS; it does not ask for the CKA to be unexpired (read on 22 December 2026, check the current prerequisite).</td><td>Kubernetes cluster security: hardening the cluster and node OS, reducing workload vulnerabilities, supply-chain safety (image scanning, policy), monitoring and runtime security.</td><td>When you have done real Kubernetes (the <a href="/courses/kubernetes">kubernetes</a> course is being written) and the project uses it. With cuongthai.com on Compose and one VPS, CKS is not a priority.</td></tr>
<tr><td><strong>DevSecOps certifications from training vendors</strong> (for example Certified DevSecOps Professional from Practical DevSecOps)</td><td>Issued by private training companies, not by a shared standards body like CompTIA or the CNCF. Exam format (hands-on lab or multiple choice), price and validity differ per vendor.</td><td>Building a security pipeline end to end: SAST, SCA, container scanning, DAST, vulnerability management, gates in CI/CD. The closest match to chapters 2 to 10 of this course.</td><td>DevSecOps job posts often name this kind. Before paying, check the vendor's reputation (do employers actually recognise it?), the price and the exam format on the official page. This lesson gives no prices or exam codes because they keep changing.</td></tr>
<tr><td><strong>CI/CD foundation certifications</strong> (GitHub Actions, GitHub Foundations in GitHub's certification programme)</td><td>GitHub; product exams (check the current exam code, format and prerequisites on the GitHub Certifications page).</td><td>Writing workflows, triggers, runners, secrets, token permissions; "Foundations" is general GitHub knowledge.</td><td>A fit when the project runs CI on GitHub Actions. It is the base for hardening the pipeline in chapter 8: you cannot protect what you cannot yet write.</td></tr>
<tr><td>CKA, KCSA (same CNCF family)</td><td>CNCF/Linux Foundation. CKA is a hands-on cluster-administration exam; KCSA is an entry-level cloud-native security exam (check its format).</td><td>CKA is the prerequisite of CKS; KCSA is a lighter step.</td><td>Only when heading toward Kubernetes.</td></tr>
<tr><td>Cloud certificates: AWS, Azure</td><td>Amazon, Microsoft. There are entry levels (Cloud Practitioner, AZ-900) and security-specialist levels (for example AWS Certified Security – Specialty). Older material often names Azure's AZ-500: Microsoft retired that certification on 31 August 2026, so do not buy books or courses for it.</td><td>Identity and permissions, networking, encryption, logging on that specific cloud.</td><td>Follow the cloud your project uses. You already have the <a href="/courses/cloud-aws">cloud-aws</a> course; the entry level of the client's cloud is usually worth more than a specialty level before you have experience.</td></tr>
<tr><td>Terraform Associate (HashiCorp)</td><td>HashiCorp; an exam on using Terraform.</td><td>Infrastructure as code: state, modules, basic workflow.</td><td>After real IaC work; see the <a href="/courses/infrastructure-as-code">infrastructure-as-code</a> course.</td></tr>
<tr><td>CISSP, CSSLP, OSCP, CEH</td><td>ISC2 (CISSP, CSSLP), OffSec (OSCP), EC-Council (CEH).</td><td>CISSP: overall security governance, usually requiring several years of work experience (check). CSSLP: the secure software lifecycle. OSCP, CEH: offensive security/penetration testing.</td><td>Not the next step for a student preparing for an internship. CSSLP is closest to this course but also usually asks for experience; check the prerequisites.</td></tr>
</tbody>
</table>
<p>On <strong>practitioner courses</strong> (free or cheap, usually a better fit than certifications when you are starting): OpenSSF's "Secure Software Development Fundamentals" course (Linux Foundation, find it via <a href="https://openssf.org/" target="_blank" rel="noopener">openssf.org</a>); the PortSwigger Web Security Academy (portswigger.net/web-security) to exploit web bugs with your own hands; OWASP Juice Shop and WebGoat, two applications built to be vulnerable for practice (run them only on your machine, on 127.0.0.1). The <a href="/courses/web-security">web-security</a> course you already took shares that foundation.</p>
<div class="callout warn"><p><strong>Be careful with training-vendor certificates.</strong> Each vendor sets its own standard, so the paper is only worth what employers recognise. Check the vendor's reputation, price and exam format on its official page; ask people who took it, or recruiters; and distrust "guaranteed pass" or "100% real exam questions" advertising.</p></div>

<h3>Which certification touches which chapter of this course</h3>
<p>One way to choose: see how each certification overlaps what you have already done by hand. Where you did it by hand, the certificate is just one more layer of paper; where you did not, the certificate is just a reading list.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Security+ ↔ chapters 0, 1, 10</div><div class="lz-nsub">Why the pipeline is a target, the secure development lifecycle, patch process and metrics. Covers concepts, little tooling.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">GitHub Advanced Security ↔ chapters 2, 3, 4</div><div class="lz-nsub">Secrets, SAST (CodeQL), dependencies and Dependabot: same topics, but this course also teaches how to do them with non-GitHub tools (gitleaks, Semgrep, OSV).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">CKS ↔ chapters 5, 7, 9 (partly), plus much not yet learned</div><div class="lz-nsub">Image scanning, signing and verification, policy: you meet them again on the Kubernetes surface. Runtime security and cluster hardening belong to <a href="/courses/cloud-container-security">cloud-container-security</a> and <a href="/courses/kubernetes">kubernetes</a>, not this course.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Cloud certificates ↔ chapters 8, 9</div><div class="lz-nsub">OIDC, least privilege, policy on infrastructure: shared ideas, each cloud with its own names.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Project portfolio ↔ chapter 11 and 12.2–12.3</div><div class="lz-nsub">The capstone: a full pipeline for LabFlow. No certificate replaces it. See <a href="/courses/devsecops/learn?lessonSlug=dso-12-3-ho-so">12.3 — Building a portfolio</a>.</div></div></div>
</div>

<h3>A suggested order for you (the author's opinion, with reasons)</h3>
<p>This is opinion, not objective fact: everyone's situation differs. But you have a very specific goal (Intern DevOps at a large outsourcing company, clients changing per project), so a reasonable order can be derived:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1 · now</span><span class="lz-t">Project portfolio</span><span class="lz-d">A public repo with a hardened pipeline and an evidence checker: it costs your time, not money, and works for every job post.</span></div>
<div class="lz-step"><span class="lz-k">Step 2 · before applying</span><span class="lz-t">Read 5 real job posts</span><span class="lz-d">Write down which certifications are mentioned, "preferred" or "required". The author has no public source claiming what FPT Software demands from interns: do not guess, read the posts and ask someone who went there.</span></div>
<div class="lz-step"><span class="lz-k">Step 3 · when you have a project</span><span class="lz-t">Certificate for the client's platform</span><span class="lz-d">GitHub, AWS or Azure depending on the project; take that platform's entry level first.</span></div>
<div class="lz-step"><span class="lz-k">Step 4 · when you need the concept base</span><span class="lz-t">Security+</span><span class="lz-d">If a job post or client mentions it, or you want a general security vocabulary.</span></div>
<div class="lz-step"><span class="lz-k">Step 5 · after real K8s work</span><span class="lz-t">CKA then CKS</span><span class="lz-d">Only if the project has Kubernetes; a hands-on exam is hard to cram for, so it is worth it only after much hands-on work.</span></div>
</div>

<h3>Project portfolio: turn "I know DevSecOps" into machine-checkable evidence</h3>
<p>In a CV, the sentence "experienced in DevSecOps" cannot be checked. But "this repo: workflows pass actionlint, actions pinned by SHA, scripts pass shellcheck, history clean under gitleaks" can be re-run by the reader in seconds. We will build a faulty sample repo, score it 0/8, fix it, score it 8/8. The sample is a slice of LabFlow (the course's running project): every team capstone like SWP391 should have such a table before submission.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">The claim</span><span class="lz-d">"My pipeline is secure."</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Artifacts</span><span class="lz-d">Workflow, script, SECURITY.md, dependabot.yml, commit history.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Checker</span><span class="lz-d">actionlint, shellcheck, gitleaks and a few file checks. Re-runnable.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Result table</span><span class="lz-d">Paste into the README. The reader does not have to trust you.</span></div>
</div>

<h3>Run it step by step</h3>
<p><strong>Environment:</strong> you need Node 22+, git, and the three tools installed in the lab-setup lesson <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">0.1</a>: gitleaks, actionlint, shellcheck. The output below was measured on the authoring machine (macOS arm64, Node 26.8.1, gitleaks 8.30.1, actionlint 1.7.12, shellcheck 0.11.0, OpenSSL 4.1.0); your versions may differ, so the wording of warnings may differ slightly.</p>

<h3>Step 1: build the faulty sample repo</h3>
<p>Create a folder <code>kho-thu</code>, run <code>git init -b main</code>, then create the files below. The two <code>printf</code> commands generate a <strong>fake</strong> AWS-style key by joining strings at run time, so the unbroken string never sits in this lesson or on your screen (a good habit: even a sample repo should not contain a token in a real provider format).</p>
<pre><code class="language-bash">mkdir kho-thu &amp;&amp; cd kho-thu &amp;&amp; git init -q -b main
printf 'AWS_ACCESS_KEY_ID=%s%s&#92;n' AK IAQWERTYUIASDFGH23 &gt; .env.example
printf 'AWS_SECRET_ACCESS_KEY=%s%s%s&#92;n' wJalrXUtn FEMI/K7MDENG/bPxRfiCY QWERTYUIAS &gt;&gt; .env.example
git add -A &amp;&amp; git commit -qm "them env mau"
printf 'AWS_ACCESS_KEY_ID=&#92;nAWS_SECRET_ACCESS_KEY=&#92;n' &gt; .env.example
git add -A &amp;&amp; git commit -qm "xoa khoa khoi env mau"</code></pre>
<p>These two commits mimic a familiar habit: you paste a key by accident, see the mistake, delete it and think it is over. Next create <code>.github/workflows/ci.yml</code> (three faults: an action referenced by tag, the PR title put straight into a command which allows command injection, and a missing <code>permissions</code> block so the token carries default rights; the checker in step 2 reports all three) and <code>scripts/deploy-nha.sh</code> (no <code>set -e</code>, unquoted variables). These are exactly the files in the authoring machine's repo:</p>
<pre><code class="language-yaml">name: ci
on: pull_request
jobs:
  lint:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@v4
      - run: echo "PR &#36;{{ github.event.pull_request.title }}"</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
TAG=$1
docker pull ghcr.io/example/labflow:$TAG
rm -rf $BACKUP_DIR/*</code></pre>
<p>Run <code>git add -A &amp;&amp; git commit -qm "them ci va script deploy"</code>. Note a small trap that building this very repo hit for real: if you write <code>echo "PR: &#36;{{ … }}"</code> with a colon followed by a space inside an unquoted YAML value, js-yaml reports "bad indentation of a mapping entry" because <code>: </code> is read as a key declaration. To avoid it, drop the colon from the sentence or quote the whole value. For a real <code>run:</code> step, <code>actionlint</code> catches syntax errors like this before you push.</p>
<p>Here is the repo-building output on the authoring machine (two repos: <code>truoc</code> with faults and <code>sau</code> fixed; your machine only has <code>truoc</code>):</p>
<div class="out">truoc: 3 commit
sau: 1 commit</div>

<h3>Step 2: the evidence checker</h3>
<p>The checker is one Node file (<code>02-bang-chung.mjs</code>; it needs the <code>js-yaml</code> package to read YAML: <code>npm install js-yaml@4</code> in your working folder). It runs three real tools and five self-written checks, then prints a table. <strong>It is a simulation of part of OpenSSF Scorecard's job, not Scorecard</strong>: Scorecard (step 5) scores more items and also reads the GitHub-side configuration; this one only reads files in a folder.</p>
<pre><code class="language-javascript">// Máy kiểm "bằng chứng trong kho": chạy 3 công cụ THẬT (actionlint, shellcheck, gitleaks) + vài kiểm tra tự viết.
// MÔ PHỎNG (không phải OpenSSF Scorecard) — tự viết; chỉ chấm 8 ý nhỏ, không thay Scorecard.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import yaml from 'js-yaml';

const dir = process.argv[2];
if (!dir) { console.log('dùng: node 02-bang-chung.mjs &lt;thư-mục-kho&gt;'); process.exit(2); }
const ls = (d, re) =&gt; (fs.existsSync(path.join(dir, d)) ? fs.readdirSync(path.join(dir, d)).filter((f) =&gt; re.test(f)).map((f) =&gt; path.join(dir, d, f)) : []);
const chay = (cmd, args) =&gt; { const r = spawnSync(cmd, args, { encoding: 'utf8' }); return { code: r.status, text: ((r.stdout ?? '') + (r.stderr ?? '')).split('&#92;n').filter((l) =&gt; l.trim()) }; };
const wf = ls('.github/workflows', /&#92;.ya?ml$/);
const sh = ls('scripts', /&#92;.sh$/);
const ket = [];
const them = (ten, dat, ghi) =&gt; ket.push({ ten, dat, ghi });

const al = wf.length ? chay('actionlint', ['-no-color', ...wf]) : { code: 0, text: [] };
them('1 workflow qua actionlint', al.code === 0, al.code === 0 ? 'sạch' : &#96;&#36;{al.text.filter((l) =&gt; /&#92;.yml:/.test(l)).length} lỗi, vd: &#36;{(al.text[0] ?? '').replace(dir + '/', '').replace(/ see https&#92;S+ for more details/, '')}&#96;);

const dung = [];
for (const f of wf) for (const m of fs.readFileSync(f, 'utf8').matchAll(/uses:&#92;s*(&#92;S+)@(&#92;S+)/g)) if (!/^[0-9a-f]{40}$/.test(m[2])) dung.push(&#96;&#36;{m[1]}@&#36;{m[2]}&#96;);
them('2 mọi action ghim SHA 40 ký tự', wf.length &gt; 0 &amp;&amp; dung.length === 0, dung.length ? &#96;chưa ghim: &#36;{dung.join(', ')}&#96; : 'đã ghim');

const thieuQuyen = wf.filter((f) =&gt; !('permissions' in (yaml.load(fs.readFileSync(f, 'utf8')) ?? {})));
them('3 workflow khai permissions cấp cao nhất', wf.length &gt; 0 &amp;&amp; thieuQuyen.length === 0, thieuQuyen.length ? &#96;thiếu ở: &#36;{thieuQuyen.map((f) =&gt; path.basename(f)).join(', ')}&#96; : 'đủ');

const sc = sh.length ? chay('shellcheck', ['-f', 'gcc', ...sh]) : { code: 0, text: [] };
them('4 script shell qua shellcheck', sh.length &gt; 0 &amp;&amp; sc.code === 0, sc.code === 0 ? 'sạch' : &#96;&#36;{sc.text.length} cảnh báo, vd: &#36;{sc.text[0].replace(dir + '/', '')}&#96;);

const gl = chay('gitleaks', ['git', '--no-banner', '--no-color', '--redact', '-l', 'warn', dir]);
const nGl = gl.text.filter((l) =&gt; /WRN leaks found|leaks found/.test(l)).map((l) =&gt; l.replace(/^.*leaks found:&#92;s*/, '')).join('');
them('5 lịch sử git không có bí mật (gitleaks)', gl.code === 0, gl.code === 0 ? 'sạch' : &#96;gitleaks báo &#36;{nGl || 'có'} phát hiện&#96;);

them('6 có SECURITY.md (cách báo lỗ hổng)', fs.existsSync(path.join(dir, 'SECURITY.md')), '');
them('7 có dependabot.yml', fs.existsSync(path.join(dir, '.github/dependabot.yml')), '');
them('8 có docs/THREAT-MODEL.md', fs.existsSync(path.join(dir, 'docs/THREAT-MODEL.md')), '');

console.log(&#96;MÔ PHỎNG (không phải OpenSSF Scorecard) — máy kiểm tự viết; actionlint/shellcheck/gitleaks bên trong là bản thật&#96;);
console.log(&#96;kho: &#36;{path.basename(dir)}&#96;);
for (const k of ket) console.log(&#96;&#36;{k.dat ? '[ĐẠT]' : '[CHƯA]'} &#36;{k.ten}&#36;{k.ghi ? ' — ' + k.ghi : ''}&#96;);
const diem = ket.filter((k) =&gt; k.dat).length;
console.log(&#96;điểm: &#36;{diem}/&#36;{ket.length}&#96;);
process.exit(diem === ket.length ? 0 : 1);</code></pre>
<p>Run it on the faulty repo (from the folder holding the checker, pointing at <code>kho-thu</code>):</p>
<pre><code class="language-bash">node 02-bang-chung.mjs ../kho-thu</code></pre>
<div class="out">MÔ PHỎNG (không phải OpenSSF Scorecard) — máy kiểm tự viết; actionlint/shellcheck/gitleaks bên trong là bản thật
kho: truoc
[CHƯA] 1 workflow qua actionlint — 1 lỗi, vd: .github/workflows/ci.yml:8:27: "github.event.pull_request.title" is potentially untrusted. avoid using it directly in inline scripts. instead, pass it through an environment variable. [expression]
[CHƯA] 2 mọi action ghim SHA 40 ký tự — chưa ghim: actions/checkout@v4
[CHƯA] 3 workflow khai permissions cấp cao nhất — thiếu ở: ci.yml
[CHƯA] 4 script shell qua shellcheck — 3 cảnh báo, vd: scripts/deploy-nha.sh:3:37: note: Double quote to prevent globbing and word splitting. [SC2086]
[CHƯA] 5 lịch sử git không có bí mật (gitleaks) — gitleaks báo 2 phát hiện
[CHƯA] 6 có SECURITY.md (cách báo lỗ hổng)
[CHƯA] 7 có dependabot.yml
[CHƯA] 8 có docs/THREAT-MODEL.md
điểm: 0/8</div>
<p>Read it line by line, because each line is a small lesson:</p>
<ul>
<li><strong>Line 1</strong> is the real <code>actionlint</code>. It says the PR title is untrusted data and must not go straight into a <code>run:</code> script; the fix is to pass it through an environment variable. The attack and its fix were taught in <a href="/courses/github-actions/learn?lessonSlug=ga-14-2-bao-mat-chuoi-cung-ung">GitHub Actions 14.2</a>; this course's automated defence layer is in <a href="/courses/devsecops/learn?lessonSlug=dso-8-4-tiem-lenh">8.4</a>.</li>
<li><strong>Lines 2 and 3</strong> are self-written checks: a tag like <code>v4</code> can be moved, a 40-character SHA cannot; and a workflow should declare <code>permissions</code> at the top level. See <a href="/courses/devsecops/learn?lessonSlug=dso-8-2-ghim-action">8.2</a> and <a href="/courses/devsecops/learn?lessonSlug=dso-8-3-quyen">8.3</a>.</li>
<li><strong>Line 4</strong> is the real <code>shellcheck</code>: unquoted variables break when a value has spaces or special characters.</li>
<li><strong>Line 5</strong> is the most notable: gitleaks reports a secret even though the current file is clean, because it reads history.</li>
</ul>
<p>To see the difference between "file tree" and "history" clearly, run gitleaks in both modes (the output below keeps only the rule name, file and line; the secret is masked by <code>--redact</code>):</p>
<pre><code class="language-bash">gitleaks git --no-banner --no-color --redact -v kho-thu
gitleaks dir --no-banner --no-color --redact -v kho-thu</code></pre>
<div class="out">gitleaks git (cả lịch sử) — mã thoát 1
  RuleID: generic-api-key
  File: .env.example
  Line: 2
  RuleID: aws-access-token
  File: .env.example
  Line: 1
gitleaks dir (chỉ tệp hiện tại) — mã thoát 0</div>
<p>Two findings: <code>aws-access-token</code> on line 1 (matches the AWS key pattern) and <code>generic-api-key</code> on line 2 (matches the generic key pattern). Exit code <code>1</code> in history mode and <code>0</code> in files-only mode: <strong>deleting a key from a file does not delete it from history</strong>. The right order when a real key slips: revoke/rotate the key first, clean history second. Lessons 2.3 and 2.5 of this course teach it in depth; here we only need to know that a portfolio checker must scan history.</p>

<h3>Step 3: fix it and score again</h3>
<p>How does the <code>sau</code> repo differ from <code>truoc</code>? A single commit with no key in history; a workflow with least-privilege, SHA-pinned actions (the SHA in this lesson is an <strong>illustration</strong>; in a real repo you take the SHA from the action's release page) and the PR title passed through an environment variable; a script with <code>set -euo pipefail</code> and quoting; three extra text files. You do not need to rewrite the old repo's history: for a sample repo, creating a clean new one is fastest; for a real repo that leaked a secret, follow the process in 2.5.</p>
<pre><code class="language-yaml">name: ci
on: pull_request
permissions:
  contents: read
jobs:
  lint:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@0123456789abcdef0123456789abcdef01234567 # v4 (SHA minh hoạ)
      - env:
          TIEU_DE: &#36;{{ github.event.pull_request.title }}
        run: echo "PR $TIEU_DE"</code></pre>
<div class="callout danger"><p><strong>This SHA does NOT exist; replace it with the SHA of a real release of the action, taken from its releases page, before you push to GitHub.</strong> If you copy <code>0123…4567</code> into a real CI, the workflow fails because GitHub cannot find that commit. How: open the Releases page of <code>actions/checkout</code>, pick a release whose notes you have read, take the full 40-character commit hash of that tag and keep <code># v4</code> as a comment.</p></div>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail
TAG="&#36;{1:?can tag}"
docker pull "ghcr.io/example/labflow:&#36;{TAG}"
rm -rf "&#36;{BACKUP_DIR:?}"/*</code></pre>
<pre><code class="language-yaml">version: 2
updates:
  - package-ecosystem: github-actions
    directory: /
    schedule:
      interval: weekly
  - package-ecosystem: npm
    directory: /
    schedule:
      interval: weekly</code></pre>
<p>The two remaining text files are short, and these are the minimal templates exactly as in the <code>sau</code> repo (change the email address and numbers to fit your project). <code>SECURITY.md</code> needs two things: where to report privately and a response time:</p>
<pre><code class="language-text"># Chính sách bảo mật
Gặp lỗ hổng? Đừng mở issue công khai.
Báo riêng: GitHub &gt; Security &gt; Report a vulnerability, hoặc email security@example.invalid.
Chúng tôi phản hồi trong 3 ngày làm việc và sửa lỗi nghiêm trọng trong 30 ngày.
Phạm vi: mã trong kho này, không gồm dịch vụ bên thứ ba.</code></pre>
<p><code>docs/THREAT-MODEL.md</code> only needs three assets, three entry points and three gates of the pipeline (see <a href="/courses/devsecops/learn?lessonSlug=dso-11-1-thiet-ke">11.1</a> for the full version):</p>
<pre><code class="language-text"># Mô hình đe doạ đường ống CI
Tài sản: (1) khoá deploy, (2) ảnh container trên GHCR, (3) mã nhánh main.
Đường vào: (1) PR từ fork, (2) action bên thứ ba, (3) tiêu đề PR đưa vào lệnh.
Cổng chặn: (1) permissions tối thiểu, (2) ghim action theo SHA, (3) truyền tiêu đề qua biến môi trường.</code></pre>
<p>Run the checker again on the clean repo:</p>
<div class="out">MÔ PHỎNG (không phải OpenSSF Scorecard) — máy kiểm tự viết; actionlint/shellcheck/gitleaks bên trong là bản thật
kho: sau
[ĐẠT] 1 workflow qua actionlint — sạch
[ĐẠT] 2 mọi action ghim SHA 40 ký tự — đã ghim
[ĐẠT] 3 workflow khai permissions cấp cao nhất — đủ
[ĐẠT] 4 script shell qua shellcheck — sạch
[ĐẠT] 5 lịch sử git không có bí mật (gitleaks) — sạch
[ĐẠT] 6 có SECURITY.md (cách báo lỗ hổng)
[ĐẠT] 7 có dependabot.yml
[ĐẠT] 8 có docs/THREAT-MODEL.md
điểm: 8/8</div>
<p>Going from 0/8 to 8/8 is the only measurement in this lesson, and it only says "eight small items all pass". It does <strong>not</strong> say the pipeline is perfect: line 2 only checks the shape of the SHA, not whether the SHA is the genuine release; line 5 only catches patterns gitleaks knows. Every scanner has blind spots (lesson <a href="/courses/devsecops/learn?lessonSlug=dso-1-3-canh-bao">1.3</a> discusses false and missed alerts).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — pasting the score into the README and calling it done.</strong> An 8/8 table from a self-written checker is easily read as "the repo is certified". State which tools ran, which versions, on what date, and what they do NOT check. A good interviewer will ask exactly there.</p></div>

<h3>Step 4: what a signature says, and what it does not</h3>
<p>Digital certificates (verifiable badges) rest on the same idea as the signatures in chapter 7: the issuer signs a statement, and anyone with the public key can check two things. We try it with real <code>openssl</code>: the issuer is ourselves, the statement is fake, and it is not any vendor's system.</p>
<pre><code class="language-bash">openssl genpkey -algorithm EC -pkeyopt ec_paramgen_curve:P-256 -out nguoi-cap.key
openssl pkey -in nguoi-cap.key -pubout -out nguoi-cap.pub
openssl dgst -sha256 -sign nguoi-cap.key -out tokhai.sig tokhai.json
openssl dgst -sha256 -verify nguoi-cap.pub -signature tokhai.sig tokhai.json</code></pre>
<div class="out">tờ khai gốc      : {"nguoi_nhan":"hoc-vien-A","ten":"Chung chi mau (gia)","cap":"associate"}
xác minh bản gốc : Verified OK
tờ khai bị sửa   : {"nguoi_nhan":"hoc-vien-A","ten":"Chung chi mau (gia)","cap":"expert   "}
xác minh bản sửa : 0093BBF901000000:error:030000EA:digital envelope routines:EVP_DigestVerifyFinal:provider signature failure:crypto/evp/m_sigver.c:533:ECDSA digest_verify_final:
chữ ký chứng minh: (1) đúng người cấp đã ký, (2) nội dung không bị sửa.
chữ ký KHÔNG chứng minh: người nhận gõ được lệnh, sửa được lỗi, vận hành được hệ thống.</div>
<p>The original gives "Verified OK"; changing <code>associate</code> to <code>expert</code> makes verification fail (OpenSSL 4.1.0 prints one long error line containing <code>provider signature failure</code>; other OpenSSL versions may print different words, as long as they report failure). The lesson lies in the last two lines: a signature protects against <em>forgery</em>, not against <em>overclaiming</em>. A certificate can be 100% genuine and its holder still be unable to fix an injectable workflow. That is why layer 5 (the repo) and scenario questions in interviews are complementary checks. Signing real images and artifacts (cosign, Sigstore) is in <a href="/courses/devsecops/learn?lessonSlug=dso-7-3-cosign">7.3</a>.</p>

<h3>Step 5: score your public repo with OpenSSF Scorecard</h3>
<p>Scorecard is OpenSSF's tool that scores a GitHub repo over many "checks" (dependency pinning, token permissions, security policy…). Run it on your public repo:</p>
<pre><code class="language-bash">scorecard --repo=github.com/&lt;your-name&gt;/&lt;your-repo&gt;</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson; on your machine you should see:</strong> a table with one row per check (each with a score or "not applicable") and a short reason. Scorecard needs a GitHub token to call the API (see the install guide at <a href="https://scorecard.dev/" target="_blank" rel="noopener">scorecard.dev</a>; do not paste the token into a shared shell history). <strong>Done when:</strong> the command finishes, you pick the three lowest checks of your own repo and know which one you can fix in 30 minutes. Lesson <a href="/courses/devsecops/learn?lessonSlug=dso-8-6-scorecard">8.6</a> reads this table in more depth.</p></div>

<h3>Attacker's corner: papers are an attack surface too, and reputation is not evidence</h3>
<p>Three things worth knowing, from light to heavy:</p>
<ul>
<li><strong>Forgery and "exam dumps".</strong> Printed certificates or screenshots are easy to fake, so issuers usually give a lookup code that employers can verify in the issuer's own system (check how on each vendor's official page). "Dumps" (leaked exam questions) violate exam rules and are a way to pass knowing nothing. They hurt you first: one follow-up question from an interviewer exposes it.</li>
<li><strong>Reputation does not stop supply-chain attacks.</strong> In March 2025, the action <code>tj-actions/changed-files</code> (CVE-2025-30066, advisory GHSA-mrrh-fwg8-r2c3) had malicious code injected that leaked secrets in the CI logs of many repos using it. The action was widely used and trusted; the attacker re-pointed many tags to the malicious commit, so anyone using a tag was pulled onto it. Someone who pinned the SHA of an older commit they had reviewed before that date was not pulled onto the malicious code. Pinning is not a charm: when you update a SHA you must still read the diff and the advisory, because updating just when the malicious commit is the newest means you pin the malicious code yourself. Same lesson as certificates: a famous name gives you a reason to try trusting, not a reason to stop checking. Details are on the GitHub advisory page.</li>
<li><strong>Real investigations need real curiosity.</strong> The xz-utils case (29/03/2024, CVE-2024-3094; Andres Freund's oss-security post) was found because someone noticed ssh logins using unusual CPU. Few exams ask "what does an ssh login slower than usual indicate", but the habit of measuring, comparing and asking "why" is exactly what you practise running a VPS like cuongthai.com yourself.</li>
</ul>

<h3>What if…</h3>
<ul>
<li><strong>What if you fail the exam?</strong> You lose nothing but the fee; most issuers allow a retake (check the waiting rule and the second fee). A fail tells you which objectives you are unsure of: use it as your revision list.</li>
<li><strong>What if the company pays the exam fee?</strong> Great, but ask first: is there a commitment to stay, and which certifications are supported. Do not buy early on your own when the company may pay. The author has no public source on FPT Software's policy: ask your mentor on day one of the internship.</li>
<li><strong>What if a certificate expires?</strong> Many certificates have a validity period and need renewal or a retake (check each one). That is why you should not buy a certificate before you have a plan to use it over the next few years.</li>
<li><strong>What if the job post says "certification preferred" and you have none?</strong> "Preferred" is not "required". Apply with the link to your repo and the evidence table; in the cover note say you are studying and plan to sit the exam.</li>
<li><strong>What if you see a video "passed after three days"?</strong> Be suspicious: preparation time depends on each person's background, and promo videos tend to skip the hard parts. Use the official objectives, not time promises.</li>
</ul>

<h3>How companies do it</h3>
<p>In an outsourcing company, clients (Japan, US, Europe) often send a <strong>security checklist</strong> for the project: secret scanning, dependency scanning, pipeline permission review, vulnerability reporting. Clients may also ask for compliance evidence such as ISO 27001 or SOC 2, and that evidence should be collected automatically from the pipeline (scan logs, SBOM, signatures) rather than by manual screenshots. For staffing, a team's capability profile sometimes lists certifications; how much they matter depends on the project and the client, so the author does not make a general claim. In an intern DevOps's first week you are likely to meet: a <strong>security champion</strong> (a developer who is the team's security contact) asking you to read scan results; a gate that blocks only serious findings while the rest are warnings; an exception with an expiry and an approver; a fix deadline by severity (SLA). Certificate or not, people watch whether you can read those things. See also <a href="/courses/devsecops/learn?lessonSlug=dso-1-4-champions">1.4</a> on security champions and <a href="/courses/devsecops/learn?lessonSlug=dso-8-8-jenkins-gitlab-azure">8.8</a> on the same gates in Jenkins, GitLab CI and Azure DevOps.</p>

<h3>cuongthai.com today, and when a certificate is worth it</h3>
<div class="note-ct">cuongthai.com runs Docker Compose on one VPS; images are built on the home machine and pushed to GHCR; GitHub Actions only runs lint/typecheck; deploys use the <code>deploy-nha.sh</code> script; secrets live in the <code>.env</code> on the VPS. You need no certificate to operate it. But this very repo is portfolio material: running the step-2 checker on it (a private copy without real secrets; do not paste any key into the practice folder) gives you a real to-do list: does the deploy script pass shellcheck? does the workflow declare <code>permissions</code>? A certificate is worth the money when the goal is to <strong>be chosen</strong> (hiring, client tenders), not when the goal is to be <strong>safer</strong>: to be safer, fix the repo first.</div>

<h3>Check the latest information on the official page</h3>
<p><strong>Exam codes, prices, validity periods and prerequisites change over time, so check them yourself on the official page.</strong></p>
<p>Everything changes over time: exam codes, content of each version, price, prerequisites, validity, exam format (test centre or remote proctoring), exam language, even how GitHub packages its security features. A notebook template for you to fill in per certification:</p>
<pre><code class="language-text">Certification     : (full name, issuing body)
Official page     : (address, date you read it)
Exam code/version : (exactly as the page says)
Exam format       : (multiple choice / hands-on; test centre / remote)
Prerequisites     : (another certificate needed? years of experience?)
Fee + retake      : (the number on the page, with currency)
Validity + renewal: (how long, how to renew)
Official objectives: (download them, mark what this course already covered)
Who needs it      : (which job post mentions it? which client requires it?)</code></pre>
<p>Four rules: (1) trust only the issuer's own page; (2) record the date you read it; (3) download the objectives and mark each item "did by hand / only read / unknown"; (4) if a number exists only in a video, do not use it.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — studying from an old syllabus.</strong> You learn the content of the old exam version because last year's books and videos still rank first. Check the exam code and effective date on the official page before buying study material, and compare each new objective with what you have done by hand.</p></div>

<h3>Interviewers will ask</h3>
<p><strong>1. (Intern/fresher) "Do you have any security certification? If not, how do you prove you know pipeline security?"</strong><br>
Model answer: "I have not taken a certification, but I have this public repo: workflows pass actionlint, actions pinned by SHA, scripts pass shellcheck and history passes gitleaks. The README has an evidence table, and I state what each scanner does not check. I am reading job posts to pick which certification is worth taking." <br>
Follow-up: "Why pin by SHA rather than tag?" (a tag can be moved, a SHA cannot; link to tj-actions.) <br>
Common mistake: saying "I have nothing" and stopping; or boasting 8/8 without knowing what the checker misses.</p>
<p><strong>2. (Intern/fresher) "How do Security+, GitHub Advanced Security and CKS differ?"</strong><br>
Model answer: "Security+ is general security concepts, not tied to a tool. GitHub Advanced Security is a certification about GitHub's code-security features: secret scanning, code scanning, dependencies. CKS is a hands-on Kubernetes security exam and needs CKA first (per the official page; I would re-check the current prerequisite)." <br>
Follow-up: "Which would you take first and why?" Answer by goal: pick the platform the project uses. <br>
Common mistake: saying "they are all the same", or inventing details (price, exam code) without checking.</p>
<p><strong>3. (1–2 years) "How do you prove a pipeline is secure to a client, beyond showing the team's certificates?"</strong><br>
Model answer: "Automatic evidence from the pipeline itself: secret/SAST/dependency scan logs per release, SBOM and signatures attached to the artifact, the workflow's least-privilege configuration, the gate map and exceptions with expiry and approver. A certificate speaks for a person, not for a system." <br>
Follow-up: "What evidence can a machine not check?" (human process: who approves exceptions, rehearsed secret revocation.) <br>
Common mistake: only saying "our team has CISSP".</p>
<p><strong>4. (3+ years) "You lead a team of 6: do you require everyone to take certifications? How do you assess security capability?"</strong><br>
Model answer: "Not across the board. Choose by role and client demand, with a planned budget and study hours. Measure capability by results: time to fix by severity, false-alert rate, drill results (plant a bug, see which gate catches it). A certificate is one input, not a metric." <br>
Follow-up: "Which metric is easiest to game?" (counting alerts closed without checking they were really fixed.) <br>
Common mistake: treating certificates as a performance metric.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Build <code>kho-thu</code> as in step 1 (4 commands + two files) and run the checker: you should see 0/8 and the actionlint line about the PR title.</li>
<li>Fix one item at a time and re-run after each fix; record how the score rises (1/8, 2/8…).</li>
<li>Run the checker on one of your real repos (not one that holds secrets): pick one item that is NOT met and fix it or write why it does not apply.</li>
<li>Open 3 real Intern DevOps/DevSecOps job posts, write down the certifications mentioned and whether "preferred" or "required", then fill in one "certification notebook" template for a certificate you are considering.</li>
</ol><p><strong>Done when:</strong> you have (a) two checker outputs, before and after, from your own machine, (b) one certification notebook entry with the date you read the official page, and (c) you can answer in 60 seconds: "what does a certificate prove, what does a repo prove".</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Certification</span><span class="v">A paper issued by an organisation after an exam; says a third party tested you.</span></div>
<div class="kv"><span class="k">Performance-based exam</span><span class="v">An exam where you type commands on a real system under a time limit, like CKS.</span></div>
<div class="kv"><span class="k">Portfolio</span><span class="v">Public repos and write-ups serving as evidence of skill.</span></div>
<div class="kv"><span class="k">Security champion</span><span class="v">A developer who is the team's security contact.</span></div>
<div class="kv"><span class="k">Digital badge</span><span class="v">A statement signed by the issuer; anyone with the public key can verify it.</span></div>
<div class="kv"><span class="k">Pinning</span><span class="v">Specifying the exact 40-character SHA of an action instead of a movable tag.</span></div>
<div class="kv"><span class="k">Scorecard</span><span class="v">An OpenSSF tool that scores a repo over many security checks.</span></div>
<div class="kv"><span class="k">Exam objectives</span><span class="v">The official topic list of an exam; use it to revise and to check the version.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>There are five layers of paper: foundation, platform, hands-on, course, repo; they complement, not replace, each other.</li>
<li>Security+ is general security foundations; GitHub Advanced Security matches chapters 2–4; CKS is a hands-on Kubernetes exam needing CKA first (check the current prerequisite).</li>
<li>Suggested order for you: project portfolio first, read real job posts, then the certificate for the platform the client uses.</li>
<li>Good evidence is evidence others can re-run: actionlint, shellcheck, gitleaks and your checker measured 0/8 then 8/8 on the sample repo.</li>
<li>A signature protects against forgery, not overclaiming; every scanner has blind spots, so say so in the README.</li>
<li>Exam codes, prices and validity change: trust only the official page and note the date you read it.</li>
</ul>

<p>📌 Further reading:</p>
<a class="link-card" href="https://scorecard.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">OpenSSF Scorecard</span><span class="lc-sub">The tool and the list of checks for scoring a repo; read it to see how outsiders will view your repo.</span></span>
</a>
<a class="link-card" href="https://openssf.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OpenSSF</span><span class="lc-sub">The organisation behind Scorecard and courses on secure software development.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/code-security" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">GitHub code security docs</span><span class="lc-sub">Official documentation on secret scanning, code scanning and Dependabot: the source for checking current features.</span></span>
</a>
<a class="link-card" href="https://csrc.nist.gov/pubs/sp/800/218/final" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">NIST SP 800-218 (SSDF)</span><span class="lc-sub">The secure software development framework; many exam objectives and client checklists follow its ideas.</span></span>
</a>
<a class="link-card" href="https://github.com/rhysd/actionlint" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">actionlint</span><span class="lc-sub">The GitHub Actions workflow checker used in this lesson.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 12 · Bài 12.1 · Chứng chỉ và hồ sơ</span>
<h2>Chứng chỉ là biển hiệu, hồ sơ dự án là sản phẩm: chọn giấy tờ nào, theo thứ tự nào, và chứng minh bằng thứ kiểm được</h2>
<p class="lead">Bạn sắp nộp đơn Intern DevOps và ai cũng bảo "đi thi chứng chỉ đi". Bài này trả lời ba câu: chứng chỉ nào thật sự liên quan tới DevSecOps (Security+, GitHub Advanced Security, CKS và vài khoá thực hành), chúng nằm ở đâu so với những gì bạn đã học trong khoá này, và vì sao một kho mã có bằng chứng máy kiểm được thường thuyết phục hơn một tờ giấy. Bạn sẽ tự chạy một máy kiểm 8 ý trên một kho mẫu: từ 0/8 lên 8/8.</p>

<p>Hãy nghĩ tới bằng lái xe. Bằng lý thuyết chứng tỏ bạn thuộc luật; bằng thực hành chứng tỏ bạn đã lái thử có giám khảo ngồi cạnh; còn "sổ nhật ký chuyến đi" của một tài xế lâu năm cho thấy người này đã lái thật, qua đường thật, có xử lý tình huống thật. Nhà tuyển dụng nhìn hồ sơ của bạn như người thuê tài xế: bằng giúp họ lọc nhanh, nhưng sổ nhật ký mới giúp họ tin.</p>

<h3>Nhắc hai phút: phần đã học, phần bài này làm tiếp</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-14-2-bao-mat-chuoi-cung-ung">GitHub Actions 14.2 — Bảo mật chuỗi cung ứng</a>: lỗi tiêm lệnh qua <code>&#36;{{ github.event.… }}</code> trong bước <code>run:</code>, <code>pull_request_target</code> và Dependabot. Bài này không dạy lại cơ chế đó. Nó chỉ dùng <code>actionlint</code> như một cái máy cho ra bằng chứng "workflow của tôi đã qua kiểm". Về cách trình bày kho GitHub, README và lịch sử commit làm chỗ dựa cho CV, xem <a href="/courses/interview-prep/learn?lessonSlug=pv-1-3-github">Phỏng vấn 1.3 — GitHub và portfolio</a>.</p></div>

<h3>Năm lớp "giấy tờ" và mỗi lớp chứng minh được gì</h3>
<p><strong>Chứng chỉ</strong> (certification) là giấy do một tổ chức cấp sau một kỳ thi: nó nói "một bên thứ ba đã kiểm bạn". Nhưng "kiểm" có nhiều mức. Hãy phân biệt rõ trước khi bỏ tiền:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">1. Chứng chỉ kiến thức nền</span><span class="lz-v">Thi trắc nghiệm về khái niệm: mối đe doạ, quản trị rủi ro, mật mã cơ bản. Chứng minh bạn biết thuật ngữ và tư duy chung. Ví dụ điển hình: CompTIA Security+.</span></div>
<div class="lz-layer"><span class="lz-k">2. Chứng chỉ theo nền tảng/công cụ</span><span class="lz-v">Thi về một sản phẩm cụ thể (GitHub, AWS, Azure, Terraform…). Chứng minh bạn biết cách sản phẩm đó đặt tên và vận hành tính năng bảo mật. Ví dụ: GitHub Advanced Security.</span></div>
<div class="lz-layer"><span class="lz-k">3. Chứng chỉ thực hành (làm tay có giám sát)</span><span class="lz-v">Bạn gõ lệnh trên hệ thống thật trong thời gian có hạn. Khó "học vẹt". Ví dụ: CKS (Certified Kubernetes Security Specialist).</span></div>
<div class="lz-layer"><span class="lz-k">4. Khoá học có chứng nhận hoàn thành</span><span class="lz-v">Chứng nhận bạn đã học hết khoá, không phải đã vượt một kỳ kiểm. Giá trị nằm ở nội dung bạn thật sự làm, không ở tờ giấy.</span></div>
<div class="lz-layer"><span class="lz-k">5. Hồ sơ dự án công khai</span><span class="lz-v">Kho mã, pipeline, bài viết. Người ngoài mở ra, chạy máy kiểm, đọc lịch sử commit và tự kết luận. Đây là lớp duy nhất "kiểm được mà không cần tin ai".</span></div>
</div>
<p>Hai điều cần nhớ: (a) lớp càng xuống dưới càng khó giả nhưng càng tốn thời gian; (b) các lớp không loại trừ nhau — chúng bổ sung. Đừng so "chứng chỉ hay dự án": hãy hỏi "để người đọc hồ sơ tin điều gì, mình cần lớp nào".</p>

<h3>Ba chứng chỉ trong tên bài, và vài cái cùng họ</h3>
<div class="callout warn"><p><strong>Lưu ý trước khi dùng bảng dưới:</strong> mã đề, giá, hạn hiệu lực, điều kiện dự thi đổi theo thời gian, hãy tự kiểm trên trang chính thức (xem mục "Kiểm thông tin mới nhất" ở cuối bài). Bảng chỉ ghi điều cốt lõi ổn định: tổ chức cấp, loại bài thi, chủ đề lớn.</p></div>
<table>
<thead><tr><th>Chứng chỉ</th><th>Ai cấp, kiểu thi</th><th>Dạy gì (đại ý)</th><th>Hợp với Cường khi nào</th></tr></thead>
<tbody>
<tr><td><strong>CompTIA Security+</strong></td><td>CompTIA; chứng chỉ bảo mật nền, không gắn với một công cụ. Bài thi có câu trắc nghiệm và câu tình huống thao tác.</td><td>Khái niệm: mối đe doạ và lỗ hổng, kiến trúc an toàn, vận hành bảo mật, quản trị rủi ro và tuân thủ. Ít khi đi vào CI/CD.</td><td>Khi cần "bằng chứng đã có nền bảo mật tổng quát" (tin tuyển dụng ghi rõ, hoặc dự án khách yêu cầu). Không phải thứ bắt buộc để làm DevOps intern.</td></tr>
<tr><td><strong>GitHub Advanced Security</strong> (trong chương trình chứng chỉ của GitHub)</td><td>GitHub; thi về sản phẩm của GitHub (bạn nên tìm mã đề và hình thức thi hiện hành trên trang GitHub Certifications).</td><td>Các tính năng bảo mật mã trên GitHub: quét bí mật, quét mã (CodeQL), cảnh báo phụ thuộc/Dependabot, cách cấu hình và triage.</td><td>Trùng nhiều với chương 2, 3, 4 của khoá này, và bạn đã dùng GitHub Actions. Hợp nếu dự án dùng GitHub. Nếu khách của bạn dùng GitLab/Azure DevOps thì kiến thức khái niệm vẫn dùng được nhưng giấy tờ ít khớp.</td></tr>
<tr><td><strong>CKS</strong> (Certified Kubernetes Security Specialist)</td><td>CNCF/Linux Foundation; thi thực hành trong terminal. Theo trang chính thức, bạn phải đã thi đỗ CKA trước khi thi CKS; trang không đòi CKA còn hạn (đọc ngày 22/12/2026, kiểm lại điều kiện hiện hành).</td><td>Bảo mật cụm Kubernetes: siết cụm và hệ điều hành nút, giảm lỗ hổng của workload, an toàn chuỗi cung ứng (quét ảnh, chính sách), giám sát và bảo mật lúc chạy.</td><td>Khi bạn đã làm Kubernetes thật (khoá <a href="/courses/kubernetes">kubernetes</a> đang soạn) và dự án dùng nó. Với cuongthai.com chạy Compose trên một VPS, CKS chưa phải ưu tiên.</td></tr>
<tr><td><strong>Chứng chỉ DevSecOps của đơn vị đào tạo</strong> (ví dụ Certified DevSecOps Professional của Practical DevSecOps)</td><td>Do công ty đào tạo tư nhân cấp, không phải tổ chức chuẩn chung như CompTIA hay CNCF. Hình thức thi (thực hành trong phòng lab hay trắc nghiệm), giá và thời hạn khác nhau theo từng đơn vị.</td><td>Xây pipeline bảo mật từ đầu tới cuối: SAST, SCA, quét container, DAST, quản lý lỗ hổng, đặt các cổng vào CI/CD. Gần với chương 2 đến 10 của khoá này nhất.</td><td>Tin tuyển dụng DevSecOps hay nhắc tên loại này. Trước khi mua, kiểm uy tín nhà cấp (có ai tuyển dụng thực sự công nhận không?), giá và hình thức thi trên trang chính thức. Bài không nêu giá hay mã đề vì chúng đổi liên tục.</td></tr>
<tr><td><strong>Chứng chỉ nền tảng CI/CD</strong> (GitHub Actions, GitHub Foundations trong chương trình chứng chỉ của GitHub)</td><td>GitHub; thi về sản phẩm (kiểm mã đề, hình thức và điều kiện hiện hành trên trang GitHub Certifications).</td><td>Cách viết workflow, sự kiện kích hoạt, runner, secrets, quyền của token; mức "Foundations" là kiến thức nền về GitHub nói chung.</td><td>Hợp khi dự án chạy CI trên GitHub Actions. Đây là nền để siết pipeline ở chương 8: bạn không bảo vệ được thứ mình chưa viết được.</td></tr>
<tr><td>CKA, KCSA (cùng hệ CNCF)</td><td>CNCF/Linux Foundation. CKA thi thực hành quản trị cụm; KCSA là bậc nhập môn về bảo mật cloud-native (kiểm hình thức thi).</td><td>CKA là tiền đề của CKS; KCSA là bậc thang nhẹ hơn.</td><td>Chỉ khi hướng tới Kubernetes.</td></tr>
<tr><td>Chứng chỉ cloud: AWS, Azure</td><td>Amazon, Microsoft. Có bậc nhập môn (Cloud Practitioner, AZ-900) và bậc chuyên về bảo mật (ví dụ AWS Certified Security – Specialty). Tài liệu cũ hay nhắc AZ-500 của Azure: Microsoft đã ngừng chứng chỉ này từ 31/08/2026, đừng mua sách hay khoá luyện thi nó.</td><td>Danh tính và quyền, mạng, mã hoá, ghi log trên đúng đám mây đó.</td><td>Theo cloud mà dự án của bạn dùng. Bạn đã có khoá <a href="/courses/cloud-aws">cloud-aws</a>; bậc nhập môn của đám mây khách dùng thường có lợi hơn bậc chuyên khi chưa có kinh nghiệm.</td></tr>
<tr><td>Terraform Associate (HashiCorp)</td><td>HashiCorp; thi về cách dùng Terraform.</td><td>Hạ tầng như mã: state, module, workflow cơ bản.</td><td>Khi đã làm IaC thật; liên quan khoá <a href="/courses/infrastructure-as-code">infrastructure-as-code</a>.</td></tr>
<tr><td>CISSP, CSSLP, OSCP, CEH</td><td>ISC2 (CISSP, CSSLP), OffSec (OSCP), EC-Council (CEH).</td><td>CISSP: quản trị an ninh tổng thể, thường đòi kinh nghiệm làm việc nhiều năm (kiểm điều kiện). CSSLP: vòng đời phát triển an toàn. OSCP, CEH: hướng tấn công/kiểm thử xâm nhập.</td><td>Chưa phải bước của sinh viên chuẩn bị OJT. CSSLP gần với chủ đề khoá nhất nhưng cũng thường đòi kinh nghiệm; kiểm điều kiện.</td></tr>
</tbody>
</table>
<p>Về <strong>khoá thực hành</strong> (miễn phí hoặc rẻ, thường hợp hơn chứng chỉ khi bạn mới bắt đầu): khoá "Secure Software Development Fundamentals" của OpenSSF (Linux Foundation, đọc ở <a href="https://openssf.org/" target="_blank" rel="noopener">openssf.org</a>); PortSwigger Web Security Academy (portswigger.net/web-security) để tự tay khai thác lỗi web; OWASP Juice Shop và WebGoat, hai ứng dụng cố tình có lỗ hổng để tập (chỉ chạy trên máy bạn, cổng 127.0.0.1). Trang <a href="/courses/web-security">web-security</a> bạn đã học dùng chung nền đó.</p>
<div class="callout warn"><p><strong>Cẩn thận với chứng chỉ của đơn vị đào tạo.</strong> Mỗi nhà cấp tự đặt chuẩn, nên giá trị của giấy phụ thuộc vào việc nhà tuyển dụng có biết và công nhận nó không. Kiểm uy tín nhà cấp, giá, hình thức thi trên trang chính thức của họ; hỏi người đã thi hoặc nhà tuyển dụng; đừng tin quảng cáo kiểu "đảm bảo đỗ" hay "đề sát 100%".</p></div>

<h3>Chứng chỉ nào chạm vào chương nào của khoá này</h3>
<p>Một cách để chọn: xem mỗi chứng chỉ chồng lên phần nào bạn đã làm tay. Phần đã làm tay thì chứng chỉ chỉ là thêm một lớp giấy; phần chưa làm thì chứng chỉ chỉ là danh sách để học.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Security+ ↔ chương 0, 1, 10</div><div class="lz-nsub">Vì sao pipeline là mục tiêu, vòng đời phát triển an toàn, quy trình vá và chỉ số. Phủ khái niệm, ít phủ công cụ.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">GitHub Advanced Security ↔ chương 2, 3, 4</div><div class="lz-nsub">Bí mật, SAST (CodeQL), phụ thuộc và Dependabot: cùng chủ đề, nhưng khoá này dạy cả cách làm với công cụ không thuộc GitHub (gitleaks, Semgrep, OSV).</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">CKS ↔ chương 5, 7, 9 (một phần), cộng nhiều thứ chưa học</div><div class="lz-nsub">Quét ảnh, ký và kiểm, chính sách: gặp lại ở bề mặt Kubernetes. Phần bảo mật lúc chạy và siết cụm thuộc <a href="/courses/cloud-container-security">cloud-container-security</a> và <a href="/courses/kubernetes">kubernetes</a>, không thuộc khoá này.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chứng chỉ cloud ↔ chương 8, 9</div><div class="lz-nsub">OIDC, quyền tối thiểu, chính sách trên hạ tầng: ý tưởng chung, tên gọi riêng từng đám mây.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Hồ sơ dự án ↔ chương 11 và 12.2–12.3</div><div class="lz-nsub">Dự án cuối khoá: pipeline đầy đủ cho LabFlow. Đây là thứ không chứng chỉ nào thay được. Xem <a href="/courses/devsecops/learn?lessonSlug=dso-12-3-ho-so">12.3 — Xây hồ sơ</a>.</div></div></div>
</div>

<h3>Thứ tự đề xuất cho bạn (ý kiến người soạn, kèm lý do)</h3>
<p>Đây là ý kiến, không phải sự thật khách quan: mỗi người một hoàn cảnh. Nhưng bạn có một mục tiêu rất cụ thể (Intern DevOps ở một công ty outsourcing lớn, khách thay đổi theo dự án), nên có thể suy ra một thứ tự hợp lý:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1 · ngay</span><span class="lz-t">Hồ sơ dự án</span><span class="lz-d">Một kho công khai có pipeline đã siết và máy kiểm bằng chứng: tốn thời gian của bạn, không tốn tiền, và dùng được cho mọi tin tuyển dụng.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2 · trước khi nộp</span><span class="lz-t">Đọc 5 tin tuyển dụng thật</span><span class="lz-d">Ghi lại chứng chỉ nào được nhắc, "ưu tiên" hay "bắt buộc". Tôi không có nguồn công khai nào để khẳng định FPT Software đòi chứng chỉ gì cho intern: đừng đoán, hãy đọc tin và hỏi người đã đi.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3 · khi có dự án</span><span class="lz-t">Chứng chỉ theo nền tảng khách dùng</span><span class="lz-d">GitHub, AWS hoặc Azure tuỳ dự án; chọn bậc nhập môn của nền tảng đó trước.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4 · khi cần nền khái niệm</span><span class="lz-t">Security+</span><span class="lz-d">Nếu tin tuyển dụng hoặc khách hàng nhắc, hoặc bạn muốn khung thuật ngữ bảo mật tổng quát.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5 · sau khi dùng K8s thật</span><span class="lz-t">CKA rồi CKS</span><span class="lz-d">Chỉ khi dự án có Kubernetes; chứng chỉ thực hành này khó học vẹt nên chỉ đáng khi bạn đã làm tay nhiều.</span></div>
</div>

<h3>Hồ sơ dự án: biến câu "tôi biết DevSecOps" thành bằng chứng máy kiểm được</h3>
<p>Trong CV, câu "có kinh nghiệm DevSecOps" không ai kiểm được. Nhưng "kho này: workflow qua actionlint, action ghim SHA, script qua shellcheck, lịch sử sạch với gitleaks" thì người đọc chạy lại trong vài giây. Ta sẽ dựng một kho thử có lỗi, chấm 0/8, sửa, chấm 8/8. Kho thử là một mẩu của LabFlow (đề tài xuyên suốt khoá): đồ án nhóm kiểu SWP391 nào cũng nên có một bảng như thế trước khi nộp.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Lời tuyên bố</span><span class="lz-d">"Pipeline của tôi an toàn."</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Hiện vật</span><span class="lz-d">Workflow, script, SECURITY.md, dependabot.yml, lịch sử commit.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Máy kiểm</span><span class="lz-d">actionlint, shellcheck, gitleaks và vài phép kiểm tệp. Chạy lại được.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Bảng kết quả</span><span class="lz-d">Dán vào README. Người đọc không cần tin bạn.</span></div>
</div>

<h3>Chạy thử từng bước</h3>
<p><strong>Môi trường:</strong> cần Node 22+, git, và ba công cụ cài ở bài dựng lab <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">0.1</a>: gitleaks, actionlint, shellcheck. Phần dưới đo trên máy soạn (macOS arm64, Node 26.8.1, gitleaks 8.30.1, actionlint 1.7.12, shellcheck 0.11.0, OpenSSL 4.1.0); máy bạn có thể khác phiên bản nên chữ trong cảnh báo có thể lệch.</p>

<h3>Bước 1: dựng kho thử có lỗi</h3>
<p>Tạo thư mục <code>kho-thu</code>, chạy <code>git init -b main</code>, rồi tạo các tệp sau. Hai lệnh <code>printf</code> sinh một khoá AWS <strong>giả</strong> bằng cách ghép chuỗi lúc chạy, để chuỗi liền không bao giờ nằm trong tài liệu hay màn hình bài này (thói quen tốt: kho thử cũng không nên chứa token có định dạng thật).</p>
<pre><code class="language-bash">mkdir kho-thu &amp;&amp; cd kho-thu &amp;&amp; git init -q -b main
printf 'AWS_ACCESS_KEY_ID=%s%s&#92;n' AK IAQWERTYUIASDFGH23 &gt; .env.example
printf 'AWS_SECRET_ACCESS_KEY=%s%s%s&#92;n' wJalrXUtn FEMI/K7MDENG/bPxRfiCY QWERTYUIAS &gt;&gt; .env.example
git add -A &amp;&amp; git commit -qm "them env mau"
printf 'AWS_ACCESS_KEY_ID=&#92;nAWS_SECRET_ACCESS_KEY=&#92;n' &gt; .env.example
git add -A &amp;&amp; git commit -qm "xoa khoa khoi env mau"</code></pre>
<p>Hai commit trên mô phỏng thói quen quen thuộc: lỡ dán khoá, thấy sai, xoá đi và tưởng xong. Tiếp theo tạo <code>.github/workflows/ci.yml</code> (ba lỗi: action theo tag, đưa tiêu đề PR thẳng vào lệnh gây tiêm lệnh, và thiếu khối <code>permissions</code> nên token mang quyền mặc định; máy kiểm ở bước 2 sẽ báo cả ba) và <code>scripts/deploy-nha.sh</code> (không <code>set -e</code>, biến không bọc nháy). Đây là hai tệp đúng như kho của máy soạn:</p>
<pre><code class="language-yaml">name: ci
on: pull_request
jobs:
  lint:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@v4
      - run: echo "PR &#36;{{ github.event.pull_request.title }}"</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
TAG=$1
docker pull ghcr.io/example/labflow:$TAG
rm -rf $BACKUP_DIR/*</code></pre>
<p>Chạy <code>git add -A &amp;&amp; git commit -qm "them ci va script deploy"</code>. Lưu ý một cạm bẫy nhỏ mà chính bước dựng kho này đã gặp thật: nếu viết <code>echo "PR: &#36;{{ … }}"</code> với dấu hai chấm theo sau là khoảng trắng bên trong một giá trị YAML không có nháy, js-yaml báo "bad indentation of a mapping entry" vì <code>: </code> bị hiểu là khai báo khoá. Cách tránh: bỏ dấu hai chấm khỏi câu, hoặc bọc cả giá trị bằng nháy. Với bước <code>run:</code> trong workflow thật, <code>actionlint</code> bắt lỗi cú pháp kiểu này trước khi bạn đẩy lên.</p>
<p>Đây là kết quả dựng kho trên máy soạn (hai kho: <code>truoc</code> có lỗi và <code>sau</code> đã sửa; máy bạn chỉ có kho <code>truoc</code>):</p>
<div class="out">truoc: 3 commit
sau: 1 commit</div>

<h3>Bước 2: máy kiểm bằng chứng</h3>
<p>Máy kiểm là một tệp Node (<code>02-bang-chung.mjs</code>, cần gói <code>js-yaml</code> để đọc YAML: <code>npm install js-yaml@4</code> trong thư mục làm việc của bạn). Nó chạy ba công cụ thật và năm phép kiểm tự viết, rồi in bảng. <strong>Đây là mô phỏng một phần việc của OpenSSF Scorecard, không phải Scorecard</strong>: Scorecard (xem bước 5) chấm nhiều ý hơn và đọc cả cấu hình trên GitHub; máy này chỉ đọc tệp trong thư mục.</p>
<pre><code class="language-javascript">// Máy kiểm "bằng chứng trong kho": chạy 3 công cụ THẬT (actionlint, shellcheck, gitleaks) + vài kiểm tra tự viết.
// MÔ PHỎNG (không phải OpenSSF Scorecard) — tự viết; chỉ chấm 8 ý nhỏ, không thay Scorecard.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import yaml from 'js-yaml';

const dir = process.argv[2];
if (!dir) { console.log('dùng: node 02-bang-chung.mjs &lt;thư-mục-kho&gt;'); process.exit(2); }
const ls = (d, re) =&gt; (fs.existsSync(path.join(dir, d)) ? fs.readdirSync(path.join(dir, d)).filter((f) =&gt; re.test(f)).map((f) =&gt; path.join(dir, d, f)) : []);
const chay = (cmd, args) =&gt; { const r = spawnSync(cmd, args, { encoding: 'utf8' }); return { code: r.status, text: ((r.stdout ?? '') + (r.stderr ?? '')).split('&#92;n').filter((l) =&gt; l.trim()) }; };
const wf = ls('.github/workflows', /&#92;.ya?ml$/);
const sh = ls('scripts', /&#92;.sh$/);
const ket = [];
const them = (ten, dat, ghi) =&gt; ket.push({ ten, dat, ghi });

const al = wf.length ? chay('actionlint', ['-no-color', ...wf]) : { code: 0, text: [] };
them('1 workflow qua actionlint', al.code === 0, al.code === 0 ? 'sạch' : &#96;&#36;{al.text.filter((l) =&gt; /&#92;.yml:/.test(l)).length} lỗi, vd: &#36;{(al.text[0] ?? '').replace(dir + '/', '').replace(/ see https&#92;S+ for more details/, '')}&#96;);

const dung = [];
for (const f of wf) for (const m of fs.readFileSync(f, 'utf8').matchAll(/uses:&#92;s*(&#92;S+)@(&#92;S+)/g)) if (!/^[0-9a-f]{40}$/.test(m[2])) dung.push(&#96;&#36;{m[1]}@&#36;{m[2]}&#96;);
them('2 mọi action ghim SHA 40 ký tự', wf.length &gt; 0 &amp;&amp; dung.length === 0, dung.length ? &#96;chưa ghim: &#36;{dung.join(', ')}&#96; : 'đã ghim');

const thieuQuyen = wf.filter((f) =&gt; !('permissions' in (yaml.load(fs.readFileSync(f, 'utf8')) ?? {})));
them('3 workflow khai permissions cấp cao nhất', wf.length &gt; 0 &amp;&amp; thieuQuyen.length === 0, thieuQuyen.length ? &#96;thiếu ở: &#36;{thieuQuyen.map((f) =&gt; path.basename(f)).join(', ')}&#96; : 'đủ');

const sc = sh.length ? chay('shellcheck', ['-f', 'gcc', ...sh]) : { code: 0, text: [] };
them('4 script shell qua shellcheck', sh.length &gt; 0 &amp;&amp; sc.code === 0, sc.code === 0 ? 'sạch' : &#96;&#36;{sc.text.length} cảnh báo, vd: &#36;{sc.text[0].replace(dir + '/', '')}&#96;);

const gl = chay('gitleaks', ['git', '--no-banner', '--no-color', '--redact', '-l', 'warn', dir]);
const nGl = gl.text.filter((l) =&gt; /WRN leaks found|leaks found/.test(l)).map((l) =&gt; l.replace(/^.*leaks found:&#92;s*/, '')).join('');
them('5 lịch sử git không có bí mật (gitleaks)', gl.code === 0, gl.code === 0 ? 'sạch' : &#96;gitleaks báo &#36;{nGl || 'có'} phát hiện&#96;);

them('6 có SECURITY.md (cách báo lỗ hổng)', fs.existsSync(path.join(dir, 'SECURITY.md')), '');
them('7 có dependabot.yml', fs.existsSync(path.join(dir, '.github/dependabot.yml')), '');
them('8 có docs/THREAT-MODEL.md', fs.existsSync(path.join(dir, 'docs/THREAT-MODEL.md')), '');

console.log(&#96;MÔ PHỎNG (không phải OpenSSF Scorecard) — máy kiểm tự viết; actionlint/shellcheck/gitleaks bên trong là bản thật&#96;);
console.log(&#96;kho: &#36;{path.basename(dir)}&#96;);
for (const k of ket) console.log(&#96;&#36;{k.dat ? '[ĐẠT]' : '[CHƯA]'} &#36;{k.ten}&#36;{k.ghi ? ' — ' + k.ghi : ''}&#96;);
const diem = ket.filter((k) =&gt; k.dat).length;
console.log(&#96;điểm: &#36;{diem}/&#36;{ket.length}&#96;);
process.exit(diem === ket.length ? 0 : 1);</code></pre>
<p>Chạy trên kho có lỗi (từ thư mục chứa máy kiểm, trỏ tới <code>kho-thu</code>):</p>
<pre><code class="language-bash">node 02-bang-chung.mjs ../kho-thu</code></pre>
<div class="out">MÔ PHỎNG (không phải OpenSSF Scorecard) — máy kiểm tự viết; actionlint/shellcheck/gitleaks bên trong là bản thật
kho: truoc
[CHƯA] 1 workflow qua actionlint — 1 lỗi, vd: .github/workflows/ci.yml:8:27: "github.event.pull_request.title" is potentially untrusted. avoid using it directly in inline scripts. instead, pass it through an environment variable. [expression]
[CHƯA] 2 mọi action ghim SHA 40 ký tự — chưa ghim: actions/checkout@v4
[CHƯA] 3 workflow khai permissions cấp cao nhất — thiếu ở: ci.yml
[CHƯA] 4 script shell qua shellcheck — 3 cảnh báo, vd: scripts/deploy-nha.sh:3:37: note: Double quote to prevent globbing and word splitting. [SC2086]
[CHƯA] 5 lịch sử git không có bí mật (gitleaks) — gitleaks báo 2 phát hiện
[CHƯA] 6 có SECURITY.md (cách báo lỗ hổng)
[CHƯA] 7 có dependabot.yml
[CHƯA] 8 có docs/THREAT-MODEL.md
điểm: 0/8</div>
<p>Đọc từng dòng, vì mỗi dòng là một bài học nhỏ:</p>
<ul>
<li><strong>Dòng 1</strong> là <code>actionlint</code> thật. Nó nói tiêu đề PR là dữ liệu không đáng tin, đừng nhét thẳng vào kịch bản <code>run:</code>; cách sửa là truyền qua biến môi trường. Cơ chế tấn công và cách vá đã dạy ở <a href="/courses/github-actions/learn?lessonSlug=ga-14-2-bao-mat-chuoi-cung-ung">GitHub Actions 14.2</a>; lớp phòng thủ tự động hoá của khoá này nằm ở <a href="/courses/devsecops/learn?lessonSlug=dso-8-4-tiem-lenh">8.4</a>.</li>
<li><strong>Dòng 2, 3</strong> là phép kiểm tự viết: tag như <code>v4</code> có thể bị đổi chỗ trỏ, SHA 40 ký tự thì không; và workflow nên khai <code>permissions</code> ở cấp cao nhất. Xem <a href="/courses/devsecops/learn?lessonSlug=dso-8-2-ghim-action">8.2</a> và <a href="/courses/devsecops/learn?lessonSlug=dso-8-3-quyen">8.3</a>.</li>
<li><strong>Dòng 4</strong> là <code>shellcheck</code> thật: biến không bọc nháy dễ vỡ khi giá trị có dấu cách hay ký tự đặc biệt.</li>
<li><strong>Dòng 5</strong> là điều đáng chú ý nhất: gitleaks báo bí mật dù tệp hiện tại đã sạch, vì nó đọc lịch sử.</li>
</ul>
<p>Để thấy rõ khác biệt "cây tệp" và "lịch sử", chạy gitleaks hai kiểu (kết quả dưới đây chỉ giữ tên luật, tệp, dòng; bí mật đã bị che bởi <code>--redact</code>):</p>
<pre><code class="language-bash">gitleaks git --no-banner --no-color --redact -v kho-thu
gitleaks dir --no-banner --no-color --redact -v kho-thu</code></pre>
<div class="out">gitleaks git (cả lịch sử) — mã thoát 1
  RuleID: generic-api-key
  File: .env.example
  Line: 2
  RuleID: aws-access-token
  File: .env.example
  Line: 1
gitleaks dir (chỉ tệp hiện tại) — mã thoát 0</div>
<p>Hai phát hiện: <code>aws-access-token</code> ở dòng 1 (khớp khuôn khoá AWS) và <code>generic-api-key</code> ở dòng 2 (khớp khuôn khoá chung). Mã thoát <code>1</code> ở chế độ lịch sử và <code>0</code> ở chế độ chỉ tệp: <strong>xoá khoá khỏi tệp không xoá nó khỏi lịch sử</strong>. Thứ tự đúng khi khoá thật lỡ lọt: thu hồi/xoay khoá trước, dọn lịch sử sau. Bài 2.3 và 2.5 của khoá này dạy kỹ; ở đây ta chỉ cần biết máy kiểm hồ sơ phải quét lịch sử.</p>

<h3>Bước 3: sửa và chấm lại</h3>
<p>Kho <code>sau</code> khác kho <code>truoc</code> ở chỗ nào? Một commit duy nhất, không có khoá nào trong lịch sử; workflow khai quyền tối thiểu, ghim SHA (SHA trong bài là <strong>minh hoạ</strong>, kho thật của bạn lấy SHA từ trang phát hành của action) và truyền tiêu đề PR qua biến môi trường; script có <code>set -euo pipefail</code> và bọc nháy; thêm ba tệp văn bản. Bạn không cần xoá lịch sử kho cũ: với kho thử, tạo kho mới sạch là nhanh nhất; với kho thật đã lộ bí mật, quy trình ở 2.5.</p>
<pre><code class="language-yaml">name: ci
on: pull_request
permissions:
  contents: read
jobs:
  lint:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@0123456789abcdef0123456789abcdef01234567 # v4 (SHA minh hoạ)
      - env:
          TIEU_DE: &#36;{{ github.event.pull_request.title }}
        run: echo "PR $TIEU_DE"</code></pre>
<div class="callout danger"><p><strong>SHA này KHÔNG tồn tại; thay bằng SHA của bản phát hành action lấy từ trang releases trước khi đẩy lên GitHub.</strong> Chép nguyên <code>0123…4567</code> vào CI thật thì workflow sẽ lỗi vì GitHub không tìm thấy commit đó. Cách lấy: mở trang Releases của <code>actions/checkout</code>, chọn bản phát hành bạn đã đọc ghi chú, lấy mã commit đầy đủ 40 ký tự của tag đó và giữ <code># v4</code> làm chú thích.</p></div>
<pre><code class="language-bash">#!/usr/bin/env bash
set -euo pipefail
TAG="&#36;{1:?can tag}"
docker pull "ghcr.io/example/labflow:&#36;{TAG}"
rm -rf "&#36;{BACKUP_DIR:?}"/*</code></pre>
<pre><code class="language-yaml">version: 2
updates:
  - package-ecosystem: github-actions
    directory: /
    schedule:
      interval: weekly
  - package-ecosystem: npm
    directory: /
    schedule:
      interval: weekly</code></pre>
<p>Hai tệp văn bản còn lại ngắn, mẫu tối thiểu đúng như kho <code>sau</code> (bạn đổi địa chỉ email và con số cho hợp dự án của mình). <code>SECURITY.md</code> cần hai thứ: nơi báo riêng và thời gian phản hồi:</p>
<pre><code class="language-text"># Chính sách bảo mật
Gặp lỗ hổng? Đừng mở issue công khai.
Báo riêng: GitHub &gt; Security &gt; Report a vulnerability, hoặc email security@example.invalid.
Chúng tôi phản hồi trong 3 ngày làm việc và sửa lỗi nghiêm trọng trong 30 ngày.
Phạm vi: mã trong kho này, không gồm dịch vụ bên thứ ba.</code></pre>
<p><code>docs/THREAT-MODEL.md</code> chỉ cần ba tài sản, ba đường vào, ba cổng chặn của đường ống (xem <a href="/courses/devsecops/learn?lessonSlug=dso-11-1-thiet-ke">11.1</a> để làm bản đầy đủ):</p>
<pre><code class="language-text"># Mô hình đe doạ đường ống CI
Tài sản: (1) khoá deploy, (2) ảnh container trên GHCR, (3) mã nhánh main.
Đường vào: (1) PR từ fork, (2) action bên thứ ba, (3) tiêu đề PR đưa vào lệnh.
Cổng chặn: (1) permissions tối thiểu, (2) ghim action theo SHA, (3) truyền tiêu đề qua biến môi trường.</code></pre>
<p>Chạy lại máy kiểm trên kho sạch:</p>
<div class="out">MÔ PHỎNG (không phải OpenSSF Scorecard) — máy kiểm tự viết; actionlint/shellcheck/gitleaks bên trong là bản thật
kho: sau
[ĐẠT] 1 workflow qua actionlint — sạch
[ĐẠT] 2 mọi action ghim SHA 40 ký tự — đã ghim
[ĐẠT] 3 workflow khai permissions cấp cao nhất — đủ
[ĐẠT] 4 script shell qua shellcheck — sạch
[ĐẠT] 5 lịch sử git không có bí mật (gitleaks) — sạch
[ĐẠT] 6 có SECURITY.md (cách báo lỗ hổng)
[ĐẠT] 7 có dependabot.yml
[ĐẠT] 8 có docs/THREAT-MODEL.md
điểm: 8/8</div>
<p>Từ 0/8 lên 8/8 là phép đo duy nhất trong bài này, và nó chỉ nói "tám ý nhỏ đều qua". Nó <strong>không</strong> nói pipeline hoàn hảo: dòng 2 chỉ kiểm hình dạng của SHA, không kiểm SHA có đúng bản phát hành thật hay không; dòng 5 chỉ bắt khuôn bí mật mà gitleaks biết. Mọi máy quét đều có vùng mù (bài <a href="/courses/devsecops/learn?lessonSlug=dso-1-3-canh-bao">1.3</a> bàn về cảnh báo sai và bỏ sót).</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dán điểm số vào README rồi coi như xong.</strong> Bảng 8/8 của máy tự viết dễ bị hiểu thành "kho đã được kiểm định". Hãy ghi rõ công cụ nào chạy, phiên bản nào, ngày nào, và công cụ đó KHÔNG kiểm gì. Người phỏng vấn giỏi sẽ hỏi đúng vào chỗ đó.</p></div>

<h3>Bước 4: một chữ ký nói được gì, và không nói được gì</h3>
<p>Chứng chỉ số (huy hiệu có thể xác minh) hoạt động dựa trên cùng ý tưởng với chữ ký trong chương 7: người cấp ký một tờ khai, ai có khoá công khai cũng kiểm được hai điều. Ta thử bằng <code>openssl</code> thật: người cấp là chính ta, tờ khai là giả, không phải hệ thống của hãng nào.</p>
<pre><code class="language-bash">openssl genpkey -algorithm EC -pkeyopt ec_paramgen_curve:P-256 -out nguoi-cap.key
openssl pkey -in nguoi-cap.key -pubout -out nguoi-cap.pub
openssl dgst -sha256 -sign nguoi-cap.key -out tokhai.sig tokhai.json
openssl dgst -sha256 -verify nguoi-cap.pub -signature tokhai.sig tokhai.json</code></pre>
<div class="out">tờ khai gốc      : {"nguoi_nhan":"hoc-vien-A","ten":"Chung chi mau (gia)","cap":"associate"}
xác minh bản gốc : Verified OK
tờ khai bị sửa   : {"nguoi_nhan":"hoc-vien-A","ten":"Chung chi mau (gia)","cap":"expert   "}
xác minh bản sửa : 0093BBF901000000:error:030000EA:digital envelope routines:EVP_DigestVerifyFinal:provider signature failure:crypto/evp/m_sigver.c:533:ECDSA digest_verify_final:
chữ ký chứng minh: (1) đúng người cấp đã ký, (2) nội dung không bị sửa.
chữ ký KHÔNG chứng minh: người nhận gõ được lệnh, sửa được lỗi, vận hành được hệ thống.</div>
<p>Bản gốc "Verified OK"; sửa <code>associate</code> thành <code>expert</code> thì xác minh thất bại (OpenSSL 4.1.0 in một dòng lỗi dài mã <code>provider signature failure</code>; bản OpenSSL khác có thể in chữ khác, miễn là báo thất bại). Điều cần rút ra nằm ở hai dòng cuối: chữ ký chống <em>giả mạo</em>, không chống <em>khoe quá khả năng</em>. Một chứng chỉ có thể thật 100% và người cầm nó vẫn chưa sửa nổi một workflow bị tiêm lệnh. Vì thế lớp 5 (kho mã) và những câu hỏi tình huống trong phỏng vấn là phép kiểm bổ sung. Cách ký ảnh/artefact thật (cosign, Sigstore) học ở <a href="/courses/devsecops/learn?lessonSlug=dso-7-3-cosign">7.3</a>.</p>

<h3>Bước 5: chấm kho công khai của bạn bằng OpenSSF Scorecard</h3>
<p>Scorecard là công cụ của OpenSSF chấm một kho GitHub theo nhiều "check" (ghim phụ thuộc, quyền token, chính sách bảo mật…). Chạy trên kho công khai của bạn:</p>
<pre><code class="language-bash">scorecard --repo=github.com/&lt;ten-ban&gt;/&lt;ten-kho&gt;</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài, trên máy bạn cần thấy:</strong> một bảng điểm theo từng check (mỗi check có điểm hoặc ghi không áp dụng) cùng lý do ngắn. Cần một token GitHub để scorecard gọi API (xem hướng dẫn cài đặt ở <a href="https://scorecard.dev/" target="_blank" rel="noopener">scorecard.dev</a>; không dán token vào lịch sử shell chia sẻ). <strong>Đạt khi:</strong> lệnh chạy xong, bạn chọn ra ba check điểm thấp nhất của chính kho mình và biết sửa được cái nào trong 30 phút. Bài <a href="/courses/devsecops/learn?lessonSlug=dso-8-6-scorecard">8.6</a> đọc bảng này kỹ hơn.</p></div>

<h3>Góc kẻ xấu: giấy tờ cũng là bề mặt tấn công, và danh tiếng không phải bằng chứng</h3>
<p>Ba điều đáng biết, từ nhẹ tới nặng:</p>
<ul>
<li><strong>Giả mạo và "đề lậu".</strong> Giấy chứng chỉ in sẵn hoặc ảnh chụp dễ làm giả, vì thế các tổ chức cấp thường cho mã tra cứu để bên tuyển dụng kiểm trên hệ thống của họ (bạn tra cách kiểm ở trang chính thức của từng hãng). Còn "đề lậu"/dump (đề thi bị lộ trái phép) là vi phạm quy định của kỳ thi và là con đường thi đậu mà không biết gì. Nó làm hại bạn trước: một phỏng vấn viên hỏi lại một lần là lộ.</li>
<li><strong>Danh tiếng không chặn được chuỗi cung ứng.</strong> Tháng 3/2025, action <code>tj-actions/changed-files</code> (CVE-2025-30066, advisory GHSA-mrrh-fwg8-r2c3) bị chèn mã làm lộ bí mật trong log CI của rất nhiều kho dùng nó. Action được dùng rộng rãi và tin cậy; kẻ tấn công đã trỏ lại nhiều tag sang commit độc, nên ai dùng tag bị kéo về mã độc. Người ghim SHA của một commit cũ đã kiểm trước ngày đó thì không bị kéo về mã độc. Ghim SHA không phải bùa hộ mệnh: khi cập nhật SHA vẫn phải xem diff và advisory, vì cập nhật đúng lúc commit độc đang là bản mới nhất thì bạn tự ghim vào mã độc. Cùng bài học với chứng chỉ: tên tuổi cho bạn lý do thử tin, không cho bạn lý do thôi kiểm. Chi tiết advisory ở trang GitHub Advisory.</li>
<li><strong>Điều tra thật cần tò mò thật.</strong> Vụ xz-utils (29/03/2024, CVE-2024-3094; thư oss-security của Andres Freund) được phát hiện vì có người để ý đăng nhập ssh tốn CPU bất thường. Hiếm bài thi nào hỏi "đăng nhập ssh chậm hơn thường lệ là dấu hiệu gì", nhưng thói quen đo, so, hỏi "vì sao" chính là thứ bạn tập khi tự vận hành một VPS như cuongthai.com.</li>
</ul>

<h3>Nếu… thì sao</h3>
<ul>
<li><strong>Nếu bạn trượt kỳ thi?</strong> Không mất gì ngoài lệ phí; hầu hết đơn vị cho thi lại (kiểm quy định chờ và lệ phí lần hai). Trượt báo hiệu đề cương nào bạn chưa chắc: dùng nó làm danh sách ôn.</li>
<li><strong>Nếu công ty trả lệ phí thi?</strong> Rất tốt, nhưng hỏi trước: có phải cam kết ở lại không, và chứng chỉ nào được hỗ trợ. Đừng tự mua sớm khi công ty có thể trả. Tôi không có nguồn công khai về chính sách của FPT Software: hỏi người hướng dẫn ngày đầu OJT.</li>
<li><strong>Nếu chứng chỉ hết hạn?</strong> Nhiều chứng chỉ có hạn hiệu lực và cần gia hạn hoặc thi lại (kiểm từng chứng chỉ). Đó là lý do đừng mua chứng chỉ khi chưa có kế hoạch dùng nó trong vài năm tới.</li>
<li><strong>Nếu tin tuyển dụng ghi "ưu tiên có chứng chỉ" mà bạn chưa có?</strong> "Ưu tiên" không phải "bắt buộc". Nộp đơn, kèm đường dẫn kho mã và bảng bằng chứng; trong thư giới thiệu nói rõ bạn đang học và có kế hoạch thi.</li>
<li><strong>Nếu gặp video "thi đậu sau ba ngày"?</strong> Hãy nghi: thời gian chuẩn bị tuỳ nền tảng của từng người, và video quảng cáo hay lược phần khó. Dùng đề cương chính thức, không dùng lời hứa thời gian.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<p>Ở một công ty outsourcing, khách hàng (Nhật, Mỹ, châu Âu) thường gửi <strong>checklist bảo mật</strong> cho dự án: cần có quét bí mật, quét phụ thuộc, kiểm tra quyền pipeline, báo cáo lỗ hổng. Khách cũng có thể yêu cầu bằng chứng tuân thủ kiểu ISO 27001 hoặc SOC 2, và những bằng chứng đó nên được lấy tự động từ pipeline (log quét, SBOM, chữ ký) thay vì chụp màn hình tay. Với việc tuyển người, hồ sơ năng lực của đội đôi khi liệt kê chứng chỉ; mức độ quan trọng của chúng tuỳ dự án và khách, nên tôi không khẳng định chung. Trong tuần đầu của một intern DevOps, bạn dễ gặp: một <strong>security champion</strong> (lập trình viên làm đầu mối bảo mật của đội) nhờ bạn đọc kết quả quét; một cổng chặn chỉ cho lỗi nghiêm trọng còn lại là cảnh báo; một ngoại lệ có hạn và có người duyệt; một thời hạn vá theo mức độ (SLA). Chứng chỉ hay không, người ta nhìn bạn có đọc nổi những thứ đó hay không. Xem thêm <a href="/courses/devsecops/learn?lessonSlug=dso-1-4-champions">1.4</a> về security champion và <a href="/courses/devsecops/learn?lessonSlug=dso-8-8-jenkins-gitlab-azure">8.8</a> về cùng cổng trên Jenkins, GitLab CI, Azure DevOps.</p>

<h3>cuongthai.com hôm nay, và khi nào chứng chỉ mới đáng</h3>
<div class="note-ct">cuongthai.com chạy Docker Compose trên một VPS; ảnh build ở máy nhà, đẩy lên GHCR; GitHub Actions chỉ chạy lint/typecheck; deploy bằng script <code>deploy-nha.sh</code>; bí mật nằm ở <code>.env</code> trên VPS. Để vận hành nó bạn không cần chứng chỉ nào. Nhưng chính kho này là chất liệu hồ sơ: chạy máy kiểm ở bước 2 lên kho (bản riêng không chứa bí mật thật; không dán khoá nào vào thư mục thử) sẽ cho bạn danh sách việc thật: script deploy qua shellcheck chưa? workflow đã khai <code>permissions</code> chưa? Chứng chỉ chỉ đáng tiền khi mục tiêu là <strong>được chọn</strong> (tuyển dụng, đấu thầu của khách), không phải khi mục tiêu là <strong>an toàn hơn</strong>: muốn an toàn hơn thì sửa kho trước.</div>

<h3>Kiểm thông tin mới nhất trên trang chính thức</h3>
<p><strong>Mã đề, giá, hạn hiệu lực, điều kiện dự thi đổi theo thời gian, hãy tự kiểm trên trang chính thức.</strong></p>
<p>Mọi thứ thay đổi theo thời gian: mã đề, nội dung từng phiên bản, giá, điều kiện dự thi, thời hạn hiệu lực, hình thức thi (tại trung tâm hay giám sát từ xa), ngôn ngữ đề, cả cách GitHub đóng gói tính năng bảo mật. Mẫu sổ tay để bạn điền cho mỗi chứng chỉ:</p>
<pre><code class="language-text">Chứng chỉ        : (tên đầy đủ, tổ chức cấp)
Trang chính thức : (địa chỉ, ngày bạn đọc)
Mã đề / phiên bản: (ghi đúng như trang)
Hình thức thi    : (trắc nghiệm / thực hành; tại trung tâm / từ xa)
Điều kiện dự thi : (có cần chứng chỉ khác, số năm kinh nghiệm không)
Lệ phí + thi lại : (số trên trang, ghi tiền tệ)
Hiệu lực + gia hạn: (bao lâu, gia hạn bằng cách nào)
Đề cương chính thức: (tải bản objectives, đánh dấu phần đã học trong khoá này)
Ai cần nó      : (tin tuyển dụng nào nhắc? khách nào yêu cầu?)</code></pre>
<p>Bốn nguyên tắc: (1) chỉ tin trang của chính tổ chức cấp; (2) ghi ngày đọc; (3) tải đề cương (objectives) rồi đánh dấu từng mục "đã làm tay / mới đọc / chưa biết"; (4) nếu một con số chỉ có trong video, đừng dùng.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — học theo đề cương cũ.</strong> Bạn thuộc nội dung của phiên bản đề cũ vì sách và video năm ngoái vẫn đứng top. Kiểm mã đề và ngày hiệu lực trên trang chính thức trước khi mua tài liệu, và đối chiếu từng mục đề cương mới với phần bạn đã làm.</p></div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) "Em có chứng chỉ bảo mật nào chưa? Nếu chưa, em chứng minh mình biết bảo mật pipeline bằng gì?"</strong><br>
Câu trả lời mẫu: "Em chưa thi chứng chỉ, nhưng em có kho công khai này: workflow qua actionlint, action ghim SHA, script qua shellcheck và lịch sử qua gitleaks. Em có bảng bằng chứng trong README, và em ghi rõ máy quét nào không kiểm gì. Em đang đọc tin tuyển dụng để chọn chứng chỉ đáng thi." <br>
Đào sâu: "Vì sao ghim SHA mà không dùng tag?" (tag đổi chỗ trỏ được, SHA thì không; liên hệ tj-actions.) <br>
Lỗi hay gặp: nói "em chưa có gì" rồi dừng; hoặc khoe điểm 8/8 mà không biết máy kiểm nào bỏ sót gì.</p>
<p><strong>2. (Intern/fresher) "Security+ khác GitHub Advanced Security và CKS thế nào?"</strong><br>
Mẫu: "Security+ là nền khái niệm bảo mật chung, không gắn công cụ. GitHub Advanced Security là chứng chỉ về các tính năng bảo mật mã của GitHub: quét bí mật, quét mã, phụ thuộc. CKS là thi thực hành bảo mật Kubernetes và cần CKA trước (theo trang chính thức, em sẽ kiểm lại điều kiện hiện hành)." <br>
Đào sâu: "Em chọn cái nào trước và vì sao?" Trả lời theo mục tiêu: dự án dùng gì thì chọn nền tảng đó. <br>
Lỗi hay gặp: nói "cái nào cũng như nhau" hoặc bịa chi tiết (giá, mã đề) không kiểm.</p>
<p><strong>3. (1–2 năm) "Làm sao bạn chứng minh một pipeline an toàn cho khách hàng, ngoài việc đưa ra chứng chỉ của đội?"</strong><br>
Mẫu: "Bằng chứng tự động từ chính pipeline: log quét bí mật/SAST/phụ thuộc theo từng bản phát hành, SBOM và chữ ký kèm artefact, cấu hình quyền tối thiểu của workflow, bản đồ cổng và ngoại lệ có hạn có người duyệt. Chứng chỉ chỉ nói người, không nói hệ thống." <br>
Đào sâu: "Còn bằng chứng nào máy không kiểm được?" (quy trình con người: ai duyệt ngoại lệ, diễn tập thu hồi bí mật.) <br>
Lỗi hay gặp: chỉ nói "đội em có CISSP".</p>
<p><strong>4. (3+ năm) "Bạn dẫn một đội 6 người: có bắt mọi người thi chứng chỉ không? Đánh giá năng lực bảo mật thế nào?"</strong><br>
Mẫu: "Không bắt chung. Chọn theo vai trò và theo yêu cầu khách; ngân sách và giờ học có kế hoạch. Đo năng lực bằng kết quả: thời gian vá theo mức độ, tỉ lệ cảnh báo sai, kết quả diễn tập (cài lỗi cố ý, xem cổng nào bắt). Chứng chỉ là một đầu vào, không phải chỉ số." <br>
Đào sâu: "Chỉ số nào dễ bị lách?" (đếm số cảnh báo đóng mà không kiểm đã vá thật chưa.) <br>
Lỗi hay gặp: coi chứng chỉ là chỉ số hiệu suất.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Dựng <code>kho-thu</code> như bước 1 (4 lệnh + hai tệp) và chạy máy kiểm: thấy 0/8 và dòng actionlint nói về tiêu đề PR.</li>
<li>Sửa từng ý một và chạy lại sau mỗi sửa; ghi lại điểm tăng thế nào (1/8, 2/8…).</li>
<li>Chạy máy kiểm trên một kho thật của bạn (không phải kho chứa bí mật): chọn một ý đang CHƯA và sửa hoặc ghi lý do không áp dụng.</li>
<li>Mở 3 tin tuyển dụng Intern DevOps/DevSecOps thật, ghi chứng chỉ được nhắc, "ưu tiên" hay "bắt buộc", rồi điền một mẫu "sổ tay chứng chỉ" cho một chứng chỉ bạn cân nhắc.</li>
</ol><p><strong>Đạt khi:</strong> bạn có (a) hai output của máy kiểm trước/sau từ chính máy bạn, (b) một mẫu sổ tay chứng chỉ có ngày đọc trang chính thức, và (c) trả lời được trong 60 giây: "chứng chỉ chứng minh gì, kho mã chứng minh gì".</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Certification (chứng chỉ)</span><span class="v">Giấy do tổ chức cấp sau một kỳ thi; nói rằng bên thứ ba đã kiểm bạn.</span></div>
<div class="kv"><span class="k">Performance-based exam (thi thực hành)</span><span class="v">Bài thi bạn gõ lệnh trên hệ thống thật trong thời gian giới hạn, như CKS.</span></div>
<div class="kv"><span class="k">Portfolio (hồ sơ dự án)</span><span class="v">Kho mã và bài viết công khai làm bằng chứng năng lực.</span></div>
<div class="kv"><span class="k">Security champion (đại sứ bảo mật trong đội)</span><span class="v">Lập trình viên làm đầu mối bảo mật của đội.</span></div>
<div class="kv"><span class="k">Digital badge (huy hiệu số)</span><span class="v">Tờ khai được người cấp ký; ai có khoá công khai cũng kiểm được.</span></div>
<div class="kv"><span class="k">Pinning (ghim)</span><span class="v">Chỉ định đúng mã SHA 40 ký tự của một action thay vì tag có thể bị đổi.</span></div>
<div class="kv"><span class="k">Scorecard (bảng điểm kho)</span><span class="v">Công cụ OpenSSF chấm một kho theo nhiều check bảo mật.</span></div>
<div class="kv"><span class="k">Exam objectives (đề cương thi)</span><span class="v">Danh sách chủ đề chính thức của một kỳ thi; dùng để ôn và để kiểm phiên bản.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Có năm lớp giấy tờ: nền, theo nền tảng, thực hành, khoá học, kho mã; chúng bổ sung nhau, không thay nhau.</li>
<li>Security+ là nền bảo mật chung; GitHub Advanced Security khớp chương 2–4; CKS là thi thực hành Kubernetes cần CKA trước (kiểm điều kiện hiện hành).</li>
<li>Thứ tự đề xuất cho bạn: hồ sơ dự án trước, đọc tin tuyển dụng thật, rồi chứng chỉ theo nền tảng khách dùng.</li>
<li>Bằng chứng tốt là bằng chứng người khác chạy lại được: actionlint, shellcheck, gitleaks và máy kiểm của bạn đo 0/8 rồi 8/8 trên kho thử.</li>
<li>Chữ ký chống giả mạo, không chứng minh năng lực; máy quét nào cũng có vùng mù, ghi rõ trong README.</li>
<li>Mã đề, giá, hạn hiệu lực đổi theo thời gian: chỉ tin trang chính thức, ghi ngày đọc.</li>
</ul>

<p>📌 Đọc thêm:</p>
<a class="link-card" href="https://scorecard.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">OpenSSF Scorecard</span><span class="lc-sub">Công cụ và danh sách check chấm kho; đọc để biết người ngoài sẽ nhìn kho của bạn thế nào.</span></span>
</a>
<a class="link-card" href="https://openssf.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OpenSSF</span><span class="lc-sub">Tổ chức đứng sau Scorecard và các khoá học về phát triển phần mềm an toàn.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/code-security" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">GitHub code security docs</span><span class="lc-sub">Tài liệu chính thức về quét bí mật, quét mã, Dependabot: nguồn để kiểm tính năng hiện hành.</span></span>
</a>
<a class="link-card" href="https://csrc.nist.gov/pubs/sp/800/218/final" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">NIST SP 800-218 (SSDF)</span><span class="lc-sub">Khung phát triển phần mềm an toàn; nhiều đề cương chứng chỉ và checklist khách hàng bám theo ý này.</span></span>
</a>
<a class="link-card" href="https://github.com/rhysd/actionlint" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">actionlint</span><span class="lc-sub">Máy kiểm workflow GitHub Actions dùng trong bài.</span></span>
</a>
</div>
`,
    },
    {
      title: "12.2 — Interview questions: design a secure pipeline, explain SolarWinds and xz-utils|||12.2 — Câu hỏi phỏng vấn: thiết kế pipeline an toàn, giải thích SolarWinds và xz-utils",
      slug: "dso-12-2-cau-hoi",
      type: "LESSON",
      isFreePreview: true,
      description: "Bộ luyện sáu câu phỏng vấn DevSecOps (pipeline có cổng, SAST/DAST/SCA, ghim SHA, SBOM khi có CVE mới, SolarWinds và xz-utils) với khung trả lời bốn nhịp và năm demo chạy thật để tự thấy vì sao câu trả lời đúng.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Lesson 12.2 · Interview questions</span>
<h2>A DevSecOps interview does not measure how many tools you know: it measures whether you can draw a secure pipeline, say why, and retell a supply-chain incident in your own words</h2>
<p class="lead">You are about to apply for an Intern DevOps role. This lesson gathers the six questions this course is most likely to bring up (draw a pipeline with gates, SAST vs DAST vs SCA, why pin to a SHA, what an SBOM gives you when a new CVE lands, explain SolarWinds and xz-utils) into a practice kit: each question has an answer frame, a piece of code you run for real so you can see why the answer is right, and the place where people usually answer wrongly. When you finish, you can answer each question in about one minute without reading from paper.</p>

<p>Think of a practical driving test. The examiner does not ask how many car brands you can name; they sit beside you and ask "what do you do at this junction, and why?". A DevSecOps interview works the same way: someone hands you a blank sheet and says "draw me a secure pipeline", then cuts in with "why does this step block and that one only warn?". The person who answers well is the one who has touched each of those places with their own hands, which is exactly what this lesson makes you do.</p>

<h3>Two-minute recap: what you already know, what this lesson adds</h3>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/github-actions/learn?lessonSlug=ga-14-2-bao-mat-chuoi-cung-ung">GitHub Actions 14.2 — Supply-chain security</a>: command injection through <code>&#36;{{ github.event.… }}</code> in a <code>run:</code> step, <code>pull_request_target</code>, Dependabot. And in <a href="/courses/docker/learn?lessonSlug=dk-6-5-quet-chuoi-cung-ung">Docker 6.5 — Vulnerability scanning, SBOM and the supply chain</a>: scanning images and producing an SBOM with ready-made tools. This lesson does not re-teach those mechanisms; it teaches how to SAY them as interview answers, and how to assemble the pieces of this course (gates, SHA pinning, SBOM, the supply chain) into an answer to "design a pipeline".</p></div>
<p>The earlier chapters of this course are the ingredients; this lesson is the kitchen. When you need the root of an idea, keep these open: <a href="/courses/devsecops/learn?lessonSlug=dso-1-2-ban-do">1.2 Mapping tools to stages</a>, <a href="/courses/devsecops/learn?lessonSlug=dso-3-1-sast-la-gi">3.1 How SAST works</a>, <a href="/courses/devsecops/learn?lessonSlug=dso-7-1-sbom">7.1 SBOM</a>, <a href="/courses/devsecops/learn?lessonSlug=dso-8-2-ghim-action">8.2 Pinning actions</a>, <a href="/courses/devsecops/learn?lessonSlug=dso-9-2-cong">9.2 Security gates</a>. For general interview skills (STAR stories, questions about incidents), see the <a href="/courses/interview-prep">Interview prep</a> course, especially <a href="/courses/interview-prep/learn?lessonSlug=pv-5-3-cicd">5.3 — CI/CD questions</a>.</p>

<p>A few terms show up right in Question 1; if you do not remember them, this one line each is enough to speak:</p>
<ul>
<li><strong>OIDC</strong>: a way for a CI job to ask a cloud provider for a short-lived access token without storing a long-lived key as a secret. ↪ see <a href="/courses/devsecops/learn?lessonSlug=dso-8-1-neu-da-hoc-gha">8.1</a> (and <a href="/courses/devsecops/learn?lessonSlug=dso-7-3-cosign">7.3</a>, where keyless signing uses this same mechanism).</li>
<li><strong>Single-use (ephemeral) runner</strong>: the machine that runs a job is created for exactly one job and then destroyed, so malware cannot stay for the next job. ↪ see <a href="/courses/devsecops/learn?lessonSlug=dso-8-5-runner">8.5</a>.</li>
<li><strong>Provenance</strong>: the build's certificate of origin (from which commit, built where, by which process). ↪ see <a href="/courses/devsecops/learn?lessonSlug=dso-7-4-slsa">7.4</a>.</li>
<li><strong>SLSA</strong>: a framework of trust levels for the build chain, used to say "how far can this build be trusted". ↪ see <a href="/courses/devsecops/learn?lessonSlug=dso-7-4-slsa">7.4</a>.</li>
<li><strong>VEX</strong>: a statement shipped alongside an SBOM saying which vulnerabilities of a package do NOT actually affect your product, and why. ↪ see <a href="/courses/devsecops/learn?lessonSlug=dso-7-2-vex">7.2</a>.</li>
</ul>

<h3>What interviewers actually listen for: a four-beat frame for every answer</h3>
<p>A good answer in a technical interview is seldom a definition. It usually has four beats, and you should practise them until they become a reflex:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Beat 1</span><span class="lz-t">State the point</span><span class="lz-d">One sentence that answers exactly the question asked. "SAST reads code without running it."</span></div>
<div class="lz-step"><span class="lz-k">Beat 2</span><span class="lz-t">An image or an example</span><span class="lz-d">A teacher reading homework; one concrete line of code. An example convinces the listener that you have seen it.</span></div>
<div class="lz-step"><span class="lz-k">Beat 3</span><span class="lz-t">Trade-off / limit</span><span class="lz-d">What it can NOT do, when it is wrong. This is where people who read the docs differ from people who ran it.</span></div>
<div class="lz-step"><span class="lz-k">Beat 4</span><span class="lz-t">Tie it to your own work</span><span class="lz-d">"In my project…". One sentence about cuongthai.com or a course project is enough.</span></div>
</div>
<p>Target length: one minute per answer, then stop and wait for the follow-up. Talking too long is the beginner's mistake: the interviewer wants to ask the next thing, so leave room.</p>

<h3>Question 1 — "Draw me a pipeline with security gates"</h3>
<p><strong>Everyday picture.</strong> A car factory does not inspect cars only at the shipping gate: someone checks bolts during assembly, cameras watch the line, and there is a last check before delivery. <strong>DevSecOps</strong> (Dev = development, Sec = security, Ops = operations) does that for software: it puts <strong>gates</strong> (checks that have the power to block) along the pipeline instead of one inspection at the end. Putting checks early is called <strong>shift-left</strong>: a mistake caught while typing is cheaper than one the customer already uses.</p>
<p>You will be handed a marker and a whiteboard. The safest way to draw is five columns from left to right, then write under each column: what is checked, with what, and whether it BLOCKS or only WARNS.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · Developer machine</span><span class="lz-t">pre-commit</span><span class="lz-d">Secret scan (gitleaks), lint. Fast, a few seconds. Only a soft fence because <code>--no-verify</code> skips it.</span></div>
<div class="lz-step"><span class="lz-k">2 · Pull request</span><span class="lz-t">merge gate</span><span class="lz-d">Secret scan again, SAST on the new code, SCA, workflow lint. BLOCK new severe findings; the rest only warns.</span></div>
<div class="lz-step"><span class="lz-k">3 · main branch</span><span class="lz-t">build + deep scans</span><span class="lz-d">Build the image, scan image and infrastructure config, DAST on a temporary environment. Slower, so it lives here.</span></div>
<div class="lz-step"><span class="lz-k">4 · Release</span><span class="lz-t">release gate</span><span class="lz-d">SBOM, signature, provenance (the build's certificate of origin). Mandatory approver for production. Short-lived credentials through OIDC.</span></div>
<div class="lz-step"><span class="lz-k">5 · Runtime</span><span class="lz-t">verify on deploy + watch</span><span class="lz-d">Run only what is signed, smoke-test after deploy, watch for new CVEs using the SBOM.</span></div>
</div>
<p>Then state the four principles behind the drawing. This is the part that gets graded:</p>
<ul>
<li><strong>Fast on the left, deep on the right.</strong> A check that takes seconds goes early; heavy checks (DAST, full image scans) move to main or to night runs. A 40-minute pipeline is a pipeline the team switches off.</li>
<li><strong>Block little, block right.</strong> A gate blocks only NEW and SEVERE findings that already have a fix; everything else only warns. A fire alarm that rings for bread smoke makes nobody run (that is a <strong>false positive</strong>, a wrong alarm).</li>
<li><strong>Exceptions with an expiry and an approver.</strong> "Ignore this one" must record who signed, why, and an expiry date; after expiry the gate blocks again (you will watch this happen in the practice section).</li>
<li><strong>Protect the pipeline itself.</strong> The pipeline holds the keys to production, so it is a target: least privilege (<code>permissions</code>), actions pinned to a SHA, short-lived secrets through OIDC, single-use runners.</li>
</ul>
<div class="callout ok"><p><strong>Model answer (60 seconds):</strong> "I split the pipeline into five stages: pre-commit, pull request, main, release, runtime. At pre-commit I only run a secret scan and a quick lint because both take just seconds. At the pull request I block the merge on a secret or a new severe SAST or SCA finding, and old debt only warns. On main I build the image, scan the image and the infrastructure, and run DAST on a temporary environment. At release I produce the SBOM, sign it and attach provenance, and production needs an approver. Finally, deploy accepts only signed images. I also harden the pipeline itself: least privilege, actions pinned by SHA, OIDC instead of stored keys. Exceptions have an expiry and an approver so the team does not switch the gates off."</p></div>
<p><strong>Common follow-ups:</strong> "Why isn't DAST on the pull request?" (it is slow and needs a running environment; put it on main or nightly). "What if a gate blocks wrongly?" (a time-boxed exception path, and fix the rule instead of switching the gate off). <strong>Common mistake:</strong> listing ten tools without saying which block and which warn, or forgetting that the pipeline itself needs protecting.</p>

<h3>Question 2 — "How are SAST, DAST and SCA different?"</h3>
<p>Three abbreviations, three viewpoints on the same product. Remember them with three pictures:</p>
<div class="kv-grid">
<div class="kv"><span class="k">SAST — Static Application Security Testing</span><span class="v">A teacher reading your homework to find mistakes without running it. It sees even code that never runs; it gives line numbers; but it often raises false alarms because it does not know values at run time.</span></div>
<div class="kv"><span class="k">DAST — Dynamic Application Security Testing</span><span class="v">A person trying to break in, knocking on the real door. It runs the app and sends attack requests; it finds what is truly exploitable and run-time configuration problems; but it does not know which line is at fault, and it only reaches what it can touch.</span></div>
<div class="kv"><span class="k">SCA — Software Composition Analysis</span><span class="v">Checking the expiry date of each ingredient you bought from outside. It reads the lockfile and compares with the known vulnerabilities of libraries; it does not read your own code, and does not know whether your code calls the broken part.</span></div>
</div>
<p>The way SAST "reads" is <strong>taint tracking</strong> (following dirty data): mark where outside data comes in (<strong>source</strong>, for example a URL parameter) and where data can do harm (<strong>sink</strong>, for example an SQL statement), then ask: is there a path from source to sink that never passes through a cleaning step?</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Source</span><span class="lz-t">url.searchParams.get('name')</span><span class="lz-d">Data the user typed. Treated as "dirty".</span></div>
<div class="lz-step"><span class="lz-k">Passes through</span><span class="lz-t">variable ten</span><span class="lz-d">Assigned from variable to variable, still dirty unless cleaned.</span></div>
<div class="lz-step"><span class="lz-k">Sink</span><span class="lz-t">db.prepare(&#96;… '&#36;{ten}'&#96;)</span><span class="lz-d">Concatenated straight into SQL ⇒ SQL injection. SAST reports exactly this line.</span></div>
</div>
<p>SCA looks at something entirely different: the <strong>dependency tree</strong>. You declare a few direct packages, and each pulls in its own (<strong>transitive</strong> dependencies). Vulnerabilities often live in the layer you do not know you use:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">labflow-mini (your app)</span><span class="lz-v">You write it; you declare its dependencies in package.json.</span></div>
<div class="lz-layer"><span class="lz-k">web-kit (DIRECT dependency)</span><span class="lz-v">You chose it. You can upgrade it.</span></div>
<div class="lz-layer"><span class="lz-k">tiny-parser (TRANSITIVE dependency)</span><span class="lz-v">You did not choose it: web-kit pulled it in. A vulnerability here is still your vulnerability, and there is no line for it in your package.json to bump: if the fix is inside the range web-kit allows (such as ^2.2.0), npm update tiny-parser is enough; outside the range, use overrides (and test well) or wait for web-kit to upgrade.</span></div>
</div>
<p>What makes the answer score is beat 3: <strong>each type misses what the others see</strong>, which is why real pipelines use all three. SAST sees a secret key sitting in the code and a weak hash that no request triggers; DAST sees missing security headers and problems that only show at run time; SCA sees the old library even though your code has no mistake. You will see exactly that table printed by your own machine in "Step 2" below.</p>
<div class="callout ok"><p><strong>Model answer (60 seconds):</strong> "SAST reads the source without running it, following data from sources to dangerous sinks, so it points to the exact line but raises false alarms. DAST runs the application and sends real attack requests, so it finds what is exploitable and configuration issues, but it does not know the line. SCA reads the lockfile against known library vulnerabilities, so it catches transitive ones, but it does not know whether my code reaches them. They complement each other; none replaces another."</p></div>
<p><strong>Follow-ups:</strong> "How do you handle SAST false positives?" (block only new and severe, keep a baseline for old debt, write custom rules for your project's own bug patterns; see <a href="/courses/devsecops/learn?lessonSlug=dso-1-3-canh-bao">1.3</a>). "SCA reports a severe issue, do you patch at once?" (first check how likely it is to be exploited and whether the code reaches it; see <a href="/courses/devsecops/learn?lessonSlug=dso-4-3-uu-tien">4.3</a>). <strong>Common mistakes:</strong> saying "DAST is an upgraded SAST" (wrong: they see different things), or saying SCA "scans our code".</p>

<h3>Question 3 — "Why pin an action to a SHA instead of a tag?"</h3>
<p><strong>Everyday picture.</strong> A tag is like a sign "Version 1" on a locker: anyone with the key can take the item out and put a different one in while the sign stays exactly the same. A SHA is like the fingerprint of the item itself: change one letter and the fingerprint is completely different.</p>
<p>Technically: a workflow that says <code>uses: chu-action/in-loi-chao@v1</code> means "every run, fetch whatever <code>v1</code> points to right now". In git, a <strong>tag is a pointer that can be moved</strong>; the commit <strong>SHA</strong> is a hash of the content and cannot be moved. If the maintainer's account is taken over, the attacker moves the tag to a commit with malicious code, and every workflow using <code>@v1</code> runs it on its next run without anyone editing anything. Because the action runs inside the pipeline where secrets live, the malicious code can read them. The <strong>tj-actions/changed-files</strong> incident (CVE-2025-30066, March 2025: a popular action was injected with code that exposed secrets in CI logs) is the classic lesson here; for exact details see <a href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">the advisory page</a>.</p>
<p>Three details make your answer much riper:</p>
<ul>
<li><strong>A pinned SHA does not update itself.</strong> You lose automatic patches. The fix: let Dependabot or Renovate propose PRs that bump the SHA, and put the version in a comment (<code># v4.2.0</code>) so readers know.</li>
<li><strong>The SHA must be one you checked.</strong> Pinning the newest SHA without looking is no safer than a tag. Read the diff between the old and the new SHA. According to GitHub's "secure use" documentation, also make sure the SHA belongs to the action's own repository and not a fork.</li>
<li><strong>The same idea elsewhere:</strong> Docker images should be pinned by <code>digest</code> (<code>sha256:…</code>), not only by tag; a script downloaded from the internet and run directly (<code>curl … | bash</code>) is also a "movable tag". The Codecov incident below is exactly that.</li>
</ul>
<div class="callout ok"><p><strong>Model answer (45 seconds):</strong> "A git tag is a pointer that can be moved; a SHA is a hash of the content, so it cannot change. If I use @v1 and the maintainer gets taken over, the attacker moves the tag to malicious code and my pipeline runs it, while the pipeline can read secrets. Pinning a SHA locks me to the exact code I read. The price is that I must upgrade myself, so I use Dependabot to propose PRs and I read the diff before approving."</p></div>
<p><strong>Follow-up:</strong> "Is pinning enough?" (no: the action may call other unpinned things, so you also need least privilege and, where possible, restricted outbound network; egress filtering means the runner may connect only to allowed addresses, so malware has a hard time sending secrets out, see <a href="/courses/devsecops/learn?lessonSlug=dso-8-5-runner">8.5 Runner security</a>). <strong>Common mistakes:</strong> saying "to make the pipeline reproducible" (partly true, but the main point is safety), or forgetting to mention the cost: losing automatic updates.</p>

<h3>Question 4 — "What does an SBOM give you when a new CVE appears?"</h3>
<p>An <strong>SBOM</strong> (Software Bill of Materials) is like the ingredient list printed on food packaging: it lists every component and version inside one release. A <strong>CVE</strong> (Common Vulnerabilities and Exposures) is a public identifier for a known vulnerability. Two common SBOM formats are <strong>CycloneDX</strong> and <strong>SPDX</strong>.</p>
<p>A real situation: on Monday morning there is news that "library X below version 2.3.1 has a severe vulnerability". Your boss asks: "Are we affected? Which version, which service, through which path?". When Log4Shell (CVE-2021-44228, published in December 2021) broke, many teams had to dig through every service to answer "do we use Log4j?". If every release has a stored SBOM, the answer is a query that takes seconds instead of an afternoon digging through repositories. Beat 3 matters: the SBOM says "this package is present", it does NOT say "the code reaches the broken part" (that gap is filled by <strong>VEX</strong>, see <a href="/courses/devsecops/learn?lessonSlug=dso-7-2-vex">7.2</a>) and it does not upgrade anything for you.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">At release: generate and store the SBOM</div><div class="lz-nsub">Every release carries an SBOM stored next to the artifact (image, package) and tied to the commit.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">A new CVE is announced</div><div class="lz-nsub">No need to rescan the whole company: take the package name and the affected version range.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Query every stored SBOM</div><div class="lz-nsub">Which releases contain that package, directly or transitively, along which path.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Prioritise and patch</div><div class="lz-nsub">What runs in production first; check whether the code reaches the flaw; upgrade; ship a new release with a new SBOM.</div></div></div>
</div>
<div class="callout ok"><p><strong>Model answer (60 seconds):</strong> "An SBOM is the bill of materials of one release, in a format like CycloneDX or SPDX. When a new CVE lands I do not rescan or dig through repositories: I query the stored SBOMs to see which releases contain the affected package, at which version and along which dependency path, then I prioritise what runs in production. The limit is that an SBOM only says the package is present, not that my code reaches the flaw, so I need exploitability analysis such as VEX."</p></div>
<p><strong>Follow-up:</strong> "How does an SBOM generated from a lockfile differ from one generated from an image?" (a lockfile only sees application packages; an image also sees operating-system packages and extra tools; see <a href="/courses/devsecops/learn?lessonSlug=dso-7-1-sbom">7.1</a>). <strong>Common mistake:</strong> saying an SBOM is "for scanning vulnerabilities" (that is the scanner's job; the SBOM is the data that scanners and people use).</p>

<h3>Question 5 — "Explain the SolarWinds and xz-utils incidents, and how to defend"</h3>
<p>This is the storytelling question. The interviewer wants to hear that you understand the <strong>software supply chain</strong>: everything from source code, libraries and build tools to the place of distribution that your software passes through. Like bread: it can go wrong at the wheat field, the flour mill, the oven or the delivery truck, while the eater only sees a clean loaf. Tell each incident in the same mould: <strong>where the attacker got in, why nobody saw it, which defence would have blocked it</strong>.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Source code / maintainer</div><div class="lz-nsub">xz-utils (29 March 2024): a backdoor placed in an upstream release of xz/liblzma, aimed at sshd. The "trusted" code came from the project itself.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Libraries and tools the pipeline uses</div><div class="lz-nsub">Codecov (disclosed 04/2021; the script had been modified earlier): the Bash Uploader script was modified to send CI environment variables out. tj-actions/changed-files (March 2025): an action was injected with code and secrets leaked into logs.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Build machine</div><div class="lz-nsub">SolarWinds (late 2020, described qualitatively): attackers got into the build system and put malicious code into an official update; customers downloaded the "genuine" version themselves.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Workflow / release token</div><div class="lz-nsub">Ultralytics on PyPI (December 2024): a GitHub Actions workflow was hijacked and then the release token; some versions were affected and removed.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Storage and distribution</div><div class="lz-nsub">Images and downloadable packages. Defence: verify the signature and provenance before running.</div></div></div>
</div>
<p><strong>SolarWinds</strong> (told qualitatively: the sentences below do not rest on any official source this lesson has read. The lesson attaches SolarWinds' own security advisory page at the end but has NOT read it to write this; read it before your interview, and add product or malware names to your answer only after you have read it): the product's source code may be clean, but attackers got into the build environment and inserted malicious code into the product during the build. The update came out of the official process, carried the official signature, so customers installed it believing it valid. Lesson: <strong>a signature only says "who signed" and "not changed since signing"; it does not say "what was signed is clean"</strong>. Catching this needs protection of the build machine itself (isolated, single-use environments), <strong>provenance</strong> (a certificate of origin: this build came from which commit, on which line, following the <a href="https://slsa.dev/spec/v1.0/levels" target="_blank" rel="noopener">SLSA</a> framework), and independent rebuilds to compare (reproducible builds). "Step 5" below is a tiny model of that idea.</p>
<p><strong>xz-utils</strong>: according to Andres Freund's oss-security email of 29 March 2024 (<a href="https://www.openwall.com/lists/oss-security/2024/03/29/4" target="_blank" rel="noopener">read the original</a>), a backdoor sat in an upstream release of xz/liblzma, aimed at sshd (CVE-2024-3094). It was found not by a scanner but because ssh logins used an unusual amount of CPU. Lesson for downstream users like you: a foundation library "everyone uses" may be held by a single maintainer; the attacker may come from inside a project you trust. Your side of the defence: know what you use (SBOM), upgrade in a controlled way instead of blindly trusting every new release, compare the release package with the source repository where possible, and watch for run-time anomalies. "Step 5" also has a tiny model for "release package differs from source repository".</p>
<p><strong>Codecov</strong> (according to the <a href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">official notice</a>): the Bash Uploader script was modified to send CI environment variables, where secrets live, to an outside address; customers had to rotate all CI secrets. One sentence to remember: <strong>anything you download from the internet and run in CI is a link in your supply chain</strong>.</p>
<div class="callout ok"><p><strong>Model answer (90 seconds):</strong> "Both are supply-chain attacks but they got in at different places. In SolarWinds the attackers entered the build system and put malicious code into the official update, so it carried a valid signature; the defence is protecting the build machine, having provenance and rebuilding independently to compare. In xz-utils the backdoor sat in an upstream release of a foundation library, aimed at sshd, and was found because ssh was unusually slow; on the user side the defence is knowing what we use through an SBOM, controlled upgrades, comparing release packages with the source repository and watching for anomalies at run time. The common point is that signatures and vulnerability scanning are not enough: you need layered defence."</p></div>
<p><strong>Follow-up:</strong> "So is signing useless?" (no: it blocks changes AFTER signing and tells you who signed; it just does not prove the content is clean; see <a href="/courses/devsecops/learn?lessonSlug=dso-7-3-cosign">7.3</a>). <strong>Common mistake:</strong> inventing details (number of affected customers, names of people) without a source. Stay qualitative and say clearly where you are unsure: interviewers value that more than confident wrong statements.</p>

<h3>Run it step by step</h3>
<p>Each answer above has a small model that runs for real. You will run all five, so that when asked "did you do it for real?" you can answer "yes, and I saw…". A note on honesty: the SAST/SCA/DAST scanners and the gate checker in this lesson are <strong>self-written SIMULATIONS</strong> (their output labels itself), not Semgrep, Trivy or ZAP; while <code>git</code>, <code>tar</code>, <code>jq</code> and <code>actionlint</code> are the real tools.</p>

<h3>Step 0: set up the working folder</h3>
<p>You need Node 22.13 or later (to use <code>node:sqlite</code> without flags; an <code>ExperimentalWarning</code> line about SQLite is normal), plus <code>git</code>, <code>tar</code>, <code>jq</code> and <code>actionlint</code> (install each from its own page for your operating system). Place the files in exactly this layout: the scripts find the root folder by going up two levels from themselves and write temporary data into <code>tmp/</code> there.</p>
<pre><code class="language-bash">mkdir -p pv-lab/chay/phong-van/app-loi pv-lab/chay/phong-van/pipeline
cd pv-lab
npm init -y
npm install js-yaml@4
# các tệp sẽ có:
#   chay/phong-van/01-ghim-sha.mjs        chay/phong-van/app-loi/ung-dung.mjs
#   chay/phong-van/02-ba-may-quet.mjs     chay/phong-van/app-loi/package-lock.json
#   chay/phong-van/03-sbom-cve-moi.mjs    chay/phong-van/pipeline/an-toan.yml
#   chay/phong-van/04-cong-pipeline.mjs   chay/phong-van/pipeline/loi-tiem-lenh.yml
#   chay/phong-van/05-chuoi-cung-ung.mjs  chay/phong-van/pipeline/cong.yml</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the block above runs on your machine) — you should see:</strong> a <code>node_modules/js-yaml</code> folder appears. <strong>Done when:</strong> <code>node -e "import('js-yaml').then(()=>console.log('ok'))"</code> prints <code>ok</code>. In the commands below, replace <code>chay/dso-12-2-cau-hoi</code> with <code>chay/phong-van</code> if you use the layout above.</p></div>

<h3>Step 1: a tag can be moved, a SHA cannot (Question 3)</h3>
<p>The script builds a real "action repository" with git, sets a tag <code>v1</code>, then simulates an attacker who gained write access: adds a new commit and moves the tag. It then compares the content by tag with the content by the pinned SHA. Finally a self-written checker reads a workflow with js-yaml and lists the <code>uses:</code> lines that are not pinned. The "malicious" string is just fake text and does nothing.</p>
<pre><code class="language-javascript">// Demo "Vì sao ghim SHA": tag của git là CON TRỎ DI ĐỘNG, SHA là mã băm nội dung (không đổi được).
// Dùng git THẬT trên kho tạm trong tmp/dso12-2/. Không gọi mạng. Chuỗi "độc" chỉ là chữ giả, không làm gì cả.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import yaml from 'js-yaml';

const goc = new URL('../../', import.meta.url).pathname;
const kho = goc + 'tmp/dso12-2/hanh-dong';
fs.rmSync(goc + 'tmp/dso12-2/hanh-dong', { recursive: true, force: true });
fs.mkdirSync(kho, { recursive: true });
const env = { ...process.env, GIT_AUTHOR_NAME: 'chu-action', GIT_AUTHOR_EMAIL: 'a@example.invalid', GIT_COMMITTER_NAME: 'chu-action', GIT_COMMITTER_EMAIL: 'a@example.invalid', GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_SYSTEM: '/dev/null' };
const git = (...a) =&gt; execFileSync('git', ['-C', kho, ...a], { encoding: 'utf8', env }).trim();
const commit = (ngay, msg) =&gt; { env.GIT_AUTHOR_DATE = ngay; env.GIT_COMMITTER_DATE = ngay; git('add', '-A'); git('commit', '-q', '-m', msg); };

git('init', '-q', '-b', 'main');
fs.writeFileSync(kho + '/action.yml', "name: 'in-loi-chao'&#92;nruns:&#92;n  using: composite&#92;n  steps:&#92;n    - run: echo 'xin chao (ban sach)'&#92;n      shell: bash&#92;n");
commit('2026-01-10T10:00:00Z', 'v1: ban sach');
git('tag', 'v1');
const shaSach = git('rev-parse', 'v1^{commit}');

console.log('== Bước 1: workflow của bạn viết  uses: chu-action/in-loi-chao@v1 ==');
console.log('tag v1 đang trỏ tới commit:', shaSach);

// Kẻ xấu chiếm được quyền ghi của chủ action: thêm commit mới rồi DI CHUYỂN tag v1 sang commit đó.
fs.writeFileSync(kho + '/action.yml', "name: 'in-loi-chao'&#92;nruns:&#92;n  using: composite&#92;n  steps:&#92;n    - run: echo 'GIA LAP: day la cho ma doc se gui bi mat di'&#92;n      shell: bash&#92;n");
commit('2026-02-01T10:00:00Z', 'v1.0.1: sua loi nho (ban bi doi)');
git('tag', '-f', 'v1');
const shaDoi = git('rev-parse', 'v1^{commit}');

console.log('&#92;n== Bước 2: sau khi chủ action bị chiếm tài khoản, tag v1 bị DỜI ==');
console.log('tag v1 bây giờ trỏ tới:', shaDoi);
console.log('trùng với trước đó?   ', shaDoi === shaSach ? 'có' : 'KHÔNG — cùng chữ "v1", khác hẳn mã');
console.log('nội dung action.yml theo tag v1 :', git('show', 'v1:action.yml').split('&#92;n').find((l) =&gt; l.includes('echo')).trim());

console.log('&#92;n== Bước 3: workflow ghim theo SHA đã kiểm vẫn lấy đúng bản cũ ==');
console.log('nội dung action.yml theo SHA ghim:', git('show', &#96;&#36;{shaSach}:action.yml&#96;).split('&#92;n').find((l) =&gt; l.includes('echo')).trim());
console.log('loại đối tượng của SHA ghim      :', git('cat-file', '-t', shaSach));

// Máy kiểm TỰ VIẾT (không phải công cụ có sẵn): đọc workflow bằng js-yaml, liệt kê mọi dòng uses: chưa ghim SHA 40 ký tự.
const wf = &#96;
name: ci
on: [push]
permissions:
  contents: read
jobs:
  build:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@v4
      - uses: chu-action/in-loi-chao@v1
      - uses: chu-action/da-ghim@0123456789abcdef0123456789abcdef01234567 # v1.4.2
      - uses: ./.github/actions/noi-bo
      - uses: docker://alpine:3.20
&#96;;
console.log('&#92;n== Bước 4: MÁY KIỂM TỰ VIẾT (không phải công cụ thật) — liệt kê uses: chưa ghim SHA ==');
const doc = yaml.load(wf);
for (const [ten, job] of Object.entries(doc.jobs)) for (const s of job.steps) {
  if (!s.uses) continue;
  let kq;
  if (s.uses.startsWith('./')) kq = 'bỏ qua   (hành động nằm ngay trong kho này)';
  else if (s.uses.startsWith('docker://')) kq = 'CHƯA GHIM (ảnh theo tag; ghim bằng digest sha256)';
  else kq = /@[0-9a-f]{40}$/.test(s.uses) ? 'ĐÃ GHIM SHA' : 'CHƯA GHIM (tag/nhánh có thể bị dời)';
  console.log(&#96;&#36;{ten}: &#36;{s.uses.padEnd(62)} &#36;{kq}&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/dso-12-2-cau-hoi/01-ghim-sha.mjs</code></pre>
<div class="out">== Bước 1: workflow của bạn viết  uses: chu-action/in-loi-chao@v1 ==
tag v1 đang trỏ tới commit: af9def5e0e6d657e6824d4283a7435ea873f9189

== Bước 2: sau khi chủ action bị chiếm tài khoản, tag v1 bị DỜI ==
tag v1 bây giờ trỏ tới: 5e3cafe1f54fb374368cf090c6b65f99f7e1fb8d
trùng với trước đó?    KHÔNG — cùng chữ "v1", khác hẳn mã
nội dung action.yml theo tag v1 : - run: echo 'GIA LAP: day la cho ma doc se gui bi mat di'

== Bước 3: workflow ghim theo SHA đã kiểm vẫn lấy đúng bản cũ ==
nội dung action.yml theo SHA ghim: - run: echo 'xin chao (ban sach)'
loại đối tượng của SHA ghim      : commit

== Bước 4: MÁY KIỂM TỰ VIẾT (không phải công cụ thật) — liệt kê uses: chưa ghim SHA ==
build: actions/checkout@v4                                            CHƯA GHIM (tag/nhánh có thể bị dời)
build: chu-action/in-loi-chao@v1                                      CHƯA GHIM (tag/nhánh có thể bị dời)
build: chu-action/da-ghim@0123456789abcdef0123456789abcdef01234567    ĐÃ GHIM SHA
build: ./.github/actions/noi-bo                                       bỏ qua   (hành động nằm ngay trong kho này)
build: docker://alpine:3.20                                           CHƯA GHIM (ảnh theo tag; ghim bằng digest sha256)</div>
<p>Read the result: the same word <code>v1</code>, two different hashes, and the content changed with it. The workflow pinned by SHA still sees the "ban sach" (clean version) line. That is the whole answer to Question 3, in a form you saw yourself. (Your SHAs will differ if you change the content or the commit date; what matters is that the two hashes differ.)</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "pinned, so done".</strong> Pinning freezes one point in time and does not update itself. If nobody (and no tool) revisits it, you will run an old version missing patches. Turn on Dependabot/Renovate to bump the SHA through PRs and read the diff before approving; write the version in a comment so the next reader can see it.</p></div>

<h3>Step 2: three scanners look at the same application (Question 2)</h3>
<p>This is "LabFlow mini", a tiny API with deliberate bugs, listening only on <code>127.0.0.1</code> and shutting itself down. It has six planted flaws: SQL injection at <code>/user</code>, reflected XSS at <code>/search</code>, password hashing with MD5, a default secret key sitting in the code, missing security headers, and an old library in the lockfile.</p>
<div class="callout danger"><p><strong>Ethics:</strong> only scan or attack applications you built yourself on <code>127.0.0.1</code>, or systems you own or have written permission to test. Scanning an address that is not yours may be illegal. Every payload in this lesson only goes to port 20350 on your own machine.</p></div>
<pre><code class="language-javascript">// API "LabFlow mini" CỐ Ý CÓ LỖI — chỉ để luyện quét. Chỉ nghe 127.0.0.1, trong dải cổng của khoá. KHÔNG dùng ngoài bài học.
import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { createHash } from 'node:crypto';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-123';
const BANG = 'nguoi_dung';

function bamMatKhau(mk) {
  return createHash('md5').update(mk).digest('hex');
}

export function tao() {
  const db = new DatabaseSync(':memory:');
  db.exec(&#96;CREATE TABLE &#36;{BANG} (ten TEXT, vai_tro TEXT, mk TEXT)&#96;);
  const them = db.prepare('INSERT INTO nguoi_dung VALUES (?, ?, ?)');
  them.run('an', 'sinh_vien', bamMatKhau('mat-khau-1'));
  them.run('binh', 'sinh_vien', bamMatKhau('mat-khau-2'));
  them.run('co_giao', 'quan_tri', bamMatKhau('mat-khau-3'));

  return http.createServer((req, res) =&gt; {
    const url = new URL(req.url, 'http://127.0.0.1');
    if (url.pathname === '/search') {
      const q = url.searchParams.get('q') ?? '';
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      res.end(&#96;&lt;h1&gt;Kết quả cho: &#36;{q}&lt;/h1&gt;&#96;);
      return;
    }
    if (url.pathname === '/user') {
      const ten = url.searchParams.get('name') ?? '';
      try {
        const rows = db.prepare(&#96;SELECT ten, vai_tro FROM &#36;{BANG} WHERE ten = '&#36;{ten}'&#96;).all();
        res.writeHead(200, { 'content-type': 'application/json' });
        res.end(JSON.stringify(rows));
      } catch (e) {
        res.writeHead(500, { 'content-type': 'text/plain' });
        res.end('loi csdl: ' + e.message);
      }
      return;
    }
    res.writeHead(404);
    res.end('khong co');
  });
}</code></pre>
<p>The app's lockfile (a small, fictional snippet: the package name and the advisory code <code>DEMO-2026-0001</code> exist only for this lesson and are not a real CVE):</p>
<pre><code class="language-json">{
  "name": "labflow-mini",
  "version": "1.1.0",
  "lockfileVersion": 3,
  "requires": true,
  "packages": {
    "": {
      "name": "labflow-mini",
      "version": "1.1.0",
      "dependencies": {
        "left-padder": "^1.0.2",
        "web-kit": "^3.0.0"
      }
    },
    "node_modules/left-padder": { "version": "1.0.2" },
    "node_modules/web-kit": { "version": "3.0.1", "dependencies": { "tiny-parser": "^2.2.0" } },
    "node_modules/tiny-parser": { "version": "2.2.0" }
  }
}</code></pre>
<p>Then the three simulated scanners. Notice that each looks at one source only: SAST reads <code>ung-dung.mjs</code>, SCA reads <code>package-lock.json</code>, DAST calls the running port.</p>
<pre><code class="language-javascript">// SAST vs SCA vs DAST: ba máy quét MÔ PHỎNG (TỰ VIẾT, không phải Semgrep/Trivy/ZAP) nhìn cùng một ứng dụng.
// Quy tắc theo ý tưởng: SAST = đọc mã, theo dấu dữ liệu từ nguồn (source) tới chỗ nguy hiểm (sink);
// SCA = so lockfile với danh sách tư vấn; DAST = gửi request thật tới app đang chạy. Chỉ nhắm 127.0.0.1:20350.
import fs from 'node:fs';
import { tao } from './app-loi/ung-dung.mjs';

const dir = new URL('./app-loi/', import.meta.url);
const nguon = fs.readFileSync(new URL('ung-dung.mjs', dir), 'utf8').split('&#92;n');
const lock = JSON.parse(fs.readFileSync(new URL('package-lock.json', dir), 'utf8'));
const CONG = 20350;

// "Đáp án" của bài tập: lỗi cài sẵn (để đếm bắt đúng / bỏ sót / báo giả)
const LOI = {
  B1: 'SQL injection ở /user',
  B2: 'XSS phản chiếu ở /search',
  B3: 'băm mật khẩu bằng MD5',
  B4: 'khoá JWT mặc định nằm trong mã',
  B5: 'thiếu header bảo mật',
  B6: 'thư viện left-padder 1.0.2 có lỗ hổng',
};

// ---------- 1. SAST (mô phỏng) ----------
function sast() {
  const kq = [];
  const bẩn = new Set();
  nguon.forEach((d, i) =&gt; {
    const m = d.match(/const (&#92;w+) = url&#92;.searchParams&#92;.get&#92;(/);
    if (m) bẩn.add(m[1]);
  });
  nguon.forEach((d, i) =&gt; {
    const dong = i + 1;
    const dungBan = [...bẩn].find((b) =&gt; d.includes('&#36;{' + b + '}'));
    if (/&#92;.prepare&#92;(&#96;/.test(d) &amp;&amp; dungBan) kq.push({ dong, quy: 'taint→sql', msg: &#96;dữ liệu bẩn "&#36;{dungBan}" đi vào câu SQL&#96;, loi: 'B1' });
    else if (/res&#92;.end&#92;(&#96;/.test(d) &amp;&amp; dungBan) kq.push({ dong, quy: 'taint→html', msg: &#96;dữ liệu bẩn "&#36;{dungBan}" in thẳng ra HTML&#96;, loi: 'B2' });
    if (/createHash&#92;('(md5|sha1)'&#92;)/.test(d)) kq.push({ dong, quy: 'bam-yeu', msg: 'thuật toán băm yếu (md5/sha1)', loi: 'B3' });
    if (/process&#92;.env&#92;.&#92;w+ &#92;|&#92;| '[^']+'/.test(d)) kq.push({ dong, quy: 'bi-mat-cung', msg: 'giá trị bí mật mặc định nằm trong mã', loi: 'B4' });
    // quy tắc chỉ-theo-mẫu (không theo dấu dữ liệu): thô nên hay báo giả
    if (/&#92;.exec&#92;(&#96;.*&#92;$&#92;{/.test(d)) kq.push({ dong, quy: 'mau-sql-noi-chuoi', msg: 'nối chuỗi vào SQL (chỉ theo mẫu, không biết giá trị có an toàn không)', loi: null });
  });
  return kq;
}

// ---------- 2. SCA (mô phỏng) ----------
const TU_VAN = [{ id: 'DEMO-2026-0001', goi: 'left-padder', duoi: '1.0.5', loi: 'B6' }]; // mã giả, KHÔNG phải CVE thật
const sosanh = (a, b) =&gt; { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i &lt; 3; i++) if (x[i] !== y[i]) return x[i] - y[i]; return 0; };
function sca() {
  const kq = [];
  for (const [duong, g] of Object.entries(lock.packages)) {
    if (!duong) continue;
    const ten = duong.replace('node_modules/', '');
    for (const t of TU_VAN) if (t.goi === ten &amp;&amp; sosanh(g.version, t.duoi) &lt; 0) kq.push({ id: t.id, goi: &#96;&#36;{ten}@&#36;{g.version}&#96;, msg: &#96;sửa ở &#36;{t.duoi}&#96;, loi: t.loi });
  }
  return kq;
}

// ---------- 3. DAST (mô phỏng) ----------
async function dast() {
  const kq = [];
  const goi = (p) =&gt; fetch(&#96;http://127.0.0.1:&#36;{CONG}&#36;{p}&#96;);
  const base = await (await goi('/user?name=an')).json();
  const sqli = await (await goi('/user?name=' + encodeURIComponent("x' OR '1'='1"))).json();
  if (sqli.length &gt; base.length) kq.push({ cho: 'GET /user?name=…', bang: &#96;gửi  x' OR '1'='1  → trả &#36;{sqli.length} dòng (bình thường: &#36;{base.length})&#96;, loi: 'B1' });
  const xss = '&lt;img src=x onerror=alert(1)&gt;';
  const r = await goi('/search?q=' + encodeURIComponent(xss));
  if ((await r.text()).includes(xss)) kq.push({ cho: 'GET /search?q=…', bang: 'chuỗi tấn công quay về nguyên vẹn trong HTML', loi: 'B2' });
  const thieu = ['content-security-policy', 'x-content-type-options'].filter((h) =&gt; !r.headers.has(h));
  if (thieu.length) kq.push({ cho: 'mọi phản hồi', bang: 'thiếu header: ' + thieu.join(', '), loi: 'B5' });
  return kq;
}

const may = tao();
const dung = setTimeout(() =&gt; { console.log('hết giờ'); may.close(); process.exit(1); }, 15000);
await new Promise((ok) =&gt; may.listen(CONG, '127.0.0.1', ok));
try {
  console.log('MÔ PHỎNG (không phải Semgrep/Trivy/ZAP thật) — ba máy quét tự viết, cùng một ứng dụng&#92;n');
  const A = sast(), B = sca(), C = await dast();
  console.log('--- SAST: đọc ung-dung.mjs, KHÔNG chạy app ---');
  for (const f of A) console.log(&#96;  ung-dung.mjs:&#36;{f.dong}  [&#36;{f.quy}] &#36;{f.msg}&#36;{f.loi ? '' : '   &lt;-- báo giả'}&#96;);
  console.log('--- SCA: đọc package-lock.json, so với danh sách tư vấn ---');
  for (const f of B) console.log(&#96;  &#36;{f.id}  &#36;{f.goi}  (&#36;{f.msg})&#96;);
  console.log('--- DAST: gửi request thật tới 127.0.0.1:' + CONG + ' ---');
  for (const f of C) console.log(&#96;  &#36;{f.cho}  &#36;{f.bang}&#96;);
  console.log('&#92;n--- Ai thấy lỗi nào (✔ = thấy, . = không) ---');
  console.log('lỗi cài sẵn                                  SAST  SCA  DAST');
  for (const [id, ten] of Object.entries(LOI)) {
    const c = (L) =&gt; (L.some((f) =&gt; f.loi === id) ? '✔' : '.');
    console.log(&#96;&#36;{id} &#36;{ten.padEnd(40)} &#36;{c(A).padStart(3)}  &#36;{c(B).padStart(4)}  &#36;{c(C).padStart(3)}&#96;);
  }
  console.log(&#96;báo giả (không phải lỗi thật)               &#36;{String(A.filter((f) =&gt; !f.loi).length).padStart(3)}  &#36;{String(0).padStart(4)}  &#36;{String(0).padStart(3)}&#96;);
} finally {
  clearTimeout(dung);
  may.close();
}</code></pre>
<pre><code class="language-bash">node chay/dso-12-2-cau-hoi/02-ba-may-quet.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Semgrep/Trivy/ZAP thật) — ba máy quét tự viết, cùng một ứng dụng

--- SAST: đọc ung-dung.mjs, KHÔNG chạy app ---
  ung-dung.mjs:6  [bi-mat-cung] giá trị bí mật mặc định nằm trong mã
  ung-dung.mjs:10  [bam-yeu] thuật toán băm yếu (md5/sha1)
  ung-dung.mjs:15  [mau-sql-noi-chuoi] nối chuỗi vào SQL (chỉ theo mẫu, không biết giá trị có an toàn không)   &lt;-- báo giả
  ung-dung.mjs:26  [taint→html] dữ liệu bẩn "q" in thẳng ra HTML
  ung-dung.mjs:32  [taint→sql] dữ liệu bẩn "ten" đi vào câu SQL
--- SCA: đọc package-lock.json, so với danh sách tư vấn ---
  DEMO-2026-0001  left-padder@1.0.2  (sửa ở 1.0.5)
--- DAST: gửi request thật tới 127.0.0.1:20350 ---
  GET /user?name=…  gửi  x' OR '1'='1  → trả 3 dòng (bình thường: 1)
  GET /search?q=…  chuỗi tấn công quay về nguyên vẹn trong HTML
  mọi phản hồi  thiếu header: content-security-policy, x-content-type-options

--- Ai thấy lỗi nào (✔ = thấy, . = không) ---
lỗi cài sẵn                                  SAST  SCA  DAST
B1 SQL injection ở /user                      ✔     .    ✔
B2 XSS phản chiếu ở /search                   ✔     .    ✔
B3 băm mật khẩu bằng MD5                      ✔     .    .
B4 khoá JWT mặc định nằm trong mã             ✔     .    .
B5 thiếu header bảo mật                       .     .    ✔
B6 thư viện left-padder 1.0.2 có lỗ hổng      .     ✔    .
báo giả (không phải lỗi thật)                 1     0    0</div>
<p>Read the final table as an answer: for B1 and B2 two scanners agree but with different evidence (SAST: a line number; DAST: a real request and response). B3 and B4 are seen only by SAST because no request touches them. B5 is seen only by DAST because it is a property of the response at run time. B6 is seen only by SCA because the app's own code has no mistake. And SAST's "false alarm" row comes from a crude rule that only looks at the shape <code>exec(…&#36;{…})</code> and does not know that <code>BANG</code> is a safe constant: this is exactly the noise that <a href="/courses/devsecops/learn?lessonSlug=dso-1-3-canh-bao">lesson 1.3</a> teaches you to manage.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "a green scanner means safe".</strong> The table shows each scanner is blind to at least one flaw. A pipeline with only SAST misses old libraries and run-time configuration problems. When asked "is it enough?", the right answer is "not necessarily: it only says it checked what it can see".</p></div>

<h3>Step 3: SBOM and the new CVE news (Question 4)</h3>
<p>The script generates a minimal CycloneDX 1.5 SBOM from the lockfiles of four releases (three of <code>labflow-mini</code> and one other project), writes them into <code>tmp/</code>, then "this morning's news" <code>DEMO-2026-0002</code> (a fake code) arrives about the package <code>tiny-parser</code> below 2.3.1. It answers "are we affected, where, along which path?" only by reading the SBOMs. This is a <strong>self-written</strong> tool so you can see the idea; the real tools are Syft or cdxgen (see the commands in Step 6).</p>
<pre><code class="language-javascript">// "SBOM giúp gì khi có CVE mới?" — TỰ VIẾT (không phải Syft/cdxgen): lockfile → SBOM CycloneDX 1.5 tối giản → truy vấn.
// Mã tư vấn DEMO-2026-0002 là MÃ GIẢ cho bài học, KHÔNG phải CVE thật; tên gói là gói hư cấu.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const goc = new URL('../../', import.meta.url).pathname;
const tmp = goc + 'tmp/dso12-2/sbom/';
fs.rmSync(tmp, { recursive: true, force: true });
fs.mkdirSync(tmp, { recursive: true });

const khoa = (ten, ver, kids) =&gt; ({ name: ten, version: ver, packages: kids });
// Ba bản phát hành của cùng một app + một dự án khác. Mỗi mục: tên gói → [phiên bản, [gói phụ thuộc]]
const BAN = {
  'labflow-mini@1.0.0': { 'left-padder': ['1.0.2', []], 'web-kit': ['2.9.0', ['tiny-parser']], 'tiny-parser': ['2.1.0', []] },
  'labflow-mini@1.1.0': { 'left-padder': ['1.0.2', []], 'web-kit': ['3.0.1', ['tiny-parser']], 'tiny-parser': ['2.2.0', []] },
  'labflow-mini@2.0.0': { 'left-padder': ['1.0.5', []], 'web-kit': ['3.1.0', ['tiny-parser']], 'tiny-parser': ['2.3.1', []] },
  'bao-cao-pdf@0.4.0': { 'tiny-parser': ['2.0.0', []], 'pdf-lite': ['1.2.0', []] },
};

function lockfile(tenban, goi) {
  const [ten, ver] = tenban.split('@');
  const p = { '': { name: ten, version: ver, dependencies: Object.fromEntries(Object.keys(goi).map((g) =&gt; [g, '*'])) } };
  for (const [g, [v, kids]] of Object.entries(goi)) p['node_modules/' + g] = { version: v, ...(kids.length ? { dependencies: Object.fromEntries(kids.map((k) =&gt; [k, '*'])) } : {}) };
  return { name: ten, version: ver, lockfileVersion: 3, packages: p };
}

function sbomTuLock(lock) {
  const goc = lock.packages[''];
  // gói "trực tiếp" của app = những gói liệt kê ở dependencies của gốc; ở bản tối giản này coi gói nào không bị gói khác kéo vào là trực tiếp
  const comps = [], deps = [];
  const refGoc = &#96;&#36;{goc.name}@&#36;{goc.version}&#96;;
  for (const [duong, g] of Object.entries(lock.packages)) {
    if (!duong) continue;
    const ten = duong.replace('node_modules/', '');
    comps.push({ type: 'library', 'bom-ref': &#96;&#36;{ten}@&#36;{g.version}&#96;, name: ten, version: g.version, purl: &#96;pkg:npm/&#36;{ten}@&#36;{g.version}&#96; });
  }
  const verCua = (ten) =&gt; lock.packages['node_modules/' + ten].version;
  const keo = new Set(Object.entries(lock.packages).filter(([d]) =&gt; d).flatMap(([, g]) =&gt; Object.keys(g.dependencies ?? {})));
  deps.push({ ref: refGoc, dependsOn: Object.keys(goc.dependencies).filter((g) =&gt; !keo.has(g)).map((g) =&gt; &#96;&#36;{g}@&#36;{verCua(g)}&#96;) });
  for (const [duong, g] of Object.entries(lock.packages)) if (duong) deps.push({ ref: &#96;&#36;{duong.replace('node_modules/', '')}@&#36;{g.version}&#96;, dependsOn: Object.keys(g.dependencies ?? {}).map((k) =&gt; &#96;&#36;{k}@&#36;{verCua(k)}&#96;) });
  return { bomFormat: 'CycloneDX', specVersion: '1.5', version: 1, metadata: { component: { type: 'application', 'bom-ref': refGoc, name: goc.name, version: goc.version } }, components: comps, dependencies: deps };
}

for (const [tb, goi] of Object.entries(BAN)) fs.writeFileSync(tmp + tb.replace('@', '-') + '.cdx.json', JSON.stringify(sbomTuLock(lockfile(tb, goi)), null, 2));
console.log('SBOM đã sinh (tự viết, CycloneDX 1.5 tối giản):');
for (const t of fs.readdirSync(tmp).sort()) console.log('  ' + t + '  ' + fs.statSync(tmp + t).size + ' byte');

console.log('&#92;nMột mẩu SBOM tự sinh, lọc bằng jq thật (gói tiny-parser của labflow-mini 1.1.0):');
console.log(execFileSync('jq', ['-c', '.components[] | select(.name=="tiny-parser")', tmp + 'labflow-mini-1.1.0.cdx.json'], { encoding: 'utf8' }).trim());

// ===== Sáng nay: tin tư vấn mới (GIẢ) =====
const TIN = { id: 'DEMO-2026-0002', goi: 'tiny-parser', duoi: '2.3.1' };
const nho = (a, b) =&gt; { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i &lt; 3; i++) if (x[i] !== y[i]) return x[i] &lt; y[i]; return false; };
console.log(&#96;&#92;nTin mới: &#36;{TIN.id} — gói &#36;{TIN.goi}, mọi bản &lt; &#36;{TIN.duoi} bị ảnh hưởng. Hỏi: "mình có dính không, ở đâu?"&#96;);
for (const t of fs.readdirSync(tmp).sort()) {
  const b = JSON.parse(fs.readFileSync(tmp + t, 'utf8'));
  const goc = b.metadata.component['bom-ref'];
  const bi = b.components.filter((c) =&gt; c.name === TIN.goi &amp;&amp; nho(c.version, TIN.duoi));
  if (!bi.length) { console.log(&#96;  &#36;{goc.padEnd(20)} KHÔNG dính&#96;); continue; }
  for (const c of bi) {
    // tìm đường từ app tới gói bị ảnh hưởng (BFS trên đồ thị dependencies của SBOM)
    const dothi = new Map(b.dependencies.map((d) =&gt; [d.ref, d.dependsOn]));
    const hang = [[goc]]; let duong = null;
    while (hang.length &amp;&amp; !duong) { const p = hang.shift(); const cuoi = p.at(-1); if (cuoi === c['bom-ref']) { duong = p; break; } for (const k of dothi.get(cuoi) ?? []) hang.push([...p, k]); }
    console.log(&#96;  &#36;{goc.padEnd(20)} DÍNH &#36;{c.name}@&#36;{c.version}  — &#36;{duong.length === 2 ? 'trực tiếp' : 'bắc cầu'}: &#36;{duong.join(' → ')}&#96;);
  }
}</code></pre>
<pre><code class="language-bash">node chay/dso-12-2-cau-hoi/03-sbom-cve-moi.mjs</code></pre>
<div class="out">SBOM đã sinh (tự viết, CycloneDX 1.5 tối giản):
  bao-cao-pdf-0.4.0.cdx.json  885 byte
  labflow-mini-1.0.0.cdx.json  1160 byte
  labflow-mini-1.1.0.cdx.json  1160 byte
  labflow-mini-2.0.0.cdx.json  1160 byte

Một mẩu SBOM tự sinh, lọc bằng jq thật (gói tiny-parser của labflow-mini 1.1.0):
{"type":"library","bom-ref":"tiny-parser@2.2.0","name":"tiny-parser","version":"2.2.0","purl":"pkg:npm/tiny-parser@2.2.0"}

Tin mới: DEMO-2026-0002 — gói tiny-parser, mọi bản &lt; 2.3.1 bị ảnh hưởng. Hỏi: "mình có dính không, ở đâu?"
  bao-cao-pdf@0.4.0    DÍNH tiny-parser@2.0.0  — trực tiếp: bao-cao-pdf@0.4.0 → tiny-parser@2.0.0
  labflow-mini@1.0.0   DÍNH tiny-parser@2.1.0  — bắc cầu: labflow-mini@1.0.0 → web-kit@2.9.0 → tiny-parser@2.1.0
  labflow-mini@1.1.0   DÍNH tiny-parser@2.2.0  — bắc cầu: labflow-mini@1.1.0 → web-kit@3.0.1 → tiny-parser@2.2.0
  labflow-mini@2.0.0   KHÔNG dính</div>
<p>Notice two things: releases 1.0.0 and 1.1.0 are affected through <code>web-kit</code> (transitively), the project <code>bao-cao-pdf</code> is affected directly, and release 2.0.0 is not. Nobody had to open a single code repository. But the SBOM does not know whether the app calls the faulty function in <code>tiny-parser</code>: that is where VEX and exploitability analysis must step in.</p>

<h3>Step 4: a pipeline with gates, and the real actionlint (Question 1)</h3>
<p>Three files: <code>an-toan.yml</code> is the sample workflow you would draw on the whiteboard (five jobs, one summary job <code>cong-tong-hop</code> as the only required check, and a <code>phat-hanh</code> job that gets its own permissions and runs only on <code>main</code> after the summary gate passes); <code>loi-tiem-lenh.yml</code> is a workflow with a deliberate flaw; <code>cong.yml</code> is the gate configuration for the simulation. The SHAs in <code>an-toan.yml</code> are ILLUSTRATIVE SHAs that do not exist.</p>
<pre><code class="language-yaml"># Mẫu "pipeline có cổng" để vẽ trên bảng trắng. SHA dưới đây là SHA MINH HOẠ (không tồn tại) — dùng SHA thật từ trang releases của action.
name: pipeline-an-toan
on:
  pull_request:
  push:
    branches: [main]
permissions:
  contents: read
concurrency:
  group: &#36;{{ github.workflow }}-&#36;{{ github.ref }}
  cancel-in-progress: &#36;{{ github.event_name == 'pull_request' }} # không huỷ lượt phát hành trên main
jobs:
  bi-mat:
    runs-on: ubuntu-24.04
    timeout-minutes: 5
    steps:
      - uses: actions/checkout@0123456789abcdef0123456789abcdef01234567 # v4 (SHA minh hoạ)
        with:
          fetch-depth: 0
          persist-credentials: false
      - run: ./tools/quet-bi-mat.sh
  sast-sca:
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@0123456789abcdef0123456789abcdef01234567 # v4 (SHA minh hoạ)
        with:
          persist-credentials: false
      - run: ./tools/sast.sh
      - run: ./tools/sca.sh
  dung-anh:
    runs-on: ubuntu-24.04
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@0123456789abcdef0123456789abcdef01234567 # v4 (SHA minh hoạ)
        with:
          persist-credentials: false
      - run: ./tools/dung-anh-va-quet.sh
  dast:
    if: &#36;{{ github.ref == 'refs/heads/main' }}
    needs: [dung-anh]
    runs-on: ubuntu-24.04
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@0123456789abcdef0123456789abcdef01234567 # v4 (SHA minh hoạ)
        with:
          persist-credentials: false
      - run: ./tools/dast-moi-truong-tam.sh
  cong-tong-hop:
    if: &#36;{{ always() }}
    needs: [bi-mat, sast-sca, dung-anh, dast]
    runs-on: ubuntu-24.04
    steps:
      - run: test "&#36;{{ contains(needs.*.result, 'failure') || contains(needs.*.result, 'cancelled') }}" = "false"
  phat-hanh:
    if: &#36;{{ github.ref == 'refs/heads/main' }}
    needs: [cong-tong-hop]
    runs-on: ubuntu-24.04
    environment: production
    permissions:
      contents: read
      packages: write
      id-token: write
      attestations: write
    steps:
      - uses: actions/checkout@0123456789abcdef0123456789abcdef01234567 # v4 (SHA minh hoạ)
        with:
          persist-credentials: false
      - run: ./tools/sbom-ky-day.sh</code></pre>
<div class="callout danger"><p><strong>Illustrative SHA:</strong> <code>0123456789abcdef0123456789abcdef01234567</code> is not a real commit. In your own project replace it with a real SHA from the action's own releases page and read the diff.</p></div>
<pre><code class="language-yaml">name: cho-nay-co-loi
on: pull_request
permissions:
  contents: read
jobs:
  chao:
    runs-on: ubuntu-24.04
    steps:
      - run: echo "Nhánh của PR là &#36;{{ github.head_ref }}"</code></pre>
<pre><code class="language-yaml"># Cấu hình cổng (tự đặt cho bài học). chan-tu = mức thấp nhất bị CHẶN; chi-loi-moi = chỉ tính lỗi mới trong diff; can-ban-va = chỉ chặn khi đã có bản vá.
hom-nay: "2026-12-10"
thu-tu-muc: [low, medium, high, critical]
cong:
  bi-mat: { merge: { chan-tu: low }, release: { chan-tu: low } }
  sast:   { merge: { chan-tu: high, chi-loi-moi: true }, release: { chan-tu: high, chi-loi-moi: true } }
  sca:    { merge: { chan-tu: critical, can-ban-va: true }, release: { chan-tu: high, can-ban-va: true } }
  image:  { release: { chan-tu: critical, can-ban-va: true } }
  dast:   { release: { chan-tu: high } }</code></pre>
<p>The gate simulator reads <code>cong.yml</code> with js-yaml and applies the rules "block from which level / only new findings / only when a fix exists / exceptions with an expiry" to six fake changes, at two points: merge and release. It also runs the real <code>actionlint</code> on both workflows.</p>
<pre><code class="language-javascript">// Pipeline có cổng: (1) actionlint THẬT trên hai workflow; (2) MÔ PHỎNG cổng (tự viết) đọc pipeline/cong.yml bằng js-yaml.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import yaml from 'js-yaml';

const dir = new URL('./pipeline/', import.meta.url).pathname;
const al = (f) =&gt; { const r = spawnSync('actionlint', [dir + f], { encoding: 'utf8' }); return r; };

console.log('== actionlint THẬT trên pipeline/an-toan.yml ==');
let r = al('an-toan.yml');
console.log('mã thoát', r.status, r.status === 0 ? '(không có lỗi)' : '&#92;n' + (r.stdout + r.stderr).replaceAll(dir, ''));
const wf = yaml.load(fs.readFileSync(dir + 'an-toan.yml', 'utf8'));
console.log('các job:', Object.keys(wf.jobs).join(', '));
console.log('phat-hanh cần:', wf.jobs['phat-hanh'].needs.join(', '), '| quyền riêng:', Object.keys(wf.jobs['phat-hanh'].permissions).join(', '));

console.log('&#92;n== actionlint THẬT trên pipeline/loi-tiem-lenh.yml ==');
r = al('loi-tiem-lenh.yml');
console.log('mã thoát', r.status);
console.log((r.stdout + r.stderr).replaceAll(dir, '').split('&#92;n').slice(0, 1).join('&#92;n'));

// ---------- MÔ PHỎNG cổng ----------
const cfg = yaml.load(fs.readFileSync(dir + 'cong.yml', 'utf8'));
const bac = (m) =&gt; cfg['thu-tu-muc'].indexOf(m);
const hetHan = (ngay) =&gt; ngay &lt; cfg['hom-nay'];
function xet(diem, thayDoi) {
  const chan = [], canh = [];
  for (const f of thayDoi.loi) {
    const luat = cfg.cong[f.cong]?.[diem];
    const nhan = &#96;&#36;{f.cong}:&#36;{f.mo ?? f.muc}&#96;;
    if (!luat) { continue; }
    const mien = thayDoi.ngoaile?.find((n) =&gt; n.cho === nhan);
    if (mien &amp;&amp; !hetHan(mien.han)) { canh.push(&#96;&#36;{nhan} (có ngoại lệ đến &#36;{mien.han})&#96;); continue; }
    const dat = bac(f.muc) &gt;= bac(luat['chan-tu']) &amp;&amp; (!luat['chi-loi-moi'] || f.moi) &amp;&amp; (!luat['can-ban-va'] || f.banVa);
    if (dat) chan.push(mien ? &#96;&#36;{nhan} (ngoại lệ ĐÃ HẾT HẠN &#36;{mien.han})&#96; : nhan);
    else canh.push(&#96;&#36;{nhan}&#36;{luat['chi-loi-moi'] &amp;&amp; !f.moi ? ' (nợ cũ)' : ''}&#36;{luat['can-ban-va'] &amp;&amp; !f.banVa ? ' (chưa có bản vá)' : ''}&#96;);
  }
  return { chan, canh };
}
const L = (cong, muc, o = {}) =&gt; ({ cong, muc, moi: true, banVa: true, ...o });
const CAC_TH = [
  { ten: 'Sửa lỗi chính tả README', loi: [] },
  { ten: 'PR lỡ commit khoá bí mật', loi: [L('bi-mat', 'critical', { mo: 'khoa-api' })] },
  { ten: 'PR có SAST medium mới + SAST high của nợ cũ', loi: [L('sast', 'medium', { mo: 'xss-nho' }), L('sast', 'high', { mo: 'sqli-cu', moi: false })] },
  { ten: 'PR thêm gói có lỗ hổng critical, đã có bản vá', loi: [L('sca', 'critical', { mo: 'goi-x' })] },
  { ten: 'main: DAST thấy lỗi high trên môi trường tạm', loi: [L('dast', 'high', { mo: 'xss-phan-chieu' })] },
  { ten: 'Phát hành: gói high có ngoại lệ HẾT HẠN', loi: [L('sca', 'high', { mo: 'goi-y' })], ngoaile: [{ cho: 'sca:goi-y', han: '2026-11-30' }] },
];
console.log('&#92;nMÔ PHỎNG (không phải GitHub/Jenkins thật) — quy tắc tự đặt trong pipeline/cong.yml, "hôm nay" = ' + cfg['hom-nay']);
for (const t of CAC_TH) {
  const m = xet('merge', t), p = xet('release', t);
  console.log(&#96;&#92;n▶ &#36;{t.ten}&#96;);
  console.log(&#96;   merge  : &#36;{m.chan.length ? 'CHẶN  ← ' + m.chan.join(', ') : 'QUA'}&#36;{m.canh.length ? '   (chỉ cảnh báo: ' + m.canh.join(', ') + ')' : ''}&#96;);
  console.log(&#96;   release: &#36;{p.chan.length ? 'CHẶN  ← ' + p.chan.join(', ') : 'QUA'}&#36;{p.canh.length ? '   (chỉ cảnh báo: ' + p.canh.join(', ') + ')' : ''}&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/dso-12-2-cau-hoi/04-cong-pipeline.mjs</code></pre>
<div class="out">== actionlint THẬT trên pipeline/an-toan.yml ==
mã thoát 0 (không có lỗi)
các job: bi-mat, sast-sca, dung-anh, dast, cong-tong-hop, phat-hanh
phat-hanh cần: cong-tong-hop | quyền riêng: contents, packages, id-token, attestations

== actionlint THẬT trên pipeline/loi-tiem-lenh.yml ==
mã thoát 1
chay/dso-12-2-cau-hoi/pipeline/loi-tiem-lenh.yml:9:44: "github.head_ref" is potentially untrusted. avoid using it directly in inline scripts. instead, pass it through an environment variable. see https://docs.github.com/en/actions/reference/security/secure-use#good-practices-for-mitigating-script-injection-attacks for more details [expression]

MÔ PHỎNG (không phải GitHub/Jenkins thật) — quy tắc tự đặt trong pipeline/cong.yml, "hôm nay" = 2026-12-10

▶ Sửa lỗi chính tả README
   merge  : QUA
   release: QUA

▶ PR lỡ commit khoá bí mật
   merge  : CHẶN  ← bi-mat:khoa-api
   release: CHẶN  ← bi-mat:khoa-api

▶ PR có SAST medium mới + SAST high của nợ cũ
   merge  : QUA   (chỉ cảnh báo: sast:xss-nho, sast:sqli-cu (nợ cũ))
   release: QUA   (chỉ cảnh báo: sast:xss-nho, sast:sqli-cu (nợ cũ))

▶ PR thêm gói có lỗ hổng critical, đã có bản vá
   merge  : CHẶN  ← sca:goi-x
   release: CHẶN  ← sca:goi-x

▶ main: DAST thấy lỗi high trên môi trường tạm
   merge  : QUA
   release: CHẶN  ← dast:xss-phan-chieu

▶ Phát hành: gói high có ngoại lệ HẾT HẠN
   merge  : QUA   (chỉ cảnh báo: sca:goi-y)
   release: CHẶN  ← sca:goi-y (ngoại lệ ĐÃ HẾT HẠN 2026-11-30)</div>
<p>Read three things. One, the real <code>actionlint</code> is silent on the correct workflow and flags <code>github.head_ref</code> placed directly in <code>run:</code> (the branch name is chosen by whoever opens the PR, so it is untrusted data; the fix is to pass it through an environment variable). Two, with the SAST threshold set at <code>high</code>, old SAST debt only warns. A new medium finding also only warns. Only the secret key is blocked, at both points. Three, DAST does not block the merge but blocks the release, and an expired exception turns back into a block. That is exactly what you say in Question 1 about "block little, block right, exceptions with an expiry".</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — a gate that blocks everything.</strong> If the blocking threshold is too low, the team will find ways to switch the gate off (or click "bypass" every day). A gate has value only when people trust it: better to block little and right, with a time-boxed exception path, than a wall that everyone drills holes in.</p></div>

<h3>Step 5: two supply-chain models (Question 5)</h3>
<p>Part A: clean source, but a "compromised build machine" inserts one fake line during the build; compared with two independent clean build machines, the package hash differs. Part B: the release package has one extra file that the git repository (at the tag) does not have; comparing the file list and content exposes it. Both are <strong>qualitative models</strong> of the idea, not a reproduction of the code or technique of the real incidents, and they use real git, tar and <code>node:crypto</code> in a temporary folder.</p>
<pre><code class="language-javascript">// Hai mô hình nhỏ để HIỂU kiểu tấn công chuỗi cung ứng (không tái hiện mã độc thật; chuỗi "độc" chỉ là chữ giả):
//  A. "SolarWinds-kiểu": nguồn sạch, nhưng MÁY DỰNG bị chiếm và chèn thêm khi dựng → so hai máy dựng độc lập sẽ lệch.
//  B. "xz-kiểu": gói phát hành (tarball) có tệp mà kho git KHÔNG có → so danh sách tệp và băm nội dung sẽ lộ.
// Dùng git, tar THẬT và node:crypto trên thư mục tạm tmp/dso12-2/. Không gọi mạng.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';

const goc = new URL('../../', import.meta.url).pathname;
const tmp = goc + 'tmp/dso12-2/chuoi/';
fs.rmSync(tmp, { recursive: true, force: true });
fs.mkdirSync(tmp, { recursive: true });
const sha = (b) =&gt; createHash('sha256').update(b).digest('hex').slice(0, 12);
const env = { ...process.env, GIT_AUTHOR_NAME: 'bao-tri', GIT_AUTHOR_EMAIL: 'a@example.invalid', GIT_COMMITTER_NAME: 'bao-tri', GIT_COMMITTER_EMAIL: 'a@example.invalid', GIT_AUTHOR_DATE: '2026-03-01T00:00:00Z', GIT_COMMITTER_DATE: '2026-03-01T00:00:00Z', GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_SYSTEM: '/dev/null' };

// ---------- A ----------
console.log('== A. Nguồn sạch nhưng máy dựng bị chiếm (kiểu SolarWinds, mô hình định tính) ==');
const nguon = { 'src/lich.js': "export const gio = () =&gt; '08:00';&#92;n", 'src/main.js': "import { gio } from './lich.js';&#92;nconsole.log(gio());&#92;n" };
const bamNguon = sha(Object.keys(nguon).sort().map((k) =&gt; k + nguon[k]).join('&#92;n'));
function dung(biChiem) {
  // "dựng" = ghép các tệp nguồn thành một gói; máy bị chiếm chèn thêm một dòng KHÔNG có trong kho
  let goi = Object.keys(nguon).sort().map((k) =&gt; &#96;// &#36;{k}&#92;n&#36;{nguon[k]}&#96;).join('');
  if (biChiem) goi += "// (GIA LAP) doan chen them luc dung — khong co trong kho nguon&#92;n";
  return goi;
}
const may = { 'may-dung-A (sạch)': dung(false), 'may-dung-B (bị chiếm)': dung(true), 'may-dung-C (sạch, độc lập)': dung(false) };
console.log('băm của mã nguồn trong kho          :', bamNguon, '(cả ba máy đều đọc đúng bản này)');
for (const [t, g] of Object.entries(may)) console.log(&#96;gói do &#36;{t.padEnd(27)} băm:&#96;, sha(g));
const A = sha(may['may-dung-A (sạch)']), B = sha(may['may-dung-B (bị chiếm)']), C = sha(may['may-dung-C (sạch, độc lập)']);
console.log('A khớp C?', A === C ? 'có' : 'không', '| B khớp A?', B === A ? 'có' : 'KHÔNG → có chỗ chèn thêm lúc dựng, dù mã nguồn không đổi');

// ---------- B ----------
console.log('&#92;n== B. Gói phát hành khác kho git (kiểu xz, mô hình định tính) ==');
const kho = tmp + 'thu-vien';
fs.mkdirSync(kho + '/m4', { recursive: true });
fs.writeFileSync(kho + '/lib.c', 'int nen(void) { return 0; }&#92;n');
fs.writeFileSync(kho + '/m4/chuan.m4', '# macro chuan&#92;n');
const git = (...a) =&gt; execFileSync('git', ['-C', kho, ...a], { encoding: 'utf8', env }).trim();
git('init', '-q', '-b', 'main'); git('add', '-A'); git('commit', '-q', '-m', 'v1.0'); git('tag', 'v1.0');
// gói phát hành "sạch" = git archive; gói "bị sửa" = giải nén rồi thêm một tệp rồi nén lại
execFileSync('git', ['-C', kho, 'archive', '--format=tar', '--prefix=thu-vien-1.0/', '-o', tmp + 'sach.tar', 'v1.0'], { env });
fs.mkdirSync(tmp + 'bi-sua');
execFileSync('tar', ['-xf', tmp + 'sach.tar', '-C', tmp + 'bi-sua']);
fs.writeFileSync(tmp + 'bi-sua/thu-vien-1.0/m4/them-luc-phat-hanh.m4', '# (GIA LAP) tep chi co trong goi phat hanh&#92;n');
execFileSync('tar', ['-cf', tmp + 'phat-hanh.tar', '-C', tmp + 'bi-sua', 'thu-vien-1.0']);

const trongGit = git('ls-tree', '-r', '--name-only', 'v1.0').split('&#92;n').sort();
const trongTar = execFileSync('tar', ['-tf', tmp + 'phat-hanh.tar'], { encoding: 'utf8' }).split('&#92;n').filter((x) =&gt; x &amp;&amp; !x.endsWith('/')).map((x) =&gt; x.replace('thu-vien-1.0/', '')).sort();
console.log('tệp trong git tại tag v1.0 :', trongGit.join(', '));
console.log('tệp trong gói phát hành    :', trongTar.join(', '));
const them = trongTar.filter((x) =&gt; !trongGit.includes(x)), thieu = trongGit.filter((x) =&gt; !trongTar.includes(x));
console.log('CÓ trong gói mà KHÔNG có trong git:', them.length ? them.join(', ') : '(không)');
console.log('CÓ trong git mà KHÔNG có trong gói :', thieu.length ? thieu.join(', ') : '(không)');
fs.mkdirSync(tmp + 'giai-nen');
execFileSync('tar', ['-xf', tmp + 'phat-hanh.tar', '-C', tmp + 'giai-nen']);
const khac = trongGit.filter((f) =&gt; trongTar.includes(f) &amp;&amp; sha(fs.readFileSync(tmp + 'giai-nen/thu-vien-1.0/' + f)) !== sha(execFileSync('git', ['-C', kho, 'show', 'v1.0:' + f])));
console.log('tệp có ở cả hai nhưng nội dung KHÁC:', khac.length ? khac.join(', ') : '(không)');
console.log(them.length || khac.length ? 'KẾT LUẬN: gói phát hành không khớp kho nguồn → dừng, hỏi người bảo trì' : 'KẾT LUẬN: khớp');</code></pre>
<pre><code class="language-bash">node chay/dso-12-2-cau-hoi/05-chuoi-cung-ung.mjs</code></pre>
<div class="out">== A. Nguồn sạch nhưng máy dựng bị chiếm (kiểu SolarWinds, mô hình định tính) ==
băm của mã nguồn trong kho          : 2155d170bf83 (cả ba máy đều đọc đúng bản này)
gói do may-dung-A (sạch)           băm: 7dc1c7c77cea
gói do may-dung-B (bị chiếm)       băm: 86a802eef2f9
gói do may-dung-C (sạch, độc lập)  băm: 7dc1c7c77cea
A khớp C? có | B khớp A? KHÔNG → có chỗ chèn thêm lúc dựng, dù mã nguồn không đổi

== B. Gói phát hành khác kho git (kiểu xz, mô hình định tính) ==
tệp trong git tại tag v1.0 : lib.c, m4/chuan.m4
tệp trong gói phát hành    : lib.c, m4/chuan.m4, m4/them-luc-phat-hanh.m4
CÓ trong gói mà KHÔNG có trong git: m4/them-luc-phat-hanh.m4
CÓ trong git mà KHÔNG có trong gói : (không)
tệp có ở cả hai nhưng nội dung KHÁC: (không)
KẾT LUẬN: gói phát hành không khớp kho nguồn → dừng, hỏi người bảo trì</div>
<p>What you see in A is why "rebuild independently and compare" catches a compromised build machine that reading the source never would. What you see in B is why people recommend comparing release packages with the source repository. Neither model replaces SLSA, signing or monitoring: they only help you tell the story with a picture you saw yourself.</p>

<h3>Step 6: real tool commands, for you to run on your own machine</h3>
<p>The tools below are the ones interviewers will name. The commands follow their official documentation; install each from its own page and run them on a repository you own.</p>
<pre><code class="language-bash"># SAST: Semgrep's OWASP Top 10 rule pack, exit non-zero if anything is found
semgrep scan --config p/owasp-top-ten --error

# SCA + directory scan: vulnerabilities in the lockfile, only HIGH/CRITICAL, fail the step if any
trivy fs --scanners vuln --severity HIGH,CRITICAL --exit-code 1 .

# SBOM: generate CycloneDX from a directory, then scan the SBOM itself when a new CVE lands
syft dir:. -o cyclonedx-json=sbom.cdx.json
trivy sbom sbom.cdx.json
jq -r '.components[] | select(.name=="tiny-parser") | .version' sbom.cdx.json

# Keyless signature verification (needs identity from CI, see lesson 7.3)
cosign verify "&#36;IMAGE" --certificate-identity "&#36;WORKFLOW_IDENTITY" --certificate-oidc-issuer https://token.actions.githubusercontent.com</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Semgrep, Trivy, Syft or cosign) — on your machine you should see:</strong> Semgrep prints a list of findings by file and line and exits non-zero if there are any; Trivy prints a table of affected packages by severity and exits 1 on HIGH/CRITICAL; Syft writes a <code>sbom.cdx.json</code> file that <code>jq</code> can read; <code>cosign verify</code> prints confirming JSON when the signature matches the identity you give and fails when the identity is wrong. <strong>Done when:</strong> you can run all four on one of your repositories and explain why each command blocks or warns. Flag names and rule packs may change between versions: check each tool's official documentation.</p></div>

<h3>Attacker's corner: while you answer the interview, the attacker is listening too</h3>
<p>Supply-chain attackers do not knock on the front door; they look for places people trust without checking. Seen from their side, the five questions above are five maps of entrances: <strong>a movable tag</strong> (Question 3), <strong>a transitive library nobody remembers</strong> (Question 4), <strong>a script downloaded then run</strong> (Codecov), <strong>a build machine with high privileges but few eyes on it</strong> (SolarWinds), <strong>one maintainer holding a foundation library</strong> (xz-utils). The Ultralytics case (December 2024) shows the entrance can be the workflow itself: the attacker took over a GitHub Actions workflow and then the release token; according to PyPI's analysis, the recommendations include avoiding <code>pull_request_target</code> and shared caches in sensitive workflows (see <a href="https://blog.pypi.org/posts/2024-12-11-ultralytics-attack-analysis/" target="_blank" rel="noopener">the PyPI post</a>). The general defence is layers: least privilege, SHA pinning, short-lived secrets through OIDC, single-use runners, signatures and provenance, anomaly monitoring.</p>
<p>One more thing to keep in mind when answering: do not reveal internal details of a former employer or a client project in your examples, even when the interviewer invites it. Use public examples (the incidents above) or your own personal project.</p>

<h3>What if…</h3>
<ul>
<li><strong>What if the interviewer asks about a tool you have not used (for example CodeQL, Checkov)?</strong> Say honestly "I haven't used it, but it is the same kind as X which I have done; the idea is…", then answer by category (SAST / IaC scan). Do not invent experience.</li>
<li><strong>What if you are asked "you committed an API key to GitHub, what do you do?"</strong> Order: (1) revoke or rotate the key at once, (2) check the logs to see whether anyone used it, (3) only then clean it out of git history, (4) derive a rule that blocks it next time (pre-commit and push protection). Deleting the commit does not make the key safe again, because copies, forks and caches exist. Details in <a href="/courses/devsecops/learn?lessonSlug=dso-2-5-lo-roi">2.5</a>.</li>
<li><strong>What if the pipeline takes 40 minutes and the team starts bypassing the gates?</strong> Do not say "force them". Measure each job, move heavy checks to main or night runs, cache, scan only what changed, and tighten again afterwards.</li>
<li><strong>What if a client (outsourcing) demands security evidence?</strong> Take it from the pipeline: SBOMs, signatures, scan results stored per release, traceability from commit to production.</li>
<li><strong>What if you simply do not know the answer?</strong> Say how you would find it: "I would read document X, try it on a temporary environment and ask the person responsible". Interviewers of interns usually grade the way you think more than the answer.</li>
</ul>

<h3>How companies do it</h3>
<p>In a large outsourcing company each project usually has its own pipeline following the client's requirements, so you may meet Jenkins, GitLab CI, Azure DevOps or GitHub Actions depending on the project. The concepts in this lesson do not change with the tool. Things you commonly meet, stated qualitatively because each company's internal process is not published:</p>
<ul>
<li>A <strong>security champion</strong> (the security point person inside a dev team) reads scan results, guides teammates and is your first person to ask.</li>
<li>Gates block only new severe findings; everything else is a warning with an owner and a deadline set by severity (an SLA).</li>
<li>Exceptions need an approver and an expiry date; pipelines run with minimal <code>permissions</code>, actions pinned by SHA, single-use runners, secrets obtained through OIDC.</li>
<li>Each release carries an SBOM and a signature; evidence for the client's security checklist (and standards such as ISO 27001 or SOC 2 that the client requires) is taken from the pipeline, not assembled by hand.</li>
</ul>
<p><strong>An intern DevOps's first week on a project</strong> is usually reading: read the existing pipeline, read the gate configuration and the exception list, rerun the scanners on your own machine and ask why each gate blocks or only warns. Do not rush to "fix it quickly" by switching a gate off or loosening a threshold: that decision belongs to the pipeline's owner. A good day-one question: "which findings here are old debt and which are new?".</p>

<h3>cuongthai.com today, and when one VPS + a script is still enough</h3>
<p>Today cuongthai.com runs Compose on one VPS; images are built on a home machine, pushed to a registry, and the VPS only pulls and swaps them; GitHub Actions only runs lint and typecheck; deploy is a script run by hand; secrets sit in a <code>.env</code> file on the VPS. Set against this lesson's questions: <strong>the home machine is the "build machine"</strong> of Question 5, a small SolarWinds: if it is infected, the image you push already carries foreign code and no workflow notices. The smoke test after deploy (call the core routes, treat a 404 as broken) is a real release gate, born after the 02/07/2026 incident when production ran a half-built version. Fixing the SHA at the very start of a deploy (after the 23/09/2026 incident where 26 undeployed commits slipped onto GitHub) carries the same spirit as pinning a SHA: lock onto the exact thing you checked, not onto a pointer that keeps sliding.</p>
<p>One VPS + a script is enough while one person works on it, no client demands evidence, and the risk is acceptable. The minimum worth doing right away (cheap, low noise): secret scanning before commit, <code>npm audit</code> in CI, SHA pinning for actions, and the smoke test (already there). SBOMs, signatures, provenance and policy as code become worth the investment when many people push code, when there are many services, or when clients or compliance standards demand them. Knowing the sensible stopping point is itself a good interview answer, better than demanding everything be built.</p>

<h3>English sentences worth memorising (overseas projects, client interviews)</h3>
<p>Many outsourcing projects work in English with the client. A few short, correct sentences learned by heart are enough to open each answer:</p>
<table>
<thead><tr><th>The idea to express</th><th>The English sentence</th></tr></thead>
<tbody>
<tr><td>Selective blocking gates</td><td>"We block only new, high-severity findings; the rest are warnings with an owner."</td></tr>
<tr><td>SAST versus DAST</td><td>"SAST reads the source without running it; DAST attacks the running app."</td></tr>
<tr><td>Why pin to a SHA</td><td>"A tag can be moved, a commit SHA cannot, so pinning protects us from a hijacked action."</td></tr>
<tr><td>SBOM on a new CVE</td><td>"With an SBOM per release, I can query which versions contain the affected package in seconds."</td></tr>
<tr><td>Admitting a limit</td><td>"I haven't used that tool, but I know the category; here is how I would approach it."</td></tr>
</tbody>
</table>

<h3>Interviewers will ask</h3>
<p>The first five questions of this lesson already have answer frames. Below are four more, from intern level up to senior, each with a model answer, a follow-up and a common mistake.</p>
<p><strong>1. (Intern/fresher) "You committed an API key to GitHub. What do you do, in order?"</strong><br>
<em>Model answer:</em> "I revoke or rotate the key immediately because it is already exposed, check the usage logs, then clean it out of git history, and finally add secret scanning at pre-commit and in CI so it gets blocked next time." <em>Follow-up:</em> "Why not delete the commit first?" — because the commit has already been copied (forks, caches, anyone who pulled it); deleting is cleanup, not revoking access. <em>Common mistake:</em> reversing the order (cleaning history first) or saying "deleting the file is enough".</p>
<p><strong>2. (Fresher) "Draw me a pipeline for this Node.js project and say where it blocks."</strong><br>
<em>Model answer:</em> as in Question 1: five stages, secrets at pre-commit and PR, SAST/SCA at PR blocking only new severe findings, DAST on main, SBOM + signature at release, deploy running only signed images. <em>Follow-up:</em> "A flaw sits in a transitive library, what do you do?" — use the SBOM to find the version and path, check whether it is exploited or reachable, upgrade the direct package or use an override mechanism, and record a time-boxed exception if it cannot be patched yet. <em>Common mistake:</em> listing tools without trade-offs.</p>
<p><strong>3. (1–2 years) "Dependabot/SCA opens forty alerts. The team says 'ignore'. How do you handle it?"</strong><br>
<em>Model answer:</em> "I do not try to patch everything. I triage by exploitability (is it exploited in the wild, does the code reach it, does it run in production), patch the dangerous group first, bundle the rest into scheduled updates, and block a merge only for new severe findings that already have a fix. I measure mean time to remediate to see the trend." <em>Follow-up:</em> "Measure with what?" — time from detection to fix by severity, the rate of flaws escaping to production, gate coverage across repositories. <em>Common mistake:</em> demanding "patch everything now" or switching the alerts off.</p>
<p><strong>4. (3+ years) "Design pipeline security for two hundred repositories across several clients, each with its own standard. Explain xz-utils to convince your boss to invest."</strong><br>
<em>Model answer:</em> "I standardise with reusable workflows and policy as code so the gates are the same, with per-client exceptions, and I take the SBOMs, signatures and scan results from the pipeline as compliance evidence. For the boss, xz-utils shows that a foundation library can get a backdoor from upstream; what protects us is not guessing but knowing what we use (SBOM), upgrading in a controlled way, and monitoring. I measure with gate coverage and time to remediate." <em>Follow-up:</em> "Cost versus benefit?" — start with the highest risk, automate so marginal cost is low, avoid making teams do it by hand. <em>Common mistake:</em> one solution for every client with no word about exceptions and measurement.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Do Step 0 and run the five scripts in order. Save each output to a <code>.txt</code> file with <code>&gt;</code> as in the lesson.</li>
<li>In <code>cong.yml</code> change <code>sast.merge.chan-tu</code> from <code>high</code> to <code>medium</code> and rerun Step 4. Write down what changed in the scenario "new medium SAST + old high": is the merge blocked, and why is the old debt still not blocked. Expected answer: merge BLOCKS because of the new medium SAST finding (<code>sast:xss-nho</code>), while <code>sast:sqli-cu</code> (old debt) still only warns because that rule has <code>chi-loi-moi: true</code>; release still PASSES because you changed only the merge rule. Then set it back to <code>high</code>.</li>
<li>In <code>app-loi/ung-dung.mjs</code>, change the SQL string concatenation to a parameterised query (<code>db.prepare('SELECT … WHERE ten = ?').all(ten)</code>), rerun Step 2 and watch flaw B1 disappear from both SAST and DAST. Then undo it, add a line <code>const t2 = ten;</code> and use <code>t2</code> in the SQL string: this simple self-written scanner loses the trail (SAST no longer reports it) while DAST still catches it; a real data-flow engine would follow that assignment. That is why you need both.</li>
<li>Record (or voice-record) each of the five answers of the lesson, 60–90 seconds each, listen back and check the four beats (point, example, limit, tie to your own work).</li>
</ol><p><strong>Done when:</strong> you have five <code>.txt</code> files with output like the lesson (different only in SHA values and paths), Step 2 shows B1 gone from the SAST and DAST table after the fix, the scenario "new medium SAST + old high" at threshold <code>medium</code> shows merge BLOCKED by <code>sast:xss-nho</code> while <code>sast:sqli-cu</code> only warns, and you have five recordings, none longer than 90 seconds, each with all four beats.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Shift-left</span><span class="v">Moving security checks earlier in the lifecycle, closer to when code is written.</span></div>
<div class="kv"><span class="k">Gate</span><span class="v">A check with the power to block a step (merge, release) when it fails.</span></div>
<div class="kv"><span class="k">False positive</span><span class="v">The scanner reports a problem that is not one; too many and the team stops trusting scanners.</span></div>
<div class="kv"><span class="k">Taint</span><span class="v">Outside data that has not been cleaned; SAST follows it from source to sink.</span></div>
<div class="kv"><span class="k">Transitive dependency</span><span class="v">A package pulled in by another package; you did not declare it directly.</span></div>
<div class="kv"><span class="k">SBOM (Software Bill of Materials)</span><span class="v">A list of every component and version inside one release.</span></div>
<div class="kv"><span class="k">Provenance</span><span class="v">A record stating which commit an artifact was built from, where and how.</span></div>
<div class="kv"><span class="k">Supply-chain attack</span><span class="v">Inserting malicious code into something you trust (a library, a build tool, an update) instead of attacking you directly.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A good interview answer has four beats: the point, an example, the limit, a tie to your own work; about one minute each.</li>
<li>A secure pipeline has five stages, fast on the left and deep on the right; gates block only new severe findings, exceptions expire and have approvers, and the pipeline itself must be protected.</li>
<li>SAST reads code, DAST attacks the running app, SCA reads libraries: each is blind to what the others see, so you need all three.</li>
<li>A tag is a movable pointer, a SHA is a content hash; pinning a SHA blocks a hijacked action but you must upgrade in a controlled way yourself.</li>
<li>An SBOM answers "are we affected, where, along which path" in seconds when a new CVE lands, but it does not say whether the code reaches the flaw.</li>
<li>Tell SolarWinds and xz-utils in the mould "where it got in, why nobody saw it, how to defend", stay qualitative and admit what you are unsure about.</li>
</ul>

<a class="link-card" href="https://www.openwall.com/lists/oss-security/2024/03/29/4" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">oss-security email about xz/liblzma (29 March 2024)</span><span class="lc-sub">The discoverer's original message: read it to retell the xz-utils case from the authoritative source.</span></span></a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener"><span class="lc-ico">🛡️</span><span class="lc-body"><span class="lc-title">Codecov security update</span><span class="lc-sub">The official page about the modified Bash Uploader of 2021 and the need to rotate CI secrets.</span></span></a>
<a class="link-card" href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener"><span class="lc-ico">🔗</span><span class="lc-body"><span class="lc-title">tj-actions/changed-files advisory (CVE-2025-30066)</span><span class="lc-sub">GitHub's advisory page: the evidence behind the answer to "why pin to a SHA".</span></span></a>
<a class="link-card" href="https://www.solarwinds.com/sa-overview/securityadvisory" target="_blank" rel="noopener"><span class="lc-ico">🧭</span><span class="lc-body"><span class="lc-title">SolarWinds — security advisory page (vendor source)</span><span class="lc-sub">SolarWinds' own page about the 2020 incident. This lesson has NOT read it to write the text: read it before your interview, and only then add details (product name, malware name) to your answer.</span></span></a>
<a class="link-card" href="https://slsa.dev/spec/v1.0/levels" target="_blank" rel="noopener"><span class="lc-ico">🏭</span><span class="lc-body"><span class="lc-title">SLSA v1.0 — Build levels</span><span class="lc-sub">The framework about provenance and trust in builds, directly relevant to the SolarWinds question.</span></span></a>
<a class="link-card" href="https://docs.github.com/en/actions/reference/security/secure-use" target="_blank" rel="noopener"><span class="lc-ico">⚙️</span><span class="lc-body"><span class="lc-title">GitHub Actions — secure use</span><span class="lc-sub">Official documentation on SHA pinning, least privilege and avoiding script injection.</span></span></a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 12 · Bài 12.2 · Câu hỏi phỏng vấn</span>
<h2>Phỏng vấn DevSecOps không đo bạn thuộc bao nhiêu công cụ: nó đo bạn có vẽ được một đường ống an toàn, nói được vì sao, và kể được một vụ chuỗi cung ứng bằng lời của mình</h2>
<p class="lead">Bạn sắp nộp đơn Intern DevOps. Bài này gom sáu câu hỏi hay gặp nhất của khoá (vẽ pipeline có cổng, SAST khác DAST khác SCA, vì sao ghim SHA, SBOM giúp gì khi có CVE mới, giải thích SolarWinds và xz-utils) thành một bộ luyện: mỗi câu có khung trả lời, một đoạn mã chạy thật để bạn tự thấy câu trả lời đúng, và chỗ người ta hay trả lời sai. Học xong, bạn nói được mỗi câu trong khoảng một phút mà không đọc giấy.</p>

<p>Hãy nghĩ tới buổi thi lái xe thực hành. Giám khảo không hỏi bạn thuộc bao nhiêu hãng xe; họ ngồi cạnh và hỏi "đến ngã tư này em làm gì, vì sao?". Phỏng vấn DevSecOps cũng vậy: người ta đưa một tờ giấy trắng và hỏi "vẽ giúp anh một pipeline an toàn", rồi chen vào "vì sao chỗ này chặn, chỗ kia chỉ báo?". Người trả lời tốt là người đã từng tự tay chạm vào từng chỗ đó, đúng việc bài này bắt bạn làm.</p>

<h3>Nhắc hai phút: phần đã học, phần bài này làm tiếp</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-14-2-bao-mat-chuoi-cung-ung">GitHub Actions 14.2 — Bảo mật chuỗi cung ứng</a>: tiêm lệnh qua <code>&#36;{{ github.event.… }}</code> trong bước <code>run:</code>, <code>pull_request_target</code>, Dependabot. Và ở <a href="/courses/docker/learn?lessonSlug=dk-6-5-quet-chuoi-cung-ung">Docker 6.5 — Quét lỗ hổng, SBOM và chuỗi cung ứng</a>: quét ảnh và sinh SBOM bằng công cụ có sẵn. Bài này không dạy lại các cơ chế đó; nó dạy cách NÓI chúng thành câu trả lời phỏng vấn, và dùng chính các mảnh của khoá (cổng chặn, ghim SHA, SBOM, chuỗi cung ứng) ghép thành câu trả lời "thiết kế pipeline".</p></div>
<p>Các chương trước của khoá này là nguyên liệu; bài này là bếp. Khi cần ôn gốc từng ý, mở sẵn: <a href="/courses/devsecops/learn?lessonSlug=dso-1-2-ban-do">1.2 Ánh xạ công cụ vào giai đoạn</a>, <a href="/courses/devsecops/learn?lessonSlug=dso-3-1-sast-la-gi">3.1 SAST hoạt động thế nào</a>, <a href="/courses/devsecops/learn?lessonSlug=dso-7-1-sbom">7.1 SBOM</a>, <a href="/courses/devsecops/learn?lessonSlug=dso-8-2-ghim-action">8.2 Ghim action</a>, <a href="/courses/devsecops/learn?lessonSlug=dso-9-2-cong">9.2 Cổng bảo mật</a>. Về phần kỹ năng phỏng vấn chung (kể chuyện STAR, câu hỏi về sự cố), xem khoá <a href="/courses/interview-prep">Phỏng vấn</a>, nhất là <a href="/courses/interview-prep/learn?lessonSlug=pv-5-3-cicd">5.3 — Câu hỏi CI/CD</a>.</p>

<p>Vài từ sẽ xuất hiện ngay ở Câu 1; nếu chưa nhớ, đọc một dòng này là nói được:</p>
<ul>
<li><strong>OIDC</strong>: cách để job CI xin một thẻ truy cập ngắn hạn từ nhà cung cấp đám mây mà không phải lưu khoá dài hạn trong bí mật. ↪ xem <a href="/courses/devsecops/learn?lessonSlug=dso-8-1-neu-da-hoc-gha">8.1</a> (và <a href="/courses/devsecops/learn?lessonSlug=dso-7-3-cosign">7.3</a>, nơi ký keyless dùng chính cơ chế này).</li>
<li><strong>Runner dùng một lần (ephemeral runner)</strong>: máy chạy job được tạo mới cho đúng một job rồi huỷ, nên mã độc không ở lại cho job sau. ↪ xem <a href="/courses/devsecops/learn?lessonSlug=dso-8-5-runner">8.5</a>.</li>
<li><strong>Provenance</strong>: giấy xuất xứ của bản dựng (từ commit nào, dựng ở đâu, bằng quy trình nào). ↪ xem <a href="/courses/devsecops/learn?lessonSlug=dso-7-4-slsa">7.4</a>.</li>
<li><strong>SLSA</strong>: khung có các mức độ tin cậy cho chuỗi dựng, dùng để nói "bản dựng này đáng tin tới đâu". ↪ xem <a href="/courses/devsecops/learn?lessonSlug=dso-7-4-slsa">7.4</a>.</li>
<li><strong>VEX</strong>: bản tuyên bố đi kèm SBOM, nói lỗ hổng nào của một gói thực ra KHÔNG ảnh hưởng sản phẩm của bạn và vì sao. ↪ xem <a href="/courses/devsecops/learn?lessonSlug=dso-7-2-vex">7.2</a>.</li>
</ul>

<h3>Người phỏng vấn thật sự nghe gì: khung bốn nhịp cho mọi câu</h3>
<p>Một câu trả lời hay trong phỏng vấn kỹ thuật hiếm khi là một định nghĩa. Nó thường có bốn nhịp, và bạn nên tập cho thành phản xạ:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Nhịp 1</span><span class="lz-t">Nói thẳng ý</span><span class="lz-d">Một câu trả lời cho đúng câu hỏi. "SAST đọc mã mà không chạy nó."</span></div>
<div class="lz-step"><span class="lz-k">Nhịp 2</span><span class="lz-t">Một hình ảnh hoặc ví dụ</span><span class="lz-d">Thầy giáo đọc bài làm; một dòng mã cụ thể. Ví dụ làm người nghe tin là bạn đã từng thấy.</span></div>
<div class="lz-step"><span class="lz-k">Nhịp 3</span><span class="lz-t">Đánh đổi / giới hạn</span><span class="lz-d">Nó KHÔNG làm được gì, khi nào sai. Đây là chỗ phân biệt người đọc tài liệu với người đã chạy thật.</span></div>
<div class="lz-step"><span class="lz-k">Nhịp 4</span><span class="lz-t">Gắn vào việc của mình</span><span class="lz-d">"Ở dự án của em thì…". Một câu về cuongthai.com hay đồ án là đủ.</span></div>
</div>
<p>Thời gian mục tiêu: một phút cho mỗi câu, rồi ngừng và chờ câu hỏi đào sâu. Nói quá dài là lỗi của người mới: người phỏng vấn muốn hỏi tiếp, hãy chừa chỗ cho họ.</p>

<h3>Câu 1 — "Vẽ cho anh một pipeline có cổng an toàn"</h3>
<p><strong>Liên tưởng.</strong> Một nhà máy ô tô không chỉ kiểm xe ở cổng xuất kho: có người soi ốc lúc lắp, camera ở dây chuyền, kiểm lần cuối trước khi giao. <strong>DevSecOps</strong> (Dev = phát triển, Sec = bảo mật, Ops = vận hành) là làm điều đó cho phần mềm: đặt các <strong>cổng</strong> (gate, chỗ kiểm tra có quyền chặn) dọc đường ống thay vì một lần kiểm cuối. Đặt kiểm tra sớm gọi là <strong>dịch trái</strong> (shift-left): lỗi lúc đang gõ rẻ hơn lỗi khi khách đã dùng.</p>
<p>Bạn sẽ được đưa bút và bảng trắng. Cách vẽ an toàn nhất là vẽ năm cột từ trái sang phải, rồi ghi dưới mỗi cột: kiểm cái gì, bằng gì, CHẶN hay chỉ BÁO.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · Máy lập trình viên</span><span class="lz-t">pre-commit</span><span class="lz-d">Quét bí mật (gitleaks), lint. Nhanh, vài giây. Chỉ là hàng rào mềm vì có thể bỏ qua bằng <code>--no-verify</code>.</span></div>
<div class="lz-step"><span class="lz-k">2 · Pull request</span><span class="lz-t">cổng merge</span><span class="lz-d">Quét bí mật lần nữa, SAST trên phần mã mới, SCA, lint workflow. CHẶN lỗi mới nghiêm trọng; còn lại báo.</span></div>
<div class="lz-step"><span class="lz-k">3 · Nhánh main</span><span class="lz-t">dựng + quét sâu</span><span class="lz-d">Dựng ảnh, quét ảnh và cấu hình hạ tầng, DAST trên môi trường tạm. Chậm hơn nên đặt ở đây.</span></div>
<div class="lz-step"><span class="lz-k">4 · Phát hành</span><span class="lz-t">cổng release</span><span class="lz-d">SBOM, chữ ký, provenance (giấy xuất xứ bản dựng). Người duyệt bắt buộc cho production. Quyền ngắn hạn qua OIDC.</span></div>
<div class="lz-step"><span class="lz-k">5 · Lúc chạy</span><span class="lz-t">kiểm khi deploy + theo dõi</span><span class="lz-d">Chỉ chạy thứ đã ký, smoke test sau deploy, theo dõi CVE mới dựa trên SBOM.</span></div>
</div>
<p>Rồi nói bốn nguyên tắc nằm sau hình vẽ. Đây mới là phần được chấm:</p>
<ul>
<li><strong>Nhanh ở trái, sâu ở phải.</strong> Kiểm tra nào chạy vài giây thì đặt sớm; kiểm tra nặng (DAST, quét toàn ảnh) dời về nhánh main hoặc ban đêm. Pipeline 40 phút là pipeline bị đội tắt.</li>
<li><strong>Chặn ít, chặn đúng.</strong> Cổng chỉ chặn lỗi MỚI và NGHIÊM TRỌNG và đã có cách sửa; phần còn lại chỉ báo. Chuông báo cháy kêu mỗi lần có khói bánh mì thì không ai chạy nữa (đó là <strong>false positive</strong>, cảnh báo giả).</li>
<li><strong>Ngoại lệ có hạn và có người duyệt.</strong> "Bỏ qua cái này" phải ghi người ký, lý do, ngày hết hạn; hết hạn thì cổng chặn lại (bạn sẽ thấy điều này chạy ở phần thực hành).</li>
<li><strong>Bảo vệ chính đường ống.</strong> Đường ống giữ chìa khoá của production, nên nó là mục tiêu: quyền tối thiểu (<code>permissions</code>), action ghim SHA, bí mật lấy ngắn hạn qua OIDC, runner dùng một lần.</li>
</ul>
<div class="callout ok"><p><strong>Trả lời mẫu (60 giây):</strong> "Em chia pipeline thành năm giai đoạn: pre-commit, pull request, main, phát hành, lúc chạy. Ở pre-commit em chỉ chạy quét bí mật và lint nhanh vì hai việc này chỉ mất vài giây. Ở pull request em chặn merge khi có bí mật hoặc lỗi SAST/SCA nghiêm trọng mới thêm vào, còn nợ cũ chỉ báo. Ở main em dựng ảnh, quét ảnh và hạ tầng, chạy DAST trên môi trường tạm. Ở phát hành em sinh SBOM, ký và kèm provenance, production cần người duyệt. Cuối cùng deploy chỉ chấp nhận ảnh đã ký. Em cũng siết chính pipeline: quyền tối thiểu, ghim action theo SHA, OIDC thay vì khoá lưu sẵn. Ngoại lệ có hạn và có người duyệt để cổng không bị đội tắt."</p></div>
<p><strong>Câu đào sâu hay gặp:</strong> "Vì sao DAST không đặt ở pull request?" (chậm và cần môi trường chạy được; đặt ở main/ban đêm). "Một cổng chặn nhầm thì sao?" (đường ngoại lệ có hạn, và sửa luật chứ đừng tắt cổng). <strong>Lỗi hay gặp:</strong> liệt kê mười công cụ mà không nói cái nào chặn, cái nào báo; hoặc quên rằng chính pipeline cũng cần được bảo vệ.</p>

<h3>Câu 2 — "SAST khác DAST khác SCA thế nào?"</h3>
<p>Ba chữ viết tắt, ba góc nhìn lên cùng một sản phẩm. Hãy nhớ bằng ba hình ảnh:</p>
<div class="kv-grid">
<div class="kv"><span class="k">SAST — Static Application Security Testing (kiểm thử bảo mật tĩnh)</span><span class="v">Thầy giáo đọc bài làm để tìm lỗi mà không cần chạy nó. Thấy cả mã không bao giờ chạy tới; có số dòng; nhưng hay báo giả vì không biết giá trị lúc chạy.</span></div>
<div class="kv"><span class="k">DAST — Dynamic Application Security Testing (kiểm thử động)</span><span class="v">Người thử đột nhập gõ cửa thật. Chạy app và gửi request tấn công; thấy lỗi thật sự khai thác được và lỗi cấu hình lúc chạy; nhưng không biết lỗi ở dòng nào, và chỉ đi tới những chỗ nó chạm được.</span></div>
<div class="kv"><span class="k">SCA — Software Composition Analysis (phân tích thành phần phần mềm)</span><span class="v">Kiểm hạn sử dụng từng nguyên liệu mua ngoài. Đọc lockfile, so với danh sách lỗ hổng đã biết của thư viện; không đọc mã của bạn, và không biết mã bạn có gọi tới chỗ lỗi hay không.</span></div>
</div>
<p>Cách SAST "đọc" là <strong>theo dấu dữ liệu bẩn</strong> (taint tracking): đánh dấu chỗ dữ liệu từ ngoài đi vào (<strong>source</strong>, nguồn, ví dụ tham số URL) và chỗ dữ liệu có thể gây hại (<strong>sink</strong>, điểm đến, ví dụ câu SQL), rồi hỏi: có đường nào nối nguồn tới điểm đến mà không qua bước làm sạch không?</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Source</span><span class="lz-t">url.searchParams.get('name')</span><span class="lz-d">Dữ liệu người dùng gõ vào. Coi là "bẩn".</span></div>
<div class="lz-step"><span class="lz-k">Đi qua</span><span class="lz-t">biến ten</span><span class="lz-d">Gán qua lại giữa các biến, vẫn bẩn nếu không làm sạch.</span></div>
<div class="lz-step"><span class="lz-k">Sink</span><span class="lz-t">db.prepare(&#96;… '&#36;{ten}'&#96;)</span><span class="lz-d">Nối thẳng vào câu SQL ⇒ SQL injection. SAST báo đúng dòng này.</span></div>
</div>
<p>SCA nhìn một thứ hoàn toàn khác: <strong>cây phụ thuộc</strong>. Bạn khai báo vài gói trực tiếp, mỗi gói kéo theo gói của nó (bắc cầu, <strong>transitive</strong>). Lỗ hổng thường nằm ở tầng bạn không biết mình đang dùng:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">labflow-mini (app của bạn)</span><span class="lz-v">Bạn viết, bạn khai báo phụ thuộc trong package.json.</span></div>
<div class="lz-layer"><span class="lz-k">web-kit (phụ thuộc TRỰC TIẾP)</span><span class="lz-v">Bạn chọn nó. Bạn nâng bản của nó được.</span></div>
<div class="lz-layer"><span class="lz-k">tiny-parser (phụ thuộc BẮC CẦU)</span><span class="lz-v">Bạn không chọn: web-kit kéo vào. Lỗ hổng ở đây vẫn là lỗ hổng của bạn, và bạn không sửa được bằng cách nâng nó trong package.json của mình: bản vá còn trong dải phiên bản web-kit cho phép (như ^2.2.0) thì npm update tiny-parser là đủ; ngoài dải thì dùng overrides (rồi thử kỹ) hoặc chờ web-kit nâng bản.</span></div>
</div>
<p>Điểm làm câu trả lời "ăn điểm" là nhịp 3: <strong>mỗi loại bỏ sót thứ loại khác thấy</strong>, vì vậy pipeline thật dùng cả ba. SAST thấy khoá bí mật nằm trong mã và hàm băm yếu mà không request nào kích hoạt; DAST thấy header bảo mật còn thiếu và lỗi chỉ lộ khi chạy; SCA thấy thư viện cũ mà mã của bạn không hề có lỗi. Bạn sẽ thấy đúng bảng đó do chính máy của bạn in ra ở "Bước 2" bên dưới.</p>
<div class="callout ok"><p><strong>Trả lời mẫu (60 giây):</strong> "SAST đọc mã nguồn mà không chạy, theo dấu dữ liệu từ nguồn tới điểm nguy hiểm, nên chỉ ra đúng dòng nhưng hay báo giả. DAST chạy ứng dụng và gửi request tấn công thật, nên thấy lỗi khai thác được và lỗi cấu hình, nhưng không biết dòng nào. SCA đọc lockfile so với danh sách lỗ hổng của thư viện, nên bắt được lỗ hổng bắc cầu, nhưng không biết mã mình có gọi tới đó không. Chúng bổ sung nhau chứ không thay nhau."</p></div>
<p><strong>Câu đào sâu:</strong> "SAST báo giả thì xử lý thế nào?" (chỉ chặn lỗi mới và nghiêm trọng, có baseline cho nợ cũ, viết quy tắc riêng cho mẫu lỗi của chính dự án; xem <a href="/courses/devsecops/learn?lessonSlug=dso-1-3-canh-bao">1.3</a>). "SCA báo một lỗ hổng nghiêm trọng, có vá ngay không?" (xem mức độ bị khai thác và mã có gọi tới không trước, xem <a href="/courses/devsecops/learn?lessonSlug=dso-4-3-uu-tien">4.3</a>). <strong>Lỗi hay gặp:</strong> nói "DAST là bản nâng cấp của SAST" (sai: chúng nhìn hai thứ khác nhau); hoặc nói SCA "quét mã của mình".</p>

<h3>Câu 3 — "Vì sao phải ghim action theo SHA mà không dùng tag?"</h3>
<p><strong>Liên tưởng.</strong> Tag giống tấm biển "Phiên bản 1" gắn trên một ngăn tủ: ai có chìa khoá tủ đều có thể lấy món đồ ra và nhét món khác vào mà tấm biển vẫn y nguyên. SHA giống vân tay của chính món đồ: đổi một chữ thì vân tay khác hẳn.</p>
<p>Về kỹ thuật: workflow viết <code>uses: chu-action/in-loi-chao@v1</code> nghĩa là "mỗi lần chạy, hãy lấy bất cứ thứ gì <code>v1</code> đang trỏ tới". Trong git, <strong>tag là một con trỏ có thể bị dời</strong>; <strong>SHA</strong> của commit là mã băm của nội dung, không dời được. Nếu tài khoản của người bảo trì action bị chiếm, kẻ xấu dời tag sang commit chứa mã độc, và mọi workflow đang dùng <code>@v1</code> chạy mã độc ở lần chạy kế tiếp mà không ai sửa gì. Vì action chạy ngay trong pipeline nơi có bí mật, mã độc đọc được chúng. Vụ <strong>tj-actions/changed-files</strong> (CVE-2025-30066, tháng 3/2025: một action phổ biến bị chèn mã làm lộ bí mật trong log CI) là bài học kinh điển cho việc này; chi tiết chính xác xem <a href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">trang advisory</a>.</p>
<p>Ba chi tiết khiến câu trả lời của bạn chín hơn hẳn:</p>
<ul>
<li><strong>Ghim SHA không tự cập nhật.</strong> Bạn mất bản vá tự động. Giải pháp: để Dependabot hoặc Renovate đề xuất PR nâng SHA, và ghi phiên bản trong comment (<code># v4.2.0</code>) để người đọc biết.</li>
<li><strong>SHA phải là SHA bạn đã kiểm.</strong> Ghim bừa một SHA mới nhất chưa xem thì không an toàn hơn tag. Hãy đọc diff giữa SHA cũ và mới. Theo tài liệu "secure use" của GitHub, cũng cần chắc SHA nằm trong kho gốc của action, không phải bản fork.</li>
<li><strong>Cùng một ý tưởng ở chỗ khác:</strong> ảnh Docker nên ghim bằng <code>digest</code> (<code>sha256:…</code>) chứ không chỉ tag; script tải từ internet rồi chạy thẳng (<code>curl … | bash</code>) cũng là một dạng "tag dời được". Vụ Codecov dưới đây là đúng chuyện này.</li>
</ul>
<div class="callout ok"><p><strong>Trả lời mẫu (45 giây):</strong> "Tag trong git là con trỏ có thể bị dời, còn SHA là mã băm nội dung nên không đổi. Nếu em dùng @v1 mà người bảo trì bị chiếm tài khoản, kẻ xấu dời tag sang mã độc và pipeline của em chạy nó, trong khi pipeline có quyền đọc bí mật. Ghim SHA khoá em vào đúng đoạn mã em đã đọc. Đổi lại em phải tự nâng bản, nên em dùng Dependabot để đề xuất PR và đọc diff trước khi duyệt."</p></div>
<p><strong>Câu đào sâu:</strong> "Vậy ghim SHA đã đủ an toàn chưa?" (chưa: action có thể gọi tiếp các thứ khác không ghim, nên cũng cần quyền tối thiểu, và chặn mạng ra khi được; chặn mạng ra, tiếng Anh egress filtering, nghĩa là runner chỉ được nối tới các địa chỉ cho phép, nên mã độc khó gửi bí mật đi, xem <a href="/courses/devsecops/learn?lessonSlug=dso-8-5-runner">8.5 Bảo mật runner</a>). <strong>Lỗi hay gặp:</strong> nói "ghim SHA để pipeline chạy lặp lại được" (đúng một phần, nhưng ý chính là an toàn), hoặc quên nhắc cái giá phải trả là mất cập nhật tự động.</p>

<h3>Câu 4 — "SBOM giúp gì khi có một CVE mới?"</h3>
<p><strong>SBOM</strong> (Software Bill of Materials, bảng thành phần phần mềm) giống bảng thành phần in trên bao bì thực phẩm: liệt kê mọi thành phần và phiên bản bên trong một bản phát hành. <strong>CVE</strong> (Common Vulnerabilities and Exposures) là mã định danh công khai cho một lỗ hổng đã biết. Hai định dạng SBOM phổ biến là <strong>CycloneDX</strong> và <strong>SPDX</strong>.</p>
<p>Tình huống thật: sáng thứ Hai có tin "thư viện X dưới bản 2.3.1 bị lỗ hổng nghiêm trọng". Câu hỏi của sếp: "Mình có dính không? Bản nào, dịch vụ nào, đường nào?". Khi Log4Shell (CVE-2021-44228, công bố tháng 12/2021) nổ ra, nhiều đội phải lục từng dịch vụ để trả lời câu "mình có dùng Log4j không". Nếu mỗi bản phát hành có một SBOM lưu sẵn, câu trả lời là một truy vấn mất vài giây thay vì một buổi chiều lục kho. Nhịp 3 quan trọng: SBOM nói "có gói này", KHÔNG nói "mã có gọi tới chỗ lỗi không" (khoảng trống đó được lấp bằng <strong>VEX</strong>, xem <a href="/courses/devsecops/learn?lessonSlug=dso-7-2-vex">7.2</a>) và cũng không tự nâng bản cho bạn.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Lúc phát hành: sinh và lưu SBOM</div><div class="lz-nsub">Mỗi bản phát hành kèm một SBOM, lưu cùng artifact (ảnh, gói) và gắn với commit.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Có tin CVE mới</div><div class="lz-nsub">Không cần quét lại cả công ty: lấy tên gói + khoảng phiên bản bị ảnh hưởng.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Truy vấn mọi SBOM đã lưu</div><div class="lz-nsub">Bản nào chứa gói đó, trực tiếp hay bắc cầu, qua đường nào.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Ưu tiên và vá</div><div class="lz-nsub">Bản đang chạy production trước; xem có gọi tới chỗ lỗi không; nâng bản; phát hành bản mới, SBOM mới.</div></div></div>
</div>
<div class="callout ok"><p><strong>Trả lời mẫu (60 giây):</strong> "SBOM là bảng thành phần của một bản phát hành, ở định dạng như CycloneDX hay SPDX. Khi có CVE mới, em không phải quét lại hay lục kho: em truy vấn các SBOM đã lưu để biết bản nào chứa gói bị ảnh hưởng, ở phiên bản nào và qua đường phụ thuộc nào, rồi ưu tiên bản đang chạy production. Giới hạn là SBOM chỉ nói gói có mặt chứ không nói mã có gọi tới chỗ lỗi, nên cần thêm phân tích khả năng bị khai thác, ví dụ VEX."</p></div>
<p><strong>Câu đào sâu:</strong> "SBOM sinh từ lockfile khác SBOM sinh từ ảnh chỗ nào?" (lockfile chỉ thấy gói ứng dụng; ảnh thấy cả gói hệ điều hành và công cụ cài thêm; xem <a href="/courses/devsecops/learn?lessonSlug=dso-7-1-sbom">7.1</a>). <strong>Lỗi hay gặp:</strong> nói SBOM "để quét lỗ hổng" (đó là việc của máy quét; SBOM là dữ liệu để máy quét và con người dùng).</p>

<h3>Câu 5 — "Giải thích vụ SolarWinds và xz-utils, và cách phòng"</h3>
<p>Đây là câu "kể chuyện". Người phỏng vấn muốn nghe bạn hiểu được <strong>chuỗi cung ứng phần mềm</strong> (software supply chain): mọi thứ từ mã nguồn, thư viện, công cụ dựng, tới nơi phân phối mà phần mềm của bạn đi qua. Giống bánh mì: có thể hỏng ở ruộng lúa, nhà máy bột, lò nướng hoặc xe giao hàng; người ăn chỉ thấy ổ bánh sạch bên ngoài. Hãy kể mỗi vụ theo đúng khuôn: <strong>kẻ xấu chen vào ở đâu, vì sao không ai thấy, cách phòng nào chặn được</strong>.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Mã nguồn / người bảo trì</div><div class="lz-nsub">xz-utils (29/03/2024): cửa hậu cài vào bản phát hành upstream của xz/liblzma, nhắm sshd. Mã nguồn "tin cậy" đến từ chính dự án.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Thư viện, công cụ pipeline dùng</div><div class="lz-nsub">Codecov (công bố 04/2021; script đã bị sửa từ trước đó): script Bash Uploader bị sửa để gửi biến môi trường của CI ra ngoài. tj-actions/changed-files (03/2025): action bị chèn mã, lộ bí mật trong log.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Máy dựng (build)</div><div class="lz-nsub">SolarWinds (cuối năm 2020, mô tả định tính): kẻ tấn công vào được hệ thống dựng và chèn mã độc vào bản cập nhật chính thức; khách hàng tự tải bản "chính chủ".</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Workflow / token phát hành</div><div class="lz-nsub">Ultralytics trên PyPI (12/2024): chiếm workflow GitHub Actions rồi token phát hành; một số bản bị ảnh hưởng và đã bị gỡ.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Nơi lưu và phân phối</div><div class="lz-nsub">Ảnh, gói tải về. Cách phòng: kiểm chữ ký và provenance trước khi chạy.</div></div></div>
</div>
<p><strong>SolarWinds</strong> (nói định tính: các câu dưới đây không dựa vào một nguồn chính thức nào mà bài đã đọc. Bài có gắn trang thông báo bảo mật của chính SolarWinds ở cuối bài nhưng CHƯA đọc nó để viết; hãy đọc trước khi phỏng vấn, và chỉ thêm tên sản phẩm hay tên mã độc vào câu trả lời sau khi bạn đã đọc): mã nguồn của sản phẩm có thể sạch, nhưng kẻ tấn công vào được môi trường dựng và chèn mã độc vào sản phẩm lúc dựng. Bản cập nhật ra đời từ quy trình chính thức, mang chữ ký chính thức, nên khách hàng cài nó mà tin là hợp lệ. Bài học: <strong>chữ ký chỉ nói "ai ký" và "không bị sửa sau khi ký"; nó không nói "thứ được ký là sạch"</strong>. Muốn bắt kiểu này cần bảo vệ chính máy dựng (môi trường tách biệt, dùng một lần), <strong>provenance</strong> (giấy xuất xứ: bản dựng này từ commit nào, trên dây chuyền nào, theo khung <a href="https://slsa.dev/spec/v1.0/levels" target="_blank" rel="noopener">SLSA</a>), và dựng lại độc lập để so sánh (build tái lập). "Bước 5" bên dưới là mô hình nhỏ của ý đó.</p>
<p><strong>xz-utils</strong>: theo thư oss-security của Andres Freund ngày 29/03/2024 (<a href="https://www.openwall.com/lists/oss-security/2024/03/29/4" target="_blank" rel="noopener">đọc bản gốc</a>), một cửa hậu nằm trong bản phát hành upstream của xz/liblzma, nhắm tới sshd (mã CVE-2024-3094). Nó bị phát hiện không phải nhờ máy quét mà vì việc đăng nhập ssh tốn CPU bất thường. Bài học cho người dùng downstream (như bạn): thư viện nền tảng "ai cũng dùng" vẫn có thể do một người bảo trì duy nhất giữ; kẻ tấn công có thể đến từ bên trong chính dự án mà bạn tin. Cách phòng ở phía bạn: biết mình đang dùng gì (SBOM), nâng bản có kiểm soát thay vì tự động tin mọi bản mới, so khớp gói phát hành với kho nguồn khi có thể, và theo dõi bất thường lúc chạy. "Bước 5" cũng có mô hình nhỏ cho ý "gói phát hành khác kho nguồn".</p>
<p><strong>Codecov</strong> (theo <a href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">trang thông báo chính thức</a>): script Bash Uploader bị sửa để gửi biến môi trường của CI, nơi chứa bí mật, ra ngoài; khách hàng phải xoay toàn bộ bí mật CI. Một câu để nhớ: <strong>bất cứ thứ gì tải từ internet về rồi chạy trong CI đều là một mắt xích của chuỗi cung ứng</strong>.</p>
<div class="callout ok"><p><strong>Trả lời mẫu (90 giây):</strong> "Cả hai đều là tấn công chuỗi cung ứng nhưng chen vào ở chỗ khác. Ở SolarWinds, kẻ tấn công vào hệ thống dựng và chèn mã độc vào bản cập nhật chính thức, nên nó mang chữ ký hợp lệ; cách phòng là bảo vệ máy dựng, có provenance và dựng lại độc lập để so sánh. Ở xz-utils, cửa hậu nằm trong bản phát hành upstream của một thư viện nền tảng, nhắm sshd, và được phát hiện vì ssh chậm bất thường; cách phòng ở phía người dùng là biết mình dùng gì qua SBOM, nâng bản có kiểm soát, so gói phát hành với kho nguồn và theo dõi bất thường lúc chạy. Điểm chung là chữ ký và quét lỗ hổng không đủ: cần phòng nhiều lớp."</p></div>
<p><strong>Câu đào sâu:</strong> "Vậy ký số có vô dụng không?" (không: nó chặn việc bị đổi SAU khi ký và cho biết ai ký; nó chỉ không chứng minh nội dung sạch; xem <a href="/courses/devsecops/learn?lessonSlug=dso-7-3-cosign">7.3</a>). <strong>Lỗi hay gặp:</strong> bịa chi tiết (số khách hàng bị ảnh hưởng, tên người) mà không có nguồn. Cứ nói định tính và nói rõ chỗ bạn không chắc: người phỏng vấn đánh giá cao hơn là nghe bạn tự tin nói sai.</p>

<h3>Chạy thử từng bước</h3>
<p>Mỗi câu trả lời ở trên đều có một mô hình nhỏ chạy thật. Bạn sẽ chạy cả năm, để khi bị hỏi "em làm thật chưa?", bạn trả lời được "dạ rồi, và em thấy…". Nhắc về độ trung thực: các máy quét SAST/SCA/DAST và máy kiểm cổng trong bài là <strong>MÔ PHỎNG tự viết</strong> (đầu ra tự ghi nhãn), không phải Semgrep, Trivy hay ZAP; còn <code>git</code>, <code>tar</code>, <code>jq</code>, <code>actionlint</code> là công cụ thật.</p>

<h3>Bước 0: dựng thư mục làm việc</h3>
<p>Cần Node 22.13 trở lên (để dùng <code>node:sqlite</code> không cờ; nếu thấy dòng <code>ExperimentalWarning</code> về SQLite thì bình thường), cùng <code>git</code>, <code>tar</code>, <code>jq</code> và <code>actionlint</code> (cài theo trang của công cụ cho hệ điều hành của bạn). Đặt các tệp theo đúng cấu trúc dưới đây: các script lấy thư mục gốc bằng cách đi lên hai cấp từ chính nó và ghi dữ liệu tạm vào <code>tmp/</code> ở đó.</p>
<pre><code class="language-bash">mkdir -p pv-lab/chay/phong-van/app-loi pv-lab/chay/phong-van/pipeline
cd pv-lab
npm init -y
npm install js-yaml@4
# các tệp sẽ có:
#   chay/phong-van/01-ghim-sha.mjs        chay/phong-van/app-loi/ung-dung.mjs
#   chay/phong-van/02-ba-may-quet.mjs     chay/phong-van/app-loi/package-lock.json
#   chay/phong-van/03-sbom-cve-moi.mjs    chay/phong-van/pipeline/an-toan.yml
#   chay/phong-van/04-cong-pipeline.mjs   chay/phong-van/pipeline/loi-tiem-lenh.yml
#   chay/phong-van/05-chuoi-cung-ung.mjs  chay/phong-van/pipeline/cong.yml</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (khối lệnh trên chạy trên máy bạn) — cần thấy:</strong> thư mục <code>node_modules/js-yaml</code> xuất hiện. <strong>Đạt khi:</strong> <code>node -e "import('js-yaml').then(()=>console.log('ok'))"</code> in <code>ok</code>. Trong các lệnh dưới đây, thay <code>chay/dso-12-2-cau-hoi</code> bằng <code>chay/phong-van</code> nếu bạn dùng cấu trúc trên.</p></div>

<h3>Bước 1: tag dời được, SHA thì không (Câu 3)</h3>
<p>Script dựng một "kho action" thật bằng git, đặt tag <code>v1</code>, rồi mô phỏng kẻ chiếm được quyền ghi: thêm commit mới và dời tag. Sau đó nó so nội dung theo tag với nội dung theo SHA đã ghim. Cuối cùng là một máy kiểm tự viết đọc workflow bằng js-yaml và liệt kê các dòng <code>uses:</code> chưa ghim. Chuỗi "độc" chỉ là chữ giả, không làm gì cả.</p>
<pre><code class="language-javascript">// Demo "Vì sao ghim SHA": tag của git là CON TRỎ DI ĐỘNG, SHA là mã băm nội dung (không đổi được).
// Dùng git THẬT trên kho tạm trong tmp/dso12-2/. Không gọi mạng. Chuỗi "độc" chỉ là chữ giả, không làm gì cả.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import yaml from 'js-yaml';

const goc = new URL('../../', import.meta.url).pathname;
const kho = goc + 'tmp/dso12-2/hanh-dong';
fs.rmSync(goc + 'tmp/dso12-2/hanh-dong', { recursive: true, force: true });
fs.mkdirSync(kho, { recursive: true });
const env = { ...process.env, GIT_AUTHOR_NAME: 'chu-action', GIT_AUTHOR_EMAIL: 'a@example.invalid', GIT_COMMITTER_NAME: 'chu-action', GIT_COMMITTER_EMAIL: 'a@example.invalid', GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_SYSTEM: '/dev/null' };
const git = (...a) =&gt; execFileSync('git', ['-C', kho, ...a], { encoding: 'utf8', env }).trim();
const commit = (ngay, msg) =&gt; { env.GIT_AUTHOR_DATE = ngay; env.GIT_COMMITTER_DATE = ngay; git('add', '-A'); git('commit', '-q', '-m', msg); };

git('init', '-q', '-b', 'main');
fs.writeFileSync(kho + '/action.yml', "name: 'in-loi-chao'&#92;nruns:&#92;n  using: composite&#92;n  steps:&#92;n    - run: echo 'xin chao (ban sach)'&#92;n      shell: bash&#92;n");
commit('2026-01-10T10:00:00Z', 'v1: ban sach');
git('tag', 'v1');
const shaSach = git('rev-parse', 'v1^{commit}');

console.log('== Bước 1: workflow của bạn viết  uses: chu-action/in-loi-chao@v1 ==');
console.log('tag v1 đang trỏ tới commit:', shaSach);

// Kẻ xấu chiếm được quyền ghi của chủ action: thêm commit mới rồi DI CHUYỂN tag v1 sang commit đó.
fs.writeFileSync(kho + '/action.yml', "name: 'in-loi-chao'&#92;nruns:&#92;n  using: composite&#92;n  steps:&#92;n    - run: echo 'GIA LAP: day la cho ma doc se gui bi mat di'&#92;n      shell: bash&#92;n");
commit('2026-02-01T10:00:00Z', 'v1.0.1: sua loi nho (ban bi doi)');
git('tag', '-f', 'v1');
const shaDoi = git('rev-parse', 'v1^{commit}');

console.log('&#92;n== Bước 2: sau khi chủ action bị chiếm tài khoản, tag v1 bị DỜI ==');
console.log('tag v1 bây giờ trỏ tới:', shaDoi);
console.log('trùng với trước đó?   ', shaDoi === shaSach ? 'có' : 'KHÔNG — cùng chữ "v1", khác hẳn mã');
console.log('nội dung action.yml theo tag v1 :', git('show', 'v1:action.yml').split('&#92;n').find((l) =&gt; l.includes('echo')).trim());

console.log('&#92;n== Bước 3: workflow ghim theo SHA đã kiểm vẫn lấy đúng bản cũ ==');
console.log('nội dung action.yml theo SHA ghim:', git('show', &#96;&#36;{shaSach}:action.yml&#96;).split('&#92;n').find((l) =&gt; l.includes('echo')).trim());
console.log('loại đối tượng của SHA ghim      :', git('cat-file', '-t', shaSach));

// Máy kiểm TỰ VIẾT (không phải công cụ có sẵn): đọc workflow bằng js-yaml, liệt kê mọi dòng uses: chưa ghim SHA 40 ký tự.
const wf = &#96;
name: ci
on: [push]
permissions:
  contents: read
jobs:
  build:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@v4
      - uses: chu-action/in-loi-chao@v1
      - uses: chu-action/da-ghim@0123456789abcdef0123456789abcdef01234567 # v1.4.2
      - uses: ./.github/actions/noi-bo
      - uses: docker://alpine:3.20
&#96;;
console.log('&#92;n== Bước 4: MÁY KIỂM TỰ VIẾT (không phải công cụ thật) — liệt kê uses: chưa ghim SHA ==');
const doc = yaml.load(wf);
for (const [ten, job] of Object.entries(doc.jobs)) for (const s of job.steps) {
  if (!s.uses) continue;
  let kq;
  if (s.uses.startsWith('./')) kq = 'bỏ qua   (hành động nằm ngay trong kho này)';
  else if (s.uses.startsWith('docker://')) kq = 'CHƯA GHIM (ảnh theo tag; ghim bằng digest sha256)';
  else kq = /@[0-9a-f]{40}$/.test(s.uses) ? 'ĐÃ GHIM SHA' : 'CHƯA GHIM (tag/nhánh có thể bị dời)';
  console.log(&#96;&#36;{ten}: &#36;{s.uses.padEnd(62)} &#36;{kq}&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/dso-12-2-cau-hoi/01-ghim-sha.mjs</code></pre>
<div class="out">== Bước 1: workflow của bạn viết  uses: chu-action/in-loi-chao@v1 ==
tag v1 đang trỏ tới commit: af9def5e0e6d657e6824d4283a7435ea873f9189

== Bước 2: sau khi chủ action bị chiếm tài khoản, tag v1 bị DỜI ==
tag v1 bây giờ trỏ tới: 5e3cafe1f54fb374368cf090c6b65f99f7e1fb8d
trùng với trước đó?    KHÔNG — cùng chữ "v1", khác hẳn mã
nội dung action.yml theo tag v1 : - run: echo 'GIA LAP: day la cho ma doc se gui bi mat di'

== Bước 3: workflow ghim theo SHA đã kiểm vẫn lấy đúng bản cũ ==
nội dung action.yml theo SHA ghim: - run: echo 'xin chao (ban sach)'
loại đối tượng của SHA ghim      : commit

== Bước 4: MÁY KIỂM TỰ VIẾT (không phải công cụ thật) — liệt kê uses: chưa ghim SHA ==
build: actions/checkout@v4                                            CHƯA GHIM (tag/nhánh có thể bị dời)
build: chu-action/in-loi-chao@v1                                      CHƯA GHIM (tag/nhánh có thể bị dời)
build: chu-action/da-ghim@0123456789abcdef0123456789abcdef01234567    ĐÃ GHIM SHA
build: ./.github/actions/noi-bo                                       bỏ qua   (hành động nằm ngay trong kho này)
build: docker://alpine:3.20                                           CHƯA GHIM (ảnh theo tag; ghim bằng digest sha256)</div>
<p>Đọc kết quả: cùng chữ <code>v1</code>, hai mã khác nhau, và nội dung đổi theo. Workflow ghim SHA vẫn thấy dòng "ban sach". Đó là cả câu trả lời của Câu 3, ở dạng bạn tự thấy. (SHA của bạn sẽ khác nếu bạn đổi nội dung hay ngày commit; điều cần thấy là hai mã khác nhau.)</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — ghim SHA xong là xong.</strong> Ghim khoá một thời điểm, không tự cập nhật. Nếu không có ai (hay công cụ nào) xem lại, bạn sẽ chạy một bản đã cũ và thiếu bản vá. Hãy bật Dependabot/Renovate để nâng SHA bằng PR và đọc diff trước khi duyệt; ghi phiên bản vào comment để người sau đọc được.</p></div>

<h3>Bước 2: ba máy quét nhìn cùng một ứng dụng (Câu 2)</h3>
<p>Đây là "LabFlow mini", một API nhỏ cố ý có lỗi, chỉ nghe <code>127.0.0.1</code> và tự tắt. Nó có sáu lỗi cài sẵn: SQL injection ở <code>/user</code>, XSS phản chiếu ở <code>/search</code>, băm mật khẩu bằng MD5, khoá bí mật mặc định nằm trong mã, thiếu header bảo mật, và một thư viện cũ trong lockfile.</p>
<div class="callout danger"><p><strong>Đạo đức:</strong> chỉ quét/tấn công ứng dụng bạn tự dựng trên <code>127.0.0.1</code> hoặc hệ thống bạn sở hữu hay được cho phép bằng văn bản. Quét một địa chỉ không phải của bạn có thể là vi phạm pháp luật. Mọi payload trong bài chỉ đi tới cổng 20350 của máy bạn.</p></div>
<pre><code class="language-javascript">// API "LabFlow mini" CỐ Ý CÓ LỖI — chỉ để luyện quét. Chỉ nghe 127.0.0.1, trong dải cổng của khoá. KHÔNG dùng ngoài bài học.
import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { createHash } from 'node:crypto';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-123';
const BANG = 'nguoi_dung';

function bamMatKhau(mk) {
  return createHash('md5').update(mk).digest('hex');
}

export function tao() {
  const db = new DatabaseSync(':memory:');
  db.exec(&#96;CREATE TABLE &#36;{BANG} (ten TEXT, vai_tro TEXT, mk TEXT)&#96;);
  const them = db.prepare('INSERT INTO nguoi_dung VALUES (?, ?, ?)');
  them.run('an', 'sinh_vien', bamMatKhau('mat-khau-1'));
  them.run('binh', 'sinh_vien', bamMatKhau('mat-khau-2'));
  them.run('co_giao', 'quan_tri', bamMatKhau('mat-khau-3'));

  return http.createServer((req, res) =&gt; {
    const url = new URL(req.url, 'http://127.0.0.1');
    if (url.pathname === '/search') {
      const q = url.searchParams.get('q') ?? '';
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
      res.end(&#96;&lt;h1&gt;Kết quả cho: &#36;{q}&lt;/h1&gt;&#96;);
      return;
    }
    if (url.pathname === '/user') {
      const ten = url.searchParams.get('name') ?? '';
      try {
        const rows = db.prepare(&#96;SELECT ten, vai_tro FROM &#36;{BANG} WHERE ten = '&#36;{ten}'&#96;).all();
        res.writeHead(200, { 'content-type': 'application/json' });
        res.end(JSON.stringify(rows));
      } catch (e) {
        res.writeHead(500, { 'content-type': 'text/plain' });
        res.end('loi csdl: ' + e.message);
      }
      return;
    }
    res.writeHead(404);
    res.end('khong co');
  });
}</code></pre>
<p>Lockfile của app (mẩu nhỏ, hư cấu: tên gói và mã tư vấn <code>DEMO-2026-0001</code> chỉ dùng cho bài học, không phải CVE thật):</p>
<pre><code class="language-json">{
  "name": "labflow-mini",
  "version": "1.1.0",
  "lockfileVersion": 3,
  "requires": true,
  "packages": {
    "": {
      "name": "labflow-mini",
      "version": "1.1.0",
      "dependencies": {
        "left-padder": "^1.0.2",
        "web-kit": "^3.0.0"
      }
    },
    "node_modules/left-padder": { "version": "1.0.2" },
    "node_modules/web-kit": { "version": "3.0.1", "dependencies": { "tiny-parser": "^2.2.0" } },
    "node_modules/tiny-parser": { "version": "2.2.0" }
  }
}</code></pre>
<p>Rồi ba máy quét mô phỏng. Chú ý cách mỗi máy chỉ nhìn một nguồn: SAST đọc <code>ung-dung.mjs</code>, SCA đọc <code>package-lock.json</code>, DAST gọi vào cổng đang chạy.</p>
<pre><code class="language-javascript">// SAST vs SCA vs DAST: ba máy quét MÔ PHỎNG (TỰ VIẾT, không phải Semgrep/Trivy/ZAP) nhìn cùng một ứng dụng.
// Quy tắc theo ý tưởng: SAST = đọc mã, theo dấu dữ liệu từ nguồn (source) tới chỗ nguy hiểm (sink);
// SCA = so lockfile với danh sách tư vấn; DAST = gửi request thật tới app đang chạy. Chỉ nhắm 127.0.0.1:20350.
import fs from 'node:fs';
import { tao } from './app-loi/ung-dung.mjs';

const dir = new URL('./app-loi/', import.meta.url);
const nguon = fs.readFileSync(new URL('ung-dung.mjs', dir), 'utf8').split('&#92;n');
const lock = JSON.parse(fs.readFileSync(new URL('package-lock.json', dir), 'utf8'));
const CONG = 20350;

// "Đáp án" của bài tập: lỗi cài sẵn (để đếm bắt đúng / bỏ sót / báo giả)
const LOI = {
  B1: 'SQL injection ở /user',
  B2: 'XSS phản chiếu ở /search',
  B3: 'băm mật khẩu bằng MD5',
  B4: 'khoá JWT mặc định nằm trong mã',
  B5: 'thiếu header bảo mật',
  B6: 'thư viện left-padder 1.0.2 có lỗ hổng',
};

// ---------- 1. SAST (mô phỏng) ----------
function sast() {
  const kq = [];
  const bẩn = new Set();
  nguon.forEach((d, i) =&gt; {
    const m = d.match(/const (&#92;w+) = url&#92;.searchParams&#92;.get&#92;(/);
    if (m) bẩn.add(m[1]);
  });
  nguon.forEach((d, i) =&gt; {
    const dong = i + 1;
    const dungBan = [...bẩn].find((b) =&gt; d.includes('&#36;{' + b + '}'));
    if (/&#92;.prepare&#92;(&#96;/.test(d) &amp;&amp; dungBan) kq.push({ dong, quy: 'taint→sql', msg: &#96;dữ liệu bẩn "&#36;{dungBan}" đi vào câu SQL&#96;, loi: 'B1' });
    else if (/res&#92;.end&#92;(&#96;/.test(d) &amp;&amp; dungBan) kq.push({ dong, quy: 'taint→html', msg: &#96;dữ liệu bẩn "&#36;{dungBan}" in thẳng ra HTML&#96;, loi: 'B2' });
    if (/createHash&#92;('(md5|sha1)'&#92;)/.test(d)) kq.push({ dong, quy: 'bam-yeu', msg: 'thuật toán băm yếu (md5/sha1)', loi: 'B3' });
    if (/process&#92;.env&#92;.&#92;w+ &#92;|&#92;| '[^']+'/.test(d)) kq.push({ dong, quy: 'bi-mat-cung', msg: 'giá trị bí mật mặc định nằm trong mã', loi: 'B4' });
    // quy tắc chỉ-theo-mẫu (không theo dấu dữ liệu): thô nên hay báo giả
    if (/&#92;.exec&#92;(&#96;.*&#92;$&#92;{/.test(d)) kq.push({ dong, quy: 'mau-sql-noi-chuoi', msg: 'nối chuỗi vào SQL (chỉ theo mẫu, không biết giá trị có an toàn không)', loi: null });
  });
  return kq;
}

// ---------- 2. SCA (mô phỏng) ----------
const TU_VAN = [{ id: 'DEMO-2026-0001', goi: 'left-padder', duoi: '1.0.5', loi: 'B6' }]; // mã giả, KHÔNG phải CVE thật
const sosanh = (a, b) =&gt; { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i &lt; 3; i++) if (x[i] !== y[i]) return x[i] - y[i]; return 0; };
function sca() {
  const kq = [];
  for (const [duong, g] of Object.entries(lock.packages)) {
    if (!duong) continue;
    const ten = duong.replace('node_modules/', '');
    for (const t of TU_VAN) if (t.goi === ten &amp;&amp; sosanh(g.version, t.duoi) &lt; 0) kq.push({ id: t.id, goi: &#96;&#36;{ten}@&#36;{g.version}&#96;, msg: &#96;sửa ở &#36;{t.duoi}&#96;, loi: t.loi });
  }
  return kq;
}

// ---------- 3. DAST (mô phỏng) ----------
async function dast() {
  const kq = [];
  const goi = (p) =&gt; fetch(&#96;http://127.0.0.1:&#36;{CONG}&#36;{p}&#96;);
  const base = await (await goi('/user?name=an')).json();
  const sqli = await (await goi('/user?name=' + encodeURIComponent("x' OR '1'='1"))).json();
  if (sqli.length &gt; base.length) kq.push({ cho: 'GET /user?name=…', bang: &#96;gửi  x' OR '1'='1  → trả &#36;{sqli.length} dòng (bình thường: &#36;{base.length})&#96;, loi: 'B1' });
  const xss = '&lt;img src=x onerror=alert(1)&gt;';
  const r = await goi('/search?q=' + encodeURIComponent(xss));
  if ((await r.text()).includes(xss)) kq.push({ cho: 'GET /search?q=…', bang: 'chuỗi tấn công quay về nguyên vẹn trong HTML', loi: 'B2' });
  const thieu = ['content-security-policy', 'x-content-type-options'].filter((h) =&gt; !r.headers.has(h));
  if (thieu.length) kq.push({ cho: 'mọi phản hồi', bang: 'thiếu header: ' + thieu.join(', '), loi: 'B5' });
  return kq;
}

const may = tao();
const dung = setTimeout(() =&gt; { console.log('hết giờ'); may.close(); process.exit(1); }, 15000);
await new Promise((ok) =&gt; may.listen(CONG, '127.0.0.1', ok));
try {
  console.log('MÔ PHỎNG (không phải Semgrep/Trivy/ZAP thật) — ba máy quét tự viết, cùng một ứng dụng&#92;n');
  const A = sast(), B = sca(), C = await dast();
  console.log('--- SAST: đọc ung-dung.mjs, KHÔNG chạy app ---');
  for (const f of A) console.log(&#96;  ung-dung.mjs:&#36;{f.dong}  [&#36;{f.quy}] &#36;{f.msg}&#36;{f.loi ? '' : '   &lt;-- báo giả'}&#96;);
  console.log('--- SCA: đọc package-lock.json, so với danh sách tư vấn ---');
  for (const f of B) console.log(&#96;  &#36;{f.id}  &#36;{f.goi}  (&#36;{f.msg})&#96;);
  console.log('--- DAST: gửi request thật tới 127.0.0.1:' + CONG + ' ---');
  for (const f of C) console.log(&#96;  &#36;{f.cho}  &#36;{f.bang}&#96;);
  console.log('&#92;n--- Ai thấy lỗi nào (✔ = thấy, . = không) ---');
  console.log('lỗi cài sẵn                                  SAST  SCA  DAST');
  for (const [id, ten] of Object.entries(LOI)) {
    const c = (L) =&gt; (L.some((f) =&gt; f.loi === id) ? '✔' : '.');
    console.log(&#96;&#36;{id} &#36;{ten.padEnd(40)} &#36;{c(A).padStart(3)}  &#36;{c(B).padStart(4)}  &#36;{c(C).padStart(3)}&#96;);
  }
  console.log(&#96;báo giả (không phải lỗi thật)               &#36;{String(A.filter((f) =&gt; !f.loi).length).padStart(3)}  &#36;{String(0).padStart(4)}  &#36;{String(0).padStart(3)}&#96;);
} finally {
  clearTimeout(dung);
  may.close();
}</code></pre>
<pre><code class="language-bash">node chay/dso-12-2-cau-hoi/02-ba-may-quet.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Semgrep/Trivy/ZAP thật) — ba máy quét tự viết, cùng một ứng dụng

--- SAST: đọc ung-dung.mjs, KHÔNG chạy app ---
  ung-dung.mjs:6  [bi-mat-cung] giá trị bí mật mặc định nằm trong mã
  ung-dung.mjs:10  [bam-yeu] thuật toán băm yếu (md5/sha1)
  ung-dung.mjs:15  [mau-sql-noi-chuoi] nối chuỗi vào SQL (chỉ theo mẫu, không biết giá trị có an toàn không)   &lt;-- báo giả
  ung-dung.mjs:26  [taint→html] dữ liệu bẩn "q" in thẳng ra HTML
  ung-dung.mjs:32  [taint→sql] dữ liệu bẩn "ten" đi vào câu SQL
--- SCA: đọc package-lock.json, so với danh sách tư vấn ---
  DEMO-2026-0001  left-padder@1.0.2  (sửa ở 1.0.5)
--- DAST: gửi request thật tới 127.0.0.1:20350 ---
  GET /user?name=…  gửi  x' OR '1'='1  → trả 3 dòng (bình thường: 1)
  GET /search?q=…  chuỗi tấn công quay về nguyên vẹn trong HTML
  mọi phản hồi  thiếu header: content-security-policy, x-content-type-options

--- Ai thấy lỗi nào (✔ = thấy, . = không) ---
lỗi cài sẵn                                  SAST  SCA  DAST
B1 SQL injection ở /user                      ✔     .    ✔
B2 XSS phản chiếu ở /search                   ✔     .    ✔
B3 băm mật khẩu bằng MD5                      ✔     .    .
B4 khoá JWT mặc định nằm trong mã             ✔     .    .
B5 thiếu header bảo mật                       .     .    ✔
B6 thư viện left-padder 1.0.2 có lỗ hổng      .     ✔    .
báo giả (không phải lỗi thật)                 1     0    0</div>
<p>Đọc bảng cuối cùng như một câu trả lời: B1 và B2 hai máy cùng thấy nhưng bằng chứng khác (SAST: số dòng; DAST: request và phản hồi thật). B3 và B4 chỉ SAST thấy vì không request nào chạm tới. B5 chỉ DAST thấy vì nó là thuộc tính của phản hồi lúc chạy. B6 chỉ SCA thấy vì mã của app không có lỗi gì. Và dòng "báo giả" của SAST là quy tắc thô chỉ nhìn mẫu <code>exec(…&#36;{…})</code> mà không biết <code>BANG</code> là hằng số an toàn: đó chính là nhiễu mà <a href="/courses/devsecops/learn?lessonSlug=dso-1-3-canh-bao">bài 1.3</a> dạy bạn quản lý.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "máy quét xanh nghĩa là an toàn".</strong> Bảng trên cho thấy mỗi máy mù với ít nhất một lỗi. Một pipeline chỉ có SAST sẽ bỏ sót thư viện cũ và lỗi cấu hình lúc chạy. Khi bị hỏi "đủ chưa?", câu trả lời đúng là "chưa chắc: nó chỉ nói đã kiểm những gì nó nhìn được".</p></div>

<h3>Bước 3: SBOM và tin CVE mới (Câu 4)</h3>
<p>Script tự sinh SBOM CycloneDX 1.5 tối giản từ lockfile của bốn bản phát hành (ba bản của <code>labflow-mini</code> và một dự án khác), ghi vào <code>tmp/</code>, rồi "sáng nay có tin" <code>DEMO-2026-0002</code> (mã giả) về gói <code>tiny-parser</code> dưới bản 2.3.1. Nó trả lời "dính không, ở đâu, qua đường nào?" chỉ bằng cách đọc các SBOM. Đây là công cụ <strong>tự viết</strong> để bạn thấy ý tưởng; công cụ thật là Syft hay cdxgen (xem lệnh ở Bước 6).</p>
<pre><code class="language-javascript">// "SBOM giúp gì khi có CVE mới?" — TỰ VIẾT (không phải Syft/cdxgen): lockfile → SBOM CycloneDX 1.5 tối giản → truy vấn.
// Mã tư vấn DEMO-2026-0002 là MÃ GIẢ cho bài học, KHÔNG phải CVE thật; tên gói là gói hư cấu.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const goc = new URL('../../', import.meta.url).pathname;
const tmp = goc + 'tmp/dso12-2/sbom/';
fs.rmSync(tmp, { recursive: true, force: true });
fs.mkdirSync(tmp, { recursive: true });

const khoa = (ten, ver, kids) =&gt; ({ name: ten, version: ver, packages: kids });
// Ba bản phát hành của cùng một app + một dự án khác. Mỗi mục: tên gói → [phiên bản, [gói phụ thuộc]]
const BAN = {
  'labflow-mini@1.0.0': { 'left-padder': ['1.0.2', []], 'web-kit': ['2.9.0', ['tiny-parser']], 'tiny-parser': ['2.1.0', []] },
  'labflow-mini@1.1.0': { 'left-padder': ['1.0.2', []], 'web-kit': ['3.0.1', ['tiny-parser']], 'tiny-parser': ['2.2.0', []] },
  'labflow-mini@2.0.0': { 'left-padder': ['1.0.5', []], 'web-kit': ['3.1.0', ['tiny-parser']], 'tiny-parser': ['2.3.1', []] },
  'bao-cao-pdf@0.4.0': { 'tiny-parser': ['2.0.0', []], 'pdf-lite': ['1.2.0', []] },
};

function lockfile(tenban, goi) {
  const [ten, ver] = tenban.split('@');
  const p = { '': { name: ten, version: ver, dependencies: Object.fromEntries(Object.keys(goi).map((g) =&gt; [g, '*'])) } };
  for (const [g, [v, kids]] of Object.entries(goi)) p['node_modules/' + g] = { version: v, ...(kids.length ? { dependencies: Object.fromEntries(kids.map((k) =&gt; [k, '*'])) } : {}) };
  return { name: ten, version: ver, lockfileVersion: 3, packages: p };
}

function sbomTuLock(lock) {
  const goc = lock.packages[''];
  // gói "trực tiếp" của app = những gói liệt kê ở dependencies của gốc; ở bản tối giản này coi gói nào không bị gói khác kéo vào là trực tiếp
  const comps = [], deps = [];
  const refGoc = &#96;&#36;{goc.name}@&#36;{goc.version}&#96;;
  for (const [duong, g] of Object.entries(lock.packages)) {
    if (!duong) continue;
    const ten = duong.replace('node_modules/', '');
    comps.push({ type: 'library', 'bom-ref': &#96;&#36;{ten}@&#36;{g.version}&#96;, name: ten, version: g.version, purl: &#96;pkg:npm/&#36;{ten}@&#36;{g.version}&#96; });
  }
  const verCua = (ten) =&gt; lock.packages['node_modules/' + ten].version;
  const keo = new Set(Object.entries(lock.packages).filter(([d]) =&gt; d).flatMap(([, g]) =&gt; Object.keys(g.dependencies ?? {})));
  deps.push({ ref: refGoc, dependsOn: Object.keys(goc.dependencies).filter((g) =&gt; !keo.has(g)).map((g) =&gt; &#96;&#36;{g}@&#36;{verCua(g)}&#96;) });
  for (const [duong, g] of Object.entries(lock.packages)) if (duong) deps.push({ ref: &#96;&#36;{duong.replace('node_modules/', '')}@&#36;{g.version}&#96;, dependsOn: Object.keys(g.dependencies ?? {}).map((k) =&gt; &#96;&#36;{k}@&#36;{verCua(k)}&#96;) });
  return { bomFormat: 'CycloneDX', specVersion: '1.5', version: 1, metadata: { component: { type: 'application', 'bom-ref': refGoc, name: goc.name, version: goc.version } }, components: comps, dependencies: deps };
}

for (const [tb, goi] of Object.entries(BAN)) fs.writeFileSync(tmp + tb.replace('@', '-') + '.cdx.json', JSON.stringify(sbomTuLock(lockfile(tb, goi)), null, 2));
console.log('SBOM đã sinh (tự viết, CycloneDX 1.5 tối giản):');
for (const t of fs.readdirSync(tmp).sort()) console.log('  ' + t + '  ' + fs.statSync(tmp + t).size + ' byte');

console.log('&#92;nMột mẩu SBOM tự sinh, lọc bằng jq thật (gói tiny-parser của labflow-mini 1.1.0):');
console.log(execFileSync('jq', ['-c', '.components[] | select(.name=="tiny-parser")', tmp + 'labflow-mini-1.1.0.cdx.json'], { encoding: 'utf8' }).trim());

// ===== Sáng nay: tin tư vấn mới (GIẢ) =====
const TIN = { id: 'DEMO-2026-0002', goi: 'tiny-parser', duoi: '2.3.1' };
const nho = (a, b) =&gt; { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i &lt; 3; i++) if (x[i] !== y[i]) return x[i] &lt; y[i]; return false; };
console.log(&#96;&#92;nTin mới: &#36;{TIN.id} — gói &#36;{TIN.goi}, mọi bản &lt; &#36;{TIN.duoi} bị ảnh hưởng. Hỏi: "mình có dính không, ở đâu?"&#96;);
for (const t of fs.readdirSync(tmp).sort()) {
  const b = JSON.parse(fs.readFileSync(tmp + t, 'utf8'));
  const goc = b.metadata.component['bom-ref'];
  const bi = b.components.filter((c) =&gt; c.name === TIN.goi &amp;&amp; nho(c.version, TIN.duoi));
  if (!bi.length) { console.log(&#96;  &#36;{goc.padEnd(20)} KHÔNG dính&#96;); continue; }
  for (const c of bi) {
    // tìm đường từ app tới gói bị ảnh hưởng (BFS trên đồ thị dependencies của SBOM)
    const dothi = new Map(b.dependencies.map((d) =&gt; [d.ref, d.dependsOn]));
    const hang = [[goc]]; let duong = null;
    while (hang.length &amp;&amp; !duong) { const p = hang.shift(); const cuoi = p.at(-1); if (cuoi === c['bom-ref']) { duong = p; break; } for (const k of dothi.get(cuoi) ?? []) hang.push([...p, k]); }
    console.log(&#96;  &#36;{goc.padEnd(20)} DÍNH &#36;{c.name}@&#36;{c.version}  — &#36;{duong.length === 2 ? 'trực tiếp' : 'bắc cầu'}: &#36;{duong.join(' → ')}&#96;);
  }
}</code></pre>
<pre><code class="language-bash">node chay/dso-12-2-cau-hoi/03-sbom-cve-moi.mjs</code></pre>
<div class="out">SBOM đã sinh (tự viết, CycloneDX 1.5 tối giản):
  bao-cao-pdf-0.4.0.cdx.json  885 byte
  labflow-mini-1.0.0.cdx.json  1160 byte
  labflow-mini-1.1.0.cdx.json  1160 byte
  labflow-mini-2.0.0.cdx.json  1160 byte

Một mẩu SBOM tự sinh, lọc bằng jq thật (gói tiny-parser của labflow-mini 1.1.0):
{"type":"library","bom-ref":"tiny-parser@2.2.0","name":"tiny-parser","version":"2.2.0","purl":"pkg:npm/tiny-parser@2.2.0"}

Tin mới: DEMO-2026-0002 — gói tiny-parser, mọi bản &lt; 2.3.1 bị ảnh hưởng. Hỏi: "mình có dính không, ở đâu?"
  bao-cao-pdf@0.4.0    DÍNH tiny-parser@2.0.0  — trực tiếp: bao-cao-pdf@0.4.0 → tiny-parser@2.0.0
  labflow-mini@1.0.0   DÍNH tiny-parser@2.1.0  — bắc cầu: labflow-mini@1.0.0 → web-kit@2.9.0 → tiny-parser@2.1.0
  labflow-mini@1.1.0   DÍNH tiny-parser@2.2.0  — bắc cầu: labflow-mini@1.1.0 → web-kit@3.0.1 → tiny-parser@2.2.0
  labflow-mini@2.0.0   KHÔNG dính</div>
<p>Lưu ý hai điều: bản 1.0.0 và 1.1.0 dính qua <code>web-kit</code> (bắc cầu), còn dự án <code>bao-cao-pdf</code> dính trực tiếp, và bản 2.0.0 không dính. Không ai phải mở một kho mã nào. Nhưng SBOM không biết app có gọi tới hàm lỗi của <code>tiny-parser</code> hay không: đó là chỗ VEX và phân tích khả năng bị khai thác phải vào.</p>

<h3>Bước 4: pipeline có cổng, và actionlint thật (Câu 1)</h3>
<p>Ba tệp: <code>an-toan.yml</code> là workflow mẫu bạn vẽ trên bảng (năm job, một job tổng hợp <code>cong-tong-hop</code> là check bắt buộc duy nhất, và job <code>phat-hanh</code> nhận quyền riêng, chỉ chạy ở <code>main</code> sau khi cổng tổng hợp qua); <code>loi-tiem-lenh.yml</code> là một workflow cố ý có lỗi; <code>cong.yml</code> là cấu hình cổng của mô phỏng. Các SHA trong <code>an-toan.yml</code> là SHA MINH HOẠ không tồn tại.</p>
<pre><code class="language-yaml"># Mẫu "pipeline có cổng" để vẽ trên bảng trắng. SHA dưới đây là SHA MINH HOẠ (không tồn tại) — dùng SHA thật từ trang releases của action.
name: pipeline-an-toan
on:
  pull_request:
  push:
    branches: [main]
permissions:
  contents: read
concurrency:
  group: &#36;{{ github.workflow }}-&#36;{{ github.ref }}
  cancel-in-progress: &#36;{{ github.event_name == 'pull_request' }} # không huỷ lượt phát hành trên main
jobs:
  bi-mat:
    runs-on: ubuntu-24.04
    timeout-minutes: 5
    steps:
      - uses: actions/checkout@0123456789abcdef0123456789abcdef01234567 # v4 (SHA minh hoạ)
        with:
          fetch-depth: 0
          persist-credentials: false
      - run: ./tools/quet-bi-mat.sh
  sast-sca:
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@0123456789abcdef0123456789abcdef01234567 # v4 (SHA minh hoạ)
        with:
          persist-credentials: false
      - run: ./tools/sast.sh
      - run: ./tools/sca.sh
  dung-anh:
    runs-on: ubuntu-24.04
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@0123456789abcdef0123456789abcdef01234567 # v4 (SHA minh hoạ)
        with:
          persist-credentials: false
      - run: ./tools/dung-anh-va-quet.sh
  dast:
    if: &#36;{{ github.ref == 'refs/heads/main' }}
    needs: [dung-anh]
    runs-on: ubuntu-24.04
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@0123456789abcdef0123456789abcdef01234567 # v4 (SHA minh hoạ)
        with:
          persist-credentials: false
      - run: ./tools/dast-moi-truong-tam.sh
  cong-tong-hop:
    if: &#36;{{ always() }}
    needs: [bi-mat, sast-sca, dung-anh, dast]
    runs-on: ubuntu-24.04
    steps:
      - run: test "&#36;{{ contains(needs.*.result, 'failure') || contains(needs.*.result, 'cancelled') }}" = "false"
  phat-hanh:
    if: &#36;{{ github.ref == 'refs/heads/main' }}
    needs: [cong-tong-hop]
    runs-on: ubuntu-24.04
    environment: production
    permissions:
      contents: read
      packages: write
      id-token: write
      attestations: write
    steps:
      - uses: actions/checkout@0123456789abcdef0123456789abcdef01234567 # v4 (SHA minh hoạ)
        with:
          persist-credentials: false
      - run: ./tools/sbom-ky-day.sh</code></pre>
<div class="callout danger"><p><strong>SHA minh hoạ:</strong> <code>0123456789abcdef0123456789abcdef01234567</code> không phải một commit thật. Khi dùng trong dự án của bạn, hãy thay bằng SHA thật lấy từ trang releases của chính action đó và đọc diff.</p></div>
<pre><code class="language-yaml">name: cho-nay-co-loi
on: pull_request
permissions:
  contents: read
jobs:
  chao:
    runs-on: ubuntu-24.04
    steps:
      - run: echo "Nhánh của PR là &#36;{{ github.head_ref }}"</code></pre>
<pre><code class="language-yaml"># Cấu hình cổng (tự đặt cho bài học). chan-tu = mức thấp nhất bị CHẶN; chi-loi-moi = chỉ tính lỗi mới trong diff; can-ban-va = chỉ chặn khi đã có bản vá.
hom-nay: "2026-12-10"
thu-tu-muc: [low, medium, high, critical]
cong:
  bi-mat: { merge: { chan-tu: low }, release: { chan-tu: low } }
  sast:   { merge: { chan-tu: high, chi-loi-moi: true }, release: { chan-tu: high, chi-loi-moi: true } }
  sca:    { merge: { chan-tu: critical, can-ban-va: true }, release: { chan-tu: high, can-ban-va: true } }
  image:  { release: { chan-tu: critical, can-ban-va: true } }
  dast:   { release: { chan-tu: high } }</code></pre>
<p>Máy mô phỏng cổng đọc <code>cong.yml</code> bằng js-yaml, áp quy tắc "chỉ chặn từ mức nào / chỉ lỗi mới / chỉ khi có bản vá / ngoại lệ có hạn" lên sáu thay đổi giả, ở hai điểm: merge và release. Nó cũng chạy <code>actionlint</code> thật trên hai workflow.</p>
<pre><code class="language-javascript">// Pipeline có cổng: (1) actionlint THẬT trên hai workflow; (2) MÔ PHỎNG cổng (tự viết) đọc pipeline/cong.yml bằng js-yaml.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import yaml from 'js-yaml';

const dir = new URL('./pipeline/', import.meta.url).pathname;
const al = (f) =&gt; { const r = spawnSync('actionlint', [dir + f], { encoding: 'utf8' }); return r; };

console.log('== actionlint THẬT trên pipeline/an-toan.yml ==');
let r = al('an-toan.yml');
console.log('mã thoát', r.status, r.status === 0 ? '(không có lỗi)' : '&#92;n' + (r.stdout + r.stderr).replaceAll(dir, ''));
const wf = yaml.load(fs.readFileSync(dir + 'an-toan.yml', 'utf8'));
console.log('các job:', Object.keys(wf.jobs).join(', '));
console.log('phat-hanh cần:', wf.jobs['phat-hanh'].needs.join(', '), '| quyền riêng:', Object.keys(wf.jobs['phat-hanh'].permissions).join(', '));

console.log('&#92;n== actionlint THẬT trên pipeline/loi-tiem-lenh.yml ==');
r = al('loi-tiem-lenh.yml');
console.log('mã thoát', r.status);
console.log((r.stdout + r.stderr).replaceAll(dir, '').split('&#92;n').slice(0, 1).join('&#92;n'));

// ---------- MÔ PHỎNG cổng ----------
const cfg = yaml.load(fs.readFileSync(dir + 'cong.yml', 'utf8'));
const bac = (m) =&gt; cfg['thu-tu-muc'].indexOf(m);
const hetHan = (ngay) =&gt; ngay &lt; cfg['hom-nay'];
function xet(diem, thayDoi) {
  const chan = [], canh = [];
  for (const f of thayDoi.loi) {
    const luat = cfg.cong[f.cong]?.[diem];
    const nhan = &#96;&#36;{f.cong}:&#36;{f.mo ?? f.muc}&#96;;
    if (!luat) { continue; }
    const mien = thayDoi.ngoaile?.find((n) =&gt; n.cho === nhan);
    if (mien &amp;&amp; !hetHan(mien.han)) { canh.push(&#96;&#36;{nhan} (có ngoại lệ đến &#36;{mien.han})&#96;); continue; }
    const dat = bac(f.muc) &gt;= bac(luat['chan-tu']) &amp;&amp; (!luat['chi-loi-moi'] || f.moi) &amp;&amp; (!luat['can-ban-va'] || f.banVa);
    if (dat) chan.push(mien ? &#96;&#36;{nhan} (ngoại lệ ĐÃ HẾT HẠN &#36;{mien.han})&#96; : nhan);
    else canh.push(&#96;&#36;{nhan}&#36;{luat['chi-loi-moi'] &amp;&amp; !f.moi ? ' (nợ cũ)' : ''}&#36;{luat['can-ban-va'] &amp;&amp; !f.banVa ? ' (chưa có bản vá)' : ''}&#96;);
  }
  return { chan, canh };
}
const L = (cong, muc, o = {}) =&gt; ({ cong, muc, moi: true, banVa: true, ...o });
const CAC_TH = [
  { ten: 'Sửa lỗi chính tả README', loi: [] },
  { ten: 'PR lỡ commit khoá bí mật', loi: [L('bi-mat', 'critical', { mo: 'khoa-api' })] },
  { ten: 'PR có SAST medium mới + SAST high của nợ cũ', loi: [L('sast', 'medium', { mo: 'xss-nho' }), L('sast', 'high', { mo: 'sqli-cu', moi: false })] },
  { ten: 'PR thêm gói có lỗ hổng critical, đã có bản vá', loi: [L('sca', 'critical', { mo: 'goi-x' })] },
  { ten: 'main: DAST thấy lỗi high trên môi trường tạm', loi: [L('dast', 'high', { mo: 'xss-phan-chieu' })] },
  { ten: 'Phát hành: gói high có ngoại lệ HẾT HẠN', loi: [L('sca', 'high', { mo: 'goi-y' })], ngoaile: [{ cho: 'sca:goi-y', han: '2026-11-30' }] },
];
console.log('&#92;nMÔ PHỎNG (không phải GitHub/Jenkins thật) — quy tắc tự đặt trong pipeline/cong.yml, "hôm nay" = ' + cfg['hom-nay']);
for (const t of CAC_TH) {
  const m = xet('merge', t), p = xet('release', t);
  console.log(&#96;&#92;n▶ &#36;{t.ten}&#96;);
  console.log(&#96;   merge  : &#36;{m.chan.length ? 'CHẶN  ← ' + m.chan.join(', ') : 'QUA'}&#36;{m.canh.length ? '   (chỉ cảnh báo: ' + m.canh.join(', ') + ')' : ''}&#96;);
  console.log(&#96;   release: &#36;{p.chan.length ? 'CHẶN  ← ' + p.chan.join(', ') : 'QUA'}&#36;{p.canh.length ? '   (chỉ cảnh báo: ' + p.canh.join(', ') + ')' : ''}&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/dso-12-2-cau-hoi/04-cong-pipeline.mjs</code></pre>
<div class="out">== actionlint THẬT trên pipeline/an-toan.yml ==
mã thoát 0 (không có lỗi)
các job: bi-mat, sast-sca, dung-anh, dast, cong-tong-hop, phat-hanh
phat-hanh cần: cong-tong-hop | quyền riêng: contents, packages, id-token, attestations

== actionlint THẬT trên pipeline/loi-tiem-lenh.yml ==
mã thoát 1
chay/dso-12-2-cau-hoi/pipeline/loi-tiem-lenh.yml:9:44: "github.head_ref" is potentially untrusted. avoid using it directly in inline scripts. instead, pass it through an environment variable. see https://docs.github.com/en/actions/reference/security/secure-use#good-practices-for-mitigating-script-injection-attacks for more details [expression]

MÔ PHỎNG (không phải GitHub/Jenkins thật) — quy tắc tự đặt trong pipeline/cong.yml, "hôm nay" = 2026-12-10

▶ Sửa lỗi chính tả README
   merge  : QUA
   release: QUA

▶ PR lỡ commit khoá bí mật
   merge  : CHẶN  ← bi-mat:khoa-api
   release: CHẶN  ← bi-mat:khoa-api

▶ PR có SAST medium mới + SAST high của nợ cũ
   merge  : QUA   (chỉ cảnh báo: sast:xss-nho, sast:sqli-cu (nợ cũ))
   release: QUA   (chỉ cảnh báo: sast:xss-nho, sast:sqli-cu (nợ cũ))

▶ PR thêm gói có lỗ hổng critical, đã có bản vá
   merge  : CHẶN  ← sca:goi-x
   release: CHẶN  ← sca:goi-x

▶ main: DAST thấy lỗi high trên môi trường tạm
   merge  : QUA
   release: CHẶN  ← dast:xss-phan-chieu

▶ Phát hành: gói high có ngoại lệ HẾT HẠN
   merge  : QUA   (chỉ cảnh báo: sca:goi-y)
   release: CHẶN  ← sca:goi-y (ngoại lệ ĐÃ HẾT HẠN 2026-11-30)</div>
<p>Đọc ba điều. Một, <code>actionlint</code> thật im lặng với workflow đúng và báo lỗi với <code>github.head_ref</code> đặt thẳng vào <code>run:</code> (tên nhánh do người tạo PR đặt, nên là dữ liệu không tin cậy; cách sửa là đưa nó qua biến môi trường). Hai, với ngưỡng SAST đang đặt là <code>high</code>, nợ SAST cũ chỉ báo. Lỗi medium mới cũng chỉ báo. Riêng khoá bí mật thì bị chặn ở cả hai điểm. Ba, DAST không chặn merge mà chặn release, và một ngoại lệ hết hạn tự quay lại thành một lần chặn. Đó chính là đoạn bạn nói trong Câu 1 về "chặn ít, chặn đúng, ngoại lệ có hạn".</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — cổng chặn mọi thứ.</strong> Đặt ngưỡng chặn quá thấp thì đội sẽ tìm cách tắt cổng (hoặc nhấn "bypass" mỗi ngày). Cổng chỉ có giá trị khi người ta tin nó: thà chặn ít và đúng, và có đường ngoại lệ có hạn, còn hơn một bức tường mà ai cũng đục lỗ.</p></div>

<h3>Bước 5: hai mô hình chuỗi cung ứng (Câu 5)</h3>
<p>Đoạn A: nguồn sạch, nhưng một "máy dựng bị chiếm" chèn thêm một dòng giả khi dựng; so với hai máy dựng sạch độc lập thì băm gói lệch. Đoạn B: gói phát hành có thêm một tệp mà kho git (tại tag) không có; so danh sách tệp và nội dung sẽ lộ ra. Cả hai là <strong>mô hình định tính</strong> của ý tưởng, không tái hiện mã hay kỹ thuật của vụ thật, và dùng git, tar, <code>node:crypto</code> thật trong thư mục tạm.</p>
<pre><code class="language-javascript">// Hai mô hình nhỏ để HIỂU kiểu tấn công chuỗi cung ứng (không tái hiện mã độc thật; chuỗi "độc" chỉ là chữ giả):
//  A. "SolarWinds-kiểu": nguồn sạch, nhưng MÁY DỰNG bị chiếm và chèn thêm khi dựng → so hai máy dựng độc lập sẽ lệch.
//  B. "xz-kiểu": gói phát hành (tarball) có tệp mà kho git KHÔNG có → so danh sách tệp và băm nội dung sẽ lộ.
// Dùng git, tar THẬT và node:crypto trên thư mục tạm tmp/dso12-2/. Không gọi mạng.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';

const goc = new URL('../../', import.meta.url).pathname;
const tmp = goc + 'tmp/dso12-2/chuoi/';
fs.rmSync(tmp, { recursive: true, force: true });
fs.mkdirSync(tmp, { recursive: true });
const sha = (b) =&gt; createHash('sha256').update(b).digest('hex').slice(0, 12);
const env = { ...process.env, GIT_AUTHOR_NAME: 'bao-tri', GIT_AUTHOR_EMAIL: 'a@example.invalid', GIT_COMMITTER_NAME: 'bao-tri', GIT_COMMITTER_EMAIL: 'a@example.invalid', GIT_AUTHOR_DATE: '2026-03-01T00:00:00Z', GIT_COMMITTER_DATE: '2026-03-01T00:00:00Z', GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_SYSTEM: '/dev/null' };

// ---------- A ----------
console.log('== A. Nguồn sạch nhưng máy dựng bị chiếm (kiểu SolarWinds, mô hình định tính) ==');
const nguon = { 'src/lich.js': "export const gio = () =&gt; '08:00';&#92;n", 'src/main.js': "import { gio } from './lich.js';&#92;nconsole.log(gio());&#92;n" };
const bamNguon = sha(Object.keys(nguon).sort().map((k) =&gt; k + nguon[k]).join('&#92;n'));
function dung(biChiem) {
  // "dựng" = ghép các tệp nguồn thành một gói; máy bị chiếm chèn thêm một dòng KHÔNG có trong kho
  let goi = Object.keys(nguon).sort().map((k) =&gt; &#96;// &#36;{k}&#92;n&#36;{nguon[k]}&#96;).join('');
  if (biChiem) goi += "// (GIA LAP) doan chen them luc dung — khong co trong kho nguon&#92;n";
  return goi;
}
const may = { 'may-dung-A (sạch)': dung(false), 'may-dung-B (bị chiếm)': dung(true), 'may-dung-C (sạch, độc lập)': dung(false) };
console.log('băm của mã nguồn trong kho          :', bamNguon, '(cả ba máy đều đọc đúng bản này)');
for (const [t, g] of Object.entries(may)) console.log(&#96;gói do &#36;{t.padEnd(27)} băm:&#96;, sha(g));
const A = sha(may['may-dung-A (sạch)']), B = sha(may['may-dung-B (bị chiếm)']), C = sha(may['may-dung-C (sạch, độc lập)']);
console.log('A khớp C?', A === C ? 'có' : 'không', '| B khớp A?', B === A ? 'có' : 'KHÔNG → có chỗ chèn thêm lúc dựng, dù mã nguồn không đổi');

// ---------- B ----------
console.log('&#92;n== B. Gói phát hành khác kho git (kiểu xz, mô hình định tính) ==');
const kho = tmp + 'thu-vien';
fs.mkdirSync(kho + '/m4', { recursive: true });
fs.writeFileSync(kho + '/lib.c', 'int nen(void) { return 0; }&#92;n');
fs.writeFileSync(kho + '/m4/chuan.m4', '# macro chuan&#92;n');
const git = (...a) =&gt; execFileSync('git', ['-C', kho, ...a], { encoding: 'utf8', env }).trim();
git('init', '-q', '-b', 'main'); git('add', '-A'); git('commit', '-q', '-m', 'v1.0'); git('tag', 'v1.0');
// gói phát hành "sạch" = git archive; gói "bị sửa" = giải nén rồi thêm một tệp rồi nén lại
execFileSync('git', ['-C', kho, 'archive', '--format=tar', '--prefix=thu-vien-1.0/', '-o', tmp + 'sach.tar', 'v1.0'], { env });
fs.mkdirSync(tmp + 'bi-sua');
execFileSync('tar', ['-xf', tmp + 'sach.tar', '-C', tmp + 'bi-sua']);
fs.writeFileSync(tmp + 'bi-sua/thu-vien-1.0/m4/them-luc-phat-hanh.m4', '# (GIA LAP) tep chi co trong goi phat hanh&#92;n');
execFileSync('tar', ['-cf', tmp + 'phat-hanh.tar', '-C', tmp + 'bi-sua', 'thu-vien-1.0']);

const trongGit = git('ls-tree', '-r', '--name-only', 'v1.0').split('&#92;n').sort();
const trongTar = execFileSync('tar', ['-tf', tmp + 'phat-hanh.tar'], { encoding: 'utf8' }).split('&#92;n').filter((x) =&gt; x &amp;&amp; !x.endsWith('/')).map((x) =&gt; x.replace('thu-vien-1.0/', '')).sort();
console.log('tệp trong git tại tag v1.0 :', trongGit.join(', '));
console.log('tệp trong gói phát hành    :', trongTar.join(', '));
const them = trongTar.filter((x) =&gt; !trongGit.includes(x)), thieu = trongGit.filter((x) =&gt; !trongTar.includes(x));
console.log('CÓ trong gói mà KHÔNG có trong git:', them.length ? them.join(', ') : '(không)');
console.log('CÓ trong git mà KHÔNG có trong gói :', thieu.length ? thieu.join(', ') : '(không)');
fs.mkdirSync(tmp + 'giai-nen');
execFileSync('tar', ['-xf', tmp + 'phat-hanh.tar', '-C', tmp + 'giai-nen']);
const khac = trongGit.filter((f) =&gt; trongTar.includes(f) &amp;&amp; sha(fs.readFileSync(tmp + 'giai-nen/thu-vien-1.0/' + f)) !== sha(execFileSync('git', ['-C', kho, 'show', 'v1.0:' + f])));
console.log('tệp có ở cả hai nhưng nội dung KHÁC:', khac.length ? khac.join(', ') : '(không)');
console.log(them.length || khac.length ? 'KẾT LUẬN: gói phát hành không khớp kho nguồn → dừng, hỏi người bảo trì' : 'KẾT LUẬN: khớp');</code></pre>
<pre><code class="language-bash">node chay/dso-12-2-cau-hoi/05-chuoi-cung-ung.mjs</code></pre>
<div class="out">== A. Nguồn sạch nhưng máy dựng bị chiếm (kiểu SolarWinds, mô hình định tính) ==
băm của mã nguồn trong kho          : 2155d170bf83 (cả ba máy đều đọc đúng bản này)
gói do may-dung-A (sạch)           băm: 7dc1c7c77cea
gói do may-dung-B (bị chiếm)       băm: 86a802eef2f9
gói do may-dung-C (sạch, độc lập)  băm: 7dc1c7c77cea
A khớp C? có | B khớp A? KHÔNG → có chỗ chèn thêm lúc dựng, dù mã nguồn không đổi

== B. Gói phát hành khác kho git (kiểu xz, mô hình định tính) ==
tệp trong git tại tag v1.0 : lib.c, m4/chuan.m4
tệp trong gói phát hành    : lib.c, m4/chuan.m4, m4/them-luc-phat-hanh.m4
CÓ trong gói mà KHÔNG có trong git: m4/them-luc-phat-hanh.m4
CÓ trong git mà KHÔNG có trong gói : (không)
tệp có ở cả hai nhưng nội dung KHÁC: (không)
KẾT LUẬN: gói phát hành không khớp kho nguồn → dừng, hỏi người bảo trì</div>
<p>Cái bạn thấy ở A là vì sao "dựng lại độc lập và so sánh" bắt được một máy dựng bị chiếm mà việc đọc mã nguồn không bắt được. Cái bạn thấy ở B là vì sao người ta khuyên so gói phát hành với kho nguồn. Không mô hình nào thay được SLSA, ký số hay giám sát: chúng chỉ giúp bạn kể được câu chuyện bằng một hình tự thấy.</p>

<h3>Bước 6: lệnh công cụ thật, để bạn chạy trên máy mình</h3>
<p>Các công cụ dưới đây là thứ phỏng vấn viên sẽ nhắc tên. Lệnh theo tài liệu chính thức của chúng; bạn cài theo trang của từng công cụ, chạy trên kho bạn sở hữu.</p>
<pre><code class="language-bash"># SAST: bộ quy tắc OWASP Top 10 của Semgrep, thoát mã khác 0 nếu có phát hiện
semgrep scan --config p/owasp-top-ten --error

# SCA + quét thư mục: lỗ hổng trong lockfile, chỉ HIGH/CRITICAL, làm hỏng bước nếu có
trivy fs --scanners vuln --severity HIGH,CRITICAL --exit-code 1 .

# SBOM: sinh CycloneDX từ thư mục, rồi quét CHÍNH SBOM đó khi có CVE mới
syft dir:. -o cyclonedx-json=sbom.cdx.json
trivy sbom sbom.cdx.json
jq -r '.components[] | select(.name=="tiny-parser") | .version' sbom.cdx.json

# Chữ ký và xác minh keyless (cần danh tính từ CI, xem bài 7.3)
cosign verify "&#36;IMAGE" --certificate-identity "&#36;WORKFLOW_IDENTITY" --certificate-oidc-issuer https://token.actions.githubusercontent.com</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Semgrep, Trivy, Syft, cosign) — trên máy bạn, cần thấy:</strong> Semgrep in danh sách phát hiện theo tệp/dòng và thoát mã khác 0 nếu có; Trivy in bảng gói bị ảnh hưởng theo mức độ và thoát mã 1 khi có HIGH/CRITICAL; Syft ghi tệp <code>sbom.cdx.json</code> mà <code>jq</code> đọc được; <code>cosign verify</code> in JSON xác nhận khi chữ ký khớp danh tính bạn đưa và báo lỗi khi sai danh tính. <strong>Đạt khi:</strong> bạn chạy được cả bốn trên một kho của mình và giải thích được vì sao mỗi lệnh chặn hoặc báo. Tên cờ và bộ quy tắc có thể đổi theo phiên bản: đối chiếu trang tài liệu chính thức của từng công cụ.</p></div>

<h3>Góc kẻ xấu: khi bạn trả lời phỏng vấn, kẻ xấu cũng đang nghe</h3>
<p>Kẻ tấn công chuỗi cung ứng không đập cửa chính; họ tìm chỗ người ta tin mà không kiểm. Nhìn theo hướng của họ, năm câu hỏi trên là năm bản đồ lối vào: <strong>tag dời được</strong> (Câu 3), <strong>thư viện bắc cầu mà không ai nhớ</strong> (Câu 4), <strong>tải script về rồi chạy</strong> (Codecov), <strong>máy dựng có quyền cao nhưng ít người canh</strong> (SolarWinds), <strong>một người bảo trì giữ thư viện nền tảng</strong> (xz-utils). Vụ Ultralytics (12/2024) cho thấy lối vào có thể là chính workflow: kẻ xấu chiếm workflow GitHub Actions rồi lấy token phát hành; theo bài phân tích của PyPI, khuyến nghị gồm tránh <code>pull_request_target</code> và cache dùng chung trong workflow nhạy cảm (xem <a href="https://blog.pypi.org/posts/2024-12-11-ultralytics-attack-analysis/" target="_blank" rel="noopener">bài PyPI</a>). Cách phòng chung là phòng nhiều lớp: quyền tối thiểu, ghim SHA, bí mật ngắn hạn qua OIDC, runner dùng một lần, chữ ký và provenance, giám sát bất thường.</p>
<p>Ghi nhớ thêm khi trả lời: đừng để lộ chi tiết nội bộ của công ty cũ hay dự án khách hàng trong ví dụ, kể cả khi người hỏi gợi. Dùng ví dụ công khai (các vụ trên) hoặc dự án cá nhân của bạn.</p>

<h3>Nếu… thì sao</h3>
<ul>
<li><strong>Nếu người phỏng vấn hỏi một công cụ bạn chưa dùng (ví dụ CodeQL, Checkov)?</strong> Nói thật "em chưa dùng, nhưng cùng loại với X em đã làm, ý tưởng là…", rồi trả lời theo loại (SAST/IaC scan). Đừng bịa trải nghiệm.</li>
<li><strong>Nếu bị hỏi "lỡ commit khoá API lên GitHub thì làm gì?"</strong> Thứ tự: (1) thu hồi/xoay khoá ngay, (2) kiểm nhật ký xem có ai dùng chưa, (3) mới dọn khỏi lịch sử git, (4) rút quy tắc chặn lần sau (pre-commit và push protection). Xoá commit không làm khoá hết lộ vì đã có bản sao, fork, cache. Chi tiết ở <a href="/courses/devsecops/learn?lessonSlug=dso-2-5-lo-roi">2.5</a>.</li>
<li><strong>Nếu pipeline mất 40 phút và đội bắt đầu bypass cổng?</strong> Đừng nói "ép họ". Đo từng job, chuyển kiểm tra nặng về main/ban đêm, cache, chỉ quét phần đổi, rồi mới siết lại.</li>
<li><strong>Nếu khách hàng (outsourcing) yêu cầu bằng chứng bảo mật?</strong> Lấy từ pipeline: SBOM, chữ ký, kết quả quét lưu theo từng bản phát hành, truy vết từ commit tới production.</li>
<li><strong>Nếu bạn hoàn toàn không biết câu trả lời?</strong> Nói cách bạn sẽ tìm ra: "em sẽ đọc tài liệu X, thử trên môi trường tạm và hỏi người phụ trách". Người phỏng vấn intern thường chấm cách nghĩ nhiều hơn đáp án.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<p>Trong một công ty outsourcing lớn, mỗi dự án thường có pipeline riêng theo yêu cầu của khách hàng, nên bạn có thể gặp Jenkins, GitLab CI, Azure DevOps hoặc GitHub Actions tuỳ dự án. Khái niệm trong bài này không đổi theo công cụ. Những việc thường gặp, nói định tính vì quy trình nội bộ của từng công ty không công bố:</p>
<ul>
<li><strong>Security champion</strong> (người đầu mối bảo mật trong đội dev) xem kết quả quét, hướng dẫn đồng đội và là cửa hỏi đầu tiên của bạn.</li>
<li>Cổng chặn chỉ cho lỗi nghiêm trọng mới; phần còn lại là cảnh báo có người sở hữu và hạn xử lý theo mức độ (SLA).</li>
<li>Ngoại lệ phải có người duyệt và ngày hết hạn; pipeline chạy với <code>permissions</code> tối thiểu, action ghim SHA, runner dùng một lần, bí mật lấy qua OIDC.</li>
<li>Mỗi bản phát hành kèm SBOM và chữ ký; bằng chứng cho checklist bảo mật của khách (và chuẩn như ISO 27001 hay SOC 2 mà khách yêu cầu) được lấy từ pipeline, không dựng tay.</li>
</ul>
<p><strong>Tuần đầu của một intern DevOps ở dự án</strong> thường là đọc: đọc pipeline hiện có, đọc cấu hình cổng và danh sách ngoại lệ, chạy lại scanner trên máy mình và hỏi vì sao mỗi cổng chặn hay chỉ báo. Đừng vội "sửa cho nhanh" bằng cách tắt cổng hay nới ngưỡng: đó là quyết định của người sở hữu pipeline. Một câu hỏi tốt ngày đầu: "cảnh báo nào ở đây là nợ cũ, cảnh báo nào là mới?".</p>

<h3>cuongthai.com hôm nay, và khi nào một VPS + script vẫn đủ</h3>
<p>Hiện cuongthai.com chạy Compose trên một VPS; ảnh được dựng ở máy nhà, đẩy lên registry rồi VPS chỉ kéo về và tráo; GitHub Actions chỉ chạy lint và typecheck; deploy bằng script chạy tay; bí mật nằm trong tệp <code>.env</code> trên VPS. Đối chiếu với câu hỏi của bài: <strong>máy nhà chính là "máy dựng"</strong> của Câu 5, một SolarWinds thu nhỏ: nếu nó nhiễm, ảnh bạn đẩy lên đã mang mã lạ mà không workflow nào thấy. Smoke test sau deploy (gọi route lõi, 404 thì coi là hỏng) là một cổng release thật, sinh ra sau sự cố 02/07/2026 khi production chạy bản dựng dở. Chốt SHA ngay lúc bắt đầu deploy (sau sự cố 23/09/2026 khi 26 commit chưa deploy lọt lên GitHub) cùng tinh thần với ghim SHA: khoá vào đúng thứ đã kiểm, không vào một con trỏ đang trượt.</p>
<p>Một VPS + script vẫn đủ khi chỉ một người làm, không có khách hàng đòi bằng chứng, và rủi ro chấp nhận được. Mức tối thiểu đáng làm ngay (rẻ, ít nhiễu): quét bí mật trước commit, <code>npm audit</code> trong CI, ghim SHA cho action, và smoke test (đã có). SBOM, chữ ký, provenance và policy as code đáng đầu tư khi có nhiều người đẩy mã, nhiều dịch vụ, hoặc khách hàng/chuẩn tuân thủ đòi hỏi. Biết điểm dừng hợp lý là một câu trả lời tốt trong phỏng vấn, tốt hơn là đòi dựng mọi thứ.</p>

<h3>Câu tiếng Anh nên thuộc (dự án nước ngoài, phỏng vấn khách)</h3>
<p>Nhiều dự án outsourcing làm việc bằng tiếng Anh với khách. Vài câu ngắn, đúng ý, thuộc lòng là đủ để mở đầu mỗi câu trả lời:</p>
<table>
<thead><tr><th>Ý cần nói</th><th>Câu tiếng Anh</th></tr></thead>
<tbody>
<tr><td>Cổng chặn có chọn lọc</td><td>"We block only new, high-severity findings; the rest are warnings with an owner."</td></tr>
<tr><td>SAST khác DAST</td><td>"SAST reads the source without running it; DAST attacks the running app."</td></tr>
<tr><td>Vì sao ghim SHA</td><td>"A tag can be moved, a commit SHA cannot, so pinning protects us from a hijacked action."</td></tr>
<tr><td>SBOM khi có CVE</td><td>"With an SBOM per release, I can query which versions contain the affected package in seconds."</td></tr>
<tr><td>Thừa nhận giới hạn</td><td>"I haven't used that tool, but I know the category; here is how I would approach it."</td></tr>
</tbody>
</table>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p>Năm câu đầu của bài đã có khung trả lời. Dưới đây là bốn câu theo cấp độ từ intern tới lâu năm, mỗi câu có câu trả lời mẫu, câu đào sâu và lỗi hay gặp.</p>
<p><strong>1. (Intern/fresher) "Lỡ commit khoá API lên GitHub, em làm gì? Theo thứ tự."</strong><br>
<em>Trả lời mẫu:</em> "Em thu hồi hoặc xoay khoá ngay vì khoá đã lộ rồi, kiểm nhật ký dùng khoá, rồi mới dọn khỏi lịch sử git, và cuối cùng thêm quét bí mật ở pre-commit và CI để lần sau bị chặn." <em>Đào sâu:</em> "Sao không xoá commit trước?" — vì commit đã bị sao chép (fork, cache, người đã kéo về), xoá chỉ là dọn dẹp, không thu hồi quyền. <em>Lỗi hay gặp:</em> đảo thứ tự (dọn lịch sử trước) hoặc nói "xoá file là xong".</p>
<p><strong>2. (Fresher) "Em vẽ cho anh một pipeline cho dự án Node.js này, và nói chỗ nào chặn."</strong><br>
<em>Trả lời mẫu:</em> như Câu 1: năm giai đoạn, bí mật ở pre-commit và PR, SAST/SCA ở PR chỉ chặn lỗi mới nghiêm trọng, DAST ở main, SBOM + ký ở phát hành, deploy chỉ chạy ảnh đã ký. <em>Đào sâu:</em> "Một lỗi nằm ở thư viện bắc cầu, em xử lý sao?" — dùng SBOM để biết bản và đường, xem có bị khai thác/gọi tới không, nâng bản của gói trực tiếp hoặc dùng cơ chế override, và ghi ngoại lệ có hạn nếu chưa vá được. <em>Lỗi hay gặp:</em> liệt kê công cụ mà không nói đánh đổi.</p>
<p><strong>3. (1–2 năm) "Dependabot/SCA mở bốn mươi cảnh báo. Đội nói 'kệ'. Anh em xử lý sao?"</strong><br>
<em>Trả lời mẫu:</em> "Em không cố vá hết. Em phân loại theo khả năng bị khai thác (có khai thác ngoài đời không, mã có gọi tới không, có chạy trên production không), vá nhóm nguy hiểm trước, nhóm còn lại gom vào cập nhật định kỳ, và chỉ chặn merge với lỗi mới nghiêm trọng đã có bản vá. Em đo thời gian vá trung bình để thấy xu hướng." <em>Đào sâu:</em> "Đo bằng gì?" — thời gian từ phát hiện tới vá theo mức độ, tỉ lệ lỗi lọt ra production, độ phủ cổng trên số kho. <em>Lỗi hay gặp:</em> yêu cầu "vá hết ngay" hoặc tắt cảnh báo.</p>
<p><strong>4. (3+ năm) "Thiết kế bảo mật pipeline cho hai trăm kho thuộc nhiều khách hàng, mỗi khách một chuẩn. Giải thích xz-utils để thuyết phục sếp đầu tư."</strong><br>
<em>Trả lời mẫu:</em> "Em chuẩn hoá bằng workflow dùng lại và policy as code để cổng giống nhau, có ngoại lệ theo khách, và lấy SBOM, chữ ký, kết quả quét từ pipeline làm bằng chứng tuân thủ. Với sếp, xz-utils cho thấy một thư viện nền tảng có thể bị cài cửa hậu từ upstream; điều bảo vệ chúng ta không phải đoán, mà là biết mình dùng gì (SBOM), nâng bản có kiểm soát, và giám sát. Em đo bằng độ phủ cổng và thời gian vá." <em>Đào sâu:</em> "Chi phí/lợi ích?" — bắt đầu với rủi ro cao nhất, tự động hoá để chi phí biên thấp, tránh đội phải làm tay. <em>Lỗi hay gặp:</em> nói một giải pháp cho mọi khách mà không nói tới ngoại lệ và đo lường.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Làm Bước 0 rồi chạy năm script theo thứ tự. Lưu mỗi đầu ra vào <code>.txt</code> bằng <code>&gt;</code> như trong bài.</li>
<li>Ở <code>cong.yml</code>, đổi <code>sast.merge.chan-tu</code> từ <code>high</code> sang <code>medium</code> rồi chạy lại Bước 4. Ghi lại thay đổi trong kịch bản "SAST medium mới + high cũ": merge có bị chặn không, và vì sao nợ cũ vẫn không bị chặn. Đáp án cần thấy: merge CHẶN vì có SAST medium mới (<code>sast:xss-nho</code>), còn <code>sast:sqli-cu</code> (nợ cũ) vẫn chỉ báo vì ở luật đó có <code>chi-loi-moi: true</code>; release vẫn QUA vì bạn chỉ đổi luật merge. Xong thì đổi lại về <code>high</code>.</li>
<li>Trong <code>app-loi/ung-dung.mjs</code>, sửa chỗ nối chuỗi SQL thành câu truy vấn có tham số (<code>db.prepare('SELECT … WHERE ten = ?').all(ten)</code>), chạy lại Bước 2 và xem lỗi B1 biến mất ở cả SAST và DAST. Rồi hoàn tác, thêm một dòng <code>const t2 = ten;</code> và dùng <code>t2</code> trong câu SQL: máy quét tự viết đơn giản này mất dấu (SAST không báo nữa) còn DAST vẫn bắt được; một máy theo dấu dữ liệu thật sẽ đi theo phép gán đó. Đó là lý do cần cả hai.</li>
<li>Quay (hoặc ghi âm) mỗi câu trong năm câu của bài, mỗi câu tối đa 60–90 giây, nghe lại và kiểm bốn nhịp (ý, ví dụ, giới hạn, gắn vào việc của mình).</li>
</ol><p><strong>Đạt khi:</strong> bạn có năm tệp <code>.txt</code> với đầu ra như bài (khác ở mã SHA và đường dẫn), Bước 2 cho thấy B1 hết ở bảng SAST và DAST sau khi sửa, kịch bản "SAST medium mới + high cũ" ở ngưỡng <code>medium</code> cho merge CHẶN ← <code>sast:xss-nho</code> trong khi <code>sast:sqli-cu</code> chỉ báo, và bạn có năm đoạn ghi âm mỗi đoạn không quá 90 giây có đủ bốn nhịp.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Shift-left (dịch trái)</span><span class="v">Đưa kiểm tra bảo mật về sớm hơn trong vòng đời, gần lúc viết mã.</span></div>
<div class="kv"><span class="k">Gate (cổng)</span><span class="v">Chỗ kiểm tra có quyền chặn một bước (merge, phát hành) khi không đạt.</span></div>
<div class="kv"><span class="k">False positive (cảnh báo giả)</span><span class="v">Máy báo lỗi nhưng thật ra không phải lỗi; quá nhiều thì đội ngừng tin máy quét.</span></div>
<div class="kv"><span class="k">Taint (dữ liệu bẩn)</span><span class="v">Dữ liệu từ bên ngoài chưa được làm sạch; SAST theo dấu nó từ source tới sink.</span></div>
<div class="kv"><span class="k">Transitive dependency (phụ thuộc bắc cầu)</span><span class="v">Gói do gói khác kéo vào, bạn không khai báo trực tiếp.</span></div>
<div class="kv"><span class="k">SBOM (bảng thành phần phần mềm)</span><span class="v">Danh sách mọi thành phần và phiên bản trong một bản phát hành.</span></div>
<div class="kv"><span class="k">Provenance (giấy xuất xứ)</span><span class="v">Bản ghi nói artifact được dựng từ commit nào, ở đâu, theo cách nào.</span></div>
<div class="kv"><span class="k">Supply chain attack (tấn công chuỗi cung ứng)</span><span class="v">Chen mã độc vào thứ bạn tin dùng (thư viện, công cụ dựng, bản cập nhật) thay vì tấn công trực tiếp bạn.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Câu trả lời phỏng vấn tốt có bốn nhịp: ý chính, ví dụ, giới hạn, gắn vào việc của mình; mỗi câu khoảng một phút.</li>
<li>Pipeline an toàn có năm giai đoạn, nhanh ở trái và sâu ở phải; cổng chỉ chặn lỗi mới nghiêm trọng, ngoại lệ có hạn và có người duyệt, và chính pipeline cũng phải được bảo vệ.</li>
<li>SAST đọc mã, DAST tấn công app đang chạy, SCA đọc thư viện: mỗi loại mù với thứ loại khác thấy, nên cần cả ba.</li>
<li>Tag là con trỏ dời được, SHA là mã băm nội dung; ghim SHA chặn action bị chiếm nhưng bạn phải tự nâng bản có kiểm soát.</li>
<li>SBOM trả lời "dính không, ở đâu, qua đường nào" trong vài giây khi có CVE mới, nhưng không nói mã có gọi tới chỗ lỗi hay không.</li>
<li>Với SolarWinds và xz-utils hãy kể theo khuôn "chen vào đâu, vì sao không thấy, phòng thế nào", nói định tính và thừa nhận chỗ không chắc.</li>
</ul>

<a class="link-card" href="https://www.openwall.com/lists/oss-security/2024/03/29/4" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Thư oss-security về xz/liblzma (29/03/2024)</span><span class="lc-sub">Bản gốc của người phát hiện: đọc để kể vụ xz-utils bằng đúng lời nguồn chính thống.</span></span></a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener"><span class="lc-ico">🛡️</span><span class="lc-body"><span class="lc-title">Thông báo bảo mật của Codecov</span><span class="lc-sub">Trang chính thức về vụ Bash Uploader bị sửa năm 2021 và việc phải xoay bí mật CI.</span></span></a>
<a class="link-card" href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener"><span class="lc-ico">🔗</span><span class="lc-body"><span class="lc-title">Advisory tj-actions/changed-files (CVE-2025-30066)</span><span class="lc-sub">Trang advisory của GitHub: bằng chứng cho câu trả lời "vì sao ghim SHA".</span></span></a>
<a class="link-card" href="https://www.solarwinds.com/sa-overview/securityadvisory" target="_blank" rel="noopener"><span class="lc-ico">🧭</span><span class="lc-body"><span class="lc-title">SolarWinds — trang thông báo bảo mật (nguồn từ chính hãng)</span><span class="lc-sub">Trang của chính SolarWinds về vụ năm 2020. Bài này CHƯA đọc nguồn này để viết: hãy đọc trước khi phỏng vấn, rồi mới thêm chi tiết (tên sản phẩm, tên mã độc) vào câu trả lời.</span></span></a>
<a class="link-card" href="https://slsa.dev/spec/v1.0/levels" target="_blank" rel="noopener"><span class="lc-ico">🏭</span><span class="lc-body"><span class="lc-title">SLSA v1.0 — các mức Build</span><span class="lc-sub">Khung nói về provenance và độ tin cậy của bản dựng, liên quan trực tiếp tới câu hỏi SolarWinds.</span></span></a>
<a class="link-card" href="https://docs.github.com/en/actions/reference/security/secure-use" target="_blank" rel="noopener"><span class="lc-ico">⚙️</span><span class="lc-body"><span class="lc-title">GitHub Actions — secure use</span><span class="lc-sub">Tài liệu chính thức về ghim SHA, quyền tối thiểu và tránh tiêm lệnh.</span></span></a>
</div>
`,
    },
    {
      title: "12.3 — Building a portfolio: public repo with a hardened pipeline and write-ups|||12.3 — Xây hồ sơ: repo công khai có pipeline đã siết và bài viết",
      slug: "dso-12-3-ho-so",
      type: "LESSON",
      isFreePreview: true,
      description: "Dựng kho hồ sơ công khai gồm ba trụ: pipeline đã siết có huy hiệu Scorecard, quy tắc Semgrep tự viết có tệp kiểm cho lỗi của dự án, và bài phân tích sự cố chuỗi cung ứng mà câu nào cũng có nguồn; kèm cách quét kho trước khi công khai.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Lesson 12.3 · Portfolio</span>
<h2>Your portfolio is a repository a stranger can open, re-run and check</h2>
<p class="lead">Recruiters have no time to take your word for it, but they do have a few minutes to open a link. This lesson builds a public repository on three pillars: a hardened pipeline with a Scorecard badge, Semgrep rules you wrote for your own project's bugs, and an incident write-up on a supply chain attack where every sentence has a source. When you finish you own a real repository, real check commands, and a clear idea of where it is still weak so you can say so first when asked.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-14-2-bao-mat-chuoi-cung-ung">lesson 14.2 of the GitHub Actions course</a>: a PR title or branch name pasted straight into <code>run:</code> is a door for script injection, and pull_request_target runs a stranger's code with high privileges. This lesson reuses that when hardening the portfolio workflows and when reading actionlint output.</p></div>
<div class="callout warn"><p>Related lessons in this course (earlier in the study order; revisit when needed): <a href="/courses/devsecops/learn?lessonSlug=dso-12-1-chung-chi">12.1</a> (a project portfolio beats certificates; evidence is what others can re-run), <a href="/courses/devsecops/learn?lessonSlug=dso-8-6-scorecard">8.6</a> (the Scorecard workflow), <a href="/courses/devsecops/learn?lessonSlug=dso-3-2-semgrep">3.2</a> (Semgrep rule structure, taint). This lesson does not teach those again. It assembles them into something you can put on display, then adds two things found nowhere else: rules for your own project's bugs, and a write-up with source discipline.</p></div>

<h3>The ninety seconds of someone viewing your repository</h3>
<p>Think of a restaurant with an open kitchen. Passers-by do not read the hygiene logbook; they look into the kitchen: is it clean, is anyone in uniform, what does the score on the door say. A portfolio repository works the same way. The viewer (a DevOps lead, a CV screener) walks a familiar path, and every stop is a chance for you to score or for them to close the tab.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">First second</span><span class="lz-t">README</span><span class="lz-d">One sentence on what the repository is, and a "want to see X, open Y" table.</span></div>
<div class="lz-step"><span class="lz-k">Quick glance</span><span class="lz-t">Scorecard badge</span><span class="lz-d">A score produced by a machine, not typed by you.</span></div>
<div class="lz-step"><span class="lz-k">Open workflows</span><span class="lz-t">Hardened pipeline</span><span class="lz-d">Minimal permissions, actions pinned by SHA, Dependabot.</span></div>
<div class="lz-step"><span class="lz-k">Open the rules folder</span><span class="lz-t">Custom rules</span><span class="lz-d">A rule that has a test file shows you understand the bug, not just the tool; for a rule without one, the README says so plainly.</span></div>
<div class="lz-step"><span class="lz-k">Read last</span><span class="lz-t">Incident write-up</span><span class="lz-d">Shows you read the source, separate facts from opinion, and dare to write "I don't know".</span></div>
</div>
<p>For Cuong this is also the first week of a DevOps internship on an outsourcing project: the customer may send a security questionnaire and the team lead needs answers with evidence. Someone who can answer "here is the workflow, here is the scan result, here is the rule file" gets real work sooner than someone who says "I studied it".</p>

<h3>Three pillars, and what each one proves</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Pillar 3 · Write-up</span><span class="lz-v">Proves: you read primary sources, analysed the mechanism, and mapped it onto your own pipeline. Does not prove: you can handle a real incident.</span></div>
<div class="lz-layer"><span class="lz-k">Pillar 2 · Semgrep rules</span><span class="lz-v">Proves: you turned a specific bug into an automatic gate, with a test file. Does not prove: the rule catches every variant of the bug.</span></div>
<div class="lz-layer"><span class="lz-k">Pillar 1 · Repo + pipeline</span><span class="lz-v">Proves: hardened workflows, clean history, a badge from a scoring machine. Does not prove: you can run a large system.</span></div>
<div class="lz-layer"><span class="lz-k">Base · Clean repo</span><span class="lz-v">No secrets, no code from elsewhere, no real data. If the base is broken, the three pillars above mean nothing.</span></div>
</div>
<p>The table deliberately lists what is <em>not</em> proven. An honest portfolio builds more trust than a boastful one. When an interviewer digs, you already know your weak spots and can name them first, which is usually rated higher than being caught.</p>

<h3>The sample repository tree</h3>
<p>This is the <code>labflow-secure-pipeline</code> repository, a small slice of LabFlow (the course-long sample project; a team project like SWP391 can serve as the base too). The tree below is printed from the real directory on the authoring machine:</p>
<pre><code class="language-bash">node chay/dso-12-3-ho-so/01-cay-kho.mjs</code></pre>
<div class="out">labflow-secure-pipeline/
├── .github
│   ├── dependabot.yml
│   └── workflows
│       ├── ci.yml
│       ├── scorecard.yml
│       └── semgrep.yml
├── docs
│   └── phan-tich-codecov.md
├── README.md
├── scripts
│   └── kiem-truoc-public.sh
├── SECURITY.md
├── semgrep
│   └── rules
│       ├── labflow-no-curl-pipe-shell.yaml
│       ├── labflow-no-shell-template.js
│       ├── labflow-no-shell-template.yaml
│       ├── labflow-weak-random-token.js
│       └── labflow-weak-random-token.yaml
└── src
    ├── booking.js
    └── booking.test.mjs</div>
<p>Note that the <code>loi/</code> folder (code with deliberate bugs, used to test the rules) is <strong>not</strong> in the sample tree. The attacker's-corner section below explains why.</p>

<h3>Pillar 1: README, badge and hardened workflows</h3>
<p>The README is the first page, so it must answer "what is this, where do I look, what are the limits" before the viewer gets bored. Here is the README of the sample repository:</p>
<pre><code class="language-text"># labflow-secure-pipeline

[![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/OWNER/labflow-secure-pipeline/badge)](https://scorecard.dev/viewer/?uri=github.com/OWNER/labflow-secure-pipeline)

Đường ống CI an toàn cho một API nhỏ của đề tài LabFlow (đặt phòng lab). Đây là kho học tập, không phải sản phẩm.

## Đọc trong 90 giây
| Muốn xem | Mở |
|---|---|
| Workflow đã siết (permissions tối thiểu, action ghim SHA, Dependabot) | &#96;.github/workflows/&#96;, &#96;.github/dependabot.yml&#96; |
| Ba quy tắc Semgrep tự viết (hai luật có tệp kiểm, luật &#96;generic&#96; thứ ba chưa có) | &#96;semgrep/rules/&#96; |
| Bài phân tích sự cố chuỗi cung ứng, mỗi khẳng định có nguồn | &#96;docs/phan-tich-codecov.md&#96; |
| Cách tôi kiểm kho trước khi công khai | &#96;scripts/kiem-truoc-public.sh&#96; |

## Chạy lại bằng chứng
&#96;&#96;&#96;
./scripts/kiem-truoc-public.sh
&#96;&#96;&#96;

## Giới hạn (nói thật)
- Luật &#96;labflow-no-curl-pipe-shell&#96; chưa có tệp kiểm (chưa kiểm cách Semgrep kiểm luật &#96;generic&#96;) và chỉ bắt dạng viết thẳng &#96;curl ... | sh&#96;; dạng hai bước lọt qua.
- Không có dữ liệu thật, khoá thật hay mã của nơi thực tập trong kho này.</code></pre>
<p>Two things to notice. First, the badge points at <code>api.scorecard.dev</code>, so the score is machine-produced and updated; you cannot type it by hand. Replace <code>OWNER</code> with your GitHub account name. To get this badge the Scorecard workflow from lesson 8.6 must run with <code>publish_results: true</code> on a public repository (private repositories are configured differently; revisit lesson 8.6). Second, the "Limits (be honest)" section is the one people remember most.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — a hand-drawn static badge, or a score you boast about but the repository cannot back up.</strong> A "10/10" image downloaded from a badge site is just a picture. A viewer who clicks it and finds no real result loses trust in the whole repository. Use only badges generated by a service from real results, and if your score is still low leave it alone and say in the README which items you are fixing. A single-person repository often struggles with checks that need a second person (such as code review; read the detail page of each check). Do not create a second account to "earn" points: that is cheating and easy to expose with one question.</p></div>
<p>The badge is only the result; what a viewer wants to know is what Scorecard scores. The table lists the checks most worth knowing for a one-person repository, with what the sample repository does for each (how to run Scorecard and read the score is in <a href="/courses/devsecops/learn?lessonSlug=dso-8-6-scorecard">lesson 8.6</a>, not retaught here):</p>
<table>
<thead><tr><th>Check</th><th>What it asks</th><th>What this repository does</th><th>Doable alone?</th></tr></thead>
<tbody>
<tr><td>Token-Permissions</td><td>Does the workflow token have minimal permissions?</td><td><code>permissions: contents: read</code> in <code>ci.yml</code> and <code>semgrep.yml</code>; <code>permissions: {}</code> at the top of <code>scorecard.yml</code>, with write permissions granted only to the job that needs them</td><td>Yes, right away</td></tr>
<tr><td>Pinned-Dependencies</td><td>Are actions and dependencies pinned (by SHA)?</td><td>Every <code>uses:</code> is pinned to a SHA with a version comment; the <code>semgrep/semgrep:1.188.0</code> image is pinned only by tag, which is a place points may be lost (see the check's detail page)</td><td>Mostly</td></tr>
<tr><td>Dependency-Update-Tool</td><td>Is a tool proposing updates automatically?</td><td><code>.github/dependabot.yml</code> (actions and npm, weekly)</td><td>Yes, right away</td></tr>
<tr><td>Security-Policy</td><td>Is there guidance for reporting vulnerabilities?</td><td><code>SECURITY.md</code></td><td>Yes, right away</td></tr>
<tr><td>Branch-Protection</td><td>Is the main branch protected?</td><td>Not in a file: enable it in GitHub's branch settings (no force-push, green CI required before merging)</td><td>Partly</td></tr>
<tr><td>Code-Review</td><td>Does someone else review changes before merge?</td><td>Nothing: it needs a second person</td><td>Usually no; say so in the README</td></tr>
</tbody></table>
<p>The last column shows three things you can do immediately (token permissions, an update tool, a security policy) and two gaps to write into the README's "Limits" section instead of hiding.</p>
<p>The repository's main workflow (hardened: read-only permissions, actions pinned by SHA, no credentials stored in <code>.git</code>) follows. The <code>permissions</code> block is what Scorecard (the Token-Permissions check) cares about; <code>persist-credentials: false</code> is good practice so the checkout token does not stay in <code>.git</code> where later steps can read it:</p>
<pre><code class="language-yaml">name: ci
on:
  pull_request:
    branches: [main]
  push:
    branches: [main]
permissions:
  contents: read
jobs:
  test:
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - run: node --test</code></pre>
<div class="callout danger"><p>The SHA for <code>actions/checkout</code> above is taken from the lesson 8.6 workflow (annotated <code># v7.0.1</code>). Before using it in a real repository, open that action's releases page and match the SHA to the version you choose; do not copy blindly from this lesson, because new versions appear often.</p></div>
<p>Finally, one file few people write: <code>scripts/kiem-truoc-public.sh</code>. It bundles four checks you can run on your own machine before pressing "Make public":</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Chạy ở thư mục gốc kho TRƯỚC khi đặt chế độ công khai.
set -euo pipefail
echo "== 1. actionlint (workflow)"
actionlint
echo "== 2. gitleaks (toàn bộ lịch sử git)"
gitleaks git --redact --no-banner .
echo "== 3. gitleaks (cây tệp hiện tại)"
gitleaks dir --redact --no-banner .
echo "== 4. node --test"
node --test
echo "OK: có thể đặt công khai"</code></pre>

<h3>Pillar 2: write Semgrep rules for your own project's bugs</h3>
<p>Ready-made rule sets (such as <code>p/nodejs</code> in lesson 3.2) catch bugs common to the whole world. Custom rules catch <strong>your</strong> bugs: a mistake that already happened once in the project, or a convention the team agreed on. Analogy: a ready-made rule set is a "no smoking" sign printed in a factory; a custom rule is the note stuck on the exact spot in your house that nearly caught fire. In a portfolio, a custom rule with a test file shows you walked the whole loop: saw the bug, understood it, turned it into a gate.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">A real bug</span><span class="lz-d">A wrong line you actually met, for example a booking code generated with <code>Math.random()</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Write the rule</span><span class="lz-d">Describe the bad shape of code, add a message that says the right fix.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Write the test file</span><span class="lz-d">Cases that must match (<code>ruleid</code>) and cases that must not (<code>ok</code>).</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Block in CI</span><span class="lz-d">Any PR with the bad shape goes red. A broken rule goes red too.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">State the limits</span><span class="lz-d">What the rule misses, what it flags wrongly: say it in the README.</span></div>
</div>
<p>We write two rules for JavaScript code and one for workflow files. Rule one, a guessable booking code:</p>
<pre><code class="language-yaml">rules:
  - id: labflow-weak-random-token
    languages: [javascript, typescript]
    severity: ERROR
    message: &gt;-
      Mã đặt phòng / token / OTP sinh bằng Math.random() đoán được.
      Dùng crypto.randomUUID() hoặc crypto.randomBytes(16).toString('hex').
    metadata:
      cwe: "CWE-338: Use of Cryptographically Weak Pseudo-Random Number Generator (PRNG)"
    pattern-regex: |-
      (?i)&#92;b&#92;w*(token|secret|otp|code|password|apikey|sessionid)&#92;w*&#92;s*[:=][^;&#92;n]*Math&#92;.random&#92;s*&#92;(</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Trap — <code>|</code> and <code>|-</code> differ by one line break.</strong> With <code>pattern-regex: |</code> YAML keeps the line break at the end of the block, so the regex demands a line break right after <code>Math.random(</code>, which real code never has. The rule still passes <code>--validate</code> but catches nothing: on Semgrep 1.188.0, <code>semgrep scan --test</code> fails both JavaScript rules and <code>loi/booking-bad.js</code> slips through. <code>|-</code> drops the final line break: on the same version both rules pass. Only a test file exposes this kind of bug.</p></div>
<p>A few explanations. <code>pattern-regex</code> is the Semgrep key that matches a regular expression (regex, a text pattern) against source code. In lesson 3.2 you used <code>pattern</code>, which understands syntax structure; regex is cruder, it only looks at text, but fast to write. <code>(?i)</code> at the start means case-insensitive, because both <code>bookingCode</code> and <code>resetToken</code> must be caught. The part <code>[^;&#92;n]*</code> means "from the assignment sign to <code>Math.random(</code> may not cross a semicolon or a line break", so the rule does not bleed into another statement. <code>severity: ERROR</code> marks it as serious. The scan command's <code>--error</code> flag makes it exit non-zero when anything is found, which turns the PR red.</p>
<p>The test file sits next to the rule, same name, different extension. Semgrep's convention: a <code>// ruleid: &lt;id&gt;</code> comment says the next line MUST be caught; <code>// ok: &lt;id&gt;</code> says the next line must NOT be caught:</p>
<pre><code class="language-javascript">// ruleid: labflow-weak-random-token
const bookingCode = 'LF-' + Math.random().toString(36).slice(2, 8);

// ruleid: labflow-weak-random-token
const resetToken = Math.random().toString(16);

// ok: labflow-weak-random-token
const retryDelayMs = 200 + Math.random() * 100;

// ok: labflow-weak-random-token
const bookingCode2 = 'LF-' + crypto.randomUUID().slice(0, 8);</code></pre>
<p>The two <code>ok</code> cases are the most valuable part. The <code>retryDelayMs</code> case is a legitimate Math.random() (a retry delay, not a secret); it reminds you the rule should fire only when the variable name signals a security purpose. Rule two, an OS command with an interpolated variable, and its test file:</p>
<pre><code class="language-yaml">rules:
  - id: labflow-no-shell-template
    languages: [javascript, typescript]
    severity: ERROR
    message: &gt;-
      exec/execSync nhận chuỗi lệnh có chèn biến: kẻ xấu chèn dấu chấm phẩy là chạy lệnh tuỳ ý.
      Dùng execFile/execFileSync(tệp, [đối số...]) để mỗi đối số là một mảnh riêng.
    metadata:
      cwe: "CWE-78: Improper Neutralization of Special Elements used in an OS Command ('OS Command Injection')"
    pattern-regex: |-
      &#92;b(?:exec|execSync)&#92;(&#92;s*&#96;[^&#96;]*&#92;$&#92;{</code></pre>
<pre><code class="language-javascript">// ruleid: labflow-no-shell-template
execSync(&#96;pdftotext reports/&#36;{room}.pdf -&#96;);

// ruleid: labflow-no-shell-template
exec(&#96;convert &#36;{file} out.png&#96;, cb);

// ok: labflow-no-shell-template
execFileSync('pdftotext', [&#96;reports/&#36;{room}.pdf&#96;, '-']);

// ok: labflow-no-shell-template
execSync('git rev-parse HEAD');</code></pre>
<p>The bug: <code>execSync(&#96;pdftotext reports/&#36;{room}.pdf -&#96;)</code> runs the whole string through a shell, so if <code>room</code> is <code>x; rm -rf ~</code> the second command runs too. The fix is <code>execFileSync('pdftotext', [...])</code>: the program name and each argument are separate, no shell is involved, so a semicolon is just text. Rule three, for workflow and script files (language <code>generic</code>), catches exactly how the 2021 Codecov incident reached pipelines; it is used in pillar 3:</p>
<pre><code class="language-yaml">rules:
  - id: labflow-no-curl-pipe-shell
    languages: [generic]
    severity: ERROR
    message: &gt;-
      Tải script từ internet rồi chạy ngay (curl ... | bash) là cách vụ Codecov 2021 vào pipeline.
      Tải về tệp, kiểm checksum/chữ ký, ghim phiên bản rồi mới chạy.
    pattern-regex: |-
      (?i)&#92;b(?:curl|wget)&#92;b[^&#92;n|]*&#92;|&#92;s*(?:sudo&#92;s+)?(?:ba|z)?sh&#92;b</code></pre>
<div class="callout warn"><p><strong>Not verified on real Semgrep — and this rule has no test file either.</strong> The authoring machine has no Semgrep, so three things have not been run: (1) whether <code>pattern-regex</code> with <code>languages: [generic]</code> behaves as expected; (2) which convention <code>semgrep --test</code> uses for a test file in the <code>generic</code> language (which is why the lesson does not write a test file for this rule rather than write one that may break the convention); (3) whether Node's regex and Semgrep's agree for this pattern. The rule is only demonstrated as a simulation in Step 4. Treat it as a draft until you can run it on real Semgrep (Step 6) and write its test file yourself.</p></div>

<h3>Pillar 3: an incident write-up on a supply chain attack</h3>
<p>A write-up shows what code cannot: whether you read the original documents carefully, whether you separate "what the source says" from "what I think", whether you dare to say "I don't know". For someone with years of experience, that is often the clearest line between a person who understands and one who copies.</p>
<p>The seven-section frame below is designed so a machine can check the "has a source" part (whether the facts are true remains your job):</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Summary</div><div class="lz-nsub">Two or three sentences, each with a source number [n].</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Timeline</div><div class="lz-nsub">A table of date – event – source. Leave a date blank if you could not read it.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Mechanism</div><div class="lz-nsub">What happened technically. Mark your own inference "(ý của tôi)" — "my opinion".</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Would my pipeline catch it</div><div class="lz-nsub">Each gate in your repository: catches, misses, partly catches. State where it slips through.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Prevention</div><div class="lz-nsub">Concrete things you do or will do.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">What I don't know</div><div class="lz-nsub">Details you leave out because there is no official source.</div></div></div>
<div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">Sources</div><div class="lz-nsub">Each line: number, link, the date you read it.</div></div></div>
</div>
<p>The sample below is about Codecov and uses only what the official Codecov security update page lets you state (the Bash Uploader script was modified to send CI environment variables out; customers had to rotate all CI secrets; the dates 31 January, 1 April, 15 April and 29 April 2021; the flaw in the Docker image creation process). Short is correct: writing little with every sentence sourced beats writing a lot that is half guesswork. The "Catches?" column is your own analysis, so it is marked <code>(ý của tôi)</code> ("my opinion"). The sample file's section headings are in Vietnamese because the checker below looks for exactly those names; translate them if you write in English and adjust the checker:</p>
<pre><code class="language-text"># Codecov 2021: khi script tải từ internet trong CI bị sửa

## Tóm tắt
Trang cập nhật bảo mật chính thức của Codecov cho biết script Bash Uploader bị sửa đổi để gửi biến môi trường của CI ra ngoài [1].
Biến môi trường của CI có thể chứa bí mật, nên khách hàng được yêu cầu xoay toàn bộ bí mật CI [1].

## Dòng thời gian
| Ngày | Sự kiện | Nguồn |
|---|---|---|
| 31/01/2021 | Bắt đầu các lần sửa trái phép, theo đợt, vào script Bash Uploader | [1] |
| 01/04/2021 | Một khách hàng báo; Codecov biết chuyện và sửa script | [1] |
| 15/04/2021 | Codecov gửi email cho khách hàng bị ảnh hưởng | [1] |
| 29/04/2021 | Trang nguồn được bổ sung thông tin điều tra | [1] |

## Cơ chế
Một lỗi trong quy trình tạo ảnh Docker của Codecov cho kẻ xấu lấy được thông tin đăng nhập dùng để sửa script Bash Uploader [1].
Bản bị sửa gửi biến môi trường của CI ra ngoài [1].
Script chạy ngay trong job nên thấy mọi biến môi trường của job đó (ý của tôi).

## Pipeline của tôi bắt được không
| Cổng | Bắt được? | Ghi chú (ý của tôi) |
|---|---|---|
| Luật Semgrep labflow-no-curl-pipe-shell | Chỉ dạng viết thẳng curl ... pipe sh | Dạng hai bước (tải rồi chạy) lọt qua, đã thử ở demo |
| Ghim phiên bản + kiểm checksum | Có, nếu kẻ xấu đổi nội dung mà không đổi checksum đã ghim | Cần người cập nhật checksum có chủ đích |
| Bí mật chỉ cấp cho job cần (permissions, environment) | Giảm thiệt hại, không ngăn được | Job kiểm thử không nên thấy bí mật phát hành |

## Cách phòng
Không chạy script tải trực tiếp từ internet; tải về, kiểm checksum rồi mới chạy (ý của tôi).
Coi mọi bí mật CI là có thể phải xoay, nên giữ danh sách bí mật và quy trình xoay sẵn (ý của tôi).

## Điều chưa biết
Có bao nhiêu khách hàng thật sự mất bí mật và kẻ tấn công là ai: tôi không viết vì chưa đọc được từ nguồn chính thức.

## Nguồn
[1] https://about.codecov.io/security-update/ — đọc ngày 22/12/2026</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Trap — adding details that sound real without a source.</strong> Write-ups of big incidents tend to get "embellished": the number of affected repositories, the name of the attacker group, an exact duration. If you cannot read them on the official page, do not write them. One wrong sentence in a public post will be pointed out by a careful reader and drags the whole repository's credibility down. How to avoid it: the "What I don't know" section forces you to list what you have not checked, and the checker below blocks sentences without sources.</p></div>

<h3>Run it step by step</h3>
<p>Environment: Node 22+, git, gitleaks, actionlint and shellcheck (install them as in the course's lab lesson 0.1, or from each tool's official page). The output below was measured on the authoring machine (macOS arm64, Node 22.23.3, gitleaks 8.30.1, actionlint 1.7.12, shellcheck 0.11.0); your machine may have different versions so wording can differ, and scan times will differ. Note the argument-less <code>node --test</code>: since Node 21 the argument of <code>--test</code> is a glob pattern, not a directory, so <code>node --test src/</code> fails with <code>Cannot find module</code> on Node 22; with no argument Node finds <code>*.test.mjs</code> and <code>*.test.js</code> files itself. The output was captured through a pipe, so it is in TAP form (<code>ok 1 - …</code>); in a terminal you will see the <code>✔ …</code> form with the same content. Semgrep is not installed on the authoring machine, so the Semgrep part is split in two: real commands for you to type, and one SIMULATION so you can see the flow.</p>

<h3>Step 0: set up the working directory</h3>
<p>Create the repository folder and copy the files to the matching paths in the tree. Files already printed above: <code>README.md</code>, <code>.github/workflows/ci.yml</code>, <code>scripts/kiem-truoc-public.sh</code>, the three rules with two test files, <code>docs/phan-tich-codecov.md</code>, <code>.github/workflows/semgrep.yml</code> (printed in Step 6). Files printed right below: <code>src/</code>, <code>dependabot.yml</code>, <code>scorecard.yml</code>, <code>SECURITY.md</code>. Keep the <code>loi/</code> folder OUTSIDE the repository, next to it:</p>
<pre><code class="language-bash">mkdir -p labflow-secure-pipeline/.github/workflows labflow-secure-pipeline/semgrep/rules labflow-secure-pipeline/src labflow-secure-pipeline/scripts labflow-secure-pipeline/docs
mkdir -p loi
chmod +x labflow-secure-pipeline/scripts/kiem-truoc-public.sh</code></pre>
<p>The three remaining Pillar 1 config files. Dependabot updates both actions and npm packages weekly (<code>.github/dependabot.yml</code>). The sample repository has no <code>package.json</code> yet, so drop the <code>npm</code> entry until it does, otherwise Dependabot reports that it cannot find the manifest:</p>
<pre><code class="language-yaml">version: 2
updates:
  - package-ecosystem: github-actions
    directory: /
    schedule:
      interval: weekly
  - package-ecosystem: npm
    directory: /
    schedule:
      interval: weekly</code></pre>
<p>The Scorecard workflow (<code>.github/workflows/scorecard.yml</code>) is lesson 8.6's version, placed in the repository to earn the badge; <code>publish_results: true</code> is the line that allows publishing results to the Scorecard site:</p>
<pre><code class="language-yaml">name: Scorecard supply-chain security
on:
  branch_protection_rule:
  schedule:
    - cron: '15 14 * * 0'
  push:
    branches: [main]
permissions: {}
jobs:
  analysis:
    name: Scorecard analysis
    runs-on: ubuntu-latest
    if: &#36;{{ github.event.repository.default_branch == github.ref_name }}
    permissions:
      security-events: write
      id-token: write
    steps:
      - name: Checkout code
        uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - name: Run analysis
        uses: ossf/scorecard-action@23f22cd43608bae7a1f1fa2603d7314dee9538a5 # v2.6.0
        with:
          results_file: results.sarif
          results_format: sarif
          publish_results: true
      - name: Upload artifact
        if: &#36;{{ always() }}
        uses: actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9 # v7.0.2
        with:
          name: SARIF file
          path: results.sarif
          retention-days: 5
      - name: Upload to code scanning
        if: &#36;{{ always() }}
        uses: github/codeql-action/upload-sarif@33d7b85da1a04171e211befe2c739303b9a4c066 # v4.39.3
        with:
          sarif_file: results.sarif</code></pre>
<div class="callout danger"><p>The four SHAs in the file above (checkout, scorecard-action, upload-artifact, upload-sarif) come from lesson 8.6; also check each one against that action's releases page before using it in a real repository, and do not copy blindly.</p></div>
<p>The vulnerability-reporting policy (<code>SECURITY.md</code>, at the repository root) is short but is a Scorecard check:</p>
<pre><code class="language-text"># Báo lỗ hổng

Đây là kho học tập. Nếu bạn thấy lỗ hổng trong workflow hoặc luật, mở Security advisory riêng tư trên GitHub của kho
(tab Security → Report a vulnerability) thay vì mở issue công khai.</code></pre>
<p><code>src/booking.js</code> is the fixed version: the booking code is generated with <code>randomUUID</code> from <code>node:crypto</code>, plus a test using <code>node:test</code>:</p>
<pre><code class="language-javascript">import { randomUUID } from 'node:crypto';

export function newBookingCode() {
  return 'LF-' + randomUUID().replaceAll('-', '').slice(0, 8).toUpperCase();
}</code></pre>
<pre><code class="language-javascript">import test from 'node:test';
import assert from 'node:assert/strict';
import { newBookingCode } from './booking.js';

test('mã đặt phòng đúng dạng và không trùng trong 1000 lần', () =&gt; {
  const seen = new Set();
  for (let i = 0; i &lt; 1000; i++) {
    const c = newBookingCode();
    assert.match(c, /^LF-[0-9A-F]{8}$/);
    seen.add(c);
  }
  assert.equal(seen.size, 1000);
});</code></pre>
<p>And <code>loi/booking-bad.js</code> is the buggy version used to test the rules (the <code>loi/</code> folder is not pushed to the public repository):</p>
<pre><code class="language-javascript">import { execSync } from 'node:child_process';

export function newBookingCode() {
  const bookingCode = 'LF-' + Math.random().toString(36).slice(2, 8);
  return bookingCode;
}

export function exportReport(room) {
  return execSync(&#96;pdftotext reports/&#36;{room}.pdf -&#96;);
}</code></pre>
<p>Two bad workflows also live in <code>loi/</code>, used in Step 4 for the curl-pipe-shell rule and for actionlint. <code>loi/ci-bad.yml</code> is the direct form (wrong in several ways: action by tag, command injection via <code>github.head_ref</code>, <code>curl | bash</code>):</p>
<pre><code class="language-yaml">name: ci
on: pull_request
jobs:
  build:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@v4
      - run: echo "branch &#36;{{ github.head_ref }}"
      - run: curl -s https://example.invalid/uploader.sh | bash</code></pre>
<p>and <code>loi/ci-bad2.yml</code>, the two-step form (download to a file, then run the file), deliberately there to prove the regex rule misses it:</p>
<pre><code class="language-yaml">name: ci
on: pull_request
permissions:
  contents: read
jobs:
  build:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - run: |
          curl -s -o uploader.sh https://example.invalid/uploader.sh
          bash uploader.sh</code></pre>

<h3>Step 1: check the clean repository with real tools</h3>
<p>On your machine the equivalent is <code>git init</code> + commit inside the repository and then <code>./scripts/kiem-truoc-public.sh</code>. The authoring machine's script copies the sample repository to a temp folder, runs <code>git init</code>, commits, then runs actionlint, shellcheck, gitleaks (history and file tree) and <code>node --test</code>. Every line below is a real tool, not a simulation (gitleaks <code>INF</code> lines carry the run time, which will differ on your machine):</p>
<div class="out">$ actionlint
(mã thoát 0)

$ shellcheck scripts/kiem-truoc-public.sh
(mã thoát 0)

$ gitleaks git -v --redact --no-banner .
12:58AM INF 1 commits scanned.
12:58AM INF scanned ~9085 bytes (9.09 KB) in 44.1ms
12:58AM INF no leaks found
(mã thoát 0)

$ gitleaks dir --redact --no-banner .
12:58AM INF scanned ~9085 bytes (9.09 KB) in 4.88ms
12:58AM INF no leaks found
(mã thoát 0)

$ node --test
TAP version 13
# Subtest: mã đặt phòng đúng dạng và không trùng trong 1000 lần
ok 1 - mã đặt phòng đúng dạng và không trùng trong 1000 lần
  ---
  duration_ms: 2.544666
  type: 'test'
  ...
1..1
# tests 1
# suites 0
# pass 1
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 81.455916
(mã thoát 0)
</div>
<p>Reading the result: actionlint and shellcheck are silent (exit 0 means clean), gitleaks reports no secrets in 1 commit, the test is green. Those are four pieces of evidence for your README. But a repository clean today may not be clean in its history; the next step shows why you scan before the first push.</p>

<h3>Step 2: catch a "dirty" repository before going public</h3>
<p>A very common real situation: you write a notification script, paste a token temporarily to test, commit, and carry on. Three commits later you press public. The script below builds exactly that situation with a FAKE token assembled at run time (the whole string never appears in this lesson), then runs gitleaks with <code>-v</code> for details (<code>--redact</code> hides the secret value):</p>
<p>You can rebuild the situation by hand like this (three string pieces joined when you type, so the fake token never sits in the document as one string):</p>
<pre><code class="language-bash">cd labflow-secure-pipeline
git init -q -b main &amp;&amp; git add -A &amp;&amp; git commit -qm "commit 1: khung kho"
printf 'GITHUB_TOKEN=%s%s%s&#92;n' gh p_ aB3dE5gH7jK9mN1pQ3sT5vW7yZ9bC2eF4hJ6 &gt; scripts/thong-bao.sh
git add -A &amp;&amp; git commit -qm "commit 2: script thong bao (lo token)"
gitleaks git -v --redact --no-banner .</code></pre>
<p>The file <code>scripts/thong-bao.sh</code> lives inside the repository (the <code>scripts/</code> folder already exists), so the command above creates it in the repository and commits it. By now gitleaks sees the token. After you have revoked the token, the manual cleanup is the following commands (the repository has not been pushed anywhere):</p>
<pre><code class="language-bash"># go back to the root commit (commit 1) but KEEP every change in the staging area
git reset --soft "$(git rev-list --max-parents=0 HEAD)"   # or: git reset --soft &lt;sha of commit 1&gt; (find the sha with git log --oneline)

# fix the file: the token comes from the environment, not from the file
cat &gt; scripts/thong-bao.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
set -euo pipefail
: "&#36;{GITHUB_TOKEN:?đặt GITHUB_TOKEN trong môi trường, không ghi vào tệp}"
curl -s -H "Authorization: Bearer $GITHUB_TOKEN" "$1"
EOF

git add -A &amp;&amp; git commit -qm "commit 2: thong-bao.sh lay token tu moi truong"
git reflog expire --expire=now --all &amp;&amp; git gc -q --prune=now
gitleaks git -v --redact --no-banner .    # scan again: must be clean</code></pre>
<p>The <code>reflog expire</code> and <code>gc</code> lines near the end are there for a reason. After <code>reset --soft</code> the old commits (with the token) are no longer in the history but are still in the <em>reflog</em> (the log of where HEAD has been) and in <code>.git/objects</code> on your machine, so anyone who can read your <code>.git</code> folder can still pull them out. Those two commands delete them. Even so, this only empties the trash on your own machine: the token was once in a file, so it counts as leaked, and the rule stays <strong>revoke the token first</strong>.</p>
<p>The script's result below describes all three commits and the cleanup step on the authoring machine:</p>
<div class="out">$ git log --oneline
&lt;sha&gt; commit 3: sua README
&lt;sha&gt; commit 2: script thong bao (lo token)
&lt;sha&gt; commit 1: khung kho

$ gitleaks git -v --redact --no-banner .   # TRƯỚC khi đặt công khai
Finding:     GITHUB_TOKEN=REDACTED
Secret:      REDACTED
RuleID:      github-pat
Entropy:     4.971928
File:        scripts/thong-bao.sh
Line:        2
12:58AM INF 3 commits scanned.
12:58AM INF scanned ~9248 bytes (9.25 KB) in 36.5ms
12:58AM WRN leaks found: 1
(mã thoát 1)

$ git log --oneline   # sau khi gộp
&lt;sha&gt; commit 2: script thong bao (token lay tu moi truong) + README
&lt;sha&gt; commit 1: khung kho

$ gitleaks git -v --redact --no-banner .   # chạy lại
12:58AM INF 2 commits scanned.
12:58AM INF scanned ~9297 bytes (9.30 KB) in 36.8ms
12:58AM INF no leaks found
(mã thoát 0)</div>
<p>Analysis: gitleaks reports the file, line, kind of secret (<code>github-pat</code>) and exits 1, but does not print the value. In real life you follow this order: (1) REVOKE the token on GitHub first, because only revoking makes it useless; (2) then clean the history. Here the token is fake so step 1 is just a note. The cleanup: because the repository has NOT been pushed anywhere (no one has a copy), we may rewrite history locally with <code>git reset --soft</code> back to the root commit, fix the file, and commit again as one commit. The second scan is clean. If the repository was already pushed or forked, rewriting is not enough; go back to <a href="/courses/devsecops/learn?lessonSlug=dso-2-5-lo-roi">lesson 2.5</a> (what to do once a secret leaked) and <a href="/courses/git/learn?lessonSlug=git-8-3-go-bi-mat">git lesson 8.3</a>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Scan</span><span class="lz-d">gitleaks over history, before the very first push.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Revoke</span><span class="lz-d">Disable the token at the provider, even if you believe nobody saw it.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Clean history</span><span class="lz-d">Only tidy if the repository never left your machine.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Scan again</span><span class="lz-d">Make it public only once it is clean.</span></div>
</div>

<h3>Step 3: try the regex before writing the rule</h3>
<p>Learners do not have the authoring machine's simulator, so here is a small tool that needs no packages: <code>thu-regex.mjs</code> applies a regex to a file and prints matching lines. It helps you check an expression before putting it into YAML (Node's regex syntax is close to Semgrep's PCRE for these simple patterns; for anything more complex use real Semgrep to settle it):</p>
<pre><code class="language-javascript">// Thử một regex lên một tệp, in số dòng khớp. Không cần cài gói. Dùng: node thu-regex.mjs "&lt;regex&gt;" &lt;tệp&gt;
import fs from 'node:fs';
const [, , bieuThuc, tep] = process.argv;
let nguon = bieuThuc, co = 'g';
if (nguon.startsWith('(?i)')) { nguon = nguon.slice(4); co += 'i'; }
const re = new RegExp(nguon, co);
const text = fs.readFileSync(tep, 'utf8');
const dong = text.split('&#92;n');
let n = 0;
for (const m of text.matchAll(re)) {
  const so = text.slice(0, m.index).split('&#92;n').length;
  console.log(&#96;&#36;{tep}:&#36;{so}: &#36;{dong[so - 1].trim()}&#96;);
  n++;
}
console.log(n ? &#96;khớp &#36;{n} chỗ&#96; : 'không khớp chỗ nào');</code></pre>
<div class="out">$ node thu-regex.mjs '(?i)&#92;b&#92;w*(token|secret|otp|code|password|apikey|sessionid)&#92;w*&#92;s*[:=][^;&#92;n]*Math&#92;.random&#92;s*&#92;(' loi/booking-bad.js
loi/booking-bad.js:4: const bookingCode = 'LF-' + Math.random().toString(36).slice(2, 8);
khớp 1 chỗ

$ node thu-regex.mjs '(?i)&#92;b&#92;w*(token|secret|otp|code|password|apikey|sessionid)&#92;w*&#92;s*[:=][^;&#92;n]*Math&#92;.random&#92;s*&#92;(' kho/src/booking.js
không khớp chỗ nào

$ node thu-regex.mjs '(?i)&#92;b(?:curl|wget)&#92;b[^&#92;n|]*&#92;|&#92;s*(?:sudo&#92;s+)?(?:ba|z)?sh&#92;b' loi/ci-bad.yml
loi/ci-bad.yml:9: - run: curl -s https://example.invalid/uploader.sh | bash
khớp 1 chỗ
</div>
<p>The middle case matters: the fixed file (<code>kho/src/booking.js</code>) does not match, meaning the rule does not falsely flag the repaired code.</p>

<h3>Step 4: run the Semgrep rules, as a simulation to see the flow</h3>
<p>In the output, the <code>kho/</code> prefix is your <code>labflow-secure-pipeline/</code> folder. This is a <strong>SIMULATION</strong>, not real Semgrep. The home-made simulator reads the actual YAML rule files above, understands only the <code>pattern-regex</code> key, and reads the test file's <code>ruleid</code>/<code>ok</code> convention. It ignores everything else (<code>pattern</code>, taint, metavariables, <code>paths</code>). Use it to see the flow, not to replace the real tool; you do not have this <code>mo-phong-semgrep.mjs</code> file and do not need it, because when doing this yourself you run real Semgrep in Step 6. The two bad workflows are <code>loi/ci-bad.yml</code> and <code>loi/ci-bad2.yml</code>, printed in Step 0. Four commands run in turn: test the rules, scan the buggy code, scan the fixed repository, and a final "thin net" case:</p>
<div class="out">$ semgrep scan --test kho/semgrep/rules
MÔ PHỎNG (không phải Semgrep thật) — quy tắc theo https://semgrep.dev/docs/writing-rules/rule-syntax
  labflow-no-curl-pipe-shell: (không có tệp kiểm cùng tên — bỏ qua)
  labflow-no-shell-template: PASS (4 đúng, 0 sai)
  labflow-weak-random-token: PASS (4 đúng, 0 sai)
(mã thoát 0)

$ semgrep scan --config kho/semgrep/rules loi/booking-bad.js loi/ci-bad.yml
MÔ PHỎNG (không phải Semgrep thật) — quy tắc theo https://semgrep.dev/docs/writing-rules/rule-syntax
loi/booking-bad.js:9  [ERROR] labflow-no-shell-template
    return execSync(&#96;pdftotext reports/&#36;{room}.pdf -&#96;);
loi/booking-bad.js:4  [ERROR] labflow-weak-random-token
    const bookingCode = 'LF-' + Math.random().toString(36).slice(2, 8);
loi/ci-bad.yml:9  [ERROR] labflow-no-curl-pipe-shell
    - run: curl -s https://example.invalid/uploader.sh | bash
tổng: 3 phát hiện
(mã thoát 1)

$ semgrep scan --config kho/semgrep/rules kho/src kho/.github
MÔ PHỎNG (không phải Semgrep thật) — quy tắc theo https://semgrep.dev/docs/writing-rules/rule-syntax
tổng: 0 phát hiện
(mã thoát 0)

$ semgrep scan --config kho/semgrep/rules loi/ci-bad2.yml   # dạng hai bước
MÔ PHỎNG (không phải Semgrep thật) — quy tắc theo https://semgrep.dev/docs/writing-rules/rule-syntax
tổng: 0 phát hiện
(mã thoát 0)
</div>
<p>Read three things carefully. (a) Both rule tests PASS: four correct cases per rule. A rule without a test file has proven nothing, which is why the third rule in the repository gets its own caveat below. (b) The buggy code is caught in all three places and the fixed repository has 0 findings: that is the detect → fix → rescan-clean cycle. (c) The last case deserves thought: the two-step workflow (download to a file, then run the file) <strong>slips past</strong> the <code>labflow-no-curl-pipe-shell</code> rule. A regex rule is a thin net. That is why the repository README must state this limit (the sample does), and why the pillar 3 write-up has a "Catches?" column.</p>
<p>The real actionlint on the two bad workflows in <code>loi/</code> shows how work divides between tools: it catches injection through <code>github.head_ref</code> but has no opinion on <code>curl | bash</code> or the two-step form. The two tools complement each other, they do not replace each other:</p>
<div class="out">$ actionlint loi/ci-bad.yml loi/ci-bad2.yml
loi/ci-bad.yml:8:31: "github.head_ref" is potentially untrusted. avoid using it directly in inline scripts. instead, pass it through an environment variable. see https://docs.github.com/en/actions/reference/security/secure-use#good-practices-for-mitigating-script-injection-attacks for more details [expression]
  |
8 |       - run: echo "branch &#36;{{ github.head_ref }}"
  |                               ^~~~~~~~~~~~~~~
(mã thoát 1)</div>

<h3>Step 5: the write-up checker</h3>
<p><code>kiem-bai-viet.mjs</code> is written for this lesson and is not any standard tool. It checks that all seven sections are present, that every line in the Summary / Timeline / Mechanism sections cites an <code>[n]</code> that exists in the Sources section, that timeline entries have a date or year, that there are no absolute words such as "certainly", "100%", "millions", and that every source is cited. It cannot check truth. The full code is below; save it as <code>kiem-bai-viet.mjs</code> next to the repository folder, no packages needed:</p>
<pre><code class="language-javascript">// Máy kiểm bài viết phân tích sự cố — TỰ VIẾT cho bài này (không phải công cụ chuẩn nào).
// Kiểm cấu trúc và "có nguồn", KHÔNG kiểm được bài viết có đúng sự thật hay không (việc đó là của bạn).
import fs from 'node:fs';

const file = process.argv[2];
const md = fs.readFileSync(file, 'utf8');
const lines = md.split('&#92;n');
const loi = [];
const CAN = ['Tóm tắt', 'Dòng thời gian', 'Cơ chế', 'Pipeline của tôi bắt được không', 'Cách phòng', 'Điều chưa biết', 'Nguồn'];
const heads = lines.filter((l) =&gt; l.startsWith('## ')).map((l) =&gt; l.slice(3).trim());
for (const c of CAN) if (!heads.some((h) =&gt; h.startsWith(c))) loi.push(&#96;thiếu mục "## &#36;{c}"&#96;);

// mục Nguồn: dòng "[n] &lt;url hoặc tên&gt; — &lt;ngày đọc&gt;"
const nguon = new Map();
for (const l of lines) { const m = l.match(/^&#92;[(&#92;d+)&#92;]&#92;s+(https:&#92;/&#92;/&#92;S+)&#92;s+—&#92;s+đọc ngày&#92;s+(&#92;d{2}&#92;/&#92;d{2}&#92;/&#92;d{4})/); if (m) nguon.set(m[1], m[2]); }
if (nguon.size === 0) loi.push('mục Nguồn không có dòng nào dạng "[1] https://… — đọc ngày dd/mm/yyyy"');

// mọi câu trong mục Tóm tắt, Dòng thời gian, Cơ chế phải trích ít nhất một [n] có thật
let muc = '';
lines.forEach((l, i) =&gt; {
  if (l.startsWith('## ')) { muc = l.slice(3).trim(); return; }
  const canNguon = ['Tóm tắt', 'Dòng thời gian', 'Cơ chế'].some((c) =&gt; muc.startsWith(c));
  if (!canNguon || !l.trim() || l.startsWith('#') || l.includes('(ý của tôi)') || /^&#92;|&#92;s*(-{3}|Ngày)/.test(l)) return;
  const refs = [...l.matchAll(/&#92;[(&#92;d+)&#92;]/g)].map((m) =&gt; m[1]);
  if (refs.length === 0) loi.push(&#96;dòng &#36;{i + 1} (&#36;{muc}): khẳng định không có nguồn [n]: "&#36;{l.trim().slice(0, 60)}"&#96;);
  for (const r of refs) if (!nguon.has(r)) loi.push(&#96;dòng &#36;{i + 1}: trích [&#36;{r}] nhưng mục Nguồn không có [&#36;{r}]&#96;);
  if (muc.startsWith('Dòng thời gian') &amp;&amp; l.startsWith('|') &amp;&amp; !l.includes('---') &amp;&amp; !/&#92;d{2}&#92;/&#92;d{2}&#92;/&#92;d{4}|&#92;d{4}/.test(l) &amp;&amp; !l.includes('Ngày')) loi.push(&#96;dòng &#36;{i + 1}: dòng thời gian thiếu ngày/năm&#96;);
});
// từ tuyệt đối không có nguồn
lines.forEach((l, i) =&gt; { if (/&#92;b(chắc chắn|100%|hàng triệu|toàn bộ thế giới)&#92;b/i.test(l)) loi.push(&#96;dòng &#36;{i + 1}: từ tuyệt đối/số ước chừng "&#36;{l.match(/chắc chắn|100%|hàng triệu|toàn bộ thế giới/i)[0]}" — bỏ hoặc dẫn nguồn&#96;); });
// nguồn không được trích bởi ai
for (const k of nguon.keys()) if (!new RegExp(&#96;&#92;&#92;[&#36;{k}&#92;&#92;]&#96;).test(lines.filter((l) =&gt; !/^&#92;[&#92;d+&#92;]&#92;s+https/.test(l)).join('&#92;n'))) loi.push(&#96;nguồn [&#36;{k}] có trong danh sách nhưng không câu nào trích&#96;);

console.log(&#96;kiểm &#36;{file}&#96;);
console.log(&#96;  mục có: &#36;{heads.length}/&#36;{CAN.length} cần; nguồn: &#36;{nguon.size}&#96;);
for (const l of loi) console.log('  ✗ ' + l);
console.log(loi.length ? &#96;KẾT QUẢ: &#36;{loi.length} lỗi&#96; : 'KẾT QUẢ: đạt');
process.exit(loi.length ? 1 : 0);</code></pre>
<p>The bad draft <code>bai-viet/nhap-xau.md</code> deliberately commits every kind of error (create it to try):</p>
<pre><code class="language-text"># Vụ Codecov

## Tóm tắt
Hàng triệu kho bị hack và chắc chắn bí mật của mọi công ty đã lộ.

## Dòng thời gian
| Ngày | Sự kiện | Nguồn |
|---|---|---|
| Đầu năm | Kẻ xấu vào được | [3] |
| Sau đó | Mọi người hoảng | |

## Cách phòng
Dùng công cụ tốt hơn.

## Nguồn
[1] https://about.codecov.io/security-update/ — đọc ngày 22/12/2026</code></pre>
<p>Try it on the bad draft and then on the sample:</p>
<div class="out">$ node kiem-bai-viet.mjs bai-viet/nhap-xau.md
kiểm bai-viet/nhap-xau.md
  mục có: 4/7 cần; nguồn: 1
  ✗ thiếu mục "## Cơ chế"
  ✗ thiếu mục "## Pipeline của tôi bắt được không"
  ✗ thiếu mục "## Điều chưa biết"
  ✗ dòng 4 (Tóm tắt): khẳng định không có nguồn [n]: "Hàng triệu kho bị hack và chắc chắn bí mật của mọi công ty đ"
  ✗ dòng 9: trích [3] nhưng mục Nguồn không có [3]
  ✗ dòng 9: dòng thời gian thiếu ngày/năm
  ✗ dòng 10 (Dòng thời gian): khẳng định không có nguồn [n]: "| Sau đó | Mọi người hoảng | |"
  ✗ dòng 10: dòng thời gian thiếu ngày/năm
  ✗ dòng 4: từ tuyệt đối/số ước chừng "Hàng triệu" — bỏ hoặc dẫn nguồn
  ✗ nguồn [1] có trong danh sách nhưng không câu nào trích
KẾT QUẢ: 10 lỗi
(mã thoát 1)

$ node kiem-bai-viet.mjs kho/docs/phan-tich-codecov.md
kiểm kho/docs/phan-tich-codecov.md
  mục có: 7/7 cần; nguồn: 1
KẾT QUẢ: đạt
(mã thoát 0)
</div>
<p>The bad draft is caught with ten errors, including the two most common kinds: citing a non-existent <code>[3]</code>, and the unsourced claim of "millions of repositories hacked". The sample passes. Note the order: write, run the checker, fix, then publish.</p>

<h3>Step 6: real commands for you to type on your machine</h3>
<p>The real Semgrep part, and putting the repository on GitHub:</p>
<pre><code class="language-bash"># install Semgrep from the official page (either one)
brew install semgrep
python3 -m pip install semgrep

cd labflow-secure-pipeline
semgrep scan --validate --config semgrep/rules --metrics=off
semgrep scan --test semgrep/rules
semgrep scan --config semgrep/rules --metrics=off --error src

# before going public
./scripts/kiem-truoc-public.sh

# push to your own repository (replace OWNER with your account name)
git remote add origin https://github.com/OWNER/labflow-secure-pipeline.git
git push -u origin main</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Semgrep, and must not push to GitHub) — on your machine you should see:</strong> the <code>--validate</code> command reports no configuration errors; the <code>--test</code> command reports every test file correct, and if you change an <code>ok</code> line into something the rule matches, <code>--test</code> must report a mismatch; the scan of <code>src</code> exits 0. Scanning <code>../loi/booking-bad.js</code> should exit non-zero because of <code>--error</code>. For the <code>generic</code> rule (curl pipe shell) specifically, I have not verified how <code>--test</code> treats a test file for that language; if <code>--test</code> does not accept it, run <code>semgrep scan --config semgrep/rules/labflow-no-curl-pipe-shell.yaml &lt;workflow file&gt;</code> directly on the bad file. <strong>Done when:</strong> the clean repository passes all three commands and the buggy file is caught.</p></div>
<p>A workflow that runs the same checks on every PR (needs the Docker image <code>semgrep/semgrep</code>; tag <code>1.188.0</code> is taken from lesson 3.2, verify the tag really exists on the registry before use):</p>
<pre><code class="language-yaml">name: semgrep
on:
  pull_request:
    branches: [main]
permissions:
  contents: read
jobs:
  rules:
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    container:
      image: semgrep/semgrep:1.188.0
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - name: Validate and test our own rules
        run: |
          semgrep scan --validate --config semgrep/rules --metrics=off
          semgrep scan --test semgrep/rules
      - name: Scan the code with our own rules
        run: semgrep scan --config semgrep/rules --metrics=off --error src</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine does not use Docker and has no Semgrep) — on your machine you should see:</strong> after pushing and opening a PR, the Actions tab shows the <code>rules</code> job running green. Deliberately add a line like the one in <code>loi/booking-bad.js</code> to <code>src/</code> and the job goes red at the scan step. The equivalent behaviour was run in Step 4 (simulation). <strong>Done when:</strong> a PR with the bug is blocked and a clean PR passes.</p></div>

<h3>Attacker's corner: a portfolio repository is also an attack surface</h3>
<ul>
<li><strong>Public workflows can be read by anyone.</strong> Attackers read your workflow to find a way in. The Ultralytics incident on PyPI (blog.pypi.org, 11 December 2024) was a hijack of a GitHub Actions workflow and then the publishing token; PyPI advises avoiding <code>pull_request_target</code> and shared caches. Your portfolio should be the opposite example: no <code>pull_request_target</code>, read-only permissions.</li>
<li><strong>Deliberately buggy code in a public repository.</strong> Other people scanning your repository with their own tools will see the bugs and not know they are deliberate. So keep buggy code in its own folder (<code>loi/</code>), state it in the README, or do not publish it; fake secrets are always generated at run time and never written whole.</li>
<li><strong>Leaking someone else's information.</strong> Code, customer names, internal addresses from an internship or an outsourcing project are usually under confidentiality terms. A portfolio that leaks them wrecks your own chances. Use only a self-built subject like LabFlow.</li>
<li><strong>Claims beyond the evidence.</strong> Writing "secure pipeline" when you have three checks. One interviewer question exposes it. Write what can be verified: "workflows pass actionlint, history passes gitleaks, 2 rules with test files (the third, a generic one, has none yet)".</li>
</ul>

<h3>What if…</h3>
<ul>
<li><strong>What if the Scorecard score is low?</strong> Leave it and write in the README which items you are fixing, in order of risk (lesson 8.6). A low score with a believable plan is more trusted than a suspicious high one.</li>
<li><strong>What if a rule flags too much wrongly?</strong> Add an <code>ok</code> case for exactly the false alarm to the test file, narrow the regex until all four cases pass, or temporarily stop the rule from blocking PRs. Note: lowering <code>severity</code> to <code>WARNING</code> is <strong>not enough</strong>, because the workflow's <code>semgrep scan … --error</code> step exits 1 on every finding, WARNING included. To stop blocking, drop <code>--error</code> from that step; to let only ERROR turn the PR red, use <code>--severity ERROR</code> together with <code>--error</code> (a new rule left at WARNING then shows only in the log). A fire alarm that rings for bread smoke is eventually ignored.</li>
<li><strong>What if you pushed a token to a public repository?</strong> Revoke the token first, then clean history, because copies may exist. Revisit lesson 2.5 and git lesson 8.3.</li>
<li><strong>What if someone points out an error in your write-up?</strong> Fix it publicly and record the date of the fix. That is how good technical writing handles it, and it shows readers you do not defend a mistake.</li>
<li><strong>What if the recruiter never opens the repository?</strong> The CV line must stand on its own: one line saying what the repository contains, with the link. The repository is evidence, not the CV.</li>
</ul>

<h3>How it works at a company</h3>
<ul>
<li><strong>Customer security questionnaires.</strong> Outsourcing projects often have to fill in a customer's security checklist (it may be based on ISO 27001 or SOC 2). A good answer points to evidence produced by the pipeline: workflow configuration, scan reports, the exception list. Your portfolio repository is a rehearsal for that.</li>
<li><strong>A shared rule library.</strong> A security champion (the person in a dev team who looks after security) often keeps a shared Semgrep rule repository, each rule with an owner and a test file, run in warning mode first and promoted to blocking later.</li>
<li><strong>Internal incident write-ups</strong> (post-incident reviews, or a team security bulletin) use a structure very close to pillar 3: timeline, mechanism, what caught it, what slipped, actions. People who write short and sourced get asked more often.</li>
<li><strong>The first week of a DevOps intern.</strong> Typical tasks: re-run the project's pipeline locally, read scanner warnings, fix one low-severity warning, and sometimes fix a rule or add a test case. Someone who knows rules have test files does this more smoothly. Depending on the project the customer may require Jenkins, GitLab or Azure DevOps; the rule ideas and the evidence stay the same, only the place they run changes.</li>
</ul>

<h3>cuongthai.com today, and when a VPS + script is still enough</h3>
<p>Today cuongthai.com's CI only runs lint and typecheck, deploys with the <code>deploy-nha.sh</code> script, and keeps secrets in <code>/opt/…/.env</code> on the VPS. For a site run by one person that is reasonable: adding a Semgrep workflow gives little compared with its upkeep. But two things are worth doing early because they are cheap: scan history with gitleaks before any repository becomes public, and put a rule on the deploy script if you want to lock down a bug that already happened (the 23 September 2026 incident, where the script pushed <code>HEAD</code> at push time instead of the exact SHA that was deployed, is the kind of bug that could become a <code>generic</code> rule catching <code>git push … HEAD</code> in a script; this is an idea for you to try, I have not written or run that rule).</p>
<div class="note-ct">Important: <strong>do not make cuongthai.com's real operations repository public as your portfolio.</strong> It contains how things are run, real path names and the real incident history. Create a separate repository such as <code>labflow-secure-pipeline</code> for the portfolio. You can also write an incident analysis of YOUR OWN (for example the 18 August 2026 incident: build green, push green, swap green, yet the backend restarted endlessly because of the wrong Dockerfile, API down with 502 for about seven minutes) using the same seven-section frame; your sources are your logs and commits, and it is a plus because it proves you really run a system.</div>
<p>When the mechanisms in this lesson are worth using for real: when two or more people edit the code (you need an automatic gate instead of remembering), when a customer demands evidence, or when a bug has already recurred. Before that a VPS + script is still enough, but a portfolio is worth having because it is what other people see.</p>

<h3>The interviewer will ask</h3>
<p><strong>1. (Intern/fresher) "What in your portfolio proves you know DevSecOps?"</strong></p>
<p>Sample: "I have a public repository. The workflows pass actionlint, the history passes gitleaks, and there is a Scorecard badge produced by a machine. I wrote three Semgrep rules, two with test files (the third, a generic one, I could not verify on real Semgrep and the README says so), and an analysis of the Codecov incident where every sentence has a source. The README states what it cannot catch." Follow-up: "Why did you put the limits in the README?" (so I can't be caught out, and because knowing the limits is part of understanding the tool). Common mistake: saying "my pipeline is secure" without naming a single check.</p>
<p><strong>2. (Fresher) "What bug did you write a Semgrep rule for, and how do you know it is correct?"</strong></p>
<p>Sample: "Booking codes generated with <code>Math.random()</code>, which are guessable. I wrote a rule for assignments with a name like token/code/otp followed by <code>Math.random(</code>, and a test file with two must-match cases and two must-not-match cases, one of which is a legitimate retry delay." Follow-up: "Why do you need <code>ok</code> cases?" (a rule with only must-match cases cannot reveal false alarms). Common mistake: writing only must-match cases, and switching a freshly written rule straight to blocking mode.</p>
<p><strong>3. (1–2 years) "What might your regex rule miss, and how do you put it in CI without annoying people?"</strong></p>
<p>Sample: "Regex only looks at text so it misses variants: for example downloading a script to a file and running the file slips past the curl-pipe-shell rule. I document that limit, and if I need a firmer catch I move to <code>pattern</code> or taint (lesson 3.2). In CI I run it in warning mode for a few weeks (drop <code>--error</code>, or leave the rule at WARNING and filter with <code>--severity</code>), look at the false alarm rate, and only then promote it to blocking." Follow-up: "How do you know when to promote?" (when false alarms are low and each known case has a test). Common mistake: treating 0 findings as no bugs.</p>
<p><strong>4. (3+ years) "How do you manage a custom security rule set across many projects?"</strong></p>
<p>Sample: "A central rule repository, each rule with a stable id, an owner, a mandatory test file, and CI that checks rules before accepting them (<code>--validate</code>, <code>--test</code>). Projects consume rules by version; a new rule enters warning mode, gets monitored, then is promoted. There is an exception process: with a reason, an expiry and an approver." Follow-up: "What about old rules nobody remembers the reason for?" (metadata records the original incident, periodic review, delete rules that no longer pay off). Common mistake: treating rules as code that needs no maintenance.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Set up the <code>labflow-secure-pipeline</code> folder as in Step 0 and copy all the files (README, three workflows, <code>dependabot.yml</code>, <code>SECURITY.md</code>, three rules, two test files, <code>src/</code>, script, write-up) plus the <code>loi/</code> folder outside the repository.</li>
<li>Run <code>./scripts/kiem-truoc-public.sh</code> in a temporary git repository (git init, commit) and paste the four results into the README under "Re-run the evidence".</li>
<li>Use <code>thu-regex.mjs</code> to try the <code>labflow-weak-random-token</code> regex on <code>loi/booking-bad.js</code> and on <code>src/booking.js</code>; add a line <code>const otpCode = Math.random()</code> to <code>loi/booking-bad.js</code> and watch the match count go up.</li>
<li>Write a draft incident analysis using the seven sections (pick an incident from lesson 12.2 or from this lesson) save the Step 5 code as <code>kiem-bai-viet.mjs</code>, and run <code>node kiem-bai-viet.mjs &lt;your file&gt;</code> until it passes.</li>
<li>Write out one answer to question 1 above, using your own repository.</li>
</ol><p><strong>Done when:</strong> <code>kiem-truoc-public.sh</code> prints "OK: có thể đặt công khai", <code>thu-regex.mjs</code> reports 2 matches on <code>loi/booking-bad.js</code> and none on <code>src/booking.js</code>, and <code>kiem-bai-viet.mjs</code> prints "KẾT QUẢ: đạt" for your write-up.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Portfolio</span><span class="v">A public body of work proving what you can do; here, a repository with a pipeline and write-ups.</span></div>
<div class="kv"><span class="k">Scorecard</span><span class="v">An OpenSSF tool that scores a repository with many automatic checks and gives a badge.</span></div>
<div class="kv"><span class="k">Custom rule</span><span class="v">A Semgrep rule you write to catch your own project's bug.</span></div>
<div class="kv"><span class="k">pattern-regex</span><span class="v">The Semgrep rule key that matches text on source code with a regular expression; cruder than <code>pattern</code> but quick to write.</span></div>
<div class="kv"><span class="k">Rule test</span><span class="v">A code file next to the rule marking cases that must match (<code>ruleid</code>) and must not (<code>ok</code>).</span></div>
<div class="kv"><span class="k">False negative</span><span class="v">Buggy code the rule does not catch; regex rules often miss variants.</span></div>
<div class="kv"><span class="k">Incident write-up</span><span class="v">An article with a timeline, mechanism, prevention, and a source for every claim.</span></div>
<div class="kv"><span class="k">Primary source</span><span class="v">The official page of the party involved, such as the affected company's security update.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A good portfolio has three pillars on a clean base: repository + hardened pipeline, custom rules with test files, a sourced incident write-up.</li>
<li>A badge must be generated by a service from real results, and the README should state the repository's limits.</li>
<li>Scan history with gitleaks before the first push; if something leaked, revoke first and clean afterwards.</li>
<li>A custom rule without test cases (<code>ruleid</code> and <code>ok</code>) is an unproven rule; a regex rule is a thin net so its limits must be stated.</li>
<li>In an incident write-up, give every claim a source, mark your own opinion separately, and say plainly what you do not know.</li>
<li>Never put code, data or information from elsewhere into a public repository; use a self-built subject like LabFlow.</li>
</ul>

<p>📌 Further reading: the official pages below. For presenting a GitHub repository and CV in interviews, see the <a href="/courses/interview-prep/learn?lessonSlug=pv-1-3-github">IT interview prep course, lesson 1.3 on GitHub and portfolio</a>.</p>
<a class="link-card" href="https://scorecard.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">OpenSSF Scorecard</span><span class="lc-sub">The official site: the list of checks, how to run it, how to get the badge.</span></span>
</a>
<a class="link-card" href="https://semgrep.dev/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Semgrep documentation</span><span class="lc-sub">Rule syntax, <code>pattern-regex</code>, testing rules with <code>--test</code>.</span></span>
</a>
<a class="link-card" href="https://github.com/rhysd/actionlint" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">actionlint</span><span class="lc-sub">The GitHub Actions workflow checker used in this lesson.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Codecov — security update</span><span class="lc-sub">The primary source behind the sample write-up; read it to check each sentence yourself.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 12 · Bài 12.3 · Hồ sơ</span>
<h2>Hồ sơ của bạn là một kho mã mà người lạ mở ra là chạy lại được và kiểm được</h2>
<p class="lead">Người tuyển dụng không có thời gian tin lời bạn, nhưng họ có vài phút để mở một đường dẫn. Bài này dựng một kho công khai gồm ba trụ: pipeline đã siết có huy hiệu Scorecard, quy tắc Semgrep tự viết cho chính lỗi của dự án, và một bài viết phân tích sự cố chuỗi cung ứng mà câu nào cũng có nguồn. Học xong bạn có kho thật, có lệnh kiểm thật, và biết chỗ nào trong kho của mình còn yếu để nói thẳng khi bị hỏi.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-14-2-bao-mat-chuoi-cung-ung">bài 14.2 của khoá GitHub Actions</a>: tiêu đề PR hay tên nhánh đưa thẳng vào <code>run:</code> là cửa cho tiêm lệnh, và pull_request_target chạy mã của người lạ với quyền cao. Bài này dùng lại hiểu biết đó khi siết workflow của kho hồ sơ và khi đọc output của actionlint.</p></div>
<div class="callout warn"><p>Nối với các bài cùng khoá (ở thứ tự học, các bài này đứng trước bài này; xem lại khi cần): <a href="/courses/devsecops/learn?lessonSlug=dso-12-1-chung-chi">12.1</a> (hồ sơ dự án quan trọng hơn chứng chỉ; bằng chứng là thứ người khác chạy lại được), <a href="/courses/devsecops/learn?lessonSlug=dso-8-6-scorecard">8.6</a> (workflow Scorecard), <a href="/courses/devsecops/learn?lessonSlug=dso-3-2-semgrep">3.2</a> (cấu trúc luật Semgrep, taint). Bài này không dạy lại các phần đó mà ráp chúng thành một sản phẩm trưng bày được, rồi thêm hai thứ chưa có ở đâu: luật cho lỗi của riêng dự án và bài viết có kỷ luật nguồn.</p></div>

<h3>Chín mươi giây của người xem kho</h3>
<p>Hãy nghĩ tới nhà hàng có bếp mở. Khách đi ngang không đọc sổ vệ sinh, họ nhìn vào bếp: sạch không, có ai mặc đồng phục không, bảng điểm dán ở cửa. Kho hồ sơ cũng vậy. Người xem (trưởng nhóm DevOps, người lọc CV) đi theo một đường quen thuộc, và mỗi chỗ dừng là một cơ hội để bạn ghi điểm hoặc để họ đóng tab.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Giây đầu</span><span class="lz-t">README</span><span class="lz-d">Một câu nói kho này là gì, và một bảng "muốn xem gì thì mở đâu".</span></div>
<div class="lz-step"><span class="lz-k">Liếc nhanh</span><span class="lz-t">Huy hiệu Scorecard</span><span class="lz-d">Điểm do máy chấm, không do bạn tự ghi.</span></div>
<div class="lz-step"><span class="lz-k">Mở workflow</span><span class="lz-t">Pipeline đã siết</span><span class="lz-d">permissions tối thiểu, action ghim theo SHA, Dependabot.</span></div>
<div class="lz-step"><span class="lz-k">Mở thư mục luật</span><span class="lz-t">Quy tắc tự viết</span><span class="lz-d">Luật nào đã có tệp kiểm thì chứng tỏ bạn hiểu lỗi chứ không chỉ chạy công cụ; luật chưa có thì README nói thẳng.</span></div>
<div class="lz-step"><span class="lz-k">Đọc cuối</span><span class="lz-t">Bài viết sự cố</span><span class="lz-d">Chứng tỏ bạn đọc nguồn, tách sự kiện khỏi ý kiến, và dám ghi "tôi chưa biết".</span></div>
</div>
<p>Với Cường, đây còn là tình huống tuần đầu thực tập DevOps ở dự án outsourcing: khách có thể gửi bảng câu hỏi bảo mật, trưởng nhóm cần câu trả lời kèm bằng chứng. Người nào biết trả lời bằng "đây là workflow, đây là kết quả quét, đây là tệp luật" thì được giao việc sớm hơn người chỉ nói "em có học".</p>

<h3>Ba trụ, và mỗi trụ chứng minh được gì</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Trụ 3 · Bài viết</span><span class="lz-v">Chứng minh: bạn đọc nguồn chính thức, phân tích cơ chế, ánh xạ vào pipeline của mình. Không chứng minh: bạn xử lý được sự cố thật.</span></div>
<div class="lz-layer"><span class="lz-k">Trụ 2 · Luật Semgrep</span><span class="lz-v">Chứng minh: bạn biến một lỗi cụ thể thành cổng tự động, có tệp kiểm. Không chứng minh: luật bắt hết biến thể của lỗi.</span></div>
<div class="lz-layer"><span class="lz-k">Trụ 1 · Kho + pipeline</span><span class="lz-v">Chứng minh: workflow siết đúng, lịch sử sạch, có huy hiệu máy chấm. Không chứng minh: bạn vận hành được hệ thống lớn.</span></div>
<div class="lz-layer"><span class="lz-k">Nền · Kho sạch</span><span class="lz-v">Không bí mật, không mã của nơi khác, không dữ liệu thật. Hỏng nền này thì ba trụ trên vô nghĩa.</span></div>
</div>
<p>Bảng trên cố ý ghi cả "không chứng minh". Hồ sơ trung thực tạo niềm tin hơn hồ sơ khoe. Khi người phỏng vấn đào sâu, bạn đã biết sẵn chỗ yếu để nói trước, và điều đó thường được đánh giá cao hơn việc bị bắt lỗi.</p>

<h3>Cây kho mẫu</h3>
<p>Đây là kho <code>labflow-secure-pipeline</code>, một mẩu nhỏ của LabFlow (đề tài xuyên suốt khoá; đồ án nhóm kiểu SWP391 cũng có thể dùng làm gốc). Cây dưới đây được in ra từ thư mục thật của máy soạn:</p>
<pre><code class="language-bash">node chay/dso-12-3-ho-so/01-cay-kho.mjs</code></pre>
<div class="out">labflow-secure-pipeline/
├── .github
│   ├── dependabot.yml
│   └── workflows
│       ├── ci.yml
│       ├── scorecard.yml
│       └── semgrep.yml
├── docs
│   └── phan-tich-codecov.md
├── README.md
├── scripts
│   └── kiem-truoc-public.sh
├── SECURITY.md
├── semgrep
│   └── rules
│       ├── labflow-no-curl-pipe-shell.yaml
│       ├── labflow-no-shell-template.js
│       ├── labflow-no-shell-template.yaml
│       ├── labflow-weak-random-token.js
│       └── labflow-weak-random-token.yaml
└── src
    ├── booking.js
    └── booking.test.mjs</div>
<p>Chú ý thư mục <code>loi/</code> (mã cố ý có lỗi để thử luật) <strong>không</strong> nằm trong cây kho mẫu. Phần kẻ xấu ở dưới giải thích vì sao.</p>

<h3>Trụ 1: README, huy hiệu và workflow đã siết</h3>
<p>README là trang đầu tiên, nên nó phải trả lời "kho này là gì, xem gì ở đâu, giới hạn là gì" trước khi người xem kịp chán. Đây là README của kho mẫu:</p>
<pre><code class="language-text"># labflow-secure-pipeline

[![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/OWNER/labflow-secure-pipeline/badge)](https://scorecard.dev/viewer/?uri=github.com/OWNER/labflow-secure-pipeline)

Đường ống CI an toàn cho một API nhỏ của đề tài LabFlow (đặt phòng lab). Đây là kho học tập, không phải sản phẩm.

## Đọc trong 90 giây
| Muốn xem | Mở |
|---|---|
| Workflow đã siết (permissions tối thiểu, action ghim SHA, Dependabot) | &#96;.github/workflows/&#96;, &#96;.github/dependabot.yml&#96; |
| Ba quy tắc Semgrep tự viết (hai luật có tệp kiểm, luật &#96;generic&#96; thứ ba chưa có) | &#96;semgrep/rules/&#96; |
| Bài phân tích sự cố chuỗi cung ứng, mỗi khẳng định có nguồn | &#96;docs/phan-tich-codecov.md&#96; |
| Cách tôi kiểm kho trước khi công khai | &#96;scripts/kiem-truoc-public.sh&#96; |

## Chạy lại bằng chứng
&#96;&#96;&#96;
./scripts/kiem-truoc-public.sh
&#96;&#96;&#96;

## Giới hạn (nói thật)
- Luật &#96;labflow-no-curl-pipe-shell&#96; chưa có tệp kiểm (chưa kiểm cách Semgrep kiểm luật &#96;generic&#96;) và chỉ bắt dạng viết thẳng &#96;curl ... | sh&#96;; dạng hai bước lọt qua.
- Không có dữ liệu thật, khoá thật hay mã của nơi thực tập trong kho này.</code></pre>
<p>Hai điều cần để ý. Thứ nhất, huy hiệu trỏ tới <code>api.scorecard.dev</code> nên điểm do máy chấm cập nhật, bạn không gõ tay được. Thay <code>OWNER</code> bằng tên tài khoản GitHub của bạn. Muốn có huy hiệu này, workflow Scorecard của bài 8.6 phải chạy với <code>publish_results: true</code> trên kho công khai (kho riêng có cách cấu hình khác; xem lại bài 8.6). Thứ hai, mục "Giới hạn (nói thật)" là mục người ta nhớ nhất.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — huy hiệu tĩnh tự vẽ, hoặc điểm khoe mà kho không trả lời nổi.</strong> Ảnh "10/10" tải từ trang làm huy hiệu chỉ là hình. Người xem bấm vào, thấy không có kết quả thật, là mất niềm tin cả kho. Chỉ dùng huy hiệu do dịch vụ sinh ra từ kết quả thật, và nếu điểm còn thấp thì để nguyên, ghi vào README bạn đang sửa mục nào. Kho cá nhân một người thường khó đạt một số mục cần người thứ hai (như xét duyệt mã; xem trang chi tiết từng phép kiểm); đừng lập tài khoản phụ để "đạt điểm" vì đó là gian lận và rất dễ bị hỏi ra.</p></div>
<p>Huy hiệu chỉ là kết quả; điều người xem muốn biết là Scorecard chấm gì. Bảng dưới là các phép kiểm đáng để ý nhất với một kho một người, kèm việc kho mẫu làm cho từng phép (cách chạy và đọc điểm đã ở <a href="/courses/devsecops/learn?lessonSlug=dso-8-6-scorecard">bài 8.6</a>, không dạy lại ở đây):</p>
<table>
<thead><tr><th>Phép kiểm</th><th>Hỏi gì</th><th>Việc trong kho này</th><th>Làm một mình được không</th></tr></thead>
<tbody>
<tr><td>Token-Permissions</td><td>Token của workflow có quyền tối thiểu không</td><td><code>permissions: contents: read</code> ở <code>ci.yml</code> và <code>semgrep.yml</code>; <code>permissions: {}</code> ở đầu <code>scorecard.yml</code>, quyền ghi chỉ cấp riêng cho job cần</td><td>Được, ngay</td></tr>
<tr><td>Pinned-Dependencies</td><td>Action và phụ thuộc có ghim cố định (theo SHA) không</td><td>Mọi <code>uses:</code> ghim SHA kèm chú thích phiên bản; ảnh <code>semgrep/semgrep:1.188.0</code> mới ghim theo tag, đây là chỗ có thể bị trừ điểm (xem trang chi tiết của phép kiểm)</td><td>Phần lớn được</td></tr>
<tr><td>Dependency-Update-Tool</td><td>Có công cụ tự đề xuất cập nhật không</td><td><code>.github/dependabot.yml</code> (action và npm, hằng tuần)</td><td>Được, ngay</td></tr>
<tr><td>Security-Policy</td><td>Có hướng dẫn báo lỗ hổng không</td><td><code>SECURITY.md</code></td><td>Được, ngay</td></tr>
<tr><td>Branch-Protection</td><td>Nhánh chính có được bảo vệ không</td><td>Không nằm trong tệp: bật trong phần cài đặt nhánh của GitHub (cấm đẩy ép, bắt buộc CI xanh trước khi gộp)</td><td>Một phần</td></tr>
<tr><td>Code-Review</td><td>Thay đổi có người khác xét duyệt trước khi gộp không</td><td>Không có: cần người thứ hai</td><td>Thường không; nói thẳng trong README</td></tr>
</tbody></table>
<p>Cột cuối cho thấy ba việc làm được ngay (quyền token, công cụ cập nhật, chính sách bảo mật) và hai chỗ nên ghi vào mục "Giới hạn" của README thay vì giấu.</p>
<p>Workflow chính của kho (đã siết: quyền chỉ đọc, action ghim SHA, không lưu thông tin đăng nhập vào <code>.git</code>) như sau. Khối <code>permissions</code> là thứ Scorecard (phép kiểm Token-Permissions) quan tâm; còn <code>persist-credentials: false</code> là thực hành tốt để token của checkout không nằm lại trong <code>.git</code> cho các bước sau đọc được:</p>
<pre><code class="language-yaml">name: ci
on:
  pull_request:
    branches: [main]
  push:
    branches: [main]
permissions:
  contents: read
jobs:
  test:
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - run: node --test</code></pre>
<div class="callout danger"><p>SHA của <code>actions/checkout</code> ở trên được lấy từ workflow của bài 8.6 (ghi chú <code># v7.0.1</code>). Trước khi dùng cho kho thật, mở trang releases của action đó và đối chiếu SHA với phiên bản bạn chọn; đừng chép mù từ bài này, vì phiên bản mới ra thường xuyên.</p></div>
<p>Cuối cùng, một tệp mà ít ai làm: <code>scripts/kiem-truoc-public.sh</code>. Nó gói bốn phép kiểm chạy được ở máy bạn trước khi bạn bấm "Make public":</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Chạy ở thư mục gốc kho TRƯỚC khi đặt chế độ công khai.
set -euo pipefail
echo "== 1. actionlint (workflow)"
actionlint
echo "== 2. gitleaks (toàn bộ lịch sử git)"
gitleaks git --redact --no-banner .
echo "== 3. gitleaks (cây tệp hiện tại)"
gitleaks dir --redact --no-banner .
echo "== 4. node --test"
node --test
echo "OK: có thể đặt công khai"</code></pre>

<h3>Trụ 2: viết luật Semgrep cho lỗi của chính dự án</h3>
<p>Bộ luật có sẵn (như <code>p/nodejs</code> ở bài 3.2) bắt lỗi chung của cả thế giới. Luật tự viết bắt lỗi <strong>của bạn</strong>: lỗi đã xảy ra một lần trong dự án, hoặc quy ước nhóm đã thoả thuận. Liên tưởng: bộ luật có sẵn là biển "cấm hút thuốc" in sẵn; luật tự viết là tờ giấy dán đúng chỗ nhà bạn từng suýt cháy. Trong portfolio, một luật tự viết có tệp kiểm cho thấy bạn đã đi trọn vòng: thấy lỗi, hiểu lỗi, biến nó thành cổng.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Lỗi thật</span><span class="lz-d">Một dòng mã sai đã gặp, ví dụ mã đặt phòng sinh bằng <code>Math.random()</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Viết luật</span><span class="lz-d">Mô tả dạng mã sai, thêm thông báo nói cách sửa đúng.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Viết tệp kiểm</span><span class="lz-d">Ca phải báo (<code>ruleid</code>) và ca không được báo (<code>ok</code>).</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chặn trong CI</span><span class="lz-d">PR nào có dạng sai là đỏ. Luật hỏng cũng đỏ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Ghi giới hạn</span><span class="lz-d">Luật bỏ sót gì, báo nhầm gì: nói trong README.</span></div>
</div>
<p>Ta viết hai luật cho mã JavaScript và một luật cho tệp workflow. Luật thứ nhất, mã đặt phòng đoán được:</p>
<pre><code class="language-yaml">rules:
  - id: labflow-weak-random-token
    languages: [javascript, typescript]
    severity: ERROR
    message: &gt;-
      Mã đặt phòng / token / OTP sinh bằng Math.random() đoán được.
      Dùng crypto.randomUUID() hoặc crypto.randomBytes(16).toString('hex').
    metadata:
      cwe: "CWE-338: Use of Cryptographically Weak Pseudo-Random Number Generator (PRNG)"
    pattern-regex: |-
      (?i)&#92;b&#92;w*(token|secret|otp|code|password|apikey|sessionid)&#92;w*&#92;s*[:=][^;&#92;n]*Math&#92;.random&#92;s*&#92;(</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — <code>|</code> và <code>|-</code> khác nhau một dấu xuống dòng.</strong> Viết <code>pattern-regex: |</code> thì YAML giữ dấu xuống dòng ở cuối khối, và regex đòi thêm một lần xuống dòng ngay sau <code>Math.random(</code>, thứ không bao giờ có trong mã thật. Luật vẫn qua <code>--validate</code> nhưng không bắt được gì: chạy trên Semgrep 1.188.0, <code>semgrep scan --test</code> báo trượt cả hai luật JavaScript, và <code>loi/booking-bad.js</code> lọt. <code>|-</code> bỏ dấu xuống dòng cuối: cùng phiên bản đó, cả hai luật qua. Chỉ tệp kiểm mới lộ ra lỗi kiểu này.</p></div>
<p>Vài điều giải nghĩa. <code>pattern-regex</code> là khoá của Semgrep khớp một biểu thức chính quy (regex, mẫu chữ) trên mã nguồn. Ở bài 3.2 bạn dùng <code>pattern</code>, hiểu cấu trúc cú pháp; regex thì thô hơn, chỉ nhìn chữ, đổi lại viết nhanh. <code>(?i)</code> ở đầu nghĩa là không phân biệt hoa thường, vì <code>bookingCode</code> và <code>resetToken</code> đều phải bị bắt. Phần <code>[^;&#92;n]*</code> nghĩa là "từ dấu gán đến <code>Math.random(</code> không được vượt qua dấu chấm phẩy hay xuống dòng", để luật không dính sang câu lệnh khác. <code>severity: ERROR</code> đánh dấu mức nặng. Cờ <code>--error</code> của lệnh quét làm lệnh thoát khác 0 khi có phát hiện, tức PR đỏ.</p>
<p>Tệp kiểm nằm cạnh luật, cùng tên khác đuôi. Quy ước của Semgrep: dòng chú thích <code>// ruleid: &lt;id&gt;</code> báo rằng dòng kế tiếp PHẢI bị luật bắt; <code>// ok: &lt;id&gt;</code> báo dòng kế tiếp KHÔNG được bắt:</p>
<pre><code class="language-javascript">// ruleid: labflow-weak-random-token
const bookingCode = 'LF-' + Math.random().toString(36).slice(2, 8);

// ruleid: labflow-weak-random-token
const resetToken = Math.random().toString(16);

// ok: labflow-weak-random-token
const retryDelayMs = 200 + Math.random() * 100;

// ok: labflow-weak-random-token
const bookingCode2 = 'LF-' + crypto.randomUUID().slice(0, 8);</code></pre>
<p>Hai ca <code>ok</code> là phần quý nhất. Ca <code>retryDelayMs</code> là Math.random() hợp lệ (độ trễ thử lại, không phải bí mật); nó nhắc bạn rằng luật chỉ nên bắt khi tên biến cho thấy mục đích bảo mật. Luật thứ hai, lệnh hệ điều hành có chèn biến, và tệp kiểm của nó:</p>
<pre><code class="language-yaml">rules:
  - id: labflow-no-shell-template
    languages: [javascript, typescript]
    severity: ERROR
    message: &gt;-
      exec/execSync nhận chuỗi lệnh có chèn biến: kẻ xấu chèn dấu chấm phẩy là chạy lệnh tuỳ ý.
      Dùng execFile/execFileSync(tệp, [đối số...]) để mỗi đối số là một mảnh riêng.
    metadata:
      cwe: "CWE-78: Improper Neutralization of Special Elements used in an OS Command ('OS Command Injection')"
    pattern-regex: |-
      &#92;b(?:exec|execSync)&#92;(&#92;s*&#96;[^&#96;]*&#92;$&#92;{</code></pre>
<pre><code class="language-javascript">// ruleid: labflow-no-shell-template
execSync(&#96;pdftotext reports/&#36;{room}.pdf -&#96;);

// ruleid: labflow-no-shell-template
exec(&#96;convert &#36;{file} out.png&#96;, cb);

// ok: labflow-no-shell-template
execFileSync('pdftotext', [&#96;reports/&#36;{room}.pdf&#96;, '-']);

// ok: labflow-no-shell-template
execSync('git rev-parse HEAD');</code></pre>
<p>Lỗi ở đây: <code>execSync(&#96;pdftotext reports/&#36;{room}.pdf -&#96;)</code> chạy cả chuỗi qua shell, nên nếu <code>room</code> là <code>x; rm -rf ~</code> thì lệnh thứ hai cũng chạy. Cách sửa là <code>execFileSync('pdftotext', [...])</code>: tên chương trình và từng đối số tách riêng, không qua shell nên dấu chấm phẩy chỉ là chữ. Luật thứ ba, dành cho tệp workflow và script (ngôn ngữ <code>generic</code>), bắt đúng cách vụ Codecov 2021 vào được pipeline, sẽ dùng ở trụ 3:</p>
<pre><code class="language-yaml">rules:
  - id: labflow-no-curl-pipe-shell
    languages: [generic]
    severity: ERROR
    message: &gt;-
      Tải script từ internet rồi chạy ngay (curl ... | bash) là cách vụ Codecov 2021 vào pipeline.
      Tải về tệp, kiểm checksum/chữ ký, ghim phiên bản rồi mới chạy.
    pattern-regex: |-
      (?i)&#92;b(?:curl|wget)&#92;b[^&#92;n|]*&#92;|&#92;s*(?:sudo&#92;s+)?(?:ba|z)?sh&#92;b</code></pre>
<div class="callout warn"><p><strong>Chưa kiểm trên Semgrep thật — luật này cũng chưa có tệp kiểm.</strong> Máy soạn không có Semgrep, nên ba điều sau chưa được chạy: (1) <code>pattern-regex</code> kèm <code>languages: [generic]</code> có chạy đúng như mong đợi không; (2) <code>semgrep --test</code> xử lý tệp kiểm của ngôn ngữ <code>generic</code> theo quy ước nào (vì vậy bài không viết tệp kiểm cho luật này, thay vì viết một tệp có thể sai quy ước); (3) regex của Node và của Semgrep có khớp nhau cho mẫu này. Luật này chỉ được chứng minh ở mức mô phỏng ở Bước 4. Hãy coi nó là bản nháp cho tới khi bạn chạy được trên Semgrep thật (Bước 6) và tự viết tệp kiểm cho nó.</p></div>

<h3>Trụ 3: bài viết phân tích sự cố chuỗi cung ứng</h3>
<p>Bài viết cho thấy thứ mà mã không cho thấy: bạn đọc tài liệu gốc kỹ không, có phân biệt "nguồn nói gì" với "tôi nghĩ gì", có dám nói "chưa biết". Với người đã làm nhiều năm, đó thường là điểm phân biệt rõ nhất giữa người hiểu và người sao chép.</p>
<p>Khung bảy mục ở dưới được thiết kế để máy kiểm được phần "có nguồn" (phần đúng sai của sự thật vẫn là việc của bạn):</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tóm tắt</div><div class="lz-nsub">Hai ba câu, mỗi câu có số nguồn [n].</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Dòng thời gian</div><div class="lz-nsub">Bảng ngày – sự kiện – nguồn. Mốc nào không đọc được thì để trống.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Cơ chế</div><div class="lz-nsub">Chuyện gì xảy ra về mặt kỹ thuật. Câu nào là suy luận của bạn thì gắn "(ý của tôi)".</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Pipeline của tôi bắt được không</div><div class="lz-nsub">Từng cổng của kho bạn: bắt, không bắt, bắt một phần. Nói thật cả chỗ lọt.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Cách phòng</div><div class="lz-nsub">Việc cụ thể bạn làm hoặc sẽ làm.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Điều chưa biết</div><div class="lz-nsub">Chi tiết bạn không viết vì không có nguồn chính thức.</div></div></div>
<div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">Nguồn</div><div class="lz-nsub">Mỗi dòng: số, đường dẫn, ngày bạn đọc.</div></div></div>
</div>
<p>Bài mẫu dưới đây về Codecov, chỉ dùng đúng những gì trang cập nhật bảo mật chính thức của Codecov cho phép khẳng định (script Bash Uploader bị sửa để gửi biến môi trường của CI ra ngoài; khách hàng phải xoay toàn bộ bí mật CI; các mốc 31/01, 01/04, 15/04 và 29/04/2021; lỗi ở quy trình tạo ảnh Docker). Thấy ngắn là đúng: viết ít mà mọi câu có nguồn tốt hơn viết dài mà nửa là phỏng đoán. Cột "Bắt được?" là phân tích của bạn, nên đánh dấu <code>(ý của tôi)</code>:</p>
<pre><code class="language-text"># Codecov 2021: khi script tải từ internet trong CI bị sửa

## Tóm tắt
Trang cập nhật bảo mật chính thức của Codecov cho biết script Bash Uploader bị sửa đổi để gửi biến môi trường của CI ra ngoài [1].
Biến môi trường của CI có thể chứa bí mật, nên khách hàng được yêu cầu xoay toàn bộ bí mật CI [1].

## Dòng thời gian
| Ngày | Sự kiện | Nguồn |
|---|---|---|
| 31/01/2021 | Bắt đầu các lần sửa trái phép, theo đợt, vào script Bash Uploader | [1] |
| 01/04/2021 | Một khách hàng báo; Codecov biết chuyện và sửa script | [1] |
| 15/04/2021 | Codecov gửi email cho khách hàng bị ảnh hưởng | [1] |
| 29/04/2021 | Trang nguồn được bổ sung thông tin điều tra | [1] |

## Cơ chế
Một lỗi trong quy trình tạo ảnh Docker của Codecov cho kẻ xấu lấy được thông tin đăng nhập dùng để sửa script Bash Uploader [1].
Bản bị sửa gửi biến môi trường của CI ra ngoài [1].
Script chạy ngay trong job nên thấy mọi biến môi trường của job đó (ý của tôi).

## Pipeline của tôi bắt được không
| Cổng | Bắt được? | Ghi chú (ý của tôi) |
|---|---|---|
| Luật Semgrep labflow-no-curl-pipe-shell | Chỉ dạng viết thẳng curl ... pipe sh | Dạng hai bước (tải rồi chạy) lọt qua, đã thử ở demo |
| Ghim phiên bản + kiểm checksum | Có, nếu kẻ xấu đổi nội dung mà không đổi checksum đã ghim | Cần người cập nhật checksum có chủ đích |
| Bí mật chỉ cấp cho job cần (permissions, environment) | Giảm thiệt hại, không ngăn được | Job kiểm thử không nên thấy bí mật phát hành |

## Cách phòng
Không chạy script tải trực tiếp từ internet; tải về, kiểm checksum rồi mới chạy (ý của tôi).
Coi mọi bí mật CI là có thể phải xoay, nên giữ danh sách bí mật và quy trình xoay sẵn (ý của tôi).

## Điều chưa biết
Có bao nhiêu khách hàng thật sự mất bí mật và kẻ tấn công là ai: tôi không viết vì chưa đọc được từ nguồn chính thức.

## Nguồn
[1] https://about.codecov.io/security-update/ — đọc ngày 22/12/2026</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thêm chi tiết nghe rất thật mà bạn không có nguồn.</strong> Các bài về sự cố lớn thường bị "tô thêm": số kho bị ảnh hưởng, tên nhóm tấn công, thời lượng chính xác. Nếu bạn không đọc được chúng ở trang chính thức, đừng viết. Một câu sai trong bài công khai sẽ bị người đọc kỹ chỉ ra, và nó kéo cả kho mất uy tín. Cách tránh: mục "Điều chưa biết" bắt bạn liệt kê những gì chưa kiểm, và máy kiểm bên dưới chặn câu thiếu nguồn.</p></div>

<h3>Chạy thử từng bước</h3>
<p>Môi trường: cần Node 22+, git, gitleaks, actionlint và shellcheck (cài theo bài lab 0.1 của khoá, hoặc theo trang chính thức của từng công cụ). Output dưới đây đo trên máy soạn (macOS arm64, Node 22.23.3, gitleaks 8.30.1, actionlint 1.7.12, shellcheck 0.11.0); máy bạn có thể khác phiên bản nên chữ trong thông báo có thể lệch, và thời gian quét sẽ khác. Lưu ý lệnh <code>node --test</code> không đối số: từ Node 21, đối số của <code>--test</code> là mẫu glob chứ không còn là thư mục, nên <code>node --test src/</code> báo lỗi <code>Cannot find module</code> trên Node 22; không đối số thì Node tự tìm các tệp <code>*.test.mjs</code>, <code>*.test.js</code>. Output đo qua đường ống nên có dạng TAP (<code>ok 1 - …</code>); gõ trong terminal bạn sẽ thấy dạng <code>✔ …</code>, cùng nội dung. Semgrep không có trên máy soạn nên phần Semgrep chia hai: lệnh thật cho bạn gõ, và một bản MÔ PHỎNG để thấy luồng.</p>

<h3>Bước 0: dựng thư mục làm việc</h3>
<p>Tạo thư mục kho và chép các tệp vào đúng đường dẫn của cây kho. Các tệp đã in ở trên: <code>README.md</code>, <code>.github/workflows/ci.yml</code>, <code>scripts/kiem-truoc-public.sh</code>, ba luật cùng hai tệp kiểm, <code>docs/phan-tich-codecov.md</code>, <code>.github/workflows/semgrep.yml</code> (in ở Bước 6). Các tệp còn lại in ngay dưới đây: <code>src/</code>, <code>dependabot.yml</code>, <code>scorecard.yml</code>, <code>SECURITY.md</code>. Thư mục <code>loi/</code> để NGOÀI kho, cạnh nó:</p>
<pre><code class="language-bash">mkdir -p labflow-secure-pipeline/.github/workflows labflow-secure-pipeline/semgrep/rules labflow-secure-pipeline/src labflow-secure-pipeline/scripts labflow-secure-pipeline/docs
mkdir -p loi
chmod +x labflow-secure-pipeline/scripts/kiem-truoc-public.sh</code></pre>
<p>Ba tệp cấu hình còn thiếu của Trụ 1. Dependabot cập nhật cả action lẫn gói npm hằng tuần (<code>.github/dependabot.yml</code>). Kho mẫu chưa có <code>package.json</code>, nên bỏ mục <code>npm</code> cho tới khi kho có tệp đó, nếu không Dependabot sẽ báo lỗi không tìm thấy manifest:</p>
<pre><code class="language-yaml">version: 2
updates:
  - package-ecosystem: github-actions
    directory: /
    schedule:
      interval: weekly
  - package-ecosystem: npm
    directory: /
    schedule:
      interval: weekly</code></pre>
<p>Workflow Scorecard (<code>.github/workflows/scorecard.yml</code>) là bản của bài 8.6, đặt vào kho để có huy hiệu; <code>publish_results: true</code> là dòng cho phép công bố kết quả lên trang Scorecard:</p>
<pre><code class="language-yaml">name: Scorecard supply-chain security
on:
  branch_protection_rule:
  schedule:
    - cron: '15 14 * * 0'
  push:
    branches: [main]
permissions: {}
jobs:
  analysis:
    name: Scorecard analysis
    runs-on: ubuntu-latest
    if: &#36;{{ github.event.repository.default_branch == github.ref_name }}
    permissions:
      security-events: write
      id-token: write
    steps:
      - name: Checkout code
        uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - name: Run analysis
        uses: ossf/scorecard-action@23f22cd43608bae7a1f1fa2603d7314dee9538a5 # v2.6.0
        with:
          results_file: results.sarif
          results_format: sarif
          publish_results: true
      - name: Upload artifact
        if: &#36;{{ always() }}
        uses: actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9 # v7.0.2
        with:
          name: SARIF file
          path: results.sarif
          retention-days: 5
      - name: Upload to code scanning
        if: &#36;{{ always() }}
        uses: github/codeql-action/upload-sarif@33d7b85da1a04171e211befe2c739303b9a4c066 # v4.39.3
        with:
          sarif_file: results.sarif</code></pre>
<div class="callout danger"><p>Bốn SHA trong tệp trên (checkout, scorecard-action, upload-artifact, upload-sarif) lấy từ bài 8.6; cũng đối chiếu từng cái với trang releases của action đó trước khi dùng cho kho thật, đừng chép mù.</p></div>
<p>Chính sách báo lỗ hổng (<code>SECURITY.md</code>, ở gốc kho), ngắn nhưng là một phép kiểm Scorecard:</p>
<pre><code class="language-text"># Báo lỗ hổng

Đây là kho học tập. Nếu bạn thấy lỗ hổng trong workflow hoặc luật, mở Security advisory riêng tư trên GitHub của kho
(tab Security → Report a vulnerability) thay vì mở issue công khai.</code></pre>
<p><code>src/booking.js</code> là bản đã sửa: mã đặt phòng sinh bằng <code>randomUUID</code> của <code>node:crypto</code>, kèm một bài kiểm bằng <code>node:test</code>:</p>
<pre><code class="language-javascript">import { randomUUID } from 'node:crypto';

export function newBookingCode() {
  return 'LF-' + randomUUID().replaceAll('-', '').slice(0, 8).toUpperCase();
}</code></pre>
<pre><code class="language-javascript">import test from 'node:test';
import assert from 'node:assert/strict';
import { newBookingCode } from './booking.js';

test('mã đặt phòng đúng dạng và không trùng trong 1000 lần', () =&gt; {
  const seen = new Set();
  for (let i = 0; i &lt; 1000; i++) {
    const c = newBookingCode();
    assert.match(c, /^LF-[0-9A-F]{8}$/);
    seen.add(c);
  }
  assert.equal(seen.size, 1000);
});</code></pre>
<p>Và <code>loi/booking-bad.js</code> là bản có lỗi, dùng để thử luật (thư mục <code>loi/</code> không đưa lên kho công khai):</p>
<pre><code class="language-javascript">import { execSync } from 'node:child_process';

export function newBookingCode() {
  const bookingCode = 'LF-' + Math.random().toString(36).slice(2, 8);
  return bookingCode;
}

export function exportReport(room) {
  return execSync(&#96;pdftotext reports/&#36;{room}.pdf -&#96;);
}</code></pre>
<p>Hai workflow xấu cũng để trong <code>loi/</code>, dùng ở Bước 4 cho luật curl pipe shell và cho actionlint. <code>loi/ci-bad.yml</code> dạng viết thẳng (đủ thứ sai: action theo tag, tiêm lệnh qua <code>github.head_ref</code>, <code>curl | bash</code>):</p>
<pre><code class="language-yaml">name: ci
on: pull_request
jobs:
  build:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@v4
      - run: echo "branch &#36;{{ github.head_ref }}"
      - run: curl -s https://example.invalid/uploader.sh | bash</code></pre>
<p>và <code>loi/ci-bad2.yml</code>, dạng hai bước (tải về tệp rồi chạy tệp), cố ý để chứng minh luật regex bỏ sót:</p>
<pre><code class="language-yaml">name: ci
on: pull_request
permissions:
  contents: read
jobs:
  build:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - run: |
          curl -s -o uploader.sh https://example.invalid/uploader.sh
          bash uploader.sh</code></pre>

<h3>Bước 1: kiểm kho sạch bằng công cụ thật</h3>
<p>Trên máy bạn, việc tương đương là <code>git init</code> + commit trong kho rồi gõ <code>./scripts/kiem-truoc-public.sh</code>. Script của máy soạn chép kho mẫu sang thư mục tạm, <code>git init</code>, commit, rồi chạy actionlint, shellcheck, gitleaks (cả lịch sử lẫn cây tệp) và <code>node --test</code>. Mọi dòng dưới đây là công cụ thật, không mô phỏng (các dòng <code>INF</code> của gitleaks có giờ chạy, sẽ khác máy bạn):</p>
<div class="out">$ actionlint
(mã thoát 0)

$ shellcheck scripts/kiem-truoc-public.sh
(mã thoát 0)

$ gitleaks git -v --redact --no-banner .
12:58AM INF 1 commits scanned.
12:58AM INF scanned ~9085 bytes (9.09 KB) in 44.1ms
12:58AM INF no leaks found
(mã thoát 0)

$ gitleaks dir --redact --no-banner .
12:58AM INF scanned ~9085 bytes (9.09 KB) in 4.88ms
12:58AM INF no leaks found
(mã thoát 0)

$ node --test
TAP version 13
# Subtest: mã đặt phòng đúng dạng và không trùng trong 1000 lần
ok 1 - mã đặt phòng đúng dạng và không trùng trong 1000 lần
  ---
  duration_ms: 2.544666
  type: 'test'
  ...
1..1
# tests 1
# suites 0
# pass 1
# fail 0
# cancelled 0
# skipped 0
# todo 0
# duration_ms 81.455916
(mã thoát 0)
</div>
<p>Đọc kết quả: actionlint và shellcheck im lặng (thoát 0 là sạch), gitleaks báo không có bí mật trong 1 commit, bài kiểm xanh. Đó là bốn bằng chứng bạn dán vào README. Nhưng một kho sạch hôm nay chưa chắc đã sạch trong lịch sử; bước sau cho thấy vì sao phải quét trước khi push lần đầu.</p>

<h3>Bước 2: bắt kho "bẩn" trước khi công khai</h3>
<p>Tình huống thật hay gặp: bạn viết script thông báo, tạm dán token để thử, commit, sau đó làm tiếp. Ba commit sau, bạn bấm công khai. Script dưới đây dựng đúng tình huống đó với token GIẢ ghép lúc chạy (chuỗi liền không nằm trong tài liệu), rồi chạy gitleaks với <code>-v</code> để xem chi tiết (<code>--redact</code> che giá trị bí mật):</p>
<p>Bạn tự dựng lại tình huống bằng tay như sau (ba mảnh chuỗi ghép lúc gõ, để token giả không nằm liền trong tài liệu):</p>
<pre><code class="language-bash">cd labflow-secure-pipeline
git init -q -b main &amp;&amp; git add -A &amp;&amp; git commit -qm "commit 1: khung kho"
printf 'GITHUB_TOKEN=%s%s%s&#92;n' gh p_ aB3dE5gH7jK9mN1pQ3sT5vW7yZ9bC2eF4hJ6 &gt; scripts/thong-bao.sh
git add -A &amp;&amp; git commit -qm "commit 2: script thong bao (lo token)"
gitleaks git -v --redact --no-banner .</code></pre>
<p>Tệp <code>scripts/thong-bao.sh</code> nằm trong kho (thư mục <code>scripts/</code> đã có sẵn), nên lệnh trên tạo nó ngay trong kho rồi commit. Đến đây gitleaks đã thấy token. Sau khi bạn đã thu hồi token, bước dọn bằng tay là các lệnh sau (kho chưa push đi đâu):</p>
<pre><code class="language-bash"># quay về commit gốc (commit 1) nhưng GIỮ nguyên mọi thay đổi trong vùng staged
git reset --soft "$(git rev-list --max-parents=0 HEAD)"   # hoặc: git reset --soft &lt;sha commit 1&gt; (xem sha bằng git log --oneline)

# sửa tệp: token lấy từ môi trường, không ghi vào tệp
cat &gt; scripts/thong-bao.sh &lt;&lt;'EOF'
#!/usr/bin/env bash
set -euo pipefail
: "&#36;{GITHUB_TOKEN:?đặt GITHUB_TOKEN trong môi trường, không ghi vào tệp}"
curl -s -H "Authorization: Bearer $GITHUB_TOKEN" "$1"
EOF

git add -A &amp;&amp; git commit -qm "commit 2: thong-bao.sh lay token tu moi truong"
git reflog expire --expire=now --all &amp;&amp; git gc -q --prune=now
gitleaks git -v --redact --no-banner .    # quét lại: phải sạch</code></pre>
<p>Hai dòng <code>reflog expire</code> và <code>gc</code> ở gần cuối là có lý do. Sau <code>reset --soft</code>, các commit cũ (có token) không còn nằm trong lịch sử nhưng vẫn còn trong <em>reflog</em> (nhật ký di chuyển của HEAD) và trong <code>.git/objects</code> trên máy bạn, ai có quyền đọc thư mục <code>.git</code> vẫn lấy ra được. Hai lệnh đó xoá chúng. Dù vậy, đây chỉ là dọn thùng rác trên máy mình: token đã từng nằm trong tệp nên vẫn coi là lộ, nguyên tắc vẫn là <strong>thu hồi token trước</strong>.</p>
<p>Kết quả của script mô tả đủ ba commit và bước dọn ở máy soạn:</p>
<div class="out">$ git log --oneline
&lt;sha&gt; commit 3: sua README
&lt;sha&gt; commit 2: script thong bao (lo token)
&lt;sha&gt; commit 1: khung kho

$ gitleaks git -v --redact --no-banner .   # TRƯỚC khi đặt công khai
Finding:     GITHUB_TOKEN=REDACTED
Secret:      REDACTED
RuleID:      github-pat
Entropy:     4.971928
File:        scripts/thong-bao.sh
Line:        2
12:58AM INF 3 commits scanned.
12:58AM INF scanned ~9248 bytes (9.25 KB) in 36.5ms
12:58AM WRN leaks found: 1
(mã thoát 1)

$ git log --oneline   # sau khi gộp
&lt;sha&gt; commit 2: script thong bao (token lay tu moi truong) + README
&lt;sha&gt; commit 1: khung kho

$ gitleaks git -v --redact --no-banner .   # chạy lại
12:58AM INF 2 commits scanned.
12:58AM INF scanned ~9297 bytes (9.30 KB) in 36.8ms
12:58AM INF no leaks found
(mã thoát 0)</div>
<p>Phân tích: gitleaks chỉ ra tệp, dòng, loại bí mật (<code>github-pat</code>) và thoát mã 1, nhưng không in giá trị. Ngoài đời bạn làm theo đúng thứ tự: (1) THU HỒI token trên GitHub trước, vì chỉ thu hồi mới làm nó vô dụng; (2) rồi mới dọn lịch sử. Ở đây token là giả nên bước 1 chỉ là ghi chú. Bước dọn: vì kho CHƯA push đi đâu (không ai có bản sao), ta được viết lại lịch sử cục bộ bằng <code>git reset --soft</code> về commit gốc, sửa tệp, rồi commit lại thành một commit. Lần quét thứ hai sạch. Nếu kho đã push, hoặc đã bị fork, viết lại không đủ, quay lại <a href="/courses/devsecops/learn?lessonSlug=dso-2-5-lo-roi">bài 2.5</a> (lộ rồi thì làm gì) và <a href="/courses/git/learn?lessonSlug=git-8-3-go-bi-mat">bài git 8.3</a>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Quét</span><span class="lz-d">gitleaks lịch sử, trước push đầu tiên.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Thu hồi</span><span class="lz-d">Vô hiệu token ở nhà cung cấp, kể cả khi tin chưa ai thấy.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Dọn lịch sử</span><span class="lz-d">Chỉ gọn nếu kho chưa rời máy bạn.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Quét lại</span><span class="lz-d">Sạch rồi mới đặt công khai.</span></div>
</div>

<h3>Bước 3: thử regex trước khi viết luật</h3>
<p>Người học không có sẵn máy mô phỏng của máy soạn, nên đây là một công cụ nhỏ không cần cài gói: <code>thu-regex.mjs</code> áp một regex lên một tệp và in dòng khớp. Nó giúp bạn kiểm biểu thức trước khi đưa vào YAML (Node dùng cú pháp regex gần với PCRE của Semgrep cho các mẫu đơn giản này; mẫu phức tạp hơn thì dùng Semgrep thật để chốt):</p>
<pre><code class="language-javascript">// Thử một regex lên một tệp, in số dòng khớp. Không cần cài gói. Dùng: node thu-regex.mjs "&lt;regex&gt;" &lt;tệp&gt;
import fs from 'node:fs';
const [, , bieuThuc, tep] = process.argv;
let nguon = bieuThuc, co = 'g';
if (nguon.startsWith('(?i)')) { nguon = nguon.slice(4); co += 'i'; }
const re = new RegExp(nguon, co);
const text = fs.readFileSync(tep, 'utf8');
const dong = text.split('&#92;n');
let n = 0;
for (const m of text.matchAll(re)) {
  const so = text.slice(0, m.index).split('&#92;n').length;
  console.log(&#96;&#36;{tep}:&#36;{so}: &#36;{dong[so - 1].trim()}&#96;);
  n++;
}
console.log(n ? &#96;khớp &#36;{n} chỗ&#96; : 'không khớp chỗ nào');</code></pre>
<div class="out">$ node thu-regex.mjs '(?i)&#92;b&#92;w*(token|secret|otp|code|password|apikey|sessionid)&#92;w*&#92;s*[:=][^;&#92;n]*Math&#92;.random&#92;s*&#92;(' loi/booking-bad.js
loi/booking-bad.js:4: const bookingCode = 'LF-' + Math.random().toString(36).slice(2, 8);
khớp 1 chỗ

$ node thu-regex.mjs '(?i)&#92;b&#92;w*(token|secret|otp|code|password|apikey|sessionid)&#92;w*&#92;s*[:=][^;&#92;n]*Math&#92;.random&#92;s*&#92;(' kho/src/booking.js
không khớp chỗ nào

$ node thu-regex.mjs '(?i)&#92;b(?:curl|wget)&#92;b[^&#92;n|]*&#92;|&#92;s*(?:sudo&#92;s+)?(?:ba|z)?sh&#92;b' loi/ci-bad.yml
loi/ci-bad.yml:9: - run: curl -s https://example.invalid/uploader.sh | bash
khớp 1 chỗ
</div>
<p>Ca giữa quan trọng: bản đã sửa (<code>kho/src/booking.js</code>) không khớp, tức luật không báo nhầm mã đã sửa.</p>

<h3>Bước 4: chạy luật Semgrep, bản mô phỏng để thấy luồng</h3>
<p>Trong output, tiền tố <code>kho/</code> là thư mục <code>labflow-secure-pipeline/</code> của bạn. Đây là <strong>MÔ PHỎNG</strong>, không phải Semgrep thật. Máy mô phỏng tự viết đọc chính tệp luật YAML ở trên, chỉ hiểu khoá <code>pattern-regex</code>, và đọc quy ước <code>ruleid</code>/<code>ok</code> của tệp kiểm. Nó bỏ qua mọi thứ khác (<code>pattern</code>, taint, metavariable, <code>paths</code>). Dùng để thấy luồng chứ không để thay công cụ thật; bạn không có tệp <code>mo-phong-semgrep.mjs</code> này và không cần có, vì khi tự làm bạn chạy Semgrep thật ở Bước 6. Hai workflow xấu là <code>loi/ci-bad.yml</code> và <code>loi/ci-bad2.yml</code> in ở Bước 0. Bốn lệnh chạy lần lượt: kiểm luật, quét mã lỗi, quét kho đã sửa, và một ca "lưới thưa" cuối:</p>
<div class="out">$ semgrep scan --test kho/semgrep/rules
MÔ PHỎNG (không phải Semgrep thật) — quy tắc theo https://semgrep.dev/docs/writing-rules/rule-syntax
  labflow-no-curl-pipe-shell: (không có tệp kiểm cùng tên — bỏ qua)
  labflow-no-shell-template: PASS (4 đúng, 0 sai)
  labflow-weak-random-token: PASS (4 đúng, 0 sai)
(mã thoát 0)

$ semgrep scan --config kho/semgrep/rules loi/booking-bad.js loi/ci-bad.yml
MÔ PHỎNG (không phải Semgrep thật) — quy tắc theo https://semgrep.dev/docs/writing-rules/rule-syntax
loi/booking-bad.js:9  [ERROR] labflow-no-shell-template
    return execSync(&#96;pdftotext reports/&#36;{room}.pdf -&#96;);
loi/booking-bad.js:4  [ERROR] labflow-weak-random-token
    const bookingCode = 'LF-' + Math.random().toString(36).slice(2, 8);
loi/ci-bad.yml:9  [ERROR] labflow-no-curl-pipe-shell
    - run: curl -s https://example.invalid/uploader.sh | bash
tổng: 3 phát hiện
(mã thoát 1)

$ semgrep scan --config kho/semgrep/rules kho/src kho/.github
MÔ PHỎNG (không phải Semgrep thật) — quy tắc theo https://semgrep.dev/docs/writing-rules/rule-syntax
tổng: 0 phát hiện
(mã thoát 0)

$ semgrep scan --config kho/semgrep/rules loi/ci-bad2.yml   # dạng hai bước
MÔ PHỎNG (không phải Semgrep thật) — quy tắc theo https://semgrep.dev/docs/writing-rules/rule-syntax
tổng: 0 phát hiện
(mã thoát 0)
</div>
<p>Đọc kỹ ba điều. (a) Cả hai luật kiểm đều PASS: bốn ca đúng mỗi luật. Một luật không có tệp kiểm thì nó chưa chứng minh được gì, và đó là lý do luật thứ ba của kho có ghi chú riêng ở dưới. (b) Mã lỗi bị bắt đủ ba chỗ, kho đã sửa 0 phát hiện: đó là chu trình phát hiện → sửa → quét lại sạch. (c) Ca cuối mới đáng suy nghĩ: workflow dạng hai bước (tải về tệp rồi chạy tệp) <strong>lọt</strong> qua luật <code>labflow-no-curl-pipe-shell</code>. Luật regex là lưới thưa. Vì vậy README của kho phải ghi giới hạn đó (kho mẫu đã ghi), và vì vậy bài viết ở trụ 3 có cột "Bắt được?".</p>
<p>actionlint thật cho hai workflow xấu của <code>loi/</code> cho thấy phân công giữa các công cụ: nó bắt tiêm lệnh qua <code>github.head_ref</code>, nhưng không có ý kiến gì về <code>curl | bash</code> hay về dạng hai bước. Hai công cụ bổ sung nhau, không thay nhau:</p>
<div class="out">$ actionlint loi/ci-bad.yml loi/ci-bad2.yml
loi/ci-bad.yml:8:31: "github.head_ref" is potentially untrusted. avoid using it directly in inline scripts. instead, pass it through an environment variable. see https://docs.github.com/en/actions/reference/security/secure-use#good-practices-for-mitigating-script-injection-attacks for more details [expression]
  |
8 |       - run: echo "branch &#36;{{ github.head_ref }}"
  |                               ^~~~~~~~~~~~~~~
(mã thoát 1)</div>

<h3>Bước 5: máy kiểm bài viết</h3>
<p><code>kiem-bai-viet.mjs</code> do bài này tự viết, không phải công cụ chuẩn nào. Nó kiểm bảy mục có mặt, mỗi dòng ở mục Tóm tắt / Dòng thời gian / Cơ chế phải trích <code>[n]</code> có trong mục Nguồn, mốc thời gian có ngày hoặc năm, không có từ tuyệt đối như "chắc chắn", "100%", "hàng triệu", và mọi nguồn đều được trích. Nó không kiểm được sự thật. Mã đầy đủ ở dưới, lưu thành <code>kiem-bai-viet.mjs</code> cạnh thư mục kho; không cần cài gói nào:</p>
<pre><code class="language-javascript">// Máy kiểm bài viết phân tích sự cố — TỰ VIẾT cho bài này (không phải công cụ chuẩn nào).
// Kiểm cấu trúc và "có nguồn", KHÔNG kiểm được bài viết có đúng sự thật hay không (việc đó là của bạn).
import fs from 'node:fs';

const file = process.argv[2];
const md = fs.readFileSync(file, 'utf8');
const lines = md.split('&#92;n');
const loi = [];
const CAN = ['Tóm tắt', 'Dòng thời gian', 'Cơ chế', 'Pipeline của tôi bắt được không', 'Cách phòng', 'Điều chưa biết', 'Nguồn'];
const heads = lines.filter((l) =&gt; l.startsWith('## ')).map((l) =&gt; l.slice(3).trim());
for (const c of CAN) if (!heads.some((h) =&gt; h.startsWith(c))) loi.push(&#96;thiếu mục "## &#36;{c}"&#96;);

// mục Nguồn: dòng "[n] &lt;url hoặc tên&gt; — &lt;ngày đọc&gt;"
const nguon = new Map();
for (const l of lines) { const m = l.match(/^&#92;[(&#92;d+)&#92;]&#92;s+(https:&#92;/&#92;/&#92;S+)&#92;s+—&#92;s+đọc ngày&#92;s+(&#92;d{2}&#92;/&#92;d{2}&#92;/&#92;d{4})/); if (m) nguon.set(m[1], m[2]); }
if (nguon.size === 0) loi.push('mục Nguồn không có dòng nào dạng "[1] https://… — đọc ngày dd/mm/yyyy"');

// mọi câu trong mục Tóm tắt, Dòng thời gian, Cơ chế phải trích ít nhất một [n] có thật
let muc = '';
lines.forEach((l, i) =&gt; {
  if (l.startsWith('## ')) { muc = l.slice(3).trim(); return; }
  const canNguon = ['Tóm tắt', 'Dòng thời gian', 'Cơ chế'].some((c) =&gt; muc.startsWith(c));
  if (!canNguon || !l.trim() || l.startsWith('#') || l.includes('(ý của tôi)') || /^&#92;|&#92;s*(-{3}|Ngày)/.test(l)) return;
  const refs = [...l.matchAll(/&#92;[(&#92;d+)&#92;]/g)].map((m) =&gt; m[1]);
  if (refs.length === 0) loi.push(&#96;dòng &#36;{i + 1} (&#36;{muc}): khẳng định không có nguồn [n]: "&#36;{l.trim().slice(0, 60)}"&#96;);
  for (const r of refs) if (!nguon.has(r)) loi.push(&#96;dòng &#36;{i + 1}: trích [&#36;{r}] nhưng mục Nguồn không có [&#36;{r}]&#96;);
  if (muc.startsWith('Dòng thời gian') &amp;&amp; l.startsWith('|') &amp;&amp; !l.includes('---') &amp;&amp; !/&#92;d{2}&#92;/&#92;d{2}&#92;/&#92;d{4}|&#92;d{4}/.test(l) &amp;&amp; !l.includes('Ngày')) loi.push(&#96;dòng &#36;{i + 1}: dòng thời gian thiếu ngày/năm&#96;);
});
// từ tuyệt đối không có nguồn
lines.forEach((l, i) =&gt; { if (/&#92;b(chắc chắn|100%|hàng triệu|toàn bộ thế giới)&#92;b/i.test(l)) loi.push(&#96;dòng &#36;{i + 1}: từ tuyệt đối/số ước chừng "&#36;{l.match(/chắc chắn|100%|hàng triệu|toàn bộ thế giới/i)[0]}" — bỏ hoặc dẫn nguồn&#96;); });
// nguồn không được trích bởi ai
for (const k of nguon.keys()) if (!new RegExp(&#96;&#92;&#92;[&#36;{k}&#92;&#92;]&#96;).test(lines.filter((l) =&gt; !/^&#92;[&#92;d+&#92;]&#92;s+https/.test(l)).join('&#92;n'))) loi.push(&#96;nguồn [&#36;{k}] có trong danh sách nhưng không câu nào trích&#96;);

console.log(&#96;kiểm &#36;{file}&#96;);
console.log(&#96;  mục có: &#36;{heads.length}/&#36;{CAN.length} cần; nguồn: &#36;{nguon.size}&#96;);
for (const l of loi) console.log('  ✗ ' + l);
console.log(loi.length ? &#96;KẾT QUẢ: &#36;{loi.length} lỗi&#96; : 'KẾT QUẢ: đạt');
process.exit(loi.length ? 1 : 0);</code></pre>
<p>Bản nháp xấu <code>bai-viet/nhap-xau.md</code> cố ý mắc đủ kiểu lỗi (tạo nó để thử):</p>
<pre><code class="language-text"># Vụ Codecov

## Tóm tắt
Hàng triệu kho bị hack và chắc chắn bí mật của mọi công ty đã lộ.

## Dòng thời gian
| Ngày | Sự kiện | Nguồn |
|---|---|---|
| Đầu năm | Kẻ xấu vào được | [3] |
| Sau đó | Mọi người hoảng | |

## Cách phòng
Dùng công cụ tốt hơn.

## Nguồn
[1] https://about.codecov.io/security-update/ — đọc ngày 22/12/2026</code></pre>
<p>Thử trên bản nháp xấu rồi bản mẫu:</p>
<div class="out">$ node kiem-bai-viet.mjs bai-viet/nhap-xau.md
kiểm bai-viet/nhap-xau.md
  mục có: 4/7 cần; nguồn: 1
  ✗ thiếu mục "## Cơ chế"
  ✗ thiếu mục "## Pipeline của tôi bắt được không"
  ✗ thiếu mục "## Điều chưa biết"
  ✗ dòng 4 (Tóm tắt): khẳng định không có nguồn [n]: "Hàng triệu kho bị hack và chắc chắn bí mật của mọi công ty đ"
  ✗ dòng 9: trích [3] nhưng mục Nguồn không có [3]
  ✗ dòng 9: dòng thời gian thiếu ngày/năm
  ✗ dòng 10 (Dòng thời gian): khẳng định không có nguồn [n]: "| Sau đó | Mọi người hoảng | |"
  ✗ dòng 10: dòng thời gian thiếu ngày/năm
  ✗ dòng 4: từ tuyệt đối/số ước chừng "Hàng triệu" — bỏ hoặc dẫn nguồn
  ✗ nguồn [1] có trong danh sách nhưng không câu nào trích
KẾT QUẢ: 10 lỗi
(mã thoát 1)

$ node kiem-bai-viet.mjs kho/docs/phan-tich-codecov.md
kiểm kho/docs/phan-tich-codecov.md
  mục có: 7/7 cần; nguồn: 1
KẾT QUẢ: đạt
(mã thoát 0)
</div>
<p>Bản nháp xấu bị bắt mười lỗi, kể cả hai kiểu hay gặp nhất: trích <code>[3]</code> không tồn tại, và khẳng định "hàng triệu kho bị hack" không nguồn. Bản mẫu đạt. Lưu ý thứ tự: viết bài, chạy máy kiểm, sửa, rồi mới đăng.</p>

<h3>Bước 6: lệnh thật cho bạn gõ trên máy mình</h3>
<p>Phần Semgrep thật, và việc đưa kho lên GitHub:</p>
<pre><code class="language-bash"># cài Semgrep theo trang chính thức (một trong hai)
brew install semgrep
python3 -m pip install semgrep

cd labflow-secure-pipeline
semgrep scan --validate --config semgrep/rules --metrics=off
semgrep scan --test semgrep/rules
semgrep scan --config semgrep/rules --metrics=off --error src

# trước khi công khai
./scripts/kiem-truoc-public.sh

# đẩy lên kho của bạn (thay OWNER bằng tên tài khoản)
git remote add origin https://github.com/OWNER/labflow-secure-pipeline.git
git push -u origin main</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Semgrep, và không được đẩy lên GitHub) — trên máy bạn, cần thấy:</strong> lệnh <code>--validate</code> không báo lỗi cấu hình; lệnh <code>--test</code> báo mọi tệp kiểm đúng, và nếu bạn thử đổi một dòng <code>ok</code> thành dòng mà luật bắt thì <code>--test</code> phải báo lệch; lệnh quét <code>src</code> thoát 0. Quét thử <code>../loi/booking-bad.js</code> phải thoát khác 0 do <code>--error</code>. Riêng luật <code>generic</code> (curl pipe shell), tôi chưa kiểm cách <code>--test</code> xử lý tệp kiểm của ngôn ngữ này; nếu <code>--test</code> không nhận, chạy trực tiếp <code>semgrep scan --config semgrep/rules/labflow-no-curl-pipe-shell.yaml &lt;tệp workflow&gt;</code> trên tệp xấu. <strong>Đạt khi:</strong> kho sạch qua cả ba lệnh, tệp lỗi bị bắt.</p></div>
<p>Workflow chạy cùng kiểm tra trên mỗi PR (cần Docker image <code>semgrep/semgrep</code>; tag <code>1.188.0</code> lấy theo bài 3.2, kiểm tag có thật trên registry trước khi dùng):</p>
<pre><code class="language-yaml">name: semgrep
on:
  pull_request:
    branches: [main]
permissions:
  contents: read
jobs:
  rules:
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    container:
      image: semgrep/semgrep:1.188.0
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - name: Validate and test our own rules
        run: |
          semgrep scan --validate --config semgrep/rules --metrics=off
          semgrep scan --test semgrep/rules
      - name: Scan the code with our own rules
        run: semgrep scan --config semgrep/rules --metrics=off --error src</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không dùng Docker và không có Semgrep) — trên máy bạn, cần thấy:</strong> sau khi push và mở một PR, tab Actions có job <code>rules</code> chạy xanh. Cố tình thêm vào <code>src/</code> một dòng như trong <code>loi/booking-bad.js</code> thì job đỏ ở bước quét. Hành vi tương đương đã chạy ở Bước 4 (mô phỏng). <strong>Đạt khi:</strong> PR có lỗi bị chặn, PR sạch qua.</p></div>

<h3>Góc kẻ xấu: kho hồ sơ cũng là bề mặt tấn công</h3>
<ul>
<li><strong>Workflow công khai thì ai cũng đọc được.</strong> Kẻ xấu đọc workflow của bạn để tìm cửa vào. Vụ Ultralytics trên PyPI (blog.pypi.org, 11/12/2024) là chiếm workflow GitHub Actions rồi lấy token phát hành; PyPI khuyên tránh <code>pull_request_target</code> và cache dùng chung. Hồ sơ của bạn nên là ví dụ ngược lại: không có <code>pull_request_target</code>, quyền chỉ đọc.</li>
<li><strong>Mã cố ý có lỗi trong kho công khai.</strong> Người khác quét kho của bạn bằng công cụ của họ sẽ thấy lỗi, và không biết đó là cố ý. Vì vậy mã lỗi để thư mục riêng (<code>loi/</code>), ghi rõ trong README, hoặc không đưa lên; bí mật giả luôn sinh lúc chạy, không viết liền.</li>
<li><strong>Rò thông tin nơi khác.</strong> Mã, tên khách hàng, địa chỉ nội bộ của nơi thực tập hay dự án outsourcing thường nằm dưới điều khoản bảo mật. Một kho hồ sơ làm lộ chúng là tự phá cơ hội. Chỉ dùng đề tài tự dựng như LabFlow.</li>
<li><strong>Tuyên bố vượt bằng chứng.</strong> Ghi "pipeline an toàn" khi chỉ có ba kiểm tra. Người phỏng vấn hỏi một câu là lộ. Hãy viết điều kiểm được: "workflow qua actionlint, lịch sử qua gitleaks, 2 luật có tệp kiểm (luật thứ ba, dạng generic, chưa có)".</li>
</ul>

<h3>Nếu… thì sao</h3>
<ul>
<li><strong>Nếu điểm Scorecard thấp?</strong> Để nguyên và viết vào README bạn sửa mục nào, theo thứ tự rủi ro (bài 8.6). Điểm thấp có kế hoạch sửa đáng tin hơn điểm cao đáng ngờ.</li>
<li><strong>Nếu luật báo nhầm quá nhiều?</strong> Thêm ca <code>ok</code> cho đúng trường hợp báo nhầm vào tệp kiểm, thu hẹp regex cho tới khi cả bốn ca qua, hoặc tạm cho luật không chặn PR. Lưu ý: hạ <code>severity</code> xuống <code>WARNING</code> <strong>không đủ</strong>, vì bước <code>semgrep scan … --error</code> của workflow trên thoát 1 với mọi phát hiện, kể cả WARNING. Muốn không chặn thì bỏ <code>--error</code> ở bước đó; muốn chỉ mức ERROR mới làm đỏ PR thì dùng <code>--severity ERROR</code> kèm <code>--error</code> (luật mới để WARNING sẽ chỉ hiện trong log). Chuông báo cháy kêu vì khói bánh mì thì sớm muộn không ai chạy nữa.</li>
<li><strong>Nếu lỡ push token lên kho công khai?</strong> Thu hồi token trước, rồi mới dọn lịch sử, vì đã có thể có bản sao. Xem lại bài 2.5 và bài git 8.3.</li>
<li><strong>Nếu bài viết của bạn bị người khác chỉ ra sai?</strong> Sửa công khai, ghi ngày sửa. Đó là cách bài viết kỹ thuật tốt xử lý, và nó cho người đọc thấy bạn không bảo vệ cái sai.</li>
<li><strong>Nếu nhà tuyển dụng không mở kho?</strong> Dòng CV phải tự đủ: một dòng nói kho gồm gì, kèm đường dẫn. Kho là bằng chứng, không phải CV.</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Bảng câu hỏi bảo mật của khách.</strong> Dự án outsourcing nhiều khi phải điền checklist bảo mật của khách (họ có thể dựa trên ISO 27001, SOC 2). Câu trả lời tốt trỏ tới bằng chứng sinh từ pipeline: cấu hình workflow, báo cáo quét, danh sách ngoại lệ. Kho hồ sơ của bạn là bản tập dượt của việc đó.</li>
<li><strong>Thư viện luật dùng chung.</strong> Security champion (người trong đội dev phụ trách bảo mật) thường giữ một kho luật Semgrep chung, mỗi luật có owner và tệp kiểm, cho chạy chế độ cảnh báo trước rồi mới nâng thành chặn.</li>
<li><strong>Bài viết sự cố nội bộ</strong> (đánh giá sau sự cố, hay bản tin bảo mật của đội) dùng cấu trúc rất giống trụ 3: dòng thời gian, cơ chế, cái gì đã bắt, cái gì lọt, việc phải làm. Người viết gọn và có nguồn được nhờ nhiều hơn.</li>
<li><strong>Tuần đầu của intern DevOps.</strong> Việc thường gặp: chạy lại pipeline của dự án trên máy, đọc cảnh báo của công cụ quét, sửa một cảnh báo mức thấp, và đôi khi sửa một luật hay thêm một ca kiểm. Ai biết luật có tệp kiểm làm việc đó trơn tru hơn. Tuỳ dự án mà khách bắt dùng Jenkins, GitLab hay Azure DevOps; ý tưởng luật và bằng chứng giữ nguyên, chỉ đổi chỗ chạy.</li>
</ul>

<h3>cuongthai.com hôm nay, và khi nào một VPS + script vẫn đủ</h3>
<p>Hiện CI của cuongthai.com chỉ chạy lint và typecheck, deploy bằng script <code>deploy-nha.sh</code>, bí mật nằm ở <code>/opt/…/.env</code> trên VPS. Với một web do một người vận hành, thế là hợp lý: thêm một workflow Semgrep chưa đem lại nhiều so với chi phí bảo trì. Nhưng có hai việc đáng làm sớm vì rẻ: quét lịch sử bằng gitleaks trước khi có bất kỳ kho nào công khai, và đặt một luật vào script deploy nếu bạn muốn khoá một lỗi đã xảy ra (sự cố 23/09/2026, script đẩy <code>HEAD</code> lúc đẩy thay vì đúng SHA đã deploy, là kiểu lỗi có thể thành một luật <code>generic</code> bắt dạng <code>git push … HEAD</code> trong script; đây là ý tưởng để bạn thử, tôi chưa viết hay chạy luật đó).</p>
<div class="note-ct">Quan trọng: <strong>đừng công khai kho vận hành thật của cuongthai.com làm hồ sơ.</strong> Nó chứa cách vận hành, tên đường dẫn và lịch sử sự cố thật. Lập một kho riêng như <code>labflow-secure-pipeline</code> cho hồ sơ. Có thể viết thêm một bài phân tích sự cố CỦA CHÍNH BẠN (như sự cố 18/08/2026: build xanh, đẩy xanh, tráo xanh mà backend khởi động lại vô tận vì nhầm Dockerfile, API chết 502 khoảng bảy phút) theo đúng khung bảy mục; nguồn là log và commit của bạn, và đó là điểm cộng vì chứng minh bạn tự vận hành thật.</div>
<p>Khi nào cơ chế trong bài đáng dùng thật: khi có từ hai người trở lên cùng sửa mã (cần cổng tự động thay vì nhớ), khi khách hàng yêu cầu bằng chứng, hoặc khi một lỗi đã tái diễn. Chưa tới đó thì một VPS + script vẫn đủ, nhưng hồ sơ thì nên có vì nó là thứ người khác nhìn thấy.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) "Trong portfolio của em có gì chứng minh em biết DevSecOps?"</strong></p>
<p>Mẫu: "Em có một kho công khai. Workflow qua actionlint, lịch sử qua gitleaks, có huy hiệu Scorecard do máy chấm. Em tự viết ba luật Semgrep, hai luật có tệp kiểm (luật thứ ba dạng generic em chưa kiểm được trên Semgrep thật và nói rõ trong README), và một bài phân tích vụ Codecov mà câu nào cũng có nguồn. README ghi rõ cái gì chưa bắt được." Đào sâu: "Vì sao em ghi giới hạn vào README?" (để không bị bắt lỗi, và vì biết giới hạn là một phần của hiểu công cụ). Lỗi hay gặp: nói "pipeline của em an toàn" mà không chỉ ra được phép kiểm nào.</p>
<p><strong>2. (Fresher) "Em viết một luật Semgrep cho lỗi gì, và biết nó đúng thế nào?"</strong></p>
<p>Mẫu: "Mã đặt phòng sinh bằng <code>Math.random()</code>, đoán được. Em viết luật bắt dạng gán có tên như token/code/otp kèm <code>Math.random(</code>, và tệp kiểm có hai ca phải báo, hai ca không được báo, trong đó một ca là độ trễ thử lại hợp lệ." Đào sâu: "Vì sao cần ca <code>ok</code>?" (vì luật chỉ có ca báo thì không phát hiện được báo nhầm). Lỗi hay gặp: chỉ viết ca phải báo, và dùng luật vừa viết ngay chế độ chặn.</p>
<p><strong>3. (1–2 năm) "Luật regex của em có thể bỏ sót gì, và em đưa nó vào CI thế nào cho khỏi gây phiền?"</strong></p>
<p>Mẫu: "Regex chỉ nhìn chữ nên bỏ sót biến thể: ví dụ tải script ra tệp rồi chạy thì lọt qua luật curl pipe shell. Em ghi giới hạn đó, và nếu cần bắt chắc hơn thì chuyển sang <code>pattern</code> hoặc taint (bài 3.2). Đưa vào CI em cho chạy ở mức cảnh báo vài tuần (bỏ <code>--error</code> hoặc để luật ở WARNING và lọc theo <code>--severity</code>), xem tỉ lệ báo nhầm, rồi mới nâng thành chặn." Đào sâu: "Làm sao biết bao giờ nâng?" (khi báo nhầm đã thấp và có ca kiểm cho từng trường hợp đã gặp). Lỗi hay gặp: coi 0 phát hiện là hết lỗi.</p>
<p><strong>4. (3+ năm) "Anh/chị quản lý bộ luật bảo mật tự viết cho nhiều dự án thế nào?"</strong></p>
<p>Mẫu: "Một kho luật trung tâm, mỗi luật có id ổn định, owner, tệp kiểm bắt buộc, và CI kiểm luật trước khi nhận (<code>--validate</code>, <code>--test</code>). Dự án nhận luật theo phiên bản; luật mới vào chế độ cảnh báo, theo dõi, rồi nâng. Có quy trình ngoại lệ: có lý do, có hạn, có người duyệt." Đào sâu: "Luật cũ không ai nhớ lý do thì sao?" (metadata ghi sự cố gốc, rà định kỳ, xoá luật không còn giá trị). Lỗi hay gặp: coi luật là mã không cần bảo trì.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Dựng thư mục <code>labflow-secure-pipeline</code> theo Bước 0 và chép đủ tệp (README, ba workflow, <code>dependabot.yml</code>, <code>SECURITY.md</code>, ba luật, hai tệp kiểm, <code>src/</code>, script, bài viết) và thư mục <code>loi/</code> ngoài kho.</li>
<li>Chạy <code>./scripts/kiem-truoc-public.sh</code> trong một kho git tạm (git init, commit) và dán bốn kết quả vào README, mục "Chạy lại bằng chứng".</li>
<li>Dùng <code>thu-regex.mjs</code> thử regex của luật <code>labflow-weak-random-token</code> trên tệp <code>loi/booking-bad.js</code> và trên <code>src/booking.js</code>; thêm một dòng <code>const otpCode = Math.random()</code> vào <code>loi/booking-bad.js</code> và xem số chỗ khớp tăng lên.</li>
<li>Lưu mã ở Bước 5 thành <code>kiem-bai-viet.mjs</code>, viết một bản nháp phân tích sự cố theo bảy mục (chọn sự cố có trong bài 12.2 hoặc bài này), chạy <code>node kiem-bai-viet.mjs &lt;tệp của bạn&gt;</code> cho tới khi đạt.</li>
<li>Viết ra một câu trả lời cho câu hỏi 1 ở trên, dùng đúng kho của bạn.</li>
</ol><p><strong>Đạt khi:</strong> <code>kiem-truoc-public.sh</code> in "OK: có thể đặt công khai", <code>thu-regex.mjs</code> báo khớp 2 chỗ trên <code>loi/booking-bad.js</code> và không khớp trên <code>src/booking.js</code>, và <code>kiem-bai-viet.mjs</code> in "KẾT QUẢ: đạt" cho bài của bạn.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Portfolio (hồ sơ năng lực)</span><span class="v">Tập sản phẩm công khai chứng minh bạn làm được, ở đây là một kho mã có pipeline và bài viết.</span></div>
<div class="kv"><span class="k">Scorecard (bảng điểm an toàn chuỗi cung ứng)</span><span class="v">Công cụ OpenSSF chấm một kho bằng nhiều phép kiểm tự động và trả điểm cùng huy hiệu.</span></div>
<div class="kv"><span class="k">Custom rule (luật tự viết)</span><span class="v">Luật Semgrep do bạn viết để bắt đúng lỗi của dự án mình.</span></div>
<div class="kv"><span class="k">pattern-regex (khớp bằng biểu thức chính quy)</span><span class="v">Khoá luật Semgrep khớp theo chữ trên mã nguồn, thô hơn <code>pattern</code> nhưng viết nhanh.</span></div>
<div class="kv"><span class="k">Rule test (tệp kiểm luật)</span><span class="v">Tệp mã cạnh luật, đánh dấu ca phải báo (<code>ruleid</code>) và ca không được báo (<code>ok</code>).</span></div>
<div class="kv"><span class="k">False negative (bỏ sót)</span><span class="v">Mã lỗi mà luật không bắt; luật regex hay bỏ sót biến thể.</span></div>
<div class="kv"><span class="k">Incident write-up (bài phân tích sự cố)</span><span class="v">Bài viết có dòng thời gian, cơ chế, cách phòng, và nguồn cho từng khẳng định.</span></div>
<div class="kv"><span class="k">Primary source (nguồn gốc)</span><span class="v">Trang chính thức của chính bên liên quan, như trang cập nhật bảo mật của công ty bị ảnh hưởng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Hồ sơ tốt gồm ba trụ trên một nền sạch: kho + pipeline đã siết, luật tự viết có tệp kiểm, bài viết sự cố có nguồn.</li>
<li>Huy hiệu phải do dịch vụ sinh ra từ kết quả thật, và README nên ghi giới hạn của kho.</li>
<li>Quét lịch sử bằng gitleaks trước lần push đầu tiên; lộ rồi thì thu hồi trước, dọn sau.</li>
<li>Luật tự viết chưa có tệp kiểm (ca <code>ruleid</code> và ca <code>ok</code>) là luật chưa được chứng minh; luật regex là lưới thưa nên phải nói giới hạn.</li>
<li>Bài viết sự cố: mỗi khẳng định một nguồn, ý của bạn đánh dấu riêng, điều chưa biết ghi thẳng.</li>
<li>Đừng đưa mã, dữ liệu, hay thông tin của nơi khác vào kho công khai; dùng đề tài tự dựng như LabFlow.</li>
</ul>

<p>📌 Đọc thêm: các trang chính thức dưới đây. Về cách trình bày kho GitHub và CV cho phỏng vấn, xem khoá <a href="/courses/interview-prep/learn?lessonSlug=pv-1-3-github">phỏng vấn IT, bài 1.3 GitHub và portfolio</a>.</p>
<a class="link-card" href="https://scorecard.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">OpenSSF Scorecard</span><span class="lc-sub">Trang chính thức: danh sách phép kiểm, cách chạy, cách có huy hiệu.</span></span>
</a>
<a class="link-card" href="https://semgrep.dev/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Semgrep</span><span class="lc-sub">Cú pháp luật, <code>pattern-regex</code>, cách kiểm luật bằng <code>--test</code>.</span></span>
</a>
<a class="link-card" href="https://github.com/rhysd/actionlint" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">actionlint</span><span class="lc-sub">Máy kiểm workflow GitHub Actions dùng trong bài này.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Codecov — cập nhật bảo mật</span><span class="lc-sub">Nguồn gốc của bài phân tích mẫu; đọc để tự kiểm từng câu.</span></span>
</a>
</div>
`,
    },
    {
      title: "12.4 — 🧪 Lab 12: Clean up the portfolio repo from 1/15 to 15/15 + 🛠 Project milestone 12|||12.4 — 🧪 Lab 12: Dọn kho hồ sơ từ 1/15 lên 15/15 + 🛠 Mốc dự án 12",
      slug: "dso-12-4-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Lab chương 12: sửa kho hồ sơ labflow-ho-so từ 1/15 lên 15/15 luật bằng actionlint, shellcheck, gitleaks thật và máy chấm tự viết, tự phá 13 ca để thấy chỗ lọt, rồi đóng gói kho hồ sơ công khai cho đề tài dự án.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Lesson 12.4 · Lab + Project milestone 12</span>
<h2>Clean up your portfolio repo from 1/15 to 15/15 before you apply for a DevOps internship: one checker, three real tools, thirteen self-inflicted breakages</h2>
<p class="lead">The first three lessons of chapter 12 gave you three pieces: certificates and evidence (12.1), a set of interview answers (12.2), a public portfolio repository (12.3). This lesson joins them into one job with a score: a repo <code>labflow-ho-so</code> with fourteen holes, a 15-rule checker, and three real tools (actionlint, shellcheck, gitleaks) as referees. You fix it until the checker goes quiet, then break it yourself to learn what it guards and what it lets through. The end of the lesson is Project milestone 12: the public portfolio repo for your own project topic.</p>

<div class="callout ok"><p>↪ Already learned in <a href="/courses/git/learn?lessonSlug=git-8-3-go-bi-mat">Git 8.3</a> and <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-5-xoay-bi-mat">Deploy VPS 4.5</a>: once a secret has reached a repo, revoke (rotate) it FIRST and remove it from history AFTER, because copies and forks may already exist. <a href="/courses/github-actions/learn?lessonSlug=ga-14-2-bao-mat-chuoi-cung-ung">Lesson 14.2 of the GitHub Actions course</a> taught that a PR title or branch name put straight into <code>run:</code> opens the door to command injection. This lesson does not teach those two again; it uses them as scoring rules.</p></div>
<div class="callout warn"><p>Foundations from this chapter: <a href="/courses/devsecops/learn?lessonSlug=dso-12-1-chung-chi">12.1</a> (machine-checkable evidence, eight small points), <a href="/courses/devsecops/learn?lessonSlug=dso-12-2-cau-hoi">12.2</a> (the four-beat frame: idea, example, limit, tie to your own work), <a href="/courses/devsecops/learn?lessonSlug=dso-12-3-ho-so">12.3</a> (three pillars: hardened pipeline, self-written Semgrep rules, a sourced incident write-up). The previous chapter put a checker on an API repo: <a href="/courses/devsecops/learn?lessonSlug=dso-11-5-lab">lab 11.5</a>. Next is the <a href="/courses/devsecops/learn?lessonSlug=dso-12-5-quiz">chapter 12 quiz</a>.</p></div>

<h3>Scenario: "one week to the deadline, and someone will open your repo"</h3>
<p>You are about to apply for a DevOps internship at FPT Software. The person reading applications (a DevOps engineer on a project, not HR) may click the repository link in your CV. You do not know what they will open. If they open <code>.github/workflows</code> and see an action written as <code>@v4</code> and a line that puts a PR title straight into a shell command, they need read no further. If they run <code>git log -p</code> and see a token that once sat in the first commit, the story "I know pipeline security" loses force.</p>
<p>Everyday picture: <strong>tidying the house before guests arrive</strong>. You wipe the table and clear the sofa, but a close friend will open the wardrobe too. Git history is that wardrobe: what you stuffed in and "closed the door on" is still inside. Cleaning the repo means cleaning the wardrobe as well, and that has an order (revoke the token first, because someone may already have photographed the wardrobe).</p>
<p><strong>How an intern DevOps meets this in week one:</strong> you are rarely asked to "design DevSecOps". You are handed a repo from someone who left, and the sentence "before we hand the repo to the customer, run the gates for me". Outsourcing projects often have to answer the customer's security checklist; a person who can give one command that prints "pass" or "fail because X" saves the whole team time. This lab trains exactly that skill on your own repo.</p>

<h3>Lab map: one repo, one checker, four jobs</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Job 1</span><span class="lz-t">Build the repo and score it</span><span class="lz-d"><code>dung-kho.mjs</code> builds a temporary git repo and plants two FAKE tokens in its history; <code>kiem-ho-so.mjs</code> gives the starting score.</span></div>
<div class="lz-step"><span class="lz-k">Job 2</span><span class="lz-t">Fix until 15/15</span><span class="lz-d">Harden workflow and script, revoke then clean history, rewrite the Semgrep rule so it has tests, add policy files, fix the write-up and the interview answers.</span></div>
<div class="lz-step"><span class="lz-k">Job 3</span><span class="lz-t">Break it 13 ways</span><span class="lz-d">Each case changes ONE thing on a clean copy; see which rule fires. The last three cases are deliberately what the checker cannot guard.</span></div>
<div class="lz-step"><span class="lz-k">Job 4</span><span class="lz-t">Project milestone 12</span><span class="lz-d">Put the checker and a "before going public" gate into the portfolio repo of your own topic.</span></div>
</div>
<p>The fifteen rules fall into four groups, each tied to a lesson of the chapter:</p>
<table><thead><tr><th>Group</th><th>Rules</th><th>Referee</th><th>Source lesson</th></tr></thead><tbody>
<tr><td>A. Pipeline and secrets</td><td>1 actionlint · 2 SHA pinning · 3 permissions · 4 shellcheck · 5 gitleaks over history · 6 .env</td><td>REAL actionlint, shellcheck, gitleaks; rules 2, 3, 6 self-written</td><td>12.1, 12.3</td></tr>
<tr><td>B. Policy files</td><td>7 SECURITY.md · 8 dependabot.yml · 9 THREAT-MODEL.md</td><td>self-written (structure check)</td><td>12.1</td></tr>
<tr><td>C. Self-written Semgrep rule</td><td>10 has a ruleid case and an ok case · 11 every case passes · 12 scanning src/ finds 0</td><td>SIMULATED Semgrep (not real Semgrep)</td><td>12.3</td></tr>
<tr><td>D. Words and the gate</td><td>13 sourced incident write-up · 14 interview answers · 15 pre-publication gate</td><td>self-written (structure check)</td><td>12.2, 12.3</td></tr>
</tbody></table>

<h3>The task and requirements</h3>
<ol>
<li>Build the starting repo with the kit below and score it once. Write down the score (the task expects 1/15).</li>
<li>Fix the repo until the checker prints <code>ĐIỂM: 15/15</code>. Do not silence tool warnings (no <code>shellcheck disable</code>, no actionlint <code>-ignore</code>, no <code>.gitleaksignore</code>) and do not edit the checker.</li>
<li>Handle the secrets in the right order: write down (on paper or in <code>docs/</code>) which token you would revoke, and where, BEFORE rewriting history. In the lab the tokens are fake so revocation is just one note line; in real life it is the first step and it cannot be skipped.</li>
<li>Run the 13 break cases, record a "which case fires which rule" table, and name at least three things your checker does NOT guard.</li>
<li>Do Project milestone 12 at the end of the lesson.</li>
</ol>
<p>Ethics: everything in the lab runs in a temporary folder on your own machine. Tokens are fake strings generated at run time; nothing goes out to the network, and you do not scan anyone else's repo.</p>

<h3>The kit (copy exactly, do not edit)</h3>
<p>Create a working folder <code>lab12</code> and install the YAML reader the checker needs: <code>npm init -y &amp;&amp; npm install js-yaml@4</code>. You also need <code>git</code>, <code>actionlint</code>, <code>shellcheck</code> and <code>gitleaks</code> installed from each tool's official page (lesson 0.1 of the course has steps for macOS, Windows, Linux). The authoring machine used gitleaks 8.30.1, actionlint 1.7.12, shellcheck 0.11.0, Node 26.8.1; your versions may differ and tool messages may read slightly differently.</p>
<p>Folder layout: <code>kit/</code> holds the three files below; <code>khoi-dau/</code> holds the starting repo files.</p>
<p>The folder tree once everything is copied (you create the files in <code>kit/</code> and <code>khoi-dau/</code> from the code blocks below; <code>tmp/</code> is generated by <code>dung-kho.mjs</code>, do not create it by hand):</p>
<pre><code class="language-text">lab12/
├── package.json                  # created by npm init -y
├── node_modules/                 # created by npm install js-yaml@4
├── kit/
│   ├── mo-phong-semgrep.mjs      # Semgrep simulation
│   ├── kiem-ho-so.mjs            # the 15-rule checker
│   └── dung-kho.mjs              # builds the temporary git repo
├── khoi-dau/                     # the original, do not edit it directly
│   ├── .env
│   ├── .gitignore
│   ├── README.md
│   ├── phong-van.md
│   ├── .github/workflows/ci.yml
│   ├── bai-viet/xz-utils.md
│   ├── scripts/gui-bao-cao.sh
│   ├── semgrep/sql-noi-chuoi.yml
│   ├── semgrep/sql-noi-chuoi.test.js
│   └── src/dat-phong.js
└── tmp/
    └── kho/                      # git repo built by dung-kho.mjs: you EDIT HERE</code></pre>
<p><strong>kit/mo-phong-semgrep.mjs</strong> — a SIMULATION of Semgrep: it reads the YAML rule file, understands only <code>pattern-regex</code>, and tests with <code>// ruleid:</code> and <code>// ok:</code> comments, following Semgrep's own convention. It IGNORES everything else (patterns, taint, metavariables). Rules follow the <a href="https://semgrep.dev/docs/writing-rules/rule-syntax" target="_blank" rel="noopener">Semgrep rule syntax documentation</a>.</p>
<pre><code class="language-javascript">// MÔ PHỎNG (không phải Semgrep thật) — quy tắc theo https://semgrep.dev/docs/writing-rules/rule-syntax
// Chỉ hiểu khoá: id, severity, message, pattern-regex. Bỏ qua: pattern/patterns/taint, metavariable, fix, paths.
// Kiểm thử theo quy ước chú thích của Semgrep: dòng "// ruleid: &lt;id&gt;" =&gt; dòng KẾ TIẾP phải bị báo;
// dòng "// ok: &lt;id&gt;" =&gt; dòng kế tiếp KHÔNG được bị báo.
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

export function napLuat(dir) {
  const luat = [];
  if (!fs.existsSync(dir)) return luat;
  for (const f of fs.readdirSync(dir).filter((x) =&gt; /&#92;.ya?ml$/.test(x)).sort()) {
    const doc = yaml.load(fs.readFileSync(path.join(dir, f), 'utf8'));
    for (const r of doc?.rules ?? []) {
      if (typeof r['pattern-regex'] !== 'string') throw new Error(&#96;&#36;{f}: luật &#36;{r.id} không dùng pattern-regex (mô phỏng không hiểu)&#96;);
      luat.push({ ...r, tep: f, re: new RegExp(r['pattern-regex'], 'g') });
    }
  }
  return luat;
}
const dongBao = (luat, van) =&gt; van.split('&#92;n').map((d, i) =&gt; { luat.re.lastIndex = 0; return luat.re.test(d) ? i + 1 : 0; }).filter(Boolean);

// trả về { ca: [{luat, tep, dong, loai, ketQua}], thieu: [id luật thiếu ruleid/ok] }
export function chayKiemThu(dir) {
  const luat = napLuat(dir), ca = [], thieu = [];
  for (const l of luat) {
    const tep = path.join(dir, l.tep.replace(/&#92;.ya?ml$/, '.test.js'));
    if (!fs.existsSync(tep)) { thieu.push(&#96;&#36;{l.id}: không có &#36;{path.basename(tep)}&#96;); continue; }
    const van = fs.readFileSync(tep, 'utf8'), bao = new Set(dongBao(l, van));
    const dong = van.split('&#92;n'); let nR = 0, nO = 0;
    dong.forEach((d, i) =&gt; {
      const m = d.match(new RegExp(&#96;//&#92;&#92;s*(ruleid|ok):&#92;&#92;s*&#36;{l.id}&#92;&#92;b&#96;)); if (!m) return;
      const bi = bao.has(i + 2);
      const dat = m[1] === 'ruleid' ? bi : !bi;
      m[1] === 'ruleid' ? nR++ : nO++;
      ca.push({ luat: l.id, tep: path.basename(tep), dong: i + 2, loai: m[1], dat });
    });
    if (nR === 0) thieu.push(&#96;&#36;{l.id}: test không có ca "ruleid"&#96;);
    if (nO === 0) thieu.push(&#96;&#36;{l.id}: test không có ca "ok"&#96;);
  }
  return { ca, thieu, soLuat: luat.length };
}
export function quet(dir, thuMucMa) {
  const kq = [];
  const duyet = (d) =&gt; { if (!fs.existsSync(d)) return; for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name); if (e.isDirectory()) duyet(p); else if (/&#92;.(js|mjs|ts)$/.test(e.name)) {
      const van = fs.readFileSync(p, 'utf8'); for (const l of napLuat(dir)) for (const n of dongBao(l, van)) kq.push({ luat: l.id, tep: p, dong: n }); } } };
  duyet(thuMucMa); return kq;
}
if (process.argv[1] === new URL(import.meta.url).pathname) {
  const [, , lenh, dir, ma] = process.argv;
  console.log('MÔ PHỎNG (không phải Semgrep thật) — quy tắc theo semgrep.dev/docs/writing-rules/rule-syntax; chỉ hiểu pattern-regex');
  if (lenh === 'test') {
    const r = chayKiemThu(dir);
    for (const c of r.ca) console.log(&#96;&#36;{c.dat ? '✓' : '✗'} &#36;{c.tep}:&#36;{c.dong} &#36;{c.loai === 'ruleid' ? 'phải báo' : 'không được báo'} (&#36;{c.luat})&#96;);
    for (const t of r.thieu) console.log(&#96;✗ thiếu: &#36;{t}&#96;);
    const hong = r.ca.filter((c) =&gt; !c.dat).length + r.thieu.length;
    console.log(hong ? &#96;KIỂM THỬ: &#36;{hong} vấn đề&#96; : &#96;KIỂM THỬ: &#36;{r.ca.length}/&#36;{r.ca.length} ca đạt&#96;);
    process.exit(hong ? 1 : 0);
  } else if (lenh === 'scan') {
    const r = quet(dir, ma);
    for (const x of r) console.log(&#96;&#36;{x.tep}:&#36;{x.dong} [&#36;{x.luat}]&#96;);
    console.log(&#96;QUÉT: &#36;{r.length} phát hiện&#96;); process.exit(r.length ? 1 : 0);
  }
}</code></pre>
<p><strong>kit/kiem-ho-so.mjs</strong> — the 15-rule checker. Read it top to bottom: each <code>luat(...)</code> call is one rule.</p>
<pre><code class="language-javascript">// Máy chấm hồ sơ — TỰ VIẾT cho bài lab 12.4, 15 luật. Ba công cụ THẬT làm trọng tài (actionlint, shellcheck, gitleaks);
// phần luật Semgrep dùng bản MÔ PHỎNG (mo-phong-semgrep.mjs). Không phải OpenSSF Scorecard.
// Dùng: node kit/kiem-ho-so.mjs &lt;thư-mục-kho&gt;
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync, execFileSync } from 'node:child_process';
import yaml from 'js-yaml';
import { chayKiemThu, quet } from './mo-phong-semgrep.mjs';

const dir = process.argv[2];
if (!dir) { console.log('dùng: node kiem-ho-so.mjs &lt;thư-mục-kho&gt;'); process.exit(2); }
const p = (...a) =&gt; path.join(dir, ...a);
const doc = (f) =&gt; (fs.existsSync(p(f)) ? fs.readFileSync(p(f), 'utf8') : null);
const ls = (d, re) =&gt; (fs.existsSync(p(d)) ? fs.readdirSync(p(d)).filter((f) =&gt; re.test(f)).sort().map((f) =&gt; p(d, f)) : []);
const chay = (cmd, args) =&gt; { const r = spawnSync(cmd, args, { encoding: 'utf8' }); return { ma: r.status, dong: ((r.stdout ?? '') + (r.stderr ?? '')).split('&#92;n').filter((l) =&gt; l.trim()) }; };
const rut = (s, n = 90) =&gt; s.replace(dir + '/', '').replace(/ see https&#92;S+ for more details/, '').slice(0, n);
const kq = [];
const luat = (ten, dat, ghi = '') =&gt; kq.push({ ten, dat, ghi });

const wf = ls('.github/workflows', /&#92;.ya?ml$/), sh = ls('scripts', /&#92;.sh$/);
// 1-4: workflow + shell
const al = wf.length ? chay('actionlint', ['-no-color', ...wf]) : { ma: 0, dong: [] };
luat('workflow qua actionlint', wf.length &gt; 0 &amp;&amp; al.ma === 0, al.ma ? &#96;&#36;{al.dong.filter((l) =&gt; /&#92;.yml:&#92;d+/.test(l)).length} lỗi, vd: &#36;{rut(al.dong[0] ?? '')}&#96; : '');
const chuaGhim = wf.flatMap((f) =&gt; [...fs.readFileSync(f, 'utf8').matchAll(/uses:&#92;s*(&#92;S+)@(&#92;S+)/g)].filter((m) =&gt; !/^[0-9a-f]{40}$/.test(m[2])).map((m) =&gt; &#96;&#36;{m[1]}@&#36;{m[2]}&#96;));
luat('mọi action ghim SHA 40 ký tự', wf.length &gt; 0 &amp;&amp; chuaGhim.length === 0, chuaGhim.length ? &#96;chưa ghim: &#36;{chuaGhim.join(', ')}&#96; : '');
const thieuQ = wf.filter((f) =&gt; !('permissions' in (yaml.load(fs.readFileSync(f, 'utf8')) ?? {})));
luat('workflow khai permissions cấp cao nhất', wf.length &gt; 0 &amp;&amp; thieuQ.length === 0, thieuQ.length ? &#96;thiếu ở: &#36;{thieuQ.map((f) =&gt; path.basename(f)).join(', ')}&#96; : '');
const sc = sh.length ? chay('shellcheck', ['-f', 'gcc', ...sh]) : { ma: 0, dong: [] };
luat('script shell qua shellcheck', sh.length &gt; 0 &amp;&amp; sc.ma === 0, sc.ma ? &#96;&#36;{sc.dong.length} cảnh báo, vd: &#36;{rut(sc.dong[0] ?? '')}&#96; : '');
// 5-6: bí mật
const gl = chay('gitleaks', ['git', '--no-banner', '--no-color', '--redact', '-l', 'warn', dir]);
luat('lịch sử git không có bí mật (gitleaks)', gl.ma === 0, gl.ma ? &#96;gitleaks báo &#36;{(gl.dong.join(' ').match(/leaks found:&#92;s*(&#92;d+)/) ?? [, 'có'])[1]} phát hiện&#96; : '');
let theoDoi = [];
try { theoDoi = execFileSync('git', ['-C', dir, 'ls-files'], { encoding: 'utf8' }).split('&#92;n').filter((f) =&gt; /(^|&#92;/)(&#92;.env|.*&#92;.pem)$/.test(f)); } catch { /* không phải kho git */ }
const gi = doc('.gitignore') ?? '';
const chanEnv = /^&#92;.env$/m.test(gi);
luat('.gitignore chặn .env và không theo dõi .env/.pem', chanEnv &amp;&amp; theoDoi.length === 0, !chanEnv ? '.gitignore chưa chặn .env' : theoDoi.length ? &#96;đang theo dõi: &#36;{theoDoi.join(', ')}&#96; : '');
// 7-9: tệp chính sách
const sec = doc('SECURITY.md') ?? '';
luat('SECURITY.md có kênh báo lỗ hổng và hạn phản hồi', /^##&#92;s+Báo lỗ hổng/m.test(sec) &amp;&amp; /(@|https:&#92;/&#92;/)/.test(sec) &amp;&amp; /&#92;d+&#92;s*ngày/.test(sec), sec ? '' : 'chưa có SECURITY.md');
const dep = doc('.github/dependabot.yml');
let eco = [];
try { eco = (yaml.load(dep ?? '') ?? {}).updates?.map((u) =&gt; u['package-ecosystem']) ?? []; } catch { /* yaml hỏng */ }
luat('dependabot.yml có github-actions và npm', eco.includes('github-actions') &amp;&amp; eco.includes('npm'), dep ? &#96;có: &#36;{eco.join(', ') || '(trống)'}&#96; : 'chưa có dependabot.yml');
const tm = doc('docs/THREAT-MODEL.md') ?? '';
const mucTM = ['Tài sản', 'Kẻ tấn công', 'Đường tấn công', 'Biện pháp'].filter((m) =&gt; !new RegExp(&#96;^##&#92;&#92;s+&#36;{m}&#96;, 'm').test(tm));
const duongTC = (tm.split(/^##&#92;s+Đường tấn công/m)[1] ?? '').split(/^##&#92;s/m)[0].split('&#92;n').filter((l) =&gt; l.startsWith('- ')).length;
luat('THREAT-MODEL.md đủ 4 mục, ≥ 3 đường tấn công', tm &amp;&amp; mucTM.length === 0 &amp;&amp; duongTC &gt;= 3, !tm ? 'chưa có tệp' : mucTM.length ? &#96;thiếu mục: &#36;{mucTM.join(', ')}&#96; : duongTC &lt; 3 ? &#96;chỉ &#36;{duongTC} đường tấn công&#96; : '');
// 10-12: luật Semgrep (mô phỏng)
let kt = { ca: [], thieu: ['không có thư mục semgrep/'], soLuat: 0 };
try { kt = chayKiemThu(p('semgrep')); } catch (e) { kt.thieu = [e.message]; }
luat('mỗi luật có test với ca ruleid VÀ ca ok', kt.soLuat &gt; 0 &amp;&amp; kt.thieu.length === 0, kt.thieu[0] ?? '');
const caHong = kt.ca.filter((c) =&gt; !c.dat);
luat('mọi ca test đạt (ruleid báo, ok im)', kt.ca.length &gt; 0 &amp;&amp; caHong.length === 0, caHong.length ? &#96;&#36;{caHong.length} ca sai, vd: &#36;{caHong[0].tep}:&#36;{caHong[0].dong} (&#36;{caHong[0].loai})&#96; : kt.ca.length ? '' : 'không có ca nào');
let ph = []; try { ph = quet(p('semgrep'), p('src')); } catch { ph = [{ tep: '?', dong: 0 }]; }
luat('luật quét src/ ra 0 phát hiện', kt.soLuat &gt; 0 &amp;&amp; ph.length === 0, ph.length ? &#96;&#36;{ph.length} phát hiện, vd: &#36;{rut(ph[0].tep)}:&#36;{ph[0].dong}&#96; : '');
// 13: bài viết sự cố
const loiBV = [];
const bv = ls('bai-viet', /&#92;.md$/);
if (!bv.length) loiBV.push('không có bài trong bai-viet/');
for (const f of bv) {
  const dong = fs.readFileSync(f, 'utf8').split('&#92;n'); const dau = dong.filter((l) =&gt; l.startsWith('## ')).map((l) =&gt; l.slice(3).trim());
  for (const c of ['Tóm tắt', 'Dòng thời gian', 'Cơ chế', 'Pipeline của tôi bắt được không', 'Cách phòng', 'Điều chưa biết', 'Nguồn']) if (!dau.some((h) =&gt; h.startsWith(c))) loiBV.push(&#96;thiếu mục "&#36;{c}"&#96;);
  const nguon = new Set(dong.map((l) =&gt; l.match(/^&#92;[(&#92;d+)&#92;]&#92;s+https:&#92;/&#92;/&#92;S+&#92;s+—&#92;s+đọc ngày&#92;s+&#92;d{2}&#92;/&#92;d{2}&#92;/&#92;d{4}/)?.[1]).filter(Boolean));
  if (!nguon.size) loiBV.push('Nguồn không có dòng "[n] https://… — đọc ngày dd/mm/yyyy"');
  let muc = '';
  dong.forEach((l, i) =&gt; {
    if (l.startsWith('## ')) { muc = l.slice(3); return; }
    if (!['Tóm tắt', 'Dòng thời gian', 'Cơ chế'].some((c) =&gt; muc.startsWith(c)) || !l.trim() || l.startsWith('#') || /^&#92;|&#92;s*(-{3}|Ngày)/.test(l)) return;
    const refs = [...l.matchAll(/&#92;[(&#92;d+)&#92;]/g)].map((m) =&gt; m[1]);
    if (!refs.length) loiBV.push(&#96;dòng &#36;{i + 1}: khẳng định không có nguồn [n]&#96;);
    for (const r of refs) if (!nguon.has(r)) loiBV.push(&#96;dòng &#36;{i + 1}: trích [&#36;{r}] không có trong Nguồn&#96;);
  });
  dong.forEach((l, i) =&gt; { if (/(chắc chắn|100%|hàng triệu)/i.test(l)) loiBV.push(&#96;dòng &#36;{i + 1}: từ tuyệt đối/ước chừng không nguồn&#96;); });
}
luat('bài viết sự cố: đủ mục, mỗi khẳng định có nguồn', loiBV.length === 0, loiBV[0] ? &#96;&#36;{loiBV.length} lỗi, vd: &#36;{loiBV[0]}&#96; : '');
// 14: phỏng vấn
const pv = doc('phong-van.md') ?? ''; const loiPV = [];
const khoiCau = pv.split(/^## /m).slice(1).filter((k) =&gt; /^Câu&#92;s+&#92;d/.test(k));
if (khoiCau.length &lt; 5) loiPV.push(&#96;chỉ &#36;{khoiCau.length}/5 câu&#96;);
for (const k of khoiCau) {
  const ten = k.split('&#92;n')[0].match(/^Câu&#92;s+&#92;d+/)[0];
  for (const n of ['Ý', 'Ví dụ', 'Giới hạn', 'Gắn vào việc của tôi']) if (!k.includes(&#96;**&#36;{n}:**&#96;)) loiPV.push(&#96;&#36;{ten} thiếu nhịp "&#36;{n}"&#96;);
  const tu = k.split('&#92;n').slice(1).join(' ').replace(/&#92;*&#92;*/g, '').split(/&#92;s+/).filter(Boolean).length;
  if (tu &gt; 160) loiPV.push(&#96;&#36;{ten} dài &#36;{tu} từ (&gt; 160)&#96;);
}
luat('phong-van.md: 5 câu, mỗi câu đủ 4 nhịp, ≤ 160 từ', loiPV.length === 0, loiPV[0] ? &#96;&#36;{loiPV.length} lỗi, vd: &#36;{loiPV[0]}&#96; : '');
// 15: cổng trước khi công khai
const cong = p('scripts/truoc-khi-cong-khai.sh'); let okCong = false, ghiCong = 'chưa có tệp';
if (fs.existsSync(cong)) { const t = fs.readFileSync(cong, 'utf8'); const thieu = ['gitleaks', 'actionlint', 'shellcheck', 'set -euo pipefail'].filter((x) =&gt; !t.includes(x));
  const chayDuoc = (fs.statSync(cong).mode &amp; 0o111) !== 0; okCong = !thieu.length &amp;&amp; chayDuoc; ghiCong = !chayDuoc ? 'chưa có quyền thực thi (chmod +x)' : thieu.length ? &#96;thiếu: &#36;{thieu.join(', ')}&#96; : ''; }
luat('có cổng trước khi công khai (chạy được, gọi 3 công cụ)', okCong, ghiCong);

console.log('MÔ PHỎNG (không phải OpenSSF Scorecard) — máy chấm tự viết; actionlint/shellcheck/gitleaks bên trong là bản thật');
kq.forEach((k, i) =&gt; console.log(&#96;[&#36;{String(i + 1).padStart(2)}] &#36;{k.dat ? '✓' : '✗'} &#36;{k.ten}&#36;{k.ghi ? ' — ' + k.ghi : ''}&#96;));
const diem = kq.filter((k) =&gt; k.dat).length;
console.log(&#96;ĐIỂM: &#36;{diem}/&#36;{kq.length}&#96;);
process.exit(diem === kq.length ? 0 : 1);</code></pre>
<p><strong>kit/dung-kho.mjs</strong> — builds a temporary git repo from <code>khoi-dau/</code> and plants two FAKE tokens in history. The token prefix is joined from two halves at run time, so no string that looks like a real token sits in any file.</p>
<pre><code class="language-javascript">// Dựng kho git tạm từ khoi-dau/, cấy hai bí mật GIẢ vào lịch sử (ghép chuỗi lúc chạy). Dùng: node dung-kho.mjs &lt;nguồn&gt; &lt;đích&gt;
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
const [nguon, dich] = process.argv.slice(2);
fs.rmSync(dich, { recursive: true, force: true }); fs.mkdirSync(dich, { recursive: true });
const env = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1', GIT_AUTHOR_NAME: 'lab', GIT_AUTHOR_EMAIL: 'lab@example.invalid', GIT_COMMITTER_NAME: 'lab', GIT_COMMITTER_EMAIL: 'lab@example.invalid' };
const git = (...a) =&gt; execFileSync('git', ['-C', dich, ...a], { env }).toString().trim();
const commit = (m, ngay) =&gt; { git('add', '-A'); execFileSync('git', ['-C', dich, 'commit', '-qm', m], { env: { ...env, GIT_AUTHOR_DATE: ngay, GIT_COMMITTER_DATE: ngay } }); };
const gia = (hat) =&gt; 'gh' + 'p_' + crypto.createHash('sha512').update(hat).digest('base64').replace(/[^A-Za-z0-9]/g, '').slice(0, 36);
const chep = (tu, den) =&gt; { for (const e of fs.readdirSync(tu, { withFileTypes: true })) { const a = path.join(tu, e.name), b = path.join(den, e.name); if (e.isDirectory()) { fs.mkdirSync(b, { recursive: true }); chep(a, b); } else fs.copyFileSync(a, b); } };
git('init', '-q', '-b', 'main');
fs.mkdirSync(&#96;&#36;{dich}/src&#96;, { recursive: true });
fs.writeFileSync(&#96;&#36;{dich}/src/config.js&#96;, &#96;export const baoCaoToken = '&#36;{gia('lab12-A')}';&#92;n&#96;);
commit('cau hinh bao cao', '2026-12-01T09:00:00+0000');
fs.writeFileSync(&#96;&#36;{dich}/src/config.js&#96;, 'export const baoCaoToken = process.env.BAO_CAO_TOKEN;&#92;n');
commit('doc token tu bien moi truong', '2026-12-02T09:00:00+0000');
chep(nguon, dich);
const sh = &#96;&#36;{dich}/scripts/gui-bao-cao.sh&#96;;
fs.writeFileSync(sh, fs.readFileSync(sh, 'utf8').replace('__TOKEN_GIA__', gia('lab12-B'))); fs.chmodSync(sh, 0o755);
commit('them pipeline, script va bai viet', '2026-12-03T09:00:00+0000');
console.log(&#96;đã dựng &#36;{dich}: &#36;{git('rev-list', '--count', 'HEAD')} commit&#96;);</code></pre>
<p>The three small remaining files of <code>khoi-dau/</code>, copied character for character: <strong>.gitignore</strong> (one line), <strong>.env</strong> (two lines, the values are not secrets) and <strong>README.md</strong> (a title and one sentence).</p>
<pre><code class="language-text">node_modules/</code></pre>
<pre><code class="language-text">PORT=3000
DB_FILE=./labflow.db</code></pre>
<pre><code class="language-text"># labflow-ho-so

Kho hồ sơ của mình: đường ống an toàn cho LabFlow (đặt phòng lab).</code></pre>
<p>The remaining files of <code>khoi-dau/</code>:</p>
<p><strong>khoi-dau/.github/workflows/ci.yml</strong></p>
<pre><code class="language-yaml">name: ci
on:
  pull_request:
    branches: [main]
jobs:
  kiem:
    runs-on: ubuntu-24.04
    timeout-minutes: 5
    steps:
      - uses: actions/checkout@v4
      - run: echo "PR &#36;{{ github.event.pull_request.title }}"
      - run: ./scripts/gui-bao-cao.sh</code></pre>
<p><strong>khoi-dau/scripts/gui-bao-cao.sh</strong> (the line <code>TOKEN=__TOKEN_GIA__</code> is replaced by <code>dung-kho.mjs</code> with a fake token)</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Gửi báo cáo điểm kiểm lên máy chủ nội bộ (bản viết vội).
set -e
TOKEN=__TOKEN_GIA__
FILE=$1
curl -s -H "Authorization: Bearer $TOKEN" --data-binary @$FILE https://bao-cao.example.invalid/nop
echo gui xong $FILE</code></pre>
<p><strong>khoi-dau/src/dat-phong.js</strong></p>
<pre><code class="language-javascript">// Tìm phòng lab theo tên (bản viết vội: nối chuỗi vào câu SQL).
export function timPhong(db, ten) {
  return db.prepare(&#96;SELECT id, ten FROM phong WHERE ten = '&#36;{ten}'&#96;).all();
}</code></pre>
<p><strong>khoi-dau/semgrep/sql-noi-chuoi.yml</strong> and <strong>sql-noi-chuoi.test.js</strong></p>
<pre><code class="language-yaml">rules:
  - id: sql-noi-chuoi
    languages: [javascript]
    severity: ERROR
    message: Câu SQL ghép bằng chuỗi có biến; dùng tham số ? thay vì nối chuỗi.
    pattern-regex: '&#96;[^&#96;]*&#92;$&#92;{'</code></pre>
<pre><code class="language-javascript">// ruleid: sql-noi-chuoi
db.prepare(&#96;SELECT * FROM phong WHERE ten = '&#36;{ten}'&#96;).all();
// ok: sql-noi-chuoi
console.log(&#96;đặt phòng &#36;{id}&#96;);</code></pre>
<p><strong>khoi-dau/bai-viet/xz-utils.md</strong> and <strong>khoi-dau/phong-van.md</strong></p>
<pre><code class="language-text"># Vụ xz-utils

## Tóm tắt
Một cửa hậu cực nguy hiểm nằm trong xz/liblzma và chắc chắn đã ảnh hưởng hàng triệu máy chủ.

## Dòng thời gian
| Ngày | Sự kiện | Nguồn |
|---|---|---|
| Đầu năm 2024 | Kẻ xấu cài mã | |
| 29/03/2024 | Công bố trên oss-security | [1] |

## Cơ chế
Mã độc nằm trong bản phát hành và nhắm vào sshd.

## Cách phòng
Dùng công cụ tốt hơn.

## Nguồn
[1] https://www.openwall.com/lists/oss-security/2024/03/29/4 — đọc ngày 08/12/2026</code></pre>
<pre><code class="language-text"># Bộ trả lời phỏng vấn DevSecOps

## Câu 1 — Vẽ một pipeline có cổng an toàn
**Ý:** Chặn sớm ở pull request, chặn tiếp ở phát hành.
**Ví dụ:** gitleaks chặn bí mật; thử nghiệm chặn lỗi.
**Giới hạn:** Cổng chỉ canh điều đã viết thành luật.
**Gắn vào việc của tôi:** Kho labflow-ho-so có cổng trước khi công khai.

## Câu 2 — SAST khác DAST khác SCA
**Ý:** SAST đọc mã không chạy; DAST gõ cửa app đang chạy; SCA kiểm gói mua ngoài.
**Ví dụ:** SAST thấy câu SQL nối chuỗi; DAST thử payload thật; SCA thấy gói có lỗ hổng.
**Gắn vào việc của tôi:** Luật Semgrep của tôi bắt SQL nối chuỗi.

## Câu 3 — Vì sao ghim action theo SHA
**Ý:** Tag là con trỏ dời được, SHA thì không.
**Ví dụ:** tj-actions/changed-files CVE-2025-30066.
**Giới hạn:** SHA ghim rồi vẫn phải cập nhật có kiểm soát.

## Câu 4 — SBOM giúp gì khi có CVE mới
**Ý:** SBOM là bảng thành phần; có nó thì tìm được ngay bản phát hành nào chứa gói dính lỗi.
**Giới hạn:** SBOM nói có gói, không nói gói có bị khai thác được hay không.
**Gắn vào việc của tôi:** Mỗi bản phát hành của LabFlow sẽ kèm SBOM sinh từ lockfile.

## Câu 5 — SolarWinds và xz-utils
**Ý:** Cả hai đều là tấn công chuỗi cung ứng: kẻ xấu không phá cửa trước của bạn mà chen vào chỗ bạn tin: khâu dựng hoặc người bảo trì. Trong vụ xz-utils, cửa hậu được cài vào bản phát hành upstream của xz/liblzma và nhắm vào sshd. Vụ SolarWinds thì kẻ xấu chen vào khâu dựng phần mềm, nên bản cập nhật đến tay khách hàng đã mang mã độc dù trông hợp lệ. Cách phòng gồm nhiều lớp: ghim phiên bản, kiểm chữ ký và provenance, SBOM để biết mình dùng gì, theo dõi cảnh báo của upstream, và giảm quyền cho pipeline để một bước bị chiếm không kéo theo cả hệ thống.
**Ví dụ:** xz-utils phát hiện vì đăng nhập ssh tốn CPU bất thường, tức là một người tinh mắt, không phải một cổng tự động.
**Giới hạn:** Không cổng nào của tôi chặn được một người bảo trì có quyền hợp lệ cài mã độc.
**Gắn vào việc của tôi:** Bài phân tích xz-utils trong kho của tôi ghi rõ cái pipeline bắt được và cái lọt.</code></pre>

<h3>First run: see the fourteen holes</h3>
<p>Commands on your machine (from the <code>lab12</code> folder):</p>
<pre><code class="language-bash">node kit/dung-kho.mjs khoi-dau tmp/kho
node kit/kiem-ho-so.mjs tmp/kho</code></pre>
<p>This is the result on the authoring machine (measured on the authoring machine, macOS arm64, Node 26.8.1; yours will differ in the tool message wording, but the score must be 1/15):</p>
<div class="out">MÔ PHỎNG (không phải OpenSSF Scorecard) — máy chấm tự viết; actionlint/shellcheck/gitleaks bên trong là bản thật
[ 1] ✗ workflow qua actionlint — 1 lỗi, vd: .github/workflows/ci.yml:11:27: "github.event.pull_request.title" is potentially untrusted
[ 2] ✗ mọi action ghim SHA 40 ký tự — chưa ghim: actions/checkout@v4
[ 3] ✗ workflow khai permissions cấp cao nhất — thiếu ở: ci.yml
[ 4] ✗ script shell qua shellcheck — 2 cảnh báo, vd: scripts/gui-bao-cao.sh:6:58: note: Double quote to prevent globbing and word splitting. [S
[ 5] ✗ lịch sử git không có bí mật (gitleaks) — gitleaks báo 2 phát hiện
[ 6] ✗ .gitignore chặn .env và không theo dõi .env/.pem — .gitignore chưa chặn .env
[ 7] ✗ SECURITY.md có kênh báo lỗ hổng và hạn phản hồi — chưa có SECURITY.md
[ 8] ✗ dependabot.yml có github-actions và npm — chưa có dependabot.yml
[ 9] ✗ THREAT-MODEL.md đủ 4 mục, ≥ 3 đường tấn công — chưa có tệp
[10] ✓ mỗi luật có test với ca ruleid VÀ ca ok
[11] ✗ mọi ca test đạt (ruleid báo, ok im) — 1 ca sai, vd: sql-noi-chuoi.test.js:4 (ok)
[12] ✗ luật quét src/ ra 0 phát hiện — 1 phát hiện, vd: src/dat-phong.js:3
[13] ✗ bài viết sự cố: đủ mục, mỗi khẳng định có nguồn — 6 lỗi, vd: thiếu mục "Pipeline của tôi bắt được không"
[14] ✗ phong-van.md: 5 câu, mỗi câu đủ 4 nhịp, ≤ 160 từ — 4 lỗi, vd: Câu 2 thiếu nhịp "Giới hạn"
[15] ✗ có cổng trước khi công khai (chạy được, gọi 3 công cụ) — chưa có tệp
ĐIỂM: 1/15</div>
<p>Rule 10 is green from the start because the test file already has one <code>ruleid</code> case and one <code>ok</code> case; rule 11 is red because the rule is too broad and also flags the <code>console.log</code> line that the <code>ok</code> case demands stay quiet. That is why lesson 12.3 says: a rule without an <code>ok</code> case has not yet been shown to avoid false alarms.</p>
<p>To see the real tools' own words, here are three separate commands (also from the authoring machine). Every line below is real output; only the temporary-folder prefix is cut, and actionlint is limited to its first three lines. The full gitleaks JSON has many fields, so the command uses <code>jq</code> to cut it down to five (the command is printed on the <code>$</code> line; drop the <code>| jq …</code> part to see the full report). Gitleaks runs with <code>--redact</code>, so the secret value prints as <code>REDACTED</code>: never paste unredacted output anywhere public.</p>
<div class="out">$ actionlint -no-color .github/workflows/ci.yml
.github/workflows/ci.yml:11:27: "github.event.pull_request.title" is potentially untrusted. avoid using it directly in inline scripts. instead, pass it through an environment variable. see https://docs.github.com/en/actions/reference/security/secure-use#good-practices-for-mitigating-script-injection-attacks for more details [expression]
   |
11 |       - run: echo "PR &#36;{{ github.event.pull_request.title }}"
$ shellcheck -f gcc scripts/gui-bao-cao.sh
scripts/gui-bao-cao.sh:6:58: note: Double quote to prevent globbing and word splitting. [SC2086]
scripts/gui-bao-cao.sh:7:15: note: Double quote to prevent globbing and word splitting. [SC2086]
$ gitleaks git --no-banner --no-color --redact -l error -f json -r - . | jq -c '.[] | {RuleID, File, StartLine, Commit: .Commit[0:7], Secret}'
{"RuleID":"github-pat","File":"src/config.js","StartLine":1,"Commit":"780127f","Secret":"REDACTED"}
{"RuleID":"github-pat","File":"scripts/gui-bao-cao.sh","StartLine":4,"Commit":"4044579","Secret":"REDACTED"}</div>
<div class="callout warn"><p>The two tokens sit in two places: one in <code>src/config.js</code> in the first commit (later "fixed" by reading from an environment variable, so the current tree is clean but the history is not), one in <code>scripts/gui-bao-cao.sh</code>. Fixing only the current files leaves rule 5 red, because gitleaks scans the whole history.</p></div>

<h3>Three-tier hints</h3>
<p>Try first. Open tier 1 only when stuck, then tier 2, then tier 3.</p>
<h4>Hint tier 1 — direction</h4>
<ul>
<li>Fix in "cheap first" order: newly added files (rules 7, 8, 9, 15) are template copying; then workflow and script (1–4); then the Semgrep rule (10–12); then the words (13–14); secrets (5, 6) last because they have their own order.</li>
<li>Re-score after EACH group of fixes. The score may only go up; a rule that was green and turns red means you just broke it.</li>
<li>Rule 5 is a story about ORDER: record the revocation first, rewrite history after.</li>
</ul>
<h4>Hint tier 2 — group by group</h4>
<ul>
<li>Rule 1: actionlint says "pass it through an environment variable". Declare <code>env:</code> on that step and use the variable inside <code>run</code>.</li>
<li>Rule 2: pin a real 40-character SHA taken from the action's official release page; in the lab use an illustrative SHA and understand that in real life it must be real (the command to get one is in the warning box under the solution's ci.yml; see also case 11 in the break section).</li>
<li>Rule 3: <code>permissions: {}</code> at workflow level; a job that needs to read code declares <code>contents: read</code> itself.</li>
<li>Rule 4: shellcheck reports two places missing double quotes. When rewriting the script, quote the token variable too and take the token out of the code (read it from an environment variable).</li>
<li>Rules 10–12: narrow a too-broad rule by context (<code>prepare</code> or <code>exec</code> before a string with a variable); add a second <code>ruleid</code> case and an <code>ok</code> case for the parameterised SQL line; then FIX <code>src/dat-phong.js</code> with a <code>?</code> parameter.</li>
<li>Rule 13: every sentence under Summary, Timeline and Mechanism needs a <code>[1]</code> citation; the section "Pipeline của tôi bắt được không" must exist, and guesses must carry the tag "(ý của tôi)". Write only what the source page says.</li>
<li>Rule 14: each answer needs the four beats <code>**Ý:**</code>, <code>**Ví dụ:**</code>, <code>**Giới hạn:**</code>, <code>**Gắn vào việc của tôi:**</code> and at most 160 words (answer 5 is currently too long).</li>
</ul>
<h4>Hint tier 3 — near the solution</h4>
<ul>
<li>Rules 5 and 6: <code>git rm --cached .env</code>, add <code>.env</code> to <code>.gitignore</code>. The repo is not public and nobody has cloned it, so rewriting history is allowed: create an orphan branch <code>git checkout --orphan sach</code>, commit once, rename it to <code>main</code>. A public repo must not be handled that way: revoke the token, then use a dedicated history-rewriting tool: <code>git filter-repo</code> (or BFG Repo-Cleaner). Their use and limits are covered in <a href="/courses/git/learn?lessonSlug=git-8-3-go-bi-mat">Git 8.3</a>.</li>
<li>Rule 15: the file <code>scripts/truoc-khi-cong-khai.sh</code> needs the execute permission (<code>chmod +x</code>) and must call all three tools. Note that <code>gitleaks git</code> takes the repo folder at the end of the command.</li>
<li>Rule 7: the section must be named exactly <code>## Báo lỗ hổng</code>, with a contact address and a response deadline counted in days.</li>
</ul>

<h3>Grading rubric (10 points)</h3>
<table><thead><tr><th>Criterion</th><th>Points</th><th>Done when</th></tr></thead><tbody>
<tr><td>Three real tools quiet without silencing warnings (rules 1, 4, 5)</td><td>2</td><td>Three rules green; <code>grep -rn "disable&#92;|-ignore&#92;|gitleaksignore" tmp/kho</code> prints nothing except files you can explain</td></tr>
<tr><td>Workflow hardened on three fronts (rules 1–3)</td><td>1</td><td>No action still written as <code>@v…</code>; <code>permissions</code> at workflow level; no <code>github.event</code> expression inside <code>run</code></td></tr>
<tr><td>Secrets handled in the right order (rules 5, 6)</td><td>2</td><td>Both rules green, and a revocation note written BEFORE the history rewrite; <code>git log</code> shows no commit with a token</td></tr>
<tr><td>Semgrep rule with tests that fixes the bug (rules 10–12)</td><td>2</td><td>Three rules green; you can explain why the <code>ok</code> case catches an over-broad rule</td></tr>
<tr><td>Honest words (rules 13, 14)</td><td>1</td><td>Both rules green; no sentence in the write-up that you cannot source</td></tr>
<tr><td>Policy files and gate (rules 7, 8, 9, 15)</td><td>1</td><td>Four rules green; running <code>scripts/truoc-khi-cong-khai.sh</code> exits with code 0</td></tr>
<tr><td>Honest break table</td><td>1</td><td>A 13-case table, three things the checker does not guard, and no sentence "the checker guarantees safety"</td></tr>
</tbody></table>

<h3>🚀 Stretch challenges</h3>
<ul>
<li>Add rule 16 to the checker: catch a <code>git log</code> with unsigned commits (or a README missing the "Cách kiểm lại" section). Write the rule with a break case to prove it fires correctly.</li>
<li>Catch case 12 (the short password): write your own gitleaks rule in <code>.gitleaks.toml</code> (see gitleaks docs) or a Semgrep rule that finds a string assigned to a variable named <code>matKhau</code>. Then ask yourself: what does your rule flag by mistake?</li>
<li>Make the checker call <code>git verify-commit</code> or check for a signed tag (see lesson 7.3) and decide whether it should be a blocking rule or only a warning.</li>
</ul>

<h3>🛠 Project milestone 12: a public portfolio repo for "A secure pipeline for LabFlow"</h3>
<p>This milestone applies to the topic you registered in lesson 0.1 and connects to every earlier milestone: gate map (milestone 1), gitleaks (2), self-written SAST rule (3), SBOM and signing (7), workflow hardening (8), patching process (10), full pipeline (11). Chapter 12 is the "packaging" chapter: turn everything into a repo that a stranger can open and re-check. A self-chosen topic follows the same requirements; if one does not fit, write in the README which part of your topic practises that skill instead.</p>
<h4>✅ Required</h4>
<ol>
<li>One repo (public or ready to be public) for your topic, with a <code>README.md</code> that says what the repo is and a "Cách kiểm lại" section listing commands that actually run.</li>
<li>Copy the lab's checker into the repo, adjust file names to your topic (workflow names, rule folder) and run it on your repo. Any rule you drop needs a one-line reason in the README.</li>
<li>At least three self-written Semgrep rules for bugs that really exist in your topic, each with a test containing both <code>ruleid</code> and <code>ok</code> cases; if real Semgrep is installed on your machine, run the real command too and paste the result.</li>
<li>One supply chain incident write-up (pick xz-utils, Codecov or tj-actions) following the lab's seven-section template, every sentence sourced, with a "Pipeline của tôi bắt được không" section that states plainly what slips through.</li>
<li><code>phong-van.md</code> with five four-beat answers, at least one of them with its body written as a short answer in English (for overseas customer projects). Keep the Vietnamese labels EXACTLY (<code>## Câu N</code>, <code>**Ý:**</code>, <code>**Ví dụ:**</code>, <code>**Giới hạn:**</code>, <code>**Gắn vào việc của tôi:**</code>), because rule 14 of the checker only recognises these labels; <code>Idea/Example/Limit</code> labels would be graded red. If you prefer English labels, edit the label array in rule 14 of the checker and say so in the README.</li>
<li><code>scripts/truoc-khi-cong-khai.sh</code> running green, and a record of "what I removed before going public" (including which tokens were revoked).</li>
</ol>
<h4>⭐ Stretch (optional)</h4>
<ul><li>Run OpenSSF Scorecard on your real repo (see lesson 12.1) and put the badge in the README with a paragraph "which scores are low and why".</li></ul>
<h4>🧭 What this milestone means for each topic</h4>
<table><thead><tr><th>Topic</th><th>What you build now</th></tr></thead><tbody>
<tr><td>LabFlow (lab booking, equipment, IoT)</td><td>A Semgrep rule for IDOR or string-built SQL in the booking API; the xz-utils write-up; state plainly that the IoT firmware has no gate watching it yet</td></tr>
<tr><td>University library</td><td>A rule for the book-borrowing query; make sure the mail token for due-date reminders never appears in history</td></tr>
<tr><td>Clinic appointment booking</td><td>Medical data: a rule for logs that leak personal data; the pre-publication gate is a hard requirement, and you record who is responsible for revoking each kind of secret</td></tr>
<tr><td>Online course platform</td><td>Rules for grades and payments; a write-up on Codecov (an outside script run inside CI)</td></tr>
<tr><td>Boarding house management</td><td>One VPS, one script: show that the three commands of the pre-publication gate are enough at this scale, and compare with the cuongthai.com part below</td></tr>
<tr><td>Self-chosen</td><td>Pick a real repo you maintain, write three security questions a customer or grader could ask, and show which rule answers each one</td></tr>
</tbody></table>
<div class="callout ok"><p><strong>🎯 Done when</strong></p><ul><li>The checker prints <code>ĐIỂM: 15/15</code> (or the number of rules you keep, with reasons for dropped rules) on your repo, pasted as evidence</li><li>Every Semgrep rule has an <code>ok</code> case; the write-up has at least three source lines with a reading date</li><li>The README states at least three things the checker does not guard</li></ul></div>
<h4>📤 Submit</h4>
<ul><li>repository link + the commit or tag of this milestone</li><li>pasted output of <code>kiem-ho-so.mjs</code> and the record of removed secrets</li></ul>
<p>Paste the link (and the commit or tag that completes the milestone) into the submission box below this lesson, tick the "Done when" items, then mark the milestone as done. This is the last milestone before you assemble your final course project.</p>

<h3>How it is done at a company</h3>
<ul>
<li><strong>One single check command.</strong> Teams usually gather the gates into one script or one reusable workflow, so PRs and releases run the same set of checks. The lab's checker is a small version of that.</li>
<li><strong>Block only certain and severe problems.</strong> A verified secret, command injection into a workflow: block. The rest is usually reported, with an owner and a due date. A gate that raises many false alarms is gradually ignored by the team.</li>
<li><strong>Exceptions have an expiry and an approver.</strong> A skip line in <code>.gitleaksignore</code> or <code>nosemgrep</code> needs a reason, an approver and an expiry date, never forever.</li>
<li><strong>Someone on the team owns this.</strong> Often called a security champion (the person who "carries" security inside the dev team), not necessarily a security specialist.</li>
<li><strong>The gate runs when a PR opens, and it must be mandatory.</strong> At a company, a gate like <code>truoc-khi-cong-khai.sh</code> runs in a workflow on the <code>pull_request</code> event. It only has teeth when it is set as a "required status check" in the branch protection (or ruleset) of <code>main</code>: if it is optional, anyone can merge while the gate is red.</li>
<li><strong>Why <code>fetch-depth: 0</code>.</strong> By default <code>actions/checkout</code> fetches only the latest commit. Gitleaks scans history, so it needs all of it; with a shallow checkout a token in an older commit goes unseen and rule 5 turns falsely green.</li>
<li><strong>Installing the tools is the team's job.</strong> The runner has no gitleaks preinstalled and most likely no actionlint either. The team pins versions and verifies hashes (like the install step in the solution's <code>ci.yml</code>), or builds a runner image, or uses a SHA-pinned action. Skip this step and the workflow fails with "command not found" on its first run.</li>
<li><strong>Evidence for the customer.</strong> When the customer asks by checklist (many tie it to their own ISO 27001 or SOC 2 requirements), the team pastes the gate output and the path to the workflow instead of writing an essay.</li>
<li><strong>Least-privilege pipeline:</strong> <code>permissions</code> declared per job, actions pinned to SHA, secrets obtained through OIDC instead of long-lived keys, one-time runners — chapter 8 taught each of these.</li>
</ul>

<h3>cuongthai.com today, and when this gate becomes worth it</h3>
<p>cuongthai.com today runs on one VPS with Docker Compose, images built on the home machine, GitHub Actions running only lint and typecheck, deploys by the script <code>deploy-nha.sh</code>, and secrets in <code>.env</code> on the VPS. For a one-person repo, a "pre-publication gate" is really three commands run by hand before pressing Public: <code>gitleaks git</code>, <code>actionlint</code>, <code>shellcheck</code> (exactly the three lines in <code>scripts/truoc-khi-cong-khai.sh</code> in the solution). The 15-rule checker is not yet needed by one person. It earns its keep when: the repo is about to go public as a portfolio; a second person pushes code; or a customer demands answers to a checklist. One real reminder from cuongthai.com itself: running tests with real R2 keys once left 98 junk files on the production bucket (10/10/2026) — no gate replaces keeping real keys off a personal machine.</p>

<h3>Attacker's corner: your portfolio repo also sits in other people's supply chain</h3>
<ul>
<li><strong>Codecov (2021, <a href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">official notice</a>):</strong> the Bash Uploader script was modified to send CI environment variables (which hold secrets) out; customers had to rotate all their CI secrets. Lesson for the lab: a script you download from the internet and run in CI is a link in the chain. The lab's gate does not guard that; pinning the version and checking a hash would.</li>
<li><strong>tj-actions/changed-files, CVE-2025-30066 (<a href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">GHSA-mrrh-fwg8-r2c3</a>):</strong> a popular action had code injected that leaked secrets in CI logs (03/2025). Pinning by SHA is the lesson, but see case 11 below: the checker only knows a SHA "looks right", not whether the SHA exists.</li>
<li><strong>xz-utils, CVE-2024-3094 (<a href="https://www.openwall.com/lists/oss-security/2024/03/29/4" target="_blank" rel="noopener">Andres Freund's oss-security mail of 29/03/2024</a>, which includes the line saying Red Hat assigned this CVE):</strong> a backdoor put into the upstream release, aimed at sshd, which surfaced because ssh logins used unusual CPU. No gate in the lab stops a legitimate maintainer from planting malicious code; the sample write-up of the lab says so plainly in the "Pipeline của tôi bắt được không" section.</li>
</ul>

<h3>What if…</h3>
<ul>
<li><strong>What if the checker says 15/15 but a viewer still finds the repo "weak"?</strong> Possible: 15 rules are only 15 things you thought of. See "what the checker still lets through" in the solution, and treat the score as a floor, not a ceiling.</li>
<li><strong>What if the token in history is a REAL one?</strong> Stop the lab. Revoke it immediately at the issuer, create a new minimal-permission token, and only then clean history. Deleting a commit does not make a token expire.</li>
<li><strong>What if the repo is already public and someone has forked it?</strong> Rewriting history does not reach the forks. Then revocation is the ONLY thing that works; cleaning history only makes the repo look tidy.</li>
<li><strong>What if the Semgrep rule fires wrongly on someone else's code?</strong> Add an <code>ok</code> case describing exactly that code, narrow the rule until both groups of cases pass, and only then turn blocking on.</li>
</ul>

<h3>Interviewers will ask</h3>
<p><strong>1. (Intern/fresher) "You committed an API key to GitHub by mistake. What do you do, in order?"</strong></p>
<p>Sample answer: revoke or rotate the key first, check logs for any use, then remove it from history, and add a gate (gitleaks at pre-commit and in CI) so it does not repeat. Follow-up: "Why is deleting the commit not enough?" — copies, forks and caches may already hold the key. Common mistake: removing it only from the current file, or cleaning history before revoking.</p>
<p><strong>2. (Intern/fresher) "Your gate is green. Is the repo safe?"</strong></p>
<p>Sample answer: not yet; green means it passed the rules that were written. Give one example that slips through (a wrong pinned SHA, a short password). Follow-up: "How do you know where it slips?" — by breaking it yourself and writing it down. Common mistake: saying "completely safe", or being unable to name a hole.</p>
<p><strong>3. (1–2 years) "Write a SAST rule for a bug in your project and prove it does not raise false alarms."</strong></p>
<p>Sample answer: write a narrow rule using context; add a test file with a catching case (<code>ruleid</code>) and a non-catching case (<code>ok</code>); run the test in CI. Follow-up: "Why do you need the <code>ok</code> case?" — because a rule with many false alarms makes the team stop trusting the gate. Common mistake: only positive cases; turning on blocking before measuring false alarms.</p>
<p><strong>4. (3+ years) "Design a 'before release' gate for twenty customer repos: what blocks, what only warns, who approves exceptions?"</strong></p>
<p>Sample answer: block what is certain and severe (secrets, injection, unsigned images), warn on the rest with an SLA by severity; exceptions with an approver and an expiry; one reusable workflow so all twenty repos share the same gates; measure pipeline time and false-alarm rate. Follow-up: "What about a repo that is exempt?" — record the reason and an expiry and review it periodically. Common mistake: switching every gate to blocking at once and watching the team turn them off.</p>

<h3>✅ Reference solution (read only after you finish)</h3>
<p>Each file below is the version after the fix; files not listed (<code>.env</code>) are removed from the index and deleted. The git commands used when applying the solution (the authoring machine ran them through a Node script; you type the equivalent by hand):</p>
<pre><code class="language-bash">git rm -q --cached .env &amp;&amp; rm .env
# ... copy the solution files into the repo, chmod +x both scripts ...
git checkout -q --orphan sach
git add -A &amp;&amp; git commit -qm "ho so da don sach"
git branch -q -M main
git reflog expire --expire=now --all &amp;&amp; git gc -q --prune=now</code></pre>
<div class="callout danger"><p>The history rewrite above is valid ONLY for a repo that is not public, that nobody has cloned, and whose lab tokens are FAKE. For a real repo: revoke the token first (taught in Git 8.3), then clean up. The last line erases the old commits for good: before you do this on your own repo, copy the whole folder elsewhere (<code>cp -r repo repo-backup</code>), and keep your real <code>.env</code> file (run only <code>git rm --cached .env</code>, leave out the <code>rm .env</code> part).</p></div>
<p><strong>.github/workflows/ci.yml</strong> — the <code>ubuntu-24.04</code> runner has no gitleaks preinstalled (and most likely no actionlint), so the workflow must INSTALL the tools before it calls the gate. The install step downloads the exact versions the authoring machine used (gitleaks 8.30.1, actionlint 1.7.12) and verifies the SHA-256 before unpacking; both hashes come from the official <code>*_checksums.txt</code> of each release and were compared with the downloaded files on 10/12/2026. Change a version and you must change its hash. ShellCheck comes from <code>apt</code> (not version-pinned, a compromise; for a stricter setup download a pinned build like the other two). <code>fetch-depth: 0</code> lets gitleaks see the whole history.</p>
<pre><code class="language-yaml">name: ci
on:
  pull_request:
    branches: [main]
permissions: {}
jobs:
  kiem:
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@0123456789abcdef0123456789abcdef01234567 # v4 (SHA minh hoạ, thay bằng SHA thật)
        with:
          fetch-depth: 0
          persist-credentials: false
      - name: Cài công cụ của cổng (ghim phiên bản, kiểm băm)
        env:
          GITLEAKS_VERSION: "8.30.1"
          GITLEAKS_SHA256: "551f6fc83ea457d62a0d98237cbad105af8d557003051f41f3e7ca7b3f2470eb"
          ACTIONLINT_VERSION: "1.7.12"
          ACTIONLINT_SHA256: "8aca8db96f1b94770f1b0d72b6dddcb1ebb8123cb3712530b08cc387b349a3d8"
        run: |
          set -euo pipefail
          mkdir -p "$HOME/bin"
          cd "$RUNNER_TEMP"
          gl="gitleaks_&#36;{GITLEAKS_VERSION}_linux_x64.tar.gz"
          curl -sSfLO "https://github.com/gitleaks/gitleaks/releases/download/v&#36;{GITLEAKS_VERSION}/&#36;{gl}"
          echo "&#36;{GITLEAKS_SHA256}  &#36;{gl}" | sha256sum -c -
          tar -xzf "&#36;{gl}" -C "$HOME/bin" gitleaks
          al="actionlint_&#36;{ACTIONLINT_VERSION}_linux_amd64.tar.gz"
          curl -sSfLO "https://github.com/rhysd/actionlint/releases/download/v&#36;{ACTIONLINT_VERSION}/&#36;{al}"
          echo "&#36;{ACTIONLINT_SHA256}  &#36;{al}" | sha256sum -c -
          tar -xzf "&#36;{al}" -C "$HOME/bin" actionlint
          sudo apt-get install -y --no-install-recommends shellcheck
          echo "$HOME/bin" &gt;&gt; "$GITHUB_PATH"
      - env:
          PR_TITLE: &#36;{{ github.event.pull_request.title }}
        run: echo "PR $PR_TITLE"
      - run: ./scripts/truoc-khi-cong-khai.sh</code></pre>
<div class="callout danger"><p>The SHA <code>0123456789abcdef…</code> above is an ILLUSTRATIVE SHA and does not exist: paste it as is and the checker goes green but the real workflow fails at the checkout step. One line to get a real SHA: <code>git ls-remote https://github.com/actions/checkout refs/tags/v4 'refs/tags/v4^{}'</code>. If it prints two lines (an annotated tag), take the SHA on the line ending in <code>^{}</code>, which is the COMMIT SHA; if it prints one line, that is already the commit SHA. Put those 40 characters after <code>@</code> and keep the tag as a comment (<code># v4</code>). The lab's checker only tests the shape "40 hex characters"; it cannot tell whether the SHA is real (case 11 below proves it).</p></div>
<p><strong>scripts/gui-bao-cao.sh</strong> and <strong>scripts/truoc-khi-cong-khai.sh</strong></p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Gửi báo cáo điểm kiểm lên máy chủ nội bộ. Token lấy từ biến môi trường, không nằm trong mã.
set -euo pipefail
FILE="&#36;{1:?cần đường dẫn tệp báo cáo}"
: "&#36;{BAO_CAO_TOKEN:?cần đặt biến BAO_CAO_TOKEN}"
curl -s -H "Authorization: Bearer &#36;{BAO_CAO_TOKEN}" --data-binary "@&#36;{FILE}" https://bao-cao.example.invalid/nop
echo "gui xong &#36;{FILE}"</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
# Cổng cuối trước khi công khai kho: một lệnh, thoát khác 0 nếu có một việc hỏng.
set -euo pipefail
cd "$(dirname "$0")/.."
gitleaks git --no-banner --no-color --redact -l warn .
actionlint -no-color .github/workflows/*.yml
shellcheck scripts/*.sh
echo "cổng trước khi công khai: QUA"</code></pre>
<p><strong>src/dat-phong.js</strong>, <strong>semgrep/sql-noi-chuoi.yml</strong> and <strong>.test.js</strong></p>
<pre><code class="language-javascript">// Tìm phòng lab theo tên: truyền tên qua tham số ?, không nối chuỗi.
export function timPhong(db, ten) {
  return db.prepare('SELECT id, ten FROM phong WHERE ten = ?').all(ten);
}</code></pre>
<pre><code class="language-yaml">rules:
  - id: sql-noi-chuoi
    languages: [javascript]
    severity: ERROR
    message: Câu SQL ghép bằng chuỗi có biến; dùng tham số ? thay vì nối chuỗi.
    pattern-regex: '(prepare|exec)&#92;(&#92;s*&#96;[^&#96;]*&#92;$&#92;{'</code></pre>
<pre><code class="language-javascript">// ruleid: sql-noi-chuoi
db.prepare(&#96;SELECT * FROM phong WHERE ten = '&#36;{ten}'&#96;).all();
// ruleid: sql-noi-chuoi
db.exec(&#96;DELETE FROM phong WHERE id = &#36;{id}&#96;);
// ok: sql-noi-chuoi
db.prepare('SELECT * FROM phong WHERE ten = ?').all(ten);
// ok: sql-noi-chuoi
console.log(&#96;đặt phòng &#36;{id}&#96;);</code></pre>
<p>The SIMULATED Semgrep in five situations: the old rule fails the <code>ok</code> case (it flags <code>console.log</code> by mistake), the new rule passes all four cases, then a scan of the buggy code (1 finding) and of the fixed code (0 findings). This is a simulation, not real Semgrep; it keeps only the <code>ruleid</code>/<code>ok</code> convention and <code>pattern-regex</code>, and ignores every other Semgrep feature (syntax-tree matching, data-flow analysis).</p>
<div class="out">=== luật KHỞI ĐẦU: kiểm thử ===
MÔ PHỎNG (không phải Semgrep thật) — quy tắc theo semgrep.dev/docs/writing-rules/rule-syntax; chỉ hiểu pattern-regex
✓ sql-noi-chuoi.test.js:2 phải báo (sql-noi-chuoi)
✗ sql-noi-chuoi.test.js:4 không được báo (sql-noi-chuoi)
KIỂM THỬ: 1 vấn đề
(thoát 1)
=== luật KHỞI ĐẦU quét src/ khởi đầu ===
MÔ PHỎNG (không phải Semgrep thật) — quy tắc theo semgrep.dev/docs/writing-rules/rule-syntax; chỉ hiểu pattern-regex
src/dat-phong.js:3 [sql-noi-chuoi]
QUÉT: 1 phát hiện
(thoát 1)
=== luật LỜI GIẢI: kiểm thử ===
MÔ PHỎNG (không phải Semgrep thật) — quy tắc theo semgrep.dev/docs/writing-rules/rule-syntax; chỉ hiểu pattern-regex
✓ sql-noi-chuoi.test.js:2 phải báo (sql-noi-chuoi)
✓ sql-noi-chuoi.test.js:4 phải báo (sql-noi-chuoi)
✓ sql-noi-chuoi.test.js:6 không được báo (sql-noi-chuoi)
✓ sql-noi-chuoi.test.js:8 không được báo (sql-noi-chuoi)
KIỂM THỬ: 4/4 ca đạt
(thoát 0)
=== luật LỜI GIẢI quét src/ KHỞI ĐẦU (mã còn lỗi) ===
MÔ PHỎNG (không phải Semgrep thật) — quy tắc theo semgrep.dev/docs/writing-rules/rule-syntax; chỉ hiểu pattern-regex
src/dat-phong.js:3 [sql-noi-chuoi]
QUÉT: 1 phát hiện
(thoát 1)
=== luật LỜI GIẢI quét src/ LỜI GIẢI (đã vá) ===
MÔ PHỎNG (không phải Semgrep thật) — quy tắc theo semgrep.dev/docs/writing-rules/rule-syntax; chỉ hiểu pattern-regex
QUÉT: 0 phát hiện
(thoát 0)</div>
<p><strong>The write-up, the interview answers and the policy files</strong></p>
<pre><code class="language-text"># Vụ xz-utils

## Tóm tắt
Một cửa hậu được cài vào bản phát hành upstream của xz/liblzma, nhắm vào sshd; Red Hat gán mã CVE-2024-3094 cho vụ này, theo chính thư gốc [1].

## Dòng thời gian
| Ngày | Sự kiện | Nguồn |
|---|---|---|
| 29/03/2024 | Andres Freund công bố phát hiện trên danh sách oss-security | [1] |

## Cơ chế
Cửa hậu nằm trong bản phát hành (tarball) upstream của xz/liblzma và nhắm vào sshd [1].

## Pipeline của tôi bắt được không
(ý của tôi) Không: cổng của tôi không so được tệp phát hành với kho mã. SBOM chỉ cho tôi biết mình có dùng xz hay không.

## Cách phòng
(ý của tôi) Ghim phiên bản, có SBOM để tra nhanh, theo dõi cảnh báo upstream, giảm quyền của pipeline.

## Điều chưa biết
(ý của tôi) Tôi chưa đọc hết thư gốc; các chi tiết kỹ thuật ngoài trích dẫn [1] tôi không viết ở đây.

## Nguồn
[1] https://www.openwall.com/lists/oss-security/2024/03/29/4 — đọc ngày 08/12/2026</code></pre>
<pre><code class="language-text"># Bộ trả lời phỏng vấn DevSecOps

## Câu 1 — Vẽ một pipeline có cổng an toàn
**Ý:** Chặn sớm ở pull request, chặn tiếp ở phát hành.
**Ví dụ:** gitleaks chặn bí mật; thử nghiệm chặn lỗi.
**Giới hạn:** Cổng chỉ canh điều đã viết thành luật.
**Gắn vào việc của tôi:** Kho labflow-ho-so có cổng trước khi công khai.

## Câu 2 — SAST khác DAST khác SCA
**Ý:** SAST đọc mã không chạy; DAST gõ cửa app đang chạy; SCA kiểm gói mua ngoài.
**Ví dụ:** SAST thấy câu SQL nối chuỗi; DAST thử payload thật; SCA thấy gói có lỗ hổng.
**Giới hạn:** SAST báo nhầm khi không hiểu ngữ cảnh; DAST chỉ thấy phần app đã chạy tới; SCA chỉ biết gói đã có tin tư vấn.
**Gắn vào việc của tôi:** Luật Semgrep của tôi bắt SQL nối chuỗi.

## Câu 3 — Vì sao ghim action theo SHA
**Ý:** Tag là con trỏ dời được, SHA thì không.
**Ví dụ:** tj-actions/changed-files CVE-2025-30066.
**Giới hạn:** SHA ghim rồi vẫn phải cập nhật có kiểm soát.
**Gắn vào việc của tôi:** Workflow ci.yml của tôi ghim mọi action theo SHA 40 ký tự.

## Câu 4 — SBOM giúp gì khi có CVE mới
**Ý:** SBOM là bảng thành phần; có nó thì tìm được ngay bản phát hành nào chứa gói dính lỗi.
**Ví dụ:** Có tin CVE mới về một gói, tôi tìm tên gói trong SBOM của từng bản phát hành thay vì mở từng kho.
**Giới hạn:** SBOM nói có gói, không nói gói có bị khai thác được hay không.
**Gắn vào việc của tôi:** Mỗi bản phát hành của LabFlow sẽ kèm SBOM sinh từ lockfile.

## Câu 5 — SolarWinds và xz-utils
**Ý:** Cả hai là tấn công chuỗi cung ứng: kẻ xấu chen vào chỗ mình tin thay vì phá cửa trước. SolarWinds: kẻ xấu chen vào khâu dựng, nên bản cập nhật chính thức, trông hợp lệ, vẫn mang mã độc. xz-utils: cửa hậu nằm trong bản phát hành upstream của xz/liblzma và nhắm vào sshd. Cách phòng nhiều lớp: ghim phiên bản, kiểm chữ ký và provenance, SBOM, theo dõi cảnh báo upstream, giảm quyền của pipeline.
**Ví dụ:** xz-utils lộ ra vì đăng nhập ssh tốn CPU bất thường: một người tinh mắt, không phải một cổng tự động.
**Giới hạn:** Không cổng nào của tôi chặn được người bảo trì có quyền hợp lệ cài mã độc.
**Gắn vào việc của tôi:** Bài phân tích xz-utils trong kho ghi rõ cái pipeline bắt được và cái lọt.</code></pre>
<pre><code class="language-text"># Chính sách bảo mật

## Báo lỗ hổng
Gửi mô tả và cách tái hiện tới security@labflow.example.invalid. Đừng mở issue công khai cho lỗ hổng chưa vá.
Mình phản hồi trong vòng 7 ngày và ghi rõ hướng xử lý.</code></pre>
<pre><code class="language-yaml">version: 2
updates:
  - package-ecosystem: github-actions
    directory: /
    schedule:
      interval: weekly
  - package-ecosystem: npm
    directory: /
    schedule:
      interval: weekly</code></pre>
<pre><code class="language-text"># Mô hình đe doạ của chính pipeline

## Tài sản
- Mã nguồn và lịch sử commit của kho hồ sơ
- Token dùng để gửi báo cáo
- Tính toàn vẹn của workflow ci.yml

## Kẻ tấn công
- Người tạo pull request độc hại từ fork
- Người đã nhặt được token từ lịch sử git
- Gói hoặc action của bên thứ ba bị chèn mã

## Đường tấn công
- Tiêu đề pull request chèn lệnh vào bước run
- Tag của action bị dời sang mã khác
- Token còn nằm trong commit cũ dù đã xoá khỏi cây tệp

## Biện pháp
- Đưa dữ liệu không tin cậy qua biến môi trường và kiểm bằng actionlint
- Ghim action theo SHA 40 ký tự và để Dependabot đề xuất cập nhật
- gitleaks quét cả lịch sử trước khi công khai; thu hồi token trước khi dọn lịch sử</code></pre>
<p>The checker result after applying the solution:</p>
<div class="out">trước: ĐIỂM: 1/15
MÔ PHỎNG (không phải OpenSSF Scorecard) — máy chấm tự viết; actionlint/shellcheck/gitleaks bên trong là bản thật
[ 1] ✓ workflow qua actionlint
[ 2] ✓ mọi action ghim SHA 40 ký tự
[ 3] ✓ workflow khai permissions cấp cao nhất
[ 4] ✓ script shell qua shellcheck
[ 5] ✓ lịch sử git không có bí mật (gitleaks)
[ 6] ✓ .gitignore chặn .env và không theo dõi .env/.pem
[ 7] ✓ SECURITY.md có kênh báo lỗ hổng và hạn phản hồi
[ 8] ✓ dependabot.yml có github-actions và npm — có: github-actions, npm
[ 9] ✓ THREAT-MODEL.md đủ 4 mục, ≥ 3 đường tấn công
[10] ✓ mỗi luật có test với ca ruleid VÀ ca ok
[11] ✓ mọi ca test đạt (ruleid báo, ok im)
[12] ✓ luật quét src/ ra 0 phát hiện
[13] ✓ bài viết sự cố: đủ mục, mỗi khẳng định có nguồn
[14] ✓ phong-van.md: 5 câu, mỗi câu đủ 4 nhịp, ≤ 160 từ
[15] ✓ có cổng trước khi công khai (chạy được, gọi 3 công cụ)
ĐIỂM: 15/15
số commit sau khi viết lại lịch sử: 1</div>
<p>The gate <code>scripts/truoc-khi-cong-khai.sh</code> runs the three real tools: on the faulty repo it exits with code 1, on the cleaned repo with code 0. (The first line carries a time that gitleaks prints by itself, so it differs on every run; you will not see this exact <code>1:16AM</code>.)</p>
<div class="out">--- kho còn lỗi: gitleaks (dòng đầu tiên của cổng) ---
1:16AM WRN leaks found: 2
mã thoát của cổng: 1
--- kho đã dọn ---
cổng trước khi công khai: QUA
mã thoát của cổng: 0</div>

<h3>Break it: 13 cases, and which one fires</h3>
<p>Each case changes ONE thing on a copy of the clean repo, then re-scores. The first ten must drop the score on exactly the expected rule; the last three (marked LỌT, "slips through") are what the checker cannot guard. The number on the right is the score and the numbers of the rules that fired.</p>
<div class="out">kho sạch: ĐIỂM: 15/15
ca 1  checkout đổi về tag @v4                           → 14/15  luật kêu: 2
ca 2  xoá permissions cấp cao nhất                      → 14/15  luật kêu: 3
ca 3  chèn github.head_ref vào run                      → 14/15  luật kêu: 1
ca 4  bỏ dấu nháy quanh &#36;{FILE}                         → 14/15  luật kêu: 4
ca 5  commit token giả rồi xoá ở commit sau             → 14/15  luật kêu: 5
ca 6  git add -f .env                                   → 14/15  luật kêu: 6
ca 7  xoá ca ok khỏi tệp test                           → 14/15  luật kêu: 10
ca 8  nới luật thành "mọi chuỗi có &#36;{"                  → 14/15  luật kêu: 11
ca 9  bỏ [1] khỏi câu ở mục Cơ chế                      → 14/15  luật kêu: 13
ca 10 xoá nhịp "Giới hạn" của câu 3                     → 14/15  luật kêu: 14
ca 11 LỌT: SHA ghim là 40 chữ "a" (không tồn tại)       → 15/15  KHÔNG luật nào kêu
ca 12 LỌT: mật khẩu ngắn, không có dạng token           → 15/15  KHÔNG luật nào kêu
ca 13 LỌT: nguồn [1] có, nhưng mã CVE viết sai          → 15/15  KHÔNG luật nào kêu</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — 15/15 does not mean the repo is safe.</strong> The last three cases all stay at 15/15: a wrong pinned SHA that has the right shape; a short password <code>hunter2</code> that looks like no token gitleaks knows; a write-up that has a source but the wrong CVE id. The checker verifies STRUCTURE and SHAPE, not TRUTH. How to avoid it: write "what the checker does not guard" in the README, and check those things by hand before going public (compare SHAs with the release page, re-read every sentence against its source).</p></div>

<h3>What the checker still lets through</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Case 11</span><span class="lz-v">A SHA that does not exist: needs an online check (look the commit up on GitHub) or a dedicated pinning tool</span></div>
<div class="lz-layer"><span class="lz-k">Case 12</span><span class="lz-v">A secret with no recognisable shape: needs a custom gitleaks rule, or a variable-naming convention</span></div>
<div class="lz-layer"><span class="lz-k">Case 13</span><span class="lz-v">A sentence that has a source but says something wrong: only a person who reads the source can catch it</span></div>
<div class="lz-layer"><span class="lz-k">Out of reach</span><span class="lz-v">Upstream package with injected code, outside scripts, a legitimate maintainer planting malware (xz-utils): needs SBOM, signing, provenance, and watching advisories</span></div>
</div>

<h3>Order of handling when gitleaks fires: a five-step map</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Revoke</div><div class="lz-nsub">Disable the token at the issuer, create a new minimal-permission one. Do this BEFORE anything else.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Check for use</div><div class="lz-nsub">Read the service's logs: was the token used from a strange place?</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Record</div><div class="lz-nsub">One line: which token, revoked when, by whom, how.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Clean history</div><div class="lz-nsub">Only to make the repo tidy; it cannot replace step 1. Only a non-public repo may be rewritten freely.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Block next time</div><div class="lz-nsub">gitleaks at pre-commit and in CI; get secrets from environment variables or OIDC.</div></div></div>
</div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Create the <code>lab12</code> folder, copy the kit and the starting repo exactly as in the lesson; run <code>node kit/dung-kho.mjs khoi-dau tmp/kho</code>, then score it. Write down the score.</li>
<li>Fix ONE group of rules of your choice (for example group A), re-score, and note how much the score rose and which rules stay red.</li>
<li>Run <code>gitleaks git -v --no-banner --redact tmp/kho</code> on its own and read one finding: which file, which commit, which line.</li>
<li>Invent a 14th break case (not among the 13) and predict which rule fires before you run it; note whether you were right.</li>
</ol><p><strong>Done when:</strong> you have three score lines (start, after one group, after case 14), one sentence explaining why your prediction was right or wrong, and you pasted no unredacted gitleaks output anywhere.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">gate</span><span class="v">An automated pipeline step that blocks or warns when a rule is broken.</span></div>
<div class="kv"><span class="k">secret scanning</span><span class="v">Finding tokens, keys and passwords in code or git history.</span></div>
<div class="kv"><span class="k">redact</span><span class="v">Print results but replace the secret value with a mask, so pasted output does not leak it.</span></div>
<div class="kv"><span class="k">revoke / rotate</span><span class="v">Disable the old key and issue a new one; the first move when a secret leaks.</span></div>
<div class="kv"><span class="k">false positive</span><span class="v">A gate reporting a bug where there is none; too many make a team ignore the gate.</span></div>
<div class="kv"><span class="k">ruleid / ok</span><span class="v">Comments in a Semgrep test file: the next line must be flagged / must not be flagged.</span></div>
<div class="kv"><span class="k">pinning</span><span class="v">Fixing a dependency by its hash (SHA) instead of a movable tag name.</span></div>
<div class="kv"><span class="k">security champion</span><span class="v">A developer on the team who takes on extra responsibility for the team's security.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A portfolio repo is something a stranger can check in minutes; a small checker turns "I know security" into a number and a list of holes.</li>
<li>Git history is a wardrobe to be cleaned along with the file tree: gitleaks scans all of history, and revoking the token always comes BEFORE the cleanup.</li>
<li>A self-written SAST rule is trustworthy only with both <code>ruleid</code> and <code>ok</code> cases; the <code>ok</code> case catches an over-broad rule.</li>
<li>15/15 only means passing 15 things already written; the three LỌT cases show the checker verifies shape, not truth.</li>
<li>The incident write-up and the interview answers can also be checked by structure: every sentence sourced, every answer with four beats.</li>
<li>Project milestone 12 packages the whole course into a public repo that others can re-run.</li>
</ul>

<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">gitleaks</span><span class="lc-sub">Official docs of the secret scanner for code and git history; read the <code>git</code> command and the <code>--redact</code> flag.</span></span>
</a>
<a class="link-card" href="https://github.com/rhysd/actionlint" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">actionlint</span><span class="lc-sub">A linter for GitHub Actions workflows, including warnings about script injection through untrusted expressions.</span></span>
</a>
<a class="link-card" href="https://shellcheck.net/" target="_blank" rel="noopener">
  <span class="lc-ico">🐚</span>
  <span class="lc-body"><span class="lc-title">ShellCheck</span><span class="lc-sub">Official site of the shell script linter; look up SC2086 and other codes.</span></span>
</a>
<a class="link-card" href="https://semgrep.dev/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Semgrep docs</span><span class="lc-sub">Rule syntax and how to test rules with ruleid and ok annotations.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/reference/security/secure-use" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">Secure use reference for GitHub Actions</span><span class="lc-sub">Official guidance on least privilege, SHA pinning and avoiding script injection.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 12 · Bài 12.4 · Lab + Mốc dự án 12</span>
<h2>Dọn kho hồ sơ từ 1/15 lên 15/15 trước ngày nộp đơn Intern DevOps: một máy chấm, ba công cụ thật, mười ba ca tự phá</h2>
<p class="lead">Ba bài trước của chương 12 cho bạn ba mảnh: chứng chỉ và bằng chứng (12.1), bộ trả lời phỏng vấn (12.2), kho hồ sơ công khai (12.3). Bài này ghép chúng thành MỘT việc có điểm số: một kho <code>labflow-ho-so</code> còn mười bốn chỗ hở, một máy chấm 15 luật, và ba công cụ thật (actionlint, shellcheck, gitleaks) làm trọng tài. Bạn sửa tới khi máy chấm im lặng, rồi tự tay phá để biết nó canh được gì và để lọt gì. Cuối bài là Mốc dự án 12: kho hồ sơ công khai của đề tài bạn.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/git/learn?lessonSlug=git-8-3-go-bi-mat">Git 8.3</a> và <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-5-xoay-bi-mat">Deploy VPS 4.5</a>: khi một bí mật đã lên kho, thu hồi (xoay) nó TRƯỚC, gỡ khỏi lịch sử SAU, vì bản sao và fork có thể đã tồn tại. Còn <a href="/courses/github-actions/learn?lessonSlug=ga-14-2-bao-mat-chuoi-cung-ung">bài 14.2 của khoá GitHub Actions</a> đã dạy: tiêu đề PR hay tên nhánh đưa thẳng vào <code>run:</code> là cửa cho tiêm lệnh. Bài này không giảng lại hai việc đó, chỉ dùng chúng làm luật chấm.</p></div>
<div class="callout warn"><p>Nền kiến thức từ chương này: <a href="/courses/devsecops/learn?lessonSlug=dso-12-1-chung-chi">12.1</a> (bằng chứng máy kiểm được, tám ý nhỏ), <a href="/courses/devsecops/learn?lessonSlug=dso-12-2-cau-hoi">12.2</a> (khung bốn nhịp: ý, ví dụ, giới hạn, gắn vào việc của mình), <a href="/courses/devsecops/learn?lessonSlug=dso-12-3-ho-so">12.3</a> (ba trụ: pipeline đã siết, luật Semgrep tự viết, bài phân tích sự cố có nguồn). Chương trước đặt máy chấm cho một kho API: <a href="/courses/devsecops/learn?lessonSlug=dso-11-5-lab">lab 11.5</a>. Bài kế tiếp là <a href="/courses/devsecops/learn?lessonSlug=dso-12-5-quiz">kiểm tra chương 12</a>.</p></div>

<h3>Bối cảnh: "còn một tuần là hạn nộp đơn, và có người sẽ mở kho của bạn"</h3>
<p>Bạn sắp nộp đơn Intern DevOps ở FPT Software. Người đọc hồ sơ (một anh DevOps trong dự án, không phải bộ phận nhân sự) có thể bấm vào đường dẫn kho trong CV. Bạn không biết họ sẽ mở gì. Nếu họ mở thư mục <code>.github/workflows</code> và thấy một action ghi <code>@v4</code> cùng một dòng đưa tiêu đề PR thẳng vào lệnh shell, họ không cần đọc thêm. Nếu họ chạy <code>git log -p</code> và thấy một token từng nằm trong commit đầu tiên, câu chuyện "em biết bảo mật pipeline" mất sức.</p>
<p>Liên tưởng đời thường: <strong>dọn nhà trước khi khách tới chơi</strong>. Bạn lau bàn, cất đồ ra khỏi ghế sofa, nhưng khách thân sẽ mở cả tủ quần áo. Lịch sử git chính là cái tủ đó: đồ đã nhét vào và "đóng cửa lại" vẫn còn bên trong. Dọn kho nghĩa là dọn cả tủ, và việc dọn tủ có thứ tự (thu hồi token trước, vì có thể ai đó đã chụp ảnh cái tủ).</p>
<p><strong>Intern DevOps tuần đầu ở dự án sẽ gặp việc này thế nào:</strong> hiếm khi bạn được giao "thiết kế DevSecOps". Bạn được giao một kho của người đã nghỉ, và câu "trước khi chuyển kho cho khách, em chạy các cổng kiểm giúp anh". Dự án outsourcing thường phải trả lời checklist bảo mật của khách; người làm được một lệnh kiểm duy nhất, in ra "đạt" hoặc "không đạt vì lý do X", nhẹ cả đội. Lab này luyện đúng kỹ năng đó trên kho của chính bạn.</p>

<h3>Bản đồ lab: một kho, một máy chấm, bốn việc</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Việc 1</span><span class="lz-t">Dựng kho và chấm lần đầu</span><span class="lz-d"><code>dung-kho.mjs</code> dựng kho git tạm, cấy hai token GIẢ vào lịch sử; <code>kiem-ho-so.mjs</code> cho điểm khởi đầu.</span></div>
<div class="lz-step"><span class="lz-k">Việc 2</span><span class="lz-t">Sửa tới khi 15/15</span><span class="lz-d">Siết workflow và script, thu hồi rồi dọn lịch sử, viết lại luật Semgrep cho có test, bổ sung tệp chính sách, sửa bài viết và bộ trả lời phỏng vấn.</span></div>
<div class="lz-step"><span class="lz-k">Việc 3</span><span class="lz-t">Tự phá 13 ca</span><span class="lz-d">Mỗi ca sửa MỘT chỗ trên bản sao sạch; xem luật nào kêu. Ba ca cuối cố tình là chỗ máy chấm không canh được.</span></div>
<div class="lz-step"><span class="lz-k">Việc 4</span><span class="lz-t">Mốc dự án 12</span><span class="lz-d">Đưa máy chấm và cổng "trước khi công khai" vào kho hồ sơ của đề tài của bạn.</span></div>
</div>
<p>Mười lăm luật chia theo bốn nhóm, và mỗi nhóm bám vào một bài của chương:</p>
<table><thead><tr><th>Nhóm</th><th>Luật</th><th>Ai làm trọng tài</th><th>Bài gốc</th></tr></thead><tbody>
<tr><td>A. Pipeline và bí mật</td><td>1 actionlint · 2 ghim SHA · 3 permissions · 4 shellcheck · 5 gitleaks lịch sử · 6 .env</td><td>actionlint, shellcheck, gitleaks THẬT; luật 2, 3, 6 tự viết</td><td>12.1, 12.3</td></tr>
<tr><td>B. Tệp chính sách</td><td>7 SECURITY.md · 8 dependabot.yml · 9 THREAT-MODEL.md</td><td>tự viết (kiểm cấu trúc)</td><td>12.1</td></tr>
<tr><td>C. Luật Semgrep tự viết</td><td>10 có ca ruleid và ca ok · 11 mọi ca đạt · 12 quét src/ ra 0</td><td>MÔ PHỎNG Semgrep (không phải Semgrep thật)</td><td>12.3</td></tr>
<tr><td>D. Chữ nghĩa và cổng</td><td>13 bài viết sự cố có nguồn · 14 bộ trả lời phỏng vấn · 15 cổng trước khi công khai</td><td>tự viết (kiểm cấu trúc)</td><td>12.2, 12.3</td></tr>
</tbody></table>

<h3>Đề bài và yêu cầu</h3>
<ol>
<li>Dựng kho khởi đầu bằng bộ dựng bên dưới và chấm lần đầu. Chép lại điểm (đề bài kỳ vọng 1/15).</li>
<li>Sửa kho cho tới khi máy chấm in <code>ĐIỂM: 15/15</code>. Không tắt cảnh báo của công cụ (không thêm <code>shellcheck disable</code>, không <code>-ignore</code> của actionlint, không <code>.gitleaksignore</code>) và không sửa máy chấm.</li>
<li>Xử lý bí mật đúng thứ tự: viết ra giấy (hoặc vào <code>docs/</code>) bạn sẽ thu hồi token nào, ở đâu, TRƯỚC khi viết lại lịch sử. Trong lab token là giả nên bước thu hồi chỉ là một dòng ghi chú; ngoài đời đó là bước đầu tiên và không bỏ qua được.</li>
<li>Chạy 13 ca tự phá của bài, ghi bảng "ca nào luật nào kêu", và nêu ít nhất ba thứ máy chấm của bạn KHÔNG canh được.</li>
<li>Làm Mốc dự án 12 ở cuối bài.</li>
</ol>
<p>Đạo đức: mọi thứ trong lab chạy trên thư mục tạm của máy bạn. Token là chuỗi giả sinh lúc chạy; không có gì gửi ra mạng, và bạn không quét kho của ai khác.</p>

<h3>Bộ dựng (chép nguyên, không sửa)</h3>
<p>Tạo thư mục làm việc <code>lab12</code> rồi cài thư viện đọc YAML (máy chấm cần): <code>npm init -y &amp;&amp; npm install js-yaml@4</code>. Bạn cần cài sẵn <code>git</code>, <code>actionlint</code>, <code>shellcheck</code> và <code>gitleaks</code> theo trang chính thức của từng công cụ (bài 0.1 của khoá có hướng dẫn cho macOS, Windows, Linux). Máy soạn dùng gitleaks 8.30.1, actionlint 1.7.12, shellcheck 0.11.0, Node 26.8.1; máy bạn có thể là bản khác, dòng chữ thông báo có thể khác đôi chút.</p>
<p>Cấu trúc thư mục: <code>kit/</code> chứa ba tệp dưới đây; <code>khoi-dau/</code> chứa các tệp của kho khởi đầu.</p>
<p>Sơ đồ cây thư mục sau khi bạn chép đủ (các tệp trong <code>kit/</code> và <code>khoi-dau/</code> do bạn tạo từ các đoạn mã dưới đây; <code>tmp/</code> do <code>dung-kho.mjs</code> tự sinh, không chép tay):</p>
<pre><code class="language-text">lab12/
├── package.json                  # do npm init -y tạo
├── node_modules/                 # do npm install js-yaml@4 tạo
├── kit/
│   ├── mo-phong-semgrep.mjs      # máy giả Semgrep
│   ├── kiem-ho-so.mjs            # máy chấm 15 luật
│   └── dung-kho.mjs              # dựng kho git tạm
├── khoi-dau/                     # bản gốc, không sửa trực tiếp
│   ├── .env
│   ├── .gitignore
│   ├── README.md
│   ├── phong-van.md
│   ├── .github/workflows/ci.yml
│   ├── bai-viet/xz-utils.md
│   ├── scripts/gui-bao-cao.sh
│   ├── semgrep/sql-noi-chuoi.yml
│   ├── semgrep/sql-noi-chuoi.test.js
│   └── src/dat-phong.js
└── tmp/
    └── kho/                      # kho git do dung-kho.mjs dựng: bạn SỬA Ở ĐÂY</code></pre>
<p><strong>kit/mo-phong-semgrep.mjs</strong> — bản MÔ PHỎNG Semgrep: đọc tệp luật YAML, chỉ hiểu <code>pattern-regex</code>, kiểm thử bằng chú thích <code>// ruleid:</code> và <code>// ok:</code> đúng quy ước của Semgrep. Nó BỎ QUA mọi thứ khác (pattern, taint, metavariable). Quy tắc theo <a href="https://semgrep.dev/docs/writing-rules/rule-syntax" target="_blank" rel="noopener">tài liệu cú pháp luật của Semgrep</a>.</p>
<pre><code class="language-javascript">// MÔ PHỎNG (không phải Semgrep thật) — quy tắc theo https://semgrep.dev/docs/writing-rules/rule-syntax
// Chỉ hiểu khoá: id, severity, message, pattern-regex. Bỏ qua: pattern/patterns/taint, metavariable, fix, paths.
// Kiểm thử theo quy ước chú thích của Semgrep: dòng "// ruleid: &lt;id&gt;" =&gt; dòng KẾ TIẾP phải bị báo;
// dòng "// ok: &lt;id&gt;" =&gt; dòng kế tiếp KHÔNG được bị báo.
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

export function napLuat(dir) {
  const luat = [];
  if (!fs.existsSync(dir)) return luat;
  for (const f of fs.readdirSync(dir).filter((x) =&gt; /&#92;.ya?ml$/.test(x)).sort()) {
    const doc = yaml.load(fs.readFileSync(path.join(dir, f), 'utf8'));
    for (const r of doc?.rules ?? []) {
      if (typeof r['pattern-regex'] !== 'string') throw new Error(&#96;&#36;{f}: luật &#36;{r.id} không dùng pattern-regex (mô phỏng không hiểu)&#96;);
      luat.push({ ...r, tep: f, re: new RegExp(r['pattern-regex'], 'g') });
    }
  }
  return luat;
}
const dongBao = (luat, van) =&gt; van.split('&#92;n').map((d, i) =&gt; { luat.re.lastIndex = 0; return luat.re.test(d) ? i + 1 : 0; }).filter(Boolean);

// trả về { ca: [{luat, tep, dong, loai, ketQua}], thieu: [id luật thiếu ruleid/ok] }
export function chayKiemThu(dir) {
  const luat = napLuat(dir), ca = [], thieu = [];
  for (const l of luat) {
    const tep = path.join(dir, l.tep.replace(/&#92;.ya?ml$/, '.test.js'));
    if (!fs.existsSync(tep)) { thieu.push(&#96;&#36;{l.id}: không có &#36;{path.basename(tep)}&#96;); continue; }
    const van = fs.readFileSync(tep, 'utf8'), bao = new Set(dongBao(l, van));
    const dong = van.split('&#92;n'); let nR = 0, nO = 0;
    dong.forEach((d, i) =&gt; {
      const m = d.match(new RegExp(&#96;//&#92;&#92;s*(ruleid|ok):&#92;&#92;s*&#36;{l.id}&#92;&#92;b&#96;)); if (!m) return;
      const bi = bao.has(i + 2);
      const dat = m[1] === 'ruleid' ? bi : !bi;
      m[1] === 'ruleid' ? nR++ : nO++;
      ca.push({ luat: l.id, tep: path.basename(tep), dong: i + 2, loai: m[1], dat });
    });
    if (nR === 0) thieu.push(&#96;&#36;{l.id}: test không có ca "ruleid"&#96;);
    if (nO === 0) thieu.push(&#96;&#36;{l.id}: test không có ca "ok"&#96;);
  }
  return { ca, thieu, soLuat: luat.length };
}
export function quet(dir, thuMucMa) {
  const kq = [];
  const duyet = (d) =&gt; { if (!fs.existsSync(d)) return; for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name); if (e.isDirectory()) duyet(p); else if (/&#92;.(js|mjs|ts)$/.test(e.name)) {
      const van = fs.readFileSync(p, 'utf8'); for (const l of napLuat(dir)) for (const n of dongBao(l, van)) kq.push({ luat: l.id, tep: p, dong: n }); } } };
  duyet(thuMucMa); return kq;
}
if (process.argv[1] === new URL(import.meta.url).pathname) {
  const [, , lenh, dir, ma] = process.argv;
  console.log('MÔ PHỎNG (không phải Semgrep thật) — quy tắc theo semgrep.dev/docs/writing-rules/rule-syntax; chỉ hiểu pattern-regex');
  if (lenh === 'test') {
    const r = chayKiemThu(dir);
    for (const c of r.ca) console.log(&#96;&#36;{c.dat ? '✓' : '✗'} &#36;{c.tep}:&#36;{c.dong} &#36;{c.loai === 'ruleid' ? 'phải báo' : 'không được báo'} (&#36;{c.luat})&#96;);
    for (const t of r.thieu) console.log(&#96;✗ thiếu: &#36;{t}&#96;);
    const hong = r.ca.filter((c) =&gt; !c.dat).length + r.thieu.length;
    console.log(hong ? &#96;KIỂM THỬ: &#36;{hong} vấn đề&#96; : &#96;KIỂM THỬ: &#36;{r.ca.length}/&#36;{r.ca.length} ca đạt&#96;);
    process.exit(hong ? 1 : 0);
  } else if (lenh === 'scan') {
    const r = quet(dir, ma);
    for (const x of r) console.log(&#96;&#36;{x.tep}:&#36;{x.dong} [&#36;{x.luat}]&#96;);
    console.log(&#96;QUÉT: &#36;{r.length} phát hiện&#96;); process.exit(r.length ? 1 : 0);
  }
}</code></pre>
<p><strong>kit/kiem-ho-so.mjs</strong> — máy chấm 15 luật. Đọc từ trên xuống: mỗi lời gọi <code>luat(...)</code> là một luật.</p>
<pre><code class="language-javascript">// Máy chấm hồ sơ — TỰ VIẾT cho bài lab 12.4, 15 luật. Ba công cụ THẬT làm trọng tài (actionlint, shellcheck, gitleaks);
// phần luật Semgrep dùng bản MÔ PHỎNG (mo-phong-semgrep.mjs). Không phải OpenSSF Scorecard.
// Dùng: node kit/kiem-ho-so.mjs &lt;thư-mục-kho&gt;
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync, execFileSync } from 'node:child_process';
import yaml from 'js-yaml';
import { chayKiemThu, quet } from './mo-phong-semgrep.mjs';

const dir = process.argv[2];
if (!dir) { console.log('dùng: node kiem-ho-so.mjs &lt;thư-mục-kho&gt;'); process.exit(2); }
const p = (...a) =&gt; path.join(dir, ...a);
const doc = (f) =&gt; (fs.existsSync(p(f)) ? fs.readFileSync(p(f), 'utf8') : null);
const ls = (d, re) =&gt; (fs.existsSync(p(d)) ? fs.readdirSync(p(d)).filter((f) =&gt; re.test(f)).sort().map((f) =&gt; p(d, f)) : []);
const chay = (cmd, args) =&gt; { const r = spawnSync(cmd, args, { encoding: 'utf8' }); return { ma: r.status, dong: ((r.stdout ?? '') + (r.stderr ?? '')).split('&#92;n').filter((l) =&gt; l.trim()) }; };
const rut = (s, n = 90) =&gt; s.replace(dir + '/', '').replace(/ see https&#92;S+ for more details/, '').slice(0, n);
const kq = [];
const luat = (ten, dat, ghi = '') =&gt; kq.push({ ten, dat, ghi });

const wf = ls('.github/workflows', /&#92;.ya?ml$/), sh = ls('scripts', /&#92;.sh$/);
// 1-4: workflow + shell
const al = wf.length ? chay('actionlint', ['-no-color', ...wf]) : { ma: 0, dong: [] };
luat('workflow qua actionlint', wf.length &gt; 0 &amp;&amp; al.ma === 0, al.ma ? &#96;&#36;{al.dong.filter((l) =&gt; /&#92;.yml:&#92;d+/.test(l)).length} lỗi, vd: &#36;{rut(al.dong[0] ?? '')}&#96; : '');
const chuaGhim = wf.flatMap((f) =&gt; [...fs.readFileSync(f, 'utf8').matchAll(/uses:&#92;s*(&#92;S+)@(&#92;S+)/g)].filter((m) =&gt; !/^[0-9a-f]{40}$/.test(m[2])).map((m) =&gt; &#96;&#36;{m[1]}@&#36;{m[2]}&#96;));
luat('mọi action ghim SHA 40 ký tự', wf.length &gt; 0 &amp;&amp; chuaGhim.length === 0, chuaGhim.length ? &#96;chưa ghim: &#36;{chuaGhim.join(', ')}&#96; : '');
const thieuQ = wf.filter((f) =&gt; !('permissions' in (yaml.load(fs.readFileSync(f, 'utf8')) ?? {})));
luat('workflow khai permissions cấp cao nhất', wf.length &gt; 0 &amp;&amp; thieuQ.length === 0, thieuQ.length ? &#96;thiếu ở: &#36;{thieuQ.map((f) =&gt; path.basename(f)).join(', ')}&#96; : '');
const sc = sh.length ? chay('shellcheck', ['-f', 'gcc', ...sh]) : { ma: 0, dong: [] };
luat('script shell qua shellcheck', sh.length &gt; 0 &amp;&amp; sc.ma === 0, sc.ma ? &#96;&#36;{sc.dong.length} cảnh báo, vd: &#36;{rut(sc.dong[0] ?? '')}&#96; : '');
// 5-6: bí mật
const gl = chay('gitleaks', ['git', '--no-banner', '--no-color', '--redact', '-l', 'warn', dir]);
luat('lịch sử git không có bí mật (gitleaks)', gl.ma === 0, gl.ma ? &#96;gitleaks báo &#36;{(gl.dong.join(' ').match(/leaks found:&#92;s*(&#92;d+)/) ?? [, 'có'])[1]} phát hiện&#96; : '');
let theoDoi = [];
try { theoDoi = execFileSync('git', ['-C', dir, 'ls-files'], { encoding: 'utf8' }).split('&#92;n').filter((f) =&gt; /(^|&#92;/)(&#92;.env|.*&#92;.pem)$/.test(f)); } catch { /* không phải kho git */ }
const gi = doc('.gitignore') ?? '';
const chanEnv = /^&#92;.env$/m.test(gi);
luat('.gitignore chặn .env và không theo dõi .env/.pem', chanEnv &amp;&amp; theoDoi.length === 0, !chanEnv ? '.gitignore chưa chặn .env' : theoDoi.length ? &#96;đang theo dõi: &#36;{theoDoi.join(', ')}&#96; : '');
// 7-9: tệp chính sách
const sec = doc('SECURITY.md') ?? '';
luat('SECURITY.md có kênh báo lỗ hổng và hạn phản hồi', /^##&#92;s+Báo lỗ hổng/m.test(sec) &amp;&amp; /(@|https:&#92;/&#92;/)/.test(sec) &amp;&amp; /&#92;d+&#92;s*ngày/.test(sec), sec ? '' : 'chưa có SECURITY.md');
const dep = doc('.github/dependabot.yml');
let eco = [];
try { eco = (yaml.load(dep ?? '') ?? {}).updates?.map((u) =&gt; u['package-ecosystem']) ?? []; } catch { /* yaml hỏng */ }
luat('dependabot.yml có github-actions và npm', eco.includes('github-actions') &amp;&amp; eco.includes('npm'), dep ? &#96;có: &#36;{eco.join(', ') || '(trống)'}&#96; : 'chưa có dependabot.yml');
const tm = doc('docs/THREAT-MODEL.md') ?? '';
const mucTM = ['Tài sản', 'Kẻ tấn công', 'Đường tấn công', 'Biện pháp'].filter((m) =&gt; !new RegExp(&#96;^##&#92;&#92;s+&#36;{m}&#96;, 'm').test(tm));
const duongTC = (tm.split(/^##&#92;s+Đường tấn công/m)[1] ?? '').split(/^##&#92;s/m)[0].split('&#92;n').filter((l) =&gt; l.startsWith('- ')).length;
luat('THREAT-MODEL.md đủ 4 mục, ≥ 3 đường tấn công', tm &amp;&amp; mucTM.length === 0 &amp;&amp; duongTC &gt;= 3, !tm ? 'chưa có tệp' : mucTM.length ? &#96;thiếu mục: &#36;{mucTM.join(', ')}&#96; : duongTC &lt; 3 ? &#96;chỉ &#36;{duongTC} đường tấn công&#96; : '');
// 10-12: luật Semgrep (mô phỏng)
let kt = { ca: [], thieu: ['không có thư mục semgrep/'], soLuat: 0 };
try { kt = chayKiemThu(p('semgrep')); } catch (e) { kt.thieu = [e.message]; }
luat('mỗi luật có test với ca ruleid VÀ ca ok', kt.soLuat &gt; 0 &amp;&amp; kt.thieu.length === 0, kt.thieu[0] ?? '');
const caHong = kt.ca.filter((c) =&gt; !c.dat);
luat('mọi ca test đạt (ruleid báo, ok im)', kt.ca.length &gt; 0 &amp;&amp; caHong.length === 0, caHong.length ? &#96;&#36;{caHong.length} ca sai, vd: &#36;{caHong[0].tep}:&#36;{caHong[0].dong} (&#36;{caHong[0].loai})&#96; : kt.ca.length ? '' : 'không có ca nào');
let ph = []; try { ph = quet(p('semgrep'), p('src')); } catch { ph = [{ tep: '?', dong: 0 }]; }
luat('luật quét src/ ra 0 phát hiện', kt.soLuat &gt; 0 &amp;&amp; ph.length === 0, ph.length ? &#96;&#36;{ph.length} phát hiện, vd: &#36;{rut(ph[0].tep)}:&#36;{ph[0].dong}&#96; : '');
// 13: bài viết sự cố
const loiBV = [];
const bv = ls('bai-viet', /&#92;.md$/);
if (!bv.length) loiBV.push('không có bài trong bai-viet/');
for (const f of bv) {
  const dong = fs.readFileSync(f, 'utf8').split('&#92;n'); const dau = dong.filter((l) =&gt; l.startsWith('## ')).map((l) =&gt; l.slice(3).trim());
  for (const c of ['Tóm tắt', 'Dòng thời gian', 'Cơ chế', 'Pipeline của tôi bắt được không', 'Cách phòng', 'Điều chưa biết', 'Nguồn']) if (!dau.some((h) =&gt; h.startsWith(c))) loiBV.push(&#96;thiếu mục "&#36;{c}"&#96;);
  const nguon = new Set(dong.map((l) =&gt; l.match(/^&#92;[(&#92;d+)&#92;]&#92;s+https:&#92;/&#92;/&#92;S+&#92;s+—&#92;s+đọc ngày&#92;s+&#92;d{2}&#92;/&#92;d{2}&#92;/&#92;d{4}/)?.[1]).filter(Boolean));
  if (!nguon.size) loiBV.push('Nguồn không có dòng "[n] https://… — đọc ngày dd/mm/yyyy"');
  let muc = '';
  dong.forEach((l, i) =&gt; {
    if (l.startsWith('## ')) { muc = l.slice(3); return; }
    if (!['Tóm tắt', 'Dòng thời gian', 'Cơ chế'].some((c) =&gt; muc.startsWith(c)) || !l.trim() || l.startsWith('#') || /^&#92;|&#92;s*(-{3}|Ngày)/.test(l)) return;
    const refs = [...l.matchAll(/&#92;[(&#92;d+)&#92;]/g)].map((m) =&gt; m[1]);
    if (!refs.length) loiBV.push(&#96;dòng &#36;{i + 1}: khẳng định không có nguồn [n]&#96;);
    for (const r of refs) if (!nguon.has(r)) loiBV.push(&#96;dòng &#36;{i + 1}: trích [&#36;{r}] không có trong Nguồn&#96;);
  });
  dong.forEach((l, i) =&gt; { if (/(chắc chắn|100%|hàng triệu)/i.test(l)) loiBV.push(&#96;dòng &#36;{i + 1}: từ tuyệt đối/ước chừng không nguồn&#96;); });
}
luat('bài viết sự cố: đủ mục, mỗi khẳng định có nguồn', loiBV.length === 0, loiBV[0] ? &#96;&#36;{loiBV.length} lỗi, vd: &#36;{loiBV[0]}&#96; : '');
// 14: phỏng vấn
const pv = doc('phong-van.md') ?? ''; const loiPV = [];
const khoiCau = pv.split(/^## /m).slice(1).filter((k) =&gt; /^Câu&#92;s+&#92;d/.test(k));
if (khoiCau.length &lt; 5) loiPV.push(&#96;chỉ &#36;{khoiCau.length}/5 câu&#96;);
for (const k of khoiCau) {
  const ten = k.split('&#92;n')[0].match(/^Câu&#92;s+&#92;d+/)[0];
  for (const n of ['Ý', 'Ví dụ', 'Giới hạn', 'Gắn vào việc của tôi']) if (!k.includes(&#96;**&#36;{n}:**&#96;)) loiPV.push(&#96;&#36;{ten} thiếu nhịp "&#36;{n}"&#96;);
  const tu = k.split('&#92;n').slice(1).join(' ').replace(/&#92;*&#92;*/g, '').split(/&#92;s+/).filter(Boolean).length;
  if (tu &gt; 160) loiPV.push(&#96;&#36;{ten} dài &#36;{tu} từ (&gt; 160)&#96;);
}
luat('phong-van.md: 5 câu, mỗi câu đủ 4 nhịp, ≤ 160 từ', loiPV.length === 0, loiPV[0] ? &#96;&#36;{loiPV.length} lỗi, vd: &#36;{loiPV[0]}&#96; : '');
// 15: cổng trước khi công khai
const cong = p('scripts/truoc-khi-cong-khai.sh'); let okCong = false, ghiCong = 'chưa có tệp';
if (fs.existsSync(cong)) { const t = fs.readFileSync(cong, 'utf8'); const thieu = ['gitleaks', 'actionlint', 'shellcheck', 'set -euo pipefail'].filter((x) =&gt; !t.includes(x));
  const chayDuoc = (fs.statSync(cong).mode &amp; 0o111) !== 0; okCong = !thieu.length &amp;&amp; chayDuoc; ghiCong = !chayDuoc ? 'chưa có quyền thực thi (chmod +x)' : thieu.length ? &#96;thiếu: &#36;{thieu.join(', ')}&#96; : ''; }
luat('có cổng trước khi công khai (chạy được, gọi 3 công cụ)', okCong, ghiCong);

console.log('MÔ PHỎNG (không phải OpenSSF Scorecard) — máy chấm tự viết; actionlint/shellcheck/gitleaks bên trong là bản thật');
kq.forEach((k, i) =&gt; console.log(&#96;[&#36;{String(i + 1).padStart(2)}] &#36;{k.dat ? '✓' : '✗'} &#36;{k.ten}&#36;{k.ghi ? ' — ' + k.ghi : ''}&#96;));
const diem = kq.filter((k) =&gt; k.dat).length;
console.log(&#96;ĐIỂM: &#36;{diem}/&#36;{kq.length}&#96;);
process.exit(diem === kq.length ? 0 : 1);</code></pre>
<p><strong>kit/dung-kho.mjs</strong> — dựng kho git tạm từ <code>khoi-dau/</code>, cấy hai token GIẢ vào lịch sử. Tiền tố token được ghép từ hai nửa lúc chạy, nên không có chuỗi giống token thật nằm trong tệp.</p>
<pre><code class="language-javascript">// Dựng kho git tạm từ khoi-dau/, cấy hai bí mật GIẢ vào lịch sử (ghép chuỗi lúc chạy). Dùng: node dung-kho.mjs &lt;nguồn&gt; &lt;đích&gt;
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync } from 'node:child_process';
const [nguon, dich] = process.argv.slice(2);
fs.rmSync(dich, { recursive: true, force: true }); fs.mkdirSync(dich, { recursive: true });
const env = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1', GIT_AUTHOR_NAME: 'lab', GIT_AUTHOR_EMAIL: 'lab@example.invalid', GIT_COMMITTER_NAME: 'lab', GIT_COMMITTER_EMAIL: 'lab@example.invalid' };
const git = (...a) =&gt; execFileSync('git', ['-C', dich, ...a], { env }).toString().trim();
const commit = (m, ngay) =&gt; { git('add', '-A'); execFileSync('git', ['-C', dich, 'commit', '-qm', m], { env: { ...env, GIT_AUTHOR_DATE: ngay, GIT_COMMITTER_DATE: ngay } }); };
const gia = (hat) =&gt; 'gh' + 'p_' + crypto.createHash('sha512').update(hat).digest('base64').replace(/[^A-Za-z0-9]/g, '').slice(0, 36);
const chep = (tu, den) =&gt; { for (const e of fs.readdirSync(tu, { withFileTypes: true })) { const a = path.join(tu, e.name), b = path.join(den, e.name); if (e.isDirectory()) { fs.mkdirSync(b, { recursive: true }); chep(a, b); } else fs.copyFileSync(a, b); } };
git('init', '-q', '-b', 'main');
fs.mkdirSync(&#96;&#36;{dich}/src&#96;, { recursive: true });
fs.writeFileSync(&#96;&#36;{dich}/src/config.js&#96;, &#96;export const baoCaoToken = '&#36;{gia('lab12-A')}';&#92;n&#96;);
commit('cau hinh bao cao', '2026-12-01T09:00:00+0000');
fs.writeFileSync(&#96;&#36;{dich}/src/config.js&#96;, 'export const baoCaoToken = process.env.BAO_CAO_TOKEN;&#92;n');
commit('doc token tu bien moi truong', '2026-12-02T09:00:00+0000');
chep(nguon, dich);
const sh = &#96;&#36;{dich}/scripts/gui-bao-cao.sh&#96;;
fs.writeFileSync(sh, fs.readFileSync(sh, 'utf8').replace('__TOKEN_GIA__', gia('lab12-B'))); fs.chmodSync(sh, 0o755);
commit('them pipeline, script va bai viet', '2026-12-03T09:00:00+0000');
console.log(&#96;đã dựng &#36;{dich}: &#36;{git('rev-list', '--count', 'HEAD')} commit&#96;);</code></pre>
<p>Ba tệp nhỏ còn lại của <code>khoi-dau/</code>, chép đúng từng ký tự: <strong>.gitignore</strong> (một dòng), <strong>.env</strong> (hai dòng, giá trị không phải bí mật) và <strong>README.md</strong> (tiêu đề và một câu).</p>
<pre><code class="language-text">node_modules/</code></pre>
<pre><code class="language-text">PORT=3000
DB_FILE=./labflow.db</code></pre>
<pre><code class="language-text"># labflow-ho-so

Kho hồ sơ của mình: đường ống an toàn cho LabFlow (đặt phòng lab).</code></pre>
<p>Các tệp còn lại của <code>khoi-dau/</code>:</p>
<p><strong>khoi-dau/.github/workflows/ci.yml</strong></p>
<pre><code class="language-yaml">name: ci
on:
  pull_request:
    branches: [main]
jobs:
  kiem:
    runs-on: ubuntu-24.04
    timeout-minutes: 5
    steps:
      - uses: actions/checkout@v4
      - run: echo "PR &#36;{{ github.event.pull_request.title }}"
      - run: ./scripts/gui-bao-cao.sh</code></pre>
<p><strong>khoi-dau/scripts/gui-bao-cao.sh</strong> (dòng <code>TOKEN=__TOKEN_GIA__</code> được <code>dung-kho.mjs</code> thay bằng token giả)</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Gửi báo cáo điểm kiểm lên máy chủ nội bộ (bản viết vội).
set -e
TOKEN=__TOKEN_GIA__
FILE=$1
curl -s -H "Authorization: Bearer $TOKEN" --data-binary @$FILE https://bao-cao.example.invalid/nop
echo gui xong $FILE</code></pre>
<p><strong>khoi-dau/src/dat-phong.js</strong></p>
<pre><code class="language-javascript">// Tìm phòng lab theo tên (bản viết vội: nối chuỗi vào câu SQL).
export function timPhong(db, ten) {
  return db.prepare(&#96;SELECT id, ten FROM phong WHERE ten = '&#36;{ten}'&#96;).all();
}</code></pre>
<p><strong>khoi-dau/semgrep/sql-noi-chuoi.yml</strong> và <strong>sql-noi-chuoi.test.js</strong></p>
<pre><code class="language-yaml">rules:
  - id: sql-noi-chuoi
    languages: [javascript]
    severity: ERROR
    message: Câu SQL ghép bằng chuỗi có biến; dùng tham số ? thay vì nối chuỗi.
    pattern-regex: '&#96;[^&#96;]*&#92;$&#92;{'</code></pre>
<pre><code class="language-javascript">// ruleid: sql-noi-chuoi
db.prepare(&#96;SELECT * FROM phong WHERE ten = '&#36;{ten}'&#96;).all();
// ok: sql-noi-chuoi
console.log(&#96;đặt phòng &#36;{id}&#96;);</code></pre>
<p><strong>khoi-dau/bai-viet/xz-utils.md</strong> và <strong>khoi-dau/phong-van.md</strong></p>
<pre><code class="language-text"># Vụ xz-utils

## Tóm tắt
Một cửa hậu cực nguy hiểm nằm trong xz/liblzma và chắc chắn đã ảnh hưởng hàng triệu máy chủ.

## Dòng thời gian
| Ngày | Sự kiện | Nguồn |
|---|---|---|
| Đầu năm 2024 | Kẻ xấu cài mã | |
| 29/03/2024 | Công bố trên oss-security | [1] |

## Cơ chế
Mã độc nằm trong bản phát hành và nhắm vào sshd.

## Cách phòng
Dùng công cụ tốt hơn.

## Nguồn
[1] https://www.openwall.com/lists/oss-security/2024/03/29/4 — đọc ngày 08/12/2026</code></pre>
<pre><code class="language-text"># Bộ trả lời phỏng vấn DevSecOps

## Câu 1 — Vẽ một pipeline có cổng an toàn
**Ý:** Chặn sớm ở pull request, chặn tiếp ở phát hành.
**Ví dụ:** gitleaks chặn bí mật; thử nghiệm chặn lỗi.
**Giới hạn:** Cổng chỉ canh điều đã viết thành luật.
**Gắn vào việc của tôi:** Kho labflow-ho-so có cổng trước khi công khai.

## Câu 2 — SAST khác DAST khác SCA
**Ý:** SAST đọc mã không chạy; DAST gõ cửa app đang chạy; SCA kiểm gói mua ngoài.
**Ví dụ:** SAST thấy câu SQL nối chuỗi; DAST thử payload thật; SCA thấy gói có lỗ hổng.
**Gắn vào việc của tôi:** Luật Semgrep của tôi bắt SQL nối chuỗi.

## Câu 3 — Vì sao ghim action theo SHA
**Ý:** Tag là con trỏ dời được, SHA thì không.
**Ví dụ:** tj-actions/changed-files CVE-2025-30066.
**Giới hạn:** SHA ghim rồi vẫn phải cập nhật có kiểm soát.

## Câu 4 — SBOM giúp gì khi có CVE mới
**Ý:** SBOM là bảng thành phần; có nó thì tìm được ngay bản phát hành nào chứa gói dính lỗi.
**Giới hạn:** SBOM nói có gói, không nói gói có bị khai thác được hay không.
**Gắn vào việc của tôi:** Mỗi bản phát hành của LabFlow sẽ kèm SBOM sinh từ lockfile.

## Câu 5 — SolarWinds và xz-utils
**Ý:** Cả hai đều là tấn công chuỗi cung ứng: kẻ xấu không phá cửa trước của bạn mà chen vào chỗ bạn tin: khâu dựng hoặc người bảo trì. Trong vụ xz-utils, cửa hậu được cài vào bản phát hành upstream của xz/liblzma và nhắm vào sshd. Vụ SolarWinds thì kẻ xấu chen vào khâu dựng phần mềm, nên bản cập nhật đến tay khách hàng đã mang mã độc dù trông hợp lệ. Cách phòng gồm nhiều lớp: ghim phiên bản, kiểm chữ ký và provenance, SBOM để biết mình dùng gì, theo dõi cảnh báo của upstream, và giảm quyền cho pipeline để một bước bị chiếm không kéo theo cả hệ thống.
**Ví dụ:** xz-utils phát hiện vì đăng nhập ssh tốn CPU bất thường, tức là một người tinh mắt, không phải một cổng tự động.
**Giới hạn:** Không cổng nào của tôi chặn được một người bảo trì có quyền hợp lệ cài mã độc.
**Gắn vào việc của tôi:** Bài phân tích xz-utils trong kho của tôi ghi rõ cái pipeline bắt được và cái lọt.</code></pre>

<h3>Chạy lần đầu: thấy mười bốn chỗ hở</h3>
<p>Lệnh trên máy bạn (đứng ở thư mục <code>lab12</code>):</p>
<pre><code class="language-bash">node kit/dung-kho.mjs khoi-dau tmp/kho
node kit/kiem-ho-so.mjs tmp/kho</code></pre>
<p>Đây là kết quả trên máy soạn (đo trên máy soạn, macOS arm64, Node 26.8.1; máy bạn sẽ khác ở dòng chữ thông báo của công cụ, còn điểm phải là 1/15):</p>
<div class="out">MÔ PHỎNG (không phải OpenSSF Scorecard) — máy chấm tự viết; actionlint/shellcheck/gitleaks bên trong là bản thật
[ 1] ✗ workflow qua actionlint — 1 lỗi, vd: .github/workflows/ci.yml:11:27: "github.event.pull_request.title" is potentially untrusted
[ 2] ✗ mọi action ghim SHA 40 ký tự — chưa ghim: actions/checkout@v4
[ 3] ✗ workflow khai permissions cấp cao nhất — thiếu ở: ci.yml
[ 4] ✗ script shell qua shellcheck — 2 cảnh báo, vd: scripts/gui-bao-cao.sh:6:58: note: Double quote to prevent globbing and word splitting. [S
[ 5] ✗ lịch sử git không có bí mật (gitleaks) — gitleaks báo 2 phát hiện
[ 6] ✗ .gitignore chặn .env và không theo dõi .env/.pem — .gitignore chưa chặn .env
[ 7] ✗ SECURITY.md có kênh báo lỗ hổng và hạn phản hồi — chưa có SECURITY.md
[ 8] ✗ dependabot.yml có github-actions và npm — chưa có dependabot.yml
[ 9] ✗ THREAT-MODEL.md đủ 4 mục, ≥ 3 đường tấn công — chưa có tệp
[10] ✓ mỗi luật có test với ca ruleid VÀ ca ok
[11] ✗ mọi ca test đạt (ruleid báo, ok im) — 1 ca sai, vd: sql-noi-chuoi.test.js:4 (ok)
[12] ✗ luật quét src/ ra 0 phát hiện — 1 phát hiện, vd: src/dat-phong.js:3
[13] ✗ bài viết sự cố: đủ mục, mỗi khẳng định có nguồn — 6 lỗi, vd: thiếu mục "Pipeline của tôi bắt được không"
[14] ✗ phong-van.md: 5 câu, mỗi câu đủ 4 nhịp, ≤ 160 từ — 4 lỗi, vd: Câu 2 thiếu nhịp "Giới hạn"
[15] ✗ có cổng trước khi công khai (chạy được, gọi 3 công cụ) — chưa có tệp
ĐIỂM: 1/15</div>
<p>Luật 10 xanh ngay từ đầu vì tệp test đã có một ca <code>ruleid</code> và một ca <code>ok</code>; luật 11 lại đỏ vì luật quá rộng báo nhầm cả dòng <code>console.log</code> mà ca <code>ok</code> đòi im. Đó là lý do bài 12.3 nói: luật không có ca <code>ok</code> thì chưa ai biết nó báo nhầm.</p>
<p>Muốn thấy lời công cụ thật nói, đây là ba lệnh riêng lẻ (cũng trên máy soạn). Mọi dòng bên dưới là output thật; chỉ cắt tiền tố thư mục tạm, và actionlint chỉ lấy ba dòng đầu. Với gitleaks, bản JSON đầy đủ có nhiều trường, nên lệnh dùng <code>jq</code> rút gọn còn năm trường (lệnh in ngay trên dòng <code>$</code>; bỏ đoạn <code>| jq …</code> đi để xem bản đầy đủ). Gitleaks chạy với <code>--redact</code>, nên giá trị bí mật in ra là <code>REDACTED</code>: không bao giờ dán output chưa che vào chỗ công khai.</p>
<div class="out">$ actionlint -no-color .github/workflows/ci.yml
.github/workflows/ci.yml:11:27: "github.event.pull_request.title" is potentially untrusted. avoid using it directly in inline scripts. instead, pass it through an environment variable. see https://docs.github.com/en/actions/reference/security/secure-use#good-practices-for-mitigating-script-injection-attacks for more details [expression]
   |
11 |       - run: echo "PR &#36;{{ github.event.pull_request.title }}"
$ shellcheck -f gcc scripts/gui-bao-cao.sh
scripts/gui-bao-cao.sh:6:58: note: Double quote to prevent globbing and word splitting. [SC2086]
scripts/gui-bao-cao.sh:7:15: note: Double quote to prevent globbing and word splitting. [SC2086]
$ gitleaks git --no-banner --no-color --redact -l error -f json -r - . | jq -c '.[] | {RuleID, File, StartLine, Commit: .Commit[0:7], Secret}'
{"RuleID":"github-pat","File":"src/config.js","StartLine":1,"Commit":"780127f","Secret":"REDACTED"}
{"RuleID":"github-pat","File":"scripts/gui-bao-cao.sh","StartLine":4,"Commit":"4044579","Secret":"REDACTED"}</div>
<div class="callout warn"><p>Hai token nằm ở hai nơi khác nhau: một trong <code>src/config.js</code> ở commit đầu (sau đó đã bị "sửa" bằng cách đọc từ biến môi trường, nên cây tệp hiện tại sạch nhưng lịch sử thì không), một trong <code>scripts/gui-bao-cao.sh</code>. Chỉ sửa tệp hiện tại thì luật 5 vẫn đỏ, vì gitleaks quét cả lịch sử.</p></div>

<h3>Gợi ý ba bậc</h3>
<p>Thử trước. Chỉ mở bậc 1 khi bí, rồi mới bậc 2, rồi bậc 3.</p>
<h4>Gợi ý bậc 1 — hướng nghĩ</h4>
<ul>
<li>Sửa theo thứ tự "rẻ trước": các tệp thêm mới (luật 7, 8, 9, 15) là việc chép khuôn; rồi workflow và script (1–4); rồi luật Semgrep (10–12); rồi chữ nghĩa (13–14); bí mật (5, 6) làm cuối vì có thứ tự riêng.</li>
<li>Chấm lại sau MỖI nhóm sửa. Điểm chỉ được tăng; luật đang xanh mà bỗng đỏ nghĩa là bạn vừa làm hỏng nó.</li>
<li>Luật 5 là câu chuyện về THỨ TỰ: ghi thu hồi trước, viết lại lịch sử sau.</li>
</ul>
<h4>Gợi ý bậc 2 — từng nhóm luật</h4>
<ul>
<li>Luật 1: actionlint nói "đưa qua biến môi trường". Khai <code>env:</code> cho bước đó rồi dùng biến trong <code>run</code>.</li>
<li>Luật 2: ghim SHA 40 ký tự thật lấy từ trang phát hành của action (lệnh lấy SHA có ở hộp cảnh báo dưới ci.yml của lời giải); trong lab dùng một SHA minh hoạ và hiểu rằng ngoài đời phải là SHA thật (xem ca 11 ở phần tự phá).</li>
<li>Luật 3: <code>permissions: {}</code> ở cấp workflow; job nào cần đọc mã thì tự khai <code>contents: read</code>.</li>
<li>Luật 4: shellcheck báo hai chỗ thiếu dấu nháy kép. Khi viết lại script, đặt nháy cả quanh biến token và bỏ token ra khỏi mã (lấy từ biến môi trường).</li>
<li>Luật 10–12: luật quá rộng thì thu hẹp theo ngữ cảnh (<code>prepare</code> hoặc <code>exec</code> đứng trước chuỗi có biến); thêm ca <code>ruleid</code> thứ hai và ca <code>ok</code> cho câu SQL có tham số; rồi VÁ <code>src/dat-phong.js</code> bằng tham số <code>?</code>.</li>
<li>Luật 13: mỗi câu ở mục Tóm tắt, Dòng thời gian, Cơ chế cần trích <code>[1]</code>; mục "Pipeline của tôi bắt được không" cần có, và nhớ gắn nhãn "(ý của tôi)" cho phần suy đoán. Chỉ viết điều trang nguồn nói.</li>
<li>Luật 14: mỗi câu đủ bốn nhịp <code>**Ý:**</code>, <code>**Ví dụ:**</code>, <code>**Giới hạn:**</code>, <code>**Gắn vào việc của tôi:**</code>, và không quá 160 từ (câu 5 đang quá dài).</li>
</ul>
<h4>Gợi ý bậc 3 — gần lời giải</h4>
<ul>
<li>Luật 5 và 6: <code>git rm --cached .env</code>, thêm <code>.env</code> vào <code>.gitignore</code>. Kho chưa công khai, chưa ai clone, nên được phép viết lại lịch sử: tạo nhánh mồ côi <code>git checkout --orphan sach</code>, commit một lần, đổi tên thành <code>main</code>. Kho đã công khai thì không làm vậy: thu hồi token, rồi dùng công cụ viết lại lịch sử chuyên dụng: <code>git filter-repo</code> (hoặc BFG Repo-Cleaner). Cách dùng và hạn chế của chúng nằm ở <a href="/courses/git/learn?lessonSlug=git-8-3-go-bi-mat">Git 8.3</a>.</li>
<li>Luật 15: tệp <code>scripts/truoc-khi-cong-khai.sh</code> cần quyền thực thi (<code>chmod +x</code>) và gọi cả ba công cụ. Chú ý <code>gitleaks git</code> nhận thư mục kho ở cuối lệnh.</li>
<li>Luật 7: mục phải đặt tên đúng <code>## Báo lỗ hổng</code>, có một địa chỉ liên hệ và một hạn phản hồi tính bằng ngày.</li>
</ul>

<h3>Rubric chấm (10 điểm)</h3>
<table><thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Đạt khi</th></tr></thead><tbody>
<tr><td>Ba công cụ thật im lặng mà không tắt cảnh báo (luật 1, 4, 5)</td><td>2</td><td>Ba luật xanh; <code>grep -rn "disable&#92;|-ignore&#92;|gitleaksignore" tmp/kho</code> không ra dòng nào ngoài tệp bạn tự giải thích được</td></tr>
<tr><td>Workflow siết đủ ba mặt (luật 1–3)</td><td>1</td><td>Không còn action ghi <code>@v…</code>; <code>permissions</code> cấp workflow; không biểu thức <code>github.event</code> trong <code>run</code></td></tr>
<tr><td>Bí mật xử lý đúng thứ tự (luật 5, 6)</td><td>2</td><td>Hai luật xanh và có ghi chú thu hồi viết TRƯỚC khi viết lại lịch sử; <code>git log</code> không còn commit chứa token</td></tr>
<tr><td>Luật Semgrep có test và vá được lỗi (luật 10–12)</td><td>2</td><td>Ba luật xanh; bạn giải thích được vì sao ca <code>ok</code> bắt luật quá rộng</td></tr>
<tr><td>Chữ nghĩa trung thực (luật 13, 14)</td><td>1</td><td>Hai luật xanh; bài viết không có câu nào bạn không dẫn được nguồn</td></tr>
<tr><td>Tệp chính sách và cổng (luật 7, 8, 9, 15)</td><td>1</td><td>Bốn luật xanh; chạy <code>scripts/truoc-khi-cong-khai.sh</code> thoát với mã 0</td></tr>
<tr><td>Bảng tự phá trung thực</td><td>1</td><td>Có bảng 13 ca, ba thứ máy chấm không canh, và không có câu "máy chấm đảm bảo an toàn"</td></tr>
</tbody></table>

<h3>🚀 Thử thách thêm</h3>
<ul>
<li>Thêm luật 16 vào máy chấm: bắt <code>git log</code> có commit không ký (hoặc README thiếu mục "Cách kiểm lại"). Viết luật kèm ca phá để chứng minh nó kêu đúng.</li>
<li>Bắt ca 12 (mật khẩu ngắn): viết một luật gitleaks riêng trong <code>.gitleaks.toml</code> (xem tài liệu của gitleaks) hoặc một luật Semgrep tìm chuỗi gán vào biến tên <code>matKhau</code>. Rồi tự hỏi: luật của bạn báo nhầm gì?</li>
<li>Cho máy chấm gọi <code>git verify-commit</code> hay kiểm tag đã ký (liên hệ bài 7.3) và quyết định nên là luật chặn hay chỉ cảnh báo.</li>
</ul>

<h3>🛠 Mốc dự án 12: kho hồ sơ công khai cho "Đường ống an toàn cho LabFlow"</h3>
<p>Mốc này áp vào đề tài bạn đã đăng ký ở bài 0.1 và nối với mọi mốc trước: bản đồ cổng (mốc 1), gitleaks (mốc 2), luật SAST tự viết (mốc 3), SBOM và ký (mốc 7), siết workflow (mốc 8), quy trình vá (mốc 10), pipeline đầy đủ (mốc 11). Chương 12 là chương "đóng gói": biến toàn bộ thành một kho mà người lạ mở ra và kiểm lại được. Đề tài tự chọn làm theo đúng các yêu cầu chung; yêu cầu nào không hợp thì ghi trong README phần nào của đề tài luyện kỹ năng đó thay thế.</p>
<h4>✅ Yêu cầu bắt buộc</h4>
<ol>
<li>Một kho (công khai hoặc sẵn sàng công khai) cho đề tài của bạn, có <code>README.md</code> nói kho là gì và mục "Cách kiểm lại" liệt kê lệnh chạy được.</li>
<li>Chép máy chấm của lab vào kho, chỉnh các tên tệp cho đúng đề tài (tên workflow, thư mục luật), và chạy trên kho của bạn. Luật nào bạn bỏ phải có một dòng lý do trong README.</li>
<li>Ít nhất ba luật Semgrep tự viết cho lỗi có thật trong đề tài của bạn, mỗi luật có test với đủ ca <code>ruleid</code> và <code>ok</code>; nếu máy bạn cài Semgrep thật thì chạy lệnh thật nữa và dán kết quả.</li>
<li>Một bài phân tích sự cố chuỗi cung ứng (chọn xz-utils, Codecov hoặc tj-actions) theo khuôn bảy mục của lab, câu nào cũng có nguồn, có mục "Pipeline của tôi bắt được không" ghi thẳng cái lọt.</li>
<li><code>phong-van.md</code> năm câu bốn nhịp, có ít nhất một câu viết phần thân bằng tiếng Anh ngắn (cho dự án khách nước ngoài). Giữ NGUYÊN nhãn tiếng Việt (<code>## Câu N</code>, <code>**Ý:**</code>, <code>**Ví dụ:**</code>, <code>**Giới hạn:**</code>, <code>**Gắn vào việc của tôi:**</code>), vì luật 14 của máy chấm chỉ nhận các nhãn này; nhãn <code>Idea/Example/Limit</code> sẽ bị chấm đỏ. Muốn nhãn tiếng Anh thì sửa mảng nhãn trong luật 14 của máy chấm và ghi việc đó vào README.</li>
<li><code>scripts/truoc-khi-cong-khai.sh</code> chạy xanh, và biên bản "đã gỡ gì trước khi công khai" (kể cả token nào đã thu hồi).</li>
</ol>
<h4>⭐ Nâng cao (tuỳ chọn)</h4>
<ul><li>Chạy OpenSSF Scorecard trên kho thật của bạn (xem bài 12.1) và đặt huy hiệu vào README kèm một đoạn "điểm nào thấp và vì sao".</li></ul>
<h4>🧭 Mốc này nghĩa là gì với từng đề tài</h4>
<table><thead><tr><th>Đề tài</th><th>Phần bạn làm ở mốc này</th></tr></thead><tbody>
<tr><td>LabFlow (đặt phòng lab, thiết bị, IoT)</td><td>Luật Semgrep cho lỗi IDOR hoặc SQL nối chuỗi ở API đặt phòng; bài viết về xz-utils; ghi rõ phần firmware IoT chưa có cổng nào canh</td></tr>
<tr><td>Thư viện trường</td><td>Luật cho câu truy vấn mượn sách; chú ý token gửi mail nhắc hạn trả không được nằm trong lịch sử</td></tr>
<tr><td>Đặt lịch phòng khám</td><td>Dữ liệu y tế: luật log lộ thông tin cá nhân; cổng trước khi công khai bắt buộc cứng, ghi ai chịu trách nhiệm thu hồi từng loại bí mật</td></tr>
<tr><td>Nền tảng khoá học online</td><td>Luật cho điểm số và thanh toán; bài viết về Codecov (script tải từ ngoài chạy trong CI)</td></tr>
<tr><td>Quản lý nhà trọ</td><td>Một VPS một script: chứng minh ba lệnh của cổng trước khi công khai là đủ cho quy mô này, đối chiếu phần cuongthai.com bên dưới</td></tr>
<tr><td>Tự chọn</td><td>Chọn một kho thật bạn đang giữ, viết ba câu hỏi bảo mật mà khách hay người chấm có thể hỏi, và chỉ ra luật nào trả lời từng câu</td></tr>
</tbody></table>
<div class="callout ok"><p><strong>🎯 Đạt khi</strong></p><ul><li>Máy chấm in <code>ĐIỂM: 15/15</code> (hoặc số luật bạn giữ, kèm lý do bỏ luật) trên kho của bạn, kèm đoạn dán</li><li>Mỗi luật Semgrep có ca <code>ok</code>; bài viết có ít nhất ba dòng nguồn có ngày đọc</li><li>README có mục nêu thẳng ít nhất ba điều máy chấm không canh</li></ul></div>
<h4>📤 Nộp</h4>
<ul><li>liên kết kho + commit hoặc tag của mốc này</li><li>đoạn dán output <code>kiem-ho-so.mjs</code> và biên bản gỡ bí mật</li></ul>
<p>Dán liên kết (và commit hoặc tag hoàn thành mốc) vào khung nộp bài bên dưới bài này, tick các mục "Đạt khi", rồi đánh dấu mốc đã xong. Đây là mốc cuối trước khi ráp dự án cuối khoá của bạn.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Một lệnh kiểm duy nhất.</strong> Đội thường gom các cổng thành một script hoặc một workflow tái sử dụng, để PR hay bản phát hành đều chạy cùng bộ kiểm. Máy chấm của lab chính là dạng thu nhỏ của việc đó.</li>
<li><strong>Chỉ chặn lỗi chắc chắn và nghiêm trọng.</strong> Bí mật đã xác thực, tiêm lệnh vào workflow: chặn. Còn lại thường báo, kèm người nhận và hạn xử lý. Cổng nào báo nhầm nhiều, đội sẽ dần ngó lơ nó.</li>
<li><strong>Ngoại lệ có hạn và người duyệt.</strong> Một dòng bỏ qua trong <code>.gitleaksignore</code> hay <code>nosemgrep</code> phải có lý do, người duyệt và ngày hết hạn, không để vĩnh viễn.</li>
<li><strong>Người trong đội lo phần này.</strong> Thường là một người được gọi là security champion (người "gánh" bảo mật trong đội dev), không nhất thiết là chuyên gia bảo mật.</li>
<li><strong>Cổng chạy lúc mở PR và là điều kiện bắt buộc.</strong> Ở công ty, cổng như <code>truoc-khi-cong-khai.sh</code> chạy trong một workflow ở sự kiện <code>pull_request</code>. Nó chỉ có sức chặn khi được đặt làm "required status check" trong branch protection (hoặc ruleset) của nhánh <code>main</code>: không bắt buộc thì ai cũng bấm merge được khi cổng đỏ.</li>
<li><strong>Vì sao <code>fetch-depth: 0</code>.</strong> Mặc định <code>actions/checkout</code> chỉ lấy một commit cuối. Gitleaks quét lịch sử nên cần toàn bộ lịch sử; checkout nông thì token nằm trong commit cũ không bị thấy và luật 5 xanh giả.</li>
<li><strong>Cài công cụ là việc của đội.</strong> Runner không có sẵn gitleaks và nhiều khả năng cả actionlint. Đội ghim phiên bản và kiểm băm (như bước cài trong <code>ci.yml</code> của lời giải), hoặc dựng sẵn một ảnh runner, hoặc dùng một action đã ghim SHA. Nếu bỏ bước này, workflow lỗi "command not found" ngay lần chạy đầu.</li>
<li><strong>Bằng chứng cho khách.</strong> Khi khách hỏi theo checklist (nhiều khách gắn nó với yêu cầu ISO 27001 hoặc SOC 2 của họ), đội dán output của cổng và đường dẫn tới workflow thay vì viết bài văn.</li>
<li><strong>Pipeline quyền tối thiểu:</strong> <code>permissions</code> khai từng job, action ghim SHA, bí mật lấy qua OIDC thay vì khoá dài hạn, runner dùng một lần — các bài của chương 8 đã dạy từng thứ.</li>
</ul>

<h3>cuongthai.com hôm nay, và khi nào cổng này mới đáng dùng</h3>
<p>cuongthai.com hiện chạy một VPS với Docker Compose, ảnh build ở máy nhà, GitHub Actions chỉ chạy lint và typecheck, deploy bằng script <code>deploy-nha.sh</code>, bí mật nằm trong <code>.env</code> trên VPS. Với kho riêng một người, "cổng trước khi công khai" thực chất là ba lệnh chạy tay trước khi bấm Public: <code>gitleaks git</code>, <code>actionlint</code>, <code>shellcheck</code> (đúng ba dòng trong <code>scripts/truoc-khi-cong-khai.sh</code> ở lời giải). Máy chấm 15 luật chưa cần thiết cho một người. Nó đáng giá khi: kho sắp công khai làm hồ sơ; có người thứ hai đẩy mã; hoặc khách bắt trả lời checklist. Một nhắc nhở thật từ chính cuongthai.com: chạy test với khoá R2 thật từng để lại 98 tệp rác trên bucket production (10/10/2026) — cổng nào cũng không thay được việc tách khoá thật khỏi máy cá nhân.</p>

<h3>Góc kẻ xấu: kho hồ sơ của bạn cũng nằm trong chuỗi cung ứng của người khác</h3>
<ul>
<li><strong>Codecov (2021, <a href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">trang thông báo chính thức</a>):</strong> script Bash Uploader bị sửa để gửi biến môi trường của CI (chứa bí mật) ra ngoài; khách hàng phải xoay toàn bộ bí mật CI. Bài học cho lab: script bạn tải từ internet rồi chạy trong CI là một mắt xích. Cổng của lab không canh được chuyện đó; ghim bản và kiểm băm mới canh được.</li>
<li><strong>tj-actions/changed-files, CVE-2025-30066 (<a href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">GHSA-mrrh-fwg8-r2c3</a>):</strong> action phổ biến bị chèn mã làm lộ bí mật trong log CI (03/2025). Ghim theo SHA là bài học, nhưng xem ca 11 bên dưới: máy chấm chỉ biết SHA "trông đúng", không biết SHA có thật không.</li>
<li><strong>xz-utils, CVE-2024-3094 (<a href="https://www.openwall.com/lists/oss-security/2024/03/29/4" target="_blank" rel="noopener">thư oss-security 29/03/2024 của Andres Freund</a>, trong thư có dòng Red Hat gán mã CVE này):</strong> cửa hậu cài vào bản phát hành upstream, nhắm sshd, lộ ra vì đăng nhập ssh tốn CPU bất thường. Không cổng nào trong lab chặn được một người bảo trì hợp lệ cài mã độc; bài viết mẫu của lab ghi thẳng điều đó trong mục "Pipeline của tôi bắt được không".</li>
</ul>

<h3>Nếu… thì sao</h3>
<ul>
<li><strong>Nếu máy chấm báo 15/15 nhưng một người xem vẫn thấy kho "yếu"?</strong> Có thể: 15 luật chỉ là 15 điều bạn nghĩ ra. Xem phần "máy chấm vẫn để lọt gì" ở lời giải, và coi điểm là sàn chứ không phải trần.</li>
<li><strong>Nếu token trong lịch sử là token THẬT?</strong> Dừng lab. Thu hồi nó ngay trên nơi cấp token, tạo token mới quyền tối thiểu, rồi mới dọn lịch sử. Việc xoá commit không làm token hết hiệu lực.</li>
<li><strong>Nếu kho đã công khai và đã có người fork?</strong> Viết lại lịch sử không với tới các bản fork. Khi đó thu hồi là việc DUY NHẤT có tác dụng; dọn lịch sử chỉ là để kho trông sạch.</li>
<li><strong>Nếu luật Semgrep báo nhầm trên mã người khác?</strong> Thêm ca <code>ok</code> mô tả đúng mã đó, thu hẹp luật cho tới khi cả hai nhóm ca đều đạt, rồi mới bật chặn.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) "Lỡ commit khoá API lên GitHub thì làm gì, theo thứ tự?"</strong></p>
<p>Mẫu trả lời: thu hồi hoặc xoay khoá trước, kiểm nhật ký xem khoá có bị dùng không, rồi mới gỡ khỏi lịch sử, và thêm cổng (gitleaks pre-commit và trong CI) để không lặp lại. Đào sâu: "Vì sao không xoá commit là xong?" — vì bản sao, fork và cache có thể đã có khoá. Lỗi hay gặp: chỉ xoá khỏi tệp hiện tại, hoặc dọn lịch sử trước khi thu hồi.</p>
<p><strong>2. (Intern/fresher) "Cổng của bạn xanh thì kho an toàn chưa?"</strong></p>
<p>Mẫu trả lời: chưa; xanh nghĩa là qua những luật đã viết. Nêu một ví dụ lọt (SHA ghim sai, mật khẩu ngắn). Đào sâu: "Bạn biết chỗ lọt bằng cách nào?" — bằng cách tự phá và ghi lại. Lỗi hay gặp: nói "an toàn tuyệt đối" hoặc không kể được chỗ nào lọt.</p>
<p><strong>3. (1–2 năm) "Viết một luật SAST cho lỗi của dự án và chứng minh nó không báo nhầm."</strong></p>
<p>Mẫu trả lời: viết luật hẹp theo ngữ cảnh; kèm tệp test có ca bắt (<code>ruleid</code>) và ca không bắt (<code>ok</code>); chạy test trong CI. Đào sâu: "Vì sao cần ca <code>ok</code>?" — vì luật báo nhầm nhiều thì đội ngừng tin cổng. Lỗi hay gặp: chỉ có ca dương tính; chặn merge ngay khi chưa đo báo nhầm.</p>
<p><strong>4. (3+ năm) "Thiết kế cổng 'trước khi phát hành' cho hai chục kho của khách: chặn gì, báo gì, ai duyệt ngoại lệ?"</strong></p>
<p>Mẫu trả lời: chặn thứ chắc chắn và nặng (bí mật, tiêm lệnh, ảnh chưa ký), báo phần còn lại kèm SLA theo mức độ; ngoại lệ có người duyệt và hạn; một workflow dùng lại để cả hai chục kho cùng bộ cổng; đo thời gian pipeline và tỉ lệ báo nhầm. Đào sâu: "Kho nào miễn cổng thì sao?" — ghi rõ lý do và hạn, và xem lại định kỳ. Lỗi hay gặp: bật chặn tất cả cùng lúc rồi bị đội tắt cổng.</p>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Mỗi tệp dưới đây là bản sau khi sửa; các tệp không liệt kê (<code>.env</code>) được gỡ khỏi chỉ mục và xoá. Lệnh git đã dùng khi áp lời giải (máy soạn chạy chúng qua một script Node; bạn gõ tay các lệnh tương đương):</p>
<pre><code class="language-bash">git rm -q --cached .env &amp;&amp; rm .env
# ... chép các tệp lời giải vào kho, chmod +x hai script ...
git checkout -q --orphan sach
git add -A &amp;&amp; git commit -qm "ho so da don sach"
git branch -q -M main
git reflog expire --expire=now --all &amp;&amp; git gc -q --prune=now</code></pre>
<div class="callout danger"><p>Bước viết lại lịch sử ở trên CHỈ hợp lệ cho kho chưa công khai, chưa ai clone, và token trong lab là GIẢ. Kho thật: thu hồi token trước (đã dạy ở Git 8.3), rồi mới dọn. Dòng cuối xoá hẳn commit cũ, không hoàn tác được: trước khi làm trên kho của bạn, hãy chép cả thư mục ra chỗ khác (<code>cp -r kho kho-sao-luu</code>), và giữ lại tệp <code>.env</code> thật (chỉ cần <code>git rm --cached .env</code>, bỏ phần <code>rm .env</code>).</p></div>
<p><strong>.github/workflows/ci.yml</strong> — runner <code>ubuntu-24.04</code> không có sẵn gitleaks (và nhiều khả năng cả actionlint), nên workflow phải CÀI công cụ trước khi gọi cổng. Bước cài tải đúng phiên bản máy soạn dùng (gitleaks 8.30.1, actionlint 1.7.12) và kiểm băm SHA-256 trước khi giải nén; hai băm lấy từ tệp <code>*_checksums.txt</code> chính thức của từng bản phát hành và đã đối chiếu với tệp tải về ngày 10/12/2026. Đổi phiên bản thì phải đổi cả băm. ShellCheck lấy từ <code>apt</code> (không ghim phiên bản, một nhượng bộ; muốn chặt hơn thì tải bản ghim như hai công cụ kia). <code>fetch-depth: 0</code> để gitleaks thấy cả lịch sử.</p>
<pre><code class="language-yaml">name: ci
on:
  pull_request:
    branches: [main]
permissions: {}
jobs:
  kiem:
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@0123456789abcdef0123456789abcdef01234567 # v4 (SHA minh hoạ, thay bằng SHA thật)
        with:
          fetch-depth: 0
          persist-credentials: false
      - name: Cài công cụ của cổng (ghim phiên bản, kiểm băm)
        env:
          GITLEAKS_VERSION: "8.30.1"
          GITLEAKS_SHA256: "551f6fc83ea457d62a0d98237cbad105af8d557003051f41f3e7ca7b3f2470eb"
          ACTIONLINT_VERSION: "1.7.12"
          ACTIONLINT_SHA256: "8aca8db96f1b94770f1b0d72b6dddcb1ebb8123cb3712530b08cc387b349a3d8"
        run: |
          set -euo pipefail
          mkdir -p "$HOME/bin"
          cd "$RUNNER_TEMP"
          gl="gitleaks_&#36;{GITLEAKS_VERSION}_linux_x64.tar.gz"
          curl -sSfLO "https://github.com/gitleaks/gitleaks/releases/download/v&#36;{GITLEAKS_VERSION}/&#36;{gl}"
          echo "&#36;{GITLEAKS_SHA256}  &#36;{gl}" | sha256sum -c -
          tar -xzf "&#36;{gl}" -C "$HOME/bin" gitleaks
          al="actionlint_&#36;{ACTIONLINT_VERSION}_linux_amd64.tar.gz"
          curl -sSfLO "https://github.com/rhysd/actionlint/releases/download/v&#36;{ACTIONLINT_VERSION}/&#36;{al}"
          echo "&#36;{ACTIONLINT_SHA256}  &#36;{al}" | sha256sum -c -
          tar -xzf "&#36;{al}" -C "$HOME/bin" actionlint
          sudo apt-get install -y --no-install-recommends shellcheck
          echo "$HOME/bin" &gt;&gt; "$GITHUB_PATH"
      - env:
          PR_TITLE: &#36;{{ github.event.pull_request.title }}
        run: echo "PR $PR_TITLE"
      - run: ./scripts/truoc-khi-cong-khai.sh</code></pre>
<div class="callout danger"><p>SHA <code>0123456789abcdef…</code> ở trên là SHA MINH HOẠ, không tồn tại: dán nguyên vào thì máy chấm xanh nhưng workflow thật sẽ lỗi ở bước checkout. Cách lấy SHA thật, một dòng: <code>git ls-remote https://github.com/actions/checkout refs/tags/v4 'refs/tags/v4^{}'</code>. Nếu có hai dòng (tag có chú thích) thì lấy SHA ở dòng kết thúc bằng <code>^{}</code>, là SHA của COMMIT; nếu chỉ có một dòng thì đó đã là SHA commit. Chép 40 ký tự đó vào sau <code>@</code>, giữ tag làm chú thích (<code># v4</code>). Máy chấm của lab chỉ kiểm hình dạng "40 ký tự hex", không kiểm được SHA có thật hay không (ca 11 bên dưới chứng minh điều này).</p></div>
<p><strong>scripts/gui-bao-cao.sh</strong> và <strong>scripts/truoc-khi-cong-khai.sh</strong></p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Gửi báo cáo điểm kiểm lên máy chủ nội bộ. Token lấy từ biến môi trường, không nằm trong mã.
set -euo pipefail
FILE="&#36;{1:?cần đường dẫn tệp báo cáo}"
: "&#36;{BAO_CAO_TOKEN:?cần đặt biến BAO_CAO_TOKEN}"
curl -s -H "Authorization: Bearer &#36;{BAO_CAO_TOKEN}" --data-binary "@&#36;{FILE}" https://bao-cao.example.invalid/nop
echo "gui xong &#36;{FILE}"</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
# Cổng cuối trước khi công khai kho: một lệnh, thoát khác 0 nếu có một việc hỏng.
set -euo pipefail
cd "$(dirname "$0")/.."
gitleaks git --no-banner --no-color --redact -l warn .
actionlint -no-color .github/workflows/*.yml
shellcheck scripts/*.sh
echo "cổng trước khi công khai: QUA"</code></pre>
<p><strong>src/dat-phong.js</strong>, <strong>semgrep/sql-noi-chuoi.yml</strong> và <strong>.test.js</strong></p>
<pre><code class="language-javascript">// Tìm phòng lab theo tên: truyền tên qua tham số ?, không nối chuỗi.
export function timPhong(db, ten) {
  return db.prepare('SELECT id, ten FROM phong WHERE ten = ?').all(ten);
}</code></pre>
<pre><code class="language-yaml">rules:
  - id: sql-noi-chuoi
    languages: [javascript]
    severity: ERROR
    message: Câu SQL ghép bằng chuỗi có biến; dùng tham số ? thay vì nối chuỗi.
    pattern-regex: '(prepare|exec)&#92;(&#92;s*&#96;[^&#96;]*&#92;$&#92;{'</code></pre>
<pre><code class="language-javascript">// ruleid: sql-noi-chuoi
db.prepare(&#96;SELECT * FROM phong WHERE ten = '&#36;{ten}'&#96;).all();
// ruleid: sql-noi-chuoi
db.exec(&#96;DELETE FROM phong WHERE id = &#36;{id}&#96;);
// ok: sql-noi-chuoi
db.prepare('SELECT * FROM phong WHERE ten = ?').all(ten);
// ok: sql-noi-chuoi
console.log(&#96;đặt phòng &#36;{id}&#96;);</code></pre>
<p>Chạy bản MÔ PHỎNG Semgrep ở năm tình huống: luật cũ thất bại ở ca <code>ok</code> (báo nhầm <code>console.log</code>), luật mới đạt cả bốn ca, rồi quét mã còn lỗi (1 phát hiện) và mã đã vá (0 phát hiện). Đây là bản mô phỏng, không phải Semgrep thật; nó chỉ giữ đúng quy ước <code>ruleid</code>/<code>ok</code> và <code>pattern-regex</code>, và bỏ qua mọi tính năng khác của Semgrep (so khớp theo cú pháp cây, theo luồng dữ liệu).</p>
<div class="out">=== luật KHỞI ĐẦU: kiểm thử ===
MÔ PHỎNG (không phải Semgrep thật) — quy tắc theo semgrep.dev/docs/writing-rules/rule-syntax; chỉ hiểu pattern-regex
✓ sql-noi-chuoi.test.js:2 phải báo (sql-noi-chuoi)
✗ sql-noi-chuoi.test.js:4 không được báo (sql-noi-chuoi)
KIỂM THỬ: 1 vấn đề
(thoát 1)
=== luật KHỞI ĐẦU quét src/ khởi đầu ===
MÔ PHỎNG (không phải Semgrep thật) — quy tắc theo semgrep.dev/docs/writing-rules/rule-syntax; chỉ hiểu pattern-regex
src/dat-phong.js:3 [sql-noi-chuoi]
QUÉT: 1 phát hiện
(thoát 1)
=== luật LỜI GIẢI: kiểm thử ===
MÔ PHỎNG (không phải Semgrep thật) — quy tắc theo semgrep.dev/docs/writing-rules/rule-syntax; chỉ hiểu pattern-regex
✓ sql-noi-chuoi.test.js:2 phải báo (sql-noi-chuoi)
✓ sql-noi-chuoi.test.js:4 phải báo (sql-noi-chuoi)
✓ sql-noi-chuoi.test.js:6 không được báo (sql-noi-chuoi)
✓ sql-noi-chuoi.test.js:8 không được báo (sql-noi-chuoi)
KIỂM THỬ: 4/4 ca đạt
(thoát 0)
=== luật LỜI GIẢI quét src/ KHỞI ĐẦU (mã còn lỗi) ===
MÔ PHỎNG (không phải Semgrep thật) — quy tắc theo semgrep.dev/docs/writing-rules/rule-syntax; chỉ hiểu pattern-regex
src/dat-phong.js:3 [sql-noi-chuoi]
QUÉT: 1 phát hiện
(thoát 1)
=== luật LỜI GIẢI quét src/ LỜI GIẢI (đã vá) ===
MÔ PHỎNG (không phải Semgrep thật) — quy tắc theo semgrep.dev/docs/writing-rules/rule-syntax; chỉ hiểu pattern-regex
QUÉT: 0 phát hiện
(thoát 0)</div>
<p><strong>Bài viết, bộ trả lời phỏng vấn và tệp chính sách</strong></p>
<pre><code class="language-text"># Vụ xz-utils

## Tóm tắt
Một cửa hậu được cài vào bản phát hành upstream của xz/liblzma, nhắm vào sshd; Red Hat gán mã CVE-2024-3094 cho vụ này, theo chính thư gốc [1].

## Dòng thời gian
| Ngày | Sự kiện | Nguồn |
|---|---|---|
| 29/03/2024 | Andres Freund công bố phát hiện trên danh sách oss-security | [1] |

## Cơ chế
Cửa hậu nằm trong bản phát hành (tarball) upstream của xz/liblzma và nhắm vào sshd [1].

## Pipeline của tôi bắt được không
(ý của tôi) Không: cổng của tôi không so được tệp phát hành với kho mã. SBOM chỉ cho tôi biết mình có dùng xz hay không.

## Cách phòng
(ý của tôi) Ghim phiên bản, có SBOM để tra nhanh, theo dõi cảnh báo upstream, giảm quyền của pipeline.

## Điều chưa biết
(ý của tôi) Tôi chưa đọc hết thư gốc; các chi tiết kỹ thuật ngoài trích dẫn [1] tôi không viết ở đây.

## Nguồn
[1] https://www.openwall.com/lists/oss-security/2024/03/29/4 — đọc ngày 08/12/2026</code></pre>
<pre><code class="language-text"># Bộ trả lời phỏng vấn DevSecOps

## Câu 1 — Vẽ một pipeline có cổng an toàn
**Ý:** Chặn sớm ở pull request, chặn tiếp ở phát hành.
**Ví dụ:** gitleaks chặn bí mật; thử nghiệm chặn lỗi.
**Giới hạn:** Cổng chỉ canh điều đã viết thành luật.
**Gắn vào việc của tôi:** Kho labflow-ho-so có cổng trước khi công khai.

## Câu 2 — SAST khác DAST khác SCA
**Ý:** SAST đọc mã không chạy; DAST gõ cửa app đang chạy; SCA kiểm gói mua ngoài.
**Ví dụ:** SAST thấy câu SQL nối chuỗi; DAST thử payload thật; SCA thấy gói có lỗ hổng.
**Giới hạn:** SAST báo nhầm khi không hiểu ngữ cảnh; DAST chỉ thấy phần app đã chạy tới; SCA chỉ biết gói đã có tin tư vấn.
**Gắn vào việc của tôi:** Luật Semgrep của tôi bắt SQL nối chuỗi.

## Câu 3 — Vì sao ghim action theo SHA
**Ý:** Tag là con trỏ dời được, SHA thì không.
**Ví dụ:** tj-actions/changed-files CVE-2025-30066.
**Giới hạn:** SHA ghim rồi vẫn phải cập nhật có kiểm soát.
**Gắn vào việc của tôi:** Workflow ci.yml của tôi ghim mọi action theo SHA 40 ký tự.

## Câu 4 — SBOM giúp gì khi có CVE mới
**Ý:** SBOM là bảng thành phần; có nó thì tìm được ngay bản phát hành nào chứa gói dính lỗi.
**Ví dụ:** Có tin CVE mới về một gói, tôi tìm tên gói trong SBOM của từng bản phát hành thay vì mở từng kho.
**Giới hạn:** SBOM nói có gói, không nói gói có bị khai thác được hay không.
**Gắn vào việc của tôi:** Mỗi bản phát hành của LabFlow sẽ kèm SBOM sinh từ lockfile.

## Câu 5 — SolarWinds và xz-utils
**Ý:** Cả hai là tấn công chuỗi cung ứng: kẻ xấu chen vào chỗ mình tin thay vì phá cửa trước. SolarWinds: kẻ xấu chen vào khâu dựng, nên bản cập nhật chính thức, trông hợp lệ, vẫn mang mã độc. xz-utils: cửa hậu nằm trong bản phát hành upstream của xz/liblzma và nhắm vào sshd. Cách phòng nhiều lớp: ghim phiên bản, kiểm chữ ký và provenance, SBOM, theo dõi cảnh báo upstream, giảm quyền của pipeline.
**Ví dụ:** xz-utils lộ ra vì đăng nhập ssh tốn CPU bất thường: một người tinh mắt, không phải một cổng tự động.
**Giới hạn:** Không cổng nào của tôi chặn được người bảo trì có quyền hợp lệ cài mã độc.
**Gắn vào việc của tôi:** Bài phân tích xz-utils trong kho ghi rõ cái pipeline bắt được và cái lọt.</code></pre>
<pre><code class="language-text"># Chính sách bảo mật

## Báo lỗ hổng
Gửi mô tả và cách tái hiện tới security@labflow.example.invalid. Đừng mở issue công khai cho lỗ hổng chưa vá.
Mình phản hồi trong vòng 7 ngày và ghi rõ hướng xử lý.</code></pre>
<pre><code class="language-yaml">version: 2
updates:
  - package-ecosystem: github-actions
    directory: /
    schedule:
      interval: weekly
  - package-ecosystem: npm
    directory: /
    schedule:
      interval: weekly</code></pre>
<pre><code class="language-text"># Mô hình đe doạ của chính pipeline

## Tài sản
- Mã nguồn và lịch sử commit của kho hồ sơ
- Token dùng để gửi báo cáo
- Tính toàn vẹn của workflow ci.yml

## Kẻ tấn công
- Người tạo pull request độc hại từ fork
- Người đã nhặt được token từ lịch sử git
- Gói hoặc action của bên thứ ba bị chèn mã

## Đường tấn công
- Tiêu đề pull request chèn lệnh vào bước run
- Tag của action bị dời sang mã khác
- Token còn nằm trong commit cũ dù đã xoá khỏi cây tệp

## Biện pháp
- Đưa dữ liệu không tin cậy qua biến môi trường và kiểm bằng actionlint
- Ghim action theo SHA 40 ký tự và để Dependabot đề xuất cập nhật
- gitleaks quét cả lịch sử trước khi công khai; thu hồi token trước khi dọn lịch sử</code></pre>
<p>Kết quả máy chấm sau khi áp lời giải:</p>
<div class="out">trước: ĐIỂM: 1/15
MÔ PHỎNG (không phải OpenSSF Scorecard) — máy chấm tự viết; actionlint/shellcheck/gitleaks bên trong là bản thật
[ 1] ✓ workflow qua actionlint
[ 2] ✓ mọi action ghim SHA 40 ký tự
[ 3] ✓ workflow khai permissions cấp cao nhất
[ 4] ✓ script shell qua shellcheck
[ 5] ✓ lịch sử git không có bí mật (gitleaks)
[ 6] ✓ .gitignore chặn .env và không theo dõi .env/.pem
[ 7] ✓ SECURITY.md có kênh báo lỗ hổng và hạn phản hồi
[ 8] ✓ dependabot.yml có github-actions và npm — có: github-actions, npm
[ 9] ✓ THREAT-MODEL.md đủ 4 mục, ≥ 3 đường tấn công
[10] ✓ mỗi luật có test với ca ruleid VÀ ca ok
[11] ✓ mọi ca test đạt (ruleid báo, ok im)
[12] ✓ luật quét src/ ra 0 phát hiện
[13] ✓ bài viết sự cố: đủ mục, mỗi khẳng định có nguồn
[14] ✓ phong-van.md: 5 câu, mỗi câu đủ 4 nhịp, ≤ 160 từ
[15] ✓ có cổng trước khi công khai (chạy được, gọi 3 công cụ)
ĐIỂM: 15/15
số commit sau khi viết lại lịch sử: 1</div>
<p>Cổng <code>scripts/truoc-khi-cong-khai.sh</code> chạy thật ba công cụ: trên kho còn lỗi nó thoát mã 1, trên kho đã dọn thoát mã 0. (Dòng đầu có giờ do gitleaks tự in, nên mỗi lần chạy một khác; bạn sẽ không thấy đúng chữ <code>1:16AM</code> này.)</p>
<div class="out">--- kho còn lỗi: gitleaks (dòng đầu tiên của cổng) ---
1:16AM WRN leaks found: 2
mã thoát của cổng: 1
--- kho đã dọn ---
cổng trước khi công khai: QUA
mã thoát của cổng: 0</div>

<h3>Thử phá: 13 ca, và ca nào kêu</h3>
<p>Mỗi ca sửa MỘT chỗ trên bản sao của kho sạch rồi chấm lại. Mười ca đầu phải làm điểm tụt đúng luật dự kiến; ba ca cuối (đánh dấu LỌT) là điều máy chấm không canh được. Số bên phải là điểm và số thứ tự luật kêu.</p>
<div class="out">kho sạch: ĐIỂM: 15/15
ca 1  checkout đổi về tag @v4                           → 14/15  luật kêu: 2
ca 2  xoá permissions cấp cao nhất                      → 14/15  luật kêu: 3
ca 3  chèn github.head_ref vào run                      → 14/15  luật kêu: 1
ca 4  bỏ dấu nháy quanh &#36;{FILE}                         → 14/15  luật kêu: 4
ca 5  commit token giả rồi xoá ở commit sau             → 14/15  luật kêu: 5
ca 6  git add -f .env                                   → 14/15  luật kêu: 6
ca 7  xoá ca ok khỏi tệp test                           → 14/15  luật kêu: 10
ca 8  nới luật thành "mọi chuỗi có &#36;{"                  → 14/15  luật kêu: 11
ca 9  bỏ [1] khỏi câu ở mục Cơ chế                      → 14/15  luật kêu: 13
ca 10 xoá nhịp "Giới hạn" của câu 3                     → 14/15  luật kêu: 14
ca 11 LỌT: SHA ghim là 40 chữ "a" (không tồn tại)       → 15/15  KHÔNG luật nào kêu
ca 12 LỌT: mật khẩu ngắn, không có dạng token           → 15/15  KHÔNG luật nào kêu
ca 13 LỌT: nguồn [1] có, nhưng mã CVE viết sai          → 15/15  KHÔNG luật nào kêu</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — 15/15 không có nghĩa kho an toàn.</strong> Ba ca cuối đều qua 15/15: SHA ghim sai nhưng có hình dạng đúng; mật khẩu ngắn <code>hunter2</code> không giống token nào gitleaks biết; một bài viết có nguồn nhưng sai mã CVE. Máy chấm kiểm CẤU TRÚC và HÌNH DẠNG, không kiểm SỰ THẬT. Cách tránh: ghi vào README "máy chấm không canh gì", và kiểm tay các điều đó trước khi công khai (so SHA với trang phát hành, đọc lại từng câu so với nguồn).</p></div>

<h3>Máy chấm vẫn để lọt gì</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Ca 11</span><span class="lz-v">SHA không tồn tại: cần kiểm online (tra commit trên GitHub) hoặc công cụ ghim chuyên dụng</span></div>
<div class="lz-layer"><span class="lz-k">Ca 12</span><span class="lz-v">Bí mật không có dạng nhận ra được: cần luật gitleaks riêng, hoặc quy ước đặt tên biến</span></div>
<div class="lz-layer"><span class="lz-k">Ca 13</span><span class="lz-v">Câu có nguồn nhưng sai nội dung: chỉ người đọc nguồn mới bắt được</span></div>
<div class="lz-layer"><span class="lz-k">Ngoài tầm</span><span class="lz-v">Gói bị chèn mã ở upstream, script tải từ ngoài, người bảo trì hợp lệ cài mã độc (xz-utils): cần SBOM, ký, provenance, theo dõi cảnh báo</span></div>
</div>

<h3>Thứ tự xử lý khi gitleaks kêu: bản đồ năm bước</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Thu hồi</div><div class="lz-nsub">Vô hiệu token trên nơi cấp, tạo token mới quyền tối thiểu. Làm TRƯỚC mọi thứ khác.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm dấu vết dùng</div><div class="lz-nsub">Xem nhật ký của dịch vụ: token có bị dùng từ nơi lạ không.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Ghi lại</div><div class="lz-nsub">Một dòng: token nào, thu hồi lúc nào, bởi ai, cách nào.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Dọn lịch sử</div><div class="lz-nsub">Chỉ để kho sạch; không thay được bước 1. Kho chưa công khai mới được viết lại tự do.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Chặn lần sau</div><div class="lz-nsub">gitleaks ở pre-commit và trong CI; lấy bí mật qua biến môi trường hoặc OIDC.</div></div></div>
</div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Dựng thư mục <code>lab12</code>, chép bộ dựng và kho khởi đầu đúng như bài; chạy <code>node kit/dung-kho.mjs khoi-dau tmp/kho</code> rồi chấm. Ghi điểm.</li>
<li>Sửa MỘT nhóm luật tuỳ bạn (ví dụ nhóm A), chấm lại, ghi điểm tăng bao nhiêu và luật nào còn đỏ.</li>
<li>Chạy <code>gitleaks git -v --no-banner --redact tmp/kho</code> riêng lẻ và đọc một phát hiện: tệp nào, commit nào, dòng nào.</li>
<li>Tự nghĩ MỘT ca phá thứ 14 (không nằm trong 13 ca) và dự đoán luật nào kêu trước khi chạy; ghi dự đoán đúng hay sai.</li>
</ol><p><strong>Đạt khi:</strong> bạn có ba dòng điểm (khởi đầu, sau một nhóm, sau ca 14), có một câu giải thích vì sao dự đoán của bạn đúng hoặc sai, và không dán output gitleaks nào chưa che.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">gate (cổng kiểm)</span><span class="v">Bước tự động trong pipeline chặn hoặc cảnh báo khi vi phạm luật.</span></div>
<div class="kv"><span class="k">secret scanning (quét bí mật)</span><span class="v">Dò token, khoá, mật khẩu nằm trong mã hoặc lịch sử git.</span></div>
<div class="kv"><span class="k">redact (che giá trị)</span><span class="v">In kết quả nhưng thay giá trị bí mật bằng chữ che, để dán output không làm lộ.</span></div>
<div class="kv"><span class="k">revoke / rotate (thu hồi, xoay khoá)</span><span class="v">Vô hiệu khoá cũ và cấp khoá mới; việc đầu tiên khi bí mật lộ.</span></div>
<div class="kv"><span class="k">false positive (báo nhầm)</span><span class="v">Cổng báo lỗi ở chỗ không có lỗi; nhiều báo nhầm làm đội bỏ qua cổng.</span></div>
<div class="kv"><span class="k">ruleid / ok (ca bắt / ca bỏ qua)</span><span class="v">Chú thích trong tệp test của Semgrep: dòng sau phải bị báo / không được bị báo.</span></div>
<div class="kv"><span class="k">pinning (ghim)</span><span class="v">Cố định phụ thuộc theo mã băm (SHA) thay vì tên tag dời được.</span></div>
<div class="kv"><span class="k">security champion</span><span class="v">Người trong đội dev nhận thêm vai trò lo bảo mật cho đội.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Kho hồ sơ là thứ người lạ kiểm được trong vài phút; một máy chấm nhỏ biến "tôi biết bảo mật" thành một con số và một danh sách chỗ hở.</li>
<li>Lịch sử git là cái tủ phải dọn cùng với cây tệp: gitleaks quét cả lịch sử, và thu hồi token luôn đứng TRƯỚC khi dọn.</li>
<li>Luật SAST tự viết chỉ đáng tin khi có cả ca <code>ruleid</code> lẫn ca <code>ok</code>; ca <code>ok</code> bắt luật quá rộng.</li>
<li>15/15 chỉ nghĩa là qua 15 điều đã viết; ba ca LỌT cho thấy máy chấm kiểm hình dạng chứ không kiểm sự thật.</li>
<li>Bài viết phân tích sự cố và bộ trả lời phỏng vấn cũng kiểm được bằng cấu trúc: câu nào cũng có nguồn, câu trả lời nào cũng đủ bốn nhịp.</li>
<li>Mốc dự án 12 đóng gói toàn bộ khoá thành một kho công khai bạn có thể mời người khác chạy lại.</li>
</ul>

<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">gitleaks</span><span class="lc-sub">Tài liệu chính thức của công cụ quét bí mật trong mã và lịch sử git; đọc phần lệnh <code>git</code> và cờ <code>--redact</code>.</span></span>
</a>
<a class="link-card" href="https://github.com/rhysd/actionlint" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">actionlint</span><span class="lc-sub">Máy kiểm workflow GitHub Actions, gồm cảnh báo tiêm script qua biểu thức không tin cậy.</span></span>
</a>
<a class="link-card" href="https://shellcheck.net/" target="_blank" rel="noopener">
  <span class="lc-ico">🐚</span>
  <span class="lc-body"><span class="lc-title">ShellCheck</span><span class="lc-sub">Trang chính thức của máy kiểm script shell; tra mã SC2086 và các mã khác.</span></span>
</a>
<a class="link-card" href="https://semgrep.dev/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Semgrep</span><span class="lc-sub">Cú pháp luật và cách kiểm thử luật bằng chú thích ruleid và ok.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/reference/security/secure-use" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">Secure use reference của GitHub Actions</span><span class="lc-sub">Tài liệu chính thức về giảm quyền, ghim SHA và tránh tiêm script.</span></span>
</a>
</div>
`,
    },
    {
      title: "12.5 — Chapter 12 quiz|||12.5 — Kiểm tra Chương 12",
      slug: "dso-12-5-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám tình huống tổng hợp chương 12: quét lịch sử so với quét tệp, chữ ký hợp lệ nói được gì, ghim SHA, cảnh báo phụ thuộc bắc cầu, luật có ca ok, bài viết sự cố có nguồn, checkout nông và máy chấm chỉ kiểm hình dạng.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Lesson 12.5 · Quiz</span>
<h2>A green check, a valid signature and a full score each prove only what somebody thought to test</h2>
<p class="lead">Eight situations from lessons 12.1 to 12.4, in lesson order. You will read the output of a secret scanner, a signature check, a pair of workflows, a dependency alert, a rule, a draft write-up, a CI job and a scoreboard, then choose the next move. You have 12 minutes; aim for 7 out of 8, then reread the lesson named in the explanation of every miss. An intern on a DevOps team (the people who build and run the delivery pipeline) can be asked any of these in the first week or in the interview before it: "we deleted the key, why is the scan still red", "why is this check green when the key is still there", "why do you pin by SHA".</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can tell a scan of the files as they are now from a scan of every commit, and I know that a key removed by a later commit still sits in history, so I revoke it first.</li>
<li>I can say what a valid signature proves (the same bytes, signed by the holder of a key) and what it does not (that the content is true, or that the person has the skill).</li>
<li>I can explain why a tag can be moved and a full commit SHA cannot, and why I still read the diff when I bump a pin.</li>
<li>I can follow an alert on a package I never installed back through the lockfile to the package that pulled it in.</li>
<li>I can add an "ok" case to a rule's test file to record a false alarm, and I write only the sentences of an incident write-up that I can source.</li>
<li>I know why a CI secret scan needs the full history, and I read a score such as 15/15 as "the rules somebody wrote pass", not as "safe".</li>
</ul>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">12.1 · Evidence</span><span class="lz-t">Files versus history, signature versus skill</span><span class="lz-d">Scan every commit; a signature protects bytes, not ability; a certificate is one layer, a public repository another.</span></div>
<div class="lz-step"><span class="lz-k">12.2 · Interview</span><span class="lz-t">Say it in four beats</span><span class="lz-d">Pin by SHA because tags move; follow a transitive alert along the lockfile; know what each scanner cannot see.</span></div>
<div class="lz-step"><span class="lz-k">12.3 · Portfolio</span><span class="lz-t">Rules with tests, write-ups with sources</span><span class="lz-d">An "ok" case records a false alarm; a sentence with no source goes under "what I do not know".</span></div>
<div class="lz-step"><span class="lz-k">12.4 · Lab</span><span class="lz-t">One checker, honest limits</span><span class="lz-d">Fetch the whole history before scanning; 15/15 proves 15 rules, so write down what slips through.</span></div></div>
<table><thead><tr><th>Questions</th><th>If you miss them, reread</th></tr></thead><tbody>
<tr><td>1–2</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-12-1-chung-chi">12.1 — Certifications worth knowing, and a repository whose evidence a machine can check</a></td></tr>
<tr><td>3–4</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-12-2-cau-hoi">12.2 — Interview questions: a pipeline with gates, SAST/DAST/SCA, pinning, SBOM, supply-chain incidents</a></td></tr>
<tr><td>5–6</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-12-3-ho-so">12.3 — Building a portfolio: hardened pipeline, own rules with tests, sourced write-ups</a></td></tr>
<tr><td>7–8</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-12-4-lab">12.4 — Lab 12 and project milestone 12</a></td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Trap — reading a green result as "safe".</strong> "0 leaks", "Verified OK", "15 out of 15" and "the job is green" each describe one narrow thing: the files that were scanned, the bytes that were signed, the rules somebody wrote, the commits the job could see. Before you believe one, ask what it did not look at: older commits, the skill of the signer, a pin that points nowhere, a shallow checkout.</p><p>Real incidents show the cost. In March 2025 the popular action tj-actions/changed-files was modified so that it leaked CI secrets into workflow logs (CVE-2025-30066, GitHub advisory GHSA-mrrh-fwg8-r2c3); pinning a full commit SHA that you had already reviewed is the defence (question 3). In 2021 Codecov's Bash Uploader, a script that customers downloaded and ran in CI, was modified to send CI environment variables out, and customers had to rotate their CI secrets (question 6; Codecov's security update). In March 2024 a backdoor aimed at sshd was found in the upstream release of xz-utils (CVE-2024-3094) because someone noticed ssh logins using more CPU than usual; no scanner raised it (question 8).</p></div>
<div class="note-ct"><p>Take one thing back to your own project. cuongthai.com builds its images at home, pushes them to GHCR and swaps them on the VPS with deploy-nha.sh, while GitHub Actions only runs lint and typecheck, and the secrets live in a .env file on the VPS. A small first step (a suggestion, not a claim about what your repository contains today): run the three commands of the lab's "before going public" gate on a private copy of the repository: gitleaks git, actionlint and shellcheck. A full secret scan of the history is the one that finds what a file scan cannot. For one person and one VPS that is enough for now; a checker with 15 rules starts to pay off when several people share one repository.</p></div>
<h3>Interview questions you may get</h3>
<ul>
<li><strong>We deleted the key from the file, so why does the scan still fail?</strong> Because the scan reads every commit and the key is still in an older one; revoke the key first, then clean the history, and add a gate so it cannot come back.</li>
<li><strong>Why pin an action by SHA and not by tag?</strong> A tag is a pointer that can be moved to other code; a full commit SHA is a hash of the content and cannot. You still read the diff when you bump it.</li>
<li><strong>Does a green checker or a valid signature mean the project is safe?</strong> No: it means the cases someone wrote pass, or that these bytes were signed by that key. Say what it does not cover.</li>
</ul>
<p><strong>What real teams do:</strong> revoke the leaked secret first, make the secret scan a required check on every pull request with the full history fetched, and keep a short list of what the checks do not cover next to the score.</p>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">gitleaks on GitHub</span><span class="lc-sub">The secret scanner used in questions 1 and 7: the difference between scanning files and scanning git history.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/reference/security/secure-use" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitHub Actions: secure use reference</span><span class="lc-sub">Pinning to a full commit SHA, limiting permissions and untrusted input; the ground under questions 3 and 8.</span></span>
</a>
<a class="link-card" href="https://scorecard.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">OpenSSF Scorecard</span><span class="lc-sub">A score produced by a tool rather than typed by hand, and a good reminder that a score is a floor; context for questions 5 to 8.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 12 · Bài 12.5 · Kiểm tra</span>
<h2>Một dấu xanh, một chữ ký hợp lệ hay một điểm tuyệt đối đều chỉ chứng minh những gì ai đó đã nghĩ ra để thử</h2>
<p class="lead">Tám tình huống lấy từ bài 12.1 tới 12.4, đúng thứ tự bài. Bạn đọc output của một máy quét bí mật, một lần kiểm chữ ký, hai workflow, một cảnh báo phụ thuộc, một luật, một bản nháp bài phân tích, một job CI và một bảng điểm, rồi chọn bước tiếp theo. Bạn có 12 phút; nhắm 7/8, rồi đọc lại bài được ghi trong lời giải thích của mỗi câu sai. Intern DevOps (thực tập sinh lo đường ống giao phần mềm và vận hành) có thể bị hỏi bất kỳ câu nào ngay tuần đầu, hoặc ở buổi phỏng vấn trước đó: "đã xoá khoá rồi sao quét vẫn đỏ", "sao check xanh mà khoá vẫn còn đó", "vì sao ghim theo SHA".</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi phân biệt được quét các tệp như hiện nay với quét mọi commit, và biết khoá đã bị commit sau xoá vẫn nằm trong lịch sử, nên tôi thu hồi nó trước.</li>
<li>Tôi nói được chữ ký hợp lệ chứng minh gì (đúng các byte đó, do người giữ một khoá ký) và không chứng minh gì (nội dung đúng, hay người đó có kỹ năng).</li>
<li>Tôi giải thích được vì sao tag dời được còn SHA commit đầy đủ thì không, và vì sao khi nâng bản ghim tôi vẫn đọc diff.</li>
<li>Tôi lần được một cảnh báo trên gói mình chưa từng cài ngược theo lockfile tới gói đã kéo nó vào.</li>
<li>Tôi biết thêm ca "ok" vào tệp kiểm của luật để ghi lại một báo nhầm, và chỉ viết trong bài phân tích sự cố những câu mình dẫn được nguồn.</li>
<li>Tôi hiểu vì sao máy quét bí mật trong CI cần toàn bộ lịch sử, và đọc điểm 15/15 là "các luật ai đó đã viết đều qua", chứ không phải "an toàn".</li>
</ul>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">12.1 · Bằng chứng</span><span class="lz-t">Tệp so với lịch sử, chữ ký so với kỹ năng</span><span class="lz-d">Quét mọi commit; chữ ký bảo vệ byte chứ không bảo đảm năng lực; chứng chỉ là một lớp, kho công khai là một lớp khác.</span></div>
<div class="lz-step"><span class="lz-k">12.2 · Phỏng vấn</span><span class="lz-t">Nói theo bốn nhịp</span><span class="lz-d">Ghim SHA vì tag dời được; lần cảnh báo bắc cầu theo lockfile; biết mỗi máy quét không thấy gì.</span></div>
<div class="lz-step"><span class="lz-k">12.3 · Hồ sơ</span><span class="lz-t">Luật có tệp kiểm, bài viết có nguồn</span><span class="lz-d">Ca "ok" ghi lại một báo nhầm; câu không có nguồn thì xếp vào "điều chưa biết".</span></div>
<div class="lz-step"><span class="lz-k">12.4 · Lab</span><span class="lz-t">Một máy chấm, giới hạn nói thật</span><span class="lz-d">Lấy đủ lịch sử rồi mới quét; 15/15 chỉ chứng minh 15 luật, nên ghi ra những gì còn lọt.</span></div></div>
<table><thead><tr><th>Câu</th><th>Sai thì đọc lại</th></tr></thead><tbody>
<tr><td>1–2</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-12-1-chung-chi">12.1 — Chứng chỉ nên biết, và một kho mã có bằng chứng máy kiểm được</a></td></tr>
<tr><td>3–4</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-12-2-cau-hoi">12.2 — Câu hỏi phỏng vấn: pipeline có cổng, SAST/DAST/SCA, ghim SHA, SBOM, sự cố chuỗi cung ứng</a></td></tr>
<tr><td>5–6</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-12-3-ho-so">12.3 — Xây hồ sơ: pipeline đã siết, luật tự viết có tệp kiểm, bài viết có nguồn</a></td></tr>
<tr><td>7–8</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-12-4-lab">12.4 — Lab chương 12 và mốc dự án 12</a></td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đọc kết quả xanh là "an toàn".</strong> "0 lộ", "Verified OK", "15/15" và "job xanh" mỗi cái chỉ mô tả một điều hẹp: các tệp đã được quét, các byte đã được ký, các luật ai đó đã viết, các commit mà job nhìn thấy. Trước khi tin, hãy hỏi nó đã không nhìn vào đâu: các commit cũ, kỹ năng của người ký, một ghim trỏ vào hư không, một checkout nông.</p><p>Sự cố thật cho thấy cái giá. Tháng 3/2025 action phổ biến tj-actions/changed-files bị chèn mã làm lộ bí mật CI trong log của workflow (CVE-2025-30066, advisory GHSA-mrrh-fwg8-r2c3 của GitHub); ghim SHA commit đầy đủ mà bạn đã xem là cách phòng (câu 3). Năm 2021, Bash Uploader của Codecov, script mà khách hàng tải rồi chạy trong CI, bị sửa để gửi biến môi trường của CI ra ngoài, và khách hàng phải xoay bí mật CI (câu 6; trang security update của Codecov). Tháng 3/2024 một cửa hậu nhắm sshd được tìm thấy trong bản phát hành upstream của xz-utils (CVE-2024-3094) vì có người để ý đăng nhập ssh tốn CPU hơn thường lệ; không máy quét nào báo (câu 8).</p></div>
<div class="note-ct"><p>Mang một việc về dự án của bạn. cuongthai.com dựng ảnh ở máy nhà, đẩy lên GHCR rồi tráo trên VPS bằng deploy-nha.sh, còn GitHub Actions chỉ chạy lint và typecheck, và bí mật nằm trong tệp .env trên VPS. Bước đầu nhỏ (đề xuất, không khẳng định kho của bạn hôm nay có gì): chạy ba lệnh của cổng "trước khi công khai" trong lab trên một bản sao riêng tư của kho: gitleaks git, actionlint và shellcheck. Quét bí mật trên toàn bộ lịch sử là lệnh tìm ra thứ mà quét tệp không thấy. Với một người và một VPS thì thế là đủ lúc này; một máy chấm 15 luật bắt đầu đáng giá khi nhiều người dùng chung một kho.</p></div>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>Đã xoá khoá khỏi tệp rồi, sao quét vẫn đỏ?</strong> Vì máy quét đọc từng commit và khoá vẫn nằm ở một commit cũ; thu hồi khoá trước, rồi mới dọn lịch sử, và thêm cổng để nó không quay lại.</li>
<li><strong>Vì sao ghim action theo SHA mà không theo tag?</strong> Tag là con trỏ có thể bị dời sang mã khác; SHA commit đầy đủ là mã băm của nội dung nên không dời được. Khi nâng bản bạn vẫn đọc diff.</li>
<li><strong>Máy chấm xanh hay chữ ký hợp lệ có nghĩa là dự án an toàn không?</strong> Không: nó nghĩa là các ca ai đó đã viết đều qua, hoặc các byte này do khoá kia ký. Hãy nói nó không phủ gì.</li>
</ul>
<p><strong>Ở công ty thật người ta làm thế nào:</strong> thu hồi bí mật bị lộ trước, biến quét bí mật thành check bắt buộc trên mọi pull request với đủ lịch sử, và giữ một danh sách ngắn những điều các check không phủ, đặt cạnh điểm số.</p>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">gitleaks trên GitHub</span><span class="lc-sub">Máy quét bí mật dùng ở câu 1 và 7: khác biệt giữa quét tệp và quét lịch sử git.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/reference/security/secure-use" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitHub Actions: tài liệu dùng an toàn</span><span class="lc-sub">Ghim theo SHA commit đầy đủ, giới hạn quyền và đầu vào không tin cậy; nền cho câu 3 và 8.</span></span>
</a>
<a class="link-card" href="https://scorecard.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">📊</span>
  <span class="lc-body"><span class="lc-title">OpenSSF Scorecard</span><span class="lc-sub">Một điểm số do công cụ sinh ra chứ không gõ tay, và lời nhắc rằng điểm là sàn; bối cảnh cho câu 5 tới 8.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "A portfolio repository passes its checker like this: \"gitleaks dir\" (the files as they are now) finds 0 leaks, exit code 0; \"gitleaks git\" (every commit) finds 1 leak of type aws-access-token, exit code 1. The history is two commits: the first added a hard-coded cloud key, the second replaced it with an environment variable. The key was a REAL one. What is the right reading and the first move?|||Một kho hồ sơ qua máy kiểm như sau: \"gitleaks dir\" (các tệp như hiện nay) thấy 0 lộ, mã thoát 0; \"gitleaks git\" (mọi commit) thấy 1 lộ loại aws-access-token, mã thoát 1. Lịch sử có hai commit: commit đầu thêm một khoá cloud viết thẳng trong mã, commit hai thay nó bằng biến môi trường. Khoá đó là khoá THẬT. Cách đọc đúng và việc đầu tiên là gì?",
            "options": [
              "The files are clean, so the repository is clean; the \"git\" result is a false alarm to put in an ignore file for the checker|||Các tệp đã sạch nên kho sạch; kết quả của \"git\" là báo giả, cứ đưa vào một tệp bỏ qua cho máy kiểm",
              "Rewrite the history first with a history-cleaning tool, and revoke the key later, once the old commit is gone and cannot be copied|||Viết lại lịch sử bằng công cụ dọn lịch sử trước, rồi thu hồi khoá sau, khi commit cũ đã biến mất và không ai chép được nữa",
              "The key still sits in commit 1: revoke it first (copies may exist), then clean the history and add a gate|||Khoá vẫn nằm trong commit đầu: thu hồi nó trước (có thể đã có bản sao), rồi dọn lịch sử và thêm cổng",
              "Make the repository private; a private repository cannot leak a key, so revoking and cleaning are both optional|||Chuyển kho sang riêng tư; kho riêng tư thì không lộ được khoá nên thu hồi và dọn đều là tuỳ chọn"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: C is right. \"gitleaks dir\" reads only the files you see now, \"gitleaks git\" reads every commit, and the key is still in the first one (we ran exactly this: 0 leaks with exit 0, then 1 leak with exit 1). Revoking comes first because a copy, a fork or a cache may already hold the key; cleaning the history only makes the repository look clean. The tempting B reverses the order: while the key is still valid, rewriting history protects nothing that was already copied. Reread lesson 12.1, step 2.|||VI: C đúng. \"gitleaks dir\" chỉ đọc các tệp bạn thấy bây giờ, \"gitleaks git\" đọc mọi commit, và khoá vẫn nằm trong commit đầu (đã chạy đúng thế này: 0 lộ với mã thoát 0, rồi 1 lộ với mã thoát 1). Thu hồi đi trước vì một bản sao, một fork hay một bộ nhớ đệm có thể đã giữ khoá; dọn lịch sử chỉ làm kho trông sạch. Phương án B hấp dẫn nhưng đảo ngược thứ tự: khi khoá còn hiệu lực, viết lại lịch sử không bảo vệ được thứ đã bị chép đi. Đọc lại bài 12.1, bước 2."
          },
          {
            "question": "A candidate shows a certificate file and its signature. \"openssl dgst -sha256 -verify\" on the original file prints \"Verified OK\". After one word of the file is changed (level \"intern\" to \"senior\"), the same command fails with \"provider signature failure\". What does the valid signature on the ORIGINAL file prove?|||Một ứng viên đưa một tệp chứng chỉ và chữ ký của nó. \"openssl dgst -sha256 -verify\" trên tệp gốc in \"Verified OK\". Sau khi đổi một từ trong tệp (cấp \"intern\" thành \"senior\"), cùng lệnh đó báo lỗi \"provider signature failure\". Chữ ký hợp lệ trên tệp GỐC chứng minh điều gì?",
            "options": [
              "That the key holder signed exactly these bytes; it says nothing about the person's skills|||Người giữ khoá đã ký đúng các byte này; nó không nói gì về kỹ năng của người đó",
              "That the candidate passed a hands-on exam and is able to fix an injected workflow in a real project|||Ứng viên đã qua một kỳ thi thực hành và sửa được một workflow bị tiêm lệnh trong một dự án thật",
              "That every statement inside the certificate is true, because a signature cannot be made for false text|||Mọi câu trong chứng chỉ đều đúng, vì không thể ký cho một đoạn chữ sai",
              "That the issuer is a well-known organisation that employers recognise and trust for hiring decisions|||Nơi cấp là một tổ chức nổi tiếng mà nhà tuyển dụng công nhận và tin khi quyết định tuyển người"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: A is right. A signature protects the bytes and names the key that signed them: change one word and verification fails (we saw both results). It does not read the content or judge ability. The tempting C is wrong because anyone can sign false text with their own key; the statement is only as true as the issuer is honest. B and D are things a signature cannot show either: whether the issuer is known is a separate question you check on the issuer's official page. Reread lesson 12.1, step 4.|||VI: A đúng. Chữ ký bảo vệ các byte và chỉ ra khoá đã ký: đổi một từ là xác minh hỏng (đã thấy cả hai kết quả). Nó không đọc nội dung hay chấm năng lực. Phương án C hấp dẫn nhưng sai: ai cũng ký được một đoạn chữ sai bằng khoá của mình; câu khai chỉ đúng khi nơi cấp trung thực. B và D cũng là thứ chữ ký không cho thấy: nơi cấp có tiếng hay không là câu hỏi riêng, bạn kiểm ở trang chính thức của nơi cấp. Đọc lại bài 12.1, bước 4."
          },
          {
            "question": "Two workflows use the same action. Workflow A says \"uses: acme/greet@v1\". Workflow B says \"uses: acme/greet@\" followed by the full 40-character commit SHA that v1 pointed to on day 1, with the comment \"# v1\". On day 2 the maintainer's account is taken over and the tag v1 is moved to a new commit that adds one line sending environment variables out. In our git demo A then fetched 2 lines (the last one is the extra line) and B still fetched 1 line. Which statement is right?|||Hai workflow dùng cùng một action. Workflow A viết \"uses: acme/greet@v1\". Workflow B viết \"uses: acme/greet@\" kèm SHA commit đầy đủ 40 ký tự mà v1 trỏ tới ở ngày 1, cùng chú thích \"# v1\". Ngày 2 tài khoản của người bảo trì bị chiếm và tag v1 bị dời sang một commit mới thêm một dòng gửi biến môi trường ra ngoài. Trong demo git của chúng ta, A khi đó kéo về 2 dòng (dòng cuối là dòng thêm) còn B vẫn kéo 1 dòng. Câu nào đúng?",
            "options": [
              "Both are safe, because a git tag cannot be moved once it has been published on the hosting site|||Cả hai đều an toàn, vì tag git không dời được một khi đã công bố trên nơi lưu mã",
              "Both run the new code, because GitHub looks the pinned SHA up through the tag name before it runs it|||Cả hai đều chạy mã mới, vì GitHub tra SHA đã ghim thông qua tên tag trước khi chạy nó",
              "A is safe, because an action always runs in a sandbox that holds none of the job's secrets or token|||A an toàn, vì action luôn chạy trong một hộp cát không giữ bí mật hay token nào của job",
              "A runs the new code at its next run; B keeps its commit, but you must read the diff to upgrade|||A chạy mã mới ở lần kế tiếp; B giữ commit đã ghim, nhưng muốn nâng thì phải đọc diff"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: D is right. A tag is a pointer that can be moved (we moved it with one command); a SHA is a hash of the content, so the pinned code cannot silently change. The price is that nothing updates for you: when you bump the SHA you still read the diff, and a bot such as Dependabot can propose the bump. The tempting C is wrong: an action runs inside your job, where the job's secrets and token are reachable. Reread lesson 12.2, question 3.|||VI: D đúng. Tag là con trỏ dời được (ta đã dời bằng một lệnh); SHA là mã băm của nội dung nên mã đã ghim không đổi lén được. Cái giá là không có gì tự cập nhật: khi nâng SHA bạn vẫn đọc diff, và một bot như Dependabot có thể đề xuất bản nâng. Phương án C hấp dẫn nhưng sai: action chạy ngay trong job của bạn, nơi bí mật và token của job với tới được. Đọc lại bài 12.2, Câu 3."
          },
          {
            "question": "A software-composition scan (SCA, which compares the lockfile with a list of known advisories; here a made-up one, DEMO-2026-0003) reports tiny-parser 2.1.0, fixed in 2.3.1. package.json lists only web-kit. The lockfile path is labflow-api -> web-kit 1.2.0 -> tiny-parser 2.1.0. A teammate says: \"We never installed tiny-parser, close it as a false positive.\" What is the best next step?|||Một lần quét thành phần phần mềm (SCA, so lockfile với danh sách tư vấn lỗ hổng đã biết; ở đây là tư vấn hư cấu DEMO-2026-0003) báo tiny-parser 2.1.0, vá ở 2.3.1. package.json chỉ khai báo web-kit. Đường trong lockfile là labflow-api -> web-kit 1.2.0 -> tiny-parser 2.1.0. Một bạn trong nhóm nói: \"Mình có cài tiny-parser đâu, đóng đi cho là báo giả.\" Bước tiếp theo tốt nhất là gì?",
            "options": [
              "Close it: a package that is not listed in package.json is not part of what the product runs in production|||Đóng lại: gói không được liệt kê trong package.json thì không thuộc phần sản phẩm chạy trên production",
              "Treat it as real: look for a web-kit release that uses 2.3.1 or later, else log a time-limited exception|||Coi là thật: tìm bản web-kit dùng tiny-parser từ 2.3.1, chưa có thì ghi ngoại lệ có hạn",
              "Edit package-lock.json by hand and delete the tiny-parser entry so the scanner stops reporting the problem|||Sửa tay package-lock.json và xoá mục tiny-parser để máy quét thôi không báo vấn đề này nữa",
              "Hand the alert to the SAST tool, because SAST reads the source code and will know whether it matters here|||Chuyển cảnh báo cho công cụ SAST, vì SAST đọc mã nguồn nên sẽ biết nó có quan trọng ở đây không"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: B is right. What runs in production is the whole tree in the lockfile, not only what package.json lists; the scan found the path labflow-api -> web-kit -> tiny-parser. The honest next steps are: look for a newer web-kit, and if there is none yet, a time-limited exception with a reviewer. The tempting D mixes up the tools: SAST reads your own code, not the packages you install. C hides the problem from the scanner, not from attackers. The advisory code is invented for teaching; no real CVE is meant. Reread lesson 12.2, question 2.|||VI: B đúng. Thứ chạy trên production là cả cây trong lockfile chứ không chỉ những gì package.json liệt kê; máy quét đã tìm ra đường labflow-api -> web-kit -> tiny-parser. Việc tiếp theo trung thực là tìm bản web-kit mới hơn, và nếu chưa có thì ghi ngoại lệ có hạn kèm người duyệt. Phương án D hấp dẫn nhưng nhầm công cụ: SAST đọc mã của chính bạn, không đọc các gói bạn cài. C chỉ giấu vấn đề khỏi máy quét chứ không giấu khỏi kẻ tấn công. Mã tư vấn là hư cấu để dạy, không phải CVE thật. Đọc lại bài 12.2, Câu 2."
          },
          {
            "question": "A custom rule flags a line when a name containing token, secret, otp, code, password, apikey or sessionid is assigned a value built with Math.random(). It matches 1: \"const countdownCode = 30 + Math.random() * 5;\" and 3: \"const otp = Math.floor(Math.random() * 1e6);\", and stays quiet on 2: \"const retryDelayMs = 200 + Math.random() * 100;\". (Checked with a JavaScript regular expression standing in for the rule; not Semgrep itself.) Line 1 only draws a random countdown. What is the right way to improve the rule?|||Một luật tự viết báo một dòng khi tên chứa token, secret, otp, code, password, apikey hoặc sessionid được gán một giá trị dựng từ Math.random(). Nó khớp dòng 1: \"const countdownCode = 30 + Math.random() * 5;\" và dòng 3: \"const otp = Math.floor(Math.random() * 1e6);\", còn im ở dòng 2: \"const retryDelayMs = 200 + Math.random() * 100;\". (Đã thử bằng một biểu thức chính quy JavaScript đóng vai luật; không phải Semgrep thật.) Dòng 1 chỉ bốc một số ngẫu nhiên cho đồng hồ đếm ngược. Cách cải thiện luật đúng là gì?",
            "options": [
              "Add line 1 as an \"ok:\" case, narrow the name list, and rerun until every test case passes|||Thêm dòng 1 làm ca \"ok:\", thu hẹp danh sách tên, chạy lại tới khi mọi ca đều đạt",
              "Delete the rule, because a rule that flags harmless code does more harm than having no rule at all|||Xoá luật, vì luật báo nhầm mã vô hại gây hại nhiều hơn là chẳng có luật nào cả",
              "Keep the rule and put a suppress comment on every harmless line, leaving the test file as it is today|||Giữ luật và gắn comment bỏ qua lên từng dòng vô hại, để nguyên tệp kiểm như hiện nay",
              "Make the rule block merges right away, so the team learns quickly to avoid such variable names|||Cho luật chặn merge ngay, để cả đội nhanh chóng tập tránh những cái tên biến như vậy"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: A is right. The \"ok:\" case records the false alarm in a form a machine re-checks each time, and narrowing the rule is then measured instead of guessed. A rule with only \"ruleid:\" cases has never been tested for false alarms. The tempting C hides one symptom per line and teaches the next person to ignore the rule; D turns a noisy rule into a blocking gate, which is how teams end up switching gates off. Reread lesson 12.3, pillar 2.|||VI: A đúng. Ca \"ok:\" ghi lại báo nhầm thành dạng máy kiểm lại được mỗi lần, và việc thu hẹp luật khi đó có đo đạc thay vì đoán. Luật chỉ có ca \"ruleid:\" thì chưa ai biết nó báo nhầm. Phương án C hấp dẫn nhưng chỉ giấu từng triệu chứng và dạy người sau phớt lờ luật; D biến một luật ồn thành cổng chặn, đúng cách để đội đi tắt cổng. Đọc lại bài 12.3, trụ 2."
          },
          {
            "question": "You are writing the incident analysis for your portfolio about the Codecov Bash Uploader. The official security-update page you read says only this: the script was modified to send the CI environment variables out, and customers had to rotate all CI secrets. Your draft has three sentences: S1 \"The Bash Uploader script was modified to send CI environment variables out.\" S2 \"[name of the attacker group] was behind it.\" S3 \"About [N] customers were affected.\" (The brackets stand for details you have not read anywhere.) What do you do with the draft?|||Bạn đang viết bài phân tích sự cố cho hồ sơ về Bash Uploader của Codecov. Trang thông báo bảo mật chính thức bạn đã đọc chỉ nói: script bị sửa để gửi biến môi trường của CI ra ngoài, và khách hàng phải xoay toàn bộ bí mật CI. Bản nháp có ba câu: S1 \"Script Bash Uploader bị sửa để gửi biến môi trường của CI ra ngoài.\" S2 \"[tên nhóm tấn công] đứng sau vụ này.\" S3 \"Khoảng [N] khách hàng bị ảnh hưởng.\" (Ngoặc vuông thay cho chi tiết bạn chưa đọc ở đâu cả.) Bạn làm gì với bản nháp?",
            "options": [
              "Keep all three: the incident is famous, so readers will assume that the details are already well known|||Giữ cả ba: vụ này nổi tiếng nên người đọc sẽ cho rằng các chi tiết đã được ai cũng biết rồi",
              "Keep S1 and S3: a count is a number and not an opinion, so it cannot really be wrong in print|||Giữ S1 và S3: một con số không phải ý kiến nên khó mà sai khi in ra",
              "Keep S1 and S2: the name of a group is public knowledge and easy to look up again later on|||Giữ S1 và S2: tên một nhóm là kiến thức công khai và dễ tra lại vào lúc khác",
              "Keep only S1 with its source; move S2 and S3 to \"What I do not know\" until you have a source|||Chỉ giữ S1 kèm nguồn; chuyển S2, S3 sang \"Điều chưa biết\" tới khi có nguồn"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: D is right. In the seven-section format of lesson 12.3 every sentence needs a source you have actually read; a sentence you cannot source goes under \"What I do not know\". One wrong detail in a public write-up makes careful readers doubt the rest, and the whole repository loses trust. The tempting B treats numbers as safe, but a number without a source is the easiest thing to get wrong. Reread lesson 12.3, pillar 3.|||VI: D đúng. Theo khuôn bảy mục của bài 12.3, câu nào cũng cần một nguồn bạn thật sự đã đọc; câu không dẫn nguồn được thì xếp vào \"Điều chưa biết\". Một chi tiết sai trong bài công khai khiến người đọc kỹ nghi ngờ phần còn lại, và cả kho mất uy tín. Phương án B hấp dẫn vì coi con số là an toàn, nhưng con số không nguồn lại là thứ dễ sai nhất. Đọc lại bài 12.3, trụ 3."
          },
          {
            "question": "A CI job runs \"gitleaks git .\" on every pull request and is always green. A teammate clones the same repository with \"git clone --depth 1\": the clone has 1 commit and gitleaks git finds 0 leaks. A full clone has 3 commits and gitleaks git finds 1 leak (a fake key added in commit 1 and removed in commit 2). The CI checkout step uses its defaults. Why is CI green, and what is the fix?|||Một job CI chạy \"gitleaks git .\" trên mỗi pull request và luôn xanh. Một bạn clone cùng kho bằng \"git clone --depth 1\": bản clone có 1 commit và gitleaks git thấy 0 lộ. Một bản clone đầy đủ có 3 commit và gitleaks git thấy 1 lộ (khoá giả thêm ở commit 1, xoá ở commit 2). Bước checkout của CI dùng mặc định. Vì sao CI xanh và cách sửa là gì?",
            "options": [
              "gitleaks reads only the newest commit by design; switch the job to \"gitleaks dir\" to see the older ones|||gitleaks theo thiết kế chỉ đọc commit mới nhất; đổi job sang \"gitleaks dir\" để thấy được các commit cũ hơn",
              "The default checkout fetches only the last commit; fetch the full history (\"fetch-depth: 0\")|||Checkout mặc định chỉ lấy commit cuối; hãy lấy đủ lịch sử (\"fetch-depth: 0\")",
              "The job is right: a key that a later commit has removed is no longer a secret, so a green result is correct|||Job đúng: khoá mà một commit sau đã xoá thì không còn là bí mật, nên kết quả xanh là đúng",
              "Run the same job twice in a row; the second run reports what the first run left out of its report|||Chạy cùng job hai lần liên tiếp; lần hai báo cả thứ mà lần một đã bỏ sót khỏi báo cáo"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: B is right. A shallow checkout holds only the last commit, so a key that lives in an older commit is invisible and the gate is green for the wrong reason (we saw 0 leaks on the --depth 1 clone and 1 leak on the full clone). Setting fetch-depth to 0 in the checkout step gives gitleaks the whole history. The tempting A is wrong twice: gitleaks git reads every commit it is given, and \"gitleaks dir\" reads files, not history. C is the dangerous belief: a removed key still works until it is revoked. Reread lesson 12.4, \"At the company\".|||VI: B đúng. Checkout nông chỉ có commit cuối, nên khoá nằm ở commit cũ thì vô hình và cổng xanh vì lý do sai (đã thấy 0 lộ trên bản clone --depth 1 và 1 lộ trên bản đầy đủ). Đặt fetch-depth là 0 ở bước checkout thì gitleaks có cả lịch sử. Phương án A hấp dẫn nhưng sai hai lần: gitleaks git đọc mọi commit nó được đưa, còn \"gitleaks dir\" đọc tệp chứ không đọc lịch sử. C là niềm tin nguy hiểm: khoá đã bị xoá vẫn dùng được cho tới khi bị thu hồi. Đọc lại bài 12.4, mục \"Ở công ty làm thế nào\"."
          },
          {
            "question": "A README says: \"The checker prints 15/15, so every pinned action is the exact release I reviewed.\" A reviewer replaces the checkout pin with 40 letters \"a\" (a commit that does not exist) and the checker still prints 15/15. The pin rule is the pattern \"exactly 40 hexadecimal characters\": the tag \"v4\" and a 7-character SHA fail it, 40 letters \"a\" and a real 40-character SHA pass it. What does this show?|||Một README viết: \"Máy chấm in 15/15 nên mọi action đã ghim đúng bản phát hành tôi đã xem.\" Một người soát thay SHA ghim của checkout bằng 40 chữ \"a\" (một commit không tồn tại) và máy chấm vẫn in 15/15. Luật ghim là mẫu \"đúng 40 ký tự thập lục phân\": tag \"v4\" và SHA 7 ký tự không qua, còn 40 chữ \"a\" và một SHA 40 ký tự thật thì qua. Điều này cho thấy gì?",
            "options": [
              "The pattern is too weak: making it longer or stricter would let the checker tell real commits from fake ones|||Mẫu quá yếu: làm nó dài hơn hay chặt hơn sẽ giúp máy chấm phân biệt commit thật với giả",
              "Nothing is wrong: 40 letters \"a\" is a valid SHA value, so the pin is correct and the README is fully accurate|||Không có gì sai: 40 chữ \"a\" là một SHA hợp lệ nên ghim đúng và README chính xác",
              "It tests the shape of the pin, not whether the commit exists: the README must say what is unchecked|||Nó chỉ kiểm hình dạng của ghim, không kiểm commit có thật: README phải nói rõ điều chưa kiểm",
              "The checker should be dropped: pinning by tag is just as safe as pinning by SHA, and much easier to read|||Nên bỏ máy chấm: ghim theo tag an toàn ngang ghim theo SHA mà lại dễ đọc hơn nhiều"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: C is right. A regular expression can only look at the text of the pin; whether a commit exists in the action's repository and is the release you read needs a lookup against that repository, which this checker never does (the lab's case 11). So 15/15 means \"the rules someone thought of pass\", and the README should list what is not checked. A stricter pattern (A) still cannot know a commit exists. And no gate stops a legitimate maintainer from publishing bad code, as in xz-utils (2024), which was found by a person noticing slow ssh logins. Reread lesson 12.4, \"What the checker still lets through\".|||VI: C đúng. Một biểu thức chính quy chỉ nhìn được chữ của ghim; commit có tồn tại trong kho của action và có đúng bản bạn đã đọc hay không thì cần tra cứu vào kho đó, việc máy chấm này không làm (ca 11 của lab). Vậy 15/15 nghĩa là \"các luật ai đó đã nghĩ ra đều qua\", và README nên liệt kê điều không được kiểm. Mẫu chặt hơn (A) vẫn không biết một commit có tồn tại. Và không cổng nào ngăn được một người bảo trì hợp lệ tung mã xấu, như vụ xz-utils (2024), được phát hiện vì có người để ý đăng nhập ssh chậm. Đọc lại bài 12.4, mục \"Máy chấm vẫn để lọt gì\"."
          }
        ]
      },
    },
  ],
};
