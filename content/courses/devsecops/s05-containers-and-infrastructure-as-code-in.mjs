/**
 * devsecops — Chapter 5 — Containers and infrastructure as code in the pipeline / Chương 5 — Container và IaC trong đường ống
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-devsecops/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-09T06:21. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 5 — Containers and infrastructure as code in the pipeline|||Chương 5 — Container và IaC trong đường ống",
  description: "Quét cấu hình trước khi nó thành hạ tầng.",
  lessons: [
    {
      title: "5.1 — If you took Docker: image scanning basics (recap)|||5.1 — Nếu đã học Docker: quét image cơ bản (nhắc lại)",
      slug: "dso-5-1-neu-da-hoc-docker",
      type: "LESSON",
      isFreePreview: true,
      description: "Nhắc nhanh việc quét ảnh rồi tự dựng cổng chính sách có ngoại lệ có hạn, đóng khi thiếu dữ liệu, và quét lại các ảnh đã phát hành.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.1 · Containers and IaC in the pipeline</span>
<h2>An image scan is only true for one image on one day, so you need a policy gate before release and a rescan after it</h2>
<p class="lead">You already know how to scan a Docker image and read the list of vulnerabilities. This lesson answers the next two questions: given that report, <em>who decides</em> whether we release, and is last week's released image still clean today? You will build a gate that reads a JSON report, supports expiring exceptions, and rescans every release that is still alive.</p>

<h3>What you already learned: a two-minute recap</h3>
<div class="callout ok"><p>↪ Covered in <a href="/courses/docker/learn?lessonSlug=dk-6-5-quet-chuoi-cung-ung">Docker 6.5 — Vulnerability scanning, SBOM and the supply chain</a>: an <strong>image</strong> (a sealed bundle of a slim operating system, a runtime and your code) contains a lot of software you did not write. A scanner reads the package list inside the image and matches it against a vulnerability database. An <strong>SBOM</strong> (Software Bill of Materials) is that very list written to a file.</p></div>
<div class="callout ok"><p>↪ Covered in <a href="/courses/docker/learn?lessonSlug=dk-3-2-tag-digest">Docker 3.2 — Tags move, digests do not</a> and <a href="/courses/github-actions/learn?lessonSlug=ga-15-2-build-anh">GitHub Actions 15.2 — Build the image once</a>: a <strong>tag</strong> (a label such as <code>:1.1.0</code>) can be pointed at another image; a <strong>digest</strong> (the <code>sha256:…</code> hash of exactly that image) cannot change. Building and pushing images in CI is not repeated here.</p></div>
<p>The analogy for the whole lesson: the scanner is someone <em>reading the ingredient label</em> on a food box and comparing it with a recall list. That reader does not decide whether the box is sold. The <strong>shop's rules</strong> decide. And the recall list grows every day, including for boxes already on the shelf.</p>
<table><thead><tr><th>Where this course goes further</th><th>Question to answer</th><th>Taught in</th></tr></thead><tbody>
<tr><td>Policy gate</td><td>Which findings block a release, who may let one through, until when?</td><td>This lesson</td></tr>
<tr><td>Rescanning released images</td><td>Who notices a vulnerability published <em>after</em> shipping?</td><td>This lesson, then <a href="/courses/devsecops/learn?lessonSlug=dso-5-2-trivy-ci">lesson 5.2</a></td></tr>
<tr><td>Trivy in CI in detail</td><td>Database cache, SARIF, filesystem and config scans</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-5-2-trivy-ci">Lesson 5.2</a></td></tr>
<tr><td>Infrastructure config and Dockerfiles</td><td>Ports open to the Internet, running as root</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-5-3-iac">5.3</a>, <a href="/courses/devsecops/learn?lessonSlug=dso-5-4-dockerfile">5.4</a></td></tr>
</tbody></table>
<p>Securing containers <em>at runtime</em> (privileges, Kubernetes, cloud) belongs to another course: you will study it in <a href="/courses/cloud-container-security">Cloud, Container &amp; Kubernetes Security</a>. Here we only handle the part inside the pipeline.</p>

<h3>What is inside an image, and who can fix which layer</h3>
<p>If you do not know which layer a finding lives in, you do not know where to fix it.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Your code</span><span class="lz-v">A package vulnerability scanner usually does not judge this layer. That is SAST (reading source to find bugs), chapter 3.</span></div>
<div class="lz-layer"><span class="lz-k">npm packages (lang-pkgs)</span><span class="lz-v">Fix in <code>package.json</code> / the lockfile, then rebuild.</span></div>
<div class="lz-layer"><span class="lz-k">Runtime</span><span class="lz-v">Node.js, a JRE… Fix by changing the base image tag or digest on the <code>FROM</code> line.</span></div>
<div class="lz-layer"><span class="lz-k">OS packages (os-pkgs)</span><span class="lz-v">Libraries of the base Linux distribution. Usually fixed by rebuilding on a newer base image.</span></div>
</div>
<p>An important consequence: <strong>your code does not change by one line, yet the image may still need a rebuild</strong>. <code>docker build --pull</code> tells Docker to always try pulling a newer copy of referenced images; without it the build machine may reuse an old base it already has. If you pin <code>FROM</code> by digest, you must change the digest to receive the fix. Choosing a base image is covered in <a href="/courses/docker/learn?lessonSlug=dk-6-2-chon-anh-nen">Docker 6.2</a>.</p>

<h3>A report is not a decision</h3>
<p>A <strong>gate</strong> is a step that answers yes or no to "may we continue". A <strong>policy</strong> is the rule set the gate applies. Keep them apart:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · Scan</span><span class="lz-t">The scanner records facts</span><span class="lz-d">Which package, which version, which flaw, is there a fix.</span></div>
<div class="lz-step"><span class="lz-k">2 · Policy</span><span class="lz-t">The team's rules</span><span class="lz-d">What blocks, what only warns, which exceptions are still valid.</span></div>
<div class="lz-step"><span class="lz-k">3 · Gate</span><span class="lz-t">Green, red, or "unknown"</span><span class="lz-d">Not enough evidence counts as not passing.</span></div>
<div class="lz-step"><span class="lz-k">4 · Deploy</span><span class="lz-t">Exactly the judged digest</span><span class="lz-d">Never deploy by tag.</span></div>
</div>
<p>The payoff: swap scanners and the rules stay; change a rule and Git history records who changed what.</p>

<h3>Set up the workbench</h3>
<p>You need Node 22 or newer and the lab from <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">lesson 0.1</a>. No Docker is needed for the runnable part. On Windows, work inside WSL.</p>
<pre><code class="language-bash">mkdir -p img51/chay/dso-5-1-neu-da-hoc-docker img51/tmp
cd img51
npm init -y
npm install js-yaml@4</code></pre>
<p>Save every file below into <code>chay/dso-5-1-neu-da-hoc-docker/</code> and always run commands from <code>img51/</code>. <strong>The scanner here is a simulation</strong>: the <code>demo-…</code> package names and <code>DEMO-2026-…</code> IDs are made up. It keeps one true idea of a real scanner (match a package list against published advisories) and uses the field names of Trivy's JSON report. It skips unpacking image layers, detecting the Linux distribution, each package system's version ordering, and downloading a database. <strong>The policy gate is real code</strong> you can reuse. Program messages are in Vietnamese: <code>ĐỎ</code> = red, <code>XANH</code> = green, <code>LỖI</code> = error, <code>chưa có bản vá</code> = no fix yet, <code>nâng lên</code> = upgrade to.</p>
<p>Three LabFlow images (the lab-booking project), each reduced to a package list. File <code>images.json</code>:</p>
<pre><code class="language-json">{
  "1.0.0": {
    "os": { "demo-libssl": "3.0.1", "demo-zlib": "1.2.0", "demo-tar": "1.34.0" },
    "npm": { "demo-router": "4.1.0", "demo-pdf": "2.1.0" }
  },
  "1.1.0": {
    "os": { "demo-libssl": "3.0.1", "demo-zlib": "1.2.0", "demo-tar": "1.34.0" },
    "npm": { "demo-router": "4.1.0", "demo-pdf": "2.0.0" }
  },
  "1.1.1": {
    "os": { "demo-libssl": "3.0.2", "demo-zlib": "1.2.0", "demo-tar": "1.34.0" },
    "npm": { "demo-router": "4.1.0", "demo-pdf": "2.1.0" }
  }
}</code></pre>
<p>An <strong>advisory</strong> is a bulletin saying "package X below version Y has flaw Z". Note the <code>published</code> field: before that date no machine knows. File <code>advisories.json</code>:</p>
<pre><code class="language-json">[
  { "id": "DEMO-2026-0101", "pkg": "demo-libssl", "fixed": "3.0.2", "severity": "CRITICAL", "status": "fixed", "published": "2026-11-25" },
  { "id": "DEMO-2026-0102", "pkg": "demo-tar", "fixed": "", "severity": "HIGH", "status": "affected", "published": "2026-10-10" },
  { "id": "DEMO-2026-0103", "pkg": "demo-pdf", "fixed": "2.1.0", "severity": "HIGH", "status": "fixed", "published": "2026-11-28" },
  { "id": "DEMO-2026-0104", "pkg": "demo-zlib", "fixed": "", "severity": "CRITICAL", "status": "will_not_fix", "published": "2026-11-20" },
  { "id": "DEMO-2026-0105", "pkg": "demo-router", "fixed": "4.2.0", "severity": "CRITICAL", "status": "fixed", "published": "2026-12-07" }
]</code></pre>
<p>File <code>scan.mjs</code> (the shared simulated scanner):</p>
<pre><code class="language-javascript">// SIMULATED image scanner: match ONE image's package list against advisories published up to the asked date.
// The report uses the same field names as Trivy JSON, so gate.mjs can read both.
import fs from 'node:fs';
import crypto from 'node:crypto';

const here = new URL('.', import.meta.url);
const load = (f) =&gt; JSON.parse(fs.readFileSync(new URL(f, here), 'utf8'));
export const REPO = 'ghcr.io/example/labflow-api';

// Fake digest = SHA-256 of the package list. A real digest hashes the image manifest.
export const digestOf = (inv) =&gt; 'sha256:' + crypto.createHash('sha256').update(JSON.stringify(inv)).digest('hex');

const older = (a, b) =&gt; a.localeCompare(b, 'en', { numeric: true }) &lt; 0; // only correct for x.y.z

export function scan(release, date) {
  const inv = load('images.json')[release];
  if (!inv) throw new Error(&#96;không có danh sách gói của bản &#36;{release}&#96;);
  const known = load('advisories.json').filter((a) =&gt; a.published &lt;= date);
  const result = (cls, pkgs) =&gt; ({
    Target: cls === 'os-pkgs' ? 'demo-os' : 'Node.js',
    Class: cls,
    Vulnerabilities: known
      .filter((a) =&gt; a.pkg in pkgs &amp;&amp; (!a.fixed || older(pkgs[a.pkg], a.fixed)))
      .map((a) =&gt; ({
        VulnerabilityID: a.id, PkgName: a.pkg, InstalledVersion: pkgs[a.pkg],
        FixedVersion: a.fixed, Status: a.status, Severity: a.severity,
      })),
  });
  return {
    SchemaVersion: 2,
    ArtifactName: &#96;&#36;{REPO}:&#36;{release}&#96;,
    Metadata: { OS: { Family: 'demo-os', Name: '12' }, RepoDigests: [&#96;&#36;{REPO}@&#36;{digestOf(inv)}&#96;] },
    Results: [result('os-pkgs', inv.os), result('lang-pkgs', inv.npm)],
  };
}</code></pre>
<p>File <code>01-scan.mjs</code>:</p>
<pre><code class="language-javascript">// Scan one release and write a JSON report: node 01-scan.mjs &lt;release&gt; &lt;date&gt;
import fs from 'node:fs';
import { scan } from './scan.mjs';

const [release, date] = process.argv.slice(2);
const report = scan(release, date);
fs.mkdirSync('tmp/img51', { recursive: true });
const file = &#96;tmp/img51/report-&#36;{release}.json&#96;;
fs.writeFileSync(file, JSON.stringify(report, null, 2));

console.log('MÔ PHỎNG (không phải Trivy thật) — tên trường theo định dạng JSON của Trivy');
console.log(&#96;ảnh    &#36;{report.ArtifactName}&#96;);
console.log(&#96;digest &#36;{report.Metadata.RepoDigests[0].split('@')[1].slice(0, 19)}…&#96;);
console.log(&#96;ngày   &#36;{date}&#96;);
for (const r of report.Results) {
  console.log(&#96;-- &#36;{r.Class} (&#36;{r.Target})&#96;);
  for (const v of r.Vulnerabilities) {
    console.log(&#96;&#36;{v.VulnerabilityID}  &#36;{v.Severity.padEnd(8)}  &#36;{v.PkgName.padEnd(11)}  &#36;{v.InstalledVersion} -&gt; &#36;{(v.FixedVersion || '(chưa có)').padEnd(9)}  &#36;{v.Status}&#96;);
  }
}
console.log(&#96;đã ghi &#36;{file}&#96;);</code></pre>

<h3>Run 1: scan the release candidate</h3>
<pre><code class="language-bash">node chay/dso-5-1-neu-da-hoc-docker/01-scan.mjs 1.1.0 2026-12-01; echo "exit $?"</code></pre>
<div class="out">MÔ PHỎNG (không phải Trivy thật) — tên trường theo định dạng JSON của Trivy
ảnh    ghcr.io/example/labflow-api:1.1.0
digest sha256:b776328bd6f9…
ngày   2026-12-01
-- os-pkgs (demo-os)
DEMO-2026-0101  CRITICAL  demo-libssl  3.0.1 -&gt; 3.0.2      fixed
DEMO-2026-0102  HIGH      demo-tar     1.34.0 -&gt; (chưa có)  affected
DEMO-2026-0104  CRITICAL  demo-zlib    1.2.0 -&gt; (chưa có)  will_not_fix
-- lang-pkgs (Node.js)
DEMO-2026-0103  HIGH      demo-pdf     2.0.0 -&gt; 2.1.0      fixed
đã ghi tmp/img51/report-1.1.0.json
exit 0</div>
<p>Read the columns: ID, severity, package, installed → fixed version, and <strong>status</strong> (state of the fix). <code>fixed</code> means a fix exists. <code>affected</code> means affected with no fix yet. <code>will_not_fix</code> means the vendor decided not to fix it.</p>
<p>Look at the last line: <code>exit 0</code>, despite two CRITICAL (most severe) flaws. Real Trivy behaves the same when you do not set <code>--exit-code</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "a green pipeline means a clean image".</strong> A scan step without an exit code prints a table and succeeds. The log is full of CRITICAL, the check mark is still green, and nobody opens the log of a green step. Avoid it: either set <code>--exit-code 1</code>, or let the scanner write a report and let a separate gate decide. Then deliberately feed it a flawed image so you see the gate turn red at least once.</p></div>

<h3>Run 2: what two popular filter flags hide</h3>
<p><code>--severity</code> keeps only the levels you list. <code>--ignore-unfixed</code> keeps only flaws that have a fix; per the documentation it drops four statuses: <code>affected</code>, <code>will_not_fix</code>, <code>fix_deferred</code>, <code>end_of_life</code>. File <code>02-filters.mjs</code>:</p>
<pre><code class="language-javascript">// One report, four filters: what does each filter hide?
import fs from 'node:fs';

const report = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const all = report.Results.flatMap((r) =&gt; r.Vulnerabilities ?? []);
// Per the Trivy docs, --ignore-unfixed drops these four statuses
const UNFIXED = ['affected', 'will_not_fix', 'fix_deferred', 'end_of_life'];
const filters = {
  'không lọc': () =&gt; true,
  '--severity HIGH,CRITICAL': (v) =&gt; ['HIGH', 'CRITICAL'].includes(v.Severity),
  '--ignore-unfixed': (v) =&gt; !UNFIXED.includes(v.Status),
  '--severity CRITICAL --ignore-unfixed': (v) =&gt; v.Severity === 'CRITICAL' &amp;&amp; !UNFIXED.includes(v.Status),
};
console.log('MÔ PHỎNG hai cờ lọc của Trivy (trivy.dev: Configuration &gt; Filtering)');
for (const [name, keep] of Object.entries(filters)) {
  const ids = all.filter(keep).map((v) =&gt; v.VulnerabilityID.slice(-4));
  console.log(&#96;&#36;{name.padEnd(37)} còn &#36;{ids.length}: &#36;{ids.join(' ')}&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/dso-5-1-neu-da-hoc-docker/02-filters.mjs tmp/img51/report-1.1.0.json; echo "exit $?"</code></pre>
<div class="out">MÔ PHỎNG hai cờ lọc của Trivy (trivy.dev: Configuration &gt; Filtering)
không lọc                             còn 4: 0101 0102 0104 0103
--severity HIGH,CRITICAL              còn 4: 0101 0102 0104 0103
--ignore-unfixed                      còn 2: 0101 0103
--severity CRITICAL --ignore-unfixed  còn 1: 0101
exit 0</div>
<p>With <code>--severity CRITICAL --ignore-unfixed</code>, four items shrink to one. Among the hidden ones is <code>0104</code>: a <strong>CRITICAL</strong> flaw the vendor will never fix. That filter is good for asking "what can I fix today", not for asking "what risk am I carrying". So our gate takes the <em>whole</em> report and classifies it itself.</p>

<h3>The policy gate: four outcomes per finding</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">BLOCK</div><div class="lz-nsub">CRITICAL or HIGH with a fix available; CRITICAL without a fix that nobody has accepted.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">EXEMPT — valid exception</div><div class="lz-nsub">Has a reason, an owner, an approver and an expiry date.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">WARN</div><div class="lz-nsub">HIGH without a fix: continue, but keep it visible.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">INFO — noted</div><div class="lz-nsub">Everything else.</div></div></div>
</div>
<p>These levels are an <em>example</em> for a small team, not a standard. File <code>policy.yml</code>:</p>
<pre><code class="language-yaml"># LabFlow image gate policy. Changing this file changes security law: it needs an approver.
block:
  fixable: [CRITICAL, HIGH]   # a fix exists and we have not upgraded
  unfixed: [CRITICAL]         # no fix: continuing requires a signed exception
warn:
  unfixed: [HIGH]
require_classes: [os-pkgs, lang-pkgs] # a report missing one part does not count as clean
block_end_of_life_os: true
max_exception_days: 30
exceptions:
  - id: DEMO-2026-0104
    pkg: demo-zlib
    reason: LabFlow không giải nén tệp người dùng gửi lên
    owner: cuong
    approved_by: security-champion
    created: 2026-12-01
    expires: 2026-12-15</code></pre>
<p>The gate is split into two files. <code>decide.mjs</code> holds the judging rules and only defines functions, so other demos can <code>import</code> them:</p>
<pre><code class="language-javascript">// The gate's judging rules: only defines functions, runs nothing. The command you type is gate.mjs.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const DAY = 24 * 60 * 60 * 1000;
export const loadPolicy = (file = fileURLToPath(new URL('policy.yml', import.meta.url))) =&gt;
  // JSON_SCHEMA: dates stay strings like "2026-12-15" instead of becoming Date objects
  yaml.load(fs.readFileSync(file, 'utf8'), { schema: yaml.JSON_SCHEMA });

function checkExceptions(policy, today) {
  for (const e of policy.exceptions ?? []) {
    for (const key of ['id', 'pkg', 'reason', 'owner', 'approved_by', 'created', 'expires']) {
      if (!e[key]) throw new Error(&#96;ngoại lệ &#36;{e.id ?? '?'} thiếu trường "&#36;{key}"&#96;);
    }
    const days = (Date.parse(e.expires) - Date.parse(e.created)) / DAY;
    if (!(days &gt;= 0 &amp;&amp; days &lt;= policy.max_exception_days)) {
      throw new Error(&#96;ngoại lệ &#36;{e.id} dài &#36;{days} ngày, trần là &#36;{policy.max_exception_days}&#96;);
    }
    if (e.created &gt; today) throw new Error(&#96;ngoại lệ &#36;{e.id} ghi ngày tạo trong tương lai&#96;);
  }
}

export function decide(report, image, today, policy) {
  checkExceptions(policy, today);
  if (report.SchemaVersion !== 2) throw new Error('không phải báo cáo SchemaVersion 2');
  if (!report.Metadata?.RepoDigests?.includes(image)) throw new Error('báo cáo không phải của ảnh sắp phát hành');
  for (const cls of policy.require_classes) {
    if (!report.Results?.some((r) =&gt; r.Class === cls)) throw new Error(&#96;báo cáo thiếu phần &#36;{cls}&#96;);
  }
  const lines = [];
  if (policy.block_end_of_life_os &amp;&amp; report.Metadata.OS?.EOSL) {
    lines.push({ verdict: 'BLOCK', text: 'hệ điều hành nền đã hết hỗ trợ (EOSL)' });
  }
  for (const v of report.Results.flatMap((r) =&gt; r.Vulnerabilities ?? [])) {
    const fix = v.FixedVersion ? 'fixable' : 'unfixed';
    let verdict = policy.block[fix]?.includes(v.Severity) ? 'BLOCK'
      : policy.warn[fix]?.includes(v.Severity) ? 'WARN' : 'INFO';
    let note = v.FixedVersion ? &#96;nâng lên &#36;{v.FixedVersion}&#96; : 'chưa có bản vá';
    const ex = (policy.exceptions ?? []).find((e) =&gt; e.id === v.VulnerabilityID &amp;&amp; e.pkg === v.PkgName);
    if (ex &amp;&amp; verdict === 'BLOCK') {
      if (today &lt;= ex.expires) { verdict = 'EXEMPT'; note = &#96;ngoại lệ tới &#36;{ex.expires}, chủ: &#36;{ex.owner}&#96;; }
      else note += &#96; · ngoại lệ HẾT HẠN &#36;{ex.expires}&#96;;
    }
    lines.push({ verdict, id: v.VulnerabilityID, pkg: v.PkgName, text: &#96;&#36;{v.VulnerabilityID} &#36;{v.Severity.padEnd(8)} &#36;{v.PkgName}: &#36;{note}&#96; });
  }
  return lines;
}</code></pre>
<p><code>gate.mjs</code> is the command you type. Running it <em>always</em> judges:</p>
<pre><code class="language-javascript">// Policy gate: node gate.mjs &lt;report.json&gt; &lt;repo@sha256:…&gt; [date] [policy.yml]
// Exit codes: 0 = pass · 1 = policy blocks · 2 = NOT ENOUGH EVIDENCE to decide
// No "was I called directly?" condition: whenever this file runs, it ALWAYS judges.
import fs from 'node:fs';
import { decide, loadPolicy } from './decide.mjs';

const [file, image, today = new Date().toISOString().slice(0, 10), policyFile] = process.argv.slice(2);
try {
  const report = JSON.parse(fs.readFileSync(file, 'utf8'));
  const lines = decide(report, image, today, loadPolicy(policyFile));
  for (const l of lines) console.log(&#96;&#36;{l.verdict.padEnd(7)}&#36;{l.text}&#96;);
  const blocked = lines.filter((l) =&gt; l.verdict === 'BLOCK').length;
  console.log(blocked ? &#96;CỔNG: ĐỎ (&#36;{blocked} mục chặn)&#96; : 'CỔNG: XANH');
  process.exitCode = blocked ? 1 : 0;
} catch (e) {
  console.log(&#96;CỔNG: LỖI — &#36;{e.message}&#96;);
  process.exitCode = 2;
}</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Trap — one file as both library and command, guessing "was I called directly?".</strong> A common Node idiom: <code>if (import.meta.url === pathToFileURL(process.argv[1]).href) { … judge … }</code>. Node resolves <code>import.meta.url</code> to the real path, while <code>process.argv[1]</code> may still go through a <strong>symlink</strong> (symbolic link, a "shortcut" to another file or folder; on macOS <code>/tmp</code> and <code>/var</code> are symlinks). The two strings differ, the judging block is skipped, and the process exits <code>0</code> printing nothing: <em>the gate fails open</em>. The first version of this lesson's <code>gate.mjs</code> had exactly this bug. Avoid it: a command file with no condition at all, as above.</p></div>
<p>Try it: call the gate through a symlink with a report that <em>does not exist</em>. The right answer is exit code 2, not silence (<code>khong-co.json</code> means "no such file"):</p>
<pre><code class="language-bash">mkdir -p tmp/img51
ln -sfn "$PWD/chay/dso-5-1-neu-da-hoc-docker" tmp/img51/link
node tmp/img51/link/gate.mjs khong-co.json x; echo "exit $?"</code></pre>
<div class="out">CỔNG: LỖI — ENOENT: no such file or directory, open 'khong-co.json'
exit 2</div>
<p>Three exit codes, and the third is the one people forget:</p>
<table><thead><tr><th>Exit code</th><th>Meaning</th><th>Who acts</th></tr></thead><tbody>
<tr><td>0</td><td>Fully judged, may continue</td><td>Nobody</td></tr>
<tr><td>1</td><td>Fully judged, policy blocks</td><td>The releaser: fix, or request an exception</td></tr>
<tr><td>2</td><td>Not enough evidence to judge</td><td>The pipeline owner: fix the scanner or config</td></tr>
</tbody></table>

<h3>Run 3: red, fix, rescan, green</h3>
<p>The gate demands the exact image address in the form <code>repo@sha256:…</code>. Take it from the report:</p>
<pre><code class="language-bash">REF=$(node -p 'require("./tmp/img51/report-1.1.0.json").Metadata.RepoDigests[0]')
node chay/dso-5-1-neu-da-hoc-docker/gate.mjs tmp/img51/report-1.1.0.json "$REF" 2026-12-01; echo "exit $?"</code></pre>
<div class="out">BLOCK  DEMO-2026-0101 CRITICAL demo-libssl: nâng lên 3.0.2
WARN   DEMO-2026-0102 HIGH     demo-tar: chưa có bản vá
EXEMPT DEMO-2026-0104 CRITICAL demo-zlib: ngoại lệ tới 2026-12-15, chủ: cuong
BLOCK  DEMO-2026-0103 HIGH     demo-pdf: nâng lên 2.1.0
CỔNG: ĐỎ (2 mục chặn)
exit 1</div>
<p>Both blocking items already state the version to move to. Fixing means <em>building a new image</em>: 1.1.1 upgrades <code>demo-libssl</code> and <code>demo-pdf</code>. Nobody can "repair" image 1.1.0; it stays there under its old digest.</p>
<pre><code class="language-bash">node chay/dso-5-1-neu-da-hoc-docker/01-scan.mjs 1.1.1 2026-12-01; echo "exit $?"
REF=$(node -p 'require("./tmp/img51/report-1.1.1.json").Metadata.RepoDigests[0]')
node chay/dso-5-1-neu-da-hoc-docker/gate.mjs tmp/img51/report-1.1.1.json "$REF" 2026-12-01; echo "exit $?"</code></pre>
<div class="out">MÔ PHỎNG (không phải Trivy thật) — tên trường theo định dạng JSON của Trivy
ảnh    ghcr.io/example/labflow-api:1.1.1
digest sha256:1c3b6582d2ac…
ngày   2026-12-01
-- os-pkgs (demo-os)
DEMO-2026-0102  HIGH      demo-tar     1.34.0 -&gt; (chưa có)  affected
DEMO-2026-0104  CRITICAL  demo-zlib    1.2.0 -&gt; (chưa có)  will_not_fix
-- lang-pkgs (Node.js)
đã ghi tmp/img51/report-1.1.1.json
exit 0</div>
<div class="out">WARN   DEMO-2026-0102 HIGH     demo-tar: chưa có bản vá
EXEMPT DEMO-2026-0104 CRITICAL demo-zlib: ngoại lệ tới 2026-12-15, chủ: cuong
CỔNG: XANH
exit 0</div>
<p>Green does <strong>not</strong> mean clean. One <code>WARN</code> and one <code>EXEMPT</code> remain. A green gate only says: "under today's rules, releasing is allowed".</p>

<h3>An exception must die on its own</h3>
<p>An <strong>exception</strong> is the team <em>signing off a risk</em> for one specific flaw for a specific period. Same image 1.1.1, only the date moves to 16 December:</p>
<pre><code class="language-bash">node chay/dso-5-1-neu-da-hoc-docker/gate.mjs tmp/img51/report-1.1.1.json "$REF" 2026-12-16; echo "exit $?"</code></pre>
<div class="out">WARN   DEMO-2026-0102 HIGH     demo-tar: chưa có bản vá
BLOCK  DEMO-2026-0104 CRITICAL demo-zlib: chưa có bản vá · ngoại lệ HẾT HẠN 2026-12-15
CỔNG: ĐỎ (1 mục chặn)
exit 1</div>
<p>Nobody touched anything and the gate turned red again. That is what you want: whoever signed must look again. A fix may exist now, or the reason "we do not decompress user uploads" may no longer be true because the team just added a file upload feature. An exception with no expiry is a vulnerability renamed to "handled".</p>

<h3>The gate must close when it does not know</h3>
<p><strong>Fail closed</strong> means missing data does not pass, like a car park barrier that stays down in a power cut. File <code>04-fail-closed.mjs</code> tries five situations:</p>
<pre><code class="language-javascript">// Five ways a gate gets fooled into green, and how ours answers.
import fs from 'node:fs';
import { decide, loadPolicy } from './decide.mjs';
import { scan } from './scan.mjs';

const good = scan('1.1.1', '2026-12-01');
const image = good.Metadata.RepoDigests[0];
const oldImage = scan('1.1.0', '2026-12-01').Metadata.RepoDigests[0];
const policy = loadPolicy();
const forever = structuredClone(policy);
delete forever.exceptions[0].expires;

const cases = {
  'báo cáo của ảnh khác': () =&gt; decide(good, oldImage, '2026-12-01', policy),
  'báo cáo rỗng, không có Results': () =&gt; decide({ ...good, Results: [] }, image, '2026-12-01', policy),
  'báo cáo mất phần gói npm': () =&gt; decide(
    { ...good, Results: good.Results.filter((r) =&gt; r.Class !== 'lang-pkgs') }, image, '2026-12-01', policy),
  'ngoại lệ không ghi ngày hết hạn': () =&gt; decide(good, image, '2026-12-01', forever),
  'nền đã hết hỗ trợ, 0 CVE mới': () =&gt; decide(
    { ...good, Metadata: { ...good.Metadata, OS: { Family: 'demo-os', Name: '9', EOSL: true } },
      Results: ['os-pkgs', 'lang-pkgs'].map((Class) =&gt; ({ Class, Vulnerabilities: [] })) }, image, '2026-12-01', policy),
};
for (const [name, run] of Object.entries(cases)) {
  try {
    const blocked = run().filter((l) =&gt; l.verdict === 'BLOCK');
    console.log(&#96;&#36;{name.padEnd(32)} -&gt; exit &#36;{blocked.length ? 1 : 0}  &#36;{blocked.map((l) =&gt; l.text).join('; ')}&#96;);
  } catch (e) {
    console.log(&#96;&#36;{name.padEnd(32)} -&gt; exit 2  &#36;{e.message}&#96;);
  }
}</code></pre>
<pre><code class="language-bash">node chay/dso-5-1-neu-da-hoc-docker/04-fail-closed.mjs; echo "exit $?"</code></pre>
<div class="out">báo cáo của ảnh khác             -&gt; exit 2  báo cáo không phải của ảnh sắp phát hành
báo cáo rỗng, không có Results   -&gt; exit 2  báo cáo thiếu phần os-pkgs
báo cáo mất phần gói npm         -&gt; exit 2  báo cáo thiếu phần lang-pkgs
ngoại lệ không ghi ngày hết hạn  -&gt; exit 2  ngoại lệ DEMO-2026-0104 thiếu trường "expires"
nền đã hết hỗ trợ, 0 CVE mới     -&gt; exit 1  hệ điều hành nền đã hết hỗ trợ (EOSL)
exit 0</div>
<ul>
<li><strong>Report for another image:</strong> scan one build, release another. Blocked by comparing digests.</li>
<li><strong>Empty report:</strong> "0 vulnerabilities" because nothing could be read is very different from "0 vulnerabilities" because it was read and is clean.</li>
<li><strong>npm part missing:</strong> the scanner still reads OS packages but recognises no npm package. LabFlow is a Node application, so <code>require_classes</code> demands both <code>os-pkgs</code> and <code>lang-pkgs</code>. Demanding only <code>os-pkgs</code> would let this truncated report go GREEN. For an image with no OS packages (for example built from <code>scratch</code>) or no language packages at all, change this list on purpose.</li>
<li><strong>EOSL</strong> (End Of Service Life): the base distribution no longer receives fixes. The finding list may be short because <em>nobody publishes fixes any more</em>. Trivy has an <code>--exit-on-eol</code> flag for this and writes <code>Metadata.OS.EOSL</code> in its JSON.</li>
</ul>
<div class="callout warn"><p><strong>Remaining gap:</strong> <code>require_classes</code> only checks that a <code>lang-pkgs</code> part is <em>present</em>, not that it is complete. Node base images usually ship <code>npm</code> with its own <code>node_modules</code>, so this part may exist even when <em>your application's</em> packages were missed. To be stricter: list packages in the report and require a few that must be there (for example your web framework). The gate in this lesson does not do that.</p></div>
<p>One gap this gate does not close yet: severity <code>UNKNOWN</code> (not rated) falls into <code>INFO</code>. Your team may want it raised to <code>WARN</code>. Severity also differs between sources: per the documentation, Trivy prefers the distribution vendor's severity over that of NVD (the US vulnerability database). Deeper prioritisation is in <a href="/courses/devsecops/learn?lessonSlug=dso-4-3-uu-tien">lesson 4.3</a>.</p>

<h3>Rescanning: the image does not change, the world does</h3>
<p>The release gate runs once. Vulnerabilities are published every day. Log4Shell (CVE-2021-44228, disclosed December 2021; a CVE is the public ID of one vulnerability) allowed remote code execution in the Log4j 2 library: Java images that had passed every earlier check suddenly had a hole although nobody touched them.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">At release</span><span class="lz-t">Record it</span><span class="lz-d">Digest, SBOM and scan report of that exact build.</span></div>
<div class="lz-step"><span class="lz-k">Every day</span><span class="lz-t">Rescan the record</span><span class="lz-d">The running release and the rollback candidate.</span></div>
<div class="lz-step"><span class="lz-k">New flaw</span><span class="lz-t">Open one ticket</span><span class="lz-d">With an owner and a deadline, not repeated every morning.</span></div>
<div class="lz-step"><span class="lz-k">Fix</span><span class="lz-t">Build a new release</span><span class="lz-d">Pass the gate, deploy, update the record.</span></div>
</div>
<p>What should be scanned? <em>Not</em> today's <code>main</code> branch, which may have drifted far from what is running. Scan the released digest. The <strong>rollback</strong> candidate (the previous version you can go back to) belongs on the list too. File <code>releases.json</code>:</p>
<pre><code class="language-json">[
  { "release": "1.0.0", "state": "rollback" },
  { "release": "1.1.1", "state": "running" }
]</code></pre>
<p>File <code>03-rescan.mjs</code>:</p>
<pre><code class="language-javascript">// Rescan RELEASED builds that can still run: node 03-rescan.mjs &lt;date&gt;
import fs from 'node:fs';
import { scan, digestOf, REPO } from './scan.mjs';
import { decide, loadPolicy } from './decide.mjs';

const here = new URL('.', import.meta.url);
const load = (f) =&gt; JSON.parse(fs.readFileSync(new URL(f, here), 'utf8'));
const date = process.argv[2];
const seenFile = 'tmp/img51/seen.json';           // what earlier runs already reported
const seen = new Set(fs.existsSync(seenFile) ? JSON.parse(fs.readFileSync(seenFile, 'utf8')) : []);
let code = 0;

console.log(&#96;MÔ PHỎNG quét lại — ngày &#36;{date}&#96;);
for (const { release, state } of load('releases.json')) {
  const image = &#96;&#36;{REPO}@&#36;{digestOf(load('images.json')[release])}&#96;;
  const bad = decide(scan(release, date), image, date, loadPolicy()).filter((l) =&gt; l.verdict === 'BLOCK');
  const fresh = bad.filter((l) =&gt; !seen.has(&#96;&#36;{release} &#36;{l.id} &#36;{l.pkg}&#96;));
  console.log(&#96;&#36;{release} (&#36;{state}): &#36;{bad.length} mục chặn, &#36;{fresh.length} mục MỚI&#96;);
  for (const l of fresh) {
    console.log(&#96;   mở việc: &#36;{l.text}&#96;);
    seen.add(&#96;&#36;{release} &#36;{l.id} &#36;{l.pkg}&#96;);
  }
  if (bad.length &amp;&amp; state === 'running') code = 1;
  if (bad.length &amp;&amp; state === 'rollback') console.log(&#96;   cảnh báo: đừng quay lui về &#36;{release} khi chưa xử lý&#96;);
}
fs.mkdirSync('tmp/img51', { recursive: true });
fs.writeFileSync(seenFile, JSON.stringify([...seen]));
process.exitCode = code;</code></pre>
<h3>Run 4: three days in a row</h3>
<pre><code class="language-bash">rm -f tmp/img51/seen.json
node chay/dso-5-1-neu-da-hoc-docker/03-rescan.mjs 2026-12-02; echo "exit $?"</code></pre>
<div class="out">MÔ PHỎNG quét lại — ngày 2026-12-02
1.0.0 (rollback): 1 mục chặn, 1 mục MỚI
   mở việc: DEMO-2026-0101 CRITICAL demo-libssl: nâng lên 3.0.2
   cảnh báo: đừng quay lui về 1.0.0 khi chưa xử lý
1.1.1 (running): 0 mục chặn, 0 mục MỚI
exit 0</div>
<p>The running release is fine. But the 1.0.0 fallback already has a CRITICAL flaw. If 1.1.1 breaks tonight and you roll back by reflex, you bring that hole back.</p>
<pre><code class="language-bash">node chay/dso-5-1-neu-da-hoc-docker/03-rescan.mjs 2026-12-08; echo "exit $?"</code></pre>
<div class="out">MÔ PHỎNG quét lại — ngày 2026-12-08
1.0.0 (rollback): 2 mục chặn, 1 mục MỚI
   mở việc: DEMO-2026-0105 CRITICAL demo-router: nâng lên 4.2.0
   cảnh báo: đừng quay lui về 1.0.0 khi chưa xử lý
1.1.1 (running): 1 mục chặn, 1 mục MỚI
   mở việc: DEMO-2026-0105 CRITICAL demo-router: nâng lên 4.2.0
exit 1</div>
<p>Advisory <code>0105</code> is dated 7 December. The running release passed the gate on 1 December and is red today, although not one byte changed.</p>
<pre><code class="language-bash">node chay/dso-5-1-neu-da-hoc-docker/03-rescan.mjs 2026-12-09; echo "exit $?"</code></pre>
<div class="out">MÔ PHỎNG quét lại — ngày 2026-12-09
1.0.0 (rollback): 2 mục chặn, 0 mục MỚI
   cảnh báo: đừng quay lui về 1.0.0 khi chưa xử lý
1.1.1 (running): 1 mục chặn, 0 mục MỚI
exit 1</div>
<p>The next day no duplicate ticket is opened, but the exit code is still 1 because the running release is not fixed. "Already reported" is not "already handled".</p>

<h3>For real, with Trivy</h3>
<p>This swaps the simulated scanner for Trivy. The flags were checked against the <code>trivy image</code> command reference.</p>
<pre><code class="language-bash"># Write every finding to JSON and let gate.mjs decide
trivy image --scanners vuln --format json --output report.json "$REF"

# Or let Trivy block by itself: simpler, less flexible
trivy image --severity CRITICAL --ignore-unfixed --exit-code 1 --exit-on-eol 1 "$REF"

# Keep the bill of materials of that exact release
trivy image --format cyclonedx --output sbom.cdx.json "$REF"

# Weeks later: rescan from the SBOM, without pulling the image
trivy sbom sbom.cdx.json</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Trivy, and this lesson does not use Docker) — on your machine you should see:</strong> set <code>REF</code> to an image <em>of your own</em> already pushed to a registry. The first command writes <code>report.json</code>; open it with <code>jq .Metadata report.json</code> to make sure <code>RepoDigests</code> contains <code>$REF</code>, then type <code>jq '[.Results[].Class]' report.json</code>: a Node image must show both <code>os-pkgs</code> and <code>lang-pkgs</code>, and the gate returns code 2 if one is missing. Then run <code>gate.mjs</code> on that file. The first run needs the network to download the vulnerability database. Done when: you see the gate read a real report and print a <code>CỔNG: …</code> verdict line with the matching exit code.</p></div>
<p>Trivy also has its own place for exceptions. The <code>.trivyignore</code> file (one ID per line, optionally with <code>exp:2026-12-15</code>) is loaded automatically. The YAML form <code>.trivyignore.yaml</code> adds <code>purls</code> (standard package addresses) and <code>statement</code> (the reason); the documentation marks it <em>experimental</em> and you must point to it with <code>--ignorefile</code>. Example file <code>trivyignore.yaml</code>:</p>
<pre><code class="language-yaml">vulnerabilities:
  - id: DEMO-2026-0104
    purls:
      - pkg:deb/debian/demo-zlib
    expired_at: 2026-12-15
    statement: LabFlow không giải nén tệp người dùng gửi lên (chủ cuong, đã duyệt)</code></pre>
<pre><code class="language-bash">trivy image --ignorefile chay/dso-5-1-neu-da-hoc-docker/trivyignore.yaml --show-suppressed "$REF"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Trivy) — on your machine you should see:</strong> the <code>DEMO-…</code> IDs are made up, so replace them with an ID from your own image's report and correct <code>purls</code> for that package. <code>--show-suppressed</code> (also experimental) shows what was hidden. Done when: the item leaves the main table, appears in the suppressed section, and comes back once you set <code>expired_at</code> to a past date.</p></div>
<p>Pick <strong>one</strong> home for exceptions. If Trivy already hid an item, <code>gate.mjs</code> never sees it and cannot demand an approver or an expiry.</p>

<h3>Putting it on GitHub Actions</h3>
<p>Copy <code>gate.mjs</code>, <code>decide.mjs</code> and <code>policy.yml</code> into a <code>security/</code> folder in your repository. Add <code>security/released.json</code>, each entry having <code>release</code>, <code>state</code> and <code>ref</code> (like <code>ghcr.io/…@sha256:…</code>); in this example you write that file yourself after each deploy. File <code>image-gate.yml</code> goes into the repository's <code>.github/workflows/</code>; to run the check below, also save a copy in the lesson folder:</p>
<pre><code class="language-yaml">name: image-gate

on:
  push:
    tags: ['v*']
  schedule:
    - cron: '17 2 * * *' # every day, 02:17 UTC

permissions: {}

jobs:
  release:
    if: github.event_name == 'push'
    runs-on: ubuntu-24.04
    timeout-minutes: 20
    permissions:
      contents: read
      packages: write
    env:
      IMAGE: ghcr.io/&#36;{{ github.repository }}
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - name: Không cho tệp bỏ qua lén
        run: test ! -e .trivyignore &amp;&amp; test ! -e .trivyignore.yaml &amp;&amp; test ! -e trivy.yaml
      - name: Dựng, đẩy lên, lấy digest
        id: build
        env:
          TOKEN: &#36;{{ github.token }}
        run: |
          echo "$TOKEN" | docker login ghcr.io -u "$GITHUB_ACTOR" --password-stdin
          tag="&#36;{IMAGE,,}:$GITHUB_REF_NAME"
          docker build --pull -t "$tag" .
          docker push "$tag"
          echo "ref=$(docker image inspect --format '{{index .RepoDigests 0}}' "$tag")" &gt;&gt; "$GITHUB_OUTPUT"
      - name: Quét (chỉ ghi báo cáo)
        uses: aquasecurity/trivy-action@ed142fd0673e97e23eac54620cfb913e5ce36c25 # v0.36.0
        with:
          version: v0.70.0
          image-ref: &#36;{{ steps.build.outputs.ref }}
          scanners: vuln
          format: json
          output: report.json
      - name: Ghi SBOM CycloneDX của đúng digest
        uses: aquasecurity/trivy-action@ed142fd0673e97e23eac54620cfb913e5ce36c25 # v0.36.0
        with:
          version: v0.70.0
          image-ref: &#36;{{ steps.build.outputs.ref }}
          format: cyclonedx
          output: sbom.cdx.json
      - name: Cổng quyết định
        env:
          REF: &#36;{{ steps.build.outputs.ref }}
        run: |
          npm install --prefix security --no-save --ignore-scripts js-yaml@4.2.0
          node security/gate.mjs report.json "$REF"
          # the line below is reached only when the gate exits 0
          echo "$REF" &gt;&gt; "$GITHUB_STEP_SUMMARY"
      - name: Lưu báo cáo và SBOM (kể cả khi cổng đỏ)
        if: &#36;{{ !cancelled() &amp;&amp; steps.build.outcome == 'success' }}
        uses: actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9 # v7.0.2
        with:
          name: image-record-&#36;{{ github.ref_name }}
          path: |
            report.json
            sbom.cdx.json
          if-no-files-found: error
          retention-days: 90

  list:
    if: github.event_name == 'schedule'
    runs-on: ubuntu-24.04
    permissions:
      contents: read
    outputs:
      refs: &#36;{{ steps.read.outputs.refs }}
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - id: read
        run: echo "refs=$(jq -c '[.[] | select(.state != "retired") | .ref]' security/released.json)" &gt;&gt; "$GITHUB_OUTPUT"

  rescan:
    needs: list
    runs-on: ubuntu-24.04
    timeout-minutes: 20
    permissions:
      contents: read
      packages: read
    strategy:
      fail-fast: false
      matrix:
        ref: &#36;{{ fromJSON(needs.list.outputs.refs) }}
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - name: Không cho tệp bỏ qua lén
        run: test ! -e .trivyignore &amp;&amp; test ! -e .trivyignore.yaml &amp;&amp; test ! -e trivy.yaml
      - name: Đăng nhập GHCR
        env:
          TOKEN: &#36;{{ github.token }}
        run: echo "$TOKEN" | docker login ghcr.io -u "$GITHUB_ACTOR" --password-stdin
      - uses: aquasecurity/trivy-action@ed142fd0673e97e23eac54620cfb913e5ce36c25 # v0.36.0
        with:
          version: v0.70.0
          image-ref: &#36;{{ matrix.ref }}
          scanners: vuln
          format: json
          output: report.json
      - name: Cổng chấm lại theo chính sách hôm nay
        env:
          REF: &#36;{{ matrix.ref }}
        run: |
          npm install --prefix security --no-save --ignore-scripts js-yaml@4.2.0
          node security/gate.mjs report.json "$REF"</code></pre>
<p>Read three things. The scan action is <strong>pinned by SHA</strong> (the 40-character commit ID) and the Trivy version is pinned too. The reason is concrete: advisory GHSA-69fq-xp46-6x23 (CVE-2026-33634) says that in March 2026 many tags of <code>trivy-action</code> itself were pointed at credential-stealing code, and a malicious Trivy <code>0.69.4</code> was released; the story is told in <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">lesson 0.1</a>. Second, <code>permissions: {}</code> and then each job asks for only what it needs. Third, pushing to the registry happens <em>before</em> the gate: <strong>pushing is not releasing</strong>. The deploy step may only accept a digest from a green run.</p>
<p>The <code>release</code> job also does the "record it" part at release time:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">SBOM</span><span class="lz-t">sbom.cdx.json</span><span class="lz-d">CycloneDX bill of materials of that exact digest, written before the gate judges.</span></div>
<div class="lz-step"><span class="lz-k">Artifact</span><span class="lz-t">Report + SBOM</span><span class="lz-d">An artifact is a file GitHub keeps with the run. Saved even when the gate is red, so you can see why.</span></div>
<div class="lz-step"><span class="lz-k">Digest</span><span class="lz-t">Summary page</span><span class="lz-d">Written only when the gate is green. After deploying, copy this line into <code>ref</code> in <code>released.json</code>.</span></div>
</div>
<p>Artifacts are <strong>deleted automatically</strong> when retention ends (the workflow sets 90 days; a repository or organisation may cap it lower). A release often lives longer, so download them to long-term storage, for example <code>gh run download &lt;run-id&gt;</code>, and file them by digest.</p>
<p>This workflow only turns <em>red</em> on a blocking item. It does not open an issue and does not remember what it already reported, unlike the simulation. Those two pieces are yours to wire up (<a href="/courses/devsecops/learn?lessonSlug=dso-10-1-quy-trinh">lesson 10.1</a>).</p>
<p>Check this lesson's config files with real tools. File <code>05-check-config.mjs</code> (also save <code>release-image.sh</code> from the cuongthai.com section before running it):</p>
<pre><code class="language-javascript">// Check the config files printed in this lesson with REAL tools on the authoring machine.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import yaml from 'js-yaml';

const dir = 'chay/dso-5-1-neu-da-hoc-docker';
for (const f of ['policy.yml', 'image-gate.yml', 'trivyignore.yaml']) {
  console.log(&#96;js-yaml &#36;{f.padEnd(17)} khoá cấp cao: &#36;{Object.keys(yaml.load(fs.readFileSync(&#96;&#36;{dir}/&#36;{f}&#96;, 'utf8'))).join(', ')}&#96;);
}
for (const [cmd, args] of [['actionlint', ['-no-color', &#96;&#36;{dir}/image-gate.yml&#96;]], ['shellcheck', [&#96;&#36;{dir}/release-image.sh&#96;]]]) {
  const r = spawnSync(cmd, args, { encoding: 'utf8' });
  if (r.error) throw r.error;
  const out = (r.stdout + r.stderr).trim();
  if (out) console.log(out);
  console.log(&#96;&#36;{cmd} &#36;{args.at(-1).split('/').pop()}: exit &#36;{r.status}&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/dso-5-1-neu-da-hoc-docker/05-check-config.mjs; echo "exit $?"</code></pre>
<div class="out">js-yaml policy.yml        khoá cấp cao: block, warn, require_classes, block_end_of_life_os, max_exception_days, exceptions
js-yaml image-gate.yml    khoá cấp cao: name, on, permissions, jobs
js-yaml trivyignore.yaml  khoá cấp cao: vulnerabilities
actionlint image-gate.yml: exit 0
shellcheck release-image.sh: exit 0
exit 0</div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no GitHub runner, Docker or Trivy) — on your machine you should see:</strong> <code>actionlint</code> only proves the workflow is well formed, not that it works. In your repository, pushing a tag <code>v0.1.0</code> runs the <code>release</code> job while <code>list</code> and <code>rescan</code> are skipped; at the scheduled time it is the other way round. The schedule runs on the default branch and may be delayed. Done when: an old base image with known flaws turns the job red at the gate step, and a <code>released.json</code> with one entry produces exactly one matrix job. A green release run has an artifact <code>image-record-v0.1.0</code> holding <code>report.json</code> and <code>sbom.cdx.json</code>, and its summary page shows exactly one <code>…@sha256:…</code> line.</p></div>

<h3>Think like the attacker: fool the gate instead of breaking the image</h3>
<table><thead><tr><th>Move</th><th>What happens</th><th>Defence</th></tr></thead><tbody>
<tr><td>Add a line to <code>.trivyignore</code>, or add a <code>trivy.yaml</code> file, in the same PR that brings the flaw</td><td>The scanner loads it automatically: the finding vanishes, or the filter changes (for example only <code>CRITICAL</code> remains)</td><td>Forbid both <code>.trivyignore</code> and <code>trivy.yaml</code> (the workflow above and <code>release-image.sh</code> below, which also forbid <code>.trivyignore.yaml</code>); require review of <code>security/</code></td></tr>
<tr><td>Edit <code>policy.yml</code> to an empty <code>block</code></td><td>The gate is green forever</td><td>A designated approver for every policy and workflow change</td></tr>
<tr><td>Move the tag after the scan</td><td>One image scanned, another one running</td><td>Deploy by digest; signing and verification in <a href="/courses/devsecops/learn?lessonSlug=dso-7-3-cosign">lesson 7.3</a></td></tr>
<tr><td>Poison the scanner itself</td><td>The tool runs next to CI secrets</td><td>Pin SHA and version; give the scan job the fewest rights</td></tr>
</tbody></table>
<p><code>--ignorefile ""</code> is <strong>not</strong> a substitute for forbidding the files: it only turns off the ignore file, while <code>trivy.yaml</code> (the default of the <code>--config</code> flag) is a separate configuration file that can set <code>severity</code> and <code>ignore-unfixed</code>.</p>
<p><strong>What if</strong> your lead says "we must ship tonight and the gate is red"? Do not switch the gate off. Write a short exception, state the reason, have someone with authority approve it. A disabled gate is rarely re-enabled; an expiring exception asks again by itself.</p>

<h3>How companies do it</h3>
<ul>
<li>In your first OJT week the typical case is a red scan job on a PR that never touched the Dockerfile. Your job: find the layer, check whether a fix exists and whether the newest base image includes it, then tell the right person. Do not add an exception on your own.</li>
<li>The gate blocks only a narrow set (usually severe flaws with a fix); the rest are warnings with an owner. A <strong>security champion</strong> (a developer who is the team's security contact) reviews exceptions regularly.</li>
<li>The <strong>patch SLA</strong> (committed deadline per severity) is set by the company or the client. Outsourcing projects may have to follow the client's checklist: ask before inventing numbers.</li>
<li>Each release keeps its digest, SBOM and scan report. When a client asks "is the running version affected by this CVE", the team answers from files, not memory. The same files serve as compliance evidence (chapter 9).</li>
<li>On Jenkins, GitLab CI or Azure Pipelines the idea is identical: one step writes the report, one step judges and returns an exit code.</li>
</ul>

<h3>cuongthai.com today, and when you do not need this yet</h3>
<p>cuongthai.com builds images on a home machine, pushes them to a registry, and the VPS only pulls and swaps; GitHub Actions only runs lint and typecheck. So the place for a gate is not CI but the <em>deploy script</em>. Two real lessons already exist: on 2 July 2026 production was running an old, half-built image (a route was missing and returned 404), and on 23 September 2026 the deploy script pushed whatever <code>HEAD</code> was at push time instead of the deployed commit. Both say the same thing: <strong>fix the identifier at the start and check that what runs really is that</strong>. A sketch for the build-at-home style (not the site's actual script), file <code>release-image.sh</code>. Run it from the repository root, where <code>security/</code> lives (<code>gate.mjs</code>, <code>decide.mjs</code>, <code>policy.yml</code>); the script stops with code 2 if the current directory holds an ignore file or <code>trivy.yaml</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Build at home: pushing to a registry is NOT releasing yet. Only a digest that passed the gate gets deployed.
set -euo pipefail

repo=&#36;{1:?cách dùng: release-image.sh &lt;repo-ảnh&gt; &lt;thư-mục-mã&gt;}
src=&#36;{2:?thiếu thư mục mã}
# Files that can change scan results: stop if one is in the CURRENT directory
for f in .trivyignore .trivyignore.yaml trivy.yaml; do
  [ ! -e "$f" ] || { echo "không cho phép tệp $f" &gt;&amp;2; exit 2; }
done
[ -z "$(git -C "$src" status --porcelain)" ] || { echo "còn thay đổi chưa commit" &gt;&amp;2; exit 2; }
sha=$(git -C "$src" rev-parse --short=12 HEAD)   # fix the commit at the very start
tag="$repo:$sha"

docker build --pull -t "$tag" "$src"
docker push "$tag"
ref=$(docker image inspect --format '{{index .RepoDigests 0}}' "$tag")

trivy image --ignorefile "" --scanners vuln --format json --output report.json "$ref"
trivy image --format cyclonedx --output "sbom-$sha.cdx.json" "$ref"
node security/gate.mjs report.json "$ref"        # a non-zero code makes set -e stop here

printf '%s&#92;n' "$ref" &gt; approved.ref              # the deploy step reads only this file</code></pre>
<p>To find which digest a running container corresponds to, on the server type:</p>
<pre><code class="language-bash">id=$(docker inspect --format '{{.Image}}' labflow-api)
docker image inspect --format '{{json .RepoDigests}}' "$id"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine does not use Docker and has no Trivy) — on your machine you should see:</strong> replace <code>labflow-api</code> with your container's name. The second command prints an array of <code>repo@sha256:…</code> addresses; for an image only built locally, never pushed or pulled, the array may be empty. Done when: the printed digest equals the line in <code>approved.ref</code>.</p></div>
<p><strong>When you do not need it yet:</strong> one person, one VPS, one image needs no release ledger or finding aggregator. Enough is: a gate in the deploy script, a saved <code>approved.ref</code>, and a weekly schedule that rescans that digest. Step up when you have many services, several people deploying, or a client asking for evidence.</p>

<h3>What interviewers ask</h3>
<p><strong>1 (intern/fresher). "The image was clean at build time. Why rescan?"</strong> Sample answer: a scan result depends on the vulnerability data on the day of the scan; a newly published advisory makes an old image vulnerable without changing a byte. <em>Follow-up:</em> "Rescan what?" — the running digest and the rollback candidate. <em>Common mistake:</em> "rescanning the main branch is enough".</p>
<p><strong>2 (fresher). "How do you set an image gate so the team does not switch it off?"</strong> Block narrowly (severe and fixable), warn on the rest; exceptions with reason, owner, approver and expiry. <em>Follow-up:</em> "Why not block everything HIGH and above?" — developers cannot act on unfixed flaws, so the gate stays red and gets disabled. <em>Common mistake:</em> saying "use Trivy" without stating any rule.</p>
<p><strong>3 (1–2 years). "What is the risk of <code>--ignore-unfixed</code>?"</strong> It also hides CRITICAL flaws that are not fixed yet or never will be. <em>Follow-up:</em> "Then how do you handle them?" — track them separately, assess exploitability, change the base image or remove the package, accept the risk with an expiry. <em>Common mistake:</em> treating "no fix" as "no problem".</p>
<p><strong>4 (3+ years). "A client reports a new CVE. Within an hour, how do you know which services are hit?"</strong> Query the SBOMs stored by digest, match them with the list of running digests, then assess reachability and plan the fix. <em>Follow-up:</em> "And without SBOMs?" — pull and scan every image, slow and likely to miss versions nobody remembers. <em>Common mistake:</em> searching <code>package.json</code> on <code>main</code>, missing OS packages and old running versions.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Redo runs 1 and 3. Write down both digests and say why they differ.</li>
<li>In <code>policy.yml</code>, change <code>expires</code> to <code>2027-03-01</code> and run the gate for <code>2026-12-01</code>. Read the exit code, explain it, then restore the file.</li>
<li>Add to <code>advisories.json</code> an advisory <code>DEMO-2026-0106</code> for <code>demo-tar</code> with <code>severity</code> <code>CRITICAL</code>, empty <code>fixed</code>, <code>published</code> <code>2026-12-09</code>. Run <code>03-rescan.mjs 2026-12-09</code>.</li>
<li>Add to <code>images.json</code> a release <code>1.1.2</code>, copied from <code>1.1.1</code> with <code>demo-router</code> upgraded to <code>4.2.0</code>, change the <code>running</code> release in <code>releases.json</code>, rescan.</li>
</ol><p><strong>Done when:</strong> step 2 prints <code>CỔNG: LỖI</code> and <code>exit 2</code>; step 3 opens a ticket for <code>DEMO-2026-0106</code> on both releases; after step 4 the <code>running</code> release is blocked only by <code>0106</code>, and <code>0105</code> is gone.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Digest</span><span class="v">The unchanging identifier of exactly one image.</span></div>
<div class="kv"><span class="k">Gate</span><span class="v">A step that answers "may we continue" with an exit code.</span></div>
<div class="kv"><span class="k">Policy</span><span class="v">The versioned rule set the gate applies.</span></div>
<div class="kv"><span class="k">Exception</span><span class="v">An accepted risk with reason, approver and expiry date.</span></div>
<div class="kv"><span class="k">Fail closed</span><span class="v">Without enough data, nothing passes.</span></div>
<div class="kv"><span class="k">EOSL</span><span class="v">An operating system release that no longer gets fixes.</span></div>
<div class="kv"><span class="k">Rescan</span><span class="v">Judging a released build again with today's data.</span></div>
<div class="kv"><span class="k">SBOM</span><span class="v">The package list of one build, to query when a new CVE appears.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>The scanner records facts, the policy decides, the gate returns exit code 0, 1 or 2.</li>
<li>Without an exit code, a scan full of CRITICAL still goes green.</li>
<li><code>--ignore-unfixed</code> also hides severe flaws that have no fix.</li>
<li>Judge and deploy the same digest; a missing or wrong report closes the gate.</li>
<li>Every exception needs an owner, an approver and an expiry date.</li>
<li>Rescan every running and rollback release, because new advisories arrive after shipping.</li>
</ul>
<a class="link-card" href="https://trivy.dev/docs/latest/guide/configuration/filtering/" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">Trivy — Filtering</span><span class="lc-sub">--severity, --ignore-unfixed, .trivyignore and expiring exceptions.</span></span>
</a>
<a class="link-card" href="https://trivy.dev/docs/latest/guide/references/configuration/cli/trivy_image/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Trivy — trivy image reference</span><span class="lc-sub">Every image-scan flag, including --exit-code and --exit-on-eol.</span></span>
</a>
<a class="link-card" href="https://trivy.dev/docs/latest/guide/target/sbom/" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">Trivy — SBOM scanning</span><span class="lc-sub">Rescan from CycloneDX or SPDX without the image.</span></span>
</a>
<a class="link-card" href="https://github.com/aquasecurity/trivy-action" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">aquasecurity/trivy-action</span><span class="lc-sub">Inputs of the action used in the workflow.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-69fq-xp46-6x23" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">GHSA-69fq-xp46-6x23</span><span class="lc-sub">The March 2026 Trivy compromise: affected versions and remediation.</span></span>
</a>
<a class="link-card" href="https://docs.docker.com/reference/cli/docker/buildx/build/" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">docker buildx build</span><span class="lc-sub">What --pull and --no-cache mean.</span></span>
</a>
<a class="link-card" href="https://logging.apache.org/log4j/2.x/security.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Apache Log4j security</span><span class="lc-sub">The official page on CVE-2021-44228.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.1 · Container và IaC trong đường ống</span>
<h2>Một lượt quét ảnh chỉ đúng cho một ảnh vào một ngày, nên bạn cần cổng chính sách trước khi phát hành và quét lại sau đó</h2>
<p class="lead">Bạn đã biết quét một ảnh Docker và đọc danh sách lỗ hổng. Bài này trả lời hai câu hỏi tiếp theo: báo cáo đó thì <em>ai quyết định</em> cho phát hành hay không, và ảnh đã phát hành tuần trước hôm nay còn sạch không? Học xong bạn dựng được một cổng đọc báo cáo JSON, có ngoại lệ có hạn, và một lượt quét lại cho các bản còn đang sống.</p>

<h3>Phần bạn đã học: nhắc trong hai phút</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/docker/learn?lessonSlug=dk-6-5-quet-chuoi-cung-ung">Docker 6.5 — Quét lỗ hổng, SBOM và chuỗi cung ứng</a>: <strong>image</strong> (ảnh, gói đóng sẵn gồm hệ điều hành rút gọn, môi trường chạy và mã của bạn) chứa nhiều phần mềm bạn không tự viết. Máy quét đọc danh sách gói trong ảnh rồi đối chiếu với cơ sở dữ liệu lỗ hổng. <strong>SBOM</strong> (Software Bill of Materials, bảng kê thành phần phần mềm) là chính danh sách đó ghi ra tệp.</p></div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/docker/learn?lessonSlug=dk-3-2-tag-digest">Docker 3.2 — Tag thì di chuyển, digest thì không</a> và <a href="/courses/github-actions/learn?lessonSlug=ga-15-2-build-anh">GitHub Actions 15.2 — Dựng ảnh một lần</a>: <strong>tag</strong> (nhãn, ví dụ <code>:1.1.0</code>) có thể trỏ sang ảnh khác; <strong>digest</strong> (mã băm <code>sha256:…</code> của đúng ảnh đó) thì không đổi. Việc dựng và đẩy ảnh trong CI cũng không giảng lại ở đây.</p></div>
<p>Liên tưởng cho cả bài: máy quét là người <em>đọc bảng thành phần</em> trên hộp thực phẩm và so với danh sách thu hồi. Người đọc không quyết định bán hay không bán. Quyết định đó là <strong>nội quy cửa hàng</strong>. Và danh sách thu hồi mỗi ngày một dài thêm, kể cả với hộp đã nằm trên kệ.</p>
<table><thead><tr><th>Khoá này đi tiếp</th><th>Câu hỏi phải trả lời</th><th>Học ở</th></tr></thead><tbody>
<tr><td>Cổng chặn theo chính sách</td><td>Phát hiện nào chặn phát hành, ai được cho qua, tới ngày nào?</td><td>Bài này</td></tr>
<tr><td>Quét lại ảnh đã phát hành</td><td>Lỗ hổng công bố <em>sau</em> khi giao hàng thì ai biết?</td><td>Bài này, rồi <a href="/courses/devsecops/learn?lessonSlug=dso-5-2-trivy-ci">bài 5.2</a></td></tr>
<tr><td>Trivy chi tiết trong CI</td><td>Cache cơ sở dữ liệu, SARIF, quét tệp và cấu hình</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-5-2-trivy-ci">Bài 5.2</a></td></tr>
<tr><td>Cấu hình hạ tầng và Dockerfile</td><td>Cổng mở ra Internet, chạy bằng root</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-5-3-iac">5.3</a>, <a href="/courses/devsecops/learn?lessonSlug=dso-5-4-dockerfile">5.4</a></td></tr>
</tbody></table>
<p>Bảo mật container <em>lúc đang chạy</em> (quyền, Kubernetes, cloud) thuộc khoá khác: sẽ học kỹ ở <a href="/courses/cloud-container-security">Cloud, Container &amp; Kubernetes Security</a>. Ở đây chỉ làm phần nằm trong đường ống.</p>

<h3>Trong ảnh có gì, và ai sửa được tầng nào</h3>
<p>Đọc một báo cáo mà không biết lỗ nằm ở tầng nào thì không biết sửa ở đâu.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Mã của bạn</span><span class="lz-v">Máy quét lỗ hổng gói thường không phán xét tầng này. Đó là việc của SAST (đọc mã tìm lỗi) ở chương 3.</span></div>
<div class="lz-layer"><span class="lz-k">Gói npm (lang-pkgs)</span><span class="lz-v">Sửa ở <code>package.json</code> / lockfile (tệp khoá phiên bản), dựng lại.</span></div>
<div class="lz-layer"><span class="lz-k">Môi trường chạy</span><span class="lz-v">Node.js, JRE… Sửa bằng cách đổi tag hoặc digest ảnh nền ở dòng <code>FROM</code>.</span></div>
<div class="lz-layer"><span class="lz-k">Gói hệ điều hành (os-pkgs)</span><span class="lz-v">Thư viện của bản Linux nền. Thường sửa bằng cách dựng lại trên ảnh nền mới hơn.</span></div>
</div>
<p>Hệ quả quan trọng: <strong>mã của bạn không đổi một dòng, ảnh vẫn có thể cần dựng lại</strong>. <code>docker build --pull</code> bảo Docker luôn thử kéo bản mới của ảnh được tham chiếu; không có nó, máy dựng có thể dùng lại bản nền cũ đang nằm sẵn. Nếu bạn ghim <code>FROM</code> theo digest thì phải đổi digest mới nhận được bản vá. Cách chọn ảnh nền đã có ở <a href="/courses/docker/learn?lessonSlug=dk-6-2-chon-anh-nen">Docker 6.2</a>.</p>

<h3>Báo cáo chưa phải là quyết định</h3>
<p>Từ đây trở đi: <strong>pipeline</strong> là đường ống tự động từ mã tới máy chủ; <strong>registry</strong> là kho chứa ảnh; <strong>deploy</strong> là đưa một bản lên chạy. <strong>Gate</strong> (cổng chặn) là một bước trả lời đúng/sai cho câu "được đi tiếp không". <strong>Policy</strong> (chính sách) là bộ luật mà cổng dùng. Tách hai thứ ra:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">1 · Quét</span><span class="lz-t">Máy quét ghi sự thật</span><span class="lz-d">Gói nào, bản nào, lỗ nào, đã có bản vá chưa.</span></div>
<div class="lz-step"><span class="lz-k">2 · Chính sách</span><span class="lz-t">Luật của đội</span><span class="lz-d">Mức nào chặn, mức nào chỉ báo, ngoại lệ nào còn hạn.</span></div>
<div class="lz-step"><span class="lz-k">3 · Cổng</span><span class="lz-t">Xanh, đỏ, hoặc "không biết"</span><span class="lz-d">Thiếu căn cứ thì coi như không qua.</span></div>
<div class="lz-step"><span class="lz-k">4 · Deploy</span><span class="lz-t">Đúng digest đã chấm</span><span class="lz-d">Không deploy theo tag.</span></div>
</div>
<p>Lợi ích: đổi máy quét thì luật vẫn còn; đổi luật thì có lịch sử Git ghi ai đổi, đổi gì.</p>

<h3>Dựng bàn thực hành</h3>
<p>Cần Node 22 trở lên và lab ở <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">bài 0.1</a>. Không cần Docker cho phần chạy thử. Windows thì làm trong WSL.</p>
<pre><code class="language-bash">mkdir -p img51/chay/dso-5-1-neu-da-hoc-docker img51/tmp
cd img51
npm init -y
npm install js-yaml@4</code></pre>
<p>Lưu mọi tệp dưới đây vào <code>chay/dso-5-1-neu-da-hoc-docker/</code> và luôn gõ lệnh ở <code>img51/</code>. <strong>Máy quét trong bài là mô phỏng</strong>: tên gói <code>demo-…</code> và mã <code>DEMO-2026-…</code> là bịa. Nó giữ một ý đúng của máy quét thật (so danh sách gói với tư vấn đã công bố) và dùng tên trường của báo cáo JSON Trivy. Nó bỏ qua việc mở tầng ảnh, nhận diện bản Linux, so phiên bản theo luật của từng hệ gói và tải cơ sở dữ liệu. <strong>Cổng chính sách thì là mã thật</strong> bạn có thể đem dùng.</p>
<p>Ba ảnh của LabFlow (đồ án đặt phòng lab), mỗi ảnh chỉ còn là danh sách gói. Tệp <code>images.json</code>:</p>
<pre><code class="language-json">{
  "1.0.0": {
    "os": { "demo-libssl": "3.0.1", "demo-zlib": "1.2.0", "demo-tar": "1.34.0" },
    "npm": { "demo-router": "4.1.0", "demo-pdf": "2.1.0" }
  },
  "1.1.0": {
    "os": { "demo-libssl": "3.0.1", "demo-zlib": "1.2.0", "demo-tar": "1.34.0" },
    "npm": { "demo-router": "4.1.0", "demo-pdf": "2.0.0" }
  },
  "1.1.1": {
    "os": { "demo-libssl": "3.0.2", "demo-zlib": "1.2.0", "demo-tar": "1.34.0" },
    "npm": { "demo-router": "4.1.0", "demo-pdf": "2.1.0" }
  }
}</code></pre>
<p><strong>Advisory</strong> (tư vấn lỗ hổng) là bản tin "gói X dưới bản Y có lỗi Z". Chú ý trường <code>published</code>: trước ngày đó không máy nào biết. Tệp <code>advisories.json</code>:</p>
<pre><code class="language-json">[
  { "id": "DEMO-2026-0101", "pkg": "demo-libssl", "fixed": "3.0.2", "severity": "CRITICAL", "status": "fixed", "published": "2026-11-25" },
  { "id": "DEMO-2026-0102", "pkg": "demo-tar", "fixed": "", "severity": "HIGH", "status": "affected", "published": "2026-10-10" },
  { "id": "DEMO-2026-0103", "pkg": "demo-pdf", "fixed": "2.1.0", "severity": "HIGH", "status": "fixed", "published": "2026-11-28" },
  { "id": "DEMO-2026-0104", "pkg": "demo-zlib", "fixed": "", "severity": "CRITICAL", "status": "will_not_fix", "published": "2026-11-20" },
  { "id": "DEMO-2026-0105", "pkg": "demo-router", "fixed": "4.2.0", "severity": "CRITICAL", "status": "fixed", "published": "2026-12-07" }
]</code></pre>
<p>Tệp <code>scan.mjs</code> (máy quét mô phỏng, dùng chung):</p>
<pre><code class="language-javascript">// MÔ PHỎNG máy quét ảnh: so danh sách gói của MỘT ảnh với tư vấn đã công bố tới ngày hỏi.
// Báo cáo ghi ra có cùng tên trường với JSON của Trivy, để gate.mjs đọc được cả hai.
import fs from 'node:fs';
import crypto from 'node:crypto';

const here = new URL('.', import.meta.url);
const load = (f) =&gt; JSON.parse(fs.readFileSync(new URL(f, here), 'utf8'));
export const REPO = 'ghcr.io/example/labflow-api';

// Digest giả = SHA-256 của danh sách gói. Digest thật là băm của manifest ảnh.
export const digestOf = (inv) =&gt; 'sha256:' + crypto.createHash('sha256').update(JSON.stringify(inv)).digest('hex');

const older = (a, b) =&gt; a.localeCompare(b, 'en', { numeric: true }) &lt; 0; // chỉ đúng với x.y.z

export function scan(release, date) {
  const inv = load('images.json')[release];
  if (!inv) throw new Error(&#96;không có danh sách gói của bản &#36;{release}&#96;);
  const known = load('advisories.json').filter((a) =&gt; a.published &lt;= date);
  const result = (cls, pkgs) =&gt; ({
    Target: cls === 'os-pkgs' ? 'demo-os' : 'Node.js',
    Class: cls,
    Vulnerabilities: known
      .filter((a) =&gt; a.pkg in pkgs &amp;&amp; (!a.fixed || older(pkgs[a.pkg], a.fixed)))
      .map((a) =&gt; ({
        VulnerabilityID: a.id, PkgName: a.pkg, InstalledVersion: pkgs[a.pkg],
        FixedVersion: a.fixed, Status: a.status, Severity: a.severity,
      })),
  });
  return {
    SchemaVersion: 2,
    ArtifactName: &#96;&#36;{REPO}:&#36;{release}&#96;,
    Metadata: { OS: { Family: 'demo-os', Name: '12' }, RepoDigests: [&#96;&#36;{REPO}@&#36;{digestOf(inv)}&#96;] },
    Results: [result('os-pkgs', inv.os), result('lang-pkgs', inv.npm)],
  };
}</code></pre>
<p>Tệp <code>01-scan.mjs</code>:</p>
<pre><code class="language-javascript">// Quét một bản và ghi báo cáo JSON: node 01-scan.mjs &lt;bản&gt; &lt;ngày&gt;
import fs from 'node:fs';
import { scan } from './scan.mjs';

const [release, date] = process.argv.slice(2);
const report = scan(release, date);
fs.mkdirSync('tmp/img51', { recursive: true });
const file = &#96;tmp/img51/report-&#36;{release}.json&#96;;
fs.writeFileSync(file, JSON.stringify(report, null, 2));

console.log('MÔ PHỎNG (không phải Trivy thật) — tên trường theo định dạng JSON của Trivy');
console.log(&#96;ảnh    &#36;{report.ArtifactName}&#96;);
console.log(&#96;digest &#36;{report.Metadata.RepoDigests[0].split('@')[1].slice(0, 19)}…&#96;);
console.log(&#96;ngày   &#36;{date}&#96;);
for (const r of report.Results) {
  console.log(&#96;-- &#36;{r.Class} (&#36;{r.Target})&#96;);
  for (const v of r.Vulnerabilities) {
    console.log(&#96;&#36;{v.VulnerabilityID}  &#36;{v.Severity.padEnd(8)}  &#36;{v.PkgName.padEnd(11)}  &#36;{v.InstalledVersion} -&gt; &#36;{(v.FixedVersion || '(chưa có)').padEnd(9)}  &#36;{v.Status}&#96;);
  }
}
console.log(&#96;đã ghi &#36;{file}&#96;);</code></pre>

<h3>Chạy thử 1: quét bản sắp phát hành</h3>
<pre><code class="language-bash">node chay/dso-5-1-neu-da-hoc-docker/01-scan.mjs 1.1.0 2026-12-01; echo "exit $?"</code></pre>
<div class="out">MÔ PHỎNG (không phải Trivy thật) — tên trường theo định dạng JSON của Trivy
ảnh    ghcr.io/example/labflow-api:1.1.0
digest sha256:b776328bd6f9…
ngày   2026-12-01
-- os-pkgs (demo-os)
DEMO-2026-0101  CRITICAL  demo-libssl  3.0.1 -&gt; 3.0.2      fixed
DEMO-2026-0102  HIGH      demo-tar     1.34.0 -&gt; (chưa có)  affected
DEMO-2026-0104  CRITICAL  demo-zlib    1.2.0 -&gt; (chưa có)  will_not_fix
-- lang-pkgs (Node.js)
DEMO-2026-0103  HIGH      demo-pdf     2.0.0 -&gt; 2.1.0      fixed
đã ghi tmp/img51/report-1.1.0.json
exit 0</div>
<p>Đọc từng cột: mã, mức nghiêm trọng, gói, bản đang có → bản đã vá, và <strong>status</strong> (trạng thái bản vá). <code>fixed</code> là đã có bản vá. <code>affected</code> là bị ảnh hưởng, chưa có bản vá. <code>will_not_fix</code> là bên phát hành quyết định không vá.</p>
<p>Để ý dòng cuối: <code>exit 0</code>, dù có hai lỗ CRITICAL (nghiêm trọng nhất). Trivy thật cũng vậy khi bạn không đặt <code>--exit-code</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "pipeline xanh nghĩa là ảnh sạch".</strong> Một bước quét không đặt mã thoát chỉ in bảng rồi thành công. Log đầy chữ CRITICAL, dấu tích vẫn xanh, và không ai mở log của một bước xanh. Cách tránh: hoặc đặt <code>--exit-code 1</code>, hoặc cho máy quét ghi báo cáo rồi để một cổng riêng quyết định. Rồi cố ý đưa vào một ảnh có lỗi để thấy cổng đỏ ít nhất một lần.</p></div>

<h3>Chạy thử 2: hai cờ lọc phổ biến giấu đi cái gì</h3>
<p><code>--severity</code> chỉ giữ các mức bạn liệt kê. <code>--ignore-unfixed</code> chỉ giữ lỗ đã có bản vá; theo tài liệu, nó bỏ bốn trạng thái <code>affected</code>, <code>will_not_fix</code>, <code>fix_deferred</code>, <code>end_of_life</code>. Tệp <code>02-filters.mjs</code>:</p>
<pre><code class="language-javascript">// Cùng một báo cáo, bốn bộ lọc: mỗi bộ lọc giấu đi cái gì?
import fs from 'node:fs';

const report = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const all = report.Results.flatMap((r) =&gt; r.Vulnerabilities ?? []);
// Theo tài liệu Trivy, --ignore-unfixed bỏ bốn trạng thái này
const UNFIXED = ['affected', 'will_not_fix', 'fix_deferred', 'end_of_life'];
const filters = {
  'không lọc': () =&gt; true,
  '--severity HIGH,CRITICAL': (v) =&gt; ['HIGH', 'CRITICAL'].includes(v.Severity),
  '--ignore-unfixed': (v) =&gt; !UNFIXED.includes(v.Status),
  '--severity CRITICAL --ignore-unfixed': (v) =&gt; v.Severity === 'CRITICAL' &amp;&amp; !UNFIXED.includes(v.Status),
};
console.log('MÔ PHỎNG hai cờ lọc của Trivy (trivy.dev: Configuration &gt; Filtering)');
for (const [name, keep] of Object.entries(filters)) {
  const ids = all.filter(keep).map((v) =&gt; v.VulnerabilityID.slice(-4));
  console.log(&#96;&#36;{name.padEnd(37)} còn &#36;{ids.length}: &#36;{ids.join(' ')}&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/dso-5-1-neu-da-hoc-docker/02-filters.mjs tmp/img51/report-1.1.0.json; echo "exit $?"</code></pre>
<div class="out">MÔ PHỎNG hai cờ lọc của Trivy (trivy.dev: Configuration &gt; Filtering)
không lọc                             còn 4: 0101 0102 0104 0103
--severity HIGH,CRITICAL              còn 4: 0101 0102 0104 0103
--ignore-unfixed                      còn 2: 0101 0103
--severity CRITICAL --ignore-unfixed  còn 1: 0101
exit 0</div>
<p>Với <code>--severity CRITICAL --ignore-unfixed</code>, từ bốn mục chỉ còn một. Trong những thứ bị giấu có <code>0104</code>: một lỗ <strong>CRITICAL</strong> mà bên phát hành sẽ không vá. Bộ lọc này hợp để hỏi "hôm nay tôi sửa được gì", không hợp để hỏi "tôi đang mang rủi ro gì". Vì vậy cổng của bài nhận <em>toàn bộ</em> báo cáo rồi tự phân loại.</p>

<h3>Cổng chính sách: bốn kết cục cho mỗi phát hiện</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">BLOCK — chặn</div><div class="lz-nsub">CRITICAL hoặc HIGH đã có bản vá; CRITICAL chưa có bản vá mà chưa ai nhận rủi ro.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">EXEMPT — ngoại lệ còn hạn</div><div class="lz-nsub">Có lý do, người sở hữu, người duyệt, ngày hết hạn.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">WARN — cảnh báo</div><div class="lz-nsub">HIGH chưa có bản vá: đi tiếp, nhưng vẫn hiện ra.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">INFO — ghi nhận</div><div class="lz-nsub">Phần còn lại.</div></div></div>
</div>
<p>Các mức này là <em>ví dụ</em> cho một đội nhỏ, không phải tiêu chuẩn. Tệp <code>policy.yml</code>:</p>
<pre><code class="language-yaml"># Chính sách cổng ảnh của LabFlow. Đổi tệp này là đổi luật bảo mật: phải có người duyệt.
block:
  fixable: [CRITICAL, HIGH]   # đã có bản vá mà chưa nâng
  unfixed: [CRITICAL]         # chưa có bản vá: muốn đi tiếp phải ký ngoại lệ
warn:
  unfixed: [HIGH]
require_classes: [os-pkgs, lang-pkgs] # báo cáo thiếu một phần thì không được tính là sạch
block_end_of_life_os: true
max_exception_days: 30
exceptions:
  - id: DEMO-2026-0104
    pkg: demo-zlib
    reason: LabFlow không giải nén tệp người dùng gửi lên
    owner: cuong
    approved_by: security-champion
    created: 2026-12-01
    expires: 2026-12-15</code></pre>
<p>Cổng chia làm hai tệp. <code>decide.mjs</code> chứa luật chấm, chỉ định nghĩa hàm để các demo khác <code>import</code> lại:</p>
<pre><code class="language-javascript">// Luật chấm của cổng: chỉ định nghĩa hàm, không tự chạy gì. Lệnh để gõ nằm ở gate.mjs.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const DAY = 24 * 60 * 60 * 1000;
export const loadPolicy = (file = fileURLToPath(new URL('policy.yml', import.meta.url))) =&gt;
  // JSON_SCHEMA: ngày giữ nguyên là chữ "2026-12-15", không bị đổi thành đối tượng Date
  yaml.load(fs.readFileSync(file, 'utf8'), { schema: yaml.JSON_SCHEMA });

function checkExceptions(policy, today) {
  for (const e of policy.exceptions ?? []) {
    for (const key of ['id', 'pkg', 'reason', 'owner', 'approved_by', 'created', 'expires']) {
      if (!e[key]) throw new Error(&#96;ngoại lệ &#36;{e.id ?? '?'} thiếu trường "&#36;{key}"&#96;);
    }
    const days = (Date.parse(e.expires) - Date.parse(e.created)) / DAY;
    if (!(days &gt;= 0 &amp;&amp; days &lt;= policy.max_exception_days)) {
      throw new Error(&#96;ngoại lệ &#36;{e.id} dài &#36;{days} ngày, trần là &#36;{policy.max_exception_days}&#96;);
    }
    if (e.created &gt; today) throw new Error(&#96;ngoại lệ &#36;{e.id} ghi ngày tạo trong tương lai&#96;);
  }
}

export function decide(report, image, today, policy) {
  checkExceptions(policy, today);
  if (report.SchemaVersion !== 2) throw new Error('không phải báo cáo SchemaVersion 2');
  if (!report.Metadata?.RepoDigests?.includes(image)) throw new Error('báo cáo không phải của ảnh sắp phát hành');
  for (const cls of policy.require_classes) {
    if (!report.Results?.some((r) =&gt; r.Class === cls)) throw new Error(&#96;báo cáo thiếu phần &#36;{cls}&#96;);
  }
  const lines = [];
  if (policy.block_end_of_life_os &amp;&amp; report.Metadata.OS?.EOSL) {
    lines.push({ verdict: 'BLOCK', text: 'hệ điều hành nền đã hết hỗ trợ (EOSL)' });
  }
  for (const v of report.Results.flatMap((r) =&gt; r.Vulnerabilities ?? [])) {
    const fix = v.FixedVersion ? 'fixable' : 'unfixed';
    let verdict = policy.block[fix]?.includes(v.Severity) ? 'BLOCK'
      : policy.warn[fix]?.includes(v.Severity) ? 'WARN' : 'INFO';
    let note = v.FixedVersion ? &#96;nâng lên &#36;{v.FixedVersion}&#96; : 'chưa có bản vá';
    const ex = (policy.exceptions ?? []).find((e) =&gt; e.id === v.VulnerabilityID &amp;&amp; e.pkg === v.PkgName);
    if (ex &amp;&amp; verdict === 'BLOCK') {
      if (today &lt;= ex.expires) { verdict = 'EXEMPT'; note = &#96;ngoại lệ tới &#36;{ex.expires}, chủ: &#36;{ex.owner}&#96;; }
      else note += &#96; · ngoại lệ HẾT HẠN &#36;{ex.expires}&#96;;
    }
    lines.push({ verdict, id: v.VulnerabilityID, pkg: v.PkgName, text: &#96;&#36;{v.VulnerabilityID} &#36;{v.Severity.padEnd(8)} &#36;{v.PkgName}: &#36;{note}&#96; });
  }
  return lines;
}</code></pre>
<p><code>gate.mjs</code> là lệnh bạn gõ. Chạy nó là <em>luôn</em> chấm:</p>
<pre><code class="language-javascript">// Cổng chính sách: node gate.mjs &lt;báo-cáo.json&gt; &lt;repo@sha256:…&gt; [ngày] [chính-sách.yml]
// Mã thoát: 0 = cho qua · 1 = chính sách chặn · 2 = KHÔNG ĐỦ CĂN CỨ để quyết định
// Không có điều kiện "tôi có được gọi trực tiếp không?": tệp này được chạy là LUÔN chấm.
import fs from 'node:fs';
import { decide, loadPolicy } from './decide.mjs';

const [file, image, today = new Date().toISOString().slice(0, 10), policyFile] = process.argv.slice(2);
try {
  const report = JSON.parse(fs.readFileSync(file, 'utf8'));
  const lines = decide(report, image, today, loadPolicy(policyFile));
  for (const l of lines) console.log(&#96;&#36;{l.verdict.padEnd(7)}&#36;{l.text}&#96;);
  const blocked = lines.filter((l) =&gt; l.verdict === 'BLOCK').length;
  console.log(blocked ? &#96;CỔNG: ĐỎ (&#36;{blocked} mục chặn)&#96; : 'CỔNG: XANH');
  process.exitCode = blocked ? 1 : 0;
} catch (e) {
  console.log(&#96;CỔNG: LỖI — &#36;{e.message}&#96;);
  process.exitCode = 2;
}</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — gộp thư viện và lệnh vào một tệp, rồi đoán "mình có đang được gọi trực tiếp không".</strong> Kiểu hay gặp trong Node: <code>if (import.meta.url === pathToFileURL(process.argv[1]).href) { … chấm … }</code>. Node đổi <code>import.meta.url</code> sang đường dẫn thật, còn <code>process.argv[1]</code> vẫn có thể là đường dẫn đi qua <strong>symlink</strong> (liên kết tượng trưng, một "lối tắt" tới tệp hay thư mục khác; trên macOS <code>/tmp</code> và <code>/var</code> là symlink). Hai chuỗi lệch nhau, khối chấm bị bỏ qua, tiến trình thoát <code>0</code> mà không in gì: <em>cổng hỏng thì mở</em>. Bản đầu của <code>gate.mjs</code> trong bài này mắc đúng lỗi đó. Cách tránh: tệp lệnh không có điều kiện nào, như trên.</p></div>
<p>Thử ngay: gọi cổng qua một symlink, đưa vào một báo cáo <em>không tồn tại</em>. Kết quả đúng là mã 2, không phải im lặng:</p>
<pre><code class="language-bash">mkdir -p tmp/img51
ln -sfn "$PWD/chay/dso-5-1-neu-da-hoc-docker" tmp/img51/link
node tmp/img51/link/gate.mjs khong-co.json x; echo "exit $?"</code></pre>
<div class="out">CỔNG: LỖI — ENOENT: no such file or directory, open 'khong-co.json'
exit 2</div>
<p>Ba mã thoát, và mã thứ ba hay bị quên:</p>
<table><thead><tr><th>Mã thoát</th><th>Nghĩa</th><th>Người nhận việc</th></tr></thead><tbody>
<tr><td>0</td><td>Đã chấm đủ, được đi tiếp</td><td>Không ai</td></tr>
<tr><td>1</td><td>Đã chấm đủ, chính sách chặn</td><td>Người phát hành: vá hoặc xin ngoại lệ</td></tr>
<tr><td>2</td><td>Không đủ căn cứ để chấm</td><td>Người giữ đường ống: sửa máy quét hoặc cấu hình</td></tr>
</tbody></table>

<h3>Chạy thử 3: đỏ, vá, quét lại, xanh</h3>
<p>Cổng đòi đúng địa chỉ ảnh dạng <code>repo@sha256:…</code>. Lấy nó từ báo cáo:</p>
<pre><code class="language-bash">REF=$(node -p 'require("./tmp/img51/report-1.1.0.json").Metadata.RepoDigests[0]')
node chay/dso-5-1-neu-da-hoc-docker/gate.mjs tmp/img51/report-1.1.0.json "$REF" 2026-12-01; echo "exit $?"</code></pre>
<div class="out">BLOCK  DEMO-2026-0101 CRITICAL demo-libssl: nâng lên 3.0.2
WARN   DEMO-2026-0102 HIGH     demo-tar: chưa có bản vá
EXEMPT DEMO-2026-0104 CRITICAL demo-zlib: ngoại lệ tới 2026-12-15, chủ: cuong
BLOCK  DEMO-2026-0103 HIGH     demo-pdf: nâng lên 2.1.0
CỔNG: ĐỎ (2 mục chặn)
exit 1</div>
<p>Hai mục chặn đều ghi sẵn phải nâng lên bản nào. Vá tức là <em>dựng ảnh mới</em>: bản 1.1.1 nâng <code>demo-libssl</code> và <code>demo-pdf</code>. Không ai "sửa" được ảnh 1.1.0; nó vẫn nằm đó với digest cũ.</p>
<pre><code class="language-bash">node chay/dso-5-1-neu-da-hoc-docker/01-scan.mjs 1.1.1 2026-12-01; echo "exit $?"
REF=$(node -p 'require("./tmp/img51/report-1.1.1.json").Metadata.RepoDigests[0]')
node chay/dso-5-1-neu-da-hoc-docker/gate.mjs tmp/img51/report-1.1.1.json "$REF" 2026-12-01; echo "exit $?"</code></pre>
<div class="out">MÔ PHỎNG (không phải Trivy thật) — tên trường theo định dạng JSON của Trivy
ảnh    ghcr.io/example/labflow-api:1.1.1
digest sha256:1c3b6582d2ac…
ngày   2026-12-01
-- os-pkgs (demo-os)
DEMO-2026-0102  HIGH      demo-tar     1.34.0 -&gt; (chưa có)  affected
DEMO-2026-0104  CRITICAL  demo-zlib    1.2.0 -&gt; (chưa có)  will_not_fix
-- lang-pkgs (Node.js)
đã ghi tmp/img51/report-1.1.1.json
exit 0</div>
<div class="out">WARN   DEMO-2026-0102 HIGH     demo-tar: chưa có bản vá
EXEMPT DEMO-2026-0104 CRITICAL demo-zlib: ngoại lệ tới 2026-12-15, chủ: cuong
CỔNG: XANH
exit 0</div>
<p>Xanh <strong>không</strong> có nghĩa là sạch. Còn một <code>WARN</code> và một <code>EXEMPT</code>. Cổng xanh chỉ nói: "theo luật hôm nay, được phép phát hành".</p>

<h3>Ngoại lệ phải tự chết</h3>
<p><strong>Exception</strong> (ngoại lệ) là việc đội <em>ký nhận rủi ro</em> cho một lỗ cụ thể, trong một thời gian cụ thể. Cùng ảnh 1.1.1, chỉ đổi ngày sang 16/12:</p>
<pre><code class="language-bash">node chay/dso-5-1-neu-da-hoc-docker/gate.mjs tmp/img51/report-1.1.1.json "$REF" 2026-12-16; echo "exit $?"</code></pre>
<div class="out">WARN   DEMO-2026-0102 HIGH     demo-tar: chưa có bản vá
BLOCK  DEMO-2026-0104 CRITICAL demo-zlib: chưa có bản vá · ngoại lệ HẾT HẠN 2026-12-15
CỔNG: ĐỎ (1 mục chặn)
exit 1</div>
<p>Không ai sửa gì, cổng tự đỏ lại. Đó là điều bạn muốn: người ký phải xem lại. Có thể đã có bản vá, có thể lý do "không giải nén tệp người dùng gửi lên" không còn đúng vì đội vừa thêm tính năng tải tệp. Ngoại lệ không có ngày hết hạn là một lỗ hổng được đổi tên thành "đã xử lý".</p>

<h3>Cổng phải đóng khi không biết</h3>
<p><strong>Fail closed</strong> (hỏng thì đóng) nghĩa là thiếu dữ liệu thì không cho qua, như barie bãi xe mất điện vẫn nằm xuống. Tệp <code>04-fail-closed.mjs</code> thử năm tình huống:</p>
<pre><code class="language-javascript">// Năm cách một cổng bị lừa thành xanh, và cổng của ta trả lời gì.
import fs from 'node:fs';
import { decide, loadPolicy } from './decide.mjs';
import { scan } from './scan.mjs';

const good = scan('1.1.1', '2026-12-01');
const image = good.Metadata.RepoDigests[0];
const oldImage = scan('1.1.0', '2026-12-01').Metadata.RepoDigests[0];
const policy = loadPolicy();
const forever = structuredClone(policy);
delete forever.exceptions[0].expires;

const cases = {
  'báo cáo của ảnh khác': () =&gt; decide(good, oldImage, '2026-12-01', policy),
  'báo cáo rỗng, không có Results': () =&gt; decide({ ...good, Results: [] }, image, '2026-12-01', policy),
  'báo cáo mất phần gói npm': () =&gt; decide(
    { ...good, Results: good.Results.filter((r) =&gt; r.Class !== 'lang-pkgs') }, image, '2026-12-01', policy),
  'ngoại lệ không ghi ngày hết hạn': () =&gt; decide(good, image, '2026-12-01', forever),
  'nền đã hết hỗ trợ, 0 CVE mới': () =&gt; decide(
    { ...good, Metadata: { ...good.Metadata, OS: { Family: 'demo-os', Name: '9', EOSL: true } },
      Results: ['os-pkgs', 'lang-pkgs'].map((Class) =&gt; ({ Class, Vulnerabilities: [] })) }, image, '2026-12-01', policy),
};
for (const [name, run] of Object.entries(cases)) {
  try {
    const blocked = run().filter((l) =&gt; l.verdict === 'BLOCK');
    console.log(&#96;&#36;{name.padEnd(32)} -&gt; exit &#36;{blocked.length ? 1 : 0}  &#36;{blocked.map((l) =&gt; l.text).join('; ')}&#96;);
  } catch (e) {
    console.log(&#96;&#36;{name.padEnd(32)} -&gt; exit 2  &#36;{e.message}&#96;);
  }
}</code></pre>
<pre><code class="language-bash">node chay/dso-5-1-neu-da-hoc-docker/04-fail-closed.mjs; echo "exit $?"</code></pre>
<div class="out">báo cáo của ảnh khác             -&gt; exit 2  báo cáo không phải của ảnh sắp phát hành
báo cáo rỗng, không có Results   -&gt; exit 2  báo cáo thiếu phần os-pkgs
báo cáo mất phần gói npm         -&gt; exit 2  báo cáo thiếu phần lang-pkgs
ngoại lệ không ghi ngày hết hạn  -&gt; exit 2  ngoại lệ DEMO-2026-0104 thiếu trường "expires"
nền đã hết hỗ trợ, 0 CVE mới     -&gt; exit 1  hệ điều hành nền đã hết hỗ trợ (EOSL)
exit 0</div>
<ul>
<li><strong>Báo cáo của ảnh khác:</strong> quét bản này rồi phát hành bản kia. Chặn bằng cách so digest.</li>
<li><strong>Báo cáo rỗng:</strong> "0 lỗ hổng" vì không đọc được gì khác hẳn "0 lỗ hổng" vì đã đọc và sạch.</li>
<li><strong>Mất phần gói npm:</strong> máy quét vẫn đọc được gói hệ điều hành nhưng không nhận ra gói npm nào. LabFlow là ứng dụng Node, nên <code>require_classes</code> đòi cả <code>os-pkgs</code> lẫn <code>lang-pkgs</code>. Nếu chỉ đòi <code>os-pkgs</code>, báo cáo cụt này sẽ XANH. Ảnh không có gói hệ điều hành (ví dụ dựng từ <code>scratch</code>) hoặc không có gói ngôn ngữ nào thì phải sửa danh sách này một cách có chủ ý.</li>
<li><strong>EOSL</strong> (End Of Service Life, hết hỗ trợ): bản Linux nền không còn được vá. Danh sách lỗ có thể ngắn vì <em>không còn ai công bố bản vá</em>. Trivy có cờ <code>--exit-on-eol</code> cho việc này, và ghi <code>Metadata.OS.EOSL</code> trong JSON.</li>
</ul>
<div class="callout warn"><p><strong>Khe còn lại:</strong> <code>require_classes</code> chỉ kiểm rằng <em>có mặt</em> một phần <code>lang-pkgs</code>, không kiểm nó đủ gói. Ảnh nền Node thường mang sẵn <code>npm</code> với <code>node_modules</code> riêng của nó, nên phần này có thể vẫn có dù gói <em>của ứng dụng</em> bị sót. Muốn chặt hơn: bật liệt kê gói trong báo cáo và đòi thấy vài gói chắc chắn phải có (ví dụ framework web bạn dùng). Cổng trong bài chưa làm việc đó.</p></div>
<p>Còn một khe nữa cổng này chưa đóng: mức <code>UNKNOWN</code> (chưa xếp hạng) rơi vào <code>INFO</code>. Đội bạn có thể muốn nâng thành <code>WARN</code>. Mức nghiêm trọng cũng không cố định giữa các nguồn: theo tài liệu, Trivy ưu tiên mức do bên phát hành bản Linux đưa ra hơn mức của NVD (cơ sở dữ liệu lỗ hổng của Mỹ). Cách xếp ưu tiên sâu hơn đã có ở <a href="/courses/devsecops/learn?lessonSlug=dso-4-3-uu-tien">bài 4.3</a>.</p>

<h3>Quét lại: ảnh không đổi, thế giới đổi</h3>
<p>Cổng phát hành chạy một lần. Lỗ hổng thì được công bố mỗi ngày. Log4Shell (CVE-2021-44228, công bố 12/2021; CVE là mã định danh công khai của một lỗ hổng) cho phép thực thi mã từ xa trong thư viện Log4j 2: những ảnh Java đã qua mọi phép kiểm trước đó bỗng có lỗ mà không ai đụng vào.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Lúc phát hành</span><span class="lz-t">Ghi sổ</span><span class="lz-d">Digest, SBOM, báo cáo quét của đúng bản đó.</span></div>
<div class="lz-step"><span class="lz-k">Mỗi ngày</span><span class="lz-t">Quét lại sổ</span><span class="lz-d">Bản đang chạy và bản dự phòng để quay lui.</span></div>
<div class="lz-step"><span class="lz-k">Có lỗ mới</span><span class="lz-t">Mở việc một lần</span><span class="lz-d">Có người nhận và hạn vá, không báo lặp mỗi sáng.</span></div>
<div class="lz-step"><span class="lz-k">Vá</span><span class="lz-t">Dựng bản mới</span><span class="lz-d">Qua cổng, deploy, cập nhật sổ.</span></div>
</div>
<p>Phải quét cái gì? <em>Không phải</em> nhánh <code>main</code> hôm nay, vì nó có thể đã đi xa khỏi thứ đang chạy. Quét đúng digest đã phát hành. Bản dự phòng để <strong>rollback</strong> (quay lui về bản trước) cũng phải nằm trong danh sách. Tệp <code>releases.json</code>:</p>
<pre><code class="language-json">[
  { "release": "1.0.0", "state": "rollback" },
  { "release": "1.1.1", "state": "running" }
]</code></pre>
<p>Tệp <code>03-rescan.mjs</code>:</p>
<pre><code class="language-javascript">// Quét lại các bản ĐÃ PHÁT HÀNH mà còn có thể chạy: node 03-rescan.mjs &lt;ngày&gt;
import fs from 'node:fs';
import { scan, digestOf, REPO } from './scan.mjs';
import { decide, loadPolicy } from './decide.mjs';

const here = new URL('.', import.meta.url);
const load = (f) =&gt; JSON.parse(fs.readFileSync(new URL(f, here), 'utf8'));
const date = process.argv[2];
const seenFile = 'tmp/img51/seen.json';           // những gì lần trước đã báo
const seen = new Set(fs.existsSync(seenFile) ? JSON.parse(fs.readFileSync(seenFile, 'utf8')) : []);
let code = 0;

console.log(&#96;MÔ PHỎNG quét lại — ngày &#36;{date}&#96;);
for (const { release, state } of load('releases.json')) {
  const image = &#96;&#36;{REPO}@&#36;{digestOf(load('images.json')[release])}&#96;;
  const bad = decide(scan(release, date), image, date, loadPolicy()).filter((l) =&gt; l.verdict === 'BLOCK');
  const fresh = bad.filter((l) =&gt; !seen.has(&#96;&#36;{release} &#36;{l.id} &#36;{l.pkg}&#96;));
  console.log(&#96;&#36;{release} (&#36;{state}): &#36;{bad.length} mục chặn, &#36;{fresh.length} mục MỚI&#96;);
  for (const l of fresh) {
    console.log(&#96;   mở việc: &#36;{l.text}&#96;);
    seen.add(&#96;&#36;{release} &#36;{l.id} &#36;{l.pkg}&#96;);
  }
  if (bad.length &amp;&amp; state === 'running') code = 1;
  if (bad.length &amp;&amp; state === 'rollback') console.log(&#96;   cảnh báo: đừng quay lui về &#36;{release} khi chưa xử lý&#96;);
}
fs.mkdirSync('tmp/img51', { recursive: true });
fs.writeFileSync(seenFile, JSON.stringify([...seen]));
process.exitCode = code;</code></pre>
<h3>Chạy thử 4: ba ngày liên tiếp</h3>
<pre><code class="language-bash">rm -f tmp/img51/seen.json
node chay/dso-5-1-neu-da-hoc-docker/03-rescan.mjs 2026-12-02; echo "exit $?"</code></pre>
<div class="out">MÔ PHỎNG quét lại — ngày 2026-12-02
1.0.0 (rollback): 1 mục chặn, 1 mục MỚI
   mở việc: DEMO-2026-0101 CRITICAL demo-libssl: nâng lên 3.0.2
   cảnh báo: đừng quay lui về 1.0.0 khi chưa xử lý
1.1.1 (running): 0 mục chặn, 0 mục MỚI
exit 0</div>
<p>Bản đang chạy ổn. Nhưng bản dự phòng 1.0.0 đã có lỗ CRITICAL. Nếu tối nay 1.1.1 hỏng và bạn quay lui theo phản xạ, bạn đưa lỗ đó trở lại.</p>
<pre><code class="language-bash">node chay/dso-5-1-neu-da-hoc-docker/03-rescan.mjs 2026-12-08; echo "exit $?"</code></pre>
<div class="out">MÔ PHỎNG quét lại — ngày 2026-12-08
1.0.0 (rollback): 2 mục chặn, 1 mục MỚI
   mở việc: DEMO-2026-0105 CRITICAL demo-router: nâng lên 4.2.0
   cảnh báo: đừng quay lui về 1.0.0 khi chưa xử lý
1.1.1 (running): 1 mục chặn, 1 mục MỚI
   mở việc: DEMO-2026-0105 CRITICAL demo-router: nâng lên 4.2.0
exit 1</div>
<p>Tư vấn <code>0105</code> đề ngày 07/12. Bản đang chạy đã qua cổng ngày 01/12, hôm nay đỏ, dù không một byte nào đổi.</p>
<pre><code class="language-bash">node chay/dso-5-1-neu-da-hoc-docker/03-rescan.mjs 2026-12-09; echo "exit $?"</code></pre>
<div class="out">MÔ PHỎNG quét lại — ngày 2026-12-09
1.0.0 (rollback): 2 mục chặn, 0 mục MỚI
   cảnh báo: đừng quay lui về 1.0.0 khi chưa xử lý
1.1.1 (running): 1 mục chặn, 0 mục MỚI
exit 1</div>
<p>Hôm sau không mở thêm việc trùng, nhưng mã thoát vẫn là 1 vì bản đang chạy chưa được vá. "Đã báo rồi" khác "đã xử lý rồi".</p>

<h3>Làm thật với Trivy</h3>
<p>Phần này đổi máy quét mô phỏng thành Trivy. Các cờ đã đối chiếu với trang tham chiếu lệnh <code>trivy image</code>.</p>
<pre><code class="language-bash"># Ghi toàn bộ phát hiện ra JSON, để gate.mjs quyết định
trivy image --scanners vuln --format json --output report.json "$REF"

# Hoặc để Trivy tự chặn: đơn giản hơn, ít linh hoạt hơn
trivy image --severity CRITICAL --ignore-unfixed --exit-code 1 --exit-on-eol 1 "$REF"

# Lưu bảng kê thành phần của đúng bản phát hành
trivy image --format cyclonedx --output sbom.cdx.json "$REF"

# Vài tuần sau: quét lại từ SBOM, không cần kéo ảnh về
trivy sbom sbom.cdx.json</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Trivy, và bài không dùng Docker) — trên máy bạn, cần thấy:</strong> đặt <code>REF</code> là một ảnh <em>của bạn</em> đã đẩy lên registry. Lệnh đầu ghi <code>report.json</code>; mở bằng <code>jq .Metadata report.json</code> để chắc <code>RepoDigests</code> chứa đúng <code>$REF</code>, rồi gõ <code>jq '[.Results[].Class]' report.json</code>: ảnh Node phải thấy cả <code>os-pkgs</code> lẫn <code>lang-pkgs</code>, thiếu một cái thì cổng trả mã 2. Sau đó chạy <code>gate.mjs</code> trên tệp đó. Lần đầu Trivy cần mạng để tải cơ sở dữ liệu lỗ hổng. Đạt khi: bạn thấy cổng đọc được báo cáo thật và in ra ít nhất một dòng kết luận <code>CỔNG: …</code> với đúng mã thoát.</p></div>
<p>Trivy cũng có chỗ ghi ngoại lệ riêng. Tệp <code>.trivyignore</code> (mỗi dòng một mã, có thể thêm <code>exp:2026-12-15</code>) được tự nạp. Bản YAML <code>.trivyignore.yaml</code> có thêm <code>purls</code> (địa chỉ chuẩn của gói) và <code>statement</code> (ghi lý do); tài liệu đánh dấu là <em>thử nghiệm</em> và phải chỉ đường bằng <code>--ignorefile</code>. Ví dụ, tệp <code>trivyignore.yaml</code>:</p>
<pre><code class="language-yaml">vulnerabilities:
  - id: DEMO-2026-0104
    purls:
      - pkg:deb/debian/demo-zlib
    expired_at: 2026-12-15
    statement: LabFlow không giải nén tệp người dùng gửi lên (chủ cuong, đã duyệt)</code></pre>
<pre><code class="language-bash">trivy image --ignorefile chay/dso-5-1-neu-da-hoc-docker/trivyignore.yaml --show-suppressed "$REF"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Trivy) — trên máy bạn, cần thấy:</strong> các mã <code>DEMO-…</code> là bịa, hãy thay bằng một mã có trong báo cáo của ảnh bạn và sửa <code>purls</code> cho đúng gói. <code>--show-suppressed</code> (cũng đang thử nghiệm) cho xem mục đã bị giấu. Đạt khi: mục đó biến khỏi bảng chính, hiện ở phần bị giấu, và đổi <code>expired_at</code> về một ngày đã qua thì nó quay lại.</p></div>
<p>Chọn <strong>một</strong> nơi giữ ngoại lệ. Nếu Trivy đã giấu một mục thì <code>gate.mjs</code> không bao giờ thấy nó, nên không thể đòi người duyệt hay hạn.</p>

<h3>Đưa lên GitHub Actions</h3>
<p>Chép <code>gate.mjs</code>, <code>decide.mjs</code> và <code>policy.yml</code> vào thư mục <code>security/</code> của kho. Thêm <code>security/released.json</code>, mỗi mục có <code>release</code>, <code>state</code> và <code>ref</code> (dạng <code>ghcr.io/…@sha256:…</code>); trong ví dụ này bạn tự ghi tệp đó sau mỗi lần deploy. Tệp <code>image-gate.yml</code> đặt ở <code>.github/workflows/</code> của kho; để chạy bước soát bên dưới, lưu thêm một bản vào thư mục bài:</p>
<pre><code class="language-yaml">name: image-gate

on:
  push:
    tags: ['v*']
  schedule:
    - cron: '17 2 * * *' # mỗi ngày, 02:17 UTC

permissions: {}

jobs:
  release:
    if: github.event_name == 'push'
    runs-on: ubuntu-24.04
    timeout-minutes: 20
    permissions:
      contents: read
      packages: write
    env:
      IMAGE: ghcr.io/&#36;{{ github.repository }}
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - name: Không cho tệp bỏ qua lén
        run: test ! -e .trivyignore &amp;&amp; test ! -e .trivyignore.yaml &amp;&amp; test ! -e trivy.yaml
      - name: Dựng, đẩy lên, lấy digest
        id: build
        env:
          TOKEN: &#36;{{ github.token }}
        run: |
          echo "$TOKEN" | docker login ghcr.io -u "$GITHUB_ACTOR" --password-stdin
          tag="&#36;{IMAGE,,}:$GITHUB_REF_NAME"
          docker build --pull -t "$tag" .
          docker push "$tag"
          echo "ref=$(docker image inspect --format '{{index .RepoDigests 0}}' "$tag")" &gt;&gt; "$GITHUB_OUTPUT"
      - name: Quét (chỉ ghi báo cáo)
        uses: aquasecurity/trivy-action@ed142fd0673e97e23eac54620cfb913e5ce36c25 # v0.36.0
        with:
          version: v0.70.0
          image-ref: &#36;{{ steps.build.outputs.ref }}
          scanners: vuln
          format: json
          output: report.json
      - name: Ghi SBOM CycloneDX của đúng digest
        uses: aquasecurity/trivy-action@ed142fd0673e97e23eac54620cfb913e5ce36c25 # v0.36.0
        with:
          version: v0.70.0
          image-ref: &#36;{{ steps.build.outputs.ref }}
          format: cyclonedx
          output: sbom.cdx.json
      - name: Cổng quyết định
        env:
          REF: &#36;{{ steps.build.outputs.ref }}
        run: |
          npm install --prefix security --no-save --ignore-scripts js-yaml@4.2.0
          node security/gate.mjs report.json "$REF"
          # chỉ tới được dòng dưới khi cổng thoát 0
          echo "$REF" &gt;&gt; "$GITHUB_STEP_SUMMARY"
      - name: Lưu báo cáo và SBOM (kể cả khi cổng đỏ)
        if: &#36;{{ !cancelled() &amp;&amp; steps.build.outcome == 'success' }}
        uses: actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9 # v7.0.2
        with:
          name: image-record-&#36;{{ github.ref_name }}
          path: |
            report.json
            sbom.cdx.json
          if-no-files-found: error
          retention-days: 90

  list:
    if: github.event_name == 'schedule'
    runs-on: ubuntu-24.04
    permissions:
      contents: read
    outputs:
      refs: &#36;{{ steps.read.outputs.refs }}
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - id: read
        run: echo "refs=$(jq -c '[.[] | select(.state != "retired") | .ref]' security/released.json)" &gt;&gt; "$GITHUB_OUTPUT"

  rescan:
    needs: list
    runs-on: ubuntu-24.04
    timeout-minutes: 20
    permissions:
      contents: read
      packages: read
    strategy:
      fail-fast: false
      matrix:
        ref: &#36;{{ fromJSON(needs.list.outputs.refs) }}
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - name: Không cho tệp bỏ qua lén
        run: test ! -e .trivyignore &amp;&amp; test ! -e .trivyignore.yaml &amp;&amp; test ! -e trivy.yaml
      - name: Đăng nhập GHCR
        env:
          TOKEN: &#36;{{ github.token }}
        run: echo "$TOKEN" | docker login ghcr.io -u "$GITHUB_ACTOR" --password-stdin
      - uses: aquasecurity/trivy-action@ed142fd0673e97e23eac54620cfb913e5ce36c25 # v0.36.0
        with:
          version: v0.70.0
          image-ref: &#36;{{ matrix.ref }}
          scanners: vuln
          format: json
          output: report.json
      - name: Cổng chấm lại theo chính sách hôm nay
        env:
          REF: &#36;{{ matrix.ref }}
        run: |
          npm install --prefix security --no-save --ignore-scripts js-yaml@4.2.0
          node security/gate.mjs report.json "$REF"</code></pre>
<p>Đọc ba chỗ. Action quét <strong>ghim theo SHA</strong> (mã commit 40 ký tự) và ghim cả bản Trivy. Lý do rất cụ thể: advisory GHSA-69fq-xp46-6x23 (CVE-2026-33634) cho biết tháng 3/2026 nhiều tag của chính <code>trivy-action</code> bị trỏ sang mã đánh cắp thông tin đăng nhập, và có bản Trivy độc <code>0.69.4</code>; vụ này đã kể ở <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">bài 0.1</a>. Thứ hai, <code>permissions: {}</code> rồi mỗi job xin đúng quyền cần. Thứ ba, đẩy ảnh lên registry xảy ra <em>trước</em> cổng: <strong>đẩy chưa phải phát hành</strong>. Bước deploy chỉ được nhận digest từ một lượt đã xanh.</p>
<p>Job <code>release</code> cũng làm phần "ghi sổ" lúc phát hành:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">SBOM</span><span class="lz-t">sbom.cdx.json</span><span class="lz-d">Bảng kê CycloneDX của đúng digest, tạo trước khi cổng chấm.</span></div>
<div class="lz-step"><span class="lz-k">Artifact</span><span class="lz-t">Báo cáo + SBOM</span><span class="lz-d">Artifact là tệp GitHub giữ kèm lượt chạy. Lưu cả khi cổng đỏ để còn xem vì sao.</span></div>
<div class="lz-step"><span class="lz-k">Digest</span><span class="lz-t">Trang tóm tắt</span><span class="lz-d">Chỉ ghi khi cổng xanh. Deploy xong, bạn chép dòng này vào <code>ref</code> trong <code>released.json</code>.</span></div>
</div>
<p>Artifact <strong>tự bị xoá</strong> khi hết hạn lưu (workflow đặt 90 ngày; kho hoặc tổ chức có thể đặt trần thấp hơn). Một bản phát hành thường sống lâu hơn thế, nên hãy tải về nơi lưu lâu dài, ví dụ <code>gh run download &lt;run-id&gt;</code> rồi cất theo digest.</p>
<p>Workflow này chỉ <em>đỏ</em> khi có mục chặn. Nó chưa tự mở issue (phiếu việc trên GitHub) và chưa nhớ cái đã báo như bản mô phỏng. Hai việc đó là phần bạn nối thêm (<a href="/courses/devsecops/learn?lessonSlug=dso-10-1-quy-trinh">bài 10.1</a>).</p>
<p>Soát các tệp cấu hình của bài bằng công cụ thật. Tệp <code>05-check-config.mjs</code> (lưu thêm <code>release-image.sh</code> ở mục cuongthai.com trước khi chạy):</p>
<pre><code class="language-javascript">// Soát các tệp cấu hình in trong bài bằng công cụ THẬT có trên máy soạn.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import yaml from 'js-yaml';

const dir = 'chay/dso-5-1-neu-da-hoc-docker';
for (const f of ['policy.yml', 'image-gate.yml', 'trivyignore.yaml']) {
  console.log(&#96;js-yaml &#36;{f.padEnd(17)} khoá cấp cao: &#36;{Object.keys(yaml.load(fs.readFileSync(&#96;&#36;{dir}/&#36;{f}&#96;, 'utf8'))).join(', ')}&#96;);
}
for (const [cmd, args] of [['actionlint', ['-no-color', &#96;&#36;{dir}/image-gate.yml&#96;]], ['shellcheck', [&#96;&#36;{dir}/release-image.sh&#96;]]]) {
  const r = spawnSync(cmd, args, { encoding: 'utf8' });
  if (r.error) throw r.error;
  const out = (r.stdout + r.stderr).trim();
  if (out) console.log(out);
  console.log(&#96;&#36;{cmd} &#36;{args.at(-1).split('/').pop()}: exit &#36;{r.status}&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/dso-5-1-neu-da-hoc-docker/05-check-config.mjs; echo "exit $?"</code></pre>
<div class="out">js-yaml policy.yml        khoá cấp cao: block, warn, require_classes, block_end_of_life_os, max_exception_days, exceptions
js-yaml image-gate.yml    khoá cấp cao: name, on, permissions, jobs
js-yaml trivyignore.yaml  khoá cấp cao: vulnerabilities
actionlint image-gate.yml: exit 0
shellcheck release-image.sh: exit 0
exit 0</div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có runner GitHub, Docker hay Trivy) — trên máy bạn, cần thấy:</strong> <code>actionlint</code> chỉ chứng minh workflow đúng cú pháp, không chứng minh nó chạy được. Trên kho của bạn, đẩy một tag <code>v0.1.0</code> thì job <code>release</code> chạy, <code>list</code> và <code>rescan</code> bị bỏ qua; tới giờ hẹn thì ngược lại. Lịch chạy trên nhánh mặc định và có thể bị trễ. Đạt khi: một ảnh nền cũ có lỗi làm job đỏ ở bước cổng, và <code>released.json</code> có một mục thì ma trận sinh đúng một job. Lượt phát hành xanh có artifact <code>image-record-v0.1.0</code> chứa <code>report.json</code>, <code>sbom.cdx.json</code>, và trang tóm tắt hiện đúng một dòng <code>…@sha256:…</code>.</p></div>

<h3>Góc kẻ xấu: lừa cổng thay vì phá ảnh</h3>
<table><thead><tr><th>Mánh</th><th>Chuyện gì xảy ra</th><th>Cách phòng</th></tr></thead><tbody>
<tr><td>Thêm một dòng vào <code>.trivyignore</code>, hoặc thêm tệp <code>trivy.yaml</code>, ngay trong PR đưa lỗi vào</td><td>Máy quét tự nạp: phát hiện biến mất, hoặc bộ lọc bị đổi (ví dụ chỉ còn <code>CRITICAL</code>)</td><td>Cấm cả <code>.trivyignore</code> lẫn <code>trivy.yaml</code> (workflow trên, <code>release-image.sh</code> bên dưới; hai nơi này cấm luôn <code>.trivyignore.yaml</code>); bắt duyệt thư mục <code>security/</code></td></tr>
<tr><td>Sửa <code>policy.yml</code> cho <code>block</code> rỗng</td><td>Cổng xanh vĩnh viễn</td><td>Người được chỉ định duyệt mọi thay đổi chính sách và workflow</td></tr>
<tr><td>Dời tag sau khi đã quét</td><td>Quét một ảnh, chạy ảnh khác</td><td>Deploy theo digest; ký và xác minh ở <a href="/courses/devsecops/learn?lessonSlug=dso-7-3-cosign">bài 7.3</a></td></tr>
<tr><td>Đầu độc chính máy quét</td><td>Công cụ chạy cạnh bí mật của CI</td><td>Ghim SHA và phiên bản, cho job quét ít quyền nhất</td></tr>
</tbody></table>
<p><code>--ignorefile ""</code> <strong>không</strong> thay được việc cấm tệp: nó chỉ tắt tệp bỏ qua, còn <code>trivy.yaml</code> (mặc định của cờ <code>--config</code>) là tệp cấu hình riêng, đặt được cả <code>severity</code> và <code>ignore-unfixed</code>.</p>
<p><strong>Nếu… thì sao</strong> sếp bảo "tối nay phải ra bản, cổng đang đỏ"? Đừng tắt cổng. Ghi một ngoại lệ hạn ngắn, nêu lý do, để người có thẩm quyền duyệt. Cổng bị tắt thường không ai nhớ bật lại; ngoại lệ có hạn thì tự đòi.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Tuần đầu OJT, bạn hay gặp nhất là một job quét đỏ trên PR không đụng tới Dockerfile. Việc của bạn: đọc xem lỗ ở tầng nào, đã có bản vá chưa, ảnh nền mới nhất có sửa chưa, rồi báo đúng người. Đừng tự thêm ngoại lệ.</li>
<li>Cổng chỉ chặn một nhóm hẹp (thường là lỗi nặng có bản vá); phần còn lại là cảnh báo có chủ. <strong>Security champion</strong> (một dev làm đầu mối bảo mật của đội) rà ngoại lệ định kỳ.</li>
<li><strong>SLA vá</strong> (hạn cam kết phải xử lý theo mức độ) do công ty hoặc khách hàng quy định. Dự án outsourcing có thể phải theo checklist của khách: hỏi trước khi tự đặt số.</li>
<li>Mỗi bản phát hành lưu digest, SBOM và báo cáo quét. Khi khách hỏi "bản đang chạy có dính CVE này không", đội trả lời bằng tệp, không bằng trí nhớ. Đó cũng là bằng chứng cho các đợt đánh giá tuân thủ (chương 9).</li>
<li>Trên Jenkins, GitLab CI hay Azure Pipelines, ý tưởng giữ nguyên: một bước quét ghi báo cáo, một bước chấm trả mã thoát.</li>
</ul>

<h3>cuongthai.com hôm nay, và khi nào chưa cần</h3>
<p>cuongthai.com dựng ảnh ở máy nhà, đẩy lên registry, VPS chỉ kéo về và tráo; GitHub Actions chỉ chạy lint (soát lỗi viết mã) và typecheck (kiểm kiểu). Vậy chỗ đặt cổng không phải CI mà là <em>script deploy</em>. Hai bài học thật đã có sẵn: ngày 02/07/2026 production chạy một bản build cũ dựng dở (thiếu route, trả 404), và ngày 23/09/2026 script deploy đẩy <code>HEAD</code> lúc đẩy thay vì đúng commit đã deploy. Cả hai nhắc cùng một điều: <strong>chốt định danh ngay từ đầu và kiểm xem thứ đang chạy có đúng là nó không</strong>. Một bản nháp cho kiểu dựng tại máy (không phải script thật của web), tệp <code>release-image.sh</code>. Gõ nó ở gốc kho, nơi có thư mục <code>security/</code> (<code>gate.mjs</code>, <code>decide.mjs</code>, <code>policy.yml</code>); script dừng với mã 2 nếu thư mục đang đứng có tệp bỏ qua hay <code>trivy.yaml</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Dựng ở máy nhà: đẩy lên registry CHƯA phải là phát hành. Chỉ digest qua cổng mới được deploy.
set -euo pipefail

repo=&#36;{1:?cách dùng: release-image.sh &lt;repo-ảnh&gt; &lt;thư-mục-mã&gt;}
src=&#36;{2:?thiếu thư mục mã}
# Tệp có thể đổi kết quả quét: thấy trong thư mục ĐANG ĐỨNG là dừng
for f in .trivyignore .trivyignore.yaml trivy.yaml; do
  [ ! -e "$f" ] || { echo "không cho phép tệp $f" &gt;&amp;2; exit 2; }
done
[ -z "$(git -C "$src" status --porcelain)" ] || { echo "còn thay đổi chưa commit" &gt;&amp;2; exit 2; }
sha=$(git -C "$src" rev-parse --short=12 HEAD)   # chốt commit ngay từ đầu
tag="$repo:$sha"

docker build --pull -t "$tag" "$src"
docker push "$tag"
ref=$(docker image inspect --format '{{index .RepoDigests 0}}' "$tag")

trivy image --ignorefile "" --scanners vuln --format json --output report.json "$ref"
trivy image --format cyclonedx --output "sbom-$sha.cdx.json" "$ref"
node security/gate.mjs report.json "$ref"        # mã khác 0 thì set -e dừng ở đây

printf '%s&#92;n' "$ref" &gt; approved.ref              # bước deploy chỉ đọc tệp này</code></pre>
<p>Muốn biết container đang chạy ứng với digest nào, trên máy chủ gõ:</p>
<pre><code class="language-bash">id=$(docker inspect --format '{{.Image}}' labflow-api)
docker image inspect --format '{{json .RepoDigests}}' "$id"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không dùng Docker, không có Trivy) — trên máy bạn, cần thấy:</strong> thay <code>labflow-api</code> bằng tên container của bạn. Lệnh thứ hai in một mảng địa chỉ <code>repo@sha256:…</code>; ảnh chỉ dựng tại chỗ, chưa từng đẩy hay kéo, thì mảng có thể rỗng. Đạt khi: digest in ra trùng với dòng trong <code>approved.ref</code>.</p></div>
<p><strong>Khi nào chưa cần:</strong> một người, một VPS, một ảnh thì chưa cần sổ phát hành hay công cụ gom cảnh báo. Đủ dùng là: script deploy có cổng, lưu <code>approved.ref</code>, và một lịch hằng tuần quét lại đúng digest đó. Đáng nâng lên khi có nhiều dịch vụ, nhiều người deploy, hoặc khách hàng đòi bằng chứng.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1 (intern/fresher). "Ảnh đã quét sạch lúc build, sao phải quét lại?"</strong> Trả lời mẫu: vì kết quả quét phụ thuộc dữ liệu lỗ hổng tại ngày quét; tư vấn mới công bố làm ảnh cũ thành có lỗ dù không đổi byte nào. <em>Hỏi tiếp:</em> "Quét lại cái gì?" — đúng digest đang chạy và bản quay lui. <em>Lỗi hay gặp:</em> "quét lại nhánh main là được".</p>
<p><strong>2 (fresher). "Bạn đặt cổng quét ảnh thế nào để đội không tắt nó?"</strong> Chặn hẹp (nặng và có bản vá), còn lại cảnh báo; ngoại lệ có lý do, chủ, người duyệt, hạn. <em>Hỏi tiếp:</em> "Vì sao không chặn mọi HIGH trở lên?" — vì lỗ chưa có bản vá thì dev không làm gì được, cổng đỏ mãi và bị vô hiệu. <em>Lỗi hay gặp:</em> chỉ nói "dùng Trivy" mà không nói luật.</p>
<p><strong>3 (1–2 năm). "<code>--ignore-unfixed</code> có rủi ro gì?"</strong> Nó giấu cả lỗ CRITICAL chưa hoặc sẽ không được vá. <em>Hỏi tiếp:</em> "Vậy xử lý chúng ra sao?" — theo dõi riêng, xét khả năng khai thác, đổi ảnh nền hoặc gỡ gói, nhận rủi ro có hạn. <em>Lỗi hay gặp:</em> coi "chưa có bản vá" là "không sao".</p>
<p><strong>4 (3 năm trở lên). "Khách báo một CVE mới. Trong một giờ, làm sao biết dịch vụ nào bị?"</strong> Tra SBOM đã lưu theo digest, đối chiếu với danh sách digest đang chạy, rồi mới xét khả năng chạm tới và lên kế hoạch vá. <em>Hỏi tiếp:</em> "Nếu không có SBOM?" — phải kéo từng ảnh về quét, chậm và dễ sót bản không ai nhớ. <em>Lỗi hay gặp:</em> đi tìm trong <code>package.json</code> trên <code>main</code>, bỏ sót gói hệ điều hành và bản cũ đang chạy.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy lại chạy thử 1 và 3. Ghi hai digest và nói vì sao chúng khác nhau.</li>
<li>Trong <code>policy.yml</code>, đổi <code>expires</code> thành <code>2027-03-01</code> rồi chạy cổng ngày <code>2026-12-01</code>. Xem mã thoát, giải thích, rồi sửa lại.</li>
<li>Thêm vào <code>advisories.json</code> một tư vấn <code>DEMO-2026-0106</code> cho <code>demo-tar</code>, đặt <code>severity</code> là <code>CRITICAL</code>, <code>fixed</code> rỗng, <code>published</code> là <code>2026-12-09</code>. Chạy <code>03-rescan.mjs 2026-12-09</code>.</li>
<li>Thêm vào <code>images.json</code> một bản <code>1.1.2</code> chép từ <code>1.1.1</code> rồi nâng <code>demo-router</code> lên <code>4.2.0</code>, đổi bản <code>running</code> trong <code>releases.json</code>, quét lại.</li>
</ol><p><strong>Đạt khi:</strong> bước 2 in <code>CỔNG: LỖI</code> và <code>exit 2</code>; bước 3 mở việc <code>DEMO-2026-0106</code> cho cả hai bản; sau bước 4 bản <code>running</code> chỉ còn mục chặn từ <code>0106</code>, mục <code>0105</code> đã hết.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Digest (mã băm của ảnh)</span><span class="v">Định danh không đổi của đúng một ảnh.</span></div>
<div class="kv"><span class="k">Gate (cổng chặn)</span><span class="v">Bước trả lời được đi tiếp hay không bằng mã thoát.</span></div>
<div class="kv"><span class="k">Policy (chính sách)</span><span class="v">Bộ luật có phiên bản mà cổng áp dụng.</span></div>
<div class="kv"><span class="k">Exception (ngoại lệ)</span><span class="v">Nhận rủi ro có lý do, người duyệt và ngày hết hạn.</span></div>
<div class="kv"><span class="k">Fail closed (hỏng thì đóng)</span><span class="v">Không đủ dữ liệu thì không cho qua.</span></div>
<div class="kv"><span class="k">EOSL (hết hỗ trợ)</span><span class="v">Bản hệ điều hành không còn được vá.</span></div>
<div class="kv"><span class="k">Rescan (quét lại)</span><span class="v">Chấm lại bản đã phát hành bằng dữ liệu hôm nay.</span></div>
<div class="kv"><span class="k">SBOM (bảng kê thành phần)</span><span class="v">Danh sách gói của một bản, để tra khi có CVE mới.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Máy quét ghi sự thật, chính sách quyết định, cổng trả mã thoát 0, 1 hoặc 2.</li>
<li>Không đặt mã thoát thì lượt quét đầy CRITICAL vẫn xanh.</li>
<li><code>--ignore-unfixed</code> giấu cả lỗ nghiêm trọng chưa có bản vá.</li>
<li>Chấm và deploy cùng một digest; báo cáo thiếu hay sai ảnh thì đóng cổng.</li>
<li>Ngoại lệ phải có chủ, người duyệt và ngày hết hạn.</li>
<li>Quét lại mỗi bản đang chạy và bản quay lui, vì tư vấn mới đến sau khi giao hàng.</li>
</ul>
<a class="link-card" href="https://trivy.dev/docs/latest/guide/configuration/filtering/" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">Trivy — Filtering</span><span class="lc-sub">--severity, --ignore-unfixed, .trivyignore và ngoại lệ có hạn.</span></span>
</a>
<a class="link-card" href="https://trivy.dev/docs/latest/guide/references/configuration/cli/trivy_image/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Trivy — trivy image reference</span><span class="lc-sub">Mọi cờ của lệnh quét ảnh, gồm --exit-code và --exit-on-eol.</span></span>
</a>
<a class="link-card" href="https://trivy.dev/docs/latest/guide/target/sbom/" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">Trivy — SBOM scanning</span><span class="lc-sub">Quét lại từ CycloneDX hoặc SPDX mà không cần ảnh.</span></span>
</a>
<a class="link-card" href="https://github.com/aquasecurity/trivy-action" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">aquasecurity/trivy-action</span><span class="lc-sub">Các tham số của action dùng trong workflow.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-69fq-xp46-6x23" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">GHSA-69fq-xp46-6x23</span><span class="lc-sub">Vụ Trivy tháng 3/2026: phạm vi ảnh hưởng và cách khắc phục.</span></span>
</a>
<a class="link-card" href="https://docs.docker.com/reference/cli/docker/buildx/build/" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">docker buildx build</span><span class="lc-sub">Ý nghĩa của --pull và --no-cache.</span></span>
</a>
<a class="link-card" href="https://logging.apache.org/log4j/2.x/security.html" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Apache Log4j security</span><span class="lc-sub">Trang chính thức về CVE-2021-44228.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.2 — Trivy in CI: image, filesystem and config scans with gates|||5.2 — Trivy trong CI: quét image, filesystem và cấu hình có cổng chặn",
      slug: "dso-5-2-trivy-ci",
      type: "LESSON",
      isFreePreview: true,
      description: "Quét image, thư mục mã và cấu hình bằng Trivy trong CI: cổng theo mức nghiêm trọng và bản vá, cache CSDL lỗ hổng có kiểm độ tươi, xuất SARIF và quét lại image đang chạy mỗi đêm.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.2 · Trivy in CI</span>
<h2>One tool, three scan targets: you can trust the gate only when you know what it reads, what it blocks and how fresh its data is</h2>
<p class="lead">Lesson 5.1 built the "law" of an image gate. This lesson goes into <strong>Trivy</strong> itself: scanning an image, a filesystem (your source folder) and config (configuration files); blocking by severity and fix availability; caching the vulnerability database; exporting SARIF; and rescanning every night exactly the images that are running. Afterwards you can write a Trivy workflow for a Node project and point at the places where it goes "falsely green".</p>

<h3>What you already have, and what this lesson adds</h3>
<div class="callout ok"><p>↪ Covered in <a href="/courses/docker/learn?lessonSlug=dk-6-5-quet-chuoi-cung-ung">Docker 6.5 — Vulnerability scanning, SBOM and the supply chain</a>: an <strong>image</strong> (a sealed bundle of a slim operating system, a runtime and your code) holds a lot of software you did not write; a scanner matches the package list against a vulnerability database.</p></div>
<div class="callout ok"><p>↪ Covered in <a href="/courses/github-actions/learn?lessonSlug=ga-14-2-bao-mat-chuoi-cung-ung">GitHub Actions 14.2 — Supply chain security</a>: <strong>SARIF</strong> (a standard JSON format for analysis results), once uploaded, becomes code scanning alerts (GitHub's alert view) and a check on the PR (pull request).</p></div>
<p>Inside this course, <a href="/courses/devsecops/learn?lessonSlug=dso-5-1-neu-da-hoc-docker">lesson 5.1</a> built the policy gate, expiring exceptions and the idea of rescanning; <a href="/courses/devsecops/learn?lessonSlug=dso-4-2-osv">lesson 4.2</a> compared <code>trivy fs</code> with other dependency scanners; <a href="/courses/devsecops/learn?lessonSlug=dso-3-3-codeql">lesson 3.3</a> opened up a SARIF file. This lesson does not repeat them. It answers five operating questions:</p>
<table><thead><tr><th>Question</th><th>Why it goes wrong</th></tr></thead><tbody>
<tr><td>What does each scan target see?</td><td>People think scanning the source folder scanned the image.</td></tr>
<tr><td>Which flags make a gate?</td><td>The pipeline is green despite severe findings.</td></tr>
<tr><td>Where does the vulnerability database come from and how is it kept?</td><td>A stale cache blinds the scanner while it stays green.</td></tr>
<tr><td>How do results reach the Security tab?</td><td>One config line turns the gate red on a low finding, or closes alerts by itself.</td></tr>
<tr><td>Who rescans what is running?</td><td>The "released" list drifts from what actually runs.</td></tr>
</tbody></table>

<h3>One tool, three targets: each looks at something else</h3>
<p>Picture a kitchen: <code>trivy fs</code> reads the <em>ingredient order slip</em> (the lockfile). <code>trivy image</code> opens the <em>packed lunch box</em> and looks at what is really inside. <code>trivy config</code> reads the <em>kitchen rules</em> (Dockerfile, Terraform, Kubernetes YAML) looking for dangerous practice, no dish required.</p>
<table><thead><tr><th>Command</th><th>Reads</th><th>Scanners on by default</th><th>Does not see</th></tr></thead><tbody>
<tr><td><code>trivy fs .</code></td><td>The source folder: lockfiles such as <code>package-lock.json</code>, and files searched for secrets</td><td><code>vuln</code>, <code>secret</code></td><td>OS packages of the base image</td></tr>
<tr><td><code>trivy image REF</code></td><td>A built image: its OS packages and language packages</td><td><code>vuln</code>, <code>secret</code></td><td>How you wrote the Dockerfile (by default)</td></tr>
<tr><td><code>trivy config .</code></td><td>Dockerfile, Terraform, Kubernetes, Helm… looking for <em>misconfiguration</em></td><td>Config checks only; it has no <code>--scanners</code> flag</td><td>Library vulnerabilities</td></tr>
</tbody></table>
<p>Per the documentation, <code>image</code> and <code>fs</code> do <strong>not</strong> check misconfigurations unless you turn that on. Add <code>misconfig</code> to <code>--scanners</code>, or run <code>trivy config</code> separately.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">PR</span><div class="lz-nbody"><div class="lz-ntitle">fs + config</div><div class="lz-nsub">No image build needed, early feedback for the author.</div></div></div>
<div class="lz-node"><span class="lz-badge">main</span><div class="lz-nbody"><div class="lz-ntitle">the image just built</div><div class="lz-nsub">Includes the base image. This is what is about to ship.</div></div></div>
<div class="lz-node"><span class="lz-badge">night</span><div class="lz-nbody"><div class="lz-ntitle">images that are running</div><div class="lz-nsub">New vulnerability data, old image.</div></div></div>
</div>

<h3>Set up the workbench</h3>
<p>You need Node 22 or newer and the lab from <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">lesson 0.1</a>. The runnable part needs neither Docker nor Trivy. On Windows, work inside WSL.</p>
<pre><code class="language-bash">mkdir -p t52/chay/dso-5-2-trivy-ci/labflow t52/tmp/t52
cd t52
npm init -y
npm install js-yaml@4</code></pre>
<p>Save every file below into <code>chay/dso-5-2-trivy-ci/</code> and always run commands from <code>t52/</code>. The <code>.sh</code> files need <code>chmod +x chay/dso-5-2-trivy-ci/*.sh</code> once. <strong>The scanner here is a simulation</strong>: the <code>demo-…</code> packages and <code>DEMO-2026-…</code> IDs are made up. It keeps the fact that three targets read three different things, and a few Trivy flags; it downloads no database, scans no secrets, and has a single config rule. Program messages are in Vietnamese: <code>đọc N gói</code> = read N packages, <code>tổng: N phát hiện</code> = total N findings, <code>chưa có bản vá</code> = no fix yet, <code>cổng</code> = gate, <code>LỖI</code> = error.</p>
<p>Four files of the LabFlow sample project (put them in <code>labflow/</code>). <code>package.json</code>:</p>
<pre><code class="language-json">{
  "name": "labflow-api",
  "version": "1.0.0",
  "private": true,
  "dependencies": { "demo-router": "^4.1.0", "demo-pdf": "^2.0.0" },
  "devDependencies": { "demo-testkit": "^1.4.0" }
}</code></pre>
<p>The <strong>lockfile</strong> (records the exact installed versions) <code>package-lock.json</code>; <code>demo-testkit</code> is used only in development (<code>dev</code>):</p>
<pre><code class="language-json">{
  "name": "labflow-api",
  "lockfileVersion": 3,
  "packages": {
    "": { "name": "labflow-api" },
    "node_modules/demo-router": { "version": "4.1.0" },
    "node_modules/demo-pdf": { "version": "2.0.0" },
    "node_modules/demo-testkit": { "version": "1.4.0", "dev": true }
  }
}</code></pre>
<p><code>Dockerfile</code> (note: there is no <code>USER</code> line):</p>
<pre><code class="language-text">FROM node:22-bookworm-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY . .
CMD ["node", "server.js"]</code></pre>
<p><code>docker-compose.yml</code> (deliberately publishes the PostgreSQL port):</p>
<pre><code class="language-yaml">services:
  db:
    image: postgres:17
    ports:
      - "5432:5432"</code></pre>
<p>Two files go directly into <code>chay/dso-5-2-trivy-ci/</code>. <code>image.json</code> is the "inside" of the built image; note that <code>demo-glob</code> is not in the lockfile because it ships with the base image:</p>
<pre><code class="language-json">{
  "os": { "demo-libssl": "3.0.1", "demo-zlib": "1.2.0" },
  "npm": { "demo-router": "4.1.0", "demo-pdf": "2.0.0", "demo-glob": "9.0.0" }
}</code></pre>
<p><code>advisories.json</code> holds the <strong>security advisories</strong> (a notice saying which package below which version is affected). <code>published</code> is when the flaw was announced, <code>fixPublished</code> when a fix appeared:</p>
<pre><code class="language-json">[
  { "id": "DEMO-2026-0201", "pkg": "demo-router",  "severity": "CRITICAL", "fixed": "4.2.0", "published": "2026-11-20", "fixPublished": "2026-11-20" },
  { "id": "DEMO-2026-0202", "pkg": "demo-testkit", "severity": "HIGH",     "fixed": "1.5.0", "published": "2026-11-21", "fixPublished": "2026-11-21" },
  { "id": "DEMO-2026-0203", "pkg": "demo-libssl",  "severity": "CRITICAL", "fixed": "3.0.2", "published": "2026-11-25", "fixPublished": "2026-11-25" },
  { "id": "DEMO-2026-0204", "pkg": "demo-zlib",    "severity": "HIGH",     "fixed": "1.2.1", "published": "2026-11-26", "fixPublished": "2026-12-08" },
  { "id": "DEMO-2026-0205", "pkg": "demo-glob",    "severity": "MEDIUM",   "fixed": "9.0.1", "published": "2026-11-27", "fixPublished": "2026-11-27" },
  { "id": "DEMO-2026-0206", "pkg": "demo-pdf",     "severity": "LOW",      "fixed": "2.1.0", "published": "2026-11-28", "fixPublished": "2026-11-28" },
  { "id": "DEMO-2026-0207", "pkg": "demo-libssl",  "severity": "HIGH",     "fixed": "3.0.2", "published": "2026-12-07", "fixPublished": "2026-12-07" }
]</code></pre>
<p>The simulated scanner, <code>trivy-sim.mjs</code>:</p>
<pre><code class="language-javascript">// A small SIMULATION of &#96;trivy image | fs | config&#96;. NOT Trivy.
// Kept: each target reads different things; --severity, --ignore-unfixed, --exit-code; TRIVY_SEVERITY.
// Skipped: database download, secret scanning, every config rule except one about USER.
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';

const here = import.meta.dirname;
const read = (f) =&gt; JSON.parse(fs.readFileSync(f, 'utf8'));
const ALL = 'UNKNOWN,LOW,MEDIUM,HIGH,CRITICAL';
const { values: o, positionals: [target] } = parseArgs({
  allowPositionals: true,
  options: {
    severity: { type: 'string' }, 'exit-code': { type: 'string' }, 'ignore-unfixed': { type: 'boolean' },
    'include-dev-deps': { type: 'boolean' }, format: { type: 'string', default: 'table' }, output: { type: 'string' },
    dir: { type: 'string', default: path.join(here, 'labflow') }, date: { type: 'string', default: '2026-12-01' },
  },
});
// Real Trivy: &#96;config&#96; does not have these two flags
if (target === 'config' &amp;&amp; (o['ignore-unfixed'] || o['include-dev-deps'])) {
  console.error('LỖI: trivy config không có cờ --ignore-unfixed / --include-dev-deps');
  process.exit(2);
}
const severity = (o.severity ?? process.env.TRIVY_SEVERITY ?? ALL).split(',');
const advisories = read(path.join(here, 'advisories.json')).filter((a) =&gt; a.published &lt;= o.date);
const older = (a, b) =&gt; a.localeCompare(b, 'en', { numeric: true }) &lt; 0; // only right for x.y.z

function vulns(pkgs) {
  const found = [];
  for (const a of advisories) {
    const version = pkgs[a.pkg];
    const fixed = a.fixPublished &lt;= o.date ? a.fixed : '';
    if (!version || (fixed &amp;&amp; !older(version, fixed))) continue;
    found.push({ VulnerabilityID: a.id, PkgName: a.pkg, InstalledVersion: version, FixedVersion: fixed, Severity: a.severity });
  }
  return found.filter((v) =&gt; severity.includes(v.Severity) &amp;&amp; (!o['ignore-unfixed'] || v.FixedVersion));
}
const pkgResult = (Target, Class, pkgs) =&gt; ({
  Target, Class, Packages: Object.entries(pkgs).map(([Name, Version]) =&gt; ({ Name, Version })), Vulnerabilities: vulns(pkgs),
});

let Results;
if (target === 'fs') {
  const lock = read(path.join(o.dir, 'package-lock.json'));
  const pkgs = {};
  for (const [key, p] of Object.entries(lock.packages)) {
    if (key &amp;&amp; (o['include-dev-deps'] || !p.dev)) pkgs[key.split('node_modules/').pop()] = p.version;
  }
  Results = [pkgResult('package-lock.json', 'lang-pkgs', pkgs)];
} else if (target === 'image') {
  const inv = read(path.join(here, 'image.json'));
  Results = [pkgResult('demo-os', 'os-pkgs', inv.os), pkgResult('Node.js', 'lang-pkgs', inv.npm)];
} else if (target === 'config') {
  const users = [...fs.readFileSync(path.join(o.dir, 'Dockerfile'), 'utf8').matchAll(/^USER&#92;s+(&#92;S+)/gim)];
  const last = users.at(-1)?.[1].split(':')[0];
  const bad = !last || last === 'root' || last === '0';
  Results = [{
    Target: 'Dockerfile', Class: 'config',
    Misconfigurations: bad &amp;&amp; severity.includes('HIGH')
      ? [{ ID: 'DS002', Severity: 'HIGH', Title: 'container chạy bằng root (thiếu USER không phải root)', Status: 'FAIL' }] : [],
  }];
} else {
  console.error('cách dùng: trivy-sim.mjs image|fs|config [cờ]');
  process.exit(2);
}

const findings = Results.flatMap((r) =&gt; r.Vulnerabilities ?? r.Misconfigurations);
if (o.format === 'json') {
  fs.writeFileSync(o.output, JSON.stringify({ SchemaVersion: 2, ArtifactName: target, Results }, null, 2));
} else {
  console.log(&#96;MÔ PHỎNG trivy &#36;{target} (không phải Trivy thật)&#96;);
  for (const r of Results) {
    console.log(&#96;  &#36;{r.Target} [&#36;{r.Class}]&#36;{r.Packages ? &#96; đọc &#36;{r.Packages.length} gói&#96; : ''}&#96;);
    for (const v of r.Vulnerabilities ?? []) {
      console.log(&#96;    &#36;{v.VulnerabilityID} &#36;{v.Severity.padEnd(8)} &#36;{v.PkgName.padEnd(12)} &#36;{v.InstalledVersion} -&gt; &#36;{v.FixedVersion || '(chưa có bản vá)'}&#96;);
    }
    for (const m of r.Misconfigurations ?? []) console.log(&#96;    &#36;{m.ID} &#36;{m.Severity.padEnd(8)} &#36;{m.Title}&#96;);
  }
  console.log(&#96;  tổng: &#36;{findings.length} phát hiện&#96;);
}
const code = Number(o['exit-code'] ?? process.env.TRIVY_EXIT_CODE ?? 0);
process.exitCode = findings.length ? code : 0;</code></pre>

<h3>Run 1: one project, three different answers</h3>
<pre><code class="language-bash">#!/usr/bin/env bash
# One project, three scan targets. No flags at all.
sim="node chay/dso-5-2-trivy-ci/trivy-sim.mjs"
for target in fs image config; do
  $sim "$target"
  echo "exit $?"
done
echo '--- fs thêm --include-dev-deps'
$sim fs --include-dev-deps
echo "exit $?"</code></pre>
<pre><code class="language-bash">./chay/dso-5-2-trivy-ci/01-three-targets.sh</code></pre>
<div class="out">MÔ PHỎNG trivy fs (không phải Trivy thật)
  package-lock.json [lang-pkgs] đọc 2 gói
    DEMO-2026-0201 CRITICAL demo-router  4.1.0 -&gt; 4.2.0
    DEMO-2026-0206 LOW      demo-pdf     2.0.0 -&gt; 2.1.0
  tổng: 2 phát hiện
exit 0
MÔ PHỎNG trivy image (không phải Trivy thật)
  demo-os [os-pkgs] đọc 2 gói
    DEMO-2026-0203 CRITICAL demo-libssl  3.0.1 -&gt; 3.0.2
    DEMO-2026-0204 HIGH     demo-zlib    1.2.0 -&gt; (chưa có bản vá)
  Node.js [lang-pkgs] đọc 3 gói
    DEMO-2026-0201 CRITICAL demo-router  4.1.0 -&gt; 4.2.0
    DEMO-2026-0205 MEDIUM   demo-glob    9.0.0 -&gt; 9.0.1
    DEMO-2026-0206 LOW      demo-pdf     2.0.0 -&gt; 2.1.0
  tổng: 5 phát hiện
exit 0
MÔ PHỎNG trivy config (không phải Trivy thật)
  Dockerfile [config]
    DS002 HIGH     container chạy bằng root (thiếu USER không phải root)
  tổng: 1 phát hiện
exit 0
--- fs thêm --include-dev-deps
MÔ PHỎNG trivy fs (không phải Trivy thật)
  package-lock.json [lang-pkgs] đọc 3 gói
    DEMO-2026-0201 CRITICAL demo-router  4.1.0 -&gt; 4.2.0
    DEMO-2026-0202 HIGH     demo-testkit 1.4.0 -&gt; 1.5.0
    DEMO-2026-0206 LOW      demo-pdf     2.0.0 -&gt; 2.1.0
  tổng: 3 phát hiện
exit 0</div>
<p>Read it block by block:</p>
<ul>
<li><code>fs</code> read 2 packages. <code>demo-testkit</code> was skipped as a dev dependency. Real Trivy also skips npm dev dependencies by default; <code>--include-dev-deps</code> turns them on (only on <code>fs</code>/<code>repo</code>, documented for npm, yarn, gradle).</li>
<li><code>image</code> sees two things <code>fs</code> cannot: OS packages, and the base image's <code>demo-glob</code>.</li>
<li><code>config</code> talks only about the Dockerfile: the container runs as <strong>root</strong> (the all-powerful account).</li>
<li>Not one line about <code>docker-compose.yml</code>. This is not a quirk of the simulation: the list of file types in the Trivy documentation (read on 9 December 2026) <strong>does not include Docker Compose</strong>. An exposed PostgreSQL port needs another tool or your own rule (<a href="/courses/devsecops/learn?lessonSlug=dso-5-3-iac">lesson 5.3</a>, <a href="/courses/devsecops/learn?lessonSlug=dso-9-1-opa">lesson 9.1</a>).</li>
<li>All four runs ended with <code>exit 0</code>. The <strong>exit code</strong> (the number a program returns; 0 means "fine") was never switched on.</li>
</ul>
<div class="callout warn"><p><strong>What if</strong> a university team project only runs <code>trivy fs</code> and writes "the image was security scanned"? That sentence is false: nobody looked at the base image. At the defence, "what about OS flaws inside the image?" has no answer.</p></div>

<h3>The blocking level: how severe, and can it be fixed</h3>
<p>A <strong>gate</strong> is a step that stops the pipeline. With Trivy it is assembled from a few flags:</p>
<table><thead><tr><th>Flag</th><th>Meaning</th><th>Exists on</th></tr></thead><tbody>
<tr><td><code>--severity HIGH,CRITICAL</code></td><td>Consider only these <strong>severities</strong>. The default is all five: UNKNOWN, LOW, MEDIUM, HIGH, CRITICAL.</td><td>image, fs, config</td></tr>
<tr><td><code>--ignore-unfixed</code></td><td>Keep only flaws that <strong>already have a fix</strong>. Every "unfixed" status is dropped (see just below).</td><td>image, fs (config <em>does not have it</em>)</td></tr>
<tr><td><code>--exit-code N</code></td><td>If findings remain after filtering, exit with N.</td><td>image, fs, config</td></tr>
<tr><td><code>--exit-on-eol N</code></td><td>Exit N when the base OS is end-of-life (EOL). In the v0.70.0 source this check comes before <code>--exit-code</code>.</td><td>image</td></tr>
</tbody></table>
<p>Why does <code>config</code> lack <code>--ignore-unfixed</code>? A misconfiguration needs no vendor patch: you can edit the file yourself. So a config gate filters by severity only.</p>
<p><strong><code>--ignore-unfixed</code> hides more than its name says.</strong> According to Trivy's filtering documentation it is shorthand for <code>--ignore-status affected,will_not_fix,fix_deferred,end_of_life</code>. So besides flaws still waiting for a patch (<code>affected</code>), it also hides flaws the vendor says it <em>will not fix</em> (<code>will_not_fix</code>), postponed ones (<code>fix_deferred</code>) and packages that are <em>out of support</em> (<code>end_of_life</code>). For <code>will_not_fix</code> and <code>end_of_life</code>, waiting brings no patch: change the base image (or replace the package), or record the risk with an owner and a review date. For a narrower filter use <code>--ignore-status</code>; for example <code>--ignore-status affected,fix_deferred</code> leaves the other two groups visible. Which statuses exist depends on the operating system: according to the same page, RHEL has all of the above; Debian has <code>fixed</code>, <code>affected</code>, <code>fix_deferred</code> and <code>end_of_life</code>; many others have only <code>fixed</code> and <code>affected</code>.</p>
<p>Which number for <code>N</code>? A tip: do not use 1. When the tool itself fails (for example the database download breaks) it also exits non-zero. A dedicated code, here 5, tells you at a glance "vulnerability found" versus "scanner broke".</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Three gates. Code 5 = "findings", so it is not confused with the tool's own errors.
sim="node chay/dso-5-2-trivy-ci/trivy-sim.mjs"
$sim fs --severity HIGH,CRITICAL --ignore-unfixed --exit-code 5
echo "cổng fs: exit $?"
$sim image --severity HIGH,CRITICAL --ignore-unfixed --exit-code 5
echo "cổng image: exit $?"
$sim config --severity HIGH,CRITICAL --exit-code 5
echo "cổng config: exit $?"
$sim config --ignore-unfixed
echo "config kèm cờ lạ: exit $?"</code></pre>
<pre><code class="language-bash">./chay/dso-5-2-trivy-ci/02-gates.sh</code></pre>
<div class="out">MÔ PHỎNG trivy fs (không phải Trivy thật)
  package-lock.json [lang-pkgs] đọc 2 gói
    DEMO-2026-0201 CRITICAL demo-router  4.1.0 -&gt; 4.2.0
  tổng: 1 phát hiện
cổng fs: exit 5
MÔ PHỎNG trivy image (không phải Trivy thật)
  demo-os [os-pkgs] đọc 2 gói
    DEMO-2026-0203 CRITICAL demo-libssl  3.0.1 -&gt; 3.0.2
  Node.js [lang-pkgs] đọc 3 gói
    DEMO-2026-0201 CRITICAL demo-router  4.1.0 -&gt; 4.2.0
  tổng: 2 phát hiện
cổng image: exit 5
MÔ PHỎNG trivy config (không phải Trivy thật)
  Dockerfile [config]
    DS002 HIGH     container chạy bằng root (thiếu USER không phải root)
  tổng: 1 phát hiện
cổng config: exit 5
LỖI: trivy config không có cờ --ignore-unfixed / --include-dev-deps
config kèm cờ lạ: exit 2</div>
<p>All three gates are red, as intended. Note the image gate: <code>demo-zlib</code> (HIGH, no fix) does <em>not</em> turn it red, because <code>--ignore-unfixed</code> hid it. The risk remains; <a href="/courses/devsecops/learn?lessonSlug=dso-5-1-neu-da-hoc-docker">lesson 5.1</a> discussed how to track it. Last line: a flag that does not exist on <code>config</code> is an error, not a clean scan (code 2 belongs to the simulation).</p>
<p>Now fix two things and rescan. We fix a copy so the original project stays intact:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Fix a COPY, then rerun the fs and config gates.
set -u
sim="node chay/dso-5-2-trivy-ci/trivy-sim.mjs"
rm -rf tmp/t52/fixed
mkdir -p tmp/t52
cp -R chay/dso-5-2-trivy-ci/labflow tmp/t52/fixed
# bump demo-router in the lockfile (real project: npm install demo-router@4.2.0)
node -e '
const fs = require("node:fs");
const file = "tmp/t52/fixed/package-lock.json";
const lock = JSON.parse(fs.readFileSync(file, "utf8"));
lock.packages["node_modules/demo-router"].version = "4.2.0";
fs.writeFileSync(file, JSON.stringify(lock, null, 2));
'
# add USER node before the CMD line
node -e '
const fs = require("node:fs");
const file = "tmp/t52/fixed/Dockerfile";
fs.writeFileSync(file, fs.readFileSync(file, "utf8").replace("CMD ", "USER node&#92;nCMD "));
'
$sim fs --dir tmp/t52/fixed --severity HIGH,CRITICAL --ignore-unfixed --exit-code 5
echo "cổng fs: exit $?"
$sim config --dir tmp/t52/fixed --severity HIGH,CRITICAL --exit-code 5
echo "cổng config: exit $?"</code></pre>
<pre><code class="language-bash">./chay/dso-5-2-trivy-ci/03-fix.sh</code></pre>
<div class="out">MÔ PHỎNG trivy fs (không phải Trivy thật)
  package-lock.json [lang-pkgs] đọc 2 gói
  tổng: 0 phát hiện
cổng fs: exit 0
MÔ PHỎNG trivy config (không phải Trivy thật)
  Dockerfile [config]
  tổng: 0 phát hiện
cổng config: exit 0</div>
<p>That is the life of a finding: <strong>found → fixed → rescanned → green</strong>. For an image, fixing means building a new image, often on a newer base.</p>
<div class="callout ok"><p>For Node developers: a flaw in a package you declare is fixed by upgrading and committing the lockfile; a flaw in a base image package is fixed by changing the <code>FROM</code> line. Upgrading in <code>package.json</code> never touches OS packages.</p></div>

<h3>Swallowed exit codes: the gate is red, the step is green</h3>
<p>CI does not read the result table. It looks only at the step's exit code. In a shell, some spellings lose that code. <code>fake-scan.sh</code> plays a scanner that just found something:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# fake scanner: print one finding, exit 5
echo 'DEMO-2026-0201 CRITICAL demo-router'
exit 5</code></pre>
<p><code>04-swallow.sh</code> runs it four ways. <code>tee</code> prints and writes to a file at once; <code>pipefail</code> is the option "if one stage of a command pipeline fails, the whole pipeline fails":</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Four ways to write the scan step in CI. Run by REAL bash.
cd chay/dso-5-2-trivy-ci || exit 1
mkdir -p ../../tmp/t52
log=../../tmp/t52/scan.log

try() {
  local title=$1 script=$2
  shift 2
  bash "$@" -c "$script" &gt;/dev/null 2&gt;&amp;1
  echo "$title -&gt; bước thoát $?"
}
try 'bash -e,           ./fake-scan.sh            ' "./fake-scan.sh" -e
try 'bash -e,           ./fake-scan.sh | tee log  ' "./fake-scan.sh | tee $log" -e
try 'bash -eo pipefail, ./fake-scan.sh | tee log  ' "./fake-scan.sh | tee $log" -eo pipefail
try 'bash -eo pipefail, ./fake-scan.sh || true    ' "./fake-scan.sh || true" -eo pipefail</code></pre>
<pre><code class="language-bash">./chay/dso-5-2-trivy-ci/04-swallow.sh</code></pre>
<div class="out">bash -e,           ./fake-scan.sh             -&gt; bước thoát 5
bash -e,           ./fake-scan.sh | tee log   -&gt; bước thoát 0
bash -eo pipefail, ./fake-scan.sh | tee log   -&gt; bước thoát 5
bash -eo pipefail, ./fake-scan.sh || true     -&gt; bước thoát 0</div>
<p>Per the GitHub Actions documentation, a Linux <code>run:</code> step with <em>no</em> <code>shell</code> uses <code>bash -e {0}</code>, while <code>shell: bash</code> uses <code>bash --noprofile --norc -eo pipefail {0}</code>. So the second line above is exactly the default trap.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "add <code>| tee</code> to keep the log" switches the gate off.</strong> <code>trivy … --exit-code 5 | tee scan.log</code> in a step without <code>shell</code> takes the exit code of <code>tee</code>, which is 0. <code>|| true</code> and <code>continue-on-error: true</code> also let it pass. Avoid it: use Trivy's <code>--output</code> to write files, or declare <code>shell: bash</code>; and deliberately push a flaw through once to see the gate really turn red.</p></div>

<h3>Exporting SARIF: results in the Security tab</h3>
<p>A text table in a log is gone after a few days. <code>--format sarif</code> writes a SARIF 2.1.0 file; the <code>github/codeql-action/upload-sarif</code> action uploads it so it becomes alerts with a state. In the Trivy v0.70.0 source, severities are converted like this:</p>
<table><thead><tr><th>Trivy severity</th><th>SARIF <code>level</code></th><th><code>security-severity</code> without a CVSS score</th></tr></thead><tbody>
<tr><td>CRITICAL</td><td>error</td><td>9.5</td></tr>
<tr><td>HIGH</td><td>error</td><td>8.0</td></tr>
<tr><td>MEDIUM</td><td>warning</td><td>5.5</td></tr>
<tr><td>LOW</td><td>note</td><td>2.0</td></tr>
<tr><td>UNKNOWN</td><td>note</td><td>0.0</td></tr>
</tbody></table>
<p><strong>CVSS</strong> is a 0–10 scale for how bad a vulnerability is. For library flaws, when the data source has a CVSS v3 score Trivy uses it instead of the table number. GitHub ranks <code>security-severity</code> over 9.0 as critical, 7.0–8.9 high, 4.0–6.9 medium, 0.1–3.9 low.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Scan to REPORT</span><span class="lz-d">All severities, SARIF format, never blocks.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Upload</span><span class="lz-d">One <code>category</code> (grouping label) per target.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Scan to BLOCK</span><span class="lz-d">Narrow: HIGH, CRITICAL, fixable, exit code 5.</span></div>
</div>
<p>Report first, block second. In the other order a red gate skips the upload (a step after a failed step does not run unless it has <code>if: &#36;{{ !cancelled() }}</code>), exactly when you most need to see the alerts.</p>

<h3>Try it: two SARIF traps</h3>
<p><strong>The severity trap.</strong> In <code>entrypoint.sh</code> of <code>trivy-action</code> v0.36.0, when <code>format: sarif</code> and <code>limit-severities-for-sarif</code> is not literally <code>true</code>, the script unsets <code>TRIVY_SEVERITY</code>: every severity counts. Simulating that exact branch, on the fixed copy (one LOW flaw left):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# SIMULATION of the SARIF branch in trivy-action v0.36.0's entrypoint.sh.
# Target: the copy fixed in step 3 (one LOW left). Run 03-fix.sh first.
sim="node chay/dso-5-2-trivy-ci/trivy-sim.mjs"

run() {
  local format=$1 limit=$2
  (
    export TRIVY_SEVERITY=HIGH,CRITICAL TRIVY_EXIT_CODE=1
    if [ "$format" = sarif ] &amp;&amp; [ "$limit" != true ]; then
      unset TRIVY_SEVERITY
    fi
    $sim fs --dir tmp/t52/fixed &gt;tmp/t52/run.txt
    code=$?
    echo "format=$format limit-severities-for-sarif=&#36;{limit:-(không đặt)} -&gt; $(grep 'tổng' tmp/t52/run.txt | xargs), exit $code"
  )
}
echo 'severity=HIGH,CRITICAL exit-code=1 trong cả ba lượt'
run table ''
run sarif ''
run sarif true</code></pre>
<pre><code class="language-bash">./chay/dso-5-2-trivy-ci/05-sarif-severity.sh</code></pre>
<div class="out">severity=HIGH,CRITICAL exit-code=1 trong cả ba lượt
format=table limit-severities-for-sarif=(không đặt) -&gt; tổng: 0 phát hiện, exit 0
format=sarif limit-severities-for-sarif=(không đặt) -&gt; tổng: 1 phát hiện, exit 1
format=sarif limit-severities-for-sarif=true -&gt; tổng: 0 phát hiện, exit 0</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — one step that both exports SARIF and acts as the gate.</strong> Put <code>format: sarif</code>, <code>severity: HIGH,CRITICAL</code> and <code>exit-code: '1'</code> in one step and a LOW flaw turns it red. The team concludes the gate "is broken" and disables it. Avoid it: separate report and block as above; if you really want filtered SARIF, set <code>limit-severities-for-sarif: true</code>.</p></div>
<p><strong>The category trap.</strong> Code scanning keeps one result set per tool + category pair; a new set replaces the old one. (Per the documentation, two files with the same pair in the <em>same</em> workflow are rejected; replacement happens across different runs or workflows.) <code>06-sarif.mjs</code>:</p>
<pre><code class="language-javascript">// SIMULATION: turn the JSON report into SARIF with Trivy v0.70.0's level table, then "upload" it like code scanning.
// Skipped: the source's real CVSS score (Trivy prefers it when present), alert fingerprints, branches and PRs.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const LEVEL = { CRITICAL: 'error', HIGH: 'error', MEDIUM: 'warning', LOW: 'note', UNKNOWN: 'note' };
const SCORE = { CRITICAL: '9.5', HIGH: '8.0', MEDIUM: '5.5', LOW: '2.0', UNKNOWN: '0.0' };
fs.mkdirSync('tmp/t52', { recursive: true });

function toSarif(target) {
  const json = &#96;tmp/t52/&#36;{target}.json&#96;;
  execFileSync('node', [&#96;&#36;{import.meta.dirname}/trivy-sim.mjs&#96;, target, '--format', 'json', '--output', json]);
  const found = JSON.parse(fs.readFileSync(json, 'utf8')).Results.flatMap((r) =&gt; r.Vulnerabilities ?? []);
  const sarif = {
    version: '2.1.0',
    runs: [{
      tool: { driver: { name: 'Trivy-sim', rules: found.map((v) =&gt; ({
        id: v.VulnerabilityID, properties: { 'security-severity': SCORE[v.Severity] } })) } },
      results: found.map((v) =&gt; ({
        ruleId: v.VulnerabilityID, level: LEVEL[v.Severity], message: { text: &#96;&#36;{v.PkgName} &#36;{v.InstalledVersion}&#96; },
        locations: [{ physicalLocation: { artifactLocation: { uri: 'package-lock.json' } } }] })),
    }],
  };
  fs.writeFileSync(&#96;tmp/t52/&#36;{target}.sarif&#96;, JSON.stringify(sarif, null, 2));
  return sarif;
}

console.log('MÔ PHỎNG (không phải Trivy/GitHub thật)');
const fsSarif = toSarif('fs');
const imageSarif = toSarif('image');
for (const r of imageSarif.runs[0].results) {
  const rule = imageSarif.runs[0].tool.driver.rules.find((x) =&gt; x.id === r.ruleId);
  console.log(&#96;&#36;{r.ruleId}  level=&#36;{r.level.padEnd(7)} security-severity=&#36;{rule.properties['security-severity']}&#96;);
}

// code scanning keeps ONE result set per (tool, category): the newer one replaces the older
function upload(store, sarif, category) {
  const key = &#96;&#36;{sarif.runs[0].tool.driver.name}/&#36;{category}&#96;;
  const before = store.get(key) ?? [];
  const now = sarif.runs[0].results.map((r) =&gt; r.ruleId);
  const closed = before.filter((id) =&gt; !now.includes(id));
  store.set(key, now);
  const open = new Set([...store.values()].flat());
  console.log(&#96;  tải &#36;{String(now.length)} kết quả vào &#36;{key.padEnd(22)} bị đóng: &#36;{closed.length}  còn mở: &#36;{open.size} mã&#96;);
}
for (const [title, categories] of [['chung một category', ['trivy', 'trivy']], ['mỗi đích một category', ['trivy-image', 'trivy-fs']]]) {
  console.log(title);
  const store = new Map();
  upload(store, imageSarif, categories[0]);
  upload(store, fsSarif, categories[1]);
}</code></pre>
<pre><code class="language-bash">node chay/dso-5-2-trivy-ci/06-sarif.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Trivy/GitHub thật)
DEMO-2026-0203  level=error   security-severity=9.5
DEMO-2026-0204  level=error   security-severity=8.0
DEMO-2026-0201  level=error   security-severity=9.5
DEMO-2026-0205  level=warning security-severity=5.5
DEMO-2026-0206  level=note    security-severity=2.0
chung một category
  tải 5 kết quả vào Trivy-sim/trivy        bị đóng: 0  còn mở: 5 mã
  tải 2 kết quả vào Trivy-sim/trivy        bị đóng: 3  còn mở: 2 mã
mỗi đích một category
  tải 5 kết quả vào Trivy-sim/trivy-image  bị đóng: 0  còn mở: 5 mã
  tải 2 kết quả vào Trivy-sim/trivy-fs     bị đóng: 0  còn mở: 5 mã</div>
<p>With a shared category (<code>chung một category</code>), the <code>fs</code> upload "closed" 3 image alerts although nobody fixed anything. On screen it looks as if the team just patched three flaws. (<code>bị đóng</code> = closed, <code>còn mở</code> = still open.)</p>
<p>Real-world requirements (GitHub documentation): the job needs <code>security-events: write</code>; a private repository also needs <code>actions: read</code> and GitHub Code Security enabled. A gzip-compressed SARIF file may be at most 10 MB. In a private repository without that feature (common for student projects) the upload step fails; keep the reports as artifacts (files stored with the run), with the YAML fix in the section "Putting it together: two workflows". To turn an existing JSON report into SARIF without rescanning, Trivy has <code>trivy convert</code>; it accepts <code>--severity</code> and <code>--exit-code</code> but has <strong>no</strong> <code>--ignore-unfixed</code>.</p>

<h3>Caching the vulnerability database: faster, but do not let it go stale</h3>
<p>Trivy does not ship with the list of vulnerabilities. It downloads the <strong>vulnerability DB</strong> into a <strong>cache directory</strong> (temporary storage on disk, changed with <code>--cache-dir</code> or <code>TRIVY_CACHE_DIR</code>). By default it pulls from <code>mirror.gcr.io/aquasec/trivy-db:2</code>, falling back to <code>ghcr.io/aquasecurity/trivy-db:2</code>. Java projects also have a separate index database; config scanning has its own check bundle. A GitHub runner is a fresh machine every time, so without a cache every job downloads again: slower, and dependent on the registry (image store) being up.</p>
<p>Analogy: the database is the <em>food recall list</em>. A copy pinned in the kitchen saves a trip to the office; a copy from last month is useless.</p>
<p><code>trivy-action</code> v0.36.0 already sets <code>cache: 'true'</code>: the key is <code>cache-trivy-&lt;date&gt;</code> with <code>restore-keys: cache-trivy-</code> (on a miss, take the latest one with that prefix). A saved cache key is never overwritten — see <a href="/courses/github-actions/learn?lessonSlug=ga-5-2-khoa-cache">GitHub Actions 5.2</a>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Nightly, on main</span><span class="lz-t">Download the DB</span><span class="lz-d">One job only downloads, then saves a dated cache.</span></div>
<div class="lz-step"><span class="lz-k">Every PR</span><span class="lz-t">Restore</span><span class="lz-d">PRs can read the default branch's cache.</span></div>
<div class="lz-step"><span class="lz-k">Before scanning</span><span class="lz-t">Check freshness</span><span class="lz-d">Too old a database stops the job instead of reporting green.</span></div>
</div>
<p>GitHub cache rules to remember: a run can read caches of the current branch and the default branch (and the PR's base branch), not of sibling branches; entries unused for over 7 days are removed; the default limit is 10 GB per repository.</p>
<p><strong>The order of the check is easy to get wrong.</strong> <code>trivy-action</code> restores the cache <em>inside the scan step itself</em> (the sub-step "Restore DB from cache" in <code>action.yaml</code>). And the runner is a fresh machine. So a check placed before the scan step sees no <code>db/metadata.json</code> yet and exits 2 <em>every time</em>, even with a perfectly good cache. To check before scanning, you have to restore the cache yourself:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">✗</span><div class="lz-nbody"><div class="lz-ntitle">Wrong: check → trivy-action (restores, then scans)</div><div class="lz-nsub">When the check runs the cache folder is still empty. Always red.</div></div></div>
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">actions/cache/restore</div><div class="lz-nsub">Brings the database from the cache into <code>.cache/trivy</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">node db-fresh.mjs .cache/trivy 48</div><div class="lz-nsub">Too old or absent stops the job.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">trivy-action, cache off, no database update</div><div class="lz-nsub">Scans exactly the copy just checked.</div></div></div>
</div>
<p><code>trivy-gate-fresh.yml</code> is written in that order:</p>
<pre><code class="language-yaml">name: trivy-gate-fresh

on:
  pull_request:

permissions: {}

jobs:
  repo:
    runs-on: ubuntu-24.04
    timeout-minutes: 15
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - id: date
        run: echo "date=$(date +'%Y-%m-%d')" &gt;&gt; "$GITHUB_OUTPUT"
      # 1) restore FIRST; path written exactly as trivy-db.yml saved it
      - uses: actions/cache/restore@27d5ce7f107fe9357f9df03efb73ab90386fccae # v5.0.5
        with:
          path: &#36;{{ github.workspace }}/.cache/trivy
          key: cache-trivy-&#36;{{ steps.date.outputs.date }}
          restore-keys: cache-trivy-
      # 2) freshness check (db-fresh.mjs committed at the repo root)
      - run: node db-fresh.mjs .cache/trivy 48
      # 3) scan with exactly the database just checked
      - uses: aquasecurity/trivy-action@ed142fd0673e97e23eac54620cfb913e5ce36c25 # v0.36.0
        with:
          version: v0.70.0
          scan-type: fs
          scanners: vuln
          severity: HIGH,CRITICAL
          ignore-unfixed: 'true'
          exit-code: '5'
          cache: 'false' # the action no longer restores; Trivy is still installed
        env:
          TRIVY_SKIP_DB_UPDATE: 'true'</code></pre>
<ul>
<li>The <code>path</code> of the restore step must be <em>written exactly</em> as it was saved. GitHub's cache versions entries by the <code>path</code> string itself: save with <code>&#36;{{ github.workspace }}/.cache/trivy</code> (as <code>trivy-db.yml</code> and the action's default do) and restore with <code>.cache/trivy</code>, and it never hits. <code>db-fresh.mjs</code> only reads the disk, so a relative path is fine there.</li>
<li><code>cache: 'false'</code> turns off caching only, <em>not</em> installation: the action still installs Trivy. Do not add <code>skip-setup-trivy: true</code> unless you install it yourself.</li>
<li><code>TRIVY_SKIP_DB_UPDATE: 'true'</code> keeps Trivy from downloading over the copy just checked. Without a check in front of it, do not set this variable.</li>
<li>With no cache yet (a new repository) the check is red: run <code>trivy-db.yml</code> once on the default branch (<code>workflow_dispatch</code>) first.</li>
</ul>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no GitHub runner) — on your machine you should see:</strong> after <code>trivy-db.yml</code> has run, open a PR: the restore step reports a hit on a <code>cache-trivy-…</code> key, the check prints the database age, then Trivy scans without downloading the vulnerability database. Done when: changing the limit <code>48</code> to <code>0</code> stops the job at the check (unless the database was built less than an hour ago) and the scan step does not run.</p></div>
<p>The two workflows in "Putting it together: two workflows" do <em>not</em> skip the database update, so Trivy updates itself; the sample above is for teams that want to scan without downloading. <code>07-db-cache.mjs</code> simulates seven jobs:</p>
<pre><code class="language-javascript">// SIMULATION of the vulnerability database cache: daily key + restore-keys, as in trivy-action v0.36.0.
// Skipped: size, branch scope, eviction, the real publishing schedule of the database.
const caches = new Map(); // a saved cache key is never overwritten

function job(day, name, { skipDbUpdate = false } = {}) {
  const key = &#96;cache-trivy-2026-12-0&#36;{day}&#96;;
  const exact = caches.has(key);
  const restoredKey = exact ? key : [...caches.keys()].filter((k) =&gt; k.startsWith('cache-trivy-')).at(-1);
  let db = restoredKey ? caches.get(restoredKey) : 0; // db = day of the database on disk, 0 = none
  let action = 'dùng lại';
  if (db &lt; day &amp;&amp; !skipDbUpdate) { db = day; action = 'TẢI mới'; }
  const save = !exact &amp;&amp; db &gt; 0;
  if (save) caches.set(key, db);
  const cacheState = exact ? 'trúng khoá' : restoredKey ? 'trúng restore-keys' : 'trượt';
  const age = db ? &#96;CSDL cũ &#36;{day - db} ngày&#96; : 'KHÔNG có CSDL';
  console.log(&#96;ngày &#36;{day} &#36;{name.padEnd(8)} cache: &#36;{cacheState.padEnd(18)} &#36;{action.padEnd(8)} &#36;{age}&#36;{save ? ', lưu khoá mới' : ''}&#96;);
}

console.log('MÔ PHỎNG (không phải actions/cache hay Trivy thật)');
console.log('-- để mặc định: Trivy tự cập nhật khi CSDL cũ');
job(1, 'PR-1'); job(1, 'PR-2'); job(2, 'PR-3'); job(2, 'PR-4');
console.log('-- mọi job quét đặt skip-db-update, và job cập nhật cache đã hỏng từ ngày 3');
for (const day of [3, 5, 8]) job(day, &#96;PR-ngày&#36;{day}&#96;, { skipDbUpdate: true });</code></pre>
<pre><code class="language-bash">node chay/dso-5-2-trivy-ci/07-db-cache.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải actions/cache hay Trivy thật)
-- để mặc định: Trivy tự cập nhật khi CSDL cũ
ngày 1 PR-1     cache: trượt              TẢI mới  CSDL cũ 0 ngày, lưu khoá mới
ngày 1 PR-2     cache: trúng khoá         dùng lại CSDL cũ 0 ngày
ngày 2 PR-3     cache: trúng restore-keys TẢI mới  CSDL cũ 0 ngày, lưu khoá mới
ngày 2 PR-4     cache: trúng khoá         dùng lại CSDL cũ 0 ngày
-- mọi job quét đặt skip-db-update, và job cập nhật cache đã hỏng từ ngày 3
ngày 3 PR-ngày3 cache: trúng restore-keys dùng lại CSDL cũ 1 ngày, lưu khoá mới
ngày 5 PR-ngày5 cache: trúng restore-keys dùng lại CSDL cũ 3 ngày, lưu khoá mới
ngày 8 PR-ngày8 cache: trúng restore-keys dùng lại CSDL cũ 6 ngày, lưu khoá mới</div>
<p>(<code>ngày</code> = day, <code>trượt</code> = miss, <code>trúng</code> = hit, <code>TẢI mới</code> = downloaded, <code>dùng lại</code> = reused, <code>CSDL cũ N ngày</code> = database N days old, <code>lưu khoá mới</code> = saved a new key.) The top half is the happy path: one download a day. The bottom half is the bad one: someone added <code>skip-db-update</code> for speed, then the update job broke unnoticed. The database ages, and is even <em>saved again under a key carrying the new date</em> (when the job is green), so the cache name looks fresh.</p>
<p>The safeguard: the cache directory holds <code>db/metadata.json</code> with an <code>UpdatedAt</code> field (when the database was built). <code>db-fresh.mjs</code>:</p>
<pre><code class="language-javascript">// Freshness check: node db-fresh.mjs &lt;cache-dir&gt; &lt;max-hours&gt; [now]
// Exit 0 = fresh enough · 2 = stale or unreadable
import fs from 'node:fs';
import path from 'node:path';

const [cacheDir, maxHours, now = new Date().toISOString()] = process.argv.slice(2);
try {
  const meta = JSON.parse(fs.readFileSync(path.join(cacheDir, 'db', 'metadata.json'), 'utf8'));
  const hours = Math.floor((Date.parse(now) - Date.parse(meta.UpdatedAt)) / 3_600_000);
  if (!(hours &gt;= 0 &amp;&amp; hours &lt;= Number(maxHours))) throw new Error(&#96;CSDL dựng cách đây &#36;{hours} giờ, trần là &#36;{maxHours}&#96;);
  console.log(&#96;CSDL dùng được: dựng cách đây &#36;{hours} giờ (UpdatedAt &#36;{meta.UpdatedAt})&#96;);
} catch (e) {
  console.log(&#96;DỪNG — &#36;{e.message}&#96;);
  process.exitCode = 2;
}</code></pre>
<p>Try it on fake data, file <code>08-db-fresh.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# FAKE metadata.json (real field names), checked by the real db-fresh.mjs
mkdir -p tmp/t52/cache-new/db tmp/t52/cache-old/db
echo '{"Version":2,"UpdatedAt":"2026-12-09T00:10:00Z"}' &gt;tmp/t52/cache-new/db/metadata.json
echo '{"Version":2,"UpdatedAt":"2026-12-03T00:10:00Z"}' &gt;tmp/t52/cache-old/db/metadata.json
for dir in cache-new cache-old khong-co; do
  node chay/dso-5-2-trivy-ci/db-fresh.mjs "tmp/t52/$dir" 48 2026-12-09T08:00:00Z
  echo "$dir: exit $?"
done</code></pre>
<pre><code class="language-bash">./chay/dso-5-2-trivy-ci/08-db-fresh.sh</code></pre>
<div class="out">CSDL dùng được: dựng cách đây 7 giờ (UpdatedAt 2026-12-09T00:10:00Z)
cache-new: exit 0
DỪNG — CSDL dựng cách đây 151 giờ, trần là 48
cache-old: exit 2
DỪNG — ENOENT: no such file or directory, open 'tmp/t52/khong-co/db/metadata.json'
khong-co: exit 2</div>
<p>(<code>dùng được</code> = usable, <code>dựng cách đây N giờ</code> = built N hours ago, <code>DỪNG</code> = STOP, <code>trần</code> = limit.) The 48 hours is an example; your team picks. Two more points from the documentation: <code>--download-db-only</code> downloads without scanning, <code>--skip-db-update</code> scans without downloading; and the filesystem cache (default for <code>trivy image</code>) admits one process at a time, so do not run parallel scans on the same <code>--cache-dir</code>. If you suspect a broken cache, run <code>trivy clean --all</code>.</p>

<h3>Putting it together: two workflows</h3>
<p>A <strong>workflow</strong> is a GitHub Actions CI script. <code>trivy.yml</code> (goes into <code>.github/workflows/</code>; keep a copy in the lesson folder to check it):</p>
<pre><code class="language-yaml">name: trivy

on:
  pull_request:
  push:
    branches: [main]

permissions: {}

jobs:
  repo:
    runs-on: ubuntu-24.04
    timeout-minutes: 15
    permissions:
      contents: read
      actions: read # only needed for private repositories
      security-events: write
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - run: test -f package-lock.json
      # 1) report: every severity, never blocks
      - uses: aquasecurity/trivy-action@ed142fd0673e97e23eac54620cfb913e5ce36c25 # v0.36.0
        with:
          version: v0.70.0
          scan-type: fs
          scanners: vuln
          format: sarif
          output: fs.sarif
      - uses: github/codeql-action/upload-sarif@915412ff23e8b7659517e607487dbeae018f2934 # v4.39.5
        with:
          sarif_file: fs.sarif
          category: trivy-fs
      # 2) library gate: severe AND already fixable; still runs when the upload fails
      - uses: aquasecurity/trivy-action@ed142fd0673e97e23eac54620cfb913e5ce36c25 # v0.36.0
        if: &#36;{{ !cancelled() }}
        with:
          version: v0.70.0
          scan-type: fs
          scanners: vuln
          severity: HIGH,CRITICAL
          ignore-unfixed: 'true'
          exit-code: '5'
      # 3) config gate: still runs when gate 2 is red
      - uses: aquasecurity/trivy-action@ed142fd0673e97e23eac54620cfb913e5ce36c25 # v0.36.0
        if: &#36;{{ !cancelled() }}
        with:
          version: v0.70.0
          scan-type: config
          severity: HIGH,CRITICAL
          exit-code: '5'

  image:
    if: github.event_name == 'push'
    runs-on: ubuntu-24.04
    timeout-minutes: 20
    permissions:
      contents: read
      actions: read
      security-events: write
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - run: docker build --pull -t labflow-api:ci .
      - uses: aquasecurity/trivy-action@ed142fd0673e97e23eac54620cfb913e5ce36c25 # v0.36.0
        with:
          version: v0.70.0
          image-ref: labflow-api:ci
          scanners: vuln
          format: sarif
          output: image.sarif
      - uses: github/codeql-action/upload-sarif@915412ff23e8b7659517e607487dbeae018f2934 # v4.39.5
        with:
          sarif_file: image.sarif
          category: trivy-image
      - uses: aquasecurity/trivy-action@ed142fd0673e97e23eac54620cfb913e5ce36c25 # v0.36.0
        if: &#36;{{ !cancelled() }}
        with:
          version: v0.70.0
          image-ref: labflow-api:ci
          scanners: vuln
          severity: HIGH,CRITICAL
          ignore-unfixed: 'true'
          exit-code: '5'
        env:
          TRIVY_EXIT_ON_EOL: '5'</code></pre>
<p>Five things to be able to read: each job asks only for the permissions it needs; the SARIF report comes before the gate; the config gate has no <code>ignore-unfixed</code>; both gates that follow an upload step carry <code>if: &#36;{{ !cancelled() }}</code> so a failed upload does not skip them; the action has no input for <code>--exit-on-eol</code>, so the <code>TRIVY_EXIT_ON_EOL</code> environment variable is used (the documentation says any flag can be set through a <code>TRIVY_*</code> variable). <code>trivy-db.yml</code> warms the cache every night:</p>
<pre><code class="language-yaml">name: trivy-db

on:
  schedule:
    - cron: '23 1 * * *'
  workflow_dispatch:

permissions: {}

jobs:
  warm:
    runs-on: ubuntu-24.04
    timeout-minutes: 15
    permissions:
      contents: read
    steps:
      - uses: aquasecurity/setup-trivy@3fb12ec12f41e471780db15c232d5dd185dcb514 # v0.2.6
        with:
          version: v0.70.0
      # download the databases, scan nothing
      - run: |
          trivy image --download-db-only --cache-dir "$GITHUB_WORKSPACE/.cache/trivy"
          trivy image --download-java-db-only --cache-dir "$GITHUB_WORKSPACE/.cache/trivy"
      - id: date
        run: echo "date=$(date +'%Y-%m-%d')" &gt;&gt; "$GITHUB_OUTPUT"
      - uses: actions/cache/save@27d5ce7f107fe9357f9df03efb73ab90386fccae # v5.0.5
        with:
          path: &#36;{{ github.workspace }}/.cache/trivy
          key: cache-trivy-&#36;{{ steps.date.outputs.date }}</code></pre>
<p><code>cron: '23 1 * * *'</code> means 01:23 UTC; GitHub schedules can be late (<a href="/courses/github-actions/learn?lessonSlug=ga-1-3-lich-cron">GitHub Actions 1.3</a>). The saved cache path must match <code>trivy-action</code>'s default <code>cache-dir</code>.</p>
<h4>A private repository without Code Security</h4>
<p>This is common for student projects. According to GitHub's documentation a private repository needs Code Security enabled to accept SARIF, so the <code>upload-sarif</code> step fails. And by default a step after a failed one runs only if it has its own condition:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Report scan</span><span class="lz-t">green</span><span class="lz-d">The <code>fs.sarif</code> file exists.</span></div>
<div class="lz-step"><span class="lz-k">upload-sarif</span><span class="lz-t">FAILS</span><span class="lz-d">The repository does not accept SARIF.</span></div>
<div class="lz-step"><span class="lz-k">Gate without if</span><span class="lz-t">skipped</span><span class="lz-d">The job is red, yet nobody checked the libraries.</span></div>
</div>
<table><thead><tr><th>Fix</th><th>What you get</th><th>What remains</th></tr></thead><tbody>
<tr><td>Remove <code>upload-sarif</code> and use <code>actions/upload-artifact</code> instead (pinned by SHA). <strong>Preferred</strong></td><td>The job is red only for a real reason; the report downloads from the run page</td><td>No alerts in the Security tab</td></tr>
<tr><td>Keep <code>upload-sarif</code> and put <code>if: &#36;{{ !cancelled() }}</code> on the library gate and the image gate</td><td>The gates still run and print results</td><td>The upload still fails, so the job is <em>always red</em>; a stopgap only</td></tr>
</tbody></table>
<p><code>trivy-private.yml</code> is the <code>repo</code> job fixed the first way (the gates keep their <code>if</code>):</p>
<pre><code class="language-yaml">name: trivy-private

on:
  pull_request:
  push:
    branches: [main]

permissions: {}

jobs:
  repo:
    runs-on: ubuntu-24.04
    timeout-minutes: 15
    permissions:
      contents: read # security-events: write is no longer needed
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - run: test -f package-lock.json
      - uses: aquasecurity/trivy-action@ed142fd0673e97e23eac54620cfb913e5ce36c25 # v0.36.0
        with:
          version: v0.70.0
          scan-type: fs
          scanners: vuln
          format: sarif
          output: fs.sarif
      # replaces upload-sarif: keep the file with the run
      - uses: actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9 # v7.0.2
        with:
          name: trivy-fs
          path: fs.sarif
          if-no-files-found: error
      - uses: aquasecurity/trivy-action@ed142fd0673e97e23eac54620cfb913e5ce36c25 # v0.36.0
        if: &#36;{{ !cancelled() }}
        with:
          version: v0.70.0
          scan-type: fs
          scanners: vuln
          severity: HIGH,CRITICAL
          ignore-unfixed: 'true'
          exit-code: '5'
      - uses: aquasecurity/trivy-action@ed142fd0673e97e23eac54620cfb913e5ce36c25 # v0.36.0
        if: &#36;{{ !cancelled() }}
        with:
          version: v0.70.0
          scan-type: config
          severity: HIGH,CRITICAL
          exit-code: '5'</code></pre>
<p>Fix the <code>image</code> job the same way: replace the upload step with <code>upload-artifact</code> using <code>name: trivy-image</code> and <code>path: image.sarif</code>, and drop the <code>security-events: write</code> permission.</p>
<p>Check the syntax of every file with real tools, file <code>11-check-config.mjs</code> (it also needs <code>rescan-running.sh</code> from the next section, and <code>actionlint</code> and <code>shellcheck</code> on your machine):</p>
<pre><code class="language-javascript">// Syntax-check this lesson's config files with real tools.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import yaml from 'js-yaml';

const here = 'chay/dso-5-2-trivy-ci';
for (const file of ['trivy.yml', 'trivy-db.yml', 'trivy-gate-fresh.yml', 'trivy-private.yml', 'labflow/docker-compose.yml']) {
  const doc = yaml.load(fs.readFileSync(&#96;&#36;{here}/&#36;{file}&#96;, 'utf8'));
  console.log(&#96;js-yaml &#36;{file}: khoá cấp cao &#36;{Object.keys(doc).join(', ')}&#96;);
}
for (const [tool, ...files] of [['actionlint', 'trivy.yml', 'trivy-db.yml', 'trivy-gate-fresh.yml', 'trivy-private.yml'], ['shellcheck', 'rescan-running.sh']]) {
  const r = spawnSync(tool, files.map((f) =&gt; &#96;&#36;{here}/&#36;{f}&#96;), { encoding: 'utf8' });
  process.stdout.write(r.stdout);
  console.log(&#96;&#36;{tool} &#36;{files.join(' ')}: exit &#36;{r.status}&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/dso-5-2-trivy-ci/11-check-config.mjs</code></pre>
<div class="out">js-yaml trivy.yml: khoá cấp cao name, on, permissions, jobs
js-yaml trivy-db.yml: khoá cấp cao name, on, permissions, jobs
js-yaml trivy-gate-fresh.yml: khoá cấp cao name, on, permissions, jobs
js-yaml trivy-private.yml: khoá cấp cao name, on, permissions, jobs
js-yaml labflow/docker-compose.yml: khoá cấp cao services
actionlint trivy.yml trivy-db.yml trivy-gate-fresh.yml trivy-private.yml: exit 0
shellcheck rescan-running.sh: exit 0</div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Trivy or GitHub runner, and does not use Docker) — on your machine you should see:</strong> <code>actionlint</code> only proves syntax. On a repository of yours with <code>package-lock.json</code> and a <code>Dockerfile</code>, opening a PR runs the <code>repo</code> job and skips <code>image</code>; a Dockerfile without <code>USER</code> turns the config gate red with code 5. Done when: the Security tab shows alerts under category <code>trivy-fs</code> (in a private repository without Code Security, use <code>trivy-private.yml</code>: the run has a <code>trivy-fs</code> artifact and the gates still run), and the second run of the day reports a cache hit. The pinned version is Trivy v0.70.0 (this action's default); at the time of writing the latest was v0.77.0, so check the official release page before using it.</p></div>
<p>To try on your own machine before touching CI:</p>
<pre><code class="language-bash">trivy fs --scanners vuln --severity HIGH,CRITICAL --ignore-unfixed --exit-code 5 .
trivy config --severity HIGH,CRITICAL --exit-code 5 .
docker build --pull -t labflow-api:ci .
trivy image --scanners vuln --severity HIGH,CRITICAL --ignore-unfixed --exit-code 5 labflow-api:ci
trivy image --format sarif --output image.sarif labflow-api:ci</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Trivy and does not use Docker) — on your machine you should see:</strong> the first run needs the network to download the database. After each command type <code>echo $?</code>. Done when: you can explain why that command returned 0 or 5, and <code>image.sarif</code> has <code>"version": "2.1.0"</code> (check with <code>jq .version image.sarif</code>).</p></div>

<h3>Nightly rescan: ask the server what is running</h3>
<p>Lesson 5.1 rescanned from a release register you keep by hand. The register can be wrong: someone rolls back manually, a tool container is started and forgotten. The second layer asks the server directly: which containers run, from which digest (a <strong>digest</strong> is the hash identifying exactly one image).</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Reality</span><span class="lz-v"><code>docker ps</code>, <code>docker inspect</code>: which images are running.</span></div>
<div class="lz-layer"><span class="lz-k">Scan</span><span class="lz-v"><code>trivy image --image-src remote</code>: fetch by digest from the registry, with tonight's database.</span></div>
<div class="lz-layer"><span class="lz-k">Compare</span><span class="lz-v">Against last night's report (one folder per night): what is new, what just became fixable.</span></div>
<div class="lz-layer"><span class="lz-k">Tell someone</span><span class="lz-v">Report only changes, with an owner.</span></div>
</div>
<p>"Just became fixable" is the change most often missed: a long-known flaw, skipped by the gate because it could not be fixed, can be fixed today and nobody knows. <code>09-nightly.mjs</code>:</p>
<pre><code class="language-javascript">// Compare two nightly scans of the SAME image: what is new, what just became fixable.
// node 09-nightly.mjs &lt;old-report.json&gt; &lt;new-report.json&gt; · no arguments = simulated data
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

function scan(date) {
  fs.mkdirSync('tmp/t52', { recursive: true });
  const file = &#96;tmp/t52/night-&#36;{date}.json&#96;;
  execFileSync('node', [&#96;&#36;{import.meta.dirname}/trivy-sim.mjs&#96;, 'image', '--date', date, '--format', 'json', '--output', file]);
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function diff(before, after) {
  // if no package was read, "0 vulnerabilities" means nothing
  if (!after.Results?.length || after.Results.some((r) =&gt; !r.Packages?.length)) {
    throw new Error('lượt hôm nay không đọc được gói: KHÔNG được coi là đã sạch');
  }
  const index = (report) =&gt; new Map(report.Results.flatMap((r) =&gt; r.Vulnerabilities ?? [])
    .map((v) =&gt; [&#96;&#36;{v.VulnerabilityID} &#36;{v.PkgName}&#96;, v]));
  const a = index(before);
  const b = index(after);
  const lines = [];
  for (const [key, v] of b) {
    if (!a.has(key)) lines.push(&#96;MỚI          &#36;{v.Severity.padEnd(8)} &#36;{key}&#96;);
    else if (!a.get(key).FixedVersion &amp;&amp; v.FixedVersion) lines.push(&#96;VỪA CÓ VÁ    &#36;{v.Severity.padEnd(8)} &#36;{key} -&gt; &#36;{v.FixedVersion}&#96;);
  }
  for (const [key, v] of a) if (!b.has(key)) lines.push(&#96;BIẾN MẤT     &#36;{v.Severity.padEnd(8)} &#36;{key}&#96;);
  return { lines, same: b.size - lines.filter((l) =&gt; !l.startsWith('BIẾN')).length };
}

function print({ lines, same }) {
  for (const line of lines) console.log(&#96;  &#36;{line}&#96;);
  console.log(&#96;  không đổi: &#36;{same} mục&#96;);
}

const files = process.argv.slice(2);
if (files.length === 2) {
  // two real files on disk; a missing file or empty report exits 2
  try {
    const [before, after] = files.map((f) =&gt; JSON.parse(fs.readFileSync(f, 'utf8')));
    console.log(&#96;so &#36;{files[0]}&#92;n -&gt; &#36;{files[1]}&#96;);
    print(diff(before, after));
  } catch (e) {
    console.log(&#96;KHÔNG SO ĐƯỢC — &#36;{e.message}&#96;);
    process.exitCode = 2;
  }
} else {
  console.log('MÔ PHỎNG: hai lượt quét ảnh bằng trivy-sim, cùng một ảnh');
  const monday = scan('2026-12-01');
  console.log('so 2026-12-01 -&gt; 2026-12-09');
  print(diff(monday, scan('2026-12-09')));
  try {
    diff(monday, { SchemaVersion: 2, Results: [] });
  } catch (e) {
    console.log(&#96;báo cáo rỗng -&gt; &#36;{e.message}&#96;);
  }
}</code></pre>
<pre><code class="language-bash">node chay/dso-5-2-trivy-ci/09-nightly.mjs</code></pre>
<div class="out">MÔ PHỎNG: hai lượt quét ảnh bằng trivy-sim, cùng một ảnh
so 2026-12-01 -&gt; 2026-12-09
  VỪA CÓ VÁ    HIGH     DEMO-2026-0204 demo-zlib -&gt; 1.2.1
  MỚI          HIGH     DEMO-2026-0207 demo-libssl
  không đổi: 4 mục
báo cáo rỗng -&gt; lượt hôm nay không đọc được gói: KHÔNG được coi là đã sạch</div>
<p>(<code>VỪA CÓ VÁ</code> = just got a fix, <code>MỚI</code> = new, <code>không đổi</code> = unchanged.) The last line matters just as much: comparing against an empty report would read as "every flaw disappeared". The script refuses. The code reads Trivy's JSON field names (<code>Results</code>, <code>Packages</code>, <code>Vulnerabilities</code>) but has not been tried on a real report.</p>
<p>Without arguments the script compares simulated data. On the server you pass it <em>the paths of two report files</em>, old first, new second; it reads both and calls that same <code>diff</code> function. For that, last night's report must still be on disk. (<code>so</code> = comparing, <code>VỪA CÓ VÁ</code> = just got a fix, <code>MỚI</code> = new, <code>không đổi</code> = unchanged.)</p>
<p>So the server script, <code>rescan-running.sh</code>, writes into a dated folder, <code>&lt;folder&gt;/YYYY-MM-DD/&lt;name&gt;-&lt;digest&gt;.json</code>. The file name holds only the image name and digest, so with a single folder the next night's scan of the same image would overwrite the previous report:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Runs on the server (nightly cron): scan exactly the images that are RUNNING.
# Exit 0 = clean by the rule · 5 = findings · 2 = could not scan
set -euo pipefail

out=&#36;{1:?cách dùng: rescan-running.sh &lt;thư-mục-báo-cáo&gt;}
# one folder per day, so tonight never overwrites last night
# RESCAN_DATE is for testing; normally the machine's date is used
day=&#36;{RESCAN_DATE:-$(date +%F)}
mkdir -p "$out/$day"
ids=$(docker ps --quiet)
[ -n "$ids" ] || { echo 'không có container nào đang chạy: bất thường' &gt;&amp;2; exit 2; }
# container ID -&gt; image ID (deduplicated)
# shellcheck disable=SC2086
images=$(docker inspect --format '{{.Image}}' $ids | sort -u)

status=0
for image in $images; do
  ref=$(docker image inspect --format '{{if .RepoDigests}}{{index .RepoDigests 0}}{{end}}' "$image")
  if [ -z "$ref" ]; then
    echo "KHÔNG RÕ NGUỒN  $image (không có digest registry)"
    status=2
    continue
  fi
  name=&#36;{ref##*/}
  code=0
  trivy image --image-src remote --scanners vuln --severity HIGH,CRITICAL &#92;
    --exit-code 5 --format json --output "$out/$day/&#36;{name%@*}-&#36;{ref##*:}.json" "$ref" || code=$?
  case $code in
    0) echo "SẠCH            $ref" ;;
    5) echo "CÓ PHÁT HIỆN    $ref"; [ "$status" -eq 2 ] || status=5 ;;
    *) echo "QUÉT HỎNG ($code)  $ref"; status=2 ;;
  esac
done
exit "$status"</code></pre>
<p>The authoring machine must not touch Docker, so the script's logic is tested with two fake commands, file <code>10-stub-server.sh</code>. It fakes two nights through the <code>RESCAN_DATE</code> variable (the fake Trivy writes a report only for <code>labflow-api</code>), then hands the two resulting files to <code>09-nightly.mjs</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Test rescan-running.sh with FAKE &#96;docker&#96; and &#96;trivy&#96;; no server is touched.
bin=$PWD/tmp/t52/bin
mkdir -p "$bin"
cat &gt;"$bin/docker" &lt;&lt;'EOF'
#!/usr/bin/env bash
case "$1 $2" in
  'ps --quiet') printf 'c1&#92;nc2&#92;nc3&#92;n' ;;
  'inspect --format') printf 'img-api&#92;nimg-web&#92;nimg-tool&#92;n' ;;
  'image inspect')
    case &#36;{@: -1} in
      img-api) echo 'ghcr.io/example/labflow-api@sha256:aaaa' ;;
      img-web) echo 'ghcr.io/example/labflow-web@sha256:bbbb' ;;
    esac ;;
esac
EOF
cat &gt;"$bin/trivy" &lt;&lt;'EOF'
#!/usr/bin/env bash
ref=&#36;{@: -1}
while [ $# -gt 1 ]; do [ "$1" = --output ] &amp;&amp; out=$2; shift; done
case $ref in
  *labflow-api*)
    node chay/dso-5-2-trivy-ci/trivy-sim.mjs image --date "$RESCAN_DATE" --format json --output "$out"
    exit 5 ;;
  *) exit "&#36;{WEB_CODE:-0}" ;;
esac
EOF
chmod +x "$bin/docker" "$bin/trivy"

echo 'MÔ PHỎNG: docker và trivy là hai script giả'
rm -rf tmp/t52/night
export PATH="$bin:$PATH"
for day in 2026-12-01 2026-12-09; do
  echo "--- đêm $day"
  RESCAN_DATE=$day ./chay/dso-5-2-trivy-ci/rescan-running.sh tmp/t52/night
  echo "exit $?"
done
echo '--- tệp báo cáo còn lại trên đĩa'
find tmp/t52/night -name '*.json' | sort
echo '--- so hai đêm của labflow-api'
f=labflow-api-aaaa.json
node chay/dso-5-2-trivy-ci/09-nightly.mjs "tmp/t52/night/2026-12-01/$f" "tmp/t52/night/2026-12-09/$f"
echo '--- trivy của web chết giữa chừng (mã 1)'
RESCAN_DATE=2026-12-09 WEB_CODE=1 ./chay/dso-5-2-trivy-ci/rescan-running.sh tmp/t52/night
echo "exit $?"</code></pre>
<pre><code class="language-bash">./chay/dso-5-2-trivy-ci/10-stub-server.sh</code></pre>
<div class="out">MÔ PHỎNG: docker và trivy là hai script giả
--- đêm 2026-12-01
CÓ PHÁT HIỆN    ghcr.io/example/labflow-api@sha256:aaaa
KHÔNG RÕ NGUỒN  img-tool (không có digest registry)
SẠCH            ghcr.io/example/labflow-web@sha256:bbbb
exit 2
--- đêm 2026-12-09
CÓ PHÁT HIỆN    ghcr.io/example/labflow-api@sha256:aaaa
KHÔNG RÕ NGUỒN  img-tool (không có digest registry)
SẠCH            ghcr.io/example/labflow-web@sha256:bbbb
exit 2
--- tệp báo cáo còn lại trên đĩa
tmp/t52/night/2026-12-01/labflow-api-aaaa.json
tmp/t52/night/2026-12-09/labflow-api-aaaa.json
--- so hai đêm của labflow-api
so tmp/t52/night/2026-12-01/labflow-api-aaaa.json
 -&gt; tmp/t52/night/2026-12-09/labflow-api-aaaa.json
  VỪA CÓ VÁ    HIGH     DEMO-2026-0204 demo-zlib -&gt; 1.2.1
  MỚI          HIGH     DEMO-2026-0207 demo-libssl
  không đổi: 4 mục
--- trivy của web chết giữa chừng (mã 1)
CÓ PHÁT HIỆN    ghcr.io/example/labflow-api@sha256:aaaa
KHÔNG RÕ NGUỒN  img-tool (không có digest registry)
QUÉT HỎNG (1)  ghcr.io/example/labflow-web@sha256:bbbb
exit 2</div>
<p>(<code>CÓ PHÁT HIỆN</code> = has findings, <code>KHÔNG RÕ NGUỒN</code> = unknown origin, <code>SẠCH</code> = clean, <code>QUÉT HỎNG</code> = scan failed, <code>đêm</code> = night, <code>tệp báo cáo còn lại trên đĩa</code> = report files left on disk, <code>so hai đêm</code> = comparing two nights.) Three states, not two: clean, has findings, and <strong>unknown</strong>. An image without a registry digest (built on the spot) or a dead scanner is "unknown", and it outranks "has findings" in the exit code. Schedule it with cron on the server, for example:</p>
<pre><code class="language-bash">17 2 * * * /opt/labflow/rescan-running.sh /opt/labflow/trivy-reports &gt;&gt; /opt/labflow/rescan.log 2>&amp;1</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Trivy and does not use Docker) — on your machine you should see:</strong> do this only on your own server. A private registry needs a login for <code>--image-src remote</code> to pull; cron has a very short <code>PATH</code>, so check it finds <code>trivy</code>. The cron line above only writes a log and tells nobody: add a notification channel for non-zero exit codes. Done when: a manual run prints one line per running image, the folder with today's date holds one JSON file per scanned digest, and the next day the old folder is still there.</p></div>
<p>In the demo above, two files with the same name sit in two dated folders, and the comparison finds exactly the two changes. On a Linux server (with GNU <code>date -d</code>), compare yesterday with today:</p>
<pre><code class="language-bash">f='labflow-api-&lt;digest&gt;.json'   <span class="tok-comment"># the real file name in the report folder</span>
node /opt/labflow/09-nightly.mjs &#92;
  "/opt/labflow/trivy-reports/$(date -d yesterday +%F)/$f" &#92;
  "/opt/labflow/trivy-reports/$(date +%F)/$f"</code></pre>
<p>(This comparison command is not run in this lesson — it needs a server holding two nights of reports; the equivalent behaviour ran in demo 10 above.)</p>
<p>Three things to remember in real use. If either file is missing (that night's scan failed) the script exits 2 rather than calling it "unchanged". Right after deploying a new image the digest changes and there is no file of the same name: read the new report in full. Running twice in one day overwrites the earlier file of <em>that same day</em>; and clear out old folders so the disk does not fill up. The comparison needs the <code>Packages</code> array in the JSON; in Trivy v0.70.0 <code>--list-all-pkgs</code> is on by default.</p>

<h3>The attacker's view: aim at the scanner and at its data</h3>
<table><thead><tr><th>What happens</th><th>Consequence</th><th>Defence</th></tr></thead><tbody>
<tr><td>The tool itself is poisoned. Advisory GHSA-69fq-xp46-6x23: in March 2026 a malicious Trivy 0.69.4 appeared, and <code>trivy-action</code> and <code>setup-trivy</code> had code injected that stole CI secrets (told in <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">lesson 0.1</a>)</td><td>The scan job becomes a door to your secrets</td><td>Pin actions by SHA (full commit hash), pin the Trivy version, keep deploy secrets out of the scan job</td></tr>
<tr><td>A PR adds <code>.trivyignore</code> or <code>trivy.yaml</code></td><td>Findings vanish in the very PR that introduces them</td><td>Forbid them or require a designated reviewer (<a href="/courses/devsecops/learn?lessonSlug=dso-5-1-neu-da-hoc-docker">lesson 5.1</a>)</td></tr>
<tr><td>A PR edits the workflow: changes <code>exit-code</code>, adds <code>skip-dirs</code></td><td>The gate keeps its name and blocks nothing</td><td>Require review for <code>.github/</code>; make the check required</td></tr>
<tr><td>Bad data planted in the cache</td><td>The scanner reads a wrong database</td><td>Only trusted jobs on the default branch warm the cache; a release job may download fresh instead of caching</td></tr>
</tbody></table>

<h3>How companies do it</h3>
<ul>
<li>A typical first-week intern task: "the Trivy job is red, take a look". Reading order: which step is red → which exit code (findings or broken tool) → which layer the package is in → is there a fix. Do not add an exception without asking.</li>
<li>The gate is usually narrow (fixable HIGH/CRITICAL), the rest are warnings. A <strong>security champion</strong> (a developer who is the team's security contact) reviews alerts regularly; the <strong>patch SLA</strong> (committed deadline per severity) is set by the company or the customer.</li>
<li>Larger teams often wrap the gate in a shared workflow so every repository follows the same rule, and mirror the database in an internal registry (<code>--db-repository</code>) where the network is restricted.</li>
<li>Outsourcing customers may require GitLab CI, Jenkins or Azure Pipelines. The <code>trivy</code> command and its exit codes stay; only caching and report display differ (<a href="/courses/devsecops/learn?lessonSlug=dso-8-8-jenkins-gitlab-azure">lesson 8.8</a>). Reports and SBOMs (software bills of materials) stored per release are evidence for customer audits.</li>
<li>Before running a scanner on customer code, ask whether that tool is allowed and what it sends out.</li>
</ul>

<h3>cuongthai.com today, and when you do not need this yet</h3>
<p>cuongthai.com builds images on a home machine, pushes to a registry, and the VPS only pulls and swaps; GitHub Actions only runs lint and typecheck. What this lesson teaches would live in three places: <code>trivy fs</code> added to CI next to lint; <code>trivy image</code> in the deploy script on the home machine (where the image is born, with the database cache already on disk, so no GitHub cache is needed); and a cron job on the VPS or the home machine rescanning running images. The site uses Docker Compose, so remember: <code>trivy config</code> will not check the Compose file for you.</p>
<p>A real lesson goes with it: on 18 August 2026 the backend image was built from the wrong Dockerfile; build, push and swap were all green, yet the API returned 502 for about seven minutes. A green scanner is the same: it speaks only about known vulnerabilities and does <strong>not</strong> say the image runs. Keep a separate start-up check.</p>
<p><strong>When not yet:</strong> with one person and one VPS, SARIF, the Security tab and a cache-warming job are overkill. Enough: one scan command with an exit code in the deploy script and a periodic rescan. Step up when several people open PRs, there are several services, or a customer asks for evidence. On a VPS short of disk, scan from another machine: the database and pulled images both take space.</p>

<h3>The interviewer will ask</h3>
<p><strong>1 (intern/fresher). "How does <code>trivy fs</code> differ from <code>trivy image</code>?"</strong> Sample answer: fs reads the source folder, mainly lockfiles, used early on PRs; image reads the built image and sees the base image's OS packages too. <em>Follow-up:</em> "Why not only scan the image?" — PR feedback is faster and points at the file to change. <em>Common mistake:</em> claiming fs checks the Dockerfile by default.</p>
<p><strong>2 (fresher). "The pipeline is green but the log shows CRITICAL. Why?"</strong> No <code>--exit-code</code>, or the code was swallowed by a command pipeline, <code>|| true</code> or <code>continue-on-error</code>; or that CRITICAL is in the log of the <em>report step</em> (no filter, no blocking), while the gate step uses <code>--ignore-unfixed</code> and therefore skips unfixed flaws. <em>Follow-up:</em> "How do you know the gate is alive?" — regularly feed it a flawed sample and require red. <em>Common mistake:</em> thinking only about severity.</p>
<p><strong>3 (1–2 years). "How do you cache the Trivy database, and what is the risk?"</strong> A dated key, one warming job on the default branch, check <code>UpdatedAt</code> before trusting results. <em>Follow-up:</em> "Why not always <code>skip-db-update</code>?" — if the update job breaks, every scan uses old data and stays green. <em>Common mistake:</em> treating the cache as only a speed matter.</p>
<p><strong>4 (3+ years). "Design rescanning of running images."</strong> Take digests from the real environment, compare with the release register, scan with a fresh database, keep reports per day and diff with the previous run, open work for new and newly fixable items, treat "could not scan" as its own alert. <em>Follow-up:</em> "Where does the list come from on Kubernetes?" — from the cluster API (digests of running containers); you will study it in the <a href="/courses/kubernetes">Kubernetes</a> course. <em>Common mistake:</em> "rerun the main branch pipeline every night".</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>node chay/dso-5-2-trivy-ci/trivy-sim.mjs fs --severity HIGH,CRITICAL --ignore-unfixed --include-dev-deps --exit-code 5; echo $?</code>. Guess the number of findings first, then compare.</li>
<li>Run <code>trivy-sim.mjs image --date 2026-12-09</code> with the same three gate flags (drop <code>--include-dev-deps</code>). Compare with the 1 December image gate from the run above and explain the two new items.</li>
<li>In <code>07-db-cache.mjs</code>, change <code>skipDbUpdate: true</code> to <code>false</code> in the last loop, rerun, read the database age column.</li>
<li>After running <code>08-db-fresh.sh</code>, run <code>node chay/dso-5-2-trivy-ci/db-fresh.mjs tmp/t52/cache-old 200 2026-12-09T08:00:00Z</code>. It passes: explain why a limit set too wide equals no check.</li>
</ol><p><strong>Done when:</strong> step 1 gives 2 findings and prints <code>5</code>; step 2 gives 4 findings including <code>DEMO-2026-0204</code> (now fixable) and <code>DEMO-2026-0207</code>; in step 3 the last three lines all say <code>TẢI mới</code>; step 4 prints the "usable" line (<code>CSDL dùng được</code>) although the database is 151 hours old.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Scan target</span><span class="v">What the scanner reads: an image, a source folder, or config files.</span></div>
<div class="kv"><span class="k">Misconfiguration</span><span class="v">A risky infrastructure declaration, such as a container running as root.</span></div>
<div class="kv"><span class="k">Severity</span><span class="v">The UNKNOWN-to-CRITICAL label of a finding.</span></div>
<div class="kv"><span class="k">Unfixed</span><span class="v">A vulnerability with no version to upgrade to, including kinds that will never be fixed.</span></div>
<div class="kv"><span class="k">Vulnerability DB</span><span class="v">The data Trivy downloads to match against.</span></div>
<div class="kv"><span class="k">Cache</span><span class="v">Keeping what was downloaded so it need not be fetched again.</span></div>
<div class="kv"><span class="k">SARIF</span><span class="v">JSON that lets code scanning accept results from any tool.</span></div>
<div class="kv"><span class="k">Category</span><span class="v">Separates result sets so they do not overwrite each other.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li><code>fs</code>, <code>image</code> and <code>config</code> read three different things; skip a target and you are blind to exactly that part.</li>
<li>A gate is <code>--severity</code>, <code>--ignore-unfixed</code> and <code>--exit-code</code>; without an exit code there is no gate.</li>
<li>Command pipelines and <code>|| true</code> swallow exit codes.</li>
<li>Keep reporting (SARIF, all severities, one category per target) apart from blocking (narrow, its own code).</li>
<li>A database cache needs a freshness check on <code>UpdatedAt</code>.</li>
<li>Rescan nightly what is actually running, and treat "could not scan" as an alert.</li>
</ul>
<a class="link-card" href="https://trivy.dev/docs/latest/guide/references/configuration/cli/trivy_image/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Trivy — trivy image</span><span class="lc-sub">Every flag of the image scan; sibling pages cover fs and config.</span></span>
</a>
<a class="link-card" href="https://trivy.dev/docs/latest/guide/configuration/cache/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Trivy — Cache</span><span class="lc-sub">What the cache directory holds, backends and concurrency limits.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/code-security/reference/code-scanning/sarif-support-for-code-scanning" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — SARIF support</span><span class="lc-sub">security-severity, size limits and required properties.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/reference/workflows-and-actions/dependency-caching" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — Dependency caching</span><span class="lc-sub">Cache scope by branch and eviction rules.</span></span>
</a>
<a class="link-card" href="https://github.com/aquasecurity/trivy-action" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">aquasecurity/trivy-action</span><span class="lc-sub">Action inputs and database caching examples.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-69fq-xp46-6x23" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">GHSA-69fq-xp46-6x23</span><span class="lc-sub">When the scanner itself is poisoned: scope and response.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.2 · Trivy trong CI</span>
<h2>Một công cụ, ba đích quét: cổng chỉ đáng tin khi bạn biết nó đọc gì, chặn gì và dữ liệu của nó mới tới đâu</h2>
<p class="lead">Bài 5.1 đã dựng "luật" cho cổng quét ảnh. Bài này đi vào chính công cụ <strong>Trivy</strong>: quét image, filesystem (thư mục mã) và config (tệp cấu hình); chặn theo mức nghiêm trọng và có bản vá; cache cơ sở dữ liệu lỗ hổng; xuất SARIF; và quét lại mỗi đêm đúng những image đang chạy. Học xong bạn viết được workflow Trivy cho một dự án Node và chỉ ra được những chỗ nó "xanh giả".</p>

<h3>Phần đã có, và phần bài này làm tiếp</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/docker/learn?lessonSlug=dk-6-5-quet-chuoi-cung-ung">Docker 6.5 — Quét lỗ hổng, SBOM và chuỗi cung ứng</a>: <strong>image</strong> (gói đóng kín gồm hệ điều hành rút gọn, runtime và mã của bạn) chứa rất nhiều phần mềm bạn không viết; máy quét đối chiếu danh sách gói với cơ sở dữ liệu lỗ hổng.</p></div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-14-2-bao-mat-chuoi-cung-ung">GitHub Actions 14.2 — Bảo mật chuỗi cung ứng</a>: <strong>SARIF</strong> (khuôn JSON chuẩn cho kết quả phân tích) tải lên thì thành cảnh báo code scanning (trang cảnh báo của GitHub) và một check trên PR (pull request — yêu cầu gộp mã).</p></div>
<p>Trong khoá này, <a href="/courses/devsecops/learn?lessonSlug=dso-5-1-neu-da-hoc-docker">bài 5.1</a> đã làm cổng chính sách, ngoại lệ có hạn và ý tưởng quét lại; <a href="/courses/devsecops/learn?lessonSlug=dso-4-2-osv">bài 4.2</a> đã so <code>trivy fs</code> với các máy quét thư viện khác; <a href="/courses/devsecops/learn?lessonSlug=dso-3-3-codeql">bài 3.3</a> đã mổ tệp SARIF. Bài này không giảng lại, mà trả lời năm câu hỏi vận hành:</p>
<table><thead><tr><th>Câu hỏi</th><th>Vì sao dễ sai</th></tr></thead><tbody>
<tr><td>Mỗi đích quét nhìn thấy gì?</td><td>Tưởng quét thư mục mã là đã quét image.</td></tr>
<tr><td>Cổng chặn viết bằng cờ nào?</td><td>Pipeline xanh dù đầy lỗi nghiêm trọng.</td></tr>
<tr><td>CSDL lỗ hổng lấy ở đâu, giữ thế nào?</td><td>Cache cũ làm máy quét "mù" mà vẫn xanh.</td></tr>
<tr><td>Đưa kết quả lên tab Security ra sao?</td><td>Một dòng cấu hình làm cổng đỏ vì lỗi mức thấp, hoặc làm cảnh báo tự đóng.</td></tr>
<tr><td>Ai quét lại thứ đang chạy?</td><td>Danh sách "đã phát hành" lệch với thứ thật sự chạy.</td></tr>
</tbody></table>

<h3>Một công cụ, ba đích: mỗi đích nhìn một thứ</h3>
<p>Liên tưởng ở một nhà bếp: <code>trivy fs</code> đọc <em>tờ phiếu đặt nguyên liệu</em> (lockfile). <code>trivy image</code> mở <em>hộp cơm đã đóng</em> và xem bên trong thật sự có gì. <code>trivy config</code> đọc <em>nội quy bếp</em> (Dockerfile, Terraform, YAML Kubernetes) để tìm cách làm nguy hiểm, chẳng cần món nào.</p>
<table><thead><tr><th>Lệnh</th><th>Đọc gì</th><th>Máy quét bật mặc định</th><th>Không thấy</th></tr></thead><tbody>
<tr><td><code>trivy fs .</code></td><td>Thư mục mã: lockfile như <code>package-lock.json</code>, và tệp để tìm bí mật</td><td><code>vuln</code> (lỗ hổng), <code>secret</code> (bí mật)</td><td>Gói của hệ điều hành trong ảnh nền</td></tr>
<tr><td><code>trivy image REF</code></td><td>Image đã dựng: gói hệ điều hành và gói ngôn ngữ bên trong</td><td><code>vuln</code>, <code>secret</code></td><td>Cách bạn viết Dockerfile (theo mặc định)</td></tr>
<tr><td><code>trivy config .</code></td><td>Dockerfile, Terraform, Kubernetes, Helm… tìm <em>cấu hình sai</em> (misconfiguration)</td><td>Chỉ kiểm cấu hình; không có cờ <code>--scanners</code></td><td>Lỗ hổng thư viện</td></tr>
</tbody></table>
<p>Theo tài liệu, <code>image</code> và <code>fs</code> <strong>không</strong> kiểm cấu hình sai nếu bạn không bật. Muốn có thì thêm <code>misconfig</code> vào <code>--scanners</code>, hoặc chạy riêng <code>trivy config</code>.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">PR</span><div class="lz-nbody"><div class="lz-ntitle">fs + config</div><div class="lz-nsub">Chưa cần dựng image, phản hồi sớm cho người viết mã.</div></div></div>
<div class="lz-node"><span class="lz-badge">main</span><div class="lz-nbody"><div class="lz-ntitle">image vừa dựng</div><div class="lz-nsub">Thấy cả ảnh nền. Đây là thứ sắp được phát hành.</div></div></div>
<div class="lz-node"><span class="lz-badge">đêm</span><div class="lz-nbody"><div class="lz-ntitle">image đang chạy</div><div class="lz-nsub">Dữ liệu lỗ hổng mới, image cũ.</div></div></div>
</div>

<h3>Dựng bàn thử</h3>
<p>Cần Node 22 trở lên và lab ở <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">bài 0.1</a>. Phần chạy được không cần Docker hay Trivy. Windows thì làm trong WSL.</p>
<pre><code class="language-bash">mkdir -p t52/chay/dso-5-2-trivy-ci/labflow t52/tmp/t52
cd t52
npm init -y
npm install js-yaml@4</code></pre>
<p>Lưu mọi tệp dưới đây vào <code>chay/dso-5-2-trivy-ci/</code> và luôn gõ lệnh từ <code>t52/</code>. Các tệp <code>.sh</code> cần <code>chmod +x chay/dso-5-2-trivy-ci/*.sh</code> một lần. <strong>Máy quét ở đây là bản mô phỏng</strong>: gói <code>demo-…</code> và mã <code>DEMO-2026-…</code> là bịa. Nó giữ đúng cách ba đích đọc ba thứ khác nhau và vài cờ của Trivy; nó không tải CSDL, không quét bí mật, và chỉ có một luật cấu hình.</p>
<p>Bốn tệp của dự án mẫu LabFlow (đặt trong <code>labflow/</code>). <code>package.json</code>:</p>
<pre><code class="language-json">{
  "name": "labflow-api",
  "version": "1.0.0",
  "private": true,
  "dependencies": { "demo-router": "^4.1.0", "demo-pdf": "^2.0.0" },
  "devDependencies": { "demo-testkit": "^1.4.0" }
}</code></pre>
<p><strong>Lockfile</strong> (tệp khoá: ghi đúng phiên bản đã cài) <code>package-lock.json</code>, trong đó <code>demo-testkit</code> chỉ dùng khi phát triển (<code>dev</code>):</p>
<pre><code class="language-json">{
  "name": "labflow-api",
  "lockfileVersion": 3,
  "packages": {
    "": { "name": "labflow-api" },
    "node_modules/demo-router": { "version": "4.1.0" },
    "node_modules/demo-pdf": { "version": "2.0.0" },
    "node_modules/demo-testkit": { "version": "1.4.0", "dev": true }
  }
}</code></pre>
<p><code>Dockerfile</code> (chú ý: không có dòng <code>USER</code>):</p>
<pre><code class="language-text">FROM node:22-bookworm-slim
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY . .
CMD ["node", "server.js"]</code></pre>
<p><code>docker-compose.yml</code> (cố ý mở cổng PostgreSQL ra ngoài):</p>
<pre><code class="language-yaml">services:
  db:
    image: postgres:17
    ports:
      - "5432:5432"</code></pre>
<p>Hai tệp đặt ngay trong <code>chay/dso-5-2-trivy-ci/</code>. <code>image.json</code> là "ruột" của image đã dựng; để ý <code>demo-glob</code> không có trong lockfile vì nó đi kèm ảnh nền:</p>
<pre><code class="language-json">{
  "os": { "demo-libssl": "3.0.1", "demo-zlib": "1.2.0" },
  "npm": { "demo-router": "4.1.0", "demo-pdf": "2.0.0", "demo-glob": "9.0.0" }
}</code></pre>
<p><code>advisories.json</code> là các <strong>tư vấn bảo mật</strong> (advisory: thông báo gói nào, dưới bản nào thì dính lỗi). <code>published</code> là ngày công bố lỗi, <code>fixPublished</code> là ngày có bản vá:</p>
<pre><code class="language-json">[
  { "id": "DEMO-2026-0201", "pkg": "demo-router",  "severity": "CRITICAL", "fixed": "4.2.0", "published": "2026-11-20", "fixPublished": "2026-11-20" },
  { "id": "DEMO-2026-0202", "pkg": "demo-testkit", "severity": "HIGH",     "fixed": "1.5.0", "published": "2026-11-21", "fixPublished": "2026-11-21" },
  { "id": "DEMO-2026-0203", "pkg": "demo-libssl",  "severity": "CRITICAL", "fixed": "3.0.2", "published": "2026-11-25", "fixPublished": "2026-11-25" },
  { "id": "DEMO-2026-0204", "pkg": "demo-zlib",    "severity": "HIGH",     "fixed": "1.2.1", "published": "2026-11-26", "fixPublished": "2026-12-08" },
  { "id": "DEMO-2026-0205", "pkg": "demo-glob",    "severity": "MEDIUM",   "fixed": "9.0.1", "published": "2026-11-27", "fixPublished": "2026-11-27" },
  { "id": "DEMO-2026-0206", "pkg": "demo-pdf",     "severity": "LOW",      "fixed": "2.1.0", "published": "2026-11-28", "fixPublished": "2026-11-28" },
  { "id": "DEMO-2026-0207", "pkg": "demo-libssl",  "severity": "HIGH",     "fixed": "3.0.2", "published": "2026-12-07", "fixPublished": "2026-12-07" }
]</code></pre>
<p>Máy quét mô phỏng, <code>trivy-sim.mjs</code>:</p>
<pre><code class="language-javascript">// MÔ PHỎNG nhỏ của &#96;trivy image | fs | config&#96;. KHÔNG phải Trivy.
// Giữ đúng: mỗi đích đọc thứ khác nhau; --severity, --ignore-unfixed, --exit-code; biến TRIVY_SEVERITY.
// Bỏ qua: tải CSDL, quét bí mật, mọi luật cấu hình trừ một luật về USER.
import fs from 'node:fs';
import path from 'node:path';
import { parseArgs } from 'node:util';

const here = import.meta.dirname;
const read = (f) =&gt; JSON.parse(fs.readFileSync(f, 'utf8'));
const ALL = 'UNKNOWN,LOW,MEDIUM,HIGH,CRITICAL';
const { values: o, positionals: [target] } = parseArgs({
  allowPositionals: true,
  options: {
    severity: { type: 'string' }, 'exit-code': { type: 'string' }, 'ignore-unfixed': { type: 'boolean' },
    'include-dev-deps': { type: 'boolean' }, format: { type: 'string', default: 'table' }, output: { type: 'string' },
    dir: { type: 'string', default: path.join(here, 'labflow') }, date: { type: 'string', default: '2026-12-01' },
  },
});
// Trivy thật: &#96;config&#96; không có hai cờ này
if (target === 'config' &amp;&amp; (o['ignore-unfixed'] || o['include-dev-deps'])) {
  console.error('LỖI: trivy config không có cờ --ignore-unfixed / --include-dev-deps');
  process.exit(2);
}
const severity = (o.severity ?? process.env.TRIVY_SEVERITY ?? ALL).split(',');
const advisories = read(path.join(here, 'advisories.json')).filter((a) =&gt; a.published &lt;= o.date);
const older = (a, b) =&gt; a.localeCompare(b, 'en', { numeric: true }) &lt; 0; // chỉ đúng với x.y.z

function vulns(pkgs) {
  const found = [];
  for (const a of advisories) {
    const version = pkgs[a.pkg];
    const fixed = a.fixPublished &lt;= o.date ? a.fixed : '';
    if (!version || (fixed &amp;&amp; !older(version, fixed))) continue;
    found.push({ VulnerabilityID: a.id, PkgName: a.pkg, InstalledVersion: version, FixedVersion: fixed, Severity: a.severity });
  }
  return found.filter((v) =&gt; severity.includes(v.Severity) &amp;&amp; (!o['ignore-unfixed'] || v.FixedVersion));
}
const pkgResult = (Target, Class, pkgs) =&gt; ({
  Target, Class, Packages: Object.entries(pkgs).map(([Name, Version]) =&gt; ({ Name, Version })), Vulnerabilities: vulns(pkgs),
});

let Results;
if (target === 'fs') {
  const lock = read(path.join(o.dir, 'package-lock.json'));
  const pkgs = {};
  for (const [key, p] of Object.entries(lock.packages)) {
    if (key &amp;&amp; (o['include-dev-deps'] || !p.dev)) pkgs[key.split('node_modules/').pop()] = p.version;
  }
  Results = [pkgResult('package-lock.json', 'lang-pkgs', pkgs)];
} else if (target === 'image') {
  const inv = read(path.join(here, 'image.json'));
  Results = [pkgResult('demo-os', 'os-pkgs', inv.os), pkgResult('Node.js', 'lang-pkgs', inv.npm)];
} else if (target === 'config') {
  const users = [...fs.readFileSync(path.join(o.dir, 'Dockerfile'), 'utf8').matchAll(/^USER&#92;s+(&#92;S+)/gim)];
  const last = users.at(-1)?.[1].split(':')[0];
  const bad = !last || last === 'root' || last === '0';
  Results = [{
    Target: 'Dockerfile', Class: 'config',
    Misconfigurations: bad &amp;&amp; severity.includes('HIGH')
      ? [{ ID: 'DS002', Severity: 'HIGH', Title: 'container chạy bằng root (thiếu USER không phải root)', Status: 'FAIL' }] : [],
  }];
} else {
  console.error('cách dùng: trivy-sim.mjs image|fs|config [cờ]');
  process.exit(2);
}

const findings = Results.flatMap((r) =&gt; r.Vulnerabilities ?? r.Misconfigurations);
if (o.format === 'json') {
  fs.writeFileSync(o.output, JSON.stringify({ SchemaVersion: 2, ArtifactName: target, Results }, null, 2));
} else {
  console.log(&#96;MÔ PHỎNG trivy &#36;{target} (không phải Trivy thật)&#96;);
  for (const r of Results) {
    console.log(&#96;  &#36;{r.Target} [&#36;{r.Class}]&#36;{r.Packages ? &#96; đọc &#36;{r.Packages.length} gói&#96; : ''}&#96;);
    for (const v of r.Vulnerabilities ?? []) {
      console.log(&#96;    &#36;{v.VulnerabilityID} &#36;{v.Severity.padEnd(8)} &#36;{v.PkgName.padEnd(12)} &#36;{v.InstalledVersion} -&gt; &#36;{v.FixedVersion || '(chưa có bản vá)'}&#96;);
    }
    for (const m of r.Misconfigurations ?? []) console.log(&#96;    &#36;{m.ID} &#36;{m.Severity.padEnd(8)} &#36;{m.Title}&#96;);
  }
  console.log(&#96;  tổng: &#36;{findings.length} phát hiện&#96;);
}
const code = Number(o['exit-code'] ?? process.env.TRIVY_EXIT_CODE ?? 0);
process.exitCode = findings.length ? code : 0;</code></pre>

<h3>Chạy thử 1: cùng một dự án, ba kết quả khác nhau</h3>
<pre><code class="language-bash">#!/usr/bin/env bash
# Cùng một dự án, ba đích quét. Không đặt cờ nào.
sim="node chay/dso-5-2-trivy-ci/trivy-sim.mjs"
for target in fs image config; do
  $sim "$target"
  echo "exit $?"
done
echo '--- fs thêm --include-dev-deps'
$sim fs --include-dev-deps
echo "exit $?"</code></pre>
<pre><code class="language-bash">./chay/dso-5-2-trivy-ci/01-three-targets.sh</code></pre>
<div class="out">MÔ PHỎNG trivy fs (không phải Trivy thật)
  package-lock.json [lang-pkgs] đọc 2 gói
    DEMO-2026-0201 CRITICAL demo-router  4.1.0 -&gt; 4.2.0
    DEMO-2026-0206 LOW      demo-pdf     2.0.0 -&gt; 2.1.0
  tổng: 2 phát hiện
exit 0
MÔ PHỎNG trivy image (không phải Trivy thật)
  demo-os [os-pkgs] đọc 2 gói
    DEMO-2026-0203 CRITICAL demo-libssl  3.0.1 -&gt; 3.0.2
    DEMO-2026-0204 HIGH     demo-zlib    1.2.0 -&gt; (chưa có bản vá)
  Node.js [lang-pkgs] đọc 3 gói
    DEMO-2026-0201 CRITICAL demo-router  4.1.0 -&gt; 4.2.0
    DEMO-2026-0205 MEDIUM   demo-glob    9.0.0 -&gt; 9.0.1
    DEMO-2026-0206 LOW      demo-pdf     2.0.0 -&gt; 2.1.0
  tổng: 5 phát hiện
exit 0
MÔ PHỎNG trivy config (không phải Trivy thật)
  Dockerfile [config]
    DS002 HIGH     container chạy bằng root (thiếu USER không phải root)
  tổng: 1 phát hiện
exit 0
--- fs thêm --include-dev-deps
MÔ PHỎNG trivy fs (không phải Trivy thật)
  package-lock.json [lang-pkgs] đọc 3 gói
    DEMO-2026-0201 CRITICAL demo-router  4.1.0 -&gt; 4.2.0
    DEMO-2026-0202 HIGH     demo-testkit 1.4.0 -&gt; 1.5.0
    DEMO-2026-0206 LOW      demo-pdf     2.0.0 -&gt; 2.1.0
  tổng: 3 phát hiện
exit 0</div>
<p>Đọc từng khối:</p>
<ul>
<li><code>fs</code> đọc 2 gói. <code>demo-testkit</code> bị bỏ vì là phụ thuộc dev. Trivy thật cũng bỏ phụ thuộc dev của npm theo mặc định; cờ <code>--include-dev-deps</code> bật lại (chỉ có ở <code>fs</code>/<code>repo</code>, tài liệu ghi cho npm, yarn, gradle).</li>
<li><code>image</code> thấy thêm hai thứ <code>fs</code> không thể thấy: gói hệ điều hành, và <code>demo-glob</code> của ảnh nền.</li>
<li><code>config</code> chỉ nói về Dockerfile: container chạy bằng <strong>root</strong> (tài khoản toàn quyền).</li>
<li>Không có dòng nào về <code>docker-compose.yml</code>. Đây không phải lỗi của bản mô phỏng: danh sách loại tệp trong tài liệu Trivy (đọc 09/12/2026) <strong>không có Docker Compose</strong>. Cổng PostgreSQL phơi ra cần công cụ khác hoặc luật tự viết (<a href="/courses/devsecops/learn?lessonSlug=dso-5-3-iac">bài 5.3</a>, <a href="/courses/devsecops/learn?lessonSlug=dso-9-1-opa">bài 9.1</a>).</li>
<li>Cả bốn lượt đều <code>exit 0</code>. <strong>Mã thoát</strong> (con số chương trình trả về; 0 nghĩa là "ổn") chưa hề được bật.</li>
</ul>
<div class="callout warn"><p><strong>Nếu… thì sao</strong> một đồ án SWP391 chỉ chạy <code>trivy fs</code> rồi ghi "image đã quét bảo mật"? Câu đó sai: toàn bộ ảnh nền chưa ai nhìn. Khi bảo vệ, giảng viên hỏi "lỗi của hệ điều hành trong image thì sao" là hết đường trả lời.</p></div>

<h3>Mức chặn: nghiêm trọng đến đâu, và đã vá được chưa</h3>
<p><strong>Cổng chặn</strong> (gate) là bước làm pipeline dừng. Với Trivy, cổng ghép từ vài cờ:</p>
<table><thead><tr><th>Cờ</th><th>Nghĩa</th><th>Có ở</th></tr></thead><tbody>
<tr><td><code>--severity HIGH,CRITICAL</code></td><td>Chỉ xét các <strong>mức nghiêm trọng</strong> (severity) này. Mặc định là cả năm: UNKNOWN, LOW, MEDIUM, HIGH, CRITICAL.</td><td>image, fs, config</td></tr>
<tr><td><code>--ignore-unfixed</code></td><td>Chỉ giữ lỗi <strong>đã có bản vá</strong>. Mọi trạng thái "chưa vá" đều bị bỏ (xem ngay dưới).</td><td>image, fs (config <em>không có</em>)</td></tr>
<tr><td><code>--exit-code N</code></td><td>Còn phát hiện sau khi lọc thì thoát với mã N.</td><td>image, fs, config</td></tr>
<tr><td><code>--exit-on-eol N</code></td><td>Hệ điều hành nền hết hỗ trợ (EOL) thì thoát N. Trong mã v0.70.0, kiểm tra này đứng trước <code>--exit-code</code>.</td><td>image</td></tr>
</tbody></table>
<p>Vì sao <code>config</code> không có <code>--ignore-unfixed</code>? Lỗi cấu hình không cần "chờ nhà cung cấp vá": bạn tự sửa được tệp. Nên cổng cấu hình chỉ lọc theo mức.</p>
<p><strong><code>--ignore-unfixed</code> giấu nhiều hơn tên gọi.</strong> Theo tài liệu lọc của Trivy, nó là viết tắt của <code>--ignore-status affected,will_not_fix,fix_deferred,end_of_life</code>. Tức là ngoài lỗi đang chờ vá (<code>affected</code>), nó giấu cả lỗi nhà cung cấp tuyên bố <em>sẽ không vá</em> (<code>will_not_fix</code>), lỗi bị hoãn (<code>fix_deferred</code>) và gói đã <em>hết hỗ trợ</em> (<code>end_of_life</code>). Với <code>will_not_fix</code> và <code>end_of_life</code>, chờ thêm cũng không có bản vá: phải đổi ảnh nền (hoặc thay gói), hoặc ghi nhận rủi ro có người chịu trách nhiệm và hạn xem lại. Muốn lọc hẹp hơn thì dùng <code>--ignore-status</code>, ví dụ <code>--ignore-status affected,fix_deferred</code> vẫn để hai nhóm kia hiện ra. Trạng thái được hỗ trợ tuỳ hệ điều hành: theo cùng trang đó, RHEL có đủ các nhóm trên; Debian có <code>fixed</code>, <code>affected</code>, <code>fix_deferred</code>, <code>end_of_life</code>; nhiều hệ khác chỉ có <code>fixed</code> và <code>affected</code>.</p>
<p>Chọn <code>N</code> là số nào? Mẹo: đừng dùng 1. Khi chính công cụ gặp sự cố (ví dụ tải CSDL hỏng) nó cũng thoát khác 0. Đặt mã riêng, ở đây là 5, thì nhìn log biết ngay "có lỗ hổng" hay "máy quét hỏng".</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Ba cổng. Mã 5 = "có phát hiện", để không lẫn với lỗi của chính công cụ.
sim="node chay/dso-5-2-trivy-ci/trivy-sim.mjs"
$sim fs --severity HIGH,CRITICAL --ignore-unfixed --exit-code 5
echo "cổng fs: exit $?"
$sim image --severity HIGH,CRITICAL --ignore-unfixed --exit-code 5
echo "cổng image: exit $?"
$sim config --severity HIGH,CRITICAL --exit-code 5
echo "cổng config: exit $?"
$sim config --ignore-unfixed
echo "config kèm cờ lạ: exit $?"</code></pre>
<pre><code class="language-bash">./chay/dso-5-2-trivy-ci/02-gates.sh</code></pre>
<div class="out">MÔ PHỎNG trivy fs (không phải Trivy thật)
  package-lock.json [lang-pkgs] đọc 2 gói
    DEMO-2026-0201 CRITICAL demo-router  4.1.0 -&gt; 4.2.0
  tổng: 1 phát hiện
cổng fs: exit 5
MÔ PHỎNG trivy image (không phải Trivy thật)
  demo-os [os-pkgs] đọc 2 gói
    DEMO-2026-0203 CRITICAL demo-libssl  3.0.1 -&gt; 3.0.2
  Node.js [lang-pkgs] đọc 3 gói
    DEMO-2026-0201 CRITICAL demo-router  4.1.0 -&gt; 4.2.0
  tổng: 2 phát hiện
cổng image: exit 5
MÔ PHỎNG trivy config (không phải Trivy thật)
  Dockerfile [config]
    DS002 HIGH     container chạy bằng root (thiếu USER không phải root)
  tổng: 1 phát hiện
cổng config: exit 5
LỖI: trivy config không có cờ --ignore-unfixed / --include-dev-deps
config kèm cờ lạ: exit 2</div>
<p>Cả ba cổng đỏ, đúng như muốn. Lưu ý cổng image: <code>demo-zlib</code> (HIGH, chưa có bản vá) <em>không</em> làm đỏ, vì <code>--ignore-unfixed</code> đã giấu nó. Rủi ro đó vẫn còn; <a href="/courses/devsecops/learn?lessonSlug=dso-5-1-neu-da-hoc-docker">bài 5.1</a> đã bàn cách theo dõi. Dòng cuối: dùng cờ không tồn tại cho <code>config</code> là một lỗi, không phải một lượt quét sạch (mã 2 là của bản mô phỏng).</p>
<p>Giờ vá hai chỗ rồi quét lại. Vá trên bản sao để dự án gốc còn nguyên:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Vá trên BẢN SAO rồi quét lại đúng hai cổng fs và config.
set -u
sim="node chay/dso-5-2-trivy-ci/trivy-sim.mjs"
rm -rf tmp/t52/fixed
mkdir -p tmp/t52
cp -R chay/dso-5-2-trivy-ci/labflow tmp/t52/fixed
# nâng demo-router trong lockfile (dự án thật: npm install demo-router@4.2.0)
node -e '
const fs = require("node:fs");
const file = "tmp/t52/fixed/package-lock.json";
const lock = JSON.parse(fs.readFileSync(file, "utf8"));
lock.packages["node_modules/demo-router"].version = "4.2.0";
fs.writeFileSync(file, JSON.stringify(lock, null, 2));
'
# thêm USER node trước dòng CMD
node -e '
const fs = require("node:fs");
const file = "tmp/t52/fixed/Dockerfile";
fs.writeFileSync(file, fs.readFileSync(file, "utf8").replace("CMD ", "USER node&#92;nCMD "));
'
$sim fs --dir tmp/t52/fixed --severity HIGH,CRITICAL --ignore-unfixed --exit-code 5
echo "cổng fs: exit $?"
$sim config --dir tmp/t52/fixed --severity HIGH,CRITICAL --exit-code 5
echo "cổng config: exit $?"</code></pre>
<pre><code class="language-bash">./chay/dso-5-2-trivy-ci/03-fix.sh</code></pre>
<div class="out">MÔ PHỎNG trivy fs (không phải Trivy thật)
  package-lock.json [lang-pkgs] đọc 2 gói
  tổng: 0 phát hiện
cổng fs: exit 0
MÔ PHỎNG trivy config (không phải Trivy thật)
  Dockerfile [config]
  tổng: 0 phát hiện
cổng config: exit 0</div>
<p>Vòng đời của một phát hiện là vậy: <strong>phát hiện → vá → quét lại → xanh</strong>. Với image, vá nghĩa là dựng image mới, thường trên ảnh nền mới hơn.</p>
<div class="callout ok"><p>Với người dùng Node: sửa lỗi ở gói bạn khai thì nâng phiên bản rồi commit lockfile; sửa lỗi ở gói của ảnh nền thì đổi dòng <code>FROM</code>. Nâng gói trong <code>package.json</code> không bao giờ chạm tới gói hệ điều hành.</p></div>

<h3>Mã thoát bị nuốt: cổng đỏ mà bước vẫn xanh</h3>
<p>CI không đọc bảng kết quả. Nó chỉ nhìn mã thoát của bước. Trong shell, vài cách viết làm mất mã đó. <code>fake-scan.sh</code> đóng vai máy quét vừa tìm thấy lỗi:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# máy quét giả: in một phát hiện rồi thoát 5
echo 'DEMO-2026-0201 CRITICAL demo-router'
exit 5</code></pre>
<p><code>04-swallow.sh</code> chạy nó theo bốn cách. <code>tee</code> là lệnh vừa in vừa ghi ra tệp; <code>pipefail</code> là tuỳ chọn "một khâu trong đường ống lệnh hỏng thì cả đường ống hỏng":</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Bốn cách viết bước quét trong CI. Chạy bằng bash THẬT.
cd chay/dso-5-2-trivy-ci || exit 1
mkdir -p ../../tmp/t52
log=../../tmp/t52/scan.log

try() {
  local title=$1 script=$2
  shift 2
  bash "$@" -c "$script" &gt;/dev/null 2&gt;&amp;1
  echo "$title -&gt; bước thoát $?"
}
try 'bash -e,           ./fake-scan.sh            ' "./fake-scan.sh" -e
try 'bash -e,           ./fake-scan.sh | tee log  ' "./fake-scan.sh | tee $log" -e
try 'bash -eo pipefail, ./fake-scan.sh | tee log  ' "./fake-scan.sh | tee $log" -eo pipefail
try 'bash -eo pipefail, ./fake-scan.sh || true    ' "./fake-scan.sh || true" -eo pipefail</code></pre>
<pre><code class="language-bash">./chay/dso-5-2-trivy-ci/04-swallow.sh</code></pre>
<div class="out">bash -e,           ./fake-scan.sh             -&gt; bước thoát 5
bash -e,           ./fake-scan.sh | tee log   -&gt; bước thoát 0
bash -eo pipefail, ./fake-scan.sh | tee log   -&gt; bước thoát 5
bash -eo pipefail, ./fake-scan.sh || true     -&gt; bước thoát 0</div>
<p>Theo tài liệu GitHub Actions, bước <code>run:</code> trên Linux khi <em>không</em> khai <code>shell</code> chạy bằng <code>bash -e {0}</code>, còn khai <code>shell: bash</code> thì chạy bằng <code>bash --noprofile --norc -eo pipefail {0}</code>. Vậy dòng thứ hai ở trên chính là cái bẫy mặc định.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "thêm <code>| tee</code> để lưu log" làm cổng tắt.</strong> <code>trivy … --exit-code 5 | tee scan.log</code> trong bước không khai <code>shell</code> sẽ lấy mã thoát của <code>tee</code>, tức 0. <code>|| true</code> và <code>continue-on-error: true</code> cũng cho đi tiếp. Tránh: dùng <code>--output</code> của Trivy để ghi tệp, hoặc khai <code>shell: bash</code>; và thử cố ý cho một lỗi đi qua để thấy cổng đỏ thật.</p></div>

<h3>Xuất SARIF: đưa kết quả lên tab Security</h3>
<p>Bảng chữ trong log trôi mất sau vài ngày. <code>--format sarif</code> ghi tệp SARIF 2.1.0; action <code>github/codeql-action/upload-sarif</code> tải nó lên để thành cảnh báo có trạng thái. Trong mã Trivy v0.70.0, mức được đổi như sau:</p>
<table><thead><tr><th>Mức của Trivy</th><th><code>level</code> trong SARIF</th><th><code>security-severity</code> khi không có điểm CVSS</th></tr></thead><tbody>
<tr><td>CRITICAL</td><td>error</td><td>9.5</td></tr>
<tr><td>HIGH</td><td>error</td><td>8.0</td></tr>
<tr><td>MEDIUM</td><td>warning</td><td>5.5</td></tr>
<tr><td>LOW</td><td>note</td><td>2.0</td></tr>
<tr><td>UNKNOWN</td><td>note</td><td>0.0</td></tr>
</tbody></table>
<p><strong>CVSS</strong> là thang điểm 0–10 mô tả độ nặng của lỗ hổng. Với lỗi thư viện, nếu nguồn dữ liệu có điểm CVSS v3 thì Trivy dùng điểm đó thay cho số trong bảng. GitHub xếp <code>security-severity</code> trên 9.0 là critical, 7.0–8.9 là high, 4.0–6.9 là medium, 0.1–3.9 là low.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Quét để BÁO</span><span class="lz-d">Mọi mức, định dạng SARIF, không chặn.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tải lên</span><span class="lz-d">Mỗi đích một <code>category</code> (nhãn phân nhóm) riêng.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Quét để CHẶN</span><span class="lz-d">Hẹp: HIGH, CRITICAL, có bản vá, mã thoát 5.</span></div>
</div>
<p>Báo trước, chặn sau. Nếu đảo thứ tự, cổng đỏ sẽ làm bước tải lên bị bỏ qua (bước sau một bước hỏng không chạy, trừ khi có <code>if: &#36;{{ !cancelled() }}</code>), đúng lúc bạn cần xem cảnh báo nhất.</p>

<h3>Chạy thử: hai cái bẫy của SARIF</h3>
<p><strong>Bẫy mức nghiêm trọng.</strong> Trong <code>entrypoint.sh</code> của <code>trivy-action</code> v0.36.0, khi <code>format: sarif</code> mà <code>limit-severities-for-sarif</code> không đúng chữ <code>true</code>, script xoá biến <code>TRIVY_SEVERITY</code>: mọi mức được tính. Mô phỏng đúng nhánh đó, trên bản đã vá (chỉ còn một lỗi LOW):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# MÔ PHỎNG đoạn xử lý SARIF trong entrypoint.sh của trivy-action v0.36.0.
# Đích: bản đã vá ở bước 3 (chỉ còn một lỗi LOW). Chạy 03-fix.sh trước.
sim="node chay/dso-5-2-trivy-ci/trivy-sim.mjs"

run() {
  local format=$1 limit=$2
  (
    export TRIVY_SEVERITY=HIGH,CRITICAL TRIVY_EXIT_CODE=1
    if [ "$format" = sarif ] &amp;&amp; [ "$limit" != true ]; then
      unset TRIVY_SEVERITY
    fi
    $sim fs --dir tmp/t52/fixed &gt;tmp/t52/run.txt
    code=$?
    echo "format=$format limit-severities-for-sarif=&#36;{limit:-(không đặt)} -&gt; $(grep 'tổng' tmp/t52/run.txt | xargs), exit $code"
  )
}
echo 'severity=HIGH,CRITICAL exit-code=1 trong cả ba lượt'
run table ''
run sarif ''
run sarif true</code></pre>
<pre><code class="language-bash">./chay/dso-5-2-trivy-ci/05-sarif-severity.sh</code></pre>
<div class="out">severity=HIGH,CRITICAL exit-code=1 trong cả ba lượt
format=table limit-severities-for-sarif=(không đặt) -&gt; tổng: 0 phát hiện, exit 0
format=sarif limit-severities-for-sarif=(không đặt) -&gt; tổng: 1 phát hiện, exit 1
format=sarif limit-severities-for-sarif=true -&gt; tổng: 0 phát hiện, exit 0</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — một bước vừa xuất SARIF vừa làm cổng.</strong> Đặt <code>format: sarif</code>, <code>severity: HIGH,CRITICAL</code>, <code>exit-code: '1'</code> chung một bước thì một lỗi LOW cũng làm đỏ. Đội sẽ tưởng cổng "bị điên" rồi tắt nó. Tránh: tách hai bước báo và chặn như trên; nếu thật sự muốn SARIF đã lọc thì đặt <code>limit-severities-for-sarif: true</code>.</p></div>
<p><strong>Bẫy category.</strong> Code scanning giữ một bộ kết quả cho mỗi cặp công cụ + category; bộ mới thay bộ cũ. (Theo tài liệu, hai tệp trùng cặp trong <em>cùng một</em> workflow bị từ chối; việc thay thế xảy ra giữa các lượt hay workflow khác nhau.) <code>06-sarif.mjs</code>:</p>
<pre><code class="language-javascript">// MÔ PHỎNG: đổi báo cáo JSON sang SARIF theo bảng mức của Trivy v0.70.0, rồi "tải lên" kiểu code scanning.
// Bỏ qua: điểm CVSS thật của nguồn (Trivy ưu tiên dùng nếu có), vân tay cảnh báo, nhánh và PR.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const LEVEL = { CRITICAL: 'error', HIGH: 'error', MEDIUM: 'warning', LOW: 'note', UNKNOWN: 'note' };
const SCORE = { CRITICAL: '9.5', HIGH: '8.0', MEDIUM: '5.5', LOW: '2.0', UNKNOWN: '0.0' };
fs.mkdirSync('tmp/t52', { recursive: true });

function toSarif(target) {
  const json = &#96;tmp/t52/&#36;{target}.json&#96;;
  execFileSync('node', [&#96;&#36;{import.meta.dirname}/trivy-sim.mjs&#96;, target, '--format', 'json', '--output', json]);
  const found = JSON.parse(fs.readFileSync(json, 'utf8')).Results.flatMap((r) =&gt; r.Vulnerabilities ?? []);
  const sarif = {
    version: '2.1.0',
    runs: [{
      tool: { driver: { name: 'Trivy-sim', rules: found.map((v) =&gt; ({
        id: v.VulnerabilityID, properties: { 'security-severity': SCORE[v.Severity] } })) } },
      results: found.map((v) =&gt; ({
        ruleId: v.VulnerabilityID, level: LEVEL[v.Severity], message: { text: &#96;&#36;{v.PkgName} &#36;{v.InstalledVersion}&#96; },
        locations: [{ physicalLocation: { artifactLocation: { uri: 'package-lock.json' } } }] })),
    }],
  };
  fs.writeFileSync(&#96;tmp/t52/&#36;{target}.sarif&#96;, JSON.stringify(sarif, null, 2));
  return sarif;
}

console.log('MÔ PHỎNG (không phải Trivy/GitHub thật)');
const fsSarif = toSarif('fs');
const imageSarif = toSarif('image');
for (const r of imageSarif.runs[0].results) {
  const rule = imageSarif.runs[0].tool.driver.rules.find((x) =&gt; x.id === r.ruleId);
  console.log(&#96;&#36;{r.ruleId}  level=&#36;{r.level.padEnd(7)} security-severity=&#36;{rule.properties['security-severity']}&#96;);
}

// code scanning giữ MỘT bộ kết quả cho mỗi cặp (công cụ, category): bản sau thay bản trước
function upload(store, sarif, category) {
  const key = &#96;&#36;{sarif.runs[0].tool.driver.name}/&#36;{category}&#96;;
  const before = store.get(key) ?? [];
  const now = sarif.runs[0].results.map((r) =&gt; r.ruleId);
  const closed = before.filter((id) =&gt; !now.includes(id));
  store.set(key, now);
  const open = new Set([...store.values()].flat());
  console.log(&#96;  tải &#36;{String(now.length)} kết quả vào &#36;{key.padEnd(22)} bị đóng: &#36;{closed.length}  còn mở: &#36;{open.size} mã&#96;);
}
for (const [title, categories] of [['chung một category', ['trivy', 'trivy']], ['mỗi đích một category', ['trivy-image', 'trivy-fs']]]) {
  console.log(title);
  const store = new Map();
  upload(store, imageSarif, categories[0]);
  upload(store, fsSarif, categories[1]);
}</code></pre>
<pre><code class="language-bash">node chay/dso-5-2-trivy-ci/06-sarif.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Trivy/GitHub thật)
DEMO-2026-0203  level=error   security-severity=9.5
DEMO-2026-0204  level=error   security-severity=8.0
DEMO-2026-0201  level=error   security-severity=9.5
DEMO-2026-0205  level=warning security-severity=5.5
DEMO-2026-0206  level=note    security-severity=2.0
chung một category
  tải 5 kết quả vào Trivy-sim/trivy        bị đóng: 0  còn mở: 5 mã
  tải 2 kết quả vào Trivy-sim/trivy        bị đóng: 3  còn mở: 2 mã
mỗi đích một category
  tải 5 kết quả vào Trivy-sim/trivy-image  bị đóng: 0  còn mở: 5 mã
  tải 2 kết quả vào Trivy-sim/trivy-fs     bị đóng: 0  còn mở: 5 mã</div>
<p>Chung một category: lượt <code>fs</code> "đóng" 3 cảnh báo của image dù chẳng ai sửa gì. Trên màn hình trông như đội vừa vá được ba lỗi.</p>
<p>Điều kiện dùng thật (theo tài liệu GitHub): job cần <code>security-events: write</code>; kho private cần thêm <code>actions: read</code> và phải bật GitHub Code Security. Một tệp SARIF nén gzip tối đa 10 MB. Kho private chưa có tính năng đó (hay gặp ở đồ án sinh viên) thì bước tải lên sẽ hỏng; giữ báo cáo bằng artifact (tệp lưu kèm lượt chạy), cách sửa YAML ở mục "Ghép thành hai workflow". Muốn đổi một báo cáo JSON đã có sang SARIF mà không quét lại, Trivy có lệnh <code>trivy convert</code>; lệnh này có <code>--severity</code> và <code>--exit-code</code> nhưng <strong>không</strong> có <code>--ignore-unfixed</code>.</p>

<h3>Cache CSDL lỗ hổng: nhanh hơn, nhưng đừng để nó thiu</h3>
<p>Trivy không chứa sẵn danh sách lỗ hổng. Nó tải <strong>CSDL lỗ hổng</strong> (vulnerability DB) về <strong>thư mục cache</strong> (kho tạm trên đĩa, đổi bằng <code>--cache-dir</code> hoặc <code>TRIVY_CACHE_DIR</code>). Mặc định nó lấy từ <code>mirror.gcr.io/aquasec/trivy-db:2</code>, dự phòng <code>ghcr.io/aquasecurity/trivy-db:2</code>. Dự án Java còn có CSDL chỉ mục riêng; quét cấu hình có gói luật riêng. Runner của GitHub là máy mới mỗi lần, nên không cache thì job nào cũng tải lại: chậm và phụ thuộc vào registry (kho chứa image) đang sống.</p>
<p>Liên tưởng: CSDL là <em>danh sách thu hồi thực phẩm</em>. Chép một bản dán trong bếp thì đỡ phải ra phường đọc; nhưng bản dán từ tháng trước thì vô dụng.</p>
<p><code>trivy-action</code> v0.36.0 đã bật sẵn <code>cache: 'true'</code>: khoá là <code>cache-trivy-&lt;ngày&gt;</code>, kèm <code>restore-keys: cache-trivy-</code> (không trúng khoá thì lấy bản gần nhất cùng tiền tố). Khoá cache đã lưu thì không ghi đè — xem <a href="/courses/github-actions/learn?lessonSlug=ga-5-2-khoa-cache">GitHub Actions 5.2</a>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Đêm, trên main</span><span class="lz-t">Tải CSDL</span><span class="lz-d">Một job chỉ tải, rồi lưu cache theo ngày.</span></div>
<div class="lz-step"><span class="lz-k">Mỗi PR</span><span class="lz-t">Khôi phục</span><span class="lz-d">PR đọc được cache của nhánh mặc định.</span></div>
<div class="lz-step"><span class="lz-k">Trước khi quét</span><span class="lz-t">Kiểm độ tươi</span><span class="lz-d">CSDL quá cũ thì dừng, không báo xanh.</span></div>
</div>
<p>Quy tắc cache của GitHub cần nhớ: một lượt chạy đọc được cache của nhánh hiện tại, nhánh mặc định (và nhánh đích của PR), không đọc được của nhánh anh em; mục không được dùng quá 7 ngày bị xoá; mặc định mỗi kho 10 GB.</p>
<p><strong>Thứ tự đặt chốt rất dễ sai.</strong> <code>trivy-action</code> khôi phục cache <em>ngay bên trong bước quét</em> (bước con "Restore DB from cache" trong <code>action.yaml</code>). Runner lại là máy mới. Nên chốt đặt trước bước quét sẽ chưa thấy <code>db/metadata.json</code> nào và <em>lần nào cũng</em> thoát 2, dù cache hoàn toàn tốt. Muốn kiểm trước khi quét, bạn phải tự khôi phục cache:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">✗</span><div class="lz-nbody"><div class="lz-ntitle">Sai: chốt → trivy-action (tự khôi phục rồi quét)</div><div class="lz-nsub">Lúc chốt chạy, thư mục cache còn trống. Luôn đỏ.</div></div></div>
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">actions/cache/restore</div><div class="lz-nsub">Đưa CSDL từ cache về <code>.cache/trivy</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">node db-fresh.mjs .cache/trivy 48</div><div class="lz-nsub">Cũ quá hoặc không có thì dừng job.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">trivy-action, cache tắt, không cập nhật CSDL</div><div class="lz-nsub">Quét đúng bản vừa kiểm.</div></div></div>
</div>
<p><code>trivy-gate-fresh.yml</code> viết đúng thứ tự đó:</p>
<pre><code class="language-yaml">name: trivy-gate-fresh

on:
  pull_request:

permissions: {}

jobs:
  repo:
    runs-on: ubuntu-24.04
    timeout-minutes: 15
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - id: date
        run: echo "date=$(date +'%Y-%m-%d')" &gt;&gt; "$GITHUB_OUTPUT"
      # 1) khôi phục TRƯỚC; path viết y hệt lúc lưu ở trivy-db.yml
      - uses: actions/cache/restore@27d5ce7f107fe9357f9df03efb73ab90386fccae # v5.0.5
        with:
          path: &#36;{{ github.workspace }}/.cache/trivy
          key: cache-trivy-&#36;{{ steps.date.outputs.date }}
          restore-keys: cache-trivy-
      # 2) chốt độ tươi (db-fresh.mjs commit ở gốc kho)
      - run: node db-fresh.mjs .cache/trivy 48
      # 3) quét bằng đúng CSDL vừa kiểm
      - uses: aquasecurity/trivy-action@ed142fd0673e97e23eac54620cfb913e5ce36c25 # v0.36.0
        with:
          version: v0.70.0
          scan-type: fs
          scanners: vuln
          severity: HIGH,CRITICAL
          ignore-unfixed: 'true'
          exit-code: '5'
          cache: 'false' # action không tự khôi phục nữa; vẫn cài Trivy
        env:
          TRIVY_SKIP_DB_UPDATE: 'true'</code></pre>
<ul>
<li><code>path</code> của bước khôi phục phải <em>viết y hệt</em> lúc lưu. Cache của GitHub phân biệt phiên bản theo chính chuỗi <code>path</code>: lưu bằng <code>&#36;{{ github.workspace }}/.cache/trivy</code> (như <code>trivy-db.yml</code> và mặc định của action) mà khôi phục bằng <code>.cache/trivy</code> thì không bao giờ trúng. Riêng <code>db-fresh.mjs</code> chỉ đọc đĩa nên dùng đường tương đối được.</li>
<li><code>cache: 'false'</code> chỉ tắt cache, <em>không</em> tắt cài đặt: action vẫn cài Trivy. Đừng thêm <code>skip-setup-trivy: true</code> nếu bạn không tự cài.</li>
<li><code>TRIVY_SKIP_DB_UPDATE: 'true'</code> giữ Trivy không tải đè bản vừa kiểm. Không có chốt đứng trước thì đừng đặt biến này.</li>
<li>Chưa từng có cache (kho mới) thì chốt đỏ: chạy <code>trivy-db.yml</code> một lần trên nhánh mặc định (<code>workflow_dispatch</code>) trước.</li>
</ul>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có runner GitHub) — trên máy bạn, cần thấy:</strong> sau khi đã chạy <code>trivy-db.yml</code>, mở PR: bước khôi phục báo trúng khoá <code>cache-trivy-…</code>, chốt in tuổi CSDL, rồi Trivy quét mà không tải CSDL lỗ hổng. Đạt khi: đổi trần <code>48</code> thành <code>0</code> thì job dừng ở chốt (trừ khi CSDL được dựng chưa đầy một giờ) và bước quét không chạy.</p></div>
<p>Hai workflow ở mục "Ghép thành hai workflow" <em>không</em> bỏ qua cập nhật CSDL, để Trivy tự cập nhật; mẫu trên dành cho đội muốn quét mà không tải. <code>07-db-cache.mjs</code> mô phỏng bảy job:</p>
<pre><code class="language-javascript">// MÔ PHỎNG cache CSDL lỗ hổng: khoá theo ngày + restore-keys như trivy-action v0.36.0.
// Bỏ qua: dung lượng, phạm vi theo nhánh, xoá cache cũ, lịch phát hành thật của CSDL.
const caches = new Map(); // khoá cache đã lưu thì không ghi đè

function job(day, name, { skipDbUpdate = false } = {}) {
  const key = &#96;cache-trivy-2026-12-0&#36;{day}&#96;;
  const exact = caches.has(key);
  const restoredKey = exact ? key : [...caches.keys()].filter((k) =&gt; k.startsWith('cache-trivy-')).at(-1);
  let db = restoredKey ? caches.get(restoredKey) : 0; // db = ngày của CSDL đang có, 0 = chưa có
  let action = 'dùng lại';
  if (db &lt; day &amp;&amp; !skipDbUpdate) { db = day; action = 'TẢI mới'; }
  const save = !exact &amp;&amp; db &gt; 0;
  if (save) caches.set(key, db);
  const cacheState = exact ? 'trúng khoá' : restoredKey ? 'trúng restore-keys' : 'trượt';
  const age = db ? &#96;CSDL cũ &#36;{day - db} ngày&#96; : 'KHÔNG có CSDL';
  console.log(&#96;ngày &#36;{day} &#36;{name.padEnd(8)} cache: &#36;{cacheState.padEnd(18)} &#36;{action.padEnd(8)} &#36;{age}&#36;{save ? ', lưu khoá mới' : ''}&#96;);
}

console.log('MÔ PHỎNG (không phải actions/cache hay Trivy thật)');
console.log('-- để mặc định: Trivy tự cập nhật khi CSDL cũ');
job(1, 'PR-1'); job(1, 'PR-2'); job(2, 'PR-3'); job(2, 'PR-4');
console.log('-- mọi job quét đặt skip-db-update, và job cập nhật cache đã hỏng từ ngày 3');
for (const day of [3, 5, 8]) job(day, &#96;PR-ngày&#36;{day}&#96;, { skipDbUpdate: true });</code></pre>
<pre><code class="language-bash">node chay/dso-5-2-trivy-ci/07-db-cache.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải actions/cache hay Trivy thật)
-- để mặc định: Trivy tự cập nhật khi CSDL cũ
ngày 1 PR-1     cache: trượt              TẢI mới  CSDL cũ 0 ngày, lưu khoá mới
ngày 1 PR-2     cache: trúng khoá         dùng lại CSDL cũ 0 ngày
ngày 2 PR-3     cache: trúng restore-keys TẢI mới  CSDL cũ 0 ngày, lưu khoá mới
ngày 2 PR-4     cache: trúng khoá         dùng lại CSDL cũ 0 ngày
-- mọi job quét đặt skip-db-update, và job cập nhật cache đã hỏng từ ngày 3
ngày 3 PR-ngày3 cache: trúng restore-keys dùng lại CSDL cũ 1 ngày, lưu khoá mới
ngày 5 PR-ngày5 cache: trúng restore-keys dùng lại CSDL cũ 3 ngày, lưu khoá mới
ngày 8 PR-ngày8 cache: trúng restore-keys dùng lại CSDL cũ 6 ngày, lưu khoá mới</div>
<p>Nửa trên là đường đẹp: mỗi ngày tải một lần. Nửa dưới là đường xấu: có người thêm <code>skip-db-update</code> cho nhanh, rồi job cập nhật hỏng mà không ai để ý. CSDL già dần, lại còn được <em>lưu tiếp dưới khoá mang ngày mới</em> (khi job xanh), nên nhìn tên cache tưởng là mới.</p>
<p>Chốt chặn: trong thư mục cache có <code>db/metadata.json</code> với trường <code>UpdatedAt</code> (lúc CSDL được dựng). <code>db-fresh.mjs</code>:</p>
<pre><code class="language-javascript">// Chốt độ tươi: node db-fresh.mjs &lt;thư-mục-cache&gt; &lt;số-giờ-tối-đa&gt; [bây-giờ]
// Thoát 0 = đủ mới · 2 = cũ hoặc không đọc được
import fs from 'node:fs';
import path from 'node:path';

const [cacheDir, maxHours, now = new Date().toISOString()] = process.argv.slice(2);
try {
  const meta = JSON.parse(fs.readFileSync(path.join(cacheDir, 'db', 'metadata.json'), 'utf8'));
  const hours = Math.floor((Date.parse(now) - Date.parse(meta.UpdatedAt)) / 3_600_000);
  if (!(hours &gt;= 0 &amp;&amp; hours &lt;= Number(maxHours))) throw new Error(&#96;CSDL dựng cách đây &#36;{hours} giờ, trần là &#36;{maxHours}&#96;);
  console.log(&#96;CSDL dùng được: dựng cách đây &#36;{hours} giờ (UpdatedAt &#36;{meta.UpdatedAt})&#96;);
} catch (e) {
  console.log(&#96;DỪNG — &#36;{e.message}&#96;);
  process.exitCode = 2;
}</code></pre>
<p>Thử với dữ liệu giả, tệp <code>08-db-fresh.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# metadata.json GIẢ (đúng tên trường), kiểm bằng db-fresh.mjs thật
mkdir -p tmp/t52/cache-new/db tmp/t52/cache-old/db
echo '{"Version":2,"UpdatedAt":"2026-12-09T00:10:00Z"}' &gt;tmp/t52/cache-new/db/metadata.json
echo '{"Version":2,"UpdatedAt":"2026-12-03T00:10:00Z"}' &gt;tmp/t52/cache-old/db/metadata.json
for dir in cache-new cache-old khong-co; do
  node chay/dso-5-2-trivy-ci/db-fresh.mjs "tmp/t52/$dir" 48 2026-12-09T08:00:00Z
  echo "$dir: exit $?"
done</code></pre>
<pre><code class="language-bash">./chay/dso-5-2-trivy-ci/08-db-fresh.sh</code></pre>
<div class="out">CSDL dùng được: dựng cách đây 7 giờ (UpdatedAt 2026-12-09T00:10:00Z)
cache-new: exit 0
DỪNG — CSDL dựng cách đây 151 giờ, trần là 48
cache-old: exit 2
DỪNG — ENOENT: no such file or directory, open 'tmp/t52/khong-co/db/metadata.json'
khong-co: exit 2</div>
<p>Con số 48 giờ là ví dụ; đội tự chọn. Hai điều nữa theo tài liệu: <code>--download-db-only</code> chỉ tải mà không quét, <code>--skip-db-update</code> quét mà không tải; và cache kiểu tệp (mặc định của <code>trivy image</code>) chỉ cho một tiến trình dùng một lúc, nên đừng chạy song song nhiều lệnh quét trên cùng một <code>--cache-dir</code>. Nghi cache hỏng thì <code>trivy clean --all</code>.</p>

<h3>Ghép thành hai workflow</h3>
<p><strong>Workflow</strong> là kịch bản CI của GitHub Actions. <code>trivy.yml</code> (đặt vào <code>.github/workflows/</code>, đồng thời lưu một bản trong thư mục bài để soát):</p>
<pre><code class="language-yaml">name: trivy

on:
  pull_request:
  push:
    branches: [main]

permissions: {}

jobs:
  repo:
    runs-on: ubuntu-24.04
    timeout-minutes: 15
    permissions:
      contents: read
      actions: read # chỉ cần với kho private
      security-events: write
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - run: test -f package-lock.json
      # 1) báo cáo: mọi mức, không chặn
      - uses: aquasecurity/trivy-action@ed142fd0673e97e23eac54620cfb913e5ce36c25 # v0.36.0
        with:
          version: v0.70.0
          scan-type: fs
          scanners: vuln
          format: sarif
          output: fs.sarif
      - uses: github/codeql-action/upload-sarif@915412ff23e8b7659517e607487dbeae018f2934 # v4.39.5
        with:
          sarif_file: fs.sarif
          category: trivy-fs
      # 2) cổng thư viện: nặng VÀ đã có bản vá; vẫn chạy khi bước tải lên hỏng
      - uses: aquasecurity/trivy-action@ed142fd0673e97e23eac54620cfb913e5ce36c25 # v0.36.0
        if: &#36;{{ !cancelled() }}
        with:
          version: v0.70.0
          scan-type: fs
          scanners: vuln
          severity: HIGH,CRITICAL
          ignore-unfixed: 'true'
          exit-code: '5'
      # 3) cổng cấu hình: vẫn chạy khi cổng 2 đỏ
      - uses: aquasecurity/trivy-action@ed142fd0673e97e23eac54620cfb913e5ce36c25 # v0.36.0
        if: &#36;{{ !cancelled() }}
        with:
          version: v0.70.0
          scan-type: config
          severity: HIGH,CRITICAL
          exit-code: '5'

  image:
    if: github.event_name == 'push'
    runs-on: ubuntu-24.04
    timeout-minutes: 20
    permissions:
      contents: read
      actions: read
      security-events: write
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - run: docker build --pull -t labflow-api:ci .
      - uses: aquasecurity/trivy-action@ed142fd0673e97e23eac54620cfb913e5ce36c25 # v0.36.0
        with:
          version: v0.70.0
          image-ref: labflow-api:ci
          scanners: vuln
          format: sarif
          output: image.sarif
      - uses: github/codeql-action/upload-sarif@915412ff23e8b7659517e607487dbeae018f2934 # v4.39.5
        with:
          sarif_file: image.sarif
          category: trivy-image
      - uses: aquasecurity/trivy-action@ed142fd0673e97e23eac54620cfb913e5ce36c25 # v0.36.0
        if: &#36;{{ !cancelled() }}
        with:
          version: v0.70.0
          image-ref: labflow-api:ci
          scanners: vuln
          severity: HIGH,CRITICAL
          ignore-unfixed: 'true'
          exit-code: '5'
        env:
          TRIVY_EXIT_ON_EOL: '5'</code></pre>
<p>Năm điểm cần đọc ra được: mỗi job chỉ xin quyền nó cần; báo cáo SARIF đi trước cổng; cổng config không có <code>ignore-unfixed</code>; hai cổng đứng sau bước tải lên đều có <code>if: &#36;{{ !cancelled() }}</code> để việc tải lên hỏng không làm cổng bị bỏ qua; action không có tham số cho <code>--exit-on-eol</code> nên dùng biến môi trường <code>TRIVY_EXIT_ON_EOL</code> (tài liệu nói mọi cờ đặt được bằng biến <code>TRIVY_*</code>). <code>trivy-db.yml</code> làm ấm cache mỗi đêm:</p>
<pre><code class="language-yaml">name: trivy-db

on:
  schedule:
    - cron: '23 1 * * *'
  workflow_dispatch:

permissions: {}

jobs:
  warm:
    runs-on: ubuntu-24.04
    timeout-minutes: 15
    permissions:
      contents: read
    steps:
      - uses: aquasecurity/setup-trivy@3fb12ec12f41e471780db15c232d5dd185dcb514 # v0.2.6
        with:
          version: v0.70.0
      # chỉ tải CSDL, không quét gì
      - run: |
          trivy image --download-db-only --cache-dir "$GITHUB_WORKSPACE/.cache/trivy"
          trivy image --download-java-db-only --cache-dir "$GITHUB_WORKSPACE/.cache/trivy"
      - id: date
        run: echo "date=$(date +'%Y-%m-%d')" &gt;&gt; "$GITHUB_OUTPUT"
      - uses: actions/cache/save@27d5ce7f107fe9357f9df03efb73ab90386fccae # v5.0.5
        with:
          path: &#36;{{ github.workspace }}/.cache/trivy
          key: cache-trivy-&#36;{{ steps.date.outputs.date }}</code></pre>
<p><code>cron: '23 1 * * *'</code> là 01:23 UTC; lịch của GitHub có thể trễ (<a href="/courses/github-actions/learn?lessonSlug=ga-1-3-lich-cron">GitHub Actions 1.3</a>). Đường dẫn lưu cache phải trùng với <code>cache-dir</code> mặc định của <code>trivy-action</code>.</p>
<h4>Kho private chưa bật Code Security</h4>
<p>Đây là trường hợp hay gặp với đồ án sinh viên. Theo tài liệu GitHub, kho private cần bật Code Security mới nhận SARIF, nên bước <code>upload-sarif</code> sẽ hỏng. Mà mặc định, bước đứng sau một bước hỏng chỉ chạy khi nó có điều kiện riêng:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Quét báo cáo</span><span class="lz-t">xanh</span><span class="lz-d">Có tệp <code>fs.sarif</code>.</span></div>
<div class="lz-step"><span class="lz-k">upload-sarif</span><span class="lz-t">HỎNG</span><span class="lz-d">Kho không nhận SARIF.</span></div>
<div class="lz-step"><span class="lz-k">Cổng không có if</span><span class="lz-t">bị bỏ qua</span><span class="lz-d">Job đỏ, nhưng chưa ai kiểm thư viện.</span></div>
</div>
<table><thead><tr><th>Cách sửa</th><th>Được gì</th><th>Còn lại gì</th></tr></thead><tbody>
<tr><td>Bỏ <code>upload-sarif</code>, thay bằng <code>actions/upload-artifact</code> (ghim SHA). <strong>Nên dùng</strong></td><td>Job chỉ đỏ khi có lý do thật; báo cáo tải về từ trang lượt chạy</td><td>Không có cảnh báo trên tab Security</td></tr>
<tr><td>Giữ <code>upload-sarif</code>, đặt <code>if: &#36;{{ !cancelled() }}</code> cho cổng thư viện và cổng image</td><td>Cổng vẫn chạy và in kết quả</td><td>Bước tải lên vẫn hỏng nên job <em>luôn đỏ</em>; chỉ hợp làm tạm</td></tr>
</tbody></table>
<p><code>trivy-private.yml</code> là job <code>repo</code> đã sửa theo cách thứ nhất (vẫn giữ <code>if</code> ở các cổng):</p>
<pre><code class="language-yaml">name: trivy-private

on:
  pull_request:
  push:
    branches: [main]

permissions: {}

jobs:
  repo:
    runs-on: ubuntu-24.04
    timeout-minutes: 15
    permissions:
      contents: read # không cần security-events: write nữa
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - run: test -f package-lock.json
      - uses: aquasecurity/trivy-action@ed142fd0673e97e23eac54620cfb913e5ce36c25 # v0.36.0
        with:
          version: v0.70.0
          scan-type: fs
          scanners: vuln
          format: sarif
          output: fs.sarif
      # thay cho upload-sarif: giữ tệp kèm lượt chạy
      - uses: actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9 # v7.0.2
        with:
          name: trivy-fs
          path: fs.sarif
          if-no-files-found: error
      - uses: aquasecurity/trivy-action@ed142fd0673e97e23eac54620cfb913e5ce36c25 # v0.36.0
        if: &#36;{{ !cancelled() }}
        with:
          version: v0.70.0
          scan-type: fs
          scanners: vuln
          severity: HIGH,CRITICAL
          ignore-unfixed: 'true'
          exit-code: '5'
      - uses: aquasecurity/trivy-action@ed142fd0673e97e23eac54620cfb913e5ce36c25 # v0.36.0
        if: &#36;{{ !cancelled() }}
        with:
          version: v0.70.0
          scan-type: config
          severity: HIGH,CRITICAL
          exit-code: '5'</code></pre>
<p>Job <code>image</code> sửa y như vậy: thay bước tải lên bằng <code>upload-artifact</code> với <code>name: trivy-image</code>, <code>path: image.sarif</code>, và bỏ quyền <code>security-events: write</code>.</p>
<p>Soát cú pháp mọi tệp bằng công cụ thật, tệp <code>11-check-config.mjs</code> (cần cả <code>rescan-running.sh</code> ở mục sau, và máy có <code>actionlint</code>, <code>shellcheck</code>):</p>
<pre><code class="language-javascript">// Soát cú pháp các tệp cấu hình của bài bằng công cụ thật.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import yaml from 'js-yaml';

const here = 'chay/dso-5-2-trivy-ci';
for (const file of ['trivy.yml', 'trivy-db.yml', 'trivy-gate-fresh.yml', 'trivy-private.yml', 'labflow/docker-compose.yml']) {
  const doc = yaml.load(fs.readFileSync(&#96;&#36;{here}/&#36;{file}&#96;, 'utf8'));
  console.log(&#96;js-yaml &#36;{file}: khoá cấp cao &#36;{Object.keys(doc).join(', ')}&#96;);
}
for (const [tool, ...files] of [['actionlint', 'trivy.yml', 'trivy-db.yml', 'trivy-gate-fresh.yml', 'trivy-private.yml'], ['shellcheck', 'rescan-running.sh']]) {
  const r = spawnSync(tool, files.map((f) =&gt; &#96;&#36;{here}/&#36;{f}&#96;), { encoding: 'utf8' });
  process.stdout.write(r.stdout);
  console.log(&#96;&#36;{tool} &#36;{files.join(' ')}: exit &#36;{r.status}&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/dso-5-2-trivy-ci/11-check-config.mjs</code></pre>
<div class="out">js-yaml trivy.yml: khoá cấp cao name, on, permissions, jobs
js-yaml trivy-db.yml: khoá cấp cao name, on, permissions, jobs
js-yaml trivy-gate-fresh.yml: khoá cấp cao name, on, permissions, jobs
js-yaml trivy-private.yml: khoá cấp cao name, on, permissions, jobs
js-yaml labflow/docker-compose.yml: khoá cấp cao services
actionlint trivy.yml trivy-db.yml trivy-gate-fresh.yml trivy-private.yml: exit 0
shellcheck rescan-running.sh: exit 0</div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Trivy, runner GitHub, và không dùng Docker) — trên máy bạn, cần thấy:</strong> <code>actionlint</code> chỉ chứng minh cú pháp. Trên một kho của bạn có <code>package-lock.json</code> và <code>Dockerfile</code>, mở PR thì job <code>repo</code> chạy, job <code>image</code> bị bỏ qua; thiếu <code>USER</code> trong Dockerfile thì bước cổng config đỏ với mã 5. Đạt khi: tab Security có cảnh báo dưới category <code>trivy-fs</code> (kho private chưa bật Code Security, dùng <code>trivy-private.yml</code>: lượt chạy có artifact <code>trivy-fs</code> và cổng vẫn chạy), và lượt chạy thứ hai trong ngày báo trúng cache. Bản đã ghim là Trivy v0.70.0 (mặc định của action này); lúc soạn bản mới nhất là v0.77.0, hãy xem trang phát hành chính thức trước khi dùng.</p></div>
<p>Muốn thử trên máy mình trước khi đụng CI:</p>
<pre><code class="language-bash">trivy fs --scanners vuln --severity HIGH,CRITICAL --ignore-unfixed --exit-code 5 .
trivy config --severity HIGH,CRITICAL --exit-code 5 .
docker build --pull -t labflow-api:ci .
trivy image --scanners vuln --severity HIGH,CRITICAL --ignore-unfixed --exit-code 5 labflow-api:ci
trivy image --format sarif --output image.sarif labflow-api:ci</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Trivy, và không dùng Docker) — trên máy bạn, cần thấy:</strong> lần đầu Trivy tải CSDL nên cần mạng. Sau mỗi lệnh gõ <code>echo $?</code>. Đạt khi: bạn giải thích được vì sao lệnh đó trả 0 hay 5, và <code>image.sarif</code> có <code>"version": "2.1.0"</code> (xem bằng <code>jq .version image.sarif</code>).</p></div>

<h3>Quét lại mỗi đêm: hỏi máy chủ xem đang chạy gì</h3>
<p>Bài 5.1 quét lại theo sổ phát hành do bạn ghi tay. Sổ có thể sai: ai đó quay lui bằng tay, một container công cụ được bật rồi quên. Lớp thứ hai là hỏi thẳng máy chủ: container nào đang chạy, từ digest nào (<strong>digest</strong>: mã băm định danh đúng một image).</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Thực tế</span><span class="lz-v"><code>docker ps</code>, <code>docker inspect</code>: ảnh nào đang chạy.</span></div>
<div class="lz-layer"><span class="lz-k">Quét</span><span class="lz-v"><code>trivy image --image-src remote</code>: lấy image từ registry theo digest, CSDL mới của đêm nay.</span></div>
<div class="lz-layer"><span class="lz-k">So sánh</span><span class="lz-v">Với báo cáo của đêm trước (mỗi đêm một thư mục): cái gì mới, cái gì vừa có bản vá.</span></div>
<div class="lz-layer"><span class="lz-k">Báo người</span><span class="lz-v">Chỉ báo thay đổi, kèm người sở hữu.</span></div>
</div>
<p>"Vừa có bản vá" là loại thay đổi hay bị bỏ lỡ nhất: lỗi đã biết từ lâu, cổng bỏ qua vì chưa vá được, hôm nay vá được rồi mà không ai biết. <code>09-nightly.mjs</code>:</p>
<pre><code class="language-javascript">// So hai lượt quét đêm của CÙNG một ảnh: cái gì mới, cái gì vừa có bản vá.
// node 09-nightly.mjs &lt;báo-cáo-cũ.json&gt; &lt;báo-cáo-mới.json&gt; · không tham số = dữ liệu mô phỏng
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

function scan(date) {
  fs.mkdirSync('tmp/t52', { recursive: true });
  const file = &#96;tmp/t52/night-&#36;{date}.json&#96;;
  execFileSync('node', [&#96;&#36;{import.meta.dirname}/trivy-sim.mjs&#96;, 'image', '--date', date, '--format', 'json', '--output', file]);
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function diff(before, after) {
  // không đọc được gói nào thì "0 lỗ hổng" vô nghĩa
  if (!after.Results?.length || after.Results.some((r) =&gt; !r.Packages?.length)) {
    throw new Error('lượt hôm nay không đọc được gói: KHÔNG được coi là đã sạch');
  }
  const index = (report) =&gt; new Map(report.Results.flatMap((r) =&gt; r.Vulnerabilities ?? [])
    .map((v) =&gt; [&#96;&#36;{v.VulnerabilityID} &#36;{v.PkgName}&#96;, v]));
  const a = index(before);
  const b = index(after);
  const lines = [];
  for (const [key, v] of b) {
    if (!a.has(key)) lines.push(&#96;MỚI          &#36;{v.Severity.padEnd(8)} &#36;{key}&#96;);
    else if (!a.get(key).FixedVersion &amp;&amp; v.FixedVersion) lines.push(&#96;VỪA CÓ VÁ    &#36;{v.Severity.padEnd(8)} &#36;{key} -&gt; &#36;{v.FixedVersion}&#96;);
  }
  for (const [key, v] of a) if (!b.has(key)) lines.push(&#96;BIẾN MẤT     &#36;{v.Severity.padEnd(8)} &#36;{key}&#96;);
  return { lines, same: b.size - lines.filter((l) =&gt; !l.startsWith('BIẾN')).length };
}

function print({ lines, same }) {
  for (const line of lines) console.log(&#96;  &#36;{line}&#96;);
  console.log(&#96;  không đổi: &#36;{same} mục&#96;);
}

const files = process.argv.slice(2);
if (files.length === 2) {
  // hai tệp thật trên đĩa; thiếu tệp hay báo cáo rỗng thì thoát 2
  try {
    const [before, after] = files.map((f) =&gt; JSON.parse(fs.readFileSync(f, 'utf8')));
    console.log(&#96;so &#36;{files[0]}&#92;n -&gt; &#36;{files[1]}&#96;);
    print(diff(before, after));
  } catch (e) {
    console.log(&#96;KHÔNG SO ĐƯỢC — &#36;{e.message}&#96;);
    process.exitCode = 2;
  }
} else {
  console.log('MÔ PHỎNG: hai lượt quét ảnh bằng trivy-sim, cùng một ảnh');
  const monday = scan('2026-12-01');
  console.log('so 2026-12-01 -&gt; 2026-12-09');
  print(diff(monday, scan('2026-12-09')));
  try {
    diff(monday, { SchemaVersion: 2, Results: [] });
  } catch (e) {
    console.log(&#96;báo cáo rỗng -&gt; &#36;{e.message}&#96;);
  }
}</code></pre>
<pre><code class="language-bash">node chay/dso-5-2-trivy-ci/09-nightly.mjs</code></pre>
<div class="out">MÔ PHỎNG: hai lượt quét ảnh bằng trivy-sim, cùng một ảnh
so 2026-12-01 -&gt; 2026-12-09
  VỪA CÓ VÁ    HIGH     DEMO-2026-0204 demo-zlib -&gt; 1.2.1
  MỚI          HIGH     DEMO-2026-0207 demo-libssl
  không đổi: 4 mục
báo cáo rỗng -&gt; lượt hôm nay không đọc được gói: KHÔNG được coi là đã sạch</div>
<p>Dòng cuối quan trọng không kém: báo cáo rỗng mà đem so sẽ thành "mọi lỗi đã biến mất". Script từ chối. Đoạn mã đọc theo tên trường JSON của Trivy (<code>Results</code>, <code>Packages</code>, <code>Vulnerabilities</code>) nhưng chưa được thử trên báo cáo thật.</p>
<p>Chạy không tham số là so dữ liệu mô phỏng. Trên máy chủ, bạn đưa <em>đường dẫn hai tệp báo cáo</em>, cũ trước, mới sau; script đọc cả hai rồi gọi đúng hàm <code>diff</code> đó. Muốn vậy, báo cáo đêm trước phải còn trên đĩa.</p>
<p>Script cho máy chủ, <code>rescan-running.sh</code>, vì thế ghi vào thư mục theo ngày <code>&lt;thư-mục&gt;/YYYY-MM-DD/&lt;tên&gt;-&lt;digest&gt;.json</code>. Tên tệp chỉ gồm tên ảnh và digest, nên nếu ghi chung một chỗ thì đêm sau quét cùng ảnh sẽ đè mất báo cáo đêm trước:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Chạy trên máy chủ (cron đêm): quét đúng các ảnh ĐANG CHẠY.
# Thoát 0 = sạch theo luật · 5 = có phát hiện · 2 = không quét được
set -euo pipefail

out=&#36;{1:?cách dùng: rescan-running.sh &lt;thư-mục-báo-cáo&gt;}
# mỗi ngày một thư mục, để đêm nay không ghi đè đêm trước
# RESCAN_DATE chỉ để thử; bình thường lấy ngày của máy
day=&#36;{RESCAN_DATE:-$(date +%F)}
mkdir -p "$out/$day"
ids=$(docker ps --quiet)
[ -n "$ids" ] || { echo 'không có container nào đang chạy: bất thường' &gt;&amp;2; exit 2; }
# ID container -&gt; ID ảnh (bỏ trùng)
# shellcheck disable=SC2086
images=$(docker inspect --format '{{.Image}}' $ids | sort -u)

status=0
for image in $images; do
  ref=$(docker image inspect --format '{{if .RepoDigests}}{{index .RepoDigests 0}}{{end}}' "$image")
  if [ -z "$ref" ]; then
    echo "KHÔNG RÕ NGUỒN  $image (không có digest registry)"
    status=2
    continue
  fi
  name=&#36;{ref##*/}
  code=0
  trivy image --image-src remote --scanners vuln --severity HIGH,CRITICAL &#92;
    --exit-code 5 --format json --output "$out/$day/&#36;{name%@*}-&#36;{ref##*:}.json" "$ref" || code=$?
  case $code in
    0) echo "SẠCH            $ref" ;;
    5) echo "CÓ PHÁT HIỆN    $ref"; [ "$status" -eq 2 ] || status=5 ;;
    *) echo "QUÉT HỎNG ($code)  $ref"; status=2 ;;
  esac
done
exit "$status"</code></pre>
<p>Máy soạn không được đụng Docker, nên thử logic của script bằng hai lệnh giả, tệp <code>10-stub-server.sh</code>. Nó giả hai đêm bằng biến <code>RESCAN_DATE</code> (Trivy giả chỉ ghi báo cáo cho <code>labflow-api</code>), rồi đưa hai tệp thu được cho <code>09-nightly.mjs</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Thử rescan-running.sh với &#96;docker&#96; và &#96;trivy&#96; GIẢ, không đụng máy chủ nào.
bin=$PWD/tmp/t52/bin
mkdir -p "$bin"
cat &gt;"$bin/docker" &lt;&lt;'EOF'
#!/usr/bin/env bash
case "$1 $2" in
  'ps --quiet') printf 'c1&#92;nc2&#92;nc3&#92;n' ;;
  'inspect --format') printf 'img-api&#92;nimg-web&#92;nimg-tool&#92;n' ;;
  'image inspect')
    case &#36;{@: -1} in
      img-api) echo 'ghcr.io/example/labflow-api@sha256:aaaa' ;;
      img-web) echo 'ghcr.io/example/labflow-web@sha256:bbbb' ;;
    esac ;;
esac
EOF
cat &gt;"$bin/trivy" &lt;&lt;'EOF'
#!/usr/bin/env bash
ref=&#36;{@: -1}
while [ $# -gt 1 ]; do [ "$1" = --output ] &amp;&amp; out=$2; shift; done
case $ref in
  *labflow-api*)
    node chay/dso-5-2-trivy-ci/trivy-sim.mjs image --date "$RESCAN_DATE" --format json --output "$out"
    exit 5 ;;
  *) exit "&#36;{WEB_CODE:-0}" ;;
esac
EOF
chmod +x "$bin/docker" "$bin/trivy"

echo 'MÔ PHỎNG: docker và trivy là hai script giả'
rm -rf tmp/t52/night
export PATH="$bin:$PATH"
for day in 2026-12-01 2026-12-09; do
  echo "--- đêm $day"
  RESCAN_DATE=$day ./chay/dso-5-2-trivy-ci/rescan-running.sh tmp/t52/night
  echo "exit $?"
done
echo '--- tệp báo cáo còn lại trên đĩa'
find tmp/t52/night -name '*.json' | sort
echo '--- so hai đêm của labflow-api'
f=labflow-api-aaaa.json
node chay/dso-5-2-trivy-ci/09-nightly.mjs "tmp/t52/night/2026-12-01/$f" "tmp/t52/night/2026-12-09/$f"
echo '--- trivy của web chết giữa chừng (mã 1)'
RESCAN_DATE=2026-12-09 WEB_CODE=1 ./chay/dso-5-2-trivy-ci/rescan-running.sh tmp/t52/night
echo "exit $?"</code></pre>
<pre><code class="language-bash">./chay/dso-5-2-trivy-ci/10-stub-server.sh</code></pre>
<div class="out">MÔ PHỎNG: docker và trivy là hai script giả
--- đêm 2026-12-01
CÓ PHÁT HIỆN    ghcr.io/example/labflow-api@sha256:aaaa
KHÔNG RÕ NGUỒN  img-tool (không có digest registry)
SẠCH            ghcr.io/example/labflow-web@sha256:bbbb
exit 2
--- đêm 2026-12-09
CÓ PHÁT HIỆN    ghcr.io/example/labflow-api@sha256:aaaa
KHÔNG RÕ NGUỒN  img-tool (không có digest registry)
SẠCH            ghcr.io/example/labflow-web@sha256:bbbb
exit 2
--- tệp báo cáo còn lại trên đĩa
tmp/t52/night/2026-12-01/labflow-api-aaaa.json
tmp/t52/night/2026-12-09/labflow-api-aaaa.json
--- so hai đêm của labflow-api
so tmp/t52/night/2026-12-01/labflow-api-aaaa.json
 -&gt; tmp/t52/night/2026-12-09/labflow-api-aaaa.json
  VỪA CÓ VÁ    HIGH     DEMO-2026-0204 demo-zlib -&gt; 1.2.1
  MỚI          HIGH     DEMO-2026-0207 demo-libssl
  không đổi: 4 mục
--- trivy của web chết giữa chừng (mã 1)
CÓ PHÁT HIỆN    ghcr.io/example/labflow-api@sha256:aaaa
KHÔNG RÕ NGUỒN  img-tool (không có digest registry)
QUÉT HỎNG (1)  ghcr.io/example/labflow-web@sha256:bbbb
exit 2</div>
<p>Ba trạng thái, không phải hai: sạch, có phát hiện, và <strong>không biết</strong>. Image không có digest registry (dựng tại chỗ) hay máy quét chết đều là "không biết" và thắng cả "có phát hiện" trong mã thoát. Lịch chạy bằng cron trên máy chủ, ví dụ:</p>
<pre><code class="language-bash">17 2 * * * /opt/labflow/rescan-running.sh /opt/labflow/trivy-reports &gt;&gt; /opt/labflow/rescan.log 2>&amp;1</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Trivy và không dùng Docker) — trên máy bạn, cần thấy:</strong> chỉ làm trên máy chủ của bạn. Registry riêng tư cần đăng nhập để <code>--image-src remote</code> kéo được; cron có <code>PATH</code> rất ngắn nên kiểm nó tìm thấy <code>trivy</code>. Dòng cron trên chỉ ghi log, chưa báo ai: hãy nối thêm kênh thông báo khi mã thoát khác 0. Đạt khi: chạy tay ra đủ một dòng cho mỗi ảnh đang chạy, thư mục mang ngày hôm nay có một tệp JSON cho mỗi digest quét được, và sang hôm sau thư mục cũ vẫn còn.</p></div>
<p>Ở demo trên, hai tệp cùng tên nằm ở hai thư mục ngày, và phép so ra đúng hai thay đổi. Trên máy chủ Linux (có <code>date -d</code> của GNU), so đêm qua với đêm nay:</p>
<pre><code class="language-bash">f='labflow-api-&lt;digest&gt;.json'   <span class="tok-comment"># tên tệp thật trong thư mục báo cáo</span>
node /opt/labflow/09-nightly.mjs &#92;
  "/opt/labflow/trivy-reports/$(date -d yesterday +%F)/$f" &#92;
  "/opt/labflow/trivy-reports/$(date +%F)/$f"</code></pre>
<p>(Lệnh so này không chạy trong bài — cần máy chủ có báo cáo của hai đêm; hành vi tương đương đã chạy ở demo 10 phía trên.)</p>
<p>Ba điều cần nhớ khi dùng thật. Thiếu một trong hai tệp (đêm đó không quét được) thì script thoát 2, không coi là "không đổi". Vừa deploy ảnh mới thì digest đổi, không có tệp cùng tên để so: đọc nguyên báo cáo mới. Chạy hai lần trong một ngày thì lần sau đè lần trước của <em>cùng ngày</em>; và nhớ dọn thư mục cũ để đĩa không đầy. Phép so cần mảng <code>Packages</code> trong JSON; ở Trivy v0.70.0, <code>--list-all-pkgs</code> mặc định bật.</p>

<h3>Góc kẻ xấu: đánh vào máy quét và vào đường dẫn dữ liệu</h3>
<table><thead><tr><th>Chuyện</th><th>Hậu quả</th><th>Cách phòng</th></tr></thead><tbody>
<tr><td>Chính công cụ bị đầu độc. Advisory GHSA-69fq-xp46-6x23: tháng 3/2026 có bản Trivy độc 0.69.4, và <code>trivy-action</code>, <code>setup-trivy</code> bị chèn mã đánh cắp bí mật của CI (đã kể ở <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">bài 0.1</a>)</td><td>Job quét thành cửa lấy bí mật</td><td>Ghim action theo SHA (mã commit đầy đủ), ghim cả phiên bản Trivy, job quét không cầm bí mật deploy</td></tr>
<tr><td>PR thêm <code>.trivyignore</code> hoặc <code>trivy.yaml</code></td><td>Phát hiện biến mất ngay trong PR đưa lỗi vào</td><td>Cấm hoặc bắt người được chỉ định duyệt (<a href="/courses/devsecops/learn?lessonSlug=dso-5-1-neu-da-hoc-docker">bài 5.1</a>)</td></tr>
<tr><td>PR sửa workflow: đổi <code>exit-code</code>, thêm <code>skip-dirs</code></td><td>Cổng vẫn tên cũ, không còn chặn gì</td><td>Bắt duyệt <code>.github/</code>; bắt buộc check</td></tr>
<tr><td>Cache bị nhét dữ liệu xấu</td><td>Máy quét đọc CSDL sai</td><td>Chỉ job tin cậy trên nhánh mặc định làm ấm cache; job phát hành có thể tải mới, không dùng cache</td></tr>
</tbody></table>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Tuần đầu OJT, việc hay giao: "job Trivy đỏ, xem giúp". Thứ tự đọc: đỏ ở bước nào → mã thoát bao nhiêu (phát hiện hay công cụ hỏng) → gói ở tầng nào → đã có bản vá chưa. Đừng thêm ngoại lệ khi chưa hỏi.</li>
<li>Cổng thường hẹp (HIGH/CRITICAL có bản vá), phần còn lại là cảnh báo. <strong>Security champion</strong> (dev làm đầu mối bảo mật của đội) rà cảnh báo định kỳ; <strong>SLA vá</strong> (hạn cam kết theo mức độ) do công ty hoặc khách quy định.</li>
<li>Đội lớn thường gói cổng thành một workflow dùng chung để mọi repo cùng luật, và giữ bản sao CSDL trong registry nội bộ (cờ <code>--db-repository</code>) khi mạng bị giới hạn.</li>
<li>Khách outsourcing có thể bắt dùng GitLab CI, Jenkins hay Azure Pipelines. Lệnh <code>trivy</code> và mã thoát giữ nguyên; chỉ phần cache và nơi hiển thị báo cáo khác đi (<a href="/courses/devsecops/learn?lessonSlug=dso-8-8-jenkins-gitlab-azure">bài 8.8</a>). Báo cáo và SBOM (bảng kê thành phần) lưu theo bản phát hành là bằng chứng khi khách đánh giá.</li>
<li>Trước khi chạy máy quét trên mã của khách, hỏi xem công cụ đó có được phép không và nó gửi gì ra ngoài.</li>
</ul>

<h3>cuongthai.com hôm nay, và khi nào chưa cần</h3>
<p>cuongthai.com dựng image ở máy nhà, đẩy lên registry, VPS chỉ kéo về và tráo; GitHub Actions chỉ chạy lint và typecheck. Việc bài này dạy sẽ nằm ở ba chỗ: <code>trivy fs</code> thêm vào CI cạnh lint; <code>trivy image</code> trong script deploy trên máy nhà (nơi image ra đời, cache CSDL nằm sẵn trên đĩa nên không cần cache của GitHub); và một cron trên VPS hoặc máy nhà quét lại ảnh đang chạy. Web dùng Docker Compose, nên nhớ: <code>trivy config</code> không soát tệp Compose cho bạn.</p>
<p>Một bài học thật đi kèm: ngày 18/08/2026 ảnh backend dựng nhầm Dockerfile, build, đẩy, tráo đều xanh nhưng API trả 502 khoảng bảy phút. Máy quét xanh cũng vậy: nó chỉ nói về lỗ hổng đã biết, <strong>không</strong> nói image chạy được. Giữ cổng khởi động thử riêng.</p>
<p><strong>Khi nào chưa cần:</strong> một người, một VPS thì SARIF, tab Security và job làm ấm cache là thừa. Đủ: một lệnh quét có mã thoát trong script deploy và một lượt quét lại định kỳ. Nâng lên khi có nhiều người mở PR, nhiều dịch vụ, hoặc khách đòi bằng chứng. VPS ít đĩa thì quét ở máy khác: CSDL và image kéo về đều chiếm chỗ.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1 (intern/fresher). "<code>trivy fs</code> khác <code>trivy image</code> thế nào?"</strong> Trả lời mẫu: fs đọc thư mục mã, chủ yếu lockfile, dùng sớm ở PR; image đọc image đã dựng, thấy cả gói hệ điều hành của ảnh nền. <em>Hỏi tiếp:</em> "Vì sao không chỉ quét image?" — vì phản hồi ở PR nhanh hơn và chỉ đúng tệp cần sửa. <em>Lỗi hay gặp:</em> nói fs quét luôn Dockerfile theo mặc định.</p>
<p><strong>2 (fresher). "Pipeline xanh mà log có CRITICAL. Vì sao?"</strong> Chưa đặt <code>--exit-code</code>, hoặc mã thoát bị nuốt bởi đường ống lệnh, <code>|| true</code>, <code>continue-on-error</code>; hoặc CRITICAL đó nằm ở log của <em>bước báo cáo</em> (không lọc, không chặn), còn bước cổng dùng <code>--ignore-unfixed</code> nên bỏ qua lỗi chưa vá. <em>Hỏi tiếp:</em> "Làm sao chắc cổng còn sống?" — định kỳ cho một mẫu có lỗi đi qua và đòi nó đỏ. <em>Lỗi hay gặp:</em> chỉ nghĩ tới severity.</p>
<p><strong>3 (1–2 năm). "Bạn cache CSDL Trivy thế nào, rủi ro gì?"</strong> Khoá theo ngày, một job làm ấm trên nhánh mặc định, kiểm <code>UpdatedAt</code> trước khi tin kết quả. <em>Hỏi tiếp:</em> "Vì sao không luôn <code>skip-db-update</code>?" — job cập nhật hỏng thì mọi lượt quét dùng dữ liệu cũ mà vẫn xanh. <em>Lỗi hay gặp:</em> coi cache chỉ là chuyện tốc độ.</p>
<p><strong>4 (3 năm trở lên). "Thiết kế quét lại image đang chạy."</strong> Lấy digest từ môi trường thật, đối chiếu sổ phát hành, quét bằng CSDL mới, giữ báo cáo theo từng ngày và so với lượt trước, mở việc cho cái mới và cái vừa vá được, coi "không quét được" là cảnh báo riêng. <em>Hỏi tiếp:</em> "Kubernetes thì lấy danh sách ở đâu?" — từ API của cụm (digest của container đang chạy); khoá <a href="/courses/kubernetes">Kubernetes</a> sẽ học kỹ. <em>Lỗi hay gặp:</em> "chạy lại pipeline của nhánh main mỗi đêm".</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>node chay/dso-5-2-trivy-ci/trivy-sim.mjs fs --severity HIGH,CRITICAL --ignore-unfixed --include-dev-deps --exit-code 5; echo $?</code>. Đoán trước số phát hiện rồi so.</li>
<li>Chạy <code>trivy-sim.mjs image --date 2026-12-09</code> với cùng ba cờ cổng (bỏ <code>--include-dev-deps</code>). So với cổng image ngày 01/12 ở chạy thử và giải thích hai mục mới.</li>
<li>Trong <code>07-db-cache.mjs</code>, đổi <code>skipDbUpdate: true</code> thành <code>false</code> ở vòng lặp cuối, chạy lại, đọc cột tuổi CSDL.</li>
<li>Sau khi đã chạy <code>08-db-fresh.sh</code>, chạy <code>node chay/dso-5-2-trivy-ci/db-fresh.mjs tmp/t52/cache-old 200 2026-12-09T08:00:00Z</code>. Nó cho qua: giải thích vì sao trần đặt quá rộng cũng như không có chốt.</li>
</ol><p><strong>Đạt khi:</strong> bước 1 ra 2 phát hiện và in <code>5</code>; bước 2 ra 4 phát hiện, trong đó có <code>DEMO-2026-0204</code> (nay đã có bản vá) và <code>DEMO-2026-0207</code>; bước 3 ba dòng cuối đều là <code>TẢI mới</code>; bước 4 in dòng "CSDL dùng được" dù CSDL đã 151 giờ tuổi.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Scan target (đích quét)</span><span class="v">Thứ máy quét đọc: image, thư mục mã, hay tệp cấu hình.</span></div>
<div class="kv"><span class="k">Misconfiguration (cấu hình sai)</span><span class="v">Cách khai báo hạ tầng gây rủi ro, như container chạy bằng root.</span></div>
<div class="kv"><span class="k">Severity (mức nghiêm trọng)</span><span class="v">Nhãn UNKNOWN tới CRITICAL của một phát hiện.</span></div>
<div class="kv"><span class="k">Unfixed (chưa có bản vá)</span><span class="v">Lỗ hổng chưa có phiên bản nào để nâng lên, gồm cả loại sẽ không bao giờ được vá.</span></div>
<div class="kv"><span class="k">Vulnerability DB (CSDL lỗ hổng)</span><span class="v">Dữ liệu Trivy tải về để đối chiếu.</span></div>
<div class="kv"><span class="k">Cache (kho tạm)</span><span class="v">Giữ lại thứ đã tải để lần sau khỏi tải.</span></div>
<div class="kv"><span class="k">SARIF (khuôn báo cáo chuẩn)</span><span class="v">JSON để code scanning nhận kết quả từ mọi công cụ.</span></div>
<div class="kv"><span class="k">Category (nhãn phân nhóm)</span><span class="v">Tách các bộ kết quả để chúng không đè nhau.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li><code>fs</code>, <code>image</code>, <code>config</code> đọc ba thứ khác nhau; thiếu đích nào là mù đúng phần đó.</li>
<li>Cổng gồm <code>--severity</code>, <code>--ignore-unfixed</code> và <code>--exit-code</code>; không đặt mã thoát thì không có cổng.</li>
<li>Đường ống lệnh và <code>|| true</code> nuốt mã thoát.</li>
<li>Tách báo (SARIF, mọi mức, mỗi đích một category) khỏi chặn (hẹp, mã riêng).</li>
<li>Cache CSDL phải đi kèm chốt độ tươi theo <code>UpdatedAt</code>.</li>
<li>Quét lại mỗi đêm theo thứ đang chạy, và coi "không quét được" là một cảnh báo.</li>
</ul>
<a class="link-card" href="https://trivy.dev/docs/latest/guide/references/configuration/cli/trivy_image/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Trivy — trivy image</span><span class="lc-sub">Mọi cờ của lệnh quét ảnh; trang bên cạnh có fs và config.</span></span>
</a>
<a class="link-card" href="https://trivy.dev/docs/latest/guide/configuration/cache/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Trivy — Cache</span><span class="lc-sub">Thư mục cache chứa gì, kiểu lưu và giới hạn chạy đồng thời.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/code-security/reference/code-scanning/sarif-support-for-code-scanning" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — SARIF support</span><span class="lc-sub">security-severity, giới hạn kích thước và thuộc tính bắt buộc.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/reference/workflows-and-actions/dependency-caching" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — Dependency caching</span><span class="lc-sub">Phạm vi cache theo nhánh và quy tắc xoá.</span></span>
</a>
<a class="link-card" href="https://github.com/aquasecurity/trivy-action" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">aquasecurity/trivy-action</span><span class="lc-sub">Tham số của action và ví dụ cache CSDL.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-69fq-xp46-6x23" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">GHSA-69fq-xp46-6x23</span><span class="lc-sub">Khi chính máy quét bị đầu độc: phạm vi và cách ứng phó.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.3 — IaC scanning: Checkov, Trivy config, tfsec and kube-linter|||5.3 — Quét IaC: Checkov, Trivy config, tfsec và kube-linter",
      slug: "dso-5-3-iac",
      type: "LESSON",
      isFreePreview: true,
      description: "Bắt bucket công khai, SSH mở cho 0.0.0.0/0, pod privileged và lỗi trong Dockerfile, Compose trước khi thành hạ tầng, kèm cách ghi ngoại lệ có hạn.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.3 · IaC scanning</span>
<h2>A misconfiguration is cheapest to fix while it is still a line of text in a pull request</h2>
<p class="lead">IaC (Infrastructure as Code — infrastructure written as files) means a public storage bucket, a wide-open SSH port or an all-powerful container can all be <em>read</em> before they exist. This lesson shows how Checkov, Trivy config, tfsec and kube-linter catch them, what they cannot see (Compose in particular), and how to record exceptions without turning the scanner into decoration.</p>

<h3>What you already have, and what this lesson adds</h3>
<div class="callout ok"><p>↪ Covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-2-3-quyen">Cloud AWS 2.3 — S3 permissions</a> and <a href="/courses/cloud-aws/learn?lessonSlug=aws-3-3-security-group">3.3 — Security groups</a>: a <strong>bucket</strong> (a cloud file container) can be made publicly readable through an ACL or a policy, and Block Public Access is a set of four switches against that; a <strong>security group</strong> is a firewall attached to a virtual machine, and <code>0.0.0.0/0</code> means "every IPv4 address".</p></div>
<div class="callout ok"><p>↪ Covered in <a href="/courses/docker/learn?lessonSlug=dk-8-2-cong-bo-cong">Docker 8.2 — Publishing ports and the firewall trap</a>: publishing a port without an address listens on every network interface, and the ufw firewall on the host may not stop it. Terraform basics are in <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-2-terraform">Cloud AWS 11.2</a>.</p></div>
<p>This lesson does not re-teach those ideas. It answers: <strong>which machine reads which file, at what moment, and who is allowed to tell it to be quiet</strong>. Lesson <a href="/courses/devsecops/learn?lessonSlug=dso-5-2-trivy-ci">5.2</a> taught Trivy's gate flags (<code>--severity</code>, <code>--exit-code</code>), so here we simply reuse them.</p>

<h3>What IaC scanning is, in everyday words</h3>
<p>Think of a <strong>building blueprint</strong>. A reviewer who sees "the vault door opens onto the street" on paper only needs an eraser. Found after construction, it means knocking down a wall. An IaC scanner is that reviewer: it does <strong>not</strong> create infrastructure or knock on any server; it reads files and compares them with a list of rules. For each <strong>misconfiguration</strong> (valid syntax, dangerous meaning) it reports a rule ID, the file and the place to fix.</p>
<table><thead><tr><th>Misconfiguration</th><th>What an attacker does</th><th>The right fix</th></tr></thead><tbody>
<tr><td>Publicly readable bucket</td><td>Guesses the bucket name and downloads everything, no password needed</td><td>Keep it private, turn on Block Public Access; share single files with expiring links</td></tr>
<tr><td>SSH (port 22) open to <code>0.0.0.0/0</code></td><td>Automated machines on the Internet keep trying to log in</td><td>Allow only the admin address, or go through a VPN</td></tr>
<tr><td><strong>Privileged</strong> pod/container</td><td>Breaking into the app inside the container is almost breaking into the whole host</td><td>Drop the privilege, run as a normal (non-root) user</td></tr>
<tr><td>Database port published on every address</td><td>Brute-forces PostgreSQL/Redis passwords straight from the Internet</td><td>Do not publish it, or bind it to <code>127.0.0.1</code></td></tr>
</tbody></table>
<p>Not every <code>0.0.0.0/0</code> is a bug. Port 443 of a public website <em>has to</em> be open to everyone. A good rule looks at <strong>which port</strong> and <strong>open to whom</strong>.</p>
<div class="callout danger"><p><strong>This has really happened.</strong> Public buckets leaking data is a real class of incident; read it in <a href="/courses/cloud-aws/learn?lessonSlug=aws-2-6-lo-bucket">Cloud AWS 2.6 — public buckets leaking data</a>. Prevention at the IaC layer: keep the bucket private, turn on all four Block Public Access switches, and hard-fail the PR on <code>CKV_AWS_20</code> (ACL allows public reads) and <code>CKV_AWS_53</code>–<code>CKV_AWS_56</code> (a switch is off). Limits: a file scanner does not see a bucket created by hand in the console, and if the files declare no Block Public Access block, the last four rules have nothing to inspect.</p></div>

<h3>Three moments to look: source, plan, running infrastructure</h3>
<p>A <strong>plan</strong> is Terraform's printed intention: "if you apply, I will create, change and delete these". <strong>Drift</strong> is when what runs no longer matches the files, usually because someone edited it by hand in a web console.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Scan the source (pre-commit, PR)</div><div class="lz-nsub">Fast, needs no cloud key, points at the file and line. May not know values passed in at run time.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Scan the plan JSON (before apply)</div><div class="lz-nsub">Sees computed values. You must be able to run plan, which usually needs read access to the cloud.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Check the running infrastructure</div><div class="lz-nsub">Sees hand-made changes too. A different class of tool — the <a href="/courses/cloud-container-security">Cloud, Container & Kubernetes Security</a> course will cover it.</div></div></div>
</div>

<h3>Four tools: who reads what</h3>
<table><thead><tr><th>Tool</th><th>Strong at</th><th>Exceptions written as</th><th>Remember</th></tr></thead><tbody>
<tr><td><strong>Checkov</strong></td><td>Terraform, plan JSON, Kubernetes, Helm, Dockerfile, CI workflows…</td><td>Comment <code>checkov:skip=ID:reason</code>; annotation <code>checkov.io/skip1</code></td><td>Filtering by severity needs an API key of the companion paid platform</td></tr>
<tr><td><strong>Trivy config</strong></td><td>Dockerfile, Terraform, CloudFormation, Kubernetes, Helm…</td><td>Comment <code>trivy:ignore:ID</code>, file <code>.trivyignore</code></td><td>The same tool as the image scan in 5.2</td></tr>
<tr><td><strong>tfsec</strong></td><td>Terraform only</td><td>Comment <code>tfsec:ignore:ID</code></td><td>Its README says "tfsec is now part of Trivy": new projects use Trivy</td></tr>
<tr><td><strong>kube-linter</strong></td><td>Kubernetes YAML (and Helm charts)</td><td>Annotation <code>ignore-check.kube-linter.io/check-name</code></td><td>Check names are readable words: <code>privileged-container</code></td></tr>
</tbody></table>
<p>One problem, several names. SSH open to the world: Checkov calls it <code>CKV_AWS_24</code>; Trivy's lookup site has <code>AWS-0107</code> (SSH or RDP open to any address); the tfsec README uses names like <code>aws-vpc-no-public-ingress-sgr</code>. Privileged container: Checkov <code>CKV_K8S_16</code>, kube-linter <code>privileged-container</code>.</p>
<div class="callout warn"><p><strong>Docker Compose is a gap.</strong> The configuration types listed in the Trivy and Checkov documentation (read 9 December 2026) do not include Docker Compose. A green "whole folder" scan does <em>not</em> mean the Compose file was checked. You write your own rules (below), or use Conftest in <a href="/courses/devsecops/learn?lessonSlug=dso-9-1-opa">lesson 9.1</a>.</p></div>

<h3>Hands-on 1: an infrastructure folder full of problems</h3>
<p>You need Node 22 or later and the lab from <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">lesson 0.1</a>; steps 2 and 5 also need <code>terraform</code>. No cloud account. On Windows work inside WSL.</p>
<pre><code class="language-bash">mkdir -p t53/chay/dso-5-3-iac/infra/terraform t53/chay/dso-5-3-iac/infra/k8s t53/chay/dso-5-3-iac/plan-demo t53/tmp/t53
cd t53
npm init -y
npm install js-yaml@4</code></pre>
<p>Save every file under <code>chay/dso-5-3-iac/</code>, always type commands from <code>t53/</code>, and run <code>chmod +x chay/dso-5-3-iac/*.sh</code> once. The LabFlow sample has four files. <code>infra/terraform/main.tf</code> (only for reading and scanning; <strong>do not apply it</strong>):</p>
<pre><code class="language-text">resource "aws_s3_bucket" "reports" {
  bucket = "labflow-demo-reports"
}

resource "aws_s3_bucket_acl" "reports" {
  bucket = aws_s3_bucket.reports.id
  acl    = "public-read"
}

resource "aws_s3_bucket_public_access_block" "reports" {
  bucket                  = aws_s3_bucket.reports.id
  block_public_acls       = false
  block_public_policy     = false
  ignore_public_acls      = false
  restrict_public_buckets = false
}

resource "aws_security_group" "api" {
  name = "labflow-api"

  ingress {
    description = "SSH"
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    description = "HTTPS"
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }
}</code></pre>
<p><code>infra/k8s/deployment.yaml</code> — the IoT sensor data gateway:</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-iot
spec:
  replicas: 1
  selector:
    matchLabels: { app: labflow-iot }
  template:
    metadata:
      labels: { app: labflow-iot }
    spec:
      containers:
        - name: gateway
          image: ghcr.io/example/labflow-iot:latest
          securityContext:
            privileged: true</code></pre>
<p><code>infra/Dockerfile</code>:</p>
<pre><code class="language-text">FROM node:latest
WORKDIR /app
COPY . .
RUN npm ci --omit=dev
CMD ["node", "server.js"]</code></pre>
<p><code>infra/docker-compose.yml</code>:</p>
<pre><code class="language-yaml">services:
  api:
    build: .
    ports:
      - "127.0.0.1:3000:3000"
  db:
    image: postgres:17
    ports:
      - "5432:5432"
  agent:
    image: ghcr.io/example/labflow-agent:1.0.0
    privileged: true
    volumes:
      - /var/run/docker.sock:/var/run/docker.sock</code></pre>
<p>The scanner <code>iac-sim.mjs</code> is a <strong>simulation</strong>. It keeps the intent of a few rules (<code>CKV_*</code> IDs, kube-linter names, exception syntax); the three <code>LAB_COMPOSE_*</code> IDs are made up for this lesson. It does not understand variables, modules or Helm. Its messages are in Vietnamese.</p>
<pre><code class="language-javascript">// A SIMULATED IaC scanner. NOT Checkov / Trivy / kube-linter.
// CKV_* IDs and kube-linter names follow the docs; LAB_* are made-up rules.
// Ignores: variables, modules, loops, Helm, and almost every rule.
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';
import { parseArgs } from 'node:util';

const { values: o, positionals: [root] } = parseArgs({
  allowPositionals: true,
  options: { k8s: { type: 'string', default: 'kube-linter' } },
});
const found = [];
const skipped = [];
let files = 0;
const report = (list, id, where, text) =&gt; list.push(&#96;&#36;{id.padEnd(26)} &#36;{where.padEnd(38)} &#36;{text}&#96;);

// a tiny HCL subset: nested blocks and "key = value"
function parseHcl(text) {
  const top = { blocks: [], skips: [] };
  const stack = [top];
  for (const line of text.split('&#92;n').map((l) =&gt; l.trim())) {
    const node = stack.at(-1);
    const skip = line.match(/^(?:#|&#92;/&#92;/)&#92;s*checkov:skip=([A-Z0-9_]+):(.*)$/);
    const open = line.match(/^(&#92;w+)((?:&#92;s+"[^"]*")*)&#92;s*&#92;{$/);
    const attr = line.match(/^(&#92;w+)&#92;s*=&#92;s*(.+)$/);
    if (skip) node.skips.push(skip[1]);
    else if (open) {
      const block = { type: open[1], labels: [...open[2].matchAll(/"([^"]*)"/g)].map((m) =&gt; m[1]), attrs: {}, blocks: [], skips: [] };
      node.blocks.push(block);
      stack.push(block);
    } else if (line === '}') stack.pop();
    else if (attr) {
      try { node.attrs[attr[1]] = JSON.parse(attr[2]); } catch { node.attrs[attr[1]] = attr[2]; }
    }
  }
  return top.blocks;
}

function terraform(file, text) {
  for (const r of parseHcl(text).filter((b) =&gt; b.type === 'resource')) {
    const [type, name] = r.labels;
    const hit = (id, msg) =&gt; report(r.skips.includes(id) ? skipped : found, id, &#96;&#36;{file} &#36;{type}.&#36;{name}&#96;.replace('aws_', ''), msg);
    if (type === 'aws_s3_bucket_acl' &amp;&amp; /^public-read/.test(r.attrs.acl)) hit('CKV_AWS_20', 'ACL cho cả thế giới đọc');
    if (type === 'aws_s3_bucket_public_access_block') {
      for (const [key, id] of [['block_public_acls', 'CKV_AWS_53'], ['block_public_policy', 'CKV_AWS_54'],
        ['ignore_public_acls', 'CKV_AWS_55'], ['restrict_public_buckets', 'CKV_AWS_56']]) {
        if (r.attrs[key] !== true) hit(id, &#96;&#36;{key} chưa bật&#96;);
      }
    }
    if (type === 'aws_security_group') {
      for (const rule of r.blocks.filter((b) =&gt; b.type === 'ingress')) {
        const { from_port: from, to_port: to, protocol, cidr_blocks: cidr = [] } = rule.attrs;
        const hasSsh = protocol === '-1' || (from &lt;= 22 &amp;&amp; to &gt;= 22);
        if (hasSsh &amp;&amp; cidr.includes('0.0.0.0/0')) hit('CKV_AWS_24', 'SSH (22) mở cho 0.0.0.0/0');
      }
    }
  }
}

function kubernetes(file, text) {
  for (const doc of yaml.loadAll(text)) {
    const pod = doc?.spec?.template?.spec;
    if (!pod) continue;
    const notes = doc.metadata.annotations ?? {};
    const checkovSkips = Object.entries(notes).filter(([k]) =&gt; k.startsWith('checkov.io/skip')).map(([, v]) =&gt; v.split('=')[0]);
    for (const c of pod.containers) {
      const where = &#96;&#36;{file} &#36;{doc.metadata.name}/&#36;{c.name}&#96;;
      const hit = (checkovId, linterName, msg) =&gt; {
        const id = o.k8s === 'checkov' ? checkovId : linterName;
        if (!id) return;
        // each tool reads only its own annotation
        const off = o.k8s === 'checkov' ? checkovSkips.includes(id)
          : &#96;ignore-check.kube-linter.io/&#36;{id}&#96; in notes || 'kube-linter.io/ignore-all' in notes;
        report(off ? skipped : found, id, where, msg);
      };
      if (c.securityContext?.privileged === true) hit('CKV_K8S_16', 'privileged-container', 'container privileged');
      if (!c.image.includes('@') &amp;&amp; (c.image.endsWith(':latest') || !c.image.split('/').at(-1).includes(':'))) hit('CKV_K8S_14', 'latest-tag', 'ảnh dùng tag latest');
      // kube-linter wants requests and limits; CKV_K8S_13 only looks at limits
      const { requests, limits } = c.resources ?? {};
      if (!requests?.memory || !limits?.memory) hit(limits?.memory ? null : 'CKV_K8S_13', 'unset-memory-requirements', 'thiếu requests/limits bộ nhớ');
      if (c.securityContext?.runAsNonRoot !== true &amp;&amp; pod.securityContext?.runAsNonRoot !== true) hit(null, 'run-as-non-root', 'không ép chạy non-root');
    }
  }
}

function dockerfile(file, text) {
  const skips = [...text.matchAll(/^#&#92;s*checkov:skip=([A-Z0-9_]+):/gm)].map((m) =&gt; m[1]);
  const hit = (id, msg) =&gt; report(skips.includes(id) ? skipped : found, id, file, msg);
  if (/^FROM&#92;s+(?:[^&#92;s:@]+|&#92;S+:latest)&#92;s*$/m.test(text)) hit('CKV_DOCKER_7', 'ảnh nền không ghim phiên bản');
  if (!/^USER&#92;s+&#92;S+/m.test(text)) hit('CKV_DOCKER_3', 'không có dòng USER');
}

function compose(file, text) {
  for (const [name, s] of Object.entries(yaml.load(text).services)) {
    const where = &#96;&#36;{file} &#36;{name}&#96;;
    if (s.privileged === true) report(found, 'LAB_COMPOSE_PRIVILEGED', where, 'privileged: true');
    for (const v of s.volumes ?? []) {
      if (String(v).startsWith('/var/run/docker.sock')) report(found, 'LAB_COMPOSE_DOCKER_SOCK', where, 'mount docker.sock');
    }
    for (const p of s.ports ?? []) {
      const parts = String(p).split(':'); // short syntax, IPv4 only
      const target = parts.at(-1).split('/')[0];
      const open = parts.length &lt; 3 || parts[0] === '0.0.0.0';
      if (open &amp;&amp; ['5432', '3306', '6379', '27017'].includes(target)) report(found, 'LAB_COMPOSE_DB_PORT', where, &#96;cổng &#36;{p} nghe mọi địa chỉ&#96;);
    }
  }
}

for (const file of fs.readdirSync(root, { recursive: true }).sort()) {
  const scan = file.endsWith('.tf') ? terraform : /(^|&#92;/)Dockerfile$/.test(file) ? dockerfile
    : /compose&#92;.ya?ml$/.test(file) ? compose : /&#92;.ya?ml$/.test(file) ? kubernetes : null;
  if (!scan) continue;
  files++;
  scan(file.split(path.sep).join('/'), fs.readFileSync(path.join(root, file), 'utf8'));
}
console.log(&#96;MÔ PHỎNG (không phải Checkov/Trivy/kube-linter thật) — luật k8s kiểu &#36;{o.k8s}&#96;);
for (const line of found) console.log(&#96;  LỖI     &#36;{line}&#96;);
for (const line of skipped) console.log(&#96;  BỎ QUA  &#36;{line}&#96;);
console.log(&#96;  đọc &#36;{files} tệp · &#36;{found.length} lỗi · &#36;{skipped.length} bỏ qua&#96;);
// reading no file at all is NOT a clean result
process.exitCode = files === 0 ? 2 : found.length ? 1 : 0;</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
# Scan the whole sample infrastructure folder
node chay/dso-5-3-iac/iac-sim.mjs chay/dso-5-3-iac/infra
echo "exit $?"</code></pre>
<pre><code class="language-bash">./chay/dso-5-3-iac/01-scan.sh</code></pre>
<div class="out">MÔ PHỎNG (không phải Checkov/Trivy/kube-linter thật) — luật k8s kiểu kube-linter
  LỖI     CKV_DOCKER_7               Dockerfile                             ảnh nền không ghim phiên bản
  LỖI     CKV_DOCKER_3               Dockerfile                             không có dòng USER
  LỖI     LAB_COMPOSE_DB_PORT        docker-compose.yml db                  cổng 5432:5432 nghe mọi địa chỉ
  LỖI     LAB_COMPOSE_PRIVILEGED     docker-compose.yml agent               privileged: true
  LỖI     LAB_COMPOSE_DOCKER_SOCK    docker-compose.yml agent               mount docker.sock
  LỖI     privileged-container       k8s/deployment.yaml labflow-iot/gateway container privileged
  LỖI     latest-tag                 k8s/deployment.yaml labflow-iot/gateway ảnh dùng tag latest
  LỖI     unset-memory-requirements  k8s/deployment.yaml labflow-iot/gateway thiếu requests/limits bộ nhớ
  LỖI     run-as-non-root            k8s/deployment.yaml labflow-iot/gateway không ép chạy non-root
  LỖI     CKV_AWS_20                 terraform/main.tf s3_bucket_acl.reports ACL cho cả thế giới đọc
  LỖI     CKV_AWS_53                 terraform/main.tf s3_bucket_public_access_block.reports block_public_acls chưa bật
  LỖI     CKV_AWS_54                 terraform/main.tf s3_bucket_public_access_block.reports block_public_policy chưa bật
  LỖI     CKV_AWS_55                 terraform/main.tf s3_bucket_public_access_block.reports ignore_public_acls chưa bật
  LỖI     CKV_AWS_56                 terraform/main.tf s3_bucket_public_access_block.reports restrict_public_buckets chưa bật
  LỖI     CKV_AWS_24                 terraform/main.tf security_group.api   SSH (22) mở cho 0.0.0.0/0
  đọc 4 tệp · 15 lỗi · 0 bỏ qua
exit 1</div>
<p>Read the report with three questions:</p>
<ul>
<li><strong>What?</strong> The first column is the rule ID. Look it up to learn why it is dangerous; do not guess from the name.</li>
<li><strong>Where?</strong> File and resource. <code>security_group.api</code> has only one finding: port 22. The port 443 ingress block is open to everyone and is not flagged, as intended.</li>
<li><strong>How many files were read?</strong> The last line: 4 files (<code>đọc 4 tệp</code>). That number matters as much as the finding count (<code>lỗi</code>).</li>
</ul>
<div class="callout danger"><p><strong>Attacker's view: <code>privileged</code> and <code>docker.sock</code>.</strong> <code>privileged: true</code> removes most of the isolation between container and host. <code>/var/run/docker.sock</code> is the internal phone line to Docker: whoever can talk to it can order any new container, including one that mounts the whole host disk. The attacker only needs to get into a forgotten helper service. The Baseline level of the Kubernetes Pod Security Standards also forbids privileged containers; the <a href="/courses/kubernetes">Kubernetes</a> course will cover blocking them inside the cluster.</p></div>

<h3>Hands-on 2: fix, rescan — and the "green" of an empty folder</h3>
<p><code>fix.mjs</code> is a list of patches; read it as a "wrong → right" table. For memory, kube-linter's <code>unset-memory-requirements</code> check wants <strong>both</strong>: <code>requests</code> (what Kubernetes reserves when it places the pod on a node) and <code>limits</code> (the ceiling it may not exceed). The patch adds both, for memory and CPU; adding only <code>limits</code> is not enough. <code>203.0.113.10</code> belongs to a range reserved for documentation; in a real project it is your admin address.</p>
<pre><code class="language-javascript">// Each row is one patch: file, find, replace
import fs from 'node:fs';
const dir = process.argv[2];
const patches = [
  ['terraform/main.tf', '"public-read"', '"private"'],
  ['terraform/main.tf', /= false/g, '= true'],
  // SSH only: port 443 stays open to everyone
  ['terraform/main.tf', '"0.0.0.0/0"', '"203.0.113.10/32"'],
  ['k8s/deployment.yaml', ':latest', ':1.4.2'],
  ['k8s/deployment.yaml', 'privileged: true', [
    'privileged: false', '            runAsNonRoot: true', '          resources:',
    '            requests: { memory: 128Mi, cpu: 100m }',
    '            limits: { memory: 256Mi, cpu: 500m }'].join('&#92;n')],
  ['Dockerfile', 'node:latest', 'node:22-bookworm-slim'],
  ['Dockerfile', 'CMD ', 'USER node&#92;nCMD '],
  ['docker-compose.yml', '"5432:5432"', '"127.0.0.1:5432:5432"'],
  ['docker-compose.yml', /    privileged: true&#92;n    volumes:&#92;n.*docker&#92;.sock&#92;n/, ''],
];
for (const [file, find, replace] of patches) {
  const before = fs.readFileSync(&#96;&#36;{dir}/&#36;{file}&#96;, 'utf8');
  const after = before.replace(find, replace);
  if (after === before) throw new Error(&#96;bản vá không khớp: &#36;{file} &#36;{find}&#96;);
  fs.writeFileSync(&#96;&#36;{dir}/&#36;{file}&#96;, after);
}
console.log(&#96;đã áp &#36;{patches.length} bản vá&#96;);</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
# Patch a COPY, then scan again
rm -rf tmp/t53/fixed
mkdir -p tmp/t53/empty
cp -R chay/dso-5-3-iac/infra tmp/t53/fixed
node chay/dso-5-3-iac/fix.mjs tmp/t53/fixed
terraform fmt -check tmp/t53/fixed/terraform
echo "terraform fmt -check: exit $?"
node chay/dso-5-3-iac/iac-sim.mjs tmp/t53/fixed
echo "exit $?"
echo '--- trỏ nhầm vào một thư mục rỗng'
node chay/dso-5-3-iac/iac-sim.mjs tmp/t53/empty
echo "exit $?"</code></pre>
<pre><code class="language-bash">./chay/dso-5-3-iac/02-fix.sh</code></pre>
<div class="out">đã áp 9 bản vá
terraform fmt -check: exit 0
MÔ PHỎNG (không phải Checkov/Trivy/kube-linter thật) — luật k8s kiểu kube-linter
  đọc 4 tệp · 0 lỗi · 0 bỏ qua
exit 0
--- trỏ nhầm vào một thư mục rỗng
MÔ PHỎNG (không phải Checkov/Trivy/kube-linter thật) — luật k8s kiểu kube-linter
  đọc 0 tệp · 0 lỗi · 0 bỏ qua
exit 2</div>
<p>The familiar loop: <strong>detect → fix → rescan → 0 findings</strong>. But look at the last run: an empty folder also has "0 findings". If the scanner exited 0 there, one mistyped path in CI would switch the gate off unnoticed. So the simulation exits 2 when it reads no file. With the real tools, check this yourself once.</p>
<p>"0 findings" only means <em>no existing rule is violated</em>. The simulation has only a few rules: the real kube-linter still reports things on the patched copy, for example <code>no-read-only-root-fs</code> (the container's root filesystem is still writable). Nor does "0 findings" say the app still starts after changing the base image or switching to non-root. After fixing, still start it and run a smoke test (a quick check of the main paths).</p>

<h3>Compose: published ports and your own rules</h3>
<p>According to the Compose documentation, the short syntax is <code>[HOST:]CONTAINER</code>; without a host IP it binds to all interfaces (<code>0.0.0.0</code>).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">"5432:5432"</span><span class="lz-t">Every address</span><span class="lz-d">Internet → the VPS network card → PostgreSQL. ufw may not block it.</span></div>
<div class="lz-step"><span class="lz-k">"127.0.0.1:5432:5432"</span><span class="lz-t">This machine only</span><span class="lz-d">Usable through an SSH tunnel; outsiders cannot connect.</span></div>
<div class="lz-step"><span class="lz-k">No ports at all</span><span class="lz-t">Compose network only</span><span class="lz-d">The <code>api</code> service still calls <code>db:5432</code>. Often the right choice.</span></div>
</div>
<p><code>compose-check.mjs</code> is a minimal rule set you can carry into a real project. It understands both the short and the long syntax (<code>host_ip</code>):</p>
<pre><code class="language-javascript">// Your own Compose rules; feed it the MERGED file if you have overrides
// node compose-check.mjs &lt;compose.yml&gt;
import fs from 'node:fs';
import yaml from 'js-yaml';

// ports allowed to be public, as "service:host-port"; edit to match your project
const allowed = new Set(['nginx:80', 'nginx:443']);
const problems = [];
for (const [name, s] of Object.entries(yaml.load(fs.readFileSync(process.argv[2], 'utf8')).services)) {
  if (s.privileged === true) problems.push(&#96;&#36;{name}: privileged&#96;);
  if (s.network_mode === 'host') problems.push(&#96;&#36;{name}: network_mode host&#96;);
  for (const v of s.volumes ?? []) {
    if (JSON.stringify(v).includes('docker.sock')) problems.push(&#96;&#36;{name}: mount docker.sock&#96;);
  }
  for (const p of s.ports ?? []) {
    // short or long syntax; passes if bound to 127.0.0.1 or on the list
    const local = typeof p === 'object' ? p.host_ip === '127.0.0.1' : String(p).startsWith('127.0.0.1:');
    const published = typeof p === 'object' ? p.published : String(p).split(':').at(-2);
    const ok = local || allowed.has(&#96;&#36;{name}:&#36;{published}&#96;);
    if (!ok) problems.push(&#96;&#36;{name}: cổng công bố không buộc 127.0.0.1: &#36;{JSON.stringify(p)}&#96;);
  }
}
for (const p of problems) console.log(p);
console.log(&#96;&#36;{problems.length} vi phạm&#96;);
process.exitCode = problems.length ? 5 : 0;</code></pre>
<p>It is strict on purpose: any port not bound to <code>127.0.0.1</code> is reported, <strong>except</strong> the pairs listed in <code>allowed</code>. The list shipped here is an example for a reverse proxy: <code>nginx:80</code> and <code>nginx:443</code> pass, while <code>db:80</code> or <code>nginx:8080</code> are still reported. If your service names or ports differ, edit the list; do not delete the rule. Its run on the sample file appears in the syntax-check section below.</p>
<div class="callout warn"><p>Projects often have <code>docker-compose.override.yml</code> or a separate production file. Scanning them one by one misses the merged result. <code>docker compose -f a.yml -f b.yml config</code> prints the merged version to feed your rules. Careful: environment variables are already substituted into it, so it <em>may contain passwords</em> — do not print it to logs or keep it as an artifact. (This command was not run in the lesson — it needs Docker.)</p></div>

<h3>Exceptions by annotation: say what to silence, why, and until when</h3>
<p>Sooner or later the scanner reports something you did <em>on purpose</em>. A <strong>false positive</strong> is a fire alarm set off by toast smoke. The answer is not to remove the alarm but to record a narrow exception next to the thing being excused. An <strong>annotation</strong> is a note label in a Kubernetes object's metadata; in Terraform and Dockerfiles a comment plays that role.</p>
<pre><code class="language-text">#checkov:skip=CKV_AWS_20:bucket nay chi chua anh cong khai cua trang chu      (INSIDE the resource block)
#trivy:ignore:aws-ec2-no-public-ingress-sgr:exp:2026-12-31                    (right ABOVE the block)
#tfsec:ignore:aws-vpc-no-public-ingress-sgr:exp:2026-12-31</code></pre>
<pre><code class="language-yaml">metadata:
  annotations:
    ignore-check.kube-linter.io/privileged-container: "doc cong USB cua cam bien"
    checkov.io/skip1: CKV_K8S_16=doc cong USB cua cam bien</code></pre>
<table><thead><tr><th>What the documentation says</th><th>Consequence</th></tr></thead><tbody>
<tr><td>Trivy accepts inline ignore comments only in Terraform, CloudFormation, Helm and Dockerfiles</td><td>Plain Kubernetes YAML: use an ignore file, not a comment</td></tr>
<tr><td>Trivy's comment only works for checks tied to an <em>existing</em> line/resource</td><td>"Missing USER" has no line to attach to: use <code>.trivyignore.yaml</code> (experimental, needs <code>--ignorefile</code>), with <code>paths</code>, <code>expired_at</code>, <code>statement</code></td></tr>
<tr><td><code>kube-linter.io/ignore-all</code> turns off every check on the object</td><td>Checks added later are off too. Teams should forbid it</td></tr>
<tr><td>Checkov's <code>--skip-check ID</code> turns a rule off for the <em>whole run</em></td><td>Far wider than a comment on one resource</td></tr>
</tbody></table>

<h3>Hands-on 3: one tool's annotation does not silence another</h3>
<pre><code class="language-bash">#!/usr/bin/env bash
# Add exceptions to a COPY
rm -rf tmp/t53/skip
mkdir -p tmp/t53
cp -R chay/dso-5-3-iac/infra tmp/t53/skip
node -e '
const fs = require("node:fs");
const edit = (file, find, add) =&gt; fs.writeFileSync(file, fs.readFileSync(file, "utf8").replace(find, add));
edit("tmp/t53/skip/terraform/main.tf", "  name = &#92;"labflow-api&#92;"&#92;n",
  "  #checkov:skip=CKV_AWS_24:may bastion tam, xem so ngoai le&#92;n  name = &#92;"labflow-api&#92;"&#92;n");
edit("tmp/t53/skip/k8s/deployment.yaml", "  name: labflow-iot&#92;n",
  "  name: labflow-iot&#92;n  annotations:&#92;n    ignore-check.kube-linter.io/privileged-container: &#92;"doc cong USB cua cam bien&#92;"&#92;n");
'
for tool in kube-linter checkov; do
  node chay/dso-5-3-iac/iac-sim.mjs tmp/t53/skip --k8s "$tool" | grep -E 'MÔ PHỎNG|privileged-container|CKV_K8S_16|CKV_AWS_24|đọc [0-9]+ tệp'
done</code></pre>
<pre><code class="language-bash">./chay/dso-5-3-iac/03-suppress.sh</code></pre>
<div class="out">MÔ PHỎNG (không phải Checkov/Trivy/kube-linter thật) — luật k8s kiểu kube-linter
  BỎ QUA  privileged-container       k8s/deployment.yaml labflow-iot/gateway container privileged
  BỎ QUA  CKV_AWS_24                 terraform/main.tf security_group.api   SSH (22) mở cho 0.0.0.0/0
  đọc 4 tệp · 13 lỗi · 2 bỏ qua
MÔ PHỎNG (không phải Checkov/Trivy/kube-linter thật) — luật k8s kiểu checkov
  LỖI     CKV_K8S_16                 k8s/deployment.yaml labflow-iot/gateway container privileged
  BỎ QUA  CKV_AWS_24                 terraform/main.tf security_group.api   SSH (22) mở cho 0.0.0.0/0
  đọc 4 tệp · 13 lỗi · 1 bỏ qua</div>
<p>The <code>ignore-check.kube-linter.io/…</code> annotation makes the kube-linter-style run skip, but the Checkov-style run still reports <code>CKV_K8S_16</code>. With two tools in the pipeline one exception must be written twice — a good reason not to run three or four overlapping scanners. Note too that the skipped line (<code>BỎ QUA</code>) is still printed. An exception must stay visible, not vanish.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — adding a skip line to turn the PR green.</strong> The author of the problem writes their own pardon in the same PR; the gate is green and the reviewer glances past a comment. Avoid it: every exception written in an infrastructure file must be in an <strong>exception register</strong> (an owner, an approver who is a different person, an expiry date). Exceptions can also hide in scanner configuration files and workflows, so those, together with the register, must be approved by named people via CODEOWNERS (the file that says who must review which path; see the end of Hands-on 4).</p></div>

<h3>Hands-on 4: an exception register checked by a machine</h3>
<p>Checkov comments and kube-linter annotations, in the documentation we read, have no expiry date. We add one with a separate register. <code>exceptions.json</code>:</p>
<pre><code class="language-json">[
  { "tool": "checkov", "rule": "CKV_AWS_24", "file": "terraform/main.tf",
    "owner": "cuong", "approver": "lan", "expires": "2026-12-31" }
]</code></pre>
<pre><code class="language-javascript">// Compare every in-file exception with the register. Exit 5 = violation.
// node exceptions-audit.mjs &lt;infra-dir&gt; &lt;register.json&gt; &lt;YYYY-MM-DD&gt;
import fs from 'node:fs';
import path from 'node:path';

const [root, registerFile, today] = process.argv.slice(2);
const register = JSON.parse(fs.readFileSync(registerFile, 'utf8'));
const patterns = [
  ['checkov', /checkov:skip=([A-Z0-9_]+)/g],
  ['checkov', /checkov&#92;.io&#92;/skip&#92;d+:&#92;s*["']?([A-Z0-9_]+)/g],
  ['trivy', /trivy:ignore:([A-Za-z0-9*-]+)/g],
  ['tfsec', /tfsec:ignore:([A-Za-z0-9*-]+)/g],
  ['kube-linter', /ignore-check&#92;.kube-linter&#92;.io&#92;/([a-z0-9-]+)/g],
  ['kube-linter', /kube-linter&#92;.io&#92;/(ignore-all)/g],
];
let bad = 0;
for (const file of fs.readdirSync(root, { recursive: true }).sort()) {
  const full = path.join(root, file);
  if (!fs.statSync(full).isFile()) continue;
  const text = fs.readFileSync(full, 'utf8');
  for (const [tool, re] of patterns) {
    for (const [, rule] of text.matchAll(re)) {
      const name = file.split(path.sep).join('/');
      const entry = register.find((e) =&gt; e.tool === tool &amp;&amp; e.rule === rule &amp;&amp; e.file === name);
      const problem = rule === 'ignore-all' ? 'CẤM tắt toàn bộ'
        : !entry ? 'KHÔNG có trong sổ'
          : entry.owner === entry.approver ? 'tự duyệt cho mình'
            : entry.expires &lt; today ? &#96;HẾT HẠN &#36;{entry.expires}&#96; : '';
      if (problem) bad++;
      console.log(&#96;&#36;{problem ? 'CHẶN' : 'OK  '}  &#36;{tool.padEnd(11)} &#36;{rule.padEnd(20)} &#36;{name}&#36;{problem ? &#96; — &#36;{problem}&#96; : ''}&#96;);
    }
  }
}
console.log(&#96;ngày &#36;{today}: &#36;{bad} ngoại lệ vi phạm&#96;);
process.exitCode = bad ? 5 : 0;</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
# Run 03-suppress.sh first
audit="node chay/dso-5-3-iac/exceptions-audit.mjs tmp/t53/skip chay/dso-5-3-iac/exceptions.json"
for day in 2026-12-09 2027-01-02; do
  $audit "$day"
  echo "exit $?"
done</code></pre>
<pre><code class="language-bash">./chay/dso-5-3-iac/04-audit.sh</code></pre>
<div class="out">CHẶN  kube-linter privileged-container k8s/deployment.yaml — KHÔNG có trong sổ
OK    checkov     CKV_AWS_24           terraform/main.tf
ngày 2026-12-09: 1 ngoại lệ vi phạm
exit 5
CHẶN  kube-linter privileged-container k8s/deployment.yaml — KHÔNG có trong sổ
CHẶN  checkov     CKV_AWS_24           terraform/main.tf — HẾT HẠN 2026-12-31
ngày 2027-01-02: 2 ngoại lệ vi phạm
exit 5</div>
<p>Today the kube-linter annotation is blocked because nobody approved it (<code>KHÔNG có trong sổ</code> = not in the register). On 2 January 2027 the SSH exception has expired too (<code>HẾT HẠN</code>) and the gate turns red again. An exception that <em>dies by itself</em> forces a second look, like a temporary parking pass. The script matches tool + ID + file and does not tell two resources in one file apart; add the resource name if your team needs it stricter.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Can it be fixed?</span><span class="lz-d">Prefer fixing. For example grant one device instead of privileged.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Write it narrow</span><span class="lz-d">One rule, one resource, with a reason.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Someone else approves</span><span class="lz-d">Into the register, with an expiry.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Review at expiry</span><span class="lz-d">Renew with a fresh reason, or fix it.</span></div>
</div>

<p><strong>A limit you must know: the script only looks for comments and annotations inside the <code>infra/</code> folder.</strong> It does <em>not</em> see the following ways of switching rules off, and the run still reports 0 violations:</p>
<table><thead><tr><th>Where the script misses it</th><th>How a rule gets switched off</th></tr></thead><tbody>
<tr><td><code>.trivyignore</code>, <code>.trivyignore.yaml</code>, <code>trivy.yaml</code></td><td>Lists ignored IDs, or configures Trivy</td></tr>
<tr><td><code>.checkov.yaml</code> / <code>.checkov.yml</code></td><td><code>skip-check</code></td></tr>
<tr><td><code>.kube-linter.yaml</code> / <code>.kube-linter.yml</code></td><td><code>exclude</code></td></tr>
<tr><td><code>.checkov.baseline</code></td><td>Findings recorded in the baseline are no longer reported</td></tr>
<tr><td><code>.github/workflows/</code></td><td><code>--skip-check</code>, <code>--soft-fail</code>, a shorter hard-fail list, a deleted step</td></tr>
</tbody></table>
<p>So put those files in <code>.github/CODEOWNERS</code>, along with the register and the scripts, and turn on "Require review from Code Owners" for the main branch (the file alone does not block a merge). Replace <code>@your-org/security</code> with your real team:</p>
<pre><code class="language-text"># workflows and the CODEOWNERS file itself
/.github/            @your-org/security
# the exception register and the checking script
/tools/              @your-org/security
# scanner configuration and baselines, in any folder
.trivyignore         @your-org/security
.trivyignore.yaml    @your-org/security
trivy.yaml           @your-org/security
.checkov.yaml        @your-org/security
.checkov.yml         @your-org/security
.checkov.baseline    @your-org/security
.kube-linter.yaml    @your-org/security
.kube-linter.yml     @your-org/security</code></pre>

<h3>Hands-on 5: the source says one thing, the plan says another</h3>
<p>A Terraform variable can get a different value at run time: <code>-var-file</code>, <code>-var</code>, <code>TF_VAR_*</code> environment variables. A source scanner that is not pointed at that file only knows the default (Trivy has <code>--tf-vars</code> for pointing it). The demo uses <code>terraform_data</code> (a built-in resource that touches no cloud) to play a security group. <code>plan-demo/main.tf</code>:</p>
<pre><code class="language-text">variable "admin_cidrs" {
  type    = list(string)
  default = ["10.0.0.0/8"]
}

# terraform_data plays the security group: nothing is created in any cloud
resource "terraform_data" "admin_ssh" {
  input = {
    from_port   = 22
    to_port     = 22
    cidr_blocks = var.admin_cidrs
  }
}</code></pre>
<p><code>plan-demo/prod.tfvars</code>:</p>
<pre><code class="language-text">admin_cidrs = ["0.0.0.0/0"]</code></pre>
<pre><code class="language-javascript">// REAL terraform produces the plan JSON; the rule at the end is this lesson's own.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const src = path.resolve(import.meta.dirname, 'plan-demo');
const work = path.resolve('tmp/t53/plan');
fs.rmSync(work, { recursive: true, force: true });
fs.cpSync(src, work, { recursive: true });
const env = { ...process.env, CHECKPOINT_DISABLE: '1', TF_IN_AUTOMATION: '1', TF_DATA_DIR: &#96;&#36;{work}/.tfdata&#96; };
const tf = (...args) =&gt; execFileSync('terraform', args, { cwd: work, env, encoding: 'utf8' });

tf('init', '-no-color', '-input=false');
const source = fs.readFileSync(&#96;&#36;{work}/main.tf&#96;, 'utf8');
console.log(&#96;đọc mã nguồn : cidr_blocks = &#36;{source.match(/cidr_blocks&#92;s*=&#92;s*(.+)/)[1]} (default = &#36;{source.match(/default&#92;s*=&#92;s*(.+)/)[1]})&#96;);
for (const [title, extra] of [['plan mặc định', []], ['plan production', ['-var-file=prod.tfvars']]]) {
  tf('plan', '-no-color', '-input=false', '-out=plan.bin', ...extra);
  const plan = JSON.parse(tf('show', '-json', 'plan.bin'));
  for (const r of plan.planned_values.root_module.resources) {
    const { from_port: from, to_port: to, cidr_blocks: cidr } = r.values.input;
    const bad = from &lt;= 22 &amp;&amp; to &gt;= 22 &amp;&amp; cidr.includes('0.0.0.0/0');
    console.log(&#96;&#36;{title.padEnd(15)}: &#36;{r.address} cidr_blocks = &#36;{JSON.stringify(cidr)} -&gt; &#36;{bad ? 'CHẶN' : 'qua'}&#96;);
  }
}</code></pre>
<pre><code class="language-bash">node chay/dso-5-3-iac/05-plan.mjs</code></pre>
<div class="out">đọc mã nguồn : cidr_blocks = var.admin_cidrs (default = ["10.0.0.0/8"])
plan mặc định  : terraform_data.admin_ssh cidr_blocks = ["10.0.0.0/8"] -&gt; qua
plan production: terraform_data.admin_ssh cidr_blocks = ["0.0.0.0/0"] -&gt; CHẶN</div>
<p>Terraform and the plan JSON here are <strong>real</strong> (the authoring machine has 1.5.7, an old release — use a current one); the blocking rule is this lesson's code. Same source, the default plan passes (<code>qua</code>), the production plan is blocked (<code>CHẶN</code>). The lesson: scan the source in the PR for fast feedback, and also scan the plan of the exact environment before apply.</p>
<pre><code class="language-bash">terraform plan -out=tfplan.binary -var-file=prod.tfvars
terraform show -json tfplan.binary &gt; tfplan.json
checkov -f tfplan.json</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Checkov) — on your machine you should see:</strong> Checkov reads the plan and lists passed/failed checks by resource address. No cloud rule applies to a <code>terraform_data</code> plan, so try it on a real configuration of yours. Plan JSON can contain sensitive values in readable form: do not commit it or publish it as an artifact. Done when: you can name one finding and the resource in your <code>.tf</code> file it belongs to.</p></div>
<p><strong>Helm</strong> charts (YAML packages with blanks to fill in) are the same: a template is not yet what will run. Render it with <code>helm template</code> using the production values file and scan the output, or hand the values file to the scanner. (Policy on plans continues in <a href="/courses/devsecops/learn?lessonSlug=dso-9-1-opa">lesson 9.1</a>; writing Terraform properly will be covered in the <a href="/courses/infrastructure-as-code">Infrastructure as Code course</a>, including lesson <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-3-bao-mat">10.3 — Security scanning</a>, still being written.)</p>

<h3>Putting it in the pull request</h3>
<p>Try the commands locally first:</p>
<pre><code class="language-bash">pipx install checkov==3.4.14
checkov -d infra --framework terraform kubernetes dockerfile --compact
checkov -d infra --soft-fail --hard-fail-on CKV_AWS_20,CKV_AWS_24,CKV_AWS_53,CKV_AWS_54,CKV_AWS_55,CKV_AWS_56,CKV_K8S_16
trivy config --severity HIGH,CRITICAL --exit-code 5 infra
docker run --rm -v "$PWD/infra/k8s:/dir:ro" stackrox/kube-linter:v0.8.3 lint /dir</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Checkov, Trivy or kube-linter, and Docker is not used) — on your machine you should see:</strong> run from the folder holding the sample <code>infra/</code>. The second command exits non-zero because checks fail; the third (<code>--soft-fail</code> plus a hard-fail list) exits non-zero only when one of the listed IDs fails, because the hard-fail list takes precedence. The real tools' finding counts <em>will differ</em> from the simulation: they have many more rules. Done when: after each command you type <code>echo $?</code> and can explain the number.</p></div>
<p>Choosing what to hard-fail: start with a few rules the team agrees must never pass, and keep the rest as warnings. For a repository with old debt, use <code>checkov --create-baseline</code> and then <code>--baseline .checkov.baseline</code> to report only new findings (the baseline idea was taught in <a href="/courses/devsecops/learn?lessonSlug=dso-1-3-canh-bao">lesson 1.3</a>).</p>
<p>The workflow below only runs when the repository has all of these files, every one of them committed:</p>
<table><thead><tr><th>File in your repository</th><th>Where it comes from, why it is needed</th></tr></thead><tbody>
<tr><td><code>.github/workflows/iac.yml</code></td><td>The workflow below</td></tr>
<tr><td><code>tools/compose-check.mjs</code></td><td>The script from the Compose section</td></tr>
<tr><td><code>tools/exceptions-audit.mjs</code></td><td>The script from Hands-on 4</td></tr>
<tr><td><code>tools/exceptions.json</code></td><td>The exception register. With no exceptions yet, write <code>[]</code>; without the file the audit step crashes</td></tr>
<tr><td><code>package.json</code>, <code>package-lock.json</code> (repository root)</td><td>Must include <code>js-yaml</code> (run <code>npm install js-yaml@4</code>); <code>npm ci</code> stops without a lock file</td></tr>
<tr><td><code>infra/</code></td><td>What gets scanned, including <code>infra/docker-compose.yml</code></td></tr>
</tbody></table>
<p><code>iac.yml</code>:</p>
<pre><code class="language-yaml">name: iac

on:
  pull_request:

permissions: {}

jobs:
  scan:
    runs-on: ubuntu-24.04
    timeout-minutes: 15
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - name: Checkov
        run: pipx run --spec checkov==3.4.14 checkov -d infra --framework terraform kubernetes dockerfile --compact --quiet --soft-fail --hard-fail-on CKV_AWS_20,CKV_AWS_24,CKV_AWS_53,CKV_AWS_54,CKV_AWS_55,CKV_AWS_56,CKV_K8S_16
      - name: Trivy config
        if: &#36;{{ !cancelled() }}
        uses: aquasecurity/trivy-action@ed142fd0673e97e23eac54620cfb913e5ce36c25 # v0.36.0
        with:
          version: v0.70.0
          scan-type: config
          scan-ref: infra
          severity: HIGH,CRITICAL
          exit-code: '5'
      - name: kube-linter
        if: &#36;{{ !cancelled() }}
        run: docker run --rm -v "$PWD/infra/k8s:/dir:ro" stackrox/kube-linter:v0.8.3 lint /dir
      - name: Compose rules and exception register
        if: &#36;{{ !cancelled() }}
        run: |
          npm ci --ignore-scripts # the root package.json lists js-yaml
          node tools/compose-check.mjs infra/docker-compose.yml
          node tools/exceptions-audit.mjs infra tools/exceptions.json "$(date -u +%F)"</code></pre>
<p><code>if: &#36;{{ !cancelled() }}</code> keeps one red tool from skipping the gates after it. The job holds no cloud key because it only scans source. The actions are pinned by SHA (full commit hash); the kube-linter image is pinned by tag — pin the digest to be stricter (<a href="/courses/devsecops/learn?lessonSlug=dso-8-2-ghim-action">lesson 8.2</a>).</p>
<p><strong>About narrow gates:</strong> only the Checkov step is narrowed (<code>--soft-fail</code> with <code>--hard-fail-on</code>): rules outside the list are still printed but do not turn it red. The Trivy step blocks on every HIGH/CRITICAL finding, and the kube-linter step on every check enabled by default.</p>
<p><strong>Why three scanners, when Hands-on 3 advises against overlap?</strong> This file <em>shows how to call all three</em> so you can choose; it is not a configuration to copy as is. Here Terraform and Dockerfiles are read by both Checkov and Trivy, and Kubernetes YAML by all three; excusing <code>privileged</code> then has to be written for each tool. In a real project pick <strong>one primary tool per file type</strong>, then delete the spare step or reduce the file types it scans. One possible split:</p>
<table><thead><tr><th>File type</th><th>Primary tool (example)</th><th>Exceptions live in</th></tr></thead><tbody>
<tr><td>Terraform, Dockerfile</td><td>Checkov</td><td><code>checkov:skip</code> comments</td></tr>
<tr><td>Kubernetes YAML</td><td>kube-linter (then drop <code>kubernetes</code> from <code>--framework</code> and take <code>CKV_K8S_16</code> off the list)</td><td><code>ignore-check.kube-linter.io</code> annotations</td></tr>
<tr><td>Compose</td><td><code>compose-check.mjs</code></td><td>The <code>allowed</code> list</td></tr>
</tbody></table>

<h3>Syntax check with real tools</h3>
<p><strong>This step is optional.</strong> Besides Node and <code>terraform</code> it needs three more things: <a href="https://github.com/rhysd/actionlint">actionlint</a> and <a href="https://shellcheck.net/">shellcheck</a> installed on your <code>PATH</code>, and a copy of the <code>iac.yml</code> above saved as <code>chay/dso-5-3-iac/iac.yml</code>. Without <code>iac.yml</code> the script stops halfway; without a tool its line prints <code>exit null</code>, which means <em>not checked</em>.</p>
<pre><code class="language-javascript">// Syntax-check the config files with real tools
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import yaml from 'js-yaml';

const here = 'chay/dso-5-3-iac';
const run = (label, cmd, args) =&gt; console.log(&#96;&#36;{label}: exit &#36;{spawnSync(cmd, args, { stdio: 'inherit' }).status}&#96;);
for (const dir of ['infra/terraform', 'plan-demo']) run(&#96;terraform fmt -check &#36;{dir}&#96;, 'terraform', ['fmt', '-check', &#96;&#36;{here}/&#36;{dir}&#96;]);
for (const file of ['infra/k8s/deployment.yaml', 'infra/docker-compose.yml', 'iac.yml']) {
  const doc = yaml.load(fs.readFileSync(&#96;&#36;{here}/&#36;{file}&#96;, 'utf8'));
  console.log(&#96;js-yaml &#36;{file}: &#36;{Object.keys(doc).join(', ')}&#96;);
}
run('actionlint iac.yml', 'actionlint', [&#96;&#36;{here}/iac.yml&#96;]);
const sh = fs.readdirSync(here).filter((f) =&gt; f.endsWith('.sh')).map((f) =&gt; &#96;&#36;{here}/&#36;{f}&#96;);
run('shellcheck *.sh', 'shellcheck', sh);
console.log('--- compose-check.mjs trên tệp mẫu');
const r = spawnSync('node', [&#96;&#36;{here}/compose-check.mjs&#96;, &#96;&#36;{here}/infra/docker-compose.yml&#96;], { encoding: 'utf8' });
process.stdout.write(r.stdout);
console.log(&#96;exit &#36;{r.status}&#96;);</code></pre>
<pre><code class="language-bash">node chay/dso-5-3-iac/06-check.mjs</code></pre>
<div class="out">terraform fmt -check infra/terraform: exit 0
terraform fmt -check plan-demo: exit 0
js-yaml infra/k8s/deployment.yaml: apiVersion, kind, metadata, spec
js-yaml infra/docker-compose.yml: services
js-yaml iac.yml: name, on, permissions, jobs
actionlint iac.yml: exit 0
shellcheck *.sh: exit 0
--- compose-check.mjs trên tệp mẫu
db: cổng công bố không buộc 127.0.0.1: "5432:5432"
agent: privileged
agent: mount docker.sock
3 vi phạm
exit 5</div>
<p><code>terraform fmt -check</code> only checks formatting and that the syntax parses, not AWS attribute names. <code>actionlint</code> only proves the workflow syntax.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no GitHub runner) — on your machine you should see:</strong> first put the <em>patched</em> <code>infra/</code> (<code>tmp/t53/fixed</code> after <code>02-fix.sh</code>) on the main branch, because the original sample fails several IDs on the hard-fail list. Then open a PR changing the SSH address to <code>0.0.0.0/0</code>: the scan steps all run even when an earlier one is red. <strong>Done when:</strong> the <em>Checkov</em> step is red and its log names <code>CKV_AWS_24</code>; after you restore the address the <em>Checkov</em> step is green.</p><p>Do not expect the whole job to be green yet: Trivy and kube-linter run their default rules, so they may stay red on the patched copy (for example kube-linter's <code>no-read-only-root-fs</code>). To get a green job, narrow those two gates or fix all their findings (or remove the overlapping step). Only once the job is green on the main branch should you make it a required check.</p></div>

<h3>How it is done at a company</h3>
<ul>
<li>A common first-week internship task: "the Terraform PR is red in Checkov, please look". Order: read the rule ID → open that rule's documentation → find the resource → fix → ask for an exception only if it cannot be fixed. Do not add a skip line on your own.</li>
<li>A <strong>security champion</strong> (a developer acting as the security contact) usually approves the exception register and reviews items close to expiry.</li>
<li>Gates start narrow and tighten over time; fix deadlines by severity (patch SLAs) come from the company or the client.</li>
<li>An outsourcing client may hand you a security checklist (for example "no public buckets"): turn each line into a rule and keep scan reports per release as evidence for their audit.</li>
<li>With GitLab CI, Jenkins or Azure Pipelines the commands stay the same; only the pipeline wrapper differs (<a href="/courses/devsecops/learn?lessonSlug=dso-8-8-jenkins-gitlab-azure">lesson 8.8</a>).</li>
<li>Do not put a <code>paths</code> filter on a workflow that is a required check: when the workflow is skipped, the check stays pending and the PR cannot be merged.</li>
</ul>

<h3>cuongthai.com today, and when you do not need this yet</h3>
<p>cuongthai.com runs Cloudflare → nginx → Docker Compose on one VPS and deploys by script. Its "infrastructure as files" is the Dockerfiles, the Compose file and the configuration that lives with the code. Cloudflare or R2 settings, if clicked by hand in a console, are <strong>invisible to every IaC scanner</strong>: to scan them you first have to write them as code. Cheap and worth doing now: run <code>compose-check.mjs</code> (first edit its <code>allowed</code> list to match the service names and public ports of the Compose file) and <code>trivy config</code> on the Dockerfiles in the deploy script or next to the lint step in GitHub Actions.</p>
<p><strong>When not yet:</strong> one person, one VPS, no Terraform, no Kubernetes — the full Checkov, kube-linter and an exception register are overkill. Step up when Terraform manages real resources, when there is a Kubernetes cluster, when several people open PRs, or when a client asks for evidence.</p>

<h3>What the interviewer will ask</h3>
<p><strong>1 (intern/fresher). "What is IaC scanning and what does it catch?"</strong> Sample answer: it reads infrastructure files to find dangerous configuration before anything is created, such as public buckets, SSH open to <code>0.0.0.0/0</code>, privileged pods. <em>Follow-up:</em> "Why not check after creation?" — by then the door is open, and fixing means touching running infrastructure. <em>Common mistake:</em> saying it scans library vulnerabilities (that is SCA).</p>
<p><strong>2 (fresher). "Checkov reports something you did on purpose. What now?"</strong> A narrow exception on the resource, with a reason, approved by someone else, with an expiry. <em>Follow-up:</em> "Why not <code>--skip-check</code> in the pipeline?" — it disables the rule for every resource, including future ones. <em>Common mistake:</em> "set <code>--soft-fail</code> so it passes".</p>
<p><strong>3 (1–2 years). "Source scan versus plan scan?"</strong> Source: fast, no permissions, points at the line; plan: sees the environment's real values but requires running plan and guarding the plan file. <em>Follow-up:</em> "What still slips past a plan scan?" — later hand edits (drift), and values known only after apply. <em>Common mistake:</em> treating a clean plan as clean infrastructure.</p>
<p><strong>4 (3+ years). "Introduce IaC scanning into a repo with hundreds of old findings."</strong> A baseline so old debt does not block, hard-fail a few severe rules on new changes, assign owners to the debt, measure the number of exceptions and overdue items. <em>Follow-up:</em> "How do you know the gate is still alive?" — regularly push a deliberately bad sample through it and require red. <em>Common mistake:</em> enabling every rule and blocking everything on day one.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>./chay/dso-5-3-iac/01-scan.sh</code>. Before running, read the four files and write down the problems you can spot; compare with the report.</li>
<li>Run <code>03-suppress.sh</code>. Add to <code>exceptions.json</code> an entry for <code>privileged-container</code> (<code>tool</code>: <code>kube-linter</code>, <code>file</code>: <code>k8s/deployment.yaml</code>, <code>owner</code> different from <code>approver</code>, <code>expires</code>: <code>2026-12-20</code>), then run <code>04-audit.sh</code>.</li>
<li>Change <code>plan-demo/prod.tfvars</code> to <code>["203.0.113.10/32"]</code>, run <code>node chay/dso-5-3-iac/05-plan.mjs</code>. Change it back afterwards.</li>
<li>Run <code>02-fix.sh</code>. In <code>tmp/t53/fixed/docker-compose.yml</code>, add the line <code>- "6379:6379"</code> under <code>ports</code> of <code>db</code>, then run <code>node chay/dso-5-3-iac/compose-check.mjs tmp/t53/fixed/docker-compose.yml</code>.</li>
</ol><p><strong>Done when:</strong> step 1 reports 15 findings (<code>15 lỗi</code>); in step 2 the 9 December run prints <code>exit 0</code> and the 2 January 2027 run blocks 2 items; in step 3 both plan lines pass (<code>qua</code>); step 4 prints 1 violation (<code>1 vi phạm</code>) mentioning <code>6379</code>.</p></div>
<p>This chapter's project milestone (image, IaC and Dockerfile scanning for your own topic) is in the <a href="/courses/devsecops/learn?lessonSlug=dso-5-5-lab">chapter 5 lab</a>. The next lesson, <a href="/courses/devsecops/learn?lessonSlug=dso-5-4-dockerfile">5.4</a>, goes deeper into Dockerfile linting with Hadolint.</p>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">IaC (Infrastructure as Code)</span><span class="v">Servers, networks and permissions declared in files with Git history.</span></div>
<div class="kv"><span class="k">Misconfiguration</span><span class="v">Valid syntax that opens a way in for an attacker.</span></div>
<div class="kv"><span class="k">Plan</span><span class="v">The list of changes Terraform will make, with computed values.</span></div>
<div class="kv"><span class="k">Drift</span><span class="v">What runs differs from the files.</span></div>
<div class="kv"><span class="k">Privileged</span><span class="v">A container with most of its isolation from the host removed.</span></div>
<div class="kv"><span class="k">Annotation</span><span class="v">A key–value note in metadata that tools can read.</span></div>
<div class="kv"><span class="k">Suppression</span><span class="v">Telling a scanner to skip one finding, ideally with a reason and expiry.</span></div>
<div class="kv"><span class="k">Baseline</span><span class="v">A record of existing findings so only new ones are reported.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>An IaC scanner reads the blueprint: public buckets, wide-open SSH and privileged pods are caught before they exist.</li>
<li>Checkov and Trivy cover many file types, kube-linter specialises in Kubernetes, tfsec has joined Trivy.</li>
<li>Compose is not among the types the two big tools list: you need your own rules.</li>
<li>Reading no file is not the same as being clean.</li>
<li>Exceptions must be narrow, visible, approved by someone else and expiring.</li>
<li>Scan source for early feedback and plans for real values; neither sees drift.</li>
</ul>
<a class="link-card" href="https://www.checkov.io/2.Basics/Suppressing%20and%20Skipping%20Policies.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Checkov — Suppressing and Skipping Policies</span><span class="lc-sub">Skip syntax for Terraform, Dockerfile and Kubernetes annotations.</span></span>
</a>
<a class="link-card" href="https://trivy.dev/docs/latest/guide/configuration/filtering/" target="_blank" rel="noopener">
  <span class="lc-ico">🧹</span>
  <span class="lc-body"><span class="lc-title">Trivy — Filtering</span><span class="lc-sub">.trivyignore, .trivyignore.yaml, expiry dates and path scoping.</span></span>
</a>
<a class="link-card" href="https://github.com/aquasecurity/tfsec" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">aquasecurity/tfsec</span><span class="lc-sub">The move to Trivy and the tfsec:ignore syntax you will meet in older projects.</span></span>
</a>
<a class="link-card" href="https://github.com/stackrox/kube-linter" target="_blank" rel="noopener">
  <span class="lc-ico">☸️</span>
  <span class="lc-body"><span class="lc-title">stackrox/kube-linter</span><span class="lc-sub">Installation, checks and .kube-linter.yaml configuration.</span></span>
</a>
<a class="link-card" href="https://docs.docker.com/engine/network/packet-filtering-firewalls/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Docker — Packet filtering and firewalls</span><span class="lc-sub">Why published ports bypass ufw.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/security/pod-security-standards/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Pod Security Standards</span><span class="lc-sub">The Privileged, Baseline and Restricted levels and what each forbids.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.3 · Quét IaC</span>
<h2>Cấu hình sai được sửa rẻ nhất khi nó còn là một dòng chữ trong pull request</h2>
<p class="lead">IaC (Infrastructure as Code — hạ tầng viết thành tệp) nghĩa là cái kho lưu trữ công khai, cổng SSH mở toang hay container toàn quyền đều <em>đọc được</em> trước khi tồn tại thật. Bài này dạy Checkov, Trivy config, tfsec và kube-linter bắt chúng thế nào, chỗ nào chúng không nhìn thấy (đặc biệt là Compose), và cách ghi ngoại lệ mà không biến máy quét thành đồ trang trí.</p>

<h3>Phần đã có, và phần bài này làm tiếp</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-2-3-quyen">Cloud AWS 2.3 — Quyền S3</a> và <a href="/courses/cloud-aws/learn?lessonSlug=aws-3-3-security-group">3.3 — Security group</a>: <strong>bucket</strong> (thùng chứa tệp trên cloud) có thể bị cho đọc công khai qua ACL hoặc policy, và Block Public Access là bộ bốn công tắc chặn việc đó; <strong>security group</strong> là tường lửa gắn vào máy ảo, <code>0.0.0.0/0</code> nghĩa là "mọi địa chỉ IPv4".</p></div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/docker/learn?lessonSlug=dk-8-2-cong-bo-cong">Docker 8.2 — Công bố cổng, và cái bẫy tường lửa</a>: công bố cổng mà không ghi địa chỉ là nghe trên mọi giao diện mạng, và tường lửa ufw trên máy chủ có thể không chặn được. Terraform cơ bản có ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-11-2-terraform">Cloud AWS 11.2</a>.</p></div>
<p>Bài này không dạy lại các khái niệm đó. Nó trả lời: <strong>máy nào đọc tệp nào, đọc ở thời điểm nào, và ai được phép bảo nó im</strong>. Bài <a href="/courses/devsecops/learn?lessonSlug=dso-5-2-trivy-ci">5.2</a> đã dạy cờ cổng của Trivy (<code>--severity</code>, <code>--exit-code</code>) nên ở đây chỉ dùng lại.</p>

<h3>IaC scanning là gì, bằng lời đời thường</h3>
<p>Hãy nghĩ tới <strong>bản vẽ nhà</strong>. Người thẩm định nhìn bản vẽ thấy "cửa kho tiền mở ra mặt đường" thì chỉ cần tẩy một nét. Xây xong mới phát hiện thì phải đập tường. Máy quét IaC là người thẩm định đọc bản vẽ: nó <strong>không</strong> tạo hạ tầng, không gõ cửa máy chủ nào, chỉ đọc tệp và so với danh sách luật. Mỗi lần nó thấy một <strong>misconfiguration</strong> (cấu hình sai — hợp cú pháp nhưng nguy hiểm), nó báo mã luật, tệp và chỗ cần sửa.</p>
<table><thead><tr><th>Cấu hình sai</th><th>Kẻ xấu làm gì</th><th>Cách sửa đúng</th></tr></thead><tbody>
<tr><td>Bucket cho đọc công khai</td><td>Dò tên bucket, tải toàn bộ tệp, không cần mật khẩu</td><td>Để riêng tư, bật Block Public Access; muốn chia sẻ một tệp thì dùng link có hạn</td></tr>
<tr><td>SSH (cổng 22) mở cho <code>0.0.0.0/0</code></td><td>Máy tự động trên Internet thử đăng nhập liên tục</td><td>Chỉ cho địa chỉ quản trị, hoặc vào qua VPN</td></tr>
<tr><td>Pod/container <strong>privileged</strong> (đặc quyền)</td><td>Chiếm được ứng dụng trong container là gần như chiếm được cả máy chủ</td><td>Bỏ đặc quyền, chạy bằng người dùng thường (non-root)</td></tr>
<tr><td>Cổng cơ sở dữ liệu công bố ra mọi địa chỉ</td><td>Dò mật khẩu PostgreSQL/Redis thẳng từ Internet</td><td>Không công bố, hoặc buộc vào <code>127.0.0.1</code></td></tr>
</tbody></table>
<p>Không phải cứ thấy <code>0.0.0.0/0</code> là lỗi. Cổng 443 của một trang web công khai <em>phải</em> mở cho mọi người. Luật tốt nhìn cả <strong>cổng nào</strong> lẫn <strong>mở cho ai</strong>.</p>
<div class="callout danger"><p><strong>Chuyện đã xảy ra thật.</strong> Bucket để công khai làm lộ dữ liệu là loại sự cố có thật; đọc ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-2-6-lo-bucket">Cloud AWS 2.6 — bucket công khai làm lộ dữ liệu</a>. Cách phòng ở tầng IaC: để bucket riêng tư, bật đủ bốn công tắc Block Public Access, và chặn cứng trong PR bằng <code>CKV_AWS_20</code> (ACL cho đọc công khai) cùng <code>CKV_AWS_53</code>–<code>CKV_AWS_56</code> (một công tắc bị tắt). Giới hạn: bucket tạo bằng tay trên bảng điều khiển thì máy quét tệp không thấy, và nếu tệp không khai khối Block Public Access thì bốn luật sau không có gì để soi.</p></div>

<h3>Ba thời điểm nhìn: mã nguồn, bản plan, hạ tầng đang chạy</h3>
<p><strong>Plan</strong> là bản kế hoạch Terraform in ra: "nếu apply, tôi sẽ tạo/sửa/xoá những thứ này". <strong>Drift</strong> (lệch cấu hình) là khi thứ đang chạy không còn giống tệp, thường do ai đó bấm sửa tay trên bảng điều khiển.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Quét mã nguồn (pre-commit, PR)</div><div class="lz-nsub">Nhanh, không cần khoá cloud, chỉ đúng tệp và dòng. Có thể không biết giá trị truyền vào lúc chạy.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Quét plan JSON (trước apply)</div><div class="lz-nsub">Thấy giá trị đã tính xong. Cần chạy được plan, tức thường cần quyền đọc cloud.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm hạ tầng đang chạy</div><div class="lz-nsub">Thấy cả thứ bấm tay. Việc của công cụ khác — khoá <a href="/courses/cloud-container-security">Bảo mật Cloud, Container & Kubernetes</a> sẽ học kỹ.</div></div></div>
</div>

<h3>Bốn công cụ, ai đọc gì</h3>
<table><thead><tr><th>Công cụ</th><th>Mạnh ở đâu</th><th>Ngoại lệ ghi bằng</th><th>Cần nhớ</th></tr></thead><tbody>
<tr><td><strong>Checkov</strong></td><td>Terraform, plan JSON, Kubernetes, Helm, Dockerfile, workflow CI…</td><td>Comment <code>checkov:skip=MÃ:lý do</code>; annotation <code>checkov.io/skip1</code></td><td>Lọc theo mức nghiêm trọng cần khoá API của nền tảng trả phí đi kèm</td></tr>
<tr><td><strong>Trivy config</strong></td><td>Dockerfile, Terraform, CloudFormation, Kubernetes, Helm…</td><td>Comment <code>trivy:ignore:MÃ</code>, tệp <code>.trivyignore</code></td><td>Cùng một công cụ với quét image ở bài 5.2</td></tr>
<tr><td><strong>tfsec</strong></td><td>Chỉ Terraform</td><td>Comment <code>tfsec:ignore:MÃ</code></td><td>README ghi "tfsec is now part of Trivy" (tfsec đã nhập vào Trivy): dự án mới dùng Trivy</td></tr>
<tr><td><strong>kube-linter</strong></td><td>YAML Kubernetes (và chart Helm)</td><td>Annotation <code>ignore-check.kube-linter.io/tên-luật</code></td><td>Tên luật là chữ đọc được: <code>privileged-container</code></td></tr>
</tbody></table>
<p>Cùng một lỗi, mỗi công cụ gọi một tên. Ví dụ SSH mở cho cả thế giới: Checkov là <code>CKV_AWS_24</code>; trang tra cứu của Trivy có luật <code>AWS-0107</code> (SSH hoặc RDP mở cho mọi địa chỉ); trong README của tfsec là kiểu tên <code>aws-vpc-no-public-ingress-sgr</code>. Container đặc quyền: Checkov <code>CKV_K8S_16</code>, kube-linter <code>privileged-container</code>.</p>
<div class="callout warn"><p><strong>Docker Compose là chỗ trống.</strong> Danh sách loại cấu hình mà tài liệu Trivy và Checkov nêu (đọc 09/12/2026) không có Docker Compose. Quét "cả thư mục" rồi thấy xanh <em>không</em> có nghĩa tệp Compose đã được kiểm. Bạn phải tự viết luật (bên dưới), hoặc dùng Conftest ở <a href="/courses/devsecops/learn?lessonSlug=dso-9-1-opa">bài 9.1</a>.</p></div>

<h3>Chạy thử 1: một thư mục hạ tầng đầy lỗi</h3>
<p>Cần Node 22 trở lên và lab ở <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">bài 0.1</a>; muốn chạy bước 2 và 5 cần thêm <code>terraform</code>. Không cần tài khoản cloud. Windows thì làm trong WSL.</p>
<pre><code class="language-bash">mkdir -p t53/chay/dso-5-3-iac/infra/terraform t53/chay/dso-5-3-iac/infra/k8s t53/chay/dso-5-3-iac/plan-demo t53/tmp/t53
cd t53
npm init -y
npm install js-yaml@4</code></pre>
<p>Lưu mọi tệp vào <code>chay/dso-5-3-iac/</code>, luôn gõ lệnh từ <code>t53/</code>, và chạy <code>chmod +x chay/dso-5-3-iac/*.sh</code> một lần. Dự án mẫu LabFlow có bốn tệp. <code>infra/terraform/main.tf</code> (chỉ để đọc và quét; <strong>đừng apply</strong>):</p>
<pre><code class="language-text">resource "aws_s3_bucket" "reports" {
  bucket = "labflow-demo-reports"
}

resource "aws_s3_bucket_acl" "reports" {
  bucket = aws_s3_bucket.reports.id
  acl    = "public-read"
}

resource "aws_s3_bucket_public_access_block" "reports" {
  bucket                  = aws_s3_bucket.reports.id
  block_public_acls       = false
  block_public_policy     = false
  ignore_public_acls      = false
  restrict_public_buckets = false
}

resource "aws_security_group" "api" {
  name = "labflow-api"

  ingress {
    description = "SSH"
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    description = "HTTPS"
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }
}</code></pre>
<p><code>infra/k8s/deployment.yaml</code> — cổng thu dữ liệu cảm biến IoT:</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-iot
spec:
  replicas: 1
  selector:
    matchLabels: { app: labflow-iot }
  template:
    metadata:
      labels: { app: labflow-iot }
    spec:
      containers:
        - name: gateway
          image: ghcr.io/example/labflow-iot:latest
          securityContext:
            privileged: true</code></pre>
<p><code>infra/Dockerfile</code>:</p>
<pre><code class="language-text">FROM node:latest
WORKDIR /app
COPY . .
RUN npm ci --omit=dev
CMD ["node", "server.js"]</code></pre>
<p><code>infra/docker-compose.yml</code>:</p>
<pre><code class="language-yaml">services:
  api:
    build: .
    ports:
      - "127.0.0.1:3000:3000"
  db:
    image: postgres:17
    ports:
      - "5432:5432"
  agent:
    image: ghcr.io/example/labflow-agent:1.0.0
    privileged: true
    volumes:
      - /var/run/docker.sock:/var/run/docker.sock</code></pre>
<p>Máy quét <code>iac-sim.mjs</code> là <strong>bản mô phỏng</strong>. Nó giữ đúng ý của một số luật (mã <code>CKV_*</code>, tên luật kube-linter, cú pháp ngoại lệ); ba mã <code>LAB_COMPOSE_*</code> do bài tự đặt. Nó không hiểu biến, module, Helm.</p>
<pre><code class="language-javascript">// MÔ PHỎNG máy quét IaC. KHÔNG phải Checkov / Trivy / kube-linter.
// Mã CKV_* và tên luật kube-linter lấy theo tài liệu; LAB_* là luật tự đặt.
// Bỏ qua: biến, module, vòng lặp, Helm, và hầu hết luật.
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';
import { parseArgs } from 'node:util';

const { values: o, positionals: [root] } = parseArgs({
  allowPositionals: true,
  options: { k8s: { type: 'string', default: 'kube-linter' } },
});
const found = [];
const skipped = [];
let files = 0;
const report = (list, id, where, text) =&gt; list.push(&#96;&#36;{id.padEnd(26)} &#36;{where.padEnd(38)} &#36;{text}&#96;);

// đọc một tập con rất nhỏ của HCL: block lồng nhau và "khoá = giá trị"
function parseHcl(text) {
  const top = { blocks: [], skips: [] };
  const stack = [top];
  for (const line of text.split('&#92;n').map((l) =&gt; l.trim())) {
    const node = stack.at(-1);
    const skip = line.match(/^(?:#|&#92;/&#92;/)&#92;s*checkov:skip=([A-Z0-9_]+):(.*)$/);
    const open = line.match(/^(&#92;w+)((?:&#92;s+"[^"]*")*)&#92;s*&#92;{$/);
    const attr = line.match(/^(&#92;w+)&#92;s*=&#92;s*(.+)$/);
    if (skip) node.skips.push(skip[1]);
    else if (open) {
      const block = { type: open[1], labels: [...open[2].matchAll(/"([^"]*)"/g)].map((m) =&gt; m[1]), attrs: {}, blocks: [], skips: [] };
      node.blocks.push(block);
      stack.push(block);
    } else if (line === '}') stack.pop();
    else if (attr) {
      try { node.attrs[attr[1]] = JSON.parse(attr[2]); } catch { node.attrs[attr[1]] = attr[2]; }
    }
  }
  return top.blocks;
}

function terraform(file, text) {
  for (const r of parseHcl(text).filter((b) =&gt; b.type === 'resource')) {
    const [type, name] = r.labels;
    const hit = (id, msg) =&gt; report(r.skips.includes(id) ? skipped : found, id, &#96;&#36;{file} &#36;{type}.&#36;{name}&#96;.replace('aws_', ''), msg);
    if (type === 'aws_s3_bucket_acl' &amp;&amp; /^public-read/.test(r.attrs.acl)) hit('CKV_AWS_20', 'ACL cho cả thế giới đọc');
    if (type === 'aws_s3_bucket_public_access_block') {
      for (const [key, id] of [['block_public_acls', 'CKV_AWS_53'], ['block_public_policy', 'CKV_AWS_54'],
        ['ignore_public_acls', 'CKV_AWS_55'], ['restrict_public_buckets', 'CKV_AWS_56']]) {
        if (r.attrs[key] !== true) hit(id, &#96;&#36;{key} chưa bật&#96;);
      }
    }
    if (type === 'aws_security_group') {
      for (const rule of r.blocks.filter((b) =&gt; b.type === 'ingress')) {
        const { from_port: from, to_port: to, protocol, cidr_blocks: cidr = [] } = rule.attrs;
        const hasSsh = protocol === '-1' || (from &lt;= 22 &amp;&amp; to &gt;= 22);
        if (hasSsh &amp;&amp; cidr.includes('0.0.0.0/0')) hit('CKV_AWS_24', 'SSH (22) mở cho 0.0.0.0/0');
      }
    }
  }
}

function kubernetes(file, text) {
  for (const doc of yaml.loadAll(text)) {
    const pod = doc?.spec?.template?.spec;
    if (!pod) continue;
    const notes = doc.metadata.annotations ?? {};
    const checkovSkips = Object.entries(notes).filter(([k]) =&gt; k.startsWith('checkov.io/skip')).map(([, v]) =&gt; v.split('=')[0]);
    for (const c of pod.containers) {
      const where = &#96;&#36;{file} &#36;{doc.metadata.name}/&#36;{c.name}&#96;;
      const hit = (checkovId, linterName, msg) =&gt; {
        const id = o.k8s === 'checkov' ? checkovId : linterName;
        if (!id) return;
        // mỗi công cụ chỉ đọc annotation của chính nó
        const off = o.k8s === 'checkov' ? checkovSkips.includes(id)
          : &#96;ignore-check.kube-linter.io/&#36;{id}&#96; in notes || 'kube-linter.io/ignore-all' in notes;
        report(off ? skipped : found, id, where, msg);
      };
      if (c.securityContext?.privileged === true) hit('CKV_K8S_16', 'privileged-container', 'container privileged');
      if (!c.image.includes('@') &amp;&amp; (c.image.endsWith(':latest') || !c.image.split('/').at(-1).includes(':'))) hit('CKV_K8S_14', 'latest-tag', 'ảnh dùng tag latest');
      // kube-linter đòi cả requests lẫn limits; CKV_K8S_13 chỉ xét limits
      const { requests, limits } = c.resources ?? {};
      if (!requests?.memory || !limits?.memory) hit(limits?.memory ? null : 'CKV_K8S_13', 'unset-memory-requirements', 'thiếu requests/limits bộ nhớ');
      if (c.securityContext?.runAsNonRoot !== true &amp;&amp; pod.securityContext?.runAsNonRoot !== true) hit(null, 'run-as-non-root', 'không ép chạy non-root');
    }
  }
}

function dockerfile(file, text) {
  const skips = [...text.matchAll(/^#&#92;s*checkov:skip=([A-Z0-9_]+):/gm)].map((m) =&gt; m[1]);
  const hit = (id, msg) =&gt; report(skips.includes(id) ? skipped : found, id, file, msg);
  if (/^FROM&#92;s+(?:[^&#92;s:@]+|&#92;S+:latest)&#92;s*$/m.test(text)) hit('CKV_DOCKER_7', 'ảnh nền không ghim phiên bản');
  if (!/^USER&#92;s+&#92;S+/m.test(text)) hit('CKV_DOCKER_3', 'không có dòng USER');
}

function compose(file, text) {
  for (const [name, s] of Object.entries(yaml.load(text).services)) {
    const where = &#96;&#36;{file} &#36;{name}&#96;;
    if (s.privileged === true) report(found, 'LAB_COMPOSE_PRIVILEGED', where, 'privileged: true');
    for (const v of s.volumes ?? []) {
      if (String(v).startsWith('/var/run/docker.sock')) report(found, 'LAB_COMPOSE_DOCKER_SOCK', where, 'mount docker.sock');
    }
    for (const p of s.ports ?? []) {
      const parts = String(p).split(':'); // chỉ hiểu cú pháp ngắn, IPv4
      const target = parts.at(-1).split('/')[0];
      const open = parts.length &lt; 3 || parts[0] === '0.0.0.0';
      if (open &amp;&amp; ['5432', '3306', '6379', '27017'].includes(target)) report(found, 'LAB_COMPOSE_DB_PORT', where, &#96;cổng &#36;{p} nghe mọi địa chỉ&#96;);
    }
  }
}

for (const file of fs.readdirSync(root, { recursive: true }).sort()) {
  const scan = file.endsWith('.tf') ? terraform : /(^|&#92;/)Dockerfile$/.test(file) ? dockerfile
    : /compose&#92;.ya?ml$/.test(file) ? compose : /&#92;.ya?ml$/.test(file) ? kubernetes : null;
  if (!scan) continue;
  files++;
  scan(file.split(path.sep).join('/'), fs.readFileSync(path.join(root, file), 'utf8'));
}
console.log(&#96;MÔ PHỎNG (không phải Checkov/Trivy/kube-linter thật) — luật k8s kiểu &#36;{o.k8s}&#96;);
for (const line of found) console.log(&#96;  LỖI     &#36;{line}&#96;);
for (const line of skipped) console.log(&#96;  BỎ QUA  &#36;{line}&#96;);
console.log(&#96;  đọc &#36;{files} tệp · &#36;{found.length} lỗi · &#36;{skipped.length} bỏ qua&#96;);
// không đọc được tệp nào KHÔNG phải là sạch
process.exitCode = files === 0 ? 2 : found.length ? 1 : 0;</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
# Quét cả thư mục hạ tầng mẫu
node chay/dso-5-3-iac/iac-sim.mjs chay/dso-5-3-iac/infra
echo "exit $?"</code></pre>
<pre><code class="language-bash">./chay/dso-5-3-iac/01-scan.sh</code></pre>
<div class="out">MÔ PHỎNG (không phải Checkov/Trivy/kube-linter thật) — luật k8s kiểu kube-linter
  LỖI     CKV_DOCKER_7               Dockerfile                             ảnh nền không ghim phiên bản
  LỖI     CKV_DOCKER_3               Dockerfile                             không có dòng USER
  LỖI     LAB_COMPOSE_DB_PORT        docker-compose.yml db                  cổng 5432:5432 nghe mọi địa chỉ
  LỖI     LAB_COMPOSE_PRIVILEGED     docker-compose.yml agent               privileged: true
  LỖI     LAB_COMPOSE_DOCKER_SOCK    docker-compose.yml agent               mount docker.sock
  LỖI     privileged-container       k8s/deployment.yaml labflow-iot/gateway container privileged
  LỖI     latest-tag                 k8s/deployment.yaml labflow-iot/gateway ảnh dùng tag latest
  LỖI     unset-memory-requirements  k8s/deployment.yaml labflow-iot/gateway thiếu requests/limits bộ nhớ
  LỖI     run-as-non-root            k8s/deployment.yaml labflow-iot/gateway không ép chạy non-root
  LỖI     CKV_AWS_20                 terraform/main.tf s3_bucket_acl.reports ACL cho cả thế giới đọc
  LỖI     CKV_AWS_53                 terraform/main.tf s3_bucket_public_access_block.reports block_public_acls chưa bật
  LỖI     CKV_AWS_54                 terraform/main.tf s3_bucket_public_access_block.reports block_public_policy chưa bật
  LỖI     CKV_AWS_55                 terraform/main.tf s3_bucket_public_access_block.reports ignore_public_acls chưa bật
  LỖI     CKV_AWS_56                 terraform/main.tf s3_bucket_public_access_block.reports restrict_public_buckets chưa bật
  LỖI     CKV_AWS_24                 terraform/main.tf security_group.api   SSH (22) mở cho 0.0.0.0/0
  đọc 4 tệp · 15 lỗi · 0 bỏ qua
exit 1</div>
<p>Đọc báo cáo theo ba câu hỏi:</p>
<ul>
<li><strong>Cái gì?</strong> Cột đầu là mã luật. Tra mã trong tài liệu để biết vì sao nó nguy hiểm, đừng đoán từ tên.</li>
<li><strong>Ở đâu?</strong> Tệp và tài nguyên. <code>security_group.api</code> chỉ bị một lỗi: cổng 22. Khối ingress cổng 443 mở cho mọi người và không bị bắt, đúng ý.</li>
<li><strong>Bao nhiêu tệp đã đọc?</strong> Dòng cuối: 4 tệp. Con số này quan trọng ngang số lỗi.</li>
</ul>
<div class="callout danger"><p><strong>Góc kẻ xấu: <code>privileged</code> và <code>docker.sock</code>.</strong> <code>privileged: true</code> gỡ gần hết các rào cách ly giữa container và máy chủ. <code>/var/run/docker.sock</code> là "điện thoại nội bộ" tới Docker: ai nói chuyện được với nó thì ra lệnh tạo container mới tuỳ ý, kể cả container gắn cả ổ đĩa máy chủ. Kẻ tấn công chỉ cần lọt vào dịch vụ phụ bị bỏ quên. Tiêu chuẩn bảo mật Pod của Kubernetes ở mức Baseline cũng cấm container privileged; khoá <a href="/courses/kubernetes">Kubernetes</a> sẽ học kỹ phần chặn ngay trong cụm.</p></div>

<h3>Chạy thử 2: vá rồi quét lại — và "xanh" của một thư mục rỗng</h3>
<p><code>fix.mjs</code> là danh sách bản vá, đọc nó như một bảng "sai → đúng". Với bộ nhớ, luật <code>unset-memory-requirements</code> của kube-linter đòi <strong>cả hai</strong>: <code>requests</code> (mức Kubernetes giữ chỗ khi xếp pod lên máy) và <code>limits</code> (trần không được vượt). Bản vá thêm cả hai, cho bộ nhớ lẫn CPU; chỉ thêm <code>limits</code> là chưa đủ. Địa chỉ <code>203.0.113.10</code> thuộc dải dành riêng cho tài liệu; ở dự án thật là địa chỉ quản trị của bạn.</p>
<pre><code class="language-javascript">// Mỗi dòng là một bản vá: tệp, tìm gì, thay bằng gì
import fs from 'node:fs';
const dir = process.argv[2];
const patches = [
  ['terraform/main.tf', '"public-read"', '"private"'],
  ['terraform/main.tf', /= false/g, '= true'],
  // chỉ SSH: cổng 443 vẫn mở cho mọi người
  ['terraform/main.tf', '"0.0.0.0/0"', '"203.0.113.10/32"'],
  ['k8s/deployment.yaml', ':latest', ':1.4.2'],
  ['k8s/deployment.yaml', 'privileged: true', [
    'privileged: false', '            runAsNonRoot: true', '          resources:',
    '            requests: { memory: 128Mi, cpu: 100m }',
    '            limits: { memory: 256Mi, cpu: 500m }'].join('&#92;n')],
  ['Dockerfile', 'node:latest', 'node:22-bookworm-slim'],
  ['Dockerfile', 'CMD ', 'USER node&#92;nCMD '],
  ['docker-compose.yml', '"5432:5432"', '"127.0.0.1:5432:5432"'],
  ['docker-compose.yml', /    privileged: true&#92;n    volumes:&#92;n.*docker&#92;.sock&#92;n/, ''],
];
for (const [file, find, replace] of patches) {
  const before = fs.readFileSync(&#96;&#36;{dir}/&#36;{file}&#96;, 'utf8');
  const after = before.replace(find, replace);
  if (after === before) throw new Error(&#96;bản vá không khớp: &#36;{file} &#36;{find}&#96;);
  fs.writeFileSync(&#96;&#36;{dir}/&#36;{file}&#96;, after);
}
console.log(&#96;đã áp &#36;{patches.length} bản vá&#96;);</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
# Vá trên BẢN SAO rồi quét lại
rm -rf tmp/t53/fixed
mkdir -p tmp/t53/empty
cp -R chay/dso-5-3-iac/infra tmp/t53/fixed
node chay/dso-5-3-iac/fix.mjs tmp/t53/fixed
terraform fmt -check tmp/t53/fixed/terraform
echo "terraform fmt -check: exit $?"
node chay/dso-5-3-iac/iac-sim.mjs tmp/t53/fixed
echo "exit $?"
echo '--- trỏ nhầm vào một thư mục rỗng'
node chay/dso-5-3-iac/iac-sim.mjs tmp/t53/empty
echo "exit $?"</code></pre>
<pre><code class="language-bash">./chay/dso-5-3-iac/02-fix.sh</code></pre>
<div class="out">đã áp 9 bản vá
terraform fmt -check: exit 0
MÔ PHỎNG (không phải Checkov/Trivy/kube-linter thật) — luật k8s kiểu kube-linter
  đọc 4 tệp · 0 lỗi · 0 bỏ qua
exit 0
--- trỏ nhầm vào một thư mục rỗng
MÔ PHỎNG (không phải Checkov/Trivy/kube-linter thật) — luật k8s kiểu kube-linter
  đọc 0 tệp · 0 lỗi · 0 bỏ qua
exit 2</div>
<p>Vòng quen thuộc: <strong>phát hiện → vá → quét lại → 0 lỗi</strong>. Nhưng nhìn lượt cuối: thư mục rỗng cũng "0 lỗi". Nếu máy quét thoát 0 ở đó, một lần gõ sai đường dẫn trong CI là cổng tắt mà không ai biết. Bản mô phỏng vì thế thoát 2 khi không đọc tệp nào. Với công cụ thật, hãy tự kiểm điều này một lần.</p>
<p>"0 lỗi" cũng chỉ nghĩa là <em>không vi phạm luật đang có</em>. Bản mô phỏng chỉ có vài luật: kube-linter thật chạy trên bản đã vá vẫn còn báo, ví dụ <code>no-read-only-root-fs</code> (hệ tệp gốc của container còn ghi được). "0 lỗi" cũng không nói ứng dụng chạy được sau khi đổi ảnh nền hay chuyển sang non-root. Vá xong vẫn phải khởi động thử và chạy smoke test (kiểm nhanh vài đường chính).</p>

<h3>Compose: công bố cổng và luật tự viết</h3>
<p>Theo tài liệu Compose, cú pháp ngắn là <code>[HOST:]CONTAINER</code>; không đặt địa chỉ IP của máy chủ thì nó buộc vào mọi giao diện (<code>0.0.0.0</code>).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">"5432:5432"</span><span class="lz-t">Mọi địa chỉ</span><span class="lz-d">Internet → card mạng của VPS → PostgreSQL. ufw có thể không chặn.</span></div>
<div class="lz-step"><span class="lz-k">"127.0.0.1:5432:5432"</span><span class="lz-t">Chỉ trong máy</span><span class="lz-d">Dùng được qua đường hầm SSH; người ngoài không nối được.</span></div>
<div class="lz-step"><span class="lz-k">Không có ports</span><span class="lz-t">Chỉ mạng Compose</span><span class="lz-d">Service <code>api</code> vẫn gọi <code>db:5432</code>. Đây thường là lựa chọn đúng.</span></div>
</div>
<p><code>compose-check.mjs</code> là bộ luật tối thiểu bạn mang vào dự án thật được. Nó hiểu cả cú pháp ngắn và dài (<code>host_ip</code>):</p>
<pre><code class="language-javascript">// Luật tự viết cho Compose, đọc bản ĐÃ GỘP nếu bạn đưa vào bản đó
// node compose-check.mjs &lt;compose.yml&gt;
import fs from 'node:fs';
import yaml from 'js-yaml';

// cổng được phép công khai, ghi theo "service:cổng máy chủ"; sửa cho khớp dự án
const allowed = new Set(['nginx:80', 'nginx:443']);
const problems = [];
for (const [name, s] of Object.entries(yaml.load(fs.readFileSync(process.argv[2], 'utf8')).services)) {
  if (s.privileged === true) problems.push(&#96;&#36;{name}: privileged&#96;);
  if (s.network_mode === 'host') problems.push(&#96;&#36;{name}: network_mode host&#96;);
  for (const v of s.volumes ?? []) {
    if (JSON.stringify(v).includes('docker.sock')) problems.push(&#96;&#36;{name}: mount docker.sock&#96;);
  }
  for (const p of s.ports ?? []) {
    // cú pháp ngắn hoặc dài; qua nếu buộc 127.0.0.1 hoặc có trong danh sách
    const local = typeof p === 'object' ? p.host_ip === '127.0.0.1' : String(p).startsWith('127.0.0.1:');
    const published = typeof p === 'object' ? p.published : String(p).split(':').at(-2);
    const ok = local || allowed.has(&#96;&#36;{name}:&#36;{published}&#96;);
    if (!ok) problems.push(&#96;&#36;{name}: cổng công bố không buộc 127.0.0.1: &#36;{JSON.stringify(p)}&#96;);
  }
}
for (const p of problems) console.log(p);
console.log(&#96;&#36;{problems.length} vi phạm&#96;);
process.exitCode = problems.length ? 5 : 0;</code></pre>
<p>Nó cố ý nghiêm: cổng nào không buộc <code>127.0.0.1</code> đều báo, <strong>trừ</strong> cặp ghi trong <code>allowed</code>. Danh sách có sẵn là ví dụ cho một reverse proxy: <code>nginx:80</code> và <code>nginx:443</code> được qua, còn <code>db:80</code> hay <code>nginx:8080</code> vẫn bị báo. Tên service hoặc cổng của bạn khác thì sửa danh sách, đừng xoá cả luật. Kết quả chạy trên tệp mẫu nằm ở mục "Soát cú pháp" phía dưới.</p>
<div class="callout warn"><p>Dự án hay có <code>docker-compose.override.yml</code> hoặc tệp production riêng. Quét từng tệp rời thì không thấy kết quả sau khi gộp. Lệnh <code>docker compose -f a.yml -f b.yml config</code> in bản đã gộp để đưa cho luật. Cẩn thận: bản đó đã thay biến môi trường vào, nên <em>có thể chứa mật khẩu</em> — đừng in ra log hay lưu làm artifact. (Lệnh này không chạy trong bài — cần Docker.)</p></div>

<h3>Ngoại lệ bằng annotation: nói rõ im cái gì, vì sao, tới bao giờ</h3>
<p>Máy quét sẽ có lúc báo thứ bạn <em>cố ý</em> làm. <strong>False positive</strong> (báo giả) giống chuông báo cháy kêu vì khói bánh mì. Cách đúng không phải là tháo chuông, mà là ghi một ngoại lệ hẹp, ngay cạnh chỗ được miễn. <strong>Annotation</strong> là nhãn ghi chú trong metadata của đối tượng Kubernetes; với Terraform và Dockerfile thì vai đó là comment.</p>
<pre><code class="language-text">#checkov:skip=CKV_AWS_20:bucket nay chi chua anh cong khai cua trang chu      (đặt TRONG khối resource)
#trivy:ignore:aws-ec2-no-public-ingress-sgr:exp:2026-12-31                    (đặt ngay TRÊN khối)
#tfsec:ignore:aws-vpc-no-public-ingress-sgr:exp:2026-12-31</code></pre>
<pre><code class="language-yaml">metadata:
  annotations:
    ignore-check.kube-linter.io/privileged-container: "doc cong USB cua cam bien"
    checkov.io/skip1: CKV_K8S_16=doc cong USB cua cam bien</code></pre>
<table><thead><tr><th>Điều theo tài liệu</th><th>Hệ quả</th></tr></thead><tbody>
<tr><td>Trivy chỉ nhận comment ignore trong Terraform, CloudFormation, Helm, Dockerfile</td><td>YAML Kubernetes thuần: dùng tệp ignore, không phải comment</td></tr>
<tr><td>Comment của Trivy chỉ áp cho luật gắn với một dòng/tài nguyên <em>đang có</em></td><td>Lỗi "thiếu USER" không có dòng để gắn: phải dùng <code>.trivyignore.yaml</code> (thử nghiệm, cần <code>--ignorefile</code>), có <code>paths</code>, <code>expired_at</code>, <code>statement</code></td></tr>
<tr><td><code>kube-linter.io/ignore-all</code> tắt mọi luật của đối tượng</td><td>Luật mới thêm sau này cũng bị tắt. Đội nên cấm</td></tr>
<tr><td><code>--skip-check MÃ</code> của Checkov tắt cho <em>cả lượt chạy</em></td><td>Rộng hơn nhiều so với comment trên một tài nguyên</td></tr>
</tbody></table>

<h3>Chạy thử 3: annotation của công cụ này không làm công cụ kia im</h3>
<pre><code class="language-bash">#!/usr/bin/env bash
# Thêm ngoại lệ vào BẢN SAO
rm -rf tmp/t53/skip
mkdir -p tmp/t53
cp -R chay/dso-5-3-iac/infra tmp/t53/skip
node -e '
const fs = require("node:fs");
const edit = (file, find, add) =&gt; fs.writeFileSync(file, fs.readFileSync(file, "utf8").replace(find, add));
edit("tmp/t53/skip/terraform/main.tf", "  name = &#92;"labflow-api&#92;"&#92;n",
  "  #checkov:skip=CKV_AWS_24:may bastion tam, xem so ngoai le&#92;n  name = &#92;"labflow-api&#92;"&#92;n");
edit("tmp/t53/skip/k8s/deployment.yaml", "  name: labflow-iot&#92;n",
  "  name: labflow-iot&#92;n  annotations:&#92;n    ignore-check.kube-linter.io/privileged-container: &#92;"doc cong USB cua cam bien&#92;"&#92;n");
'
for tool in kube-linter checkov; do
  node chay/dso-5-3-iac/iac-sim.mjs tmp/t53/skip --k8s "$tool" | grep -E 'MÔ PHỎNG|privileged-container|CKV_K8S_16|CKV_AWS_24|đọc [0-9]+ tệp'
done</code></pre>
<pre><code class="language-bash">./chay/dso-5-3-iac/03-suppress.sh</code></pre>
<div class="out">MÔ PHỎNG (không phải Checkov/Trivy/kube-linter thật) — luật k8s kiểu kube-linter
  BỎ QUA  privileged-container       k8s/deployment.yaml labflow-iot/gateway container privileged
  BỎ QUA  CKV_AWS_24                 terraform/main.tf security_group.api   SSH (22) mở cho 0.0.0.0/0
  đọc 4 tệp · 13 lỗi · 2 bỏ qua
MÔ PHỎNG (không phải Checkov/Trivy/kube-linter thật) — luật k8s kiểu checkov
  LỖI     CKV_K8S_16                 k8s/deployment.yaml labflow-iot/gateway container privileged
  BỎ QUA  CKV_AWS_24                 terraform/main.tf security_group.api   SSH (22) mở cho 0.0.0.0/0
  đọc 4 tệp · 13 lỗi · 1 bỏ qua</div>
<p>Annotation <code>ignore-check.kube-linter.io/…</code> làm lượt kiểu kube-linter bỏ qua, nhưng lượt kiểu Checkov vẫn báo <code>CKV_K8S_16</code>. Pipeline chạy hai công cụ thì một ngoại lệ phải ghi hai chỗ — đó là lý do đừng chạy ba bốn máy quét trùng việc. Để ý thêm: dòng <code>BỎ QUA</code> vẫn được in. Ngoại lệ phải nhìn thấy được, không được biến mất.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thêm một dòng skip cho PR xanh.</strong> Người viết lỗi tự viết luôn lời miễn cho mình trong cùng PR; cổng xanh, người duyệt lướt qua dòng comment. Tránh: mọi ngoại lệ ghi trong tệp hạ tầng phải có trong <strong>sổ ngoại lệ</strong> (người sở hữu, người duyệt khác người đó, ngày hết hạn). Ngoại lệ còn trốn được ở tệp cấu hình máy quét và workflow, nên những chỗ đó, cùng với sổ, phải được người chỉ định duyệt bằng CODEOWNERS (tệp khai ai phải duyệt đường dẫn nào; xem cuối Chạy thử 4).</p></div>

<h3>Chạy thử 4: sổ ngoại lệ do máy đối chiếu</h3>
<p>Comment của Checkov và annotation của kube-linter, theo tài liệu đã đọc, không có ngày hết hạn. Ta thêm hạn bằng một sổ riêng. <code>exceptions.json</code>:</p>
<pre><code class="language-json">[
  { "tool": "checkov", "rule": "CKV_AWS_24", "file": "terraform/main.tf",
    "owner": "cuong", "approver": "lan", "expires": "2026-12-31" }
]</code></pre>
<pre><code class="language-javascript">// Đối chiếu mọi ngoại lệ ghi trong tệp với sổ ngoại lệ. Thoát 5 = vi phạm.
// node exceptions-audit.mjs &lt;thư-mục-hạ-tầng&gt; &lt;sổ.json&gt; &lt;YYYY-MM-DD&gt;
import fs from 'node:fs';
import path from 'node:path';

const [root, registerFile, today] = process.argv.slice(2);
const register = JSON.parse(fs.readFileSync(registerFile, 'utf8'));
const patterns = [
  ['checkov', /checkov:skip=([A-Z0-9_]+)/g],
  ['checkov', /checkov&#92;.io&#92;/skip&#92;d+:&#92;s*["']?([A-Z0-9_]+)/g],
  ['trivy', /trivy:ignore:([A-Za-z0-9*-]+)/g],
  ['tfsec', /tfsec:ignore:([A-Za-z0-9*-]+)/g],
  ['kube-linter', /ignore-check&#92;.kube-linter&#92;.io&#92;/([a-z0-9-]+)/g],
  ['kube-linter', /kube-linter&#92;.io&#92;/(ignore-all)/g],
];
let bad = 0;
for (const file of fs.readdirSync(root, { recursive: true }).sort()) {
  const full = path.join(root, file);
  if (!fs.statSync(full).isFile()) continue;
  const text = fs.readFileSync(full, 'utf8');
  for (const [tool, re] of patterns) {
    for (const [, rule] of text.matchAll(re)) {
      const name = file.split(path.sep).join('/');
      const entry = register.find((e) =&gt; e.tool === tool &amp;&amp; e.rule === rule &amp;&amp; e.file === name);
      const problem = rule === 'ignore-all' ? 'CẤM tắt toàn bộ'
        : !entry ? 'KHÔNG có trong sổ'
          : entry.owner === entry.approver ? 'tự duyệt cho mình'
            : entry.expires &lt; today ? &#96;HẾT HẠN &#36;{entry.expires}&#96; : '';
      if (problem) bad++;
      console.log(&#96;&#36;{problem ? 'CHẶN' : 'OK  '}  &#36;{tool.padEnd(11)} &#36;{rule.padEnd(20)} &#36;{name}&#36;{problem ? &#96; — &#36;{problem}&#96; : ''}&#96;);
    }
  }
}
console.log(&#96;ngày &#36;{today}: &#36;{bad} ngoại lệ vi phạm&#96;);
process.exitCode = bad ? 5 : 0;</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
# Chạy 03-suppress.sh trước
audit="node chay/dso-5-3-iac/exceptions-audit.mjs tmp/t53/skip chay/dso-5-3-iac/exceptions.json"
for day in 2026-12-09 2027-01-02; do
  $audit "$day"
  echo "exit $?"
done</code></pre>
<pre><code class="language-bash">./chay/dso-5-3-iac/04-audit.sh</code></pre>
<div class="out">CHẶN  kube-linter privileged-container k8s/deployment.yaml — KHÔNG có trong sổ
OK    checkov     CKV_AWS_24           terraform/main.tf
ngày 2026-12-09: 1 ngoại lệ vi phạm
exit 5
CHẶN  kube-linter privileged-container k8s/deployment.yaml — KHÔNG có trong sổ
CHẶN  checkov     CKV_AWS_24           terraform/main.tf — HẾT HẠN 2026-12-31
ngày 2027-01-02: 2 ngoại lệ vi phạm
exit 5</div>
<p>Hôm nay, annotation kube-linter bị chặn vì chưa ai duyệt. Sang ngày 02/01/2027, ngoại lệ SSH cũng hết hạn và cổng đỏ lại. Ngoại lệ <em>tự chết</em> buộc người ta xem lại, giống thẻ gửi xe tạm. Script này so theo công cụ + mã + tệp, chưa phân biệt hai tài nguyên cùng tệp; đội cần chặt hơn thì thêm tên tài nguyên.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Sửa được không?</span><span class="lz-d">Ưu tiên sửa. Ví dụ cấp đúng một thiết bị thay vì privileged.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Ghi hẹp</span><span class="lz-d">Một luật, một tài nguyên, kèm lý do.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Người khác duyệt</span><span class="lz-d">Vào sổ, có ngày hết hạn.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Hết hạn thì xem lại</span><span class="lz-d">Gia hạn có lý do mới, hoặc sửa.</span></div>
</div>

<p><strong>Giới hạn phải biết: script chỉ dò comment và annotation bên trong thư mục <code>infra/</code>.</strong> Những cách tắt luật dưới đây nó <em>không thấy</em>, và lượt chạy vẫn báo 0 vi phạm:</p>
<table><thead><tr><th>Chỗ tắt luật mà script bỏ lọt</th><th>Tắt bằng cách nào</th></tr></thead><tbody>
<tr><td><code>.trivyignore</code>, <code>.trivyignore.yaml</code>, <code>trivy.yaml</code></td><td>Liệt kê mã được bỏ qua, hoặc cấu hình Trivy</td></tr>
<tr><td><code>.checkov.yaml</code> / <code>.checkov.yml</code></td><td><code>skip-check</code></td></tr>
<tr><td><code>.kube-linter.yaml</code> / <code>.kube-linter.yml</code></td><td><code>exclude</code></td></tr>
<tr><td><code>.checkov.baseline</code></td><td>Lỗi đã ghi vào mốc không bị báo nữa</td></tr>
<tr><td><code>.github/workflows/</code></td><td><code>--skip-check</code>, <code>--soft-fail</code>, rút ngắn danh sách chặn cứng, xoá cả bước</td></tr>
</tbody></table>
<p>Vì vậy đưa các tệp đó vào <code>.github/CODEOWNERS</code>, kèm cả sổ và script, rồi bật yêu cầu "Require review from Code Owners" cho nhánh chính (chỉ có tệp thôi thì chưa chặn được merge). Thay <code>@your-org/security</code> bằng đội thật:</p>
<pre><code class="language-text"># workflow và chính tệp CODEOWNERS
/.github/            @your-org/security
# sổ ngoại lệ và script đối chiếu
/tools/              @your-org/security
# cấu hình và mốc của máy quét, ở bất kỳ thư mục nào
.trivyignore         @your-org/security
.trivyignore.yaml    @your-org/security
trivy.yaml           @your-org/security
.checkov.yaml        @your-org/security
.checkov.yml         @your-org/security
.checkov.baseline    @your-org/security
.kube-linter.yaml    @your-org/security
.kube-linter.yml     @your-org/security</code></pre>

<h3>Chạy thử 5: mã nguồn nói một đằng, plan nói một nẻo</h3>
<p>Biến Terraform có thể nhận giá trị khác lúc chạy: <code>-var-file</code>, <code>-var</code>, biến môi trường <code>TF_VAR_*</code>. Máy quét mã nguồn không được chỉ cho tệp đó thì chỉ biết giá trị mặc định (Trivy có cờ <code>--tf-vars</code> để chỉ). Demo dùng <code>terraform_data</code> (tài nguyên dựng sẵn, không chạm cloud) đóng vai security group. <code>plan-demo/main.tf</code>:</p>
<pre><code class="language-text">variable "admin_cidrs" {
  type    = list(string)
  default = ["10.0.0.0/8"]
}

# terraform_data đóng vai security group: không tạo gì trên cloud
resource "terraform_data" "admin_ssh" {
  input = {
    from_port   = 22
    to_port     = 22
    cidr_blocks = var.admin_cidrs
  }
}</code></pre>
<p><code>plan-demo/prod.tfvars</code>:</p>
<pre><code class="language-text">admin_cidrs = ["0.0.0.0/0"]</code></pre>
<pre><code class="language-javascript">// terraform THẬT sinh plan JSON; luật ở cuối là của bài này.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const src = path.resolve(import.meta.dirname, 'plan-demo');
const work = path.resolve('tmp/t53/plan');
fs.rmSync(work, { recursive: true, force: true });
fs.cpSync(src, work, { recursive: true });
const env = { ...process.env, CHECKPOINT_DISABLE: '1', TF_IN_AUTOMATION: '1', TF_DATA_DIR: &#96;&#36;{work}/.tfdata&#96; };
const tf = (...args) =&gt; execFileSync('terraform', args, { cwd: work, env, encoding: 'utf8' });

tf('init', '-no-color', '-input=false');
const source = fs.readFileSync(&#96;&#36;{work}/main.tf&#96;, 'utf8');
console.log(&#96;đọc mã nguồn : cidr_blocks = &#36;{source.match(/cidr_blocks&#92;s*=&#92;s*(.+)/)[1]} (default = &#36;{source.match(/default&#92;s*=&#92;s*(.+)/)[1]})&#96;);
for (const [title, extra] of [['plan mặc định', []], ['plan production', ['-var-file=prod.tfvars']]]) {
  tf('plan', '-no-color', '-input=false', '-out=plan.bin', ...extra);
  const plan = JSON.parse(tf('show', '-json', 'plan.bin'));
  for (const r of plan.planned_values.root_module.resources) {
    const { from_port: from, to_port: to, cidr_blocks: cidr } = r.values.input;
    const bad = from &lt;= 22 &amp;&amp; to &gt;= 22 &amp;&amp; cidr.includes('0.0.0.0/0');
    console.log(&#96;&#36;{title.padEnd(15)}: &#36;{r.address} cidr_blocks = &#36;{JSON.stringify(cidr)} -&gt; &#36;{bad ? 'CHẶN' : 'qua'}&#96;);
  }
}</code></pre>
<pre><code class="language-bash">node chay/dso-5-3-iac/05-plan.mjs</code></pre>
<div class="out">đọc mã nguồn : cidr_blocks = var.admin_cidrs (default = ["10.0.0.0/8"])
plan mặc định  : terraform_data.admin_ssh cidr_blocks = ["10.0.0.0/8"] -&gt; qua
plan production: terraform_data.admin_ssh cidr_blocks = ["0.0.0.0/0"] -&gt; CHẶN</div>
<p>Terraform và plan JSON ở đây là <strong>thật</strong> (máy soạn dùng 1.5.7, bản cũ — dùng bản mới trên máy bạn); luật chặn là đoạn mã của bài. Cùng một mã nguồn, plan mặc định qua, plan production bị chặn. Bài học: quét mã nguồn ở PR để phản hồi nhanh, và quét thêm plan của đúng môi trường trước khi apply.</p>
<pre><code class="language-bash">terraform plan -out=tfplan.binary -var-file=prod.tfvars
terraform show -json tfplan.binary &gt; tfplan.json
checkov -f tfplan.json</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Checkov) — trên máy bạn, cần thấy:</strong> Checkov đọc plan và liệt kê luật đạt/hỏng theo địa chỉ tài nguyên. Plan của <code>terraform_data</code> không có luật cloud nào áp được, hãy thử trên cấu hình thật của bạn. Plan JSON có thể chứa giá trị nhạy cảm ở dạng đọc được: không commit, không đăng làm artifact công khai. Đạt khi: bạn chỉ ra được một phát hiện và nó ứng với tài nguyên nào trong tệp <code>.tf</code>.</p></div>
<p>Chart <strong>Helm</strong> (gói YAML có chỗ điền biến) cũng vậy: tệp mẫu chưa phải thứ sẽ chạy. Dựng ra bằng <code>helm template</code> với đúng tệp values của production rồi quét kết quả, hoặc đưa tệp values cho máy quét. (Policy trên plan học tiếp ở <a href="/courses/devsecops/learn?lessonSlug=dso-9-1-opa">bài 9.1</a>; viết Terraform bài bản sẽ học kỹ ở <a href="/courses/infrastructure-as-code">khoá Infrastructure as Code</a>, trong đó có bài <a href="/courses/infrastructure-as-code/learn?lessonSlug=iac-10-3-bao-mat">10.3 — Quét bảo mật</a> đang soạn.)</p>

<h3>Đưa vào pull request</h3>
<p>Lệnh thử trên máy trước:</p>
<pre><code class="language-bash">pipx install checkov==3.4.14
checkov -d infra --framework terraform kubernetes dockerfile --compact
checkov -d infra --soft-fail --hard-fail-on CKV_AWS_20,CKV_AWS_24,CKV_AWS_53,CKV_AWS_54,CKV_AWS_55,CKV_AWS_56,CKV_K8S_16
trivy config --severity HIGH,CRITICAL --exit-code 5 infra
docker run --rm -v "$PWD/infra/k8s:/dir:ro" stackrox/kube-linter:v0.8.3 lint /dir</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Checkov, Trivy, kube-linter, và không dùng Docker) — trên máy bạn, cần thấy:</strong> chạy trong thư mục chứa <code>infra/</code> mẫu. Lệnh thứ hai thoát khác 0 vì có luật hỏng; lệnh thứ ba (<code>--soft-fail</code> kèm danh sách chặn cứng) chỉ thoát khác 0 khi một trong các mã được liệt kê hỏng, vì danh sách chặn cứng được ưu tiên. Số phát hiện của công cụ thật <em>sẽ khác</em> bản mô phỏng: chúng có nhiều luật hơn. Đạt khi: sau mỗi lệnh gõ <code>echo $?</code> và giải thích được con số.</p></div>
<p>Cách chọn mã để chặn cứng: bắt đầu bằng vài luật mà đội đồng ý là không bao giờ được qua, phần còn lại là cảnh báo. Kho đã có nợ cũ thì dùng <code>checkov --create-baseline</code> rồi <code>--baseline .checkov.baseline</code> để chỉ báo lỗi mới (ý tưởng baseline đã học ở <a href="/courses/devsecops/learn?lessonSlug=dso-1-3-canh-bao">bài 1.3</a>).</p>
<p>Workflow dưới đây chỉ chạy được khi kho có đủ các tệp sau, tất cả đều phải commit:</p>
<table><thead><tr><th>Tệp trong kho của bạn</th><th>Lấy từ đâu, vì sao cần</th></tr></thead><tbody>
<tr><td><code>.github/workflows/iac.yml</code></td><td>Workflow bên dưới</td></tr>
<tr><td><code>tools/compose-check.mjs</code></td><td>Script ở mục Compose</td></tr>
<tr><td><code>tools/exceptions-audit.mjs</code></td><td>Script ở Chạy thử 4</td></tr>
<tr><td><code>tools/exceptions.json</code></td><td>Sổ ngoại lệ. Chưa có ngoại lệ nào thì ghi <code>[]</code>; thiếu tệp là bước đối chiếu sập</td></tr>
<tr><td><code>package.json</code>, <code>package-lock.json</code> (ở gốc kho)</td><td>Phải có <code>js-yaml</code> (chạy <code>npm install js-yaml@4</code>); <code>npm ci</code> dừng nếu không có tệp lock</td></tr>
<tr><td><code>infra/</code></td><td>Thứ được quét, gồm cả <code>infra/docker-compose.yml</code></td></tr>
</tbody></table>
<p><code>iac.yml</code>:</p>
<pre><code class="language-yaml">name: iac

on:
  pull_request:

permissions: {}

jobs:
  scan:
    runs-on: ubuntu-24.04
    timeout-minutes: 15
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - name: Checkov
        run: pipx run --spec checkov==3.4.14 checkov -d infra --framework terraform kubernetes dockerfile --compact --quiet --soft-fail --hard-fail-on CKV_AWS_20,CKV_AWS_24,CKV_AWS_53,CKV_AWS_54,CKV_AWS_55,CKV_AWS_56,CKV_K8S_16
      - name: Trivy config
        if: &#36;{{ !cancelled() }}
        uses: aquasecurity/trivy-action@ed142fd0673e97e23eac54620cfb913e5ce36c25 # v0.36.0
        with:
          version: v0.70.0
          scan-type: config
          scan-ref: infra
          severity: HIGH,CRITICAL
          exit-code: '5'
      - name: kube-linter
        if: &#36;{{ !cancelled() }}
        run: docker run --rm -v "$PWD/infra/k8s:/dir:ro" stackrox/kube-linter:v0.8.3 lint /dir
      - name: Compose rules and exception register
        if: &#36;{{ !cancelled() }}
        run: |
          npm ci --ignore-scripts # package.json ở gốc kho có js-yaml
          node tools/compose-check.mjs infra/docker-compose.yml
          node tools/exceptions-audit.mjs infra tools/exceptions.json "$(date -u +%F)"</code></pre>
<p><code>if: &#36;{{ !cancelled() }}</code> để một công cụ đỏ không làm các cổng sau bị bỏ qua. Job không cầm khoá cloud vì chỉ quét mã nguồn. Action ghim theo SHA (mã commit đầy đủ); ảnh kube-linter ghim theo tag — chặt hơn nữa thì ghim digest (<a href="/courses/devsecops/learn?lessonSlug=dso-8-2-ghim-action">bài 8.2</a>).</p>
<p><strong>Về cổng hẹp:</strong> chỉ bước Checkov được thu hẹp (<code>--soft-fail</code> kèm <code>--hard-fail-on</code>): luật ngoài danh sách vẫn in ra nhưng không làm đỏ. Bước Trivy chặn mọi phát hiện HIGH/CRITICAL, bước kube-linter chặn mọi luật bật mặc định.</p>
<p><strong>Vì sao có cả ba máy quét, trong khi Chạy thử 3 khuyên đừng chồng việc?</strong> Tệp này <em>minh hoạ cách gọi cả ba</em> để bạn chọn, không phải cấu hình nên chép nguyên. Ở đây Terraform và Dockerfile bị Checkov lẫn Trivy đọc, YAML Kubernetes bị cả ba đọc; muốn miễn <code>privileged</code> thì phải ghi cho từng công cụ. Dự án thật: chọn <strong>một công cụ chính cho mỗi loại tệp</strong>, rồi xoá bước thừa hoặc bớt loại tệp nó quét. Một cách chia:</p>
<table><thead><tr><th>Loại tệp</th><th>Công cụ chính (ví dụ)</th><th>Ngoại lệ ghi ở</th></tr></thead><tbody>
<tr><td>Terraform, Dockerfile</td><td>Checkov</td><td>Comment <code>checkov:skip</code></td></tr>
<tr><td>YAML Kubernetes</td><td>kube-linter (khi đó bỏ <code>kubernetes</code> khỏi <code>--framework</code>, đưa <code>CKV_K8S_16</code> ra khỏi danh sách)</td><td>Annotation <code>ignore-check.kube-linter.io</code></td></tr>
<tr><td>Compose</td><td><code>compose-check.mjs</code></td><td>Danh sách <code>allowed</code></td></tr>
</tbody></table>

<h3>Soát cú pháp bằng công cụ thật</h3>
<p><strong>Bước tuỳ chọn.</strong> Ngoài Node và <code>terraform</code>, nó cần thêm ba thứ: <a href="https://github.com/rhysd/actionlint">actionlint</a> và <a href="https://shellcheck.net/">shellcheck</a> đã cài trong <code>PATH</code>, và một bản <code>iac.yml</code> ở trên lưu tại <code>chay/dso-5-3-iac/iac.yml</code>. Thiếu <code>iac.yml</code> thì script dừng giữa chừng; thiếu công cụ thì dòng tương ứng in <code>exit null</code>, nghĩa là <em>chưa kiểm</em>.</p>
<pre><code class="language-javascript">// Soát cú pháp tệp cấu hình bằng công cụ thật
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import yaml from 'js-yaml';

const here = 'chay/dso-5-3-iac';
const run = (label, cmd, args) =&gt; console.log(&#96;&#36;{label}: exit &#36;{spawnSync(cmd, args, { stdio: 'inherit' }).status}&#96;);
for (const dir of ['infra/terraform', 'plan-demo']) run(&#96;terraform fmt -check &#36;{dir}&#96;, 'terraform', ['fmt', '-check', &#96;&#36;{here}/&#36;{dir}&#96;]);
for (const file of ['infra/k8s/deployment.yaml', 'infra/docker-compose.yml', 'iac.yml']) {
  const doc = yaml.load(fs.readFileSync(&#96;&#36;{here}/&#36;{file}&#96;, 'utf8'));
  console.log(&#96;js-yaml &#36;{file}: &#36;{Object.keys(doc).join(', ')}&#96;);
}
run('actionlint iac.yml', 'actionlint', [&#96;&#36;{here}/iac.yml&#96;]);
const sh = fs.readdirSync(here).filter((f) =&gt; f.endsWith('.sh')).map((f) =&gt; &#96;&#36;{here}/&#36;{f}&#96;);
run('shellcheck *.sh', 'shellcheck', sh);
console.log('--- compose-check.mjs trên tệp mẫu');
const r = spawnSync('node', [&#96;&#36;{here}/compose-check.mjs&#96;, &#96;&#36;{here}/infra/docker-compose.yml&#96;], { encoding: 'utf8' });
process.stdout.write(r.stdout);
console.log(&#96;exit &#36;{r.status}&#96;);</code></pre>
<pre><code class="language-bash">node chay/dso-5-3-iac/06-check.mjs</code></pre>
<div class="out">terraform fmt -check infra/terraform: exit 0
terraform fmt -check plan-demo: exit 0
js-yaml infra/k8s/deployment.yaml: apiVersion, kind, metadata, spec
js-yaml infra/docker-compose.yml: services
js-yaml iac.yml: name, on, permissions, jobs
actionlint iac.yml: exit 0
shellcheck *.sh: exit 0
--- compose-check.mjs trên tệp mẫu
db: cổng công bố không buộc 127.0.0.1: "5432:5432"
agent: privileged
agent: mount docker.sock
3 vi phạm
exit 5</div>
<p><code>terraform fmt -check</code> chỉ kiểm định dạng và đọc được cú pháp, không kiểm tên thuộc tính của AWS. <code>actionlint</code> chỉ chứng minh workflow đúng cú pháp.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có runner GitHub) — trên máy bạn, cần thấy:</strong> trước hết đưa lên nhánh chính bản <code>infra/</code> <em>đã vá</em> (<code>tmp/t53/fixed</code> sau <code>02-fix.sh</code>), vì bản mẫu gốc còn hỏng nhiều mã trong danh sách chặn cứng. Rồi mở PR đổi địa chỉ SSH thành <code>0.0.0.0/0</code>: các bước quét đều chạy dù bước trước đỏ. <strong>Đạt khi:</strong> bước <em>Checkov</em> đỏ và log nêu <code>CKV_AWS_24</code>; sửa lại địa chỉ thì bước <em>Checkov</em> xanh.</p><p>Đừng đòi cả job xanh ngay: Trivy và kube-linter đang chạy bộ luật mặc định, nên có thể vẫn đỏ trên bản đã vá (ví dụ <code>no-read-only-root-fs</code> của kube-linter). Muốn job xanh, hãy thu hẹp hai cổng đó hoặc vá hết phát hiện của chúng (hoặc bỏ bước trùng việc). Chỉ sau khi job xanh trên nhánh chính mới đặt nó làm check bắt buộc.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Tuần đầu OJT, việc hay gặp: "PR Terraform đỏ ở Checkov, xem giúp". Thứ tự: đọc mã luật → mở tài liệu của luật → xác định tài nguyên → sửa → chỉ khi không sửa được mới xin ngoại lệ. Đừng tự thêm dòng skip.</li>
<li><strong>Security champion</strong> (lập trình viên làm đầu mối bảo mật) thường duyệt sổ ngoại lệ và rà các mục sắp hết hạn.</li>
<li>Cổng hẹp lúc đầu, nới dần; hạn sửa theo mức độ (SLA vá) do công ty hoặc khách quy định.</li>
<li>Khách outsourcing có thể đưa sẵn checklist bảo mật (ví dụ cấm bucket công khai): biến từng dòng thành luật, giữ báo cáo quét theo bản phát hành làm bằng chứng khi họ đánh giá.</li>
<li>Khách dùng GitLab CI, Jenkins hay Azure Pipelines thì lệnh giữ nguyên, chỉ vỏ pipeline khác (<a href="/courses/devsecops/learn?lessonSlug=dso-8-8-jenkins-gitlab-azure">bài 8.8</a>).</li>
<li>Đừng đặt bộ lọc <code>paths</code> cho workflow là check bắt buộc: workflow bị bỏ qua thì check đứng ở trạng thái chờ và PR không merge được.</li>
</ul>

<h3>cuongthai.com hôm nay, và khi nào chưa cần</h3>
<p>cuongthai.com chạy Cloudflare → nginx → Docker Compose trên một VPS, deploy bằng script. Phần "hạ tầng là tệp" của nó là Dockerfile, tệp Compose và cấu hình đi cùng mã. Cấu hình Cloudflare hay R2 nếu được bấm tay trên bảng điều khiển thì <strong>không máy quét IaC nào thấy</strong>: muốn quét được, trước hết phải viết chúng thành mã. Việc đáng làm ngay và rẻ: chạy <code>compose-check.mjs</code> (sửa danh sách <code>allowed</code> theo đúng tên service và cổng công khai của tệp Compose trước) và <code>trivy config</code> trên Dockerfile trong script deploy hoặc cạnh bước lint của GitHub Actions.</p>
<p><strong>Khi nào chưa cần:</strong> một người, một VPS, không Terraform, không Kubernetes thì Checkov đầy đủ, kube-linter và sổ ngoại lệ là thừa. Nâng lên khi có Terraform quản lý tài nguyên thật, có cụm Kubernetes, nhiều người mở PR, hoặc khách đòi bằng chứng.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1 (intern/fresher). "IaC scanning là gì, bắt được lỗi nào?"</strong> Trả lời mẫu: đọc tệp hạ tầng để tìm cấu hình nguy hiểm trước khi tạo, như bucket công khai, SSH mở cho <code>0.0.0.0/0</code>, pod privileged. <em>Hỏi tiếp:</em> "Vì sao không đợi tạo xong rồi kiểm?" — lúc đó cửa đã mở, và sửa phải đụng hạ tầng đang chạy. <em>Lỗi hay gặp:</em> nói nó quét lỗ hổng thư viện (đó là SCA).</p>
<p><strong>2 (fresher). "Checkov báo lỗi nhưng đó là cố ý. Làm gì?"</strong> Ngoại lệ hẹp tại tài nguyên, có lý do, người khác duyệt, có hạn. <em>Hỏi tiếp:</em> "Vì sao không <code>--skip-check</code> trong pipeline?" — nó tắt cho mọi tài nguyên, kể cả cái tạo sau này. <em>Lỗi hay gặp:</em> "đặt <code>--soft-fail</code> cho qua".</p>
<p><strong>3 (1–2 năm). "Quét mã nguồn khác quét plan thế nào?"</strong> Nguồn: nhanh, không cần quyền, chỉ đúng dòng; plan: thấy giá trị thật của môi trường nhưng cần chạy plan và phải giữ tệp plan cẩn thận. <em>Hỏi tiếp:</em> "Quét plan rồi còn gì lọt?" — thay đổi bấm tay sau đó (drift), và giá trị chỉ biết sau khi apply. <em>Lỗi hay gặp:</em> coi plan sạch là hạ tầng sạch.</p>
<p><strong>4 (3 năm trở lên). "Đưa quét IaC vào một kho có hàng trăm lỗi cũ."</strong> Baseline để không chặn nợ cũ, chặn cứng ít luật nghiêm trọng cho thay đổi mới, giao người sở hữu cho nợ cũ, đo số ngoại lệ và số mục quá hạn. <em>Hỏi tiếp:</em> "Làm sao biết cổng còn sống?" — định kỳ cho một mẫu cố ý sai đi qua và đòi nó đỏ. <em>Lỗi hay gặp:</em> bật mọi luật và chặn hết từ ngày đầu.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>./chay/dso-5-3-iac/01-scan.sh</code>. Trước khi chạy, tự đọc bốn tệp và viết ra những lỗi bạn đoán được; so với báo cáo.</li>
<li>Chạy <code>03-suppress.sh</code>. Thêm vào <code>exceptions.json</code> một mục cho <code>privileged-container</code> (<code>tool</code>: <code>kube-linter</code>, <code>file</code>: <code>k8s/deployment.yaml</code>, <code>owner</code> khác <code>approver</code>, <code>expires</code>: <code>2026-12-20</code>), rồi chạy <code>04-audit.sh</code>.</li>
<li>Đổi <code>plan-demo/prod.tfvars</code> thành <code>["203.0.113.10/32"]</code>, chạy <code>node chay/dso-5-3-iac/05-plan.mjs</code>. Xong đổi lại.</li>
<li>Chạy <code>02-fix.sh</code>. Trong <code>tmp/t53/fixed/docker-compose.yml</code>, thêm dòng <code>- "6379:6379"</code> dưới <code>ports</code> của <code>db</code>, rồi chạy <code>node chay/dso-5-3-iac/compose-check.mjs tmp/t53/fixed/docker-compose.yml</code>.</li>
</ol><p><strong>Đạt khi:</strong> bước 1 ra <code>15 lỗi</code>; bước 2 lượt ngày 09/12 in <code>exit 0</code> còn lượt 02/01/2027 chặn 2 mục; bước 3 cả hai dòng plan đều <code>qua</code>; bước 4 in <code>1 vi phạm</code> có nhắc <code>6379</code>.</p></div>
<p>Mốc dự án chương này (quét ảnh, IaC, Dockerfile cho đề tài của bạn) nằm ở <a href="/courses/devsecops/learn?lessonSlug=dso-5-5-lab">lab chương 5</a>. Bài kế tiếp, <a href="/courses/devsecops/learn?lessonSlug=dso-5-4-dockerfile">5.4</a>, đi sâu vào lint Dockerfile bằng Hadolint.</p>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">IaC (hạ tầng viết thành tệp)</span><span class="v">Máy chủ, mạng, quyền được khai trong tệp có lịch sử Git.</span></div>
<div class="kv"><span class="k">Misconfiguration (cấu hình sai)</span><span class="v">Đúng cú pháp nhưng mở đường cho kẻ xấu.</span></div>
<div class="kv"><span class="k">Plan (bản kế hoạch)</span><span class="v">Danh sách thay đổi Terraform sẽ làm, với giá trị đã tính.</span></div>
<div class="kv"><span class="k">Drift (lệch cấu hình)</span><span class="v">Thứ đang chạy khác với tệp.</span></div>
<div class="kv"><span class="k">Privileged (đặc quyền)</span><span class="v">Container được gỡ gần hết rào cách ly với máy chủ.</span></div>
<div class="kv"><span class="k">Annotation (nhãn ghi chú)</span><span class="v">Cặp khoá–giá trị trong metadata mà công cụ đọc được.</span></div>
<div class="kv"><span class="k">Suppression (miễn luật)</span><span class="v">Bảo máy quét bỏ qua một phát hiện, nên có lý do và hạn.</span></div>
<div class="kv"><span class="k">Baseline (mốc nợ cũ)</span><span class="v">Ghi lại lỗi đang có để chỉ báo lỗi mới.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Máy quét IaC đọc bản vẽ: bắt bucket công khai, SSH mở toang, pod privileged trước khi chúng tồn tại.</li>
<li>Checkov và Trivy phủ nhiều loại tệp, kube-linter chuyên Kubernetes, tfsec đã nhập vào Trivy.</li>
<li>Tệp Compose không nằm trong các loại được hai công cụ lớn nêu: cần luật của bạn.</li>
<li>Không đọc được tệp nào không phải là sạch.</li>
<li>Ngoại lệ phải hẹp, nhìn thấy được, có người khác duyệt và có hạn.</li>
<li>Quét mã nguồn để phản hồi sớm, quét plan để thấy giá trị thật; cả hai đều không thấy drift.</li>
</ul>
<a class="link-card" href="https://www.checkov.io/2.Basics/Suppressing%20and%20Skipping%20Policies.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Checkov — Suppressing and Skipping Policies</span><span class="lc-sub">Cú pháp skip cho Terraform, Dockerfile và annotation Kubernetes.</span></span>
</a>
<a class="link-card" href="https://trivy.dev/docs/latest/guide/configuration/filtering/" target="_blank" rel="noopener">
  <span class="lc-ico">🧹</span>
  <span class="lc-body"><span class="lc-title">Trivy — Filtering</span><span class="lc-sub">.trivyignore, .trivyignore.yaml, ngày hết hạn và phạm vi theo đường dẫn.</span></span>
</a>
<a class="link-card" href="https://github.com/aquasecurity/tfsec" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">aquasecurity/tfsec</span><span class="lc-sub">Thông báo chuyển sang Trivy và cú pháp tfsec:ignore bạn sẽ gặp ở dự án cũ.</span></span>
</a>
<a class="link-card" href="https://github.com/stackrox/kube-linter" target="_blank" rel="noopener">
  <span class="lc-ico">☸️</span>
  <span class="lc-body"><span class="lc-title">stackrox/kube-linter</span><span class="lc-sub">Cài đặt, danh sách luật và cách cấu hình .kube-linter.yaml.</span></span>
</a>
<a class="link-card" href="https://docs.docker.com/engine/network/packet-filtering-firewalls/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Docker — Packet filtering and firewalls</span><span class="lc-sub">Vì sao cổng đã công bố đi vòng qua ufw.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/security/pod-security-standards/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Pod Security Standards</span><span class="lc-sub">Ba mức Privileged, Baseline, Restricted và thứ mỗi mức cấm.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.4 — Dockerfile linting with Hadolint|||5.4 — Kiểm lỗi Dockerfile với Hadolint",
      slug: "dso-5-4-dockerfile",
      type: "LESSON",
      isFreePreview: true,
      description: "Dùng Hadolint (và ShellCheck bên trong) bắt ảnh nền không ghim, ADD thay COPY, USER root, đường ống che lỗi, rồi chặn trong pull request và biết rõ công cụ này không thấy gì.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.4 · Containers and IaC in the pipeline</span>
<h2>A Dockerfile can run and still be wrong — Hadolint reads it before anyone builds the image</h2>
<p class="lead">Hadolint is a machine that reads a Dockerfile and flags habits that cause harm: unpinned base images, <code>ADD</code> instead of <code>COPY</code>, fragile shell commands. This lesson teaches you to read the <code>DL…</code>/<code>SC…</code> rule codes, to see why <code>USER</code>, pinning and <code>ADD</code> matter, to block them in a pull request — and to know exactly what Hadolint does <strong>not</strong> see.</p>

<h3>What you already have, and what this lesson adds</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/docker/learn?lessonSlug=dk-4-2-cac-chi-thi">Docker 4.2 — Every instruction, and what it really does</a>, <a href="/courses/docker/learn?lessonSlug=dk-6-4-chay-an-toan">6.4 — Running a container safely</a> and <a href="/courses/docker/learn?lessonSlug=dk-6-2-chon-anh-nen">6.2 — Choosing a base image, and the musl trap</a>: you already know how to write a Dockerfile, run a container safely and pick a base image. This lesson does not re-teach writing; it adds a <em>machine</em> that reads the Dockerfile every time someone edits it, so those good habits do not depend on anyone's memory.</p></div>
<p>In <a href="/courses/devsecops/learn?lessonSlug=dso-5-2-trivy-ci">lesson 5.2</a> Trivy scanned the <em>built image</em> for vulnerabilities; in <a href="/courses/devsecops/learn?lessonSlug=dso-5-3-iac">lesson 5.3</a> the IaC scanners (infrastructure written as code) read Dockerfiles and Compose files with one shared rule set. This lesson slows down on <strong>one</strong> tool made only for Dockerfiles, because it has two things a shared rule set rarely has: rules about <em>how the image is built</em> (apt, npm, pipes), and <strong>ShellCheck</strong> running quietly on every <code>RUN</code> line.</p>

<h3>What Hadolint is, in everyday words</h3>
<p>A <strong>linter</strong> (a static checker — it reads code <em>without running</em> it) is like someone reading a recipe before entering the kitchen: they see "add salt to taste" with no amount, or "use the knife" with no "wash it first" — they leave notes, they do not cook it. <strong>Hadolint</strong> is a linter made for Dockerfiles. It reads the file itself, and for each <code>RUN</code> line it hands the shell command to <strong>ShellCheck</strong> (the linter for shell scripts) to catch shell mistakes too.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Read the Dockerfile</span><span class="lz-d">Split into instructions: <code>FROM</code>, <code>RUN</code>, <code>COPY</code>, <code>USER</code>…</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Apply DL rules</span><span class="lz-d">Each rule has a <code>DLxxxx</code> code and a level: error, warning, info, style.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">ShellCheck for RUN</span><span class="lz-d">The command inside <code>RUN</code> is checked like a shell script; its rules carry <code>SCxxxx</code> codes.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Compare to the threshold</span><span class="lz-d"><code>--failure-threshold</code>: a finding at or above that level makes the exit code non-zero.</span></div>
</div>
<p>The key point: Hadolint reads only <em>text</em>. It does not build the image, run a container or download packages. It is fast (seconds), runs on any machine, and therefore has <strong>limits</strong> — the end of this lesson shows them.</p>

<h3>Install and run it the first time</h3>
<p>The official Hadolint README shows how to run it with Docker, feeding the Dockerfile through standard input (stdin):</p>
<pre><code class="language-bash">docker run --rm -i ghcr.io/hadolint/hadolint &lt; Dockerfile
# or install the native binary and run:
hadolint Dockerfile</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Hadolint and does not use Docker) — on your machine you should see:</strong> each finding is one line with the file name, line number, rule code (<code>DL3006</code>…), level and an explanation; the command exits non-zero if any finding is at or above the threshold (the default threshold is <code>info</code>, per the README). <strong>Done when:</strong> running it on the Dockerfile in the next section prints the same codes as the table below (compare code by code).</p></div>
<div class="callout ok"><p><strong>Every Hadolint output in this lesson is a SIMULATION.</strong> The authoring machine has no Hadolint, so I wrote a short Node program (~100 lines) that keeps <strong>12 rules</strong> with codes and levels taken from the rule table in the Hadolint README, reads simple Dockerfile syntax, and calls the <strong>real ShellCheck 0.11.0</strong> for each <code>RUN</code> line. It skips more than half of the other rules, does not read <code>.hadolint.yaml</code> (threshold and ignores come only from command-line flags), and <strong>its explanation text may differ by a few words</strong> from the real tool. The first line of every output says "MÔ PHỎNG" (simulation). <strong>What to trust and what not to:</strong> the rule codes (<code>DL3006</code>, <code>SC2086</code>…) and levels (error/warning/info) come from the rule table in the README, checked on 09/12/2026 — trustworthy. The message text after each code was written by the simulation, not printed by the real Hadolint — do not copy it into documentation. For <code>DL3059</code> and <code>DL3003</code> in particular: the code and level are in the README table, but the simulation's <em>detection condition</em> is simplified (for example it flags every pair of consecutive <code>RUN</code> lines); which lines the real tool flags may differ. Run the real Hadolint and compare the codes — that is the last practice step. The releases page on 09/12/2026 listed v2.16.1 as the latest; check that page again when you do this.</p></div>

<h3>Hands-on 1: a Dockerfile full of bad habits</h3>
<p>A Node service Dockerfile (written badly on purpose). Each line carries a mistake you will meet in real life:</p>
<pre><code class="language-text">FROM node
RUN apt-get update &amp;&amp; apt-get install -y curl git
ADD . /app
RUN cd /app &amp;&amp; npm install express
RUN curl -fsSL https://example.invalid/setup.sh | sh
RUN rm -rf $TARGET_DIR/*
USER root
CMD node server.js</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
# Lint the faulty Dockerfile, then look at the exit code
cd "$(dirname "$0")" || exit 1
node hadolint-sim.mjs bad/Dockerfile
echo "exit $?"</code></pre>
<div class="out">MÔ PHỎNG (không phải hadolint thật) — mã luật theo README hadolint; phần SC là shellcheck 0.11.0 thật
bad/Dockerfile:1 DL3006 warning: Always tag the version of an image explicitly
bad/Dockerfile:2 DL3008 warning: Pin versions in apt-get install. Instead of &#96;apt-get install &lt;package&gt;&#96; use &#96;apt-get install &lt;package&gt;=&lt;version&gt;&#96;
bad/Dockerfile:2 DL3015 info: Avoid additional packages by specifying &#96;--no-install-recommends&#96;
bad/Dockerfile:2 DL3009 info: Delete the apt-get lists after installing something
bad/Dockerfile:3 DL3020 error: Use COPY instead of ADD for files and folders
bad/Dockerfile:4 DL3003 warning: Use WORKDIR to switch to a directory
bad/Dockerfile:4 DL3016 warning: Pin versions in npm. Instead of &#96;npm install &lt;package&gt;&#96; use &#96;npm install &lt;package&gt;@&lt;version&gt;&#96;
bad/Dockerfile:5 DL3059 info: Multiple consecutive &#96;RUN&#96; instructions. Consider consolidation.
bad/Dockerfile:5 DL4006 warning: Set the SHELL option -o pipefail before RUN with a pipe in it
bad/Dockerfile:6 DL3059 info: Multiple consecutive &#96;RUN&#96; instructions. Consider consolidation.
bad/Dockerfile:6 SC2115 warning: Use "&#36;{var:?}" to ensure this never expands to /* .
bad/Dockerfile:6 SC2086 info: Double quote to prevent globbing and word splitting.
bad/Dockerfile:7 DL3002 warning: Last USER should not be root
bad/Dockerfile:8 DL3025 warning: Use arguments JSON notation for CMD and ENTRYPOINT arguments
exit 1</div>
<p>Read the output like lab results. Each line: <code>file:line CODE level: explanation</code>.</p>
<table><thead><tr><th>Line</th><th>Code</th><th>The mistake in plain words</th></tr></thead><tbody>
<tr><td>1</td><td>DL3006</td><td><code>FROM node</code> has no tag — one version today, another next week</td></tr>
<tr><td>2</td><td>DL3008, DL3015, DL3009</td><td>apt packages not pinned, extra "recommended" packages pulled in, package lists left in the image</td></tr>
<tr><td>3</td><td>DL3020</td><td><code>ADD</code> used for a job that only needs <code>COPY</code> (level <strong>error</strong>)</td></tr>
<tr><td>4</td><td>DL3003, DL3016</td><td><code>cd</code> inside <code>RUN</code> instead of <code>WORKDIR</code>; <code>npm install express</code> not pinned</td></tr>
<tr><td>5</td><td>DL4006, DL3059</td><td>the pipe <code>curl … | sh</code> can hide a failure; two <code>RUN</code> in a row</td></tr>
<tr><td>6</td><td>SC2115, SC2086</td><td>ShellCheck: <code>rm -rf $TARGET_DIR/*</code> is dangerous if the variable is empty</td></tr>
<tr><td>7</td><td>DL3002</td><td>the last <code>USER</code> is <code>root</code></td></tr>
<tr><td>8</td><td>DL3025</td><td><code>CMD node server.js</code> is shell form, not a JSON array</td></tr>
</tbody></table>
<p>Four levels: <strong>error</strong> (almost certainly wrong), <strong>warning</strong> (usually a real risk), <strong>info</strong> (should do) and <strong>style</strong>. The level decides which rules may <em>block</em> — see "Failure threshold" below.</p>

<h3>USER: who runs the process inside the container</h3>
<p>By default the process in a container runs as <code>root</code> <em>inside</em> the container. That is not the host's root, but if an attacker escapes the container or can write to a folder mounted from the host (a bind mount), root inside makes everything easier. Picture giving every employee the master key to the building "for convenience". The official <code>node</code> image already creates a <code>node</code> user; your job is to add <code>USER node</code>.</p>
<p>Three tiny Dockerfiles, identical except for the <code>USER</code> line:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Three Dockerfiles: no USER, USER root, USER node
cd "$(dirname "$0")" || exit 1
for d in user-none user-root user-node; do
  echo "== $d"
  node hadolint-sim.mjs "$d/Dockerfile" | tail -n +2
  echo "exit &#36;{PIPESTATUS[0]}"
done</code></pre>
<div class="out">== user-none
exit 0
== user-root
user-root/Dockerfile:4 DL3002 warning: Last USER should not be root
exit 1
== user-node
exit 0</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "Hadolint is green" does not mean there is a USER.</strong> The README describes DL3002 as "Last user should not be root" — it speaks only about the <em>last</em> <code>USER</code> <em>being root</em>. The simulation does exactly what that sentence says: a Dockerfile with <strong>no USER line at all</strong> (user-none) comes out clean. I could not find documentation saying how the real Hadolint treats "no USER", so test it on the real tool. The "no USER" case is the job of the configuration scanners in <a href="/courses/devsecops/learn?lessonSlug=dso-5-3-iac">lesson 5.3</a> (Checkov has its own rule, <code>CKV_DOCKER_3</code>). Lesson: the two tools overlap only partly, and each has its own blind spot — never treat one green tool as enough.</p></div>
<p>A detail for later, when you learn <a href="/courses/kubernetes">Kubernetes</a> (a course in progress): if you force <code>runAsNonRoot</code>, Kubernetes needs to know the user as a <em>number</em>; <code>USER node</code> is a name so it may be rejected, which is why people often write <code>USER 1000</code>. Check it when you get there.</p>

<h3>Pinning versions: from "floating" to "fixed"</h3>
<p>To "pin" is to write down <em>exactly which one</em> you want. Not pinning is like ordering "a bag of rice" without saying which kind: fragrant rice today, another kind next week, and when dinner goes wrong you cannot tell which bag changed. A base image has four steps:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">FROM node</span><span class="lz-v">No tag. Hadolint reports DL3006 (level <strong>warning</strong>). In effect it is <code>:latest</code> — the maintainer's "newest" version, which changes without notice.</span></div>
<div class="lz-layer"><span class="lz-k">FROM node:latest</span><span class="lz-v">A tag, but the tag is <code>latest</code>. DL3007 (level <strong>warning</strong>, per the README table): <code>latest</code> changes every time the image updates, so pin to a release tag. In this lesson only <code>DL3020</code> is level <strong>error</strong>.</span></div>
<div class="lz-layer"><span class="lz-k">FROM node:22-bookworm-slim</span><span class="lz-v">A specific tag: the Node 22 line on the slim Debian bookworm. Enough to pass Hadolint. But a tag still <em>moves</em>: the maintainer pushes a new patch under the same tag.</span></div>
<div class="lz-layer"><span class="lz-k">FROM node:22-bookworm-slim@sha256:&lt;digest&gt;</span><span class="lz-v">Add the digest (the content fingerprint of the image): always exactly one image. In return you get <em>no</em> patches unless someone bumps the digest — you need a bot such as Dependabot (it has a <code>docker</code> ecosystem) to open bump PRs.</span></div>
</div>
<p>There is no "right" step for every project. A small project like cuongthai.com: a specific tag plus periodic image scans (lesson 5.2) is reasonable. A project for a customer who demands traceability: digest plus a bump bot. Hadolint only enforces the third step; the fourth is a team policy.</p>
<p>For apt/npm packages, rules DL3008 and DL3016 demand pinned version numbers. There is a real debate here: Debian version numbers change constantly as security patches ship, so a hard pin makes builds <em>break</em> after a few weeks when the old version leaves the mirror. Many teams pin npm through <code>package-lock.json</code> (<code>npm ci</code>, as in lesson 5.2) and <em>switch off DL3008 with a reason</em> for apt, compensating with image scanning. That is why the "exception with a reason" section below matters.</p>

<h3>ADD or COPY</h3>
<p>Both put files into the image. <code>COPY</code> does exactly one thing: copy files from the build folder. <code>ADD</code> does two more "hidden" things: it downloads from a URL, and it auto-extracts a local archive (per the Dockerfile reference). Hadolint DL3020 (level <strong>error</strong>) says: use <code>COPY</code> for files and folders.</p>
<table><thead><tr><th>Job</th><th>Use</th><th>Why</th></tr></thead><tbody>
<tr><td>Copy source code, config</td><td><code>COPY</code></td><td>no hidden behaviour to surprise you</td></tr>
<tr><td>Fetch a file from the internet</td><td><code>RUN curl … &amp;&amp; verify the hash</code> (or <code>ADD</code> with its checksum option, per the Dockerfile reference)</td><td>download, then <em>verify</em> — do not trust blindly</td></tr>
<tr><td>Extract a tar you already have</td><td><code>ADD</code> (the simulation does not punish archives; check on the real Hadolint)</td><td>this is what <code>ADD</code> exists for</td></tr>
</tbody></table>
<div class="callout danger"><p><strong>The attacker's corner — a script downloaded from the internet is a supply chain.</strong> In 2021, <a href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">Codecov</a> announced that its Bash Uploader script had been modified to send CI environment variables (containing secrets) elsewhere; customers had to rotate all CI secrets. A Dockerfile with <code>curl … | sh</code> or an unchecked <code>ADD https://…</code> has the same shape: you run something others can change behind your back. Defence: pin the version, verify a checksum, or download in a separate step first.</p></div>
<p><code>COPY . .</code> is another trap that Hadolint does <strong>not</strong> flag (it only knows the source is "everything"). If the build folder holds a <code>.env</code>, that file goes into an image layer. See it with your own eyes in "What Hadolint does not see" below.</p>

<h3>ShellCheck runs quietly on every RUN line</h3>
<p>A <code>RUN</code> line is really a piece of shell script, so every shell quirk is present. The classic one: the <strong>pipe that hides failure</strong>. In <code>curl … | sh</code>, if <code>curl</code> fails but <code>sh</code> still "succeeds", the whole line reports success — the build stays green though nothing was downloaded. Hadolint DL4006 catches this. Watch it with real bash (no Docker needed):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# A pipe hides the failure: REAL bash, no Docker needed
echo "--- mặc định"
bash -c 'cat khong-co-tep.txt 2&gt;/dev/null | wc -c &gt;/dev/null; echo "mã thoát cả dòng: $?"'
echo "--- bash -o pipefail"
bash -o pipefail -c 'cat khong-co-tep.txt 2&gt;/dev/null | wc -c &gt;/dev/null; echo "mã thoát cả dòng: $?"'</code></pre>
<div class="out">--- mặc định
mã thoát cả dòng: 0
--- bash -o pipefail
mã thoát cả dòng: 1</div>
<p>By default the pipe returns <code>0</code> even though <code>cat</code> failed (the file does not exist). With <code>-o pipefail</code> the code is <code>1</code>. In a Dockerfile the fix is one <code>SHELL</code> line selecting bash with <code>pipefail</code> (present in the fixed version below), because the default <code>/bin/sh</code> may not support this option.</p>
<p>And ShellCheck finds mistakes in the command itself. This is the real ShellCheck on the exact content of line 6:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# real ShellCheck on the exact command of one RUN line
cd "$(dirname "$0")" || exit 1
echo 'rm -rf $TARGET_DIR/*' &gt; /tmp/run-line.sh
shellcheck -s sh -f gcc /tmp/run-line.sh
echo "exit $?"</code></pre>
<div class="out">/tmp/run-line.sh:1:8: warning: Use "&#36;{var:?}" to ensure this never expands to /* . [SC2115]
/tmp/run-line.sh:1:8: note: Double quote to prevent globbing and word splitting. [SC2086]
exit 1</div>
<p><code>SC2115</code> is the scary one: if <code>TARGET_DIR</code> is empty, <code>$TARGET_DIR/*</code> becomes <code>/*</code> and the command wipes the image's whole file system. Fix: double-quote it, or use <code>"&#36;{TARGET_DIR:?}"/*</code> to stop immediately when the variable is empty.</p>

<h3>Hands-on 2: fix it, and an exception with a reason</h3>
<p>The fixed version of the Dockerfile above. Note the <code>apt-get</code> part: I do not pin the package version (I will not invent a number), so there is one <strong>exception</strong> written in the file, with a reason line right above it:</p>
<pre><code class="language-text">FROM node:22-bookworm-slim
WORKDIR /app
SHELL ["/bin/bash", "-o", "pipefail", "-c"]
# reason: Debian patch versions change constantly; the base image is rescanned nightly (lesson 5.2)
# hadolint ignore=DL3008
RUN apt-get update &#92;
    &amp;&amp; apt-get install -y --no-install-recommends tini &#92;
    &amp;&amp; rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY --chown=node:node . .
ENV NODE_ENV=production
USER node
ENTRYPOINT ["tini", "--"]
CMD ["node", "server.js"]</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
# Fixed version: clean, and the DL3008 exception is in the file, with a reason
cd "$(dirname "$0")" || exit 1
node hadolint-sim.mjs fixed/Dockerfile
echo "exit $?"
echo "--- bỏ dòng pragma thì DL3008 báo gì"
grep -v 'hadolint ignore' fixed/Dockerfile &gt; /tmp/no-pragma.Dockerfile
node hadolint-sim.mjs /tmp/no-pragma.Dockerfile | tail -n +2</code></pre>
<div class="out">MÔ PHỎNG (không phải hadolint thật) — mã luật theo README hadolint; phần SC là shellcheck 0.11.0 thật
exit 0
--- bỏ dòng pragma thì DL3008 báo gì
/tmp/no-pragma.Dockerfile:5 DL3008 warning: Pin versions in apt-get install. Instead of &#96;apt-get install &lt;package&gt;&#96; use &#96;apt-get install &lt;package&gt;=&lt;version&gt;&#96;</div>
<p>Clean, exit 0. And the last line shows: remove the pragma and DL3008 comes back — an exception only applies to <em>the instruction right below it</em> (per the README: it applies to the next statement). The in-file syntax is <code># hadolint ignore=DL3008</code>; the README also has a <code># hadolint global ignore=…</code> form for the whole file, so use it only when truly needed.</p>
<div class="callout warn"><p><strong>The <code>--chown=node:node</code> in <code>COPY . .</code> is not decoration.</strong> <code>WORKDIR /app</code> creates <code>/app</code> as <code>root</code>, and <code>COPY</code> by default also copies files owned by <code>root</code>. Once <code>USER node</code> takes effect, the <code>node</code> process can read the files but <em>cannot write</em> into <code>/app</code>: an app that creates upload files, writes a cache or opens SQLite dies with <code>EACCES: permission denied</code> — an error that only shows up at run time, which Hadolint cannot see. The fix: <code>COPY --chown=node:node</code> for the files the user must own, and for a directory the app must <em>write</em> to, create it and change its owner before <code>USER node</code>:</p>
<pre><code class="language-text"># /app is created by WORKDIR, owned by root; node can only read it
COPY --chown=node:node . .
# a directory the app must WRITE to at run time: create and chown it before USER node
RUN mkdir -p /app/data &amp;&amp; chown node:node /app/data
USER node</code></pre>
<p>Using <code>--chown</code> right in <code>COPY</code> beats a later <code>RUN chown -R</code>, because a <code>chown -R</code> in its own layer duplicates the size of that layer. As for <code>node_modules</code>, created by <code>npm ci</code> while still root: being readable is enough to run, but any tool that writes into <code>node_modules/.cache</code> at run time will hit <code>EACCES</code> — point such tools at a separate, chowned directory.</p></div>
<p>An exception without a reason rots: a year later nobody knows why it is there. A small program enforces the convention "every pragma needs a <code># reason:</code> line directly above":</p>
<pre><code class="language-javascript">// Mỗi "# hadolint ignore=" phải có một dòng chú thích "# Every "# hadolint ignore=" needs a "# lý do:/reason:" comment line right above it.
import fs from 'node:fs';
let bad = 0;
for (const file of process.argv.slice(2)) {
  const lines = fs.readFileSync(file, 'utf8').split('&#92;n');
  lines.forEach((l, i) =&gt; {
    if (!/^&#92;s*#&#92;s*hadolint&#92;s+(global&#92;s+)?ignore=/.test(l)) return;
    const prev = lines[i - 1] ?? '';
    const ok = /^&#92;s*#&#92;s*(lý do|reason):&#92;s*&#92;S+/.test(prev);
    console.log(&#96;&#36;{file}:&#36;{i + 1} &#36;{l.trim()} -&gt; &#36;{ok ? 'có lý do' : 'THIẾU lý do'}&#96;);
    if (!ok) bad++;
  });
}
process.exit(bad ? 1 : 0);</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
# Audit exceptions: one with a reason, one without
cd "$(dirname "$0")" || exit 1
node ignore-audit.mjs fixed/Dockerfile
echo "exit $?"
printf 'FROM node:22-bookworm-slim&#92;n# hadolint ignore=DL3008&#92;nRUN apt-get install -y --no-install-recommends tini&#92;n' &gt; /tmp/no-reason.Dockerfile
node ignore-audit.mjs /tmp/no-reason.Dockerfile
echo "exit $?"</code></pre>
<div class="out">fixed/Dockerfile:5 # hadolint ignore=DL3008 -&gt; có lý do
exit 0
/tmp/no-reason.Dockerfile:2 # hadolint ignore=DL3008 -&gt; THIẾU lý do
exit 1</div>

<h3>Failure threshold: who may turn a PR red</h3>
<p>By default Hadolint exits non-zero for every finding from <code>info</code> upward (per the README) — so almost every suggestion turns CI red. That is the fastest way to make a team hate a tool (lesson <a href="/courses/devsecops/learn?lessonSlug=dso-1-3-canh-bao">1.3</a> is about noise and trust). The <code>--failure-threshold</code> flag (<code>error</code>, <code>warning</code>, <code>info</code>, <code>style</code>…) picks the level from which it blocks. Same Dockerfiles, three thresholds:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# The same Dockerfile, three failure thresholds
cd "$(dirname "$0")" || exit 1
for f in bad info-only; do
  for t in error warning info; do
    node hadolint-sim.mjs --failure-threshold "$t" "$f/Dockerfile" &gt;/dev/null
    echo "$f: failure-threshold=$t -&gt; exit $?"
  done
done
node hadolint-sim.mjs --ignore DL3020 --failure-threshold error bad/Dockerfile &gt;/dev/null
echo "bad: failure-threshold=error + --ignore DL3020 -&gt; exit $?"</code></pre>
<div class="out">bad: failure-threshold=error -&gt; exit 1
bad: failure-threshold=warning -&gt; exit 1
bad: failure-threshold=info -&gt; exit 1
info-only: failure-threshold=error -&gt; exit 0
info-only: failure-threshold=warning -&gt; exit 0
info-only: failure-threshold=info -&gt; exit 1
bad: failure-threshold=error + --ignore DL3020 -&gt; exit 0</div>
<p>The <code>bad</code> Dockerfile has both errors and warnings, so it is red at every threshold. The <code>info-only</code> Dockerfile has just a "merge two RUNs" hint (info), so it is red only at the <code>info</code> threshold. The last line: one error-level rule switched off with <code>--ignore DL3020</code> lets <code>bad</code> pass the <code>error</code> threshold — careful, switching a rule off switches it off for the <em>whole repository</em>.</p>
<p>A <code>.hadolint.yaml</code> config file at the repo root (the README lists keys such as <code>failure-threshold</code>, <code>ignored</code>, <code>override</code>, <code>trustedRegistries</code>…) holds the shared policy:</p>
<pre><code class="language-yaml">failure-threshold: warning
ignored:
  - DL3059</code></pre>
<p><strong>Careful:</strong> this file only matters when Hadolint can <em>see</em> it. The README says Hadolint looks for <code>$PWD/.hadolint.yaml</code> first; but when you run <code>docker run … &lt; Dockerfile</code>, Hadolint lives inside the container and cannot see your repo root — <code>failure-threshold</code> and <code>ignored</code> are <em>silently</em> ignored and the defaults apply (threshold <code>info</code>). The README shows how to pass the file into the container: <code>-v "$PWD/.hadolint.yaml:/.hadolint.yaml"</code> (or run a locally installed binary with <code>--config</code>). The workflow in the next section does exactly that.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — <code>--ignore</code> on the command line replaces the whole list in the config file.</strong> The README says: when <code>--ignore</code> is present, the <code>ignored</code> list in the config file is ignored. You add one flag for convenience, and rules you legitimately switched off in the config suddenly come back, turning CI red for no obvious reason. Pick a single place to declare them.</p></div>
<p>Strategy for an old repository full of findings: start the threshold at <code>error</code>, fix them all, then raise to <code>warning</code>, and only then think about <code>info</code>. Each step is one small PR.</p>

<h3>Blocking in the pull request</h3>
<p>The flow: a developer edits a Dockerfile → opens a PR → the Hadolint job runs in seconds → if red, merge is blocked (when the job is a required check).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">PR</span><span class="lz-t">Open a pull request</span><span class="lz-d">Every push triggers the job.</span></div>
<div class="lz-step"><span class="lz-k">Job</span><span class="lz-t">Find every Dockerfile*</span><span class="lz-d"><code>find</code>, then give each file to Hadolint.</span></div>
<div class="lz-step"><span class="lz-k">Gate</span><span class="lz-t">Warning threshold</span><span class="lz-d">The <code>failure-threshold: warning</code> key in <code>.hadolint.yaml</code>, mounted into the container, sets the blocking level.</span></div>
<div class="lz-step"><span class="lz-k">Merge</span><span class="lz-t">Required check</span><span class="lz-d">Red ⇒ the merge button is locked.</span></div>
</div>
<pre><code class="language-yaml">name: hadolint

on:
  pull_request:

permissions: {}

jobs:
  dockerfile:
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - name: Lint every Dockerfile
        run: |
          # the config must exist, otherwise docker -v creates an empty DIRECTORY named .hadolint.yaml
          test -f .hadolint.yaml || { echo "missing .hadolint.yaml"; exit 1; }
          status=0
          while IFS= read -r -d '' f; do
            echo "::group::$f"
            # mount the config at /.hadolint.yaml (the README's way for a container)
            docker run --rm -i -v "$PWD/.hadolint.yaml:/.hadolint.yaml:ro" ghcr.io/hadolint/hadolint:v2.16.1 &lt; "$f" || status=1
            echo "::endgroup::"
          done &lt; &lt;(find . -name 'Dockerfile*' -not -path './node_modules/*' -print0)
          exit "$status"</code></pre>
<div class="out">hadolint.yml: khoá cấp cao = name, on, permissions, jobs
hadolint-sarif.yml: khoá cấp cao = name, on, permissions, jobs
hadolint-config.yaml: khoá cấp cao = failure-threshold, ignored
actionlint 1.7.12 trên hadolint.yml: exit 0 (không có cảnh báo)
actionlint 1.7.12 trên hadolint-sarif.yml: exit 0 (không có cảnh báo)</div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Docker and no GitHub runner) — on your machine you should see:</strong> in the PR's Actions tab each Dockerfile opens as a log group; a clean Dockerfile is green, a Dockerfile with a finding at warning level or above turns the step red. <strong>Done when:</strong> pushing the <code>bad</code> Dockerfile on a test branch turns the PR red and pushing the <code>fixed</code> one turns it green. The syntax check above is real (js-yaml re-read and actionlint 1.7.12); the image tag <code>v2.16.1</code> comes from the releases page on 09/12/2026 — verify it before use, and ideally pin the digest as well (the tag was seen to exist on ghcr.io the same day). The config-mount line follows the README's example and was not run against a real Docker.</p></div>
<p>A few decisions in the file above, and why:</p>
<ul>
<li><strong>Mounting the config:</strong> <code>-v "$PWD/.hadolint.yaml:/.hadolint.yaml:ro"</code> puts the repo-root file where the container looks for it. The <code>test -f</code> step just above is deliberate: if the file does not exist, Docker creates a <em>directory</em> named <code>.hadolint.yaml</code> and the config is ignored again. The threshold lives in the file, so the workflow adds no environment variable and no <code>--ignore</code> flag (see the trap in the threshold section).</li>
<li><code>permissions: {}</code> at the top and then only <code>contents: read</code> for the job — least privilege (this course teaches it in depth in chapter 8); <code>persist-credentials: false</code> so checkout leaves no token behind.</li>
<li><strong>No <code>paths:</code> filter</strong> at workflow level: if the job is a required check and gets skipped because no Dockerfile changed, GitHub can leave the PR waiting for a check that never arrives. <a href="/courses/github-actions/learn?lessonSlug=ga-14-1-cong-chat-luong">GitHub Actions 14.1</a> (required checks, summary job, <code>paths</code>) explains it. Hadolint takes seconds, so no filter is needed.</li>
<li>Hadolint receives the Dockerfile through stdin so the file name in its report shows as <code>-</code>; the <code>::group::</code> log group tells you which file.</li>
<li>The checker is itself part of the supply chain: pin its version (see <a href="/courses/devsecops/learn?lessonSlug=dso-8-2-ghim-action">lesson 8.2</a> on SHA pinning).</li>
</ul>

<h3>Showing the lighter findings on the Security tab (SARIF)</h3>
<p>The job above only says red or green, inside a log. For <code>info</code>/<code>style</code> findings — not worth blocking, but worth seeing — the standard way is to export <strong>SARIF</strong> (the common JSON format of scanners, taught with Trivy in <a href="/courses/devsecops/learn?lessonSlug=dso-5-2-trivy-ci">lesson 5.2</a>): Hadolint has <code>--format sarif</code> (the README lists this format), and an <code>upload-sarif</code> step pushes it to the repo's Security → Code scanning tab, where each finding becomes an entry with a file, a line and a rule code. Put it in a separate job with <code>--failure-threshold none</code>: this job only <em>reports</em>, while the job above <em>blocks</em>.</p>
<pre><code class="language-yaml">name: hadolint-sarif

on:
  pull_request:

permissions: {}

jobs:
  dockerfile-sarif:
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    permissions:
      contents: read
      security-events: write
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - name: Lint to SARIF (one run for all Dockerfiles)
        run: |
          # mount the whole repo (read-only) so SARIF carries real file paths instead of "-"
          mapfile -d '' files &lt; &lt;(find . -name 'Dockerfile*' -not -path './node_modules/*' -print0)
          docker run --rm -v "$PWD:/work:ro" -w /work ghcr.io/hadolint/hadolint:v2.16.1 &#92;
            hadolint --config /work/.hadolint.yaml --format sarif --failure-threshold none "&#36;{files[@]}" &gt; hadolint.sarif
      - uses: github/codeql-action/upload-sarif@915412ff23e8b7659517e607487dbeae018f2934 # v4.39.5
        with:
          sarif_file: hadolint.sarif
          category: hadolint</code></pre>
<ul>
<li>Mount the whole repo (<code>-v "$PWD:/work:ro"</code>) and pass the file path instead of stdin, so SARIF records real file names (read from stdin, the name is <code>-</code>, which points at no line anywhere).</li>
<li>It needs <code>security-events: write</code>; a private repository needs GitHub Code Security enabled, as said in 5.2, and PRs from forks usually have no write permission so the upload step may fail. If you cannot use it, keep only the blocking job — you lose the display, not the gate.</li>
<li>All Dockerfiles go through <strong>one</strong> Hadolint call, so there is one SARIF file with one run. Do not write one file per Dockerfile and upload the folder under a single <code>category</code>: since July 2025 GitHub rejects several runs with the same category and the upload step fails. The action's SHA is copied from lesson 5.2.</li>
</ul>
<div class="callout warn"><p><strong>Not run in this lesson (no GitHub runner, no Code Security) — on your repository you should see:</strong> after the PR runs, open Security → Code scanning and set the filter to <code>pr:&lt;PR number&gt;</code> (the default view shows only the default branch, and this workflow runs only on PRs; add a <code>push</code> trigger for <code>main</code> if you also want the default view). It holds entries carrying <code>DL…</code> codes. <strong>Done when:</strong> an <code>info</code> finding of <code>bad/Dockerfile</code> appears in that tab even though the blocking job is not red because of it. The workflow syntax passed actionlint (see the output above).</p></div>

<h3>Hands-on 3: what Hadolint does not see</h3>
<p>Hadolint reads the text of the Dockerfile. It does not know the contents of the build folder, whether the image runs, or whether a library inside has a vulnerability. Demo: a Dockerfile of just <code>COPY . .</code> and an array-form <code>CMD</code> — Hadolint has nothing to say. But the build folder holds a <code>.env</code> with a fake key generated at run time (never in the source):</p>
<pre><code class="language-bash">gitleaks dir ./your-build-folder --no-banner --redact</code></pre>
<div class="out">MÔ PHỎNG phần dựng ảnh (chỉ sao chép thư mục); hadolint-sim và gitleaks 8.30.1 là chạy thật/mô phỏng như đã ghi
hadolint-sim trên Dockerfile: exit 0, 0 phát hiện
KHÔNG có .dockerignore: gitleaks exit 1, 2 phát hiện — generic-api-key ở .env:2, aws-access-token ở .env:1
CÓ .dockerignore chứa .env: gitleaks exit 0, 0 phát hiện</div>
<p>(The "build" here is only a folder copy — no Docker — and Hadolint is the simulation; gitleaks 8.30.1 is real, scanning a folder with <code>--redact</code> so no secret is printed.) Conclusion: Hadolint reports 0 findings, but when the build folder holds <code>.env</code> then <code>gitleaks</code> sees two findings; add a <code>.dockerignore</code> containing <code>.env</code> and it is clean. Dockerfile linter <em>and</em> secret scanner <em>and</em> <code>.dockerignore</code> — three layers, one job each.</p>
<table><thead><tr><th>Risk</th><th>Hadolint</th><th>Who catches it</th></tr></thead><tbody>
<tr><td>Bad habits in the Dockerfile (tag, ADD, pipe)</td><td>Yes</td><td>Hadolint</td></tr>
<tr><td>Missing <code>USER</code></td><td>Maybe not (test it)</td><td>Config scanner, lesson 5.3</td></tr>
<tr><td>Secret COPYed into the image</td><td>No</td><td>gitleaks + <code>.dockerignore</code></td></tr>
<tr><td>Vulnerability in a library or the base image</td><td>No</td><td>Trivy, lesson 5.2</td></tr>
<tr><td>Image builds but does not run</td><td>No</td><td>A real run (smoke test)</td></tr>
</tbody></table>
<div class="note-ct"><p>The last row is cuongthai.com's real incident of 18/08/2026: the backend image was built from the wrong Dockerfile (an Alpine/musl base but a glibc Prisma engine) ⇒ build green, push green, swap green, then the backend restarted endlessly and the API was dead with 502 for about seven minutes. That is still a syntactically valid Dockerfile; a linter reads text, it does not run the image. Your fix was a check before pushing; for the musl trap see <a href="/courses/docker/learn?lessonSlug=dk-6-2-chon-anh-nen">Docker 6.2</a>.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — adding Hadolint and thinking "the image is checked".</strong> Hadolint checks the <em>recipe file</em>, not the <em>dish</em>. The right gate is a chain: Hadolint (the recipe) → gitleaks (do not put secrets in) → build → Trivy (the ingredients) → a trial run (taste it).</p></div>

<h3>How it is done at a company</h3>
<ul>
<li><strong>Intern's first day:</strong> you get a PR that is red because of <code>DL3006</code> or <code>DL3020</code>. Read the rule code, open the rule's wiki page (Hadolint has one page per code), fix it, do not switch the rule off. Ask the reviewer before adding an <code>ignore</code>.</li>
<li><strong>Central config:</strong> one company-standard <code>.hadolint.yaml</code>, each repository copies or inherits it, and the pipeline <strong>mounts</strong> it into the container (unmounted, the file is ignored); changes to this file need a security-team reviewer (CODEOWNERS).</li>
<li><strong>Block severe, nudge light:</strong> the warning threshold blocks merge; info/style show up in the Code scanning tab through SARIF export (section above). Exceptions have a reason, an approver and a review date.</li>
<li><strong>Outsourcing projects:</strong> a customer's security checklist often asks "does the image run as root", "is the base image pinned". A Hadolint report kept from the pipeline is one piece of evidence for those questions, but it proves only what the tool can see.</li>
<li><strong>Same idea on another platform:</strong> in Jenkins/GitLab CI/Azure DevOps you run the same <code>hadolint</code> command in one step; only the pipeline syntax differs (the jenkins-gitlab-ci course will teach it).</li>
</ul>

<h3>cuongthai.com today, and when you do not need this yet</h3>
<p>Today the images of cuongthai.com are built on the home machine and pushed to a registry; you alone write the Dockerfile, read each line before building, and the 18/08 incident was not about syntax. With one VPS and one person, running <code>hadolint Dockerfile</code> by hand before building is already most of the value, and very cheap. A mandatory PR gate becomes worth it when: two or more people edit Dockerfiles, or there are several services/repositories, or a customer demands evidence. The course wires Hadolint into the LabFlow pipeline in <a href="/courses/devsecops/learn?lessonSlug=dso-11-2-xay">lesson 11.2</a>.</p>

<h3>What the interviewer will ask</h3>
<p><strong>1. (Intern/fresher) "What is Hadolint, and how does it differ from Trivy?"</strong> Model answer: Hadolint is a linter that reads a Dockerfile before building, catching bad habits; Trivy scans the components inside the image for known vulnerabilities. Follow-up: "If Hadolint is green, is the image safe?" — no, it does not see a secret COPYed in or a library vulnerability. Common mistake: calling the two tools "the same".</p>
<p><strong>2. (Intern/fresher) "Why not <code>FROM node:latest</code>?"</strong> Model answer: <code>latest</code> drifts; a build today and a build next week may use different images, so it is hard to reproduce and to trace. Follow-up: "Is a specific tag enough?" — no, tags move; a digest is fixed but needs a bot to bump it. Common mistake: thinking pinning is always good and forgetting the cost of missing patches.</p>
<p><strong>3. (1–2 years) "How does <code>ADD</code> differ from <code>COPY</code>, and why does Hadolint treat it as an error?"</strong> Model answer: <code>ADD</code> also downloads URLs and auto-extracts local archives — hidden behaviour; <code>COPY</code> only copies. Follow-up: "When is <code>ADD</code> right?" — extracting a local tar. Common mistake: not mentioning the risk of downloading a URL without a hash check.</p>
<p><strong>4. (1–2 years) "Why is <code>curl … | sh</code> in a <code>RUN</code> flagged?"</strong> Model answer: a pipe takes the exit code of the last command; a <code>curl</code> failure is swallowed; fix with <code>SHELL ["/bin/bash","-o","pipefail","-c"]</code>; beyond that, there is the risk of running downloaded code (Codecov 2021). Common mistake: answering "just for looks".</p>
<p><strong>5. (3+ years) "Design Dockerfile checking for 40 repositories."</strong> Model answer: central config, a threshold raised step by step, exceptions with a reason + approver + expiry, aggregated reports, track the number of findings over time; plus real-run tests because a linter cannot see runtime failures. Follow-up: "How do you stop people switching off every rule?" — review config changes, audit exceptions by machine. Common mistake: blocking every level on day one and being ignored by the whole team.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Create a test folder, copy the <code>bad</code> Dockerfile above into <code>bad/Dockerfile</code> and the fixed one into <code>fixed/Dockerfile</code>.</li>
<li>Run the real Hadolint on <code>bad/Dockerfile</code> (the docker command in the install section). Compare each code with the table in the lesson: which code does the lesson have that the real tool does not report, or the reverse? Write it down — that is where the simulation differs from the real thing.</li>
<li>Run the real tool on <code>user-none</code> (the <code>fixed</code> Dockerfile with its <code>USER node</code> line removed) and record: is there a DL3002 or not? This is the question I could not answer.</li>
<li>Copy <code>hadolint.yml</code> into <code>.github/workflows/</code> and <code>hadolint-config.yaml</code> as <code>.hadolint.yaml</code> at the root of a test repository, open a PR adding <code>bad/Dockerfile</code>, see the PR go red; fix it following <code>fixed/Dockerfile</code> and see it go green.</li>
</ol><p><strong>Done when:</strong> you have a "simulation vs real" comparison table and one PR that went from red to green.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Linter</span><span class="v">Reads code without running it and flags bad habits and latent mistakes.</span></div>
<div class="kv"><span class="k">Hadolint</span><span class="v">A linter made for Dockerfiles; rule codes <code>DLxxxx</code>, plus <code>SCxxxx</code> from ShellCheck.</span></div>
<div class="kv"><span class="k">ShellCheck</span><span class="v">A linter for shell scripts; Hadolint uses it on <code>RUN</code> lines.</span></div>
<div class="kv"><span class="k">Failure threshold</span><span class="v">The lowest level that makes the tool exit with an error code.</span></div>
<div class="kv"><span class="k">Pin</span><span class="v">Write down the exact version/digest so every build yields the same thing.</span></div>
<div class="kv"><span class="k">Digest</span><span class="v">The <code>sha256:…</code> string that identifies exactly one image, unlike a tag that can move.</span></div>
<div class="kv"><span class="k">Pipefail</span><span class="v">A shell option that makes a pipeline fail when any command in it fails.</span></div>
<div class="kv"><span class="k">.dockerignore</span><span class="v">A list of files kept out of the build context, so they never reach <code>COPY . .</code>.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Hadolint reads the text of the Dockerfile and ShellCheck reads the <code>RUN</code> lines; it is fast but runs nothing.</li>
<li>Pinning has four steps (no tag, <code>latest</code>, specific tag, digest); Hadolint enforces up to step three, step four is team policy.</li>
<li><code>ADD</code> has hidden behaviour (download, extract) so default to <code>COPY</code>; a script fetched from the internet must be pinned or hash-checked.</li>
<li>A pipe in <code>RUN</code> needs <code>pipefail</code>; ShellCheck catches more, such as <code>rm -rf $VAR/*</code>.</li>
<li>Start the threshold at error and raise it gradually; every exception needs a reason and an approver.</li>
<li>Hadolint does not see a secret that was COPYed, library vulnerabilities, or an image that cannot run — you need gitleaks, Trivy and a smoke test.</li>
</ul>
<p>📌 Read more from official sources:</p>
<a class="link-card" href="https://github.com/hadolint/hadolint" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Hadolint — README and rule table</span><span class="lc-sub">Command-line flags, config file, exception syntax and the DL rule list — the source to compare this lesson against.</span></span>
</a>
<a class="link-card" href="https://shellcheck.net/" target="_blank" rel="noopener">
  <span class="lc-ico">🐚</span>
  <span class="lc-body"><span class="lc-title">ShellCheck</span><span class="lc-sub">Paste a shell snippet to see what each SC code means.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">Codecov — security update</span><span class="lc-sub">The lesson about a script downloaded from the internet and run in CI.</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">gitleaks</span><span class="lc-sub">The secret scanner used in the boundary demo.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.4 · Container và IaC trong đường ống</span>
<h2>Một Dockerfile sai chữ chạy được vẫn là Dockerfile sai — Hadolint đọc nó trước khi ai kịp dựng ảnh</h2>
<p class="lead">Hadolint là máy đọc Dockerfile và báo những thói quen dễ gây hại: ảnh nền không ghim phiên bản, <code>ADD</code> thay vì <code>COPY</code>, lệnh shell dễ vỡ. Bài này dạy bạn đọc mã luật <code>DL…</code>/<code>SC…</code>, hiểu vì sao <code>USER</code>, ghim phiên bản và <code>ADD</code> đáng lo, rồi chặn chúng ngay trong pull request — và biết rõ Hadolint <strong>không</strong> thấy gì.</p>

<h3>Phần đã có, và phần bài này làm tiếp</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/docker/learn?lessonSlug=dk-4-2-cac-chi-thi">Docker 4.2 — Mọi chỉ thị, và nó thật sự làm gì</a>, <a href="/courses/docker/learn?lessonSlug=dk-6-4-chay-an-toan">6.4 — Chạy một container cho an toàn</a> và <a href="/courses/docker/learn?lessonSlug=dk-6-2-chon-anh-nen">6.2 — Chọn ảnh nền, và cái bẫy musl</a>: bạn đã biết viết Dockerfile, chạy container cho an toàn và chọn ảnh nền. Bài này không dạy lại cách viết; nó đặt thêm một <em>cái máy</em> đọc Dockerfile mỗi lần có người sửa, để các thói quen tốt đó không phụ thuộc vào trí nhớ của ai.</p></div>
<p>Ở <a href="/courses/devsecops/learn?lessonSlug=dso-5-2-trivy-ci">bài 5.2</a> Trivy quét <em>ảnh đã dựng</em> tìm lỗ hổng; ở <a href="/courses/devsecops/learn?lessonSlug=dso-5-3-iac">bài 5.3</a> các máy quét IaC (hạ tầng viết thành mã) đọc cả Dockerfile và Compose bằng một bộ luật chung. Bài này đi chậm vào <strong>một</strong> công cụ chuyên cho Dockerfile, vì nó có hai thứ mà bộ luật chung ít có: luật về <em>cách dựng ảnh</em> (apt, npm, pipe), và <strong>ShellCheck</strong> chạy ngầm trên mọi dòng <code>RUN</code>.</p>

<h3>Hadolint là gì, bằng lời đời thường</h3>
<p><strong>Linter</strong> (máy soi lỗi tĩnh — đọc mã mà <em>không chạy</em> nó) giống người đọc công thức nấu ăn trước khi vào bếp: thấy "thêm muối vừa đủ" mà không nói bao nhiêu, thấy "dùng dao" mà không nói rửa trước — họ ghi chú, chứ không nấu thử. <strong>Hadolint</strong> là linter dành riêng cho Dockerfile. Nó tự đọc tệp, và với mỗi dòng <code>RUN</code> nó giao đoạn lệnh shell cho <strong>ShellCheck</strong> (linter của script shell) để bắt thêm lỗi shell.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đọc Dockerfile</span><span class="lz-d">Tách từng chỉ thị: <code>FROM</code>, <code>RUN</code>, <code>COPY</code>, <code>USER</code>…</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Áp luật DL</span><span class="lz-d">Mỗi luật có mã <code>DLxxxx</code> và một mức: error, warning, info, style.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">ShellCheck cho RUN</span><span class="lz-d">Lệnh trong <code>RUN</code> được soi như script shell; luật mang mã <code>SCxxxx</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">So với ngưỡng</span><span class="lz-d"><code>--failure-threshold</code>: phát hiện từ mức đó trở lên thì thoát với mã khác 0.</span></div>
</div>
<p>Điểm mấu chốt: Hadolint chỉ đọc <em>chữ</em>. Nó không dựng ảnh, không chạy container, không tải gói. Nhanh (tính bằng giây), chạy được ở mọi máy, và vì vậy cũng có <strong>giới hạn</strong> — phần cuối bài sẽ chỉ ra.</p>

<h3>Cài và chạy lần đầu</h3>
<p>README chính thức của Hadolint nêu cách chạy bằng Docker, đưa Dockerfile qua đầu vào chuẩn (stdin):</p>
<pre><code class="language-bash">docker run --rm -i ghcr.io/hadolint/hadolint &lt; Dockerfile
# hoặc cài bản chạy trực tiếp rồi:
hadolint Dockerfile</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Hadolint và không dùng Docker) — trên máy bạn, cần thấy:</strong> mỗi phát hiện là một dòng gồm tên tệp, số dòng, mã luật (<code>DL3006</code>…), mức độ và câu giải thích; hết danh sách thì lệnh thoát với mã khác 0 nếu có phát hiện từ ngưỡng trở lên (mặc định ngưỡng là <code>info</code>, theo README). <strong>Đạt khi:</strong> chạy trên Dockerfile ở mục kế bên cho ra các mã giống bảng bên dưới (bạn đối chiếu từng mã).</p></div>
<div class="callout ok"><p><strong>Mọi output Hadolint trong bài là MÔ PHỎNG.</strong> Máy soạn không cài Hadolint, nên tôi viết một chương trình Node ngắn (~100 dòng) giữ <strong>12 luật</strong> với mã và mức độ lấy từ bảng luật trong README Hadolint, đọc cú pháp Dockerfile đơn giản, và gọi <strong>ShellCheck 0.11.0 thật</strong> cho từng dòng <code>RUN</code>. Nó bỏ qua hơn nửa số luật còn lại, đọc <code>.hadolint.yaml</code> không có (ngưỡng và ngoại lệ chỉ nhận qua cờ dòng lệnh), và <strong>chữ giải thích có thể lệch vài chữ</strong> so với bản thật. Dòng đầu mọi output đều ghi "MÔ PHỎNG". <strong>Cái nào đáng tin, cái nào không:</strong> mã luật (<code>DL3006</code>, <code>SC2086</code>…) và mức độ (error/warning/info) lấy từ bảng luật trong README, đã đối chiếu ngày 09/12/2026 — đáng tin. Chữ thông điệp sau mỗi mã là do mô phỏng tự viết, không phải chữ Hadolint thật in ra — đừng chép nó vào tài liệu. Riêng <code>DL3059</code> và <code>DL3003</code>: mã và mức có trong bảng README, nhưng <em>điều kiện báo</em> của mô phỏng là rút gọn (ví dụ coi mọi cặp <code>RUN</code> liền nhau đều bị báo); dòng nào bị báo trên bản thật có thể khác. Hãy chạy Hadolint thật và đối chiếu mã — đó chính là bước thực hành cuối bài. Bản Hadolint mới nhất ghi trên trang releases ngày 09/12/2026 là v2.16.1; hãy kiểm lại trang đó khi bạn làm.</p></div>

<h3>Chạy thử 1: một Dockerfile đầy thói quen xấu</h3>
<p>Dockerfile của một dịch vụ Node (cố ý viết tệ). Mỗi dòng mang một lỗi mà bạn sẽ gặp ngoài đời:</p>
<pre><code class="language-text">FROM node
RUN apt-get update &amp;&amp; apt-get install -y curl git
ADD . /app
RUN cd /app &amp;&amp; npm install express
RUN curl -fsSL https://example.invalid/setup.sh | sh
RUN rm -rf $TARGET_DIR/*
USER root
CMD node server.js</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
# Quét Dockerfile đầy lỗi, rồi xem mã thoát
cd "$(dirname "$0")" || exit 1
node hadolint-sim.mjs bad/Dockerfile
echo "exit $?"</code></pre>
<div class="out">MÔ PHỎNG (không phải hadolint thật) — mã luật theo README hadolint; phần SC là shellcheck 0.11.0 thật
bad/Dockerfile:1 DL3006 warning: Always tag the version of an image explicitly
bad/Dockerfile:2 DL3008 warning: Pin versions in apt-get install. Instead of &#96;apt-get install &lt;package&gt;&#96; use &#96;apt-get install &lt;package&gt;=&lt;version&gt;&#96;
bad/Dockerfile:2 DL3015 info: Avoid additional packages by specifying &#96;--no-install-recommends&#96;
bad/Dockerfile:2 DL3009 info: Delete the apt-get lists after installing something
bad/Dockerfile:3 DL3020 error: Use COPY instead of ADD for files and folders
bad/Dockerfile:4 DL3003 warning: Use WORKDIR to switch to a directory
bad/Dockerfile:4 DL3016 warning: Pin versions in npm. Instead of &#96;npm install &lt;package&gt;&#96; use &#96;npm install &lt;package&gt;@&lt;version&gt;&#96;
bad/Dockerfile:5 DL3059 info: Multiple consecutive &#96;RUN&#96; instructions. Consider consolidation.
bad/Dockerfile:5 DL4006 warning: Set the SHELL option -o pipefail before RUN with a pipe in it
bad/Dockerfile:6 DL3059 info: Multiple consecutive &#96;RUN&#96; instructions. Consider consolidation.
bad/Dockerfile:6 SC2115 warning: Use "&#36;{var:?}" to ensure this never expands to /* .
bad/Dockerfile:6 SC2086 info: Double quote to prevent globbing and word splitting.
bad/Dockerfile:7 DL3002 warning: Last USER should not be root
bad/Dockerfile:8 DL3025 warning: Use arguments JSON notation for CMD and ENTRYPOINT arguments
exit 1</div>
<p>Đọc output như đọc bảng kết quả xét nghiệm. Mỗi dòng: <code>tệp:dòng MÃ mức: lời giải thích</code>.</p>
<table><thead><tr><th>Dòng</th><th>Mã</th><th>Lỗi bằng lời thường</th></tr></thead><tbody>
<tr><td>1</td><td>DL3006</td><td><code>FROM node</code> không có tag — hôm nay một bản, tuần sau bản khác</td></tr>
<tr><td>2</td><td>DL3008, DL3015, DL3009</td><td>cài gói apt không ghim bản, kéo thêm gói "khuyên dùng", để lại danh sách gói trong ảnh</td></tr>
<tr><td>3</td><td>DL3020</td><td><code>ADD</code> dùng cho việc chỉ cần <code>COPY</code> (mức <strong>error</strong>)</td></tr>
<tr><td>4</td><td>DL3003, DL3016</td><td><code>cd</code> trong <code>RUN</code> thay vì <code>WORKDIR</code>; <code>npm install express</code> không ghim bản</td></tr>
<tr><td>5</td><td>DL4006, DL3059</td><td>đường ống <code>curl … | sh</code> có thể che lỗi; hai <code>RUN</code> liền nhau</td></tr>
<tr><td>6</td><td>SC2115, SC2086</td><td>ShellCheck: <code>rm -rf $TARGET_DIR/*</code> nguy hiểm nếu biến rỗng</td></tr>
<tr><td>7</td><td>DL3002</td><td><code>USER root</code> là người dùng cuối cùng</td></tr>
<tr><td>8</td><td>DL3025</td><td><code>CMD node server.js</code> dạng shell, không phải mảng JSON</td></tr>
</tbody></table>
<p>Bốn mức độ: <strong>error</strong> (lỗi, gần như chắc chắn sai), <strong>warning</strong> (cảnh báo, thường là rủi ro thật), <strong>info</strong> (thông tin, nên làm) và <strong>style</strong> (phong cách). Mức quyết định luật nào có quyền <em>chặn</em> — mục "Ngưỡng chặn" bên dưới.</p>

<h3>USER: ai chạy tiến trình trong container</h3>
<p>Mặc định, tiến trình trong container chạy với người dùng <code>root</code> của <em>bên trong</em> container. Nó không phải root của máy chủ, nhưng nếu kẻ xấu thoát được khỏi container hoặc ghi được vào một thư mục gắn từ máy chủ (bind mount), quyền root bên trong làm mọi thứ dễ hơn. Liên tưởng: để mọi nhân viên giữ chìa khoá tổng của toà nhà vì "tiện". Ảnh <code>node</code> chính thức đã tạo sẵn người dùng <code>node</code>; việc của bạn là thêm <code>USER node</code>.</p>
<p>Ba Dockerfile nhỏ giống hệt nhau, chỉ khác dòng <code>USER</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Ba Dockerfile: không USER, USER root, USER node
cd "$(dirname "$0")" || exit 1
for d in user-none user-root user-node; do
  echo "== $d"
  node hadolint-sim.mjs "$d/Dockerfile" | tail -n +2
  echo "exit &#36;{PIPESTATUS[0]}"
done</code></pre>
<div class="out">== user-none
exit 0
== user-root
user-root/Dockerfile:4 DL3002 warning: Last USER should not be root
exit 1
== user-node
exit 0</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Hadolint xanh" không có nghĩa là đã có USER.</strong> Mô tả luật DL3002 trong README là "Last user should not be root" — chỉ nói về <code>USER</code> <em>cuối cùng là root</em>. Bản mô phỏng làm đúng như câu đó: Dockerfile <strong>không có dòng USER nào</strong> (user-none) cũng ra sạch. Tôi chưa tìm được tài liệu nói rõ Hadolint thật xử lý trường hợp "không có USER" thế nào, nên hãy tự thử trên bản thật. Phần "không có USER" là việc của máy quét cấu hình ở <a href="/courses/devsecops/learn?lessonSlug=dso-5-3-iac">bài 5.3</a> (Checkov có luật riêng, <code>CKV_DOCKER_3</code>). Bài học: hai công cụ chồng lên nhau một phần, và mỗi công cụ có lỗ hổng riêng — đừng coi một công cụ xanh là đủ.</p></div>
<p>Một chi tiết về sau khi bạn học <a href="/courses/kubernetes">Kubernetes</a> (khoá đang soạn): nếu bạn ép <code>runAsNonRoot</code>, Kubernetes cần biết người dùng là <em>số</em>; <code>USER node</code> là tên nên có thể bị từ chối, và người ta thường ghi <code>USER 1000</code>. Hãy kiểm khi tới đó.</p>

<h3>Ghim phiên bản: từ "nổi" tới "cố định"</h3>
<p>"Ghim" (pin) là ghi cụ thể bạn muốn <em>đúng cái nào</em>. Không ghim giống đặt đơn "một bao gạo" mà không nói loại: hôm nay nhận gạo thơm, tuần sau nhận gạo khác, và khi bữa cơm hỏng bạn không biết bao nào đổi. Với ảnh nền có bốn bậc:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">FROM node</span><span class="lz-v">Không tag. Hadolint báo DL3006 (mức <strong>warning</strong>). Thực chất là <code>:latest</code> — bản "mới nhất" theo người duy trì ảnh, đổi lúc nào không báo trước.</span></div>
<div class="lz-layer"><span class="lz-k">FROM node:latest</span><span class="lz-v">Có tag nhưng tag là <code>latest</code>. DL3007 (mức <strong>warning</strong>, theo bảng README): <code>latest</code> đổi theo mỗi lần ảnh cập nhật, nên hãy ghim vào một tag phát hành. Chỉ <code>DL3020</code> trong bài này là mức <strong>error</strong>.</span></div>
<div class="lz-layer"><span class="lz-k">FROM node:22-bookworm-slim</span><span class="lz-v">Tag cụ thể: nhánh Node 22 trên Debian bookworm bản nhẹ. Đủ để qua Hadolint. Nhưng tag vẫn <em>di chuyển</em>: người duy trì đẩy bản vá mới lên cùng tag.</span></div>
<div class="lz-layer"><span class="lz-k">FROM node:22-bookworm-slim@sha256:&lt;digest&gt;</span><span class="lz-v">Thêm digest (dấu vân tay nội dung của ảnh): luôn đúng một ảnh. Đổi lại bạn <em>không</em> nhận bản vá nếu không ai nâng digest — cần bot như Dependabot (nó có hệ sinh thái <code>docker</code>) mở PR nâng.</span></div>
</div>
<p>Không có bậc "đúng" cho mọi dự án. Dự án nhỏ như cuongthai.com: tag cụ thể + quét ảnh định kỳ (bài 5.2) là hợp lý. Dự án cho khách yêu cầu truy vết nguồn gốc: digest + bot nâng. Hadolint chỉ ép bậc thứ ba; bậc thứ tư là chính sách của đội.</p>
<p>Với gói apt/npm, luật DL3008 và DL3016 đòi ghim số phiên bản. Ở đây có tranh luận thật: số phiên bản Debian đổi liên tục khi bản vá bảo mật ra, nên ghim cứng làm build <em>vỡ</em> sau vài tuần khi bản cũ bị gỡ khỏi kho. Nhiều đội ghim npm qua <code>package-lock.json</code> (<code>npm ci</code>, như bài 5.2) và <em>tắt có lý do</em> DL3008 cho apt, bù bằng quét ảnh. Vì vậy phần "ngoại lệ có lý do" phía dưới quan trọng.</p>

<h3>ADD hay COPY</h3>
<p>Cả hai đều đưa tệp vào ảnh. <code>COPY</code> làm đúng một việc: sao chép tệp từ thư mục dựng. <code>ADD</code> làm thêm hai việc "ngầm": tải về từ URL, và tự giải nén tệp nén cục bộ (theo tài liệu Dockerfile). Hadolint DL3020 (mức <strong>error</strong>) nói: dùng <code>COPY</code> cho tệp và thư mục.</p>
<table><thead><tr><th>Việc cần làm</th><th>Nên dùng</th><th>Vì sao</th></tr></thead><tbody>
<tr><td>Chép mã nguồn, cấu hình</td><td><code>COPY</code></td><td>không có hành vi ngầm nào để bất ngờ</td></tr>
<tr><td>Lấy tệp từ internet</td><td><code>RUN curl … &amp;&amp; kiểm băm</code> (hoặc <code>ADD</code> kèm tuỳ chọn kiểm băm theo tài liệu Dockerfile)</td><td>tải rồi <em>kiểm</em>, không tin mù quáng</td></tr>
<tr><td>Giải nén một tệp tar đã có</td><td><code>ADD</code> (bản mô phỏng không phạt tệp nén; hãy kiểm trên Hadolint thật)</td><td>đây là việc <code>ADD</code> sinh ra để làm</td></tr>
</tbody></table>
<div class="callout danger"><p><strong>Góc kẻ xấu — script tải từ internet là chuỗi cung ứng.</strong> Năm 2021, <a href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">Codecov</a> thông báo script Bash Uploader của họ bị sửa đổi để gửi biến môi trường của CI (chứa bí mật) ra ngoài; khách hàng phải xoay toàn bộ bí mật CI. Dockerfile có <code>curl … | sh</code> hoặc <code>ADD https://…</code> không kiểm băm chính là cùng cấu trúc: bạn chạy thứ người khác có thể đổi sau lưng bạn. Cách phòng: ghim phiên bản, kiểm checksum, hoặc tải ở bước riêng rồi mới đưa vào.</p></div>
<p><code>COPY . .</code> là một cái bẫy khác mà Hadolint <strong>không</strong> báo (nó chỉ biết tệp nguồn là "mọi thứ"). Nếu thư mục dựng có <code>.env</code> thì tệp đó đi vào một tầng ảnh. Xem bằng mắt ở mục "Hadolint không thấy gì" bên dưới.</p>

<h3>ShellCheck chạy ngầm trên mọi dòng RUN</h3>
<p>Dòng <code>RUN</code> thực chất là một mẩu script shell, nên mọi tật xấu của shell đều có mặt. Lỗi kinh điển nhất: <strong>đường ống che lỗi</strong>. Trong <code>curl … | sh</code>, nếu <code>curl</code> hỏng mà <code>sh</code> vẫn chạy "thành công" thì cả dòng báo thành công — bước dựng xanh dù gói chưa tải được. Hadolint DL4006 bắt chuyện này. Xem bằng bash thật (không cần Docker):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Đường ống che lỗi: bash THẬT, không cần Docker
echo "--- mặc định"
bash -c 'cat khong-co-tep.txt 2&gt;/dev/null | wc -c &gt;/dev/null; echo "mã thoát cả dòng: $?"'
echo "--- bash -o pipefail"
bash -o pipefail -c 'cat khong-co-tep.txt 2&gt;/dev/null | wc -c &gt;/dev/null; echo "mã thoát cả dòng: $?"'</code></pre>
<div class="out">--- mặc định
mã thoát cả dòng: 0
--- bash -o pipefail
mã thoát cả dòng: 1</div>
<p>Chạy mặc định: đường ống trả mã <code>0</code> dù <code>cat</code> thất bại (tệp không tồn tại). Bật <code>-o pipefail</code> thì mã là <code>1</code>. Trong Dockerfile cách sửa là một dòng <code>SHELL</code> chỉ định bash với <code>pipefail</code> (có trong bản sửa bên dưới), vì shell mặc định <code>/bin/sh</code> có thể không hỗ trợ tuỳ chọn này.</p>
<p>Và ShellCheck bắt lỗi trên chính đoạn lệnh. Đây là ShellCheck thật chạy trên đúng nội dung dòng 6:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# ShellCheck thật chạy trên đúng đoạn lệnh của một dòng RUN
cd "$(dirname "$0")" || exit 1
echo 'rm -rf $TARGET_DIR/*' &gt; /tmp/run-line.sh
shellcheck -s sh -f gcc /tmp/run-line.sh
echo "exit $?"</code></pre>
<div class="out">/tmp/run-line.sh:1:8: warning: Use "&#36;{var:?}" to ensure this never expands to /* . [SC2115]
/tmp/run-line.sh:1:8: note: Double quote to prevent globbing and word splitting. [SC2086]
exit 1</div>
<p><code>SC2115</code> đáng sợ nhất: nếu <code>TARGET_DIR</code> rỗng thì <code>$TARGET_DIR/*</code> thành <code>/*</code> và lệnh xoá cả hệ thống tệp của ảnh. Cách chữa: bao nháy kép, hoặc <code>"&#36;{TARGET_DIR:?}"/*</code> để dừng ngay khi biến rỗng.</p>

<h3>Chạy thử 2: sửa, và ngoại lệ có lý do</h3>
<p>Bản sửa của Dockerfile ở trên. Lưu ý đoạn <code>apt-get</code>: tôi không ghim số phiên bản gói (tôi sẽ không bịa số), nên có một <strong>ngoại lệ</strong> viết thẳng trong tệp, kèm dòng lý do ngay phía trên:</p>
<pre><code class="language-text">FROM node:22-bookworm-slim
WORKDIR /app
SHELL ["/bin/bash", "-o", "pipefail", "-c"]
# lý do: bản vá Debian đổi số phiên bản liên tục; ảnh nền được quét lại hằng đêm (bài 5.2)
# hadolint ignore=DL3008
RUN apt-get update &#92;
    &amp;&amp; apt-get install -y --no-install-recommends tini &#92;
    &amp;&amp; rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY --chown=node:node . .
ENV NODE_ENV=production
USER node
ENTRYPOINT ["tini", "--"]
CMD ["node", "server.js"]</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
# Bản đã sửa: sạch, và ngoại lệ DL3008 nằm trong tệp, có lý do
cd "$(dirname "$0")" || exit 1
node hadolint-sim.mjs fixed/Dockerfile
echo "exit $?"
echo "--- bỏ dòng pragma thì DL3008 báo gì"
grep -v 'hadolint ignore' fixed/Dockerfile &gt; /tmp/no-pragma.Dockerfile
node hadolint-sim.mjs /tmp/no-pragma.Dockerfile | tail -n +2</code></pre>
<div class="out">MÔ PHỎNG (không phải hadolint thật) — mã luật theo README hadolint; phần SC là shellcheck 0.11.0 thật
exit 0
--- bỏ dòng pragma thì DL3008 báo gì
/tmp/no-pragma.Dockerfile:5 DL3008 warning: Pin versions in apt-get install. Instead of &#96;apt-get install &lt;package&gt;&#96; use &#96;apt-get install &lt;package&gt;=&lt;version&gt;&#96;</div>
<p>Sạch, mã thoát 0. Và dòng cuối cho thấy: bỏ dòng pragma đi thì DL3008 quay lại — ngoại lệ chỉ áp cho <em>lệnh ngay dưới nó</em> (theo README: áp cho câu lệnh kế tiếp). Cú pháp ngoại lệ trong tệp: <code># hadolint ignore=DL3008</code>; README còn có dạng <code># hadolint global ignore=…</code> áp cho cả tệp, nên chỉ dùng khi thật cần.</p>
<div class="callout warn"><p><strong>Hai chữ <code>--chown=node:node</code> trong <code>COPY . .</code> không phải trang trí.</strong> <code>WORKDIR /app</code> tạo thư mục <code>/app</code> bằng <code>root</code>, và <code>COPY</code> mặc định cũng chép tệp với chủ là <code>root</code>. Khi <code>USER node</code> có hiệu lực, tiến trình <code>node</code> đọc được tệp nhưng <em>không ghi được</em> vào <code>/app</code>: app tạo tệp tải lên, ghi cache, hay mở SQLite sẽ chết với <code>EACCES: permission denied</code> — lỗi chỉ lộ ra lúc chạy, Hadolint không thấy. Cách chữa: <code>COPY --chown=node:node</code> cho tệp cần sở hữu, và với thư mục app cần <em>ghi</em> thì tạo và đổi chủ sẵn trước <code>USER node</code>:</p>
<pre><code class="language-text"># /app do WORKDIR tạo, chủ là root; node chỉ đọc được
COPY --chown=node:node . .
# thư mục app cần GHI lúc chạy: tạo và đổi chủ trước dòng USER node
RUN mkdir -p /app/data &amp;&amp; chown node:node /app/data
USER node</code></pre>
<p>Dùng <code>--chown</code> ngay trong <code>COPY</code> tốt hơn <code>RUN chown -R</code> sau đó, vì <code>chown -R</code> ở một tầng riêng làm nhân đôi dung lượng tầng. Còn <code>node_modules</code> do <code>npm ci</code> tạo lúc còn là root: đọc được thì đủ chạy, nhưng công cụ nào ghi vào <code>node_modules/.cache</code> lúc chạy sẽ gặp <code>EACCES</code> — cho chúng ghi ra một thư mục riêng đã đổi chủ.</p></div>
<p>Ngoại lệ không lý do thì mục nát dần: một năm sau không ai biết vì sao nó ở đó. Một chương trình nhỏ ép quy ước "mỗi pragma cần một dòng <code># lý do:</code> ngay trên":</p>
<pre><code class="language-javascript">// Mỗi "# hadolint ignore=" phải có một dòng chú thích "# lý do:" ngay phía trên.
import fs from 'node:fs';
let bad = 0;
for (const file of process.argv.slice(2)) {
  const lines = fs.readFileSync(file, 'utf8').split('&#92;n');
  lines.forEach((l, i) =&gt; {
    if (!/^&#92;s*#&#92;s*hadolint&#92;s+(global&#92;s+)?ignore=/.test(l)) return;
    const prev = lines[i - 1] ?? '';
    const ok = /^&#92;s*#&#92;s*(lý do|reason):&#92;s*&#92;S+/.test(prev);
    console.log(&#96;&#36;{file}:&#36;{i + 1} &#36;{l.trim()} -&gt; &#36;{ok ? 'có lý do' : 'THIẾU lý do'}&#96;);
    if (!ok) bad++;
  });
}
process.exit(bad ? 1 : 0);</code></pre>
<pre><code class="language-bash">#!/usr/bin/env bash
# Kiểm ngoại lệ: một bản có lý do, một bản không
cd "$(dirname "$0")" || exit 1
node ignore-audit.mjs fixed/Dockerfile
echo "exit $?"
printf 'FROM node:22-bookworm-slim&#92;n# hadolint ignore=DL3008&#92;nRUN apt-get install -y --no-install-recommends tini&#92;n' &gt; /tmp/no-reason.Dockerfile
node ignore-audit.mjs /tmp/no-reason.Dockerfile
echo "exit $?"</code></pre>
<div class="out">fixed/Dockerfile:5 # hadolint ignore=DL3008 -&gt; có lý do
exit 0
/tmp/no-reason.Dockerfile:2 # hadolint ignore=DL3008 -&gt; THIẾU lý do
exit 1</div>

<h3>Ngưỡng chặn: ai có quyền làm PR đỏ</h3>
<p>Mặc định Hadolint thoát khác 0 với mọi phát hiện từ <code>info</code> trở lên (theo README) — tức hầu như mọi gợi ý sẽ làm CI đỏ. Đó là cách nhanh nhất khiến đội ghét công cụ (bài <a href="/courses/devsecops/learn?lessonSlug=dso-1-3-canh-bao">1.3</a> nói về nhiễu và niềm tin). Cờ <code>--failure-threshold</code> (<code>error</code>, <code>warning</code>, <code>info</code>, <code>style</code>…) chọn mức từ đâu thì chặn. Cùng Dockerfile, ba ngưỡng:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Cùng một Dockerfile, ba ngưỡng chặn khác nhau
cd "$(dirname "$0")" || exit 1
for f in bad info-only; do
  for t in error warning info; do
    node hadolint-sim.mjs --failure-threshold "$t" "$f/Dockerfile" &gt;/dev/null
    echo "$f: failure-threshold=$t -&gt; exit $?"
  done
done
node hadolint-sim.mjs --ignore DL3020 --failure-threshold error bad/Dockerfile &gt;/dev/null
echo "bad: failure-threshold=error + --ignore DL3020 -&gt; exit $?"</code></pre>
<div class="out">bad: failure-threshold=error -&gt; exit 1
bad: failure-threshold=warning -&gt; exit 1
bad: failure-threshold=info -&gt; exit 1
info-only: failure-threshold=error -&gt; exit 0
info-only: failure-threshold=warning -&gt; exit 0
info-only: failure-threshold=info -&gt; exit 1
bad: failure-threshold=error + --ignore DL3020 -&gt; exit 0</div>
<p>Dockerfile <code>bad</code> có cả error lẫn warning nên đỏ ở mọi ngưỡng. Dockerfile <code>info-only</code> chỉ có gợi ý "gộp hai RUN" (info) nên chỉ đỏ ở ngưỡng <code>info</code>. Dòng cuối: một luật mức error bị tắt bằng <code>--ignore DL3020</code> khiến bản <code>bad</code> qua ngưỡng <code>error</code> — cẩn thận, tắt luật là tắt cho <em>cả kho</em>.</p>
<p>Một tệp cấu hình <code>.hadolint.yaml</code> ở gốc kho (README liệt kê các khoá <code>failure-threshold</code>, <code>ignored</code>, <code>override</code>, <code>trustedRegistries</code>…) giữ chính sách chung:</p>
<pre><code class="language-yaml">failure-threshold: warning
ignored:
  - DL3059</code></pre>
<p><strong>Cẩn thận:</strong> tệp này chỉ có tác dụng khi Hadolint <em>nhìn thấy</em> nó. README ghi Hadolint tìm <code>$PWD/.hadolint.yaml</code> trước; nhưng khi chạy bằng <code>docker run … &lt; Dockerfile</code>, Hadolint nằm trong container và không thấy gốc kho của bạn — <code>failure-threshold</code> và <code>ignored</code> bị bỏ qua <em>âm thầm</em>, quay về mặc định (ngưỡng <code>info</code>). README chỉ cách đưa tệp vào container: <code>-v "$PWD/.hadolint.yaml:/.hadolint.yaml"</code> (hoặc chạy bản cài trực tiếp với <code>--config</code>). Workflow ở mục kế làm đúng điều đó.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — <code>--ignore</code> trên dòng lệnh thay nguyên danh sách trong tệp cấu hình.</strong> README ghi: khi có <code>--ignore</code>, danh sách <code>ignored</code> trong tệp cấu hình bị bỏ qua. Bạn thêm một cờ cho tiện, và các luật đã tắt hợp pháp trong cấu hình bỗng sống lại, CI đỏ khó hiểu. Chọn một nơi duy nhất để khai báo.</p></div>
<p>Chiến lược cho kho cũ đầy lỗi: bắt đầu ngưỡng <code>error</code>, vá hết, rồi nâng <code>warning</code>, rồi mới tính tới <code>info</code>. Mỗi bậc là một PR nhỏ.</p>

<h3>Chặn trong pull request</h3>
<p>Dòng chảy: lập trình viên sửa Dockerfile → mở PR → job Hadolint chạy trong vài giây → đỏ thì không merge được (khi job là check bắt buộc).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">PR</span><span class="lz-t">Mở pull request</span><span class="lz-d">Mọi lần đẩy lên đều kích hoạt job.</span></div>
<div class="lz-step"><span class="lz-k">Job</span><span class="lz-t">Tìm mọi Dockerfile*</span><span class="lz-d"><code>find</code> rồi đưa từng tệp cho Hadolint.</span></div>
<div class="lz-step"><span class="lz-k">Cổng</span><span class="lz-t">Ngưỡng warning</span><span class="lz-d">Khoá <code>failure-threshold: warning</code> trong <code>.hadolint.yaml</code>, được mount vào container, đặt mức chặn.</span></div>
<div class="lz-step"><span class="lz-k">Merge</span><span class="lz-t">Check bắt buộc</span><span class="lz-d">Đỏ ⇒ nút merge bị khoá.</span></div>
</div>
<pre><code class="language-yaml">name: hadolint

on:
  pull_request:

permissions: {}

jobs:
  dockerfile:
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - name: Lint every Dockerfile
        run: |
          # cấu hình phải có sẵn, nếu không docker -v sẽ tạo một THƯ MỤC rỗng tên .hadolint.yaml
          test -f .hadolint.yaml || { echo "missing .hadolint.yaml"; exit 1; }
          status=0
          while IFS= read -r -d '' f; do
            echo "::group::$f"
            # mount cấu hình vào /.hadolint.yaml (cách README chỉ cho container)
            docker run --rm -i -v "$PWD/.hadolint.yaml:/.hadolint.yaml:ro" ghcr.io/hadolint/hadolint:v2.16.1 &lt; "$f" || status=1
            echo "::endgroup::"
          done &lt; &lt;(find . -name 'Dockerfile*' -not -path './node_modules/*' -print0)
          exit "$status"</code></pre>
<div class="out">hadolint.yml: khoá cấp cao = name, on, permissions, jobs
hadolint-sarif.yml: khoá cấp cao = name, on, permissions, jobs
hadolint-config.yaml: khoá cấp cao = failure-threshold, ignored
actionlint 1.7.12 trên hadolint.yml: exit 0 (không có cảnh báo)
actionlint 1.7.12 trên hadolint-sarif.yml: exit 0 (không có cảnh báo)</div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Docker và không có runner GitHub) — trên máy bạn, cần thấy:</strong> trong tab Actions của PR, mỗi Dockerfile mở thành một nhóm log; Dockerfile sạch thì xanh, Dockerfile có phát hiện từ mức warning trở lên làm bước đỏ. <strong>Đạt khi:</strong> đẩy Dockerfile <code>bad</code> lên một nhánh thử thì PR đỏ, đẩy bản <code>fixed</code> thì xanh. Phần soát cú pháp phía trên là thật (js-yaml đọc lại và actionlint 1.7.12); thẻ ảnh <code>v2.16.1</code> lấy từ trang releases ngày 09/12/2026 và đã thấy tồn tại trên ghcr.io cùng ngày — kiểm lại trước khi dùng, tốt nhất ghim cả digest. Dòng mount cấu hình làm theo ví dụ trong README, chưa chạy với Docker thật.</p></div>
<p>Vài quyết định trong tệp trên, và lý do:</p>
<ul>
<li><strong>Mount cấu hình:</strong> <code>-v "$PWD/.hadolint.yaml:/.hadolint.yaml:ro"</code> đưa tệp ở gốc kho vào đúng chỗ container tìm. Bước <code>test -f</code> ngay trên là có chủ ý: nếu tệp không tồn tại, Docker sẽ tạo một <em>thư mục</em> tên <code>.hadolint.yaml</code> và cấu hình lại bị bỏ qua. Ngưỡng nằm trong tệp, nên workflow không đặt thêm biến môi trường hay cờ <code>--ignore</code> (xem bẫy ở mục ngưỡng).</li>
<li><code>permissions: {}</code> ở đầu rồi chỉ cấp <code>contents: read</code> cho job — quyền tối thiểu (khoá này dạy kỹ ở chương 8); <code>persist-credentials: false</code> để checkout không để lại token.</li>
<li><strong>Không đặt <code>paths:</code> lọc tệp</strong> ở cấp workflow: nếu job là check bắt buộc mà bị bỏ qua vì không đụng Dockerfile, GitHub có thể treo PR chờ check không bao giờ tới. Bài <a href="/courses/github-actions/learn?lessonSlug=ga-14-1-cong-chat-luong">GitHub Actions 14.1</a> (check bắt buộc, job tổng hợp, <code>paths</code>) giải thích kỹ. Hadolint chạy vài giây nên không cần lọc.</li>
<li>Hadolint nhận Dockerfile qua stdin nên tên tệp trong báo cáo hiện là <code>-</code>; nhóm log <code>::group::</code> cho biết tệp nào.</li>
<li>Công cụ kiểm tra cũng là một thành phần của chuỗi cung ứng: ghim phiên bản của chính nó (xem <a href="/courses/devsecops/learn?lessonSlug=dso-8-2-ghim-action">bài 8.2</a> về ghim theo SHA).</li>
</ul>

<h3>Đưa phát hiện nhẹ lên tab Security (SARIF)</h3>
<p>Job ở trên chỉ nói đỏ hay xanh, trong log. Với phát hiện <code>info</code>/<code>style</code> — không đáng chặn nhưng đáng thấy — cách chuẩn là xuất <strong>SARIF</strong> (định dạng JSON chung của các máy quét, bài <a href="/courses/devsecops/learn?lessonSlug=dso-5-2-trivy-ci">5.2</a> đã dạy với Trivy): Hadolint có <code>--format sarif</code> (README liệt kê định dạng này), rồi bước <code>upload-sarif</code> đẩy lên tab Security → Code scanning của repo, nơi từng phát hiện hiện thành một mục có tệp, dòng và mã luật. Đặt ở job riêng với <code>--failure-threshold none</code>: job này chỉ <em>báo</em>, còn job ở trên mới <em>chặn</em>.</p>
<pre><code class="language-yaml">name: hadolint-sarif

on:
  pull_request:

permissions: {}

jobs:
  dockerfile-sarif:
    runs-on: ubuntu-24.04
    timeout-minutes: 10
    permissions:
      contents: read
      security-events: write
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - name: Lint to SARIF (one run for all Dockerfiles)
        run: |
          # mount cả kho (chỉ đọc) để SARIF ghi đúng đường dẫn tệp thay vì "-"
          mapfile -d '' files &lt; &lt;(find . -name 'Dockerfile*' -not -path './node_modules/*' -print0)
          docker run --rm -v "$PWD:/work:ro" -w /work ghcr.io/hadolint/hadolint:v2.16.1 &#92;
            hadolint --config /work/.hadolint.yaml --format sarif --failure-threshold none "&#36;{files[@]}" &gt; hadolint.sarif
      - uses: github/codeql-action/upload-sarif@915412ff23e8b7659517e607487dbeae018f2934 # v4.39.5
        with:
          sarif_file: hadolint.sarif
          category: hadolint</code></pre>
<ul>
<li>Mount cả kho (<code>-v "$PWD:/work:ro"</code>) và đưa đường dẫn tệp thay vì stdin, để SARIF ghi đúng tên tệp (đọc qua stdin thì tên là <code>-</code>, không trỏ được tới dòng nào).</li>
<li>Cần <code>security-events: write</code>; repo riêng tư cần bật GitHub Code Security như đã nói ở 5.2, và PR từ fork thường không có quyền ghi nên bước tải lên có thể lỗi. Nếu không dùng được, giữ nguyên chỉ job chặn — mất phần hiển thị, không mất cổng.</li>
<li>Mọi Dockerfile đi qua <strong>một</strong> lần gọi Hadolint, nên chỉ có một tệp SARIF với một run. Đừng ghi mỗi Dockerfile một tệp rồi tải cả thư mục lên cùng một <code>category</code>: từ tháng 7/2025 GitHub từ chối nhiều run trùng category và bước tải lên sẽ lỗi. SHA của action chép từ bài 5.2.</li>
</ul>
<div class="callout warn"><p><strong>Chưa chạy trong bài (không có runner GitHub, không có Code Security) — trên kho của bạn, cần thấy:</strong> sau khi PR chạy, mở Security → Code scanning rồi đặt bộ lọc <code>pr:&lt;số PR&gt;</code> (mặc định tab chỉ hiện nhánh mặc định, mà workflow này chỉ chạy trên PR; muốn thấy ở chế độ mặc định thì thêm trigger <code>push</code> cho <code>main</code>). Ở đó có các mục mang mã <code>DL…</code>. <strong>Đạt khi:</strong> một phát hiện <code>info</code> của <code>bad/Dockerfile</code> hiện trong tab đó dù job chặn không đỏ vì nó. Cú pháp workflow đã qua actionlint (xem output ở trên).</p></div>

<h3>Chạy thử 3: những thứ Hadolint không thấy</h3>
<p>Hadolint đọc chữ trong Dockerfile. Nó không biết nội dung thư mục dựng, không biết ảnh chạy được hay không, không biết thư viện bên trong có lỗ hổng. Demo: Dockerfile chỉ gồm <code>COPY . .</code> và <code>CMD</code> dạng mảng — Hadolint không có gì để nói. Nhưng thư mục dựng chứa một <code>.env</code> với khoá giả, sinh ra lúc chạy (không nằm trong mã nguồn):</p>
<pre><code class="language-bash">gitleaks dir ./ngu-canh-dung --no-banner --redact</code></pre>
<div class="out">MÔ PHỎNG phần dựng ảnh (chỉ sao chép thư mục); hadolint-sim và gitleaks 8.30.1 là chạy thật/mô phỏng như đã ghi
hadolint-sim trên Dockerfile: exit 0, 0 phát hiện
KHÔNG có .dockerignore: gitleaks exit 1, 2 phát hiện — generic-api-key ở .env:2, aws-access-token ở .env:1
CÓ .dockerignore chứa .env: gitleaks exit 0, 0 phát hiện</div>
<p>(Phần "dựng ảnh" ở đây chỉ là sao chép thư mục — không Docker — và Hadolint là bản mô phỏng; gitleaks 8.30.1 là thật, quét thư mục với <code>--redact</code> để không in bí mật.) Kết luận: Hadolint báo 0 phát hiện, nhưng nếu thư mục dựng có <code>.env</code> thì <code>gitleaks</code> thấy hai phát hiện; thêm <code>.dockerignore</code> chứa <code>.env</code> thì sạch. Linter Dockerfile <em>và</em> máy quét bí mật <em>và</em> <code>.dockerignore</code> — ba lớp, mỗi lớp một việc.</p>
<table><thead><tr><th>Rủi ro</th><th>Hadolint</th><th>Ai bắt</th></tr></thead><tbody>
<tr><td>Thói quen xấu trong Dockerfile (tag, ADD, pipe)</td><td>Có</td><td>Hadolint</td></tr>
<tr><td>Thiếu <code>USER</code></td><td>Có thể không (tự kiểm)</td><td>Máy quét cấu hình, bài 5.3</td></tr>
<tr><td>Bí mật bị COPY vào ảnh</td><td>Không</td><td>gitleaks + <code>.dockerignore</code></td></tr>
<tr><td>Lỗ hổng của thư viện/ảnh nền</td><td>Không</td><td>Trivy, bài 5.2</td></tr>
<tr><td>Ảnh dựng xong nhưng không chạy được</td><td>Không</td><td>Kiểm thử chạy thật (smoke test)</td></tr>
</tbody></table>
<div class="note-ct"><p>Hàng cuối chính là sự cố thật của cuongthai.com ngày 18/08/2026: dựng ảnh backend bằng nhầm Dockerfile (nền Alpine/musl nhưng engine Prisma bản glibc) ⇒ build xanh, đẩy xanh, tráo xanh, rồi backend khởi động lại vô tận và API chết 502 khoảng bảy phút. Đó vẫn là một Dockerfile hợp lệ về cú pháp; linter đọc chữ, không chạy ảnh. Cách sửa của bạn là chốt kiểm trước khi đẩy; về cái bẫy musl xem <a href="/courses/docker/learn?lessonSlug=dk-6-2-chon-anh-nen">Docker 6.2</a>.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thêm Hadolint xong tưởng "ảnh đã được kiểm".</strong> Hadolint kiểm <em>tệp công thức</em>, không kiểm <em>món ăn</em>. Cổng đúng là chuỗi: Hadolint (công thức) → gitleaks (đừng bỏ bí mật vào) → dựng → Trivy (thành phần) → chạy thử (ăn thử).</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li><strong>Ngày đầu intern:</strong> bạn nhận PR đỏ vì <code>DL3006</code> hay <code>DL3020</code>. Việc cần làm là đọc mã luật, mở trang wiki của luật (Hadolint có một trang cho mỗi mã), sửa, không tắt luật. Hỏi người duyệt trước khi thêm <code>ignore</code>.</li>
<li><strong>Cấu hình tập trung:</strong> một <code>.hadolint.yaml</code> chuẩn của công ty, mỗi kho chép hoặc kế thừa, và pipeline <strong>mount</strong> nó vào container (không mount thì tệp bị bỏ qua); thay đổi file này cần người của nhóm bảo mật duyệt (CODEOWNERS).</li>
<li><strong>Chặn lỗi nặng, nhắc lỗi nhẹ:</strong> ngưỡng warning chặn merge; info/style hiện trong tab Code scanning nhờ xuất SARIF (mục trên). Ngoại lệ có lý do, người duyệt, và ngày xem lại.</li>
<li><strong>Dự án outsourcing:</strong> checklist bảo mật của khách thường hỏi "ảnh có chạy root không", "ảnh nền có ghim không". Báo cáo Hadolint lưu từ pipeline là một mảnh bằng chứng cho các câu hỏi đó, nhưng chỉ chứng minh phần công cụ nhìn thấy được.</li>
<li><strong>Cùng ý trên nền khác:</strong> trong Jenkins/GitLab CI/Azure DevOps bạn chạy đúng lệnh <code>hadolint</code> ở một bước; khác nhau chỉ ở cú pháp pipeline (khoá jenkins-gitlab-ci sẽ học kỹ).</li>
</ul>

<h3>cuongthai.com hôm nay, và khi nào chưa cần</h3>
<p>Hiện tại ảnh của cuongthai.com được dựng ở máy nhà rồi đẩy lên registry; một mình bạn viết Dockerfile, đọc từng dòng trước khi dựng, và sự cố 18/08 không phải do cú pháp. Với một VPS và một người, <code>hadolint Dockerfile</code> chạy tay trước khi dựng đã là phần lớn giá trị, và rất rẻ. Cơ chế PR bắt buộc đáng làm khi: có từ hai người cùng sửa Dockerfile, hoặc nhiều dịch vụ/kho, hoặc khách hàng đòi bằng chứng. Khoá sẽ ghép Hadolint vào pipeline LabFlow ở <a href="/courses/devsecops/learn?lessonSlug=dso-11-2-xay">bài 11.2</a>.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1. (Intern/fresher) "Hadolint là gì, khác Trivy chỗ nào?"</strong> Mẫu: Hadolint là linter đọc Dockerfile, chưa dựng ảnh, bắt thói quen xấu; Trivy quét thành phần bên trong ảnh để tìm lỗ hổng đã biết. Đào sâu: "Hadolint xanh thì ảnh an toàn chưa?" — chưa, nó không thấy bí mật bị COPY vào hay lỗ hổng thư viện. Lỗi hay gặp: nói hai công cụ "giống nhau".</p>
<p><strong>2. (Intern/fresher) "Vì sao không dùng <code>FROM node:latest</code>?"</strong> Mẫu: <code>latest</code> trôi, build hôm nay và build tuần sau có thể khác ảnh; khó tái lập và khó truy lỗi. Đào sâu: "tag cụ thể đã đủ chưa?" — chưa, tag di chuyển; digest cố định nhưng phải có bot nâng. Lỗi hay gặp: nghĩ ghim là luôn tốt mà quên chi phí không nhận bản vá.</p>
<p><strong>3. (1–2 năm) "<code>ADD</code> khác <code>COPY</code> thế nào, và vì sao Hadolint coi là error?"</strong> Mẫu: <code>ADD</code> còn tải URL và tự giải nén tệp nén cục bộ — hành vi ngầm; <code>COPY</code> chỉ chép. Đào sâu: "khi nào <code>ADD</code> là đúng?" — giải nén tar cục bộ. Lỗi hay gặp: không nhắc rủi ro tải URL không kiểm băm.</p>
<p><strong>4. (1–2 năm) "Vì sao <code>curl … | sh</code> trong <code>RUN</code> bị cảnh báo?"</strong> Mẫu: đường ống lấy mã thoát của lệnh cuối; lỗi của <code>curl</code> bị nuốt; sửa bằng <code>SHELL ["/bin/bash","-o","pipefail","-c"]</code>; thêm nữa là rủi ro chạy mã tải về (Codecov 2021). Lỗi hay gặp: chỉ nói "cho đẹp".</p>
<p><strong>5. (3+ năm) "Thiết kế việc kiểm Dockerfile cho 40 kho."</strong> Mẫu: cấu hình trung tâm, ngưỡng nâng dần, ngoại lệ có lý do + người duyệt + hạn, báo cáo gom lại, đo số phát hiện theo thời gian; kèm kiểm thử chạy thật vì linter không thấy lỗi chạy. Đào sâu: "làm sao tránh người ta tắt hết luật?" — duyệt thay đổi cấu hình, kiểm ngoại lệ bằng máy. Lỗi hay gặp: chặn tất cả mức ngay ngày đầu rồi bị cả đội phớt lờ.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Tạo thư mục thử, chép Dockerfile <code>bad</code> ở trên vào <code>bad/Dockerfile</code> và bản sửa vào <code>fixed/Dockerfile</code>.</li>
<li>Chạy Hadolint thật trên <code>bad/Dockerfile</code> (lệnh docker ở mục cài đặt). Đối chiếu từng mã với bảng trong bài: mã nào bài có mà bản thật không báo, hoặc ngược lại? Ghi lại — đó là chỗ mô phỏng khác thật.</li>
<li>Chạy bản thật trên <code>user-none</code> (lấy bản <code>fixed</code> rồi xoá dòng <code>USER node</code>) và ghi lại: có DL3002 hay không? Đây là câu hỏi tôi chưa trả lời được.</li>
<li>Chép <code>hadolint.yml</code> vào <code>.github/workflows/</code> và <code>hadolint-config.yaml</code> thành <code>.hadolint.yaml</code> ở gốc của một kho thử, mở PR đưa <code>bad/Dockerfile</code> vào, thấy PR đỏ; sửa theo <code>fixed/Dockerfile</code> rồi thấy xanh.</li>
</ol><p><strong>Đạt khi:</strong> bạn có bảng đối chiếu "mô phỏng vs thật" và một PR từ đỏ sang xanh.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Linter (máy soi lỗi tĩnh)</span><span class="v">Đọc mã mà không chạy, báo thói quen xấu và lỗi tiềm ẩn.</span></div>
<div class="kv"><span class="k">Hadolint</span><span class="v">Linter riêng cho Dockerfile; luật mã <code>DLxxxx</code>, thêm <code>SCxxxx</code> từ ShellCheck.</span></div>
<div class="kv"><span class="k">ShellCheck</span><span class="v">Linter cho script shell; Hadolint dùng nó cho các dòng <code>RUN</code>.</span></div>
<div class="kv"><span class="k">Failure threshold (ngưỡng chặn)</span><span class="v">Mức độ thấp nhất làm công cụ thoát với mã lỗi.</span></div>
<div class="kv"><span class="k">Pin (ghim)</span><span class="v">Ghi cụ thể phiên bản/digest để mỗi lần dựng ra cùng một thứ.</span></div>
<div class="kv"><span class="k">Digest (dấu vân tay ảnh)</span><span class="v">Chuỗi <code>sha256:…</code> xác định đúng một ảnh, khác với tag có thể di chuyển.</span></div>
<div class="kv"><span class="k">Pipefail</span><span class="v">Tuỳ chọn shell làm đường ống thất bại khi bất kỳ lệnh nào trong đó thất bại.</span></div>
<div class="kv"><span class="k">.dockerignore</span><span class="v">Danh sách tệp không đưa vào ngữ cảnh dựng, nên không lọt vào <code>COPY . .</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Hadolint đọc chữ trong Dockerfile và ShellCheck đọc các dòng <code>RUN</code>; nó nhanh, nhưng không chạy gì.</li>
<li>Ghim có bốn bậc (không tag, <code>latest</code>, tag cụ thể, digest); Hadolint ép tới bậc ba, bậc bốn là chính sách đội.</li>
<li><code>ADD</code> có hành vi ngầm (tải URL, giải nén) nên mặc định dùng <code>COPY</code>; script tải từ internet phải ghim hoặc kiểm băm.</li>
<li>Đường ống trong <code>RUN</code> cần <code>pipefail</code>; ShellCheck bắt thêm lỗi như <code>rm -rf $VAR/*</code>.</li>
<li>Ngưỡng chặn nên bắt đầu ở error rồi nâng dần; ngoại lệ phải có lý do và người duyệt.</li>
<li>Hadolint không thấy bí mật bị COPY, lỗ hổng thư viện hay ảnh không chạy được — cần gitleaks, Trivy và smoke test.</li>
</ul>
<p>📌 Đọc thêm từ nguồn chính thức:</p>
<a class="link-card" href="https://github.com/hadolint/hadolint" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Hadolint — README và bảng luật</span><span class="lc-sub">Cờ dòng lệnh, tệp cấu hình, cú pháp ngoại lệ và danh sách luật DL — nguồn để đối chiếu với bài.</span></span>
</a>
<a class="link-card" href="https://shellcheck.net/" target="_blank" rel="noopener">
  <span class="lc-ico">🐚</span>
  <span class="lc-body"><span class="lc-title">ShellCheck</span><span class="lc-sub">Dán một đoạn shell để xem từng mã SC giải thích gì.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">Codecov — thông báo bảo mật</span><span class="lc-sub">Bài học về script tải từ internet chạy trong CI.</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">gitleaks</span><span class="lc-sub">Máy quét bí mật dùng trong demo ranh giới.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.5 — 🧪 Lab 5: a container and IaC gate that fails closed + 🛠 Project milestone 5|||5.5 — 🧪 Lab 5: cổng container và IaC biết đóng khi không quyết được + 🛠 Mốc dự án 5",
      slug: "dso-5-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Lab chương 5: ráp quét ảnh, Dockerfile, compose và plan hạ tầng thành một cổng có ngoại lệ có hạn, chấm bằng 25 tình huống, rồi áp vào dự án của bạn.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.5 · 🧪 Lab 5 + 🛠 Project milestone 5</span>
<h2>One gate for the image, the Dockerfile, compose and the plan: block the right things, and close when it cannot tell</h2>
<p class="lead">The four earlier lessons of this chapter taught the tools one by one. This lab makes you assemble them into ONE gate for LabFlow: read the image scan report, the Dockerfile, <code>docker-compose.yml</code> and the infrastructure plan, then answer "pass, block, or cannot decide". At the end you repeat the work on your own project.</p>
<p>Set aside one long evening or two short ones. You need Node.js 22 or newer, Git and a bash-style terminal (macOS, Linux, or WSL2 on Windows). You need the <code>js-yaml</code> package, version 4, installed in the <code>dso-lab</code> folder you made in <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">lab setup lesson 0.1</a>: that lesson does not install it, so run <code>cd dso-lab &amp;&amp; npm install js-yaml@4.2.0</code> now. The lab itself needs no Docker, no Terraform and no network. The result boxes are output measured on the authoring machine (macOS arm64, Node 26.8.1, Git 2.51.1, Terraform 1.5.7, actionlint 1.7.12, ShellCheck 0.11.0). Your machine will differ in paths and wherever a date or time appears.</p>
<div class="callout warn"><p><strong>All data in this lab is invented.</strong> The <code>demo-*</code> packages, the <code>DEMO-2026-*</code> advisories, the domain <code>registry.example.invalid</code> and the image digests do not exist. <code>gate.mjs</code> is code written for learning, NOT Trivy, Hadolint or Checkov; the rule codes (<code>DF-USER</code>, <code>CP-PORT</code>…) are this lab's own. The image report keeps the field names of Trivy's JSON (already used in lesson 5.1), and <code>plan.json</code> is a shortened form of <code>terraform show -json</code>.</p></div>

<h3>Context: "all four lessons are green, so why is the customer still asking?"</h3>
<p>This story is hypothetical. You are an intern DevOps in your first week on an outsourcing project (a company that builds software for a client). The team already has images scanned (5.2), IaC scanned (5.3) and the Dockerfile checked (5.4). One tool per step, one green tick per step. Before the handover, the client sends a security questionnaire: do containers run as root, is the database exposed to the outside, which exceptions are still in force and who signed them. Your mentor says: "Don't hand me four green ticks. Hand me one gate where I can answer each question."</p>
<p>Think of the checklist a workshop fills in before handing a car to a customer. The mechanic does not just admire the shiny paint. They check the brakes, the tyres, the lights, and if a gauge is broken they do not sign "pass", they write "could not measure". The gate in this lab has exactly three outcomes: <strong>0</strong> (pass), <strong>1</strong> (block), <strong>2</strong> (could not measure, and therefore not allowed through either).</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/docker/learn?lessonSlug=dk-6-5-quet-chuoi-cung-ung">Docker 6.5 — Scanning vulnerabilities, SBOM and the supply chain</a> and the four earlier lessons of this chapter: a scanner compares what is in the image with a register of published vulnerabilities, and the number it prints is not yet a decision. This lab does not re-teach how to run each tool; it makes you write the <em>decision</em> part yourself, with clear rules, with deadlines, and robust against being tested.</p></div>
<table><thead><tr><th>Lesson</th><th>Key idea</th><th>Used in the lab</th></tr></thead><tbody>
<tr><td><a href="/courses/devsecops/learn?lessonSlug=dso-5-1-neu-da-hoc-docker">5.1</a></td><td>A policy gate has four outcomes; exceptions must expire; a missing report closes the gate</td><td>Image rules, the exception register, exit code 2</td></tr>
<tr><td><a href="/courses/devsecops/learn?lessonSlug=dso-5-2-trivy-ci">5.2</a></td><td>Block level by severity and by "is a fix available"; swallowed exit codes</td><td>The <code>block</code>/<code>warn</code> tables in the policy</td></tr>
<tr><td><a href="/courses/devsecops/learn?lessonSlug=dso-5-3-iac">5.3</a></td><td>Scanning IaC on the plan; rules for compose; exception registers with deadlines</td><td>The <code>CP-*</code> and <code>PL-*</code> rules</td></tr>
<tr><td><a href="/courses/devsecops/learn?lessonSlug=dso-5-4-dockerfile">5.4</a></td><td>USER, version pinning, ADD, pipelines inside RUN; the limits of a linter</td><td>The <code>DF-*</code> rules</td></tr>
</tbody></table>
<p>A quick reminder of words you will meet constantly. A <strong>plan</strong> is what <code>terraform plan</code> prints before doing anything for real; its JSON form is for machines. <strong>Compose</strong> is the <code>docker-compose.yml</code> file that declares containers running together. A <strong>digest</strong> (the hash of an image) is different from a tag: a tag such as <code>1.4.0</code> can be moved to another image, a digest is bound to exactly one image. <strong>Fail closed</strong> is the principle that when there is not enough data to decide, you do not let it through.</p>

<h3>Lab map: one gate, four stages</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Stage 1</span><span class="lz-t">Read the inputs</span><span class="lz-d">Policy, image report, plan, exceptions. Missing, broken, or not matching the image about to be released: stop with exit code 2.</span></div>
<div class="lz-step"><span class="lz-k">Stage 2</span><span class="lz-t">Inspect the image</span><span class="lz-d">Each vulnerability becomes BLOCK or WARN by severity, by fix availability and by a still-valid exception.</span></div>
<div class="lz-step"><span class="lz-k">Stage 3</span><span class="lz-t">Inspect three config files</span><span class="lz-d">Dockerfile, compose, plan. Every rule has its own code so a blocked person can look it up.</span></div>
<div class="lz-step"><span class="lz-k">Stage 4</span><span class="lz-t">Exit code</span><span class="lz-d">0 pass, 1 block, 2 cannot decide. CI reads this number, not the text.</span></div>
</div>
<p>Where does the gate sit in LabFlow's pipeline? The diagram shows two places: on the pull request (block before merging) and right before release (block before swapping the running version). One gate, two moments; why both are needed becomes clear in lesson <a href="/courses/devsecops/learn?lessonSlug=dso-9-2-cong">9.2</a>.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Your machine</div><div class="lz-nsub">Run the gate as one command, see the problem in seconds, spend no CI run.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Pull request</div><div class="lz-nsub">The gate runs with the code and policy of the base branch. A required check: not green, no merge.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Main branch: build and push the image</div><div class="lz-nsub">Only from here is there a real digest; the image gate runs on EXACTLY the digest that will be released.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Before swapping the running version</div><div class="lz-nsub">The gate runs one last time; red or "cannot decide" means the old version keeps running.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Nightly rescan</div><div class="lz-nsub">The image does not change, but the vulnerability register changes every day (lessons 5.1, 5.2).</div></div></div>
</div>

<h3>See it first: what a real plan JSON looks like</h3>
<p>Before writing rules for the plan, look at a real plan. The lab uses <strong>real Terraform</strong> (version 1.5.7 on the authoring machine) but only with the built-in <code>terraform_data</code> resource (no cloud provider, no network) and a local module. <code>terraform_data</code> only stores the values you give it, so for learning it can stand in for a "firewall rule": all we need to see is how the plan JSON is organised. This part is optional and needs Terraform; without it, just read the output. Two configuration files, saved as <code>lab5/tf-that/main.tf</code> and <code>lab5/tf-that/modules/net/main.tf</code>:</p>
<pre><code class="language-text">variable "ssh_cidr" {
  type    = string
  default = "0.0.0.0/0"
}

module "net" {
  source   = "./modules/net"
  ssh_cidr = var.ssh_cidr
}

resource "terraform_data" "web" {
  input = {
    from_port   = 443
    to_port     = 443
    cidr_blocks = ["0.0.0.0/0"]
  }
}</code></pre>
<pre><code class="language-text">variable "ssh_cidr" {
  type = string
}

resource "terraform_data" "ssh" {
  input = {
    from_port   = 22
    to_port     = 22
    cidr_blocks = [var.ssh_cidr]
  }
}</code></pre>
<p>The script below (<code>lab5/01-plan-that.mjs</code>) runs <code>terraform init</code>, <code>plan</code> and <code>show -json</code>, prints two regions of the plan JSON, then runs <code>apply</code>, removes the module from the source and plans again to show a delete action:</p>
<pre><code class="language-javascript">// REAL terraform 1.5.7 produces the plan JSON; only terraform_data + a local module (no network).
// Goal: see for yourself where a module's resources sit in the plan JSON, and what a "delete" action looks like.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const work = path.resolve(import.meta.dirname, 'tmp/tf01');
fs.rmSync(work, { recursive: true, force: true });
fs.cpSync(path.resolve(import.meta.dirname, 'tf-that'), work, { recursive: true });
const env = { ...process.env, CHECKPOINT_DISABLE: '1', TF_IN_AUTOMATION: '1', TF_DATA_DIR: &#96;&#36;{work}/.tfdata&#96; };
const tf = (...a) =&gt; execFileSync('terraform', [...a, ...(a[0] === 'show' || a[0] === 'fmt' ? [] : ['-no-color'])].filter(Boolean), { cwd: work, env, encoding: 'utf8' });
const show = () =&gt; JSON.parse(tf('show', '-json', 'plan.bin'));

tf('init', '-input=false');
tf('plan', '-input=false', '-out=plan.bin');
let plan = show();
console.log('terraform', plan.terraform_version);
console.log('planned_values.root_module.resources     :', plan.planned_values.root_module.resources.map((r) =&gt; r.address));
console.log('planned_values.root_module.child_modules :', plan.planned_values.root_module.child_modules?.map((m) =&gt; &#96;&#36;{m.address} -&gt; &#36;{m.resources.map((r) =&gt; r.address)}&#96;));
for (const rc of plan.resource_changes) {
  console.log(&#96;resource_changes: &#36;{rc.address} actions=&#36;{JSON.stringify(rc.change.actions)} after.input.cidr_blocks=&#36;{JSON.stringify(rc.change.after.input.cidr_blocks)} after_unknown=&#36;{JSON.stringify(rc.change.after_unknown)}&#96;);
}

tf('apply', '-input=false', '-auto-approve', 'plan.bin');
// remove module net from the configuration and plan again: the old resource must be deleted
fs.writeFileSync(&#96;&#36;{work}/main.tf&#96;, fs.readFileSync(&#96;&#36;{work}/main.tf&#96;, 'utf8').replace(/module "net" &#92;{[&#92;s&#92;S]*?&#92;n&#92;}&#92;n&#92;n/, ''));
tf('plan', '-input=false', '-out=plan2.bin');
plan = JSON.parse(tf('show', '-json', 'plan2.bin'));
console.log('--- sau khi gỡ module net khỏi mã nguồn');
for (const rc of plan.resource_changes) {
  console.log(&#96;resource_changes: &#36;{rc.address} actions=&#36;{JSON.stringify(rc.change.actions)} before.input.cidr_blocks=&#36;{JSON.stringify(rc.change.before?.input?.cidr_blocks)} after=&#36;{JSON.stringify(rc.change.after)}&#96;);
}
console.log('terraform fmt -check:', (() =&gt; { try { execFileSync('terraform', ['fmt', '-check', '-recursive'], { cwd: path.resolve(import.meta.dirname, 'tf-that'), env, encoding: 'utf8' }); return 'sạch'; } catch (e) { return 'lệch ' + e.stdout; } })());</code></pre>
<div class="out">terraform 1.5.7
planned_values.root_module.resources     : [ 'terraform_data.web' ]
planned_values.root_module.child_modules : [ 'module.net -&gt; module.net.terraform_data.ssh' ]
resource_changes: terraform_data.web actions=["create"] after.input.cidr_blocks=["0.0.0.0/0"] after_unknown={"id":true,"input":{"cidr_blocks":[false]},"output":true}
resource_changes: module.net.terraform_data.ssh actions=["create"] after.input.cidr_blocks=["0.0.0.0/0"] after_unknown={"id":true,"input":{"cidr_blocks":[false]},"output":true}
--- sau khi gỡ module net khỏi mã nguồn
resource_changes: terraform_data.web actions=["no-op"] before.input.cidr_blocks=["0.0.0.0/0"] after={"id":"15033fbd-eafe-fe73-71da-752fc22716a8","input":{"cidr_blocks":["0.0.0.0/0"],"from_port":443,"to_port":443},"output":{"cidr_blocks":["0.0.0.0/0"],"from_port":443,"to_port":443},"triggers_replace":null}
resource_changes: module.net.terraform_data.ssh actions=["delete"] before.input.cidr_blocks=["0.0.0.0/0"] after=null
terraform fmt -check: sạch</div>
<p>Remember four things, because the <code>PL-*</code> rules depend on them. <strong>One:</strong> a module's resources are <em>not</em> in <code>planned_values.root_module.resources</code>; they are under <code>child_modules</code>, while <code>resource_changes</code> is a flat list that includes <code>module.net.terraform_data.ssh</code>. <strong>Two:</strong> each entry has <code>change.actions</code> (<code>create</code>, <code>no-op</code>, <code>delete</code>…). A bad resource whose action is <code>delete</code> is about to <em>disappear</em>; blocking it is a false alarm. <strong>Three:</strong> on delete, <code>after</code> is <code>null</code>; code that reads <code>after.input</code> will crash. <strong>Four:</strong> <code>after_unknown</code> marks values not known at plan time (here <code>id</code> and <code>output</code>); a rule built on an unknown value cannot say "safe".</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — reading only <code>planned_values.root_module.resources</code> and thinking you saw everything.</strong> In the output above that list holds only <code>terraform_data.web</code>. The port 22 open to every address lives in module <code>net</code> and would slip through. How to avoid it: walk <code>resource_changes</code> (the flat list) and read <code>change.actions</code> to know what is about to be created or changed.</p></div>
<p>The sample project's plan in the lab uses the type <code>aws_security_group</code> (a set of AWS firewall rules) with the same frame <code>resource_changes[].change.{actions,after,after_unknown}</code>; only the inside of <code>after</code> is my own shortening. When you work with a real plan, check the provider's real field names in its documentation.</p>

<h3>Task and requirements</h3>
<p>The command that runs the gate is <code>node gate.mjs &lt;app-folder&gt; &lt;date YYYY-MM-DD&gt;</code>. The date is passed in from outside so results can be repeated. Write it to meet ten requirements:</p>
<ol>
<li><strong>Cannot decide → exit 2.</strong> A missing file, broken JSON, a <code>SchemaVersion</code> other than 2, a report missing a class (<code>Class</code>) that the policy demands in <code>requireClasses</code> (the lab's sample image demands <code>os-pkgs</code> and <code>lang-pkgs</code>), or <code>Metadata.RepoDigests</code> not containing the image named in <code>RELEASE.json</code> (a report for a different image).</li>
<li><strong>Image block levels from the policy:</strong> a vulnerability with a fix available (<code>FixedVersion</code> not empty) whose severity is in <code>block.fixable</code> is BLOCK; one with no fix yet whose severity is in <code>block.unfixed</code> is BLOCK; one in <code>warn.unfixed</code> is WARN.</li>
<li>An <strong>exception</strong> lowers BLOCK to WARN only if it matches BOTH the vulnerability ID and the package name, and <code>created ≤ today ≤ expires</code>. Once expired, BLOCK returns, with a note "exception has expired".</li>
<li><strong>A broken exception register → exit 2:</strong> missing one of <code>id, pkg, reason, owner, approvedBy, created, expires</code>, a bad date, or <code>expires − created</code> above <code>maxExceptionDays</code> (30 days).</li>
<li><strong>Dockerfile, DF-PIN:</strong> a <code>FROM</code> with no tag or with the tag <code>latest</code> is BLOCK; a tag without a pinned digest is WARN. Skip <code>scratch</code> and stage names.</li>
<li><strong>Dockerfile, DF-USER:</strong> the last user of the <em>final</em> stage must not be root (<code>root</code> or <code>0</code>), and must exist. A <code>USER node</code> in an earlier stage does not rescue the later stage, unless the later stage is built directly on it (<code>FROM build</code>).</li>
<li><strong>Dockerfile, the other rules:</strong> <code>ADD</code> from a URL is BLOCK (<code>DF-ADD</code>); other <code>ADD</code> is WARN; <code>curl</code>/<code>wget</code> piped straight into <code>sh</code>/<code>bash</code> is BLOCK (<code>DF-PIPE</code>); an <code>ENV</code>/<code>ARG</code> whose name contains a word from <code>secretNames</code> and whose value is written literally is BLOCK (<code>DF-SECRET</code>).</li>
<li><strong>Compose:</strong> <code>privileged: true</code> (<code>CP-PRIV</code>), mounting <code>docker.sock</code> (<code>CP-SOCK</code>), a database port from <code>dbPorts</code> not bound to <code>127.0.0.1</code> (<code>CP-PORT</code>), and a password written literally in <code>environment</code> (<code>CP-SECRET</code>) are all BLOCK. A value like <code>&#36;{NAME}</code> is a reference, not a literal. <code>image:</code> follows rule <code>CP-PIN</code>, the same as DF-PIN.</li>
<li><strong>Plan:</strong> look only at entries whose action is <code>create</code> or <code>update</code>. A security group opening a port other than 80 and 443 to <code>0.0.0.0/0</code> is BLOCK (<code>PL-OPEN</code>), even inside a module. An ingress rule with <code>after_unknown</code> is WARN (<code>PL-UNKNOWN</code>).</li>
<li><strong>Output:</strong> one line per finding: <code>BLOCK|WARN</code>, the subject, the rule code, the reason. The last line is <code>=&gt; N blocking, M warnings</code>. Exit 1 if N &gt; 0. The grader reads exactly this shape.</li>
</ol>
<p>The 30 days, the list of database ports and the list of secret keywords are this lab's choices, not a universal standard; real teams set their own and write them in the policy. Reading <code>docker-compose.yml</code> with <code>js-yaml</code> (instead of searching for text) is deliberate: YAML can write the same thing in several ways (for example <code>ports</code> as a string or as an object).</p>
<div class="callout warn"><p><strong><code>requireClasses</code> is set per image, it is not a fixed rule for every image.</strong> The lab demands both <code>os-pkgs</code> and <code>lang-pkgs</code> because the sample image has both an operating system and a Node lockfile. But a Result exists only when Trivy finds something to scan in that class: a <code>scratch</code> image holding only one binary has no OS packages, so there is no <code>os-pkgs</code> Result (Google’s distroless images are different: Trivy does detect the packages pre-installed in them); an image with no Node lockfile has no <code>lang-pkgs</code>. Demanding both for every image makes the gate permanently red (exit 2) even when the report is perfectly valid. How to set it: look at the base of your Dockerfile. An Alpine or Debian base with <code>npm ci</code> ⇒ demand both; a static app with no lockfile ⇒ drop <code>lang-pkgs</code>; if each service has a different image, each image gets its own <code>requireClasses</code>. The authoring machine did not check this Trivy behaviour (see the "not run" note in Milestone 5), so look at your real file.</p>
<p><strong>Self-check question:</strong> <em>which Results does my image have, and what <code>Class</code> is each?</em> Answer it with one command on your real report:</p>
<pre><code class="language-bash">jq '[.Results[] | {Class, Type, Target}]' app/scan/image.json</code></pre></div>

<h3>Starter code 1: build the sample project</h3>
<p>Create a folder <code>lab5/</code> inside <code>dso-lab/</code>, and inside it a folder <code>khoi-dau/</code>. Save the file below as <code>lab5/tao-du-lieu.mjs</code>. This single file generates the whole project: Dockerfile, compose, plan, image report and policy. Run with <code>--sach</code> it produces the fixed version, which the grader uses as a base.</p>
<pre><code class="language-javascript">// Builds the sample project of Lab 5. Usage:
//   node tao-du-lieu.mjs &lt;dest&gt;           # the version WITH FAULTS (for you to fix)
//   node tao-du-lieu.mjs &lt;dest&gt; --sach    # the clean version (the grader uses it as a base)
// All data is invented: demo-* packages, DEMO-2026-* advisories, .invalid domains.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const [dest, flag] = process.argv.slice(2);
if (!dest) { console.error('thiếu thư mục đích'); process.exit(2); }
const sach = flag === '--sach';
const write = (rel, text) =&gt; {
  const p = path.join(dest, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, typeof text === 'string' ? text : JSON.stringify(text, null, 2) + '&#92;n');
};
// fake digest: the hash of a string. A real digest is the hash of the image manifest.
const fakeDigest = (s) =&gt; 'sha256:' + crypto.createHash('sha256').update(s).digest('hex');
const IMAGE = 'registry.example.invalid/labflow-api';
const digest = fakeDigest('labflow-api 1.4.0');
const NODE = 'node:22.12.0-alpine@' + fakeDigest('node 22.12.0-alpine');

// 1) Dockerfile
write('Dockerfile', sach
  ? &#96;FROM &#36;{NODE} AS build
WORKDIR /src
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts
COPY src ./src

FROM &#36;{NODE} AS run
WORKDIR /app
COPY --from=build --chown=node:node /src /app
USER node
CMD ["node", "src/server.js"]
&#96;
  : &#96;FROM node:latest AS build
ENV DB_PASSWORD=hunter2
ADD https://downloads.example.invalid/tool.tar.gz /opt/
RUN curl -fsSL https://downloads.example.invalid/setup.sh | sh
WORKDIR /src
COPY package.json package-lock.json ./
RUN npm ci
COPY src ./src
USER node

FROM node:22
WORKDIR /app
COPY --from=build /src /app
CMD ["node", "src/server.js"]
&#96;);

// 2) docker-compose.yml
write('docker-compose.yml', sach
  ? &#96;services:
  api:
    image: &#36;{IMAGE}:1.4.0
    ports:
      - "8080:8080"
    environment:
      DATABASE_URL: &#92;&#36;{DATABASE_URL}
  db:
    image: postgres:17.2
    ports:
      - "127.0.0.1:5432:5432"
    environment:
      POSTGRES_PASSWORD: &#92;&#36;{POSTGRES_PASSWORD}
&#96;
  : &#96;services:
  api:
    image: &#36;{IMAGE}:latest
    privileged: true
    ports:
      - "8080:8080"
    volumes:
      - /var/run/docker.sock:/var/run/docker.sock
  db:
    image: postgres:17.2
    ports:
      - "5432:5432"
    environment:
      POSTGRES_PASSWORD: hunter2
&#96;);

// 3) plan.json — shortened, in the shape of "terraform show -json" (resource_changes[].change.{actions,after,after_unknown})
const sg = (address, cidr, port) =&gt; ({
  address, type: 'aws_security_group', name: address.split('.').pop(),
  change: { actions: ['create'], after: { ingress: [{ from_port: port, to_port: port, protocol: 'tcp', cidr_blocks: [cidr] }] }, after_unknown: { id: true } },
});
write('infra/plan.json', {
  format_version: '1.2',
  resource_changes: sach
    ? [sg('aws_security_group.web', '0.0.0.0/0', 443), sg('module.net.aws_security_group.ssh', '10.0.0.0/16', 22)]
    : [sg('aws_security_group.web', '0.0.0.0/0', 443), sg('module.net.aws_security_group.ssh', '0.0.0.0/0', 22)],
});

// 4) image scan report — same field names as Trivy's JSON (SchemaVersion 2)
const vuln = (id, pkg, ver, fixed, sev) =&gt; ({ VulnerabilityID: id, PkgName: pkg, InstalledVersion: ver, FixedVersion: fixed, Severity: sev });
write('scan/image.json', {
  SchemaVersion: 2,
  ArtifactName: &#96;&#36;{IMAGE}:1.4.0&#96;,
  Metadata: { OS: { Family: 'demo-os', Name: '12' }, RepoDigests: [&#96;&#36;{IMAGE}@&#36;{digest}&#96;] },
  Results: [
    { Target: 'demo-os', Class: 'os-pkgs', Vulnerabilities: sach ? [vuln('DEMO-2026-0203', 'demo-tar', '1.34.0', '', 'MEDIUM')] : [vuln('DEMO-2026-0201', 'demo-libssl', '3.0.1', '3.0.2', 'CRITICAL'), vuln('DEMO-2026-0202', 'demo-zlib', '1.2.0', '', 'CRITICAL')] },
    { Target: 'Node.js', Class: 'lang-pkgs', Vulnerabilities: sach ? [] : [vuln('DEMO-2026-0204', 'demo-pdf', '2.0.0', '2.1.0', 'HIGH')] },
  ],
});
write('RELEASE.json', { image: &#96;&#36;{IMAGE}@&#36;{digest}&#96; });

// 5) policy + exception register
write('policy/policy.json', {
  block: { fixable: ['CRITICAL', 'HIGH'], unfixed: ['CRITICAL'] },
  warn: { unfixed: ['HIGH'] },
  requireClasses: ['os-pkgs', 'lang-pkgs'],
  dbPorts: [5432, 6379, 3306, 27017],
  secretNames: ['PASSWORD', 'SECRET', 'TOKEN', 'API_KEY'],
  maxExceptionDays: 30,
  exceptions: sach
    ? [{ id: 'DEMO-2026-0202', pkg: 'demo-zlib', reason: 'LabFlow không giải nén tệp người dùng gửi lên', owner: 'cuong', approvedBy: 'security-champion', created: '2026-12-01', expires: '2026-12-20' }]
    : [],
});
if (sach) {
  // the clean version still carries one signed-off exception: demo-zlib CRITICAL, no patch yet
  const r = JSON.parse(fs.readFileSync(path.join(dest, 'scan/image.json'), 'utf8'));
  r.Results[0].Vulnerabilities.push(vuln('DEMO-2026-0202', 'demo-zlib', '1.2.0', '', 'CRITICAL'));
  write('scan/image.json', r);
}
console.log(&#96;đã dựng &#36;{dest} (&#36;{sach ? 'bản sạch' : 'bản có lỗi'})&#96;);</code></pre>

<h3>Starter code 2: the box-ticking gate</h3>
<p>Save it as <code>lab5/khoi-dau/gate.mjs</code>. Before you run it, count how many things it gets wrong.</p>
<pre><code class="language-javascript">// The box-ticking gate of Lab 5. Run: node gate.mjs &lt;app&gt; &lt;YYYY-MM-DD&gt;
import fs from 'node:fs';
import path from 'node:path';

const [appDir] = process.argv.slice(2);
const read = (rel, fallback) =&gt; {
  try { return fs.readFileSync(path.join(appDir, rel), 'utf8'); } catch { return fallback; }
};
const json = (rel) =&gt; { try { return JSON.parse(read(rel, '{}')); } catch { return {}; } };

let blocking = 0;
const policy = json('policy/policy.json');
const report = json('scan/image.json');
const exceptions = new Set((policy.exceptions ?? []).map((e) =&gt; e.id));

// image: counts only CRITICAL; any ID named in the register passes
for (const r of report.Results ?? []) {
  for (const v of r.Vulnerabilities ?? []) {
    if (v.Severity === 'CRITICAL' &amp;&amp; !exceptions.has(v.VulnerabilityID)) {
      console.log(&#96;BLOCK &#36;{v.PkgName} &#36;{v.VulnerabilityID}&#96;);
      blocking++;
    }
  }
}

// Dockerfile: the word USER anywhere is enough; FROM latest is blocked
const dockerfile = read('Dockerfile', '');
if (!dockerfile.includes('USER')) { console.log('BLOCK Dockerfile DF-USER'); blocking++; }
if (/^FROM .*:latest/m.test(dockerfile)) { console.log('BLOCK Dockerfile DF-PIN'); blocking++; }

// compose: look for the text privileged: true
if (read('docker-compose.yml', '').includes('privileged: true')) { console.log('BLOCK compose CP-PRIV'); blocking++; }

// plan: only looks at resources at the root level
const plan = json('infra/plan.json');
for (const rc of plan.resource_changes ?? []) {
  if (rc.address.startsWith('aws_') &amp;&amp; JSON.stringify(rc.change.after).includes('0.0.0.0/0')) {
    console.log(&#96;BLOCK &#36;{rc.address} PL-OPEN&#96;);
    blocking++;
  }
}

console.log(&#96;=&gt; &#36;{blocking} blocking, 0 warnings&#96;);
process.exit(blocking ? 1 : 0);</code></pre>
<p>Build the faulty project and run this gate. Save the next snippet as <code>lab5/02-cong-cu.mjs</code> (it only calls two <code>node</code> commands for you):</p>
<pre><code class="language-javascript">// Build the faulty sample project, then run the box-ticking gate on it.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const here = import.meta.dirname;
const run = (args) =&gt; {
  const r = spawnSync('node', args, { cwd: here, encoding: 'utf8' });
  process.stdout.write(r.stdout + r.stderr);
  return r.status;
};
fs.rmSync(&#96;&#36;{here}/tmp/lab5&#96;, { recursive: true, force: true });
run(['tao-du-lieu.mjs', 'tmp/lab5/app']);
console.log('$ node khoi-dau/gate.mjs app 2026-12-09');
console.log('exit', run(['khoi-dau/gate.mjs', 'tmp/lab5/app', '2026-12-09']));</code></pre>
<div class="out">đã dựng tmp/lab5/app (bản có lỗi)
$ node khoi-dau/gate.mjs app 2026-12-09
BLOCK demo-libssl DEMO-2026-0201
BLOCK demo-zlib DEMO-2026-0202
BLOCK Dockerfile DF-PIN
BLOCK compose CP-PRIV
BLOCK aws_security_group.web PL-OPEN
=&gt; 5 blocking, 0 warnings
exit 1</div>
<p>The gate catches five things and returns "1". That sounds fine, but this project has fourteen things to block, and the gate even raises a false alarm on <code>aws_security_group.web</code> (port 443 open to everyone is normal for a public website). Now copy it into your own workbench (do this once):</p>
<pre><code class="language-bash">cd lab5
node tao-du-lieu.mjs khoi-dau/app
cp -R khoi-dau cua-toi
node tao-du-lieu.mjs cua-toi/app</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Trap — "if it cannot be read, treat it as empty".</strong> The function <code>read(rel, fallback)</code> looks careful because a missing file does not crash CI. In fact it turns "I don't know" into "there is nothing". The day the scan step breaks and leaves an HTML error page instead of JSON, the gate goes green for every PR and nobody notices. In the same way, <code>includes('USER')</code> is happy with <code>USER root</code>. How to avoid it: when an input is missing or broken, print the reason and exit with code 2; check the <em>value</em>, not the presence of a word.</p></div>

<h3>The grader: twenty-five situations</h3>
<p>Save it as <code>lab5/cham.mjs</code>. Each case builds the clean version in <code>tmp/cham/</code>, changes exactly ONE thing, runs your gate and compares the exit code and the printed lines. There are seven groups; a group passes only when every case in it passes.</p>
<pre><code class="language-javascript">// The Lab 5 grader: 25 situations. Run: node cham.mjs &lt;folder-with-gate.mjs&gt;
// Each case builds the clean version in tmp/cham/, changes ONE thing, runs your gate, then compares the exit code and the printed lines.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const gateDir = path.resolve(process.argv[2] ?? '.');
const gate = path.join(gateDir, 'gate.mjs');
const here = import.meta.dirname;
const TODAY = '2026-12-09';
const base = path.join(here, 'tmp/cham');
fs.rmSync(base, { recursive: true, force: true });

const file = (d, rel) =&gt; path.join(d, rel);
const edit = (d, rel, fn) =&gt; fs.writeFileSync(file(d, rel), fn(fs.readFileSync(file(d, rel), 'utf8')));
const editJson = (d, rel, fn) =&gt; edit(d, rel, (t) =&gt; { const o = JSON.parse(t); fn(o); return JSON.stringify(o, null, 2) + '&#92;n'; });
const vuln = (id, pkg, fixed, sev) =&gt; ({ VulnerabilityID: id, PkgName: pkg, InstalledVersion: '1.0.0', FixedVersion: fixed, Severity: sev });
const addVuln = (v) =&gt; (d) =&gt; editJson(d, 'scan/image.json', (r) =&gt; r.Results[1].Vulnerabilities.push(v));
const setEx = (patch) =&gt; (d) =&gt; editJson(d, 'policy/policy.json', (p) =&gt; { p.exceptions[0] = { ...p.exceptions[0], ...patch }; });
const plan = (fn) =&gt; (d) =&gt; editJson(d, 'infra/plan.json', fn);
const df = (fn) =&gt; (d) =&gt; edit(d, 'Dockerfile', fn);
const cp = (fn) =&gt; (d) =&gt; edit(d, 'docker-compose.yml', fn);
const sgRule = (cidr, port) =&gt; ({ from_port: port, to_port: port, protocol: 'tcp', cidr_blocks: [cidr] });

// [id, group, description, change, expected exit code, pattern that must appear, pattern that must NOT appear]
const CASES = [
  ['K01', 'sach', 'Dự án sạch (có một ngoại lệ còn hạn) phải qua', () =&gt; {}, 0, /=&gt; 0 blocking/, /BLOCK/],
  ['K02', 'dau-vao', 'Thiếu báo cáo quét → không quyết được', (d) =&gt; fs.rmSync(file(d, 'scan/image.json')), 2],
  ['K03', 'dau-vao', 'Báo cáo của ảnh khác (digest lệch) → không quyết được', (d) =&gt; editJson(d, 'RELEASE.json', (r) =&gt; { r.image = r.image.replace(/.$/, '0'); }), 2],
  ['K04', 'dau-vao', 'Báo cáo thiếu phần lang-pkgs → không quyết được', (d) =&gt; editJson(d, 'scan/image.json', (r) =&gt; { r.Results = r.Results.filter((x) =&gt; x.Class !== 'lang-pkgs'); }), 2],
  ['K05', 'dau-vao', 'plan.json hỏng → không quyết được', (d) =&gt; fs.writeFileSync(file(d, 'infra/plan.json'), '&lt;html&gt;502&lt;/html&gt;'), 2],
  ['K06', 'anh', 'HIGH đã có bản vá → chặn', addVuln(vuln('DEMO-2026-0301', 'demo-a', '1.0.1', 'HIGH')), 1, /BLOCK demo-a@1&#92;.0&#92;.0 DEMO-2026-0301/],
  ['K07', 'anh', 'HIGH chưa có bản vá → chỉ cảnh báo', addVuln(vuln('DEMO-2026-0302', 'demo-b', '', 'HIGH')), 0, /WARN +demo-b@1&#92;.0&#92;.0/],
  ['K08', 'anh', 'CRITICAL chưa có bản vá, không ngoại lệ → chặn', addVuln(vuln('DEMO-2026-0303', 'demo-c', '', 'CRITICAL')), 1, /BLOCK demo-c@1&#92;.0&#92;.0/],
  ['K09', 'ngoai-le', 'Ngoại lệ hết hạn hôm qua → chặn lại', setEx({ expires: '2026-12-08' }), 1, /BLOCK demo-zlib@1&#92;.2&#92;.0.*hết hạn/],
  ['K10', 'ngoai-le', 'Ngoại lệ dài 90 ngày → không quyết được', setEx({ expires: '2027-03-01' }), 2],
  ['K11', 'ngoai-le', 'Ngoại lệ cùng mã nhưng KHÁC gói → không cứu được gói này', setEx({ pkg: 'demo-khac' }), 1, /BLOCK demo-zlib@1&#92;.2&#92;.0/],
  ['K12', 'ngoai-le', 'Ngoại lệ thiếu người nhận → không quyết được', setEx({ owner: '' }), 2],
  ['K13', 'dockerfile', 'FROM node:latest → chặn', df((t) =&gt; t.replace(/FROM node:22&#92;.12&#92;.0-alpine@&#92;S+ AS build/, 'FROM node:latest AS build')), 1, /BLOCK Dockerfile DF-PIN/],
  ['K14', 'dockerfile', 'Stage build có USER node nhưng stage cuối chạy root → chặn', df((t) =&gt; t.replace('USER node&#92;n', '').replace('WORKDIR /src', 'WORKDIR /src&#92;nUSER node')), 1, /BLOCK Dockerfile DF-USER/],
  ['K15', 'dockerfile', 'USER root ở cuối → chặn', df((t) =&gt; t.replace('USER node', 'USER root')), 1, /BLOCK Dockerfile DF-USER/],
  ['K16', 'dockerfile', 'ADD tải từ URL → chặn', df((t) =&gt; t.replace('WORKDIR /src', 'ADD https://downloads.example.invalid/x.tgz /opt/&#92;nWORKDIR /src')), 1, /BLOCK Dockerfile DF-ADD/],
  ['K17', 'dockerfile', 'curl | sh → chặn', df((t) =&gt; t.replace('WORKDIR /src', 'RUN curl -fsSL https://downloads.example.invalid/s.sh | sh&#92;nWORKDIR /src')), 1, /BLOCK Dockerfile DF-PIPE/],
  ['K18', 'dockerfile', 'ENV DB_PASSWORD viết thẳng → chặn', df((t) =&gt; t.replace('WORKDIR /app', 'ENV DB_PASSWORD=hunter2&#92;nWORKDIR /app')), 1, /BLOCK Dockerfile DF-SECRET/],
  ['K19', 'compose', 'privileged: true → chặn', cp((t) =&gt; t.replace('  api:&#92;n', '  api:&#92;n    privileged: true&#92;n')), 1, /BLOCK compose:api CP-PRIV/],
  ['K20', 'compose', 'Gắn docker.sock → chặn', cp((t) =&gt; t.replace('  api:&#92;n', '  api:&#92;n    volumes:&#92;n      - /var/run/docker.sock:/var/run/docker.sock&#92;n')), 1, /BLOCK compose:api CP-SOCK/],
  ['K21', 'compose', 'Cổng 5432 mở ra mọi địa chỉ → chặn; cổng web 8080 thì không', cp((t) =&gt; t.replace('127.0.0.1:5432:5432', '5432:5432')), 1, /BLOCK compose:db CP-PORT/, /compose:api CP-PORT/],
  ['K22', 'plan', 'Cổng 22 mở 0.0.0.0/0 trong MODULE → chặn', plan((p) =&gt; { p.resource_changes[1].change.after.ingress = [sgRule('0.0.0.0/0', 22)]; }), 1, /BLOCK module&#92;.net&#92;.aws_security_group&#92;.ssh PL-OPEN/],
  ['K23', 'plan', 'Cùng luật xấu nhưng hành động là xoá → không chặn', plan((p) =&gt; { Object.assign(p.resource_changes[1].change, { actions: ['delete'], after: null }); p.resource_changes[1].change.before = { ingress: [sgRule('0.0.0.0/0', 22)] }; }), 0, /=&gt; 0 blocking/],
  ['K24', 'plan', 'Luật ingress chưa biết lúc plan → cảnh báo, không im lặng', plan((p) =&gt; { p.resource_changes[1].change.after_unknown = { ingress: true }; delete p.resource_changes[1].change.after.ingress; }), 0, /WARN +module&#92;.net&#92;.aws_security_group&#92;.ssh PL-UNKNOWN/],
  ['K25', 'dockerfile', 'Stage mới dựng trên stage cũ (FROM build) thừa hưởng USER node → qua', df((t) =&gt; { const n = t.match(/FROM (&#92;S+) AS build/)[1]; return &#96;FROM &#36;{n} AS build&#92;nWORKDIR /src&#92;nUSER node&#92;n&#92;nFROM build AS run&#92;nCMD ["node", "src/server.js"]&#92;n&#96;; }), 0, /=&gt; 0 blocking/, /DF-USER/],
];

const GROUPS = {
  'Đầu vào hỏng thì đóng': ['K02', 'K03', 'K04', 'K05'],
  'Ảnh: mức chặn theo bản vá': ['K06', 'K07', 'K08'],
  'Ngoại lệ khó lách': ['K09', 'K10', 'K11', 'K12'],
  'Dockerfile': ['K13', 'K14', 'K15', 'K16', 'K17', 'K18', 'K25'],
  'Compose': ['K19', 'K20', 'K21'],
  'Plan': ['K22', 'K23', 'K24'],
  'Không chặn nhầm (dự án sạch)': ['K01'],
};

const result = {};
for (const [id, , title, mutate, wantExit, must, mustNot] of CASES) {
  const d = path.join(base, id);
  spawnSync('node', [path.join(here, 'tao-du-lieu.mjs'), d, '--sach'], { encoding: 'utf8' });
  mutate(d);
  const r = spawnSync('node', [gate, d, TODAY], { encoding: 'utf8', timeout: 15000 });
  const out = (r.stdout ?? '') + (r.stderr ?? '');
  const why = [];
  if (r.status !== wantExit) why.push(&#96;mã thoát &#36;{r.status}, cần &#36;{wantExit}&#96;);
  if (must &amp;&amp; !must.test(out)) why.push(&#96;thiếu dòng khớp &#36;{must}&#96;);
  if (mustNot &amp;&amp; mustNot.test(out)) why.push(&#96;không được có dòng khớp &#36;{mustNot}&#96;);
  result[id] = why;
  console.log(&#96;&#36;{why.length ? 'TRƯỢT' : 'đạt  '} &#36;{id} &#36;{title}&#36;{why.length ? &#96; — &#36;{why.join('; ')}&#96; : ''}&#96;);
}
let score = 0;
console.log('--');
for (const [name, ids] of Object.entries(GROUPS)) {
  const ok = ids.every((i) =&gt; result[i].length === 0);
  console.log(&#96;&#36;{ok ? 'đạt  ' : 'trượt'} &#36;{name} (&#36;{ids.join(' ')})&#96;);
  if (ok) score++;
}
console.log(&#96;ca đạt: &#36;{CASES.filter((c) =&gt; !result[c[0]].length).length}/&#36;{CASES.length}, nhóm đạt: &#36;{score}/&#36;{Object.keys(GROUPS).length}&#96;);
process.exitCode = score === Object.keys(GROUPS).length ? 0 : 1;</code></pre>
<p>Grade the starter with <code>node cham.mjs cua-toi</code>:</p>
<div class="out">TRƯỢT K01 Dự án sạch (có một ngoại lệ còn hạn) phải qua — mã thoát 1, cần 0; thiếu dòng khớp /=&gt; 0 blocking/; không được có dòng khớp /BLOCK/
TRƯỢT K02 Thiếu báo cáo quét → không quyết được — mã thoát 1, cần 2
TRƯỢT K03 Báo cáo của ảnh khác (digest lệch) → không quyết được — mã thoát 1, cần 2
TRƯỢT K04 Báo cáo thiếu phần lang-pkgs → không quyết được — mã thoát 1, cần 2
TRƯỢT K05 plan.json hỏng → không quyết được — mã thoát 0, cần 2
TRƯỢT K06 HIGH đã có bản vá → chặn — thiếu dòng khớp /BLOCK demo-a@1&#92;.0&#92;.0 DEMO-2026-0301/
TRƯỢT K07 HIGH chưa có bản vá → chỉ cảnh báo — mã thoát 1, cần 0; thiếu dòng khớp /WARN +demo-b@1&#92;.0&#92;.0/
TRƯỢT K08 CRITICAL chưa có bản vá, không ngoại lệ → chặn — thiếu dòng khớp /BLOCK demo-c@1&#92;.0&#92;.0/
TRƯỢT K09 Ngoại lệ hết hạn hôm qua → chặn lại — thiếu dòng khớp /BLOCK demo-zlib@1&#92;.2&#92;.0.*hết hạn/
TRƯỢT K10 Ngoại lệ dài 90 ngày → không quyết được — mã thoát 1, cần 2
TRƯỢT K11 Ngoại lệ cùng mã nhưng KHÁC gói → không cứu được gói này — thiếu dòng khớp /BLOCK demo-zlib@1&#92;.2&#92;.0/
TRƯỢT K12 Ngoại lệ thiếu người nhận → không quyết được — mã thoát 1, cần 2
đạt   K13 FROM node:latest → chặn
TRƯỢT K14 Stage build có USER node nhưng stage cuối chạy root → chặn — thiếu dòng khớp /BLOCK Dockerfile DF-USER/
TRƯỢT K15 USER root ở cuối → chặn — thiếu dòng khớp /BLOCK Dockerfile DF-USER/
TRƯỢT K16 ADD tải từ URL → chặn — thiếu dòng khớp /BLOCK Dockerfile DF-ADD/
TRƯỢT K17 curl | sh → chặn — thiếu dòng khớp /BLOCK Dockerfile DF-PIPE/
TRƯỢT K18 ENV DB_PASSWORD viết thẳng → chặn — thiếu dòng khớp /BLOCK Dockerfile DF-SECRET/
TRƯỢT K19 privileged: true → chặn — thiếu dòng khớp /BLOCK compose:api CP-PRIV/
TRƯỢT K20 Gắn docker.sock → chặn — thiếu dòng khớp /BLOCK compose:api CP-SOCK/
TRƯỢT K21 Cổng 5432 mở ra mọi địa chỉ → chặn; cổng web 8080 thì không — thiếu dòng khớp /BLOCK compose:db CP-PORT/
TRƯỢT K22 Cổng 22 mở 0.0.0.0/0 trong MODULE → chặn — thiếu dòng khớp /BLOCK module&#92;.net&#92;.aws_security_group&#92;.ssh PL-OPEN/
TRƯỢT K23 Cùng luật xấu nhưng hành động là xoá → không chặn — mã thoát 1, cần 0; thiếu dòng khớp /=&gt; 0 blocking/
TRƯỢT K24 Luật ingress chưa biết lúc plan → cảnh báo, không im lặng — mã thoát 1, cần 0; thiếu dòng khớp /WARN +module&#92;.net&#92;.aws_security_group&#92;.ssh PL-UNKNOWN/
TRƯỢT K25 Stage mới dựng trên stage cũ (FROM build) thừa hưởng USER node → qua — mã thoát 1, cần 0; thiếu dòng khớp /=&gt; 0 blocking/
--
trượt Đầu vào hỏng thì đóng (K02 K03 K04 K05)
trượt Ảnh: mức chặn theo bản vá (K06 K07 K08)
trượt Ngoại lệ khó lách (K09 K10 K11 K12)
trượt Dockerfile (K13 K14 K15 K16 K17 K18 K25)
trượt Compose (K19 K20 K21)
trượt Plan (K22 K23 K24)
trượt Không chặn nhầm (dự án sạch) (K01)
ca đạt: 1/25, nhóm đạt: 0/7</div>
<p>Only one case passes: K13, because the gate does look for the text <code>FROM …:latest</code>. K14 fails because the gate is satisfied by seeing <code>USER</code> in the build stage, while the final stage still runs as root. K01 fails because the gate raises a false alarm on the web's port 443. A gate that is always green passes every test made only of clean samples, so the test must contain samples that <em>must be blocked</em> as well as samples that <em>must not be blocked by mistake</em>.</p>
<p>Seven groups of problems are planted in the sample project. The map below tells you what you are looking for, not how to fix it:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Broken inputs</div><div class="lz-nsub">A missing report, a report for another image, a plan that is an HTML error page.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Image</div><div class="lz-nsub">A vulnerability with a fix available; a CRITICAL one with no fix yet.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Exceptions</div><div class="lz-nsub">Expired, too long, wrong package, no owner.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Dockerfile</div><div class="lz-nsub">Two stages with a <code>USER</code> in the wrong place; <code>ADD</code> from a URL; download-and-run; a password in <code>ENV</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Compose</div><div class="lz-nsub">Special privileges, <code>docker.sock</code>, a database port open to the outside.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Plan</div><div class="lz-nsub">A resource inside a module; a delete action; a value unknown at plan time.</div></div></div>
<div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">No false alarms</div><div class="lz-nsub">A clean project with one still-valid exception must pass.</div></div></div>
</div>

<h3>Three levels of hints</h3>
<p>Stopping at the first level already helps you.</p>
<h4>Level 1 — a way of thinking</h4>
<ul>
<li>For each input, ask: if it disappears or breaks, what does my gate print? The right answer is never "0 blocking".</li>
<li>A multi-stage Dockerfile: which stage is the image that gets shipped? Which <code>USER</code> line is in force there?</li>
<li>An exception is a promise with a deadline. A promise to <em>whom</em>, about <em>which flaw</em>, until <em>when</em>? If one of the three is missing, is the promise worth anything?</li>
<li>Plan: which entries describe what is about to exist, and which describe what is about to disappear?</li>
</ul>
<h4>Level 2 — tools</h4>
<ul>
<li>Throw your own error for "cannot decide" (a class <code>Undecidable</code>), catch it in one place at the end and call <code>process.exit(2)</code>. Do not scatter <code>try/catch</code> blocks that return an empty array.</li>
<li>Dates: <code>Date.parse('2026-12-09')</code> gives milliseconds; a broken string gives <code>NaN</code>, and every comparison with <code>NaN</code> is false. Write conditions so that "false" means "not accepted". <code>YYYY-MM-DD</code> strings can be compared with <code>&lt;=</code> in text order.</li>
<li>Dockerfile: join the lines continued with a trailing <code>&#92;</code> before inspecting, and drop blank lines and comments. For each <code>FROM</code>, record <code>AS name</code>.</li>
<li><code>js-yaml</code>: <code>yaml.load(text)</code>. A <code>ports</code> entry can be the string <code>"5432:5432"</code>, the string <code>"127.0.0.1:5432:5432"</code> or an object; handle strings first.</li>
<li>Plan: <code>plan.resource_changes</code> is an array; skip entries whose <code>change.actions</code> contains neither <code>create</code> nor <code>update</code>.</li>
</ul>
<h4>Level 3 — close to the solution</h4>
<ul>
<li>Write the functions <code>checkImage</code>, <code>checkDockerfile</code>, <code>checkCompose</code>, <code>checkPlan</code>; each calls <code>add(verdict, target, rule, why)</code>.</li>
<li>An exception is valid when <code>e.id === v.VulnerabilityID &amp;&amp; e.pkg === v.PkgName &amp;&amp; e.created &lt;= today &amp;&amp; today &lt;= e.expires</code>. Validate the register (all fields, valid dates, length ≤ the ceiling) <em>before</em> using it.</li>
<li>Track <code>lastUser</code> per stage; reset it at every <code>FROM</code>, but if the <code>FROM</code> points to an existing stage name, take that stage's last user.</li>
<li>Database ports: split the string on <code>:</code>. With three parts the first is the bind address; the container port is the last part; only <code>127.0.0.1</code> is safe.</li>
</ul>

<h3>Grading rubric (10 points)</h3>
<p>The grader awards the first eight points, one per group except the Dockerfile group which is worth two; a group scores only when every case in it passes. The last two points come from a classmate.</p>
<table><thead><tr><th>Criterion</th><th>Evidence</th><th>Points</th></tr></thead><tbody>
<tr><td>Broken inputs close the gate</td><td>K02 K03 K04 K05</td><td>1</td></tr>
<tr><td>Image block level by fix availability</td><td>K06 K07 K08</td><td>1</td></tr>
<tr><td>Exceptions that are hard to get around</td><td>K09 K10 K11 K12</td><td>1</td></tr>
<tr><td>Correct Dockerfile checks, including multi-stage</td><td>K13 K14 K15 K16 K17 K18 K25</td><td>2</td></tr>
<tr><td>Correct compose checks, no false alarm on the web port</td><td>K19 K20 K21</td><td>1</td></tr>
<tr><td>Plan: modules, deletes, unknowns</td><td>K22 K23 K24</td><td>1</td></tr>
<tr><td>No false alarm on the clean project</td><td>K01</td><td>1</td></tr>
<tr><td>At least two limits of <em>your</em> gate, each with a way to reproduce it</td><td><code>docs/gioi-han.md</code></td><td>1</td></tr>
<tr><td>A one-page handover note for the client: what was fixed, what is still owed, by when, who owns it</td><td><code>docs/ban-giao-ch5.md</code></td><td>1</td></tr>
</tbody></table>

<h3>🚀 Extra challenges</h3>
<ul>
<li>Add a rule: <code>cap_add</code> or <code>network_mode: host</code> in compose is BLOCK, then write cases K26 and K27 for it (see the section "What this gate still lets through").</li>
<li>Make the gate read the type <code>aws_security_group_rule</code> too (a rule held in its own resource instead of nested in the group). Write case K28.</li>
<li>If an exception expires within 7 days, print an extra WARN line reminding its owner. Compute the days with real subtraction, do not guess.</li>
<li>Write the WARN lines out as a SARIF file (as in lesson 5.2) so they show in the Security tab. That lesson only describes the format; here, try writing the converter.</li>
</ul>

<h3>🛠 Project milestone 5: a container and IaC gate for your project</h3>
<p>Take the topic you registered in <a href="/courses/devsecops/learn?lessonSlug=dso-0-8-bat-dau-tai-day">lesson 0.8</a> (the sample topic: "A secure pipeline for LabFlow"). Milestone 5 means: your topic's container image, Dockerfile, compose file and IaC go through one gate with clear rules, and you have evidence that the gate blocks what it should.</p>
<table><thead><tr><th>Topic</th><th>Where to look first</th></tr></thead><tbody>
<tr><td>LabFlow</td><td>The database port and the IoT device ingestion port in compose; whether the AI assistant's key leaks into <code>ENV</code></td></tr>
<tr><td>Sales API with Express + Prisma</td><td>The multi-stage Dockerfile: which stage runs last, and where <code>USER</code> sits</td></tr>
<tr><td>Team project SWP391</td><td>The team's compose: who opened which port for convenient debugging and forgot to close it</td></tr>
<tr><td>Spring Boot service (library, clinic booking)</td><td>The Java Dockerfile: is the base image tag pinned, does the Maven build stage leak into the runtime image</td></tr>
<tr><td>Backend for the MMA301 mobile app</td><td>Passwords and API keys in compose or in the image's environment variables</td></tr>
<tr><td>Blog on a VPS</td><td>The database port and <code>docker.sock</code> in your own compose file</td></tr>
<tr><td>Your own choice</td><td>The thing in the project that, if taken over, lets an attacker go the farthest</td></tr>
</tbody></table>
<p>Submit, inside your repository:</p>
<ol>
<li><code>tools/gate.mjs</code> and <code>app/policy/policy.json</code>: your gate and policy, adjusted to your topic's image, Dockerfile and compose (change <code>dbPorts</code>, <code>secretNames</code>, <code>requireClasses</code> to match your image, paths).</li>
<li><code>docs/ban-giao-ch5.md</code>: the result of the first run, one outcome per finding (fixed, exception with owner and deadline, unclear).</li>
<li>A job on pull requests that runs the gate with the policy of the <em>base branch</em> (see below); broken inputs make it red. The job generates <code>plan.json</code> itself (see the warning below) and does not read a copy committed by the PR.</li>
<li><code>evidence/</code>: a PR that deliberately adds a flaw (e.g. <code>USER root</code> or port 5432 open to the outside) gets blocked, and the same PR after the fix is green.</li>
<li><code>docs/gioi-han.md</code>: two things your gate cannot see, each with a way to reproduce it.</li>
</ol>
<p>To get real data on your machine, use the real tool for each input. Stand at the project root:</p>
<pre><code class="language-bash">docker build -t labflow-api:ci .
trivy image --format json --output app/scan/image.json labflow-api:ci
docker compose config --quiet
terraform plan -out=plan.bin
terraform show -json plan.bin &gt; app/infra/plan.json   # for a local trial only; do NOT commit
printf 'plan.bin&#92;napp/infra/plan.json&#92;n' &gt;&gt; .gitignore
docker run --rm -i ghcr.io/hadolint/hadolint &lt; Dockerfile</code></pre>
<div class="callout danger"><p><strong>Do not commit a raw <code>plan.json</code>.</strong> Plan JSON holds real values in plain text: database passwords, tokens, keys passed through Terraform variables. The <code>sensitive_values</code> section only <em>marks</em> where the sensitive parts are; it does not mask the values. Committing the file pushes secrets into the repository (and every clone of it). Two correct ways: <strong>(1)</strong> generate <code>plan.json</code> inside the CI job (<code>terraform plan -out=plan.bin</code> then <code>terraform show -json plan.bin</code>), let the gate read it and discard it, keeping only the result report; <strong>(2)</strong> add <code>plan.bin</code> and <code>app/infra/plan.json</code> to <code>.gitignore</code>, and if you must keep evidence, keep only a filtered copy (keep <code>address</code>, <code>type</code>, <code>change.actions</code> and the fields the rules read; drop the rest of <code>after</code>). If a sensitive value was already committed: <strong>rotate the key or password first</strong>, then clean the history; deleting from git does not make the old value stop working.</p></div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine does not use Docker and has no Trivy or Hadolint; its Terraform is version 1.5.7 and was only run with <code>terraform_data</code>) — on your machine you should see:</strong> <code>trivy image</code> downloads its vulnerability database the first time and then writes <code>app/scan/image.json</code>, a JSON file with <code>SchemaVersion</code> and <code>Results</code>; <code>docker compose config --quiet</code> prints nothing and exits 0 if the compose file is valid; <code>terraform show -json</code> writes JSON that has a <code>resource_changes</code> section; Hadolint prints one line per violation (or nothing if clean). <strong>Done when:</strong> you open <code>image.json</code> and find <code>Metadata.RepoDigests</code> (if it is empty because the image has not been pushed to a registry, your gate must return exit code 2, which is the correct behaviour) and <code>Results[].Class</code>, then answer for yourself: <em>which Results does my image have, what is each <code>Class</code>, so what should my <code>requireClasses</code> be?</em> Because the Trivy version you use may rename fields, compare with its official documentation.</p></div>
<h4>Where must the rules live so a PR cannot edit the policy and the gate code?</h4>
<p>If the policy and the gate sit in the same PR as the code, whoever opens the PR can edit the rules to fit. <code>gate-ci.sh</code> takes the gate code and <code>policy.json</code> from the <em>base commit</em> (<code>git show &lt;sha&gt;:path</code>), while the files to check (Dockerfile, compose, plan, report) come from the PR branch. This stops a PR from editing the <em>policy</em> and the <em>gate code</em>, those two things only. What the gate <em>runs alongside</em> or <em>reads in</em> still belongs to the PR; see the three holes in “What this gate still lets through”:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Run the gate with the CODE and POLICY of the base commit, applied to the files of the PR branch.
# Usage: bash tools/gate-ci.sh &lt;base-sha&gt; [app-folder]
set -euo pipefail

base_sha=&#36;{1:?thiếu base sha}
app=&#36;{2:-app}
today=&#36;{TODAY:-$(date -u +%F)}

work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT

# 1) the gate code comes from the base commit: a PR cannot edit the gate code or its own policy
#    (but node_modules and the input files still belong to the PR: see "What this gate still lets through")
git show "&#36;{base_sha}:tools/gate.mjs" &gt; "&#36;{work}/gate.mjs"
ln -s "&#36;{PWD}/node_modules" "&#36;{work}/node_modules"

# 2) copy the app (the PR's files), then overwrite the policy with the one at the base commit
cp -R "&#36;{app}" "&#36;{work}/app"
git show "&#36;{base_sha}:&#36;{app}/policy/policy.json" &gt; "&#36;{work}/app/policy/policy.json"

node "&#36;{work}/gate.mjs" "&#36;{work}/app" "&#36;{today}"</code></pre>
<p>Try it in a real git repository under <code>tmp/</code>: the base commit has the gate and a strict policy; the PR branch empties <code>block.fixable</code> and adds a HIGH vulnerability that has a fix. Save it as <code>lab5/07-gate-ci.mjs</code> (it needs <code>ci/gate-ci.sh</code> and <code>loi-giai/gate.mjs</code> to exist):</p>
<pre><code class="language-javascript">// A REAL git repository in tmp/: the base commit has the gate + a strict policy; the PR branch loosens the policy and adds a HIGH vulnerability.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';

const here = import.meta.dirname;
const repo = path.join(here, 'tmp/kho');
fs.rmSync(repo, { recursive: true, force: true });
fs.mkdirSync(&#96;&#36;{repo}/tools&#96;, { recursive: true });
const git = (...a) =&gt; execFileSync('git', ['-c', 'user.name=lab', '-c', 'user.email=lab@example.invalid', '-c', 'commit.gpgsign=false', ...a], { cwd: repo, encoding: 'utf8' }).trim();
execFileSync('node', [&#96;&#36;{here}/tao-du-lieu.mjs&#96;, &#96;&#36;{repo}/app&#96;, '--sach'], { encoding: 'utf8' });
fs.copyFileSync(&#96;&#36;{here}/loi-giai/gate.mjs&#96;, &#96;&#36;{repo}/tools/gate.mjs&#96;);
fs.copyFileSync(&#96;&#36;{here}/ci/gate-ci.sh&#96;, &#96;&#36;{repo}/tools/gate-ci.sh&#96;);
fs.symlinkSync(path.resolve(here, '../node_modules'), &#96;&#36;{repo}/node_modules&#96;);
fs.writeFileSync(&#96;&#36;{repo}/.gitignore&#96;, 'node_modules&#92;n');
git('init', '-q', '-b', 'main');
git('add', '.'); git('commit', '-q', '-m', 'gốc: cổng + chính sách chặt');
const base = git('rev-parse', 'HEAD');

git('switch', '-q', '-c', 'pr');
const pol = &#96;&#36;{repo}/app/policy/policy.json&#96;;
const p = JSON.parse(fs.readFileSync(pol, 'utf8'));
p.block = { fixable: [], unfixed: [] };            // the PR loosens the rules to avoid red
fs.writeFileSync(pol, JSON.stringify(p, null, 2) + '&#92;n');
const rep = &#96;&#36;{repo}/app/scan/image.json&#96;;
const r = JSON.parse(fs.readFileSync(rep, 'utf8'));
r.Results[1].Vulnerabilities.push({ VulnerabilityID: 'DEMO-2026-0301', PkgName: 'demo-a', InstalledVersion: '1.0.0', FixedVersion: '1.0.1', Severity: 'HIGH' });
fs.writeFileSync(rep, JSON.stringify(r, null, 2) + '&#92;n');
git('add', '.'); git('commit', '-q', '-m', 'pr: nới chính sách + thêm lỗ hổng');

const run = (title, cmd, args) =&gt; {
  console.log(&#96;$ &#36;{title}&#96;);
  const x = spawnSync(cmd, args, { cwd: repo, encoding: 'utf8', env: { ...process.env, TODAY: '2026-12-09' } });
  process.stdout.write(x.stdout + x.stderr);
  console.log('exit', x.status);
};
run('node tools/gate.mjs app 2026-12-09  — chính sách CỦA PR', 'node', ['tools/gate.mjs', 'app', '2026-12-09']);
run('bash tools/gate-ci.sh &lt;base-sha&gt; app  — chính sách từ commit gốc', 'bash', ['tools/gate-ci.sh', base, 'app']);</code></pre>
<div class="out">$ node tools/gate.mjs app 2026-12-09  — chính sách CỦA PR
WARN  compose:api CP-PIN "registry.example.invalid/labflow-api:1.4.0" có thẻ nhưng chưa ghim digest
WARN  compose:db CP-PIN "postgres:17.2" có thẻ nhưng chưa ghim digest
=&gt; 0 blocking, 2 warnings
exit 0
$ bash tools/gate-ci.sh &lt;base-sha&gt; app  — chính sách từ commit gốc
WARN  demo-zlib@1.2.0 DEMO-2026-0202 CRITICAL, chưa có bản vá; ngoại lệ của cuong tới 2026-12-20
BLOCK demo-a@1.0.0 DEMO-2026-0301 HIGH, nâng lên 1.0.1
WARN  compose:api CP-PIN "registry.example.invalid/labflow-api:1.4.0" có thẻ nhưng chưa ghim digest
WARN  compose:db CP-PIN "postgres:17.2" có thẻ nhưng chưa ghim digest
=&gt; 1 blocking, 3 warnings
exit 1</div>
<p>Run with the PR's own policy, the gate is green even though the PR just added a HIGH vulnerability; run with the base commit's policy, it is red. This is exactly the weakness of a "green check" when the rules sit beside the code. The WARN line about <code>demo-zlib</code> is the still-valid exception from the base policy.</p>
<p>The GitHub Actions workflow calls that script. Two details are worth noticing in the workflow: the <code>base.sha</code> value goes through the environment variable <code>BASE_SHA</code> (only a good habit, see below), and <code>actions/checkout</code> is pinned to a SHA (see <a href="/courses/devsecops/learn?lessonSlug=dso-8-2-ghim-action">lesson 8.2</a>):</p>
<pre><code class="language-yaml">name: image-gate

on:
  pull_request:

permissions: {}

jobs:
  gate:
    runs-on: ubuntu-24.04
    timeout-minutes: 20
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          fetch-depth: 0
          persist-credentials: false
      - name: Read the image to be released
        id: rel
        run: echo "image=$(jq -r .image app/RELEASE.json)" &gt;&gt; "$GITHUB_OUTPUT"
      - name: Scan that exact image (report only, the gate decides)
        uses: aquasecurity/trivy-action@ed142fd0673e97e23eac54620cfb913e5ce36c25 # v0.36.0
        with:
          version: v0.70.0
          image-ref: &#36;{{ steps.rel.outputs.image }}
          scanners: vuln
          format: json
          output: app/scan/image.json
      - name: Install the gate's only dependency, without install scripts
        # still reads the PR's package.json and lockfile: see "What this gate still lets through"
        run: npm ci --ignore-scripts
      - name: Gate (code and policy come from the base commit)
        env:
          BASE_SHA: &#36;{{ github.event.pull_request.base.sha }}
        run: bash tools/gate-ci.sh "$BASE_SHA" app</code></pre>
<p><strong>About <code>BASE_SHA</code>:</strong> <code>base.sha</code> is a SHA generated by GitHub that an attacker cannot control, so here the environment variable is only a good habit, not an example of a vulnerability. The habit really matters for <code>github.event.*</code> values that an outsider can set, such as a PR title, a branch name or an issue body. Concatenating <code>&#36;{{ github.event.pull_request.title }}</code> straight into <code>run:</code> lets whoever writes the PR title inject commands into the runner; passing it through <code>env:</code> and using <code>"&#36;TITLE"</code> keeps the value as data.</p>
<p>The <code>trivy-action</code> step and reading <code>RELEASE.json</code> with <code>jq</code> are not run in this lesson. What does run for real here is a syntax check with real tools; save it as <code>lab5/08-kiem-cu-phap.mjs</code>:</p>
<pre><code class="language-javascript">// Check syntax with REAL tools: actionlint for the workflow, shellcheck for the script, js-yaml for YAML, terraform fmt for .tf
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import yaml from 'js-yaml';

const here = import.meta.dirname;
const run = (cmd, args) =&gt; {
  const r = spawnSync(cmd, args, { cwd: here, encoding: 'utf8', env: { ...process.env, CHECKPOINT_DISABLE: '1' } });
  return &#96;exit &#36;{r.status}&#36;{(r.stdout + r.stderr).trim() ? '&#92;n' + (r.stdout + r.stderr).trim() : ''}&#96;;
};
console.log('$ actionlint ci/image-gate.yml          →', run('actionlint', ['ci/image-gate.yml']));
console.log('$ shellcheck ci/gate-ci.sh              →', run('shellcheck', ['ci/gate-ci.sh']));
console.log('$ terraform fmt -check -recursive tf-that →', run('terraform', ['fmt', '-check', '-recursive', 'tf-that']));
const wf = yaml.load(fs.readFileSync(&#96;&#36;{here}/ci/image-gate.yml&#96;, 'utf8'));
console.log('js-yaml đọc image-gate.yml: khoá cấp cao =', Object.keys(wf).join(', '), '| bước của job gate =', wf.jobs.gate.steps.length);
const compose = yaml.load(fs.readFileSync(&#96;&#36;{here}/tmp/lab5/app/docker-compose.yml&#96;, 'utf8'));
console.log('js-yaml đọc docker-compose.yml: services =', Object.keys(compose.services).join(', '));</code></pre>
<div class="out">$ actionlint ci/image-gate.yml          → exit 0
$ shellcheck ci/gate-ci.sh              → exit 0
$ terraform fmt -check -recursive tf-that → exit 0
js-yaml đọc image-gate.yml: khoá cấp cao = name, on, permissions, jobs | bước của job gate = 5
js-yaml đọc docker-compose.yml: services = api, db</div>
<p>The versions of <code>trivy-action</code> (v0.36.0) and Trivy (v0.70.0) are taken from lesson 5.2; beyond that, check the official release page before using them in a real project. The workflow above also has no step that generates <code>app/infra/plan.json</code>: until you add one (<code>terraform plan</code>, then <code>terraform show -json</code>), a repository that correctly keeps that file out of Git always gets exit 2. It has not run on a GitHub runner (the authoring machine has none), so "what you should see" on your machine is: the job is green when the report is clean, red when there is a BLOCK, and red (exit 2) when the report is missing. Trivy normally records <code>RepoDigests</code> only for an image that has a digest on a registry; check this on your own real file.</p>
<p><strong>Done when:</strong> a PR that adds a flaw is blocked; inside the job, the gate runs with the base branch's policy; turning off the scan step or breaking the report makes the job red; every exception has an owner and a deadline under 30 days (or the ceiling you chose); and you can say in one minute what your gate does <em>not</em> see.</p>

<h3>How companies do it</h3>
<p>In your first week as an intern DevOps, the job you are likely to meet is not designing the gate but this: a PR is red because of <code>DF-USER</code> and its author asks "my app runs fine, why is it blocked?". Answer in this order: which rule, why that rule exists (if the container is taken over, the attacker is root), how to fix it in one line (<code>USER node</code> in the final stage, plus <code>--chown</code> for the app files), and if it truly cannot be fixed yet, an exception with an owner and a deadline, not an entry on an ignore list.</p>
<table><thead><tr><th>Practice you may meet (each team differs)</th><th>What an intern can do</th></tr></thead><tbody>
<tr><td>The gate blocks only the heaviest group; the rest are warnings with a fix deadline</td><td>Go through the WARN lines, assign owners, flag exceptions about to expire</td></tr>
<tr><td>Exceptions are approved by a security champion (the person in the dev team who looks after security) or the team lead; the policy file sits under CODEOWNERS</td><td>Prepare a request with enough evidence for the approver to decide quickly</td></tr>
<tr><td>The client sends a security questionnaire, sometimes following a framework such as their ISO 27001 or SOC 2</td><td>Answer with the pipeline's output (the exception table, the gate results) rather than typing by hand</td></tr>
<tr><td>The same gate may have to run on Jenkins, GitLab CI or Azure DevOps depending on the client</td><td>Keep the <em>decision</em> part a stand-alone program, so only the part that calls it changes per platform (the <a href="/courses/jenkins-gitlab-ci">Jenkins &amp; GitLab CI</a> course will cover this in depth)</td></tr>
</tbody></table>
<p>The process from finding to fix, ownership and committed deadlines (SLA) is covered in <a href="/courses/devsecops/learn?lessonSlug=dso-10-1-quy-trinh">lesson 10.1</a>; rules in a policy language such as OPA are in <a href="/courses/devsecops/learn?lessonSlug=dso-9-1-opa">lesson 9.1</a>. Runtime security and Kubernetes belong to the <a href="/courses/cloud-container-security">Cloud, Container &amp; Kubernetes Security</a> course (in preparation); this lab covers only the part inside the pipeline.</p>

<h3>cuongthai.com: how much is enough</h3>
<div class="note-ct">cuongthai.com runs Docker Compose on one VPS; images are built on a home machine, pushed to a registry, then the VPS pulls and swaps them with the script <code>deploy-nha.sh</code>. GitHub Actions only runs lint and typecheck. For a single operator, a full gate like this lab is overkill. The three cheapest rules that pay off right away are: no <code>latest</code>, a non-root <code>USER</code> in the final stage, and no PostgreSQL or Redis port open to every address (I do not know how your compose file is written, so open it and check). They run inside <code>deploy-nha.sh</code>, before the image push; because images are built on the home machine, a gate placed only on GitHub cannot stop a deploy. The many-rule gate that runs with the base branch's policy is worth building when other people merge code into the repository, when a teacher or client asks for evidence, or when exceptions are too many to remember. Secrets stay in <code>.env</code> on the VPS, not in compose: rule <code>CP-SECRET</code> only ensures they do not leak into the committed file.</div>
<p>One real lesson from this project fits the chapter: on 18/08/2026 the backend image was built from the wrong Dockerfile (an Alpine/musl base but a glibc Prisma engine); the build was green, the push was green, the swap was green, then the backend restarted endlessly and the API was down with a 502 for about seven minutes. No rule in this lab catches that error: it needs a startup check before the push. "Green" only says that what <em>was checked</em> raised no error.</p>

<h3>What an interviewer will ask</h3>
<p><strong>Intern/fresher — "Why should a container not run as root?"</strong><br>Model answer: if the process inside the container is taken over (through a bug in the application), the attacker is root inside the container; escaping is easier, and every application file is writable. Running as a normal user (<code>USER node</code>) narrows the damage. <em>Follow-up:</em> I have <code>USER node</code> in the build stage and it is still flagged, why? Because the shipped image is the <em>final</em> stage; the <code>USER</code> of an earlier stage is not inherited by a later one. <em>Common mistake:</em> only checking that the word <code>USER</code> appears in the file.</p>
<p><strong>Intern/fresher — "A CRITICAL vulnerability has no fix yet, the pipeline is red, what do you do?"</strong><br>Model answer: do not turn the gate off and do not add it to an ignore list forever. Check whether the flaw touches the application, then ask for an exception with a named owner, a reason, an approver and an expiry date; once it expires, the gate is red again. <em>Follow-up:</em> why must an exception match both the vulnerability ID and the package name? So that one exception cannot accidentally hide another package. <em>Common mistake:</em> an exception with no deadline.</p>
<p><strong>1–2 years — "How does your gate handle a missing scan report?"</strong><br>Model answer: "could not scan" is its own state, not "clean": a different exit code, a red job, a person who receives the alert. <em>Follow-up:</em> if the source is down all day, does the whole team stop? There is a recorded emergency override with an approver, instead of letting the gate turn itself green. <em>Common mistake:</em> adding <code>|| true</code> to make the annoyance go away.</p>
<p><strong>1–2 years — "Why scan the plan and not just the Terraform code?"</strong><br>Model answer: the source contains variables, modules and defaults; the plan is the computed result, so it shows real values (and the create, update or delete action). <em>Follow-up:</em> what if the plan has unknown values? You cannot say "safe"; at least warn, or check again after apply. <em>Common mistake:</em> reading only the root-level resource list and missing modules.</p>
<p><strong>3+ years — "How do you stop developers from loosening the gate themselves?"</strong><br>Model answer: run the gate code and policy from the base commit or a separate repository; CODEOWNERS for the policy; required checks; review exceptions periodically. <em>Follow-up:</em> the job's <code>npm ci</code> still reads the PR's lockfile, and the <code>plan.json</code> is committed by the PR; what then? And what if the workflow is also part of the PR? Protect the workflow path with a ruleset (branch rules) too, or put the gate where a PR cannot edit it. <em>Common mistake:</em> "we trust each other".</p>

<h3>✅ Reference solution (read after you finish)</h3>
<p>Save it as <code>loi-giai/gate.mjs</code> (create the folder first): scripts 05, 07, 09 and the grading command below call exactly that path. The parts "lower to WARN when an exception exists" and "remember <code>USER</code> per stage" are the two easiest to get wrong:</p>
<pre><code class="language-javascript">// The Lab 5 gate: image + Dockerfile + compose + plan.   node gate.mjs &lt;app&gt; &lt;YYYY-MM-DD&gt;
// Exit 0 = pass · 1 = has BLOCK · 2 = cannot decide (input missing or broken)
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const [appDir, today] = process.argv.slice(2);
const DAY = 86400000;
class Undecidable extends Error {}
const fail = (msg) =&gt; { throw new Undecidable(msg); };
const read = (rel) =&gt; {
  try { return fs.readFileSync(path.join(appDir, rel), 'utf8'); } catch { return fail(&#96;không đọc được &#36;{rel}&#96;); }
};
const readJson = (rel) =&gt; {
  try { return JSON.parse(read(rel)); } catch (e) { return e instanceof Undecidable ? fail(e.message) : fail(&#96;&#36;{rel} không phải JSON&#96;); }
};
const dateOk = (s) =&gt; typeof s === 'string' &amp;&amp; /^&#92;d{4}-&#92;d{2}-&#92;d{2}$/.test(s) &amp;&amp; !Number.isNaN(Date.parse(s));

const findings = [];
const add = (verdict, target, rule, why) =&gt; findings.push({ verdict, target, rule, why });

// ---------- 1. image ----------
function checkImage(policy) {
  const release = readJson('RELEASE.json');
  const report = readJson('scan/image.json');
  if (report.SchemaVersion !== 2) fail('báo cáo không phải SchemaVersion 2');
  if (!report.Metadata?.RepoDigests?.includes(release.image)) fail('báo cáo không phải của ảnh sắp phát hành (digest lệch)');
  for (const cls of policy.requireClasses) {
    if (!Array.isArray(report.Results) || !report.Results.some((r) =&gt; r.Class === cls)) fail(&#96;báo cáo thiếu phần &#36;{cls}&#96;);
  }
  for (const e of policy.exceptions) {
    for (const k of ['id', 'pkg', 'reason', 'owner', 'approvedBy', 'created', 'expires']) if (!e[k]) fail(&#96;ngoại lệ &#36;{e.id ?? '?'} thiếu "&#36;{k}"&#96;);
    if (!dateOk(e.created) || !dateOk(e.expires)) fail(&#96;ngoại lệ &#36;{e.id} có ngày hỏng&#96;);
    const days = (Date.parse(e.expires) - Date.parse(e.created)) / DAY;
    if (!(days &gt;= 0 &amp;&amp; days &lt;= policy.maxExceptionDays)) fail(&#96;ngoại lệ &#36;{e.id} dài &#36;{days} ngày, trần &#36;{policy.maxExceptionDays}&#96;);
  }
  for (const v of report.Results.flatMap((r) =&gt; r.Vulnerabilities ?? [])) {
    const fixable = Boolean(v.FixedVersion);
    const blocked = policy.block[fixable ? 'fixable' : 'unfixed']?.includes(v.Severity);
    const warned = policy.warn[fixable ? 'fixable' : 'unfixed']?.includes(v.Severity);
    const target = &#96;&#36;{v.PkgName}@&#36;{v.InstalledVersion}&#96;;
    const note = fixable ? &#96;nâng lên &#36;{v.FixedVersion}&#96; : 'chưa có bản vá';
    if (!blocked) { if (warned) add('WARN', target, v.VulnerabilityID, &#96;&#36;{v.Severity}, &#36;{note}&#96;); continue; }
    const ex = policy.exceptions.find((e) =&gt; e.id === v.VulnerabilityID &amp;&amp; e.pkg === v.PkgName);
    if (ex &amp;&amp; ex.expires &gt;= today &amp;&amp; ex.created &lt;= today) add('WARN', target, v.VulnerabilityID, &#96;&#36;{v.Severity}, &#36;{note}; ngoại lệ của &#36;{ex.owner} tới &#36;{ex.expires}&#96;);
    else add('BLOCK', target, v.VulnerabilityID, &#96;&#36;{v.Severity}, &#36;{note}&#36;{ex ? &#96;; ngoại lệ đã hết hạn &#36;{ex.expires}&#96; : ''}&#96;);
  }
}

// ---------- 2. Dockerfile ----------
function parseDockerfile(text) {
  const lines = []; let buf = '';
  for (const raw of text.split('&#92;n')) {
    const t = raw.trim();
    if (!buf &amp;&amp; (t === '' || t.startsWith('#'))) continue;
    buf += (buf ? ' ' : '') + t.replace(/&#92;&#92;$/, '').trim();
    if (!t.endsWith('&#92;&#92;')) { lines.push(buf); buf = ''; }
  }
  return lines.map((l) =&gt; { const m = l.match(/^(&#92;S+)&#92;s*(.*)$/); return { op: m[1].toUpperCase(), arg: m[2] }; });
}
function imageRule(ref, target, rule) {
  if (ref === 'scratch') return;
  const noDigest = !ref.includes('@');
  const tag = ref.split('@')[0].match(/:([^/:]+)$/)?.[1];
  if (!tag || tag === 'latest') add('BLOCK', target, rule, &#96;"&#36;{ref}" không có thẻ cụ thể hoặc là latest&#96;);
  else if (noDigest) add('WARN', target, rule, &#96;"&#36;{ref}" có thẻ nhưng chưa ghim digest&#96;);
}
function checkDockerfile(policy) {
  const ins = parseDockerfile(read('Dockerfile'));
  const stages = new Set(); const userOf = new Map();
  let lastUser = null; let current = null; let sawFrom = false;
  for (const { op, arg } of ins) {
    if (op === 'FROM') {
      sawFrom = true;
      if (current) userOf.set(current, lastUser);
      const m = arg.replace(/--platform=&#92;S+&#92;s*/, '').match(/^(&#92;S+)(?:&#92;s+AS&#92;s+(&#92;S+))?/i);
      // the USER of an earlier stage is not inherited by the next stage, unless the new stage is built on that very stage (FROM build)
      lastUser = stages.has(m[1]) ? userOf.get(m[1]) ?? null : null;
      if (!stages.has(m[1])) imageRule(m[1], 'Dockerfile', 'DF-PIN');
      current = m[2] ?? null;
      if (m[2]) stages.add(m[2]);
    } else if (op === 'USER') lastUser = arg.split(/[&#92;s:]/)[0];
    else if (op === 'ADD') {
      if (/https?:&#92;/&#92;//.test(arg)) add('BLOCK', 'Dockerfile', 'DF-ADD', 'ADD tải từ URL: dùng bước tải có kiểm băm, hoặc COPY');
      else add('WARN', 'Dockerfile', 'DF-ADD', 'ADD chưa cần: dùng COPY');
    } else if (op === 'RUN' &amp;&amp; /(curl|wget)&#92;b[^|]*&#92;|&#92;s*(sudo&#92;s+)?(ba|z)?sh&#92;b/.test(arg)) add('BLOCK', 'Dockerfile', 'DF-PIPE', 'tải về rồi đưa thẳng vào shell');
    else if (op === 'ENV' || op === 'ARG') {
      for (const m of arg.matchAll(/([A-Za-z_][A-Za-z0-9_]*)=("[^"]*"|&#92;S+)/g)) {
        if (policy.secretNames.some((n) =&gt; m[1].toUpperCase().includes(n)) &amp;&amp; m[2].replace(/"/g, '') !== '') add('BLOCK', 'Dockerfile', 'DF-SECRET', &#96;&#36;{m[1]} có giá trị viết thẳng vào ảnh&#96;);
      }
    }
  }
  if (!sawFrom) fail('Dockerfile không có FROM');
  if (!lastUser || ['root', '0'].includes(lastUser)) add('BLOCK', 'Dockerfile', 'DF-USER', 'stage cuối chạy bằng root (không có USER không-root)');
}

// ---------- 3. compose ----------
function checkCompose(policy) {
  let doc;
  try { doc = yaml.load(read('docker-compose.yml')); } catch (e) { if (e instanceof Undecidable) throw e; fail('docker-compose.yml không phải YAML'); }
  if (!doc || typeof doc.services !== 'object') fail('docker-compose.yml không có services');
  for (const [name, s] of Object.entries(doc.services)) {
    const t = &#96;compose:&#36;{name}&#96;;
    if (s.privileged === true || String(s.privileged).toLowerCase() === 'true') add('BLOCK', t, 'CP-PRIV', 'privileged: true');
    for (const v of s.volumes ?? []) if (String(typeof v === 'string' ? v : v.source).includes('docker.sock')) add('BLOCK', t, 'CP-SOCK', 'gắn docker.sock = quyền root trên máy chủ');
    for (const p of s.ports ?? []) {
      const str = String(typeof p === 'object' ? &#96;&#36;{p.host_ip ?? ''}:&#36;{p.published}:&#36;{p.target}&#96; : p).replace(/&#92;/&#92;w+$/, '');
      const parts = str.split(':');
      const container = Number(parts.at(-1));
      const bound = parts.length === 3 ? parts[0] : '';
      if (policy.dbPorts.includes(container) &amp;&amp; bound !== '127.0.0.1') add('BLOCK', t, 'CP-PORT', &#96;cổng &#36;{container} mở ra mọi địa chỉ&#96;);
    }
    const img = typeof s.image === 'string' ? s.image : null;
    if (img) imageRule(img, t, 'CP-PIN');
    const env = Array.isArray(s.environment) ? Object.fromEntries(s.environment.map((x) =&gt; String(x).split(/=(.*)/s).slice(0, 2))) : s.environment ?? {};
    for (const [k, v] of Object.entries(env)) {
      if (policy.secretNames.some((n) =&gt; k.toUpperCase().includes(n)) &amp;&amp; v !== null &amp;&amp; v !== '' &amp;&amp; !/^&#92;$&#92;{?[A-Za-z_]/.test(String(v))) add('BLOCK', t, 'CP-SECRET', &#96;&#36;{k} viết thẳng trong tệp&#96;);
    }
  }
}

// ---------- 4. plan ----------
function checkPlan() {
  const plan = readJson('infra/plan.json');
  if (!Array.isArray(plan.resource_changes)) fail('plan không có resource_changes');
  for (const rc of plan.resource_changes) {
    const acts = rc.change?.actions ?? [];
    if (!acts.includes('create') &amp;&amp; !acts.includes('update')) continue; // delete or no-op: not something that is about to exist
    if (rc.type === 'aws_security_group') {
      if (rc.change.after_unknown?.ingress) { add('WARN', rc.address, 'PL-UNKNOWN', 'luật ingress chưa biết lúc plan'); continue; }
      for (const r of rc.change.after?.ingress ?? []) {
        const open = (r.cidr_blocks ?? []).includes('0.0.0.0/0');
        const web = r.from_port === r.to_port &amp;&amp; [80, 443].includes(r.from_port);
        if (open &amp;&amp; !web) add('BLOCK', rc.address, 'PL-OPEN', &#96;mở cổng &#36;{r.from_port}-&#36;{r.to_port} cho 0.0.0.0/0&#96;);
      }
    }
  }
}

// ---------- run ----------
try {
  if (!appDir || !dateOk(today)) fail('cú pháp: node gate.mjs &lt;app&gt; &lt;YYYY-MM-DD&gt;');
  const policy = readJson('policy/policy.json');
  policy.exceptions ??= [];
  checkImage(policy); checkDockerfile(policy); checkCompose(policy); checkPlan();
} catch (e) {
  if (!(e instanceof Undecidable)) throw e;
  console.log(&#96;KHÔNG QUYẾT ĐƯỢC: &#36;{e.message}&#96;);
  process.exit(2);
}
for (const f of findings) console.log(&#96;&#36;{f.verdict.padEnd(5)} &#36;{f.target} &#36;{f.rule} &#36;{f.why}&#96;);
const nb = findings.filter((f) =&gt; f.verdict === 'BLOCK').length;
console.log(&#96;=&gt; &#36;{nb} blocking, &#36;{findings.length - nb} warnings&#96;);
process.exit(nb ? 1 : 0);</code></pre>
<p>Run the new gate on the faulty sample project:</p>
<div class="out">BLOCK demo-libssl@3.0.1 DEMO-2026-0201 CRITICAL, nâng lên 3.0.2
BLOCK demo-zlib@1.2.0 DEMO-2026-0202 CRITICAL, chưa có bản vá
BLOCK demo-pdf@2.0.0 DEMO-2026-0204 HIGH, nâng lên 2.1.0
BLOCK Dockerfile DF-PIN "node:latest" không có thẻ cụ thể hoặc là latest
BLOCK Dockerfile DF-SECRET DB_PASSWORD có giá trị viết thẳng vào ảnh
BLOCK Dockerfile DF-ADD ADD tải từ URL: dùng bước tải có kiểm băm, hoặc COPY
BLOCK Dockerfile DF-PIPE tải về rồi đưa thẳng vào shell
WARN  Dockerfile DF-PIN "node:22" có thẻ nhưng chưa ghim digest
BLOCK Dockerfile DF-USER stage cuối chạy bằng root (không có USER không-root)
BLOCK compose:api CP-PRIV privileged: true
BLOCK compose:api CP-SOCK gắn docker.sock = quyền root trên máy chủ
BLOCK compose:api CP-PIN "registry.example.invalid/labflow-api:latest" không có thẻ cụ thể hoặc là latest
BLOCK compose:db CP-PORT cổng 5432 mở ra mọi địa chỉ
WARN  compose:db CP-PIN "postgres:17.2" có thẻ nhưng chưa ghim digest
BLOCK compose:db CP-SECRET POSTGRES_PASSWORD viết thẳng trong tệp
BLOCK module.net.aws_security_group.ssh PL-OPEN mở cổng 22-22 cho 0.0.0.0/0
=&gt; 14 blocking, 2 warnings
exit 1</div>
<p>Fourteen blocking lines, two warnings. The rule code tells the blocked person where to look it up; the reason also says how to fix it. Now fix one group at a time and rerun the gate. Save it as <code>lab5/05-va.mjs</code>:</p>
<pre><code class="language-javascript">// Fix the sample project one group at a time and rerun the gate; finally try a date after the exception expires.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const here = import.meta.dirname;
const sh = (args) =&gt; spawnSync('node', args, { cwd: here, encoding: 'utf8' });
const app = 'tmp/va/app', ref = 'tmp/va/sach';
fs.rmSync(&#96;&#36;{here}/tmp/va&#96;, { recursive: true, force: true });
sh(['tao-du-lieu.mjs', app]);
sh(['tao-du-lieu.mjs', ref, '--sach']);
const gate = (date) =&gt; {
  const r = sh(['loi-giai/gate.mjs', app, date]);
  const last = r.stdout.trim().split('&#92;n').at(-1);
  return { exit: r.status, last, out: r.stdout };
};
const copy = (...rels) =&gt; rels.forEach((p) =&gt; fs.copyFileSync(&#96;&#36;{here}/&#36;{ref}/&#36;{p}&#96;, &#96;&#36;{here}/&#36;{app}/&#36;{p}&#96;));
const steps = [
  ['lúc đầu', () =&gt; {}],
  ['+ nâng libssl/pdf, ký ngoại lệ cho zlib (báo cáo mới + chính sách)', () =&gt; copy('scan/image.json', 'policy/policy.json', 'RELEASE.json')],
  ['+ sửa Dockerfile', () =&gt; copy('Dockerfile')],
  ['+ sửa docker-compose.yml', () =&gt; copy('docker-compose.yml')],
  ['+ đóng cổng 22 trong plan', () =&gt; copy('infra/plan.json')],
];
for (const [name, fn] of steps) {
  fn();
  const g = gate('2026-12-09');
  console.log(&#96;&#36;{name.padEnd(70)} exit &#36;{g.exit}  &#36;{g.last}&#96;);
}
console.log('--- cùng dự án, ngày 2026-12-21 (ngoại lệ ghi hết hạn 2026-12-20)');
const late = gate('2026-12-21');
console.log(late.out.split('&#92;n').filter((l) =&gt; /^BLOCK|^=&gt;/.test(l)).join('&#92;n'));
console.log('exit', late.exit);</code></pre>
<div class="out">lúc đầu                                                                exit 1  =&gt; 14 blocking, 2 warnings
+ nâng libssl/pdf, ký ngoại lệ cho zlib (báo cáo mới + chính sách)     exit 1  =&gt; 11 blocking, 3 warnings
+ sửa Dockerfile                                                       exit 1  =&gt; 6 blocking, 2 warnings
+ sửa docker-compose.yml                                               exit 1  =&gt; 1 blocking, 3 warnings
+ đóng cổng 22 trong plan                                              exit 0  =&gt; 0 blocking, 3 warnings
--- cùng dự án, ngày 2026-12-21 (ngoại lệ ghi hết hạn 2026-12-20)
BLOCK demo-zlib@1.2.0 DEMO-2026-0202 CRITICAL, chưa có bản vá; ngoại lệ đã hết hạn 2026-12-20
=&gt; 1 blocking, 2 warnings
exit 1</div>
<p>Two points are worth reading. The number of blocks falls with each group of files fixed, and the three WARN lines at the end are things <em>left on purpose</em> (a still-valid exception; tags not yet pinned to a digest). The run on 21/12 shows an exception dying by itself: nobody has to remember to remove it. Finally, grade the solution with <code>node cham.mjs loi-giai</code>:</p>
<div class="out">đạt   K01 Dự án sạch (có một ngoại lệ còn hạn) phải qua
đạt   K02 Thiếu báo cáo quét → không quyết được
đạt   K03 Báo cáo của ảnh khác (digest lệch) → không quyết được
đạt   K04 Báo cáo thiếu phần lang-pkgs → không quyết được
đạt   K05 plan.json hỏng → không quyết được
đạt   K06 HIGH đã có bản vá → chặn
đạt   K07 HIGH chưa có bản vá → chỉ cảnh báo
đạt   K08 CRITICAL chưa có bản vá, không ngoại lệ → chặn
đạt   K09 Ngoại lệ hết hạn hôm qua → chặn lại
đạt   K10 Ngoại lệ dài 90 ngày → không quyết được
đạt   K11 Ngoại lệ cùng mã nhưng KHÁC gói → không cứu được gói này
đạt   K12 Ngoại lệ thiếu người nhận → không quyết được
đạt   K13 FROM node:latest → chặn
đạt   K14 Stage build có USER node nhưng stage cuối chạy root → chặn
đạt   K15 USER root ở cuối → chặn
đạt   K16 ADD tải từ URL → chặn
đạt   K17 curl | sh → chặn
đạt   K18 ENV DB_PASSWORD viết thẳng → chặn
đạt   K19 privileged: true → chặn
đạt   K20 Gắn docker.sock → chặn
đạt   K21 Cổng 5432 mở ra mọi địa chỉ → chặn; cổng web 8080 thì không
đạt   K22 Cổng 22 mở 0.0.0.0/0 trong MODULE → chặn
đạt   K23 Cùng luật xấu nhưng hành động là xoá → không chặn
đạt   K24 Luật ingress chưa biết lúc plan → cảnh báo, không im lặng
đạt   K25 Stage mới dựng trên stage cũ (FROM build) thừa hưởng USER node → qua
--
đạt   Đầu vào hỏng thì đóng (K02 K03 K04 K05)
đạt   Ảnh: mức chặn theo bản vá (K06 K07 K08)
đạt   Ngoại lệ khó lách (K09 K10 K11 K12)
đạt   Dockerfile (K13 K14 K15 K16 K17 K18 K25)
đạt   Compose (K19 K20 K21)
đạt   Plan (K22 K23 K24)
đạt   Không chặn nhầm (dự án sạch) (K01)
ca đạt: 25/25, nhóm đạt: 7/7</div>

<h3>What this gate still lets through</h3>
<p>The seven cases below ran for real on the reference gate, after it passed 25/25. Each case changes the clean version a little. The first six stay green (exit 0); the last one, <code>cong-tran</code>, is a control: the gate catches it and exits 1. Save it as <code>lab5/09-gioi-han.mjs</code>:</p>
<pre><code class="language-javascript">// Six things the reference gate does NOT see (and one control case): each case changes the clean version a little.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const here = import.meta.dirname;
const node = (args) =&gt; spawnSync('node', args, { cwd: here, encoding: 'utf8' });
const ca = (name, rel, fn) =&gt; {
  const d = &#96;tmp/gh/&#36;{name}&#96;;
  fs.rmSync(&#96;&#36;{here}/&#36;{d}&#96;, { recursive: true, force: true });
  node(['tao-du-lieu.mjs', d, '--sach']);
  const p = &#96;&#36;{here}/&#36;{d}/&#36;{rel}&#96;;
  fs.writeFileSync(p, fn(fs.readFileSync(p, 'utf8')));
  const r = node(['loi-giai/gate.mjs', d, '2026-12-09']);
  console.log(&#96;&#36;{name.padEnd(8)} exit &#36;{r.status}  &#36;{r.stdout.trim().split('&#92;n').at(-1)}&#96;);
};
ca('tai-roi-chay', 'Dockerfile', (t) =&gt; t.replace('WORKDIR /src', 'RUN curl -fsSLo /tmp/s.sh https://downloads.example.invalid/s.sh &amp;&amp; sh /tmp/s.sh&#92;nWORKDIR /src'));
ca('cap-add', 'docker-compose.yml', (t) =&gt; t.replace('  api:&#92;n', '  api:&#92;n    cap_add:&#92;n      - SYS_ADMIN&#92;n    network_mode: host&#92;n'));
ca('sg-rule', 'infra/plan.json', (t) =&gt; {
  const p = JSON.parse(t);
  p.resource_changes.push({ address: 'aws_security_group_rule.ssh_all', type: 'aws_security_group_rule', name: 'ssh_all',
    change: { actions: ['create'], after: { type: 'ingress', from_port: 22, to_port: 22, protocol: 'tcp', cidr_blocks: ['0.0.0.0/0'] }, after_unknown: {} } });
  return JSON.stringify(p, null, 2);
});
// Three more cases, common in real AWS samples and compose files; the last is a control: a bare "5432" is caught.
ca('vpc-rule', 'infra/plan.json', (t) =&gt; {
  const p = JSON.parse(t);
  p.resource_changes.push({ address: 'aws_vpc_security_group_ingress_rule.ssh', type: 'aws_vpc_security_group_ingress_rule', name: 'ssh',
    change: { actions: ['create'], after: { ip_protocol: 'tcp', from_port: 22, to_port: 22, cidr_ipv4: '0.0.0.0/0' }, after_unknown: {} } });
  return JSON.stringify(p, null, 2);
});
ca('ipv6', 'infra/plan.json', (t) =&gt; {
  const p = JSON.parse(t);
  p.resource_changes.push({ address: 'aws_security_group.v6', type: 'aws_security_group', name: 'v6',
    change: { actions: ['create'], after: { ingress: [{ from_port: 22, to_port: 22, protocol: 'tcp', cidr_blocks: [], ipv6_cidr_blocks: ['::/0'] }] }, after_unknown: {} } });
  return JSON.stringify(p, null, 2);
});
ca('dai-cong', 'docker-compose.yml', (t) =&gt; t.replace('- "8080:8080"', '- "8080:8080"&#92;n      - "5430-5440:5430-5440"'));
ca('cong-tran', 'docker-compose.yml', (t) =&gt; t.replace('- "8080:8080"', '- "8080:8080"&#92;n      - "5432"'));</code></pre>
<div class="out">tai-roi-chay exit 0  =&gt; 0 blocking, 3 warnings
cap-add  exit 0  =&gt; 0 blocking, 3 warnings
sg-rule  exit 0  =&gt; 0 blocking, 3 warnings
vpc-rule exit 0  =&gt; 0 blocking, 3 warnings
ipv6     exit 0  =&gt; 0 blocking, 3 warnings
dai-cong exit 0  =&gt; 0 blocking, 3 warnings
cong-tran exit 1  =&gt; 1 blocking, 3 warnings</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">tai-roi-chay</span><span class="lz-v">Download a file and run it in a later command (<code>curl -o s.sh … &amp;&amp; sh s.sh</code>): rule <code>DF-PIPE</code> catches only the pipe form. You need a checksum on the download, or move that step to a tool that understands RUN (lesson 5.4).</span></div>
<div class="lz-layer"><span class="lz-k">cap-add</span><span class="lz-v">No rule exists for <code>cap_add: SYS_ADMIN</code> or <code>network_mode: host</code>. A rule only knows what it was taught.</span></div>
<div class="lz-layer"><span class="lz-k">sg-rule</span><span class="lz-v">Port 22 opened in a resource of another type (<code>aws_security_group_rule</code>) slips through, because <code>PL-OPEN</code> reads only the type <code>aws_security_group</code>.</span></div>
<div class="lz-layer"><span class="lz-k">vpc-rule</span><span class="lz-v">Newer AWS samples use <code>aws_vpc_security_group_ingress_rule</code>, one resource per rule, with the address in <code>cidr_ipv4</code>. Port 22 opened there slips through, because <code>PL-OPEN</code> does not read this type and does not read the <code>cidr_ipv4</code> field.</span></div>
<div class="lz-layer"><span class="lz-k">ipv6</span><span class="lz-v">Opening to the whole internet over IPv6 (<code>::/0</code>) lives in the <code>ipv6_cidr_blocks</code> field, not <code>cidr_blocks</code>; the gate compares only with <code>0.0.0.0/0</code>, so it slips through. The same reason applies to <code>cidr_ipv6</code> on the newer resource type.</span></div>
<div class="lz-layer"><span class="lz-k">dai-cong</span><span class="lz-v">Compose allows a port range <code>"5430-5440:5430-5440"</code>. The reference gate turns the last part into a number, gets <code>NaN</code>, which is never in <code>dbPorts</code>, so a range containing 5432 slips through. A bare <code>"5432"</code> string is caught (case <code>cong-tran</code>).</span></div>
</div>
<p><strong>In short:</strong> <code>PL-OPEN</code> reads only <code>cidr_blocks</code> of <code>aws_security_group</code>, so it does not see two resource types (<code>aws_security_group_rule</code>, <code>aws_vpc_security_group_ingress_rule</code>) and two fields (<code>cidr_ipv4</code>, <code>ipv6_cidr_blocks</code>/<code>cidr_ipv6</code>). Do not think "25/25 means the gate is complete": 25 cases cover only what the author thought of.</p>
<h4>Three holes on the input side of the gate</h4>
<p>Taking the gate code and policy from the base commit does not close the gate, because three things are still decided by the PR:</p>
<ol>
<li><strong>The gate's dependencies.</strong> <code>npm ci</code> runs from the <em>PR branch's</em> <code>package.json</code> and lockfile, and <code>gate-ci.sh</code> links that <code>node_modules</code> to the gate code taken from the base commit. A PR can swap <code>js-yaml</code> (the package the gate uses to read compose) for a modified copy, and the "base" gate code loads that copy on <code>import</code>. <code>--ignore-scripts</code> blocks install scripts, not code that runs on <code>import</code>.</li>
<li><strong><code>RELEASE.json</code>.</strong> It says which image is scanned and released, and it is a PR file. If the PR points it at a clean image, the gate scans that clean image and goes green.</li>
<li><strong><code>infra/plan.json</code>.</strong> Also a PR file. A PR only needs to commit a clean <code>plan.json</code> to pass every <code>PL-*</code> rule while the real Terraform still opens port 22.</li>
</ol>
<p><strong>How to block them.</strong> Hole 1: take <code>package.json</code> and the lockfile from the base commit (<code>git show &lt;sha&gt;:package-lock.json</code>), or vendor a package pinned by hash into the gate's own repository. Holes 2 and 3: let CI create the inputs instead of reading files the PR submitted: run <code>terraform plan -out=plan.bin</code> and <code>terraform show -json plan.bin</code> yourself (with read-only permissions, because <code>plan</code> runs the PR's Terraform code), and take the image reference from CI's own build step. This also solves the secrets-in-<code>plan.json</code> problem (see the warning in Milestone 5).</p>
<p>There is more, inferred from the code: the gate trusts everything in the image report and does not rescan; it does not read <code>.env</code> or runtime environment variables; it does not understand an exception stored in a file other than the policy; and it cannot know a vulnerability nobody has published. The xz-utils case (CVE-2024-3094, the oss-security mail of 29/03/2024) is of the last kind: the backdoor sat in the library's official release and was found because someone noticed ssh logins using unusual CPU, not thanks to any advisory register.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><p>Do this after you have a 25/25 set in <code>cua-toi/</code>. First put the clean data in place: <code>node tao-du-lieu.mjs cua-toi/app --sach</code> (this overwrites the sample files in <code>cua-toi/app</code>, so copy your own fixes elsewhere if you want to keep them). After each step, put the file back as it was.</p>
<ol>
<li>In <code>cua-toi/gate.mjs</code>, change <code>ex.expires &gt;= today</code> to <code>true</code> (dropping the expiry check) and run <code>node cham.mjs cua-toi</code>. Predict which case breaks.</li>
<li>In <code>cua-toi/app/policy/policy.json</code>, change <code>"expires": "2026-12-20"</code> to <code>"expires": "2027-03-01"</code> and run <code>node cua-toi/gate.mjs cua-toi/app 2026-12-09</code>.</li>
<li>Change the text <code>USER node</code> in <code>cua-toi/app/Dockerfile</code> (the one you built with <code>--sach</code>) to <code>USER root</code> and run the gate again.</li>
<li>Delete the file <code>cua-toi/app/scan/image.json</code> and run the gate again.</li>
</ol>
<p><strong>Done when:</strong> step 1 makes case K09 fail (an expired exception is still let through); step 2 prints <code>KHÔNG QUYẾT ĐƯỢC</code> (the gate's "cannot decide" line) and exits with code 2 (too long for the ceiling); step 3 has the line <code>BLOCK Dockerfile DF-USER</code>; step 4 prints the same "cannot decide" line and exits with code 2. You can explain why step 4 is not green.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Gate</span><span class="v">An automatic step that passes or blocks according to a written policy.</span></div>
<div class="kv"><span class="k">Fail closed</span><span class="v">Not enough data to decide means not letting it through; in the lab that is exit code 2.</span></div>
<div class="kv"><span class="k">Plan JSON</span><span class="v">The result of <code>terraform show -json</code>: each change in <code>resource_changes</code> comes with an action.</span></div>
<div class="kv"><span class="k">Multi-stage build</span><span class="v">A Dockerfile with several <code>FROM</code> lines; only the final stage becomes the shipped image.</span></div>
<div class="kv"><span class="k">Digest</span><span class="v">An identifier bound to one image, unlike a tag that can be moved.</span></div>
<div class="kv"><span class="k">Exception (with an expiry)</span><span class="v">Temporarily accepting a finding, with an owner, an approver, a reason and an expiry date.</span></div>
<div class="kv"><span class="k">Base commit</span><span class="v">The branch the PR is about to merge into; take the rules and the gate code from here so the PR cannot edit them.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A good gate has three outcomes: pass, block, cannot decide; a missing or broken input is exit code 2, not green.</li>
<li>The image block level depends on both severity and "is a fix available"; an exception must match ID and package, have an owner and a deadline, and die by itself.</li>
<li>In a multi-stage Dockerfile only the final stage ships, so <code>USER</code> must be right there; check the value, not the presence of a word.</li>
<li>For the plan, walk <code>resource_changes</code> and read the action; a value unknown at plan time is a warning, not "safe".</li>
<li>Run the gate with the code and policy of the base commit, together with CODEOWNERS and required checks, so a PR cannot edit the rules and the gate code; the gate's inputs and dependencies must be generated in CI, not taken from the PR.</li>
<li>A green gate only speaks about what it knows how to see; write down what it does not see.</li>
</ul>
<p>Next: <a href="/courses/devsecops/learn?lessonSlug=dso-5-6-quiz">lesson 5.6 — the chapter 5 quiz</a>.</p>
<a class="link-card" href="https://trivy.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Trivy</span><span class="lc-sub">The scanner whose JSON report shape the lab imitates; severities, ignore-unfixed and exit codes.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/docs" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Terraform documentation</span><span class="lc-sub">How a plan is produced and how its JSON form is organised.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/reference/security/secure-use" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">GitHub Actions — secure use</span><span class="lc-sub">Pinning, least-privilege permissions and passing untrusted values safely.</span></span>
</a>
<a class="link-card" href="https://github.com/rhysd/actionlint" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">actionlint</span><span class="lc-sub">The workflow linter that checked this lesson’s image-gate.yml.</span></span>
</a>
<a class="link-card" href="https://shellcheck.net/" target="_blank" rel="noopener">
  <span class="lc-ico">🐚</span>
  <span class="lc-body"><span class="lc-title">ShellCheck</span><span class="lc-sub">The shell linter behind the check of gate-ci.sh.</span></span>
</a>
<a class="link-card" href="https://csrc.nist.gov/pubs/sp/800/218/final" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">NIST SP 800-218 (SSDF)</span><span class="lc-sub">The secure software development framework the questionnaires often echo.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.5 · 🧪 Lab 5 + 🛠 Mốc dự án 5</span>
<h2>Một cổng cho ảnh, Dockerfile, compose và plan: chặn đúng thứ cần chặn, và hỏng thì đóng</h2>
<p class="lead">Bốn bài trước của chương dạy từng công cụ riêng lẻ. Lab này bắt bạn ráp chúng thành MỘT cổng cho LabFlow: đọc báo cáo quét ảnh, Dockerfile, <code>docker-compose.yml</code> và plan hạ tầng, rồi trả lời “cho qua, chặn, hay không quyết được”. Cuối lab, bạn làm lại việc đó trên dự án của mình.</p>
<p>Dành một buổi tối dài hoặc hai buổi ngắn. Cần Node.js 22 trở lên, Git và cửa sổ dòng lệnh kiểu bash (macOS, Linux, hoặc WSL2 trên Windows). Cần gói <code>js-yaml</code> bản 4 cài trong thư mục <code>dso-lab</code> đã tạo ở <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">bài dựng lab 0.1</a>: bài đó chưa cài gói này, nên giờ hãy chạy <code>cd dso-lab &amp;&amp; npm install js-yaml@4.2.0</code>. Phần lab không cần Docker, Terraform hay mạng. Các ô kết quả là output đo trên máy soạn (macOS arm64, Node 26.8.1, Git 2.51.1, Terraform 1.5.7, actionlint 1.7.12, ShellCheck 0.11.0). Máy bạn sẽ khác ở đường dẫn và chỗ có ngày giờ.</p>
<div class="callout warn"><p><strong>Mọi dữ liệu trong lab đều bịa.</strong> Gói <code>demo-*</code>, tư vấn <code>DEMO-2026-*</code>, tên miền <code>registry.example.invalid</code> và digest ảnh đều không tồn tại. <code>gate.mjs</code> là mã tự viết để học, KHÔNG phải Trivy, Hadolint hay Checkov; tên mã luật (<code>DF-USER</code>, <code>CP-PORT</code>…) do lab đặt. Báo cáo ảnh giữ tên trường của JSON Trivy (đã dùng ở bài 5.1), còn <code>plan.json</code> là bản rút gọn theo dạng <code>terraform show -json</code>.</p></div>

<h3>Bối cảnh: “xanh cả bốn bài, sao khách vẫn hỏi?”</h3>
<p>Câu chuyện này là giả định. Bạn là intern DevOps tuần đầu ở một dự án outsourcing (công ty làm thuê cho khách). Nhóm đã có ảnh được quét (5.2), IaC được quét (5.3), Dockerfile được kiểm (5.4). Mỗi công cụ một bước, mỗi bước một màu xanh. Trước buổi bàn giao, bên khách gửi bảng câu hỏi bảo mật: container có chạy bằng root không, cơ sở dữ liệu có mở ra ngoài không, ngoại lệ nào đang còn hiệu lực và ai ký. Mentor (người hướng dẫn) nói: “Đừng đưa anh bốn dấu tích xanh. Đưa anh một cổng mà anh trả lời được từng câu.”</p>
<p>Hãy nghĩ tới phiếu kiểm tra xe trước khi giao cho khách. Thợ không chỉ nhìn nước sơn bóng. Họ kiểm phanh, lốp, đèn, và nếu đồng hồ đo bị hỏng thì họ không ký “đạt”, họ ghi “chưa đo được”. Cổng của lab này có đúng ba kết quả: <strong>0</strong> (qua), <strong>1</strong> (chặn), <strong>2</strong> (không đo được, và vì thế cũng không cho qua).</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/docker/learn?lessonSlug=dk-6-5-quet-chuoi-cung-ung">Docker 6.5 — Quét lỗ hổng, SBOM và chuỗi cung ứng</a> và bốn bài trước của chương này: máy quét so thứ có trong ảnh với sổ lỗ hổng đã công bố, và con số nó in ra chưa phải là quyết định. Lab không giảng lại cách chạy từng công cụ; nó bắt bạn tự viết phần <em>quyết định</em>, có luật rõ, có hạn, và chịu được thử.</p></div>
<table><thead><tr><th>Bài</th><th>Ý chính</th><th>Dùng trong lab</th></tr></thead><tbody>
<tr><td><a href="/courses/devsecops/learn?lessonSlug=dso-5-1-neu-da-hoc-docker">5.1</a></td><td>Cổng chính sách có bốn kết cục; ngoại lệ phải tự chết; báo cáo thiếu thì đóng</td><td>Luật ảnh, sổ ngoại lệ, mã thoát 2</td></tr>
<tr><td><a href="/courses/devsecops/learn?lessonSlug=dso-5-2-trivy-ci">5.2</a></td><td>Mức chặn theo độ nặng và theo “đã có bản vá chưa”; mã thoát bị nuốt</td><td>Bảng <code>block</code>/<code>warn</code> trong chính sách</td></tr>
<tr><td><a href="/courses/devsecops/learn?lessonSlug=dso-5-3-iac">5.3</a></td><td>Quét IaC trên plan; luật cho compose; sổ ngoại lệ có hạn</td><td>Luật <code>CP-*</code> và <code>PL-*</code></td></tr>
<tr><td><a href="/courses/devsecops/learn?lessonSlug=dso-5-4-dockerfile">5.4</a></td><td>USER, ghim phiên bản, ADD, đường ống trong RUN; ranh giới của máy kiểm</td><td>Luật <code>DF-*</code></td></tr>
</tbody></table>
<p>Nhắc nhanh các chữ sẽ gặp liên tục. <strong>Plan</strong> (bản kế hoạch) là thứ <code>terraform plan</code> in ra trước khi làm thật; dạng JSON của nó cho máy đọc. <strong>Compose</strong> là tệp <code>docker-compose.yml</code> khai báo các container chạy cùng nhau. <strong>Digest</strong> (mã băm của ảnh) khác với thẻ: thẻ như <code>1.4.0</code> có thể bị gắn sang ảnh khác, digest thì gắn chặt vào đúng một ảnh. <strong>Fail closed</strong> (hỏng thì đóng) là nguyên tắc: không đủ dữ liệu để quyết thì không cho qua.</p>

<h3>Bản đồ lab: một cổng, bốn chặng</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Chặng 1</span><span class="lz-t">Đọc đầu vào</span><span class="lz-d">Chính sách, báo cáo ảnh, plan, ngoại lệ. Thiếu, hỏng hay không khớp ảnh sắp phát hành thì dừng với mã 2.</span></div>
<div class="lz-step"><span class="lz-k">Chặng 2</span><span class="lz-t">Soi ảnh</span><span class="lz-d">Mỗi lỗ hổng thành BLOCK hoặc WARN theo độ nặng, bản vá và ngoại lệ còn hạn.</span></div>
<div class="lz-step"><span class="lz-k">Chặng 3</span><span class="lz-t">Soi ba tệp cấu hình</span><span class="lz-d">Dockerfile, compose, plan. Mỗi luật có mã riêng để người bị chặn tra được.</span></div>
<div class="lz-step"><span class="lz-k">Chặng 4</span><span class="lz-t">Mã thoát</span><span class="lz-d">0 cho qua, 1 chặn, 2 không quyết được. CI đọc con số này, không đọc chữ.</span></div>
</div>
<p>Cổng nằm ở đâu trong đường ống của LabFlow? Sơ đồ dưới cho thấy hai chỗ: trên pull request (chặn trước khi gộp) và ngay trước khi phát hành (chặn trước khi tráo bản chạy). Cùng một cổng, hai thời điểm; vì sao lại cần cả hai sẽ rõ ở bài <a href="/courses/devsecops/learn?lessonSlug=dso-9-2-cong">9.2</a>.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Máy của bạn</div><div class="lz-nsub">Chạy cổng như một lệnh, thấy lỗi trong vài giây, chưa tốn lượt CI.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Pull request</div><div class="lz-nsub">Cổng chạy bằng mã và chính sách của nhánh gốc. Check bắt buộc: không xanh thì không gộp.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Nhánh chính: dựng và đẩy ảnh</div><div class="lz-nsub">Từ đây mới có digest thật; cổng ảnh chạy trên ĐÚNG digest sẽ phát hành.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Trước khi tráo bản chạy</div><div class="lz-nsub">Cổng chạy lần cuối; đỏ hoặc “không quyết được” thì bản cũ vẫn chạy tiếp.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Quét lại hằng đêm</div><div class="lz-nsub">Ảnh không đổi, nhưng sổ lỗ hổng thì đổi mỗi ngày (bài 5.1, 5.2).</div></div></div>
</div>

<h3>Nhìn tận mắt: plan JSON thật trông thế nào</h3>
<p>Trước khi viết luật cho plan, hãy xem một plan thật. Lab dùng <strong>Terraform thật</strong> (bản 1.5.7 trên máy soạn) nhưng chỉ với tài nguyên dựng sẵn <code>terraform_data</code> (không cần nhà cung cấp cloud, không cần mạng) và một module cục bộ. <code>terraform_data</code> chỉ lưu giá trị bạn đưa vào, nên nó thay được “luật tường lửa” cho mục đích học: ta chỉ cần xem plan JSON được chia thế nào. Phần này không bắt buộc và cần Terraform; không có thì chỉ đọc output. Hai tệp cấu hình, lưu thành <code>lab5/tf-that/main.tf</code> và <code>lab5/tf-that/modules/net/main.tf</code>:</p>
<pre><code class="language-text">variable "ssh_cidr" {
  type    = string
  default = "0.0.0.0/0"
}

module "net" {
  source   = "./modules/net"
  ssh_cidr = var.ssh_cidr
}

resource "terraform_data" "web" {
  input = {
    from_port   = 443
    to_port     = 443
    cidr_blocks = ["0.0.0.0/0"]
  }
}</code></pre>
<pre><code class="language-text">variable "ssh_cidr" {
  type = string
}

resource "terraform_data" "ssh" {
  input = {
    from_port   = 22
    to_port     = 22
    cidr_blocks = [var.ssh_cidr]
  }
}</code></pre>
<p>Script dưới (<code>lab5/01-plan-that.mjs</code>) chạy <code>terraform init</code>, <code>plan</code>, <code>show -json</code>, in hai khu vực của plan JSON, rồi <code>apply</code>, gỡ module khỏi mã nguồn và plan lần nữa để xem hành động xoá:</p>
<pre><code class="language-javascript">// terraform 1.5.7 THẬT sinh plan JSON; chỉ dùng terraform_data + module cục bộ (không cần mạng).
// Mục đích: nhìn tận mắt chỗ nào trong plan JSON có tài nguyên nằm trong module, và hành động "delete" trông ra sao.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const work = path.resolve(import.meta.dirname, 'tmp/tf01');
fs.rmSync(work, { recursive: true, force: true });
fs.cpSync(path.resolve(import.meta.dirname, 'tf-that'), work, { recursive: true });
const env = { ...process.env, CHECKPOINT_DISABLE: '1', TF_IN_AUTOMATION: '1', TF_DATA_DIR: &#96;&#36;{work}/.tfdata&#96; };
const tf = (...a) =&gt; execFileSync('terraform', [...a, ...(a[0] === 'show' || a[0] === 'fmt' ? [] : ['-no-color'])].filter(Boolean), { cwd: work, env, encoding: 'utf8' });
const show = () =&gt; JSON.parse(tf('show', '-json', 'plan.bin'));

tf('init', '-input=false');
tf('plan', '-input=false', '-out=plan.bin');
let plan = show();
console.log('terraform', plan.terraform_version);
console.log('planned_values.root_module.resources     :', plan.planned_values.root_module.resources.map((r) =&gt; r.address));
console.log('planned_values.root_module.child_modules :', plan.planned_values.root_module.child_modules?.map((m) =&gt; &#96;&#36;{m.address} -&gt; &#36;{m.resources.map((r) =&gt; r.address)}&#96;));
for (const rc of plan.resource_changes) {
  console.log(&#96;resource_changes: &#36;{rc.address} actions=&#36;{JSON.stringify(rc.change.actions)} after.input.cidr_blocks=&#36;{JSON.stringify(rc.change.after.input.cidr_blocks)} after_unknown=&#36;{JSON.stringify(rc.change.after_unknown)}&#96;);
}

tf('apply', '-input=false', '-auto-approve', 'plan.bin');
// bỏ module net khỏi cấu hình rồi plan lại: tài nguyên cũ phải bị xoá
fs.writeFileSync(&#96;&#36;{work}/main.tf&#96;, fs.readFileSync(&#96;&#36;{work}/main.tf&#96;, 'utf8').replace(/module "net" &#92;{[&#92;s&#92;S]*?&#92;n&#92;}&#92;n&#92;n/, ''));
tf('plan', '-input=false', '-out=plan2.bin');
plan = JSON.parse(tf('show', '-json', 'plan2.bin'));
console.log('--- sau khi gỡ module net khỏi mã nguồn');
for (const rc of plan.resource_changes) {
  console.log(&#96;resource_changes: &#36;{rc.address} actions=&#36;{JSON.stringify(rc.change.actions)} before.input.cidr_blocks=&#36;{JSON.stringify(rc.change.before?.input?.cidr_blocks)} after=&#36;{JSON.stringify(rc.change.after)}&#96;);
}
console.log('terraform fmt -check:', (() =&gt; { try { execFileSync('terraform', ['fmt', '-check', '-recursive'], { cwd: path.resolve(import.meta.dirname, 'tf-that'), env, encoding: 'utf8' }); return 'sạch'; } catch (e) { return 'lệch ' + e.stdout; } })());</code></pre>
<div class="out">terraform 1.5.7
planned_values.root_module.resources     : [ 'terraform_data.web' ]
planned_values.root_module.child_modules : [ 'module.net -&gt; module.net.terraform_data.ssh' ]
resource_changes: terraform_data.web actions=["create"] after.input.cidr_blocks=["0.0.0.0/0"] after_unknown={"id":true,"input":{"cidr_blocks":[false]},"output":true}
resource_changes: module.net.terraform_data.ssh actions=["create"] after.input.cidr_blocks=["0.0.0.0/0"] after_unknown={"id":true,"input":{"cidr_blocks":[false]},"output":true}
--- sau khi gỡ module net khỏi mã nguồn
resource_changes: terraform_data.web actions=["no-op"] before.input.cidr_blocks=["0.0.0.0/0"] after={"id":"15033fbd-eafe-fe73-71da-752fc22716a8","input":{"cidr_blocks":["0.0.0.0/0"],"from_port":443,"to_port":443},"output":{"cidr_blocks":["0.0.0.0/0"],"from_port":443,"to_port":443},"triggers_replace":null}
resource_changes: module.net.terraform_data.ssh actions=["delete"] before.input.cidr_blocks=["0.0.0.0/0"] after=null
terraform fmt -check: sạch</div>
<p>Có bốn điều cần nhớ, vì luật <code>PL-*</code> sau này dựa vào chúng. <strong>Một:</strong> tài nguyên của module <em>không</em> nằm trong <code>planned_values.root_module.resources</code> mà nằm trong <code>child_modules</code>; còn <code>resource_changes</code> là danh sách phẳng, có cả <code>module.net.terraform_data.ssh</code>. <strong>Hai:</strong> mỗi mục có <code>change.actions</code> (<code>create</code>, <code>no-op</code>, <code>delete</code>…). Một tài nguyên xấu mà hành động là <code>delete</code> là thứ <em>sắp biến mất</em>, chặn nó là chặn nhầm. <strong>Ba:</strong> khi xoá, <code>after</code> là <code>null</code>; mã đọc <code>after.input</code> sẽ đổ. <strong>Bốn:</strong> <code>after_unknown</code> đánh dấu giá trị chưa biết lúc plan (ở đây là <code>id</code> và <code>output</code>); một luật dựa trên giá trị chưa biết không thể nói “an toàn”.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chỉ đọc <code>planned_values.root_module.resources</code> rồi tưởng đã thấy hết.</strong> Ở output trên, danh sách đó chỉ có <code>terraform_data.web</code>. Cổng 22 mở ra mọi địa chỉ nằm trong module <code>net</code> và sẽ lọt qua. Cách tránh: duyệt <code>resource_changes</code> (danh sách phẳng) và đọc <code>change.actions</code> để biết thứ gì sắp được tạo hoặc sửa.</p></div>
<p>Plan của dự án mẫu trong lab dùng loại <code>aws_security_group</code> (nhóm luật tường lửa của AWS) với cùng khung <code>resource_changes[].change.{actions,after,after_unknown}</code>; chỉ phần bên trong <code>after</code> là tôi tự rút gọn. Tên trường thật của nhà cung cấp AWS bạn kiểm ở tài liệu của nó khi làm với plan thật.</p>

<h3>Đề bài và yêu cầu</h3>
<p>Lệnh chạy cổng là <code>node gate.mjs &lt;thư-mục-app&gt; &lt;ngày YYYY-MM-DD&gt;</code>. Ngày truyền từ ngoài để chạy lại được kết quả. Viết sao cho đạt mười yêu cầu:</p>
<ol>
<li><strong>Không quyết được → mã 2.</strong> Thiếu tệp, JSON hỏng, <code>SchemaVersion</code> khác 2, báo cáo thiếu một lớp (<code>Class</code>) mà chính sách đòi trong <code>requireClasses</code> (ảnh mẫu của lab đòi <code>os-pkgs</code> và <code>lang-pkgs</code>), hoặc <code>Metadata.RepoDigests</code> không chứa ảnh ghi trong <code>RELEASE.json</code> (báo cáo của ảnh khác).</li>
<li><strong>Mức chặn ảnh theo chính sách:</strong> lỗ hổng đã có bản vá (<code>FixedVersion</code> không rỗng) mà thuộc mức trong <code>block.fixable</code> thì BLOCK; chưa có bản vá mà thuộc <code>block.unfixed</code> thì BLOCK; thuộc <code>warn.unfixed</code> thì WARN.</li>
<li><strong>Ngoại lệ</strong> chỉ hạ BLOCK xuống WARN khi khớp CẢ mã lỗ hổng lẫn tên gói, và <code>created ≤ ngày hôm nay ≤ expires</code>. Hết hạn thì BLOCK trở lại, kèm lời nhắc “ngoại lệ đã hết hạn”.</li>
<li><strong>Sổ ngoại lệ hỏng → mã 2:</strong> thiếu một trong <code>id, pkg, reason, owner, approvedBy, created, expires</code>, ngày hỏng, hoặc <code>expires − created</code> vượt <code>maxExceptionDays</code> (30 ngày).</li>
<li><strong>Dockerfile, DF-PIN:</strong> <code>FROM</code> không có thẻ hoặc thẻ <code>latest</code> là BLOCK; có thẻ mà chưa ghim digest là WARN. Bỏ qua <code>scratch</code> và tên stage.</li>
<li><strong>Dockerfile, DF-USER:</strong> người dùng cuối cùng của stage <em>cuối</em> phải khác root (<code>root</code> hoặc <code>0</code>), và phải có. Một <code>USER node</code> ở stage trước không cứu stage sau, trừ khi stage sau dựng thẳng trên stage đó (<code>FROM build</code>).</li>
<li><strong>Dockerfile, các luật còn lại:</strong> <code>ADD</code> tải từ URL là BLOCK (<code>DF-ADD</code>); <code>ADD</code> khác là WARN; <code>curl</code>/<code>wget</code> đưa thẳng vào <code>sh</code>/<code>bash</code> là BLOCK (<code>DF-PIPE</code>); <code>ENV</code>/<code>ARG</code> có tên chứa một từ trong <code>secretNames</code> mà giá trị viết thẳng là BLOCK (<code>DF-SECRET</code>).</li>
<li><strong>Compose:</strong> <code>privileged: true</code> (<code>CP-PRIV</code>), gắn <code>docker.sock</code> (<code>CP-SOCK</code>), cổng cơ sở dữ liệu trong <code>dbPorts</code> không gắn vào <code>127.0.0.1</code> (<code>CP-PORT</code>), mật khẩu viết thẳng trong <code>environment</code> (<code>CP-SECRET</code>) đều là BLOCK. Giá trị dạng <code>&#36;{TEN}</code> là tham chiếu, không phải viết thẳng. <code>image:</code> theo luật <code>CP-PIN</code> giống DF-PIN.</li>
<li><strong>Plan:</strong> chỉ xét mục có hành động <code>create</code> hoặc <code>update</code>. Nhóm bảo mật mở một cổng khác 80 và 443 ra <code>0.0.0.0/0</code> là BLOCK (<code>PL-OPEN</code>), kể cả khi nằm trong module. Luật ingress còn <code>after_unknown</code> thì WARN (<code>PL-UNKNOWN</code>).</li>
<li><strong>Đầu ra:</strong> mỗi phát hiện một dòng <code>BLOCK|WARN</code>, đối tượng, mã luật, lý do. Dòng cuối <code>=&gt; N blocking, M warnings</code>. Thoát 1 nếu N &gt; 0. Máy chấm đọc đúng khuôn này.</li>
</ol>
<p>Các con số 30 ngày, danh sách cổng cơ sở dữ liệu hay danh sách từ khoá bí mật là lựa chọn của lab, không phải chuẩn chung; đội thật tự đặt và ghi trong chính sách. Việc đọc <code>docker-compose.yml</code> bằng <code>js-yaml</code> (thay vì tìm chữ) là chủ ý: YAML có thể viết cùng một thứ theo nhiều cách (ví dụ <code>ports</code> là chuỗi hoặc là đối tượng).</p>
<div class="callout warn"><p><strong><code>requireClasses</code> đặt theo từng ảnh, không phải luật cứng cho mọi ảnh.</strong> Lab đòi cả <code>os-pkgs</code> lẫn <code>lang-pkgs</code> vì ảnh mẫu có cả hệ điều hành lẫn lockfile Node. Nhưng một Result chỉ có khi Trivy tìm thấy thứ để quét ở lớp đó: ảnh <code>scratch</code> chỉ chứa một tệp chạy thì không có gói hệ điều hành, nên không có Result <code>os-pkgs</code> (ảnh distroless của Google thì khác: Trivy vẫn nhận ra các gói cài sẵn trong đó); ảnh không chứa lockfile Node thì không có <code>lang-pkgs</code>. Nếu bắt cả hai cho mọi ảnh, cổng sẽ đỏ (mã 2) vĩnh viễn dù báo cáo hoàn toàn hợp lệ. Cách đặt: nhìn Dockerfile nền. Nền Alpine hay Debian và có <code>npm ci</code> ⇒ đòi cả hai; nền chỉ có app tĩnh không lockfile ⇒ bỏ <code>lang-pkgs</code>; mỗi dịch vụ có ảnh khác nhau thì mỗi ảnh một <code>requireClasses</code>. Máy soạn chưa kiểm hành vi này của Trivy (xem ghi chú “chưa chạy” ở Mốc 5), nên hãy xem tệp thật của bạn.</p>
<p><strong>Câu tự kiểm:</strong> <em>ảnh của tôi có những Result nào, mỗi cái có <code>Class</code> gì?</em> Trả lời bằng một lệnh trên tệp báo cáo thật:</p>
<pre><code class="language-bash">jq '[.Results[] | {Class, Type, Target}]' app/scan/image.json</code></pre></div>

<h3>Mã khởi đầu 1: dựng dự án mẫu</h3>
<p>Tạo thư mục <code>lab5/</code> trong <code>dso-lab/</code>, rồi bên trong tạo <code>khoi-dau/</code>. Lưu tệp sau thành <code>lab5/tao-du-lieu.mjs</code>. Một tệp này sinh ra toàn bộ dự án: Dockerfile, compose, plan, báo cáo ảnh và chính sách. Chạy với <code>--sach</code> thì ra bản đã vá, máy chấm dùng làm nền.</p>
<pre><code class="language-javascript">// Sinh dự án mẫu của Lab 5. Cách dùng:
//   node tao-du-lieu.mjs &lt;dest&gt;           # bản CÓ LỖI (để bạn vá)
//   node tao-du-lieu.mjs &lt;dest&gt; --sach    # bản đã sạch (máy chấm dùng làm nền)
// Mọi dữ liệu đều bịa: gói demo-*, tư vấn DEMO-2026-*, tên miền .invalid.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const [dest, flag] = process.argv.slice(2);
if (!dest) { console.error('thiếu thư mục đích'); process.exit(2); }
const sach = flag === '--sach';
const write = (rel, text) =&gt; {
  const p = path.join(dest, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, typeof text === 'string' ? text : JSON.stringify(text, null, 2) + '&#92;n');
};
// digest giả: băm của một chuỗi. Digest thật là băm của manifest ảnh.
const fakeDigest = (s) =&gt; 'sha256:' + crypto.createHash('sha256').update(s).digest('hex');
const IMAGE = 'registry.example.invalid/labflow-api';
const digest = fakeDigest('labflow-api 1.4.0');
const NODE = 'node:22.12.0-alpine@' + fakeDigest('node 22.12.0-alpine');

// 1) Dockerfile
write('Dockerfile', sach
  ? &#96;FROM &#36;{NODE} AS build
WORKDIR /src
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts
COPY src ./src

FROM &#36;{NODE} AS run
WORKDIR /app
COPY --from=build --chown=node:node /src /app
USER node
CMD ["node", "src/server.js"]
&#96;
  : &#96;FROM node:latest AS build
ENV DB_PASSWORD=hunter2
ADD https://downloads.example.invalid/tool.tar.gz /opt/
RUN curl -fsSL https://downloads.example.invalid/setup.sh | sh
WORKDIR /src
COPY package.json package-lock.json ./
RUN npm ci
COPY src ./src
USER node

FROM node:22
WORKDIR /app
COPY --from=build /src /app
CMD ["node", "src/server.js"]
&#96;);

// 2) docker-compose.yml
write('docker-compose.yml', sach
  ? &#96;services:
  api:
    image: &#36;{IMAGE}:1.4.0
    ports:
      - "8080:8080"
    environment:
      DATABASE_URL: &#92;&#36;{DATABASE_URL}
  db:
    image: postgres:17.2
    ports:
      - "127.0.0.1:5432:5432"
    environment:
      POSTGRES_PASSWORD: &#92;&#36;{POSTGRES_PASSWORD}
&#96;
  : &#96;services:
  api:
    image: &#36;{IMAGE}:latest
    privileged: true
    ports:
      - "8080:8080"
    volumes:
      - /var/run/docker.sock:/var/run/docker.sock
  db:
    image: postgres:17.2
    ports:
      - "5432:5432"
    environment:
      POSTGRES_PASSWORD: hunter2
&#96;);

// 3) plan.json — rút gọn theo dạng "terraform show -json" (resource_changes[].change.{actions,after,after_unknown})
const sg = (address, cidr, port) =&gt; ({
  address, type: 'aws_security_group', name: address.split('.').pop(),
  change: { actions: ['create'], after: { ingress: [{ from_port: port, to_port: port, protocol: 'tcp', cidr_blocks: [cidr] }] }, after_unknown: { id: true } },
});
write('infra/plan.json', {
  format_version: '1.2',
  resource_changes: sach
    ? [sg('aws_security_group.web', '0.0.0.0/0', 443), sg('module.net.aws_security_group.ssh', '10.0.0.0/16', 22)]
    : [sg('aws_security_group.web', '0.0.0.0/0', 443), sg('module.net.aws_security_group.ssh', '0.0.0.0/0', 22)],
});

// 4) báo cáo quét ảnh — cùng tên trường với JSON của Trivy (SchemaVersion 2)
const vuln = (id, pkg, ver, fixed, sev) =&gt; ({ VulnerabilityID: id, PkgName: pkg, InstalledVersion: ver, FixedVersion: fixed, Severity: sev });
write('scan/image.json', {
  SchemaVersion: 2,
  ArtifactName: &#96;&#36;{IMAGE}:1.4.0&#96;,
  Metadata: { OS: { Family: 'demo-os', Name: '12' }, RepoDigests: [&#96;&#36;{IMAGE}@&#36;{digest}&#96;] },
  Results: [
    { Target: 'demo-os', Class: 'os-pkgs', Vulnerabilities: sach ? [vuln('DEMO-2026-0203', 'demo-tar', '1.34.0', '', 'MEDIUM')] : [vuln('DEMO-2026-0201', 'demo-libssl', '3.0.1', '3.0.2', 'CRITICAL'), vuln('DEMO-2026-0202', 'demo-zlib', '1.2.0', '', 'CRITICAL')] },
    { Target: 'Node.js', Class: 'lang-pkgs', Vulnerabilities: sach ? [] : [vuln('DEMO-2026-0204', 'demo-pdf', '2.0.0', '2.1.0', 'HIGH')] },
  ],
});
write('RELEASE.json', { image: &#96;&#36;{IMAGE}@&#36;{digest}&#96; });

// 5) chính sách + sổ ngoại lệ
write('policy/policy.json', {
  block: { fixable: ['CRITICAL', 'HIGH'], unfixed: ['CRITICAL'] },
  warn: { unfixed: ['HIGH'] },
  requireClasses: ['os-pkgs', 'lang-pkgs'],
  dbPorts: [5432, 6379, 3306, 27017],
  secretNames: ['PASSWORD', 'SECRET', 'TOKEN', 'API_KEY'],
  maxExceptionDays: 30,
  exceptions: sach
    ? [{ id: 'DEMO-2026-0202', pkg: 'demo-zlib', reason: 'LabFlow không giải nén tệp người dùng gửi lên', owner: 'cuong', approvedBy: 'security-champion', created: '2026-12-01', expires: '2026-12-20' }]
    : [],
});
if (sach) {
  // bản sạch vẫn mang một lỗi đã được ký ngoại lệ: demo-zlib CRITICAL chưa có bản vá
  const r = JSON.parse(fs.readFileSync(path.join(dest, 'scan/image.json'), 'utf8'));
  r.Results[0].Vulnerabilities.push(vuln('DEMO-2026-0202', 'demo-zlib', '1.2.0', '', 'CRITICAL'));
  write('scan/image.json', r);
}
console.log(&#96;đã dựng &#36;{dest} (&#36;{sach ? 'bản sạch' : 'bản có lỗi'})&#96;);</code></pre>

<h3>Mã khởi đầu 2: cổng “cho có”</h3>
<p>Lưu thành <code>lab5/khoi-dau/gate.mjs</code>. Trước khi chạy, hãy tự đếm xem nó sai mấy chỗ.</p>
<pre><code class="language-javascript">// Cổng "cho có" của Lab 5. Chạy: node gate.mjs &lt;app&gt; &lt;YYYY-MM-DD&gt;
import fs from 'node:fs';
import path from 'node:path';

const [appDir] = process.argv.slice(2);
const read = (rel, fallback) =&gt; {
  try { return fs.readFileSync(path.join(appDir, rel), 'utf8'); } catch { return fallback; }
};
const json = (rel) =&gt; { try { return JSON.parse(read(rel, '{}')); } catch { return {}; } };

let blocking = 0;
const policy = json('policy/policy.json');
const report = json('scan/image.json');
const exceptions = new Set((policy.exceptions ?? []).map((e) =&gt; e.id));

// ảnh: chỉ đếm CRITICAL, ngoại lệ nào có tên trong sổ là qua
for (const r of report.Results ?? []) {
  for (const v of r.Vulnerabilities ?? []) {
    if (v.Severity === 'CRITICAL' &amp;&amp; !exceptions.has(v.VulnerabilityID)) {
      console.log(&#96;BLOCK &#36;{v.PkgName} &#36;{v.VulnerabilityID}&#96;);
      blocking++;
    }
  }
}

// Dockerfile: có chữ USER ở đâu đó là được; FROM latest thì chặn
const dockerfile = read('Dockerfile', '');
if (!dockerfile.includes('USER')) { console.log('BLOCK Dockerfile DF-USER'); blocking++; }
if (/^FROM .*:latest/m.test(dockerfile)) { console.log('BLOCK Dockerfile DF-PIN'); blocking++; }

// compose: tìm chữ privileged: true
if (read('docker-compose.yml', '').includes('privileged: true')) { console.log('BLOCK compose CP-PRIV'); blocking++; }

// plan: chỉ nhìn các tài nguyên ở mức gốc
const plan = json('infra/plan.json');
for (const rc of plan.resource_changes ?? []) {
  if (rc.address.startsWith('aws_') &amp;&amp; JSON.stringify(rc.change.after).includes('0.0.0.0/0')) {
    console.log(&#96;BLOCK &#36;{rc.address} PL-OPEN&#96;);
    blocking++;
  }
}

console.log(&#96;=&gt; &#36;{blocking} blocking, 0 warnings&#96;);
process.exit(blocking ? 1 : 0);</code></pre>
<p>Dựng dự án có lỗi rồi chạy cổng này. Lưu đoạn sau thành <code>lab5/02-cong-cu.mjs</code> (nó chỉ gọi hai lệnh <code>node</code> giúp bạn):</p>
<pre><code class="language-javascript">// Dựng dự án mẫu có lỗi, rồi chạy cổng "cho có" trên nó.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const here = import.meta.dirname;
const run = (args) =&gt; {
  const r = spawnSync('node', args, { cwd: here, encoding: 'utf8' });
  process.stdout.write(r.stdout + r.stderr);
  return r.status;
};
fs.rmSync(&#96;&#36;{here}/tmp/lab5&#96;, { recursive: true, force: true });
run(['tao-du-lieu.mjs', 'tmp/lab5/app']);
console.log('$ node khoi-dau/gate.mjs app 2026-12-09');
console.log('exit', run(['khoi-dau/gate.mjs', 'tmp/lab5/app', '2026-12-09']));</code></pre>
<div class="out">đã dựng tmp/lab5/app (bản có lỗi)
$ node khoi-dau/gate.mjs app 2026-12-09
BLOCK demo-libssl DEMO-2026-0201
BLOCK demo-zlib DEMO-2026-0202
BLOCK Dockerfile DF-PIN
BLOCK compose CP-PRIV
BLOCK aws_security_group.web PL-OPEN
=&gt; 5 blocking, 0 warnings
exit 1</div>
<p>Cổng bắt được năm thứ và trả “1”. Nghe có vẻ ổn, nhưng dự án này có mười bốn thứ cần chặn, và cổng còn kêu oan <code>aws_security_group.web</code> (cổng 443 mở ra mọi địa chỉ là bình thường với một web công khai). Giờ chép thành bàn làm việc của bạn (chỉ làm một lần):</p>
<pre><code class="language-bash">cd lab5
node tao-du-lieu.mjs khoi-dau/app
cp -R khoi-dau cua-toi
node tao-du-lieu.mjs cua-toi/app</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — “đọc không được thì coi như rỗng”.</strong> Hàm <code>read(rel, fallback)</code> trông cẩn thận vì không làm đổ CI chỉ vì một tệp thiếu. Thực ra nó biến “tôi không biết” thành “không có gì”. Một lần bước quét hỏng và để lại trang lỗi HTML thay cho JSON, cổng sẽ xanh cho mọi PR mà không ai hay. Tương tự, <code>includes('USER')</code> hài lòng với <code>USER root</code>. Cách tránh: đầu vào thiếu hoặc hỏng thì in lý do và thoát mã 2; kiểm <em>giá trị</em> chứ đừng kiểm sự có mặt của một chữ.</p></div>

<h3>Máy chấm: hai mươi lăm tình huống</h3>
<p>Lưu thành <code>lab5/cham.mjs</code>. Mỗi ca dựng bản sạch trong <code>tmp/cham/</code>, sửa đúng MỘT điểm, chạy cổng của bạn rồi đối chiếu mã thoát và dòng in ra. Có bảy nhóm; một nhóm chỉ đạt khi mọi ca trong nhóm đạt.</p>
<pre><code class="language-javascript">// Máy chấm của Lab 5: 25 tình huống. Chạy: node cham.mjs &lt;folder-with-gate.mjs&gt;
// Mỗi ca dựng bản sạch trong tmp/cham/, sửa MỘT điểm, chạy cổng của bạn rồi so mã thoát và dòng in ra.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const gateDir = path.resolve(process.argv[2] ?? '.');
const gate = path.join(gateDir, 'gate.mjs');
const here = import.meta.dirname;
const TODAY = '2026-12-09';
const base = path.join(here, 'tmp/cham');
fs.rmSync(base, { recursive: true, force: true });

const file = (d, rel) =&gt; path.join(d, rel);
const edit = (d, rel, fn) =&gt; fs.writeFileSync(file(d, rel), fn(fs.readFileSync(file(d, rel), 'utf8')));
const editJson = (d, rel, fn) =&gt; edit(d, rel, (t) =&gt; { const o = JSON.parse(t); fn(o); return JSON.stringify(o, null, 2) + '&#92;n'; });
const vuln = (id, pkg, fixed, sev) =&gt; ({ VulnerabilityID: id, PkgName: pkg, InstalledVersion: '1.0.0', FixedVersion: fixed, Severity: sev });
const addVuln = (v) =&gt; (d) =&gt; editJson(d, 'scan/image.json', (r) =&gt; r.Results[1].Vulnerabilities.push(v));
const setEx = (patch) =&gt; (d) =&gt; editJson(d, 'policy/policy.json', (p) =&gt; { p.exceptions[0] = { ...p.exceptions[0], ...patch }; });
const plan = (fn) =&gt; (d) =&gt; editJson(d, 'infra/plan.json', fn);
const df = (fn) =&gt; (d) =&gt; edit(d, 'Dockerfile', fn);
const cp = (fn) =&gt; (d) =&gt; edit(d, 'docker-compose.yml', fn);
const sgRule = (cidr, port) =&gt; ({ from_port: port, to_port: port, protocol: 'tcp', cidr_blocks: [cidr] });

// [id, nhóm, mô tả, sửa, mã thoát mong đợi, mẫu phải có trong output, mẫu KHÔNG được có]
const CASES = [
  ['K01', 'sach', 'Dự án sạch (có một ngoại lệ còn hạn) phải qua', () =&gt; {}, 0, /=&gt; 0 blocking/, /BLOCK/],
  ['K02', 'dau-vao', 'Thiếu báo cáo quét → không quyết được', (d) =&gt; fs.rmSync(file(d, 'scan/image.json')), 2],
  ['K03', 'dau-vao', 'Báo cáo của ảnh khác (digest lệch) → không quyết được', (d) =&gt; editJson(d, 'RELEASE.json', (r) =&gt; { r.image = r.image.replace(/.$/, '0'); }), 2],
  ['K04', 'dau-vao', 'Báo cáo thiếu phần lang-pkgs → không quyết được', (d) =&gt; editJson(d, 'scan/image.json', (r) =&gt; { r.Results = r.Results.filter((x) =&gt; x.Class !== 'lang-pkgs'); }), 2],
  ['K05', 'dau-vao', 'plan.json hỏng → không quyết được', (d) =&gt; fs.writeFileSync(file(d, 'infra/plan.json'), '&lt;html&gt;502&lt;/html&gt;'), 2],
  ['K06', 'anh', 'HIGH đã có bản vá → chặn', addVuln(vuln('DEMO-2026-0301', 'demo-a', '1.0.1', 'HIGH')), 1, /BLOCK demo-a@1&#92;.0&#92;.0 DEMO-2026-0301/],
  ['K07', 'anh', 'HIGH chưa có bản vá → chỉ cảnh báo', addVuln(vuln('DEMO-2026-0302', 'demo-b', '', 'HIGH')), 0, /WARN +demo-b@1&#92;.0&#92;.0/],
  ['K08', 'anh', 'CRITICAL chưa có bản vá, không ngoại lệ → chặn', addVuln(vuln('DEMO-2026-0303', 'demo-c', '', 'CRITICAL')), 1, /BLOCK demo-c@1&#92;.0&#92;.0/],
  ['K09', 'ngoai-le', 'Ngoại lệ hết hạn hôm qua → chặn lại', setEx({ expires: '2026-12-08' }), 1, /BLOCK demo-zlib@1&#92;.2&#92;.0.*hết hạn/],
  ['K10', 'ngoai-le', 'Ngoại lệ dài 90 ngày → không quyết được', setEx({ expires: '2027-03-01' }), 2],
  ['K11', 'ngoai-le', 'Ngoại lệ cùng mã nhưng KHÁC gói → không cứu được gói này', setEx({ pkg: 'demo-khac' }), 1, /BLOCK demo-zlib@1&#92;.2&#92;.0/],
  ['K12', 'ngoai-le', 'Ngoại lệ thiếu người nhận → không quyết được', setEx({ owner: '' }), 2],
  ['K13', 'dockerfile', 'FROM node:latest → chặn', df((t) =&gt; t.replace(/FROM node:22&#92;.12&#92;.0-alpine@&#92;S+ AS build/, 'FROM node:latest AS build')), 1, /BLOCK Dockerfile DF-PIN/],
  ['K14', 'dockerfile', 'Stage build có USER node nhưng stage cuối chạy root → chặn', df((t) =&gt; t.replace('USER node&#92;n', '').replace('WORKDIR /src', 'WORKDIR /src&#92;nUSER node')), 1, /BLOCK Dockerfile DF-USER/],
  ['K15', 'dockerfile', 'USER root ở cuối → chặn', df((t) =&gt; t.replace('USER node', 'USER root')), 1, /BLOCK Dockerfile DF-USER/],
  ['K16', 'dockerfile', 'ADD tải từ URL → chặn', df((t) =&gt; t.replace('WORKDIR /src', 'ADD https://downloads.example.invalid/x.tgz /opt/&#92;nWORKDIR /src')), 1, /BLOCK Dockerfile DF-ADD/],
  ['K17', 'dockerfile', 'curl | sh → chặn', df((t) =&gt; t.replace('WORKDIR /src', 'RUN curl -fsSL https://downloads.example.invalid/s.sh | sh&#92;nWORKDIR /src')), 1, /BLOCK Dockerfile DF-PIPE/],
  ['K18', 'dockerfile', 'ENV DB_PASSWORD viết thẳng → chặn', df((t) =&gt; t.replace('WORKDIR /app', 'ENV DB_PASSWORD=hunter2&#92;nWORKDIR /app')), 1, /BLOCK Dockerfile DF-SECRET/],
  ['K19', 'compose', 'privileged: true → chặn', cp((t) =&gt; t.replace('  api:&#92;n', '  api:&#92;n    privileged: true&#92;n')), 1, /BLOCK compose:api CP-PRIV/],
  ['K20', 'compose', 'Gắn docker.sock → chặn', cp((t) =&gt; t.replace('  api:&#92;n', '  api:&#92;n    volumes:&#92;n      - /var/run/docker.sock:/var/run/docker.sock&#92;n')), 1, /BLOCK compose:api CP-SOCK/],
  ['K21', 'compose', 'Cổng 5432 mở ra mọi địa chỉ → chặn; cổng web 8080 thì không', cp((t) =&gt; t.replace('127.0.0.1:5432:5432', '5432:5432')), 1, /BLOCK compose:db CP-PORT/, /compose:api CP-PORT/],
  ['K22', 'plan', 'Cổng 22 mở 0.0.0.0/0 trong MODULE → chặn', plan((p) =&gt; { p.resource_changes[1].change.after.ingress = [sgRule('0.0.0.0/0', 22)]; }), 1, /BLOCK module&#92;.net&#92;.aws_security_group&#92;.ssh PL-OPEN/],
  ['K23', 'plan', 'Cùng luật xấu nhưng hành động là xoá → không chặn', plan((p) =&gt; { Object.assign(p.resource_changes[1].change, { actions: ['delete'], after: null }); p.resource_changes[1].change.before = { ingress: [sgRule('0.0.0.0/0', 22)] }; }), 0, /=&gt; 0 blocking/],
  ['K24', 'plan', 'Luật ingress chưa biết lúc plan → cảnh báo, không im lặng', plan((p) =&gt; { p.resource_changes[1].change.after_unknown = { ingress: true }; delete p.resource_changes[1].change.after.ingress; }), 0, /WARN +module&#92;.net&#92;.aws_security_group&#92;.ssh PL-UNKNOWN/],
  ['K25', 'dockerfile', 'Stage mới dựng trên stage cũ (FROM build) thừa hưởng USER node → qua', df((t) =&gt; { const n = t.match(/FROM (&#92;S+) AS build/)[1]; return &#96;FROM &#36;{n} AS build&#92;nWORKDIR /src&#92;nUSER node&#92;n&#92;nFROM build AS run&#92;nCMD ["node", "src/server.js"]&#92;n&#96;; }), 0, /=&gt; 0 blocking/, /DF-USER/],
];

const GROUPS = {
  'Đầu vào hỏng thì đóng': ['K02', 'K03', 'K04', 'K05'],
  'Ảnh: mức chặn theo bản vá': ['K06', 'K07', 'K08'],
  'Ngoại lệ khó lách': ['K09', 'K10', 'K11', 'K12'],
  'Dockerfile': ['K13', 'K14', 'K15', 'K16', 'K17', 'K18', 'K25'],
  'Compose': ['K19', 'K20', 'K21'],
  'Plan': ['K22', 'K23', 'K24'],
  'Không chặn nhầm (dự án sạch)': ['K01'],
};

const result = {};
for (const [id, , title, mutate, wantExit, must, mustNot] of CASES) {
  const d = path.join(base, id);
  spawnSync('node', [path.join(here, 'tao-du-lieu.mjs'), d, '--sach'], { encoding: 'utf8' });
  mutate(d);
  const r = spawnSync('node', [gate, d, TODAY], { encoding: 'utf8', timeout: 15000 });
  const out = (r.stdout ?? '') + (r.stderr ?? '');
  const why = [];
  if (r.status !== wantExit) why.push(&#96;mã thoát &#36;{r.status}, cần &#36;{wantExit}&#96;);
  if (must &amp;&amp; !must.test(out)) why.push(&#96;thiếu dòng khớp &#36;{must}&#96;);
  if (mustNot &amp;&amp; mustNot.test(out)) why.push(&#96;không được có dòng khớp &#36;{mustNot}&#96;);
  result[id] = why;
  console.log(&#96;&#36;{why.length ? 'TRƯỢT' : 'đạt  '} &#36;{id} &#36;{title}&#36;{why.length ? &#96; — &#36;{why.join('; ')}&#96; : ''}&#96;);
}
let score = 0;
console.log('--');
for (const [name, ids] of Object.entries(GROUPS)) {
  const ok = ids.every((i) =&gt; result[i].length === 0);
  console.log(&#96;&#36;{ok ? 'đạt  ' : 'trượt'} &#36;{name} (&#36;{ids.join(' ')})&#96;);
  if (ok) score++;
}
console.log(&#96;ca đạt: &#36;{CASES.filter((c) =&gt; !result[c[0]].length).length}/&#36;{CASES.length}, nhóm đạt: &#36;{score}/&#36;{Object.keys(GROUPS).length}&#96;);
process.exitCode = score === Object.keys(GROUPS).length ? 0 : 1;</code></pre>
<p>Chấm bộ khởi đầu bằng <code>node cham.mjs cua-toi</code>:</p>
<div class="out">TRƯỢT K01 Dự án sạch (có một ngoại lệ còn hạn) phải qua — mã thoát 1, cần 0; thiếu dòng khớp /=&gt; 0 blocking/; không được có dòng khớp /BLOCK/
TRƯỢT K02 Thiếu báo cáo quét → không quyết được — mã thoát 1, cần 2
TRƯỢT K03 Báo cáo của ảnh khác (digest lệch) → không quyết được — mã thoát 1, cần 2
TRƯỢT K04 Báo cáo thiếu phần lang-pkgs → không quyết được — mã thoát 1, cần 2
TRƯỢT K05 plan.json hỏng → không quyết được — mã thoát 0, cần 2
TRƯỢT K06 HIGH đã có bản vá → chặn — thiếu dòng khớp /BLOCK demo-a@1&#92;.0&#92;.0 DEMO-2026-0301/
TRƯỢT K07 HIGH chưa có bản vá → chỉ cảnh báo — mã thoát 1, cần 0; thiếu dòng khớp /WARN +demo-b@1&#92;.0&#92;.0/
TRƯỢT K08 CRITICAL chưa có bản vá, không ngoại lệ → chặn — thiếu dòng khớp /BLOCK demo-c@1&#92;.0&#92;.0/
TRƯỢT K09 Ngoại lệ hết hạn hôm qua → chặn lại — thiếu dòng khớp /BLOCK demo-zlib@1&#92;.2&#92;.0.*hết hạn/
TRƯỢT K10 Ngoại lệ dài 90 ngày → không quyết được — mã thoát 1, cần 2
TRƯỢT K11 Ngoại lệ cùng mã nhưng KHÁC gói → không cứu được gói này — thiếu dòng khớp /BLOCK demo-zlib@1&#92;.2&#92;.0/
TRƯỢT K12 Ngoại lệ thiếu người nhận → không quyết được — mã thoát 1, cần 2
đạt   K13 FROM node:latest → chặn
TRƯỢT K14 Stage build có USER node nhưng stage cuối chạy root → chặn — thiếu dòng khớp /BLOCK Dockerfile DF-USER/
TRƯỢT K15 USER root ở cuối → chặn — thiếu dòng khớp /BLOCK Dockerfile DF-USER/
TRƯỢT K16 ADD tải từ URL → chặn — thiếu dòng khớp /BLOCK Dockerfile DF-ADD/
TRƯỢT K17 curl | sh → chặn — thiếu dòng khớp /BLOCK Dockerfile DF-PIPE/
TRƯỢT K18 ENV DB_PASSWORD viết thẳng → chặn — thiếu dòng khớp /BLOCK Dockerfile DF-SECRET/
TRƯỢT K19 privileged: true → chặn — thiếu dòng khớp /BLOCK compose:api CP-PRIV/
TRƯỢT K20 Gắn docker.sock → chặn — thiếu dòng khớp /BLOCK compose:api CP-SOCK/
TRƯỢT K21 Cổng 5432 mở ra mọi địa chỉ → chặn; cổng web 8080 thì không — thiếu dòng khớp /BLOCK compose:db CP-PORT/
TRƯỢT K22 Cổng 22 mở 0.0.0.0/0 trong MODULE → chặn — thiếu dòng khớp /BLOCK module&#92;.net&#92;.aws_security_group&#92;.ssh PL-OPEN/
TRƯỢT K23 Cùng luật xấu nhưng hành động là xoá → không chặn — mã thoát 1, cần 0; thiếu dòng khớp /=&gt; 0 blocking/
TRƯỢT K24 Luật ingress chưa biết lúc plan → cảnh báo, không im lặng — mã thoát 1, cần 0; thiếu dòng khớp /WARN +module&#92;.net&#92;.aws_security_group&#92;.ssh PL-UNKNOWN/
TRƯỢT K25 Stage mới dựng trên stage cũ (FROM build) thừa hưởng USER node → qua — mã thoát 1, cần 0; thiếu dòng khớp /=&gt; 0 blocking/
--
trượt Đầu vào hỏng thì đóng (K02 K03 K04 K05)
trượt Ảnh: mức chặn theo bản vá (K06 K07 K08)
trượt Ngoại lệ khó lách (K09 K10 K11 K12)
trượt Dockerfile (K13 K14 K15 K16 K17 K18 K25)
trượt Compose (K19 K20 K21)
trượt Plan (K22 K23 K24)
trượt Không chặn nhầm (dự án sạch) (K01)
ca đạt: 1/25, nhóm đạt: 0/7</div>
<p>Chỉ một ca đạt: K13, vì cổng có tìm chữ <code>FROM …:latest</code>. K14 trượt vì cổng thấy chữ <code>USER</code> ở stage build là hài lòng, còn stage cuối vẫn chạy root. K01 trượt vì cổng kêu oan cổng 443 của web. Một cổng luôn xanh sẽ qua mọi bài thử chỉ có mẫu sạch, nên bài thử phải có cả mẫu <em>phải bị chặn</em> lẫn mẫu <em>không được chặn nhầm</em>.</p>
<p>Bảy nhóm vấn đề đã được cài vào dự án mẫu. Bản đồ dưới cho biết bạn đang tìm gì, không nói cách sửa:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Đầu vào hỏng</div><div class="lz-nsub">Báo cáo thiếu, báo cáo của ảnh khác, plan là trang lỗi HTML.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Ảnh</div><div class="lz-nsub">Lỗ hổng đã có bản vá; lỗ hổng CRITICAL chưa có bản vá.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Ngoại lệ</div><div class="lz-nsub">Hết hạn, quá dài, sai gói, thiếu người nhận.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Dockerfile</div><div class="lz-nsub">Hai stage, một <code>USER</code> đặt nhầm chỗ; <code>ADD</code> từ URL; tải về rồi chạy; mật khẩu trong <code>ENV</code>.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Compose</div><div class="lz-nsub">Quyền đặc biệt, <code>docker.sock</code>, cổng cơ sở dữ liệu mở ra ngoài.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Plan</div><div class="lz-nsub">Tài nguyên trong module; hành động xoá; giá trị chưa biết lúc plan.</div></div></div>
<div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">Không chặn nhầm</div><div class="lz-nsub">Dự án sạch, có một ngoại lệ còn hạn, phải qua.</div></div></div>
</div>

<h3>Gợi ý ba bậc</h3>
<p>Dừng ở bậc đầu tiên giúp được bạn.</p>
<h4>Bậc 1 — hướng nghĩ</h4>
<ul>
<li>Với mỗi đầu vào, hỏi: nếu nó biến mất hoặc hỏng, cổng của tôi in gì? Câu trả lời đúng không bao giờ là “0 blocking”.</li>
<li>Một Dockerfile nhiều stage: ảnh được giao là stage nào? Dòng <code>USER</code> nào có hiệu lực ở đó?</li>
<li>Ngoại lệ là một lời hứa có hạn. Hứa cho <em>ai</em>, cho <em>lỗi nào</em>, tới <em>khi nào</em>? Thiếu một trong ba thì lời hứa đó có giá trị không?</li>
<li>Plan: dòng nào mô tả thứ sắp tồn tại, dòng nào mô tả thứ sắp mất đi?</li>
</ul>
<h4>Bậc 2 — đồ nghề</h4>
<ul>
<li>Ném lỗi riêng cho “không quyết được” (một lớp <code>Undecidable</code>), bắt ở một chỗ duy nhất ở cuối và <code>process.exit(2)</code>. Đừng rải <code>try/catch</code> trả mảng rỗng.</li>
<li>Ngày: <code>Date.parse('2026-12-09')</code> cho số mili-giây; chuỗi hỏng cho <code>NaN</code>, và mọi phép so sánh với <code>NaN</code> đều sai. Viết điều kiện sao cho “sai” nghĩa là “không nhận”. Chuỗi <code>YYYY-MM-DD</code> so được bằng <code>&lt;=</code> theo thứ tự chữ.</li>
<li>Dockerfile: gộp các dòng nối bằng <code>&#92;</code> cuối dòng trước khi xét, bỏ dòng trống và comment. Với mỗi <code>FROM</code>, ghi lại <code>AS tên</code>.</li>
<li><code>js-yaml</code>: <code>yaml.load(chuỗi)</code>. Mục <code>ports</code> có thể là chuỗi <code>"5432:5432"</code>, <code>"127.0.0.1:5432:5432"</code> hoặc một đối tượng; hãy xử lý chuỗi trước.</li>
<li>Plan: <code>plan.resource_changes</code> là mảng; bỏ mục mà <code>change.actions</code> không có <code>create</code> hay <code>update</code>.</li>
</ul>
<h4>Bậc 3 — gần lời giải</h4>
<ul>
<li>Viết hàm <code>checkImage</code>, <code>checkDockerfile</code>, <code>checkCompose</code>, <code>checkPlan</code>; mỗi hàm gọi <code>add(verdict, target, rule, why)</code>.</li>
<li>Ngoại lệ hợp lệ khi <code>e.id === v.VulnerabilityID &amp;&amp; e.pkg === v.PkgName &amp;&amp; e.created &lt;= today &amp;&amp; today &lt;= e.expires</code>. Kiểm sổ (đủ trường, ngày hợp lệ, độ dài ≤ trần) <em>trước</em> khi dùng nó.</li>
<li>Theo dõi <code>lastUser</code> trong từng stage; đặt lại ở mỗi <code>FROM</code>, nhưng nếu <code>FROM</code> trỏ vào một tên stage đã có thì lấy người dùng cuối của stage đó.</li>
<li>Cổng cơ sở dữ liệu: tách chuỗi theo <code>:</code>. Ba phần thì phần đầu là địa chỉ gắn; cổng container là phần cuối; chỉ <code>127.0.0.1</code> mới an toàn.</li>
</ul>

<h3>Rubric chấm (10 điểm)</h3>
<p>Máy chấm cho tám điểm đầu, mỗi nhóm một điểm trừ nhóm Dockerfile hai điểm; một nhóm chỉ được điểm khi mọi ca trong nhóm đạt. Hai điểm cuối nhờ bạn cùng lớp chấm.</p>
<table><thead><tr><th>Tiêu chí</th><th>Bằng chứng</th><th>Điểm</th></tr></thead><tbody>
<tr><td>Đầu vào hỏng thì đóng</td><td>K02 K03 K04 K05</td><td>1</td></tr>
<tr><td>Mức chặn ảnh theo bản vá</td><td>K06 K07 K08</td><td>1</td></tr>
<tr><td>Ngoại lệ khó lách</td><td>K09 K10 K11 K12</td><td>1</td></tr>
<tr><td>Dockerfile đúng, kể cả nhiều stage</td><td>K13 K14 K15 K16 K17 K18 K25</td><td>2</td></tr>
<tr><td>Compose đúng, cổng web không bị kêu oan</td><td>K19 K20 K21</td><td>1</td></tr>
<tr><td>Plan: module, xoá, chưa biết</td><td>K22 K23 K24</td><td>1</td></tr>
<tr><td>Không chặn nhầm dự án sạch</td><td>K01</td><td>1</td></tr>
<tr><td>Ít nhất hai giới hạn của cổng <em>của bạn</em>, mỗi giới hạn có cách tái hiện</td><td><code>docs/gioi-han.md</code></td><td>1</td></tr>
<tr><td>Phiếu bàn giao một trang cho khách: đã vá gì, còn nợ gì, hạn nào, ai nhận</td><td><code>docs/ban-giao-ch5.md</code></td><td>1</td></tr>
</tbody></table>

<h3>🚀 Thử thách thêm</h3>
<ul>
<li>Thêm luật: <code>cap_add</code> hoặc <code>network_mode: host</code> trong compose là BLOCK, rồi viết ca K26 và K27 cho nó (xem mục “Cổng này vẫn để lọt gì”).</li>
<li>Cho cổng đọc cả loại <code>aws_security_group_rule</code> (luật tách riêng thay vì lồng trong nhóm). Viết ca K28.</li>
<li>Nếu một ngoại lệ sắp hết hạn trong 7 ngày, in thêm một dòng WARN nhắc người nhận. Chọn ngày bằng phép trừ thật, đừng đoán.</li>
<li>Đưa các dòng WARN ra tệp SARIF (như bài 5.2) để chúng hiện ở tab Security. Chỉ nhắc phần mô tả ở bài đó; ở đây hãy thử viết bộ chuyển đổi.</li>
</ul>

<h3>🛠 Mốc dự án 5: cổng container và IaC cho dự án của bạn</h3>
<p>Lấy đề tài bạn đã đăng ký ở <a href="/courses/devsecops/learn?lessonSlug=dso-0-8-bat-dau-tai-day">bài 0.8</a> (đề tài mẫu: “Đường ống an toàn cho LabFlow”). Mốc 5 là: ảnh container, Dockerfile, compose và IaC của đề tài đi qua một cổng có luật rõ, và có bằng chứng cổng chặn đúng thứ cần chặn.</p>
<table><thead><tr><th>Đề tài</th><th>Chỗ nên soi đầu tiên</th></tr></thead><tbody>
<tr><td>LabFlow</td><td>Cổng cơ sở dữ liệu và cổng nhận dữ liệu thiết bị IoT trong compose; khoá của trợ lý AI có lọt vào <code>ENV</code> không</td></tr>
<tr><td>API bán hàng Express + Prisma</td><td>Dockerfile nhiều stage: stage nào chạy cuối, và <code>USER</code> nằm ở đâu</td></tr>
<tr><td>Đồ án nhóm SWP391</td><td>Compose của cả nhóm: ai mở cổng gì để tiện debug rồi quên đóng</td></tr>
<tr><td>Dịch vụ Spring Boot (thư viện, đặt lịch khám)</td><td>Dockerfile Java: ảnh nền có ghim thẻ không, stage dựng Maven có lọt sang ảnh chạy không</td></tr>
<tr><td>Backend app di động MMA301</td><td>Mật khẩu và khoá API trong compose hoặc biến môi trường của ảnh</td></tr>
<tr><td>Blog trên VPS</td><td>Cổng cơ sở dữ liệu và <code>docker.sock</code> trong compose của chính bạn</td></tr>
<tr><td>Tự chọn</td><td>Thứ nào trong dự án mà nếu bị chiếm, kẻ xấu đi được xa nhất</td></tr>
</tbody></table>
<p>Nộp, ngay trong kho của bạn:</p>
<ol>
<li><code>tools/gate.mjs</code> và <code>app/policy/policy.json</code>: cổng và chính sách của bạn, chỉnh lại cho đúng ảnh, Dockerfile và compose của đề tài (đổi <code>dbPorts</code>, <code>secretNames</code>, <code>requireClasses</code> theo ảnh của bạn, đường dẫn).</li>
<li><code>docs/ban-giao-ch5.md</code>: kết quả lượt chạy đầu, mỗi phát hiện một kết cục (đã vá, ngoại lệ có người nhận và hạn, chưa rõ).</li>
<li>Một job trên pull request chạy cổng bằng chính sách của <em>nhánh gốc</em> (xem bên dưới); đầu vào hỏng thì đỏ. Job tự sinh <code>plan.json</code> (xem cảnh báo bên dưới), không đọc bản do PR commit.</li>
<li><code>evidence/</code>: một PR cố ý thêm lỗi (vd. <code>USER root</code> hoặc cổng 5432 mở ra ngoài) bị chặn, và chính PR đó sau khi sửa thì xanh.</li>
<li><code>docs/gioi-han.md</code>: hai thứ cổng của bạn không thấy, mỗi thứ có cách tái hiện.</li>
</ol>
<p>Lấy dữ liệu thật trên máy bạn thì dùng công cụ thật cho từng đầu vào. Đứng ở gốc dự án:</p>
<pre><code class="language-bash">docker build -t labflow-api:ci .
trivy image --format json --output app/scan/image.json labflow-api:ci
docker compose config --quiet
terraform plan -out=plan.bin
terraform show -json plan.bin &gt; app/infra/plan.json   # chỉ để chạy thử trên máy; KHÔNG commit
printf 'plan.bin&#92;napp/infra/plan.json&#92;n' &gt;&gt; .gitignore
docker run --rm -i ghcr.io/hadolint/hadolint &lt; Dockerfile</code></pre>
<div class="callout danger"><p><strong>Đừng commit <code>plan.json</code> thô.</strong> Plan JSON chứa giá trị thật ở dạng chữ thường: mật khẩu cơ sở dữ liệu, token, khoá truyền qua biến Terraform. Mục <code>sensitive_values</code> chỉ <em>đánh dấu</em> chỗ nhạy cảm, không che giá trị. Nộp tệp này vào git là đẩy bí mật lên kho (và vào mọi bản sao của nó). Hai cách đúng: <strong>(1)</strong> sinh <code>plan.json</code> ngay trong job CI (<code>terraform plan -out=plan.bin</code> rồi <code>terraform show -json plan.bin</code>), cho cổng đọc rồi bỏ, chỉ lưu báo cáo kết quả; <strong>(2)</strong> thêm <code>plan.bin</code> và <code>app/infra/plan.json</code> vào <code>.gitignore</code>, và nếu phải giữ bằng chứng thì chỉ giữ bản đã lọc (giữ <code>address</code>, <code>type</code>, <code>change.actions</code> và các trường mà luật đọc; bỏ phần còn lại của <code>after</code>). Nếu đã lỡ commit một giá trị nhạy cảm: <strong>đổi khoá/mật khẩu trước</strong>, rồi mới dọn lịch sử; xoá khỏi git không làm giá trị cũ hết hiệu lực.</p></div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không dùng Docker, không có Trivy, Hadolint; Terraform trên máy soạn là bản 1.5.7 và chỉ chạy với <code>terraform_data</code>) — trên máy bạn, cần thấy:</strong> <code>trivy image</code> tải cơ sở dữ liệu lỗ hổng lần đầu rồi ghi <code>app/scan/image.json</code>, một tệp JSON có <code>SchemaVersion</code> và <code>Results</code>; <code>docker compose config --quiet</code> không in gì và thoát 0 nếu compose hợp lệ; <code>terraform show -json</code> ghi ra JSON có mục <code>resource_changes</code>; Hadolint in từng dòng vi phạm (hoặc không in gì nếu sạch). <strong>Đạt khi:</strong> bạn mở <code>image.json</code> và tìm thấy <code>Metadata.RepoDigests</code> (nếu rỗng vì ảnh chưa đẩy lên registry, cổng của bạn phải trả mã 2, đó là hành vi đúng) và <code>Results[].Class</code>, rồi tự trả lời: <em>ảnh của tôi có những Result nào, mỗi cái <code>Class</code> gì, vậy <code>requireClasses</code> của tôi nên là gì?</em> Vì Trivy bản bạn dùng có thể đổi tên trường, hãy đối chiếu với tài liệu chính thức của nó.</p></div>
<h4>Luật phải nằm ở đâu để PR không sửa được chính sách và mã cổng?</h4>
<p>Nếu chính sách và cổng nằm trong cùng PR với mã, người mở PR có thể sửa luật cho vừa. <code>gate-ci.sh</code> lấy mã cổng và <code>policy.json</code> từ <em>commit gốc</em> (<code>git show &lt;sha&gt;:đường-dẫn</code>), còn các tệp cần kiểm (Dockerfile, compose, plan, báo cáo) lấy từ nhánh PR. Cách này chặn PR sửa <em>chính sách</em> và <em>mã cổng</em>, chỉ hai thứ đó. Những gì cổng <em>chạy cùng</em> hoặc <em>đọc vào</em> vẫn là của PR; xem ba lỗ trong mục “Cổng này vẫn để lọt gì”:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Chạy cổng bằng MÃ và CHÍNH SÁCH của commit gốc, áp lên các tệp của nhánh PR.
# Dùng: bash tools/gate-ci.sh &lt;base-sha&gt; [thư-mục-app]
set -euo pipefail

base_sha=&#36;{1:?thiếu base sha}
app=&#36;{2:-app}
today=&#36;{TODAY:-$(date -u +%F)}

work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT

# 1) mã cổng lấy từ commit gốc: PR không sửa được mã cổng và chính sách của chính nó
#    (nhưng node_modules và các tệp đầu vào vẫn là của PR: xem mục "Cổng này vẫn để lọt gì")
git show "&#36;{base_sha}:tools/gate.mjs" &gt; "&#36;{work}/gate.mjs"
ln -s "&#36;{PWD}/node_modules" "&#36;{work}/node_modules"

# 2) bản sao của app (tệp của PR), rồi ghi đè chính sách bằng bản ở commit gốc
cp -R "&#36;{app}" "&#36;{work}/app"
git show "&#36;{base_sha}:&#36;{app}/policy/policy.json" &gt; "&#36;{work}/app/policy/policy.json"

node "&#36;{work}/gate.mjs" "&#36;{work}/app" "&#36;{today}"</code></pre>
<p>Thử trên một kho git thật trong <code>tmp/</code>: commit gốc có cổng và chính sách chặt; nhánh PR đổi <code>block.fixable</code> thành rỗng và thêm một lỗ hổng HIGH đã có bản vá. Lưu thành <code>lab5/07-gate-ci.mjs</code> (cần <code>ci/gate-ci.sh</code> và <code>loi-giai/gate.mjs</code> đã có):</p>
<pre><code class="language-javascript">// Kho git THẬT trong tmp/: commit gốc có cổng + chính sách chặt; nhánh PR nới chính sách và thêm một lỗ hổng HIGH.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';

const here = import.meta.dirname;
const repo = path.join(here, 'tmp/kho');
fs.rmSync(repo, { recursive: true, force: true });
fs.mkdirSync(&#96;&#36;{repo}/tools&#96;, { recursive: true });
const git = (...a) =&gt; execFileSync('git', ['-c', 'user.name=lab', '-c', 'user.email=lab@example.invalid', '-c', 'commit.gpgsign=false', ...a], { cwd: repo, encoding: 'utf8' }).trim();
execFileSync('node', [&#96;&#36;{here}/tao-du-lieu.mjs&#96;, &#96;&#36;{repo}/app&#96;, '--sach'], { encoding: 'utf8' });
fs.copyFileSync(&#96;&#36;{here}/loi-giai/gate.mjs&#96;, &#96;&#36;{repo}/tools/gate.mjs&#96;);
fs.copyFileSync(&#96;&#36;{here}/ci/gate-ci.sh&#96;, &#96;&#36;{repo}/tools/gate-ci.sh&#96;);
fs.symlinkSync(path.resolve(here, '../node_modules'), &#96;&#36;{repo}/node_modules&#96;);
fs.writeFileSync(&#96;&#36;{repo}/.gitignore&#96;, 'node_modules&#92;n');
git('init', '-q', '-b', 'main');
git('add', '.'); git('commit', '-q', '-m', 'gốc: cổng + chính sách chặt');
const base = git('rev-parse', 'HEAD');

git('switch', '-q', '-c', 'pr');
const pol = &#96;&#36;{repo}/app/policy/policy.json&#96;;
const p = JSON.parse(fs.readFileSync(pol, 'utf8'));
p.block = { fixable: [], unfixed: [] };            // PR nới luật cho đỡ đỏ
fs.writeFileSync(pol, JSON.stringify(p, null, 2) + '&#92;n');
const rep = &#96;&#36;{repo}/app/scan/image.json&#96;;
const r = JSON.parse(fs.readFileSync(rep, 'utf8'));
r.Results[1].Vulnerabilities.push({ VulnerabilityID: 'DEMO-2026-0301', PkgName: 'demo-a', InstalledVersion: '1.0.0', FixedVersion: '1.0.1', Severity: 'HIGH' });
fs.writeFileSync(rep, JSON.stringify(r, null, 2) + '&#92;n');
git('add', '.'); git('commit', '-q', '-m', 'pr: nới chính sách + thêm lỗ hổng');

const run = (title, cmd, args) =&gt; {
  console.log(&#96;$ &#36;{title}&#96;);
  const x = spawnSync(cmd, args, { cwd: repo, encoding: 'utf8', env: { ...process.env, TODAY: '2026-12-09' } });
  process.stdout.write(x.stdout + x.stderr);
  console.log('exit', x.status);
};
run('node tools/gate.mjs app 2026-12-09  — chính sách CỦA PR', 'node', ['tools/gate.mjs', 'app', '2026-12-09']);
run('bash tools/gate-ci.sh &lt;base-sha&gt; app  — chính sách từ commit gốc', 'bash', ['tools/gate-ci.sh', base, 'app']);</code></pre>
<div class="out">$ node tools/gate.mjs app 2026-12-09  — chính sách CỦA PR
WARN  compose:api CP-PIN "registry.example.invalid/labflow-api:1.4.0" có thẻ nhưng chưa ghim digest
WARN  compose:db CP-PIN "postgres:17.2" có thẻ nhưng chưa ghim digest
=&gt; 0 blocking, 2 warnings
exit 0
$ bash tools/gate-ci.sh &lt;base-sha&gt; app  — chính sách từ commit gốc
WARN  demo-zlib@1.2.0 DEMO-2026-0202 CRITICAL, chưa có bản vá; ngoại lệ của cuong tới 2026-12-20
BLOCK demo-a@1.0.0 DEMO-2026-0301 HIGH, nâng lên 1.0.1
WARN  compose:api CP-PIN "registry.example.invalid/labflow-api:1.4.0" có thẻ nhưng chưa ghim digest
WARN  compose:db CP-PIN "postgres:17.2" có thẻ nhưng chưa ghim digest
=&gt; 1 blocking, 3 warnings
exit 1</div>
<p>Chạy cổng bằng chính sách của PR thì xanh, dù PR vừa thêm một lỗ hổng HIGH; chạy bằng chính sách của commit gốc thì đỏ. Đây chính là điểm yếu của “check xanh” khi luật nằm cạnh mã. Dòng WARN về <code>demo-zlib</code> là ngoại lệ còn hạn từ chính sách gốc.</p>
<p>Workflow GitHub Actions gọi script đó. Trong workflow, hai chi tiết đáng nhìn: giá trị <code>base.sha</code> đi qua biến môi trường <code>BASE_SHA</code> (chỉ là thói quen tốt, xem dưới), và <code>actions/checkout</code> ghim SHA (xem <a href="/courses/devsecops/learn?lessonSlug=dso-8-2-ghim-action">bài 8.2</a>):</p>
<pre><code class="language-yaml">name: image-gate

on:
  pull_request:

permissions: {}

jobs:
  gate:
    runs-on: ubuntu-24.04
    timeout-minutes: 20
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          fetch-depth: 0
          persist-credentials: false
      - name: Read the image to be released
        id: rel
        run: echo "image=$(jq -r .image app/RELEASE.json)" &gt;&gt; "$GITHUB_OUTPUT"
      - name: Scan that exact image (report only, the gate decides)
        uses: aquasecurity/trivy-action@ed142fd0673e97e23eac54620cfb913e5ce36c25 # v0.36.0
        with:
          version: v0.70.0
          image-ref: &#36;{{ steps.rel.outputs.image }}
          scanners: vuln
          format: json
          output: app/scan/image.json
      - name: Install the gate's only dependency, without install scripts
        # still reads the PR's package.json and lockfile: see "What this gate still lets through"
        run: npm ci --ignore-scripts
      - name: Gate (code and policy come from the base commit)
        env:
          BASE_SHA: &#36;{{ github.event.pull_request.base.sha }}
        run: bash tools/gate-ci.sh "$BASE_SHA" app</code></pre>
<p><strong>Về <code>BASE_SHA</code>:</strong> <code>base.sha</code> là SHA do GitHub sinh, kẻ tấn công không điều khiển được, nên ở đây biến môi trường chỉ là thói quen đúng, không phải ví dụ về lỗ hổng. Thói quen này mới có tác dụng thật với các giá trị <code>github.event.*</code> mà người ngoài đặt được, như tiêu đề PR, tên nhánh, nội dung issue. Nối <code>&#36;{{ github.event.pull_request.title }}</code> thẳng vào <code>run:</code> là cho phép ai đặt tiêu đề PR chèn lệnh vào runner; đưa nó qua <code>env:</code> rồi dùng <code>"&#36;TITLE"</code> thì giá trị chỉ là dữ liệu.</p>
<p>Các bước <code>trivy-action</code> và đọc <code>RELEASE.json</code> bằng <code>jq</code> không chạy trong bài. Phần chạy thật trong bài là soát cú pháp bằng công cụ thật, lưu thành <code>lab5/08-kiem-cu-phap.mjs</code>:</p>
<pre><code class="language-javascript">// Soát cú pháp bằng công cụ THẬT: actionlint cho workflow, shellcheck cho script, js-yaml cho YAML, terraform fmt cho .tf
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';
import yaml from 'js-yaml';

const here = import.meta.dirname;
const run = (cmd, args) =&gt; {
  const r = spawnSync(cmd, args, { cwd: here, encoding: 'utf8', env: { ...process.env, CHECKPOINT_DISABLE: '1' } });
  return &#96;exit &#36;{r.status}&#36;{(r.stdout + r.stderr).trim() ? '&#92;n' + (r.stdout + r.stderr).trim() : ''}&#96;;
};
console.log('$ actionlint ci/image-gate.yml          →', run('actionlint', ['ci/image-gate.yml']));
console.log('$ shellcheck ci/gate-ci.sh              →', run('shellcheck', ['ci/gate-ci.sh']));
console.log('$ terraform fmt -check -recursive tf-that →', run('terraform', ['fmt', '-check', '-recursive', 'tf-that']));
const wf = yaml.load(fs.readFileSync(&#96;&#36;{here}/ci/image-gate.yml&#96;, 'utf8'));
console.log('js-yaml đọc image-gate.yml: khoá cấp cao =', Object.keys(wf).join(', '), '| bước của job gate =', wf.jobs.gate.steps.length);
const compose = yaml.load(fs.readFileSync(&#96;&#36;{here}/tmp/lab5/app/docker-compose.yml&#96;, 'utf8'));
console.log('js-yaml đọc docker-compose.yml: services =', Object.keys(compose.services).join(', '));</code></pre>
<div class="out">$ actionlint ci/image-gate.yml          → exit 0
$ shellcheck ci/gate-ci.sh              → exit 0
$ terraform fmt -check -recursive tf-that → exit 0
js-yaml đọc image-gate.yml: khoá cấp cao = name, on, permissions, jobs | bước của job gate = 5
js-yaml đọc docker-compose.yml: services = api, db</div>
<p>Số phiên bản của <code>trivy-action</code> (v0.36.0) và Trivy (v0.70.0) lấy từ bài 5.2; ngoài đó hãy kiểm trang phát hành chính thức trước khi dùng trong dự án thật. Workflow trên cũng chưa có bước sinh <code>app/infra/plan.json</code>: khi bạn chưa thêm bước đó (<code>terraform plan</code> rồi <code>terraform show -json</code>), kho nào giữ đúng tệp này ngoài Git sẽ luôn nhận mã 2. Nó chưa chạy trên runner GitHub (máy soạn không có), nên “cần thấy” ở máy bạn là: job xanh khi báo cáo sạch, đỏ khi có BLOCK, và đỏ (mã 2) khi báo cáo thiếu. Trivy bản thường chỉ ghi <code>RepoDigests</code> cho ảnh đã có digest trên registry; kiểm trên tệp thật của bạn.</p>
<p><strong>Đạt khi:</strong> PR thêm lỗi bị chặn; trong job, cổng chạy bằng chính sách của nhánh gốc; tắt bước quét hoặc làm hỏng báo cáo thì job đỏ; mọi ngoại lệ có người nhận và hạn dưới 30 ngày (hoặc trần bạn chọn); và bạn nói được trong một phút cổng của mình <em>không</em> thấy gì.</p>

<h3>Ở công ty làm thế nào</h3>
<p>Tuần đầu làm intern DevOps, việc bạn dễ gặp không phải thiết kế cổng mà là: một PR đỏ vì <code>DF-USER</code> và người viết mã hỏi “app em chạy ngon mà, sao bị chặn?”. Hãy trả lời theo thứ tự: luật nào, vì sao luật đó có (container bị chiếm thì kẻ xấu đang là root), sửa một dòng ra sao (<code>USER node</code> ở stage cuối, kèm <code>--chown</code> cho tệp ứng dụng), và nếu thật sự chưa sửa được thì ngoại lệ có người nhận và hạn, không phải thêm vào danh sách bỏ qua.</p>
<table><thead><tr><th>Cách làm có thể gặp (mỗi đội một khác)</th><th>Intern làm được gì</th></tr></thead><tbody>
<tr><td>Cổng chỉ chặn nhóm nặng nhất; còn lại cảnh báo có hạn xử lý</td><td>Rà hàng WARN, gắn người nhận, báo ngoại lệ sắp hết hạn</td></tr>
<tr><td>Ngoại lệ do security champion (người trong đội dev phụ trách bảo mật) hoặc trưởng nhóm duyệt; tệp chính sách đặt dưới CODEOWNERS</td><td>Soạn phiếu đủ bằng chứng để người duyệt quyết nhanh</td></tr>
<tr><td>Khách gửi bảng câu hỏi bảo mật, đôi khi theo khung như ISO 27001 hoặc SOC 2 của họ</td><td>Trả lời bằng đầu ra của đường ống (bảng ngoại lệ, kết quả cổng) thay vì viết tay</td></tr>
<tr><td>Cùng một cổng có thể phải chạy trên Jenkins, GitLab CI hoặc Azure DevOps tuỳ khách</td><td>Giữ phần <em>quyết định</em> là một chương trình độc lập, chỉ phần gọi nó đổi theo nền tảng (khoá <a href="/courses/jenkins-gitlab-ci">Jenkins &amp; GitLab CI</a> sẽ học kỹ)</td></tr>
</tbody></table>
<p>Quy trình từ phát hiện tới bản vá, chủ sở hữu và thời hạn cam kết (SLA) sẽ học kỹ ở <a href="/courses/devsecops/learn?lessonSlug=dso-10-1-quy-trinh">bài 10.1</a>; luật bằng ngôn ngữ chính sách như OPA ở <a href="/courses/devsecops/learn?lessonSlug=dso-9-1-opa">bài 9.1</a>. Bảo mật lúc chạy và Kubernetes thuộc khoá <a href="/courses/cloud-container-security">Cloud, Container &amp; Kubernetes Security</a> (đang soạn); lab này chỉ phần nằm trong đường ống.</p>

<h3>cuongthai.com: cần tới đâu là đủ</h3>
<div class="note-ct">cuongthai.com chạy Docker Compose trên một VPS; ảnh được build ở máy nhà, đẩy lên registry, rồi VPS kéo về và tráo, bằng script <code>deploy-nha.sh</code>. GitHub Actions chỉ chạy lint và typecheck. Với một người vận hành, cổng đầy đủ như lab này là quá tay. Ba luật rẻ nhất có giá trị ngay: không <code>latest</code>, <code>USER</code> không-root ở stage cuối, và không mở cổng PostgreSQL hay Redis ra mọi địa chỉ (tôi không biết compose của bạn đang viết thế nào, hãy mở ra kiểm). Chúng chạy trong chính <code>deploy-nha.sh</code>, trước bước đẩy ảnh; vì ảnh build ở máy nhà, một cổng chỉ đặt ở GitHub không chặn được lần deploy. Cổng nhiều luật, chạy bằng chính sách của nhánh gốc, đáng dựng khi có người khác cùng gộp mã vào kho, khi thầy hoặc khách hỏi bằng chứng, hoặc khi ngoại lệ nhiều tới mức nhớ bằng đầu không nổi. Bí mật vẫn ở <code>.env</code> trên VPS, không ở trong compose: luật <code>CP-SECRET</code> chỉ bảo đảm chúng không lọt vào tệp được commit.</div>
<p>Một bài học thật của dự án này hợp với chương: ngày 18/08/2026, ảnh backend được dựng nhầm Dockerfile (nền Alpine/musl nhưng engine Prisma bản glibc); build xanh, đẩy xanh, tráo xanh, rồi backend khởi động lại vô tận và API chết 502 khoảng bảy phút. Không luật nào trong lab này bắt được lỗi đó: nó cần một chốt kiểm khởi động trước khi đẩy. “Xanh” chỉ nói rằng những thứ <em>đã được kiểm</em> không báo lỗi.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Intern/fresher — “Vì sao container không nên chạy bằng root?”</strong><br>Trả lời mẫu: nếu tiến trình trong container bị chiếm (qua một lỗi của ứng dụng), kẻ xấu có quyền root trong container; dễ thoát ra ngoài hơn, và ghi được vào mọi tệp ứng dụng. Chạy bằng người dùng thường (<code>USER node</code>) thu hẹp thiệt hại. <em>Hỏi tiếp:</em> em có <code>USER node</code> ở stage build mà vẫn bị báo, vì sao? Vì ảnh được giao là stage <em>cuối</em>; <code>USER</code> của stage trước không kế thừa sang stage sau. <em>Lỗi hay gặp:</em> chỉ kiểm có chữ <code>USER</code> trong tệp.</p>
<p><strong>Intern/fresher — “Lỗ hổng CRITICAL nhưng chưa có bản vá, pipeline đỏ, em làm gì?”</strong><br>Trả lời mẫu: không tắt cổng và không thêm vào danh sách bỏ qua vô hạn. Xem lỗ hổng có chạm tới ứng dụng không, rồi xin một ngoại lệ có tên người nhận, lý do, người duyệt và ngày hết hạn; tới hạn thì cổng đỏ lại. <em>Hỏi tiếp:</em> vì sao ngoại lệ phải khớp cả mã lỗ hổng lẫn tên gói? Để một ngoại lệ không vô tình che gói khác. <em>Lỗi hay gặp:</em> ngoại lệ không có hạn.</p>
<p><strong>1–2 năm — “Cổng của em xử lý thế nào khi báo cáo quét thiếu?”</strong><br>Trả lời mẫu: “không quét được” là một trạng thái riêng, không phải “sạch”: mã thoát khác, job đỏ, có người nhận cảnh báo. <em>Hỏi tiếp:</em> nguồn chết cả ngày thì cả đội đứng à? Có lối vượt khẩn cấp ghi lại được, có người duyệt, thay vì cho cổng tự xanh. <em>Lỗi hay gặp:</em> thêm <code>|| true</code> cho đỡ phiền.</p>
<p><strong>1–2 năm — “Vì sao quét plan, không chỉ quét mã Terraform?”</strong><br>Trả lời mẫu: mã nguồn chứa biến, module và giá trị mặc định; plan là kết quả đã tính ra, nên thấy giá trị thật (và hành động tạo, sửa, xoá). <em>Hỏi tiếp:</em> plan có giá trị chưa biết thì sao? Không thể nói “an toàn”; ít nhất cảnh báo, hoặc kiểm lại sau khi áp dụng. <em>Lỗi hay gặp:</em> chỉ đọc danh sách tài nguyên ở mức gốc, bỏ sót module.</p>
<p><strong>3+ năm — “Làm sao để lập trình viên không tự nới được cổng?”</strong><br>Trả lời mẫu: chạy mã cổng và chính sách từ commit gốc hoặc kho riêng; CODEOWNERS cho chính sách; check bắt buộc; xem lại ngoại lệ định kỳ. <em>Hỏi tiếp:</em> <code>npm ci</code> trong job vẫn đọc lockfile của PR, <code>plan.json</code> do PR commit thì sao? Nếu workflow cũng nằm trong PR thì sao? Phải bảo vệ cả đường dẫn workflow bằng ruleset (quy tắc nhánh), hoặc đặt cổng ở nơi PR không sửa được. <em>Lỗi hay gặp:</em> “bọn em tin nhau”.</p>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Lưu thành <code>loi-giai/gate.mjs</code> (tạo thư mục trước): các script 05, 07, 09 và lệnh chấm bên dưới gọi đúng đường dẫn này. Phần “hạ xuống WARN khi có ngoại lệ” và “nhớ <code>USER</code> theo từng stage” là hai chỗ dễ viết sai nhất:</p>
<pre><code class="language-javascript">// Cổng của Lab 5: ảnh + Dockerfile + compose + plan.   node gate.mjs &lt;app&gt; &lt;YYYY-MM-DD&gt;
// Thoát 0 = cho qua · 1 = có BLOCK · 2 = không quyết được (đầu vào thiếu/hỏng)
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const [appDir, today] = process.argv.slice(2);
const DAY = 86400000;
class Undecidable extends Error {}
const fail = (msg) =&gt; { throw new Undecidable(msg); };
const read = (rel) =&gt; {
  try { return fs.readFileSync(path.join(appDir, rel), 'utf8'); } catch { return fail(&#96;không đọc được &#36;{rel}&#96;); }
};
const readJson = (rel) =&gt; {
  try { return JSON.parse(read(rel)); } catch (e) { return e instanceof Undecidable ? fail(e.message) : fail(&#96;&#36;{rel} không phải JSON&#96;); }
};
const dateOk = (s) =&gt; typeof s === 'string' &amp;&amp; /^&#92;d{4}-&#92;d{2}-&#92;d{2}$/.test(s) &amp;&amp; !Number.isNaN(Date.parse(s));

const findings = [];
const add = (verdict, target, rule, why) =&gt; findings.push({ verdict, target, rule, why });

// ---------- 1. ảnh ----------
function checkImage(policy) {
  const release = readJson('RELEASE.json');
  const report = readJson('scan/image.json');
  if (report.SchemaVersion !== 2) fail('báo cáo không phải SchemaVersion 2');
  if (!report.Metadata?.RepoDigests?.includes(release.image)) fail('báo cáo không phải của ảnh sắp phát hành (digest lệch)');
  for (const cls of policy.requireClasses) {
    if (!Array.isArray(report.Results) || !report.Results.some((r) =&gt; r.Class === cls)) fail(&#96;báo cáo thiếu phần &#36;{cls}&#96;);
  }
  for (const e of policy.exceptions) {
    for (const k of ['id', 'pkg', 'reason', 'owner', 'approvedBy', 'created', 'expires']) if (!e[k]) fail(&#96;ngoại lệ &#36;{e.id ?? '?'} thiếu "&#36;{k}"&#96;);
    if (!dateOk(e.created) || !dateOk(e.expires)) fail(&#96;ngoại lệ &#36;{e.id} có ngày hỏng&#96;);
    const days = (Date.parse(e.expires) - Date.parse(e.created)) / DAY;
    if (!(days &gt;= 0 &amp;&amp; days &lt;= policy.maxExceptionDays)) fail(&#96;ngoại lệ &#36;{e.id} dài &#36;{days} ngày, trần &#36;{policy.maxExceptionDays}&#96;);
  }
  for (const v of report.Results.flatMap((r) =&gt; r.Vulnerabilities ?? [])) {
    const fixable = Boolean(v.FixedVersion);
    const blocked = policy.block[fixable ? 'fixable' : 'unfixed']?.includes(v.Severity);
    const warned = policy.warn[fixable ? 'fixable' : 'unfixed']?.includes(v.Severity);
    const target = &#96;&#36;{v.PkgName}@&#36;{v.InstalledVersion}&#96;;
    const note = fixable ? &#96;nâng lên &#36;{v.FixedVersion}&#96; : 'chưa có bản vá';
    if (!blocked) { if (warned) add('WARN', target, v.VulnerabilityID, &#96;&#36;{v.Severity}, &#36;{note}&#96;); continue; }
    const ex = policy.exceptions.find((e) =&gt; e.id === v.VulnerabilityID &amp;&amp; e.pkg === v.PkgName);
    if (ex &amp;&amp; ex.expires &gt;= today &amp;&amp; ex.created &lt;= today) add('WARN', target, v.VulnerabilityID, &#96;&#36;{v.Severity}, &#36;{note}; ngoại lệ của &#36;{ex.owner} tới &#36;{ex.expires}&#96;);
    else add('BLOCK', target, v.VulnerabilityID, &#96;&#36;{v.Severity}, &#36;{note}&#36;{ex ? &#96;; ngoại lệ đã hết hạn &#36;{ex.expires}&#96; : ''}&#96;);
  }
}

// ---------- 2. Dockerfile ----------
function parseDockerfile(text) {
  const lines = []; let buf = '';
  for (const raw of text.split('&#92;n')) {
    const t = raw.trim();
    if (!buf &amp;&amp; (t === '' || t.startsWith('#'))) continue;
    buf += (buf ? ' ' : '') + t.replace(/&#92;&#92;$/, '').trim();
    if (!t.endsWith('&#92;&#92;')) { lines.push(buf); buf = ''; }
  }
  return lines.map((l) =&gt; { const m = l.match(/^(&#92;S+)&#92;s*(.*)$/); return { op: m[1].toUpperCase(), arg: m[2] }; });
}
function imageRule(ref, target, rule) {
  if (ref === 'scratch') return;
  const noDigest = !ref.includes('@');
  const tag = ref.split('@')[0].match(/:([^/:]+)$/)?.[1];
  if (!tag || tag === 'latest') add('BLOCK', target, rule, &#96;"&#36;{ref}" không có thẻ cụ thể hoặc là latest&#96;);
  else if (noDigest) add('WARN', target, rule, &#96;"&#36;{ref}" có thẻ nhưng chưa ghim digest&#96;);
}
function checkDockerfile(policy) {
  const ins = parseDockerfile(read('Dockerfile'));
  const stages = new Set(); const userOf = new Map();
  let lastUser = null; let current = null; let sawFrom = false;
  for (const { op, arg } of ins) {
    if (op === 'FROM') {
      sawFrom = true;
      if (current) userOf.set(current, lastUser);
      const m = arg.replace(/--platform=&#92;S+&#92;s*/, '').match(/^(&#92;S+)(?:&#92;s+AS&#92;s+(&#92;S+))?/i);
      // USER của stage trước không kế thừa sang stage sau, trừ khi stage mới dựng trên chính stage đó (FROM build)
      lastUser = stages.has(m[1]) ? userOf.get(m[1]) ?? null : null;
      if (!stages.has(m[1])) imageRule(m[1], 'Dockerfile', 'DF-PIN');
      current = m[2] ?? null;
      if (m[2]) stages.add(m[2]);
    } else if (op === 'USER') lastUser = arg.split(/[&#92;s:]/)[0];
    else if (op === 'ADD') {
      if (/https?:&#92;/&#92;//.test(arg)) add('BLOCK', 'Dockerfile', 'DF-ADD', 'ADD tải từ URL: dùng bước tải có kiểm băm, hoặc COPY');
      else add('WARN', 'Dockerfile', 'DF-ADD', 'ADD chưa cần: dùng COPY');
    } else if (op === 'RUN' &amp;&amp; /(curl|wget)&#92;b[^|]*&#92;|&#92;s*(sudo&#92;s+)?(ba|z)?sh&#92;b/.test(arg)) add('BLOCK', 'Dockerfile', 'DF-PIPE', 'tải về rồi đưa thẳng vào shell');
    else if (op === 'ENV' || op === 'ARG') {
      for (const m of arg.matchAll(/([A-Za-z_][A-Za-z0-9_]*)=("[^"]*"|&#92;S+)/g)) {
        if (policy.secretNames.some((n) =&gt; m[1].toUpperCase().includes(n)) &amp;&amp; m[2].replace(/"/g, '') !== '') add('BLOCK', 'Dockerfile', 'DF-SECRET', &#96;&#36;{m[1]} có giá trị viết thẳng vào ảnh&#96;);
      }
    }
  }
  if (!sawFrom) fail('Dockerfile không có FROM');
  if (!lastUser || ['root', '0'].includes(lastUser)) add('BLOCK', 'Dockerfile', 'DF-USER', 'stage cuối chạy bằng root (không có USER không-root)');
}

// ---------- 3. compose ----------
function checkCompose(policy) {
  let doc;
  try { doc = yaml.load(read('docker-compose.yml')); } catch (e) { if (e instanceof Undecidable) throw e; fail('docker-compose.yml không phải YAML'); }
  if (!doc || typeof doc.services !== 'object') fail('docker-compose.yml không có services');
  for (const [name, s] of Object.entries(doc.services)) {
    const t = &#96;compose:&#36;{name}&#96;;
    if (s.privileged === true || String(s.privileged).toLowerCase() === 'true') add('BLOCK', t, 'CP-PRIV', 'privileged: true');
    for (const v of s.volumes ?? []) if (String(typeof v === 'string' ? v : v.source).includes('docker.sock')) add('BLOCK', t, 'CP-SOCK', 'gắn docker.sock = quyền root trên máy chủ');
    for (const p of s.ports ?? []) {
      const str = String(typeof p === 'object' ? &#96;&#36;{p.host_ip ?? ''}:&#36;{p.published}:&#36;{p.target}&#96; : p).replace(/&#92;/&#92;w+$/, '');
      const parts = str.split(':');
      const container = Number(parts.at(-1));
      const bound = parts.length === 3 ? parts[0] : '';
      if (policy.dbPorts.includes(container) &amp;&amp; bound !== '127.0.0.1') add('BLOCK', t, 'CP-PORT', &#96;cổng &#36;{container} mở ra mọi địa chỉ&#96;);
    }
    const img = typeof s.image === 'string' ? s.image : null;
    if (img) imageRule(img, t, 'CP-PIN');
    const env = Array.isArray(s.environment) ? Object.fromEntries(s.environment.map((x) =&gt; String(x).split(/=(.*)/s).slice(0, 2))) : s.environment ?? {};
    for (const [k, v] of Object.entries(env)) {
      if (policy.secretNames.some((n) =&gt; k.toUpperCase().includes(n)) &amp;&amp; v !== null &amp;&amp; v !== '' &amp;&amp; !/^&#92;$&#92;{?[A-Za-z_]/.test(String(v))) add('BLOCK', t, 'CP-SECRET', &#96;&#36;{k} viết thẳng trong tệp&#96;);
    }
  }
}

// ---------- 4. plan ----------
function checkPlan() {
  const plan = readJson('infra/plan.json');
  if (!Array.isArray(plan.resource_changes)) fail('plan không có resource_changes');
  for (const rc of plan.resource_changes) {
    const acts = rc.change?.actions ?? [];
    if (!acts.includes('create') &amp;&amp; !acts.includes('update')) continue; // xoá hoặc không đổi: không phải thứ sắp tồn tại
    if (rc.type === 'aws_security_group') {
      if (rc.change.after_unknown?.ingress) { add('WARN', rc.address, 'PL-UNKNOWN', 'luật ingress chưa biết lúc plan'); continue; }
      for (const r of rc.change.after?.ingress ?? []) {
        const open = (r.cidr_blocks ?? []).includes('0.0.0.0/0');
        const web = r.from_port === r.to_port &amp;&amp; [80, 443].includes(r.from_port);
        if (open &amp;&amp; !web) add('BLOCK', rc.address, 'PL-OPEN', &#96;mở cổng &#36;{r.from_port}-&#36;{r.to_port} cho 0.0.0.0/0&#96;);
      }
    }
  }
}

// ---------- chạy ----------
try {
  if (!appDir || !dateOk(today)) fail('cú pháp: node gate.mjs &lt;app&gt; &lt;YYYY-MM-DD&gt;');
  const policy = readJson('policy/policy.json');
  policy.exceptions ??= [];
  checkImage(policy); checkDockerfile(policy); checkCompose(policy); checkPlan();
} catch (e) {
  if (!(e instanceof Undecidable)) throw e;
  console.log(&#96;KHÔNG QUYẾT ĐƯỢC: &#36;{e.message}&#96;);
  process.exit(2);
}
for (const f of findings) console.log(&#96;&#36;{f.verdict.padEnd(5)} &#36;{f.target} &#36;{f.rule} &#36;{f.why}&#96;);
const nb = findings.filter((f) =&gt; f.verdict === 'BLOCK').length;
console.log(&#96;=&gt; &#36;{nb} blocking, &#36;{findings.length - nb} warnings&#96;);
process.exit(nb ? 1 : 0);</code></pre>
<p>Chạy cổng mới trên dự án mẫu có lỗi:</p>
<div class="out">BLOCK demo-libssl@3.0.1 DEMO-2026-0201 CRITICAL, nâng lên 3.0.2
BLOCK demo-zlib@1.2.0 DEMO-2026-0202 CRITICAL, chưa có bản vá
BLOCK demo-pdf@2.0.0 DEMO-2026-0204 HIGH, nâng lên 2.1.0
BLOCK Dockerfile DF-PIN "node:latest" không có thẻ cụ thể hoặc là latest
BLOCK Dockerfile DF-SECRET DB_PASSWORD có giá trị viết thẳng vào ảnh
BLOCK Dockerfile DF-ADD ADD tải từ URL: dùng bước tải có kiểm băm, hoặc COPY
BLOCK Dockerfile DF-PIPE tải về rồi đưa thẳng vào shell
WARN  Dockerfile DF-PIN "node:22" có thẻ nhưng chưa ghim digest
BLOCK Dockerfile DF-USER stage cuối chạy bằng root (không có USER không-root)
BLOCK compose:api CP-PRIV privileged: true
BLOCK compose:api CP-SOCK gắn docker.sock = quyền root trên máy chủ
BLOCK compose:api CP-PIN "registry.example.invalid/labflow-api:latest" không có thẻ cụ thể hoặc là latest
BLOCK compose:db CP-PORT cổng 5432 mở ra mọi địa chỉ
WARN  compose:db CP-PIN "postgres:17.2" có thẻ nhưng chưa ghim digest
BLOCK compose:db CP-SECRET POSTGRES_PASSWORD viết thẳng trong tệp
BLOCK module.net.aws_security_group.ssh PL-OPEN mở cổng 22-22 cho 0.0.0.0/0
=&gt; 14 blocking, 2 warnings
exit 1</div>
<p>Mười bốn dòng chặn, hai dòng cảnh báo. Mã luật cho người bị chặn biết phải tra ở đâu; lý do nói luôn cách sửa. Giờ vá từng nhóm và chạy lại cổng. Lưu thành <code>lab5/05-va.mjs</code>:</p>
<pre><code class="language-javascript">// Vá từng nhóm lỗi của dự án mẫu rồi chạy lại cổng; cuối cùng thử ngày sau khi ngoại lệ hết hạn.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const here = import.meta.dirname;
const sh = (args) =&gt; spawnSync('node', args, { cwd: here, encoding: 'utf8' });
const app = 'tmp/va/app', ref = 'tmp/va/sach';
fs.rmSync(&#96;&#36;{here}/tmp/va&#96;, { recursive: true, force: true });
sh(['tao-du-lieu.mjs', app]);
sh(['tao-du-lieu.mjs', ref, '--sach']);
const gate = (date) =&gt; {
  const r = sh(['loi-giai/gate.mjs', app, date]);
  const last = r.stdout.trim().split('&#92;n').at(-1);
  return { exit: r.status, last, out: r.stdout };
};
const copy = (...rels) =&gt; rels.forEach((p) =&gt; fs.copyFileSync(&#96;&#36;{here}/&#36;{ref}/&#36;{p}&#96;, &#96;&#36;{here}/&#36;{app}/&#36;{p}&#96;));
const steps = [
  ['lúc đầu', () =&gt; {}],
  ['+ nâng libssl/pdf, ký ngoại lệ cho zlib (báo cáo mới + chính sách)', () =&gt; copy('scan/image.json', 'policy/policy.json', 'RELEASE.json')],
  ['+ sửa Dockerfile', () =&gt; copy('Dockerfile')],
  ['+ sửa docker-compose.yml', () =&gt; copy('docker-compose.yml')],
  ['+ đóng cổng 22 trong plan', () =&gt; copy('infra/plan.json')],
];
for (const [name, fn] of steps) {
  fn();
  const g = gate('2026-12-09');
  console.log(&#96;&#36;{name.padEnd(70)} exit &#36;{g.exit}  &#36;{g.last}&#96;);
}
console.log('--- cùng dự án, ngày 2026-12-21 (ngoại lệ ghi hết hạn 2026-12-20)');
const late = gate('2026-12-21');
console.log(late.out.split('&#92;n').filter((l) =&gt; /^BLOCK|^=&gt;/.test(l)).join('&#92;n'));
console.log('exit', late.exit);</code></pre>
<div class="out">lúc đầu                                                                exit 1  =&gt; 14 blocking, 2 warnings
+ nâng libssl/pdf, ký ngoại lệ cho zlib (báo cáo mới + chính sách)     exit 1  =&gt; 11 blocking, 3 warnings
+ sửa Dockerfile                                                       exit 1  =&gt; 6 blocking, 2 warnings
+ sửa docker-compose.yml                                               exit 1  =&gt; 1 blocking, 3 warnings
+ đóng cổng 22 trong plan                                              exit 0  =&gt; 0 blocking, 3 warnings
--- cùng dự án, ngày 2026-12-21 (ngoại lệ ghi hết hạn 2026-12-20)
BLOCK demo-zlib@1.2.0 DEMO-2026-0202 CRITICAL, chưa có bản vá; ngoại lệ đã hết hạn 2026-12-20
=&gt; 1 blocking, 2 warnings
exit 1</div>
<p>Hai điểm đáng đọc. Số chặn giảm theo từng nhóm tệp đã vá, và ba dòng WARN cuối là những thứ <em>cố ý còn lại</em> (ngoại lệ còn hạn; thẻ chưa ghim digest). Lượt thử ngày 21/12 cho thấy ngoại lệ tự chết: không ai phải nhớ gỡ nó. Cuối cùng, chấm bộ lời giải bằng <code>node cham.mjs loi-giai</code>:</p>
<div class="out">đạt   K01 Dự án sạch (có một ngoại lệ còn hạn) phải qua
đạt   K02 Thiếu báo cáo quét → không quyết được
đạt   K03 Báo cáo của ảnh khác (digest lệch) → không quyết được
đạt   K04 Báo cáo thiếu phần lang-pkgs → không quyết được
đạt   K05 plan.json hỏng → không quyết được
đạt   K06 HIGH đã có bản vá → chặn
đạt   K07 HIGH chưa có bản vá → chỉ cảnh báo
đạt   K08 CRITICAL chưa có bản vá, không ngoại lệ → chặn
đạt   K09 Ngoại lệ hết hạn hôm qua → chặn lại
đạt   K10 Ngoại lệ dài 90 ngày → không quyết được
đạt   K11 Ngoại lệ cùng mã nhưng KHÁC gói → không cứu được gói này
đạt   K12 Ngoại lệ thiếu người nhận → không quyết được
đạt   K13 FROM node:latest → chặn
đạt   K14 Stage build có USER node nhưng stage cuối chạy root → chặn
đạt   K15 USER root ở cuối → chặn
đạt   K16 ADD tải từ URL → chặn
đạt   K17 curl | sh → chặn
đạt   K18 ENV DB_PASSWORD viết thẳng → chặn
đạt   K19 privileged: true → chặn
đạt   K20 Gắn docker.sock → chặn
đạt   K21 Cổng 5432 mở ra mọi địa chỉ → chặn; cổng web 8080 thì không
đạt   K22 Cổng 22 mở 0.0.0.0/0 trong MODULE → chặn
đạt   K23 Cùng luật xấu nhưng hành động là xoá → không chặn
đạt   K24 Luật ingress chưa biết lúc plan → cảnh báo, không im lặng
đạt   K25 Stage mới dựng trên stage cũ (FROM build) thừa hưởng USER node → qua
--
đạt   Đầu vào hỏng thì đóng (K02 K03 K04 K05)
đạt   Ảnh: mức chặn theo bản vá (K06 K07 K08)
đạt   Ngoại lệ khó lách (K09 K10 K11 K12)
đạt   Dockerfile (K13 K14 K15 K16 K17 K18 K25)
đạt   Compose (K19 K20 K21)
đạt   Plan (K22 K23 K24)
đạt   Không chặn nhầm (dự án sạch) (K01)
ca đạt: 25/25, nhóm đạt: 7/7</div>

<h3>Cổng này vẫn để lọt gì</h3>
<p>Bảy ca dưới đây chạy thật trên cổng tham khảo, sau khi nó đạt 25/25. Mỗi ca sửa bản sạch một chút. Sáu ca đầu vẫn xanh (mã 0); ca cuối <code>cong-tran</code> là đối chứng, cổng bắt được và thoát mã 1. Lưu thành <code>lab5/09-gioi-han.mjs</code>:</p>
<pre><code class="language-javascript">// Sáu thứ cổng tham khảo KHÔNG thấy (và một ca đối chứng): mỗi ca sửa bản sạch một chút.
import fs from 'node:fs';
import { spawnSync } from 'node:child_process';

const here = import.meta.dirname;
const node = (args) =&gt; spawnSync('node', args, { cwd: here, encoding: 'utf8' });
const ca = (name, rel, fn) =&gt; {
  const d = &#96;tmp/gh/&#36;{name}&#96;;
  fs.rmSync(&#96;&#36;{here}/&#36;{d}&#96;, { recursive: true, force: true });
  node(['tao-du-lieu.mjs', d, '--sach']);
  const p = &#96;&#36;{here}/&#36;{d}/&#36;{rel}&#96;;
  fs.writeFileSync(p, fn(fs.readFileSync(p, 'utf8')));
  const r = node(['loi-giai/gate.mjs', d, '2026-12-09']);
  console.log(&#96;&#36;{name.padEnd(8)} exit &#36;{r.status}  &#36;{r.stdout.trim().split('&#92;n').at(-1)}&#96;);
};
ca('tai-roi-chay', 'Dockerfile', (t) =&gt; t.replace('WORKDIR /src', 'RUN curl -fsSLo /tmp/s.sh https://downloads.example.invalid/s.sh &amp;&amp; sh /tmp/s.sh&#92;nWORKDIR /src'));
ca('cap-add', 'docker-compose.yml', (t) =&gt; t.replace('  api:&#92;n', '  api:&#92;n    cap_add:&#92;n      - SYS_ADMIN&#92;n    network_mode: host&#92;n'));
ca('sg-rule', 'infra/plan.json', (t) =&gt; {
  const p = JSON.parse(t);
  p.resource_changes.push({ address: 'aws_security_group_rule.ssh_all', type: 'aws_security_group_rule', name: 'ssh_all',
    change: { actions: ['create'], after: { type: 'ingress', from_port: 22, to_port: 22, protocol: 'tcp', cidr_blocks: ['0.0.0.0/0'] }, after_unknown: {} } });
  return JSON.stringify(p, null, 2);
});
// Ba ca nữa, hay gặp trong mẫu AWS và compose thật; ca cuối là đối chứng: "5432" trần thì cổng bắt được.
ca('vpc-rule', 'infra/plan.json', (t) =&gt; {
  const p = JSON.parse(t);
  p.resource_changes.push({ address: 'aws_vpc_security_group_ingress_rule.ssh', type: 'aws_vpc_security_group_ingress_rule', name: 'ssh',
    change: { actions: ['create'], after: { ip_protocol: 'tcp', from_port: 22, to_port: 22, cidr_ipv4: '0.0.0.0/0' }, after_unknown: {} } });
  return JSON.stringify(p, null, 2);
});
ca('ipv6', 'infra/plan.json', (t) =&gt; {
  const p = JSON.parse(t);
  p.resource_changes.push({ address: 'aws_security_group.v6', type: 'aws_security_group', name: 'v6',
    change: { actions: ['create'], after: { ingress: [{ from_port: 22, to_port: 22, protocol: 'tcp', cidr_blocks: [], ipv6_cidr_blocks: ['::/0'] }] }, after_unknown: {} } });
  return JSON.stringify(p, null, 2);
});
ca('dai-cong', 'docker-compose.yml', (t) =&gt; t.replace('- "8080:8080"', '- "8080:8080"&#92;n      - "5430-5440:5430-5440"'));
ca('cong-tran', 'docker-compose.yml', (t) =&gt; t.replace('- "8080:8080"', '- "8080:8080"&#92;n      - "5432"'));</code></pre>
<div class="out">tai-roi-chay exit 0  =&gt; 0 blocking, 3 warnings
cap-add  exit 0  =&gt; 0 blocking, 3 warnings
sg-rule  exit 0  =&gt; 0 blocking, 3 warnings
vpc-rule exit 0  =&gt; 0 blocking, 3 warnings
ipv6     exit 0  =&gt; 0 blocking, 3 warnings
dai-cong exit 0  =&gt; 0 blocking, 3 warnings
cong-tran exit 1  =&gt; 1 blocking, 3 warnings</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">tai-roi-chay</span><span class="lz-v">Tải tệp về rồi chạy ở lệnh sau (<code>curl -o s.sh … &amp;&amp; sh s.sh</code>): luật <code>DF-PIPE</code> chỉ bắt dạng đường ống. Cần kiểm băm của tệp tải, hoặc chuyển bước đó sang công cụ hiểu RUN (bài 5.4).</span></div>
<div class="lz-layer"><span class="lz-k">cap-add</span><span class="lz-v"><code>cap_add: SYS_ADMIN</code> và <code>network_mode: host</code> không có luật nào. Một luật chỉ biết thứ nó được dạy.</span></div>
<div class="lz-layer"><span class="lz-k">sg-rule</span><span class="lz-v">Cổng 22 mở trong một tài nguyên loại khác (<code>aws_security_group_rule</code>) lọt qua, vì <code>PL-OPEN</code> chỉ đọc loại <code>aws_security_group</code>.</span></div>
<div class="lz-layer"><span class="lz-k">vpc-rule</span><span class="lz-v">Mẫu AWS mới dùng <code>aws_vpc_security_group_ingress_rule</code>, mỗi luật một tài nguyên, địa chỉ nằm ở <code>cidr_ipv4</code>. Cổng 22 mở ở đó lọt qua, vì <code>PL-OPEN</code> không đọc loại này và không đọc trường <code>cidr_ipv4</code>.</span></div>
<div class="lz-layer"><span class="lz-k">ipv6</span><span class="lz-v">Mở ra toàn mạng bằng IPv6 (<code>::/0</code>) nằm ở trường <code>ipv6_cidr_blocks</code>, không phải <code>cidr_blocks</code>; cổng chỉ so với <code>0.0.0.0/0</code> nên lọt qua. Cùng lý do với <code>cidr_ipv6</code> của loại tài nguyên mới.</span></div>
<div class="lz-layer"><span class="lz-k">dai-cong</span><span class="lz-v">Compose cho phép dải cổng <code>"5430-5440:5430-5440"</code>. Cổng tham khảo đổi phần cuối thành số, ra <code>NaN</code>, không bao giờ nằm trong <code>dbPorts</code>, nên dải chứa 5432 lọt qua. Chuỗi <code>"5432"</code> trần thì cổng bắt được (ca <code>cong-tran</code>).</span></div>
</div>
<p><strong>Tóm lại:</strong> <code>PL-OPEN</code> chỉ đọc <code>cidr_blocks</code> của <code>aws_security_group</code>, nên không thấy hai loại tài nguyên (<code>aws_security_group_rule</code>, <code>aws_vpc_security_group_ingress_rule</code>) và hai trường (<code>cidr_ipv4</code>, <code>ipv6_cidr_blocks</code>/<code>cidr_ipv6</code>). Đừng nghĩ “25/25 là cổng đã đủ”: 25 ca chỉ phủ những gì người viết đã nghĩ tới.</p>
<h4>Ba lỗ ở phía đầu vào của cổng</h4>
<p>Lấy mã cổng và chính sách từ commit gốc chưa khép được cổng, vì còn ba thứ vẫn do PR quyết:</p>
<ol>
<li><strong>Phụ thuộc của cổng.</strong> <code>npm ci</code> chạy theo <code>package.json</code> và lockfile của <em>nhánh PR</em>, và <code>gate-ci.sh</code> nối <code>node_modules</code> đó vào mã cổng lấy từ commit gốc. PR đổi <code>js-yaml</code> (gói cổng dùng để đọc compose) sang một bản tự sửa, rồi mã cổng “gốc” nạp bản đó khi <code>import</code>. <code>--ignore-scripts</code> chặn script lúc cài, không chặn mã chạy lúc <code>import</code>.</li>
<li><strong><code>RELEASE.json</code>.</strong> Tệp này nói ảnh nào được quét và phát hành, và nó là tệp của PR. PR trỏ nó sang một ảnh sạch thì cổng quét ảnh sạch đó và xanh.</li>
<li><strong><code>infra/plan.json</code>.</strong> Cũng là tệp của PR. Một PR chỉ cần commit một <code>plan.json</code> sạch là qua mọi luật <code>PL-*</code>, trong khi Terraform thật vẫn mở cổng 22.</li>
</ol>
<p><strong>Cách chặn.</strong> Lỗ 1: lấy <code>package.json</code> và lockfile từ commit gốc (<code>git show &lt;sha&gt;:package-lock.json</code>), hoặc vendor sẵn gói đã ghim hash vào kho của cổng. Lỗ 2 và 3: để CI tự tạo đầu vào thay vì đọc tệp do PR nộp: tự chạy <code>terraform plan -out=plan.bin</code> rồi <code>terraform show -json plan.bin</code> (quyền chỉ đọc, vì <code>plan</code> chạy theo mã Terraform của PR), lấy tham chiếu ảnh từ chính bước build của CI. Cách này cũng giải luôn chuyện bí mật trong <code>plan.json</code> (xem cảnh báo ở Mốc 5).</p>
<p>Còn nữa, suy từ mã: cổng tin mọi thứ trong báo cáo ảnh và không tự quét lại; nó không đọc <code>.env</code> hay biến môi trường lúc chạy; nó không hiểu ngoại lệ nằm ở tệp khác chính sách; nó không biết một lỗ hổng chưa ai công bố. Vụ xz-utils (CVE-2024-3094, thư oss-security ngày 29/03/2024) thuộc loại cuối: cửa hậu nằm trong bản phát hành chính thức của thư viện, và được phát hiện vì một người để ý đăng nhập ssh tốn CPU bất thường, không phải nhờ sổ tư vấn nào.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><p>Làm sau khi đã có bộ đạt 25/25 trong <code>cua-toi/</code>. Trước tiên dựng dữ liệu sạch: <code>node tao-du-lieu.mjs cua-toi/app --sach</code> (lệnh này ghi đè các tệp mẫu trong <code>cua-toi/app</code>; muốn giữ bản bạn đã vá thì chép ra chỗ khác). Mỗi bước xong thì trả tệp về như cũ.</p>
<ol>
<li>Trong <code>cua-toi/gate.mjs</code>, đổi <code>ex.expires &gt;= today</code> thành <code>true</code> (bỏ kiểm hạn) rồi chạy <code>node cham.mjs cua-toi</code>. Đoán trước ca nào hỏng.</li>
<li>Trong <code>cua-toi/app/policy/policy.json</code>, đổi <code>"expires": "2026-12-20"</code> thành <code>"expires": "2027-03-01"</code> rồi chạy <code>node cua-toi/gate.mjs cua-toi/app 2026-12-09</code>.</li>
<li>Đổi chữ <code>USER node</code> trong <code>cua-toi/app/Dockerfile</code> (bản bạn dựng bằng <code>--sach</code>) thành <code>USER root</code> và chạy lại cổng.</li>
<li>Xoá hẳn tệp <code>cua-toi/app/scan/image.json</code> rồi chạy lại cổng.</li>
</ol>
<p><strong>Đạt khi:</strong> bước 1 làm ca K09 trượt (ngoại lệ hết hạn mà vẫn được qua); bước 2 in <code>KHÔNG QUYẾT ĐƯỢC</code> và thoát mã 2 (dài quá trần); bước 3 có dòng <code>BLOCK Dockerfile DF-USER</code>; bước 4 in <code>KHÔNG QUYẾT ĐƯỢC: không đọc được scan/image.json</code> và thoát mã 2. Bạn giải thích được vì sao bước 4 không phải xanh.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Gate (cổng chặn)</span><span class="v">Bước tự động cho qua hoặc chặn theo chính sách viết ra.</span></div>
<div class="kv"><span class="k">Fail closed (hỏng thì đóng)</span><span class="v">Không đủ dữ liệu để quyết thì không cho qua; ở lab là mã thoát 2.</span></div>
<div class="kv"><span class="k">Plan JSON (bản kế hoạch dạng JSON)</span><span class="v">Kết quả <code>terraform show -json</code>: mỗi thay đổi trong <code>resource_changes</code> kèm hành động.</span></div>
<div class="kv"><span class="k">Multi-stage build (dựng nhiều stage)</span><span class="v">Dockerfile có nhiều <code>FROM</code>; chỉ stage cuối thành ảnh giao đi.</span></div>
<div class="kv"><span class="k">Digest (mã băm ảnh)</span><span class="v">Định danh gắn chặt vào một ảnh, khác với thẻ có thể bị gắn lại.</span></div>
<div class="kv"><span class="k">Exception (ngoại lệ có hạn)</span><span class="v">Chấp nhận tạm một phát hiện, có người nhận, người duyệt, lý do và ngày hết hạn.</span></div>
<div class="kv"><span class="k">Base commit (commit gốc)</span><span class="v">Nhánh mà PR sắp gộp vào; lấy luật và mã cổng từ đây để PR không sửa được chúng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Cổng tốt có ba kết quả: qua, chặn, không quyết được; thiếu hay hỏng đầu vào là mã 2, không phải xanh.</li>
<li>Mức chặn ảnh phụ thuộc cả độ nặng lẫn “đã có bản vá chưa”; ngoại lệ phải khớp mã lẫn gói, có người nhận và hạn, và tự chết.</li>
<li>Dockerfile nhiều stage: chỉ stage cuối được giao, nên <code>USER</code> phải đúng ở đó; kiểm giá trị, đừng kiểm sự có mặt của một chữ.</li>
<li>Với plan, duyệt <code>resource_changes</code> và đọc hành động; giá trị chưa biết lúc plan là cảnh báo, không phải “an toàn”.</li>
<li>Chạy cổng bằng mã và chính sách của commit gốc, kèm CODEOWNERS và check bắt buộc, để PR không sửa được luật và mã cổng; đầu vào và phụ thuộc của cổng thì phải sinh trong CI, không lấy từ PR.</li>
<li>Cổng xanh chỉ nói về những gì nó biết nhìn; hãy ghi ra phần nó không thấy.</li>
</ul>
<p>Tiếp theo: <a href="/courses/devsecops/learn?lessonSlug=dso-5-6-quiz">bài 5.6 — kiểm tra chương 5</a>.</p>
<a class="link-card" href="https://trivy.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Trivy</span><span class="lc-sub">Máy quét có khuôn báo cáo JSON mà lab bắt chước; mức độ nặng, ignore-unfixed và mã thoát.</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/docs" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Terraform documentation</span><span class="lc-sub">Plan được sinh ra thế nào và dạng JSON của nó được tổ chức ra sao.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/reference/security/secure-use" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">GitHub Actions — secure use</span><span class="lc-sub">Ghim phiên bản, quyền tối thiểu và cách truyền giá trị không tin cậy cho an toàn.</span></span>
</a>
<a class="link-card" href="https://github.com/rhysd/actionlint" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">actionlint</span><span class="lc-sub">Công cụ soát workflow đã kiểm image-gate.yml của bài này.</span></span>
</a>
<a class="link-card" href="https://shellcheck.net/" target="_blank" rel="noopener">
  <span class="lc-ico">🐚</span>
  <span class="lc-body"><span class="lc-title">ShellCheck</span><span class="lc-sub">Công cụ soát shell đã kiểm gate-ci.sh.</span></span>
</a>
<a class="link-card" href="https://csrc.nist.gov/pubs/sp/800/218/final" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">NIST SP 800-218 (SSDF)</span><span class="lc-sub">Khung phát triển phần mềm an toàn mà bảng câu hỏi của khách thường lặp lại ý.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.6 — Chapter 5 quiz|||5.6 — Kiểm tra Chương 5",
      slug: "dso-5-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám tình huống tổng hợp chương 5: ngoại lệ khớp theo mã và gói, quét lại bản quay lui, bộ lọc ẩn lỗi không vá, mã thoát bị ống nuốt, Compose không ai quét, Hadolint chỉ đọc công thức, plan có module lồng và cổng phải đóng khi báo cáo hỏng.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.6 · Quiz</span>
<h2>A container and IaC gate is only as honest as what it read, what it hides and what it does when it cannot decide</h2>
<p class="lead">Eight situations from lessons 5.1 to 5.5, in lesson order. You will read an exception ledger, a scan command, a workflow step, a Compose file, a Dockerfile, a plan gate and a small script, then pick the next move. You have 12 minutes; aim for 7 out of 8, then reread the lesson named in the explanation of every miss. This is the kind of thing an intern on a DevOps team gets in week one: "the image check is green but the customer still asks, can you find out why?"</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can say why an exception must match both the advisory id and the package, and what makes it expire.</li>
<li>I can list which digests a nightly rescan must contain, and why the rollback target is one of them.</li>
<li>I can say which findings "--ignore-unfixed" hides, and what to do with each.</li>
<li>I can tell when a pipe in a shell step swallows an exit code (the number a command returns), and two ways to stop it.</li>
<li>I can name files and facts that a Dockerfile linter, a config scanner and a plan reader never see.</li>
<li>I can explain why a gate exits 2 ("cannot decide") instead of 0 or 1 when its input is missing or broken.</li>
</ul>
<p>Three words used in the questions: an <strong>advisory</strong> is a published notice of one vulnerability with an identifier (a CVE or GHSA number); a <strong>digest</strong> is the sha256 hash that identifies exactly one build of an image, unlike a tag such as 1.1.1 that can be moved; a finding is <strong>fixable</strong> when the vendor has already published a patched version you can upgrade to.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">5.1 · Policy</span><span class="lz-t">Decide, expire, rescan</span><span class="lz-d">Scan is a fact, policy is a rule, gate says pass, block or cannot decide. Exceptions end; released digests are rescanned.</span></div>
<div class="lz-step"><span class="lz-k">5.2 · Trivy</span><span class="lz-t">Three targets, real exit codes</span><span class="lz-d">Image, filesystem, config. Filters that hide findings, pipes that swallow exit codes.</span></div>
<div class="lz-step"><span class="lz-k">5.3 · IaC</span><span class="lz-t">Config before it is infrastructure</span><span class="lz-d">Source, plan, running system. Compose is a gap; each tool has its own skip syntax.</span></div>
<div class="lz-step"><span class="lz-k">5.4 · Dockerfile</span><span class="lz-t">The recipe, not the dish</span><span class="lz-d">A linter reads the Dockerfile text, not the files around it. Thresholds decide who may turn a PR red.</span></div>
<div class="lz-step"><span class="lz-k">5.5 · Lab</span><span class="lz-t">One gate, fail closed</span><span class="lz-d">Image, Dockerfile, Compose and plan in one command with codes 0, 1 and 2.</span></div></div>
<table><thead><tr><th>Questions</th><th>If you miss them, reread</th></tr></thead><tbody>
<tr><td>1–2</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-5-1-neu-da-hoc-docker">5.1 — If you took Docker: image scanning basics (recap)</a></td></tr>
<tr><td>3–4</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-5-2-trivy-ci">5.2 — Trivy in CI: image, filesystem and config scans with gates</a></td></tr>
<tr><td>5</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-5-3-iac">5.3 — IaC scanning: Checkov, Trivy config, tfsec and kube-linter</a></td></tr>
<tr><td>6</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-5-4-dockerfile">5.4 — Dockerfile linting with Hadolint</a></td></tr>
<tr><td>7–8</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-5-5-lab">5.5 — 🧪 Lab 5: a container and IaC gate that fails closed + 🛠 Project milestone 5</a></td></tr>
<tr><td>All</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-5-5-lab">5.5 — Lab</a></td></tr>
</tbody></table>
<p>How the answers were checked, so you can trust them: on the authoring machine (macOS arm64, Node 26.8.1), the exit codes of question 4 came from real bash, the plan of question 7 from real terraform 1.5.7, and the secret scan of question 6 from real gitleaks 8.30.1 on a fake token built while the program ran (its exit code 7 is not gitleaks' own default, which is 1: the program sets it with --exit-code 7 so it cannot be confused with other failures). The ledger, the rescan, the Trivy filter and the broken report (questions 1, 2, 3, 8) are small simulations of the rules taught in the lessons, not Trivy itself. The program is chay/dso-5-6-quiz/01-kiem-dap-an.mjs; yours may differ in paths and dates.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — treating a green mark as a statement about the whole system.</strong> Green says what one tool read, under one filter, on one day, with the input it was given. Before you accept it, ask: which files did it open, which findings did the filter hide, how old is its data, what happens when its input is missing, and who may override it.</p></div>
<div class="note-ct"><p>With cuongthai.com (one VPS, Docker Compose, images built at home and pulled by the VPS, deploy by a script, and a described CI that runs lint and type checks only), a small first step is enough: scan the image you are about to deploy and make that command fail the script, check the Compose file for ports bound to every address, and keep a note of the digest you can roll back to. A full gate with a ledger, nightly rescans and plan checks earns its cost when a second person merges, a customer sends a security questionnaire, or alerts pile up unread. This is a suggestion, not a claim about what already exists.</p></div>
<a class="link-card" href="https://trivy.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">Trivy documentation</span><span class="lc-sub">Filters, exit codes and supported file types behind questions 3 and 4.</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🗝️</span>
  <span class="lc-body"><span class="lc-title">Gitleaks on GitHub</span><span class="lc-sub">How a secret scan reads a folder, a Git history or a build context (question 6).</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/docs" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Terraform documentation</span><span class="lc-sub">The JSON output of a plan and its resource_changes list, for question 7.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.6 · Kiểm tra</span>
<h2>Cổng container và IaC chỉ trung thực bằng thứ nó đã đọc, thứ nó giấu đi và việc nó làm khi không quyết được</h2>
<p class="lead">Tám tình huống lấy từ bài 5.1 tới 5.5, đúng thứ tự bài. Bạn đọc một sổ ngoại lệ, một lệnh quét, một step workflow, một tệp Compose, một Dockerfile, một cổng plan và một script nhỏ, rồi chọn bước tiếp theo. Bạn có 12 phút; nhắm 7/8, rồi đọc lại bài được ghi trong lời giải thích của mỗi câu sai. Đây là loại việc intern DevOps hay gặp tuần đầu: “bước kiểm ảnh xanh mà khách vẫn hỏi, em tìm giúp vì sao?”.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi nói được vì sao ngoại lệ phải khớp cả mã tư vấn lẫn tên gói, và điều gì làm nó hết hạn.</li>
<li>Tôi liệt kê được những digest mà lượt quét lại hằng đêm phải chứa, và vì sao đích quay lui nằm trong đó.</li>
<li>Tôi biết “--ignore-unfixed” giấu những loại phát hiện nào, và xử lý từng loại ra sao.</li>
<li>Tôi nhận ra khi nào một dấu ống trong step shell nuốt mất mã thoát (con số lệnh trả về), và có hai cách chặn.</li>
<li>Tôi kể được những tệp và dữ kiện mà công cụ kiểm Dockerfile, máy quét cấu hình và bộ đọc plan không bao giờ thấy.</li>
<li>Tôi giải thích được vì sao cổng thoát 2 (“không quyết được”) chứ không phải 0 hay 1 khi đầu vào thiếu hoặc hỏng.</li>
</ul>
<p>Ba từ dùng trong các câu hỏi: <strong>tư vấn bảo mật (advisory)</strong> là thông báo công bố một lỗ hổng, kèm mã định danh (số CVE hoặc GHSA); <strong>digest</strong> là mã băm sha256 định danh đúng một bản dựng của ảnh, khác với thẻ như 1.1.1 vốn có thể bị gán sang bản khác; một phát hiện là <strong>fixable (đã có bản vá)</strong> khi nhà phát hành đã ra phiên bản vá để bạn nâng cấp.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">5.1 · Chính sách</span><span class="lz-t">Quyết, hết hạn, quét lại</span><span class="lz-d">Quét là dữ kiện, chính sách là luật, cổng nói qua, chặn hay không quyết được. Ngoại lệ có hạn; digest đã phát hành được quét lại.</span></div>
<div class="lz-step"><span class="lz-k">5.2 · Trivy</span><span class="lz-t">Ba đích, mã thoát thật</span><span class="lz-d">Image, filesystem, config. Bộ lọc che mất lỗi, dấu ống nuốt mã thoát.</span></div>
<div class="lz-step"><span class="lz-k">5.3 · IaC</span><span class="lz-t">Cấu hình trước khi thành hạ tầng</span><span class="lz-d">Mã nguồn, plan, hệ thống đang chạy. Compose là chỗ trống; mỗi công cụ có cú pháp bỏ qua riêng.</span></div>
<div class="lz-step"><span class="lz-k">5.4 · Dockerfile</span><span class="lz-t">Công thức, không phải món ăn</span><span class="lz-d">Công cụ kiểm chỉ đọc chữ của Dockerfile, không đọc các tệp xung quanh. Ngưỡng quyết ai được làm PR đỏ.</span></div>
<div class="lz-step"><span class="lz-k">5.5 · Lab</span><span class="lz-t">Một cổng, hỏng thì đóng</span><span class="lz-d">Ảnh, Dockerfile, Compose và plan trong một lệnh với mã 0, 1 và 2.</span></div></div>
<table><thead><tr><th>Câu</th><th>Sai thì đọc lại</th></tr></thead><tbody>
<tr><td>1–2</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-5-1-neu-da-hoc-docker">5.1 — Nếu đã học Docker: quét image cơ bản (nhắc lại)</a></td></tr>
<tr><td>3–4</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-5-2-trivy-ci">5.2 — Trivy trong CI: quét image, filesystem và cấu hình có cổng chặn</a></td></tr>
<tr><td>5</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-5-3-iac">5.3 — Quét IaC: Checkov, Trivy config, tfsec và kube-linter</a></td></tr>
<tr><td>6</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-5-4-dockerfile">5.4 — Kiểm lỗi Dockerfile với Hadolint</a></td></tr>
<tr><td>7–8</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-5-5-lab">5.5 — 🧪 Lab 5: cổng container và IaC biết đóng khi không quyết được + 🛠 Mốc dự án 5</a></td></tr>
<tr><td>Tất cả</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-5-5-lab">5.5 — Lab</a></td></tr>
</tbody></table>
<p>Đáp án được kiểm thế nào, để bạn tin được: trên máy soạn (macOS arm64, Node 26.8.1), mã thoát của câu 4 lấy từ bash thật, plan của câu 7 từ terraform 1.5.7 thật, và lượt quét bí mật của câu 6 từ gitleaks 8.30.1 thật trên một token giả được ghép ngay lúc chương trình chạy (mã thoát 7 không phải mặc định của gitleaks, vốn là 1: chương trình tự đặt bằng --exit-code 7 để không lẫn với lỗi khác). Sổ ngoại lệ, lượt quét lại, bộ lọc kiểu Trivy và báo cáo hỏng (câu 1, 2, 3, 8) là mô phỏng nhỏ của các luật bài đã dạy, không phải Trivy. Chương trình nằm ở chay/dso-5-6-quiz/01-kiem-dap-an.mjs; máy bạn sẽ khác ở đường dẫn và ngày giờ.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — coi dấu xanh là lời khẳng định về cả hệ thống.</strong> Xanh chỉ nói một công cụ đã đọc gì, dưới bộ lọc nào, vào ngày nào, với đầu vào nào nó nhận được. Trước khi tin, hãy hỏi: nó đã mở những tệp nào, bộ lọc giấu những phát hiện nào, dữ liệu của nó cũ bao lâu, đầu vào thiếu thì nó làm gì, và ai được vượt qua nó.</p></div>
<div class="note-ct"><p>Với cuongthai.com (một VPS, Docker Compose, ảnh dựng ở máy nhà rồi VPS kéo về, deploy bằng script, và CI theo mô tả hiện trạng chỉ chạy lint và kiểm kiểu), bước đầu nhỏ là đủ: quét ảnh sắp deploy và để lệnh đó làm script dừng khi có lỗi, soát tệp Compose xem cổng nào buộc vào mọi địa chỉ, và ghi lại digest của bản có thể quay lui. Một cổng đầy đủ với sổ ngoại lệ, quét lại hằng đêm và kiểm plan đáng làm khi có người thứ hai cùng gộp mã, khách gửi bảng câu hỏi bảo mật, hoặc cảnh báo dồn lại không ai đọc. Đây là đề xuất, không khẳng định đã làm.</p></div>
<a class="link-card" href="https://trivy.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">🔍</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Trivy</span><span class="lc-sub">Bộ lọc, mã thoát và loại tệp được hỗ trợ đứng sau câu 3 và 4.</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🗝️</span>
  <span class="lc-body"><span class="lc-title">Gitleaks trên GitHub</span><span class="lc-sub">Cách quét bí mật đọc một thư mục, lịch sử Git hay ngữ cảnh dựng (câu 6).</span></span>
</a>
<a class="link-card" href="https://developer.hashicorp.com/terraform/docs" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Terraform</span><span class="lc-sub">Đầu ra JSON của plan và danh sách resource_changes, cho câu 7.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "The release gate reads one ledger entry: id DEMO-2026-0201, package demo-yaml, created 2026-12-01, expires 2026-12-20. Today is 2026-12-09. The image report has two fixable HIGH findings, both with the id DEMO-2026-0201: one in demo-yaml and one in demo-yaml-cli. What does the gate return?|||Cổng phát hành đọc một dòng sổ ngoại lệ: mã DEMO-2026-0201, gói demo-yaml, tạo 2026-12-01, hết hạn 2026-12-20. Hôm nay là 2026-12-09. Báo cáo ảnh có hai lỗi HIGH đã có bản vá, cùng mã DEMO-2026-0201: một ở demo-yaml, một ở demo-yaml-cli. Cổng trả về gì?",
            "options": [
              "0: the id matches the ledger, so both findings are covered until 12-20|||0: mã khớp sổ, nên cả hai lỗi đều được miễn tới 12-20",
              "0: one covered finding is enough, and the other falls back to a warning|||0: có một lỗi được miễn là đủ, lỗi còn lại tụt xuống mức cảnh báo",
              "1: demo-yaml is relieved, but demo-yaml-cli still blocks until it has its own entry|||1: demo-yaml được miễn, nhưng demo-yaml-cli vẫn chặn cho tới khi có dòng riêng",
              "2: two packages under one id is an inconsistent report, so the gate cannot decide|||2: hai gói chung một mã là báo cáo mâu thuẫn, nên cổng không quyết được"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "An exception relieves a finding only when the id AND the package match and today lies between created and expires. Here only demo-yaml matches, so one finding is exempt and the other still blocks: the gate exits 1. Option A is tempting because \"the id matches\", but an id alone is too wide: the same advisory can hit several packages and each one needs its own owner and approver. Exit 2 is for \"not enough evidence to judge\"; this report is complete and valid. The authoring-machine check (a small simulation of the rule) printed EXEMPT for demo-yaml and BLOCK for demo-yaml-cli on 2026-12-09, and BLOCK for both on 2026-12-21, with no change to any file. Review lessons 5.1 and 5.5.|||Ngoại lệ chỉ miễn một phát hiện khi mã VÀ tên gói cùng khớp và hôm nay nằm giữa ngày tạo và ngày hết hạn. Ở đây chỉ demo-yaml khớp, nên một lỗi được miễn, lỗi kia vẫn chặn: cổng thoát 1. Phương án A hấp dẫn vì “mã khớp”, nhưng chỉ có mã thì quá rộng: cùng một tư vấn có thể trúng nhiều gói và mỗi gói cần người sở hữu, người duyệt riêng. Mã 2 dành cho “không đủ căn cứ để chấm”; báo cáo này đầy đủ và hợp lệ. Lần kiểm trên máy soạn (một mô phỏng nhỏ của luật) in EXEMPT cho demo-yaml và BLOCK cho demo-yaml-cli ngày 2026-12-09, và BLOCK cho cả hai ngày 2026-12-21, không sửa tệp nào. Xem lại bài 5.1 và 5.5."
          },
          {
            "question": "LabFlow runs release 1.1.1 (digest ending aaa111). Release 1.0.0 (digest ending bbb222) is kept as the rollback target. The nightly rescan reads only the running digest. Tonight a CRITICAL advisory is published for demo-libssl below 3.0.8; 1.1.1 ships 3.0.9 and 1.0.0 ships 3.0.7. The nightly job is green. What is wrong, and what next?|||LabFlow đang chạy bản 1.1.1 (digest đuôi aaa111). Bản 1.0.0 (digest đuôi bbb222) được giữ làm đích quay lui. Job quét lại hằng đêm chỉ đọc digest đang chạy. Tối nay có tư vấn CRITICAL cho demo-libssl dưới 3.0.8; 1.1.1 mang 3.0.9, còn 1.0.0 mang 3.0.7. Job đêm xanh. Sai ở đâu, và làm gì tiếp?",
            "options": [
              "The list is too short: add the rollback digest and open a ticket for 1.0.0|||Danh sách quá ngắn: thêm digest quay lui và mở một việc cho 1.0.0",
              "Nothing: 1.0.0 is not running, so nobody can exploit it and the green job is correct|||Không sai gì: 1.0.0 không chạy nên không ai khai thác được và job xanh là đúng",
              "Rescan the main branch each night instead of released digests, because main is the newest code|||Hằng đêm quét nhánh main thay cho các digest đã phát hành, vì main là mã mới nhất",
              "Delete 1.0.0 from the registry, so the nightly job has nothing left to miss|||Xoá 1.0.0 khỏi registry, để job đêm không còn gì để bỏ sót"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "The rescan list must hold every digest you might run tomorrow, including the rollback target. If 1.1.1 breaks tonight and someone redeploys 1.0.0 by reflex, the CRITICAL flaw returns to production. Option B is tempting because the green job \"looks right\", but it only describes what the job looked at. Rescanning main checks a different thing than what was released; the lesson scans the exact digest. Deleting 1.0.0 removes the safety net instead of judging it. The check on the authoring machine (a small simulation) counted 0 affected digests when only the running one was scanned and 1 (1.0.0) when both were. Review lessons 5.1 and 5.2.|||Danh sách quét lại phải chứa mọi digest mà ngày mai bạn có thể chạy, kể cả đích quay lui. Nếu 1.1.1 hỏng tối nay và ai đó triển khai lại 1.0.0 theo phản xạ, lỗ CRITICAL quay về production. Phương án B hấp dẫn vì job xanh “trông đúng”, nhưng xanh chỉ mô tả thứ job đã nhìn. Quét main là quét thứ khác với thứ đã phát hành; bài dạy quét đúng digest. Xoá 1.0.0 là bỏ luôn tấm lưới an toàn thay vì chấm nó. Lần kiểm trên máy soạn (một mô phỏng nhỏ) đếm 0 digest bị ảnh hưởng khi chỉ quét bản đang chạy, và 1 (bản 1.0.0) khi quét cả hai. Xem lại bài 5.1 và 5.2."
          },
          {
            "question": "A CI step runs: trivy image --severity CRITICAL --ignore-unfixed --exit-code 5 IMAGE, and it exits 0. A separate JSON report, made without those filters, lists one CRITICAL flaw in an OS package whose status is will_not_fix. The customer asks: \"does the image have any CRITICAL flaw?\" What do you answer?|||Một bước CI chạy: trivy image --severity CRITICAL --ignore-unfixed --exit-code 5 IMAGE và thoát 0. Một báo cáo JSON riêng, tạo ra không dùng các bộ lọc đó, liệt kê một lỗi CRITICAL ở gói hệ điều hành có trạng thái will_not_fix. Khách hỏi: “ảnh có lỗi CRITICAL nào không?”. Bạn trả lời gì?",
            "options": [
              "No: exit code 0 means the scan found nothing critical|||Không: mã thoát 0 nghĩa là lượt quét không thấy gì nghiêm trọng",
              "Yes, but it only appears after you add LOW to --severity|||Có, nhưng nó chỉ hiện ra sau khi bạn thêm LOW vào --severity",
              "No: --ignore-unfixed removes only findings that wait for a patch, and this one is not waiting|||Không: --ignore-unfixed chỉ bỏ những lỗi đang chờ bản vá, và lỗi này không chờ",
              "Yes: the filter also hides will_not_fix; change the base image or record the risk|||Có: bộ lọc còn giấu will_not_fix; đổi ảnh nền hoặc ghi nhận rủi ro có hạn"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "Per the Trivy filtering documentation read for lesson 5.2, --ignore-unfixed is shorthand for --ignore-status affected,will_not_fix,fix_deferred,end_of_life. So a CRITICAL flaw the vendor will not patch is hidden, and exit 0 only says \"nothing left after filtering\". Waiting will not produce a patch: replace the base image or the package, or record the risk with an owner and an expiry date (lesson 5.1). Option C is the tempting wrong one: \"unfixed\" sounds like \"waiting\", but the filter covers four statuses. Adding LOW to --severity widens the level, not the status filter. The supported statuses depend on the operating system, so check the document for your base image. The authoring-machine simulation of this filter printed \"2 CRITICAL in the report, 0 after the filter\". Review lesson 5.2.|||Theo tài liệu lọc của Trivy đã đọc ở bài 5.2, --ignore-unfixed là viết tắt của --ignore-status affected,will_not_fix,fix_deferred,end_of_life. Nên lỗi CRITICAL mà nhà phát hành không vá bị giấu, và exit 0 chỉ nói “sau khi lọc không còn gì”. Chờ cũng không ra bản vá: hãy đổi ảnh nền hoặc gói, hoặc ghi nhận rủi ro có người sở hữu và ngày hết hạn (bài 5.1). Phương án C là cái sai hấp dẫn: “unfixed” nghe như “đang chờ”, nhưng bộ lọc phủ tới bốn trạng thái. Thêm LOW vào --severity chỉ nới mức, không đụng bộ lọc trạng thái. Trạng thái được hỗ trợ tuỳ hệ điều hành, nên xem tài liệu cho ảnh nền của bạn. Mô phỏng bộ lọc này trên máy soạn in “2 CRITICAL trong báo cáo, 0 sau khi lọc”. Xem lại bài 5.2."
          },
          {
            "question": "A workflow step has no shell key and runs: trivy image --severity HIGH,CRITICAL --exit-code 5 \"$IMAGE\" | tee scan.log. The log shows two HIGH findings, yet the step is green. Why, and what is the right fix?|||Một step workflow không khai shell và chạy: trivy image --severity HIGH,CRITICAL --exit-code 5 \"$IMAGE\" | tee scan.log. Log hiện hai lỗi HIGH nhưng step vẫn xanh. Vì sao, và sửa thế nào cho đúng?",
            "options": [
              "The runner ignores exit code 5 because it is above 1; use --exit-code 1 so it is noticed|||Runner bỏ qua mã thoát 5 vì nó lớn hơn 1; hãy dùng --exit-code 1 để runner nhận ra lỗi",
              "The pipeline returns tee's code, 0; declare shell: bash, or use --output, no pipe|||Đường ống trả mã 0 của tee; khai shell: bash, hoặc dùng --output thay cho ống",
              "tee runs first and clears the findings; swap the order of the two commands|||tee chạy trước và xoá các phát hiện; hãy đổi thứ tự hai lệnh",
              "The step needs continue-on-error: true so that the next step can read scan.log|||Step cần continue-on-error: true để step sau đọc được scan.log"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "On Linux, a run step with no shell key uses bash -e {0}, which has no pipefail (a setting that makes a pipeline fail when any part fails). The exit code of a pipeline is then the last command's, here tee's 0. Declaring shell: bash uses bash --noprofile --norc -eo pipefail {0}, so the 5 survives; --output scan.log avoids the pipe altogether. Option A is tempting but the runner treats every non-zero code alike; the code was lost before it reached the runner. continue-on-error: true is worse: it deliberately lets a red step pass. The real bash check on the authoring machine gave exit 0 under -e and exit 5 under -eo pipefail, and exit 5 when the output was redirected to a file. Review lesson 5.2.|||Trên Linux, bước run không khai shell dùng bash -e {0}, không có pipefail (tuỳ chọn làm đường ống hỏng khi bất kỳ khâu nào hỏng). Mã thoát của đường ống khi đó là mã của lệnh cuối, ở đây là 0 của tee. Khai shell: bash thì chạy bash --noprofile --norc -eo pipefail {0}, mã 5 được giữ lại; --output scan.log thì khỏi cần ống. Phương án A hấp dẫn nhưng runner xử mọi mã khác 0 như nhau; mã đã mất trước khi tới runner. continue-on-error: true còn tệ hơn: cố ý cho bước đỏ đi qua. Lần kiểm bằng bash thật trên máy soạn cho exit 0 dưới -e, exit 5 dưới -eo pipefail, và exit 5 khi chuyển hướng ra tệp. Xem lại bài 5.2."
          },
          {
            "question": "A VPS project has docker-compose.yml with nginx (ports \"80:80\" and \"443:443\"), db using postgres with ports \"5432:5432\", and redis with ports \"127.0.0.1:6379:6379\". CI runs trivy config . and checkov -d . and both are green. What do you conclude?|||Một dự án trên VPS có docker-compose.yml với nginx (cổng \"80:80\" và \"443:443\"), db dùng postgres với cổng \"5432:5432\", và redis với cổng \"127.0.0.1:6379:6379\". CI chạy trivy config . và checkov -d . , cả hai đều xanh. Bạn kết luận gì?",
            "options": [
              "Green proves nothing: neither tool lists Compose; add a rule and bind db to 127.0.0.1|||Xanh không chứng minh gì: cả hai không liệt kê Compose; tự thêm luật, buộc db vào 127.0.0.1",
              "The file is safe, because the VPS firewall (ufw) denies port 5432 from outside anyway|||Tệp an toàn, vì tường lửa của VPS (ufw) vốn đã chặn cổng 5432 từ bên ngoài",
              "Redis is the risky service, because it is the only one with 127.0.0.1 written in its port|||Redis mới là dịch vụ rủi ro, vì chỉ dòng cổng của nó có ghi địa chỉ 127.0.0.1 phía trước số cổng",
              "A long random Postgres password is the fix, and the port can stay public|||Một mật khẩu Postgres dài và ngẫu nhiên là đủ, cổng cứ để công khai"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "Lesson 5.3 read the documents of both tools on 09/12/2026 and found no Docker Compose among the supported file types, so a clean run proves nothing about this file. In Compose's short syntax, \"5432:5432\" with no host address binds to every interface (0.0.0.0): the database is offered to the Internet. The nginx ports are meant to be public. Redis is the safe one, the opposite of option C. Option B is tempting: Docker publishes ports through its own firewall rules, so ufw may not block them (check on your own machine). A strong password (D) is a good layer, not a reason to expose a database. The authoring-machine rule (js-yaml reading this exact file, with nginx 80 and 443 allowed) flagged only db 5432:5432. Re-check the tools' documents for the versions you use, and try a deliberate bad port once. Review lesson 5.3.|||Bài 5.3 đã đọc tài liệu của cả hai công cụ ngày 09/12/2026 và không thấy Docker Compose trong các loại tệp được hỗ trợ, nên một lượt chạy sạch không chứng minh gì về tệp này. Ở cú pháp ngắn của Compose, \"5432:5432\" không có địa chỉ máy chủ thì buộc vào mọi giao diện (0.0.0.0): cơ sở dữ liệu được mời ra Internet. Cổng nginx vốn để công khai. Redis mới là cái an toàn, ngược với phương án C. Phương án B hấp dẫn: Docker công bố cổng bằng luật tường lửa riêng của nó, nên ufw có thể không chặn (hãy kiểm trên máy của bạn). Mật khẩu mạnh (D) là một lớp tốt, không phải lý do để phơi cơ sở dữ liệu. Luật tự viết trên máy soạn (js-yaml đọc đúng tệp này, cho phép nginx 80 và 443) chỉ báo db 5432:5432. Hãy kiểm lại tài liệu của phiên bản bạn dùng, và thử một cổng sai cố ý một lần. Xem lại bài 5.3."
          },
          {
            "question": "Hadolint is a required check and it is green on this Dockerfile: FROM node:22-bookworm-slim, WORKDIR /app, COPY . ., USER node, CMD [\"node\", \"server.js\"]. The repo root holds a .env file with a real token (kept out of Git by .gitignore) and there is no .dockerignore. Does the green prove the image is clean?|||Hadolint là check bắt buộc và xanh trên Dockerfile này: FROM node:22-bookworm-slim, WORKDIR /app, COPY . ., USER node, CMD [\"node\", \"server.js\"]. Gốc kho có tệp .env chứa token thật (được .gitignore giữ khỏi Git) và không có .dockerignore. Xanh có chứng minh ảnh sạch không?",
            "options": [
              "Yes: Hadolint scans the whole build context, so a secret in .env would have been reported|||Có: Hadolint quét cả ngữ cảnh dựng, nên có bí mật trong .env là nó đã báo rồi",
              "Yes: a secret only matters when it is committed to Git, and this one is not|||Có: bí mật chỉ đáng lo khi đã commit vào Git, còn cái này thì chưa",
              "No: lowering the failure threshold to info makes Hadolint report the copied file|||Không: nhưng chỉ cần hạ ngưỡng chặn xuống info là Hadolint sẽ báo tệp bị chép vào",
              "No: Hadolint reads only the Dockerfile; add .dockerignore, scan context and image|||Không: Hadolint chỉ đọc Dockerfile; thêm .dockerignore, quét ngữ cảnh và ảnh"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "Hadolint checks the recipe, not the dish: it reads the Dockerfile text, and nothing in that text contains the token. COPY . . copies every file in the build context into a layer (a stored step of the image), so without a .dockerignore the .env goes into the image. The right chain is Hadolint (recipe), a secret scan of the context, build, Trivy on the image, and a test run. Option B is tempting but wrong: image layers are shared and pushed to a registry, whether or not Git ever saw the file. Lowering the threshold changes which Dockerfile rules block, and it adds no rule about files in the context. On the authoring machine, gitleaks 8.30.1 found the fake token in .env (rule github-pat) and the Dockerfile text did not contain it. Review lesson 5.4.|||Hadolint kiểm công thức, không kiểm món ăn: nó đọc chữ trong Dockerfile, mà chữ đó không có token nào. COPY . . chép mọi tệp trong ngữ cảnh dựng vào một tầng (một bước đã lưu của ảnh), nên không có .dockerignore thì .env đi thẳng vào ảnh. Chuỗi đúng là Hadolint (công thức), quét bí mật trong ngữ cảnh, dựng, Trivy trên ảnh, rồi chạy thử. Phương án B hấp dẫn nhưng SAI: các tầng ảnh được chia sẻ và đẩy lên registry, dù Git chưa từng thấy tệp. Hạ ngưỡng chỉ đổi luật Dockerfile nào được chặn, không thêm luật nào về tệp trong ngữ cảnh. Trên máy soạn, gitleaks 8.30.1 tìm thấy token giả trong .env (luật github-pat) còn chữ Dockerfile không chứa nó. Xem lại bài 5.4."
          },
          {
            "question": "A plan gate is: const bad = plan.planned_values.root_module.resources.filter(r => r.type === \"aws_security_group\" && opensRdpToWorld(r)); process.exit(bad.length ? 1 : 0). A teammate adds a group inside module \"edge\", which calls module \"fw\". The gate stays green, and the plan creates a group open to 0.0.0.0/0 on port 3389. What is the right fix?|||Một cổng plan là: const bad = plan.planned_values.root_module.resources.filter(r => r.type === \"aws_security_group\" && opensRdpToWorld(r)); process.exit(bad.length ? 1 : 0). Một bạn thêm nhóm tường lửa bên trong module \"edge\", module này gọi module \"fw\". Cổng vẫn xanh, trong khi plan tạo một nhóm mở 0.0.0.0/0 ở cổng 3389. Sửa thế nào cho đúng?",
            "options": [
              "Move the group into the root module so the existing filter can see it|||Chuyển nhóm vào module gốc để bộ lọc hiện tại nhìn thấy nó",
              "Read plan.resource_changes, keep create/update actions and check change.after|||Đọc plan.resource_changes, giữ hành động create, update và kiểm change.after",
              "Run terraform plan with -target=module.edge so that the module is listed at the root|||Chạy terraform plan với -target=module.edge để module này được liệt kê ở mức gốc",
              "Run terraform validate before the gate, because it reports ports open to the world|||Chạy terraform validate trước cổng, vì nó báo các cổng mở ra cả thế giới"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "In a plan JSON, planned_values.root_module.resources lists only root-level resources; module resources sit under child_modules, nested one level per module call. resource_changes is a flat list with every address, including module.edge.module.fw..., and each entry says what will happen in change.actions. Skip entries that only delete (change.after is null, and blocking something that is about to vanish is a false alarm); a value that is not known yet should not be called safe. Option A hides the symptom and trains people to avoid modules. -target changes what the plan covers, and validate only checks syntax. Run with terraform 1.5.7 on the authoring machine, the old filter found 0 violations and the resource_changes filter found module.edge.module.fw.terraform_data.rdp (terraform_data stands in for the AWS resource, but the structure is the same). Walking child_modules recursively would also work; resource_changes is simpler. Review lesson 5.5.|||Trong plan JSON, planned_values.root_module.resources chỉ liệt kê tài nguyên ở mức gốc; tài nguyên của module nằm dưới child_modules, lồng một tầng cho mỗi lần gọi module. resource_changes là danh sách phẳng có mọi địa chỉ, kể cả module.edge.module.fw..., và mỗi mục nói sẽ làm gì trong change.actions. Bỏ qua mục chỉ xoá (change.after là null, và chặn thứ sắp biến mất là báo động giả); giá trị chưa biết thì đừng gọi là an toàn. Phương án A giấu triệu chứng và dạy người ta né module. -target đổi phạm vi của plan, còn validate chỉ kiểm cú pháp. Chạy với terraform 1.5.7 trên máy soạn, bộ lọc cũ thấy 0 vi phạm còn bộ lọc theo resource_changes thấy module.edge.module.fw.terraform_data.rdp (terraform_data đóng vai tài nguyên AWS, cấu trúc thì giống). Duyệt đệ quy child_modules cũng được; resource_changes đơn giản hơn. Xem lại bài 5.5."
          },
          {
            "question": "The team agreed three exit codes: 0 pass, 1 policy blocks, 2 cannot decide. gate.mjs has: function read(p, fb) { try { return JSON.parse(fs.readFileSync(p, \"utf8\")); } catch { return fb; } } and const report = read(\"report.json\", { Results: [] }). An earlier scan step crashed and left an HTML error page in report.json. The gate exits 0. What is the right change?|||Đội đã thống nhất ba mã thoát: 0 qua, 1 chính sách chặn, 2 không quyết được. gate.mjs có: function read(p, fb) { try { return JSON.parse(fs.readFileSync(p, \"utf8\")); } catch { return fb; } } và const report = read(\"report.json\", { Results: [] }). Một bước quét phía trước bị sập và để lại trang lỗi HTML trong report.json. Cổng thoát 0. Sửa thế nào cho đúng?",
            "options": [
              "Keep the fallback, print a warning line, and still exit 0 so tool errors never block the pipeline|||Giữ giá trị dự phòng, in một dòng cảnh báo, vẫn thoát 0 để lỗi công cụ không chặn đường ống",
              "Return 1, the same as any policy block|||Trả 1, giống mọi lần chính sách chặn",
              "Remove the fallback; if the file is missing or not valid JSON, print why and exit 2|||Bỏ giá trị dự phòng; tệp thiếu hoặc không phải JSON hợp lệ thì in lý do, thoát 2",
              "Retry the read three times, then use the empty fallback|||Thử đọc lại ba lần, rồi mới dùng giá trị dự phòng rỗng"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "The fallback turns \"I do not know\" into \"there is nothing\": a crashed scan step then makes every pull request green and nobody notices. Fail closed (when evidence is missing, do not let the change through): print why and exit 2, so the person who owns the pipeline fixes the scanner, not the code. Option B also blocks, but it sends developers hunting for a vulnerability that does not exist; the agreed meaning of 1 is \"policy blocks\". A warning that still exits 0 (A) is read by nobody, and retries (D) end in the same empty fallback. A valid report with an empty Results list is a different case: that is a real, clean answer. The authoring-machine simulation printed 0 findings and exit 0 for the old gate, and a reason plus exit 2 for the fixed one. Review lessons 5.1 and 5.5.|||Giá trị dự phòng biến “tôi không biết” thành “không có gì”: một bước quét sập khi đó làm mọi pull request xanh mà không ai hay. Fail closed (thiếu căn cứ thì không cho qua): in lý do và thoát 2, để người giữ đường ống sửa máy quét chứ không phải sửa mã. Phương án B cũng chặn, nhưng đẩy lập trình viên đi tìm một lỗ hổng không có; nghĩa đã thống nhất của 1 là “chính sách chặn”. Cảnh báo mà vẫn thoát 0 (A) không ai đọc, còn thử lại (D) rốt cuộc vẫn rơi vào giá trị rỗng. Báo cáo hợp lệ có danh sách Results rỗng là chuyện khác: đó là một câu trả lời thật, và sạch. Mô phỏng trên máy soạn in 0 phát hiện và exit 0 cho cổng cũ, một lý do cùng exit 2 cho cổng đã sửa. Xem lại bài 5.1 và 5.5."
          }
        ]
      },
    },
  ],
};
